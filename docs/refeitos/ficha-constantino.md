# constantino — Constantino

**Aprovada pelo usuário em 5/12/2026 com todas as recomendações** (as seis "Decisões para o usuário" valem na opção recomendada).

Refeito do zero no motor 4.5 (pedido do usuário em 5/12/2026: "mais fiel e com mais magias"). Ficam o `id`, o nome (decisão 1), a posição no elenco,
a aba **MERGIES** e a casa `beco`. Hoje: `engine: 4`, 206,2 KB em dez arquivos de `src` (desenho 36,8 KB), sete especiais, Preço de Sangue e Dívida.

- **short** `CONSTANTINO` · **glyph** `咒` (o encantamento falado; livre no elenco; sai o `債`) · **prefixo** `trq` / `TRQ` (truque; `rg -n -i '\btrq[A-Z_]'
  src tests tools index.html` em 5/12/2026: zero; em `docs`, zero antes desta ficha) · **arma do rig** `sigil` (a junta é a ponta que risca) · `engine: 4.5`
- **desc** (`CHAR_DEFS`, 168 caracteres, três linhas inteiras no cartão da seleção; revisão de 6/12/2026, o "↓ + pesado" fica na `desc`
  do `HD`): *'Cada especial é uma palavra em latim: IGNIS, SAL, FUMUS e AQUA dizem com o quê; VADE, SURGE e RETRO, para onde. Duas
  seguidas são outro feitiço. Falar queima o cigarro.'*
- **Conceito.** O ocultista de beco que nunca ganhou uma briga limpa: soca mal, chuta canela e vence **na conversa**. Latim de igreja dito com o cigarro
  no canto da boca e riscado no ar com a brasa: uma palavra é um feitiço, duas em seguida são uma frase, que é outro. **O blefe está na gramática**: o
  rival vê a primeira palavra e não sabe a segunda. Quem bloqueia leva o Vade Retro, quem bate com a marca no peito apanha do próprio golpe, quem pula
  leva o braço do demônio. Atrás dele, três fantasmas sem rosto: os amigos que perdeu.
- **Silhueta** (lê a 30%: **sobretudo bege até o meio da canela, aberto na frente com camisa e gravata à vista + gola levantada + tufo loiro espetado
  + ponto aceso do cigarro com a fita de fumaça + ombros caídos, uma mão no bolso**). Alto, magro, desleixado: `rig.scale 1.03`, `lw 14`, `tw 17`, `hr
  20`; tronco caído (`ln` 12), cabeça baixa e de lado. Rosto à mostra, barba por fazer, meio sorriso. **Roupa** do ocultista: sobretudo surrado (manchas,
  barra desfiada, cinto solto), terno escuro amarrotado, camisa branca aberta, **gravata frouxa e torta**, sapatos gastos. **Traços próprios**, de obra
  nenhuma: o **caderninho de recibos** onde ele anota o que cada demônio lhe deve (HUD, vitória, supremo) e o **isqueiro de latão com o `咒` gravado**.

**Peças físicas** (`draw-constantino-rig.js`, `look.attach`).
- **Sobretudo** (`look.cloth`): costas `cape` (cols 5, rows 9, w 42, len 132, `tatter` 0,05 na barra, `wind` 220, `flare` 0,3), abas `strip` da frente
  (`bone: ['hip', 'kF']`, `at: 0.05`, 3×6, len 84, `layer: 'front'`) e de trás (`['hip', 'kB']`, `at: 0.05`, 3×6, len 86). Pano pesado: no ar fecha e
  chicoteia para baixo (nada de asa: a aba tem cinco capas longas e as asas do Samael); ≤ 1,15× (LIÇÕES §4); `NaN` → `ready = false`. **Gravata**
  `PhysRope` 6 nós (46 u); **cinto** duas de 5 (30 u); **fumaça** do cigarro `PhysRope` 14 nós (90 u), gravidade negativa (ao falar, a ponta vai ao
  sigilo); brasa, tampa do isqueiro (estalo que passa do ponto), chama e seis mechas em `VecSpring`. **Mãos** (`aux`/`nk`): 0 solta, 1 punho, 2 cigarro,
  3 isqueiro, 4 sal, 5 frasco, 6 palma, 7 bolso, 8 caderninho.
- **Os fantasmas**: três vultos sem rosto (alto e magro, baixo e largo, uma mulher de cabelo comprido) em `VecSpring` de 2 eixos (`hz` 1,2, `zeta` 0,9)
  atrás de pontos a 60, 110 e 160 u no rastro dele (`F.hist`); rastro curto (parado) ou `Puppet`: recuo fixo de 60, 110 e 160 u atrás, balanço de 3 u. A
  28%, só **apresentação** (nenhum `PROJ`, nenhuma caixa); aparecem parado, na entrada, na vitória, no `HB`, no `KCB` e no supremo; a 12% na recarga do `HB`.
- **Paleta.** Sobretudo `#b39b6c` / `#8a7450` / `#5c4b30` / `#d8c597`; terno `#2a2b31` / `#18181d`, fio de luz `#4a4a55`; camisa `#e9e4d6`; gravata `#5e1420`;
  cabelo `#d8b75a` / `#9d7f34`; pele `#e3c3a0`; latão `#b58a3c`; brasa `#ff8a2a` / `#ffe0a0`. **Giz-ouro** só nos sigilos: `#f3d27b`, miolo `#fff6d8`,
  cinza `#6b5d4a`. Sal `#f4f1ea` / `#a9b3bd`; água benta `#cfe8f2`; **fumaça de tabaco** morna `#a39a88` / `#cfc6b4` (longe do cinza-azul da névoa);
  fantasmas `rgba(200,214,226,0.28)`. `accent: '#e6dfcc'` (branco de giz; Samael `#f5d26a`, Destiny `#f2c33a`, Sanctum `#f5a623`), `glowRGB: '255,138,42'`
  (a brasa), `smearRGB: '196,170,120'`. Contorno `#15110c`. Conferir ao lado do Samael na seleção.
- **Papel e stats.** Fala de longe, pune de perto, foge bem. `hp 980` (hoje 1060; mediana do elenco), `walkF 252`, `walkB 240`, `run 640`, `dashV 1040`,
  `bdashV 960`, `jumpV 1290`, `jump2V 1030`, `maxJumps 2`, `airDashes 1`, `gravity 3320`, `fallMax 1580`, `weight 0.98`.
- **Tamanho ≈ 247 KB** (teto 260): `fighters` 20; `draw` 26, `-rig` 15, `-motion` 7, `-extra` 8 (desenho 56); `moves` 26, `-special` 24, `-extra` 26 (frases),
  `-plus` 11, `-combos` 22; `fx` 22, `-combo` 11, `-cine` 11, `-extra` 7; `sfx` 11. Medir no primeiro dia; primeiro corte: AQUA só com o Gêiser.
- **Exceção de tamanho aprovada em 6/12/2026:** 275.528 bytes (269,1 KiB) em `src`, desenho 56,8 KiB (depois da segunda revisão; antes, 270.764 B). Motivo: os itens MELHORAR da revisão (frases e palavras maiores com o selo que fecha a frase, fantasmas com contorno no `HB` e no `KCB`, credores maiores e o palco escuro no supremo, a garra do `SU`, o HUD do tamanho do da Iara) não cabiam nos 260 KiB.

## Mecânica: Latim de Beco (estado em `src/moves/constantino.js`, determinístico, igual nos slots 0 e 1)

- **Estado** (zera a cada round; só números e textos, seguro para o `structuredClone` de `tests/props.test.mjs:56`): `F.trqCig` 0 a 100 (começa 100),
  `F.trqCigT`, `F.trqWord`, `F.trqWordT`, `F.trqLast` (última matéria), `F.trqBlockT`, `F.trqVoltaT`, `F.trqGrim` (13 bits), `F.trqLabel`/`T`.
- **1. Palavras.** Cada especial diz uma palavra e já é um feitiço. **Matérias** (com o quê): IGNIS (`SN`) e SAL (`SD`) no chão, FUMUS (`JS`) e AQUA
  (`JSD`) no ar. **Ordens** (para onde): VADE (`SF`, à frente), SURGE (`SU`, de baixo), RETRO (`SB`, de trás). No primeiro quadro ativo a palavra **fica
  no ar** (`F.trqWordT = 80`), em maiúsculas de giz-ouro de 22 u que queimam como pavio; com matéria, três setinhas (→ ↑ ←), **cada uma com o ícone do
  que aquela ordem faria**: o jogador aprende as 12 frases jogando. São `special` (o selo e a `lockHandT` as calam); `HD` e `HB` só com `lockHandT`.
- **2. Frase.** Ordem dita enquanto uma **matéria** paira fecha a frase. **Tudo se decide no `script` do quadro 1** (o `startMove` grava `F.cd[id]` no
  quadro 0 e chama o `onStart` de novo na troca, `fighter.js:203-204`): frase, ordem sozinha ou `Cadê o Fogo?`; troca com `startMove(M, F, id, 0)` (como
  `exorcist-special.js:60-63`); **cobra o cigarro uma vez** e só grava a recarga do que saiu (o objeto `SB` não tem `cd`; `F.cd.SB = 120` só no RETRO
  sozinho). **4 matérias × 3 ordens = 12**, mais **VADE › RETRO**: **13 frases**, ids `SIV SIS SIR SSV SSS SSR SFV SFS SFR SAV SAS SAR SVR`.
  - **Não fecha** (sai a ordem sozinha) com a frase em recarga, sem cigarro para ela ou fora do prazo; outra sequência só troca a palavra no ar. Matérias
    têm `cancel: ['S']`. **A palavra cai da boca** quando um golpe o acerta (`onDefend`, `'hit'`) e **quando ele segura defesa 10 quadros** (decisão 5).
  - **Combo fluido deixa uma matéria no ar**, de graça, no **último quadro** do combo e valendo 100 (o rival sai do chão 70 a 76 quadros depois do último
    acerto: a ordem cobra no levantar; testar contra `tide`, `koi`, `kane`).
  - **As 13 frases estão na lista de golpes**: não são `hidden`; têm `desc` com a entrada e `cmd` (`'S › → S'`). Pedido à integração: o `moveCommand`
    (`src/ui/movelist.js:31`) usar `mv.cmd` e um grupo `FRASES` (`mv.frase`); sem isso caem em `OUTROS`, e a `desc` diz a entrada. Ocultos: `SNF`, `JSNF`.
- **3. O cigarro** (`F.trqCig`). A brasa é a ponta que risca: **falar queima**. Matéria 8 (IGNIS, SAL), 10 (FUMUS), 12 (AQUA); ordem 12 (RETRO 10); a
  que fecha frase custa **18** em vez disso (VADE RETRO 20). Aceso, queima **1 a cada 40 quadros**. **Tragada**: frase que acerta +10, golpe devolvido +15,
  fim de combo fluido +8. **Outro Cigarro** (`HD`, não é `special`): no 8 joga a bituca (`PROJ.trqBituca`, 18; apagada, 12) e vai a 0; no 34 acende e vai
  a **100**; 48 quadros, vulnerável 14–40 (apanhou antes do 34, fica apagado); meta 1 a 2 por round. **Cadê o Fogo?** (`SNF`; no ar `JSNF` **Bolsos
  Vazios**, `air`, `landEnds`): especial sem cigarro vira 28 quadros apalpando os bolsos.
- **4. Quem Bate, Leva** (RETRO sozinho: **maldição, não guarda**; decisão 3). A brasa risca um sigilo de volta (↶) no peito do rival a até 160 u: 10 de
  dano, marca no acerto **ou na defesa** (`F.trqVoltaT = 150`, estado dele). O **primeiro golpe de corpo** do rival que o acerta ou que ele defende
  **volta**: no `onDefend` dele (`!P`, `'hit'` ou `'block'`, sem `cine`), `applyContact(M, F, A, h, [A.x, A.y − 100], null)` com `h` copiado de
  `TRQ_VOLTA_H = Object.assign({}, HIT_DEFAULTS, { idx: 29, kb: [360, 0], akb: [300, −300], stop: 8, bstun: 12, noScale: true, fx: 'trqVolta' })` (molde
  `cine.js:82`), trocando só `dmg = min(hit.dmg, 60) + 12`, `stun = max(hit.stun, 24)` e `h`. Ele **ainda leva o golpe**; nada de `absorbHit`; tiro não volta.
- **5. O que fica no palco.** **Tiros**: `trqSigilo`, `trqCorre`, `trqAnel`, `trqOnda`, `trqAnelAr`, `trqBituca`. **Postos sob ou atrás do rival**
  (`trqBaixo`, `trqSalJoelho`, `trqGola`, `trqGeiser`, `trqRoda`, `trqLaco`, `trqRespingo`): tiros de verdade com aviso de 12 a 24 quadros; o rival é lido
  **só no `step`** deles (`projStep`, depois dos dois, `sim.js:218`) ou por `histAt(O, 0)`; seguem 10 quadros e fixam; a IA do rival os vê chegando
  (`ai.js:286-289`), e estão. **Marcas de sal** (`trqLinha`, `trqAtras`) no molde do `chrono` (`chrono.js:26-30`): `solid`, `x = 1e6`, dono = o rival,
  dados em `P.o`; o supremo não as apaga (`cine.js:39`). **`noReflect`** em todo `trq*` (`projectile.js:118-129`); **`noClash`** nos postos e na Onda
  (`:144-156` não olha `active`). **Apagar tiro do rival** só com `P.owner === rival && !P.dead && !P.hold && !def.solid && !def.noClash && (!def.active
  || def.active(P))` (molde `gngTiroVem`). Pedido à integração: a marca `aiIgnore`.
- **Simetria.** Decisões só com estado próprio; rival lido no `step` dos projéteis ou por `histAt(O, 0)`; volta e tragadas no combate; "atrás do rival"
  com `dx = 0` usa o lado anterior (molde `mrnLado`). Nenhum `Math.random`.
- **HUD** (`look.hudDraw`, do tamanho do da Iara): o **maço aberto** com um cigarro de pé que encolhe com `F.trqCig` e a **palavra no ar** com o pavio;
  frase que acerta abre o **caderninho de recibos** por 45 quadros, com a frase escrita a giz. Sem barra reta, sem grade. `hudLabel`: `CIGARRO n`,
  `BITUCA`, `APAGADO`, `IGNIS…`, a frase, `MARCADO`, `QUEM BATE, LEVA`. **Leitura**: cada palavra risca o seu sigilo em 6 a 10 quadros (IGNIS triângulo
  com chama, SAL círculo com cruz, FUMUS anel, AQUA três ondas, VADE aro com seta, SURGE três divisas, RETRO seta em gancho ↶); a cinza some em 90.

| comando | palavra | golpe | `desc` (texto do jogo) | números |
|---|---|---|---|---|
| especial | IGNIS | **Chama na Mão** | IGNIS. A tampa estala e a chama salta da mão. Fica no ar: a ordem seguinte manda o fogo. | 7/6/16; 30 a 150 u; 16 + 22, M; custa 8; `cancel: ['S']` |
| → + especial | VADE | **Sigilo que Vai** | VADE: sigilo que voa. Após IGNIS, fogo no chão; SAL, linha contra tiros; FUMUS, anel que derruba; AQUA, onda benta. | 12/2/20; `PROJ.trqSigilo` 760 u/s, vida 44 (≈ 560 u), 44, `stun` 22; custa 12 |
| ↑ + especial | SURGE | **Sobe, Coisa Ruim** | SURGE: braço de demônio. Após IGNIS, fogo por baixo; SAL, sal nos joelhos; FUMUS, anel na gola; AQUA, gêiser. | 6/8/26; `inv` 1–6; anel em `x + 56·face`; 26 + 40, lança `[80, −1000]`; custa 12 |
| ← + especial | RETRO | **Quem Bate, Leva** | RETRO: o 1º golpe do rival volta nele. Após IGNIS, roda; SAL, sem volta; FUMUS, laço; AQUA, respingo; VADE, vade retro. | 8/3/18; 40–160 u; 10; marca 150; volta `min(dano, 60) + 12`; custa 10; `cd` 120 (no `script`); `cancel: ['S']` |
| ↓ + especial | SAL | **Sal nos Olhos** | SAL. Uma pitada de sal na cara: o rival esfrega os olhos. Fica no ar para a ordem seguinte. | 9/4/18; 40–190 u; 22, `stun` 30 (reação `trqCego`, só desenho); custa 8; `cancel: ['S']` |
| no ar: especial | FUMUS | **Anel Cadente** | FUMUS. No ar, sopra um anel de fumaça para baixo. A palavra espera ele pousar. | `PROJ.trqAnelAr` 45° para baixo, 520 u/s, vida 30; 28, `stun` 26; custa 10 |
| no ar: ↓ + especial | AQUA | **Frasco Bento** | AQUA. Mergulha e quebra o frasco de água benta no chão: o vapor empurra dos dois lados. | 6/20/10, `landEnds`, `landLag` 10; 34; respingo de raio 130: 24, empurra 360; custa 12 |
| ↓ + pesado | — | **Outro Cigarro** | Joga a bituca no rival e acende outro: o cigarro volta inteiro, mas o isqueiro demora. | bituca no 8 (18); acende no 34; 48 quadros, vulnerável 14–40 |
| ← + pesado | — | **Os Que Ficaram** | Os fantasmas atravessam o rival e repetem a última matéria que ele disse: ela volta a pairar. | 16/4/22; caixa 60–300 u; 20, `stun` 28, `kb` 0; `F.trqWord = F.trqLast` (80); `cd` 360 |
| supremo | — | **Recibo Trocado** | Três demônios vêm cobrar a alma dele. Ele abre o caderninho: quem assinou o recibo foi o rival. | `CINE.trqRecibo`, abaixo (decisão 2) |

**As 13 frases** (visíveis na lista; s/a/r contados da troca no quadro 1; a ordem que fecha custa 18; com `JS`/`JSD`, a ordem vem depois do pouso).

| entrada | frase | golpe | `desc` | números | forma · som |
|---|---|---|---|---|---|
| esp › →esp | IGNIS VADE | **Fogo que Corre** | IGNIS, VADE: o fogo corre rente ao chão até a parede. | 12/4/22 · `PROJ.trqCorre` 860 u/s, vida 34, caixa de 44 u; 14 + 14 + 22, B, o último `kd`; não deixa fogo no chão; `cd` 60 | três línguas de fogo em fila, risco de giz queimado atrás · chiado que corre e três estalos |
| esp › ↑esp | IGNIS SURGE | **Fogo por Baixo** | IGNIS, SURGE: o anel de giz se fecha sob o rival e o fogo sobe. | 14/2/24 · aviso 24 (a até 620 u), irrompe 24–40, caixa 70 × 220; 16 + 16 + 28, o último lança `[60, −820]`; `cd` 120 | anel de giz e língua de fogo torcida · rumor que sobe e rugido de maçarico |
| esp › ←esp | IGNIS RETRO | **Roda do Isqueiro** | IGNIS, RETRO: uma roda de fogo nasce atrás do rival e rola até ele, trazendo-o. | 12/2/22 · nasce 150 u atrás (a até 560 u), 700 u/s; 20 + 30, `pullTo` 90; `cd` 150 | roda dentada, a pedra do isqueiro gigante · raspar de pedra que passa |
| ↓esp › →esp | SAL VADE | **Risco de Sal** | SAL, VADE: uma linha de sal no chão; tiro do rival que a cruza morre. | 10/6/18 · corre 360 u em 12 quadros (20, B, uma vez) e fica 300 (`trqLinha`): mata, com o filtro, tiro do rival na faixa até 220 u de altura; não barra corpo; `cd` 300 | linha branca com sombra azul, grãos que pulam · chuva de grãos e estalo de cristal |
| ↓esp › ↑esp | SAL SURGE | **Sal até os Joelhos** | SAL, SURGE: cristais de sal sobem sob o rival e o prendem no chão. | 14/2/22 · aviso 18; 34, `stun` 46, `kb` 0 (reação `trqSalgado`); no ar, lança `[40, −700]`; `cd` 150 | cristais brancos em leque até o joelho · estalo seco de cristal |
| ↓esp › ←esp | SAL RETRO | **Sem Volta** | SAL, RETRO: o sal cai atrás do rival; quem recua a pé por cima dele se queima. | 12/2/20 · `trqAtras` 110 u atrás, 300 quadros, 90 u; recuar a pé por cima: `applyContact(M, F, O, TRQ_ATRAS_H, p, P)` com a marca e `dir` para o Constantino (o `face` da marca empurraria para longe, `combat.js:273`): 26, `stun` 24, `kb [160, 0]`; uma vez; pular é livre; `cd` 300 | arco de grãos que assenta em linha · grãos e um "tsc" de faísca |
| JS › →esp | FUMUS VADE | **Anel Rasteiro** | FUMUS, VADE: um anel de fumaça rola rente ao chão e derruba. | 10/4/20 · `PROJ.trqAnel` 640 u/s, vida 34; 26, B, `kd`; `cd` 60 | anel de tabaco rolando de pé como roda · sopro que rola |
| JS › ↑esp | FUMUS SURGE | **Anel na Gola** | FUMUS, SURGE: um anel desce pela cabeça do rival e aperta na gola. | 14/2/22 · aviso 16; 24, `kb [0, −520]`, `floaty` 0,35 (reação `trqGola`); `cd` 180 | anel que encolhe no pescoço e o ergue · sopro que aperta e pano esticando |
| JS › ←esp | FUMUS RETRO | **Laço de Fumaça** | FUMUS, RETRO: um laço de fumaça pega o rival pelas costas e o traz. | 12/2/20 · nasce atrás (a até 560 u); 22, `stun` 30, `pullTo` 64; `cd` 150 | laço de anéis encadeados na cintura · sopro ao contrário |
| JSD › →esp | AQUA VADE | **Onda Benta** | AQUA, VADE: uma onda de água benta empurra e lava os tiros do rival. | 12/4/22 · `PROJ.trqOnda` 700 u/s, vida 40, caixa de 70 u, `noClash`; 18 + 24, `kb [520, 0]`; apaga com o filtro o tiro do rival que tocar; `cd` 90 | crista clara com brilho de ouro e vapor · marulho e chiado |
| JSD › ↑esp | AQUA SURGE | **Gêiser Bento** | AQUA, SURGE: um gêiser de água benta joga o rival para o alto. | 14/2/24 · aviso 18; 40, lança `[0, −1250]`; `cd` 150 | coluna d'água com vapor e gotas de ouro · borbulho e jato |
| JSD › ←esp | AQUA RETRO | **Respingo na Nuca** | AQUA, RETRO: água benta na nuca; o rival cambaleia para a frente. | 12/2/22 · a até 560 u; 28, `stun` 60, dois passos para o Constantino (reação `trqTonto`); `cd` 300 | arco d'água, vapor na cabeça · respingo e chiado agudo |
| →esp › ←esp | VADE RETRO | **Vade Retro na Testa** | VADE, RETRO: agarra, põe a palma na testa e grita o latim na cara dele. | 8/3/26 · `grab`, `unblock`, 110 u (não pega em `blockstun`, `combat.js:59`); 20 (`stun` 44) + 80 no 34, `wb`, `[900, −300]`; `cd` 180 | sigilo aceso na testa, as letras do grito voando · sussurro gritado em dois tempos e um baque |

**Golpes de corpo** (briga de bar, suja e torta; 29 golpes somam 1268, a mediana do elenco é 1269 · s/a/r · altura A/M/B).

| id | nome | números | id | nome | números |
|---|---|---|---|---|---|
| `L1` | Jab de Bolso | 32 · 5/3/10 · A (a mão sai do bolso) | `L2` | Cotovelo Torto | 38 · 6/3/12 · A |
| `H` | Soco com o Isqueiro | 78 · 13/4/22 · M, a tampa estala no impacto | `HF` | Ombrada de Porta | 74 · 12/4/22 · M, empurra |
| `HU` | Queixo pra Cima | 62 · 9/5/22 · M, lança | `K` | Pontapé de Calçada | 50 · 8/4/15 · M |
| `KD` | Rasteira de Sapato Gasto | 52 · 9/4/19 · B, `kd` | `LF` | Passo e Tapa | 36 · 7/3/13 · M (costas da mão) |
| `LU` | Palma no Queixo | 34 · 6/4/14 · A, lança curto | `LD` | Soco Baixo de Briga | 30 · 6/3/13 · B |
| `LB` | Puxa pela Gravata | 32 · 8/3/15 · M, `pullTo` 70 | `KF` | Joelhada de Porta | 54 · 8/5/17 · M |
| `KU` | Chute de Tampa | 52 · 8/5/22 · A, lança (como quem chuta a tampa da lixeira) | `KB` | Coice de Sobretudo | 56 · 9/5/19 · M |
| `JL` | Tapa no Ar | 32 · 5/4/— · A | `JK` | Sola de Sapato | 44 · 6/6/— · M |
| `JH` | Martelo de Isqueiro | 28 + 40 · 8/12/— · A | `JLD` | Murro de Cima | 32 · 5/4/— · A |
| `JHD` | Mergulho de Sobretudo | 58 · 9/14/— · A | `JKD` | Salto no Capô | 46 · 6/16/— · A, `landEnds` |
| `LF2` | Outro Tapa | 30 · 6/3/15 · M | `LD2` | Soco no Joelho | 28 · 6/3/15 · B |
| `LU2` | Segundo Queixo | 30 · 7/4/19 · A, persegue no ar | `LB2` | Gravata Enrolada | 30 · 8/4/17 · M |
| `K2` | Segundo Pontapé | 38 · 7/4/17 · M | `KF2` | Joelho de Novo | 40 · 7/5/18 · M |
| `KD2` | Sapato no Tornozelo | 36 · 5/4/17 · B (pega antes de cair) | `KU2` | Tampa no Alto | 38 · 6/4/18 · A |
| `KB2` | Meia-Volta de Sobretudo | 38 · 6/4/18 · M | | | |

**Dez combos fluidos** (`fx/constantino-combo.js`; `multi`, `cancel: ['X']`, último `big: 2`, +8 de cigarro; leves 112 a 128, chutes 128 a 146; cada
um deixa uma **matéria** no ar, de graça: FUMUS 2, IGNIS 3, SAL 3, AQUA 2).

| id | nome | coreografia (palavra que fica) |
|---|---|---|
| `LC` | Anel na Cara | Dois jabs de bolso e o cotovelo; ele traga fundo e sopra um anel de fumaça perfeito, que pousa na cabeça do rival como auréola torta; o soco atravessa o anel e ele estoura (FUMUS) |
| `LCF` | X no Peito | Três ombradas avançando, uma por passo; na terceira a brasa risca um X de giz no peito do rival, ele dá um passo atrás, estala os dedos e o X estoura (`wb`) (IGNIS) |
| `LCD` | Roda de Sal | Dois socos baixos; ele dá a volta nos pés do rival despejando o saquinho num círculo fechado, sai com um passo e puxa a gravata dele: os pés não saem do sal e o rival cai de cara (`gb`, `kd`) (SAL) |
| `LCU` | Batismo no Ar | Palma que lança; ele pula atrás, destampa o frasco acima do rival e derrama a água benta na cabeça dele (dois acertos de chiado, vapor subindo) e o crava no chão com as duas mãos (`akb` para baixo, `gb`) (AQUA) |
| `LCB` | Mão Leve | Puxão pela gravata; ele passa por baixo do braço do rival e sai atrás (`crossUp` por roteiro) com um brilho dourado na mão: bateu a carteira; o rival apalpa o bolso (reação `trqApalpa`, 14 quadros), vira e leva o empurrão de sola do lado novo (SAL) |
| `KC` | Pisão no Pé | Canela, canela e pisão no pé: o rival pula num pé só (reação `trqUmPe`, 12 quadros); o bico vai no outro joelho e ele fecha encostando o isqueiro aceso no peito, chama em leque. A rajada (IGNIS) |
| `KCF` | Era Uísque | Dois chutes avançando; ele joga o frasco na cara do rival e acende com o isqueiro: era uísque (três lambidas de fogo); cheira o frasco, dá de ombros, quebra no chão o que sobrou (aí sim, água benta: vapor) e chuta (`wb`). O feitiço que era outro (AQUA) |
| `KCD` | Sal na Ferida | Rasteira que senta o rival; ele o salga como quem salga um prato, três pitadas do alto (faíscas brancas), e chuta o rival sentado, que escorrega (`kd`) (SAL) |
| `KCU` | Isqueiro no Ar | Chute que lança; ele joga o isqueiro para cima, que abre e acende girando acima do rival (chama em flor); pula, apanha-o com a mão do chute e fecha a tampa com o estalo na cara dele (`kb` diagonal). A assinatura (IGNIS) |
| `KCB` | Tropeço dos Mortos | Coice de costas; os três fantasmas passam rente ao chão entre as pernas do rival e ele tropeça neles, caindo para a frente (reação `trqTropeco`); Constantino o recebe com a sola e o devolve longe; os fantasmas viram fumaça (FUMUS) |

**Supremo: Recibo Trocado** (`CINE.trqRecibo`, 300 quadros, eventos `trqX*`, `Supreme.extra.trqRecibo`; a versão homenagem é a decisão 2). Abertura
`X` (**Aperto de Mão**: ele estende a mão e o rival a aperta; a palma do rival brilha em giz; 10/4/30, 130 u, `cine`, 20). Três credores inventados:
**o Agiota** (gordo, livro-razão, anéis, laca `#7a1c1c` e ouro `#d9a640`), **a Viúva de Cinza** (alta, de véu, cinza `#c9c4bb` que se esfarela), **o Cão
de Três Bocas** (baixo, `#141016` rachado de `#ff6a1a`).
- **0–150.** No 20 (`trqXGiz`) ele joga o cigarro no chão e a brasa risca três círculos de giz-ouro com bordas de latim. No 50 (`trqXTres`) os três
  sobem e cada um aponta para ele, com o recibo da alma dele na mão (três raspadas de pena). No 70 ele abre o caderninho e mostra a última linha: a
  assinatura, do aperto de mão, é a do rival. Os três se viram para o rival, e depois uns contra os outros, cada um querendo ser o primeiro
  (`trqXBriga`): garra do Cão (22, no 90), o livro do Agiota (22, no 110), as três bocas (26, no 130), a cinza da Viúva (30, no 150): **100**.
- **170–300.** Ele sai de lado e acende outro cigarro com o estalo da tampa (`trqXIsqueiro`); a `Kairos.grade` vira âmbar quente e escuro, em cor cheia
  (dessaturar é do Mestre das Horas e do Ninja; sem vermelho-sangue), só o giz e os três acesos. No 200 (`trqXLetra`) os três fazem as pazes e agarram o
  rival juntos (**60**). No 250 (`trqXFinal`) se arrastam uns aos outros para dentro dos círculos, o chão fecha com um baque e a onda joga o rival longe
  (**110**, `wb`). No 280 ele arranca a página do caderninho e a queima no isqueiro; os fantasmas olham.
- **Total fixo 290** (20 + 100 + 60 + 110); com o `X` escalado no fim de um combo (`combat.js:155`, piso 0,3), 276. **+2 por frase distinta que acertou**
  no round (até 316) e o "depois" (`F.trqCig = 100`, palavra apagada, marcas de sal mantidas) em **`CINE.trqRecibo.step(M, A, D, f)`** (`cine.js:80`),
  no 249, antes do golpe final, com piso de 1 de vida. Sem portal ou mandala, corrente ou gaiola, selo, sangue nem asas.

**Movimento (perfil 4.5, `draw-constantino-motion.js`).** `weight: 0.9`, `snap: 1.1`, `antic: 0.45` (não avisa o golpe), `over: 0.35`, `follow: 0.85`
(pano, gravata e fumaça chegam por último), `lead: 'hip'`, `arc: 0.55`, `squash: 0.25`, `hold: 0.35`. `blend`: `'idle>walk': 10`, `'walk>idle': 9`,
`'attack>idle': 12`, `'*>hitstun': 2`, `'air>land': 4`, `'run>brake': 5`.
- **Parado** (`trqReady`): curvado, mão no bolso, cigarro junto da boca; `breath { 1.1, 4.2 }`, `shift { 5, 8 }`. **Alerta** (`{ dist: 230, lean: -2,
  pose: 'trqAlert' }`): a mão sai do bolso com o isqueiro. **Andar** preguiçoso (`loco: { sway: 3, bob: 2, lean: 0.6, brake: 'trqBrake' }`); **correr**
  com a mão de trás na gola; **freada** escorregando no sapato, segurando o cigarro. **Ar** (`trqRise`, `trqApex`, `trqFall`, `apexV` 240): sobe com a mão
  no cigarro, o pano fecha e chicoteia para baixo, cai segurando a gola.
- **Gestos** (de `'ready'`): `fid.trqTraga` 300–520, `fid.trqTosse` 520–900, `fid.trqTampa` 360–640, `fid.trqRecibo` (anota no caderninho) 600–900,
  `fid.trqOmbro` (olha os fantasmas) 700–1100. `react: { pop: 1.1, arms: 1.2, guard: 0.9, splat: 1.2 }`. `moves`: `L1 { antic 0.15, snap 1.6, lead 'hand'
  }`, `H { antic 0.7, over 0.5, lead 'hand' }`, especiais `{ antic 0.3, hold 0.7 }`, `HD { hold 0.9 }`, chutes `{ lead 'foot' }`. **Ganchos**: `pre` (mão
  do cigarro junto da boca; `APAGADO`, no bolso), `post` (molas), `react` (faíscas e cinza). Reações do rival em `GENERIC_ANIMS`: `trqSalgado`, `trqGola`,
  `trqTonto`, `trqCego`, `trqApalpa`, `trqUmPe`, `trqTropeco`.
- **Entrada**: sai da neblina com as mãos em concha, a tampa estala, ele acende; os fantasmas somem com a fumaça. **Vitória**: anota o rival no
  caderninho, acende um cigarro na bituca do outro, dois dedos por cima do ombro sem olhar. **KO**: o cigarro cai e fumega no chão.

**Efeitos e som** (`src/fx/constantino.js`, `-combo.js`, `-cine.js`, `-extra.js` com as matérias; `src/audio/sfx-constantino.js`). Giz-ouro riscado pela
brasa (faísca na ponta, deixa cinza), fogo em línguas, sal em cristais e grãos (`Kairos.debris('shard')`), anéis de fumaça de tabaco, água benta em gotas
com brilho de ouro e vapor (`'drop'`); no palco só ficam as marcas de sal (≤ 300) e a cinza (90). `FXP.hitTypes`: `trqChama`, `trqSal`, `trqFumo`,
`trqBento`, `trqGiz`, `trqVolta`, `trqSapato`; eventos `trqPalavra`, `trqFrase`, `trqCai`, `trqMarca`, `trqVolta`, `trqApaga`, `trqAcende`, `trqSemFogo`.
**Som**: cada palavra tem voz própria, um sussurro em formantes com as sílabas dela (IG-nis, VA-de, SUR-ge, RE-tro, SAL, FU-mus, A-qua); na frase, as duas
com eco. Timbres: tampa de latão, pedra do isqueiro, chama, giz que crepita, grãos de sal, vidro e chiado, anel de fumaça (sopro redondo), o braço
(rosnado e pedra), fantasmas (vento frio em acorde), tosse.

**IA** (`AI_PLUS.constantino` + `trqAiHook`). `plan: 'zoner'` (`ai.js:381-410`), `range: 200`, `keep: 330`, `poke: ['L1', 'LF', 'LD', 'K', 'KD']`, `far:
['SF']`, `mid: ['SF', 'SD', 'HF']`, `antiAir: ['HU', 'LU', 'KU']` (o `SU` só sem palavra no ar); `combos` e `punish` com as dez rotas e as emendas
`['L1', 'L2', 'SN', 'SF']`, `['LD', 'SD', 'SU']`, `['L1', 'L2', 'SD', 'SB']`. O gancho fala palavra a palavra com `AI.plan`, nunca fala o que não pode
pagar e lê o rival **com o atraso do nível** (`AI.seen`, como o `Od` de `ai.js:162`):
- Cigarro abaixo de 26 com o rival longe, caído ou em recuperação longa: `HD`. Rival que ataca muito (`AI.model`) a 60–160: `SB` (a marca).
- **Matéria no ar**: rival longe ou vindo → VADE; parado ou bloqueando → SURGE; perto ou recuando → RETRO; rival com tiros e sem linha de sal → SAL ›
  VADE; rival pulando perto → segura defesa e usa o `SU`. **Sem palavra**: de 180 a 480 fala uma matéria (o blefe) ou pula e fala FUMUS/AQUA; longe, `SF`;
  VADE no ar e rival bloqueando a menos de 110, `SB`; rival caído, matéria e SURGE; frase gasta, `HB`. **Meta**: frase em mais da metade das partidas
  dos níveis 4 e 8 (4 distintas na mediana); robôs que só bloqueiam (levam o Vade Retro), só atacam (a marca) e só atiram (o sal).

**Vizinhos que não pode imitar.**
- **Aba MERGIES.** Seis `SB` comem golpe por `absorbHit` (Destiny, Sanctum, Samael, Dormam, Decker, Magnus): o RETRO não come nada, marca e devolve
  depois. A Decker algema (`lockHandT`) e cega (`moveT`): Os Que Ficaram não trava nada, repete uma palavra. Ouro do Samael, Destiny e Sanctum: o `accent`
  é branco de giz. Samael e Dormam: sem asas, fendas ou chama; os demônios são o braço do `SU` e os três do supremo, inventados.
- **Cerração** (em obra; mãos, serpentes e garças de névoa, o Perdido com `noTurnT`): a fumaça aqui é de tabaco e vira **anel**, nunca mão; nada usa
  `noTurnT`; o `LC` é um anel; o `KCB` é tropeço, não "mil mãos". **Azougue**: o par vira estado de 360 quadros; aqui sai um golpe num lugar, sem coleção
  à vista. **Traço**: nada se escreve no palco. **Exorcista**: o Vade Retro é arremesso, sem selo nem alma. **Portais**: nenhuma porta. **Velho do
  Jarro**: ninguém bebe nem cospe. **Kane**, **Chapeuzinho**: a frase troca o feitiço, não reforça o próximo. **Caos**, **Magistrada**: nada sorteado
  nem proibido. **ShenHuan**: o sal não barra corpo. **Lava**: nenhum fogo no chão. **Ceifador**: nenhum sangue. **Carcereiro**: nenhuma corrente.

**Cuidados.**
- **Testes** (`tests/constantino.test.mjs` reescrito; rival `tide`, `koi` ou `kane`): identidade (4.5, 49 + 13 frases visíveis, 2 ocultos, `desc` ≤ 2 linhas,
  peças); cada golpe acerta o rival parado (frases pela sequência); gramática (prazo, recarga, falta de cigarro, palavra que cai, defesa que apaga); **frase
  com RETRO não põe o `SB` em recarga** e cobra uma vez; cigarro (custos, queima, tragadas, acende no 34, `Cadê o Fogo?` no chão e no ar); marca (acerto e
  defesa, primeiro golpe volta, tiro e supremo não, rival no ar sem `TypeError`, `M.hitstop` finito); Sem Volta empurra para ele; postos com `noReflect`/
  `noClash` contra Lança, Sanctum e Magnus; apagar tiro poupa `solid`/`noClash`/inativo; supremo ≥ 260 com o `X` no fim de um combo; espelho quadro a
  quadro (mecânica e dez combos contra `tide`, `koi`, `kane`); semente; `structuredClone`; IA 4 e 8. Visual (LIÇÕES §4): pano ≤ 1,15×, pé que não
  escorrega, filme do pulo, HUD na tela, silhueta a 30% no `beco` e na lava ao lado do Samael, console sem global repetido.
- **Arquivos antigos** (`antes/LISTA.txt`): **aposentado** `src/fx/constantino-demon.js`; reescritos os outros nove de `src`, o teste e os cenários
  (`constantino`, `2`, `Frases`, `X`, `Cena`, `Filme`, `Fluido`). **Pedido à integração**: tirar `index.html:694` (o `-demon`) e pôr
  `draw-constantino-motion.js`, `draw-constantino-extra.js`, `moves/constantino-extra.js`, `fx/constantino-combo.js`, `-cine.js` e `-extra.js`.
- **Globais antigos usados fora** (`rg -n '\b(ctn|CTN)[A-Za-z_]' src tests tools index.html --glob '!*constantino*'`, 5/12/2026): **nenhum** (nem `SFX`,
  `FXD`, `PROJ` ou reações). Só o `id`: `src/ui/select.js:5, 18`, `src/ui/menus.js:4, 7`, `tests/props.test.mjs:56`, `tests/ai-levels.test.mjs:9`,
  `tests/mergies.test.mjs:15`, `tests/categorias.test.mjs:52-53`, `tools/scenarios-gate.mjs:127` e `-hex.mjs:133`, `tools/scenarios.mjs:6, 261`.
- **Equilíbrio** 40–60% nos níveis 4 e 8 (N = 6 por lado, ≥ 300 partidas por nível, duas sementes). Acima: frase 18 → 22, marca 150 → 110, queima 1/40 →
  1/30. Abaixo: volta +12 → +18, `trqSigilo` 760 → 840; vida 980 → 1020 é decisão do usuário.

## O que muda em relação ao kit antigo

- **Fica:** o nome, a aba e o beco; o figurino do ocultista, o cigarro e o isqueiro; o cinismo e a briga suja; a arma `sigil`; o demônio que sobe do chão;
  o "passar a conta" do vigarista, agora no supremo (o recibo assinado pelo rival) e no RETRO (o rival paga o próprio golpe).
- **Sai:** o **Preço de Sangue** (é da Destiny e do Ceifador) e a **Dívida com a Cobrança** (uma regra só, de punição, com sete feitiços); o Pacto, os
  sigilos de nanquim, o Medo, a Garrafada, as cartas, o sangue, o vulto e o `債`.
- **Nasce:** o Latim de Beco (7 palavras, 13 frases à vista, o cigarro como tinta), a marca que devolve, o Vade Retro, os fantasmas, o caderninho de
  recibos, o isqueiro gravado e o prefixo `trq`. **20 feitiços falados** + Os Que Ficaram + o supremo: **22 magias**, contra 7 de hoje.

## Decisões para o usuário

1. **Nome e figurino:** manter "Constantino" e o figurino do ocultista, com dois traços próprios (caderninho de recibos, isqueiro de latão com o `咒`), ou
   trocar o nome (o `id` fica)? **Recomendo manter**: é o "mais fiel" pedido, e nenhum golpe, demônio ou lugar usa nome registrado.
2. **Supremo:** **Recibo Trocado** (original: os credores vêm cobrar a alma dele, e quem assinou o recibo foi o rival) ou **A Alma Vendida Três Vezes**
   (homenagem: a alma dele vendida aos três, que brigam entre si)? Mesmos quadros e dano. **Recomendo o original**: guarda o golpe de vigarista e o
   demônio contra demônio sem recontar um enredo conhecido; com o nome e o figurino, a homenagem faria do lutador o personagem.
3. **RETRO sozinho:** marca que devolve o primeiro golpe (ele ainda apanha) ou contra-golpe de janela curta (`counterStay`, 6–17, teto 60 + 12)?
   **Recomendo a marca**: é "quem bate, leva" ao pé da letra, e a aba já tem seis `SB` que comem golpe.
4. **FUMUS: anéis de fumaça de tabaco** ou mãos de fumaça? **Recomendo os anéis**: é o truque de quem fuma; as mãos e o rival que não se vira são
   da Cerração, em obra desde hoje.
5. **Segurar defesa 10 quadros apaga a palavra no ar**, ou enquanto ela paira o RETRO e o anti-aéreo dão lugar às frases? **Recomendo apagar**: ninguém fica
   sem defesa por causa da palavra que o combo deixou.
6. **Pacote do kit:** a Dívida sai, o cigarro paga a gramática inteira (4 × 3) e não há sangue? **Recomendo os três.** Alternativas: a frase pagar em
   Dívida; só IGNIS e SAL (7 frases); um corte na palma só no aperto de mão do supremo.

## Notas da revisão

- **Aceitos os 10 AJUSTAR** de `critica-constantino.md`: `HIT_DEFAULTS`, `akb`, `stop` e `dir` (1); decisão, cobrança e recarga no `script` do quadro 1 (2);
  `noReflect`, `noClash` e filtro (3); `'zoner'` e leitura com atraso (4); RETRO como marca, 5a (5); `HB` sem trava (6); anéis de fumaça, sem `noTurnT`
  (7); frases visíveis, `desc` curtas, ícones nas setas (8); `accent` de giz (9); traços próprios e supremo original, com nome e homenagem nas decisões (10).
- **MENOR aceitos:** 11 (decisão 5), 12 (teto 60 + 12, `cancel: ['S']`), 13 (1/40), 14 (`JSNF`), 15 (s/a/r do `SF`, palavra do combo no último quadro,
  recuo dos fantasmas), 16, 17, 18 (`at: 0.05`, sem asa), 19, 20 e 23 (sem cabecinhas nem grade; bônus só de frase que acertou), 21, 22, 24.
- **Mantido:** o SAL no `SD` (o mais fiel do ocultista; o do Azougue é reagente de estado), a Onda apagando tiro (com filtro) e os fantasmas como presença.
  O `HB` não segura mais o rival (o Laço do Mala do Exorcista já segura no lugar): repete a última matéria, recurso que só a gramática dele tem.
