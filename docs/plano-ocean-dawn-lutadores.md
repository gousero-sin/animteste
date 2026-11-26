# The Ocean Dawn: fichas dos cinco lutadores

Complemento de `docs/plano-ocean-dawn.md` (regras gerais na §1, vizinhos e atributos na §4, arquivos na §6, critérios
na §7). Cada agente de lutador segue a própria ficha daqui. Onde a ficha diz "nomes de partida", o nome do golpe pode
mudar; a função dele, não.

Vale para os cinco: `engine: 4.5`, 49 golpes (lista da §2 do `COMBOS.md`), `desc` nos especiais, no `HD` e no `X`,
`desc` da mecânica no `CHAR_DEFS` sem a palavra "motor". A água de nenhum deles congela, dá choque ou fica no chão
como poça. Estado de mecânica só na simulação, com o prefixo do lutador, igual no slot 0 e no slot 1.

Fatos do motor conferidos em 16/11/2026, que as fichas usam:

- Ganchos por lutador: `onTick`, `afterState`, `canStart`, `modHit`, `onContact`, `absorbHit`, `onDefend`, `onTaut`,
  `aiHook`.
- `modHit` é de quem **ataca**: pode trocar o golpe (dano, atordoamento) antes do contato. Quem **defende** tem
  `absorbHit` (consome o golpe inteiro antes do contato) e `onDefend` (só vê o resultado). **Não existe gancho de
  defensor que reduza o dano de um golpe.** Quem precisa disso (a casca do Chama-Maré, os braços enroscados da
  Sargaça) devolve a parte do dano no `afterState`, comparando `F.hp` com o do quadro anterior, e nunca em
  cinemática.
- `F.moveK` e `F.moveT` já existem em `src/engine/fighter.js` (lentidão de caminhada por tantos quadros); andar e
  correr multiplicam por `F.moveK`.
- Agarrão já existe: acerto com `grab` e estado `grabbed`. **O `grab` não pega quem está no ar, em `hitstun`, em
  `juggle` nem em `blockstun`** (`src/engine/combat.js`, linha 59).
- Cada golpe tem `h: 'high' | 'mid' | 'low'`. Não existe "região do acerto" no motor: quem precisa disso marca o
  próprio golpe.

---

## 1. `alga` — Sargaça, a Floresta que Anda

- **short** `SARGAÇA` · **glyph** `藻` · **prefixo** `alg` · **arma do rig** `sigil` (a ponta da fita que sai da mão da frente)
- **Conceito.** Uma floresta de kelp que soltou do fundo e aprendeu a andar. Não tem pressa: enrola o rival aos
  poucos, uma parte do corpo de cada vez, e colhe quando ele está todo preso.
- **Silhueta.** Alta e esguia, sem rosto: a cabeça é um nó de hastes de onde cai a cabeleira. Tronco de hastes
  trançadas, com vãos por onde se vê o fundo. Ombros largos por causa do manto de folhas. Pés que são raízes
  (fixadores) abertas em dedos. Anda inclinada, como alga em correnteza.
- **Peças físicas.**
  - Cabeleira: 11 fitas de kelp em `PhysRope` (8 a 12 nós), com **empuxo**: as bolsas de ar puxam as pontas para
    cima, então o cabelo dela sobe e ondula em vez de cair.
  - Manto de folhas largas: dois `strip` de `look.cloth` dos ombros até o joelho, pesado e molhado, pingando.
  - Bolsas de ar: `OrbitSwarm` de 9 flutuadores âmbar presos por fios curtos, que estouram quando ela apanha.
  - No rival: as voltas de alga são desenhadas nas juntas dele (tornozelos, pulsos, cintura) pelo efeito dela, uma
    fita física curta por volta.
- **Paleta.** Verde-oliva `#3d5a2a`, verde-garrafa `#1f3b2c`, âmbar das bolsas `#d9a441`, espuma `#e8f2d8`.
  `accent: '#8fbf4a'`, `glowRGB: '190,230,140'`, `smearRGB: '61,90,42'`. Contorno de tinta em tudo.
- **Papel.** Controle de média distância com chicotadas longas. Perde para quem não para de se mexer.

**Mecânica: Enrosco** (estado em `src/moves/alga.js`).

- **Voltas** (`F.algWrap = [pernas, braços, tronco]`, cada uma de 0 a 3; estado dela sobre o rival). Cada golpe
  dela tem `alg: 'legs' | 'arms' | 'trunk'`; sem o campo, vale a altura: `low` pernas, `high` braços, `mid` tronco.
  Golpe que **acerta** põe uma volta naquela região. Bloqueado não põe, fora o `SF`.
- **Efeito no rival, por volta:**
  - pernas: anda e corre 9% mais devagar (até 27%) e o dash anda 8% menos;
  - braços: os golpes dele tiram 7% menos de vida dela (até 21%), devolvidos no `afterState`;
  - tronco: o pulo sai 6% mais baixo (até 18%), aplicado no quadro em que ele sai do chão.
- **Arrancar.** Cada volta dura no máximo 540 quadros. O rival arranca uma volta **se mexendo**: dash ou recuo
  rápido tira uma das pernas; golpe dele que acerta a Sargaça tira uma dos braços; pulo tira uma do tronco. No
  máximo uma volta por região a cada 40 quadros. Parado, andando ou defendendo, nada sai.
- **Emaranhado.** Com as três regiões com pelo menos uma volta, o próximo especial dela que acertar (`SN`, `SF`,
  `SD`, `SU` ou `JS`) **colhe**: dano extra de 14 por volta (até 126), todas as voltas somem e o rival fica mais
  tempo em `hitstun`. A colheita arranca; não puxa o rival do lugar.
- **Lentidão das pernas** usa `O.moveK` e `O.moveT`. Se outro efeito mais forte já estiver lá (a água da Iara, a
  Maré do cenário), ela não escreve por cima: vale o mais forte.
- **HUD.** `look.hudDraw`: três marcas (pernas, braços, tronco) com as voltas de cada uma; `look.hudLabel`:
  `ENROSCO n`, `EMARANHADO`, `COLHEITA`.
- **Espelho.** Duas Sargaças: as voltas de uma valem na outra.

| comando | golpe | o que faz |
|---|---|---|
| especial | **Fita Longa** | Chicotada reta, alcance 330, 46 de dano. Tronco |
| → + especial | **Laço de Haste** | Avança com a fita rente ao chão, dois acertos baixos. Pernas. **Põe uma volta mesmo bloqueado** |
| ↓ + especial | **Tapete de Sargaço** | Um banco de sargaço desliza pelo chão (`PROJ.algMat`), lento, baixo, some em 90 quadros. Pernas |
| ↑ + especial | **Bolsas de Ar** | Anti-aéreo: os flutuadores a erguem girando as fitas. Invulnerável nos quadros 1 a 6. Braços |
| ← + especial | **Recolher** | Recarga 240. Tira do rival todas as voltas que houver, sem dano: cada uma devolve 12 de vida e 8 de barra a ela. É a alternativa à colheita |
| ↓ + pesado | **Raiz no Calcanhar** | Rasteira pesada. Se acertar, põe **duas** voltas nas pernas |
| ← + pesado | **Abraço de Folhas** | O manto abre e fecha; contra-giro de perto (`pullTo: 90`). Tronco |
| no ar: especial | **Chuva de Esporos** | Três esporos em leque para baixo (`PROJ.algSpore`). Braços |
| no ar: ↓ + especial | **Âncora de Kelp** | Cai com as fitas cravando, quica no chão. Pernas |
| supremo | **Floresta Submersa** | `CINE.algForest`, ver abaixo |

Golpes de corpo (nomes de partida): `L1` Fita Curta, `L2` Folha de Costas, `H` Haste Pesada, `HF` Lança de Kelp,
`HU` Broto que Sobe (lançador), `K` Joelho de Lodo, `KD` Rasteira Verde, `LF` Passo de Correnteza, `LU` Folha que
Sobe, `LD` Toque no Tornozelo, `LB` Volta de Fita, `KF` Pé de Raiz, `KU` Joelho Flutuante, `KB` Coice de Folhagem,
`JL` Fita Caída, `JK` Pé em Leque, `JH` Martelo de Haste, `JLD` Fita que Desce, `JHD` Queda de Folhagem, `JKD`
Pisão de Raiz.

**Dez combos fluidos.**

| id | nome | coreografia |
|---|---|---|
| `LC` | Trança de Três Fios | Três fitas saem uma por vez, uma em cada região (tornozelo, cintura, pulso), e ela aperta as três juntas |
| `LCF` | Correnteza de Kelp | Avança deitada na própria cabeleira, como levada por uma corrente; três chicotadas e a última arremessa (`wb`) |
| `LCD` | Jardim Rasteiro | As fitas correm rente ao chão, dão duas voltas nos tornozelos, viram o rival de cabeça para baixo e soltam (`gb`) |
| `LCU` | Flutuadores | Bolsas de ar grudam no rival e o sobem devagar; ela sobe pela própria fita e crava de cima |
| `LCB` | Costura | Passa por baixo do braço dele costurando uma fita em volta, sai do outro lado e puxa a ponta: ele gira como carretel e voa |
| `KC` | Dossel | Cinco chutes; a cabeleira bate junto, de cima, como o dossel da floresta no vento |
| `KCF` | Vela de Folhas | O manto abre como vela e a empurra; chute, e o manto bate duas vezes atrás |
| `KCD` | Raiz Exposta | Rasteira; as fitas erguem o rival pelos pés e o calcanhar dela desce |
| `KCU` | Em Direção à Luz | Joelho que lança; os dois sobem por uma coluna de fitas esticadas para o alto, e ela desce com os dois pés |
| `KCB` | Rede Viva | Giro; o rival dá meia volta enrolado no manto e é solto do outro lado |

**Supremo: Floresta Submersa** (`CINE.algForest`, 300 quadros, eventos `algX*`). Hastes brotam do chão por toda a
largura do palco e sobem até fechar o topo da tela; a luz vira verde filtrada, com raios e partículas em suspensão
(`Kairos.grade` verde, `blur` de fundo). O rival é erguido por cinco fitas (pulsos, tornozelos e cintura); quatro
apertos (22, 24, 26, 28); a floresta inteira dobra para um lado, como numa onda de fundo, e volta chicoteando (final
160, `wb`). Total 260, mais 6 por volta que havia no rival (até 54). Depois: o rival fica sem voltas.

**Movimento (perfil 4.5).** `weight: 0.9`, `lead: 'head'`, `follow: 1.0`, `antic: 0.4`, `snap: 0.9`, `arc: 0.8`,
`squash: 0.3`.
- Tudo nela atrasa e ondula: a cabeça vai, o corpo segue como fita. É o lutador com mais arrasto do jogo.
- Parado: balança inteira num ciclo lento, fora de fase com a cabeleira. Gestos: torcer o manto (`fid.algWring`),
  estourar uma bolsa de ar com os dedos (`fid.algBladder`).
- Andar: os pés-raiz grudam e soltam; o tronco inclina para onde ela vai.
- Apanhando: dobra como haste e volta; bolsas estouram.
- Poses assinatura: `algReady`, `algSway`, `algReap` (os dois braços puxando para trás, na colheita), `algAlert`, e a
  reação `algBound` em `GENERIC_ANIMS` (rival com os membros presos).

**Som (`sfx-alga.js`).** Chicote molhado, borracha esticando, estalo de bolsa de ar, farfalhar grave debaixo d'água.
`algWhip`, `algLeaf`, `algHeavy`, `algWrap`, `algShed`, `algTangle`, `algHarvest`, `algGather`, `algMat`, `algFloat`,
`algSpore`, `algXRise`, `algXClose`, `algXSqueeze`, `algXWave`.

**Cuidados.** Nada dela vira terreno, parede ou planta no palco (isso é do Curupira e do ShenHuan). `pullTo` só no
`HB`, no `LB2` e nos combos, de perto. O efeito das voltas nunca age em cinemática. A IA dos outros não conhece o
Enrosco: meça no `equilibrio` e, se ela passar de 65%, baixe o efeito das pernas antes de mexer em dano.

---

## 2. `koi` — Koi, a Carpa que Sobe a Cachoeira

- **short** `KOI` · **glyph** `鯉` · **prefixo** `koi` · **arma do rig** `sigil` (o arco d'água que sai da mão da frente)
- **Conceito.** A carpa da lenda, que nada contra a correnteza até virar dragão. Ele fica mais forte enquanto
  insiste em avançar, e perde a forma no momento em que cede.
- **Silhueta.** Lutador de porte médio, torso nu, calça larga presa na canela. Mangas soltas dos ombros e uma faixa
  na cintura em forma de nadadeiras. Cabelo preso num rabo alto que lembra uma cauda. Pintura de escamas nos
  ombros e nas costas, no padrão de uma carpa kohaku: branco com manchas vermelhas e um toque de preto.
- **Peças físicas.**
  - Mangas-nadadeira e faixa: três `strip` de `look.cloth`, leves, que abrem em leque no golpe.
  - Duas carpas d'água (uma clara, uma escura) em `OrbitSwarm` de dois corpos com rastro; **sem hitbox**.
  - Corpo de dragão (só na forma Dragão): `KoiTail`, corrente física de 16 nós feita de água, presa na cintura,
    que segue o caminho dele com atraso.
- **Paleta.** Branco `#f4f1ea`, vermelho `#d8402c`, preto `#141416`, água `#5fb6d9`, ouro (Carpa Dourada) `#f2b63c`.
  `accent: '#d8402c'`, `glowRGB: '242,182,60'`, `smearRGB: '95,182,217'`.
- **Papel.** Pressão de perto que cresce. Perde para quem o derruba antes do Dragão.

**Mecânica: Subida** (estado em `src/moves/koi.js`).

- **Subida** (`F.koiRise`, 0 a 100; o round começa com 0) e **forma** (`F.koiForm`): Carpa de 0 a 39, Carpa Dourada
  de 40 a 99, Dragão ao chegar em 100.
- **Ganha:** 7 por leve ou chute que acerta, 12 por pesado ou especial, 3 por golpe bloqueado, e 7 por segundo
  andando ou correndo **para a frente** a menos de 420 do rival.
- **Perde:** 30 por segundo andando para trás; 18 por recuo rápido; 0,35 por ponto de dano que leva.
- **Ser derrubado desce uma forma:** ao entrar em `down`, a Subida cai para o piso da forma de baixo (do Dragão
  para 40, da Dourada para 0).
- **Defender não desce.** O estado `block` não conta como recuo.
- **Dragão queima:** na forma Dragão a Subida perde 5 por segundo sozinha. Ele volta a Carpa Dourada quando ela
  cai abaixo de 70. Para ficar Dragão, tem de continuar acertando.
- **O que cada forma dá:**
  - Carpa Dourada: `LF`, `KF` e `HF` ganham o **Salto d'Água** (um acerto a mais de 8, com 28 a mais de alcance); ele
    atravessa projétil de 30 de dano ou menos durante o dash e o `SF` (o projétil some).
  - Dragão: 12% a mais de dano em tudo; o corpo d'água dá um acerto a mais de 12 no fim de cada combo fluido; os
    especiais ganham a segunda parte da tabela abaixo.
- **Como fazer os acertos de forma.** Marque-os com `koiForm: n` e filtre no `modHit`. Se o `modHit` não conseguir
  anular um acerto, lance o acerto extra como projétil curto no `script` do golpe. Decida pelo que o motor permite
  e registre no relatório.
- **HUD.** `look.hudDraw`: barra em três trechos com a silhueta da forma atual; `look.hudLabel`: `CARPA`, `CARPA
  DOURADA`, `DRAGÃO`, `RECUOU`.
- **Round novo:** começa em Carpa, com 0.

| comando | golpe | o que faz |
|---|---|---|
| especial | **Esguicho** | Arco d'água curto (`PROJ.koiSquirt`), alcance 380, 34. Dourada: alcance 560. Dragão: jato contínuo de três acertos |
| → + especial | **Contra a Correnteza** | Investida de ombro, nadando rente ao chão. Dourada: atravessa projétil. Dragão: o corpo d'água bate atrás (segundo acerto) |
| ↓ + especial | **Rabanada** | Cauda d'água varre o chão, baixo. Dragão: varre os dois lados |
| ↑ + especial | **Subir a Cachoeira** | Anti-aéreo vertical, invulnerável nos quadros 1 a 6. Dourada: dois acertos. Dragão: espiral de quatro que sobe até o topo |
| ← + especial | **Firmar as Nadadeiras** | Recarga 180. Postura de 40 quadros que aguenta um golpe sem reagir; se aguentar, ganha 20 de Subida. Ele não recua |
| ↓ + pesado | **Cabeçada de Fundo** | Cabeçada baixa que levanta o rival |
| ← + pesado | **Volta do Cardume** | Giro com as duas carpas; contra-giro de perto (`pullTo: 90`) |
| no ar: especial | **Salto do Peixe** | Arco para a frente, cai com o corpo. Dragão: o corpo d'água fica no arco e acerta atrás |
| no ar: ↓ + especial | **Mergulho Reto** | Queda vertical de cabeça, quica no chão |
| supremo | **Dragão da Cachoeira** | `CINE.koiDragon`, ver abaixo |

Golpes de corpo (nomes de partida): `L1` Tapa de Nadadeira, `L2` Costas da Mão Molhada, `H` Ombro de Carpa, `HF`
Cabeçada de Corrente, `HU` Rabo que Sobe (lançador), `K` Joelho Liso, `KD` Rasteira de Fundo, `LF` Braçada, `LU`
Barbatana Alta, `LD` Toque de Bigode, `LB` Volta na Água, `KF` Chute de Cauda, `KU` Joelho de Salto, `KB` Coice de
Escama, `JL` Palma Molhada, `JK` Cauda no Ar, `JH` Martelo de Cabeça, `JLD` Gota Reta, `JHD` Queda de Barriga, `JKD`
Pisão de Cauda.

**Dez combos fluidos.**

| id | nome | coreografia |
|---|---|---|
| `LC` | Três Braçadas | Três golpes nadando no lugar, cada um mais fundo; no último a carpa clara passa pelo braço dele |
| `LCF` | Cardume | Avança com as duas carpas na frente; quatro toques e a rabanada final arremessa (`wb`) |
| `LCD` | Lodo do Fundo | Escorrega de barriga, dois acertos baixos, levanta o rival com a cauda e o deixa cair (`gb`) |
| `LCU` | Salto da Queda-d'Água | Sobe com o rival dentro de um jato vertical, vira no topo e desce de cabeça |
| `LCB` | Duas Cores | As duas carpas fecham um círculo em volta do rival; ele sai pelo outro lado no meio do giro e o círculo estoura |
| `KC` | Rabanadas | Cinco chutes de cauda trocando de lado, com respingo em leque |
| `KCF` | Rio Acima | Três chutes avançando contra uma corrente que vem de frente; o último rompe a corrente |
| `KCD` | Pedra do Fundo | Rasteira; pisa no rival caído e salta de cima dele |
| `KCU` | Escama por Escama | Joelho que lança; quatro chutes subindo, cada um solta escamas de luz, e o último crava |
| `KCB` | Volta das Duas Carpas | Gira com o rival entre as duas carpas, troca de lado e solta o coice |

**Supremo: Dragão da Cachoeira** (`CINE.koiDragon`, 330 quadros, eventos `koiX*`). O fundo vira uma cachoeira que
desce pela tela inteira; ele mergulha na base e sobe por dentro dela, silhueta contra a água, em três trancos (20,
24, 28); no topo atravessa um arco de pedra e névoa e a tela fica branca (`impactFrame`, 3 quadros); desce como
dragão d'água completo (cabeça com chifres e bigodes, corpo de 20 segmentos), dá duas voltas no rival (30, 30) e
mergulha com ele no chão (final 150, `gb`). Total 282. Termina em Carpa Dourada, com 60 de Subida.

**Movimento (perfil 4.5).** `weight: 0.9`, `lead: 'hips'`, `follow: 0.7`, `antic: 0.5`, `snap: 1.2`, `arc: 0.9`,
`squash: 0.5`.
- Tudo em arcos de nado: nenhuma mão anda em linha reta.
- Parado: ondula como peixe parado na corrente, peso na ponta dos pés, sempre inclinado para a frente. Gestos:
  sacudir a água da manga (`fid.koiFlick`), a carpa clara passa pela mão e ele a afaga (`fid.koiCarp`).
- Cada forma tem postura própria: `koiReady`, `koiGold` (peito aberto), `koiDragon` (braços como garras, o corpo
  d'água atrás). A troca de forma é um gesto de 12 quadros que não interrompe golpe.
- Andar para trás tem pose própria, encolhida: o jogador vê que está perdendo.

**Som (`sfx-koi.js`).** Tapas molhados, cauda batendo na água, taiko grave nas trocas de forma, flauta de uma nota
no Dragão. `koiSlap`, `koiTail`, `koiHeavy`, `koiSquirt`, `koiRush`, `koiSweep`, `koiClimb`, `koiBrace`, `koiFormUp`,
`koiFormDown`, `koiDragon`, `koiXFall`, `koiXClimb`, `koiXArch`, `koiXCoil`, `koiXDive`.

**Cuidados.** A palavra "Portão" é do Mestre dos Portais: não use em nome de golpe. As carpas não têm hitbox. A
forma não passa de um round para o outro. Meça o Dragão no `equilibrio`: se ele passar de 65%, aumente a queima (5
por segundo) antes de mexer em dano.

---

## 3. `crab` — Chama-Maré, o Caranguejo de Casca Emprestada

- **short** `CHAMA-MARÉ` · **glyph** `蟹` · **prefixo** `crb` · **arma do rig** `sigil` (a ponta da garra gigante, no braço da frente)
- **Conceito.** Um chama-maré do tamanho de gente, que mora na casca que achar. Com casca é um brigão teimoso; sem
  casca é o bicho mais rápido e mais assustado da praia.
- **Silhueta.** Baixo e largo, corpo de frente em três quartos porque **anda de lado**. Uma garra enorme no braço
  da frente, quase do tamanho do tronco, e uma pequena no de trás. Dois olhos em hastes compridas no alto da
  cabeça. Nas costas, a casca da vez, que muda a silhueta: espiral alta, cúpula de ferro ou concha chata.
- **Peças físicas.**
  - Hastes dos olhos: duas `PhysRope` curtas e duras (4 nós), que olham cada uma para um lado e balançam no golpe.
  - A casca: corpo rígido preso às costas por uma mola (balança, bate no corpo); ao quebrar, vira `Kairos.debris`.
  - Fiapos de alga e uma linha de pesca com boia, pendurados na casca (`PhysRope`).
  - Bolhas: `OrbitSwarm` pequeno perto da boca.
- **Paleta.** Laranja-queimado `#c9541e`, creme da garra `#f0d9a8`, azul-mangue nas juntas `#2a6f8f`, ferrugem
  `#7a3b1d`, madrepérola `#dfe7e2`. `accent: '#f08a3c'`, `glowRGB: '240,170,90'`, `smearRGB: '201,84,30'`.
- **Papel.** Brigão de perto que troca de estilo conforme a casca. Tom cômico.

**Mecânica: Casca** (estado em `src/moves/crab.js`).

- **Casca vestida** (`F.crbShell`: 0 nenhuma, 1 búzio, 2 capacete, 3 concha) com vida própria (`F.crbShellHp`). O
  round começa com o búzio.

| casca | vida | absorve | efeito |
|---|---|---|---|
| búzio espiralado | 90 | 50% do dano | devolve o primeiro projétil que bater (uma vez por casca; o projétil volta com o dono trocado) |
| capacete enferrujado | 140 | 50% | golpe pesado ou especial não o faz recuar (uma vez a cada 120 quadros); anda 10% mais devagar |
| concha leve | 50 | 20% | anda 15% mais rápido e o dash recupera 2 quadros antes |
| sem casca | — | leva 10% a mais | anda a 310 e corre a 720 |

- **Como absorver.** Devolva a parte absorvida no `afterState`, comparando `F.hp` com o do quadro anterior (veja
  "Fatos do motor" no começo deste arquivo). Nunca absorve dano de cinemática nem de regra de palco.
- **Quebra.** Vida da casca em zero: evento `crbBreak`, ela vira cacos e ele segue sem casca.
- **A próxima casca** (`F.crbDrop`). Aparece 540 quadros depois de a atual quebrar, ou a cada 840 quadros enquanto
  ele tem uma. Lugar: `x = ±780`, do lado **mais longe do rival** no quadro do aviso. Tipo em ordem fixa: búzio,
  capacete, concha, e recomeça. Aviso de 120 quadros (uma onda pequena e uma sombra no chão). Fica 480 quadros.
- **Pegar.** Passar por cima no chão, em estado livre, veste na hora; se já tinha uma, a velha cai e some.
- **O rival pode tirar.** Parado em cima da casca por 45 quadros seguidos, ele a chuta para fora (`crbKick`) e a
  contagem recomeça.
- **HUD.** `look.hudDraw`: ícone da casca com a vida dela e uma seta com a contagem para a próxima;
  `look.hudLabel`: `BÚZIO n`, `CAPACETE n`, `CONCHA n`, `SEM CASCA`, `CASCA À VISTA`.

| comando | golpe | o que faz |
|---|---|---|
| especial | **Bolha** | Cospe uma bolha lenta que sobe em arco (`PROJ.crbBubble`), 30. Até duas na tela |
| → + especial | **Tesourada** | Avanço de lado com a garra gigante aberta, que fecha: dois acertos |
| ↓ + especial | **Enterrar** | Some na areia por até 40 quadros (não é atingido), pode andar 120 enterrado e sai com a garra para cima |
| ↑ + especial | **Garra ao Céu** | Anti-aéreo, invulnerável nos quadros 1 a 5 |
| ← + especial | **Largar a Casa** | Chuta a própria casca para a frente como projétil pesado: 40 + 0,4 por ponto de vida que ela tinha. Ele fica sem casca |
| ↓ + pesado | **Martelo de Garra** | A garra crava no chão; onda curta, baixa, com quique |
| ← + pesado | **Passo de Banda** | Passa de lado pelo rival e belisca do outro lado (contra-giro) |
| no ar: especial | **Bolhas em Fila** | Três bolhas pequenas para baixo |
| no ar: ↓ + especial | **Queda de Casca** | Cai de costas, com a casca para baixo. Com capacete, 30% a mais; sem casca, vira um pisão fraco |
| supremo | **Casa Grande** | `CINE.crbHouse`, ver abaixo |

Golpes de corpo (nomes de partida): `L1` Beliscão, `L2` Beliscão Duplo, `H` Garra Grande, `HF` Tesoura Longa, `HU`
Garra que Levanta (lançador), `K` Pata de Lado, `KD` Rasteira de Areia, `LF` Passo Lateral, `LU` Cutucão para Cima,
`LD` Beliscão no Pé, `LB` Recuo de Banda, `KF` Patada Dupla, `KU` Pulo de Pata, `KB` Coice de Carapaça, `JL` Beliscão
Aéreo, `JK` Patas em Leque, `JH` Garra Martelo, `JLD` Beliscão que Desce, `JHD` Queda de Garra, `JKD` Pisão de Lado.
Os leves são da garra pequena (rápidos e curtos); os pesados, da gigante (lentos e longos).

**Dez combos fluidos.**

| id | nome | coreografia |
|---|---|---|
| `LC` | Castanholas | Três beliscões da pequena, no ritmo, e a grande fecha como castanhola |
| `LCF` | Corrida de Banda | Corre de lado rente ao rival, três tesouradas, e a última arremessa (`wb`) |
| `LCD` | Toca | Ele se enterra; o rival afunda na areia até a cintura, leva dois beliscões e é arrancado pelo pé (`gb`) |
| `LCU` | Chama a Maré | O aceno do chama-maré: a garra gigante sobe acenando, cada aceno é um acerto que ergue o rival, e ela fecha no alto |
| `LCB` | Dança do Mangue | Dá a volta no rival de lado, em semicírculo, com a garra presa nele, e larga do outro lado |
| `KC` | Sapateado | Cinco patadas rápidas de lado, areia voando |
| `KCF` | Empurra-Casa | Empurra com a casca (ou com as costas, se estiver sem), dois trancos e o coice |
| `KCD` | Areia Movediça | Rasteira; cobre o rival de areia com as patas e pisa em cima |
| `KCU` | Bolha Grande | A pata lança; o rival sobe preso numa bolha, e ele pula e estoura a bolha com a garra |
| `KCB` | Carapaça Giratória | Gira como pião sobre a casca, passa por baixo do rival e o coice sai do outro lado |

**Supremo: Casa Grande** (`CINE.crbHouse`, 310 quadros, eventos `crbX*`). Uma onda traz uma casca do tamanho do
palco, que cai sobre os dois. Escuro: só os olhos dele nas hastes e os do rival. Três beliscões que o rival não vê
vir, cada um num clarão (24, 26, 28). A casca levanta e a garra, agora do tamanho da casca, sai de dentro, pega o
rival, sacode duas vezes (30, 30) e arremessa (final 132, `wb`). Total 270. Termina com a casca que ele tinha, cheia;
se estava sem, sai vestindo o búzio.

**Movimento (perfil 4.5).** `weight: 1.0`, `lead: 'hips'`, `follow: 0.5`, `antic: 0.6`, `snap: 1.4`, `arc: 0.3`,
`squash: 0.5`.
- Anda de lado com passo cruzado; `walkF` e `walkB` são iguais (240). É o único do elenco que recua na mesma
  velocidade em que avança.
- Golpes retos e secos, como pinça. Pouco arco.
- Parado: as hastes olham para lados diferentes; ele acena com a garra gigante (`fid.crbWave`) e limpa a garra com
  a pequena (`fid.crbClean`).
- Sem casca: postura mais baixa e nervosa (`crbNaked`), olhos girando, passos curtos e rápidos.
- Poses assinatura: `crbReady`, `crbNaked`, `crbBurrow`, `crbWaveHi` (vitória: o aceno completo).

**Som (`sfx-crab.js`).** Estalo seco de pinça, casca oca, areia, bolha. `crbPinch`, `crbClaw`, `crbStep`,
`crbBubble`, `crbPop`, `crbBurrow`, `crbEmerge`, `crbShellOn`, `crbShellHit`, `crbBreak`, `crbKickShell`,
`crbDropWarn`, `crbReflect`, `crbXWave`, `crbXDark`, `crbXPinch`, `crbXGrab`, `crbXThrow`.

**Cuidados.** A casca no chão não é parede nem terreno: não empurra ninguém. O ciclo das cascas é estado dele e
não lê o cenário (no `recife`, a Maré não mexe com ele). A onda pequena que traz a casca é desenho próprio. Se ele
cair no Homem ao Mar do `conves`, a casca continua vestida.

---

## 4. `ipu` — Ipupiara, o Afogador da Costa

- **short** `IPUPIARA` · **glyph** `溺` · **prefixo** `ipu` · **arma do rig** `sigil` (a mão da frente, enorme)
- **Conceito.** O monstro das lendas do litoral, que sai do mar de madrugada e mata abraçando. Ele não tem pressa
  nem raiva. Chega perto, abraça, e o resto é falta de ar.
- **Silhueta.** O maior do elenco: tronco em barril, pescoço que não existe, cabeça de foca com bigodes longos e
  olhos claros e redondos. Braços que vão até o joelho, com mãos de dedos unidos por pele. Pernas curtas. Pele
  preta lisa e molhada, com uma faixa de luz no dorso e contorno claro para não sumir.
- **Peças físicas.**
  - Crina de água: 7 `PhysRope` da nuca até a cintura, feitas de água que escorre e pinga o tempo todo.
  - Bigodes: 6 fios curtos e rígidos, com mola, que tremem quando ele fareja.
  - Papo e barriga: mola de gordura (segue o corpo com atraso e balança no impacto).
  - Cracas e um pedaço de rede de pesca no ombro (`look.cloth` pequeno).
  - No rival: a **bolha** na cabeça, esfera de água com reflexo, mais as bolhas de ar que sobem dela.
- **Paleta.** Preto-foca `#0e1216`, cinza molhado `#3a454d`, olhos `#e9f3f0`, água `#7fc4d6`, craca `#b9b3a1`.
  `accent: '#7fc4d6'`, `glowRGB: '170,220,230'`, `smearRGB: '58,69,77'`.
- **Papel.** O agarrador do elenco. Lento, perigoso quando encosta.

**Mecânica: Afogamento** (estado em `src/moves/ipu.js`).

- **Ar do rival** (`F.ipuAir`, 100 no começo do round; guardado no estado do Ipupiara) e **bolha** (`F.ipuBubT`,
  quadros que faltam).
- **Quem põe a bolha:** agarrão (240 quadros), `SN` (150), golpe marcado com `bub` (90). Bolha nova renova o tempo;
  não acumula.
- **Com bolha:** o Ar desce 14 por segundo. De cheio a zero são cerca de 7 segundos de bolha, então uma só não
  afoga: ele precisa pôr de novo.
- **A bolha estoura** quando o tempo acaba, quando o rival **acerta o Ipupiara** (qualquer golpe que tire vida
  dele) ou quando o rival usa o supremo.
- **Sem bolha:** depois de 60 quadros o Ar volta 9 por segundo.
- **Ar em 40 ou menos:** a estamina de defesa do rival volta 40% mais devagar. Aviso `FALTA DE AR`.
- **Ar em zero: AFOGADO.** O rival fica tonto por 100 quadros (use um estado de tontura que já existe, como o da
  quebra de guarda; não crie estado novo). A bolha estoura, o Ar volta para 60 e ele fica 180 quadros sem poder
  receber bolha.
- **O Afogamento não tira vida.** Quem tira é o agarrão que vem depois.
- **HUD.** `look.hudDraw` desenha a barra de Ar **do lado do rival**, logo abaixo da vida dele, desde o primeiro
  quadro da luta; `look.hudLabel`: `AR n`, `BOLHA`, `FALTA DE AR`, `AFOGADO`.
- **Espelho.** Dois Ipupiaras: cada um guarda o Ar do outro.

| comando | golpe | o que faz |
|---|---|---|
| especial | **Golfada** | Cospe um globo d'água lento (`PROJ.ipuGlob`), 20. Se acertar, vira bolha de 150 quadros |
| → + especial | **Abraço** | Agarrão de corrida: dois passos e pega (`grab`). Três apertos de 18 e solta com bolha de 240 |
| ↓ + especial | **Puxar para o Raso** | Agarrão baixo: pega pelos tornozelos, derruba, bolha de 240 |
| ↑ + especial | **Arrancar do Ar** | Anti-aéreo com as duas mãos. **Não é `grab`** (o motor não agarra quem está no ar): é um acerto normal que, se pegar, leva o rival para o chão pelo `script` e põe bolha de 150 |
| ← + especial | **Fôlego Fundo** | Ele inspira por 50 quadros, aberto. Se completar, a próxima bolha drena o dobro (28 por segundo) até estourar |
| ↓ + pesado | **Caldo** | A mão enorme vem de cima e afunda a cabeça do rival: golpe alto, 70, com quique e `bub` |
| ← + pesado | **Mão na Nuca** | Agarrão de perto que troca de lado (contra-giro) |
| no ar: especial | **Mergulho de Foca** | Desliza em diagonal, de barriga |
| no ar: ↓ + especial | **Peso Morto** | Cai sentado; a onda acerta dos dois lados |
| supremo | **Fundo do Mar** | `CINE.ipuDeep`, ver abaixo |

Golpes de corpo (nomes de partida): `L1` Mão Espalmada, `L2` Dorso da Mão, `H` Braço Comprido, `HF` Empurrão de
Peito, `HU` Arremesso de Ombro (lançador), `K` Joelho de Foca, `KD` Rasteira Lisa, `LF` Passo Molhado, `LU` Mão que
Sobe, `LD` Palma no Chão, `LB` Cotovelo de Volta, `KF` Pé Chato, `KU` Joelhada Funda, `KB` Coice Liso, `JL` Palma
Caída, `JK` Pés Juntos, `JH` Dois Punhos, `JLD` Dedo que Afunda, `JHD` Barrigada, `JKD` Pisão Molhado. Golpes com
`bub`: `H`, `HD` e o último acerto de `LC`, `KCU` e `LCB`.

**Dez combos fluidos** (o rival sempre termina perto; só o `LCF` arremessa).

| id | nome | coreografia |
|---|---|---|
| `LC` | Três Caldos | Segura a cabeça do rival e afunda três vezes numa água que só existe ali; no terceiro fica a bolha |
| `LCF` | Arrasto | Pega pelo braço, anda três passos arrastando-o no chão e arremessa (`wb`) |
| `LCD` | Puxão nos Pés | Puxa os dois tornozelos; o rival cai sentado e leva duas palmas de cima (`gb`) |
| `LCU` | Boia | Joga o rival para cima dentro de um globo, que sobe devagar; ele espera de braços abertos e apara com o ombro |
| `LCB` | Abraço por Trás | Passa por baixo do braço, abraça pelas costas, aperta duas vezes e solta para o outro lado, com bolha |
| `KC` | Foca Batendo | Cinco patadas curtas e pesadas, de lado, cada uma com respingo |
| `KCF` | Onda de Corpo | Barrigada que empurra, dois passos e o coice |
| `KCD` | Fundo de Areia | Rasteira; ele senta em cima do rival e levanta devagar |
| `KCU` | Salto de Foca | Joelho que lança; ele salta desajeitado, abraça no ar e desce com o rival por baixo (`gb`, bolha) |
| `KCB` | Rolo | Rola pelo chão com o rival preso, uma volta inteira, e fica do outro lado |

**Supremo: Fundo do Mar** (`CINE.ipuDeep`, 340 quadros, eventos `ipuX*`). Ele abraça; a noite fecha e os dois
afundam. A câmera olha de baixo: a superfície com a lua se afasta, e o ar sai do rival em quatro golfadas (22, 24,
26, 28). No fundo é escuro; só os olhos claros dele. Vinte quadros de silêncio. Ele solta, e o rival sobe sozinho,
devagar, até romper a superfície e cair no palco (final 170, `gb`). Total 270, mais 0,5 por ponto de Ar que faltava
(até 50). Depois: Ar do rival em 30, sem bolha.

**Movimento (perfil 4.5).** `weight: 1.6`, `lead: 'chest'`, `follow: 0.8`, `antic: 0.8`, `snap: 1.0`, `arc: 0.6`,
`squash: 0.6`.
- Anda bamboleando, o peso passando inteiro de um pé para o outro. A barriga chega depois.
- Preparo longo e visível em todo agarrão: os braços abrem antes. É o aviso para o rival.
- Parado: respira fundo e devagar, a crina escorre. Gestos: fareja o ar com os bigodes (`fid.ipuSniff`), sacode a
  água do corpo como foca (`fid.ipuShake`).
- Poses assinatura: `ipuReady`, `ipuOpen` (braços abertos, antes do agarrão), `ipuHug`, `ipuInhale`, e as reações
  `ipuHeld` e `ipuDrowned` em `GENERIC_ANIMS`.

**Som (`sfx-ipu.js`).** Tapa de mão molhada, grave de corpo grande, gorgolejo, e o som abafado de debaixo d'água
enquanto a bolha dura. `ipuSlap`, `ipuHeavy`, `ipuGrab`, `ipuSqueeze`, `ipuGlob`, `ipuBubbleOn`, `ipuBubblePop`,
`ipuAirLow`, `ipuDrown`, `ipuInhale`, `ipuDunk`, `ipuBelly`, `ipuXHug`, `ipuXSink`, `ipuXGulp`, `ipuXSilence`,
`ipuXSurface`.

**Cuidados.** Ele nunca desloca o rival de longe (isso é do monge, do BlackHoly e da Sucateira). `grab` não pega no
ar nem em `hitstun`: nenhum combo depende de agarrar quem já está apanhando; nesses casos use acerto normal com
`script`. O supremo da Iara também afoga: o dele é de noite, visto de baixo, sem a figura da Mãe-d'Água. Se ele
passar de 65% no `equilibrio`, baixe a drenagem (14 por segundo) antes de mexer em dano.

---

## 5. `levi` — Tiamara, a Voz do Leviatã

- **short** `TIAMARA` · **glyph** `蛟` · **prefixo** `lvt` · **arma do rig** bastão curto (o cajado-chocalho; copie a forma de declarar de um lutador com arma longa, como o `storm`)
- **Conceito.** Uma sacerdotisa pequena que fala com uma serpente do tamanho do mar. Ela quase não bate. O
  Leviatã nada por baixo do palco o tempo todo, e ela só diz quando ele sobe.
- **Silhueta.** Baixa e magra, postura de reza. Túnica longa de escamas até o tornozelo, mangas largas, colar de
  dentes, cabelo preso no alto com espinhas de peixe. Na mão, um cajado da altura dela com um cacho de conchas na
  ponta. O contraste com a serpente é o personagem.
- **Peças físicas.**
  - Túnica e mangas: três `strip` de `look.cloth`, pesados.
  - Chocalho: cacho de 7 conchas em `PhysRope` curtas na ponta do cajado; bate e soa no movimento.
  - Colar de dentes: `PhysRope` de 8 nós.
  - **O Leviatã** (`LvtSerpent`): corrente de 24 nós, de água e espuma, com escamas de luz e olhos acesos. Fora
    d'água só aparece o trecho que subiu. O tempo todo aparecem a sombra dele sob o chão, a esteira e a barbatana.
- **Paleta.** Túnica verde-mar `#1f5a5a` com escamas `#7fd1c1`, osso `#efe6d2`, serpente `#bfeee6` com espuma branca
  e olhos `#fff2a8`. `accent: '#7fd1c1'`, `glowRGB: '190,240,230'`, `smearRGB: '31,90,90'`. No espelho, a serpente
  do jogador 2 é rosa-coral.
- **Papel.** Luta de posição e de tempo. Frágil sozinha.

**Mecânica: a Serpente** (estado em `src/moves/levi.js`).

- **Onde ela está** (`F.lvtX`, de −900 a 900), **para onde vai** (`F.lvtDir`) e **velocidade** (`F.lvtV`, 300 por
  segundo de base: atravessa o palco em 6 segundos). Bate na ponta e volta. No começo do round sai de trás da
  Tiamara, indo para o rival. **Nunca para**: a velocidade mínima é 120.
- **Os dois jogadores veem.** No palco: sombra, esteira e barbatana. Na HUD: uma régua do palco com a posição e o
  sentido.
- **Ela só tem hitbox quando sobe**, e nesse tempo também tem hurtbox.
- **Serpente ferida.** Se o rival acertá-la fora d'água: `F.lvtHurtT = 300`. Por 5 segundos ela some, os especiais
  de serpente são recusados (`canStart`, tag `SOZINHA`) e os combos fluidos saem na versão só de cajado (mesmos
  acertos, 20% menos dano pelo `modHit`). Depois ela volta por trás da Tiamara.
- **HUD.** `look.hudDraw`: a régua; `look.hudLabel`: `SERPENTE →`, `SERPENTE ←`, `EMBAIXO DELE` (rival a 60 ou
  menos da serpente), `SOZINHA`.

| comando | golpe | o que faz |
|---|---|---|
| especial | **Mordida** | A serpente sobe reta em `lvtX`: coluna de 90 de largura e 420 de altura, 62, lança o rival. A esteira ferve por 14 quadros antes. Exposta por 30 quadros |
| → + especial | **Arco** | A serpente salta de `lvtX` até a Tiamara, a 1500 por segundo, num arco baixo: 50 em tudo no caminho. De longe demora mais e cobre mais chão. Exposta durante o salto |
| ↓ + especial | **Rédea** | Bate o cajado no chão. Sem direção no quadro 8: inverte o sentido. Com →: acelera para 520 por 3 segundos. Com ←: freia para 120 por 3 segundos. Recarga 60 |
| ↑ + especial | **Dorso** | Com a serpente a 110 ou menos dela: sobe 380 em cima da cabeça, invulnerável nos quadros 1 a 8, e pode usar golpe aéreo lá de cima. Longe: só um golpe fraco de cajado para cima |
| ← + especial | **Chamar para Perto** | Recarga 420. A serpente mergulha e reaparece 260 atrás dela depois de 50 quadros. É o único jeito de mudar a posição dela direto |
| ↓ + pesado | **Cauda** | A cauda varre o chão 200 para cada lado **do ponto da serpente**, baixo, com quique |
| ← + pesado | **Volta de Manga** | Giro de cajado; contra-giro de perto (`pullTo: 90`). Golpe dela, sem serpente |
| no ar: especial | **Olhar de Cima** | Ela aponta; a serpente cospe um jato vertical fino de onde estiver (altura 600, 36) |
| no ar: ↓ + especial | **Queda no Dorso** | Cai. Com a serpente embaixo (110 ou menos), quica nela, ganha outro pulo e a cabeça bate. Sem a serpente, pisão fraco |
| supremo | **O Leviatã Inteiro** | `CINE.lvtWhole`, ver abaixo |

Como lançar um acerto longe do corpo dela: projétil criado no `script` do golpe, na posição `lvtX` (veja como os
outros lutadores criam projétil fora da mão; a Iara faz isso no Olho-d'Água).

Golpes de corpo (nomes de partida): `L1` Toque de Cajado, `L2` Chocalho, `H` Cajado de Duas Mãos, `HF` Estocada de
Conchas, `HU` Cajado que Levanta (lançador), `K` Joelho Magro, `KD` Rasteira de Túnica, `LF` Passo de Reza, `LU`
Conchas ao Alto, `LD` Batida no Chão, `LB` Meia-Volta, `KF` Chute de Sandália, `KU` Joelho que Sobe, `KB` Calcanhar
de Volta, `JL` Cajado Caído, `JK` Pé Leve, `JH` Chocalho Martelo, `JLD` Ponta que Desce, `JHD` Queda de Cajado, `JKD`
Pisão de Sandália. São fracos de propósito: 15% abaixo da tabela de referência do `COMBOS.md`.

**Dez combos fluidos.** Num combo que já acertou, a serpente vem até o lugar por baixo e volta para onde estava no
fim (a posição `lvtX` não muda).

| id | nome | coreografia |
|---|---|---|
| `LC` | Três Chamadas | Três batidas de cajado; a cada uma, um anel do corpo da serpente rompe o chão sob o rival |
| `LCF` | Esteira | Ela corre e a barbatana corre ao lado, cortando o chão; três acertos e a cabeça sai no fim (`wb`) |
| `LCD` | Boca do Chão | O chão abre em boca sob o rival, dois acertos baixos, e a boca o cospe (`gb`) |
| `LCU` | Coluna Viva | A serpente sobe em espiral com o rival enrolado; ela sobe pela espiral como escada e bate com o cajado no alto |
| `LCB` | Laço | A serpente fecha uma volta no rival; ela passa por dentro do laço, que aperta e solta para o outro lado |
| `KC` | Dança das Conchas | Cinco chutes leves com o chocalho marcando; a cada dois, a cauda bate por baixo |
| `KCF` | Arrasto de Cauda | O chute empurra, a cauda sai do chão atrás do rival e o devolve, e vem o chute final |
| `KCD` | Lombada | Rasteira; a serpente passa por baixo e ergue o chão numa lombada que joga o rival |
| `KCU` | Salto do Dorso | O joelho lança; ela sobe no dorso, dá quatro chutes subindo, e a cabeça da serpente crava o rival |
| `KCB` | Troca de Margem | Ela entra na boca da serpente de um lado e sai pelo outro lado do rival; calcanhar |

**Supremo: O Leviatã Inteiro** (`CINE.lvtWhole`, 350 quadros, eventos `lvtX*`). Ela ajoelha e canta. O mar atrás do
palco sobe numa lombada do tamanho da tela. A cabeça rompe, do tamanho de meio palco, com olhos de luz. O corpo
passa por trás, por cima e pela frente da luta numa volta completa, levando o rival no anel (24, 26, 28, 30). O anel
fecha (40). A serpente mergulha com ele e o cospe do alto (final 140, `gb`). Total 288. Depois: serpente inteira
(cura a ferida), 200 atrás dela.

**Movimento (perfil 4.5).** `weight: 0.7`, `lead: 'head'`, `follow: 0.6`, `antic: 0.5`, `snap: 1.1`, `arc: 0.7`,
`squash: 0.3`.
- Ela é contida: passos curtos, gestos de reza, o cajado sempre na vertical quando parada.
- Todo especial de serpente é um gesto de chamar (cajado no chão, mão erguida), nunca um golpe.
- Parado: encosta o cajado no chão e escuta (`fid.lvtListen`); sacode o chocalho baixinho (`fid.lvtRattle`).
- Com a serpente ferida: postura encolhida (`lvtAlone`), olhando para o chão.
- Poses assinatura: `lvtReady`, `lvtCall`, `lvtRide`, `lvtAlone`, `lvtKneel` (supremo e vitória).

**Som (`sfx-levi.js`).** Chocalho de conchas, madeira oca, e para a serpente um grave longo com água em volta.
`lvtTap`, `lvtRattle`, `lvtStaff`, `lvtWake`, `lvtWarn`, `lvtBite`, `lvtArc`, `lvtRein`, `lvtBack`, `lvtTail`,
`lvtSpit`, `lvtHurt`, `lvtReturn`, `lvtAlone`, `lvtXSing`, `lvtXSwell`, `lvtXHead`, `lvtXRing`, `lvtXDive`, `lvtXSpit`.

**Cuidados.** A serpente não bloqueia projétil nem empurra corpo. Ninguém a posiciona, fora o `SB` com recarga
longa: é isso que a separa da ave da Crown e do boneco do Mestre das Marionetes. A água dela não congela nem dá
choque. Custo: 24 nós, só os de fora d'água são desenhados, no máximo 60 partículas. A IA (`aiHook`) espera o
rival ficar a 60 ou menos da serpente para a Mordida e usa a Rédea para alinhar. Se ela passar de 65% no
`equilibrio`, aumente o aviso da Mordida (14 quadros) antes de mexer em dano.

---

## 6. `hex` — Feiticeira do Caos (revamp total para o motor 4.5)

Ela já existe, no motor 3.0, com um kit pequeno: 92 KB ao todo, desenho dentro de `src/fighters/hex.js`, sem
aparelho físico próprio, sem mecânica além da levitação. É a única exceção desta atualização à regra "nenhum
lutador atual é editado": o kit é refeito do zero no padrão dos cinco novos, como foi feito com o Ceifador de
Sangue (`COMBOS.md` §33). Ela não é do mar: entra na Ocean Dawn como reforma, não como tema.

- **id** `hex` (não muda) · **nome** Feiticeira do Caos (não muda) · **prefixo** `hex` (o atual) · **arma do rig**
  `sigil` (o nó de energia entre as mãos)
- **O que fica.** O id, o nome, a cor carmesim, a levitação segurando ↑ na queda, e os nomes e a função dos golpes
  que o jogador já conhece: Orbe do Caos, Fenda Carmesim, Anomalia do Caos, Ascensão Telecinética, Véu de Proteção,
  Onda Etérea, Fragmento Cadente, Ruptura da Realidade, e os de corpo (Toque do Caos, Gesto Reverso, Esmagamento
  Rubro, Palma de Ruptura, Mão Ascendente, Chute do Véu, Varredura Escarlate e os demais de hoje).
- **O que muda.** Motor 3.0 para 4.5; desenho, aparelho físico, efeitos, sons, os dez combos fluidos e o supremo
  refeitos; uma mecânica de verdade.
- **Conceito.** Ela não controla o caos: ela o deixa crescer. Quanto mais magia solta, mais forte e mais torta a
  magia fica, até o ponto em que pode estourar nela mesma.
- **Silhueta.** Personagem original; não copie figurino, tiara nem pose de heroína de outra obra. Ela **não pisa no
  chão**: flutua a um palmo, com os pés em ponta. Cabelo longo e solto que sobe e se espalha como debaixo d'água.
  Manto curto e assimétrico, rasgado, que desobedece a gravidade em pulsos. Mãos sempre abertas, com fios de
  energia entre os dedos. Sem capuz e sem coroa (isso é da Crown).
- **Peças físicas.**
  - Cabelo: 9 `PhysRope` com empuxo que cresce com a Entropia (em Ordem cai; em Caos fica todo para cima).
  - Manto: dois `strip` de `look.cloth` que recebem um sopro para cima a cada pulso da Entropia.
  - Cacos do palco em órbita: `OrbitSwarm` de 6 a 14 lascas (mais lascas com mais Entropia), tortas, cada uma
    girando no próprio eixo.
  - Fios entre as mãos: corda com as duas pontas presas, que estica e arrebenta no golpe.
- **Paleta.** Carmesim `#c2182f`, vinho `#4a0d1c`, rosa-quente da energia `#ff5a7a`, preto `#120a0e`. Mantenha
  `accent`, `glowRGB` e `smearRGB` atuais se já estiverem nessa família.
- **Papel.** Maga de média distância que fica mais perigosa, e mais exposta, quanto mais ataca.

**Mecânica: Entropia** (estado em `src/moves/hex.js`).

- **Entropia** (`F.hexEnt`, 0 a 100; o round começa com 0). Sobe 8 por especial lançado e 4 por golpe que acerta.
  Depois de 2 segundos sem lançar especial, desce 4 por segundo.
- **Três faixas:** Ordem (0 a 39), Desordem (40 a 79), Caos (80 a 100). Cada especial tem uma versão por faixa.
- **O caos tem de dar para ler.** Nada é sorteado. O que varia em Caos segue um ciclo fixo de três, contado pelos
  lançamentos dela (`F.hexCast % 3`), e a HUD mostra qual é o próximo.
- **Refluxo.** Com Entropia em 80 ou mais, se ela leva um golpe pesado, especial ou supremo, a magia estoura nela:
  20 de dano a mais nela, os dois são empurrados e a Entropia zera. É o preço de ficar no Caos.
- **Colapso.** O Véu de Proteção gasta a Entropia inteira: dura 18 quadros mais 0,3 por ponto gasto e reflete
  projétil enquanto dura. É o jeito seguro de sair do Caos.
- **Levitação** (como hoje): segurar ↑ na queda, até 90 quadros por pulo.
- **HUD.** `look.hudDraw`: barra em três faixas e o ícone do próximo desvio do ciclo; `look.hudLabel`: `ORDEM`,
  `DESORDEM`, `CAOS`, `REFLUXO`.

| comando | golpe | Ordem | Desordem | Caos |
|---|---|---|---|---|
| especial | **Orbe do Caos** | um orbe reto, refletível, 40 | dois orbes que abrem e fecham | três orbes de 28; o desvio segue o ciclo (alto, baixo, bumerangue) |
| → + especial | **Fenda Carmesim** | atravessa o espaço e ataca pelas costas | a fenda fica aberta 60 quadros e um segundo golpe sai dela | ela sai do lado que a direção segurada mandar |
| ↓ + especial | **Anomalia do Caos** | campo de raio 120 que atrasa o rival e explode | raio 160 | raio 210 e explode duas vezes |
| ↑ + especial | **Ascensão Telecinética** | anti-aéreo | leva lascas do chão junto (dois acertos) | termina levitando: ela pode agir lá de cima |
| ← + especial | **Véu de Proteção** | o Colapso, descrito acima | | |
| ↓ + pesado | **Peso da Realidade** | o chão sob o rival afunda; golpe baixo com quique | | |
| ← + pesado | **Espiral Carmesim** | contra-giro telecinético de perto | | |
| no ar: especial | **Onda Etérea** | onda horizontal | duas ondas | onda que volta |
| no ar: ↓ + especial | **Fragmento Cadente** | um fragmento em diagonal | três em leque | o fragmento explode no chão em coluna |
| supremo | **Ruptura da Realidade** | `CINE` refeita, ver abaixo | | |

**Dez combos fluidos.** Os nomes de hoje ficam (`Dança do Caos`, `Dança dos Fragmentos`, `Fratura do Chão`,
`Ascensão da Realidade`, `Espelho do Abismo`, `Coroa Giratória`, `Cometa Rubro`, `Queda da Fenda`, `Órbita do Caos`,
`Inversão Rubra`); a coreografia de cada um é refeita com peça própria em `src/fx/hex-combo.js`. Regra da reforma:
em todos, **o rival é movido sem ser tocado**. As mãos dela nunca encostam; quem bate são as lascas, o chão, a
fenda e o próprio espaço dobrando. `Espelho do Abismo` e `Inversão Rubra` são os dois que terminam do outro lado.

**Supremo: Ruptura da Realidade** (`CINE.hexReality`, o nome de hoje, refeita com 330 quadros). O
cenário racha como vidro a partir das mãos dela; os cacos da imagem se afastam e mostram o vazio carmesim por
trás; o rival fica preso num caco, que gira (22, 24, 26, 28); ela fecha as mãos e os cacos voltam de uma vez, com
o rival no meio da emenda (final 156, `gb`, com o agarrão de abertura de 12; integração 17/11/2026). Total 268, mais 0,3 por ponto de Entropia (até 30). Depois: Entropia
zero. Sem depender do Kairos para a rachadura (desenho próprio, com `Kairos.grade`, `chroma` e `impactFrame` por
cima).

**Movimento (perfil 4.5).** `weight: 0.7`, `lead: 'hands'` (ou o canal mais perto disso que o motor tiver),
`follow: 0.8`, `antic: 0.5`, `snap: 1.3`, `arc: 0.6`, `squash: 0.2`.
- Ela flutua: sem passada. Andar é deslizar com o corpo inclinado; os pés só encostam no pouso de um golpe.
- As mãos mandam e o corpo vai atrás.
- Parado: sobe e desce devagar; os cacos orbitam. Gestos: estala os dedos e um caco muda de lugar (`fid.hexSnap`);
  olha para a própria mão tremendo (`fid.hexTremor`, só em Caos).
- A postura muda com a faixa: `hexReady` (contida), `hexLoose` (braços abertos), `hexWild` (cabeça para trás, tudo
  flutuando).

**Arquivos.** Os que já existem são reescritos: `src/fighters/hex.js`, `src/moves/hex.js`, `src/moves/hex-plus.js`,
`src/moves/hex-combos.js`, `src/fx/hex.js`, `src/audio/sfx-hex.js`, `tools/scenarios-hex.mjs`. Novos:
`src/fighters/draw-hex-rig.js`, `src/fighters/draw-hex.js`, `src/fighters/draw-hex-motion.js`,
`src/moves/hex-special.js`, `src/fx/hex-combo.js`, `src/fx/hex-cine.js`, `tests/hex.test.mjs`.

**Antes de tocar em qualquer coisa.** Os arquivos da `hex` **não estão no git** (nunca foram commitados): não há
como voltar atrás por lá. O primeiro passo do agente é copiar os sete arquivos atuais e os seis testes
`tests/hex-*.test.mjs` para `out/ocean/hex/antes/`, tirar as capturas do estado atual e gravar a taxa de vitória
dela no `equilibrio`.

**Testes antigos.** `tests/hex-*.test.mjs` (seis arquivos) descrevem o kit de hoje. Cada um é reescrito para o kit
novo ou aposentado, e o relatório diz qual foi o destino de cada um. `tests/rune-contact.test.mjs` usa a `hex` e os
nomes `hexFinish` e `hexShatter`: **mantenha esses dois nomes** de evento e de efeito, e esse teste tem de continuar
passando sem ser editado.

**Cuidados.** A Crown é a outra feiticeira: capuz, capa roxa, Contenção. A `hex` é carmesim, cabeça descoberta e sem
contenção nenhuma. A Fenda não é portal que fica no palco para os dois usarem (isso é do Mestre dos Portais): é
dela e some. A Anomalia atrasa o rival como hoje; não mexa em tempo além disso (o resto é do Mestre das Horas e do
Senhor do Sono). Meta de equilíbrio: entre 35% e 65%, e a diferença para a taxa de antes fica registrada.
