# Ficha: Delírio, o Sonho Febril (`delirio`, prefixo `dlr`, motor 5.0 MoveGo)

Pedido do usuário em 7/12/2026: "mais 2 novos bonecos no motor 5, na categoria multigods". Entre as opções propostas, o
usuário escolheu **Sonho febril (caos)**: o deus do caos, cujo corpo muda de forma a cada golpe (braços, asas,
tentáculos), com a física do 5.0 segurando tudo. Ficha escrita pelo coordenador; o construtor completa a §9 antes de
construir e registra em "Decisões" qualquer ajuste.

## 1. Conceito

Quando um universo adoece, ele sonha. Delírio nasceu da febre de um mundo moribundo e nunca acordou dela: o corpo dele não
decide que forma ter. Num golpe o braço é um tentáculo; no seguinte, uma pinça de caranguejo; das costas abrem asas de
mariposa e depois uma cauda. Ele acha graça em tudo. A luta contra ele é uma conversa com alguém que muda de assunto no
meio da frase — mas o caos dele tem regra, e quem aprende a ler a **Roda da Febre** sabe o que vem depois.

- Nome no jogo: **Delírio, o Sonho Febril**; curto **DELÍRIO**; glifo **譫** (delirar, falar em febre).
- Aba: **MULTIGODS**. Cenário de casa: **`lunar`** (entra no `HOME_STAGE` na integração).
  Plano de luta: `rush` (pressão que troca de alcance e de ritmo conforme a forma do momento).
- Não confundir com o **Senhor do Sono** (`dream`): aquele é o sono e o sonho calmo; Delírio é a febre, a metamorfose e
  o caos. Nada de areia, travesseiro ou sono no kit dele.
- Referências de qualidade: Iara (`tide`), Monge do Vento (`wind`), Destiny (`destiny`), Rōnin (`ronin`) e Yǒng (`yong`).
  Desenho (`draw-delirio*.js`) com **26 KB ou mais**, total entre **160 e 260 KB**, nenhum arquivo acima de 800 linhas.

## 2. Visual

**Lições da leva anterior das MultiGods (as revisões barraram Ann e Ikra por isto):** rosto claro e esculpido, com nariz,
boca, maçãs e olhos legíveis (nada de rosto liso ou escuro); membros contínuos e orgânicos, com cotovelo, joelho e mão de
dedos (nada de manequim de tubos). Leia `docs/multigods/gemeas-folha-comum.md` como guia de anatomia e rosto. As formas
mutantes **saem do corpo** com continuidade (a pele do braço vira o tentáculo; nada de peça colada por cima).

- **Silhueta:** esguio e comprido, ombros caídos, um balanço solto e risonho (`scale: 1.02`), com três marcas que leem a
  30%:
  1. **Camisolão listrado** (`look.cloth`): camisolão de seda até a canela, listras creme `#f3e6c8` e vinho `#7a2350` que
     **ondulam** como se derretessem (as listras correm pelo pano), mangas largas, pés descalços.
  2. **Cabelo de fumaça** (`draw-delirio-rig.js`): mechas longas que viram fumaça magenta nas pontas (`PhysRope`), sempre
     um pouco "ao vento" mesmo parado, como em sonho.
  3. **Termômetro-amuleto:** um termômetro de vidro grande pendurado no pescoço por uma fita (corda física), com o líquido
     subindo com a **Febre** (§3): é o medidor dele no próprio corpo e também no HUD.
- **Cabeça:** pele clara e quente `#ecc9bd` com rubor febril nas maçãs e na ponta do nariz, olhos de cores diferentes
  (âmbar `#ffb02e` e ciano `#3fe0ff`), olheiras lilás, sorriso torto, sobrancelhas expressivas.
- **Formas mutantes** (cada uma com desenho, física e efeito próprios; transição de 10 a 14 quadros em que a carne
  borbulha e se estica, com som molhado):
  - **Tentáculo** (braço): o antebraço se alonga em tentáculo de ventosas lilás, corrente física de vários elos.
  - **Pinça** (braço): o antebraço incha numa pinça de caranguejo de casca vinho-coral, pesada.
  - **Asas de Mariposa** (costas): duas asas grandes de pó, com olhos desenhados nas asas, batendo com física.
  - **Cauda** (costas): uma cauda longa de escamas, que arrasta e chicoteia.
- **Paleta base:** creme `#f3e6c8`, vinho `#7a2350`, febre `#ff4d6d`, delírio violeta `#9b5cff`, ventosa lilás `#c79be0`,
  pele `#ecc9bd`, contorno `#140a14` e fio de luz violeta para os palcos escuros.

## 3. Mecânica: MUTAÇÃO FEBRIL (simulação, determinística, simétrica)

Não repete o `koi` (formas de carpa e dragão escolhidas pelo jogador), o `merc` (reagentes que combinam) nem a `smeu`
(muda de tamanho). Aqui **cada parte do corpo muda sozinha, em ordem legível**, e os golpes de base mudam com a parte.

### 3.1 Os dois lugares e a Roda da Febre
- Dois lugares mutáveis: **braço** (o da frente) e **costas**. Cada lugar guarda uma forma ou nenhuma (forma humana).
- **Roda da Febre:** uma sequência determinística das quatro formas (tentáculo, pinça, asas, cauda), embaralhada por um
  gerador simples em `F.dlrSeed` (LCG em inteiros, avançado a cada mutação; nada de `Math.random`). O HUD mostra **as
  duas próximas** formas da Roda: o caos tem regra e o rival pode ler.
- **Mutar:** `SD` **Febre Alta** aplica a próxima forma da Roda no lugar dela (tentáculo e pinça no braço; asas e cauda
  nas costas). Também mutam: o último acerto de cada combo fluido (`LC*`, `KC*`) e o acerto do `HB`.
- Cada forma dura **600 quadros** e soma **+25 de Febre** (0 a 100). A Febre cai 0,1 a cada 3 quadros. Mutar um lugar já
  ocupado troca a forma (a velha cai em pedaços de carne-fumaça).

### 3.2 O que cada forma muda
| forma | lugar | muda os golpes | número de partida |
|---|---|---|---|
| Tentáculo | braço | `L*` e `LC*` chicoteiam de longe | até +83% de alcance (`L1` +76%, `L2` +61%, `LD` +45%, `LF` +41%), +3 de preparo, dano ×0,9 |
| Pinça | braço | `H*` agarra e esmaga | dano ×1,25, quebra 25 de guarda, +4 de preparo |
| Asas | costas | pulo extra, planar segurando pulo, `JS` vira mergulho em espiral | `maxJumps +1`, queda 40% mais lenta |
| Cauda | costas | `K*` com rasteira longa, `KB` vira chicote para trás | +23% de alcance na rasteira, +43% no `KB` |

### 3.3 Delírio (Febre 100)
- Com a Febre em 100, ele **delira** por 300 quadros: os dois lugares mutam de uma vez para as duas próximas da Roda, os
  golpes de base ganham um eco (um acerto extra de 8 depois de 6 quadros, cópia translúcida violeta do golpe) e ele
  **recebe 10% a mais de dano** (risco). No fim, **Despertar**: as formas caem, Febre volta a 0, e ele fica 30 quadros
  tonto (vulnerável) esfregando os olhos.

### 3.4 MoveGo na simulação: o tentáculo
- Com o braço em **Tentáculo**, o tentáculo é uma corrente física de 7 elos num `MoveGoWorld` (`F.dlrW = W.st`), presa ao
  cotovelo pelo ponto da pose do golpe. Os golpes de tentáculo dão o impulso no elo da base e **o acerto é a cápsula da
  ponta contra a hurtbox do rival**, testado num gerente único (`PROJ.dlrMestre`, invisível à IA rival; molde
  `PROJ.yngMestre`). O chicote chega mais tarde e mais longe que um soco, e a física decide quando.
- A Cauda pode usar o mesmo mundo (corrente de 5 elos) se o construtor quiser; as Asas são só da vista.
- Determinismo: só `mg-math.js`; partida espelhada nos dois slots igual; replay com `structuredClone` igual (§10 do guia).

### 3.5 MoveGo na vista
- Na mutação, a parte do `MoveGoBody` some com `view.body.detach`/troca de desenho e o membro mutante nasce do mesmo
  ponto (continuidade de pele); no fim, `rejoin` em rampa. Asas e cauda com física própria (`PhysRope` ou corpo MoveGo da
  vista), sem atravessar o tronco.

## 4. Status

Vida `1100` (era 970 até 24/12), `walkF: 262`, `walkB: 222`, `run: 640`, `weight: 0.94`, `maxJumps: 2`, `airDashes: 1`. Mediana do elenco nos
golpes de base em forma humana (L1 ~32, H ~76, K ~50, HF ~74); as formas trocam alcance por preparo (§3.2).

## 5. Especiais (o construtor fecha os números)

- `SN` **Bolha de Febre** — sopra uma bolha de sonho que flutua devagar e estoura em espinhos de vidro.
- `SF` **Passo Errado** — avança dando um passo que "pula" quadros (some e reaparece meio corpo à frente), atravessa.
- `SD` **Febre Alta** — muta (§3.1).
- `SU` **Gargalhada que Sobe** — antiaéreo; com Asas, ele sobe junto batendo as asas.
- `SB` **Derreter** — derrete em poça (invulnerável curto) e reaparece atrás do rival se estiver perto.
- `HD` **Termômetro Quebrado** — quebra o termômetro no chão: onda de calor que sobe +25 de Febre e empurra.
- `HB` **Abraço do Pesadelo** — agarrão; prende o rival, e o lugar vazio mais próximo muta na hora.
- `JS` **Revoada** — no ar, uma revoada de mariposas de papel; com Asas vira mergulho em espiral.
- `JSD` **Queda Mole** — despenca como boneco de pano e explode em carne-fumaça ao tocar o chão.
- `X` **Pesadelo de Mil Formas** (supremo, §6).
- **Dez combos fluidos** (`LC..KCB`), coreografia própria cada um; pelo menos três mudam de forma no meio do combo.

## 6. Supremo — **Pesadelo de Mil Formas** (≥ 260 de dano)

Ele estala os dedos e a tela derrete: o palco escorre, as cores se invertem e o rival cai dentro da febre dele. Delírio
passa por todas as formas numa coreografia só — o tentáculo prende, a pinça esmaga, as asas o erguem num redemoinho de
pó de mariposa, a cauda o bate no chão — cada troca com o borbulhar da carne. No fim ele "acorda": estala os dedos de
novo, o mundo se recompõe de uma vez como um vidro que volta inteiro, e o rival cai no chão de verdade. Com a Febre acima
de 75 ao ativar, +20 de dano. Cinemática própria (`CINE.dlrPesadelo`, `Supreme.extra.dlrPesadelo`).

## 7. Sons e HUD

- **Sons (`sfx-delirio.js`):** borbulhar molhado da carne mudando, estalo de pinça, chicote elástico do tentáculo, bater
  de asas empoeiradas, risada abafada e deformada (sintetizada, sem palavras), um "tic" de termômetro quando a Febre sobe
  um quarto, e o vidro se recompondo no fim do supremo.
- **HUD (`draw-delirio-extra.js`):** o termômetro com a Febre, as duas formas atuais (braço e costas) com o tempo que
  resta, e a **Roda da Febre** mostrando as duas próximas formas. Rótulo `hudLabel`: `DELIRANDO` em violeta durante o
  Delírio.

## 8. IA (`AI_PLUS.delirio`)

Muta cedo; joga conforme a forma (com Tentáculo fica na distância do chicote, com Pinça encosta e agarra, com Asas pula e
mergulha, com Cauda varre baixo); procura chegar à Febre 100 quando está na frente na vida e evita delirar quando está
perdendo feio (o risco de +10%). Jogada assinatura: **Febre Alta → golpe da forma nova** (medida por partida).
Equilíbrio **40–60%** nos níveis 4 e 8.

## 9. Tabela dos 49 golpes

Dano cheio (antes da escala de combo); `s/a/r` = partida, ativo, recuperação. Nos combos fluidos o dano é a soma dos
acertos (o último com `big: 2`, e ele **muta** pela Roda). Marcas de forma: **[T]** Tentáculo (mais alcance, tabela da §3.2, partida
+3, dano ×0,9; o acerto longo é a ponta da corrente física), **[P]** Pinça (partida +4, dano ×1,25, +25 de guarda,
fecha e esmaga), **[C]** Cauda (alcance +23% nas rasteiras; ← chute vira o chicote para trás), **[A]** Asas (pulo a
mais, planar, queda 40% mais lenta, o especial aéreo vira o mergulho em espiral). Em Delírio os golpes de base ganham
o **eco** (+8 seis quadros depois).

| # | Comando | Nome | O que faz | Dano | s/a/r |
|---|---|---|---|---|---|
| 1 | leve | Toque Febril | a mão aberta da frente empurra com os dedos tortos **[T]** | 32 | 5/3/12 |
| 2 | leve › leve | Unha Torta | as costas da mão de trás arranham em diagonal **[T]** | 34 | 6/3/13 |
| 3 | leve ×3 (fluido) | Mil Dedos | três tapas, o braço vira tentáculo no meio do combo, enlaça o rival, chicoteia e arremessa | 120 | 3/40/22 |
| 4 | → leve | Passo Torto | tropeça para a frente e a palma entra **[T]** | 36 | 7/3/13 |
| 5 | → leve ×2 | Segundo Tropeço | a outra palma, ainda caindo para a frente | 32 | 6/3/15 |
| 6 | → leve ×3 | Corredor sem Fim | pula quadros e reaparece três vezes à frente do rival, a última palma o manda na parede | 126 | 3/42/22 |
| 7 | ↓ leve | Beliscão Baixo | agachado, os dedos beliscam o tornozelo **[T]** | 30 | 6/3/14 |
| 8 | ↓ leve ×2 | Arranhão Rasteiro | a outra mão raspa o chão | 30 | 6/3/15 |
| 9 | ↓ leve ×3 | Afundar no Colchão | beliscões, o corpo afunda numa poça de carne-fumaça e sobe debaixo do rival (quique) | 122 | 3/36/24 |
| 10 | ↑ leve | Mão que Sobe | a palma sobe em arco **[T]** | 34 | 6/4/15 |
| 11 | ↑ leve ×2 | Cotovelo Mole | o cotovelo de trás sobe frouxo | 32 | 6/4/16 |
| 12 | ↑ leve ×3 | Sonho de Voar | as asas de mariposa rompem as costas no meio do combo, ele sobe com o rival em espiral e o crava (quique) | 128 | 3/40/24 |
| 13 | ← leve | Recuo Nervoso | encolhe num tranco para trás e o braço estala para a frente, dedos abertos **[T]** | 34 | 6/4/15 |
| 14 | ← leve ×2 | Tapa Invertido | o tapa com as costas da mão de trás, o tronco girando para dentro | 30 | 6/4/15 |
| 15 | ← leve ×3 | Do Outro Lado do Espelho | atravessa o rival como reflexo, tapa pelas costas e o empurra embora | 118 | 3/38/22 |
| 16 | pesado | Punho de Febre | as duas mãos entrelaçadas sobem e descem **[P]** | 78 | 13/4/20 |
| 17 | → pesado | Empurrão do Pesadelo | as duas palmas empurram com o corpo inteiro atrás **[P]** | 74 | 14/5/20 |
| 18 | ↑ pesado | Gancho Delirante | agacha e a mão sobe torcendo o corpo (lança) **[P]** | 64 | 10/5/21 |
| 19 | ↓ pesado | Termômetro Quebrado | quebra o amuleto: onda de calor que empurra e +25 de Febre | 40 | 16/6/20 |
| 20 | ← pesado | Abraço do Pesadelo | agarra (não se defende), aperta e o lugar vazio mais perto muta | 70 | 8/22/24 |
| 21 | chute | Chute Descalço | o pé descalço reto, o dedão virado | 50 | 8/4/14 |
| 22 | chute ×2 | Joelho Mole | o joelho entra torto | 40 | 6/4/15 |
| 23 | chute ×3 | Dança da Febre Alta | quatro chutes de dança febril e o giratório com a camisola aberta | 136 | 3/34/22 |
| 24 | → chute | Pisão Torto | salto curto e pisão para a frente | 56 | 9/5/16 |
| 25 | → chute ×2 | Calcanhar que Escorrega | o calcanhar escorrega para dentro | 40 | 7/4/16 |
| 26 | → chute ×3 | Pinça Sonâmbula | chutes avançando, o braço vira pinça no meio do combo, esmaga e arremessa (parede) | 140 | 3/40/22 |
| 27 | ↓ chute | Rasteira de Camisola | rasteira com a barra varrendo o chão (derruba) **[C]** | 48 | 9/5/17 |
| 28 | ↓ chute ×2 | Segunda Rasteira | a outra perna varre **[C]** | 38 | 7/5/16 |
| 29 | ↓ chute ×3 | Cauda de Pesadelo | rasteiras, a cauda cresce no meio do combo, varre duas vezes e bate de cima (quique) | 138 | 3/38/22 |
| 30 | ↑ chute | Chute de Lua | mortal com o pé de trás (lança) | 54 | 9/5/22 |
| 31 | ↑ chute ×2 | Mortal Desengonçado | segundo mortal, torto | 40 | 7/5/18 |
| 32 | ↑ chute ×3 | Lua Torta | chutes subindo, ele para de cabeça para baixo no ar e o pisão crava (quique) | 136 | 3/36/22 |
| 33 | ← chute | Coice Sonâmbulo | gira de costas e dá o coice **[C]: Chicote de Cauda** (a cauda estala atrás e passa por cima do ombro) | 56 / 34+40 | 10/5/19 |
| 34 | ← chute ×2 | Coice Duplo | o outro coice | 40 | 7/4/16 |
| 35 | ← chute ×3 | Coice de Mariposa | coices, a revoada de mariposas o esconde, ele surge do outro lado e chuta embora | 134 | 3/38/22 |
| 36 | no ar leve | Mão que Cai | a mão desce em diagonal **[T]** | 34 | 5/4/11 |
| 37 | no ar chute | Joelho no Ar | joelhada com a camisola inflando | 46 | 6/5/12 |
| 38 | no ar pesado | Abraço Despencado | as duas mãos de cima para baixo (crava) | 62 | 9/7/13 |
| 39 | no ar especial | Revoada / Mergulho em Espiral | três mariposas de papel em diagonal; **[A]** mergulho em espiral que crava | 3×16 / 66 | 10/8/16 |
| 40 | no ar ↓ leve | Unha Descendente | a mão crava para baixo **[T]** | 34 | 5/4/11 |
| 41 | no ar ↓ pesado | Queda de Febre | para no ar, cai reto e a onda de calor sai no chão | 60 (+20) | 8/30/12 |
| 42 | no ar ↓ chute | Pisão de Pesadelo | pisão que quica no rival | 46 | 6/14/10 |
| 43 | no ar ↓ especial | Queda Mole | cai como boneco de pano e explode em carne-fumaça no pouso | 34+30 | 6/30/14 |
| 44 | especial | Bolha de Febre | sopra uma bolha que flutua devagar e estoura em espinhos de vidro | 16+3×12 | 12/4/22 |
| 45 | → especial | Passo Errado | pula quadros: some e reaparece meio corpo à frente, atravessando o rival com a palma | 58 | 12/6/18 |
| 46 | ↓ especial | Febre Alta | o corpo borbulha e a próxima forma da Roda nasce no lugar dela (+25 de Febre) | 24 | 10/6/22 |
| 47 | ↑ especial | Gargalhada que Sobe | a gargalhada sobe como coluna (antiaéreo); **[A]** ele sobe junto | 30+40 | 7/10/24 |
| 48 | ← especial | Derreter | derrete numa poça (invulnerável do 3 ao 22) e reaparece atrás se o rival estiver perto | 44 | 6/16/18 |
| 49 | supremo | Pesadelo de Mil Formas | estala os dedos, a tela derrete; tentáculo agarra, pinça esmaga, asas erguem no redemoinho de pó, cauda bate; o segundo estalo recompõe o mundo como vidro e o rival cai (+20 com Febre acima de 75) | 280 (300) | 14/6/24 |

## 10. Decisões

Registradas pelo construtor em 7/12/2026.

**Mecânica e simulação**
- **Tentáculo e cauda na simulação.** Os dois são correntes de um único `MoveGoWorld` por lutador (`F.dlrW`): 7 elos de
  18 u para o tentáculo e 5 de 28 u para a cauda. A §3.4 deixava a cauda opcional; ela entrou porque a rasteira
  longa e o Chicote de Cauda ficam com a mesma física do tentáculo.
- **Chicotada em duas fases.** O gerente `PROJ.dlrMestre` procura primeiro o acerto de ponta dos dois lados
  (`dlrLashFind`) e só depois aplica os dois (`dlrLashApply`), como o `combatStep` faz. Aplicando um lado por vez, o
  slot 0 ganhava as trocas no mesmo quadro e o Delírio contra o Delírio não era simétrico.
- **O eco do Delírio.** O congelamento do acerto avança `M.frame` sem andar o resto, então o eco marcado para "6
  quadros depois" passava do quadro exato e nunca saía nos golpes de congelamento longo. A conferência agora é
  `M.frame >= dlrEchoAt`.
- **Despertar.** Os 30 q tontos só começam quando ele está livre no chão (parado, andando, aterrissando, agachado ou
  correndo), com até 90 q de espera. Tontura no ar ou no meio de um golpe ficava ilegível.
- **Versões de forma.** São golpes ocultos com a mesma entrada:
  - **[T]**, 12 golpes: `L1`, `L2`, `LF`, `LF2`, `LD`, `LD2`, `LU`, `LU2`, `LB`, `LB2`, `JL` e `JLD`.
  - **[P]**: `H`, `HF` e `HU`.
  - **[C]**: `KD` e `KD2` com a rasteira longa, e `KB` virando o Chicote de Cauda.
- **Números das formas.** Ficaram os de partida da §3.2: Tentáculo com +3 de preparo e dano ×0,9; Pinça com +4,
  ×1,25 e +25 de guarda. Baixar os preparos para +1 e +2 não mudou o equilíbrio (31% contra 34% no mesmo recorte, dentro
  do ruído), então os números da ficha ficaram.
- **`HB` em 8/22/24.** A tabela dizia 8/4/24, mas os 22 quadros ativos cobrem a pegada, o aperto e o empurrão. A
  tabela foi corrigida.

**Golpes acertados depois das medidas** (todos eles erravam o rival em alguma situação)
- `LB` Recuo Nervoso: errava a partir de 80, porque o recuo levava o corpo para longe. Agora recua um tranco curto
  (`vel` −60) e estala para a frente (+160), com a pose do braço mais esticada (`dlrFlinch`), `pad` 28 e
  empurrão [190, 0].
- `LB2` Tapa Invertido: passa a dar um passo para a frente (+60), e o tapa sai com as costas da mão de trás
  (`dlrBackSlap`). A tabela foi atualizada.
- `KB` e `KB2`: o empurrão vertical do `KB` derrubava os rivais leves e o `KB2` errava. Agora são horizontais
  ([300, 0] e [330, 0]), com mais avanço.
- `LU` e `LU2`: o `LU2` errava no ritmo lento (220 ms). O empurrão foi alinhado ao do elenco: [70, −540] e [60, −700].
- `node tools/teclado.mjs delirio`: 30 de 30 tentativas chegam ao combo fluido, a 110, 160 e 220 ms.

**IA**
- As janelas do gancho saem do alcance medido de centro a centro (`out/multigods/delirio/alcance.mjs`), não do
  `moveReach`, que não enxerga a corrente: `L1` acerta até 140 sem o tentáculo e até 250 com ele; `LF` até 300 com
  ele; `KD` até 180 com a cauda; `H` até 180; `HB` até 150.
- O `HB` saiu das rotas e da punição do cérebro. Com `cfg.best`, a rota de mais dano virava o agarrão curto, solto a
  170–190, e o nível 8 punia: 79 erros punidos em 24 partidas. Ele segue no gancho, contra guarda e de perto, e na Pinça.
- O plano é `poke` (alcance 170, distância preferida 200), não o `rush` da §1. No mesmo recorte de 24 rivais, o `rush`
  ficou em 27,1% e o `poke` em 29,2%: igual ou pior.
- O `mid` ficou só com `SN`, `SF` e `LF`. Com `HF` e `KF`, que alcançam 230 e 170, a IA os soltava a 190–460 e errava.
- Perseguição do Delírio: com a forma cheia, na frente na vida e com a Febre ≥ 60, ele troca de forma de propósito.
  Fica longe disso quando perde por mais de 25% com a Febre ≥ 50.

**Apresentação**
- `dlrCoilFx`: o anel lilás espremido na ponta do tentáculo antes de soltar. Era referenciado e não existia.
- Removido código sem uso: `DLR_NONE`, `DLR_BODY`, `dlrArmForm`, `dlrBackForm`, `DLR_BOX_BACK`, `DLR_LILAC_A` e
  `DLR_TENT_REACH`.
- `S0` virou `dlrS0` (prefixo; nome global solto num script clássico).

**Equilíbrio**

Medido contra os 62 lutadores prontos (a Vívia ficou de fora, em obra), com N = 6 por lado e 744 partidas por nível
e semente (`out/multigods/delirio/equilibrio.mjs`, resultados em `eq-*.txt`):

| nível | semente 300 | semente 911 |
|---|---|---|
| 4 | 43,0% | 39,5% |
| 8 | 35,8% | 33,2% |

**O nível 8 está fora da faixa, e o nível 4 está no limite.**
- **O que as alavancas da ficha fizeram.** Tirar o `HB` das rotas subiu o nível 8 de ~19% para ~34% no recorte de 24
  rivais. Mudar o preparo das formas, o risco do Delírio (+10% de dano e a tontura) e as listas do cérebro deu
  diferenças dentro do ruído (±4 pontos).
- **Retrato no nível 8** (24 rivais, 96 partidas):
  - O Delírio acerta tanto quanto o Roux (63 acertos por partida), mas tira 27,6 por acerto. O Roux tira 31,3, a Ann
    36,0 e a Iara 42,8.
  - O dano dado é 11% menor que o do Roux; o recebido é igual.
- **Alcance de verdade** (centro a centro, contra o Kane parado), comparado à mediana de 11 referências:
  - Perto da mediana: `L1` 93%, `LF` 95%, `H` e `HF` 100%, `K` 113%.
  - Mais curtos: `LB` 69%, `LU` 75%, `K2` 80%, `KF` 85%.

**Aplicado em 24/12/2026: vida de 970 para 1100 e as correções da revisão** (`out/multigods/delirio/revisao/relatorio.md`):
o eco também sai na ponta do tentáculo; segurar a defesa não escapa da tontura; a parede do rival segura a corrente; a
Febre cai três vezes mais devagar; relógio, poça e rival segurado não dependem do slot. Medido com o pacote inteiro
(450 partidas por nível, semente 300): **51,1% no nível 4 e 45,6% no nível 8**.

**Uso da mecânica pela CPU**
- Ela muta em 99,6–100% das partidas, com 6,6–7,3 mutações por partida: 3,3–4,4 pelos combos, 2,4 pela Febre Alta e
  0,5–0,9 pelo Abraço.
- Faz a assinatura (Febre Alta → golpe da forma nova) em 90–92% das partidas, 2,0 vezes por partida, e 0,63–0,90
  delas acertam.
- Acerta com a ponta do tentáculo de 2,0 a 3,7 vezes por partida.
- **O Delírio (Febre 100)** acontece em 17% das partidas no nível 4 e 26% no nível 8 (228 partidas cada), contra menos
  de 1% antes de a Febre cair mais devagar.
