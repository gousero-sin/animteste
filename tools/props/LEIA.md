# Props de cenário feitos no Blender

Os 39 props dos 13 cenários (lanterna, urna, barril, âncora...) são modelados em Python no Blender, renderizados
uma vez e empacotados como sprites. No jogo, `src/fx/prop-sprites.js` desenha o sprite no lugar do `PRP_ART`
quando ele já chegou; enquanto não chega (ou com `?propsprites=0`), o desenho antigo em canvas continua valendo.
A simulação não sabe que os sprites existem.

## O que tem aqui

| arquivo | o que faz |
|---|---|
| `comum.py` | biblioteca: unidades, câmera, luz por cenário (`LUZES`), materiais (`mat`, `mat_veios`, `mat_emissao`), peças (`caixa`, `torno`, `cilindro`, `tronco`, `tubo`, `toro`, `prisma`, `rocha`, `esfera`), tinta (Freestyle) e `renderizar` |
| `modelos/<cenário>.py` | uma função `@prop('<kind>')` por prop, que recebe `w, h` do catálogo e devolve a pegada da mão e os brilhos |
| `render.py` | roda dentro do Blender: lê o catálogo do jogo, monta cada prop e grava os quadros brutos + um `.json` |
| `empacotar.py` | roda no Python do sistema (Pillow + numpy): contorno de tinta, redução, atlas, WebP, script de dados e índice |
| `capturas.mjs` | Playwright: folha comparando canvas × sprite e o jogo com os sprites nos cenários |
| `teste-mancha.mjs` | prova que imagem por `file://` suja o canvas e data URL não (por isso os sprites viram script) |

## Regerar tudo

```sh
P=<raiz do projeto>
mkdir -p ~/stick-audio-gen/blender && cd ~/stick-audio-gen/blender
/Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup \
  --python "$P/tools/props/render.py" -- --saida ~/stick-audio-gen/blender/render
cd "$P"
python3 tools/props/empacotar.py --bruto ~/stick-audio-gen/blender/render
node tools/props/capturas.mjs tudo          # out/props/folha.jpg, out/props/jogo.jpg, chao-<cenário>.jpg
node --test tests/prop-sprites.test.mjs
```

Os dois passos aceitam `--cenario temple,lava` e `--kind templeLantern,lavaChain` para refazer só uma parte.
`render.py` avisa `<-- confira` quando o modelo sai mais de 10% maior ou menor que o `w × h` do catálogo.
Tempo nesta máquina: 3 a 8 s por prop no EEVEE (39 props ≈ 3 min) e uns 3 s por prop no empacotamento.

## Como é feito

- Unidade: 1 unidade do jogo = 0,1 m no Blender. Pé do prop em z = 0, x para a direita, y para o fundo.
- Câmera ortográfica de lado, 12° acima, centrada no meio do prop. Luz-chave de cima à esquerda, recorte
  colorido atrás à direita e um preenchimento fraco; o céu do mundo e as cores vêm de `LUZES[<cenário>]`.
- EEVEE, fundo transparente, vista "Standard". Linhas internas pelo Freestyle (silhueta, quina, troca de material)
  na cor da tinta `#141418`; o contorno de fora é feito no empacotamento, dilatando o alfa (1,25 unidade).
- 4 quadros por prop (0°, 90°, 180°, 270°), girando o objeto com a luz parada: deitado, a luz continua vindo de cima.
  No jogo, entre dois quadros o sprite mistura os dois vizinhos.
- Render a 6 px por unidade e redução para 3 px por unidade (2× de sobra; serve DPR 2).
- Saída: atlas WebP (alfa sem perda) dentro de `assets/props/<cenário>/<kind>.webp.js`, que chama
  `PropSprites.add(kind, meta, dataURL)`. `meta` traz `stage`, `w`, `h`, `ppu`, `frames` (posição no atlas, centro de
  giro, ângulo), `grip` (ponto da mão, origem no pé, y negativo para cima) e `glow` (brilhos que pulsam por cima).
  `assets/props/indice.js` lista os arquivos de cada cenário; o jogo só carrega o índice e o cenário da luta.
  `--formato png` gera `.png.js` no lugar (cerca de 5× maior).

## Props de um cenário novo

1. O catálogo do cenário já tem que existir no jogo (`STAGE_PROPS` em `src/engine/props.js` ou `props` de um
   `definePalco` em `src/palco/*.js`); `render.py` lê `kind`, `w` e `h` de lá.
2. Se o cenário pede outra luz, acrescente uma entrada em `LUZES` no `comum.py` (sem entrada usa `padrao`).
3. Crie `modelos/<cenário>.py` com uma função por prop:

   ```python
   from comum import prop, mat, torno, caixa

   @prop('meuKind')
   def meu_kind(w, h):
       pedra = mat('pedra', '#8a8478', rug=0.8, ruido=0.3, relevo=0.2)
       caixa('base', w, h * 0.2, 20, material=pedra)
       torno('corpo', [(w * 0.4, h * 0.2), (w * 0.3, h)], material=pedra)
       return {'pega': [0, -h * 0.6], 'brilhos': []}
   ```

4. Rode `render.py --cenario <cenário>`, `empacotar.py --cenario <cenário>` e `capturas.mjs tudo --cenario <cenário>`,
   olhe a folha e o jogo, ajuste, repita. O índice é regravado sozinho; `tests/prop-sprites.test.mjs` confere
   que todo kind do catálogo tem sprite com o tamanho certo e que o total fica abaixo de 3 MB.

Os arquivos de trabalho (`render/`, `.blend`) ficam fora do projeto, em `~/stick-audio-gen/blender/`.
