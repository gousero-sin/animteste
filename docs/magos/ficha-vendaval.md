# Ficha: Vendaval, o Monge Feiticeiro do Vento (`vendaval`, prefixo `vdv`, motor 4.5)

Variante feiticeira do Monge do Vento (`wind`). Pedido do usuário: "use realmente o elemento como monge feiticeiro... o
vento usará um bastão bo, de bambu". Escrita pelo construtor em 5/12/2026, antes de construir (plano:
`docs/plano-monges-feiticeiros.md`).

## 1. Conceito

O mesmo gajeiro do Templo Nevado, anos depois: largou o tessen e o mastro e aprendeu a DESENHAR o vento. Com o bastão de
bambu ele risca correntes de ar que ficam no palco e levam tudo o que entra nelas. Não escolhe para onde o mundo sopra
(isso é o Monge do Vento): faz rios de ar com começo, fim e sentido, e luta dentro deles.

- Nome no jogo: **Monge Feiticeiro do Vento**; curto **VENDAVAL**; glifo **嵐** (a montanha sobre o 風: o vento do templo).

## 2. Visual (o mesmo monge, outra disciplina)

- **Fica do `wind`:** o mais alto da Ordem (escala 1,08), ombros em V, cintura fina; cabeça raspada, pele curtida de sol,
  orelhas de abano, olho estreito, o 風 açafrão na testa; túnica cruzada em breu quente, mangas largas presas no antebraço
  por faixas, faixa de cintura AÇAFRÃO com o nó do lado e as pontas soltas (pano), calça arregaçada, pés enfaixados, mala de
  madeira escura com conta-guru de bronze e borla açafrão (física), selo 風 nas costas. Desenho copiado e adaptado, com o
  prefixo `vdv`.
- **Sai do `wind`:** o tessen, o mastro, o cordão de bandeiras e o sino.
- **Entra (feiticeiro):**
  - **Bastão bo de bambu** (`weapon: 'bo'`, 176 × 1,08 ≈ 190 u, flexão física do motor): bambu de verdade, verde-palha
    (`#a7a24e`, luz `#dcd68c`, nó `#5f6627`), gomos de ~30 u com o anel do nó saltado, a ponta da frente cortada em bisel
    mostrando o oco, **seis furos de flauta** perto da ponta e o bocal na ponta de trás (é uma flauta de sopro pela ponta, um
    shakuhachi gigante), a pegada do meio enrolada em cordão açafrão. Na ponta da frente, um cordão com **dois talismãs** de
    papel (física, `PhysRope`). Contorno de tinta `#0d0f12` e fio de luz açafrão.
  - **O bambu e o rosto** (correção da revisão, só apresentação, `draw-vendaval-rig.js`): canal de profundidade `pl` por
    pose (o bambu atrás do corpo ao correr, no coice de costas, ao armar a faixa e no assobio); os giros acima da cabeça
    (HU, SD, HD, LCU, KC) e o da cintura (JSD, o gesto parado) são **hélice** (`bl`/`ba`): o bambu deitado gira em volta da
    mão, encurtado pelo cosseno do giro, com o disco borrado da hélice; a hitbox é o bambu inteiro deitado (sa 0, pegada
    no meio). Entre as chaves (arcos e atrasos do motor 4.5), se o bambu da frente passa a menos de 0,9 × o raio do
    centro da cabeça, ele gira em volta da mão da frente o mínimo que o tira dali (a mão de trás vai junto); sem saída em
    64°, passa para trás da cabeça. Na flauta (bocal na boca) o limite é 0,82 × o raio.
  - **Três talismãs de vento** (ofuda de papel com 嵐 em tinta) que **orbitam** o monge: cada um é uma corrente por riscar.
    Riscou, o talismã some (vira a corrente); a corrente acabou, ele volta. É a leitura da mecânica no corpo.
  - **Marcas que acendem:** espirais de vento pintadas em açafrão nos antebraços e o 風 da testa brilham ao conjurar.
  - **Aura:** fitas de ar finas em volta das pernas quando há corrente no palco; folhas de bambu soltas no vento dele.

## 3. Mecânica: CORRENTES (determinística, simétrica, só na simulação)

- O bastão **risca correntes de ar** que ficam no palco: até **3** ao mesmo tempo (a quarta apaga a mais velha), **360
  quadros** cada (as últimas 30 esmaecendo). Três tipos:
  - **Faixa** (horizontal): 400 u de comprimento, 120 de altura, centrada a 100 u do chão, com sentido. Quem tem o centro
    do corpo nela é levado a **180 u/s** no sentido dela (andando, defendendo, no ar baixo). O monge na própria faixa,
    andando ou golpeando a favor, **surfa**: +300 u/s; parado ou contra, não é levado. Projétil livre: +36 u/s por quadro
    no sentido da faixa (até 1000). **Projétil do rival que vira dentro da faixa passa a ser do monge** (a corrente devolve).
  - **Coluna que sobe**: 128 u de largura, do chão a 600. Quem está no ar dentro sobe: −3300 u/s² (o monge −3900), até
    −620 u/s (o monge −760), no máximo 50 quadros por voo. Projétil sobe (−30 u/s por quadro) e perde 1,5% de vx.
  - **Descida**: 128 u de largura, do chão a 600. No ar: +2800 u/s² e vx × 0,9 por quadro (o pulo despenca). No chão:
    anda e corre a 70% (moveK). Projétil livre do rival desce (+40 u/s por quadro) e **morre no chão**; o do monge rasa o chão.
- **REDEMOINHO** (a roda que se fecha): com uma corrente de cada tipo viva e os três centros dentro de **520 u**, as três
  se fecham num redemoinho no centro delas (raio 170, 150 quadros). O rival que estiver nele (ou entrar) fica **PRESO**
  girando no olho a 60 u do chão (os golpes de chão alcançam) por até **40 quadros** ou 4 acertos; um acerto que quica
  (`wb`/`gb`) solta antes, fora dos 10 primeiros quadros (o golpe que fechou a roda ainda chega). Fora dele, até 480 u, o
  rival é puxado 4 u por quadro para o centro; os tiros do rival que entram são engolidos (só os que um choque comum de
  tiros também apagaria: sem `noClash`). Uma prisão por redemoinho.
- **Tiro com passo próprio** (o de `tide`, `koi`, `kane` e a maior parte do elenco): a corrente só o desloca, 6 u por
  quadro no sentido dela (na descida ele só desce, não morre); não muda de dono. Só o tiro livre é devolvido.
- **O que não é tiro, a corrente não toca** (molde `gngTiroVem`, capoeira): parado, sólido, preso (`hold`), inativo
  (`active()` falso: marionete, selos, gerentes), permanente (vida acima de 600 quadros), sem dano ou marcador do motor
  (`noReflect` com `noClash`).
- **Quebrar o fôlego:** golpe grande (`big`) ou especial que acerta o monge apaga a corrente mais nova; o supremo do rival
  apaga todas.
- **Regras de motor:** cada corrente é uma entidade sem corpo (`solid`, em x = 1e6, dono = rival, slot do monge em `P.vdv`,
  molde `chrono`), anda no `projStep`, depois dos dois lutadores (simétrica nos slots 0 e 1); os roteiros dos combos leem o
  rival do fim do quadro passado e compensam o passo dele (molde `capoeira`). Projétil sólido, preso ou parado não é levado.
- **Diferente do `wind`:** nada de direção global, Força ou Virada: o vento é local, desenhado com o bastão, com geometria
  e duração no palco. Diferente de `ink` (traço que mancha), `gate` (portas), `shen` (pilares) e `holy` (horizonte).

## 4. Golpes (49)

| id | nome | o que faz | dano |
|---|---|---|---|
| L1 | Ponta do Bambu | estocada curta; o fio de ar alonga a ponta | 30 |
| L2 | Gomo de Revés | a ponta de trás gira de revés e assobia | 32 |
| H | Sopro de Flauta | o bambu na boca: sopra um cone de ar que empurra longe | 64 |
| HF | Lança de Ar | estocada que solta uma lança de ar até 200 u | 68 |
| HU | Bambu que Gira | o bo gira acima da cabeça: redemoinho curto que ergue | 56 |
| K | Chute de Rajada | chute com o ar junto | 48 |
| KD | Rasteira de Folhas | varre rente, as folhas sobem, derruba | 48 |
| JL / JK / JH | Ponta no Ar / Chute do Alto / Bambu que Cai | aéreos; o JH desce com a rajada | 34 / 44 / 60 |
| SN | Meia-Lua de Vento | lâmina de ar em meia-lua (640 u/s); acelera na faixa, sobe na coluna | 44 |
| SF | Faixa de Través | varre o bo na horizontal e risca uma FAIXA para a frente | 46 |
| SD | Coluna que Sobe | crava o bo, gira-o como hélice acima da cabeça e ergue uma COLUNA a 150 u; quem está nela sobe | 40 |
| SU | Rajada que Desce | aponta o céu e puxa uma DESCIDA a 120 u; quem está no ar despenca e quica | 40 |
| SB | Vácuo | risca uma FAIXA de volta, para ele: o rival vem | 24 |
| HD | Tornado que Anda | crava o bo e solta um tornado pequeno que anda 220 u/s (3 toques, ergue) | 3 × 18 |
| HB | Assobio de Bambu | gira o bo atrás, o oco assobia e o vácuo puxa | 40 |
| JS | Bala de Ar | no ar, sopra pelo bambu: bala de ar em diagonal para baixo | 36 |
| JSD | Pouso de Redemoinho | desce girando o bo como hélice na cintura; no chão a rajada sai dos dois lados | 40 + 24 |
| LF / LU / LD / LB | Passo na Corrente / Fio que Sobe / Bambu Rente / Gomo que Puxa | por direção; o LF é feitiço: risca uma faixa curta sob os pés, surfa nela e a ponta da faixa bate | 32 / 32 / 30 / 30 |
| KF / KU / KB | Chute que Voa / Salto com Vara / Coice de Remoinho | o KU é feitiço: uma coluna pequena o ergue com quem está em cima (o dobro dentro de uma coluna dele) | 54 / 52 / 56 |
| JLD / JHD / JKD | Ponta que Desce / Bambu Martelo / Pisão de Rajada | aéreos de ↓; o JLD é feitiço: a rajada desce até o chão e leva quem está embaixo | 34 / 60 / 46 |
| etapas 2 | LF2 LD2 LU2 LB2 K2 KF2 KD2 KU2 KB2 | a mesma entrada, com o ar junto | 28–40 |
| X | Olho do Vendaval | supremo (§6) | 268 + 12 por corrente |

## 5. Dez combos fluidos (todos `cancel: ['X']`, último acerto `big: 2`)

| combo | nome | acertos / dano | coreografia |
|---|---|---|---|
| LC | Três Sopros | 3 / ~118 | dois toques e o sopro de flauta à queima-roupa |
| LCF | Corrente que Leva | 4 / ~132 | risca uma faixa e surfa nela 260 u levando o rival; a meia-lua o arremessa |
| LCD | Raiz do Vento | 3 / ~116 | dois rasantes de folhas e a rajada que brota do chão (derruba) |
| LCU | Coluna de Bolso | 4 / ~120 | uma coluna pequena ergue o rival, dois giros no ar e a descida que crava |
| LCB | Vácuo do Gomo | 3 / ~118 | três revezes recuando, a sucção traz o rival (para a 70) |
| KC | Ciclone de Pés | 5 / ~138 | chutes girando num anel de ar que estoura |
| KCF | Bala de Flauta | 4 / ~138 | três chutes e o tiro da flauta encostado (quica na parede) |
| KCD | Folhas que Varrem | 3 / ~134 | a rasteira levanta o rival deitado num colchão de folhas; o bo crava |
| KCU | Vara Alta | 4 / ~138 | salta com vara levando o rival e desce com o bambu de cima |
| KCB | Redemoinho Curto | 3 / ~134 | dois giros de costas fazem um redemoinho de bolso que segura; o coice devolve |

## 6. Supremo: Olho do Vendaval (`CINE.vdvOlho`, 300 quadros)

Ele crava o bambu e toca: o céu vira um **bambuzal no vendaval** (colmos que vergam, folhas voando); as correntes do palco
correm para ele e se torcem num **tornado gigante**; o rival sobe ao olho; cinco rajadas de folhas cortam (cinco cores de
luz no verde); ele salta com vara pela parede do tornado e cai do olho com o bambu. Dano: toque 8 + 5 × 22 + final 150 =
**268**, mais **12 por corrente viva** na ativação (até +36, entra antes do final, não nocauteia). Depois: palco limpo e os
três talismãs de volta.

## 7. IA (`aiHook`)

Meia distância sem faixa: Faixa de Través e Meia-Lua (a lâmina acelera nela). Rival no ar chegando: Rajada que Desce.
Perto e rival no chão: Coluna que Sobe e aéreos na coluna. Com dois tipos no palco e o rival no meio: risca o terceiro
(o redemoinho) e entra batendo. Tiro livre do rival vindo: Faixa para devolver. Rival preso: combo. Nos níveis altos
(`cfg.iq`, do 5 ao 9) monta a roda de propósito: com uma corrente e o rival perto risca a segunda de outro tipo, e fecha
o redemoinho com mais vontade (nível 8: ~2,5 redemoinhos por partida; o nível 4 não muda). Estatísticas: vida 1000,
andar 270/240, corrida 660, pulo 1280/1040, gravidade 2900, peso 0,95.
