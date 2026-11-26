# hood — Chapeuzinho Verde, a Herdeira da Lua Esmeralda

Refeito do zero no motor 4.5 (versão final)

Personagem original do usuário: o guia (`out/final45/hood-guia/guia.txt` e as artes `.../docx/word/media/image1..10.png`) é a lei. Categoria
**ARCANOS**. Abra as artes 1, 2, 4, 5, 7 e 9 com Read antes de desenhar.

- **short** `CHAPEUZINHO` · **glyph** `月` · **prefixo** `chv` · **arma do rig** `sigil` (o ponto de magia na palma da frente)
- **Prefixo conferido** (`rg 'chv|Chv|CHV' src tools tests`): livre. A busca sem distinção de caixa só acha `chVaultW` do `chrono` (`ch` + `Vault`).
  Procure sobras do kit antigo com `cv[A-Z]`, `CV_` e `'cv`, e apague todas.
- **Stats** (§4: "Resistência física 40/100", "Mobilidade 75/100"): `hp: 830`, `walkF: 276`, `walkB: 240`, `run: 660`, `jumpV: 1380`, `jump2V: 1140`,
  `jumpX: 360`, `gravity: 3150`, `fallMax: 1500`, `weight: 0.9`, `maxJumps: 2`, `airDashes: 1`. Os outros campos ficam como no `hood.js` atual. Ela é
  a mais frágil dos ARCANOS: pula alto, cai leve.
- **Conceito.** Bruxa lunar de 17 anos, frágil de corpo e forte de magia. O eixo é a passiva do guia, **"O Amor que o Tempo Não Apaga"** (§6): "o
  poder de Chapeuzinho aumenta quando ela age para proteger alguém". Cada proteção faz nascer um **eco de lembrança** atrás dela. O rival tenta
  despedaçá-lo, e ela o defende com o corpo. Os ecos que sobrevivem viram fragmentos. Com cinco, ela escolhe entre o efeito especial do guia e
  entregar tudo à Árvore Primordial para virar a Herdeira do Eclipse, perdendo para sempre uma parte de si (§1, §5, §10).
- **Silhueta** (artes 1 e 2). Capuz pontudo de veludo que vira **capa em sino** até o tornozelo, aberta na frente; cachos castanhos escapando dos dois
  lados do capuz até a cintura; **trança curta com contas e uma folha** e brincos de meia-lua (arte 2); túnica musgo com a barra recortada em folhas;
  cinto de couro com três frascos; botas altas de cadarço. A 30% lê-se um sino verde-escuro com ponta, dois cachos e uma gata de olhos âmbar no pé.
  Postura ereta e curiosa, peso no pé de trás, palmas abertas.
- **Paleta.** Escura para fundo claro, com contorno de tinta `#0b1a10` e **fio de luz prata** `#cfe8d4` (2 px a 100%) no aro do capuz e na barra da
  capa. Ele a separa do palco escuro (abismo, necrópole); teste os dois fundos. Veludo `#0b2a18`/`#15502e`/`#05160c`, avesso musgo `#24482a`, prata
  lunar `#dfe6d2`, túnica `#3f4c1e`, ouro `#c7a24c`, couro `#4a2e18`, botas `#3e2614`, cabelo `#2e180c`/`#5e3518`, pele `#d9a982`, íris `#39e07a`.
  `accent: '#3fe07a'`, `glowRGB: '120,240,160'`, `smearRGB: '214,186,104'` (o rastro sai dourado-verde).
- **Papel.** Média distância e defesa inteligente (§10: "defesa inteligente", "conjuração de feitiços protetores"). Ela ganha bloqueando e protegendo,
  e perde para quem a abre com golpe limpo ou dá a volta por trás.

## Peças físicas (aparelho em `draw-hood-rig.js`, desenho em `draw-hood.js`)

| peça | física | do guia |
|---|---|---|
| Capa em sino com capuz | `look.cloth` `cape` 6×12, `flare` alto (abre como saia ao girar), `lift` sobe sem vento (§2: "a capa reage às emoções"): +0,2 parado, +0,5 na Herdeira, tremor ao apanhar. Nos chutes (`K* J K* KC*`), o painel da frente se abre para o lado e a bota aparece inteira. Barra com meias-luas prata a cada ~22 u | §2 Vestuário; artes 1, 2, 7 |
| Cachos e trança | 6 `PhysRope` de cachos (7–9 nós, faixa ondulada com brilho e ponta em espiral) + 1 trança curta (5 nós) com 3 contas e uma folha na ponta; brincos de meia-lua desenhados | §2 Rosto e cabelo; artes 1, 2 |
| Barra da túnica | `look.cloth` `strips` 5, pontas em folha, bordado dourado | artes 1, 2 |
| Três frascos (**a mana**) | 3 `PhysRope` curtos (3 nós) no cinto. O líquido de cada um é a **recarga** de uma família: verde = Luar (`SN`, `JS`), âmbar = Raízes e Flores (`SD`, `HD`, `JSD`), vermelho = Lua (`SB`, `SU`, `SF`). Esvazia ao lançar e enche com a recarga; cada lua negra risca um traço preto no frasco (a "reserva máxima" do §5 encolhe) | §4 custos de mana; §5 Consequência; arte 2 |
| Medalhão de meia-lua | `PhysRope` de 4 nós (corrente). Com cinco fragmentos, cinco pontinhos dourados giram em volta dele (raio 18, só pontos) | §2 Medalhão; artes 2, 6 |
| Amora | gata `#141018` com contorno de tinta e **aro de luz âmbar** nas costas, olhos âmbar, coleira com meia-lua, cauda `PhysRope` de 6 nós. Anda no calcanhar (arte 10) e senta ao lado (artes 1, 2, 5, 8, 9). Com um eco vivo, senta junto dele e arrepia para o rival; com Custódia, corre para baixo da cúpula; quando a dona apanha forte, se esconde na barra da capa | §9; artes 1, 2, 5, 8, 9, 10 |
| Bolsa, lavanda, braçadeiras, botas | desenho fixo; o raminho de lavanda balança com o arrasto; fio de brilho nas fivelas | artes 1, 2 |

A Amora **não é invocação**: sem caixa, não é alvo, e só salta para atacar em `LCB` e `KCU`, saindo **do chão** (da barra da capa) na forma espectral
da arte 4 (q4), **opaca**, verde e com contorno de tinta, nunca clarão aditivo. O resto é apresentação.

## Mecânica: O Amor que o Tempo Não Apaga (estado em `src/moves/hood.js`)

- **Eco de Lembrança** (§6, §7 III "perceber ecos temporais"). Nasce um eco quando ela **protege**: (a) bloqueia golpe de dano ≥ 12 (`onDefend`, `r
  === 'block'`); (b) apara (`r === 'parry'`); (c) a Custódia absorve um golpe ou projétil (primeiro por conjuração); (d) as Raízes prendem um rival
  que vinha andando ou correndo na direção dela (§6: "inimigo impedido"; teste no gerente das raízes, abaixo); (e) o Florescer cura de fato (§6: "cura
  realizada"). Há uma espera de 30 quadros entre ecos, no máximo 2 vivos, e nenhum durante o medalhão instável.
- **Onde nasce.** 34 u **atrás** dela, flutuando na altura do joelho, com caixa de 40×90 (y −100 a −10), presa entre as paredes. Encurralada, nasce
  colado ao calcanhar. É uma bolha dourada com a cena em silhueta (avó cozinhando, o livro, o campo de flores, o filhote de cervo, a lua no morro;
  arte 6) e um ponteiro de ampulheta em volta.
- **Firmar.** Se sobreviver 150 quadros (60 se nasceu de aparo), o eco voa para o medalhão: `F.chvFrag += 1` (máx. 5).
- **Despedaçar** (a disputa). O eco quebra se (1) qualquer caixa ativa de golpe do rival ou projétil dele cobrir a caixa do eco (golpe longo, pulo por
  cima, projétil alto, o rival do outro lado); ou se (2) ela levar um **golpe limpo** (`onDefend`, `r === 'hit'`) com o eco a até 140 dela: "falhou em
  proteger", e o eco treme e racha. Quebrado, a cena sobe, escurece e se desfaz em cacos; o rival **vê a lembrança** e ganha +8 de barra. Andar por
  cima não quebra. Eco sob a Custódia não quebra: o golpe é cobrado da cúpula (abaixo).
- **Motor do eco.** Cada eco é um `PROJ.chvEcho` gerente: `noClash`, `noReflect`, `active() { return false }`, sem caixa no mundo (como o `PROJ.shnPillar`,
  `src/moves/shen.js:140`, ou o `PROJ.lvtRide`, `src/moves/levi.js:403`; o `wdThermal` não serve de modelo porque o `rb_wind` o aposenta). O teste (1) roda no `def.step`, que corre em `projStep`, **depois dos dois `stepFighterTimed` e antes de
  `combatStep`** (`sim.js:211–218`): assim é igual no slot 0 e no slot 1. Ali ele lê `moveOf(O)`, `k = O.mf − h.f`, `h.boxes[k]`, `worldBox`,
  `overlapBox` e `projBox` dos projéteis vivos do rival (que não sejam `noClash`). O eco firma no `def.step` (`P.t >= 150`) e escreve `F.chvFrag`.
- **Floração** (§6: "Ao acumular cinco fragmentos, sua próxima habilidade ganha um efeito especial: cura adicional, maior duração ou explosão
  esmeralda"). Com 5 fragmentos, o próximo especial (`SN SF SD SU SB JS JSD`) sai com o efeito da coluna Floração e zera os fragmentos. Os olhos
  ganham partículas na íris (§2) e o medalhão abre em lírio.
- **Oferenda à Árvore** (§1, §10: o sacrifício). Com 5 fragmentos, `↓ + pesado` deixa de ser o Florescer e vira a Oferenda: 40 quadros vulnerável,
  ajoelhada, oferecendo o medalhão. As raízes da Árvore Primordial levam os cinco, uma **lua negra** se crava no aro do medalhão (`F.chvLost++`, no
  máximo 2 por round; com 2, a Oferenda não sai mais) e ela vira a **Herdeira do Eclipse** por 480 quadros (§5, "durante oito segundos").
- **Lua negra (o preço).** Cada uma deixa todas as recargas dela 15% mais longas até o fim do round (a reserva máxima de mana do §5) e risca os
  frascos. Nada a devolve. É escolha dela: o rival nunca lhe dá lua negra.
- **Herdeira do Eclipse** (§5, §7 III; arte 7 coluna 3). Dura **480 quadros fixos**, pela Oferenda ou pelo supremo. (1) Todo especial sai na versão
  Eclipse, com +15% de dano (`modHit` quando `mv.special` ou o projétil é dela), e as recargas continuam normais. (2) Rival a até 220: lentidão leve
  (`O.moveK = Math.min(O.moveK, 0.8)`, `O.moveT = Math.max(O.moveT, 2)` a cada quadro, sem sobrescrever lentidão mais forte) e "vulnerabilidade
  mágica": as marcas que ela põe valem dobrado. (3) "Proteção e regeneração": 1 de vida a cada 20 quadros, e a Amora brilha. (4) **Explosão final** no
  último quadro: `PROJ.chvBurst` nasce sobre o rival e consome as marcas, 18 por marca + 10 (bloqueável). Depois, **medalhão instável** por 300
  quadros: não nascem ecos, a Floração não sai e a Custódia tem metade da vida. Na Herdeira os ecos seguem nascendo, mas a Floração espera o fim dela.
- **Marcas Esmeraldas** (§4 técnica 1: "aumentando o dano do próximo ataque carregado"). Postas pelo `SN`, pelo fim do `LC` e pelo `LCU`; até 3, duram
  360 quadros e aparecem como **pequena constelação** de três estrelas ligadas por fio sobre a cabeça do rival (§2). São consumidas pelo `H` segurado
  (+10 por marca, `modHit` com `A.chargeLv >= 1`), pela Floração do `SN`, pela explosão final da Herdeira e pelo supremo.
- **Medalhão** (§6: "pode protegê-la automaticamente uma vez"). Gancho `onLethal` (`combat.js:171`: só com `D.hp <= 0`, depois de `D.inv = 0`). Uma
  vez por round, menos em agarrão (`h.grab`) e golpe de cinemática (`h.cine`): `F.hp = Math.max(1, F.chvHp0)` (vida guardada no começo do `onTick`
  dela no mesmo quadro), `F.inv = 40`, zera os fragmentos, encerra a Herdeira e deixa o medalhão instável por 300. Evento `chvMedal`: a ampulheta de
  Néria para no último grão (arte 9 q5), as mãos da avó nos ombros (artes 3, 6) e a legenda "Não tenha medo, minha pequena Lua.".
- **HUD.** `look.hudDraw`: o medalhão de meia-lua com cinco contas em arco (aro vazio, dourada = fragmento; uma conta pulsando com arco de tempo para
  cada eco vivo), até duas luas negras no aro e os três frascos com o nível das recargas. Em volta, um anel discreto de **13 luazinhas** prata (a
  Floresta das Treze Luas, §1), que escurecem uma a uma na Herdeira. `look.hudLabel`: `LEMBRANÇAS n/5`, `FLORAÇÃO`, `HERDEIRA DO ECLIPSE`, `MEDALHÃO
  INSTÁVEL`.
- **Unicidade.** Não é a Iara (nada fica no palco para ela recolher: o eco é algo que ela **guarda**), nem o Kane (o bloqueio não enche barra; cria um
  alvo frágil que o rival disputa), nem o capoeira ou o Exorcista (os cinco vêm de proteger, e o rival pode negá-los). **Espelho:** cada uma tem os
  próprios ecos e despedaça os da outra; a Amora da segunda usa coleira prata.

## Especiais (`desc` em todos; recargas em `mv.cd`; lua negra: o `onTick` reescreve `F.cd[id]` no 1º quadro, ×1,15 cada)

| cmd | golpe | normal | Eclipse (Herdeira) | Floração | cd | do guia |
|---|---|---|---|---|---|---|
| esp | **Lâmina do Luar Verde** | Crescente prata-verde (`PROJ.chvBlade`), 880 u/s, alcance 520, sobe e desce num arco de 40 de altura como a lua no céu; **atravessa o rival** (acerta e segue) e projéteis pequenos; 32 de dano, 1 marca | Crescente negra de aro esmeralda: para no fim 20 quadros ("eclipse") e volta; 26 + 22, 2 marcas | Explosão esmeralda no acerto (r 90, +30) que consome as marcas | 72 | §4 t1; arte 4 q1 |
| → esp | **Passos Entre Folhas** | Vira folhas luminosas (inv 2–14) e reaparece **junto do eco vivo ou da cúpula mais perto** (até 300, à frente ou atrás); sem eco, 200 à frente. Sem dano | As folhas cortam na passagem (3×10) | Florescer na chegada: cura 20 e anel de lírios (12 baixo) | 170 | §4 t6; arte 4 q6 |
| ↓ esp | **Raízes do Juramento** | Raízes saem do chão **atrás dela**, passam em arco por cima da cabeça e cravam à frente, entre 160 e 260: 14 + 22 baixo e prendem os pés (`O.moveK` 0,15 por 90; pular arranca). Cada eco vivo dela lança mais um arco (+12) | Três arcos seguidos (12+12+26), preso por 120 | Maior duração: preso por 150 e alcance 120–300 | 250 | §4 t2; arte 4 q2 |
| ↑ esp | **Maré Crescente** | Onda de maré **lunar** (luar, folhas e prata, sem água) que se curva para cima à frente dela: anti-aéreo, inv alto 1–8, 18 + 30, lança | A onda sobe e quebra para baixo sobre o rival (34, `gb`) e avança 200 | Cura adicional: +40 de vida se acertar | 220 | pedido do usuário; §2 luar |
| ← esp | **Custódia da Lua Verde** | Recita *Luna viridis, custodia aeternum*: **cúpula** translúcida (meia-esfera r 74, vidro verde, vinhas e meias-luas gravadas) no ponto onde ela está, por 180 quadros. Sem `solid`: corpos atravessam. Com ela dentro e fora de golpe de corpo (§8: "depende de concentração"), `absorbHit` absorve golpes e projéteis do rival, menos agarrão; a cúpula perde vida igual ao dano (80 de vida) e racha em três estágios (arte 8). Dentro, o `sealT` e o `moveT` dela caem 2 por quadro (§4: "enfraquece maldições") | Presa a ela (anda junto), 120 de vida | Maior duração: 300 quadros e 140 de vida | 360 | §4 t3; artes 4 q3, 8 |
| ↓ pes | **Florescer da Memória** | Ajoelha; lírios ancestrais brotam (r 120): cura 30 ao longo de 60 quadros (45 abaixo de 35% de vida; §4: "mais poderosa quando protege alguém com pouca vida"), limpa a lentidão (`F.moveK = 1`, `F.moveT = 0`) e o selo (`F.sealT = 0`); 12 + 18 baixo no rival dentro do anel. Teto de 120 de cura por round. Com 5 fragmentos, vira a **Oferenda** | — | — | 420 | §4 t5; arte 4 q5 |
| ← pes | **Sino de Veludo** | A capa abre em sino e fecha: contra-giro, 30, `pullTo: 90` | — | — | — | §2 Vestuário |
| ar esp | **Chuva de Pétalas** | 3 pétalas douradas em diagonal para baixo, 12 cada | 5 pétalas negras de aro verde; cada uma põe marca | As pétalas estouram (r 50, +8 cada) | 70 | §2 partículas douradas |
| ar ↓ esp | **Folha que Plana** | Vira folha e desce em zigue-zague por 30 quadros (dá para guiar); pousa com o calcanhar: 34 + anel de lírios | O pouso prende os pés (0,15 por 60) | Cura 30 no pouso | 130 | §4 t6; arte 1 folhas |
| sup | **Eclipse da Décima Quarta Lua** | `CINE.chvEclipse`, abaixo | — | — | — | §5; artes 5, 9 |

Nenhum especial usa `charge`. O `HD` é um golpe só: no 1º quadro, o `onTick` grava `F.chvHdMode` (`'bloom'` ou `'offer'`). Os acertos do Florescer
saem de `PROJ.chvLily`, lançado no quadro 12 só no ramo `'bloom'`; no ramo `'offer'`, o `onTick` troca `F.cd.HD` por 120. O `H` (Círculo Rúnico) tem
`charge: { at: 4, btn: IN.HEAVY, min: 8, max: 20 }`: nível 1 já leva o ×1,2 automático de `effectiveHit`; nível 2 usa `h.ch` (2×24, `g` 30). Os
números da tabela do `H` abaixo são os de base.

## Golpes de corpo (mão da frente verde, mão de trás dourada, arte 1; dano entre parênteses)

Fontes: `L1`, `L2`, `H` e `HF` vêm da lâmina de energia que sai do punho (arte 4 q1, arte 1); `HU` do galho (arte 10); `LU` dos vagalumes, `LD` dos
cogumelos e `LF` das pedras de meia-lua (artes 1 e 10); os chutes, das botas de cadarço (arte 2). `L1` Palma de Folha (22) · `L2` Lírio de Revés (24)
· `H` Círculo Rúnico (disco de runas em pé, 2×18, segurável) · `HF` Fio de Luar (40) · `HU` Galho Erguido (44, lança) · `K` Bota Atada (32) · `KD`
Rasteira de Musgo (30 baixo) · `LF` Pedra da Trilha (2×16) · `LU` Vagalumes (26) · `LD` Toque de Cogumelo (24 baixo) · `LB` Volta do Capuz (28) · `KF`
Bota no Riacho (36) · `KU` Calcanhar à Lua (38) · `KB` Coice de Bota (42) · `JL` Folha Solta (22) · `JK` Bota ao Vento (30) · `JH` Página do Grimório
(uma página das Treze Luas se abre em anel de runas, 36; §1) · `JLD` Pena de Coruja (26) · `JHD` Meia-Lua ao Chão (40) · `JKD` Bota no Musgo (34).
Segundas etapas: `LF2` Pedra Seguinte (24), `LD2` Chapéu de Cogumelo (26), `LU2` Enxame de Vagalumes (28), `LB2` Puxão de Capuz (`pullTo`, 24), `K2`
Bota Trocada (30), `KF2` Respingo de Riacho (32), `KD2` Musgo que Escorrega (28 baixo), `KU2` Segunda Lua (34), `KB2` Coice de Volta (40).

## Dez combos fluidos (cenas do guia; peças em `src/fx/hood-combo.js`)

| id | nome | coreografia | fim | total |
|---|---|---|---|---|
| `LC` | Receita da Avó | Três ervas jogadas, uma por mão (lavanda, folha, lírio); ela mexe o ar como colher de caldeirão e uma bolha verde estoura no rival (arte 3) | 1 marca, empurrão curto em pé | 92 |
| `LCF` | Ponte de Pedras Lunares | Avança pisando em pedras de meia-lua que acendem sob cada passo, uma palma por pedra; a última fica de pé como crescente e arremessa (arte 10) | `wb` | 110 |
| `LCD` | Anel de Fadas | Toques baixos fazem brotar um círculo de cogumelos em volta do rival; ele tropeça no anel e cai sentado (artes 1, 5) | `kd` leve, sem `gb` | 96 |
| `LCU` | Vagalumes do Morro | Os vagalumes o erguem devagar (queda lenta); ela bate palmas e eles se espalham numa constelação de três estrelas sobre ele | 3 marcas, queda livre | 104 |
| `LCB` | Travessura de Amora | Amora some numa fresta do chão (§4 t4: "atravessar frestas") e reaparece atrás do rival com um miado; ele se vira para a gata, a guarda dele racha em folhas (`g` alto, "enfraquecer defesas") e a dona entra pela frente com duas palmas. Ninguém troca de lado | hitstun longo (34) | 100 |
| `KC` | Botas da Floresta | Cinco chutes com a capa abrindo em sino a cada giro; o último deixa um anel de meias-luas prata no ar | lança | 118 |
| `KCF` | Cervo de Luar | O cervo espectral (arte 5) corre ao lado dela; chute, chute, e as galhadas carregam o rival rente ao chão | derrapa longe (`kd`) | 112 |
| `KCD` | Laço do Juramento | Rasteira; uma raiz prende o pé do rival e ela, ajoelhada, puxa a raiz como corda: ele é arrastado de volta até ela e fica com os pés presos | `pullTo` + preso 40 | 98 |
| `KCU` | Salto de Amora | Calcanhar que lança; Amora salta da barra da capa, usa o joelho da dona de trampolim e cai com as patas sobre o rival no ar | `gb` | 116 |
| `KCB` | Caminho Escondido | A Raposa Branca (arte 9; §9 "revelar rotas") dá uma volta no rival e deixa um anel de folhas e luar (círculo de lírios girando); o coice de bota o manda para dentro do anel e ele se perde | `kb` 300, `O.face = -O.face` e `O.noTurnT = 18` (fica de costas) | 104 |

Combos não geram ecos. A Raposa é branca, de uma cauda e calma; não é a de Nove Caudas (`huli`).

## Supremo: Eclipse da Décima Quarta Lua (`CINE.chvEclipse`, 300 quadros, eventos `chvX*`)

Guia §5 ("o céu escurece", "lua negra cercada por um anel verde-esmeralda", "o tempo parece desacelerar", "plantas crescem de maneira impossível",
"espíritos esquecidos emergem brevemente para proteger a bruxa"), artes 5 e 9.
- **f0** ela ergue o medalhão, e as contas e as luas negras acendem. **f20** a ampulheta de Néria (arte 9 q5) surge enorme ao fundo e a areia para;
  `Kairos.grade` verde-escuro, e o rival fica em câmera lenta. **f40** treze luas prata (a Floresta das Treze Luas) se alinham no céu e se apagam uma
  a uma; sobe a **décima quarta**, negra, de anel esmeralda.
- **f80** plantas impossíveis: lírios e raízes sobem pelo corpo do rival (3×16). **f120** os espíritos esquecidos aparecem em roda **em volta dela, de
  guarda** (arte 5 inteira: urso, cervo, coruja, a dama da floresta de coroa e as arqueiras); só as arqueiras disparam (4×12).
- **f170** a segunda íris surge nos olhos dela. **f190** a Primeira Bruxa abre os olhos dentro da lua negra (só os olhos, como presença; §9). **f210**
  o anel esmeralda desce da lua, cerca o rival e aperta (2×32). **f250** explosão final de energia lunar: consome as marcas e o anel estoura (104,
  `gb`).
- **Total** 48 + 48 + 64 + 104 = **264**, mais 12 por fragmento dourado (consumido) e 14 por marca. Depois: Herdeira por 480 quadros (a explosão final
  dela sai sem marcas) e +1 lua negra se houver vaga. Não traz lembrança de volta: "não pode ressuscitar mortos nem reverter livremente o tempo".

## Movimento (perfil 4.5, `draw-hood-motion.js`)

`weight: 0.75`, `snap: 1.1`, `antic: 0.5`, `over: 0.35`, `follow: 0.85`, `lead: 'hand'`, `arc: 0.75`, `squash: 0.35`, `hold: 0.5`. `blend`:
`'idle>walk': 6`, `'attack>idle': 9`, `'*>hitstun': 2`, `'air>land': 4`. Por golpe: `L1 { snap: 1.5, antic: 0.2 }`, `H { antic: 0.8, hold: 0.6 }`, `SN
{ over: 0.5 }`, `SU { antic: 0.7, lead: 'chest' }`, `HB { follow: 1, arc: 1 }`, chutes `{ lead: 'foot', squash: 0.45 }`.
- A magia puxa: a palma vai primeiro, o corpo vem atrás, os cachos e a capa por último. De perto, ela é leve e um pouco desajeitada (não é lutadora
  marcial); quando conjura (`SB`, `HD`, `X`: `antic 0.8`, `hold 0.7`), fica firme e solene. Apanhando, encolhe, o capuz cai para trás um instante e a
  Amora se esconde na capa (`react` sacode os frascos; `post` faz a capa subir na Herdeira).
- Parada, respira com a capa subindo sozinha e o peso no pé de trás. Bloqueando (`chvGuard`), olha de relance para o eco atrás. Alerta (`chvAlert`):
  palma de folha à frente, a outra mão no medalhão. Ar: `chvRise` (capa fecha, mão no capuz), `chvApex` (capa abre em sino, braços abertos), `chvFall`
  (segura o capuz). Freada: `chvBrake` (calcanhar arrasta, capa passa à frente).
- Gestos: `fid.chvMedal` (olha o medalhão), `fid.chvCurl` (enrola um cacho), `fid.chvAmora` (carinho na gata), `fid.chvBraid` (joga a trança para
  trás). Poses: `chvReady`, `chvWard` (palma aberta, arte 4 q3), `chvKneel` (Florescer), `chvOffer` (as duas mãos erguem o medalhão; arte 6); reação
  `chvRooted` em `GENERIC_ANIMS`.
- **Herdeira** (arte 7 coluna 3): capa mais escura com as fases da lua na barra e nas costas, halo de eclipse com anel de fases da lua atrás dela,
  fumaça verde-negra no chão. A coroa de galhos da Primeira Bruxa (estágio IV) **não** aparece.
- Entrada: a Amora vem andando ao lado (arte 10) e senta; ela abre as palmas (folha verde e lírio dourado, arte 1). Vitória: ajoelha com o medalhão no
  peito, a Amora encostada na perna e as treze luas no céu (artes 6 e 7).

## Efeitos e sons

- Impactos **opacos com contorno de tinta**, um por família de feitiço (sem `lighter`, que some no palco claro): Luar (cacos de crescente
  prata-verde), Raiz (forquilhas marrom-musgo), Custódia (placas de vidro verde gravadas com meia-lua que racham, arte 8), Folha (folhas recortadas
  com nervura dourada), Lírio (pétalas douradas de borda marrom), Eclipse (lascas negras de aro esmeralda), Constelação (estrelas prata ligadas por
  fio, para as marcas).
- Eco: bolha dourada opaca de borda marrom e cena em silhueta. Firmando, encolhe e voa em arco até o medalhão; despedaçado, a cena sobe, escurece e
  vira cacos dourados.
- `sfx-hood.js` (todos com `chv`): `chvLeaf`, `chvLily`, `chvRune`, `chvBoot`, `chvBlade`, `chvBladeEcl`, `chvLeafStep`, `chvRoot`, `chvTide`,
  `chvWard` (recitação em formantes), `chvWardHit`, `chvWardCrack`, `chvEcho` (caixinha de música, uma nota), `chvEchoKeep` (a frase completa),
  `chvEchoBreak` (vidro e a frase de trás para frente), `chvBloom`, `chvOffer` (madeira rangendo e um sino grave), `chvMedal` (ampulheta e o acorde da
  avó), `chvMeow`, `chvHiss`, `chvVials` (tilintar), `chvXMoon` (drone grave), `chvXSpirit`, `chvXFinal`.

## Cuidados

- Ecos, marcas, cúpula e Herdeira não contam tempo nem agem em cinemática (`M.cine`). Tudo zera no round novo: medalhão, luas negras, teto de cura e
  fragmentos.
- Não edite `src/engine`. O teste de quebra do eco fica no `def.step` (projStep), nunca no `onTick`. O teste das Raízes ("rival andando na direção
  dela quando preso") fica no `def.step` do `PROJ.chvRootHold`, um gerente `noClash` que vive enquanto o rival está preso. Raízes e aura só usam
  `O.moveK`/`O.moveT` e respeitam lentidão mais forte (Iara, Sargaça, cenário).
- Cúpula: é estado (`F.chvDome = { x, hp, t }`), não parede `solid`. O `absorbHit` confere `!hit.grab`, a cúpula viva, `|F.x − dome.x| ≤ 74` e `F.st
  !== 'attack' || moveOf(F).special`. Golpe do rival que cobre um eco sob a cúpula: o `def.step` do eco cobra `h.dmg` da cúpula uma vez por (`O.mvAt`,
  `h.idx`).
- `Puppet` (`env.M === null`): medalhão sem contas, Amora sentada; toda leitura de `F.ib` na mesma linha.
- Meça no `equilibrio`: ecos nascidos/firmados/quebrados por round e Herdeiras por partida contra a IA e contra o robô roteirizado que só ataca de
  frente. Se ela passar de 60%, primeiro alongue o tempo para o eco firmar (150 → 180), depois baixe a cura. Meça também quantos ecos o rival quebra
  (alvo: 30% a 50%).
- Maré Crescente é luar, não água: nada de poça, gota ou espuma (vizinhas: Iara e Koi).
- IA (`aiHook`): sem eco vivo, bloqueia mais do que o normal (é assim que os ecos nascem). Com eco vivo, fica entre o rival e ele, levanta a Custódia
  contra projétil ou quando o rival corre para o eco, e usa os Passos para voltar quando o rival dá a volta. Com 5 fragmentos, faz a Oferenda se tiver
  mais de 50% de vida e o rival estiver a mais de 260; senão gasta a Floração no `SN` ou no `SU`.

## O que muda em relação ao kit antigo

- **Sai:** a mana como barra, o jardim de cura, a cúpula que anda, a Explosão do Eclipse como golpe, os fragmentos contados na hora e a Herdeira só
  depois do supremo. **Entra:** o eco que nasce atrás dela e é disputado, a Floração dos cinco e a Oferenda com lua negra.
- **Fica por fidelidade ao guia, com forma nova:** os nomes das seis técnicas e do supremo; a Lâmina que atravessa pequenos obstáculos e marca (agora
  em arco, atravessando o rival); as Raízes (arcos que vêm de trás dela); a Custódia como cúpula; as marcas (gastas pelo ataque **carregado**, §4); o
  medalhão (`onLethal` com ampulheta); a Herdeira de 8 s seguida de instabilidade; a lua negra e o anel esmeralda.
- Supremo com estrutura nova (a ampulheta para o tempo, as treze luas se apagam, os espíritos fazem guarda, a Primeira Bruxa abre os olhos, o anel
  desce). Golpes de corpo, combos e poses têm nomes e coreografias novos; a Amora sai do chão em `LCB` e `KCU`.

## Notas da revisão

- Mana: virou as recargas (o líquido dos três frascos); a "reserva máxima" do §5 é a lua negra. Outra barra brigaria com a passiva.
- "Herdeira por perdas" não existe mais: a Herdeira tem duração fixa, e a lua negra só vem da escolha dela.
- "Cinco cargas reforçam o próximo especial" lembra o capoeira e o Exorcista, mas está escrito no §6 do guia, que é a lei. O único é o nascimento
  delas: o eco que o rival pode despedaçar.
