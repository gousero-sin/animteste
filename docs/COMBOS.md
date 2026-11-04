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
- Os combos fluidos têm nível 0: terminam a sequência (só emendam no supremo, via `cancel: ['X']`).

### Fila de entrada
- Os toques feitos desde o começo da sequência ficam numa fila (até 30 quadros) e são usados **na
  ordem em que vieram**. É isso que faz o 3º toque valer mesmo quando ele chega antes de o 2º golpe
  conectar (o normal no ritmo humano). Detalhes em `src/engine/fighter.js` (`pressedAt`, `startMove`).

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

## 4. Motor 2.0 (lutadores com `engine: 2`, como o Monge do Vento)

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
  fora do corpo (gancho voando, oponente no grilhão): os efeitos põem a função em `view.chains.pinF`.
- **Grilhão:** `bind` no acerto prende o oponente (`boundT`); preso, ele não se afasta além de
  `boundLen` de quem prendeu (e é arrastado se ele recuar). Solta quando o tempo acaba ou quando quem
  prendeu é atingido. O ← especial do carcereiro (`hellYank`) puxa quem está preso, sem bloqueio.

---

## 4b. Motor 3.0 (lutadores com `engine: 3`): corpo em cadeia, pano e boneco de pano

Tudo do motor 2.0 continua valendo (poses são alvos, bastão com peso, pés plantados, hitboxes da
pose). O 3.0 (`src/v3/`) acrescenta:

- **Corpo em cadeia** (`src/v3/body.js`, `ChainBody`): cada osso mira a pose **no referencial do
  osso-pai real** (quadril → tronco → ombro → cotovelo → mão → arma). O movimento corre pelo corpo
  como um chicote: antecipação, chicoteada e continuação acontecem sozinhas. No **impacto** do golpe
  (da 1ª janela ativa até 1 quadro depois da última) a mira volta a ser no mundo (`V3_IMPACT_CHAIN`),
  então a pose bate na hora e onde as hitboxes estão. Em pé e parado/andando as pernas miram no
  mundo (os pés não deslizam).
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
- `?motor=3` na URL (ou `--motor 3` no `tools/shot.mjs`) força o 3.0 no elenco inteiro, para comparar.
  Cenários: `motor3` e `capa`.

---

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
- [ ] **IA**: `AI_DATA.<id>` com plano e rotas; especiais de anti-aéreo/rebater apontados.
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
(também `andar`, `correr`, `pulo`, `ko`, `virar`). Monge do Vento: cenários `vento` e `vento2`.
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
