# Ficha: MONÓLITO, o Monge Feiticeiro da Gravidade (`monolito`, prefixo `mlt`, motor 4.5)

Variante feiticeira do Monge da Gravidade (`monk`), pedida em 5/12/2026 ("uma variante para cada [monge], que use
realmente o elemento como monge feiticeiro"). Construída direto, sem aprovação; esta ficha é o registro.

## Conceito e visual

O mesmo monge do `monk`: baixo, atarracado, o mais largo da Ordem, uns quarenta anos, tronco de barril, rosto largo sem
barba, sobrancelhas grossas, coque alto com aro de ferro e grampo atravessado; túnica cinza-chumbo cruzada no peito,
mangas presas por faixas amaranto, faixa de cintura amaranto, saia pesada com os sete pesos na barra, aba da kasaya com
o selo 垂 nas costas, canelas e pés enfaixados. Mesma paleta.

O que muda à primeira vista (o feiticeiro):
- **Foco: o MALA DE PEDRA.** O fio de chumbo e o Ferro do Templo saem. O mala cruza o peito com contas de basalto e
  **três contas-mestras** de arenito com o glifo 磐 em relevo. Cada conta-mestra arremessada ao chão **arranca uma laje**
  do assoalho do templo e fica cravada no meio dela, acesa. Quando há laje no palco, falta a conta no mala (o mala é o
  contador: 3 contas = 3 lajes possíveis). Na ponta solta, em vez do ferro, um **sinete de pedra** (estela pequena).
- **Peças de feiticeiro:** dois **talismãs de papel** (ofuda, tinta amaranto) pendurados na faixa, com física; **marcas
  de glifo nos antebraços** que acendem ao conjurar; uma **aura de seixos** que orbita a cintura (OrbitSwarm) e corre
  mais rápido nos feitiços; o selo 垂 das costas dentro de um anel de feitiço.
- **Guarda de feiticeiro:** menos cavalo que o original, tronco a prumo; a palma da frente aberta para cima com uma
  **pedra flutuando** sobre ela, a mão de trás em mudra (dois dedos) diante do peito.
- **Jeito de lutar:** o original bate de perto e nunca sai do lugar; o feiticeiro arma o palco (lajes, poço) e decide
  quando o mundo pesa e quando flutua.

Glifo do cartão: 磐 (rocha). Nome longo "Monge Feiticeiro da Gravidade"; curto "MONÓLITO".

## Mecânica: PESO E LEVEZA

Os feitiços têm **polaridade**: LEVE (sobe) ou PESADO (cai). O golpe com polaridade marca o rival (`O.mltPeso`, −1, 0
ou +1, por `O.mltPesoT` quadros) e dá a ordem às lajes. Determinística e simétrica: tudo que age no corpo do rival e
nas lajes roda em `projStep` (depois dos dois lutadores), por um núcleo invisível (`PROJ.mltNucleo`, sólido, fora do
palco) e pelas próprias lajes.

| estado | duração | efeito no rival |
|---|---|---|
| LEVE | 180 (90 bloqueado) | gravidade × 0,7 (pulo alto e lento, malabarismo longo); golpes do monge com empurrão vertical × 1,25; feitiço no chão o ergue (sobe ao apanhar); o poço o puxa × 1,5 |
| PESADO | 180 (90 bloqueado) | gravidade × 1,6 (pulo a 62% da altura, cai como chumbo), andar × 0,8, empurrão dos golpes do monge × 0,75 (fica perto); o poço o puxa × 0,6 |
| **QUEDA** | — | golpe PESADO num rival LEVE no ar (y < −30): +20 e +20% do dano, `big 2`, crava no chão (`gb`, `kd`); o rival fica PESADO 120; recarga 240 sem outra Queda |

**Lajes** (`PROJ.mltLaje`, até 3, uma por conta-mestra; a quarta esfarela a mais velha):
- nascem do especial (a 170 à frente) ou da conta que cai do ar (onde ela bate no chão);
- **sobe** (16 quadros): acerta uma vez quem está em cima (22, LEVE, ergue);
- **paira** a 215 do chão por 300 quadros; depois cai sozinha; deriva para o poço;
- **cai** (gravidade 5200): acerta uma vez quem está embaixo (44, PESADO, derruba; no ar, crava);
- **no chão**, deitada, 420 quadros; depois esfarela e a conta volta ao mala.
- Feitiço LEVE: as lajes do chão sobem. Feitiço PESADO: as lajes que pairam caem.

**Poço** (`PROJ.mltPoco`, um por vez, 210 quadros, a 230 à frente): puxa o rival num raio de 300 (1,5 u/quadro no chão,
2,5 no ar; LEVE × 1,5, PESADO × 0,6), puxa as lajes que pairam, dobra os projéteis do rival num raio de 240 e engole o
que chega a 40 do centro. No fim implode: quem estiver a 80 leva 40 (PESADO).

HUD: as três contas-mestras (cheias no mala, vazias no palco) e uma balança de dois pratos que pende para a pena (LEVE)
ou para a pedra (PESADO), com o tempo que falta. Rótulos: LEVE, PESADO, QUEDA!.

Não é o Prumo do `monk` (nada de centro de gravidade nem tombo), nem os metais e lanças do `magnus` (as lajes não são
disparadas: sobem e caem pela regra do peso), nem o Horizonte do `holy` (o poço é um ponto no palco, não um raio em volta
dele), nem os pilares do `shen` (a laje nasce onde ele escolhe, à frente, não sob o rival, e não é parede).

## Os 49 golpes (feitiço = polaridade entre parênteses)

| id | nome | o que faz |
|---|---|---|
| L1 | Palma de Seixo | palma curta; o seixo da palma estala no peito |
| L2 | Pedra que Volta | a pedra volta da órbita e bate de lado |
| H | Duas Mós | as palmas empurram duas mós que se formam no ar (150) |
| HF | Laje em Pé | uma laje sobe de pé à frente e ele a empurra com o ombro: parede que anda (`wb`) |
| HU | Palmas que Erguem (LEVE) | as palmas sobem e o rival perde o peso: lança |
| K | Canela de Pedra | a canela vira pedra e bate no joelho |
| KD | Rasteira de Cascalho | varre rente, o cascalho rola junto; derruba |
| JL | Palma no Ar | palma com o anel de peso |
| JK | Joelho de Seixo | joelho com crosta de pedra |
| JH | Mó que Cai (PESADO) | as mãos descem com uma mó; crava |
| SN | Laje Arrancada (LEVE) | a conta-mestra cai a 170 e arranca a laje, que sobe e paira |
| SF | Poço | abre o poço de gravidade a 230 |
| SD | Mão que Pesa (PESADO) | aponta o rival: o anel marca o chão sob ele e o peso desce em coluna 18 quadros depois (42); as lajes caem. Recarga 180 |
| SU | Pena que Sobe (LEVE) | antiaéreo em coluna à frente, invulnerável no começo; as lajes do chão sobem |
| SB | Órbita do Mala (LEVE) | as contas giram em volta dele 80 quadros: batem e engolem projéteis. Recarga 240 |
| HD | Chuva de Pedras (PESADO) | três pedras caem do alto a 100, 170 e 240 à frente, por cima |
| HB | Prensa (PESADO) | agarrão: duas lajes brotam dos lados do rival e se fecham; cada laje do palco voa junto (+12) |
| JS | Conta que Cai (PESADO) | no ar, atira a conta-mestra em diagonal para baixo; onde ela bate, a laje sobe |
| JSD | Queda de Chumbo (PESADO) | fica pesado no ar e despenca reto; o pouso racha o chão; as lajes caem |
| X | O Monólito | supremo |
| LF | Passo que Afunda | palma avançando, o chão afunda no pé |
| LU | Palma sem Peso (LEVE) | antiaéreo curto |
| LD | Seixo no Tornozelo | palma baixa |
| LB | Puxão do Vazio | a mão de trás puxa o rival pelo ar (puxa para 70) |
| KF | Sola de Lápide | chute de sola com a lápide |
| KU | Joelho que Flutua (LEVE) | ele sobe leve com o joelho; lança |
| KB | Coice de Rocha | coice de costas |
| JLD | Palma que Afunda | no ar, palma para baixo |
| JHD | Pedra de Moinho (PESADO) | no ar, solta uma mó por baixo |
| JKD | Pisada de Seixo | pisada em diagonal |
| LC | Rosário de Pedra | combo fluido neutro (abaixo) |
| LF2 LD2 LU2 LB2 | Segundo Passo · Outro Seixo · Sobe Junto · Puxão que Gira | etapas 2 de leve |
| K2 KF2 KD2 KU2 KB2 | Canela Outra Vez · Duas Lápides · Cascalho que Prende · Joelho no Alto · Volta de Rocha | etapas 2 de chute |

## Dez combos fluidos

- `LC` **Rosário de Pedra**: quatro palmas, cada uma tira uma conta do mala que gira em volta do rival; na última as
  contas se juntam e batem no peito.
- `LCF` **Avalanche que Anda**: palmas avançando com seixos rolando à frente; a última ergue uma laje em pé e o rival vai
  com ela até a parede.
- `LCD` **Afundar o Chão**: três palmas para baixo deixam o rival PESADO; o chão cede e ele afunda até os joelhos; a
  última o arranca do buraco e ele quica.
- `LCU` **Pena e Chumbo**: ergue o rival LEVE, sobe flutuando ao lado dele e vira o peso: a QUEDA é o fim do combo.
- `LCB` **O Baixo de Lado**: o baixo do rival vira para trás do monge: ele cai de lado por cima dele e bate do outro lado.
- `KC` **Cinco Pedras**: cinco chutes, cada sola com uma pedra; a última vira laje e voa.
- `KCF` **Surfar a Laje**: sobe numa laje que desliza rente ao chão e chuta montado nela até a parede.
- `KCD` **Rachar a Base**: rasteiras que racham o chão; o rival fica PESADO e a última o crava.
- `KCU` **Escada de Lajes**: chuta para cima e lajes pequenas viram degraus; ele sobe e desce num machado.
- `KCB` **Pêndulo**: o rival pende de um fio de gravidade preso à palma do monge, passa por cima, vai e volta, e o coice
  o solta.

Todos `multi`, cancelam no supremo, último acerto `big 2`; leve 110–135, chute 125–150.

## Supremo: O MONÓLITO (`CINE.mltMonolito`, 300 quadros, 278)

1. Abertura (10): ele bate as palmas; o mala se desfaz em contas que sobem; o rival fica LEVE e flutua.
2. As contas formam um anel em volta do rival; as três contas-mestras viram lajes que o prensam (26, 28, 30).
3. Ele mergulha as mãos no chão e **arranca o monólito**: uma estela gigante sai do chão atrás dele.
4. O monólito sobe acima do rival; ele vira a mão: PESADO × 3, a Queda (34).
5. O monólito cai em cima (150, crava). Depois afunda no chão e as contas voltam ao mala em fila.

## IA

Arma o palco de longe (Laje Arrancada sem laje, Poço no meio da distância); com laje pairando perto do rival, derruba
(Mão que Pesa ou Chuva de Pedras); rival LEVE no ar: busca a Queda (Mão que Pesa de longe, Mó que Cai de perto no ar);
antiaéreo com Pena que Sobe; rival PESADO e perto: rasteiras e combos; rival na guarda: Prensa; barra cheia e perto:
supremo. Plano `zoner`, alcance 130, distância 240.

## Ajustes da obra (registro)

- **Equilíbrio** (a primeira versão dava 68% no nível 4 e 84% no 8): saiu o quique grátis do PESADO no malabarismo; o
  "sobe ao apanhar" do LEVE ficou só para feitiços; LEVE foi de × 0,6 para × 0,7; a Queda foi de +40/+30% e recarga 150
  para +20/+20% e recarga 240; a Mão que Pesa foi de 56 para 42, com aviso de 18 quadros e recarga 180; as lajes foram de
  26/52 para 22/44; as pedras da chuva de 34 para 28; a Pena que Sobe de 52 para 48; vida de 1080 para 1000.
- **Lajes** maiores (120 × 28), para lerem na escala do jogo.
- **Aura**: os seixos viraram um anel em volta do peito (como o anel de um planeta), com a órbita desenhada; as
  contas-mestras ficaram maiores e sempre um pouco acesas; a pedra da palma tem grãos girando em volta.
- **Revisão independente** (`out/magos/monolito/revisao/revisao.md`): prender o rival virou pedido (`F.mltHold`) cumprido
  pelo núcleo no `projStep`, depois dos dois lutadores (slot 0 e 1 dão o mesmo quadro, sem tolerância); a laje parada e o
  poço antes da implosão viraram entidades sólidas estacionadas fora do palco com o dono trocado (lição 2), com tipo
  próprio (`mltLajeP`, `mltPocoP`); a IA do monge lê um retrato feito no núcleo; a semente das lajes é um contador do
  dono; a coluna da Mão que Pesa não guarda função no estado e mostra o bloco 重 descendo; o Pêndulo gira por cima do
  monge e chuta uma laje (quatro acertos contra o `monk` também); o supremo ficou centrado e o monólito voa e cai deitado;
  no Rachar a Base o rival fica preso no chão; as cordas recomeçam penduradas quando o corpo salta de lugar na troca de
  round.
- **Segunda revisão** (`revisao2.md`): a caixa das peças paradas (`mltLajeP`, `mltPocoP`, núcleo) fica sempre fora do
  palco, também no quadro da troca de tipo (antes, nesse quadro, a laje virava "parede do rival" e podia absorver o golpe
  do próprio monge); o rótulo e o glifo 重 não sobem mais até a barra de cima; no Pêndulo, a subida rápida leva a
  velocidade de verdade (até 1000) para a câmera abrir antes, sem mudar o caminho do rival.
