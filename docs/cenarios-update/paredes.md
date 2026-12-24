# Paredes vivas (F2): bloco para o docs/COMBOS.md §4j

> Copiar a seção abaixo para o COMBOS.md como §4j. Só apresentação: a simulação não muda (impressão digital igual com e sem).

### 4j. Paredes vivas

**O que é.** As paredes do fim da arena deixaram de ser um retângulo pintado. Cada uma é um **material** da biblioteca
(`WALL_LIB`, registrado com `defineWallMat`) com profundidade: face, face de dentro recuando para o fundo (espessura
`T`, projeção oblíqua como a do chão), sombra no chão, luz de recorte, textura e traço de nanquim. A paleta sai da tinta
e do céu do cenário (`tone` misturado à tinta por `blend`) ou da opção `color`. Tudo é pintado **uma vez** em folhas do
Biombo; o quadro só copia folhas.

**Arquivos.**
- `src/scene/paredes.js`: o motor (`Paredes`, `defineParede`, ajudantes `par*`: rachadura, buraco com cratera, entulho,
  lascas, sombra, aguada).
- `src/scene/paredes-mats.js`: `stone` (blocos aparelhados, `snow`), `rock` (rocha bruta em estratos, `wet`, `glow`
  com veios acesos), `brick` (`bw`, `bh`), `tile` (telhas vidradas em escama penduradas).
- `src/scene/paredes-mats2.js`: `wood` (tábuas em pé, vigas, poste, rodapé de pedra; `lacquer`, `plinth`,
  `planks: 'h'` para tábuas deitadas), `bamboo`, `metal` (chapas rebitadas, `rust`), `glass` (caixilho, `frame`),
  `paper` (shōji; `frame`, `seal`, `leaves`).
- `src/stages/palco-paredes.js`: os 13 cenários antigos (`PAREDES_PALCO` + `extendStage`).
- `plain` continua existindo (a de antes).

**Três estados.** `inteira (0) → rachada (1) → muito rachada (2)`. O dano acumula por lado; passa de estado em
`PAR_LIMIT = [1, 2.4]`. Cada estado é uma folha própria do Biombo (`parede:<cenário>:<material>:<opções>:<e|d>:base`,
`:alto`, `:d1`, `:d2`, `:glow`), **sem `time` dentro**: a chave é o que muda. A folha do estado seguinte é pré-pintada
invisível (`alpha 0`) para a troca não custar no quadro do baque; ao chegar em 2 a folha `:d1` sai da memória.
As marcas de golpe (estrela, rasgo, mossa, teia, lasca; até 14 por parede, as mais velhas saem) e o estado ficam até o
fim do round; `roundStart` e `reset` do cenário zeram.

**De onde vem o dano (eventos da simulação, lidos na apresentação).** O Bastidor encadeia `Paredes.onEvent/step/reset`
depois dos ganchos do próprio cenário (`basLive`; estender de novo troca, não empilha).

| evento | efeito |
|---|---|
| `wallBounce` (lutador; projétil com `ptype` é ignorado) | força da velocidade de volta (`vin = |vx|/0.42`, k = vin/1300 em 0.5..1.5): dano `0.5 + 0.5k`, marca, lascas e som. Um baque forte já racha |
| `hit` com o alvo colado na parede | golpe pesado (`big ≥ 1` ou `dmg ≥ 10`): `0.06 + 0.1·big + 0.004·dmg`; KO: 1.1 + tremor, brilho e pó |
| `cineHit` / `cineFinal` colados na parede | 0.18 / 1.1 + reação |
| `superFlash`, `roundKO` | tremor da parede, brilho aditivo na borda e pó caindo do alto (as duas paredes) |
| `koLand` colado na parede | poeira no pé |

**Partículas por material.** `burst(x, y, dir, k, K, side)` de cada material, com `Particles` (DUST, DEBRIS, SPARK, GLOW,
SHARD, STREAK, EMBER) e, quando faz sentido, `Kairos.debris` (rock, plank, shard). Pedra e rocha soltam lasca e pó;
madeira e bambu, farpa; metal, faísca e brilho; vidro, caco; papel, flocos; telha, caco vidrado; lava, brasa.
Som do estado novo (`sound`) e do baque (`hitSound`), todos já existentes em `sfx-props.js`.

**Modo keep (parede própria mantida).** `extendStage(id, { walls: { mat, keep: true, ... } })` mantém a arte do
cenário e põe por cima só o dano (recortado à face, sem pintar ar), as marcas, o tremor (a arte própria treme junto) e o
brilho. O traço padrão da face continua o do cenário.

**Ficha de material** (`defineParede(nome, ficha)`; obrigatórios `tone`, `paint`, `damage`, `mark`):
`tone` [r,g,b], `blend` (quanto da tinta do cenário entra), `T` (espessura, padrão 30), `opts` (opções próprias
aceitas), `palette(P, st, o)`, `layout(K)` (sorteio com `K.rr(tag)`), `paint(c, K)`, `damage(c, K, n)`,
`mark(rr, u, y, k, K)`, `burst(x, y, dir, k, K, side)`, `glow(c, K)` (folha acesa que pulsa, só com `o.glow`), `sound`, `hitSound`.
Opções comuns a todos: `mat, keep, edge, crack (false = não racha), debris, particles, dust, sides (1 ou -1: só um
lado vivo), color, rim, blend, res`. Opção desconhecida gera `console.warn`; material inexistente gera erro.

**Os 13 cenários.**

| cenário | parede | por quê |
|---|---|---|
| temple | `stone` + neve | parede padrão trocada por blocos aparelhados com neve nas juntas |
| storm | `rock` molhada | rocha bruta com escorridos |
| lava | `rock` escura com veios acesos (`glow`) | os veios pulsam na folha `:glow`; brasa no baque |
| beco | `brick` keep (44×20, casando com os tijolos do beco) | o beco já solta tijolo e entulho: sem partículas próprias |
| lunar | `rock` keep cinza | regolito; sem partículas (o cenário tem as dele) |
| recife | `wood` keep, `planks: 'h'` | casco de tábuas deitadas |
| quebramar | `stone` keep, `sides: 1` | só o farol racha; à esquerda são tetrápodes |
| santuario | `wood` keep laca escura | |
| lux | `stone` keep mármore negro | |
| necropole | `stone` keep, `crack: false` | já tem rachaduras acesas próprias que crescem com o baque: aqui só tremor, brilho e pó |
| acrecao | `metal` keep, `crack: false` | idem |
| conves | **fora** | a "parede" é cordame e amurada, que racham pela regra Balanço (simulação, `pvvList`); rachadura só de vista brigaria com a da regra |
| abismo | **fora** | o pilar é feito de blocos soltos que a física de apresentação empurra e gira (`abismoPillarHit`); uma folha parada descolaria dos blocos |

**Custo** (Chromium com Metal, M1 Pro, 1920×1080, `node tools/paredes-perf.mjs`): `drawWalls` 0,10–0,12 ms por
quadro em média com paredes novas (p95 0,2 ms; antes 0,04–0,06 ms), 0,08–0,10 ms nas de keep. Picos: a primeira
pintura das folhas (3–7 ms, uma vez por round/cenário) e a pré-pintura da folha seguinte no baque que muda de estado
(~1,3 ms, uma vez). Memória: ~15 MB por cenário em luta (a escala pedida ao Biombo tem teto de 2,4 px por unidade; a
metade de cima da parede, que some em aguada, vai em meia resolução).

**Como ver.**
- `node --test tests/paredes.test.mjs` (impressão digital igual com e sem; estados sobem e zeram; materiais; 13 cenários).
- `node tools/shot.mjs paredesMat out/paredes/materiais.png --cols 6 --scale 0.35` (9 materiais × 3 estados).
- `node tools/shot.mjs "paredesTour:0:<ids>:1" out/paredes/antes-depois.png --cols 6 --scale 0.3`.
- `node tools/shot.mjs "paredesZoom:<ids>:1,2:1.3:1" out/paredes/palcos-dano.png --cols 6 --scale 0.3`.
- `node tools/shot.mjs paredesLuta:temple out/paredes/luta-templo.png --cols 4 --scale 0.45` (quiques de verdade + supremo).
- Prévia de um material num cenário qualquer: `Paredes.preview('temple', 'glass')`; `Paredes.preview(null)` volta.
