# infernal — Carcereiro do Inferno

Porte para o motor 4.5 com revamp quase completo (`docs/Next-plan.md`, Frente B). Categoria **SOMBRAS**, casa `lava`. Ficam o `id`, o nome, a posição
no elenco, o tema (carcereiro das almas, ferro preto, chaves) e as duas armas de mão.

- **short** `INFERNO` · **glyph** `獄` (mantido) · **prefixo** `crc` / `CRC` (livre: busca por palavra em `src`, `tests`, `tools` e `index.html` dá
  zero) · **arma do rig** `chains` (mantida: gancho na mão da frente, `cl`/`ca`, apelido `hook`; bola na de trás, `bl`/`ba`, apelido `ball`) ·
  `engine: 4.5`
- **desc** (`CHAR_DEFS`, sem a palavra "motor"): *'Prende o rival num grilhão: cada prisão lavra um ano na Pena e encurta a corrente. Perto dele o
  preso cumpre o prazo. Quem puxa a corrente para fugir leva tranco e fica sem defesa contra os lances de corrente. ↓ + pesado tranca a prisão com uma
  das três chaves.'*
- **Conceito.** Ele não bate para derrubar: bate para **prender**. É funcionário, não senhor do inferno: faz a ronda e conta as chaves. O preso tem
  três saídas, todas ruins: **cumprir** (ficar perto dele até o prazo acabar), **fugir** (puxar a corrente, levar tranco e abrir a guarda) ou
  **brigar** (acertá-lo abre o grilhão, mas o ano fica).
- **Silhueta** (lê a 30%: **gaiola quadrada na cabeça + ombro de trás alto com lanterna pendurada + bola de ferro arrastada no chão atrás**). Alto e
  curvado (`rig.scale 1.06`, `lw 17`, `tw 21`, `hr 21`). Assimétrico: o ombro de trás é mais alto e leva uma **ombreira-dobradiça** (de portão de
  cela) de onde sai um **pescoço de ganso** de ferro de 30 u com a **lanterna de ronda** pendurada ao lado da cabeça. Cabeça dentro de uma
  **gaiola-capacete** de barras, de topo chato, com o rosto queimado e dois olhos acesos atrás da grade. **Saem os chifres e o manto** de hoje.
  Avental de couro até a canela, saiote de tiras, botas de ponta de ferro. No quadril da frente, o **molho**: um aro de 22 u com três chaves grandes
  de latão, a única cor viva dele. A corrente do gancho vem enrolada no antebraço da frente; **a bola arrasta no chão atrás dele**.

**Peças físicas** (`draw-infernal-rig.js`, `look.attach`; o `IfRig` e o `draw-ifgear.js` são aposentados).
- **Grilhão** (a corrente da prisão): `PhysRope` de 28 nós, da **argola do cinturão** dele ao pulso do preso, `floor: 0`; o elo é fixado no
  construtor, então o desenho regrava `rope.seg = O.boundLen / 27` a cada quadro. Elos de 9 u. **Só quando é o preso quem puxa** os elos tremem e
  soltam faísca fria. Nunca enrola no corpo do rival (Marionetes, Sargaça) e nada corre por ela (Hanabi).
- **Corrente do gancho** (18 nós, pende 62 u) e **corrente da bola** (12 nós, pende 44 u; a bola tem massa e atrito de chão: arrasta com 3 quadros de
  atraso e risca um sulco que some em 40 quadros).
- **Molho de chaves**: `PhysRope` de 3 nós até o aro; cada chave é um pêndulo com `VecSpring`; o desenho mostra `F.crcKeys` chaves. **Gargalheira**:
  `PhysRope` de 8 nós do pescoço ao cinturão, e 4 tocos de 3 nós nos pulsos e tornozelos.
- **Lanterna**: `PhysRope` de 4 nós do pescoço de ganso; chama em `VecSpring` que se deita para o lado do rival. Vidro fumê, armação preta com
  portinhola (abre no `HB` e no supremo, canal `aux` 0 a 1).
- **Mariposas de cinza**: `OrbitSwarm` de 5, em volta da lanterna. **Sem hitbox.** Com alguém preso, pousam no cadeado do rival.
- **Pano** (`look.cloth`): avental (`strip` `hip`→`neck`, 3×7, len 96, frente), saiote de tiras (`waist` 4×6, len 64, `tatter` 0,8) e duas pontas de
  correia do arreio (`strip` 2×4, costas).
- **Paleta: ferro preto, ferrugem e latão; nada nele é laranja.** Ferro `#1b1c20`, fio de luz do ferro `#6c6a74`, ferrugem `#7a3b1e`, couro queimado
  `#3a1c12`, pele de cinza `#6f6a66`, latão das chaves `#c79a3a`, vidro fumê `#d9c08a`, carvão aceso `#d8432c` (só no cadeado, nos olhos e no pavio).
  `accent: '#c79a3a'` (latão de chave), `glowRGB: '226,190,110'`, `smearRGB: '120,110,104'` (rastro cinza, de ferro). Faísca de ferro é **fria**
  (branco-azulada `#dfe6ee`). Contorno de tinta `#0b0a0c` e fio de luz em todo ferro. Conferir na seleção real ao lado de `lava`, `pirra`, `reaper`,
  `kane` e `samael`.
- **Papel e stats.** Meia distância pesada. `hp 1010`, `walkF 232`, `walkB 196`, `run 555`, `dashV 900`, `dashF 17`, `bdashV 780`, `jumpV 1280`,
  `jump2V 960`, `gravity 3450`, `fallMax 1650`, `maxJumps 2`, **`airDashes 0`**, `weight 1.2`.
- **Tamanho previsto: 228 KB** (regra 160 a 260; hoje 150 + 16 do `draw-ifgear.js`). `fighters/infernal.js` 22, `draw-infernal.js` 30, `-rig.js` 16,
  `-motion.js` 8, `moves/infernal.js` 22, `-special.js` 38, `-plus.js` 16, `-combos.js` 34, `fx/` (três) 32, `sfx-infernal.js` 10.

**Mecânica: a Pena** (estado em `src/moves/infernal.js`, determinístico, igual nos slots 0 e 1; zera a cada round).

- **Estado.** `F.crcPena` 0 a 5 (anos que o rival deve a este carcereiro), `F.crcPrazo` (quadros de prazo que faltam), `F.crcTotalT` (idade da
  prisão), `F.crcLen` (comprimento-alvo), `F.crcTens` 0 a 100, `F.crcPuxouT` (o preso puxou há pouco), `F.crcLock` (trancada), `F.crcKeys` (começa em
  3), `F.crcKeyOut` (chave fora do aro), `F.crcHang` (rival içado), `F.crcRico`. Preso: `crcBound(F, O)` = `O.boundT > 0 && O.boundBy === F.slot`.
- **Prender.** Só os acertos com `crcBind` fecham o grilhão: `SN`, `JS`, `SU` em rival no ar e o fecho de `LC` e de `KCU`. No `onContact` (`hit` ou
  `counter`): `Pena += 1` (teto 5), `crcLen = 332 − 32·Pena` (300, 268, 236, 204, 172), `crcPrazo = 150 + 18·Pena` (168 a 240), `crcTotalT = 0`. Sem
  teleporte: `O.boundLen = max(crcLen, |dx|)` e o `onTick` encurta `O.boundLen` até `crcLen` a 20 u por quadro (o Recolher também). O acerto leva
  `bind: 600`; o `onTick` mantém `O.boundT ≥ 3` enquanto a prisão vale e solta com `O.boundT = 0` + `emit('unbind')`. Prender quem já está preso só
  devolve 40 quadros de prazo.
- **Cumprir** (o rival perto). O prazo só anda com o preso **livre ou defendendo** (`idle`, `walk`, `run`, `block`, `blockstun`, `land`, ar livre), a
  mais de 6 u do fim da corrente e com `crcPuxouT = 0`. Atacando, apanhando ou puxando, o prazo pára. Prazo em zero = **Pena cumprida**: o grilhão
  abre e `Pena −= 1`.
- **Teto.** Toda prisão acaba em `crcTotalT = 480` quadros (600 se trancada), **sem tirar ano**.
- **Fugir = puxar** (`onTaut(M, A, D, side)`). Conta como puxão só a **intenção do preso**: ele em `walk`, `run`, `dash`, `backdash` ou no ar com a
  direção para longe apertada (`held`), ou com `D.vx·side > 0` nesses estados (velocidade sozinha não mede: o motor zera a `vx` todo quadro esticado).
  Aí `crcPuxouT = 20` e `crcTens += 3,5` (o `onTick` tira 1 por quadro; dash contra o fim da corrente soma 12). A 100, o **Tranco**: 12 + 4·Pena de
  dano **sem escala**, `stun` 16, `pullTo: crcLen − 120`, tensão a zero (um a cada 40 quadros). `CRC_TRANCO` tem `idx: 30`, `noScale: true`,
  `unblock`, `g: 0`, e o `onTaut` guarda e devolve `A.hitMask`, `A.connected` e `A.confirmed` em volta do `applyContact`; nenhum golpe novo tem
  `hitBounce`. Se quem estica é o carcereiro recuando, ou o Recolher, o motor arrasta o preso (`sim.js:111-114`) e **nada disso acontece**: nem
  tensão, nem `crcPuxouT`.
- **Ricochete** (fica do kit atual, número por número). No mesmo `onTaut`: preso em `hitstun`/`juggle` arremessado a 380 u/s ou mais contra o fim da
  corrente volta como de uma parede (`vx` ×0,62 invertido, mínimo 360; `vy ≤ −470`; `wallSplat`), uma vez por combo (`F.crcRico`); devolve `true`.
- **Lances de corrente** (os três usos, golpes com `crcLance`; ver a tabela). Todo lance **acaba a prisão**, soma dano por ano e **gasta 1 ano**
  (`Pena −= 1` depois do dano; prisão trancada não gasta). **Só não se bloqueia se o preso puxou** (`crcPuxouT > 0`: o `modHit` devolve cópia com
  `unblock: true`); senão é golpe comum, de defesa média, 6 quadros mais lento.
- **Recolher** (`SN` com preso): tira 56 u de `crcLen` (mínimo 116), a 20 u por quadro. Não vale como puxão: tira espaço do preso. Custa 30 quadros.
- **Trancar** (`HD` com preso e `crcKeys ≥ 1`, uma vez por prisão). No quadro 12 ele gira uma chave na argola do cinturão: `crcLock = true`, o prazo
  volta ao cheio + 60, **cumprir não tira ano e o lance não gasta ano**. A chave fica na fechadura (`crcKeys −= 1`) e volta ao aro se a prisão acabar
  por prazo, teto ou lance. **Risco:** se o motor soltar o grilhão porque ele saiu do ar (`BIND_BREAK`: `hitstun`, `juggle`, `down`, `grabbed`, e
  também `parried`, `gbreak`, `frozen`: ter o golpe aparado conta), a chave **cai**.
- **Chave caída** (`PROJ.crcKey`, gerente: `worldOut`, `noClash`, `noReflect`, `active() { return false; }`). Nasce em `F.x`, no chão, e fica 300
  quadros. A coleta é no `step` do projétil (roda depois dos dois lutadores, igual nos dois slots): **só o carcereiro** a recolhe, passando a 34 u com
  os pés no chão e fora de `hitstun`/`juggle`/`down`; volta ao aro na hora. Sem coleta, derrete e volta ao aro 300 quadros depois. O rival não a pega:
  só guarda o chão onde ela está. O `startCine` apaga projéteis sem evento: a rede de segurança devolve ao aro a chave cujo projétil sumiu.
- **Perpétua** (Pena 5): corrente de 172, prazo de 240, lances com `big: 2`. **Balanço:** prender e lançar na hora dá o dano e devolve o ano (saldo
  zero); a Pena só sobe quando o rival resiste (acerta o carcereiro ou vai até o teto) ou quando ele investe uma chave.
- **Rede de segurança (`afterState`).** Se a prisão vale e `!crcBound(F, O)`: acabou por fora (fuga, KO, cinemática): zera prazo, tensão, `crcPuxouT`,
  tranca e `crcHang`, e a chave cai se estava trancada. O rival içado é fixado no `onTick` **e** no `afterState`, com o mesmo valor (a ordem dos
  passos muda com o slot), só em `juggle`/`hitstun`, piso −6.
- **Por que é dele.** A marca cresce por **prisão**, não por acerto, não enfraquece membro nenhum e não é colhida (Sargaça); não há medidor no rival
  que esvazia até tontear (Ipupiara); nada age sozinho, nada custa vida e a Pena nunca muda de dono (Constantino); não proíbe ato nenhum (Magistrada);
  a corrente é uma só, de ferro, com prazo, e não comanda nem enrola o rival (Marionetes). O que só ele tem: **quem abre a guarda do preso é o próprio
  preso, ao puxar.**
- **HUD.** `look.hudDraw`: em primeiro plano, cinco **palitos de parede de cela** (quatro em pé, o quinto atravessado), um por ano; ao lado, o aro com
  as chaves (uma girando na fechadura se trancado; um vão se caída). A corrente de 12 elos (apaga com o prazo, treme com a tensão) **só aparece com
  alguém preso**. `look.hudLabel`: `PENA n`, `PRESO 3s · PENA n`, `TRANCADO 4s`, `PUXOU` (lance sem defesa), `PERPÉTUA`, `PENA CUMPRIDA`, `CHAVE
  CAÍDA`. Espelho: cada um com a sua Pena e as suas chaves.
- **Leitura** (o aviso para o rival). No pulso dele, uma **manilha com cadeado**: o buraco da fechadura é um carvão que apaga com o prazo; os anos são
  palitos na chapa (12 u). Puxando: elos tremendo, faísca fria nos dois engates e o rótulo `PUXOU` por 20 quadros. Chave caída: cravada de pé, 26 u,
  borda de latão.

| comando | golpe | `desc` (texto do jogo) | números |
|---|---|---|---|
| especial | **Gancho do Carcereiro** | Lança o gancho reto. Se fisgar, traz e fecha o grilhão: mais um ano. | `PROJ.crcHook`, 420 u em 14 quadros e volta; 30, `pullTo` 150, `crcBind`; 13/2/26; bloqueado não prende |
| especial, com preso | **Recolher** (`SNR`) | Recolhe corrente no braço: o grilhão encurta. | `crcLen −= 56` (mín. 116); puxão de mão 16 se o preso estiver na ponta; total 30 |
| → + especial | **Portão que Bate** | Um passo e a bola vem de lado, larga, como portão de cela. | um acerto, 78, médio, alcance 170; 16/5/24; empurra até o fim da corrente (ricochete se preso) |
| → + especial, com preso | **Vem Buscar** (`SFR`) | Puxa-se pela corrente até o preso, de ombro. | lance: pára a 70 u; 48 + 8·Pena; se o preso puxou, sem defesa e `gb` |
| ↓ + especial | **Varredura de Ferro** | A corrente da bola varre o chão, longe. | baixo, alcance 260, 56, `kd`; 14/4/24 |
| ↓ + especial, com preso | **Âncora** (`SDR`) | Crava a corrente no chão: o preso desce junto. | lance: 30 + 9·Pena; no chão lança (`kb` [40, −900]), no ar crava (`gb`) |
| ↑ + especial | **Gancho ao Alto** | O gancho sobe em diagonal; no ar, fisga e prende. | `inv` 1–5, 52, lança; rival no ar: `crcBind` e desce com ele; 8/8/26 |
| ↑ + especial, com preso | **Içar** (`SUR`) | Uma argola de ferro abre no ar e o preso sobe pendurado pelo pulso. | lance: 26 + 6·Pena; `crcHang = min(80, 40 + 8·Pena)`, rival a `y = −170`; livre no quadro 30; o primeiro acerto solta |
| ← + especial | **Giro do Gancho** | Gira o gancho baixo em volta do corpo e traz quem está perto. | raio 150, 44, `pullTo` 70; 9/8/20; não prende |
| ← + especial, com preso | **Puxão do Grilhão** (`SBR`) | Traz o preso de qualquer distância. | lance: 26 + 8·Pena, `pullTo` 88, `akb` [0, −320]; se o preso puxou, sem defesa |
| ↓ + pesado | **Trancar** | Pisa a corrente e larga a bola. Com alguém preso, gira uma chave: o prazo recomeça e o ano não sai. | pisão 28 (baixo, 80 u) + bola 52 (médio, 150 u); tranca no quadro 12; `cd` 90 |
| ← + pesado | **Bafo da Lanterna** | Abre a portinhola da lanterna na cara do rival. | cone de 130 u, 3 tiques de 24, `g` 14 cada, o terceiro `gbreak`; 16/14/24 |
| no ar: especial | **Fisga do Alto** | O gancho desce em diagonal e prende. | `PROJ.crcAirHook`, 30, `pullTo` 110, `crcBind` |
| no ar: ↓ + especial | **Pião de Chumbo** | Gira a bola em roda por baixo do corpo e segura a queda. | 3 × 22, `vy` limitada a 200 por 10 quadros; `landLag` 10 |
| supremo | **Prisão Perpétua** | O gancho cruza a arena e a lanterna vira cela. A Pena inteira entra na conta. | `CINE.crcPerpetua`, abaixo |

As variantes com preso trocam no quadro 1 do script (`startMove(M, F, 'SNR', 0)`, padrão `SFR`/`SDR` do kit atual), são `hidden: true` e têm `name` e
`desc` (49 visíveis + 5 ocultas, contadas como em `tests/gate.test.mjs`). Fogo no chão não existe mais.

**Golpes de corpo** (dano na escala do kit atual, `L1` 34 e `H` 84 em `antes/src/moves/`; dano · s/a/r · altura A/M/B; no ar o `r` é o pouso). Gancho
= mão da frente, bola = mão de trás. Fechos dos combos fluidos 58 a 62, toques 18 a 26, como hoje.

| id | nome | números | id | nome | números |
|---|---|---|---|---|---|
| `L1` | Cutucão de Gancho | 32 · 6/3/10 · A | `L2` | Costas da Manilha | 38 · 6/3/12 · M |
| `H` | Bola na Costela | 84 · 13/4/21 · M | `HF` | Chicote de Ronda | 78 · 14/4/22 · M, alcance 236 |
| `HU` | Bola que Sobe | 64 · 10/5/23 · M, lança | `K` | Bota de Ferro | 52 · 8/3/14 · M |
| `KD` | Corrente no Tornozelo | 54 · 9/4/18 · B, `kd` | `LF` | Empurrão de Grade | 36 · 8/3/13 · M |
| `LU` | Gancho no Queixo | 36 · 7/4/16 · A, lança curto | `LD` | Gancho no Calcanhar | 32 · 6/3/12 · B |
| `LB` | Puxa pela Gola | 34 · 8/3/15 · M, `pullTo` 80 | `KF` | Pontapé de Porta | 58 · 10/4/17 · M |
| `KU` | Joelho de Cela | 54 · 8/3/18 · A, lança | `KB` | Calcanhar de Ronda | 60 · 11/4/19 · M |
| `JL` | Gancho Caído | 34 · 6/3/— · A | `JK` | Bota que Cai | 46 · 7/4/— · M |
| `JH` | Bola em Arco | 72 · 10/5/— · A | `JLD` | Gancho a Pique | 36 · 6/3/— · A |
| `JHD` | Queda da Bola | 62 · 11/—/— · A, `landEnds`, pouso 14 | `JKD` | Pisão do Carcereiro | 48 · 8/—/— · A, pouso 9 |
| `LF2` | Segundo Empurrão | 30 · 6/3/14 · M | `LD2` | Elo no Calcanhar | 28 · 5/3/12 · B |
| `LU2` | Sobe pela Corrente | 30 · 6/4/18 · A, persegue no ar | `LB2` | Traz para Perto | 30 · 7/3/16 · M, `pullTo` 60 |
| `K2` | Bota Dupla | 40 · 7/3/15 · M | `KF2` | Arromba | 42 · 8/4/17 · M |
| `KD2` | Corrente Rasteira | 38 · 7/4/17 · B (pega antes de cair) | `KU2` | Joelho e Manilha | 40 · 7/3/18 · A |
| `KB2` | Calcanhar e Bola | 40 · 9/4/19 · M | | | |

**Dez combos fluidos** (`fx/infernal-combo.js`; coreografia nova, cada um com uma peça que só ele tem. `crcGrip` segura o rival na ponta do gancho
pela pose do quadro, como o `ifGrip` de hoje. Só `LC` e `KCU` fecham o grilhão).

| id | nome | coreografia |
|---|---|---|
| `LC` | Revista | Dois toques de gancho, alto e baixo, como quem revista; fisga o pulso, torce o braço do rival para as costas e fecha a manilha com um estalo; empurra-o para a frente. **Prende** (`crcBind`, `big: 1`) |
| `LCF` | Fila do Pátio | Gancho na gola: anda três passos com o rival à frente, em fila, um soco da manilha nas costas a cada passo; no quarto, a bota o manda até o fim da corrente (ricochete se preso) |
| `LCD` | Bola no Pé | Dois ganchos nos tornozelos; ele rola a bola por cima dos pés do rival (reação `crcHop`, pula num pé só) e puxa a corrente: a bola volta por trás e tira as duas pernas (`kd`) |
| `LCU` | Mão sobre Mão | Gancho que lança; o gancho fisga o rival no ar pelo cinto e ele recolhe mão sobre mão: três trancos, três degraus para baixo; no último a bola sobe de encontro (`akb` para cima e para longe) |
| `LCB` | Troca de Guarda | Ele dá a volta **andando** por trás do rival com a corrente atravessada no peito dele (`crossUp` por script); a corrente o roda como pião (`crcSpin`) e a bola entra nas costas |
| `KC` | Chute na Grade | Quatro botas como quem testa a porta de uma cela; a cada uma, uma grade de ferro frio pisca atrás do rival e retine com faísca (desenho, sem parede); a quarta entorta as barras (`wb`) |
| `KCF` | Leva para a Cela | Bota no estômago, gancho no tornozelo; ele **vira as costas e sai andando**, levando o rival de costas no chão por 120 u; pára, gira a corrente por cima do ombro e o planta à frente (`gb`). A assinatura: lento e inevitável |
| `KCD` | Pisa na Corrente | Dois chutes baixos; deita a corrente da bola no chão por baixo do rival e pisa a ponta: ela chicoteia como gangorra e o levanta um palmo; três pisões, três saltos, o terceiro senta (`kd`) |
| `KCU` | Gancho de Açougue | Joelho que lança; o gancho sobe e morde uma argola de ferro no ar, o rival balança pendurado uma vez (ida e volta) e leva a bota na volta do pêndulo. Cai com a manilha fechada: **prende** |
| `KCB` | Conta as Chaves | Calcanhar de costas; ele solta o molho do cinto e bate com ele três vezes, uma chave por tapa (tlim, tlim, tlim; `crcSlap`), e fecha com o aro inteiro nas costas da mão |

**Supremo: Prisão Perpétua** (`CINE.crcPerpetua`, 300 quadros, eventos `crcX*`, `Supreme.extra.crcPerpetua`). Abertura `X` (o gancho gira três voltas
e cruza a arena, `cine`, 20). Com preso, o gancho corre pelo grilhão e não erra; se o preso puxou, não se bloqueia. 20 (`crcXHaul`): quatro puxadas
mão sobre mão, o rival vem de bruços, 10 cada (40). 80 (`crcXGate`): uma grade sobe do chão atrás dele e ele é batido nela, 44. 130 (`crcXLamp`): ele
abre a portinhola da lanterna; o palco **fica em cor cheia** e só escurece em vinheta em volta do vidro, a câmera entra nela e o rival é sugado,
pequeno. 170 a 230 (`crcXTally`, cinco): dentro da cela, cinco palitos se riscam na parede, cada um um golpe: 18, 20, 22, 24, 26 (110). 250
(`crcXLock`): ele gira a chave, a portinhola bate e o rival é cuspido do outro lado (golpe final, 60, `wb`). **Fixos: 274**: com o `X` escalado ao
mínimo (20 × 0,3) ainda dá 260. Os eventos `dmg` e o golpe final não passam por gancho nenhum (`cine.js:67-93`): o `10·Pena` (até 50, `D.hp = max(1,
…)` no quadro 249) e o "depois" (prisão encerrada, **Pena 0**, tensão 0, chave de volta ao aro) ficam em **`CINE.crcPerpetua.step(M, A, D, f)`**
(`cine.js:80`). Total 274 + 10·Pena, até 324.

**Movimento (perfil 4.5, `draw-infernal-motion.js`).** `weight: 1.4`, `snap: 0.75`, `antic: 0.7`, `over: 0.15`, `follow: 1`, `lead: 'hip'` (passo de
ronda: o quadril anda, o tronco fica quieto e **o ferro é que atrasa**), `arc: 0.5`, `squash: 0.2`, `hold: 0.55`.
- `blend`: `'idle>walk': 9`, `'walk>idle': 11`, `'attack>idle': 12`, `'*>hitstun': 2`, `'air>land': 5`.
- `air`: `crcRise` (correntes na vertical), `crcApex` (as correntes flutuam um instante), `crcFall` (**a bola desce primeiro e o puxa**: braço de trás
  esticado para baixo, corpo atrás dela), `apexV: 190`. Pouso: a bola bate 2 quadros antes dos pés. Pulo duplo (`jump2`, sem cambalhota): ele
  arremessa a bola para cima e é levado por ela.
- `loco`: `sway: 3`, `bob: 1`, `lean: 0.3`: anda **ereto do quadril para cima**, sem quique, a bola arrastando com atraso. `run` (marcha forçada): a
  bola sobe para o ombro de trás, o gancho vai à frente. `brake: 'crcBrake'`: larga a bola como âncora e gira meio corpo em volta dela.
- `idle`: respiração `{ amp: 1.2, period: 5.4 }`, `shift { 2, 11 }`, alerta a 230 com **`crcLampUp`** (ergue a lanterna e olha o rival pela grade).
  Gestos: `fid.crcKeys` (conta as chaves com o polegar) a cada 300–520, `fid.crcTally` (risca um palito na própria manilha com o gancho) a cada
  380–640, `fid.crcChain` (dá duas voltas da corrente no antebraço) a cada 420–700.
- `react`: `pop 0.8`, `arms 0.7`, `guard 1.1`, `splat 1.1`. `moves`: `L1 { antic 0.3, snap 1.3, lead 'hand' }`, `H { antic 1, hold 0.7 }`, `HF {
  follow 1, over 0.35, lead 'hand' }`, `SFR { lead 'head' }`, `HD { hold 0.8 }`.
- `hooks.pre`: com alguém preso e fora de golpe, mistura a guarda com `crcHold` (mão de trás fechada na corrente do cinturão), peso 0,7; a tensão
  acima de 50 inclina o tronco para trás até 6°. `hooks.skel`: a gaiola da cabeça atrasa 2 quadros nas viradas.
- Poses assinatura: `crcReady`, `crcLampUp`, `crcHold`, `crcBrake`, `crcTurnKey` (Trancar), `crcHaul` (mão sobre mão); reações do rival em
  `GENERIC_ANIMS`: `crcHeld` (pendurado pelo pulso), `crcHop`, `crcSpin`, `crcSlap`, `crcDragged`.
- **Entrada**: uma grade de cela sobe do chão; ele passa, tranca com uma chave e pendura o molho no cinto. **Vitória**: risca um palito na manilha do
  caído, vira as costas e uma grade bate entre a câmera e o perdedor.

**Efeitos e som (`src/fx/infernal*.js`, `src/audio/sfx-infernal.js`).** Eventos: `crcBind`, `crcServed`, `crcPull`, `crcTranco`, `crcRico`, `crcReel`,
`crcLock`, `crcKeyDrop`, `crcKeyPick`, `crcPena`, `crcHang`. Tipos de acerto: `crcIron` (faísca fria, lascas), `crcBoot`, `crcBall` (poeira e tremor),
`crcLamp` (cinza e fumaça, só `HB` e supremo). `Kairos.defineKind`: `crcSpark`, `crcAsh`, `crcLink`. Marcas de palco com contorno de tinta e borda no
`accent`: sulco da bola, chave caída, argola de ferro do `SUR`/`KCU`; nada de chama. Sons de ferro e chave, sem sino (é do Kane): um por evento, mais
`crcChain`, `crcRattle`, `crcHook`, `crcBall`, `crcBallDrag`, `crcBoot`, `crcStep`, `crcKeys`, `crcLamp`, `crcGate`, `crcTally`, `crcXHaul` …
`crcXLock`. O `chainHit` de `sfx-chars.js` é compartilhado: conferir quem usa antes de apagar.

**IA** (`AI_PLUS.infernal` + `crcAiHook`, modelo `knbAiHook`; `yank: 'SB'` reaproveita o ramo de preso do `ai.js:310`). Solto: `SN` a 200–420 com o
rival no chão, `JS` contra quem recua pulando, `SU` como anti-aéreo. Com preso: `crcPuxouT > 0` → lance na hora (`SB` longe, `SD` se o rival pulou);
preso perto e defendendo → `HB`, ou `SN` (Recolher) para tirar espaço; Pena ≥ 2, 2 chaves ou mais e rival a mais de 220 sem atacar → `HD` (Trancar) e
lance. Chave caída: vai buscá-la se o rival não estiver entre ele e ela. Barra cheia e Pena ≥ 3: supremo. Meta: uma prisão e um lance em mais da
metade das partidas dos níveis 4 e 8.

**Cuidados.**
- Vizinhos, além dos de "Por que é dele": nos textos do jogo não usar "dívida", "cobrar", "pagar", "pacto" (Constantino) nem "sentença", "auto",
  "multa", "lei", "execução", "alvará" (Magistrada: cadeia fica, tribunal sai); **Kane** (nunca bronze, nenhum sino); **Punhos de Lava** (nada quente
  no chão, nada laranja, a palavra "brasa" fica com ele); **Hanabi** (nada corre pela corrente); **Ceifador** (puxar por corrente e a palavra "gancho"
  ficam com o Carcereiro; "Moinho" fica com ele).
- **Marionetes.** O motor guarda a prisão em quem está preso (`boundT`, `boundBy`, `boundLen`): no um contra um o grilhão fica no Mestre e o laço do
  Mestre fica no Carcereiro, em campos separados, e os dois valem juntos. Teste cruzado nos dois lados e nos dois slots.
- `onTaut` roda no `chainTether`, depois dos dois `fighterStep`: a tensão sobe nele e desce no `onTick`. `startMove` em script só no quadro 1 das
  variantes; `applyContact` direto só no Tranco. Troca de golpes aplica o slot 0 antes (`combat.js:289-295`): o `modHit` dos lances lê só `crcPuxouT`
  e `crcPena` do começo do quadro.
- Sobra do kit velho a apagar (busca zero em `src/`): `if*`/`IF_*`/`IfRig`, poses `j*`, `hell*`, `abyss*`, `damnHook`, `airHook`, `emberRain`,
  `CINE.eternalDamnation`, `Supreme.extra.if*`; arquivos `draw-ifgear.js`, `infernal-chain.js`, `fx/infernal-kairos.js`, `fx/infernal-special.js`,
  `tests/infernal-v4.test.mjs`.
- Testes (`tests/infernal.test.mjs`, rival `tide`, `koi` ou `kane`): os 49 acertam o rival parado; Pena +1 por prisão, teto 5; sem teleporte ao
  prender a 420 u com Pena 5; prazo só anda com o preso livre e sem puxar; cumprir tira 1; teto de 480 e 600 sem tirar ano; puxão andando, **correndo
  e pulando** dá tranco em 40 quadros, e nenhum quando é ele quem recua; o Tranco não muda `hitMask`/`connected` dele; ricochete uma vez por combo;
  lance bloqueável se ele recuou e sem defesa se o preso puxou; lance gasta 1 ano, trancado não; chave cai em todo `BIND_BREAK`, só ele recolhe,
  derrete e volta, some na cinemática e volta; Içar na mesma posição nos dois slots; supremo ≥ 260 com o `X` como quarto acerto, +10·Pena e Pena 0;
  espelho.
- `Puppet` (`env.M === null`): Pena 0, 3 chaves, ninguém preso; `F.ib` checado; `aux` em 0…1; `NaN` → `ready = false`.
- Equilíbrio: se passar de 60%, primeiro baixe o ano por lance (Puxão 8 → 6), depois o prazo (150 → 130); se ficar abaixo de 40%, suba o `SN` (420 →
  460 u) antes de mexer em dano.

## O que muda em relação ao kit atual

- **Fica em espírito:** tema, glifo `獄`, gancho e bola de ferro, molho de chaves, grilhão que sai do cinto, **ricochete** no fim da corrente, os três
  usos (puxar, ir até o preso, cravar), o gancho do supremo que cruza a arena e "golpear o carcereiro solta tudo".
- **Nasce novo:** a **Pena** que atravessa as prisões (os elos de hoje zeravam a cada grilhão), o **prazo que o preso cumpre de perto**, o **Tranco**
  e a regra **quem puxa fica sem defesa** (hoje o puxão era sempre sem defesa e fugir gastava o grilhão), **Recolher**, **Içar**, **Trancar** com as
  três chaves, a lanterna, o supremo que zera a Pena. **Sai:** elos, tensão guardada, "Sentença" (lentidão a 72%), fogo no chão, chifres, manto, a
  serra.
- Motor 4 → **4.5**; corpo, roupa e aparelho novos (desenho de 15,5 + 16,3 KB para 54 KB); golpes, combos, cinemática, efeitos, sons e prefixo novos.

## Decisões para o usuário

1. **Chifres e manto saem**, e a cabeça passa a ser gaiola-capacete com rosto queimado (recomendado: chifre é do Samael, manto é do Ceifador) ou ficam
   os chifres por dentro da gaiola?
2. **Chave caída.** Só o carcereiro a recolhe no chão (recomendado: o risco fica no palco sem dar ao rival um objeto para correr atrás, que é do
   Exorcista), ela volta sozinha ao aro sem ir ao chão (mais simples) ou o rival pode roubá-la?
3. **Supremo zera a Pena.** A Prisão Perpétua soma 10 por ano e devolve a Pena a 0 (recomendado: vira decisão) ou a Pena fica?
4. **→ + especial com preso.** Carga de ombro pelo chão (recomendado: "lento e inevitável") ou manter o **Voo pela Corrente** de duas botas, já
   aprovado no kit atual?

## Notas da revisão

- **Bloqueio**: adotados (a) e (c) da crítica (só o puxão do preso abre a guarda, por intenção; todo lance gasta 1 ano). **Não adotei (b)** (lance
  antes de 60 quadros não soma o ano novo): com o ano gasto, prender e lançar já tem saldo zero, e seria uma segunda regra invisível para o mesmo fim.
- Aceitos todos os AJUSTAR e os menores das duas críticas; a tabela de corpo foi para a escala de hoje.
- **Mantive a chave no chão contra a crítica cruzada (par 14)**, em versão menor: sem Alvará e sem o rival pegar (o que colidia com o Exorcista era o
  rival correr a um objeto para se soltar). Sem ela, o Trancar não teria risco. Fica na decisão 2.
- Lava: perfil, alerta e paleta trocados; "brasa" saiu do vocabulário. Marionetes: apagada a frase do "último que prendeu". Nomes trocados: `SF`,
  `SD`, `JS`, `JSD`, `JHD`, `KD`, `KB`, `KB2`, `KCF`. Cabeça-lanterna recusada; HUD com os palitos na frente.
