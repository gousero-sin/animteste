#!/usr/bin/env python3
"""Gera tomadas do tema de um cenário com o ACE-Step 1.5 (MIT), localmente.

Uso (sempre com o ambiente isolado):
  source ~/stick-audio-gen/env.sh
  ~/stick-audio-gen/ACE-Step-1.5/.venv/bin/python tools/audio/gerar-musica.py tools/audio/fichas/temple.json --takes 3
  ... gerar-musica.py <ficha> --intense <tema escolhido.wav> --takes 2   # versão tensa (cover do tema, mesmo tom e tempo)

Saída: ~/stick-audio-gen/out/<id>/tema-<semente>.wav (ou tenso-<semente>.wav) + .json com os parâmetros.
Nada é gravado no projeto: escolher as tomadas e passar por tools/audio/finalizar.py.
"""
import argparse
import json
import os
import sys
import time

G = os.environ.get("G")
if not G or not os.environ.get("ACESTEP_CHECKPOINTS_DIR"):
    sys.exit("Rode antes: source ~/stick-audio-gen/env.sh")
ACE = os.path.join(G, "ACE-Step-1.5")
sys.path.insert(0, ACE)

from acestep.handler import AceStepHandler  # noqa: E402
from acestep.inference import GenerationConfig, GenerationParams, generate_music  # noqa: E402
from acestep.llm_inference import LLMHandler  # noqa: E402


def load_ficha(path):
    with open(path, encoding="utf-8") as f:
        ficha = json.load(f)
    for k in ("id", "music"):
        if k not in ficha:
            sys.exit(f"ficha {path}: falta '{k}'")
    m = ficha["music"]
    for k in ("caption", "bpm", "duration"):
        if k not in m:
            sys.exit(f"ficha {path}: falta music.{k}")
    if not 10 <= m["duration"] <= 600:
        sys.exit("music.duration precisa estar entre 10 e 600 s")
    return ficha


def init(lm, offload):
    dit = AceStepHandler()
    msg, ok = dit.initialize_service(project_root=ACE, config_path="acestep-v15-turbo", device="auto", offload_to_cpu=offload)
    if not ok:
        sys.exit(f"DiT não iniciou: {msg}")
    llm = LLMHandler()
    if lm != "none":
        msg, ok = llm.initialize(checkpoint_dir=os.environ["ACESTEP_CHECKPOINTS_DIR"], lm_model_path=f"acestep-5Hz-lm-{lm}",
                                 backend="mlx", device="auto", offload_to_cpu=offload, dtype=None)
        if not ok:
            sys.exit(f"LM não iniciou: {msg}")
    return dit, llm


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("ficha")
    ap.add_argument("--takes", type=int, default=2)
    ap.add_argument("--seed", type=int, default=1000, help="primeira semente; as tomadas usam seed, seed+1, ...")
    ap.add_argument("--intense", help="wav do tema escolhido: gera a versão tensa como cover dele")
    ap.add_argument("--lm", choices=["0.6B", "1.7B", "none"], default="0.6B",
                    help="modelo de linguagem que planeja a música; 1.7B estoura 16 GB de memória; none = só o DiT")
    ap.add_argument("--offload", action="store_true", default=True, help="descarrega partes para a CPU (padrão; 16 GB)")
    ap.add_argument("--no-offload", dest="offload", action="store_false")
    a = ap.parse_args()
    ficha = load_ficha(a.ficha)
    m = ficha["music"]
    out = os.path.join(G, "out", ficha["id"])
    os.makedirs(out, exist_ok=True)
    use_lm = a.lm != "none" and not a.intense
    t0 = time.time()
    dit, llm = init(a.lm if use_lm else "none", a.offload)
    print(f"modelos prontos em {time.time() - t0:.0f} s", flush=True)

    kind = "tenso" if a.intense else "tema"
    for i in range(a.takes):
        seed = a.seed + i
        common = dict(bpm=m["bpm"], keyscale=m.get("keyscale", ""), timesignature=m.get("timesignature", ""),
                      lyrics="[Instrumental]", instrumental=True, vocal_language="unknown",
                      inference_steps=8, shift=3.0, seed=seed)
        if a.intense:
            it = ficha.get("intense") or {}
            if not os.path.isfile(a.intense):
                sys.exit(f"tema não encontrado: {a.intense}")
            params = GenerationParams(task_type="cover", src_audio=a.intense, caption=f"{m['caption']}. {it.get('caption', '')}",
                                      audio_cover_strength=it.get("strength", 0.55), duration=m["duration"], thinking=False, **common)
        else:
            params = GenerationParams(task_type="text2music", caption=m["caption"], duration=m["duration"], thinking=use_lm,
                                      use_cot_caption=False, **common)
        cfg = GenerationConfig(batch_size=1, audio_format="wav", use_random_seed=False, seeds=[seed])
        t0 = time.time()
        res = generate_music(dit, llm, params=params, config=cfg, save_dir=out)
        if not res.success:
            print(f"tomada {seed} falhou: {res.status_message or res.error}", flush=True)
            continue
        src = res.audios[0]["path"]
        dst = os.path.join(out, f"{kind}-{seed}.wav")
        os.replace(src, dst)
        with open(dst[:-4] + ".json", "w", encoding="utf-8") as f:
            json.dump({"ficha": ficha["id"], "kind": kind, "seed": seed, "caption": params.caption, "bpm": m["bpm"],
                       "keyscale": m.get("keyscale"), "duration": m["duration"], "lm": a.lm if use_lm else None, "from": a.intense}, f, ensure_ascii=False, indent=2)
        print(f"ok {dst} ({time.time() - t0:.0f} s)", flush=True)


if __name__ == "__main__":
    main()
