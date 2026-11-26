# storm — Lança da Tempestade

Porte para o motor 4.5 com revamp quase completo (`docs/Next-plan.md`, Frente B). **MARCIAIS**, casa `storm`. Ficam
o `id`, o nome, o glifo, o tema, a lança longa, o lenço roxo e o ouro do raio; **a mecânica nasce aqui**.

- **short** `TEMPESTADE` · **glyph** `雷` (mantido) · **prefixo** `lnc` / `LNC` (conferido em 25/11/2026 com
  `grep -rnE "(^|[^A-Za-z])(lnc|LNC|Lnc)" src tools tests`: zero ocorrências; a busca sem borda de palavra acha só
  `rlnCut`, `rlnChest` etc. do Rōnin) · **arma do rig** `spear`, `spearLen: 210` (mantido), `staffMass: 0.7` (era 0,5).
- **desc** (`CHAR_DEFS`, sem a palavra "motor"): *'O raio cai no ponto mais alto, e a carga só sai por onde há terra.
  Andar deslizando carrega a ponta da lança; correr a arrasta no chão e gasta. ↓ + especial chama o céu: se o rival
  estiver mais alto que a ponta, o raio é dele. Ponta carregada descarrega em quem pisa no chão, ou na terra.'*
- **Conceito.** Um lanceiro que é o para-raios da própria tempestade. Ele não solta raios: **oferece um caminho**. O
  céu escolhe o ponto mais alto, a lança guarda o que caiu nela e a carga só vai embora por um corpo que toque o
  chão. Quem luta com ele lê duas coisas o tempo todo: **quem está mais alto** e **quem está aterrado**.
- **Silhueta** (lê a 30%: **diagonal longa da lança baixa + lenço roxo em duas pontas + crista em raio**). É o rosto
  do jogo: a silhueta de hoje fica reconhecível e ganha peso. Adulto jovem, ombros largos. Guarda **baixa e longa**:
  pés bem abertos, joelho da frente dobrado, mão de trás alta junto ao ombro, a da frente baixa na coxa, a ponta a
  um palmo do chão, 190 u à frente. Tiara com a **crista em raio**, ombreira de três lâminas só no braço da frente,
  couraça lamelar curta, braçadeiras de cobre, **saiote**, grevas e **sola de corda**. Sem capa, capuz nem chapéu.

**Corpo e caixa de dano: o que muda (rival padrão de 62 arquivos de teste alheios).** Quase nada, de propósito.
- **Iguais ao kit atual:** `rig.scale 1`, `hr`/`lw`/`tw` padrão (22/16/18), `spearLen 210`, `hp 1110`, `weight 1`,
  `gravity 3450`, `fallMax 1700`, `jumpV 1490`, `jump2V 1140`, `jumpX 380`, `maxJumps 2`, `walkF 282`, `walkB 228`.
- **A caixa de pé é a mesma:** `ready` mantém `hip: [-4, -76]`, `ln: 10`, `hd: 0` ao pé da letra; fora de golpe a
  caixa é sempre `hurtStand` (hoje `[-24, -178,8, 53,9, 178,8]`), que sai só dessa pose e do rig. A guarda baixa é do
  **desenho**: `hooks.pre` afunda o quadril 6 u e deita o tronco 4° só na vista (hoje é `STM_SINK` no `idleFn`).
  Teste: `hurtStand`, `R.s`, `weight`, `gravity`, `fallMax` e `hp` idênticos aos de `out/porte45/storm/antes/`.
- **Mudam, com motivo:** `run 672 → 650` (a ponta arrasta), `dashV 1100 → 1040`, `bdashV 924 → 900` (a pressa é da
  Faísca), `staffMass 0.5 → 0.7`, `engine 4 → 4.5`. `storm-v4`, `storm-remake` e `storm-fx` viram `tests/storm.test.mjs`.

**Peças físicas** (`draw-storm-rig.js`, `look.attach`; a lança em `look.drawSpear`).
- **Lança com peso.** Conto de bronze em espigão, haste de freixo escuro `#2a1d14` com dois enfaixes, **bobina de
  cobre** de quatro voltas, guarda em **asa de raio** (o gancho dos golpes de puxar), alvado de aço e folha longa com
  o raio em ouro. **A haste verga:** curva de três pontos; o do meio é um `VecSpring` empurrado pela velocidade
  angular (teto de 14 u). Conto e ponta ficam **exatamente** onde o rig põe: a caixa de acerto não muda.
- **Borla** (o medidor no mundo): 5 `PhysRope` de 6 nós sob a guarda, crina índigo com fios de cobre. A carga a
  **eriça**: até 24 pende; de 25 a 66 abre em leque; em Ponta Viva fica em pé como pelo de gato. **Bobina:** uma
  fagulha corre em cada volta acesa (uma volta para cada 25 de Carga), presa ao cobre; **nada orbita**.
- **Panos:** lenço em dois `strip` de `look.cloth` (3×11, 128 u, e 2×8, 86 u), roxo `#6a46c4` com barra `#1b1233`;
  saiote em dois `strip` (2×6, 64 u), borda dourada; fita da tiara em `PhysRope` de 5 nós. **Ponta no chão** (corrida,
  freada, golpes que cravam): fagulhas e um sulco de luz de 10 quadros. **Nada fica no palco.**
- **Paleta** (mantida, com mais contraste): roxo `#7b52d6` (`accent`), ouro `#f5d45a` (`ghost`), aço `#3f7397`
  (`tint`), cobre `#c8773a`, couraça `#22202b`, pele `#d2b08f`; `glowRGB: '255,225,110'`, `smearRGB: '150,120,255'`.
  Raio de miolo branco, borda ouro e contorno de tinta `#140c2a`. Conferir no `storm` (escuro) e no `temple` (claro).
- **Papel.** Controle de distância a 200–260 u e punição de pulo e de corrida. Fraco colado: vão morto de 70 u na ponta.

**Mecânica: Céu e Terra** (estado em `src/moves/storm.js`, determinístico, igual nos slots 0 e 1). Duas regras:
**1. O raio cai no ponto mais alto. 2. A carga só sai por onde há terra.**

- **Estado** (o motor não zera campo próprio: `if (F.lncRound !== M.round)` refaz tudo): `F.lncQ`, a **Carga** na ponta, 0 a 100 (começa em 20); `F.lncViva` (Ponta Viva:
  entra com Carga ≥ 67, sai abaixo de 60); `F.lncPlenaC` (o combo em que saiu a Descarga Plena); `F.lncMask` (um
  salto por golpe); `F.lncWalkT`, `F.lncRunT`, `F.lncVazT` (contadores); `F.lncErg`/`F.lncErgAnt` (ponta erguida, com carimbo de quadro).
- **Dados nos golpes** (nada é lido do desenho): `lncTip: true` no acerto que é da **ponta**; `lncUp: [f0, f1]` na
  janela em que a ponta está **acima da cabeça**; `lncGnd: f` no quadro em que a ponta **toca o chão**. Um teste
  confere os três com o esqueleto compilado (ponta acima de `y = -250`; a menos de 12 u do piso; `seg` termina em `tip`).
- **Carregar.** **Passo deslizado** (`F.st === 'walk'`, para a frente ou para trás): +1 a cada 8 quadros, a estática
  da sola. **Ponta ao céu** (`lncUp`): +1 a cada 2 quadros da janela, teto de +12 por golpe. **Acerto de ponta que não
  descarrega**: +3 (nos combos fluidos, +4). **Para-raios**: +45 na lança (`SD`), +30 no ar (`JS`). Ficar parado não rende nada.
- **Regra 1, o céu escolhe** (`lncQuemAlto(M, F, O)`, no quadro 18 do `SD` e no 12 do `JS`). Compara dois topos: o
  dele, `F.y − LNC_TOPO` (`LNC_TOPO = 340`; um teste confere com o esqueleto a ±20), e o do rival, lido do **passado
  guardado** (`O.hist[O.hist.length - 1].y`, igual nos dois slots; ler `O.y` ao vivo daria resultados diferentes
  conforme o slot) menos a altura da caixa **por estado** (`hurtStand`, ou 160 × escala em `juggle`). **Se o topo do
  rival estiver mais de 8 u acima, o raio cai nele**: `PROJ.lncRaio` (`worldOut: true`, coluna de 100 u em `O.x`,
  ativo 6 quadros, `noClash`, `noReflect`), 78 de dano, `stun` 26, `akb: [60, 1100]` com `gb`, +15 de Carga se acertar.
  **Senão, cai na lança:** +45, sem acerto. O limiar é `332 −` altura de pé do rival (Kane 150, Koi 158, Caranguejo
  187): de pé ninguém passa; pulando, lançado, voando ou levitando, passa. Do quadro 8 ao 17 uma **coroa de
  fagulhas** marca ao vivo quem está ganhando. Rival em `cine` ou invulnerável não é alvo; cenário não conta.
- **Regra 2, a carga procura a terra.**
  - **Salto** (`modHit`): acerto com `lncTip`, Carga ≥ 25, rival **com os pés no chão** (`D.y >= -1`), fora de
    `cine`. Gasta 25: +14 de dano, +5 de `stun`, reação `lncChoque`. Um por golpe (`F.lncMask`).
  - **Descarga Plena:** o mesmo acerto em Ponta Viva gasta **tudo**: +`floor(Carga × 0,4)` de dano (26 a 40),
    +10 de `stun`, reação `lncFrito`. **Uma por combo** (`F.lncPlenaC`); as seguintes do combo saem como Salto.
  - **Rival no ar é pássaro no fio:** não descarrega nada e a ponta ganha +3. No ar quem bate é o céu; no chão, a
    ponta. O malabarismo **conserva** a carga.
  - **Terra** (`afterState`, no quadro `lncGnd`, com Carga ≥ 25): gasta **tudo** e solta `PROJ.lncTerra`, uma onda rente
    ao piso, para a frente, a partir da ponta: 1100 u/s, alcance `90 + 2,2 × Carga` (145 a 310 u), dano `12 +
    floor(Carga × 0,28)` (19 a 40), `stun` 16, `h: 'mid'`. **Só acerta quem está no chão**: pular passa por cima.
- **Custo e risco.**
  - **Correr arrasta a ponta:** `F.st === 'run'` gasta 1 a cada 4 quadros e a freada, 6 de uma vez. **Guarda
    aterra:** acerto de ponta bloqueado gasta 25 e vira só `chip` +6 e `g` +10. **Vazamento:** em Ponta Viva perde 1
    a cada 20 quadros (a lança zumbe; não dá para sentar em cima).
  - **Fuga:** apanhar tira 8; apanhar de golpe `big` em Ponta Viva zera a Carga e soma 6 quadros ao `stun` dele
    (`onDefend`, resultado `hit`). Ir ao chão (`knockdown`) corta a Carga pela metade.
  - **Chamar o céu é ficar parado:** `SD` tem 42 quadros e `cd: 150`. Pelo chão pune; pulando, vira o ponto mais alto.
- **Balanço.** Um `SD` rende +45: menos de dois Saltos (+28 de dano) ou meia Terra. A carga nunca dá vida, armadura
  nem velocidade. **Por que é dele:** o recurso segue **geometria que os dois enxergam** (altura e pés no chão).
- **HUD.** `look.hudDraw`: **as quatro voltas da bobina em pé** (25 cada, a terceira com o entalhe dos 67), sem
  haste, e um **triângulo** que aponta ao vivo para quem é o ponto mais alto. `hudLabel`: `PONTA FRIA`, `CARGA n`,
  `PONTA VIVA`, `ATERRADA` (30 quadros depois da Terra), `FUGA`, `O CÉU É DELE` (rival mais alto no `SD`).
- **Espelho.** No `SD` de um, o topo do outro vale 340 se ele estava de ponta erguida (`lncUp`, `SD` ou `JS`) **no
  quadro anterior**: cada um grava `lncErg` com o carimbo `M.frame` e quem lê usa o de `M.frame − 1`, igual nos dois
  slots. No chão, empate é de quem chamou; no ar, o raio cai na lança do outro e **a carga vai para ele** (+45).
- **Ganchos.** `afterState` (`lncUp`, `lncGnd` e `lncErg`: no `onTick` o `F.mf` ainda é o do quadro anterior; também
  zera `lncMask` fora de `attack`), `onTick` (passo, corrida, vazamento, histerese, queda), `modHit` (Salto, Plena;
  roda antes do bloqueio, então o gasto fica no `onContact`), `onContact` (+3, bloqueio), `onDefend` (Fuga),
  `canStart` (`JS` uma vez por salto), `aiHook`. Sem `absorbHit` nem `onTaut`. Nada em `src/engine`.

| comando | golpe | `desc` (texto do jogo) | números |
|---|---|---|---|
| especial | **Giro de Guarda** | Gira a lança na frente do corpo: rebate projéteis e bate três vezes com a haste. | s 4, a 24, r 14; `reflect: [4, 26]`; 16 + 16 + 26, médio (haste: não descarrega); rebater não dá Carga |
| → + especial | **Investida de Corpo Inteiro** | Do pé de trás à ponta numa linha só: atravessa a distância e para na ponta. | s 11, a 5, r 24; avança 300 u (`vel` 1500 por 12 quadros); 62, médio, `lncTip`, `wb`; **sem `inv`**; ele para a 180 u do rival, não atravessa |
| ↓ + especial | **Para-raios** | Ergue a lança ao céu. O raio cai no ponto mais alto: na lança, ou no rival que estiver acima dela. | s 18, r 22, `cd: 150`, `lncUp: [10, 24]`; regra 1 no quadro 18 |
| ↑ + especial | **Salto da Vara** | Crava o conto, sobe pela haste e desce de ponta: o pouso aterra a carga. | s 8; `impulse` `[[8, -1180, 460], [26, 1300, 540]]`; mergulho 64, alto, `gb`, `lncTip`; `landEnds`, `landLag` 14; `lncGnd` no pouso (`onLand`) |
| ← + especial | **Estocada de Parada** | Recua um passo deixando a ponta onde estava: quem vinha, encontra o ferro. | s 7, a 6, r 18; recua 150 u; 44, médio, `lncTip`, `kb: [520, 0]`; sem `inv` |
| ↓ + pesado | **Cravar a Terra** | Finca a ponta no chão: toda a carga corre pelo piso, para a frente e para trás. | s 14, a 4, r 24; a estaca 52, baixo, a 150 u; `lncGnd: 14` com **duas** ondas (a de trás com 70% do alcance) e +8 de dano |
| ← + pesado | **Volta do Conto** | Gira a haste por trás e bate de conto: pega quem está colado ou nas costas. | s 13, a 6, r 18; 58, médio, caixa de −90 a 120 u; haste (não descarrega) |
| no ar: especial | **Chamada no Alto** | Ergue a lança no meio do salto e fica um instante parado no ar: o céu escolhe de novo. | s 12; `vy = 0` do 8 ao 22; regra 1 no 12 (+30 na lança, ou `lncRaio` de 70); uma vez por salto; `landLag` 10 |
| no ar: ↓ + especial | **Fio de Prumo** | Desce reto com a ponta para baixo e crava: o pouso aterra a carga. | s 9; `impulse` `[[9, 1500, 0]]`; 56, alto, `lncTip`; `landEnds`, `landLag` 16; `lncGnd` no pouso com ondas para os dois lados (60%) |
| supremo | **O Ponto Mais Alto** | Ergue o rival na ponta da lança e chama a tempestade inteira. | `CINE.lncAlto`, abaixo |

**Golpes de corpo** (dano · s/a/r · altura A/M/B · ⚡ = `lncTip`; no ar o `r` é o pouso).

| id | nome | números | id | nome | números |
|---|---|---|---|---|---|
| `L1` | Estocada Curta | 30 · 6/3/11 · A ⚡ | `L2` | Volta da Haste | 34 · 7/3/13 · M |
| `H` | Malho do Trovão | 76 · 15/4/21 · A; `lncUp: [7, 12]`, `lncGnd: 19`; segurado: 108, `gbreak` | `HF` | Estocada Longa | 72 · 13/5/22 · M ⚡, 250 u |
| `HU` | Ponta ao Céu | 58 · 9/4/24 · M ⚡, lança, `jc`, `lncUp: [9, 20]`, cancela em `SD` | `K` | Chute de Parada | 46 · 8/4/15 · M, `kb` 400 |
| `KD` | Ceifa do Conto | 50 · 10/5/19 · B, `kd` | `LF` | Passo e Ponta | 32 · 7/3/13 · M ⚡, desliza 90 u |
| `LU` | Ponta no Queixo | 32 · 6/4/14 · A ⚡, lança curto | `LD` | Ponta no Pé | 28 · 6/3/13 · B ⚡ |
| `LB` | Recolher a Haste | 34 · 5/5/14 · M, recua 90 u | `KF` | Chute sobre a Haste | 52 · 10/6/20 · M |
| `KU` | Joelho e Conto | 50 · 8/5/22 · A, lança | `KB` | Giro de Calcanhar | 56 · 9/5/19 · M |
| `JL` | Ponta no Ar | 34 · 6/4/5 · A ⚡ | `JK` | Sola de Corda | 44 · 6/6/6 · M |
| `JH` | Lança de Cima | 64 · 10/6/10 · A ⚡, `gb` | `JLD` | Ponta para Baixo | 30 · 5/4/5 · A ⚡ |
| `JHD` | Queda de Prumo Curta | 60 · 9/14/12 · A ⚡, `landEnds` | `JKD` | Pisão Enviesado | 48 · 6/16/8 · M, `landEnds` |
| `LF2` | Segunda Ponta | 36 · 6/3/15 · M ⚡ | `LD2` | Ponta no Joelho | 32 · 6/3/15 · B ⚡ |
| `LU2` | Vara ao Alto | 38 · 7/4/19 · A ⚡, persegue no ar, `lncUp: [7, 14]` | `LB2` | Gancho da Asa | 36 · 8/4/17 · M, `pullTo` 90 |
| `K2` | Segunda Sola | 44 · 8/4/17 · M | `KF2` | Passo e Joelho | 48 · 7/5/18 · M |
| `KD2` | Conto no Tornozelo | 44 · 5/4/17 · B (pega antes de cair) | `KU2` | Pé na Vara | 48 · 6/4/18 · A, lança |
| `KB2` | Calcanhar de Volta | 50 · 6/4/18 · M | | | |

Alcance de ponta: 70 a 250 u (o mais longo do elenco). `seg` de ponta `['hF', 'tip']`, de haste `['butt', 'hF']`.

**Dez combos fluidos** (`fx/storm-combo.js`; +4 de Carga por acerto; só o **último** acerto pode descarregar).

| id | nome | coreografia |
|---|---|---|
| `LC` | Costura | Cinco estocadas que desenham um raio no corpo do rival: ombro, quadril do outro lado, joelho, quadril, peito. O rastro de cada uma fica 10 quadros no ar; na quinta os cinco riscos se ligam num zigue-zague só e acendem (`big: 2`) |
| `LCF` | Corredor | Quatro estocadas andando, cada uma com um passo deslizado (os pés nunca se cruzam), o rival recuando no mesmo compasso; a quinta é a linha inteira do corpo, do pé de trás à ponta (`wb`) |
| `LCD` | Arado | A ponta desce ao chão e ele a empurra rasgando o piso até os pés do rival (sulco de fagulhas); dois toques nos tornozelos; a ponta entra debaixo do pé e ele faz alavanca na haste, que verga e devolve: o rival vira no ar e senta (`kd`). `lncGnd` no fim |
| `LCU` | Prato na Vara | Estocada que lança; ele crava o conto e deixa a lança de pé; o rival cai **sobre a asa da guarda** e fica equilibrado lá em cima, o ponto mais alto do palco; duas voltas de haste girando-o como prato e um tranco que o despeja atrás (`gb`). Com Carga ≥ 25, um raio fino cai nele no alto: é só desenho, não gasta nem soma dano |
| `LCB` | Troca de Ponta | Conto para trás no estômago; a haste rola pela nuca dele e troca de mão; a ponta, que estava atrás, vem por cima num corte diagonal descendo (a borla chicoteia na frente do rosto do rival) |
| `KC` | Chutes na Vara | Crava a lança e chuta em volta dela como num mastro: três chutes, cada um mais alto; a haste verga com o peso e, ao voltar, **arremessa o corpo dele** no terceiro (`kb` diagonal) |
| `KCF` | Salto com Vara | Dois passos, conto no chão, a haste dobra em arco e o desdobra numa voadora de dois pés (`wb`); ele pousa já com a lança de volta na guarda baixa |
| `KCD` | Rasteira e Conto | Rasteira de sola, gancho de calcanhar que tira o outro pé, e o conto desce de pé no chão **ao lado** da cabeça do rival caído (o susto é a reação `lncSusto`; quem bate é o tremor do piso, baixo, `kd`) |
| `KCU` | Escada | Chute que lança; ele sobe apoiado na vara, dois chutes no ar em degraus, solta, pousa primeiro e recebe o rival com a Ponta ao Céu (`lncUp`, o último acerto) |
| `KCB` | Meia-Volta | Coice de costas; o giro continua e a haste vem inteira na horizontal, com o corpo atrás dela; conto no estômago; a ponta para a um dedo da garganta do rival, **segura 6 quadros** (pausa viva), e um piparote de pulso o derruba |

**Supremo: O Ponto Mais Alto** (`CINE.lncAlto`, 300 quadros, eventos `lncX*`, `Supreme.extra.lncAlto`). Abertura `X`
(estocada longa, `cine`, 20) prende o rival. 20 (`lncXFisga`): a asa da guarda fisga o cinto dele. 36 (`lncXErgue`):
ele faz alavanca, crava o conto e põe a lança de pé com o rival pendurado lá em cima, o ponto mais alto do palco;
recua dois passos deslizados. 60 (`lncXCeu`): as nuvens giram em volta do eixo da lança, `Kairos.grade` violeta, a
borla em pé. 100, 130, 160 (`lncXRaio`, três, cada um mais grosso): 30 + 32 + 34 (96); cada raio desce pelo rival,
pela haste e sai pelo conto em anéis no chão (regra 2 na tela). 196 (`lncXSolta`): ele arranca a lança e o rival
cai. 230 (`lncXLinha`): a linha inteira do corpo atravessa o rival, 54. 250 (`lncXFim`): o quarto raio cai **na
ponta** no instante do contato, 100, `wb`, quadro de impacto violeta e ouro. Total **270** + `floor(Carga / 4)`
(até 25) no golpe final; depois, Carga 0. Do antigo ficam a lança que prende e os três raios; o arremesso sai.

**Movimento (perfil 4.5, `draw-storm-motion.js`).** `weight: 1.15`, `snap: 1.5`, `antic: 0.6`, `over: 0.4`,
`follow: 0.75`, `lead: 'hand'` (a ponta conduz, o corpo vai atrás), `arc: 0.25` (estocada é reta; só os golpes de
haste têm arco), `squash: 0.3`, `hold: 0.5`.
- **Parado** (`ready`, desenhado como `lncGuarda` pelo `hooks.pre`): guarda baixa e longa, peso 60% atrás. `idle.breath`
  `{ amp: 1.0, period: 3.6 }` que mexe **a ponta** mais que o peito (a lança amplia); `idle.shift { 4, 6.5 }` troca o peso
  sem tirar a sola do chão. A ponta nunca fica imóvel: desenha um oito de 4 u, buscando.
- **Alerta** (`lncAlerta`, `idle.alert: { dist: 260, lean: -5 }`): a ponta sobe da canela para a garganta do rival, o
  calcanhar de trás levanta, a mão de trás desce ao quadril (mola armada).
- **Andar: passo deslizado** (`anims.walk` própria, de dois tempos): o pé da frente desliza, o de trás junta; os pés
  **nunca se cruzam** e a sola não sai do chão (`loco: { sway: 2, bob: 1, lean: 0.4 }`); a ponta fica parada no ar
  enquanto o corpo anda atrás dela. Para trás, igual, a ponta ainda no rival. A cada passo, uma fagulha na sola.
- **Correr** (`run`): uma mão só, no conto; a lança vai **atrás**, a ponta arrastando no piso com rabo de fagulhas (a
  carga indo embora); tronco a 30°. **Freada** (`lncFreio`, 10 quadros, o teto do estado `brake`): crava o calcanhar da frente e a lança vem
  de trás num arco rasteiro, a ponta riscando um quarto de círculo no chão, até assentar na guarda.
- **Ar.** `lncSobe` (lança de pé rente ao corpo, joelho da frente alto), `lncApice` (lança na horizontal sob os
  joelhos encolhidos, lenço e borla para cima), `lncCai` (ponta para baixo e para a frente, procurando o chão),
  `apexV: 250`. **Pouso:** o conto bate um quadro antes dos pés, a haste verga e ele assenta.
- `blend`: `'idle>walk': 6`, `'walk>idle': 8`, `'idle>run': 5`, `'attack>idle': 11`, `'*>hitstun': 1.5`, `'air>land': 3`.
- **Gestos** (`idle.fidgets`): `fid.lncConto` (bate o conto duas vezes no chão, testando a terra) a cada 300–520;
  `fid.lncBorla` (alisa a borla e sacode a mão; roda sempre, e o rig só desenha o choque com Carga ≥ 25) a 380–640;
  `fid.lncGiro` (uma volta da lança no pulso, o giro da entrada antiga) a 420–700; `fid.lncCeu` (olha o céu) a 520–860.
- `react`: `pop 1.1`, `arms 0.9`, `guard 1.2` (a haste treme), `splat 1`. A lança acompanha quem apanha: sobe no golpe
  alto, cai no médio, é muleta no tonto e apoio na levantada. No KO escapa da mão e crava de pé ao lado dele.
- `moves`: `L1 { antic 0.2, snap 1.8 }`, `HF { antic 0.9, lead 'foot', follow 1 }`, `H { antic 1, weight 1.4, arc
  0.9, hold 0.7 }`, `SD { antic 0.5, hold 0.9 }`, `SF { antic 1, snap 2, over 0.2 }`, `SN { arc 1, follow 0.9 }`,
  `HB { arc 1, lead 'hip' }`; chutes com `lead 'foot'`, `arc 0.7`. `hooks.pre`: guarda baixa na vista e tremor de
  1 u na mão em Ponta Viva; `hooks.skel`: a curva da haste; `hooks.react`: tranco na borla e no lenço.
- Poses assinatura: `lncGuarda`, `lncAlerta`, `lncLinha` (do pé de trás à ponta), `lncCeu` (joelho de garça),
  `lncCrava`, `lncVara`. Em `GENERIC_ANIMS`: `lncChoque` (8 quadros), `lncFrito` (14), `lncSusto` e `lncNoAlto`.
- **Entrada:** um raio cai e a lança está cravada onde ele caiu; ele chega andando, arranca e assenta. **Vitória:**
  crava o conto, tira a tiara e o último raio cai longe, atrás dele.

**Efeitos (`fx/storm.js`, `-combo.js`, `-cine.js`).** `FXD.lncRaio` (fita quebrada que afina, garfos, miolo branco),
`lncCoroa` (o aviso do ponto mais alto), `lncSalto` (arco curto da ponta ao corpo e do pé do rival ao chão),
`lncPlena` (o mesmo, grosso, com `Kairos.light`), `lncTerra` (crista baixa de luz que corre o piso levantando
pedrisco), `lncSulco`, `lncRastro` (só na ponta; `look.smear: 0`). Os tipos `storm`, `stormBig` e `stormHuge` saem.
**Som (`sfx-storm.js`, novo).** Madeira, cobre e ar seco; o trovão fica para o céu: `lncEstoca`, `lncHaste`,
`lncConto`, `lncSola`, `lncArrasta`, `lncFreio`, `lncVara`, `lncCrava`, `lncChama` (chiado que sobe), `lncRaio`,
`lncSalto` (estalo seco), `lncPlena`, `lncTerra`, `lncZumbe` (Ponta Viva), `lncFuga`, `lncErica`, `lncXFisga` … `lncXFim`.

**IA** (`AI_PLUS.storm` + `lncAiHook`). `plan: 'poke'`, `range: 220`, `keep: 240`, `poke: ['L1', 'LF', 'LD', 'HF']`,
`antiAir: ['SD', 'HU', 'LU']`, `far: ['SD', 'HD']`, `mid: ['SF', 'HF', 'SB']`, `approach: ['LF', 'SF']`, `reflect: 'SN'`,
`combos: [['L1', 'L2', 'LC'], ['LF', 'LF2', 'LCF'], ['K', 'K2', 'KC'], ['L1', 'L2', 'HF'], ['HU', 'SD']]`, `punish:
[['L1', 'L2', 'HF'], ['H']]`. O `AI_PLUS` declara **todas** essas chaves porque só sobrescreve o que declara, e o
`AI_DATA.storm` de `src/ai/ai.js` (arquivo alheio) ainda tem a rota velha `['L1', 'SD']`. O gancho: com Carga ≥ 25
**anda** em vez de correr; chama `SD` quando o rival sai do chão subindo a menos de 520 u, ou parado a mais de 420 u;
com Carga ≥ 50 e rival no chão entre 200 e 480 u usa `HD` ou `H`; em Ponta Viva prefere `HF`, `SF` e `LF`; `SB` contra
corrida e dash. Metas nos níveis 4 e 8: Para-raios em ≥ 80% das partidas, Terra ou Plena em ≥ 50%.

**Cuidados.**
- **Vizinhos.** **Faísca**: ela ganha correndo; ele ganha no passo lento e perde correndo. **Monge do Vento**: nada
  tem lado nem empurra. **Cultivadora** e **Magnus**: a lança nunca sai da mão. **Shen** (mesma arma de rig): corta em
  arco e ergue pilares; aqui é linha reta e nada fica no palco. **Rōnin**: normais até 220. **Astra**: não há
  distância certa. **Kane**, **Pirra**, **Névoa**: a Carga não vem de apanhar nem tem faixa de temperatura. Do
  porte: **Lava** (parar não rende nada aqui), **Carcereiro** (nenhuma corrente), **Horas** (nenhum eco), **Ninja**.
- `lncTerra` e `lncRaio` têm `noReflect`; `lncTerra` choca com projéteis de chão normalmente. O `modHit` não mexe em
  acerto com `cine` nem `freeze`. Fim de round zera tudo. `Puppet` (`env.M === null`): Carga 20, borla pendendo.
- Sobras a apagar: `stm*`/`STM_*`, `SP_LINE`, `SV_*`, `STV_*`, `stormVault`, poses `sp*`/`st*`, `PROJ` `skyStrike`,
  `boltDown`, `stormShock`, `thunderSpear`, `CINE.thunderSpear`. **Para a integração** (arquivos alheios): `AI_DATA.storm`
  em `src/ai/ai.js:21-24`; `stmBolt`, `stmSky`, `stmFreeSpear` em `src/fx/` (`present`, `presets`, `supreme`,
  `projectiles`); `tests/motor45.test.mjs` (usa `storm` como exemplo fora do 4.5); `COMBOS.md` §3 e §31.
- **Tamanho previsto: 205 KB** (faixa 160 a 260): `storm.js` 22, `draw-storm.js` 30, `-rig` 12, `-motion` 8, `moves`
  68 (4 arquivos), `fx` 46 (3 arquivos), `sfx-storm.js` 11, `scenarios` 8. Desenho 50 KB (≥ 26). O risco é o teto.
- Testes (`tests/storm.test.mjs`, rival **Koi**): regra 1 com rival de pé, a 130 u e a 190 u, e **subindo no pulo**,
  nos slots 0 e 1 com o mesmo resultado; empate do espelho; Salto só com rival no chão; uma Plena por combo; Terra
  não acerta quem pulou; corrida, freada e bloqueio gastam; Fuga; histerese 67/60; os três dados de geometria.
- Equilíbrio: acima de 60%, baixe o alcance da Terra (2,2 → 1,8) e o `SD` (45 → 38); abaixo de 40%, o passo vai a 6.

## O que muda em relação ao kit antigo

- Motor 4 → **4.5**. Corpo, vida, peso, pulo e caixa **iguais**; corrida e dash um pouco menores. **Fica em espírito:**
  o alcance longo, a ponta no rival, o Giro que rebate, o Salto da Vara, o raio que vem do céu, a investida, a lança
  que prende no supremo com três raios, o lenço e as cores. **Sai** o que está na decisão 2. **Nasce:** a Carga e as
  duas regras, a borla que eriça, a haste que verga, a ponta que arrasta, o passo deslizado e sons próprios.

## Decisões para o usuário

1. **O raio não persegue mais.** Hoje o Raio do Céu cai no rival onde ele estiver; na ficha só cai no rival que
   estiver mais alto que a ponta. **Recomendo aceitar:** é a regra que dá identidade, e a Terra cobre o chão.
2. **Sai a "velocidade de relâmpago".** A investida (`SF`) deixa de atravessar e de ser invulnerável, e ele perde
   todo projétil arremessado: o Relâmpago Aéreo (`JS`), o Raio Descendente (`JSD`), a rajada do Vento Contrário (`SB`)
   e a lança lançada no supremo. **Recomendo aceitar** (pressa é da Faísca, arma lançada é da Cultivadora); se quiser
   guardar um, que seja o arremesso só como abertura da cena do supremo.
3. **Correr gasta a carga.** É o custo mais visível e pode incomodar quem joga correndo. **Recomendo manter** em 1 a
   cada 4 quadros e medir; se pesar, cai para 1 a cada 6, sem tirar a regra.
4. **Rosto do jogo: retoque ou cara nova?** A ficha mantém roxo, ouro, lenço, tiara e crista e muda postura e
   aparelho. **Recomendo manter**; a alternativa é cabelo solto no lugar da tiara.

## Notas da revisão

- Aceitos todos os AJUSTAR e MENOR da crítica das Marciais (regra 1 pelo `O.hist`, espelho com carimbo de quadro,
  `lncUp`/`lncGnd` no `afterState`, `AI_PLUS` completo, teste por `hurtStand`, gesto sem condição, freada de 10, `LCU`
  sem gasto) e os obrigatórios da cruzada (fagulhas presas à bobina, sem `OrbitSwarm`; HUD só com as quatro voltas).
- O bônus por projétil rebatido **saiu** em vez de ganhar gancho: refletir no `onTick` custaria código para um ganho
  que não é da regra (a carga vem do céu e do passo).
- **Mantidos, de acordo com a crítica cruzada:** o salto com vara no `KCF` e o `KB2` "Calcanhar de Volta" (ela dá os
  dois ao `storm`; `exorcist` e `reaper` é que trocam). A ficha não tem "Arrastão"; "arrasta" aqui é só a ponta no
  chão. Por conta própria, o `KB` deixou de ser "Coice" (8 das 9 fichas usavam). O `SD` de longe fica (par 10).
