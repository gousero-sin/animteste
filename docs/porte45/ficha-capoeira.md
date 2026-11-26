# capoeira — Mestre da Ginga

Porte para o motor 4.5 com revamp quase completo (`docs/Next-plan.md`, Frente B). Categoria **MARCIAIS**. Ficam o
`id`, o nome, a aba, o tema e a **ideia central**: Malícia, fintas que leem a guarda, esquivas que contam.

- **short** `GINGA` · **glyph** `舞` (o de hoje) · **prefixo** `gng` / `GNG` (livre em `src`, `tests`, `tools` e
  `index.html` como início de identificador, conferido em 25/11/2026 e pela crítica; sem distinção de caixa só
  aparece no meio de `mgnGlow` e afins) · sem arma (`weapon: null`) · `engine: 4.5`. O prefixo `cp`/`CP_` some.
- **Tamanho previsto: cerca de 205 KB** (faixa 160 a 260; hoje 138 KB): simulação 95, desenho 40 (rig 9, corpo
  19, movimento 12), efeitos 45, sons 9, testes e capturas 16. Referências 4.5: Koi 222 KB, Kane 248 KB.
- **desc** (`CHAR_DEFS`, sem a palavra "motor"): *'Nunca fica parado: a ginga é a guarda dele. A finta faz uma
  pergunta e a resposta depende de você: guarda fechada leva rasteira, golpe solto passa no vazio e volta em chute.
  Cada resposta gasta Malícia; esquivar de verdade a devolve. Bloquear o deixa sem malícia.'*
- **Conceito.** Um mestre de roda que não disputa força: pergunta. Todo golpe grande dele começa como ameaça honesta
  e, no meio do gesto, ele olha o que o rival fez com ela. O jogador **ganha por esperteza**; o rival **aprende a
  não responder**.
- **Silhueta** (lê a 30%: **triângulo baixo de pernas abertas + calça boca de sino branca + dreads e cordão pendendo
  para o chão**). Uns 40 anos, magro e seco, altura média (`rig.scale 1`, `lw 15`, `tw 17`, `hr 21`). Tronco nu, base
  larga e baixa (quadril entre −58 e −70 fora do ar), uma mão diante do rosto. Dreads grossos até o ombro, presos por
  uma faixa amarela sem pontas (faixa de duas pontas é do Rōnin). No pescoço, um **patuá**. **Calça de abadá** branca
  de boca larga, **cordão trançado verde e amarelo** com duas pontas longas, **pés descalços** (calcanhar, sola clara
  e dedos, que abrem quando o pé planta). Fitas de pulso na mão de trás. Berimbau **só nas cenas**.

**Peças físicas** (`draw-capoeira-rig.js`, `look.attach`). Regra: tudo que é solto cai para o chão **do mundo**; de
ponta-cabeça os dreads descem, o patuá bate no queixo e a barra da calça escorre. É o que vende a inversão.
- **Dreads**: 8 `PhysRope` de 5 nós, 34 u, largura 6 → 4, `grav 1500`, `damp 0.9`; três têm conta de madeira na
  ponta (pesam mais, chegam por último). Fio de luz ocre `#6b4a34`.
- **Patuá**: `PhysRope` de 6 nós, 30 u, couro cru, com um saquinho terra `#9a3b2a` de 7 u (não é mala: um só).
- **Cordão**: trança de dois fios na cintura (desenho) e duas pontas `PhysRope`, 9 nós/64 u e 7 nós/50 u, com borla.
  A ponta longa tem **três nós**, que acendem em 30, 60 e 90 de Malícia: o recurso se lê no corpo e no HUD.
- **Calça**: coxa e canela largas com duas dobras; em cada perna, uma barra de `look.cloth` tipo `strip` (osso
  `[k, f]`, `at 0.55`, `cols 3`, `rows 4`, `w 30`, `len 26`, `flare 0.45`, `grav 1400`, `wind 90`), `back` na perna
  de trás e `front` na da frente. Abre em sino nos giros e escorre na inversão.
- **Fitas de pulso**: 3 `PhysRope` de 4 nós, 18 u, na mão de trás. **`OrbitSwarm`: não usa.** **Berimbau de cena**
  (`gngBerimbau`, em `src/fx/capoeira-cine.js`): verga, arame que vibra, cabaça, baqueta e caxixi; nunca na luta.
- **Paleta** (a de hoje, limpa). Calça `#f1ebdc`, sombra `#d4cbb8`; cordão `#2f9e5b` e `#ffcf3d`; faixa `#ffcf3d`;
  dreads `#2a1a12`; poeira `#c9a36b`. `accent: '#ffcf3d'`, `glowRGB: '255,215,90'`, `smearRGB: '255,220,120'`.
  Contorno de tinta `#14110d` na calça (palco claro) e fio de luz nos dreads (palco escuro).
- **Papel e stats.** Corpo a corpo de giro e de chão, sem projétil; perna até 150; chega por baixo (rolê) e por cima
  (aú). Forte contra quem repete a defesa, fraco contra quem espera e contra agarrão. `hp 950`, `walkF 300`,
  `walkB 270`, `run 680` (era 740), `dashV 1150`, `dashF 14`, `dashInv [3, 10]`, `bdashV 1000`, `bdashF 16`,
  `bdashInv [2, 11]`, `jumpV 1400`, `jump2V 1100`, `gravity 3400`, `maxJumps 2`, `airDashes 1`, `weight 0.95`.

## Mecânica: Malícia e a Pergunta (estado em `src/moves/capoeira.js`)

Uma regra só: **a finta olha o rival num quadro marcado e o golpe que sai é a resposta ao que ele estava fazendo.**

- **Malícia** `F.gngMal`, 0 a 100; cada round começa com 30. Zera e recomeça no round novo (`F.gngRound`).
- **Pergunta.** Quatro golpes são perguntas (`gngAsk: quadro`): `SN`, `SF`, `HB` e `JS`. O corpo faz de verdade a
  primeira metade do golpe anunciado (sem fantasma: boneco-eco é da Raposa) e a perna levanta um **arco de poeira**
  no rumo da ameaça. **A leitura sai de uma sonda, não do roteiro** (o roteiro roda no passo do próprio lutador,
  `fighter.js:496`, e o slot 0 anda antes do 1, `sim.js:212-213`): no quadro `gngAsk` o golpe solta `PROJ.gngOlho`
  pelo `mv.proj` (`life: 2`, `noClash`, `noReflect`, `active() → false`, invisível); o `step` dela roda em
  `projStep`, depois de os dois andarem, chama `gngLe(M, F, O)` com o rival a até 300 e grava `F.gngLido`. O roteiro
  troca de golpe no quadro **`gngAsk + 1`** lendo só `F.gngLido`:

| leitura | o rival está | resposta | custo |
|---|---|---|---|
| `fechado` | `isBlocking(O)`, `block`, `blockstun` ou `parry` | **derruba**: agarrão curto (alcance 90), `unblock`, `kd`, dano baixo (30 a 40), não pega quem está no ar | 30 |
| `aberto` | em `attack`, do preparo ao fim dos ativos, ou com projétil dele a menos de 200 vindo | **esquiva e bate**: janela de esquiva e o contragolpe mais forte do kit (58 a 64) | 30 (a esquiva que conta devolve 25) |
| `tonto` | `hitstun`, `juggle`, `gbreak`, `parried` | **floreio**: o golpe anunciado sai com `stun` +6 e `akb` próprio (segura o combo) | 0, e rende +8 (uma vez por combo, `F.gngFloC`) |
| `livre` | qualquer outra coisa (parado, andando, pulando, caído), ou Malícia < 30 | o golpe anunciado, comum e bloqueável | 0 |

  As respostas `fechado` e `aberto` são golpes à parte (`Q**`, oito, com `hidden: true` e sem `special`: não entram
  na lista de golpes nem no selo), trocados com `startMove(M, F, id, 0)` no quadro `gngAsk + 1` (nunca no último).
- **Mandinga** (Malícia ≥ 90 na leitura). A resposta custa 45, dá 15% a mais de dano (`modHit`) e **lê de novo**:
  outra `gngOlho` no quadro 4 da resposta e, no 5, se o rival trocou de `fechado` para `aberto` (ou o contrário),
  ela troca uma vez para a outra resposta. É a única forma de punir quem solta a guarda para bater no meio da finta.
- **Esquiva que conta** (`absorbHit`). Enquanto `F.gngEsqT > 0`, o golpe de corpo que encostaria nele é consumido
  (`A.hitMask |= 1 << h.idx`, como em `destiny.js:107`, **sem** `A.connected = true`: o rival não cancela em cima da
  esquiva) e rende **+25**; projétil rende +12 (o motor tira um acerto dele: o de um acerto some, o de vários perde
  um e segue). Uma vez por golpe dele (`F.gngEsqAt === F.mvAt`). Nunca absorve agarrão (`h.grab`) nem `cine`; as
  esquivas grátis (`SD`, `SB`) são baixas e também não absorvem `h: 'low'`. O aú do dash fica só com o `dashInv` do
  motor e não rende. Ganhos pequenos: +3 por golpe comum que acerta (`onContact`, `hit`), +12 por aparo (`onDefend`,
  `parry`), até +30 na Chamada (`HD`).
- **Custos e riscos.** **Fechar a guarda custa**: −6 por golpe bloqueado (`onDefend`, `block`); é o que o empurra
  para a esquiva. **Pego na mentira**: apanhar dentro de uma pergunta, do quadro 1 ao `gngAsk`, tira 25 (`onDefend`,
  `hit`, com a marca `F.gngPergAt = F.mvAt` posta no `onStart`); a resposta só chega entre 17 e 23 quadros. **Errar
  a leitura**: a derrubada tem alcance 90 e `r` 26 no erro, e a esquiva sem golpe não devolve os 25. Quem não
  responde (recua, pula, espera) só recebe o golpe anunciado, que se bloqueia.
- **HUD.** `look.hudDraw` recebe o retângulo do medidor de especial (`hud.js:206`) e desenha, logo abaixo dele, o
  **cordão pendurado em U** (nenhum outro HUD do elenco é uma curva pendurada): preso nas duas pontas do medidor,
  barriga de 14 u, dez gomos verde e amarelo e **três nós gordos** (30, 60, 90) que balançam quando mudam.
  `look.hudLabel`: `MALÍCIA n`, `SEM MALÍCIA` (< 30), `MANDINGA` (≥ 90) e, por 40 quadros, `LEU A GUARDA`, `LEU O
  GOLPE`, `FLOREIO`, `ESQUIVOU`, `PEGO NA MENTIRA`, `CHAMADA`.
- **Ganchos.** `onTick` (round novo, `gngEsqT`, rótulos, Chamada), `onStart` (marca a pergunta), `modHit` (floreio,
  Mandinga), `onContact`, `absorbHit`, `onDefend` (bloqueio, aparo, pego na mentira; golpe com `h.cine` zera
  `gngEsqT`), `afterState` (rede: `gngEsqT = 0` fora de golpe dele), `aiHook`, e o `step` de `PROJ.gngOlho`. Nenhum
  gancho roda em cinemática alheia (`sim.js:201`). `onTaut` e `canStart` não se aplicam. Sem `Math.random()`.

| comando | golpe | `desc` (texto do jogo) | números |
|---|---|---|---|
| especial | **Finta de Martelo** | Ameaça o martelo e pergunta. Guarda fechada leva a banda; golpe solto leva o martelo de verdade. | `gngAsk` 9. `livre`: Queixada, acerto no 17, 60, alto, r 20. Respostas a partir do 10: `QNF` **Banda**: s 7, 34, `kd`. `QNA` **Esquiva de Lado**: esquiva 1–9, Martelo no 10, 62, `stun` 26 |
| → + especial | **Aú de Malícia** | Ameaça passar por cima. Guarda fechada: passa e derruba por trás. Golpe solto: o aú fecha e chuta do chão. | avança 210; `gngAsk` 10. `livre`: **Aú Batido** (para de ponta-cabeça numa mão e o pé desce), no 16, 58, alto. `QFF` **Vingativa**: `crossUp` a 70, s 8, 36, `kd`, joga para o lado de onde ele veio. `QFA` **Aú Fechado**: esquiva 1–10, Chapa de Chão no 12, 58, [420, −200] |
| ↓ + especial | **Negativa** | Desce na negativa: golpe alto e médio passa por cima. A rasteira sai em seguida. | grátis. s 3, esquiva baixa 3–16, rasteira no 18 (36, baixo, `kd`); se esquivou de verdade, 48 e `pullTo: 60`. r 18. Não esquiva golpe baixo nem agarrão |
| ↑ + especial | **S-Dobrado** | Mão no chão e as pernas sobem em hélice. | s 7, `inv` 1–6, dois acertos (24 + 38), lança [60, −1050]; apoio da mão da frente 3–20; r 24, sem Malícia |
| ← + especial | **Rolê** | Rola rente ao chão, por baixo de golpe e de projétil; colado, sai do outro lado. | grátis, recarga 40. Anda 190 em 16 quadros, esquiva baixa 3–14; a menos de 120 do rival, `crossUp` a 64. Sem golpe; `cancel` para `L1`, `K`, `KD` nos quadros 14–20; r 12 |
| ↓ + pesado | **Chamada de Angola** | Para de gingar e abre os braços diante do rival. Se ele não bater, a Malícia volta. | recarga 240. Único momento em que ele fica imóvel. Quadros 14–44: +1 de Malícia por quadro (até +30), **só com o rival a menos de 300 u** (chamada é convite: de longe não rende). Vulnerável o tempo todo; se apanha, perde o que ganhou nela e mais 10. Dos quadros 14–44, `cancel` para as perguntas e para `SD` |
| ← + pesado | **Compasso Fingido** | As mãos descem como na meia-lua. Guarda fechada: arrastão nas pernas. Golpe solto: queda de rins e dois pés. | `gngAsk` 11 (mãos no chão desde o 7). `livre`: a meia-lua atrasada, no 20, 64, alto. `QBF` **Arrastão**: s 8, mergulha, agarra as duas pernas e puxa, 38, `kd`. `QBA` **Queda de Rins**: cai no cotovelo, esquiva 2–12, chapa dupla no 13 (30 + 34), lança |
| no ar: especial | **Folha Seca** | No ar, ameaça o martelo. Guarda fechada embaixo: tesoura no pescoço. Golpe solto: mortal para trás e pisão. | `gngAsk` 7. `livre`: Martelo Voador, no 13, 46. `QJF` **Tesoura**: s 8, as pernas fecham e torcem, 40, `kd`, só em rival no chão. `QJA` **Mortal de Folha**: esquiva 1–10, `vy` freado em 220, Pisão no 16, 50, `gb` |
| no ar: ↓ + especial | **Chapéu de Couro** | Mergulha girando com o calcanhar. | s 8, mergulho a 55° (1150 u/s), 44, alto, `gb`; pouso com a mão no chão, `landLag` 12 |
| supremo | **Roda ao Pé do Berimbau** | A roda se fecha, o berimbau chama e o jogo termina num aperto de mão. | `CINE.gngRoda`, abaixo |

**Golpes de corpo** (s/a/r · dano · `stun` · alcance · altura A/M/B · notas). "Apoio" = mão presa no chão (ver
Movimento). Dano de leve 26 a 40, chute 28 a 46, pesado 58 a 72.

| id | nome | dados | id | nome | dados |
|---|---|---|---|---|---|
| `L1` | Galopante | 5/3/10 · 28 · 16 · 105 · A · mão aberta na orelha | `L2` | Godeme | 6/3/12 · 32 · 17 · 110 · A · dorso da outra mão |
| `H` | Meia-Lua de Compasso | 13/5/22 · 72 · 24 · 150 · A · apoio das duas mãos 7–26; carga: 96, quebra a guarda | `HF` | Bênção | 11/4/20 · 66 · 24 · 150 · M · [760, −120], `wb` |
| `HU` | Armada | 10/5/22 · 58 · 28 · 130 · M · [70, −1100], `jc` | `K` | Martelo | 6/4/12 · 34 · 17 · 135 · A |
| `KD` | Rasteira | 8/5/18 · 36 · — · 140 · B · `kd`; apoio da mão da frente 3–19 | `LF` | Cabeçada | 8/4/16 · 40 · 20 · 120 · M · avança 70 |
| `LU` | Escala | 7/4/15 · 34 · 18 · 100 · A · palma no queixo, [50, −640] | `LD` | Cutelo de Cocorinha | 6/3/12 · 26 · 15 · 110 · B · agachado |
| `LB` | Telefone | 5/4/15 · 34 · 18 · 90 · A · duas palmas nas orelhas, recua 40 | `KF` | Chapa de Frente | 9/4/17 · 44 · 20 · 150 · M · [420, 0] |
| `KU` | Meia-Lua de Frente | 8/5/20 · 40 · 22 · 120 · A · [40, −880] | `KB` | Coice de Mula | 10/4/19 · 46 · 20 · 140 · M · de costas, duas mãos no chão (apoio 5–18), [320, 0] |

Aéreos: `JL` Ponteira (5, 26), `JK` Chapa no Ar (6, 30), `JH` Armada Solta (9, 48, giro inteiro), `JLD` Joelhada que
Desce (6, 28), `JHD` Calcanhar de Cima (10, 50, `gb`), `JKD` Mergulho de Dois Pés (8, 40, em diagonal).
Etapa 2: `LF2` Arpão de Cabeça (42, [300, 0]), `LD2` Vassourinha (30, baixo, apoio da mão), `LU2` Salto de Escala
(36, sobe atrás), `LB2` Boca de Calça (30, `pullTo: 70`), `K2` Martelo de Trás (36), `KF2` Pisão (46, [460, 0]),
`KD2` Rasteira de Volta (32, `kd`, apoio das duas mãos), `KU2` Queixada (42, lança), `KB2` Fisgada de Calcanhar (34,
`pullTo: 80`). São **49 golpes visíveis e 8 respostas ocultas** (`Q**`); o teste de identidade conta os dois grupos.

**Dez combos fluidos** (`multi`, `cancel: ['X']`, `src/fx/capoeira-combo.js`). Cada um tem uma peça que só ele tem
e **uma pergunta dentro** (leitura `tonto`: +8 de Malícia, uma vez por combo). Nenhum repete coreografia do kit velho.

| id | nome | coreografia | fim · dano |
|---|---|---|---|
| `LC` | Compra de Jogo | Galopante, godeme; ele **vira as costas** e sai andando, a mão de trás acenando; o rival vai atrás e encontra a cotovelada do giro, e a cabeçada no peito fecha | `big: 2`, [420, −80] · 124 |
| `LCF` | Passo a Dois | Avança colado, peito a peito, três toques curtos no passo do rival; o **pé dele pisa o pé do rival** e o prende (o rival fica no lugar por roteiro); palma no queixo, solta o pé e empurra com as duas mãos | `wb` · 138 |
| `LCD` | Jogo de Chão | Nunca levanta (quadril abaixo de −40 do começo ao fim): cutelo na canela, arpão de cabeça no estômago, e a mão puxa o tornozelo enquanto o ombro empurra o joelho | `kd` · 130 |
| `LCU` | Roda-Gigante | Escala que lança; ele planta uma mão e dá **três aús no mesmo lugar**, e o calcanhar de cada volta pega o rival um degrau mais alto; o quarto é aú batido, de cima para baixo | `gb` · 148 |
| `LCB` | Por Baixo do Braço | Telefone recuando; o rival tropeça para a frente, ele escorrega por baixo do braço dele (`crossUp`), põe a perna atrás e o ombro no peito | `kd` para o lado de onde veio · 128 |
| `KC` | Cinco Pernas | Martelo, queixada, armada, meia-lua de frente e bênção, **trocando de perna a cada chute**, com um passo de ginga visível entre eles; as palmas da roda (efeito) batem em cada acerto | [640, −100] · 150 |
| `KCF` | Voo do Morcego | Chapa, martelo; ele salta e crava os dois pés no peito do rival, **usa o rival de parede** e sai num mortal para trás, pousando na negativa enquanto o outro voa | `wb` · 156 |
| `KCD` | Corta-Capim | Rasteira; das duas mãos no chão a perna gira rente ao piso três voltas inteiras: o rival pula a primeira, tropeça na segunda e a terceira o tira do chão deitado | `kd` · 140 |
| `KCU` | Escorpião | Meia-lua de frente que lança; ele planta as duas mãos de costas para o rival, a coluna arqueia e os calcanhares vêm **por cima da própria cabeça**, um depois do outro; a mola dos braços sobe os dois pés juntos | `big: 2`, [200, −1000] · 146 |
| `KCB` | Pula-Carniça | Coice de mula; o calcanhar fisga a nuca e dobra o rival; ele **salta por cima das costas dele** com a mão apoiada nelas, cai atrás e a chapa de costas manda embora | [520, −60], troca de lado · 140 |

**Supremo: Roda ao Pé do Berimbau** (`CINE.gngRoda`, 300 quadros, eventos `gngX*`, `Supreme.extra.gngRoda`). Sai de
golpe que conectou ou livre. Abertura `X`: abre os braços como na Chamada e a cabeçada entra (s 14, alcance 150, 24,
`unblock` só nesse acerto, `cine`).
- 0 a 36 (`gngXToque`): `Kairos.grade` âmbar de fim de tarde (`sat` 0,8). O berimbau aparece fincado atrás dele; ele
  toca três notas ao pé dele. Em volta sobem **nove pares de mãos batendo palma** (só mãos e antebraços em giz
  claro, sem corpos, para não parecer clone), uma palma a cada 16.
- 36 a 60: aú até o rival tonto. Depois: 60 rasteira (16) · 76 chapa de chão quando ele tenta levantar (20) · 96
  meia-lua de frente que ergue (24) · 116 armada que o gira no ar (28) · 138 aú batido que o crava (30) · 164
  meia-lua de compasso que o deixa de pé e tonto (36). O rival nunca passa de `y = −170` (abaixo do HUD).
- 176 a 226 (`gngXSilencio`): as palmas param. Ele chega numa ginga curta e **estende a mão**, como no fim de um
  jogo; o rival, tonto, estende a dele; a câmera fecha nas duas mãos (1,4). 226 (`gngXFim`): ele puxa a mão e a
  bênção entra no peito de quem vem puxado: 94, `big: 2`, `wb`. 240 a 300: as palmas voltam de uma vez e ele termina
  agachado ao pé do berimbau, a mão no chão e na testa.
- **Total 272** (24 + 154 + 94), mais `floor(Malícia / 5)` na bênção (até +20): 272 a 292. Os danos da cena são
  fixos (`cine.js:69-71`); o bônus sai no `step` da cena (`cine.js:80`, como `nevoa-special.js:234`). Depois: Malícia 0.

**Movimento (perfil 4.5, `draw-capoeira-motion.js`).** `weight: 0.8`, `snap: 1.1`, `antic: 0.75`, `over: 0.5`,
`follow: 0.9`, `lead: 'foot'`, `arc: 1`, `squash: 0.25`, `hold: 0.15` (a pausa viva mais curta do elenco).
- **Ideia.** Pêndulo, não estalo: o pé desenha o círculo e o tronco chega por último. As perguntas têm `antic: 1`,
  `hold: 0.4` (a ameaça é vendida inteira); as respostas `Q**`, `antic: 0.1`, `snap: 1.8` (vêm sem aviso).
- **Parado = ginga** (`hooks.pre`, só em `idle`, `walk` e `brake`; nunca em `attack`, `cine` ou `block`). Ciclo de
  **64 quadros**, duas bases de 32: 10 de passo (o pé que anda sobe 8 u em arco) e 22 de base (assenta e balança).
  Quatro poses: `gngBaseA` (`fF [40, 0]`, `fB [−46, 0]`, `hip [−6, −66]`, `ln 10`, mão de trás diante do rosto),
  `gngMeioA` (pés em `[14, 0]` e `[−14, 0]`, `hip [0, −60]`), `gngBaseB` (as pernas trocam: `fF [−46, 0]`,
  `fB [40, 0]`, braços invertidos) e `gngMeioB`. O pé de apoio fica preso no mundo (o quadril compensa). A fase
  (`view.gngG.t`, só anda com `view.m45Live`) começa em 0 no slot 0 e em 32 no slot 1: no espelho os dois gingam
  **em espelho**, como numa roda. Malícia ≥ 90: amplitude +20% e a mão livre chama; Malícia < 30: ginga curta e alta
  (`hip` −72), braços fechados; durante um gesto solto, amplitude a 35% (peso do gesto: ver `v45-layers.js`).
- `idle`: `breath { amp: 0.6, period: 2.1 }`, `shift { amp: 0, period: 7 }`, `alert { dist: 240, lean: -5, pose:
  'gngAlert' }` (só liga com o rival **atacando** dentro de 240: base mais baixa, `hip` −56, as duas mãos abertas à
  frente; o tempo não muda, muda o tamanho). `idle.fidgets`: `{ anim: 'fid.gngPalma', every: [260, 460] }` (duas
  palmas no tempo, olhando o rival), `fid.gngCordao` `[380, 640]` (aperta o nó), `fid.gngTerra` `[420, 700]`
  (agacha, pega terra, esfrega nas mãos e sopra), `fid.gngVem` `[340, 600]` (dois dedos chamando o rival).
- **Andar**: passada de ginga, três apoios em triângulo; para trás, o mesmo desenho recuando, sem virar as costas.
  `loco: { sway: 7, bob: 4, lean: 0.8, brake: 'gngBrake' }`. **Correr** (pose `run` do lutador via `runPose`, o
  resto no `hooks.pre` lendo `view.m45Gait`): tronco a 35°, braços soltos atrás, a mão da frente roça o chão a cada
  quatro passadas. **Freada** `gngBrake`: escorrega até a **negativa**, perna da frente
  esticada e a mão de trás presa no chão, riscando poeira.
- **Ar**: `air: { rise: 'gngRise', apex: 'gngApex', fall: 'gngFall', apexV: 280 }`: joelhos no peito e braços em
  cruz; deitado de lado, pernas em tesoura; pernas afastadas e uma mão buscando o chão. **Pouso em três apoios**
  (`gngLand`), e dali para a base certa da ginga. Pulo duplo: mortal para trás grupado (`rot` −360).
- **Dash**: aú com as mãos presas no chão, uma depois da outra (quadros 4–7 e 6–11); para trás, macaco (a mão de
  trás planta e o corpo passa por cima); no ar, parafuso (`turn` 0 → 2). `getup`: rolê de ombro até a cocorinha;
  `tech`: aú curto. **Bloqueio** (`guard`): a ginga para e os antebraços cruzam; parece desconfortável de propósito.
- `blend`: `'idle>walk': 4`, `'walk>idle': 6`, `'idle>attack': 3`, `'attack>idle': 9`, `'*>hitstun': 1.5`,
  `'air>land': 3`, `'land>idle': 8`. `react: { pop: 0.9, arms: 1.2, guard: 0.8, splat: 1 }`. `moves`: `L1 { antic:
  0.2, snap: 1.5, lead: 'hand' }`, `H { antic: 1, over: 0.6, follow: 1 }`, `HD { hold: 1 }` (a única que para).
- **Apoio de mão de verdade** (`hooks.skel`). Tabela `GNG_APOIO` por golpe ou estado, com janela de quadros e mão
  (`F`, `B` ou as duas): `H`, `HB`, `KD`, `KB`, `SU`, `SD`, `SB`, `LD2`, `KD2`, `JSD` (pouso), `QFA`, `QBA`, `LCU`,
  `KCD`, `KCU`, `dash`, `backdash`, `brake`, `land`, `getup`. No primeiro quadro da janela o gancho guarda o `x` da
  mão no mundo (nunca com `live === false`: no hitstop o `x` guardado fica); até o fim, prende a mão em `(x, chão)`
  e resolve o cotovelo por dois ossos (código do kit; o motor não oferece); a palma sai chapada, com poeira. Só prende mão que **não está no `seg` do acerto ativo** (a régua de COMBOS §4g não
  muda). Garantias, em teste e captura: na janela, a mão da **pose** fica a até 8 u do chão (o gancho corrige, não
  teleporta); a **desenhada**, a até 2 u, e anda menos de 1,5 u; o braço nunca passa de 100%.
- Poses assinatura: `gngBaseA`, `gngBaseB`, `gngAlert`, `gngNegativa`, `gngBananeira`, `gngQuedaRins`, `gngChamada`;
  reações em `GENERIC_ANIMS`: `gngBanda` (derrubado de lado), `gngPuxado` (pernas arrastadas), `gngMao` (dá a mão).
- **Entrada**: ao pé do berimbau, duas notas, mão no chão e na testa, aú, ginga. **Vitória**: bananeira e toque.

**Efeitos e som.** Assinatura: **poeira de terra batida** e **palmas**; sem brilho genérico, berimbau só nas cenas.
`gngPoeira` (sopro ocre com contorno de tinta), `gngArco` (o arco da ameaça), `gngPalmaFx` (giz que se fecha na
leitura: uma palma em `fechado`, duas em `aberto`, para o rival saber o que foi lido), `gngNo`, `gngVazio`, `gngMaos`
(a roda, só no `KC` e no supremo). Sons: pé descalço na terra, palma seca, caxixi a cada troca de base, respiração.

**IA.** `AI_DATA.capoeira`: `plan: 'rush'`, `range: 135`, `keep: 60`, `far: []`, `mid: ['SN', 'SF', 'HB']`,
`approach: ['SB', 'SF']`, `antiAir: ['SU', 'HU', 'KU']`, `counter: 'SD'`. `aiHook` (`gngAiHook`): rival bloqueando
há 20 quadros ou mais a menos de 170 e Malícia ≥ 30 → `SN` (colado) ou `SF` (de 150 a 300); rival começando golpe a
menos de 150 → `SD` (do nível 4 para cima) ou, do nível 7 para cima e com Malícia ≥ 30, a pergunta cronometrada para
a leitura cair nos ativos dele; projétil a menos de 320 → `SB`; Malícia < 30, rival entre 200 e 300 e sem golpe
saindo → `HD`; do nível 6 para cima não bloqueia mais de dois golpes seguidos. Meta: uma pergunta respondida em mais
da metade das partidas nos níveis 4 e 8, medida também com robôs (um só bloqueia, um só bate, um espera).

**Cuidados.**
- Vizinhos: **Velho do Jarro** (a ginga é métrica, simétrica e de pés plantados; nunca tropeça), **Faísca** e
  **Ninja** (`run` 680, sem inércia nem sumiço; a mão no chão é dele, o Ninja cede), **Koi** (`lead: 'foot'`),
  **Raposa** (sem eco), **Decker** (a leitura vale só para aquele golpe). O tempo da ginga não dá bônus na simulação.
- O `modHit` não toca em acertos com `cine`. As derrubadas `Q*F` são acertos de roteiro com caixa curta
  (`gngDerruba`): não pegam rival no ar nem em `down`. `Puppet` (`env.M === null`): Malícia 30, ginga pelo relógio
  da vista, `F.ib` checado na mesma linha, `ready = false` nas cordas e no pano se aparecer `NaN`.
- Testes (`tests/capoeira.test.mjs`, reescrito; rival só `tide`, `koi` ou `kane`): as quatro leituras de cada
  pergunta; custos 30 e 45; Malícia < 30 cai em `livre`; a Mandinga relê uma vez; esquiva de corpo e de projétil,
  uma vez por golpe; agarrão, `cine` e golpe baixo (`SD`, `SB`) entram; −6, +12 e −25; Chamada (só a menos de 300 u,
  perda ao apanhar, recarga); 49 visíveis + 8 ocultos; dez combos a 90 e a 110; supremo 272 e 292; `GNG_APOIO`
  contra as poses; **simetria** nos slots 0 e 1 e no espelho, com o rival mudando de estado no quadro da leitura.
- Capturas a mais: o aú do dash quadro a quadro, a bananeira e a vitrine a 30% ao lado de `zui`, `koi` e `ninja`.
  Equilíbrio: acima de 60%, custo 30 → 35 e depois esquiva +25 → +20; abaixo de 40%, dreno do bloqueio −6 → −4.

## O que muda em relação ao kit antigo

- **Fica em espírito**: Malícia; a finta que lê a guarda (`SN`, `SF`, `JS` com os nomes de hoje); a esquiva que
  conta (`SD` Negativa); `H`, `HF`, `HU`, `K` e `KD` nos mesmos botões; o aú como dash; berimbau e roda no supremo.
- **Muda na mecânica**: contas → barra com custo; golpe imbloqueável de dano cheio → derrubada fraca; nascem a
  resposta ao golpe solto, a Mandinga, o dreno do bloqueio, o "pego na mentira" e a Chamada; somem o fantasma
  dourado, a "malícia cheia" e a conta do aú do dash.
- **Muda nos golpes**: Vingativa e Tesoura Voadora viram respostas (`QFF`, `QJF`); `SB` vira Rolê, `SU` S-Dobrado,
  `HD` Chamada de Angola, `HB` Compasso Fingido, `JSD` Chapéu de Couro; `L3` sai (a cabeçada vai para `LF`).

## Decisões para o usuário

1. **A resposta à guarda vira derrubada fraca (30 a 40, `kd`) em vez do golpe de verdade imbloqueável de dano cheio
   (hoje até 86)?** Recomendo a derrubada: o prêmio vira posição e a finta deixa de ser a resposta para tudo.
2. **As três contas viram barra de 0 a 100 com custo, e some a "malícia cheia"?** Hoje a finta dá conta e três
   contas tornam o próximo especial malicioso. Recomendo a barra (os três nós guardam a imagem das contas): ler
   passa a custar, e é daí que vem o risco. Alternativa: três contas inteiras, uma por resposta.
3. **Bloquear gasta Malícia (−6 por golpe bloqueado)?** É a regra mais dura da ficha e a que o empurra para a
   esquiva. Recomendo manter e calibrar no equilíbrio; a alternativa é dreno zero.
4. **Aparência e som:** cordão verde e amarelo (recomendo) ou vermelho e branco de mestre; dreads com física na luta
   (recomendo; chapéu de malandro só na vitória); berimbau só nas cenas (recomendo), com caxixi e palmas na luta.

## Notas da revisão

- Aceitos: sonda `gngOlho` na leitura e na releitura; `onDefend` no "pego na mentira"; projétil pela regra do motor;
  `Q**` ocultas (49 + 8); bônus do supremo no `step`; `idle.fidgets`, `runPose`, alerta só com ataque; HUD em U a
  partir do medidor; Chamada só a menos de 300 u; `KB2` sem "gancho"; previsão de tamanho; os cortes indicados.
- Mantidos contra a crítica: **o fantasma dourado não volta** (a ameaça é o corpo e o arco de poeira; boneco-eco é
  da Raposa) e **o aú do dash não rende Malícia** (com `dashInv` o golpe nem chega ao `absorbHit`, e render de graça
  esvaziaria o custo da pergunta). Se o usuário quiser os dois de volta, entram junto da decisão 2.
