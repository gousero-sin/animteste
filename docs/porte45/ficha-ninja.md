# ninja — Ninja da Sombra

Porte para o motor 4.5 com revamp quase completo (`docs/Next-plan.md`, Frente B). **MARCIAIS**, casa `storm`. Ficam o
`id`, o nome, o tema, a lâmina curta e a velocidade; a mecânica nasce aqui.

- **short** `SOMBRA` · **glyph** `影` (fica) · **prefixo** `kge` / `KGE` (de *kage*; zero ocorrências em `src`, `tools`,
  `tests` e `index.html`, em qualquer caixa e mesmo como pedaço de palavra). O `nsb` do plano caiu: `NSB` é golpe vivo
  da Névoa. O coordenador atualiza o `docs/Next-plan.md` B1.
- **arma do rig** `dagger`, `swordLen: 46` (a kunai, sempre em empunhadura invertida) · `engine: 4.5`
- **desc** (`CHAR_DEFS`, sem a palavra "motor"): *'A sombra dele não obedece à luz: aponta para o rival, cresce com o
  Breu e escorrega para longe quando ele sai do chão. Ele ataca do ponto onde a sombra cai, mergulha nela e sai na
  outra ponta. Quem cai de pé em cima dela, pisa nela.'*
- **Conceito.** Um homem só, com um corpo de pé e outro deitado. A sombra é um **corpo plano no chão** cuja posição é
  uma **conta**: onde ele está, a que altura está e quanto Breu tem. Ele não a manda a lugar nenhum: ele a **leva**.
  Pular é mirar (quanto mais alto, mais longe ela escorrega), e os dois jogadores veem o ponto o tempo todo.
- **Silhueta** (lê a 30%: **vulto baixo e dobrado + cachecol em diagonal mais comprido que o corpo + sombra comprida
  com dois olhos jade no chão**). O **menor dos Marciais** (`rig.scale 0.92`, `lw 13`, `tw 14`, `hr 20`), sempre
  dobrado: joelhos fundos, o pé de trás na ponta, a mão de trás na segunda kunai da faixa (mão no chão e três apoios
  são da Ginga). **Zukin** (pano de cabeça fechado, só a faixa dos olhos, um olho em risco jade) com o nó atrás; **sai
  a placa de aço da testa** (o hachigane agora é do Rōnin). Colete curto, ataduras, perneiras, tabi de dedo separado.
- **Peças físicas** (`draw-ninja-rig.js`, `look.attach`):
  - **Cachecol**: `PhysRope` de 16 nós, **170 u** (mais que a altura dele), desenhado como fita de pano que torce
    (padrão da fita da Lança); jade na gola, escurece até virar breu e se desfaz em fiapos nos 3 últimos nós. Reto
    atrás na corrida, cai devagar no pouso; no Mergulho é o último a entrar no chão e o primeiro a sair.
  - **Nó do zukin** (dois `strip` de `look.cloth`, rows 6, len 46, em oposição ao cachecol), **faixa da cintura** (um
    `strip`, rows 5, len 50), **fita da kunai** (`PhysRope` de 5 nós na argola, 26 u, jade: marca o giro da lâmina) e a
    **ponta solta da atadura** do braço da frente (`PhysRope` de 4 nós, fica do kit de hoje).
  - **A Sombra** (desenho, não física): a silhueta do **esqueleto dele** projetada no piso, com a pose do quadro,
    esticada em x pelo comprimento da simulação e achatada a 22% na profundidade, abaixo da linha do chão. **Breu
    chapado** `#07100e` a 85% (nada de papel, que é do Exorcista), contorno de tinta, borda jade de 2 px (o `accent`),
    **dois olhos** `#9dffe0`. O contorno tem `VecSpring`; **o ponto da cabeça não tem mola**: é o `S` da simulação
    (teste: até 2 u). Não há medidor em órbita: o comprimento dela já é o Breu (`OrbitSwarm` não é usado).
- **Paleta** (jade e breu, a cor da casa fica). Corpo `#0b1513`, colete `#0f2b27`, ataduras `#c9c2ae`, cachecol
  `#16c79a` → `#07100e`, lâmina `#dfe9e6`, pele `#b99a7c`. `accent: '#16c79a'`, `glowRGB` e `smearRGB` `'40,230,180'`.
  Contorno de tinta `#050908` e fio de luz jade no que é escuro. A sombra tem de ler em piso claro (tinta) e escuro
  (borda e olhos): capturar no `storm`, `temple` e `lava`, a 100% e a 30%, ao lado de `hood` e `alga` (verdes).
- **Papel e stats.** Curtíssimo de corpo (normais até 130) e comprido de sombra. Frágil. Deixa de ser "o mais rápido"
  (é da Faísca) e passa a ser **o que mais fica no ar**: `hp 900`, `walkF 340`, `walkB 290`, `run 820`, `dashV 1320`,
  `dashF 13`, `jumpV 1420`, `jump2V 1200`, `gravity 3450`, `fallMax 1700`, `maxJumps 3`, `airDashes 2`,
  `weight 0.88`. Pulo simples: ápice de **292 u** (é a régua da mecânica).

**Mecânica: Sombra Comprida** (estado em `src/moves/ninja.js`, determinístico, igual nos slots 0 e 1).

- **Estado** (zera a cada round, `kgeInit` por `F.kgeRound !== M.round`): `F.kgeBreu` 0 a 100 (começa em **50**),
  `F.kgeDir` (±1), `F.kgeSt` `'junta' | 'solta' | 'dentro' | 'pregada' | 'pisada'`, `F.kgeNail` (`{x, t}`),
  `F.kgeNailCd`, `F.kgeStompT`, `F.kgeHp`, `F.kgeOSt` e `F.kgeOMv` (estado e golpe do rival no quadro anterior).
- **A conta** (`kgePoint(F)`, a única função que diz onde a sombra está; desenho, IA e golpes leem dela):
  - comprimento no chão `len = 50 + 1,5 × Breu` (de **50 a 200 u**);
  - altura `alt = clamp(−F.y, 0, 320)`;
  - ponto da cabeça `S = F.x + kgeDir × (len + alt)`, limitado a `±(ARENA.half − ARENA.wallPad)`;
  - pregada: `S = kgeNail.x`.
  No chão ela vai dos pés até `S`. No ar ela **se solta dos pés** e escorrega: no ápice de um pulo simples com Breu
  50 está a 125 + 292 = **417 u** dele (os dois começam o round a 460). Teto absoluto: 520 u.
- **O lado** (`kgeDir`): o lado do rival, atualizado só com ele no chão e livre (`VOLUNTARY`, fora do ar). **Trava na
  decolagem** e durante golpe e `hitstun`. Passou por cima do rival no pulo: a sombra continua indo para a frente dele,
  e os golpes dela saem pelas costas do rival. A sombra não obedece à luz do cenário; aponta para quem ele caça.
- **Breu** (o recurso; é o comprimento da sombra, então o rival o mede no chão). Ganha: **+5** por acerto de lâmina
  leve, **+8** por pesado de lâmina, **+3** por chute, **+2** por golpe bloqueado, **+3** por acerto de combo fluido,
  **+10** por aparo (`onDefend`, `parry`). Volta sozinho a **6 por segundo** com ele no chão e livre, mas só **até 40**:
  acima disso, só com a lâmina curta (é o motivo de ele entrar). **Golpe pago não rende Breu.** Perde: 0,1 por ponto de
  dano levado, **10** ao ser derrubado, **20** se pisarem nela, **20** se for arrancado de dentro. **Sombra Cheia**
  (Breu ≥ 70 antes de pagar): golpe de sombra com +12% de dano (`modHit`); sombra longa bate mais e é mais fácil de pisar.
- **Golpe de sombra.** Sai **do ponto**, não do corpo: um projétil parado e curto (`PROJ.kgeFang`, `kgeHands`:
  `worldOut: true`, `noClash`, `noReflect`, vida 6, padrão do `nvoDrop`). O ponto **trava 4 quadros antes** do acerto e
  ferve (`kgeBoil`); o corpo faz um selo de uma mão. Um corpo só age por vez: enquanto a sombra bate, ele não bate.
- **Mergulhar** (`SF`, 28 de Breu). Ele afunda nos pés e **corre por dentro da sombra** até `S` em 8 quadros (`F.x`
  escrito pelo script, `noPush`); sai no quadro 16 com um corte que sobe. Do 6 ao 15 ele é `dentro`, e a caixa de dano
  vem da **animação do golpe** (`src/moves/common.js:157-164`): as chaves desses quadros usam a pose `kgeFlat`
  (`hip: [0, −4]`, `hd` a −4: meio corpo abaixo da linha do chão), **uns 24 u de caixa**. A regra é só geometria:
  **passa por cima o que não desce abaixo de 24 u**. Medido no elenco: 55% dos acertos altos e médios de chão passam e
  45% pegam; rasteira e golpe de chão pegam; 7 dos 11 agarrões **não** pegam. Sem `inv`. Segurar o especial (`charge`
  do motor, com `min` maior que `max` para não dar bônus de carga) o deixa parado em `S` por até mais 30 quadros; o 0,5
  de Breu por quadro sai no `onTick`. Ao sair, `F.face` e `kgeDir` viram para o rival: se `S` estava além dele, **os
  dois trocaram de lugar**.
- **Arrancado.** Apanhar `dentro` (`onDefend`, resultado `hit`): −20 de Breu, sai do chão no lugar, `kgeSt 'junta'`.
  **Sumir** (`SD`, 14) é o mesmo `dentro` sem viagem: do 5 ao 24, no lugar, e sobe no 26 com um corte vertical.
- **Cair na Sombra** (`JSD`, 24): no ar, o corpo desaba no próprio ponto. Quadro 7: o script escreve `F.x = S`,
  `F.y = −2`, `F.vy = 1200`; ele pousa **nesse mesmo quadro** e o `onLand` solta o corte (`PROJ.kgeRiseCut`).
  `landLag` 14. Não há `dentro` aqui: ele entra e sai no mesmo quadro.
- **Pregar** (`SB` no chão, `JS` no ar; 12 de Breu; `F.kgeNailCd` 90 para os dois, sem `cd` no golpe). A kunai vai
  **do corpo ao ponto**, acerta quem estiver no caminho e **prega a sombra** ali por **45 quadros**. É **de um uso**:
  o primeiro golpe de sombra ou Mergulho gasta o prego. Solta a **320 u** dele (o teto da própria conta). Pregada, a
  sombra é uma **mancha solta** no ponto, sem linha até os pés. Um prego por vez: é o único objeto dele no palco.
- **Pisada** (a resposta do rival). Se o rival **pousa** (`land` vindo de `air`, `airdash` ou de `attack` com golpe
  aéreo; nunca de golpe levado) na zona da sombra (no chão: dos pés até `S`, ±20; solta ou pregada: `S` ±45), ela fica
  **pisada**: −20 de Breu, prego desfeito e 50 quadros `SEM BREU`. O estado anterior vem de `F.kgeOSt`/`F.kgeOMv` e a
  posição de `O.hist`, para os dois slots verem o mesmo quadro. Não vale com ele `dentro`. A defesa dele é o `SU`.
- **Sem Breu** (Breu menor que o custo, `pisada` ou `kgeNailCd`): nenhum comando morre. Cada golpe pago tem um **id
  extra** com animação e caixas próprias (`DSN`, `DSF`, `DSD`, `DSB`, `DHD`, `DJS`, `DJD`), trocado no quadro 1 pelo
  `script` com `startMove` (padrão de `src/moves/nevoa-extra.js:42`); é o único `startMove` em script do kit.
- **Rede (`afterState`)**: `dentro` fora de `SF`/`SD` vira `'junta'`; cinemática, KO e fim de round zeram prego e pisada.
- **Ganchos.** `onTick` (conta, volta do Breu, relógios, pisada, dano levado; o `F.mf` ali é o do quadro anterior,
  então custo e trava ficam no `script` e no `afterState`), `canStart` (recusa tudo em `dentro`, fora a saída), `modHit`
  (Sombra Cheia), `onContact`, `onDefend` (aparo, arrancado), `afterState`, `aiHook`. Sem `absorbHit` e sem `onTaut`.
- **HUD.** `look.hudDraw`: uma **faixa de chão** com os dois olhos jade andando nela (a posição é o Breu; sem
  bonequinho e sem régua deitada); o olho vira prego ou pegada. `look.hudLabel`: `BREU n`, `SOLTA n` (distância),
  `PREGADA`, `DENTRO`, `PISADA`, `SEM BREU`. **Espelho:** cada um com a sua; um pisa na do outro pela mesma regra.

| comando | golpe | `desc` (texto do jogo) | números |
|---|---|---|---|
| especial | **Lâmina do Chão** | Um selo de uma mão e a sombra corta de onde está. | s 12 (trava no 8), r 20. `kgeFang` em `S`: caixa 70 × 150 do chão, 46, médio, `kb [60, −520]`. Custo 14. Sem Breu, `DSN` **Kunai Solta**: uma kunai reta, 22 |
| → + especial | **Mergulho** | Afunda nos pés e sai onde a sombra está. Segure para sair depois. | `dentro` 6–15 (+30 segurando), corte de saída no 18: 50, lança `[40, −900]`, r 20. Custo 28 + 0,5/quadro. Sem Breu, `DSF` **Passo Rasteiro**: desliza 140 agachado (caixa de agachado), 34 |
| ↓ + especial | **Sumir no Breu** | Some no lugar; o que vinha por cima passa. | `dentro` 5–24 (`kgeFlat` na `anim`), corte vertical no 26: 46, lança, r 22. Custo 14. Sem Breu, `DSD`: agacha e corta, 30 |
| ↑ + especial | **Subida sem Sombra** | Sobe com a lâmina invertida e larga a sombra lá na frente. | s 4, `inv` 1–6, 30 + 36, sobe 1050 u/s; livre no ar a partir do quadro 22 (dá `JS` ou `JSD` na descida). Sem custo |
| ← + especial | **Pregar a Sombra** | Crava a kunai na cabeça da própria sombra; o próximo golpe dela sai dali. | s 9, r 16. `PROJ.kgePin` rente ao chão, 1600 u/s, 20, baixo; prega 45 quadros, um uso. Custo 12. Sem Breu ou em recarga, `DSB`: a kunai rasteira sem prego |
| ↓ + pesado | **Tombo no Breu** | Duas mãos saem do chão e tiram os pés do rival. | s 16 (trava no 11), r 24. `kgeHands` em `S`: 38, baixo, `kd` no ponto (não puxa). Custo 18. Sem Breu, `DHD` **Rasteira Funda**: perna, 30, `kd` |
| ← + pesado | **Por Dentro da Guarda** | Um passo que atravessa e o corte vem das costas. | s 13, `noPush` 6–12 (150 u), 50, médio, r 22. Sem custo, sem `inv` |
| no ar: especial | **Kunai a Pique** | Atira a kunai na própria sombra e a prega no chão. | linha reta do corpo a `S`, 1800 u/s, 26, alto; prega 45, um uso. Custo 12. Sem Breu, `DJS`: kunai a 45°, 22 |
| no ar: ↓ + especial | **Cair na Sombra** | Desaba dentro dela e sai cortando. | quadro 7 em `S`; `kgeRiseCut` 44, médio; `landLag` 14. Custo 24. Sem Breu, `DJD`: mergulho comum a 60°, 30 |
| supremo | **Noite Fechada** | A sombra dele cobre o chão inteiro. | `CINE.kgeNoite`, abaixo |

**Golpes de corpo** (dano · s/a/r · altura A/M/B · alcance; no ar o `r` é o pouso). Todo corte tem `kgeBlade: true`.

| id | nome | números | id | nome | números |
|---|---|---|---|---|---|
| `L1` | Fio Curto | 24 · 4/2/9 · A · 96 | `L2` | Revés no Pulso | 26 · 5/3/10 · M · 104 |
| `H` | Lâmina por Baixo | 62 · 9/4/20 · M · 112 (carga: 86, `gbreak`) | `HF` | Passo Mudo | 56 · 10/4/19 · M, avança 220, `wb` |
| `HU` | Coice para o Teto | 50 · 7/5/20 · M, lança `[50, −1100]`, `jc` | `K` | Sola Surda | 30 · 6/3/12 · M · 110 |
| `KD` | Rasteira Rente | 36 · 7/6/16 · B, `kd` | `LF` | Estocada de Três Dedos | 30 · 6/3/12 · M · 130 |
| `LU` | Fio no Queixo | 28 · 5/3/14 · A, lança curto | `LD` | Corte de Tendão | 24 · 5/3/11 · B |
| `LB` | Cotovelo de Costas | 28 · 6/3/13 · M (atrás) | `KF` | Joelho Corrido | 36 · 8/4/15 · M |
| `KU` | Tesoura | 34 · 7/4/17 · A, lança | `KB` | Coice Cego | 38 · 8/3/16 · M (atrás) |
| `JL` | Fio no Ar | 26 · 4/3/4 · A | `JK` | Sola Voadora | 34 · 5/5/5 · M |
| `JH` | Queda Calada | 50 · 8/10/8 · A, 50° para baixo, `gb` | `JLD` | Risco no Chão | 28 · 4/4/4 · A |
| `JHD` | Cravo de Aço | 46 · 8/12/12 · A, reto para baixo | `JKD` | Pisa-Sombra | 38 · 5/12/6 · A |
| `LF2` | Segundo Dedo | 30 · 5/3/12 · M | `LD2` | Outro Tendão | 26 · 5/3/12 · B |
| `LU2` | Fio que Segue | 32 · 5/4/16 · A, persegue no ar | `LB2` | Volta do Cotovelo | 30 · 6/3/14 · M |
| `K2` | Sola Dobrada | 32 · 5/3/13 · M | `KF2` | Joelho no Peito | 38 · 7/4/16 · M |
| `KD2` | Rasteira de Volta | 36 · 6/5/16 · B, `kd` | `KU2` | Tesoura Alta | 36 · 6/4/18 · A |
| `KB2` | Calcanhar Cego | 40 · 7/4/17 · M | | | |

**Dez combos fluidos** (`fx/ninja-combo.js`; `multi`, `cancel: ['X']`; dão +3 de Breu por acerto e **não gastam nem usam
o estado**: a sombra aqui é cena, desenhada pelo efeito, e o `kgeSt` não muda).

| id | nome | coreografia |
|---|---|---|
| `LC` | Dois Cortes, Um Homem | Três cortes curtos. A sombra no chão faz cada um **um tempo antes** dele, e o rival encolhe para o lado errado; no quarto, corpo e sombra cortam juntos e a marca fica em X (último `big: 2`) |
| `LCF` | Atravessar | Corre por dentro do rival cortando (`noPush`); a sombra fica do lado de cá por 6 quadros, como quem perdeu o dono, e depois corre por baixo do rival para alcançá-lo: a passagem dela é a rasteira (`kd`) |
| `LCD` | Mão no Tornozelo | Dois cortes de tendão; da sombra sai uma mão plana que segura o tornozelo do rival (reação `kgePreso`, ele olha para baixo, 10 quadros) e a lâmina passa atrás do joelho: o rival ajoelha |
| `LCU` | Degrau | Fio que lança; ele pula, a sombra escorrega até embaixo do rival, ele **desaba nela** e sai do chão já subindo com o corte que encontra o rival na queda; no alto, crava para baixo (`gb`) |
| `LCB` | Vulto em Pé | Cotovelo de costas; ele afunda e, onde estava, a sombra **se levanta chapada**, da altura dele, por 8 quadros (o rival bate no vulto, que se desmancha); ele sai atrás e corta a nuca |
| `KC` | Passos sem Som | Quatro chutes com o som cortado (só o último se ouve). A sombra dá cada chute **um tempo depois**, rente ao chão: no quarto, o pé dele pega alto e o dela pega baixo no mesmo quadro |
| `KCF` | Rasante | Joelho corrido; ele deita dentro da sombra e passa **por baixo das pernas** do rival; sai atrás com um coice que o manda de volta para onde ele veio (`wb`) |
| `KCD` | Poço | Rasteira; a sombra se abre em círculo sob o rival e ele afunda até os joelhos (reação `kgeAfunda`, 12 quadros); calcanhar de cima na cabeça e o poço o cospe (`kd`) |
| `KCU` | Estacas | Tesoura que lança; ele **não sobe**: espera embaixo, agachado, e a sombra ergue três lâminas planas, uma de cada vez, que seguram o rival no ar (3 × 8); ele sobe por último num mortal e manda embora (`kb` diagonal) |
| `KCB` | Parede de Gente | Coice cego; ele usa o peito do rival como parede (salto triangular), pousa em cima da própria sombra lá longe, que o devolve como trampolim, e volta com os dois pés; o cachecol risca o arco inteiro |

**Supremo: Noite Fechada** (`CINE.kgeNoite`, 290 quadros, eventos `kgeX*`, `Supreme.extra.kgeNoite`). Abertura `X`
(s 14, estocada da lâmina invertida, `cine`, 20, até 120 do corpo) **mais** um projétil `kgeXFang` em `S` (±40, mesmo
`cine`, vale por `combat.js:285`): o supremo pode começar de onde a sombra está (teste: cena iniciada a 500 u do corpo).
0 (`kgeXSelo`): selo de duas mãos; o breu sai dos pés dele e cobre o piso de parede a parede, `Kairos.grade` com `sat`
0,25 e luz baixa; o jade é a única cor. 24 (`kgeXAfunda`): o rival afunda até a cintura (40) e ele afunda inteiro, o
cachecol por último; no chão abrem oito pares de olhos. 60 a 150 (`kgeXCorte`, seis, um a cada 15): lâminas planas
sobem de seis pontos, 15 cada (90); a cada corte um par de olhos fecha. 150 (`kgeXSilencio`): som cortado, câmera
parada; o último par de olhos está na **sombra do próprio rival**. 200 (`kgeXSobe`): ele sobe dela, de costas para o
rival. 230 (`kgeXFio`): um corte só da lâmina curta, sem virar o rosto (120, `big: 2`, `wb`). 250 a 290: a luz volta e
a sombra do rival chega atrasada e cai em cima do dono. **Total 270** + `floor(Breu / 5)` (até 20) no último corte.
Depois: Breu 50, sem prego, `kgeSt 'junta'`.

**Movimento (perfil 4.5, `draw-ninja-motion.js`).** `weight: 0.6`, `snap: 1.9`, `antic: 0.25`, `over: 0.1`,
`follow: 0.45`, `lead: 'head'`, `arc: 0.55`, `squash: 0.15`, `hold: 0.6`. A ideia: **o corpo é o que menos se mexe do
elenco e a sombra é quem se mexe por ele.** Leve, seco, sem passar do ponto; fica na pose depois do golpe.
- `blend`: `'idle>walk': 5`, `'walk>idle': 8`, `'idle>run': 3`, `'attack>idle': 11`, `'*>hitstun': 1.5`, `'air>land': 2`.
- **Parado** (`ready`): baixo e dobrado, a kunai invertida no queixo, a mão de trás pousada na segunda kunai da faixa.
  Tudo dentro de `idle`: `breath { amp: 0.5, period: 4.6 }`, `shift { amp: 2, period: 9 }`. Quem vive é o cachecol e
  **a sombra, que respira mais fundo que ele** e pisca fora de fase (no rig, com `m45Seed`). **Alerta** (`idle.alert`:
  `dist: 250`, `lean: −5`, pose `kgeAlert`): desce um palmo e saca a segunda kunai até a metade; a sombra abre os olhos.
- **Gestos** (`idle.fidgets`): `fid.kgeGiro` (a kunai dá uma volta no dedo pela argola, 300–520), `fid.kgeSelo` (meio
  selo; a sombra ondula em resposta, 420–700), `fid.kgePano` (puxa o zukin sobre o nariz, 380–640). A sombra tem dois
  gestos só dela, no rig: vira a cabeça para o rival **antes** dele, e estica um dedo à frente e recolhe.
- **Andar** (`loco: { sway: 2, bob: 1.2, lean: 0.8, brake: 'kgeBrake' }`): passo de ladrão (*nukiashi*), joelho alto,
  a ponta do pé pousa antes do calcanhar, quadril plano. Para trás: o mesmo passo, sem virar o tronco.
- **Correr** (pose `run`, fica em espírito): tronco deitado a 52°, cabeça erguida, os dois braços para trás, cachecol
  reto atrás; a sombra corre **na frente** dele. **Freada** (`kgeBrake`): trava nas pontas dos dois pés, os braços
  ainda atrás, sem mão no piso; o contorno da sombra passa do ponto e volta (só a mola; o `S` não).
- **Subida** (`kgeRise`): esticado em flecha, braços colados. **Ápice** (`kgeApex`, `apexV: 280`): o corpo abre
  deitado, de barriga para baixo, a **cabeça virada para a sombra** lá no chão. **Queda** (`kgeFall`): pés juntos em
  ponta, braços atrás. **Pouso sem quique**: `air>land` 2 e `squash 0.15`; a `land` cai na ponta dos dois pés
  (`kgeLand`, mãos fora do piso) e fica 3 quadros imóvel; o cachecol chega depois e é ele que mostra o impacto.
- `react`: `pop 1.3`, `arms 0.9`, `guard 0.8`, `splat 0.7`. `moves`: `L1 { antic 0.1, snap 2.4, lead 'hand' }`,
  `L2 { antic 0.15, snap 2.2 }`, `H { antic 0.8, hold 0.8 }`, `HF { lead 'head', follow 0.9 }`, `HU { lead 'foot' }`,
  `SN { antic 0.6, hold 0.9 }`, `SF { lead 'head', follow 1 }`, `SD { weight 1.2, hold 0.9 }`, `SU { snap 2.2 }`.
- Ganchos do perfil: **nenhum `hooks.pre` troca pose** (a pose achatada é da `anim` do golpe; o perfil é só
  apresentação). `hooks.post`: no ar e fora dos ativos, a cabeça vira até 25° para `S`. `hooks.skel`: no `JSD` e no
  `JH`, estica o corpo no sentido da queda (teto de 14%). `hooks.react`: tranco no cachecol e no contorno da sombra.
- Poses: `kgeAlert`, `kgeSeal1`, `kgeSeal2`, `kgeFlat`, `kgeEmerge`, `kgeLand`, `kgeZanshin`; do rival, `kgePreso` e
  `kgeAfunda`. **Entrada**: palco vazio; a sombra chega sozinha, abre os olhos, e ele sobe dela de braços cruzados.
  **Vitória**: embainha nas costas e vai embora; a sombra fica olhando o rival caído e só então corre atrás dele.

**Efeitos (`src/fx/ninja.js`, `-combo.js`, `-cine.js`).** Saem a fumaça de tinta, o tronco e os clones. Entram:
`kgeBoil` (o ponto ferve 4 quadros antes), `kgeFang` e `kgeHands` (lâmina e mãos **chapadas de breu**, com fio jade, que
sobem do piso), `kgeRipple` (o chão ondula como líquido ao afundar e ao sair, com `Kairos.wave`), `kgeSeam` (a costura
no piso durante o Mergulho), `kgeNail` (kunai cravada e a mancha presa nela), `kgeStomp` (pegada clara), `kgeDry` (fiapo
que não pega). `FXP.hitTypes`: `kgeCut`, `kgeCutBig`, `kgeShade`. `Kairos.defineKind('kgeTira')`: tiras de breu.
**Teto de palco:** um prego; nada mais dele dura além de 6 quadros. Captura a 30% de `ninja` × `puppeteer` armados.

**Som (`sfx-ninja.js`).** A assinatura é **a falta de som**: passo, pulo e pouso dele não tocam nada. Lâmina seca e
curta; sombra grave e molhada (pano encharcado, um gole). `kgeFio`, `kgeReves`, `kgeSola`, `kgeSelo`, `kgeFerve`,
`kgeLamina`, `kgeMaos`, `kgeAfunda`, `kgeSai`, `kgePrega`, `kgeSolta`, `kgePisada`, `kgeVazio`, `kgeCai`, `kgePano`,
`kgeBreu` (contínuo, só com Breu ≥ 70), `kgeXSelo`, `kgeXAfunda`, `kgeXCorte`, `kgeXSilencio`, `kgeXFio`, `kgeXVolta`.

**IA** (`AI_PLUS.ninja` + `kgeAiHook`, modelo `koiAiHook`). `AI_DATA.ninja = { plan: 'rush', range: 100, keep: 140,
poke: ['L1', 'LF', 'K'], approach: ['HF', 'SF'], antiAir: ['SU', 'HU'], punish: [['L1', 'L2', 'HU'], ['H']] }`.
- Lê `d = |O.x − S|` todo quadro. Rival no chão, `d < 40`, Breu ≥ 14: `SN`; na guarda, `HD` (derruba) ou `SF` (troca).
- No ar, subindo, com `d < 50`: nível 6 ou mais usa `JS` (prega) e, no pouso, `SN` ou `SF`; abaixo disso, `JSD`.
- Golpe alto ou projétil chegando em até 14 quadros e Breu ≥ 14: `SD`. Rival pulando para cima da sombra: `SU`.
- Breu < 20: joga de corpo até 40. `PISADA`: recua. Supremo: rival no chão, a até 120 do corpo ou `d < 40`. Meta do B5:
  Breu gasto em mais da metade das partidas nos níveis 4 (`SN`, `SF`) e 8 (mais `JS` › `SF` e `SD`).

**Cuidados.**
- **Vizinhos que não pode imitar.** **Mestre das Marionetes** (o boneco é um segundo esqueleto, com corpo, que fica no
  palco e faz pinça; a sombra não tem caixa de dano, não bate enquanto o corpo bate, e o prego é de um uso e 45
  quadros). **Raposa** (o eco é posto, serve de isca e repete o golpe). **Mestre dos Portais** (nada de porta: só ele
  viaja, só até a própria sombra). **Mestre das Horas** (o Atrasado é onde ele **esteve**; a sombra é onde ele
  **está**, projetado). **Tiamara** (o Leviatã nada sozinho). **Névoa** (o Vapor é pilotado e atravessa golpes; o
  `dentro` é curto, de saída fixa, e apanha do que desce). **Ginga** (sem mão no chão). **Faísca** (inércia no chão;
  aqui é altura). **ShenHuan, Gelo e Vento** (nada de coluna: o que sobe é chapado e dura 6 quadros). **Carcereiro**
  (nada puxa). **Rōnin** (sem hachigane, sem laço). **Iara e Mestre do Traço** (ela não fica onde ele passou).
- Testes (`tests/ninja.test.mjs`, rival `tide`, `koi` ou `kane`): a conta (Breu 0, 50, 100; chão, ápice, teto, parede),
  trava do lado, custo e id `D*` de cada golpe pago, caixa de `kgeFlat` medida contra golpes reais dos três rivais (o
  que desce abaixo de 24 u pega), arrancado, troca de lugar, prego (45 quadros, 320 u, um uso), pisada (pulo e golpe
  aéreo, igual nos slots 0 e 1), volta só até 40, supremo iniciado a 500 u.
- **Para a integração:** mudam `scale`, `hr`, `hp` e `weight`, e `PROJ.kunai` some: 11 testes alheios citam `'ninja'`,
  `tests/motor3-hooks.test.mjs:104-121` usa `PROJ.kunai` e `src/ui/select.js:81` tem o ninja como rival da vitrine.
- **Tamanho previsto: ≈ 212 KB** (faixa 160 a 260): fighters 16 + 34 + 14 + 5, moves 92, fx 42, sons 7; desenho ≈ 53 KB.
- `Puppet` (`env.M === null`): Breu 50, sombra de 125 u. Equilíbrio: > 60%, `len` máximo 200 → 170; < 40%, pisada 20 → 12.

## O que muda em relação ao kit antigo

- Motor 4.0 → **4.5**, com perfil próprio. **Fica em espírito:** o tema e o `影`; a kunai invertida e os normais
  curtíssimos; a corrida deitada; os selos de mão; o jade; os três pulos e os dois dashes no ar; a vida baixa; o
  teleporte (agora o Mergulho, com destino à vista); a kunai arremessada (agora prega a sombra); a subida (`SU`).
- **Sai:** os clones (`shadowClone`), a Substituição com tronco e o revés dela (`SD2`), o terceiro leve (`L3`; o kit
  tinha 51 golpes), o teleporte para as costas sem aviso, a chuva de kunais, a placa de aço, o supremo Mil Sombras.
- **Nasce:** a Sombra Comprida, o zukin, o cachecol de 170 u, os dez combos, Noite Fechada. `nj*`, `NJ_*`, poses `n*`,
  `PROJ.kunai` e `CINE.thousandShadows` → `kge`.

## Notas da revisão

- Aceitos os dois bloqueios (prefixo `kge`; caixa do `dentro` na `anim`) e os ajustes: `dentro` como geometria medida,
  ids `D*`, Pisada com golpe aéreo, `kgeXFang` com `cine`, prego de um uso, HUD novo, sem órbita, sem mão no chão.
- **Mantido contra a crítica:** `kgeFlat` fora da `anim` do `JSD` (ele pousa no quadro em que chega e nunca fica
  `dentro`; a pose daria caixa baixa de graça a um golpe aéreo), e a caixa em 24 u, não 60 ("agarrão pega" saiu do
  texto; o castigo é a rasteira, o golpe de chão e os 45% que descem).

## Decisões para o usuário

1. **Pregar a Sombra entra, na forma de um uso?** 45 quadros, um golpe de sombra ou um Mergulho e acabou; é o único
   objeto dele no palco. **Recomendo: entra**: sem ele o lutador perde o jogo de preparo.
2. **O rival pode pisar na sombra?** Cair de pé nela custa 20 de Breu e 50 quadros sem sombra. Dá resposta clara a quem
   enfrenta o ninja, mas castiga todo pulo para cima dele. **Recomendo: sim**, com o número ajustado no equilíbrio.
3. **Rosto e roupa.** Trocar a faixa com placa de aço (hoje igual à do Rōnin) por zukin fechado e fazer do cachecol a
   peça principal; clones e tronco somem do jogo. **Recomendo: sim** (a placa pode voltar pequena, na atadura).
4. **"O mais rápido" deixa de ser a frase dele?** A Faísca já é "a mais rápida do elenco". O ninja continua rápido,
   mas passa a se definir pela altura (três pulos, dois dashes no ar, a sombra que se mira pulando). **Recomendo: sim**.
