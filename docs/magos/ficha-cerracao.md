# Ficha: Cerração, o Monge Feiticeiro da Névoa (`cerracao`, prefixo `crr`, motor 4.5)

Variante feiticeira do Monge da Névoa (`nevoa`), na aba MONGES ao lado dele, casa `temple`. Plano:
`docs/plano-monges-feiticeiros.md`. Ficha de registro (5/12/2026); o construtor segue sem esperar aprovação.

## Conceito

O mesmo monge do Templo Nevado que deixou a sombrinha e a chaleira e pegou o **turíbulo**: um incensário de bronze
numa corrente, que balança e exala névoa. Ele não muda o próprio corpo (isso é o `nevoa`): ele **põe a névoa no palco**
e luta de dentro dela. As mãos, as serpentes e as garças de névoa nascem dos bancos, não da mão dele; dentro da névoa
ele se desfaz e reaparece em outro ponto dela; o rival que entra num banco denso fica **Perdido**.

## Visual (o mesmo monge, outra disciplina)

Fica do original, copiado e adaptado com o prefixo `crr`: rosto, idade, altura, corpo em S, cabelo prata até a cintura
(7 mechas `PhysRope` que desfiam em névoa), véu de gaze do nariz ao queixo, túnica cruzada de ardósia, mangas largas
presas por faixas anil, faixa anil na cintura, mala de 18 contas com física, pés e canelas enfaixados, selo 霧 nas
costas. Muda:
- **Turíbulo** (no lugar da sombrinha): bronze escuro com tampa vazada, corrente de 9 elos com física própria presa à
  mão da frente (arma `sigil` do rig: `pl` = comprimento da corrente, `pa` = ângulo; `pl` 0 = pendurado, só física).
  Exala névoa o tempo todo; nos feitiços a fumaça engrossa (`aux`).
- **Ofudas** (no lugar da chaleira): três talismãs de papel presos na faixa, atrás do quadril, com o glifo 霧 em tinta,
  em `PhysRope` (tremulam, chicoteiam no golpe).
- **Marcas nos antebraços** que acendem em anil quando ele conjura (`glow`), e a **mala** vira o medidor da névoa (as
  contas acendem com a densidade somada dos bancos).
- Os bancos: massa baixa de névoa ardósia-azulada com contorno de tinta e borda de cima clara, um círculo de selo no
  chão com cinco marcas (a densidade). Corpo do banco atrás dos lutadores; fiapos baixos na frente das canelas. Lê no
  templo claro e no palco escuro.

## Mecânica: Banco de Névoa (`F.crrBanks`)

- Até **3 bancos** no palco, cada um `{ x, w, d }`: centro, meia-largura 70–230, densidade 0–100. O quarto substitui o
  mais ralo.
- **Fazer névoa**: `SD` *Exalar a Cerração* (banco a 210 à frente, +65, meia-largura 120), `HD` *Incensar o Chão* (em
  volta dele, +55, 150), `JSD` *Cair em Névoa* (onde ele pousa, +45, 110), golpes pesados do turíbulo que acertam (+10
  no ponto do acerto, ou banco novo de 25 e 80), o fim dos combos fluidos (+20 no rival) e o supremo. Banco novo que
  encosta em outro se junta a ele.
- **Desfaz**: −1 a cada 24 quadros (não enquanto ele está dentro: o turíbulo alimenta). O rival dispersa: contato dele
  (acerto ou defesa) dentro do banco −10; projétil dele dentro −0,8 por quadro; correndo ou no dash dentro −0,3 por
  quadro. **Vento e fogo** (`wind`, `vendaval`, `storm`, `lava`, `pirra`, `infernal`, `pavio`, `huli`, `dormam`,
  `samael`, `nevoa`) dispersam ×2,5.
- **Perdido** (simulação, decidido no `projStep`, depois dos dois lutadores, igual nos slots 0 e 1): rival com os pés
  num banco de densidade ≥ 30 (e abaixo de −170 de altura). Ele **não se vira sozinho** (`noTurnT`; continua perdido 12
  quadros depois de sair) e **só defende o que vem pela frente**: golpe ou criatura de névoa do monge que vem pelas costas
  não se defende nem se apara. **Tem saída** (revisão): o primeiro golpe pelas costas acorda o rival (vira-se na hora e
  fica 90 quadros sem se perder); 60 quadros perdido seguidos acordam sozinho (120 quadros sem se perder); segurar a
  direção do monge 24 quadros, livre (fora de atordoamento e de golpe), acha o rumo (90 quadros sem se perder). A
  contagem do rumo recomeça quando o monge some no Desfazer e quando reaparece: o pesado emendado nas costas ainda morde
  quem defende segurando a direção.
- **Passo Velado**: dentro do próprio banco (≥ 20), o dash e o recuo dele são intangíveis do começo ao fim.
- **Desfazer na Cerração** (`SB`): dentro de um banco (≥ 20), ele some (intangível 1–13) e reaparece no quadro 14: nas
  costas do rival se o rival está num banco (com ele encostado na parede, do outro lado, de frente), senão na ponta do
  banco mais longe. Rasga o banco que deixou (−25); a névoa
  que o refaz acerta em volta (18). Pode emendar qualquer golpe do 14 ao 26. Fora da névoa: *Passo de Bruma*, um recuo que deixa um banco ralo (30) onde ele
  estava.
- Posição do rival nos golpes dele: sempre a do fim do quadro anterior (`O.hist`), igual nos dois slots.

## Os 49 golpes

| id | nome | resumo |
|---|---|---|
| `L1` `L2` | Brasa do Turíbulo · Segunda Brasa | o turíbulo pica na corrente curta (30, 32) |
| `H` | Pêndulo do Turíbulo | pêndulo na corrente longa (64), +10 de névoa |
| `HF` | Corrente Lançada | turíbulo reto na corrente toda (62, `wb`), +10 |
| `HU` | Coluna de Incenso | coluna de fumaça que lança (56) |
| `HD` | Incensar o Chão | roda o turíbulo: banco em volta, estouro (30) |
| `HB` | A Mão que Puxa | rival na névoa: mão de névoa o puxa (36); fora: a corrente fisga (34) |
| `K` `KD` | Pé de Cerração · Rasteira de Bruma | 46 · 50 (`kd`) |
| `KF` `KU` `KB` | Pé que Atravessa · Chute da Garça · Calcanhar Velado | 50 · 52 (lança) · 56 |
| `LF` `LU` `LD` `LB` | Passo de Fumaça · Palma de Incenso · Brasa no Tornozelo · Volta da Corrente | 36 · 38 · 30 · 38 |
| `SN` | Mão da Cerração | mão de névoa sobe do banco (atrás do rival se ele está nele): 40; sem banco, do turíbulo: 30 |
| `SF` | Serpente de Névoa | nasce no ponto de névoa mais perto do rival (a pelo menos 130 dele) e corre rente (36; +14 se nadou 40 na névoa) |
| `SD` | Exalar a Cerração | banco à frente; a onda baixa acerta (14) |
| `SU` | Voo da Garça | sobe com a garça (28 + 36, intangível 1–6); rival sobre banco: outra garça sai dele (24) |
| `SB` | Desfazer na Cerração | o teleporte na névoa (acima) |
| `JL` `JK` `JH` | Brasa no Ar · Pé de Garça · Turíbulo que Cai | 34 · 42 · 58 (`gb`) |
| `JLD` `JHD` `JKD` | Brasa Vertical · Turíbulo em Queda · Pisão de Garça | 36 · 60 (`gb`, banco no pouso) · 52 |
| `JS` `JSD` | Garça que Mergulha · Cair em Névoa | garça em diagonal (32) · vira névoa e cai (22, banco) |
| etapas 2 | Mais Fumaça, Brasa Rasteira, Palma que Sobe, Corrente que Volta, Segundo Pé, Pé que Avança, Rasteira Dupla, Garça Alta, Calcanhar de Volta | 28–42 |
| `X` | Cerração Total | supremo (abaixo) |

## Dez combos fluidos (o último acerto põe +20 de névoa no rival)

| combo | nome | dano | coreografia |
|---|---|---|---|
| `LC` | Mãos do Incenso | 112 | três brasas e a mão gigante sobe do chão e esbofeteia (`big 2`) |
| `LCF` | Serpente que Abraça | 120 | a serpente se enrola no rival enquanto ele avança; aperto final (`wb`) |
| `LCD` | Raízes de Névoa | 116 | duas brasas baixas; mãos agarram os tornozelos e puxam (`kd`) |
| `LCU` | Voo da Garça Branca | 118 | a garça leva o rival para cima; o turíbulo crava de cima (`gb`) |
| `LCB` | Atrás da Cerração | 118 | ele se desfaz e reaparece nas costas; termina do outro lado |
| `KC` | Turíbulo em Roda | 134 | chutes com o turíbulo orbitando o corpo |
| `KCF` | Cortejo de Garças | 138 | três garças voam junto da voadora (`wb`) |
| `KCD` | Maré de Cerração | 140 | três ondas de névoa rasteira; a última senta |
| `KCU` | Dragão de Incenso | 140 | a serpente sobe em espiral com o rival; chute para baixo |
| `KCB` | Mil Mãos | 130 | de costas; as mãos seguram, o calcanhar manda embora |

## Supremo: Cerração Total (`CINE.crrShroud`, 300 quadros, ≥ 260)

Abertura: o turíbulo em roda pega o rival (20). Ergue o turíbulo e a névoa inunda o palco (grade fria). Três mãos
saem da névoa (14 + 16 + 18), duas serpentes apertam (24 + 28), cinco garças mergulham (5 × 10), ele se desfaz e
reaparece nas costas; a névoa inteira se condensa numa serpente de incenso que desaba (100, `wb`, mais
`floor(densidade somada / 15)` até 20). Total 270 a 290. Depois: um banco de 60 em volta do rival.

## IA

`aiHook`: sem névoa, exala (`SD`) a média distância ou incensa (`HD`) de perto; rival na névoa: mão (`SN`) e serpente
(`SF`); rival Perdido e ele num banco: `SB` e emenda o pesado nas costas; anti-aéreo `SU`. Mede-se o uso da mecânica
(qualquer banco criado ou feitiço de névoa) por partida nos níveis 4 e 8.

## Registro da obra (o que mudou da ficha ao construir)

- Vida 880 (a ficha previa 900): com 900 o equilíbrio deu 56–57% nos níveis 4 e 8; com 880, 52,7–55,7%.
- O rival "corta" a névoa também com o golpe ativo que erra (−1,2 por quadro dentro do banco), não só com o contato.
- Os combos seguram o rival por pedido cumprido no gerente (`crrApplyReq`) e leem o rival do quadro anterior: é o que
  deixa a mecânica e os dez combos iguais com o monge no slot 0 ou no 1.
- A serpente nasce a pelo menos 130 do rival (90 não dava tempo de nadar 40 na névoa antes de acertar).
- As criaturas que seguram (a mão, a garça) acertam uma vez e continuam vivas até o fim da animação (não somem no
  contato); a mão já está de pé no primeiro quadro ativo (sobe nos 4 últimos quadros do aviso).
- Os bancos são desenhados como faixas de névoa no estilo *kasumi* (a névoa das pinturas do templo), não como bolhas.
- **Revisão** (`out/magos/cerracao/revisao/revisao.md`): o Perdido ganhou as três saídas acima (antes o rival que só
  defendia tomava 83 de dano por segundo num laço sem fim; agora 5/s). O `SB` com o rival na parede reaparece do outro
  lado dele, de frente, quando o ponto nas costas cola nele (`crrLado` no lugar do `sgn(0) = 1` em todo lado e direção);
  o reaparecer acontece no gerente, depois dos dois lutadores. A vida ficou em 880 (equilíbrio 45,3–49,7% nos níveis 4
  e 8 depois da mudança).
- Segunda revisão: rumo em 24 quadros com o rival livre, recomeçando no Desfazer; desempate do rumo com `crrLado`.
  A garça tem cinco primárias e quatro secundárias separadas por asa, pontas escuras que desfiam; os braços das mãos
  dobram no cotovelo, afinam até o punho e nascem de uma fumaça que sobe, sem base reta. Os rótulos no mundo têm teto
  na tela (abaixo do relógio da HUD), cada um na sua linha.
- Vista: no teleporte e nos saltos da cinemática o corpo, o pano, as cordas e a corrente recomeçam no lugar novo; o pano
  desce da fixação com no máximo 1,1 vez o elo (e a fixação acompanha na pausa de impacto); a corrente do turíbulo é
  FABRIK de elos exatos nos quadros ativos. A mão de névoa tem palma, quatro dedos de três falanges e polegar; a serpente
  tem cabeça de dragão de incenso (chifres, boca aberta com brasa, bigodes) e crina no dorso. As baforadas ficam atrás
  dos lutadores. O L1 e o K voltam à guarda 3 a 4 quadros antes do fim (o pé não escorrega ao entrar no `idle`).
