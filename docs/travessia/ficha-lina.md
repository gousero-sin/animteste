# Lina, a Mensageira das Pipas

[Travessia](plano.md) · ficha de projeto 4/7 · MoveGo 5.0 · metas de protótipo.

## 1. Identidade

`lina` · `lna` / `LNA_` · LINA · 鸢 · LENDAS (`lendas`) · Planície da Tempestade (`storm`) · `rush`.

Lina leva cartas de uma margem à outra quando a cheia derruba a ponte. Na luta, sobe com a pipa recolhida,
deixa a queda esticar a linha e abre a armação de repente. O jogador escolhe em que altura atravessar o espaço.
Quanto mais espera, mais comprida fica a rasante e mais perto está o chão.

| Vida | Peso | Escala | Andar frente / trás | Corrida | Impulso vertical | Saltos | Gravidade | Limite de queda |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 900 | 0,84 | 0,96 | 270 / 225 | 680 | 1380 | 2 | 3400 | 1600 |

Velocidades em u/s, gravidade em u/s². A vida menor paga a mudança de trajetória. Começar sem arrancada
aérea genérica (`airDashes: 0`) para o jogador precisar escolher entre atacar cedo e esperar a rasante.

## 2. Leitura visual, som e HUD

- Tranças curtas, jaqueta coral `#FA6046`, joelheiras azul-marinho `#183452` e bolsa de cartas lacrada.
  Uma pipa amarela `#FFDA53` dobrada forma um losango estreito nas costas. Ao abrir, duas asas de papel
  marfim `#FFF3CC` aparecem acima dos ombros. De perfil, preservar a linha do rosto e dos pés.
- Rabiola de três laços com `PhysRope`. As varetas abrem com mola, a rabiola atrasa na mudança de direção
  e ultrapassa o ombro ao frear. Uma carta escapa da bolsa na vitória e Lina a agarra antes de pousar.
- A HUD mostra um losango em três estados, fechado, meio aberto e aberto. Ao gastar a rasante, o losango
  vira um envelope riscado até o pouso. Cada limiar estala uma vareta. A abertura tem um assobio direcional,
  o pouso um som seco de papel amassado. A leitura do estado deve funcionar sem áudio e sem depender da cor.

## 3. Mecânica — Linha Esticada

1. Um salto voluntário do chão inicia uma viagem. Enquanto Lina sobe, guardar a maior altura atingida
   (`-F.y`). Quando começar a cair, medir quanto já desceu desde esse ápice. Ler a posição real de Lina,
   sem somar quedas repetidas. Um impulso causado pelo rival ou por um objeto não inicia viagem.
2. `JS` durante a subida ou antes de cair 48 u dá um corte aéreo comum. Entre 48 e menos de 112 u de descida
   libera a rasante curta. A partir de 112 u libera a longa. Exigir pelo menos 40 u de altura restante.
   Se estiver mais baixa, sai o corte comum. O ícone se fecha ao sair da faixa viável.
3. A rasante gasta a viagem ao iniciar. Fixar o sentido que ela encarava. Após quatro quadros de abertura
   vulnerável, avançar a 840 u/s por 7 ou 12 quadros vivos (98 ou 168 u em espaço livre). Durante a abertura
   e a passagem, limitar a queda a 120 u/s, sem fazer Lina subir. Um único acerto bloqueável em cada versão,
   alvo de 44 ou 54 de dano. Sem invulnerabilidade. No primeiro contato, encerrar o avanço especial.
4. Ao tocar parede, receber golpe ou pousar, interromper o avanço. Se errar, prever 14 quadros de recuperação
   no chão quando o pouso cortar a animação. No fim natural, devolver a gravidade normal e desacelerar.
   Uma segunda tentativa no mesmo salto dá o corte comum. Pulo de parede, quique, interrupção ou combo
   aéreo não devolvem a viagem. Novo salto voluntário após pouso e novo round restauram a disponibilidade.
   O segundo pulo (pulo duplo) é um pulo comum: não arma nem devolve viagem. Com a viagem viva, ela continua,
   e a queda segue medida desde o ápice do salto que a armou (o ápice congela no segundo pulo).
5. `JSD` permite desistir da passagem e mergulhar em linha reta antes de ativar `JS`. Gastar a viagem na
   descida. Não cancelar uma rasante já comprometida em mergulho, defesa ou outra rasante.

**Resposta do rival.** Aproximar-se por baixo antes do primeiro estalo, atacar na abertura ou bloquear e
punir o pouso. A trajetória fica travada depois da escolha. A referência é a altura perdida no salto.
Nauta depende de cabo e jatos, Peri gira em torno do rival e o voo de Samael permite permanência no ar.

**Implementação prevista.** Cada round começa no chão, sem viagem ativa. Estado em `F`, com altura,
disponibilidade, sentido e fase. Registrar a intenção em `onStart` e aplicar uma variante pré-compilada
de `JS` em `afterState` como em `yngAfterState`. Conferir `ST.air`, `onLand` e `integrate`
em `src/engine/fighter.js`. Aplicar o limite vertical levando em conta a gravidade que entra após
`afterState`. Não mudar `stats` em tempo de jogo. A rabiola nunca determina a caixa de acerto.

## 4. Especiais e supremo

| Comando | Nome | Função |
|---|---|---|
| `SN` | Carta Selada | Lança uma carta bloqueável de curto alcance e segue a pé para pressionar. |
| `SF` | Correio Expresso | Passada baixa de ombro que alcança quem espera o salto. |
| `SD` | Dobrar o Papel | Agacha, fecha a armação e raspa as canelas com uma vareta. |
| `SU` | Vento de Partida | Abre a pipa de baixo para cima para interceptar saltos, sem armar viagem extra. |
| `SB` | Porte Devolvido | Salta um passo para trás enquanto estende o pé, sem renovar a viagem. |
| `HD` | Selo no Chão | Esmaga o lacre com o calcanhar e derruba o rival próximo. |
| `HB` | Mala Cheia | Gira a bolsa pelas costas e afasta com um golpe de retorno. |
| `JS` | Linha Esticada | Corte simples ou rasante de alcance determinado pela altura perdida. |
| `JSD` | Entrega em Mãos | Fecha a pipa e mergulha com os dois pés, com demora no pouso. |
| `X` | Correio das Nuvens | Uma joelhada confirmada inicia a travessia entre pipas gigantes. |

**Cinemática de `X`.** Meta de 266 de dano total. A primeira joelhada solta um envelope com lacre vermelho.
Lina passa por baixo de três pipas, toca cada uma com um pé e retorna em diagonal junto da carta.
Ao fechar o envelope contra o chão, carimba a cena com um losango. As pipas são elementos da cinemática,
sem entidades persistentes. Testar nos dois cantos e em retrato, com o lacre e o último impacto visíveis.

## 5. Coreografia das dez sequências

| Final | Ideia de três tempos |
|---|---|
| `LC` | **Dobradura** · duas palmas dobram a folha e o cotovelo marca o vinco. |
| `LCF` | **Entrega Rápida** · tapa na bolsa, passo de ombro e carta lançada à queima-roupa. |
| `LCD` | **Papel de Chão** · toca o pulso, baixa com ele e varre com a armação fechada. |
| `LCU` | **Pipa Sobe** · cotovelo por baixo, joelho alto e asa de papel abrindo para o céu. |
| `LCB` | **Endereço Errado** · cede um passo, puxa a alça e devolve a bolsa num arco. |
| `KC` | **Dois Selos** · ponta de cada pé seguida de um calcanhar carimbando o centro. |
| `KCF` | **Ponte Suspensa** · dois passos longos sobre a guarda e voadora de lado. |
| `KCD` | **Rabiola** · toca a canela, gira no joelho e completa a rasteira com a outra perna. |
| `KCU` | **Céu Aberto** · joelho em mola, meia-lua ascendente e bicada de cima para baixo. |
| `KCB` | **Volta do Correio** · corta o avanço, recolhe o pé e estala um coice na volta. |

## 6. IA e aceite individual

A IA busca subir a uma distância em que uma rasante alcance o alvo, escolhe `JS` curto se o rival já
se aproxima e usa `JSD` se ele vier por baixo. Variar com pressão no chão contra antiaéreos. Contar
ativações curtas, longas, erros e punições no pouso. Um corte comum não conta como uso da mecânica.

- [ ] Verificar 47/48, 111/112 u perdidas e 39/40 u de altura. O HUD e a variante iniciada concordam.
- [ ] Medir percurso livre, contato único, mudança de lado, ausência de sustentação infinita e fim no chão.
  Testar parede, quique, lançamento adversário, queda interrompida e cenário com vento.
- [ ] Espelhar os dois slots e Lina contra Lina. Clonar a partida no ápice e na abertura e repetir as entradas.
  Confirmar que o estado de uma pipa independe da outra e que congelar a luta não gasta percurso.
- [ ] Comparar o contorno da pipa com a HUD em retrato e paisagem. A peça não encobre o adversário.
  Cumprir a [matriz e os critérios comuns](plano.md#6-critérios-para-encerrar-cada-entrega).

## 7. Matriz e decisões da implementação

Antes de codificar, detalhar aqui os 49 comandos da [matriz comum](plano.md#7-matriz-comum-dos-49-golpes),
incluindo as versões internas de `JS` em linhas auxiliares. Depois registrar ajustes e medições com as provas.

Valores de partida (preparo, ativo e recuperação em quadros a 60 Hz; dano antes da escala de combo; alcance
em u, da linha do corpo até a ponta da caixa, contra um alvo de pé). "Cancela" lista o que sai do golpe no
contato; "nível" quer dizer o cancelamento comum por nível (leve → chute → pesado → especial).

**Base e aéreos**

| id | nome | preparo/ativo/rec. | dano | alcance | reação | cancela | custo | função |
|---|---|---|---:|---:|---|---|---|---|
| L1 | Carimbo Curto | 5/3/9 | 34 | 95 | leve | L2, nível | — | abertura rápida |
| L2 | Contracarimbo | 5/3/11 | 34 | 100 | leve | LC, nível | — | etapa 2 do leve |
| H | Vareta Cruzada | 9/4/18 | 80 | 140 | empurra | especiais, X | — | punição de média distância |
| HF | Passo de Remetente | 11/4/18 | 74 | 175 (avança 110) | empurra forte | especiais, X | — | aproximação com o ombro |
| HU | Cotovelo de Selo | 7/5/20 | 64 | 105, alto | lança | especiais, X | — | antiaéreo de chão |
| K | Chute de Correio | 7/3/13 | 50 | 125 | médio | K2, nível | — | abertura de chute |
| KD | Rasteira de Joelheira | 8/4/16 | 48 | 135, baixo | derruba | KD2, nível | — | baixo |
| JL | Tapa no Vento | 4/4/10 | 34 | 90 | leve | — | — | cutucão no ar, pouso 5 |
| JK | Joelho de Pipa | 5/5/12 | 46 | 95 | médio | — | — | aéreo de contato |
| JH | Vareta Descendente | 7/4/14 | 62 | 130 | médio | — | — | aéreo forte por cima |
| JLD | Palma ao Chão | 6/até pousar (máx. 14)/— | 44 | 80, para baixo | leve | — | — | mergulho curto, pouso 8 |
| JHD | Carimbo Aéreo | 8/6/14 | 66 | 110, para baixo | quica no chão | — | — | golpe de cima para baixo |
| JKD | Pisão de Rabiola | 6/6/14 | 48 | 70, para baixo | quica Lina | — | — | pisão; o quique encerra a viagem |

**Especiais e supremo**

| id | nome | preparo/ativo/rec. | dano | alcance | reação | cancela | custo | função |
|---|---|---|---:|---:|---|---|---|---|
| SN | Carta Selada | 10/projétil 24 q/20 | 52 | ~290 (carta a 760 u/s) | médio, bloqueável | X | — | carta de curto alcance; Lina segue a pé |
| SF | Correio Expresso | 8/8/18 | 70 | ~150 (corre 820 u/s, postura baixa) | empurra | X | — | passada baixa de ombro contra quem espera o salto |
| SD | Dobrar o Papel | 9/4/20 | 60 | 150, baixo | tropeço | X | — | agacha, fecha a armação e raspa as canelas |
| SU | Vento de Partida | 6/6/22 | 72 | 110, de baixo para cima | lança | X | — | abre a pipa e intercepta saltos; Lina fica no chão (não arma viagem) |
| SB | Porte Devolvido | 5/5/16 | 56 | 110 (recua 150) | empurra | X | recarga 40 q | salto curto para trás com o pé estendido; não renova viagem |
| HD | Selo no Chão | 14/4/22 | 80 | 115, baixo | derruba | X | — | o calcanhar esmaga o lacre e derruba quem está perto |
| HB | Mala Cheia | 10/5/20 | 76 | 150 | afasta (empurrão longo) | X | — | a bolsa gira pelas costas e volta batendo |
| JS | Linha Esticada (corte comum) | 5/4/14 | 42 | 120 | médio | — | — | corte com a pipa dobrada (subida, antes de 48 u, abaixo de 40 u ou viagem gasta) |
| JSD | Entrega em Mãos | 6/até pousar (máx. 20)/— | 64 | mergulho a 63° (560/1150 u/s) | médio | — | — | fecha a pipa e mergulha com os dois pés; gasta a viagem; pouso 12 |
| X | Correio das Nuvens | 8/4/34 | 266 no total | 115 | cinemática | — | 100 de barra | joelhada; confirmada, a travessia entre três pipas gigantes |

**Direcionais e etapa 2**

| id | nome | preparo/ativo/rec. | dano | alcance | reação | cancela | custo | função |
|---|---|---|---:|---:|---|---|---|---|
| LF | Envelope em Riste | 7/3/12 | 40 | 125 (passo 40) | leve | LF2, nível | — | estocada com a borda do envelope |
| LU | Palma de Céu | 6/4/13 | 36 | 95, alto | leve, lança pouco | LU2, nível | — | palma que sobe |
| LD | Toque de Joelheira | 5/3/11 | 32 | 100, baixo | leve | LD2, nível | — | cutucão baixo |
| LB | Recuo de Carteiro | 7/3/12 | 38 | 105 (recua 40) | leve | LB2, nível | — | costas da mão recuando |
| KF | Passada Longa | 9/4/14 | 56 | 160 | médio | KF2, nível | — | chute lateral com passo |
| KU | Meia-Lua de Pipa | 8/5/15 | 54 | 110, alto | lança pouco | KU2, nível | — | meia-lua ascendente |
| KB | Coice de Mula | 10/3/16 | 60 | 140 | empurra | KB2, nível | — | vira e dá o coice |
| LF2 | Segundo Envelope | 5/3/12 | 30 | 115 | leve | LCF, nível | — | etapa 2 |
| LU2 | Palma Alta | 5/3/12 | 30 | 100 | leve | LCU, nível | — | etapa 2 |
| LD2 | Raspão de Canela | 5/3/12 | 28 | 105, baixo | leve | LCD, nível | — | etapa 2 |
| LB2 | Alça Puxada | 6/3/12 | 30 | 105 | leve | LCB, nível | — | etapa 2 |
| K2 | Ponta do Pé | 6/3/13 | 38 | 125 | médio | KC, nível | — | etapa 2 |
| KF2 | Passo Sobre a Guarda | 7/3/13 | 40 | 140 | médio | KCF, nível | — | etapa 2 |
| KD2 | Rasteira Dupla | 7/3/13 | 36 | 135, baixo | médio | KCD, nível | — | etapa 2 |
| KU2 | Joelho em Mola | 6/3/13 | 40 | 100 | médio | KCU, nível | — | etapa 2 |
| KB2 | Recolhe o Pé | 7/3/13 | 40 | 130 | médio | KCB, nível | — | etapa 2 |

**Combos fluidos** (três toques numa animação só; o último com `big: 2`; todos cancelam em X no fim)

| id | nome | preparo/ativo/rec. | dano | alcance | reação | cancela | custo | função |
|---|---|---|---:|---:|---|---|---|---|
| LC | Dobradura | 6/26/16 | 30+30+55 | 110 | último empurra | X | — | duas palmas dobram a folha, o cotovelo marca o vinco |
| LCF | Entrega Rápida | 6/28/16 | 28+32+60 | 130 | último na parede | X | — | tapa na bolsa, passo de ombro, carta à queima-roupa |
| LCD | Papel de Chão | 6/28/16 | 28+30+58 | 120, baixo | último derruba | X | — | toca o pulso, desce com ele, varre com a armação fechada |
| LCU | Pipa Sobe | 6/28/18 | 30+34+58 | 110, alto | último lança | X | — | cotovelo por baixo, joelho alto, asa de papel abrindo para o céu |
| LCB | Endereço Errado | 6/30/16 | 28+30+60 | 120 | troca de lado | X | — | cede um passo, puxa a alça e devolve a bolsa num arco |
| KC | Dois Selos | 7/28/16 | 32+32+66 | 130 | último derruba | X | — | ponta de cada pé e o calcanhar carimbando o centro |
| KCF | Ponte Suspensa | 7/30/18 | 34+36+68 | 160 | último na parede | X | — | dois passos longos sobre a guarda e voadora de lado |
| KCD | Rabiola | 7/28/18 | 32+34+66 | 140, baixo | último derruba | X | — | toca a canela, gira no joelho e varre com a outra perna |
| KCU | Céu Aberto | 7/30/18 | 34+38+68 | 120, alto | último quica no chão | X | — | joelho em mola, meia-lua ascendente e bicada de cima |
| KCB | Volta do Correio | 7/30/18 | 34+36+70 | 140 | troca de lado | X | — | corta o avanço, recolhe o pé e estala um coice na volta |

**Linhas auxiliares (ocultas) e respostas automáticas**

| id | nome | preparo/ativo/rec. | dano | alcance | reação | cancela | custo | função |
|---|---|---|---:|---:|---|---|---|---|
| JS~C | Linha Esticada — rasante curta | abertura 4/avanço 7/24 | 44 | 98 de percurso + caixa | médio, bloqueável, um acerto | — | gasta a viagem | entra no lugar de `JS` com 48 a <112 u de queda e ≥ 40 u de altura |
| JS~L | Linha Esticada — rasante longa | abertura 4/avanço 12/24 | 54 | 168 de percurso + caixa | médio, bloqueável, um acerto | — | gasta a viagem | entra no lugar de `JS` com ≥ 112 u de queda e ≥ 40 u de altura |
| (pouso) | pouso da rasante | — | — | — | — | — | — | o pouso corta a recuperação: 14 quadros se errou ou foi bloqueada, 9 se acertou |
| (fim) | fim natural da rasante | — | — | — | — | — | — | depois do avanço a gravidade volta e o avanço desacelera (2400 u/s²) |

**Contratos de estado** (`F`, reiniciados a cada round, menos `lnaCnt`, que conta a partida inteira): `lnaTrip` (0 sem viagem, 1 viva, 2 gasta até o pouso),
`lnaApex` (maior `-F.y` da viagem), `lnaDir` (sentido fixado na abertura), `lnaIntent` (faixa lida em `onStart`),
`lnaSwapAt` (`F.mvAt` da troca aplicada), `lnaStop` (avanço encerrado por contato ou parede), `lnaWas` (estado do
quadro anterior, para reconhecer `prejump → air`), `lnaVy` (velocidade vertical esperada, para reconhecer
impulso de fora), `lnaJ2` (o segundo pulo aconteceu: o ápice fica congelado), `lnaJumpsP` (pulos no quadro
anterior) e `lnaCnt` (curtas, longas, erros, punições no pouso e segundos pulos, para a IA e o equilíbrio).

### Decisões

- **Pipa nas costas.** Em `lnaKiteGeo` a pipa dobrada ficava escondida atrás do tronco; o losango agora sai um
  pouco para trás e passa do ombro (`cb = -tw·(1,32 − 0,37·abertura)`), visível de perfil e de frente.
- **Supremo.** Pipas gigantes 140×190, base 150 u acima do chão. Câmera: plano conjunto até 20, depois segue Lina
  no alto (`attacker`, 0,62) até 116, a vítima na diagonal e o plano conjunto no fecho e no carimbo; o fim volta a
  Lina. A travessia termina 190 u atrás do rival (antes 72–96): o envelope (meia largura 150) e o losango (raio 96)
  não cobrem mais Lina. Conferido em paisagem, nos dois cantos e em retrato (revisão de 15/12). Dano 266.
  Segunda revisão: no quadro 0 (hitstop da joelhada) a câmera fica em Lina, abrindo para 0,8, e a trilha dela segura
  6 quadros no lugar (a câmera mira 6 quadros à frente; antes o alvo era o meio do caminho e, como a posição chega
  antes do zoom, Lina ficava na borda do retrato no canto). No fecho e no carimbo, 0,85 e 0,9, para o envelope caber
  no retrato. Conferido em retrato nos dois cantos e no centro, e em paisagem.
- **HUD.** O losango fica na margem de fora do medidor e a régua de queda logo abaixo; antes era cortado na borda
  de baixo da tela. Os quatro estados leem nos dois lados.
- **Pouso.** Blend `air>land` 4 e `attack>land` 7: as mãos saltavam 47 u no pouso de `JSD` e da rasante, agora ≤ 29.
- **IA.** O gancho não pede o supremo (fica com o cérebro comum). `poke` = `K, KB, KF, L1, LF`, `range` 150.
  Revisão de 15/12: SU, SB, SN e HB eram sorteados a cada quadro antes da defesa. Agora há uma decisão a cada 10
  quadros, nunca com o rival atacando (salvo em recuperação): SU contra quem salta, SB contra quem corre, SN de longe
  com o rival no chão, HB só com o rival aberto. No voo, a IA usa o segundo pulo quando a longa não chegaria.
- **Pulo duplo (pedido do usuário em 15/12/2026, jogando: "estão só com 1 pulo").** `maxJumps` 1 → 2. O segundo pulo
  não arma nem devolve viagem; com a viagem viva ela continua e o ápice congela (`lnaJ2`), então a queda segue medida
  do ápice do primeiro salto. Evento `lnaJump2` (sopro e chicote da rabiola). Testes em `tests/lina-revisao.test.mjs`.
- **Alcance dos normais (revisão de 15/12).** A mudança de avanço de 14/12 foi desfeita: ela mudava a coluna de
  alcance da ficha. Medido como a ficha define (linha do corpo até a ponta da caixa, contra Iara parada,
  `out/travessia/lina/alcance-ficha.txt`): L1 99, L2 107, H 144, HF 182 (avança 110), LD 101, LB 103 (recua 43, sem
  passo à frente), HB 151, K 127, KD 136, KF 159, KU 109, KB 140. Os chutes KD, KB, KF e KU, que estavam abaixo,
  ganharam passo e caixa.
- **Alcance "alto" (HU e LU; segunda revisão, 15/12).** Na coluna de alcance, "alto" quer dizer que o número é medido
  do ombro de Lina (linha central, coxa + canela + tronco = 142 u acima do chão) até o canto mais distante da caixa,
  para a frente e para cima, e não na horizontal contra alvo de pé. Assim: HU 102 (ficha 105) e LU 94 (95). Na
  horizontal, contra Iara de pé, os dois dão 81 e 79: a caixa sobe (topo a 208 e 192 u) em vez de ir à frente. O HU
  ainda alcança Iara com os pés a 180 u do chão, coisa que L1, H e KU não fazem
  (`out/travessia/lina/alcance-alto.txt`; o teste de alcance em `tests/lina-revisao.test.mjs` mede assim).
- **Trança de cá (segunda revisão, 15/12).** Ela é desenhada depois da cabeça; recuando e em giros cruzava a orelha e a
  bochecha. Na faixa da cabeça, nenhum nó passa de 0,55 raio atrás do centro, no eixo do rosto da própria cabeça
  (posição e posição anterior andam juntas, sem virar velocidade). Medido no eixo da cabeça, numa partida inteira
  contra a IA: 0 quadros à frente do centro (antes 19%, 0,5% bem no rosto). A conta horizontal do revisor ainda marca quadros em giros
  (KB, malabarismo, cinemática), onde a cabeça está virada e o "à frente" horizontal é a nuca
  (`out/travessia/lina/tranca-rosto.txt`).
- **Rabiola (revisão de 15/12).** O arrasto entrava como empurrão fixo por quadro (~3400 u/s²) e virava vara a 75°
  andando. Agora o vento e o arrasto são aceleração pequena, a corda tem passes extras de distância e, num salto
  grande da âncora (giro, round), arrasta junto a parte do salto acima de um segmento. Ângulo médio contra a
  vertical: andando 28° (antes 75°), correndo 36° (78°), recuando 23°. Esticada medida antes do corte de segurança
  (agora em 1,25×): ≤ 1,03× andando e nenhuma acima de 1,15× numa partida inteira; o teste mede essa.
- **Pulo e pipa nas costas.** Subida esticada (braço da frente para o alto), ápice encolhida com os braços abertos e
  queda com as pernas estendidas e os braços altos. A pipa dobrada ficou mais larga (`wing = tw·(0,9 + 1,74·o)`),
  um losango amarelo legível na silhueta; aberta, o tamanho é o mesmo.
- **`lnaCnt`** conta a partida inteira (a IA e o equilíbrio leem no fim); o resto do estado volta a cada round.
- **Equilíbrio (N=6, 66 rivais, 792 partidas por medida, depois das correções da revisão).** Vida 900: normal 21,1%
  (semente 300) e 21,0% (911); mestre 27,0% e 23,9%. Só na medida: vida 1050 dá 32,2/30,9 (normal) e 39,3/37,1
  (mestre); vida 1100 dá 35,6/36,7 e 43,8/39,4. Rasante em 69–88% das partidas, assinatura em 58–77%. **Fora da
  faixa 40–60%; a vida é decisão do usuário.** Ablação (N=3, semente 300, normal): base 20,5%, sem pulo duplo 20,7%,
  gancho só com o pulo 21,0%; a volta do alcance à ficha custou ~5 pontos.
