# Plano: The Cosmos Upgrade

Atualização com **5 lutadores novos**, **2 cenários novos** e o **motor 4.5**, tudo no tema Cosmos (espaço e gravidade).
Quem executa são agentes separados, um para cada coisa, trabalhando ao mesmo tempo **na mesma pasta**. Cada agente
segue a sua seção deste arquivo e o `docs/COMBOS.md` (§1 a §7, §4c, §4d e §4f).

| o quê | id | nome | agente |
|---|---|---|---|
| motor | — | Motor 4.5 "Kinesis" (camada de movimento sobre o 4.0) + andaime da atualização | `motor45` |
| lutador | `holy` | BlackHoly, o Santo do Vazio | `char_holy` |
| lutador | `pulsar` | Pulsara, a Estrela Giratória | `char_pulsar` |
| lutador | `nauta` | Nauta, a Astronauta à Deriva | `char_nauta` |
| lutador | `astra` | Astra, a Cartógrafa do Céu | `char_astra` |
| lutador | `peri` | Peri, o Cometa | `char_peri` |
| cenário | `acrecao` | Disco de Acreção | `stage_acrecao` |
| cenário | `lunar` | Mar da Serenidade | `stage_lunar` |
| fecho | — | Integração e verificação final | `integracao` |

---

## 1. Visão e regras gerais

**Visão.** O elenco ganha cinco stickmen do espaço, cada um construído sobre um fenômeno diferente: o horizonte de um
buraco negro, a rotação de um pulsar, a terceira lei de Newton no vácuo, a distância focal de uma luneta e a órbita de um
cometa. Os cinco estreiam o motor 4.5, que é o 4.0 com mais **movimento**: antecipação, arrasto, passagem do ponto,
arcos, peso, amassar e esticar, parado vivo e reações de impacto. Os dois cenários mostram a gravidade agindo no fundo,
no pano e nos destroços.

**Regras que valem para todos os agentes.**

1. **Padrão de qualidade.** Iara das Marés (`tide`), Monge da Gravidade (`monk`) e Destiny (`destiny`) são os modelos.
   Antes de escrever, leia os arquivos deles em `src/fighters`, `src/moves`, `src/fx`, `src/audio`, `tests` e `tools`.
   Cada lutador novo tem silhueta e roupa próprias, peça física, efeitos e sons próprios, 49 golpes com `name` em
   português, dez combos fluidos com coreografia única, supremo com cinemática de 250 ou mais de dano e uma mecânica
   que ninguém mais tem. Arquivos de até 800 linhas; funções curtas.
2. **Nada muda nos lutadores atuais.** Nenhum arquivo de lutador, golpe, efeito, som ou teste existente é editado, fora
   as exceções listadas na §5.2. O motor 4.5 é uma camada que só entra para quem declara `engine: 4.5`.
3. **A árvore git tem 466 alterações sem commit, do usuário.** Não rode `git commit`, `git stash`, `git checkout`,
   `git restore`, `git reset` nem `git clean`. Não reformate arquivos. Você pode ler `git status` e `git diff`.
4. **Você não está sozinho no código.** Outros agentes editam a mesma pasta agora. Só escreva nos arquivos da sua
   lista (§5). Não reverta, não "conserte" e não apague edições de outros, nem que um teste alheio falhe por causa
   delas: anote no relatório final. Nos arquivos compartilhados vale a tabela da §5.2.
5. **A simulação não lê apresentação nem acaso.** Mecânica é estado da simulação em `src/moves/<id>.js`, com os
   ganchos que já existem (`onTick`, `afterState`, `canStart`, `onStart`, `modHit`, `onContact`, `onDefend`,
   `aiHook`). Nada em `src/engine/` é editado por lutador. Detecte coisas por comparação de estado, nunca pela ordem
   de `M.events` (o resultado tem de ser igual com o lutador no slot 0 ou 1).
6. **Prefixo em tudo que é global**: poses, animações em `GENERIC_ANIMS`, projéteis (`PROJ.*`), cinemáticas
   (`CINE.*`), eventos, sons e efeitos. Prefixos: `bh` (holy), `pls` (pulsar), `nau` (nauta), `ast` (astra),
   `cmt` (peri), `acr` (acrecao), `lun` (lunar), `m45`/`M45` (motor). Antes de criar um nome, confira com `rg` que ele
   não existe.
7. **Arquivo de simulação nunca fica quebrado.** `tests/harness.mjs` junta todos os scripts de simulação do
   `index.html` num pacote só: um erro de sintaxe no seu arquivo derruba os testes de todos os outros agentes. Rode
   `node --check <arquivo>` depois de cada gravação em `src/fighters/<id>.js` e `src/moves/<id>*.js`, e grave
   arquivos inteiros de uma vez (nada de deixar função pela metade no disco).
8. **Fundo claro na faixa da luta.** Os lutadores são quase pretos. Cenário escuro só no alto da tela; peça preta de
   lutador leva contorno ou brilho fino.
9. **Saídas de captura** em `out/cosmos/<id>/`. Nada de imagem solta em `out/`.

**Linha de base dos testes.** O agente `motor45` grava a saída de `node --test` de antes da atualização em
`out/cosmos/baseline-tests.txt`. "Sem regressão" quer dizer: todo teste que passava ali continua passando. Falha que já
estava na linha de base não é de ninguém desta atualização.

---

## 2. Motor 4.5 "Kinesis"

### 2.1 O que é

O 4.0 resolveu a emenda entre animações (inércia), a locomoção por peso, o espaçamento dos golpes e a reação por região.
O 4.5 herda tudo isso e acrescenta os princípios de animação que ainda faltam, regulados **por lutador e por golpe**.
É só apresentação: as hitboxes continuam vindo da pose, a simulação não carrega nenhum arquivo do motor e, nos quadros
ativos do golpe, o desenho continua sendo a pose exata.

> **Nota de realização (11/11/2026, depois da revisão independente):** o que ficou exato nos ativos é o **alvo**
> (`tgt`, a pose do golpe). O esqueleto desenhado é um corpo com inércia, herdado do 4.0, e não coincide
> matematicamente com a hitbox: ele assenta no quadro do impacto (60% do caminho, 85% se o hitstop começa ali, com os
> comprimentos preservados), e o erro da junta ou arma que bate em relação à hitbox fica no máximo 12 u acima do erro
> do 4.0. Ver `docs/COMBOS.md` §4g e `out/cosmos/motor45/correcoes-revisao.md`.

| princípio | 4.0 hoje | 4.5 acrescenta |
|---|---|---|
| antecipação | curva de tempo (`k4SpacedFrame`), igual para todos | contra-pose aditiva no preparo: o corpo recua na direção oposta à do golpe, com força por golpe (`antic`); o tempo da curva passa a depender do `weight` e do `snap` |
| passagem do ponto e assentamento | recuperação "sai rápido, assenta devagar" | no fim dos ativos, a ponta que bateu passa do alvo (`over`) e volta numa mola; o tronco assenta depois dos braços |
| arrasto (ação sobreposta) | nenhuma | grupos de canais amostrados com atraso (`follow`): quadril puxa, tronco segue, cabeça e mão de trás chegam por último; a ordem pode inverter (`lead`) |
| arcos | mãos e pés andam em linha reta entre as chaves | mãos e pés interpolados em arco em volta do ombro e do quadril (`arc`) |
| peso | pouso dobra os joelhos | `weight` escala meia-vida das emendas, agachada do pouso, inclinação, antecipação e respiração; o quadril vai para cima do pé de apoio no passo |
| amassar e esticar | pontas alongam até 20% no golpe | corpo inteiro amassa e estica em mola (`squash`) no pouso, na decolagem, no dash, ao apanhar, no quique e na parede, conservando volume, com teto de 14% |
| transições | inércia com meia-vida única | tabela `blend` por par de estados; a cabeça vira antes do corpo ao trocar de lado; freada com derrapagem; pose de ar por velocidade vertical (subida, ápice, queda) |
| parado vivo | respiração por seno + `idleFn` | três camadas: respiração, troca de apoio lenta e gestos soltos (`fidgets`) sorteados com semente; postura de alerta quando o oponente ataca de perto |
| reações de impacto | cabeça, tronco e quadril por região | estalo de 2 quadros na direção do golpe antes da mola; braços soltos chicoteiam; reação de guarda (braços comprimem, quadril escorrega); amassada no quique e chapada na parede |
| pausa viva | pose segurada fica imóvel | `hold`: a pose segurada continua andando 1 a 3% na direção em que vinha |

### 2.2 Arquivos

Ficam em `src/v4/` de propósito: o filtro de apresentação de `tests/harness.mjs`, `tools/alcance-ninja.mjs` e
`tools/pegada-hood.mjs` já exclui `src/v4/` da simulação, então nenhum desses três precisa mudar.

| arquivo | conteúdo |
|---|---|
| `src/v4/v45-motion.js` | constantes `M45_*` (`M45_SQUASH_MAX` 0,14, `M45_ANTIC_HIP` 26, `M45_ANTIC_LEAN` 18, `M45_FOLLOW_MAX` 3, `M45_OVER_REACH` 22, `M45_HOLD_DRIFT` 0,5), `M45_DEFAULTS` (congelado), registro `MOTION45`, `defineMotion`, `m45Profile`, `m45Seed`, curvas (`m45Spaced(frame, s, a, end, snap, weight)`, `m45Segment`, `m45ArcSample(A, t, out, arc)`, `m45Overlap(A, t, out, follow, lead, tmp)`), `m45AirWeights`, `m45AirPose(tgt, vy, prof, poses, W, k)` |
| `src/v4/v45-layers.js` | `M45_IDX`, `VecSpring`, `SquashSpring`, `m45Squash(S, k, ax, ay, px, py, seen)` (conserva área, sobre `SKEL_JOINTS` e `SKEL_CURVES`), `IdleLayer` (respiração, apoio, gestos, alerta), `ReactLayer` (`hit`, `guard`, `splat`; estalo de 2 quadros), `m45MoveInfo(C)` (por golpe: direção da contra-pose e qual ponta bateu, calculado uma vez por lutador), `AnticLayer` e `OverLayer` |
| `src/v4/v45-view.js` | `class FighterViewV45 extends FighterViewV4` |
| `tests/motor45.test.mjs` | testes da §2.6 |
| `tests/cosmos-harness.mjs` | `loadCosmos(id)`: igual ao `loadSim`, mas deixa de fora os arquivos de simulação dos **outros** lutadores novos, para o teste de cada agente não cair por causa de arquivo alheio em obra |
| `tools/scenarios-motor45.mjs` | capturas de comparação 4.0 × 4.5: `node tools/shot.mjs motor45[:<id>:<oponente>] <saída> --cols 6` (linha de cima 4.0, de baixo 4.5; parado, andando, pesado, pulo, apanhando, defendendo) |

Ordem no `index.html`: os três `v45-*.js` logo depois de `src/v4/kairos.js` e antes de `src/fighters/draw.js`.

### 2.3 Como um lutador opta

```js
// src/fighters/<id>.js (simulação: só o número; a simulação ignora o motor)
CHAR_DEFS.holy = { id: 'holy', engine: 4.5, /* ... */ };

// src/fighters/draw-<id>-motion.js (apresentação: fora da simulação pelo filtro `fighters/draw-*.js`)
defineMotion('holy', {
  weight: 1.5,      // 0.6 leve … 1.6 pesado
  snap: 1.2,        // quão de uma vez o golpe solta (expoente do preparo)
  antic: 0.7,       // 0 … 1: tamanho da contra-pose no preparo
  over: 0.3,        // 0 … 0.6: passagem do ponto depois dos ativos
  follow: 0.8,      // 0 … 1: atraso do arrasto (1 = 3 quadros na ponta mais lenta)
  lead: 'chest',    // quem puxa: 'hip' (padrão) | 'chest' | 'head' | 'hand' | 'foot'
  arc: 0.6,         // 0 reta … 1 arco inteiro
  squash: 0.5,      // 0 … 1 (1 = 14% do corpo)
  hold: 0.4,        // 0 … 1: deriva da pose segurada
  blend: { 'idle>walk': 7, 'attack>idle': 10, '*>hitstun': 2, 'air>land': 4 },
  air: { rise: 'bhRise', apex: 'bhApex', fall: 'bhFall', apexV: 260 },
  loco: { sway: 5, bob: 3, brake: 'bhBrake', lean: 1.2 },
  idle: {
    breath: { amp: 1.2, period: 3.4 },
    shift: { amp: 6, period: 7 },
    alert: { dist: 240, lean: -4, pose: 'bhAlert' },
    fidgets: [{ anim: 'fid.bhHalo', every: [300, 520] }, { anim: 'fid.bhNeck', every: [420, 700] }],
  },
  react: { pop: 1.2, arms: 0.8, guard: 1, splat: 1 },
  moves: { H: { antic: 1, over: 0.5, lead: 'chest', hold: 0.6 }, L1: { antic: 0.2, snap: 1.6 } },
  hooks: {
    pre(view, F, tgt) {},        // antes da mistura: mexe no alvo
    post(view, F, P) {},         // depois das camadas: último retoque na pose desenhada
    skel(view, F, S, live) {},   // esqueleto já simulado
    react(view, e, dmg) {},      // apanhou: reação própria além da padrão
  },
});
```

- Todo campo é opcional; o que falta vem de `M45_DEFAULTS` (`weight` 1, `snap` 1, `antic` 0,5, `over` 0,25,
  `follow` 0,5, `lead` `'hip'`, `arc` 0,5, `squash` 0,4, `hold` 0,3, `air.apexV` 240, `loco` sem balanço,
  `idle.breath` { amp 1, period 3,2 }, `idle.shift` { amp 4, period 7 }, `idle.alert` { dist 220, lean -3 },
  `react` tudo 1). Os objetos aninhados (`air`, `loco`, `idle`, `react`, e `idle.breath`, `idle.shift`,
  `idle.alert`) são mesclados campo a campo com o padrão; `blend` e `hooks` são do lutador. Os números são presos:
  `weight` 0,4…2, `snap` 0,3…3, `over` 0…0,6, `antic`, `follow`, `arc`, `squash` e `hold` 0…1. `defineMotion` avisa no console (`console.warn`) sobre
  chave desconhecida em qualquer nível (inclusive `moves.<id>.*`, `hooks.*` e `lead` fora da lista) e não quebra.
- `moves.<id>` aceita só `weight`, `snap`, `antic`, `over`, `follow`, `lead`, `arc`, `squash`, `hold`.
- `blend`: a chave é `'<de>><para>'`, com `'*'` valendo qualquer lado (procura `de>para`, depois `*>para`, depois
  `de>*`). Categorias: `idle`, `walk`, `run`, `attack`, `cine`, `land`, `dash`, `hitstun` (qualquer estado de
  apanhar, caído ou KO), `block` (guarda e aparo), `air`; fora delas, o nome da animação. O valor é a meia-vida em
  quadros, multiplicada por `0.75 + 0.25 * weight`.
- `m45Profile(id, moveId)` devolve `M45_DEFAULTS` + perfil + `moves[moveId]`, congelado e guardado em cache.
- Poses e animações citadas no perfil (`air.*`, `loco.brake`, `idle.alert.pose`, `fid.*`) são poses e `anims` normais
  do `CHAR_DEFS.<id>`, compiladas pelo `buildRoster`. Animação `fid.*` toca como camada aditiva (diferença para a pose
  base `C.seed`, com envelope de 8 quadros na entrada e na saída) e some no quadro em que `F.anim` deixa de ser `idle`.
  Anime o gesto a partir da pose de guarda (`[0, 'ready']` … `[n, 'ready']`): o que for igual à guarda soma zero.
- Alerta: liga quando o oponente está em `st === 'attack'` a menos de `idle.alert.dist`. Na luta o oponente vem de
  `G.M.fighters`; fora dela (teste, vitrine) a vista usa `view.foe` se alguém o pendurar.
- `src/v3/view.js`, função `makeFighterView`: uma linha nova antes da do motor 4,
  `if ((eng === 4.5 || eng === 45) && typeof FighterViewV45 !== 'undefined') return new FighterViewV45(F, slot);`, e a
  seguinte passa de `eng === 4` para `eng >= 4` (sem os arquivos do 4.5, um lutador 4.5 cai no 4.0). `VIEW_FORCED`
  (regex `motor=(45|[34])`) passa a aceitar `?motor=45` (vira 4.5 no elenco inteiro, com `M45_DEFAULTS`); `--motor 4` continua forçando o 4.0, e é assim que
  se compara um lutador novo com e sem a camada.
- `src/ui/select.js` (selo do motor no cartão, perto da linha 424): `4.5` aparece como `4.5`, com cor própria
  (`#6fd3ff`); os outros continuam `N.0`.
- `src/fx/present.js`: onde hoje há `dv.impulse(e, e.dmg)`, o 4.5 precisa também dos eventos de guarda, quique no
  chão e batida na parede. Acrescente chamadas guardadas (`if (dv.onBlock) dv.onBlock(e)`, `onBounce`, `onSplat`)
  nos pontos em que esses eventos já são tratados (`block`, `groundBounce`, `wallBounce`, com a vista
  `G.views[e.slot]`). As vistas antigas não têm esses métodos: nada muda para elas. O `wallBounce` também sai para
  projétil (`e.ptype`): `onSplat` ignora esse caso.

### 2.4 A vista (`FighterViewV45`)

| método | o que faz no 4.5 |
|---|---|
| `setChar(F)` | cria as camadas, lê `m45Profile(F.char)`, resolve as poses do perfil e `m45MoveInfo(C)`; depois `super.setChar(F)` (que já dá um passo de pose) |
| `step(F, frozen)` | `live = !frozen && F.st !== 'frozen'`; troca o perfil de golpe (`m45Profile(id, F.mv)`) e, com `live`, detecta decolagem, pouso, dash, virada e o primeiro quadro depois dos ativos (dispara a passagem do ponto); depois `super.step` |
| `animTarget(F, tgt)` | golpe: `m45Spaced` + `m45ArcSample` + `m45Overlap` fora dos ativos; ar: `m45AirPose`; locomoção: a do 4.0 mais `loco.sway`, `loco.bob` e a freada; resto: `super` |
| `idlePose(out)` | pose base + `IdleLayer` (respiração, apoio, gesto, alerta) + `look.idleFn` |
| `mixPose(F, tgt)` | meia-vida pela tabela `blend` e pelo `weight`; depois `super.mixPose` |
| `addLayers(F)` | as do 4.0 (congeladas no hitstop: repete a soma do último quadro vivo) + `AnticLayer`, `OverLayer`, `ReactLayer`, virada da cabeça, pausa viva e `hooks.post` |
| `impulse(e, dmg)` | `super` + estalo e braços (`ReactLayer.hit`) + `hooks.react` |
| `onBlock(e)`, `onBounce(e)`, `onSplat(e)` | guarda, quique e parede (`onSplat` ignora `e.ptype`) |
| `skelDone(F, S, live)` | `super` + `m45Squash(S, k, eixo, pivô)` + `hooks.skel` |

### 2.5 Garantias

1. **Ativos exatos.** Com `s <= F.mf < s + a`, o alvo (`tgt`) é o do `sampleAnim` no quadro real, a contra-pose e a
   passagem valem zero e o amassar vale zero (some em 2 quadros antes do primeiro ativo). É a mesma regra do 4.0.
   *Nota de realização:* a regra vale para o alvo; o corpo desenhado conserva inércia e assenta no impacto (nota da §2.1).
2. **Cinemática.** Com `F.st === 'cine'`, só arrasto, arcos e pausa viva; nada de gesto solto, alerta nem amassar.
3. **Hitstop.** Toda mola e toda camada congelam com `live === false`, inclusive as molas aditivas do 4.0 (na vista
   4.5 elas repetem a soma do último quadro vivo; a vista 4.0 continua como está).
4. **Limites.** Amassar no máximo 14%; contra-pose no máximo 26 unidades no quadril e 18° no tronco; atraso máximo de
   3 quadros; nenhum valor não finito (teste com partida inteira).
5. **Sem acaso solto.** Gestos soltos usam gerador com semente (`rng` do `src/engine/math.js`, semente por slot e
   lutador), para as capturas saírem iguais.
6. **Custo.** No máximo 3 `sampleAnim` a mais por lutador por quadro; nada de alocação por quadro (vetores prontos no
   `setChar`). Meça com `node tools/perf.mjs` antes e depois.
7. **Nada global muda.** Nenhuma constante `K4_*`, classe ou função do 4.0 é alterada: o 4.5 só estende.

### 2.6 Como provar que os antigos não mudaram

`tests/motor45.test.mjs`:

1. `simFiles()` não contém nenhum `v45-`: a simulação não carrega o motor.
2. Para cada lutador atual, `makeFighterView` devolve a mesma classe de antes (`FighterViewV4` para `engine: 4`, e
   nunca `FighterViewV45`), com os arquivos do 4.5 carregados.
3. **Impressão digital dupla.** Dois contextos `vm`: um com as vistas até o 4.0 e outro com as do 4.0 mais os três
   `v45-*.js`. Nos dois, a mesma luta roteirizada (600 quadros, semente fixa, entradas fixas) para `monk`, `tide`,
   `destiny`, `storm` e `spark`, passando `view.step` a cada quadro. O SHA-1 dos esqueletos (`view.S`, juntas
   arredondadas a 0,001) tem de ser **igual** nos dois contextos. Sem valor gravado em arquivo: o teste compara o
   código de hoje com ele mesmo, com e sem a camada.
4. Lutador de teste criado no próprio teste (cópia do `monk` com `engine: 4.5` e um perfil cheio, como faz
   `tests/hex-moves.test.mjs`): usa `FighterViewV45`; ativos exatos (diferença zero no alvo); contra-pose diferente
   de zero no preparo e zero no primeiro ativo; passagem do ponto decai a menos de 0,5 em 30 quadros; amassar zero
   nos ativos e dentro do teto fora deles; arco: a mão, no meio de duas chaves, fica mais longe do ombro que na
   interpolação reta; arrasto: a cabeça chega depois do quadril; gesto solto começa parado e some ao andar; alerta
   liga com o oponente atacando perto; pose de ar muda com `F.vy`; hitstop congela tudo; esqueleto finito numa
   partida IA × IA inteira; `?motor=45` e `?motor=4` escolhem a classe certa.
5. `defineMotion` com chave errada avisa e não quebra; lutador 4.5 sem perfil roda com `M45_DEFAULTS`.

Além disso: `node --test` inteiro antes (linha de base) e depois, com a mesma lista de aprovados.

### 2.7 Andaime (o `motor45` deixa pronto antes da fase 1)

Para os agentes da fase 1 não disputarem os arquivos compartilhados, o `motor45` cria todos os arquivos deles como
esboços vazios e registra tudo de uma vez:

- Esboço de cada arquivo `.js` das listas da §5 (só o comentário de cabeçalho e `'use strict';`) e de cada
  `tools/scenarios-<id>.mjs` (`export default {};`). Arquivo vazio não define nada: o elenco continua o mesmo.
- `index.html`: todas as linhas de script, nesta posição (confira os números, o arquivo está em edição):
  `src/fighters/<id>.js` depois de `src/fighters/edict.js`; os quatro `src/moves/<id>*.js` depois de
  `src/moves/edict-combos.js` e antes de `src/fighters/roster.js`; `src/audio/sfx-<id>.js` depois de
  `src/audio/sfx-edict.js`; os três `v45-*.js` depois de `src/v4/kairos.js`; `draw-<id>-rig.js`, `draw-<id>.js` e
  `draw-<id>-motion.js` depois de `src/fighters/draw-edict.js`; os três `src/fx/<id>*.js` depois de
  `src/fx/edict-cine.js`; os três arquivos de cada cenário depois de `src/stages/beco.js` e antes de `src/ui/kit.js`
  (`-world`, `-art`, e o principal por último).
- `tools/scenarios.mjs`: os oito `import` (cinco lutadores, dois cenários, `motor45`) e os oito `...xScn`.
- Não entra no andaime: `ROSTER_ORDER` (`src/ui/menus.js`) e `HOME_STAGE` (`src/ui/select.js`). Um id sem lutador
  pronto quebraria a tela de seleção; isso é da integração.
- Os testes de cenário de cada arquivo `tests/stage-*.test.mjs` atuais e `tests/roster-layout.test.mjs` têm de
  continuar passando com o andaime no lugar.

---

## 3. Os cinco lutadores

### 3.0 O que já existe e o que cada novo evita

| vizinho no elenco | o que é dele | quem chega perto | como o novo se separa |
|---|---|---|---|
| `monk` Monge da Gravidade | pedras em órbita que pesam, Poço que arrasta até ele, cair para cima, supremo Horizonte de Eventos | `holy` | BlackHoly **nunca puxa** ninguém e não muda o peso de ninguém: o Horizonte só tira velocidade de quem **se afasta**. O nome "Horizonte de Eventos" já é do supremo do monge: não use em golpe |
| `scrap` Sucateira | campo que move o oponente carregado para perto ou para longe | `holy` | parado dentro do Horizonte, o oponente não sai do lugar; não há carga nem polo |
| `infernal` Carcereiro | corrente com comprimento e tensão | `holy`, `nauta` | o Horizonte não tem trava dura, é atrito para sair; o cabo da Nauta prende **ela mesma** a um ponto do chão |
| `smeu` Smeu | devora projéteis e cresce | `holy` | BlackHoly não engole projétil nem muda de tamanho |
| `drum` Mestre do Compasso | golpe no tempo da batida | `pulsar` | o Farol é **mira por ângulo**: o tiro sai para onde o feixe aponta naquele quadro, e pular ou andar muda o ângulo até o alvo |
| `spark` Faísca | inércia no chão, Embalo, patins | `nauta`, `peri`, `pulsar` | a Nauta só se move por recuo e jato, sem tração; Peri gira **em volta do oponente** numa elipse; a Pulsara é bailarina, sem patins |
| `hex` Feiticeira do Caos | levitação | `nauta` | à deriva, a direção do controle **não move** a Nauta: só golpe (recuo) e jato (combustível) |
| `ink` Mestre do Traço | fila de três tipos que vira ideograma | `astra` | Astra não tem receita: tem **distância focal**. As constelações são três níveis de um mesmo golpe |
| `jian`, `monk` | coisas em órbita em volta do lutador | `peri`, `pulsar` | em Peri quem orbita é **o próprio lutador**; os feixes da Pulsara são uma linha que gira, sem peças |
| `ninja`, `gate`, `huli` | teleporte, portais, trocas | `peri` | a passagem de Peri para as costas é um caminho contínuo pelo alto, visível e interrompível |
| `chrono`, `dream` | tempo e atraso de comando | todos | nenhum dos cinco mexe em tempo |

Entre os cinco, cada um tem um eixo só: **espaço em volta dele** (`holy`), **ângulo** (`pulsar`), **recuo** (`nauta`),
**distância** (`astra`) e **trajetória** (`peri`).

Atributos de partida (ajuste no `equilibrio`; os campos são os do `stats` do `monk`):

| | `holy` | `pulsar` | `nauta` | `astra` | `peri` |
|---|---|---|---|---|---|
| `hp` | 1040 | 960 | 1000 | 980 | 950 |
| `walkF` / `walkB` | 215 / 180 | 285 / 250 | 205 / 180 | 245 / 225 | 295 / 250 |
| `run` | 520 | 640 | 500 | 590 | 690 |
| `dashV` / `dashF` | 880 / 16 | 1020 / 14 | 900 / 15 | 960 / 15 | 1080 / 13 |
| `jumpV` / `jump2V` | 1220 / 960 | 1320 / 1080 | 1150 / 900 | 1270 / 1010 | 1340 / 1100 |
| `gravity` | 3500 | 3300 | 3350 | 3350 | 3250 |
| `weight` | 1.15 | 0.9 | 1.05 | 0.95 | 0.9 |
| plano da IA | `poke` | `zoner` | `poke` | `zoner` | `poke` |
| cenário de casa | `acrecao` | `acrecao` | `lunar` | `lunar` | `acrecao` |

Todos: `engine: 4.5`, 49 golpes (lista da §2 do `COMBOS.md`), `desc` nos especiais, no `HD` e no `X`, `desc` da
mecânica no `CHAR_DEFS` sem a palavra "motor".

---

### 3.1 `holy` — BlackHoly, o Santo do Vazio

- **short** `HOLY` · **glyph** `黑` · **prefixo** `bh` · **arma do rig** `sigil` (o núcleo: o ponto no peito onde tudo cai)
- **Conceito.** Um buraco negro que tomou forma de gente e é venerado como santo. A auréola dele é o disco de
  acreção. Ele não persegue e não puxa: quem chega perto é que não consegue mais ir embora.
- **Silhueta.** Alto, magro, curvado para a frente, como quem é dobrado pelo próprio centro. A cabeça é um **disco
  preto sem rosto**, com um anel de luz fino em volta (o anel de fótons) e a auréola inclinada, larga, cor de brasa,
  passando por trás e pela frente da cabeça. O corpo é preto com um fio de luz no contorno (stickman ao contrário:
  o traço é o brilho). No peito, o núcleo: um ponto onde o contorno afunda. Mãos longas, dedos abertos.
- **Peças físicas.**
  - Auréola: `OrbitSwarm` de 14 grãos achatado e inclinado, mais o anel desenhado; abre no golpe, acelera com a Massa.
  - Manto de matéria caindo: três `strip` de `look.cloth` saindo dos ombros e da nuca, com as **pontas atraídas para
    o núcleo** (no `step` do aparelho, some velocidade das últimas fileiras na direção do peito): o pano dele cai
    para dentro, não para baixo.
  - Estola de santo: `PhysRope` de 8 nós no pescoço, com as duas pontas dobrando para o peito.
- **Paleta.** Preto `#07060a`, fio de luz `#ffe9c4`, brasa do disco `#ff8a2a` e `#ffd27a`, violeta frio na borda
  `#6c4bd8`. `accent: '#ff8a2a'`, `glowRGB: '255,170,90'`, `smearRGB: '108,75,216'`.
- **Papel.** Brigão lento de perto. Sem puxão, com um projétil que custa caro. Ganha quando o oponente entra no
  Horizonte e gasta a vida tentando sair; perde para quem fica de longe e bate nele para evaporar a Massa.

**Mecânica: Horizonte e Massa** (estado em `src/moves/holy.js`).

- **Massa** (`F.bhMass`, 0 a 100; o round começa com 30). Ganha 6 por golpe leve ou chute que acerta, 12 por pesado,
  3 por golpe bloqueado. **Radiação Hawking:** perde 0,5 por ponto de dano que leva e 3 por segundo depois de 3
  segundos sem acertar.
- **Horizonte**: círculo no chão em volta dele, de raio `BH_R = 110 + 1.6 × massa` (110 a 270). Dentro dele, toda
  velocidade horizontal do oponente **que o afasta** de BlackHoly perde uma fração `BH_K = 0.25 + 0.004 × massa`
  (25% a 65%): andar para trás, dash para trás, pulo para trás e também o empurrão dos golpes dele. Velocidade que
  aproxima e movimento vertical ficam intactos. Parado, o oponente não se mexe. Aplicado no `afterState` dele,
  devolvendo parte do deslocamento do quadro (`O.x -= afasta × BH_K × DT`), nunca em cinemática.
- **Quem está no Horizonte não é empurrado pelo bloqueio**: o recuo do oponente ao bloquear golpe dele cai junto,
  e a pressão continua. É a força e o risco: o oponente também fica colado para punir.
- **Gastos.** `SN` e `JS` 15 de Massa; `HD` 40; `SB` gasta tudo acima de 20. `canStart` recusa sem Massa (evento
  `bhDry`, tag SEM MASSA).
- **HUD.** `look.hudDraw`: a barra de Massa como um disco que enche; `look.hudLabel`: `MASSA n`, `HORIZONTE ABERTO`
  (oponente dentro), `EVAPORANDO`, `SEM MASSA`. No palco, o Horizonte é uma elipse fina no chão, sempre visível
  (desenho próprio, sem depender do Kairos), mais forte quando o oponente está dentro.
- **Espelho.** Dois BlackHoly: cada Horizonte vale para o outro.

| comando | golpe | o que faz |
|---|---|---|
| especial | **Jato Relativístico** | 15 de Massa. Feixe fino e reto que sai do polo do disco, alcance longo, 50 de dano. O único golpe de longe |
| → + especial | **Queda Horizontal** | Ele cai de lado na direção do oponente, acelerando; dois acertos. Com 50 ou mais de Massa, armadura no avanço |
| ↓ + especial | **Acreção** | Segurar: junta Massa (22 por segundo), a auréola acelera, pó do palco espirala para ele. Vulnerável; mínimo de 20 quadros |
| ↑ + especial | **Erupção do Disco** | Anti-aéreo: o disco vira de pé e sobe. Invulnerável nos quadros 1 a 7 |
| ← + especial | **Radiação Hawking** | Solta toda a Massa acima de 20 num estouro em volta. É o **único empurrão** dele; dano 30 + 0,6 por ponto gasto |
| ↓ + pesado | **Espaguetificar** | 40 de Massa; só conecta com o oponente dentro do Horizonte. A maré estica o oponente (`bhSpag`) e solta: 96. Com 80 ou mais de Massa, não se bloqueia |
| ← + pesado | **Mão que Não Solta** | Gancho de costas da mão que traz (`pullTo: 90`) |
| no ar: especial | **Jato de Cima** | 15 de Massa. O feixe em diagonal para baixo |
| no ar: ↓ + especial | **Queda Livre** | Cai acelerando; a cratera acerta dos dois lados |
| supremo | **Ponto Sem Retorno** | `CINE.bhNoReturn`, ver abaixo |

Golpes de corpo (nomes de partida): `L1` Dedo de Maré, `L2` Palma Curva, `H` Colapso de Ombro, `HF` Peso do
Centro, `HU` Arco do Disco (lançador), `K` Joelho de Órbita, `KD` Rasteira de Sombra, `LF` Passo Dobrado, `LU` Mão
que Sobe, `LD` Toque no Chão, `LB` Costas da Mão, `KF` Calcanhar Pesado, `KU` Joelho Fundo, `KB` Coice Curvo, `JL`
Palma Caída, `JK` Pé em Arco, `JH` Martelo de Massa, `JLD` Dedo que Desce, `JHD` Queda de Núcleo, `JKD` Pisão Curvo.

**Dez combos fluidos** (em todos, o oponente termina **perto**: o último golpe usa `gb` ou quique curto, nunca arremesso longo, fora o `LCF`).

| id | nome | coreografia |
|---|---|---|
| `LC` | Três Marés | Duas palmas; na terceira o peito dele afunda e o oponente é dobrado para dentro e solto de volta no lugar |
| `LCF` | Passo que Dobra o Chão | Anda três passos e o chão encolhe sob o oponente a cada passo; o ombro fecha (o único com `wb`) |
| `LCD` | Poeira de Estrela | Mão no chão: o pó sobe em espiral em volta dos tornozelos do oponente, dois acertos baixos, e a palma crava |
| `LCU` | Disco de Pé | A auréola vira na vertical e vira uma roda que leva o oponente para cima; ele sobe por dentro dela e desce martelando |
| `LCB` | Volta pelo Lado Escuro | Ele encolhe até virar um ponto (`vis: 0`), reaparece atrás (`crossUp`) e o oponente é esticado de volta por onde ele passou |
| `KC` | Auréola Girante | Cinco chutes baixos e curtos; a auréola desce até a cintura e bate junto, como um bambolê de brasa |
| `KCF` | Lente | Chute que empurra; a imagem do oponente dobra em arco em volta dele (dois reflexos) e os três chutes pegam "os três" |
| `KCD` | Maré Baixa | Rasteira; o oponente fica deitado e esticado no chão em direção a ele (`bhSpag`) e o calcanhar desce |
| `KCU` | Fora do Plano | Joelho que lança; os dois sobem na coluna do jato polar e ele desce com os dois pés |
| `KCB` | Órbita Capturada | Giro; o oponente dá meia volta em torno dele, rente ao corpo, e sai do outro lado com o coice (termina do outro lado) |

**Supremo: Ponto Sem Retorno** (`CINE.bhNoReturn`, 320 quadros, eventos `bhX*`). A auréola abre até a largura do
palco; a luz do cenário dobra para ele (`Kairos.wave` negativo, `chroma`); o oponente perde o chão e entra em espiral,
cada volta mais esticado (`bhSpiral`, quatro acertos: 24, 26, 28, 30); cruza o anel de fótons e a tela fica **preta
com um anel de luz só** (`impactFrame` preto e brasa, 4 quadros), sem som; silêncio de 20 quadros; a Radiação Hawking
cospe o oponente de volta, branco e fino (final 162, `gb`). Total 270, mais 0,4 por ponto de Massa (até 40). Termina
com 20 de Massa.

**Movimento (perfil 4.5).** `weight: 1.5`, `lead: 'chest'`, `follow: 0.9`, `antic: 0.7`, `snap: 1.3`, `arc: 0.5`,
`squash: 0.4`.
- Tudo começa no peito. O núcleo anda primeiro, a coluna segue, braços e cabeça chegam atrasados e passam do ponto
  **para dentro** (espiral de volta ao peito), nunca para fora.
- Preparo lento, soltura de uma vez (colapso), recuperação em espiral.
- Parado: curvado, as mãos pendem e são puxadas de leve para o núcleo a cada respiração; a auréola precessa. Gestos
  soltos: endireitar a auréola com dois dedos (`fid.bhHalo`); a cabeça inclina como quem escuta (`fid.bhNeck`).
- Andar: ele não pisa, **arrasta**; o pé desliza como se o chão viesse até ele (`loco.sway` baixo, `bob` quase zero).
- Ar: ápice longo e parado (`apexV` alto), queda que acelera na pose.
- Apanhando: amassa em direção ao peito; a auréola perde grãos (`OrbitSwarm.kick`).
- Poses assinatura: `bhReady` (curvado, mãos pendentes), `bhCollapse` (o corpo todo dobrado no núcleo, 1 quadro antes
  do `H`), `bhBless` (mão erguida em bênção, vitória), `bhAlert`, e a reação `bhSpag` em `GENERIC_ANIMS`.

**Som (`sfx-holy.js`).** Grave que **sobe ao contrário** (ataque lento, corte seco), sub-grave no impacto, silêncio
súbito antes dos golpes grandes, coro grave de uma nota. `bhTap`, `bhPalm`, `bhHeavy`, `bhJet`, `bhFall`,
`bhAccrete`, `bhErupt`, `bhHawking`, `bhSpag`, `bhDry`, `bhHorizonIn`, `bhHorizonOut`, `bhHalo`, `bhXOpen`,
`bhXSpiral`, `bhXCross`, `bhXSilence`, `bhXSpit`.

**Cuidados.** Nenhum golpe com `pull` de longe; `pullTo` só no `HB` e nos combos, de perto. Não mexa em `gravity`
nem em velocidade de passo do oponente (isso é o lastro do monge). O Horizonte não age em `hitstun` causado por
**outro** lutador (só existe um oponente, mas o espelho precisa disso), nem em cinemática. A IA dos outros não
conhece o Horizonte: meça no `equilibrio` e, se ele passar de 65%, baixe `BH_K` antes de mexer em dano.

---

### 3.2 `pulsar` — Pulsara, a Estrela Giratória

- **short** `PULSARA` · **glyph** `脈` · **prefixo** `pls` · **arma do rig** nenhuma (`weapon: null`)
- **Conceito.** Uma estrela de nêutrons que dança. Pequena, densa, sempre girando. Dois feixes de luz saem dela em
  direções opostas e varrem o palco como um farol. Ela não mira com a mão: mira com a volta.
- **Silhueta.** Baixa e compacta, pernas longas, sempre na meia-ponta. Cabeça pequena e redonda, branca-azulada.
  Da cabeça saem **duas fitas de luz** opostas, compridas, que marcam o eixo. Na cintura, um saiote curto e duro em
  forma de anel (o campo magnético), que abre como prato quando ela gira.
- **Peças físicas.** As duas fitas: `PhysRope` de 10 nós, leves (`grav` 300), que enrolam nela nas piruetas e
  chicoteiam ao parar. Saiote: `look.cloth` `waist` curta, `flare` alto, quase sem gravidade. Faixas dos tornozelos:
  duas `strip` curtas.
- **Paleta.** Branco-azulado `#dff4ff`, ciano `#39c8ff`, magenta do campo `#d94bd0`, tinta `#101622`.
  `accent: '#39c8ff'`, `glowRGB: '120,210,255'`, `smearRGB: '217,75,208'`.
- **Papel.** Atiradora de média distância que precisa se posicionar. Leve, rápida, frágil. Ganha quando acerta a
  volta; perde quando apanha e o giro cai.

**Mecânica: o Farol** (estado em `src/moves/pulsar.js`).

- **Ângulo** (`F.plsAng`, graus, cresce todo quadro) e **Giro** (`F.plsGiro`, 0 a 5; o round começa com 1). A volta
  inteira leva `150 − 18 × giro` quadros (150 no giro 0, 60 no giro 5). São **dois feixes opostos**: sempre há um na
  metade da frente dela.
- **O feixe é só luz**: uma linha fina atravessando o palco, que não acerta ninguém. Serve para os dois jogadores
  lerem para onde o próximo tiro vai.
- **O tiro sai no ângulo do feixe.** `SN` e `JS` disparam o **Pulso** na direção do feixe da frente **naquele
  quadro**: pode sair reto, para cima (anti-aéreo), ou para baixo (bate no chão e **ricocheteia uma vez**). Andar,
  pular e esperar mudam o ângulo até o alvo: a mira é posição mais espera.
- **Giro sobe** 1 por especial que acerta e 1 por combo fluido fechado. **Cai** 1 quando ela leva golpe pesado ou é
  derrubada, e 1 a cada 6 segundos sem acertar.
- **Recolher os Braços** (`SD`, segurar): enquanto segura e por mais 60 quadros, a volta roda no dobro da velocidade.
- **Glitch** (`SB`, custa 2 de Giro): o feixe salta e aponta direto para o oponente; por 30 quadros ele acompanha.
  Recarga 90.
- **Magnetar** (`HD`, só com Giro 5): por uma volta inteira os dois feixes **acertam** (40 por passagem, no máximo
  duas no mesmo alvo). O Giro volta para 1.
- **HUD.** `look.hudDraw`: um mostrador redondo com os dois ponteiros e cinco pontos de Giro; uma marca mostra a
  direção do oponente, e acende quando o feixe passa por ela. `look.hudLabel`: `GIRO n/5`, `NA MIRA`, `MAGNETAR`,
  `SEM GIRO`.

| comando | golpe | o que faz |
|---|---|---|
| especial | **Pulso** | Dispara na direção do feixe da frente. 46; ricocheteia uma vez no chão |
| → + especial | **Pirueta Viajante** | Avança girando, três acertos; o último vale 1 de Giro |
| ↓ + especial | **Recolher os Braços** | Segurar: a volta roda no dobro. Vulnerável |
| ↑ + especial | **Farol a Pino** | Coluna de luz para cima, fixa (não depende do feixe). Invulnerável nos quadros 1 a 6 |
| ← + especial | **Glitch** | 2 de Giro: o feixe pula para o oponente e o segue por 30 quadros |
| ↓ + pesado | **Magnetar** | Giro 5: os feixes acertam por uma volta |
| ← + pesado | **Arabesque de Costas** | A perna de trás sobe em arco e traz (`pullTo: 96`) |
| no ar: especial | **Pulso do Alto** | O mesmo tiro, no ar |
| no ar: ↓ + especial | **Pião** | Desce de ponta girando como broca; quica no acerto |
| supremo | **Rajada de Milissegundo** | `CINE.plsBurst` |

Golpes de corpo (nomes de partida): `L1` Ponta de Dedo, `L2` Cotovelo em Volta, `H` Grand Battement, `HF` Jeté,
`HU` Relevé que Lança, `K` Fouetté, `KD` Varrida em Plié, `LF` Chassé, `LU` Braço em Coroa, `LD` Toque de Ponta,
`LB` Meia Pirueta, `KF` Tesoura, `KU` Joelho em Passé, `KB` Coice em Attitude, `JL` Mão no Eixo, `JK` Tesoura no
Ar, `JH` Queda em Espiral, `JLD` Ponta que Desce, `JHD` Broca, `JKD` Pé de Compasso.

**Dez combos fluidos** (todos giram; a diferença está em **qual eixo** gira).

| id | nome | coreografia |
|---|---|---|
| `LC` | Três Voltas | Tapa, tapa de costas, e a terceira volta com os dois braços abertos: as fitas batem junto |
| `LCF` | Diagonal | Cruza o palco em piruetas encadeadas (chaînés), um toque por volta, e fecha no jeté |
| `LCD` | Compasso | Uma perna fica de eixo e a outra risca um círculo inteiro no chão, duas vezes; a mão crava |
| `LCU` | Hélice | Sobe girando no eixo vertical com o oponente no braço, três acertos, e solta para baixo |
| `LCB` | Troca de Polo | Gira por baixo do braço do oponente; as fitas enrolam nele, ela sai nas costas e puxa: ele gira como pião |
| `KC` | Trinta e Dois | Fouettés no lugar: cinco chutes, cada um mais rápido que o anterior (braços fechando) |
| `KCF` | Grand Jeté | Chute que empurra, corrida de dois passos e o espacate no ar: a perna da frente acerta no alto do salto e joga na parede (`wb`) |
| `KCD` | Pião Deitado | Rasteira, e ela gira deitada de lado, as pernas como pás, três acertos baixos |
| `KCU` | Eixo Inclinado | Joelho que lança; ela gira de cabeça para baixo no ar, as pernas em hélice, e crava |
| `KCB` | Pas de Deux | Pega a mão do oponente, gira com ele uma volta (os dois em torno do centro comum) e solta para o outro lado |

**Supremo: Rajada de Milissegundo** (`CINE.plsBurst`, 300 quadros, eventos `plsX*`). Ela fecha os braços e a volta
cai de 60 quadros para 4; os feixes viram um disco piscando; o palco pisca com ela (`Kairos.bloom`, luzes); doze
varridas em seis acertos (18 cada); o corpo dela vira um ponto branco; um último feixe, largo, atravessa a tela
(`impactFrame` branco e ciano); final 162. Total 270. Termina com Giro 3.

**Movimento (perfil 4.5).** `weight: 0.7`, `snap: 1.5`, `over: 0.55`, `follow: 0.7`, `lead: 'hip'`, `arc: 1`,
`squash: 0.6`.
- **Momento angular.** Braço aberto, giro lento; braço fechado, giro rápido. Toda pirueta fecha os braços no meio e
  abre para frear.
- **Cabeça que marca** (spotting): a cabeça fica olhando o oponente e vira por último, num estalo (`hooks.post`
  segura `hd` e solta).
- Parado: na meia-ponta, pulsando no ritmo da volta; uma perna troca com a outra. Gestos soltos: uma pirueta curta no
  lugar (`fid.plsTurn`), ajeitar a fita (`fid.plsRibbon`).
- Paradas com passagem do ponto grande: os braços e as fitas continuam e voltam.
- Plié antes de todo pulo (amassa), ponta esticada na subida (estica).
- Poses assinatura: `plsReady` (quinta posição, um braço em arco), `plsArabesque`, `plsClosed` (braços cruzados no
  peito, girando), `plsAttitude`, `plsBow` (reverência, vitória).

**Som (`sfx-pulsar.js`).** Tique de metrônomo cujo tom sobe com o Giro, estalos de rádio, chiado curto a cada
passagem do feixe pelo oponente (baixo, sem irritar), sino fino nos acertos. `plsTick`, `plsPulse`, `plsRicochet`,
`plsTurn`, `plsRibbon`, `plsSpinUp`, `plsGlitch`, `plsMagnetar`, `plsSweep`, `plsColumn`, `plsDrill`, `plsGiroUp`,
`plsGiroDown`, `plsXWind`, `plsXStrobe`, `plsXPoint`, `plsXBeam`.

**Cuidados.** Nada de janela de tempo que dê bônus de dano (isso é o `drum`): o tiro apenas sai para onde o feixe
aponta. O ângulo é estado da simulação e anda por `M.frame`, não por relógio da vista. O feixe desenhado lê o mesmo
`F.plsAng`. Com `stepFighterTimed` rodando o `onTick` zero ou duas vezes, o ângulo não pode dessincronizar: calcule
por quadro de início e velocidade, não por soma.

---

### 3.3 `nauta` — Nauta, a Astronauta à Deriva

- **short** `NAUTA` · **glyph** `宙` · **prefixo** `nau` · **arma do rig** nenhuma
- **Conceito.** Uma astronauta que perdeu a nave e ficou com o traje, as botas magnéticas e um cabo. No vácuo não há
  onde se apoiar: para ir para um lado, ela tem de empurrar alguma coisa para o outro.
- **Silhueta.** Capacete **redondo e grande**, visor dourado com um reflexo, mochila quadrada nas costas com uma
  antena curta, luvas e botas grossas (juntas largas em membros finos). Baixa e arredondada. Um cabo sai da mochila.
- **Peças físicas.** O cabo: `PhysRope` de 14 nós, da mochila até a **âncora** (um pino no chão) quando ela está à
  deriva, ou enrolado no cinto quando não. Antena: mola. Duas tiras de velcro soltas (`strip`) no braço e na coxa.
  Sopros de gás dos jatos (partículas).
- **Paleta.** Branco de traje `#eef0f2`, laranja de segurança `#ff6a1f`, dourado do visor `#e9b84a`, cinza `#8a93a0`,
  tinta `#14161c`. `accent: '#ff6a1f'`, `glowRGB: '255,150,80'`, `smearRGB: '233,184,74'`.
- **Papel.** Dois modos. Com as botas travadas, lutadora firme e lenta. À deriva, móvel e imprevisível, mas presa ao
  combustível e ao cabo.

**Mecânica: Ação e Reação** (estado em `src/moves/nauta.js`).

- **Botas travadas** (padrão): lutadora normal, passo lento, pulo baixo, golpes **sem recuo**.
- **À deriva** (`↓ + especial` solta as botas; de novo, trava): crava a âncora no chão onde ela está
  (`F.nauAnchor`) e passa a flutuar. Gravidade dela a 12%, arrasto baixo (a velocidade quase não morre), teto em
  `y = −420`, quique macio nas paredes. **A direção do controle não a move.**
- **Recuo.** À deriva, todo golpe a empurra para o lado contrário do golpe: leve 180 u/s, chute 260, pesado 420,
  na direção oposta à linha do ombro à mão (ou do quadril ao pé). É assim que ela anda.
- **Combustível** (`F.nauFuel`, 0 a 100). Travada no chão, recarrega 14 por segundo. Jatos gastam: os especiais à
  deriva são empurrões em oito direções (`JS` + direção, 12 cada), o pulo duplo é um sopro (8). Sem combustível,
  só o recuo dos golpes a move, e ela desce devagar.
- **Cabo** (comprimento 520): esticado, não deixa passar e ela balança como pêndulo. `← + especial` **Recolher o
  Cabo** a puxa de volta até a âncora em linha reta, acertando o que estiver no caminho; no fim, as botas travam.
  Recarga 100.
- **Volta ao chão**: `↓ + especial`, cabo recolhido, ou golpe pesado levado (as botas travam ao tocar o chão).
- **HUD.** `look.hudDraw`: manômetro de combustível, luz das botas (verde travada, laranja solta) e o comprimento do
  cabo. `look.hudLabel`: `BOTAS TRAVADAS`, `À DERIVA`, `SEM COMBUSTÍVEL`, `CABO NO FIM`.

| comando | golpe | o que faz |
|---|---|---|
| especial | **Jato de Manobra** | Cone curto de gás para a frente que empurra o oponente (10 de combustível). À deriva, joga ela para trás |
| → + especial | **Empurrão de Reação** | Investida de ombro com os jatos das costas (15) |
| ↓ + especial | **Soltar / Travar as Botas** | Troca de modo; crava ou recolhe a âncora |
| ↑ + especial | **Decolagem** | Sobe reto no jato das botas (10), anti-aéreo. Segurando, chega no alto já à deriva |
| ← + especial | **Recolher o Cabo** | À deriva: volta à âncora acertando no caminho. Travada: lança o gancho do cabo e traz o oponente um passo (`pullTo: 110`) |
| ↓ + pesado | **Martelo de Inércia** | Travada: os dois punhos de cima. À deriva: ela gira o corpo inteiro e bate com as botas; o recuo a joga longe |
| ← + pesado | **Cotovelo de Mochila** | Gira e bate com a mochila |
| no ar: especial | **Jato em Oito Direções** | À deriva: empurrão na direção contrária à segurada; o gás acerta de perto |
| no ar: ↓ + especial | **Botas Primeiro** | Liga os ímãs no ar e despenca; trava ao pousar, com tremor |
| supremo | **Reentrada** | `CINE.nauReentry` |

Golpes de corpo (nomes de partida): `L1` Luva Curta, `L2` Antebraço, `H` Soco de Traje, `HF` Ombro de Traje, `HU`
Capacetada (lançador), `K` Bota Reta, `KD` Rasteira de Ímã, `LF` Passo Travado, `LU` Luva para Cima, `LD` Toque de
Bota, `LB` Costas da Luva, `KF` Bota Dupla, `KU` Joelho de Traje, `KB` Coice de Mochila, `JL` Braçada, `JK` Pedalada,
`JH` Machado de Braços, `JLD` Luva que Desce, `JHD` Queda de Traje, `JKD` Bota de Ponta.

**Dez combos fluidos.**

| id | nome | coreografia |
|---|---|---|
| `LC` | Um, Dois, Recuo | Dois socos travada; no terceiro ela solta as botas, o soco a joga para trás e o cabo a traz de volta com os dois pés |
| `LCF` | Passo Magnético | Avança batendo o chão: cada bota trava com um estalo e cada estalo é um soco; o ombro fecha (`wb`) |
| `LCD` | Poeira Parada | Soca o chão; a poeira sobe e **fica** no ar; dois acertos baixos por dentro dela e a luva crava |
| `LCU` | Sem Chão | Capacetada que lança; os dois sobem sem peso, ela gira em volta do próprio centro batendo, e desce com as botas ligadas |
| `LCB` | Volta do Cabo | Laça o oponente com o cabo, dá a volta nele flutuando (`crossUp`) e puxa: ele gira e sai para o outro lado |
| `KC` | Pedalada no Vácuo | Cinco chutes; a cada chute ela recua um palmo e o jato das costas a devolve |
| `KCF` | Terceira Lei | Chuta com os dois pés: o oponente vai para um lado, ela para o outro até o fim do cabo, que estica e a atira de volta num chute só (`wb`) |
| `KCD` | Âncora | Rasteira; crava a âncora no chão ao lado dele e pisa em cima |
| `KCU` | Jato Vertical | Joelho que lança, sobe no jato das botas com dois chutes e desce de botas primeiro |
| `KCB` | Cambalhota Lenta | Rasteira, cambalhota em câmera lenta por cima dele (o corpo gira inteiro, o cabo desenha o arco), trava atrás e dá o coice |

**Supremo: Reentrada** (`CINE.nauReentry`, 330 quadros, eventos `nauX*`). Ela laça o oponente com o cabo e liga
tudo; os dois sobem e saem da tela; corte para o alto: a curva do planeta embaixo, os dois pequenos, o som abafado
(só a respiração no capacete, três acertos: 24, 26, 28); ela aponta para baixo; a queda vira fogo (plasma laranja em
volta dos dois, `Kairos.grade` quente, `blur`); cratera no palco (`impactFrame` branco e laranja); final 192. Total
270. Ela se levanta da cratera, bate a poeira do visor. Termina travada e com o combustível cheio.

**Movimento (perfil 4.5).** Dois perfis no mesmo `defineMotion`, trocados em `hooks.pre` por `F.nauDrift`:
travada `weight: 1.4`, `snap: 1.4`, `squash: 0.7`; à deriva `weight: 0.6`, `snap: 0.7`, `over: 0.6`, `follow: 1`,
`hold: 1`.
- **Travada:** os pés não saem do lugar e o corpo balança a partir do tornozelo, como alga. O passo tem três tempos:
  descola (antecipação), voa, **estala** no chão (amassa no estalo). O 4.5 precisa disso no `loco`.
- **À deriva:** nada para de uma vez. Entra devagar, sai devagar, passa do ponto e volta. Quando o braço vai, o
  tronco **gira para o outro lado** (ação e reação na própria pose, em `hooks.post` sobre `rot` e `ln`).
- Apanhando à deriva: gira em torno do centro de massa e se endireita com dois sopros.
- Parado travada: confere o manômetro no pulso (`fid.nauGauge`), bate no capacete (`fid.nauTap`). À deriva: boia,
  gira devagar e corrige com sopros.
- O cabo é o arrasto dela: sempre chega depois.
- Poses assinatura: `nauReady` (joelhos dobrados, braços abertos de quem se equilibra), `nauDrift` (encolhida,
  boiando), `nauClunk` (bota travando), `nauThumb` (polegar para cima, vitória), `nauAlert`.

**Som (`sfx-nauta.js`).** Tudo **abafado** (passa-baixas), como ouvido por dentro do traje: respiração, bipes de
rádio, sopro de gás, estalo metálico das botas, o cabo zunindo. `nauTap`, `nauGlove`, `nauBoot`, `nauClunk`,
`nauUnlock`, `nauPuff`, `nauJet`, `nauCable`, `nauReel`, `nauTaut`, `nauAnchor`, `nauDry`, `nauBeep`, `nauBreath`,
`nauXLaunch`, `nauXOrbit`, `nauXBurn`, `nauXCrater`.

**Cuidados.** À deriva ela é `air` com a gravidade corrigida no mesmo quadro (veja `trcHoldOn` do Mestre do Traço e
o `afterState` da Faísca): nada de editar o motor. O recuo não se aplica travada. O oponente tem de alcançá-la: o
teto de 420 fica dentro do pulo duplo com golpe aéreo. A IA dela precisa saber voltar ao chão sem combustível.

---

### 3.4 `astra` — Astra, a Cartógrafa do Céu

- **short** `ASTRA` · **glyph** `星` · **prefixo** `ast` · **arma do rig** `bo` curto (`spearLen: 120`), desenhado como **luneta de latão**
- **Conceito.** Uma astrônoma que mede o céu e leva a medida para a luta. A luneta dela tem foco: o golpe que acerta
  na distância certa sai nítido; fora dela, sai borrado.
- **Silhueta.** Chapéu cônico alto com a ponta dobrada e aba larga, capa curta azul-noite pontilhada de estrelas
  (as estrelas da capa são pontos claros que acendem), a luneta em uma mão e um sextante pendurado no cinto. Magra,
  ereta, um pé à frente como quem aponta.
- **Peças físicas.** Capa: `look.cloth` `cape`. Ponta do chapéu: `PhysRope` curta de 5 nós com um pingente de
  estrela. Sextante no cinto: pêndulo de mola. A luneta **estica e recolhe** em três gomos (desenho próprio em
  `draw-astra.js` lendo a velocidade da ponta: é o amassar e esticar da arma).
- **Paleta.** Azul-noite `#1b2450`, latão `#c79a3b`, branco de estrela `#fff6d8`, vinho `#7a2740`. `accent:
  '#c79a3b'`, `glowRGB: '255,236,170'`, `smearRGB: '90,120,255'`. A capa escura leva barra clara e contorno.
- **Papel.** Controle de espaço por precisão. Alcance médio e longo, dano alto só no foco. Ganha quando mantém o
  oponente na distância escolhida; perde quando ele entra por dentro do foco ou fica mudando de distância.

**Mecânica: Foco e Exposição** (estado em `src/moves/astra.js`).

- **Foco** (`F.astFocus`: 0 perto = 140, 1 médio = 300, 2 longe = 520; o round começa no médio). `↓ + especial`
  **Ajustar o Foco** passa para o seguinte (20 quadros); com ← ou → segurado, escolhe o anterior ou o próximo.
- **Nítido.** Golpe dela que acerta com o oponente a até 45 da distância focal (medida entre os centros no quadro do
  contato) é **nítido**: dano ×1,3, 4 quadros a mais de atordoamento, evento `astSharp` e 1 de **Exposição**.
  Fora do foco é **borrado**: dano ×0,85. Bloqueado nítido rende meia Exposição (a cada dois).
- **O foco vale para tudo**: corpo a corpo, luneta e projéteis (a distância é a do momento do acerto).
- **Exposição** (`F.astExpo`, 0 a 3). Gasta em `← + especial` **Traçar a Constelação**, com um nível por ponto:
  1 **Cruzeiro do Sul** (quatro estrelas acendem em cruz sobre o oponente, onde ele estiver: quatro acertos curtos
  que seguram no lugar); 2 **Escorpião** (a cauda sai do chão **atrás** do oponente e ferroa de baixo: lança);
  3 **Órion** (três estrelas em linha atravessam o palco na altura do peito e a flecha vem depois: parede de dano,
  quique na parede). Sem Exposição, sai a **Estrela Solta** (um ponto fraco e reto).
- A Exposição se perde aos poucos: 1 ponto a cada 8 segundos sem acerto nítido.
- **HUD.** No chão, um arco fino marca a distância focal dos dois lados dela (desenho próprio, visível para os
  dois). `look.hudDraw`: três lentes (a ativa acesa) e três estrelas de Exposição. `look.hudLabel`: `FOCO PERTO`,
  `FOCO MÉDIO`, `FOCO LONGE`, `NÍTIDO`, `ÓRION PRONTO`.

| comando | golpe | o que faz |
|---|---|---|
| especial | **Estrela Guia** | Projétil reto e rápido, 38. Nítido se acertar na distância focal |
| → + especial | **Estocada de Luneta** | A luneta abre os três gomos: alcance 300, dois acertos |
| ↓ + especial | **Ajustar o Foco** | Troca a lente (20 quadros) |
| ↑ + especial | **Zênite** | Risco vertical de luz com a luneta, anti-aéreo, invulnerável nos quadros 1 a 6 |
| ← + especial | **Traçar a Constelação** | Gasta a Exposição: Cruzeiro do Sul, Escorpião ou Órion |
| ↓ + pesado | **Paralaxe** | Passo curto para trás e golpe longo: ela recua 90 e bate onde estava. Serve para pôr o oponente no foco |
| ← + pesado | **Gancho de Sextante** | O arco do sextante engancha e traz (`pullTo: 140`, a distância do foco perto) |
| no ar: especial | **Estrela Cadente** | Projétil em diagonal para baixo |
| no ar: ↓ + especial | **Eclipse** | Abre a capa e desce devagar por um instante; a barra da capa acerta em volta |
| supremo | **Carta Celeste** | `CINE.astChart` |

Golpes de corpo (nomes de partida): `L1` Ponta de Latão, `L2` Cabo de Luneta, `H` Arco Meridiano, `HF` Linha de
Visada, `HU` Ascensão Reta (lançador), `K` Passo de Compasso, `KD` Rasteira de Capa, `LF` Mira, `LU` Aba do Chapéu,
`LD` Toque no Horizonte, `LB` Volta de Capa, `KF` Chute de Esquadro, `KU` Joelho de Azimute, `KB` Calcanhar de
Capa, `JL` Ponta no Ar, `JK` Passo no Céu, `JH` Queda do Meridiano, `JLD` Ponto Cardeal, `JHD` Prumo, `JKD` Compasso
Fechado.

**Dez combos fluidos** (cada um desenha uma figura de linhas e pontos no ar; o último golpe é sempre na distância focal ativa).

| id | nome | coreografia |
|---|---|---|
| `LC` | Três Marias | Três estocadas em linha, e três estrelas ficam acesas onde a ponta bateu |
| `LCF` | Linha de Visada | Avança com a luneta no olho, quatro toques; no quinto ela abre os gomos e empurra até o foco (`wb`) |
| `LCD` | Horizonte | Risca uma linha de luz no chão sob o oponente, dois acertos baixos; a linha sobe e o derruba |
| `LCU` | Estrela Polar | Lança, sobe apontando uma estrela fixa no alto; os dois giram em volta dela e ela crava |
| `LCB` | Lado Oculto | Abre a capa na frente do oponente (some atrás dela, `vis: 0`), sai pelas costas (`crossUp`) e estoca por dentro da capa |
| `KC` | Rosa dos Ventos | Cinco chutes, cada um num ponto cardeal; a rosa fica desenhada no chão |
| `KCF` | Trânsito | Chute que empurra; ela passa pela frente do oponente como um planeta diante do sol (a sombra dela cruza o corpo dele) e chuta ao sair do outro lado da passagem (`wb`) |
| `KCD` | Nadir | Rasteira; a luneta aponta para baixo e a estrela sobe do chão por baixo dele |
| `KCU` | Chuva de Perseidas | Joelho que lança; riscos de luz descem em diagonal a cada chute e o último o crava |
| `KCB` | Retrógrado | Chute, ela anda **para trás** em arco por cima dele (o laço do planeta retrógrado desenhado no ar) e cai do outro lado |

**Supremo: Carta Celeste** (`CINE.astChart`, 320 quadros, eventos `astX*`). Ela crava a luneta no chão como tripé e
abre a capa: o céu do cenário escurece só no alto e a capa vira o mapa; ela aponta, uma a uma, estrelas em volta do
oponente (cinco acertos: 20, 22, 24, 26, 28) e as linhas vão ligando; a figura fecha numa constelação inteira com a
silhueta de uma **onça** em pontos de luz (céu do Brasil: a onça pulando sobre o Cruzeiro); a onça desce e atravessa
o oponente (`impactFrame` azul-noite e latão); final 150. Total 270, e a Exposição volta cheia.

**Movimento (perfil 4.5).** `weight: 0.9`, `snap: 1.6`, `antic: 0.6`, `over: 0.2`, `follow: 0.5`, `lead: 'hand'`,
`arc: 0.4`, `hold: 0.8`.
- **Precisão.** A mão puxa e o corpo segue (`lead: 'hand'`). Linhas retas nas estocadas (`arc` baixo nelas), arcos
  largos só na capa e nos chutes. Pouca passagem do ponto: ela **para onde mira**, e a pausa viva segura a pose.
- **A mira é a antecipação**: antes de todo golpe longo ela leva a luneta ao olho por dois ou três quadros.
- A capa e a ponta do chapéu fazem o arrasto que o corpo não faz.
- Parado: pesa a luneta na mão, olha para cima. Gestos soltos: mede o oponente com o sextante (`fid.astMeasure`),
  ajeita o chapéu (`fid.astHat`), gira o gomo do foco (`fid.astLens`).
- Trocar de foco é uma pose inteira (`astFocus0/1/2`): perto encolhida e baixa, médio ereta, longe esticada na ponta
  do pé com a luneta toda aberta. A pose de parado muda com o foco, e o jogador lê o foco pela silhueta.
- Poses assinatura: `astReady`, `astSight` (luneta no olho), `astPoint` (braço esticado para o céu), `astBow`
  (chapéu no peito, vitória).

**Som (`sfx-astra.js`).** Latão e vidro: clique de lente, gomo deslizando, sino de cristal no acerto nítido, baque
surdo no borrado, cordas agudas nas constelações. `astTap`, `astBrass`, `astExtend`, `astLens`, `astSharp`,
`astBlur`, `astStar`, `astCross`, `astScorpion`, `astOrion`, `astLoose`, `astCape`, `astZenith`, `astXPlant`,
`astXPoint`, `astXLink`, `astXJaguar`.

**Cuidados.** Não é fila nem receita (isso é do `ink`): só um número de Exposição e três níveis. A faixa nítida é
medida no contato, por estado da simulação. `rig.weapon: 'bo'` desenha o bastão de bambu do Monge do Vento: confira
em `src/fighters/draw.js` como desligar o desenho padrão pelo `look` e desenhe a luneta em `draw-astra.js` (a
Magistrada, `edict`, já resolveu isso com a vara). O borrado não pode punir tanto que ninguém bata fora do foco: se
o `equilibrio` der menos de 40%, suba o borrado para ×0,9.

---

### 3.5 `peri` — Peri, o Cometa

- **short** `PERI` · **glyph** `彗` · **prefixo** `cmt` · **arma do rig** nenhuma
- **Conceito.** Um cometa em forma de corredor. O oponente é o sol dele: Peri não fica parado na frente, ele **dá a
  volta**. Passa rente, some pelo alto e volta pelo outro lado.
- **Silhueta.** Corredor magro, sempre inclinado para a frente. A cabeça é um **núcleo de gelo facetado** (polígono
  irregular, não círculo), com um brilho em volta. Duas caudas saem da nuca e **apontam sempre para longe do
  oponente**: a de poeira, larga, curva e amarelada, e a de íons, fina, reta e azul. Canelas enfaixadas, descalço.
- **Peças físicas.** Cauda de poeira: `look.cloth` `strip` longa (ou `PhysRope` desenhada como fita larga). Cauda de
  íons: `PhysRope` de 12 nós, dura. No `step` do aparelho, um "vento solar" empurra as duas na direção contrária ao
  oponente. Lascas de gelo soltas em volta da cabeça (`OrbitSwarm` de 5, raio curto).
- **Paleta.** Gelo `#d8f1ff`, azul de íon `#4aa8ff`, poeira `#f1d79a`, rocha escura `#1a1c22`. `accent: '#4aa8ff'`,
  `glowRGB: '160,220,255'`, `smearRGB: '241,215,154'`.
- **Papel.** O mais móvel dos cinco. Ataca pelas costas e pelo alto, dano baixo por golpe, pouca vida. Ganha quando
  o oponente não acompanha a volta; perde quando é pego no meio da órbita, que é um caminho previsível.

**Mecânica: Órbita** (estado em `src/moves/peri.js`).

- **Entrar em órbita** (`↓ + especial`, a até 320 do oponente): Peri deixa o chão e passa a girar **em volta do
  oponente** numa elipse: raio horizontal igual à distância de entrada (entre 150 e 260), raio vertical 80% disso,
  passando por cima da cabeça. O centro acompanha o oponente. A posição dele é calculada pelo ângulo
  (`F.cmtTheta`), não por velocidade.
- **Segunda lei de Kepler.** A velocidade angular é alta perto do chão (os dois lados, o **periélio**) e baixa no
  alto (o **afélio**): `ω = ω0 × (1 + 0.6 × cos(2θ))`. No alto ele quase para: é onde é pego.
- **Fôlego de órbita** (`F.cmtLap`, 0 a 100): uma volta e um quarto gasta tudo. No chão, fora de órbita, recarrega
  25 por segundo. Acabou, ele cai onde estiver.
- **Em órbita** ele usa os golpes aéreos (`JL`, `JK`, `JH` e os de ↓), que saem na direção tangente. Sair:
  - **Estilingue** (soltar o especial, ou `especial` de novo): sai pela tangente com a velocidade que tinha. O
    primeiro golpe em até 40 quadros ganha dano conforme a velocidade de saída (de +0% no afélio a +35% no
    periélio). Solto no periélio, é uma rasante que cruza o oponente; solto no alto, é um mergulho.
  - Levar qualquer golpe quebra a órbita (ele cai em `juggle`).
  - O oponente que **bloqueia** olhando para o lado certo bloqueia normalmente; a órbita troca o lado certo.
- **Sem órbita** ele é um lutador rápido comum, com as caudas.
- **HUD.** `look.hudDraw`: uma elipse pequena com um ponto andando (onde ele está na volta) e a barra de Fôlego.
  No palco, um arco pontilhado fino mostra o próximo quarto de volta (os dois jogadores leem o caminho).
  `look.hudLabel`: `EM ÓRBITA`, `PERIÉLIO`, `AFÉLIO`, `SEM FÔLEGO`.

| comando | golpe | o que faz |
|---|---|---|
| especial | **Fragmento** | Lasca de gelo em arco: sobe à frente, faz a curva e desce **atrás** do oponente. 36. Em órbita: Estilingue |
| → + especial | **Passagem Rasante** | Atravessa o oponente rente ao chão, dois acertos, e termina do outro lado |
| ↓ + especial | **Entrar em Órbita** | A até 320. Em órbita, segurar mantém; soltar é o Estilingue |
| ↑ + especial | **Afélio** | Salto alto que quase para no topo (anti-aéreo na subida); do topo, qualquer golpe aéreo desce com tudo |
| ← + especial | **Cauda de Íons** | Meia volta rápida: a cauda fina vira para a frente e fura reto, alcance 360. Recarga 80 |
| ↓ + pesado | **Impacto** | Pisão de meteoro: salto curto e cratera, `gb` |
| ← + pesado | **Chicote de Poeira** | A cauda larga varre por cima e traz (`pullTo: 100`) |
| no ar: especial | **Fragmento do Alto** | A lasca desce em curva |
| no ar: ↓ + especial | **Queda de Cometa** | Mergulho em diagonal com a cabeça de gelo na frente; quica no acerto |
| supremo | **O Grande Retorno** | `CINE.cmtReturn` |

Golpes de corpo (nomes de partida): `L1` Lasca, `L2` Cotovelo Rasante, `H` Cabeçada de Gelo, `HF` Rasante de Ombro,
`HU` Cauda que Sobe (lançador), `K` Chute Tangente, `KD` Rasteira de Poeira, `LF` Passo de Periélio, `LU` Mão em
Arco, `LD` Risco no Chão, `LB` Volta Curta, `KF` Voadora Rasante, `KU` Joelho de Subida, `KB` Calcanhar em Elipse,
`JL` Lasca no Ar, `JK` Pé Tangente, `JH` Cabeçada de Cima, `JLD` Lasca que Desce, `JHD` Núcleo, `JKD` Pé de Cauda.

**Dez combos fluidos** (todos desenham uma curva em volta do oponente; nenhum fica parado na frente dele).

| id | nome | coreografia |
|---|---|---|
| `LC` | Três Passagens | Passa batendo pela frente, por cima e pelas costas, e termina de volta na frente |
| `LCF` | Rasante | Corre através dele três vezes, ida, volta, ida; a cauda de poeira bate em cada passagem (`wb`) |
| `LCD` | Poeira Baixa | Dá uma volta rente ao chão em torno dos pés dele (deitado de lado, a mão no chão de eixo), dois acertos baixos, e a cabeçada |
| `LCU` | Subida ao Afélio | Leva o oponente para o alto numa meia elipse, para com ele no topo por um instante, e desce junto |
| `LCB` | Meia Órbita | Meia volta por cima e fica nas costas (`crossUp`); a cauda de íons fura de lá |
| `KC` | Cauda Dupla | Cinco chutes girando; as duas caudas batem alternadas entre um chute e outro |
| `KCF` | Elipse Longa | Chute que empurra; ele sai da tela pela frente, e **volta por trás do oponente** correndo (`wb` de volta para a frente) |
| `KCD` | Chuva de Lascas | Rasteira; as lascas de gelo da cabeça descem uma a uma e ele pisa por último |
| `KCU` | Estilingue | Joelho que lança; ele dá uma volta inteira em torno do oponente no ar, cada vez mais rápido, e solta a voadora no periélio |
| `KCB` | Captura | Chute; ele agarra o braço do oponente e os dois giram um em torno do outro; quem sai voando é o oponente, para o outro lado |

**Supremo: O Grande Retorno** (`CINE.cmtReturn`, 330 quadros, eventos `cmtX*`). Peri acerta uma rasante (24) e
**vai embora**: sai da tela numa curva longa, as caudas ficam atrás; o palco esfria e escurece no alto; um ponto de
luz aparece no céu, pequeno, e a elipse inteira é desenhada em pontilhado (o oponente vê por onde ele vem); o ponto
cresce, as caudas abrem até ocupar a tela (`Kairos.bloom`, `blur`); três passagens cada vez mais perto (26, 28, 30);
a última é o cometa inteiro atravessando o oponente (`impactFrame` gelo e azul-noite); final 162; lascas de gelo
chovem (`Kairos.debris` com forma própria `cmtIce`). Total 270.

**Movimento (perfil 4.5).** `weight: 0.7`, `snap: 1.3`, `over: 0.5`, `follow: 1`, `lead: 'head'`, `arc: 1`,
`squash: 0.5`.
- **Tudo é curva.** Nenhuma mão anda em linha reta (`arc: 1`). A cabeça de gelo puxa e o corpo vem atrás como a
  cauda (`lead: 'head'`).
- **Inclinação na curva**: o corpo deita para dentro da volta. Em órbita, `rot` acompanha a tangente (`hooks.post`).
- **Tempo de Kepler** nos golpes: devagar longe, rápido perto. O preparo é um afastamento longo e lento; o golpe é a
  passagem rápida; a recuperação vai longe de novo.
- As caudas são o arrasto mais longo do elenco: quando ele freia, elas **passam por cima dele** e voltam.
- Corrida com fase de voo longa; freada com derrapagem (`loco.brake: 'cmtBrake'`).
- Parado: não para. Quica na ponta dos pés, as caudas tremem para longe do oponente; se o oponente troca de lado, as
  caudas viram por cima da cabeça. Gestos soltos: sacode o gelo da cabeça (`fid.cmtShake`), dá um passo de corrida
  no lugar (`fid.cmtJog`).
- Poses assinatura: `cmtReady` (largada de corrida), `cmtBank` (deitado na curva), `cmtApex` (encolhido, quase
  parado no alto), `cmtDive` (reto como flecha), `cmtWave` (aceno indo embora, vitória).

**Som (`sfx-peri.js`).** Assobio que sobe ao chegar e desce ao sair (efeito Doppler: o tom segue a velocidade
angular), gelo estalando, chiado de gás, sininhos de cristal. `cmtTap`, `cmtIce`, `cmtWhoosh`, `cmtPass`,
`cmtOrbitIn`, `cmtOrbitLoop`, `cmtSling`, `cmtApex`, `cmtIon`, `cmtDust`, `cmtImpact`, `cmtBreak`, `cmtDry`,
`cmtXLeave`, `cmtXFar`, `cmtXNear`, `cmtXCross`, `cmtXRain`.

**Cuidados.** Não é teleporte: o caminho é contínuo, desenhado e interrompível. Em órbita ele é `air` com a posição
escrita por ângulo no `afterState` (veja como a Faísca troca a velocidade lá); ao sair, converta para `vx`/`vy`
de verdade, senão ele para no ar. Parede: se a elipse não cabe, o raio encolhe; se nem assim, a órbita não começa
(evento `cmtNoRoom`). A IA dos outros precisa conseguir pegá-lo: o afélio lento existe para isso, não tire.

---

## 4. Os dois cenários

**Decisão sobre a gravidade.** A simulação não conhece o cenário (`createMatch` não recebe `stage`, e
`tests/harness.mjs` deixa `src/stages/` de fora). Por isso os dois cenários seguem o contrato de todos os outros:
`step(dt, G)` é só apresentação. A gravidade deles age no que o jogador **vê** (destroços, poeira, pano dos
lutadores, corpo solto no KO, câmera, som) e não no que decide a luta (pulo, queda, alcance, dano). O equilíbrio, o
replay e o determinismo ficam intactos, e os 69 arquivos de teste de hoje continuam valendo. Gravidade de palco que
mude o pulo de verdade exigiria mexer em `src/engine/sim.js` e refazer o equilíbrio do elenco inteiro: fica fora
desta atualização.

Os dois usam o motor Biombo (§4f do `COMBOS.md`) para tudo que é estático, `Kairos.defineKind` para uma lasca
própria, música própria com `voice`, e os três arquivos de sempre (`-world.js` física, `-art.js` pintura, principal
com `defineStage`, sons e música).

### 4.1 `acrecao` — Disco de Acreção

- **id** `acrecao` · **nome** Disco de Acreção · **glyph** `渦` · **prefixo** `acr`/`Acrecao`
- **Conceito.** Uma laje de rocha fundida na beira de um buraco negro. O buraco ocupa o alto do céu; o disco de
  matéria incandescente passa por trás da luta como um horizonte de luz.
- **Camadas** (de longe para perto):
  1. Céu preto com estrelas **deformadas em arcos** em volta do buraco (lente), só no alto da tela.
  2. O buraco: disco preto com o anel de fótons e a parte de trás do disco de acreção dobrada por cima dele (a
     imagem clássica). Folha do Biombo, com uma segunda folha "acesa" colada com `alpha` pulsando.
  3. O disco de acreção atravessando a tela atrás dos lutadores: faixa larga do branco ao laranja. **É o fundo
     claro da faixa da luta.** Riscos de matéria correm nele, mais rápidos perto do buraco (desenho vivo por cima
     da folha, com `Biombo.frameOf`).
  4. Destroços em órbita em duas faixas de paralaxe: rochas, uma coluna quebrada, um casco de nave. Cada um numa
     órbita de Kepler de verdade em volta do buraco (período pela distância).
  5. A laje da luta: rocha escura vitrificada com veios de brasa; as bordas (paredes) são pilares de basalto
     inclinados **na direção do buraco**.
  6. Primeiro plano: poeira e brasas que não caem para baixo, caem **para o buraco** (para cima e para o fundo).
- **Física e interação** (`AcrecaoWorld`, em `acrecao-world.js`):
  - Órbitas: corpos com semieixo, excentricidade e fase; o passo usa a anomalia média, sem integrar força (não
    deriva e não explode).
  - Golpe forte (`hit` com `big: 2`): solta lascas da laje (`Kairos.debris` com `acrChunk`, `grav` negativo e `vz`
    para o fundo: sobem em espiral); o disco pulsa mais claro.
  - `wallBounce`: o pilar daquele lado racha e solta pedras, que entram em órbita baixa e somem no buraco em três
    voltas.
  - `groundBounce`: anel de poeira que sobe em vez de assentar.
  - **Maré no pano**: um sopro fraco e constante puxa todo tecido dos lutadores (`G.views[i].cloths`, com
    `clothGust`) para o lado do buraco. Mais forte quanto mais alto o lutador está.
  - **KO e `cineFinal`**: o buraco "engole" por dois segundos: destroços aceleram, `Kairos.wave` negativo no
    centro do buraco, `Kairos.ramp` curto, a luz do disco cai e volta. Os corpos soltos não são tocados (a vista
    é de cada lutador).
  - Tudo congela no hitstop (`G.M.hitstop > 0`).
- **Música** (`SONGS.acrecao`, com `voice`): 64 bpm, ré menor. Pedal grave que **desce de tom devagar e nunca
  chega** (glissando sem fim, duas vozes cruzadas), coro sintético de uma vogal, pulso de bumbo surdo no tempo 1 e
  no contratempo do 3, cristais agudos espaçados. Com a vida baixa, o pulso dobra.
- **Sons** (`SFX.acr*`): `acrChunk`, `acrPillar`, `acrDust`, `acrSwallow`, `acrDisc`.
- **Efeito na luta.** Nenhum nas regras. Leitura: a faixa clara do disco fica exatamente atrás dos lutadores, e
  nada do primeiro plano passa na frente deles abaixo do joelho.
- **Custo.** Fundo abaixo de 2 ms por quadro com GPU; no máximo 60 corpos em órbita e 40 partículas vivas.

### 4.2 `lunar` — Mar da Serenidade

- **id** `lunar` · **nome** Mar da Serenidade · **glyph** `月` · **prefixo** `lun`/`Lunar`
- **Conceito.** Uma planície de regolito na Lua, de dia. Chão cinza-claro, céu preto, a Terra parada no alto. Sem
  ar: a poeira sobe em parábola limpa e demora a cair; nada balança sozinho.
- **Camadas:**
  1. Céu preto com estrelas firmes (sem cintilar) e a Terra azul, grande, em fase, só no alto.
  2. Montanhas baixas e arredondadas no horizonte, muito claras (o fundo claro da faixa da luta é o próprio chão
     lunar subindo até o horizonte, cinza-claro).
  3. Meio plano: crateras, rochas, um módulo de pouso antigo com as pernas abertas e a folha dourada, um jipe
     lunar, um refletor.
  4. Uma **bandeira sem símbolo** (pano liso com uma haste horizontal no alto, como as de verdade), parada. Só se
     mexe quando a luta a sacode, e aí balança muito tempo sem parar, porque não há ar para frear.
  5. Chão da luta: regolito com **pegadas que ficam** (as dos lutadores, até 40) e marcas de queda.
  6. Primeiro plano: pedras escuras nas bordas, baixas.
- **Física e interação** (`LunarWorld`, em `lunar-world.js`):
  - Poeira balística: cada passo, pouso, queda e quique levanta grãos com gravidade de 1/6 e **sem arrasto**:
    leque em parábola, todos caem ao mesmo tempo. É a assinatura do cenário.
  - Pedras soltas: um golpe forte por perto as lança; quicam devagar, alto, várias vezes.
  - Bandeira: pêndulo de pano quase sem amortecimento (`PhysRope` de 6 nós no canto livre).
  - Módulo de pouso: `wallBounce` daquele lado faz a folha dourada soltar pedaços (`Kairos.debris` com `lunFoil`,
    `floats`), e a antena balança.
  - **Pano em 1/6**: o cenário dá um sopro para cima, fraco e constante, em todo tecido dos lutadores, que
    compensa parte do peso: capas e fitas caem devagar e ficam mais tempo abertas.
  - **Chuva de micrometeoritos**: depois de `cineFinal` e no KO, de três a seis riscos descem e abrem crateras
    pequenas no chão do fundo (nunca no plano da luta), cada uma com seu leque de poeira.
  - A Terra gira muito devagar; uma estação passa no céu a cada 40 segundos.
- **Música** (`SONGS.lunar`, com `voice`): 80 bpm, lá maior com quarta aumentada (lídio). Quase vazia: um piano
  elétrico de duas notas com eco longo, bipes de telemetria no contratempo, um pad de cordas que só entra com a vida
  baixa, bumbo abafado (como o som dentro do traje). Nenhum prato.
- **Sons** (`SFX.lun*`), todos secos e abafados: `lunStep`, `lunDust`, `lunRock`, `lunFoil`, `lunFlag`, `lunMeteor`.
- **Efeito na luta.** Nenhum nas regras. Leitura: a poeira é clara e fina, sobe atrás dos lutadores e nunca cobre
  o tronco; pegadas e marcas ficam abaixo dos pés.
- **Custo.** Fundo abaixo de 2 ms; no máximo 160 grãos de poeira, 12 pedras, 40 pegadas.

### 4.3 Testes dos cenários

`tests/stage-<id>.test.mjs`, no esqueleto de `tests/stage-abismo.test.mjs` (contexto `vm`, `Kairos` e `Sound` de
mentira, contexto 2D falso):

1. Registro: `id`, `name`, `glyph`, `sky`, `ink`, está em `STAGE_ORDER`, tem `art`, `wall`, `floor`, `front`, `step`,
   `onEvent`, `reset`; os scripts estão depois de `src/v4/kairos.js` e antes de `src/ui/kit.js`.
2. A forma própria é registrada no Kairos ao carregar.
3. Música própria com `voice`, `bpm` e campos válidos; cada som `SFX.<prefixo>*` roda sem erro.
4. Desenho: `art`, `wall`, `floor` e `front` rodam no contexto falso em três câmeras (padrão, aberta, parede) sem
   exceção.
5. Física finita: 3 600 passos com eventos aleatórios de semente fixa; nenhum valor não finito; contagens dentro
   dos tetos.
6. Reações: golpe forte, `wallBounce` de cada lado, `groundBounce`, KO e `cineFinal` mudam o estado esperado e chamam
   o Kairos esperado; golpe leve não.
7. Hitstop congela; `reset` devolve o estado inicial (mesma impressão digital do começo).
8. Próprio de cada um. `acrecao`: o período orbital cresce com o semieixo (terceira lei de Kepler); pedra do pilar
   some no buraco; o sopro no pano aponta para o buraco. `lunar`: a poeira cai com 1/6 da gravidade e sem arrasto
   (dois grãos lançados juntos com velocidades horizontais diferentes pousam no mesmo quadro); a bandeira ainda
   balança 10 segundos depois de sacudida; as pegadas param em 40.

---

## 5. Agentes, arquivos e ordem

### 5.1 Quem possui o quê

**`motor45`** (fase 0) — cria e possui:
`src/v4/v45-motion.js`, `src/v4/v45-layers.js`, `src/v4/v45-view.js`, `tests/motor45.test.mjs`,
`tests/cosmos-harness.mjs`, `tools/scenarios-motor45.mjs`, `out/cosmos/baseline-tests.txt`. Cria os esboços vazios de
todos os arquivos abaixo e faz as edições da §5.2. Depois da fase 0, só ele mexe nos arquivos `v45-*`: se um agente
de lutador achar defeito ou precisar de um gancho, resolve no próprio perfil (`hooks`) e anota no relatório.

**Cada agente de lutador** (`char_holy`, `char_pulsar`, `char_nauta`, `char_astra`, `char_peri`; `<id>` é `holy`,
`pulsar`, `nauta`, `astra` ou `peri`) — possui exatamente estes 14 arquivos:

| arquivo | conteúdo |
|---|---|
| `src/fighters/<id>.js` | `CHAR_DEFS.<id>` (`engine: 4.5`, stats, rig, look, poses, anims, `intro`, `victory`, `fid.*`, poses de ar e de freada), reações do oponente em `GENERIC_ANIMS` |
| `src/fighters/draw-<id>-rig.js` | aparelho físico (`look.attach`) |
| `src/fighters/draw-<id>.js` | desenho do corpo, peças, marcas no palco, `hudDraw`, `hudLabel` |
| `src/fighters/draw-<id>-motion.js` | `defineMotion('<id>', {...})` e os `hooks` |
| `src/moves/<id>.js` | constantes, estado e ganchos da mecânica, poses de golpe, os 15 golpes de base, projéteis |
| `src/moves/<id>-special.js` | especiais, `HD`, `HB`, `CINE.*`, animação da cinemática, `AI_PLUS.<id>` e o `aiHook` |
| `src/moves/<id>-plus.js` | golpes por direção, aéreos e `LC` |
| `src/moves/<id>-combos.js` | as 18 sequências |
| `src/fx/<id>.js` | impactos, eventos, `mvfx`, desenho de projéteis |
| `src/fx/<id>-combo.js` | peças dos dez combos fluidos |
| `src/fx/<id>-cine.js` | `Supreme.extra.*` e a cena do supremo |
| `src/audio/sfx-<id>.js` | sons |
| `tests/<id>.test.mjs` | testes |
| `tools/scenarios-<id>.mjs` | capturas |

Se um arquivo passar de 800 linhas, o agente cria um irmão com o mesmo prefixo (`src/fx/<id>-<algo>.js`) e
acrescenta **uma** linha no `index.html`, logo depois da linha do arquivo irmão.

**Cada agente de cenário** (`stage_acrecao`, `stage_lunar`) — possui:
`src/stages/<id>-world.js`, `src/stages/<id>-art.js`, `src/stages/<id>.js`, `tests/stage-<id>.test.mjs`,
`tools/scenarios-<id>.mjs`.

**`integracao`** (fase 2) — possui as edições finais da §5.2 e cria `tests/cosmos.test.mjs` e
`tools/scenarios-cosmos.mjs`. Pode corrigir qualquer arquivo dos sete agentes da fase 1 (eles já terminaram).

### 5.2 Arquivos compartilhados

| arquivo | quem edita | o quê | regra |
|---|---|---|---|
| `index.html` | `motor45` | todas as linhas de script da atualização (§2.7) | só inserir linhas. Na fase 1, um agente só toca aqui para a linha extra de um arquivo irmão, ao lado das suas |
| `tools/scenarios.mjs` | `motor45` | oito `import` e oito `...xScn` | só inserir. `integracao` acrescenta `cosmosScn` |
| `src/v3/view.js` | `motor45` | `makeFighterView` e `VIEW_FORCED` (§2.3) | três linhas, nada mais |
| `src/ui/select.js` | `motor45` (selo `4.5`), `integracao` (`HOME_STAGE`) | uma edição cada | localizada |
| `src/fx/present.js` | `motor45` | chamadas guardadas `onBlock`, `onBounce`, `onSplat` | só acrescentar, com `if (dv.metodo)` |
| `src/ui/menus.js` | `integracao` | os cinco ids no fim de `ROSTER_ORDER`, na ordem `holy`, `pulsar`, `nauta`, `astra`, `peri` | só na fase 2 |
| `docs/COMBOS.md` | `integracao` | §4g "Motor 4.5" e uma seção por lutador e por cenário, no fim | os agentes da fase 1 entregam o texto no relatório final; só a integração grava |
| `docs/PERSONAGENS-FUTUROS.md` | `integracao` | linha "Feitos na Cosmos Upgrade" | — |
| `src/ai/ai-brain.js`, `src/ai/ai.js` | ninguém, em princípio | — | se a IA dos outros precisar conhecer uma mecânica nova, o agente descreve no relatório e a integração decide |
| `src/engine/*`, `src/v4/*.js` do 4.0, `tests/harness.mjs`, qualquer arquivo de lutador atual | ninguém | — | proibido |
| `tests/*-v4.test.mjs` com impressão digital | ninguém | — | as impressões travam golpes, atributos e rig, não `GENERIC_ANIMS`; se alguma mudar, é sinal de que alguém mexeu onde não devia |

Como editar um arquivo compartilhado: releia o arquivo **na hora**, faça a inserção com uma edição pontual (nunca
regrave o arquivo inteiro a partir de uma cópia antiga) e confira com `rg` que as suas linhas e as dos outros
continuam lá.

### 5.3 Ordem

```mermaid
flowchart LR
  A[Fase 0: motor45] --> B1[char_holy]
  A --> B2[char_pulsar]
  A --> B3[char_nauta]
  A --> B4[char_astra]
  A --> B5[char_peri]
  A --> C1[stage_acrecao]
  C1 --> C2[stage_lunar]
  B1 & B2 & B3 & B4 & B5 & C2 --> D[Fase 2: integracao]
```

- **Fase 0** — `motor45`, sozinho. Bloqueia tudo: os lutadores dependem do motor e todos dependem do andaime.
- **Fase 1** — primeira leva, seis ao mesmo tempo: `char_holy`, `char_pulsar`, `char_nauta`, `char_astra`,
  `char_peri` e `stage_acrecao`. **Segunda leva:** `stage_lunar` entra na vaga do primeiro que terminar (deve ser o
  `stage_acrecao`, que é o trabalho mais curto). Nunca mais de seis ao mesmo tempo.
- **Fase 2** — `integracao`, sozinho, depois que os sete terminarem.

---

## 6. Critérios de pronto e verificação

Todos os comandos rodam na raiz do repositório.

### 6.1 `motor45`

Pronto quando:
- os testes da §2.6 passam;
- `node --test` tem a mesma lista de aprovados de `out/cosmos/baseline-tests.txt`;
- com o andaime no lugar, o jogo abre sem erro de página e o elenco é o mesmo de antes;
- `?motor=45` roda o elenco inteiro sem erro e sem membro fora do lugar.

```bash
mkdir -p out/cosmos && node --test > out/cosmos/baseline-tests.txt 2>&1   # ANTES de qualquer edição
node --test tests/motor45.test.mjs
node --test tests/view.test.mjs tests/storm-v4.test.mjs tests/monk.test.mjs tests/tide.test.mjs tests/destiny.test.mjs
node --test > out/cosmos/motor45-tests.txt 2>&1
node tools/shot.mjs vitrine:monk out/cosmos/motor45/vitrine-monk-40.png
node tools/shot.mjs vitrine:monk out/cosmos/motor45/vitrine-monk-45.png --motor 45
node tools/shot.mjs filme:andar:monk:2 out/cosmos/motor45/andar-45.png --cols 8 --scale 0.3 --motor 45
node tools/shot.mjs filme:pulo:tide:2 out/cosmos/motor45/pulo-45.png --cols 8 --scale 0.3 --motor 45
node tools/shot.mjs filme:ko:destiny:2 out/cosmos/motor45/ko-45.png --cols 8 --scale 0.3 --motor 45
node tools/shot.mjs motor45 out/cosmos/motor45/comparacao.png --cols 6
node tools/perf.mjs
```
A primeira captura (sem `--motor`) tem de sair igual à de antes da atualização. Confira os nomes exatos dos cenários
de captura em `tools/scenarios.mjs` e as opções em `tools/shot.mjs` antes de rodar.

### 6.2 Cada lutador (`<id>`)

Pronto quando:
- a lista da §5 do `COMBOS.md` está toda marcada;
- `tests/<id>.test.mjs` passa, com pelo menos estes testes: identidade (`engine: 4.5`, 49 golpes, `name`, `desc`,
  peça física, perfil em `MOTION45`); cada regra da mecânica, uma por teste, com os números da ficha; recusa por
  falta de recurso; cada especial; os dez combos fluidos com 3 ou mais acertos contra `storm` e `monk`, a 90 e
  110, com `LCB` e `KCB` terminando do outro lado; supremo com 250 ou mais; round novo zera o estado; espelho;
  determinismo com o lutador no slot 0 e no slot 1; a IA usa a mecânica; todo som, efeito, impacto, evento e
  cinemática citado existe (copie do `tests/monk.test.mjs`); a simulação não lê apresentação nem acaso; a vista
  4.5 dá esqueleto finito numa partida inteira e ativos exatos em três golpes;
- `strings` todo `ok` nas três formas, `teclado` 10 de 10 nos três ritmos;
- capturas sem erro de página, com silhueta legível a 30% de escala e sobre fundo claro;
- vitórias entre 35% e 65% no `equilibrio`.

```bash
node --check src/fighters/<id>.js && for f in src/moves/<id>*.js; do node --check "$f"; done
node --test tests/<id>.test.mjs
node --test tests/sim.test.mjs tests/movelist.test.mjs tests/ai-levels.test.mjs
node tools/strings.mjs <id>
node tools/strings.mjs <id> --alvo storm
node tools/strings.mjs <id> --dist 90
node tools/teclado.mjs <id>
node tools/shot.mjs cordas:<id> out/cosmos/<id>/cordas.png --cols 5 --scale 0.3
node tools/shot.mjs vitrine:<id> out/cosmos/<id>/vitrine.png
node tools/shot.mjs vitrine:<id> out/cosmos/<id>/vitrine-motor40.png --motor 4
node tools/shot.mjs filme:andar:<id>:2 out/cosmos/<id>/andar.png --cols 8 --scale 0.3
node tools/shot.mjs filme:pulo:<id>:2 out/cosmos/<id>/pulo.png --cols 8 --scale 0.3
node tools/shot.mjs filme:ko:<id>:2 out/cosmos/<id>/ko.png --cols 8 --scale 0.3
node tools/shot.mjs kairos:<id>:storm:temple out/cosmos/<id>/kairos.png --cols 4
node tools/shot.mjs <id>X out/cosmos/<id>/supremo.png --cols 6
node tools/equilibrio.mjs 2
node --test > out/cosmos/<id>/tests-final.txt 2>&1
```
Cenários de captura em `tools/scenarios-<id>.mjs` (estrutura do `scenarios-monk.mjs`): `<id>` (visual e golpes de
base), `<id>2` (especiais), `<id>Mec` (a mecânica passo a passo, com o HUD), `<id>X` (supremo), `<id>Perto`,
`<id>Parado` (20 segundos parado, um quadro por segundo: respiração, apoio e os gestos soltos), `<id>Reacao`
(apanhando na cabeça, na barriga e na perna, bloqueando, quicando e na parede), `<id>Lutas` (contra `tide`, `monk`,
`destiny`, `storm`), `<id>Filme:<golpe>:<passo>` e `<id>Fluido:<combo>:<passo>`.

Durante a fase 1, `tests/sim.test.mjs` e `node --test` inteiro podem falhar por causa de **outro** lutador novo ainda
em obra. Falha que cita só `holy`, `pulsar`, `nauta`, `astra`, `peri`, `acrecao` ou `lunar` alheio não é sua: anote e
siga. Falha em qualquer lutador ou teste antigo é sua até prova em contrário: investigue.

### 6.3 Cada cenário (`<id>`)

Pronto quando: os testes da §4.3 passam; as capturas mostram a faixa da luta clara, nada cobrindo os lutadores e o
cartão do cenário legível; o custo está dentro do teto; os testes dos outros cenários continuam passando.

```bash
node --test tests/stage-<id>.test.mjs
node --test tests/stage-abismo.test.mjs tests/stage-beco.test.mjs tests/stage-necropole.test.mjs
node tools/shot.mjs <id> out/cosmos/<id>/reacoes.png --cols 4
node tools/shot.mjs <id>Vista out/cosmos/<id>/vista.png --cols 4
node tools/shot.mjs <id>Filme out/cosmos/<id>/filme.png --cols 5
node tools/shot.mjs kairos:tide:monk:<id> out/cosmos/<id>/kairos.png --cols 4
node tools/perf.mjs
node --test > out/cosmos/<id>/tests-final.txt 2>&1
```
Cenários de captura em `tools/scenarios-<id>.mjs`, copiando a estrutura de `tools/scenarios-abismo.mjs`: `<id>`,
`<id>Vista` (enquadramento de sempre, plano aberto, parede, cartão do cenário) e `<id>Filme`. Use `tide` e `monk`
nas capturas (lutadores antigos, com pano), não os novos.

### 6.4 `integracao`

Pronto quando:
- `node --test` inteiro passa, sem nenhuma falha que não esteja em `out/cosmos/baseline-tests.txt`;
- os cinco aparecem na seleção, com o selo `4.5`, e os dois cenários no carrossel, cada um com a sua música;
- `tests/roster-layout.test.mjs` passa com 39 lutadores (cartões legíveis em retrato);
- `teclado` 10 de 10 para os cinco; `strings` todo `ok` para os cinco;
- `equilibrio`: os cinco entre 35% e 65%, e **nenhum lutador antigo saiu** da faixa em que estava;
- os dez cruzamentos entre os cinco novos e as lutas de cada novo nos dois cenários novos rodam sem erro e sem
  valor não finito;
- `docs/COMBOS.md` e `docs/PERSONAGENS-FUTUROS.md` atualizados.

```bash
node --test > out/cosmos/final-tests.txt 2>&1
node --test tests/cosmos.test.mjs tests/motor45.test.mjs tests/roster-layout.test.mjs tests/movelist.test.mjs
for id in holy pulsar nauta astra peri; do node tools/strings.mjs $id; node tools/strings.mjs $id --alvo storm; node tools/strings.mjs $id --dist 90; node tools/teclado.mjs $id; done
node tools/equilibrio.mjs 2
node tools/ia-escada.mjs
node tools/perf.mjs
node tools/shot.mjs cosmosSelecao out/cosmos/final/selecao.png --cols 3
node tools/shot.mjs cosmosCenarios out/cosmos/final/cenarios.png --cols 2
node tools/shot.mjs cosmosCruzado out/cosmos/final/cruzado.png --cols 5
```
`tests/cosmos.test.mjs`: os cinco estão em `ROSTER_ORDER` e em `HOME_STAGE`; todos com `engine: 4.5`, 49 golpes e
perfil em `MOTION45`; nenhum nome global repetido entre eles (poses, `PROJ`, `CINE`, `GENERIC_ANIMS`, `SFX`); os dois
cenários em `STAGE_ORDER` com música; dez partidas IA × IA cruzadas entre os cinco terminam, com determinismo; o
teste de impressão digital dupla do `motor45` continua verde.


---

## 7. Prompts dos agentes executores

Um prompt por agente, para colar inteiro. Modelo: Claude Opus 5.5, esforço high. Todos trabalham na mesma pasta, sem
worktree.

### Prompt `motor45`

```text
Você é o agente motor45 da atualização "The Cosmos Upgrade". Sua tarefa tem duas partes: (1) criar o motor 4.5
"Kinesis", uma camada de MOVIMENTO sobre o motor 4.0, que só entra para quem declara `engine: 4.5`; (2) deixar o
andaime pronto para os sete agentes que vêm depois de você. Você roda sozinho nesta fase; eles só começam quando
você terminar.

Repositório: /Users/gousero/Library/Mobile Documents/com~apple~CloudDocs/Abiente Dev/stick
Jogo: "Traços de Fúria", luta de stickmen em JavaScript puro, sem bundler; os scripts carregam na ordem do index.html.

REGRAS DE CONVIVÊNCIA (valem o tempo todo)
- Você NÃO está sozinho no código: outros agentes editam esta mesma pasta agora. Só escreva nos arquivos da sua lista.
  Não reverta, não apague e não "conserte" edição de outro agente; se algo alheio atrapalhar, anote no relatório final.
- A árvore git tem 466 alterações sem commit, do usuário. Proibido: git commit, stash, checkout, restore, reset, clean.
  Não reformate arquivos existentes.
- Leia antes de escrever: docs/plano-cosmos.md (§1 inteira e a sua seção), docs/COMBOS.md (§1 a §7, §4c, §4d, §4f) e
  CLAUDE.md. Modelos de qualidade: Iara (tide), Monge da Gravidade (monk) e Destiny (destiny).
- Arquivos de até 800 linhas. Textos do jogo em português do Brasil. Capturas em out/cosmos/<seu id>/.
- A simulação não lê apresentação nem acaso. Nada em src/engine/ é editado.
(Na sua fase ainda não há outros agentes rodando, mas o trabalho sem commit do usuário está lá: as regras valem.)

PRIMEIRO COMANDO, antes de qualquer edição:
mkdir -p out/cosmos && node --test > out/cosmos/baseline-tests.txt 2>&1
Essa é a linha de base de todo mundo. Anote quantos testes passam e quais já falham.

PARTE 1: MOTOR 4.5
Especificação em docs/plano-cosmos.md §2 (leia inteira). Resumo:
- Arquivos novos em src/v4/ (de propósito: o filtro de tests/harness.mjs já exclui src/v4/ da simulação):
  v45-motion.js, v45-layers.js, v45-view.js. `class FighterViewV45 extends FighterViewV4`.
- O que acrescenta: contra-pose de antecipação, passagem do ponto e assentamento, arrasto por grupos de canais,
  arcos nas mãos e nos pés, peso, amassar e esticar do corpo inteiro (teto de 14%), tabela de transições, pose de ar
  por velocidade vertical, freada, parado vivo em três camadas (respiração, apoio, gestos soltos com semente) mais
  alerta, reações de impacto (estalo, braços, guarda, quique, parede) e pausa viva.
- API: `defineMotion(id, perfil)`, registro `MOTION45`, `m45Profile(id, moveId)`, `M45_DEFAULTS`, perfil por golpe em
  `moves`, ganchos `pre`, `post`, `skel`, `react`. Campos e exemplo na §2.3; métodos da vista na §2.4.
- Garantias da §2.5: nos quadros ativos o desenho é a pose exata; cinemática e hitstop respeitados; limites; gerador
  com semente; no máximo 3 sampleAnim a mais por lutador por quadro e nenhuma alocação por quadro; nenhuma constante,
  classe ou função do 4.0 alterada.
- Leia antes: src/v4/*.js, src/v3/view.js, src/v2/body.js, src/fighters/view.js, src/engine/pose.js (compileAnim e
  sampleAnim), src/fx/present.js, e tests/view.test.mjs e tests/storm-v4.test.mjs (como carregar as vistas no Node).
- Edições fora dos seus arquivos, só estas e pontuais:
  src/v3/view.js (makeFighterView: linha do 4.5, `eng >= 4` na do 4.0, e VIEW_FORCED aceitando 45);
  src/ui/select.js (o selo mostra `4.5` com cor própria; os outros seguem `N.0`);
  src/fx/present.js (chamadas guardadas `if (dv.onBlock) dv.onBlock(e)`, e o mesmo para onBounce e onSplat).
- Testes em tests/motor45.test.mjs, conforme a §2.6. O principal é a impressão digital dupla: a mesma luta
  roteirizada de monk, tide, destiny, storm e spark dá o MESMO hash de esqueletos com e sem os arquivos v45
  carregados. Escreva os testes antes do código (TDD).
- tools/scenarios-motor45.mjs: cenário `motor45` com tiras lado a lado do mesmo lutador no 4.0 e no 4.5 (parado,
  andar, um golpe pesado, pulo, apanhando, bloqueando).

PARTE 2: ANDAIME (docs/plano-cosmos.md §2.7 e §5)
- Crie os esboços vazios (cabeçalho de comentário e 'use strict'; nada mais) de todos os arquivos .js dos cinco
  lutadores (holy, pulsar, nauta, astra, peri: 12 arquivos .js cada, lista na §5.1) e dos dois cenários (acrecao,
  lunar: 3 cada), e os sete tools/scenarios-<id>.mjs com `export default {};`. NÃO crie os tests/<id>.test.mjs nem
  os tests/stage-<id>.test.mjs: são dos donos.
- index.html: insira todas as linhas de script nas posições da §2.7. Só inserir; confira os números de linha, o
  arquivo está em edição.
- tools/scenarios.mjs: oito import e oito `...xScn` (os sete acima e o motor45).
- tests/cosmos-harness.mjs: `loadCosmos(id)`, igual ao loadSim de tests/harness.mjs, mas sem os arquivos de simulação
  dos OUTROS quatro lutadores novos (os próprios e os antigos entram). Não edite tests/harness.mjs.
- NÃO toque em ROSTER_ORDER (src/ui/menus.js) nem em HOME_STAGE: são da integração.

PRONTO QUANDO (docs/plano-cosmos.md §6.1)
- tests/motor45.test.mjs passa; `node --test` tem a mesma lista de aprovados da linha de base;
- o jogo abre sem erro de página com o andaime, e o elenco é o mesmo de antes;
- `?motor=45` roda o elenco inteiro sem erro; a captura sem `--motor` de um lutador antigo sai igual à de antes.
Rode os comandos da §6.1 na ordem (confira os nomes dos cenários de captura em tools/scenarios.mjs).

RELATÓRIO FINAL
Números da linha de base; resultado de cada comando; custo antes e depois (tools/perf.mjs); a API final (se algo
mudou em relação à §2, diga exatamente o quê, porque cinco agentes vão ler a §2: se mudou, corrija a §2 do plano);
caminhos das capturas; texto da seção "§4g Motor 4.5" para o COMBOS.md.
```

### Prompt `char_holy`

```text
Você é o agente char_holy da atualização "The Cosmos Upgrade". Sua tarefa: criar o lutador BlackHoly, o Santo do Vazio (id `holy`,
prefixo `bh`) completo, no motor 4.5.

Repositório: /Users/gousero/Library/Mobile Documents/com~apple~CloudDocs/Abiente Dev/stick
Jogo: "Traços de Fúria", luta de stickmen em JavaScript puro, sem bundler; os scripts carregam na ordem do index.html.

REGRAS DE CONVIVÊNCIA (valem o tempo todo)
- Você NÃO está sozinho no código: outros agentes editam esta mesma pasta agora. Só escreva nos arquivos da sua lista.
  Não reverta, não apague e não "conserte" edição de outro agente; se algo alheio atrapalhar, anote no relatório final.
- A árvore git tem 466 alterações sem commit, do usuário. Proibido: git commit, stash, checkout, restore, reset, clean.
  Não reformate arquivos existentes.
- Leia antes de escrever: docs/plano-cosmos.md (§1 inteira e a sua seção), docs/COMBOS.md (§1 a §7, §4c, §4d, §4f) e
  CLAUDE.md. Modelos de qualidade: Iara (tide), Monge da Gravidade (monk) e Destiny (destiny).
- Arquivos de até 800 linhas. Textos do jogo em português do Brasil. Capturas em out/cosmos/<seu id>/.
- A simulação não lê apresentação nem acaso. Nada em src/engine/ é editado.

O QUE VOCÊ CONSTRÓI
Um buraco negro em forma de stickman, venerado como santo: cabeça de disco preto com a auréola de acreção, manto
que cai para dentro do peito. Mecânica HORIZONTE E MASSA: um círculo em volta dele onde o oponente perde parte da
velocidade sempre que tenta se AFASTAR (entrar é fácil, sair custa); a Massa (0 a 100) aumenta o raio e a força,
sobe quando ele acerta e evapora quando ele apanha. Brigão lento de perto, sem puxão.
A ficha completa (silhueta, peças físicas, paleta, números da mecânica, golpes, dez combos fluidos, supremo, perfil
de movimento, sons e cuidados) está em docs/plano-cosmos.md §3.1; os atributos de partida, na tabela da §3.0.
Siga a ficha. Onde ela diz "nomes de partida", você pode trocar o nome do golpe, não a função dele.

SEUS ARQUIVOS (já existem como esboços vazios e já estão no index.html e no tools/scenarios.mjs; só preencha)
src/fighters/holy.js · src/fighters/draw-holy-rig.js · src/fighters/draw-holy.js · src/fighters/draw-holy-motion.js
src/moves/holy.js · src/moves/holy-special.js · src/moves/holy-plus.js · src/moves/holy-combos.js
src/fx/holy.js · src/fx/holy-combo.js · src/fx/holy-cine.js · src/audio/sfx-holy.js
tests/holy.test.mjs · tools/scenarios-holy.mjs
Arquivo passou de 800 linhas: crie um irmão (src/fx/holy-<algo>.js) e acrescente UMA linha no index.html logo depois
da linha do irmão, com edição pontual (releia o arquivo na hora; nunca regrave o index.html inteiro).
NÃO edite: src/ui/menus.js, src/ui/select.js, docs/COMBOS.md, src/ai/*, src/v4/*, tests/harness.mjs nem arquivo de
outro lutador. A entrada em ROSTER_ORDER e a seção do COMBOS.md são do agente de integração: entregue o texto da
seção (no formato da §34 do COMBOS.md) no seu relatório final.

MOTOR 4.5
`engine: 4.5` em CHAR_DEFS.holy; o perfil vai em src/fighters/draw-holy-motion.js com defineMotion('holy', {...}).
A API está em docs/plano-cosmos.md §2.3 e §2.4 e no código em src/v4/v45-*.js (leia; não edite). O movimento é metade
da entrega: poses de parado, de ar (subida, ápice, queda), de freada e de alerta, gestos soltos (`fid.*`), reações
próprias e o perfil por golpe para os golpes assinatura. Compare sempre com `--motor 4` nas capturas: a diferença tem
de aparecer.

ORDEM DE TRABALHO
1. Leia os três modelos (fighters, moves, fx, audio, tests e tools de tide, monk e destiny) e a sua ficha.
2. src/fighters/holy.js com poses e locomoção, até a simulação carregar. Rode `node --check` depois de CADA gravação
   em src/fighters/holy.js e src/moves/holy*.js: um erro de sintaxe seu derruba os testes de todos os outros agentes.
3. Teste de identidade primeiro; depois os golpes de base. Use `loadCosmos('holy')` de tests/cosmos-harness.mjs no
   seu teste, para ele não cair por causa de arquivo alheio em obra.
4. Mecânica: escreva os testes de cada regra antes do código (TDD). Estado só na simulação, com prefixo `bh`.
5. Especiais, projéteis, golpes por direção, aéreos, as 18 sequências; `node tools/strings.mjs holy` até tudo `ok`.
6. Supremo (CINE), desenho, aparelho físico, perfil de movimento, efeitos, sons.
7. IA (`AI_PLUS.holy` e `aiHook`), equilíbrio, capturas.

CUIDADOS DESTE LUTADOR
- Ele NUNCA puxa de longe e nunca muda peso ou gravidade de ninguém (isso é do monk e da scrap). Parado dentro do
  Horizonte, o oponente não sai do lugar.
- "Horizonte de Eventos" já é o nome do supremo do monge: não use em golpe.
- O Horizonte age no `afterState`, nunca em cinemática; tem de funcionar igual no slot 0 e no slot 1 e no espelho.
- Ele não engole projétil e não muda de tamanho (isso é do smeu).
- Se passar de 65% no equilíbrio, baixe BH_K antes de mexer em dano.

PRONTO QUANDO (docs/plano-cosmos.md §6.2, com <id> = holy)
- lista da §5 do COMBOS.md toda cumprida; tests/holy.test.mjs passa com os testes pedidos na §6.2;
- strings `ok` nas três formas; teclado 10 de 10 nos três ritmos; equilíbrio entre 35% e 65%;
- capturas sem erro de página, silhueta legível a 30% de escala e em fundo claro;
- `node --test` inteiro sem regressão em relação a out/cosmos/baseline-tests.txt. Falha que cite só outro lutador ou
  cenário novo em obra não é sua: anote. Falha em lutador ou teste antigo é sua: investigue.
Rode os comandos da §6.2 na ordem.

RELATÓRIO FINAL
O que foi feito; resultado de cada comando da §6.2; números do equilíbrio; caminhos das capturas; o texto da seção
para o COMBOS.md; qualquer coisa alheia que atrapalhou; qualquer pedido para a integração (IA dos outros, motor).
```

### Prompt `char_pulsar`

```text
Você é o agente char_pulsar da atualização "The Cosmos Upgrade". Sua tarefa: criar o lutador Pulsara, a Estrela Giratória (id `pulsar`,
prefixo `pls`) completo, no motor 4.5.

Repositório: /Users/gousero/Library/Mobile Documents/com~apple~CloudDocs/Abiente Dev/stick
Jogo: "Traços de Fúria", luta de stickmen em JavaScript puro, sem bundler; os scripts carregam na ordem do index.html.

REGRAS DE CONVIVÊNCIA (valem o tempo todo)
- Você NÃO está sozinho no código: outros agentes editam esta mesma pasta agora. Só escreva nos arquivos da sua lista.
  Não reverta, não apague e não "conserte" edição de outro agente; se algo alheio atrapalhar, anote no relatório final.
- A árvore git tem 466 alterações sem commit, do usuário. Proibido: git commit, stash, checkout, restore, reset, clean.
  Não reformate arquivos existentes.
- Leia antes de escrever: docs/plano-cosmos.md (§1 inteira e a sua seção), docs/COMBOS.md (§1 a §7, §4c, §4d, §4f) e
  CLAUDE.md. Modelos de qualidade: Iara (tide), Monge da Gravidade (monk) e Destiny (destiny).
- Arquivos de até 800 linhas. Textos do jogo em português do Brasil. Capturas em out/cosmos/<seu id>/.
- A simulação não lê apresentação nem acaso. Nada em src/engine/ é editado.

O QUE VOCÊ CONSTRÓI
Uma estrela de nêutrons bailarina: pequena, na meia-ponta, com duas fitas de luz opostas saindo da cabeça.
Mecânica O FAROL: dois feixes opostos giram em volta dela o tempo todo (só luz, não acertam); o tiro dela sai na
direção em que o feixe aponta NAQUELE quadro (reto, para cima, ou para baixo com um ricochete). O Giro (0 a 5)
acelera a volta. Mira por ângulo e posição.
A ficha completa (silhueta, peças físicas, paleta, números da mecânica, golpes, dez combos fluidos, supremo, perfil
de movimento, sons e cuidados) está em docs/plano-cosmos.md §3.2; os atributos de partida, na tabela da §3.0.
Siga a ficha. Onde ela diz "nomes de partida", você pode trocar o nome do golpe, não a função dele.

SEUS ARQUIVOS (já existem como esboços vazios e já estão no index.html e no tools/scenarios.mjs; só preencha)
src/fighters/pulsar.js · src/fighters/draw-pulsar-rig.js · src/fighters/draw-pulsar.js · src/fighters/draw-pulsar-motion.js
src/moves/pulsar.js · src/moves/pulsar-special.js · src/moves/pulsar-plus.js · src/moves/pulsar-combos.js
src/fx/pulsar.js · src/fx/pulsar-combo.js · src/fx/pulsar-cine.js · src/audio/sfx-pulsar.js
tests/pulsar.test.mjs · tools/scenarios-pulsar.mjs
Arquivo passou de 800 linhas: crie um irmão (src/fx/pulsar-<algo>.js) e acrescente UMA linha no index.html logo depois
da linha do irmão, com edição pontual (releia o arquivo na hora; nunca regrave o index.html inteiro).
NÃO edite: src/ui/menus.js, src/ui/select.js, docs/COMBOS.md, src/ai/*, src/v4/*, tests/harness.mjs nem arquivo de
outro lutador. A entrada em ROSTER_ORDER e a seção do COMBOS.md são do agente de integração: entregue o texto da
seção (no formato da §34 do COMBOS.md) no seu relatório final.

MOTOR 4.5
`engine: 4.5` em CHAR_DEFS.pulsar; o perfil vai em src/fighters/draw-pulsar-motion.js com defineMotion('pulsar', {...}).
A API está em docs/plano-cosmos.md §2.3 e §2.4 e no código em src/v4/v45-*.js (leia; não edite). O movimento é metade
da entrega: poses de parado, de ar (subida, ápice, queda), de freada e de alerta, gestos soltos (`fid.*`), reações
próprias e o perfil por golpe para os golpes assinatura. Compare sempre com `--motor 4` nas capturas: a diferença tem
de aparecer.

ORDEM DE TRABALHO
1. Leia os três modelos (fighters, moves, fx, audio, tests e tools de tide, monk e destiny) e a sua ficha.
2. src/fighters/pulsar.js com poses e locomoção, até a simulação carregar. Rode `node --check` depois de CADA gravação
   em src/fighters/pulsar.js e src/moves/pulsar*.js: um erro de sintaxe seu derruba os testes de todos os outros agentes.
3. Teste de identidade primeiro; depois os golpes de base. Use `loadCosmos('pulsar')` de tests/cosmos-harness.mjs no
   seu teste, para ele não cair por causa de arquivo alheio em obra.
4. Mecânica: escreva os testes de cada regra antes do código (TDD). Estado só na simulação, com prefixo `pls`.
5. Especiais, projéteis, golpes por direção, aéreos, as 18 sequências; `node tools/strings.mjs pulsar` até tudo `ok`.
6. Supremo (CINE), desenho, aparelho físico, perfil de movimento, efeitos, sons.
7. IA (`AI_PLUS.pulsar` e `aiHook`), equilíbrio, capturas.

CUIDADOS DESTE LUTADOR
- Nada de bônus por apertar no tempo certo (isso é do drum): o tiro apenas sai para onde o feixe aponta.
- O ângulo é estado da simulação, calculado por quadro de início e velocidade (não por soma a cada onTick, que pode
  rodar zero ou duas vezes por quadro). O feixe desenhado lê o mesmo valor.
- Ela é bailarina, sem patins (patins são da spark).
- O chiado do feixe passando tem de ser baixo: toca o tempo todo.

PRONTO QUANDO (docs/plano-cosmos.md §6.2, com <id> = pulsar)
- lista da §5 do COMBOS.md toda cumprida; tests/pulsar.test.mjs passa com os testes pedidos na §6.2;
- strings `ok` nas três formas; teclado 10 de 10 nos três ritmos; equilíbrio entre 35% e 65%;
- capturas sem erro de página, silhueta legível a 30% de escala e em fundo claro;
- `node --test` inteiro sem regressão em relação a out/cosmos/baseline-tests.txt. Falha que cite só outro lutador ou
  cenário novo em obra não é sua: anote. Falha em lutador ou teste antigo é sua: investigue.
Rode os comandos da §6.2 na ordem.

RELATÓRIO FINAL
O que foi feito; resultado de cada comando da §6.2; números do equilíbrio; caminhos das capturas; o texto da seção
para o COMBOS.md; qualquer coisa alheia que atrapalhou; qualquer pedido para a integração (IA dos outros, motor).
```

### Prompt `char_nauta`

```text
Você é o agente char_nauta da atualização "The Cosmos Upgrade". Sua tarefa: criar o lutador Nauta, a Astronauta à Deriva (id `nauta`,
prefixo `nau`) completo, no motor 4.5.

Repositório: /Users/gousero/Library/Mobile Documents/com~apple~CloudDocs/Abiente Dev/stick
Jogo: "Traços de Fúria", luta de stickmen em JavaScript puro, sem bundler; os scripts carregam na ordem do index.html.

REGRAS DE CONVIVÊNCIA (valem o tempo todo)
- Você NÃO está sozinho no código: outros agentes editam esta mesma pasta agora. Só escreva nos arquivos da sua lista.
  Não reverta, não apague e não "conserte" edição de outro agente; se algo alheio atrapalhar, anote no relatório final.
- A árvore git tem 466 alterações sem commit, do usuário. Proibido: git commit, stash, checkout, restore, reset, clean.
  Não reformate arquivos existentes.
- Leia antes de escrever: docs/plano-cosmos.md (§1 inteira e a sua seção), docs/COMBOS.md (§1 a §7, §4c, §4d, §4f) e
  CLAUDE.md. Modelos de qualidade: Iara (tide), Monge da Gravidade (monk) e Destiny (destiny).
- Arquivos de até 800 linhas. Textos do jogo em português do Brasil. Capturas em out/cosmos/<seu id>/.
- A simulação não lê apresentação nem acaso. Nada em src/engine/ é editado.

O QUE VOCÊ CONSTRÓI
Uma astronauta de capacete redondo, mochila, botas magnéticas e cabo. Mecânica AÇÃO E REAÇÃO: com as botas travadas
ela é firme e lenta; soltando as botas, fica à deriva, presa por um cabo a uma âncora no chão, e a direção do
controle não a move: só o RECUO dos próprios golpes e os jatos, que gastam combustível.
A ficha completa (silhueta, peças físicas, paleta, números da mecânica, golpes, dez combos fluidos, supremo, perfil
de movimento, sons e cuidados) está em docs/plano-cosmos.md §3.3; os atributos de partida, na tabela da §3.0.
Siga a ficha. Onde ela diz "nomes de partida", você pode trocar o nome do golpe, não a função dele.

SEUS ARQUIVOS (já existem como esboços vazios e já estão no index.html e no tools/scenarios.mjs; só preencha)
src/fighters/nauta.js · src/fighters/draw-nauta-rig.js · src/fighters/draw-nauta.js · src/fighters/draw-nauta-motion.js
src/moves/nauta.js · src/moves/nauta-special.js · src/moves/nauta-plus.js · src/moves/nauta-combos.js
src/fx/nauta.js · src/fx/nauta-combo.js · src/fx/nauta-cine.js · src/audio/sfx-nauta.js
tests/nauta.test.mjs · tools/scenarios-nauta.mjs
Pendência verificada na retomada de 11/11/2026: `nauta.HU` não acerta o alvo a 110 de distância em
`tests/sim.test.mjs:224`. Veja `out/cosmos/nauta/pendencias-coordenador.md` e corrija no golpe/pose novos,
com regressão de alcance; não altere o teste genérico nem o motor para ocultar a falha.
Arquivo passou de 800 linhas: crie um irmão (src/fx/nauta-<algo>.js) e acrescente UMA linha no index.html logo depois
da linha do irmão, com edição pontual (releia o arquivo na hora; nunca regrave o index.html inteiro).
NÃO edite: src/ui/menus.js, src/ui/select.js, docs/COMBOS.md, src/ai/*, src/v4/*, tests/harness.mjs nem arquivo de
outro lutador. A entrada em ROSTER_ORDER e a seção do COMBOS.md são do agente de integração: entregue o texto da
seção (no formato da §34 do COMBOS.md) no seu relatório final.

MOTOR 4.5
`engine: 4.5` em CHAR_DEFS.nauta; o perfil vai em src/fighters/draw-nauta-motion.js com defineMotion('nauta', {...}).
A API está em docs/plano-cosmos.md §2.3 e §2.4 e no código em src/v4/v45-*.js (leia; não edite). O movimento é metade
da entrega: poses de parado, de ar (subida, ápice, queda), de freada e de alerta, gestos soltos (`fid.*`), reações
próprias e o perfil por golpe para os golpes assinatura. Compare sempre com `--motor 4` nas capturas: a diferença tem
de aparecer.

ORDEM DE TRABALHO
1. Leia os três modelos (fighters, moves, fx, audio, tests e tools de tide, monk e destiny) e a sua ficha.
2. src/fighters/nauta.js com poses e locomoção, até a simulação carregar. Rode `node --check` depois de CADA gravação
   em src/fighters/nauta.js e src/moves/nauta*.js: um erro de sintaxe seu derruba os testes de todos os outros agentes.
3. Teste de identidade primeiro; depois os golpes de base. Use `loadCosmos('nauta')` de tests/cosmos-harness.mjs no
   seu teste, para ele não cair por causa de arquivo alheio em obra.
4. Mecânica: escreva os testes de cada regra antes do código (TDD). Estado só na simulação, com prefixo `nau`.
5. Especiais, projéteis, golpes por direção, aéreos, as 18 sequências; `node tools/strings.mjs nauta` até tudo `ok`.
6. Supremo (CINE), desenho, aparelho físico, perfil de movimento, efeitos, sons.
7. IA (`AI_PLUS.nauta` e `aiHook`), equilíbrio, capturas.

CUIDADOS DESTE LUTADOR
- À deriva ela é `air` com a gravidade corrigida no mesmo quadro (veja `trcHoldOn` do ink e o `afterState` da spark).
  Nada de editar o motor.
- A direção do controle não pode movê-la à deriva (senão vira a levitação da hex).
- O cabo prende ELA a um ponto do chão; não prende o oponente (corrente é do infernal).
- O teto de 420 tem de ficar ao alcance de um pulo duplo com golpe aéreo. A IA dela precisa saber voltar ao chão.
- Dois perfis de movimento (travada e à deriva) no mesmo defineMotion, trocados em hooks.pre.

PRONTO QUANDO (docs/plano-cosmos.md §6.2, com <id> = nauta)
- lista da §5 do COMBOS.md toda cumprida; tests/nauta.test.mjs passa com os testes pedidos na §6.2;
- strings `ok` nas três formas; teclado 10 de 10 nos três ritmos; equilíbrio entre 35% e 65%;
- capturas sem erro de página, silhueta legível a 30% de escala e em fundo claro;
- `node --test` inteiro sem regressão em relação a out/cosmos/baseline-tests.txt. Falha que cite só outro lutador ou
  cenário novo em obra não é sua: anote. Falha em lutador ou teste antigo é sua: investigue.
Rode os comandos da §6.2 na ordem.

RELATÓRIO FINAL
O que foi feito; resultado de cada comando da §6.2; números do equilíbrio; caminhos das capturas; o texto da seção
para o COMBOS.md; qualquer coisa alheia que atrapalhou; qualquer pedido para a integração (IA dos outros, motor).
```

### Prompt `char_astra`

```text
Você é o agente char_astra da atualização "The Cosmos Upgrade". Sua tarefa: criar o lutador Astra, a Cartógrafa do Céu (id `astra`,
prefixo `ast`) completo, no motor 4.5.

Repositório: /Users/gousero/Library/Mobile Documents/com~apple~CloudDocs/Abiente Dev/stick
Jogo: "Traços de Fúria", luta de stickmen em JavaScript puro, sem bundler; os scripts carregam na ordem do index.html.

REGRAS DE CONVIVÊNCIA (valem o tempo todo)
- Você NÃO está sozinho no código: outros agentes editam esta mesma pasta agora. Só escreva nos arquivos da sua lista.
  Não reverta, não apague e não "conserte" edição de outro agente; se algo alheio atrapalhar, anote no relatório final.
- A árvore git tem 466 alterações sem commit, do usuário. Proibido: git commit, stash, checkout, restore, reset, clean.
  Não reformate arquivos existentes.
- Leia antes de escrever: docs/plano-cosmos.md (§1 inteira e a sua seção), docs/COMBOS.md (§1 a §7, §4c, §4d, §4f) e
  CLAUDE.md. Modelos de qualidade: Iara (tide), Monge da Gravidade (monk) e Destiny (destiny).
- Arquivos de até 800 linhas. Textos do jogo em português do Brasil. Capturas em out/cosmos/<seu id>/.
- A simulação não lê apresentação nem acaso. Nada em src/engine/ é editado.

O QUE VOCÊ CONSTRÓI
Uma astrônoma de chapéu cônico e capa de estrelas, armada com uma luneta de latão que estica em três gomos.
Mecânica FOCO E EXPOSIÇÃO: ela escolhe uma distância focal (perto 140, médio 300, longe 520); golpe que acerta
nessa distância sai NÍTIDO (mais dano, mais atordoamento, 1 de Exposição) e fora dela sai borrado. A Exposição (até
3) paga uma constelação: Cruzeiro do Sul, Escorpião ou Órion.
A ficha completa (silhueta, peças físicas, paleta, números da mecânica, golpes, dez combos fluidos, supremo, perfil
de movimento, sons e cuidados) está em docs/plano-cosmos.md §3.4; os atributos de partida, na tabela da §3.0.
Siga a ficha. Onde ela diz "nomes de partida", você pode trocar o nome do golpe, não a função dele.

SEUS ARQUIVOS (já existem como esboços vazios e já estão no index.html e no tools/scenarios.mjs; só preencha)
src/fighters/astra.js · src/fighters/draw-astra-rig.js · src/fighters/draw-astra.js · src/fighters/draw-astra-motion.js
src/moves/astra.js · src/moves/astra-special.js · src/moves/astra-plus.js · src/moves/astra-combos.js
src/fx/astra.js · src/fx/astra-combo.js · src/fx/astra-cine.js · src/audio/sfx-astra.js
tests/astra.test.mjs · tools/scenarios-astra.mjs
Arquivo passou de 800 linhas: crie um irmão (src/fx/astra-<algo>.js) e acrescente UMA linha no index.html logo depois
da linha do irmão, com edição pontual (releia o arquivo na hora; nunca regrave o index.html inteiro).
NÃO edite: src/ui/menus.js, src/ui/select.js, docs/COMBOS.md, src/ai/*, src/v4/*, tests/harness.mjs nem arquivo de
outro lutador. A entrada em ROSTER_ORDER e a seção do COMBOS.md são do agente de integração: entregue o texto da
seção (no formato da §34 do COMBOS.md) no seu relatório final.

MOTOR 4.5
`engine: 4.5` em CHAR_DEFS.astra; o perfil vai em src/fighters/draw-astra-motion.js com defineMotion('astra', {...}).
A API está em docs/plano-cosmos.md §2.3 e §2.4 e no código em src/v4/v45-*.js (leia; não edite). O movimento é metade
da entrega: poses de parado, de ar (subida, ápice, queda), de freada e de alerta, gestos soltos (`fid.*`), reações
próprias e o perfil por golpe para os golpes assinatura. Compare sempre com `--motor 4` nas capturas: a diferença tem
de aparecer.

ORDEM DE TRABALHO
1. Leia os três modelos (fighters, moves, fx, audio, tests e tools de tide, monk e destiny) e a sua ficha.
2. src/fighters/astra.js com poses e locomoção, até a simulação carregar. Rode `node --check` depois de CADA gravação
   em src/fighters/astra.js e src/moves/astra*.js: um erro de sintaxe seu derruba os testes de todos os outros agentes.
3. Teste de identidade primeiro; depois os golpes de base. Use `loadCosmos('astra')` de tests/cosmos-harness.mjs no
   seu teste, para ele não cair por causa de arquivo alheio em obra.
4. Mecânica: escreva os testes de cada regra antes do código (TDD). Estado só na simulação, com prefixo `ast`.
5. Especiais, projéteis, golpes por direção, aéreos, as 18 sequências; `node tools/strings.mjs astra` até tudo `ok`.
6. Supremo (CINE), desenho, aparelho físico, perfil de movimento, efeitos, sons.
7. IA (`AI_PLUS.astra` e `aiHook`), equilíbrio, capturas.

CUIDADOS DESTE LUTADOR
- Não é fila nem receita (isso é do ink): um número de Exposição e três níveis do mesmo golpe.
- A faixa nítida é medida no quadro do contato, por estado da simulação.
- `rig.weapon: 'bo'` desenha o bastão do Monge do Vento: desligue pelo look e desenhe a luneta (veja como a edict fez
  com a vara).
- A pose de parado muda com o foco: o jogador lê o foco pela silhueta.
- Se ficar abaixo de 40% no equilíbrio, suba o borrado de 0,85 para 0,9.

PRONTO QUANDO (docs/plano-cosmos.md §6.2, com <id> = astra)
- lista da §5 do COMBOS.md toda cumprida; tests/astra.test.mjs passa com os testes pedidos na §6.2;
- strings `ok` nas três formas; teclado 10 de 10 nos três ritmos; equilíbrio entre 35% e 65%;
- capturas sem erro de página, silhueta legível a 30% de escala e em fundo claro;
- `node --test` inteiro sem regressão em relação a out/cosmos/baseline-tests.txt. Falha que cite só outro lutador ou
  cenário novo em obra não é sua: anote. Falha em lutador ou teste antigo é sua: investigue.
Rode os comandos da §6.2 na ordem.

RELATÓRIO FINAL
O que foi feito; resultado de cada comando da §6.2; números do equilíbrio; caminhos das capturas; o texto da seção
para o COMBOS.md; qualquer coisa alheia que atrapalhou; qualquer pedido para a integração (IA dos outros, motor).
```

### Prompt `char_peri`

```text
Você é o agente char_peri da atualização "The Cosmos Upgrade". Sua tarefa: criar o lutador Peri, o Cometa (id `peri`,
prefixo `cmt`) completo, no motor 4.5.

Repositório: /Users/gousero/Library/Mobile Documents/com~apple~CloudDocs/Abiente Dev/stick
Jogo: "Traços de Fúria", luta de stickmen em JavaScript puro, sem bundler; os scripts carregam na ordem do index.html.

REGRAS DE CONVIVÊNCIA (valem o tempo todo)
- Você NÃO está sozinho no código: outros agentes editam esta mesma pasta agora. Só escreva nos arquivos da sua lista.
  Não reverta, não apague e não "conserte" edição de outro agente; se algo alheio atrapalhar, anote no relatório final.
- A árvore git tem 466 alterações sem commit, do usuário. Proibido: git commit, stash, checkout, restore, reset, clean.
  Não reformate arquivos existentes.
- Leia antes de escrever: docs/plano-cosmos.md (§1 inteira e a sua seção), docs/COMBOS.md (§1 a §7, §4c, §4d, §4f) e
  CLAUDE.md. Modelos de qualidade: Iara (tide), Monge da Gravidade (monk) e Destiny (destiny).
- Arquivos de até 800 linhas. Textos do jogo em português do Brasil. Capturas em out/cosmos/<seu id>/.
- A simulação não lê apresentação nem acaso. Nada em src/engine/ é editado.

O QUE VOCÊ CONSTRÓI
Um cometa corredor: cabeça de gelo facetada e duas caudas (poeira e íons) que apontam sempre para longe do
oponente. Mecânica ÓRBITA: ele entra em órbita EM VOLTA DO OPONENTE, numa elipse que passa por cima da cabeça,
rápido perto do chão (periélio) e quase parado no alto (afélio); pode sair pela tangente no Estilingue, com bônus
conforme a velocidade. O mais móvel dos cinco, com pouca vida.
A ficha completa (silhueta, peças físicas, paleta, números da mecânica, golpes, dez combos fluidos, supremo, perfil
de movimento, sons e cuidados) está em docs/plano-cosmos.md §3.5; os atributos de partida, na tabela da §3.0.
Siga a ficha. Onde ela diz "nomes de partida", você pode trocar o nome do golpe, não a função dele.

SEUS ARQUIVOS (já existem como esboços vazios e já estão no index.html e no tools/scenarios.mjs; só preencha)
src/fighters/peri.js · src/fighters/draw-peri-rig.js · src/fighters/draw-peri.js · src/fighters/draw-peri-motion.js
src/moves/peri.js · src/moves/peri-special.js · src/moves/peri-plus.js · src/moves/peri-combos.js
src/fx/peri.js · src/fx/peri-combo.js · src/fx/peri-cine.js · src/audio/sfx-peri.js
tests/peri.test.mjs · tools/scenarios-peri.mjs
Arquivo passou de 800 linhas: crie um irmão (src/fx/peri-<algo>.js) e acrescente UMA linha no index.html logo depois
da linha do irmão, com edição pontual (releia o arquivo na hora; nunca regrave o index.html inteiro).
NÃO edite: src/ui/menus.js, src/ui/select.js, docs/COMBOS.md, src/ai/*, src/v4/*, tests/harness.mjs nem arquivo de
outro lutador. A entrada em ROSTER_ORDER e a seção do COMBOS.md são do agente de integração: entregue o texto da
seção (no formato da §34 do COMBOS.md) no seu relatório final.

MOTOR 4.5
`engine: 4.5` em CHAR_DEFS.peri; o perfil vai em src/fighters/draw-peri-motion.js com defineMotion('peri', {...}).
A API está em docs/plano-cosmos.md §2.3 e §2.4 e no código em src/v4/v45-*.js (leia; não edite). O movimento é metade
da entrega: poses de parado, de ar (subida, ápice, queda), de freada e de alerta, gestos soltos (`fid.*`), reações
próprias e o perfil por golpe para os golpes assinatura. Compare sempre com `--motor 4` nas capturas: a diferença tem
de aparecer.

ORDEM DE TRABALHO
1. Leia os três modelos (fighters, moves, fx, audio, tests e tools de tide, monk e destiny) e a sua ficha.
2. src/fighters/peri.js com poses e locomoção, até a simulação carregar. Rode `node --check` depois de CADA gravação
   em src/fighters/peri.js e src/moves/peri*.js: um erro de sintaxe seu derruba os testes de todos os outros agentes.
3. Teste de identidade primeiro; depois os golpes de base. Use `loadCosmos('peri')` de tests/cosmos-harness.mjs no
   seu teste, para ele não cair por causa de arquivo alheio em obra.
4. Mecânica: escreva os testes de cada regra antes do código (TDD). Estado só na simulação, com prefixo `cmt`.
5. Especiais, projéteis, golpes por direção, aéreos, as 18 sequências; `node tools/strings.mjs peri` até tudo `ok`.
6. Supremo (CINE), desenho, aparelho físico, perfil de movimento, efeitos, sons.
7. IA (`AI_PLUS.peri` e `aiHook`), equilíbrio, capturas.

CUIDADOS DESTE LUTADOR
- Não é teleporte: o caminho é contínuo, desenhado em pontilhado e interrompível por qualquer golpe.
- Em órbita ele é `air` com a posição escrita por ângulo no `afterState`; ao sair, converta para vx/vy de verdade.
- Parede: se a elipse não cabe, o raio encolhe; se nem assim, a órbita não começa (evento cmtNoRoom).
- O afélio lento é a brecha do oponente: não tire.
- Quem orbita é ELE; nada de peças em órbita em volta dele como mecânica (isso é do jian e do monk).

PRONTO QUANDO (docs/plano-cosmos.md §6.2, com <id> = peri)
- lista da §5 do COMBOS.md toda cumprida; tests/peri.test.mjs passa com os testes pedidos na §6.2;
- strings `ok` nas três formas; teclado 10 de 10 nos três ritmos; equilíbrio entre 35% e 65%;
- capturas sem erro de página, silhueta legível a 30% de escala e em fundo claro;
- `node --test` inteiro sem regressão em relação a out/cosmos/baseline-tests.txt. Falha que cite só outro lutador ou
  cenário novo em obra não é sua: anote. Falha em lutador ou teste antigo é sua: investigue.
Rode os comandos da §6.2 na ordem.

RELATÓRIO FINAL
O que foi feito; resultado de cada comando da §6.2; números do equilíbrio; caminhos das capturas; o texto da seção
para o COMBOS.md; qualquer coisa alheia que atrapalhou; qualquer pedido para a integração (IA dos outros, motor).
```

### Prompt `stage_acrecao`

```text
Você é o agente stage_acrecao da atualização "The Cosmos Upgrade". Sua tarefa: criar o cenário Disco de Acreção (id `acrecao`,
prefixo `acr`). Você entra na primeira leva da fase 1, junto com os cinco agentes de lutador.

Repositório: /Users/gousero/Library/Mobile Documents/com~apple~CloudDocs/Abiente Dev/stick
Jogo: "Traços de Fúria", luta de stickmen em JavaScript puro, sem bundler; os scripts carregam na ordem do index.html.

REGRAS DE CONVIVÊNCIA (valem o tempo todo)
- Você NÃO está sozinho no código: outros agentes editam esta mesma pasta agora. Só escreva nos arquivos da sua lista.
  Não reverta, não apague e não "conserte" edição de outro agente; se algo alheio atrapalhar, anote no relatório final.
- A árvore git tem 466 alterações sem commit, do usuário. Proibido: git commit, stash, checkout, restore, reset, clean.
  Não reformate arquivos existentes.
- Leia antes de escrever: docs/plano-cosmos.md (§1 inteira e a sua seção), docs/COMBOS.md (§1 a §7, §4c, §4d, §4f) e
  CLAUDE.md. Modelos de qualidade: Iara (tide), Monge da Gravidade (monk) e Destiny (destiny).
- Arquivos de até 800 linhas. Textos do jogo em português do Brasil. Capturas em out/cosmos/<seu id>/.
- A simulação não lê apresentação nem acaso. Nada em src/engine/ é editado.

O QUE VOCÊ CONSTRÓI
Uma laje de rocha na beira de um buraco negro. O buraco fica no alto do céu; o disco de acreção, branco e laranja,
passa atrás dos lutadores e é o fundo claro da luta. Destroços em órbitas de Kepler de verdade; lascas que sobem em
espiral; o pano dos lutadores puxado para o buraco; no KO, o buraco engole por dois segundos.
A ficha completa (camadas, física, reações, música, sons, custo) está em docs/plano-cosmos.md §4.1; os testes, na
§4.3. Leia também a "Decisão sobre a gravidade" no começo da §4: o cenário é só apresentação e não muda regra da luta.

SEUS ARQUIVOS (já existem como esboços vazios e já estão no index.html e no tools/scenarios.mjs; só preencha)
src/stages/acrecao-world.js · src/stages/acrecao-art.js · src/stages/acrecao.js
tests/stage-acrecao.test.mjs · tools/scenarios-acrecao.mjs
NÃO edite: src/engine/stage.js, src/audio/music.js, src/scene/biombo.js, src/ui/*, docs/COMBOS.md nem outro cenário.
O texto da seção do COMBOS.md vai no seu relatório final; quem grava é o agente de integração.

COMO FAZER
1. Leia src/engine/stage.js, src/scene/biombo.js e os três arquivos do Abismo Violeta (src/stages/abismo*.js), com
   tests/stage-abismo.test.mjs e tools/scenarios-abismo.mjs. Veja também beco e necropole.
2. Escreva tests/stage-acrecao.test.mjs primeiro (esqueleto do teste do abismo), depois a física em acrecao-world.js,
   depois a pintura em acrecao-art.js (tudo que é estático no Biombo; o que se move vai por cima), por fim
   defineStage, sons (SFX.acr*) e SONGS.acrecao com `voice` em acrecao.js.
3. Os lutadores são quase pretos: a faixa onde eles ficam é clara ou média. Escuro só no alto da tela. Nada do
   primeiro plano cobre o tronco de um lutador.
4. Tudo congela no hitstop. Nada de valor não finito. Respeite os tetos de contagem da ficha.
5. Nas capturas use lutadores antigos (tide e monk), não os novos, que ainda estão em obra.
6. Confira com `rg` que nenhum nome global seu (acr*) já existe.

PRONTO QUANDO (docs/plano-cosmos.md §6.3, com <id> = acrecao)
- tests/stage-acrecao.test.mjs passa com os oito grupos da §4.3; os testes dos outros cenários continuam passando;
- capturas com a faixa da luta clara, lutadores legíveis, cartão do cenário correto; custo dentro do teto;
- `node --test` inteiro sem regressão em relação a out/cosmos/baseline-tests.txt (falha que cite só lutador novo em
  obra não é sua: anote).
Rode os comandos da §6.3 na ordem.

RELATÓRIO FINAL
O que foi feito; resultado de cada comando; custo medido; caminhos das capturas; o texto da seção para o COMBOS.md;
qualquer coisa alheia que atrapalhou.
```

### Prompt `stage_lunar`

```text
Você é o agente stage_lunar da atualização "The Cosmos Upgrade". Sua tarefa: criar o cenário Mar da Serenidade (id `lunar`,
prefixo `lun`). Você entra na segunda leva da fase 1, na vaga do primeiro agente que terminar; os agentes de lutador ainda
estão trabalhando.

Repositório: /Users/gousero/Library/Mobile Documents/com~apple~CloudDocs/Abiente Dev/stick
Jogo: "Traços de Fúria", luta de stickmen em JavaScript puro, sem bundler; os scripts carregam na ordem do index.html.

REGRAS DE CONVIVÊNCIA (valem o tempo todo)
- Você NÃO está sozinho no código: outros agentes editam esta mesma pasta agora. Só escreva nos arquivos da sua lista.
  Não reverta, não apague e não "conserte" edição de outro agente; se algo alheio atrapalhar, anote no relatório final.
- A árvore git tem 466 alterações sem commit, do usuário. Proibido: git commit, stash, checkout, restore, reset, clean.
  Não reformate arquivos existentes.
- Leia antes de escrever: docs/plano-cosmos.md (§1 inteira e a sua seção), docs/COMBOS.md (§1 a §7, §4c, §4d, §4f) e
  CLAUDE.md. Modelos de qualidade: Iara (tide), Monge da Gravidade (monk) e Destiny (destiny).
- Arquivos de até 800 linhas. Textos do jogo em português do Brasil. Capturas em out/cosmos/<seu id>/.
- A simulação não lê apresentação nem acaso. Nada em src/engine/ é editado.

O QUE VOCÊ CONSTRÓI
Uma planície de regolito na Lua, de dia: chão cinza-claro, céu preto, a Terra parada no alto. Sem ar: a poeira sobe
em parábola limpa com 1/6 da gravidade e sem arrasto, as pegadas ficam, a bandeira só se mexe quando sacudida e
demora a parar, o pano dos lutadores cai devagar.
A ficha completa (camadas, física, reações, música, sons, custo) está em docs/plano-cosmos.md §4.2; os testes, na
§4.3. Leia também a "Decisão sobre a gravidade" no começo da §4: o cenário é só apresentação e não muda regra da luta.

SEUS ARQUIVOS (já existem como esboços vazios e já estão no index.html e no tools/scenarios.mjs; só preencha)
src/stages/lunar-world.js · src/stages/lunar-art.js · src/stages/lunar.js
tests/stage-lunar.test.mjs · tools/scenarios-lunar.mjs
NÃO edite: src/engine/stage.js, src/audio/music.js, src/scene/biombo.js, src/ui/*, docs/COMBOS.md nem outro cenário.
O texto da seção do COMBOS.md vai no seu relatório final; quem grava é o agente de integração.

COMO FAZER
1. Leia src/engine/stage.js, src/scene/biombo.js e os três arquivos do Abismo Violeta (src/stages/abismo*.js), com
   tests/stage-abismo.test.mjs e tools/scenarios-abismo.mjs. Veja também beco e necropole.
2. Escreva tests/stage-lunar.test.mjs primeiro (esqueleto do teste do abismo), depois a física em lunar-world.js,
   depois a pintura em lunar-art.js (tudo que é estático no Biombo; o que se move vai por cima), por fim
   defineStage, sons (SFX.lun*) e SONGS.lunar com `voice` em lunar.js.
3. Os lutadores são quase pretos: a faixa onde eles ficam é clara ou média. Escuro só no alto da tela. Nada do
   primeiro plano cobre o tronco de um lutador.
4. Tudo congela no hitstop. Nada de valor não finito. Respeite os tetos de contagem da ficha.
5. Nas capturas use lutadores antigos (tide e monk), não os novos, que ainda estão em obra.
6. Confira com `rg` que nenhum nome global seu (lun*) já existe.

PRONTO QUANDO (docs/plano-cosmos.md §6.3, com <id> = lunar)
- tests/stage-lunar.test.mjs passa com os oito grupos da §4.3; os testes dos outros cenários continuam passando;
- capturas com a faixa da luta clara, lutadores legíveis, cartão do cenário correto; custo dentro do teto;
- `node --test` inteiro sem regressão em relação a out/cosmos/baseline-tests.txt (falha que cite só lutador novo em
  obra não é sua: anote).
Rode os comandos da §6.3 na ordem.

RELATÓRIO FINAL
O que foi feito; resultado de cada comando; custo medido; caminhos das capturas; o texto da seção para o COMBOS.md;
qualquer coisa alheia que atrapalhou.
```

### Prompt `integracao`

```text
Você é o agente integracao da atualização "The Cosmos Upgrade". Os outros agentes já terminaram: o motor 4.5, cinco
lutadores (holy, pulsar, nauta, astra, peri) e dois cenários (acrecao, lunar). Sua tarefa: ligar tudo ao jogo,
verificar o conjunto e corrigir o que sobrou. Você roda sozinho.

Repositório: /Users/gousero/Library/Mobile Documents/com~apple~CloudDocs/Abiente Dev/stick
Jogo: "Traços de Fúria", luta de stickmen em JavaScript puro, sem bundler; os scripts carregam na ordem do index.html.

REGRAS DE CONVIVÊNCIA (valem o tempo todo)
- Você NÃO está sozinho no código: outros agentes editam esta mesma pasta agora. Só escreva nos arquivos da sua lista.
  Não reverta, não apague e não "conserte" edição de outro agente; se algo alheio atrapalhar, anote no relatório final.
- A árvore git tem 466 alterações sem commit, do usuário. Proibido: git commit, stash, checkout, restore, reset, clean.
  Não reformate arquivos existentes.
- Leia antes de escrever: docs/plano-cosmos.md (§1 inteira e a sua seção), docs/COMBOS.md (§1 a §7, §4c, §4d, §4f) e
  CLAUDE.md. Modelos de qualidade: Iara (tide), Monge da Gravidade (monk) e Destiny (destiny).
- Arquivos de até 800 linhas. Textos do jogo em português do Brasil. Capturas em out/cosmos/<seu id>/.
- A simulação não lê apresentação nem acaso. Nada em src/engine/ é editado.
(Nesta fase você pode corrigir os arquivos dos oito agentes anteriores. Continua proibido mexer em lutador, teste ou
motor antigo, e em qualquer coisa do git.)

LEIA PRIMEIRO
docs/plano-cosmos.md inteiro, e os relatórios finais dos oito agentes (pedidos para a integração, textos para o
COMBOS.md, problemas anotados).

O QUE FAZER
1. src/ui/menus.js: acrescente 'holy', 'pulsar', 'nauta', 'astra', 'peri' no fim de ROSTER_ORDER, nessa ordem.
2. src/ui/select.js: HOME_STAGE com holy, pulsar e peri em 'acrecao'; nauta e astra em 'lunar'.
3. tests/cosmos.test.mjs e tools/scenarios-cosmos.mjs (mais o import e o `...cosmosScn` em tools/scenarios.mjs):
   conteúdo na §6.4 do plano. Cenários de captura: cosmosSelecao (os cinco cartões, com o selo 4.5), cosmosCenarios
   (os dois no carrossel), cosmosCruzado (os dez pares entre os cinco, um quadro de luta de cada).
4. Rode tudo da §6.4. Para cada falha: ache a causa e corrija no arquivo do lutador ou do cenário novo. Se a causa
   for regressão num lutador antigo, o conserto é desfazer o que a atualização mudou, nunca editar o lutador antigo.
5. Equilíbrio: os cinco entre 35% e 65%, e nenhum antigo fora da faixa em que estava. Ajuste só números dos novos
   (as fichas dizem qual número mexer primeiro). Se a IA dos antigos precisar conhecer uma mecânica nova (por
   exemplo, sair do Horizonte do BlackHoly ou pegar o Peri no afélio), a mudança em src/ai/ai-brain.js tem de ser
   mínima, guardada por `typeof` e sem efeito nas partidas que não têm o lutador novo: prove com o determinismo de
   tests/sim.test.mjs e de tests/ai-levels.test.mjs.
6. Confira os nomes globais: nenhum repetido entre os cinco nem com o elenco (poses, PROJ, CINE, GENERIC_ANIMS, SFX,
   eventos).
7. Confira o movimento: para cada um dos cinco, compare as capturas `vitrine`, `filme:andar`, `filme:pulo` e
   `<id>Parado` com e sem `--motor 4`. A camada 4.5 tem de aparecer e nenhum membro pode sair do lugar.
8. docs/COMBOS.md: acrescente "§4g Motor 4.5" depois da §4f e, no fim, uma seção por lutador e uma por cenário, com os
   textos dos relatórios, revisados contra o código final. Só acrescentar.
9. docs/PERSONAGENS-FUTUROS.md: uma linha "Feitos na Cosmos Upgrade" com os cinco.

PRONTO QUANDO
Todos os critérios da §6.4 do plano. `node --test` inteiro sem nenhuma falha que não esteja em
out/cosmos/baseline-tests.txt.

RELATÓRIO FINAL
Lista do que foi ligado; tabela de testes (antes, depois); tabela do equilíbrio dos 39; o que você corrigiu em cada
lutador ou cenário e por quê; o que ficou pendente, se ficou; caminhos das capturas finais. Não faça commit: quem
decide é o usuário.
```

---

## 8. Riscos

| risco | como tratar |
|---|---|
| Erro de sintaxe de um agente derruba o pacote de simulação de todos | `node --check` a cada gravação; `loadCosmos(id)` isola o teste de cada lutador; arquivos gravados inteiros |
| Dois agentes regravam o `index.html` ao mesmo tempo e um perde linhas | o andaime da fase 0 já põe todas as linhas; na fase 1 ninguém precisa tocar nele, salvo uma linha de arquivo irmão, com edição pontual e conferência por `rg` |
| O motor 4.5 muda o movimento de um lutador antigo | a vista nova é outra classe, escolhida só por `engine: 4.5`; impressão digital dupla no `tests/motor45.test.mjs`; nenhuma constante do 4.0 alterada |
| A camada de movimento desalinha o desenho e a hitbox | ativos exatos (teste), amassar zero nos ativos, teto de 14% |
| Cinco agentes descobrem defeitos diferentes no motor e cada um "conserta" | só o `motor45` edita `v45-*`; os lutadores contornam com `hooks` e relatam; a integração consolida |
| Nomes globais repetidos entre lutadores feitos em paralelo | prefixo obrigatório por lutador; `tests/cosmos.test.mjs` confere |
| Mecânicas novas parecem as antigas | tabela da §3.0 e a lista de cuidados de cada ficha; a integração revisa |
| A IA dos antigos não entende o Horizonte, a deriva ou a órbita e o equilíbrio estoura | medir no `equilibrio`; ajustar primeiro os números do novo; mexer em `ai-brain.js` só na integração, com guarda e prova de determinismo |
| `lun*` ou outro prefixo bate em nome que já existe (o `hood` tem "luar") | conferir com `rg` antes de criar cada nome |
| Cenário escuro engole os lutadores | faixa clara obrigatória atrás da luta nos dois; captura a 30% de escala como critério |
| Custo do 4.5 em aparelho fraco | no máximo 3 `sampleAnim` a mais, sem alocação por quadro, `tools/perf.mjs` antes e depois |
| `node --test` inteiro fica vermelho durante a fase 1 por lutador em obra | esperado; cada agente separa o que é seu; o veredito final é da integração contra a linha de base |

Nota de realização sobre o risco do desalinhamento: o teste garante o alvo exato; para o desenho, a régua realizada é o
erro em relação à hitbox no máximo 12 u acima do erro do 4.0 (`tests/motor45-regressoes.test.mjs`; nota da §2.1).
