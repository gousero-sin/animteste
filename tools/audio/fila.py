#!/usr/bin/env python3
"""Fila de geração de áudio: gera, escolhe e finaliza o áudio de vários cenários, um de cada vez, sem ninguém ouvir.

Para cada cenário (ficha em tools/audio/fichas/<id>.json):
  1. tema: N tomadas no ACE-Step; fica a de emenda de loop mais parecida com o começo (medida do finalizar.py);
  2. tenso: cover da tomada escolhida; fica a primeira que anda no ritmo do tema (desvio de ataques <= 10 ms);
  3. ambiência e sons esparsos: uma tomada de cada na Stable Audio Open;
  4. finaliza tudo em assets/audio/<id>/ e grava as escolhas e medidas em tools/audio/escolhas/<id>.json.

Retoma de onde parou: pula o que já existe. Uso:
  source ~/stick-audio-gen/env.sh
  ~/stick-audio-gen/ACE-Step-1.5/.venv/bin/python tools/audio/fila.py storm lava ... [--takes 2] [--steps 80]
A escolha automática é por medida, não por ouvido: o registro diz o que foi medido para revisão humana depois.
"""
import argparse
import importlib.util
import json
import os
import subprocess
import sys
import time

import numpy as np
import soundfile as sf

if not os.environ.get("G"):
    sys.exit("Rode antes: source ~/stick-audio-gen/env.sh")
G = os.environ["G"]
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
PY = sys.executable
MAX_LAG_MS = 10
TENSE_TRIES = 3

_spec = importlib.util.spec_from_file_location("finalizar", os.path.join(HERE, "finalizar.py"))
fin = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(fin)


def log(msg: str) -> None:
    print(f"[{time.strftime('%H:%M:%S')}] {msg}", flush=True)


def run(args: list[str]) -> None:
    r = subprocess.run([PY, *args], cwd=ROOT)
    if r.returncode != 0:
        raise RuntimeError(f"falhou: {' '.join(args)}")


def seam_score(path: str, bpm: float) -> tuple[float, float]:
    """Parecença da emenda (0..1) e duração do loop que o finalizar escolheria para esta tomada."""
    a, sr = sf.read(path, always_2d=True, dtype="float32")
    a = fin.trim_edges(a, sr)
    bar = 240.0 / bpm
    x = int(round(bar * sr))
    mono = a.mean(axis=1)
    unit = bar * sr
    most = int((len(a) - x) // unit)
    if most < 8:
        return -1.0, 0.0
    tried = [fin.best_seam(mono, int(round(k * unit)), x, sr) for k in range(max(2, most - fin.SEAM_BARS), most + 1)]
    n, score = max(tried, key=lambda t: t[1] + 0.002 * t[0] / unit)
    return score, n / sr


def onset_lag_ms(a_path: str, b_path: str) -> tuple[int, float]:
    """Desvio de ritmo entre duas faixas (ms) pela correlação dos ataques nos primeiros 80 s."""
    def env(p: str) -> np.ndarray:
        a, sr = sf.read(p, always_2d=True, dtype="float32")
        m = a.mean(axis=1)[: 80 * sr]
        hop = sr // 100
        e = np.sqrt(np.convolve(m ** 2, np.ones(hop) / hop, "same")[::hop])
        d = np.maximum(0, np.diff(e))
        return d - d.mean()
    ot, o = env(a_path), env(b_path)
    n = min(len(ot), len(o))
    ot, o = ot[:n], o[:n]
    lags = range(-40, 41)
    c = [float(np.dot(ot[max(0, k):n + min(0, k)], o[max(0, -k):n - max(0, k)])) for k in lags]
    k = list(lags)[int(np.argmax(c))]
    return k * 10, max(c) / float(np.sqrt(np.dot(ot, ot) * np.dot(o, o)) + 1e-9)


def one(id_: str, takes: int, steps: int) -> None:
    ficha_path = os.path.join(HERE, "fichas", f"{id_}.json")
    with open(ficha_path, encoding="utf-8") as f:
        ficha = json.load(f)
    out = os.path.join(G, "out", id_)
    dst = os.path.join(ROOT, "assets", "audio", id_)
    rec_path = os.path.join(HERE, "escolhas", f"{id_}.json")
    os.makedirs(os.path.dirname(rec_path), exist_ok=True)
    rec = json.load(open(rec_path, encoding="utf-8")) if os.path.exists(rec_path) else {"id": id_}
    bpm = float(ficha["music"]["bpm"])

    def save() -> None:
        with open(rec_path, "w", encoding="utf-8") as f:
            json.dump(rec, f, ensure_ascii=False, indent=2)

    # 1. tema
    seeds = [1000 + i for i in range(takes)]
    missing = [s for s in seeds if not os.path.exists(os.path.join(out, f"tema-{s}.wav"))]
    if missing:
        log(f"{id_}: gerando {len(missing)} tomada(s) do tema")
        run(["tools/audio/gerar-musica.py", ficha_path, "--takes", str(takes)])
    if "tema" not in rec:
        scored = []
        for s in seeds:
            score, secs = seam_score(os.path.join(out, f"tema-{s}.wav"), bpm)
            scored.append({"seed": s, "emenda": round(score, 3), "loop_s": round(secs, 2)})
        best = max(scored, key=lambda t: t["emenda"])
        rec["tema"] = {"escolhida": best["seed"], "tomadas": scored, "criterio": "maior parecença da emenda do loop"}
        save()
    tema_wav = os.path.join(out, f"tema-{rec['tema']['escolhida']}.wav")
    if not os.path.exists(os.path.join(dst, "tema.ogg.js")):
        run(["tools/audio/finalizar.py", "tema", tema_wav, os.path.join(dst, "tema.ogg"), "--bpm", str(bpm)])

    # 2. tenso
    if "tenso" not in rec:
        tries = []
        for t in range(TENSE_TRIES):
            seed = 1000 + t
            path = os.path.join(out, f"tenso-{seed}.wav")
            if not os.path.exists(path):
                log(f"{id_}: gerando o tenso (semente {seed})")
                run(["tools/audio/gerar-musica.py", ficha_path, "--intense", tema_wav, "--takes", "1", "--seed", str(seed)])
            lag, corr = onset_lag_ms(tema_wav, path)
            tries.append({"seed": seed, "desvio_ms": lag, "ataques": round(corr, 2)})
            if abs(lag) <= MAX_LAG_MS:
                break
        ok = [t for t in tries if abs(t["desvio_ms"]) <= MAX_LAG_MS]
        best = max(ok or tries, key=lambda t: (-abs(t["desvio_ms"]), t["ataques"]))
        rec["tenso"] = {"escolhida": best["seed"], "tomadas": tries, "criterio": f"desvio de ritmo <= {MAX_LAG_MS} ms"}
        save()
    if not os.path.exists(os.path.join(dst, "tenso.ogg.js")):
        run(["tools/audio/finalizar.py", "tenso", os.path.join(out, f"tenso-{rec['tenso']['escolhida']}.wav"),
             os.path.join(dst, "tenso.ogg"), "--bpm", str(bpm), "--like", os.path.join(dst, "tema.ogg")])

    # 3. ambiência e sons esparsos
    items = [("amb", a["name"]) for a in ficha.get("ambience", [])] + [("ev", e["name"]) for e in ficha.get("events", [])]
    for kind, name in items:
        raw = os.path.join(out, f"{kind}-{name}-2000.wav")
        if not os.path.exists(raw):
            log(f"{id_}: gerando {kind} {name}")
            run(["tools/audio/gerar-ambiencia.py", ficha_path, "--takes", "1", "--steps", str(steps), "--only", name])
        final = os.path.join(dst, f"{name}.ogg")
        if not os.path.exists(final + ".js"):
            run(["tools/audio/finalizar.py", kind, raw, final])
        rec.setdefault("ambiencia", {})[name] = {"seed": 2000, "steps": steps}
    save()
    log(f"{id_}: pronto")


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("ids", nargs="+")
    ap.add_argument("--takes", type=int, default=2)
    ap.add_argument("--steps", type=int, default=80)
    a = ap.parse_args()
    for id_ in a.ids:
        try:
            one(id_, a.takes, a.steps)
        except Exception as err:  # um cenário que falha não para a fila
            log(f"{id_}: FALHOU ({err}); seguindo para o próximo")


if __name__ == "__main__":
    main()
