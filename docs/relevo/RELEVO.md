# Relevo: a camada 3D dos cenários

`src/v4/relevo.js` (núcleo) + `src/relevo/<id do cenário>.js` (uma ficha por cenário). Three.js r160 vendorizado
(`THREE`), sem módulos ES. Só apresentação: a simulação nunca lê nada daqui. Sem WebGL, com a opção **CENÁRIO 3D**
desligada (`Settings.data.relevo === false`) ou com `?relevo=0`, o cenário 2D continua inteiro. `?relevo=1` força ligado.

## Como entra no quadro

`renderWorld` (src/engine/render.js) desenha:

1. fundo 2D do cenário (Biombo/Bastidor) e relâmpago do clima;
2. **Relevo, camada de trás** (`BACK`): tudo com `z <= 0` por padrão;
3. paredes, chão, marcas, sombras, lutadores, projéteis, partículas 2D, clima 2D;
4. **Relevo, camada da frente** (`FRONT`): tudo com `z > 0` por padrão (entre a luta e a câmera);
5. `stage.front` 2D, efeitos de tela, pós do Kairos.

A câmera 3D é a mesma do jogo (posição, zoom, tremor, inclinação): em `z = 0` uma unidade cai no mesmo pixel do 2D.
Atrás (`z < 0`) as peças ficam menores e andam menos com a câmera: paralaxe de verdade. Neblina (`THREE.Fog`) tinge o
que está longe com a cor do céu.

## Eixos

`x` igual ao dos lutadores (paredes em `±WALL_FACE`, ~±900 na maioria dos cenários; a câmera passeia até ~±1200);
`y` **para cima** (chão em 0; o contrário do y do jogo); `z` profundidade (negativo = atrás).
Altura de um lutador: ~230. Câmera medida (16:9): fechada com centro em `y ≈ 160`, meia altura ~270 e `d ≈ 1000`;
aberta com `y ≈ 250`, meia altura ~410 e `d ≈ 1530`. Peça na frente e no alto (`z > 0`, `y > 600`) quase nunca entra no
quadro: na frente, fique perto das bordas laterais e de cima do enquadramento aberto.

## Ficha

```js
Relevo.define('temple', {
  fog: [r, g, b] | null,           // cor da neblina (padrão: base do céu do cenário); null = sem neblina
  fogNear: 500, fogFar: 5200,      // começa/termina além do plano da luta, em unidades
  light: { amb: [r,g,b], ambI, sun: [r,g,b], sunI, dir: [x, y, z] },
  hitLight: [r, g, b],             // cor da luz de impacto dos golpes
  air: [{ kind, n, color, size, fall, sway, wind, front, zMin, zMax, top, opacity }],
  build(R) { return estado; },     // monta as peças uma vez
  step(R, st, dt, t, G) {},        // 60 Hz, desacelera na câmera lenta, para na pausa
  onEvent(R, st, e, G) {},         // eventos da luta (hit, wallBounce, groundBounce, guardBreak, superFlash, ko...)
  reset(R, st) {},                 // começo de cada partida no mesmo cenário (o build não roda de novo)
});
```

Clima (`air.kind`): `snow rain ember spark mote bubble petal leaf ash`. `drag` (padrão 2,2 por segundo) diz quanto o empurrão dos golpes dura:
0,3 a 0,6 dá poeira de gravidade baixa. `front` é a fração que passa entre a luta e a
câmera (0,1 a 0,2; mais que isso atrapalha a leitura). Os golpes empurram o clima sozinhos.

## Kit (`R`)

| chamada | o que faz |
|---|---|
| `R.solid(geo, cor, o)` | peça com sombreado de 2 tons e contorno de tinta (casca invertida com normais suavizadas). `o`: `at, rot, scale, parent, layer ('back'/'front'), ink (false ou espessura, padrão 2.2), inkColor, mat, emissive` |
| `R.many(geo, cor, lista, o)` | muitas cópias numa só chamada de desenho (`InstancedMesh`): `lista = [{ at, rot, scale, color }]`. **Use para tudo que repete** |
| `R.toon(cor, o)` / `R.flat(cor, o)` | materiais em cache: toon (recebe luz) e chapado (`add`, `opacity`, `side: 2`) |
| `R.glow(cor, tamanho, o)` | halo aditivo em sprite (lanterna, brasa, olho) |
| `R.light(cor, intensidade, distância, o)` | luz fixa do cenário. **No máximo 3 por cenário** (cada uma pesa em todo material). Intensidade em candela do Three.js: ~20000 a 80000 para lanterna a ~600 de alcance |
| `R.group(o)` | grupo vazio posicionado (o pivô de peças compostas) |
| `R.swing(obj, { mass, damp, stiff, axis, wind, onKick })` | pêndulo: gira em volta da origem do `obj` quando a luta passa perto; `onKick(força)` toca som |
| `R.sfx(nome, ganho, x)` | som com posição estéreo pelo `x` do mundo |
| `R.flash(x, y, rgb, força, vida)` / `R.push(x, y, raio, força)` | luz e empurrão próprios |
| `R.rng(semente)` | sorteio determinístico para espalhar peças |
| `R.T`, `R.time`, `R.cam` | Three.js, tempo do cenário, câmera (`{ x, y, d, halfW, half }`, pode ser null antes do 1º quadro) |

Cores: `[r, g, b]` de 0 a 255 ou `0xRRGGBB`. Sem `ColorManagement`: a cor pedida é a cor na tela (antes da luz).

## Modelos do Blender

Peças com forma de verdade (lanterna Kasuga, chacal, engrenagem, leme, coral) são modeladas no Blender por script e
entram no jogo como malha pronta:

- **Modelar:** `tools/relevo/pecas/<grupo>.py`, uma função por peça com `@peca('nome', tris=alvo)` (de
  `tools/relevo/registro.py`), usando as ferramentas de `tools/props/comum.py` (caixa, torno, cilindro, tronco, tubo,
  esfera, toro, prisma, girar, `mat`, `mat_emissao`). Unidades do jogo (lutador ≈ 230), pé em z = 0, y para o fundo.
  Os 39 props dos itens (`tools/props/modelos`) também exportam, pelo nome do kind.
- **Exportar:** `Blender -b --factory-startup --python tools/relevo/exportar.py -- --so nome1,nome2 [--render pasta]`
  (`--props` exporta todos os props; `--render` grava uma prévia EEVEE de cada modelo para conferir). Cada material vira
  cor nos vértices (sRGB); os de `mat_emissao` viram a parte "luz", desenhada sem sombra. Malha triangulada, reduzida
  para o alvo de triângulos, posições em Int16, normais em Int8.
- **Saída:** `assets/relevo/geo/<nome>.json` (cache por modelo, sem compressão) e `assets/relevo/modelos.js`, um script
  só (o jogo abre por `file://`) que chama `RelevoModels.add`. Não editar à mão. No bundle os buffers (`p n c uv i`)
  vão em DEFLATE cru com `z: 1` (~40% menor); o núcleo descomprime (`rlvInflate`, síncrono) na 1ª vez que o modelo é
  usado. `--so nada` só refaz o bundle a partir do cache. `RLV_SAIDA=<pasta>` desvia geo/ e o bundle (testar sem
  mexer no jogo).
- **Usar:** `R.model('nome', { at, rot, scale, parent, layer, ink, inkColor, tint, lightTint })` devolve um grupo
  (corpo toon + contorno + luz). `R.models('nome', [{ at, rot, scale }], o)` faz muitas cópias com um desenho por parte.
  A geometria é decodificada uma vez e fica em cache entre cenários. Eixos: Blender (x, y, z) → jogo (x, z, −y).
- Peça presa a um grupo depois do `place` (`g.add(mesh)` direto) herda a camada do grupo no levantamento do cenário.

### Texturas assadas

Peça que pede textura ganha UV e um atlas pintado pelos materiais procedurais do Blender; o resto do caminho (cor nos
vértices, luz própria, contorno) não muda.

- **Pedir:** `@peca('nome', tris=3000, tex=256, ao=0.5)`. `tex` = lado do atlas em px (128, 256, 512; `'auto'` escolhe
  pelo tamanho: < 70 unidades → 128, < 260 → 256, senão 512); `ao` = quanto a oclusão escurece frestas (0 a 1, padrão
  0,45). A função também pode devolver `{'tex': ..., 'ao': ...}`. Props dos itens texturizados ficam em `TEX_PROPS`
  (exportar.py). `--sem-tex` exporta tudo só com cor nos vértices (rápido, para mexer na forma).
- **Materiais:** use a biblioteca `tools/relevo/materiais.py` (`import materiais as M`): `madeira` (veio em x/y/z e
  nós), `laca` (laqueada gasta mostrando a madeira), `pedra` (manchas, salpico, líquen opcional), `granito`, `arenito`
  (estratos), `concreto` (furinhos, escorridos, limo e linha d'água), `neve`, `bronze` (pátina de verdete),
  `latao`, `ouro` (folha batida), `ferro` (carepa, ferrugem, escorridos), `tinta` (pintura com lascas e sujeira),
  `ceramica` (vidrado com craquelê), `papel_arroz`, `bambu`, `corda`, `tecido`, `folhagem`, `casca`, `coral`,
  `pele_macia`, `basalto`. Cada função recebe a cor principal (sRGB, `'#rrggbb'`) e deixa essa cor parada no Principled,
  então a mesma peça exporta certo com `--sem-tex`. `comum.mat` (ruído/veio simples) também assa.
- **Como assa** (`tools/relevo/textura.py`): modificadores aplicados e objetos juntados num só; Smart UV Project (60°)
  só nas faces de corpo, escala das ilhas igualada, empacotamento com 3 px de vão; Cycles na CPU assa o que entra no
  Base Color como emissão (metal escurece 10% como no caminho antigo; veios que brilham são somados) e, por cima, uma
  passada de AO (48 amostras) multiplicada. Margem de 16 px (dilatação) para os mipmaps. WebP qualidade 82 (cwebp do
  sistema; sem ele o gravador do Blender; sem WebP, PNG).
- **Formato** (dentro de `corpo`, para o bundle antigo também levar): `uv` (Uint16 u, v por vértice, 0..65535, origem
  embaixo à esquerda), `tex` (data URI), `texN` (lado), `avg` (cor média, enquanto a imagem não decodifica). O corpo
  texturizado não grava `c` (cor branca). Sem `uv`/`tex`, tudo como antes.
- **No jogo:** `RelevoModels.add` já começa a decodificar a imagem; `R.model`/`R.models` não mudam. O material é o mesmo
  toon com cor nos vértices + `map` (textura × cor do vértice × `tint`), um por modelo texturizado e tint, em cache;
  a textura é única por modelo (mipmaps trilineares, anisotropia até 4, sem conversão de espaço de cor: o byte vale
  como a cor dos vértices). Antes de a imagem chegar, e nos testes sem DOM, o `map` é um pixel da cor média. Geometria e
  textura são compartilhadas entre cenários (não descartam no reinício nem na troca); `RelevoModels.dispose(nome)` solta
  tudo (o `add` de um modelo que já existe chama sozinho).
- **Arte:** o jogo é toon de 3 faixas com nanquim: textura dá matéria (veio, mancha, frestas, desgaste) com contraste
  moderado. A densidade fica perto de 1 texel por unidade, então detalhe menor que ~3 unidades some; desenhe manchas,
  poros e salpicos a partir disso. A prévia (`--render`) mostra o atlas aplicado e grava `<nome>_atlas.webp` ao lado.
- **Custo:** uma textura por modelo (não por cópia), nenhuma chamada de desenho a mais. Memória de GPU com mipmaps:
  128² ≈ 85 KB, 256² ≈ 350 KB, 512² ≈ 1,4 MB. No bundle, o atlas pesa 1 a 60 KB (WebP) e cada vértice 13 bytes
  (posição 6, normal 3, UV 4) contra 12 sem textura, antes da compressão; as costuras do UV aumentam os vértices em
  ~30 a 80%. Assar leva de 4 a 70 s por peça (CPU). Em 16/12/2026: 40 modelos, bundle de 1,89 MB (24 do mar/oriente
  com 291 KB de texturas, 1,18 MB; os 16 elementos fixos, 0,70 MB); meta do bundle inteiro: até ~2,5 MB.
- **Ajudantes de forma:** `tools/relevo/pecas/_formas.py` (`chanfrar` bisel por modificador, `elipsoide`,
  `cone_eixo`, `caminho_tubo` por pontos, `apontar`). Arquivo com `_` não é carregado como grupo de peças.
- **Redução e faixas:** o decimate (alvo `tris`) não respeita a borda entre materiais; peça listrada (farol) fica com
  o alvo acima da contagem real, senão as faixas viram losangos na textura.

## Regras de arte

- **Complementar o 2D, não repetir.** O fundo 2D já tem montanhas, prédios e silhuetas. O 3D entra onde a
  profundidade ganha: objetos entre o fundo e a luta (z de -150 a -2500), coisas que se mexem e reagem, e pouca coisa
  na frente. Antes de desenhar, capture o cenário sem 3D (`node tools/shot.mjs relevo:<id>`, quadro "sem 3D").
- **A faixa da luta fica legível.** Lutadores são quase pretos: nada escuro e grande atrás deles na altura de 0 a 300
  perto de `z = 0`; peças próximas (z > -400) ficam baixas ou nas laterais. Na frente (`z > 0`) só bordas da tela
  (galho no canto, corrente pendurada, beiral) e nunca no centro da luta.
- Cores e tinta combinando com o cenário (contorno 0x0b0b10 padrão; em cenário claro e distante, `inkColor` mais
  suave). Neblina ajustada para que as peças do fundo se fundam com a pintura.
- Interação é o que faz o 3D valer: lanternas e sinos que balançam e soam, peças que acendem com o golpe, coisas que
  giram, boiam, pingam. Reaja aos eventos em `onEvent` (golpe forte perto, parede, nocaute, supremo).

## Sons prontos para peças (src/audio/sfx-relevo.js)

`bellToll chime lanternRattle bambooKnock clothFlap chainRattle metalClank tileClatter waterSplash glassTink stoneGrind
woodCreak steamHiss debrisClick` (todos aceitam `ganho` e posição `x`). Não invente outros nomes: som inexistente é
silêncio.

## Orçamento (conferido por `tests/relevo.test.mjs`)

220 chamadas de desenho (cada `solid` com contorno = 2; cada `many` = 2; cada clima = 2), 160 mil triângulos, 3 luzes
fixas. O núcleo mede o custo no aparelho de quem joga e reduz a resolução (ou desliga até a próxima partida) se o 3D
sofrer.

## Verificar

```
node --test tests/relevo.test.mjs
node tools/shot.mjs relevo:<id> out/relevo/<id>.png --cols 3
node tools/relevo-perf.mjs <id>          # GPU real (Metal); o "+ms" com 3D deve ficar abaixo de ~1,5 ms
```
