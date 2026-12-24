# Ficha: Ann, a Deusa do Gelo Verdadeiro (`ann`, prefixo `anv`, motor 5.0 MoveGo)

Pedido do usuário em 6/12/2026: criar os cinco **MultiGods** (categoria `MULTIGODS`), todos no motor 5.0 (`MoveGo`).
**Ann** é a **Deusa do Gelo Verdadeiro**, inspirada em **Lissandra** (de *League of Legends*). Atenção ao prefixo global de
3 letras: **`anv` / `ANV_`** (para zero ambiguidade com `HUD.ann`), enquanto o `id` da personagem e os nomes de arquivo são
`ann` (`src/fighters/ann.js`, `CHAR_DEFS.ann = ANV_DEF`). Ficha escrita pelo coordenador; o construtor completa a §9 antes
de construir.

> **Nota do coordenador (6/12/2026):** a Lissandra é só inspiração de arquétipo e de jogabilidade (rainha cega do gelo
> escuro, uma garra que se percorre, auto-estase). Nomes de golpes, lore, elmo, rosto e roupa são autorais deste jogo: não
> reproduza a aparência, os nomes nem as falas da personagem original. Os nomes abaixo já foram trocados por nomes próprios.

> **Decisão do coordenador após a 1ª revisão (7/12/2026):** "Gelo Verdadeiro" fica, porque é o título que o usuário
> pediu ("a deusa do gelo verdadeiro"). Saem da Ann os traços que eram da Lissandra e não do arquétipo: o elmo de duas
> hastes curvas sobre os olhos (agora Coroa de Geada Partida com véu de contas, §2), a lore dos olhos entregues ao abismo e
> da rainha cega (ela vê pelo gelo) e os colossos de olhos ciano do supremo (a Catedral se fecha com as quatro garras
> colossais, a rosácea e estátuas autorais sem olhos acesos).

## 1. Conceito

Nos confins congelados entre mundos, onde nem o calor das estrelas chega, existe um gelo escuro que não derrete nunca: o
**Gelo Verdadeiro**. Ann é a soberana desse cristal e vê por ele: cada estilhaço do palco é um olho dela. Alta,
soberana e implacável, ela não caminha sobre a terra — desliza erguida por espinhos vivos de gelo negro-safira que brotam e
racham sob seu manto a cada movimento, sepultando deuses inteiros em monólitos eternos.

- Nome no jogo: **Ann, a Deusa do Gelo Verdadeiro**; curto **ANN**; glifo **霜** (geada eterna).
- Aba: **MULTIGODS**. Cenário de casa: **`abismo`**. Plano de luta: `zoner` (controle de espaço, Garra teleportável e
  estase de Gelo Verdadeiro).
- Referências de qualidade: Iara (`tide`), Monge do Vento (`wind`), Destiny (`destiny`), Rōnin (`ronin`) e Yǒng (`yong`).
  Desenho (`draw-ann*.js`) com **26 KB ou mais**, total entre **160 e 260 KB**, nenhum arquivo acima de 800 linhas.

## 2. Visual (inspiração de arquétipo; desenho autoral, sem copiar a aparência de personagem existente)

- **Silhueta:** alta, régia e imponente (`scale: 1.04`), tronco esguio inclinado num deslizar aristocrático. A 30% de
  tamanho, três marcas a tornam inconfundível:
  1. **A Coroa de Geada Partida:** uma tiara de estilhaços de gelo escuro, irregulares e de alturas diferentes, que
     nasce da testa e se abre para cima como um halo quebrado (nada de duas hastes curvas), com um **véu de contas de
     gelo** caindo sobre os olhos. Pelo véu passam dois pontos de brilho ciano frio: ela vê pelo gelo, não é cega.
  2. **Longa Trança Branca Glacial (`draw-ann-rig.js`):** trança grossa de cabelo branco-prateado `#eef5ff` presa por anéis
     de gelo escuro, caindo pelas costas com física de cadeia inextensível (≤ 1,08×).
  3. **Base de Cristas de Gelo Vivo (`draw-ann-rig.js` + `draw-ann-motion.js`):** abaixo da cintura e da saia fendida, os pés
     de Ann ficam envoltos numa **coroa de espinhos de Gelo Verdadeiro** que brotam e deslizam pelo chão (em `defineMotion`,
     a passada dela é um deslizar régio sobre gelo que cresce à frente e estilhaça atrás, mantendo o contrato de pé plantado
     < 1,5 u!).
- **Paleta:** cristal de Gelo Verdadeiro profundo `#163a5f`, sombra abissal `#0a192b`, faceta acesa `#3bb4e8`, quina branca
  `#dff8ff`; vestes reais em negro-azulado `#121624` com prata fria `#9cb3cc`; pele pálida de mármore frio `#dce4ee`;
  contorno de tinta `#080d16` e fio de luz ciano nas peças escuras para leitura perfeita até no `abismo` escuro.
- **Aparelho físico (`draw-ann-rig.js`):** duas mangas/faixas reais escuras com pontas de cristal (comprimento travado), a
  longa trança branca articulada e **três fragmentos orbitais de Gelo Verdadeiro** que flutuam ao redor dos ombros e giram
  quando há Obeliscos em campo.
- **Sem sangue comum:** `look.bloodless: '#4cc9ff'` (estilhaços azuis de Gelo Verdadeiro; zere `view.wounds.length = 0`).

## 3. Mecânica: GARRA ERRANTE, GELO VERDADEIRO (`MoveGoWorld`) & MAUSOLÉU DE GELO

**Atenção:** NÃO repita o `ice` (pá de neve e bloco que desliza pelo chão) nem o `geleira` (espelhos no chão para ricochetear
raios e acumular Frio 1/2/3). Aqui o coração é o **arquétipo da rainha-feiticeira do gelo escuro, com nomes, forma e golpes próprios, traduzido em física 5.0**:

### 3.1 Garra Errante (`SF` → reativar `SF`) — a grande assinatura de mobilidade
- **`SF` Garra Errante:** Ann rasga o chão à frente enviando uma **Garra Colossal de Gelo Verdadeiro** que viaja devagar
  (~6,5 u/q por até 52 quadros, alcance ~340 u), atravessando tudo (causa 44 de dano a quem tocar).
- Enquanto a Garra ainda está viajando no palco, apertar **`SF` de novo** (ou `SB` se quiser separar atalho, documente na
  ficha; `SF` repetido é o mais intuitivo) aciona **Emergir na Garra**: Ann se desfaz em estilhaços azuis e
  **emerge exatamente na posição atual da Garra**, consumindo-a num estouro curto de espinhos (26 de dano ao redor)! Ela pode
  usar a Garra só para ferir de longe, fingir que vai ir e não ir, ou atravessar por dentro do rival para punir pelas costas.

### 3.2 Agulha do Abismo, Grilhão de Geada & Fragmentos Físicos (`MoveGoWorld`)
- **`SN` Agulha do Abismo:** lança uma lança curta e rápida de cristal escuro; **se acertar o rival (ou um
  Fragmento físico no palco)**, o projétil **estoura num cone de estilhaços atrás do impacto** (alcance estendido + lascas),
  a assinatura de alcance dela.
- **`SD` Grilhão de Geada:** congela o chão num círculo ao redor de Ann (raio ~135 u): acerta baixo (48 de dano) e **Prende os
  Pés** do rival no chão por 50 quadros (`moveK = 0.08`, trava corrida/pulo curto ou aplica enraizamento claro e simétrico
  sem usar o cristal de 70 q do `geleira`, para ser 100% distinto!).
- **Fragmentos de Gelo Verdadeiro no `MoveGoWorld` (`F.anvW = W.st`):** sempre que `SD`, o pouso da Garra ou `SU` estilhaçam,
  soltam no palco até **3 Blocos/Cristas de Gelo Verdadeiro físicos** (`MoveGoWorld`, cápsulas pesadas com `mg-math.js`,
  gerente único `PROJ.anvMestre` em `projStep` invisível à IA rival — `solid: true`, `x = 1e6`, dono trocado, `P.t = 99`).
  Eles **nunca derretem** por 480 quadros, quicam com golpes pesados de Ann (virando aríetes glaciais!) e **explodem em
  espinhos radiais** quando Ann ativa o Mausoléu de Gelo ou a Agulha passa por eles! Respeite `O.pinv` e `reflect`.

### 3.3 Mausoléu de Gelo Verdadeiro (`HD` — Estase Glacial, assinatura defensiva/ofensiva)
- **`HD` Mausoléu de Gelo (Auto-Estase, recarga 210 q):** a assinatura defensiva dela. Ann se fecha dentro de um
  **Monólito pontiagudo de Gelo Verdadeiro** por 42 quadros: durante os quadros de cristal (ex.: 6 a 34) ela fica **imóvel e
  invulnerável**, enquanto uma nevasca escura se espalha da base do monólito desacelerando quem estiver perto (`moveK = 0.5`)
  e, no fim (quadro 35), o monólito estilhaça causando 58 de dano ao redor **e detonando em cadeia todos os Fragmentos de
  Gelo Verdadeiro físicos do palco**! Se usada no vazio longe do rival, tem recuperação vulnerável ao sair (14 quadros) para
  o rival poder punir uso displicente.

## 4. Status

Vida `990`, `walkF: 235`, `walkB: 205`, `run: 560`, `weight: 1.02`, `maxJumps: 2`, `airDashes: 1`. Postura pesada e nobre;
golpes de base conjuram garras, espinhos e lâminas de Gelo Verdadeiro das mãos e do chão (mediana do elenco: L1 ~32, H ~78,
K ~50, HF ~75).

## 5. Especiais e dez combos fluidos

- `SN` Agulha do Abismo (abre em cone ao impactar) · `SF` Garra Errante (reativar `SF` teletransporta Ann até
  a Garra!) · `SD` Grilhão de Geada (enraíza ao redor) · `SU` **Trono de Espinhos** (coluna de gelo negro antiaérea sob Ann que
  deixa 1 Fragmento físico) · `SB` **Vigia Gélida** (cria uma efígie/espectro de gelo curto que avança 1 passo e estoura se
  tocada, recuando Ann em segurança) · `HD` Mausoléu de Gelo (Auto-Estase + detonação dos Fragmentos) · `HB` **Quebra-Gelo**
  (puxão com corrente de geada que traz o rival para o alcance dela) · `JS` Lança Abissal (diagonal no ar) · `JSD` Cravar
  Monólito · `X` Supremo.
- **Dez combos fluidos** (`LC..KCB`), pelo menos três usando a Garra Errante, o Grilhão de Geada e os Fragmentos de Gelo
  Verdadeiro.

## 6. Supremo — **Catedral do Gelo Eterno** (≥ 260 de dano)

Ann ergue os dois braços e sussurra ao abismo; o chão congela de parede a parede em Gelo Verdadeiro negro-safira. Quatro
garras colossais brotam do subsolo e fecham o rival dentro de uma **Catedral de Gelo Verdadeiro** gigantesco, enquanto
na nave do fundo as quatro rainhas veladas de gelo, uma por garra, acendem os véus de pregas. Espinhos internos perfuram o cristal de todos os
ângulos, congelando até a luz; Ann desliza até o monólito, toca a superfície com um só dedo e a catedral inteira implode e
estilhaça num cataclismo glacial (~292 de dano).

## 7. Sons e HUD

- **Sons (`sfx-ann.js`):** ranger grave de geleira rachando (sub-grave + ruído filtrado), rasgar agudo da Garra no chão,
  ressonância cristalina oca do Gelo Verdadeiro (mais grave e sombria que o gelo comum do `ice`/`geleira`) e coro abissal no
  Supremo.
- **HUD (`draw-ann-extra.js`):** ícone da Garra (aceso enquanto ela viaja e pode ser reativada!), até 3 cristais escuros dos
  Fragmentos físicos em campo e o selo de recarga do Mausoléu (`HD`).

## 8. IA (`AI_PLUS.ann`)

Lança `SN` Agulha do Abismo alinhando com Fragmentos; usa **`SF` Garra Errante** no neutro e **reativa `SF` para emergir em cima
do rival e selar com `SD` Grilhão de Geada** (a jogada assinatura: Garra → Emergir → Grilhão, medida nas partidas!);
usa `HD` Mausoléu quando pressionada de perto com Fragmentos no chão. Equilíbrio **40–60%** nos níveis 4 e 8 contra os 55
lutadores prontos.

## 9. Tabela dos 49 golpes (preenchida pelo construtor)

Quadros `s/a/r` = partida / ativo / recuperação (60 por segundo). Dano por acerto; nos combos, a soma.

| Comando | Golpe | O que faz | Dano | s/a/r |
|---|---|---|---|---|
| `L1` | Toque Gélido | Os dedos de garra de gelo estocam reto à frente, rápidos | 30 | 5/3/12 |
| `L2` | Garra de Revés | A mão de trás rasga de lado com as unhas de cristal | 34 | 6/3/14 |
| `H` | Lâmina do Abismo | As duas mãos puxam do chão uma lâmina de Gelo Verdadeiro que corta de baixo para cima | 80 | 13/4/20 |
| `HF` | Avanço do Monólito | Desliza e crava com a palma um espinho que empurra até a parede (quica) | 76 | 14/5/20 |
| `HU` | Coroa de Pontas | A mão sobe e uma coroa de pontas brota acima da cabeça: antiaéreo que lança | 68 | 10/5/21 |
| `HD` | Mausoléu de Gelo | Auto-estase: invulnerável e imóvel do quadro 6 ao 34, nevasca que desacelera (`moveK 0,5`), estouro no 35 que detona os Fragmentos; recarga 210 | 58 | 35/4/14 |
| `HB` | Quebra-Gelo | Uma corrente de geada sai da mão, prende e puxa o rival até 90 u | 40 | 12/6/22 |
| `K` | Varrida do Manto | Chute alto escondido na saia, com um espinho no calcanhar | 48 | 7/4/14 |
| `KD` | Espinho Rasteiro | Pisa e um espinho baixo brota à frente: derruba | 46 | 9/4/17 |
| `JL` | Toque Suspenso | No ar, os dedos estocam para a frente e para baixo | 30 | 5/4/10 |
| `JK` | Calcanhar de Cristal | No ar, o calcanhar vira ponta de gelo | 46 | 6/5/12 |
| `JH` | Leque Glacial | No ar, as duas mãos abrem um leque de lascas em arco | 70 | 9/6/14 |
| `JLD` | Gota de Geada | No ar, a palma desce reta (por cima) | 32 | 5/4/11 |
| `JHD` | Martelo Abissal | No ar, as mãos fecham um bloco de gelo e descem: crava o rival no chão | 74 | 10/6/14 |
| `JKD` | Estaca de Gelo | Mergulha em diagonal com o calcanhar virado estaca | 50 | 7/12/10 |
| `SN` | Agulha do Abismo | Lança curta e rápida; no rival ou num Fragmento estoura num cone de estilhaços atrás do impacto (o cone detona Fragmentos) | 52 + cone 30 | 12/2/20 |
| `SF` | Garra Errante | A Garra Colossal rasga o chão à frente (6,5 u/q por 52 q), atravessa tudo; no fim do caminho vira Fragmento | 44 | 13/2/18 |
| `SF` de novo | Emergir na Garra | Com a Garra ainda viajando: Ann vira estilhaços e emerge onde a Garra está, consumindo-a num estouro de espinhos | 26 | 4/6/16 |
| `SD` | Grilhão de Geada | Congela o chão num círculo de 135 u: acerta baixo e prende os pés do rival por 50 q (`moveK 0,08`, sem pulo, corrida e passo rápido amortecidos); solta 1 Fragmento | 48 | 14/4/24 |
| `SU` | Trono de Espinhos | Coluna de gelo negro brota à frente e acima de Ann (invulnerável do 1 ao 9), lança, e deixa 1 Fragmento | 82 | 7/8/26 |
| `SB` | Vigia Gélida | Ann recua deslizando e deixa uma efígie de gelo que dá um passo à frente e estoura quando o rival a toca (dura 150 q, recarga 120) | 50 | 10/2/18 |
| `JS` | Lança Abissal | No ar, arremessa uma lança de gelo em diagonal para baixo | 50 | 9/2/18 |
| `JSD` | Cravar Monólito | Despenca reto com um monólito nas mãos; o pouso racha o chão em volta e o monólito fica como Fragmento | 66 + onda 24 | 8/20/16 |
| `X` | Catedral do Gelo Eterno | Supremo com cena: o chão congela de parede a parede, quatro garras colossais fecham a catedral, as quatro rainhas veladas (uma por garra) acendem os véus no fundo, espinhos perfuram de todos os ângulos e Ann a implode com um dedo | 292 | 14/8/24 |
| `LF` | Estocada Glacial | Passo à frente e estocada de unhas | 32 | 7/3/13 |
| `LU` | Pingente Erguido | A palma sobe e solta um pingente que espeta para cima (antiaéreo) | 32 | 6/4/15 |
| `LD` | Corte no Tornozelo | Garra baixa, rente ao chão | 28 | 6/3/14 |
| `LB` | Revés Cristalino | Recua meio passo e dá o revés com as costas da mão | 30 | 6/4/15 |
| `KF` | Passo do Glaciar | Desliza sobre o gelo e chuta reto | 52 | 9/5/16 |
| `KU` | Lua de Gelo | Chute em meia-lua subindo, deixa um arco de geada: lança | 50 | 9/5/22 |
| `KB` | Calcanhar Reverso | Gira e acerta de costas com o calcanhar | 56 | 10/5/19 |
| `LF2` | Segunda Estocada | A outra mão repete a estocada, mais funda | 30 | 6/3/15 |
| `LD2` | Garra Rasa | A outra garra corta baixo | 28 | 6/3/15 |
| `LU2` | Pingente Duplo | Os dois pingentes espetam juntos para cima | 30 | 7/4/18 |
| `LB2` | Revés que Puxa | O revés de volta puxa o rival um pouco | 30 | 6/4/16 |
| `K2` | Calcanhar Duplo | O outro calcanhar entra alto | 40 | 6/4/15 |
| `KF2` | Patinação | Mais um passo deslizado e o chute | 40 | 7/4/16 |
| `KD2` | Rasteira de Gelo | A perna de trás varre baixo | 38 | 6/4/16 |
| `KU2` | Meia-Lua Alta | A segunda meia-lua sobe mais | 40 | 7/4/19 |
| `KB2` | Coice Reverso | O outro calcanhar de costas | 42 | 7/4/17 |
| `LC` | Sinfonia de Geada | Combo fluido parado: quatro talhos de garra e a lâmina final | 116 | 3/25/24 |
| `LCF` | Trilha da Garra | → A Garra brota sob o rival e o arrasta à frente; Ann emerge nela e o arremessa contra a parede (usa a Garra) | 126 | 3/43/22 |
| `LCD` | Grilhão Selado | ↓ Prende os pés com o Grilhão, três espinhos baixos e o pisão que crava (quique) (usa o Grilhão) | 124 | 3/26/24 |
| `LCU` | Ascensão do Trono | ↑ A coluna ergue o rival, Ann sobe atrás e o crava de cima | 126 | 3/37/22 |
| `LCB` | Passo do Espectro | ← Vira estilhaços, reaparece atrás do rival e o manda embora para o lado de lá | 124 | 3/34/22 |
| `KC` | Aríete de Gelo | Combo fluido de chute: três chutes, um Fragmento brota do chão e o último chute o manda como aríete (usa os Fragmentos) | 118 + aríete | 3/31/22 |
| `KCF` | Avalanche Negra | → Patinação, dois chutes deslizados e a voadora que leva à parede | 138 | 3/25/22 |
| `KCD` | Sepultura Rasa | ↓ Duas rasteiras e o machado de calcanhar que sela o rival numa lápide de gelo (quique) | 132 | 3/23/22 |
| `KCU` | Coluna Sem Fim | ↑ A meia-lua ergue o rival, os chutes sobem atrás dele e o pisão crava (quique) | 116 | 3/27/20 |
| `KCB` | Meia-Volta Glacial | ← Chuta um Fragmento para trás do rival, passa por cima dele e o coice o joga contra o Fragmento, que explode (usa os Fragmentos) | 128 | 3/34/22 |

### 9.1 Decisões do construtor

- **Reativar a Garra com `SF` de novo** (não `SB`): o golpe oculto `SF~E` entra no lugar do `SF` no quadro em que ele
  começa (gancho `afterState`, a mesma troca de golpe do Yǒng), só se a Garra da própria Ann ainda viaja. O motor não
  cancela um golpe nele mesmo (`F.str`), então a reativação sai depois que o `SF` termina: a Garra vive 52 q a partir
  do quadro 13 e o `SF` dura 33, o que deixa uns 32 q de janela. Por isso a recuperação do `SF` ficou em 18.
- **Enraizar sem cristal:** o Grilhão não usa `frozenT` (o congelamento do `geleira`); ele mexe só no andar (`moveK 0,08`
  por 50 q), trava o pulo (`noJump`) e o gerente segura o deslocamento de corrida e passo rápido enquanto o pé está preso.
  Tudo aplicado em `onContact` e no gerente, que rodam depois dos dois slots (simétrico).
- **Fragmentos:** um `MoveGoWorld` de 3 corpos e nenhuma junta por Ann (`F.anvW`); só `mg-math.js`. Fontes: `SD`, o fim do
  caminho da Garra, `SU`, `JSD` e o combo `KC`. O quarto substitui o mais velho. Duram 480 q. Golpes pesados de Ann
  (marcados `anvRam`) os chutam como aríete (dano pela velocidade, 28 a 48); o giro defensivo do rival os rebate e a
  invulnerabilidade a projétil os deixa passar. A Agulha e o Mausoléu os detonam (espinhos radiais, 30 cada).
- **Mausoléu no vazio:** os 14 q de recuperação depois do estouro ficam sem invulnerabilidade, punível.
- **Vigia Gélida:** a efígie é um projétil que só estoura no toque do corpo do rival (não é parede: não segura projétil).
- **Depois da revisão (7/12/2026):** a cabeça é a Coroa de Geada Partida (tiara de estilhaços da testa para cima, halo
  partido atrás) com o véu de contas sobre os olhos e os dois pontos ciano; rosto de perfil com olho, sobrancelha,
  nariz e boca; cabelo prata um tom abaixo da pele. A trança, na mesma prata do cabelo (`#b8c6da`, não o `#eef5ff` do
  §2: branca, ela lia como um braço de osso), cai sobre o ombro da frente (na guarda ela lê) e desce pelas costas de
  costas; os elos seguem o de cima pelo ângulo (sem a ressonância que a fazia açoitar parada e deitar sobre o braço de
  trás). No meio da virada o volume do cabelo continua redondo atrás do rosto estreito. As mãos são manoplas de gelo escuro de dedos articulados. O vestido tem pregas em leque no
  repouso, fenda onde a coxa empurra e a barra que assenta no chão girando, sem encolher (cone de 38°); deitada,
  guarda o lado e não atravessa o pé. No chute, o forro esticado da coxa à aba de trás tem as dobras que caem do joelho.
- **Supremo:** 292 de dano (abertura 12, quatro garras 4×22, nove espinhos 9×14, final 66), cena de 300 q. Na nave,
  quatro rainhas veladas, uma por garra, com véu de cinco pregas de gelo e gota na ponta (não três, nem grade de contas).
- **Agulha que mergulha:** a `SN` sai na altura do peito (y −118) e nunca tocaria um Fragmento no chão; ela mira o
  Fragmento vivo à frente (30 a 620 u) e desce até ele. Sem Fragmento à frente, vai reta.
- **Alcance das garras:** os golpes da mão da frente (`L1`, `LF`, `LD`, `LB`, `JL`, `JLD`) têm a hitbox até a ponta das
  garras de cristal desenhadas (~32 u além da mão); os da mão de trás, que não tem garras, ficam na mão. Dano e quadros
  da tabela não mudaram.
- **IA:** plano `poke` perto (alcance 170, distância 210) em vez de `zoner` de longe, e o Mausoléu mais raro (só quando
  pressionada; chance por quadro 0,04 com Fragmentos no chão e 0,01 sem, antes 0,14 e 0,03): de longe, andando a 205 para trás, ela perdia o nível 4 (33%).
  Depois da revisão (7/12/2026): Grilhão fora do neutro da CPU (`shackle` 0, perdia trocas de perto; segue na
  assinatura), Garra no neutro 0,06 e Trono contra pulo 0,2. Nível 4 de 42% para 47–49% no molde (46% nos nove
  cruzamentos de estilo); nível 8 entre 49% e 57%. Vida e dano não mudaram.
