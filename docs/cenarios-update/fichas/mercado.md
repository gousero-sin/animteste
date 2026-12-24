# Ficha — Mercado Noturno (`mercado`, 市)

Fase F5 do update de cenários (`docs/cenarios-update/plano.md` §6). Primeiro cenário nascido no Bastidor
(`defineStage2` + `definePalco`). Áudio gravado vem depois (`tools/audio/fichas/mercado.json`); até lá, música
sintetizada própria (`SONGS.mercado`) e efeitos sintetizados.

## Identidade

Rua de feira chinesa (夜市) numa noite de festa. O céu é anil e só ocupa o alto da tela; tudo o que fica atrás dos
lutadores está aceso por lanternas vermelhas, fogareiros e o vapor das barracas, que vira uma névoa âmbar clara —
os bonecos pretos se leem sempre contra luz quente. Ruído visual organizado: toldos listrados, placas verticais com
ideogramas, patos laqueados pendurados, cestos de vapor empilhados, caixotes de laranja.

Uma frase: *a luta atravessa a feira e a feira reage* — as lanternas balançam a cada baque, o vapor se abre nos
corpos, o fogareiro cospe fogo, e o nocaute estoura a fieira de bombinhas.

## Paleta

| uso | cor |
|---|---|
| céu alto (anil) | `[18,16,40]` → `[52,34,72]` |
| céu baixo, luz da feira | `[150,78,82]` → `[226,150,108]` → `[246,204,156]` |
| lanterna (papel) | `[214,46,38]`, brilho `[255,120,70]`, miolo `[255,214,140]` |
| toldos | vermelho `[190,52,44]` / creme `[236,226,204]`, verde-água `[46,120,124]`, açafrão `[232,178,64]` |
| madeira | `[120,72,48]`, sombra `[74,44,34]` |
| rua de pedra azul molhada | `[150,130,128]` na linha da luta → `[52,42,52]` perto da câmera |
| tinta (contorno) | `#1a1418` |
| `ink` do cenário (pedras do Kairos) | `[104,74,62]` |

## Camadas (de longe para perto; folhas do Biombo, nada com `time` dentro)

| p | chave | conteúdo | opções |
|---|---|---|---|
| 0.03 | `longe` | silhueta da cidade: torre do tambor, pagode de sete andares, telhados violeta com o clarão da feira por baixo; lua crescente pequena | `soft 1`, névoa violeta |
| 0.14 | `telhados` | telhados de beiral curvo em fileiras, caixas d'água, janelinhas acesas, fios com lanterninhas | `soft 0.7`, névoa quente |
| 0.30 | `sobrados` | sobrados de madeira de dois andares com sacadas, placas verticais (面 茶 药 酒 當), venezianas com luz, roupa no varal | `soft 0.35` |
| 0.42 | `varais` | varais de lanternas cruzando a rua lá no fundo (pequenas) | `soft 0.2` |
| 0.58 | `barracas` | fileira de barracas atrás da luta: pastéis no vapor (cestos de bambu), assados (patos pendurados, placa 燒臘), frutas (caixotes de laranja e lichia), chá (bules, bandeira 茶), macarrão (wok sobre fogo), máscaras de ópera e cata-ventos; multidão clara em contraluz atrás | `soft 0.1` |
| 1 | `rua` | pedras azuis em perspectiva, sarjeta, reflexo quente da feira já pintado, cascas e papéis | — |

O que se move, por cima das folhas: fogos de artifício no céu (p 0.03), brilho das lanterninhas dos varais (p 0.14 e
0.42, respirando), fogo dos fogareiros e plumas de vapor das barracas (p 0.58), véu anil no alto e vinheta.

## Elementos vivos (só apresentação)

- **Varal de lanternas** no plano da luta (cabo de parede a parede em y −560, 7 lanternas de papel). Cada uma é um
  pêndulo amortecido; baque perto empurra conforme a força (golpe leve, forte, quique, KO), a brisa mexe sempre. A luz
  de cada lanterna vai junto: halo, cone no ar, poça de luz e **reflexo na pedra molhada** que segue o balanço.
- **Vapor** das barracas: plumas sobem atrás e passam rente ao chão na frente; os lutadores abrem a névoa (como o Beco).
  Golpe forte sopra o vapor para longe.
- **Fogareiro** (zona `fogareiro`): wok sobre brasa à esquerda; acende labareda quando alguém cai ou apanha ali.
- **Poça de óleo** (zona `oleo`): brilho iridescente no chão, ondula quando pisam.
- **Fieira de bombinhas** pendurada no toldo da direita: estoura em cadeia no KO e no fim do supremo (clarões, fumaça,
  papel vermelho chovendo).
- **Papel vermelho e confete** no ar depois das bombinhas; folhas de papel no chão levantam com os passos rápidos.
- **Fogos de artifício** no céu de tempos em tempos; uma salva no supremo e outra no KO.

## Momentos

- **Golpe forte**: lanternas perto balançam com força e piscam mais claras; luz do Kairos na lanterna mais próxima;
  vapor se abre num sopro.
- **Quique na parede**: tremor no toldo daquele lado, lanterna da ponta gira, poeira.
- **Supremo** (`superFlash`): a feira prende a respiração — lanternas apagam a meia luz por um instante e voltam
  acesas demais; salva de fogos no céu.
- **KO / final do supremo** (`cineFinal`): a fieira de bombinhas estoura em cadeia, a lanterna mais perto do golpe
  arrebenta a corda e cai rolando, salva grande de fogos, chuva de papel vermelho; cor do Kairos `gold`.

## Props (`src/palco/mercado.js`, catálogo próprio)

| kind | nome | mat | use | por quê |
|---|---|---|---|---|
| `mktCrate` | Caixote de Laranjas | wood | throw | leve, quebra em ripas e laranjas |
| `mktPole` | Vara de Bambu | wood | swing | vara de toldo/carregador: alcance longo, 3 usos |
| `mktWok` | Tampa de Wok | metal (Magnus) | shield | tampa de ferro segura uma defesa forte |

## Zonas (declaradas; comportamento fica para a F4/F6)

| kind | nome | x | o que deve fazer |
|---|---|---|---|
| `fixture` | `fogareiro` | −760 … −600 | corpo que cai ou quica ali (knockdown, groundBounce) queima: 6 de dano fixo com aviso, nunca nocauteia; recarga de 300 quadros |
| `hazard` | `oleo` | 380 … 600 | quem está solto no chão desliza `slide` u/s na direção em que se movia (como o Balanço); caído desliza o dobro |
| `fixture` | `varal` | −900 … 900 (y −560) | lançamento que passa acima de y −430 arrebenta a lanterna mais perto: ela cai e queima 2 s no chão (4 de dano a quem pisar) |
| `fixture` | `barraca` | 760 … 900 | quique forte na parede direita derruba a vara do toldo: nasce um `mktPole` no chão (respeitando o teto de 2 props) |

## Paredes

`walls: { mat: 'plain' }` por enquanto. **Material desejado: `brick`** — parede de tijolo cinza-azulado (青砖) de
sobrado, com a lanterna da ponta presa nela (a parede que, no futuro, quebra para a rua de trás).

## Áudio

Ficha de áudio já existe em `tools/audio/fichas/mercado.json` (tema 136 bpm em sol maior, ambiência de feira, fogos,
panela). Sem bloco `audio` nesta fase. Efeitos sintetizados próprios: `mktBombinhas`, `mktFogos`, `mktChiado`,
`mktLanterna`.
