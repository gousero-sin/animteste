# gate — Mestre dos Portais

Refeito do zero no motor 4.5 (versão final). Categoria **ARCANOS**. Fica do kit antigo só o `id`, a posição no elenco
e o tema PORTAIS. Fatos do motor conferidos em 20/11/2026 (`src/engine/fighter.js`, `combat.js`, `sim.js`,
`projectile.js`, `cine.js`, `camera.js`): os ganchos usados abaixo existem; nenhum gancho novo de motor é pedido.

- **name** `Mestre dos Portais` · **short** `PORTAIS` · **glyph** `扉` (folha de porta) · **prefixo** `prt`
  (conferido com busca de `prt`, `Prt` e `PRT` em `src/`, `tools/` e `tests/`: zero ocorrências; o `pg*` antigo some)
- **arma do rig** `spear` curto (`spearLen: 126`, `staffMass: 0.7`), desenhado como a **Chave-Mestra**: chave de ferro
  do tamanho de um braço e meio. `tip` é o palhetão (os dentes), `butt` o anel, `mid` a haste. O Kane usa `spear`
  curto para o martelo (`src/fighters/kane.js:63`): copie dele como o desenho próprio cobre a haste genérica.
- **Conceito.** O Porteiro do Avesso. Ele não abre buracos no ar: acha a fechadura que toda superfície tem (o chão, a
  parede, o teto) e destranca uma **porta** ali. Porta não teletransporta ninguém: quem **cai ou voa** para dentro de
  uma sai pela outra **com a mesma velocidade**, virada para onde a outra aponta. Ele não bate forte; quem bate forte é
  a queda. O rival que despenca alçapão abaixo e sai pela escotilha, de novo e de novo, chega rápido demais, e o
  Porteiro só precisa estar parado na saída com a chave armada, como quem rebate uma bola.
- **Silhueta.** Alto e magro, ereto como porteiro de hotel antigo. **Quepe alto de pala dura** e **fraque de duas
  caudas longas** (até a panturrilha) são as duas formas que se leem a 30%. O tronco é uma **jaqueta de libré curta,
  até a cintura**, de gola alta e duas fileiras de botões de latão: nada de sobretudo longo (fica longe do Constantino;
  compare os dois lado a lado a 30% antes de fechar). Luvas brancas, calça reta, botinas. Rosto: máscara oval preta
  com uma **fechadura recortada** pela qual sai luz. A Chave-Mestra fica no ombro na guarda, como o bastão da libré.
- **Peças físicas.**
  - **Molho de chaves**: `PhysRope` de 6 nós no cinto, argola com 7 chavinhas (pingentes de 2 nós). Tilinta no andar,
    chicoteia nos giros, abre em leque na queda. Som próprio a cada impulso forte.
  - **Fraque**: dois `strip` de `look.cloth` do quadril para trás (`len` 78, pesados, `wind` 60), em tesoura no chute
    aéreo, grudados nas pernas na queda; um `waist` curto (aba da libré); e a jugular do quepe, `PhysRope` de 3 nós.
- **As portas** (`src/fx/gate.js`, lendo `F.prtDoor`; nada é redondo, aros e anéis eram do kit antigo):
  - **De pé e na parede** (vistas de frente): batente retangular de madeira escura `#3a2a22`, ferragem de latão, duas
    folhas com **dobradiça de mola** (ângulo amortecido que passa do ponto ao bater e ao abrir). Dentro, o céu do outro
    lado: **Porta do Dia** (céu claro com nuvens) e **Porta da Noite** (violeta com estrelas); o par é sempre um de cada.
  - **Alçapão** (no chão, vista lateral): trapézio em perspectiva na faixa do chão (124 u em cima, 150 embaixo, 18 de
    fundo), contorno de tinta grosso (3 px a 100%), as duas folhas abrindo **para baixo da linha do chão** dentro de um
    recorte (máscara do trapézio) com o céu do par lá dentro, e uma **coluna de luz fina** subindo da fresta (60 u,
    cor do céu). A **escotilha** é o mesmo desenho invertido na linha do teto, coluna de luz descendo.
  - **Fora do quadro**: porta fora da câmera vira uma seta de latão na borda da tela com a fechadura acesa (Dia ou
    Noite); a escotilha ganha uma fechadura na borda de cima sempre que ficar acima do enquadramento.
  - Capturas em fundo claro (Templo Nevado) e escuro, a 100% e a 30%: o alçapão tem de ser visto.
- **Paleta.** Libré azul-ardósia `#1d2233` (sombra `#10131d`, luz `#2f3650`), latão `#c99a3e` / `#f1cf7a`, luvas
  `#efe6d2` **com contorno de tinta grosso** (como o quepe: some no fundo claro sem ele), luz do Dia `#ffe08a`, da Noite
  `#9d8cff`. `accent: '#ffb347'` (luz do Dia/latão, o accent que o `gate` já usa no elenco; o violeta ficaria a poucos
  graus do Mestre das Marionetes, `#b48cff`, na mesma aba ARCANOS), `glowRGB: '255,224,138'`, `smearRGB: '255,179,71'`.
  O violeta `#9d8cff` fica só dentro da Porta da Noite. Fio de luz âmbar na pala e na borda das caudas.
- **Papel.** Armadilheiro de geometria (`hp: 960`, `walkF: 250`): fraco no corpo a corpo puro, perigoso com par aberto e
  rival fora do chão. Perde para quem fica no chão, pressiona e arromba fechaduras.

**Mecânica: Portas do Avesso e Momento** (estado e ganchos em `src/moves/gate.js`).

- **Portas** (`F.prtDoor`, no máximo 2; cada uma `{ surf, x, y, n, life, warm, lockT, standT }`). `surf`: `floor`
  (**alçapão**, boca de 124 u em `y = 0`), `ceil` (**escotilha**, 124 u em `PRT_CEIL = -360`), `wall` (porta na parede
  em `x = ±(ARENA.half - ARENA.wallPad)`, boca de `y = -190` a `-20`) e `stand` (porta de pé no palco, mesma altura,
  normal para um lado só). Nasce onde a chave **crava** (`PROJ.prtKey`) ou onde ele a enfia (`SD`, `SB`). Aquece
  `PRT_WARM = 18` quadros, vive `PRT_LIFE = 480`. Porta nova fecha a mais velha. Sozinha fica fechada; com duas, o par
  abre. **Distâncias**: o par não passa de `PRT_PAIR_MAX = 880` u, e a chave que crava a mais de `PRT_REACH = 900` u de
  **qualquer um dos dois lutadores** não abre porta (tilinta e some).
- **A escotilha é sobretudo saída.** O pulo mais alto chega a ~220 u e os lançadores a 84–175 u: ninguém sobe até ela
  em jogo normal. Para entrar pela escotilha o topo do corpo (`y - 190·R.s`) tem de cruzar `-360` subindo a 650 u/s ou
  mais, o que só acontece com quem **sai de um alçapão** a alta velocidade (trampolim). O jogo dela é a queda sem fim.
- **Onde a travessia roda.** Numa entidade `PROJ.prtNet` do Porteiro (uma por lutador): `active: () => false`,
  `noClash`, `noReflect`, `w = h = 0`, `x = 0`, `life` enorme e `P.t = 40` fixado a cada passo (a IA alheia, `ai.js:286`,
  só ignora inativo com `P.t > 30`). O `onTick` recria se não houver (o `startRound` zera `M.projectiles`). O
  `def.step` dela testa os **dois corpos** e os projéteis. O `projStep` roda depois dos dois `fighterStep`, do
  `resolvePush` e do `chainTether` e antes do `combatStep` nos dois slots: a decisão não depende do slot. Hitstop,
  cinemática e super flash pulam o `projStep`, então ali não há travessia (documentado; quem pousa no flash só pousa).
  Quem chama `holdProj` (telecinese) tem de pular `P.type` que comece com `prt`.
- **Teste por corpo** (previsão do próximo `integrate`, porque ele prende `y` em 0 e `x` na parede): `vy' = min(fallMax ×
  (juggle/ko ? 1,4 : 1), vy + g·DT)` com `g = statsOf(B).gravity · B.grav`, × `(0,92 + juggle·0,045)` em juggle,
  × 0,12 em `airdash`, × `glide.g` planando, e `DT × slowK` se `B.slowT > 0`. Uma função `prtGravity(B)` copia o
  `integrate` linha a linha, com teste que compara as duas. Pontos testados: **alçapão** o pé (`B.y` cruza 0) com
  `|B.x - x| ≤ 62`; **escotilha** o topo (`B.y - 190·R.s` cruza `PRT_CEIL`); **parede e de pé** o centro
  (`B.y - 95·R.s` entre -190 e -20) com `B.x` cruzando a boca. Velocidade mínima de entrada pela normal
  `PRT_MIN_IN = 300` (escotilha 650). Andar por cima do alçapão não derruba ninguém.
- **Saída**: 30 u para fora da boca da outra porta, com piso `PRT_MIN_OUT = 520` u/s na normal. **Trava de câmera**: se
  a saída ficar a mais de `ARENA.maxSep - 60 = 900` u do **outro lutador**, a porta tranca (`prtLocked`, faísca na
  fechadura) e o corpo segue a física normal: assim o `resolvePush` nunca arrasta ninguém depois de uma travessia.
- **Rotação da velocidade** (mundo, `y` para baixo; `vn` = velocidade para dentro da porta, positiva; `sx` = sinal da
  normal da porta de saída, +1 virada para a direita; `si` = o da porta de entrada). Só usa `vx`, `vy`, `sx`, `si` e
  `|vx|`, então o espelho dá exatamente o resultado espelhado:

  | entra ↓ / sai → | alçapão (sobe) | escotilha (desce) | parede ou de pé (`sx`) |
  |---|---|---|---|
  | alçapão, `vn = vy` | `(vx, -vn)` trampolim | `(vx, +vn)` queda sem fim | `(sx·vn, -|vx|)` canhão |
  | escotilha, `vn = -vy` | `(vx, -vn)` | `(vx, +vn)` | `(sx·vn, -|vx|)` |
  | parede/de pé, `vn = -si·vx` | `(-si·vy, -vn)` | `(-si·vy, +vn)` | `(sx·vn, vy)` corredor |

  Um teste por casa da tabela (9), cada um rodado também espelhado e nos dois slots.
- **Quem não passa**: `cine`, `cineVictim`, `grabbed`, `ko`, `koDown`, `down`, `tech`, `getup`, `intro`, `victory`,
  `timeLose`, `frozen`, `thaw`, `wall`, corpo com `noPush` ou preso no grilhão (`B.boundT > 0`; o `chainTether` o
  puxaria de volta no mesmo quadro). Recarga por corpo `B.prtCD = 10`. No máximo `PRT_LOOPS = 4` travessias por voo
  (`B.prtLoops`, zera quando o corpo pousa sem atravessar); na quinta a porta tranca.
- **O Porteiro atravessa pouco.** Ele só entra por porta (a) nos ativos de `SF` e `JSD`, ou (b) caindo/voando a 900 u/s
  ou mais na normal. Andar, correr e dar dash nunca o levam a outro lugar. Ao entrar, o hook o põe na boca de saída e
  troca o golpe com `startMove(M, F, 'SF_out' | 'JSD_out')`, golpes `hidden: true` fora da contagem dos 49: quadros
  1–9 são a **saída vista** (folhas abrindo, ele saindo de lado, `inv`, sem caixa de golpe, `F.grav = 0` e velocidade
  zero no `afterState`, guardada em `F.prtOut`); no 10 recebe a velocidade girada e tem 14 ativos (52 + Rebatida no
  `SF_out`, 44 + Rebatida no `JSD_out`). `SF` com travessia ganha `cd` 90. Ele nunca sai atrás do rival por roteiro.
- **Projéteis**: os de `P.vx/P.vy` sem `def.step` atravessam com a velocidade girada (teste de segmento entre a posição
  guardada em `P.prtPx/prtPy` e a atual); os de `def.step` alheios só mudam de lugar; **exceção**: todo `PROJ.prt*`
  integra a própria gravidade em `P.o` e recebe a velocidade girada. `solid`, `hold` e os do supremo nunca passam. O
  dono não muda. A chave dele que atravessa ganha 20% de velocidade e +8 de dano (`P.hitOverride`).
- **A Chave** `PROJ.prtKey` (`limit: 1`, `vx` 1250, gravidade 1400 no `def.step`, vida 70, 34 de dano). No `def.step`,
  **antes** do corte de `|x| > ARENA.half + 40` (`projectile.js:108`): cruzou `y = 0` → alçapão; `|x| ≥ 966` → porta
  na parede; `y ≤ PRT_CEIL` → escotilha; em todos os casos `PRT_REACH` vale. Acertou: alçapão aos pés do rival.
- **Momento** (`B.prtV`). Cada travessia do **rival** faz `prtV = min(3600, max(prtV, |v_entrada|) + 260)`. É conta
  dele: o `integrate` limita a queda a `fallMax × 1,4`, a velocidade real satura e o Momento sobe. Sem travessia por 20
  quadros cai 8 por quadro; zera quando o rival pousa ou é derrubado.
- **Rebatida** (`modHit`). Golpe dele em rival com `prtV > 700`: `+min(70, round((prtV - 700) · 0,03))`; nos golpes
  `prtBat: true` (`HU`, `JH`, `SF_out`, `JSD_out`, finais de combo) é `+min(110, round((prtV - 700) · 0,045))`, com
  `wb: true`, `stop + 4` e empurrão de `min(1400, prtV · 0,45)`. O Momento zera. Travessia sozinha não dá dano.
- **Contrajogo do rival** (no `def.step` da `prtNet`, antes do combate):
  - **Arrombar**: golpe ativo do rival (`mv.hits`, `worldBox`) na fechadura (36×36) fecha a porta, sem `hitMask`.
  - **Pisar em cima**: rival no chão, fora de `attack`, por 45 quadros sobre um alçapão o tranca (`standT`).
  - Porteiro em `juggle` ou `down` fecha o par; golpe único de 60+ nele fecha a mais velha. `SN` tem `cd` 50.
- **Troca de round** (`startRound` faz `Object.assign`; campos estranhos ficam): no `onTick`, com `F.st === 'intro'` ou
  `M.phase !== 'fight'`, zerar portas, `prtOut` e, nos dois corpos, `prtV/prtCD/prtLoops/prtStand` (rival com `|| 0`).
- **HUD.** `look.hudDraw`: plaquinhas Dia e Noite (apagada, fechadura acesa, folhas abertas com a vida num filete) e
  velocímetro em arco do `prtV` do rival (marca dos 700, bônus da próxima rebatida). `look.hudLabel`: `SEM PORTAS`,
  `PORTA SEM PAR`, `PAR ABERTO`, `MOMENTO 2.4k`, `REBATIDA`, `TRANCADA`.
- **Espelho.** Cada um tem o próprio par (placa `I`/`II`, slot 1 no tom alternativo) e a própria `prtNet`; os campos
  `prtV`, `prtCD`, `prtLoops` são do corpo e não contam em dobro.

| comando | golpe | o que faz |
|---|---|---|
| especial | **Chave Lançada** | Arremessa a chave girando (`PROJ.prtKey`, `cd` 50). Acerta: 34 e alçapão aos pés do rival. Parede: porta na parede. Cai: alçapão onde cair |
| → + especial | **Mergulho na Porta** | Corre 22 quadros de chave em riste. Cruzando uma porta aberta dele, troca para `SF_out` (ver acima). Sem porta: aríete de dois acertos (24 + 30) |
| ↓ + especial | **Alçapão** | Crava a chave no chão 140 u à frente e gira: alçapão ali (aquece 12). A ponta acerta baixo, 30 |
| ↑ + especial | **Escotilha** | Anti-aéreo: a chave sobe num arco de rebatida, invulnerável nos quadros 1 a 6, dois acertos (28 + 36) que lançam; a chave segue e abre a escotilha acima dele (saída para a queda sem fim) |
| ← + especial | **Porta de Pé** | Bate no chão, 90 u atrás dele, uma porta solta de boca virada para ele. A batida acerta quem estiver atrás (36, cruzada). É armadilha para o rival, não rota de fuga dele |
| ↓ + pesado | **Gancho no Tornozelo** | Rasteira com o palhetão: o rival sobe de cabeça para baixo (54, `juggle`, `vy` −760) e cai no alçapão se houver |
| ← + pesado | **Batente** | Giro de costas com o anel; contra-giro de perto (`pullTo: 90`), 62 |
| no ar: especial | **Chave em Mergulho** | Arremessa a chave a 45° para baixo: alçapão onde cravar, 30 se acertar |
| no ar: ↓ + especial | **Pisar no Alçapão** | Mergulho reto (`vy` 1700). Sobre alçapão dele troca para `JSD_out`. Sem porta: pisão com `gb`, 48 |
| supremo | **A Casa de Mil Portas** | `CINE.prtHall`, ver abaixo |

Golpes de corpo: `L1` Toque de Anel, `L2` Palhetão, `H` Arrombo (estocada de duas mãos, aríete), `HF` Ferrolho
(estocada longa que avança), `HU` Rebatida (giro de baixo para cima, de taco, lançador, `prtBat`), `K` Sola de Porteiro
(sola reta), `KD` Rodapé, `LF` Passo de Soleira, `LU` Pala Erguida, `LD` Chave no Trinco, `LB` Meia-Volta da Chave,
`KF` Pontapé de Libré (`wb`), `KU` Joelho de Escada, `KB` Coice de Batente, `JL` Chave Caída, `JK` Tesoura de Fraque,
`JH` Rebatida no Ar (`prtBat`), `JLD` Chave Pendurada, `JHD` Martelo da Fechadura (`gb`), `JKD` Pisão de Soleira. As
sequências (`LF2` `LD2` `LU2` `LB2` `K2` `KF2` `KD2` `KU2` `KB2`) seguem o golpe-mãe: chave, pala, fraque e sola.

**Dez combos fluidos.** Portas **de bolso**: o roteiro abre um par efêmero (vida 40, fora de `F.prtDoor`, mesmas regras
de distância) e **só o rival** atravessa, pela mesma função da travessia. Velocidade só cresce quando um golpe empurra.

| id | nome | coreografia |
|---|---|---|
| `LC` | Molho de Chaves | Três toques (anel, haste, palhetão) com o molho chicoteando; o quarto enfia a chave no peito dele como numa fechadura e gira: ele roda no lugar e cai |
| `LCF` | Porta Giratória | Uma porta giratória de quatro folhas nasce em volta do rival; cada empurrão gira uma folha que bate nele; na quarta volta ele é cuspido contra a parede (`wb`) |
| `LCD` | Rolha | Rasteira; alçapão de bolso sob o rival, ele afunda; o par é um segundo alçapão 120 u à frente do Porteiro, e o rival sobe dele como rolha de garrafa direto no `HU` (Rebatida) |
| `LCU` | Elevador | `HU` lança; alçapão de bolso ao lado dele, escotilha de bolso em cima; a cada queda que passa à altura do peito ele dá um tapa de chave para baixo (`vy` +500, é o tapa que acelera); três voltas; a porta tranca e o `JH` rebate |
| `LCB` | Porta dos Fundos | Empurrão de anel joga o rival para trás numa porta de pé atrás dele; o par está 120 u atrás do Porteiro, virado para ele: o rival sai voando contra as costas dele, que faz meia-volta e rebate (`prtBat`) |
| `KC` | Címbalo de Folhas | Cinco chutes; a cada um, uma folha de porta de pé bate junto como címbalo; o quinto chuta a própria porta, que cai em cima do rival |
| `KCF` | Corredor | Dois pares de pé em fila; o chute manda o rival pelo primeiro, ele sai do segundo de frente para outro chute que o manda pelo seguinte; sai da última porta contra a parede (`wb`) |
| `KCD` | Alçapão do Palco | Rodapé; o rival cai no alçapão de bolso e despenca da escotilha acima; o calcanhar do Porteiro, já no ar, desce no meio da queda (`gb`) |
| `KCU` | Céu Aberto | Joelho que levanta; `JKD` o pisa para dentro de um alçapão de bolso; ele cai da escotilha bem em cima do Porteiro, que sobe em tesoura de fraque (`JK`) ao encontro; segunda volta e o chute final o manda para a parede |
| `KCB` | Porta na Cara | Giro de costas; uma porta de pé abre atrás do rival, o chute o manda por ela, ele volta pela outra e dá com a folha batendo na cara |

**Supremo: A Casa de Mil Portas** (`CINE.prtHall`, 300 quadros, eventos `prtX*`). 0: ele gira a chave no ar e a tela
se fecha numa **fechadura** de luz (máscara Kairos). 30: um corredor sem fim de portas em perspectiva; o rival "cai"
pelo primeiro alçapão **só no desenho** (o `cineStep` prende a vítima em `y ≤ 0`, `cine.js:56`: a queda é a máscara
do corredor no `Supreme.extra`, a trilha dela fica no chão). 60 a 210: cinco travessias; a cada saída o céu troca
entre Dia e Noite, as linhas de velocidade crescem, e o Porteiro já está na porta seguinte e rebate (`dmg` 30, 32, 34,
36, 38 nos quadros 80, 110, 140, 170, 200). 220: as portas batem em cascata, da mais longe para a mais perto. 245: o
rival sai da última escotilha e cai dentro da fechadura da chave erguida; 260: a chave gira, `clac` (final 120, `wb`).
Total 290. Bônus da Rebatida: o `S.step` guarda o `prtV` do rival no quadro 1 e, no 230, aplica
`min(40, round((prtV0 - 700) · 0,03))` do mesmo jeito do evento `dmg` (`hp` mínimo 1, `comboHits`, `cineHit`).
Final: uma porta fechada com luz por baixo. Depois: portas fechadas, `prtV` zerado. Animação em `anims['cine.prtHall']`.
O `cineStep` passa direção nula ao `doHit` do golpe final, então o `kb` do CLAC não empurra ninguém: no quadro 261 o
`S.step` dá ao rival `vx` 560 (760 no KO) para longe do Porteiro, dividido pelo `weight`. Ele termina caído a 200–300 u
(330–470 no KO), sem atravessar o corpo dele (acabamento, 21/11/2026; capturas `out/final45/gate/acab2-supremo-fim*.png`).

**Movimento (perfil 4.5)**, objeto completo do `defineMotion('gate', …)`:

```js
{ weight: 1.1, snap: 1.35, antic: 0.6, over: 0.35, follow: 0.55, lead: 'hand', arc: 0.75, squash: 0.3, hold: 0.55,
  air: { rise: 'prtRise', apex: 'prtApex', fall: 'prtFall', apexV: 250 }, loco: { sway: 2, bob: 2, lean: 0.8, brake: 'prtBrake' },
  idle: { breath: { amp: 1, period: 3.8 }, shift: { amp: 3, period: 6.5 }, alert: { dist: 240, lean: -2, pose: 'prtAlert' },
    fidgets: [{ anim: 'fid.prtJingle', every: [280, 480] }, { anim: 'fid.prtPeek', every: [400, 700] }, { anim: 'fid.prtCap', every: [340, 600] }] },
  moves: { HU: { antic: 1, over: 0.5, hold: 0.7 }, SN: { antic: 0.8, snap: 1.6 }, H: { antic: 0.9, lead: 'chest' },
    L1: { antic: 0.2, snap: 1.7 }, SF_out: { antic: 0, snap: 1.8, over: 0.6 }, JSD_out: { antic: 0, snap: 1.8 } } }
```

- Formal e rígido no parado, súbito no golpe: o tronco não balança; quem tem vida é o molho e o fraque.
- Parado: chave no ombro. Alerta: a chave desce como cancela. Gestos: sacudir o molho, espiar por uma fechadura, pala.
- Andar: passo de porteiro, joelho alto e pé plantado; a freada crava o palhetão no chão e ele desliza apoiado.
- Ar: `prtRise` segura o quepe, `prtApex` abre o fraque, `prtFall` chave para baixo como pé-de-cabra. Saída de porta:
  `hooks.post` estica 10% ao longo da normal de saída por 4 quadros (fora dos ativos).
- Apanhando: o quepe tomba e volta; a chave nunca sai da mão. Poses `prtReady`, `prtBat`, `prtTurn` (girando a chave
  na fechadura), `prtEmerge` (saindo de lado entre as folhas) e no rival `prtDrop` em `GENERIC_ANIMS` (braços para cima).

**Som (`sfx-gate.js`, tudo novo).** Chaves tilintando, ferrolho estalando, rangido de dobradiça, batida grave de
madeira, sopro com eco pela fresta e **sininho de porta de loja** a cada travessia, mais agudo quanto maior o Momento.
`prtJingle`, `prtThrow`, `prtKeyStick`, `prtUnlock`, `prtCreak`, `prtOpen`, `prtSlam`, `prtWhoosh`, `prtBell`,
`prtBat`, `prtRam`, `prtStand`, `prtLocked`, `prtPick`, `prtXLock`, `prtXHall`, `prtXSlams`, `prtXTurn`.

**Cuidados.**
- **Vista no salto de posição, para o ALVO.** Hoje só o próprio lutador se teleporta, e o `present.js:144` zera só
  `view.hist` e `view.Sprev`. No fx do `prtPass`, para o corpo que atravessou: zerar `view.hist` e `view.Sprev`, pôr
  `ready = false` em todo item de `view.cloths` e fazer um reset genérico que percorre o aparelho do `look.attach`
  (toda `PhysRope`/`OrbitSwarm`, `src/v4/phys.js:17` e `:63`). Prova obrigatória: filmes da queda sem fim contra cada
  lutador do elenco com peça física (cabeleira da Sargaça, caudas da Raposa, haori do Rōnin, capa da Destiny…), sem
  nenhum pano ou corda cruzando a tela.
- `C.hitPortal` (no `findHit`) é do kit antigo: **não use**. Golpe nenhum atravessa porta.
- Dano só pelo `modHit` e pelo `S.step` do supremo. Portas não empurram, não bloqueiam, não dão caixa de golpe.
- Testes: as 9 casas da tabela (e espelhadas), slot 0 contra slot 1 com a mesma semente (tolerância 1 u), quatro
  voltas, quem anda sobre o alçapão, `PRT_REACH`, trava dos 900 u, arrombar e pisar, round 2 e `trainingRefill`, grilhão do Carcereiro.
- Não confundir: nada de sumir e aparecer (Ninja), trocar de lugar (Raposa), voltar a onde esteve (Mestre das Horas),
  rodear o rival (Peri). O Porteiro só muda de lugar com velocidade de verdade e saída vista de 9 quadros.
- A IA dos outros não conhece portas (o executor não mexe nela; arrombar acontece quando o golpe dela cai na
  fechadura). `aiHook` dele: alçapão sob rival lançado, `JSD` com alçapão embaixo, esperar na saída com `HU` quando o
  `prtV` do rival passar de 1200. Meça no `equilibrio`; acima de 60%, reduza primeiro `PRT_LOOPS` para 3.
- **Acabamento (21/11/2026).** A IA lutava na distância do `L1` (`range` 150) e entrava no alcance do rival antes de
  golpear: 44,9% em 1568 partidas. Agora `range` 190 (49,7% nas mesmas 1568) e, entre 160 e 225 u, abre com `LD`, `LF`, `L2`, `HD` ou `SD` (os
  golpes de alcance da chave). As portas quase não rendem na mão da IA: o par fica aberto ~4% da luta e o rival cai
  num alçapão de verdade ~0,2 vez por partida (fora as portas de bolso dos combos); cortar cada linha de porta do
  `aiHook` não muda a taxa além do ruído.

## O que muda em relação ao kit antigo

- Aros flutuantes no ar viram **portas em superfícies** (chão, parede, teto, de pé), postas por chave arremessada.
- O golpe que atravessava o aro some; agora atravessam **corpos e projéteis com a velocidade conservada e girada**.
- Nova economia: **Momento** do rival em queda, cobrado pela **Rebatida** (`modHit`); a Guilhotina sai.
- Projétil do rival não muda mais de dono; ele não sai mais pelas costas de ninguém.
- Feiticeiro de capa viva vira **porteiro de quepe, libré curta, fraque de caudas e Chave-Mestra** (`spear` curto).
- Prefixo `pg` vira `prt`; especiais, golpes, combos, supremo, desenho, poses e sons todos novos.

## Notas da revisão

- Aceitas todas. "Descer pelo alçapão" e o recuo com dash pela porta de pé foram retirados (não só limitados).
- `PRT_CEIL = -360`: o pulo mais alto passa da linha a ~580 u/s, por isso a escotilha pede 650 u/s para entrar.
