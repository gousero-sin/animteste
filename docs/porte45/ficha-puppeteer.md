# puppeteer — Mestre das Marionetes

Porte para o motor 4.5 com revamp quase completo (`docs/Next-plan.md`, Frente B). Categoria **ARCANOS**, casa e
posição iguais às de hoje. Ficam o `id`, o nome, o tema e os **Dois Corpos** (boneco deixado no palco, pinça, troca
de lugar). Golpes, mecânica, corpo, movimento, efeitos, sons e supremo são novos.

- **short** `MARIONETE` · **glyph** `傀` · **prefixo** `mrn` / `MRN` (livre em `src`, `tools`, `tests` e
  `index.html`, conferido em 25/11/2026 e de novo pelo crítico) · **arma do rig** `puppet` · `engine: 4.5`.
- **desc** (`CHAR_DEFS`, sem a palavra "motor"): *'Dois corpos, um fio. Leve e pesado são do boneco; chute é do
  mestre. Solto no palco, o Lasca golpeia do lugar dele. Perto, o fio sobra e ele demora; longe, o fio afina e ele
  responde na hora e racha a guarda de quem ficou no meio. Quem acerta o boneco afinado corta o fio.'*
- **Conceito.** Um titereiro de teatro ambulante e o boneco **Lasca**: dois corpos tocados com uma mão só. O fio
  entre os dois é uma **corda de instrumento**: a distância a afina, e a nota diz **quão depressa o boneco obedece**.
- **Silhueta do mestre** (a 30%: **cartola + caixa quadrada nas costas + braço erguido com a cruzeta**). Alto e
  estreito (`rig.scale 1.0`, `lw 13`, `tw 15`, `hr 20`). Fica a cabeça já aprovada (cartola e máscara de porcelana
  com lágrima dourada); o corpo é novo: **fraque curto com duas caudas de andorinha** até a panturrilha (a cauda é
  dele; o Mestre das Horas muda a dele), colete listrado, luvas brancas e, nas costas, a **caixa-teatro**
  (palquinho de 46 × 58 u com cortina vermelha), de onde o Lasca sai na entrada.
- **Silhueta do boneco Lasca** (o oposto: **baixo, redondo, de chapéu pontudo**). Escala 0,56; cabeça de bola
  (`hr 14`), **gorro cônico vermelho com guizo**, tronco em pera, membros curtos com bolas nas juntas, tamancos.
- **Peças físicas** (`draw-puppeteer-rig.js`, `look.attach`):
  - **Fio mestre**: `PhysRope` de 16 nós da cruzeta (acima do ombro) até a **argola** de latão acima da cabeça do
    boneco; passa sempre **pelo alto, nunca encosta no chão** (`floor: −70`) e não treme. A afinação se lê em
    duas coisas: a **conta de latão** que corre no fio (junto à cruzeta em `T` 0, junto ao boneco em `T` 100) e a
    sobra, que aparece como **laçadas penduradas** no meio do fio (três, duas, uma, nenhuma).
  - **Cinco fios curtos** da argola à cabeça, mãos e joelhos: restrições de distância dentro do corpo do boneco.
  - **Caudas do fraque**: dois `strip` de `look.cloth` (2 × 7, len 78). **Cortina da caixa**: `strip` 2 × 3.
    **Fitas da máscara**: duas `PhysRope` de 6 nós. **Guizo**: `PhysRope` de 4 nós. **Sem `OrbitSwarm`**.
- **Paleta.** Fraque ameixa `#1d1030`, lapela e colete `#8d6cff`, ouro `#e6c15a`, luva `#f3eef8`, porcelana
  `#f6f1ee`, caixa `#6b4423`, cortina `#b3261e`; boneco: madeira `#d2a877`, junta `#8c5a33`, gorro `#c8402f`. Fio:
  miolo dourado `rgb(255,222,130)` sobre **contorno de tinta `#1a0f24` de 3 px** (capturar em fundo claro e
  escuro, a 100% e a 30%). `accent: '#b48cff'`. **Stats**: `hp 900`, `walkF 250`, `walkB 230`, `run 590`, `jumpV
  1300`, `jump2V 1040`, `gravity 3200`, `fallMax 1500`, `maxJumps 2`, `airDashes 1`, `weight 0.9`.
- **Tamanho.** Kit de hoje: 174 KB. Previsão: 235 KB (desenho 46, aparelho 24, movimento 16, `fighters` 20,
  `moves` 82, `fx` 38, sons 9). Meta: até 250 KB. Se estourar, saem nesta ordem: os três gestos do boneco, as
  variações de "na mão" por estado do mestre (pedalar, pipa), e a versão remota dos seis golpes de etapa 2.

## Mecânica: Fio Afinado (estado em `src/moves/puppeteer.js`)

Determinística, simétrica nos slots 0 e 1, zera a cada round. **A afinação é a distância entre os dois corpos e
decide a pressa do boneco**: de fio sobrando ele chega atrasado; de fio afinado, antes do que o rival espera.

- **Onde está o boneco**: **na mão** (não há entidade; pende da cruzeta e bate pela junta `puppet`), **no palco**
  (entidade `PROJ.mrnDoll`: `life: 1e9`, `noClash`, `noReflect`, `active() → false`; campos `x`, `y`, `face`,
  `mode`, `atk`, `fl`, `stun`, `struckAt`) ou **caído** (`mode: 'heap'`, fio cortado). Nunca há dois.
- **Botões.** Golpes com `mrnDoll: true` (leves, pesados, `SN`, `SU`, `JS`; 20 ao todo): na mão, saem da pose do
  mestre. **No palco, quem bate é o boneco, do lugar dele.** O `onStart` mascara os acertos de pose (`F.hitMask`) e
  **agenda** o golpe na entidade (`P.atk = { id, f0, lag }`). Quem aplica é o `step` de `PROJ.mrnDoll`, no
  `projStep`, depois do passo dos dois lutadores (nenhum slot leva vantagem no espelho): testa a caixa do boneco,
  calcula `T` e Pinça ali e chama `applyContact` com o mestre de atacante e **`h.dir = sgn(O.x − P.x)`** (o empurrão
  sai para longe do **boneco**). O agendamento só é cancelado no `onTick` seguinte do dono. O mestre fica **regendo
  no lugar** pelos mesmos `s/a/r`: é o corpo vulnerável. Chutes (`K*`) são sempre do corpo dele.
- **Afinação** `T` de 0 a 100, **calculada, nunca guardada**: `T = clamp((d + F.mrnWind − 180) / 280, 0, 1) · 100`,
  `d` = distância entre os pés dos dois corpos, `F.mrnWind` = fio enrolado na cruzeta (0, 90 ou 180; ver `HD`).
  Notas: **Surdo** (`T < 25`), **Afinado** (25 a 59), **Agudo** (≥ 60), **No Limite** (100).
  - **Pressa** (o `lag` do agendamento, lido no `onStart`): Surdo **+4 quadros** e dano ×0,85; Afinado, o golpe
    como está na tabela; Agudo **−3 quadros** (preparo mínimo de 3) e `stun` +2.
  - **Fim do fio**: `d` nunca passa de `460 − mrnWind`. É resolvido no **`step` da entidade** (depois do movimento,
    do empurrão de corpos e do `chainTether`; no `onTick` chegaria um quadro atrasado): se o mestre se afastou
    além, o boneco é **arrastado** (`mode: 'drag'`, sem agir até 8 quadros depois de parar) e o mestre recebe
    `moveK 0,6`. Todo deslocamento do boneco passa por `clamp` no palco (a entidade morre fora de `ARENA.half + 40`).
  - **Pinça**: o rival está entre os dois corpos (`sgn(P.x − O.x) === −sgn(F.x − O.x)`).
- **Descarga** (`modHit`). Golpe remoto com `mrnHeavy` (pesados e especiais do boneco) em Agudo: dano ×1,2 e
  `stun` +4; em Pinça, **racha a guarda**: `g` ×3, e No Limite `gbreak: true`. **Nada do boneco é imbloqueável.**
  Todo contato de Descarga (acerto ou bloqueio, `onContact`) **gasta** a afinação.
- **Fio Solto** (o custo): depois de uma Descarga, do Estilingue ou do Recolher, `F.mrnLoose = 60 + round(T · 0,6)`
  quadros (60 a 120) e `F.mrnWind = 0`. Enquanto dura, `T` vale 0: o boneco volta a demorar. Sem duas seguidas.
- **Fio Cortado** (o risco, que mora **no boneco**, não no mestre). O boneco tem caixa de dano: o `step` da
  entidade lê `moveOf(O).hits`, `h.boxes[O.mf − h.f]` e `worldBox` (padrão do eco, `hood.js:271-283`), uma vez por
  golpe (`P.struckAt = O.mvAt`). Não consome o `hitMask` do rival (o mesmo golpe pode pegar boneco e mestre), não
  vê acerto de roteiro nem projétil, e no espelho um boneco nunca acerta o outro.
  - Acertado com `T < 60`: é empurrado 120 u e fica 30 quadros sem agir (`P.stun`).
  - Acertado em **Agudo**, ou depois de **45 quadros seguidos No Limite**: o fio corta. `F.mrnCut = 1`, o boneco
    desaba e o `canStart` recusa todo golpe com `mrnDoll`, a Troca, o Recolher e o supremo; sobram chutes, defesa e
    o `SD`, que vira **Reatar**. Volta: passar a menos de 70 u do boneco caído, o Reatar, ou sozinho aos 420 quadros.
  - O mestre apanhar **não** corta: o boneco só murcha (`sag`) por 30 quadros. O risco dele é outro: **aparar** um
    golpe do boneco atordoa o **mestre** por 34 quadros, de longe, e o contragolpe automático leva o rival às
    costas dele (`combat.js:104-109`, `238`). É o preço de reger; vai no teste.
- **Sem prender ninguém.** Nenhum golpe usa `bind`, `bindLen` nem `onTaut`: prender é do Carcereiro. Preso no
  grilhão dele (`F.boundT > 0`; o motor guarda a prisão em quem está preso), o Mestre tem o destino da Troca, do
  Estilingue, da Travessia e do salto do `SD` cortado em `boundLen`. Teste cruzado com `infernal` na fase 2.
- **HUD.** `look.hudDraw` recebe o retângulo do medidor de especial e desenha 14 u abaixo dele: **só a barriga do
  fio entre dois pontos** (funda no Surdo, rasa no Agudo), com a conta de latão correndo nela e entalhes em 25 e
  60. `look.hudLabel`: `NA MÃO`, `SURDO 12`, `AFINADO 42`, `AGUDO 78`, `PINÇA!`, `FIO SOLTO`, `FIO CORTADO`.
- **Ganchos.** `onStart` (agenda), `onTick` (cancela agendamento velho, `mrnLoose`, reatar sozinho, apanhar o
  boneco caído), `canStart`, `modHit` (Descarga; guarda `F.mrnXBonus` na abertura do supremo), `onContact`
  (gasta), `onDefend` (`sag`; com `hit.cine`, zera o agendamento, porque o `afterState` não roda na cena),
  `afterState` (KO e fim de round), `aiHook`. Sem `absorbHit`, sem `onTaut`.

## Viabilidade: o boneco como segundo esqueleto no 4.5

**É viável como o motor está, sem editar `src/v4/` nem `src/engine/`** (conferido em `critica-arcanos.md`). Na
simulação o boneco é só `PROJ.mrnDoll`. No desenho, `look.attach(view)` cria `MrnDollView`: rig próprio
(`makeRig({ scale: 0.56 · s, lw: 8, tw: 9, hr: 14 })`), corpo `MrnDollBody` (estende `KairosBody`, com guarda
`typeof` e um **`F` de mentira completo**, porque o `step` dele lê `F.st`), `PoseMixer`, `SquashSpring` e
`VecSpring`. O `defineMotion` e as camadas do 4.5 são do lutador e **não servem ao boneco**: o perfil dele é o
objeto `MRN_DOLL_MOTION`, lido por `mrnDollStep` sobre 24 poses (`poseFromObject`, `blendPose`, `Ease`). Condições:
a vista só se liga à entidade por evento de efeito (`pinF`, como hoje), nunca procurando em `G.M.projectiles` sem
conferir `G.M.fighters[slot] === F`; nenhuma classe de `src/v4/` em arquivo de simulação; no `Puppet` o boneco
pende da mão. O dono testa que a junta do boneco que bate fica a até 14 u do centro da caixa nos quadros de acerto.

## Golpes

| comando | golpe | `desc` (texto do jogo) | números |
|---|---|---|---|
| especial | **Boneco Lançado** (`SN`) | Arremessa o Lasca; onde o voo acaba, ele fica de pé. No palco, ele salta de cabeça. | Na mão: s 11, voo de 12 quadros a 1300 u/s (≈ 310 u), 34, `stun` 22; acertando, quica 50 u para trás e fica. No palco, **Cabeçada**: salta 160 u para o rival, 30, `mrnHeavy` (é como o boneco muda de lugar) |
| → + especial | **Troca de Lugar** (`SF`) | Os dois corpos trocam de lugar pelo fio. Em Agudo vira Estilingue: os dois se cruzam batendo. | Surdo ou Afinado: troca em 6 quadros, `inv` do 4 ao 10, sem acerto, `cd` 50. Agudo, **Estilingue**: o mestre atravessa a 1500 u/s (40, `wb`) e o boneco vem no sentido contrário (30); gasta. Na mão: joga o boneco 84 u atrás do rival (s 14) e troca |
| ↓ + especial | **Soltar o Boneco** (`SD`) | Deixa o Lasca no chão e recua. No palco, dedilha o fio. Cortado, reata. | Na mão: boneco a 30 u, salto atrás de 200 (`inv` 2 a 10), empurrão do boneco 20; termina em `T` 18. No palco, **Dedilhar**: uma nota corre o fio pelo alto (900 u/s no Surdo, 1600 no Agudo) e, ao chegar, o boneco roda os braços (28, médio, acerta dos dois lados); não gasta. Cortado, **Reatar**: s 30 exposto, o boneco se levanta onde está |
| ↑ + especial | **Volta por Cima** (`SU`) | Gira o boneco por cima da cabeça. No palco, alça o boneco para o alto. | Na mão: arco da frente às costas, `inv` 1 a 5, 22 + 20 + 30. No palco, **Alçar**: o boneco sobe 280 (44, lança, `mrnHeavy`), pende 20 quadros e cai de tamancos (24) |
| ← + especial | **Recolher** (`SB`) | Puxa o Lasca de volta rente ao chão; ele empurra na frente quem estiver no caminho. | No palco: o boneco vem a 1100 u/s; 24 + `T · 0,2` (até 44); o `h.onHit` dá ao rival a velocidade do boneco por 8 quadros (sem `pullTo`, que mede até o mestre); gasta. Na mão, **Fisgada**: o fio sai 260 u, 22, e puxa (`pullTo: 100`) |
| ↓ + pesado | **Afinar o Fio** (`HD`) | Enrola uma volta de fio na cruzeta: a nota sobe, o fio encurta. | s 12, total 28, `cd` 40. `mrnWind` +90 (até 180); a ponta da cruzeta bate de perto no 12 (30, médio). O enrolado vale também na mão (o boneco já sai afinado) |
| ← + pesado | **Chicote de Fio** (`HB`) | Estala o fio à frente. Com o rival no meio, o estalo chama o boneco às costas dele. | s 16; fio a 200 u, 28, médio. Em Pinça, **Chamada**: o boneco salta até 50 u atrás do rival e bate (26, `stun` 20, `mrnHeavy`). Não prende |
| no ar: especial | **Boneco Cadente** (`JS`) | Do alto, joga o Lasca em diagonal; ele fica onde cair. | Na mão: 45° para baixo, 30. No palco, **Travessia**: o mestre desliza pelo fio até o boneco (900 u/s), dois pés, 34 |
| no ar: ↓ + especial | **Gangorra** (`JSD`) | Ele desce, o boneco sobe. | No palco: o mestre cai reto a 1300 u/s (pisão 28) e o boneco sobe à altura de onde ele estava (30, lança). Na mão: o pisão com o boneco embaixo dele (32) |
| supremo | **O Títere** (`X`) | Os fios trocam de dono: quem dança agora é o rival. | `CINE.mrnTitere`, abaixo |

**Golpes de corpo** (dano · s/a/r · altura A/M/B; no ar o `r` é o pouso). **B** = do boneco (`mrnDoll`), **M** = do
mestre; ★ = `mrnHeavy`.

| id | nome | números | id | nome | números |
|---|---|---|---|---|---|
| `L1` | Toc (B) | 26 · 5/3/11 · M | `L2` | Toc-Toc (B) | 30 · 6/3/12 · M |
| `H` | Tamancada (B★) | 72 · 14/4/22 · A, carrega (`gbreak` cheio) | `HF` | Cabeça de Pau (B★) | 64 · 12/5/22 · M, avança 150 |
| `HU` | Pulo do Guizo (B★) | 56 · 9/5/22 · M, lança | `K` | Ponta de Sapato (M) | 34 · 7/3/13 · M |
| `KD` | Verniz no Chão (M) | 36 · 9/4/18 · B, `kd` | `LF` | Passo do Boneco (B) | 28 · 8/3/14 · M; no palco anda 70 u para o rival |
| `LU` | Braços ao Alto (B) | 30 · 7/4/16 · A, lança curto | `LD` | Tamanco no Pé (B) | 24 · 6/3/12 · B |
| `LB` | Passo Atrás (B) | 28 · 8/3/16 · M; no palco recua 70 u e leva o rival junto (`h.onHit`) | `KF` | Chute de Fraque (M) | 44 · 11/4/18 · M, avança 90 |
| `KU` | Joelho de Salão (M) | 40 · 8/4/18 · A, lança | `KB` | Calcanhar de Cauda (M) | 46 · 11/3/20 · M, atrás |
| `JL` | Boneco no Balanço (B) | 28 · 6/3/— · A | `JK` | Tesoura de Fraque (M) | 32 · 7/4/— · M |
| `JH` | Martelo de Pano (B★) | 52 · 10/4/— · A | `JLD` | Prumo (B) | 30 · 7/3/— · A, o boneco desce a pique |
| `JHD` | Âncora (B★) | 50 · 12/4/— · A, quica | `JKD` | Salto de Verniz (M) | 38 · 9/4/— · A |
| `LF2` | Passo Dobrado (B) | 30 · 6/3/14 · M | `LD2` | Outro Tamanco (B) | 26 · 5/3/12 · B |
| `LU2` | Sobe no Fio (B) | 34 · 6/3/18 · A, persegue no ar | `LB2` | Abraço de Pau (B) | 32 · 7/3/16 · M, traz o rival 70 u (`h.onHit`) |
| `K2` | Ponta e Calcanhar (M) | 36 · 6/3/14 · M | `KF2` | Passo de Valsa (M) | 42 · 8/3/16 · M |
| `KD2` | Verniz Rasteiro (M) | 38 · 7/3/16 · B, `kd` | `KU2` | Salão Alto (M) | 40 · 7/3/18 · A |
| `KB2` | Volta de Cauda (M) | 44 · 8/3/18 · M | | | |

**Dez combos fluidos** (`multi`, `cancel: ['X']`; peças em `fx/puppeteer-combo.js`). O roteiro leva o boneco aonde a
cena pede; durante o combo o fio não corta e nada gasta. "Fica" diz onde o boneco termina: é assim que um combo
arma a próxima pinça.

| id | nome | coreografia · dano | fica |
|---|---|---|---|
| `LC` | Três Pancadas | As três pancadas que abrem um espetáculo: o Lasca bate três vezes com o **bastão de contrarregra** na testa do rival (toc, toc, toc, cada uma mais lenta); no silêncio, a cortina da caixa-teatro abre sozinha e o boneco fecha com os dois tamancos no peito (`big: 2`) · 124 | mão |
| `LCF` | Cortejo de Madeira | O boneco **marcha no chão** à frente do mestre, joelho alto a cada passo puxado pelo fio, e cada passo é um joelho na canela, no quadril, na barriga; o mestre anda atrás regendo, sem tocar no rival; no quarto passo o boneco salta e dá os dois pés (`wb`) · 140 | palco, 200 u à frente |
| `LCD` | Cama de Gato | Dois tamancos no tornozelo; o Lasca corre duas voltas em torno das pernas do rival; o mestre abre as mãos e a **figura de cama de gato** aparece entre os dedos dele e, igual, nos tornozelos do rival; fecha as mãos, as pernas se juntam e o rival senta (`kd`). Cena do combo: não deixa nada no rival · 132 | mão |
| `LCU` | Roldana | Braços ao alto lançam; o fio passa por uma **roldana** que surge no alto da tela: o mestre puxa para baixo do lado dele e o boneco sobe abraçado ao rival; solta, os dois despencam e o boneco pousa de pé em cima (`gb`) · 146 | palco, sob o rival |
| `LCB` | Troca de Palco | O boneco é jogado por trás do rival e empurra; o mestre gira a cruzeta e os dois corpos trocam de lado com o rival no meio (troca por roteiro); o último tamanco o devolve ao mestre · 150 | palco, **em Pinça** |
| `KC` | Sapateado | Quatro chutes do mestre em compasso de sapateado e, em cada contratempo, o boneco repete o chute na canela do outro lado (um-e-dois-e); no fim os dois chutam juntos, ele alto e o boneco baixo · 152 | onde estava |
| `KCF` | Bola ao Pé | Dois chutes avançando; o Lasca se encolhe em **bola** e o mestre o chuta de voleio: bate no rival, volta pelo fio, e o segundo voleio sai mais forte (`wb`) · 158 | palco, onde cair |
| `KCD` | Corda Bamba | O chute baixo derruba; o mestre pisa a ponta do fio e ele vira **corda de circo** a um palmo do chão, só durante a cena: o rival quica nela, o boneco vem andando sobre o fio de braços abertos e o derruba com um chute; o calcanhar do mestre fecha (`kd`) · 144 | palco |
| `KCU` | Trapézio de Cruzeta | Joelho que lança; o mestre joga a cruzeta para o alto, ela engata no ar como **barra de trapézio** e ele balança pendurado por uma mão: chute na ida, chute na volta, e o boneco, pendurado no pé dele, dá o terceiro · 148 | mão |
| `KCB` | Reverência | Calcanhar de costas; ele se curva fundo e tira a cartola: a aba pega o queixo; de dentro da **cartola** o Lasca salta de cabeça (`big: 2`) e volta para dentro antes de ela ser recolocada · 142 | mão |

**Supremo: O Títere** (`CINE.mrnTitere`, 300 quadros, eventos `mrnX*`, `Supreme.extra.mrnTitere`). Abertura `X`
(o fio é lançado reto, 320 de alcance, `cine`, 20); precisa de fio inteiro. O motor apaga o boneco do palco no
quadro 0 da cena (`cine.js:39`): a cena o desenha por conta própria e o bônus é guardado antes, no `modHit` do
acerto de abertura (`F.mrnXBonus = floor(T / 5)`, até 20), e pago no `step` da cena. 20 (`mrnXPano`): a cortina
vermelha fecha a tela e reabre num **proscênio** de madeira, em cor cheia, com um foco no rival. 50 (`mrnXAta`):
os cinco fios largam o Lasca e atam cabeça, pulsos e joelhos do rival, erguido um palmo (reação `mrnStrung` em
`GENERIC_ANIMS`). 80 a 170 (`mrnXDanca`, cinco): o mestre move a cruzeta e o rival obedece: reverência forçada
(16), pirueta (16), soco na própria cara (18), espacate (20), marcha contra a coluna do proscênio (24), **94**. 180
(`mrnXLasca`): o boneco sobe no ombro do mestre, recebe uma **cruzeta pequena** e dá dois puxões: o rival bate no
chão de um lado (28) e do outro (28). 240 (`mrnXTesoura`): os fios são cortados um a um; 262: o rival desaba como
madeira (**100**, `gb`, `big: 2`). **Total 270** mais o bônus. Depois: boneco na mão, `mrnWind` e `mrnLoose` 0.

## Movimento

**Mestre (perfil 4.5, `draw-puppeteer-motion.js`).** `weight: 0.8`, `snap: 1.5`, `antic: 0.6`, `over: 0.3`,
`follow: 0.7`, `lead: 'hand'` (a cruzeta manda, o corpo vem depois), `arc: 0.8`, `squash: 0.2`, `hold: 0.6`.
- **Parado** (`mrnReady`): ereto, calcanhares quase juntos, cruzeta acima do ombro, mão de trás aberta.
  `idle.breath { amp: 0.9, period: 3.8 }`, `shift { 3, 9 }`: mal se mexe, para o boneco não balançar. Com o boneco
  no palco, o `hooks.pre` troca a postura: `mrnRege` (**o braço da cruzeta aponta sempre para o boneco**, mesmo
  atrás dele; a cabeça continua no rival) e, em Agudo, `mrnPuxa` (tronco para trás, as duas mãos na cruz, queixo
  erguido de quem escuta a nota). Cortado: `mrnOrfao`. **Alerta** (`idle.alert { dist: 240, pose: 'mrnAlert' }`,
  só com o rival atacando perto): recolhe a cruzeta ao peito e ergue o boneco à frente da máscara.
- **Andar**: passo cruzado de palco, quadril plano (`loco { bob: 1, sway: 3, lean: 0.5 }`): anda como quem leva um
  copo cheio. **Correr** (não há chave `run`: `runPose` mais o `hooks.pre`): passadas longas, tronco a 18°, cruzeta
  erguida atrás. **Freada** (`loco.brake: 'mrnBrake'`): calcanhares juntos, meia reverência, mão na aba da cartola.
- **Ar**: `mrnRise` (joelhos juntos, cruzeta para cima, caudas para baixo), `mrnApex` (sentado no ar de pernas
  cruzadas, mão na cartola), `mrnFall` (caudas para cima; a cartola sobe 6 u e a mão a segura), `apexV: 250`. Pouso
  em dois tempos: ele, e 4 quadros depois o "clac" do boneco.
- `blend`: `'idle>walk': 9`, `'attack>idle': 13`, `'*>hitstun': 2`, `'air>land': 4`. `react`: `pop 1.1`, `arms 1.3`.
  `moves` (por `id`): `L1`, `L2`, `LF`, `LD` `{ antic: 0.2, snap: 2, hold: 0.8 }` (gesto seco de pulso e pose
  segurada); `H`, `HF`, `HU` `{ antic: 0.9, over: 0.5 }`; `K`, `KF`, `KU`, `KB` `{ lead: 'foot', snap: 1.3 }`.
- **Gestos** (`idle.fidgets`): `fid.mrnAfina` (belisca o fio e escuta), `[300, 520]`; `fid.mrnCartola` (toca a aba;
  o boneco imita com o gorro 6 quadros depois), `[420, 700]`; `fid.mrnDesembaraca` (o boneco dá uma volta no fio).

**Boneco Lasca** (`MRN_DOLL_MOTION = { weight: 0.5, snap: 1.8, antic: 0.3, over: 0.5, follow: 1, squash: 0.6,
hold: 0.2 }`, passo em `draw-puppeteer-rig.js`). Leve e seco. Nunca desliza: todo deslocamento é passo ou salto.
- **Na mão** (`mrnDHang`): não é peso morto. Olha para o rival; **pedala no ar** duas vezes por passo do mestre; na
  corrida vem esticado como pipa; no ápice flutua na altura da mão; na queda fica **acima** dela.
- **No palco, parado, a postura é a nota** (e a pressa se vê antes do golpe): Surdo `mrnDSag` (joelhos dobrados,
  cabeça caída, **boceja**; com `T < 10` senta); Afinado `mrnDStand` (na ponta dos tamancos, guarda alta, troca de
  apoio a cada 40 quadros); Agudo `mrnDPronto` (**fora do chão um palmo**, pendurado reto, braços armados, o gorro
  de pé). No Surdo a contra-pose do golpe dura 7 quadros; no Agudo, nenhuma: ele já está armado.
- **Andar** (`mrnDWalk`, no `LF`, no `LB`, no arrasto e nos combos): passo de marionete: o joelho sobe alto puxado
  pelo fio, o pé pende e estala no chão; a argola sobe 6 u a cada passo; ciclo de 10 quadros, 35 u por passo.
- **Voo**: `mrnDDive`, `mrnDStar`, `mrnDBall` (só no `KCF`); pouso com amassar de 12%. **Apanhando** (`mrnDClack`):
  as juntas se espalham até o fim dos fios curtos e se remontam em 10 quadros. **Caído** (`mrnDHeap`): um monte.
  **Gestos** (só no palco): `mrnDWave`, `mrnDMock` (copia a guarda do rival), `mrnDNod` (cochila).
- **Entrada**: a cortina da caixa-teatro abre e o Lasca desce pelo fio até a mão. **Vitória**: reverência dupla.

## Efeitos, sons e IA

- **Efeitos** (`fx/puppeteer.js`): lascas e serragem (`Kairos.defineKind('mrnLasca')`), o foco de luz sob o boneco
  (pela nota), a nota do Dedilhar correndo no fio, o fio cortado (duas pontas que enrolam para cima), o Estilingue
  (linha branca de um quadro e `Kairos.wave`), o texto `PINÇA!` por Descarga. **Sons** (`sfx-puppeteer.js`): a
  assinatura é um tom contínuo (`mrnFio`) cuja altura é `T` (mudo no Surdo, violoncelo no Afinado, violino no
  Agudo): o rival **ouve** que o boneco ficou rápido. Mais `mrnToc`, `mrnTamanco`, `mrnGuizo`, `mrnPlanta`,
  `mrnTroca`, `mrnEstilingue`, `mrnDedilha`, `mrnEstalo`, `mrnCorta`, `mrnReata`, `mrnX*`.
- **IA** (`AI_PLUS.puppeteer` + `mrnAiHook`; `plan: 'zoner'`, `range: 280`, `keep: 340`). Rival a 250–420 e boneco
  na mão: `SN`. No palco: anda para o lado que põe o rival no meio; em Pinça com `T < 60`, recua ou usa `HD`; em
  Pinça aguda com o rival a menos de 120 do boneco: `H` ou `HU`; rival a menos de 150 do mestre ou indo ao boneco:
  `SF` ou `SB`. Antiaéreo: `SU`. Cortado: vai ao boneco se está a menos de 300, senão `SD`. Critério B5: Descargas.

## Cuidados

- **Vizinhos.** **Carcereiro** (corrente que deita, estica, prende e tira a defesa): aqui o fio não encosta no
  chão, não prende e **não tira a defesa de ninguém**; a distância muda a **pressa** do boneco. **Ninja** e
  **Raposa** (sombra e eco que trocam de lugar): o segundo corpo é sólido, permanente, apanha, e os botões são
  divididos. **Cultivadora**, **Crown**, **Tiamara**: um objeto só, sem órbita, que **não age sem comando**.
  **Sargaça**: nada se acumula no rival. **Mestre das Horas**: a cauda de andorinha é do Marionetes.
- **Sem sobra do kit velho.** Somem `pp*`/`PP_*`, `PROJ.ppDoll`, `PROJ.puppetThrow`, `PROJ.splinterWave`,
  `CINE.soulTheatre`, `cineStrung*`, os `fx` `puppet*` e os sons `wood`, `woodHit`, `strings`, `stringsCut` (conferir
  antes se outro lutador usa algum). `src/fx/puppeteer-special.js` vira `// aposentado (porte 4.5)`.
- **Testes** (`tests/puppeteer.test.mjs` reescrito; rival `tide`, `koi` ou `kane`): os 49 golpes acertam o rival
  parado na mão, e os 20 com `mrnDoll` também no palco, com o empurrão para longe do boneco; os três `lag`; fim do
  fio no mesmo quadro; Descarga só em Agudo, `g` ×3 só em Pinça, `gbreak` só No Limite, nada com `unblock`; fio
  corta pelo boneco e por 45 quadros No Limite, nunca pelo mestre; aparo de golpe remoto atordoa o mestre; espelho:
  dois golpes remotos no mesmo quadro trocam, igual nos dois slots; bônus do supremo; boneco desenhado contra a
  caixa (14 u). Capturas a 30% de `ninja` × `puppeteer` e ao lado de `chrono`. **Equilíbrio**: acima de 60%,
  primeiro a Descarga (×1,2 → ×1,1), depois o `lag` do Agudo (−3 → −2).
- **Do kit antigo fica em espírito:** Dois Corpos, boneco deixado no palco (`SD`), marionete lançada (`SN`), troca
  de lugar (`SF`), pinça pelas costas, cartola e máscara. **Sai:** sentinela, prazo de 300 quadros, golpe pelas
  costas imbloqueável, boneco intocável, fio rente ao chão que derrubava, socos que recolhiam o boneco, `L3`.

## Decisões para o usuário

1. **Cabeça do mestre.** Manter cartola e máscara de porcelana e trocar só o corpo, ou rosto novo também?
   **Recomendo manter:** é o que identifica o lutador na seleção.
2. **Sentinela e prazo.** Hoje o boneco bate sozinho e volta aos 300 quadros. Na ficha ele só age por comando e
   fica até ser recolhido ou cortado. **Recomendo a ficha**; a alternativa é manter o prazo e uma sentinela fraca.
3. **A pinça deixa de ser imbloqueável.** Hoje o golpe do boneco pelas costas nunca se bloqueia. Na ficha ele
   racha a guarda (`g` ×3, quebra No Limite) e só em Agudo. **Recomendo a ficha:** "sem defesa" fica com o
   Carcereiro; a alternativa é manter imbloqueável só o `H` carregado em Pinça.
4. **Boneco que apanha e fio que corta.** É o risco novo; hoje o boneco é intocável. **Recomendo manter o risco**,
   com a volta automática aos 420 quadros.

## Notas da revisão

- **Aceito tudo das duas críticas**, e a regra de corda foi além do pedido: a tensão deixou de mexer na defesa e
  passou a decidir a **pressa** do boneco; o fio não deita nem treme; apanhar não desfaz nada no mestre.
- **Mantido contra a crítica:** "Viabilidade" ficou com 9 linhas, não 6 (as condições do `Puppet` e do `F` de
  mentira o próprio crítico pediu na ficha), e o limite de 460 u do fio fica (quem recua é o Pregar do Ninja).
