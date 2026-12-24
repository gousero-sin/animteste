#!/usr/bin/env python3
"""Gera ambiência e sons esparsos de um cenário com a Stable Audio Open 1.0 (Stability AI Community License), localmente.

Precisa do login no Hugging Face feito pelo usuário (token em ~/stick-audio-gen/cache/hf) e da licença aceita na página
do modelo. Uso:
  source ~/stick-audio-gen/env.sh
  ~/stick-audio-gen/ACE-Step-1.5/.venv/bin/python tools/audio/gerar-ambiencia.py tools/audio/fichas/temple.json --takes 2 [--only vento]

Saída: ~/stick-audio-gen/out/<id>/amb-<nome>-<semente>.wav e ev-<nome>-<semente>.wav (+ .json). Nada vai para o projeto.
"""
import argparse
import json
import os
import sys
import time

if not os.environ.get("G") or not os.environ.get("HF_HOME", "").startswith(os.environ.get("G", "-")):
    sys.exit("Rode antes: source ~/stick-audio-gen/env.sh")
G = os.environ["G"]

import soundfile as sf  # noqa: E402
import torch  # noqa: E402
from diffusers import StableAudioPipeline  # noqa: E402
from diffusers.schedulers import scheduling_cosine_dpmsolver_multistep as cosine_sched  # noqa: E402
class SeededNoise:
    """Ruído gaussiano novo a cada passo, com semente fixa, no lugar da árvore browniana do torchsde.

    Neste ambiente (Python 3.12, torchsde 0.2.6) a árvore entra em recursão infinita em qualquer dispositivo. A árvore só
    serve para o resultado não mudar quando muda o número de passos; para amostrar, ruído independente por passo é o
    mesmo processo (é o default_noise_sampler do k-diffusion). A semente vem do gerador da chamada: tomada repetível.
    """

    def __init__(self, x: torch.Tensor, sigma_min: float, sigma_max: float, seed=None) -> None:
        self.shape, self.device, self.dtype = x.shape, x.device, x.dtype
        self.gen = torch.Generator("cpu").manual_seed(int(seed if not isinstance(seed, list) else seed[0]) if seed is not None else 0)

    def __call__(self, sigma, sigma_next) -> torch.Tensor:
        return torch.randn(self.shape, generator=self.gen, dtype=torch.float32).to(self.device, self.dtype)


cosine_sched.BrownianTreeNoiseSampler = SeededNoise

MODEL = "stabilityai/stable-audio-open-1.0"
MAX_SECONDS = 47.0
NEGATIVE = "music, melody, singing, voice, speech, low quality, distortion, clipping"


def jobs(ficha: dict, only: str | None) -> list[dict]:
    out = []
    for kind, key in (("amb", "ambience"), ("ev", "events")):
        for item in ficha.get(key, []):
            for k in ("name", "prompt", "seconds"):
                if k not in item:
                    sys.exit(f"ficha: falta {key}[].{k}")
            if not 1 <= item["seconds"] <= MAX_SECONDS:
                sys.exit(f"{item['name']}: seconds precisa estar entre 1 e {MAX_SECONDS}")
            if only and item["name"] != only:
                continue
            out.append({**item, "kind": kind})
    return out


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("ficha")
    ap.add_argument("--takes", type=int, default=2)
    ap.add_argument("--seed", type=int, default=2000)
    ap.add_argument("--steps", type=int, default=120)
    ap.add_argument("--only", help="gera só o item com esse nome")
    a = ap.parse_args()
    with open(a.ficha, encoding="utf-8") as f:
        ficha = json.load(f)
    todo = jobs(ficha, a.only)
    if not todo:
        sys.exit("nada para gerar")
    out = os.path.join(G, "out", ficha["id"])
    os.makedirs(out, exist_ok=True)
    device = "mps" if torch.backends.mps.is_available() else "cpu"
    t0 = time.time()
    try:
        pipe = StableAudioPipeline.from_pretrained(MODEL, torch_dtype=torch.float32)
    except Exception as err:  # licença não aceita ou sem login aparecem aqui
        sys.exit(f"não carregou {MODEL}: {err}\nAceite a licença no Hugging Face e faça o login (ver tools/audio/LEIA.md).")
    pipe = pipe.to(device)
    sr = pipe.vae.sampling_rate
    print(f"modelo pronto em {time.time() - t0:.0f} s ({device}, {sr} Hz)", flush=True)
    for job in todo:
        for i in range(a.takes):
            seed = a.seed + i
            t0 = time.time()
            gen = torch.Generator("cpu").manual_seed(seed)
            audio = pipe(job["prompt"], negative_prompt=NEGATIVE, num_inference_steps=a.steps,
                         audio_end_in_s=float(job["seconds"]), num_waveforms_per_prompt=1, generator=gen).audios[0]
            data = audio.T.float().cpu().numpy()
            dst = os.path.join(out, f"{job['kind']}-{job['name']}-{seed}.wav")
            sf.write(dst, data, sr)
            with open(dst[:-4] + ".json", "w", encoding="utf-8") as f:
                json.dump({"ficha": ficha["id"], **job, "seed": seed, "steps": a.steps, "model": MODEL}, f, ensure_ascii=False, indent=2)
            print(f"ok {dst} ({time.time() - t0:.0f} s)", flush=True)


if __name__ == "__main__":
    main()
