# Ficha — Fundição a Vapor (`fundicao`, 鑄)

Fase F5 do update de cenários. Nasce no Bastidor: vista em `src/stages/fundicao*.js` (`defineStage2`), simulação em
`src/palco/fundicao.js` (`definePalco`). Áudio gravado ainda não existe (ficha em `tools/audio/fichas/fundicao.json`); até lá a
música é sintetizada (`SONGS.fundicao`) e os sons do cenário são sintetizados (`SFX.fnd*`).

## Identidade

Turno da noite numa fundição vitoriana: galpão alto de ferro e vidro como uma catedral, janelas em arco com luz fria da lua,
treliças no teto. Ao fundo, o **alto-forno** derrama ferro líquido por uma bica numa canaleta que corta o galpão; um volante e
três engrenagens giram na parede; caldeiras com manômetros e válvulas soltam vapor; uma passarela com corrimão atravessa a
meia altura. No plano da luta, o trilho da ponte rolante passa lá em cima e dele pendem **correntes com ganchos** que balançam
com os golpes, e um **cadinho** suspenso balança devagar com o metal em brasa. O chão é chapa de ferro rebitada com duas
grades de respiro que soltam jatos de vapor.

Leitura da luta: teto escuro (ferro e fuligem), faixa da luta tomada por vapor claro e quente (iluminado pelo forno), chão médio
com brilho alaranjado. Nada escuro atrás dos bonecos pretos.

## Paleta

| uso | cor |
|---|---|
| teto, fuligem | `[22, 20, 26]` |
| ferro | `[58, 56, 64]`, rebite `[120, 116, 120]` |
| ferrugem | `[134, 70, 44]` |
| latão | `[200, 150, 70]` |
| janela (lua) | `[150, 176, 206]` |
| vapor iluminado | `[226, 206, 184]` |
| forno | `[255, 138, 48]`, metal líquido `[255, 214, 120]` |

## Camadas (de longe para perto)

| p | chave | o que é | detalhe |
|---|---|---|---|
| 0.04 | `galpao` | parede do fundo: pilastras de tijolo, três janelões em arco, treliças | `live`: feixes de luz da lua respirando |
| 0.10 | `maquinas` | suporte das engrenagens, correias, caldeiras com manômetros | `live`: volante e três engrenagens girando (folhas giradas), vapor das válvulas |
| 0.20 | `forno` / `forno-luz` | alto-forno, chaminé, bica, canaleta | a luz (boca, bica, canaleta, fio quente) pulsa por `alpha`; `live`: jorro de metal líquido, faíscas e o brilho do forno |
| 0.34 | `passarela` / `passarela-luz` | passarela de grade, escada, canos, volantes de válvula | o fio quente da passarela pulsa junto do forno |
| 0.50 | `colunas` | duas colunas de ferro rebitadas, mãos-francesas, lâmpadas de gaiola | `live`: halos das lâmpadas e vapor rasteiro do fundo |
| 0.78 | `cadinho` (vivo) | cadinho suspenso balançando | desenhado no `floor` com a física da corrente |
| 1.0 | `piso` | chapa rebitada, canaleta de grade, as duas grades de respiro, manchas de óleo | |

Vivos no plano da luta (`floor`): **quatro correntes** (corda física de 7 nós, presas ao trilho em −560, −150, 280 e 690,
com gancho na ponta), o cadinho, as grades de respiro com jato de vapor (no ciclo da zona `vapor`), faíscas que quicam no
chão, brilho quente do forno no piso.

Na frente (`front`): cano grosso de primeiro plano no alto com válvula que chia, vapor que passa na frente e abre em volta
dos lutadores, fagulhas subindo, moldura escura e o calor que sobe do chão.

## Elementos que reagem à luta (só apresentação)

- **Golpe**: correntes perto do impacto levam empurrão; golpe forte solta uma chuva de faíscas do trilho acima do impacto e
  um tranco nas engrenagens (o volante engasga e volta).
- **Quique na parede**: faíscas e vapor do cano daquela parede; a corrente mais perto chicoteia.
- **Queda no chão**: fuligem levanta, a grade de respiro perto solta um sopro.
- **Corpo passando**: as correntes são empurradas pelas juntas dos lutadores (cabeça, mãos, pés).

## Momentos

- **KO**: **apito da fábrica**, todas as válvulas e as duas grades soltam vapor de uma vez (o vapor varre o chão), o cadinho
  tomba e derrama uma cascata de metal com fonte de faíscas, as correntes chicoteiam para fora e o forno estoura de luz.
- **Supremo** (`superFlash`): o forno vai ao máximo (luz inteira, brilho laranja no galpão), as engrenagens disparam e chove
  faísca do teto. No golpe final (`cineFinal`): todas as válvulas sopram, as correntes chicoteiam e o cadinho dá um tranco.

## Props (`src/palco/fundicao.js`)

| kind | nome | mat | use | por quê |
|---|---|---|---|---|
| `fndCorrente` | Corrente com Gancho | metal | swing | pedaço da corrente da ponte rolante: golpe longo que prende |
| `fndTampa` | Tampa de Fornalha | metal | shield | disco de ferro fundido com alça: escudo pesado |
| `fndBarril` | Barril de Óleo | wood (cintas de ferro, `metal: true`) | trap | deixado no chão, pega fogo e explode ao ser acertado |

## Zonas (só dados; comportamento numa fase seguinte)

| kind | nome | x0…x1 | dados | comportamento esperado |
|---|---|---|---|---|
| `hazard` | `vapor` | −470…−370 | `period: 420, offset: 120, warn: 50, on: 36, dmg: 6, lift: 520` | grade de respiro: a cada `period` quadros (a partir de `offset`), chia por `warn` quadros (aviso) e solta o jato por `on` quadros. Quem estiver de pé ou caído dentro da faixa durante o jato leva `dmg` fixo (piso de 1 de vida, nunca nocauteia) e é erguido com `vy = −lift` (sai do chão, como um pulo curto). No ar, em supremo, agarrado ou em cinemática, passa ileso. A vista já anima o jato nesse ciclo, lendo `M.frame`. |
| `hazard` | `vapor` | 330…430 | `period: 420, offset: 330, warn: 50, on: 36, dmg: 6, lift: 520` | idem, defasado (os dois nunca sopram juntos) |
| `fixture` | `cadinho` | 600…760 | `hits: 2` | cadinho suspenso: dois golpes fortes ou um prop arremessado na faixa (altura acima de −300) fazem o cadinho tombar e derramar metal na faixa por 3 s (vira `hazard` temporário, dano 10). A vista já faz o tombo no KO. |

## Parede

`walls: { mat: 'plain', ... }` por ora. **Material desejado: `metal`** — chapas de ferro rebitadas com reforço em U, ferrugem
escorrendo e um cano de vapor subindo; amassa e solta faísca.

## Custo

Estático em folhas do Biombo; as engrenagens são quatro folhas giradas; luz do forno = folhas acesas coladas por `alpha`;
vapor = folhas de nuvem repetidas (teto de bolhas vivas); correntes = 4 cordas de 7 nós; faíscas com teto de 90.
Alvo: custo do cenário igual ou abaixo do Beco com GPU (Metal).

Medido (11/12/2026, Chromium + ANGLE Metal, Apple M1 Pro, 1920x1080, IA × IA, blocos alternados, 840 quadros por cenário,
render + `getImageData`): média 8,47 ms (templo 8,14; beco 8,96; conves 8,24) = +0,34 ms sobre o templo, abaixo do Beco
(+0,82). Segunda rodada, máquina mais carregada: +1,49 ms (beco +2,91, conves +1,22). Ganchos na CPU: 0,17 a 0,20 ms. Folhas:
120 MB (camadas 115 + engrenagens, cano e vapor 5), contra 94 MB do Convés; orçamento do Biombo 180 MB. As folhas acesas
(forno-luz, passarela-luz) pintam a 0,55 e 0,4 da resolução, recortadas ao que têm de luz; o piso foi recortado à altura visível.
As correntes ficaram com 9 nós (não 7) e as faíscas com teto de 110.
