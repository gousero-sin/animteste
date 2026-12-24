# Ficha — Telhados da Cidade Proibida (`telhados`, 瓦)

Fase F5 do update de cenários (`docs/cenarios-update/plano.md` §6), no Bastidor (`defineStage2` + `definePalco`).
Áudio gravado vem depois (`tools/audio/fichas/telhados.json`); até lá, `SONGS.telhados` sintetizada e efeitos próprios.

## Identidade

Luta de wuxia em cima da cumeeira de um salão imperial ao entardecer. Os lutadores pisam a crista do telhado; na
frente deles a água de telhas amarelas vitrificadas desce para a câmera, atrás deles o chão some e aparece o mar de
telhados dourados da Cidade Proibida, os pátios de mármore lá embaixo, o morro com os pavilhões e as Montanhas do
Oeste. O sol baixo fica bem atrás da luta: os bonecos pretos se recortam contra o céu claro do horizonte.

**O entardecer anda com a luta** (Relógio do Crepúsculo, só vista): no começo é hora dourada; a cada round o sol
desce, o céu avermelha e as lanternas dos salões acendem. Trocar de round é ver o dia acabar.

## Paleta

| uso | cor |
|---|---|
| céu alto | `[58,52,104]` (dourado) → `[28,26,62]` (crepúsculo) |
| céu do meio | `[196,104,112]` → `[132,58,86]` |
| horizonte | `[255,214,150]` → `[222,98,60]` |
| sol | disco `[255,236,190]`, halo `[255,170,90]` |
| telha vitrificada | base `[226,164,40]`, brilho `[252,214,96]`, sombra `[150,92,24]`, fundo `[98,58,20]` |
| paredes e colunas | `[168,46,36]`, sombra `[110,30,26]` |
| vigas pintadas | verde-azulado `[44,110,112]`, verde `[62,140,92]`, ouro `[230,190,90]` |
| mármore | `[236,226,210]` |
| tinta (contorno) | `#2a1610` |
| `ink` do cenário | `[150,96,48]` (pedras do Kairos em barro dourado) |

## Camadas (folhas do Biombo; as que mudam com o entardecer têm duas versões coladas por `alpha`)

| p | chave | conteúdo |
|---|---|---|
| 0.02 | (folhas avulsas) | nuvens compridas de pôr do sol, iluminadas por baixo, correndo devagar |
| 0.05 | `serra` / `serra-tarde` | Montanhas do Oeste em violeta, a versão do crepúsculo mais fria e escura |
| 0.12 | `cidade` / `cidade-tarde` | mar de telhados dourados até o horizonte, morro de Jingshan com os cinco pavilhões, o Dagoba Branco à esquerda |
| 0.24 | `patios` | portões e salões mais baixos, muros vermelhos com chapéu de telha, terraços de mármore com balaústres, pátios em faixas claras |
| 0.45 | `salao` | o salão vizinho de beiral duplo, grande e perto: cumeeira com chiwen, procissão de **bichos de cumeeira** na aresta, vigas pintadas, colunas vermelhas, lanternas sob o beiral |
| 0.45 | `salao-luz` | as mesmas lanternas e janelas acesas (alpha = entardecer) |
| 1 | `telhado` | a cumeeira onde se luta (face com relevo de nuvens), e a água de telhas-canal descendo para a câmera em perspectiva |

Por cima das folhas: sol que desce, nuvens, andorinhas em bando, bandeiras do salão vizinho ao vento.

## Elementos vivos (só apresentação)

- **Gongo de bronze** no pórtico de madeira sobre a cumeeira (zona `gongo`, x ≈ −580). Golpe que acerta perto dele,
  corpo arremessado que passa por ele ou KO ali **tocam o gongo**: o disco balança nas cordas, treme com brilho,
  solta anéis de som dourados, poeira cai da trave, as andorinhas levantam voo e o som (`telGongo`) ecoa.
- **Bandeiras imperiais** (amarelas, borda vermelha dentada, dragão) num mastro sobre a cumeeira (zona `mastro`) e no
  salão vizinho: tecido em onda que corre com o vento; golpe forte e gongo dão rajada.
- **Telhas que soltam**: queda forte no chão levanta lascas de telha dourada que escorregam pela água do telhado; na
  zona `telhasSoltas` há telhas rachadas e faltando.
- **Andorinhas** circulando ao longe; o gongo e o KO espantam o bando.
- **Poeira dourada** no ar contra o sol.
- **Chiwen** (dragão-peixe) nas duas pontas da cumeeira, onde ficam as paredes da arena.

## Momentos

- **Golpe forte**: rajada nas bandeiras, poeira dourada, telha que pula se foi no chão.
- **Quique na parede**: o chiwen daquele lado solta poeira e lascas.
- **Supremo** (`superFlash`): o céu escurece um instante e o sol estoura em luz (halo grande), bandeiras esticam.
- **KO / final do supremo**: o gongo toca sozinho no tom mais grave (onde quer que seja o golpe), o bando inteiro
  levanta, explosão de telhas vitrificadas (peças 3D do Kairos quando houver), luz dourada.

## Props (`src/palco/telhados.js`)

| kind | nome | mat | use | por quê |
|---|---|---|---|---|
| `telTile` | Telha Vidrada | ceramic | throw | pilha de telhas amarelas: arremesso que estilhaça |
| `telMast` | Mastro de Bandeira | wood | swing | mastro com a bandeira enrolada: alcance longo |
| `telShield` | Escudo de Bronze | metal (Magnus) | shield | escudo redondo de bronze com cara de leão |

## Zonas (declaradas; comportamento fica para a F4/F6)

| kind | nome | x | o que deve fazer |
|---|---|---|---|
| `fixture` | `gongo` | −660 … −500 | golpe forte (big ≥ 1) com impacto ali ou corpo em `juggle`/`hitstun` com \|vx\| > 500 cruzando a faixa toca o gongo: onda de raio 260 que empurra quem está solto no chão (8×4, sem dano); recarga de 240 quadros |
| `hazard` | `telhasSoltas` | 200 … 420 | telhas soltas: pouso, freada ou queda ali escorrega `slide` u/s por 20 quadros para o lado em que vinha; caído escorrega o dobro |
| `fixture` | `mastro` | 500 … 560 | golpe forte (big ≥ 2) com impacto no mastro o quebra: a bandeira cai e nasce um `telMast` no chão (teto de 2 props); volta no round seguinte |

## Paredes

`walls: { mat: 'plain' }` por enquanto. **Material desejado: `tile`** — o fim da cumeeira: chiwen e empena de telhas
vitrificadas sobre parede vermelha (o chiwen já é desenhado pelo cenário por cima da placa).

## Áudio

Ficha em `tools/audio/fichas/telhados.json` (tema 140 bpm em ré maior, vento nos telhados, gongo distante, telha
escorregando). Sem bloco `audio` nesta fase. Efeitos sintetizados próprios: `telGongo`, `telTelha`, `telRevoada`,
`telBandeira`.
