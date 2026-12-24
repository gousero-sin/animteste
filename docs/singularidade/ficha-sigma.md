# Ficha: Sigma, a Própria Singularidade (`sigma`, prefixo `sgm`, motor 5.0 MoveGo)

Pedido do usuário em 6/12/2026: criar um lutador novo no motor 5.0 (`MoveGo`), **Sigma**, manipulador de
singularidades — ele não é somente um deus, mas sim **a própria singularidade**, capaz de criar singularidades
menores, teleportar com **Buraco Branco** e manipular a **distorção temporal em projéteis**, entre outros poderes
relativísticos.

Pasta do projeto: `docs/singularidade/` (esta ficha) e `out/singularidade/sigma/` (capturas, scripts e relatórios).
Prefixo global de 3 letras: **`sgm` / `SGM_`** (verificado livre em todo `src/`, `tests/` e `tools/`).

---

## 1. Conceito

Onde outros seres cósmicos veneram o vazio ou empunham fragmentos estelares, **Sigma é o próprio ponto de curvatura
infinita** — a singularidade viva que assumiu postura soberana. Ele não se curva ao peso do universo como o Santo do
Vazio (`holy`): ele é ereto, geométrico, luminoso e abissal ao mesmo tempo. No centro de seu peito pulsa o **Ponto
Zero**; atrás de seus ombros gira um **Giroscópio de Einstein** de platina e luz dobrada.

Sigma molda **Micro-Singularidades físicas** (corpos rígidos reais no solver MoveGo dentro da simulação), dobra e
congela a passagem do tempo sobre **projéteis** (os próprios e os do rival), funde singularidades em **Colapsos
Binários** e rasga o espaço para irromper em **Buracos Brancos** — o inverso temporal de um buraco negro, que o
teleporta e cospe luz e matéria para fora numa onda explosiva.

- **Nome no jogo:** `Sigma, a Própria Singularidade`
- **Curto:** `SIGMA`
- **Glifo:** `奇` (singularidade, *qídiǎn* — único no elenco)
- **Motor:** `engine: 5` (MoveGo)
- **Aba (integração):** `COSMOS` (junto de `holy`, `pulsar`, `nauta`, `astra`, `peri`)
- **Cenário de casa (integração):** `acrecao` (Disco de Acreção)
- **Plano de luta:** `zoner` híbrido com pressão de teleporte (controla espaço com Micro-Singularidades e Lanças de
  Fótons dilatadas no tempo, e fecha distância com o Salto do Buraco Branco).
- **Referências de qualidade:** Iara (`tide`), Monge do Vento (`wind`), Destiny (`destiny`), Rōnin (`ronin`), Mestre
  das Marionetes (`puppeteer`) e Yǒng (`yong`). Desenho (`draw-sigma*.js`) com **≥ 26 KB**, total entre **160 e
  260 KB**, nenhum arquivo acima de 800 linhas.

---

## 2. Visual (inconfundível com `holy`, `pulsar`, `sanctum` e `chrono`)

BlackHoly (`holy`) é preto chapado, curvado, sem rosto e laranja-dourado. **Sigma** segue a estética oposta e
soberana: **obsidiana-índigo com fraturas de plasma ciano-estelar, platina geométrica e luz branca-azulada**.

- **Silhueta (`scale: 1.04`, `lw: 14`, `tw: 21`, `hr: 20`):** figura alta, ereta, ombros angulosos de sobrecasaca
  cósmica, postura flutuante-precisa. A **30% de tamanho**, três marcas únicas saltam em palco claro (neve, necrópole)
  e palco escuro (lava, abismo, acreção):
  1. **Giroscópio de Einstein (`draw-sigma-rig.js`):** dois anéis elípticos inclinados e contra-rotativos de platina e
     ciano (`#cfdcf2` / `#5ce1ff`) flutuando atrás dos ombros com 4 marcas de grau e 2 satélites orbitais que inclinam
     com a velocidade do corpo e acendem branco-ouro no Buraco Branco e na Dilatação Temporal.
  2. **Coroa-Elmo Fendida + Prisma Flutuante:** cabeça em elmo angular de obsidiana (`#141028`) com cristas de platina,
     cortada verticalmente ao meio por uma **fenda luminosa de singularidade** (núcleo branco-ciano `#eef9ff` + íris
     gravitacional) e um pequeno **prisma-diamante** pairando acima do topo da cabeça.
  3. **Sobretudo de Horizonte (`SgmMantleFlap`):** duas abas assimétricas longas penduradas na cintura (frente e trás),
     simuladas por **ângulos presos num cone de ±36°** (mesma arquitetura à prova de esticamento do Yǒng: comprimento
     ≤ 1,01×, sem cruzar fileiras, sem virar prancha). Azul-índigo profundo por fora (`#1d173d`), forro de céu
     relativístico ciano-violeta (`#2d1f66` / `#5ce1ff`) por dentro, barra de platina geométrica e duas **Fitas de
     Fótons** (`PhysRope`, travadas a ≤ 1,10×) saindo da gola alta.
- **No peito:** o **Ponto Zero** — núcleo minúsculo de breu absoluto cercado por anel de fótons branco-ciano afiado e
  arcos de lente violeta que pulsam com o número de Micro-Singularidades ativas (0, 1 ou 2).
- **Nos antebraços e mãos:** manoplas segmentadas de obsidiana com anéis de platina orbitando os punhos e 5 gestos de
  mão (`aux` / `nk`): `0` dedos cósmicos abertos, `1` punho fechado, `2` pinça de singularidade (polegar + indicador),
  `3` palma aberta de dilatação temporal (com relógio/lente na palma), `4` estalo de buraco branco.
- **Contorno e leitura:** halo de tinta `#090614` + fio de luz prateado-ciano `rgba(180,236,255,0.52)` ao redor da
  silhueta inteira (garante recorte impecável na Lava, na Neve e na Necrópole).
- **Sem sangue (`look.bloodless: '#5ce1ff'`):** impactos no corpo dele soltam estilhaços de refração e poeira estelar
  ciano-prata, e `view.wounds.length = 0`.
- **Queda e Nocaute no MoveGo 5.0 (só apresentação):** ao cair (`down`/`koDown`), os antebraços e a coroa/cabeça se
  desacoplam brevemente em micro-gravidade (`body.detach`) unidos por fios finos de lente gravitacional, e reencaixam
  suavemente em rampa (`body.rejoin`) ao levantar. No KO final, o Ponto Zero colapsa num clarão branco que se apaga.
- **Paleta (hex):**
  - Tinta: `#090614` · Obsidiana: `#141028` · Sobretudo: `#1d173d` · Sombra: `#100c22` · Ardósia cósmica: `#2f285c`
  - Platina: `#cfdcf2` · Platina brilho: `#eef8ff` · Ciano Singularidade: `#5ce1ff` · Ciano profundo: `#1a7fa8`
  - Violeta Lente: `#9b6dff` · Violeta escuro: `#4b2d8f` · Buraco Branco (clarão/aceleração): `#fff4c4` / `#ffffff`.

---

## 3. Mecânica: SINGULARIDADES, BURACO BRANCO & DISTORÇÃO TEMPORAL

Estado 100% na simulação, determinístico, simétrico nos slots 0 e 1 (inclusive em **Sigma × Sigma**), clonável por
`structuredClone` (apenas números, arrays simples e um `Float64Array` `F.sgmW`).

### 3.1 Micro-Singularidades Físicas (MoveGo na Simulação)
- Até **2 Micro-Singularidades** vivas ao mesmo tempo (`SGM_MAX = 2`), cada uma um corpo rígido livre num
  `MoveGoWorld` de 2 corpos e 0 juntas (`F.sgmW`, `MoveGoWorld.adopt`, só `mg-math.js`, paredes em `|x| = ARENA.half - 24`,
  chão `y = 0`, teto suave em `-340`, baixa gravidade `grav = 0.08` quando estabilizada, quique elástico `rest: 0.72`).
- **Estados de cada slot `i ∈ {0, 1}` (`F.sgmS[i]`):**
  - `0` (`SGM_OFF`): inativa.
  - `1` (`SGM_FLY`): recém-lançada, movendo-se rápido (`speed ≥ 260`). Enquanto voa rápido e não acertou (`F.sgmHit[i] === 0`),
    causa dano ao tocar o rival (testado no gerente `PROJ.sgmMestre`, respeitando `O.pinv` e `reflect`!) e possui um
    **projétil-radar** (`PROJ.sgmOrbe`) para a IA rival e kits de absorção/reflexo enxergarem a ameaça.
  - `2` (`SGM_ORBIT`): estabilizada (após desacelerar ou completar 28 quadros de voo). Paira levemente no ar por até
    **360 quadros** (6 s). **Não emite projétil-radar** (assim a IA rival não bloqueia à toa!), não causa dano passivo
    contínuo, mas:
    1. Exerce **curvatura gravitacional suave** no rival dentro de **195 u** (`0,65 u/q` no chão, `1,35 u/q` no ar,
       puxando para o centro da singularidade — nunca em cinemática, agarrão ou KO).
    2. **Distorce o tempo dos projéteis** que passam a menos de **145 u** (§3.2).
    3. Serve de **âncora para o Teleporte do Buraco Branco (`SB`)** (§3.3).
    4. Atrai a outra Micro-Singularidade de Sigma com impulso MoveGo; se as duas chegarem a **≤ 78 u** uma da outra
       (com pelo menos 18 quadros de vida), ocorre o **COLAPSO BINÁRIO**: ambas se fundem numa onda gravitacional
       (raio 160 u, **52 de dano**, lança o rival para cima!).
- Se Sigma criar uma 3ª Micro-Singularidade, a mais antiga colapsa suavemente (sem dano) para ceder o lugar.

### 3.2 Distorção Temporal em Projéteis
Funciona no gerente `PROJ.sgmMestre` (em `projStep`, após os dois slots), filtrando rigorosamente apenas projéteis
reais (ignora `solid`, `hold`, `active() === false`, `life > 600` permanentes, `noReflect && noClash` sem dano).
- **1) Dilatação por Horizonte (Passiva nas Micro-Singularidades + Ativa no `HD`):**
  - Qualquer projétil do **rival** dentro de **145 u** de uma Micro-Singularidade de Sigma — OU dentro do **Domo de
    Dilatação Temporal** (`HD`, raio **250 u**, dura **95 quadros**) — sofre **Dilatação Extrema**:
    - O gerente compensa `88%` do deslocamento do quadro (o projétil avança a apenas **12% da velocidade**, quase
      congelado no espaço!) e compensa `P.t` para que ele fique suspenso no horizonte de eventos (até 90 quadros de
      estase, marcados em `P.sgmDil`), visivelmente envolto por anéis temporais ciano-prata!
  - Qualquer **Lança de Fótons** do próprio Sigma (`PROJ.sgmFoton`, disparada por `SF` ou `JSD`) que atravessar uma
    Micro-Singularidade entra em **Lente Relativística** (`P.sgmWarp`):
    - **Congela por 10 quadros** no horizonte da singularidade (carregando luz branca-ouro),
    - Depois **dispara em estilingue temporal** a **1,6× a velocidade**, com **+14 de dano** e ângulo redirecionado na
      direção da altura do rival! (No máximo 1 estilingue por lança.)
- **2) Inversão Causal (`HB` — Estalo Temporal, ou saída de `SB` Buraco Branco perto de projétil dilatado):**
  - Todo projétil **do rival** que estiver **Dilatado** (em estase no Domo ou numa Micro-Singularidade) tem a **flecha
    do tempo invertida**: troca `P.owner = F.slot`, inverte `P.vx = -P.vx * 1.65` (ou aponta para o rival a 920 u/s se
    estava quase parado), ganha **+25% de dano** (`P.hitOverride`) e rasga de volta contra o criador!
  - Todo `PROJ.sgmFoton` do próprio Sigma que estiver suspenso no Domo (`HD`) é **liberado instantaneamente em
    sobrecarga temporal** (`1,7× velocidade`, `+12 dano`)!
- **3) Efeito no rival dentro do Domo (`HD`):** enquanto dentro do Domo ativo, o rival sofre leve dilatação de passo
  (`moveK = 0.78`, `moveT = 3`).

### 3.3 Teleporte com Buraco Branco (`SB` — Salto do Buraco Branco, recarga 75 quadros)
- Sigma dobra o espaço em torno de si (intangível nos quadros 5–13, `vis: 0` nos quadros 7–12) e **irrompe de um
  Buraco Branco** no quadro 13:
  - **Com Micro-Singularidade ativa:** escolhe a Micro-Singularidade mais próxima do rival (ou, se o jogador segurar
    `←` no quadro 5, a mais distante para recuo tático!), **converte-a em Buraco Branco** (consumindo-a), teleporta
    Sigma para a posição `(sx, sy)` dela (se no ar, entra no estado aéreo/queda controlada após a erupção!), e libera a
    **Erupção do Buraco Branco** (caixa de explosão 220×200 centrada na saída, **44 de dano**, lança para cima/fora,
    **inverte projéteis dilatados próximos** e gera uma onda de choque branca-ciano!).
  - **Sem Micro-Singularidade ativa:** abre um Buraco Branco direto **atrás do rival** (a 96 u atrás dele se estiver a
    ≤ 440 u e couber na arena; senão avança 240 u, ou recua 220 u segurando `←`), com erupção menor (**34 de dano**,
    lança de leve).
- **Gerente único (`PROJ.sgmMestre`):** um por partida, no início de `M.projectiles`, `solid: true`, `x = 1e6`,
  `y = -9000`, dono trocado, `t = 1000`, `active() => false`. Medido contra oráculo para provar impacto zero na IA
  rival!

---

## 4. Status

Mediana do elenco (60 lutadores): `hp 980`, `walkF 262`, `walkB 228`, `run 635`, `weight 0.96`, `jumpV 1320`,
`gravity 3300`, `dashV 1020`.

Sigma fica muito próximo da mediana, ligeiramente mais leve e flutuante (entidade relativística), com 2 pulos e 1 dash
aéreo:
- `hp: 960`
- `walkF: 256`, `walkB: 224`, `run: 620`
- `dashV: 1020`, `dashF: 15`, `dashInv: [2, 8]`, `bdashV: 900`, `bdashF: 16`, `bdashInv: [1, 9]`
- `jumpV: 1340`, `jump2V: 1120`, `jumpX: 310`, `airAccel: 2200`, `airMax: 340`, `jumpPre: 4`
- `gravity: 3150`, `fallMax: 1500`, `maxJumps: 2`, `weight: 0.94`
- `airDashes: 1`, `airDashV: 880`, `airDashF: 14`, `wallJumpX: 600`

---

## 5. Especiais e Golpes de Assinatura

- `SN` **Micro-Singularidade**: lança um núcleo físico (MoveGo) que causa dano no voo rápido, quica nas paredes e
  estabiliza em órbita (puxa de leve, dilata projéteis, ancora o Buraco Branco e funde com outra em Colapso Binário).
- `SF` **Lança de Fótons**: dispara uma lança de luz relativística (`PROJ.sgmFoton`); ao cruzar uma Micro-Singularidade,
  congela 10 quadros no horizonte e dispara em estilingue acelerado (+14 dano, 1,6× vel).
- `SD` **Poço de Curvatura**: golpe baixo de pinça que planta uma Micro-Singularidade próxima e baixa no palco (armadilha
  de espaço, lente para `SF` ou gatilho de Colapso Binário).
- `SU` **Fenda Ascendente**: antiaéreo (invulnerável 1–6) que abre uma fenda branca sob os pés e sobe em espiral de
  horizonte; pulsa qualquer Micro-Singularidade a menos de 260 u.
- `SB` **Salto do Buraco Branco**: teleporte explosivo (recarga 75 q); converte uma Micro-Singularidade em Buraco Branco
  (ou abre um atrás do rival), erupção de saída e inversão de projéteis dilatados.
- `HD` **Dilatação Temporal**: expande um Domo de Horizonte à frente (95 quadros) que congela projéteis (do rival e os
  de Sigma) a 12% da velocidade e desacelera o passo do rival dentro dele; pulso de 42 de dano de perto.
- `HB` **Inversão Causal**: estala os dedos (reflexo 4–16), inverte imediatamente todo projétil dilatado no palco contra
  o rival a 1,65× de velocidade e puxa quem estiver à frente (50 de dano).
- `JS` **Semente Orbital**: no ar, arremessa uma Micro-Singularidade em diagonal para baixo (quica no chão e estabiliza).
- `JSD` **Queda de Fóton**: no ar, dispara uma Lança de Fótons em diagonal para baixo (acelera se cruzar uma
  singularidade!) enquanto recua levemente no ar.
- `X` **Horizonte do Big Crunch**: supremo cinematográfico (`CINE.sgmBigCrunch`, 300 quadros, **290 de dano**).

---

## 6. Supremo — **Horizonte do Big Crunch** (290 de dano)

Abertura (`X`, 14 de dano): estalo de singularidade captura o rival. O céu vira um campo profundo de lentes de Einstein
concêntricas. Três Micro-Singularidades cercam a vítima em triângulo; doze Lanças de Fótons disparam e **congelam no
tempo** a centímetros do alvo num segundo de silêncio absoluto, antes de perfurá-lo em 6 rajadas aceleradas (`6 × 16 = 96`).
Sigma então salta em **3 Buracos Brancos consecutivos** ao redor da vítima (`3 × 22 = 66`), empurrando as três
singularidades para um único **Ponto Zero** que implode tudo em silêncio e explode no **Buraco Branco Primordial**
(`114`, `wb: true`, clarão branco-ciano-ouro, estilhaços prismáticos 3D no Kairos). Total: `14 + 96 + 66 + 114 = 290`.

---

## 7. Sons (`src/audio/sfx-sigma.js`)

Identidade sonora única: **sub-grave gravitacional pulsante** (senoide que desce em rampa), **estalo cristalino de
refração** (parciais metálico-vítreas agudas de lente), **tic-tac relativístico que desacelera** (na Dilatação Temporal),
**varredura invertida + estouro branco brilhante** (no Buraco Branco, som que "suga" e depois explode luminoso),
**ressonância binária** (batimento de duas frequências que convergem na fusão) e **coro harmônico abissal** no Big Crunch.

---

## 8. IA (`AI_PLUS.sigma`)

- Planta **Micro-Singularidade (`SN` / `SD`)** a média/longa distância quando tem menos de 2 ativas; busca fundir duas
  perto do rival ou alinhar uma entre ele e o alvo.
- Dispara **Lança de Fótons (`SF`)** através de uma Micro-Singularidade ativa (a jogada de lente relativística!).
- Usa **Salto do Buraco Branco (`SB`)** quando há uma Micro-Singularidade perto do rival (a jogada assinatura: teleporte
  ofensivo com erupção!) ou para punir/atravessar de surpresa.
- Reage a projéteis reais do rival com **Dilatação Temporal (`HD`)** ou **Inversão Causal (`HB`)**; quando já há projétil
  dilatado, dispara `HB` para revertê-lo!
- Usa `SU` de antiaéreo contra rival pulando perto, e `X` com barra cheia e alvo vulnerável ao alcance.
- Meta: mecânica em > 80% das partidas, taxa de vitória entre **40% e 60%** nos níveis **4 e 8** em 2 sementes (N = 6).

---

## 9. Tabela dos 49 Golpes

Calibrada pela mediana atual do elenco (60 lutadores): L1 32/5, L2 34/6, H 78/13, HF 74/13, HU 62/10, K 50/7, KD 50/8.
Tempos em quadros (`s/a/r`). Todos os 49 golpes visíveis têm nome em português do Brasil; os 10 especiais (`SN SF SD SU
SB HD HB JS JSD X`) têm `desc` com > 40 caracteres.

| comando | nome | o que faz | dano | s/a/r |
|---|---|---|---|---|
| L1 | Pulso de Horizonte | corte rápido de palma com arco de lente ciano | 32 | 5/3/11 |
| L2 | Pinça de Curvatura | segunda palma cruzada que contrai um ponto de luz | 34 | 6/3/13 |
| H | Compressão Abissal | as duas mãos fecham uma micro-esfera gravitacional à frente | 76 | 13/4/20 |
| HF | Avanço Relativístico | desliza dobrando o espaço e bate com a palma em arco largo | 74 | 13/5/20 |
| HU | Eixo Ascendente | ergue uma coluna de lente de baixo para cima; lança | 62 | 10/5/20 |
| HD | Dilatação Temporal | abre o Domo de Tempo (95 q): congela projéteis a 12% e freia o rival; pulso perto | 42 | 12/5/20 |
| HB | Inversão Causal | estalo temporal (reflexo 4–16): inverte todos os projéteis dilatados e puxa à frente | 50 | 14/4/19 |
| K | Chute de Órbita | chute frontal com anel de fótons no calcanhar; empurra | 50 | 7/4/14 |
| KD | Rasteira do Vazio | varrida rente ao chão com risco de horizonte; derruba | 50 | 8/5/17 |
| SN | Micro-Singularidade | lança um núcleo físico (MoveGo) que acerta no voo, quica e estabiliza no palco | 48 | 11/3/19 |
| SF | Lança de Fótons | projétil de luz dobrada; cruzando uma singularidade congela 10 q e dispara acelerado (+14) | 38 (52) | 11/3/19 |
| SD | Poço de Curvatura | pinça baixa que planta uma Micro-Singularidade próxima; baixo | 32 | 11/4/19 |
| SU | Fenda Ascendente | antiaéreo invulnerável (1–6): sobe num arco de buraco branco e pulsa singularidades | 64 | 6/8/22 |
| SB | Salto do Buraco Branco | teleporte (recarga 75 q): irrompe numa Micro-Singularidade (44) ou atrás do rival (34) | 34 / 44 | 13/5/17 |
| JL | Toque Estelar | corte de palma diagonal no ar | 34 | 5/4/11 |
| JK | Joelho de Lente | joelhada com arco ciano no ar | 46 | 6/5/12 |
| JH | Colapso Aéreo | as duas mãos descem fechando uma lente no ar; crava | 62 | 9/7/13 |
| JLD | Corte Descendente | palma inversa descendo no ar | 34 | 5/4/11 |
| JHD | Meteoro do Ponto Zero | mergulha envolto em lente; ao pousar, onda gravitacional baixa | 58 | 8/28/12 |
| JKD | Calcanhar Orbital | chute diagonal para baixo no ar que quica no rival | 46 | 6/14/10 |
| JS | Semente Orbital | no ar, lança uma Micro-Singularidade em diagonal para baixo (quica e estabiliza) | 44 | 8/3/16 |
| JSD | Queda de Fóton | no ar, dispara Lança de Fótons em diagonal para baixo (estilingue em singularidade) | 36 (50) | 8/3/16 |
| LF | Passo Dobrado | passo à frente com estocada de palma | 36 | 6/3/13 |
| LU | Palma Zenital | palma de trás sobe em arco alto; ergue | 34 | 6/4/14 |
| LD | Pinça Rente | agachado, risco gravitacional no tornozelo; baixo | 32 | 6/3/13 |
| LB | Revés de Maré | meia-volta com a palma inversa; puxa | 32 | 5/4/15 |
| KF | Passo de Periélio | avança com chute de ponta em arco | 56 | 8/5/16 |
| KU | Joelho Zenital | joelhada que sobe em anel; lança | 54 | 8/5/21 |
| KB | Coice de Lente | gira de costas e dispara coice com aro ciano | 56 | 9/5/18 |
| LF2 | Segundo Passo Dobrado | avança com a palma inversa | 30 | 6/3/14 |
| LD2 | Segunda Pinça | golpe baixo seguindo a pinça | 28 | 6/3/14 |
| LU2 | Salto Zenital | salta atrás do rival lançado com palma ascendente | 30 | 7/4/18 |
| LB2 | Maré Retrógrada | segundo revés que puxa para perto | 30 | 6/4/15 |
| K2 | Órbita Dupla | segundo chute alto entrando | 40 | 6/4/14 |
| KF2 | Periélio Dobrado | joelhada avançando em anel | 40 | 7/4/15 |
| KD2 | Varrida do Horizonte | pega o rival antes de ele cair do KD | 38 | 6/4/15 |
| KU2 | Joelho Relativístico | salta atrás com joelhada no ar | 40 | 7/4/18 |
| KB2 | Coice Retrógrado | coice girado que puxa | 40 | 6/4/16 |
| LC | Três Horizontes | 3 cortes gravitacionais e a explosão do Ponto Zero | 122 | combo |
| LCF | Lente em Cascata | 2 toques + lança uma micro-singularidade que estoura contra a parede (`wb`) | 128 | combo |
| LCD | Poço Abissal | 2 pinças baixas, fenda no chão e erupção branca por baixo (`kd`, `gb`) | 120 | combo |
| LCU | Ascensão Relativística | ergue, congela 3 lanças de fótons no ar e as libera cravando (`gb`) | 126 | combo |
| LCB | Buraco Branco nas Costas | revés, colapsa e irrompe de Buraco Branco nas costas do rival (`wb`, troca de lado) | 124 | combo |
| KC | Órbita Quíntupla | 4 chutes acendendo anéis orbitais e chute de eixo gravitacional | 138 | combo |
| KCF | Estilingue Gravitacional | 3 chutes acelerando e voadora por dentro de uma lente (`wb`) | 142 | combo |
| KCD | Colapso da Base | 2 rasteiras puxando as pernas e calcanhar que racha o espaço (`gb`) | 136 | combo |
| KCU | Escada de Singularidades | joelho, 2 chutes subindo em micro-lentes e pisão orbital (`gb`) | 140 | combo |
| KCB | Inversão de Eixo | coice, lente gira o rival por cima e calcanhar do Buraco Branco (`wb`, troca de lado) | 138 | combo |
| X | Horizonte do Big Crunch | 3 singularidades, 12 lanças congeladas no tempo, 3 Buracos Brancos e o Big Crunch | 290 | 14/8/24 + cine |

### 9.1 Decisões (registro de alterações durante a obra)

- **Postura base e pés no MoveGo 5.0:** `ready`/`sgmReady` ajustado de `hip: [-2, -84]` (`fF/fB ±34`) para `hip: [-2, -78]` (`fF/fB ±38`) com `loco: { sway: 2, bob: 1.6, lean: 0.75 }` para manter o plantador de pés do 5.0 abaixo do limite de 1,5 u de deriva (`andar e parar`: 1,74 u → **0,79 u**; demais cenas 0,00–0,02 u).
- **Alcance do `LU` e aéreos `JL`/`JK`:** `sgmSky` e `LU` receberam avanço extra (`vel 320`, `pad 28`) para garantir encaixe no 1º balanço a distância 110; `sgmAirPalm` e `sgmAirKnee` inclinados levemente para baixo compensando a gravidade baixa (`3150`) de Sigma.
- **Simetria bit a bit no espelho `Sigma × Sigma`:** a gravação de `Q.sgmPrevX/Y` nos projéteis foi movida para um passo único `sgmStampProjPos(M)` executado após ambos os lutadores concluírem `sgmTimeStep` dentro do gerente único `PROJ.sgmMestre`, zerando desvios no espelho.
- **Sobretudo de Horizonte (`SgmMantleFlap`):** `SGM_FL_NEIGH` fechado de `2,4°` para `1,4°` para manter o leque da aba traseira ≤ 1,15× mesmo durante corridas, pulos e lutas completas (0 cruzamentos, 0 apontando para cima, estiramento ≤ 1,02×).
- **Visibilidade na irrupção do Buraco Branco (`SB` / `LCB`):** `sgmWbHide` usa `vis: 0.02` (acima do corte `0.01` de `drawFighter` e abaixo do `0.05` de `draw-sigma.js`), mantendo as Micro-Singularidades e o Domo Temporal desenhados durante o salto, enquanto `hooks.post` em `draw-sigma-motion.js` força `P[PX.vis] = 1` em `SB f ≥ 13` / `LCB f ≥ 16` para impedir atraso do `PoseMixer` no hitstop; `FXD.sgmWhiteBurst` foi movido para `layer: 'back'` destacando a silhueta escura de Sigma sobre o clarão branco-ouro.
- **Simetria temporal nos dois slots (revisão independente):** `sgmTimeStepAll` usa máscara por slot `Q.sgmDilMask` (aplicando 1 única desaceleração e 1 desconto de `Q.t` por quadro mesmo em domos sobrepostos), `sgmProcessInversions` resolve `HB`/`SB` e liberações de domo dentro do gerente único `PROJ.sgmMestre` após os dois lutadores (usando `owner0` imutável com prioridade simétrica do defensor), zerando desvios tanto em `Sigma × Sigma` quanto em `Sigma × Rival`.
- **Fratura de fase 5.0 e Buraco Branco na vista (`draw-sigma-motion.js` / `draw-sigma.js`):** peças desacopladas em `down`/`koDown` são recolhidas no esqueleto genérico `S` (sem barras pretas) e reencaixadas instantaneamente no quadro 0 de um novo round; na irrupção de `SB`/`LCB`, `hooks.post` alinha `view.face = F.face`, zera `view.hist` e reseta `view.body.ready = false`, mantendo pose aberta (`armSpan = 118 u`) durante todo o hitstop sem fantasma residual; `FXD.sgmWhiteBurst` fica na camada `back` sem duplicação.
- **Equilíbrio medido após correções (60 rivais, N = 6 por lado = 720 lutas/nível, 2 sementes):**
  - Semente 300: **normal 57,5%** (414/720, mecânica 100,0%, assinatura 99,0%) · **mestre 52,6%** (379/720, mecânica 99,6%, assinatura 97,4%).
  - Semente 911: **normal 55,6%** (400/720, mecânica 100,0%, assinatura 98,3%) · **mestre 55,1%** (397/720, mecânica 99,9%, assinatura 97,4%).
- **Volume de código em `src/`:** 222,4 KB no total (`draw-sigma*.js`: 61,7 KB; maior arquivo: `draw-sigma.js` com 625 linhas).

