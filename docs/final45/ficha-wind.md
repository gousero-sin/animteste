# wind — Monge do Vento

Refeito do zero no motor 4.5 (versão final). Categoria **MONGES** (Ordem do Templo Nevado, plano §2.1), casa `temple`.

- **short** `VENTO` · **glyph** `風` · **prefixo** `vnt` / `VNT` (livre: `rg -n "vnt|VNT" src tools tests` deu zero em
  20/11/2026) · **arma do rig** `sigil` (a junta `sigil` é a ponta do tessen; o canal `aux` abre o tessen, 0 fechado,
  1 aberto) · `engine: 4.5`
- **Fica do antigo:** o `id`, a posição e o vento. **Todo o resto é novo** (nada de Térmicas, planar, bo, garça).
- **Conceito.** O monge-marinheiro da Ordem: antes do templo foi gajeiro de junco e ainda lê o vento como quem
  governa uma vela. Ele não mexe no corpo do rival: **escolhe para que lado o vento do palco sopra e veleja nele.** A
  favor do vento ele chega mais longe e mais rápido; contra o vento os tiros (dele e do rival) emperram no ar.
- **Silhueta** (lida a 30%: tronco em V inclinado + mastro em T nas costas + cordão de bandeiras e sino saindo para o
  lado do vento + leque de ferro). **O monge mais alto da Ordem** (`rig.scale 1.08`, `lw: 13`, `tw: 19`, `hr: 19`):
  ombros largos em V e braços longos de quem puxa escota, cintura fina, pernas secas; com o mastro nas costas, é a
  silhueta mais comprida da aba. Base de marinheiro, de lado e larga, e o
  tronco **sempre inclinado para dentro do vento** (ver Movimento): é o único monge que não fica a prumo. Cabeça
  raspada, rosto curtido de sol, **olhos abertos e estreitos**, o traço de `風` pintado em açafrão na testa, orelhas
  de abano. **Mastro de bambu nas costas** (sashimono) com uma **verga** curta no topo (um T de 46 u), 90 u acima da
  cabeça. Na mão da frente, o **tessen**: leque de guerra de ferro.
- **Diferente dos outros monges e da Hex:** Gravidade é de altura média, o mais largo e pesado, de coque e sempre a
  prumo; Gelo é velho, corcunda, de gorro de iaque e pá; Névoa é de altura média, magra, em S, de cabelo prata, véu e
  sombrinha de papel. O Vento é o mais alto (ombros em V e mastro), inclinado,
  **sem nada no rosto** (nem venda, nem véu), **sem papel** (o leque é todo de ferro) e de **açafrão**, longe do
  azul-névoa e do azul-gelo. Da Hex (venda carmesim com pontas e leque de cartas): ele não tem venda nem pontas na
  nuca, e o tessen é uma peça só de metal escuro, sem cartas.
- **Roupa da Ordem.** Túnica cruzada, mangas largas presas por faixas, **faixa de cintura açafrão** com nó do lado,
  calça arregaçada, pés enfaixados, mala, selo `風` nas costas (aparece com `turn` perto de 1).

**Peças físicas** (`src/fighters/draw-wind-rig.js`, `look.attach`).
- **Mastro**: peça **rígida** desenhada, presa ao `chest` com base 10 u atrás do `neck`; ângulo = ângulo do tronco + 8°
  para trás, mais 0,4° por ponto de Força para o lado do rumo (a verga verga). Em `down`, `ko` e `koDown` deita ao lado
  do corpo, paralelo ao chão, e o desenho prende o topo em `y ≥ −4` (nunca atravessa o piso). Em `turn` perto de 1
  fica inteiro na frente das costas, com o selo à mostra.
- **Cordão de bandeiras e sino (lung-ta + fūrin)**: `PhysRope` de 14 nós e 150 u, presa só na **ponta da verga**; a
  outra ponta é **livre e pesada**: um sino de vento de bronze com uma tira de papel (tanzaku). Cinco bandeiras
  quadradas (azul, branca, vermelha, verde, amarela) a cada 2 nós, quadriláteros que seguem os nós vizinhos. Força
  lateral própria `rumo × (60 + Força × 40)`: em Calmaria o cordão pende atrás do ombro; com vento sai **60 a 120 u
  para fora da silhueta** no lado do rumo e estala. **É a leitura da mecânica no corpo dele.**
- **Mala**: `PhysRope` fechada de 21 contas de madeira escura, conta-guru de bronze com borla açafrão.
- **Mangas e faixa**: `look.cloth` — duas `strip` largas das mangas (`bone ['sh','eF']` e `['sh','eB']`, `w: 40`,
  `len: 60`, `flare: 1.6`) e as duas pontas da faixa em `strip` (`len: 64`, leves). As mangas enchem como vela nos
  golpes do conjunto `VNT_SAIL` (`LF`, `SF`, `LCF`, `SB`, `KCU`, `X`).
- **Tessen**: desenhado em `draw-wind.js` entre `hF` e `sigil`. Nove lâminas de ferro enegrecido, borda de bronze,
  rebite de bronze no eixo; abre em 150°. Fechado é um bastão de ferro de 56 u. Estala metálico ao abrir.
- **Contorno e fundo claro.** Contorno de tinta `#0d0f12` de 2 px em **todas** as peças (tessen, cada bandeira, o
  tanzaku, o sino, o mastro). Peças claras (bandeira branca, tanzaku) ganham sombra escura em vez de fio de luz; o fio
  de luz açafrão fica só nas bordas da túnica, do mastro e do tessen. **As peças dele ignoram o `wind` do cenário**
  (o `temple` tem `wind: -50`): o desenho usa só o rumo dele (se o `look.cloth` ler o vento do palco, passar `wind: 0`
  e aplicar a força própria no `post`), e os riscos de `src/fx/wind.js` também.
- **Paleta.** Túnica breu quente `#2a231e` / dobra `#3d332b` (os outros monges são de preto frio), faixa açafrão
  `#ec8a1f` / sombra `#a35a16`, ferro `#3a3f46` / realce `#6b737d`, bronze `#b07a3a`, bambu `#8a7448`, pele curtida
  `#a87a58` / `#7c573d`, bandeiras `#3f6fb0` `#efede4` `#c0463a` `#4f9a64` `#d8b34a`. `accent: '#ec8a1f'`,
  `glowRGB: '255,190,110'`, `smearRGB: '236,138,31'`, `ghost: '#fff1df'`, `tint: '#b8641a'`. Diferente do Exorcista
  (ouro `#e3b341`): é laranja-açafrão.
- **Papel.** Meia distância que escolhe o jogo: vento para o rival = entra correndo e emperra os tiros dele; vento
  para si = recua longe e deixa lufadas lentas como parede. `hp 1030` (o valor proposto era 980; subiu na medida
  de equilíbrio, nível normal: 45% → 48%), `walkF 280`, `walkB 245`, `run 680`, `dashV 940`,
  `maxJumps 2`, `airDashes 1`, `gravity 2900`, `weight 0.95`, sem `glide`.

## Mecânica: Rumo do Vento — Vela e Contravento (estado em `src/moves/wind.js`)

`desc`: *'Ele escolhe para onde o vento sopra. Cada golpe que acerta empurra para um lado: a favor soma Força, contra
vira o vento (com Força 5 ou mais, Vento Cruzado). A favor do vento ele corre e avança mais; contra o vento, todo
projétil emperra.'*

- **Estado** (só simulação, todo no monge): `F.vntRumo` (`+1` sopra para a direita do mundo, `−1` para a esquerda),
  `F.vntForca` (0 a 12; começa em 3 com o rumo do monge para o rival), `F.vntIdleT`, `F.vntCrossT`, `F.vntHoldT`,
  `F.vntMask` (golpes que já deram Força nesta sequência). Zera no começo de cada round.
- **Sopro de cada golpe.** Campo `vnt` no acerto: `'out'`, `'in'` ou `'up'`. Sem o campo: `pull`, `pullTo` ou
  `kb[0] < 0` valem `'in'`; o resto, `'out'`. Direção no mundo, igual à `dir` do motor (`combat.js`,
  `resolveContact`): golpe `out = sgn(D.x − A.x) || A.face`; projétil `out = sgn(P.vx) || P.face`; `in = −out`.
  Calculada no `modHit`, com as posições do quadro; nunca dá 0.
- **A favor** (sopro igual ao rumo) e o resultado é `'hit'` (lido no `onContact`): Força +1; pesado, especial de corpo
  e combo fluido +2; projétil (Lufada) só +1. **Uma vez por golpe** (`F.vntMask`). Bloqueado, aparado, na armadura,
  contra-atacado ou absorvido: nada. `'up'` não soma e não vira.
- **Virada** (sopro contrário ao rumo, resultado `'hit'`): o rumo inverte e a Força vira `max(1, ⌊Força/2⌋)`. Se a
  Força era 5 ou mais e `F.vntCrossT` é 0: **Vento Cruzado** — o `modHit` soma `2 × Força` ao dano e 8 ao `stun`; no
  `onContact` o rival toca `vntSpun` (`GENERIC_ANIMS`, rodopio no lugar, 14 quadros); recarga 120 quadros.
- **Vela (o vento nele).** No `afterState` do monge (depois do estado, antes do `integrate`; só mexe nele mesmo, então
  é igual no slot 0 e no 1): se `sgn(F.vx) === rumo` e `|F.vx| > 60`, `F.x += rumo × v × DT`, com `v = Força × 12`
  em `dash`, `backdash`, `airdash` e nos quadros de `mv.vel` dos golpes, e `v = Força × 6` em `run`. Força 12: +144
  u/s no dash (um dash de 16 quadros anda +38 u), corrida 680 + 72 = 752, abaixo da Faísca (760 e inércia). Nunca em
  `walk`, pulo, golpe sem `vel`, `hitstun`, `juggle`, `cine`. Para na parede (`ARENA.half − ARENA.wallPad − 4`). Não
  escreve em `vx`, `moveK`, `moveT`, gravidade nem `vy`. Contra o rumo ele não perde nada: só não ganha.
- **Contravento (o vento nos projéteis).** No `onTick` do monge, para todo `P` de `M.projectiles` vivo, sem `P.hold`,
  sem `def.solid` e sem `def.step` (os de passo próprio ficam de fora), dos dois donos: `raw = P.vx / (P['vntK'+slot]
  || 1)`; a favor do rumo `k = min(1 + 0,02 × Força, max(1, 880 / |raw|))` (acelera até 880, nunca freia os mais
  rápidos); contra o rumo `k = max(0,6, 1 − 0,033 × Força)`; `P.vx = raw × k`; guarda `P['vntK'+slot] = k`. É
  idempotente, sobrevive ao `reflect` do motor (que vira `vx`) e, no espelho, os dois ventos se compõem. Pior caso:
  um tiro de 900 do rival contra Força 12 voa a 540; a Lufada dele a favor, a 880. **O rival nunca é deslocado pelo
  vento**: só pelo `kb` dos golpes.
- **Calmaria e desgaste** (`onTick` e `onDefend`). 180 quadros sem acertar: −1 a cada 90 quadros, até 3 (não age com
  `F.vntHoldT > 0`). Cada golpe que ele **leva** é lido no `onDefend(M, F, A, r, hit, p, P)` com `r === 'hit'`: −1;
  pesado (`hit.big` ou `hit.stop ≥ 7`) ou especial (`P` ou `moveOf(A).special`) −2; `hit.cine` (pego pelo supremo)
  zera ali, no começo da cinemática. Em 0 (Calmaria) não há Vela nem Contravento.
- **Faixas** (Beaufort, só nome e desenho): 0 `CALMARIA`, 1–2 `BRISA`, 3–5 `VENTO FRESCO`, 6–8 `VENTANIA`, 9–11
  `TEMPESTADE`, 12 `FURACÃO`; evento `vntBand` ao mudar. **HUD** (`look.hudDraw`): **biruta** listrada açafrão e branca
  que aponta o rumo e enche com a Força, 12 traços embaixo; `hudLabel`: `FORÇA n · <faixa>`, `VIRADA`, `VENTO
  CRUZADO`, `ANCORADO`, `CALMARIA`.
- **No palco** (`src/fx/wind.js`, só apresentação): riscos de vento no rumo atrás dos lutadores (densidade pela Força),
  esteira em V atrás dele na Vela, fiapos e tremor nos projéteis contra o rumo. **Espelho:** cada Vela age só no dono,
  cada Contravento em todos os projéteis; riscos açafrão e brancos.
- **Ganchos** (todos existem; nada em `src/engine`): `modHit`, `onContact`, `onDefend`, `afterState`, `onTick`,
  `canStart` (recargas em `F.cd`), `aiHook`. O campo `vnt` no acerto é livre (como o `alg` da Sargaça).

| comando | golpe | o que faz |
|---|---|---|
| especial | **Lufada do Tessen** | Um corte horizontal do tessen solta uma lâmina de ar larga (`PROJ.vntGust`, caixa 56 × 100, vida 70, `limit: 1`). 44 de dano, `kb [380, 0]`, `'out'`. Velocidade base 720, ajustada pelo Contravento (a favor até 880, contra até 432) |
| → + especial | **Estouro de Proa** | Avança 110 u (`vel`, a Vela soma) com o tessen fechado de ponta e o abre no peito do rival: 58, `kb [600, −120]`, `'out'`. Com Força 9+ e a favor, ganha `wb` |
| ↓ + especial | **Ancorar** | Crava o tessen no chão e firma o corpo como mastro: `armor [3, 20]` (um golpe). Se a armadura segurar (`onDefend`, `r === 'armor'`): Força +2 e `F.vntHoldT = 180`. Nos quadros 22–25 o tessen sai do chão num golpe curto (caixa 0–140 u): 30, `'out'`; ancorado, 50 e `wb`. Não vira o rumo. Recarga 150 |
| ↑ + especial | **Meia-Lua do Tessen** | Anti-aéreo **sem giro e sem subir**: o tessen aberto corta uma meia-lua de baixo para cima a 45° à frente, do pé da frente até acima da cabeça, **sem coluna de ar visível** (só o rastro de ferro do arco). Caixa diagonal ao longo do arco, à frente e acima, nada atrás nem em cima da cabeça. `inv [1, 5]`. 24 + 30, `'up'` |
| ← + especial | **Vela à Ré** | Abre o tessen atrás como vela e é soprado 200 u para trás (`vel`, a Vela soma se o rumo for para trás), `pinv [4, 14]`; no quadro 18 solta uma Lufada curta (vida 40, 30 de dano), `'out'`. Recarga 120 |
| ↓ + pesado | **Varrida de Través** | Rasteira em dois tempos com o tessen fechado raspando o chão: 28 + 32 baixos, `'out'`; com Força 6+ o segundo derruba (`kd`) |
| ← + pesado | **Bordada** | Passo de 90 u para trás e corte de revés com o tessen aberto: 42, `kb [−140, 0]` (puxa um pouco, **sem** `pullTo`), `'in'`. A Virada de meia distância |
| no ar: especial | **Asa de Ferro** | Corte horizontal no ar: `PROJ.vntGustAir` (40 × 70, vida 50), 34, `'out'`; recuo de 60 u para trás (`impulse`) |
| no ar: ↓ + especial | **Âncora que Cai** | Desce reto com o tessen fechado de ponta (`vy 1400`): 34 no toque. **Sem anel no pouso**: ao tocar o chão o tessen abre de lado e solta uma rajada rasteira **só no sentido do rumo** (caixa de 0 a 160 u para o lado do rumo, baixa): 24, sopro = rumo (sempre a favor). Do lado contrário ao rumo não pega nada |
| supremo | **Cavalo do Vento** | `CINE.vntLungta`, ver abaixo |

`desc` em `SN`, `SF`, `SD`, `SU`, `SB`, `HD`, `HB` e `X`, com o sopro dito em palavras ("empurra", "puxa", "ergue").

Golpes de corpo: `L1` Toque do Tessen Fechado, `L2` Costas da Manga, `H` Palma de Proa (o tessen abre no impacto),
`HF` Estocada de Ferro, `HU` Tessen que Ergue (lançador, `'up'`), `K` Chute de Vela, `KD` Rasteira de Convés, `LF`
Passo de Rajada (`vel`), `LU` Manga que Sobe (`'up'`), `LD` Tessen Rente, `LB` Volta de Manga (`'in'`), `KF`
Calcanhar de Barlavento (`vel`), `KU` Joelho de Mastro (`'up'`), `KB` Coice de Sotavento, `JL` Tessen no Ar, `JK`
Chute de Gávea, `JH` Martelo de Ferro, `JLD` Pluma de Ferro, `JHD` Tessen Cortante, `JKD` Pisão de Rajada. Etapa 2:
`LF2` Rajada que Alcança, `LD2` Tessen no Tornozelo, `LU2` Subida da Manga (`'up'`), `LB2` Revés de Sotavento (`'in'`),
`K2` Segunda Vela, `KF2` Calcanhar que Persegue, `KD2` Varrida que Pega, `KU2` Joelho de Gávea (`'up'`), `KB2` Coice
de Retorno (`'in'`).

**Dez combos fluidos.** Cada um é uma manobra de vela; o sopro do último acerto vem entre parênteses.

| id | nome | coreografia |
|---|---|---|
| `LC` | Três Aberturas | Três toques do tessen, cada um abrindo mais (um terço, dois terços, inteiro); no último as lâminas de ferro batem umas nas outras com um estalo e soltam um tapa de ar que dobra o rival (`'out'`) |
| `LCF` | Vela Cheia | As mangas enchem e o vento o leva 260 u (`vel`, a Vela soma), os pés riscando o chão; quatro cortes de tessen e o último, aberto, arremessa (`wb`, `'out'`) |
| `LCD` | Quilha Rasante | Desliza de joelho como um casco cortando água, o tessen fechado rente ao piso: dois acertos baixos; do fim do deslize, um calcanhar que sobe tira o rival do chão e o solta (`kd`, `'out'`) |
| `LCU` | Pipa | O rival sobe e fica preso num fio de vento que sai da ponta do tessen; dois puxões do fio (sobe, desce) e ele corta o fio com um golpe de cima, o rival cai em parafuso (`gb`, `'up'`) |
| `LCB` | Barlavento | **Bordejar contra o vento**: três cortes de revés, e a cada um ele recua 50 u em diagonal (a Vela soma se o rumo for para trás); a sucção do tessen traz o rival junto (`kb` negativo, o último com `pullTo: 70`, nunca cruza). Termina `'in'`: deixa o rumo **para o monge** |
| `KC` | Nove Lâminas | Cinco chutes em arco, cada perna risca uma lâmina de luz açafrão no ar; no quinto as lâminas se juntam num tessen gigante aberto atrás dele e somem num estalo (`'out'`) |
| `KCF` | Bolha de Pressão | Três chutes avançando comprimem uma bolha de ar visível entre o pé e o rival (cada vez menor e mais brilhante); o quarto a estoura num anel de choque (`wb`, `'out'`) |
| `KCD` | Lâmina Rasa | Rasteira em que o tessen abre deitado rente ao chão e levanta uma folha de ar horizontal que tira os pés do rival (ele fica deitado no ar a 30 u); um pisão de calcanhar o crava de volta (`gb`, `'out'`) |
| `KCU` | Rajada de Través | Joelho que lança (`'up'`), dois chutes subindo atrás dele (`'up'`); no alto, um chute voador **horizontal** na direção em que olha, as mangas como velas (`vel`; a Vela soma se o rumo for igual à face): `wb`, `'out'` |
| `KCB` | Esteira de Popa | Dois giros de costas: a esteira de ar atrás do corpo suga o rival até 70 u **à frente, sem cruzar** (`'in'`, o segundo com `pullTo: 70`); de costas, as mãos no chão, um coice de mula o devolve pelo mesmo lado (`wb`, `'out'`). **É a virada dentro do combo** |

Conta do `KCB` (o teste prova): monge em x = 0, face +1, rival em x = 100. Os giros: `'in'` = −sgn(100 − 0) = −1. O
`pullTo: 70` para o rival em x ≥ 70, então no coice `'out'` = sgn(70 − 0) = +1. Os dois sopros têm sinais opostos no
mundo: se o rumo era −1, os giros são a favor (+2) e o coice é Virada (Vento Cruzado com Força 5+); se o rumo era +1,
o primeiro giro vira (e pode ser o Cruzado) e o coice vira de novo, já sem Cruzado (recarga). Use-o com o rumo para o
monge. `LCB` é o par inverso: **termina com o rumo para o monge**. Teste os dois nos slots 0 e 1 e dos dois lados.

Valores do `COMBOS.md` §3: leves 110–135 no total, chutes 125–150, `cancel: ['X']`, último `big: 2`, `stop` 9–10. O
Vento Cruzado é bônus por cima (o teste de dano dos combos mede com Força 3).

**Supremo: Cavalo do Vento** (`CINE.vntLungta`, 300 quadros, eventos `vntX*`). Ele crava o tessen e junta as mãos;
o cordão se solta da verga e se multiplica em cinco cordões de bandeiras que atravessam o fundo (`vntXFlags`); o céu
**vira céu de altitude, limpo e seco** (`Kairos.grade` âmbar-céu: azul alto e fundo, luz âmbar rasante, **sem chuva e
sem nuvem de tempestade**), poeira fina sobe do chão e corre no rumo, e as bandeiras estalam contra o azul; a biruta
vai a 12. O rival é erguido. Quatro rajadas, cada uma de um ponto cardeal e na
cor de uma bandeira, enrolam nele um pano daquela cor e o torcem: Leste azul (q. 60, 26), Sul vermelha (92, 30),
Oeste branca (124, 34), Norte verde (156, 38). De 170 a 225 o **Cavalo do Vento** (lung-ta) se forma com as bandeiras e a poeira
(silhueta a galope, crina de fitas, a joia de fogo amarela no lombo) vindo do fundo para a câmera; no quadro 230 passa
por dentro do rival (final 140, `wb`, `big`, `impactFrame` 3 quadros). Total **268**, mais 4 por ponto de Força que
havia antes (até +48). Depois: rumo do monge para o rival, Força 6. Câmera: abre, segue o rival nas rajadas, fecha no
cavalo. Animação `cine.vntLungta` em `CHAR_DEFS.wind.anims`; cena em `src/fx/wind-cine.js`. O nome 'Monção', o céu de
tempestade e a chuva ficam só com a Névoa (`CINE.nvoMonsoon`).

**Movimento (perfil 4.5, `draw-wind-motion.js`).** `weight: 0.8`, `snap: 1.35`, `antic: 0.6`, `over: 0.45`,
`follow: 0.9`, `lead: 'hand'` (o tessen puxa o corpo), `arc: 0.9`, `squash: 0.25`, `hold: 0.55`.
- **Inclinado no vento** (`hooks.post`): o tronco tomba `4° + 0,5° × Força` para o lado do rumo no mundo (com o rumo
  às costas, ele se inclina para trás como quem segura uma vela); em Calmaria fica reto e parece menor.
- Golpes em arcos largos de escota (o tessen desenha meias-luas, o quadril vem depois). `blend`: `'idle>walk': 8`,
  `'attack>idle': 12`, `'*>hitstun': 2`, `'air>land': 3`, `'run>brake': 4`.
- **Ar:** `air: { rise: 'vntRise', apex: 'vntApex', fall: 'vntFall', apexV: 300 }`: sobe de mangas para trás e tessen
  no peito; no ápice, lótus com mãos em prece (**só pose**, sem mexer em `vy` nem gravidade); cai de tessen aberto acima
  da cabeça. **Chão:** `loco: { sway: 3, bob: 2, brake: 'vntBrake', lean: 0.8 }` (a freada abre o tessen de lado como
  leme, mangas infladas para a frente); `vntLand` dobra pouco.
- **Parado:** `breath { amp: 1.4, period: 3.6 }`, `shift { 4, 8 }`; `alert: { dist: 260, lean: -3, pose: 'vntAlert' }`
  (afunda na base de marinheiro, tessen meio aberto como escudo). `idle.fidgets: [{ anim: 'fid.vntWet', every: [260,
  480] }, { anim: 'fid.vntFan', every: [320, 600] }, { anim: 'fid.vntBell', every: [400, 700] }]`: molha o dedo e o
  ergue ao vento; abre e fecha o tessen num estalo de ferro; segura o sino que balança e o solta.
- `react: { pop: 1.1, arms: 1.25, guard: 0.9, splat: 1.0 }` (mangas chicoteiam, o cordão dá um tranco). `vntSpun` (no
  rival): volta e meia em 14 quadros e volta à guarda. `moves`: `H { antic: 0.9, over: 0.5, hold: 0.7 }`, `KC { arc: 1
  }`, `L1 { antic: 0.2, snap: 1.8 }`, `SD { antic: 1, lead: 'hip', squash: 0.4 }` (a âncora desce com o peso todo).
- Poses: `vntReady` `vntGuard` `vntAlert` `vntRise` `vntApex` `vntFall` `vntBrake` `vntLand` `vntDash` `vntHop`
  `vntAirDash` `vntAnchor` `vntBow`. **Entrada:** chega de costas puxando o cordão como uma escota; o sino toca, o
  cordão sai para o lado, ele se vira e abre o tessen. **Vitória:** de costas (selo `風` à mostra), crava o tessen; o
  sino se solta e sai voando da tela.

**Som (`src/audio/sfx-wind.js`).** Varredura de ruído filtrado nas rajadas, estalo metálico do tessen (ferro, não
papel), tremular de bandeira, rangido de mastro na Vela, sino de vento no Cruzado e na faixa, uivo que sobe com a
faixa: `vntFan` `vntSnap` `vntGust` `vntSail` `vntHeavy` `vntSweep` `vntAnchor` `vntTurn` `vntCross` `vntBell`
`vntBand` `vntCalm` `vntXFlags` `vntXGust` `vntXHorse` `vntXHit` (sem som de chuva); `PROJ_SFX` `vntGust`, `vntGustAir`.

**IA (`AI_PLUS.wind`, `aiHook`).** Contra quem atira: rumo para o rival (qualquer `'out'` que acerte) e entra de dash.
Contra quem pressiona: `LCB` ou `HB` vira o rumo para si, recua com `SB`, Lufadas lentas. Força 5+ com o rumo para si:
`KCB` ou `HB` de perto (Cruzado). `SD` contra pesado lido. Em Calmaria joga seguro.

**Cuidados.**
- Vizinho que não pode confundir: o **Monge da Gravidade** (Prumo) mexe no **corpo do rival** (desequilibra, arrasta,
  tomba; o `↓ + especial` dele é o Calço). O Vento **nunca desloca o rival** fora do `kb` dos golpes, não vira o rumo sem
  acertar e o `← + pesado` dele recua em vez de puxar. Se alguém propuser "o vento arrasta o rival", recusar.
- Nada de coluna, térmica, planar, terceiro pulo ou objeto no palco (Mestre do Traço, ShenHuan). Sem inércia (Faísca),
  sem volta no rival (Peri), sem alcance de lança (Lança da Tempestade), sem sugar ou devolver projétil (Smeu,
  Exorcista): só muda a velocidade deles. `pullTo` só no `KCB` e no `LCB`, sempre 70 e sem cruzar.
- A Vela escreve só em `F.x` do próprio monge; o Contravento só em `P.vx` pelo fator guardado; nenhum dos dois em
  hitstop, cinemática ou super flash (o `onTick` e o `afterState` não rodam ali).
- Testes (`tests/wind-*.test.mjs`): simetria slot 0 e 1 e lados da tela; conta do `KCB` e do `LCB`; Contravento
  idempotente (100 quadros com Força fixa mantêm `|vx|`) e depois de um `reflect`; corrida com Força 12 < 760.
- `equilibrio`: acima de 60%, baixe o 0,033 do Contravento antes do dano; abaixo de 40%, +2 de Força nos chutes de
  etapa 1. Oponentes: `storm`, `reaper`, `tide`, `koi` ou `kane`. Capturas no `temple` e em fundo claro liso, a 100%
  e a 30%: o cordão tem de sair da silhueta para o lado do rumo.

## O que muda em relação ao kit antigo

- Mecânica: Térmicas (colunas no palco) → **Rumo do Vento** (Vela nele, Contravento nos projéteis, Virada).
- Arma: bastão bo → **tessen de ferro** (`sigil` + `aux`); `CINE.windHurricane` → `CINE.vntLungta`.
- Corpo: túnica verde → túnica da Ordem breu, faixa açafrão, mastro em T, cordão com sino, tronco inclinado.
- Sai salto triplo e planar (fica pulo duplo, um dash aéreo e a Vela); 49 golpes, dez combos, poses (`w*` → `vnt*`),
  efeitos e sons novos; prefixos `wd*`/`WD_*` somem.

## Notas da revisão

- Sem devolução automática de projétil com Força 9+ e sem `SB` que pega tiro: anularia os atiradores e repete Smeu e
  Exorcista; o Contravento (até ×0,6) basta. Sem tengai nem chapéu: o Gelo já tem o gorro de iaque (a cabeça lê pelo
  rosto nu, o `風` na testa e o tronco inclinado). O `rb_monk` não precisa mudar: o Vento tirou o que repetia o Prumo.
- Checagem cruzada das oito fichas: supremo renomeado para **Cavalo do Vento** (`CINE.vntLungta`), céu de altitude
  seco no lugar da monção (a Névoa fica com 'Monção'); `SU` virou a Meia-Lua do Tessen, a 45° e sem coluna (a coluna anti-aérea é da
  Névoa e do Gelo); a Âncora que Cai (no ar, ↓ + especial) ficou sem anel no pouso, só rajada rasteira no rumo (o anel fica com o Gelo); `rig.scale 1.08`, o
  Vento é o monge mais alto; `KCB` renomeado para 'Esteira de Popa' ('Esteira' é combo da Levi).
