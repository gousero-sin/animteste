# hex — Feiticeira do Caos

Refeito do zero no motor 4.5 (versão final)

- **short** `CAOS` · **glyph** `骰` (dado) · **prefixo** `fcx` (o `hxc` da tabela do plano colide: `HXC_*`/`hxcOff` do
  kit antigo e `bhXCall`/`bhXCross` do BlackHoly casam em `rg -i`; `rg fcx|FCX|Fcx` em `src tools tests docs`: 0;
  **integração**: trocar `hxc` por `fcx` na linha do `hex` da tabela de `docs/plano-versao-final.md`) ·
  **arma do rig** `sigil` (a carta-lâmina que sai do maço da mão da frente) · **aba** ARCANOS · `engine: 4.5`
- **Atributos**: `hp: 980`, `walkF: 270`, `walkB: 235`, `run: 640`, `weight: 0.9`, `jumpV: 1320`, sem `glide`.
- **Fica do antigo** só o `id`, o nome, o carmesim e ser feiticeira do caos; nada de Entropia, Véu, levitação ou fendas.
- **Conceito.** A feiticeira que aposta. O caos dela é a sorte, e a sorte está **na mesa, à vista dos dois**: dois
  dados de sangue que viram de face por regras que qualquer um conta. Crupiê e jogadora ao mesmo tempo, vendada como a
  Fortuna: conta os acertos e joga os dados quando a mesa está boa.
- **Silhueta** (lê a 30%: venda + saia em prato de gomos + dois cubos grandes nos ombros). Alta, ereta, cintura fina, salto
  agulha com passo de passarela (pisa e o salto estala). **Venda carmesim** com duas pontas longas que voam para trás.
  Cabelo curto preto-vinho, reto e assimétrico. Corpete de obsidiana com cordão de ouro, ombros nus, **luvas de ópera**
  até o cotovelo. **Saia-roleta**: até o joelho, **armada em prato** (crinolina chata e larga: a borda sai quase
  horizontal do quadril e quase não cai), **8 gomos** (carmesim e obsidiana), barra larga de ouro velho; pernas e salto
  ficam à mostra. Lê como disco ou roleta, **nunca como sino** (o sino até o tornozelo é a capa da Chapeuzinho, na
  mesma aba ARCANOS), e já prepara a pose `fcxWheel`. Brincos de dado. Na mão da frente, um **maço fechado** de onde a carta de cima desliza como navalha; a
  mão de trás fica aberta, dedos que chamam os dados. Nada de leque de cartas (é a mão do Constantino).
- **Peças físicas** (`draw-hex-rig.js`, `look.attach`):
  - **Dois dados** em `OrbitSwarm` de 2 corpos (raio 50, um em cada ombro, fora de fase), cubos de **32 u** em
    perspectiva leve (face + fatia do topo), contorno de tinta `#120a0e` de 2,5; **pintas de raio 4,5** com contorno.
    **Rubro**: vidro granada quase opaco (alfa 0,92), borda escura, pintas de osso. **Negro**: obsidiana, pintas
    carmesim acesas. Ao mudar de face o dado **tomba 90° em 8 quadros** e um **número grande** (28 px na escala 1)
    sobe 30 quadros acima dele. Sem hitbox. Lidos de `F.fcxDie` (no `Puppet`, sem `F.fcxDie`: [1, 4]).
  - **Pontas da venda**: duas `PhysRope` de 9 nós saindo da nuca, leves, com vento; chicoteiam ao apanhar.
  - **Saia-roleta**: `look.cloth` tipo `waist`, `cols: 8`, `rows: 3`, `tatter: 0`, curta (`len` ~42, borda no joelho) e
    larga (`w` ~64), `flare` no máximo da casa (~1,1) e `lift` alto, para a borda ficar quase na horizontal como prato
    armado; pouca queda e pouco vento (crinolina não balança como pano solto). O desenho pinta os gomos e a barra.
    **Disco** só na pose `fcxWheel` (SU, KCB e supremo): o pano é escondido e o draw pinta uma **elipse própria de 8
    setores** (raio 70, achatada 0,28, girando pelo `F.af`) presa ao quadril; na saída, o pano volta com
    `cloth.ready = false` (recomeça do repouso, sem salto nem NaN).
  - **Maço e carta-lâmina**: maço rígido na junta `sigil`; o canal `aux` (0 fechado, 1 carta para fora como lâmina de
    44 u) desenha a carta de cima saindo. Verso carmesim com fio de ouro, frente osso, **contorno de tinta**.
- **Paleta.** Carmesim `#c8143f` (principal), obsidiana `#0d0b10`, ouro velho `#b07a26` (em quantidade: barra, cordão,
  bordas do maço), osso `#efe3cf` só nas pintas e frentes de carta. `accent: '#e0174f'`, `ghost: '#ffc6cf'` (fio rosado
  de borda, a assinatura dela), `tint: '#5e0c26'`, `glowRGB: '255,70,120'`, `smearRGB: '200,20,63'`. Corpo quase preto,
  contorno `#120a0e`, fio de luz **rosado** nas bordas do corpete, da saia e da venda. Mais rosa e ouro que o Ceifador
  (sangue puro) e o Constantino (carmesim e osso): conferir na captura da seleção lado a lado com os dois.
- **Papel.** Média distância, fichas, cortes e contagem; perde para quem muda o Negro e pune os dados fora da mão.

## Mecânica: O Lance (estado em `src/moves/hex.js`)

- **Dados** `F.fcxDie = [rubro, negro]`, faces 1 a 6, **começam cada round e cada volta em [1, 4]**. Nenhum acaso: só
  mudam por estas regras, sempre desenhados no corpo e na HUD.
- **Rubro +1** (6 volta a 1) quando um golpe **dela acerta** (`onContact`, `r === 'hit'`, sai cedo se `h.cine`). Uma
  vez por golpe: marca `F.fcxCountAt = F.mvAt`; projéteis levam `P.fcxAt = F.mvAt` no disparo e contam pela mesma
  marca (os dois `fcxDie` do SD e qualquer rajada contam no máximo 1). Cada etapa de sequência é um golpe; um combo
  fluido inteiro conta 1. Bloqueado não conta. O `X` e o resultado do SD não contam.
- **Negro +1** quando um golpe **do rival acerta nela ou ela bloqueia** (`onDefend`, `r` em `hit`/`block`, sai cedo se
  `h.cine`), uma vez por golpe dele (`F.fcxFoeAt = A.mvAt`, projétil pelo `P.fcxFoe` gravado na primeira vez).
- **Fichas na mesa** `F.fcxBet` (0 a 2): sobe a cada Rubro +1 vindo de acerto, zera na volta dos dados. Uma dupla só
  **vale** com as duas fichas; com menos, é **dupla fria** e o SD a joga como Lance Simples.
- **Dupla** quando `rubro === negro`; sai **na face do Negro**. Faltam `(negro − rubro) mod 6` acertos dela.
  **Sete** quando `rubro + negro === 7`.
- **Avesso** (`SB`) vira **os dois dados** para a face oposta (`7 − rubro`, `7 − negro`), como dados de verdade. Não
  cria nem desfaz dupla e mantém o Sete; o que faz é **inverter a conta** (faltam `k` vira faltam `6 − k`) e trocar a
  face-alvo por `7 − negro`. Recarga 300 (`F.cd.SB`).
- **Conta, a partir de [1, 4]** (nenhum par quente sai com menos de 2 acertos dela; quem defende só move o Negro):

| quer | caminho mais curto | acertos dela |
|---|---|---|
| Quadras (4·4) | acerta 3 | 3 |
| Ternos (3·3) | Avesso → [6, 3], acerta 3 | 3 |
| Quinas (5·5) | leva/bloqueia 1 → [1, 5], acerta 4 | 4 |
| Senas (6·6) | leva/bloqueia 2 → [1, 6], acerta 5; ou leva 3 → [1, 1] fria, acerta 1, Avesso → [5, 6], acerta 1 | 5 ou 2 |
| Duques (2·2) | leva/bloqueia 1 → [1, 5], Avesso → [6, 2], acerta 2 | 2 |
| Ases (1·1) | leva/bloqueia 2 → [1, 6], acerta 1, Avesso → [5, 1], acerta 2 (sem Avesso: leva 3 e acerta 6) | 3 |

- **Por que não é feitiço em estágios.** Nada sobe sozinho nem tem faixa: o resultado sai de uma combinação que **os
  dois mexem** (ela o Rubro, ele o Negro, o Avesso inverte), e **nenhum par é mais forte que outro**: cada um é uma
  ferramenta de outro tipo com valor parecido (~70 a 75). Os outros especiais nunca leem a mesa.
- **Jogar os Dados** (`SD`) gasta o lance: os dois dados saem como `PROJ.fcxDie`, lidos no quadro do arremesso. Fora da
  mão, `F.fcxAway` conta 90 quadros (20 se foi Sete); voltam em [1, 4] com `fcxBet = 0`. `canStart` recusa SD e SB.
- **Azar** (`F.fcxJinx`, até 420 quadros ou um golpe; zera no round): o próximo golpe do rival que a acertaria
  **escorrega inteiro**. `absorbHit` devolve `true` só se ela está em `idle`, `walk`, `run`, `dash`, `attack`, `air`,
  `land` ou `brake` **e não bloqueando** (repete a regra de `isBlocking`, `combat.js:91`, que não é exportada: no chão,
  `block`/`blockstun` ou `held(D, IN.BLOCK)` em `idle`/`walk`/`land`/`brake`); nunca em `hitstun`, `juggle`,
  `blockstun` nem com `h.cine`/`h.grab`. Golpe: `A.hitMask = 0x7fffffff; A.connected = true` (como o `doCounter`), e o
  golpe dele termina no vazio, sem pose nova. Projétil: `killProj`. E `A.lockHandT = max(A.lockHandT, 40)`; se
  `!(A.moveT > 0 && A.moveK < 0.6)`, `A.moveK = 0.6; A.moveT = 40`.
- **Resultado do lance** (cada `fcxDie` quica duas vezes e acerta uma vez):

| mesa | nome | tipo | o que acontece | dano |
|---|---|---|---|---|
| sem dupla quente nem Sete | **Lance Simples** | dano | os dois dados rolam e batem, `8 + 4 × face` cada | 28 a 64 |
| soma 7 | **Sete da Sorte** | tempo | sete fagulhas caçam em linha; dados de volta em 20 | 7 × 7 |
| 1·1 | **Olho de Cobra** | defesa | olho negro no chão, batida leve, ela ganha **Azar** | 20 + 20 |
| 2·2 | **Par de Duques** | perseguição | quatro dadinhos ricocheteiam chão e parede | 4 × 18 |
| 3·3 | **Par de Ternos** | controle | gaiola de fios que **prende** (abaixo) | 20 + 20 + 24 |
| 4·4 | **Par de Quadras** | chão | dois blocos caem de cima; o segundo quica (`gb`) | 30 + 40 |
| 5·5 | **Par de Quinas** | parede | dez pintas viram agulhas; a última leva à parede (`wb`) | 8 × 9 |
| 6·6 | **Par de Senas** | barra | dado gigante rola por cima dele duas vezes; +20 de barra | 24 + 30 |

- **Gaiola do Terno.** Os três acertos têm `stun: 50`, `noScale: true`. No acerto ela guarda `F.fcxCage = {x, y, t: 50}`
  e, no `onTick` **e** no `afterState` dela, reescreve `O.x`, `O.y`, `O.vx = O.vy = 0` e `O.grav = 0` (a gravidade do
  `integrate` não o arrasta, venha ele antes ou depois dela). Solta, com `O.grav = 1`, no que vier primeiro: 50
  quadros, ela em `hitstun`/`juggle`, ou ele fora de `hitstun`/`juggle` (recuperou no ar). **Um Terno por queda**:
  `F.fcxCageUsed` só limpa quando ele volta ao neutro ou ao chão derrubado.
- **HUD.** `look.hudDraw`: os dois dados com faces grandes (Rubro à esquerda, Negro à direita), entre eles a régua de
  seis casas com o "faltam" aceso e **duas fichas** de ouro (acesas = `fcxBet`); fora da mão, dados em contorno com o
  arco da volta. `look.hudLabel`: `DUPLA EM n · QUADRAS`, `DUPLA NA MESA · QUADRAS`, `DUPLA FRIA`, `SETE`,
  `DADOS NA MESA`, `AZAR`.
- **Espelho.** Cada Feiticeira tem os próprios dados; o acerto de uma sobe o Rubro dela e o Negro da outra (ganchos de
  atacante e de defensor), e o Azar de uma vale contra a outra. Igual no slot 0 e no slot 1.

## Especiais (`src/moves/hex-special.js`)

| comando | golpe | s/a/r | o que faz |
|---|---|---|---|
| especial | **Ficha de Sangue** | 12/4/22 | Peteleco de polegar: uma ficha de cassino carmesim e ouro voa girando de chapa, reta (`PROJ.fcxChip`, 860 u/s), 34, meia altura |
| → + esp. | **Embaralhar** | 10/20/22 | Avança 170 num rio de cartas que passa pelo rival: três cortes (16, 16, 22); o último empurra |
| ↓ + esp. | **Jogar os Dados** | 14/6/26 | Agacha e joga os dois dados por baixo, como no jogo de rua; resultado pela tabela |
| ↑ + esp. | **Roda da Fortuna** | 4/22/26 | Anti-aéreo: saia em disco (`fcxWheel`), sobe girando; acertos nos quadros 5, 10, 15, 22 (12, 12, 14, 22), lança. Invulnerável 1 a 6 |
| ← + esp. | **Avesso** | 8/6/18 | Bate a palma no ar como numa mesa: os dois dados viram (quadro 8); onda curta (10, `kb: [260, 0]`). Recarga 300 |
| ↓ + pesado | **A Casa Sempre Ganha** | 16/10/24 | Bate o salto; o aro de ouro da roleta sobe do chão à frente: baixo, dois acertos (20, 44), derruba e quica (`gb`) |
| ← + pesado | **Rapa da Mesa** | 12/14/24 | Varre baixo com o braço como o rodo do crupiê; um rodo de luz dourada o engancha (`pullTo: 90`) e ele cai sentado **na frente dela** (52, derruba, sem trocar de lado) |
| no ar: esp. | **Carta Cravada** | 8/4/16 | Uma carta grande desce em diagonal (`PROJ.fcxCard`), acerta 20 e crava no chão: fica 30 quadros como lâmina e acerta baixo uma vez (16) |
| no ar: ↓ + esp. | **Ficha Caída** | 6/16/14 | Desce em diagonal de salto agulha, pernas juntas (24, por cima); ao pousar, uma ficha rola 160 à frente e acerta baixo (18). `landEnds`, `landLag: 14`, sem quique |
| supremo | **Roleta Carmesim** | — | `CINE.fcxRoulette`, abaixo |

Golpes de corpo: `L1` Corte de Carta, `L2` Dorso da Luva, `H` Maço Fechado (o maço como martelo), `HF` Estocada de
Ás, `HU` Virada de Carta (lançador: 48, `stun: 36`, `kb: [60, -1150]`), `K` Salto Agulha, `KD` Rasteira de Saia, `LF`
Passo de Crupiê, `LU` Corte para Cima, `LD` Ficha no Tornozelo, `LB` Cartada de Costas, `KF` Coice de Salto, `KU`
Joelho de Valete, `KB` Giro de Saia (a saia gira de lado, sem disco), `JL` Carta que Cai, `JK` Salto que Desce, `JH`
Maço de Cima, `JLD` Naipe Cadente, `JHD` Martelo de Copas, `JKD` Pisão de Agulha. Etapas 2: `LF2` Segunda Carta,
`LD2` Ficha Rasteira, `LU2` Carta ao Alto, `LB2` Volta do Maço, `K2` Salto Duplo, `KF2` Passo de Tango, `KD2` Pega da
Saia, `KU2` Valete Sobe, `KB2` Meia-Volta.

## Dez combos fluidos (peças em `src/fx/hex-combo.js`; cada um é uma cena)

| id | nome | acertos | coreografia | fim | total |
|---|---|---|---|---|---|
| `LC` | **Mão Cheia** | 5 | Dá cinco cartas no peito dele, uma por acerto (viram no ar), estala os dedos e as cinco estouram em fila | empurra | 120 |
| `LCF` | **Sequência Real** | 5 | Avança dando 10, valete, dama, rei e ás numa linha reta; o ás é uma lâmina grande | parede (`wb`) | 128 |
| `LCD` | **Puxar o Pano** | 4 | As cartas deslizam sob os pés dele como toalha; ela puxa, ele gira de cabeça para baixo | chão (`gb`) | 118 |
| `LCU` | **Castelo de Cartas** | 5 | Um castelo cresce sob ele andar por andar e o ergue; ela sobe pela lateral e corta de cima; o castelo desaba | do alto ao chão (`akb` ↓ + `gb`) | 130 |
| `LCB` | **A Carta Escolhida** | 4 | Mostra uma carta, ele olha (acerto leve), ela a some na manga e a tira do chão sob o pé dele: a carta vira alçapão | cai sentado à frente dela | 124 |
| `KC` | **Dança do Salto** | 5 | Cinco chutes no ritmo da bola da roleta (tique, tique, tique-tique, TAC); a saia balança um gomo por chute; o TAC pisa o pé dele | tonto em pé (`stun` 40) | 140 |
| `KCF` | **Carta na Manga** | 4 | Três coices avançando; no quarto, uma carta sai da luva, cresce e o corta de baixo para cima | lança alto (abre juggle) | 136 |
| `KCD` | **Ficha que Gira** | 4 | Rasteira; ele roda de pé no chão como ficha, cada vez mais deitado, e ela o chuta na hora em que tomba | rola longe pelo chão | 132 |
| `KCU` | **Lance Alto** | 5 | Joelho que lança; ela joga um dado de luz para cima, salta, chuta-o duas vezes no ar e **aposta** o rival na diagonal | parede alta (`wb`) | 146 |
| `KCB` | **Roda Viva** | 5 | Giro; a saia abre em disco (`fcxWheel`) e o pega como a bola na borda: ele dá uma volta inteira em torno dela | solto do outro lado | 138 |

Todos com `multi`, `cancel: ['X']`, `cw` no fim, último acerto `big: 2`, `stop` 9 a 10; cartas e saia batem por caixa
(`box`) presa ao corpo dela, rival a 90 a 140 dela nos que o seguram, nunca encostado na mão. Só o KCB troca de lado.

## Supremo: Roleta Carmesim (`CINE.fcxRoulette`, 300 quadros, eventos `fcxX*`)

- 0: o `X` acerta de perto (estalo de dedos, 12, agarrão de cinemática). 10 a 50: `Kairos.grade` carmesim, vinheta;
  ela **levanta a venda pela primeira vez** (olhos: duas pintas de ouro); o chão vira uma roleta enorme vista de cima
  em perspectiva (elipse de 760, 37 casas carmesim e obsidiana e o zero de ouro), girando; a saia dela abre em disco.
- 56: ela o lança na borda: ele é a bola (`fcxBall`, encolhido). Sete batidas de casa em casa, cada vez mais espaçadas
  como a bola freando: quadros 70, 82, 96, 112, 130, 150, 172, 13 cada (91).
- 180 a 226: a bola espirala e cai na casa **igual à soma dos dados** (dados fora: o zero). O número acende grande.
  `CINE.fcxRoulette.step` aplica no quadro 228 **4 por ponto da soma** (8 a 48; `D.hp = max(1, …)`, como o Ceifador
  colhe na cinemática) e mais 30 se havia **dupla quente** (aí os dados voltam a [1, 4]; sem ela, ficam).
- 236: a casa explode numa coluna carmesim que o arremessa (160, `kb: [520, -980]`, `big`, `wb`).
- Total base **12 + 91 + 160 = 263**; com a mesa, até 341. A venda volta ao lugar e fecha a cena (270 a 300).

## Movimento (perfil 4.5, `draw-hex-motion.js`)

`weight: 0.85`, `snap: 1.5`, `antic: 0.35`, `over: 0.35`, `follow: 0.6`, `lead: 'hand'`, `arc: 0.75`, `squash: 0.25`,
`hold: 0.5`. `blend`: `'idle>walk': 6`, `'attack>idle': 9`, `'*>hitstun': 2`, `'air>land': 4`.
- Mão rápida (cartas estalam), corpo elegante que vem atrás; nada de flutuar. Parado (`fcxReady`): ereta, quadril para um lado, o maço na altura do queixo com a carta meio fora, mão de trás no
  quadril; bate o salto devagar. `idle.shift` com troca de quadril marcada (amp 7, período 6).
- Alerta (`fcxAlert`): a carta-lâmina sai inteira diante da boca, joelhos dobram. Andar: passarela, um pé na frente
  do outro (`loco.sway: 6`), salto que estala. Correr: segura a saia com a mão de trás.
- Freada (`fcxBrake`): gira no salto, a saia passa e volta. Ar: `fcxRise` (saia presa entre os joelhos, braços para
  cima), `fcxApex` (um quarto de giro, saia em prato bem aberta, **sem disco**), `fcxFall` (pernas juntas, pontas), `apexV: 260`.
- Gestos: `fid.fcxRiffle` (embaralha em ponte entre as mãos), `fid.fcxCut` (corta o maço com uma mão só),
  `fid.fcxTap` (peteleco num dado, que gira sem mudar de face), a cada 300 a 560 quadros, com semente.
- `react`: `pop: 1.1`, `arms: 1`; ao apanhar, as pontas da venda chicoteiam e duas cartas caem do maço (efeito).
- `moves`: `SD` `{ antic: 0.9, lead: 'hand', hold: 0.7 }` (o arremesso por baixo, agachada, é o gesto que todos têm de
  reconhecer); `H` `{ antic: 0.8, over: 0.5, lead: 'chest' }`; `L1` `{ antic: 0.15, snap: 1.8 }`.
- `hooks.pre`: com dupla quente na mesa, a guarda troca para `fcxSure` (queixo erguido, maço baixo: ela sabe).
- **Intro**: corta o maço com uma mão, as cartas voam em arco e voltam; os dois dados caem do alto e pousam nos ombros.
  **Vitória**: tira a venda, sopra o dado Rubro na palma e o deixa cair mostrando seis.
- Reações do rival em `GENERIC_ANIMS`: `fcxBall` (encolhido, na roleta) e `fcxCaged` (Terno). O Azar não tem pose.

## Som (`src/audio/sfx-hex.js`, tudo com prefixo)

Papel, feltro, osso no vidro, a roleta. `fcxFlick` (carta estalando), `fcxRiffle`, `fcxHeel` (salto no piso),
`fcxDeck` (maço seco), `fcxChip` (ficha girando, tinido de argila), `fcxTick` (face que muda: dois cliques), `fcxThrow`,
`fcxBounce` (dado em madeira), `fcxSeven`, `fcxPair` (sino curto em tom menor), `fcxCold` (o mesmo sino abafado),
`fcxFlip` (Avesso: palma e dois dados virando), `fcxJinx` (gongo invertido), `fcxWheel`, `fcxRake`, `fcxXSpin`,
`fcxXClick` (bola na casa, sete vezes), `fcxXDrop`, `fcxXBlast`.

## IA (`AI_PLUS.hex` e `aiHook` em `hex-special.js`)

Joga os dados com dupla quente ou Sete; usa o Avesso quando ele deixa "faltam 1 ou 2"; com "faltam 1 ou 2" prefere
golpes isolados, com 3 ou mais combos fluidos; com os dados fora fica longe com a Ficha de Sangue até voltarem.

## Cuidados

- Contagem só por golpe (`mvAt`), nunca por acerto do `multi` nem por projétil solto. Testes (`tests/hex.test.mjs`):
  três golpes que acertam dão [4, 4] quente; um bloqueio dela sobe o Negro; o `X` do rival e o dela não mudam os dados;
  três dados de uma rajada contam 1; o Avesso em [1, 6] dá [6, 1] (Sete continua Sete); dupla com `fcxBet < 2` sai
  como Lance Simples; a gaiola solta quando ele se recupera no ar e devolve `O.grav = 1`.
- Azar: anula o golpe **inteiro** (`hitMask` cheio), não age com ela em `hitstun`/`juggle`/`blockstun`, não come
  bloqueio, não encurta uma lentidão mais forte. `moveT` sempre junto de `moveK` (`fighter.js:713`).
- A gaiola só reescreve `x`, `y`, `vx`, `vy` e `grav`, campos que o rival já tem. `draw-*` lê `F.fcxDie`, `F.fcxAway`,
  `F.fcxBet` e `F.fcxJinx` com guarda (`Puppet`: `env.M === null`, sem `F.ib`); tombar o dado e o número no ar são
  só apresentação (face comparada com a do quadro anterior na vista). Capturas a 30%, cenário diurno e escuro: a face
  dos dois dados tem de ser lida sem a HUD.
- Apague as sobras do kit antigo: `HEX_*`, `HXC_*`, `hxc*`, `hexFit`, `hexPoses`, `hexHeld`, `hexWrung`, `F.hexEnt`,
  `hexCast`, `src/fx/hex-cine.js` antigo. `tests/hex-*.test.mjs` antigos: apagar e trocar por `tests/hex.test.mjs`.
  Equilíbrio: acima de 60%, baixe primeiro o Lance Simples e o Sete; o Azar nunca passa de 420.

## O que muda em relação ao kit antigo

- Mecânica: Entropia (Ordem/Desordem/Caos, feitiço que muda de forma, Refluxo, Colapso) → **O Lance**: dois dados à
  vista que viram por contagem dos dois lados, fichas na mesa, Avesso que inverte a conta, pares de tipos diferentes.
- Corpo: flutuante de manto rasgado → vendada, salto agulha, corpete, luvas, saia-roleta em prato de 8 gomos até o joelho, maço com
  carta-lâmina, dois dados grandes em órbita; ela pisa no chão.
- Golpes: orbes, fendas e espelhos → fichas, cartas, maço, salto, rodo de luz e dados; dez combos de mesa de jogo.
- Supremo: Ruptura da Realidade → Roleta Carmesim (ela tira a venda; o rival é a bola; a soma escolhe a casa).
  Sons: vidro e vazio → papel, feltro, fichas, dados e roleta. Prefixo novo `fcx` em tudo (não `hxc`).

## Notas da revisão

- Avesso: opção (b) mais as duas fichas, que já fecham o atalho; (a) e (c) ficaram desnecessárias. Pares: opção (a);
  a (b) foi descartada para os golpes normais nunca lerem a mesa. Leque trocado por maço para afastá-la do Constantino.
- Checagem cruzada: a saia em sino até o meio da canela lia, a 30%, igual à capa em sino até o tornozelo da
  Chapeuzinho (mesma aba ARCANOS). Virou saia em prato até o joelho (crinolina chata, pernas e salto à mostra), que lê
  como roleta e prepara o `fcxWheel`. O prefixo continua `fcx`; a tabela do plano ainda diz `hxc` e a integração troca.
