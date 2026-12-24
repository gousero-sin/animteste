# Áudio gravado dos cenários (geração local)

Música: **ACE-Step 1.5** (MIT). Ambiência e sons esparsos: **Stable Audio Open 1.0** (Stability AI Community License,
grátis abaixo de US$ 1 mi de receita por ano). Tudo roda no Mac, sem serviço pago.

## Onde fica cada coisa

| O quê | Onde | Sai na limpeza? |
|---|---|---|
| Código do ACE-Step, Python 3.12, venv, pesos, caches, token do Hugging Face, tomadas brutas | `~/stick-audio-gen/` | sim (inteira, depois do "sim" do usuário) |
| Fichas de prompt por cenário | `tools/audio/fichas/<id>.json` | não (fica no projeto) |
| Scripts | `tools/audio/*.py` | não |
| Arquivos finais do jogo | `assets/audio/<id>/*.ogg.js` (Ogg Opus em base64) | não |

`~/stick-audio-gen/env.sh` aponta `HF_HOME`, `TORCH_HOME`, `UV_CACHE_DIR`, `XDG_CACHE_HOME` e companhia para dentro da pasta:
nada cai em `~/.cache` geral. O espaço livre antes da instalação está anotado em `~/stick-audio-gen/LEIA.md`.

## Fluxo

```bash
source ~/stick-audio-gen/env.sh
PY=~/stick-audio-gen/ACE-Step-1.5/.venv/bin/python
$PY tools/audio/gerar-musica.py tools/audio/fichas/temple.json --takes 3          # tomadas do tema (LM 0.6B, com offload)
$PY tools/audio/gerar-musica.py tools/audio/fichas/temple.json --intense ~/stick-audio-gen/out/temple/tema-1001.wav
$PY tools/audio/gerar-ambiencia.py tools/audio/fichas/temple.json --takes 2       # ambiência e sons esparsos
# ouvir as tomadas em ~/stick-audio-gen/out/<id>/ e escolher
$PY tools/audio/finalizar.py tema  <tomada> assets/audio/temple/tema.ogg --bpm 132
$PY tools/audio/finalizar.py tenso <tomada> assets/audio/temple/tenso.ogg --bpm 132 --like assets/audio/temple/tema.ogg
$PY tools/audio/finalizar.py amb   <tomada> assets/audio/temple/vento.ogg
$PY tools/audio/finalizar.py ev    <tomada> assets/audio/temple/sino.ogg
```

`finalizar.py` grava `<destino>.js`: o Opus em base64 dentro de `StageAudioData.add(...)`. O jogo roda por file://, onde o
Web Audio não lê arquivo; por `<script>` carrega em qualquer navegador. Opus porque, medido no Safari 27 e no Chromium,
decodifica com o comprimento exato (o AAC sobra 752 amostras e o loop pula). A ficha do cenário cita o caminho sem o `.js`.

Stable Audio no Mac: a árvore browniana do `torchsde` entra em recursão infinita (Python 3.12); `gerar-ambiencia.py`
troca por ruído gaussiano com semente a cada passo (mesmo processo de amostragem, tomada repetível). ~3 s por passo.

Memória: num Mac de 16 GB o LM 1.7B estoura a memória do MPS; o padrão é o LM 0.6B com offload para a CPU.

Depois, no jogo: `extendStage('<id>', { audio: { music, intense, ambience, events } })` (ver `docs/COMBOS.md` §4j).

## Login da Stable Audio (passo do usuário)

1. Aceitar a licença em https://huggingface.co/stabilityai/stable-audio-open-1.0
2. Criar um token de leitura em https://huggingface.co/settings/tokens
3. `source ~/stick-audio-gen/env.sh && ~/stick-audio-gen/ACE-Step-1.5/.venv/bin/hf auth login` (responder **n** para git credential)

## Limpeza

Ao terminar: conferir que os `.ogg.js` finais tocam no jogo, listar `~/stick-audio-gen` com tamanhos, apagar só com o "sim" do
usuário e comparar o espaço livre com o anotado. `~/.cache/huggingface` e `~/Library/Caches/pip` já existiam: ficam.
