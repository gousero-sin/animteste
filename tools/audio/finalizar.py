#!/usr/bin/env python3
"""Transforma uma tomada escolhida em arquivo do jogo: ponto de loop sem emenda, volume padronizado, Ogg Opus.

O arquivo final é um .ogg.js: o Ogg Opus em base64 dentro de um script (StageAudioData.add), porque o jogo roda por
file:// e lá o navegador não deixa o Web Audio ler arquivo; por <script> carrega em qualquer navegador. Opus foi
escolhido por medida: no Safari 27 e no Chromium ele decodifica com o comprimento exato (AAC sobra 752 amostras).

Uso (python do ambiente isolado, que tem numpy e soundfile; precisa do ffmpeg):
  ~/stick-audio-gen/ACE-Step-1.5/.venv/bin/python tools/audio/finalizar.py tema  <tomada.wav> assets/audio/temple/tema.ogg --bpm 132
  ... finalizar.py tenso <tomada.wav> assets/audio/temple/tenso.ogg --bpm 132 --like assets/audio/temple/tema.ogg
  ... finalizar.py amb   <tomada.wav> assets/audio/temple/vento.ogg
  ... finalizar.py ev    <tomada.wav> assets/audio/temple/sino.ogg

tema/tenso: o loop fecha num compasso inteiro (4 tempos) e a emenda é um cruzamento de 1 compasso.
--like: o tenso fica com o mesmo comprimento do tema (os dois tocam juntos e trocam por volume).
amb: loop com cruzamento de 2,5 s. ev: sem loop; corta o silêncio do fim.
Volume (EBU R128, ganho linear único com teto de pico -1,5 dBFS): tema/tenso -16 LUFS, amb -24, ev -20.
"""
import argparse
import base64
import json
import os
import subprocess
import sys
import tempfile

import numpy as np
import soundfile as sf

LUFS = {"tema": -16, "tenso": -16, "amb": -24, "ev": -20}
KBPS = {"tema": 128, "tenso": 128, "amb": 96, "ev": 96}
AMB_XFADE = 2.5
SILENCE_DB = -50
OUT_SR = 48000
SEAM_SEARCH = 0.06   # s para cada lado ao ajustar a emenda
SEAM_STEP = 8        # amostras entre tentativas
SEAM_BARS = 6        # durações testadas: até 6 compassos a menos que o máximo
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))


def duration_of(path: str) -> float:
    r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "json", path],
                       capture_output=True, text=True, check=True)
    return float(json.loads(r.stdout)["format"]["duration"])


def frames_of_js(path: str) -> int:
    """Amostras do loop gravadas no cabeçalho do .ogg.js (o tenso copia o comprimento do tema)."""
    with open(path, encoding="utf-8") as f:
        head = f.readline()
    meta = json.loads(head[head.index("{"):head.rindex("}") + 1])
    return int(meta["frames"])


def write_js(ogg: str, dst_js: str, src_name: str, meta: dict) -> None:
    with open(ogg, "rb") as f:
        b64 = base64.b64encode(f.read()).decode("ascii")
    with open(dst_js, "w", encoding="utf-8") as f:
        f.write(f"// {json.dumps(meta, ensure_ascii=False)}\n")
        f.write(f"StageAudioData.add({json.dumps(src_name)}, {json.dumps(meta, ensure_ascii=False)}, '{b64}');\n")


def trim_edges(a: np.ndarray, sr: int) -> np.ndarray:
    """Tira o silêncio do começo e do fim (o ACE-Step costuma deixar segundos mudos no fim da tomada)."""
    level = np.abs(a).max(axis=1)
    loud = np.nonzero(level > 10 ** (SILENCE_DB / 20))[0]
    if not len(loud):
        sys.exit("tomada muda")
    return a[loud[0]:loud[-1] + 1]


def best_seam(mono: np.ndarray, n: int, x: int, sr: int) -> tuple[int, float]:
    """Ajusta o fim do loop em até SEAM_SEARCH s para o trecho depois dele parecer o começo (mesmo ponto do ritmo)."""
    ref = mono[:x]
    span = int(SEAM_SEARCH * sr)
    best, score = n, -2.0
    for m in range(max(x + 1, n - span), min(len(mono) - x, n + span) + 1, SEAM_STEP):
        seg = mono[m:m + x]
        c = float(np.dot(ref, seg) / (np.linalg.norm(ref) * np.linalg.norm(seg) + 1e-9))
        if c > score:
            best, score = m, c
    return best, score


def loop(a: np.ndarray, sr: int, xfade_s: float, unit_s: float | None, frames: int | None) -> np.ndarray:
    """Loop sem emenda: o trecho logo depois do ponto de loop entra por cima do começo com cruzamento de potência igual.

    O ponto de loop fica dentro da música (nunca no silêncio do fim). Com unit_s (um compasso), testa durações de
    compassos inteiros e escolhe a de emenda mais parecida com o começo, ajustada por correlação.
    """
    a = trim_edges(a, sr)
    x = int(round(xfade_s * sr))
    mono = a.mean(axis=1)
    if frames:
        n, score = frames, None
    elif unit_s:
        unit = unit_s * sr
        most = int((len(a) - x) // unit)
        tried = [best_seam(mono, int(round(k * unit)), x, sr) for k in range(max(2, most - SEAM_BARS), most + 1)]
        n, score = max(tried, key=lambda t: t[1] + 0.002 * t[0] / unit)  # empate: o loop mais longo
    else:
        n, score = len(a) - x, None
    if n <= x or n + x > len(a):
        sys.exit(f"tomada curta demais para o loop ({len(a) / sr:.1f} s, loop {n / sr:.1f} s + {xfade_s:.1f} s)")
    if score is not None:
        print(f"emenda em {n / sr:.2f} s, parecida com o começo: {score:.2f}")
    t = np.linspace(0, np.pi / 2, x)[:, None]
    body = a[:n].copy()
    body[:x] = a[:x] * np.sin(t) + a[n:n + x] * np.cos(t)
    return body


def trim_tail(a: np.ndarray, sr: int) -> np.ndarray:
    """Som esparso: corta o silêncio do fim e suaviza as pontas (5 ms na entrada; 50 ms na saída, ou 0,4 s quando o som
    vai até o fim do arquivo, sinal de que a tomada terminou cortada)."""
    level = np.abs(a).max(axis=1)
    thr = 10 ** (SILENCE_DB / 20) * max(level.max(), 1e-9)
    loud = np.nonzero(level > thr)[0]
    last = loud[-1] if len(loud) else len(a) - 1
    cut = last >= len(a) - int(0.05 * sr)
    end = min(len(a), last + int(0.25 * sr))
    a = a[:end].copy()
    f_out = min(len(a), int((0.4 if cut else 0.05) * sr))
    a[-f_out:] *= np.linspace(1, 0, f_out)[:, None]
    f_in = min(len(a), int(0.005 * sr))
    a[:f_in] *= np.linspace(0, 1, f_in)[:, None]
    return a


def normalize(a: np.ndarray, sr: int, lufs: float, tmp: str) -> np.ndarray:
    """Ganho linear único até o alvo em LUFS (medido pelo ffmpeg), sem passar de -1,5 dBFS de pico."""
    probe = os.path.join(tmp, "probe.wav")
    sf.write(probe, a, sr, subtype="FLOAT")
    r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", probe, "-af", "loudnorm=print_format=json", "-f", "null", "-"],
                       capture_output=True, text=True, check=True)
    txt = r.stderr
    measured = json.loads(txt[txt.rindex("{"):txt.rindex("}") + 1])
    gain_db = lufs - float(measured["input_i"])
    peak = float(np.abs(a).max()) or 1e-9
    gain_db = min(gain_db, -1.5 - 20 * np.log10(peak))
    return (a * (10 ** (gain_db / 20))).astype(np.float32)


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("kind", choices=sorted(LUFS))
    ap.add_argument("src")
    ap.add_argument("dst")
    ap.add_argument("--bpm", type=float)
    ap.add_argument("--like", help="tema já finalizado: o tenso copia o comprimento")
    a = ap.parse_args()
    if not a.dst.endswith(".ogg"):
        sys.exit("destino precisa ser .ogg (o arquivo gravado é <destino>.js)")
    if a.kind in ("tema", "tenso") and not a.bpm:
        sys.exit("tema e tenso precisam de --bpm")
    with tempfile.TemporaryDirectory() as tmp:
        # reamostra antes de cortar o loop: assim a emenda não passa por filtro nenhum além do Opus
        rs = os.path.join(tmp, "rs.wav")
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", a.src, "-ar", str(OUT_SR), "-ac", "2", "-c:a", "pcm_f32le", rs], check=True)
        data, sr = sf.read(rs, always_2d=True, dtype="float32")
        if a.kind in ("tema", "tenso"):
            bar = 240.0 / a.bpm
            frames = frames_of_js(a.like + ".js") if a.like else None
            data = loop(data, sr, bar, bar, frames)
        elif a.kind == "amb":
            data = loop(data, sr, AMB_XFADE, None, None)
        else:
            data = trim_tail(data, sr)
        data = normalize(data, sr, LUFS[a.kind], tmp)
        norm = os.path.join(tmp, "n.wav")
        sf.write(norm, data, sr, subtype="FLOAT")
        ogg = os.path.join(tmp, "x.ogg")
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", norm, "-c:a", "libopus", "-b:a", f"{KBPS[a.kind]}k",
                        "-vbr", "on", "-application", "audio", ogg], check=True)
        frames = len(data)
        meta = {"kind": a.kind, "sr": OUT_SR, "frames": frames, "loop": a.kind != "ev", "bpm": a.bpm, "lufs": LUFS[a.kind],
                "from": os.path.basename(a.src)}
        rel = os.path.relpath(os.path.abspath(a.dst), ROOT).replace(os.sep, "/")
        dst_js = a.dst + ".js"
        os.makedirs(os.path.dirname(os.path.abspath(dst_js)), exist_ok=True)
        write_js(ogg, dst_js, rel, meta)
    print(f"ok {dst_js}: {frames / OUT_SR:.2f} s, {os.path.getsize(dst_js) / 1024:.0f} KB")

if __name__ == "__main__":
    main()
