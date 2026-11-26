# reaper — Ceifador de Sangue

Porte para o motor 4.5 com revamp quase completo (`docs/Next-plan.md`, Frente B). Ficam o `id`, o nome, a posição no elenco, a aba **SOMBRAS**, o
cenário de casa e o tema (foice de guerra, sangue, capuz e máscara de osso). O resto nasce aqui. Agente: `pt_reaper`.

- **short** `CEIFADOR` · **glyph** `血` (fica) · **prefixo** `cef` / `CEF` (conferido em 25/11/2026 com `grep -rnE "\b(cef|CEF)" src tools tests
  index.html`: zero ocorrências; o antigo é `cf`/`CF_`) · **arma do rig** `scythe`, `spearLen: 168` (igual a hoje) · `engine: 4.5`
- **desc** (`CHAR_DEFS`, sem a palavra "motor"): *'O sangue dele só entra e sai pela foice. ↓ + especial abre a veia no gume: paga vida e a lâmina
  cresce em sangue. Molhada, ela alcança mais e bebe a cada corte. ← + especial colhe: tudo o que está no gume volta para as veias. Apanhou ou foi
  bloqueado, derramou; sangue no gume não conta como vida no relógio.'*
- **Conceito.** Um ceifeiro de campo, não um feiticeiro. A foice é a ferramenta e a veia é o cabo dela: ele passa a palma no gume e o próprio sangue
  vira lâmina. Enquanto está fora do corpo, o sangue é alcance, é munição e é vida em risco; só volta para dentro quando ele **colhe**. Quem luta com
  ele lê duas coisas: o tamanho da lâmina rubra e o quanto ele já está pálido.
- **Silhueta** (lê a 30%: **crescente da lâmina acima da cabeça + capuz pontudo caído para a frente + barra do manto em farrapos sem pés**). Curvado,
  cabeça baixa, a foice de pé com a lâmina pendendo sobre ele como um anzol de onde ele parece pendurado. **Não pisa**: parado e andando, a ponta dos
  pés fica um palmo (9 u) acima do piso, sob a saia do manto; **só pisa para cortar**. Capuz fundo de ponta longa, máscara de osso lisa com dois
  pontos rubros que só aparecem quando ele ergue a cabeça. Mãos enfaixadas em linho cru. Cinto de **corda de palha** com três **espigas secas** e uma
  **pedra de amolar**. Saem o cachecol (Ninja) e a corrente (Carcereiro): o vermelho mora no forro do manto, nas ataduras e no gume.

**Corpo (ele é rival padrão de muitos testes alheios: nada do corpo muda).**
- `rig: { scale: 1.04, lw: 14, tw: 15, hr: 21, weapon: 'scythe', spearLen: 168 }`: idêntico ao de hoje.
- `stats` idênticos aos de hoje, campo a campo (`hp 1000`, `weight 1`, `walkF 272`, `walkB 226`, `run 690`, `jumpV 1350`, `jump2V 1150`, `gravity
  3450`, `fallMax 1700`, `maxJumps 2`, `airDashes 1`; dashes, recuos, ar e parede sem mudança).
- **Caixa de dano em pé.** `C.hurtStand` sai de `bodyBox` da pose `ready` (`src/moves/common.js`), que lê quadril, pescoço, cabeça, joelhos e pés
  (com os pés em `y = 0` os joelhos não mudam o piso). A `ready` nova mantém `hip: [-10, -74]`, `ln: 16`, `hd: 16`, `fF: [36, 0]`, `fB: [-40, 0]`;
  mudam só as mãos e a foice. Teste: a `hurtStand` de hoje vira constante e a igualdade é exata. As caixas de `juggle`, `grabbed` e `frozen` são do
  motor e só leem `scale`. O palmo de flutuação é desenho (`hooks.skel`): na simulação os pés ficam em `y = 0`.
- **O que muda para quem o usa de alvo:** nada em pé, andando, pulando ou caindo; só os golpes. Fase 2: `tests/weapon-alignment.test.mjs` cita `JL`,
  `LF2`, `HD` e `KB` dele por quadro, `tests/view.test.mjs` cita o `SN`, e o `L3` deixa de existir; `sim`, `ice`, `chrono` e `storm-fx` só o usam de
  corpo.

**Peças físicas** (`draw-reaper-rig.js`, `look.attach`).
- **Foice.** Cabo de freixo escuro levemente em S (curva de gadanha, desenho fixo; não verga, haste que verga é da Lança), dois punhos de madeira,
  conto de ferro no pé. Lâmina de 96 u em crescente, aço frio `#c9ccd4` com fio de luz `#f4f6fa`, dorso `#5d6170`, contorno de tinta `#14151b`. **A
  cabeça da lâmina tem inércia própria**: ângulo em `VecSpring` (3 quadros de atraso, pouco amortecida) somado ao `aux` só fora dos quadros ativos;
  no fim de cada pesado ela passa do ponto e oscila duas vezes. Nos ativos, a lâmina desenhada é a da pose (teste de alinhamento).
- **Lâmina de sangue.** Continua o crescente além da ponta do aço, com comprimento **igual** ao alcance extra da mecânica (0 a 60 u). A caixa só
  cresce em x, pela face; o teste de desenho contra caixa (±4 u) vale nos cortes horizontais (`L1`, `LF`, `HF`, `SN`, `SB`), e nos que sobem ou
  descem (`HU`, `HD`, `JH`, `SU`) o desenho segue a ponta e o teste mede só a extensão em x. Miolo `#8e0717`, borda viva `#e8283e` de 2 px, contorno
  `#1c0105`; superfície líquida com 5 pontos em `VecSpring`.
- **Fios de sangue**: 5 `PhysRope` (5 nós) pendurados no gume; o comprimento de cada um vai de 0 a 34 u com o Gume e a ponta solta uma gota a cada 20
  a 50 quadros. As gotas caem e **somem a 12 u do piso** (nada fica no chão: poça é da Iara e da Lava). São o medidor no próprio boneco. Sem
  `OrbitSwarm`: nada orbita o Ceifador (gota suspensa é da Névoa).
- **Manto**: `look.cloth` `cape` (cols 6, rows 12, len 150, `tatter` 0,95, forro rubro `#7a0a18` visível quando abre), sobrecapa curta dos ombros
  (`cape`, rows 5, len 54) e saia `waist` longa (cols 5, rows 7, len 92, `tatter` 0,8) que cobre os pés. `ready = false` em `NaN` ou salto absurdo.
- **Ponta do capuz**: `PhysRope` de 7 nós (70 u). **Ataduras**: duas `PhysRope` de 5 nós nas palmas; a da frente fica rubra e pinga depois de `SD`.
  **Pedra de amolar**: `PhysRope` de 4 nós no cinto, bate na coxa no pouso (som). **Espigas**: três `PhysRope` curtas (3 nós) no cinto; uma se solta
  e vira pó nas reações fortes (volta no round novo).
- **Paleta.** Manto vinho quase preto `#2a070f`, borda `#0b0205`, forro `#7a0a18`, capuz `#160307` com debrum `#b5122e`, osso `#e7ddd2` e sombra
  `#a99c90`, linho cru `#b9ab93`, palha `#c9a45a` (a única cor quente e seca: cinto, espigas e o trigo do supremo), freixo `#2a1410`, aço `#c9ccd4`.
  `accent: '#c8102e'`, `glowRGB: '255,46,72'`, `smearRGB: '190,14,36'`, `smear: 0.4`. Contorno de tinta em tudo e fio de luz rubro no que é escuro;
  conferir na seleção real ao lado de `infernal`, `destiny`, `crown` e `samael`.

## Mecânica: Sangue no Gume (estado em `src/moves/reaper.js`)

Uma regra só: **o sangue dele só entra e sai pela foice.** A vida não sobe nem desce por roubo direto: tudo passa pelo gume, fica lá à vista, e só
vira vida de novo quando ele colhe. Nada é escrito no rival e nada fica no palco.

- **Estado** (zera a cada round): `F.cefGume` 0 a 120 (1 de Gume = 1 de vida), `F.cefSecoT` (quadros desde o último contato de lâmina),
  `F.cefPagoSeq` (um pagamento por golpe), `F.cefSt` (estado anterior, para o tombo), `F.cefGumeQ` (cópia do Gume feita no `onTick`) e `F.cefHp0`
  (vida do rival guardada no `modHit`). **Golpe de lâmina** é todo acerto com `cefLam: true` (conto, pá da lâmina e botas não têm).
- **Abrir a Veia** (`SD`): no quadro 8 paga **40 de vida** e soma **40 de Gume**. Exige vida ≥ 200 (abaixo, **EXANGUE**) e Gume ≤ 80; senão o gesto
  sai sem pagar, como **Punho Cerrado**. Interrompido antes do quadro 8, nada é pago; o pagamento nunca leva a vida abaixo de 160.
- **Alcance**: a caixa de todo golpe de lâmina estica `round(0,5 × Gume)` para a frente (20 com 40, 40 com 80, 60 com 120), pelo gancho genérico
  `hitPortal` que já existe (`src/engine/combat.js`, usado pelo kit de hoje).
- **Beber**: golpe de lâmina que **acerta** com Gume ≥ 20 soma ao Gume **10% do dano aplicado** (14% com Gume ≥ 80), medido como `A.cefHp0 − D.hp`
  (vida do rival guardada no `modHit` e lida no `onContact`, já com a escala de combo). O último golpe de cada combo fluido bebe em dobro.
- **Farto** (Gume ≥ 80): golpes de lâmina com +6% de dano (`modHit`, cópia do golpe). **Troca de golpes**: o motor aplica o acerto do slot 0 inteiro
  antes do do slot 1 (`combat.js:289-295`), então os limiares de Beber e de Farto leem `F.cefGumeQ`, a cópia do começo do quadro; só o derrame mexe
  no valor vivo.
- **Derramar** (o risco; o que derrama é vida que já foi paga e some):
  - ele leva um golpe (`onDefend`, resultado `hit`, corpo ou projétil): `−(0,25 × Gume + 0,10 × dano)`, mínimo 4;
  - corte dele bloqueado (`onContact`, `block`): −5 por acerto bloqueado; corte aparado: −15;
  - ele cai (`afterState`, entrada em `down`): −10;
  - **coalho**: 300 quadros sem contato de lâmina (acerto ou bloqueio) e o Gume seca 0,05 por quadro (3 por segundo), até voltar a cortar. Não seca
    em cinemática.
- **Colher** (campo `cefColhe: k` no acerto): devolve `k × Gume` como vida e tira do gume; o que não couber na vida cheia fica no gume. `SB`
  **Colher**: 100% no acerto, 50% se bloqueado. `HB` **Poda da Nuca**: 50% no acerto. Supremo: 100%, pelo `CINE.cefSafra.step` (a cinemática não
  passa por `onContact`). No vazio, nada volta.
- **Arremessar**: `SN` e `JS` com Gume ≥ 30 gastam 30 e soltam `PROJ.cefCrescente` (34 + `floor(Gume / 8)` de antes do gasto); não volta, não bebe.
- **Balanço.** Os 40 pagos voltam inteiros num Colher limpo; o lucro é só o que a lâmina bebeu (150 de dano de lâmina = +15, e +4 do último golpe do
  combo). Um golpe de 60 levado com 59 no gume derrama 21: um acerto do rival apaga o lucro de uma sequência. Parado, o sangue coalha.
- **HUD.** `look.hudDraw`: sob a barra de vida, o **arco curvo** do crescente (nunca uma barra reta), que enche do cabo para a ponta, com marcas em
  20, 40 e 80, e ao lado o número de vida que está fora do corpo (ela não conta no `PERFEITO` nem no tempo esgotado). `look.hudLabel`: `GUME SECO`,
  `GUME n`, `FARTO n`, `COALHANDO`, `EXANGUE`, `DERRAMOU −n` (45 quadros), `COLHEU +n` (45 quadros).
- **Ganchos.** `onTick` (início de round, cópia `cefGumeQ`, coalho, rótulos), `modHit` (Farto, `cefHp0`, marca do Colher), `onContact` (beber,
  espirro na guarda, colher), `onDefend` (derramar), `hitPortal` (alcance), `afterState` (tombo, limites 0…120, zera fora de `fight`), `aiHook`,
  `CINE.cefSafra.step` (bônus e colheita do supremo). Nada em `src/engine`. **Espelho**: cada Ceifador tem o próprio Gume e nada de um age no do
  outro.

| comando | golpe | `desc` (texto do jogo) | números |
|---|---|---|---|
| especial | **Crescente Derramado** | Varre a foice de lado. Com sangue no gume, ele se solta e voa. | s 13, a 3, r 22; corte 36 a 200, médio; com Gume ≥ 30 gasta 30: `cefCrescente` a 950 u/s, vida 34 (≈ 540 u), `stun` 20, `chip` 4, choca com projétil |
| → + especial | **Roda de Gadanha** | Avança com a foice girando de pé à frente dele. | s 9, a 22, r 20, `multi`; anda 230; 14 + 14 + 16 + 30, o último ergue `[300, −500]`; bloqueada, derrama 20 |
| ↓ + especial | **Abrir a Veia** | Passa a palma no gume: paga vida e a lâmina cresce em sangue. | s 8, a 3, r 16; paga 40 no quadro 8; o estalo da palma joga um leque de gotas a 40–120: 18, `stun` 14; `cd` 45 |
| ↑ + especial | **Ceifa ao Zênite** | Sobe com a lâmina girando por cima da cabeça. | s 5, a 16, r 22, `landEnds`; `inv` 1–6; sobe 220; 26 + 38, lança |
| ← + especial | **Colher** | Passa a lâmina por trás do rival e o traz. O sangue do gume volta para as veias. | s 14, a 4, r 24; 44 a 210, médio, `pullTo` 80; `cefColhe` 1 (bloqueado 0,5); `cd` 60 |
| ↓ + pesado | **Cova** | Crava a lâmina no chão e a arranca com terra. | s 16, a 4, r 24; 58 a 170, baixo, lança `[60, −900]`, `g` 30 |
| ← + pesado | **Poda da Nuca** | A lâmina entra por cima do ombro do rival e puxa. | s 13, a 4, r 22; 46, alto, `pullTo` 74; `cefColhe` 0,5 |
| no ar: especial | **Crescente Cadente** | Corta para baixo no ar. Com sangue no gume, ele desce voando. | s 9, r 20, `landLag` 8; corte 34; com Gume ≥ 30 gasta 30: `cefCrescente` a 40° para baixo |
| no ar: ↓ + especial | **Moinho** | Desce enrolado no cabo, girando até o chão. | s 6, a 22, r 12, `landEnds`, `landLag` 12, `multi`; 16 + 16 + 28 |
| supremo | **Safra Rubra** | O palco vira seara e ele ceifa. | `CINE.cefSafra`, abaixo |

**Golpes de corpo** (s/a/r · dano · `stun` · alcance · altura A/M/B · `kb`; L = lâmina, `cefLam`).

| id | nome | dados |
|---|---|---|
| `L1` | Pega Curta | 5/3/12 · 32 · 18 · 150 · M · [190, 0] · L (a mão sobe até a lâmina; corte curto em diagonal) |
| `L2` | Revés do Conto | 6/3/13 · 28 · 20 · 140 · M · [220, 0] (o pé do cabo dá a volta e bate) |
| `H` | Ceifada | 15/4/23 · 84 · 24 · 215 · A · [360, 0] · L; carga (quadro 11, 18 a 45): no máximo 110, `gbreak`, [560, −480] |
| `HF` | Eito | 12/3+3/22 · 38 + 48 · 22 · 220 · M · [460, 0] · L (passo largo; o segundo corte é a volta do mesmo giro) |
| `HU` | Garfada de Feno | 9/4/23 · 60 · 30 · 150 · M · [80, −1180] · L, `jc` (levanta o rival no dorso da lâmina) |
| `K` | Sola de Terra | 7/4/15 · 48 · 18 · 120 · M · [400, 0] |
| `KD` | Rasteira de Restolho | 9/5/18 · 46 · 20 · 135 · B · `kd` |
| `LF` | Passo do Eito | 7/3/14 · 34 · 18 · 190 · M · [150, 0] · L |
| `LU` | Gume ao Queixo | 7/4/15 · 32 · 18 · 150 · A · [60, −700] · L (lâmina virada, `aux` 1) |
| `LD` | Rapa-Canela | 6/3/13 · 30 · 17 · 180 · B · [90, 0] · L |
| `LB` | Rapa que Recua | 6/4/15 · 30 · 18 · 170 · M · `pullTo` 90, ele recua 60 · L |
| `KF` | Sola Avante | 8/5/17 · 44 · 20 · 140 · M · [380, 0] |
| `KU` | Joelho de Forca | 8/5/20 · 40 · 22 · 90 · A · [40, −900], `landEnds` |
| `KB` | Coice de Pá | 9/5/19 · 46 · 20 · 130 atrás · M · [300, 0] |

Aéreos: `JL` Corte de Passagem (6, 36, L), `JK` Sola no Ar (6, 44), `JH` Gadanha Cadente (10, 70, `gb`, L), `JLD` Rapa de Cima (6, 34, L), `JHD`
Estaca de Cova (10, 62, `landEnds`, `landLag` 12: desce a pique com o conto do cabo para baixo e a lâmina por cima), `JKD` Pisão de Terra Batida (6,
46, `landEnds`, `landLag` 8). Etapa 2: `LF2` Segundo Eito (36, M, L), `LD2` Rapa de Joelhos (32, B, L; ele ajoelha), `LU2` Salto do Gume (36, A, L,
persegue no ar, `landEnds`), `LB2` Volta do Dorso (34, M; bate com o dorso sem fio, não puxa), `K2` Segunda Sola (42), `KF2` Sola em Carreira (44),
`KD2` Pá de Cal (40, B, pega antes de cair), `KU2` Subida do Coveiro (42, A, `landEnds`), `KB2` Calcanhar de Enxada (40, M). Os cortes usam `seg` da
mão à ponta (`['hF', 'tip', 'blade']`) e os que avançam, do ombro (`['sh', 'hF', 'tip', 'blade']`), para acertar colado. Só três golpes trazem o
rival (`LB`, `HB`, `SB`), curtos e de lâmina; nenhum se chama gancho (puxar de longe é do Carcereiro). Não existe `L3`.

**Dez combos fluidos** (`multi`, `cancel: ['X']`, último acerto `big: 2`; todos têm pelo menos um corte de lâmina, e o último bebe em dobro; nenhum
colhe sozinho: colher é decisão do jogador). Peças em `fx/reaper-combo.js`.

| id | nome | coreografia |
|---|---|---|
| `LC` | Debulha | Três cortes de pega curta sem sair do lugar; ele vira a foice no ar, pega pelo meio do cabo e malha o rival duas vezes com o conto, como quem bate o trigo no mangual; o segundo senta o rival (`kd`). Grãos de palha saltam a cada batida |
| `LCF` | Eito Aberto | Anda ceifando: esquerda, direita, esquerda, um passo por corte, a lâmina rente à cintura do rival, que recua a cada um; o quarto corte é o giro inteiro do corpo, com o manto aberto, e manda para a parede (`wb`). Atrás dele fica uma faixa de palha cortada que some |
| `LCD` | Sete Palmos | Rapa-canela que ajoelha o rival; a ponta da lâmina risca no chão um retângulo em volta dele em quatro estocadas curtas (efeito); a quinta é a Ceifada de cima, que o deita dentro do desenho (`gb` + `kd`). O retângulo apaga em 20 quadros |
| `LCU` | Joeira | Corte que ergue; com a pá da lâmina deitada ele joga o rival para cima duas vezes, como quem joeira o grão no vento (dois quiques no ar, 12 quadros cada); na terceira subida o gume passa na horizontal e o leva embora (`akb` diagonal) |
| `LCB` | Volta do Coveiro | Rapa que recua; ele finca o conto no chão, gira o corpo em volta do cabo como num mastro e sai **do outro lado** (troca de lado por roteiro) enquanto a lâmina arrasta o rival meia-volta; termina com o revés nas costas dele |
| `KC` | Terra Batida | Quatro botas no ritmo de quem soca a terra de uma cova (baixo, baixo, médio, alto), cada uma com poeira de cal; a quinta batida é a pá da lâmina de chapa no peito (`wb`), com som de ferro chato |
| `KCF` | Carreira de Cova | Três solas correndo, a foice deitada nas costas; na terceira ele solta a lâmina, que cai de ponta na frente do rival e trava o passo dele; a quarta sola entra no peito por cima do cabo (`wb`) e a foice volta à mão no recuo. Sem salto e sem apoio no cabo |
| `KCD` | Pá de Cal | Rasteira; com a lâmina de pá ele levanta o rival junto com um punhado de cal (lança curto) e chuta o corpo no meio da nuvem branca; a nuvem é a única coisa clara do kit e dura 30 quadros |
| `KCU` | Espantalho | Joelho que lança; ele passa o cabo por trás dos ombros do rival no ar e o carrega deitado no cabo, braços abertos (reação `cefEspantalho`, 14 quadros); gira meia-volta e a lâmina, que ficou atrás, corta na saída (`kb` diagonal). A assinatura |
| `KCB` | Meia-Volta do Restolho | Coice de costas; o calcanhar prende o tornozelo do rival, ele gira sobre a foice fincada e troca de lado; dois cortes baixos de saída e a sola que afasta |

**Supremo: Safra Rubra** (`CINE.cefSafra`, 300 quadros, eventos `cefX*`, `Supreme.extra.cefSafra`). Abertura `X` (a lâmina por trás do rival, a 210,
`cine`, 20, `unblock` só nesse acerto) prende o rival. Quadro 20 (`cefXVeia`): ele passa as duas palmas no gume e a lâmina triplica em sangue. Quadro
60 (`cefXSeara`): do piso nasce uma seara de hastes rubras até o peito do rival; a `Kairos.grade` tinge o palco de palha quente, **em cor cheia**
(dessaturar é do Mestre das Horas e do Ninja). Quadros 100 a 172 (`cefXEito`, cinco): cinco passadas de ceifa abrem eitos na seara e atravessam o
rival: 16, 18, 20, 22 e 24 (100). Quadro 200 (`cefXFeixe`): as hastes cortadas se fecham em volta dele como um feixe amarrado (50). Quadro 250
(`cefXCorte`): ele está de costas, a foice no ombro; um puxão só e o feixe se abre ao meio (110, `wb`). **Total 280** com o `X` saindo do neutro
(dentro de combo, os 20 da abertura levam a escala), mais `floor(Gume / 6)` (até 20). Os eventos `dmg` têm dano fixo e o final é `doHit` direto: o
bônus e o "depois" ficam em `CINE.cefSafra.step(M, A, D, f)` (`cine.js:80`), que no quadro 250, antes do golpe final, tira o bônus da vida do rival
(piso de 1) e colhe 100% do Gume. Sem lua, corrente, relâmpago nem fogo.

**Movimento (perfil 4.5, `draw-reaper-motion.js`).** `weight: 1.25`, `snap: 1.0`, `antic: 0.8`, `over: 0.55`, `follow: 0.9`, `lead: 'hand'`, `arc:
1`, `squash: 0.2`, `hold: 0.25`. **Quem tem peso é a foice, não ele**: preparo grande, arco largo, a lâmina passa do alvo e leva o corpo meio passo
antes de assentar; o manto e a ponta do capuz chegam por último.
- `blend`: `'idle>walk': 10`, `'walk>idle': 12`, `'attack>idle': 14`, `'idle>attack': 3`, `'*>hitstun': 2`, `'air>land': 5`. `air`: `cefRise` (manto
  fechado, foice atravessada nas costas, joelhos soltos), `cefApex` (o cabo deitado nos ombros como canga, os dois pulsos pendurados nele, pernas
  frouxas), `cefFall` (**pendurado na própria foice**: as duas mãos altas no cabo, corpo reto, cabeça caída, pontas dos pés para baixo, a lâmina
  acima como anzol), `apexV: 250`.
- **Flutuar** (`hooks.skel`): em `idle`, `walk`, `run`, `brake` e `block` o esqueleto desenhado sobe 9 u (mola de 6 quadros) e os pés pendem de
  ponta; em `attack`, `land`, `hitstun`, `down` e `cine` volta a zero em 3 quadros (ele pisa), e nos ativos é sempre zero. Teto de 10 u. Critério
  próprio no lugar de "pé não escorrega": no filme `andar` a ponta do pé fica a 6 u ou mais do piso em todos os quadros, e em todo quadro ativo de
  golpe de chão o pé de apoio está em `y = 0`.
- `loco`: `sway: 2`, `bob: 4` (lento, de quem boia), `lean: 0.5`, `brake: 'cefBrake'` (joga a foice para trás e o peso dela o segura no ar; o corpo
  passa um palmo e volta, sem tocar o piso). **Andar**: desliza, as pernas quase não trocam, a barra do manto arrasta os fios no piso. **Correr**:
  tronco muito inclinado, a foice horizontal atrás na altura do ombro, lâmina para baixo, manto reto; **nada toca o chão** (ponta que arrasta na
  corrida é da Lança).
- `idle`: respiração de quem boia `{ amp: 1.0, period: 6 }`, `shift { 2, 11 }`, alerta a 240 com `cefAlert` (ergue a cabeça, os pontos rubros
  aparecem, a lâmina desce deitada à altura da garganta do rival). Gestos: `fid.cefAmolar` (pedra no gume três vezes, faísca; 320–560),
  `fid.cefProvar` (o polegar corre o fio e esfrega a gota; 420–700), `fid.cefPescoco` (a cabeça cai de lado, estala e volta; 380–640),
  `fid.cefEspiga` (solta uma espiga, que vira pó; 600–900).
- `react`: `pop 0.9`, `arms 1.2`, `guard 1.1` (defende com o cabo atravessado; a lâmina balança depois), `splat 1`. `hooks.react`: o Gume derramado
  sai como leque de gotas no rumo do golpe levado. `hooks.pre` (fora de golpe e de cinemática): com o Gume alto ele murcha (até `ln +6`, `hd +5` com
  120) e a mão de trás treme 2 u; em EXANGUE apoia o peso no cabo. `hooks.post`: fora dos ativos, soma a mola da cabeça da lâmina.
- `moves`: `L1 { antic 0.25, snap 1.5, over 0.2 }`, `L2 { lead 'hip', snap 1.4 }`, `H { antic 1, over 0.6, weight 1.5, hold 0.5 }`, `HF { follow 1,
  over 0.6 }`, chutes `{ lead 'foot', over 0.2, snap 1.3 }`, `SD { antic 0.3, hold 0.7 }`, `SB { antic 0.9, hold 0.7 }`, `SF { follow 1 }`.
- **O giro continua.** Na recuperação de `H`, `HF`, `SN`, `HD` e `SF` a animação leva `sa` adiante até fechar a volta (+360°) e a janela de cancelar
  fecha no meio dela. É coreografia e custo, **não é estado**: a foice não guarda embalo (isso é o Ímpeto do Rōnin) nem muda dano.
- Poses assinatura: `ready` (foice de pé, lâmina sobre a cabeça), `cefAlert`, `cefVeia` (palma no gume), `cefColher` (lâmina atrás do ombro),
  `cefApex`, `cefFall`, `cefBrake`; em `GENERIC_ANIMS`: `cefEspantalho` (rival deitado no cabo, braços abertos), `cefJoeira` (de costas no ar) e
  `cefTrazido`.
- **Entrada**: pendurado no próprio cabo fincado, braços abertos, um espantalho numa seara seca; a cabeça ergue, ele se desprende e a seara vira pó.
  **Vitória**: uma passada baixa de ceifa, o cabo vai para os ombros em canga e a gota do gume sobe de volta para a palma aberta.

**Efeitos** (`fx/reaper.js`, `reaper-combo.js`, `reaper-cine.js`). Sangue como **tinta**: miolo escuro, borda viva, contorno, sem brilho chapado e
sem ferida no rival. `FXD`/`FXP`: `cefCorte`, `cefCorteGrande`, `cefConto`, `cefSola`, `cefPaga`, `cefBebe`, `cefDerrama` (gotas que somem antes do
piso), `cefColhe` (os fios sobem pelo cabo até o braço), `cefCoalha`, `cefCrescente`, `cefTerra`, `cefCal`, `cefPalha`, `cefPisa`. Nada fica no palco
por mais de 30 quadros.

**Som (`sfx-reaper.js`).** Aço largo e lento, madeira, pano pesado, gota grossa, palha seca; andar e correr não têm passo, só o pano. `cefCorte`,
`cefCorteGrande`, `cefSilvo`, `cefPisa`, `cefVeia`, `cefBebe`, `cefDerrama`, `cefColhe`, `cefCoalha`, `cefCrescente`, `cefPoda`, `cefTerra`,
`cefCal`, `cefPalha`, `cefAmolar`, `cefExangue`, `cefXVeia` … `cefXCorte`.

**IA** (`AI_DATA.reaper`, `AI_PLUS.reaper`, `aiHook`; modelo `nauAiHook`). `plan: 'poke'`, `range: 190`, `keep: 230`, `poke: ['L1', 'LF', 'LD',
'K']`, `mid: ['HF', 'SF']`, `far: ['SN']`, `antiAir: ['HU', 'SU']`.
- **Paga** (`SD`) com vida ≥ 45%, Gume < 40 e o rival a mais de 340 ou caído; nunca com projétil vindo a menos de 300. **Arremessa** (`SN`) só com
  Gume ≥ 70 e o rival a mais de 420; no ar (`JS`), com o rival embaixo e longe.
- **Colhe** (`SB`, de preferência cancelando `L1 › L2`) com Gume ≥ 60 e vida < 55%, com Gume ≥ 100, ou com menos de 8 s de round; com Gume entre 40 e
  60 e o rival perto, usa `HB`.
- Molhado, troca os cutucões para a distância esticada (`range` + alcance extra); com o rival na guarda há mais de 40 quadros, pára de cortar
  (bloqueio derrama) e vai de `K`, `KD` e `HD`. Meta do B5: paga em mais de metade das partidas nos níveis 4 e 8 (medir também com robô roteirizado).

**Cuidados.**
- Vizinhos que não pode lembrar. **Destiny**: lá o sangue é magia de um modo, com stacks; aqui não há modo nem stack, e a cura é um golpe de foice
  que pode errar. **Constantino**: ele segura o botão e a vida paga vira dívida; aqui o preço é fixo e a vida fica na arma e pode voltar. **Senhor do
  Sono**: a reserva dele é dano guardado que paga sozinho; o Gume é vida dele e só volta por golpe. **Iara** e **Lava**: nada dele fica no chão.
  **Samael** e **Crown**: sem asas, chama, telecinese ou ave. **Sargaça, Ipupiara, Gravidade, Carcereiro**: nada é escrito no rival, e nenhum golpe é
  gancho. **Rōnin**: a foice não guarda embalo. **Lança**: nada arrasta no chão, o cabo não verga, sem vara. **Ninja**: sem teleporte nem cachecol.
  **Chapeuzinho**: nenhuma lua. **Nauta, Sanctum, Vento**: o palmo de flutuação é só desenho.
- `Puppet` (`env.M === null`): Gume 0 por padrão, sem `F.ib` (toda leitura checa na mesma linha), flutuação ligada. Golpes de lâmina têm hurtbox no
  membro (`seg`), como hoje; a lâmina de sangue **não** tem (só estica a caixa de acerto). Limites de pose: 63 no braço, 89 na perna. A lâmina de
  sangue não alcança parede sólida (o teste de parede usa a caixa original, `combat.js:63-64`): vale contra gelo e pilares.
- Testes (`tests/reaper.test.mjs` e `-visual`, reescritos; rival `tide`, `koi` ou `kane`): identidade e 49 nomes; `hurtStand` e `stats` iguais aos de
  hoje; cada golpe acerta o rival parado; pagar (com `training: false`, porque o treino devolve vida; 40 no quadro 8, uma vez, recusas, piso de 160);
  alcance; beber (≥ 20, 10% e 14% do dano aplicado, dobro no fim do combo, nada no bloqueio); derramar; colher (100%, 50%, sobra no gume, nada no
  vazio); crescente; supremo ≥ 280 e gume seco depois; slots 0 e 1, inclusive em troca de golpes; mesma semente.
- Equilíbrio: acima de 60%, baixe primeiro o beber (10% → 8%), depois o alcance (0,5 → 0,4); abaixo de 40%, o derrame por acerto (0,25 → 0,2).
- **Tamanho previsto: 215 KB** (hoje 146,5; faixa 160 a 260). `fighters/reaper.js` 26, `draw-reaper.js` 22, `-rig` 16, `-motion` 7 (desenho 45,
  mínimo 26), `moves/reaper.js` 24, `-special` 24, `-plus` 14, `-combos` 28, `fx/reaper.js` 20, `-combo` 12, `-cine` 10, `sfx-reaper.js` 12.

## O que muda em relação ao kit antigo

- **Fica em espírito:** a foice longa com a lâmina torcida no `aux`, o capuz, a máscara de osso e o manto em farrapos; a lâmina de sangue que alonga
  o corte (`hitPortal`); o Cálice (vira o **Gume**), a Colheita (o **Colher**) e o Crescente de Sangue (gasto de `SN`/`JS`); a Ceifada com carga; o
  golpe da nuca (`L3` → `HB`); o Moinho (da Roda da Morte).
- **Sai:** a Sangria no rival e a colheita automática; os níveis do Cálice e o roubo de vida direto; a corrente; o Passo da Névoa; as gotas em
  órbita; o cachecol; os espinhos; os nomes com lua; o `L3`; a pegada `cfGrip`.
- **Nasce:** o perfil 4.5 (flutua e só pisa para cortar; a foice puxa o corpo); pagar, beber, derramar, coalho e EXANGUE; a pedra de amolar, as
  espigas e a palha; os 49 nomes, os dez combos, a Safra Rubra e o prefixo `cef` (nada de `cf`/`CF_` sobra).

## Decisões para o usuário

1. **A corrente sai?** Hoje o `SN`, o `JS` e o supremo usam a foice na corrente, e o Carcereiro vai ganhar correntes com tensão de verdade.
   **Recomendo tirar**: o alcance longo passa a custar sangue (Crescente). Alternativa: manter só no supremo.
2. **Pagar em golpe fixo ou veia aberta?** A ficha paga 40 de vida por `SD`. A outra opção é um estado ligado e desligado que sangra 9 por segundo.
   **Recomendo o fixo**: lê melhor e fica longe do "segure para pagar" do Constantino.
3. **Sem luas nos nomes?** Meia-Lua, Lua Nascente e Lua de Sangue viram Eito, Garfada de Feno e Ceifa ao Zênite, com vocabulário de seara e de cova;
   a lua fica com a Chapeuzinho Verde. **Recomendo trocar**; se preferir, "Lua de Sangue" volta só no supremo.
4. **Cabo de 168 ou de 184?** A direção pede a foice como "metade do boneco". **Recomendo manter 168** na simulação (ele é rival de teste e o Gume já
   dá até +60) e crescer só o desenho da lâmina; com 184 o alcance seco sobe 16 u.
5. **O teleporte some?** O Passo da Névoa e a Sangria no rival saem. **Recomendo tirar os dois**: teleporte é do Ninja e da Raposa, marca no rival já
   é de quatro vizinhos. Alternativa: um passo curto de manto, sem sumir.

## Notas da revisão

- Aceitos os AJUSTAR de viabilidade (`cefGumeQ` na troca de golpes, dano aplicado por `cefHp0`, teste de desenho só nos cortes horizontais, supremo
  no `step`, tamanho) e os menores 6 a 10; e os obrigatórios da cruzada: nenhum nome com "gancho", `KCF` sem vara, Safra Rubra em cor cheia,
  respiração própria, HUD em arco.
- **Mantido:** "Moinho" no `JSD` e a Roda de Gadanha no `SF` (a cruzada muda os do Carcereiro); e a caixa do alcance só em x, em vez de seguir a
  ponta: é o comportamento de hoje, espelha pela face e não dá alcance extra para cima aos antiaéreos. Cinco decisões: a crítica pediu a quinta.
