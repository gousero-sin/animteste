# 3DMatrix: poderes 3D de verdade no motor 5.0

O corpo do lutador continua no MoveGo (5.0, 2D, em z = 0). O **poder** vive em 3D: tem x, y e z, gira, passa por trás e
pela frente dos lutadores, e **só machuca onde cruza o plano da luta**. O 3D decide o acerto; não é enfeite.

| arquivo | o que é | onde roda |
|---|---|---|
| `src/matrix/mx-math.js` | matrizes, splines, FABRIK, fatias no plano | simulação |
| `src/matrix/mx-world.js` | entidades: `mxDefine`, `mxSpawn`, `mxOf`, `mxKill`, `mxDanger` | simulação |
| `src/matrix/mx-host.js` | posse: `mxBorrow`, `mxRestore`, `mxBaseChar` | simulação |
| `src/matrix/mx-kit.js`, `mx-shaders.js` | peças: tubo, fita, energia, olhos, buraco negro, tornado | vista |
| `src/matrix/mx-view.js` | `mxActor`, `mxBody`, `mxFx`, `MatrixView` | vista |

Testes: `tests/matrix.test.mjs`, `tests/matrix-view.test.mjs`. Demonstração: `tools/scenarios-matrix.mjs`
(`node tools/shot.mjs matriz out/x.png --cols 3`, `posse:tide:X`). Leia os cabeçalhos dos seis arquivos: são o contrato.

## Eixos
- **Simulação:** x como os lutadores; y para **baixo** (chão 0, ar negativo); z > 0 perto da câmera, z < 0 no fundo.
- **Vista (three):** y para **cima**. `K.p([x, y, z])` converte. A raiz de um ator já segue a entidade convertida.
- Em z = 0 uma unidade 3D tem o mesmo tamanho de uma unidade 2D: a peça encaixa no esqueleto.

## Simulação
```js
mxDefine('bhAro', { life: 300, hits: 99, rehit: 45, limit: 1,
  hit: { dmg: 18, stun: 14, bstun: 10, kb: [120, 0], h: 'mid', fx: 'bhCorte', sfx: 'bhCorte' },
  init(M, F, O, E, o) { E.ry = o.giro; }, step(M, F, O, E) { E.x = F.x; E.y = F.y - 110; E.ry += 0.05; },
  slice: E => mxSliceRing([E.x, E.y, E.z], mxEuler(E.rx, E.ry, E.rz), 120, 8),
  onContact(M, F, O, E, r, p) {}, onEnd(M, F, O, E, why) {} });
mxSpawn(M, F, O, 'bhAro', { giro: 1 });
```
- Tudo em `E` é número, lista ou objeto simples (o replay copia). Sem `Math.random()`.
- As entidades andam no `projStep`, depois dos dois lutadores, e param no hitstop, no clarão e na cinemática. Contra si
  mesmo o resultado é igual nos dois slots se a regra não depender do slot.
- O acerto passa por `applyContact`: bloqueio, aparo, armadura, escala de combo e ganchos do elenco funcionam. `pinv`,
  parede (`wall: true`) e reflexo (`reflect: true`) já são tratados.
- A CPU rival já enxerga: `mxDanger` lê a fatia. Aviso visível antes de ferir é obrigação do poder (`active` falso no preparo).
- `F.mxZ` (só desenho): quem carrega um lutador em volta de si escreve a profundidade dele a cada quadro; solto, volta a
  0 sozinho. O corpo encolhe ou cresce e passa para trás ou para a frente do 3D.
- No round novo e no começo do supremo, mate ou recolha o que não deve ficar.
- Durante o supremo de um lutador, a vista recolhe sozinha os poderes que o OUTRO deixou no palco e os devolve no fim (`offCine`).
  Para conferir: `node tools/shot.mjs supremoContra:<p1>:<p2>`.
- O `k` da posse vale para o corpo a corpo, para a peça montada na hora do acerto e para o projétil que nasceu nela (`mxScaled`).
- Luta em tempo real, com erros e engasgos: `node out/3dmatrix/ao-vivo.mjs <p1> <p2> <cenário> <segundos> <saída.png>`.

## Vista
```js
mxActor('bhAro', { mark: '255,200,120', shadow: 90, end: 0.25,
  build(K, E, F) { return { aro: K.solid(K.torus(120, 8), 0xd9b25a, { ink: 3 }) }; },
  step(st, E, c) {}, pose(st, E, c, skels) {}, fade(st, k) {}, wire: E => [[/* pontos da simulação */]] });
mxBody('holy', { build(K, F, view) {}, step(st, F, c) {}, pose(st, F, S, c) {} });
mxFx('bhLasca', { life: 0.5, build(K, o) {}, step(st, u, c, o) {} });   MatrixView.fx('bhLasca', { x, y, z });
MatrixView.flash(x, y, z, [255, 200, 120], 1, 0.3);                    // luz de impacto
```
- `mark` acende em 2D o ponto exato onde a fatia corta o plano. **Todo poder que acerta tem `mark` e `wire`** (o traço de
  reserva sem WebGL, que também precisa ser jogável).
- `free: true`: a raiz fica na origem e você escreve posições em coordenadas do mundo (tubos, cobras, fitas).
- `mxBody` roda também no **boneco dos menus**: `c.M` é nulo e `F` não tem estado de luta. Toda leitura de estado precisa
  de valor padrão. Lá ela é desenhada com a câmera do cartão: não use posições absolutas, só o esqueleto `S`.
- O supremo desenha em 3D pelo `mxBody` (lendo `c.M.cine`: `id`, `f`, `a`) ou por `mxFx`, porque as entidades param na
  cinemática.
- O contexto WebGL é um só, na resolução da tela. Divida geometria com `K.geo(chave, construtor)`, repita com `K.many`, e
  não crie material por quadro. Meta: até 2,5 ms por quadro com tudo aceso (`MatrixView.ms`, `?debug`), até 90 chamadas
  por lutador.
- **O 3D tem de parecer do mesmo jogo:** cor chapada em dois ou três tons, contorno de tinta grosso (`ink` de 2,5 a 4),
  forma com silhueta. Nada de fumaça cinza, brilho lavado ou plástico liso. Contra céu claro o aditivo some: use tinta e
  cor cheia.
- A arte 3D nunca esconde rosto, mãos e pés dos dois lutadores por mais de meio segundo.

## Posse
`mxBorrow(M, F, O, charId, golpe, { k })` faz `F` executar o golpe **verdadeiro** de outro lutador. `F.char` muda até o fim
do golpe; a vista troca sozinha para o corpo do dono e o `mxBody` de quem pegou continua desenhado. Leia sempre
`mxBaseChar(F)` para saber quem ele é. Eventos: `mxBorrow { host, id, base }` e `mxReturn { host, id, why }`.
