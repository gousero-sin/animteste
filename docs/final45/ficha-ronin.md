# ronin — Rōnin da Lâmina Guiada

Refeito do zero no motor 4.5 (versão final). Fusão do Rōnin da Lâmina Longa com o Telecinético, que sai do jogo.
Categoria **MARCIAIS**. Do antigo ficam só o `id` (`ronin`), a posição no elenco e o tema (ōdachi, iai, rōnin sem mestre).

- **short** `RŌNIN` · **glyph** `勢` (ímpeto, a força que a coisa já traz) · **prefixo** `rln` (conferido com
  `rg -n "rln|RLN" src tools tests`: livre) · **arma do rig** `odachi` (`spearLen: 214`; `swordLen: 96` é a bainha na
  mão de trás, para os golpes de bainha) · `engine: 4.5`
- **Conceito.** Um rōnin que não toca na espada. A ōdachi é pesada demais para um braço e leve para a mente: ele a
  move com dois dedos apontados e ela corta sozinha, no ar à frente dele. Mas aço tem inércia. A lâmina **guarda o
  embalo** dos cortes que já deu: depois de três cortes para cima, ela quer subir; depois de três para a frente, ela
  quer atravessar. Quem luta com ele não lê o próximo golpe, lê **para onde a lâmina está indo**. Parada (o *Silêncio*),
  ela sai como iai.
- **Silhueta** (a 30%: cabeleira solta em cunha + bainha em diagonal + trapézio do hakama). Alto, magro e ereto,
  **sem chapéu**: cabelo preto, longo e grosso, solto até o meio das costas, com o coque do topo cortado (o *chonmage*
  desfeito, sinal de quem perdeu o senhor). Na testa, o **hachigane** (placa de aço amarrada com faixa de duas pontas
  longas). Olhos fechados o tempo todo: quem vê é a mente. **Mãos escondidas nas mangas** largas do kimono. Haori
  comprido até o joelho. Atrás dele, a **bainha flutua** como agulha de bússola. O antigo (tachi na cintura, rabo de
  cavalo, haori vermelho rasgado) não volta, e nada de chapéu nem gorro (o gorro alto de iaque é do Monge do Gelo).
- **Peças físicas** (`draw-ronin-rig.js`, `look.attach`):
  - **Bainha flutuante**: laca preta com boca e ponteira de latão. Posição por `VecSpring` presa ao ombro de trás
    (3 quadros de atraso). O **ângulo dela é o Ímpeto** (abaixo): em Silêncio repousa em diagonal (boca junto ao ombro
    da frente); com Ímpeto ≥ 0,2 gira devagar até apontar para onde a lâmina quer ir. Quando `sw > 0.01` (golpe de
    bainha), a mola desliga e o desenho a prende em `swBase`/`swTip`, para a caixa e o desenho coincidirem.
  - **Sageo** (cordão da bainha): `PhysRope` de 10 nós, seda cor de ferrugem, com borla. Física normal: pende da
    bainha e chicoteia quando ela gira, sem trocar a gravidade por puxão nem esticar no rumo do Ímpeto (cordão que
    aponta o rumo é assinatura do Vento). O Ímpeto aparece só na bainha-agulha, no mon e na tsuba do HUD.
  - **Cabeleira**: 6 `PhysRope` de 6 nós, grossas, pesadas, com fio de luz; arrastam atrás nos saques e caem no rosto
    nos freios.
  - **Faixa do hachigane**: dois `strip` de `look.cloth` (rows 7, len 64, leves), sempre em oposição às mechas.
  - **Haori**: `look.cloth` tipo `cape` até o joelho (cols 4, rows 6). Nas costas, o **mon** de latão: uma tsuba com
    uma agulha, que gira com o Ímpeto (o mesmo ângulo da bainha). Mangas largas desenhadas como peças do braço.
  - **Fio da mente**: linha fina dos dois dedos até a tsuba sempre que a lâmina está longe da mão, com ponto do meio
    em `VecSpring` para curvar nas viradas. Nada orbita, nada fica parado no palco.
- **Paleta** (aço frio e laca, nada de papel e nanquim). Haori cinza-aço `#2a3036`, kimono musgo quase preto
  `#1c231b`, hakama laca marrom `#24170f`, bainha `#0b0a09` com latão `#b8925a`, sageo ferrugem `#a4502a`, cabelo
  `#0d0d0f`, hachigane `#8d969e`, lâmina `#e3eaf0`, pele `#c9a98a`. `accent: '#dfe7ee'`, `glowRGB: '228,238,248'`,
  `smearRGB: '205,218,232'`. O latão é a cor do Ímpeto (agulha, tsuba do HUD, borda do rastro em Fluxo). Rastro da
  lâmina branco-aço com borda escura de 2 px. Contorno de tinta em tudo; fio de luz frio nas peças escuras.
- **Papel.** **Perto, mas não colado.** Normais de lâmina até 220 de alcance (a Lança da Tempestade fica com a
  distância); o longo é só o voo da lâmina (`SN`, `JS`), que custa a lâmina fora. A lâmina não tem hurtbox, mas os
  cutucões longos têm recuperação ≥ 20 no erro. Colado, só chutes e bainha.
- **Stats.** `hp: 1000`, `walkF: 270`, `walkB: 228`, `run: 640`, `weight: 1.05`, `jumpV: 1320`, `jump2V: 1040`,
  `gravity: 3350`, `maxJumps: 2`, `airDashes: 1`; o resto como a média dos lutadores de espada.

## Mecânica: Ímpeto (estado em `src/moves/ronin.js`)

Uma regra só: **o empurrão de cada corte é a memória dos cortes anteriores.** Nada se guarda no rival e nada detona.

- **Arco do corte.** Todo acerto de lâmina tem `rlnArc` (graus no referencial da linha rōnin→rival: 0° afasta, −90°
  sobe, 90° desce, 180° traz para ele). O número **sai da geometria**: é o ângulo do deslocamento do centro da caixa
  de acerto entre o primeiro e o último quadro ativo (`h.boxes[0]` → `h.boxes[n-1]`). O executor escreve o valor no
  golpe, e um teste confere que, em todo acerto com `n ≥ 2`, ele bate com as caixas compiladas em até 25°. Ao acertar
  um rival que está atrás, a componente x é multiplicada por `A.face·dir`. Chutes e bainha não têm arco: são o corpo.
- **Ímpeto** `F.rlnI = {x, y}`, módulo de 0 a 1, no mesmo referencial (virar de lado não muda nada: "trás" continua
  sendo "para mim"). No **primeiro quadro ativo** de cada acerto de lâmina, **acerte ou não** (o corte no vazio também
  embala: é o kata), `I ← I·0,65 + arco·0,42`, limitado a 1. Uma vez por acerto (máscara `F.rlnMask`). O helper
  `rlnCommit(F, h)` é chamado por quem vier primeiro, o `onTick` ou o `modHit`. Três cortes iguais seguidos dão
  0,42 → 0,69 → 0,87; um corte contrário a 0,87 derruba para 0,15.
- **O empurrão** (`modHit`, só acertos com `rlnArc`). Devolve uma cópia com `kb` e `akb` iguais a
  `kb do golpe + I·K`, com `K = 600·|I|` (o Ímpeto pequeno quase não conta; o cheio domina). Depois:
  - componente vertical final entre −200 e 0 vira 0 (o motor faz `juggle` com qualquer `kb[1] < 0`);
  - para cima abaixo de −200: lança. Para baixo acima de 200 com o rival no ar: `gb`. Rival no chão com `I.y > 0,6` e
    `|I| ≥ 0,7`: `kd` + `gb`;
  - horizontal final < −150 (para ele): troca por `pullTo: 80`, o rival para na frente dele;
  - horizontal final ≥ 520: `wb`. Os `wb`/`gb` usam o `wbUsed`/`gbUsed` do motor (um de cada por combo);
  - acerto que **não é o último do golpe** limita o módulo a 260 (o rival acompanha o combo); o vetor inteiro sai no
    último acerto;
  - peso: pré-compensar (`kb[0]·wt`, `kb[1]·√wt`, `wt` = peso do rival), para o rumo não entortar nos pesados.
- **Silêncio** (`|I| < 0,2` **antes** do commit). O corte é um **iai**: dano ×1,25, `stun` +6, sem empurrão extra.
  No máximo **um iai por combo** (`F.rlnIaiC` guarda o `O.comboHits` do combo em que foi usado; zera em neutro).
- **Fluxo.** Golpe de lâmina que começa com `|I| ≥ 0,5` e arco alinhado (cosseno ≥ 0,7): o `onStart` pula 2 quadros
  de startup (`F.mf = F.af = Math.min(2, s − 3)`, como em `crab-special.js`). Borda do rastro em latão.
- **Freio.** Começa com `|I| ≥ 0,5` e arco contrário (cosseno ≤ −0,5): dano ×0,8 nos acertos desse golpe
  (`F.rlnFreio`), rastro entrecortado com faíscas, a cabeleira cai no rosto. A matemática já derruba o Ímpeto.
- **Assentar.** 30 quadros sem nenhum acerto de lâmina ativo: `I ×0,96` por quadro; abaixo de 0,05 vira 0.
  Levar golpe de 50 ou mais: `I ×0,5`. `SD` e `JSD` zeram na hora.
- **Lâmina fora.** `SN`, `JS` e o supremo mandam a lâmina inteira como `PROJ.rlnVoo` (a pose fica com `spear: 0`; o
  efeito desenha a lâmina no projétil, ligada pelo fio). `F.rlnFora = 36` no voo normal; se ele apanha com a lâmina
  fora, `F.rlnFora = Math.max(F.rlnFora, 45)`. Enquanto `> 0`, o `canStart` recusa golpes com `rlnBlade: true`; chutes,
  bainha, `SB` e `SD` saem, e o `SD` a chama de volta na hora. Se o `rlnVoo` morre num choque, `rlnFora = min(·, 14)`.
  A volta não acerta ninguém (isso é da Cultivadora).
- **HUD.** `look.hudDraw`: uma tsuba pequena com a agulha de latão (ângulo e comprimento = Ímpeto) e três marcas no aro
  (0,2 · 0,5 · 0,85). `look.hudLabel`: `SILÊNCIO`, `ÍMPETO ↗ 70%`, `FLUXO`, `FREIO`, `CORTE NO AR`.
- **Espelho.** Cada Rōnin tem o próprio `rlnI`; o referencial é a linha até o rival, então tudo é simétrico.
- **Ganchos.** `onTick` (commit, assentar, `rlnFora`), `onStart` (Fluxo, Freio), `modHit` (empurrão, iai, freio),
  `canStart` (lâmina fora), `onDefend` (golpe forte corta o Ímpeto pela metade), `aiHook`. Nada em `src/engine`.

| comando | golpe | o que faz |
|---|---|---|
| especial | **Saque à Distância** | s 12, r 18. A lâmina voa (`PROJ.rlnVoo`, 1300 u/s, alcance 480), 40 de dano, `stun` 20. Voa **na direção do Ímpeto** (em Silêncio, reta): para cima vira antiaéreo, para baixo rasa o chão. Ângulo limitado a −60°…+25°; Ímpeto para trás usa só a componente vertical. O arco do voo entra no commit no disparo |
| → + especial | **Passo do Fio** | s 10, r 22. Desliza 200 com a lâmina à frente na altura do peito: dois cortes, 28 (0°) e 34 (−30°) |
| ↓ + especial | **Bainha Fechada** | s 8, a 3, r 14. A lâmina volta e fecha (clique): **zera o Ímpeto** (Silêncio na hora) e chama de volta a lâmina que estava fora. O pomo bate a 40–110: 24 de dano, `stun` 16. Cancela golpe de lâmina que conectou; fora dos combos fluidos deixa no máximo +2 (não emenda) |
| ↑ + especial | **Lâmina Vertical** | s 5, r 24. A lâmina sobe de pé a 110 dele, invulnerável (o corpo) nos quadros 1 a 6, dois acertos a −90° (26 + 32) |
| ← + especial | **Mudra** | Recarga 45. Ele fica parado, dois dedos para fora da manga; a bainha gira. Quadros 6 a 34: o direcional **gira o Ímpeto** para a direção apertada (8°/quadro; ↑ sobe, → afasta, ← traz, ↓ desce, neutro mantém) e o módulo cresce 0,04/quadro até 1. Quadros 4 a 30: a lâmina guarda a caixa `[30, −210, 170, 210]`; projétil inimigo que um choque mataria (não `solid`, não `noClash`, não preso) é **cortado** (`killProj(M, P, 'clash')`, igual a um choque) e o Ímpeto vira a direção do voo dele, com módulo 1 (quase sempre "para mim": o tiro do zoneador traz o dono). Corte termina o Mudra com r 10; sem corte, r 14. Não dá dano, não agarra |
| ↓ + pesado | **Corte Fincado** | s 18, a 3, r 24. A lâmina cai de ponta sobre o ponto a 200 dele: 58, arco 90°, `g` 30 (gasta muita guarda) |
| ← + pesado | **Volta pela Nuca** | s 16, a 4, r 24. A lâmina dá meia-volta por trás do rival e passa por ele vindo para cá: 50, arco 180°, `kb` próprio `[−200, 0]` (puxa mesmo do Silêncio) |
| no ar: especial | **Saque Celeste** | `PROJ.rlnVoo` no ar: em Silêncio a 35° para baixo; senão no Ímpeto, limitado a 0°…70° para baixo. 36 de dano |
| no ar: ↓ + especial | **Queda Embainhando** | s 10. Mergulho a 60° (1200 u/s) com a lâmina abaixo dele: 34, arco 90°. No pouso (`onLand`), embainha: Ímpeto zero, r 16 |
| supremo | **Estrela de Oito Cortes** | `CINE.rlnX`, ver abaixo |

**Golpes de corpo** (s/a/r · dano · `stun` · alcance · arco · `kb` próprio). Dano de etapa 2 entre 30 e 42.

| golpe | nome | dados |
|---|---|---|
| `L1` | Dedo que Saca | 5/3/11 · 26 · 15 · 160 · −20° · [90, 0] |
| `L2` | Revés do Fio | 6/3/13 · 30 · 16 · 175 · 25° · [100, 0] |
| `H` | Corte do Pensamento | 14/4/22 · 70 · 22 · 210 (carga: 220 e quebra guarda no máximo) · 60° · [160, 0] |
| `HF` | Linha Reta | 15/2+3/24 · 30+38 · 20 · 220 · 0°, 0° · [140, 0] |
| `HU` | Lâmina que Sobe | 9/5/22 · 56 · 24 · 150 · −90° · [40, −980] (lança sempre) |
| `LF` | Fio Adiante | 9/3/20 · 40 · 18 · 220 · 0° · [120, 0] |
| `LU` | Fio que Ergue | 8/4/18 · 38 · 18 · 170 · −70° · [60, −700] |
| `LD` | Fio pelo Chão | 8/3/18 · 34 · 17 · 200 · 15° (`low`) · [90, 0] |
| `LB` | Fio de Volta | 10/4/20 · 40 · 18 · 190 · 180° · [−120, 0] |
| `K` | Sandália à Frente | 6/3/12 · 28 · 15 · 120 · — · [160, 0] |
| `KD` | Rasteira do Hakama | 9/4/18 · 36 · — · 130 · — · `kd` |
| `KF` | Bainha Empurrada | 12/4/18 · 44 · 20 · 150 · — · [380, 0] (a mão sai da manga e empurra a bainha como aríete) |
| `KU` | Joelho Erguido | 8/4/18 · 40 · 22 · 90 · — · [40, −900] |
| `KB` | Coice de Geta | 11/3/20 · 46 · 20 · 130 atrás · — · [300, 0] |

Aéreos: `JL` Fio Caído (6, 30, 40°), `JK` Chute em Leque (7, 32), `JH` Corte do Céu (10, 52, 80°), `JLD` Fio a Pique
(8, 34, 90°), `JHD` Lâmina Plantada (12, 50, 90°, quica no chão, não crava), `JKD` Pisão da Sandália (9, 40).
Etapa 2: `LF2` Segundo Fio (0°), `LD2` Fio nas Canelas (20°, `low`), `LU2` Fio que Persegue (−80°, sobe atrás), `LB2`
Fio que Recolhe (180°), `K2` Sandália de Volta, `KF2` Bainha no Peito, `KD2` Varredura Dupla (`kd`), `KU2` Joelho de Hakama,
`KB2` Gancho da Bainha (`pullTo: 80`, sem arco). Todo golpe de lâmina tem `rlnBlade: true` e `seg: ['butt', 'tip']`.

**Dez combos fluidos** (`multi`, `cancel: ['X']`, todos com `rlnBlade`). Cada um é uma frase de cortes cujo arco
desenha o fim. A coluna "fim" vale partindo do Silêncio (I = 0); o teste confere esses vetores. Com Ímpeto anterior, o
mesmo combo termina diferente, e isso é o jogo.

| id | nome | coreografia | arcos → I final · efeito · dano |
|---|---|---|---|
| `LC` | Três Fios | Os pés não se mexem. Os dois dedos saem da manga três vezes; a lâmina aparece dois quadros a cada corte, cada um mais alto | −30°, −60°, −90° → (0,29; −0,75), módulo 0,80 · lança para cima e para a frente · 124 |
| `LCF` | Arauto | Passo de procissão; a lâmina corta à frente dele quatro vezes, sempre um passo adiante, com o rastro em latão a partir do 3º corte (o Ímpeto já passou de 0,5) | 0° ×4 → (0,99; 0) · `wb` no último (704 ≥ 520) · 144 |
| `LCD` | Fio sob o Chão | A lâmina entra no chão (só uma linha de luz corre no piso), sai sob o rival e desce duas vezes; ele se agacha | 60°, 90°, 90° → (0,09; 0,85), módulo 0,85 · rival no chão: `kd` + `gb` · 136 |
| `LCU` | Escada de Lâmina | A lâmina sobe deitada, ele pisa nela e sobe junto; no alto ela **trava** (Freio visível, faíscas) e despenca com ele | −90°, −90°, 90°, 90°, 60° → (0,21; 0,62), módulo 0,66 · desce em diagonal, `gb` (246 + `akb` ≥ 200) · 150 |
| `LCB` | Volta pela Sombra | A lâmina dá a volta e o puxa duas vezes; ele passa por baixo do braço do rival (troca de lado no roteiro) e corta duas vezes para fora | 180°, 180°, 0° (Freio), 0°, 0° → (0,68; 0) · sai para longe do novo lado, sem parede · 160 |
| `KC` | Bainha e Contrabainha | Cinco chutes de sandália; entre eles a lâmina corta pelo lado oposto, em sanduíche. Os cortes se anulam e a lâmina **para**; o 5º chute (alto) manda embora | 0°, 180°, 0°, 180° → (−0,21; 0) · lâmina quase em Silêncio no fim: o próximo saque é iai · 152 |
| `KCF` | Aríete | Chute que avança; a bainha vazia é arremessada pela mente (dois golpes rombudos, sem arco); a lâmina vem atrás e corta três vezes para a frente | 0° ×3 → (0,87; 0) · `wb` (574) · 166 |
| `KCD` | Estaca | Rasteira; a lâmina desce de pé e atravessa o rival duas vezes como estaca; ele pisa a borda do hakama | 90°, 90° → (0; 0,69) · rival no ar: `gb` (438) · 146 |
| `KCU` | Órbita | Joelho que lança; a lâmina dá uma volta inteira em torno do rival (frente, cima, trás, baixo, cima) enquanto ele espera embaixo de mãos nas mangas | 0°, −90°, 180°, 90°, −90° → (−0,10; −0,26), módulo 0,28 · a volta se anula: o rival fica pendurado e cai na frente dele · 146 |
| `KCB` | Cordão | Coice de costas; a mão de trás puxa o sageo, que laça o rival (efeito; o acerto é do roteiro) e o passa por cima do ombro; dois cortes para fora | 0°, 0° (depois da troca) → (0,69; 0) · manda embora (408), sem parede · 142 |

**Supremo: Estrela de Oito Cortes** (`CINE.rlnX`, 300 quadros, eventos `rlnX*`, `Supreme.extra.rlnX`). Sai de golpe que
conectou ou livre, `unblock` só no primeiro acerto de entrada (a lâmina a 220).
- 0 a 30: tudo para. `Kairos.grade` frio com `sat` 0,3 (sem zerar), fundo em `blur`; as linhas dos cortes ganham
  `Kairos.light` local para não apagar.
- 30 a 50: ele expira; a bainha sobe atrás, as mechas se erguem como na água, o hachigane brilha.
- 50 a 170: a lâmina cruza o rival **oito vezes**, cada uma girada 45° a partir do Ímpeto atual (a agulha do mon dá
  a volta inteira); cada travessia deixa uma linha de aço parada no ar e o rival estremece (8 × 18 = 144).
- 170 a 220: ele vira de costas e anda três passos; a lâmina faz um arco longo e volta para a bainha.
- 220: clique. 220 a 230: silêncio total (som cortado, câmera parada). 231: as oito linhas fecham numa estrela (120,
  `big: 2`). **Total 264.**
- Direção do arremesso final: o Ímpeto de antes do supremo, com módulo 1. Em Silêncio, o rival sobe reto e cai
  atrás dele. Depois: Ímpeto zero.

**Movimento (perfil 4.5, `draw-ronin-motion.js`).** `weight: 1.1`, `snap: 2.1`, `antic: 0.2`, `over: 0.1`,
`follow: 0.6`, `lead: 'hand'`, `arc: 0.75`, `squash: 0.15`, `hold: 0.75`.
- O corpo quase não se mexe e a lâmina faz tudo: antecipação mínima, estalo enorme, nenhuma passagem do ponto, e
  **zanshin** longo (ele fica na pose; só a bainha, o cabelo e o haori continuam). `moves`: `H` e `HF` com
  `antic: 0.5`, `hold: 0.9`; chutes com `snap: 1.3`, `squash: 0.35` (o corpo só trabalha nos chutes, o contraste).
- O Ímpeto aparece no corpo: com `|I| ≥ 0,5` o tronco inclina 4° no rumo dele e o peso vai para a perna desse lado;
  em Freio, os ombros puxam para trás um quadro (`hooks.post`).
- Parado: em pé, mãos nas mangas, peso numa perna, olhos fechados; a bainha balança em pêndulo lento fora de fase com a
  respiração. Gestos: `fid.rlnMecha` (sopra uma mecha do rosto), `fid.rlnPolegar` (a tsuba da bainha flutuante
  desencaixa dois dedos e volta sozinha, clique baixinho).
- Alerta (`rlnAlert`): uma mão sai da manga em mudra, a bainha vira a boca para o rival.
- Ar: `rlnRise` (mangas abertas para baixo, cabelo arrastando), `rlnApex` (encolhido, mãos nas mangas), `rlnFall`
  (haori abre como sino). Freada `rlnBrake`: escorrega com a mão no hachigane. `blend: { 'attack>idle': 12,
  'idle>walk': 8 }`. Andar: suriashi, quadril plano; correr: inclinado, cabelo reto atrás.
- `hooks.post`: nos quadros de lâmina fora, os dedos da mudra apontam exatamente para a tsuba (o fio fica reto).
- Poses assinatura: `rlnReady`, `rlnMudra`, `rlnZanshin`, `rlnNoto`, `rlnAlert`; em `GENERIC_ANIMS` a reação
  `rlnLevado` (rival carregado pelo Ímpeto: corpo rígido, braços atrasados no rumo contrário).
- Entrada: sentado em seiza, a lâmina deitada no ar sobre os joelhos; levanta, e ela entra sozinha na bainha.
  Vitória: chiburi sem mãos (a lâmina se sacode no ar), fecha devagar, ele abre os olhos uma vez.

**Som (`sfx-ronin.js`).** Assinatura: o **zumbido do aço** guiado, um tom fino cuja altura sobe com o Ímpeto e que
some no Silêncio (o jogador ouve a lâmina embalar). Iai: estalo seco e corte curto. Fluxo: sopros encadeados, cada um
meio tom acima. Freio: raspado de metal e faíscas. Bainha Fechada: clique de madeira e latão. Mudra: nota de arco
grave. Corte de projétil: chiado partido em dois. `rlnSaque`, `rlnFio`, `rlnIai`, `rlnFluxo`, `rlnFreio`, `rlnFecha`,
`rlnMudra`, `rlnCorta`, `rlnVolta`, `rlnBainha`, `rlnPasso`, `rlnZumbido` (contínuo, volume por `|I|`), `rlnXAbre`,
`rlnXCorte`, `rlnXSilencio`, `rlnXClique`.

**IA.** `AI_DATA.ronin = { plan: 'poke', range: 150, keep: 200, poke: ['L1', 'LF', 'LD'], far: ['SN'], mid: ['SF', 'HF'],
approach: ['SF'], antiAir: ['SU', 'HU'], reflect: 'SB', combos: [...], punish: [['L1', 'L2', 'HU'], ['H']] }`.
`aiHook`: com o rival perto da parede, prefere golpes de arco 0°; longe, `HB` e `LB` (puxar); rival no ar, arcos para
cima; `SB` quando um projétil vem a menos de 300; `SD` quando o Ímpeto está entre 0,2 e 0,5 e contra o objetivo.
Acabamento do equilíbrio (21/11/2026): o supremo só sai a menos de 225 com o rival no chão, sem invulnerabilidade e
num estado que leva o corte; `rlnAiOpen` escolhe a rota de abertura pela distância (o leve e o chute até 110, os
cortes médios até 165, `LF`, `LB`, `LD`, `H` e `HB` até 235), com o rival no chão e sem golpe saindo dele. A abertura
do supremo varre de junto do peito até 234 (curso 150; antes 40, e errava quem estava colado). Laço de 1568 partidas
no nível normal: 42,3% → 51,2%.

**Cuidados.**
- Vizinhos que não pode lembrar: **Mestre do Traço** (não há fila nem carimbo; o arco sai das caixas e o Ímpeto age em
  todo corte, sem botão que resolve), **Pulsara** (o feixe dela gira sozinho; o Ímpeto dele é feito pelos próprios
  cortes e tem inércia), **Faísca** (a inércia dela é do corpo; aqui é da arma, e o corpo fica parado), **Cultivadora**
  (uma lâmina só, nunca crava, a volta não acerta, nada orbita), **Mestre das Marionetes** (nada fica no palco),
  **Crown** (sem destroços), **Lança da Tempestade** (normais ≤ 220), **Monge do Gelo** (ele usa gorro alto de iaque,
  este fica de cabeça descoberta com hachigane; confirme lado a lado com a vitrine do `ice` a 30%), **Monge do Vento**
  (o sageo não vira biruta nem aponta rumo; o Ímpeto só aparece na bainha-agulha, no mon e na tsuba do HUD).
- O fio e a lâmina não têm hurtbox (o compilador só dá hurtbox a membros do `seg`): `seg: ['butt', 'tip']` nos cortes
  guiados, nunca do ombro à ponta, senão o vão de perto some. `sg` negativo põe a lâmina adiante da mão ao longo de `sa`
  (`src/engine/rig.js`, `LONG_WEAPONS`), com `sbw: 0`; confira na `vitrine` que ela nunca atravessa o chão.
- `F.rlnI` zera no round novo e nunca age em cinemática alheia; o `modHit` não mexe em acertos com `cine` nem em
  `freeze`. O `PROJ.rlnVoo` choca com projéteis normalmente (choque devolve a lâmina) e tem `noReflect`.
- Testes (`tests/ronin.test.mjs`, reescrito; `telekinetic.test.mjs` já arquivado): arcos contra caixas; os dez vetores
  finais da tabela partindo de zero; um iai por combo; Fluxo pula 2 quadros; Freio ×0,8; Mudra corta só o que um
  choque mataria; `wb`/`gb` uma vez por combo; laço `L1 › LB › SD › L1` contra o `storm` parado não fecha.
- Equilíbrio: meça no `equilibrio`; se passar de 60%, corte primeiro o `K` (600 → 500), depois o Fluxo (2 → 1 quadro).

## O que muda em relação ao kit antigo

- Motor 3.0 → **4.5**, com perfil próprio (zanshin, corpo parado, lâmina viva).
- Silhueta nova: sem chapéu, cabeleira solta, hachigane, mãos nas mangas, **bainha flutuante que aponta o Ímpeto**;
  sai a tachi na cintura, o rabo de cavalo e o haori vermelho. Cores de aço frio, laca e latão.
- Sai "marcar e florescer": não há marca no rival nem detonação. O **Ímpeto** é estado da lâmina e decide o empurrão de
  cada corte, com Silêncio (iai), Fluxo e Freio.
- Do Telecinético fica a ideia de mover com a mente (a lâmina guiada, o Mudra que gira o Ímpeto e corta projéteis);
  somem agarrão, pinça, desarme, trava de mãos e o pega-e-devolve.
- Golpes, nomes, combos, supremo (Estrela de Oito Cortes), sons e prefixo (`rn*`/`tk*` → `rln`) todos novos.

## Notas da revisão

- Itens do Noto (aviso, cortes gastos, `kb`/`akb` do `rlnNoto`, ANULADO) e da Mão da Bainha (`grabbed`, alcance,
  `lockHandT`) deixaram de existir com a troca de mecânica; as lições (`akb`, peso, `kb[1]`, um `wb`/`gb` por combo,
  sem `grabbed` à mão, só matar o que um choque mataria) foram levadas para o Ímpeto e o Mudra.
