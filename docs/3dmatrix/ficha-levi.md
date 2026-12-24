# Tiamara, a Mãe das Cinco Cabeças

[Plano](plano.md) · `levi` · `lvt/LVT_` · TIAMARA · 蛟 · casa `conves` · motor 5.0 + 3DMatrix · pressão em vários ângulos.

Tiamara nunca domou o Leviatã. Ela o pariu. As cinco cabeças saem das costas dela quando alguém levanta a voz, e cada uma
puxou um defeito da mãe.

| Vida | Peso | Escala | Andar frente / trás | Corrida | Impulso | Saltos | Gravidade |
|---:|---:|---:|---:|---:|---:|---:|---:|
| 980 | 1,02 | 1,00 | 230 / 205 | 550 | 1260 | 2 | 3350 |

## Visual
- **Silhueta:** mulher larga e imponente, sem cajado, de mãos nuas com garras de coral; coroa de cracas; vestido de escamas
  aberto dos lados com cauda de barbatana em pano físico; cabelo de algas pesado e molhado. Postura de matriarca: queixo alto,
  sem pressa.
- **Rosto:** maduro, bonito e severo, olhos dourados de pupila em fenda, guelras no pescoço, tatuagem de maré. O rosto antigo
  era preto e liso; este precisa ser o oposto.
- **A hidra (3D):** cinco pescoços de tubo vivo (`K.tube`, barriga clara, dorso escuro, crista) saindo da lombar e se abrindo em
  leque, por trás e pela frente dela. Cabeças modeladas com focinho, mandíbula que abre, dentes, olhos e crista próprios:

| Cabeça | Cor | Cara | Temperamento |
|---|---|---|---|
| Sal | branco `#E9EDE6`, azul-gelo | cristais no focinho | paciente |
| Abismo | azul-noite `#14264A`, luz ciano | peixe-abissal com isca | vem de trás |
| Veneno | verde `#4F9A3A`, roxo | cobra de capuz | rancorosa |
| Trovão | amarelo `#E3B62F`, preto | moreia com barbas elétricas | impaciente |
| Coral | vermelho-coral `#E4573D`, creme | dragão de chifres de coral | protetora |

- Dormindo: cabeça enrolada pequena nas costas, olhos fechados. Acordada: ergue-se, respira, segue o rival com o olhar e reage a
  ela e às outras.
- **Som:** água pesada, um timbre de voz para cada cabeça, mandíbula batendo.

## Mecânica: a Ninhada
1. Cada especial chama **uma cabeça**: ela ataca de um jeito e de uma profundidade e depois **fica acordada por 540 quadros**.
   No máximo **três** acordadas; a quarta manda a mais antiga dormir.
2. **Eco:** cada final de combo (`LC*`, `KC*`), `H` ou `HF` que acerta faz a próxima cabeça acordada morder também, 14 quadros
   depois e vinda da profundidade dela. Dano 18 e o efeito da cabeça. A fila roda. É o jogador que monta a fila.
3. **Efeitos curtos:** Sal deixa o andar do rival a 80% por 90 quadros; Abismo puxa 50 u; Veneno tira 24 em 120 quadros (não
   mata); Trovão soma 8 quadros de atordoamento; Coral dá a ela um golpe de armadura por 45 quadros.
4. **Resposta do rival:** cabeça no plano da luta pode apanhar. Um golpe nela a faz dormir. As outras, no fundo ou na frente,
   não. Derrubar Tiamara manda dormir a mais nova.
5. HUD: cinco cabecinhas na ordem da fila, com o tempo de cada uma.

## Especiais
| Cmd | Nome | Função |
|---|---|---|
| `SN` | Sal | Cospe três cristais em leque que vêm de z diferentes e cruzam o plano um depois do outro. |
| `SD` | Abismo | A cabeça desce pelo fundo, some no chão e morde por baixo e por trás do rival. Baixo, com aviso de luz no chão. |
| `SB` | Veneno | Recuo; a cabeça passa pela frente da câmera e cospe uma poça que cobre z e x por 150 quadros. |
| `SU` | Trovão | Sobe em espiral ao redor dela e morde o alto. Antiaéreo, raio na ponta. |
| `SF` | Coral | Ela avança agarrada ao pescoço; a cabeçada tem armadura de um golpe. |
| `HD` | Ninhada Faminta | As acordadas mordem em sequência, cada uma do seu lado; todas dormem. 40 + 22 por cabeça. Sem nenhuma, só a pisada. |
| `HB` | Colo de Mãe | As cabeças se fecham em volta dela e guardam por 24 quadros; se tocada, a mais nova responde. |
| `JS` | Carona | Uma cabeça a segura no ar por 20 quadros e a arremessa na direção escolhida. |
| `JSD` | Parto | Cai de pé com as cinco caudas batendo no chão em estrela. |
| `X` | As Cinco Bocas | Cinemática, 290. |

**Supremo.** O mar sobe atrás do palco. As cinco cabeças crescem até ficar do tamanho de navios, saem da água em volta da câmera
e olham para baixo. Uma a uma mordem de cinco direções, cada uma com a sua luz, e por fim as cinco fecham juntas no rival, com a
tela vista de dentro da boca. Tiamara faz carinho no focinho de uma delas enquanto ele cai.

**IA.** Acorda duas cabeças cedo, monta fila conforme a distância, `HD` com três e rival perto, `SU` contra salto, `HB` sob
pressão. **Assinatura:** final de combo com eco de cabeça.

**Testes próprios.** Fila e quarta cabeça; eco só com acerto; cada cabeça cruza o plano no x em que o aviso aparece; golpe do
rival na cabeça; veneno não mata; espelho; round novo; pescoço nunca estica mais de 8% nem dá nó.

## Os 49 golpes
Mãos nuas com garras de coral, quadril e barra do vestido: ela briga como mãe que já avisou duas vezes. Números: saída / ativo /
recuperação e dano. `eco` = acorda a mordida de 14 quadros depois.
| Id | Nome | s / a / r | Dano | O que se vê |
|---|---|---|---|---|
| `L1` | Tapa Molhado | 5 / 3 / 9 | 34 | palma aberta, de fora para dentro |
| `L2` | Costas da Mão | 5 / 3 / 11 | 35 | volta com as costas da mão |
| `H` | Garra de Coral | 11 / 4 / 18 | 80 | rasgo de cima a baixo, corpo inteiro · eco |
| `HF` | Maré que Empurra | 12 / 5 / 18 | 76 | anda e empurra com as duas palmas · eco |
| `HU` | Levanta, Menino | 8 / 5 / 20 | 62 | ergue pela gola · lança |
| `K` | Joelhada de Cais | 7 / 4 / 13 | 51 | joelho que abre a fenda do vestido |
| `KD` | Rabo de Maré | 8 / 4 / 16 | 48 | agacha e varre com a cauda do vestido · baixo |
| `JL` | Tapinha no Ar | 4 / 4 / 10 | 34 | palma para baixo |
| `JK` | Pé na Espuma | 5 / 5 / 12 | 47 | sola estendida |
| `JH` | Garra de Gaivota | 8 / 4 / 14 | 64 | as duas garras em tesoura |
| `JLD` | Cascudo | 6 / 14 / 4 | 44 | cai com o nó dos dedos |
| `JHD` | Mão Pesada | 9 / 6 / 14 | 68 | palmada de cima, quica no chão |
| `JKD` | Pisão na Onda | 6 / 6 / 14 | 48 | pisa e quica de volta |
| `SN` | Sal | 12 / 24 / 14 | 3 × 24 | três cristais de z diferentes cruzam o plano em 150, 250 e 350 u |
| `SF` | Coral | 14 / 8 / 26 | 62 | avança agarrada ao pescoço; armadura de um golpe |
| `SD` | Abismo | 14 / 4 / 20 | 64 | mergulha pelo fundo e morde de baixo no x marcado, no quadro 30 |
| `SU` | Trovão | 8 / 16 / 22 | 72 | espiral ao redor dela; morde no alto |
| `SB` | Veneno | 8 / 4 / 20 | 2 × 12 | recua; a cabeça passa pela câmera e deixa a poça por 150 quadros |
| `HD` | Ninhada Faminta | 12 / 4 / 26 | 40 + 22 por cabeça | pisada; as acordadas mordem em sequência e dormem |
| `HB` | Colo de Mãe | 3 / 24 / 12 | 46 na resposta | as cabeças fecham em volta; a mais nova responde |
| `JS` | Carona | 21 / 20 / 4 | 60 | pendurada 20 quadros; arremesso na direção |
| `JSD` | Parto | 10 / 22 / 4 | 58 + 24 | cai de pé; cinco caudas em estrela giram e cruzam o plano |
| `X` | As Cinco Bocas | 20 / 6 / 32 | 290 | cinemática |
| `LF` | Dedo na Cara | 7 / 4 / 12 | 38 | aponta e espeta com o indicador |
| `LU` | Queixo Erguido | 6 / 4 / 13 | 36 | ergue o queixo dele com a garra |
| `LD` | Beliscão | 6 / 3 / 12 | 33 | agacha e belisca a canela · baixo |
| `LB` | Vem Cá | 7 / 4 / 13 | 35 | engancha a nuca e puxa |
| `KF` | Passo de Ressaca | 10 / 4 / 18 | 50 | passada longa com a sola |
| `KU` | Barra da Saia | 8 / 5 / 16 | 54 | perna alta, a barra do vestido corta junto |
| `KB` | Meia-Volta | 9 / 4 / 15 | 56 | gira de costas e solta o calcanhar |
| `LF2` | Sermão | 5 / 3 / 12 | 31 | segundo dedo, mais perto |
| `LU2` | Olha para Mim | 5 / 3 / 12 | 30 | a outra mão segura o rosto |
| `LD2` | Beliscão Torcido | 5 / 3 / 12 | 28 | torce e puxa · baixo |
| `LB2` | Anda Logo | 6 / 3 / 12 | 30 | puxão curto pelo braço |
| `K2` | Joelho Duplo | 6 / 3 / 13 | 38 | a outra perna |
| `KF2` | Segundo Passo | 7 / 3 / 13 | 36 | a sola de trás passa à frente |
| `KU2` | Barra Dobrada | 6 / 4 / 13 | 40 | a perna desce |
| `KD2` | Rabo de Volta | 6 / 4 / 13 | 36 | a cauda volta rente ao chão · baixo |
| `KB2` | Calcanhar de Cais | 7 / 3 / 13 | 40 | pisa no peito do pé |
| `LC` | Três Tapas | 30 / 34 / 60 | 124 | tapa, costas da mão, palmas nas orelhas · empurra · eco |
| `LCF` | Porta da Rua | 31 / 33 / 62 | 126 | agarra pela gola, três passos, empurrão · parede · eco |
| `LCD` | De Castigo | 31 / 32 / 58 | 121 | torce a orelha para baixo, joelho no chão, palma nas costas · derruba · eco |
| `LCU` | Colo Alto | 32 / 30 / 56 | 118 | pega no colo, ergue sobre a cabeça, lança · eco |
| `LCB` | Puxão de Orelha | 32 / 30 / 62 | 124 | puxa pela orelha enquanto dá a volta nele · troca de lado · eco |
| `KC` | Roda de Saia | 38 / 38 / 66 | 142 | dois giros com a barra e a cauda no fim · empurra · eco |
| `KCF` | Arrebentação | 34 / 34 / 62 | 130 | passo, passo, quadril · parede · eco |
| `KCD` | Maré Baixa | 38 / 36 / 64 | 138 | pisa, varre, senta em cima · derruba · eco |
| `KCU` | Maré Alta | 38 / 36 / 64 | 138 | joelho, sobe numa coluna de água, calcanhar para baixo · quica · eco |
| `KCB` | Virada de Maré | 38 / 36 / 66 | 140 | pisa na coxa, passa por cima, coice · troca de lado · eco |

(Nos combos a coluna do meio é o dano de cada tempo e a do dano é o total.)

## Decisões
O que saiu diferente das metas desta ficha, com o motivo.

**Mecânica e 3D**
- **Pescoço.** A curva é uma Bézier de dois punhos fatiada em elos iguais de 34 u, no lugar do FABRIK: sem nó nem dobra seca, e a
  cabeça chega sempre ao ponto pedido. O elo nunca muda de tamanho; o que varia é quantos elos já saíram das costas (até 19).
- **Finais de combo.** Todos lançam um pouco para cima, para o rival ainda estar ao alcance quando o eco morde, 14 quadros depois.
- **Abismo.** A mordida tem raio 24 (as outras, 38): com 38 ela pegava quem já tinha saído do aviso de luz.
- **Poça de Veneno.** Fica 150 quadros ou até acertar duas vezes, o que vier antes.
- **Parto.** A estrela acerta uma vez, mas as caudas terminam o giro de 22 quadros. Antes sumiam no acerto.
- **Colo de Mãe.** Sem cabeça acordada ele só protege; não há quem responda.
- **Cartão de seleção.** Ali só Sal, Trovão e Coral ficam de pé, a 70% do tamanho, para a ninhada caber no quadro.

**Equilíbrio.** Com os números iniciais ela ganhava 66,7% e 70,1% no nível 8 (12 rivais, sementes 1 e 2). O dano vinha de `SF`, `KF` e
`KCF`, que a IA repetia na aproximação.

| Alavanca | Antes | Depois |
|---|---|---|
| Vida | 1010 | 980 |
| `SF` | 74, recuperação 20 | 62, recuperação 26, bloqueio 16 |
| `KF` / `KF2` | 58, recuperação 15 / 42 | 50, recuperação 18 / 36 |
| `KCF` | 38 / 38 / 70 | 34 / 34 / 62 |
| IA | `SF` na meia distância | só pelo gancho, para montar a fila |

Medida final, elenco inteiro, 900 partidas por linha, mecânica em 100% delas:

| Nível | Semente 1 | Semente 2 |
|---|---:|---:|
| 4 | 53,2% | 53,2% |
| 8 | 59,6% | 58,8% |

O nível 8 está dentro da faixa, mas encostado no teto. Se precisar baixar, a próxima alavanca é a vida (980 para 960).
