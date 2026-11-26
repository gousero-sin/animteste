# nevoa — Monge da Névoa

Refeito do zero no motor 4.5 (versão final). Id novo: não há kit antigo; o "antes" é vazio. Categoria **MONGES**
(Ordem do Templo Nevado, plano §2.1), casa `temple`.

- **short** `NÉVOA` · **glyph** `霧` (livre no elenco) · **prefixo** `nvo` / `NVO` (conferido com
  `rg '\b(nvo|NVO)' src tools tests`, sem `src/vendor`, em 20/11/2026: zero ocorrências) · **arma do rig** `bo` com
  `spearLen: 110`, `staffMass: 0.3`: a **haste da sombrinha** (a copa é desenho, ver Peças).
- **desc** (`CHAR_DEFS`, sem a palavra "motor"): *'Muda de estado pagando com o calor do corpo. Como água, luta no chão
  e esquenta a cada acerto. ↓ + especial ferve: vira nuvem que atravessa golpes e deixa um rastro. Qualquer botão
  condensa: ele cai de cima como chuva, e o rastro chove junto.'*
- **Conceito.** Um monge que virou o ciclo da água: luta como água, ferve o corpo em vapor e some, volta como chuva,
  de cima. Paga a mudança de estado com o **calor do corpo** (o calor latente): ferver gasta, condensar devolve parte.
- **Silhueta** (lê a 30%: **curva em S + cabelo prata até a cintura + copa anil translúcida de lado**). Altura
  **média** (`rig.scale 1.0`, `lw 13`, `tw 16`, `hr 20`), magro sem ser comprido, adulto de uns 35 anos. A postura é
  um **S** (contraposto): quadril solto para um lado, ombros para o outro, joelhos macios, pés planos no chão, peso
  nos calcanhares, braços pendendo como quem anda na garoa. Nunca inclina o tronco no vento (é do Vento), nunca
  corcunda (é do Gelo), nunca a prumo (é da Gravidade). Cabelo prata comprido e solto, que continua o S do corpo e se desfaz
  em névoa nas pontas. **Véu de gaze** do nariz ao queixo (só os olhos aparecem). Uma **chaleira de ferro** (tetsubin
  preta, 22 u) amarrada na faixa, atrás do quadril. A **sombrinha** (wagasa) de papel oleado **anil translúcido**,
  haste curta: fechada, no ombro de trás; aberta, sempre **na frente ou de lado** (escudo ou biombo), nunca por cima da
  cabeça.
- **Ordem dos Monges**: túnica cruzada, mangas presas por faixas, **faixa anil**, **mala** com física, pés
  enfaixados, **selo 霧 nas costas**. Os outros: Gravidade (altura média, o mais largo, coque, a prumo), Gelo (baixo e
  velho, corcunda, gorro de iaque, pá), Vento (o mais alto, raspado, `風` na testa, tronco inclinado no vento, mastro
  com bandeiras, sem venda; não voa nem plana). A Névoa fica com `rig.scale 1.0` e magra: nem a largura da Gravidade,
  nem a altura do Vento.

**Peças físicas** (`draw-nevoa-rig.js`, `look.attach`).
- **Cabelo**: 7 mechas `PhysRope` (10 nós, 96 u), arrasto alto; os 3 últimos nós em alfa decrescente com fiapos.
- **Véu e mangas**: `look.cloth` `strip` (2×4) de gaze do nariz ao queixo; dois `strip` largos (3×6, `flare` alto)
  nas mangas; as faixas do antebraço são `PhysRope` de 5 nós que chicoteiam no golpe.
- **Mala**: `PhysRope` de 18 nós até o umbigo, com borla. **As 18 contas são o medidor de calor** (azul-frio a âmbar).
- **Chaleira**: `PhysRope` de 4 nós da faixa à alça; bate no quadril no pouso; em Fervura o bico solta vapor (`KCF`).
- **Sombrinha**: a haste é o `bo` do rig (`sa/sg/sb` normais), laca preta `#15181b` com ponta de latão. A abertura da
  copa vem do canal `aux` (0 fechada, 1 aberta), suavizada no desenho, raio 40 u. 12 varetas de bambu escuro, cada uma
  com `VecSpring` (a copa ondula ao girar e ao apanhar); papel oleado anil `rgba(74,104,176,0.55)`, a luz do palco
  passa por ele (o corpo atrás aparece em sombra); aro escuro `#2a2016` com contorno de tinta. Aberta, pinga da borda.
- **Gotas suspensas**: `OrbitSwarm` de 6 gotas na borda da copa aberta; fechada, recolhem para a mão da frente. **Sem
  hitbox.** Esvaziam no `SN` e no `LCD` e voltam uma a cada 8 quadros. Em Fervura viram fiapos de vapor.
- **Paleta: anil.** Túnica ardósia quase preta `#1c2329`, sombra `#11161a`, faixa anil `#7f93cf`, papel oleado
  `#4a68b0` (`rgba(74,104,176,0.55)`), chaleira `#24201d`, calor âmbar `#ff9548` (as contas de calor ficam âmbar),
  pele `#cbb39a`, cabelo prata `#cfd6da`. `accent: '#8fa2e6'`, `glowRGB: '190,202,245'`, `smearRGB: '110,128,190'`.
  Contorno de tinta `#0d1013` e fio de luz anil em tudo que é escuro; o calor aparece como brasa no plexo visível pela
  abertura da túnica. O anil afasta a Névoa do azul-gelo do Gelo (`#a8e8ff`, mesma aba) e do azul-água do Ipupiara
  (`#7fc4d6`): conferir na captura da seleção ao lado de `ice`, `ipu`, `jian` e `dream`.
- **Papel e stats.** Médio alcance e jogo vertical: junta calor no chão e troca de plano. Frágil sem calor. `hp 890`
  (o valor proposto era 980, que vencia 60% no nível normal; com 890 ficou em 48% no acabamento),
  `walkF 270`, `walkB 240`, `run 650`, `maxJumps 2`, `airDashes 1`, `gravity 3000`, `fallMax 1480`, `weight 0.9`.

**Mecânica: Ciclo da Névoa** (estado em `src/moves/nevoa.js`, determinístico, igual nos slots 0 e 1).

- **Estado** (zera a cada round): `F.nvoHeat` 0 a 100 (começa em 40), `F.nvoForm` `'agua' | 'vapor' | 'chuva'`,
  `F.nvoBoil`, `F.nvoKettleT`, `F.nvoTrail` (até 6 pontos), `F.nvoRainQ` (fila da chuva).
- **Água (fluxo), a forma de base, no chão.** Ganha calor lutando: +4 por golpe dele que acerta em Água (+2 se for
  gota de projétil), +2 por golpe do rival que ele bloqueia (`onDefend`, resultado `block`).
  - **Fervura** (entra com calor ≥ 70, sai abaixo de 66). Golpes de Água: +12% de dano e +3 de `stun` (`modHit`).
    **Em Fervura** perde 1 de calor a cada 20 quadros; fora dela não drena. `nvoKettle` só na entrada, no máximo uma
    vez a cada 120 quadros (`F.nvoKettleT`).
  - **Corpo Frio** (calor < 35): não consegue ferver; o `SD` sai como Bafo Frio (no ar, `JSD` exige 40).
- **Ferver → Vapor** (`SD` no chão, `JSD` no ar; custa 25 e 30; exige calor ≥ custo + 10, então nunca entra no Vapor
  com menos de 10). Estouro de vapor escaldante em volta dele (o golpe que acerta) e, no quadro 12, o script chama
  `startMove(M, F, 'NVV', 0)` (padrão de `infernal-special.js`; nunca no último quadro).
- **`NVV`, o Vapor** (`air: false`, `landEnds: true`, `total` 164, `noPush` o tempo todo, `whiffCancel: true`, `cw`
  do quadro 10 ao fim). O corpo some e fica uma **nuvem visível com a sombrinha fechada atravessada nela**.
  - Sobe sozinho até `y = -120` nos primeiros 14 quadros; depois a direção **segurada** pilota (`held(F, IN.LEFT)`
    etc., absolutas): 200 u/s na horizontal, 150 u/s na vertical, teto `y = -300`, piso `y = -30`. O script põe
    `F.grav = 0` e escreve `vx`/`vy` a cada quadro.
  - Gasta 0,3 de calor por quadro. **Intangível por absorção**: `absorbHit` consome golpe de corpo (−10 de calor) e
    projétil (`killProj`, −14), com `A.hitMask |= 1 << h.idx` (padrão `dtnAbsorbHit`); agarrão (`h.grab`) passa sem
    custo. **Não absorve golpe com `cine`**: o vapor condensa à força (forma `agua`) e o golpe entra.
  - **Trilha**: a cada 12 quadros grava a posição da nuvem em `F.nvoTrail` (até 6). Nada fica no chão.
  - **Dissipado**: só quando o **dreno ou uma absorção** leva o calor a 0. Ele reaparece embaixo da nuvem:
    `F.y = 0`, `F.vy = 0`, `F.grav = 1`, forma `agua`, trilha e fila zeradas, `F.stunT = 36`,
    `go(F, 'parried', 'nvoKneel')`. O `ST.parried` conta pelo `anims.stagger`, então `anims.nvoKneel` é **uma pose
    só** com `hold` (qualquer índice mostra o ajoelhado) e o `stagger` dele fica o genérico.
  - **Sereno**: 150 quadros sem botão → `startMove(M, F, 'NSE', 0)`: desce sem golpe (o script limita `vy` a 220),
    `air: false`, `landEnds`, `landLag` 14, trilha perdida.
- **Condensar → Chuva**: no Vapor, **qualquer botão** condensa. O `NVV` mapeia por `chain` todos os slots de cada
  botão (`L1/LF/LD/LU/LB → NCL`, os de chute → `NCK`, os de pesado → `NCH`, os de especial → `NCS`) e os lista em
  `cancel`. Como o motor só cancela para golpe com o mesmo `air`, **`NCL`, `NCK`, `NCH`, `NCS` e `NSE` são todos
  `air: false` e `landEnds: true`**. Ao condensar: forma `chuva`, `F.grav = 1`, +2 de calor por ponto da trilha, e
  a trilha passa para `F.nvoRainQ` (do mais antigo ao mais novo, 3 quadros entre eles). O **`onTick`** solta a fila:
  sobrevive a acerto e interrupção e zera no fim do round. Cada ponto vira um `PROJ.nvoDrop` (`worldOut: true`, o
  `init` põe a gota no ponto do mundo): cai a 900 u/s, 9 de dano, `stun` 12, `chip` 1, `h` alto, some no chão com
  respingo (nunca vira poça). Gota que acerta: +4 de calor.
  - `NCL` **Pingo Grosso**: punho para baixo, `impulse` `[[3, 1400]]`, 40, alto, `landLag` 6. +6 de calor no acerto.
  - `NCK` **Chuva Enviesada**: no quadro 0 vira para o rival (`F.face`), `vel` `[[0,0],[4,420],[40,420]]` e
    `impulse` `[[4, 700]]`; dois pés, 26 + 30, alto, `landLag` 9.
  - `NCH` **Bica do Telhado**: segura 8 quadros, desce cravando a ponta da sombrinha fechada: 72, `gb`, `big: 1`,
    `landLag` 16 (punível no erro). +10 de calor no acerto.
  - `NCS` **Garoa**: **não plana**. Condensa e desce reto a 1400 u/s até o chão (`grav` 1), sem golpe de corpo; no
    pouso abre a copa de lado, como biombo. A trilha chove **duas vezes**, e as gotas da segunda chuva **não dão
    calor** (`o.noHeat`).
  - Ao pousar (`landEnds`): forma `agua`.
- **Rede de segurança (uma regra só, no `afterState`)**: se `F.grav !== 1` e não for
  `F.st === 'attack' && F.mv === 'NVV'`, então `F.grav = 1` (só o `NVV` mexe em `grav`); e se `F.nvoForm !== 'agua'`
  fora de `NVV`/`NCL`/`NCK`/`NCH`/`NCS`/`NSE` (cinemática, KO, acerto), forma `agua` e a trilha zera. Ser atingido
  no `NVV` deixa `grav` 1 (vai no teste).
- **Balanço do ciclo.** Ferver 25 + 6 pontos de trilha (72 quadros, ≈ 22 de dreno) ≈ 47 de custo; volta no máximo
  12 (trilha) + 24 (6 gotas) + 10 (`NCH`) = 46 se **tudo** acertar. O ciclo nunca dá lucro; vale pelo ângulo.
- **Por que é dele.** Não é o teleporte do Ninja (instantâneo, invisível): a nuvem é visível, lenta, pilotada, gasta
  calor por quadro e só volta caindo de cima, como golpe. Não é a Nauta (flutua tangível), nem a Pirra (calor do
  lingote; o dele é do corpo e é moeda). A água nunca fica no chão (Iara), nunca congela (Gelo), não empurra (Vento).
- **HUD.** `look.hudDraw`: arco de 18 contas sob a barra de vida, com marcas em 35 e 70, e um ícone da forma (gota,
  nuvem, chuva). `look.hudLabel`: `ÁGUA n`, `FERVURA`, `CORPO FRIO`, `VAPOR n`, `CHUVA`, `DISSIPADO`. Espelho: cada
  um com seu calor; chuva de um na nuvem do outro é absorvida e custa calor ao outro.
- **Leitura** (o aviso para o rival). Nuvem do tamanho da caixa de dano: miolo `#8fa2e6` a 70%, contorno de tinta
  `#0d1013` de 2 px, contas de calor girando dentro, haste preta atravessada. Trilha: **gotas penduradas** (12 u,
  contorno 2 px, miolo `#8fa2e6`, pulsando) ligadas por pontilhado. Capturar no `temple` claro e num palco escuro, a
  100% e a 30%.

| comando | golpe | `desc` (texto do jogo) | números |
|---|---|---|---|
| especial | **Sacudir a Copa** | Abre a sombrinha de lado num tranco e as gotas da borda voam. | 3 `PROJ.nvoSpray` em leque raso, 12 cada, vida 22 (≈ 300 u); esvazia as gotas suspensas |
| → + especial | **Passo de Bruma** | O corpo vira bruma por um instante e a haste sai dela um passo à frente. | `vel` 90 u em 6 quadros (desenho translúcido, **tangível, sem `inv`/`pinv`**); 22 + 30, médio; em Fervura +1 acerto de vapor (10) |
| ↓ + especial | **Ferver** | Ferve o corpo e vira nuvem. Qualquer botão condensa. | estouro 24, raio 90, e `NVV`; custa 25 (calor ≥ 35). Sem isso, **Bafo Frio**: só o estouro, 16 |
| ↑ + especial | **Subida do Vapor** | Sobe junto com o vapor, a sombrinha fechada de ponta para cima. | o **corpo sobe** numa estocada reta, sem giro, a haste fechada de ponta para cima; `inv` 1–7, 30 + 40, lança; −10 de calor. Sem calor, a mesma estocada sem `inv` |
| ← + especial | **Sombrinha Aberta** | Abre a copa na frente: segura o golpe e responde fechando. | `counter: [4, 20]`, `counterStay` → `NSB` (fecha e espeta, 56); projétil de frente absorvido, +10 de calor; sem nada, estocada no 24 (26); `cd` 90 |
| ↓ + pesado | **Fogo Interior** | Senta e respira o calor de volta para o corpo. | 32 quadros vulnerável, +30 de calor; no 34 palma de vapor (34); `cd` 300 |
| ← + pesado | **Água Mole, Pedra Dura** | Três pingos da ponta no mesmo lugar; o terceiro fura a guarda. | 14 + 14 + 22, médio; o terceiro `gbreak: true`; +8 de calor se os três acertarem |
| no ar: especial | **Pancada de Chuva** | Vira a copa de boca para baixo e despeja. | 5 `PROJ.nvoDrop` em cone para baixo, 10 cada |
| no ar: ↓ + especial | **Evaporar** | Ferve no ar. | estouro 20 e `NVV`; custa 30 (calor ≥ 40); sem isso, só o estouro |
| supremo | **Monção** | A chuva inteira do céu cai num lugar só. | `CINE.nvoMonsoon`, abaixo |

**Golpes de corpo** (dano · s/a/r · altura A/M/B = `high`/`mid`/`low`; no ar o `r` é o pouso).

| id | nome | números | id | nome | números |
|---|---|---|---|---|---|
| `L1` | Pingo | 5 · 4/2/8 · A | `L2` | Segundo Pingo | 6 · 5/2/10 · A |
| `H` | Haste Encharcada | 18 · 11/4/19 · M | `HF` | Estocada que Escorre | 16 · 12/3/20 · M |
| `HU` | Gêiser da Haste | 15 · 9/4/22 · M, lança | `K` | Pé de Riacho | 8 · 7/3/12 · M |
| `KD` | Rasteira de Enxurrada | 10 · 8/3/16 · B, `kd` | `LF` | Passo que Escorre | 7 · 7/3/12 · M |
| `LU` | Palma que Evapora | 8 · 7/3/16 · A, lança curto | `LD` | Respingo no Tornozelo | 5 · 5/2/10 · B |
| `LB` | Volta da Copa | 8 · 8/3/14 · M | `KF` | Chute de Maré Baixa | 10 · 9/3/15 · M |
| `KU` | Chute de Bruma | 10 · 8/3/18 · A, lança | `KB` | Calcanhar de Remanso | 12 · 10/3/18 · M |
| `JL` | Gota no Ar | 6 · 5/3/— · A | `JK` | Pé de Garoa | 8 · 6/4/— · M |
| `JH` | Sombrinha que Cai | 14 · 9/4/— · A | `JLD` | Pingo Vertical | 7 · 6/3/— · A |
| `JHD` | Bica Curta | 15 · 10/4/— · A | `JKD` | Pisão de Chuva Grossa | 12 · 8/4/— · A |
| `LF2` | Escorre Mais | 8 · 6/3/14 · M | `LD2` | Segundo Respingo | 6 · 5/2/12 · B |
| `LU2` | Sobe o Vapor | 10 · 6/3/18 · A, persegue no ar | `LB2` | Puxa pela Haste | 9 · 7/3/16 · M, `pullTo` 70 |
| `K2` | Pé de Riacho Duplo | 9 · 6/3/14 · M | `KF2` | Maré que Avança | 11 · 8/3/16 · M |
| `KD2` | Enxurrada Rasa | 10 · 7/3/16 · B (pega antes de cair) | `KU2` | Bruma Alta | 11 · 7/3/18 · A |
| `KB2` | Remanso de Volta | 12 · 8/3/18 · M | | | |

**Dez combos fluidos** (`fx/nevoa-combo.js`; cada um usa uma peça que só ele tem; dão +4 de calor por acerto e não
gastam: `LCU` e `KCU` são cena, não usam o estado de Vapor).

| id | nome | coreografia |
|---|---|---|
| `LC` | Goteira | Três pingos de dedos na cara; ele vira a copa aberta de boca para cima como tigela, inclina e despeja no rival a água que ela juntou: o rival dobra de joelhos (último `big: 2`) |
| `LCF` | Garoa que Anda | Avança a passo lento de copa aberta de lado, como escudo; uma garoa fina cai num retângulo de 120 u à frente dele e anda junto (4 tiques de 6); fecha a copa e a ponta entra no estômago (`big: 1`) |
| `LCD` | Gotas Suspensas | Duas batidas da ponta nos tornozelos; as 6 gotas da copa saem e **param no ar** em anel em volta das pernas do rival; ele estala os dedos e todas estouram juntas (6 × 5): o rival senta (`kd`) |
| `LCU` | Orvalho | Palma que lança; ele evapora para cima (meia-forma, 8 quadros, `inv`) e condensa **grudado** nas costas do rival no ar, como orvalho na folha; escorre pelo corpo dele (ombro, quadril) e no tornozelo o puxa para o chão (`akb` para baixo + `gb`) |
| `LCB` | Sombra no Papel | Abre a copa na frente do rival e gira; atrás do papel anil só se vê a sombra dele, que anda para o lado errado; ele sai **do outro lado** (`crossUp` por script) e a haste fechada bate nas costas |
| `KC` | Pingo a Pingo | Quatro chutes em ritmo de goteira que acelera (pinga… pinga… pinga-pinga), baixo, baixo, médio, alto; a cada um uma conta da mala acende; o último empurra reto |
| `KCF` | Chaleira que Apita | Três chutes avançando e a chaleira no quadril chia cada vez mais agudo; no quarto ela **apita** e o jato de vapor do bico o empurra numa voadora (`wb`) |
| `KCD` | Pedra no Lago | Ajoelha e bate a ponta da haste no chão; três anéis d'água se abrem do ponto (desenho, somem no ar), cada um maior, cada um acerta baixo; o terceiro senta o rival (`kd`) |
| `KCU` | Ciclo Completo | Chute que lança; ele **não sobe**: o vapor sai do corpo dele e forma uma nuvenzinha acima do rival, que **chove** três gotas grossas nele; o rival cai e ele o recebe com um chute em arco (`kb` diagonal). A assinatura: o ciclo acontece no rival |
| `KCB` | Cabelo de Névoa | Coice de costas; o cabelo prata se desfaz numa nuvem no rosto do rival (reação `nvoBlind`, esfrega os olhos 14 quadros) e do meio da névoa sai o calcanhar que o manda embora |

**Supremo: Monção** (`CINE.nvoMonsoon`, 300 quadros, eventos `nvoX*`, `Supreme.extra.nvoMonsoon`). Abertura `X`
(estocada da haste, `cine`, 20) prende o rival. 20 (`nvoXBoil`): finca a sombrinha aberta de lado no chão e o
corpo ferve inteiro, o cabelo primeiro. 60 (`nvoXCloud`): nuvens fecham o topo da tela, `Kairos.grade` cinza-azulado,
luz baixa; a copa anil é o único ponto de cor. 100 a 172 (`nvoXRain`, cinco): cortinas de chuva diagonal varrem o
rival, 16, 18, 20, 22, 24 (100). 200 (`nvoXFall`): a chuva vira coluna d'água sobre ele, 50. 250 (`nvoXPalm`): ele
condensa dentro da coluna e a palma no peito solta todo o vapor (100, `wb`). Total 270 + `floor(calor / 4)` (até 25)
na palma. Sem relâmpago (é da Lança). Depois: calor 50, forma `agua`, trilha e fila zeradas.

**Movimento (perfil 4.5, `draw-nevoa-motion.js`).** `weight: 0.85`, `snap: 1.15`, `antic: 0.45`, `over: 0.35`,
`follow: 0.85`, `lead: 'hand'` (a sombrinha conduz), `arc: 0.85`, `squash: 0.35` (gota que amassa no pouso), `hold: 0.55`.
- `blend`: `'idle>walk': 8`, `'attack>idle': 12`, `'*>hitstun': 2`, `'air>land': 3`. `air`: `nvoRise` (esticado,
  sombrinha fechada para cima), `nvoApex` (deitado em S, cabelo em leque), `nvoFall` (**corpo em gota**: pernas
  juntas, sombrinha fechada apontada para baixo como a ponta da gota, cabelo subindo), `apexV: 260`.
- `loco`: `sway: 5`, `bob: 2`, `lean: 0.6`, `brake: 'nvoBrake'` (desliza como água no piso, a ponta da haste risca).
- `idle`: respiração longa `{ amp: 1.4, period: 4.2 }` que ondula o S, `shift { 5, 8 }`, alerta a 240 com `nvoAlert`
  (copa meio aberta de lado, como biombo). Gestos: `fid.nvoTwirl` (gira a sombrinha fechada entre os dedos) a cada
  280–480, `fid.nvoBeads` (passa as contas e elas acendem uma a uma) a cada 420–700, `fid.nvoWring` (torce a ponta do
  cabelo e ela pinga) a cada 360–600.
- `react`: `pop 1`, `arms 1.1`, `guard 1`, `splat 0.8`. `moves`: `L1 { antic 0.2, snap 1.6 }`, `H { antic 0.8 }`,
  `SF { lead 'hip', follow 1 }`, `HB { snap 1.4 }`, `NCH { antic 1, hold 0.8 }`.
- **Vapor no desenho.** `hooks.pre` só **encolhe** a pose no `NVV` (troca o alvo por `nvoCloud`: joelhos no peito,
  braços fechados, cabeça baixa), e é dessa pose que sai a caixa de dano do `NVV` (`mv.hurt` vem do esqueleto). A
  troca do corpo pela nuvem é em **`draw-nevoa.js`**: se `F.st === 'attack' && F.mv === 'NVV'`, desenha a nuvem (do
  tamanho do `bodyBox` de `nvoCloud`, ±10 u) e a haste e **não** desenha o corpo. Teste: a caixa do `NVV` e a nuvem
  desenhada coincidem. `hooks.skel`: na Chuva, estica o corpo no sentido da queda (teto de 14%); `hooks.react`: a
  copa solta gotas.
- Poses assinatura: `nvoReady` (sombrinha no ombro de trás, mão da frente aberta de palma para baixo, sentindo a
  chuva), `nvoAlert`, `nvoBoil` (curvado, vapor saindo), `nvoCloud`, `nvoDrop` (punho para baixo), `nvoKneel`
  (Dissipado), `nvoMeditate` (Fogo Interior); reações do rival em `GENERIC_ANIMS`: `nvoScald` (abana o corpo
  escaldado, nos acertos em Fervura) e `nvoBlind` (`KCB`).
- **Entrada**: uma garoa fina cai num ponto do palco, as gotas se juntam e ele condensa nela já de sombrinha fechada
  no ombro; torce o cabelo. **Vitória** (sem lótus): abre a sombrinha de lado, a chuva para só em volta dele e o 霧 se
  escreve nas gotas que caem da borda.

**Som (`sfx-nevoa.js`).** Gota em papel oleado, chiado de vapor, chaleira, chuva fina, contas, gongo do templo:
`nvoDrip`, `nvoSpray`, `nvoMist`, `nvoHiss`, `nvoBoil`, `nvoVapor`, `nvoCondense`, `nvoDrop`, `nvoGutter`, `nvoOpen`,
`nvoShut`, `nvoBeads`, `nvoTummo`, `nvoKettle`, `nvoCold`, `nvoAbsorb`, `nvoRipple`, `nvoXBoil` … `nvoXPalm`.

**IA** (`AI_PLUS.nevoa` + `aiHook`, modelo `nauAiHook`). Calor ≥ 50 e rival a 200–480 (ou atirando): ferve; no
Vapor pilota para `y ≈ -200` sobre o rival e condensa com `L` (`|dx| < 40`), `H` (rival parado) ou `S` (longe).
Calor < 35 e rival a mais de 380: Fogo Interior. Anti-aéreo `SU` com calor; rival na guarda: `HB`.

**Cuidados.**
- Nada dele fica no chão: gota, garoa e anel d'água somem com respingo (poça é da Iara). `startMove` em script só no
  quadro 12 do `SD`/`JSD` e no 150 do `NVV`. A regra de `grav`/forma abre o `afterState`; fim de round zera tudo.
- `NVV`, `NCL`, `NCK`, `NCH`, `NCS`, `NSB`, `NSE` são golpes extras: todos com `name` em português e `desc` nos que
  aparecem no grimório; `node tools/strings.mjs nevoa` sem órfãos.
- Testes: todo golpe acerta o oponente parado (`SD`, `SB`, `HD` e `JSD` têm golpe próprio). O teste do Vapor cobre
  custo, exigência de custo + 10, dreno, absorção (corpo e projétil), recusa do `cine`, Dissipado (pose, `y`, `grav`),
  Sereno, trilha de 6, chuva da fila depois de uma interrupção, `grav` 1 em todo o `NCS` (desce reto, sem planar) e
  ao ser atingido no `NVV`, histerese da
  Fervura e um só apito em 120 quadros; nos slots 0 e 1, com a mesma semente.
- `Puppet` (`env.M === null`): calor 40 e forma `agua` por padrão; `F.ib` checado; `aux` em 0…1; `NaN` → `ready = false`.
- Seleção real: os quatro monges lado a lado a 30% (S magro, corcunda baixo, prumo largo, alto inclinado no vento). Meça no `equilibrio`: acima de
  60%, baixe primeiro o calor da trilha (+2 → +1) antes de mexer em dano.

## O que muda em relação ao kit antigo

- Não havia kit: `nevoa` é id novo (fase 0); entra no `ROSTER_ORDER`, no `HOME_STAGE` (`temple`) e na aba MONGES.
- Tudo é novo: calor do corpo, três formas, Vapor pilotado, trilha que vira chuva, sombrinha anil e chaleira. Da
  Ordem herda só a linguagem visual comum (túnica, faixa, mala, pés enfaixados, selo nas costas).

## Notas da revisão

- Aceitas todas as correções. O `LC` mantém a copa sobre o rival (não sobre ele): é tigela inclinada na altura do
  rival, não disco na cabeça. O vapor do hálito fica com o Gelo; a Névoa troca o gesto por torcer o cabelo.
- Checagem cruzada das oito fichas: paleta passada para anil (longe do Gelo e do Ipupiara); o ↑ + especial virou
  subida do corpo (não é mais coluna à frente, que já é do Gelo e do Vento); o `NCS` não plana mais (planar é da
  Chapeuzinho) e a copa é "biombo" ou "escudo", nunca "vela" (assinatura do Vento); as descrições dos outros monges
  foram alinhadas às fichas deles.
