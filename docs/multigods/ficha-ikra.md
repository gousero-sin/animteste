# Ficha: Ikra, a Deusa dos Reflexos (`ikra`, prefixo `ikr`, motor 5.0 MoveGo)

Pedido do usuário em 6/12/2026: criar os cinco **MultiGods** (categoria `MULTIGODS`), todos no motor 5.0 (`MoveGo`).
**Ikra** é a **Irmã Prateada**, deusa dos espelhos e reflexos, gêmea de **Flux** (a Irmã Dourada, deusa da luz e do sol).
Arte de referência das duas irmãs: `out/multigods/referencia-gemeas.webp` (figura da direita; abra com Read antes de
desenhar). Ficha escrita pelo coordenador; o construtor completa a §9 antes de construir e registra em "Decisões" qualquer
ajuste.

> **Nota do coordenador (6/12/2026):** a arte das gêmeas é inspiração de clima, paleta e silhueta (halo, crescente,
> manto, máscara lisa); o desenho é autoral, no traço do Traços de Fúria. Leia também `docs/multigods/ficha-flux.md`:
> as gêmeas têm de bater (mesma estatura, poses espelhadas, ouro × prata). A Flux que aparece no seu supremo é desenhada
> no código deste lutador (`src/fx/ikra-cine.js`), com a paleta e a silhueta da ficha dela; não dependa dos arquivos
> dela, que outro construtor escreve ao mesmo tempo.

## 1. Conceito

Se Flux é a luz que nasce, Ikra é a superfície que a devolve. Tudo o que olha para Ikra vê o próprio avesso. Calma como um
lago de mercúrio sob a lua, ela não ergue paredes brutas: corta o espaço com um **Eixo de Espelho** onde distâncias, lados
e golpes ganham simetria viva — e quando o vidro se parte, cada caco de prata tem peso, gume e memória da lua crescente.

- Nome no jogo: **Ikra, a Deusa dos Reflexos**; curto **IKRA**; glifo **映** (espelhar, projetar reflexo).
- Aba: **MULTIGODS**. Cenário de casa: **`lunar`**. Plano de luta: `poke` (geometria simétrica, pinça axial e travessia).
- Referências de qualidade: Iara (`tide`), Monge do Vento (`wind`), Destiny (`destiny`), Rōnin (`ronin`) e Yǒng (`yong`).
  Desenho (`draw-ikra*.js`) com **26 KB ou mais**, total entre **160 e 260 KB**, nenhum arquivo acima de 800 linhas.

> **Decisão do coordenador (7/12/2026):** cabeça, rosto, membros e a irmã do supremo seguem
> `docs/multigods/gemeas-folha-comum.md`, que vale sobre esta ficha onde as duas discordarem (por exemplo: rosto esculpido
> com relevo em vez de oval liso, cabeça clara em vez de escura, membros contínuos com dedos).

## 2. Visual (inspirado em `out/multigods/referencia-gemeas.webp`, figura da direita)

- **Silhueta:** gêmea de mesma estatura celeste (`scale: 1.02`), postura recolhida e régia (uma mão junto ao peito, a outra
  estendida sustentando uma meia-lua luminosa). A silhueta a 30% é dominada pelo **imenso Crescente Lunar de prata e safira
  flutuando atrás das costas** + o **elmo-máscara com duas lâminas curvas em meia-lua** + o **manto azul-noite estrelado**.
- **Pele/corpo celeste:** prata-alabastro fria `#dfe5ef`, sombra `#9aa6bc`, contorno de tinta escura `#0e1320` e fio de luz
  prata-azulada `#d8f0ff`.
- **Cabeça e Elmo-Crescente:** rosto liso espelhado de prata polida sem olhos nem boca (com reflexo especular diagonal),
  emoldurado por duas **asas/chifres curvos de prata** que sobem das têmporas como uma meia-lua interna, e um halo azul-gelo
  suave atrás da nuca.
- **Grande Crescente Astral (`draw-ikra-rig.js`, `drawBack`):** enorme foice/crescente esculpido em prata lunar (`#d6e2f0` →
  `#7d92b3`, frisos internos em azul-safira `#2d5fa8`) flutuando atrás dos ombros com mola física suave (inclina e gira nos
  golpes sem atravessar o tronco).
- **Vestes e Manto:** gargantilha alta escura `#141926` com colar dourado-pálido `#c8a968`, peitoral branco-prata `#e8eef7`
  com linhas de corte elegantes e cinto em V de bronze pálido; saia escura fluida. O **Manto da Noite Espelhada** cai dos
  ombros (`drawBack`, comprimento travado ≤ 1,12×): exterior azul-abissal `#121b2e` debruado a ouro fino `#c8a968`, interior
  azul-celeste estrelado `#295894` com constelações que cintilam (posições determinísticas, sem `Math.random`).
- **Pulsos e Crescente de Mão:** aros de prata flutuantes nos antebraços e uma pequena **meia-lua de luz safira** (`#8fd0ff`)
  pairando sobre a palma.
- **Sem sangue humano:** `look.bloodless: '#9ecbff'` (estilhaços de espelho prateado; zere `view.wounds.length = 0`).

## 3. Mecânica: EIXO DO ESPELHO & CACOS DE PRATA (simulação, determinística, simétrica)

**Atenção:** NÃO repita o `geleira` (lâminas paradas no chão onde raios ricocheteiam), nem a `huli`/`ninja` (clones parados
de isca), nem o `sanctum` (portais de teleporte de projétil). A mecânica de Ikra é **simetria geométrica viva + cacos
físicos no `MoveGoWorld`**.

### 3.1 O Eixo do Espelho (Simetria Axial)
- Com **`SD` Traçar o Espelho**, Ikra inscreve no palco um **Plano de Espelho vertical** na coordenada `x = F.ikrAxisX` (a
  ~170 u à frente dela, preso dentro da arena; dura 360 quadros, 1 eixo ativo por Ikra).
- Enquanto o Eixo existe, nasce do outro lado do plano, na coordenada **exatamente simétrica**
  `xRef = clamp(2 * F.ikrAxisX - F.x, -wall, wall)` e olhando no sentido espelhado `-F.face`, o **Reflexo Prateado de Ikra**!
  - O Reflexo se move em tempo real espelhando cada passo, pulo e gesto de Ikra.
  - Nos **golpes marcados como espelháveis** (especiais `SN`, `SF`, `SU` e os finalizadores de golpes pesados), o Reflexo
    ataca junto a partir de `xRef` com 45% do dano (sem acumular dois acertos cheios injustos num mesmo quadro: se os dois
    tocarem juntos, entra **Pinça de Prata** com bônus limpo +25% e atordoamento no centro do eixo!).
  - **`SB` Travessia pelo Vidro** (recarga 75 q): Ikra e seu Reflexo **trocam de lugar instantaneamente** através do Eixo
    (ela passa a ser o lado de lá, invertendo ângulo e escapando de canto!), deixando um rastro de mercúrio que corta quem
    estiver sobre o Eixo.

### 3.2 Estilhaçar — Cacos Físicos no `MoveGoWorld`
- Quando o Eixo do Espelho é **desfeito** — seja porque Ikra aperta **`HD` Estilhaçar o Espelho**, seja porque um golpe
  forte do rival atravessa o plano após 2 impactos, seja no fim de certos combos — o espelho **explode em 4 Cacos de Prata
  físicos** dentro de um `MoveGoWorld` na simulação (`F.ikrW = W.st`, `Float64Array`, cápsulas angulares que giram, quicam
  no chão e nas paredes usando só `mg-math.js`).
- **Gerente único** (`PROJ.ikrMestre`, invisível para a IA rival: `solid: true`, `x = 1e6`, dono trocado, `P.t = 99` —
  meça que não altera a IA!): avança a física na ordem dos slots (0 depois 1) e testa acertos de Pinça e Cacos em
  `projStep`, 100% simétrico inclusive em `Ikra × Ikra`. Respeite `O.pinv` e `reflect`.
- Os Cacos em alta velocidade cortam o rival no voo (26 de dano cada), repousam reluzindo no chão por até 300 quadros, e
  quando Ikra usa **`SU` Crescente Magnético** (ou recria o Eixo com `SD`), todos os Cacos soltos **convergem voando de
  volta para o Grande Crescente nas costas dela**, cortando quem estiver na linha de retorno!
- **`HB` Espelho Líquido (Contra-Reflexo):** Ikra ergue um espelho oval à frente (janela curta de aparo/reflexo): reflete
  projétil com brilho prateado ou, se absorver golpe corpo a corpo, desliza para trás deixando um Caco físico cravado.

## 4. Status

Vida `950`, `walkF: 255`, `walkB: 225`, `run: 605`, `weight: 0.92`, `maxJumps: 2`, `airDashes: 1`. Movimentação fluida,
deslizante e silenciosa como mercúrio; golpes de base cortam com arcos de luz prateada e lâminas de meia-lua (mediana do
elenco: L1 ~32, H ~75, K ~50, HF ~74).

## 5. Especiais e dez combos fluidos

- `SN` **Lâmina de Meia-Lua** (projétil curvo prateado; com Eixo ativo, o Reflexo dispara o par simétrico!) · `SF` **Corte
  Refratado** (estocada veloz de prata; espelhada pelo Reflexo) · `SD` **Traçar o Espelho** (ergue o Eixo e puxa cacos
  antigos) · `SU` **Crescente Ascendente** (arco lunar antiaéreo que também recolhe Cacos do chão em voo cortante) · `SB`
  **Travessia pelo Vidro** (troca de lugar com o Reflexo através do Eixo; sem Eixo, recuo curto deixando 1 Caco) · `HD`
  **Estilhaçar o Espelho** (detona o Eixo em 4 Cacos físicos explosivos) · `HB` **Espelho Líquido** · `JS` **Foice de
  Prata** · `JSD` **Queda Espelhada** · `X` Supremo.
- **Dez combos fluidos** (`LC..KCB`), pelo menos três usando o Eixo, a Pinça do Reflexo, a Travessia e o Estilhaçar.

## 6. Supremo — **Galeria do Infinito Solar-Lunar** (≥ 260 de dano, com aparição de Flux!)

Ikra toca o chão com a ponta do pé e o palco inteiro vira um **lago de espelho negro infinito** refletindo estrelas. Dois
grandes espelhos verticais se erguem cercando o rival numa galeria infinita de reflexos; num espelho brilha **Ikra** em
prata lunar, e no espelho oposto acende-se o reflexo dourado da gêmea **Flux, a Deusa do Sol** (com seu halo em chamas e
manto solar, coerente com a ficha da Flux). As duas irmãs desferem cortes sincronizados que cruzam de espelho em espelho em ziguezague
prateado e dourado; no clímax, Ikra fecha a mão e todos os espelhos da galeria colapsam em mil estilhaços de luz lunar e
solar sobre o rival (~288 de dano).

## 7. Sons e HUD

- **Sons (`sfx-ikra.js`):** tinido cristalino de prata e harmônicos de vidro de água ao abrir o Eixo, sussurro metálico
  invertido na Travessia, estilhaço musical agudo ao partir em Cacos e acorde duplo lunar-solar no Supremo.
- **HUD (`draw-ikra-extra.js`):** ícone de espelho vertical (aceso quando o Eixo está no palco, com tempo restante) + até 4
  lascas de prata indicando os Cacos ativos no mundo.

## 8. IA (`AI_PLUS.ikra`)

Abre o Eixo do Espelho (`SD`) no neutro; busca colocar o rival perto do plano para encaixar a **Pinça de Prata** ou usar
**`SB` Travessia pelo Vidro** para virar o lado (assinatura medida!), e detona os Cacos com `HD` / recolhe com `SU`.
Equilíbrio entre **40% e 60%** nos níveis 4 e 8 (N = 6 por lado, duas sementes, contra os 55 lutadores prontos do elenco).

## 9. Tabela dos 49 golpes (o construtor completa antes de construir)

Dano é o do golpe cheio (sem a escala de combo). **R** = golpe espelhável: com o Eixo no palco, o Reflexo repete o golpe
do outro lado do plano, um quadro depois, com 45% do dano (Pinça: veja 9.1).

| comando | nome | o que faz | dano | s/a/r |
|---|---|---|---|---|
| `L1` | Toque de Prata | a palma com a meia-lua corta reto na altura do peito | 32 | 5/3/10 |
| `L2` | Revés Espelhado | o dorso da mão de trás volta pelo mesmo arco, invertido | 30 | 5/3/12 |
| `H` | Lâmina Lunar (R) | a meia-lua da palma vira foice e corta em arco largo da frente para trás | 76 | 12/4/18 |
| `HF` | Corte de Mercúrio (R) | desliza à frente como mercúrio e corta em diagonal descendente | 74 | 12/4/19 |
| `HU` | Arco Ascendente (R) | agacha e a palma sobe num arco de luz; lança | 66 | 10/5/19 |
| `K` | Chute Espelhado | chute de lado alto, a canela deixa o brilho | 50 | 8/4/14 |
| `KD` | Rasteira da Lua Nova | varre rente ao chão em meia-lua; derruba | 50 | 9/4/17 |
| `JL` | Gume no Ar | no ar, a palma corta à frente | 34 | 5/4/10 |
| `JK` | Joelho de Vidro | joelhada no ar | 46 | 6/5/11 |
| `JH` | Meia-Lua Aérea | gira no ar e corta em círculo com a meia-lua | 64 | 9/6/13 |
| `JLD` | Gota de Mercúrio | no ar, a palma desce reta | 36 | 5/4/11 |
| `JHD` | Lâmina Descendente | corte vertical de cima para baixo; crava (quique) | 62 | 9/5/14 |
| `JKD` | Pisada de Espelho | mergulha em diagonal com o calcanhar e quica no rival | 48 | 6/14/10 |
| `SN` | Lâmina de Meia-Lua (R) | lança uma meia-lua de prata que gira; com o Eixo, o Reflexo lança a gêmea do outro lado | 52 (gêmea 23) | 12/3/18 |
| `SF` | Corte Refratado (R) | estocada veloz que atravessa ~220 u com a mão em lâmina | 64 | 9/7/18 |
| `SD` | Traçar o Espelho | a mão traça a linha a ~170 u: nasce o Eixo (360 q) e o Reflexo; os Cacos soltos voltam cortando | Cacos 26 | 12/4/16 |
| `SU` | Crescente Ascendente (R) | sobe girando num arco lunar antiaéreo; os Cacos voltam voando para o Crescente das costas | 80 (Cacos 26) | 7/8/22 |
| `SB` | Travessia pelo Vidro | troca de lugar com o Reflexo pelo Eixo; o rastro de mercúrio corta quem está no plano. Sem Eixo, recuo curto deixando 1 Caco. Recarga 75 | rastro 40 | 6/4/14 |
| `HD` | Estilhaçar o Espelho | fecha a mão: o Eixo explode em 4 Cacos físicos. Sem Eixo, quebra o espelho da palma à queima-roupa (2 Cacos) | Cacos 26 cada (sem Eixo 40 + 2 Cacos) | 14/4/18 |
| `HB` | Espelho Líquido | ergue um espelho oval: devolve projétil (q 4–16); golpe corpo a corpo que bate nele some, ela desliza para trás e deixa 1 Caco cravado | 0 | 4/12/16 |
| `JS` | Foice de Prata | no ar, corta em arco e solta uma meia-lua em diagonal para baixo | 48 | 8/3/16 |
| `JSD` | Queda Espelhada | despenca reto de mão aberta; no chão, 2 Cacos saltam para os lados | 58 (Cacos 26) | 7/20/12 |
| `X` | Galeria do Infinito Solar-Lunar | supremo: o lago de espelho negro, Ikra e Flux cortando de espelho em espelho, os espelhos colapsam | 288 | 16/8/24 |
| `LF` | Passo Refletido | desliza meio passo e toca com a palma | 36 | 6/3/13 |
| `LU` | Brilho Ascendente | a palma sobe com a meia-lua; ergue | 34 | 6/4/15 |
| `LD` | Corte Rasante | agachada, a meia-lua corta rente ao chão | 30 | 6/3/14 |
| `LB` | Revés de Recuo | corta com o dorso enquanto recua | 34 | 6/4/15 |
| `KF` | Chute do Gume | passo e chute reto com o peito do pé | 54 | 9/5/16 |
| `KU` | Lua Crescente | salto mortal com chute para cima; lança | 56 | 9/5/22 |
| `KB` | Giro de Mercúrio | gira e chuta de costas | 56 | 10/5/19 |
| `LC` | Sete Reflexos | três cortes de palma, quatro lascas de luz em leque e a palma que estoura o espelho | 120 | 3/26/24 |
| `LF2` | Segundo Reflexo | o mesmo passo com a outra mão | 30 | 6/3/15 |
| `LCF` | Corredor de Espelhos | cortes avançando; o Eixo nasce atrás do rival e o golpe final sai em **Pinça** com o Reflexo · parede | 122 + Pinça | 3/40/22 |
| `LD2` | Lâmina Baixa | segundo corte rente | 28 | 6/3/15 |
| `LCD` | Lago Partido | dois cortes rentes, a meia-lua que corta para cima e a palma que bate o rival no chão · quique | 118 | 3/28/24 |
| `LU2` | Subida de Prata | sobe atrás do rival e corta | 30 | 7/4/19 |
| `LCU` | Escada de Lua | três cortes no ar segurando o rival e a lâmina descendente · quique | 124 | 3/34/22 |
| `LB2` | Dorso de Vidro | segundo revés | 30 | 6/4/16 |
| `LCB` | Passagem do Espelho | o espelho nasce no rival: **Travessia** pelo vidro para as costas dele e o corte do outro lado | 124 | 3/36/22 |
| `K2` | Chute Duplo de Prata | o outro pé, alto | 40 | 6/4/15 |
| `KC` | Ciranda Lunar | quatro chutes girando e o chute em meia-lua | 136 | 3/31/22 |
| `KF2` | Segundo Gume | passo e chute reto | 40 | 7/4/16 |
| `KCF` | Cometa de Prata | chutes avançando, o voador que atravessa o espelho e o **Estilhaça** em 4 Cacos · parede | 138 | 3/30/22 |
| `KD2` | Rasteira Dupla | a outra perna rente | 38 | 6/4/16 |
| `KCD` | Maré de Mercúrio | duas rasteiras, a meia-lua de calcanhar e o machado · quique | 132 | 3/26/22 |
| `KU2` | Lua Alta | chute que sobe atrás do rival | 40 | 7/4/19 |
| `KCU` | Eclipse Ascendente | chutes subindo no ar e o calcanhar que crava · quique | 132 | 3/29/20 |
| `KB2` | Coice de Vidro | o outro pé de costas | 40 | 7/4/16 |
| `KCB` | Meia-Volta do Espelho | salta por cima do rival (o calcanhar na passagem) e o giro de mercúrio do outro lado | 138 | 3/34/22 |

### 9.1 Decisões do construtor

- **Pinça de Prata.** O Reflexo golpeia um quadro depois de Ikra, com as caixas do golpe dela espelhadas no plano. Se o
  golpe de Ikra e o do Reflexo (ou as duas Lâminas de Meia-Lua) tocam o rival no mesmo golpe, em até 4 quadros vivos, o
  segundo toque vira a Pinça: o par soma **125%** do golpe (no lugar de 100% + 45%), o rival fica atordoado mais 14
  quadros parado no lugar, e o brilho da Pinça acende no plano. Sem Pinça, o toque do Reflexo vale 45% e se defende normal.
- **Golpe forte do rival no plano.** Conta como impacto o golpe corpo a corpo do rival com 45 ou mais de dano cujas caixas
  ativas cruzam a linha do Eixo (uma vez por golpe). No segundo impacto o espelho se parte em 4 Cacos que caem **sem
  cortar** (o rival não se fere no vidro que ele quebrou); ficam no chão até 300 quadros e Ikra pode chamá-los com `SU`/`SD`.
  Projétil do rival não conta (o espelho é plano de luz, não parede).
- **Cacos.** Quatro corpos do `MoveGoWorld` (`F.ikrW`), cápsulas de 26 × 9 u que giram, quicam no chão e nas paredes.
  Cortam (26) só acima de 360 u/s, uma vez por voo; chamados de volta (`SD`/`SU`), voltam a 1100 u/s guiados até o
  Crescente das costas e cortam quem estiver na linha. O `SD` puxa os Cacos antes de traçar o novo Eixo. Os Cacos que os
  combos soltam (`KCF`) nascem sem gume (não mexem no dano do combo) e ficam no chão como munição.
- **Sem Eixo:** `SB` vira um recuo de mercúrio que deixa 1 Caco cravado onde ela estava; `HD` quebra o espelho da palma
  (golpe de 40 à queima-roupa e 2 Cacos para a frente). `SN`, `SF`, `SU` e os pesados saem normais, sem o Reflexo.
- **Combos com a mecânica:** `LCF` (Eixo e Pinça), `LCB` (Travessia), `KCF` (Estilhaçar). O Eixo criado por combo dura 90
  quadros (o `SD` dura 360).
- **Status** iguais aos da ficha (vida 950, peso 0,92: abaixo da mediana porque o Eixo e o Reflexo dão controle de espaço).
