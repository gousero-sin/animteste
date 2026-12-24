# Ficha: Yǒng, o Soldado de Terracota (`yong`, prefixo `yng`, motor 5.0 MoveGo)

Pedido do usuário em 6/12/2026: "vamos fazer um novo personagem para ele" (para o motor 5.0). Entre quatro conceitos, o
usuário escolheu o **soldado de terracota**: guerreiro de barro em peças; golpe forte arranca um braço ou a cabeça, que
ele lança como projétil e chama de volta para se remontar (recurso: Integridade). Primeiro lutador feito para o MoveGo:
**as peças dele são corpos físicos de verdade dentro da partida** (a física decide onde o braço cai, como a cabeça rola
e quem é atingido na volta). Ficha escrita pelo coordenador; o construtor completa a §9 (tabela dos 49) antes de
construir e registra aqui o que mudar.

## 1. Conceito

Um soldado do exército de barro enterrado com o primeiro imperador. Dois mil anos de pé na cova, até a brasa do forno
que o cozeu acordar dentro dele. O corpo é oco, de barro queimado, montado em peças presas por pinos de bronze e
cordões de seda vermelha. Ele não tem medo de perder um braço: manda o braço na frente e chama de volta.

- Nome no jogo: **Yǒng, o Soldado de Terracota**; curto **YONG** (sem o acento tonal, que a fonte da HUD pode não ter;
  confira na captura e use **YǑNG** se couber); glifo **俑** (a estatueta funerária).
- Aba: **LENDAS** (com Iara e Raposa). Cenário de casa: **`necropole`** (a tumba). Plano de luta: decidir pelos dados
  (provável `zoner`: as peças controlam o espaço).
- Referências de qualidade: Iara (`tide`), Monge do Vento (`wind`) e Destiny (`destiny`), mais Koi e Kane no 4.5
  (regra do projeto). Padrão de riqueza: Rōnin e Mestre das Marionetes (desenho de 26 a 34 KB, roupa e silhueta
  próprias, aparelho com física, efeitos próprios, dez combos com coreografia única).

## 2. Visual

- **Silhueta:** infantaria pesada de armadura de lamelas. Atarracado e sólido (escala ~1,05, ombros largos, pescoço
  grosso), pernas firmes com caneleiras, botas de bico virado. Nada de stickman fino: é uma estátua que anda.
- **Barro:** base terracota `#a65a3a`, sombra `#6e3a26`, luz `#d08a62`; manchas de poeira cinza `#8c8378`; contorno de
  tinta escura (`#1a0f0a`) e fio de luz quente nas bordas (leitura em fundo claro e escuro, a 100% e a 30%).
- **Restos de pintura original** (lascados, desbotados): cinábrio `#b8322a` na gola e na faixa, púrpura Han `#5b3f8c`
  nos frisos da armadura, malaquita `#3f7d5c` nos punhos. Pouco, em lascas: é barro com memória de cor.
- **Armadura:** colete de lamelas (fileiras de plaquinhas retangulares com rebites de bronze), ombreiras de placas, e
  a **saia de placas** pendurada da cintura (pano físico: fileiras de placas que balançam e batem).
- **Cabeça:** rosto sereno e único (as estátuas de verdade têm rostos individuais), bigode curvado nas pontas,
  cavanhaque curto, olhos amendoados; **coque lateral** do lado direito preso com fita vermelha (a fita tem física).
- **Juntas:** anéis de bronze (`#a8803a`, verdete `#4f9a86`) no pescoço, ombros, cotovelos e joelhos, enrolados em
  **cordão de seda vermelha** (`#c8282e`). Quando uma peça voa, o cordão desenrola do encaixe e risca o ar atrás dela;
  na volta, o cordão estica e puxa.
- **Por dentro:** oco, com a **brasa do forno** (núcleo `#ffb347`, borda `#ff6a2a`). Ela aparece pelas rachaduras,
  pelos encaixes vazios (anel aceso no ombro sem braço) e no pescoço sem cabeça (uma chama baixa com fumaça de forno).
- **Rachaduras:** linhas de fissura desenhadas em cada peça, em três níveis; no terceiro, a fissura brilha por dentro.
- **Sem arma na mão.** O aparelho físico dele são as próprias peças (física do MoveGo na simulação), a saia de placas e
  os cordões. As armas do exército (bestas, lanças, a alabarda *ge*, o carro) aparecem no supremo.

## 3. Mecânica: PEÇAS (simulação, determinística, simétrica)

### 3.1 As peças
Três peças soltam: **braço da frente** (`armF`: braço, antebraço e mão), **braço de trás** (`armB`) e **cabeça**
(`head`). Cada uma tem um estado: **presa**, **voando**, **no chão** ou **voltando**.

- **Física:** um `MoveGoWorld` por lutador na simulação, com até 7 corpos (cada braço é uma cadeia de 3 cápsulas com
  cotovelo e pulso, a cabeça é um corpo-raiz próprio, `addBody({ root: true })`). O estado é um `Float64Array` guardado
  no próprio lutador (o replay copia `M` com `structuredClone`, que preserva o array); a cada quadro,
  `MoveGoWorld.adopt(F.<estado>, 7, 4)` volta a operar sobre ele. Só `mg-math.js` dentro dela (nada de `Math.sin`,
  `Math.random`). Chão y = 0; as paredes do mundo são simétricas (`|x| = wall`): converta as coordenadas do palco se o
  centro não for 0. Juntas internas da peça soltas, sem servo (a peça cai mole e rola).
- **Acerto da peça:** cápsulas das peças contra as hurtboxes do rival, calculado na simulação (`afterState`/`projStep`,
  que rodam depois dos dois slots: lição de simetria). Só acerta acima de uma velocidade mínima (~6 u/quadro) ou
  **voltando**; o dano escala com a velocidade. Ao acertar, a peça quica no rival com a troca de impulso da física.
- **Peça no chão:** inerte. O rival pode **chutá-la para longe** (qualquer hitbox ativa do rival que toque a peça dá um
  impulso nela). Yǒng, passando por cima da própria peça sem estar golpeando, **pega do chão** e encaixa (10 quadros).
  Peça esquecida no chão por 600 quadros volta sozinha, devagar e sem dano (ele nunca fica aleijado para sempre).
- **Entidades:** peça parada no chão não pode ser projétil (lição §2 de `LICOES-LEVA1.md`: a IA rival bloqueia e pula à
  toa). Se precisar de projétil para a IA rival enxergar a peça perigosa, só enquanto ela voa rápido ou volta.

### 3.2 Lançar (voluntário)
- **SN — Punho do Exército:** dispara o braço da frente reto, com a mão à frente (~14 u/quadro, um pouco para cima,
  girando). Dano base 70 na velocidade cheia. Sem o braço da frente, sai o de trás; sem os dois, sai a cabeça.
- **SU — Morteiro:** atira o braço de trás num arco alto (vx ~6, vy ~−22) que cai sobre o rival: antiaéreo e ataque de
  cima. Dano base 80, quica no chão.
- **SD — Cabeça Rolante:** tira a cabeça e a lança rolando rente ao chão (~11 u/quadro, o atrito faz a cabeça rolar de
  verdade). Golpe baixo, dano 55; acima de 9 u/quadro, derruba.

### 3.3 Chamar de volta — SB, **Chamado do Barro** (a assinatura)
Todas as peças soltas voltam ao mesmo tempo, em linha reta para o encaixe (~20 u/quadro, guiadas, determinísticas),
puxadas pelo cordão vermelho que estica. **Cada peça acerta o que estiver no caminho**: dano 60 por peça e um puxão do
rival em direção a Yǒng. Jogar uma peça por trás do rival e chamar de volta é o coração do kit (o rival apanha pelas
costas e é puxado para o próximo golpe). Recarga: 90 quadros. Ao chegar, a peça encaixa (o desenho usa
`rig.rejoin` em rampa).

### 3.4 Sem a peça (o toco)
- Sem um braço, os golpes daquele braço saem com o **toco** (o anel do ombro): alcance −40%, dano −30%, partida 2
  quadros mais curta. Gere essas versões dos golpes **a partir das de base** (a pose com a mão recolhida ao ombro), para
  as hitboxes saírem certas do `buildRoster`.
- Sem os dois braços: golpes de braço viram ombradas e cabeçadas (ou chutes), os 49 continuam saindo.
- **Sem cabeça:** a hurtbox da cabeça some (o golpe que só pegaria a cabeça passa por cima do pescoço).
- Cada peça fora: −8% de peso (ele voa mais longe ao apanhar) e +6% de velocidade de andar (fica mais leve).

### 3.5 Rachaduras (o rival desmonta)
- Golpe recebido racha a peça mais perto do ponto do golpe (braço da frente, braço de trás, cabeça; o tronco racha só
  no desenho). Níveis 0 a 3: +1 a cada golpe de 60 ou mais naquela peça (ou a cada 90 de dano acumulado nela).
- Com 3 rachaduras, o próximo golpe de 50 ou mais nela, ou uma queda, **arranca a peça**: ela sai voando com o
  impulso do golpe (física) e cai onde cair. Yǒng tem de buscá-la ou chamá-la.
- **HD — Moldar:** ajoelha e amassa barro molhado do chão (segurando): −1 rachadura em todas as peças a cada 40
  quadros; interrompível, vulnerável.
- A HUD mostra as três peças (estado e rachaduras), do tamanho da HUD da Iara.

### 3.6 Desmontar no chão (só apresentação, MoveGo 5.0)
Na vista: ao cair (derrubado), o corpo **se desmonta** de verdade (`body.detach(parte, vx, vy, w)` nas peças: braços,
cabeça e, se ficar bom, as pernas), as peças quicam e rolam; ao levantar, elas **voltam** em rampa (`body.rejoin`).
No nocaute final, as peças ficam espalhadas e a brasa apaga. A simulação não muda com isso. Peça que está solta **na
simulação** não é desenhada no corpo (o desenho usa a peça da simulação); o rig continua com o braço preso por baixo,
para o encaixe na volta ser contínuo.

## 4. Status

Vida ~980, `walkF` ~220, `walkB` ~190, `run` ~520, `weight` ~1,25 (−0,08 por peça fora), um pulo só (é barro;
`maxJumps: 1`, se o equilíbrio aguentar). Golpes de base pesados e um pouco lentos, mas com dano acima da mediana;
compare com a mediana do elenco antes de mexer na IA (lição §1).

## 5. Especiais e golpes de assinatura

- `SN` Punho do Exército · `SU` Morteiro · `SD` Cabeça Rolante · `SB` Chamado do Barro · `SF` **Falange** (avanço de
  ombrada com as placas, armadura de um golpe) · `HD` Moldar · `HB` à escolha do construtor (sugestão: **Muralha de
  Placas**, ergue a saia de placas como escudo e devolve um projétil) · `X` o supremo.
- Golpes de base: socos de punho de barro (o impacto sai como estalo de cerâmica e poeira), ombradas de placa, chutes de
  bota, a alabarda *ge* nunca na mão.
- Dez combos fluidos com coreografia única. Pelo menos três usam as peças: lançar e chamar pelas costas; arremessar a
  cabeça baixa e saltar por cima; o morteiro que cai enquanto ele segura o rival no toco.

## 6. Supremo — **O Exército Enterrado** (≥ 260 de dano)

Ele bate o pé e o chão do palco abre numa cova. Fileiras de soldados de terracota se levantam do pó: arqueiros
ajoelhados disparam uma saraivada de bestas, os lanceiros avançam em falange, um carro de cavalos de barro atravessa o
quadro. No fim, Yǒng lança todas as peças de uma vez e as chama de volta através do rival (cinco passadas), e remonta
com uma cabeçada. O exército desmorona em pó e volta para a cova. Cinemática própria (`CINE.*`, `Supreme.extra.*`).

## 7. Sons

Estalo de cerâmica cozida (golpe), raspar de barro, tilintar de pino de bronze, assobio do cordão de seda, chiado de
brasa, rolar de cabeça de barro no chão (oco), tambores de guerra (*zhangu*) e um sino de bronze no supremo.

## 8. IA

Usa as peças: lança o punho a meia distância; **chama de volta quando o rival está entre a peça e ele** (a jogada
assinatura; meça que acontece); morteiro contra quem pula; Moldar com rachaduras ≥ 2 e distância grande; busca a peça
caída quando está perto. A mecânica tem de aparecer em mais da metade das partidas da IA nível 4 e 8 (meça).

## 9. Tabela dos 49 golpes (o construtor completa)

Medida antes de escrever (`out/terracota/yong/mediana.mjs`, 54 lutadores): mediana do elenco L1 32 de dano e partida
5, H 76 e 13, K 50 e 7, HF 74 e 13. Yǒng fica um pouco acima no dano e um quadro mais lento na partida (é barro). "Braço"
na coluna do que faz quer dizer que o golpe tem a versão de toco (§3.4) gerada da de base. Tempos em quadros.

| comando | nome | o que faz | dano | partida/ativo/recuperação |
|---|---|---|---|---|
| L1 | Punho de Barro | soco reto do punho da frente (braço da frente) | 34 | 6/3/12 |
| L2 | Cotovelo de Lamela | o braço de trás cruza e o cotovelo de barro bate (braço de trás) | 34 | 6/3/14 |
| H | Martelo do Oleiro | os dois punhos juntos descem como o pilão do oleiro (dois braços) | 80 | 14/4/20 |
| HF | Ombrada de Placas | avança de ombro com a ombreira de placas (sem braço) | 76 | 14/5/20 |
| HU | Gancho do Forno | gancho de baixo para cima, a brasa acende no punho; lança (braço da frente) | 64 | 11/5/21 |
| HD | Moldar | ajoelha e amassa barro molhado enquanto segura: −1 rachadura em todas as peças a cada 40 quadros | — | 10/segura/16 |
| HB | Muralha de Placas | ergue a saia de placas como escudo (devolve projétil) e bate com ela; puxa | 48 | 6 (escudo 4–16)/4/18 |
| K | Bota de Bico | chute frontal com a bota de bico virado; empurra | 52 | 8/4/14 |
| KD | Rasteira de Caneleira | rasteira com a caneleira; derruba | 50 | 9/5/17 |
| SN | Punho do Exército | dispara o braço da frente reto (14 u/q); sem ele, o de trás; sem os dois, a cabeça | 70 na velocidade cheia | 12/3/18 |
| SF | Falange | avança de ombro atrás das placas com armadura de um golpe | 66 | 10/8/18 |
| SD | Cabeça Rolante | tira a cabeça e a rola rente ao chão (11 u/q); baixo; acima de 9 u/q derruba | 55 | 12/3/20 |
| SU | Morteiro | atira o braço de trás num arco alto que cai sobre o rival (antiaéreo e de cima) | 80 | 10/3/20 |
| SB | Chamado do Barro | todas as peças soltas voltam em linha reta pelo cordão; cada uma acerta e puxa o rival; recarga 90 | 30 do pisão + 60 por peça | 8/4/16 |
| JL | Punho que Cai | soco no ar para a frente e para baixo (braço da frente) | 34 | 5/4/11 |
| JK | Joelho de Barro | joelhada no ar | 46 | 6/5/12 |
| JH | Martelo no Ar | os dois punhos no ar em arco (dois braços) | 62 | 9/7/13 |
| JLD | Cotovelo Fincado | cotovelo de trás descendo (braço de trás) | 34 | 5/4/11 |
| JHD | Queda de Estátua | cai reto e duro como estátua; no chão, onda de pó | 60 | 8/30/12 |
| JKD | Pisão de Guerra | pisão em diagonal que quica no rival | 46 | 6/14/10 |
| JS | Braço de Funda | no ar, atira um braço em diagonal para baixo | 60 | 7/3/16 |
| JSD | Cabeça que Despenca | no ar, larga a cabeça reto para baixo (ela quica) | 50 | 7/3/16 |
| LF | Passo de Infantaria | passo e soco reto (braço da frente) | 36 | 7/3/13 |
| LU | Punho ao Céu | o punho de trás sobe reto (braço de trás) | 34 | 6/4/15 |
| LD | Soco no Tornozelo | agachado, soco rente (braço da frente); baixo | 32 | 6/3/14 |
| LB | Revés de Manopla | meia-volta com as costas do punho de trás; puxa (braço de trás) | 34 | 6/4/15 |
| KF | Chute de Marcha | passo de marcha e pisão que avança | 56 | 9/5/16 |
| KU | Joelho de Torre | joelhada que sobe e lança | 54 | 9/5/22 |
| KB | Coice do Cavalo de Barro | gira e dá o coice de costas | 56 | 10/5/19 |
| LF2 | Segundo Passo | o punho de trás entra avançando (braço de trás) | 30 | 6/3/15 |
| LD2 | Canela de Barro | soco baixo de trás e a canela (braço de trás) | 28 | 6/3/15 |
| LU2 | Subida do Gancho | salta atrás do rival com o gancho (braço da frente) | 30 | 7/4/19 |
| LB2 | Revés que Puxa | segundo revés que puxa (braço de trás) | 30 | 6/4/16 |
| K2 | Bota Dupla | a outra bota entra | 40 | 6/4/15 |
| KF2 | Marcha Dobrada | joelhada avançando | 40 | 7/4/16 |
| KD2 | Caneleira Baixa | pega o rival antes de ele cair | 38 | 6/4/16 |
| KU2 | Joelho no Ar | salta atrás e dá a joelhada no ar | 40 | 7/4/19 |
| KB2 | Coice Duplo | coice que puxa | 40 | 7/4/16 |
| LC | Três Fileiras | três socos (frente, trás, os dois) e a quarta fileira: as duas palmas estouram o pó | 124 | combo |
| LCF | Vanguarda | **peça:** lança o braço por cima do rival, avança de toco e chama: o braço volta pelas costas dele; a ombrada final arremessa (parede) | 128 | combo |
| LCD | Cova Rasa | dois socos baixos, a cabeçada e o pisão que racha o chão; quique no chão | 122 | combo |
| LCU | Morteiro no Toco | **peça:** gancho que ergue, o morteiro sobe, ele segura o rival no ar com o toco e o braço cai em cima; quique no chão | 126 | combo |
| LCB | Cordão de Seda | **peça:** o braço vai para trás do rival, o cordão estica e puxa Yǒng por cima dele; a ombrada do outro lado manda o rival embora | 124 | combo |
| KC | Tambores de Guerra | quatro pisões no ritmo do *zhangu* e o chute giratório | 140 | combo |
| KCF | Carga do Carro | chutes avançando como rodas e o coice que arremessa (parede) | 142 | combo |
| KCD | Rasteira do Fosso | dois chutes baixos e o machado de calcanhar; quique no chão | 136 | combo |
| KCU | Escada de Cerco | joelho, dois chutes subindo e o pisão que crava; quique no chão | 142 | combo |
| KCB | Cabeça e Salto | **peça:** rola a cabeça baixa no pé do rival, salta por cima dele e o coice do outro lado o manda embora; a cabeça volta | 140 | combo |
| X | O Exército Enterrado | bate o pé, a cova abre: bestas, falange de lanças, o carro, cinco passadas das peças e a cabeçada | 296 | 16/8/24 + cinemática |

### 9.1 Decisões do construtor (o que mudou da ficha e por quê)

- **HB**: Muralha de Placas (a sugestão da ficha): a saia sobe como escudo nos quadros 4 a 16 e devolve projétil
  (`reflect`), depois bate e puxa um pouco.
- **Especiais de lançar sem a peça preferida** (§3.2): versões escondidas (`SN~F`, `SN~FB`, `SU~B`, `SU~FB`, `SD~H`,
  `JS~F`, `JS~FB`, `JSD~H`) com a animação do braço ou da cabeça que sobra; sem nenhuma peça, o golpe não sai.
- **Toco** (§3.4): as versões `<golpe>~F`, `~B` e `~FB` são geradas em `src/moves/yong-extra.js` a partir das de base
  (a mão recolhida a 60% do ombro, dano ×0,7 nos acertos daquele braço), escondidas da lista de golpes. A troca acontece
  no `afterState` do quadro em que o golpe começa; a partida mais curta pula os quadros 1 e 2 do golpe.
- **Peso e velocidade por peça fora** (§3.4): `stats` é do personagem (o espelho dividiria); o −8% de peso entra no
  `onDefend` (a velocidade do empurrão é corrigida depois do acerto) e o +6% de andar pelo `moveK` do próprio lutador.
- **Cabeça fora** (§3.4): sem gancho no motor para trocar a hurtbox por lutador, o `absorbHit` recusa o golpe cujas
  caixas só tocam a faixa da cabeça (pedido em `out/terracota/yong/pedidos.md`).
- **Acerto da peça**: o gerente (`PROJ.yngMestre`, sem corpo, no molde do `chrono`) anda a física e testa as cápsulas
  contra as hurtboxes do rival em `projStep`, depois dos dois slots. Cada peça perigosa (voando acima de 6 u/q ou
  voltando) tem um projétil-radar (`PROJ.yngPeca`) só para a IA rival e os kits enxergarem o perigo; ele nunca acerta
  sozinho. A volta do Chamado que pega o rival **pelas costas** não se defende (o motor não tem guarda por lado; sem
  isso a assinatura morreria no bloqueio).
- **Peça no chão**: além do chute do rival, o golpe do próprio Yǒng que toca a peça caída a chuta de volta para a luta
  (a cabeça vira bola).
- **Supremo**: 296 no total (10 + 3×20 das bestas + 2×24 da falange + 46 do carro + 5×12 das passadas + 72 da cabeçada).
- **Rodada de correções** (depois da revisão independente): a peça respeita `pinv` e o reflexo do rival (é rebatida);
  o radar engolido por outro kit leva a força da peça (ela cai sem dano); um gerente só por partida anda os mundos na
  ordem dos slots e depois testa os acertos (Yǒng contra Yǒng simétrico); nos combos fluidos, o acerto do braço que já
  estava fora sai com 70% (marca `arm` nos acertos de caixa fixa do LC, LCF, LCD, LCU e LCB); `cameraPoints` com as
  peças soltas; `look.bloodless`. A saia de placas passou a ser de ângulos presos num cone de ±35° (era uma malha verlet
  que virava prancha e leque). Equilíbrio refeito: nível 4 48,1% (300) e 51,2% (911); nível 8 57,7% e 55,6%.
- **Equilíbrio** (`out/terracota/yong/equilibrio.mjs`, 6 por lado contra os 54, 648 partidas por nível e semente): a
  primeira medida deu 56/55% no nível 4 e 63/61% no nível 8. Os danos de base desceram 2 a 6 pontos (a tabela acima já
  está com os novos), sem efeito no nível 8; o que resolveu foi a IA lançar e chamar menos vezes por quadro
  (`YNG_AI` em `src/moves/yong-special.js`). Final: nível 4 49,5% (semente 300) e 52,2% (911); nível 8 58,5% e 56,2%.
  A mecânica aparece em 99,5% das partidas e a assinatura (Chamado com o rival entre a peça e ele) em 83 a 93%.

## 10. Motor 5.0: o que o MoveGo dá (e o que não fazer)

- `engine: 5` em `CHAR_DEFS.yong` (primeiro lutador do 5.0). A vista é `FighterViewV5`, que herda a do 4.5: o perfil de
  movimento (`defineMotion`) funciona igual; o corpo é o `MoveGoBody` (`src/v5/view.js`).
- Corpo da vista: `body.detach(b, vx, vy, w)`, `body.rejoin(b, k)` e `body.isFree(b)`, com `b` em `MG_PARTS`
  (`MG_HEAD`, `MG_UAF`, `MG_UAB`...; `src/movego/mg-rig.js`). O esqueleto de saída traz `S.free` (bit `1 << parte`) e
  `S.starts[parte]` (o começo de cada peça solta). `S.mg` é o rig.
- Simulação: `new MoveGoWorld(maxB, maxJ, opções)` para montar, `MoveGoWorld.adopt(st, maxB, maxJ)` para voltar a operar
  sobre o estado guardado, `breakJoint`/`joinJoint`, `applyImpulse`, `endPoint`, `step(1/60)`. Testes de referência:
  `tests/movego-pecas.test.mjs`.
- **Não edite `src/movego/` nem `src/v5/`**: são do coordenador. Precisou de algo no motor? Escreva o pedido no
  relatório (com o porquê e o teste que mostraria); funções auxiliares com o prefixo `yng` nos seus arquivos podem operar
  sobre o mundo à vontade.
- Medida própria do 5.0: no golpe ativo o desenho fica a no máximo `MG_DEV_MAX` da pose das hitboxes (já garantido pelo
  rig); confira no seu lutador com `?mgdebug` (sobreposição de depuração) e no teste.
