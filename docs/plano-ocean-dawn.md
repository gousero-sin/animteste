# Plano: The Ocean Dawn

Atualização com **5 lutadores novos**, a **reforma total da Feiticeira do Caos** para o motor 4.5, **3 cenários
novos** e a primeira **mecânica de palco que entra nas regras** (Palco Vivo), no tema do mar ao amanhecer.
Quem executa são agentes separados, um para cada coisa, trabalhando ao mesmo tempo **na mesma pasta**. Cada agente
segue a sua seção deste arquivo, a sua ficha em `docs/plano-ocean-dawn-lutadores.md` (lutadores) e o `docs/COMBOS.md`
(§1 a §7, §4c, §4d, §4f e §4g).

| o quê | id | nome | agente |
|---|---|---|---|
| regras | — | Palco Vivo (regras de palco na simulação) + andaime da atualização | `palco` |
| gráfico | — | Espelho (água dos cenários) + Relógio da Alvorada + Molhado | `espelho` |
| lutador | `alga` | Sargaça, a Floresta que Anda | `char_alga` |
| lutador | `koi` | Koi, a Carpa que Sobe a Cachoeira | `char_koi` |
| lutador | `crab` | Chama-Maré, o Caranguejo de Casca Emprestada | `char_crab` |
| lutador | `ipu` | Ipupiara, o Afogador da Costa | `char_ipu` |
| lutador | `levi` | Tiamara, a Voz do Leviatã | `char_levi` |
| reforma | `hex` | Feiticeira do Caos, do motor 3.0 para o 4.5 | `revamp_hex` |
| cenário | `conves` | Convés ao Amanhecer (regra: Balanço) | `stage_conves` |
| cenário | `recife` | Recife na Maré Baixa (regra: Maré) | `stage_recife` |
| cenário | `quebramar` | Quebra-Mar (regra: Arrebentação) | `stage_quebramar` |
| fecho | — | Integração e verificação final | `integracao` |

Prefixos: `alg`, `koi`, `crb`, `ipu`, `lvt`, `hex` (lutadores), `cnv`, `rcf`, `qbm` (cenários), `esp` (Espelho), `alv`
(Alvorada), `mlh` (Molhado), `pvv` (Palco Vivo). Uma busca em `src/` em 16/11/2026 não achou nenhum identificador
com os prefixos novos nem os ids da tabela (fora a `hex`, que já existe). O agente `palco` repete a busca na fase 0.

---

## 1. Visão e regras gerais

**Visão.** A Cosmos olhou para cima; a Ocean Dawn olha para o horizonte. Cada luta começa no fim da noite e termina
com o sol nascendo. Os cinco lutadores novos são do mar e têm água no corpo e nos golpes: uma floresta de algas,
uma carpa que vira dragão, um caranguejo, um monstro que afoga e a sacerdotisa de uma serpente gigante. O que
continua sendo só da Iara das Marés é a **água que se conserva no chão** (as 100 unidades, a poça, o fluido do
palco). Os três cenários são os primeiros em que o palco muda a luta. E a Feiticeira do Caos, o lutador mais
simples do elenco, é refeita no padrão de hoje.

**Regras que valem para todos os agentes.**

1. **Padrão de qualidade.** Iara das Marés (`tide`), Monge da Gravidade (`monk`) e Destiny (`destiny`) são os
   modelos. Antes de escrever, leia os arquivos deles em `src/fighters`, `src/moves`, `src/fx`, `src/audio`, `tests`
   e `tools`. Cada lutador tem silhueta e roupa próprias, peça física, efeitos e sons próprios, 49 golpes com `name`
   em português, dez combos fluidos com coreografia única, supremo com cinemática de 250 ou mais de dano e uma
   mecânica que ninguém mais tem. Passar nos testes não basta: compare tamanho e capturas com a vitrine da Iara.
   Arquivos de até 800 linhas; funções curtas.
2. **Nada muda nos lutadores atuais**, com uma exceção: a `hex`, que é do agente `revamp_hex`. Nenhum outro
   arquivo de lutador, golpe, efeito, som ou teste existente é editado, fora os compartilhados da §6.2.
3. **A árvore git tem 547 alterações sem commit, do usuário.** Não rode `git commit`, `git stash`, `git checkout`,
   `git restore`, `git reset` nem `git clean`. Não reformate arquivos. Você pode ler `git status` e `git diff`.
4. **Você não está sozinho no código.** Outros agentes editam a mesma pasta agora. Só escreva nos arquivos da sua
   lista (§6). Não reverta, não "conserte" e não apague edições de outros, nem que um teste alheio falhe por causa
   delas: anote no relatório final.
5. **A simulação não lê apresentação nem acaso.** Mecânica de lutador é estado da simulação em `src/moves/<id>.js`,
   com os ganchos que já existem (`onTick`, `afterState`, `canStart`, `modHit`, `onContact`, `onDefend`, `onTaut`,
   `aiHook`). Regra de palco é estado da simulação em `src/rules/<id>.js`. `src/stages/` e `src/scene/` são só
   apresentação. Detecte coisas por comparação de estado; o resultado tem de ser igual com o lutador no slot 0 ou
   no 1.
6. **`src/engine/` só é editado pelo agente `palco`**, e só `sim.js` (e `replay.js`, se for lá que o replay guarda
   as opções da partida). Lutador nenhum mexe no motor.
7. **Prefixo em tudo que é global**: poses, animações em `GENERIC_ANIMS`, projéteis (`PROJ.*`), cinemáticas
   (`CINE.*`), eventos, sons e efeitos. Antes de criar um nome, confira com `rg` que ele não existe.
8. **Arquivo de simulação nunca fica quebrado.** `tests/harness.mjs` junta todos os scripts de simulação do
   `index.html` num pacote só: um erro de sintaxe seu derruba os testes de todos. Rode `node --check <arquivo>`
   depois de cada gravação em `src/fighters/<id>.js`, `src/moves/<id>*.js` e `src/rules/*.js`, e grave arquivos
   inteiros de uma vez.
9. **Fundo claro na faixa da luta.** Os lutadores são quase pretos. Lutador claro ou escuro demais leva contorno
   de tinta ou fio de luz.
10. **Saídas de captura** em `out/ocean/<id>/`. Nada de imagem solta em `out/`.
11. **Trabalho de arte não vai para modelo menor.** Desenho, aparelho físico, efeitos e cinemática são feitos pelo
    próprio agente, no modelo mais capaz disponível.

**Linha de base dos testes.** O agente `palco` grava a saída de `node --test` de antes da atualização em
`out/ocean/baseline-tests.txt`. "Sem regressão" quer dizer: todo teste que passava ali continua passando. Os seis
`tests/hex-*.test.mjs` saem dessa conta quando o `revamp_hex` os reescrever.
Gravada em 16/11/2026: **1343 testes, 1340 aprovados, 3 falhas**, todas em `tests/sim.test.mjs` e todas do `curu`
(cada botão em cada direção; dois leves e mais um disparam o combo fluido; a mesma entrada faz as 3 etapas). São
anteriores a esta atualização (nenhum agente dela toca no Curupira). No `out/ocean/baseline-equilibrio.txt` o `curu`
está com 3% de vitórias pelo mesmo motivo.

---

## 2. Palco Vivo (regras de palco na simulação)

### 2.1 O que é e o que muda no motor

Hoje a simulação não conhece o cenário: `createMatch` (em `src/engine/sim.js`) recebe `p1`, `p2`, `seed`, `training`,
`skipIntro`, `labels` e `winsNeeded`; `src/main.js` (linha 29) nem passa o cenário. O Palco Vivo acrescenta uma opção,
`rule`, e três pontos de chamada. Sem `rule`, nenhum deles roda.

```js
// src/engine/sim.js (acréscimos; nada do que existe muda de lugar)
const STAGE_RULES = {};
function defineStageRule(def) { STAGE_RULES[def.id] = def; return def; }

// createMatch: M.ruleId = STAGE_RULES[opts.rule] ? opts.rule : null; M.ruleS = null;
// startRound:  M.ruleS = M.ruleId ? STAGE_RULES[M.ruleId].init(M) : null;
// stepMatch, só depois das saídas antecipadas de hitstop, cinemática e super flash:
//   const R = M.ruleId && M.phase === 'fight' ? STAGE_RULES[M.ruleId] : null;
//   const x0 = A.x, x1 = B.x;                 antes de stepFighterTimed
//   if (R) R.post(M, M.ruleS, x0, x1);        depois dos dois stepFighterTimed
//   if (R) R.tick(M, M.ruleS);                depois de combatStep
```

**`M` só guarda o id da regra e o estado dela, nunca a regra.** `src/engine/replay.js` tira instantâneos de `M` e
re-simula a partir deles: um objeto com funções dentro de `M` pode quebrar a cópia. `M.ruleId` é texto e `M.ruleS` é
um objeto só de números, então o replay passa a cobrir a regra sem edição própria. Confira isso no teste 10 da §2.3;
só edite `replay.js` se o teste mostrar que precisa.

- `init(M)` devolve o estado da regra para o round (objeto simples, só números).
- `post(M, S, x0, x1)` corrige a posição dos lutadores depois do passo deles e antes de `resolvePush`. É assim que
  uma regra freia ou empurra sem tocar em `src/engine/fighter.js`: ela devolve ou soma parte do deslocamento do
  quadro, como o Horizonte do BlackHoly faz no `afterState`.
- `tick(M, S)` anda o relógio da regra, emite os avisos (`emit(M, 'pvv…')`) e aplica os eventos dela. Pode ler os
  eventos do quadro em `M.events` para saber **se** houve `wallBounce` e de quem, nunca para decidir pela ordem.
- `aiHint(M, S, F)` devolve `{ wait, safe }` (quadros até o próximo evento e o que evita: `'air'`, `'block'` ou
  um lado). Não é chamado pela simulação: é para a IA.
- Como a regra roda depois das saídas antecipadas, ela **não anda em hitstop, cinemática nem super flash**.

**O que uma regra pode fazer** (lista fechada):

| pode | não pode |
|---|---|
| frear ou empurrar o deslocamento horizontal de quem está em estado livre no chão (`idle`, `walk`, `run`, `dash`, `backdash`, `brake`, `land`, `block`) ou caído (`down`) | mexer em quem está em `attack`, `hitstun`, `juggle`, `grabbed`, `cine` ou `cineVictim` |
| dar dano pequeno e fixo num evento com aviso, com piso de 1 de vida (regra nunca nocauteia) | mudar gravidade, pulo, hitbox ou dano de golpe |
| trocar o desfecho de um `wallBounce` | criar estado novo de lutador (use os que existem) |

Com isso, alcance de golpe, sequências e combos aéreos dos 40 lutadores não mudam.

**Exceção única, decidida em 16/11/2026 (revisão do `palco`):** a onda da Arrebentação (§2.2) é um evento com aviso
que **acerta** como um golpe: quem está em `attack` sem armadura ativa é tirado do golpe (22, `hitstun` de 16) e
empurrado **nesse `hitstun` da própria onda**; com armadura ativa, só o dano entra. Fora isso, a tabela vale à letra
também para a onda: o empurrão dela (inclusive o de quem defendeu) acaba de vez no quadro em que o lutador ataca,
pula, sai do chão ou leva outro acerto, e nenhuma regra arrasta o outro lutador pela distância máxima (o deslocamento
de regra para de afastar em `ARENA.maxSep`, 960). Quem está em `blockstun` conta como `block` para o empurrão de
defesa. A decisão segue a §2.2 ("não interrompe quem está em `attack` com armadura ativa"), que já supunha que sem
armadura a onda interrompe; sem ela, atacar na hora da onda a anularia.

**Fora do motor**, o `palco` edita:

- `src/main.js`: a função `stageRuleOf(stage, query, data)` e `rule: stageRuleOf(...)` na chamada de `createMatch`.
  Devolve a regra do cenário quando ele tem `rule` e a chave está ligada (`data.stageRules !== false`). No endereço,
  `?regra=0` desliga e `?regra=<id>` **força** essa regra em qualquer cenário (é o que `tools/shot.mjs --regra` usa).
- `src/ui/select.js` (tela de cenário): o cartão de cenário com regra mostra **REGRA: <nome>** (o `name` da regra,
  "(DESLIGADA)" com a chave desligada) logo acima do nome do cenário; a chave **Regras de palco: ligadas /
  desligadas** (`Settings.data.stageRules`, ligada por padrão) é um botão no canto de cima à direita (toque troca) e
  ↑ ou ↓ troca. **Mudou:** antes ↑/↓ também andavam no carrossel; agora só ← e → andam.
- `defineStage` não muda: o cenário só ganha o campo `rule: '<id>'`, que `main.js` lê.
- `tools/equilibrio.mjs`, `tools/strings.mjs` e `tools/shot.mjs`: opção `--regra <id>` (no `shot`, `--regra 0`
  desliga). Sem a opção, a saída é a de antes.
- `src/ai/ai-brain.js`: nada na fase 0. A leitura de `aiHint` é da integração (`STAGE_RULES[M.ruleId].aiHint(M,
  M.ruleS, F)`, só quando `M.ruleId` existe).

### 2.2 As três regras

Arquivos `src/rules/balanco.js`, `src/rules/mare.js` e `src/rules/arrebentacao.js`, carregados logo depois de
`src/engine/sim.js` no `index.html`. Confira no `tests/harness.mjs` que o filtro não os exclui da simulação.

**Balanço** (`pvvList`, cenário `conves`)
- Estado: `t` (quadros de luta), `rail: [3, 3]` (vida da amurada de cada lado), `cool: [0, 0]`.
- Inclinação: `a = sin(2π · t / 540)`, de −1 a 1 (ciclo de 9 s). Evento `pvvTilt` a cada troca de sinal.
- `post`: quem está em estado livre no chão anda `40 · a · DT` para o lado baixo; quem está em `down`, `80 · a · DT`.
- `tick`: cada `wallBounce` tira 1 da amurada daquele lado (`pvvRailCrack`); em zero, `pvvRailBreak`. Com a amurada
  quebrada, o próximo `wallBounce` ali vira **Homem ao Mar**, se o lutador não estiver em recarga (`cool`, 300
  quadros): 60 de dano (piso 1), reaparece em `x = lado · 300`, `y = −520`, sem velocidade, caindo em `juggle`,
  invulnerável até 20 quadros depois de tocar o chão. Eventos `pvvOverboard` e `pvvBack`.
- Não age em golpe com `cine` nem em quem está `grabbed`.

**Maré** (`pvvTide`, cenário `recife`)
- Estado: `level`, de 0 a 1. `level = clamp((ROUND_TIME − M.timer) / 4200, 0, 1)`: cheia aos 70 s de round. No modo
  treino (o relógio não anda), fixa em 0,5.
- Fundura no ponto `x`: `d(x) = clamp(1,3 · level − 0,45 · (1 − |x| / 1000), 0, 1)`. As pontas começam a encher na
  hora; o banco de areia do centro só depois de 24 s.
- `post`: andar e correr perdem `20% · d`; `dash` e `backdash` perdem `15% · d`; corpo em `down` desliza `40% · d`
  menos.
- `tick`: eventos `pvvTideMark` quando `level` cruza 0,25, 0,5, 0,75 e 1.
- **Iara.** A água do palco não entra nas 100 unidades dela. Para andar vale o maior efeito entre a poça dela e a
  Maré, nunca a soma: a regra só freia a diferença entre o seu fator e o `F.moveK` que já estiver valendo.

**Arrebentação** (`pvvBreak`, cenário `quebramar`)
- Estado: `t`, `next` (primeira onda aos 600 quadros, depois a cada 840), `front` (posição da frente da onda, ou
  nada).
- 120 quadros antes: `pvvBreakWarn` (a água recua). Na hora: `pvvBreak`; a frente sai de `x = −1000` (lado do mar) e
  corre a 2600 por segundo até `x = 1000`.
- Quando a frente passa por um lutador: no ar (`y < −40`), invulnerável, caído, agarrado ou em cinemática, nada.
  Defendendo: empurrão de 120 por 8 quadros, sem dano. Senão: 22 de dano (piso 1), `hitstun` de 16 quadros e
  empurrão de 420 para o lado da terra por 14 quadros. Evento `pvvBreakHit`.
- A onda não interrompe quem está em `attack` com armadura ativa: nesse caso só o dano entra.

### 2.2b Como ficou no código (agente `palco`, 16/11/2026) — leiam isto antes de desenhar ou ensinar a IA

O que está acima vale; isto é o detalhe exato do que existe em `src/rules/` e o que mudou em relação ao texto.

- **Registro.** `defineStageRule({ id, name, desc, init, post, tick, aiHint })` em `src/engine/sim.js`; `STAGE_RULES`
  é global (a tela de cenário e a IA leem dele). `name` é o que aparece no cartão: `Balanço`, `Maré`, `Arrebentação`.
- **Utilitários comuns** ficam no começo de `src/rules/balanco.js` (o primeiro carregado): `PVV_FREE` (os estados
  livres da tabela), `PVV_HANDS_OFF` (`grabbed`, `cine`, `cineVictim`), `pvvShift(F, dx, ox?)` (com o limite da
  arena e, com `ox`, sem passar de 960 do outro; `pvvXs(M)` dá os dois `x` do começo do `post`),
  `pvvHurt(F, dmg)` (piso 1; devolve o dano que entrou) e `pvvGuardStep(M, S)`.
- **Vigia de agarrão e de supremo (novo).** Quem é visto agarrado ou como vítima de supremo fica marcado em
  `S.guard[slot]` até voltar ao chão fora de `juggle`/`ko`. Enquanto marcado, nenhuma regra mexe nele. Motivo: a regra
  não anda durante a cinemática, mas o voo depois do golpe final é físico e às vezes termina depois de `cineEnd`; sem
  a vigia, um quique ali virava Homem ao Mar e o supremo dava 60 a mais.
- **Eventos globais** (`pvvTilt`, `pvvTideMark`, `pvvBreakWarn`, `pvvBreak`) saem com `slot: 0` e `x`/`y` do palco,
  não de um lutador. Os de lutador (`pvvRailCrack`, `pvvRailBreak`, `pvvOverboard`, `pvvBack`, `pvvBreakHit`) saem com
  o `slot` e a posição dele.
- **Balanço** — estado `{ t, a, rail: [e, d], cool: [0, 0], ob: [0, 0], safe: [0, 0], guard: [0, 0] }`. `a` é a
  inclinação do quadro (positiva desce para +x); o cenário adianta 6 quadros calculando `sin(2π(t + 6)/540)`.
  `pvvTilt { dir }` sai quando `t` é múltiplo de 270, com o sinal da meia-volta que começa. `pvvRailCrack { side, rail }`
  (`rail` = o que sobrou), `pvvRailBreak { side }`. Homem ao Mar: `pvvOverboard { side, dmg }` sai **antes** do
  teletransporte (o `x` do evento é a amurada); o lutador vai para `x = lado · 300`, `y = −520`, em `juggle` com
  atordoamento de 30 (recuperação no ar só depois disso), invulnerável na queda; `pvvBack` sai **quando ele pousa**,
  e daí contam os 20 quadros de invulnerabilidade (`S.safe`). Só um quique em `juggle` conta (é o único estado em que
  o motor quica na parede). **Só o quique na parede da arena** (`fighter.js`, evento sem `pid`) é amurada: o quique
  numa parede sólida (`projectile.js`, `solidPush`, por exemplo o pilar de jade do ShenHuan) sai com `pid`/`ptype`
  e a regra o ignora. **Ordem:** o desfecho de cada quique sai da amurada como estava no começo do quadro e anda na
  ordem dos slots, nunca na de `M.events`; dois quiques do mesmo lado no mesmo quadro com a amurada em 1 racham os
  dois (a amurada vai a 0, um só `pvvRailBreak`) e ninguém vai ao mar. A amurada volta inteira a cada round (o estado é do round). Medido em 29 partidas IA × IA:
  0,5 quique de parede por partida, uma amurada quebrada no total e nenhum Homem ao Mar. Se a integração quiser vê-lo
  mais, o número a baixar é `PVV_LIST.rail`, não o lutador.
- **Maré** — estado `{ level, mark, guard }`. `level` vem do relógio, então fica cheia no quadro 4201 da luta (o
  relógio desconta depois do passo). `pvvTideMark { mark, level }` com `mark` de 1 a 4. A fundura está exposta como
  `STAGE_RULES.pvvTide.depth(level, x)`: o cenário usa a mesma função para desenhar a linha d'água. Freio: andar e
  correr usam `min(F.moveK, 1 − 0,2·d) / F.moveK` (vale o maior efeito; se o lutador já está mais lento que a Maré,
  ela não freia nada; **se ele está mais rápido que 1** — a Iara deslizando na poça dela —, a Maré limita a 1 − 0,2·d).
  Dash e dash para trás: −15%·d. Caído: −40%·d do deslize. Só no chão (`y >= 0`).
- **Arrebentação** — estado `{ t, next, front, hit: [0, 0], push: [0, 0], pv: [0, 0], guard: [0, 0], n }`. `front` é
  `null` fora da onda. `pvvBreakWarn { at }` (quadro da onda), `pvvBreak { n }` (número da onda no round),
  `pvvBreakHit { dmg, block?, armor? }`. A frente anda no `tick` e alcança o lutador na primeira vez em que
  `F.x < front` naquela onda. **Passa ilesa por:** quem está no ar (`y < −40`), invulnerável (`isInvulnerable`, que
  inclui `down`, `tech`, `getup` no começo), vigiado, ou em `hitstun`, `juggle`, `frozen`, `thaw`, `gbreak`,
  `parried`, `grabbed`, `cine`, `cineVictim` — **a onda nunca quebra combo nem punição**. Defender é `isBlocking(F)`
  (`block`, `blockstun` ou segurando defesa parado/andando). Os empurrões são de posição, no `post` dos quadros
  seguintes (30 por quadro por 14 quadros; 15 por 8 na defesa), nunca de velocidade. **O empurrão só continua
  enquanto o lutador fica no que a onda causou** (estado `kind` e `ch` = acertos de combo no momento): quem levou,
  só no `hitstun` dela, no chão; quem defendeu, só no chão em estado livre, `blockstun` ou `down`. Atacar, pular, sair
  do chão, ser vigiado ou levar outro acerto (`comboHits` mudou) **encerra** o empurrão (`push = 0`), nunca o pausa.
  O empurrão também para de afastar em 960 do outro (`pvvShift(F, dx, ox)`): a distância máxima come o resto, em vez
  de `resolvePush` arrastar o outro. **Golpe:** quem está em `attack` com armadura ativa só leva o dano; sem
  armadura, a onda o tira do golpe (22, `hitstun` de 16, empurrão). É a exceção da §2.1 (decidida lá): a onda acerta
  como um golpe; ela nunca desloca ninguém **durante** um golpe.
- **IA (`aiHint`)**: Balanço `{ wait: quadros até a próxima virada, safe: −1 | 1 | 0 }` (lado longe da amurada
  quebrada; 0 = tanto faz); Maré `{ wait: quadros até o próximo aviso (Infinity no treino ou cheia), safe: 0 }`
  (o centro); Arrebentação `{ wait: quadros até a onda (0 = passando), safe: 'block' }`.

### 2.3 Testes (`tests/palco.test.mjs`)

1. **Impressão digital dupla.** Dez lutas roteirizadas de lutadores antigos (`monk`, `tide`, `destiny`, `storm`,
   `spark`, `curu`, `holy`, `peri`, `infernal`, `hood`) dão o mesmo hash de estado, quadro a quadro, com e sem os
   arquivos de `src/rules/` carregados, quando `rule` não é passado.
2. Os testes `*-v4.test.mjs`, `sim.test.mjs` e de replay passam sem edição.
3. Determinismo com regra: a mesma semente dá a mesma partida; trocar os lutadores de slot e espelhar as posições
   dá a partida espelhada.
4. Cada regra, um teste por número da §2.2 (ciclo de 540, 3 quiques por amurada, 60 de dano com piso 1, recarga de
   300; cheia aos 4200 quadros, `d(x)` nas pontas e no centro; primeira onda aos 600, aviso 120 antes, 22 de dano,
   defender e pular evitam).
5. A regra não anda em hitstop, cinemática nem super flash, e não mexe em quem está em `attack`.
6. Regra nunca nocauteia.
7. Conservação da Iara exata no `recife` com a Maré cheia, e `moveK` nunca abaixo do menor dos dois efeitos.
8. O supremo de dez lutadores, disparado com o rival encostado na amurada quebrada, termina sem erro e com o dano
   de sempre.
9. Chave desligada e `?regra=0`: `M.ruleId` é nulo.
10. O replay de uma partida com regra reproduz a partida.

**Como ficou (16/11/2026).** Os 28 testes estão em `tests/palco.test.mjs` e passam (24 da primeira entrega e 4 da
revisão: pilar de jade não é amurada, quiques simultâneos em qualquer ordem, empurrão da onda encerrado por golpe ou
pulo e por outro acerto). Diferenças: o item 1 compara
também com os hashes gravados com o `sim.js` de antes (cópia em `out/ocean/palco/sim.antes.js`); o item 2 não está
no arquivo, roda pelos comandos da §7.1; no item 3, o espelho completo só existe na Maré e sem contato entre os dois
(o motor em si não é espelhado à risca em contato — o empurrão entre corpos sai na ordem dos slots — e a grade de
água da Iara não é simétrica em x), e para Balanço e Arrebentação o teste é "age igual no slot 0 e no 1". O item 9
lê `stageRuleOf` direto de `src/main.js`.

---

## 3. Espelho, Relógio da Alvorada e Molhado (apresentação)

Tudo em `src/scene/`, fora da simulação. Agente `espelho`.

### 3.1 Espelho (`src/scene/espelho.js`)

Superfície d'água 1D para os cenários. A água da Iara (`tdeSurface`) não é tocada nem reaproveitada.

```js
const agua = Espelho.make({ x0: -1400, x1: 1400, cells: 96, y: 0, tension: 0.03, damp: 0.985 });
agua.level = 0.4;                 // 0 a 1; o cenário escreve (no recife, vem do estado da regra)
agua.splash(x, forca);            // respingo: pé, queda, corpo jogado, onda
agua.step(dt, G);                 // molas; congela em hitstop
agua.drawBack(ctx, cam, V, time); // corpo d'água, cáusticas e reflexo, atrás dos lutadores
agua.drawFront(ctx, cam, V, time);// linha d'água, espuma e respingos, na frente, nunca acima do joelho
```

- **Reflexo barato.** Só a silhueta do esqueleto de cada vista (`G.views[i]`, as juntas já calculadas), espelhada e
  deslocada por coluna conforme a altura da água. Nunca redesenhe o lutador inteiro.
- **Cáusticas e raios de luz** em folhas do Biombo coladas com `alpha`; nada animado dentro de uma folha.
- **Tetos:** 96 células, 80 respingos vivos, 40 marcas de espuma. Meta: menos de 1,5 ms por quadro com GPU.

### 3.2 Relógio da Alvorada (`src/scene/alvorada.js`)

- `Alvorada.k(G)` devolve de 0 (noite) a 1 (dia), a partir do round e do relógio:
  `k = clamp(0,34 · (round − 1) + 0,33 · (1 − timer / ROUND_TIME), 0, 1)`; no round decisivo, `k` nunca fica abaixo
  de 0,66. No treino, 0,5.
- `Alvorada.blend(ctx, folhas, k)`: cola três folhas do cenário (noite, aurora, dia) com `alpha`.
- `Alvorada.tint(k)`: cor da luz, para o cenário tingir tinta, parede e água. `Alvorada.sun(k)`: altura do sol.
- É só apresentação: nenhuma regra e nenhum lutador lê o Relógio.

### 3.3 Molhado (`src/scene/molhado.js`)

- `Molhado.wet(slot, quanto)`: o cenário chama em respingo, queda na água, Homem ao Mar e Arrebentação.
- No `step`: sopro para baixo em `G.views[slot].cloths` (com `clothGust`, como a maré no pano do Disco de Acreção)
  proporcional ao quanto está molhado, e gotas caindo das pontas do pano. Seca em 6 s.
- Vale para o elenco inteiro sem editar nenhum lutador. Lutador sem pano só pinga.

### 3.4 Testes (`tests/espelho.test.mjs`)

Contexto `vm` com contexto 2D falso, como em `tests/stage-abismo.test.mjs`: valores finitos em 3 600 passos com
respingos de semente fixa; a superfície volta ao repouso; tetos respeitados; hitstop congela; `Alvorada.k` nos
cantos (começo do round 1, fim do round 1, round decisivo, treino); `Molhado` seca no tempo certo e não quebra com
vista sem pano; nenhum dos três arquivos é carregado pela simulação.

### 3.5 Como ficou no código (agente `espelho`, 17/11/2026) — agentes de cenário, leiam isto

A API da §3.1 a §3.3 vale como está escrita; abaixo, o que ela faz de fato e o que foi acrescentado. Os três arquivos
são só apresentação (o filtro de `tests/harness.mjs` os deixa de fora; há teste para isso). Demonstração completa,
ligada no templo como um `-world.js` ligaria: `tools/scenarios-espelho.mjs` (o `setup` do topo é o modelo).

**Espelho** (`src/scene/espelho.js`, global `Espelho`; prefixos `esp`/`ESP_`)
- `Espelho.make(o)`: `x0`, `x1`, `cells` (teto 96), `y` (linha do chão), `tension` (mola por quadro, 0,03), `damp`
  (0,985), `level` (0 a 1) e, a mais: `deep` (fundura desenhada no plano da luta em unidades, padrão 30, teto 32),
  `depthAt(x, level)` (fundura por posição, 0 a 1; no `recife` passe
  `(x, L) => STAGE_RULES.pvvTide.depth(L, x)` — a linha desenhada segue `d(x)` da regra, há teste), `near` (até onde a
  água cobre o chão na frente, 420), `film` (0 a 1: chão molhado sem água, só reflexo; bom para o paredão do
  `quebramar`), `reflect`, `caustics`, `rays` (forças, 0 a 1), `alpha` ([na linha, logo à frente, na frente da tela]),
  `palette` ({ day, night }), `track` (pés na água automáticos, padrão ligado), `soak` (respingo forte molha o
  lutador pelo Molhado, padrão ligado), `onSplash(x, força, kind, slot)` (para o cenário tocar o som certo:
  `kind` = `step`, `land`, `jump`, `body`, `dash`, `brake` ou `splash`), `key` (prefixo das folhas no Biombo), `seed`,
  `tide` (padrão ligado: a água do chão da Iara é desenhada no estilo deste mar, ver abaixo; `false` desliga).
- **Por quadro o cenário escreve:** `agua.level` (no `recife`, `G.M.ruleS.level`), `agua.k` (do Relógio; escurece a
  água de noite), `agua.light = Alvorada.tint(k)`, e se quiser a trilha do sol na água, `agua.sunX` (x do mundo) e
  `agua.glint` (0 a 1).
- `agua.step(dt, G)`: molas em passo fixo de 60 Hz; **congela com `G.M.hitstop > 0`**; partida nova (`G.M` trocou)
  zera tudo sozinha; com `G.views`, acompanha os pés: pé que entra na água de cima respinga (passo: copinho d'água em
  volta do pé, anel e gotas); pé que anda dentro abre a onda de proa na canela (monte d'água com crista de espuma; o
  alto atrás da perna, o baixo na frente), a esteira em V (um braço de espuma na linha d'água e outro descendo para a
  frente da tela, finos e apagando em 1,3 s), borrifo jogado para a frente e a onda larga das molas; parado, a onda
  morre em ~0,4 s. Teletransporte (mais de 120 num quadro: Homem ao Mar) não respinga.
- `agua.onEvent(e, G)` (novo): repasse o `onEvent` do cenário e ganha os respingos da luta prontos — `land` (pouso,
  pela força `e.v`), `jump`, `knockdown`/`groundBounce` (corpo jogado, largo), `koLand` (força 1), `dash`, `brake`.
  Devolve a força (0 = nada: chão seco ou evento que não é de água). Eventos `pvv*` são do cenário: chame
  `agua.splash(x, força, { slot, kind, dir, wide })` com os números que quiser (Homem ao Mar: 1,2 e `wide: 2`).
- `agua.splash(x, forca, o)`: força 0,1 passo, 0,3 pouso, 0,6 a 1,5 corpo; empurra a superfície, solta gotas (parte
  atrás, parte na frente), coroa de respingo (pétalas que sobem e caem, acima de 0,25), anéis e espuma. Em chão seco
  não faz nada, a não ser com `o.force`. Com `o.slot` e força ≥ 0,5, molha o lutador (`Molhado.wet`).
- `agua.drawBack(ctx, cam, V, t, alpha?)` e `agua.drawFront(ctx, cam, V, t, alpha?)` **desenham no mundo**: chame com a
  câmera já aplicada, como `floor` e `front` são chamados. `alpha` é a fração entre passos que o render usa
  (`v.skel(alpha)`): o `front` recebe `env` como 5º argumento, então passe `env.alpha`
  (`front: (ctx, t, cam, V, env) => agua.drawFront(ctx, cam, V, t, env && env.alpha)`); o `floor` não recebe e o
  Espelho tira o mesmo valor de `G.acc / STEP_MS` (o do laço da luta, também na câmera lenta do KO). Reflexo e espuma
  das canelas usam esse esqueleto interpolado, o mesmo do corpo desenhado. `drawBack`: reflexo (silhueta do
  esqueleto espelhada na linha d'água de cada junta e ondulada por coluna), corpo d'água em gradiente, cáusticas (duas
  redes de Voronoi diferentes em perspectiva, fios tortos de força desigual, nós mais claros, deslizando em sentidos
  opostos) e raios (folhas do Biombo com `alpha` e `lighter`), fios de brilho, trilha do sol, a parte alta da onda de
  proa, e as gotas e coroas de trás. `drawFront`: a água por cima das canelas, a linha d'água, anéis, esteira em V,
  espuma, espuma e onda de proa baixa onde as pernas cortam a água, coroa baixa e gotas da frente. **Nada da frente
  passa de `Espelho.KNEE` (40) acima do chão** (há teste que confere cada ponto desenhado, também com a crista no teto,
  fundura 30 e 32 e água cheia); gota da frente que sobe acima disso passa a ser desenhada atrás.
- Consultas: `agua.depth(x)`, `agua.surfaceY(x)` (y da linha d'água desenhada), `agua.count()` ({ drops, foam,
  rings, crowns }), `agua.energy()`, `agua.reset()`. Tetos: 96 células, 80 gotas, 64 espumas, 16 anéis, 6 coroas.
- **A água no plano da luta vai só até a canela** (a §5.2 fala em "água na cintura" no fim da maré): o `-art.js` do
  `recife` pode pintar o mar de fundo mais alto, mas a linha d'água na frente dos lutadores fica abaixo do joelho.
- **Atenção:** `Decals` (marcas no chão) são desenhados depois do `floor`, por cima do `drawBack`.
- **A água da Iara** (`F.tdeFloor`, dela, da simulação) é opaca, azul-petróleo e com contorno de tinta, feita para os
  cenários secos; em cima do Espelho virava fusos escuros boiando. Com `tide` ligado (padrão), no quadro em que um
  Espelho desenhou o efeito `tdeSurface` dela é desenhado no estilo deste mar: monte d'água clara com crista de
  espuma, um pouco mais verde que o mar (ainda se vê onde está a água dela), com as mesmas marcas de jogo (anel de
  quem pisa, seta de água pouca). Sem Espelho no quadro, o desenho dela, intacto. Nada da Iara foi editado.
- **Custo medido** (Chromium + Metal, M1 Pro, 1920×1080, luta IA × IA com respingos o tempo todo e os tetos cheios:
  77 gotas, 64 espumas, 16 anéis; `node tools/scenarios-espelho.mjs 600`, duas medidas, 17/11/2026 depois da
  revisão): quadro inteiro +0,31 e +0,46 ms com a água ligada; as chamadas (step, drawBack, drawFront e Molhado)
  0,30 ms em média, 0,5 ms no p95, 1,2 e 1,0 ms no pior quadro (`out/ocean/espelho/custo-gpu.txt` e
  `custo-gpu-2.txt`). Meta: 1,5 ms. No SwiftShader (`--sw`) o mesmo dá +15 ms: não meça lá.

**Relógio da Alvorada** (`src/scene/alvorada.js`, global `Alvorada`; prefixo `alv`/`ALV_`)
- `Alvorada.k(G)`: a fórmula da §3.2 à risca. Round decisivo = os dois a uma vitória do fim (`wins` ≥ `winsNeeded − 1`)
  ou round 5. Sem luta (`G` nulo, carrossel) e no treino: 0,5. `Alvorada.fixed = número` força o k (capturas dos
  cenários: `<id>Relogio`); `null` volta ao relógio.
- `Alvorada.smooth(G)` (novo): o k para desenhar — anda no máximo 0,15 por segundo atrás do exato (a virada de round
  vira um amanhecer de ~1,5 s em vez de um salto), igual no mesmo quadro (`G.frame`), e pula direto em partida nova e
  no primeiro quadro depois de soltar o `Alvorada.fixed`.
  Use este no desenho; `k` é o valor exato.
- `Alvorada.blend(ctx, folhas, k)`: `folhas` = `[noite, aurora, dia]` como funções `(alpha) => desenha`, **ou**
  `{ cam, V, p, key, box, paint: [noite, aurora, dia], o }` para três camadas do Biombo (chaves `key:0`, `key:1`,
  `key:2`). A de baixo vai inteira e a de cima por cima com a fração (noite→aurora até 0,5, aurora→dia depois): folha
  opaca nunca fica transparente no meio da troca. `Alvorada.weights(k)` dá os três pesos (somam 1) para quem precisar.
- `Alvorada.tint(k)` → `[r, g, b]` (lua azul, violeta, laranja da aurora, ouro, branco morno); `Alvorada.light(k)`
  (0,45 a 1); `Alvorada.shade(rgb, k, amt)` (cor do cenário tingida pela luz); `Alvorada.rgba(rgb, a)`.
- `Alvorada.sun(k)`: altura do sol, 0 com o centro no horizonte (k 0,42), negativa abaixo, 1 em k = 1.
- Desenho pronto (opcional): `Alvorada.sky(ctx, V, k, { stops, key, time, stars })` (céu em tela, três gradientes e
  estrelas que apagam até a aurora; `stops` = três listas no formato de `skyStops`; ponha `ownSky: true` no cenário),
  `Alvorada.horizon(ctx, V, yTela, k, altura)` (faixa de luz do horizonte), `Alvorada.drawSun(ctx, x, yHorizonte, r, k,
  { rise })` e `Alvorada.drawMoon(ctx, x, y, r, k)` no transform da camada do céu (desenhe o sol **antes** do mar: o
  mar cobre a parte abaixo do horizonte). Pode chamar `drawSun` todo quadro: posição, tamanho e força seguem o k
  exato, mas as cores dos halos andam em 16 degraus (o `Biombo.glow` guarda uma folha por cor; cor contínua pintava
  ~600 folhas por partida). **Regra para os cenários:** toda cor que vira chave de folha do Biombo (`glow`, `wash`,
  `sprite`) tem de vir de um k em degraus (`Math.round(k * 16) / 16`), nunca do k contínuo. Ponha a lua acima das
  montanhas do cenário e fora das barras da HUD; uma tinta de noite em `multiply` por cima a apaga, então devolva o
  brilho dela com um `Biombo.glow(..., 'screen')` depois da tinta (o `setup` de `tools/scenarios-espelho.mjs` mostra).

**Molhado** (`src/scene/molhado.js`, global `Molhado`; prefixo `mlh`/`MLH_`)
- `Molhado.wet(slot, quanto)`: fica o maior entre o que já estava e `quanto` (0 a 1). Seca em linha reta em 6 s
  (`Molhado.DRY`). `Molhado.level(slot)`.
- `Molhado.step(dt, G)` (congela no hitstop; partida nova zera) e `Molhado.draw(ctx)` no `front` (no mundo, câmera
  aplicada). Pano: `clothGust` para baixo proporcional ao molhado, balanço lateral amortecido, gotas pelas pontas da
  barra, barra brilhando com fios d'água pendurados. Sem pano: gotas das mãos, do queixo, cotovelos e quadril. Todo
  lutador molhado ganha um brilho na cabeça e um fio de luz no ombro, na coxa e no tronco.
- `Molhado.surface = agua` (opcional): as gotas que caem na água fazem ondinha no Espelho; sem ele, viram uma
  marquinha no chão. `Molhado.reset()` no `reset` do cenário. Teto: 60 gotas.

---

## 4. Os lutadores

As fichas completas (silhueta, peças físicas, paleta, números da mecânica, especiais, golpes de corpo, dez combos
fluidos, supremo, perfil de movimento, sons e cuidados) estão em **`docs/plano-ocean-dawn-lutadores.md`**: §1
`alga`, §2 `koi`, §3 `crab`, §4 `ipu`, §5 `levi`, §6 `hex` (reforma).

Cada um dos cinco novos tem um eixo só: **onde a alga prendeu** (`alga`), **nunca recuar** (`koi`), **armadura que
quebra** (`crab`), **o ar do rival** (`ipu`) e **onde a serpente está agora** (`levi`). A reforma da `hex` dá a ela
o eixo que faltava: **quanto caos ela deixou acumular**.

### 4.1 Vizinhos no elenco

| vizinho | o que é dele | quem chega perto | como o novo se separa |
|---|---|---|---|
| `tide` Iara | água conservada no chão, poça, onda que empurra, mergulho na poça, supremo que afoga | os cinco | nenhum deixa água no chão. A água deles está no corpo, no golpe ou no bicho. O Afogamento do Ipupiara é uma barra do rival durante a luta |
| `curu` Curupira | mata viva, árvores no palco | `alga` | a alga não nasce no palco: gruda no corpo do rival, por região |
| `puppeteer`, `infernal` | fios do boneco; corrente com tensão | `alga`, `ipu` | o Enrosco não prende a um ponto: só pesa na parte do corpo onde está, e o rival arranca se mexendo |
| `smeu` | muda de tamanho devorando | `koi` | o Koi sobe de forma por avançar e cai ao recuar ou ir ao chão |
| `spark` | embalo e inércia no chão | `koi` | a Subida não é velocidade: mede quanto ele luta sem ceder |
| `zui` | barra de Embriaguez | `koi`, `hex` | a Subida cai quando ele recua; a Entropia estoura nela mesma se ela apanha cheia |
| `ice`, `storm` | gelo, raio | os cinco | nenhuma água aqui congela nem dá choque |
| `telekinetic` | desarme | `crab` | perder a casca é dano sofrido |
| `shen` | pilares-parede | `crab` | a casca fica no corpo e, no chão, não empurra ninguém |
| `monk`, `holy`, `scrap` | puxar, segurar, empurrar o rival à distância | `ipu` | ele precisa encostar para agarrar |
| `crown` (a ave), `puppeteer` (o boneco) | ajudante que o lutador coloca ou comanda | `levi` | a serpente nunca para e ninguém a posiciona: a Tiamara só escolhe quando ela sobe |
| `crown` | feiticeira de capuz, Contenção | `hex` | cabeça descoberta, carmesim, e o oposto de contenção |
| `gate` | portais que ficam no palco | `hex` | a Fenda é só dela e some |
| `chrono`, `dream` | tempo e atraso de comando | `hex` | fora o atraso que a Anomalia já tem hoje, nada de tempo |

### 4.2 Atributos de partida

Ajuste fino no `equilibrio`; os campos são os do `stats` do `monk`. A `hex` parte dos atributos que tem hoje.

| | `alga` | `koi` | `crab` | `ipu` | `levi` |
|---|---|---|---|---|---|
| `hp` | 980 | 950 | 900 (+ casca) | 1100 | 900 |
| `walkF` / `walkB` | 230 / 205 | 285 / 245 | 240 / 240 | 200 / 170 | 235 / 215 |
| `run` | 560 | 660 | 600 | 480 | 570 |
| `dashV` / `dashF` | 920 / 15 | 1040 / 14 | 980 / 14 | 860 / 17 | 940 / 15 |
| `jumpV` / `jump2V` | 1240 / 980 | 1320 / 1060 | 1200 / 940 | 1140 / 880 | 1260 / 1000 |
| `gravity` | 3350 | 3300 | 3450 | 3550 | 3300 |
| `weight` | 0.95 | 0.95 | 1.0 | 1.35 | 0.85 |
| plano da IA | `zoner` | `poke` | `poke` | `poke` | `zoner` |
| cenário de casa | `recife` | `quebramar` | `recife` | `quebramar` | `conves` |

**Decidido na integração (17/11/2026).** Vida do `crab` **1050** (não 900) e da `levi` **1030** (não 900): com o
código final, o caranguejo com 900 fica em 33% (fora da faixa) e com 1050 em ~40%; a Tiamara com 950 fica em 33% e
com 1030 em ~47% (medidas dos agentes e o equilíbrio final da §7.6, 6 partidas por par). A casca do `crab` continua
sendo a vida extra dele; o dano dos golpes não mudou. Plano da IA: `koi` é `rush` e `ipu` é `grappler` (o rótulo na
seleção diz AGARRÕES E ARMADURA), como os agentes deixaram. A vida do `ipu` está em 1180 no código (a tabela diz 1100): é do agente do Ipupiara, que ainda
trabalhava durante a integração; a integração não mexeu.

---

## 5. Os três cenários

Todos usam o motor Biombo para o que é estático, o Espelho para a água, o Relógio da Alvorada no céu (três folhas:
noite, aurora, dia), o Molhado nos lutadores, `Kairos.defineKind` para uma lasca própria, música própria com
`voice` e os três arquivos de sempre (`-world.js` física, `-art.js` pintura, e o principal com `defineStage`, sons
e música). Cada um declara `rule: '<id>'`.

**O cenário desenha a regra, e a regra não sabe do cenário.** O `-world.js` lê o estado da regra em `G.M.ruleS`
(quando existe) e os eventos `pvv*` em `onEvent`. Com a chave desligada, `G.M.ruleS` é nulo: o cenário roda o
próprio relógio de enfeite (o convés balança, a onda quebra **atrás** do paredão) e nada toca os lutadores.

### 5.1 `conves` — Convés ao Amanhecer

- **id** `conves` · **nome** Convés ao Amanhecer · **glyph** `帆` · **prefixo** `cnv`/`Conves` · **regra** `pvvList`
- **Conceito.** O convés de um veleiro de madeira em mar aberto, na última hora da noite.
- **Camadas** (de longe para perto):
  1. Céu do Relógio: estrelas que apagam, faixa laranja no horizonte, o sol saindo do mar atrás da luta.
  2. Mar até o horizonte, com a ondulação longa que dá o ritmo do Balanço. **O mar claro do amanhecer é o fundo
     da faixa da luta.**
  3. Mastros, vergas, cordame e duas velas grandes (pano físico: enchem e murcham com o Balanço), só no alto.
  4. Meio plano: o castelo de popa com o timão, lampiões acesos que apagam quando `k` passa de 0,6, gaivotas no
     cordame que levantam voo em golpe forte.
  5. O convés da luta: tábuas claras lavadas, com escotilha, cabos enrolados e barris. As paredes são as amuradas.
  6. Primeiro plano: cabos e roldanas passando por cima, nunca abaixo do peito dos lutadores.
- **Física e interação** (`ConvesWorld`):
  - A câmera e o cenário giram até 2,5 graus com a inclinação da regra; **o plano da luta desenhado gira junto**,
    mas a simulação continua com chão plano. Mastros e horizonte inclinam 6 quadros antes do convés: é o aviso.
  - Barris e cabos soltos rolam para o lado baixo (no máximo 6 corpos) e batem na amurada.
  - Golpe forte: lascas de tábua (`cnvPlank`). `pvvRailCrack`: a amurada daquele lado perde um balaústre.
    `pvvRailBreak`: abre um vão, com cabos pendurados.
  - `pvvOverboard`: respingo grande do lado de fora, o lutador sobe por um cabo desenhado até a posição de volta,
    `Molhado.wet` no máximo.
  - KO e `cineFinal`: uma onda lava o convés de ponta a ponta.
- **Música** (`SONGS.conves`): 72 bpm, mi menor dórico. Sanfona grave em notas longas, rabeca, um bumbo como casco
  batendo na onda no tempo 1, sino de bordo espaçado. Com a vida baixa, entra um coro de trabalho sem palavras.
- **Sons** (`SFX.cnv*`): `cnvCreak`, `cnvPlank`, `cnvRail`, `cnvRailBreak`, `cnvBarrel`, `cnvSail`, `cnvSplash`,
  `cnvRope`, `cnvGull`, `cnvWash`.
- **Custo.** Fundo abaixo de 2 ms por quadro com GPU; no máximo 6 corpos soltos e 60 partículas.

### 5.2 `recife` — Recife na Maré Baixa

- **id** `recife` · **nome** Recife na Maré Baixa · **glyph** `礁` · **prefixo** `rcf`/`Recife` · **regra** `pvvTide`
- **Conceito.** Piscinas naturais num recife de arenito, com a praia longe. A luta começa no seco e termina com
  água na cintura.
- **Camadas:**
  1. Céu do Relógio, com nuvens baixas que pegam cor.
  2. Praia distante: faixa de areia clara, coqueiros, uma vila de pescadores com três luzes que apagam.
  3. Mar raso verde-claro com jangadas de vela branca paradas. **A água clara é o fundo da faixa da luta.**
  4. Meio plano: pedras do recife com cracas, uma âncora velha, poças com céu refletido.
  5. O banco de areia da luta: areia molhada com ondulações, conchas, estrelas-do-mar, ouriços nas beiradas. As
     paredes são blocos de recife mais altos.
  6. Primeiro plano: a linha d'água do Espelho, que sobe.
- **Física e interação** (`RecifeWorld`):
  - O nível do Espelho vem de `G.M.ruleS.level`. A fundura por posição segue a mesma curva `d(x)` da regra: as
    pontas enchem antes do centro, e isso tem de estar visível.
  - Pegadas molhadas no banco de areia (até 40), apagadas quando a água cobre.
  - Cardumes pequenos (até 3 grupos de 12 peixes) que fogem dos pés e dos respingos.
  - Caranguejos pequenos de enfeite que correm para as tocas em golpe forte.
  - Queda na água funda: respingo proporcional e `Molhado.wet`. `wallBounce`: o bloco de recife solta cracas
    (`rcfShell`).
  - KO e `cineFinal`: a água recua de uma vez e volta numa onda mansa.
  - Régua de maré na HUD do cenário (desenho em `front`), com a marca de onde ela vai chegar.
- **Música** (`SONGS.recife`): 96 bpm, ré maior. Violão de sete cordas em arpejo, triângulo, zabumba leve, uma
  flauta de pífano que só entra com o sol. Com a vida baixa, a zabumba dobra.
- **Sons** (`SFX.rcf*`): `rcfStep`, `rcfWade`, `rcfSplash`, `rcfShell`, `rcfFish`, `rcfTideMark`, `rcfEbb`, `rcfSwell`.
- **Custo.** Fundo abaixo de 2 ms; no máximo 36 peixes, 40 pegadas, 80 respingos.

### 5.3 `quebramar` — Quebra-Mar

- **id** `quebramar` · **nome** Quebra-Mar · **glyph** `浪` · **prefixo** `qbm`/`Quebramar` · **regra** `pvvBreak`
- **Conceito.** O topo de um paredão de pedra que protege um porto pequeno. De um lado o mar aberto batendo; do
  outro, a água parada do porto.
- **Camadas:**
  1. Céu do Relógio, com névoa de sal que pega a luz baixa.
  2. Do lado do mar (esquerda): ondas grandes em fila, vindo. Do lado da terra (direita): o porto, com barcos
     amarrados que sobem e descem, um farol baixo **apagado** e casas.
  3. Tetrápodes de concreto empilhados contra o paredão, do lado do mar.
  4. O topo do paredão, onde se luta: pedra clara molhada, com argolas de ferro, cabos e poças. **A pedra clara e a
     névoa são o fundo da faixa da luta.** As paredes são um bloco de tetrápodes de um lado e a base do farol do
     outro.
  5. Primeiro plano: respingos e névoa, nunca acima do peito.
- **Física e interação** (`QuebramarWorld`):
  - **A onda é a peça central.** `pvvBreakWarn`: a água das poças e a do mar recuam, som grave. `pvvBreak`: uma
    parede d'água sobe atrás dos tetrápodes, dobra e quebra; um lençol de espuma cruza o chão na posição `front`
    da regra e escorre para o porto. Desenho próprio, em três tempos (subir, quebrar, lençol), com `Kairos.wave`
    no impacto.
  - `pvvBreakHit`: respingo no lutador, `Molhado.wet`.
  - Entre ondas: respingos nos tetrápodes a cada batida do mar, poças que tremem.
  - Golpe forte: lascas de pedra (`qbmStone`). `wallBounce`: um tetrápode escorrega ou a base do farol solta
    reboco.
  - KO e `cineFinal`: a onda maior de todas, que cobre o farol.
- **Música** (`SONGS.quebramar`): 132 bpm, lá menor. Tambores graves em compasso de 7 (a onda nunca cai no tempo
  esperado), baixo de sintetizador, um apito de neblina a cada 14 s **no aviso da onda**. Com a vida baixa, pratos.
- **Sons** (`SFX.qbm*`): `qbmEbb`, `qbmRise`, `qbmBreak`, `qbmSheet`, `qbmHit`, `qbmSpray`, `qbmStone`, `qbmTetra`,
  `qbmHorn`, `qbmBig`.
- **Custo.** Fundo abaixo de 2 ms; a onda inteira abaixo de 3 ms nos quadros em que quebra; 120 partículas.

### 5.4 Testes dos cenários

`tests/stage-<id>.test.mjs`, no esqueleto de `tests/stage-abismo.test.mjs`:

1. Registro: `id`, `name`, `glyph`, `sky`, `ink`, `rule`, está em `STAGE_ORDER`, tem `art`, `wall`, `floor`, `front`,
   `step`, `onEvent`, `reset`; os scripts estão depois de `src/v4/kairos.js` e antes de `src/ui/kit.js`.
2. A forma própria é registrada no Kairos ao carregar.
3. Música própria com `voice`, `bpm` e campos válidos; cada som `SFX.<prefixo>*` roda sem erro.
4. Desenho: `art`, `wall`, `floor` e `front` rodam no contexto falso em três câmeras e em três momentos do Relógio
   (`k` 0, 0,5 e 1) sem exceção.
5. Física finita: 3 600 passos com eventos aleatórios de semente fixa; contagens dentro dos tetos.
6. Reações: golpe forte, `wallBounce` de cada lado, `groundBounce`, KO, `cineFinal` e cada evento `pvv*` da regra
   mudam o estado esperado; golpe leve não.
7. Hitstop congela; `reset` devolve o estado inicial.
8. **Sem regra** (`G.M.ruleS` nulo): o cenário roda sem erro e nenhum desenho de aviso aparece na faixa da luta.
9. Próprio de cada um. `conves`: o giro do desenho nunca passa de 2,5 graus e o horizonte inclina antes do chão.
   `recife`: a linha d'água desenhada em cada `x` bate com `d(x)` da regra. `quebramar`: o lençol de espuma é
   desenhado na posição `front` da regra, com erro de no máximo um quadro.

---

## 6. Agentes, arquivos e ordem

### 6.1 Quem possui o quê

**`palco`** (fase 0): `src/rules/balanco.js`, `src/rules/mare.js`, `src/rules/arrebentacao.js`,
`tests/palco.test.mjs`, `tests/ocean-harness.mjs`, `tools/scenarios-palco.mjs`, `out/ocean/baseline-tests.txt`, as
edições da §2.1 e o andaime da §6.3.

**`espelho`** (fase 0b): `src/scene/espelho.js`, `src/scene/alvorada.js`, `src/scene/molhado.js`,
`tests/espelho.test.mjs`, `tools/scenarios-espelho.mjs`.

**Cada agente de lutador novo** (`char_alga`, `char_koi`, `char_crab`, `char_ipu`, `char_levi`), 14 arquivos:

| arquivo | conteúdo |
|---|---|
| `src/fighters/<id>.js` | `CHAR_DEFS.<id>` (`engine: 4.5`, stats, rig, look, poses, anims, `intro`, `victory`, `fid.*`, poses de ar e de freada), reações do rival em `GENERIC_ANIMS` |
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

Arquivo que passar de 800 linhas ganha um irmão com o mesmo prefixo e **uma** linha no `index.html`, logo depois da
linha do irmão.

**`revamp_hex`**: os sete arquivos atuais da `hex`, os sete novos e os seis `tests/hex-*.test.mjs` (lista na §6 das
fichas). Não toca em `tests/rune-contact.test.mjs`.

**Cada agente de cenário**: `src/stages/<id>-world.js`, `src/stages/<id>-art.js`, `src/stages/<id>.js`,
`tests/stage-<id>.test.mjs`, `tools/scenarios-<id>.mjs`.

**`integracao`** (fase 2): as edições finais da §6.2, `tests/ocean.test.mjs` e `tools/scenarios-ocean.mjs`. Pode
corrigir qualquer arquivo dos agentes da fase 1, que já terminaram.

### 6.2 Arquivos compartilhados

| arquivo | quem edita | o quê | regra |
|---|---|---|---|
| `index.html` | `palco` | todas as linhas de script da atualização (§6.3) | só inserir. Na fase 1, um agente só toca aqui para a linha de um arquivo irmão |
| `src/engine/sim.js`, `src/engine/replay.js` | `palco` | §2.1 | só acrescentar; nenhuma linha existente muda de comportamento sem `rule` |
| `src/main.js` | `palco` | uma linha em `createMatch` e o `?regra=0` | localizada |
| `src/ui/select.js` | `palco` (cartão e chave), `integracao` (`HOME_STAGE`) | uma edição cada | localizada |
| `tools/scenarios.mjs` | `palco` | `import` e `...xScn` de todos | só inserir. `integracao` acrescenta `oceanScn` |
| `tools/equilibrio.mjs`, `tools/strings.mjs`, `tools/shot.mjs` | `palco` | opção `--regra` | sem `--regra`, saída idêntica |
| `src/ui/menus.js` | `integracao` | os cinco ids no fim de `ROSTER_ORDER`: `alga`, `koi`, `crab`, `ipu`, `levi` | só na fase 2 |
| `src/ai/ai-brain.js`, `src/ai/ai.js` | `integracao` | leitura de `aiHint` nos níveis 6 a 9; "não ficar parado defendendo perto de agarrador" | só na fase 2 |
| `docs/COMBOS.md` | `integracao` | §4h "Palco Vivo", §4i "Espelho, Alvorada e Molhado", §9 reescrita (`hex`), uma seção por lutador e por cenário no fim | os agentes da fase 1 entregam o texto no relatório |
| `docs/PERSONAGENS-FUTUROS.md` | `integracao` | linha "Feitos na Ocean Dawn" | — |
| `src/engine/fighter.js`, `combat.js` e o resto do motor, `src/v4/*`, `tests/harness.mjs`, qualquer lutador atual que não seja a `hex` | ninguém | — | proibido |
| `tests/*-v4.test.mjs` com impressão digital | ninguém | — | se alguma mudar, alguém mexeu onde não devia |

Como editar um arquivo compartilhado: releia o arquivo **na hora**, faça a inserção com uma edição pontual (nunca
regrave o arquivo inteiro a partir de uma cópia antiga) e confira com `rg` que as suas linhas e as dos outros
continuam lá.

### 6.3 Andaime (o `palco` deixa pronto antes da fase 1)

- Esboço vazio (cabeçalho de comentário e `'use strict';`) de cada `.js` novo dos cinco lutadores, dos sete novos
  da `hex`, dos três cenários e dos três de `src/scene/`; `tools/scenarios-<id>.mjs` com `export default {};`.
  **Os arquivos atuais da `hex` não são tocados pelo andaime.**
- `index.html` (confira os números; o arquivo está em edição):
  - `src/fighters/<id>.js` depois de `src/fighters/peri.js`;
  - os quatro `src/moves/<id>*.js` depois de `src/moves/peri-combos.js` e antes de `src/fighters/roster.js`;
  - `src/moves/hex-special.js` depois de `src/moves/hex.js`;
  - os três `src/rules/*.js` logo depois de `src/engine/sim.js`;
  - `src/audio/sfx-<id>.js` depois de `src/audio/sfx-peri.js`;
  - `draw-<id>-rig.js`, `draw-<id>.js` e `draw-<id>-motion.js` depois de `src/fighters/draw-peri-motion.js`; os
    três `draw-hex*.js` no mesmo bloco;
  - os três `src/fx/<id>*.js` depois de `src/fx/peri-cine.js`; `src/fx/hex-combo.js` e `src/fx/hex-cine.js` depois
    de `src/fx/hex.js`;
  - os três `src/scene/*.js` depois de `src/scene/biombo.js`;
  - os três arquivos de cada cenário depois de `src/stages/lunar.js` e antes de `src/ui/kit.js`.
- `tests/ocean-harness.mjs`: `loadOcean(id)`, igual a `loadCosmos` de `tests/cosmos-harness.mjs`, deixando de fora
  os arquivos de simulação dos **outros** lutadores novos em obra.
- Não entra no andaime: `ROSTER_ORDER` e `HOME_STAGE` (um id sem lutador pronto quebra a seleção).
- Com o andaime no lugar, `tests/stage-*.test.mjs` e `tests/roster-layout.test.mjs` continuam passando.

**Como ficou (agente `palco`, 16/11/2026).** Os 97 esboços existem e estão no `index.html` nas posições acima
(verificado); nenhum arquivo atual da `hex` foi tocado. Além dos `.js`, há esboços dos testes de quem ainda vai
escrevê-los — `tests/<id>.test.mjs` dos cinco, `tests/hex.test.mjs`, `tests/stage-<id>.test.mjs` dos três e
`tests/espelho.test.mjs` —, só com um comentário: o `node --test` conta cada um como **um teste aprovado** até ser
preenchido (são dez a mais na contagem, nenhum a menos). `tools/scenarios-<id>.mjs` de todos (cinco lutadores, três
cenários, `espelho`) têm `export default {};` e já entram em `tools/scenarios.mjs`, junto com
`tools/scenarios-palco.mjs` (`palcoChave`: a chave na tela de cenário; `palcoRegra:<id>`: uma regra ligada à força no
templo). `tests/ocean-harness.mjs` exporta `loadOcean(id, extra)`, `oceanFiles(id)`, `OCEAN_IDS`, `OCEAN_RULES` e
`OCEAN_STAGES`; o pacote também expõe `STAGE_RULES`. **Diferença:** a `hex` está em `OCEAN_IDS`, então
`loadOcean('alga')` carrega sem a `hex` (ela está em obra; `CHARS.hex` não existe nesse pacote) e `loadOcean('hex')`
carrega sem os cinco novos. Para jogar com a regra num teste: `S.createMatch({ ..., rule: 'pvvTide' })`.

### 6.4 Ordem

```mermaid
flowchart LR
  A[Fase 0: palco] --> E[Fase 0b: espelho]
  A --> B1[char_alga]
  A --> B2[char_koi]
  A --> B3[char_crab]
  A --> B4[char_ipu]
  A --> B5[char_levi]
  A --> H[revamp_hex]
  E --> C1[stage_conves]
  E --> C2[stage_recife]
  E --> C3[stage_quebramar]
  B1 & B2 & B3 & B4 & B5 & H & C1 & C2 & C3 --> D[Fase 2: integracao]
```

- **Fase 0**: `palco`, sozinho. Bloqueia tudo.
- **Fase 1, primeira leva** (seis ao mesmo tempo): os cinco lutadores e o `espelho`.
- **Fase 1, segunda leva**, nas vagas que abrirem: `revamp_hex`, depois `stage_conves`, `stage_recife` e
  `stage_quebramar` (os cenários só depois que o `espelho` terminar). Nunca mais de seis ao mesmo tempo.
- **Fase 2**: `integracao`, sozinho, depois que todos terminarem.

---

## 7. Critérios de pronto e verificação

Todos os comandos rodam na raiz do repositório. Confira os nomes exatos dos cenários de captura em
`tools/scenarios.mjs` e as opções em `tools/shot.mjs` antes de rodar.

### 7.1 `palco`

Pronto quando: os testes da §2.3 passam; `node --test` tem a mesma lista de aprovados da linha de base; com o
andaime no lugar o jogo abre sem erro de página e o elenco é o mesmo; a chave aparece na tela de cenário.

```bash
mkdir -p out/ocean && node --test > out/ocean/baseline-tests.txt 2>&1   # ANTES de qualquer edição
node tools/equilibrio.mjs 2 > out/ocean/baseline-equilibrio.txt 2>&1    # ANTES de qualquer edição
node --check src/engine/sim.js && for f in src/rules/*.js; do node --check "$f"; done
node --test tests/palco.test.mjs
node --test tests/sim.test.mjs tests/storm-v4.test.mjs tests/monk.test.mjs tests/tide.test.mjs tests/destiny.test.mjs
node --test > out/ocean/palco-tests.txt 2>&1
node tools/equilibrio.mjs 2 --regra pvvList
node tools/equilibrio.mjs 2 --regra pvvTide
node tools/equilibrio.mjs 2 --regra pvvBreak
```
Equilíbrio com regra: nenhum lutador antigo ganha ou perde mais de 5 pontos de taxa de vitória em relação à linha
de base. Quem passar disso é caso para baixar o número da regra, não para mexer no lutador.

**Medido em 16/11/2026 (agente `palco`): com `equilibrio 2` o critério é ruído.** Com 2 partidas por par cada
lutador joga 76 partidas; a mesma base com **outra semente e nenhum código mudado** já tira 5 lutadores da faixa de
±5 (`puppeteer` −12, `scrap` +9, `crown` +9, `ninja` +8, `jian` −6; desvio quadrático médio 3,9 pontos), e as três
regras dão o mesmo tamanho de diferença (3,7 a 3,8; 6 lutadores fora cada uma). Com 6 partidas por par (228 por
lutador, mesmas sementes com e sem regra): Balanço 0 fora (rms 2,1), Maré 0 fora (rms 1,7), Arrebentação 1 fora
(`capoeira` +6, rms 2,3); refeito só para a `capoeira` com 912 partidas: 49,5% sem regra e 49,1% com a onda. Nenhum
número de regra foi mudado. **Para a integração:** meça equilíbrio de regra com 6 ou mais partidas por par, contra uma
base com as mesmas sementes; arquivos em `out/ocean/palco/` (`equilibrio-<regra>.txt`, `eq6-*.txt`,
`ruido-semente1000-N2.txt`).

### 7.2 `espelho`

Pronto quando: `tests/espelho.test.mjs` passa; o custo fica dentro da meta, medido com GPU de verdade (Chromium com
`--use-angle=metal`, não o SwiftShader padrão do Playwright); a captura de demonstração mostra respingo, reflexo e
os três momentos do Relógio com `tide` e `monk`.

### 7.3 Cada lutador novo (`<id>`)

Pronto quando:
- a lista da §5 do `COMBOS.md` está toda marcada;
- `tests/<id>.test.mjs` passa, com pelo menos: identidade (`engine: 4.5`, 49 golpes, `name`, `desc`, peça física,
  perfil em `MOTION45`); cada regra da mecânica, uma por teste, com os números da ficha; recusa por falta de
  recurso; cada especial; os dez combos fluidos com 3 ou mais acertos contra `storm` e `monk`, a 90 e 110, com `LCB`
  e `KCB` terminando do outro lado; supremo com 250 ou mais; round novo zera o estado; espelho; determinismo no
  slot 0 e no slot 1; a IA usa a mecânica; todo som, efeito, impacto, evento e cinemática citado existe; a
  simulação não lê apresentação nem acaso; a vista 4.5 dá esqueleto finito numa partida inteira;
- **uma partida inteira em cada cenário novo com a regra ligada**, sem erro e sem valor não finito;
- `strings` todo `ok` nas três formas, `teclado` 10 de 10 nos três ritmos;
- capturas sem erro de página, com silhueta legível a 30% de escala, sobre fundo claro, **nos três momentos do
  Relógio**, e na tela de seleção de verdade;
- vitórias entre 35% e 65% no `equilibrio`.

```bash
node --check src/fighters/<id>.js && for f in src/moves/<id>*.js; do node --check "$f"; done
node --test tests/<id>.test.mjs
node --test tests/sim.test.mjs tests/movelist.test.mjs tests/ai-levels.test.mjs
node tools/strings.mjs <id>
node tools/strings.mjs <id> --alvo storm
node tools/strings.mjs <id> --dist 90
node tools/teclado.mjs <id>
node tools/shot.mjs cordas:<id> out/ocean/<id>/cordas.png --cols 5 --scale 0.3
node tools/shot.mjs vitrine:<id> out/ocean/<id>/vitrine.png
node tools/shot.mjs vitrine:tide out/ocean/<id>/vitrine-iara.png
node tools/shot.mjs filme:andar:<id>:2 out/ocean/<id>/andar.png --cols 8 --scale 0.3
node tools/shot.mjs filme:pulo:<id>:2 out/ocean/<id>/pulo.png --cols 8 --scale 0.3
node tools/shot.mjs filme:ko:<id>:2 out/ocean/<id>/ko.png --cols 8 --scale 0.3
node tools/shot.mjs <id>X out/ocean/<id>/supremo.png --cols 6
node tools/equilibrio.mjs 2
node --test > out/ocean/<id>/tests-final.txt 2>&1
```
Cenários de captura em `tools/scenarios-<id>.mjs` (estrutura do `scenarios-monk.mjs`): `<id>`, `<id>2`, `<id>Mec` (a
mecânica passo a passo, com a HUD), `<id>X`, `<id>Perto`, `<id>Parado`, `<id>Reacao`, `<id>Lutas` (contra `tide`,
`monk`, `destiny`, `storm`), `<id>Filme:<golpe>:<passo>` e `<id>Fluido:<combo>:<passo>`.

Durante a fase 1, `tests/sim.test.mjs` e `node --test` inteiro podem falhar por causa de **outro** lutador novo em
obra. Falha que cite só id alheio desta atualização não é sua: anote e siga. Falha em lutador ou teste antigo é sua
até prova em contrário.

### 7.4 `revamp_hex`

Tudo da §7.3, com `<id>` = `hex`, e mais:
- a cópia do estado de antes existe em `out/ocean/hex/antes/` (arquivos, testes, capturas e taxa de vitória);
- `tests/rune-contact.test.mjs` passa **sem ter sido editado**;
- os nomes de golpe da §6 das fichas continuam existindo;
- o relatório diz o destino de cada um dos seis `tests/hex-*.test.mjs` (reescrito ou aposentado, e por quê);
- capturas lado a lado, antes e depois, da vitrine, do supremo e de três combos fluidos;
- a `hex` continua aparecendo na seleção no mesmo lugar, agora com o selo `4.5`.

### 7.5 Cada cenário (`<id>`)

Pronto quando: os testes da §5.4 passam; as capturas mostram a faixa da luta clara, nada cobrindo os lutadores, a
regra visível **um segundo antes de agir** e o cartão do cenário legível com o nome da regra; o custo está dentro
do teto; os testes dos outros cenários continuam passando.

```bash
node --test tests/stage-<id>.test.mjs
node --test tests/stage-abismo.test.mjs tests/stage-beco.test.mjs tests/stage-necropole.test.mjs tests/stage-lunar.test.mjs
node tools/shot.mjs <id> out/ocean/<id>/reacoes.png --cols 4
node tools/shot.mjs <id>Vista out/ocean/<id>/vista.png --cols 4
node tools/shot.mjs <id>Relogio out/ocean/<id>/relogio.png --cols 3
node tools/shot.mjs <id>Regra out/ocean/<id>/regra.png --cols 6
node tools/perf.mjs
node --test > out/ocean/<id>/tests-final.txt 2>&1
```
Use `tide` e `monk` nas capturas (lutadores antigos, com pano), não os novos.

### 7.6 `integracao`

Pronto quando:
- `node --test` inteiro passa, sem falha que não esteja na linha de base (fora os testes da `hex`, substituídos);
- os cinco aparecem na seleção com o selo `4.5`, a `hex` também, e os três cenários no carrossel com música e chave;
- `tests/roster-layout.test.mjs` passa com o elenco novo;
- `teclado` 10 de 10 e `strings` todo `ok` para os seis;
- `equilibrio`: os seis entre 35% e 65%, **nenhum lutador antigo saiu** da faixa em que estava em
  `out/ocean/baseline-equilibrio.txt`, e o mesmo nos três cenários com regra;
- os cruzamentos entre os seis e uma luta de cada um em cada cenário novo rodam sem erro;
- uma luta completa jogada pelo teclado real (`tools/teclado.mjs`) em cada cenário novo, com a regra ligada;
- a captura dos cinco novos ao lado da Iara mostra seis lutadores que não se confundem;
- `docs/COMBOS.md` e `docs/PERSONAGENS-FUTUROS.md` atualizados.

`tests/ocean.test.mjs`: os cinco em `ROSTER_ORDER` e `HOME_STAGE`; os seis com `engine: 4.5`, 49 golpes e perfil em
`MOTION45`; nenhum nome global repetido entre eles; os três cenários em `STAGE_ORDER` com música e `rule`; quinze
partidas IA × IA cruzadas terminam, com determinismo; a impressão digital dupla do `palco` continua verde.

**Como ficou (agente `integracao`, 17/11/2026).** Relatório completo em `out/ocean/final/relatorio.md`.
- `node --test`: 1735 testes, 1732 aprovados; as 3 falhas são as do `curu` da linha de base. `tests/ocean.test.mjs`
  (13) cobre a lista acima e mais: cada um dos seis em cada cenário novo com a regra ligada, a IA nível 8 lendo a onda,
  a IA abaixo do 6 intacta e um contrato para os dois remendos de apresentação em tempo de execução (`rcfTameRocks`
  nos itens de `Debris` e `espAdoptTide` em `FXD.tdeSurface.draw`), que ficam como estão: um gancho limpo exigiria
  editar `src/v4/` e `src/fx/tide.js`, proibidos pela §6.2.
- Equilíbrio, 6 partidas por par (11 352 partidas), base e as três regras com as mesmas sementes: os seis entre 39,5%
  e 61,4% em todas; nenhum antigo saiu da faixa da linha de base (o `curu` segue em 3%); rms 1,9 a 2,6 pontos entre
  regra e base; o único acima de 5 pontos (`zui` +5,9 na Arrebentação) deu 57,5% contra 57,2% refeito com 1032
  partidas. Nenhum número de regra mudou. Vidas finais na §4.2.
- Achado e corrigido: ajudantes de combo fluido de `koi`, `levi` e `alga` só gravavam a origem do movimento em `f0`;
  quando o golpe passava a segurar o rival um quadro depois, a origem ficava `NaN` (derrubou o equilíbrio com o
  Balanço). Agora começam no primeiro quadro em que são chamados.
- `strings` 180/180 `ok` (seis × três formas); `teclado` 30/30 para cinco dos seis e 29/30 a 26/30 para o `ipu` sob
  carga, cada rodada numa sequência diferente; luta completa pelo teclado real nos três cenários com a regra ligada
  (`tools/teclado.mjs --luta`).
- Seleção: o boneco do cartão ficou um pouco menor (`ch·0,6/230`) para o coque e o chapéu não encostarem no selo.

---

## 8. Prompts dos agentes executores

Cada prompt é o **bloco comum** seguido do **bloco do agente**. Modelo: o mais capaz disponível, esforço alto;
nunca um modelo menor. Todos trabalham na mesma pasta, sem worktree.

### Bloco comum

```text
Você é o agente <NOME> da atualização "The Ocean Dawn".

Repositório: /Users/gousero/Library/Mobile Documents/com~apple~CloudDocs/Abiente Dev/stick
Jogo: "Traços de Fúria", luta de stickmen em JavaScript puro, sem bundler; os scripts carregam na ordem do index.html.

REGRAS DE CONVIVÊNCIA (valem o tempo todo)
- Você NÃO está sozinho no código: outros agentes editam esta mesma pasta agora. Só escreva nos arquivos da sua lista.
  Não reverta, não apague e não "conserte" edição de outro agente; se algo alheio atrapalhar, anote no relatório final.
- A árvore git tem centenas de alterações sem commit, do usuário. Proibido: git commit, stash, checkout, restore,
  reset, clean. Não reformate arquivos existentes.
- Leia antes de escrever: docs/plano-ocean-dawn.md (§1 inteira e as seções que o seu bloco cita), docs/COMBOS.md
  (§1 a §7, §4c, §4d, §4f, §4g) e CLAUDE.md. Modelos de qualidade: Iara (tide), Monge da Gravidade (monk) e Destiny.
- Arquivos de até 800 linhas. Textos do jogo em português do Brasil. Capturas em out/ocean/<seu id>/.
- A simulação não lê apresentação nem acaso. src/engine/ só é editado pelo agente palco.
- Para ler arquivo use a ferramenta de leitura, não cat/head no shell (há um proxy que resume a saída). A pasta fica
  no iCloud: busca em src/ inteiro pode demorar; busque por subpasta.
- Olhe as capturas de verdade antes de dar por pronto. Teste verde não é entrega.
- Relatório final: o que foi feito; resultado de cada comando da sua seção da §7; caminhos das capturas; o texto da
  sua seção para o COMBOS.md; o que de alheio atrapalhou; pedidos para a integração.
```

### Bloco `palco`

```text
Tarefa: (1) criar o Palco Vivo, as regras de palco dentro da simulação; (2) deixar o andaime pronto para os dez
agentes que vêm depois. Você roda sozinho; eles só começam quando você terminar.

PRIMEIROS COMANDOS, antes de qualquer edição:
mkdir -p out/ocean && node --test > out/ocean/baseline-tests.txt 2>&1
node tools/equilibrio.mjs 2 > out/ocean/baseline-equilibrio.txt 2>&1
Depois confira com rg, por subpasta de src/, que nenhum identificador usa os prefixos alg, koi, crb, ipu, lvt, cnv,
rcf, qbm, esp, alv, mlh, pvv, e que não existem CHAR_DEFS.alga, koi, crab, ipu, levi nem cenários conves, recife,
quebramar. Se houver colisão, pare e relate.

PARTE 1: PALCO VIVO (docs/plano-ocean-dawn.md §2, leia inteira)
- Leia antes: src/engine/sim.js inteiro, src/engine/fighter.js (estados, moveK, wallBounce), src/engine/replay.js,
  src/main.js, src/ui/select.js (StageScreen), tests/harness.mjs (o filtro), tests/sim.test.mjs.
- Escreva tests/palco.test.mjs ANTES do código (TDD), começando pela impressão digital dupla da §2.3 item 1: ela
  tem de estar verde antes e depois de cada edição em sim.js.
- sim.js: só os acréscimos da §2.1. Nenhuma linha existente muda de comportamento quando opts.rule não é passado.
- As três regras em src/rules/, com os números da §2.2. Use só estados de lutador que já existem.
- main.js, select.js e as três ferramentas: edições pontuais da §2.1.
- Se o motor não permitir algo da §2 como está escrito, faça o equivalente mais simples, corrija a §2 do plano e
  diga exatamente o que mudou: dez agentes vão ler essa seção.

PARTE 2: ANDAIME (§6.3)
- Esboços vazios, linhas no index.html nas posições da §6.3 (só inserir; confira os números), tools/scenarios.mjs,
  tests/ocean-harness.mjs. NÃO toque nos arquivos atuais da hex, em ROSTER_ORDER nem em HOME_STAGE.

Seus arquivos e edições: §6.1 e §6.2. Pronto quando: §7.1.
```

### Bloco `espelho`

```text
Tarefa: criar a camada gráfica compartilhada dos três cenários novos: Espelho (superfície d'água), Relógio da
Alvorada e Molhado. Especificação em docs/plano-ocean-dawn.md §3. É só apresentação: nada seu entra na simulação.

- Leia antes: src/scene/biombo.js e a §4f do COMBOS.md; src/stages/acrecao-world.js (o sopro no pano com clothGust)
  e src/stages/lunar-world.js; src/fx/tide.js só para NÃO repetir a água da Iara (não edite, não reaproveite
  tdeSurface); tests/stage-abismo.test.mjs (como testar desenho com contexto falso); tools/perf.mjs.
- API da §3.1 a §3.3. Os agentes de cenário vão ler a §3 e o seu código: se a API mudar, corrija a §3 do plano.
- Reflexo: só a silhueta do esqueleto das vistas. Nada animado dentro de folha do Biombo.
- Meça custo com GPU de verdade: chromium.launch({ channel: 'chromium', args: ['--use-angle=metal', '--enable-gpu',
  '--ignore-gpu-blocklist'] }). O Chromium padrão do Playwright rasteriza por software e mede ao contrário.
- tools/scenarios-espelho.mjs: cenário de demonstração num cenário antigo claro, com tide e monk: respingo de passo,
  de queda e de corpo jogado; os três momentos do Relógio; pano molhado e seco.

Seus arquivos: §6.1. Pronto quando: §7.2.
```

### Bloco de lutador novo (`char_alga`, `char_koi`, `char_crab`, `char_ipu`, `char_levi`)

```text
Tarefa: criar o lutador <NOME DO LUTADOR> (id <id>, prefixo <prefixo>) completo, no motor 4.5.

A ficha completa está em docs/plano-ocean-dawn-lutadores.md, na seção do seu lutador; os vizinhos e os atributos
de partida, em docs/plano-ocean-dawn.md §4. Siga a ficha. Onde ela diz "nomes de partida", você pode trocar o nome
do golpe, não a função dele. Leia também o cabeçalho das fichas ("Fatos do motor").

SEUS ARQUIVOS (já existem como esboços vazios e já estão no index.html e no tools/scenarios.mjs; só preencha)
src/fighters/<id>.js · draw-<id>-rig.js · draw-<id>.js · draw-<id>-motion.js
src/moves/<id>.js · <id>-special.js · <id>-plus.js · <id>-combos.js
src/fx/<id>.js · <id>-combo.js · <id>-cine.js · src/audio/sfx-<id>.js
tests/<id>.test.mjs · tools/scenarios-<id>.mjs
Passou de 800 linhas: crie um irmão e acrescente UMA linha no index.html logo depois da linha do irmão, com edição
pontual. NÃO edite: src/ui/menus.js, src/ui/select.js, docs/COMBOS.md, src/ai/*, src/v4/*, src/engine/*, src/rules/*,
tests/harness.mjs nem arquivo de outro lutador.

MOTOR 4.5
engine: 4.5 em CHAR_DEFS.<id>; o perfil vai em draw-<id>-motion.js com defineMotion. API no COMBOS.md §4g e em
src/v4/v45-*.js (leia; não edite). O movimento é metade da entrega: poses de parado, de ar, de freada e de alerta,
gestos soltos (fid.*), reações próprias e perfil por golpe nos golpes assinatura.

ORDEM DE TRABALHO
1. Leia os três modelos (fighters, moves, fx, audio, tests e tools de tide, monk e destiny) e a sua ficha.
2. src/fighters/<id>.js com poses e locomoção, até a simulação carregar. node --check depois de CADA gravação em
   src/fighters/<id>.js e src/moves/<id>*.js: um erro de sintaxe seu derruba os testes de todos.
3. Teste de identidade primeiro; depois os golpes de base. Use loadOcean('<id>') de tests/ocean-harness.mjs.
4. Mecânica: testes de cada regra antes do código (TDD). Estado só na simulação, com o seu prefixo.
5. Especiais, projéteis, golpes por direção, aéreos, as 18 sequências; node tools/strings.mjs <id> até tudo ok.
6. Supremo (CINE), desenho, aparelho físico, perfil de movimento, efeitos, sons.
7. IA (AI_PLUS.<id> e aiHook), equilíbrio, uma partida em cada cenário novo com a regra ligada, capturas.

CUIDADOS DESTE LUTADOR
<copie aqui o parágrafo "Cuidados" da ficha e as linhas da tabela de vizinhos (§4.1) que citam o seu id>

Pronto quando: docs/plano-ocean-dawn.md §7.3.
```

Preenchimento por agente:

| agente | nome do lutador | id | prefixo | ficha |
|---|---|---|---|---|
| `char_alga` | Sargaça, a Floresta que Anda | `alga` | `alg` | fichas §1 |
| `char_koi` | Koi, a Carpa que Sobe a Cachoeira | `koi` | `koi` | fichas §2 |
| `char_crab` | Chama-Maré, o Caranguejo de Casca Emprestada | `crab` | `crb` | fichas §3 |
| `char_ipu` | Ipupiara, o Afogador da Costa | `ipu` | `ipu` | fichas §4 |
| `char_levi` | Tiamara, a Voz do Leviatã | `levi` | `lvt` | fichas §5 |

### Bloco `revamp_hex`

```text
Tarefa: refazer do zero a Feiticeira do Caos (id hex), que hoje é do motor 3.0 e tem um kit pequeno, no padrão do
motor 4.5. É a ÚNICA exceção à regra "nenhum lutador atual é editado". Ficha em
docs/plano-ocean-dawn-lutadores.md §6. Modelo de reforma: o Ceifador de Sangue (COMBOS.md §33, "kit novo").

ANTES DE TOCAR EM QUALQUER COISA
Os arquivos da hex NÃO estão no git. Copie para out/ocean/hex/antes/: src/fighters/hex.js, src/moves/hex.js,
hex-plus.js, hex-combos.js, src/fx/hex.js, src/audio/sfx-hex.js, tools/scenarios-hex.mjs e os seis
tests/hex-*.test.mjs. Tire as capturas do estado atual (vitrine, supremo, três combos) e grave a taxa de vitória
dela no equilíbrio. Só então comece.

O QUE FICA E O QUE MUDA: ficha §6. Fica: id, nome, cor carmesim, levitação, nome e função dos golpes de hoje. Muda:
motor (engine: 4.5), desenho, aparelho físico, efeitos, sons, coreografia dos dez combos, cinemática do supremo, e
entra a mecânica Entropia.

SEUS ARQUIVOS
Reescreve: src/fighters/hex.js · src/moves/hex.js · hex-plus.js · hex-combos.js · src/fx/hex.js ·
src/audio/sfx-hex.js · tools/scenarios-hex.mjs · os seis tests/hex-*.test.mjs
Preenche (esboços já no index.html): src/fighters/draw-hex-rig.js · draw-hex.js · draw-hex-motion.js ·
src/moves/hex-special.js · src/fx/hex-combo.js · src/fx/hex-cine.js
Cria: tests/hex.test.mjs
NÃO edite tests/rune-contact.test.mjs: ele usa a hex e os nomes hexFinish e hexShatter, que têm de continuar
existindo, e tem de passar como está.

ORDEM DE TRABALHO
A mesma do bloco de lutador novo. Como a hex está no elenco e no ar, o arquivo de simulação dela nunca pode ficar
quebrado entre uma gravação e outra: troque o kit inteiro de uma vez por arquivo, com node --check em seguida.

CUIDADOS
<copie o parágrafo "Cuidados" da ficha §6 e as linhas da tabela de vizinhos (§4.1) que citam hex>

Pronto quando: docs/plano-ocean-dawn.md §7.4.
```

### Bloco de cenário (`stage_conves`, `stage_recife`, `stage_quebramar`)

```text
Tarefa: criar o cenário <NOME> (id <id>, prefixo <prefixo>, regra <regra>). Ficha em docs/plano-ocean-dawn.md §5
(a introdução e a sua subseção) e testes na §5.4.

- A regra do seu cenário JÁ EXISTE em src/rules/ (do agente palco) e não é sua: você a DESENHA. Leia o arquivo da
  regra e a §2.2. O -world.js lê G.M.ruleS e os eventos pvv* em onEvent. Com G.M.ruleS nulo (chave desligada), o
  cenário roda o próprio relógio de enfeite e nada toca os lutadores.
- A água é do Espelho, o céu é do Relógio da Alvorada e o pano molhado é do Molhado (src/scene/, do agente espelho;
  §3). Leia o código deles; não edite.
- Leia antes: COMBOS.md §4d e §4f; os três arquivos de abismo, acrecao e lunar em src/stages/;
  tests/stage-abismo.test.mjs; tools/scenarios-abismo.mjs.
- Biombo para tudo que é estático, em três folhas (noite, aurora, dia). Nada que dependa de time dentro de folha.
- O aviso da regra tem de estar visível um segundo antes de ela agir, e legível com dois lutadores na frente.
- Fundo claro na faixa da luta nos três momentos do Relógio; de noite também (lua, lampiões, espuma).
- Use tide e monk nas capturas.

SEUS ARQUIVOS: src/stages/<id>-world.js · <id>-art.js · <id>.js · tests/stage-<id>.test.mjs · tools/scenarios-<id>.mjs
Cenários de captura: <id> (reações), <id>Vista, <id>Relogio (noite, aurora, dia), <id>Regra (a regra em seis passos).

Pronto quando: docs/plano-ocean-dawn.md §7.5.
```

| agente | nome | id | prefixo | regra |
|---|---|---|---|---|
| `stage_conves` | Convés ao Amanhecer | `conves` | `cnv` | `pvvList` |
| `stage_recife` | Recife na Maré Baixa | `recife` | `rcf` | `pvvTide` |
| `stage_quebramar` | Quebra-Mar | `quebramar` | `qbm` | `pvvBreak` |

### Bloco `integracao`

```text
Tarefa: fechar a atualização. Você roda sozinho, depois que os onze agentes terminarem. Leia os relatórios deles.

- src/ui/menus.js: alga, koi, crab, ipu, levi no fim de ROSTER_ORDER. src/ui/select.js: HOME_STAGE dos cinco (§4.2).
- IA dos antigos (src/ai/): nos níveis 6 a 9, ler aiHint da regra (defender ou pular na Arrebentação, evitar o lado
  da amurada quebrada, preferir o banco de areia com a Maré alta) e não ficar parado defendendo perto do Ipupiara.
  Meça com robôs roteirizados, não só IA contra IA (tools/ia-escada.mjs).
- docs/COMBOS.md: §4h Palco Vivo, §4i Espelho, Alvorada e Molhado, §9 reescrita (hex) e uma seção por lutador e por
  cenário no fim, com o texto que cada agente entregou. docs/PERSONAGENS-FUTUROS.md: linha "Feitos na Ocean Dawn".
- tests/ocean.test.mjs e tools/scenarios-ocean.mjs (oceanSelecao, oceanCenarios, oceanCruzado, oceanSeisAguas: os
  cinco novos ao lado da Iara).
- Você pode corrigir arquivo de qualquer agente da fase 1. Não mexa em lutador antigo para "ajeitar" equilíbrio de
  regra de palco: ajuste o número da regra.

Pronto quando: docs/plano-ocean-dawn.md §7.6. Rode a suíte inteira, strings e teclado dos seis, equilíbrio sem regra
e com cada uma das três regras, e as capturas finais em out/ocean/final/.
```

---

## 9. Riscos

| risco | por quê | o que fazer |
|---|---|---|
| a regra de palco quebra combos ou a IA dos antigos | 40 lutadores foram ajustados com chão parado | lista fechada (§2.1): a regra nunca age em `attack`, `hitstun` nem `juggle`; números baixos; chave para desligar; equilíbrio medido por regra |
| a edição em `sim.js` muda uma partida sem regra | é o coração do jogo, com 547 alterações sem commit em volta | impressão digital dupla escrita antes do código e rodada a cada edição |
| Homem ao Mar interrompe supremo ou agarrão | troca um quique que outros golpes esperam | não age em `cine` nem em `grabbed`; teste com o supremo de dez lutadores na amurada quebrada |
| a reforma da `hex` não tem volta | os arquivos dela nunca foram commitados | cópia obrigatória em `out/ocean/hex/antes/` antes da primeira edição. Um commit do estado atual resolveria melhor, mas commit é decisão sua |
| a reforma da `hex` quebra quem depende dela | `tests/rune-contact.test.mjs` usa a `hex`; a IA e o equilíbrio do elenco a conhecem como é | manter `hexFinish` e `hexShatter`; taxa de vitória de antes e depois no relatório |
| cinco lutadores de água parecem a Iara | ela já é a manipuladora de água | cor e matéria próprias para cada um, nenhum deixa poça; captura dos seis lado a lado como critério da integração |
| Enrosco e Afogamento são efeitos que o rival não entende | barra e peso mudando no corpo de quem apanha | os dois aparecem na HUD do rival e no corpo dele; teste de que o efeito sai pelos meios descritos |
| o Koi no Dragão vira bola de neve | fica mais forte quanto mais ganha | ser derrubado desce uma forma; o Dragão queima sozinho; a forma não passa de um round para o outro |
| o Ipupiara é o primeiro agarrador de verdade | a IA do elenco nunca enfrentou agarrão de comando; o `grab` não pega no ar nem em `hitstun` | ficha escrita em cima dessas duas limitações; a integração ensina a IA dos antigos |
| o Leviatã é uma segunda entidade no palco | custo de desenho e hitbox fora do corpo | posição 1D na simulação, hitbox só quando sobe, 24 nós, só os de fora d'água desenhados |
| a casca do Chama-Maré e a Maré do `recife` parecem ligadas | "a onda traz a casca" | o ciclo das cascas é estado dele; teste de que roda igual em qualquer cenário |
| lutador claro some no amanhecer, escuro some na noite | o Relógio muda o fundo durante a luta | contorno obrigatório; captura de cada lutador nos três momentos do Relógio |
| custo gráfico da água | reflexo, cáusticas e a onda do `quebramar` | medir com Chromium + Metal; reflexo só de silhueta; tetos por cenário |
| a busca trava no iCloud | uma busca em `src/` inteiro passou de dois minutos nesta sessão | buscar por subpasta; avisado no bloco comum |
| volume de trabalho | 12 agentes; é maior que a Cosmos | as levas da §6.4 limitam a seis ao mesmo tempo; `quebramar` é o corte que menos desmonta o tema |

## 10. Fora desta atualização

- **Mecânica universal de lutador** (qualquer botão novo): mexeria no equilíbrio e na IA de 40 lutadores.
- **Modo Travessia** (hoje os modos são `cpu`, `versus` e `training`): lutas em sequência no convés, da meia-noite
  ao nascer do sol, com a vida que sobrou. Segunda leva, com as regras de palco já estáveis.
- **Cenário submerso com empuxo** (gravidade menor de verdade): exige refazer o equilíbrio aéreo do elenco.
- A fila de `docs/PERSONAGENS-FUTUROS.md` (Pujithy, Zé Bunda, Perseguida).
