# Ficha — Bambuzal sob Chuva (`bambuzal`, 竹)

Fase F5 do update de cenários. Nasce no Bastidor: vista em `src/stages/bambuzal*.js` (`defineStage2`), simulação em
`src/palco/bambuzal.js` (`definePalco`). Áudio gravado ainda não existe (ficha de áudio em `tools/audio/fichas/bambuzal.json`);
até lá a música é sintetizada (`SONGS.bambuzal`) e os sons do cenário são sintetizados (`SFX.bmb*`).

## Identidade

Duelo wuxia num bambuzal fechado, fim de tarde, aguaceiro de verão. Tudo é vertical: colmos altos em seis profundidades,
cada fileira mais clara e mais apagada pela névoa, de modo que o bosque some no branco atrás dos lutadores. A única cor quente
é a chama de uma lanterna de pedra e a luz de uma cabana de palha ao longe. Relâmpago distante: o céu acende e o bosque do
fundo vira silhueta escura por um instante. O chão é uma trilha de pedras chatas e terra molhada, com poças que refletem
os lutadores e um **shishi-odoshi** (bica de bambu que enche, tomba e bate na pedra: o metrônomo do cenário).

Leitura da luta: o alto da tela é escuro (copas e céu de chumbo); a faixa onde os lutadores ficam é a névoa clara; o chão é
médio. Nada escuro atrás dos bonecos pretos.

## Paleta

| uso | cor |
|---|---|
| céu alto (chumbo esverdeado) | `[38, 52, 54]` |
| névoa da faixa da luta | `[200, 210, 200]` |
| colmo do fundo (apagado) | `[150, 172, 160]` |
| colmo do meio | `[96, 124, 104]` |
| colmo de perto | `[50, 78, 56]`, luz `[164, 184, 104]`, nó `[30, 46, 34]` |
| corte fresco | `[214, 226, 160]` |
| chama | `[255, 196, 120]` |
| pedra molhada | `[98, 104, 100]`, brilho `[214, 222, 218]` |

## Camadas (de longe para perto)

| p | chave | o que é | detalhe |
|---|---|---|---|
| 0.03 | `montes` | serras em névoa, quase brancas | `live`: relâmpago (raio e clarão atrás de tudo) |
| 0.07 | `longe` / `longe-sombra` | fileira de colmos finos e pálidos | a sombra é a mesma fileira em tinta escura, colada com `alpha = clarão` (silhueta no relâmpago) |
| 0.14 | `longe2` / `longe2-sombra` | segunda fileira | idem; `live`: faixa de névoa que corre |
| 0.24 | `meio` | fileira com folhagem e a cabana de palha com lanterna | `live`: luz da cabana que respira, névoa |
| 0.40 | `perto` | colmos escuros nítidos, folhas em leque, samambaias | |
| 0.58 | `perto2` | quatro colmos grossos fora de foco | `live`: chuva de fundo (folha de traços repetida) |
| 0.86 | `lanterna` | lanterna de pedra (tōrō) com musgo | `live`: chama tremendo, halo na chuva |
| 1.0 | `chao` | trilha de pedras chatas, terra, musgo e capim | |

Vivos no plano da luta (`floor`, atrás dos lutadores): **colmos que balançam** (12, em p 0.8 e 1.0, cada um em três gomos
de folha do Biombo girados por duas molas: base e ponta, com chicote), poças com onda 1D, anéis de chuva e reflexo dos
lutadores, respingos de chuva no chão, shishi-odoshi, pedaços de colmo cortado caindo.

Na frente (`front`): dois colmos de primeiro plano nas bordas (escuros, grandes), folhas caindo, véu de chuva em três
profundidades (folhas de traços pintadas uma vez e repetidas em tela), névoa rasteira que abre em volta dos lutadores,
moldura escura.

## Elementos que reagem à luta (só apresentação)

- **Golpe**: os colmos perto do impacto levam um empurrão proporcional ao tamanho do golpe; a ponta chicoteia com atraso
  e solta folhas. Bloqueio e aparo balançam pouco.
- **Golpe forte** (`big ≥ 2`, quebra de guarda): **corta** o colmo em pé mais perto (até 260 de distância) na altura do
  impacto: a parte de cima cai girando, bate no chão, molha a poça e some na névoa; fica o toco com o corte em diagonal
  verde-claro. Teto de 5 colmos cortados por partida (a partida recomeça com o bosque inteiro).
- **Quique na parede**: o colmo de primeiro plano daquele lado sacode e despeja folhas e água.
- **Queda no chão**: onda na poça, respingo, folhas do chão levantam.
- **Passos**: cada pé que toca o chão numa poça faz anel e onda.
- **Shishi-odoshi**: um baque perto faz a bica tombar antes da hora.

## Momentos

- **KO**: relâmpago perto (clarão inteiro, raio grande, trovão alto), corte de até três colmos em leque a partir do ponto do
  nocaute, todos os colmos empurrados para fora, chuva de folhas. A câmera lenta do KO deixa a chuva quase parada.
- **Supremo** (`superFlash`): a chuva congela em fios de prata (véu mais claro e lento), a névoa recua e os colmos se curvam
  para longe do lutador. No golpe final (`cineFinal`): onda que dobra o bosque inteiro e corta o colmo mais perto.

## Props (`src/palco/bambuzal.js`)

| kind | nome | mat | use | por quê |
|---|---|---|---|---|
| `bmbColmo` | Colmo Cortado | wood | swing | o bastão do bambuzal (o colmo que um golpe cortou) |
| `bmbPedra` | Pedra de Rio | stone | throw | seixo liso do riacho, pesado na mão |
| `bmbChapeu` | Chapéu de Ferro | metal | shield | chapéu cônico de ferro de monge andarilho: escudo (e o metálico do Magnus) |

## Zonas (só dados; comportamento numa fase seguinte)

| kind | nome | x0…x1 | dados | comportamento esperado |
|---|---|---|---|---|
| `water` | `poca` | −724…−516 | `slip: 0.5` | poça escorregadia: dash, freada e recuo dentro dela deslizam mais (atrito × `slip`); quem cai nela não perde nada a mais. A vista já desenha a poça nessa faixa. |
| `water` | `poca` | 166…354 | `slip: 0.5` | idem |
| `fixture` | `colmo` | −440…−356 | `drop: 'bmbColmo'` | colmo cortável: golpe forte (`tier ≥ 2`) dentro da faixa corta o colmo e larga um **Colmo Cortado** no chão (respeitando o teto de 2 props). Quando ligar, a vista deve cortar pelo evento da simulação, não pelo `hit`. |
| `fixture` | `colmo` | 548…632 | `drop: 'bmbColmo'` | idem |

## Parede

`walls: { mat: 'plain', ... }` por ora. **Material desejado: `bamboo`** — paliçada de colmos amarrados com corda, com nós,
musgo na base e água escorrendo; racha em lascas verdes.

## Custo

Tudo que é estático é folha do Biombo; chuva = 3 folhas de traços repetidas (nenhum traço por gota); colmos = 36 colagens de
folha girada; poças = 4 elipses com recorte. Alvo: custo do cenário igual ou abaixo do Beco com GPU (Metal).

Medido (11/12/2026, Chromium + ANGLE Metal, Apple M1 Pro, 1920x1080, IA × IA, blocos alternados, 840 quadros por cenário,
render + `getImageData`): média 9,06 ms (templo 8,14; beco 8,96; conves 8,24) = +0,92 ms sobre o templo, igual ao Beco
(+0,82). Numa segunda rodada com a máquina mais carregada: +1,89 ms (beco +2,91, lava +1,62). Ganchos do cenário (step, floor,
front) na CPU: 0,25 ms. Folhas: 133 MB (camadas 118 + gomos e névoa 15), contra 94 MB do Convés; o orçamento do Biombo é 180 MB.
As silhuetas do relâmpago pintam a 0,4 da resolução; o chão foi recortado à altura que a câmera mostra.
