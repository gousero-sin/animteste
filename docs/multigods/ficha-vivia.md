# Ficha: Vívia, a Gênese (`vivia`, prefixo `viv`, motor 5.0 MoveGo)

Pedido do usuário em 7/12/2026: "mais 2 novos bonecos no motor 5, na categoria multigods". Entre as opções propostas, o
usuário escolheu **Gênese (vida)**: a deusa do começo dos mundos, que semeia brotos que crescem em tempo real, raízes que
prendem e um mundo-semente no supremo. Ficha escrita pelo coordenador; o construtor completa a §9 antes de construir e
registra em "Decisões" qualquer ajuste.

## 1. Conceito

Antes de haver luz, gelo ou trovão, alguém precisou plantar o chão onde eles caíram. Vívia é a jardineira do multiverso:
anda de mundo em mundo com o regaço cheio de sementes, e cada semente é um universo inteiro esperando a primeira manhã.
Não é frágil nem doce: é paciente, e a paciência dela cresce. Uma luta contra Vívia começa num palco vazio e termina numa
mata que ela mesma plantou, enquanto o rival tenta arrancar as mudas antes que virem árvores.

- Nome no jogo: **Vívia, a Gênese**; curto **VÍVIA**; glifo **生** (nascer, viver).
- Aba: **MULTIGODS**. Cenário de casa: **`santuario`** (entra no `HOME_STAGE` na integração).
  Plano de luta: `zoner` (planta, protege o jardim e controla o espaço com o que cresceu).
- Referências de qualidade: Iara (`tide`), Monge do Vento (`wind`), Destiny (`destiny`), Rōnin (`ronin`) e Yǒng (`yong`).
  Desenho (`draw-vivia*.js`) com **26 KB ou mais**, total entre **160 e 260 KB**, nenhum arquivo acima de 800 linhas.

## 2. Visual

**Lições da leva anterior das MultiGods (as revisões barraram Ann e Ikra por isto):** rosto claro e esculpido, com nariz,
boca, maçãs e olhos legíveis (nada de rosto liso ou escuro); membros contínuos e orgânicos, com cotovelo, joelho e mão de
dedos (nada de manequim de tubos); vestido que é vestido (barra que balança, nada que pareça calça). Leia
`docs/multigods/gemeas-folha-comum.md` como guia de anatomia e rosto.

- **Silhueta:** alta e serena, de quadril largo e passo plantado (`scale: 1.0`), com três marcas que leem a 30%:
  1. **Cabelo-trepadeira** (`draw-vivia-rig.js`): cabelo longo castanho-musgo que, da altura dos ombros para baixo, vira
     ramagem viva (5 a 7 `PhysRope`), com folhas que se abrem quando ela ataca e fecham quando ela se defende. Comprimento
     travado ≤ 1,12× do natural.
  2. **Coroa de brotos com três mundos-semente** (`OrbitSwarm`): uma tiara de galhos finos na testa e, girando em volta da
     cabeça, três esferas pequenas — um mundo-oceano azul, um mundo-deserto âmbar, um mundo-floresta verde — com nuvens e
     terminador de luz. Eles reagem aos golpes (se aproximam da mão que lança, recuam no bloqueio).
  3. **Vestido das estações** (`look.cloth`): vestido longo em camadas de pétala e folha, verde-novo no busto que passa a
     ouro de outono e a cinza de inverno na barra (gradiente pelo comprimento), aberto na frente para a passada; xale de
     seiva luminosa nos braços.
- **Cabeça:** pele morena-dourada `#c99a72` com sardas de pólen claro, olhos verde-claros `#9ff0a8` com íris de anéis
  (como tronco cortado), lábios terracota, expressão calma.
- **Mãos:** dedos longos; nas pontas, brotos que acendem no golpe (a seiva corre como luz pelas veias do antebraço).
- **Paleta base:** musgo `#2f4a2a`, folha nova `#7bc86c`, seiva luminosa `#c8ff7a`, ouro de outono `#d9a441`,
  terracota `#b5573b`, pele `#c99a72`, contorno `#0f140c` e fio de luz em seiva para os palcos escuros.

## 3. Mecânica: O JARDIM DO PRINCÍPIO (simulação, determinística, simétrica)

Não repete a `hood` (Raízes do Juramento que prendem os pés e ecos de lembrança), a `alga` (floresta que anda) nem o
`ink` (traço 木 que rasteja). Aqui o que conta é **o tempo de crescimento**: o que ela planta vira outra coisa enquanto a
luta segue, e o rival decide se gasta golpes arrancando mudas ou correndo atrás dela.

### 3.1 Plantar
- `SD` **Semear**: ela crava a mão no chão e a semente corre pela terra até um ponto à frente (curto, médio ou longo
  conforme `↓`, neutro ou `→` na hora do soltar: 90, 180 ou 270 u). Também plantam: o último acerto dos `KC*` (semente
  aos pés do rival) e o `JSD` (semente onde ela cai). **No máximo 3 plantas vivas**; a quarta substitui a mais velha.
- Cada planta guarda `x`, idade, estágio e vida, num array em `F.vivPlants` (dados simples, nada de classe).

### 3.2 Crescer (quadros a 60 Hz)
| estágio | idade | vida | o que faz quando o rival está perto |
|---|---|---|---|
| semente | 0–89 | 1 (qualquer golpe arranca) | nada; só um brilho no chão |
| broto | 90–239 | 30 | espinhos: rival que anda por cima leva 6 e fica 15% mais lento por 30 quadros (uma vez a cada 60) |
| muda | 240–419 | 60 | **a vinha** chicoteia quem entra num raio de 140: 24 de dano, `kb` leve, recarga 120 |
| árvore | 420+ | 100 | a copa **segura projéteis** do rival (até 2; o segundo a derruba para muda) e a vinha continua |

- **Cuidado:** com Vívia a até 120 u, a planta cresce 1,5× mais rápido. Ela também pode regar: `HD` **Chuva de Seiva**
  (veja §5).
- **Arrancar:** golpes e projéteis do rival que cobrem a planta tiram vida dela. Planta arrancada solta folhas e +6 de
  barra para o rival (para valer a pena arrancar).
- **Florada:** com uma árvore viva, o `SN` sai **da copa** em vez da mão dela (a árvore dispara a semente-projétil de lá).
  Duas árvores, duas copas. É assim que ela zoneia de vários pontos.

### 3.3 MoveGo na simulação: as vinhas
- Cada muda e cada árvore tem **uma vinha física** de 6 elos num `MoveGoWorld` (`F.vivW = W.st`), com o primeiro elo
  preso a uma âncora fixa no chão da planta. O chicote da muda é um impulso na ponta; **o acerto é a cápsula da ponta da
  vinha contra a hurtbox do rival**, testado num gerente único (`PROJ.vivMestre`, invisível à IA rival; molde
  `PROJ.yngMestre`).
- `HB` **Laço da Vinha**: a vinha da planta mais próxima do rival (até 260 u) se lança e **enlaça** o rival: a ponta fica
  ligada ao rival por uma junta, e o rival é puxado para a planta pela tensão da corrente (a física decide quanto ele
  anda). O rival se solta andando para longe: quando a esticada passa de 1,35× o natural por 20 quadros, a junta rompe
  (`breakJoint`). Pular arranca na hora. Máximo 90 quadros preso.
- Determinismo: só `mg-math.js`; mesma partida espelhada nos dois slots dá o mesmo resultado; o replay com
  `structuredClone` continua igual (§10 do guia).

## 4. Status

Vida `960`, `walkF: 248`, `walkB: 220`, `run: 590`, `weight: 0.92`, `maxJumps: 2`, `airDashes: 1`. Um pouco abaixo da
mediana de vida porque o jardim protege e controla; golpes de base com mãos de broto, joelhadas e o chicote da ramagem do
cabelo (mediana do elenco: L1 ~32, H ~76, K ~50, HF ~74).

## 5. Especiais (o construtor fecha os números)

- `SN` **Semente Lançada** — a semente-projétil, arco baixo; sai das copas das árvores vivas (§3.2).
- `SF` **Passo da Primavera** — avanço em que flores brotam a cada passo; atravessa projéteis pequenos.
- `SD` **Semear** — planta (§3.1).
- `SU` **Tronco que Sobe** — um tronco nasce embaixo dela e a ergue com o rival (antiaéreo).
- `SB` **Casca** — ela se fecha em casca de árvore por um instante (armadura de 1 golpe, recua).
- `HD` **Chuva de Seiva** — rega o jardim: as plantas a até 300 u avançam 120 quadros de idade de uma vez (recarga 360).
- `HB` **Laço da Vinha** — §3.3.
- `JS` **Pólen Caindo** — no ar, uma chuva de pólen em leque abaixo.
- `JSD` **Queda da Semente** — mergulho que planta onde cai.
- `X` **A Primeira Manhã** (supremo, §6).
- **Dez combos fluidos** (`LC..KCB`), coreografia própria cada um, pelo menos três usando as plantas ou a ramagem.

## 6. Supremo — **A Primeira Manhã** (≥ 260 de dano)

Ela segura o rival pela testa e o planta: o rival afunda até a cintura numa semente de mundo que se abre em volta dele.
A câmera recua e o que se vê é um mundo nascendo em lapso de tempo: rocha que esfria, primeiro mar, primeira chuva, a
floresta subindo em ondas, raízes que envolvem o rival. No clímax, o mundo floresce de uma vez numa explosão de pétalas e
luz de manhã, e o rival é arremessado. Cada árvore viva no palco soma **+10** ao dano (até **+30**). Cinemática própria
(`CINE.vivManha`, `Supreme.extra.vivManha`).

## 7. Sons e HUD

- **Sons (`sfx-vivia.js`):** estalo de broto rompendo a terra, rangido de madeira crescendo, chicote úmido de vinha,
  farfalhar de folhas, uma nota de sino de madeira (kalimba) quando um estágio muda, e um coro curto e luminoso no supremo.
- **HUD (`draw-vivia-extra.js`):** três vasos (um por planta), cada um mostrando o estágio e a barra de idade até o
  próximo; a árvore acende. Rótulo `hudLabel`: `JARDIM · 2 árvores` ou similar.

## 8. IA (`AI_PLUS.vivia`)

Planta nos primeiros segundos de cada round e quando o rival está longe; protege as plantas (fica perto para acelerar e
pune quem vem arrancar); usa a Florada das copas para zonear e o Laço da Vinha quando o rival passa perto de uma muda ou
árvore (jogada assinatura: **Laço da Vinha → combo**, medida por partida). Equilíbrio **40–60%** nos níveis 4 e 8.

## 9. Tabela dos 49 golpes

Dano é o dano cheio (antes da escala de combo); `s/a/r` são partida, ativo e recuperação. Nos combos fluidos o dano é a soma
dos acertos (o último com `big: 2`). "Planta" = põe uma semente no jardim (§3.1).

| # | Comando | Nome | O que faz | Dano | s/a/r |
|---|---|---|---|---|---|
| 1 | leve | Ponta de Broto | palma aberta na altura do peito; os brotos das pontas dos dedos acendem | 32 | 5/3/12 |
| 2 | leve › leve | Galho Cruzado | a mão de trás cruza em diagonal com o cotovelo de casca | 34 | 6/3/13 |
| 3 | leve ×3 (fluido) | Ciranda dos Galhos | três palmas alternadas, a ramagem do cabelo chicoteia em volta do rival e a palma final abre uma flor que estoura | 124 | 3/30/24 |
| 4 | → leve | Ramo Estendido | passo longo e estocada de dedos juntos | 36 | 7/3/13 |
| 5 | → leve ×2 | Galho de Arrasto | a outra mão varre para a frente | 32 | 6/3/15 |
| 6 | → leve ×3 | Raiz que Persegue | raízes rompem sob os pés do rival e o seguram; ela avança em palmas e o joelho final o arremessa | 128 | 3/36/22 |
| 7 | ↓ leve | Raiz Rasteira | agachada, a palma corta rente ao chão | 32 | 6/3/14 |
| 8 | ↓ leve ×2 | Capim Cortante | a outra palma corta baixo | 30 | 6/3/15 |
| 9 | ↓ leve ×3 | Erva Daninha | palmas baixas e um broto que rompe sob o rival (quique no chão) | 124 | 3/32/24 |
| 10 | ↑ leve | Folha que Sobe | a palma sobe em arco | 34 | 6/4/15 |
| 11 | ↑ leve ×2 | Folha Dupla | a outra palma sobe | 32 | 6/4/16 |
| 12 | ↑ leve ×3 | Girassol | um caule de girassol ergue os dois; palmas no alto e a palma que crava (quique) | 126 | 3/36/22 |
| 13 | ← leve | Trança Chicote | ela recua meio passo e a ramagem do cabelo chicoteia à frente | 34 | 6/4/15 |
| 14 | ← leve ×2 | Trança de Volta | a ramagem volta no rival pelo outro lado | 30 | 6/4/16 |
| 15 | ← leve ×3 | Volta da Trepadeira | a ramagem enlaça o rival e o gira por cima dela para o outro lado | 128 | 3/36/22 |
| 16 | pesado | Palmas de Casca | as duas palmas cobertas de casca empurram juntas | 76 | 10/4/20 |
| 17 | → pesado | Galho Longo | o braço vira galho e estoca longe | 74 | 12/4/20 |
| 18 | ↑ pesado | Flor que Abre | as palmas sobem juntas e uma flor abre acima da cabeça (antiaéreo) | 72 | 9/5/22 |
| 19 | ↓ pesado | Chuva de Seiva | rega o jardim (as plantas a até 300 u ganham 120 quadros de idade, recarga 360); a seiva respinga de perto | 30 | 14/8/22 |
| 20 | ← pesado | Laço da Vinha | a vinha da muda ou árvore mais próxima do rival (até 260 u) o enlaça e puxa (§3.3); sem planta, a ramagem do cabelo laça de perto e puxa | 40 | 12/10/20 |
| 21 | chute | Chute de Raiz | chute reto com a barra do vestido em leque | 50 | 8/4/14 |
| 22 | chute ×2 | Raiz Dupla | o calcanhar de trás em seguida | 40 | 6/4/15 |
| 23 | chute ×3 | Dança das Estações | quatro chutes girando, o vestido passa pelas quatro estações; o último planta aos pés do rival | 138 | 3/34/24 |
| 24 | → chute | Passo de Semente | salto curto e chute de sola | 54 | 9/4/16 |
| 25 | → chute ×2 | Joelho de Tronco | o joelho entra avançando | 40 | 7/4/16 |
| 26 | → chute ×3 | Semente no Calcanhar | chutes avançando e o machado de calcanhar que crava uma semente (planta) | 140 | 3/38/22 |
| 27 | ↓ chute | Rasteira de Folha | rasteira com o vestido varrendo o chão (derruba) | 52 | 8/5/20 |
| 28 | ↓ chute ×2 | Segunda Rasteira | a outra perna varre | 38 | 7/5/16 |
| 29 | ↓ chute ×3 | Raiz Profunda | duas rasteiras e o pisão que planta | 136 | 3/34/24 |
| 30 | ↑ chute | Broto que Lança | chute que sobe (lança) | 54 | 9/5/20 |
| 31 | ↑ chute ×2 | Broto Dobrado | o outro pé sobe | 40 | 7/5/18 |
| 32 | ↑ chute ×3 | Copa ao Vento | chutes subindo, mortal e o pisão que crava o rival e planta | 138 | 3/38/22 |
| 33 | ← chute | Coice do Ipê | gira de costas e dá o coice | 56 | 10/5/18 |
| 34 | ← chute ×2 | Ipê Duplo | o outro coice | 40 | 7/4/16 |
| 35 | ← chute ×3 | Sementeira Reversa | coices, ela passa por cima do rival e planta do outro lado | 140 | 3/38/22 |
| 36 | no ar leve | Folha Caindo | a palma desce em diagonal | 34 | 5/4/11 |
| 37 | no ar chute | Joelho de Raiz | joelhada com o vestido aberto | 46 | 6/5/12 |
| 38 | no ar pesado | Fruto que Cai | as duas mãos juntas de cima para baixo | 68 | 9/5/16 |
| 39 | no ar especial | Pólen Caindo | um leque de três grãos de pólen que caem em diagonal | 3×22 | 10/10/18 |
| 40 | no ar ↓ leve | Espinho Descendente | os dedos cravam para baixo | 34 | 5/4/12 |
| 41 | no ar ↓ pesado | Queda do Carvalho | cai reto, dura como tronco; no chão, o tremor | 72 | 10/20/18 |
| 42 | no ar ↓ chute | Pisão de Semente | pisão que quica no rival | 46 | 6/14/10 |
| 43 | no ar ↓ especial | Queda da Semente | mergulho diagonal; planta onde cai | 64 | 10/16/18 |
| 44 | especial | Semente Lançada | a semente-projétil em arco baixo; com árvore viva, cada copa dispara a sua (Florada) | 44 | 12/2/22 |
| 45 | → especial | Passo da Primavera | avança florindo a cada passo e atravessa projéteis pequenos; dois toques | 30+34 | 8/16/20 |
| 46 | ↓ especial | Semear | crava a mão no chão; raízes rompem à frente e a semente corre até 90/180/270 u (↓/neutro/→) | 30 | 12/6/22 |
| 47 | ↑ especial | Tronco que Sobe | um tronco nasce embaixo dela e ergue os dois (antiaéreo, corpo de cima invencível) | 40+46 | 6/16/24 |
| 48 | ← especial | Casca | ela se fecha em casca (armadura de 1 golpe) e a casca estoura enquanto recua | 48 | 8/14/18 |
| 49 | supremo | A Primeira Manhã | §6; +10 por árvore viva (até +30) | 270 a 300 | 12/8/26 |

## 10. Decisões

(o construtor registra aqui o que mudar na obra e por quê; a lista final está no fim do trabalho)

1. **Nome do estado.** As plantas moram em `F.vivPl`, não em `F.vivPlants`, para encurtar as linhas da simulação. É
   o mesmo array de objetos simples.
2. **Planta nunca colada em outra.** A semente nova vai para o ponto livre mais perto do alvo, a pelo menos 46 u de
   qualquer planta (`VIV_PL_GAP`). Se não couber, vai primeiro para o lado de onde a Vívia veio. A planta que a quarta
   semente substitui não conta, então a nova pode nascer no lugar dela. Sem essa regra, as árvores se sobrepunham e as
   copas viravam uma só.
3. **A semente corre a 18 u/q por baixo da terra** até o ponto do Semear. O sulco e o montinho correndo aparecem na
   tela, e o rival vê onde ela vai brotar.
4. **Vinhas de pé.** Os elos têm gravidade baixa (0,05) e os servos de cada junta, força 4. O servo de aceleração do
   MoveGo não sente o peso dos elos de fora, e com gravidade cheia a vinha deitava no chão. Em repouso ela fica num
   gancho de samambaia (primeiro elo quase em pé, curva de 0,34 rad por junta), com a ponta sempre acima de 20 u do chão.
5. **Como o laço puxa.** O rival não é um corpo do MoveGo, então a regra da simulação é quem o recolhe: até 5 u/q, a
   90 u da planta, enquanto ele está atordoado. Também recolhe durante a recuperação do próprio Laço; sem isso, o
   atordoamento acabava antes do puxão. Solto, ele é puxado de volta à metade do que passou de 143 u (até 4 u/q). A
   cadeia de vinha segue o rival pela junta da ponta. Os limites da ficha valem como escritos: esticada acima de 1,35×
   por 20 q rompe, pular arranca, máximo de 90 q.
6. **Supremo `X` com 16/8/28**, não 12/8/26. A palma tem preparo legível (o fantasma acende no quadro 6 e o estalo
   vem no 16). O golpe de abertura dá 30, e a cinemática completa leva o total a 270, mais 10 por árvore viva (até
   300).
7. **Xale.** É a corda de seiva presa nos dois antebraços. Quando o braço salta de lugar num quadro (começo de round),
   o xale vem inteiro junto. Uma passada de contenção a partir das duas mãos impede elo acima de 1,08×; antes, numa
   partida inteira, chegava a esticar 2,6× no começo do segundo round.

Medidas finais (7/12/2026):
- **Pé:** deriva máxima de 0,46 u (Koi: 1,21).
- **Vestido:** ângulo de até 44°, sem prancha, fileira cruzada ou aba para cima; elo de 1,00.
- **Cabelo e xale:** até 1,08×.
- **Golpe ativo:** desvio de até 14,000 × `R.s` (= `MG_DEV_MAX`).
- **Gerente invisível à IA:** 90 de 90 partidas iguais com e sem ele.
- **Equilíbrio:** nível 4 com 47,8% e 50,5%; nível 8 com 49,6% e 49,1% (N = 6, 63 rivais, sementes 300 e 901).
