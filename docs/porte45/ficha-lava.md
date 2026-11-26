# lava — Punhos de Lava

Porte para o motor 4.5 com revamp quase completo (`docs/Next-plan.md`, Frente B). Categoria **MARCIAIS**, casa `lava`.
Ficam o `id`, o nome, a posição no elenco, o tema (magma, punhos, peso) e os agarrões; a mecânica nasce aqui.

- **short** `LAVA` · **glyph** `炎` (fica) · **prefixo** `brs` / `BRS` (conferido em 25/11/2026 com
  `grep -rnE "\b(brs|BRS|Brs)[A-Za-z0-9_]*" src tools tests index.html`, fora `src/vendor`: zero ocorrências, e nenhuma
  palavra de `src/` contém "brs") · **arma do rig** `gauntlet` (fica: é o que dá `pad` de punho às caixas) · `engine: 4.5`
- **desc** (`CHAR_DEFS`, sem a palavra "motor"): *'Pesado, de perto. Braço parado esfria em crosta: é armadura, e o soco
  que a quebra bate mais e derrama uma poça. Braço em brasa gruda o rival, mas não protege nada. ↓ + especial assenta
  a crosta; ← + especial passa as placas de um braço para o outro.'*
- **Conceito.** Um lutador de pedreira de vulcão cujos antebraços são magma vivo. Magma parado cria casca: quando ele
  pára, o braço **esfria em crosta** de basalto, placa por placa; quando bate, a crosta **quebra** no rival e o miolo
  derrama. Cada braço tem a sua crosta, então a pergunta de todo instante é **com qual punho bater**: o que está
  encrostado (pancada única, forte, que afasta e deixa poça) ou o que está em brasa (golpes que grudam o rival nele).
- **Silhueta** (lê a 30%: **triângulo de cabeça para baixo + antebraços do tamanho das coxas + laço de corda grossa
  atrás do quadril**). O mais largo dos Marciais: `rig` **igual ao de hoje** (`scale 1.1`, `lw 20`, `tw 25`, `hr 23`); a cabeça
  parece menor porque afunda entre os ombros, sem pescoço à vista. Postura de sumô: pés bem abertos, joelhos dobrados, tronco caído para a
  frente, punhos baixos quase tocando o chão. Cabeça raspada; do ombro de trás sobe pela nuca e por meio rosto uma
  **placa de crosta** com uma fresta acesa no lugar do olho. Torso nu, cor de bronze escuro, com cicatrizes em forma de
  rachadura. Na cintura, a **tsuna**: corda grossa de palha trançada (a do yokozuna), com o laço alto atrás e cinco
  **lascas de obsidiana** penduradas na frente. Saiote curto de lona chamuscada. Pés descalços e enfaixados até a canela.

**Peças físicas** (`draw-lava-rig.js`, `look.attach`).
- **Crosta dos braços**: por braço, três anéis de placas (pulso, meio do antebraço, cotovelo) = camadas 1, 2 e 3. Cada
  placa é uma peça rígida com `VecSpring` (chacoalha no soco e ao apanhar). Camada nova: as placas fecham do pulso para
  o cotovelo em 10 quadros, com estalo. Quebra: viram até 48 lascas balísticas (reserva fixa, nada alocado por quadro).
- **Fios de lava**: 3 `PhysRope` por punho (5 nós, 26 u, `grav` 2200, `damp` 0,9), só com o braço em brasa: esticam
  para trás no soco, afinam e soltam a gota da ponta. Com crosta, somem (só a fresta acesa entre as placas).
- **Fumarolas**: 2 `PhysRope` (7 nós, 60 u, `grav` −900, `damp` 0,85) de fumaça cinza saindo de dois tocos de basalto
  no ombro de trás; engrossam com os dois braços em brasa e dão um sopro em cada Quebra.
- **Tsuna**: a corda é desenho; as duas pontas do laço são `PhysRope` (8 nós, 70 u, pesadas) e as cinco lascas de
  obsidiana pendem de cordões `PhysRope` de 3 nós: batem umas nas outras no pouso e no pisão (`brsClack`).
- **Saiote**: `look.cloth` `waist` (4×6, `len` 50, `tatter` 0,5), lona `#2a1a14` com a barra em brasa.
- **Pedras em órbita**: `OrbitSwarm` de 5 pedregulhos, só no `SD` (o cascalho sobe e gruda) e no supremo. **Sem hitbox.**
- **Paleta: basalto e miolo.** Crosta `#2b2422` (luz `#4a3f3a`, sombra `#1b1716`), miolo `#ff5a14`, quente `#ffb23a`,
  branco-quente `#ffe9a8`, pele `#8a5a3c`, palha `#b79a62` com chamusco `#3a2a1c`, obsidiana `#0c0b10` com reflexo
  violeta `#5b4a7a`, fumaça `#6b635e`. `accent: '#ff6a1a'` (fica), `glowRGB: '255,150,60'`, `smearRGB: '255,110,30'`.
  Contorno de tinta `#0d0a09` e fio de luz laranja em toda peça escura. Lava **viscosa** (brilha, pinga, fumega), nunca
  labareda. Conferir na seleção ao lado de `pirra`, `infernal`, `kane` e `pavio`.
- **Papel e stats.** Peso-pesado de curta distância: entra com armadura de crosta, agarra, e escolhe entre uma pancada
  que afasta e uma pressão que gruda. Sem jogo de longe. **O corpo de rival de teste não muda**: `stats` inteiros iguais
  aos de hoje (`hp 1030`, `walkF 222`, `walkB 192`, `run 540`, `weight 1.3`, `jumpV 1330`, `gravity 3800`, `fallMax 1850`,
  `maxJumps 2`, `airDashes 1`, recuos e `jumpPre`) e a mesma caixa de pé `[-27,5, -188,8, 67, 188,8]` (vai no teste).
- **Tamanho previsto: 228 KB** (teto 260): `lava.js` 13, `draw-lava-rig` 15, `draw-lava` 34, `-motion` 7, `moves/lava` 26,
  `-special` 30, `-plus` 21, `-combos` 24, `fx/lava` 20, `-combo` 14, `-cine` 10, `sfx` 8, teste 6. Desenho 56 KB.

## Mecânica: Crosta e Brasa (estado em `src/moves/lava.js`, determinístico, igual nos slots 0 e 1)

- **Estado** (zerado em `brsInit` quando `F.brsRound !== M.round`: o `startRound` não apaga campo próprio):
  `F.brsCr = [frente, trás]`, camadas inteiras de 0 a 3, o round começa em `[1, 1]`; `F.brsGrow = [0, 0]` (0 a 80);
  `F.brsWait = [0, 0]` (quadros de braço quente); `F.brsQN`, `F.brsQMask` (a Quebra em curso). Braço com 0 = **em brasa**.
- **Todo acerto de punho declara o braço**: `h.brsArm` = `0` (punho da frente), `1` (punho de trás) ou `2` (os dois).
  Chute, joelho, ombro, cabeça e cotovelo não têm braço. A tabela de golpes diz qual é qual (F, T, FT).
- **Esfriar (ganhar crosta).** A cada quadro de luta, para cada braço com `brsWait === 0` e menos de 3 camadas:
  `brsGrow += 2` se ele está **parado** (`idle` ou `block`; `blockstun` não conta), `+= 1` se anda, corre, freia ou
  pousa, e nada no ar, em golpe, apanhando ou **com os pés dentro de uma poça dele**. Aos 80: +1 camada, evento `brsCrust`. Parado, uma
  camada a cada 40 quadros; da brasa às três, 2 s imóvel. Esfriar aqui é **ganho**, não perda.
- **Esquentar (ficar em brasa).** Braço que encosta no rival (acerto ou bloqueio): `brsWait = 100` e `brsGrow = 0`. Quem
  pressiona sem parar nunca encrosta. Quebra no vazio: `brsWait = 40`.
- **Quebra.** No primeiro quadro ativo de um acerto com `brsArm` cujo braço tem `n ≥ 1` camadas, **acerte ou não**, a
  crosta desse braço vai a 0 (uma vez por golpe e por braço; `brsCommit(F, h)` roda no **`afterState`**, onde o `F.mf`
  já é o do quadro, com o `modHit` de garantia, como o `rlnCommit` do Rōnin). Com `brsArm: 2`, `n` é a soma dos dois, teto 4.
  - **A pancada** (`modHit`, só nesse acerto): dano `+7·n`, `g` `+10·n`, `stun` e `bstun` `+2·n`, `kb[0] × (1 + 0,15·n)`;
    com `n ≥ 3`, `big` no mínimo 1. Não mexe em acerto com `freeze`.
  - **A poça** (`onContact`, em acerto **e em bloqueio**): `PROJ.brsPool` no chão sob o rival, largura `70 + 25·n`, vida
    `120 + 40·n` quadros (três camadas: 145 u por 4 s). No vazio (`afterState`, último quadro ativo): poça sob o próprio
    punho (`F.x + F.face·60`), com metade da vida. **Até 2 poças por dono** (`limit: 2` do motor).
- **Armadura de crosta** (o que sobrou da "armadura de super"). Golpes com `brsArmor: [a, b]` (pesados, `SF`, `HD`,
  `JSD`) só têm armadura enquanto o braço do golpe (nos golpes de corpo, o da frente, que vai de escudo) tiver **2 ou
  mais** camadas, lidas **a cada quadro**. O `afterState` é o único que escreve: `F.armorT = 1` nesses quadros e
  **`F.armorT = 0` sempre que `F.st !== 'attack'`** (aparado ou agarrado no meio da janela, o motor não zera sozinho).
  Cada golpe aguentado (`onDefend`, resultado `armor`) **lasca 1 camada** (`brsChip`); abaixo de 2 a armadura acaba no
  ato. O motor cobra 80% do dano, sem atordoar. Não segura agarrão nem `cine`.
- **Em brasa** (0 camadas no braço do acerto):
  - **Gruda** (`modHit`): `kb[0] × 0,6` nos acertos de chão que não lançam, não têm `wb` e não são o fim de combo
    fluido; dano `× 1,08`. O rival fica ao alcance do próximo soco e do agarrão.
  - **Guarda mole** (`onDefend`, resultado `block`): com o braço **da frente** em brasa, cada golpe bloqueado tira 4 de
    vida a mais (nunca nocauteia), evento `brsSoft`. E não há armadura nenhuma.
- **Peso da crosta.** Cada camada (0 a 6) tira 4% do **teto** de andar e correr. O `afterState` **limita**, não multiplica
  (o motor acelera a partir do `vx` já reduzido; multiplicando, 6 placas dariam corrida de 190 u/s): `F.vx = sgn(F.vx) ·
  min(|F.vx|, teto · (1 − 0,04·n))`, `teto` = `walkF`, `walkB` ou `run`. Teste de regime: 6 camadas dão 169 e 410.
- **Poça** (`PROJ.brsPool`: `noClash`, `noReflect`, `active()` falso, que é o que impede o acerto). Queima só o
  rival do dono: 3 de vida a cada 12 quadros com ele no chão dentro dela (mínimo 1 de vida, sem atordoar), `brsBurn`.
  - **Jorro.** Golpe de chão dele com `brsQuake: [quadro, x0, x1]` (`KD`, `HD`, `KD2`, `KCD`, pouso do `JHD`, do `JKD` e
    do `JSD`) que alcança uma poça dele a faz estourar: `PROJ.brsGush` (coluna de 70 × 170, 34 de dano, `kb [60, −880]`,
    `chip` 6, baixo) e a poça some. Uma poça por golpe.
  - **Cinemática não apaga poça.** O `startCine` remove os projéteis do atacante; o `setup` de toda `CINE.brs*` guarda
    as poças vivas em `F.brsKeep` e o `step` as devolve no quadro 1, com a vida que tinham. Vai no teste.
  - Ele não recolhe poça, não desliza nela e não quer ficar em cima: ali o braço não encrosta.
- **Nos combos fluidos** a Quebra é só do **último acerto** (soma dos dois braços, teto 4); os outros não quebram nem grudam.
- **Balanço.** Três camadas atrás custam 2 s parado ou um `SD` de 48 quadros e rendem **um** soco (`H` 86 → 107, `g` +30,
  poça de 4 s); no vazio, perde tudo. Em brasa ele pressiona melhor e apanha pior. Nunca valem as duas coisas juntas.
- **HUD.** `look.hudDraw`: dois punhos sob a barra de vida (frente à esquerda), três placas em volta de cada miolo, miolo
  pulsando em brasa, arco de `brsGrow`. `look.hudLabel`: `CROSTA 2 · 3`, `BRASA · CROSTA 3`, `EM BRASA`, `QUEBRA ×3`, `GUARDA MOLE`.
- **Leitura para o rival.** Braço encrostado é 30% mais grosso, preto fosco com frestas; em brasa é fino, laranja, pinga.
  Poça: mancha `#ff5a14` **abaixo da linha do chão**, borda no `accent` e contorno de tinta de 2 px, que fecha das bordas
  para o centro (o aceso é a caixa). Captura a 30% de `exorcist` × `lava` com tudo armado dos dois lados.
- **Ganchos.** `onTick` (`brsInit`, crescer, esperas, jorro), `onStart` (zera `brsQMask`; no `JS` sem camada na frente
  marca `F.brsWeak`, e o `script` escolhe o projétil: `canStart` só aceita ou recusa), `afterState` (commit da Quebra,
  poça no vazio, armadura, peso), `modHit` (pancada, gruda, escolha da `cine` do Abraço), `onContact`, `onDefend`, `aiHook`.

| comando | golpe | `desc` (texto do jogo) | números |
|---|---|---|---|
| especial | **Abraço de Magma** | Agarra pelo tronco, ergue e aperta. Com crosta, ela racha no corpo do rival. | s 9, a 3, r 30, agarrão (`unblock`, alcance 96), FT. Dois roteiros, escolhidos no `modHit` pelo `h.cine`: **`CINE.brsHug`** (crosta, 96 quadros): 20 + 40 + 70, `+6·n` somado no `step`, arremesso longe com `wb`. **`CINE.brsHugHot`** (brasa, 84): 20 + 40 + 3 queimaduras de 8 no `step` + 46; `final.f` depois de `len`, e o `step` do último quadro põe o rival em `hitstun` **de pé a 90 dele** (o fim da cena então não o joga em `juggle`) |
| → + especial | **Bota-Fora** | Corre com o antebraço de escudo e empurra o rival de pé até onde der. | s 12, a 8, r 26, corre 300 (`vel` 760), `brsArmor [3, 12]`, agarrão; `CINE.brsShove` (84): palmas no peito, o rival **anda para trás de pé** 220 u em três trancos (3 × 14) e leva o empurrão final (62, `wb`). Total 104. Ninguém vai ao chão nem é arrastado |
| ↓ + especial | **Assentar** | Cruza os braços e pára. O cascalho sobe e os dois braços encrostam. | segure: +1 camada **nos dois** a cada 16 quadros (ignora `brsWait`), mínimo 18, máximo 3 camadas (48); r 12. `brsArmor` do quadro 3 ao fim, que só vale quando a frente chega a 2. Não bate |
| ↑ + especial | **Chaminé** | Sobe com o punho de trás; a crosta estoura para cima. | s 6, `inv` 1–5, T, dois acertos 30 + 40, `kb [80, −940]`, `landLag` 16. A Quebra é do primeiro acerto e a poça nasce no chão embaixo do rival |
| ← + especial | **Passar a Crosta** | Bate um punho no outro: as placas da frente passam para o de trás. Segure para o contrário. | s 7, a 4, r 18, T, 14, `kb [300, 0]` (empurrão curto). As camadas da frente vão para o de trás (teto 3; o que passar do teto se perde em lascas) e a frente fica em brasa com `brsWait 40`; segurando o especial, de trás para a frente. Não quebra nem deixa poça. Sem placa no braço que cede: só a batida. `cd` 90 |
| ↓ + pesado | **Malho Duplo** | Os dois punhos descem juntos no chão e abrem uma poça à frente. | s 16, a 3, r 26, FT, 70, baixo, `brsArmor [3, 16]`, `brsQuake [16, 40, 190]`; se não havia poça a 110, abre uma (90 u, 150 quadros); se havia, **jorro** |
| ← + pesado | **Revés de Pedra** | Gira e bate de costas de mão. Pega quem está atrás. | s 14, a 5, r 22, T, 62, caixa dos dois lados, `kb [380, 0]` |
| no ar: especial | **Bomba de Placa** | Arranca uma placa do braço da frente e joga para baixo. Deixa poça. | **gasta 1 camada da frente**; `PROJ.brsBlob` a 45° (900 u/s), 30, `chip` 5; no chão vira poça (90 u, 150 quadros). Sem camada: cuspe de brasa de 14, sem poça |
| no ar: ↓ + especial | **Queda de Bigorna** | Cai com os dois punhos na frente do corpo. | s 9, mergulho a 70° (1500 u/s), FT, 52, `gb`, `brsArmor [3, pouso]`, `brsQuake` no pouso, `landLag` 18 |
| supremo | **Caldeira** | Abre o chão, mergulha os braços e tira de lá um punho novo. | `CINE.brsCaldeira`, abaixo |

**Golpes de corpo** (dano · s/a/r · altura A/M/B · braço F/T/FT ou — ; no ar o `r` é o pouso).

| id | nome | números | id | nome | números |
|---|---|---|---|---|---|
| `L1` | Toque de Pedra | 30 · 6/3/12 · A · F | `L2` | Direto de Brasa | 36 · 8/3/14 · M · T |
| `H` | Soco de Pedreira | 86 · 17/4/24 · M · T, `brsArmor [3, 17]`, carga até 40 q: 112 | `HF` | Ombro de Encosta | 78 · 15/6/24 · M · —, `wb`, `brsArmor [3, 20]`, avança 200 |
| `HU` | Gancho de Poço | 64 · 11/5/24 · M · F, lança `[60, −1080]`, `jc` | `K` | Joelho de Laje | 44 · 7/4/15 · M · — |
| `KD` | Pisão de Sumô | 52 · 14/4/20 · B · —, `kd`, `brsQuake [14, 10, 200]` | `LF` | Jab que Empurra | 36 · 8/3/14 · M · F, avança 60 |
| `LU` | Gancho Curto | 34 · 7/4/16 · A · F, lança curto | `LD` | Murro Rasteiro | 30 · 7/3/14 · B · F |
| `LB` | Cotovelo de Volta | 38 · 9/4/15 · M · —, acerta atrás | `KF` | Pisão de Frente | 46 · 10/5/20 · M · —, `kb [420, 0]` |
| `KU` | Joelho que Sobe | 44 · 9/5/22 · M · —, lança | `KB` | Patada de Trás | 48 · 10/5/20 · M · —, atrás |
| `JL` | Soco de Cima | 34 · 6/4/6 · A · F | `JK` | Joelho Caído | 40 · 6/6/7 · A · — |
| `JH` | Bigorna | 66 · 12/10/14 · A · T, `gb` | `JLD` | Martelinho | 36 · 7/4/7 · A · F |
| `JHD` | Malho do Céu | 62 · 10/14/13 · A · FT, `brsQuake` no pouso | `JKD` | Pisão de Cratera | 46 · 7/16/10 · A · —, `brsQuake` no pouso |
| `LF2` | Cruzado que Empurra | 38 · 6/3/14 · M · T | `LD2` | Segundo Murro | 32 · 6/3/15 · B · T |
| `LU2` | Gancho que Persegue | 38 · 6/6/18 · A · T, sobe atrás | `LB2` | Martelo de Costas | 40 · 8/4/16 · M · T |
| `K2` | Joelho Duplo | 42 · 7/4/16 · M · — | `KF2` | Pisão que Afunda | 44 · 8/5/16 · M · — |
| `KD2` | Rasteira de Cascalho | 40 · 5/4/18 · B · —, `brsQuake`, pega antes de cair | `KU2` | Joelho de Fumarola | 42 · 6/6/18 · A · — |
| `KB2` | Patada Dupla | 44 · 9/4/17 · M · — | | | |

A escolha do braço está nos comandos: os leves são quase todos do punho **da frente**, os pesados e as etapas 2 do de
**trás**. Jabear mantém a frente em brasa enquanto o de trás encrosta; `L1 › L2` gasta os dois.

**Dez combos fluidos** (`fx/lava-combo.js`; cada um tem uma peça que só ele usa; a Quebra é do último acerto).

| id | nome | coreografia | dano |
|---|---|---|---|
| `LC` | Pedreira | Pés plantados. Quatro socos curtos no tronco, frente, trás, frente, trás, e a cada um ele afunda um dedo no chão; o quinto são os dois punhos juntos de baixo para cima no esterno, e a crosta estoura num **anel de lascas** em volta dos dois. O rival dobra (`big: 2`) | 132 |
| `LCF` | Britadeira | Três passos curtos com o punho da frente em pistão (cinco toques, um a cada 6 quadros); o de trás fica armado lá atrás e, a cada toque, **uma placa fecha nele à vista** (só cena); no fim, o direto de trás, `wb` | 148 |
| `LCD` | Rachadura | Murro no chão aos pés do rival: uma **rachadura de luz** corre por baixo dele. Segundo murro: ela abre e o pé dele afunda (reação `brsSunk`, preso pelo tornozelo). Terceiro: ele arranca o punho do chão puxando um fio de lava e bate baixo no rival preso (`kd`) | 138 |
| `LCU` | Supino de Laje | Gancho que lança; ele ergue os dois antebraços deitados e **apara o rival que cai**, como laje; duas flexões o quicam no ar (2 acertos) e a cabeçada de baixo o manda para cima de novo. O corpo dele não sai do chão | 144 |
| `LCB` | Volta do Touro | Revés de costas; a mão em brasa fecha no pulso do rival (chiado; fica a **marca de mão acesa** no braço dele por 60 quadros) e o gira meia-volta (troca de lado no roteiro); o outro punho desce como martelo nas costas | 150 |
| `KC` | Dohyō | Pisão de sumô com a esquerda, pisão com a direita: cada um tira o rival 10 u do chão e desenha no piso um **círculo de brasa** em volta dos dois. Joelho no tronco, e o empurrão de duas palmas o põe para fora do círculo (`kb [760, 0]`) | 136 |
| `KCF` | Trator | Joelho em corrida, ombro por baixo, e ele **continua correndo** 180 u com o rival dobrado no ombro, abrindo um **sulco aceso** no chão (cena, some em 40 quadros); larga e pisa | 156 |
| `KCD` | Cratera | Rasteira de canela; pisão no caído; ele salta um palmo e cai com os dois pés: nasce a **borda de uma cratera** e o rival quica (`gb`). `brsQuake` no último: poça por perto vira jorro | 142 |
| `KCU` | Bomba Vulcânica | Joelho que lança; ele salta **encolhido em bola**, punhos abraçando os joelhos, com a fumarola em espiral atrás, e acerta o rival no ar com as costas; cai primeiro e recebe a queda dele com o cotovelo | 146 |
| `KCB` | Bate-Estaca | Patada de costas; vira, abraça a cintura do rival por trás (as duas pontas da **tsuna enrolam nele**, só cena) e o arqueia para trás num suplex, cabeça no chão; levanta-se empurrando o chão com os punhos | 160 |

**Supremo: Caldeira** (`CINE.brsCaldeira`, 250 quadros, eventos `brsX*`, `Supreme.extra.brsCaldeira`). Abertura `X`:
s 22, mão da frente aberta no peito do rival (`cine`, `unblock`, alcance 110, 20 de dano), sem invulnerabilidade.
- 0 a 30 (`brsXGrip`): a mão fecha no peito dele; a crosta sobe pelos dois braços até os ombros, placa por placa.
- 30 a 90 (`brsXBody`, cinco): socos alternados no tronco, cada um arranca uma leva de placas: 16, 16, 18, 18, 22 (90).
- 90 a 140 (`brsXCrack`): larga o rival e desce os dois punhos no chão; o piso racha em anel e vira **caldeira**
  (`Kairos.grade` quente, luz de baixo); o rival cai de joelhos na borda (40).
- 140 a 200 (`brsXDip`): mergulha os braços na lava até o cotovelo e tira um **punho novo, enorme** (1,6×), fumegando.
- 200 a 236 (`brsXRise`): o gancho com o punho novo; a crosta inteira estoura no queixo (120, `big: 2`), sem labareda.
- **Total 270**, mais 4 por camada que ele tinha ao apertar (até +24, somado no `step`). Depois: crosta `[2, 2]`, esperas
  zeradas e uma poça de 200 u por 180 quadros no lugar da caldeira.

**Movimento (perfil 4.5, `draw-lava-motion.js`).** `weight: 1.7`, `snap: 0.9`, `antic: 0.85`, `over: 0.2`,
`follow: 0.75`, `lead: 'chest'` (o tronco vai junto com o soco), `arc: 0.55`, `squash: 0.3`, `hold: 0.6`.
- `blend`: `'idle>walk': 10`, `'walk>idle': 9`, `'attack>idle': 14`, `'*>hitstun': 2.5`, `'air>land': 5`, `'idle>run': 7`.
- **Parado** (`ready`; chaves dentro de `idle`): base de sumô, punhos a um palmo do chão. `breath { amp: 1.6, period:
  4.4 }`, `shift { amp: 7, period: 9 }`. A cada camada nova as placas fecham e o braço **desce 3 u** (`hooks.pre`); em
  brasa ele fica mais alto e solto, balançando. O rival lê a crosta pela altura dos punhos.
- **Alerta** (`brsAlert`, a 230): antebraço da frente erguido de escudo na frente do rosto, punho de trás armado baixo.
- **Andar**: `loco { sway: 7, bob: 5, lean: 1.4, brake: 'brsBrake' }`. Passo que afunda: a cada pé que planta o quadril
  cede 3 u por 2 quadros (`hooks.skel`); os punhos vão atrasados. **Correr**: trote de touro, tronco deitado.
- **Freada** (`brsBrake`): crava o punho da frente no chão e ara um risco curto; a fumarola passa por cima da cabeça.
- **Ar**: `air { rise: 'brsRise', apex: 'brsApex', fall: 'brsFall', apexV: 220 }`. Subida: os ombros puxam e os punhos
  são os últimos a sair do chão. Ápice: encolhido sobre os joelhos. Queda: os punhos caem **na frente**, abaixo do
  quadril, o tronco vem atrás. **Pouso**: só nos pés, joelhos fundos (`sq` 0,82); os punhos não tocam o piso (mão no
  chão é da Ginga) e só descem a um palmo dele no parado.
- **Gestos**: `fid.brsKnock` (bate um punho no outro: caem lascas ou respinga) a cada 300–520; `fid.brsRoll` (rola o
  ombro e o pescoço, a fumarola sopra) a cada 420–700; `fid.brsThumb` (raspa uma fresta com o polegar) a cada 360–620.
- `react { pop: 0.7, arms: 0.6, guard: 1.2, splat: 1.2 }`: dobra, não voa. `hooks.react`: cai uma lasca ou respinga.
- `moves`: `L1 { antic: 0.3, snap: 1.4, lead: 'hand' }`, `H { antic: 1, over: 0.45, hold: 0.8, squash: 0.5 }`,
  `HF { antic: 0.9, lead: 'head', follow: 1 }`, `HD` e `KD { antic: 1, weight: 2, squash: 0.7 }`, `SD { hold: 1,
  follow: 0.3 }`, `SB { antic: 0.4, snap: 1.8, over: 0.3 }`, `JSD { weight: 2, squash: 0.8 }`.
- Poses assinatura: `brsAlert`, `brsSettle` (braços cruzados, o `SD`), `brsClap` (o `SB`), `brsHammer`, `brsHug`,
  `brsShiko`, `brsDip`. Reações do rival em `GENERIC_ANIMS`: `brsSunk` (pé preso) e `brsScorch` (pula na poça, 10 quadros).
- **Entrada**: uma pedra de crosta racha de dentro, ele se levanta dela e as placas que sobram assentam nos braços.
  **Vitória**: de cócoras, pousa os punhos no chão e deixa encrostar até o ombro; a fumarola sobe reta.

**Efeitos (`fx/lava.js`, `-combo.js`, `-cine.js`).** Lascas com face clara e contorno; respingo viscoso (gotas que esticam e
escurecem em 20 quadros); fumaça e tremor de ar quente; `Kairos.light` laranja de baixo. `brsRock`, `brsMolten`, `brsBreak`.

**Som (`sfx-lava.js`).** Pedra e líquido grosso, sem crepitar: `brsKnuckle`, `brsMolten`, `brsCrust` (louça esfriando),
`brsBreak1/2/3`, `brsChip`, `brsPool`, `brsBurn`, `brsGush`, `brsSettle`, `brsClap`, `brsSoft`, `brsStep`, `brsClack`, `brsX*`.

**IA** (`AI_DATA.lava`: `plan: 'grappler'`, `grab: 'SN'`, `range: 140`; `AI_PLUS.lava` + `brsAiHook`).
- Rival a mais de 420 e nenhum projétil a 30 quadros dele: `SD` até `[2, 2]` (níveis 1 a 3 não assentam de propósito).
- Trás com 2 ou mais e rival a até 170 começando golpe: `H` ou `HF` (lê a armadura). Trás com 3 e rival na guarda: `H`.
- Braços em brasa e rival na guarda: `SN`; em brasa com acerto confirmado: emenda `L1 › L2 › K › HU` (o Gruda segura).
- Poça dele a até 190 à frente com o rival em cima: `KD` ou `HD` (jorro). Frente com 2 ou mais e trás em brasa, rival
  a mais de 260: `SB` (junta tudo no punho do `H`). Nunca agarra só para limpar o chão: as poças sobrevivem à cena.
- No ar a 200–380 com camada na frente: `JS`. Antiaéreo: `SU`, `HU`. Aproximação: `SF` com 2 ou mais na frente, senão anda.

**Vizinhos que não pode imitar.**
- **Pirra (Têmpera)**: ela tem **um** termômetro no lingote, faixas de dano, um botão que trava o bônus e castigo por
  passar do ponto. Aqui: dois braços com placas inteiras, a placa é armadura e munição de um soco, bater não acumula
  nada e esfriar é o objetivo. Nada de "rubro", "branco", "têmpera" ou escória. **Névoa**: não há moeda de calor.
- **Azougue, Iara e Mestre do Traço (coisa no chão)**: a poça não se recolhe, não escorre, não faz onda, não mancha,
  ninguém desliza nem atola; dura no máximo 4 s e ele mesmo não quer pisar nela.
- **Carcereiro e Hanabi**: sem chama, corrente ou pavio. No par de corpo quem muda é o Carcereiro; o peso de sumô é daqui.
- **Vitra, Chama-Maré, Smeu cheio, Koi `SB`**: a crosta só é armadura **dentro dos golpes marcados**, é de um braço e
  acaba quando ele bate; não há botão de largar a casca (o `SB` só a muda de braço). **Kane** enche apanhando, a crosta
  parando. **Gelo e ShenHuan** racham bloco e pilar; aqui as três placas são do braço e quebram por escolha.
- **Lança da Tempestade (ficha irmã, carga que descarrega)**: a crosta não é carga nem viaja; é peso, proteção e poça.

**Cuidados.**
- `rig.weaponCfg`: o desenho genérico da manopla é desligado em `src/fighters/draw.js` (arquivo alheio) pela chave
  `lvOwn`. Usar `{ lvOwn: true }` até a integração trocar para `brsOwn`: é a **única** sobra permitida do prefixo antigo.
- Somem `CINE.lavaGrab`, `CINE.lavaThrow`, `CINE.eruption`, `PROJ.emberPatch`, `PROJ.eruptions`, `PROJ.lavaBurst` e o
  `lava-kairos.js`. Para a integração: `tests/crab.test.mjs:129` usa `emberPatch` e `tests/motor45.test.mjs:92-94` usa
  `lava` como exemplo **fora** do 4.5. Os sons `fire`, `fireHit`, `sizzle`, `eruption` e `grab` ficam (o Carcereiro usa).
- Poses passam por `brsFit` (braço até 63 de 66, perna até 89 de 92) e declaram `glow`, `rot` e `aux` em todas.
  `Puppet` (`env.M === null`): crosta `[1, 1]`, sem poça; `F.ib` checado. `F.armorT` só é escrito no `afterState`, com
  `F.st === 'attack'` e golpe com `brsArmor`. Gruda sem laço: `node tools/strings.mjs lava`; se fechar, 0,6 → 0,7.
- Testes (`tests/lava.test.mjs`; o `lava-v4` é apagado): crescer parado e andando, nada no ar nem sobre a própria poça;
  esperas; Quebra no acerto, no bloqueio e no vazio; teto 4; armadura só com 2 ou mais, uma camada por golpe, `armorT` 0
  depois de aparo e de agarrão no meio do `H`; Gruda e Guarda Mole; peso; 2 poças, vivas depois de `SN`, `SF` e `X`; jorro
  uma vez por golpe; os dois Abraços; supremo ≥ 270; caixa de pé igual à de hoje; slots 0 e 1; rival `tide`, `koi`, `kane`.
- Equilíbrio: acima de 60%, `+7·n` → `+6·n`; abaixo de 40%, crescer parado `+2` → `+3`. B5: partidas com Quebra de 2 ou mais.

## O que muda em relação ao kit antigo

- **Fica em espírito**: o peso-pesado de perto, a guarda de sumô, o trote de touro, os dois agarrões e o suplex (`KCB`),
  o pisão, o gancho que sobe, a armadura nos pesados (paga em crosta), o chão que queima (poça curta), o laranja e o `炎`.
- **Nasce novo**: Crosta e Brasa, Assentar, Passar a Crosta, Jorro, Bomba de Placa; o corpo (tsuna, meia face de crosta,
  braços de magma, fumarolas); o movimento; os 49 nomes; os dez combos; a Caldeira; efeitos, sons, prefixo `brs`.
- **Sai**: armadura grátis nos pesados, as erupções de longe, as pedras em órbita na carga do soco (ficam só no `SD` e no
  supremo), a máscara, a couraça, a ombreira, a corrente do cinto, as labaredas e o `lava-kairos.js`.

## Decisões para o usuário

1. **Visual novo?** Saem as chamas (lava viscosa), a máscara e as manoplas; entram os braços de magma, a meia face de
   crosta e a tsuna de yokozuna. Recomendo **sim**; se a máscara for querida, cabe como a meia face, sem crista.
2. **A armadura dos pesados passa a depender da crosta?** Hoje sete golpes têm armadura sempre; na ficha, só com 2 ou
   mais placas no braço, e cada golpe aguentado lasca uma. É a maior mudança de sensação. Recomendo **sim**.
3. **Perder o jogo de longe?** As erupções pelo chão saem; de longe só sobra a Bomba de Placa no ar, que custa uma
   placa. Recomendo **sim**: ele vira o lutador de perto do plano, e o `SF` com armadura é a entrada.
4. **A crosta pesa no andar (−4% do teto por camada)?** Recomendo **manter e medir**; abaixo de 40% é a primeira regra a cair.

## Notas da revisão (26/11/2026)

- Aceitos: peso por limite, poças que sobrevivem à cena, `armorT` zerado fora do golpe, dois Abraços, corpo e `stats` de
  hoje, `SB` e `SF` novos, `KB` e `JS` rebatizados, pouso nos pés, 2 poças, commit no `afterState`, previsão de tamanho.
- **Mantido contra a crítica:** quatro decisões, não cinco (limite do pedido): a da armadura entrou e as de visual viraram
  uma. As pedras em órbita ficam no `SD` e no supremo (sai só a carga do soco). O `SD` de longe na IA fica (a crítica cruzada, par 10, dá a regra à Lava).
