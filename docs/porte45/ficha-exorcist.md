# exorcist — Monge Exorcista

Porte para o motor 4.5 com revamp quase completo (`docs/Next-plan.md`, Frente B). Categoria **MONGES** (Ordem do Templo
Nevado, `docs/plano-versao-final.md` §2.1), casa `temple`. Hoje: `engine: 4`, 177,8 KB, desenho de 20 KB.

- **short** `EXORCISTA` · **glyph** `封` (fica; também é o selo das costas) · **prefixo** `xrc` / `XRC` (livre em `src`,
  `tools`, `tests` e `index.html` em 25/11/2026; o único achado é `xrCompatible` em `src/vendor/three.min.js`) · **arma do
  rig** `shakujo` com `spearLen: 176` (`tip` nas argolas, `butt` na ponteira de ferro) · `engine: 4.5`
- **desc** (`CHAR_DEFS`, sem a palavra "motor"): *'Cola talismãs no chão e no rival. Selado, o rival perde os especiais, e
  um golpe de arrancar tira a alma dele, que fica pregada no papel mais próximo. Ele corre para buscá-la; o monge a toca com
  as argolas e a ata com outro talismã. Argolas acesas pagam o Corpo de Luz (↓ + pesado).'*
- **Conceito.** O noviço que herdou o cesto e o bastão do mestre, grandes demais para ele. **Separa o rival em dois**: o
  corpo num lugar, sem especiais; a alma pendurada num papel que o monge colou antes, onde quis. O rival tem de atravessar o
  monge para se buscar. O que o papel junta (argolas acesas), a luz gasta. Fica e muda: seção no fim.
- **Silhueta** (lê a 30%: **colmeia de palha clara no lugar da cabeça + bastão mais alto que ele, de pé + fieira de papéis
  brancos na cintura**). O mais **novo** da Ordem, uns 19 anos, **comprido e fino** (`rig.scale 1.04`, `lw 12`, `tw 15`,
  `hr 21`; tengai de 34 u de raio): o segundo mais alto da aba e o mais estreito. Postura de **passo suspenso** (base de
  gato): peso na perna de trás, o pé da frente só na ponta; tronco de três quartos, **meio de costas para a câmera** (o `封`
  aparece em guarda), cesto inclinado 12° para baixo. Não é a base larga da Gravidade, nem a corcunda do Gelo (coluna reta;
  só o cesto pende), nem o tronco no vento, nem o S da Névoa. **Rosto nunca aparece.**
- **Ordem dos Monges**: túnica cruzada, mangas presas por faixas, **faixa de cintura ouro** (a cor da luz), **mala** com
  física, pés enfaixados em sandálias de palha, **selo `封` nas costas**. Só ele tem a cabeça **toda coberta**.

**Peças físicas** (`draw-exorcist-rig.js`, `look.attach`).
- **Seis argolas** na cabeça do shakujō, cada uma com `VecSpring` própria (atrasam, batem, tilintam). **São o medidor**:
  acesa é ouro com brilho; apagada, ferro escuro com fio de luz. No Corpo de Luz saem do bastão e viram um **halo** atrás do
  cesto: `OrbitSwarm` de 6 (raio 30, de pé, giro lento, **sem hitbox**); a da vez pisca. No **Bastão Nu** rolam pelo chão e
  voltam uma a uma.
- **Fieira de talismãs**: `PhysRope` de 8 nós na faixa, de um quadril ao outro, com **5 papéis** rígidos desenhados no rig
  (quadriláteros entre nós; `look.cloth` não tem papel). Um some quando ele cola ou lança e volta em 40 quadros (só desenho).
- **Mala no pulso** (os irmãos o levam no peito): duas voltas no antebraço de trás e uma volta solta, `PhysRope` de 12 nós
  com borla vermelha. **Vajra** de bronze (26 u) atrás do quadril, `PhysRope` de 3 nós; vai à mão no `SB`, `JSD` e supremo.
- **Tengai**: peça rígida com `VecSpring` de inclinação e de altura (atrasa na virada, salta ao apanhar e assenta torto);
  dois cordões de queixo (`PhysRope`, 5 nós). No Corpo de Luz vira **lanterna**: a luz sai pelas frestas.
- **Tecido** (`look.cloth`): saia `waist` (6×6, len 70), aba `cape` curta com o selo (4×5, len 58), mangas `strip` (3×5),
  pontas da faixa `strip` (len 60); duas tiras de papel no bastão (`PhysRope`, 4 nós). `NaN` → `ready = false`.
- **Paleta.** Túnica **roxo-ameixa** `#2b1c3d`, sombra `#1a1026`, realce `#46305f` (mais escura que a de hoje); faixa e kesa
  ouro `#e3b341` / `#8a6a1c`; palha `#b48e4f` / `#dcbd7c`, trama `#4a3216`; papel `#efe4c4` com vermelhão `#c8372d`; ferro
  `#2a2a31`, bronze `#b98a2c`, bandagens `#e6dfcf`, pele `#c9a27e`. `accent: '#e3b341'`, `glowRGB: '255,225,150'`,
  `smearRGB: '226,150,44'`, `tint: '#8a5cc4'`. Contorno de tinta `#0e0a14` e fio de luz ouro no que é escuro.
- **Papel e stats.** Meia distância de preparo: arma o chão, sela e guarda a passagem; frágil se o atravessam. `hp 930`,
  `walkF 262`, `walkB 236`, `run 620`, `dashV 980`, `jumpV 1300`, `jump2V 1040`, `maxJumps 2`, `airDashes 1`, `gravity
  3100`, `fallMax 1500`, `weight 0.92`.
- **Tamanho previsto: 236 KB** (teto 250; hoje 177,8, dos quais 56 se aposentam). `fighters/exorcist.js` 22, `draw` 30,
  `-rig` 16, `-motion` 8; `moves` 26, `-special` 34, `-plus` 16, `-combos` 28; `fx` 18, `-combo` 16, `-cine` 14; `sfx` 8.
  Se estourar, o primeiro corte é o Bastão Nu (vira só recarga).

**Mecânica: Rito da Alma Pregada** (estado em `src/moves/exorcist.js`, determinístico, igual nos slots 0 e 1).
- **Estado** (zera a cada round): `F.xrcRings` 0 a 6 (**começa em 1**), `F.xrcLuz`, `F.xrcLuzT`, `F.xrcDarkT`, `F.xrcCd`,
  `F.xrcHold` (`'nada' | 'papel' | 'solta' | 'halo'`), `F.xrcSoulT`, `F.xrcToll` (0 a 4), `F.xrcMask`. No mundo:
  `PROJ.xrcPapel` (papel colado), `PROJ.xrcOfuda` / `xrcOfudaAr` (papel lançado), `PROJ.xrcAlma`. `xrcPapel` e `xrcAlma` são
  gerentes no molde do `exSpirit` de hoje: `worldOut`, `noClash`, `noReflect`, dano 0 e `active() { return false; }`. O
  talismã lançado também é `noReflect`.
- **1. Papel no palco.** O talismã lançado (`SN`, `JS`) que **não acerta nem é bloqueado** cola onde o voo acaba: o `step`
  de `xrcOfuda` cria o `xrcPapel` em `P.t === life − 1` (chão) ou quando `|P.x| ≥ ARENA.half − ARENA.wallPad` (parede,
  `y = −110`) e se mata. O `SD` cola um aos pés dele e o `JSD` onde ele pousa. O papel **não acerta, não barra, não segura
  corpo nem projétil**; só segura alma. Vive **480 quadros**. **No máximo 2**, contados no código do kit (sem `def.limit`,
  que mataria sempre o mais antigo): o terceiro queima o mais velho que não segura alma.
  - **Descolar.** Rival no chão (`idle`, `walk`, `run`, `block`) a menos de 26 u do papel soma `P.o.step`; a **20 quadros
    somados** o papel descola (`xrcTear`). Passar correndo não tira; parar em cima tira e custa um terço de segundo. Na
    parede: ficar a menos de 40 u dela. Golpe não rasga (isso é da Chapeuzinho).
- **2. Papel no rival: selar.** Campo `seal` do motor (`D.sealT` trava `special` e `super`). `SN` 180 quadros, `JS` 150,
  `SF` 90, `LB` 90, a palma do `LC` 120. Só em `'hit'`; **bloqueado, o papel queima**. Fica colado na testa, no peito ou nas
  costas do rival. Cada golpe que o rival acerta no monge queima 45 de `sealT` (`onDefend`).
- **3. Arrancar.** `'hit'` (no `onContact`) de golpe marcado `xrcExpel` (`HB`, `JHD`, `SB` e o último golpe dos dez combos
  fluidos) em rival **selado**, com `F.xrcCd ≤ 0`, sem alma fora e sem cinemática. Sem selo, o mesmo golpe cola um de 120
  (nunca é desperdiçado). Nasce `xrcAlma` no peito do rival; voa 20 quadros (ninguém a toca) até quem a segura. Enquanto
  está fora, o `afterState` mantém `O.sealT ≥ 2`.
  - **`'papel'`**: o `xrcPapel` mais próximo a até 700 u do rival. A alma fica pendurada em `(P.x, −120)` por `F.xrcSoulT =
    420`. É aqui que o preparo paga: papel **atrás** do monge obriga o rival a passar por ele.
  - **`'solta'`** (sem papel no alcance): fica 90 u atrás do rival por 90 quadros e volta sozinha. Só estica o selo.
- **4. Tocar.** Toque, atar, reaver e relógio rodam no **`step` de `PROJ.xrcAlma`**, depois dos dois lutadores (no `onTick`
  o resultado mudaria um quadro conforme o slot); caixa da alma `[−40, −70, 80, 140]`. Golpe marcado `xrcRing` (a **cabeça
  de argolas**: `L2`, `H`, `HU`, `LU`, `LU2`, `JH`, `JHD`, `SU`): para cada `h` com `0 ≤ F.mf − h.f < h.n`, testa as caixas
  de `h.boxes[F.mf − h.f]` (golpe de `seg` não tem `h.box`). **Uma vez por golpe** (`F.xrcMask`), **três por alma**. Cada
  toque: **8 de dano de alma** no dono, onde estiver, **+1 argola**, `F.xrcToll + 1`; o rival só estremece no desenho.
- **`xrcFerir(M, F, O, dano, atar)`** refaz à mão o que o `doHit` faz, como o `mglBater` (`src/moves/ice.js:116-137`):
  tira `hp` direto, soma `comboDmg` e medidores e emite `hit`. **Não** passa pelo `doHit` (que sempre dá `hitstun`). Nos
  toques: piso de 1 de vida, sem `hitstop` e **sem `comboHits++`** (não encolhe o combo seguinte do monge). `onLethal` e KO
  só com `atar`.
- **5. Atar** (o prêmio). Talismã lançado (`SN`, `JS`) ou a caixa do `SB` que cubra a alma pregada: ela é embrulhada e
  puxada para o bastão. `xrcFerir` de **36 + 10 por toque** (36 a 66; pode dar o KO), `O.sealT = 240`, 20 de medidor
  arrancado, **+2 argolas**, o papel queima, `F.xrcCd = 300`. Rito inteiro: 30 + 62 + 24 + 66 = **182** e +5 argolas.
- **6. Reaver** (o risco). Passado o voo, se a caixa de corpo do rival cobre a alma e ele não está em `hitstun`, `juggle`,
  `down`, `getup`, `frozen`, `gbreak` nem `ko`: a alma volta, `O.sealT = 0`, **+12 de medidor para o rival**, **−1 argola do
  monge**, o papel queima, `F.xrcCd = 240` (`xrcReaver`). Golpe que o rival acerta no monge tira 30 do relógio. Relógio no
  fim: volta sem prêmio nem multa (`xrcCd = 180`, o papel fica).
- **Corpo de Luz** (`HD` no chão com **2 argolas ou mais**, fora do Bastão Nu, com a própria alma no corpo). O `HD` visível
  é um só; **Bater o Cajado** (`XBC`, sem argolas) e **Recolher a Luz** (`XRL`, já na luz, 18 quadros, guarda as argolas)
  são golpes ocultos trocados no quadro 1 (conta de 49 visíveis como no `gate`). Abertura de 22 quadros vulnerável; no 14:
  `F.xrcLuz = 1`, **todos os papéis dele queimam** (alma pregada passa para o halo com os toques que tinha) e um clarão
  empurra (30). As argolas sobem para o halo, o bastão vira haste nua, a túnica clareia com contorno de ouro. **Continua
  tangível**: apanha, é agarrado, não atravessa nada, não voa.
  - **Custo.** −1 argola a cada 90 quadros (6 argolas = 9 s). Golpe que ele leva (`onDefend`, `'hit'`): −1 argola (`big ≥
    1`: −2). **Luz e papel não se misturam**: o `canStart` recusa `SN`, `SD` e `JS`, e o `JSD` não cola papel. A luz **nunca
    acende argola**: só gasta o que o papel juntou.
  - **Ganho.** Dispensa selo e papel: qualquer acerto dele com `big ≥ 1` ou `xrcExpel` arranca a alma (e sela), recarga de
    120. Ela vai para o **halo** (`(F.x − 26·face, F.y − 190)`, anda com ele), e **cada golpe que acerta o corpo também toca
    a alma**: mais `max(6, ⌊dano × 0,25⌋)` de dano de alma, uma vez por golpe. O **quarto toque** é o **Atar de Luz**: 76,
    selo de 240, 20 de medidor; **custa 2 argolas** e a luz fecha (as que sobram ficam acesas).
  - **Risco.** Com a alma no halo, **qualquer golpe que o rival acerta no monge a devolve** (`O.sealT = 0`, +12 de medidor).
    Se o golpe zera as argolas, é o **Apagado**: `F.xrcDarkT = 180` (**Bastão Nu**: as argolas rolam no chão; golpes
    `xrcRing` fazem ×0,8 e não tocam alma; não abre a luz). Acabando pelo tempo, fecha sem multa e a alma volta ao dono.
- **Rede de segurança** (todo `afterState`): `F.xrcHold` é conferido contra a existência do projétil, porque o `startCine`
  apaga os projéteis de quem ativou sem evento (`cine.js:40`); sumiu, zera e solta o selo. KO e fim de round zeram tudo.
  O kit **não usa** `onTaut` (tranco de corrente é do Carcereiro) nem `absorbHit` (atravessar golpe é da Névoa).
- **HUD.** `look.hudDraw`: **seis aros em meia-lua**, como a cabeça do shakujō (ouro aceso, ferro apagado; na luz, o aro
  da vez esvazia), nunca um objeto comprido deitado; dois papéis de pé ao lado e, com a alma fora, uma veste pequena com
  arco de tempo e pontos de toque. `look.hudLabel`: `ARGOLAS n`, `SELADO`, `ALMA NO PAPEL`, `ALMA SOLTA`, `CORPO DE LUZ`,
  `ALMA NO HALO`, `BASTÃO NU`. Espelho: cada um com as suas argolas; quem está sem alma não abre a luz.
- **Leitura.** Papel colado: 14 × 34 u, creme com `封` vermelhão; com 10 quadros de pisada a borda levanta. Alma: uma
  **veste vazia** pendurada no papel como roupa em prego, branca-azulada, borda no `accent` **do dono**, **sem ligação
  desenhada** até ele. Tudo que fica no palco tem contorno de tinta e borda no `accent` de quem pôs, abaixo da linha do chão.

| comando | golpe | `desc` (texto do jogo) | números |
|---|---|---|---|
| especial | **Talismã** | Papel reto. Acertou, sela; errou, cola onde cair; na alma pregada, ata. | `PROJ.xrcOfuda`, 900 u/s, vida 26 (≈ 390 u), 30, selo 180; `s` 11 |
| → + especial | **Laço do Mala** | As contas do pulso laçam e seguram o rival onde ele está, selado por pouco tempo. | alcance 300, 34, `stun` 26, selo 90, **sem puxar**; na luz alcança 380 |
| ↓ + especial | **Selo aos Pés** | Cola um papel no chão onde pisa. A alma arrancada vai para o papel mais perto. | `s` 9; palma rasteira 30, B; `xrcPapel` em `x + 40·face` |
| ↑ + especial | **Céu de Argolas** | Gira o bastão inteiro por cima da cabeça. | uma volta, caixa larga acima; `inv` 1–5 (corpo inteiro); 34 + 50, lança; `xrcRing` |
| ← + especial | **Estouro de Talismãs** | Crava o vajra e os papéis estouram em volta. Arranca a alma do selado e ata a que estiver perto. | raio 150, 46, `push`; `xrcExpel`; ata alma a até 260 u; `cd` 90 |
| ↓ + pesado | **Corpo de Luz** | Gasta as argolas acesas: sem papel, arranca a alma com qualquer golpe forte e a carrega no halo. | 2 argolas ou mais; clarão 30. Sem isso, **Bater o Cajado**: ponteira no chão, 64, B, `gb` |
| ← + pesado | **Arrancar** | A palma entra no peito e sai com a alma de quem está selado. | 62, M, `s` 14; `xrcExpel`; sem selo, cola um de 120 |
| no ar: especial | **Talismã Cadente** | Papel em diagonal para baixo: sela, ou cola no chão. | `PROJ.xrcOfudaAr`, 45°, 28, selo 150 |
| no ar: ↓ + especial | **Estaca de Vajra** | Desce cravando o vajra e deixa um papel onde pousa. | `landEnds`, 56, A; onda rasteira 20 dos dois lados; `xrcPapel` no pouso |
| supremo | **O Selo dos Seis Caminhos** | As seis argolas fecham no rival e o 封 lacra a alma dele. | `CINE.xrcSeis`, abaixo |

**Golpes de corpo** (dano na escala do kit de hoje · s/a/r · altura A/M/B; **R** = `xrcRing`, **E** = `xrcExpel`).

| id | nome | números | id | nome | números |
|---|---|---|---|---|---|
| `L1` | Dois Dedos | 34 · 5/3/10 · A | `L2` | Tinido | 40 · 6/3/12 · A, R |
| `H` | Seis Argolas | 82 · 13/4/22 · M, R | `HF` | Ponteira no Peito | 78 · 13/4/22 · M |
| `HU` | Argolas de Baixo | 64 · 9/5/22 · M, lança, R | `K` | Sola de Palha | 52 · 8/4/15 · M |
| `KD` | Rapa de Palha | 54 · 9/4/19 · B, `kd` | `LF` | Passo e Ponteira | 38 · 7/3/13 · M |
| `LU` | Toque no Queixo | 36 · 6/4/14 · A, lança curto, R | `LD` | Ponteira no Pé | 32 · 6/3/13 · B |
| `LB` | Tapa de Papel | 34 · 8/3/15 · M, selo 90 | `KF` | Meio Passo | 58 · 8/5/17 · M |
| `KU` | Pé ao Alto | 54 · 8/5/22 · A, lança | `KB` | Calcanhar de Romeiro | 60 · 9/5/19 · M |
| `JL` | Dois Dedos no Ar | 34 · 5/4/— · A | `JK` | Sandália Voadora | 46 · 6/6/— · M |
| `JH` | Argolas que Descem | 30 + 42 · 8/12/— · A, R | `JLD` | Ponteira para Baixo | 34 · 5/4/— · A |
| `JHD` | Cajado Cravado | 60 · 9/14/— · A, R, E | `JKD` | Pisão de Peregrino | 48 · 6/16/— · A |
| `LF2` | Ponteira Adiante | 30 · 6/3/15 · M | `LD2` | Ponteira no Joelho | 28 · 6/3/15 · B |
| `LU2` | Argolas Atrás do Queixo | 30 · 7/4/19 · A, persegue no ar, R | `LB2` | Agarra a Manga | 30 · 8/4/17 · M |
| `K2` | Sola Dupla | 40 · 7/4/17 · M | `KF2` | Passo Inteiro | 42 · 7/5/18 · M |
| `KD2` | Palha Rasa | 38 · 5/4/17 · B (pega antes de cair) | `KU2` | Pé mais Alto | 40 · 6/4/18 · A |
| `KB2` | Volta Inteira | 40 · 6/4/18 · M | | | |

**Dez combos fluidos** (`fx/exorcist-combo.js`; cada um usa uma peça que só ele tem; o último golpe de todos é `xrcExpel`;
papéis de cena **não contam** como `xrcPapel`; dano na escala de hoje: acertos de 17 a 26 e fecho de 52 a 62).

| id | nome | coreografia |
|---|---|---|
| `LC` | Lacre | Três toques de dois dedos; ele puxa um papel da fieira, cola com a palma na testa do rival (selo 120) e bate a ponteira **em cima do papel**, como quem lacra uma carta: o rival dobra para trás (último `big: 2`) |
| `LCF` | Romaria | Avança em três passos medidos, uma ponteira por passo; a cada passo um papel cai da fieira e gruda no chão atrás dele, em fila; no fim ele gira e as argolas varrem a fila inteira para cima do rival (`big: 1`) |
| `LCD` | Varal | Duas ponteiras nos tornozelos; ele estica a fieira de papéis entre a ponteira e a mão, rente ao chão, e levanta: o rival tropeça no varal e senta (`kd`) |
| `LCU` | Escada de Papel | Toque que lança; três papéis colam no ar, um acima do outro, e ele sobe pisando neles (cada degrau queima quando o pé sai); lá em cima desce as argolas com as duas mãos (`gb`) |
| `LCB` | Reverência | Escorrega por baixo do braço do rival e sai atrás dele (`crossUp` por script); o rival vira e ele faz a reverência funda: o cesto grande demais bate em cheio no rosto dele; ainda curvado, a ponteira sobe de trás e fecha |
| `KC` | Sandálias | Dois chutes; ele solta as sandálias de palha com os pés e as chuta uma a uma na cara do rival (peças de desenho presas ao golpe), calça as duas de volta num pulinho e fecha com a sola no peito |
| `KCF` | Painel de Papel | Dois chutes avançando; ele espalma quatro papéis no ar, que colam lado a lado como um painel entre os dois, e atravessa o painel com os dois pés: o rival leva o chute sem ver de onde veio, no meio do papel rasgado (`wb`) |
| `KCD` | Cilindro de Oração | Ajoelha e gira o bastão deitado rente ao chão, as tiras de papel fazendo uma roda; três voltas, três acertos baixos; a terceira senta o rival (`kd`) |
| `KCU` | Cesto | Chute que lança; de costas para a câmera (só a nuca raspada aparece) ele tira o tengai e o enfia na cabeça do rival no ar (reação `xrcCesto`, às cegas por 16 quadros), chuta o cesto (`kb` diagonal) e o cesto volta quicando para a cabeça dele. A assinatura |
| `KCB` | Seis Voltas | Coice de costas; as seis argolas saem do bastão e rolam pelo chão como aros, passam entre as pernas do rival, voltam e sobem pela haste uma a uma; a sexta chega junto com a pancada que o manda embora |

**Supremo: O Selo dos Seis Caminhos** (`CINE.xrcSeis`, 300 quadros, eventos `xrcX*`, `Supreme.extra.xrcSeis`). Abertura `X`
(ponteira no peito, `cine`, 20) prende o rival. 20 (`xrcXPapel`): quatro papéis saem da fieira e colam nos pulsos e
tornozelos dele (reação `xrcBound`, de pé, braços abertos). 70 a 145 (`xrcXArgola`, seis, uma a cada 15): as argolas saem
do bastão uma a uma, crescem e fecham no rival como aros, do tornozelo ao pescoço: 6 × 16 (96). 170 (`xrcXLuz`): o cesto
acende e **estoura o palco em claro**, em cor cheia (sem dessaturar: isso é do Mestre das Horas e do Ninja; sem nanquim,
que é do Mestre do Traço). 190 (`xrcXPuxar`): a mão entra no peito e puxa a alma (60); os papéis dos pulsos e tornozelos
voam para ela e a **embrulham**, com os seis aros por fora como cinta de pacote (sem gaiola: é do Carcereiro). 240
(`xrcXSelo`): ele crava o vajra no chão e bate no embrulho um talismã do tamanho de uma porta; o `封` se escreve traço a
traço e lacra (110, `wb`). **Total fixo 286** (20 + 96 + 60 + 110): mesmo com o `X` escalado dentro de um combo, os
eventos da cinemática somam 266. O **+6 por argola acesa** (até 322) e o "depois" (argolas em 1, luz fechada, papéis e
alma zerados, `O.sealT = 180` se o rival vive) são feitos em **`CINE.xrcSeis.step(M, A, D, f)`** (`cine.js:80`), o único
lugar da cinemática que roda código do lutador. Sem círculo mágico (Sanctum), sem sino (Kane).

**Movimento (perfil 4.5, `draw-exorcist-motion.js`).** `weight: 0.75`, `snap: 1.25`, `antic: 0.55`, `over: 0.4`, `follow:
0.75`, `lead: 'head'` (o cesto pesado vai primeiro, como uma reverência, e o corpo comprido chega depois; os irmãos puxam
pela mão), `arc: 0.6`, `squash: 0.3`, `hold: 0.6` (cada golpe termina em pose de rito, segurada). `blend`: `'idle>walk': 9`,
`'walk>idle': 8`, `'attack>idle': 11`, `'*>hitstun': 2`, `'air>land': 3`, `'run>brake': 4`.
- **Parado** (`xrcReady`): passo suspenso, o bastão de pé com a ponteira **apoiada no chão**, a mão de trás em meia prece
  diante do peito, o mala pendendo. `breath { amp: 0.9, period: 4.6 }`, `shift { 3, 9 }`. **Alerta** (`alert: { dist: 250,
  lean: -2, pose: 'xrcAlert' }`): a ponteira sai do chão, o bastão deita atravessado na frente do corpo, a mão de trás já
  com um papel entre dois dedos (`aux` 1), o cesto sobe.
- **Andar**: passo de procissão, curto e medido; a ponteira bate no chão a cada dois passos e as argolas respondem. Para
  trás, recua sem virar. `loco: { sway: 2, bob: 1.5, lean: 0.4, brake: 'xrcBrake' }`. **Correr**: passada comprida, a mão de
  trás **segurando o cesto**, o bastão deitado atrás, papéis e mangas em fila. **Freada**: crava a ponteira e gira um quarto
  de volta em torno do bastão; o cesto cai sobre a fresta e volta.
- **Ar**: `air: { rise: 'xrcRise', apex: 'xrcApex', fall: 'xrcFall', apexV: 250 }`. Sobe empurrando o chão com o bastão,
  joelhos no peito, mão no cesto; no ápice, o bastão **atravessado acima da cabeça nas duas mãos**, como equilibrista (sem
  lótus: é do Vento); cai com o bastão de pé por baixo, o cesto um palmo acima da cabeça, preso pelos cordões, e desce por
  ele no pouso. Pulo duplo: pisa num papel que cola no ar e queima (desenho).
- **Gestos** (de `'ready'`): `fid.xrcCesto` (o cesto escorrega; endireita com dois dedos), 260–460; `fid.xrcContar` (o
  polegar nos papéis da fieira), 340–600; `fid.xrcOuvir` (sacode o bastão junto ao cesto e escuta), 400–700.
- `react: { pop: 1.2, arms: 1.3, guard: 0.9, splat: 1.1 }`. `moves`: `L1 { antic 0.2, snap 1.7, lead 'hand' }`, `H { antic
  0.9, over 0.5, lead 'hand' }`, `HB { antic 0.7, hold 0.9 }`, `SD { snap 1.6 }`, `HD { antic 1, hold 1 }`.
- **Ganchos.** `hooks.pre`: no Corpo de Luz, fora de golpe e de cinemática, a guarda vira `xrcLuzReady` (haste nua atrás das
  costas, a mão da frente aberta de palma para o rival). `hooks.post`: molas do cesto. `hooks.react`: solta dois papéis e
  sacode as argolas. Poses assinatura: `xrcReady`, `xrcAlert`, `xrcColar`, `xrcArrancar` (braço esticado, a outra mão no
  próprio pulso), `xrcAbrir`, `xrcBrake`. Reações do rival em `GENERIC_ANIMS`: `xrcOco`, `xrcCesto`, `xrcBound`.
- **Entrada**: um talismã vem no vento e cola no chão; ele entra a passo de procissão, pára no papel e faz a reverência; o
  cesto cai sobre a fresta. **Vitória**: ajoelha, cola um papel, bate a ponteira e as seis argolas ficam em pé, caladas.

**Efeitos e som** (`src/fx/exorcist.js`, `-combo.js`, `-cine.js`, `src/audio/sfx-exorcist.js`). Papel é a matéria de tudo:
recorte creme com tinta e cinza que sobe ao queimar. `FXP.hitTypes`: `xrcPapelada`, `xrcTinir`, `xrcClarao`. Eventos:
`xrcSeal`, `xrcTear`, `xrcExpel`, `xrcToque`, `xrcAtar`, `xrcReaver`, `xrcLuzOn`, `xrcLuzOff`, `xrcApagado`. Sons de papel,
madeira e ferro miúdo, sem bronze grave: `xrcSlap`, `xrcBurn`, `xrcRing1` … `6`, `xrcTap`, `xrcMokugyo`, `xrcX*`.

**IA** (`AI_PLUS.exorcist` + `aiHook` em `exorcist-special.js`). Menos de dois papéis e rival a mais de 320: `SD` (papel às
costas dele). Rival a 250–420 sem selo: `SN`. Rival selado, papel no palco e distância < 120: `HB` ou combo fluido. Alma no
papel: se está entre ela e o rival, fica e bate `H`/`L2`; ata com `SN` com 2 toques, relógio abaixo de 120 ou rival a menos
de 200 u dela. Três argolas e rival selado ou caído a 150–350: `HD`; recolhe com uma argola e sem alma. Meta: o rito em
mais da metade das partidas nos níveis 4 e 8; medir com robô roteirizado que só corre para a alma.

**Vizinhos que não pode imitar.**
- **Monges.** Prumo: medidor contínuo que derruba; aqui nada pesa. Pedra e Pá: o rival preso vira peça; aqui o corpo dele
  segue **livre e atacando**. Rumo do Vento: regra do palco; o papel não muda o palco. Ciclo da Névoa: forma paga com medidor
  0–100, que atravessa golpes e voa; a luz é paga em argolas contadas e é tangível.
- **`holy`**: zona que freia. **`sanctum`**: portais, manto, círculos. **`edict`**: proíbe um ato, vale para os dois e multa;
  aqui é o `seal` do motor, só no rival, porta para a alma. **`hood`**: ecos **dela**, que o rival despedaça com golpe; aqui
  a alma é **do rival** e o papel sai com o pé. **`constantino`**: dívida que persegue; aqui nada persegue. **`crown`**,
  **`puppeteer`**, **`ninja`**, **`huli`**: alma ou segundo corpo **próprio**. **`ink`**, **`jian`**: o papel não mancha,
  não fere, não volta. **`kane`**: sem sino. **`infernal`**, **`chrono`** (em obra): sem corrente, gaiola, puxão ou pontilhado.

**Cuidados.**
- O `HD` **não** tem `special` (abre mesmo selado); ↓ + especial recusado na luz não vira outro golpe; sem argola o rito segue.
- Testes (`tests/exorcist.test.mjs`, rival `tide`, `koi` ou `kane`): papel no chão e na parede, máximo 2, 480 quadros,
  descola a 20; selo só em `'hit'`; arrancar exige selo; `'solta'`; três toques, um por golpe, sem `comboHits`; atar; reaver;
  Corpo de Luz inteiro; `startCine` apagando papéis e alma; supremo ≥ 260 com o `X` no fim de um combo; slots 0 e 1.
  Apagar `tests/exorcist-v4.test.mjs`. Capturas a 30% com tudo armado: `exorcist` × `lava` e `chrono` × `exorcist`.
- Aposentar `src/moves/exorcist-spirit.js` e `src/fx/exorcist-special.js`, `-spirit.js`, `-plus.js`; a busca por `\bex[A-Z]`,
  `\bes[A-Z]`, `EX_`, `ES_`, `EC_`, `ofuda`, `rosary` em `src/` não acha nada dele. Acima de 60%: relógio da alma 420 → 360.

## O que muda em relação ao kit antigo

- **Fica:** selar com papel, arrancar a alma do selado, a disputa (o dono que encosta recupera), o shakujō, o tengai, roxo e
  ouro, o `封`, o último golpe dos combos como golpe de arrancar.
- **Muda:** a alma não flutua nem caça o dono: fica **pregada onde ele preparou**; aprisionar vira tocar e atar. As argolas
  vão de 3 a 6 e pagam o **Corpo de Luz**, novo. Somem a Barreira Sagrada, o pilar de luz, o cordão da alma e a capa longa.

## Decisões para o usuário

1. **Noviço de 19 anos, comprido, com cesto e bastão grandes demais**, ou o peregrino adulto de hoje? Recomendo o noviço: é
   a idade e o corpo que faltam na aba.
2. **Barreira Sagrada e Pilar de Sutras saem** e a luz deles vira o Corpo de Luz, ou um dos dois fica como especial?
   Recomendo que saiam: barreira e coluna à frente já existem na aba (Névoa, Gelo, Vento).
3. **Túnica roxo-ameixa** (a única de cor na Ordem) ou o preto dos irmãos com a faixa ouro? Recomendo o roxo.
4. **Dano de alma à distância** (tocar a alma fere o dono onde ele estiver, teto de 24 por alma) ou os toques só acendem
   argolas e o dano fica todo no Atar? Recomendo o dano: é o que faz o rival correr.

## Notas da revisão

- Aceitos todos os AJUSTAR e MENOR das duas críticas (`critica-sombras.md`; `critica-cruzada.md` pares 5, 7, 8, 12, 13, 23).
- **Mantido:** a bengala (par 6: quem cede é o `chrono`). **Vajra em vez de sino** virou decisão da ficha (sino é do Kane),
  para a quarta pergunta ser a dos dois especiais de luz que somem, como a crítica pediu.
