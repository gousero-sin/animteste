# Roux, o Colecionador de Deuses

[Plano](plano.md) · `roux` · `rux/RUX_` · ROUX · 奪 · casa `lux` · motor 5.0 + 3DMatrix · camaleão de curta distância.

Outros vampiros querem sangue. Roux quer a assinatura. Cada deus que ele venceu virou uma máscara na parede, e a máscara ainda
sabe lutar. **Pedido do usuário: ele usa o poder roubado de verdade.** Nada de imitação: `mxBorrow` executa o golpe real do dono.

| Vida | Peso | Escala | Andar frente / trás | Corrida | Impulso | Saltos | Gravidade |
|---:|---:|---:|---:|---:|---:|---:|---:|
| 960 | 0,96 | 1,03 | 262 / 225 | 625 | 1400 | 2 | 3500 |

## Visual
- **Silhueta:** colecionador aristocrata: casaca longa carmesim de gola alta com forro de gavetas e ganchos onde as máscaras se
  prendem, luvas brancas, unhas de prata, bengala curta de osso nas costas. A coroa antiga vira diadema de molduras quebradas.
- **Rosto:** de giz, bonito e entediado, olhos rubros, sorriso com um canino. Quando rouba, os olhos brilham.
- **As máscaras (3D):** até três em órbita lenta atrás dos ombros, de porcelana com moldura. **Cada uma é feita a partir do dono:**
  cor `look.accent`, pele e tons do `look`, o `glyph` em relevo e um traço próprio (chifre, coroa, olho único) escolhido por
  regra a partir dos dados. O elenco inteiro tem de dar máscaras diferentes entre si. Elas olham para o dono do rosto quando ele
  está em cena.
- **Vestir:** a máscara voa até o rosto, estala, e o corpo **vira o do dono** (a vista já troca sozinha) com contorno carmesim, a
  máscara dele no rosto em 3D e as outras em órbita. No fim ela quebra em cacos e o Roux volta.
- **Som:** porcelana, chave de vitrine, um suspiro na cor de cada roubo.

## Mecânica: a Coleção
1. **Máscara** = `{ char, mv }`: um lutador e um golpe dele. Cabem **três**, cada uma com **dois usos**. A quarta empurra a mais
   velha.
2. **Roubar** pega o **último especial que o rival usou** (`SN SF SD SU SB HD HB JS JSD`; se não usou nenhum, o `SN` dele). Roubar
   um golpe que já tem recarrega a máscara. Formas de roubar: a mordida do `SF`, engolir um projétil com `SB`, a mordida do final
   de `LC`.
3. **A peça da casa:** ele entra em cada round com uma máscara da coleção, sorteada pela semente da partida entre oito deuses com
   golpes de ataque que funcionam sozinhos. Assim há poder real desde o primeiro segundo e fusão entre donos diferentes.
4. **Usar:** `mxBorrow` com `k` 0,85. Não gasta barra. Se for interrompido, o uso foi gasto.
5. **Fundir** (`SD`, duas máscaras): começa o golpe real de uma e emenda o golpe real da outra no primeiro acerto ou no fim do
   ativo; as duas máscaras se chocam em 3D nas duas cores. `k` 0,75 em cada. Gasta um uso das duas.
6. **Panteão** (`HD`, três máscaras): veste as três por **360 quadros**. `SN`, `SF` e `SB` viram os três golpes reais, sem gastar
   usos; no fim as três quebram.
7. Golpe que depende de recurso do dono (barra própria, armadilha já posta) roda com o que o `onTick` do dono prepara. Se numa
   medida ele não fizer nada útil, a regra do roubo escolhe o próximo especial do mesmo dono, por tabela medida, com o elenco
   inteiro coberto.
8. **Resposta do rival:** ele conhece o próprio golpe. Derrubar o Roux solta a máscara mais nova no chão por 240 quadros; se o
   rival a tocar, ela quebra; se o Roux a tocar, volta.
9. Roux contra Roux: rouba e usa golpe do outro Roux sem travar nem empilhar posse.
10. HUD: três molduras com o rosto, o glifo, o nome do golpe e os usos.

## Especiais
| Cmd | Nome | Sem máscara | Com máscara |
|---|---|---|---|
| `SN` | Vestir a Primeira | Unhada de Prata, onda carmesim curta | o golpe real da 1ª |
| `SU` | Vestir a Segunda | Salto da Vitrine, antiaéreo | o golpe real da 2ª; com uma só, o antiaéreo |
| `SF` | Beijo do Colecionador | bote que agarra, atravessa a guarda e **rouba** (aviso de 14 q) | igual |
| `SD` | Fusão | Rasteira de Correntes | duas máscaras: os dois golpes reais emendados |
| `SB` | Vitrine | moldura 3D na frente: engole projétil ou poder 3D e **rouba** | igual |
| `HD` | Panteão | Pisão do leilão, onda curta | três máscaras: veste todas |
| `HB` | Trocar a Moldura | corrente puxa o rival até 120 u | também gira a ordem das máscaras |
| `JS` | Voo de Leilão | rasante | a 1ª, se o golpe dela for aéreo |
| `JSD` | Martelo Batido | mergulho | igual |
| `X` | A Galeria | Cinemática, 295 | igual |

**Supremo.** O palco vira um corredor sem fim de molduras em perspectiva real. O rival fica preso numa delas. As máscaras guardadas
saem da parede, crescem e **os deuses de verdade** (o corpo e a pose do golpe de cada dono, desenhados pela vista deles) atacam um
por vez de profundidades diferentes, com a cor e o som próprios; faltando máscara, entram peças da casa. Roux aplaude, coloca a
última máscara, a do rival, e o golpe final é o **golpe do próprio rival**. A moldura fecha.

**IA.** `SF` de perto quando tem menos de duas máscaras; `SB` contra projétil; usa a máscara na distância em que aquele golpe
alcança (calcule dos dados: caixas, projéteis e poderes); funde com duas; Panteão com três. **Assinatura:** roubar e acertar o
rival com o golpe dele.

**Testes próprios.** Para **cada lutador do elenco**: roubar cada especial, usar, fundir e voltar ao corpo, nos dois slots, sem erro
nem estado preso; o golpe usado causa o mesmo que o dono causaria × `k`; Panteão; posse interrompida; espelho; replay clonado no
meio da posse; round novo no meio da posse; cada máscara do elenco monta no Node e é diferente das outras.

## Os 49 golpes
Gerada dos dados do jogo (`src/moves/roux*.js`). `HD~P` é a pose que o `HD` assume com três máscaras, não um comando a mais. Entre
parênteses, o número de acertos.

| Cmd | Nome | Início / ativo / volta | Dano | Nota |
|---|---|---|---|---|
| `L1` | Luva Branca | 5/3/9 | 33 |  |
| `L2` | Segundo Lance | 5/3/11 | 34 |  |
| `H` | Bengala de Osso | 10/4/18 | 78 |  |
| `HF` | Arremate | 11/5/18 | 74 |  |
| `HU` | Lance Mais Alto | 7/5/20 | 62 |  |
| `K` | Verniz | 7/4/13 | 50 |  |
| `KD` | Rodapé | 8/4/16 | 47 |  |
| `JL` | Etiqueta | 4/4/10 | 34 |  |
| `JK` | Salto de Gala | 5/5/12 | 46 |  |
| `JH` | Sentença de Osso | 7/4/14 | 62 |  |
| `JLD` | Alfinete de Lapela | 6/14/4 | 44 |  |
| `JHD` | Queda do Lustre | 8/6/14 | 66 |  |
| `JKD` | Salto Alto | 6/6/14 | 48 |  |
| `SN` | Vestir a Primeira | 12/4/20 | 24 + onda 34 | sem máscara; com máscara, o golpe real × 0,85 |
| `SF` | Beijo do Colecionador | 15/5/24 | 72, cura 36 | agarra, atravessa a guarda e rouba |
| `SD` | Fusão | 10/22/16 | corrente 27 por passada, baixa | com duas máscaras, os dois golpes reais × 0,75 cada |
| `SU` | Vestir a Segunda | 6/16/14 | 48 + moldura 20 por passada | com duas máscaras, o golpe real da 2ª × 0,85 |
| `SB` | Vitrine | 6/26/15 | 44 | engole projétil ou poder 3D e rouba |
| `HD` | Panteão | 14/24/10 | martelo 40, onda 26 baixa | com três máscaras, abre o Panteão |
| `HD~P` | Panteão: as três faces | 18/4/14 | 30 | a pose do Panteão; 360 quadros |
| `HB` | Trocar a Moldura | 14/5/19 | 50 | puxa até 120 u e gira a ordem das máscaras |
| `JS` | Voo de Leilão | 8/14/12 | 58 | com a 1ª aérea, o golpe real |
| `JSD` | Martelo Batido | 10/26/10 | 64 | por cima da guarda baixa; quica no ar |
| `X` | A Galeria | 18/6/32 | 295 no total | cinemática |
| `LF` | Dedo no Preço | 7/4/12 | 38 |  |
| `LU` | Aplauso Curto | 6/4/13 | 36 |  |
| `LD` | Unha no Tapete | 6/3/12 | 33 |  |
| `LB` | Recusa Educada | 7/4/13 | 35 |  |
| `KF` | Passo do Herdeiro | 10/4/15 | 58 |  |
| `KU` | Tira-Chapéu | 8/5/16 | 54 |  |
| `KB` | Meia-Volta | 9/4/15 | 56 |  |
| `LF2` | Contraproposta | 5/3/12 | 31 |  |
| `LU2` | Queixo Erguido | 5/3/12 | 30 |  |
| `LD2` | Cláusula Miúda | 5/3/12 | 28 |  |
| `LB2` | Puxão de Lapela | 6/3/12 | 30 |  |
| `K2` | Sola de Verniz | 6/3/14 | 42 |  |
| `KF2` | Passo em Falso | 6/3/14 | 42 |  |
| `KD2` | Rasteira de Gala | 6/3/14 | 38 |  |
| `KU2` | Cartola ao Vento | 6/3/14 | 40 |  |
| `KB2` | Calcanhar Cortês | 6/3/14 | 42 |  |
| `LC` | Último Lance | 6/27/19 | 122 (3) | combo fluido; a mordida final rouba |
| `LCF` | Leilão Relâmpago | 6/34/19 | 122 (4) | combo fluido |
| `LCD` | Tapete Vermelho | 7/29/20 | 119 (3) | combo fluido |
| `LCU` | Lustre de Cristal | 7/40/22 | 122 (4) | combo fluido |
| `LCB` | Troca de Par | 7/38/19 | 121 (3) | combo fluido |
| `KC` | Valsa dos Falidos | 7/33/18 | 140 (3) | combo fluido |
| `KCF` | Corredor de Espelhos | 8/36/21 | 142 (3) | combo fluido |
| `KCD` | Prego e Parede | 7/35/20 | 134 (3) | combo fluido |
| `KCU` | Escada em Caracol | 7/42/22 | 138 (4) | combo fluido |
| `KCB` | Porta Giratória | 7/38/19 | 138 (3) | combo fluido |

## Decisões
Desvios da ficha e escolhas que ela deixou em aberto, com motivo e medida.

1. **Vida 960 → 1000.** Com 960 ele venceu 35% a 40% contra doze rivais fortes. As alavancas de golpe sozinhas não bastaram (40,6%); com
   a vida, 47,0%. O `k` da ficha (0,85 e 0,75) não mudou.
2. **Beijo e Passo do Herdeiro mais fortes.** `SF` com 72 de dano e cura de 36 (eram 56 e 22); `KF` alcança 12 u a mais e avança a 660
   (era 560); `HB` atordoa 36 quadros, para emendar numa máscara.
3. **A CPU quase não usa máscara com o rival livre.** Em distância neutra, usar mais baixou as vitórias (34,7% contra 37,3%). Ela veste
   quando o rival não pode reagir e, em rounds alternados, guarda as máscaras para abrir o Panteão, que passou de 0,02 para 0,04 a 0,11
   por partida. Fusão: 0,5 a 0,7 por partida. Panteão na mão da CPU segue raro; na do jogador depende só de juntar três.
4. **Golpe inútil sozinho:** a tabela `RUX_ALCANCE` (`src/moves/roux-plus.js`) é medida por `out/3dmatrix/roux/medir.mjs`. Holy, Tiamara e
   Emiscero não entram nela, porque estavam em obra: o alcance deles sai dos dados em tempo de jogo.
5. **A máscara caída voa para longe do rival**, para o Roux ter chance de buscá-la.
6. **`flux.SN`, `sigma.SN` e `yong.SN` saem com dano cheio** nas mãos dele: limite do motor, pedido 1 de `out/3dmatrix/roux/pedidos.md`.
7. **`ruxPut` solta o golpe anterior antes de cada posse** (pedido 2): sem isso a Fusão podia derrubar a partida.

| Equilíbrio (900 partidas cada, 75 rivais) | Semente 1 | Semente 2 |
|---|---:|---:|
| Nível 4 | 42,3% | 40,8% |
| Nível 8 | 53,7% | 54,9% |

A Coleção aparece em 100% das partidas (5,9 a 6,4 máscaras vestidas e 2,1 a 3,1 roubos por partida). Holy, Tiamara e Emiscero ainda
podiam mudar quando isto foi medido.
