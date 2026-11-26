# monk — Monge da Gravidade

Refeito do zero no motor 4.5 (versão final). Categoria MONGES (Ordem do Templo Nevado, `docs/plano-versao-final.md` §2.1).

- **id** `monk` · **name** `Monge da Gravidade` · **short** `GRAVIDADE` · **glyph** `垂` (pender, o prumo) · **prefixo**
  `grv` (conferido com `rg -n "grv|GRV" src tools tests`: zero ocorrências) · **arma do rig** `sigil`: com `pl > 0,5` a
  junta `sigil` é o **Ferro do Templo** girado pela ponta do mala (`pl`/`pa` = comprimento e ângulo); com `pl 0` o ferro
  só pende no quadril, pela física.
- **desc** (sem a palavra "motor"): `'Tira o rival do prumo: cada golpe afasta o centro de gravidade dele dos pés. Ele
  desce pesado e pousa preso; a 100 tomba, para o lado onde ele mesmo levava o peso. ↓ + especial calça o pé dele.'`
- **Conceito.** O monge que nunca cai. Não atira nada e não mexe no palco: mexe no **centro de gravidade** dos outros.
  É o joão-bobo (o daruma): o corpo dele sempre volta à vertical; o do rival, não. Cada acerto põe um pouco do peso do
  rival fora da base; o rival passa a descer do pulo como chumbo e a pousar travado, e no fim cai pelo próprio embalo.
- **Silhueta** (lê a 30%: bloco de ombros + faixa de contas grandes em diagonal + gota de ferro no quadril + coque).
  Estatura **baixa e atarracada** (`rig.scale 0.96`), o mais **largo e pesado** da Ordem (`lw 19`, `tw 27`, `hr 22`):
  na altura dos monges, Vento 1,08 > Névoa 1,0 > Gravidade 0,96 > Gelo 0,9, e a largura fecha a leitura. Uns 40 anos,
  tronco de barril, pescoço grosso, antebraços de ferreiro. Cabelo preto num **coque alto** preso por um aro de ferro e
  um grampo atravessado (o único monge com coque: Vento é raspado, Gelo tem chapéu, Névoa cabelo solto e véu). Rosto
  largo sem barba, sobrancelhas pretas grossas, olhos quase fechados (abrem só no Tombo). Postura **ereta** e firme,
  base de cavalo baixa, tronco **sempre a prumo** (`ln` perto de 0): move-se pelo quadril e pelos joelhos.
- **Linguagem da Ordem.** Túnica cruzada no peito, mangas largas presas no antebraço por faixas **amaranto**, faixa de
  cintura **amaranto** (cor do elemento) com duas pontas, mala com física, pés e canelas enfaixados, selo `垂` bordado em
  amaranto nas costas (na aba da kasaya).
- **Peças físicas.**
  - **Mala de chumbo** (a peça-assinatura): **12 contas de chumbo do tamanho de um punho** (raio 7 u), `PhysRope` de 12
    nós do ombro de trás, cruzando o peito em diagonal, até o quadril da frente (presa nas duas pontas, `grav` 3000,
    `damp` 0,985). A ponta solta continua 46 u (5 nós) e termina no **Ferro do Templo**: prumo de ferro fundido do
    tamanho da cabeça (24 u de largura, 34 de altura), gota facetada com o glifo `垂` em relevo e um anel de latão.
    Com `pl > 0,5` ele segura a ponta do mala e o ferro bate em arco (corda presa na mão e em `S.sigil`).
  - **Saia pesada**: `look.cloth` `waist` (cols 6, rows 5, w 64, len 66, `grav` 3200, `wind` 40, `lift` 0.04, `flare`
    0.5), sete pesos de chumbo costurados na beira. Balança como pêndulo e assenta rápido.
  - **Aba da kasaya**: `cape` curta (cols 4, rows 5, w 40, len 58, `back` 6) com o selo `垂`.
  - **Mangas**: dois `strip` (bone `['eF','hF']` e `['eB','hB']`, at 0.3, w 20, len 34), presas pela faixa amaranto.
  - **Faixa de cintura**: `strip` (bone `['hip','neck']`, at 0.06, w 14, len 72, `layer` atrás), duas pontas amaranto.
  - **No rival**: o fio de prumo dele (efeito do monge, ver HUD), só com Prumo acima de 10.
- **Paleta.** Túnica **cinza-chumbo médio** `#4a4856` (sombra `#2f2e38`, realce `#6c6a7a`), contorno de tinta `#0c0b10`
  (o mais claro dos quatro monges; os outros são quase pretos), faixas amaranto `#c2337a` (sombra `#7a1d4c`), contas
  `#3a3c44` (realce `#8d93a0`), ferro `#24252b` com fio `#a3a9b6`, anel `#d2a64a`, pele `#b98a66`, bandagens `#d9d2c3`.
  `accent: '#c2337a'`, `glowRGB: '255,140,200'`, `smearRGB: '122,29,76'`. Nada de lilás nem roxo (BlackHoly, Crown),
  nada de bronze de sino (Kane).
- **Papel.** Lutador de chão, pesado e lento: `hp 1100`, `walkF 222`, `walkB 190`, `run 520`, `dashV 780`, `dashF 14`,
  `jumpV 1150`, `jump2V 760`, `gravity 3300`, `fallMax 1650`, `weight 1.2`, `airDashes 0`. Meia e curta distância;
  perde para quem pressiona no ar cedo. Medir com `tools/equilibrio.mjs` antes de subir vida ou peso.

## Mecânica: Prumo (estado em `src/moves/monk.js`)

- **Prumo** (`O.grvPrumo`, de 0 a 100, **sem sinal**): o quanto o centro de gravidade do rival saiu de cima dos pés.
  Estado no **alvo** (`O.grvPrumo`, `O.grvHold`, `O.grvRest`, `O.grvSeen`, `O.grvDashSeq`, `O.grvRound`); `grvInit`
  zera tudo quando `M.round` muda. O Prumo **nunca move o rival no palco** (nada em `O.x`): age no corpo dele.
- **Ganhar.** O `modHit` calcula o ganho e o grava na cópia (`grvGain`): campo `grv: n` do golpe, ou pelo nível (leve 8,
  chute 11, pesado 16, especial 20); `h: 'low'` × 1,25 (tirar o apoio). O `onContact` aplica **só** em `'hit'` (cheio) e
  `'block'` (40%). `'counter'` (substituição do defensor), `'parry'`, `'armor'` e `'absorbed'` não dão nada.
  `O.grvHold = 40` a cada ganho.
- **Bloqueado** nunca passa de 99. A sobra vira dano à guarda: o `modHit`, vendo `isBlocking(D)`, soma
  `0,6 × sobra` ao `g` da cópia.
- **Perder.** Tudo no `afterState` do monge, uma vez por **quadro novo do histórico** (padrão do `bhAfterState`:
  `h0 = histAt(O, 0)`, compara com `O.grvSeen`), só com `M.phase === 'fight'`, `!M.cine`, `!M.freeze`. Depois de 40
  quadros sem ganho, −0,45 por quadro em `idle`, `walk`, `run`, `block`, `blockstun` e agachado; **agachado segurando
  guarda** (baixar o centro): −0,9. **Dash ou backdash**: −20 uma vez por dash (trava por `O.aseq`). No ar, em
  `hitstun`, `juggle` e `grabbed`: parado. **Ao cair em `down`**: o Prumo vai a no máximo 60 e liga `O.grvRest = 150`
  (nesse tempo não passa de 60): não existe Tombo garantido no levantar.
- **Vacila** (Prumo ≥ 40) — o rival fica pesado:
  - golpes dele bloqueados: `g` × 1,5 (no `modHit`);
  - **descida de chumbo**: no ar livre (`O.st === 'air'`), quando o histórico mostra o rival descendo (`h0.y > h1.y`) e
    `h0.y < −60`, o `afterState` soma `(Prumo − 30) × 0,04` u a `O.y` por quadro novo (0,4 a 40; 1,6 a 70; 2,8 a 99).
    Ele sobe igual e desce mais rápido: ápice inalterado (não é o "pulo baixo" da Sargaça). Deslocamento de posição,
    não de `vy`, para dar o mesmo resultado nos dois slots; longe do chão, nunca provoca o pouso;
  - **pouso preso**: quadro novo do histórico com `h1.y < −2`, `h0.y ≥ −2` e `O.st === 'land'` →
    `O.landLag = max(O.landLag, 8 + ⌊(Prumo − 40) / 8⌋)` (8 a 40, 11 a 70, máx. 12). Acima de 6 o motor já não deixa
    agir do quadro 2 do pouso; com o histórico o resultado é igual no slot 0 e no 1. Evento `grvHeavyLand`.
- **Fora do Prumo** (Prumo ≥ 70): `g` × 2 no bloqueado, +3 de `bstun` e +3 de `stun` nos golpes dele.
- **Tombo** (o golpe que leva o Prumo a 100). No `modHit`, só se **for acertar de verdade**: `D.st !== 'block'`,
  `D.st !== 'blockstun'`, `!isBlocking(D)`, `D.y ≥ −2`, sem `grabbed`, sem cinemática, `O.grvRest ≤ 0` e
  `Prumo + ganho ≥ 100`. A cópia ganha `big: 2`, `stop: 12`, `kd`, `grvTombo: 1` e dano `+ 40 + 10 × statsOf(D).weight`
  (48 a 54 no elenco, pesos 0,78 a 1,35). **Sem `unblock`**: aparo, armadura e substituição ainda valem. O lado sai do
  **peso do próprio rival**, lido no histórico (`d = h0.x − histAt(O, 4).x`):
  - indo para o monge (`d × sgn(F.x − O.x) > 4`): **cai de cara** aos pés dele, `kb: [−120, −300]`, `gb` (dá para seguir);
  - parado, agachado ou recuando: **cai de costas**, `kb: [520, −380]`; com a parede a menos de 220 atrás, `wb`.
  - O `onContact` confirma só em `'hit'` com `grvTombo`: `O.grvPrumo = 0`, `O.grvRest = 150`, evento `grvTopple`
    (`side: 'back' | 'front'`). Se aparado ou na armadura, nada muda. O `HB` e o supremo cobram o Prumo como dano.
- **HUD.** `look.hudDraw`: um bonequinho do rival de pé sobre uma base, que **inclina** de 0° a 35° com o Prumo para o
  lado em que ele cairia agora (o mesmo cálculo do Tombo); marcas em 40 e 70; a ≥ 70 a base fica amaranto e treme.
  `look.hudLabel`: `PRUMO n`, `VACILA`, `FORA DO PRUMO`, `CAI DE COSTAS` / `CAI DE CARA` (≥ 85), `TOMBO!` (60 quadros).
- **No palco** (`src/fx/monk.js`): sobre o rival, um fio fino amaranto do umbigo até o chão com um prumo-fantasma,
  afastado da base pelo Prumo para o lado do Tombo; entre os pés, o traço da base, que treme a ≥ 70. No pouso preso,
  um anel curto de poeira nos pés dele. No Tombo, o fio estala e some. O desenho só lê `O.grvPrumo`.
- **Espelho.** Dois monges: cada um escreve o Prumo no outro (`O.grv*`), nada global; testar slot 0 e slot 1.
## Especiais (`src/moves/monk-special.js`; `desc` em todos)

| comando | golpe | o que faz |
|---|---|---|
| especial | **Ferro em Arco** | Solta a ponta do mala e o Ferro do Templo sobe num arco de baixo para cima, alcance 230. 48 de dano, Prumo +22 |
| → + especial | **Muralha que Anda** | Ombro e costas (kao) avançando 160, dois acertos (24 e 44), sem armadura. Prumo +28 |
| ↓ + especial | **Calço** | Agacha e bate a palma no pé da frente do rival (130, `low`): 30 de dano, `g` 30, Prumo +14 e `O.noJump = 60 + 0,6 × Prumo` (máx. 120): o pé pesa e ele não sai do chão. Bloqueado: só o `g`. Recarga 240. `grvShim` |
| ↑ + especial | **Colher o Tornozelo** | Antiaéreo: salto curto, a mão fecha no tornozelo de quem está no ar (invulnerável 1 a 5). No `onHit`, o rival vai para junto dele e `vy` 1400 para baixo; `gb`. 60, Prumo +18 |
| ← + especial | **Balança Vazia** | Recua meio passo e o ferro varre em arco horizontal (220), `pullTo: 80`. 50, Prumo +26. Recarga 180 |
| ↓ + pesado | **Assentar** | Pisão de zhenjiao: anel rente ao chão ±170, `low`, `grv: 24` (×1,25 = 30). 60 de dano. Em Fora do Prumo, bloqueado, `g` 60. Nunca vira Tombo sozinho: chega a 100 pelo caminho normal |
| ← + pesado | **Quadril que Gira** | Agarrão (`grab`, 70). O monge **não se move**: o `script(M,F,O,f)` leva `O.x`/`O.y` (estado `grabbed`) por cima do quadril dele até o outro lado (padrão de `ipu-plus.js`) e o acerto final tem `kb`. 70 + 0,4 × Prumo (até 110) e zera o Prumo |
| no ar: especial | **Peso Parado** | Fica imóvel no ar 10 quadros, pesado como pedra que não cai, e o mala varre à frente na altura dele (alcance 170). 44, Prumo +16 |
| no ar: ↓ + especial | **Telha que Escorrega** | Desce em diagonal de 45° à frente, saia aberta, como telha deslizando do telhado; quem é pego desce junto e é plantado no pouso (`gb`). 50, Prumo +20, `landLag` 12 |
| supremo | **O Mundo Fora do Prumo** | `CINE.grvWorld`, ver abaixo |

`HD` e `X` também levam `desc`. O agarrão segue `src/moves/ipu-plus.js` e `constantino-special.js` (`grab` não pega quem
está no ar, em `hitstun`, `juggle` ou `blockstun`). `noJump` é campo do motor (`startJump` e o pulo duplo o leem).

## Golpes de corpo (`name` em todos os 49)

`L1` Palma no Centro, `L2` Cotovelo que Assenta, `H` Duas Palmas de Ferro (empurra longe), `HF` Ombro do Fardo, `HU`
Erguer o Fardo (lançador, palmas sob o queixo), `K` Canela de Base, `KD` Varrer a Base, `LF` Passo a Prumo, `LU` Palma
que Ergue o Teto, `LD` Toque no Joelho, `LB` Puxão de Manga, `KF` Sola que Empurra, `KU` Joelho de Barril, `KB` Coice do
João-Bobo, `JL` Palma de Telhado, `JK` Joelho de Chumbo, `JH` Martelo de Templo, `JLD` Palma Vertical, `JHD` Fardo que
Despenca, `JKD` Pisada de Cima. Etapas 2: `LF2` Segundo Passo Plano, `LD2` Outra Mão no Joelho, `LU2` Palma que Sobe
Junto, `LB2` Manga que Enrola (`pullTo: 70`), `K2` Base Outra Vez, `KF2` Duas Solas Planas, `KD2` Gancho no Calcanhar,
`KU2` Joelho Acima da Cabeça, `KB2` Volta do João-Bobo.

## Dez combos fluidos (peças em `src/fx/monk-combo.js`; cada um é uma cena)

| id | nome | coreografia |
|---|---|---|
| `LC` | Contar as Contas | Enrola o mala no punho e bate quatro palmas no ritmo das contas (um clique de chumbo por palma, o fio de prumo do rival balança a cada uma); na última solta a ponta, o ferro dá a volta e pontua no peito (`big: 2`) |
| `LCF` | Avanço de Pés Planos | Avança sem subir nem descer, palmas alternadas; a cada passo a câmera inclina 2° a mais (até 6°); palma dupla final, `wb` |
| `LCD` | Tirar o Centro | As duas palmas travam o quadril do rival, ergue-o dois dedos até os pés soltarem, gira o quadril dele 90° e larga: ele cai de lado pelo próprio peso (`gb`). Nenhum gancho de perna |
| `LCU` | Saco de Arroz | Palma sob o queixo lança; ele sobe atrás, no ápice põe o rival no ombro como um saco de arroz e descem juntos; pousa em base de cavalo e o rival desaba do ombro no chão (`gb`) |
| `LCB` | Volta do Daruma | Deita para trás até 60° sem tirar os calcanhares (o joão-bobo), passa por baixo do braço do rival; o `crossUp` move **o monge** para o outro lado; a volta à vertical bate as costas dele nas do rival (puxa) |
| `KC` | Pé que Não Sai | Cinco chutes sem o pé de apoio sair do lugar: o corpo balança em volta dele, para a frente e para trás, cada chute mais alto; o último sobe reto |
| `KCF` | Empurrar a Carroça | Dois chutes baixos, depois planta o ombro no rival e empurra com três saltinhos curtos de sola, como quem sobe ladeira com carroça; coice final contra a parede (`wb`) |
| `KCD` | Sentar no Fardo | Chute baixo põe o rival de joelho; o monge sobe com todo o peso na coxa dobrada dele, como num degrau, e de lá pisa no ombro: o rival vai de cara ao chão (`gb`) |
| `KCU` | Erguer e Largar | Joelho que lança, outro joelho que sobe junto; no ápice ele segura o pé do rival e **larga**: o rival despenca rente a ele, que dá três palmas rápidas para cima no corpo que cai e o crava com um pisão no pouso (`gb`) |
| `KCB` | Balança de Dois Pratos | Coice para trás; ele afunda num pisão e o rival sobe do outro lado como prato de balança: o acerto tem `kb: [−420, −900]` e o rival passa **por cima dele** pelo próprio impulso (o monge não se move); ao cair, coice de volta (`wb`) |

Leves 110 a 135 no total, chutes 125 a 150; `multi`, `cancel: ['X']`, `cw` no fim, último golpe `big: 2`, `stop` 9 a 10.
Prumo: 6 por golpe e +20 no último (o fim de cada fluido pode virar Tombo pelo `modHit`, se pegar no chão).

## Supremo: O Mundo Fora do Prumo (`CINE.grvWorld`, 300 quadros, eventos `grvX*`)

Ele muda para onde fica o "baixo" do rival, quatro vezes, sempre de lado ou na diagonal, nunca para cima. Dano total
**286**: 10 do acerto de abertura (o golpe do ferro que dispara a cena) e 276 da tabela abaixo, mais 0,5 × o Prumo que
havia (até 50). Fica 286 e não 276 pelo equilíbrio: ele sai cerca de duas vezes por partida, e tirar os 10 da abertura
baixou a taxa de vitória de 49,5% para 48,2% em 784 partidas (a medição oficial deu 46%, perto do piso de 45%).

| quadro | evento | o que se vê | dano |
|---|---|---|---|
| antes da cena | abertura (`X`, quadro 14 do golpe) | O ferro sobe em arco e acerta; se pegar, a cena começa | 10 |
| 0 | `grvXNail` | Ele crava o Ferro do Templo no chão com um clangor; o mala vira um fio de luz esticado; o fio de prumo do rival aparece e balança. Zoom de entrada, `Kairos.grade` chumbo com amaranto | — |
| 24 | `grvXTurn` | Gira o mala como manivela; `Kairos.shot` com `dutch` até 9°; o "baixo" do rival vira a parede de trás: ele **cai de lado** pelo palco | 28 (quadro 52, na parede) |
| 70 | `grvXDiag` | O baixo vira a **diagonal** do canto alto até o pé do monge: o rival escorrega pelo ar como por uma rampa invisível e encontra a palma dele | 32 (quadro 96) |
| 110 | `grvXCross` | O baixo vira a outra parede: o rival cruza o palco por cima do monge, que o acerta com o ferro de passagem, e bate na parede oposta | 36 (128) e 40 (150) |
| 170 | `grvXDrop` | O baixo volta ao chão, triplicado: o rival despenca do alto; o monge espera em base de cavalo, `dutch` volta a 0 | — |
| 200 | `grvXCrash` | Pisão de zhenjiao no instante do impacto; anel de choque (`Kairos.wave`), poeira, `gb`, final | 140 |
| 230 a 300 | `grvXSettle` | O ferro volta à ponta do mala, ele assenta, a saia pesada balança e para. O Prumo do rival vai a 0 | — |

Animação do atacante em `CHAR_DEFS.monk.anims['cine.grvWorld']`; `Supreme.extra.grv*` em `src/fx/monk-cine.js`.

## Movimento (perfil 4.5, `draw-monk-motion.js`)

`weight: 1.6`, `snap: 1.25`, `antic: 0.75`, `over: 0.2` (o golpe dele para exato; quem passa do ponto é o ferro),
`follow: 0.35`, `lead: 'hip'` (a força sai do dantian), `arc: 0.7`, `squash: 0.45`, `hold: 0.55`.
`blend`: `'idle>walk': 8`, `'attack>idle': 12`, `'*>hitstun': 2`, `'air>land': 3`, `'land>idle': 9`.
- **A prumo.** `hooks.post` puxa `ln` para 0 em 60% fora dos quadros ativos (dobra joelho e quadril, nunca o tronco).
  `H`, `HD`, `SF`, `JSD`, `X` com `weight` 1,9 e `squash` 0,8; leves com `snap` 1,5.
- **João-bobo.** `hooks.react` soma um impulso numa mola em `view.grvRock` / `view.grvRockV` (iniciar com `|| 0`);
  `hooks.skel` gira o esqueleto (menos os pés) em volta do ponto entre os pés, até 14°, três oscilações amortecidas em
  ~40 quadros; se a perna passar de 93%, gira em volta do quadril. Só com `view.m45Live`. Assinatura dele apanhando e
  no `fid.grvRock`.
- **Ar.** `air: { rise: 'grvRise', apex: 'grvApex', fall: 'grvFall', apexV: 200 }`: sobe encolhido, no ápice joelhos no
  peito e mãos no ventre, cai reto, pés para baixo, o mala subindo atrás. Pouso com amassada forte e poeira.
- **Chão.** `loco: { sway: 2, bob: 1, brake: 'grvBrake', lean: 0.4 }`: anda de pés planos arrastando, a cabeça não
  sobe; freada sem derrapar. `idle`: respiração de barriga `{ amp: 1.6, period: 4.2 }`, `shift` `{ amp: 2, period: 9 }`,
  alerta `{ dist: 230, lean: 0, pose: 'grvAlert' }` (afunda e abre as palmas à frente).
- **Gestos.** `fid.grvBead` (passa uma conta grande entre os dedos, clique de chumbo), `fid.grvIron` (ergue o ferro pela
  ponta do mala diante do olho, como pedreiro, e solta), `fid.grvRock` (balança calcanhar-ponta e assenta),
  `every` entre 300 e 600.
- **Poses assinatura.** `grvReady` (cavalo baixo, palmas segurando uma bola diante do ventre), `grvAlert`, `grvRoot`
  (guarda), `grvTip` (o joão-bobo a 60°), `grvSack` (rival no ombro), `grvStomp`, `grvCrank` (girando o mala).
  Reações do rival em `GENERIC_ANIMS`: `grvTopBack` (de costas, braços girando), `grvTopFront` (de cara, mãos à
  frente), `grvHeavyLand` (pouso preso, joelhos dobrados, mãos nas coxas), `grvSideFall` (cinemática).
- **Entrada.** Desce o ferro até tocar o chão, olha o fio, acena e assenta. **Vitória.** Inclina-se para trás até
  quase deitar sem tirar os pés, volta ao prumo devagar e abre os olhos.

## Som (`src/audio/sfx-monk.js`, tudo com prefixo)

Chumbo surdo e madeira de templo, nada de pedra: `grvPalm`, `grvHeavy`, `grvStomp` (grave com estalo de assoalho),
`grvIron` (o ferro: "clong" curto de metal maciço), `grvBead` (contas grandes batendo), `grvCord` (mala cortando o ar),
`grvTilt` (rangido subindo, ao passar de 40), `grvEdge` (corda tensa, ao passar de 70), `grvHeavyLand` (baque abafado
de pouso preso), `grvShim` (o Calço: cunha de madeira batida), `grvTopBack` (baque fundo de costas e poeira),
`grvTopFront` (tombo de cara, mais seco e curto), `grvRock` (rangido de joão-bobo balançando, tom sobe e desce),
`grvThrow`, `grvXNail`, `grvXTurn`, `grvXDiag` (deslizar de telha), `grvXCross` (assobio longo de passagem),
`grvXDrop` (queda que acelera), `grvXCrash`, `grvXSettle` (saia e contas assentando, três cliques).

## IA (`AI_PLUS.monk` e `aiHook` em `monk-special.js`)

Constrói Prumo com pressão de perto e golpes baixos; com o rival ≥ 70 no chão, busca o acerto rápido mais seguro
(o Tombo sai sozinho no golpe certo); rival que pula muito leva `SD` (Calço) e `SU`; perto e ≥ 40 com o rival parado,
`HB` (nunca abaixo de 30); no pouso preso do rival, `HD` ou `LCD`.

## Cuidados

- **Não confundir com BlackHoly, Pulsara nem o Monge do Vento.** Nada puxa por distância, nada orbita, nada gira em
  feixe, nada empurra o rival no palco nem tem sentido virável. O Prumo é um número sem sinal no corpo do rival; o lado
  do Tombo vem do embalo dele. Nenhuma pedra, nenhum peso grudado; o Lastro, o Desabar e o Horizonte não voltam.
- **Não confundir com a Sargaça.** Ela baixa o pulo e pesa as pernas por voltas de alga; aqui o pulo sobe igual, só a
  descida e o pouso pesam, e o efeito cresce com o Prumo. `moveK` fica livre.
- **Ganchos só os que existem.** `modHit` (ganho, guarda, Tombo) devolve **cópia** do golpe; `onContact` aplica o ganho
  (`'hit'`, `'block'`); `afterState` faz tempo, volta, descida e pouso, sempre pelo histórico e na fase `fight`.
  `noJump`, `landLag`, `pullTo`, `g`, `bstun`, `kd`, `gb`, `wb` são campos que o motor já tem. Nada em `src/engine/`.
- **Tombo** nunca em cinemática, no ar, em `grabbed`, bloqueado ou com `grvRest`. Passou de 60%: bloqueado a 25%.
- Toda leitura de entrada em `draw-*` checa `F.ib` na mesma linha; o fio do rival some no `Puppet`. Oponente dos testes: `storm`, `reaper`, `tide`, `koi` ou `kane`. Testar: ganho só em `hit`/`block` (nada em
  `counter`/`parry`), teto 99 no bloqueio e a sobra no `g`, volta inclusive em `block`, cap 60 e `grvRest` no `down`,
  descida e pouso preso (posições iguais nos slots 0 e 1), Tombo dos dois lados, Tombo aparado não zera, `Calço` com
  `noJump`, `HB` cobrando, determinismo.

## O que muda em relação ao kit antigo

- Sai o Lastro (pedras em órbita), a pedra que gruda, o Desabar, o Horizonte e a mandala de anéis.
- Entra o Prumo: número no corpo do rival, descida de chumbo, pouso preso, Fora do Prumo e Tombo pelo embalo dele.
- Corpo novo: monge atarracado e largo (`rig.scale 0.96`), de coque, chumbo e amaranto; mala de 12 contas com o Ferro do Templo; glifo `垂`.
- Golpes, combos, supremo (sem "cair para cima"), sons e IA novos; prefixo `grv` no lugar de `gv`;
  `src/fx/monk-horizon.js` vira `// aposentado (versão final)`; `tests/monk.test.mjs` é reescrito do zero.

## Notas da revisão

- Aplicadas todas as correções. Avisar o `rb_wind`: o Prumo não tem sinal, ladeira nem virada (o `SD` é o Calço).
- Escala (checagem cruzada): este sai de 1,0 para `rig.scale 0.96`, atarracado e o mais largo, para não empatar em altura
  com Névoa e Vento. Altura dos monges: Vento 1,08 > Névoa 1,0 > Gravidade 0,96 > Gelo 0,9.
- Discordância parcial: o "pulo mais curto" ficou só como descida e pouso, para não repetir o pulo baixo da Sargaça.
