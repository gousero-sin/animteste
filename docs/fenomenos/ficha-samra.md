# Samra, a Senhora das Dunas

[Fenômenos](plano.md) · `samra` · `smr` / `SMR_` · SAMRA · 沙 · casa Necrópole (`necropole`) · `grappler`.

Samra guiava caravanas por um deserto que mudava de lugar toda noite. Aprendeu a ouvir a duna antes de ela cair. Hoje a
areia a segue, e ela ainda pede licença antes de pisar.

| Vida | Peso | Escala | Andar frente / trás | Corrida | Impulso vertical | Saltos | Gravidade |
|---:|---:|---:|---:|---:|---:|---:|---:|
| 1020 | 1,08 | 1,05 | 220 / 185 | 500 | 1270 | 2 | 3500 |

## Visual e som

- **Silhueta:** ombros largos, turbante alto com véu longo de viagem que o vento carrega para trás, manto pesado de um lado só, braços
  fortes com braceletes largos e um **odre de areia** nas costas que esvazia e enche de verdade. Figura própria, sem
  símbolo religioso nem traje de um povo específico.
- **Paleta:** terracota `#A6492A`, areia `#E2BC7D`, turquesa gasto `#3D8C87`, noite `#1A1420`, ouro velho `#C99A3B`.
- **Areia na vista:** grãos em autômato celular de queda (cada grão cai, ou escorrega para a diagonal livre) numa grade pequena ligada à altura
  da simulação; escorrimento na barra do manto e nas mãos. A frente da duna cobre no máximo até a canela dos lutadores.
- **Som:** areia correndo (ruído granulado), o canto grave da duna antes da avalanche, couro do odre.

## Mecânica — a Duna

1. **O chão de areia:** 80 colunas de 25 u com altura em `Float64Array`. Massa total fixa de 240 medidas por round, dividida
   entre o odre e o chão, conservada em todo quadro (teste com soma exata, em inteiros). Começa com 240 no odre.
2. **Amontoar:** golpes marcados `smrPour` despejam de 9 a 32 medidas num ponto. Uma medida é 3 u de altura numa coluna.
   Altura máxima de 96 u.
3. **Talude:** se a diferença entre colunas vizinhas passa de 5 medidas, a areia **desmorona** para o lado mais baixo até ficar em 3
   (histerese: sobe firme, cai de uma vez). Empate entre os dois lados reparte igual; medida ímpar fica parada. É o modelo clássico da pilha de areia:
   um punhado a mais pode não fazer nada ou derrubar a duna inteira.
4. **Avalanche:** quando um desmoronamento em cadeia move 24 medidas ou mais, vira onda: anda no sentido da queda e
   acerta uma vez o rival no chão. Dano `28 + 0,9 por medida` (teto 100), baixo, bloqueável. Antes dela a duna canta e treme por 16 quadros. Samra é empurrada
   50 u, sem dano, se estiver na frente: o risco é perder a posição.
5. **Andar na areia:** rival em coluna com 10 medidas ou mais anda a 86%; com 20 ou mais, a 74%, e o dash encurta 25%. Samra
   anda normal. A duna não é parede e não muda o chão da física (`y = 0`).
6. **Rampa:** `SU` e o pulo de Samra saem até 18% mais fortes conforme a altura sob os pés dela.
7. **O rival responde:** golpe pesado ou pouso sobre a duna empurra 14 medidas para o lado oposto a ele, o que pode provocar a avalanche **contra Samra**
   (sem dano, mas com o empurrão e a duna perdida). Pular passa por cima. Projétil rasteiro que cruza coluna com 20
   medidas ou mais some e derruba 8.
8. **Recolher** (`SB`): aspira até 60 medidas num raio de 160 u de volta ao odre. Com o odre vazio, os golpes `smrPour` saem sem areia.
9. No espelho cada uma tem sua areia, de cor e grão diferentes; as alturas são contadas em separado.

## Especiais

| Cmd | Nome | Função |
|---|---|---|
| `SN` | Punhado do Deserto | Jorro curto que amontoa a 120 u. |
| `SF` | Empurrar a Duna | Ombro que leva a areia à frente dela e pode desmoroná-la. |
| `SD` | Pisar a Crista | Bate o pé: 28 medidas a mais e a queda certa se o talude estiver no limite. |
| `SU` | Coluna de Pó | Redemoinho antiaéreo; mais alto sobre a duna. |
| `SB` | Encher o Odre | Recua e recolhe areia. |
| `HD` | Areia Movediça | Agarrão baixo de perto; sobre 14 medidas, enterra até o joelho e lança. |
| `HB` | Véu de Areia | Gira o véu, empurra e apaga projétil leve. |
| `JS` | Chuva de Areia | Despeja 24 medidas em faixa larga sob ela. |
| `JSD` | Queda da Pedra | Mergulho pesado; espalha a duna para os dois lados. |
| `X` | O Deserto Muda de Lugar | Cinemática. Total ≥ 272. |

**Supremo.** O horizonte sobe: dunas enormes em camadas com grãos correndo na crista. Samra abaixa a mão e a parede de areia
inteira desaba em quatro ondas. Fica o silêncio, o vento, e o rival enterrado até o peito antes do último golpe.

## IA

Amontoar entre os dois; `SD` quando o talude está a uma pancada da queda e o rival está do lado certo; `SB` com menos de 30 no
odre e espaço; `HD` de perto. Assinatura: avalanche que acerta com 40 medidas ou mais.

## Casos de teste próprios

Massa exata em inteiros numa partida inteira, talude 5/6, reparte do empate, simetria do desmoronamento, cadeia de 23/24, avalanche na
parede, avalanche contra Samra, odre vazio, projétil rasteiro, dois campos no espelho, replay clonado no meio da avalanche.

## Os 49 golpes

Alvo de início / ativo / recuperação e dano. Areia: `+n` sai do odre para o chão; `−n` volta para o odre.

| Id | Nome | s / a / r | Dano | Areia | Leitura |
|---|---|---|---|---|---|
| L1 | Palma da Caravana | 6/3/12 | 34 | | palma da frente aberta, o ombro atrás |
| L2 | Costas da Mão | 6/3/14 | 34 | | o bracelete de trás vem de fora para dentro |
| H | Fardo no Ombro | 14/4/20 | 80 | +12 | ergue as duas mãos como quem descarrega um fardo e desce |
| HF | Ombro de Camelo | 14/5/20 | 78 | | o ombro do manto e o peso todo |
| HU | Mastro da Tenda | 11/5/21 | 62 | | as duas mãos sobem juntas: lança |
| K | Pisada da Marcha | 8/4/14 | 52 | | sola inteira no peito |
| KD | Rasteira na Areia | 9/5/17 | 50 | | varre rente ao chão: derruba |
| LF | Passo de Guia | 7/3/13 | 36 | | passo longo e palma |
| LU | Palma ao Sol | 6/4/15 | 34 | | a palma sobe para fazer sombra |
| LD | Palma Rasa | 6/3/14 | 32 | | agachada, a mão raspa o chão |
| LB | Véu no Rosto | 6/4/15 | 32 | | o véu chicoteia e puxa |
| KF | Passo Comprido | 9/5/16 | 54 | | pisão que avança |
| KU | Joelho que Sobe a Duna | 9/5/22 | 54 | | joelhada que lança |
| KB | Coice do Dromedário | 10/5/17 | 56 | | de costas, o calcanhar para trás |
| JL | Tapa de Vento Quente | 5/4/11 | 34 | | palma no ar |
| JK | Joelho de Dromedário | 6/5/12 | 46 | | os dois joelhos |
| JH | Martelo do Meio-Dia | 9/7/13 | 62 | | as duas mãos por cima: quica |
| JLD | Cotovelo na Sombra | 5/4/11 | 34 | | o cotovelo reto para baixo |
| JHD | Fardo que Cai | 8/30/12 | 58 | | senta com o peso inteiro |
| JKD | Calcanhar no Poço | 6/14/10 | 46 | | calcanhar em diagonal, quica no rival |
| SN | Punhado do Deserto | 12/5/15 | 44 | +32 | jorro que amontoa a 120 u |
| SF | Empurrar a Duna | 15/8/18 | 62 | leva 6 por quadro | o ombro leva a areia à frente |
| SD | Pisar a Crista | 13/4/20 | 46 | +28 | o pé acorda a duna: no limite, cai |
| SU | Coluna de Pó | 9/14/22 | 3 × 24 | +9 | redemoinho antiaéreo, mais alto sobre a duna |
| SB | Encher o Odre | 8/16/12 | 0 | −60 | recua e recolhe em até 160 u |
| HD | Areia Movediça | 10/3/26 | 30 + 44 (fundo: 30 + 70) | | pega pelos pés; sobre 14 medidas, engole até o joelho |
| HB | Véu de Areia | 9/14/16 | 44 | | gira o véu, empurra e apaga projétil leve |
| JS | Chuva de Areia | 9/12/16 | 30 | +24 | faixa larga sob ela |
| JSD | Queda da Pedra | 8/32/14 | 64 | espalha | mergulho; a duna corre para os dois lados |
| X | O Deserto Muda de Lugar | 16/8/24 | 284 | | cinemática |
| LC | Três Dias de Marcha | combo | 118 | +12 | palma, costas, antebraço e as duas mãos |
| LF2 / LCF | Segundo Fardo / Carga da Caravana | combo | 30 / 122 | +16 | três encontrões e o ombro (parede) |
| LD2 / LCD | Raspar o Fundo / Poço Seco | combo | 28 / 122 | +16 | cava, puxa para baixo e o cotovelo crava (quique) |
| LU2 / LCU | Sombra que Sobe / Cisterna | combo | 30 / 122 | +16 | três jorros sustentam o rival no ar; as duas mãos o afundam (quique) |
| LB2 / LCB | Volta do Véu / Laço do Viajante | combo | 30 / 122 | +16 | laça com o véu, passa por trás e arremessa do outro lado |
| K2 / KC | Contra-Passo / Compasso da Caravana | combo | 40 / 138 | +16 | quatro passos no mesmo compasso e a sola que empurra |
| KF2 / KCF | Trote / Tropel | combo | 40 / 138 | +16 | joelhos correndo e o voador (parede) |
| KD2 / KCD | Segunda Onda / Cova Aberta | combo | 38 / 138 | +16 | duas rasteiras e o pisão que abre a cova (quique) |
| KU2 / KCU | Subir a Encosta / Redemoinho do Meio-Dia | combo | 40 / 138 | +16 | chutes em giro dentro do redemoinho e o calcanhar (quique) |
| KB2 / KCB | Meia-Volta / Volta do Dromedário | combo | 40 / 138 | +16 | salta por cima do rival e o coice o manda embora |

São 20 comuns e aéreos, 10 especiais e 19 de sequência (nove etapas 2 fora L2 e dez combos): 49.

## Conferência de sobreposição (feita antes de fixar as regras)

- **Iara (`tide`)**: a água nunca para, nivela sozinha, acelera a dona e arrasta o rival. A areia **fica parada** até passar do
  talude; nada acontece antes disso e tudo acontece depois. Não acelera Samra, e `SB` só enche o odre: não puxa ninguém.
- **Senhor do Sono (`dream`)**: a areia dele é estado de sono no rival. Samra não tem estado nem medidor no rival; evitados os
  nomes e os gestos dele (mãos de areia, escada, onda de dunas, ampulheta, pálpebras).
- **Monolito**: polaridade de peso, lajes e poço de gravidade. Samra não muda o peso de ninguém.
- **Zé Bunda e Ipupiara**: o abraço de urso e o caldo. `HD` pega **pelos pés**: o chão engole, e ela arranca o rival de lá de
  dentro e o joga por cima do ombro. Não abraça, não arrasta, não empurra a cabeça.

## Decisões

1. **O que é o tamanho da avalanche.** Soma de todas as medidas passadas de coluna em coluna num sentido (o "trabalho" da
   areia), prevista na hora com o mesmo resolvedor que depois a derruba. É o número comparado com 24 e o do dano.
2. **O aviso segura a areia.** Coluna que passa de 5 com previsão < 24 escorre em silêncio, sem dano. Com ≥ 24, a duna inteira
   fica parada cantando 16 quadros, com setas de areia correndo para o lado da queda, e só então cai.
3. **A frente da onda** anda a 750 u/s da crista até o pé mais `40 + 1,5 × medidas` u. Acerta uma vez, no chão, baixa.
4. **A areia assenta a cada 2 quadros** (duas gravações, uma por lado do espelho): no ritmo de 1 coluna por quadro não se lia.
5. **Empate de coluna**: um ponto exatamente sobre a divisa de duas colunas cai na do lado para onde Samra olha.
6. **Mais areia por golpe.** Com os despejos da primeira ficha (`SN` +24, `SD` +20, `H` +6, metade dos combos sem areia)
   eram três punhados até a queda, tempo que a luta não dá: 0,02 avalanche por partida no nível 8 e 24% de vitórias.
   Subiram para os valores da tabela, e os dez finais de combo passaram a deixar areia. Resultado: cerca de 4 avalanches
   por partida no nível 8 e 5,5 no nível 4.
7. **Tempos e dano.** `SN`, `SD`, `KB` e `HD` recuperam mais depressa, `HF` dá 78 (era 74) e chega a 216 u. `SF` foi ao
   contrário: início 15 (era 13), para não servir de cutucada de longe.
8. **Areia funda em 14 medidas** para `HD` (era 20): a duna assentada raramente guarda 20 numa coluna. O agarrão usa dois
   golpes escondidos, `HD~R` (chão raso) e `HD~F` (fundo, 30 + 70), fora da contagem dos 49.
9. **`HB` apaga, não devolve**: some com projétil leve. Devolver repetiria os refletores do elenco.
10. **A IA só despeja com tempo**: rival caído ou longe e sem vir correndo. Com duna boa de pé, ela luta.
11. **O limite de 28 u vale para a duna.** A onda da avalanche, que é golpe, sobe 42 a 60 u enquanto corre.
12. **No supremo Samra para a 138 u do rival** (era 92) e ajoelha de tronco ereto: antes o monte escondia o rosto dela.
13. **O gerente não muda a IA de ninguém**: 304 de 304 partidas (elenco inteiro, dois lados, níveis 4 e 8) saíram idênticas
    quadro a quadro com ele escondido das IAs (`out/fenomenos/samra/fantasma.mjs`).

## Medidas finais

Elenco inteiro, 900 partidas por linha (`out/fenomenos/samra/eqt.sh`):

| Nível | Semente | Vitórias | Avalanches por partida | Que acertam | Com 40 medidas ou mais |
|---:|---:|---:|---:|---:|---:|
| 8 | 1 | 42,3% | 4,12 | 2,71 | 0,76 |
| 8 | 2 | 41,3% | 4,02 | 2,61 | 0,73 |
| 4 | 1 | 51,0% | 5,27 | 3,41 | 0,95 |
| 4 | 2 | 53,8% | 5,64 | 3,57 | 1,03 |

Areia usada em 100% das partidas. `HD` no fundo quase não aparece entre IAs: 0,01 a 0,09 por partida. Supremo: 284, nos
dois lados, contra Iara, Rōnin e Destiny. Mecânica: até 0,003 ms por quadro fora de `vm`. Desenho próprio no Chromium com
Metal: 0,48 ms por quadro, 0,76 ms no espelho.
