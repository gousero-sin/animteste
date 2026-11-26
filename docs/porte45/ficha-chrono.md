# chrono — Mestre das Horas

Porte para o motor 4.5 com revamp quase completo (`docs/Next-plan.md`, Frente B). Categoria **ARCANOS**. Ficam o `id`,
o nome, a posição no elenco, o cenário de casa, o tema (relojoeiro que mexe no tempo) e a ideia central: o **passado
guardado**, com a silhueta de onde ele estava e a volta para lá. O resto nasce novo.

- **short** `HORAS` · **glyph** `時` (mantido) · **prefixo** `hrs` / `HRS` (conferido em 25/11/2026 com
  `grep -rIiE "(^|[^a-z])hrs[A-Za-z_]*" src tests tools index.html`: zero ocorrências) · **arma do rig** `clockhand`
  (já existe em `src/engine/rig.js`, só leitura), `spearLen: 168`, `staffMass: 0.8` · `engine: 4.5`.
- **desc** (`CHAR_DEFS`, sem a palavra "motor"): *'Relojoeiro que guarda os últimos instantes da luta. A silhueta atrás
  dele é onde ele estava: o Retrocesso volta para lá e desfaz parte do dano. Rebobinar arrasta o rival pelo passado
  dele, e a Hora Parada o suspende onde está. Tudo custa Corda.'*
- **Conceito.** Um relojoeiro velho que não domina o tempo: **conserta** o tempo. Só mexe no que o relógio de bolso
  guardou, e ele guarda pouco: **1,2 segundo**. Nessa janela ele desfaz (volta o corpo e parte do dano), desfaz no
  outro (devolve o rival para onde estava) e pára (suspende o rival um instante). Tudo gasta **Corda**.
- **Silhueta** (a 30%: **retângulo comprido do guarda-pó + ponteiro suspenso em diagonal, às onze + círculo do relógio
  pendurado numa corrente**). Estatura média (`rig.scale 1.0`, `lw 14`, `tw 17`, `hr 21`), uns 65 anos, **corpo de
  bancada**: ereto do quadril para cima, mas de ombros caídos e pescoço projetado para a frente, como quem passou a
  vida olhando por uma lupa. Uma mão atrás das costas com o relógio de bolso; a outra segura o ponteiro **no ar**,
  sem nunca apoiá-lo no chão. Na cabeça, a **lupa tripla de relojoeiro** (três lentes num braço articulado sobre o
  olho direito), cabelo prata preso baixo, cavanhaque fino. **Manto de relojoeiro**: guarda-pó reto até o joelho,
  azul-noite, de gola alta e mangas arregaçadas; por cima, **avental de couro** comprido com bolsos de ferramenta e
  um mantelete curto. **Sem caudas e sem fraque** (são do Mestre das Marionetes). Sai a **ampulheta com a areia**.
- **Peças físicas** (`draw-chrono-rig.js`, `look.attach`; `NaN` ou salto absurdo em qualquer uma: `ready = false`).
  - **Corrente do relógio**: `PhysRope` de 14 nós (120 u, `grav 1500`, `damp 0.94`), do bolso do avental até o
    **relógio de bolso** (raio 9). É o **pêndulo** do boneco: parado, pende em catenária até a mão de trás; nos golpes
    a mão solta e ele balança de verdade. Canal `aux`: 0 tampa fechada, 1 aberta.
  - **Engrenagens em órbita**: `OrbitSwarm` de 4 (`radius 46`, `flat 0.3`, `speed 0.5`) no ombro de trás, engrenadas.
    **São a Corda no corpo**: aparece uma a cada 3 de Corda e giram mais depressa com mais Corda. Sem hitbox.
  - **Guarda-pó**: `look.cloth` `waist` (4×7, `len 84`, `flare 0.3`, pesado, uma fenda só atrás); avental de couro
    (`strip` 3×6, rígido, `wind 10`); mantelete (`cape` 4×4, `len 34`). **Lupa tripla**: braço em `VecSpring` (as
    lentes atrasam 2 quadros e batem no pouso). **Fita do cabelo**: `PhysRope` de 5 nós (38 u).
  - **O Ponteiro**: haste vazada de **aço azulado** com filete de latão, ponta em lança recortada com um "olho" vazado
    (ponteiro Breguet) e contrapeso em anel. Pegada alta em repouso (`sg` 112), junto do contrapeso para cortar (`sg` 58).
- **Paleta.** Guarda-pó `#1b2540` (luz `#32466e`, sombra `#10172b`), avental couro claro `#8a5c34` (a maior mancha da
  frente, para afastar do roxo e ouro do Marionetes), braçadeiras e botões latão `#c9a257`, ponteiro aço azulado
  `#2f4a8a` com fio de luz `#9db9f2`, esmalte `#f2e8d2`, cabelo prata `#b9bfcc`, pele `#d2b396`. O **passado é sépia**
  (`#c9a36a`), o presente é azul. `accent: '#d0a24a'`, `glowRGB: '240,196,112'`, `smearRGB: '157,185,242'`. Contorno
  de tinta `#0c0f18` e fio de luz em tudo que é escuro. Captura obrigatória ao lado de `puppeteer`, `kane` e `exorcist`.
- **Papel e stats.** Média distância com arma longa (cutucões até 220 u; a distância maior continua com a Lança da
  Tempestade), frágil colado. `hp 930`, `walkF 258`, `walkB 228`, `run 610`, `dashV 1000`, `jumpV 1330`,
  `jump2V 1060`, `gravity 3300`, `fallMax 1550`, `maxJumps 2`, `airDashes 1`, `weight 0.95`.
- **Tamanho previsto**: 200 a 215 KB (hoje 152 KB): simulação 95, desenho 34 + aparelho 13 + movimento 9, efeitos 46, sons 9.

**Mecânica: Corda e Passado Guardado** (estado em `src/moves/chrono.js`; ganchos `onTick`, `onStart`, `canStart`,
`onContact`, `onDefend`, `afterState`, `aiHook`, mais a entidade `PROJ.hrsRelogio`).

- **Estado** (zera a cada round, `hrsInit` por `F.hrsRound !== M.round`): `F.hrsCorda` 0 a 12 (começa em **4**),
  `F.hrsTickT`, `F.hrsLog` (anel de 73 inteiros: a vida dele a cada quadro), `F.hrsLogAt`, `F.hrsSaved` (o Guardado),
  `F.hrsPath` e `F.hrsFaceTo` (Retrocesso em curso), `F.hrsOffT` (Fora de Hora), `F.hrsDeadT`, `F.hrsPaused`.
- **O Atrasado** (fica do kit de hoje). A silhueta de onde ele estava **72 quadros** atrás, lida de `histAt(F, 72)`
  (o motor grava `{x, y, face}` de cada lutador a cada quadro, `HIST_LEN` 90). Os dois jogadores a veem o tempo
  todo: contorno pontilhado sépia, sem preenchimento, e seis pontos ligando-a a ele (o caminho da volta). Não é um
  segundo corpo: não bate, não apanha, não pode ser posta nem deixada no palco. Só mostra o destino.
- **Corda** (o recurso, teto 12). Ganha +1 por acerto de leve ou chute, +2 por acerto de pesado ou especial de corpo,
  +1 por acerto do mostrador (`SB`), +1 por acerto de combo fluido (até 3 por combo) e **+1 a cada 150 quadros** (o
  tique, `F.hrsTickT`). Golpe bloqueado e apanhar não dão nada (guardar ao apanhar é do Kane). **Não há recarga
  parada de longe**: o `HD` só rende no contato (+2 no acerto ou no bloqueio).
- **O Guardado** (o que o relógio devolve): `floor(0,5 × (vida de 72 quadros atrás − vida de agora))`, de 0 a **45**,
  calculado pela entidade do relógio (abaixo). É dano recente que ainda pode ser desfeito, e **envelhece**: o que
  passou de 1,2 s some. Dano de cinemática não entra. Com Corda ≥ 9 a taxa sobe para 0,6 (mesmo teto).
- **Retroceder** (`SN`, **3 de Corda**). O corpo corre o próprio caminho em marcha à ré até o Atrasado em 10 quadros,
  invulnerável (`inv` 0–14), e recebe `F.hrsSaved` em vida (o valor já calculado, nunca a vida lida no roteiro). O
  anel é igualado à vida nova. Ao chegar fica **Fora de Hora** por 12 quadros: se apanhar ali (`onDefend`, `hit`), a
  Corda zera e o **Relógio Pára** por 180 quadros (sem tique). O rival vê o destino e pode esperar lá: é o risco.
- **Rebobinar** (`SB`, **4 de Corda**, pagos ao soltar). Um mostrador lento (`PROJ.hrsDial`, 560 u/s); se acerta, o
  rival é arrastado pelo **passado dele** (`histAt(O, 72)`, 10 pontos, um por quadro, por `PROJ.hrsDrag`) e chega em
  `hitstun` (+12 quadros). Bloqueado, não arrasta.
- **Parar** (`SD`, **3 de Corda**). Fecha a tampa do relógio: um mostrador de luz no chão (raio 190, 60 quadros,
  `PROJ.hrsStop`). O estalo é um golpe (quadro 12, 40 de dano, médio, `stun 26`): o rival entra em `hitstun` (chão) ou
  `juggle` (ar; **conta** como um acerto de `juggle`), e o `step` do `hrsStop`, depois do `integrate`, recoloca `x` e
  `y` guardados e zera `vx`, `vy` por 26 quadros: fica **Suspenso**. A pose `hrsHang` entra por `h.onHit`. **Três
  travas**: nada de bloco, gelo, branco ou som de racha (só sépia e o mostrador; não usa `frozen`); o Suspenso não
  desliza nem é empurrado; **uma vez por sequência** (`F.hrsPaused` zera quando o rival sai de `hitstun`/`juggle`).
  O mostrador desfaz projétil do rival de `hit.dmg` ≤ 40, pulando `solid`, `noClash`, `hold` e `active() === false`.
- **Meia-Noite** (Corda 12): o supremo ganha +2 de dano por ponto de Corda (no `step` da cena) e leva toda a Corda.
- **Sem Corda** (ou sem 72 quadros de round): `canStart` aceita e o `onStart` marca `F.hrsDry`: sai a versão sem corda.
- **Teto de objetos no palco**: no máximo **um** mostrador de Hora Parada e **um** `hrsDial` (outro apaga o anterior),
  com contorno de tinta e borda no `accent`. Critério de pronto: captura a 30% de `chrono` × `exorcist` com tudo armado.
- **Por que é dele.** O destino não é posto no palco (portas do `gate`, sombra do `ninja`, boneco do `puppeteer`,
  isca da `huli`): é só onde ele **já esteve**. Nada dele repete golpe (eco é da `huli` e do `kane`). O recurso não
  vem de apanhar (`kane`, `crown`) nem de distância (`astra`); não proíbe (`edict`); não cobra travessia (`gate`); não
  atrasa comando (`dream`) nem passo (`alga`, `holy`). A cura é dano desfeito, com prazo e teto, não roubo (`reaper`).
- **HUD.** `look.hudDraw` recebe o retângulo do medidor de especial: à esquerda dele desenha um **relógio de bolso**
  redondo com 12 marcas (as de 3 e 4, que são os preços, mais grossas) e o ponteiro grande na Corda. O **Guardado**
  não tem número: é um **trecho sépia na própria barra de vida**, desenhado a partir do mesmo retângulo com o
  deslocamento da barra em `src/ui/hud.js`. `look.hudLabel`: `CORDA n`, `SEM CORDA`, `MEIA-NOITE`, `FORA DE HORA`.

**Tempo guardado, determinístico e simétrico (como).** Ordem do quadro (`sim.js:212-222`): passo do slot 0, passo do
slot 1, empurrões, `projStep`, `combatStep`, `histPush`. Leitura simétrica só existe em `projStep` e `combatStep`.
- **O passado de posição é do motor.** `F.hist` é escrito pelo motor para os dois; o kit só lê com `histAt`.
- **O passado de vida é de uma entidade, não do `onTick`.** Há rivais que tiram vida no próprio passo (`dream.js:129`,
  `ice.js:120`, `spark.js:136`): gravado no `onTick`, o anel sairia um quadro adiantado no slot 1. Quem escreve é
  `PROJ.hrsRelogio` (`life: 1e9`, `noClash`, `noReflect`, `active() → false`, sem desenho): no `step` dela, em
  `projStep`, grava a vida no anel (`F.hrsLog`, 73 inteiros, clonável no replay), anota `F.hrsLogAt = M.frame` e
  recalcula `F.hrsSaved`. `projStep` roda depois dos dois passos e nos mesmos quadros do `histPush` (não anda em
  `hitstop`, super flash nem cinemática): anel e `hist` ficam no mesmo compasso. O `onTick` só **recria** a entidade
  quando falta (round novo; depois do supremo dele) e cuida de `hrsTickT`, `hrsOffT` e `hrsDeadT`.
- **Cinemática alheia.** Ganchos e `projStep` não rodam na cena. A vítima volta ao `fighterStep` ainda com `M.cine`:
  o `onTick` marca `F.hrsCineSeen` e, na primeira escrita com a marca, a entidade iguala o anel à vida atual e zera
  `hrsOffT`, `hrsDeadT` e o arrasto. **Estado do rival** só é lido em `projStep` (`hrsDial`, `hrsStop`).
- **Caminhos presos ao palco**: todo ponto passa por `clamp(x, -lim, lim)` (`lim = ARENA.half - ARENA.wallPad`) e
  `min(y, 0)`. O arrasto pára se o alvo entrar em `ko`, `koDown`, `down`, `getup`, `cineVictim` ou `grabbed`. Dois
  arrastos no mesmo alvo: o mais novo mata o mais velho (por `P.id`). Rival em Retrocesso é invulnerável.
- **Teste**: a mesma luta roteirizada (robôs, mesma semente), com os slots trocados e o palco espelhado, dá Corda,
  Guardado, caminho e vida **iguais quadro a quadro** em 600 quadros, com os três verbos no meio, contra `tide` e
  contra `dream` (que tira vida no passo). O roteiro não ergue o rival (limite do motor, item A1).

| comando | golpe | `desc` (texto do jogo) | números |
|---|---|---|---|
| especial | **Retrocesso** | Volta para a silhueta e desfaz parte do dano recente. Custa 3 de Corda. | `inv` 0–14, 10 quadros de caminho, +Guardado (até 45), 12 de Fora de Hora; emenda em `L1`, `K`, `LF` e `X` ao chegar. Sem corda: **Recuo do Relojoeiro**, 70 u para trás sem `inv` com corte curto (34) |
| → + especial | **Passo Adiantado** | Chega antes da hora: entra de ombro com o ponteiro erguido atrás. | `vel` 150 u em 6 quadros, 7/4/18, 62, médio; desenhado em quadros saltados, **tangível** |
| ↓ + especial | **Hora Parada** | Fecha a tampa do relógio: o rival fica suspenso onde está. Custa 3 de Corda. | estalo no 12 (40, raio 190), Suspenso 26; mostrador de 60 quadros. Sem corda: só o estalo (30) |
| ↑ + especial | **Meio-Dia em Ponto** | O ponteiro sobe das seis ao meio-dia e ele sobe junto. | `inv` 1–6, 24 + 44, lança; 7/10/22 |
| ← + especial | **Rebobinar** | Solta um mostrador que gira ao contrário: quem ele acerta volta para onde estava. Custa 4 de Corda. | `PROJ.hrsDial` 44, 560 u/s, vida 130; arrasto de 10 quadros. Sem corda: mostrador rachado, 30, sem arrasto |
| ↓ + pesado | **Chave de Corda** | Espeta a chave no rival e dá duas voltas: a corda que entra é a dele. | 14/4/22, 60, médio, alcance 110; **+2 de Corda no acerto ou no bloqueio**, nada no vazio |
| ← + pesado | **Doze Horas** | O ponteiro dá a volta toda no mostrador, das nove às nove. | 15/6/24, 84, médio, `kd`; pega atrás e na frente |
| no ar: especial | **Passo no Ar** | Avança no ar atrás da ponta do ponteiro. | impulso 520, 46, alto; 5/6/— |
| no ar: ↓ + especial | **Queda Cronometrada** | Cai a prumo com o contrapeso para baixo. | 44 + anel de choque no pouso (`PROJ.hrsRing`, 22, baixo, raio até 200, some em 12 quadros) |
| supremo | **Hora Final** | Pára o mundo e dá corda para trás: o rival revive o round inteiro de uma vez. | `CINE.hrsHoraFinal`, abaixo |

**Golpes de corpo** (dano · s/a/r · altura A/M/B; no ar o `r` é o pouso). Dano na escala do kit de hoje (`L1` 34, `H`
96), um pouco abaixo. O ângulo do ponteiro no acerto é a hora do nome (`sa` −90 é meio-dia, 0 são três, 90 são seis).

| id | nome | números | id | nome | números |
|---|---|---|---|---|---|
| `L1` | Três Horas | 32 · 4/2/9 · M | `L2` | Quatro e Meia | 36 · 5/2/11 · M |
| `H` | Meio-Dia | 88 · 13/4/22 · A | `HF` | Estocada dos Minutos | 82 · 12/3/21 · M, alcance 220 |
| `HU` | Das Seis ao Meio-Dia | 66 · 9/5/22 · M, lança | `K` | Bico de Bota | 48 · 6/3/12 · M |
| `KD` | Rasteira de Bancada | 52 · 8/3/16 · B, `kd` | `LF` | Minuto Adiantado | 36 · 6/3/12 · M |
| `LU` | Uma em Ponto | 36 · 7/3/15 · A, lança curto | `LD` | Sete e Meia | 34 · 5/2/10 · B |
| `LB` | Nove Horas | 34 · 8/3/14 · M (o contrapeso) | `KF` | Passo de Balancim | 56 · 9/3/15 · M |
| `KU` | Joelho de Mola | 52 · 8/3/18 · A, lança | `KB` | Coice de Catraca | 56 · 10/3/18 · M |
| `JL` | Corte Suspenso | 32 · 5/3/— · A | `JK` | Bota do Relojoeiro | 46 · 6/4/— · M |
| `JH` | Meio-Dia no Ar | 64 · 9/4/— · A | `JLD` | Seis no Ar | 34 · 6/3/— · A |
| `JHD` | Ponteiro Cravado | 60 · 10/4/— · A | `JKD` | Peso do Contrapeso | 46 · 8/4/— · A, quica |
| `LF2` | Minuto Seguinte | 30 · 6/3/14 · M | `LD2` | Oito em Ponto | 28 · 5/2/12 · B |
| `LU2` | Duas em Ponto | 30 · 6/3/18 · A, persegue no ar | `LB2` | Contrapeso de Volta | 30 · 7/3/16 · M, `pullTo` 70 |
| `K2` | Segundo Compasso | 40 · 6/3/14 · M | `KF2` | Balancim que Volta | 42 · 8/3/16 · M |
| `KD2` | Bancada Rasante | 38 · 7/3/16 · B (pega antes de cair) | `KU2` | Mola que Sobe | 40 · 7/3/18 · A |
| `KB2` | Catraca Inteira | 40 · 8/3/18 · M | | | |

**Dez combos fluidos** (`fx/chrono-combo.js`; cada um usa uma peça que só ele tem; dão +1 de Corda por acerto, até 3,
e **não gastam**: os que mexem no rival usam `hrsDragTo`, em linha reta e curto, sem ler o passado).

| id | nome | coreografia | dano |
|---|---|---|---|
| `LC` | Mola Solta | Três cortes em horas seguidas (três, quatro, cinco), cada um mais rápido que o anterior (9, 6 e 4 quadros), como mola que desenrola; no fim o ponteiro dá a volta inteira com o corpo junto (`big: 1`) | 18 + 18 + 22 + 62 = **120** |
| `LCF` | Três em Ponto | Três passos cravados, um por tique; a cada passo a ponta bate às três horas exatas, sem balanço; no terceiro a ponta atravessa e o anel do contrapeso volta pela nuca do rival e o traz (`pullTo` 60) | 18 + 18 + 20 + 64 = **120** |
| `LCD` | Seis e Meia | Dois cortes baixos; o "olho" vazado da ponta engancha o tornozelo e ele puxa a haste como quem tira um ponteiro do eixo: o rival senta (`kd`) | 18 + 18 + 22 + 66 = **124** |
| `LCU` | Escapamento | Palma que lança; ele sobe junto e as quatro engrenagens saem da órbita e prendem o rival dente a dente: três trancos para cima, com parada entre eles, e o ponteiro o desce (`akb` para baixo + `gb`) | 20 + 3 × 16 + 62 = **130** |
| `LCB` | Volta do Ponteiro | Corte que afasta; ele vira de costas, puxa a coroa do relógio com dois dedos e o rival **volta de ré** os 110 u que tinha andado (`hrsDragTo`), direto no contrapeso que o esperava por cima do ombro | 20 + 22 + 84 = **126** |
| `KC` | Tique-Taque | Quatro chutes em metrônomo exato, um a cada 8 quadros (baixo, médio, baixo, alto); a corrente balança no mesmo compasso e, no quarto, o relógio de bolso sobe no fim dela e acerta o queixo | 22 + 22 + 24 + 58 = **126** |
| `KCF` | Segundo Perdido | Joelhada; falta um segundo: ele some por 4 quadros desenhados (tangível, `noPush`) e já está 90 u além do rival, de costas para ele; o coice devolve o rival para o lugar de onde o Mestre saiu (`wb`) | 24 + 22 + 84 = **130** |
| `KCD` | Pêndulo | Segura o ponteiro na horizontal acima da cabeça, com as duas mãos, e o corpo balança pendurado nele: ida (rasteira), volta (calcanhar na panturrilha) e a terceira ida, mais alta, senta o rival (`kd`) | 26 + 30 + 72 = **128** |
| `KCU` | Corda no Céu | Chute que lança; ele encaixa a ponta do ponteiro sob o rival e gira a haste como chave de corda: o rival roda no ar três vezes (reação `hrsSpin`) e na terceira é solto por cima (`kb` diagonal) | 24 + 3 × 16 + 60 = **132** |
| `KCB` | Hora Trocada | Coice de costas; ele ergue o ponteiro na horizontal como catraca, o rival passa por baixo de um lado e ele do outro (troca de lado por roteiro) e o calcanhar fecha nas costas | 26 + 26 + 78 = **130** |

**Supremo: Hora Final** (`CINE.hrsHoraFinal`, 300 quadros, eventos `hrsX*`, `Supreme.extra.hrsHoraFinal`). O nome
fica; a cena é nova (saem os cinco ecos que golpeiam). Abertura `X`: `freeze` 22, `s` 26 (o acerto só existe depois do
super flash), `vel` fixo de 240 u em 20 quadros e o ponteiro desce (`cine`, 20). 14 (`hrsXStop`): tudo fica sépia
(`Kairos.grade`) menos ele, o relógio e o ponteiro azul. 30 (`hrsXOpen`): abre a tampa e o mostrador cresce atrás do
rival, do tamanho do palco. 50 a 226 (`hrsXHour`, doze, um a cada 16 quadros): ele gira a coroa **para trás**, o
ponteiro gigante anda de marca em marca ao contrário e, a cada marca, o rival é puxado para uma posição passada do
round (as silhuetas sépia dele ficam empilhadas atrás) e toma de novo o golpe daquela hora, 15 cada (180). 244
(`hrsXNoon`): meia-noite; as silhuetas se juntam numa só. 258 (`hrsXFall`): o Ponteiro de verdade cai a prumo (70,
`wb`); o vidro racha e a cor volta. Total fixo **270**; o bônus de 2 por ponto de Corda (até 294) sai no `step` da
cena (precedente `nevoa-special.js:234`). As posições passadas são **desenho**. Depois: Corda 4, relógio recriado.

**Movimento (perfil 4.5, `draw-chrono-motion.js`).** Ele se move **em tiques**, como ponteiro de segundos: cada pose
chega de uma vez, passa um pouco do ponto, volta e fica imóvel até o próximo tique. `weight: 0.95`, `snap: 1.9`,
`antic: 0.6` (o preparo é dar corda: o corpo torce ao contrário), `over: 0.45` (o quique do ponteiro de segundos),
`follow: 0.3`, `lead: 'hand'`, `arc: 1` (tudo em arco de mostrador, nada em reta), `squash: 0.2`, `hold: 0.75`.
- `blend`: `'idle>walk': 4`, `'walk>idle': 3`, `'attack>idle': 7`, `'*>hitstun': 2`, `'air>land': 3`, `'idle>run': 5`.
- **Parado** (`ready`): ombros caídos, pescoço à frente, mão de trás nas costas com o relógio. O ponteiro fica
  **suspenso, marcando onze horas** (`sa` −120, `sg` 112), longe do chão. `idle.breath { amp: 0.6, period: 4 }`,
  `shift { 2, 12 }`. `hooks.pre`: a cada 60 quadros a cabeça dá **um tique** (1,5° num quadro, decai em 8).
- **Alerta** (`idle.alert { dist: 230, lean: -2, pose: 'hrsAlert' }`, com o rival **atacando** perto): o ponteiro cai
  das onze para as duas, apontado para o rival; a mão de trás abre a tampa (`aux` 1).
- **Gestos** (`idle.fidgets: [{ anim, every }]`): `fid.hrsCheck` (confere a hora e fecha a tampa com estalo;
  `[300, 520]`), `fid.hrsWind` (três voltas na coroa; `[420, 700]`), `fid.hrsLoupe` (baixa a lupa e examina a ponta
  do ponteiro; `[480, 800]`), `fid.hrsSet` (acerta o ponteiro com um dedo; `[360, 600]`).
- **Andar**: `loco { sway: 2, bob: 1.5, lean: 0.5, brake: 'hrsBrake' }`. O pé pousa e o tronco **pára** 3 quadros
  (`hooks.post`, fora de golpe); o ponteiro, sempre no ar, **salta um minuto** a cada passo e nunca toca o chão.
- **Correr** (pose `run` do `CHAR_DEFS`, `C.runPose`): ponteiro **de pé no ombro**, como escada; a ponta não arrasta.
- **Freada** (`hrsBrake`): **pára num tique**, sem giro e sem cravar nada; só guarda-pó, corrente e lentes continuam.
- **Ar** (`air { rise: 'hrsRise', apex: 'hrsApex', fall: 'hrsFall', apexV: 240 }`). Subida: ponteiro no meio-dia.
  Ápice: **a pose pára** (`hold` alto), ponteiro às três, relógio flutuando. Queda: ponteiro às seis, guarda-pó em sino.
- `react { pop: 0.9, arms: 0.7, guard: 1, splat: 0.9 }` (apanha rígido; o relógio salta da mão). `moves`:
  `L1 { antic: 0.2, snap: 2.2 }`, `H { antic: 1, over: 0.55, hold: 0.8 }`, `SN { antic: 0, snap: 2.4, hold: 0.9 }`.
- **Retrocesso no desenho.** O corpo é desenhado **de ré** (`hrsRewind`, o andar ao contrário; o aparelho recebe a
  velocidade com o sinal trocado) e ficam 4 contornos sépia. **Suspenso** (rival): `hrsHang` em `GENERIC_ANIMS`.
- **Entrada**: o Atrasado chega primeiro e ele 1,2 s depois, nas pegadas dela. **Vitória**: dá corda e ouve o relógio.

**Efeitos e sons** (`fx/chrono*.js`, `sfx-chrono.js`). Três linguagens no lugar do brilho genérico. **Rebobinar**:
contornos sépia em fila, recolhidos de trás para a frente (o rastro encolhe em vez de sumir). **Pausa**: o que pára
perde a cor para sépia dentro de um círculo com as doze marcas. **Tique**: todo impacto do ponteiro desenha um setor
de mostrador (da hora de onde o corte veio à hora em que bateu), em aço azul com borda de latão. `FXD`/`FXP`:
`hrsCut`, `hrsButt`, `hrsDial`, `hrsRewindTrail`, `hrsRewound`, `hrsStop`, `hrsHang`, `hrsDry`, `hrsKey`, `hrsRing`,
`hrsX*`. Som de relojoaria fina, **sem sino** (é do Kane): `hrsTick`, `hrsTock`, `hrsCut`, `hrsSpring`, `hrsRatchet`,
`hrsLid`, `hrsRewind` (tique-taque ao contrário), `hrsStop` (2 quadros de silêncio e o **gongo de mola**), `hrsX*`.

**IA** (`AI_PLUS.chrono` + `hrsAiHook`, modelo `nauAiHook`; base `plan: 'poke'`, `range 170`, `keep 250`).
**Retrocesso**: Corda ≥ 3, livre, e Guardado ≥ 20, ou rival atacando a menos de 200 com o Atrasado a mais de 90 u e
fora do alcance dele. **Rebobinar**: Corda ≥ 4 e o rival 140 u ou mais longe do que estava 72 quadros atrás.
**Hora Parada**: Corda ≥ 3, contra pulo (rival no ar a menos de 190); do nível 7 para cima, no meio de sequência.
**Chave de Corda**: Corda < 3 e rival a menos de 120, de preferência na guarda. Supremo com Corda ≥ 9. Meta de B5:
Corda gasta em mais da metade das partidas nos níveis 4 e 8.

**Cuidados.**
- **Vizinhos** (além de "Por que é dele"): `puppeteer` (sem caudas, sem fraque, ombros caídos contra o ereto dele);
  `exorcist` (ponteiro nunca de bengala, freada sem giro); `kane` (sem bronze, sem sino, sem eco); `dream` (sem
  areia); `hood` (o Atrasado não se quebra e é um só); `storm` (distância e ponta que arrasta); `infernal` (a
  corrente dele só segura o relógio); `reaper` (número de vida no HUD).
- **Sobra do kit velho.** Apagar e conferir com busca: `ch[A-Z]`, `CH_`, eventos `chrono*`, `CINE.horaFinal`,
  `AI_DATA.chrono` antigo, `look.idleFn` e os dois projéteis sem prefixo: `PROJ.rewindBolt` e `PROJ.sandCloud`.
- `afterState`: `F.hrsPath` fora do `SN` é apagado. `Puppet` (`env.M === null`): Corda 4, sem silhueta, `F.ib` checado.
- Testes (rival `tide`, `koi`, `kane` ou `dream`): todo golpe acerta o oponente parado; custo e versão sem corda;
  Guardado (taxa, teto, envelhecimento, sem cinemática, sem recuperar duas vezes); Fora de Hora; as três travas do
  Suspenso; `HD` sem Corda no vazio; teto de objetos; entidade do relógio recriada no round e depois do supremo.
- Acima de 60% no equilíbrio: baixar o teto do Guardado (45 → 35) e depois o tique (150 → 180), antes do dano.

## O que muda em relação ao kit antigo

- **Fica em espírito**: a silhueta de 72 quadros e o Retrocesso para ela; o Rebobina por mostrador lento; o Passo
  Adiantado; o anti-aéreo das seis ao meio-dia; o Passo no Ar e a Queda Cronometrada; os cortes com nome de hora; os
  nomes Três em Ponto, Tique-Taque, Pêndulo, Volta do Ponteiro, Segundo Perdido, Hora Trocada e Hora Final; o glifo.
- **Nasce novo**: Corda no lugar das recargas, Guardado, Fora de Hora, Hora Parada no lugar da Areia Pesada, Chave de
  Corda, golpes, combos, cena do supremo, movimento e corpo. **Sai**: golpes-eco, areia, ampulheta, mostrador nas
  costas, sobretudo, bronze, sinos e o supremo dos cinco ecos (310 de dano; o novo dá 270 a 294).

## Decisões para o usuário

1. **O Retrocesso devolve vida?** Proposto: metade do dano dos últimos 1,2 s, teto de 45, como trecho sépia na barra
   de vida. Alternativa: só posição, como hoje. **Recomendo devolver**: é o que põe "o que está guardado" na tela.
2. **Retrocesso e Rebobina deixam de ser de graça.** Hoje só têm recarga (150 e 240 quadros). Na ficha custam **3 e 4
   de uma Corda que começa em 4**: no começo do round dá para um, não para os dois. **Recomendo o custo** (é o
   recurso com risco que o plano pede); se parecer apertado, a Corda começa em 6.
3. **Os golpes-eco saem, e isso contraria o `Next-plan.md` B3**, que pedia "efeitos de eco (o golpe que se repete)" e
   listava areia como opção. A Raposa e o Kane já têm eco que repete golpe; areia é do Senhor do Sono; bronze e sino
   são do Kane. **Recomendo tirar os três** (eco só como imagem no supremo, ponteiro de aço azulado).
4. **A Hora Parada suspende o rival por 26 quadros?** A crítica cruzada aprovou com as três travas. Alternativa
   contida: só desfazer projéteis. **Recomendo a versão cheia.**

## Notas da revisão

- **Aceito**: dano na escala do kit de hoje e total nos combos; anel de vida por entidade em `projStep`; cinemática
  alheia; Suspenso por `hitstun`/`juggle`; projéteis pulados; abertura e bônus do supremo; silhueta (guarda-pó,
  `tw 17`, ombros caídos, `rig.scale 1.0`, `spearLen 168`); ponteiro às onze, freada sem giro; `HD` só no contato;
  Guardado na barra de vida; `SEM CORDA`; teto de objetos; `idle.fidgets`, `C.runPose`, alerta e HUD como o motor faz.
- **Nomes trocados**: Passo Atrás → Recuo do Relojoeiro (Marionetes); Volta Inteira → Doze Horas (Exorcista); Âncora
  → Balancim (Carcereiro e Marionetes); Rasteira do Pêndulo → Rasteira de Bancada.
- **Mantido contra a crítica**: (a) `H` 88 e `HF` 82, acima da faixa de 58 a 72 da crítica de viabilidade: o pedido
  foi a escala do kit de hoje (`H` 96, `HF` 90), e ele é lento e frágil colado; é o primeiro número a cair se passar
  de 60%. (b) O nome **Pêndulo** no `KCD`: já é dele no kit de hoje, e a cena não finca mais o ponteiro no chão.
