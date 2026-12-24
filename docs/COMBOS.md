# Combos e golpes — guia de desenvolvimento

Este guia explica como o sistema de combos funciona, o que cada lutador precisa ter, como criar
os golpes (inclusive no motor 2.0) e o que deve estar pronto **antes** da verificação. No fim há
a lista de verificação, com os comandos na ordem, e os problemas que já apareceram (e como resolver).

---

## 1. Como os combos funcionam

### Entrada
- Botões: **leve** (L), **chute** (K), **pesado** (H), **especial** (S), **supremo** (X).
- Direções relativas ao lutador: **→** frente, **←** trás, **↑**, **↓**. Parado = sem direção.
- Vale a direção que estava apertada **no momento do toque** (não a de quando o golpe sai).
- Teclado de 1 jogador: `J` leve · `K` pesado · `L` chute · `I` especial · `O` supremo · `WASD`/setas.

### Golpe, janela e confirmação
- Todo golpe tem preparo (`s`), quadros ativos (`a`) e recuperação (`r`).
- Um golpe só emenda em outro dentro da **janela de cancelamento** (`cw`, padrão `[s, s+a+8]`)
  e só se **conectou** (acertou ou foi bloqueado). O combo fluido exige **acerto** (`confirmed`).
- Níveis: leve (1) < chute (2) < pesado (3) < especial (4) < supremo (5). Um golpe que conectou
  emenda em outro de nível **igual ou maior**. Cada golpe sai **uma vez por sequência**.
  Exceção no chão: **soco e chute emendam um no outro nas duas ordens** (chute › soco também), então
  qualquer mistura de três toques de `J` e `L` que acerte fecha um combo fluido.
- Os combos fluidos têm nível 0: terminam a sequência (só emendam no supremo, via `cancel: ['X']`).

### Fila de entrada
- Os toques feitos desde o começo da sequência ficam numa fila (até 30 quadros) e são usados **na
  ordem em que vieram**. É isso que faz o 3º toque valer mesmo quando ele chega antes de o 2º golpe
  conectar (o normal no ritmo humano). Entre soco e chute sai sempre o toque mais antigo. Detalhes em `src/engine/fighter.js` (`pressedAt`, `startMove`).

### Sequências (a mesma entrada 3 vezes)
Definidas em `src/moves/common.js` (`STRING_NEXT`, `STRING_FIN`):

| entrada | etapa 1 | etapa 2 | combo fluido |
|---|---|---|---|
| leve parado | `L1` | `L2` | `LC` |
| → leve | `LF` | `LF2` | `LCF` |
| ↓ leve | `LD` | `LD2` | `LCD` |
| ↑ leve | `LU` | `LU2` | `LCU` |
| ← leve | `LB` | `LB2` | `LCB` |
| chute parado | `K` | `K2` | `KC` |
| → chute | `KF` | `KF2` | `KCF` |
| ↓ chute | `KD` | `KD2` | `KCD` |
| ↑ chute | `KU` | `KU2` | `KCU` |
| ← chute | `KB` | `KB2` | `KCB` |

- **Etapa 2:** a mesma entrada durante a etapa 1 (depois de conectar).
- **Combo fluido:** quando **2 golpes já acertaram** no combo e o golpe atual é leve ou chute, a
  entrada vira o combo fluido daquela direção. Misturar direções também vale
  (ex.: → leve › ↓ leve › ↓ leve fecha no `LCD`).
- **↑ + chute** (golpes com `jc`): ↑ **sozinho** cancela em superpulo; ↑ **junto com um botão**
  segue a sequência.

### O que cada direção faz (igual para todas as classes; a animação é da classe)
| direção | etapa 2 | combo fluido |
|---|---|---|
| **→ avanço** | avança e alcança o empurrão | 3–5 golpes avançando; o último arremessa na horizontal (`wb: true`) |
| **↓ rasteira** | golpe baixo (`h: 'low'`); no chute, **pega o oponente antes de cair do `KD`** | derruba com quique no chão (`gb: true`) |
| **↑ lançador** | sobe atrás do oponente lançado (`impulse`/`leapAfter`, `landEnds`) | continua no ar e crava para baixo (`akb` com y positivo + `gb`) ou lança alto |
| **← contra-giro** | gira e **puxa** o oponente (`pull`/`pullTo`/`kb` negativo) | passa para o outro lado (`crossUp` ou arco por script) e manda o oponente embora do novo lado |
| **parado (chute)** | segundo chute entrando | rajada de chutes assinatura da classe |

---

## 2. O que cada lutador precisa ter

São **49 golpes** (o teste `FULL_SET` exige todos, cada um com `name`):

| grupo | golpes | arquivo de costume |
|---|---|---|
| base | `L1` `L2` (opcional `L3`) `H` `HF` `HU` `K` `KD` `SN` `SF` `SD` `SU` `JL` `JK` `JH` `X` | `src/moves/<id>.js` |
| por direção | `LF` `LU` `LD` `LB` `HD` `HB` `KF` `KU` `KB` `SB` | `src/moves/<id>-plus.js` |
| aéreos ↓ e especial no ar | `JLD` `JHD` `JKD` `JSD` `JS` | `src/moves/<id>-plus.js` |
| combo fluido neutro | `LC` | `src/moves/<id>-plus.js` |
| sequências | `LF2` `LD2` `LU2` `LB2` `K2` `KF2` `KD2` `KU2` `KB2` `LCF` `LCD` `LCU` `LCB` `KC` `KCF` `KCD` `KCU` `KCB` | `src/moves/<id>-combos.js` |

Além dos golpes:
- **Definição** em `src/fighters/<id>.js`: `stats`, `rig` (arma), `look` (cores, acessório), `poses`, `anims`.
- **Supremo** `X` com cinemática: `CINE.<nome>` (`setup`, `vAnim`, `events`, `final`, `cam`) e a
  animação do atacante em `CHAR_DEFS.<id>.anims['cine.<nome>']`.
- **IA**: `AI_DATA.<id>` (plano, alcance, golpes de cutucar, anti-aéreo, rotas). As sequências entram
  nas rotas sozinhas (`src/ai/ai.js`).
- **Efeitos** em `src/fx/<id>.js` (impactos, eventos `mvfx`, desenho de projéteis).
- **`index.html`**: arquivos na ordem (definição antes dos golpes; golpes antes de `roster.js`;
  efeitos depois de `present.js`). Arquivos de efeito e do motor 2.0 ficam fora da simulação dos
  testes (veja o filtro em `tests/harness.mjs`).

Nome de poses novas: use um **prefixo da classe** (ex.: `wp…`, `ws…`) para não colidir com outras.

---

## 3. Como criar um golpe

### Formato
```js
LF: {
  name: 'Passo do Vento', s: 7, a: 3, r: 13,            // preparo / ativo / recuperação (quadros)
  anim: [[0, 'ready'], [4, 'wpGlideW', 'o'], [7, { p: 'wpGlide', gh: 0.7 }, 'snap'], [23, 'ready', 'sine']],
  vel: [[0, 0], [4, 560], [9, 200], [12, 0]],             // deslocamento da raiz (u/s) por quadro
  hits: [{ f: 7, n: 3, seg: WD_LINE, pad: 15, dmg: 40, stun: 19, bstun: 11, kb: [230, 0], stop: 4, h: 'mid', fx: 'wind', sfx: 'L' }],
  ev: [[4, 'gustTrail']],                                  // efeito visual no quadro 4
},
```
- `anim`: `[quadro, pose, curva]`. A pose é um nome ou `{ p: nome, ...ajustes }`. Curvas:
  `l` `sine` `i` `i2` `o` `o2` `io` `snap` `back` `h`. Padrão de golpe bom:
  **antecipação** (`'o'`) → **impacto** (`'snap'`) → **continuação** larga → volta (`'sine'`).
- Acerto (`hits`): `f` primeiro quadro ativo, `n` quantos quadros; área por `seg` (linha de juntas:
  `hF`, `eF`, `sh`, `kF`, `fF`, `tip`, `butt`, `mid`…), `j` (juntas) ou `box`.
  Campos úteis: `dmg`, `stun`, `bstun`, `kb` (empurrão `[x, y]`), `akb` (no ar), `h` (`high/mid/low`),
  `kd` (derruba), `gb` (quica no chão), `wb` (quica na parede), `pull`/`pullTo` (puxa),
  `floaty` (gravidade do alvo), `big` (impacto grande), `stop` (pausa de impacto), `fx`, `sfx`,
  `seal` (selo do exorcista), `bind`/`bindLen` (grilhão do carcereiro: quadros presos e comprimento
  da corrente, padrão 300), `unblock` (não se bloqueia).
- Outros campos: `impulse: [[quadro, vy, vx]]`, `script(M, F, O, f)`, `proj: [[quadro, tipo]]`,
  `cancel`, `cw`, `jc`, `air`, `landEnds`, `landLag`, `onLand`, `hitBounce`, `inv`, `armor`,
  `multi` (vários acertos fora da janela ativa), `special`, `charge`.
- **Regras que o compilador cobra** (`validateMove`): os acertos ficam dentro de `[s, s+a]` (a não
  ser com `multi` ou projétil) e a última chave da animação não passa de `s+a+r`.

### Parâmetros de pose
`hip [x, y]` (quadril), `ln` (inclinação do tronco), `hd` (cabeça), `hF`/`hB` (mãos, relativas ao
ombro), `fF`/`fB` (pés), `rot` (giro do corpo inteiro, mortais), `turn` (giro vertical: 1 = de
costas), `sq` (achatar), `gh` (rastro), `vis` (sumir), `glow`, arma longa: `sa` (ângulo: 0 frente,
−90 cima, 90 baixo, 180 trás), `sg` (da ponta de trás à mão da frente), `sb` (até a mão de trás),
`sbw` (mão de trás no bastão: 1 sim, 0 solta), `spear` (visível), correntes (Carcereiro):
`cl`/`ca` (comprimento e ângulo da corrente do gancho, na mão da frente) e `bl`/`ba` (da bola de
ferro, na mão de trás); comprimento 0 = corrente solta (só física, sem ponta para acertar). Nos
acertos, as pontas se chamam `hook` e `ball`.

### Valores de referência
| tipo | preparo | dano | observação |
|---|---|---|---|
| etapa 1 leve | 4–7 | 30–40 | conecta de pé a 90–110 |
| etapa 1 chute | 6–10 | 46–62 | empurra no chão (`kb: [x, 0]`) ou lança alto de verdade |
| etapa 2 leve | 4–9 | 26–34 | alcança/persegue o oponente |
| etapa 2 chute | 5–9 | 36–46 | idem |
| combo fluido leve | 2–4 | 110–135 no total | `multi`, `cancel: ['X']`, `cw` no fim, último golpe `big: 2`, `stop` 9–10 |
| combo fluido chute | 2–4 | 125–150 no total | idem |
| supremo | — | ≥ 250 no total | cinemática completa |

### Ajudas prontas para roteiros (`src/moves/common.js`)
- `chaseTo(F, O, gap, maxV)`: corre até ficar a `gap` do oponente (persegue o empurrão).
- `leapAfter(F, O, vy, maxVx)`: salta atrás do oponente lançado.
- `crossUp(M, F, O, gap, ev)`: passa para o outro lado e vira (na parede, fica do lado de cá).
- No acerto: `pullTo: distância` deixa o oponente exatamente àquela distância (puxão).
- Arcos por cima do oponente: veja `stormVault`, `njVault` e `windVault` nos `*-combos.js`.

---

## 4. Motor 2.0 (lutadores com `engine: 2`, como o Exorcista)

- **As poses são alvos.** Um corpo físico (`src/v2/body.js`) segue a pose com inércia. A força dos
  músculos muda: 1.35 no preparo, **2.1 do início do ativo até 2 quadros depois** (o golpe bate na
  hora), 1.0 na recuperação (o corpo embala), mole ao apanhar e zero no nocaute (boneco de pano).
  Por isso: capriche na antecipação e no impacto, e deixe a continuação larga.
- **Bastão:** corpo rígido com peso, preso às mãos pelos pontos `sg`/`sb`. Para girar numa mão
  use `sbw: 0` e `sg ≈ 95` (pega no meio) e dê ângulos `sa` explícitos crescentes (−110, −250…).
- **Flexão do bambu:** só durante o golpe e só a de um bo real (no máximo ~5% do comprimento):
  as pontas ficam um pouco para trás no giro e vibram curto no impacto. Fora do golpe ele é reto.
- **Pés:** em parado, andando, correndo e bloqueando os pés ficam plantados e dão passos em arco;
  em golpes, valem os pés da pose.
- **Reposicionamento** (round novo, treino, teleporte acima de 140): o corpo recomeça na pose-alvo.
- **Hitboxes** continuam vindo da pose animada (não do corpo físico): o que acerta é a pose.
- **Correntes** (`weapon: 'chains'`, `src/v2/chains.js`): elos com massa presos às mãos do corpo
  físico. Com `cl`/`bl` 0 elas pendem e balançam; esticadas, a ponta vai até a pose e o meio vem
  atrás, chicoteando. Toda pose do carcereiro passa por `ifPoses` (corrente solta por padrão), senão
  uma corrente esticada numa chave continua esticada nas seguintes. A ponta do gancho pode ficar presa
  fora do corpo (gancho voando, pescoço do oponente num combo): os efeitos põem a função em `view.chains.pinF`.
- **Grilhão:** `bind` no acerto prende o oponente (`boundT`); preso, ele não se afasta além de
  `boundLen` de quem prendeu (e é arrastado se ele recuar). Solta quando o tempo acaba ou quando quem
  prendeu é atingido. O carcereiro usa isso com elos, tensão e ricochete: ver a seção do lutador, no fim.

---

## 4b. Motor 3.0 (lutadores com `engine: 3`): corpo em cadeia, pano e boneco de pano

Tudo do motor 2.0 continua valendo (poses são alvos, bastão com peso, pés plantados, hitboxes da
pose). Os seis lutadores que vieram do 2.0 (Gelo, Tempestade, Lava, Sombra, Ceifador e Gravidade) passaram para o
4.0: §29 a §34; o 3.0 continua valendo para quem ainda o usa. O 3.0 (`src/v3/`) acrescenta:

- **Corpo em cadeia** (`src/v3/body.js`, `ChainBody`): cada osso mira a pose **no referencial do
  osso-pai real** (quadril → tronco → ombro → cotovelo → mão → arma). O movimento corre pelo corpo
  como um chicote: antecipação, chicoteada e continuação acontecem sozinhas. No **impacto** do golpe
  (da 1ª janela ativa até 1 quadro depois da última) a mira volta a ser no mundo (`V3_IMPACT_CHAIN`),
  então a pose bate na hora e onde as hitboxes estão. Em pé e parado/andando as pernas miram no
  mundo (os pés não deslizam).
- **Foice e lança no impacto**: nos quadros ativos em que a arma faz parte da hitbox, sua posição
  acompanha a pose de combate, respeitando o chão e o alcance dos braços. A correção também acontece
  no primeiro quadro de pausa do impacto; a arma permanece congelada nos quadros seguintes. Nos
  preparos, recuperações e chutes a arma continua seguindo a física do corpo.
- **Boneco de pano parcial**: golpe recebido amolece só as juntas num raio de 95 do impacto
  (`jt[j]`, recupera 0.032/quadro); atordoado em pé, braços/cabeça/pernas ganham 32% da gravidade
  (caem e balançam); lançado/nocauteado é pano por inteiro, com **cotovelos e joelhos** que só
  dobram para o lado da pose.
- **Recuo no próprio golpe**: quando o golpe acerta, a arma e o braço do atacante recuam um pouco
  (`view.recoil`, chamado por `present.js`).
- **Inclinação por aceleração** (`stepLean`): arranca inclinado para trás, freia para a frente (só
  no desenho).
- **Tecido** (`src/v3/cloth.js`, `Cloth`): `look.cloth = [{ type: 'cape'|'waist'|'strip', cols, rows,
  w, len, color, edge, line, sheen, tatter (franjas 0..1), flare (abre para baixo), wind, lift, grav,
  back, layer: 'back'|'front', bone: ['kF','fF'] (strip), at }]`. Malha verlet presa ao corpo
  físico, com vento contrário ao deslocamento, esvoaça com a aceleração, não entra no tronco (fica
  atrás) nem no chão. Desenhada por `drawCloth` antes do corpo (`layer: 'back'`) ou depois (`front`).
- **Rastros largos** (`drawSmears`): leque na cor `look.smearRGB` (padrão `glowRGB`) com miolo
  branco, nas armas (`tip`, `swTip`, `puppet`), mãos e pés, só quando a ponta chicoteia de verdade
  (velocidade relativa ao quadril acima de 520 u/s). `look.smear: 0..1` regula a força.
- **Aparelho próprio** (`look.attach(view) → { step(F, T, S, live, shakeX), hit?(e, dmg), recoil?(e) }`):
  pendura qualquer coisa no corpo físico (a marionete, por exemplo); o desenho vai nos ganchos
  `look.drawBack / drawBody / drawFront` como no 2.0.
- **Armas novas no rig**: `odachi` (arma longa pelos parâmetros `sa/sg/sb/sbw/spear` + bainha curta na
  mão de trás por `sw/swa`) e `puppet` (`pl`/`pa`: distância e ângulo do boneco em relação à mão da
  frente; `pl` 0 = pendurado só pela física; nos acertos a junta se chama `puppet`). O bastão aceita
  `rig.staffMass` (peso por ponta) e `rig.weaponCfg` (configuração livre).
- **Ganchos de mecânica própria** (`src/engine`): `cd: N` no golpe (recarga em `F.cd[id]`); `F.lockHandT` (sem golpes de mão nem especiais, chutes continuam); `F.moveK`/`F.moveT` (multiplica caminhada e corrida; quem aplica o próprio passo a cada quadro, como o peso do Monge da Gravidade, a água da Iara e o tambor, só o faz com `moveT <= 2` e sobrescreve o valor, então um lento que vem do oponente e precisa vencer isso usa `moveT >= 3`, como a sucção do Smeu); `histAt(F, n)` (posição de `n` quadros atrás, até 90); no `CHAR_DEFS`: `onTick(M, F, O)`, `onStart(M, F, O, id, mv)`, `canStart(M, F, id, mv)`; `holdProj`/`releaseHold` (projétil preso que acompanha o lutador e volta com outro dono). Na IA: `reflect`/`reflectIf`/`reflectK` e `dodge`/`dodgeIf`/`dodgeK`. No desenho: `G.views[i].disarmUntil` (quadro até o qual a arma some da mão).
- `?motor=3` na URL (ou `--motor 3` no `tools/shot.mjs`) força o 3.0 no elenco inteiro, para comparar.
  Cenários: `motor3` e `capa`.

## 4c. Motor 4.0 "Kairos" (lutadores com `engine: 4`): movimento e cinemática

Tudo do 2.0 e do 3.0 continua valendo: a pose é o alvo, as hitboxes vêm dela, tecido e `look.attach` iguais. O Kairos
tem duas partes.

**Por lutador (`engine: 4`, `src/v4/`).** `?motor=4` na URL (ou `--motor 4` no `tools/shot.mjs`) força no elenco inteiro.
- `PoseMixer` (`mixer.js`), no modelo do `AnimationMixer` do Three.js: na troca de animação o corpo sai com a velocidade
  que tinha e a diferença decai numa mola (inércia), em vez do crossfade que zerava a velocidade. Locomoção por peso:
  parado, andar e correr se misturam pela velocidade real.
- Espaçamento (`k4SpacedFrame`): antecipação segura e solta de uma vez, recuperação sai rápido e assenta devagar. Só fora
  dos quadros ativos: no impacto, o desenho é exatamente a pose das hitboxes. Por isso: não precisa falsificar antecipação
  com muitas chaves, e `s` curto continua curto.
- Camadas aditivas (`AddSpring`): cabeça, tronco e quadril reagem à **região** atingida; pouso dobra os joelhos pelo peso.
- `KairosBody` (`body.js`): golpe longe do centro de massa faz o corpo girar; juntas quicam e arrastam no chão, batem na
  parede; pescoço e pernas com limite de abertura. Baques levantam poeira sozinhos.
- Pontas se alongam até 20% em alta velocidade (só no golpe, só no desenho).
- Física pronta (`phys.js`): `new PhysRope(n, len, { grav, damp, floor })` (`.step(a, b, live)`, `.pts`, `.kick(x, y, vx, vy, raio)`);
  `new OrbitSwarm(n, { radius, flat, speed, hz, zeta })` (`.step(cx, cy, t, live)`, `.items[i].{x, y, a, depth}`, `.kick(x, y, força)`);
  `clothGust(cloth, vx, vy)`. Passe `live` do `look.attach().step(F, T, S, live, shakeX)`: no hitstop tudo congela junto.

**Em toda luta (`src/v4/kairos.js`, objeto `Kairos`).** Apresentação pura: a simulação nunca lê nada daqui. Respostas
automáticas aos eventos (`hit` com `big`, `ko`, `superFlash`, `cineFinal`, quiques, quebra de guarda...) já existem;
chame direto só o que for assinatura do lutador ou do cenário, nos `mvfx`/`cinefx`:
- `Kairos.wave(x, y, { amp, r, life })`: onda de choque que distorce a imagem. `amp` em pixels de 1080p (8 leve, 25 forte,
  45 enorme), `r` em unidades do mundo.
- `Kairos.impactFrame(quadros, { ink: [r, g, b], paper: [r, g, b] })`: quadro em duas cores. Reserve para o que importa (fim de combo
  fluido, final do supremo): 2 a 4 quadros. Respeita a opção QUADROS DE IMPACTO.
- `Kairos.grade('blood' | 'gold' | 'void' | 'ash' | 'super' | 'ko' | { sat, tint: [r, g, b], contrast }, vida, peso)`: cor do momento.
- `Kairos.blur(x, y, força, vida)` zoom radial · `Kairos.chroma(força, vida)` aberração · `Kairos.bloom(força, vida)` brilho
  do que já é claro · `Kairos.light(x, y, [r, g, b], raio, vida, força)` luz local (até 4).
- `Kairos.debris(tipo, x, y, n, { dir, spread, speed, size, life, color, colors, z, vz, grav, floats, onLand })`: peças 3D com física e
  contorno de tinta. Tipos: `shard rock plank tile drop feather ankh`. Forma própria: `Kairos.defineKind('nome', T => geometria)`,
  sendo `T` o Three.js (chame no carregamento do arquivo de efeitos; `T.ExtrudeGeometry` com `T.Shape` serve para silhuetas).
- `Kairos.shot('tap' | 'bump' | 'slam' | 'push' | 'final' | 'ko', { dir })` ou `Kairos.shot({ dur, zoom: [[t, v]...], dutch: [...], panX: [...], panY: [...] })`:
  tomada somada à câmera (`AnimationClip` tocado por `THREE.AnimationMixer` em modo aditivo; `zoom` em fração, `dutch` em graus).
- `Kairos.gust(x, força, raio)` sopro em todo tecido perto · `Kairos.ramp(escala, segundos)` câmera lenta.
- Câmera na mão entra sozinha na cinemática (`setHandheld`).

Custo: o pós só roda enquanto há efeito e reduz a resolução sozinho se o aparelho sofrer. Sem WebGL tudo vira nada, por
isso nunca dependa do Kairos para informar algo ao jogador (marca e barra continuam no `draw`/`hud`).

Lista de golpes (`src/ui/movelist.js`): no menu e na pausa. Escreva `desc: 'frase curta'` nos especiais e no supremo; o resto
é montado dos dados do golpe. Mecânica do lutador: `desc` em `CHAR_DEFS.<id>`.

Captura: `node tools/shot.mjs kairos:<p1>:<p2>:<cenário> out/x.png --cols 4`.

## 4d. Cenários (`src/stages/<id>.js`)

```js
defineStage({
  id: 'x', name: 'Nome', glyph: '字',
  sky: [[r, g, b], [r, g, b]],     // topo e base do gradiente
  ink: [r, g, b],                  // tinta das silhuetas; também colore as pedras do Kairos
  weather: null,                   // 'snow' | 'rain' | 'embers' | null
  wind: 0,
  art(ctx, cam, V, time, st) {},   // fundo: parallaxLayer(ctx, cam, V, p, fn), p de 0 (longe) a 1 (plano da luta)
  wall(ctx, s, x0, time, ink) {},  // parede (s = -1 ou 1; x0 = a face)
  floor(ctx, time, cam, V) {},     // desenho no chão, no plano da luta, antes das marcas
  front(ctx, time, cam, V, env) {},// primeiro plano, por cima da luta, câmera já aplicada
  step(dt, G) {},                  // física do cenário (só apresentação)
  onEvent(e, G) {},                // reage aos eventos: e.type 'hit', 'wallBounce', 'groundBounce', 'cineFinal'...
  reset() {},                      // começo de cada partida
});
```
Música: `SONGS.<id> = {...}` no mesmo arquivo (ver `src/audio/music.js`). Sem isso, toca a do templo. Com `voice(X, t, i, bar, I, dest, music)` na música, ela toca os próprios instrumentos em cada passo no lugar do taiko (exemplos: `necropole`, `beco`, `abismo`).
Opcional: `wallEdge: false` no cenário tira o traço reto da face da parede (quando `wall` desenha a própria face).
Os lutadores são quase pretos: a faixa onde eles ficam precisa de fundo claro ou médio. Cenário escuro só no alto da tela.
Opcional: `skyStops: [[pos, [r, g, b]], ...]` dá mais tons ao céu; `ownSky: true` pula o céu padrão quando `art` já pinta a vista inteira.
Fundo novo deve usar o motor Biombo (§4f): camada estática pintada a cada quadro custa caro na GPU. Cenário novo nasce no Bastidor (§4j).

## 4e. IA: estilos e níveis de 1 a 9

O **estilo** (`AI_STYLES`, agressiva, defensiva, caótica) diz como a CPU luta; o **nível** (`src/ai/ai-levels.js`) diz quão bem. Nomes antigos valem (`facil` = 2, `normal` = 4, `dificil` = 6, `mestre` = 8), inclusive em configuração salva e em `?nivel=`; `aiLevelKey` faz a conversão. `?nivel=7` na URL escolhe o nível.

| nível | nome | o que muda |
|---|---|---|
| 1 | Novato | Reação de cerca de meio segundo, hesita em mais da metade dos quadros, aperta botão à toa. |
| 2 | Aprendiz | O antigo Fácil, com um pouco de hesitação. |
| 3 | Praticante | Bloqueia e pune o erro óbvio. |
| 4 | Lutador | O antigo Normal, sem nenhuma mudança: só probabilidades do estilo. |
| 5 | Veterano | Liga o cérebro: punição pelos quadros reais, foge do que não se bloqueia, hora marcada para projéteis. |
| 6 | Perito | O antigo Difícil com distância, pressão de guarda e pressão em quem levanta. |
| 7 | Campeão | Lê hábitos: golpe repetido é lido com metade do atraso, pulo previsto vira anti-aéreo antecipado. |
| 8 | Mestre | O antigo Mestre, com supremo guardado para fechar a luta. |
| 9 | Lendário | Reação no limite (4 quadros) e cérebro ligado o tempo todo. O aparo tem teto de 50%: sempre sobra brecha. |

**Cérebro** (`src/ai/ai-brain.js`, ligado por `iq > 0`). Só lê o que um jogador vê: estado da luta, tabela de quadros dos golpes e o histórico do oponente. Nunca lê a entrada dele nem o futuro. Tudo é determinístico (usa `aiRand`). `AI.model` guarda pulos, guarda, o que ele faz depois de bloquear (`mash`/`hold`) e ao levantar (`wakeAtk`/`wakeBlock`), golpes favoritos e o ritmo de ataque de perto; o passado perde peso a cada 15 s, e o modelo passa de um round para o outro.

- `aiSmartPunish`: pelo tempo que falta de recuperação (`aiOppLeft`), escolhe a rota de mais dano que cabe e alcança.
- `aiGuardUp`: sob sequência de golpes, sobe a guarda em vez de trocar golpe; a punição sai do bloqueio quando ele está mesmo se recuperando.
- `aiWary`: quando vem sendo aparada, para de abrir à toa e usa o que não se apara.
- `aiPressure`: quebra de guarda, armadilha de quadros, espera por quem aperta botão ao sair do bloqueio, agarrão em quem só bloqueia.
- `aiOki`: chega na ponta do alcance de quem caiu e bate no primeiro quadro vulnerável, ou segura a guarda se ele costuma revidar.
- `aiFootsie`, `aiSmartAntiAir`, `aiSmartProjectile`, `aiSmartSuper`, `aiClock`: distância, queda, chegada do projétil, supremo guardado e relógio.

Lutador novo não precisa de nada aqui: a tabela de quadros sai dos golpes (`aiMoveTable`) e `canStart`, `cd`, selo e `lockHandT` são respeitados. A mecânica própria continua em `aiHook`, que roda antes do cérebro.

Medir: `node tools/ia-escada.mjs 60` (cada nível contra o de baixo), `node tools/ia-escada.mjs 24 --matriz` e `tests/ai-levels.test.mjs` (padrões roteirizados: cutucar e aparar, apertar sem parar, só bloquear, só fugir). Captura: `node tools/shot.mjs niveis`.

---

## 4f. Motor de cenários Biombo (`src/scene/biombo.js`)

Como um biombo pintado em painéis: cada camada estática do fundo é pintada **uma vez** numa folha fora da tela e, por quadro, só é colada com a paralaxe. Medido com a GPU do Mac (Metal, tela de 1960×1225): o fundo do Templo, da Tempestade e da Lava caiu de 17 a 19 ms por quadro para menos de 1 ms. Sem DOM (Node), tudo cai no desenho direto.

```js
// camada estática em paralaxe (p de 0, longe, a 1, plano da luta); box = [x, y, w, h] em unidades da camada
Biombo.layer(ctx, cam, V, p, 'cenario:nome', box, c => { /* pinta uma vez */ }, {
  soft: 0..1,          // desfoque de distância: 1 = metade da resolução
  haze: [r, g, b, a],  // névoa tingindo só o que foi pintado
  alpha, op,           // transparência e modo de mistura na colagem (ex.: versão acesa pulsando)
});
Biombo.frameOf(cam, V, p)                    // { sc, gx, gy }: o mesmo enquadramento, para desenhar coisas vivas na camada
Biombo.sprite(ctx, key, box, escala, paint, x, y, k, o) // folha avulsa (nuvem, fumaça, névoa) no transform atual
Biombo.glow(ctx, x, y, r, [r, g, b], a)      // luz macia (halo radial pronto por cor)
Biombo.wash(ctx, V, key, [[pos, rgb, a], ...], alpha) // véu vertical na vista (folha de 2 px esticada)
Biombo.vignette(ctx, V, a, rgb)              // bordas escurecidas
Biombo.sky(ctx, st, V, flash)                // céu do cenário (chamado pelo drawStageBack)
```

Regras:
- **Uma chave por desenho.** A folha é guardada pela chave; se o desenho muda (estado, evento), é outra chave ou desenho direto. Nada que dependa de `time` entra numa folha: o que se move vai por cima, com `frameOf`, `sprite` e `glow`.
- **Luz que muda sem repintar:** pinte a versão acesa como outra camada e cole com `alpha` (o relâmpago da Tempestade, a lava e as rachaduras da Arena de Lava).
- **Resolução automática:** a folha segue o zoom. Se a tela pede 45% mais detalhe (ou um terço), ela é refeita, uma por quadro, sem travar a luta. Miniaturas (carrossel de cenários) têm folhas próprias (`@mini`). Limites: 8192 px de lado, 5 Mpx por folha e orçamento de 180 MB (72 MB no celular), soltando as folhas usadas há mais tempo.
- **Área pintada é o custo** em máquina sem GPU (o Chromium de testes rasteriza por software e mede ao contrário). Para medir de verdade, use o Chromium com Metal: `chromium.launch({ channel: 'chromium', args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] })`.
- Depuração (F2): a linha `biombo` mostra folhas, memória, pinturas e fila.

Cenários no Biombo: `src/stages/templo.js` (Templo Nevado), `tempestade.js` (Planície da Tempestade), `caldeira.js` (Arena de Lava). Necrópole e Beco já tinham folhas próprias (cerca de 1,5 ms com GPU).

## 4g. Motor 4.5 "Kinesis" (lutadores com `engine: 4.5`): mais movimento sobre o 4.0

Tudo do 4.0 (§4c) continua valendo: a pose é o alvo, as hitboxes vêm dela, e nos quadros ativos o **alvo** é exatamente a
pose do golpe (o esqueleto desenhado, que tem física e inércia, se aproxima dela como descrito em "Garantias", sem coincidir exatamente). O 4.5 é **só apresentação**: acrescenta os princípios de animação que faltavam, regulados por lutador e por
golpe. A simulação não carrega nenhum arquivo dele, e só quem declara `engine: 4.5` usa a vista nova; os outros lutadores
continuam desenhados pela vista de antes (`tests/motor45.test.mjs` prova com impressão digital dupla em `monk`, `tide`,
`destiny`, `storm` e `spark`). Estreia na Cosmos Upgrade: BlackHoly, Pulsara, Nauta, Astra e Peri (§39 a §43).

| princípio | 4.0 | 4.5 acrescenta |
|---|---|---|
| antecipação | curva de tempo igual para todos | contra-pose no preparo, oposta ao golpe (`antic`); o tempo da curva depende de `weight` e `snap` |
| passagem do ponto | recuperação que assenta devagar | a ponta que bateu passa do alvo e volta numa mola (`over`); o tronco assenta depois dos braços |
| arrasto | nenhum | canais amostrados com atraso (`follow`, até 3 quadros): quem puxa é `lead` (`hip`, `chest`, `head`, `hand`, `foot`) |
| arcos | mãos e pés em linha reta | mãos e pés em arco em volta do ombro e do quadril (`arc`) |
| peso | pouso dobra os joelhos | `weight` escala emendas, agachada do pouso, inclinação, antecipação e respiração |
| amassar e esticar | pontas alongam no golpe | corpo inteiro em mola (`squash`) no pouso, decolagem, dash, apanhando, quique e parede; conserva área; teto de 14% |
| transições | meia-vida única | tabela `blend` por par de estados; a cabeça vira antes do corpo; freada; pose de ar por velocidade vertical |
| parado vivo | respiração + `idleFn` | respiração, troca de apoio, gestos soltos (`fidgets`) com semente e postura de alerta quando o oponente ataca perto |
| reações | por região | estalo de 2 quadros, braços que chicoteiam, reação de guarda, amassada no quique, chapada na parede |
| pausa viva | pose segurada imóvel | `hold`: a pose segurada continua andando um pouco na direção em que vinha |

**Arquivos** (em `src/v4/`, fora da simulação pelo filtro do `tests/harness.mjs`): `v45-motion.js` (constantes `M45_*`,
`M45_DEFAULTS`, registro `MOTION45`, `defineMotion`, `m45Profile`, curvas `m45Spaced`, `m45ArcSample`, `m45Overlap`,
`m45AirPose`), `v45-layers.js` (`VecSpring`, `SquashSpring`, `m45Squash`, `IdleLayer`, `ReactLayer`, `AnticLayer`,
`OverLayer`, `m45MoveInfo`) e `v45-view.js` (`class FighterViewV45 extends FighterViewV4`). No `index.html`, logo depois de
`src/v4/kairos.js`.

**Como um lutador opta.** Na simulação, só o número: `CHAR_DEFS.<id> = { engine: 4.5, ... }`. Na apresentação, um arquivo
`src/fighters/draw-<id>-motion.js` com o perfil. A chamada fica **guardada**, porque há testes que carregam os arquivos de
desenho sem o 4.5 (sem ele, o lutador cai no 4.0):

```js
if (typeof defineMotion === 'function') defineMotion('<id>', {
  weight: 1.5, snap: 1.2, antic: 0.7, over: 0.3, follow: 0.8, lead: 'chest', arc: 0.6, squash: 0.5, hold: 0.4,
  blend: { 'idle>walk': 7, 'attack>idle': 10, '*>hitstun': 2, 'air>land': 4 },
  air: { rise: 'xxRise', apex: 'xxApex', fall: 'xxFall', apexV: 260 },
  loco: { sway: 5, bob: 3, brake: 'xxBrake', lean: 1.2 },
  idle: { breath: { amp: 1.2, period: 3.4 }, shift: { amp: 6, period: 7 }, alert: { dist: 240, lean: -4, pose: 'xxAlert' },
    fidgets: [{ anim: 'fid.xxGesto', every: [300, 520] }] },
  react: { pop: 1.2, arms: 0.8, guard: 1, splat: 1 },
  moves: { H: { antic: 1, over: 0.5, lead: 'chest', hold: 0.6 }, L1: { antic: 0.2, snap: 1.6 } },
  hooks: { pre(view, F, tgt) {}, post(view, F, P) {}, skel(view, F, S, live) {}, react(view, e, dmg) {} },
});
```

- Todo campo é opcional. Padrões (`M45_DEFAULTS`): `weight` 1, `snap` 1, `antic` 0,5, `over` 0,25, `follow` 0,5, `lead`
  `'hip'`, `arc` 0,5, `squash` 0,4, `hold` 0,3, `air.apexV` 240, `loco` sem balanço, `idle.breath` { 1, 3,2 },
  `idle.shift` { 4, 7 }, `idle.alert` { 220, −3 }, `react` tudo 1. Os objetos aninhados são mesclados campo a campo;
  `blend` e `hooks` são do lutador. Limites: `weight` 0,4…2, `snap` 0,3…3, `over` 0…0,6, o resto 0…1. Chave desconhecida
  (em qualquer nível) só avisa no console.
- `moves.<golpe>` aceita `weight`, `snap`, `antic`, `over`, `follow`, `lead`, `arc`, `squash`, `hold`.
- `blend`: chave `'<de>><para>'`, com `'*'` valendo qualquer lado; categorias `idle`, `walk`, `run`, `attack`, `cine`,
  `land`, `dash`, `hitstun`, `block`, `air` (fora delas, o nome da animação). Valor: meia-vida em quadros.
- As poses citadas no perfil (`air.*`, `loco.brake`, `idle.alert.pose`) e as animações `fid.*` são poses e `anims` normais
  do `CHAR_DEFS.<id>`. O gesto `fid.*` toca como camada aditiva sobre a guarda: anime a partir de `'ready'`.
- Os `hooks` resolvem o que é próprio do lutador sem mexer no motor (a Nauta troca de corpo no `pre`, a
  Pulsara segura a cabeça na pirueta no `post`).

**Garantias** (testadas em `tests/motor45.test.mjs` e `tests/motor45-regressoes.test.mjs`, este medindo o esqueleto
desenhado no mundo, `view.S`, quadro a quadro):
- **Ativos: alvo exato, corpo com inércia.** O **alvo** é a pose exata: contra-pose, passagem e amassar valem zero, e nos
  ativos o `hooks.post` não mexe em giro nem quadril (o motor desfaz). O **esqueleto desenhado** continua um corpo físico
  com inércia (herdado do 4.0) e não coincide matematicamente com a hitbox. Ele **assenta no quadro do impacto**: anda 60%
  do caminho até a pose (85% se o hitstop começa ali), com os comprimentos de ossos e haste preservados. A régua testada é
  relativa: o **erro da junta ou arma que bate em relação à hitbox** fica no máximo **12 u acima do erro do 4.0** no mesmo
  golpe e situação (não é a distância entre os dois desenhos). Na revisão final, nenhum caso passou disso; o maior
  acréscimo foi de 9 u. Com contato, quase sempre fica bem mais perto que o 4.0 (que congela o último quadro do preparo:
  Astra `H`, 23 u contra 186 u), mas não em todo golpe: Astra `L1` deu 41 u contra 32 u do 4.0, dentro da régua.
- **Pés plantados.** Camadas e arrasto não esticam a perna de apoio além de 93% (o quadril senta até 9 u; o resto do
  recuo volta). Pé plantado não leva arco, pousa na hora e não desliza na pausa viva. No preparo, o quadril desenhado anda
  no máximo 32 u por quadro.
- **Tempo.** A contra-pose solta em max(2,5; 40% do preparo) quadros; a ponta que bate sai do arrasto na metade final do
  preparo.
- Na cinemática só arrasto, arcos e pausa viva. Tudo congela no hitstop: as molas do 4.0 na vista 4.5, o alerta e o estado
  dos ganchos dos perfis (só andam com `view.m45Live`).
- Amassar até 14%, contra-pose até 26 no quadril e 18° no tronco, atraso até 3 quadros, nenhum valor não finito; gestos
  com semente (`m45Seed`); nada alocado por quadro nos pontos quentes; nada global do 4.0 muda.

Os eventos de guarda, quique e parede chegam à vista pelo `src/fx/present.js` com chamadas guardadas
(`onBlock`, `onBounce`, `onSplat`); as vistas antigas não têm esses métodos.

**Comparar.** `?motor=45` na URL (ou `--motor 45` no `tools/shot.mjs`) força o 4.5 no elenco inteiro, com os padrões;
`--motor 4` força o 4.0 e é assim que se vê um lutador novo sem a camada. Captura de comparação (em cima 4.0, embaixo 4.5;
parado, andando, pesado, pulo, apanhando, defendendo): `node tools/shot.mjs motor45:<id>:<oponente> out/x.png --cols 6`.
No cartão da seleção o selo do motor sai `4.5`, em azul (`#6fd3ff`).

## 4h. Palco Vivo: regras de palco na simulação (`src/rules/`, The Ocean Dawn)

O cenário pode mudar a luta. A regra é estado da simulação (`src/rules/<arquivo>.js`), registrada com
`defineStageRule({ id, name, desc, init, post, tick, aiHint })` em `src/engine/sim.js`; o cenário só a **desenha**
(lê `G.M.ruleS` e os eventos `pvv*`) e a regra não sabe do cenário.

- **Ligar.** `createMatch({ ..., rule: '<id>' })`. `M` guarda só `M.ruleId` (texto) e `M.ruleS` (só números), então o
  replay a cobre sem edição. Sem `rule`, nada roda (impressão digital dupla em `tests/palco.test.mjs`).
  No jogo, `stageRuleOf(stage, query, data)` em `src/main.js` dá a regra do cenário (campo `rule` do `defineStage`)
  quando a chave **Regras de palco** (`Settings.data.stageRules`, ligada por padrão; botão no canto da tela de cenário,
  ↑/↓ troca) está ligada. `?regra=0` desliga; `?regra=<id>` força a regra em qualquer cenário.
- **Quando roda.** `post(M, S, x0, x1)` depois do passo dos dois lutadores e antes de `resolvePush`; `tick(M, S)` depois
  do combate. Não roda em hitstop, cinemática nem super flash, nem fora da fase `fight`.
- **O que pode** (lista fechada): frear ou empurrar quem está livre no chão (`idle`, `walk`, `run`, `dash`, `backdash`,
  `brake`, `land`, `block`) ou caído (`down`); dano pequeno e fixo num evento com aviso, com piso de 1 de vida (regra
  nunca nocauteia); trocar o desfecho de um `wallBounce`. **Não pode** mexer em quem está em `attack`, `hitstun`,
  `juggle`, `grabbed`, `cine`, `cineVictim`, nem mudar gravidade, pulo, hitbox ou dano de golpe. Exceção única: a onda
  da Arrebentação acerta como golpe (tira do golpe quem está em `attack` sem armadura).
- **Vigia.** Quem foi agarrado ou é vítima de supremo fica fora de toda regra até voltar ao chão (`S.guard[slot]`).
- **As três** (utilitários `pvv*` no começo de `balanco.js`):
  - **Balanço** (`pvvList`, `conves`): inclinação `sin(2π·t/540)`; solto no chão escorrega `40·a·DT` (caído, 80);
    cada quique na parede da arena racha a amurada daquele lado (3); quebrada, o próximo quique é **Homem ao Mar**
    (60 de dano, volta caindo em `x = lado·300`, recarga de 300 quadros). Eventos `pvvTilt`, `pvvRailCrack`,
    `pvvRailBreak`, `pvvOverboard`, `pvvBack`.
  - **Maré** (`pvvTide`, `recife`): `level` sobe com o relógio (cheia aos 4200 quadros; 0,5 no treino); fundura
    `d(x) = clamp(1,3·level − 0,45·(1 − |x|/1000), 0, 1)` (`STAGE_RULES.pvvTide.depth`); andar e correr até −20%·d,
    dash −15%·d, caído −40%·d; com a Iara vale o maior efeito, nunca a soma. Evento `pvvTideMark` (0,25/0,5/0,75/1).
  - **Arrebentação** (`pvvBreak`, `quebramar`): onda aos 600 quadros e a cada 840, aviso 120 antes (`pvvBreakWarn`);
    a frente corre de −1000 a 1000 a 2600/s; no ar, invulnerável, em combo ou agarrado passa ileso; defendendo,
    empurrão de 15×8 sem dano; senão 22 de dano, `hitstun` 16 e empurrão 30×14 (`pvvBreakHit`).
- **IA.** `aiHint(M, S, F)` → `{ wait, safe }`. Nos níveis 6 a 9 (`src/ai/ai-brain.js`, `aiStageRule`): defende ou pula
  a onda (decide uma vez por onda), sai do lado da amurada quebrada, prefere o banco de areia com a maré acima de 0,5;
  e `aiGrabWary`: não fica parado defendendo perto de agarrador (plano `grappler`: Ipupiara, Punhos de Lava, Smeu).
  Abaixo do nível 6 e sem regra nada disso roda.
- **Ferramentas.** `--regra <id>` em `tools/equilibrio.mjs`, `tools/strings.mjs` e `tools/shot.mjs` (`--regra 0`
  desliga no `shot`). Meça equilíbrio de regra com 6 ou mais partidas por par contra uma base com as mesmas sementes.
- **Testes.** `tests/palco.test.mjs` (28) e `tests/ocean.test.mjs` (integração). Plano completo:
  `docs/plano-ocean-dawn.md` §2.

## 4i. Espelho, Relógio da Alvorada e Molhado (`src/scene/`, The Ocean Dawn)

Camada gráfica comum dos cenários do mar. Só apresentação: nenhum dos três arquivos entra na simulação.

- **Espelho** (`Espelho.make({ x0, x1, cells ≤ 96, y, tension, damp, level, deep ≤ 32, depthAt, film, onSplash })`):
  lâmina d'água de molas no plano da luta. `step(dt, G)` congela no hitstop e acompanha os pés (passo com copinho
  d'água, onda de proa na canela, esteira em V, borrifo); `onEvent(e, G)` dá os respingos de pouso, queda, KO, dash e freada; `splash(x, força, { slot, wide, dir })`
  para o resto. `drawBack` (no `floor`): reflexo pela silhueta do esqueleto, corpo d'água, cáusticas e raios em folhas
  do Biombo deslizando, brilho, trilha do sol. `drawFront` (no `front`, passando `env.alpha`): água sobre as canelas,
  linha d'água, anéis, esteira, espuma, coroa baixa e gotas — nunca acima de `Espelho.KNEE` (40). Reflexo e canelas
  seguem o esqueleto interpolado do render. Em cima do Espelho a água da Iara é desenhada no estilo do mar (`tide:
  false` desliga). O cenário escreve `level`, `k`, `light`, `sunX`/`glint` a cada quadro. Tetos: 96 células, 80
  gotas, 64 espumas, 16 anéis, 6 coroas. Custo medido com Metal: 0,3 ms por quadro (pior quadro 1,2 ms).
- **Relógio da Alvorada**: `Alvorada.k(G)` = 0,34·(round − 1) + 0,33·(1 − timer/ROUND_TIME), ≥ 0,66 no round
  decisivo, 0,5 no treino e fora da luta; `Alvorada.smooth(G)` para desenhar sem salto; `blend` cola as folhas noite,
  aurora e dia; `tint`, `light`, `shade`, `sun`; desenho pronto em `sky`, `horizon`, `drawSun`, `drawMoon`;
  `Alvorada.fixed` força o momento nas capturas. Cor que vira folha do Biombo sai de k em 16 degraus.
- **Molhado**: `Molhado.wet(slot, quanto)` (o Espelho chama sozinho em respingo forte com `slot`), `step`, `draw`,
  `reset`. Pano encharcado pesa e pinga das pontas; sem pano pinga do corpo; brilho de molhado; seca em 6 s. Vale
  para o elenco inteiro sem editar lutador.
- Capturas e custo: `tools/scenarios-espelho.mjs` (`espelho`, `espelhoRelogio`, `espelhoMolhado`, `espelhoFilme`,
  `espelhoMare`; rodado direto mede com Chromium + Metal). Testes: `tests/espelho.test.mjs`.

## 4j. Motor de cenários 2.0 "Bastidor" (`src/engine/bastidor.js`, `src/scene/bastidor-view.js`, `src/audio/stage-audio.js`)

Cenário novo vira ficha de dados; cenário antigo ganha blocos novos sem reescrever a arte. Duas metades, como as regras de palco:
a que muda a luta fica na simulação (os testes carregam a simulação sem os arquivos de cenário), o resto é vista.

**Simulação** — `src/palco/<id>.js` (carrega depois de `src/engine/sim.js`, que define `ARENA`, e das regras de palco):
```js
definePalco({ id: 'mercado',
  propsMode: 'replace',          // padrão em cenário novo; 'append' (padrão em cenário antigo) soma ao STAGE_PROPS de antes
  props: [{ kind, name, w, h, metal, mat: 'metal|stone|wood|ceramic|crystal', mass, dmg, hp, use: 'throw|swing|shield|trap' }],
  zones: [{ kind: 'hazard|ledge|water|fixture', x0, x1, ...números/textos }],
});
palcoOf(id); palZonesAt(id, x, kind)   // leitura para regras, itens e elementos fixos
```
O catálogo precisa de ao menos um prop metálico (Magnus). `use` decide o item na mão (§4k); armadilha leva `trap: 'boom' | 'fire'` (padrão `boom`). As zonas viram elementos fixos (abaixo) pelo `type` ou pelo `name`.

**Vista** — `src/stages/<id>.js`:
```js
defineStage2({ id, name, glyph, sky, ink,               // obrigatórios
  layers: [{ p: 0..1, key, box: [x, y, w, h], paint(ctx) | img: 'assets/...png', soft, haze, alpha, op, res, live }],
  // alpha: número ou fn(time, st); live(ctx, f, time, st, cam, V): o que se move NESSA profundidade (engrenagem atrás da coluna)
  art(ctx, cam, V, time, st) {},                         // o que se move, por cima das camadas
  walls: { mat: 'plain' | material da WALL_LIB, edge: false, ...opções do material } | { art: fn },
  audio: { music, intense, musicGain, ambience: [{ src, gain }], events: [{ src: [...], every: [mín, máx], gain }] },
  weather, wind, floor, front, step, onEvent, reset, rule, skyStops, ownSky,   // iguais ao defineStage (§4d)
});
extendStage('temple', { walls: {...}, audio: {...} });   // cenário antigo: só walls e audio
defineWallMat('pedra', (ctx, s, x0, time, ink, o) => {}); // material novo para a biblioteca de paredes
```
- Camadas vão de longe para perto (ordenadas por `p`) e cada uma é uma folha do Biombo com chave `<id>:<key>` (regras do §4f).
  Camada `img` só é pintada depois que a imagem chega (senão a folha ficaria vazia).
- Ficha errada falha no carregamento com mensagem `Bastidor: cenário "<id>": ...` (campo desconhecido, `props` na vista, camada sem `paint` nem `img`, material inexistente).

**Áudio gravado** (`StageAudio`): Web Audio com buffers decodificados, loop exato no fim gravado (`meta.frames`) e volume em rampa.
O arquivo é Ogg Opus em base64 dentro de um script (`<nome>.ogg.js` → `StageAudioData.add`), carregado por `<script>` sob demanda,
porque por `file://` o Web Audio não lê arquivo. Ficam decodificados só o cenário atual e o anterior. A `Music`
chama `StageAudio.start/stop/duck/update`, então nenhuma tela muda. Opção **Estilo da música**: Gravada (`auto`: tema gravado
onde houver, senão o sintetizado), Sintetizada (`synth`), Phonk. A ambiência toca em todos os estilos e segue o volume dos
efeitos; o tema segue o da música; tema tenso entra em cruzamento de 1,6 s com a vida baixa (`Music.intensity` 2).
Arquivo que não carrega vira aviso único e a música volta para a síntese. Formato: Opus (medido no Safari 27 e no Chromium: comprimento exato; o AAC sobra 752 amostras e o loop pula), em
`assets/audio/<id>/`; a ficha cita `tema.ogg` e o jogo carrega `tema.ogg.js`. Gerado por `tools/audio/` (ver `tools/audio/LEIA.md`).

Testes: `tests/bastidor.test.mjs` (impressão digital igual com e sem o Bastidor, catálogo novo e `append`, zonas, fichas erradas,
camadas, paredes, `extendStage`, fades, tema tenso, sons esparsos, arquivo quebrado e a `Music`).

**Elementos fixos** (simulação em `src/engine/fixos.js`, prefixo `fix`; desenho e efeitos em `src/fx/fixos.js`; sons em
`src/audio/sfx-fixos.js`). Vêm das zonas `fixture` do `definePalco`, com `type` e `look`:
- `lustre` (looks `sino`, `candelabro`, `lustre-cristal`, `braseiro`): pendurado a `h` do chão sobre `x0..x1`; cada quique na parede
  `side` o balança (`fixShake`); no `need`-ésimo (padrão 2) cai (`fixDrop`) e acerta quem está embaixo no chão (40, lança). Volta
  a ficar pendurado depois de 25 s.
- `barril` (`barril-polvora`, `barril-oleo`, `botijao`): no centro de `x0..x1`; golpe ativo, item arremessado ou projétil acende o
  pavio (`fixFuse`, 0,7 s) e ele explode (`fixBoom`): raio 190, dano 34, lança para longe. Volta depois de 20 s.
- `geiser` (`geiser-lava`, `geiser-agua`, `jato-plasma`, `fenda`, `jato-gas`): primeira erupção em `first`, depois a cada `every`
  quadros, com aviso 1,6 s antes (`fixWarn`); quem está no chão em cima é lançado uma vez por erupção (16).
- Regras comuns (as das regras de palco): dano fixo com piso de 1 de vida, nunca mexe em quem está em combo, agarrado, em
  cinemática ou invulnerável; quem defende só é empurrado. Só rodam com `opts.fixtures` (o jogo liga com a chave **Regras de
  palco**; `?fixos=0|1` força). Sem a opção a luta é idêntica à de antes. Estado em `M.fixS` (só números e textos, para o replay).
- IA de nível 6+ (`aiFixtureDodge`): perto da hora, decide uma vez por perigo pela inteligência e sai da área.
- Cenários antigos com elemento fixo (`src/palco/fixos-antigos.js`): sino no Templo, candelabro no Santuário, lustre de cristal na
  Cobertura Lux, braseiro na Necrópole; barril de pólvora no Convés, de óleo no Quebra-Mar, botijão no Beco; gêiser de lava na
  Arena de Lava, de água no Recife, jato de plasma no Disco de Acreção, fenda no Abismo, jato de gás no Mar da Serenidade.
- Cenários novos do Bastidor declaram a zona pelo `name` e `FIX_BY_NAME` traduz (`type` explícito sempre vence):
  - `brasa` (`fogareiro`, Mercado): quem cai derrubado em cima queima (6), com espera de 5 s (`fixBurn`).
  - `liso` (`oleo`, `poca`, `telhasSoltas`): golpe ou defesa em quem está no chão da zona empurra `1 + slip` vezes mais
    longe (`slip`, ou `slide`/100; teto 0,9) (`fixSlip`).
  - `varal` (Mercado): quem é lançado acima de `reach` bate nas lanternas (4) (`fixLantern`).
  - `gongo` (Telhados): corpo arremessado passando ou golpe forte perto toca; quem está no raio é empurrado para longe,
    sem dano; espera de 4 s (`fixGong`).
  - `geiser` com `period` (`vapor`, Fundição): segue o relógio da partida (`M.frame`), o mesmo da vista: aviso em
    `[0, warn)` depois de `offset`, sopro em `[warn, warn + on)`; dano `dmg`, sobe com `lift`.
  - `cadinho` (Fundição): `hits` golpes, itens arremessados ou corpos lançados no cadinho pendurado o tombam (`fixRattle`,
    `fixSpill`); a poça queima e faz pular quem pisa (6 a cada 0,75 s) por 3 s; uma vez por round (`fixScald`, `fixCool`).
  - `fonte` (`barraca`, `mastro`, `colmo`): golpe ou item arremessado nela solta o prop `spawn`/`drop` no chão, um de
    cada vez, com espera de 10 s; pode passar em um do limite de props (`fixRelease`).
  - O desenho desses fica com o próprio cenário (cada `onEvent` trata os `fix*`); `src/fx/fixos.js` só põe partícula, tremor e som.
- Fichas `src/palco/*.js` carregam depois de `src/engine/sim.js` (que define `ARENA`) e das regras de palco.

**Cenários novos** (fichas de design em `docs/cenarios-update/fichas/`; simulação em `src/palco/<id>.js`, vista em
`src/stages/<id>*.js`): **Mercado Noturno** (`mercado`, 市: lanternas no varal, fogareiro, óleo, barraca; parede de tijolo
cinza), **Telhados da Cidade Proibida** (`telhados`, 瓦: gongo, telhas soltas, mastro; crepúsculo que anda com o round;
parede de telha), **Bambuzal sob Chuva** (`bambuzal`, 竹: poças, colmos que se cortam; parede de bambu) e **Fundição a
Vapor** (`fundicao`, 鑄: grades de vapor em ciclo, cadinho pendurado; parede de metal enferrujado). Testes:
`tests/{mercado,telhados,bambuzal,fundicao}.test.mjs`; capturas `node tools/shot.mjs fixosNovos:<id> out/x.png --cols 4`.

**Elementos fixos novos, fase 1** (simulação em `src/engine/fixos-novos.js`, prefixo `fxn`; zonas em `src/palco/fixos-novos.js`
por `fxnZonas(id, zonas)`, registro à parte do `definePalco`; vista 2D em `src/fx/fixos-novos.js`; 3D em `src/fx/relevo-fixos.js`
com os modelos de `tools/relevo/pecas/fixos.py`; sons em `src/audio/sfx-fixos-novos.js`). Mesmas regras dos antigos: aviso antes
de todo perigo, dano pequeno com piso de 1 de vida, ninguém em `FIX_SKIP` é tocado, os dois lados iguais, só com as **Regras de
palco**, estado em `M.fixS`.

| Tipo | Cenário | Como funciona |
|---|---|---|
| `raio` (para-raios) | Tempestade | A cada 12 s (primeiro aos 10 s), 100 quadros de aviso (anel no chão, ponta acesa) e o raio: 10 de dano e lançamento em 150 de raio; quem segura item de metal é puxado de 480. |
| `vento` (biruta) | Tempestade | Rajada de 2,5 s a cada 10 s (primeira aos 7 s), alternando o lado: empurra lutador solto (chão 150, ar 270 por s), projétil e item. |
| `canhao` | Convés | Golpe forte, item ou projétil acende o pavio (40 quadros); a bala corre na horizontal e acerta os dois lados (16, lançamento); acende barris no caminho; recarga 15 s. |
| `portal` | Abismo, Acreção | Entrar correndo (330 por s ou mais) sai na outra boca, mesmo sentido; projéteis e itens passam uma vez. |
| `espelho` (espelho/cristal) | Lux, Santuário, Abismo | Rebate projétil comum (troca o dono) e item arremessado; racha em 3, se refaz em 25 s. |
| `areia` | Necrópole | Parado afunda (até 90 quadros), anda a 60 % e pula baixo; pular sai. |
| `gravidade` | Lunar, Acreção | Metade da gravidade para quem está no ar por vontade própria (e itens); malabarismo não muda (FIX_SKIP). |
| `gelo` | Templo | A velocidade persegue a do passo com aderência 0,07: anda e freia escorregando. |
| `esteira` | Fundição | Leva quem está no chão a 120 por s; golpear o motor inverte. |
| `alavanca` | Fundição, Lux, Quebra-Mar | Golpe liga/desliga o alvo: vapor da grade (`dis`), lustre (cai) ou comporta (abre). |
| `comporta` | Quebra-Mar | Aberta pela alavanca: 54 quadros de bolhas, jato de 36 quadros (10, lançamento alto). |

IA de nível 6 a 9: sai da faixa do raio e da comporta, pula a bala do canhão, sai da areia, e usa o canhão e a alavanca quando o rival
está na mira (`aiFixtureUse`). Testes: `tests/fixos-novos.test.mjs` (simulação, IA, determinismo) e `tests/relevo-fixos.test.mjs`
(3D seguindo uma luta, orçamento); capturas `node tools/shot.mjs fase1:<id> out/fase1/<id>.png --cols 3`.

**Obstáculos sólidos e paredes que mudam a luta, fase 3** (simulação em `src/engine/obstaculos.js`, prefixo `obs`; zonas e
paredes em `src/palco/obstaculos.js` por `obsZonas(id, zonas)` e `obsParedes(id, {left, right})`; ganchos em `stepMatch`:
`obsStep` logo depois do `solidPush` e `obsSettle` no fim do quadro, `obsInit` no início do round; vista 2D em
`src/fx/obstaculos.js`; 3D em `src/fx/relevo-obstaculos.js` com os modelos de `tools/relevo/pecas/obstaculos.py`; sons em
`src/audio/sfx-obstaculos.js`). Só com as **Regras de palco**, estado em `M.obsS` (números e textos), dano com piso de 1 de
vida, os dois lados iguais. O corpo sólido empurra todo mundo menos quem está agarrado ou em cinemática (`grabbed`, `cine`,
`cineVictim`), e o efeito de parede não pega quem saiu de agarrão ou supremo até pousar. Ninguém termina o quadro dentro
de um sólido (o lado vem da posição do quadro anterior; perto da parede, o empurrão vira para o outro lado), e a peça
quebrada só se refaz com o lugar livre.

| Peça | Cenário (x) | Como funciona |
|---|---|---|
| Barricada (70 × 130) | Beco (400), Mercado (−400), Quebra-Mar (−690) | Segura quem anda e o empurrão; pulo passa por cima. Projétil comum e item arremessado batem nela. Golpe ativo (uma vez por golpe), projétil, item ou corpo quicando contam: quebra no 3º e solta o item do cenário (caixote, boia). Remonta em 15 s. |
| Coluna (56 × 400) | Necrópole (−380, obelisco), Santuário (370), Templo (400) | Fica um passo atrás da faixa: quem anda passa na frente, quem está no ar bate. Segura todo projétil. Quique como na parede (vale o `wb`), e no ar dá para agarrar e pular dela dos dois lados. Racha no 2º quique e tomba no 4º para o lado do corpo: 36 quadros de queda com faixa de aviso, depois 10 de dano e lançamento para quem está solto no chão nos 340 da queda (defendendo, só é empurrado). Reerguida em 20 s. |
| Muro baixo | Templo (−640, mureta), Recife (−440, rocha) | Segura quem anda e o projétil abaixo do topo (70 e 64); quem pula e o projétil alto passam. |
| Parede elástica | Bambuzal (as duas) | Quique sai com vx × 1,55 e vy × 1,3; o pulo na parede com vx × 1,2 e vy × 1,12. |
| Parede que rasga | Mercado (direita), Telhados (esquerda) | Biombo de papel: rasga no 2º quique (estado 1) e no 4º (estado 2); rasgada não devolve, o corpo para e cai junto dela. |
| Parede perigosa | Lava (as duas, brasa), Beco e Tempestade (direita, cerca elétrica) | Quique tira 5; agarrado nela por 24 quadros queima 3 e solta (espera 60). |
| Ring out | Quebra-Mar (esquerda, mar), Telhados (direita, beiral) | O parapeito/beiral aguenta 2 quiques (racha, e a parede do cenário racha junto); vencido, o próximo joga para fora: 40 de dano, volta caindo no cais (x = ±300) ou subindo pela beirada, invulnerável até pousar e mais 20 quadros; recarga 5 s. No Quebra-Mar com a Arrebentação, com a onda recuando ou passando, o mar leva mesmo com o parapeito inteiro. |

IA de nível 6 a 9 (`obsAiStep`, chamada em `src/ai/ai.js` só com `M.obsS`): sai de baixo da coluna tombando, passa para trás da
coluna quando vem projétil, pula a barricada ou chega junto e quebra com o pesado, e sai da parede perigosa e do beiral
rachado (por cima do rival se ele fecha o caminho). Testes: `tests/obstaculos.test.mjs` (zonas, luta igual sem a chave e sem
os arquivos, cada peça e parede, piso de vida, combo intocado, slots espelhados, determinismo, IA); capturas
`node tools/shot.mjs fase3:<id> out/fase3/<id>.png --cols 3`. Fosso e água funda (§2.7) ficaram para depois.

**Cordas, tirolesa e pêndulos, fase 2** (simulação em `src/engine/cordas.js`, prefixo `crd`; zonas em `src/palco/cordas.js`
por `crdZonas(id, zonas)`; entra embrulhando `fixturesInit` e `fixturesStep`, então roda no fim do quadro, depois dos elementos
fixos; vista 2D em `src/fx/cordas.js`; 3D em `src/fx/relevo-cordas.js` com os modelos de `tools/relevo/pecas/cordas.py`; sons
em `src/audio/sfx-cordas.js`; IA em `src/ai/ai-cordas.js`). Só com as **Regras de palco**, estado em `M.crdS` (números e
textos), dano com piso de 1 de vida, nada mexe em quem está em combo, agarrado ou em cinemática, os dois lados iguais.
A corda e o peso são pêndulos só de números (g = 2000; a corda segurada usa o comprimento até a mão, a solta 2/3 dele).

| Comando | Teclado / controle | Toque |
|---|---|---|
| Agarrar a corda ou o cabo | No ar (pulo ou dash no ar), segurar ↑ (ou pulo) com as mãos encostando nela (raio 36, a 70 ou mais da âncora) | Segurar PULAR no ar perto dela |
| Balançar | ← / → (a força vale na direção do arco) | Direcional |
| Escorregar | ↓ (180 por segundo; na ponta solta) | Direcional para baixo |
| Saltar | ↑ ou pulo depois de 6 quadros pendurado: sai com a velocidade do balanço, mais 62% do pulo do lutador e um empurrão para o lado apertado | PULAR |
| Golpe | Qualquer golpe aéreo: solta e já sai golpeando (não há golpe novo de corda) | Botões de golpe |

| Peça | Cenário (x) | Como funciona |
|---|---|---|
| Corda pendurada | Convés (−560, cordame do moitão), Bambuzal (420, cipó), Fundição (40, corrente do guindaste) | Âncora no alto (y −720/−740), 460 a 480 de comprimento. Pendurado, o lutador segue a pega (pés 204 × escala abaixo da mão); a parede segura o balanço. Levar golpe, ser agarrado ou entrar em cinemática solta (a corda leva o tranco do golpe). Pendurado 300 quadros (5 s), a mão cansa e solta. Sem reagarrar por 24 quadros. Ângulo até 66°, velocidade de saída até 1150. |
| Corda que rompe | Abismo (180, presa numa rocha flutuante) | Igual à corda, mas arrebenta 150 quadros (2,5 s) depois de agarrada ou com um golpe forte nela, e quem está pendurado cai junto. Volta em 600 quadros (10 s). |
| Tirolesa | Mercado (varal do sobrado em −940, altura 560, até a estaca em 280), Telhados (cabo do beiral em 940 até −280) | O guidão corre 40 abaixo do cabo. Entra a 220 (ou com o embalo do pulo), acelera com 2000 × inclinação menos 80 de atrito, até 950. No batente (altura 220) ou com os pés no chão, solta com o embalo e um pulinho de 300. ↓ larga, o pulo salta (50% do pulo), o golpe sai como golpe aéreo e o que ele acertar nos 26 quadros seguintes vai com o **dobro do empurrão** (até 1800). |
| Peso no pêndulo | Convés (330, âncora, raio 54), Fundição (−600, gancho da ponte rolante), Templo (−560, sino do pórtico) | Parado, o peso fica na altura do peito (ao alcance do golpe em pé, por baixo de quem pula). Golpe no peso dá 460 (fraco) ou 880 (forte: golpe grande, de parada 7 ou mais, ou de 14 de dano ou mais), item arremessado 670, projétil 590, no sentido de quem bateu (espera de 18 quadros entre batidas). Passando a 400 ou mais, acerta quem estiver no arco (os dois lados, quem bateu também): 8 de dano × velocidade/700 (até 12), lançamento 460 × o mesmo fator para o lado do balanço, 26 de atordoamento; o peso perde 45% da velocidade. Defendendo, só 2 de arranhão e 70 de empurrão. Espera de 40 quadros por lutador. |

IA: pendurada, qualquer nível solta a mão do ↑ que a levou e salta depois de um tempo; nos níveis 6 a 9 escolhe entre atacar
por cima (embala para o rival e solta com golpe, ↓ + chute quando ele está embaixo) e fugir (embala para longe e salta), e na
tirolesa chuta quem está no caminho. No chão, nos níveis 6 a 9: roda o peso adiante (sem golpes) e, se ele vai chegar nela,
pula na hora certa (chegando entre 15 e 24 quadros) e fica sem dash nem golpe no ar até ele passar, espera parada (sem começar
golpe longo) ou defende; golpeia o peso parado entre ela e o rival com o rival no arco e recua; agarra a corda com o rival
perto (fugir ou cair por cima) e pega a tirolesa com o rival lá embaixo. Testes: `tests/cordas.test.mjs` (zonas, luta igual
sem a chave e sem os arquivos, agarrar dos dois lados, balanço, salto com impulso, ↓, golpe solta, golpe aéreo saindo, cansaço,
corda que rompe, tirolesa e chute dobrado, peso acertando os dois lados, piso de vida, combo intocado, defesa, IA); capturas
`node tools/shot.mjs fase2:<id> out/fase2/<id>.png --cols 3` (`tools/scenarios-fase2.mjs`).


**Editor de cenário** (`?editor=cenario[&stage=<id>]`, `src/ui/editor-cenario.js`): abre uma luta de treino parada com um painel
(Esc esconde). Ajusta ao vivo `p` e `alpha` das camadas do Bastidor, troca o material da parede, cria e arrasta zonas no chão
(borda ou corpo; cópia local, a luta não muda), mostra o catálogo de props com miniatura, mistura o áudio gravado (ganhos, tocar
um evento, forçar o tema tenso) e exporta o trecho da ficha para colar em `src/stages/<id>.js` e `src/palco/<id>.js`.

Testes: `tests/fixos.test.mjs` (zonas dos 12 cenários antigos e dos 4 novos, luta igual sem a opção e sem os arquivos, cada
tipo, piso de vida, combo intocado, dica e esquiva da IA, vapor no relógio da vista, determinismo e cópia do estado).

### Paredes vivas

**O que é.** As paredes do fim da arena deixaram de ser um retângulo pintado. Cada uma é um **material** da biblioteca
(`WALL_LIB`, registrado com `defineWallMat`) com profundidade: face, face de dentro recuando para o fundo (espessura
`T`, projeção oblíqua como a do chão), sombra no chão, luz de recorte, textura e traço de nanquim. A paleta sai da tinta
e do céu do cenário (`tone` misturado à tinta por `blend`) ou da opção `color`. Tudo é pintado **uma vez** em folhas do
Biombo; o quadro só copia folhas.

**Arquivos.**
- `src/scene/paredes.js`: o motor (`Paredes`, `defineParede`, ajudantes `par*`: rachadura, buraco com cratera, entulho,
  lascas, sombra, aguada).
- `src/scene/paredes-mats.js`: `stone` (blocos aparelhados, `snow`), `rock` (rocha bruta em estratos, `wet`, `glow`
  com veios acesos), `brick` (`bw`, `bh`), `tile` (telhas vidradas em escama penduradas).
- `src/scene/paredes-mats2.js`: `wood` (tábuas em pé, vigas, poste, rodapé de pedra; `lacquer`, `plinth`,
  `planks: 'h'` para tábuas deitadas), `bamboo`, `metal` (chapas rebitadas, `rust`), `glass` (caixilho, `frame`),
  `paper` (shōji; `frame`, `seal`, `leaves`).
- `src/stages/palco-paredes.js`: os 13 cenários antigos (`PAREDES_PALCO` + `extendStage`).
- `plain` continua existindo (a de antes).

**Três estados.** `inteira (0) → rachada (1) → muito rachada (2)`. O dano acumula por lado; passa de estado em
`PAR_LIMIT = [1, 2.4]`. Cada estado é uma folha própria do Biombo (`parede:<cenário>:<material>:<opções>:<e|d>:base`,
`:alto`, `:d1`, `:d2`, `:glow`), **sem `time` dentro**: a chave é o que muda. A folha do estado seguinte é pré-pintada
invisível (`alpha 0`) para a troca não custar no quadro do baque; ao chegar em 2 a folha `:d1` sai da memória.
As marcas de golpe (estrela, rasgo, mossa, teia, lasca; até 14 por parede, as mais velhas saem) e o estado ficam até o
fim do round; `roundStart` e `reset` do cenário zeram.

**De onde vem o dano (eventos da simulação, lidos na apresentação).** O Bastidor encadeia `Paredes.onEvent/step/reset`
depois dos ganchos do próprio cenário (`basLive`; estender de novo troca, não empilha).

| evento | efeito |
|---|---|
| `wallBounce` (lutador; projétil com `ptype` é ignorado) | força da velocidade de volta (`vin = |vx|/0.42`, k = vin/1300 em 0.5..1.5): dano `0.5 + 0.5k`, marca, lascas e som. Um baque forte já racha |
| `hit` com o alvo colado na parede | golpe pesado (`big ≥ 1` ou `dmg ≥ 10`): `0.06 + 0.1·big + 0.004·dmg`; KO: 1.1 + tremor, brilho e pó |
| `cineHit` / `cineFinal` colados na parede | 0.18 / 1.1 + reação |
| `superFlash`, `roundKO` | tremor da parede, brilho aditivo na borda e pó caindo do alto (as duas paredes) |
| `koLand` colado na parede | poeira no pé |

**Partículas por material.** `burst(x, y, dir, k, K, side)` de cada material, com `Particles` (DUST, DEBRIS, SPARK, GLOW,
SHARD, STREAK, EMBER) e, quando faz sentido, `Kairos.debris` (rock, plank, shard). Pedra e rocha soltam lasca e pó;
madeira e bambu, farpa; metal, faísca e brilho; vidro, caco; papel, flocos; telha, caco vidrado; lava, brasa.
Som do estado novo (`sound`) e do baque (`hitSound`), todos já existentes em `sfx-props.js`.

**Modo keep (parede própria mantida).** `extendStage(id, { walls: { mat, keep: true, ... } })` mantém a arte do
cenário e põe por cima só o dano (recortado à face, sem pintar ar), as marcas, o tremor (a arte própria treme junto) e o
brilho. O traço padrão da face continua o do cenário.

**Ficha de material** (`defineParede(nome, ficha)`; obrigatórios `tone`, `paint`, `damage`, `mark`):
`tone` [r,g,b], `blend` (quanto da tinta do cenário entra), `T` (espessura, padrão 30), `opts` (opções próprias
aceitas), `palette(P, st, o)`, `layout(K)` (sorteio com `K.rr(tag)`), `paint(c, K)`, `damage(c, K, n)`,
`mark(rr, u, y, k, K)`, `burst(x, y, dir, k, K, side)`, `glow(c, K)` (folha acesa que pulsa, só com `o.glow`), `sound`, `hitSound`.
Opções comuns a todos: `mat, keep, edge, crack (false = não racha), debris, particles, dust, sides (1 ou -1: só um
lado vivo), color, rim, blend, res`. Opção desconhecida gera `console.warn`; material inexistente gera erro.

**Os 13 cenários.**

| cenário | parede | por quê |
|---|---|---|
| temple | `stone` + neve | parede padrão trocada por blocos aparelhados com neve nas juntas |
| storm | `rock` molhada | rocha bruta com escorridos |
| lava | `rock` escura com veios acesos (`glow`) | os veios pulsam na folha `:glow`; brasa no baque |
| beco | `brick` keep (44×20, casando com os tijolos do beco) | o beco já solta tijolo e entulho: sem partículas próprias |
| lunar | `rock` keep cinza | regolito; sem partículas (o cenário tem as dele) |
| recife | `wood` keep, `planks: 'h'` | casco de tábuas deitadas |
| quebramar | `stone` keep, `sides: 1` | só o farol racha; à esquerda são tetrápodes |
| santuario | `wood` keep laca escura | |
| lux | `stone` keep mármore negro | |
| necropole | `stone` keep, `crack: false` | já tem rachaduras acesas próprias que crescem com o baque: aqui só tremor, brilho e pó |
| acrecao | `metal` keep, `crack: false` | idem |
| conves | **fora** | a "parede" é cordame e amurada, que racham pela regra Balanço (simulação, `pvvList`); rachadura só de vista brigaria com a da regra |
| abismo | **fora** | o pilar é feito de blocos soltos que a física de apresentação empurra e gira (`abismoPillarHit`); uma folha parada descolaria dos blocos |

**Custo** (Chromium com Metal, M1 Pro, 1920×1080, `node tools/paredes-perf.mjs`): `drawWalls` 0,10–0,12 ms por
quadro em média com paredes novas (p95 0,2 ms; antes 0,04–0,06 ms), 0,08–0,10 ms nas de keep. Picos: a primeira
pintura das folhas (3–7 ms, uma vez por round/cenário) e a pré-pintura da folha seguinte no baque que muda de estado
(~1,3 ms, uma vez). Memória: ~15 MB por cenário em luta (a escala pedida ao Biombo tem teto de 2,4 px por unidade; a
metade de cima da parede, que some em aguada, vai em meia resolução).

**Como ver.**
- `node --test tests/paredes.test.mjs` (impressão digital igual com e sem; estados sobem e zeram; materiais; 13 cenários).
- `node tools/shot.mjs paredesMat out/paredes/materiais.png --cols 6 --scale 0.35` (9 materiais × 3 estados).
- `node tools/shot.mjs "paredesTour:0:<ids>:1" out/paredes/antes-depois.png --cols 6 --scale 0.3`.
- `node tools/shot.mjs "paredesZoom:<ids>:1,2:1.3:1" out/paredes/palcos-dano.png --cols 6 --scale 0.3`.
- `node tools/shot.mjs paredesLuta:temple out/paredes/luta-templo.png --cols 4 --scale 0.45` (quiques de verdade + supremo).
- Prévia de um material num cenário qualquer: `Paredes.preview('temple', 'glass')`; `Paredes.preview(null)` volta.

## 4k. Itens do cenário (`src/engine/itens.js`, desenho em `src/fx/props.js`)

Qualquer lutador pega um prop caído perto do pé e o usa conforme o `use` do catálogo (`STAGE_PROPS` em `src/engine/props.js`,
ou `props` de uma ficha `definePalco`). Fica todo na simulação, com o prefixo `itm`. O estado mora em `M.itm` e nos campos
`itm*` de cada prop, só números e textos, então o replay (structuredClone) copia tudo.

### Comando

| Ação | Teclado, 1 jogador | Teclado, versus (A / B) | Controle | Toque |
|---|---|---|---|---|
| Pegar o prop do pé / soltar o item | ↓ + Defesa (S ou ↓, com R, U ou Espaço) | S + R / ↓ + U | baixo + R1 ou L2 (RB ou LT) | botão de contexto **PEGAR** / **SOLTAR** |
| Usar o item | Pesado (G ou K) | G / K | △ (Y) | PESADO |
| Variante forte (golpe forte ou arremesso por cima) | ↑ + Pesado | W + G / ↑ + K | cima + △ (Y) | alavanca para cima + PESADO |

- Os dois seguros, com um deles apertado nos últimos 4 quadros. Sem prop no pé, ↓ + Defesa continua sendo a defesa de
  sempre, inclusive a guarda agachada contra o Monge da Gravidade. Nenhum golpe de lutador usa os dois juntos.
- Só pega no chão (neutro, andando, correndo, freando, aterrissando ou defendendo). O rival precisa estar a 150 px ou mais.
  O prop precisa estar parado no chão, a até 46 px + meia largura dele do pé. Com dois props, pega o mais perto.
- Se um projétil ou prop arremessado pelo rival estiver a menos de 320 px, ↓ + Defesa defende em vez de pegar.
- Com item na mão, só o Pesado muda. Leve, chute, especial, supremo, pulo e dash continuam sendo do lutador. Com o escudo,
  nem o Pesado muda (o escudo é passivo).
- **Toque:** o botão PEGAR fica escondido e só aparece com um prop no pé; com o item na mão, ele vira SOLTAR. O botão manda ↓ + Defesa no mesmo quadro.
  Ele fica junto do BLOQUEAR, menor que os botões de golpe. `itmTouchLabel(M, slot)` devolve o rótulo ou `null`.

### Usos (`use` do catálogo)

| `use` | O que faz | Números |
|---|---|---|
| `throw` | Arremessa com o mesmo voo e o mesmo contato dos props lançados (`propLaunch`), marcado com `itm`. Pesado sai reto; ↑ + Pesado sai em arco. Quebra no acerto ou ao bater no chão. | Dano fixo = dano do prop + 14. Uso único. |
| `swing` | Golpe com o item na mão: alcance maior que o dos golpes normais e dano fixo, sem escala de combo. Pesado é rápido; ↑ + Pesado é forte e empurra mais. Quebra no último golpe. | Pesado: 22 quadros, ativo do 7 ao 10, 1,5 × dano do prop. ↑ + Pesado: 30 quadros, ativo do 11 ao 14, 1,9 ×. Alcance 170 + 0,8 × altura do prop. Usos: 3 a 5 (2 + vida + metal). |
| `shield` | Passivo. Defender com ele na mão tira o raspão e 70% do desgaste de estamina, empurra menos e não quebra a guarda. Cada defesa gasta um uso e o dano dela sai da reserva. | Reserva 90 + 40 × vida + 30 se metal. Usos: 3 a 5. |
| `trap` | Pesado arma o item no chão à frente. Ele detona quando um golpe ativo, um projétil ou um prop voando passa por cima dele, e o próprio dono pode detonar com um chute. O dono não se machuca. Apaga em 12 s. | `boom`: 55 de dano em 130 px, imbloqueável, derruba. `fire`: 30 de dano em 115 px e chão queimando por 150 quadros (5 a cada 25 quadros a menos de 95 px, sem nunca baixar a vida para menos de 1). |

- **Cair da mão:** o item cai no chão, inteiro, quando o portador leva um golpe de 80 ou mais, é lançado, derrubado, agarrado
  ou nocauteado, ou tem a guarda quebrada. O ímã (`propGrab`, Magnus) rouba o item da mão e desarma a armadilha.
- **Aparo:** aparar o golpe com item deixa quem golpeou atordoado (34 quadros).
- **Pausa:** depois de pegar, soltar ou usar há 12 quadros sem poder pegar nem usar de novo.

### Catálogo (os 39 props dos 13 cenários)

| Cenário | Prop | Nome | `use` | Dano do prop | Com o item |
|---|---|---|---|---|---|
| temple | templeLantern | Lanterna de Pedra | swing | 22 | 5 golpes de 33 / 42 |
| temple | templeUrn | Vaso do Templo | throw | 18 | 32 |
| temple | templeBrazier | Incensário de Bronze | trap (fire) | 24 | 30 + queima |
| storm | stormRod | Para-raios Partido | swing | 24 | 5 golpes de 36 / 46 |
| storm | stormCrate | Caixa Ferrada | shield | 20 | 5 defesas, reserva 200 |
| storm | stormRock | Rocha do Penhasco | throw | 22 | 36 |
| lava | lavaIngot | Lingote Incandescente | trap (fire) | 26 | 30 + queima |
| lava | lavaBasalt | Bloco de Basalto | throw | 22 | 36 |
| lava | lavaChain | Âncora de Forja | swing | 25 | 5 golpes de 38 / 48 |
| abismo | abismoCrystal | Cristal do Abismo | trap (boom) | 22 | 55, derruba |
| abismo | abismoCenser | Turíbulo Sombrio | swing | 24 | 5 golpes de 36 / 46 |
| abismo | abismoPillar | Fragmento de Coluna | throw | 22 | 36 |
| beco | becoTrash | Lata de Lixo | trap (fire) | 22 | 30 + queima |
| beco | becoHydrant | Tampa de Ferro | shield | 24 | 5 defesas, reserva 200 |
| beco | becoCrate | Caixote do Beco | throw | 18 | 32 |
| necropole | necroUrn | Vaso Canópico | throw | 22 | 36 |
| necropole | necroScarab | Escudo de Bronze | shield | 24 | 5 defesas, reserva 200 |
| necropole | necroBlock | Bloco de Arenito | throw | 21 | 35 |
| acrecao | acrecaoShard | Meteorito Ferroso | throw | 25 | 39 |
| acrecao | acrecaoRing | Estabilizador Orbital | shield | 24 | 5 defesas, reserva 200 |
| acrecao | acrecaoCrystal | Prisma Gravitacional | trap (boom) | 22 | 55, derruba |
| lunar | lunarProbe | Painel de Sonda | shield | 23 | 5 defesas, reserva 200 |
| lunar | lunarRock | Rocha Lunar | throw | 20 | 34 |
| lunar | lunarCanister | Cilindro de Oxigênio | trap (boom) | 24 | 55, derruba |
| recife | recifeAnchor | Âncora Enferrujada | swing | 25 | 5 golpes de 38 / 48 |
| recife | recifeCoral | Coral Calcificado | throw | 19 | 33 |
| recife | recifeAmphora | Ânfora Submersa | throw | 18 | 32 |
| quebramar | quebraBollard | Cabeço de Ferro | swing | 25 | 5 golpes de 38 / 48 |
| quebramar | quebraBarrel | Barril Cintado | trap (boom) | 22 | 55, derruba |
| quebramar | quebraBuoy | Boia do Cais | throw | 18 | 32 |
| conves | convesCannonball | Bala de Canhão | throw | 26 | 40 |
| conves | convesLantern | Lampião de Latão | swing | 21 | 4 golpes de 32 / 40 |
| conves | convesBarrel | Barril do Convés | trap (boom) | 22 | 55, derruba |
| santuario | sntCandelabra | Candelabro de Latão | swing | 23 | 5 golpes de 35 / 44 |
| santuario | sntRelic | Astrolábio Místico | shield | 25 | 5 defesas, reserva 200 |
| santuario | sntLectern | Pedestal de Grimório | trap (fire) | 20 | 30 + queima |
| lux | luxStand | Balde de Champanhe | throw | 22 | 36 |
| lux | luxStool | Banqueta Art-Deco | swing | 23 | 5 golpes de 35 / 44 |
| lux | luxDecanter | Mesa de Cristal | shield | 21 | 3 defesas, reserva 130 |

São 14 de arremesso, 9 de golpe, 9 armadilhas e 7 escudos. Prop novo (em `STAGE_PROPS` ou em `definePalco`) precisa de `use`.
Armadilha diz `trap: 'boom'` ou `'fire'` (o padrão do Bastidor é `boom`). `trap` em prop que não é armadilha é erro de ficha.

### IA

- Do nível 6 ao 9 (`itmAi`, chamado no bloco `cfg.iq` de `src/ai/ai.js`):
  - pega item do seu lado da arena quando o rival está longe;
  - usa conforme o `use`: golpeia de perto, arremessa entre 200 e 640 px e arma a armadilha de longe, recuando depois;
  - chuta a própria armadilha com o rival em cima;
  - respeita o item do rival: defende ou recua do golpe com item (depois do atraso de reação do nível), pune a recuperação,
    defende o arremesso e sai de cima de armadilha e de fogo.
- Os níveis 1 a 5 não mudam: nunca pegam item e ignoram os do rival.
- `AI.noItems = true` faz uma CPU de nível alto ignorar os itens. Serve para medir o equilíbrio.

### Chave Regras de palco e modo competitivo

`createMatch({ items })` liga os itens. O `src/main.js` decide com `stageItemsOf(query, Settings.data)`:

- ligados por padrão;
- desligados com a chave **Regras de palco** desligada (`stageRules: false`, o modo competitivo);
- `?itens=0` ou `?regra=0` desligam; `?itens=1` força ligados (capturas).

Sem cenário ou com `props: false` também não há itens. Desligados, nada de `itens.js` roda e a luta é idêntica à de antes.

### Determinismo

- Tudo vive na simulação. Os quadros e o sorteio da IA usam `aiRand`, e não há `Math.random` em lugar nenhum.
- Luta em que ninguém pega item tem a mesma impressão digital com e sem itens.
- As animações (`itmPick`, `itmSwingL`, `itmSwingH`, `itmThrow`, `itmPlace`) só são compiladas quando alguém pega o primeiro item.
- Golpe com item e explosão são fontes com tipo próprio (`itm_swing`, `itm_boom`, `itm_fire`). Os ganchos dos lutadores
  veem `PROJ[tipo]` sem quebrar.

### Desenho (vista)

- Todo desenho de prop e de item passa por `drawPropArt(ctx, kind, t, opts)` em `src/fx/props.js`. Primeiro ela tenta o
  sprite renderizado (`drawPropSprite`, de `src/fx/prop-sprites.js`); enquanto o sprite não carregou, usa o nanquim do `PRP_ART`.
- O ponto da mão vem de `PropSprites.meta(kind).grip` quando o sprite o declara; senão, da conta por uso: golpe perto da base,
  escudo e arremesso pelo meio.
- Item na mão (`itmFxHeld`): preso à mão da frente do esqueleto de qualquer motor de vista (`env.skels`), girando com o
  antebraço. O golpe deixa um rastro entre a mão e a ponta. O escudo fica de pé e brilha na defesa. A armadilha armada
  mostra um anel piscando (vermelho na explosão, laranja no fogo, mais rápido no fim). O fogo vai na camada da frente.
- Eventos: `itmPick`, `itmDrop`, `itmUse`, `itmSwing`, `itmArm`, `itmGuard`, `itmBoom`, `itmBurn`, e mais o `prpThrow` com `itm: 1` e os `prpBreak`
  (`worn`, `shield`, `boom`, `fire`, `fizzle`).

### Testes e medição

- `tests/itens.test.mjs` cobre:
  - o catálogo;
  - pegar e soltar;
  - cada uso e a quebra;
  - o aparo;
  - a queda da mão e o ímã;
  - as armadilhas (dono imune, fogo sem nocaute, apagar, projétil);
  - a IA (6+ pega e respeita, 1 a 5 nunca);
  - a chave;
  - determinismo e replay;
  - a impressão digital sem item;
  - o botão de toque.
- `node tools/itens-robos.mjs [n] [--elenco a,b] [--cenarios x,y] [--nivel 6] [--so robos|ia] [--eventos]` mede no espelho:
  - um robô Coletor (pega e usa todo item) contra um Puro (nunca pega), com o mesmo roteiro de golpes;
  - a IA com itens contra a IA sem itens.
- `node tools/equilibrio.mjs [n] --nivel 6 --itens <cenário> [--elenco a,b]` faz o equilíbrio do elenco com os itens ligados
  (`--palco <cenário>` faz o mesmo com eles desligados, para comparar).
- Capturas: `node tools/shot.mjs itens:<cenário>:<p1>:<p2> out/x.png --motor 3|4|45|5 --cols 4` e
  `node tools/shot.mjs itensToque:<cenário> out/x.png --portrait --cols 2` (`tools/scenarios-itens.mjs`).

### Usos novos da fase 4 (`src/engine/itens-novos.js`, prefixo `itn`)

Os itens novos só existem com os itens **e** a chave Regras de palco (`opts.fixtures`): ficam num catálogo separado
(`ITN_PROPS`, fichas em `src/palco/itens-novos.js`), e o `STAGE_PROPS` antigo não muda. Com a chave, o 2º prop de cada
rodada desses cenários é trocado pelo item novo da vez (`ITN_PROPS[id][(rodada − 1) % n]`). O estado novo mora em `M.itn`
(só números) e nos campos `itn*` dos props. Sem a chave, a impressão digital é a mesma de antes, com ou sem estes arquivos.

| `use` | Itens (cenários) | Pesado | ↑ + Pesado | Números |
|---|---|---|---|---|
| `hook` | Gancho com Corrente (Fundição), Croque de Abordagem (Convés) | lança a corrente reta e puxa o rival até a sua frente | alcance maior e pega quem está no ar | 32 quadros, ativo do 10 ao 15; alcance 400 / 470 px; 8 de dano, 30 de atordoamento; puxão de 16 quadros até 92 px à frente (48 px/quadro); na defesa, só arrasta 50 px. 3 lançamentos; gasto, quebra na mão. |
| `glide` | Guarda-chuva de Papel (Mercado, Bambuzal) | no chão: estocada (o golpe de item de sempre); no ar: mergulho com a ponta para baixo | — | Segurar ↑ caindo limita a queda a 150 px/s, com reserva de 240 quadros (o guarda-chuva rasga quando acaba). Mergulho: desce a 980 px/s, avança 240 px/s, 16 de dano, aterrissa em 16 quadros; gasta 60 da reserva. |
| `eat` | Cesto de Bao (Mercado), Vaporeira de Bolinhos (Bambuzal) | come | — | 66 quadros, cura no 54: 15 de vida, nunca acima do máximo. Apanhou antes do 54: o bao cai da mão e não cura. Uso único. |
| `smoke` | Bomba de Fumaça (Beco) | quebra a bomba no chão | — | Nuvem de 170 px por 130 quadros; quem usou fica escondido por até 120 quadros (≈ 2 s). Atacar, apanhar, cair ou ser preso revela na hora. |
| `net` | Rede de Pesca (Convés, Quebra-Mar) | arremessa reto | arremessa em arco | Pega quem não está invulnerável, em agarrão, cena ou outra rede: prende 80 quadros (mínimo 24); cada botão apertado tira 7. O preso solta o item que tinha. |
| `ball` | Pedra-pomes Lunar (Lua), Coco (Recife) | arremessa reto | arremessa em arco | 12 de dano; quica até 6 vezes (chão 0,8, parede 0,92) sem quebrar e acerta quem passar a mais de 300 px/s; depois de quicar na parede acerta também o dono (o chão de vida é 1). 2 arremessos. |

- **Comando:** igual ao dos outros itens (Pesado / ↑ + Pesado). Planar é segurar ↑ no ar com o guarda-chuva na mão.
- **Nunca mexe** em quem está em combo de agarrão, cena (`cine`, `cineVictim`) ou já preso; a vida nunca vai abaixo de 1
  pelos eventos e pelo quique no dono. Os dois lados usam as mesmas contas (testes de simetria).
- **IA (níveis 6 a 9, `src/ai/ai-itens-novos.js`):** usa cada item na hora certa (gancho de longe, rede e bola no meio,
  fumaça encurralada ou perdendo, come só longe ou com o rival caído, planar e mergulhar por cima). Respeita os do rival:
  pune quem come, defende ou recua do gancho, pula a rede. Presa na rede, aperta botões (mais rápido quanto maior o nível).
  Na fumaça, mira onde o rival sumiu (`M.itn.ghost`), não onde ele está.
- **Desenho (`src/fx/itens-novos.js`):** os itens são sprites pré-renderizados (`assets/props/itens/`, da mesma geometria
  das peças 3D de `tools/relevo/pecas/itens.py`), mais dois desenhos de estado: guarda-chuva aberto (planando) e rede aberta
  (voando e presa em quem pegou). A corrente do gancho vai da mão à ponta; o escondido fica com 14% do corpo e sem sombra.
- **Sons** (`src/audio/sfx-itens-novos.js`): `itnChain`, `itnHookBite`, `itnUmbrella`, `itnEat`, `itnSmoke`, `itnNet`,
  `itnNetTear`, `itnBounce` (mais os de evento e clima, na §4m).
- **Testes:** `node --test tests/itens-novos.test.mjs`. **Capturas:** `node tools/shot.mjs fase4:<cenário> out/fase4/<cenário>.png --cols 3`
  (`tools/scenarios-fase4.mjs`; `fase4:<cenário>:plano` desliga o Relevo 3D).

## 4l. Som 3D: posição, materiais e acústica (`src/audio/som3d.js`, `sfx-foley.js`, `sfx-relevo.js`)

Tudo é apresentação: a simulação não lê nada disto (o teste `tests/som3d.test.mjs` confere que nenhum arquivo de
simulação cita `Sound.`, `Som3D` ou `som3d`). A opção **SOM 3D** (Opções, logo depois de CENÁRIO 3D) liga e desliga
estéreo por posição e acústica do cenário juntos; fica em `Settings.data.som3d` (padrão ligado) e chega ao áudio por
`Sound.setSpace(on)`. Desligado, tudo volta ao centro e ao reverb antigo; foley, passos, coração e tic continuam.

### Posição estéreo

`Sound.sfx(nome, ganho, { x })` com `x` do mundo cria, por chamada, uma cadeia própria (ganho → passa-baixa → pan)
que desemboca em `X.sfx`. O SFX recebe um `X` derivado (`Object.create(Sound.X)`) com `sfx` trocado, então nenhum som
precisa mudar. `aNoise`, `aTone` e `pluck` anotam o fim em `X.span`; a cadeia é solta (`Sound.reap`, pelo relógio do
áudio) depois do último nó, ou no mínimo 2,5 s depois do toque (sons com nós crus, como `H` e `woodCreak`, não
anotam sozinhos: `woodCreak` chama `aSpan`). Mais de 96 cadeias vivas: saem as mais antigas. O limite de vozes
(18 em 0,2 s) e o intervalo mínimo por nome (30 ms) continuam valendo. Sons `ui*` ficam sempre no centro.
`sound.js` funciona sozinho (sem `som3d.js`, como em pacotes de teste em vm): sem as tabelas, tudo toca no centro
com a sala padrão.

`som3dPlace(x, cx, meiaLargura)` → `{ pan, gain, lp }`, com `cx = Camera.x` e meia largura `Display.view.w / 2 / Camera.s`:

| posição relativa (1 = borda da tela) | pan | volume | passa-baixa |
|---|---|---|---|
| 0 (centro) | 0 | 1 | aberto (20 kHz) |
| 1 (borda) | ±0,7 | 1 | aberto |
| 1,15 a 2,4 | 0,7 a 0,8 | cai suave até 0,55 | fecha até 2,6 kHz |
| além | ±0,8 (nunca 100% de um lado) | 0,55 | 2,6 kHz |

Em `src/fx/present.js`, `sfxAt(nome, ganho, x, o)` passa o `x` de todo som de luta com posição (acertos e elementos em
`e.px`, bloqueio, quebra de guarda, aparo, armadura, choque, reflexo, projéteis, pouso, pulo, dash, freada, parede,
quiques, queda, KO no chão, teleporte, queimadura, whoosh do golpe no `F.x`). Ficam no centro só o trovão do céu, o
gongo da rodada, "LUTEM", o KO e a vitória. Peças do cenário 3D usam `R.sfx(nome, ganho, x)` (`src/v4/relevo.js`).

### Foley por material e passos

`foleyAt(tipo, x, ganho)` em `present.js` → `Som3D.foley` → `SFX.foley<Tipo>` com o material do cenário. Tipos:
`Land` (pouso), `Jump` (impulso do pulo no chão; pulo no ar não pisa), `Step` (passo, dash, levantada), `Slide`
(freada), `Fall` (queda, quique no chão, KO no chão: baque e o corpo assentando), `Wall` (parede: agarrar, pular,
quicar; usa o material da parede). Cada material (`SOM3D_MATS`) é uma receita de camadas: baque grave, contato
filtrado, estalinhos espalhados, ressonância (madeira, metal, telha, vidro, bambu), respingo e bolhas (água, lama),
arrasto. Altura varia a cada toque (±8%) e o pé esquerdo/direito muda um pouco o tom.

| cenário | chão | parede | | cenário | chão | parede |
|---|---|---|---|---|---|---|
| temple | neve | pedra | | recife | agua | madeira |
| storm | lama | pedra | | quebramar | pedra | pedra |
| lava | pedra | pedra | | santuario | madeira | madeira |
| necropole | areia | pedra | | lux | marmore | marmore |
| abismo | pedra | pedra | | mercado | pedra | tijolo |
| beco | agua (poças) | tijolo | | telhados | telha | telha |
| acrecao | vidro | metal | | bambuzal | lama | bambu |
| lunar | regolito | pedra | | fundicao | metal | metal |
| conves | madeira | madeira | | (outro) | pedra | pedra |

Cenário novo: acrescente a linha em `SOM3D_STAGE_MAT` e em `SOM3D_ROOMS` (o teste exige os dois para todo id de
`defineStage`/`defineStage2`).

**Passos** (`Som3D.step`, chamado por `Present.frame` a cada passo de 60 Hz, nunca pela simulação): lutador em
`walk` ou `run` no chão anda a distância; um passo a cada ~78 u andando ou ~90 u correndo (±8%), o primeiro logo no
começo, pés alternados (±6 u no x). Deslocamento de mais de 40 u num passo (teleporte, reposição) não vira rajada.

### Acústica do cenário

`Som3D.matchStart(G)` (em `startMatch`) chama `Sound.setRoom(id)`. Cada preset de `SOM3D_ROOMS` gera uma resposta a
impulso estéreo uma vez (`som3dIRData`: ruído com queda, filtro que fecha ao longo da cauda, pré-atraso, reflexões
iniciais diferentes em cada ouvido) e guarda em `Sound.irCache`. A troca cria um ConvolverNode novo (o antigo é
solto). Em paralelo: eco curto (DelayNode com retorno filtrado) e ressonância de chapa (filtro pente curto).
`dryLp` abafa o som direto. A música continua no reverb antigo.

| preset | cauda | brilho | pré | mix | extra |
|---|---|---|---|---|---|
| padrao | 2,2 s | 0,6 | 10 ms | 0,2 | (o som de antes) |
| temple | 2,0 | 0,45 | 20 ms | 0,16 | eco da montanha 430 ms |
| storm | 1,3 | 0,42 | 10 ms | 0,12 | |
| lava | 2,8 | 0,38 | 25 ms | 0,2 | |
| necropole | 1,7 | 0,7 | 20 ms | 0,13 | eco do vale 310 ms |
| abismo | 5,6 | 0,18 | 60 ms | 0,3 | vazio enorme e escuro |
| beco | 1,3 | 0,58 | 8 ms | 0,17 | eco curto 110 ms entre as paredes |
| acrecao | 6,2 | 0,14 | 80 ms | 0,32 | vazio enorme e escuro |
| lunar | 4,6 | 0,12 | 70 ms | 0,24 | som direto abafado (7 kHz) |
| conves | 1,1 | 0,55 | 6 ms | 0,11 | |
| recife | 2,1 | 0,16 | 30 ms | 0,22 | submerso: som direto a 4,3 kHz |
| quebramar | 1,4 | 0,5 | 12 ms | 0,12 | |
| santuario | 4,3 | 0,74 | 35 ms | 0,3 | salão gótico |
| lux | 1,5 | 0,85 | 12 ms | 0,17 | mármore e vidro |
| mercado | 1,2 | 0,6 | 8 ms | 0,14 | eco 85 ms |
| telhados | 1,8 | 0,6 | 15 ms | 0,14 | eco dos pátios 240 ms |
| bambuzal | 1,4 | 0,34 | 12 ms | 0,14 | |
| fundicao | 3,2 | 0,7 | 20 ms | 0,26 | chapa metálica (7,1 ms, retorno 0,62) |

### Mixagem dinâmica

Barramentos: efeitos → passa-baixa → queda → master (com os envios para as salas); música (síntese e o
`StageAudio`, que agora sai em `Sound.bed`) → passa-baixa → queda → master. `Som3D.frame(G)` (todo quadro do
`FightScreen`) calcula o submerso por `G.timeScale` (`som3dSubmerge`: 1 → 0, 0,25 ou menos → 1; nocaute em câmera
lenta, no mínimo 0,85) e `Sound.mix(sub)` fecha os efeitos até 650 Hz e a música até 800 Hz, com queda de 22% e 28%;
desce rápido (0,08 s) e volta devagar (0,35 s). A pausa (`Sound.muffle`, em `PauseScreen.enter`/`exit`) abafa só a
música (620 Hz). Sair da luta zera o submerso.

**Coração**: na fase `fight`, se a menor vida estiver abaixo de 20%, `heartbeat` ("tum-tum" grave com um harmônico
para alto-falante pequeno) a cada 1,05 s perto do limite até 0,5 s quase sem vida (`som3dHeartGap`), no centro.
**Tic do combo**: cada `hit` com `e.combo` ≥ 3 (o mesmo número que a HUD mostra) toca `comboTick`, um bloco de madeira
que sobe um semitom por acerto (até 14 semitons, `som3dComboStep`).

### Biblioteca do cenário 3D (`src/audio/sfx-relevo.js`)

Nomes fixos (contrato com `docs/relevo/RELEVO.md`), todos com altura e timbre aleatórios a cada toque e aceitando `x`.
Pico e duração medidos num OfflineAudioContext do Chromium com ganho 1, sem compressor (4 toques cada):

| som | o que é | pico | duração |
|---|---|---|---|
| `bellToll` | sino grande de bronze: badalo, 10 parciais de sino com batimento | 0,75–0,78 | 5,4–6,0 s |
| `chime` | sininho de vento: 2 a 4 tubos pentatônicos | 0,14–0,26 | 1,5–1,8 s |
| `lanternRattle` | estalinhos de madeira, papel e armação | 0,14–0,19 | 0,2 s |
| `bambooKnock` | tubo oco ressonante, às vezes batida dupla | 0,37–0,40 | 0,15 s |
| `clothFlap` | 2 ou 3 estalos de pano com o "vupt" grave | 0,26–0,43 | 0,3–0,5 s |
| `chainRattle` | elos batendo (cliques de Q alto) | 0,21 | 0,4 s |
| `metalClank` | chapa grossa: modos inarmônicos e baque | 0,61–0,75 | 0,7 s |
| `tileClatter` | telha trinca e os cacos quicam cada vez mais perto | 0,53–0,72 | 0,4–0,6 s |
| `waterSplash` | tapa, borrifo, ploc e bolhas | 0,34–0,50 | 0,3 s |
| `glassTink` | cristal com batimento, às vezes segundo toque | 0,21–0,24 | 0,7 s |
| `stoneGrind` | pedra arrastando: ronco marrom e aspereza | 0,48–0,56 | 0,8–1,1 s |
| `woodCreak` | atrito em pulsos por formantes de madeira | 0,25–0,27 | 0,5 s |
| `steamHiss` | estouro e chiado que fecha de banda | 0,46–0,51 | 0,8–1,0 s |
| `debrisClick` | lasca no chão; timbre pela forma (`o.kind`), tom pelo tamanho | 0,05–0,20 | < 0,05 s |

`debrisClick` toca no primeiro pouso de cada peça do Kairos (`Debris.click` em `src/v4/debris.js`), no máximo 2 por
passo e só com queda acima de 140 u/s; o `x` é o da peça no mundo.

### Verificar

- `node --test tests/som3d.test.mjs` (posição, tabelas cobrindo todos os cenários, respostas a impulso, passos,
  coração, combo, os 14 sons e o foley contra um AudioContext falso, cadeias espaciais, limite de vozes, salas,
  mixagem, lascas do Kairos e as ligações com o menu e o `index.html`).
- `node tools/shot.mjs relevo:temple out/som/x.png` não pode imprimir "ERROS NA PÁGINA".

## 4m. Eventos de item e clima (fase 4, `src/engine/itens-novos.js`)

Tudo pelo relógio da luta (`M.itnS.t`, quadros de fase `fight`), sem sorteio. Só com a chave Regras de palco; os eventos
que soltam item pedem também os itens ligados. Estado mínimo em `M.itnS = { t, ev, cl }` (números e textos).

| Cenário | O quê | Regra |
|---|---|---|
| Convés | Caixa de carga cai do mastro | Aos 900 quadros e depois a cada 1500: aviso de 70 quadros (sombra no chão e corda rangendo) no ponto mais longe dos dois lutadores, entre −460, −140, 140 e 460. Cai de 900 px de altura; acertar dá 10 de dano e lança (na defesa, 3 de raspão e empurra 60 px). Ao bater, solta uma Rede ou um Croque. |
| Beco | Item jogado da janela | Aos 1100 quadros e depois a cada 1300: a janela (x −300 ou 300, alternando) abre 40 quadros antes e joga uma Bomba de Fumaça ou um caixote. |
| Mercado | Plateia: vendedor joga um bao | Depois de 600 quadros, se um lutador está 35% de vida abaixo do outro, o vendedor do lado dele joga um Cesto de Bao que cai 130 px atrás dele (longe do rival) e assenta onde cai. Espera 1500 quadros para o próximo. |
| Bambuzal | Chuva forte | Aos 1500 quadros a chuva engrossa e, em 300 quadros, o chão todo fica levemente liso: a aderência cai até 22% (o deslize do gelo, mais fraco), só em neutro, andando, correndo, freando, aterrissando, defendendo e no dash. |
| Templo | Neve que acumula | Faixas de 50 px de −1000 a 1000 começam com 0,2 e juntam 1/1500 por quadro onde ninguém pisa; o pé amassa (0,006 por quadro na faixa e metade nas vizinhas). Acima de 0,55 a neve é funda e o passo encolhe até 58%. Não junta neve na placa de gelo da fase 1 (o vento varre). |
| Abismo, Beco | Lampião que quebra | Golpe ativo, prop arremessado ou projétil na caixa do lampião (44 × 70) quebra; fica apagado 900 quadros e acende de novo. **Só visual:** o escuro deixa luz em volta dos dois lutadores e a IA não é afetada (decidido para não dar vantagem escondida a ninguém). |

- **Desenho:** a caixa de carga e o lampião (inteiro e quebrado) são modelos 3D do Relevo (`src/fx/relevo-itens-novos.js`);
  sem o Relevo, saem em nanquim 2D. A origem de cada item novo vira enfeite 3D no fundo (vaporeiras e guarda-chuva da
  barraca, rede e croque, gancho, pedras-pomes, cocos). Chuva (riscos e poças), neve (monte por faixa e flocos), janela e
  escuro são 2D em `src/fx/itens-novos.js`.
- **Sons:** `itnCrateCreak`, `itnCrateFall`, `itnCrateLand`, `itnShutter`, `itnVendor`, `itnRain`, `itnSnowStep`,
  `itnLampBreak`, `itnLampLit`.
- **Eventos:** `itnCrateWarn`, `itnCrateDrop`, `itnCrateHit`, `itnCrateLand`, `itnWindowOpen`, `itnWindowToss`,
  `itnVendorToss`, `itnRainHeavy`, `itnSnowStep`, `itnSnowDeep`, `itnLampBreak`, `itnLampLit`.
- **Dica para a IA:** a sombra da caixa entra em `fixturesHint` como perigo, e a IA sai de baixo.

## 4n. Plataformas de mão única e beirada (fase 5, `src/engine/plataformas.js`)

Só com as **Regras de palco**. Sem a chave, `M.pltS` é `null` e o caminho do código é o mesmo de antes (as impressões
digitais antigas não mudam). Prefixo `plt`. Os ganchos ficam em arquivos próprios: zonas em `src/palco/plataformas.js`,
IA em `src/ai/ai-plataformas.js`, 2D em `src/fx/plataformas.js`, 3D em `src/fx/relevo-plataformas.js` (modelos de
`tools/relevo/pecas/plataformas.py`) e sons em `src/audio/sfx-plataformas.js`.

| Cenário | Plataforma | Faixa | Topo |
|---|---|---|---|
| Telhados | Beiral de telhas vidradas sobre viga laqueada e esteios | x −440 a −110 | 240 |
| Beco | Patamar da escada de incêndio (grade de ferro, guarda-corpo, lance até o chão) | x −330 a −130 | 240 |

- **O chão como função:** em `fighter.js`, `pisoY(F)` devolve `F.pltG || 0`, e `integrate` pergunta `pltFloor(M, F, y)`.
  Neutro, aparar, fim de golpe e quique no chão usam `pisoY`, e `combat.js`, `cine.js` e `sim.js` também (agarrão, defesa,
  "no ar", limites de y, fim da cinemática, empurrão só no mesmo nível). Sem plataforma, os dois dão 0.
- **Referencial local:** quem está num topo roda o passo inteiro com o y deslocado, como se o topo fosse o chão. Isso vale
  para o rival no mesmo topo, o histórico e os projéteis, e os eventos voltam ao y absoluto. Assim os roteiros de
  lutador que supõem chão em 0 funcionam em cima sem mudar nenhum. O `combatStep` também roda no referencial quando os
  dois estão no mesmo topo. Projétil nascido num referencial guarda `pltB` e anda nele. Projétil "núcleo" (sólido e
  longe do mundo) põe cada lutador no referencial dele.
- **Mão única:** sobe pulando por baixo e pousa ao descer. **↓ + pulo** desce pelo topo (14 quadros sem pousar). Andar
  além da borda cai (`pltEdge`).
- **Beirada:** caindo perto da borda, com as mãos na altura do topo, agarra (`ST.ledge`, até 210 quadros). **Para dentro**
  sobe (`ST.ledgeUp`, 18 quadros, 12 invulneráveis), **↑** salta (86% do pulo), **↓ ou para fora** larga, e golpe recebido
  solta. Depois de largar, só agarra de novo após 36 quadros. Não agarra se os pés ficariam a menos de 18 do chão.
- **Projéteis rasteiros:** nascem no topo de quem está em cima e caem ao passar da borda. Projétil em arco vindo de
  baixo atravessa o topo.
- **Props e itens:** caem e repousam no topo (quicam 36%).
- **Supremo com cinemática:** se o roteiro cabe no topo (folga de 24), roda no nível. Se não cabe, os lutadores descem ao
  chão ao longo do primeiro trecho. Ninguém fica abaixo do chão.
- **Sombra:** a elipse vai para o topo quando o lutador está sobre ele (`pltShadowY`).
- **IA (níveis 6 a 9):** sobe atrás do rival (anda até a borda e faz o pulo duplo), usa a beirada (sobe, sai com golpe
  ou larga se o rival espera na borda), desce com chute sobre quem está embaixo e foge do topo com pouca vida.
- **Eventos:** `pltLand`, `pltDrop`, `pltEdge`, `pltLedge`, `pltClimb`, `pltClimbed`, `pltLedgeOff`, `pltProp`, `pltCine`.
- **Sons:** `pltTile` (telha), `pltStep` (passo no telhado), `pltCreak`, `pltGrab`, `pltClimb`.
- **Limites conhecidos:** o boneco da Marionetista é uma entidade de chão (cai até o chão de verdade). O KCB do Flux
  dá 95 de dano em cima contra 132 no chão. Armadilhas armadas do topo vão para o chão (`itmArmNow`). Perigos de chão não
  alcançam o topo. O 3D só cobre o Relevo (motores 3.0 e 4.0 sem as plataformas).

Testes: `tests/plataformas.test.mjs`. Medição do elenco: `node tools/plataformas-elenco.mjs [ids] [--json saída]`.
Captura: `node tools/shot.mjs fase5:telhados out/fase5/telhados.png --cols 3` (também `fase5:beco`, `-2d` e `-ia`).

## 5. Antes da verificação — tudo isto precisa estar pronto

- [ ] Os **49 golpes** existem e todos têm `name` em português.
- [ ] A simulação carrega **sem exceção** (nenhum erro de `validateMove`, nenhuma pose desconhecida).
- [ ] As **aberturas** `L1 LF LD LU LB K KF KD KU KB` acertam um oponente **de pé** a **90 e 110**,
      contra `storm` e contra `monk` (o monge levita: golpes muito baixos erram nele).
- [ ] **Nenhuma abertura de chute com empurrão `y` negativo pequeno** (ex.: `[600, -120]`): isso
      derruba o oponente em 2–4 quadros e a sequência morre. Use `[x, 0]`, ou lance alto
      (`y ≤ −380`) quando a etapa 2 for perseguir no ar.
- [ ] Toda **etapa 2** é golpe de chão (sem `air: true`) e alcança o oponente depois do empurrão
      da etapa 1. A de **↓ chute** pega o oponente antes de ele cair do `KD`.
- [ ] Todo **combo fluido** tem `multi: true`, todos os golpes conectam, `cancel: ['X']`, `cw` no
      fim e o último golpe forte; o **←** termina com o oponente do outro lado.
- [ ] `L1 H HF HU K KD` acertam a **60 e 110** (teste de corpo a corpo). Estocadas que avançam usam
      a linha **do ombro à ponta** (senão passam do oponente colado).
- [ ] **Supremo**: barra cheia, congela, abre a cinemática e causa **≥ 250** de dano total.
- [ ] **IA**: `AI_DATA.<id>` com plano e rotas; especiais de anti-aéreo/rebater apontados (níveis em §4e).
- [ ] **Efeitos**: todos os `fx`/`mvfx` usados existem; nenhuma imagem de captura com erro de página.
- [ ] **Danos** dentro das faixas da tabela de referência.

---

## 6. Verificação (nesta ordem)

```bash
node --test tests/sim.test.mjs
```
Todos os testes passam (golpes compilam, conjunto completo, sequências contra 2 alvos, combo
fluido, supremo, corpo a corpo, níveis da IA, determinismo, partidas IA × IA).

```bash
node tools/strings.mjs <classe>
```
Repita com `--alvo storm` e com `--dist 90`. Todas as linhas `ok` (as 3 etapas de cada sequência).
Para investigar uma sequência quadro a quadro, use `--v`.

```bash
node tools/teclado.mjs <classe>
```
Teclado real no navegador, como um jogador, em 3 ritmos (110, 160, 220 ms entre toques):
10 de 10 em cada ritmo. Use `todas` para o elenco inteiro.

```bash
node tools/shot.mjs cordas:<classe> out/cordas-<classe>.png --cols 5 --scale 0.3
```
Etapa 2 e três momentos de cada combo fluido. Confira poses, arma, impactos e se nada "quebra".
Movimento quadro a quadro: `node tools/shot.mjs filme:giro:<classe>:2 out/filme.png --cols 8 --scale 0.3`
(também `andar`, `correr`, `pulo`, `ko`, `virar`). Monge do Vento: cenários `vento`, `vento2` e `windUnico`.
Carcereiro do Inferno: `infernal` e `infernal2`; de perto, qualquer classe: `vitrine:<classe>`.

```bash
node tools/equilibrio.mjs 2
```
Vitórias de cada classe entre ~35% e ~65% e combos fluidos fechados pela IA em toda classe.

---

## 7. Problemas que já apareceram (e a solução)

| sintoma | causa | solução |
|---|---|---|
| sequência para na etapa 2 | abertura com `kb` y negativo pequeno derruba o oponente | empurrar no chão (`[x, 0]`) ou lançar alto de verdade |
| abertura ↑ ou ← erra quem está de pé | janela ativa só no alto (anti-aéreo) ou recuo antes do golpe | o arco começa à frente na altura do peito; recuar só depois do acerto |
| investida erra colado | o corpo empurra o oponente e o braço passa dele | área de acerto do ombro à ponta (`['sh', 'eF', 'hF', 'tip']`) |
| ↑ + chute vira superpulo | cancelamento por pulo (`jc`) | já resolvido: ↑ com botão segue a sequência |
| 3º toque some no ritmo rápido | buffer de 7 quadros expirava | já resolvido: fila de entrada da sequência |
| IA aperta a etapa errada | apertava sem a direção / avançava duas etapas | já resolvido: direção no toque e um toque por golpe |
| ← não troca de lado na parede | não há espaço atrás do oponente | esperado: `crossUp` volta do mesmo lado |
| (motor 2.0) membro esticado num quadro | "snap" muito grande de uma pose para outra | aceitável em 1 quadro de impacto (vira um "esticão"); se durar mais, suavize a pose |
| (motor 2.0) pernas esticadas ao virar o round | pés plantados no lugar antigo | já resolvido: o corpo recomeça na pose ao ser reposicionado |

---

## 8. Lutador Rúnico (aposentado)

Aposentado na versão final (arquivo/aposentados/rune/).

---

## 9. Feiticeira do Caos (`hex`, motor 4.5, versão final)

Crupiê de cassino clandestino, de olhos vendados. Alta e ereta, corpete de obsidiana com cordão de ouro, luvas de ópera, meia escura e salto agulha. A saia-roleta é um prato armado de 8 gomos que, no disco, gira como a roleta. Dois dados de verdade, o Rubro (granada) e o Negro (obsidiana com pintas acesas), giram atrás dos ombros sem caixa de acerto. O maço fica na mão da frente; a carta de cima sai como navalha. Prefixo `fcx`.

**O Lance** (tudo é estado da simulação, prefixo `fcx`, determinístico):
- **Dados:** `F.fcxDie = [rubro, negro]`, começam em [1, 4] a cada round e a cada volta.
- **Rubro:** +1 quando um golpe dela acerta, uma vez por golpe. Cada Rubro +1 dá uma ficha (`fcxBet`, até 2).
- **Negro:** +1 quando o rival a acerta ou quando ela bloqueia, uma vez por golpe dele.
- **Dupla:** rubro igual a negro (vale a face do Negro). Faltam (negro − rubro) mod 6 acertos dela. Só vale com as duas fichas; com menos é dupla fria e sai Lance Simples.
- **Sete:** soma 7.
- **Avesso:** vira os dois dados para 7 − face. Inverte a conta e mantém o Sete.
- **Dados fora da mão:** depois do lance ficam fora por 90 quadros (20 no Sete) e voltam em [1, 4] sem fichas. Fora da mão, nada conta.
- **Azar** (Olho de Cobra): por até 420 quadros, o próximo golpe do rival que a acertaria escorrega inteiro.
- **HUD:** os dois dados, a régua de seis casas com o "faltam", as duas fichas e o rótulo (DUPLA EM n · nome, SETE, DUPLA NA MESA, DUPLA FRIA, DADOS NA MESA, AZAR).
- **Rótulos no mundo:** só quando o estado da mesa muda, nunca em cima da HUD e nunca durante combo fluido.

| comando | golpe | efeito |
|---|---|---|
| especial | **Ficha de Sangue** | peteleco de polegar; a ficha voa reta (34) |
| → + especial | **Embaralhar** | avança num rio de cartas: 16 + 16 + 22, empurra |
| ↓ + especial | **Jogar os Dados** | joga os dois dados por baixo; a mesa decide (tabela abaixo) |
| ↑ + especial | **Roda da Fortuna** | anti-aéreo: a saia vira disco e ela sobe girando (invulnerável 1–6); quatro acertos, lança |
| ← + especial | **Avesso** | bate a palma no ar: os dois dados viram (7 − face); 10 de dano; recarga 300 |
| ↓ + pesado | **A Casa Sempre Ganha** | o salto bate e o aro de ouro sobe: 20 baixo + 44, derruba e quica |
| ← + pesado | **Rapa da Mesa** | o rodo de luz dourada engancha (52) e ele cai sentado na frente dela |
| no ar: especial | **Carta Cravada** | a carta desce em diagonal (20) e crava no chão como lâmina (16 baixo) |
| no ar: ↓ + especial | **Ficha Caída** | desce de salto agulha (24); ao pousar, uma ficha rola 160 e corta baixo (18) |
| supremo | **Roleta Carmesim** | ver abaixo |

**Jogar os Dados**: os resultados. Cada par é uma ferramenta diferente, com valor parecido:

| mesa | resultado | efeito |
|---|---|---|
| sem dupla quente nem Sete | **Lance Simples** | os dois dados batem (8 + 4 × face cada) |
| soma 7 | **Sete da Sorte** | sete fagulhas caçam em fila (7 × 7); os dados voltam em 20 quadros |
| 1·1 | **Olho de Cobra** | olho negro no chão, batida leve (20 + 20); ela ganha o Azar |
| 2·2 | **Par de Duques** | quatro dadinhos ricocheteiam no chão e na parede (4 × 18) |
| 3·3 | **Par de Ternos** | gaiola de fios que prende até 50 quadros (20 + 20 + 24); uma por queda |
| 4·4 | **Par de Quadras** | mira no chão sob o rival desde o arremesso; dois blocos de mármore caem do alto (30, depois 40 que crava e quica); o primeiro bate uns 35 quadros depois do arremesso |
| 5·5 | **Par de Quinas** | as dez pintas viram agulhas: oito acertos de 9; a última leva à parede |
| 6·6 | **Par de Senas** | o dado gigante rola por cima dele duas vezes (24 + 30); +20 de barra |

**Supremo: Roleta Carmesim** (`CINE.fcxRoulette`, 300 quadros):
- Ela chega rente e estala os dedos (12).
- Tira a venda pela primeira vez; os dados ficam parados atrás dos ombros e o rosto aparece.
- O chão vira uma roleta enorme. O rival, encolhido como bola, fica a um passo dela e, no quadro 50, ela o manda rolando até a borda.
- Sete batidas de casa em casa (7 × 13), cada vez mais espaçadas, e a espiral para dentro.
- Ele cai na casa da soma dos dados (dados fora da mão: o zero). A casa cobra 4 por ponto, mais 30 com dupla quente; aí os dados voltam a [1, 4].
- A casa explode numa coluna carmesim (160, parede) e a venda volta ao lugar.
- Total: 263 com os dados fora da mão, 283 com [1, 4], 325 com 4·4 quente.

**Combos fluidos** (cartas e saia batem por caixa presa ao corpo dela; o rival fica a 90–140 dela nos que o seguram; só o KCB troca de lado):
- **Mão Cheia** (LC): cinco cartas presas no peito dele; o estalo dos dedos estoura todas em fila.
- **Sequência Real** (LCF): 10, valete, dama, rei e ás numa linha; o ás é a lâmina que leva à parede.
- **Puxar o Pano** (LCD): as cartas deslizam sob os pés dele como toalha; ela puxa, ele gira de cabeça para baixo e bate no chão.
- **Castelo de Cartas** (LCU): o castelo cresce sob ele andar por andar; ela sobe pela lateral, corta de cima e o castelo desaba.
- **A Carta Escolhida** (LCB): mostra a carta, ela some na manga e sai do chão sob o pé dele como alçapão; ele cai sentado à frente dela.
- **Dança do Salto** (KC): tique, tique, tique-tique, TAC; o TAC pisa o pé dele e o deixa tonto.
- **Carta na Manga** (KCF): três coices avançando; a carta que sai da luva cresce e corta de baixo para cima.
- **Ficha que Gira** (KCD): a Pega da Saia o desequilibra no chão; ele roda de pé como ficha, cada vez mais deitado (os toques não o endireitam), e o chute entra na hora em que ele tomba.
- **Lance Alto** (KCU): o joelho lança, o dado de luz sobe, dois chutes no dado e a aposta sai na diagonal.
- **Roda Viva** (KCB): a saia vira disco e ele dá a volta nela como a bola.

**IA:**
- Joga os dados com dupla quente, de longe ou colada.
- Joga o Sete só quando nenhuma dupla está perto (faltam 3 ou mais), porque o [3, 4] fica no caminho das Quadras.
- Usa o Avesso quando ele deixa "faltam 1 ou 2".
- Com "faltam 1 ou 2", prefere golpes isolados; com "faltam 3 ou mais" e o rival perto, abre um combo fluido.
- Com os dados fora da mão, fica longe e usa a Ficha de Sangue.

**Arquivos:**
- src/fighters: `hex.js`, `draw-hex-rig.js`, `draw-hex.js`, `draw-hex-motion.js`, `draw-hex-extra.js`
- src/moves: `hex.js`, `hex-special.js`, `hex-plus.js`, `hex-combos.js`, `hex-extra.js`
- src/fx: `hex.js`, `hex-combo.js`, `hex-cine.js`
- `src/audio/sfx-hex.js`, `tests/hex.test.mjs`, capturas em `tools/scenarios-hex.mjs`

## 10. Telecinético (aposentado)

Aposentado na versão final (arquivo/aposentados/telekinetic/). A Mão Invisível foi fundida no Rōnin da Lâmina Guiada (§61).

---

## 11. Mestre das Horas

Motor 3.0, com o **Ponteiro de Bronze** (`rig.weapon: 'clockhand'`, arma longa pelos parâmetros `sa/sg/sb/sbw/spear`). Os cortes seguem as horas do mostrador. O mostrador nas costas é leitura de jogo: o ponteiro longo mostra a recarga do Retrocesso e o curto a do Rebobina; a areia da ampulheta acompanha a recarga.

**Mecânica: passado guardado.** A silhueta cor de areia atrás dele marca onde ele estava há 72 quadros, que é o destino do Retrocesso. O Retrocesso corre esse caminho em marcha à ré, invulnerável; o Rebobina faz o mesmo com o oponente. **Golpes-eco:** acertos com o campo `eco` deixam a silhueta parada, e ela repete o corte uns 18 quadros depois, com acerto real na simulação.

| comando | golpe | efeito |
|---|---|---|
| especial | **Retrocesso** | Volta ao lugar de 1,2 s atrás, invulnerável (recarga de 150 quadros). Pode emendar em L1, K, LF ou supremo ao chegar. |
| → + especial | **Passo Adiantado** | Impulso curto com rastro de engrenagens. |
| ↓ + especial | **Areia Pesada** | Areia rasteira: o alvo anda e corre pela metade por 120 quadros. |
| ↑ + especial | **Relógio de Bronze** | Anti-aéreo: o ponteiro sobe em arco. |
| ← + especial | **Rebobina o Oponente** | Mostrador lento; ao acertar, arrasta o alvo pelo passado dele (recarga de 240 quadros). |
| no ar: especial | **Passo no Ar** | Avança no ar com um golpe de ponteiro. |
| no ar: ↓ + especial | **Queda Cronometrada** | Cai rápido, bate com o peso da ampulheta e solta uma onda de areia. |
| supremo, com barra cheia | **Hora Final** | Congela o mundo por 1,5 s em sépia; cinco ecos golpeiam, depois todos juntos, e a ampulheta quebra (310 de dano). |

Combos fluidos. Leve: `LC` Doze Badaladas, `LCF` Três em Ponto, `LCD` Seis em Ponto, `LCU` Corda do Meio-Dia, `LCB` Volta do Ponteiro (rebobina no meio). Chute: `KC` Tique-Taque, `KCF` Segundo Perdido (rebobina no meio), `KCD` Pêndulo, `KCU` Corda do Relógio, `KCB` Hora Trocada.

Capturas: `node tools/shot.mjs chrono` (também `chrono2`, `chrono3`, `chronoX`).

---

## 12. Mestre do Compasso (aposentado)

Aposentado na versão final (arquivo/aposentados/drum/).

---

## 13. Sucateira (aposentado)

Aposentado na versão final (arquivo/aposentados/scrap/).

---

## 14. Mestre dos Portais (`gate`, motor 4.5, versão final)

O Porteiro do Avesso: alto e magro, quepe alto de pala dura, libré curta com duas fileiras de botões de latão, fraque de duas caudas até a panturrilha, luvas brancas e máscara oval preta com uma fechadura recortada por onde sai luz. A Chave-Mestra (arma `spear` curta: o palhetão é a ponta, o anel é o cabo) descansa no ombro na guarda. O molho de chaves (corrente, argola e sete chavinhas), a jugular do quepe e as duas caudas do fraque (`PhysRope` de 7 nós cada, em `draw-gate-rig.js`) são aparelho físico. Arquivos: `src/fighters/gate.js`, `draw-gate*.js`, `src/moves/gate*.js`, `src/fx/gate*.js`, `src/audio/sfx-gate.js`. Prefixo `prt`.

**Mecânica: Portas do Avesso e Momento.**
- **Portas.** Ele destranca portas no chão (alçapão), na parede, no teto (escotilha) e de pé no palco, no máximo duas (`F.prtDoor`). Cada uma aquece 18 quadros e vive 480. Porta nova fecha a mais velha. Sozinha, a porta fica fechada; com duas, o par abre (Dia e Noite).
- **Travessia.** Quem cai ou voa por uma boca sai 30 fora da outra, com a mesma velocidade girada (tabela da ficha) e piso de 520 na normal. São 4 travessias por voo; na quinta a porta tranca. Saída a mais de 900 do outro lutador também tranca a porta.
- **Momento** (do corpo do rival, `prtV`). Cada travessia soma: `min(3600, max(prtV, |v|) + 260)`. Sem travessia, depois de 20 quadros cai 8 por quadro. Zera quando o rival pousa.
- **Rebatida.** Golpe dele em rival com Momento acima de 700 ganha dano. Nos golpes de Rebatida (HU, JH e os finais de combo) o bônus é `min(110, (Momento − 700) × 0,045)`, o rival quica na parede e é empurrado com o Momento. O Momento zera no acerto. A travessia sozinha não dá dano.
- **Contrajogo.** Golpe ativo do rival na fechadura arromba (fecha) a porta. Ficar 45 quadros de pé sobre um alçapão o tranca. O Porteiro lançado ou derrubado perde o par. Golpe único de 60 ou mais nele fecha a porta mais velha.
- **O Porteiro também atravessa,** mas só no Mergulho na Porta (SF), no Pisar no Alçapão (JSD) ou caindo a 900 ou mais.
- **HUD.** Acima do rótulo: as duas plaquinhas (apagada, aquecendo, aberta com o céu dentro, trancada com cadeado, filete com a vida da porta) e o velocímetro do Momento do rival (marca dos 700 e o bônus da próxima Rebatida). Rótulo: SEM PORTAS / PORTA SEM PAR / PAR ABERTO / TRANCADA / MOMENTO x.xk / REBATIDA (pronta em HU ou JH, ou +N logo depois de uma).

| Entrada | Golpe | O que faz |
|---|---|---|
| leve | Toque de Anel › Palhetão › **Molho de Chaves** (LC) | sequência neutra |
| pesado | **Arrombo** (70) | |
| → pesado | **Ferrolho** (72) | |
| ↑ pesado | **Rebatida** (58) | anti-aéreo que cobra o Momento |
| ↓ pesado | **Gancho no Tornozelo** (54) | engancha o tornozelo; se houver alçapão embaixo, o rival cai nele |
| ← pesado | **Batente** (62) | giro de costas com o anel; o contra-giro traz o rival para 90 |
| chute | Sola de Porteiro › Sola Dupla › **Címbalo de Folhas** (KC) | |
| no ar | Chave Caída (L), **Tesoura de Fraque** (K), **Rebatida no Ar** (H) | |
| no ar ↓ | Chave Pendurada, Martelo da Fechadura, Pisão de Soleira | |
| especial | **Chave Lançada** | arremessa a chave girando. Acerta: 34 e um alçapão aos pés do rival. Crava na parede: porta na parede. Cai: alçapão onde cair |
| → especial | **Mergulho na Porta** | corre de chave em riste. Cruzando uma porta aberta dele, mergulha e sai pela outra já batendo (Saída do Mergulho). Sem porta, é um aríete de dois acertos |
| ↓ especial | **Alçapão** | crava a chave 140 à frente e gira: abre um alçapão. A ponta acerta baixo |
| ↑ especial | **Escotilha** | anti-aéreo invulnerável no começo, dois acertos que lançam; depois a chave abre a escotilha acima dele |
| ← especial | **Porta de Pé** | bate uma porta 90 atrás dele, de boca virada para ele; a batida acerta quem estiver atrás |
| especial no ar | **Chave em Mergulho** | chave a 45° para baixo: alçapão onde cravar |
| ↓ especial no ar | **Pisar no Alçapão** | mergulho reto. Sobre um alçapão dele, entra e sai pela outra porta batendo (Saída do Alçapão). Sem porta, quica o rival no chão |

**Sequências e combos fluidos.** Os dez finais usam portas de bolso: um par efêmero de 40 quadros, fora de `F.prtDoor`, que só o rival atravessa pela mesma função da travessia. Cada travessia rende Momento, e o final cobra a Rebatida. Dano base: leve de 110 a 135, chute de 125 a 150.

| Sequência | Final | O que acontece |
|---|---|---|
| leve ×3 | **Molho de Chaves** | anel, haste, palhetão; a quarta enfia a chave no peito como numa fechadura e gira |
| → leve ×3 | **Porta Giratória** | quatro folhas batem em volta dele e cospem o rival na parede |
| ↓ leve ×3 | **Rolha** | afunda num alçapão e sobe do outro como rolha, direto na Rebatida |
| ↑ leve ×3 | **Elevador** | três voltas de alçapão e escotilha, um tapa de chave por volta |
| ← leve ×3 | **Porta dos Fundos** | sai voando contra as costas dele, que faz meia-volta e rebate (termina do outro lado) |
| chute ×3 | **Címbalo de Folhas** | cinco chutes, cada um com uma folha que bate; a última porta cai em cima |
| → chute ×3 | **Corredor** | dois pares de portas de pé em fila; sai contra a parede |
| ↓ chute ×3 | **Alçapão do Palco** | cai no alçapão e despenca da escotilha no calcanhar dele |
| ↑ chute ×3 | **Céu Aberto** | pisa para dentro do alçapão e sobe em tesoura ao encontro |
| ← chute ×3 | **Porta na Cara** | vai por uma porta atrás dele e volta pela outra direto na folha que bate (termina do outro lado) |

**Supremo: A Casa de Mil Portas** (`CINE.prtHall`, 300 quadros, 290 de dano mais até 40 de Rebatida):
- **0:** ele gira a chave no ar e a tela se fecha numa fechadura de luz em volta dele.
- **30:** a fechadura abre num corredor sem fim de portas em perspectiva, e o rival despenca pelo primeiro alçapão.
- **80 a 200:** cinco travessias rebatidas (30, 32, 34, 36 e 38 de dano). A cada saída o céu troca entre Dia e Noite, as linhas de velocidade crescem e o Porteiro já está na porta seguinte. Plano conjunto: os dois inteiros.
- **220:** as portas batem em cascata, da mais longe para a mais perto. **230:** o Momento que o rival tinha no começo vira dano extra.
- **244:** o rival sai da última escotilha dentro da fechadura da chave erguida. **256:** a chave gira, CLAC (110).
- **Fim:** uma porta fechada com luz por baixo, no fundo da cena, com os dois na frente dela. As portas dele fecham.

**IA** (`AI_PLUS.gate` e `prtAiHook`): abre o par com a chave e a escotilha, põe alçapão sob o rival lançado, mergulha no próprio alçapão e espera na saída com a Rebatida quando o Momento do rival passa de 1200.

---

## 15. Chapeuzinho Verde (`hood`, motor 4.5, versão final)

Personagem original do autor, a partir do guia *Chapeuzinho Verde, a Herdeira da Lua Esmeralda*. Motor 4.5, prefixo `chv`, sem arma física: o rig usa `sigil` (`aux` 0 chama de folhas, 1 trepadeira, 2 crescente, 3 círculo rúnico, 4 lírio dourado). Peças físicas (`draw-hood-rig.js`): a capa em sino (`look.cloth` 6×12) fica num cone por coluna e só abre no giro e no dash. Os seis cachos (`PhysRope`) andam juntos numa massa ondulada com ponta em espiral e nunca cobrem o rosto. Há ainda a trança curta com três contas e folha, os três frascos do cinto (o líquido mostra a recarga), o medalhão de meia-lua e a Amora, a gata preta. Ela não é invocação: senta junto do eco vivo, corre para a cúpula e se esconde na capa.

**Mecânica — O Amor que o Tempo não Apaga.** Quando ela **protege**, nasce um **eco de lembrança** 34 atrás dela, na altura do joelho. Proteger é bloquear golpe de 12 ou mais, aparar, ter a Custódia absorvendo um golpe (o primeiro de cada conjuração), prender com as Raízes o rival que vinha na direção dela ou curar de fato com o Florescer. Encurralada, o eco nasce entre a parede e o calcanhar. A espera entre ecos é de 30 quadros, com no máximo 2 vivos e nenhum com o medalhão instável. O eco que vive 150 quadros (60 se nasceu de aparo) voa até o medalhão e vira **fragmento** (até 5). O rival **despedaça** o eco quando qualquer golpe ou projétil dele cobre o eco, ou quando ela leva um golpe limpo com o eco a até 140 ("falhou em proteger"). O rival ganha +8 de barra. Sob a Custódia, quem paga o golpe é a cúpula. Com 5 fragmentos há duas saídas:
- **Floração:** o próximo especial sai com o efeito especial do guia e zera os fragmentos.
- **Oferenda à Árvore:** ↓ pesado. São 40 quadros vulnerável, enquanto as raízes da Árvore Primordial sobem pela terra em volta dela. Ela crava uma **lua negra** no medalhão (máx. 2 por round; cada uma alonga as recargas em 15%) e vira a **Herdeira do Eclipse** por 480 quadros.

Na Herdeira:
- os especiais saem na versão Eclipse, com +15% nos feitiços;
- o rival a até 220 fica lento (0,8);
- as marcas que ela põe valem dobrado em todo consumo;
- ela recupera 1 de vida a cada 20 quadros;
- no fim, a explosão consome as marcas (18 por valor + 10), e o medalhão fica instável por 300 quadros (sem ecos, sem Floração, Custódia com metade da vida).

**Marcas esmeraldas** (até 3, 360 quadros): postas pela Lâmina, pela Receita da Avó e pelos Vagalumes do Morro. O pesado segurado consome (+10 por valor). **Medalhão:** uma vez por round, a voz da avó recusa o golpe fatal ("Não tenha medo, minha pequena Lua."). A vida volta, ela ganha 40 quadros de invulnerabilidade, os fragmentos zeram e o medalhão fica instável.

**Especiais** (normal · Eclipse · Floração · recarga):
- esp **Lâmina do Luar Verde** — crescente prata-verde, 880 u/s, alcance 520, em arco como a lua, atravessa o rival; 32 e 1 marca · negra, para no fim e volta (26 + 22, 2 marcas) · explosão esmeralda que consome as marcas · 72.
- → esp **Passos Entre Folhas** — vira folhas e reaparece junto do eco vivo ou da cúpula (até 300) ou 200 à frente · as folhas cortam (3×10) · cura 20 e anel de lírios · 170.
- ↓ esp **Raízes do Juramento** — de trás dela, em arco por cima, cravam à frente (160–260): 14 + 22 baixo e prendem os pés (0,15 por 90; pular arranca); cada eco vivo lança mais um arco · três arcos (12+12+26), preso 120 · preso 150, alcance 120–300 · 250.
- ↑ esp **Maré Crescente** — onda de luar (sem água) que sobe: anti-aéreo, 18 + 30, lança · quebra para baixo (34, `gb`) · +40 de vida se acertar · 220.
- ← esp **Custódia da Lua Verde** — cúpula de vidro verde (r 74, 80 de vida, 180 quadros) que absorve golpes e projéteis com ela dentro e fora de golpe de corpo; racha em três estágios · anda com ela, 120 de vida · 300 quadros e 140 de vida · 360.
- ↓ pes **Florescer da Memória** — lírios em volta: cura 30 em 60 quadros (45 abaixo de 35%), limpa lentidão e selo, 12 + 18 baixo; teto de 120 por round; com 5 fragmentos vira a Oferenda · 420.
- ← pes **Sino de Veludo** — a capa abre em sino e fecha: contra-giro, 30, `pullTo` 90.
- ar esp **Chuva de Pétalas** (3×12; Eclipse: 5 negras que marcam; Floração: estouram) · ar ↓ esp **Folha que Plana** (desce em zigue-zague guiável e pousa com o calcanhar: 34 + lírios).

**Golpes de corpo:** `L1` Palma de Folha · `L2` Lírio de Revés · `H` Círculo Rúnico (segurável; consome as marcas) · `HF` Fio de Luar · `HU` Galho Erguido · `HB` Sino de Veludo · `K` Bota Atada · `KD` Rasteira de Musgo · `KF` Bota no Riacho · `KU` Calcanhar à Lua · `KB` Coice de Bota · `LF` Pedra da Trilha · `LU` Vagalumes · `LD` Toque de Cogumelo · `LB` Volta do Capuz. No ar: `JL` Folha Solta, `JK` Bota ao Vento, `JH` Página do Grimório, `JLD` Pena de Coruja, `JHD` Meia-Lua ao Chão, `JKD` Bota no Musgo. Segundas etapas: `L2`, `LF2` Pedra Seguinte, `LD2` Chapéu de Cogumelo, `LU2` Enxame de Vagalumes, `LB2` Puxão de Capuz, `K2` Bota Trocada, `KF2` Respingo de Riacho, `KD2` Musgo que Escorrega, `KU2` Segunda Lua, `KB2` Coice de Volta.

**Dez combos fluidos** (combos não geram ecos):
| id | nome | coreografia | fim | total |
|---|---|---|---|---|
| `LC` | Receita da Avó | três ervas jogadas, ela mexe o ar como colher de caldeirão e uma bolha verde estoura | 1 marca | 92 |
| `LCF` | Ponte de Pedras Lunares | avança pisando em pedras de meia-lua que acendem; a última vira crescente e arremessa | `wb` | 110 |
| `LCD` | Anel de Fadas | toques baixos fazem brotar cogumelos em volta; ele tropeça e cai sentado | `kd` leve | 96 |
| `LCU` | Vagalumes do Morro | os vagalumes o erguem devagar; palmas, e eles viram uma constelação de três estrelas | 3 marcas | 104 |
| `LCB` | Travessura de Amora | Amora some numa fresta e reaparece atrás dele com um miado; a guarda dele racha em folhas e ela entra pela frente | hitstun 34 | 100 |
| `KC` | Botas da Floresta | cinco chutes com a capa abrindo em sino a cada giro; anel de meias-luas no fim | lança | 118 |
| `KCF` | Cervo de Luar | o cervo espectral corre ao lado; as galhadas carregam o rival rente ao chão | `kd` longe | 112 |
| `KCD` | Laço do Juramento | rasteira; uma raiz prende o pé e ela o puxa de volta como corda | `pullTo`, preso 40 | 98 |
| `KCU` | Salto de Amora | calcanhar que lança; Amora salta da barra da capa, usa o joelho da dona de trampolim e cai sobre ele | `gb` | 116 |
| `KCB` | Caminho Escondido | a Raposa Branca dá uma volta nele e deixa um anel de folhas e luar; o coice o manda para dentro e ele se perde | fica de costas | 104 |

**Supremo — Eclipse da Décima Quarta Lua** (`CINE.chvEclipse`, 300 quadros):
- f0: ela ergue o medalhão.
- f20: a ampulheta de Néria surge ao fundo e a areia para (o rival em câmera lenta).
- f40: as treze luas da Floresta se alinham e se apagam uma a uma, e sobe a décima quarta, negra, de anel esmeralda.
- f80: plantas impossíveis sobem pelo rival (3×16).
- f116: os espíritos esquecidos fazem guarda em volta dela: o urso rugindo, o cervo de galhada, a coruja batendo as asas, a dama da floresta de coroa de galhos flutuando acima dela e duas arqueiras de capuz, as únicas que disparam (4×12).
- f170: a segunda íris acende nos olhos dela.
- f190: a Primeira Bruxa abre os olhos dentro da lua negra.
- f206: o anel esmeralda desce, cerca o rival e aperta (2×32).
- f250: a explosão final de energia lunar (104, `gb`).

Total de 264, mais 12 por fragmento e 14 por valor de marca (as marcas da Herdeira contam dobrado). Os fragmentos são consumidos. Depois, ela vira Herdeira por 480 quadros e crava +1 lua negra, se houver vaga.

**Vida:** 770 (a ficha pedia 830; a integração baixou para pôr a taxa de vitória dentro de 40–60%, §60).

Arquivos: `src/fighters/{hood,draw-hood,draw-hood-rig,draw-hood-motion,draw-hood-extra}.js`, `src/moves/hood{,-special,-plus,-combos}.js`, `src/fx/hood{,-combo,-cine,-extra}.js` (o `-extra` desenha os espíritos do supremo), `src/audio/sfx-hood.js`. Testes: `tests/hood.test.mjs`, `tests/hood-view.test.mjs`. Equilíbrio próprio: `tools/equilibrio-hood.mjs`.

---

## 16. Monge do Vento (`wind`, motor 4.5, Ordem dos Monges): Rumo do Vento

Prefixo `vnt`, arma: o tessen (leque de ferro). Mastro de bambu nas costas com o cordão de bandeiras e o sino, mala no peito (`PhysRope`, em `draw-wind-rig.js`), selo 風 nas costas. Arquivos: `src/fighters/{wind,draw-wind,draw-wind-rig,draw-wind-motion,draw-wind-extra}.js`, `src/moves/wind{,-special,-plus,-combos}.js`, `src/fx/wind{,-combo,-cine}.js`, `src/audio/sfx-wind.js`. Testes: `tests/wind.test.mjs`. Equilíbrio próprio: `tools/equilibrio-wind.mjs [partidas por lado] [semente] [nível]`.

**Mecânica: Rumo do Vento.**
- **Estado.** `F.vntRumo` (+1 sopra para a direita do mundo, −1 para a esquerda) e `F.vntForca` (0 a 12). O round começa com Força 3 e o rumo para o rival.
- **Sopro.** Cada acerto sopra `out` (empurra), `in` (puxa) ou `up` (ergue). A direção vale no mundo, como a `dir` do motor; no projétil, conta o sentido do voo.
- **A favor** (sopro igual ao rumo, acerto limpo): Força +1. Pesado, especial de corpo e combo fluido dão +2. Vale uma vez por golpe.
- **Virada** (sopro contrário): o rumo inverte e a Força cai para max(1, ⌊F/2⌋). Com Força 5 ou mais e sem recarga, sai o **Vento Cruzado**: +2 × Força de dano, +8 de atordoamento, o rival rodopia (`vntSpun`), recarga de 120.
- **Vela.** A favor do vento, no dash, no recuo, no dash aéreo e nos quadros de avanço dos golpes, ele anda Força × 12 u/s a mais; correndo, Força × 6.
- **Contravento.** Todo projétil livre, dos dois donos, acelera a favor (até 880) e emperra contra (até ×0,6).
- **Desgaste.** Depois de 180 quadros sem acertar, perde 1 a cada 90, até chegar a 3. Cada golpe que leva tira 1 (pesado ou especial, 2); o supremo do rival zera. Em 0 fica em **Calmaria**: sem Vela e sem Contravento.
- **Faixas de Beaufort** (nome e desenho): Calmaria, Brisa, Vento Fresco, Ventania, Tempestade, Furacão.
- **No corpo.** O mastro de bambu nas costas verga 0,4° por ponto de Força para o lado do rumo. O cordão de bandeiras com o sino sai 60 a 140 u para fora da silhueta do lado do rumo, andando, correndo ou no dash. O tronco tomba 4° + 0,5° × Força para o rumo.

**Especiais.**
| comando | nome | o que faz | sopro |
|---|---|---|---|
| especial | Lufada do Tessen | lâmina de ar larga, 720 (a favor até 880, contra até 432, achatada e tremendo) | empurra |
| → especial | Estouro de Proa | avança 110 (a Vela soma) e abre o tessen no peito; com Força 9+ a favor, quica | empurra |
| ↓ especial | Ancorar | crava o tessen e aguenta um golpe; se segurar, Força +2 e o vento não cai; o tessen sai do chão (30; ancorado, 50 e quica) | empurra, nunca vira |
| ↑ especial | Meia-Lua do Tessen | anti-aéreo: arco de ferro a 45° à frente, sem subir | ergue |
| ← especial | Vela à Ré | abre o tessen atrás como vela, é soprado 200 para trás e solta uma Lufada curta | — |
| ↓ pesado | Varrida de Través | rasteira em dois tempos; com Força 6+, o segundo derruba | empurra |
| ← pesado | Bordada | passo para trás e corte de revés que puxa um pouco; a Virada de meia distância | puxa |
| no ar, especial | Asa de Ferro | lâmina de ar curta e recuo | — |
| no ar ↓ especial | Âncora que Cai | desce reto de ponta; no chão o tessen abre e solta a rajada rasteira só para o lado do rumo | — |

**Combos fluidos** (cada um é uma manobra de vela; dano medido com Força 3, sem o bônus do Vento Cruzado).
| combo | nome | dano / acertos | o que acontece |
|---|---|---|---|
| LC | Três Aberturas | 118 / 3 | combo neutro de leves |
| LCF | Vela Cheia | 132 / 4 | o vento o leva 260 e corta quatro vezes; o último arremessa (empurra) |
| LCD | Quilha Rasante | 116 / 3 | desliza de joelho como um casco; dois baixos e o calcanhar que sobe (empurra) |
| LCU | Pipa | 120 / 4 | o rival preso num fio de vento, dois puxões e o corte de cima (ergue) |
| LCB | Barlavento | 118 / 3 | bordeja contra o vento: três revezes recuando, a sucção traz o rival (puxa; deixa o rumo para o monge) |
| KC | Nove Lâminas | 138 / 5 | cinco chutes riscam lâminas açafrão que viram um tessen gigante (empurra) |
| KCF | Bolha de Pressão | 138 / 4 | três chutes comprimem uma bolha de ar e o quarto a estoura (empurra) |
| KCD | Lâmina Rasa | 134 / 3 | o tessen deitado levanta uma folha de ar e o pisão crava (empurra) |
| KCU | Rajada de Través | 138 / 4 | joelho, dois chutes subindo e o voador horizontal (empurra) |
| KCB | Esteira de Popa | 134 / 3 | dois giros de costas sugam o rival até 70 sem cruzar e o coice o devolve (a Virada dentro do combo) |

Todos têm `cancel: ['X']`; o último acerto é `big: 2`.

**Supremo: Cavalo do Vento** (`CINE.vntLungta`, 300 quadros).
- **Abertura.** Ele crava o tessen e junta as mãos. O cordão se solta da verga e vira cinco cordões finos de bandeiras no alto do céu.
- **Céu de altitude.** Limpo e seco: azul alto, luz âmbar rasante, picos nevados, poeira correndo no rumo.
- **Quatro rajadas.** Cada uma vem de um ponto cardeal e enrola no rival um pano da cor da bandeira: Leste, azul (quadro 60, 26); Sul, vermelha (92, 30); Oeste, branca (124, 34); Norte, verde (156, 38).
- **O cavalo.** De 170 a 230 o Cavalo do Vento se forma com bandeiras e poeira e vem a galope do fundo para a câmera. Tem pernas articuladas, crina e cauda de fitas e a joia de fogo no lombo. No quadro 230 passa translúcido por dentro do rival e se desfaz em bandeiras.
- **Dano.** O toque que conecta vale 6 e o golpe final vale 134 (`wb`, `big`, `impactFrame` de 3 quadros). Total: **268**. Mais 4 por ponto de Força que havia antes, até +48. O bônus entra no quadro 230 como acerto de cinemática: soma no contador de dano e não nocauteia; o nocaute fica para o golpe final. (A ficha previa final 140 sem abertura; a implementação usa abertura 6 + final 134, mesmo total.)
- **Depois.** Rumo do monge para o rival, Força 6.
- **Câmera.** Abre; nas rajadas, plano conjunto (o monge inteiro embaixo, o rival torcido em cima); fecha no cavalo.

**Equilíbrio.** IA contra o elenco no nível normal: 51,0%, 55,7% e 50,7% em três sementes (888 partidas no total, `tools/equilibrio-wind.mjs`).

## 17. Carcereiro do Inferno

Motor 4.0, com correntes físicas (`weapon: 'chains'`, gancho na mão da frente, bola de ferro na de trás), manto, saiote e avental de pano (`look.cloth`), molho de chaves numa `PhysRope` e o aparelho `IfRig` (`draw-ifgear.js`).

**Mecânica: o Grilhão** (`moves/infernal-chain.js`, estado na simulação). Preso, o oponente fica na ponta de uma terceira corrente, que sai do cinto e é desenhada de verdade: frouxa, cai no chão; esticada, fica reta e esquenta.

- **Elos** (`O.ifLinks`, até 4): prender forja o primeiro e cada golpe de corrente (`fx` `hellChain` ou `abyssChains`) em quem está preso forja outro. Cada elo tira 40 da corrente (300 a 140), devolve 36 quadros e fecha um aro no corpo do preso (cintura, pescoço, pulso, tornozelo). Com 4, a **Sentença**: ele anda a 72% da velocidade.
- **Tensão** (`F.ifStrain`, 0 a 100): com a corrente esticada, o grilhão gasta o dobro (é assim que se foge) e a tensão sobe 1,5 por quadro. Ela fica no carcereiro e entra no puxão.
- **Ricochete:** arremessado acima de 380 u/s contra o fim da corrente, o preso volta como de uma parede, uma vez por combo, e rende 24 de tensão (gancho genérico `onTaut` em `chainTether`).
- Golpear o carcereiro solta tudo. HUD: tira de tensão, quatro elos e o rótulo (`hudDraw`, `hudLabel`).

| especial | **Gancho Infernal** | Lança o gancho; se fisgar, arrasta e prende (1 elo). |
| → + especial | **Serra Infernal** / **Voo pela Corrente** | Solto: a serra que avança. Preso (`SFR`): voa pela corrente até ele com as duas botas e gasta um elo; sem elos, solta. |
| ↓ + especial | **Correntes do Abismo** / **Âncora do Abismo** | Solto: a fenda que prende. Preso (`SDR`): sem bloqueio, lança quem está no chão e crava quem está no ar, com 11 de dano por elo. |
| ↑ + especial | **Pilar de Correntes** | Anti-aéreo que prende. |
| ← + especial | **Puxão do Grilhão** | Preso: traz de qualquer distância, sem bloqueio; 7 de dano por elo e 0,14 por tensão. Com 3 elos ou 70 de tensão, sai em brasa. Solto: o gancho gira e puxa quem está perto. |
| no ar: especial / ↓ + especial | **Gancho Aéreo / Brasas do Abismo** | Gancho em diagonal que prende; três gotas de ferro em leque. |
| supremo, com barra cheia | **Condenação Eterna** | O gancho cruza a arena. Preso, não se bloqueia e segue a altura dele; cada elo soma 14 de dano. |

Combos fluidos (`ifGrip`, `ifYoYo` e `ifStay` seguram o oponente na corrente). Leve: `LC` Oito do Carrasco (o fecho prende e ricocheteia), `LCF` Marcha dos Condenados (corre com ele no gancho), `LCD` Âncora no Chão (arranca as canelas, pisa, bola do alto), `LCU` Hélice do Inferno (sobe pela corrente), `LCB` Pêndulo do Abismo. Chute: `KC` Ciranda de Ferro, `KCF` Voo Acorrentado (dois voos pela corrente), `KCD` Pisa-Corrente (ioiô preso no chão), `KCU` Ioiô do Inferno (ioiô no ar), `KCB` Roda do Condenado.

Capturas: `node tools/shot.mjs infernal` (também `infernal2`, `infGrilhao`, `infRico`, `infHud`, `infX` e `infFilme:<golpe>:<passo>`, quadro a quadro).


## 18. Crown

Motor 4.0 (`engine: 4`). Feiticeira contida: capuz fundo com o rosto em sombra, a coroa partida de três pontas na testa do capuz e uma capa roxa enorme de pano físico. Sem arma: a arma do rig é `sigil` (`pl`/`pa` colocam a junta do feitiço a partir da mão da frente; `aux` escolhe a forma: 0 orbe, 1 tentáculo, 2 asa cortante, 3 mão de sombra, 4 a ave). Leves e pesados são da telecinese (`tk` no acerto); chutes são do corpo. Nos combos fluidos, `crwGrip` prende o oponente no ponto da energia da pose.

A capa são três camadas de `look.cloth`, desenhadas célula por célula em `drawCrwCloak` (pano esticado pega luz, onde vira aparece o avesso). O aparelho `CrwRig` (`draw-crown.js`) as abre com a energia e pendura o resto no corpo físico: fitas e ponta do capuz em `PhysRope`, destroços e penas em `OrbitSwarm`, o fio que segura o preso (corda com as duas pontas presas). A ave (`CrwBird`, `draw-crownbird.js`) tem asas de dois ossos e penas que atrasam atrás do bater. As formas `crwPlume` e `crwSlab` são peças do Kairos (`fx/crown.js`).

**Mecânica: Contenção.** Tudo é estado da simulação, em `moves/crown.js`.

- **Emoção** (`F.crwE`, 0 a 100, tira abaixo do medidor, com as faixas marcadas): apanhar enche 0,13 por dano, bater 0,055 por dano, bloquear 1,4 por golpe. Depois de 300 quadros sem contato, baixa 0,03 por quadro.
- **Faixas:** a partir de 34 (TENSA) e de 67 (À FLOR DA PELE), a telecinese bate ×1,1 e ×1,22, a Mão de Sombra segura por 46 e 54 quadros (38 em CALMA), e os destroços voam mais depressa.
- **Transbordar:** em 100 a alma escapa. Uma onda de 42 de dano, sem bloqueio, arremessa quem estiver perto, e a ave caça sozinha por 330 quadros, mergulhando a cada 56 (26 de dano, bloqueável; só acerta no mergulho). Até ela voltar, Crown fica **VAZIA**: sem `SN`, `SF`, `SD`, `JS` e `JSD`, andando a 84%, e a emoção não sobe. Depois a barra volta a zero. O supremo chama a alma de volta na hora.
- **Destroços** (`F.crwPieces` no chão, `F.crwOrbit` em órbita, até 3): três por round, mais um a cada derrubada, até 5 no chão. O que o Arremesso erra cai e volta a ser destroço.
- **Mão de Sombra** (`O.crwHeldT`): o preso fica no ar a 138 dela. Golpes com `big` o soltam (menos os de `keepHold`); apanhar também.

| especial | **Mão de Sombra** | Agarra de longe e segura no ar. Emenda em `L1`, `K`, `H`, `HF`, `HU`, `SF` e supremo. |
| → + especial | **Arremesso Mental** | Atira o destroço da órbita; sem órbita, arranca o mais perto do chão (até 700), que sobe e vem de onde estiver; sem nenhum, rasga uma laje à frente. |
| ↓ + especial | **Recolher** | Do quadro 8 ao 44: −0,92 de emoção e +0,34 de medidor por quadro. No quadro 12 puxa os destroços ao alcance para a órbita. Apanhar nessa hora: 26 de emoção a mais. |
| ↑ + especial | **Ave que Emerge** | Anti-aéreo: a alma sai do peito por um instante. Invulnerável até o quadro 9. |
| ← + especial | **Passagem da Sombra** | Afunda na capa, atravessa o chão e sai atrás do oponente (recarga de 110). Invulnerável dos quadros 5 a 21. |
| ↓ + pesado | **Deixar Sair** | Varre embaixo; com 40 de emoção ou mais, gasta toda a emoção e solta a ave de propósito (110 quadros + 1,5 por ponto), sem ficar vazia. |
| no ar: especial | **Leque de Penas** | Três penas de sombra em leque. |
| no ar: ↓ + especial | **Mergulho da Ave** | Cai em diagonal com a ave à frente; quica se acertar. |
| ↑ segurado na queda | **Levitação** | A capa segura o peso (`stats.glide`). |
| supremo, com barra cheia | **Ave da Noite Sem Fim** | Ergue o oponente, três lajes o esmagam, a alma sai do tamanho do palco, atravessa o corpo dele cinco vezes, o embrulha nas asas e abre de uma vez (332 de dano). |

Combos fluidos. Leve: `LC` Mão que Não Solta (sacode e passa por cima da cabeça dela), `LCF` Arrasto das Penas (voa empurrando, a ave acerta no caminho), `LCD` Cova Aberta (crava duas vezes, o chão salta), `LCU` Céu Fechado (a ave bate por baixo até lançar), `LCB` Reflexo na Sombra (afunda e sai do outro lado). Chute: `KC` Peso do Silêncio, `KCF` Corredor de Penas, `KCD` Pedra sobre Pedra (uma laje sobe nas canelas), `KCU` Ave Ascendente, `KCB` Asa por Baixo (desliza pela própria sombra).

Ganchos usados: `onTick`, `modHit`, `onContact`, `onDefend`, `canStart`, `onStart` no `CHAR_DEFS`; `aiHook` em `AI_PLUS`; `look.hudLabel` e `look.hudDraw`. Capturas: `node tools/shot.mjs crown` (também `crown2`, `crownX`, `crownUnico`, `crownPerto`, `crownAve`, `crownLutas` e `crownFilme:<golpe>:<passo>`, quadro a quadro).


## 19. Monge Exorcista

Motor 4.0, com o shakujō (`rig.weapon: 'shakujo'`, alinhado à pose no impacto pelo `V3_AIM_WEAPONS`). O rosto fica num tengai (cesto de palha); manto, saia, talismãs da faixa e mangas são tecido com física, e o rosário, as tiras do bastão e o cordão da alma são `PhysRope` (`ExRig` em `draw-exorcist.js`). As almas presas orbitam a cabeça do bastão (`OrbitSwarm`).

**Mecânica: o rito em três tempos** (`moves/exorcist-spirit.js`, tudo estado da simulação).
- **Selar:** campo `seal` (`F.sealT`): sem especiais nem supremo. Selado que aperta especial recebe o aviso `exDeny`.
- **Expulsar:** campo `expel` no acerto (`L3`, `SB` e o último golpe de todo combo fluido). Em quem está selado, arranca a alma (projétil `exSpirit`, 8 s); em quem não está, só sela por 150 quadros. Enquanto a alma está fora, o selo não acaba e os golpes do monge fazem ×1,1.
- **Aprisionar ou recuperar:** nos primeiros 24 quadros ninguém a pega. Depois, se o dono encostar nela (de pé, sem estar apanhando), ela volta e leva o selo embora. Se um talismã, o rosário, o segundo pilar ou um golpe com `exCatch` (`SU`, `SD`, `SB`) a pegar antes, ela vira uma argola (`F.exRing`, até 3): 52 de dano sem bloqueio, selo de 180 quadros e 20 de medidor arrancado. Ela procura o dono sozinha, e mais depressa depois de 5 s. Recarga de 240 quadros (`F.exCd`) para expulsar de novo.
- **Argolas:** o próximo especial gasta uma e sai reforçado: `SN` três talismãs, `SF` alcança mais e sela por mais tempo, `SU` abre um segundo pilar sobre o oponente, `SD` sempre sela, `SB` expulsa sem selo prévio, `JS` e `JSD` soltam mais papéis. O supremo queima todas (24 de dano por argola) e prende a alma que estiver solta. HUD: rótulo ao lado do medidor (`look.hudLabel`) e as três argolas abaixo dele (`look.hudDraw`).

| especial | **Talismã de Selamento** | Papel reto que sela por 3,5 s e pega a alma. |
| → + especial | **Rosário Prendedor** | Laça, puxa e sela por 1,5 s; pega a alma. |
| ↓ + especial | **Barreira Sagrada** | Rebate projéteis, segura um golpe e revida selando; prende a alma que encostar. |
| ↑ + especial | **Pilar de Sutras** | Anti-aéreo em dois acertos; o segundo sela. Pega a alma. |
| ← + especial | **Círculo de Exorcismo** | Empurra em volta, expulsa quem está selado e pega a alma por perto. |
| no ar: especial / ↓ + especial | **Talismã Cadente / Chuva de Talismãs** | Papel em diagonal, ou três em leque. |
| supremo, com barra cheia | **Grande Selamento** | Revoada, tiras de papel, a alma arrancada e o 封 gigante (260 de dano, mais as argolas). |

Combos fluidos. Leve: `LC` Sutra Sem Fim (tapa que sela), `LCF` Procissão de Argolas, `LCD` Selo no Chão (tapa que sela), `LCU` Ascensão Sagrada, `LCB` Passagem do Peregrino (talismã na testa). Chute: `KC` Mandala de Chutes, `KCF` Peregrinação, `KCD` Machado do Monge, `KCU` Lótus Celeste (selo no terceiro chute), `KCB` Roda Sagrada.

Capturas: `node tools/shot.mjs exFilme:<golpe>:<passo>` (quadro a quadro), `exAlma` (o rito) e `exX` (o supremo).


## 20. Destiny

Mago-sacerdote dourado do motor 4.0 (`engine: 4`), com identidade própria dentro do jogo: elmo de falcão com visor em forma de ankh, coroa de duas penas retas e toalha listrada, capa longa de pano físico (`look.cloth`, a cor troca por vista). A arma do rig é `sigil`: `pl`/`pa` colocam o ponto do feitiço a partir da mão da frente; `aux` escolhe a forma (0 ankh na palma, 1 serpente de areia, 2 ankh monumental, 3 disco, 4 lança de sol). Leves e pesados são de ankh e de sol; chutes são do corpo. Nos combos fluidos `dtnGrip` prende o oponente no ponto do feitiço da pose. O aparelho (`DtnRig`, `look.attach` em `draw-destiny.js`) tem o enxame em órbita (`OrbitSwarm`), as fitas do cinto e a cauda do elmo (`PhysRope`) e os fios de sangue das mãos. A fileira de ankhs ou de stacks fica acima do medidor (`look.hudDraw`) e as ankhs em órbita mostram a mesma contagem.

**Duas formas, tudo estado da simulação (`moves/destiny.js`).** O campo `spell` no acerto diz o que é magia: 1 = de mão, 2 = feitiço de verdade (`stack` no último golpe dos combos de chute conta para os contadores sem curar).

- **Forma Dourada:** feitiço (`spell: 2`) que acerta soma uma **ankh de ouro** (`F.dtnAnkh`, até 6): cada uma deixa os feitiços 3% mais fortes e adianta o medidor. Levar o primeiro golpe de um combo derruba uma ankh, que cai no chão.
- **Pesagem do Coração** (`X`, barra cheia): com ou sem acerto, ele entra no **Lado Vermelho** (`F.dtnRedT`, 720 quadros), durante a própria chamada, que é a cena da transformação (balança, ouro rachando, quadro de impacto e a cor virando). Cada duas ankhs de ouro viram um stack. Se a serpente de sangue pegar, abre o Rito de Sangue (262 de dano no total) e soma mais 2 stacks.
- **Lado Vermelho:** as magias curam: 42% do dano de `spell: 2` e 18% de `spell: 1` voltam como vida (o `ls` do acerto). Cada feitiço de verdade que acerta soma um **stack** (`F.dtnStacks`, até 6, recarga de 14 quadros). Conjurar custa 10 de vida (nunca mata). As recargas andam em dobro. Chute não cura.
- **Fúria dos Deuses** (`XF`, o botão do supremo de novo): só no Lado Vermelho, com 6 stacks. Sai de golpe que conectou ou livre. Gasta os stacks, cobre o palco (`dtnFurySeal`), não se bloqueia (invulnerável escapa) e encerra a forma quando a cena acaba. A cinemática dura 456 quadros: noite dourada, seis deuses, disco solar caindo, 378 de dano no total sem contar a escala.
- **O preço** (`F.dtnPriceT`, 480 quadros): ao fim da forma, por tempo ou pela Fúria, ele perde 5% da vida (nunca morre disso), os feitiços ficam em 82%, não junta ankh e não pode transformar.

| comando | golpe | ouro | sangue |
| especial | **Ankh Arremessada** | Reta e pesada. | Procura o alvo e cura. |
| → + especial | **Travessia de Areia** | Vira areia, invulnerável, reaparece colado com um golpe de ankh. | A mesma, em sangue, e cura. |
| ↓ + especial | **Coluna de Hieróglifos** | Aviso no chão; prende por 54 quadros (`O.dtnPinT`). Bloqueada, deixa lento. | Coluna carmesim que cura. |
| ↑ + especial | **Disco de Rá** | Anti-aéreo: invulnerável na subida; um disco sobe em arco. | Disco vermelho que cura. |
| ← + especial | **Balança de Maat** | Absorve golpes e projéteis por 96 quadros (90 de força); cada peso vira ankh. | Cada peso vira vida. |
| ↓ + pesado | **Olho Sagrado** | O olho encara: 4 s de lentidão (`O.dtnEyeT`). | Olho vermelho que cura. |
| ← + pesado | **Praga de Escaravelhos** | A ankh dá a volta e quica na parede; sai um enxame rasteiro. | Enxame vermelho. |
| no ar: especial | **Ankh em Mergulho** | Ankh em diagonal; ganha altura. | Cura. |
| no ar: ↓ + especial | **Queda do Falcão** | Mergulho; no pouso, areia corre para os dois lados. | Cura. |
| ↑ segurado na queda | **Planar** | A capa segura o peso dele (`stats.glide`). | Igual. |
| supremo, com barra cheia | **Pesagem do Coração** | Transforma (ver acima). | — |
| supremo, com 6 stacks | **Fúria dos Deuses** | — | Ver acima. |

Combos fluidos, cada um com uma peça própria. Leve: `LC` Oferenda de Ouro (três ankhs cravam em volta dele), `LCF` Procissão do Sol (ankhs acesas no chão, lança de sol), `LCD` Sepultamento (areia que engole, tampa de sarcófago), `LCU` Barca de Rá (barca solar sob o oponente), `LCB` Travessia dos Mortos (rio de areia, troca de lado). Chute: `KC` Dança do Escaravelho (escaravelho de asas abertas a cada chute), `KCF` Galope de Sekhmet (garra da leoa), `KCD` Pilão de Ptah (machado que quica), `KCU` Voo de Hórus (asas enormes), `KCB` Balança Virada (a balança aparece no salto).

**Efeitos (5/12/2026).** Só apresentação; kit, tempos, caixas e sons iguais. A linguagem continua a mesma peça em duas cores
(ouro limpo e sangue com peso), agora em camadas: tinta fina por fora para ler em palco claro, metal com o reflexo preso ao
mundo (quando a ankh gira, a faixa clara corre por ela) e a luz por cima — miolo quase branco, halo dourado ou carmesim, poça
de luz no chão. A caixa de ferramentas fica em `fx/destiny-extra.js`: `dtnGlow`/`dtnLight` (sprites suaves do
`SpriteCache`), `dtnPool` (a luz no chão), `dtnGlint` (brilho de quatro pontas) e `dtnRaysAt` (coroa do sol), em canvas
pintados uma vez; `dtnMetal`, `dtnColumnGrad`, `dtnSunGrad` e `dtnBeamGrad` são gradientes criados uma vez no espaço da
unidade e reaproveitados com `translate/scale` (nada de gradiente novo por quadro, nada de `shadowBlur`);
`drawDtnAnkhLit` é a ankh da magia (a `drawDtnAnkhPal` continua sendo a do figurino); `dtnGlyphW`/`dtnGlyphLit` escrevem e
acendem os sinais (`setLineDash` para o traço que se escreve); `dtnHeat` é o ar tremendo de calor.
- Tempo de todo impacto: antecipação (os sinais convergem em espiral para a mão, `dtnGatherGlyphs`; a centelha
  `dtnFlash` no lançamento), contato (`dtnStar`: clarão em camadas, agulhas finas com tinta que se soltam para fora e o
  brilho de quatro pontas) e dissipação (anel de luz fino, ankhs de metal com risco de luz, brasas `PT.GLOW` que sobem e
  riscos `PT.STREAK`). O chute ganhou o arco da sandália (`dtnArc`). O fim dos combos fluidos (`dtnAnkhHuge`/`dtnBloodHuge`)
  pede o quadro de impacto nas cores dele (`DTN_INK_GOLD`/`DTN_PAPER_GOLD`, ou as do sangue).
- Areia com volume: nuvem larga atrás, poeira miúda na frente e grãos esticados pela velocidade (`dtnSand`); a Travessia
  é um rio de grãos em três profundidades; a onda do pouso tem crista clara e grãos voando; o Sepultamento, montes com a
  borda clara.
- Sol: coroa de raios girando em dois sentidos, disco com miolo quase branco fora do centro e borda âmbar, raios finos de
  tinta e a ankh em relevo; calor (`dtnHeat` e `Kairos.wave` pequeno no contato do sol e na Lança de Rá).
- Sinais que se escrevem e acendem em sequência: a ankh do chão (`dtnFloorAnkh`), o aviso e a Coluna de Hieróglifos (de
  baixo para cima), os anéis de quem fica preso, o Olho Sagrado (a sobrancelha, a gota e a voluta se escrevem e a íris
  acende), o céu e as colunas da Fúria, os sinais de Thoth.
- Lado Vermelho: gotas em lágrima esticadas pela velocidade que batem no chão e viram mancha (`dtnDrops`); os fios das mãos
  afinam e a gota da ponta incha; a serpente de sangue tem corpo que afina, dorso úmido e gotas pingando; todo acerto de
  sangue manda o fio que cura de volta ao peito dela (`dtnSiphon`, achado por `dtnFindRed`, que no espelho escolhe a do lado
  de onde veio o golpe). A transformação racha o ouro em linhas de luz que ficam vermelhas e inundam em volta
  (`dtnTurnBurst`); a Fúria termina com a cúpula de luz no chão (`dtnSunDome`).
- O que nunca muda: o efeito não passa de onde o golpe alcança (a lança e a serpente terminam no ponto do feitiço; os grãos
  e rastros vão só para trás; a coluna fica nos ±62 e nos 400 de altura da caixa).
Capturas: além das de antes, `destinyRubro` (pesados, chutes e aéreos no sangue) e `destinySelecao` (o boneco da seleção e o
grimório).

Arquivos: `fighters/destiny.js`, `fighters/draw-destiny.js`, `fighters/draw-destinybody.js`, `moves/destiny*.js`, `fx/destiny.js` (impactos e gestos), `fx/destiny-spells.js` (feitiços, peças dos combos, transformação), `fx/destiny-cine.js` (o panteão e o rito), `audio/sfx-destiny.js`. Os deuses e o céu se ajustam ao enquadramento (`dtnView`), senão a cabeça deles sai da tela. Gancho novo: `final.impact: { ink, paper }` no `CINE` escolhe as cores do quadro de impacto final (`src/v4/kairos.js`). Capturas: `node tools/shot.mjs destinyForma` (as duas formas lado a lado), também `destiny`, `destiny2`, `destiny3`, `destinyX`, `destinyFuria`, `destinyLutas`, `destinyCena` e `destinyFilme:<golpe>:<passo>:<distância>:<zoom>:<1 = sangue>`.



## 21. Constantino (`constantino`, motor 4.5, aba MERGIES, casa `beco`): Latim de Beco

Refeito do zero (ficha em `docs/refeitos/ficha-constantino.md`, aprovada em 5/12/2026). Prefixo `trq` / `TRQ`, glifo `咒`. O ocultista de beco
que nunca ganhou uma briga limpa: soca mal, chuta canela e vence na conversa. Latim de igreja dito com o cigarro no canto da boca e riscado
no ar com a brasa: uma palavra é um feitiço, duas em seguida são uma frase, que é outro. Alto, magro e curvado (`rig.scale 1.03`, `lw 14`,
`tw 17`, `hr 20`): sobretudo bege até o meio da canela, aberto na frente com camisa e gravata torta à vista, gola levantada, tufo loiro,
cigarro aceso com a fita de fumaça, uma mão no bolso. Traços próprios: o caderninho de recibos e o isqueiro de latão com o `咒`. Atrás dele,
três fantasmas sem rosto (os amigos que perdeu), só apresentação. `accent` branco de giz (`#e6dfcc`), brilho da brasa (`255,138,42`).
`hp 1060`, `walkF 252`, `walkB 240`, `run 640`, `jumpV 1290`, dois pulos, um dash aéreo.

**Arquivos.** `src/fighters/constantino.js` (definição, stats, poses, `fid.*`, entrada, vitória, reações do rival em `GENERIC_ANIMS`:
`trqXPreso`, `trqSalgado`, `trqGola`, `trqTonto`, `trqCego`, `trqApalpa`, `trqUmPe`, `trqTropeco`, `trqSentado`), `draw-constantino-rig.js`
(sobretudo em `look.cloth` com trava de 1,12× e amortecimento relativo, gravata, cinto e fumaça em `PhysRope`, brasa, tampa, chama e mechas em
`VecSpring`, os fantasmas), `draw-constantino.js` (corpo, mãos, isqueiro, rosto), `draw-constantino-extra.js` (fantasmas, a palavra no ar, os
13 ícones, HUD), `draw-constantino-motion.js` (perfil 4.5); `src/moves/constantino.js` (a mecânica, o trinco e a base), `-special.js`
(as sete palavras, `HD`, `HB`, tiros, `X`, `CINE.trqRecibo`, IA), `-extra.js` (as 13 frases e os postos), `-plus.js` (direções e aéreos
↓), `-combos.js` (sequências, dez combos fluidos e o cadastro); `src/fx/constantino.js`, `-extra.js`, `-combo.js`, `-cine.js`;
`src/audio/sfx-constantino.js`; `tests/constantino.test.mjs`; `tools/scenarios-constantino.mjs`. Aposentado (uma linha):
`src/fx/constantino-demon.js`.

**Mecânica: Latim de Beco** (estado no lutador, zera a cada round, só números e textos; igual nos slots 0 e 1).
- **Palavras.** Cada especial diz uma palavra e já é um feitiço. **Matérias** (com o quê): IGNIS (`SN`) e SAL (`SD`) no chão, FUMUS (`JS`)
  e AQUA (`JSD`) no ar. **Ordens** (para onde): VADE (`SF`), SURGE (`SU`), RETRO (`SB`). No primeiro quadro ativo a palavra fica no ar 80
  quadros (no ar o prazo espera o pouso), em giz-ouro que queima como pavio, com três setinhas e o ícone do que cada ordem faria.
- **Frase.** Ordem dita enquanto uma matéria paira (ou RETRO depois de VADE) fecha a frase: 4 × 3 + VADE RETRO = **13 frases**
  (`SIV SIS SIR SSV SSS SSR SFV SFS SFR SAV SAS SAR SVR`). Tudo se decide no `script` do quadro 1 (`trqDecide`): troca com
  `startMove(M, F, id, 0)`, cobra o cigarro uma vez e só grava a recarga do que saiu (o RETRO sozinho põe `F.cd.SB = 120`; frase com RETRO,
  não). Não fecha com a frase em recarga, sem cigarro ou fora do prazo (sai a ordem sozinha). A palavra **cai da boca** com golpe levado e
  com 10 quadros de defesa. **Combo fluido deixa uma matéria no ar**, de graça, no último quadro, valendo 100 quadros.
- **Cigarro** (`F.trqCig` 0 a 100, `F.trqLit`). Falar queima: IGNIS e SAL 8, FUMUS 10, AQUA 12; ordem 12 (RETRO 10); a que fecha frase
  custa 18 (VADE RETRO 20). Aceso, 1 a cada 40 quadros. Tragadas: frase que acerta +10, golpe devolvido +15, fim de combo fluido +8.
  **Outro Cigarro** (`HD`, 48 quadros): no 8 joga a bituca (`PROJ.trqBituca`, 18; apagada, 12) e vai a 0; no 34 acende e volta a 100;
  apanhou antes do 34, fica apagado. **Cadê o Fogo?** (`SNF`; no ar `JSNF`, Bolsos Vazios): especial sem cigarro apalpa os bolsos.
- **Quem Bate, Leva** (RETRO sozinho, maldição, não guarda). Sigilo de volta no peito do rival a até 160 u: 10 de dano e a marca, no acerto
  **ou na defesa** (`O.trqVoltaT = 150`). O primeiro golpe de corpo do rival que o acerta ou que ele defende **volta**: `min(dano, 60) + 18`,
  `stun ≥ 24`, com `TRQ_VOLTA_H`; ele ainda leva o golpe; tiro e supremo não voltam.
- **O que fica no palco.** Tiros `trqSigilo` (840 u/s), `trqCorre`, `trqAnel`, `trqOnda`, `trqAnelAr`, `trqBituca`, `trqFrasco`. Postos sob
  ou atrás do rival (`trqBaixo`, `trqSalJoelho`, `trqGola`, `trqGeiser`, `trqRoda`, `trqLaco`, `trqRespingo`): tiros de verdade com aviso de
  12 a 24 quadros, o rival lido só no `step` deles. Marcas de sal (`trqLinha`, `trqAtras`, mais o risco `trqRisco` que as deixa) no molde do
  `chrono`: `solid`, `x = 1e6`, dono = o rival. `noReflect` em todo `trq*`; `noClash` nos postos e na Onda. Apagar tiro do rival (Onda
  Benta, Risco de Sal) só com o filtro `trqTiroDoRival` (dono rival, vivo, sem `hold`, sem `solid`/`noClash`, ativo).
- **Simetria.** Decisões só com estado próprio; o rival é lido no `projStep` ou por `histAt(O, 0)`. A marca nova é anotada no combate e vale
  do quadro seguinte (`O.trqVoltaQ`); a volta é anotada no `onDefend` (`D.trqVoltaPend`) e aplicada pelo **trinco** (`PROJ.trqTrinco`, sem
  corpo, posto na frente da lista no `onTick`) no `projStep` do quadro seguinte: numa troca no mesmo quadro o resultado não depende do slot.
  A marca é consumida sem olhar a vida no meio do combate (quem decide é o trinco); rival invulnerável faz a volta esperar até 3 quadros e,
  passado isso, a marca volta para ele.
  O trinco também segura o rival nos combos (os roteiros só pedem). Nenhum `Math.random`.
- **HUD** (`look.hudDraw`, a régua do tamanho da da Iara, `B.w` × 10 K abaixo do medidor): o maço na base e o cigarro deitado que encolhe,
  com a brasa na ponta e as marcas de 18 (a frase) e 26; embaixo, o pavio da palavra no ar; o caderninho abre 45 quadros por cima quando
  uma frase acerta. `hudLabel`: `CIGARRO n`, `APAGADO`, `IGNIS…`, a frase, `MARCADO`. O `咒` do emblema vai em tinta (`look.glyphInk`).
- **A frase fecha** (`FXD.trqFunde`): os dois sigilos correm um para o outro e viram um selo grande de giz com borda tracejada; no
  instante em que fecham, luz, onda, tremor e o nome da frase em letras grandes, acima do selo e nunca na faixa do HUD de cima (sem
  lugar, ao lado do selo). Com o rival a menos de 260 u, e sempre no VADE RETRO, o selo vai acima e atrás dele, a 0,7×; no VADE RETRO
  some antes do quadro 18 (a palma na testa).

| comando | palavra | golpe | números |
|---|---|---|---|
| especial | IGNIS | **Chama na Mão** | 7/6/16; 16 + 22; custa 8 |
| → + especial | VADE | **Sigilo que Vai** | 12/2/20; `trqSigilo` 840 u/s, 44; custa 12 |
| ↑ + especial | SURGE | **Sobe, Coisa Ruim** | 6/8/26; invulnerável no início; 26 + 40, lança; custa 12 |
| ← + especial | RETRO | **Quem Bate, Leva** | 8/3/18; 10 e a marca (150); recarga 120; custa 10 |
| ↓ + especial | SAL | **Sal nos Olhos** | 9/4/18; 22, o rival esfrega os olhos; custa 8 |
| no ar: especial | FUMUS | **Anel Cadente** | 6/2/14; anel de fumaça a 45° para baixo, 28; custa 10 |
| no ar: ↓ + especial | AQUA | **Frasco Bento** | 6/20/10, termina no pouso; 34 e o respingo dos dois lados; custa 12 |
| ↓ + pesado | — | **Outro Cigarro** | 8/6/34 (ativo só o arremesso; as mãos em concha na recuperação); bituca no 8 (18), acende no 34 (100) |
| ← + pesado | — | **Os Que Ficaram** | 16/4/22; os fantasmas atravessam o rival (20) e a última matéria volta a pairar; recarga 360 |
| supremo | — | **Recibo Trocado** | abertura `X` (Aperto de Mão, 10/4/30) e `CINE.trqRecibo`, abaixo |

**As 13 frases** (aparecem na lista com `cmd`; a ordem que fecha custa 18).

| entrada | frase | golpe | recarga |
|---|---|---|---|
| esp › →esp | IGNIS VADE | **Fogo que Corre**: três línguas de fogo rente ao chão até a parede, a última derruba | 60 |
| esp › ↑esp | IGNIS SURGE | **Fogo por Baixo**: o anel de giz se fecha sob o rival e o fogo sobe | 120 |
| esp › ←esp | IGNIS RETRO | **Roda do Isqueiro**: a roda nasce atrás do rival e rola até ele, trazendo-o | 150 |
| ↓esp › →esp | SAL VADE | **Risco de Sal**: a linha fica 300 quadros e mata o tiro do rival que a cruza | 300 |
| ↓esp › ↑esp | SAL SURGE | **Sal até os Joelhos**: cristais prendem o rival no chão | 150 |
| ↓esp › ←esp | SAL RETRO | **Sem Volta**: o sal cai 110 u atrás do rival; recuar a pé por cima queima (26) e empurra para o Constantino; pular é livre | 300 |
| JS › →esp | FUMUS VADE | **Anel Rasteiro**: o anel rola rente ao chão e derruba | 60 |
| JS › ↑esp | FUMUS SURGE | **Anel na Gola**: o anel desce pela cabeça e ergue o rival pela gola | 180 |
| JS › ←esp | FUMUS RETRO | **Laço de Fumaça**: pega o rival pelas costas e o traz | 150 |
| JSD › →esp | AQUA VADE | **Onda Benta**: empurra e lava os tiros do rival | 90 |
| JSD › ↑esp | AQUA SURGE | **Gêiser Bento**: joga o rival para o alto | 150 |
| JSD › ←esp | AQUA RETRO | **Respingo na Nuca**: o rival cambaleia dois passos para o Constantino | 300 |
| →esp › ←esp | VADE RETRO | **Vade Retro na Testa**: agarra, palma na testa e grita o latim (20 + 80, sem defesa) | 180 |

Golpes de corpo (briga de bar): `L1` Jab de Bolso, `L2` Cotovelo Torto, `H` Soco com o Isqueiro, `HF` Ombrada de Porta, `HU` Queixo pra Cima,
`K` Pontapé de Calçada, `KD` Rasteira de Sapato Gasto, `LF` Passo e Tapa, `LU` Palma no Queixo, `LD` Soco Baixo de Briga, `LB` Puxa pela
Gravata, `KF` Joelhada de Porta, `KU` Chute de Tampa, `KB` Coice de Sobretudo; no ar `JL` Tapa no Ar, `JK` Sola de Sapato, `JH` Martelo de
Isqueiro, `JLD` Murro de Cima, `JHD` Mergulho de Sobretudo, `JKD` Salto no Capô.

Combos fluidos (cada um termina com uma tragada, +8, e deixa uma matéria no ar): `LC` **Anel na Cara** (o soco atravessa o anel de fumaça;
FUMUS), `LCF` **X no Peito** (três ombradas e o X de giz estoura; IGNIS), `LCD` **Roda de Sal** (o sal em volta dos pés e o puxão pela
gravata; SAL), `LCU` **Batismo no Ar** (a água benta na cabeça e o rival cravado no chão; AQUA, no pouso), `LCB` **Mão Leve** (passa por
baixo do braço e sai atrás com a carteira; SAL), `KC` **Pisão no Pé** (o rival num pé só e o isqueiro aceso no peito; IGNIS), `KCF` **Era
Uísque** (o frasco era uísque; AQUA), `KCD` **Sal na Ferida** (salga o rival sentado e chuta; SAL), `KCU` **Isqueiro no Ar** (o isqueiro
gira aceso e a tampa estala na cara; IGNIS, no pouso), `KCB` **Tropeço dos Mortos** (o rival tropeça nos fantasmas; FUMUS).

**Recibo Trocado** (`CINE.trqRecibo`, 300 quadros). O rival aperta a mão dele e a palma brilha em giz; a brasa risca três círculos e sobem
três credores inventados (o Agiota, a Viúva de Cinza, o Cão de Três Bocas), cada um com o recibo da alma dele. Ele abre o caderninho: quem
assinou foi o rival. Os três brigam pelo rival (22 + 22 + 26 + 30), fazem as pazes e o agarram juntos (60), arrastam-se para dentro dos
círculos e o chão fecha (110, `wb`); ele acende outro cigarro e queima a página. O palco escurece por trás dos corpos desde o quadro 20
e vira âmbar escuro no 170 (`FXD.trqXEscuro`); os credores têm 1,5× o tamanho do desenho, em três tons; `final.semFenda` e `final.impact`
em tinta e giz-ouro. **290** de base (276 com o `X` escalado no fim de um combo),
+2 por frase distinta que acertou no round (até 316). No 249 (`step` da cena) o cigarro volta a 100 e a palavra apaga.

**IA** (`AI_PLUS.constantino` + `trqAiHook`): `plan: 'poke'`, `range: 130`, `keep: 260`, `far: ['SF']`, `mid: ['SD', 'HF']`, `antiAir: ['HU',
'LU', 'KU']`, as dez rotas e as emendas `['L1', 'L2', 'SN', 'SF']`, `['LD', 'SD', 'SU']`, `['L1', 'L2', 'SD', 'SB']`. O gancho lê o rival com
o atraso do nível (`AI.seen`), fala palavra a palavra com `AI.plan` e nunca fala o que não pode pagar; matéria no ar: rival longe ou vindo →
VADE, parado ou bloqueando → SURGE, perto ou recuando → RETRO; FUMUS e AQUA de longe (300 a 560 u) fecham com VADE (o anel rasteiro e a
onda benta); VADE no ar vai buscar o VADE RETRO em quem não ataca; cigarro abaixo de 44 (40 nos níveis 7 a 9) com o rival longe ou caído →
`HD` (0,2 a 0,5 por round nos níveis 4 e 8).

Capturas: `node tools/shot.mjs trqVitrine` (também `trqCordas`, `trqMov:<andar|correr|freada|ko|virar>:<passo>`, `trqPulo:<passo>`,
`trqParado`, `trqGolpe:<id>:<passo>:<dist>`, `trqFluido:<combo>:<passo>`, `trqX`, `trqFrases`, `trqFrase:<id>:<passo>`, `trqMec`, `trqHud`,
`trqReacao`, `trqCenas`, `trqSilhueta`, `trqSelecao`, `trqLutas`; o genérico `motor45:constantino:tide`).


## 22. Iara das Marés

Motor 4.0 (`engine: 4`), prefixo `tde`. Manipuladora de água, ribeirinha, inspirada na Iara do folclore, sem cauda de sereia: pele morena com pintura de urucum e jenipapo, túnica curta encharcada (barra em `look.cloth`, rasgada e pesada), colares de conchas e cordões da cintura em `PhysRope`, braceletes, tornozeleiras, pés descalços. O cabelo é água de verdade: nove mechas em `PhysRope` que flutuam, ondulam e pingam. Globos d'água em `OrbitSwarm`, atrás e na frente do corpo, com bolhas que se soltam. Sem arma: a arma do rig é `sigil` (`pl`/`pa` colocam a ponta da água a partir da mão da frente). `aux` é a forma d'água na mão da frente e `nk` na de trás: 0 solta, 1 concha, 2 lâmina, 3 chicote, 4 globo grande, 5 leque, 6 fio de jato. Desenho em `draw-tide.js` e `draw-tide-rig.js`; efeitos em `fx/tide.js`, peças dos combos em `fx/tide-combo.js`, supremo em `fx/tide-mae.js`. Água sempre opaca: corpo azul-petróleo, contorno de tinta, brilho e espuma por cima.

**Mecânica: A Água se Conserva.** Tudo é estado da simulação, em `moves/tide.js`.

- **100 unidades por round**, sempre em um de dois lugares: no reservatório (`F.tdeHeld`, os globos) ou no chão (`F.tdeFloor`, 48 células de cerca de 42 de largura). Nada some. O que está no ar continua contado no reservatório, com a reserva em `F.tdeShots` (`tdeAvail` é o que ela pode gastar); ao terminar, cai no último ponto do projétil. Teste: soma exata em todo quadro de partidas inteiras.
- **O chão é um fluido 1D** (`tdeFluid`): um cano com inércia entre cada par de células (`F.tdeFlux`), acelerado pelo desnível e freado pelo atrito. Abaixo de `TDE_FILM` a água gruda e não escorre, e é isso que mantém a poça. Cada transferência sai de uma célula e entra na outra.
- **Andar na água:** ela vai até 134% (`moveK`) em água funda e bebe devagar a poça onde pisa (0,07 por quadro). O oponente anda a até 72% e o dash encurta. Quem apanha na água toma até 15% a mais.
- **Reservatório vazio:** `SN` (12) e `JS` (15) têm `water` e `canStart` recusa; a recusa aparece (`tdeDry`, tag SEM ÁGUA), a HUD avisa e uma seta marca a poça mais funda.
- **HUD:** `look.hudDraw` mostra uma régua com o nível do reservatório, a marca do custo do Jato e, abaixo, o quanto está no chão. `look.hudLabel` diz os dois números ou SEM ÁGUA. Os globos e a espessura do cabelo seguem o nível.

| comando | golpe | o que faz |
| especial | **Jato** | Custa 12. Reto, vira poça onde termina. |
| → + especial | **Vaga** | Varre a água de 11 células atrás a 5 à frente e empilha numa crista já correndo. O projétil só segue o pico e empurra (`tdeForce`) até a parede, onde volta solta. Dano 18 + 1,5 por unidade (até 132). Menos de 4 no chão: só um borrifo. |
| ↓ + especial | **Olho-d'Água** | Gêiser sob o oponente, dano 26 + 3,4 por unidade em volta dele (até 124). Menos de 3 lá: sai colado nela, fraco, gastando 6 da mão. |
| ↑ + especial | **Tromba** | Anti-aéreo com a água sob os pés (sete células), invulnerável no começo. Mais água, mais alto e mais dano; com pouca, completa até 8 da mão. |
| ← + especial | **Ressaca** | Recarga 210. Por 150 quadros o fluxo corre até ela e enche o reservatório. Arrasta quem está no chão molhado; ao chegar a menos de 128, acerta (30 + 0,55 por unidade recolhida, até 96). Apanhar corta o fluxo. No chão seco não arrasta. |
| ↓ + pesado | **Puxar o Fundo** | Rasteira que arranca até 24 do chão para o reservatório, com dano extra por unidade. |
| ← + pesado | **Cortina de Maré** | Chicotada que levanta uma parede d'água (10 de água, 2 de vida) que segura golpes e projéteis e desaba em poça. |
| no ar: especial | **Chuva de Gotas** | Custa 15. Cinco gotas sobre o oponente, cada uma vira poça de 3. |
| no ar: ↓ + especial | **Mergulho** | Caindo com 3 ou mais de água por perto, some na poça (`SR`, oculto) e sobe na água mais perto do oponente. No seco, só bate a cara. |
| supremo, com barra cheia | **Mãe-d'Água** | Puxa toda a água, afoga e desaba. 258 de base, mais 0,9 por unidade que estava no chão (até 90). Depois tudo cai: reservatório zero, palco alagado. |

Golpes de corpo: `L1` Tapa d'Água, `L2` Contragolpe de Ribeira, `L3` Chicote Curto, `H` Globo Esmagado (6 de água), `HF` Lança de Jato (4), `HU` Repuxo, `K` Pé Descalço, `KD` Rasteira de Lodo, `LF` Deslize de Margem, `LU` Gota que Sobe, `LD` Puxa-Perna, `LB` Recuo de Maré.

Combos fluidos: cada um com peça d'água própria e `spill` no último golpe (10 de água vão para o chão onde acertou). Leve: `LC` Chicote de Três Voltas (a corda enrola no corpo), `LCF` Tromba Deitada (cone horizontal que broca), `LCD` Poço sem Fundo (anel nos joelhos), `LCU` Coluna que Lança, `LCB` Parede que Atravessa (ela passa por dentro e empurra a parede). Chute: `KC` Redemoinho (gira o oponente no eixo), `KCF` Surfe na Crista (a onda sob os pés quebra na voadora), `KCD` Correnteza (o chão corre sob ele), `KCU` Cachoeira ao Contrário (cai para cima e despenca no fim), `KCB` Bolha Presa. Água aqui nunca congela.

**Mãe-d'Água** (`CINE.tdeMae`, 340 quadros): a água corre de volta; atrás dela sobe a onda, com ela de pé numa coluna; a parede fecha e engole a tela; debaixo d'água, raios de luz, cáusticas e bolhas (fundo em tela cheia e véu na frente, sem depender do Kairos); o oponente numa esfera de pressão; do escuro sobe a Mãe-d'Água (`TdeMother`: rosto com pintura e tiara, olhos fechados que abrem, cabelo em `PhysRope`, mãos de cinco dedos sobre a esfera); quatro apertos; a pressão esmaga, a esfera implode, o tsunami varre a tela e o nível do chão sobe até a água de verdade. O alagamento acontece em `tdeFloodRelease`, no primeiro passo depois da cinemática. Usa `Kairos.grade` azul, `shot`, `wave`, `impactFrame`, `blur`, `debris` (`drop`, `tdeShellBit`).

Ganchos do motor usados: `onTick`, `canStart`, `modHit`, `onContact`, `look.attach`, `look.hudLabel`, `look.hudDraw`, `aiHook`. A superfície é um efeito permanente (`tdeSurface`, em `back` e `front`) recriado por `frame.tide`. A IA chama a Ressaca ou anda até a poça quando seca, empurra a Vaga com poça atrás, sobe o gêiser sob quem está na água e guarda o supremo para o chão cheio. Capturas: `node tools/shot.mjs tide` (também `tide2`, `tide3`, `tideAgua`, `tideX`, `tidePerto`, `tideCena`, `tideLutas`, `tideFilme:<golpe>:<passo>`, `tideFluido:<combo>:<passo>`).


## 23. Senhor do Sono

Motor 4.0 (`engine: 4`), prefixo `sno`, id `dream`, cenário `abismo`. Entidade soberana do sono: muito alta e magra (`rig.scale` 1,16), rosto pálido sem traços, olhos que são dois pontos de estrela, elmo de osso liso com espinhas finas para trás, capa longuíssima, bolsa de couro de areia (`PhysRope`), gema violeta (`PhysRope`) e mariposas pálidas (`OrbitSwarm`). Criação própria: nada de máscara, tubo nem nomes de outra obra. A arma do rig é `sigil`: `pl`/`pa` colocam o ponto onde a areia se forma e `aux` escolhe a forma (0 nenhuma, 1 punhado, 2 mão, 3 lâmina, 4 mariposa, 5 onda). A capa são duas camadas de pano desenhadas célula por célula (`drawSnoCloak`): preta com um céu que corre por dentro e, onde o pano vira, índigo com constelações. O pano nasce transparente no `look.cloth` porque o desenho é próprio; abaixo de 95% de opacidade a capa vira uma peça só, para a malha não aparecer como grade. A barra e as mangas soltam grãos o tempo todo (`SnoRig.grains`: dois retângulos, sombra de tinta e grão, para ler em palco claro). **Atenção:** `look.robe` é lido pelo `draw.js` genérico; aqui os tons são `tun`, `tunHi`, `tunLo`.

**Mecânica: Sono e O Sonhar.** Tudo é estado da simulação, em `moves/dream.js`.

- **Sono** (`O.snoSleep`, 0 a 100, no oponente; tira abaixo do medidor dele, com o nome da faixa, e um olho sobre a cabeça que vai fechando): o campo `sleep` no acerto soma (metade no bloqueio). Depois de 150 quadros sem ganhar, baixa 0,02 por quadro. Acertar o Senhor do Sono tira 7 + 0,09 por dano.
- **Sonolento** (≥ 34): anda a 90% (`moveK`). **Pesado** (≥ 67): os comandos chegam de 1 a 3 quadros atrasados (`F.inDelay`, gancho em `stepMatch`; a IA passa pelo mesmo caminho). O aviso aparece na tira, sobre a cabeça e num texto ao entrar na faixa.
- **Adormecer** (100): assim que estiver livre e no chão, cochila de pé (estado `snoNap`, instalado na tabela `ST` na primeira vez) por até 90 quadros. Cada botão ou direção novos tiram 5 quadros, com mínimo de 26. Qualquer golpe acorda e o primeiro faz ×1,35. O Sono volta a 40 e fica 150 quadros sem subir (`O.snoWakeT`, DESPERTO na tira).
- **O Sonhar** (`F.snoRealmT`, 360 quadros): ↓ + pesado (`HD`) abre em quem está dormindo ou Pesado; fora disso `HD` é só uma varrida baixa. O Sono cai a 30 e não sobe durante o sonho (os atrasos somem: quem sonha joga limpo para poder reagir). Gravidade 70% para os dois (`grav`) e especiais em formato pesadelo (`P.o.night`). A apresentação (`FXD.snoRealm`) cobre o cenário com céu e areia, sem tocar nele; a faixa dos lutadores fica clara, porque eles são pretos.
- **Dano de Sonho:** no Sonhar os golpes dele fazem 35% de dano real e o resto vai para `O.snoDreamDmg`, a parte branca listrada na barra de vida. Se acordar sozinho, a reserva inteira vira dano (pode matar) e sacode. Se o oponente o **acertar**, o sonho quebra em vidro e só 50% é pago, sem atordoar quem quebrou. Bloquear não quebra.
- **Sem laço:** recarga de 780 quadros contada do fim do sonho, Sono a no máximo 30 e 150 quadros sem subir. O supremo também acaba com o sonho e cobra a reserva inteira.

| comando | golpe | acordado | no Sonhar |
| especial | **Punhado de Areia** | Nuvem em cone que fica no ar 150 quadros e soma 0,52 de Sono por quadro a quem atravessa. Pule por cima. | Nuvem maior, com mãos, que arranha (acertos pequenos). |
| → + especial | **Mariposa Dormideira** | Lenta, procura de leve; soma 30 de Sono. Um golpe a destrói. Até duas. | Maior, com caveira no dorso, acerta duas vezes. |
| ↓ + especial | **Areia que Engole** | Zona no chão: quem pisa anda a 58% e soma 0,36 por quadro. Quem pula não sente. | Maior, e os dentes de osso fecham uma vez. |
| ↑ + especial | **Redemoinho** | Anti-aéreo: coluna de areia, invulnerável no começo. | Mais larga, com vários acertos. |
| ← + especial | **Sair da Vigília** | Vira areia, invulnerável (recarga de 170), e reaparece atrás de quem está perto ou mais perto de quem está longe. | Deixa um duplo que explode onde ele estava. |
| ↓ + pesado | **Portão do Sonhar** | Abre O Sonhar (ver acima) ou varre embaixo. | Só a varrida. |
| no ar: especial | **Punhado do Alto** | Areia em diagonal, 10 de Sono. | Três em leque. |
| no ar: ↓ + especial | **Areia que Desce** | Mergulho; no pouso a areia corre para os dois lados. | Dunas maiores. |
| supremo, com barra cheia | **O Último Sonho** | Ver abaixo. | Cobra a reserva inteira antes. |

Golpes de corpo: `L1` Dedo que Aponta, `L2` Aceno de Manga, `L3` Bênção de Areia, `H` Mão Soberana, `HF` Decreto, `HU` Pálpebras Erguidas, `HB` Varrer da Capa, `K` Passo de Sonâmbulo, `KD` Rasteira de Areia.

Combos fluidos, cada um com peça própria (`fx/dream-pieces.js`), todos somando Sono. Leve: `LC` Mãos de Areia (duas mãos sobem do chão, uma terceira segura, o punho arremessa), `LCF` Onda de Dunas (surfa uma duna que cresce), `LCD` Afundar na Duna (o poço abre e a areia fecha), `LCU` Escada de Areia (degraus se formam no ar), `LCB` Porta Atrás de Ti (entra por uma porta e sai por outra). Chute: `KC` Ampulheta (cada chute a inclina, ela vira e arremessa), `KCF` Revoada (mariposas o levam e batem antes dele), `KCD` Peso das Pálpebras (uma pálpebra de areia do tamanho do palco esmaga), `KCU` Lua Crescente (uma foice de lua sobe com ele), `KCB` Sonâmbulo (atravessa o oponente e um duplo de areia de olhos fechados o segura).

**O Último Sonho** (`CINE.snoLastDream`, 332 quadros, 274 de dano): a mão oferece o punhado e a areia sobe; ele adormece de pé e flutua; o chão some e ele cai por um céu sem fim, passando por três portas abertas; no silêncio (a música vai a zero por cerca de 40 quadros) as estrelas se juntam num rosto imenso cujas linhas se ligam aos poucos; os olhos abrem em dois pontos de estrela; mãos de areia o seguram e apertam; a ampulheta do céu vira; tudo racha em vidro e ele acorda no palco real com um golpe seco de dois dedos (`impactFrame` em azul e areia, `grade` própria).

Ganchos: `onTick`, `modHit`, `onContact`, `onDefend`, `look.hudLabel`, `look.hudDraw`, `aiHook`. A IA enche o palco de areia de longe, abre o Sonhar em quem está Pesado, pune quem dorme e, sonhando, protege o sonho. Gancho novo do motor: `F.inDelay` (`delayInput`, em `engine/fighter.js`, chamado em `stepMatch`). Sem atraso e com a fila vazia, o comando passa direto. Capturas: `node tools/shot.mjs dream` (também `dream2`, `dream3`, `dreamSono`, `dreamSonhar`, `dreamX`, `dreamPerto`, `dreamCena`, `dreamLutas`, `dreamFilme:<golpe>:<passo>`, `dreamFluido:<combo>:<passo>`).


## 24. Faísca

Motor 4.0 (`engine: 4`), prefixo `fsc`. A lutadora mais rápida do elenco, patinadora de rua de quatro rodas. Sem arma (`weapon: null`). Laranja-queimado e turquesa sobre tinta. A pose base é de quem está deslizando, baixa e inclinada: não existe guarda parada. Patins de verdade (bota alta, chapa, toe-stop, quatro rodas com cubo), joelheiras, cotoveleiras, jaqueta curta aberta (`look.cloth`: costas e barra da frente), capacete aberto com adesivos, fones e fio, tranças curtas. O lenço muito longo são duas `PhysRope`, desenhadas como fita chata (`draw-spark.js`). O aparelho (`fscAttach`, `draw-spark-rig.js`) troca o `FootPlanter` da vista por um vazio (patins não plantam) e o `animTarget` da locomoção por `fscSkatePose`, que mistura `ready`, `fscGlide`, `fscTuck`, as remadas (`fscPushA/B`), `fscSkidF` e `fscStop` pela velocidade real. Indo para longe do oponente em alta velocidade, o corpo vira para onde vai (`turn`, só no desenho). As rodas giram pelo deslocamento real de cada pé. As faíscas são riscos opacos com contorno de tinta. Todo o estado está em `moves/spark.js`.

**Gancho novo do motor:** `afterState(M, F, O)` no `CHAR_DEFS`, chamado por `fighterStep` entre o estado e a física. A Faísca guarda `F.vx` no `onTick` e, no `afterState`, troca a velocidade pela dos patins (`fscSkate`).

**Mecânica: Embalo.**

- **Inércia:** acelera aos poucos até `FSC_TOP` (1180; a corrida do elenco vai de 540 a 830), para longe do oponente até `FSC_TOP_BACK` (900) e mais devagar. Soltar a direção desliza, e os comandos ficam livres. ↓ freia no toe-stop. Virar contra a velocidade é **derrapagem** (`F.fscSkidT`): deita, solta faísca e custa tempo. Toque duplo é a remada (`dash`), que nunca tira velocidade. Pulo não perde velocidade.
- **Golpes rolando:** o golpe que sai do neutro leva `F.fscCarry` (82% da velocidade) e o `modHit` empurra mais o oponente. Dentro do combo não há impulso: a sequência manda. As etapas 2 usam `fscChase`, e por isso alcançam sempre. `fscBumpLimit` faz ela parar no corpo do oponente, sem atropelar nem atravessar. `fscSepLimit` impede que ela arraste o oponente pela distância máxima.
- **Embalo** (`F.fscRoll`, 0 a 100, conta-giros na HUD com ponteiro e faixa vermelha em `look.hudDraw`): sobe andando acima de 260 u/s (até 0,34 por quadro), +11 por golpe novo que acerta, +20 na Meia-Lua. Cai parada (0,22 por quadro), bloqueando (0,42 por quadro e 5 por golpe) e ao apanhar (2 + 0,1 por dano). Dano até ×1,3 (`fscModHit`). Alcance até +32 unidades: `hitPortal` devolve a própria caixa do golpe esticada para a frente.
- **Meia-Lua na parede** (estado `fscPipe`, registrado em `ST` por `fscInit`): acima de 720 u/s, chegando a menos de 200 da parede, ela sobe em curva (o `rot` da animação `fscPipe` acompanha a curva, e a simulação escolhe o quadro). No alto ela vira, e volta com a mesma velocidade (pelo menos 900), com +20 de Embalo. Golpe apertado na subida ou na volta sai como `KP`, a Saída da Meia-Lua (`hidden`, sem comando próprio). Se a parede está além da distância máxima da luta, ela não sobe.
- **Rastro** (`F.fscTrail`, pedaços de 50 unidades, duram 6 s, até 44): a partir de 67 de Embalo (ou no `SD`, sempre), acima de 320 u/s. Quem pisa toma 3 de dano a cada 20 quadros (no máximo 9 por segundo), sem atordoar e sem matar. Desenho em `FXD.fscTrailFx` (camada `back`), lendo só a simulação.
- **Sem Repetir** (`F.fscLast`, últimas 8): golpe novo que conecta dá Embalo e pontos (`F.fscScore`). Repetir tira 7 de Embalo e bate a 82%. O evento `fscTrick` sobe o rótulo em itálico (`FXD.fscTag`). A HUD mostra as oito casas, os pontos e a variedade.
- **Na Zona** (`F.fscZoneT`, 300 quadros, em 100 de Embalo): a cor do jogo muda para a dela (`FXD.fscZoneTint`, sem depender do Kairos, mais `Kairos.grade`). O oponente anda a 82% (`moveK`), a cada 5 quadros de recuperação ela pula um, e ela risca o chão sempre. Apanhar encurta o tempo. Depois o Embalo cai a 40.
- **Fragilidade:** 900 de vida e dano base baixo. Parada, com Embalo zero, ela bate pouco e alcança menos.

| comando | golpe | |
| especial | **Disco de Faísca** | O chute atira um disco rente ao chão (`h: 'low'`). Com Embalo, voa mais rápido. |
| → + especial | **Powerslide** | Investida deitada. `absorbHit` ignora golpe `high` dos quadros 6 a 26 e a pose é baixa de verdade. Passa por baixo do oponente (`noPush`) e lança pelas pernas. |
| ↓ + especial | **Grind** | Desliza agachada lançando faísca (`fscSpray`). Baixo, derruba, e deixa o rastro mesmo sem Embalo. |
| ↑ + especial | **Ollie** | Anti-aéreo com os patins, invulnerável nos quadros 1 a 7. |
| ← + especial | **Contra-Curva** | Derrapa 180°, invulnerável dos quadros 4 a 16, passa para trás do oponente e sai a pelo menos 680 u/s, mantendo a velocidade que tinha. Recarga de 170. |
| no ar: especial | **Disco Cadente** | Disco em diagonal; ao tocar o chão, corre rente. |
| no ar: ↓ + especial | **Pisada de Patins** | Cai com os dois patins; o pouso abre faísca para os dois lados (`fscShock`), mais longe com Embalo. |
| supremo, com barra cheia | **Última Volta** | Ver abaixo. 262 de base, até +72 com o Embalo cheio. |

Golpes de corpo: `L1` Cotovelada de Passagem, `L2` Cruzado de Rolê, `L3` Giro de Cotoveleira, `H` Pancada de Capacete, `HF` Ombrada a Mil, `HU` Kickflip, `HD` Frenada de Joelho, `HB` Chicote de Lenço, `K` Patada de Roda, `KD` Risca-Canela, `KF` Voadora Rolante, `KU` Patim no Queixo, `KB` Coice de Ré.

Combos fluidos, cada um uma manobra, curtos e com muitos acertos pequenos. Leve: `LC` 360 no Patim (gira no eixo, um cotovelo por volta), `LCF` Trem de Passagem (o ombro empurra rolando, cada vez mais rápido), `LCD` Grind no Braço (`fscRide`: sobe no antebraço dele e risca o patim), `LCU` Ollie por Cima (salta do queixo, passa por cima, agarra o patim e crava), `LCB` Slide por Baixo (entra deitada entre as pernas, sai do outro lado). Chute: `KC` Rodopio de Patins (apoiada nas mãos, as rodas fazem um círculo), `KCF` Chute de Remada (cada remada é um chute), `KCD` Frenada Cravada (o toe-stop finca no pé, o calcanhar desce), `KCU` Rampa no Peito (sobe patinando pelo tronco dele e dá o mortal na cabeça), `KCB` Travessia 720 (duas voltas no ar por cima, chuta do outro lado).

**Última Volta** (`CINE.fscUltima0` a `fscUltima4`, 276 quadros): cada faixa de Embalo tem o próprio roteiro, com o mesmo desenho e dano extra diferente, e o `modHit` escolhe qual abre. Assim o dano entra no quadro final e a simulação continua determinística. O tempo quase para: a cor e a música somem, restam as rodas (`Kairos.grade`, `Kairos.ramp`, `Music.duck`). A trilha `a` é uma elipse que encosta nas duas paredes e no chão, sob o oponente, e o corpo gira junto (`rot`, −360 por volta). Três voltas, cada vez mais rápidas, e cada uma deixa um arco parado no ar (`FXD.fscXLines`); o corte e as faíscas de cada passagem ficam parados (`FXD.fscXHang`). Ela freia longe, de costas, e estala os dedos. No quadro 204 nada doeu ainda: todos os `dmg` e o golpe final entram juntos, as linhas fecham no corpo dele, com `impactFrame` em duas cores (`final.impact`), `Kairos.wave`, `Kairos.shot` próprias e `debris` (`fscBolt`, `fscWheelBit`).

IA (`fscAiHook`, em `spark-special.js`): continua rolando, bate já ao chegar embalada, escolhe a rota cujo primeiro golpe ainda não está em `F.fscLast`, sai rolando para voltar com velocidade, usa a parede com o golpe da saída, usa a Contra-Curva ou o Powerslide quando encurralada e, na Zona, só ataca. Deixa a defesa normal decidir quando o oponente está golpeando por perto.

Ganchos usados: `afterState` (novo), `onTick`, `onStart`, `modHit`, `onContact`, `onDefend`, `absorbHit`, `hitPortal`, `look.attach`, `look.hudLabel`, `look.hudDraw`, `aiHook`. Capturas: `node tools/shot.mjs spark` (também `sparkPatins`, `sparkParede`, `sparkRastro`, `sparkZona`, `sparkHud`, `spark2`, `spark3`, `sparkX`, `sparkPerto`, `sparkCena`, `sparkLutas`, `sparkFilme:<golpe>:<passo>`, `sparkFluido:<combo>:<passo>`).


## 25. Mestre do Traço

Motor 4.0 (`engine: 4`), id `ink`, prefixo `trc`. Velho calígrafo de sumi-ê com um pincel maior que ele. A arma do rig é `brush`, longa (`sa/sg/sb/sbw/spear`), registrada pelo próprio arquivo do lutador (`LONG_WEAPONS.add('brush')`, e `V3_AIM_WEAPONS.add('brush')` no desenho): nenhum arquivo do motor foi editado para isso. `tip` é a ponta das cerdas, `butt` a ponta do cabo; `nk` é a mão de trás (0 aberta, 1 carimbo, 2 na haste, 3 pedra de tinta). O corpo é desenhado com `trcBrush` (`draw-ink-rig.js`): pinceladas de largura variável, com cerdas separadas que falham de verdade (buraco, não cor de fundo) e halo de papel para ler em palco escuro. Com a tinta baixa, o próprio corpo dele fica falhado. Parado, ele é uma massa clara só: tronco e saia sem emenda (duas peças de `Cloth` no aparelho, unidas no desenho), coxas de pano, e preto só na gola, na faixa, nas barras e nas canelas. Mangas enormes (`Cloth` próprio em `look.attach`, com a barra manchada), barba em três `PhysRope`, cerdas em sete `PhysRope` com rigidez e pingos, fitas do coque, pontas da faixa, borlão do cabo e a pedra de tinta no cinto.

**Mecânica: Traço Vivo.** Tudo é estado da simulação, em `moves/ink.js`.

- **Traços no mundo** (`F.trcStrokes`, até 6, 6 s de vida; seco, 3,2 s): cada golpe de pincel grava o caminho real da ponta da pose, quadro a quadro, somado ao deslocamento do corpo. A janela é `[s − 1, s + a + 6]` ou `trcW` no golpe.
- **Tabela de tipos** (`TRC_TABLE`). `一`: `LF`, `LF2`, `HF`, `JL`, `JS`. `丨`: `LU`, `LU2`, `H`, `HU`, `SU`, `JSD`. `丿`: `LB`, `LB2`, `HD`, `HB`, `JH`, `JHD`. `丶`: `L3`, `LD`, `LD2`, `JLD` e `KD` (o pisão, a única exceção: a sola molhada, só com tinta). `L1` e `L2` batem com o cabo e os chutes são chutes: não pintam. Os combos fluidos de leve escrevem ao deixar a peça: `LC` e `LCD` `丶`, `LCF` `一`, `LCU` `丨`, `LCB` `丿`. Os de chute deixam peça, mas não escrevem.
- **Terreno:** o oponente que encosta em tinta fresca fica **Manchado** (`O.trcStain`, 170 quadros): anda a 72%, com manchas pretas no corpo que escorrem e pingam. Golpes com `stain` também mancham. Ideograma em quem está manchado: ×1,15. Tinta que secou fica cinza e não mancha mais (os últimos 70 quadros do traço).
- **Plataforma:** um `一` riscado no ar (média acima de 66 de altura, pelo menos 60 de largura) segura só ele, com um filete de papel por cima. Cai por cima (também na recuperação de um golpe aéreo) e fica de pé, com os pulos e o dash de volta; ↓ desce. É só `onTick`: estado `air` com a gravidade cancelada no mesmo quadro (`trcHoldOn`), sem tocar no motor. Lá em cima valem os golpes aéreos.
- **Fila de escrita** (`F.trcQueue`): os 3 últimos tipos; esquece depois de 9 s sem pintar. HUD: três casas de papel e os oito ideogramas, mais acesos conforme a fila avança, vermelhos quando prontos (`trcProgress`).
- **Tinta** (`F.trcInk`, 0 a 100, tira abaixo do medidor; a pedra no cinto também mostra): pintar gasta de 4 a 10, carimbar 16, borrão 5, Respingo 9, Passo 5. Abaixo de 22 o pincel está **seco**: traços falhados que duram menos e golpes de pincel a 80%. A pedra pinga sozinha, devagar (1,6 por segundo).

| comando | golpe | efeito |
|---|---|---|
| especial | **Molhar o Pincel** | Toque traz 16 de tinta. Segurando, 1,5 por quadro, até 90 quadros. Parado: apanhar nessa hora derrama 28. |
| → + especial | **Respingo** | Projétil reto que deixa rastro molhado no ar e mancha. Seco: curto e fraco. |
| ↓ + especial | **Selo Vermelho** | Com a fila formada, a tinta ganha vida e os traços do palco são gastos (a porta fica). Sem fórmula: um borrão fraco, e a fila zera. |
| ↑ + especial | **Traço Ascendente** | Anti-aéreo: invulnerável até o quadro 9, risca um `丨`. |
| ← + especial | **Passo na Folha** | Afunda e sai do traço próprio mais próximo que esteja a pelo menos 70, batendo (recarga de 44). Sem traço, só um recuo. |
| no ar: especial | **Linha no Vazio** | Impulso para cima, e um `一` riscado na altura dos pés: é para pousar nele. |
| no ar: ↓ + especial | **Coluna de Tinta** | Mergulho reto que risca um `丨` até o chão; o pouso espirra para os dois lados. |
| supremo, com barra cheia | **Obra-Prima** | Ver abaixo. 290 de dano de base, mais 0,42 por ponto de tinta. |

**Compêndio** (`TRC_GLYPHS`, `TRC_CAST` em `ink-special.js`; para os jogadores: → leve `一`, ↑ leve `丨`, ← leve `丿`, ↓ leve `丶`):

| fórmula | ideograma | efeito |
|---|---|---|
| `丶丿丶` | 火 Fogo | Uma coluna sobe de cada traço, no ponto dele mais perto do oponente (até 4). Longe da tinta, erra. |
| `丨一丨` | 山 Montanha | Parede sólida por 5 s, no traço mais perto do oponente. Machuca ao nascer, segura corpos e projéteis, tem de 3 a 6 de resistência. |
| `丨丿丶` | 水 Água | Até 3 traços escorrem e correm pelo chão até o oponente. Baixo, derruba, mancha forte. |
| `一丨丿` | 木 Raízes | Rastejam do traço (alcance de 420) e prendem por 66 quadros, mais 6 por traço (até 90). Bloqueadas, só mancham. |
| `一丶丶` | 雷 Trovão | Até 3 raios, um de cada traço: miram, avisam e caem. Dá para sair de baixo. |
| `丿一一` | 月 Lua | Lâmina crescente que vai e volta para a mão, acerta nos dois sentidos, cresce com a tinta e devolve 6. |
| `丨丨一` | 門 Porta | Ele sai por uma porta no traço mais perto do oponente, as folhas batem em quem estiver colado, e a porta fica como traço (serve ao Passo na Folha). |
| `丿丶丿` | 鬼 Fantasma | Um ou dois fantasmas descolam dos traços e perseguem, cada vez mais depressa. Mancham forte. Projétil desfaz. |

Combos fluidos, cada um com uma peça na folha, que também é terreno. Leve: `LC` Três Pontos e um Risco (três manchas e a linha), `LCF` Onda do Escriba (o caminho real da ponta, uma onda), `LCD` Leque de Manchas (cinco manchas em leque), `LCU` Jato ao Contrário (um jato vertical do chão até onde ele chegou), `LCB` Ensō (um círculo inteiro em volta do oponente, e ele sai do outro lado). Chute: `KC` Compasso do Velho (finca o pincel e gira no poste: anel de respingos), `KCF` Pegadas na Folha (pegadas pretas), `KCD` Pedra de Tinta (bate com a pedra do cinto: o kanji 石 surge no chão), `KCU` Manga ao Céu (chove das mangas), `KCB` Folha Virada (estrela por baixo do oponente: o carimbo vermelho fica no chão).

**Obra-Prima** (`CINE.trcObra`, 340 quadros; desenho em `fx/ink-cine.js`): a tela vira papel de arroz; a vítima some (`vis: 0` em `trcSketchPose`) e no lugar dela há um esboço a nanquim sobre as juntas do corpo dela, preso na folha. O mestre pinta o corpo do dragão, a barriga, a cabeça, garras e bigodes, cada traço com som e tempo próprios. Silêncio. O olho, um ponto só. O dragão descola do papel (fica o fantasma da pintura) e atravessa o esboço cinco vezes, e o carimbo vermelho imenso desce e fecha a obra, com `impactFrame` em `ink` e `paper` (`final.impact`).

Ganchos usados: `onTick`, `modHit`, `onContact`, `onDefend`, `onStart` no `CHAR_DEFS`; `aiHook` em `AI_PLUS.ink`: a IA escolhe o ideograma pela distância e pela vida (perto, 木 山 火; meia distância, 雷 月 木 水; longe, 鬼 雷 水; acuada, 門), escreve um traço por vez, carimba quando forma e molha o pincel de longe. Formas do Kairos: `trcScrap`, `trcSlab`. Capturas: `node tools/shot.mjs ink` (também `ink2`, `ink3`, `inkCompendio`, `inkMancha`, `inkHud`, `inkX`, `inkPerto`, `inkCena`, `inkLutas`, `inkFilme:<golpe>:<passo>`, `inkFluido:<combo>:<passo>`).


## 26. Velho do Jarro

Motor 4.0 (`engine: 4`), id `zui`, prefixo `jar`, cenário `temple`. Mestre do Punho Bêbado (zui quan), criação própria inspirada no estilo marcial e no folclore dos Oito Imortais (domínio público): velho magro e encurvado, careca com coque e grampo de madeira, coroa de cabelo branco atrás, orelha de lóbulo comprido, sobrancelha grossa, nariz de batata e bochechas que avermelham com a bebida, barba e bigode (tufo rígido na cabeça e fios em `PhysRope`). Túnica cor de palha aberta no peito (costelas, clavícula), corcunda, remendos costurados, mangas largas com forro, faixa vermelha com nó e pontas em `PhysRope`, calça larga, faixas nos tornozelos e sandálias de palha. Abas da túnica em `look.cloth` (a da frente redesenhada sobre a perna). A arma do rig é `sigil`: `pl`/`pa` põem a cabaça (junta `sigil`) em relação à mão da frente. `aux` é a mão da frente e `nk` a de trás: 0 solta, 1 taça (o punho do bêbado), 2 punho, 3 segura a cabaça, 4 cabaça girando no cordão (só `aux`), 5 palma.

**A cabaça** (`draw-zui-rig.js`, `jarGourdStep`) é um corpo à parte com quatro lugares: no cinto, pendurada num cordão curto que balança; na mão (bebendo, o gargalo aponta para a boca); girando (o cordão sai da mão até a pose; o comprimento do `PhysRope` acompanha a distância, a física dá a curva); e voando (o projétil `jarGourd`, com o cordão até a mão). Ao trocar de lugar ela viaja em 9 quadros. Atenção: o esqueleto físico (`S`) não traz `sigil`; a posição vem de `T.sigil - T.hF` somado à mão física.

**Mecânica: Embriaguez.** Tudo é estado da simulação, em `moves/zui.js` (nada é sorteado).

- `F.jarDrunk` de 0 a 100, começa cada round em 30. Baixa sozinha (0,016 por quadro; acima de 90, 0,05) e baixa 4,5% do dano que ele toma. Sobe com o gole (`SD`, 2,3 por quadro, 16 quadros). Pego no meio do gole, entorna até 12 (`jarSpill`). Cuspir (`SN`, `JS`) gasta 8.
- **Sóbrio** (< 25): 88% do dano, sem cambaleio. **Alegre** (25 a 59): cambaleio. **Bêbado** (60 a 89): 112% do dano, alcance +22 (`hitPortal`), janela do cambaleio maior e o Tombo que Continua. **Passou do ponto** (≥ 90): 120% do dano, alcance +32, e um golpe pesado ou de chute a cada três (`H HF HU HB K KF KU KB`, contagem em `F.jarTripN`) vira **Tropeço** (`TR`): ele cai de cara (a queda acerta, 58, derruba) e fica 26 quadros no chão.
- **Cambaleio** (`absorbHit`): ciclo fixo de 56 quadros, `jarSwayPhase(M.frame, slot)`. Nos primeiros 16 (alegre) ou 22 (bêbado) do ciclo, golpe **alto** corpo a corpo passa por cima quando ele está livre (parado, andando, correndo, pousando, freando, recuando) ou no preparo de um golpe. O desenho usa a mesma fase (camada `jarSwayLayer` sobre o alvo da pose, só desenho): ele se inclina para trás exatamente na janela. Baixo, meio, projétil, agarrão e supremo não são esquivados.
- **Tombo que Continua** (`TB`, escondido, `jarMin: 60`): todos os combos fluidos do chão têm `chain` que leva leve ou chute para `TB` e `cancel: ['X', 'TB']`; `canStart` só deixa sair bêbado. Ele tropeça atrás de quem voou e cai por cima (38, derruba).
- **Tontura** (`dizzy` no acerto da névoa): `O.jarDizzyT` quadros andando a 78%.
- HUD: `look.hudDraw` desenha a barra com as quatro faixas, o líquido com bolhas e a cabacinha; `look.hudLabel` diz a faixa e o número (PASSOU DO PONTO! pisca). No mundo: rótulo quando a faixa muda (`jarBand`), soluços que sobem (mais vezes quanto mais bêbado), o olho muda de forma (aberto, riso, pálpebra caída, rodando) e o nariz e as bochechas avermelham.

| comando | golpe | o que faz |
|---|---|---|
| especial | **Névoa de Lan Caihe** | Um gole rápido e cospe aguardente: nuvem curta que acerta duas vezes e deixa tonto. Gasta 8; abaixo de 8, só bafo. Bêbado, a ponta acende uma vez (+12, curta). |
| → + especial | **Cabaça de Li Tieguai** | A cabaça voa no cordão (300; bêbado 360 e torta), acerta na ida e, na volta, puxa o oponente. Apanhar segurando o cordão derruba a cabaça. |
| ↓ + especial | **Brinde dos Imortais** | O gole (cerca de +37). Sem defesa; apanhar no meio entorna. Cancela em `SN`, `SF` ou `X` no fim. |
| ↑ + especial | **Zhang Guolao Monta ao Contrário** | Anti-aéreo de costas, chutando para trás e para o alto; invulnerável do 1 ao 8. |
| ← + especial | **Lü Dongbin Cambaleia** | Contra (`counter` do motor, `counterStay`): golpe de perto nos quadros 3 a 30 encontra o velho caindo, e ele chuta do chão com os dois pés (`SBX`, 84, sem bloqueio). Sem golpe, fica bambo. Recarga 150. |
| ↓ + pesado | **Cao Guojiu Desaba** | Estala as castanholas e cai de frente: a queda é o golpe (baixo, derruba). |
| ← + pesado | **He Xiangu Rebola** | A cabaça dá duas voltas na cintura: a primeira prende, a segunda joga na parede. |
| no ar: especial | **Sopro de Han Xiangzi** | Névoa em diagonal para baixo. Gasta 8. |
| no ar: ↓ + especial | **Barriga de Zhongli** | Mergulho de barriga; o pouso solta tremor para os dois lados. |
| supremo | **Banquete dos Oito Imortais** | Ver abaixo. 30% da embriaguez vira dano extra; depois ele fica em 100. |

Golpes de corpo: `L1` Taça na Mão, `L2` Segunda Taça, `L3` Cotovelada Cambaleante, `H` Cabaça no Cordão, `HF` Varrida da Cabaça, `HU` Cabaça para o Céu, `K` Pé de Palha, `KD` Rasteira Bêbada, `LF` Passo Trôpego, `LU` Brinde para Cima, `LD` Mão no Joelho, `LB` Soluço, `KF` Chute Desequilibrado, `KU` Ponta do Pé no Queixo, `KB` Coice de Jumento.

Combos fluidos, cada um com peça própria (`fx/zui-combo.js`). Leve: `LC` Oito Taças (taças de porcelana aparecem e quebram a cada soco, o 八 no fim), `LCF` Ladeira Abaixo (ombro, tropeço, ombro e a cabeçada; estrelas girando), `LCD` Poça de Vinho (entorna uma poça, escorrega, gira no chão e crava a cabaça), `LCU` Brinde ao Céu (a lua cheia sobe atrás), `LCB` Abraço de Bêbado (agarra o ombro, dá a volta por trás e empurra do outro lado). Chute: `KC` Pés de Palha (a sandália voa e bate na cabeça), `KCF` Carroça Desgovernada (rola como roda de carroça), `KCD` Tombo do Vaso (cai de costas, um vaso quebra, chute de bicicleta e tesoura), `KCU` Cegonha Tonta (a garça abre as asas), `KCB` Jumento de Zhang (o jumento de papel recortado dá o coice junto).

**Banquete dos Oito Imortais** (`CINE.jarBanquet`, 336 quadros; desenho em `fx/zui-cine.js`): bebe a cabaça inteira e cospe; a névoa fica e o palco vira pintura em papel de arroz (montanhas a tinta, a lua, o selo 醉). Os oito aparecem em recorte de papel, cada um com o atributo (espada, lótus, muleta e cabaça, tambor de peixe, leque, castanholas de jade, flauta, cesta de flores). Um de cada vez dá o passo à frente com o nome em cima, e o velho dá o golpe dele (oito de 15), trocando de lado a cada um (os de costas são do outro lado). Os oito erguem as taças (乾杯), a cabaça cresce girando acima da cabeça e desce (140, quica no chão). Ele dorme sentado. Total sem o extra: 290.

Ganchos usados: `onTick`, `onStart`, `canStart`, `modHit`, `absorbHit`, `hitPortal`, `onContact`, `onDefend`, `counter`/`counterMove`/`counterStay` (motor), `look.attach` (que também troca `view.animTarget` para o cambaleio), `look.hudLabel`, `look.hudDraw`, `aiHook`. Nenhum arquivo do motor foi alterado. IA (`jarAiHook`): bebe sóbria e longe, cospe para baixar quando passa do ponto, cambaleia contra golpe de perto, joga a cabaça de meia distância e guarda o supremo para quando está bêbado; as rotas terminam com um toque a mais depois do combo fluido (o tombo, quando bêbado). Formas do Kairos: `jarShard`, `jarSandalBit`. Capturas: `node tools/shot.mjs zui` (também `zui2`, `zuiBebida`, `zui3`, `zuiX`, `zuiPerto`, `zuiRosto`, `zuiCena`, `zuiLutas`, `zuiSelecao`, `vitrine:zui`, `zuiFilme:<golpe>:<passo>:<distância>:<zoom>:<embriaguez>`, `zuiFluido:<combo>:<passo>:<embriaguez>`).

## 27. Cultivadora das Espadas Voadoras

Motor 4.0 (`engine: 4`), id `jian`, prefixo `fei`, cenário `temple`. Cultivadora de fantasia chinesa (xianxia), criação própria: mulher esguia de hanfu em camadas (túnica interna branca de gola cruzada, sobreveste azul-celeste aberta na frente com debrum azul-escuro e fio de ouro, faixa larga com pingente de jade e borla), calças brancas folgadas e sapatos de nuvem. Cabelo preto longo, coque alto com coroa de jade e grampo de ouro, fitas celestes. A arma do rig é `sigil`: `pl`/`pa` põem a ponta da espada na mão (`aux` 2). `aux` é a mão da frente (0 aberta, 1 dedo-espada, 2 empunha uma jian, 3 palma de qi); `nk` a de trás (0, 1, 2 segunda jian, 3 escondida nas costas). Parâmetro novo de pose usado só por ela: `cl` 1 = de pé numa espada (`ca` é a inclinação da lâmina sob os pés); `cl/ca` são campos das correntes, sem uso para `sigil`. Desenho em `draw-jian.js` (corpo, hanfu, mangas, cabeça, HUD) e `draw-jian-rig.js` (a jian, as cinco espadas em `FeiSwarm`, cabelo, fitas, borla do grampo, pibo, fundo das mangas, jade e pontas da faixa, tudo em `PhysRope`). As mangas largas são um tubo celeste com uma bolsa cujo fundo é uma corda presa no punho e no cotovelo. A saia de trás e o painel azul da frente são `look.cloth`. O desenho detecta teleporte (round novo, cena, corpo atrasado mais de 80 do quadril da simulação) e recomeça as cordas penduradas; nenhum ponto de corda corre mais que 34 por quadro.

**Mecânica: Formação.** Tudo é estado da simulação, em `moves/jian.js`.

- **Cinco espadas** (`F.feiSw[i]`, `st`: `orbit`, `fly`, `stuck`, `back`). Só as em órbita (`feiAvail`) podem ser enviadas. Em órbita elas giram em volta do peito, de ponta para cima; ao preparar um envio abrem em leque atrás do ombro; na entrada, na vitória e na cinemática fazem um halo atrás das costas.
- **Enviar** (`feiLaunch`): cada espada é um projétil de verdade (`feiSword`, `feiLine`) que escreve a própria posição no estado (`feiTrack`). Termina o voo e **crava** (`feiStick`): no chão, de ponta, ou na parede (`wall`), se chegou até ela. A que acerta, é bloqueada ou se choca cai e crava ali.
- **Volta**: cravada, espera `FEI_STUCK` (300 quadros) e volta sozinha; `HD` (Chamado da Formação) chama todas na hora, inclusive as que ainda voam. A volta é o projétil `feiReturn`: arranca a espada, acelera até ela, **atravessa e acerta quem estiver no caminho** (uma vez, puxando na direção dela) e, ao chegar (`feiHome`), a espada volta à órbita.
- **Círculo** (`SB`, recarga 240): as espadas em órbita fecham a roda por 150 quadros. Projétil que encosta (raio 128) é rebatido (ou desfeito, se `noReflect`); golpe de corpo é segurado (`absorbHit`) e quem bateu recua. Cada um custa uma espada, que é arremessada a 150–240 dela e crava (volta em 200). Sem espadas, apanhando ou mandando outro especial, o círculo abre.
- **Força** (`modHit`): golpes de corpo fazem 66% / 82% / 92% / 100% / 100% / 106% do dano com 0 a 5 espadas em órbita. O supremo soma 12 por espada em órbita na hora.
- **Sem espadas**: os especiais com `swords` (`SN`, `SF`, `SD`, `SB`, `JS`) são recusados por `canStart`; a recusa aparece (`feiEmpty`, SEM ESPADAS) e a HUD manda chamar. `SU` e `JSD` saem sem espada (de qi, mais fracos).
- **HUD**: cinco ícones de jian abaixo do medidor, acesos em órbita; cravadas mostram a barra laranja da volta. Rótulo: FORMAÇÃO n/5, FORMAÇÃO COMPLETA, CÍRCULO, SEM ESPADAS.

| comando | golpe | o que faz |
|---|---|---|
| especial | **Espada Voadora** | Uma espada reta (44). Crava onde termina. |
| → + especial | **Leque** | Três em leque (28 cada); com as cinco em órbita, o Leque Completo manda todas (26 cada). |
| ↓ + especial | **Linha** | Até três em fila rente (golpe baixo, 20 cada, muita guarda): atravessam e cravam na parede. |
| ↑ + especial | **Ascensão na Lâmina** | Anti-aéreo de pé numa espada, invulnerável até o quadro 9. |
| ← + especial | **Círculo** | A roda que rebate e segura, gastando espadas (ver acima). |
| ↓ + pesado | **Chamado da Formação** | Chama todas de volta (a volta corta quem estiver no caminho) e a palma de qi varre rente. |
| ← + pesado | **Giro do Grou** | Gira de costas com a espada na mão e joga na parede. |
| no ar: especial | **Espadas Cadentes** | Até duas em diagonal para baixo, cravam no chão. |
| no ar: ↓ + especial | **Lâmina que Desce** | Mergulha de prancha numa espada; no pouso ela fica cravada. |
| ↑ segurado na queda | **Planar** | Pisa numa espada e desce planando (`stats.glide`). |
| supremo, com barra cheia | **Lótus das Dez Mil Lâminas** | Ver abaixo. 260 de base (+28 do golpe de abertura) e +12 por espada em órbita. |

Golpes de corpo: `L1` Dedo-Espada, `L2` Manga que Corta, `L3` Lâmina Desembainhada (uma espada da órbita entra na mão), `H` Corte do Céu Partido, `HF` Estocada da Andorinha, `HU` Lua Crescente, `K` Chute da Garça, `KD` Rasteira de Seda, `LF` Passo da Brisa, `LU` Dedo que Sobe, `LD` Manga Rasteira, `LB` Recuo da Nuvem, `KF` Chute da Andorinha, `KU` Chute da Lua, `KB` Coice do Grou. A espada na mão e a sob os pés saem da órbita enquanto estão em uso; sem nenhuma em órbita, são de qi (translúcidas, com contorno).

Combos fluidos, cada um com uma formação própria desenhada em `fx/jian-combo.js`. Leve: `LC` Dança das Cinco Lâminas (ela rege; uma espada corta de cada lado e as cinco convergem), `LCF` Rio de Espadas (desliza de pé numa espada; estocadas em fila saem de trás do ombro; a última atravessa até a parede), `LCD` Gaiola de Lâminas (espadas caem do alto e cravam em volta das canelas; ela salta e crava a última de cima), `LCU` Escada de Lâminas (degraus de espada no ar), `LCB` Troca com a Lâmina (a espada crava atrás dele, ela some e sai no lugar dela, do outro lado). Chute: `KC` Roda de Lâminas, `KCF` Andorinha sobre a Lâmina (chuta de cima de uma espada em voo rasante), `KCD` Lótus Cravado (pétalas de espada em volta dos pés), `KCU` Grou que Sobe (degrau a cada chute, calcanhar no alto), `KCB` Ponte de Espadas (arco de lâminas sobre ele; ela desliza por baixo e sai do outro lado). `feiGrip` segura o oponente num ponto da pose (de pé, ele fica engaiolado: `feiCaged`).

**Lótus das Dez Mil Lâminas** (`CINE.feiLotus`, 336 quadros; desenho em `fx/jian-cine.js`): o céu vira entardecer frio com a lua grande; as cinco sobem em halo; ela pisa numa e sobe; as cinco viram mil num anel que gira em volta do oponente; o anel se dobra no lótus (três voltas de pétalas, cada uma um leque de espadas sobre uma pétala de qi); a cada gesto dela o lótus fecha e corta (quatro vezes); vira botão, ela ergue as mãos, a espada do céu desce no botão (`impactFrame` em tinta e papel celeste), as pétalas explodem (`feiPetal`, `feiShard`), as espadas chovem e cravam no palco e as cinco voltam para a órbita.

Ganchos do motor usados: `onTick`, `modHit`, `canStart`, `onStart`, `absorbHit`, `look.attach`, `look.hudLabel`, `look.hudDraw`, `aiHook`. Nenhum arquivo do motor foi alterado. A IA (`feiAiHook`, em `jian-plus.js`) manda espadas de longe (reta, leque com três ou mais, linha em quem está no chão), chama de volta sem espadas ou quando o oponente está entre ela e uma espada cravada, fecha o Círculo contra projétil, sai de perto quando está sem espadas e guarda o supremo para quando tem quatro ou cinco em órbita. Capturas: `node tools/shot.mjs jian` (também `jian2`, `jian3`, `jianFormacao`, `jianX`, `jianPerto`, `jianCena`, `jianLutas`, `jianSelecao`, `jianFilme:<golpe>:<passo>`, `jianFluido:<combo>:<passo>` e `vitrine:jian`).

## 28. Raposa de Nove Caudas

Motor 4.0 (`engine: 4`), id `huli`, prefixo `hul`, cenário `temple`. Espírito-raposa do folclore chinês (huli jing, domínio público), criação própria: hanfu vermelho-escuro e dourado em camadas (gola cruzada branca por dentro e dourada por cima, faixa larga com laço e pingente de jade, saia longa de pano), mangas largas de pano próprio no aparelho, calça clara e sapatilha bordada; orelhas altas de raposa com mola, cabelo branco-prateado com coque e grampo de ouro, olho âmbar de pupila em fenda com delineado vermelho puxado, a marca vermelha na testa (huadian) e dois riscos finos na bochecha; garras. Ilusionista ágil de média distância: 930 de vida, dois dashes aéreos, corrida e dash rápidos. A arma do rig é `sigil` (`pl`/`pa` colocam a ponta da garra ou o fogo a partir da mão da frente). `aux` é a mão da frente e `nk` a de trás: 0 garra aberta, 1 fogo-de-raposa na palma, 2 garras estendidas, 3 sinal de dois dedos, 4 selo de fogo (狐), 5 palma.

**As nove caudas são a silhueta.** Nove `PhysRope` presas no cóccix e puxadas ponto a ponto para um leque que segue o tronco (as de cima arqueiam para trás, as de baixo enrolam para cima), com respiração, arrasto na corrida e chicote no golpe (`hulAttach`, `draw-huli-rig.js`). Desenho em `hulDrawTail` (`draw-huli.js`): contorno de tufos arredondados, raiz escura, sombra embaixo, brilho em cima, fios de pelo, ponta clara de pincel; caudas alternam entre âmbar e dourado. Cauda gasta murcha (pende, curta e apagada) e a que cresce aumenta aos poucos. Também no aparelho: cabelo em sete `PhysRope`, o pibo (fita de seda presa nos dois cotovelos), a borla do grampo, as pontas do laço e os fogos-fátuos em `OrbitSwarm`. Fogo-de-raposa (`hulFlame`) é opaco, verde-água pálido com contorno de tinta, nunca `lighter`.

**Mecânica: as Caudas.** Tudo é estado da simulação, em `moves/huli.js`.

- **Nove cargas** (`F.hulTails`, 0 a 9; o round começa com as nove). Uma cresce a cada 150 quadros (`F.hulGrow`); cada acerto dela adianta 0,2 e cada acerto do eco 0,08.
- **Ilusão** (`SN`, 1 cauda): o eco (`PROJ.hulEcho`, até 2, 330 quadros) nasce 110 à frente dela. Parado, é **isca**: golpe do oponente cuja caixa ativa toca o corpo dele o estoura (`hulEchoPop`), e a labareda (`hulPopBurst`, 26) queima quem estiver em cima; projétil do oponente que passa por ele é engolido (`projEnd` com `why: 'illusion'`). Se ela começar um golpe de chão comum (nível 1 a 3, nada de especial, aéreo ou combo fluido), cada eco livre repete o mesmo golpe 14 quadros depois, de onde está, com as caixas reais do golpe, a 50% do dano e 72% do empurrão, sem quique (`onStart` põe na fila do eco). Três repetições e ele se apaga. O eco é desenhado com as mesmas peças do corpo dela na paleta de fogo (`HUL_FIRE_LOOK`).
- **Troca** (`SB`, 1 cauda, recarga 36, invulnerável dos quadros 3 a 15): troca de lugar com o eco mais recente (nunca dentro do oponente). O golpe que vinha nela acerta a ilusão e a estoura. Sem eco, larga um onde está e salta 230 para trás ("pele trocada").
- **Fogo-de-raposa** (`SF`, 1 cauda, recarga 90): três fogos-fátuos (`hulWisp`) orbitam o corpo por 46 quadros (chocam com projéteis) e depois caçam um a um.
- **Encanto** (`SD`, 2 caudas, recarga 280): um selo lento (`hulCharm`) que, acertando, deixa o oponente tonto por 50 quadros (`O.hulDazeT`, animação `hulDazed`). Bloqueado, não tonteia. É só o atordoamento breve: nada de atrair, prender a vontade ou inverter comandos.
- **Golpes de cauda** (`hulTail` no acerto: `HU`, `HB`, `SU`, `KC`, `KCU`): batem de 82% (nenhuma cauda) a 100% (nove).
- **Supremo:** só com as nove abertas e a barra cheia (`canStart`); gasta todas e, depois da cena, volta com duas.
- **Recusa:** especial sem cauda ou supremo sem as nove mostra `hulDeny` (SEM CAUDAS / FALTAM N CAUDAS).
- **HUD:** `look.hudDraw` desenha as nove caudas em leque abaixo do medidor (a que cresce enche aos poucos; nove e barra cheia pulsam em fogo); `look.hudLabel` diz CAUDAS n/9 e quantos ecos.

| comando | golpe | |
|---|---|---|
| especial | **Ilusão** | 1 cauda. O eco à frente: isca ou repete o golpe dela. |
| → + especial | **Fogo-de-Raposa** | 1 cauda. Três fogos-fátuos em órbita, depois caçam. |
| ↓ + especial | **Encanto** | 2 caudas. Selo lento que tonteia. |
| ↑ + especial | **Leque de Caudas** | Anti-aéreo, invulnerável até o quadro 9, dois acertos de cauda. |
| ← + especial | **Troca** | 1 cauda. Troca de lugar com o eco; sem eco, larga um e salta para trás. |
| ↓ + pesado | **Raiz de Fogo-Fátuo** | As garras no chão: o fogo sobe à frente, baixo, derruba. |
| ← + pesado | **Chicote de Nove Caudas** | Gira e as caudas estalam juntas; joga na parede. |
| no ar: especial | **Fogo Cadente** | Labareda em diagonal. |
| no ar: ↓ + especial | **Mergulho de Fogo-Fátuo** | Mergulho; o pouso solta fogo para os dois lados. |
| supremo, nove caudas e barra cheia | **Raposa Celeste** | Ver abaixo. |

Golpes de corpo: `L1` Arranhão, `L2` Garra de Volta, `L3` Selo de Dois Dedos, `H` Garra Dupla, `HF` Investida da Raposa, `HU` Cauda que Sobe, `K` Pata Leve, `KD` Rasteira de Cauda, `LF` Passo de Raposa, `LU` Garra que Sobe, `LD` Garra Rasteira, `LB` Recuo Felino, `KF` Coice Esguio, `KU` Pata na Lua, `KB` Coice de Raposa.

Combos fluidos, cada um com peça própria (`fx/huli-combo.js`). Leve: `LC` Leque de Garras (três riscos de fogo ficam parados no ar e a garra dupla os fecha nele), `LCF` Matilha de Fogo (três raposinhas de fogo correm ao lado dela e mordem), `LCD` Caudas da Terra (caudas de fogo brotam do chão e puxam as canelas), `LCU` Lua da Raposa (a lua cheia nasce atrás dos dois e ela crava de cima), `LCB` Espelho de Bronze (um espelho de fogo sobe entre os dois; ela entra por ele e sai do outro lado). Chute: `KC` Nove Chicotadas (gira no lugar com o leque de caudas), `KCF` Pegadas de Fogo (cada chute deixa uma pegada acesa que estoura na voadora), `KCD` Fogos do Pântano (fogos-fátuos sobem sob ele), `KCU` Roda da Raposa Branca (uma roda de caudas de fogo no ar), `KCB` Lanterna Virada (uma lanterna de papel acende em volta dele e estoura no coice).

**Raposa Celeste** (`CINE.hulFox`, 330 quadros, `fx/huli-fox.js`): a noite cai (céu índigo, lua cheia, faixa de baixo clara); as nove caudas acendem uma a uma; o fogo sobe atrás dela e vira uma raposa sentada do tamanho do palco (corpo pálido, juba do peito, chamas na borda, nove caudas próprias); os olhos abrem em fenda, ela uiva, salta, segura o oponente no ar e morde quatro vezes (24, 26, 28, 32); as caudas enrolam o oponente numa espiral; ela estala os dedos e a raposa estoura em fogos-fátuos que voltam para o cóccix (152 no golpe final; 290 no total com o golpe de entrada). Usa `Kairos.grade`, `shot`, `wave`, `impactFrame`, `bloom`, `chroma`, `light`, `debris` (`hulFurTuft`, `hulPetal`).

Ganchos usados: `onTick`, `canStart`, `onStart`, `modHit`, `onContact` no `CHAR_DEFS`; `aiHook` em `AI_PLUS.huli` (a IA deixa o eco entre os dois de média distância, troca quando o golpe vem e há eco, troca para chegar junto quando o eco está colado nele, bate perto do eco para ele repetir, solta os fogos-fátuos de longe, encanta e fecha o combo em quem ficou tonto, e com a barra quase cheia guarda as nove para o supremo); `look.attach`, `look.hudLabel`, `look.hudDraw`. Nenhum arquivo do motor foi alterado. Capturas: `node tools/shot.mjs huli` (também `huli2`, `huliCaudas`, `huli3`, `huliX`, `huliPerto`, `huliRosto`, `huliCena`, `huliLutas`, `huliSelecao`, `vitrine:huli`, `huliFilme:<golpe>:<passo>`, `huliFluido:<combo>:<passo>`).

## 29. Ninja da Sombra (motor 4.0)

Mesmo kit do motor 3.0 (51 golpes, mesmos quadros, danos e entradas; `tests/ninja-v4.test.mjs` guarda a impressão digital
das regras). O corpo continua o traço preto do boneco; o porte foi nos detalhes, em `draw-ninja.js`:
- **Kunai** (`njDrawKunai`): lâmina em folha com lado da luz, nervura e fio, colar, cabo enrolado na fita e argola. A da mão
  é desenhada sobre a adaga genérica, em `swBase`/`swTip` (a hitbox não mudou); duas ficam enfiadas na faixa das costas e
  duas só com cabo e argola no coldre da coxa. A arremessada leva a fita na argola e, quando erra, fica cravada no chão.
- **Shuriken** na faixa da cintura (`njDrawShuriken`), máscara de pano, olho estreito, faixa da testa com placa de aço e o
  nó atrás, cachecol enrolado, ataduras nos antebraços e perneiras amarradas.
- **Pano físico** (`look.cloth`): as duas pontas da faixa da testa (`strip` no osso `neck→head`), o cachecol e as pontas da
  faixa da cintura. **Corda** (`look.attach`, `PhysRope`): a ponta solta da atadura da frente, que recomeça no teleporte.
- **Sombra** (`fx/ninja.js`): teleporte e substituição soltam a fumaça de tinta (`njInk`: poça, fiapos e anel); a
  substituição deixa o tronco no lugar (`njLog`); os clones são a silhueta de tinta com borda verde, pontas da faixa ao
  vento e os pés se desfazendo (`njDrawShadowFigure`). Os eventos vêm de um invólucro em `Present.handle`.
- **Supremo**: as sombras chegam ao selo (`njGather`) com tomada e cor do Kairos; cada corte distorce a imagem; o embainhar
  desacelera; o corte final é quadro de tinta, onda e kunais 3D (`njKunai`). O tronco 3D é `njLog`.

Capturas: `node tools/shot.mjs ninjaPerto` (também `ninjaRetrato`, `ninjaSombra`, `ninjaX`, `ninjaSelecao`, `ninjaLutas`,
`ninjaFilme:<golpe>:<passo>`, `vitrine:ninja`).

## 30. Punhos de Lava (motor 4.0)

Motor 4.0, com a manopla (`rig.weapon: 'gauntlet'`, desenhada pelo próprio lutador: `rig.weaponCfg.lvOwn`). O kit é o mesmo do 3.0 (golpes, agarrões que não se bloqueiam, chão em brasa, armadura de super, dano e quadros); mudou a apresentação. O corpo continua stickman de traço preto e robusto; a arte está nos detalhes, em `fighters/draw-lava.js`:
- **Manoplas** de basalto facetado (bracelete em duas placas, punho em bloco com nós dos dedos e dedão de pedra) com rachaduras de lava que pulsam e acendem com o calor: a pose (`glow`), a velocidade do soco, a carga do Soco Vulcânico e a armadura.
- **Chamas com física**: cada punho solta línguas de fogo (`PhysRope` com gravidade negativa) que sobem em repouso, ficam para trás no soco e crescem ao carregar; brasas opacas e fumaça soltam das rachaduras; no soco carregado e no preparo do supremo, pedras orbitam o punho (`OrbitSwarm`).
- **Armadura de super**: enquanto `armorT` vale, placas de rocha nascem nos braços, coxas, canelas e tronco (no lugar do contorno laranja genérico); golpe absorvido acende as frestas e solta lascas.
- Couraça de basalto no peito, ombreira com espigão, máscara de obsidiana com visor em brasa e crista, cinto de couro com fivela de pedra e uma corrente pendurada (`PhysRope` presa nas duas pontas). Tanga chamuscada e as duas pontas do cinto são pano físico (`look.cloth`).
- Chão em brasa (`emberPatch`) com crosta opaca, rachaduras pulsando e chamas baixas; colunas de lava com contorno de crosta.
- Kairos (`fx/lava-kairos.js`): lascas de basalto (`lvBasalt`) nos socos e pisões no chão, ondas, luz de lava, quadro de impacto no fecho dos combos fluidos e na Erupção (cor quente, tomadas, câmera lenta).

Testes: `tests/lava-v4.test.mjs`. Capturas: `vitrine:lava`, `lavaPerto[:temple]`, `lavaGolpes`, `lavaChao`, `lavaX`, `lavaLuta`, `lavaSelecao`, `lavaFilme:<combo>:<passo>` (`tools/scenarios-lava.mjs`).

## 31. Lança da Tempestade (motor 4.0)

Porte do 3.0 para o 4.0 sem mexer no kit: os 49 golpes, quadros, caixas, animações, atributos, projéteis e a IA são os mesmos
(`tests/storm-v4.test.mjs` guarda uma impressão digital disso). O corpo continua de traço preto; tudo o que o diferencia está em
`src/fighters/draw-storm.js`, opaco e com contorno de tinta (o brilho aditivo vai por cima, nunca sozinho):

- **A lança** (`look.drawSpear`, gancho do desenho genérico): conto com virola e espigão, haste de madeira escura com dois trechos
  de enfaixamento em espiral, bobina de cobre que esquenta com a carga, guarda em asa de raio, alvado de aço e folha com o raio
  gravado em ouro (esquenta para branco com `zap`). A **fita** é uma `PhysRope` amarrada sob a guarda, desenhada como pano que
  torce com a curvatura (rabo de andorinha na ponta) e soprada pela tempestade; a **borla** é outra corda curta com o nó dourado.
- **A eletricidade**: estalos curtos perto da bobina em repouso, a haste inteira estalando com `zap` alto, uma faísca que corre da
  bobina ao conto e, carregando (`F.chargeT`, o Golpe do Trovão segurado) ou com `zap` 1, raios que saltam da ponta mais baixa da
  lança para o chão (até 260 de altura) com a estrela no ponto de contato.
- **O traje**: ombreira de três lâminas sobre o braço da frente, braçadeiras de aço com a bobina de cobre (acendem com a carga),
  luvas com placa nos nós, grevas com joelheira, couraça lamelar com rebites e o raio no peito, cinto com fivela, tiara com a placa
  da testa, a crista em forma de raio e o olho aceso. O lenço (duas pontas) e a faixa da cintura são `look.cloth`.
- **Os raios** têm forma própria (`fx/storm.js`): `stmBolt` (golpes, rastros, investidas) e `stmSky` (raio do céu) são fitas
  quebradas que afinam, com contorno, garfos, miolo branco e a estrela no fim; o `stmSky` engrossa no chão, solta uma coroa de
  faíscas e chama `Kairos.light` e `Kairos.wave` no ponto do impacto. O céu descendo na lança (`skyToSpear`) esfria a cor do
  momento (`Kairos.grade`) e acende a ponta; o golpe final do supremo usa o quadro de impacto violeta e dourado
  (`CINE.thunderSpear.final.impact`). A lança arremessada e a cravada no oponente são a mesma lança da mão (`stmFreeSpear`).

Capturas: `node tools/shot.mjs vitrine:storm` (também `stormPerto`, `stormGolpes`, `stormSelecao`, `stormLutas`, `stormX` e
`stormFilme:<golpe>:<passo>`, em `tools/scenarios-storm.mjs`).

## 32. Monge do Gelo (`ice`, motor 4.5, Ordem dos Monges)

Refeito do zero na versão final (o Mestre do Gelo do motor 4.0 saiu). Prefixo `mgl`, arma do rig `spear` com `spearLen 124` (o cabo da pá de neve: `butt` no T do punho, `tip` na lâmina). O velho que limpa a neve do pátio do Templo Nevado: o mais baixo da Ordem, magro de nós e corcunda de verdade, gorro alto de pele de iaque com orelheiras e pingentes de gelo, rosto limpo de bochechas vermelhas, túnica da Ordem cruzada no peito, manto curto de lã aberto em V, faixa de cintura branco-gelo, sandálias de palha, selo 冰 nas costas. A **pá de neve** nunca sai da mão. Peças físicas (`draw-ice-rig.js`): a neve dentro da lâmina (0 a 3 montes com `VecSpring`), orelheiras (`look.cloth`) e cordões com borla, quatro pingentes do gorro, o mala de 27 contas com guru de gelo, saia, manto e faixa em pano. Arquivos: `src/fighters/{ice,draw-ice,draw-ice-rig,draw-ice-motion,draw-ice-extra}.js`, `src/moves/ice{,-special,-plus,-combos}.js`, `src/fx/ice{,-combo,-cine}.js`. Testes: `tests/ice.test.mjs`. (O construtor do gelo não entregou relatório; esta seção foi escrita pela integração a partir do código e da ficha `docs/final45/ficha-ice.md`.)

**Mecânica: Pedra e Pá** (estado da simulação, determinístico, igual nos dois slots).
- **Neve na pá** (`F.mglNeve`, 0 a 90; cada 30 é um **punhado**). Golpe que raspa o chão (`SN`, `LD`, `LD2`, `KD`, `KD2`, `HD`) dá +12 se acerta e +8 bloqueado, uma vez por golpe. Encher a Pá (`SD`): +15 por pazada que pega alguém, +5 se pega só o ar. Pá do Beiral (`JS`) que acerta: +8. Perde 15 ao levar golpe `big` ou ir ao chão (uma vez a cada 40 quadros). Nada enche sozinho.
- **Congelar** custa um punhado e só sai pela **Pedra do Pátio** (`SF`, Bloco de 110 quadros) e pelo **Vira-Pedra** (`HB`, Bloco de 100 no pouso). Não usa o `freeze` do motor: o golpe acerta normal e é o monge quem põe o rival em `frozen`.
- **Bloco** (no rival; relógio único `O.frozenT`). **Tacada:** golpe dele que acerta o Bloco (dano × 0,77, que anula o × 1,3 do motor; teto de 150 por Bloco), uma racha por golpe e velocidade |kb| × 1,4 (320 a 1100) para longe dele. O deslize perde 700 u/s²; **raspar à frente** (andar ou correr atrás do Bloco, a até 220) não deixa perder nada. **Parede** a 300 u/s ou mais: batida de 10 + v/50 (até 32), uma racha, volta com 55%. A **terceira racha estilhaça** (+28 no golpe, +34 na parede, fora do teto). **Degelo:** depois de qualquer fim de Bloco, 300 quadros sem poder ser congelado.
- **HUD:** a lâmina com três montes de neve e, com o rival no Bloco, o cubinho com as rachas; rótulos de neve, BLOCO e ESTILHAÇO.

| comando | golpe | o que faz |
|---|---|---|
| especial | **Raspada Longa** | a lâmina corre rente ao chão até 240: baixo, 40; raspa (enche a pá) |
| → + especial | **Pedra do Pátio** | gasta um punhado: a pedra congela quem acerta num Bloco de 110 quadros. Sem neve, sai só o pó da pá, que empurra |
| ↓ + especial | **Encher a Pá** | duas pazadas no chão em volta de si: +15 por pazada que pega alguém, +5 no ar; toque baixo em quem estiver colado |
| ↑ + especial | **Pá ao Céu** | anti-aéreo: a pá cheia por cima da cabeça num chafariz de neve, invulnerável de 1 a 6; 28 + 40, lança |
| ← + especial | **Recolher a Pedra** | com o Bloco a até 420, ele volta deslizando para a frente do monge; sem Bloco, a borda engancha o calcanhar e traz o rival para 90 |
| ↓ + pesado | **Tacada de Pá** | estocada baixa com as duas mãos no cabo (72, derruba); no Bloco é a tacada mais forte (1100 u/s) |
| ← + pesado | **Vira-Pedra** | agarrão: a lâmina entra atrás dos joelhos e o rival vai por cima do ombro para o outro lado (60); com um punhado, cai em Bloco de 100 |
| no ar: especial | **Pá do Beiral** | a lâmina faz um arco e joga pó de neve no rosto (+8 de neve) |
| no ar: ↓ + especial | **Despejo** | cai de lâmina cheia sobre a cabeça do rival (quica); o tranco do pouso empurra um Bloco perto a 600 u/s |
| supremo | **Inverno no Pátio** | `CINE.mglInverno` |

Golpes de corpo: `L1` Cabo Curto, `L2` Punho em T, `H` Pazada, `HF` Empurra-Neve, `HU` Pá do Telhado, `K` Sandália de Palha, `KD` Rasteira de Cabo, `LF` Passo de Pá, `LU` Borda que Sobe, `LD` Raspar o Pé, `LB` Volta de Cabo, `KF` Joelho do Velho, `KU` Chute do Beiral, `KB` Coice Curvado. No ar: `JL` Cabo Caído, `JK` Sandália de Palha no Ar, `JH` Pazada do Céu, `JLD` Borda Descendente, `JHD` Martelo de Cabo, `JKD` Pisão de Neve. Etapas 2: `LF2` Segunda Pazada, `LD2` Borda no Tornozelo, `LU2` Neve ao Vento, `LB2` Gancho de Borda, `K2` Sandália Dupla, `KF2` Passo no Gelo, `KD2` Cabo no Calcanhar, `KU2` Salto do Telhado, `KB2` Coice Girado. 49 golpes.

**Dez combos fluidos** (cada um é um serviço do pátio):

| combo | nome | dano | o que acontece |
|---|---|---|---|
| `LC` | Três Pazadas | 116 | três pazadas de trabalho; na terceira o corpo torce e despeja o rival com a neve |
| `LCF` | Caminho Limpo | 132 | corre curvado de lâmina rente e leva o rival sentado nela; três trancos e o despejo |
| `LCD` | Telha Virada | 114 | duas bordas nos tornozelos; o rival deitado na lâmina vira como telha e leva a lâmina chata |
| `LCU` | Neve do Telhado | 114 | lança, bate a lâmina no chão duas vezes e a placa de neve despenca do alto |
| `LCB` | Pedra que Faz Curva | 122 | o rival desliza numa meia-lua rente ao chão e a lâmina chata o empurra; ninguém troca de lado |
| `KC` | Canga do Aguadeiro | 140 | a pá atravessada na nuca, cinco chutes balançando nela; a lâmina bate na volta |
| `KCF` | Trenó | 140 | senta na lâmina e desce o chão: três joelhadas e o salto com chute |
| `KCD` | Pingente que Cai | 128 | o calcanhar desce reto como pingente do beiral |
| `KCU` | Equilíbrio no Cabo | 128 | finca a pá, fica de cócoras no T e salta com pisão duplo |
| `KCB` | Hélice de Neve | 138 | a pá gira na horizontal acima da cabeça e o rival sobe em parafuso no rastro |

(No `LCU`, 50 vêm dos acertos da pá e 64 da placa de neve, que é projétil `PROJ.mglPlaca`.)

**Supremo: Inverno no Pátio** (`CINE.mglInverno`, 320 quadros, 280 de dano). O cabo bate no chão e o sino do templo soa longe; a cor vira azul-gelo. Uma nevasca de lado atravessa a tela e o rival vira uma pedra de gelo redonda com alça de bambu. O chão vira uma folha de gelo com uma mandala de quatro anéis no fim. A pedra desliza (28 no quadro 46), bate na parede e volta (36 no 100), a tacada a manda de novo (34 no 122) e o velho corre à frente raspando o caminho: quatro raspadas ritmadas (18, 20, 22 e 24, de 158 a 218) e ela para exatamente no centro. Silêncio, câmera baixa: ele bate a neve do gorro, ergue a pá e toca a pedra com o canto da lâmina; a mandala acende e a pedra estoura num floco de seis braços (88 no quadro 292). Abertura 10 + 28 + 36 + 34 + 84 das raspadas + 88 = 280.

**Vida e IA (versão final):** `hp 880` (a ficha previa 980; com a IA nova que joga a Pedra e Pá, 1080 vencia uns 66%). O Bloco da Pedra é de 110 quadros (era 80: a volta da Pedra e o passo para trás comiam o Bloco). A IA (`mglAiHook` em `moves/ice-special.js`) enche a pá com rotas que raspam, gasta o punhado em `K›H›SF` / `L1›H›SF` e corre atrás do Bloco; mede cerca de 0,7 Bloco por partida e 22% do tempo com punhado no nível normal.

## 33. Ceifador de Sangue (motor 4.0, kit novo)

Kit refeito do zero sobre o motor 4.0 (os 49 golpes do guia e o `L3`). Arquivos: definição e poses de locomoção em
`fighters/reaper.js`, desenho em `fighters/draw-reaper.js` (traje e HUD) e `fighters/draw-reaper-rig.js` (foice, corrente e
física), golpes em `moves/reaper.js` (mecânica e base), `reaper-special.js` (especiais, aéreos, supremo), `reaper-plus.js`
(direções e `LC`) e `reaper-combos.js` (sequências), efeitos em `fx/reaper.js`, sons em `audio/sfx-reaper.js`.

**Mecânica — Sangria, Colheita e o Cálice da foice** (estado da simulação, determinístico):
- **Sangria** (`O.cfBleed`, 0..100, no oponente): todo acerto com o campo `cut` abre ferida (`cut × 1,3`). Bloqueado abre um
  terço. Sem corte novo por 180 quadros a ferida coagula (−0,35/quadro).
- **Colheita** (campo `reap` = fração colhida): arranca a sangria — 60% vira dano extra no próprio golpe, 35% volta como vida,
  90% enche o Cálice. Colhem: o fim dos dez combos fluidos (`reap: 1`), a Colheita (↓ especial, `reap: 1`), a corrente
  (`SN`/`JS`, `reap: 0,5`), a Ceifada carregada ao máximo (`reap: 0,5`) e o supremo.
- **Cálice** (`F.cfBlood`, 0..100): três níveis (a cada terço). Por nível, os cortes ganham 5% de dano, 20% de sangria e 5%
  de roubo de vida, e a lâmina de sangue alcança 20 a mais (gancho genérico `hitPortal`: a caixa do corte se estende para a
  frente). Seca 0,03/quadro, espirra 6 por corte bloqueado e derrama quando ele apanha (2 + 4% do dano).
- **Gastos**: Ceifada carregada ao máximo com o Cálice ≥ 34 solta o **Crescente de Sangue** (`PROJ.cfCrescent`, bebe 34); o
  supremo bebe o Cálice inteiro (0,8 de dano por unidade) e colhe toda a sangria.
- Ganchos usados: `onTick`, `modHit`, `onContact`, `onDefend`, `hitPortal` (em `CHAR_DEFS.reaper`). Novo gancho genérico
  (retrocompatível): `CINE.<nome>.step(M, A, D, f)` roda a cada quadro da cinemática (`engine/cine.js`). O ponto `blade` dos
  acertos (`moves/common.js`) agora respeita a torção `aux` (lâmina virada nos cortes que sobem).
- A pegada (`cfGrip`): o oponente preso na lâmina (no ar, `cfHung`) ou arrastado de joelhos (`cfDragged`, animações
  genéricas de vítima).

**Golpes que pedem atenção**: `L3` Gancho da Nuca puxa (`pullTo`); `SN` Corrente Ceifadora (foice na corrente, `cfChain`,
volta à mão; o desenho estica a corrente da mão até ela); `SD` Colheita (perto colhe tudo; longe, com sangria ≥ 8, os
**espinhos de sangue** brotam sob o oponente e não se bloqueiam); `SB` Passo da Névoa (some e reaparece atrás); `X`
Colheita Rubra (`CINE.cfBloodMoon`: pendurado na lâmina, seis cortes, o gole e a ceifada; mais de 250 mesmo com o Cálice vazio).

**Combos fluidos** (todos fecham colhendo): `LC` Colheita Contínua (três cortes, o gancho que arrasta de joelhos, a
ceifada), `LCF` Marcha da Foice, `LCD` Cova Aberta (a lâmina fisga no ar e enterra), `LCU` Lua Pendurada (a Roda da Morte
desce com o oponente), `LCB` Travessia da Névoa (troca de lado), `KC` Dança do Coveiro, `KCF` Marcha do Coveiro, `KCD`
Enterro, `KCU` Forca, `KCB` Passo da Meia-Noite (troca de lado). Os de chute também abrem um corte antes da colheita.

Testes: `tests/reaper.test.mjs` (mecânica, especiais, combos, supremo, determinismo) e `tests/reaper-visual.test.mjs`
(efeitos, desenho da luta inteira sem NaN, HUD, boneco da seleção). Capturas: `ceifador` (mecânica à vista),
`ceifadorPerto`, `ceifadorEspeciais`, `ceifadorSupremo`, `ceifadorLutas` (`tools/scenarios-reaper.mjs`), além de
`cordas:reaper`, `golpes:reaper` e `vitrine:reaper`.

## 34. Monge da Gravidade (`monk`, motor 4.5, Ordem dos Monges)

Motor 4.5 (`engine: 4.5`), prefixo `grv`, arma do rig `sigil` (o Ferro do Templo na ponta solta do mala, pelos parâmetros `pl`/`pa`). O monge que nunca cai: baixo, atarracado, o mais largo da Ordem, tronco de barril, coque alto preso por um aro de ferro e um grampo atravessado. Túnica cinza-chumbo cruzada no peito, mangas largas presas por faixas amaranto, faixa de cintura amaranto de duas pontas curtas atrás, saia pesada até logo abaixo do joelho com sete pesos de chumbo na barra, aba da kasaya com o selo 垂 nas costas, canelas e pés enfaixados. Guarda em cavalo baixo e largo (os dois joelhos à mostra), tronco a prumo e as palmas segurando uma bola de ar pesado diante do ventre (um globo claro com anel amaranto, desenhado só parado, andando ou na guarda). Peça-assinatura: o MALA DE CHUMBO, doze contas do tamanho de um punho numa `PhysRope` que cruza o peito, e a ponta solta (5 nós) que termina no FERRO DO TEMPLO, prumo de ferro fundido do tamanho da cabeça. Quando `pl > 0,5` a mão segura a ponta e o ferro bate em arco. Saia, aba, mangas e pontas da faixa são `look.cloth`. Apanhando, ele balança como um joão-bobo: uma mola gira o esqueleto em volta dos pés, até 14°, em três oscilações. Arquivos: `src/fighters/monk.js`, `draw-monk.js`, `draw-monk-rig.js`, `draw-monk-motion.js`; `src/moves/monk.js`, `monk-plus.js`, `monk-special.js`, `monk-combos.js` (cadastra em `CHAR_DEFS`); `src/fx/monk.js`, `monk-combo.js`, `monk-cine.js`; `src/audio/sfx-monk.js`; `tests/monk.test.mjs`; `tools/scenarios-monk.mjs`.

**Mecânica: o PRUMO** (escrito no rival, `O.grvPrumo`, 0 a 100). É o quanto o centro de gravidade do rival saiu de cima dos pés. Nunca move o rival no palco: age no corpo dele.
- **Ganha** em `hit` cheio e em `block` (40%): leve 8, chute 11, pesado 16, especial 20, combo fluido 6 por golpe e +20 no último. O campo `grv` do golpe manda, e golpe baixo vale ×1,25. Cada ganho segura o Prumo por 40 quadros. Contragolpe, aparo, armadura e absorção não dão nada. Bloqueado, nunca passa de 99, e a sobra vira dano à guarda.
- **Perde** 0,45 por quadro depois de 40 quadros sem ganho (0,9 na guarda agachada) e 20 por dash. Ao cair, o Prumo vai a no máximo 60 e entra o descanso (150 quadros sem passar de 60 e sem Tombo).
- **VACILA (≥ 40):** a guarda sofre 1,5× nos golpes dele. Descida de chumbo: no ar e descendo, o rival cai mais rápido. Pouso preso: landLag de 8 a 12.
- **FORA DO PRUMO (≥ 70):** a guarda sofre 2×, com +3 de bstun e +3 de stun.
- **TOMBO (100):** o golpe que leva o Prumo a 100 no chão, sem guarda, ganha `big 2`, `kd` e +40 + 10 × o peso do rival de dano. O lado sai do embalo do próprio rival: vindo para o monge, ele cai de cara aos pés dele (`gb`); parado ou recuando, cai de costas (`wb` perto da parede). Round novo zera tudo.
- **No palco:** o fio de prumo amaranto do rival vai do umbigo até o chão, afastado da base para o lado em que ele cairia, e engrossa a partir de 40. Um prumo-fantasma marca onde ele cairia.
- **HUD:** `look.hudDraw` mostra um bonequinho do rival de pé numa base, ao lado do medidor, inclinado com o Prumo (a base fica amaranto e treme a partir de 70), e a barra com marcas em 40 e 70. `look.hudLabel`: PRUMO n, VACILA, FORA DO PRUMO, CAI DE CARA/CAI DE COSTAS (≥ 85), TOMBO!.

| comando | golpe | o que faz |
|---|---|---|
| especial | **Ferro em Arco** | O ferro sobe num arco de baixo para cima, alcance 230 (48). Tira muito do Prumo |
| → + especial | **Muralha que Anda** | Ombro e costas (kao) avançando 160, a prumo: dois acertos (68) |
| ↓ + especial | **Calço** | Agacha e bate a palma no pé da frente do rival: baixo, 30. O pé pesa e ele não sai do chão por 60 a 120 quadros (60 + 0,6 × Prumo). Os dois corpos se afastam no toque. Bloqueado, só cansa a guarda. Recarga 240 |
| ↑ + especial | **Colher o Tornozelo** | Antiaéreo: salto curto, a mão fecha no tornozelo (invulnerável no começo). O rival desce de uma vez e quica (60) |
| ← + especial | **Balança Vazia** | Recua meio passo e o ferro varre deitado (220): quem estava na ponta vem para perto (50). Recarga 180 |
| ↓ + pesado | **Assentar** | Pisão de zhenjiao: anel rente ao chão corre 170 para os dois lados, baixo (60). Contra quem está fora do prumo, a guarda sofre o dobro |
| ← + pesado | **Quadril que Gira** | Agarrão pelo cinto: gira o quadril sem sair do lugar, o rival passa por cima e cai do outro lado. Cobra o Prumo como dano (70 a 110) e o zera |
| no ar: especial | **Peso Parado** | Fica imóvel no ar como pedra que não cai e o mala varre à frente (170, 44) |
| no ar: ↓ + especial | **Telha que Escorrega** | Desce em diagonal de 45° com a saia aberta; quem é pego desce junto e é plantado no pouso (50) |
| supremo | **O Mundo Fora do Prumo** | `CINE.grvWorld`, 300 quadros |

Golpes de corpo: `L1` Palma no Centro, `L2` Cotovelo que Assenta, `H` Duas Palmas de Ferro, `HF` Ombro do Fardo, `HU` Erguer o Fardo, `K` Canela de Base, `KD` Varrer a Base, `LF` Passo a Prumo, `LU` Palma que Ergue o Teto, `LD` Toque no Joelho, `LB` Puxão de Manga, `KF` Sola que Empurra, `KU` Joelho de Barril, `KB` Coice do João-Bobo. No ar: `JL` Palma de Telhado, `JK` Joelho de Chumbo, `JH` Martelo de Templo, `JLD` Palma Vertical, `JHD` Fardo que Despenca, `JKD` Pisada de Cima. Etapas 2: `LF2` Segundo Passo Plano, `LD2` Outra Mão no Joelho, `LU2` Palma que Sobe Junto, `LB2` Manga que Enrola, `K2` Base Outra Vez, `KF2` Duas Solas Planas, `KD2` Gancho no Calcanhar, `KU2` Joelho Acima da Cabeça, `KB2` Volta do João-Bobo. 49 golpes.

Combos fluidos. Todos são `multi`, cancelam no supremo e terminam com `big 2`. O último acerto dá +20 de Prumo e pode virar Tombo.
- **Leve:**
  - `LC` **Contar as Contas** (o mala no punho: quatro palmas no ritmo das contas, um clique de chumbo por palma; na última ele solta a ponta e o ferro dá a volta e pontua no peito; 122).
  - `LCF` **Avanço de Pés Planos** (palmas alternadas sem subir nem descer, a câmera inclina a cada passo; 120).
  - `LCD` **Tirar o Centro** (as palmas travam o quadril dele a um braço de distância, ergue dois dedos, gira 90° e larga: ele cai de lado pelo próprio peso; 120).
  - `LCU` **Saco de Arroz** (lança, sobe atrás, põe o rival deitado por cima dos ombros no ápice e descem juntos; ele desaba do ombro no chão; 118).
  - `LCB` **Volta do Daruma** (deita para trás sem tirar os calcanhares, passa por baixo do braço dele e volta batendo as costas, trocando de lado; 122).
- **Chute:**
  - `KC` **Pé que Não Sai** (cinco chutes sem o pé de apoio sair do lugar; 136).
  - `KCF` **Empurrar a Carroça** (dois chutes baixos, o ombro plantado e três saltinhos de sola até a parede; 134).
  - `KCD` **Sentar no Fardo** (o rival de joelho; o monge sobe na coxa dobrada dele e pisa no ombro; 140).
  - `KCU` **Erguer e Largar** (sobe com dois joelhos, segura o pé no alto e larga; 138).
  - `KCB` **Balança de Dois Pratos** (ele afunda num pisão e o rival sobe do outro lado, por cima dele; 130).

**O Mundo Fora do Prumo** (`CINE.grvWorld`, 300 quadros):
- **0 (`grvXNail`):** ele crava o Ferro do Templo no chão (abertura de 10) e o fio de prumo do rival aparece.
- **24 (`grvXTurn`):** gira o mala como manivela, com a câmera em dutch de até 9°, e o "baixo" do rival vira a parede de trás: ele cai de lado pelo palco e bate nela (28 em 52).
- **70 (`grvXDiag`):** o baixo vira a diagonal do canto alto até o pé do monge: ele escorrega por uma rampa invisível e encontra a palma (32 em 96).
- **110 (`grvXCross`):** o baixo vira a outra parede: ele cruza por cima do monge, leva o ferro de passagem (36 em 128) e bate do outro lado (40 em 150).
- **170 (`grvXDrop`):** o baixo volta ao chão, triplicado: ele despenca diante do monge, que espera em cavalo.
- **Antes do final:** o Prumo que havia vira dano, 0,5 × o Prumo até 50 ("PRUMO COBRADO +n").
- **200 (`grvXCrash`):** o pisão de zhenjiao no impacto (140, `gb`, anel de choque e poeira).
- **230 a 300 (`grvXSettle`):** o ferro volta à ponta do mala, ele assenta e a saia pesada balança e para. O Prumo do rival vai a 0, e o rival se levanta a 130 dele.
- **Total:** 286 mais o bônus. A tabela da ficha soma 276 sem a abertura.
- **Câmera:** segue o rival nas paredes e no alto e enquadra os dois na palma, no ferro e no pisão. As paredes da cena ficam 120 para dentro do palco.

**Movimento (perfil 4.5).** `weight 1.6`, `lead 'hip'`, `antic 0.75`, `over 0.2` (o golpe para onde tem de parar), `snap 1.25`, `follow 0.35`, `squash 0.45`. Há perfil por golpe para os golpes de base, especiais e combos. Ganchos do perfil:
- **A prumo:** fora do golpe, o tronco volta 60% para a vertical.
- **João-bobo:** apanhando, a mola balança o corpo em volta dos pés.
- **Ar:** `grvRise`, `grvApex`, `grvFall`. Freada: `grvBrake`. Alerta: `grvAlert` (afunda e abre as palmas).
- **Gestos:** `fid.grvBead` (passa uma conta), `fid.grvIron` (ergue o ferro diante do olho como pedreiro) e `fid.grvRock` (balança calcanhar e ponta).

Ganchos usados: `onTick`, `onStart`, `modHit`, `onContact`, `afterState`, `look.attach`, `look.cloth`, `look.idleFn`, `look.hudLabel`, `look.hudDraw`, `aiHook`.

A IA constrói o Prumo de perto com golpes baixos; com o rival ≥ 70 no chão, busca o golpe rápido, e o Tombo sai sozinho; contra quem pula muito, usa o Calço e o Colher o Tornozelo; perto, com Prumo ≥ 40 e o rival parado, usa o Quadril que Gira; no pouso preso do rival, usa o Assentar ou o Tirar o Centro; com a barra cheia e perto, chama o supremo.

## 35. ShenHuan, o Guerreiro de Jade (motor 4.0)

Motor 4.0 (`engine: 4`), id `shen`, prefixo `shn`, glifo 玉, cenário `temple`. General chinês de magia de jade, criação própria a partir de peças históricas de domínio público: o traje funerário de placas de jade costuradas com fio de ouro (金缕玉衣), o tubo cong (琮), o disco bi (璧), o dragão chinês (龙), o guandao (偃月刀), o selo imperial (玉玺) e o ditado 宁为玉碎 ("antes jade partido"). Lamelar de placas de jade com costura de ouro no peito, nas costas, nos braços (ombreira de cabeça de fera, 吞肩) e nas braçadeiras, saia de placas em painéis por coxa, túnica carmim com abas longas (pano físico, `look.cloth`), calça escura, botas altas com biqueira de jade, o disco bi grande no lado de trás do peito (fora do caminho do braço da frente; acende com o jade), coque com a coroa de jade (guan), grampo de ouro e duas fitas vermelhas longas (`PhysRope`), rosto sério de sobrancelha forte; o olho acende verde quando ele lança jade e as placas acendem com a barra. Com a vida baixa a armadura se parte de um jeito que lê na distância da luta (`shnArmorWear`): trincas com o traço escuro e a borda clara, buracos de placa mostrando o pano escuro com a borda esfiapada, placas penduradas pelo fio de ouro balançando (na barra da couraça e no braço da frente) e placas que caem (lascas do Kairos). Guerreiro de média distância, forte e um pouco lento, que controla o palco: 1050 de vida, peso 1,08, dois pulos e um dash aéreo.

**O guandao "Crescente de Jade"** é a arma longa do rig (`weapon: 'spear'`, `spearLen` 236, `sa/sg/sb/sbw/spear` como a Lança da Tempestade), desenhado por `look.drawSpear` (`draw-shen.js`): haste laqueada escura com três anéis de ouro e a empunhadura de cordão vermelho, a boca de dragão de ouro (吞口) segurando a lâmina, a lâmina de jade em meia-lua com nuvem entalhada, o entalhe e o espigão das costas, a borla vermelha (`PhysRope`) e o conto de bronze. `shnFit` encaixa as poses (membros a 62/87) e desliza a mão de trás pela haste até alcançar. **O rastro** é próprio (o leque genérico fica desligado, `look.smear: 0`): por quadro, `shnTrailStep` guarda o pivô (a mão da frente), o ângulo da haste e as distâncias da ponta e do começo da lâmina (58% da arma); `shnDrawTrail` interpola o ângulo entre os quadros, então as bordas seguem o arco de verdade, e desenha uma faixa só na lâmina, grossa e clara na frente, afinando e sumindo atrás, com miolo de jade e o fio branco na borda. No hitstop o rastro congela e vai sumindo.

**Mecânica: a Muralha de Jade.** Tudo é estado da simulação, em `moves/shen.js` (e o resto em `shen-special.js`).

- **Jade** (`F.shnJade`, 0 a 100; o round começa em 50): +0,22 por ponto de dano dado, +5 por golpe defendido (+8 no aparo; evento `shnAbsorb`) e +0,03 por quadro de luta. Custos (`jade` no golpe, pago no quadro em que a magia sai): meia-lua 10, disco 20, pilar 35, estilhaçar 0 com pilar de pé e 20 sem, dragão de graça, aéreos 8. Sem jade, o especial não sai e a recusa aparece (`shnDeny`, com `need` e `have`; o texto FALTA JADE).
- **Pilar de Jade** (`↓ + especial`, `PROJ.shnPillar`, 72 × 170): nasce embaixo do oponente se ele está a até 360, senão 240 à frente de ShenHuan, sempre com folga de 130 da parede da arena. Antes, 14 quadros de rachadura de aviso no chão (`shnPillarMark`); a erupção sobe em 7 quadros, acerta uma vez (58, meio, bloqueável), leva o atingido no topo e o joga para o lado de longe de ShenHuan (`pushSide`). Fica de pé 300 quadros (`shnPillarSink` no fim), até dois (o terceiro desfaz o mais velho; um pilar novo a menos de 150 de outro dele o substitui). O cong é desenhado como caixa (face, lado e tampo, o canal liso no meio de cada face, os blocos de canto em andares com o rosto de olhos redondos dobrando a quina, a gola redonda saindo do tampo) e sai do chão em vez de esticar.
- **O pilar é parede de verdade** (opções genéricas da parede sólida, abaixo): ninguém atravessa andando (pulando por cima, passa); o arremessado com `wb` quica nele como na parede da arena, uma vez por combo (`wbUsed`), com `wallSplat` e o evento `wallBounce` (`wx` = a face do pilar, `ptype: 'shnPillar'`), e o pilar racha; projétil do oponente se desfaz nele (e racha); golpe do oponente que bate nele racha (três rachaduras e estilhaça, `projEnd` com `why: 'break'`). ShenHuan atravessa os próprios pilares (`ownerPass`; o jade fica translúcido em volta dele, com o contorno tracejado), **mas dentro do pilar ele não está protegido**: com o corpo dele sobreposto ao pilar, golpes e projéteis mirados nele passam (o pilar só protege o que está atrás dele).
- **Ressonância** (`shnResonate`): o projétil de jade dele que atravessa um pilar dele de pé ressoa uma vez: 1,35× mais rápido, 1,45× o dano, maior, e o pilar soa como pedra de sino (`shnResonate`, os anéis no pilar).
- **Estilhaçar** (`← + especial`): o pilar mais perto explode num leque de lascas na direção do oponente (`shnShardFan`, três acertos: dois o seguram de pé, o último lança), de graça; sem pilar, uma explosão curta de espinhos à frente (baixo, dois acertos) por 20.
- **Golpes de parede** (`shnWall` no acerto, escolhido em `modHit`): com um pilar dele até 250 atrás do oponente (ou a parede da arena até 210), o golpe arremessa (`wb`) e a pegada do combo solta até o quique e pega de novo; sem parede, o mesmo golpe segura o oponente de pé. **Por cima do pilar** (`shnOver`, no fecho de `LCF` e `KCF`): se o quique do combo já foi gasto no pilar, o fecho joga o oponente para o alto e, acima do topo, ele é levado para o outro lado (`shnOverStep`) em vez de ficar prensado na face. Todos os combos fluidos funcionam com e sem pilar.
- **HUD:** `look.hudDraw` desenha uma fileira de dez placas de jade costuradas com fio de ouro que acendem com a barra (a placa da vez enche aos poucos; cheia, pulsa) e dois cong pequenos, um por pilar de pé; `look.hudLabel` diz JADE n · PILARES k/2, SEM JADE quando falta, e com a barra do supremo cheia e pilar de pé, 宁为玉碎 · N PILAR(ES) SOMA(M).

| comando | golpe | |
|---|---|---|
| especial | **Lâmina Crescente** | 10 de jade. A meia-lua de jade reta; ressoa num pilar. |
| → + especial | **Disco Bi** | 20 de jade. Bumerangue: acerta na ida (empurra) e na volta (puxa) e volta para a mão; ressoa num pilar. |
| ↓ + especial | **Pilar de Jade** | 35 de jade. O cong nasce embaixo do oponente (ou à frente), lança e fica de pé. |
| ↑ + especial | **Dragão de Jade** | De graça. Anti-aéreo invulnerável nos quadros 1 a 10: agacha com a lâmina rente ao chão e sobe de joelho erguido varrendo o guandao para o céu, com o dragão de jade subindo em espiral em volta dele. Dois acertos. |
| ← + especial | **Estilhaçar** | O pilar mais perto vira um leque de lascas (de graça); sem pilar, espinhos por 20. |
| ↓ + pesado | **Raízes de Jade** | Crava o guandao: espinhos correm rente ao chão, baixo, derruba. |
| ← + pesado | **Crescente Giratório** | Giro inteiro com a lâmina estendida; joga na parede ou no pilar. |
| no ar: especial | **Placas Cadentes** | 8 de jade. Três placas do traje em diagonal para baixo, que voltam para ele. |
| no ar: ↓ + especial | **Queda do General** | 8 de jade. Mergulho de lâmina; no pouso, espinhos para os dois lados. |
| supremo | **Antes Jade Partido** | Ver abaixo. |

Golpes de corpo: `L1` Corte do Crescente, `L2` Volta do Conto, `L3` Estocada da Boca do Dragão, `H` Corte da Lua Cheia (carrega), `HF` Avanço do General, `HU` Lua que Sobe, `K` Bota de Jade, `KD` Varrida do Conto, `LF` Passo do Crescente, `LU` Corte ao Céu, `LD` Corte nas Canelas, `LB` Recuo da Haste, `KF` Chute do Estribo, `KU` Chute da Haste, `KB` Coice do Cavalo de Guerra; no ar `JL` Corte no Ar, `JK` Joelho de Jade, `JH` Lua que Cai, `JLD` Corte que Desce, `JKD` Pisada do General, `JHD` Lâmina que Crava.

Combos fluidos, cada um com arte de guandao de verdade e uma peça de jade própria (`moves/shen-combos.js`, desenho em `fx/shen-combo.js`). Leve: `LC` Três Luas (três meias-luas ficam paradas no ar e se fecham nele), `LCF` Marcha da Muralha (pilares pequenos sobem atrás dele no avanço; a varrida do meio joga contra o pilar ou a parede, se houver, o gancho o pega na volta e o fecho o joga por cima do pilar), `LCD` Raízes nas Canelas (espinhos prendem as canelas, o golpe de cima quica no chão), `LCU` Dragão que Sobe (o dragão chinês em C enrola, lança e ele crava de cima), `LCB` Selo do Outro Lado (salta por cima apoiado na haste e o selo 玉 carimba do outro lado). Chute: `KC` Discos em Órbita (discos bi giram em volta dele e saem a cada chute), `KCF` Escudo de Placas (placas do traje viram escudo no avanço; o golpe do escudo joga contra o pilar ou a parede, e o fecho por cima do pilar), `KCD` Mortalha de Jade (placas costuradas com ouro prendem as pernas e o calcanhar as parte), `KCU` Escada de Placas (degraus de placa no ar), `KCB` Estandarte Giratório (o guandao gira por cima da cabeça enquanto ele passa por baixo e vira o lado). `LCF` e `KCF` usam o pilar como parede quando há; os dez fecham todos os acertos com e sem pilar.

**O dragão** (`fx/shen-dragon.js`, usado no supremo, no Dragão de Jade e no Dragão que Sobe): cabeça com chifres de cervo de marfim, boca que abre com presas e língua, bigodes longos em corda (`PhysRope`) que arrastam, crina em mechas, crista na sobrancelha, barbatana na bochecha, barba e o olho dourado aceso; corpo de escamas em meia-lua em dois tons de jade com luz em cima e o fio especular, espinhos no dorso deitando para o rabo, barriga em placas, quatro patas (coxa, chama no cotovelo, canela e quatro garras de marfim que abrem e fecham) e o rabo afinando até o tufo. Enrolado na gaiola, o trecho de trás é desenhado antes dos pilares e o da frente depois; as patas de lá antes do corpo e as de cá depois.

**Antes Jade Partido** (宁为玉碎; `CINE.shnJade`, 340 quadros, roteiro em `moves/shen-special.js`, desenho em `fx/shen-cine.js`): finca o guandao e cai uma noite funda de tinta (azul-petróleo quase preto, aguadas de nanquim no céu) em que só o jade brilha: o disco bi do tamanho do céu, a gaiola, os veios e o dragão. A gradação do Kairos é leve (os lutadores ficam com a cor deles: o carmim, o ouro e o rosto continuam saturados), o chão ganha a luz do jade em volta da gaiola e cada lutador um halo de jade atrás, para o traço preto ler no escuro. Quatro pilares cong sobem e prendem o oponente numa gaiola costurada com fio de ouro; o chão racha em veios de jade; o dragão sai da terra, dá a volta na gaiola e aperta quatro vezes; ShenHuan sobe pela cabeça do dragão e desce num corte vertical enorme, e o dragão se desfaz em jade; o Selo Imperial (玉玺 quadrado vermelhão, faixas de ouro, a grega 回 entalhada e um dragão de jade esculpido no puxador) desce e carimba: a marca 宁为玉碎 (letras brancas de selo, lidas de cima para baixo e da direita para a esquerda, borda irregular e textura de tinta) fica no chão e aparece também em pé na tela por um instante, com os anéis da onda de choque; quadro de impacto em tinta e jade; tudo estilhaça em lascas 3D. 276 de dano base (28 de entrada, 18+18+20+22 do aperto, 46 do corte, 124 do carimbo). Cada pilar dele de pé quando o supremo pega é absorvido pela gaiola (`shnXAbsorb`) e soma um golpe de lascas de 20 (até dois: `CINE.shnJade1`, `CINE.shnJade2`; 296 e 316). Usa `Kairos.grade`, `shot`, `wave`, `impactFrame`, `light`, `blur`, `ramp`, `debris` com tipos próprios (`Kairos.defineKind`: `shnPlate`, `shnShard`, `shnBi`).

**Entrada e vitória** (`fx/shen-scene.js`, pelo quadro da animação; o boneco da seleção faz a mesma animação sem os efeitos): na entrada um cong brota do chão em volta dele, treme, racha e estoura em lascas; ele sai de dentro abrindo os braços, gira o guandao duas voltas numa mão, finca o conto no chão (anel de ouro) e faz a saudação marcial. Na vitória ele gira o guandao três voltas por cima da cabeça, o conto bate no chão, sobem o anel de jade e três pilarzinhos cong atrás dele, e a pose final fica com o disco bi aceso e as fitas no vento.

Som próprio (`audio/sfx-shen.js`): pedras de sino (bianqing) na escala pentatônica, gongo, o assobio do guandao, o estalo de cristal, o jade que racha, a pedra que sobe e afunda, o rugido do dragão e o carimbo.

Ganchos usados: `onTick`, `canStart`, `modHit`, `onContact`, `onDefend` no `CHAR_DEFS`; `aiHook` em `AI_PLUS.shen` (tudo pesado pelo nível da IA, e os especiais ficam mais frequentes nos níveis altos: ergue o pilar em quem está no meio do palco, fecha o combo de parede quando o pilar está atrás do oponente, atravessa o próprio pilar e vira o lado quando o pilar está entre os dois, estilhaça quando o oponente encosta no pilar, disco de longe, meia-lua de média distância, o dragão no plano de anti-aéreo, e guarda o supremo para quando há pilar de pé); `look.attach`, `look.drawSpear`, `look.drawBack`, `look.drawBody`, `look.drawFront`, `look.hudLabel`, `look.hudDraw`; o gancho por quadro `'frame.shen'` (entrada e vitória); um invólucro em `Present.handle` (o quique no pilar faz efeito no pilar, não na parede da arena).

**Mudanças no motor (genéricas e retrocompatíveis).** Em `engine/projectile.js`, `solidPush`: a parede sólida (`PROJ.<tipo>.solid`) ganhou três opções, todas opcionais. `ownerPass`: o dono atravessa a própria parede. `bounce`: quem vem arremessado com `wb` (em `juggle` ou `hitstun`, a mais de 280 contra a parede) quica nela como na parede da arena (gasta `wbUsed`, volta a 42% com no mínimo 260, sobe a pelo menos 620, `wallSplat`, evento `wallBounce` com `side`, `wx` = a face da parede, `ptype` e `pid`), e a parede com `wallHp` racha a cada quique. `pushSide(M, P, F, caixa)` → ±1: para que lado o corpo sai (padrão: o lado do centro em que ele está). E `wallOpenToOwner(M, P)`: a parede com `ownerPass` não protege o dono enquanto o corpo dele está dentro dela; vale para os golpes (`engine/combat.js`, `findHit`) e para os projéteis (`projStep`). Sem as opções, nada muda: as paredes que já existiam (gelo, maré, tinta, exorcista) não as usam e as impressões digitais `tests/*-v4.test.mjs` continuam iguais. Testes em `tests/shen.test.mjs` (os "motor:" usam uma parede de teste sem personagem).

Equilíbrio (IA × IA, ShenHuan contra os 30, três sementes e os dois lados, 180 partidas por nível): 51% no nível 4, 40% no 6 e 45% no 8. Capturas: `node tools/shot.mjs shen` (também `shen2`, `shenPilar`, `shen3`, `shenParede`, `shenX`, `shenPerto`, `shenRosto`, `shenCena`, `shenLutas`, `shenSelecao`, `vitrine:shen`, `shenFilme:<golpe>:<passo>[:dist:zoom]`, `shenFluido:<combo>:<passo>[:pilar]`, em `tools/scenarios-shen.mjs`).

## 36. Smeu, o Espírito Faminto (motor 4.0)

Motor 4.0 (`engine: 4`), id `smeu`, prefixo `smu`/`SMU`, cenário `temple`. Criação própria, com o clima de mundo dos espíritos e
vestido no folclore chinês de domínio público do Festival dos Fantasmas Famintos (lanternas de lótus no rio, papel-moeda 金纸,
lingotes de papel 元宝, pássaros de papel recortado 剪纸). Nada copiado de filme: sem máscara branca, sem dragão, sem bichos de
fuligem, sem nomes. Corpo de sombra azul-preto (miolo escuro, contorno de tinta, borda clara e fiapos), alto e esguio, braços finos
e **dedos longos**; no lugar da cabeça uma **lanterna de papel** oval (costelas de bambu, tampa e base laqueadas de vermelho, borla
`PhysRope`) com o rosto pintado a tinta vermelha que muda de expressão (calmo, ansioso, sorriso largo de fome, dor) e a luz de
dentro que acompanha a fome. Para morder o papel rasga ao longo das costelas numa boca escura de dentes de papel com o ouro no
fundo (`bl` da pose; `cl`/`ca` esticam o pescoço de fumaça). Manto de papel-moeda (pano desenhado célula por célula), véu de sombra
dos ombros ao chão atrás e na frente (pés só aparecem nos chutes, enrolados em fumaça), colar de moedas de papel (`PhysRope` presa
nos dois lados), fiapos de fumaça que sobem das costas (cordas de gravidade negativa) e lanterninhas de lótus em `OrbitSwarm`
(mais lanternas quanto mais cheio). Agarrador e comedor de projéteis: 1080 de vida (`rig.scale` 1,12, `hr` 19). `aux`/`nk` são as
mãos: 0 solta, 1 oferecendo, 2 garra, 3 tapa, 4 aponta, 5 lingote, 6 pó de ouro. Arquivos: `fighters/smeu.js`,
`fighters/draw-smeu-rig.js`, `fighters/draw-smeu.js`, `moves/smeu.js`, `moves/smeu-special.js`, `moves/smeu-plus.js`,
`moves/smeu-combos.js`, `fx/smeu.js`, `fx/smeu-combo.js`, `fx/smeu-cine.js`, `audio/sfx-smeu.js`, `tests/smeu.test.mjs`,
`tools/scenarios-smeu.mjs`.

**Mecânica: a Fome.** Tudo é estado da simulação, em `moves/smeu.js`.

- **Saciedade** (`F.smuFull`, 0 a 100; o round começa em 40). Os números ficam juntos em `SMU_TUNE`. A fome volta sozinha, por
  quadro de luta e **por faixa** (a digestão): 0,003 faminto, 0,006 saciado e 0,035 cheio (o cheio é um pico: sem comer, de 100
  até sair da faixa leva ~15 s); cada ponto de dano levado tira 0,018 (o papel-moeda escapa do corpo, `smuSpill`). Sobe
  comendo: **cada acerto dele** (+4, golpe ou projétil, menos a lama do Expurgo), a mordida que acerta (+7 a mais, `bite: true`
  no acerto; os dez combos fluidos mordem), engolir o oponente (+8 no gole e +8 por mastigada, 32, mais os acertos das
  mastigadas e do cuspe), projétil engolido (6 + 0,3 por ponto de dano dele, até 20) e o próprio lingote comido de volta no
  chão (+18; a Oferenda custa 12).
  Medido em partidas de CPU contra o elenco inteiro (níveis 4, 6 e 8): faminto 28–30% do tempo, saciado 41–49%, cheio 22–32%, e
  as três faixas aparecem em 83–92% das lutas.
- **Faixas** (`F.smuBand`, aviso `smuBand`): FAMINTO abaixo de 30, SACIADO de 30 a 69, CHEIO de 70 para cima, com 2 pontos de folga
  na descida. Faminto: tamanho 0,9, anda 12% mais rápido, 92% do dano, pula 4% mais alto e o Devorar suga de mais longe (400).
  Saciado: 96% do dano. Cheio: tamanho 1,22, anda a 86%, 100% do dano, pulo 14% mais baixo, sem dash no ar e os pesados aguentam
  um golpe (armadura de um acerto, `smuArmorOn`/`smuArmorBreak`). A troca de faixa incha ou murcha numa mola (passa um pouco do
  ponto e volta) sem travar o controle.
- **Devorar** (`SN`): a lanterna rasga e ele inspira (quadros 12 a 33). Projéteis do oponente são puxados e engolidos; quem está
  de pé no chão é puxado para a boca e anda contra o vento (o lento genérico `moveK`/`moveT` em 0,4); colado no quadro 30, é
  **engolido** (`SG`): agarrão que não se bloqueia e não pega quem está no ar. Lá dentro ele some (`F.hideT`), leva três
  mastigadas (14, 16 e 18; o nocaute fica para o cuspe, 30) e sai cuspido com moedas, derrubado. No véu aparece o volume de quem
  foi engolido: calombos que andam (cabeça, joelho, cotovelo) com o pano esticado e contornado, uma mão ou um pé empurrando de
  dentro e o ouro brilhando a cada mastigada.
- **Oferenda** (`SF`, custa 12): cospe um lingote 元宝 em arco. Acertou, o oponente fica **Ganancioso** (`O.smuGreedT`, 240
  quadros) e o Devorar o puxa de 260 mais longe. Errou ou foi bloqueado: o lingote fica no chão como isca (até 3, 420 quadros);
  quem pisa fica Ganancioso, e o Smeu passando por cima come de volta.
- **Expurgo** (`SD`, precisa de 30): vomita tudo num jorro de lama preta, moedas e papel que bate no chão e corre numa onda (quatro
  acertos). Dano 30 mais 1,1 por ponto gasto; sobra 6 e ele volta Faminto.
- **Recusa** (`smuDeny`): Oferenda sem 12 e Expurgo sem 30 não saem nem caem no Devorar (NADA PARA OFERECER / FALTAM N PARA
  VOMITAR).
- **HUD**: `look.hudDraw` desenha a barra de saciedade com as três faixas marcadas e os lingotes no chão ao lado; `look.hudLabel`
  diz a faixa, a saciedade, o ouro no chão e a ganância.

| comando | golpe | |
|---|---|---|
| especial | **Devorar** | Suga projéteis e engole quem está colado no chão. |
| → + especial | **Oferenda** | Custa 12. Lingote em arco: ganância ou isca no chão. |
| ↓ + especial | **Expurgo** | Precisa de 30. Vomita tudo; dano pela saciedade gasta. |
| ↑ + especial | **Revoada de Papel** | Anti-aéreo, invulnerável no começo, pássaros de papel. |
| ← + especial | **Desvanecer** | Some em fumaça (invulnerável) e reaparece atrás do oponente; recarga. |
| ← + pesado | **Pescoço de Lanterna** | O pescoço de fumaça estica e a lanterna morde longe (puxa para perto). Cheio, sai o `HBc` escondido: o mesmo bote com o pescoço em arco baixo e a caixa na altura da cabeça de quem é menor. |
| ↓ + pesado | **Mão que Oferece** | Pó de ouro varrido rente ao chão. |
| no ar: especial | **Chuva de Papel-Moeda** | Quatro notas em leque para baixo. |
| no ar: ↓ + especial | **Lanterna que Cai** | Mergulho de lanterna acesa; o pouso solta lanternas de rio para os dois lados. |
| supremo | **Banquete do Rio das Lanternas** | Ver abaixo. |

Golpes de corpo (mão aberta, dedos, manto, fumaça e mordida; nada de chute de caratê): `L1` Dedos Longos, `L2` Mão de Fumaça, `L3`
Mordida Curta, `H` Abraço do Manto, `HF` Mão Estendida, `HU` Manto que Sobe, `K` Canela de Fumaça, `KD` Rasteira do Véu, `LF`
Deslize Faminto, `LU` Dedos que Sobem, `LD` Mão no Lodo, `LB` Recuo de Fumaça, `KF` Pé de Névoa, `KU` Coice da Sombra, `KB` Volta
do Véu; no ar `JL` Dedos no Ar, `JK` Joelho de Fumaça, `JH` Manto Aberto, `JLD` Mão que Desce, `JHD` Queda do Manto, `JKD` Pisada
de Sombra.

Combos fluidos, cada um com peça própria (`fx/smeu-combo.js`) e mordida: `LC` Três Mordidas (marcas de mordida douradas ficam no
ar), `LCF` Ponte Vermelha (a ponte arqueada nasce sob ele e o leva por cima), `LCD` Lodo do Rio (lama preta e mãos de sombra
seguram as canelas), `LCU` Lanternas que Sobem (lanternas de lótus erguem o oponente), `LCB` Porta de Papel (a porta de correr
sobe entre os dois e ele a atravessa). Chute: `KC` Redemoinho de Notas (o manto vira um redemoinho de papel-moeda), `KCF` Balsa de
Lanternas (uma balsa pequena sob os pés dele), `KCD` Ficha de Madeira (a ficha 浴 da casa de banhos gira nas canelas e desce de
cima), `KCU` Revoada que Bica (pássaros de papel bicam em volta), `KCB` Vapor do Banho (vapor quente sobe em plumas e fitas
enroladas que se desfazem, e ele some dentro). As mãos do Lodo do Rio saem de uma poça com ondulações: braço que afina, palma
aberta, quatro dedos compridos e o polegar, brilho molhado e lama pingando. Cada combo fecha com o seu (efeito do último acerto):
Três Mordidas e Ficha de Madeira com o quadro de impacto em tinta e papel dourado; Ponte Vermelha com uma lanterna que estoura em
tiras vermelhas e douradas; Lodo do Rio com um gêiser de lama preta; Lanternas que Sobem com pétalas e brasas; Porta de Papel com
a porta virando tiras e lascas; Redemoinho de Notas com a espiral de notas e moedas; Balsa de Lanternas com o rio espirrando;
Revoada que Bica com os pássaros explodindo; Vapor do Banho com a nuvem quente. Nesses oito o quadro de impacto genérico do
`big: 2` é apagado (`smuFinishCore`), menos no nocaute.

**Banquete do Rio das Lanternas** (`CINE.smuBanquet`, 340 quadros, `fx/smeu-cine.js`): no lugar do ideograma genérico do super
(tirado no `frame.smeu`), um anel de ouro se fecha em volta dele, doze lanternas de lótus acendem no anel e notas giram para a
boca; a luz acaba; o palco vira um rio raso e escuro que espelha o céu do crepúsculo; centenas de lanternas de lótus acendem em
ondas a partir dos pés dele; ao longe passa uma balsa de lanternas e, no horizonte, uma fileira de janelas acesas corre rente à
água. O Smeu cresce até o céu, afundado no rio até a cintura (o gigante é o próprio desenho dele, `smuDrawStatic`, desenhado na
unidade e escalado em 4,2 no canvas, então o contorno de tinta engrossa junto; o véu ondula na barra e nas dobras; na água só o
brilho da lanterna e riscos quentes quebrados, nada do corpo boiando); a lanterna rasga numa boca de ouro e
ele inspira tudo (lanternas, papel-moeda, a água e o oponente, que entra pela boca por baixo da cabeça desenhada na frente). Dentro
dele: um corredor de costelas de bambu e papel vermelho aceso, duas fileiras de lanternas vermelhas penduradas, um rio preto com
lanternas de lótus, papel-moeda e moedas vindo para a câmera e o oponente girando; quatro mordidas fecham os dentes de papel (22,
24, 26, 30). Sobe pela garganta, cospe o oponente num gêiser de moedas e pássaros de papel (136), encolhe de volta, faminto, e o
rio baixa com as lanternas subindo. A saciedade inteira vira dano extra (0,7 por ponto) e ele termina com 4 (Faminto): 260 de base
mais o extra. Usa `Kairos.grade`, `shot`, `wave`, `impactFrame`, `bloom`, `light`, `chroma` e `debris` (`smuCoin`, moeda de furo
quadrado; `smuIngot`, 元宝; `smuBird`, pássaro recortado; `smuNote`, papel-moeda). Som próprio (`audio/sfx-smeu.js`): papel,
moedas de papel, sinos de vento, a vela que tremula, a respiração dele, o gole, o mastigar, a lama, as asas de papel, a madeira da
porta, da ponte e da ficha, o vapor e a flauta xiao (soprada, com vibrato) no supremo.

**Ganchos genéricos novos (retrocompatíveis; sem o campo nada muda):**
- **`F.sizeK`, tamanho do lutador.** Simulação: `sizeOf(F)` (`engine/combat.js`) devolve `F.sizeK || 1`; `worldBox` multiplica a
  caixa (acerto, dano, rebate) em volta da âncora no chão; `hurtboxes` usa o fator nas caixas de corpo de `juggle`/`frozen`;
  `resolvePush` (`engine/sim.js`) e o empurrão dos projéteis sólidos (`engine/projectile.js`) usam a largura no tamanho;
  `spawnProjectile` escala a saída do projétil em volta do lutador, a não ser que o projétil tenha `worldOut: true` (o `init`
  já põe a posição no mundo). Vista (`v3/view.js`, `applySize`): o corpo físico continua no tamanho do rig e o esqueleto
  desenhado cresce em volta da âncora; `S.R` vira um rig escalado e `S.k` guarda o fator (pano em `v3/cloth.js`, cordas, aparelho,
  rastros e efeitos leem as juntas já no tamanho); o recuo e o impulso do corpo voltam para o referencial do rig (`bodyPt`); a
  lâmina curta (`swTip`) cresce junto; o baque do Kairos (`v4/view.js`) cai no mundo no tamanho certo. O treino desenha o
  empurrão na largura certa (`ui/training.js`) e os patins da Faísca param no corpo do oponente na largura dele
  (`fscBumpLimit`, `moves/spark.js`). Determinístico; quem usa hoje: o Smeu (a fome muda o tamanho dele). Fica de fora (de
  propósito, não mede a largura do corpo): os deslocamentos fixos de quem segura ou aparece colado no oponente (`pullTo`,
  teleportes e pegadas de outros lutadores) e o alcance estimado pela IA genérica (`moveReach`, `aiMoveTable`).
- **`F.hideT`, esconder sem trocar de animação** (apresentação): enquanto `F.hideT > 0` a vista some com o lutador e a sombra no
  chão (`S.hideK`, lido em `drawShadow`, `fighters/draw.js`) e volta aos poucos. O Smeu usa no engolido.

Ganchos do `CHAR_DEFS`: `onTick`, `afterState`, `canStart`, `onStart`, `modHit`, `onContact`, `onDefend`; `aiHook` em
`AI_PLUS.smeu` (a IA devora projétil vindo e o Ganancioso de longe, castiga com o Devorar quem fica preso numa recuperação longa,
mais quando está faminta; quase não usa o Devorar no neutro contra a CPU esperta; faminta, procura comida: volta ao próprio ouro,
estica o Pescoço de Lanterna e puxa as Três Mordidas; só vomita bem cheia (90) ou para fechar a luta e só oferece ouro com 40 ou
mais; desvanece encurralada; a agressividade acompanha o nível da CPU); `look.attach`, `look.hudLabel`, `look.hudDraw`,
`look.drawBack/drawBody/drawFront`.
Testes: `tests/smeu.test.mjs`. Capturas: `node tools/shot.mjs smeu` (também `smeu2`, `smeuFome`, `smeuTamanhos` com as caixas da
simulação nas três faixas, `smeuEngolir`, `smeuOuro`, `smeu3`, `smeuX[:faixa]`, `smeuPerto`, `smeuRosto`, `smeuVitrine`,
`smeuCena`, `smeuLutas`, `smeuSelecao`, `vitrine:smeu`, `smeuFilme:<golpe>:<passo>:<faixa>`,
`smeuFluido:<combo>:<passo>:<faixa>`).

## 38. Magistrada dos Éditos (motor 4.0)

Motor 4.0 (`engine: 4`), id `edict`, prefixo `edt`/`EDT`, cenário `temple`. Juíza de um tribunal yamen: toga preta comprida com
gola e emblema (pano físico em `look.cloth`), cinto de jade, chapéu de oficial com as duas asas na horizontal, um chifre pequeno
de xiezhi na testa, tubo de talas de comando nas costas e um selo pendurado (`PhysRope`). A arma é uma vara de meirinho (`bo`)
metade preta (água) e metade vermelha (fogo). 1020 de vida. Arquivos: `fighters/edict.js`, `fighters/draw-edict.js`,
`fighters/draw-edict-rig.js`, `moves/edict.js`, `moves/edict-special.js`, `moves/edict-plus.js`, `moves/edict-combos.js`,
`fx/edict.js`, `fx/edict-combo.js`, `fx/edict-cine.js`, `audio/sfx-edict.js`, `tests/edict.test.mjs`, `tools/scenarios-edict.mjs`.
Plano completo em `docs/plano-edict.md`.

**Mecânica: os Éditos.** Tudo é estado da simulação, em `moves/edict.js`, com os números juntos no topo do arquivo.

- **Último ato** (`F.edtAct[slot] = { cat, at }`, vale 150 quadros): PULO, DASH, GUARDA, LEVE, CHUTE, PESADO ou ESPECIAL. É lido
  por comparação de estado no `onTick` dela (nunca por `M.events`), pelos golpes dela no `onStart` e pela guarda no contato. O
  supremo não é ato, aparar não é guarda e subir por impulso dentro de um golpe não é pulo.
- **Proclamar**: ↓ + especial (Lavrar o Flagrante) proíbe a categoria do último ato do oponente; ← + especial (Édito de Ofício)
  a do último ato dela. Sem ato, sai SEM FLAGRANTE e nenhuma lei. A lei entra no quadro 18, vigora 480 quadros e no máximo duas
  ficam em vigor: a terceira derruba a mais antiga e repetir a categoria renova.
- **A lei vale para os dois.** O oponente que infringe paga uma multa crescente (30, 42, 54, 66: 30 mais 12 por Auto que já tem),
  passa 10 de barra para ela e ganha um **Auto** (até 3, desenhados atrás dele). Ela que infringe paga 45, dá 12 de barra ao
  oponente e o édito cai. A multa nunca nocauteia nem interrompe um golpe, e uma sequência de golpes paga uma vez só.
- **Desacato**: cada ponto de dano que ela leva tira um de autoridade; com 150 de dano o édito cai antes do tempo (a placa racha e
  despenca). Round novo zera éditos, Autos e atos.
- **Sentença** (↓ + pesado): cobra os Autos, 58 mais 34 por Auto. Com 3 é a **Pena Máxima**: não se bloqueia, joga na parede e
  mostra o quadro de impacto. Bloqueada, não consome os Autos.
- **HUD**: `look.hudLabel` mostra as leis em vigor (ou SEM FLAGRANTE) e `look.hudDraw` as placas e os Autos.

| comando | golpe | |
|---|---|---|
| especial | **Tala de Comando** | Arremessa a tala de bambu reta. |
| → + especial | **Água e Fogo** | Avança girando a vara: ponta preta e depois a vermelha, dois acertos. |
| ↓ + especial | **Lavrar o Flagrante** | Proíbe o último ato do oponente para os dois lados. |
| ← + especial | **Édito de Ofício** | Proíbe o último ato dela mesma. |
| ↑ + especial | **Erguer o Bloco** | Anti-aéreo com o bloco de espanto, invulnerável no começo. |
| ↓ + pesado | **Sentença** | Cobra os Autos; com 3, Pena Máxima que não se bloqueia. |
| ← + pesado | **Intimação** | Estocada que puxa o oponente para perto (para a 96). |
| no ar: especial | **Tala do Alto** | Tala a 40 graus para baixo. |
| no ar: ↓ + especial | **Queda da Placa** | Solta uma placa do tribunal na vertical. |
| supremo | **Tribunal do Chifre Único** | Ver abaixo. |

Golpes de vara e toga: `L1` Toque de Tala, `L2` Ponta Preta, `H` Vara de Fogo, `HF` Estocada de Ofício, `HU` Chifre Erguido, `K`
Passo de Audiência, `KD` Rasteira da Barra, `LF` Passo de Cortejo, `LU` Asa do Chapéu, `LD` Ponta no Tornozelo, `LB` Meia-Volta de
Manga, `KF` Chute de Portão, `KU` Joelho de Degrau, `KB` Calcanhar de Costas; no ar `JL` Tala no Ar, `JK` Sola de Toga, `JH` Vara
que Desce, `JLD` Tala Cravada, `JHD` Bloco que Cai, `JKD` Pisão de Degrau. Segundas etapas: `LF2` Segunda Fila, `LD2` Barra no
Joelho, `LU2` Subida do Estrado, `LB2` Manga que Recolhe, `K2` Segunda Sola, `KF2` Empurrão de Batente, `KD2` Varredura de Volta,
`KU2` Degrau de Cima, `KB2` Gancho de Tornozelo.

Combos fluidos, cada um com peça própria (`fx/edict-combo.js`): `LC` Três Batidas de Silêncio (a placa 肅 do silêncio), `LCF`
Cortejo (os estandartes do cortejo do juiz), `LCD` Ajoelhar o Réu (o réu vai ao chão; fecha com DE JOELHOS), `LCU` Escada de
Talas (talas cravadas em degraus no ar), `LCB` Volta do Biombo (o biombo de papel abre e se parte; termina do outro lado). Chute:
`KC` Dança das Asas (as asas do chapéu cortam em arco), `KCF` Corredor de Varas (os meirinhos cruzam as varas), `KCD` Canga (a
canga de madeira prende o pescoço), `KCU` Chifrada (o xiezhi aparece e chifra), `KCB` Portão do Yamen (o portão vermelho fecha
atrás dele; termina do outro lado). Os de fecho grande mostram o VEREDITO 判.

**Tribunal do Chifre Único** (`CINE.edtTrial`, 330 quadros, `fx/edict-cine.js`): o gongo soa e o tribunal se abre. Descem as
placas, os meirinhos batem as varas, o oponente cai de joelhos, as talas são cravadas e os Autos lidos; o xiezhi abre os olhos e
chifra o culpado, e o quadro 判 fecha com o veredito. O golpe de abertura sai no quadro 44 (depois do congelamento de 44
quadros) e vale 30; a cinemática soma 262, então são 292 sem Autos e mais 14 por Auto. Os Autos zeram e os éditos dela voltam
com o tempo cheio. Som próprio (`audio/sfx-edict.js`, 24 sons): madeira da vara e das talas, papel, corrente das placas, o
gongo, o bloco de espanto e o rugido do xiezhi.

Ganchos do `CHAR_DEFS`: `onTick`, `onStart`, `onContact`, `onDefend`, `modHit`; `aiHook` em `AI_PLUS.edict`. A IA proclama a
categoria que o oponente repete (três vezes ou mais), usa a Pena Máxima de perto com 3 Autos, guarda o supremo para quando há
Autos a cobrar e respeita as próprias leis (o veto fica em `edtAiVeto`, no fim de
`ai/ai-brain.js`; nos níveis 4 a 6 obedece em 60% das vezes e de 7 a 9 em 90%, a não ser que o oponente esteja com 80 de vida
ou menos). Testes: `tests/edict.test.mjs`. Capturas: `node tools/shot.mjs edict` (também `edict2`, `edictLei`, `edictX`,
`edictPerto`, `edictCena`, `edictSelecao`, `edictLutas`, `edictFilme:<golpe>:<passo>`, `edictFluido:<combo>:<passo>`,
`vitrine:edict`, `cordas:edict`).

## 39. Holy, o Serafim do Vazio (`holy`, motor 5.0 MoveGo + 3DMatrix, casa `acrecao`)

Ficha: `docs/3dmatrix/ficha-holy.md` (tabela dos 49 golpes, decisões e medidas). Prefixo `bh`. Um serafim de porcelana e ouro com seis
asas de penas duras, auréola partida e um buraco negro no lugar do peito. O rosto fica de olhos cobertos e só se abre no golpe forte e
no supremo. Em volta dele giram três rodas de olhos em 3D (raios 92, 128 e 166), por trás e pela frente do corpo.

**Mecânica: as três RODAS.** Um círculo inclinado cruza o plano da luta em dois pontos opostos, e é só lá que ele corta.
- **Acordar:** cada especial acorda uma roda por 300 quadros e escolhe a inclinação: 0° corta na frente e atrás, 90° em cima e embaixo.
  Corte de 16, bloqueável, um a cada 48 quadros por roda. Dormindo, não acerta.
- **Reinclinar:** segurar o especial de uma roda já acordada a gira até a direção do manche e corta no caminho.
- **Coro:** com as três acordadas, `HD` as alinha num disco que corta o círculo inteiro (84, quebra de guarda, 26 quadros de aviso).
  Depois elas dormem.
- **Resposta do rival:** golpe forte ou derrubada faz dormir a roda mais nova. Entre os dois pontos há sempre um corredor livre.
- **HUD:** três arcos com a inclinação real e o tempo acordado; o rótulo avisa `CORO PRONTO`.

**Especiais:** `SN` Roda dos Olhos (vai ao fundo e volta, dois cortes) · `SF` Carro de Fogo (giroscópio, engole um projétil) · `SD` Prato
do Abismo (baixo, dos dois lados) · `SU` Escada do Trono (antiaéreo) · `SB` Seis Asas Fechadas (guarda que abre cortando) · `HD` Coro ·
`HB` Horizonte (puxa até 130 u) · `JS` Queda do Trono · `JSD` Estrela Morta.

**Combos fluidos (dez):** `LC` Colar de Ofanim · `LCF` Procissão · `LCD` Mó do Abismo · `LCU` Elevador do Trono · `LCB` Passagem (troca de
lado) · `KC` Serra dos Olhos · `KCF` Biga · `KCD` Degrau Quebrado · `KCU` Roda-Gigante · `KCB` Eclipse (some no próprio vão e sai do
outro lado).

**Supremo, O Céu Abre um Olho** (285 de dano): as rodas crescem até sair da tela, o céu abre uma pálpebra do tamanho do palco, a íris
vira buraco negro e engole o rival, tudo apaga, a pálpebra fecha e ele cai do alto.

**IA (`AI_PLUS.holy`, plano `poke`):** acorda uma roda cedo, mantém o rival no ponto de corte, usa `HD` com as três. Assinatura: Horizonte
que puxa o rival para dentro de uma roda acordada.

**Arquivos:** `src/fighters/holy.js` · `draw-holy-rig.js` · `draw-holy.js` · `draw-holy-motion.js` · `draw-holy-extra.js` (HUD e rodas em
traço) · `src/moves/holy.js` (rodas) · `holy-special.js` (especiais, IA) · `holy-plus.js` · `holy-combos.js` · `holy-extra.js` ·
`src/fx/holy.js` · `holy-combo.js` · `holy-cine.js` · `holy-extra.js` (rodas 3D) · `src/audio/sfx-holy.js` · `tests/holy.test.mjs`,
`tests/holy-vista.test.mjs` · `tools/scenarios-holy.mjs`.

## 40. Pulsara, a Estrela Giratória (motor 4.5)

Motor 4.5 (`engine: 4.5`), prefixo `pls`, sem arma (`weapon: null`). Uma estrela de nêutrons que dança: pequena, densa, sempre na meia-ponta, cabeça redonda branco-azulada, malha escura com costura ciano. Da cabeça saem duas fitas de luz opostas (`PhysRope` de 10 nós, `grav` 300) que marcam o eixo, enrolam nela nas piruetas e chicoteiam ao parar; na cintura, um saiote curto e duro em anel magenta (`look.cloth` `waist`, quase sem peso) que abre como prato quando ela gira; faixas ciano nos tornozelos (`strip`). Mãos (`aux`): 0 mão de bailarina, 1 punho, 2 leque, 3 a que agarra. Desenho em `draw-pulsar.js` e `draw-pulsar-rig.js`; movimento em `draw-pulsar-motion.js`; efeitos em `fx/pulsar.js`, `fx/pulsar-combo.js` e `fx/pulsar-cine.js`; sons em `audio/sfx-pulsar.js`. Reações próprias de quem apanha (em `GENERIC_ANIMS`): `plsTop` (gira como pião), `plsTwirl` (roda preso pela mão dela), `plsHelix` (sobe na hélice).

**Mecânica: O Farol.** Tudo é estado da simulação, em `moves/pulsar.js`.

- **Ângulo e Giro.** Dois feixes opostos giram em volta dela o tempo todo (`F.plsAng`); o Giro (`F.plsGiro`, 0 a 5; o round começa com 1) acelera a volta: `150 − 18 × giro` quadros (150 no 0, 60 no 5). O ângulo é calculado por âncora (`{ f0, a0, rate }` e `M.frame`), nunca somado no `onTick`, e anda só nos quadros **vivos** da luta: no hitstop, na cinemática e no super flash do oponente o feixe para, como o corpo dela, e não salta depois (`plsSkipPause` empurra a âncora pelos quadros parados, contados pelo histórico que o motor grava só em quadro vivo). No super flash dela ele segue girando; no tempo lento acompanha o quadro vivo. Desenho, HUD, NA MIRA, Pulso, Magnetar e IA leem o mesmo `F.plsAng`.
- **O feixe é só luz.** Não acerta ninguém; serve para os dois lerem para onde vai o próximo tiro.
- **O tiro sai no ângulo do feixe.** `SN` e `JS` disparam o Pulso na direção do feixe da frente naquele quadro: reto, para cima (anti-aéreo) ou para baixo (bate no chão e ricocheteia uma vez). Andar, pular e esperar mudam o ângulo até o alvo. Não há bônus por tempo.
- **Giro sobe** 1 por especial que acerta (campo `giro` no golpe, uma vez por golpe ou projétil) e 1 por combo fluido fechado. **Cai** 1 quando ela leva golpe pesado (`big`, `kd`, `gb`, `wb` ou 70+) ou é derrubada (uma vez por sequência apanhando) e 1 a cada 360 quadros sem acertar.
- **Recolher os Braços** (`SD`, segurar): enquanto segura e por mais 60 quadros, a volta roda no dobro.
- **Glitch** (`SB`, custa 2 de Giro, recarga 90): o feixe salta para o oponente e o segue por 30 quadros; emenda no Pulso.
- **Magnetar** (`HD`, só com Giro 5): por uma volta inteira os dois feixes acertam (40 por passagem, no máximo duas no mesmo alvo; a passagem é vista comparando o ângulo anterior e o atual, módulo 180). Depois o Giro volta para 1.
- **Recusa.** Glitch sem 2 de Giro e Magnetar sem Giro 5 não saem: evento `plsDry` (SEM GIRO / PRECISA GIRO 5) e o aperto é gasto.
- **HUD:** `look.hudDraw` desenha um mostrador redondo com os dois ponteiros, os cinco pontos de Giro e a marca do oponente, que acende quando o feixe passa por ela. `look.hudLabel`: GIRO n/5, NA MIRA, MAGNETAR, GLITCH · NELE, SEM GIRO.

| comando | golpe | o que faz |
|---|---|---|
| especial | **Pulso** | Sai na direção do feixe da frente naquele quadro. 46; para baixo, ricocheteia uma vez no chão. |
| → + especial | **Pirueta Viajante** | Avança girando, três acertos (26/26/42); o último vale 1 de Giro. |
| ↓ + especial | **Recolher os Braços** | Segurar: a volta roda no dobro, e por mais 60 quadros. Vulnerável. |
| ↑ + especial | **Farol a Pino** | Coluna de luz para cima, fixa (não depende do feixe). 60. Invulnerável nos quadros 1 a 6. |
| ← + especial | **Glitch** | Custa 2 de Giro. O feixe pula para o oponente e o segue por 30 quadros. Recarga 90. |
| ↓ + pesado | **Magnetar** | Só com Giro 5. Os dois feixes acertam por uma volta (40 por passagem, até duas). O Giro volta para 1. |
| ← + pesado | **Arabesque de Costas** | De costas, a perna de trás sobe em arco e traz o oponente (`pullTo: 96`). |
| no ar: especial | **Pulso do Alto** | O mesmo tiro, no ar, pela direção do feixe. |
| no ar: ↓ + especial | **Pião** | Desce de ponta girando como broca; quica para cima no acerto. |
| supremo, com barra cheia | **Rajada de Milissegundo** | `CINE.plsBurst`; 270 no total, termina com Giro 3. |

Golpes de corpo: `L1` Ponta de Dedo, `L2` Cotovelo em Volta, `H` Grand Battement, `HF` Jeté, `HU` Relevé que Lança, `K` Fouetté, `KD` Varrida em Plié, `LF` Chassé, `LU` Braço em Coroa, `LD` Toque de Ponta, `LB` Meia Pirueta, `KF` Tesoura, `KU` Joelho em Passé, `KB` Coice em Attitude. No ar: `JL` Mão no Eixo, `JK` Tesoura no Ar, `JH` Queda em Espiral (crava), `JLD` Ponta que Desce, `JHD` Broca, `JKD` Pé de Compasso. Etapas 2: `LF2` Segundo Chassé, `LD2` Outra Ponta, `LU2` Coroa Dupla, `LB2` Fita que Puxa, `K2` Segundo Fouetté, `KF2` Tesoura Dupla, `KD2` Ponta que Levanta, `KU2` Passé no Ar, `KB2` Volta de Attitude.

Combos fluidos (todos giram; muda o eixo). Leve: `LC` **Três Voltas** (tapa, tapa de costas e a terceira volta com os braços abertos: as fitas batem junto; parede), `LCF` **Diagonal** (cruza o palco em chaînés, um toque por volta, e fecha no jeté), `LCD` **Compasso** (uma perna de eixo, a outra risca um círculo inteiro no chão duas vezes; a mão crava), `LCU` **Hélice** (sobe girando no eixo vertical com o oponente no braço, três acertos, e solta para baixo, `plsHelix`), `LCB` **Troca de Polo** (gira por baixo do braço dele, as fitas enrolam, sai nas costas e puxa: ele gira como pião, `plsTop`; termina do outro lado). Chute: `KC` **Trinta e Dois** (fouettés no lugar, cinco chutes cada vez mais rápidos, os braços fechando), `KCF` **Grand Jeté** (chute que empurra, dois passos e o espacate no ar; a perna da frente acerta no alto do salto e joga na parede), `KCD` **Pião Deitado** (rasteira e ela gira deitada de lado, as pernas como pás, três acertos baixos), `KCU` **Eixo Inclinado** (joelho que lança; gira de cabeça para baixo no ar com as pernas em hélice e crava), `KCB` **Pas de Deux** (pega a mão dele, os dois giram em volta do centro comum, `plsTwirl`, e ela o solta do outro lado). Pegadas: `plsHold` (preso a uma junta da pose; `ground` mantém de pé) e `plsHoldAt`.

**Rajada de Milissegundo** (`CINE.plsBurst`, 300 quadros, eventos `plsX*`): ela fecha os braços e a volta cai de 60 quadros para 4; os feixes viram um disco piscando; o palco pisca com ela (`Kairos.bloom`, luzes); doze varridas em seis acertos (18 cada) com o oponente girando como pião; o corpo dela vira um ponto branco; um último feixe largo atravessa a tela (`impactFrame` branco e ciano) e joga na parede: final 162. A cena soma 270; com os 24 do golpe de abertura, o supremo inteiro dá 294. Termina com Giro 3.

**Movimento (motor 4.5).** Perfil em `draw-pulsar-motion.js`: `weight` 0.7, `snap` 1.5, `over` 0.55, `follow` 0.7, `lead` `hip`, `arc` 1, `squash` 0.6. Momento angular: toda pirueta fecha os braços no meio e abre para frear. Cabeça que marca (`hooks.post`): na pirueta a cabeça fica nivelada para o oponente e solta num estalo quando a volta acaba. Parado na meia-ponta, pulsando no ritmo do farol (uma batida por feixe que passa); gestos soltos `fid.plsTurn` (pirueta curta) e `fid.plsRibbon` (ajeita a fita); alerta `plsAlert`. Plié antes de todo pulo (amassa), ponta esticada na subida; ar em `plsRise`/`plsApex`/`plsFall`; freada `plsBrake`. Por golpe: `H`/`HB`/`K`/`KD` puxam pelo pé, `SN`/`JS` pela mão, `HU`/`SU`/`HD` pelo peito.

**Som.** Tique de metrônomo cujo tom sobe com o Giro (`plsTick`), estalos de rádio (`plsGlitch`), chiado curto e baixo a cada passagem do feixe pelo oponente (`plsSweep`), sino fino nos acertos (`plsBell`); também `plsPulse`, `plsRicochet`, `plsTurn`, `plsRibbon`, `plsSpinUp`, `plsMagnetar`, `plsColumn`, `plsDrill`, `plsGiroUp`, `plsGiroDown`, `plsXWind`, `plsXStrobe`, `plsXPoint`, `plsXBeam`.

Ganchos do motor usados: `onTick`, `canStart`, `onStart`, `onContact`, `onDefend`, `look.attach`, `look.hudLabel`, `look.hudDraw`, `aiHook`. A IA (plano `zoner`) atira quando o feixe, no quadro do disparo, vai cruzar o oponente (`plsPulseAim` prevê o ângulo de saída contando só quadros vivos) (reto ou de ricochete), usa o Glitch e emenda o Pulso quando a mira está longe, recolhe os braços de longe com pouco Giro, joga o Farol a Pino em quem pula de perto e solta o Magnetar com Giro 5. Equilíbrio (medido na integração com os 39: `node tools/equilibrio.mjs 2`, 2964 partidas, nível normal): 50% de vitórias, 3,1 combos fluidos por partida; só as partidas dele, 55% no difícil e 64% no mestre. Capturas: `node tools/shot.mjs pulsar` (também `pulsar2`, `pulsar3`, `pulsarMec`, `pulsarX`, `pulsarPerto`, `pulsarParado`, `pulsarReacao`, `pulsarCena`, `pulsarLutas`, `pulsarFilme:<golpe>:<passo>`, `pulsarFluido:<combo>:<passo>`). Testes: `tests/pulsar.test.mjs`.

## 41. Nauta, a Astronauta à Deriva (motor 4.5)

Motor 4.5 (`engine: 4.5`), prefixo `nau`, sem arma no rig (`weapon: null`). Astronauta baixa e arredondada: capacete redondo e grande com visor dourado e reflexo, mochila quadrada com antena curta (mola), luvas e botas grossas em membros finos, traje branco com faixas laranja de segurança. Mãos (`aux` frente, `nk` trás): 0 luva aberta, 1 punho, 2 polegar para cima, 3 dedo apontando, 4 luva fechada no cabo. Pano em `look.cloth`: duas tiras de velcro laranja (`strip`) no antebraço e na coxa. O cabo é uma `PhysRope` de 14 nós (`draw-nauta-rig.js`): da mochila até a âncora quando ela está à deriva, enrolado no cinto quando travada. Os sopros de gás dos jatos são partículas. Desenho em `draw-nauta.js` e `draw-nauta-rig.js`, perfil de movimento em `draw-nauta-motion.js`; efeitos em `fx/nauta.js`, `fx/nauta-combo.js` e `fx/nauta-cine.js`; sons em `audio/sfx-nauta.js`, todos abafados por um passa-baixas (ouvidos de dentro do traje). Reações próprias de quem apanha (em `GENERIC_ANIMS`): `nauLassoed` (laçado pelo cabo), `nauAdrift` (sem chão) e `nauTumble` (rodando na reentrada).

**Mecânica: Ação e Reação.** Tudo é estado da simulação, em `moves/nauta.js`.

- **Botas travadas** (o padrão): lutadora firme e lenta, de passo lento e pulo baixo. Os golpes não têm recuo.
- **À deriva** (`↓ + especial`): crava a âncora onde ela está (`F.nauAnchor`) e flutua. Por baixo, o estado é `air`, com a gravidade corrigida no mesmo quadro (`afterState`): 12% da gravidade, arrasto baixo, teto em `y = −420` (ao alcance de um pulo duplo com golpe aéreo) e quique macio no chão e nas paredes. **A direção do controle não a move**: a aceleração do ar é desfeita a cada quadro.
- **Recuo.** À deriva, todo golpe a empurra para o lado contrário da linha do ombro à luva (ou do quadril à bota) no primeiro quadro ativo: leve 180 u/s, chute 260, pesado 420. É assim que ela anda.
- **Combustível** (`F.nauFuel`, 0 a 100). Travada no chão, recarrega 14 por segundo. Gastam combustível: Jato em Oito Direções 12, o sopro do pulo duplo à deriva 8, Jato de Manobra 10, Empurrão de Reação 15 e Decolagem 10. Sem combustível o golpe não sai (`canStart`), e a recusa aparece (evento `nauDry`, tag SEM COMBUSTÍVEL).
- **Cabo** (520, da mochila à âncora). Esticado, tira a velocidade que sai do círculo: ela balança como pêndulo e não passa do comprimento (evento `nauTaut`). Prende só ela, nunca o oponente.
- **Volta ao chão:** Botas Primeiro (no ar, `↓ + especial`), Recolher o Cabo (à deriva, `← + especial`) ou levar um golpe de 60 ou mais de dano (as botas travam). Com o round decidido (KO ou tempo), as botas travam sozinhas (`nauLock` com `why: 'end'`): ela desce, pousa e faz a pose de vitória, que o motor só dá a quem está no chão.
- **HUD:** `look.hudDraw` desenha o manômetro de combustível, a luz das botas (verde travada, laranja solta) e o comprimento do cabo. `look.hudLabel`: BOTAS TRAVADAS, À DERIVA, SEM COMBUSTÍVEL ou CABO NO FIM.

| comando | golpe | o que faz |
|---|---|---|
| especial | **Jato de Manobra** | Gasta 10. Firma as botas e solta um cone curto de gás pelo pulso, que empurra o oponente. À deriva, o mesmo jato a joga para trás. |
| → + especial | **Empurrão de Reação** | Gasta 15. Os jatos das costas acendem e ela atravessa a tela de ombro; quem é pego vai contra a parede (`wb`). |
| ↓ + especial | **Soltar / Travar as Botas** | Troca de modo: crava a âncora e sobe à deriva, ou trava de novo. |
| ↑ + especial | **Decolagem** | Gasta 10. Anti-aéreo que sobe reto no jato das botas, invulnerável no começo. Segurando o especial, chega no alto já à deriva. |
| ← + especial | **Recolher o Cabo** | Recarga 100. Travada: lança o gancho do cabo e traz o oponente um passo (`pullTo: 110`). À deriva: volta em linha reta até a âncora acertando o que estiver no caminho; no fim, as botas travam. |
| ↓ + pesado | **Martelo de Inércia** | Travada: os dois punhos caem juntos e derrubam. À deriva: ela gira o corpo inteiro e bate com as duas botas, e o recuo do pesado a joga longe. |
| ← + pesado | **Cotovelo de Mochila** | Gira e bate com a mochila. |
| no ar: especial | **Jato em Oito Direções** | Gasta 12. O gás sai na direção do toque e a empurra para o lado contrário (sem direção, o gás vai para a frente); o gás acerta de perto. À deriva, ← puro é Recolher o Cabo. |
| no ar: ↓ + especial | **Botas Primeiro** | Liga os ímãs e despenca. Ao pousar, trava com um tremor (`nauQuake`) que acerta dos dois lados. |
| supremo, com barra cheia | **Reentrada** | `CINE.nauReentry`, com 280 de dano no total. |

Golpes de corpo: `L1` Luva Curta, `L2` Antebraço, `H` Soco de Traje, `HF` Ombro de Traje (armadura), `HU` Capacetada (lançador: passo longo de bota, capacete e antebraço sobem juntos), `K` Bota Reta, `KD` Rasteira de Ímã, `LF` Passo Travado, `LU` Luva para Cima, `LD` Toque de Bota, `LB` Costas da Luva, `KF` Bota Dupla, `KU` Joelho de Traje, `KB` Coice de Mochila. No ar: `JL` Braçada, `JK` Pedalada, `JH` Machado de Braços, `JLD` Luva que Desce, `JHD` Queda de Traje, `JKD` Bota de Ponta. Etapas 2: `LF2` Estalo de Bota, `LD2` Luva no Pó, `LU2` Luva sem Peso, `LB2` Puxão de Cabo, `K2` Bota de Volta, `KF2` Sola Dupla, `KD2` Rasteira de Volta, `KU2` Degrau de Jato, `KB2` Calcanhar de Mochila.

Combos fluidos (o último golpe de todos é forte):

- Leve:
  - `LC` **Um, Dois, Recuo** (dois socos travada; no terceiro ela solta as botas, o soco a joga para trás e o cabo a traz de volta com os dois pés);
  - `LCF` **Passo Magnético** (avança batendo o chão: cada bota trava com um estalo e cada estalo é um soco; o ombro fecha, `wb`);
  - `LCD` **Poeira Parada** (soca o chão, a poeira sobe e **fica** no ar; dois acertos baixos por dentro dela e a luva crava);
  - `LCU` **Sem Chão** (capacetada que lança; os dois sobem sem peso, ela gira em volta do próprio centro batendo e desce de botas ligadas);
  - `LCB` **Volta do Cabo** (laça o oponente, dá a volta nele flutuando, `crossUp`, e puxa: ele gira e sai para o outro lado).
- Chute:
  - `KC` **Pedalada no Vácuo** (cinco chutes; a cada um ela recua um palmo e o jato das costas a devolve);
  - `KCF` **Terceira Lei** (os dois pés empurram: ele vai para um lado e ela para o outro até o fim do cabo, que estica e a atira de volta num chute só, `wb`);
  - `KCD` **Âncora** (rasteira; crava a âncora no chão ao lado dele e pisa em cima);
  - `KCU` **Jato Vertical** (joelho que lança, sobe no jato das botas com dois chutes e desce de botas primeiro);
  - `KCB` **Cambalhota Lenta** (rasteira, cambalhota em câmera lenta por cima dele com o cabo desenhando o arco, trava atrás e dá o coice: termina do outro lado).

Pegadas: `nauHold` (preso na frente dela entre dois quadros, se o primeiro acerto entrou) e `nauHoldAt` (preso num ponto do mundo).

**Reentrada** (`CINE.nauReentry`, eventos `nauX*`):

1. Ela laça o oponente com o cabo e liga tudo; os dois sobem e saem pelo alto da tela.
2. Corte para o alto: a curva do planeta embaixo, os dois pequenos e o som abafado (só a respiração no capacete).
3. Três socos no silêncio: 24, 26 e 28.
4. Ela aponta para baixo, e a queda vira fogo: plasma laranja em volta dos dois, `Kairos.grade` quente e `blur`.
5. Cratera no palco (`impactFrame` branco e laranja) e o golpe final de 192: a cena soma 270 e, com os 10 do laço de abertura, o supremo inteiro dá 280.
6. Ela se levanta da cratera, bate a poeira do visor e faz o polegar para cima. Termina travada e de tanque cheio.

**Movimento (motor 4.5).** Um só `defineMotion('nauta')` com dois corpos, trocados no `hooks.pre` por `F.nauDrift`. O corpo à deriva é `NAU_DRIFT_MOTION`, resolvido com as regras do `m45Profile`.

- **Travada** (`weight 1.4`, `snap 1.4`, `squash 0.7`): balança a partir do tornozelo; o passo tem três tempos (descola, voa, estala) e as botas estalam no pouso e na freada (`nauBrake`, `nauClunk`). Gestos: `fid.nauGauge` (confere o manômetro do pulso) e `fid.nauTap` (bate no capacete).
- **À deriva** (`weight 0.6`, `snap 0.7`, `over 0.6`, `follow 1`, `hold 1`): nada para de uma vez. Quando o braço vai, o tronco gira para o outro lado (`hooks.post`, sobre `rot` e `ln`, nunca nos quadros ativos). Apanhando, roda em volta do centro e se endireita com dois sopros (`hooks.react`). Parada, boia girando devagar (`fid.nauDriftPuff`).
- **Poses assinatura:** `nauReady`, `nauDrift`, `nauClunk`, `nauThumb` e `nauAlert`.

Ganchos do motor usados: `onTick`, `afterState`, `canStart`, `onStart`, `look.attach`, `look.hudLabel`, `look.hudDraw`, `aiHook`.

A IA (`AI_PLUS.nauta`, plano `poke`):

- solta as botas com tanque cheio e distância;
- à deriva, anda pelo recuo dos golpes e por jatos na diagonal;
- sem combustível, recolhe o cabo (longe da âncora) ou cai de Botas Primeiro;
- usa a Decolagem em quem pula de perto;
- usa o gancho de longe, o Empurrão no meio e o Jato de Manobra de perto.

Equilíbrio (medido na integração com os 39: `node tools/equilibrio.mjs 2`, 2964 partidas, nível normal): 41% de vitórias, 3,4 combos fluidos por partida; só as partidas dele, 48% no difícil e 48% no mestre. Capturas: `node tools/shot.mjs nauta` (também `nauta2`, `nautaMec`, `nautaX`, `nautaPerto`, `nautaParado`, `nautaReacao`, `nautaLutas`, `nautaFilme:<golpe>:<passo>` com o prefixo `d` para à deriva, e `nautaFluido:<combo>:<passo>`). Testes: `tests/nauta.test.mjs`.

## 42. Astra, a Cartógrafa do Céu (motor 4.5)

Motor 4.5 (`engine: 4.5`), prefixo `ast`. Astrônoma magra e ereta, um pé à frente como quem aponta: chapéu cônico alto azul-noite de aba larga com a ponta mole dobrada (`PhysRope` de 5 nós com um pingente de estrela de latão), casaca vinho de botões de latão e gola clara, capa curta azul-noite com nove estrelas bordadas (`look.cloth` `cape`; as estrelas acendem com a Exposição e piscam no nítido), faixa vinho no cinto (`strip`), botas de cano alto e o sextante pendurado no cinto num pêndulo de mola. A arma do rig é `bo` curto (`spearLen: 120`), mas o bastão do motor fica escondido: `draw-astra.js` desenha por cima a **luneta de latão** de três gomos, que estica e recolhe numa mola própria (alvo: `aux` da pose, 0 recolhida, 1 aberta, 2 esticada até o fim; a velocidade da ponta estica os gomos). Nos ativos, a luneta desenhada trava no acerto (`astTubeLock`): nos golpes de luneta a objetiva cai na ponta da colisão; nas estocadas de caixa (`SF`, `HD` e os fechos de `LC`, `LCF`, `LCB`) ela abre até a borda da caixa. Na `LF2` (Segunda Mira, luneta virada) quem bate é a ocular (`seg` mão → `butt`), como no `L2`. `nk` é a mão de trás: 0 livre, 1 segurando o sextante, 2 segurando a aba do chapéu (longe da cabeça vira a reverência com o chapéu no peito). Desenho em `draw-astra.js` e `draw-astra-rig.js`, perfil de movimento em `draw-astra-motion.js`; efeitos em `fx/astra.js`, `fx/astra-combo.js` e `fx/astra-cine.js`; sons em `audio/sfx-astra.js`. Reações próprias de quem apanha (em `GENERIC_ANIMS`): `astDazzle` (ofuscado, mãos nos olhos), `astCrossPin` (preso em cruz no Cruzeiro do Sul), `astStung` (ferroado e arqueado).

**Mecânica: Foco e Exposição.** Tudo é estado da simulação, em `moves/astra.js`.

- **Foco** (`F.astFocus`: 0 perto = 140, 1 médio = 300, 2 longe = 520; o round começa no médio). `↓ + especial` troca a lente no quadro 10 (20 no total): neutro gira perto → médio → longe → perto; com → vai para o mais longe, com ← para o mais perto (sem passar do fim). Evento `astFocusSet`. A pose de parado muda com a lente (`astFocus0/1/2`): perto encolhida e baixa, médio ereta, longe na ponta do pé com a luneta toda aberta.
- **Nítido** (`modHit`). Golpe dela que acerta com o oponente a até 45 da distância focal (|A.x − D.x| no quadro do contato) sai ×1,3, com 4 quadros a mais de atordoamento, evento `astSharp` e 1 de Exposição. Fora disso sai **borrado**: ×0,85, evento `astBlur`. Vale para corpo a corpo, luneta e projétil (a distância do momento do acerto). Bloqueado nítido rende meia Exposição (a cada dois, um ponto). O último golpe de cada combo fluido (`focal`) fecha a figura e sai sempre nítido; constelações, Estrela Solta e supremo (`astNoFocus`) não contam.
- **Exposição** (`F.astExpo`, 0 a 3). `← + especial` gasta tudo numa constelação, um nível por ponto: 1 Cruzeiro do Sul, 2 Escorpião, 3 Órion; sem nada, a Estrela Solta (a recusa visível). Sem acerto nítido por 480 quadros, perde 1 (`astFade`).
- **HUD:** no chão, um arco fino de cada lado dela marca a distância focal, com a faixa nítida preenchida; o do lado do oponente acende quando ele está dentro (visível para os dois). `look.hudDraw`: três lentes (a ativa acesa) e três estrelas de Exposição. `look.hudLabel`: FOCO PERTO, FOCO MÉDIO, FOCO LONGE, NÍTIDO, ÓRION PRONTO.

| comando | golpe | o que faz |
|---|---|---|
| especial | **Estrela Guia** | A luneta vai ao olho e a estrela sai reta e rápida pela lente (38). Nítida se acertar na distância focal. |
| → + especial | **Estocada de Luneta** | Os três gomos abrem até o fim: alcance 300, dois acertos, o segundo empurra. |
| ↓ + especial | **Ajustar o Foco** | Gira o anel e troca a lente (→ afasta, ← aproxima, neutro gira). |
| ↑ + especial | **Zênite** | Anti-aéreo invulnerável nos quadros 1 a 6: risco vertical de luz do chão ao alto, lança. |
| ← + especial | **Traçar a Constelação** | Gasta a Exposição. 1 **Cruzeiro do Sul**: quatro estrelas acendem em cruz sobre o oponente onde ele estiver, quatro acertos que o seguram (`astCrossPin`). 2 **Escorpião**: a cauda sai do chão atrás dele e ferroa de baixo, lança para o lado dela. 3 **Órion**: três estrelas em linha atravessam o palco na altura do peito e a flecha vem depois (quique na parede). Sem Exposição: **Estrela Solta**, um ponto fraco e reto. |
| ↓ + pesado | **Paralaxe** | Salta 90 para trás e a luneta estica até onde ela estava: põe o oponente no foco. |
| ← + pesado | **Gancho de Sextante** | O arco do sextante engancha de longe e traz o oponente até 140 (o foco perto). |
| no ar: especial | **Estrela Cadente** | Estrela em diagonal para baixo; apaga no chão. |
| no ar: ↓ + especial | **Eclipse** | Abre a capa e desce devagar; a barra da capa acerta dos dois lados. |
| supremo, com barra cheia | **Carta Celeste** | Cinemática `CINE.astChart` (abaixo). |

Golpes de corpo: `L1` Ponta de Latão, `L2` Cabo de Luneta, `H` Arco Meridiano, `HF` Luneta em Riste (quique na parede), `HU` Ascensão Reta (lançador; a luneta risca da diagonal ao zênite), `K` Passo de Compasso, `KD` Rasteira de Capa, `LF` Mira, `LU` Aba do Chapéu, `LD` Toque no Horizonte, `LB` Volta de Capa (bate e recua), `KF` Chute de Esquadro, `KU` Joelho de Azimute, `KB` Calcanhar de Capa. No ar: `JL` Ponta no Ar, `JK` Passo no Céu, `JH` Queda do Meridiano (quique), `JLD` Ponto Cardeal, `JHD` Prumo (cai reta atrás da luneta, crava), `JKD` Compasso Fechado. Etapas 2: `L2` Cabo de Luneta, `LF2` Segunda Mira, `LD2` Segundo Horizonte, `LU2` Segunda Aba, `LB2` Segunda Volta, `K2` Compasso Aberto, `KF2` Segundo Esquadro, `KD2` Segunda Rasteira, `KU2` Segundo Azimute, `KB2` Calcanhar de Retorno.

Combos fluidos (cada um desenha uma figura de linhas e pontos no ar; o último golpe é `focal`, sempre nítido). Leve: `LC` **Três Marias** (três estocadas em linha, três estrelas ficam acesas onde a ponta bateu; a quarta abre os gomos e fecha a figura), `LCF` **Linha de Visada** (avança com a luneta no olho, quatro toques; no quinto abre os gomos e empurra até a parede), `LCD` **Horizonte** (risca uma linha de luz no chão sob o oponente, dois baixos; a linha sobe e o lança), `LCU` **Estrela Polar** (lança, sobe apontando uma estrela fixa; os dois giram em volta dela e ela crava, quique), `LCB` **Lado Oculto** (abre a capa na frente dele, some atrás dela, sai pelas costas com `crossUp` e estoca por dentro da capa: termina do outro lado). Chute: `KC` **Rosa dos Ventos** (cinco chutes, um por ponto cardeal; a rosa fica no chão), `KCF` **Trânsito** (chute que empurra; ela passa por dentro dele como um planeta diante do sol e chuta do outro lado), `KCD` **Nadir** (rasteira; a luneta aponta para baixo e a estrela sobe do chão por baixo dele), `KCU` **Chuva de Perseidas** (joelho que lança; riscos de luz em diagonal a cada chute e o último o crava), `KCB` **Retrógrado** (rasteira; ela anda para trás em arco por cima dele, o laço do planeta retrógrado desenhado no ar, e cai do outro lado). Pegadas: `astHoldAt` (preso num ponto do mundo, no ar), `astPinGround` (de pé, rente ao chão), `astKeep` (a uma distância na frente dela), `astStill` (parado sem empurrar), `astVault` (o arco por cima do oponente).

**Carta Celeste** (`CINE.astChart`, 320 quadros, eventos `astX*`): ela crava a luneta no chão como tripé e abre a capa; o céu escurece só no alto e a carta de meridianos se desenha em volta do oponente; ela aponta, uma a uma, cinco estrelas em volta dele (20, 22, 24, 26, 28) e as linhas vão ligando; a figura fecha numa onça em pontos de luz pulando sobre o Cruzeiro do Sul (o céu do Brasil); a onça desce e atravessa o oponente (`impactFrame` azul-noite e latão; final 150). A cena soma 270; com os 30 do golpe de abertura (as estrelas que cravam), o supremo inteiro dá 300. A Exposição volta cheia. Usa `Kairos.grade`, `shot`, `chroma`, `ramp`, `impactFrame`.

**Movimento (perfil 4.5).** `weight 0.9`, `snap 1.6`, `antic 0.6`, `over 0.2`, `follow 0.5`, `lead 'hand'`, `arc 0.4`, `squash 0.35`, `hold 0.8`. A mão puxa e o corpo segue; estocadas retas (`arc` baixo por golpe), arcos largos só na capa e nos chutes; ela para onde mira e a pausa viva segura a pose. A mira é a antecipação: no preparo dos golpes longos (`H`, `HF`, `LF`, `L2`, `SN`, `SF`, `JS`, `HD`, `LCF`) o gancho `pre` leva a luneta ao olho e sai antes dos ativos. Poses de ar `astRise`/`astApex`/`astFall`, freada `astBrake`, alerta `astAlert` (a luneta atravessada como escudo). Parado: pesa a luneta, de vez em quando olha o céu; gestos soltos `fid.astMeasure` (mede o oponente com o sextante), `fid.astHat` (ajeita o chapéu), `fid.astLens` (gira o gomo). Ao apanhar, o gancho `react` recolhe a luneta, chicoteia a ponta do chapéu e apaga as estrelas da capa por um instante.

Sons (latão e vidro): `astTap`, `astBrass`, `astExtend`, `astLens`, `astSharp` (sino de cristal), `astBlur` (baque surdo), `astStar`, `astLoose`, `astCross`, `astScorpion`, `astOrion`, `astCape`, `astZenith`, `astXPlant`, `astXPoint`, `astXLink`, `astXJaguar`.

Ganchos do motor usados: `onTick`, `canStart`, `onStart`, `modHit`, `onContact`, `look.attach`, `look.idleFn`, `look.drawBack`/`drawBody`/`drawFront`, `look.hudLabel`, `look.hudDraw`, `aiHook`; no perfil 4.5, `hooks.pre` e `hooks.react`. A IA (`AI_PLUS.astra`, plano `zoner`) põe a lente na distância em que o oponente está (com → ou ← no ↓ especial), atira a Estrela Guia e estica a Estocada quando ele está no foco, recua com a Paralaxe ou puxa com o Gancho quando ele sai da faixa, gasta a Exposição (Órion de longe com 3; Cruzeiro ou Escorpião com 1 ou 2) e joga o Zênite em quem pula de perto. Equilíbrio (medido na integração com os 39: `node tools/equilibrio.mjs 2`, 2964 partidas, nível normal): 55% de vitórias, 3,5 combos fluidos por partida; só as partidas dele, 38% no difícil e 40% no mestre. Capturas: `node tools/shot.mjs astra` (também `astra2`, `astraMec`, `astraX`, `astraPerto`, `astraParado`, `astraReacao`, `astraLutas`, `astraFilme:<golpe>:<passo>`, `astraFluido:<combo>:<passo>`). Testes: `tests/astra.test.mjs` (34).

## 43. Peri, o Cometa (motor 4.5)

Motor 4.5 (`engine: 4.5`), prefixo `cmt`, sem arma no rig. Um cometa em forma de corredor: magro, quase preto, sempre inclinado para a frente, regata cor de rocha com a faixa azul de íon e um fio de gelo no contorno, canelas enfaixadas de linho, pés descalços. A cabeça é um núcleo de gelo facetado (polígono irregular, faces claras em cima e escuras embaixo, brilho frio em volta, fresta de olho). Da nuca saem duas caudas que apontam sempre para longe do oponente (o "vento solar" do aparelho): a de íons, `PhysRope` de 12 nós, fina, reta e azul, que treme; a de poeira, a fita `strip` de `look.cloth` (só física) desenhada à parte como fita larga, dourada e curva, que esmaece na ponta. Quando o oponente troca de lado, as caudas viram por cima da cabeça; na freada, passam por cima dele e voltam. Cinco lascas de gelo giram em volta do núcleo (`OrbitSwarm`). Desenho em `draw-peri.js` e `draw-peri-rig.js`, perfil de movimento em `draw-peri-motion.js`; efeitos em `fx/peri.js`, combos em `fx/peri-combo.js`, supremo em `fx/peri-cine.js`; sons em `audio/sfx-peri.js` (assobio Doppler pelo `o.pitch`, gelo estalando, chiado de gás, sininhos de cristal).

**Mecânica: Órbita.** Tudo é estado da simulação, em `moves/peri.js`.

- **Entrar** (`↓ + especial`, a até 320 do oponente; precisa de 30 de fôlego): Peri deixa o chão e gira em volta do oponente numa elipse que passa por cima da cabeça dele. Raio horizontal = distância de entrada (150 a 260), vertical 80% disso; o alto (pés) nunca fica abaixo de 196. O centro é a posição do oponente no fim do quadro anterior (o mesmo nos dois slots). A posição sai do ângulo (`F.cmtTh`), escrita no `afterState`; ele é `air`, com entrada suave de 10 quadros. Por baixo, a volta passa rente ao chão pela frente do oponente (sem empurrar).
- **Kepler:** `ω = 3,7 × (1 + 0,6 cos 2θ)`: rápido nos lados, perto do chão (periélio, 5,9 rad/s), quase parado no alto (afélio, 1,5 rad/s); na passagem de baixo mantém a velocidade do periélio. O afélio lento é a brecha: os anti-aéreos comuns o pegam ali.
- **Fôlego** (`F.cmtLap`, 0 a 100): gasto pelo ângulo andado (1,25 volta gasta tudo); no chão e fora de órbita recarrega 25 por segundo. Acabou, ele cai (evento `cmtTired`).
- **Sair: Estilingue.** Soltar o especial (se segurou) ou apertar de novo (se só tocou) o lança pela tangente com a velocidade que tinha (`vx`/`vy` de verdade). Golpe aéreo em órbita também sai pela tangente. O primeiro golpe em até 40 quadros bate de +0% (afélio) a +35% (periélio) (`modHit`). Solto rente ao chão descendo um lado (periélio), o chão desvia a queda numa rasante de 900 a 1350 u/s que cruza o oponente; solto no alto, é um mergulho lento.
- **Quebra:** levar qualquer golpe em órbita a quebra (ele cai em `juggle`, evento `cmtBreak`). Quem segura o bloqueio bloqueia normalmente o golpe que vem da volta.
- **Parede:** se a elipse não cabe, o raio encolhe; abaixo de 110, a órbita não começa (ou acaba), evento `cmtNoRoom`. Recusas (longe, sem fôlego, sem espaço) avisam com tag e comem o toque (não viram Fragmento).
- **Palco e HUD:** enquanto ele gira, `cmtPath` desenha no chão do palco a volta inteira bem fraca e o próximo quarto em pontilhado com seta, mais o círculo do afélio. `look.hudDraw`: elipse pequena com o ponto andando e a barra de Fôlego (marca de 30). `look.hudLabel`: EM ÓRBITA, PERIÉLIO, AFÉLIO, SEM FÔLEGO, ESTILINGUE +x%, FÔLEGO n.

| comando | golpe | o que faz |
|---|---|---|
| especial | **Fragmento** | Lasca de gelo em arco: sobe à frente, faz a curva e desce atrás do oponente (36, só acerta na descida). Em órbita: Estilingue. |
| → + especial | **Passagem Rasante** | Atravessa o oponente rente ao chão; a mão bate na ida e a cauda de poeira bate atrás dele; termina do outro lado. |
| ↓ + especial | **Entrar em Órbita** | A até 320. Segurar mantém; soltar é o Estilingue. |
| ↑ + especial | **Afélio** | Salto alto, invulnerável no começo, anti-aéreo na subida; quase para no topo (22 quadros); do topo, qualquer aéreo desce com tudo em cima do oponente. |
| ← + especial | **Cauda de Íons** | Meia volta de costas: a cauda fina vira para a frente e fura reto até 360. Recarga 80. |
| ↓ + pesado | **Impacto** | Pulinho curto e pisão de meteoro; a cratera quica (`gb`). |
| ← + pesado | **Chicote de Poeira** | A cauda larga varre por cima e traz o oponente para 100 (`pullTo`). |
| no ar: especial | **Fragmento do Alto** | A lasca desce em curva, à frente e por baixo. |
| no ar: ↓ + especial | **Queda de Cometa** | Mergulho em diagonal com a cabeça de gelo na frente; quica no acerto (`hitBounce`). |
| supremo | **O Grande Retorno** | `CINE.cmtReturn`, 330 quadros, 270 de dano. |

Golpes de corpo: `L1` Lasca, `L2` Cotovelo Rasante, `H` Cabeçada de Gelo, `HF` Rasante de Ombro (quique na parede), `HU` Cauda que Sobe (lançador), `K` Chute Tangente, `KD` Rasteira de Poeira, `LF` Passo de Periélio, `LU` Mão em Arco, `LD` Risco no Chão, `LB` Volta Curta, `KF` Voadora Rasante, `KU` Joelho de Subida, `KB` Calcanhar em Elipse. No ar: `JL` Lasca no Ar, `JK` Pé Tangente, `JH` Cabeçada de Cima, `JLD` Lasca que Desce, `JHD` Núcleo (mergulho de cabeça, cratera no pouso), `JKD` Pé de Cauda. Etapas 2: `L2`, `LF2` Segunda Passagem, `LD2` Outro Risco, `LU2` Mão que Persegue, `LB2` Volta de Retorno, `K2` Segundo Tangente, `KF2` Voadora de Volta, `KD2` Canela que Ergue, `KU2` Subida em Arco, `KB2` Calcanhar de Volta.

Combos fluidos (todos desenham uma curva de 60° ou mais em volta do oponente; nenhum fica parado na frente; caminho contínuo, nada de teleporte). Leve: `LC` **Três Passagens** (bate pela frente, passa por cima com a mão descendo do alto, bate pelas costas e volta rente ao chão para a frente; cabeçada final), `LCF` **Rasante** (atravessa três vezes, ida, volta e ida; depois de cada passagem a cauda de poeira bate; `wb`), `LCD` **Poeira Baixa** (deitado de lado, a mão no chão de eixo, dá a volta nos pés dele ida e volta, dois acertos baixos, e a cabeçada), `LCU` **Subida ao Afélio** (leva o oponente numa meia elipse até o alto, para com ele um instante e desce junto cravando, `gb`), `LCB` **Meia Órbita** (meia volta por cima, fica nas costas e a cauda de íons fura de lá; termina do outro lado). Chute: `KC` **Cauda Dupla** (cinco chutes numa roda em volta dele, subindo pela frente até quase em cima da cabeça e descendo; as duas caudas batem alternadas entre os chutes), `KCF` **Elipse Longa** (empurra, sobe num arco alto por cima dele e volta correndo pelas costas; `wb` para a frente), `KCD` **Chuva de Lascas** (rasteira que segura; as lascas do núcleo descem uma a uma em cima dele e ele pisa por último num salto curto em arco, `gb`), `KCU` **Estilingue** (joelho que lança; uma volta inteira em volta dele no ar, cada vez mais rápida, e a voadora no periélio), `KCB` **Captura** (chute; agarra o braço e os dois giram um em volta do outro; quem sai voando é o oponente, do outro lado). Ajudas: `cmtArc` (arco em volta do oponente por ângulo), `cmtSkimThrough` (passagem rente que atravessa), `cmtLoopAir` (volta inteira no ar), `cmtHoldAt` e `cmtPin` (seguram o oponente).

**O Grande Retorno** (`CINE.cmtReturn`, 330 quadros): a rasante acerta (24) e ele vai embora numa curva longa, as caudas ficando para trás; o palco esfria e escurece no alto (`Kairos.grade`); um ponto de luz aparece no céu, pequeno, e a elipse inteira é desenhada em pontilhado em volta do oponente (ele vê por onde o cometa vem); o ponto anda pela elipse e cresce, as caudas abrem cruzando a tela (`Kairos.bloom`, `blur`); três passagens cada vez mais perto (26, 28, 30); a última é o cometa inteiro atravessando o oponente (`impactFrame` gelo e azul-noite, `shot('final')`); final 162; as lascas de gelo chovem (`Kairos.debris` com a forma própria `cmtIce`). Total 270, já com os 24 da rasante de abertura.

**Movimento (perfil 4.5).** `weight 0.7`, `snap 1.3`, `antic 0.6`, `over 0.5`, `follow 1`, `lead 'head'`, `arc 1`, `squash 0.5`, `hold 0.35`; perfil por golpe para todos os golpes de base, especiais e combos. Em órbita o corpo deita na tangente (`hooks.post`); no alto, a pose `cmtApex` (encolhido). Corrida com fase de voo longa, freada com derrapagem (`cmtBrake`); parado ele quica na ponta dos pés, com os gestos soltos `fid.cmtShake` (sacode o gelo da cabeça) e `fid.cmtJog` (passo de corrida no lugar) e o alerta `cmtAlert`. Poses de ar `cmtRise`, `cmtApex`, `cmtFall`; poses assinatura `cmtReady`, `cmtBank`, `cmtApex`, `cmtDive`, `cmtWave` (aceno indo embora, vitória). Poses próprias de apanhar nas animações dele (`hitHigh`, `hitMid`, `hitLow` com `cmtHitHi`, `cmtHitMid`, `cmtHitLow`: o núcleo vai para trás primeiro); para o oponente ele usa as reações padrão e não acrescenta nada em `GENERIC_ANIMS`; `hooks.react` faz as caudas chicotearem e as lascas espalharem.

Ganchos usados: `onTick`, `afterState`, `canStart`, `onStart`, `modHit`, `onContact`, `onDefend`, `look.attach`, `look.cloth`, `look.hudLabel`, `look.hudDraw`, `aiHook`. A IA entra em órbita perto e com fôlego (não com o oponente atacando) e decide a saída a cada quadro (passo de plano com função): solta o chute/leve na descida do periélio perto do oponente (rasante com bônus) ou o Núcleo bem em cima dele; joga o Afélio em quem pula de perto, o Fragmento de longe, a Cauda de Íons e a Passagem Rasante de média distância. Equilíbrio (medido na integração com os 39: `node tools/equilibrio.mjs 2`, 2964 partidas, nível normal): 48% de vitórias, 3,7 combos fluidos por partida; só as partidas dele, 43% no difícil e 50% no mestre. Capturas: `node tools/shot.mjs peri` (também `peri2`, `periMec`, `periX`, `periPerto`, `periParado`, `periReacao`, `periLutas`, `periClaro`, `periFilme:<golpe>:<passo>`, `periFluido:<combo>:<passo>`). Testes: `tests/peri.test.mjs`.

## 44. Disco de Acreção (cenário `acrecao`)

Uma laje de vidro vulcânico na beira de um buraco negro. O buraco ocupa o alto do céu, com o anel de fótons e a parte de
trás do disco dobrada por cima dele; o disco de acreção atravessa a tela atrás da luta como uma faixa larga do branco ao
laranja, e **é o fundo claro da faixa da luta**. Arquivos: `src/stages/acrecao-world.js` (física, `AcrecaoWorld`),
`acrecao-art.js` (pintura) e `acrecao.js` (forma `acrChunk`, sons, música, `defineStage`). Glifo `渦`, prefixo
`acr`/`Acrecao`. Cenário de casa de Holy, Pulsara e Peri.

**Camadas** (de longe para perto): céu preto com estrelas deformadas em arcos pela lente, só no alto; o buraco e o anel de
fótons (folha do Biombo, com a versão acesa colada com `alpha` pulsando); o disco atrás dos lutadores, com riscos de
matéria por cima (`Biombo.frameOf`) mais rápidos perto do buraco; 26 rochas (16 longe, 10 perto), uma coluna quebrada e um casco de
nave em duas faixas de paralaxe; a laje com veios de brasa e as paredes de pilares de basalto inclinados na direção do buraco; no
primeiro plano, brasas e poeira que caem **para o buraco** (para cima e para o fundo), sempre abaixo dos joelhos.

**Só apresentação.** A gravidade do buraco age no que se vê; pulo, queda, alcance e dano continuam os da simulação.

- **Órbitas de Kepler**: cada destroço tem semieixo, excentricidade e fase; o passo resolve a anomalia média, sem integrar
  força (não deriva e não explode). O período cresce com o semieixo (terceira lei, testada). Tetos: 60 corpos e 40 partículas,
  gerador com semente própria.
- **Golpe forte** (`hit` com `big: 2`): lascas `acrChunk` saem da laje e sobem em espiral para o fundo; o disco pulsa mais
  claro. Golpe leve não faz nada.
- **`wallBounce`**: o pilar daquele lado racha e solta quatro pedras, que entram em órbita baixa e somem no buraco em três
  voltas. **`groundBounce`**: um anel de 12 grãos sobe em vez de assentar.
- **Maré no pano**: um sopro fraco e constante (`clothGust`) puxa todo tecido dos lutadores para o lado do buraco: força 8,
  mais 18 a cada 400 de altura do lutador (no máximo 35), multiplicada por até 2,5 durante o "engolir".
- **KO e `cineFinal`**: o buraco engole por dois segundos: as órbitas aceleram até 6 vezes e encolhem 12%, `Kairos.wave`
  negativo no centro do buraco, `Kairos.ramp` curto (0,45), a luz do disco cai e volta. `roundStart` corta. Os corpos
  soltos dos lutadores não são tocados. (Para capturas, mande o `cineFinal` completo, com `target`, `ko: false`, `px`, `py`
  e `dir`: evento incompleto aciona a correção de KO do Kairos e escurece demais.)
- Tudo congela no hitstop; `reset` volta à impressão digital do começo.
- **Música** `SONGS.acrecao` (voz própria): 64 bpm, ré menor. Pedal grave que desce sem nunca chegar (glissando sem fim, duas
  vozes cruzadas), coro sintético de uma vogal, bumbo surdo no 1 e no contratempo do 3, cristais espaçados; com a vida
  baixa, o pulso dobra.
- **Sons**: `acrChunk`, `acrPillar`, `acrDust`, `acrSwallow`, `acrDisc`.
- Custo: fundo em folhas do Biombo. CPU de submissão: cerca de 0,12 ms por desenho (`performance.now`). Num ensaio com GPU (Apple M1 Pro, ANGLE Metal, 1920×1080, sem leitura de pixels), 50 fundos extras por quadro deram mediana de 15,5 ms no intervalo do `requestAnimationFrame` (dois quadros de 120 Hz): uma **vazão amortizada observada de ~0,33 ms por fundo**. É uma estimativa indicativa da margem nesse ensaio, não tempo exato de GPU nem teto garantido para todo quadro, aparelho ou estado animado (fila do canvas, composição e sincronização não foram separadas por timestamps de GPU). No mesmo ensaio, o Templo precisou de três quadros. No Chromium sem GPU (SwiftShader) passa de 10 ms: lá a área pintada é o custo e o número não vale como medida de GPU.

Verificação: `node --test tests/stage-acrecao.test.mjs`; capturas `node tools/shot.mjs acrecao|acrecaoVista|acrecaoFilme`
e `kairos:tide:monk:acrecao`.

## 45. Mar da Serenidade (cenário `lunar`)

Planície de regolito na Lua, de dia: chão cinza-claro subindo até montanhas baixas e claras, céu preto com estrelas firmes
e a Terra em fase no alto, um módulo de pouso antigo com folha dourada, um jipe, um refletor e uma bandeira lisa. O sol
vem baixo da esquerda (sombras longas para a direita). Arquivos: `src/stages/lunar-world.js` (física, `LunarWorld`),
`lunar-art.js` (pintura) e `lunar.js` (forma `lunFoil`, sons, música, `defineStage`). Glifo `月`, prefixo `lun`. Cenário de casa da Nauta e da Astra.

**Só apresentação.** A gravidade da Lua age no que se vê, não no que decide a luta: pulo, queda e alcance continuam os da
simulação (`createMatch` não conhece o cenário).

- **Poeira balística**: passos, pousos, pulos, quedas, quiques e paredes levantam leques de grãos com 1/6 da gravidade
  dos lutadores (`LUN_G = 3400 / 6`) e sem arrasto. Todos os grãos de um leque saem com a mesma velocidade para cima, então
  pousam no mesmo quadro. Desenhados no `floor`: ficam atrás dos lutadores. Teto de 160.
- **Pegadas** (até 40, a mais antiga sai) a cada pé que toca o chão, lidas de `view.S.fF`/`fB`, sem evento da simulação;
  **marcas de queda** (até 12) no quique e no `koLand`.
- **Pedras soltas** (10): golpe forte, parede e quique por perto as lançam; quicam devagar, alto e várias vezes.
- **Bandeira**: `PhysRope` de 6 nós na borda livre, quase sem amortecimento. Parada sozinha; sacudida (golpe forte,
  parede, quique, KO, meteoro), ainda balança 10 s depois.
- **Paredes**: a da direita sacode o módulo (a antena balança sem freio e a folha dourada solta pedaços: `Kairos.debris`
  com `lunFoil`, `floats` e gravidade 1/6); a da esquerda balança a antena do jipe.
- **Pano em 1/6**: sopro para cima, fraco e constante, em todo tecido dos lutadores (`clothGust`, `LUN_CLOTH_LIFT`):
  capas e fitas caem devagar.
- **KO e `cineFinal`**: de três a seis micrometeoritos riscam o céu e abrem crateras no chão do fundo (nunca no plano da
  luta), cada um com clarão (`Kairos.light`), pedrinhas em 1/6 e leque de poeira. `roundStart` cancela os pendentes.
- A Terra gira devagar; uma estação cruza o céu a cada 40 s. Tudo congela no hitstop.
- Céu, serra e planície usam um enquadramento próprio (`lunSkyFrame`) que segue metade do zoom: o horizonte fica acima das
  cabeças em qualquer plano, e a Terra nunca sobe para trás da barra de vida.
- **Música** `SONGS.lunar` (voz própria): 80 bpm, lá lídio. Piano elétrico de duas notas com eco longo, bipes de
  telemetria no contratempo, bumbo abafado; as cordas só entram com a vida baixa. Nenhum prato.
- **Sons**, secos e abafados: `lunStep`, `lunDust`, `lunRock`, `lunFoil`, `lunFlag`, `lunMeteor`.
- Custo: fundo em folhas do Biombo. CPU de submissão: cerca de 0,08 ms por desenho (`performance.now`). No mesmo ensaio com GPU (Apple M1 Pro, ANGLE Metal, 1920×1080, sem leitura de pixels), 50 fundos extras por quadro ainda couberam num quadro de 120 Hz (mediana de 8,7 ms): uma **vazão amortizada observada de ~0,17 ms por fundo**. É estimativa indicativa da margem no ensaio, não tempo exato de GPU nem teto garantido para todo quadro, aparelho ou estado animado. Tetos da física: 160 grãos, 12 pedras e 40 pegadas.

Verificação: `node --test tests/stage-lunar.test.mjs`; capturas `node tools/shot.mjs lunar|lunarVista|lunarFilme`.

## 46. Sargaça, a Floresta que Anda (`alga`, motor 4.5, The Ocean Dawn)

Uma floresta de kelp que soltou do fundo e aprendeu a andar. Alta, esguia, sem rosto: a cabeça é um nó de hastes de onde
SOBE (empuxo) a cabeleira de onze fitas; tronco de três hastes trançadas, ombros largos de folhas, manto pesado e molhado,
pés de raiz. A arma é a FITA da mão da frente (rig `sigil`: `pl`/`pa` põem a ponta; pl 0 = solta, só física). Papel:
controle de média distância com chicotadas longas; perde para quem não para de se mexer.

**Arquivos.** `src/fighters/alga.js` (definição, poses, reações do rival em `GENERIC_ANIMS`: `algBound`, `algHung`,
`algSpool`, `algLifted`), `draw-alga-rig.js` (cabeleira: 11 `PhysRope` com gravidade negativa; fita: `PhysRope` de 14 nós
que estica até a junta `sigil`; bolsas: `OrbitSwarm` de 9 que estouram), `draw-alga.js` (lâmina de kelp torcida com verso
escuro, tronco trançado com vãos, cracas e caramujo, pés de raiz, garra de raiz na ponta da fita, bolhas, HUD), `draw-alga-motion.js` (perfil e o gancho `post` da ondulação), `src/moves/alga.js`
(Enrosco e base), `alga-special.js` (especiais, `CINE.algForest`, IA), `alga-plus.js`, `alga-combos.js`, `src/fx/alga.js`
(impactos, projéteis, as voltas desenhadas no corpo do rival: `FXD.algBinds`), `alga-combo.js`, `alga-cine.js`,
`src/audio/sfx-alga.js`, `tests/alga.test.mjs` (39 testes), `tools/scenarios-alga.mjs`.

**Mecânica: Enrosco** (estado nela, prefixo `alg`; duas Sargaças: as voltas de uma valem na outra)
- `F.algWrap = [pernas, braços, tronco]`, de 0 a 3 cada; `F.algT` guarda a vida de cada volta (540 quadros).
- Golpe que **acerta** põe uma volta na região do campo `alg` do acerto (`'legs' | 'arms' | 'trunk'`) ou, sem ele, da altura
  (low pernas, high braços, mid tronco). **Uma volta por região por golpe** (combos fluidos não enchem tudo de uma vez); a
  Raiz no Calcanhar tem `algN: 2`. Bloqueado não põe, fora o Laço de Haste (`algBlock: true`). Região cheia: renova a mais
  velha.
- Efeito por volta: pernas, `moveK` 0,91/0,82/0,73 (vale o mais forte: ela segura `moveT` 3, mas a cada 12 quadros
  deixa `moveT` 2 para o passo próprio do rival aparecer, como o peso do Monge; se ele for mais forte, ela não escreve
  enquanto ele valer; se for mais fraco, ela volta e devolve o que ele andou a mais naquele quadro) e o dash/recuo anda
  8% menos, exatos 0,92/0,84/0,76 da distância (as voltas que havia no começo do dash, mesmo a que ele arranca; ela tira
  8% × n de cada passo cru desde a última olhada); braços, tudo o que o golpe dele tira dela (acerto, raspão no bloqueio,
  armadura) sai 7% menor por volta: o `onDefend` anota a vida que saiu e o `afterState` dela devolve (o golpe que a
  derruba não é reduzido; o supremo dele também não); tronco, no quadro em que ele sai do chão o pulo é refeito para
  alcançar 6% a menos de altura por volta.
- Arrancar: dash ou recuo rápido tira uma das pernas; golpe dele que acerta tira uma dos braços; pulo tira uma do tronco;
  no máximo uma por região a cada 40 quadros. Parado, andando ou defendendo nada sai.
- Emaranhado (as três com pelo menos uma): evento `algTangle`; o próximo SN, SF, SD (tapete), SU ou JS que **acertar**
  colhe: +14 de dano por volta (até 126), +24 de atordoamento, todas somem (`algHarvest`) e o resto do mesmo golpe (o 2º
  acerto do Laço, os outros esporos da mesma chuva) não põe volta nova. Não puxa o rival.
- Recolher (← + especial, recarga 240): tira todas sem dano; +12 de vida e +8 de barra por volta (`algGather`). Sem voltas
  (ou em recarga) recusa e avisa (`algEmpty`); ← + especial nunca vira Fita Longa.
- Nada do Enrosco anda em cinemática (nem no voo do rival depois do golpe final).
- HUD: `hudLabel` `ENROSCO n` / `EMARANHADO` / `COLHEITA`; `hudDraw` em duas peças, sem texto miúdo: na margem ao lado do
  medidor de especial, um selo alto com o boneco do rival de corpo inteiro e os anéis grossos nos tornozelos, pulsos e
  cintura, um por volta, na cor da região (pernas verde, braços azul-mar, tronco espuma); logo abaixo do medidor, com folga
  da borda da tela, três grupos de três gomos nas mesmas cores, que esvaziam com a vida de cada volta. Tudo âmbar e com
  borda pulsando quando emaranhado. No corpo do rival: um anel de alga por volta e uma fita física curta; âmbar quando emaranhado.

| comando | golpe | o que faz |
|---|---|---|
| especial | Fita Longa | chicotada reta, alcance 330, 46, tronco |
| → especial | Laço de Haste | avança rente ao chão, dois acertos baixos, pernas mesmo bloqueado |
| ↓ especial | Tapete de Sargaço | `PROJ.algMat`: desliza a 330 u/s, baixo, some em 90 quadros, pernas |
| ↑ especial | Bolsas de Ar | anti-aéreo, `inv [1, 6]`, braços |
| ← especial | Recolher | recarga 240; vida e barra por volta |
| ↓ pesado | Raiz no Calcanhar | rasteira pesada, duas voltas nas pernas |
| ← pesado | Abraço de Folhas | contra-giro com o manto, `pullTo: 90` |
| no ar: especial | Chuva de Esporos | três `PROJ.algSpore` em leque, braços |
| no ar: ↓ especial | Âncora de Kelp | mergulho com as fitas, quica (`hitBounce`), pernas |
| supremo | Floresta Submersa | `CINE.algForest`, 300 quadros |

Corpo: `L1` Fita Curta, `L2` Folha de Costas, `H` Haste Pesada, `HF` Lança de Kelp, `HU` Broto que Sobe, `K` Joelho de
Lodo, `KD` Rasteira Verde, `LF` Passo de Correnteza, `LU` Folha que Sobe, `LD` Toque no Tornozelo, `LB` Volta de Fita, `KF`
Pé de Raiz, `KU` Joelho Flutuante, `KB` Coice de Folhagem, `JL` Fita Caída, `JK` Pé em Leque, `JH` Martelo de Haste, `JLD`
Fita que Desce, `JHD` Queda de Folhagem, `JKD` Pisão de Raiz. Etapas 2: Correnteza que Volta, Outro Tornozelo, Folha que
Persegue, Fita que Puxa (`pullTo` 84), Segundo Joelho, Raiz que Avança, Raiz que Ergue, Subida no Kelp, Coice de Volta
(entra com o passo, sem `pullTo`: a ficha só dá `pullTo` ao `HB`, ao `LB2` e aos combos).

**Dez combos fluidos.** `LC` Trança de Três Fios (tornozelo, cintura e pulso, uma fita por vez, e o aperto das três; põe uma
volta em cada região) · `LCF` Correnteza de Kelp (deitada na cabeleira, arrasta o rival, três chicotadas, `wb`) · `LCD`
Jardim Rasteiro (duas voltas nos tornozelos, o rival erguido de cabeça para baixo, `algHung`, e solto no chão, `gb`) ·
`LCU` Flutuadores (bolsas grudam e o sobem devagar, `algLifted`; ela sobe pela fita e crava de cima) · `LCB` Costura (passa
por baixo do braço dele, sai do outro lado, ele gira como carretel, `algSpool`, e voa do outro lado) · `KC` Dossel (cinco
chutes em saltinhos e a cabeleira batendo de cima entre eles) · `KCF` Vela de Folhas (o manto enche e a empurra
arrastando o rival; chute, o manto bate duas vezes, chute) · `KCD` Raiz Exposta (rasteira, as fitas o erguem pelos pés e o
calcanhar desce) · `KCU` Em Direção à Luz (os dois sobem por uma coluna de fitas; ela desce com os dois pés) · `KCB` Rede
Viva (meia volta dos dois em volta do ponto do meio, o rival enrolado no manto, `algBound`, solto do outro lado).

**Supremo: Floresta Submersa** (`CINE.algForest`, 300 quadros, final no 252). A fita só agarra (o acerto de entrada
cobra o mínimo do motor, 1, e a cena devolve); hastes brotam por todo o palco e fecham o céu (`Kairos.grade` verde, um
sopro curto de `blur` do alto, raios e partículas); cinco fitas saem DELA (mãos, pés-raiz e nó da cabeça) para os pulsos,
os tornozelos e a cintura dele e o erguem; ela rege em plano conjunto, com um halo de espuma atrás do corpo; quatro
apertos (22, 24, 26, 28) na pose da colheita; a floresta dobra para um lado numa onda de fundo e volta chicoteando
(final 160, `wb`). Total 260, mais 6 por volta que havia no rival (aplicado no `step` da cena, no quadro anterior ao
final), e o rival sai sem voltas.

**Movimento 4.5.** `weight 0.9, lead 'head', follow 1, antic 0.4, snap 0.9, arc 0.8, squash 0.3`; gestos `fid.algWring` e
`fid.algBladder`; poses `algReady`, `algSway`, `algReap`, `algAlert`, ar `algRise/algApex/algFall`, freada `algBrake`. O
gancho `post` faz uma onda subir pela coluna (quadril → tronco → cabeça) fora dos quadros ativos; nos ativos não mexe em nada.

**Capturas.** `alga`, `alga2`, `algaMec`, `algaX`, `algaPerto`, `algaParado`, `algaReacao`, `algaLutas`, `algaClaro`,
`algaSelecao` (troca o último cartão por ela, porque ela só entra em `ROSTER_ORDER` na integração; no boneco da seleção
ela tem um oval de espuma quase branco atrás, contorno de tinta mais grosso e cabeleira mais baixa, para recortar no cartão verde-limão), `algaRelogio`,
`algaRegras`, `algaFilme:<golpe>:<passo>`, `algaFluido:<combo>:<passo>`.

## 47. Koi, a Carpa que Sobe a Cachoeira (`koi`, motor 4.5, The Ocean Dawn)

Motor 4.5 (`engine: 4.5`), prefixo `koi`, arma do rig `sigil` (o arco d'água que sai da mão da frente, pelos parâmetros `pl`/`pa`). A carpa da lenda, que nada contra a correnteza até virar dragão: porte médio, torso nu de pele morena com a pintura de escamas kohaku nos ombros e nas costas (branco, manchas vermelhas, fileiras de escamas em arco e um toque de preto), calça larga índigo presa na canela por um cordão vermelho cruzado, pés descalços, a mancha vermelha tancho no alto da cabeça (num campo branco, longe do olho) e o cabelo preso no alto num rabo que termina numa nadadeira de duas pontas. As mangas soltas dos ombros e a faixa da cintura são três tiras de `look.cloth` (só física; mangas 40 × 82, faixa 44 × 116, com vento para trás) desenhadas como nadadeiras grandes: as mangas brancas com duas manchas vermelhas e um toque preto, a faixa vermelha com a mancha branca, raios da raiz à borda, contorno de tinta nos lados (lê a 30% em fundo claro) e a ponta virando água; abrem em leque no golpe (`aux` da pose). A cintura tem a faixa kohaku enrolada (vermelho com uma volta branca) e o nó na frente. Na Carpa Dourada os raios das nadadeiras, a borda delas, a faixa e o contorno do tronco ganham fio de ouro e escamas de luz se soltam do corpo; no Dragão elas são d'água. Aparelho (`draw-koi-rig.js`): o rabo de cabelo é uma `PhysRope` de 9 nós, dura na raiz e solta na ponta; duas carpas d'água, uma clara (kohaku d'água) e uma escura (azul com manchas de ouro), num `OrbitSwarm` de dois corpos com rastro — **sem hitbox**; no Cardume elas vão na frente, no Duas Cores e na Volta das Duas Carpas fecham o círculo em volta do rival, no gesto de afagar a clara passa pela mão; e o corpo de dragão (KoiTail), corrente de 16 nós feita de água, presa na cintura, que segue o caminho que ele fez com atraso (amostras do quadril de quadros atrás, assentando como mola), só na forma Dragão. Desenho em `draw-koi.js`, perfil de movimento em `draw-koi-motion.js`; efeitos em `fx/koi.js` (gotas que somem num anelzinho ao tocar o chão — nenhuma água fica no palco —, arco d'água, coroa de respingo, escamas de luz, carpa-sombra), combos em `fx/koi-combo.js`, supremo em `fx/koi-cine.js` (forma própria do Kairos: `koiScale`); sons em `audio/sfx-koi.js` (tapas molhados, cauda batendo na água, taiko grave nas trocas de forma, flauta de uma nota no Dragão).

**Mecânica: Subida.** Tudo é estado da simulação, em `moves/koi.js`.

- **Subida** (`F.koiRise`, 0 a 100, o round começa em 0) e **forma** (`F.koiForm`): Carpa (0 a 39), Carpa Dourada (40 a 99), Dragão ao chegar em 100. O Dragão queima 5 por segundo e volta a Dourada abaixo de 70.
- **Ganha:** 7 por acerto de leve ou chute (cada acerto dos combos fluidos conta como leve/chute), 12 por acerto de pesado, especial ou supremo (o Esguicho também; o jato do Dragão, 4 por acerto), 3 por golpe bloqueado, 7 por segundo andando ou correndo para a frente a menos de 420 do rival (só até 99 e nunca no Dragão: virar e ficar Dragão é sempre por golpe), 20 quando Firmar as Nadadeiras aguenta.
- **Perde:** 30 por segundo andando para trás (rótulo RECUOU), 18 por dash para trás (evento `koiYield`), 0,35 por ponto de dano levado (inclusive o da armadura e o do supremo do rival, dentro da cinemática dele). Defender não desce. **Derrubado desce uma forma**: ao entrar em `down` (também dentro da cinemática do rival), a Subida vai ao piso da forma de baixo da forma que ele tinha antes de apanhar — Dragão → 40, Dourada → 0 — ou fica no que o dano deixou, se for menos (na Carpa nada muda).
- **Carpa Dourada:** `LF`, `KF` e `HF` ganham o **Salto d'Água** (um acerto a mais de 8, com 28 a mais de alcance); no dash e na Contra a Correnteza ele atravessa projétil de 30 de dano ou menos e o projétil some (evento `koiLeap`; olhado a cada quadro, porque o dash é invulnerável no meio e o projétil passaria sem contato).
- **Dragão:** tudo da Dourada, 12% a mais de dano em tudo (`modHit`), o corpo d'água bate mais uma vez (12, sem escala de combo) no fim de cada combo fluido que acertou (projétil curto `koiTailHit`, lançado 4 quadros depois do último golpe) e os especiais ganham a segunda parte.
- **Como os acertos de forma saem:** o acerto marcado com `koiForm: n` fica mascarado em `F.hitMask` no `onStart` quando a forma é menor que n (o `modHit` não anula acerto; a máscara sim, e o golpe continua igual nas outras formas). O Salto d'Água vem tarde (`lateHits`): uma etapa 2 apertada cedo o corta; com ele dentro, a terceira entrada já vira o combo fluido.
- **Round novo:** Carpa com 0. O supremo termina na Dourada com 60.
- **HUD:** `look.hudDraw` com a barra em três trechos (marcas em 40 e 70) e a silhueta da forma (carpa branca, carpa dourada, cabeça de dragão); `look.hudLabel`: CARPA, CARPA DOURADA, DRAGÃO, RECUOU.

| comando | golpe | o que faz |
|---|---|---|
| especial | **Esguicho** | Arco d'água (`PROJ.koiSquirt`), alcance 380 centro a centro, 34. Dourada: 560. Dragão: jato contínuo de três acertos (`koiJet`, 18 cada) |
| → + especial | **Contra a Correnteza** | Investida de ombro rente ao chão (62). Dourada: atravessa projétil. Dragão: o corpo d'água bate atrás (26) |
| ↓ + especial | **Rabanada** | A cauda d'água varre o chão, baixo, derruba (60). Dragão: os dois lados |
| ↑ + especial | **Subir a Cachoeira** | Anti-aéreo vertical, invulnerável de 1 a 6. Carpa 1 acerto, Dourada 2 (leva o rival junto), Dragão espiral de 4 até o topo |
| ← + especial | **Firmar as Nadadeiras** | Recarga 180. Postura de 40 quadros (`armor: [3, 42]`) que aguenta UM golpe sem reagir e sem recuar; se aguentar, +20 e o castigo pode sair na hora (cancela em L1, K, H, HF, HU e especiais) |
| ↓ + pesado | **Cabeçada de Fundo** | Abaixa até o fundo e sobe de cabeça: lança |
| ← + pesado | **Volta do Cardume** | Meia volta com as carpas; contra-giro (`pullTo: 90`) |
| no ar: especial | **Salto do Peixe** | Arco para a frente e cai com o corpo (`gb`). Dragão: o corpo d'água fica no arco (`koiArcBody`) |
| no ar: ↓ + especial | **Mergulho Reto** | Queda vertical de cabeça; quica no chão e volta ao ar com um pulo de sobra |
| supremo | **Dragão da Cachoeira** | `CINE.koiDragon`, 330 quadros |

Golpes de corpo: `L1` Tapa de Nadadeira, `L2` Costas da Mão Molhada, `H` Ombro de Carpa, `HF` Cabeçada de Corrente (`wb`), `HU` Rabo que Sobe (lançador), `K` Joelho Liso, `KD` Rasteira de Fundo, `LF` Braçada, `LU` Barbatana Alta, `LD` Toque de Bigode, `LB` Volta na Água, `KF` Chute de Cauda, `KU` Joelho de Salto, `KB` Coice de Escama. No ar: `JL` Palma Molhada, `JK` Cauda no Ar, `JH` Martelo de Cabeça, `JLD` Gota Reta, `JHD` Queda de Barriga, `JKD` Pisão de Cauda. Etapas 2: `L2`, `LF2` Segunda Braçada, `LD2` Bigode Raso, `LU2` Barbatana que Persegue, `LB2` Puxada de Remanso, `K2` Joelho Duplo, `KF2` Cauda Avante, `KD2` Lodo que Ergue, `KU2` Salto da Carpa, `KB2` Coice de Volta.

Combos fluidos. Leve: `LC` **Três Braçadas** (três golpes nadando no lugar, o braço da frente por cima, o de trás por cima e os dois juntos no fundo; a carpa clara vem ao braço e atravessa no último, `wb`; 116), `LCF` **Cardume** (avança empurrando o rival com as duas carpas na frente: quatro toques, uma carpa dispara a cada um, e a rabanada final girando arremessa, `wb`; 134), `LCD` **Lodo do Fundo** (escorrega de barriga até debaixo dele, dois acertos baixos, a cauda sobe como escorpião e o leva para o alto, e o deixa cair na batida, `gb`; 130), `LCU` **Salto da Queda-d'Água** (sobe com o rival dentro de uma coluna d'água, vira no topo e desce de cabeça, `gb`; 120), `LCB` **Duas Cores** (as carpas fecham um círculo de duas cores em volta do rival, ele atravessa pelo meio girando e sai do outro lado, o círculo estoura; 122). Chute: `KC` **Rabanadas** (cinco chutes de cauda girando, um de cada lado, leque de respingo em cada; 134), `KCF` **Rio Acima** (três chutes avançando contra uma corrente que vem de frente; o último rompe a corrente, `wb`; 128), `KCD` **Pedra do Fundo** (a rasteira derruba e prende, ele sobe em cima do rival, pisa duas vezes e salta de cima dele cravando, `gb`; 132), `KCU` **Escama por Escama** (o joelho lança, três chutes subindo soltando escamas de luz, e o machado de cima crava, `gb`; 136), `KCB` **Volta das Duas Carpas** (segura o rival e os dois giram entre as carpas, trocam de lado, sai o coice, `wb`; 126). Ajudas: `koiPin`, `koiHoldAt`, `koiGoTo`, `koiShove` (empurra o rival junto), `koiThrough` (passa pelo outro lado), `koiCarry` (sobe carregando o rival). Reações do rival em `GENERIC_ANIMS`: `koiSwept` (levado no jato, braços se debatendo) e `koiPinned` (preso deitado no fundo).

**Dragão da Cachoeira** (`CINE.koiDragon`, 330 quadros): o mergulho acerta (12) e o fundo vira uma cachoeira que desce pela tela inteira; ele mergulha na base e sobe por dentro dela, silhueta contra a água, em três trancos (20, 24, 28); no topo atravessa um arco de pedra e névoa e a tela fica branca (`impactFrame` 3 quadros); desce como dragão d'água completo (cabeça com chifres, bigodes e olho de ouro, corpo de 20 segmentos que segue o caminho da cabeça — a trilha da cena lida em quadros passados), dá duas voltas em espiral no rival (30, 30) e mergulha com ele no chão (final 138, `gb`). Total 282, com o mergulho de abertura (a ficha dava 150 ao final sem contar a abertura). No Dragão, os 12% valem também dentro da cena: 316. Termina na Carpa Dourada com 60.

**Movimento (perfil 4.5).** `weight 0.9`, `lead 'hip'` (a ficha diz `hips`; o motor só conhece `hip`), `follow 0.7`, `antic 0.5`, `snap 1.2`, `arc 0.9`, `squash 0.5`; perfil por golpe para todos os golpes de base, especiais e combos. Parado ondula como peixe na corrente (`idleFn`), na ponta dos pés, inclinado para a frente; gestos `fid.koiFlick` (sacode a água da manga) e `fid.koiCarp` (afaga a carpa clara); alerta `koiAlert`; ar `koiRise`/`koiApex`/`koiFall`, freada `koiBrake`. No `hooks.pre`: cada forma mistura a sua postura sobre a guarda (`koiReady`, `koiGold` com o peito aberto, `koiDragon` com os braços como garras), andar para trás encolhe (`koiShrink`) e a troca de forma é um gesto de 12 quadros que nunca entra num golpe.

Ganchos usados: `onTick`, `onStart`, `modHit`, `onContact`, `onDefend`, `absorbHit`, `look.attach`, `look.cloth`, `look.hudLabel`, `look.hudDraw`, `aiHook`. A IA (plano `rush`: na seleção, "PRESSÃO E COMBOS LONGOS") anda para a frente perto do rival (a Subida cresce), firma as nadadeiras contra golpe que vem de perto, pega quem pula com a Subir a Cachoeira, no Dragão gruda com a Contra a Correnteza e usa o Esguicho só dentro do alcance da forma. Capturas: `node tools/shot.mjs koi` (também `koi2`, `koiEsguicho`, `koiMec`, `koiFormas`, `koiX`, `koiPerto`, `koiParado`, `koiReacao`, `koiLutas`, `koiClaro`, `koiRelogio`, `koiPalco`, `koiSelecao`, `koiFilme:<golpe>:<passo>[:dist:zoom:subida]`, `koiFluido:<combo>:<passo>[:subida]`). Testes: `tests/koi.test.mjs`.

## 48. Chama-Maré, o Caranguejo de Casca Emprestada (`crab`, motor 4.5, The Ocean Dawn)

Motor 4.5. Um chama-maré do tamanho de gente que mora na casca que achar: com casca é um brigão teimoso; sem casca, o
bicho mais rápido e mais assustado da praia. Baixo e largo, anda de lado (o único do elenco que recua na mesma
velocidade em que avança, 240), garra gigante no braço da frente (a ponta é a junta `sigil`), garra pequena no de trás.
Arquivos: `src/fighters/crab.js`, `draw-crab-rig.js`, `draw-crab.js`, `draw-crab-motion.js`; `src/moves/crab.js`,
`crab-special.js`, `crab-plus.js`, `crab-combos.js`; `src/fx/crab.js`, `crab-combo.js`, `crab-cine.js`;
`src/audio/sfx-crab.js`; `tests/crab.test.mjs`; `tools/scenarios-crab.mjs`.

**Mecânica: Casca** (estado em `src/moves/crab.js`, prefixo `crb`). `F.crbShell` (0 nenhuma, 1 búzio, 2 capacete, 3
concha) com vida própria `F.crbShellHp`; o round começa de búzio.

| casca | vida | absorve | efeito |
|---|---|---|---|
| búzio espiralado | 90 | 50% | devolve o primeiro projétil que bater (uma vez por casca; o dono troca) |
| capacete enferrujado | 140 | 50% | pesado ou especial não o faz recuar (uma vez a cada 120 quadros); anda 10% mais devagar |
| concha leve | 50 | 20% | anda 15% mais rápido; o dash e o recuo acabam 2 quadros antes |
| sem casca | — | leva 10% a mais | anda a 310 e corre a 720 |

- Absorver: `absorbHit` anota a vida antes do contato, `onDefend` devolve a parte absorvida no mesmo quadro e
  `onLethal` deixa a casca segurar o golpe que mataria. O dano direto de mecânica alheia (brasas do `lava`, o sono
  pago do `dream`) passa pelo livro-caixa `crbLedger`, que compara `F.hp` com a marca a cada quadro (frações
  acumulam). A parte absorvida sai da vida da casca; sem casca, tudo isso entra com 10% a mais. Nunca absorve
  cinemática nem regra de palco.
- A casca racha à vista conforme perde vida (abaixo de 85%, 60% e 35%, com lascas no fim), no corpo e no ícone da HUD.
- Quebra: vida da casca em zero, `crbBreak`, cacos (`Kairos.debris`).
- A próxima casca (`F.crbDrop`): 540 quadros depois de quebrar, ou a cada 840 enquanto ele tem uma; em x = ±780, do
  lado mais longe do rival no quadro do aviso; ordem fixa búzio, capacete, concha; aviso de 120 (`crbDropWarn`, onda
  pequena e sombra); fica 480 (`crbDropGone`). Passar por cima no chão em estado livre veste na hora (`crbShellOn`).
  O rival parado em cima 45 quadros seguidos a chuta para fora (`crbKick`). A casca no chão não empurra ninguém e o
  ciclo não lê o cenário. No Homem ao Mar do `conves` a casca continua vestida.
- HUD: ícone da casca com a vida e a seta da contagem; rótulo `BÚZIO n`, `CAPACETE n`, `CONCHA n`, `SEM CASCA`,
  `CASCA À VISTA`.

| comando | golpe | o que faz |
|---|---|---|
| especial | Bolha | bolha lenta que sobe em arco (`PROJ.crbBubble`), 30; até duas na tela |
| → + especial | Tesourada | avanço de lado com a garra aberta que fecha: dois acertos, o segundo arremessa |
| ↓ + especial | Enterrar | some na areia até 40 quadros sem ser atingido, anda até 120 e sai com a garra para cima |
| ↑ + especial | Garra ao Céu | anti-aéreo, invulnerável nos quadros 1 a 5 |
| ← + especial | Largar a Casa | chuta a própria casca como projétil: 40 + 0,4 por ponto de vida dela; fica sem casca (sem casca não sai: `crbNoShell`) |
| ↓ + pesado | Martelo de Garra | a garra crava no chão; onda curta e baixa de areia (`crbQuake`) com quique |
| ← + pesado | Passo de Banda | passa de lado pelo rival e belisca do outro lado |
| no ar: especial | Bolhas em Fila | três bolhas pequenas para baixo |
| no ar: ↓ + especial | Queda de Casca | cai de costas com a casca para baixo; capacete 30% a mais; sem casca, pisão fraco |
| supremo | Casa Grande | `CINE.crbHouse`, 310 quadros, 270 |

Golpes de corpo: os leves são da garra pequena (rápidos e curtos), os pesados da gigante (lentos e longos), os chutes
das patas. Beliscão, Beliscão Duplo, Garra Grande, Tesoura Longa, Garra que Levanta (lançador), Pata de Lado,
Rasteira de Areia, Passo Lateral, Cutucão para Cima, Beliscão no Pé, Recuo de Banda, Patada Dupla, Pulo de Pata,
Coice de Carapaça; no ar Beliscão Aéreo, Patas em Leque, Garra Martelo, Beliscão que Desce, Queda de Garra, Pisão de
Lado.

**Dez combos fluidos.**

| id | nome | coreografia |
|---|---|---|
| `LC` | Castanholas | três beliscões da pequena no ritmo e a grande fecha como castanhola (`wb`) |
| `LCF` | Corrida de Banda | corre de lado rente ao rival, três tesouradas, a última arremessa |
| `LCD` | Toca | ele se enterra; o rival afunda na areia até a cintura, leva dois beliscões e é arrancado pelo pé |
| `LCU` | Chama a Maré | a garra gigante sobe acenando; cada aceno ergue o rival, e ela fecha no alto |
| `LCB` | Dança do Mangue | dá a volta no rival de lado, em semicírculo, com a garra presa nele, e larga do outro lado |
| `KC` | Sapateado | cinco patadas rápidas de lado, areia voando |
| `KCF` | Empurra-Casa | dois trancos com a casca (com as costas, sem ela) e o coice |
| `KCD` | Areia Movediça | rasteira; cobre o rival de areia com as patas e pisa em cima |
| `KCU` | Bolha Grande | a pata lança, o rival sobe preso numa bolha, ele pula e estoura a bolha com a garra |
| `KCB` | Carapaça Giratória | gira como pião sobre a casca, passa por baixo do rival e o coice sai do outro lado |

**Supremo: Casa Grande** (`CINE.crbHouse`, eventos `crbX*`). O aceno chama a maré: uma onda traz um búzio do tamanho
do palco, que cai sobre os dois. Escuro: só os olhos nas hastes. Três beliscões num clarão cada (24, 26, 28). A casca
levanta e a garra, do tamanho dela, pega o rival, sacode duas vezes (30, 30) e arremessa (122, `wb`). Com o acerto de
abertura (10), total 270 (a ficha dava 132 no arremesso sem contar a abertura).
Termina com a casca que ele tinha, cheia; sem casca, sai de búzio.

**Aparelho físico** (`draw-crab-rig.js`): hastes dos olhos (duas `PhysRope` de 4 nós, duras, que bóiam e voltam ao
ângulo de cada uma, olhando para lados diferentes); a casca, corpo rígido preso às costas por mola (atrasa no passo,
bate no corpo, "pula" ao vestir); fiapos de alga e linha de pesca com boia (`PhysRope`); bolhas perto da boca
(`OrbitSwarm`); três pares de patas de enfeite andando por fase.

**Movimento (4.5).** `weight 1.0`, `lead 'hip'` (a ficha diz `'hips'`, que o 4.5 não aceita), `follow 0.5`, `antic 0.6`, `snap 1.4`, `arc 0.3`, `squash 0.5`.
Golpes retos e secos, como pinça. Parado: acena com a garra (`fid.crbWave`), limpa a garra com a pequena
(`fid.crbClean`), estala a gigante (`fid.crbClick`). Sem casca, o gancho `pre` puxa a guarda para `crbNaked` (mais
baixa, encolhida, tremor curto) e o passo fica curto e rápido. Poses assinatura `crbReady`, `crbNaked`, `crbBurrow`,
`crbWaveHi` (vitória).

**Atributos.** Vida 1050 (a ficha diz 900 + casca; com 900 ele fica em 33% no equilíbrio; decidido na integração: fica 1050, plano §4.2), `walkF`/`walkB` 240/240, `run` 600,
`dashV`/`dashF` 980/14, `jumpV`/`jump2V` 1200/940, `gravity` 3450, `weight` 1.0. IA `poke`; cenário de casa `recife`.

**Som** (`sfx-crab.js`): `crbPinch`, `crbClaw`, `crbStep`, `crbBubble`, `crbPop`, `crbBurrow`, `crbEmerge`, `crbShellOn`,
`crbShellHit`, `crbBreak`, `crbKickShell`, `crbDropWarn`, `crbReflect`, `crbXWave`, `crbXDark`, `crbXPinch`,
`crbXGrab`, `crbXThrow`.

**Capturas**: `node tools/shot.mjs crab|crab2|crabMec|crabHud|crabX|crabPerto|crabParado|crabReacao|crabLutas|crabCascas|
crabSelecao|crabRegra|crabFundo|crabRelogio`, `crabFilme:<golpe>:<passo>`, `crabFluido:<combo>:<passo>`.

## 49. Ipupiara, o Afogador da Costa (`ipu`, motor 4.5, The Ocean Dawn)

Motor 4.5 (`engine: 4.5`), prefixo `ipu`, arma do rig `sigil`: a mão da frente, enorme; `pl`/`pa` levam a palma para longe no Caldo e nos agarrões.

**Silhueta.** O monstro das lendas do litoral, que sai do mar de madrugada e mata abraçando. É o maior do elenco:
- tronco em barril, com a barriga cinza molhada estufada na frente e uma mola de gordura que chega atrasada;
- nada de pescoço: a cabeça de foca nasce do peito, com focinho comprido, a almofada dos bigodes e olhos claros e redondos sob a testa pesada;
- braços de carne até o joelho, com muque de gordura, dobras na junta e mãos enormes de dedos unidos por pele;
- coxas curtas e largas e pés de nadadeira;
- pele preta molhada (brilhos que escorrem, manchas de foca), a faixa de luz no dorso e o contorno claro em volta de tudo.

**Peças físicas.**
- A crina de água: 7 `PhysRope` da nuca à cintura, que pingam o tempo todo. As gotas somem no chão: nenhuma água fica no palco.
- 6 bigodes em mola angular, que tremem quando ele fareja.
- O papo, que enche quando ele inspira ou cospe.
- Cracas no ombro e um pedaço de rede de pesca com boia de cortiça (`look.cloth` `strip` só para a física, malha desenhada à parte).

**Arquivos.** Desenho em `draw-ipu.js` e `draw-ipu-rig.js`, perfil em `draw-ipu-motion.js`. Efeitos em `fx/ipu.js` (forma própria `ipuDrop` no Kairos), combos e agarrões em `fx/ipu-combo.js`, supremo em `fx/ipu-cine.js`. Sons em `audio/sfx-ipu.js`: tapa de mão molhada, grave de corpo grande, gorgolejo e o abafado de debaixo d'água enquanto a bolha dura.

**Mecânica: Afogamento.** Tudo é estado da simulação, em `moves/ipu.js`, guardado no Ipupiara. Dois Ipupiaras guardam cada um o Ar do outro.
- **Ar do rival** (`F.ipuAir`, 100 no começo do round) e **bolha** na cabeça dele (`F.ipuBubT`).
- **Quem põe a bolha:** agarrão (240 quadros: Abraço, Puxar para o Raso e Mão na Nuca), Golfada e Arrancar do Ar (150), golpe marcado com `bub` (90: `H`, `HD` e o último acerto de `LC`, `KCU` e `LCB`). Bolha nova renova o tempo; não acumula.
- **Troca:** se os dois se acertam no mesmo quadro, o golpe que acerta o Ipupiara vence a bolha, com ele no slot 0 ou no slot 1. A bolha de golpe fica pendente no quadro do acerto e só entra no passo seguinte dele. Assim a troca não gasta o Fôlego Fundo, não zera a espera do Ar e não solta evento em nenhum dos dois slots.
- **Com bolha**, o Ar desce 14 por segundo (28 com o Fôlego Fundo).
- **A bolha estoura** quando o tempo acaba, quando o rival tira vida dele (`onDefend`: acerto, armadura ou desgaste na defesa) ou quando o rival usa o supremo.
- **Sem bolha**, depois de 60 quadros, o Ar volta 9 por segundo.
- **Ar em 40 ou menos (FALTA DE AR):** a estamina de defesa do rival volta 40% mais devagar.
- **Ar em zero (AFOGADO):** assim que está de pé e fora de combo, o rival fica tonto 100 quadros. Usa o estado `gbreak`, com a reação `ipuDrowned` (mãos no pescoço, tossindo). A bolha estoura, o Ar volta a 60 e por 180 quadros ele não recebe bolha. A estamina de defesa do rival não muda: o Ipupiara guarda o valor e o devolve quando a tontura acaba (a saída do `gbreak` daria 60).
- **O Afogamento não tira vida:** quem tira é o abraço que vem depois.
- **Recusa:** `← + especial` com o fôlego já guardado avisa (`ipuDeepFull`) e come o toque; não vira Golfada.
- **HUD:** `look.hudDraw` desenha a barra de Ar do lado do rival, logo abaixo da vida dele, desde o primeiro quadro. Tem a marca de 40, bolhinhas subindo e o tempo da bolha. `look.hudLabel` mostra AR n, BOLHA, BOLHA ×2, FALTA DE AR, AFOGADO e FÔLEGO FUNDO. No corpo do rival, a bolha é uma esfera d'água com reflexo, a linha d'água balançando e bolhas de ar que sobem mais rápido com o Ar baixo.

| comando | golpe | o que faz |
|---|---|---|
| especial | **Golfada** | Enche o papo e cospe um globo d'água lento (`PROJ.ipuGlob`), 20. Se acertar, vira bolha de 150. |
| → + especial | **Abraço** | Braços abertos (o aviso), dois passos pesados e pega (`grab`, não se defende). Abraço de urso: tira o rival um palmo do chão, peito com peito, a cabeça dele abaixo da cabeça de foca. O antebraço da frente cruza a cintura do rival e as duas mãos fecham nas costas dele (medidas no esqueleto do rival). Três apertos de 18 e solta com bolha de 240 (`CINE.ipuHug`). |
| ↓ + especial | **Puxar para o Raso** | Abaixa até quase deitar e pega pelos tornozelos: derruba, arrasta e solta com bolha de 240 (`CINE.ipuAnkle`). |
| ↑ + especial | **Arrancar do Ar** | Anti-aéreo das duas mãos, invulnerável de 1 a 5. Não é `grab`: é acerto normal que, se pega, traz o rival até o chão pelo `script` e põe bolha de 150. |
| ← + especial | **Fôlego Fundo** | Inspira 50 quadros, aberto. Completo, a próxima bolha drena em dobro até estourar. |
| ↓ + pesado | **Caldo** | A mão enorme vem de cima e afunda a cabeça: alto, 70, quica (`gb`) e deixa a bolha. |
| ← + pesado | **Mão na Nuca** | Agarrão de perto pela nuca: gira o rival em volta de si, bate no chão do outro lado e deixa a bolha de 240. |
| no ar: especial | **Mergulho de Foca** | Deita de barriga e desliza em diagonal até o chão. |
| no ar: ↓ + especial | **Peso Morto** | Cai sentado; a onda do baque (`PROJ.ipuSeatWave`) acerta dos dois lados. |
| supremo | **Fundo do Mar** | `CINE.ipuDeep`, 340 quadros. De longe é agarrão; cancelado de um golpe que acertou, um segundo acerto normal (defensável) abre a mesma cinemática. |

**Golpes de corpo.**
- Base: `L1` Mão Espalmada, `L2` Dorso da Mão, `H` Braço Comprido (armadura, alto, `bub`), `HF` Empurrão de Peito (armadura, `wb`), `HU` Arremesso de Ombro (lançador), `K` Joelho de Foca, `KD` Rasteira Lisa.
- Por direção: `LF` Passo Molhado, `LU` Mão que Sobe, `LD` Palma no Chão, `LB` Cotovelo de Volta, `KF` Pé Chato, `KU` Joelhada Funda, `KB` Coice Liso.
- No ar: `JL` Palma Caída, `JK` Pés Juntos, `JH` Dois Punhos, `JLD` Dedo que Afunda, `JHD` Barrigada, `JKD` Pisão Molhado.
- Etapas 2: `LF2` Segundo Passo, `LD2` Outra Palma, `LU2` Concha que Persegue, `LB2` Cotovelo que Puxa, `K2` Outro Joelho, `KF2` Nadadeira de Volta, `KD2` Nadadeira que Ergue, `KU2` Joelho no Ar, `KB2` Coice que Puxa.

**Combos fluidos.** O rival sempre termina perto, ao alcance do próximo abraço; só o `LCF` arremessa.

Leve:
- `LC` **Três Caldos**: segura a cabeça e afunda três vezes numa bacia d'água que só existe ali. No terceiro fica a bolha.
- `LCF` **Arrasto**: pega pelo braço, anda três passos arrastando o rival no chão e o gira para a frente, contra a parede (`wb`).
- `LCD` **Puxão nos Pés**: puxa os tornozelos; o rival cai sentado (`ipuSeated`) e leva duas palmas de cima (`gb`).
- `LCU` **Boia**: joga o rival para cima dentro de um globo que sobe devagar. Ele espera de braços abertos e apara com o ombro; o globo estoura.
- `LCB` **Abraço por Trás**: passa por baixo do braço, abraça pelas costas, aperta duas vezes e solta do outro lado, com a bolha.

Chute:
- `KC` **Foca Batendo**: cinco patadas curtas e pesadas de lado, cada uma com respingo.
- `KCF` **Onda de Corpo**: barrigada que empurra, dois passos e o coice.
- `KCD` **Fundo de Areia**: rasteira; ele senta em cima do rival e levanta devagar.
- `KCU` **Salto de Foca**: joelho que lança, salto desajeitado, abraço no ar e a descida com o rival por baixo (`gb`, bolha).
- `KCB` **Rolo**: rola pelo chão com o rival preso, uma volta inteira, e fica do outro lado.

Ajudas: `ipuGoTo`, `ipuHoldAt` e `ipuPin` (seguram o rival no ar ou rente ao chão), `ipuCanHold`.

**Fundo do Mar** (`CINE.ipuDeep`, 340 quadros, eventos `ipuX*`):
1. Ele abraça (10). A noite fecha: o palco escurece e esfria.
2. Os dois saem do chão e afundam, vistos de baixo: a superfície com a lua partida fica no alto do quadro e se afasta, com raios de luz descendo em faixas e a neve do mar subindo.
3. O ar sai do rival em quatro golfadas de bolhas grandes (22, 24, 26, 28).
4. No fundo é escuro: só os olhos claros dele, acesos. Vinte quadros de silêncio.
5. Ele solta, e o rival sobe sozinho, devagar, em direção à superfície, até rompê-la. Quadro de impacto em duas cores (água escura embaixo, ar claro em cima); final de 160 com `gb`.

O total é 270, mais 0,5 por ponto de Ar que faltava (até 50), cobrado antes do final. Depois, o Ar do rival fica em 30, sem bolha. Não é a Mãe-d'Água da Iara: aqui é de noite, visto de baixo, e o que afoga é o abraço.

**Movimento (perfil 4.5).**
- Números: `weight 1.6`, `snap 1.0`, `antic 0.8`, `over 0.3`, `follow 0.8`, `lead 'chest'`, `arc 0.6`, `squash 0.6`, `hold 0.45`. Há perfil por golpe para todos os de base, os especiais e os combos.
- Agarrões com `antic 1`: os braços abrem antes, e esse é o aviso para o rival.
- Anda bamboleando (`hooks.post`): o peso passa inteiro de um pé para o outro e a barriga chega depois. Freada de barriga (`ipuBrake`).
- Parado, respira fundo e devagar, com troca de apoio. Gestos `fid.ipuSniff` (fareja; os bigodes tremem) e `fid.ipuShake` (sacode a água como foca; a crina chicoteia e espirra). Alerta `ipuAlert`.
- Poses de ar `ipuRise`, `ipuApex` e `ipuFall`. O segundo pulo é uma cambalhota de barriga.
- Poses assinatura `ipuReady`, `ipuOpen`, `ipuHug`, `ipuInhale`, `ipuSqueeze`.
- Reações do rival: `ipuHugged` (no Abraço: um palmo acima do chão, a cabeça jogada para trás e abaixo da dele, os dois braços presos dentro do abraço e as pernas batendo) e `ipuHeld` (nos combos).
- Reações próprias `hitHigh`, `hitMid` e `hitLow`: a barriga vai primeiro e a cabeça pesada vem depois. O `hooks.react` empurra a mola do papo.
- Intro: sai do mar de quatro, levanta, sacode e fareja. Vitória: bate na barriga e abre os braços.

**Ganchos usados:** `onTick`, `onContact`, `onDefend`, `canStart`, `look.attach`, `look.cloth`, `look.hudLabel`, `look.hudDraw`, `aiHook`.

**IA.** Plano `grappler` (na seleção: AGARRÕES E ARMADURA), com `grab: 'SF'`:
- o rival tonto (afogado) leva o abraço na hora;
- quem só defende de perto leva o Abraço ou o Puxar para o Raso;
- quem pula perto leva o Arrancar do Ar;
- de longe, a Golfada;
- se a bolha de agora já basta para zerar o Ar, ele recua e defende (apanhar estoura a bolha) e espera o afogamento;
- se não basta, ele corre para pôr outra bolha antes que a de agora estoure;
- com o rival longe e sem bolha, guarda o Fôlego Fundo.

**Equilíbrio** (`node tools/equilibrio.mjs 2`, 3784 partidas, nível normal): 57% de vitórias, 3,8 combos fluidos por partida. Contra os 38 antigos, com 6 partidas por par em cada slot: 55,3%.

**Capturas:** `node tools/shot.mjs ipu` e também `ipu2`, `ipuMec`, `ipuX`, `ipuPerto`, `ipuParado`, `ipuReacao`, `ipuLutas`, `ipuClaro`, `ipuRelogio`, `ipuRegras`, `ipuSelecao`, `ipuFilme:<golpe>:<passo>` e `ipuFluido:<combo>:<passo>`.

**Testes:** `tests/ipu.test.mjs`.

## 50. Tiamara, a Mãe das Cinco Cabeças (`levi`, motor 5.0 MoveGo + 3DMatrix, casa `conves`)

Ficha: `docs/3dmatrix/ficha-levi.md` (tabela dos 49 golpes, decisões e medidas). Prefixo `lvt`. Ela nunca domou o Leviatã: ela o pariu.
Matriarca de mãos nuas, garras de coral, coroa de cracas, vestido de escamas com cauda de barbatana em pano físico. Das costas dela sai
uma hidra 3D de cinco pescoços, por trás e pela frente do corpo, cada cabeça com cara, voz e temperamento próprios.

**Mecânica: a Ninhada.**
- **Acordar:** cada especial chama uma cabeça, que ataca vinda da profundidade dela e fica acordada por 540 quadros. No máximo três; a
  quarta manda a mais antiga dormir.
- **Eco:** `H`, `HF` e todo final de `LC*` e `KC*` que acerta faz a próxima da fila morder também, 14 quadros depois (18 e o efeito).
  A fila roda: quem monta a ordem é o jogador.
- **Efeitos:** Sal deixa lento (andar a 80% por 90 quadros) · Abismo puxa 50 u · Veneno tira 24 em 120 quadros, sem matar · Trovão soma
  8 quadros de atordoamento · Coral dá a ela um golpe de armadura por 45 quadros.
- **Resposta do rival:** a cabeça que está no plano da luta apanha e dorme; as que estão no fundo ou na frente, não. Derrubar Tiamara
  manda dormir a mais nova.
- **HUD:** cinco cabecinhas na ordem da fila, com o tempo de cada uma.

**Especiais:** `SN` Sal (três cristais, três distâncias) · `SD` Abismo (baixo, por trás, com aviso de luz) · `SB` Veneno (recuo e poça) ·
`SU` Trovão (antiaéreo em espiral) · `SF` Coral (avanço com armadura) · `HD` Ninhada Faminta (40, mais 22 por cabeça acordada) · `HB` Colo
de Mãe (guarda; a mais nova responde) · `JS` Carona (arremesso para onde apontar) · `JSD` Parto (cinco caudas em estrela).

**Combos fluidos (dez):** `LC` Três Tapas · `LCF` Porta da Rua (parede) · `LCD` De Castigo (derruba) · `LCU` Colo Alto (lança) · `LCB`
Puxão de Orelha (troca de lado) · `KC` Roda de Saia · `KCF` Arrebentação (parede) · `KCD` Maré Baixa (derruba) · `KCU` Maré Alta (quica) ·
`KCB` Virada de Maré (troca de lado).

**Supremo, As Cinco Bocas** (290 de dano): o mar sobe atrás do palco, as cinco cabeças saem dele do tamanho de navios, mordem uma a uma
de cinco lados e fecham juntas, com a tela vista de dentro da boca. Ela faz carinho na Coral enquanto o rival cai.

**IA (`AI_PLUS.levi`):** acorda duas cabeças cedo, escolhe a próxima pela distância, solta `HD` com três e o rival perto, `SU` contra salto
e `HB` sob pressão. Assinatura: final de combo com eco.

**Arquivos:** `src/fighters/levi.js` · `draw-levi-rig.js` · `draw-levi.js` · `draw-levi-motion.js` · `draw-levi-extra.js` (hidra, reserva em
traço, HUD) · `src/moves/levi.js` (Ninhada) · `levi-special.js` · `levi-plus.js` · `levi-combos.js` · `levi-extra.js` (IA e cadastro) ·
`src/fx/levi.js` · `levi-combo.js` · `levi-cine.js` (supremo) · `levi-extra.js` (cabeças 3D) · `src/audio/sfx-levi.js` ·
`tests/levi.test.mjs`, `tests/levi-kit.test.mjs`, `tests/levi-vista.test.mjs` · `tools/scenarios-levi.mjs`.

## 51. Convés ao Amanhecer (cenário `conves`, regra Balanço)

O convés de um veleiro em mar aberto, visto para a popa, na última hora da noite. As amuradas são as paredes. Arquivos em
`src/stages/`:
- `conves-world.js`: física, `ConvesWorld`;
- `conves-art.js`: céu, mar, mastros e velas, castelo;
- `conves-deck.js`: convés, amuradas, enxárcias, primeiro plano;
- `conves.js`: Kairos `cnvPlank`, sons `cnv*`, `SONGS.conves`, `defineStage` com `rule: 'pvvList'`.

**O cenário desenha a regra.** Ele lê `G.M.ruleS` (`t`, `rail`) e os eventos `pvv*`:
- **Giro.** O plano da luta desenhado gira até 2,5° com a inclinação (entra em `cam.rot` no `art`; a simulação continua
  plana). Mastros, castelo e velas usam a inclinação de 6 quadros depois e o horizonte gira ao contrário.
- **Aviso, 1 s antes da virada, inteiro desde o primeiro quadro.** O inclinômetro no mastro (lado baixo em âmbar) fica
  vermelho e cresce. Duas divisas vermelhas correm para o novo lado e um arco no aro queima o segundo que falta. O sino de
  bordo bate, as velas panejam e o mar bate no costado do novo lado. Nas tábuas, os regueiros correm para o lado baixo.
- **Cinemática e Reino do Sonho.** O plano da luta nivela, porque `Camera.toScreen` não conhece o giro.
- **Amurada.** `pvvRailCrack` tira um balaústre. `pvvRailBreak` abre o vão com dois cabos pendurados.
- **Homem ao Mar.** `pvvOverboard` dá um respingo do lado de fora e um cabo desce da verga até a mão de quem volta;
  `pvvBack` solta o cabo.
- **KO e `cineFinal`.** Um golpe de mar entra pela amurada e uma onda lava o convés de ponta a ponta.

**Física.** Velas de pano (verlet 7×6, barriga em mola) que enchem e murcham com o balanço. Lampião de pêndulo, sino e
timão seguindo a rolagem. Barris e rolos de cabo (até 6) que rolam para o lado baixo, batem na amurada e, com ela
quebrada, vão ao mar. Uma lâmina d'água deitada nas tábuas, em perspectiva, que escorre para o lado baixo (os respingos e
o reflexo são do Espelho). Gaivotas que levantam voo em golpe forte. Lascas
de tábua. Lampiões que apagam com k > 0,6.

**Sem a regra**, o convés balança num relógio próprio, mais manso, sem aviso, e nada toca os lutadores.

**Música:** 72 bpm, mi dórico. Sanfona, rabeca, o casco no tempo 1, sino e mar; com a vida baixa, coro de trabalho.

**Custo** (Chromium + Metal, quadro inteiro contra o templo na mesma luta): +0,9 ms em média e +1,3 ms no p95. Biombo:
118 MB com os três momentos e de 49 a 88 MB por quadro. O convés é uma folha só, e o Relógio entra ao vivo.

**Capturas e testes.** `tools/scenarios-conves.mjs` (`conves`, `convesVista`, `convesRelogio`, `convesRegra`,
`convesFilme:<wash|overboard|tilt>`; rodado direto, mede o custo pareado contra o templo). Testes em `tests/stage-conves.test.mjs`.

## 52. Recife na Maré Baixa (cenário `recife`, regra Maré)

Piscinas naturais num recife de arenito, com a praia longe: a luta começa no seco e a maré sobe. Arquivos:
`src/stages/recife-world.js` (física, `RecifeWorld`), `recife-art.js` (fundo e paredes), `recife-floor.js` (chão, frente e
régua) e `recife.js` (craca `rcfShell` do Kairos, sons, música e `defineStage` com `rule: 'pvvTide'`). Glifo `礁`,
prefixo `rcf`. Cenário de casa da Sargaça (`alga`) e do Chama-Maré (`crab`).

**Desenha a regra, não a muda.** A Maré (`src/rules/mare.js`, §4h) é da simulação; o cenário lê `G.M.ruleS.level` e os
eventos `pvvTideMark`. Com a chave desligada (ou outra regra forçada), um fio d'água de enfeite fica junto às paredes e
nenhum aviso é desenhado.

- **Água**: o Espelho (§4i) recebe o nível da regra e a fundura por posição `STAGE_RULES.pvvTide.depth(L, x)`: as pontas
  enchem primeiro, o banco do centro só depois de 24 s (teste ponto a ponto). A água do fundo sobe junto e cobre o
  recife (a laje baixa some na cheia; as poças que refletem o céu somem quando ela chega), e a faixa molhada das
  paredes sobe.
- **Aviso**: a areia escurece e brilha onde a água chega no próximo segundo e meio; 60 quadros antes de cada marca uma
  ondulação entra pelas pontas e chega à beira na hora da marca (`rcfSwell`); a **régua de maré** no alto da tela
  (abaixo do relógio) mostra o nível, as quatro marcas e a seta da próxima, que pulsa no segundo antes. Na marca, a
  régua acende, a água ondula nas pontas e toca o búzio (`rcfTideMark`).
- **Vida**: pegadas na areia (até 40) que a água apaga; três cardumes de 12 peixes que fogem de pés, respingos e golpes;
  cinco caranguejos que correm para a toca em golpe forte e não saem com ela alagada.
- **Reações**: golpe forte levanta areia no seco e respinga na água; queda na água respinga e molha (`Molhado`);
  `wallBounce` solta cracas do bloco de recife (`Kairos.debris('rcfShell')`, lascas que caem na água ou na areia,
  cicatriz na parede; cracas e pedras do tamanho das pintadas, rentes, com a luz do momento, afundando na água); KO
  (golpe ou supremo que nocauteia): a água recua de uma vez e volta numa onda mansa (`rcfEbb`, `rcfSwell`). Fora
  disso a água desenhada é sempre a da regra, inclusive no round que começa já em luta (`skipIntro`).
- **Céu e luz**: Relógio da Alvorada (três folhas para céu, praia, mar, nuvens e jangadas; recife, paredes e chão levam a
  luz por multiply). Lua à esquerda, sol nascendo do mar aberto à direita com a trilha dele no mar; três luzes da vila
  apagam até k 0,6. Fundo claro na faixa da luta nos três momentos (o mar raso é o fundo).
- **Música** `SONGS.recife` (voz própria): 96 bpm, ré maior com o dó do baião. Violão de sete cordas (baixaria e arpejo),
  triângulo, zabumba leve (dobra com a vida baixa) e pífano só com o sol.
- **Sons**: `rcfStep`, `rcfWade`, `rcfSplash`, `rcfShell`, `rcfFish`, `rcfTideMark`, `rcfEbb`, `rcfSwell`.
- **Custo** (Chromium + Metal, M1 Pro, 1920×1080, luta IA × IA com a maré subindo): chamadas do cenário (com Espelho e
  Molhado) ~0,7 ms por quadro, pior quadro ~2 ms; quadro inteiro +0,6 ms contra o Templo. Tetos: 36 peixes, 40 pegadas,
  80 respingos (Espelho), 60 grãos, 24 lascas.

Verificação: `node --test tests/stage-recife.test.mjs`; capturas `node tools/shot.mjs recife|recifeVista|recifeRelogio|recifeRegra|recifeFilme:<ko|aviso|parede>`;
custo com GPU: `node tools/scenarios-recife.mjs`.

## 53. Quebra-Mar (cenário `quebramar`, regra Arrebentação)

O topo de um paredão de pedra entre o mar aberto (esquerda) e um porto pequeno (direita): tetrápodes contra o paredão, mureta curva de pedra clara com postes e boia salva-vidas, vila na encosta, barcos amarrados, base de um farol **apagado** na parede direita (tambor redondo, porta de ferro, torre branca de faixas vermelhas) e outro farol baixo na ponta do molhe, e um bloco de tetrápodes na esquerda. Arquivos: `src/stages/quebramar-world.js` (física: relógio da onda, lençol 1D, Espelho, partículas, poças, barcos, boia em `PhysRope`, tetrápode solto, reboco, onda do KO), `quebramar-art.js` (folhas do Biombo em três momentos do Relógio, `qbmPaints`/`qbmSprite3`) e `quebramar.js` (desenho vivo da onda e da faixa da luta, sons `qbm*`, música, `defineStage` com `rule: 'pvvBreak'`).

- **A onda em três tempos**, lida do estado da regra (`G.M.ruleS`): no aviso a água das poças e do mar recua, uma parede d'água sobe atrás dos tetrápodes (78% da altura 1 s antes) e, para quem luta do lado do porto, o chão escurece com riscos d'água correndo para o mar e borrifo cruza o céu até a frente passar; na onda o lábio dobra, vira tubo e bate nos tetrápodes (`Kairos.wave`); o lençol de espuma cruza o chão **na posição `front` da regra** (a água é a do Espelho, os pés respingam) e escorre para o porto. `pvvBreakHit`: respingo, véu branco e `Molhado.wet`.
- **Sem regra**: relógio de enfeite com os mesmos números; a onda quebra atrás do paredão e nada chega à faixa da luta.
- Golpe forte lasca o granito (`qbmStone`), parede do mar faz o tetrápode solto escorregar (3 vezes), parede da terra solta reboco do farol; KO e final de supremo trazem a onda maior de todas, que desce como cortina pela base do farol e lava o chão; uma onda da regra pega no meio pelo KO termina a travessia sozinha.
- Música: 132 bpm, lá menor, tambores num ciclo de 7 colcheias por cima da barra de 4/4, baixo de sintetizador, pratos com a vida baixa; o apito de neblina (`qbmHorn`) toca no aviso de cada onda.
- Sons: `qbmEbb`, `qbmRise`, `qbmBreak`, `qbmSheet`, `qbmHit`, `qbmSpray`, `qbmStone`, `qbmTetra`, `qbmHorn`, `qbmBig`.
- Tetos: 120 partículas, 6 marcas de reboco, 4 véus. Custo com Metal (mesmo quadro com e sem o cenário, 1920×1080, câmera parada): nos quadros da quebra, fundo 1,3 a 1,75 ms e cenário inteiro com a água 1,8 a 2,7 ms conforme o lado (pior no lado do mar); calmo 0,6 a 0,9 / 1,3 a 1,5. Nos doze quadros depois do impacto, no lado do mar, ~2,0 / ~3,0, quase tudo do pós do Kairos que o impacto liga (sem ele, 0,5 / 1,9). A troca de momento do Relógio é feita numa folha de mistura por camada (`qbmMixDraw`), o céu é uma lavagem só recortada no horizonte e a névoa de sal está pintada na folha da mureta.
- Testes `tests/stage-quebramar.test.mjs`; capturas `tools/scenarios-quebramar.mjs` (`quebramar`, `quebramarVista`, `quebramarRelogio`, `quebramarRegra`, `quebramarFilme`, `quebramarSemRegra`, `quebramarKO`, `quebramarAvisoPorto`, `quebramarKOMeio`; rodado direto, `node tools/scenarios-quebramar.mjs [quadros] [--stage id] [--cpu] [--detalhe] [--lados N] [--sem-pos]`, mede o custo com Metal desenhando o mesmo quadro com e sem o cenário, na luta IA × IA e com a câmera parada em cada lado, com o canvas na GPU comprovado por sonda).


---

## 54. Menu 4.5 — Edição Crisol (`src/ui/`, The Ember Crucible)

Reforma completa da interface no tema *Nanquim, Laca & Ouro Forjado*, projetada para o elenco de 49+ mestres (50 na versão final, §60) em paisagem e retrato:
- **`src/ui/menu-fx.js` & `src/ui/kit.js`:** brasas e cinzas determinísticas sem alocação por quadro (`MenuFX`), brasão forjado de `THE EMBER CRUCIBLE`, transição em corte duplo oblíquo com fio incandescente, cursor `Menu` em mola suave (`selY`), subtítulos por item, barras segmentadas (`UI.segmentedBar`), chaves deslizantes (`UI.togglePill`), *keycaps* 3D (`UI.keycap`) e escala anti-DPR2 para retrato nítido.
- **`TitleScreen` (`src/ui/menus.js`):** coluna de comando em laca à esquerda com cartão de destaque `LUTA RÁPIDA`, plaqueta `AO VIVO` interativa sobre a demonstração à direita e esteira contínua de glifos no rodapé (`MOTOR 4.5 KINESIS · 49 MESTRES · 11 ARENAS`).
- **`SelectScreen` & `StageScreen` (`src/ui/select.js`):** abas de coleção (`TODOS`, `CRISOL`, `OCEAN DAWN`, `COSMOS`, `CLÁSSICOS` via clique ou `Tab`), janela espaçosa com rolagem suave (`10×2` paisagem, `5×3` retrato + roda do mouse), dossiê com grade `2×2` de atributos e `2×3` para especiais + supremo, e destaque de regra do **Palco Vivo** com descrição no carrossel de arenas.
- **`MoveListScreen`, `OptionsScreen`, `ControlsScreen`, `PauseScreen`, `ResultsScreen`:** Grimório 4.5 com boneco `Puppet` vivo demonstrando os golpes no cabeçalho e abas de categoria; Opções com medidores visuais; Controles em cartões com *keycaps*; Resultados com medalhas de round e barras comparativas espelhadas. Testes: `tests/menu-revamp.test.mjs`; capturas: `tools/scenarios-menus-crisol.mjs`.

## 55. Pirra, a Ferreira da Têmpera (`pirra`, motor 4.5, The Ember Crucible)

Mestra cuteleira de meio alcance (`spear`, `spearLen: 118`, `look.drawSpear`) que segura um lingote-lâmina chanfrado nas mandíbulas de uma longa tenaz de ferreiro, com avental pesado de couro chamuscado (`look.cloth`), trança grossa de brasa (`PhysRope`), óculos de forja e 7 fagulhas vivas (`OrbitSwarm`). **Mecânica — Têmpera (`F.pirHeat` `0..100`, `F.pirTemp`, `F.pirSlag`):** cada acerto aquece o metal bruto (`+9` em leves/chutes, `+15` em pesados/especiais, `+5` no bloqueio e `+24` no **Sopro do Fole**, `↓ + especial`, recarga 90), subindo de **Frio** (`0–39°`) a **Rubro** (`40–79°`, `+8%` de dano em lâmina) e **Branco** (`80–100°`, `+16%` de dano e `+2` de `bstun`; esfria `4/s` após `2 s` sem aquecer). Com `≥ 40°`, **Banho de Têmpera** (`← + especial`) mergulha o lingote num barril de têmpera rebitado, baixa os óculos sobre os olhos e trava o **Aço Temperado** ciano cristalino por `260 + 2,2 × Calor` quadros (`+18%` de dano, `+4` de `bstun`, tinido cristalino `pirChime` e projétil **Fagulha de Bigorna** perfurante) — mas iniciar pesado ou especial ofensivo já cravado em `100°` superaquece em **Escória** por `150` quadros (`−15%` de dano e zero ganho de Calor). **Golpes carregados (`charge`):** segurar `H`, `HF` ou `HD` acende um crisol runado com fole bombeando brasa e desce no nível 2 com **Bigorna Fantasma + Martelo Colossal** (`g: 72`, `wb`/`gb`, `+12` de Calor extra); segurar `SN` martela duas vezes o lingote e dispara a **Lâmina-Cometa de Escória Viva** (`PROJ.pirGrandSpark`, 2 acertos). **10 Combos Fluidos com peças `FXD` sólidas (`pirra-combo.js`):** `LC` *Três Marteladas* (bigorna de mestre + martelo cruzado), `LCF` *Lingote em Brasa* (viga I-beam + tesoura de fundição), `LCD` *Ferro na Bigorna* (prensa de estamparia em correntes), `LCU` *Chaminé Acesa* (alto-forno rebitado), `LCB` *Virar na Tenaz* (roda de amolar gigante), `KC` *Fole Duplo* (dois foles sanfonados sob as botas), `KCF` *Trilho Quente* (caçamba entornando ferro derretido), `KCD` *Quebra-Escória* (molde de pedra estilhaçando), `KCU` *Fagulha Alta* (talha e moitões de fundição) e `KCB` *Meia-Volta na Forja* (mandíbulas colossais de tenaz `180°`). Supremo em 3 atos **Bigorna Primordial** (`CINE.pirAnvil`, catedral subterrânea em 100% da câmera + Colosso Ferreiro Primordial + Grande Espada Temperada de `400u`, `270` a `305` de dano, encerrando em Aço Temperado). Arquivos: `src/fx/pirra{,-spells,-combo,-cine}.js`; testes: `tests/pirra.test.mjs`; capturas: `tools/scenarios-pirra.mjs` (`pirraCarga`, `pirraCombos10`, `pirraX`).

## 56. Vitra, a Sopradora de Vidro (`vitra`, motor 4.5, The Ember Crucible)

Mestre vidreira e esgrimista de longa distância (`spear`, `spearLen: 132`, `look.drawSpear`): óculos redondos duplos na testa, colete debruado a latão, capa-vitral assimétrica em três tiras translúcidas com caixilhos de chumbo (`look.cloth`: Rubi, Cobalto e Âmbar), pêndulo de cristal (`PhysRope`) e até três **Ampolas de Vidro Soprado** em órbita (`OrbitSwarm`). **Mecânica — Sopro & Estilhaço (`F.vtrAmp`):** sopra ampolas no ciclo fixo Rubi (`1`) → Cobalto (`2`) → Âmbar (`3`), até três, ao usar **Sopro de Murano** (`↓ + especial`, recarga 75), acertar **Bolha Iridescente** (`especial`), fechar qualquer combo fluido ou disparar pesados carregados no nível 2. Na **Defesa Frágil** (`afterState`), sofrer golpe de `≥ 28` de dano fora de cinemática quebra a primeira ampola para devolver `18%` do dano levado. No ataque, **Quebra-Vitral** (`→ + especial`), **Lustre Partido** (`↑ + especial`, invulnerável `1..6`), **Toque de Ponteira** (`↓ + pesado`) e **Chuva de Cristal** (`especial` no ar) estilhaçam a primeira ampola para somar `+16` de dano (Rubi), `+6` de `stun` e `+5` de `bstun` (Cobalto) ou `+14` de barra mais estilhaço dourado `vtrShard` de `12` de dano (Âmbar); **Rosa de Catedral** (`← + especial`, recarga 180, exige `≥ 1` ampola) abre uma rosácea gótica de 12 pétalas que rebate projéteis (`24 + 18×n`, até `78`). **Golpes carregados (`charge`):** segurar `H`, `HF` ou `HD` infla uma gota piriforme incandescente na ponta da cana cercada por anéis refrativos e resfria no nível 2 numa **Lança/Sino de Vitral Gótico Gigante** (`g: 68`, `wb`/`gb`, `+1` ampola); segurar `SN` sopra a **Orbe Real de Murano** (`PROJ.vtrGrandOrb`, 2 acertos + Coroa de Vitral). **10 Combos Fluidos com vitrais em chumbo (`vitra-combo.js`):** `LC` *Três Sopros* (esferas concêntricas), `LCF` *Galeria dos Espelhos* (4 espelhos venezianos), `LCD` *Cacos no Chão* (ampulheta gigante), `LCU` *Cúpula de Cristal* (lustre imperial de 3 andares), `LCB` *Prisma Inverso* (prisma óptico triangular refratando arco-íris), `KC` *Valsa de Murano* (taça espiral de Murano), `KCF` *Ponteira Viva* (passarela octogonal de vitral), `KCD` *Gota Partida* (lágrima do Príncipe Rupert implodindo), `KCU` *Vitral Alto* (oculus de observatório) e `KCB` *Fio de Sílica* (fita de vidro em infinito `∞`). Supremo em 3 atos **Vitral da Catedral** (`CINE.vtrCathedral`, nave gótica em tela cheia + 3 vitrais sagrados + Rosácea de 24 pétalas estilhaçando em 46 painéis, `272` a `308` de dano). Arquivos: `src/fx/vitra{,-spells,-combo,-cine}.js`; testes: `tests/vitra.test.mjs`; capturas: `tools/scenarios-vitra.mjs` (`vitraCarga`, `vitraCombos10`, `supremo`).

## 57. Azougue, o Alquimista Líquido (`merc`, motor 4.5, The Ember Crucible)

Homúnculo-alquimista de cromo espelhado com núcleo de cinábrio vermelho, gola alta de vidro e bronze, redoma de alambique visível no peito, sobretudo de mercúrio líquido (`look.cloth`), dois tentáculos dorsais (`PhysRope`), cinco esferas cromadas (`OrbitSwarm`) e arma `sigil` que molda o braço em lâmina, agulha ou maça (`S.hF → S.sigil`). **Mecânica — O Alambique Alquímico (`F.mrcFlask`, `F.mrcTrans`, `F.mrcMask`, `F.mrcRubedoT`):** o frasco guarda até 2 reagentes — **1 Enxofre** (`SN` *Gota de Enxofre* ou acerto de `H`/`HF`), **2 Mercúrio** (`SF` *Agulha de Azougue* ou fim de `LC*`) e **3 Sal** (`SD` *Selo de Sal* ou fim de `KC*`). Ao entrar o 2º reagente, o par reage por `360` quadros: `1+1` *Fogo de Cinábrio* (`+16%` em pesados/especiais), `2+2` *Prata Viva* (`+16%` de velocidade e projéteis `+35%` velozes), `3+3` *Chumbo Filosófico* (`−18%` de dano recebido no `afterState` e armadura em `H`/`SF`), `1+2` *Mercúrio Rubro* (`+12` de dano químico em especiais/fim de combo), `1+3` *Calx Ardente* (`+5` de `bstun` e `+6` de raspão piso 1) e `2+3` *Espelho Líquido* (`+10` de barra e `SF`/`SU` atravessam projéteis `≤ 30`). Concluir **3 transmutações distintas** no round desperta o **Rubedo — A Pedra Filosofal** (`420` quadros, cura `+35` de vida, `+18%` de dano em tudo e `+12%` de passo). `SB` (*Purgar Alambique*, recarga 120) abre 6 válvulas em `360°` convertendo reagentes em barra. **Golpes carregados (`charge`):** segurar `H`, `HF` ou `HD` abre um círculo hermético com tentáculos de mercúrio forjando uma **Guilhotina Monumental / Aríete de Cinábrio / Foice-Onda Salina** (`g: 72`, `wb`/`gb`, pingando reagente até no bloqueio); segurar `SN` destila a **Esfera de Homúnculo Volátil** (`PROJ.mrcGrandGlob`, 2 acertos). **10 Combos Fluidos com esculturas alquímicas (`merc-combo.js`):** `LC` *Três Formas* (foice → malho → lança helicoidal), `LCF` *Maré de Cromo* (onda tsunami de agulhas), `LCD` *Poça Espelhada* (balança gigante de Hermes), `LCU` *Termômetro Vivo* (tubo `100°` fervendo), `LCB` *Passagem Líquida* (mergulho no espelho oval líquido), `KC` *Chutes de Amálgama* (serpente Ouroboros), `KCF` *Mercúrio Lançado* (serpentina de destilação), `KCD` *Bigorna de Chumbo* (sarcófago dentado), `KCU` *Sublimação* (caduceu alado de mercúrio) e `KCB` *Inversão do Espelho* (fissão de homúnculo em pinça). Supremo em 3 atos **Opus Magnum** (`CINE.mrcMagnum`, planetário hermético em tela cheia + Nigredo/Albedo na retorta de cristal + Colosso Rebis de 6 asas + Supernova da Pedra Filosofal, `275` a `315` de dano). Arquivos: `src/fx/merc{,-spells,-combo,-cine}.js`; testes: `tests/merc.test.mjs`; capturas: `tools/scenarios-merc.mjs` (`mercCarga`, `mercCombos10`, `mercX`).

## 58. Kane, o Fundidor de Sinos (`kane`, motor 4.5, The Ember Crucible)

Colosso de fundição (`scale: 1.05`, `spear`, `spearLen: 112`, `look.drawSpear`) que carrega nas costas um **Grande Sino Rachado** suspenso por jugo de madeira e ferro com pêndulo físico, duas cordas trançadas (`PhysRope`), saiote pesado (`look.cloth`) e trave-badalo hexagonal de bronze e pátina verdigris. **Mecânica — Vibração do Bronze (`F.knbVib` `0..100`):** acumula energia acústica ao sofrer dano (`0,45 × dano`, teto `+28`), bloquear (`+12`), acertar golpe pesado (`+8`) ou tocar o próprio sino com **Tocar o Bronze** (`↓ + especial`, `+28`, recarga 90), esmorecendo devagar após `3 s` sem ganho. Em **Ressonância** (`≥ 30`), pesados (`H`, `HF`, `HD`, `HB`) descarregam `12` de Vibração por `+11` de dano e `+3` de `stun`; em **Sino Dobrado** (`≥ 65`), os especiais ofensivos (`SN` *Onda de Badalo*, `SF` *Aríete de Fundição* com armadura e cabeça de dragão-aríete, `SU` *Jugo Ascendente* invulnerável `1..6` e `JS` *Dobrar do Alto*) consomem `30` de Vibração e emitem um **segundo harmônico** (`PROJ.knbEcho`, `18` de dano). Com **Mão no Bronze** (`← + especial`, exige `≥ 20`, recarga 180), sela o sino com palma dourada e armadura para recuperar `round(0,5 × knbVib)` de vida (até `+50 HP`). **Golpes carregados (`charge`):** segurar `H`, `HF` ou `HD` ergue um sino de templo fantasma com mandalas cimáticas e desce no nível 2 uma **Tora Shumoku Suspensa** (`g: 78`, `wb`/`gb`, `+14` de Vibração); segurar `SN` lança a **Mandala Acústica Real** (`PROJ.knbGrandRing`, 2 acertos). **10 Combos Fluidos com arquitetura de bronze (`kane-combo.js`):** `LC` *Três Badaladas* (tora *Shumoku* em correntes), `LCF` *Aríete do Templo* (portão duplo cravejado), `LCD` *Molde de Barro* (fôrma incandescente), `LCU` *Torre Sineira* (campanário de madeira e verdigris), `LCB` *Volta do Jugo* (pêndulo gigante em corrente), `KC` *Passos de Bronze* (5 polígonos cimáticos), `KCF` *Quebra-Portão* (rolo cilíndrico de bronze), `KCD` *Fundação* (campânula invertida), `KCU` *Contrapeso* (roldana e contrapeso da fundição) e `KCB` *Pêndulo Largo* (carrilhão circular de 6 sinos). Supremo em 3 atos **Meia-Noite na Fundição** (`CINE.knbBell`, santuário-fundição noturno em tela cheia + Bonshō colossal com raio-X do rival preso + duas toras gigantes + salto acima das nuvens na 108ª Badalada, `276` a `306` de dano). Arquivos: `src/fx/kane{,-spells,-combo,-cine}.js`; testes: `tests/kane.test.mjs`; capturas: `tools/scenarios-kane.mjs` (`kaneCarga`, `kaneCombos10`, `kaneX`).

## 59. Hanabi, a Artífice da Pólvora (`pavio`, motor 4.5, The Ember Crucible)

Fogueteira de festival (`scale: 0.97`, `spear`, `spearLen: 108`, `look.drawSpear`) armada com tubo-morteiro portátil de laca vermelha, casaco *happi* aberto (`look.cloth`), *hachimaki*, 6 fagulhas de magnésio (`OrbitSwarm`) e uma **Corda de Pavio** física de 12 nós (`PhysRope`) pendendo do cinto. **Mecânica — O Pavio Aceso (`F.pavLit`, `F.pavFuse` `0..150`, `F.pavSalt` `0..2`):** usar **Riscar Pederneira** (`↓ + especial`, adianta `45q` se já aceso), acertar qualquer especial ofensivo (`SN` *Bacamarte de Festa*, `SF` *Foguete de Mão*, `SU` *Subida de Rojão* invulnerável `1..6`, `JS` *Salva Aérea*, `JSD` *Morteiro Invertido* com quique) ou disparar pesados carregados no nível 2 acende o pavio em `150` quadros; a brasa viva corre nó a nó até o cinto (`−1`/quadro, e cada golpe normal ou de combo que acerta abana a brasa em `−18` quadros). Ao zerar livre, detona o **Crisântemo Real** (`PROJ.pavBloom`) no Sal Metálico atual e cicla `0 → 1 → 2 → 0`: **Estrôncio** (`0`, rubro, `30` de dano e lançamento), **Cobre** (`1`, esmeralda, `24` de dano antiaéreo amplo) e **Potássio** (`2`, violeta, `3` estalos `9+9+10 = 28` e `bstun: 20` na guarda); se pega em `hitstun` ou `juggle` no zero, sofre **Falha de Pólvora** no cinto (`−10` de vida, piso 1). **Cortar o Pavio** (`← + especial`, recarga 90) gira o tambor trocando o sal quando apagado ou corta a brasa com tesoura *Hasami* por `+15` de barra. **Golpes carregados (`charge`):** segurar `H`, `HF` ou `HD` pressuriza os aros do morteiro com selo giratório e ruge no nível 2 pela **Boca de Canhão-Dragão** tricolor (`g: 68`, `wb`/`gb`, acende ou adianta `-30q` no pavio); segurar `SN` dispara a **Bomba Shakudama Tripla** (`PROJ.pavGrandStar`, 3 acertos + Crisântemo Duplo). **10 Combos Fluidos com pirotecnia de Matsuri (`pavio-combo.js`):** `LC` *Bateria de Três Tiros* (cavalete *Tezutsu* de 3 tubos), `LCF` *Rastilho Vivo* (dragão de papel e fogo), `LCD` *Estalinhos de Chão* (fita de 18 bombinhas *Panchão*), `LCU` *Rojão Duplo* (rojões gêmeos em hélice), `LCB` *Salto de Fumaça* (roda catarina gigante de 6 tubos), `KC` *Dança do Festival* (dossel dourado *Kamuro*), `KCF` *Pólvora Seca* (tripé imperial de artilharia), `KCD` *Bomba de Pé* (mina estelar vulcânica), `KCU` *Peônia Alta* (escada celeste de fogo) e `KCB` *Giro da Roda de Fogo* (cordão de lanternas *Chōchin* + cortina de fumaça). Supremo em 3 atos **Grande Festival de Verão** (`CINE.pavFestival`, ponte e noite de Matsuri em tela cheia + Rojão-Dragão + Peônia/Saturno/Crossette + Coroa Imperial *Kamuro* em 100% da largura, `280` a `300` de dano). Arquivos: `src/fx/pavio{,-spells,-combo,-cine}.js`; testes: `tests/pavio.test.mjs`; capturas: `tools/scenarios-pavio.mjs` (`pavioCarga`, `pavioCombos10`, `pavioX`).

---

## 60. Versão Final (Edição 4.5)

Plano em `docs/plano-versao-final.md`; relatório da integração em `out/final45/relatorio.md`. Oito escolas refeitas do zero no motor 4.5: `hex` Feiticeira do Caos (§9), `gate` Mestre dos Portais (§14), `hood` Chapeuzinho Verde (§15), `wind` Monge do Vento (§16), `ice` Monge do Gelo (§32), `monk` Monge da Gravidade (§34), `ronin` Rōnin da Lâmina Guiada (§61, fusão com o Telecinético) e o novo `nevoa` Monge da Névoa (§62). As abas da seleção (`CHAPTER_SPEC` em `src/ui/select.js`) ganharam a categoria **MONGES** (`wind`, `monk`, `ice`, `nevoa`, `exorcist`, a Ordem do Templo Nevado, casa `temple`); a CLÁSSICOS deixou de existir e cada lutador está em exatamente uma aba (`tests/categorias.test.mjs`).

**Elenco:** 50 lutadores no `ROSTER_ORDER` (os 49 que ficaram depois de tirar os cinco removidos, mais a Névoa). Saíram do elenco:
- `rune` Lutador Rúnico (§8): aposentado na versão final (arquivo/aposentados/rune/).
- `curu` Curupira: aposentado na versão final (arquivo/aposentados/curu/).
- `drum` Mestre do Compasso (§12): aposentado na versão final (arquivo/aposentados/drum/).
- `scrap` Sucateira (§13): aposentado na versão final (arquivo/aposentados/scrap/).
- `telekinetic` Telecinético (§10): aposentado na versão final (arquivo/aposentados/telekinetic/), fundido no Rōnin.

**Equilíbrio da integração** (`node tools/equilibrio.mjs 2`, elenco inteiro de 50, 4900 partidas, nível normal): Monge do Gelo 41%, Monge da Gravidade 46%, Feiticeira do Caos 55%, Monge do Vento 42%, Rōnin 42%, Mestre dos Portais 44%, Monge da Névoa 58% e Chapeuzinho Verde 63% com vida 790 (67% com os 830 da ficha). A Chapeuzinho ficou com **vida 770** (58% na mesma tabela de sementes, 6 partidas por par). O Rōnin ficou com os números acima da ficha que o construtor propôs (§61).

---

## 61. Rōnin da Lâmina Guiada (`ronin`, motor 4.5, aba MARCIAIS)

Fusão do Rōnin com o Telecinético (o `telekinetic` saiu do elenco: `arquivo/aposentados/telekinetic/`). Prefixo `rln`. Ele não toca na espada: a ōdachi sai da bainha flutuante e corta sozinha, guiada por dois dedos fora da manga. Peças físicas (`draw-ronin-rig.js`): o sageo (cordão da bainha), seis mechas de cabelo, as pontas do hachigane e o haori. Arquivos: `src/fighters/{ronin,draw-ronin,draw-ronin-rig,draw-ronin-motion,draw-ronin-extra}.js`, `src/moves/ronin{,-special,-plus,-combos}.js`, `src/fx/ronin{,-combo,-cine}.js`, `src/audio/sfx-ronin.js`. Testes: `tests/ronin.test.mjs`. Equilíbrio próprio: `tools/equilibrio-ronin.mjs [partidas] [--ficha]`.

**Mecânica: Ímpeto** (`F.rlnI = {x, y}`, módulo de 0 a 1, medido na linha até o rival). O empurrão de cada corte é a memória dos cortes anteriores.
- **Commit.** Todo corte de lâmina tem um arco (`rlnArc`) tirado das caixas de acerto. No primeiro quadro ativo, acertando ou não, faz `I ← I·0,65 + arco·0,42`. Três cortes iguais dão 0,42 → 0,69 → 0,87; um corte contrário derruba para cerca de 0,15.
- **Empurrão** (`modHit`). `kb + I·600·|I|`: para cima, lança; para baixo, com o rival no ar, `gb`; no chão, com |I| ≥ 0,7 para baixo, `kd` + `gb`; para ele, `pullTo` (o rival para na frente dele); 520 ou mais para longe, `wb`; um `wb` e um `gb` por combo; acertos do meio do golpe ficam limitados a 260.
- **Silêncio** (|I| < 0,2): o corte é iai, com dano ×1,25 e stun +6. No máximo um iai por combo.
- **Fluxo** (|I| ≥ 0,5 e corte alinhado): pula 2 quadros do preparo; o rastro sai em latão.
- **Freio** (|I| ≥ 0,5 e corte contrário): dano ×0,8, rastro entrecortado com faíscas, cabelo no rosto.
- **Assentar**: 30 quadros sem corte e o Ímpeto cai 4% por quadro. Golpe recebido de 50 ou mais corta o Ímpeto pela metade. Bainha Fechada e Queda Embainhando zeram.
- **Lâmina fora** (Saque, Saque Celeste): 36 quadros sem golpes de lâmina. Chutes, bainha, Mudra e Bainha Fechada saem; a Bainha Fechada chama a lâmina de volta.
- **HUD**: uma tsuba com agulha de latão (rumo e força do Ímpeto) e o rótulo SILÊNCIO / ÍMPETO ↗ 70% / FLUXO / FREIO / CORTE NO AR. Os dois somem no supremo.

**Especiais**
- ● especial, **Saque à Distância**: a lâmina voa no rumo do Ímpeto. Para cima vira antiaéreo, para baixo rasa o chão; em Silêncio sai reta.
- → especial, **Passo do Fio** (70): desliza 200 com a lâmina deitada; um corte reto e um que sobe.
- ↓ especial, **Bainha Fechada** (24): o clique. Zera o Ímpeto e chama a lâmina; o pomo bate de perto.
- ↑ especial, **Lâmina Vertical** (58): a lâmina sobe do chão a 110 dele em dois cortes; o corpo é invulnerável no começo.
- ← especial, **Mudra**: o direcional gira o Ímpeto e ele cresce. Corta o projétil que chegar, e o Ímpeto vira o rumo dele.
- No ar, especial, **Saque Celeste**: a lâmina voa para baixo (35° em Silêncio; com Ímpeto, entre 0° e 70°).
- No ar, ↓ especial, **Queda Embainhando** (34): mergulho a 60°; no pouso, embainha e volta ao Silêncio.
- ↓ pesado, **Corte Fincado**: a lâmina cai de ponta no ponto a 200 dele. ← pesado, **Volta pela Nuca** (50): a lâmina passa por trás do rival e o atravessa vindo para cá (puxa).

**Combos fluidos** (a mesma entrada três vezes: etapa 1 › etapa 2 › combo; a coluna "fim" vale partindo do Silêncio)

| entrada | combo | o que acontece | fim | dano |
|---|---|---|---|---|
| leve | **Três Fios** | Pés parados; três cortes, cada um mais alto | (0,29; −0,75): lança para cima e para a frente | 124 |
| → leve | **Arauto** | Quatro cortes à frente em passo de procissão; latão a partir do 3º | (0,99; 0): `wb` | 144 |
| ↓ leve | **Fio sob o Chão** | A lâmina corre sob o piso, sai sob o rival e desce duas vezes | (0,09; 0,85): `kd` + `gb` | 136 |
| ↑ leve | **Escada de Lâmina** | Ele pisa na lâmina e sobe junto; no alto ela trava (Freio) e despenca | (0,21; 0,62): `gb` | 150 |
| ← leve | **Volta pela Sombra** | A lâmina puxa duas vezes; ele troca de lado por baixo do braço do rival e corta para fora | (0,68; 0): longe, sem parede | 160 |
| chute | **Bainha e Contrabainha** | Cinco chutes em sanduíche com cortes opostos; a lâmina para | (−0,21; 0): o próximo saque é iai | 152 |
| → chute | **Aríete** | Chute que avança, a bainha arremessada (dois golpes rombudos) e três cortes à frente | (0,87; 0): `wb` | 166 |
| ↓ chute | **Estaca** | Rasteira; a lâmina atravessa o rival de pé duas vezes | (0; 0,69): `gb` | 146 |
| ↑ chute | **Órbita** | Joelho que lança; a lâmina dá a volta inteira no rival enquanto ele espera de mãos nas mangas | módulo 0,28: o rival cai na frente dele | 146 |
| ← chute | **Cordão** | Coice de costas; o sageo laça o rival e o passa por cima do ombro; dois cortes para fora | (0,69; 0): longe, sem parede | 142 |

**Supremo: Estrela de Oito Cortes** (`CINE.rlnX`, 300 quadros, 264 de dano)
- Tudo para e a cor esfria.
- A lâmina parte no ângulo do Ímpeto de antes (em Silêncio, a vertical) e cruza o rival oito vezes, cada vez girada 45°.
- Oito linhas de aço ficam paradas no ar.
- Ele dá as costas e anda três passos enquanto a lâmina volta num arco longo.
- Clique da bainha no quadro 220, depois dez quadros de silêncio total (música a zero, sem rótulo no HUD).
- No quadro 233 as oito linhas fecham numa estrela e o rival sai no rumo do Ímpeto de antes, com módulo 1 (em Silêncio, para cima).
- Dano: abertura 10 + 8 travessias × 18 + estrela 110 = 264. A ficha previa a estrela com 120.
- O Ímpeto termina em zero.
- A abertura varre a frente inteira: a lâmina de pé sai de junto do peito e corre 150 até 234 (`RLN_CUT_X`). Antes corria só 40, a caixa existia entre 190 e 234 e o supremo errava quem estava colado (0 de 102 a menos de 80).

**Números fora da ficha (aprovados na integração para não afundar a taxa de vitória):** hp 1080 (ficha 1000), K 40 (28), L1 32 com stun 18 (26, 15), H 82 com r 20 (70, r 22), HU 62 (56), KD 44 (36) e stun +3 em seis golpes.

**IA (acabamento do equilíbrio, 21/11/2026).** Ele perdia por desperdício, não por falta de dano:
- o supremo errava 55% das vezes (a abertura acima, e a IA soltava com o rival rolando, levantando ou no ar). Agora só sai a menos de 225, com o rival no chão, sem invulnerabilidade e num estado que leva o corte; acerta 73% (antes 44%);
- a IA entrava no combo a 220 com rota sorteada: o leve e o chute não chegam a 170, e o Fio Adiante e o Fio de Volta erram colado (9% e 10% de contato a menos de 80). `rlnAiOpen` escolhe a rota pela distância (perto de 110: leve, chute, ↑ leve, rasteira, pesado; até 165: leve, ↓ leve, ↑ leve, → leve, Passo do Fio, pesado, → chute; até 235: → leve, ← leve, ↓ leve, pesado, ← pesado), só com o rival no chão e sem golpe saindo dele, e `range` caiu de 200 para 150.
- Laço de 1568 partidas (nível normal, dos dois lados, semente do `tools/equilibrio.mjs`): **42,3% → 51,2%**, sem mexer em dano.

---

## 62. Monge da Névoa (`nevoa`, motor 4.5, aba MONGES — Ordem do Templo Nevado, casa `temple`)

Lutador novo da versão final, prefixo `nvo`. Monge que virou o ciclo da água (`scale 1.0`, `lw 13`, `tw 16`, `hr 20`, `bo` com `spearLen 110` = haste da sombrinha; `hp 890`, `maxJumps 2`, `airDashes 1`). Silhueta em S, cabelo prata até a cintura (7 mechas `PhysRope` que se abrem em leque na subida e desfiam em névoa), véu de gaze translúcido do nariz ao queixo, mala de 18 contas física sobre a túnica (**é o medidor de calor**), faixas do antebraço, chaleira tetsubin (`PhysRope`) atrás do quadril, selo 霧 nas costas. A **sombrinha** de papel oleado anil (copa de raio 58 com 12 varetas `VecSpring`, abertura pelo canal `aux`) só abre **na frente ou de lado**, na altura do peito, como escudo ou biombo; seis **gotas suspensas** (`OrbitSwarm`, sem hitbox) correm a borda.

**Mecânica — Ciclo da Névoa** (`F.nvoHeat` 0–100, começa em 40; `F.nvoForm` `agua | vapor | chuva`; `F.nvoTrail`, `F.nvoRainQ`).
- **Água** (no chão): +4 de calor por golpe que acerta (+2 se for gota de projétil), +2 por golpe bloqueado. **Fervura** com calor ≥ 70 (sai abaixo de 66): golpes de Água fazem +12% de dano e +3 de `stun`, reação `nvoScald` no rival, perde 1 de calor a cada 20 quadros, e a chaleira apita na entrada (no máximo 1 vez em 120). **Corpo Frio** com calor < 35: não ferve.
- **Ferver** (`↓ + especial`, custa 25 e exige 35; no ar `JSD` *Evaporar*, custa 30 e exige 40): estouro de vapor (24/20) e, no quadro 12, vira **Vapor** (`NVV`, 164 quadros). É uma nuvem visível com a haste atravessada que sobe sozinha até −120 e depois é pilotada pela direção segurada (200/150 u/s, teto −300, piso −30). Gasta 0,3 de calor por quadro. Absorve golpe de corpo (−10) e projétil (−14, que some). Agarrão passa; golpe de supremo condensa à força. A cada 12 quadros grava um ponto de **trilha** (até 6).
- **Dissipado**: o calor chega a 0 no Vapor e ele reaparece embaixo, ajoelhado (`stunT` 36), sem trilha. **Sereno**: 150 quadros sem botão e ele desce devagar, sem golpe.
- **Condensar** (qualquer botão no Vapor): ele cai como **Chuva**, ganha +1 de calor por ponto da trilha, e a trilha chove junto (`PROJ.nvoDrop`, 9 de dano, 3 quadros entre as gotas; gota que acerta dá +4). Os golpes de condensar: `NCL` *Pingo Grosso* (40, +6 de calor); `NCK` *Chuva Enviesada* (26 + 30, vira para o rival); `NCH` *Bica do Telhado* (72, `gb`, +10 de calor, punível no erro); `NCS` *Garoa* (desce reto sem golpe e pousa abrindo a copa de lado; a trilha chove duas vezes, a segunda sem calor).
- O ciclo nunca dá lucro: custa cerca de 47 e devolve no máximo cerca de 40 se tudo acertar. Vale pelo ângulo.
- **HUD**: arco de 18 contas com marcas em 35 e 70 e ícone da forma (gota, nuvem, chuva). Rótulos: `ÁGUA n`, `FERVURA`, `CORPO FRIO`, `VAPOR n`, `CHUVA`, `DISSIPADO`.

**Especiais.**
- `SN` *Sacudir a Copa*: abre a copa na frente num tranco; 3 gotas em leque raso, 12 cada.
- `SF` *Passo de Bruma*: 90 u em bruma tangível; 22 + 30, e em Fervura +10 de vapor.
- `SD` *Ferver* / *Bafo Frio*: 24 / 16.
- `SU` *Subida do Vapor*: estocada que sobe, `inv` de 1 a 7, 30 + 40, −10 de calor; sem calor, a mesma estocada sem `inv`.
- `SB` *Sombrinha Aberta*: `counter` de 4 a 20 que responde com `NSB` *Fecha e Espeta* (56, fura a guarda). Bebe projétil de frente (+10 de calor). Sem nada, estoca no fim (26). Recarga 90.
- `HD` *Fogo Interior*: senta 32 quadros, +30 de calor, palma de vapor (34). Recarga 300.
- `HB` *Água Mole, Pedra Dura*: 14 + 14 + 22, o terceiro fura a guarda, +8 de calor se os três acertarem.
- No ar: `JS` *Pancada de Chuva* (5 gotas em cone, 10 cada, copa na frente de boca para baixo) e `JSD` *Evaporar*.

**Dez combos fluidos** (`fx/nevoa-combo.js`; +4 de calor por acerto, sem gastar).

| combo | nome | dano | coreografia |
|---|---|---|---|
| `LC` | *Goteira* | 112 | três pingos e a copa-tigela despejada (`big 2`) |
| `LCF` | *Garoa que Anda* | 120 | copa de escudo, garoa que anda em 4 tiques, ponta no estômago |
| `LCD` | *Gotas Suspensas* | 116 | duas batidas nos tornozelos; as 6 gotas da copa param em anel nas pernas do rival por 5 quadros e estouram em cadeia ao estalo, 6 × 12, uma por quadro; a última senta (`kd`). As gotas contam calor uma vez só. |
| `LCU` | *Orvalho* | 118 | evapora e condensa grudado nas costas do rival no ar; puxa pelo tornozelo (`gb`) |
| `LCB` | *Sombra no Papel* | 118 | a sombra anda errado atrás do papel anil; sai do outro lado e bate nas costas |
| `KC` | *Pingo a Pingo* | 134 | goteira que acelera; uma conta da mala acende por chute |
| `KCF` | *Chaleira que Apita* | 138 | a chaleira chia cada vez mais agudo e o jato de vapor manda numa voadora (`wb`) |
| `KCD` | *Pedra no Lago* | 140 | três anéis d'água baixos; o terceiro senta |
| `KCU` | *Ciclo Completo* | 140 | o vapor forma uma nuvenzinha sobre o rival preso a −165, que chove 3 gotas grossas; chute em arco (`kb` diagonal) |
| `KCB` | *Cabelo de Névoa* | 130 | o cabelo vira névoa no rosto (`nvoBlind`) e o calcanhar sai dela |

**Supremo — Monção** (`CINE.nvoMonsoon`, 300 quadros, eventos `nvoX*`).
- Abertura `X`: estocada que prende o rival (20 de dano).
- Quadro 16: finca a sombrinha aberta de lado no chão.
- Quadro 20: o corpo ferve inteiro. Do 46 em diante, a **nuvem dele, com as contas âmbar**, paira sobre a copa.
- Quadro 60: nuvens cinza-azuladas fecham o topo e o `Kairos.grade` esfria a cena; a copa anil é o único ponto de cor.
- Quadros 100 a 172: cinco cortinas de chuva diagonal, 16 + 18 + 20 + 22 + 24.
- Quadro 200: coluna d'água, 50. A nuvem sobe ao topo da coluna e afunda nela.
- Quadro 250: ele condensa dentro da coluna e a palma no peito solta o vapor: 100, `wb`, mais `floor(calor/4)` até 25. As pedras do quadro final viram gotas d'água.
- Total de 270 a 295. Depois: calor 50, Água, trilha e chuva zeradas. Sem relâmpago.

Arquivos: `src/fighters/{nevoa,draw-nevoa,draw-nevoa-rig,draw-nevoa-motion,draw-nevoa-extra}.js`, `src/moves/nevoa{,-special,-plus,-combos,-extra}.js`, `src/fx/nevoa{,-combo,-cine}.js`, `src/audio/sfx-nevoa.js`. Testes: `tests/nevoa.test.mjs`. Capturas: `tools/scenarios-nevoa.mjs` (`nevoa`, `nevoa2`, `nevoaVapor`, `nevoaX`, `nevoaFluido:<combo>`, `nevoaPerto`, `nevoaVitrine`).

## 63. Monge Feiticeiro da Névoa (`cerracao`, motor 4.5, aba MONGES — Ordem do Templo Nevado, casa `temple`)

Variante feiticeira do Monge da Névoa (`nevoa`), prefixo `crr`. O mesmo monge (`scale 1.0`, `lw 13`, `tw 16`, `hr 20`; cabelo prata de 7 mechas `PhysRope`, véu de gaze, túnica cruzada de ardósia, mangas presas por faixas anil, faixa anil, mala de 18 contas, pés enfaixados, selo 霧 nas costas), em outra disciplina: no lugar da sombrinha, o **turíbulo** de bronze numa corrente de 10 elos com física própria (arma `sigil` do rig: `pl` = corrente esticada, `pa` = ângulo; `pl` 0 = pendurado, só física), que solta fumaça (`aux`) e deixa um rastro dela; no lugar da chaleira, **três ofudas** presos na faixa; **marcas de selo nos antebraços** e no peito que acendem quando ele conjura (`glow`); a mala acende com a névoa do palco. `hp 880`, `maxJumps 2`, `airDashes 1`.

**Mecânica — Banco de Névoa** (`F.crrBanks`, até 3 bancos `{ x, w, d }`: centro, meia-largura 70–230, densidade 0–100; o quarto substitui o mais ralo; banco novo que encosta em outro se junta a ele).
- **Fazer névoa**: `SD` *Exalar a Cerração* (banco a 210 à frente, +65, meia-largura 120), `HD` *Incensar o Chão* (em volta dele, +55, 150), `JSD` *Cair em Névoa* (no pouso, +45, 110), `SB` fora da névoa (*Passo de Bruma*, 30, 80), os pesados do turíbulo que acertam (+10 no ponto do acerto, ou banco novo de 25 e 80), o pouso do `JHD` (25), o fim de cada combo fluido (+20 no rival, ou banco de 40) e o supremo (60 em volta do rival).
- **Desfazer**: −1 a cada 24 quadros (não com ele dentro). O rival dispersa: contato (acerto ou defesa) dentro do banco −10; projétil dele dentro −0,8 por quadro; golpe ativo dele cortando o banco −1,2 por quadro; correndo ou no dash dentro −0,3 por quadro. **Vento e fogo** (`wind`, `vendaval`, `storm`, `lava`, `pirra`, `infernal`, `pavio`, `huli`, `dormam`, `samael`, `nevoa`) ×2,5.
- **Perdido**: rival com os pés num banco de densidade ≥ 30 (abaixo de −170). Não se vira sozinho (`noTurnT`; continua perdido 12 quadros depois de sair) e **não defende o que vem pelas costas**: golpe ou criatura de névoa do monge vinda do lado de trás dele vira `unblock` (rótulo PELAS COSTAS). **Saídas**: o primeiro golpe pelas costas acorda o rival (90 quadros sem se perder); 60 quadros perdido acordam sozinho (120); segurar a direção do monge 24 quadros (livre) acha o rumo (90); a contagem recomeça quando ele some e reaparece no Desfazer. Decidido no gerente (`PROJ.crrMgr`, no `projStep`, depois dos dois lutadores), igual nos slots 0 e 1.
- **Passo Velado**: dentro do próprio banco (≥ 20), dash e recuo intangíveis do começo ao fim.
- **Desfazer na Cerração** (`SB`): dentro de um banco, some (intangível 1–13) e reaparece no quadro 14 nas costas do rival (se ele está num banco; 72 atrás dele) ou na ponta do banco mais longe; rasga o banco que deixou (−25); a névoa que o refaz acerta em volta (18); pode emendar leve, chute, pesado, `SN`, `SF` ou supremo do 14 ao 26.
- **HUD**: as três nuvens (densidade de cada banco) e o olho que a névoa fecha (rival Perdido). Rótulos: `CERRAÇÃO n` (densidade somada), `PERDIDO`, `PASSO VELADO`, `SEM NÉVOA`.
- O gerente é entidade sem corpo (sólido, x 1e6, y −9000, o rival como dono, o slot do monge em `P.crr`). Nos golpes, o rival é lido do fim do quadro anterior (`crrFoe`) e os combos seguram o rival por pedido cumprido no gerente: a luta é a mesma com ele no slot 0 ou no 1.

**Especiais** (os feitiços nascem da névoa, não da mão).
- `SN` *Mão da Cerração*: a mão de névoa sobe do ponto de névoa mais perto do rival (nas costas dele, se ele está num banco), aviso de 14 quadros: 40, lança. Sem névoa: do turíbulo, a 150, aviso de 10: 30.
- `SF` *Serpente de Névoa*: nasce no ponto de névoa mais perto do rival (a pelo menos 130 dele, do lado do monge), sobe 8 quadros e corre rente (600 u/s; 940 dentro da névoa dele): 36; nadou 40 na névoa: +14.
- `SD` *Exalar a Cerração*: o banco à frente e a onda baixa (14).
- `SU` *Voo da Garça*: sobe com a garça (intangível 1–6): 28 + 36; rival sobre um banco: outra garça sai dele (24).
- `SB` *Desfazer na Cerração* (acima).
- `HD` *Incensar o Chão*: o turíbulo roda acima da cabeça, banco em volta, estouro (30).
- `HB` *A Mão que Puxa*: rival num banco: a mão o agarra e puxa até 90 (36); fora: a corrente fisga e puxa até 100 (34).
- No ar: `JS` *Garça que Mergulha* (32) e `JSD` *Cair em Névoa* (intangível 4–36; no pouso, banco e o sopro, 22).

**Dez combos fluidos** (`fx/cerracao-combo.js`; o último acerto deixa névoa no rival).

| combo | nome | dano | coreografia |
|---|---|---|---|
| `LC` | *Mãos do Incenso* | 112 | três brasas do turíbulo e a mão gigante que sobe do chão e esbofeteia para cima (`big 2`) |
| `LCF` | *Serpente que Abraça* | 120 | a serpente se enrola no tronco do rival (quatro apertos) enquanto ele avança; o aperto final (`wb`) |
| `LCD` | *Raízes de Névoa* | 116 | duas brasas baixas; cinco mãozinhas sobem nos tornozelos, uma a cada dois quadros; a última puxa e senta (`kd`) |
| `LCU` | *Voo da Garça Branca* | 118 | a palma lança; a garça leva o rival mais alto; ele sobe atrás e o turíbulo crava (`gb`) |
| `LCB` | *Atrás da Cerração* | 118 | a brasa; some na fumaça e reaparece nas costas; brasa e o pêndulo do lado novo (`wb`) |
| `KC` | *Turíbulo em Roda* | 134 | chute baixo, o turíbulo passa na órbita, chute alto e o giratório com o turíbulo junto (`wb`) |
| `KCF` | *Cortejo de Garças* | 138 | o chute; três garças saem da fumaça e batem; a voadora levada pelas asas (`wb`) |
| `KCD` | *Maré de Cerração* | 140 | a rasteira; ondas de névoa rasteira, a última senta (`kd`) e assenta o banco |
| `KCU` | *Dragão de Incenso* | 140 | o chute lança; a serpente sobe em espiral e segura o rival a −170 (dois apertos); o chute em arco |
| `KCB` | *Mil Mãos* | 130 | coice de costas; as mãos seguram os braços; ele passa para o outro lado e o calcanhar sai da fumaça (`wb`) |

**Supremo — Cerração Total** (`CINE.crrShroud`, 300 quadros, eventos `crrX*`).
- Abertura `X`: o turíbulo em roda pega o rival (20).
- Quadro 20: a névoa inunda o palco em faixas (o mar de névoa e o selo enorme no chão); quadro 60: `Kairos.grade` frio.
- Quadros 70, 84 e 98: três mãos saem da névoa e erguem o rival (14 + 16 + 18).
- Quadros 124 e 150: duas serpentes se enrolam e apertam (24 + 28).
- Quadros 178 a 202: cinco garças mergulham através dele (5 × 10).
- Quadro 212: ele se desfaz; reaparece nas costas do rival; de 222 a 250 a névoa inteira vira a serpente de incenso, que dá uma volta no alto e desaba no quadro 250: 100, `wb`, mais `floor(densidade somada / 15)` até 20.
- Total 270 a 290. Depois: um banco de 60 em volta do rival.

Arquivos: `src/fighters/{cerracao,draw-cerracao,draw-cerracao-rig,draw-cerracao-motion,draw-cerracao-extra}.js`, `src/moves/cerracao{,-special,-plus,-combos,-extra}.js`, `src/fx/cerracao{,-combo,-cine,-extra}.js`, `src/audio/sfx-cerracao.js`. Testes: `tests/cerracao.test.mjs`. Capturas: `tools/scenarios-cerracao.mjs` (`crrVitrine`, `crrBase`, `crrEspeciais`, `crrNevoa`, `crrBichos`, `crrX`, `crrFluido:<combo>`, `crrParado`, `crrPerto`, `crrFilme:<andar|pulo|ko>`, `crrReacoes`).

## 64. Monge Feiticeiro da Gravidade (`monolito`, motor 4.5, aba MONGES — variante feiticeira do `monk`)

Motor 4.5 (`engine: 4.5`), prefixo `mlt`, arma do rig `sigil` (o ponto do feitiço: a pedra conjurada na palma, por
`pl`/`pa`). Nome curto MONÓLITO, glifo 磐. É o mesmo monge do Monge da Gravidade (corpo, rosto, coque com aro de ferro e
grampo, túnica cinza-chumbo cruzada, faixas e faixa de cintura amaranto, saia pesada com os sete pesos, aba da kasaya com o
selo 垂, pés enfaixados, a mesma paleta), em outra disciplina: o feiticeiro do peso. O que muda à primeira vista: o MALA
DE PEDRA (contas de basalto e três CONTAS-MESTRAS de arenito com o glifo 磐; a que virou laje falta no fio), o SINETE de
pedra na ponta solta, dois TALISMÃS de papel na faixa (重 e 軽), glifos nos antebraços e na testa que acendem quando ele
conjura, um ANEL DE SEIXOS em órbita em volta do peito e a PEDRA que flutua sobre a palma da frente na guarda (a outra mão
em mudra). Física: `PhysRope` do mala (12 nós), da ponta (4) e dos talismãs (4 cada), `OrbitSwarm` dos seixos, a mola da
pedra da palma; saia, aba, mangas e pontas da faixa em `look.cloth` (presos por comprimento: não esticam). Arquivos:
`src/fighters/monolito.js`, `draw-monolito.js`, `draw-monolito-rig.js`, `draw-monolito-motion.js`; `src/moves/monolito.js`,
`monolito-special.js`, `monolito-plus.js`, `monolito-combos.js` (cadastra em `CHAR_DEFS`); `src/fx/monolito.js`,
`monolito-combo.js`, `monolito-cine.js`, `monolito-extra.js` (desenho das lajes, do poço e dos feitiços);
`src/audio/sfx-monolito.js`; `tests/monolito.test.mjs`; `tools/scenarios-monolito.mjs`.

**Mecânica: PESO E LEVEZA.** Os feitiços têm polaridade no acerto (`mlt: -1` LEVE, `mlt: 1` PESADO) e marcam o rival
(`O.mltPeso` −1/0/1 por `O.mltPesoT`): 180 quadros no acerto, 90 no bloqueio; aparo, contragolpe, armadura e absorção não
marcam. Tudo o que age no corpo do rival e nas lajes roda em `projStep`, depois dos dois lutadores: o NÚCLEO
(`PROJ.mltNucleo`, um por monge) aplica a gravidade e o andar, conta os tempos e cumpre os pedidos de prender o rival
que os golpes deixam (`F.mltHold`), o que faz o mesmo quadro sair igual nos dois slots. Entidades paradas seguem a lição 2
("dono trocado"): o núcleo, a laje que paira e o poço antes da implosão são sólidos, ficam estacionados em ±1e6 com o
dono trocado para o rival (o dono real em `P.o.by`, a posição real em `P.o.rx/ry`) e trocam de tipo quando ficam ativos
(`mltLajeP` → `mltLaje`, `mltPocoP` → `mltPoco`): a IA rival não as confunde com ameaça. A IA do próprio monge lê um
retrato (`F.mltAiSlabs`, `F.mltAiWell`) feito no passo do núcleo.
- **LEVE:** gravidade × 0,7 (pulo alto e lento, malabarismo mais longo); nos golpes dele o empurrão vertical vale × 1,25 e
  o feitiço no chão ergue o rival (sobe ao apanhar); o poço o puxa × 1,5.
- **PESADO:** gravidade × 1,6 (pula a 62% da altura e cai como chumbo), o passo vale 0,8, o empurrão dos golpes dele vale
  0,75 (fica perto); o poço o puxa × 0,6.
- **QUEDA:** golpe PESADO num rival LEVE no ar (y < −30): +20 e +20% do dano, `big 2`, crava (`gb`, `kd`); o rival fica
  PESADO 120 quadros e não há outra Queda por 240.
- **LAJES** (`PROJ.mltLaje`, até 3, uma por conta-mestra; a quarta esfarela a mais velha): nascem a 170 à frente
  (especial) ou onde a conta atirada do ar bate; **sobem** em 16 quadros (um acerto, 22, LEVE, ergue), **pairam** a 215
  do chão por 300 quadros (derivam para o poço) e então caem sozinhas; **caem** com gravidade 5200 (um acerto, 44, PESADO,
  derruba; no ar, crava); ficam **no chão** 420 quadros e esfarelam (a conta volta ao mala). Feitiço LEVE ergue as do chão;
  feitiço PESADO derruba as que pairam. O buraco de onde saíram fica no chão até elas voltarem.
- **POÇO** (`PROJ.mltPoco`, um por vez, 210 quadros, a 230 à frente): puxa o rival num raio de 300 (1,5 u/quadro no chão,
  2,5 no ar), puxa as lajes que pairam, curva os projéteis do rival num raio de 240 e engole o que chega a 40 do centro;
  no fim implode (40, PESADO) em quem estiver a 80.
- **No palco:** LEVE é um anel claro que descola do chão sob os pés e poeira que sobe; PESADO são anéis amaranto que descem
  sobre os ombros, o chão rachado e o glifo 重 sobre a cabeça. **HUD:** as três contas-mestras (cheias no mala, vazias no
  palco) e uma balança de dois pratos (pena e pedra) que pende para o peso atual, com a barra do tempo e a recarga da Queda.
  `look.hudLabel`: PESO, LEVE, PESADO, QUEDA!, com "· LAJES n".

| comando | golpe | o que faz |
|---|---|---|
| especial | **Laje Arrancada** (LEVE) | a conta-mestra cai a 170 e arranca a laje, que sobe e paira; as do chão sobem junto |
| → + especial | **Poço** | abre o poço de gravidade a 230 |
| ↓ + especial | **Mão que Pesa** (PESADO) | aponta o rival: o anel marca o chão sob ele, um bloco de pedra com o 重 entra no alto da coluna e despenca 18 quadros depois (42, por cima), esmaga e esfarela; as lajes caem. Recarga 180 |
| ↑ + especial | **Pena que Sobe** (LEVE) | antiaéreo em coluna à frente, invulnerável no começo (48); as lajes do chão sobem |
| ← + especial | **Órbita do Mala** (LEVE) | as contas giram em volta dele 80 quadros: até três acertos de 18 e engolem projéteis. Recarga 240 |
| ↓ + pesado | **Chuva de Pedras** (PESADO) | três pedras caem a 100, 170 e 240, uma depois da outra (28 cada, por cima) |
| ← + pesado | **Prensa** (PESADO) | agarrão: duas lajes brotam dos lados do rival e se fecham (10 + 66); cada laje do palco voa junto (+12) e esfarela |
| no ar: especial | **Conta que Cai** (PESADO) | a conta-mestra desce em diagonal (30); onde bate no chão, a laje sobe |
| no ar: ↓ + especial | **Queda de Chumbo** (PESADO) | despenca reto (50, crava); o pouso racha o chão dos dois lados (30, baixo) e as lajes caem |
| supremo | **O Monólito** | `CINE.mltMonolito`, 300 quadros, 278 |

Golpes de corpo (sempre com o elemento junto): `L1` Palma de Seixo, `L2` Pedra que Volta, `H` Duas Mós, `HF` Laje em Pé
(parede que anda, `wb`), `HU` Palmas que Erguem (LEVE, lança), `K` Canela de Pedra, `KD` Rasteira de Cascalho, `LF` Passo
que Afunda, `LU` Palma sem Peso (LEVE), `LD` Seixo no Tornozelo, `LB` Puxão do Vazio (puxa para 70), `KF` Sola de Lápide,
`KU` Joelho que Flutua (LEVE), `KB` Coice de Rocha. No ar: `JL` Palma no Ar, `JK` Joelho de Seixo, `JH` Mó que Cai
(PESADO), `JLD` Palma que Afunda, `JHD` Pedra de Moinho (PESADO), `JKD` Pisada de Seixo. Etapas 2: `LF2` Segundo Passo,
`LD2` Outro Seixo, `LU2` Sobe Junto (LEVE), `LB2` Puxão que Gira, `K2` Canela Outra Vez, `KF2` Duas Lápides, `KD2`
Cascalho que Prende, `KU2` Joelho no Alto, `KB2` Volta de Rocha (puxa para 80). 49 golpes.

Combos fluidos. Todos `multi`, cancelam no supremo e terminam com `big 2`.
- **Leve:**
  - `LC` **Rosário de Pedra** (quatro palmas; cada uma tira uma conta do mala que gira em volta do rival; na última as
    contas se juntam e batem no peito; 122).
  - `LCF` **Avalanche que Anda** (palmas avançando com seixos rolando à frente; a última ergue uma laje em pé e o rival
    vai com ela até a parede; 120).
  - `LCD` **Afundar o Chão** (três palmas de cima para baixo deixam o rival PESADO e ele afunda até os joelhos numa
    cratera; a última o arranca do buraco e ele quica; 120).
  - `LCU` **Pena e Chumbo** (ergue o rival LEVE, sobe flutuando ao lado dele e vira o peso: o combo fecha na QUEDA; 122).
  - `LCB` **O Baixo de Lado** (as setas de prumo viram de lado: o rival cai por cima do monge num arco e a palma o manda
    embora do outro lado; 122).
- **Chute:**
  - `KC` **Cinco Pedras** (cinco solas, cada uma com uma pedra; a última vira laje e voa; 136).
  - `KCF` **Surfar a Laje** (monta numa laje que desliza rente ao chão e chuta montado nela até a parede; 134).
  - `KCD` **Rachar a Base** (rasteiras que racham o chão até o rival; ele fica PESADO, preso no chão, e o machado o
    crava; 140).
  - `KCU` **Escada de Lajes** (lajes pequenas aparecem como degraus; ele sobe três e desce num machado; 138).
  - `KCB` **Pêndulo** (o rival pende de um fio de gravidade preso à palma erguida, gira por cima do monge num arco, volta,
    e o coice chuta uma laje contra ele e o solta do outro lado; quatro acertos contra qualquer rival, no meio e na
    parede; 130).

**O Monólito** (`CINE.mltMonolito`, 300 quadros; o rival LEVE na abertura, PESADO na virada, nada no fim):
- **1 (`mltXFloat`):** as palmas batem e o rival perde o peso (abertura de 10).
- **24 (`mltXRing`):** as contas do mala giram em volta dele.
- **44 (`mltXSlabs`):** três lajes o prensam, de trás, da frente e de cima (26 em 52, 28 em 70, 30 em 88).
- **96 (`mltXRip`):** as mãos entram no chão e ele arranca o monólito, uma estela com o 磐 lavrado, que sobe da terra em pé
  atrás dele.
- **130 (`mltXRaise`):** o monólito voa por cima girando até ficar deitado e paira, deitado, sobre o rival.
- **176 (`mltXInvert`):** a mão vira: o rival despenca (34 em 186).
- **206 (`mltXCrash`):** o monólito cai deitado em cima (150, `gb`).
- **236 (`mltXSettle`):** o monólito afunda de volta no chão e as contas voltam ao fio.
- **Total:** 278. **Câmera:** centrada entre os dois o tempo todo; de perto na prensa, aberta (0,54 a 0,6) com o monólito
  inteiro no quadro, de volta no impacto.

**Movimento (perfil 4.5).** `weight 1.5`, `lead 'hip'`, `antic 0.7`, `over 0.22`, `snap 1.2`, `follow 0.4`, `squash 0.42`;
perfil por golpe nos golpes de base, especiais e combos (nos feitiços quem puxa é a mão). Ganchos: **a prumo** (fora do
golpe, o tronco volta 60% para a vertical); **levitar** (nos feitiços de chão o corpo inteiro sobe até 9 u e pousa na
recuperação); **balanço curto** apanhando (até 8°, o joão-bobo do irmão, menor). Ar: `mltRise`, `mltApex`, `mltFall`.
Freada: `mltBrake`. Alerta: `mltAlert`. Gestos: `fid.mltToss` (joga a pedra da palma e ela desce devagar), `fid.mltBead`
(passa uma conta-mestra entre os dedos) e `fid.mltMudra` (troca o mudra; os seixos correm). Vitória: senta em lótus no ar.

Ganchos usados: `onTick`, `modHit`, `onContact`, `look.attach`, `look.cloth`, `look.idleFn`, `look.hudLabel`,
`look.hudDraw`, `aiHook`, `CINE`, e os `PROJ` com `init`/`step`/`active`/`box`/`solid`/`onContact`/`hitOverride` (sem
função guardada no estado: o replay clona `M.projectiles`).

A IA arma o palco de longe (Laje Arrancada sem laje e depois de derrubar o rival, Poço no meio da distância); com laje
pairando sobre o rival, derruba (Mão que Pesa ou Chuva de Pedras); rival LEVE no ar: busca a Queda; antiaéreo com a Pena
que Sobe; rival LEVE no chão e perto: Palmas que Erguem; rival na guarda: Prensa; barra cheia e perto: supremo. Plano
`zoner`, alcance 130, distância 230.

## 65. Geleira, o Monge Feiticeiro do Gelo (`geleira`, motor 4.5, aba MONGES — variante feiticeira do `ice`)

Variante feiticeira do Monge do Gelo (pedido de 5/12/2026: "uma variante para cada [monge], que use realmente o elemento
como monge feiticeiro"). Prefixo `glr`. É o mesmo velho do pátio do Templo Nevado — o mais baixo da Ordem, corcunda,
gorro alto de pele de iaque com orelheiras, cordões, borlas e quatro pingentes, túnica cruzada marrom-iaque, faixa
branco-gelo de borda cobalto, manto curto com borda de pele, mala, pernas enfaixadas, sandálias de palha, selo 冰 nas
costas, o hálito de vapor (corpo copiado e adaptado de `draw-ice*.js`) — que largou a pá e pegou o **Espelho de Geada**:
disco de gelo polido em 3/4 num aro de bronze com seis cravos de geada e uma runa hexagonal que acende ao conjurar, cabo
de bambu enrolado em cordão cobalto, borla física no pomo (arma do rig `spear`, `spearLen 52`). Peças de feiticeiro:
dois talismãs de papel atrás do gorro (cordas físicas, com 冰 e 鏡 a tinta e o carimbo vermelho), runas de geada nos
antebraços, o mudra da mão de trás (canal `aux`), seis cristais em órbita (`OrbitSwarm`) e o círculo de geada no chão
enquanto ele conjura. Arquivos: `src/fighters/{geleira,draw-geleira,draw-geleira-rig,draw-geleira-motion,draw-geleira-extra}.js`,
`src/moves/geleira{,-special,-plus,-combos}.js`, `src/fx/geleira{,-combo,-cine}.js`, `src/audio/sfx-geleira.js`.
Testes: `tests/geleira.test.mjs`. Capturas: `node tools/shot.mjs gel / gel2 / gelEspelhos / gelX / gelHud / gelPerto /
gelParado / gelReacao / gelLutas / gelFluido:<combo>:<passo> / gelFilme:<golpe>:<passo>`.

**Mecânica: Espelhos de Geada** (estado da simulação, determinístico, igual nos dois slots).
- **Espelhos** (`F.glrEsp`, até 3): lâminas de gelo espelhado de pé no chão (160 de altura), com ângulo (reto, alto,
  baixo), face e rachas. Derretem com 480 quadros; o 4º estoura o mais velho; um novo a menos de 60 de outro o
  substitui. **↓ + especial** ergue **atrás do rival** (110 além dele, entre 200 e 760 do monge); a direção segurada no
  quadro 9 escolhe o ângulo: ↑ **alto**, → **baixo**, o resto **reto**. Segurando **←** no quadro 9 sai o **Espelho
  Diante** (a **lente**, um aro oco de cobalto num pé de gelo; o espelho é a lâmina branca facetada): 140 à frente do monge, entre os dois (com uma lente de pé e o rival a mais de 150 além dela, a
  nova nasce 110 adiante, em fila). O raio do monge que vem do lado dele atravessa a lente e esfria +1 (uma vez por
  lente); pela face, ela reflete como um espelho reto. **← + especial** ergue a 95 **atrás do monge**.
- **Raios de frio** (`PROJ.glrRaio`, até 2 no ar, vida 140): refletem nos espelhos do dono, dos dois lados. Reto inverte
  o x; alto devolve a 45° para cima; baixo, a 45° para o chão, e onde o raio bate nasce uma **Lança do Chão** (lança).
  Cada reflexão dá **+1 Frio** (até 3) e +140 de velocidade. No máximo **4 reflexões** por raio: na 5ª ele se gasta no
  espelho (dois espelhos de frente não o prendem). Só o raio do próprio monge reflete e vira lança no chão; o raio que o
  rival rebateu passa reto.
- **Frio no acerto**: dano 30/38/46/54; Frio 1 → **Lento** (pernas a 75% por 60 quadros, `moveK`); Frio 2 → Lento (60%
  por 90); Frio 3 → **Cristal**: o rival fica preso num prisma de geada no lugar (estado `frozen`, 70 quadros; o golpe
  que quebra leva o ×1,3 do motor; o limite de malabarismo fica como estava). A geada **acumula**: o Frio que ficou nas
  pernas dura 240 quadros (ou o Lento, se for mais longo) e soma no próximo acerto (1 + 1 + 1 = 3). Depois do cristal, **degelo** de 300 quadros sem cristalizar. Na guarda: desgaste
  12/22/32/42 e lasca 3/4/5/6. As Lanças do Chão (→ especial) e a Chuva de Estalactites deixam Frio 1.
- **Os espelhos seguram os projéteis do rival** (o projétil some, o espelho racha) e **racham com os golpes do rival**
  (uma racha por golpe que encosta; o grande, duas). Três rachas estilhaçam. Corpos e golpes do monge passam por eles.
- **Gerente sem corpo** (`PROJ.glrGerente`): sólido, em x = 1e6, dono = o rival (o molde é o relógio do Mestre das
  Horas); anda em `projStep`, depois dos dois passos, e é quem aplica o espelho que segura e racha, o degelo e os
  pedidos dos combos de onde o rival fica (`glrPede`). Teste com oráculo: a IA rival decide igual sem vê-lo.
- **HUD**: três lâminas (os espelhos no palco, com rachas e ângulo) e, com um raio no ar, o floco com o Frio dele;
  rótulos ESPELHOS n, GEADA, CRISTAL e DEGELO.

| comando | golpe | o que faz |
|---|---|---|
| especial | **Raio de Frio** | o raio sai reto do disco; reflete nos espelhos e esfria a cada reflexão |
| → + especial | **Lanças do Chão** | a geada corre no chão e três lanças nascem em fila (110, 190, 270); cada uma lança (Frio 1) |
| ↓ + especial | **Espelho de Geada** | ergue um espelho atrás do rival; ↑ alto, → baixo; ← a lente diante de si (o raio atravessa e esfria) |
| ↑ + especial | **Flor de Gelo** | anti-aéreo, invulnerável de 1 a 6: pétalas de gelo nascem em volta dele; 28 + 40, lança |
| ← + especial | **Espelho às Costas** | ergue um espelho atrás de si e dispara o raio nele: volta com Frio 1, atravessando o monge |
| ↓ + pesado | **Chuva de Estalactites** | três estalactites caem sobre o rival (altas, Frio 1) |
| ← + pesado | **Abraço da Nevasca** | agarrão: o redemoinho joga o rival para o outro lado, com as pernas pesadas (60) |
| no ar: especial | **Raio Cadente** | o raio a 45° para baixo; reflete nos espelhos; no chão vira lança |
| no ar: ↓ + especial | **Iceberg** | desce montado numa laje de gelo (quica); o pouso solta um anel de espinhos |
| supremo | **Flor dos Mil Espelhos** | `CINE.glrFlor` |

Golpes de corpo (sempre com a geada junto): `L1` Toque de Geada, `L2` Lasca do Espelho, `H` Lâmina de Geada (meia-lua
de gelo), `HF` Lança de Gelo (parede), `HU` Pingente Invertido (lança), `K` Sandália de Geada, `KD` Rasteira de Geada,
`LF` Passo de Geada, `LU` Agulha de Gelo, `LD` Geada Rasteira (baixo), `LB` Couraça de Geada (armadura de 2 a 9), `KF`
Joelho de Granizo, `KU` Chute do Pingente, `KB` Coice de Geada. No ar: `JL` Gota Fria, `JK` Sandália no Ar, `JH`
Estilhaço do Céu, `JLD` Palma Descendente, `JHD` Martelo de Gelo, `JKD` Pisão de Granizo. Etapas 2: `LF2` Segundo Passo
de Geada, `LD2` Geada no Tornozelo, `LU2` Segunda Agulha, `LB2` Couraça que Gira, `K2` Sandália Dupla, `KF2` Granizo
Duplo, `KD2` Rasteira Dupla, `KU2` Pingente Duplo, `KB2` Coice Girado de Geada. 49 golpes.

**Dez combos fluidos** (cada um é um feitiço que age no palco):

| combo | nome | dano | o que acontece |
|---|---|---|---|
| `LC` | Três Reflexos | 116 | o espelho vira três vezes (três clarões) e um feixe curto à queima-roupa (golpe de corpo) |
| `LCF` | Caminho de Gelo | 132 | congela o chão e desliza levando o rival; três toques e a lança na parede |
| `LCD` | Lanças em Fila | 118 | três lanças nascem sob o rival, cada uma mais alta; um bloco de gelo cai e o quica |
| `LCU` | Céu de Estalactites | 116 | um pilar o lança, a geada o segura no alto, três estalactites e a grande o crava no chão |
| `LCB` | Passo pelo Espelho | 122 | um espelho de passagem (só efeito), some nele e sai do outro lado; os cacos o mandam embora |
| `KC` | Nevasca de Chutes | 140 | cinco chutes dentro do redemoinho de neve e o giro final |
| `KCF` | Avalanche | 140 | surfa numa onda de gelo: três joelhadas e o salto com a onda quebrando |
| `KCD` | Raízes de Gelo | 130 | raízes de gelo prendem as pernas; o calcanhar de cima as estilhaça |
| `KCU` | Pilar de Gelo | 130 | um pilar cresce sob o monge e o leva ao alto; dois chutes e o pisão |
| `KCB` | Espelho Partido | 138 | cacos de espelho orbitam o rival enquanto ele dá a volta; o coice girado os estoura |

**Supremo: Flor dos Mil Espelhos** (`CINE.glrFlor`, 300 quadros, 280 de dano). O raio do disco pega (10); o tempo para
e a cor vira azul de geada. Seis espelhos sobem em anel em volta do rival, suspenso no meio. Um raio só ricocheteia entre
eles num hexagrama: seis passes pelo rival, cada um mais frio, de ciano a branco (16+18+20+22+24+26). As lâminas fecham
como pétalas numa flor de gelo (30). Silêncio, câmera no velho: ele bafeja no espelho de mão, limpa na manga, olha o
reflexo, vira o disco e o feixe de luz toca a flor, que estilhaça num floco de espelhos (114, quadro 270). Abertura 10 +
126 dos passes + 30 da flor + 114 = 280. O rival sai em degelo.

**Vida e IA:** `hp 900`, `walkF 252`, `run 620`, `dashV 940`. A IA (`glrAiHook` e `glrAiEspelhos` em
`moves/geleira-special.js`, plano `poke`) ergue primeiro a lente entre os dois, uma segunda lente se o rival segue longe,
com lente de pé o espelho atrás do rival (alto em 30%) e com ele o Espelho às Costas; só dispara o raio com lente ou
espelho de pé e dispara de novo quando a geada já está nas pernas dele, Lanças do Chão a
média distância, estalactites de longe, Flor de Gelo de anti-aéreo, o abraço na guarda parada e o supremo só em quem
está cristalizado ou preso; cristalizado, ela corre e emenda. O `HU` não entra nas rotas da IA (na rota de superpulo ele
derrubava o nível 8 de 52% para 17%). Equilíbrio (N = 6 contra o elenco todo, sementes 1301 e
4242): nível 4, 49,7% e 52,6%; nível 8, 49,8% e 49,7%. Mecânica em 99% das partidas, raio esfriado acertando em 48–54%,
cristal em 22–26%.

## 66. Vendaval, o Monge Feiticeiro do Vento (`vendaval`, motor 4.5, aba MONGES — variante feiticeira do Monge do Vento)

Prefixo `vdv`. O mesmo monge do `wind` (corpo, rosto, túnica em breu quente, faixa açafrão, mala, pés enfaixados, selo 風
nas costas), que largou o tessen e o mastro e aprendeu a desenhar o vento. Arma: o **bastão bo de bambu** (`weapon: 'bo'`,
190 u, flexão do motor; gomos, nós saltados, seis furos de flauta perto do bocal, a ponta cortada em bisel, a pegada
enrolada em cordão açafrão e dois talismãs num cordão com física). Três **talismãs** orbitam o peito (um por corrente por
riscar); as espirais pintadas nos antebraços e o 風 da testa acendem ao conjurar. Glifo 嵐. Arquivos:
`src/fighters/{vendaval,draw-vendaval,draw-vendaval-rig,draw-vendaval-motion,draw-vendaval-extra}.js`,
`src/moves/vendaval{,-special,-plus,-combos,-extra}.js`, `src/fx/vendaval{,-combo,-cine,-extra}.js`,
`src/audio/sfx-vendaval.js`. Testes: `tests/vendaval.test.mjs`. Ficha: `docs/magos/ficha-vendaval.md`.

**Mecânica: Correntes.**
- **Riscar.** Quatro verbos riscam correntes de ar que ficam no palco por **360 quadros** (as últimas 30 esmaecendo):
  → especial **Faixa** (400 u para a frente, centrada a 100 do chão, 120 de altura), ← especial **Faixa de volta** (de 40 a
  440 à frente, correndo para ele), ↓ especial **Coluna** que sobe (128 de largura, a 150 u, do chão a 600) e ↑ especial
  **Descida** (128 de largura, a 120 u). No máximo **três**: a quarta apaga a mais velha. O combo Corrente que Leva também
  risca uma faixa.
- **Tudo que entra vai junto** (o corpo conta pelo centro, a 90 u do chão). Faixa: o rival é levado a 180 u/s; o monge,
  andando ou golpeando a favor, **surfa** (+300 u/s), parado ou contra não é levado. Coluna: quem está no ar sobe (−3300 u/s²,
  o monge −3900; até −620/−760 u/s; no máximo 50 quadros por voo). Descida: no ar, +2800 u/s² e vx × 0,9 por quadro; no chão,
  anda e corre a 70%.
- **Tiros.** O tiro livre (sem passo próprio) muda de velocidade: acelera na faixa (+36 u/s por quadro, até 1000) e, se
  virar dentro dela, **passa a ser do monge** (DEVOLVEU); sobe na coluna; desce na descida e, se for do rival, morre no
  chão. O tiro com passo próprio (o de quase todo o elenco) só é deslocado 6 u por quadro no sentido da corrente. O que
  não é tiro a corrente não toca: parado, sólido, preso, inativo (`active()` falso), permanente (vida acima de 600),
  sem dano ou marcador (`noReflect` com `noClash`).
- **Redemoinho.** Uma corrente de cada tipo viva, com os três centros dentro de **520 u**: as três se fecham num
  redemoinho (raio 170, 150 quadros). O rival que estiver nele ou entrar fica **PRESO NO OLHO**, girando a 60 u do chão, por
  até 40 quadros ou 4 acertos (um acerto que quica solta, fora dos 10 primeiros quadros). Fora dele, até 480 u, o rival é
  puxado 4 u por quadro; os tiros do rival que entram são engolidos (os que um choque comum de tiros apagaria, sem
  `noClash`). Uma prisão por redemoinho; o monge apanhando quebra o
  feitiço.
- **Fôlego quebrado.** Golpe grande ou especial que acerta o monge apaga a corrente mais nova; o supremo do rival apaga
  todas.
- **Motor.** Cada corrente é uma entidade sem corpo em `M.projectiles` (`solid`, `aiIgnore`, em x = 1e6, dono = rival,
  slot do monge em `P.vdv`) que age no `projStep`, depois dos dois lutadores. HUD: três casas (talismã aceso ou o sinal da
  corrente e o tempo dela); rótulo CORRENTES n/3 · tipos, REDEMOINHO, PRESO NO OLHO.

**Especiais.**
| comando | nome | o que faz |
|---|---|---|
| especial | Meia-Lua de Vento | lâmina de ar em meia-lua, 640 u/s (44); acelera na faixa, sobe na coluna |
| → especial | Faixa de Través | varre o bambu rente (46) e risca a FAIXA |
| ↓ especial | Coluna que Sobe | gira o bambu de pé (40, lança) e ergue a COLUNA a 150 |
| ↑ especial | Rajada que Desce | anti-aéreo, invulnerável nos quadros 1 a 4 (40, crava com quique) e puxa a DESCIDA a 120 |
| ← especial | Vácuo | puxa o bambu pelas mãos (24, puxa) e risca a FAIXA de volta |
| ↓ pesado | Tornado que Anda | tornado pequeno que anda a 220 u/s, três toques de 18 que erguem; a faixa o leva |
| ← pesado | Assobio de Bambu | o bambu gira atrás, o oco assobia e o vácuo puxa (40) |
| no ar, especial | Bala de Ar | sopra pelo bambu: bala de ar em diagonal para baixo (36) |
| no ar ↓ especial | Pouso de Redemoinho | desce girando o bambu (40) e no chão a rajada sai para os dois lados (24) |

Base: Ponta do Bambu (L1, 30), Gomo de Revés (L2, 32), **Sopro de Flauta** (H, 64: o bocal na boca e o cone de ar até 260),
Lança de Ar (HF, 68: a lança de ar até 280), Bambu que Gira (HU, 56, lança), Chute de Rajada (K, 48), Rasteira de Folhas
(KD, 48, derruba), Passo na Corrente (LF), Fio que Sobe (LU), Bambu Rente (LD), Gomo que Puxa (LB), Chute que Voa (KF),
**Salto com Vara** (KU: dentro da coluna dele sobe o dobro), Coice de Remoinho (KB), Ponta no Ar, Chute do Alto Vento,
Bambu que Cai, Ponta que Desce, Bambu Martelo, Pisão de Rajada.

**Combos fluidos** (dano somado sem o escalonamento).
| combo | nome | dano / acertos | o que acontece |
|---|---|---|---|
| LC | Três Sopros | 118 / 3 | dois toques da ponta e o sopro de flauta encostado (quica na parede) |
| LCF | Corrente que Leva | 132 / 4 | risca uma faixa de verdade e surfa nela com o rival na frente; a meia-lua arremessa |
| LCD | Raiz do Vento | 116 / 3 | dois rasantes de folhas de joelho e a rajada que brota do chão (derruba) |
| LCU | Coluna de Bolso | 120 / 4 | uma coluna pequena ergue os dois, dois giros e a descida que crava |
| LCB | Vácuo do Gomo | 118 / 3 | três revezes recuando; a sucção traz o rival até 70 |
| KC | Ciclone de Pés | 138 / 5 | quatro chutes desenham um anel de ar que cresce e estoura |
| KCF | Bala de Flauta | 138 / 4 | três chutes e o tiro da flauta encostado (quica na parede) |
| KCD | Folhas que Varrem | 134 / 3 | o rival deitado num colchão de folhas; o bambu crava de cima |
| KCU | Vara Alta | 138 / 4 | salta com vara levando o rival, dois chutes e o bambu de cima |
| KCB | Redemoinho Curto | 134 / 3 | dois giros de costas fazem um redemoinho de bolso que o prende girando; o coice devolve |

Todos têm `cancel: ['X']`; o último acerto é `big: 2`.

**Supremo: Olho do Vendaval** (`CINE.vdvOlho`, 300 quadros). Ele crava o bambu e toca a frase da flauta; o céu vira um
bambuzal no vendaval (verde e dourado, três planos de colmos vergando); as correntes do palco correm para ele e se torcem
num tornado gigante de anéis de ar; o rival sobe ao olho; cinco rajadas de folhas cortam; ele salta com vara pela parede
do tornado e cai do olho com o bambu. Dano: toque 8 + 5 × 22 + queda 150 = **268**, mais **12 por corrente viva** na
ativação (até +36, entra antes da queda e não nocauteia). Depois: palco limpo e os três talismãs de volta.

**Equilíbrio.** IA contra o elenco fora da obra, N = 6 por lado, estilos alternados (`out/magos/vendaval/eq.mjs`): ver o
relatório do construtor (`out/magos/vendaval/eq-n*.txt`).


## 67. Sanctum, o Mago Supremo dos Portais (`sanctum`, motor 4.5, aba MERGIES)

Arquivos: definição, poses e pano em `fighters/sanctum.js`; desenho do corpo em `fighters/draw-sanctum.js` (túnica, Manto
Vivo, Olho, grimório, HUD), aparelho físico em `fighters/draw-sanctum-rig.js` (pano, livro em mola, runas em órbita) e
perfil de movimento em `fighters/draw-sanctum-motion.js`; golpes em `moves/sanctum.js` (mecânica e base),
`sanctum-special.js` (especiais, aéreos, os dois supremos, `CINE.sncRealUlt`, IA), `sanctum-plus.js` (direções e `LC`) e
`sanctum-combos.js`; efeitos em `fx/sanctum.js` (impactos, projéteis, eventos), `fx/sanctum-combo.js` (as dez peças dos
combos fluidos), `fx/sanctum-cine.js` (Ruptura do Darkhold) e `fx/sanctum-extra.js` (a biblioteca de luz e geometria);
sons em `audio/sfx-sanctum.js`.

**Mecânica** (simulação, determinística): Portais Místicos em par (`F.sncPortals`, até 2, 600 quadros; golpes e
centelhas que entram num saem pelo outro, gancho `hitPortal`), Manto Vivo (`SB` rebate projéteis na janela 5–19 e ergue
uma guarda que absorve, `absorbHit`), O Darkhold (`X`, 780 quadros: +18% em feitiços, recargas 1,5×, barra extra) e a
Ruptura do Darkhold (`XF`, com a barra em 65% durante o Darkhold; cinemática em três atos, 330 de dano).

**Linguagem visual (refeita em 5/12/2026, só aparência)** — peças em `fx/sanctum-extra.js`:
- *Luz em camadas* (`sncLightStroke`): tinta fina por baixo (leitura no cenário claro), halo aditivo largo, corpo na cor e
  fio quase branco. `sncLight` é um disco de luz guardado em cache (um sprite por cor) usado para brilho, poça de luz no
  chão e, em modo normal com cor escura, fumaça. Nenhum gradiente novo por quadro.
- *Geometria que se desenha* (`sncMandalaArt(ctx, x, y, R, rot, darkK, alpha, prog)`): anel duplo traçado a partir do
  topo, marcas externas que surgem em sequência e giram ao contrário, dois quadrados entrelaçados em sentidos opostos,
  anel de contas interno mais rápido (paralaxe), oito runas com uma acesa por vez e o núcleo. `prog` 0→1 desenha a peça
  traço a traço (a mandala da palma se traça quando o sigilo acende; as dos combos se traçam no quadro de cada golpe).
- *Ouro × Darkhold*: o ouro é traço limpo e preciso; no Darkhold (`darkK`) o raio treme, o anel quebra, há fumaça densa
  por baixo, o halo vira sombra (não neon) e o núcleo vira a fenda do olho. Paleta da magia em `sncMagic(k)` (21 degraus
  guardados); as cores do corpo continuam em `SNC_PAL_*`.
- *Portais* (`sncPortalArt`, também pelo nome antigo `sncDrawPortalRing`): vazio escuro com profundidade (sprite), dois
  anéis de túnel em paralaxe, faixa de 34 riscos de faísca girando em três temperaturas e 13 faíscas que se soltam pela
  tangente e caem esfriando; poça de luz no chão. Abrem traçando o aro (`open`), fecham num ponto e balançam o pós do
  Kairos (`wave` pequeno) ao abrir, fechar e atravessar.
- *Faíscas* (`FXD.sncSparks`, `sncSparkSeg`): forma fechada com arrasto e gravidade (sementes fixas), estiradas pela
  velocidade e desenhadas em lote por temperatura (quente → cor → brasa), no máximo 26 por peça.
- *Impacto* (`FXD.sncImpact`): clarão de três quadros, estrela de quatro pontas no eixo do golpe, onda fina, um selo que
  se traça e se parte em arcos; no Darkhold, fumaça; no Manto, a fita carmesim. Golpes `big` ≥ 1 acendem
  `Kairos.light`; o quadro de impacto e a onda dos fins de combo vêm do próprio Kairos (`onHit`), sem repetir.
- *Manto*: o rebate do `SB` é do motor (evento `reflect`); `FXD.sncCloakGuard` (peça sem desenho, com `step`) vê o evento
  e põe o pano carmesim (`FXD.sncWard`) virado para quem atacou. A barra do Manto acende quando ele estala ou se abre.
- *Alcance honesto*: nenhum efeito de golpe passa da caixa de acerto (lança do portal até +58 com caixa de 96; colunas do
  Selo do Abismo até 80 de altura com caixa de 94; pilar do `LCD` até 210 com caixa de 210).

Capturas: `sncVitrine`, `sncPerto`, `sncPerto2`, `sncFilme:<golpe>:<quadros a-b-c>:<dist>:<zoom>:<darkhold>`,
`sncPortais[:1]`, `sncManto`, `sncFluido:<combo>:<quadros>:<darkhold>`, `sncX`, `sncXF`, `sncSelecao`, `sncLuta`
(`tools/scenarios-sanctum.mjs`). Prova de simulação igual: `out/refeitos/sanctum/hash-sim.mjs`; custo de desenho antes ×
depois: `out/refeitos/sanctum/perf-snc.mjs`.

## 68. Yǒng, o Soldado de Terracota (`yong`, motor 5.0 MoveGo, aba LENDAS, casa `necropole`)

Primeiro lutador do motor 5.0. Ficha: `docs/terracota/ficha-yong.md` (com a tabela dos 49 golpes na §9). Prefixo `yng`.
Um soldado do exército de barro do primeiro imperador: infantaria pesada de lamelas, saia de placas, coque com fita
vermelha, juntas de bronze enroladas em cordão de seda, e por dentro, oco, a brasa do forno.

**Mecânica: PEÇAS.** Os dois braços e a cabeça são **corpos físicos do MoveGo dentro da simulação** (7 corpos e 4 juntas
num `MoveGoWorld` por lutador, todo o estado no `Float64Array` `F.yngW`; o replay o copia com `structuredClone`, e a cada
quadro `MoveGoWorld.adopt` volta a operar sobre ele). Cada peça: presa, voando, no chão, voltando pelo Chamado (acerta) ou
voltando mansa (sem dano).
- **Lançar:** `SN` Punho do Exército (o braço da frente reto, 14 u/q; sem ele o de trás, sem os dois a cabeça), `SU`
  Morteiro (o braço de trás num arco que mira o rival), `SD` Cabeça Rolante (rola de verdade; acima de 9 u/q derruba),
  `JS` Braço de Funda e `JSD` Cabeça que Despenca no ar. A peça acerta acima de 6 u/q, o dano escala com a velocidade, e
  ela quica no rival com a troca de impulso.
- **No chão:** inerte. Qualquer golpe ativo do rival que a toque a chuta longe; a bota do próprio Yǒng a chuta de volta
  para a luta (vira projétil). Passando por cima sem golpear, ele a pega e encaixa; esquecida 600 quadros, volta sozinha
  devagar e sem dano.
- **`SB` Chamado do Barro** (a assinatura, recarga 90): todas as peças soltas voltam em linha reta pelo cordão (20 u/q) e
  acertam o que estiver no caminho (60 por peça) puxando o rival para perto. **Pelas costas não se defende.** Jogar a
  peça por trás do rival e chamar é o coração do kit.
- **Sem a peça (toco):** os golpes daquele braço saem nas versões escondidas `~F`, `~B`, `~FB` geradas das de base (mão
  a 60% do ombro, dano ×0,7, partida 2 quadros mais curta). Sem a cabeça, o golpe que só pegaria a cabeça passa por
  cima do pescoço. Cada peça fora: −8% de peso, +6% no andar.
- **Rachaduras:** o golpe recebido racha a peça presa mais perto (+1 com 60 de dano ou a cada 90 acumulados, até 3); com
  3, o próximo golpe de 50 ou mais, ou a queda, **arranca a peça**. `HD` **Moldar** (segurando): −1 rachadura em todas a
  cada 40 quadros. O HUD mostra as três plaquinhas (estado e rachaduras) e o fio da recarga do Chamado.
- **Na vista 5.0:** a peça solta na simulação é desenhada de onde a física a deixou, com o cordão vermelho do encaixe até
  ela; o corpo do MoveGo a mantém presa por baixo e, no encaixe, a solta exatamente onde o desenho estava e a traz em
  rampa (`body.detach` + `body.rejoin`). Derrubado, o corpo se desmonta de verdade (braços e cabeça quicam e rolam) e
  remonta ao levantar; no nocaute final as peças ficam espalhadas e a brasa apaga.

**Especiais:** `SF` Falange (ombrada atrás das placas, armadura de um golpe), `HB` Muralha de Placas (a saia sobe como
escudo e devolve projétil; a borda bate e puxa).

**Combos fluidos (dez, quatro com as peças):** `LC` Três Fileiras · `LCF` **Vanguarda** (o braço vai por cima do rival,
dois socos de toco, o Chamado o traz pelas costas do rival, ombrada que arremessa) · `LCD` Cova Rasa · `LCU` **Morteiro no
Toco** (o braço de trás sobe reto e cai em cima do rival seguro no ar pelo toco) · `LCB` **Cordão de Seda** (o braço cai
atrás do rival e o cordão puxa o Yǒng por cima dele) · `KC` Tambores de Guerra · `KCF` Carga do Carro · `KCD` Rasteira
do Fosso · `KCU` Escada de Cerco · `KCB` **Cabeça e Salto** (a cabeça rola no pé do rival, ele salta por cima, o coice
do outro lado; a cabeça volta). Os dez são iguais bit a bit no slot 0 e no slot 1.

**Supremo — O Exército Enterrado** (`CINE.yngExercito`, 296 de dano): o pé abre a cova; arqueiros de besta ajoelhados
(três saraivadas), a falange com a alabarda *ge* (duas estocadas), um carro de dois cavalos de barro, cinco passadas das
três peças através do rival e a cabeçada. O exército desmorona em pó.

**IA (`AI_PLUS.yong`, plano `zoner`):** lança o punho a meia distância, chama de volta quando o rival está entre a peça e
ele, morteiro contra quem pula, Moldar com rachaduras e distância, busca a peça caída perto.

**Arquivos:** `src/fighters/yong.js` · `draw-yong.js` · `draw-yong-rig.js` (fita do coque, saia de placas com física,
ombreiras, brasa) · `draw-yong-motion.js` (perfil 4.5 e as peças na vista) · `draw-yong-extra.js` (HUD) ·
`src/moves/yong.js` (estado, ganchos, base) · `yong-special.js` · `yong-plus.js` · `yong-combos.js` · `yong-extra.js` (o
mundo das peças, o gerente, os radares, as versões de toco e o cadastro) · `src/fx/yong.js`, `yong-combo.js`,
`yong-cine.js` · `src/audio/sfx-yong.js` · `tests/yong.test.mjs` · `tools/scenarios-yong.mjs`.

Captura: `node tools/shot.mjs yongPecas out/x.png --cols 4` (lançar, no chão, chutada, o Chamado pelas costas).

## 69. Sigma, a Própria Singularidade (`sigma`, motor 5.0 MoveGo, aba COSMOS, casa `acrecao`)

Segundo lutador construído do zero sobre o motor 5.0. Ficha: `docs/singularidade/ficha-sigma.md` (com a tabela dos 49 golpes na §9). Prefixo `sgm`, glifo `奇`. Sigma não é apenas um deus cósmico — ele **é** a própria singularidade encarnada: alto e esguio, em sobretudo longo de obsidiana-índigo com forro de carta estelar e meridianos ciano (`SgmMantleFlap` com física angular travada em cone de ±36°), gola alta imperial com duas fitas de fótons (`PhysRope`), ombreiras flutuantes, manoplas orbitais, Elmo-Coroa fendido com fenda vertical incandescente e prisma-diamante flutuante, o **Ponto Zero** no peito (com dois pontos orbitais indicando o estado das Micro-Singularidades) e o **Giroscópio de Einstein** girando atrás dos ombros (dois anéis elípticos contra-rotativos e 4 prismas satélites). Não sangra (`bloodless: '#5ce1ff'`). Distinto visual e mecanicamente de BlackHoly (`holy`): postura ereta e soberana, paleta azul-obsidiana/platina/ciano/violeta (sem laranja nem aura passiva anti-fuga) e manipulação ativa do espaço-tempo no palco.

**Mecânica: SINGULARIDADES, BURACO BRANCO E DISTORÇÃO DE TEMPO.** Todo o estado é determinístico na simulação (`src/moves/sigma-extra.js`), com até **2 Micro-Singularidades físicas** num `MoveGoWorld(2, 0)` por lutador (`F.sgmW` `Float64Array`, adotado via `MoveGoWorld.adopt` e copiado por `structuredClone`):
- **Criar Micro-Singularidades (`SN`, `SD`, `JS`, `LCF`):**
  - `SN` **Micro-Singularidade** arremessa um núcleo físico em arco que acerta no voo (48), quica no chão/parede e estabiliza em órbita por 360 quadros (até 2 ativas; a 3ª encerra a mais antiga). Enquanto voa, um radar `PROJ.sgmOrbe` permite que `reflect`, `O.pinv` e engolir projétil do rival funcionem normalmente.
  - `SD` **Poço de Curvatura** planta uma Micro-Singularidade estabilizada rente ao combate (golpe baixo, 32).
  - `JS` **Semente Orbital** lança uma Micro-Singularidade em diagonal para baixo no ar (44), que quica e estabiliza.
- **Colapso Binário (atração mútua e fusão):** com 2 Micro-Singularidades estabilizadas a menos de 380 u, elas se atraem fisicamente pelo `MoveGoWorld`; ao se fundirem (< 78 u), detonam no **Colapso Binário** (52 de dano, `big: 2`, lança o rival) consumindo ambas.
- **Teleporte por Buraco Branco (`SB` Salto do Buraco Branco, recarga 75 q):** Sigma colapsa no Ponto Zero (intangível nos quadros 5–13) e irrompe em explosão branca. Com uma Micro-Singularidade no palco, converte-a em **Buraco Branco** de alto impacto (**44 de dano**, `big: 2`; segurar ← escolhe a mais distante para escapar ou armar emboscada); sem nenhuma, surge atrás do rival (**34 de dano**; ou recua com ←). Ao emergir, também dispara **Inversão Causal** em qualquer projétil dilatado próximo.
- **Distorção Temporal de Projéteis e Lente Relativística (`SF`, `JSD`, `HD`, `HB`):**
  - **Lente Relativística:** toda `SF` **Lança de Fótons** (38) ou `JSD` **Queda de Fóton** (36) que atravessa uma Micro-Singularidade própria **congela no tempo por 10 quadros**, ganha **+14 de dano** e dispara em velocidade relativística (1160 u/s) apontando para o rival!
  - **Dilatação Temporal (`HD`):** abre um **Domo de Horizonte Temporal** (raio 250 u, 95 quadros) que desacelera qualquer projétil rival que entra nele para **12% da velocidade** (estase temporal com anel de relógio visível) e freia levemente o avanço do rival dentro do domo; de perto, causa um pulso (42). Projéteis rivais também ficam dilatados ao passar rente a uma Micro-Singularidade estabilizada.
  - **Inversão Causal (`HB`, reflexo 4–16):** estala os dedos revertendo a flecha do tempo — **todo projétil dilatado no palco troca de dono e volta contra o rival** em velocidade relativística (+25% de dano), além de refletir projéteis na guarda e puxar o rival próximo (50).
- **Na vista 5.0 (`draw-sigma-motion.js`):** derrubado (`down`/`koDown`), a cabeça e os dois braços se desacoplam brevemente em micro-gravidade (`body.detach`), ligados por fios tracejados de lente gravitacional, e reencaixam em rampa (`body.rejoin`) ao levantar (e instantaneamente ao iniciar novo round). O HUD compacto (`draw-sigma-extra.js`) exibe os 2 receptáculos de Micro-Singularidade (com arco de vida), o relógio do Domo Temporal e a barra de recarga do Buraco Branco.

**Especiais adicionais:** `SU` **Fenda Ascendente** (antiaéreo invulnerável 1–6, 64 de dano em 2 acertos, pulsa Micro-Singularidades próximas para cima).

**Combos fluidos (dez, todos simétricos bit a bit no slot 0 e no slot 1):**
- **Leve:** `LC` **Três Horizontes** (122) · `LCF` **Lente em Cascata** (128, `wb`, planta uma Micro-Singularidade viva no fim) · `LCD` **Poço Abissal** (120, `kd`/`gb`, fenda sob os pés e erupção branca) · `LCU` **Ascensão Relativística** (126, `gb`, congela 3 Lanças de Fótons no ar antes de cravar) · `LCB` **Buraco Branco nas Costas** (124, `wb`, teleporte em Buraco Branco trocando de lado).
- **Chute:** `KC` **Órbita Quíntupla** (138, 5 chutes acendendo anéis orbitais) · `KCF` **Estilingue Gravitacional** (142, `wb`, voadora através da lente) · `KCD` **Colapso da Base** (136, `kd`/`gb`, duas rasteiras e calcanhar que racha o espaço) · `KCU` **Escada de Singularidades** (140, `gb`, sobe apoiando em micro-lentes e crava) · `KCB` **Inversão de Eixo** (138, `wb`, salto em arco de Buraco Branco por cima do rival, trocando de lado).

**Supremo — Horizonte do Big Crunch** (`CINE.sgmBigCrunch`, 300 quadros, **290 de dano**): captura (14) que dobra o céu em anéis de Einstein; 3 Micro-Singularidades orbitam o rival enquanto 12 Lanças de Fótons congelam no tempo ao redor dele e o perfuram em 6 rajadas (96); Sigma executa 3 saltos de Buraco Branco em cruz (66) e colapsa tudo no **Big Crunch** final (114, `wb`, quadro de impacto preto e branco).

**IA (`AI_PLUS.sigma`, plano `zoner`):** mantém 1–2 Micro-Singularidades em campo (`SN`/`SD`/`JS`), dispara `SF` através delas para ativar a Lente Relativística, irrompe com `SB` sobre orbes perto do rival, abre `HD` contra projéteis inimigos e estala `HB` para invertê-los, protege o ar com `SU` e usa `X` com barra cheia.

**Arquivos:** `src/fighters/sigma.js` · `draw-sigma.js` · `draw-sigma-rig.js` (abas do sobretudo, fitas de fótons, giroscópio) · `draw-sigma-motion.js` (perfil 4.5 e fratura de fase 5.0) · `draw-sigma-extra.js` (HUD) · `src/moves/sigma.js` · `sigma-special.js` · `sigma-plus.js` · `sigma-combos.js` · `sigma-extra.js` (mundo físico das singularidades, gerente único `PROJ.sgmMestre`, dilatação/inversão temporal, radar de voo e cadastro) · `src/fx/sigma.js`, `sigma-combo.js`, `sigma-cine.js`, `sigma-extra.js` · `src/audio/sfx-sigma.js` · `tests/sigma.test.mjs` · `tools/scenarios-sigma.mjs`.

Capturas: `node tools/shot.mjs sgmMecanica out/x.png --cols 3` (Lente Relativística, Domo Temporal, Inversão Causal, Buraco Branco e Colapso Binário), `sgmVitrine`, `sgmPerto`, `sgmSupremo`, `sgmMotor5`, `sgmHud`, `sgmSelecao`.

## 70. Flux, a Deusa do Sol (`flux`, motor 5.0 MoveGo, aba MULTIGODS, casa `acrecao`)

Uma das cinco MultiGods, a Irmã Dourada, gêmea da Ikra. Ficha: `docs/multigods/ficha-flux.md` (tabela dos 49 golpes na
§9, decisões do construtor na §9.1). Prefixo `flx`. Deusa alta e esguia (escala 1,03) de porcelana e ouro: máscara
esculpida e serena (arco da sobrancelha, duas fendas de luz dourada no lugar dos olhos, nariz fino, lábios finos com o
traço de ouro), cabeleira de chama viva (cinco mechas físicas), coroa-disco em aro duplo com o losango solar na testa, o
grande halo solar atrás dos ombros, corpete claro de marfim com cortes de ouro e o cinto em V, saia escura até os pés e o
MANTO SOLAR (cosmos por fora, forro de chama por dentro). As mãos têm dedos longos que abrem, fecham e fazem lâmina; dois
aros de ouro flutuam nos antebraços e um Sol em miniatura paira sobre a palma.

**Mecânica: SÓIS FÍSICOS e FUSÃO ESTELAR.** Até três Sóis por Flux, **corpos físicos do MoveGo dentro da simulação** (um
`MoveGoWorld` de 3 corpos circulares por lutador, todo o estado no `Float64Array` `F.flxW`; o replay o copia com
`structuredClone`). Gravidade celeste reduzida, quique elástico no chão, nas paredes e no teto, atração mútua suave entre
os Sóis em campo; cada um vive até 420 quadros. O quarto Sol apaga o mais velho. O dano escala com a velocidade.
- **Nascer:** `SN` Semente Estelar (arco longo que quica), `SD` Poço de Luz (paira a meia altura e queima quem encosta),
  `SU` Zênite (sobe rápido como antiaéreo e paira no alto), `JS` Sol Cadente (diagonal do ar).
- **Bilhar Estelar:** pesado ou chute dela que toca um Sol dá um impulso dirigido e o acende em **Sol Branco** (60 de
  dano, quica nas paredes). Depois de acertar, o Sol quica para trás e vira **Sol Frio** (brasa com rachaduras acesas, não
  machuca) e continua no palco como bola de bilhar.
- **Fusão Estelar (a assinatura):** dois Sóis dela que se tocam viram **Supernova** (78, lança para combo); três,
  **Hipernova** (96, quebra a guarda). `SB` **Convergência Solar** (recarga 80) puxa todos os Sóis uns contra os outros;
  com um Sol só, ele volta para a mão atravessando o rival (o **Chamado**, 44: vindo pelas costas, a guarda virada para a
  Flux não o segura). O rival pego na
  explosão fica **Ofuscado** por 150 quadros: o próximo golpe dela leva +15% e o estalo da coroa.
- **Resposta do rival:** qualquer golpe dele rebate o Sol para longe e o esfria; o giro de reflexo o devolve **carmim**
  contra ela (40 de dano). Os Sóis respeitam a invulnerabilidade a projétil e o reflexo, e a explosão é um projétil comum
  (defesa, aparo). Só os Sóis rápidos (≥ 7 u/q) e o Zênite subindo aparecem para a IA rival.
- **Um gerente só** (`PROJ.flxMestre`, sólido em x = 1e6, `t = 1000`: a IA rival o ignora, medido) anda os mundos das duas
  Flux na ordem dos slots e só depois testa os acertos: Flux contra Flux dá o mesmo resultado nos dois slots, quadro a
  quadro.
- **Luz não sangra** (`look.bloodless: '#ffb347'`): centelhas e pó de ouro.

**Especiais:** `SF` Raio de Coroa (avanço deslizante em chama que rebate os Sóis do caminho), `HD` Clarão da Alvorada
(pulso dos dois lados que afasta o rival e os Sóis perto), `HB` Espelho da Irmã (o reflexo prateado da Ikra guarda o peito,
devolve projétil em ouro e estoura em luz), `JSD` Mergulho da Coroa (a coroa estala em onda no chão).

**Panos e chama:** manto (4 × 7) e saia (duas abas 3 × 6) por ângulos em volta do "para baixo" do corpo (`FlxFlap`): não
esticam, não cruzam, o manto fica num cone de −6° a +75° para as costas e a saia em ±40°; gravidade efetiva com piso e
arrasto do ar (o manto não deita na queda do pulo). A cabeleira de chama sobe num cone de 62° e baixa no nocaute.

**Combos fluidos (dez, três com Sóis de verdade):** `LC` Coroa de Doze Raios (124) · `LCF` **Órbita Rasante** (o Sol da
palma vira bola de bilhar empurrada no rival seguro; parede, 126) · `LCD` Raízes de Luz (122) · `LCU` Nascer do Sol
(126) · `LCB` Eclipse Rasante (passa por cima do rival num arco de luz, 122) · `KC` Dança dos Planetas (140) · `KCF`
**Cometa de Bilhar** (planta um Sol e o chuta através do rival; parede, 142) · `KCD` Poente em Brasa (130) · `KCU` Escada
de Raios (138) · `KCB` **Supernova de Bolso** (um Sol de cada lado do rival, fundidos nele, 140). Os dez encadeiam nos dois
slots contra `tide`, `koi` e `kane`; as sequências inteiras (etapa 1 › 2 › combo) dão de 149 a 258.

**Supremo — Eclipse das Irmãs** (`CINE.flxEclipse`, 290 de dano): o céu vira cosmos, do outro lado do rival um espelho
lunar se rasga e a **Ikra** sai dele (a vista dela de verdade, com as animações dela, no molde do `Puppet` da seleção;
sem `CHARS.ikra` a cena segue sem ela); Flux molda o
Grande Sol, Ikra ergue a Lua Crescente, os feixes cruzados de ouro e prata prendem o rival em órbita, os dois astros se
sobrepõem sobre ele no Eclipse Total (disco negro, coroa branca, anel de diamante) e tudo explode. Ikra volta ao espelho.

**IA (`AI_PLUS.flux`, plano `zoner`):** planta Sóis de meia e longa distância, rebate o Sol parado à frente na direção do
rival, aciona a Convergência quando o centro dos Sóis (onde a Fusão nasce) está a menos de 130 u do rival, Zênite
contra quem pula, Clarão quando o rival cola com Sóis perto; até o nível 5 planta Sóis 1,6 vez mais. Equilíbrio (N = 6
por lado, 56 rivais, 672 partidas por medida): nível 4 com 48,8% e 50,1% (sementes 300 e 911) e 48,2% e 50,9% (4242 e
7777); nível 8 com 56,0%, 54,6%, 55,1% e 57,6%. Usa os Sóis em 99,6% a 100% das partidas e funde em 92% a 95%.

**HUD:** sobre o medidor, os três Sóis (cada disco com a cara do Sol de verdade: ouro, branco, carmim, brasa ou o aro
vazio; pisca no fim da vida), o fio da recarga da Convergência e o selo do Ofuscado. Rótulo: `SÓIS n/3`,
`CONVERGÊNCIA` ou `OFUSCADO +15%`.

**Arquivos:** `src/fighters/flux.js` · `draw-flux.js` · `draw-flux-rig.js` (cabeleira, manto, saia, coroa, halo, aros) ·
`draw-flux-motion.js` (perfil 4.5) · `draw-flux-extra.js` (HUD e paletas dos Sóis) · `src/moves/flux.js` (estado, tipos
de voo, ganchos, base) · `flux-plus.js` · `flux-special.js` (especiais, supremo, IA) · `flux-combos.js` · `flux-extra.js`
(o mundo dos Sóis, o gerente, os radares, as Fusões e o cadastro) · `src/fx/flux.js`, `flux-extra.js` (Sóis e eventos),
`flux-combo.js`, `flux-cine.js` · `src/audio/sfx-flux.js` · `tests/flux.test.mjs` · `tools/scenarios-flux.mjs`.

Capturas: `node tools/shot.mjs fluxSois out/x.png --cols 4` (Semente, Poço, Zênite, Frio, Refletido, Convergência,
Supernova) · `fluxTacada` · `fluxCombos` · `fluxSupremo` · `fluxHud` · `fluxPalco:necropole`.

## 71. Ikra, a Deusa dos Reflexos (`ikra`, motor 5.0 MoveGo, aba MULTIGODS, casa `lunar`)

Uma das cinco MultiGods, gêmea lunar da Flux. Ficha: `docs/multigods/ficha-ikra.md` (com a tabela dos 49 golpes na §9 e
as decisões do construtor na §9.1). Prefixo `ikr`. Prata-alabastro fria, máscara de prata polida sem rosto com a
lua crescente de prata em C em volta da cabeça, o grande crescente astral nas costas e o manto da noite espelhada (azul-abissal
por fora, céu estrelado por dentro). Anda como mercúrio: passos que deslizam, cortes curtos de meia-lua, chutes longos.
Vida 950, peso 0,92, dois pulos e um avanço aéreo.

**Mecânica: EIXO DO ESPELHO e CACOS DE PRATA.**
- **`SD` Traçar o Espelho:** a mão traça um plano vertical a 170 u à frente (preso dentro da arena), que dura 360
  quadros. Do outro lado nasce o **Reflexo Prateado**, em `x = 2·eixo − x` e de frente espelhada, que repete cada passo,
  pulo e gesto dela. Antes de traçar, os Cacos soltos voltam voando e cortam no caminho.
- **O Reflexo golpeia junto** nos golpes espelháveis (`SN`, `SF`, `SU` e os pesados), um quadro depois dela, com 45% do
  dano. Se o golpe dela e o do Reflexo (ou as duas Lâminas de Meia-Lua) tocam o rival no mesmo golpe, entra a **Pinça de
  Prata**: o par vale 125% do golpe, o rival fica 14 quadros a mais preso no lugar e o brilho acende no plano.
- **`SB` Travessia pelo Vidro** (a assinatura, recarga 75): ela troca de lugar com o Reflexo na hora, vira o lado e
  escapa do canto; o rastro de mercúrio corta quem estiver no caminho. Sem Eixo, recua como mercúrio e deixa um Caco
  cravado.
- **`HD` Estilhaçar o Espelho:** o Eixo explode em **4 Cacos**, corpos físicos do MoveGo dentro da simulação (`F.ikrW`,
  `Float64Array`; cápsulas de 26 × 9 u que giram, quicam no chão e nas paredes). Acima de 360 u/s cortam (26, uma vez por
  voo); no chão repousam até 300 quadros como munição. `SU` e `SD` chamam todos de volta a 1100 u/s para o crescente das
  costas, cortando quem estiver na linha. Sem Eixo, `HD` quebra o espelho da palma à queima-roupa (40 e 2 Cacos).
- **O rival parte o espelho:** dois golpes corpo a corpo de 45 ou mais que atravessem o plano trincam e partem o vidro;
  os 4 Cacos caem sem gume (ele não se fere no vidro que quebrou), mas ficam no chão para ela chamar. Projétil não conta.
- **`HB` Espelho Líquido:** o espelho oval de mercúrio devolve projétil do quadro 4 ao 16; o golpe corpo a corpo que bater
  nele some, e ela desliza para trás deixando um Caco cravado.
- Um gerente invisível (`PROJ.ikrMestre`) anda os Cacos depois dos dois slots e testa Pinça e cortes: tudo é
  determinístico e igual nos slots 0 e 1, também Ikra contra Ikra. O `pinv` e o reflexo do rival são respeitados (a
  Lança da Tempestade devolve a Lâmina; quem está invulnerável a projétil passa pelos Cacos). Os radares dos Cacos para a IA rival
  não mudam a IA dela (medido com o oráculo do fantasma).
- **HUD:** em cima do medidor especial, o espelho em arco (aceso com o Eixo no palco, a régua do tempo que resta e as
  trincas do rival) e as quatro lascas dos Cacos (apagadas com ela, prata no chão, brilhando no voo); embaixo, o fio da
  recarga da Travessia. O rótulo diz o estado: `EIXO DO ESPELHO · 6s`, `ESPELHO TRINCADO`, `CACOS NO CHÃO 3/4`,
  `OS CACOS VOLTAM` ou `SEM ESPELHO`.

**Especiais:** `SN` Lâmina de Meia-Lua · `SF` Corte Refratado (estocada de 220 u) · `SU` Crescente Ascendente
(antiaéreo invulnerável no começo) · `JS` Foice de Prata (a meia-lua em diagonal para baixo) · `JSD` Queda Espelhada (no
chão, dois Cacos saltam para os lados).

**Combos fluidos (dez, três com o espelho de verdade):** `LC` Sete Reflexos (palma, dorso, palma, o leque de quatro
lascas e a palma que estoura o espelho) · `LCF` **Corredor de Espelhos** (três cortes avançando, o Eixo nasce atrás do
rival e o corte final fecha em **Pinça** com o Reflexo · parede) · `LCD` Lago Partido (dois cortes rentes, a meia-lua que
sobe e a palma que bate no chão · quique) · `LCU` Escada de Lua (o corte que ergue, três cortes no ar segurando o rival e
a lâmina que crava) · `LCB` **Passagem do Espelho** (o espelho nasce no rival e ela faz a **Travessia** para as costas
dele; o corte final do outro lado) · `KC` Ciranda Lunar (quatro chutes girando e a meia-lua por cima) · `KCF` **Cometa de
Prata** (o voador atravessa o espelho e o **estilhaça** em 4 Cacos sem gume, munição no chão · parede) · `KCD` Maré de
Mercúrio (duas rasteiras, a meia-lua de calcanhar e o machado · quique) · `KCU` Eclipse Ascendente (sobe com o rival e o
calcanhar crava) · `KCB` Meia-Volta do Espelho (salta por cima do rival e o giro de mercúrio do outro lado). O Eixo que um
combo cria dura 90 quadros. Os dez são iguais bit a bit no slot 0 e no slot 1, contra Iara, Koi e Kane.

**Supremo — Galeria do Infinito Solar-Lunar** (`CINE.ikrGaleria`, 288 de dano): a ponta do pé toca o chão e o palco vira um
lago de espelho negro sob as estrelas; dois espelhos em arco sobem e cercam o rival, cada um com a galeria infinita
dentro. No da esquerda brilha a Ikra em prata; no da direita acende a gêmea **Flux, a Deusa do Sol**, em ouro (desenhada
no próprio `ikra-cine.js`). As duas cortam de espelho em espelho em ziguezague (oito cortes, prata e ouro alternados), o
corte cruzado das duas e, no fim, Ikra fecha a mão e a galeria desaba em estilhaços de lua e sol sobre o rival.

**IA (`AI_PLUS.ikra`, plano `poke`):** abre o Eixo no neutro; com ele no palco busca o rival perto do plano para a
Pinça (pesado na distância espelhável), faz a Travessia quando o rival pisa no plano ou quando ela está no canto, detona
o espelho em cima do rival antes que ele se apague, lança as duas Lâminas de longe com o rival entre ela e o plano, e
chama os Cacos do chão quando o rival está entre eles e ela. O Espelho Líquido sai só por leitura (rival atacando de
perto). Usa o espelho em 98% das partidas e a assinatura (Pinça ou Travessia) em 76% a 90%.

**Arquivos:** `src/fighters/ikra.js` · `draw-ikra.js` · `draw-ikra-rig.js` (o manto em 4 colunas por 6 elos que não
estica, o crescente com mola) · `draw-ikra-motion.js` (perfil 4.5 herdado pelo 5.0) · `draw-ikra-extra.js` (HUD) ·
`src/moves/ikra.js` (estado, Eixo, Reflexo, Pinça, ganchos, base) · `ikra-special.js` (especiais, supremo e IA) ·
`ikra-plus.js` · `ikra-combos.js` · `ikra-extra.js` (o mundo dos Cacos, o gerente e os radares) · `src/fx/ikra.js`,
`ikra-combo.js`, `ikra-cine.js`, `ikra-extra.js` · `src/audio/sfx-ikra.js` · `tests/ikra.test.mjs` ·
`tools/scenarios-ikra.mjs`.

Captura: `node tools/shot.mjs ikraEspelho:tide out/x.png --cols 4 --scale 0.5 --motor 5` (o Eixo, o Reflexo, a Pinça, a
Travessia, o Estilhaçar e o chamado dos Cacos).

## 72. Ann, a Deusa do Gelo Verdadeiro (`ann`, motor 5.0 MoveGo, aba MULTIGODS, casa `abismo`)

Uma das cinco MultiGods. Ficha: `docs/multigods/ficha-ann.md` (tabela dos 49 golpes na §9, decisões do construtor na
§9.1). Prefixo global `anv`/`ANV_` (nunca `ann`: `HUD.ann` já é a fila de anúncios). Nos confins entre mundos existe um
gelo escuro que não derrete, o Gelo Verdadeiro, e Ann é a soberana dele: vê por cada cristal. Alta e régia (escala
1,04), com a Coroa de Geada Partida (tiara de estilhaços que abre como um halo quebrado) e o véu de contas de gelo sobre
os olhos, por onde passam dois pontos de luz ciano; longa trança prateada caindo sobre o ombro, vestido negro-azulado de
prata fria com pregas e fenda, mangas-faixa com pontas de cristal, manoplas de gelo escuro de dedos articulados que
viram garras. Não pisa a terra: desliza sobre uma coroa de espinhos de gelo que brota em volta dos pés e estilhaça
atrás. Vida 990, andar 235/205, corrida 560, peso 1,02, dois pulos e um passo aéreo.

**Mecânica: GELO VERDADEIRO.** Tudo é estado da simulação (determinístico, simétrico nos dois slots).
- **`SF` Garra Errante:** rasga o chão e solta a Garra Colossal (projétil `anvGarra`, 390 u/s, vive 52 q), que atravessa
  tudo e acerta uma vez (44). **`SF` de novo com a Garra no caminho = Emergir na Garra** (golpe oculto `SF~E`): Ann vira
  estilhaços e aparece onde a Garra está, consumindo-a num estouro de espinhos (26). O motor não cancela um golpe nele
  mesmo, então a reativação sai depois que o `SF` termina (janela de ~32 q). Sem reativação, a Garra vira um Fragmento no
  fim do caminho.
- **`SD` Grilhão de Geada:** as palmas batem no chão e o gelo se fecha num círculo (135 u): acerta baixo (48) e **prende
  os pés** do rival por 50 q (anda a 8%, não pula, não corre nem dá passo rápido). Solta um Fragmento à frente.
- **Fragmentos:** até 3 lápides de Gelo Verdadeiro que são **corpos físicos do MoveGo dentro da simulação** (um
  `MoveGoWorld` de 3 corpos por Ann, estado em `F.anvW`; caem, quicam e rolam de verdade; o quarto substitui o mais velho;
  duram 480 q). Nascem do `SD`, do fim da Garra, do `SU` Trono de Espinhos, do `JSD` Cravar Monólito e do combo `KC`.
  - **Aríete:** os golpes pesados de Ann (marcados `anvRam`) chutam o Fragmento, que acerta o rival pela velocidade (28
    a 48). O giro defensivo do rival o rebate; a invulnerabilidade a projétil o deixa passar.
  - **Agulha (`SN`):** a lança curta mergulha no Fragmento à frente e o estoura num **cone de estilhaços** atrás do
    impacto (30 por Fragmento); no rival, estoura em cone também.
  - **`HD` Mausoléu de Gelo:** Ann se fecha num monólito, invulnerável do quadro 6 ao 34, com uma nevasca que desacelera
    quem estiver perto (andar a 50%); no 35 o monólito estilhaça (58 ao redor) e **detona todos os Fragmentos** em
    espinhos radiais. Recarga 210 q; os 14 q depois do estouro são puníveis.
- **Jogada assinatura:** Garra → Emergir (em cima do rival) → Grilhão. A CPU a faz (contador `anvSig`).
- O gerente `PROJ.anvMestre` (um por partida, invisível à IA rival) anda os mundos depois dos dois slots; o radar
  `anvLasca` deixa a IA rival enxergar o Fragmento-aríete em voo (pode bloquear ou aparar).
- HUD: a Garra acesa enquanto viaja, os três cristais dos Fragmentos e o selo do Mausoléu com o anel de recarga.
- Gelo Verdadeiro não sangra (`look.bloodless`): os golpes nela soltam estilhaços azuis.

**Especiais e pesados.** `SN` Agulha do Abismo · `SF` Garra Errante (`SF` de novo: Emergir) · `SD` Grilhão de Geada ·
`SU` Trono de Espinhos (coluna antiaérea invulnerável no começo, 82, deixa um Fragmento) · `SB` Vigia Gélida (efígie de
gelo que dá um passo à frente e estoura no toque do rival; dura 150 q, recarga 120) · `HD` Mausoléu de Gelo · `HB`
Quebra-Gelo (corrente de geada que prende e puxa) · `JS` Lança Abissal (diagonal para baixo) · `JSD` Cravar Monólito
(despenca com o monólito, que fica como Fragmento).

**Combos fluidos (cada um é um rito do Gelo Verdadeiro; quatro usam a mecânica):**

| entrada | nome | o que faz | dano |
|---|---|---|---|
| leve ×3 | Sinfonia de Geada | quatro talhos de garra e a lâmina final que lança | 116 |
| → leve ×3 | Trilha da Garra | as três unhas colossais brotam atrás do rival e o arrastam pela trinca acesa; Ann emerge na Garra e o arremessa · parede | 126 |
| ↓ leve ×3 | Grilhão Selado | o Grilhão prende os pés, três espinhos rasteiros e a lápide que despenca e estoura · quique | 124 |
| ↑ leve ×3 | Ascensão do Trono | a coluna ergue o rival, Ann sobe atrás e crava de cima · quique | 126 |
| ← leve ×3 | Passo do Espectro | vira estilhaços, reaparece do outro lado e o manda para lá | 124 |
| chute ×3 | Aríete de Gelo | três chutes; um Fragmento brota do chão e o último chute o manda como aríete | 118 + aríete |
| → chute ×3 | Avalanche Negra | patinação, dois chutes deslizados e a voadora · parede | 138 |
| ↓ chute ×3 | Sepultura Rasa | duas rasteiras e o machado de calcanhar que sela o rival numa lápide · quique | 132 |
| ↑ chute ×3 | Coluna Sem Fim | a meia-lua ergue, os chutes sobem atrás e o pisão crava · quique | 116 |
| ← chute ×3 | Meia-Volta Glacial | o Fragmento sobe do chão, Ann passa por cima do rival e o coice o joga contra ele, que explode | 98 + estouro (≈128) |

**Supremo: Catedral do Gelo Eterno** (292 de dano, cena de 300 q). Ann ergue os braços e sussurra ao abismo: o chão
congela de parede a parede, quatro garras colossais sobem e fecham o rival, as agulhas da catedral brotam em volta com a
rosácea acesa e as rainhas veladas da nave acendem os véus de contas; o rival fica preso num monólito, nove espinhos convergem nele e
Ann toca o monólito, que implode e estoura (abertura 12, garras 4×22, espinhos 9×14, final 66).

**IA (`AI_PLUS.ann`, plano `poke` perto, gancho `anvAiHook`):** Garra no neutro e reativação em cima do rival
emendando o Grilhão; Agulha alinhada com um Fragmento; Mausoléu quando pressionada de perto (mais com Fragmentos no
chão); Trono contra pulo. O Grilhão solto no neutro ficou de fora (perdia trocas de perto); ele segue na assinatura.
Equilíbrio contra os 56 prontos (N = 6 por lado, 672 partidas por nível e semente): nível 4 48,8% e 49,3%, nível 8
54,3% e 48,7% (sementes 300 e 911); no script do revisor, nível 4 49,0% e 46,9% e nível 8 50,4% e 57,4% (4242 e 7777),
e nos nove cruzamentos de estilo o nível 4 fica em 46,5% e 45,7%. A CPU usa a Garra ou os Fragmentos em 97–100% das
partidas, emerge em 87–91% e faz a assinatura Garra → Emergir → Grilhão em 45–62% (0,6 a 1,0 por partida).

**Arquivos:** `src/fighters/ann.js` (definição, poses, animações), `draw-ann-rig.js` (trança, mangas, vestido,
espinhos dos pés), `draw-ann.js` (corpo, vestido, manoplas), `draw-ann-motion.js` (perfil de movimento),
`draw-ann-extra.js` (cabeça: rosto, cabelo, coroa e véu; HUD);
`src/moves/ann.js` (estado, ganchos, base), `ann-special.js` (especiais, supremo, IA), `ann-plus.js` (direções e
projéteis), `ann-combos.js` (sequências), `ann-extra.js` (o mundo dos Fragmentos, o gerente, a câmera e o cadastro);
`src/fx/ann.js`, `ann-combo.js` (a lápide e a garra que arrasta), `ann-cine.js` (a catedral), `ann-extra.js` (desenho
dos projéteis e dos Fragmentos); `src/audio/sfx-ann.js`; `tests/ann.test.mjs`; `tools/scenarios-ann.mjs`.

## 73. Roux, o Colecionador de Deuses (`roux`, motor 5.0 MoveGo + 3DMatrix, aba MULTIGODS, casa `lux`)

Ficha: `docs/3dmatrix/ficha-roux.md` (tabela dos 49 golpes, decisões e medidas). Prefixo `rux`. Um colecionador aristocrata: casaca carmesim
de gola alta com forro de gavetas, luvas brancas, unhas de prata, bengala de osso e um diadema de molduras quebradas sobre o rosto de giz.
Atrás dos ombros giram até três máscaras de porcelana em 3D, uma por deus roubado, cada uma feita dos dados do dono.

**Mecânica: a COLEÇÃO.** Ele usa o poder roubado de verdade: `mxBorrow` executa o golpe real no corpo dele, e a vista vira o corpo do dono.
- **Máscara:** um lutador e um especial dele, com dois usos. Cabem três; a quarta empurra a mais velha. Em cada round ele entra com uma peça
  da casa, sorteada entre oito deuses.
- **Roubar:** pega o último especial que o rival usou, pela mordida do `SF`, por engolir projétil ou poder com o `SB`, ou pelo final do `LC`.
  Repetir recarrega. Se o golpe não presta sozinho, vem o próximo especial do mesmo dono, por tabela medida.
- **Vestir:** `SN` dá o golpe da primeira, `SU` o da segunda, com 85% do dano e sem gastar barra. Interrompido, o uso se perde.
- **Fundir:** `SD` com duas emenda os dois golpes reais, 75% cada.
- **Panteão:** `HD` com três veste todas por 360 quadros; `SN`, `SF` e `SB` viram os três golpes reais sem gastar usos. No fim elas quebram.
- **Resposta do rival:** derrubar o Roux solta a máscara mais nova por 240 quadros. Se o rival a toca, quebra; se o Roux a toca, volta.
- **HUD:** três molduras com rosto, glifo, nome do golpe e usos.

**Especiais sem máscara:** `SN` Unhada de Prata · `SF` Beijo do Colecionador · `SD` corrente rasteira · `SU` Salto da Vitrine (antiaéreo) ·
`SB` Vitrine · `HD` martelo do leilão · `HB` Trocar a Moldura (puxa até 120 u e gira a fila) · `JS` Voo de Leilão · `JSD` Martelo Batido.

**Combos fluidos (dez):** `LC` Último Lance (rouba) · `LCF` Leilão Relâmpago · `LCD` Tapete Vermelho · `LCU` Lustre de Cristal · `LCB` Troca
de Par (troca de lado) · `KC` Valsa dos Falidos · `KCF` Corredor de Espelhos · `KCD` Prego e Parede · `KCU` Escada em Caracol · `KCB` Porta
Giratória (troca de lado).

**Supremo, A Galeria** (295 de dano): o palco vira um corredor sem fim de molduras, o rival fica preso numa delas e os deuses guardados saem da
parede, com o corpo e o golpe de verdade, um por vez. Roux aplaude, ergue a máscara do rival, e o golpe final é o do próprio rival.

**IA (`AI_PLUS.roux`, plano `rush`):** rouba de perto e em quem se fecha na guarda, veste quando o rival não pode reagir, funde com duas e, em
rounds alternados, guarda as máscaras para o Panteão. Medido em 3.600 partidas: a Coleção aparece em 100% delas.

**Arquivos:** `src/fighters/roux.js` · `draw-roux-rig.js` · `draw-roux.js` · `draw-roux-motion.js` · `draw-roux-extra.js` (receita das máscaras,
HUD) · `src/moves/roux.js` (Coleção) · `roux-special.js` · `roux-plus.js` (tabela de alcance) · `roux-combos.js` · `roux-extra.js` (IA) ·
`src/fx/roux.js` · `roux-combo.js` · `roux-cine.js` · `roux-extra.js` (máscaras e poderes 3D) · `src/audio/sfx-roux.js` ·
`tests/roux.test.mjs`, `tests/roux-kit.test.mjs`, `tests/roux-vista.test.mjs` · `tools/scenarios-roux.mjs`.

Capturas: `node tools/shot.mjs ruxMecanica out/x.png`. Outros: `ruxPerto`, `ruxRosto`, `ruxElenco:<início>`, `ruxBase`, `ruxVeste:<id.golpe>`,
`ruxEspeciais`, `ruxCombos:0|5`, `ruxSupremo`, `ruxSelecao`, `ruxSemGL`.

## 74. Emiscero, o Olho do Furacão (`emiscero`, motor 5.0 + 3DMatrix, aba MULTIGODS, casa `storm`)

Refeito do zero. Ficha: `docs/3dmatrix/ficha-emiscero.md` (os 49 golpes e as decisões do construtor). Prefixo `ems`/`EMS_`.
Emiscero não chama a tempestade: ele é a parte calma do meio. Colosso sereno de tronco nu, com uma espiral de cicatriz clara em
volta do **olho aberto no peito**, manto de nuvem em um ombro, saiote de couro e bronze, cabelo branco puxado pelo vento. Luta com
palmas em círculo, sem pressa. Vida 1040, andar 228/200, corrida 560, peso 1,12, dois pulos.

**Mecânica: O FURACÃO** (`emsFuracao`, entidade do 3DMatrix; determinística e simétrica nos dois slots).
- **Um só, do nível 1 ao 5** (raio 60 a 190 u). Nasce com `SN`. Cada 3 acertos de base ou 1 especial sobem um nível; 300 quadros
  sem acerto tiram um; derrubar o Emiscero tira dois.
- **Pedras em órbita:** uma por nível. Cruzam o plano da luta duas vezes por volta e só ali ferem (14, novo acerto em 40 quadros,
  bloqueável). A pedra que vai ferir acende um contorno claro. Não ferem enquanto o Emiscero apanha.
- **Vento:** puxa ao centro até 35% do andar do rival, menos se ele bloqueia. Andar sempre vence.
- **O olho:** a menos de 34 u do centro nada do furacão acerta.
- **Carregar (`HB`):** o rival dá uma volta inteira, por trás e pela frente, contra até três pedras, e sai para o lado segurado.
  Uma vez por combo. Acertar o Emiscero no meio solta o rival.
- **Do nível 4 em diante** o furacão desvia para cima o projétil do rival.
- **HUD:** espiral de cinco voltas com o olho no meio, as pedras, o fio da fome e uma seta quando o furacão sai da tela.

**Especiais e pesados.** `SN` Semente do Vento (planta ou manda andar) · `SF` Atravessar (com furacão, as pedras saem em volta dele) ·
`SD` Apertar · `SU` Tromba (antiaéreo; coluna debaixo do rival) · `SB` Chamar de Volta (varre 56 e guarda) · `HD` Soltar (30 + 14 por
pedra) · `HB` Arrancar do Chão · `JS` Montar o Vento · `JSD` Pressão Zero.

**Combos fluidos.** `LC` Roda Mansa 122 · `LCF` Frente Fria 126 · `LCD` Baixa Pressão 120 · `LCU` Corrente Ascendente 120 ·
`LCB` Meia-Volta 124 · `KC` Três Passos no Círculo 138 · `KCF` Vento de Través 142 · `KCD` Olho no Chão 136 · `KCU` Escada de Vento
136 · `KCB` Por Trás da Cortina 140. `LCU`, `LCB`, `KCU` e `KCB` levam o rival em profundidade em volta do próprio Emiscero.

**Supremo: O Olho (295).** O furacão engole o palco, a câmera atravessa a parede de nuvem com pedras e raios rente à lente e chega ao
silêncio: um círculo de céu limpo, os dois suspensos. Ele encosta um dedo no peito do rival. A parede fecha, e o rival desce do céu
com o que sobrou.

**Equilíbrio** (todos os rivais, 900 partidas por medida): nível 4 com 52,3% e 52,6%; nível 8 com 54,4% e 56,1% (sementes 1 e 2). A
CPU usa a mecânica em 95% a 98% das partidas. Testes: `tests/emiscero.test.mjs`, `emiscero-kit`, `emiscero-vista`.
Capturas: `node tools/shot.mjs emsFuracao|emsVolta|emsEspeciais|emsCombos|emsSupremo|emsSemWebgl <saída.png> --motor 5`.

## 75. Vésper, o Alfaiate do Abismo (`vesper`, motor 5.0 MoveGo, aba Sombras, casa `abismo`)

Vésper estreita, estende, dobra e vira trechos da arena com agulha de obsidiana. A máscara reparada, o manto articulado
e o carretel são próprios da vista. Cada golpe desenha o preparo da área e a dobra ativa. Durante a dobra, o pano
comprime os próprios pixels do cenário dentro da área ofensiva. Os projéteis desenham a posição e a fase que têm na luta.

**Costura do Impacto.** ↓ + especial arma Subida e ← + especial arma Queda. Um nó dura 150 passos próprios e a recarga
compartilhada é de 75 passos. `H`, `HF`, `HU`, `JH` e `JHD` aplicam e gastam a costura no primeiro acerto limpo.
Subida ergue a vítima. `H → ↑ sozinho → JL` continua o combo. Queda crava um alvo aéreo e encerra o quique pendente.
`KU → ↑ sozinho → JH` confirma Queda no ar. Guarda, aparo, armadura e erro preservam o nó. O HUD mostra o tempo e a
recarga. Dois pontos voltados para cima indicam Subida. Três pontos voltados para baixo indicam Queda.

| Entrada | Golpe | Função |
|---|---|---|
| Especial | Bainha no Ar | Lâmina reta na altura do peito. |
| → + especial | Quina de Lugar Nenhum | Ombro baixo no avanço e agulha no alto na saída. |
| ↓ + especial | Ponto Suspenso | Laço baixo que arma Subida. |
| ↑ + especial | Teto Aberto | Antiaéreo acima do capuz. |
| ← + especial | Ponto de Chumbo | Recuo curto, faixa de ar e nó de Queda. |
| ↓ + pesado | Chão ao Meio | Rasteira que se alonga em duas fases e só acerta uma vez. |
| ← + pesado | Aresta Reversa | Placa que rebate projéteis antes de cortar. |
| Especial no ar | Alinhavo Oblíquo | Fio que muda para a diagonal no oitavo passo de voo. |
| ↓ + especial no ar | Selo de Piso | Esfera interceptável que vira onda baixa ao pousar. |
| Supremo | O Mundo pelo Avesso | A sombra costurada prende o rival durante a dobra do palco. |

**Dez finalizadores.** Leve: Três Pontos Cegos, Corredor de Bainhas, Piso de Papel, Zênite Costurado e Margem Trocada.
Chute: Tear de Calcanhares, Rua em Sanfona, Laje de Sombra, Escada sem Último Degrau e Casa do Avesso. As rotas para
frente terminam com empurrão de parede. As baixas cravam no chão. As altas perseguem no ar. As de trás cruzam por cima
e fecham do novo lado se houver espaço. A 106 u contra Iara, Koi e Kane, as rotas completas deram 154–204 de dano
com cinco acertos. O supremo isolado deu 284 de dano.

Implementação em `src/{fighters,moves,fx,audio}`, testes em `tests/vesper.test.mjs` e [ficha](avesso/ficha-vesper.md).

## 76. Mei, a Atriz das Cem Faces

Mei (`bianlian`, MoveGo 5.0) luta na categoria MARCIAIS e tem como casa os Telhados da Cidade Proibida.
O casaco de palco, as mangas claras e as duas plumas acompanham a troca de máscaras da ópera de Sichuan.

**Cem Faces.** A primeira pressão de especial neutro prepara a palma vermelha, ativa no quadro 14.
Solte e toque especial novamente entre os quadros 3 e 8 para revelar a máscara azul no quadro 9,
atrasar a palma até o quadro 24 e derrubar. A troca recarrega após 150 quadros vivos.
O leque da HUD indica a disponibilidade. Ambas as palmas aceitam guarda e aparo.
Interromper a preparação depois de escolhida a máscara azul mantém o gasto.

| Comando | Especial | Uso |
|---|---|---|
| SN | Cem Faces | Escolhe entre a palma no primeiro ou no segundo tempo. |
| SF | Entrada em Cena | Avança de ombro contra o recuo. |
| SD | Cortina Baixa | Varre baixo com a perna. |
| SU | Pluma ao Céu | Intercepta saltos com o cotovelo. |
| SB | Saída de Lado | Recua antes de estender a manga. |
| HD | Última Vênia | Desce as duas palmas sobre a guarda. |
| HB | Bastidores | Usa as costas do braço para recuperar espaço. |
| JS | Seda ao Vento | Abre a manga para contestar a aproximação aérea. |
| JSD | Queda do Pano | Mergulha de calcanhar e compromete o pouso. |
| X | Mil Rostos, Um Aplauso | Uma palma confirmada abre a plateia de lanternas para o último ato. |

**Supremo.** Três gongos trocam o rosto, o cenário pintado e o enquadramento. No silêncio final, a manga cai
e Mei sorri enquanto as lanternas se apagam em onda. A palma inicial e os três impactos somam 268 de dano.

As sequências de leve terminam em **Palmas da Plateia**, **Passarela**, **Poeira de Palco**,
**Fio de Ouro** e **Falsa Saída**. As de chute fecham com **Três Gongos**, **Degraus Vermelhos**,
**Bainha Circular**, **Plumas Cruzadas** e **Volta ao Camarim**. Os nomes e os dados dos 49 golpes
estão na [ficha da Mei](travessia/ficha-bianlian.md).

## 77. Qiu, o Mestre do Cerco

Qiu (`weiqi`, MoveGo 5.0) luta na categoria ARCANOS. A casa dele é o Templo Nevado. É um velho jogador de
go: coque grisalho com grampo de cedro, sobrancelhas brancas compridas, túnica de linho cruzada com abas
de barra de cobre e uma manga larga azul-tinta, com pano físico. Ele leva a tigela de laca presa à faixa.
Vida 970, supremo de 270, **pulo duplo** (o segundo salto pisa num ponto invisível do tabuleiro e deixa
uma pedra-fantasma no ar).

**Duas Liberdades.** Especial neutro marca a 120 u e especial para a frente marca a 360 u.
As duas pedras ficam entre 120 e 360 u uma da outra. Cada pedra dura 300 quadros vivos. O rival a retira
se ficar 12 quadros seguidos no chão a até 24 u do centro. Os doze riscos do anel se apagam enquanto ele
disputa. Especial para trás recolhe a pedra mais antiga. Com o rival entre os centros, especial para baixo
anuncia a captura: duas linhas de cobre correm até o meio e, 18 quadros depois, o pulso (64) sobe do
intervalo e gasta o par. **O pulso só pega quem está no chão.** Para escapar, salte (um ou dois saltos),
saia do intervalo, defenda, apare ou termine de disputar uma ponta antes do pulso.

**Como ler.** No piso, cada pedra tem o recorte de base do dono e o anel de disputa. A mais velha leva um
entalhe. Com o rival dentro, aparecem a linha do intervalo e as setas fechadas. No HUD, os dois encaixes
ficam na margem do medidor, com o tempo de vida em arco. Logo abaixo fica a faixa do tabuleiro: a arena
em miniatura com as pedras, o trecho do cerco em cobre, os dois lutadores e as saídas. O rótulo diz TABULEIRO VAZIO,
UMA PEDRA, DUAS PEDRAS, CERCO ou FECHANDO O CERCO.

| Comando | Especial | Uso |
|---|---|---|
| SN | Primeira Pedra | Dois dedos atacam de perto e colocam a primeira marca. |
| SF | Jogada Distante | Estende a manga e assenta uma pedra ao longe. |
| SD | Fechar o Cerco | Palma baixa de perto ou pulso entre duas pedras válidas. |
| SU | Coluna Aberta | Ergue o antebraço para interceptar o salto. |
| SB | Voltar a Jogada | Recua e recolhe a pedra mais antiga. |
| HD | Corte na Base | Varre quem permanece perto do anel. |
| HB | Ceder Terreno | Usa o ombro para abrir distância. |
| JS | Manga sobre o Rio | Estende a manga em arco horizontal no ar. |
| JSD | Ponto de Queda | Mergulha com o joelho e apoia a queda na tampa. |
| X | A Última Interseção | Palma curta (150 u). Abre um tabuleiro de kaya sob a neve. |

**Supremo.** A palma confirmada (12) abre um tabuleiro de 19 linhas, com uma partida em andamento e as
coordenadas na borda. Em quatro interseções numeradas (36 cada), Qiu leva o rival até a última casa livre.
O rival olha para os dois lados sem achar saída. Vem o silêncio sem cor, a pedra final cai e o rival é
tomado (114). O total é 270 no meio e nos dois cantos, medido contra tide, koi e kane.

**Apresentação.** Na entrada, Qiu risca no piso a primeira linha do tabuleiro e assenta uma pedra no fim
dela. Na vitória, devolve as pedras à tigela, faz a reverência e carimba o selo 围. No nocaute, a tigela
vira e as pedras quicam e rolam pelo chão. O rosto muda com o jogo: calmo, concentrado com o par fechado
e no aviso, satisfeito na vitória, de olhos fechados na reverência.

As sequências de leve terminam em **Três Pontos**, **Linha de Avanço**, **Canto Vazio**,
**Escada de Jade** e **Mão Escondida**. As de chute fecham com **Passos de Pedra**,
**Ponte Oblíqua**, **Borda Rente**, **Quatro Cantos** e **Troca de Margem**. A matriz dos
49 golpes e os casos do cerco estão na [ficha do Qiu](travessia/ficha-weiqi.md).

## 78. Zé Bunda, o Javali Lutador (`zebunda`, motor 5.0 MoveGo, aba MARCIAIS, casa `mercado`)

Javali de pelo castanho-escuro, crina preta de cerdas, presas creme em gancho, faixas creme nos punhos e um calção
vinho com remendo ocre. A crina, as pontas das faixas e as orelhas têm física própria; a barriga balança no passo e
o focinho funga na espera. Vida 1080, peso 1,18, escala 1,04: brigão pesado que precisa sobreviver à aproximação e se
expõe quando erra. Tem pulo duplo: o segundo (mais baixo) é uma cambalhota pesada de barriga.

**Disparada de Cerdas.** → + especial: raspa o casco (10 quadros), baixa a cabeça e corre em linha reta a 15 u por
quadro ativo, por até 20 quadros (300 u no máximo). A direção trava no início. Contato antes de 120 u percorridos é a
curta (48, sem derrubar, sem armadura); a partir de 120 u é a longa (72, derruba) e as cerdas eriçam: o lombo aguenta
um impacto comum uma vez (o dano parcial do motor entra), o segundo interrompe. Agarrão não bloqueável e golpe de
cinemática ignoram a proteção. Defesa e aparo encerram o avanço no primeiro contato com a reação normal do motor. Se o
rival pular e o javali chegar à parede ainda ativo, ele tromba: 36 quadros de tontura, vulnerável, sem dano. O corpo
do rival no canto não conta como parede, e contato e parede no mesmo quadro dão o contato. O HUD repete tudo sem som:
a placa de madeira com o focinho entre as presas, que fecham com a distância; o marco ocre de 120 u; `EMBALO n`,
`FIRME`, `AGUENTOU` (a presa de trás fica oca) e `TONTO!` com os olhos em espiral.

| Entrada | Golpe | Função |
|---|---|---|
| Especial | Fuçada | Arco curto de terra e torrões que disputa a entrada. |
| → + especial | Disparada de Cerdas | A investida acima: curta ou longa, armadura uma vez depois de 120 u, tontura na parede. |
| ↓ + especial | Breque de Barro | Freia arrastando os cascos; baixo e derruba. |
| ↑ + especial | Presas ao Alto | Antiaéreo com o corpo protegido do 2º ao 8º quadro. |
| ← + especial | Coice | Giro de costas e coice duplo que recria espaço. |
| ↓ + pesado | Quebra-Torrão | Ombro enterrado à frente dos pés; pancada baixa que derruba. |
| ← + pesado | Abraço de Urso | Agarrão curto que não se defende: ergue, aperta três vezes e desaba de barriga. |
| Especial no ar | Barrigada de Feira | A barriga estufada disputa a passagem aérea. |
| ↓ + especial no ar | Banho de Lama | Mergulho sentado que crava; recuperação longa ao errar. |
| Supremo | Estouro da Porteira | O mercado vira um corredor de seis porteiras pintadas que estouram uma a uma (40 + 6 × 22 + 100 = 272). |

**Dez finalizadores** (leve 110–135, chute 125–150 de dano no combo inteiro; nenhum ganha armadura nem causa tontura
de parede, que são só da Disparada). Leve: **Fuça a Fuça** (dois tapas e cabeçada com as orelhas para trás), **Fila da
Feira** (cotovelo, passo de ombro e empurrão de barriga), **Raiz de Baixo** (bate na cintura, baixa o focinho e ergue
um torrão sob o pé), **Presas de Festa** (punho por baixo, joelho e salto de queixo erguido) e **Troco Errado** (retira
o braço, gira o quadril e acerta de costas; troca de lado). Chute: **Casco Duplo** (dois pisões e joelhada que sacode a
crina), **Carrinho de Mão** (apoio nas mãos, balanço e patada de dois pés), **Poça de Lama** (varre o pé, escorrega e
termina sentado), **Salto do Leitão** (sobe de joelho, estende o casco e desce de barriga) e **Porta dos Fundos** (finge
recuar, planta as mãos e solta o coice duplo).

**IA** (`AI_PLUS.zebunda`): procura a distância do contato longo, evita a Disparada quando um salto do rival o levaria
à parede, prefere Fuçada e Abraço de perto, cobre o alto com Presas ao Alto e usa o pulo duplo para sair do canto por
cima ou chegar pelo alto com o Banho de Lama. Medido nos níveis 4 e 8, sementes 300 e 911, 792 partidas por medição:
46,6% / 44,3% (nível 4) e 46,1% / 42,7% (nível 8); usa a mecânica em 74–83% das partidas e acerta a longa em 69–79%.

## 79. Perseguida, a Feiticeira do Perfume (`perseguida`, motor 5.0 MoveGo, aba SOMBRAS, casa `telhados`)

Vestido ameixa com a barra recortada, véu de seda preso aos pulsos, três contas de âmbar e um perfume verde-claro que
segue a mão em curvas finas. O véu, as contas e as fileiras do vestido têm física própria e nunca escondem rosto, mãos
e pés. Vida 930, peso 0,90: bons passos para trás e pouca margem para errar a aproximação. Pulo duplo: o segundo
pulo é uma pirueta no ar com o véu aberto em roda.

**Três Notas.** Cada Beijo ao Vento confirmado e cada final de combo `LC*` ou `KC*` confirmado põe uma pétala na flor
do ombro do rival, até três, uma por execução, por mais impactos que a ação tenha. Cada pétala renova 240 quadros vivos
para todas; sem renovação, caem juntas. Guarda, armadura, aparo, absorção, reflexo e objeto não marcam. O Convite
(↓ + especial) com menos de três pétalas é só uma nuvem curta que não mexe na carga. Com três, gasta tudo no início:
16 quadros de inspiração, com a seta de perfume apontando do pé do rival até ela e o aro de 360 u no chão, e então
um pulso bloqueável. Se acertar um rival no chão à frente e a até 360 u, ele vem pelo chão até 110 u dela (no máximo
250 u), sem trocar de lado; quem saltou, está em malabarismo ou defendeu não sai do lugar. A HUD repete as três casas
com o aro de expiração; a nota de vidro sobe a cada pétala e a terceira fecha num acorde.

| Entrada | Golpe | Função |
|---|---|---|
| Especial | Beijo ao Vento | Beijo lento, bloqueável e refletível; acerto próprio dá uma pétala. Dois em voo, no máximo. |
| → + especial | Fio de Seda | O véu em linha reta até a meia distância, sem gastar perfume. |
| ↓ + especial | Convite | Nuvem curta; com três pétalas, o pulso que aproxima um rival no chão. |
| ↑ + especial | Véu Ascendente | Arco de tecido acima da cabeça contra quem salta. |
| ← + especial | Passo Velado | Recua e chicoteia a borda que o corpo deixou. |
| ↓ + pesado | Barra de Cetim | Varredura rente ao chão que derruba. |
| ← + pesado | Fecho de Âmbar | As duas joias juntas empurram até a parede. |
| Especial no ar | Pétala de Papel | O véu abre em volta dela no cruzamento; não dá pétala. |
| ↓ + especial no ar | Chuva de Essência | Mergulho em diagonal com o calcanhar e cauda de perfume. |
| Supremo | Jardim ao Luar | Três portões de lua se abrem no telhado e ela atravessa os três, um arco em cada; volta por baixo do rival, e o jardim vira um frasco que fecha com estalo. |

**Dez finalizadores.** Leve: Pulso de Vidro, Corredor de Seda, Flores no Piso, Aroma Alto e Despedida. Chute: Três
Valsas, Passarela, Renda no Chão, Pétala Aberta e Último Rastro. As rotas para a frente terminam na parede, as baixas
derrubam ou quicam, as altas lançam e as de trás passam pelo rival e fecham do outro lado (também com o rival na
parede: os dois trocam de lado). O Corredor de Seda desenrola o tecido, passa por dentro e fecha na ombrada; as
Flores no Piso põem a mão na cintura, dobram o joelho e chicoteiam o véu rente ao chão; a
Despedida cede um passo, salta por cima e sopra uma flor de perto; a Renda no Chão toca os dois tornozelos e fecha a
tesoura rente ao piso; o Último Rastro roda baixo por trás do rival e dá o coice entre os véus. A 100 u contra Iara, Koi e
Kane, as rotas completas deram 149–156 de dano no leve e 192–203 no chute, com cinco acertos; cada uma vale uma pétala.
O supremo isolado deu 264 de dano, sem exigir nem gastar pétalas (a duração da carga congela durante a cena).

Implementação em `src/{fighters,moves,fx,audio}`, testes em `tests/perseguida.test.mjs` e
[ficha](travessia/ficha-perseguida.md).

## 80. Bento, o Barqueiro das Duas Margens (`bento`, motor 5.0 MoveGo, aba OCEAN DAWN, casa `conves`)

Barqueiro velho de chapéu de palha largo e inclinado, barba e rabicho prateados, casaco impermeável azul de punhos
laranja e calças arregaçadas. Carrega um remo de 150 u: numa ponta a pá recortada de madeira clara, na outra o anel de
ferragem escura. Duas cabaças pendem de uma corda na cintura com física própria. As abas do casaco abrem no giro e o
chapéu balança com a cabeça. Vida 1010, peso 1,06, escala 1,03. A caminhada de costas é curta (190 u/s), o que deixa
arriscado o cabo.

**Remada e Volta.** O round começa em **Pá**. Só quatro golpes viram o remo: `SN`, `SF`, `HD` e `HB`. Cada um sai na
versão da pegada do início e inverte a ponta uma única vez no primeiro quadro ativo, mesmo errando, na guarda, no aparo
ou na absorção. Interrompido antes do ativo, mantém a ponta; depois dele, mantém a troca. Pá é lenta e longa (Remada:
180 u, 13 quadros, 50 de dano). Cabo é rápido e curto (92 u, 7 quadros, 34). A **Troca de Mão** (`SD`) é um giro curto
e defensável de 22 quadros que inverte no quadro 12; interrompido até o 11, nada muda. Os outros comandos, o supremo
e as dez sequências não mexem na ponta. Na vista, as mãos deslizam pelo cabo na própria animação da remada. O HUD
mostra um remo horizontal sobre a barra, com a ponta ativa em relevo e o nome **PÁ** ou **CABO**. Durante a remada,
até o primeiro ativo, a próxima ponta aparece vazada e pulsando, com uma seta correndo pelo cabo (`PÁ › CABO`).

| Entrada | Golpe | Função |
|---|---|---|
| Especial | Remada | De Pá, a pá em linha alcança longe; de Cabo, a estocada curta. Vira o remo. |
| → + especial | Cruzar o Canal | Avança com a pá num arco ou encurta com o cabo junto ao ombro. Vira o remo. |
| ↓ + especial | Troca de Mão | Giro curto e defensável; inverte a ponta no quadro 12. |
| ↑ + especial | Levantar Âncora | Remo acima da cabeça, antiaéreo. Mantém a ponta. |
| ← + especial | Soltar a Amarra | Recua apoiado no remo com o joelho erguido. Mantém a ponta. |
| ↓ + pesado | Fundo de Areia | De Pá varre longe rente ao chão; de Cabo toca a canela. Baixo, derruba, vira o remo. |
| ← + pesado | Virar a Balsa | De Pá abre espaço num arco largo; de Cabo corta a aproximação. Vira o remo. |
| Especial no ar | Garça do Cais | Remo deitado e joelhada horizontal no ar. |
| ↓ + especial no ar | Medir o Fundo | Desce com os dois pés e assenta o remo; vulnerável se errar. |
| Supremo | Última Travessia | Um toque de proa leva os dois para o rio: a água sobe, a balsa de tinta se monta, três remadas, o salto na vara cravada, a proa, a parada e a onda final. 274 de dano nas duas pegadas; a ponta de antes volta ao sair da cena. |

**Dez finalizadores.** Leve: **Bater no Cais** (dois toques de mão no peito e o ombro), **Proa Alta** (mão aberta,
passo cruzado e o remo horizontal empurrado com as duas mãos), **Água Rasa** (cotovelo, agachamento e varrida rente ao
convés), **Rede Erguida** (ergue o pulso, dobra o braço e lança com o cabo na horizontal) e **Nó de Volta** (recua a
cintura, puxa o braço e fecha com o cotovelo). Chute: **Tábua Solta** (calcanhar, joelho e pisão), **Salto de Margem**
(duas passadas no ar apoiado no remo e chute lateral longo), **Banco de Lodo** (toca os dois tornozelos e roda na sola),
**Correnteza** (chute ascendente, giro do quadril e calcanhar na descida) e **A Contramaré** (joelho que intercepta, o pé
recolhido e o coice que afasta). Um rastro de água segue a junta que lidera cada final.

**No Convés.** A regra Balanço do palco (`pvvList`) convive com a mecânica: a inclinação do barco não é uma remada,
não troca a ponta e não muda o alcance (testado com e sem Balanço e no templo seco).

**Pulo duplo.** O segundo pulo é uma remada no ar: o remo sobe à frente, os joelhos encolhem, e a pá varre para baixo
e para trás num leque d'água. Para trás, o giro se inverte. Todos os aéreos saem depois dele, e a ponta não muda.

**IA** (`AI_PLUS.bento`, plano `poke`):
- Em Pá, busca o limite do alcance (a remada que só a pá alcança).
- Em Cabo, entra no espaço curto ou corta a aproximação com Virar a Balsa.
- Depois de uma remada defendida, escolhe entre o cabo curto, o chute e a Troca de Mão em segurança.
- Gira o `SD` quando a ponta não serve para a distância.
- Não rema na frente de um golpe do rival ao alcance.
- De longe, pode entrar com o pulo duplo.
- Ela e o cérebro dos níveis altos leem o alcance e o tempo da versão em curso.

Medido nos níveis 4 e 8, com as sementes 300 e 911 e 792 partidas por medição: 39,3% / 38,8% no nível 4 e 41,4% /
36,5% no nível 8. Remou nas duas pegadas em 73–74% das partidas no nível 4 e em 63% no nível 8. Acertou de Pá e de
Cabo na mesma partida em 52–53% no nível 4 e em 21–22% no nível 8.

## 81. Lina, a Mensageira das Pipas (`lina`, motor 5.0 MoveGo, aba LENDAS, casa `storm`)

Tranças curtas, jaqueta coral, joelheiras azul-marinho e uma bolsa de cartas lacrada. Nas costas, uma pipa amarela
dobrada em losango; ao abrir, duas asas de papel marfim sobem acima dos ombros. A rabiola de três laços e as tranças
têm física própria e atrasam nas mudanças de direção. Vida 900, peso 0,84, escala 0,96, pulo duplo e nenhuma
arrancada aérea: o salto é o lugar das decisões.

**Linha Esticada.** Um salto voluntário do chão arma uma viagem. Lina guarda a maior altura e mede quanto já caiu
desde o ápice. Especial no ar (`JS`) com menos de 48 u de queda, ou com menos de 40 u de altura, dá só um corte com
a pipa dobrada. Entre 48 e 112 u sai a rasante curta (98 u, 44 de dano); dali em diante a longa (168 u, 54 de dano).
A rasante gasta a viagem, trava o sentido, tem quatro quadros de abertura vulnerável, cai no máximo a 120 u/s e
acerta uma vez, bloqueável. Contato, parede, golpe recebido ou pouso encerram o avanço; errar deixa 14 quadros de
pouso amassado. `JSD` desiste da passagem e mergulha reto com os dois pés. O segundo pulo é um pulo comum: não arma nem
devolve viagem; com a viagem viva ela continua, e a queda segue contada do ápice do primeiro salto. Impulso causado por outro, quique, pulo de
parede ou combo aéreo não armam viagem. A HUD mostra o losango fechado, meio aberto, aberto e, depois de gasto,
um envelope riscado até o pouso; cada limiar estala uma vareta.

| Entrada | Golpe | Função |
|---|---|---|
| Especial | Carta Selada | Carta lacrada rente, cerca de 290 u, bloqueável; uma por vez, e Lina vem atrás. |
| → + especial | Correio Expresso | Passada baixa de ombro a 820 u/s que passa sob golpes altos. |
| ↓ + especial | Dobrar o Papel | Fecha a pipa e raspa as canelas: baixo, derruba. |
| ↑ + especial | Vento de Partida | A pipa abre de baixo para cima e lança quem salta, sem armar viagem. |
| ← + especial | Porte Devolvido | Passo curto para trás com o pé estendido; recarga de 40 quadros. |
| ↓ + pesado | Selo no Chão | O calcanhar esmaga o lacre e o tremor derruba quem está perto. |
| ← + pesado | Mala Cheia | A bolsa gira pelas costas e volta num empurrão longo. |
| Especial no ar | Linha Esticada | Corte comum ou rasante curta ou longa, conforme a altura perdida. |
| ↓ + especial no ar | Entrega em Mãos | Mergulho reto com os dois pés; gasta a viagem, pouso lento. |
| Supremo | Correio das Nuvens | A joelhada confirmada leva Lina por três pipas gigantes até carimbar o envelope no chão. |

**Dez finalizadores.** Leve: Dobradura, Entrega Rápida, Papel de Chão, Pipa Sobe e Endereço Errado. Chute: Dois Selos,
Ponte Suspensa, Rabiola, Céu Aberto e Volta do Correio. As rotas para a frente empurram, as baixas derrubam, as altas
lançam e as de trás (`LCB`, `KCB`) terminam com o rival do outro lado. A 100 u contra Iara, Koi e Kane, as rotas
completas deram 150–163 de dano no leve e 186–209 no chute, sempre com cinco acertos, iguais nos dois slots. O
supremo isolado deu 266 de dano nos dois cantos e no centro.

Implementação em `src/{fighters,moves,fx,audio}`, testes em `tests/lina.test.mjs` e
[ficha](travessia/ficha-lina.md).

## 82. Pujithy, o Eremita (`pujithy`, motor 5.0 MoveGo, aba ARCANOS, casa `bambuzal`)

Ficha: `docs/travessia/ficha-pujithy.md` (tabela dos 49 na §7.1, decisões na §7.2). Prefixo `pjt`. Um velho de manto
azul-petróleo com forro verde, capuz fundo, nariz anguloso e barba marfim em mechas; o cajado de cedro de 150 u tem um
gancho na ponta de cima, e dele pende numa corrente a lanterna de latão com uma estrela de seis pontas dentro.

**Mecânica: VIGÍLIA.** Cada round começa com a lanterna na mão: a luz acompanha o Pujithy com raio de 90 u.
- **`SD` Luz no Caminho:** no quadro 14 pousa a lanterna onde ele está, por 240 quadros vivos, com raio de 185 u (faixa
  horizontal, bordas inclusivas, vale no chão e no ar). Outro `SD` recolhe no quadro 14, de qualquer distância.
  Interromper antes do 14 não muda nada; a expiração devolve a luz à mão (tilintar nos últimos 30 quadros); expirar
  durante o recolhimento encerra a ação sem plantar de novo. Nunca há duas lanternas do mesmo dono.
- **Fora da própria faixa fixa** ele anda a 88% (renovado só durante a condição, sem apagar lentidão mais forte).
- **`SB` Vigília:** a janela é decidida no quadro de início pelas posições do último quadro completo. Os dois dentro da
  faixa: quadros 5–12 (`SB~L`); fora disso: 5–7. Um contato corpo a corpo bloqueável na janela dispara uma única varrida
  de 55 no lugar (`SB~R`, derruba, sem teleporte), inclusive contra o contato inicial de um supremo corpo a corpo, antes
  da cinemática. Projétil, golpe `unblock` e agarrão passam. Errar deixa 20 quadros de recuperação.
- **Leitura:** o piso mostra duas extremidades nítidas; a estrela abre as seis pontas quando os dois estão dentro. HUD:
  **MÃO** ou **CHÃO**, o arco de duração e a régua do raio. No espelho, as bases das lanternas têm recortes diferentes.

**Especiais:** `SN` Cajado da Trilha (o cajado inteiro na horizontal, 314 u) · `SF` Passo da Estrela (quebra guarda) ·
`SU` Gume da Serra (antiaéreo) · `JS` Lua no Bambu · `JSD` Degrau de Pedra · `HD` Raiz Exposta (varrida longa) · `HB`
Porteira de Cedro (tira quem está colado).

**Combos fluidos (dez):** `LC` Três Batidas · `LCF` Ladeira · `LCD` Musgo · `LCU` Estrela Guia · `LCB` Volta à Gruta
(gira no cajado e passa para o outro lado) · `KC` Passos Curtos · `KCF` Travessia Alta (sobe no cajado fincado) · `KCD`
Folhas Caídas · `KCU` Cume · `KCB` Eco do Vale. Os dez fecham contra `tide`, `koi` e `kane` nos dois slots.

**Supremo — Sexta Luz** (`CINE.pjtSextaLuz`, 268 de dano): o gancho toca e confirma; o palco apaga em tinta, a estrela se
desfaz em seis pontos, seis degraus de luz sobem a encosta e cada um é um golpe; o perfil contra a lua, o círculo de
pincel em volta do rival e o golpe final. Com a lanterna no chão, a estrela volta para o lugar dela e a luz continua.

**IA (`AI_PLUS.pujithy`, plano `poke`):** pousa a luz para disputar a borda, faz a Vigília contra o golpe já visto que
chega dentro da janela (e contra a corrida ou o dash visível com os dois na luz), cutuca com o que alcança na ponta do
cajado (`LD`, `HF`, `SN`, `HD`), volta para dentro da faixa e recolhe quando precisa perseguir; nenhum plano de andar ou
parar começa com o rival atacando.

**Na vista 5.0:** corrente física de sete elos (as duas pontas presas no voo de volta ao gancho, sem esticar), barba em
cinco mechas, bainha com duas abas de pano, capuz com mola de ângulo; a lanterna no chão é desenhada no piso da luz
(camada de trás), com a corrente deitada e o cajado livre.

**Arquivos:** `src/fighters/pujithy.js` · `draw-pujithy.js` · `draw-pujithy-rig.js` · `draw-pujithy-motion.js` ·
`draw-pujithy-extra.js` (HUD) · `src/moves/pujithy.js` (mecânica e base) · `pujithy-special.js` · `pujithy-plus.js` ·
`pujithy-combos.js` · `pujithy-extra.js` (IA, câmera, cadastro) · `src/fx/pujithy.js`, `pujithy-combo.js`,
`pujithy-cine.js`, `pujithy-extra.js` (o piso da luz) · `src/audio/sfx-pujithy.js` · `tests/pujithy.test.mjs` ·
`tools/scenarios-pujithy.mjs`.

Captura: `node tools/shot.mjs pjtLuz out/x.png --cols 3` (pousar, as duas extremidades, a Vigília longa, a resposta).

## 83. Filó, a Rendeira de Oito Patas (`filo`, motor 5.0 MoveGo, casa `mercado`)

Ficha: `docs/fenomenos/ficha-filo.md` (tabela dos 49 golpes, decisões e medidas no fim). Prefixo `fil`. Uma senhora de
coque alto com três bilros espetados, óculos redondos, blusa bufante de linho, colete anil e saia de renda; da lombar saem
seis patas de madeira torneada com juntas de latão e ponta de alfinete, e são elas que a carregam.

**Mecânica: a RENDA.** Até três fios, cada um uma corda XPBD de dez nós dentro da simulação, presa por dois alfinetes.
- **`SN` Alfinete** estende um fio baixo a 260 u; **`SU` Ponto Alto**, um fio em diagonal até 260 u de altura. Cada fio vive
  900 quadros; o quarto substitui o mais velho.
- **O rival encosta:** o ponto cede, a onda corre pela corda e ele anda a 82%. Após 26 quadros encostado, ou com qualquer
  golpe dele que toque o fio, o fio arrebenta. Pular por cima ou passar por baixo não encosta. Projétil passa.
- **Fio Tenso:** o fio que vibrou avisa a Filó por 40 quadros, e a próxima Corrida na Linha sai 6 quadros antes.
- **`SF` Corrida na Linha:** a até 90 u de um fio, corre pela curva real da corda e golpeia no caminho; gasta o fio. Se o fio
  é cortado no meio, ela cai. Sem fio, é uma investida curta.
- **`SD` Fechar a Renda:** recolhe todos com 17 quadros de aviso; um golpe só, 74, 88 ou 102, em quem encosta em algum.
- **`HB` Laçada:** prende um fio no rival por 80 quadros; além de 240 u puxa no máximo 40% do andar dele. Golpear corta.
- **HUD:** três carretéis acima do medidor (um por fio, com o tempo de vida) e a barra do Fio Tenso embaixo. No espelho os
  fios têm cor e trançado diferentes, e cada Filó só corre nos seus.

**Outros especiais:** `SB` Desfazer o Ponto (recua e recolhe o fio mais velho) · `HD` Oito Tamancos (três varridas baixas) ·
`JS` Descer pelo Fio (pendura 20 quadros e escolhe a queda) · `JSD` Alfinetada.

**Combos fluidos (dez):** `LC` Meio-Ponto · `LCF` Costura Reta · `LCD` Ponto Cruz · `LCU` Renda no Ar · `LCB` Avesso (passa
para o outro lado) · `KC` Roda de Tamancos · `KCF` Trem da Feira · `KCD` Pé de Valsa · `KCU` Carrossel (sobe nas próprias
patas) · `KCB` Passo Atrás. Leves são de alfinete e agulha; chutes, de tamanco.

**Supremo, A Toalha da Aposta** (266 de dano, 6 acertos): os bilros voam, a renda se tece em volta do rival, ela corre pelos
raios dando quatro golpes e puxa o último ponto; a toalha desfia no palco.

**IA (`AI_PLUS.filo`, plano `rush`):** um fio cedo, outros quando há espaço, corre quando o fio vibra, fecha a renda com dois
ou três fios e o rival encostado, `SU` contra salto.

**Na vista 5.0:** andar procedural. Cada pata tem um apoio travado no mundo e dá um passo em arco até onde o apoio ideal vai
estar; os dois trios se revezam; IK de comprimento fixo, sem esticar osso. Em cima do fio, o chão das patas é a própria
corda. No ar recolhem, no pouso abrem, caída tombam três para cada lado. Saia de pano com limite de esticamento.

**Arquivos:** `src/fighters/filo.js` · `draw-filo-rig.js` (patas e saia) · `draw-filo.js` · `draw-filo-motion.js` ·
`draw-filo-extra.js` (fios e HUD) · `src/moves/filo.js` (cordas e base) · `filo-special.js` (especiais, supremo, IA) ·
`filo-plus.js` · `filo-combos.js` · `filo-extra.js` · `src/fx/filo.js`, `filo-combo.js`, `filo-cine.js`, `filo-extra.js` ·
`src/audio/sfx-filo.js` · `tests/filo-kit.test.mjs`, `tests/filo-vista.test.mjs` · `tools/scenarios-filo.mjs`.

## 84. Sibila, o Oráculo dos Hábitos (`sibila`, motor 5.0 MoveGo, casa `santuario`)

Ficha: `docs/fenomenos/ficha-sibila.md` (tabela dos 49 golpes, decisões e medidas no fim). Prefixo `sbl`. Uma vidente que
nunca viu o futuro: ela anota. Meia-máscara com três lentes de latão, casaco comprido de um ombro só forrado de páginas, e um
leque de oito cartas que orbita a mão de trás, uma para cada tipo de ação.

**Mecânica: o CADERNO.** Ela aprende o que o rival costuma fazer depois do que acabou de fazer.
- **Lê ações começadas, nunca botões:** leve, pesado, chute, especial, pulo, guarda, avanço e recuo.
- **O modelo:** contagens de n-gramas de ordem 1, 2 e 3 em arrays fixos, com esquecimento de 0,92; usa a maior ordem com pelo
  menos 3 observações e recua para a menor.
- **A carta** com a ação prevista flutua sobre a cabeça do rival, com um a três traços de confiança. Os dois jogadores a veem.
- **`SD` Selar a Carta:** 70 quadros. Se a próxima ação for a da carta, **Previsto**: uma Leitura (até 3) e 10 quadros de guarda
  automática. Se for outra, **Contradição**: a carta rasga, ela perde uma Leitura e leva 12% a mais por 60 quadros.
- **Gastar a Leitura:** `SN` volta e acerta de novo, `SF` passa por projétil, `SU` sai 3 quadros antes, `HB` quica na parede;
  todos com 25% a mais de dano.
- **Entre rounds** as contagens caem pela metade e continuam; as Leituras zeram. Partida nova e revanche começam em branco.
- **Contra ela:** faça de propósito o que a carta não mostra. Cada selo rasgado é um segundo de vantagem.

**Outros especiais:** `SB` Riscar do Caderno (recua e apaga a última ação do modelo) · `HD` Rodapé (varredura com as cartas em
régua) · `JS` Leque Aberto · `JSD` Ponto Final.

**Combos fluidos (dez):** `LC` Três Acertos · `LCF` Linha Corrida · `LCD` Castelo de Cartas · `LCU` Carta no Alto · `LCB` Página
Trocada (sai do outro lado) · `KC` Caso Encerrado · `KCF` Exclamação · `KCD` Errata · `KCU` Fecho de Latão · `KCB` Fora do Texto
(passa por cima).

**Supremo, Eu Já Sabia** (268 de dano): o tempo para e oito cartas mostram as ações que o rival mais usou nesta partida, na ordem
das contagens. O fantasma dele tenta as quatro primeiras e ela já está no lugar certo em cada uma. A última carta é em branco.

**IA (`AI_PLUS.sibila`, plano `poke`):** sela com confiança acima de 0,55 entre 110 e 420 u, sem golpe à vista; gasta a Leitura em
`SU` contra pulo, `SN` contra recuo e `SF` contra especial, ou logo depois do Previsto; risca o caderno quando vem errando.

**Na vista 5.0:** casaco de pano com o forro escrito à mostra quando vira, oito cartas com mola própria que se alinham em régua,
lentes que giram e focam no rival. Som: carta cortada, engrenagem, lápis e um acorde que resolve no acerto e desafina no erro.

**Arquivos:** `src/fighters/sibila.js` · `draw-sibila.js` · `draw-sibila-rig.js` · `draw-sibila-motion.js` ·
`draw-sibila-extra.js` (HUD) · `src/moves/sibila.js` (Caderno e base) · `sibila-special.js` · `sibila-plus.js` ·
`sibila-combos.js` · `sibila-extra.js` (IA, câmera, cadastro) · `src/fx/sibila.js`, `sibila-combo.js`, `sibila-cine.js`,
`sibila-extra.js` (a carta sobre o rival) · `src/audio/sfx-sibila.js` · `tests/sibila.test.mjs`, `tests/sibila-kit.test.mjs`,
`tests/sibila-vista.test.mjs` · `tools/scenarios-sibila.mjs`.

## 85. Lentera, o Mestre das Sombras (`lentera`, motor 5.0 MoveGo, aba FENÔMENOS, casa `telhados`)

Ficha: `docs/fenomenos/ficha-lentera.md` (tabela dos 49 e decisões no fim). Prefixo `ltr`. Um velho manipulador de teatro
de sombras, magro e curvado: turbante dobrado cor de açafrão, casaco e sarongue índigo com barra geométrica, bigode e
barba brancos. Na mão de trás, um boneco de couro vazado em varetas de chifre.

**Mecânica: LAMPARINA E SOMBRA.** Uma lamparina fica parada no ar, 150 u atrás dele no começo do round.
- **A sombra bate.** `H`, `HF`, `HU`, `SN`, `HD`, `LC`, `LCF`, `LCU`, `KC` e `KCF` lançam também uma sombra: o raio da
  chama passa pelo punho (ou boneco, ou pé) e cai no chão ou na parede. Vale 55% do dano do golpe e pode ser bloqueada.
- **Tamanho e atraso crescem juntos.** O aumento `m` vai de 1 a 4; a sombra sai `4 + 5·m` quadros depois do golpe. Longe é
  grande e lenta; perto é estreita e rápida. O contorno aparece no lugar exato antes de bater.
- **Três alturas da chama:** baixa 90 (`SD` desce), média 260, alta 430 (`SU` sobe). `SF` a empurra 220 u.
- **O rival responde** tapando a luz com o corpo, batendo na chama (apaga por 300 quadros; `SB` reacende) ou saindo do
  contorno. Interromper Lentera antes do golpe do corpo também cancela a sombra.
- **HUD:** a altura da chama ou CHAMA APAGADA com os segundos que faltam. No espelho, a segunda lamparina é azul-pálida
  e tem outro formato.

**Especiais:** `SN` Sombra do Punho · `SF` Empurrar a Luz · `SD` Luz Rasteira (baixo) · `SU` Luz do Alto (antiaéreo) ·
`SB` Reacender · `HD` Sombra que Varre (sombra baixa, derruba) · `HB` Folha do Cosmo (apaga projéteis) · `JS` Voo do
Boneco · `JSD` Cortina que Cai.

**Combos fluidos (dez):** `LC` Três Vozes · `LCF` O Gigante Avança · `LCD` Chão de Teatro · `LCU` O Boneco Voa · `LCB`
Troca de Cena · `KC` Cena de Luta · `KCF` Perseguição · `KCD` Roda do Sarongue · `KCU` Salto do Herói · `KCB` Saída pela
Coxia. Os dez fecham contra `tide`, `koi` e `kane` nos dois slots.

**Supremo — A Última Cena** (`CINE.ltrCena`, 272 de dano): o boneco acerta e o palco vira um pano iluminado, com os dois
lutadores em silhueta. Quatro sombras cada vez maiores contam a luta; ele sopra a chama, sobra a brasa no escuro, e o
impacto vem com a luz voltando.

**IA (`AI_PLUS.lentera`, plano `zoner`):** calcula onde a sombra cai e só a lança se cair no rival; muda a altura ou o lugar
da chama quando nenhuma alcança; reacende com espaço. De perto usa os golpes do corpo.

**Na vista 5.0:** luz 2D com sombra e penumbra tiradas das cápsulas dos dois esqueletos, em camada de baixa resolução atrás
dos lutadores; boneco articulado com pêndulo; pontas do turbante e da faixa em corda física; sarongue em dois painéis.

**Arquivos:** `src/fighters/lentera.js` · `draw-lentera.js` · `draw-lentera-rig.js` · `draw-lentera-motion.js` ·
`draw-lentera-extra.js` (HUD) · `src/moves/lentera.js` (mecânica e base) · `lentera-special.js` · `lentera-plus.js` ·
`lentera-combos.js` · `lentera-extra.js` (gerente, IA, câmera, cadastro) · `src/fx/lentera.js` (a luz) ·
`lentera-combo.js` · `lentera-cine.js` · `lentera-extra.js` · `src/audio/sfx-lentera.js` · `tests/lentera*.test.mjs` ·
`tools/scenarios-lentera.mjs`.

Captura: `node tools/shot.mjs ltrSombra out/x.png --cols 3 --motor 5` (as três alturas: aviso, enchendo e golpe).

## 86. Samra, a Senhora das Dunas (`samra`, motor 5.0 MoveGo, casa `necropole`)

Turbante turquesa com véu longo que o vento leva, manto terracota de um ombro só, braceletes largos e um odre de areia nas
costas que esvazia e enche de verdade. Vida 1020, peso 1,08: anda devagar, bate pesado e quer o rival parado diante da duna.

**A Duna.** São 240 medidas de areia por round, divididas entre o odre e o chão; nenhuma se perde. A areia fica parada até a
diferença entre duas colunas vizinhas passar de 5 medidas, e então desmorona até sobrar 3. Queda pequena escorre sem dano.
Queda de 24 medidas ou mais é **avalanche**: a duna canta e treme por 16 quadros, com setas para o lado em que vai cair, e
vira uma onda baixa e bloqueável que acerta uma vez. O dano é 28 + 0,9 por medida, até 100. Quem pisa em areia com 10 medidas anda a 86%; com
20, a 74%, e o dash encurta. Samra anda normal e pula mais alto de cima da duna.

**Como responder.** Pule a onda. Golpe pesado ou pouso sobre a duna empurra 14 medidas para longe de quem bateu e pode
fazê-la cair para o lado de Samra: ela não perde vida, mas é empurrada e perde a duna. Projétil rasteiro some na duna alta,
mas leva 8 medidas junto. O HUD mostra o odre, o perfil da duna no palco e o lado da queda.

| Entrada | Golpe | Função |
|---|---|---|
| Especial | Punhado do Deserto | Jorro que acerta de perto e deixa 32 medidas a 120 u. |
| → + especial | Empurrar a Duna | Ombro que leva a areia à frente. |
| ↓ + especial | Pisar a Crista | Baixo; põe 28 medidas na crista e facilita a queda para a frente. |
| ↑ + especial | Coluna de Pó | Antiaéreo de três acertos. |
| ← + especial | Encher o Odre | Recua e recolhe até 60 medidas num raio de 160 u. |
| ↓ + pesado | Areia Movediça | Agarrão baixo que não se defende; com 14 medidas ou mais, afunda até o joelho e dá mais dano. |
| ← + pesado | Véu de Areia | Empurra dos dois lados e apaga projétil leve. |
| Especial no ar | Chuva de Areia | 24 medidas em faixa larga embaixo dela. |
| ↓ + especial no ar | Queda da Pedra | Mergulho; a duna corre para os dois lados. |
| Supremo | O Deserto Muda de Lugar | O horizonte sobe, quatro ondas desabam, o rival fica enterrado até o peito e a duna o cospe. |

**Dez finalizadores.** Leve: Três Dias de Marcha, Carga da Caravana, Poço Seco, Cisterna e Laço do Viajante. Chute: Compasso
da Caravana, Tropel, Cova Aberta, Redemoinho do Meio-Dia e Volta do Dromedário. Todos deixam areia no chão (12 no primeiro,
16 nos outros). As rotas para a frente terminam na parede, as baixas e as altas quicam. As de trás trocam de lado: o Laço
prende com o véu e arremessa por trás; a Volta salta por cima e dá o coice. Contra o rival parado, a rota completa deu 154
em leve neutro, 150 em ← leve, 183 em chute neutro, 193 em ↓ chute e 201 em ← chute. O supremo isolado deu 284.

Implementação em `src/{fighters,moves,fx,audio}`, testes em `tests/samra.test.mjs` e `tests/samra-vista.test.mjs`,
[ficha](fenomenos/ficha-samra.md).

## 87. Micélia, a Rainha do Micélio (`micelia`, motor 5.0 MoveGo, casa `bambuzal`)

Ficha: `docs/fenomenos/ficha-micelia.md` (tabela dos 49 golpes, números do campo, decisões e medidas). Prefixo `mcl`. Uma
dama de chapéu de cogumelo largo com lamelas que respiram, véu de rede furada até o quadril, vestido vinho com degraus de
orelha-de-pau nas costas e pés descalços com raízes. As manchas do chapéu e do vestido são um Gray-Scott 2D vivo.

**Mecânica: a COLÔNIA.** O chão é uma grade de 80 células de 25 u com um campo Gray-Scott 1D dentro da simulação. Um foco
cresce sozinho, dobra de largura em 5 a 6 s e, por volta de 15 células, divide-se em dois.
- **Plantar:** `SN` (7 células a 110 u), `SF` (5 células a 340 u) e `JSD` (7 no pouso). **`SB` Alimentar** acelera a colônia
  por 90 quadros.
- **Marca:** a cada 40 quadros seguidos de pé numa célula viva, o rival ganha um cogumelo no corpo (até 3, 600 quadros
  cada). Não dá dano: soma 6% ao próximo Estouro e deixa `SF`, `HD` e `X` puxá-lo 20 u.
- **`SD` Estouro de Esporos:** o foco mais perto do rival incha por 20 quadros e explode. Dano `34 + 5` por célula, até 14
  células (104), bloqueável. Gasta o foco inteiro e as Marcas. Sem colônia, sai só um sopro de 34, que não gasta Marcas.
- **O rival poda:** pousar de um salto ou acertar um golpe baixo sobre a colônia limpa 45 u; golpe de fogo limpa 90 u.
  Correr por cima não poda. Podar durante o aviso diminui ou cancela o Estouro.
- **Dela:** anda a 112% em célula viva.
- **HUD:** o chão em miniatura com a colônia, as três Marcas e o rótulo com células e estado do foco (maduro, come, estoura).
  No chão, uma chave marca o foco que `SD` vai estourar. No espelho, uma tem chapéus e a outra, corais.

**Outros especiais:** `SU` Estipe (antiaéreo; mais alto sobre a colônia) · `HD` Rede de Hifas (baixo) · `HB` Chapéu Aberto
(dos dois lados) · `JS` Chuva de Esporos · `JSD` Raiz-Mestra.

**Combos fluidos (dez):** `LC` Três Estações · `LCF` Corrida do Fio · `LCD` Folha Podre · `LCU` Colheita · `LCB` Véu da
Noiva (passa para o outro lado) · `KC` Dança da Roda · `KCF` Marcha do Bosque · `KCD` Rastro de Raiz · `KCU` Salto do
Esporo · `KCB` Volta do Anel (salta por cima).

**Supremo, Primavera Debaixo da Terra** (274 de dano, 6 acertos): a câmera desce no solo, os fios se ramificam em
Gray-Scott até desenhar o rival por baixo, tudo brota em quatro pulsos e um cogumelo do tamanho do palco abre o chapéu.

**IA (`AI_PLUS.micelia`, plano `poke`):** semeia a média distância, alimenta com espaço, estoura com 7 células ou mais sob
o rival, ou com 5 se ele vai cair em cima e podar; `SU` contra salto.

**Na vista 5.0:** véu e saia de pano sem cruzar colunas, joelho sempre acima do chão nas poses baixas, textura viva que
passa de pontos a labirinto conforme a colônia cresce.

**Arquivos:** `src/fighters/micelia.js` · `draw-micelia-rig.js` · `draw-micelia.js` · `draw-micelia-motion.js` ·
`draw-micelia-extra.js` (HUD) · `src/moves/micelia.js` (campo e base) · `micelia-special.js` (especiais, IA) ·
`micelia-plus.js` · `micelia-combos.js` · `micelia-extra.js` (projéteis, supremo) · `src/fx/micelia.js`,
`micelia-combo.js`, `micelia-cine.js`, `micelia-extra.js` (tapete) · `src/audio/sfx-micelia.js` · `tests/micelia.test.mjs`,
`tests/micelia-vista.test.mjs` · `tools/scenarios-micelia.mjs`.

## 88. Vívia, a Gênese (`vivia`, motor 5.0 MoveGo, aba MULTIGODS, casa `santuario`)

Uma das MultiGods, a jardineira do multiverso. Ficha: `docs/multigods/ficha-vivia.md` (tabela dos 49 golpes na §9,
decisões do construtor na §10). Prefixo `viv`. Deusa alta e serena (escala 1,0), de pele morena-dourada com sardas de
pólen. Tem rosto esculpido (olhos verde-claros com íris em anéis de tronco cortado, nariz, maçãs e lábios terracota) e o
cabelo-trepadeira: castanho-musgo até os ombros e, dali para baixo, ramagem viva em seis mechas físicas com folhas. Na
testa, uma coroa de brotos com três mundos-semente orbitando (oceano, deserto e floresta). O vestido das estações vai
do verde-novo no busto ao ouro de outono e ao cinza de inverno na barra. Nos antebraços, o xale de seiva luminosa. As
mãos têm dedos longos com brotos nas pontas, e a seiva acende pelas veias do antebraço no golpe.

**Mecânica: O JARDIM DO PRINCÍPIO.** Até três plantas por Vívia, em dados simples (`F.vivPl`). A quarta substitui a mais
velha, e uma planta nunca nasce a menos de 46 u de outra.
- **Semear.** `SD` crava a mão no chão. A semente corre por baixo da terra a 18 u/q até 90, 180 ou 270 u (com ↓,
  neutro ou →). Também plantam o último acerto dos cinco combos de chute (aos pés do rival) e a `JSD` (onde ela cai).
- **Crescer.** São quatro estágios, contados em quadros a 60 Hz:

  | estágio | idade | vida | o que faz |
  |---|---|---|---|
  | semente | 0–89 | 1 | qualquer golpe a arranca |
  | broto de espinhos | 90–239 | 30 | 6 de dano e 15% mais lento por 30 q em quem pisa; recarga de 60 |
  | muda | 240–419 | 60 | a vinha chicoteia quem entra a 140 u: 24 de dano na altura do peito, recarga de 120 |
  | árvore | 420+ | 100 | a copa segura dois projéteis do rival (o segundo a derruba para muda), e a vinha continua |

  Com a Vívia a até 120 u, a planta cresce 1,5× mais rápido. `HD` **Chuva de Seiva** soma 120 quadros de idade a toda
  planta a até 300 u (recarga de 360).
- **Florada.** Com árvore viva, o `SN` sai também de cada copa: a semente vira uma sâmara que gira.
- **Arrancar.** Golpes e projéteis do rival tiram vida da planta. A planta arrancada solta folhas e dá +6 de barra ao rival.
- **As vinhas são corpos do MoveGo dentro da simulação.** Cada muda ou árvore tem uma vinha de seis elos num
  `MoveGoWorld` por Vívia (`F.vivW`, um `Float64Array` que o replay copia com `structuredClone`). Servos por junta a
  mantêm de pé num gancho de samambaia. O acerto é a cápsula da ponta contra a hurtbox do rival.
- **`HB` Laço da Vinha (a assinatura).** A vinha da planta mais perto do rival (até 260 u) se lança, e a ponta se prende
  a ele por uma junta. Atordoado, o rival é recolhido até 90 u da planta, e um golpe da Vívia nele conecta. Solto, ele
  rompe a junta andando para longe (esticada acima de 1,35× por 20 q) ou pulando. O laço dura no máximo 90 q. Sem
  planta, a ramagem do cabelo laça de perto.
- **Um gerente só.** `PROJ.vivMestre` é sólido em x = 1e6, e a IA rival não o vê (90 de 90 partidas iguais com e sem
  ele, medido). Ele anda os jardins das duas Vívias na ordem dos slots e só depois testa os acertos. Por isso Vívia
  contra Vívia dá o mesmo resultado nos dois slots, quadro a quadro.

**Especiais:**
- `SF` Passo da Primavera: avanço florido que atravessa projéteis pequenos.
- `SU` Tronco que Sobe: antiaéreo; o tronco ergue os dois.
- `SB` Casca: armadura de um golpe, e a casca estoura no recuo.
- `JS` Pólen Caindo: leque de três grãos.
- `JSD` Queda da Semente: mergulho que planta.

**Pano, cabelo e xale.**
- O vestido tem duas abas 3 × 6 (`VivFlap`), cada segmento preso num cone em volta do "para baixo" do corpo. Não estica
  (elo 1,00), as fileiras não cruzam e o ângulo fica em até 44°.
- O cabelo usa seis `PhysRope` (cinco nas costas e a mecha da têmpora na frente do ombro), cada elo travado em 1,08× num cone.
- O xale é uma corda de duas pontas presa nos antebraços. Acompanha o braço que salta de lugar e não passa de 1,08×.

**Combos fluidos (dez, todos com o jardim ou a ramagem):**
- `LC` Ciranda dos Galhos (124)
- `LCF` **Raiz que Persegue**: raízes seguram o rival (128)
- `LCD` Erva Daninha: broto que rompe sob o rival (124)
- `LCU` Girassol: o caule ergue os dois (126)
- `LCB` **Volta da Trepadeira**: a ramagem o gira por cima dela (128)
- `KC` **Dança das Estações**: o anel de folhas passa por verão, outono, inverno e primavera; planta (138)
- `KCF` Semente no Calcanhar: planta (140)
- `KCD` Raiz Profunda: planta (136)
- `KCU` Copa ao Vento: planta (138)
- `KCB` **Sementeira Reversa**: a vinha a leva por cima do rival, e ela planta do outro lado (140)

Os dez encadeiam nos dois slots contra `tide`, `koi` e `kane`. Uma volta da sequência inteira (etapa 1 › 2 › combo) dá
de 144 a 191.

**Supremo — A Primeira Manhã** (`M.cine.id = 'vivManha'`, 270 de dano e +10 por árvore viva, até 300). Ela crava a
palma, e o mundo-semente nasce sob o rival e o prende até a cintura. Em lapso de tempo passam rocha que esfria e racha em
brasa, o primeiro mar, a primeira chuva, a floresta que sobe em ondas e as raízes que o envolvem. No clímax, o sol nasce
atrás do mundo e tudo floresce numa explosão de pétalas e luz da manhã, que arremessa o rival.

**IA (`AI_PLUS.vivia`, plano `zoner`).** Planta no começo e quando o rival está longe. Fica perto das plantas para
acelerá-las, rega quando há o que regar e laça quando o rival passa perto de uma muda ou árvore.

Equilíbrio, com N = 6 por lado, 63 rivais e 756 partidas por medida:

| nível | semente 300 | semente 901 |
|---|---|---|
| 4 | 47,8% | 50,5% |
| 8 | 49,6% | 49,1% |

Usa o jardim em 99,7% a 100% das partidas e faz o Laço → combo em 61% a 68% delas (1,1 a 1,4 vez por partida).

**HUD.** Acima do medidor ficam três vasos de barro, um por planta, com o desenho do estágio (semente, broto, muda ou
árvore) e a barra até o próximo estágio. A árvore acende dourada, e o vaso pisca vermelho com a planta ferida. Rótulos:
`↓ + ESPECIAL: SEMEAR`, `JARDIM k/3`, `JARDIM · n ÁRVORE(S) · MANHÃ +X` ou `ENLAÇADO · BATA AGORA`.

**Arquivos:**
- `src/fighters/vivia.js`.
- `draw-vivia.js` (corpo, rosto, vestido, xale, mundos) e `draw-vivia-rig.js` (cabelo, vestido, xale, coroa, mundos).
- `draw-vivia-motion.js` (perfil 5.0) e `draw-vivia-extra.js` (HUD).
- `src/moves/vivia.js` (estado, plantas, base), `vivia-plus.js`, `vivia-special.js` (especiais, supremo, IA) e
  `vivia-combos.js`.
- `vivia-extra.js` (o mundo das vinhas, o gerente, o laço e o cadastro).
- `src/fx/vivia.js`, `vivia-extra.js` (o jardim e os eventos), `vivia-combo.js` e `vivia-cine.js`.
- `src/audio/sfx-vivia.js` (24 sons), `tests/vivia.test.mjs` e `tools/scenarios-vivia.mjs`.

Capturas, com `node tools/shot.mjs <cenário> out/x.png --cols 3 --scale 0.5`:
- `viviaJardim`: semear, estágios, espinhos, chicote, laço.
- `viviaHud`, `viviaSupremo:tide:3`, `viviaMotor5` e `viviaCombos:tide:LCF,KCU,LCB`.
- `viviaPalco:tide:lava` (com `--scale 0.3`).

## 89. Delírio, o Sonho Febril (`delirio`, motor 5.0 MoveGo, aba MULTIGODS, casa `lunar`)

Um dos MultiGods. Ficha: `docs/multigods/ficha-delirio.md`, com a tabela dos 49 golpes na §9 e as decisões do construtor
na §10. Prefixo global `dlr`/`DLR_`.

Quando um universo adoece, ele sonha. Delírio nasceu da febre de um mundo moribundo e nunca acordou dela: o corpo dele
não decide que forma ter. É esguio e comprido (escala 1,02), de camisolão listrado creme e vinho cujas listras ondulam
como se derretessem. O cabelo vira fumaça magenta nas pontas, os olhos são de cores diferentes (âmbar e ciano) e um
termômetro de vidro pende do pescoço por uma fita, com o líquido subindo junto com a Febre. Anda descalço e ri de tudo.
Vida 1100, andar 262/222, corrida 640, peso 0,94, dois pulos (três com Asas) e um passo aéreo.

**Mecânica: MUTAÇÃO FEBRIL.** Tudo é estado da simulação: determinístico, igual nos dois slots e no espelho.
- **Dois lugares mutáveis.** O **braço** da frente recebe Tentáculo ou Pinça; as **costas** recebem Asas ou Cauda. Um
  lugar vazio é a forma humana.
- **Roda da Febre.** A ordem das quatro formas sai de um gerador inteiro na semente do lutador. O HUD mostra **as duas
  próximas**: o caos tem regra, e o rival pode ler.
- **Mutar.** Mutam o `SD` **Febre Alta**, o último acerto de cada combo fluido e o `HB` **Abraço do Pesadelo** (no lugar
  vazio mais perto). Cada forma dura 600 q e soma +25 de Febre; a Febre cai 0,1 a cada 3 quadros.
- **Tentáculo.** Os golpes de leve viram chicotada (`[T]`: +3 de preparo, dano ×0,9). O tentáculo é **uma corrente física
  de 7 elos do MoveGo dentro da simulação**, e o acerto é a ponta dela contra a hurtbox do rival. O chicote chega
  mais tarde e bem mais longe: o `L1` acerta até 250 em vez de 140.
- **Pinça.** Os pesados agarram e esmagam (`[P]`: +4 de preparo, dano ×1,25, +25 de guarda).
- **Cauda.** É uma corrente de 5 elos no mesmo mundo. As rasteiras varrem mais longe (+45%) e o `← chute` vira o
  **Chicote de Cauda**, que estala atrás e passa por cima do ombro.
- **Asas.** Dão um pulo a mais e deixam planar segurando o pulo. A queda fica 40% mais lenta, o `↑ especial` sobe
  junto e o especial no ar vira o **Mergulho em Espiral**.
- **Delírio (Febre 100).** Os dois lugares mutam de uma vez pelas duas próximas da Roda, por 300 q. Os golpes de base
  ganham um **eco**: uma cópia violeta que acerta +8 seis quadros depois. Em troca, ele leva +10% de dano. No fim vem o
  **Despertar**: as formas caem, a Febre zera e ele fica 30 q tonto, esfregando os olhos.
- **Jogada assinatura:** Febre Alta → o golpe da forma nova, cancelado do quadro 20 do `SD`. A CPU a faz e o jogo conta
  quantas vezes (`dlrSig`).
- **O gerente.** `PROJ.dlrMestre` (um por partida, invisível à IA rival) anda as correntes depois dos dois slots e
  resolve as chicotadas dos dois lados em duas fases, como o `combatStep`.

**Especiais e pesados.**
- `SN` **Bolha de Febre:** a bolha flutua devagar e estoura em três espinhos de vidro.
- `SF` **Passo Errado:** some e reaparece até 170 à frente, atravessando o rival com a palma.
- `SD` **Febre Alta.**
- `SU` **Gargalhada que Sobe:** antiaéreo de dois acertos, invulnerável no começo; com Asas, sobe junto.
- `SB` **Derreter:** vira poça, invulnerável do quadro 3 ao 22, e ressurge do outro lado se o rival estiver perto.
- `HD` **Termômetro Quebrado:** onda de calor que empurra e dá +25 de Febre.
- `HB` **Abraço do Pesadelo:** agarrão; muta o lugar vazio.
- `JS` **Revoada:** três mariposas de papel.
- `JSD` **Queda Mole:** despenca como boneco de pano e explode em carne-fumaça.

**Combos fluidos.** Cada um é um sonho febril com imagem própria no fim. O último acerto de todos muta pela Roda, e
quatro deles fazem a forma nascer no meio do combo.

| entrada | nome | o que faz | dano |
|---|---|---|---|
| leve ×3 | Mil Dedos | três tapas; o braço vira tentáculo no meio, enlaça, chicoteia e arremessa | 120 |
| → leve ×3 | Corredor sem Fim | pula quadros e reaparece três vezes à frente; a última palma manda na parede | 126 |
| ↓ leve ×3 | Afundar no Colchão | beliscões; afunda numa poça de carne-fumaça e sobe debaixo do rival · quique | 122 |
| ↑ leve ×3 | Sonho de Voar | as asas de mariposa rompem as costas; sobe com o rival em espiral e crava · quique | 128 |
| ← leve ×3 | Do Outro Lado do Espelho | o espelho racha; atravessa o rival como reflexo, tapa pelas costas e empurra | 118 |
| chute ×3 | Dança da Febre Alta | quatro chutes de dança febril e o giratório com a camisola aberta | 136 |
| → chute ×3 | Pinça Sonâmbula | chutes avançando; o braço vira pinça no meio, esmaga e arremessa · parede | 140 |
| ↓ chute ×3 | Cauda de Pesadelo | rasteiras; a cauda cresce no meio, varre duas vezes e bate de cima · quique | 138 |
| ↑ chute ×3 | Lua Torta | chutes subindo; para de cabeça para baixo no ar e o pisão crava · quique | 136 |
| ← chute ×3 | Coice de Mariposa | coices; a revoada o esconde, ele surge do outro lado e chuta embora | 134 |

**Supremo: Pesadelo de Mil Formas.** 280 de dano, ou 300 com a Febre acima de 75; cena de 300 q. Ele estala os dedos e
a tela derrete: as cores se invertem e o rival cai dentro da febre dele. Delírio passa pelas quatro formas numa
coreografia só: o tentáculo prende (2 acertos), a pinça esmaga (3), as asas o erguem num redemoinho de pó de mariposa
(6) e a cauda o bate no chão (2). No fim ele "acorda" com o segundo estalo. O mundo se recompõe de uma vez, como um
vidro que volta inteiro, e o rival cai no chão de verdade.

**IA (`AI_PLUS.delirio`, plano `poke`, gancho `dlrAiHook`).**
- Muta cedo, de longe ou com o rival no chão, e emenda o golpe da forma nova (a assinatura).
- Joga conforme a forma, sempre nas distâncias medidas: com Tentáculo, chicoteia de 150 a 230; com Pinça, encosta,
  esmaga e agarra quem bloqueia; com Cauda, varre baixo; com Asas, mergulha.
- Troca de forma de propósito para chegar ao Delírio quando está na frente, e foge dele quando está perdendo feio.
- O `HB` fica fora das rotas do cérebro e só sai pelo gancho, contra guarda e de perto.

Equilíbrio contra os 62 prontos (N = 6 por lado, 744 partidas por nível e semente): nível 4 43,0% e 39,5%, nível 8 35,8% e 33,2% (sementes 300 e 911).
**O nível 8 está abaixo da faixa;** a proposta de vida 1100 (nível 8 45,2% e 44,2%; nível 4 51,3% e 50,8%) espera o usuário (ficha §10). A CPU muta em 99,6–100% das
partidas (6,6 a 7,3 mutações por partida) e faz a assinatura Febre Alta → golpe da forma nova em 90–92% delas, 2,0 vezes
por partida. O Delírio quase não acontece com a CPU: só em 0,1–0,7% das partidas.

**Arquivos:**
- `src/fighters/`:
  - `delirio.js`: definição, poses, animações e as reações do rival.
  - `draw-delirio-rig.js`: camisolão de duas abas, cabelo, fita, mangas, tentáculo, cauda e asas.
  - `draw-delirio.js`: corpo, rosto, camisola, termômetro e as formas.
  - `draw-delirio-motion.js`: perfil de movimento.
  - `draw-delirio-extra.js`: HUD e partes.
- `src/moves/`:
  - `delirio.js`: estado, Roda, Febre, Delírio, ganchos e golpes de base.
  - `delirio-special.js`: especiais, supremo e IA.
  - `delirio-plus.js`: direções e aéreos.
  - `delirio-combos.js`: segundas etapas e combos fluidos.
  - `delirio-extra.js`: o mundo das correntes, o gerente, as chicotadas e as versões de forma.
- `src/fx/`:
  - `delirio.js`: efeitos.
  - `delirio-combo.js`: os fins dos combos.
  - `delirio-cine.js`: o supremo.
  - `delirio-extra.js`: desenho dos projéteis.
- `src/audio/sfx-delirio.js`, `tests/delirio.test.mjs` e `tools/scenarios-delirio.mjs`.
