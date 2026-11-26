# Plano: The Ember Crucible

Atualização com **5 lutadores novos no motor 4.5** e o **revamp completo do Menu e de todas as telas de interface**
(Menu 4.5 — Edição Crisol), no tema da Grande Forja e Alquimia da Matéria (**The Ember Crucible**).

| o quê | id | prefixo | nome | agente |
|---|---|---|---|---|
| andaime | — | — | Linha de base, esboços, `index.html`, `tests/crucible-harness.mjs` | coordenador (fase 0) |
| lutador | `pirra` | `pir` | Pirra, a Ferreira da Têmpera | `char_pirra` |
| lutador | `vitra` | `vtr` | Vitra, a Sopradora de Vidro | `char_vitra` |
| lutador | `merc` | `mrc` | Azougue, o Alquimista Líquido | `char_merc` |
| lutador | `kane` | `knb` | Kane, o Fundidor de Sinos | `char_kane` |
| lutador | `pavio` | `pav` | Hanabi, a Artífice da Pólvora | `char_pavio` |
| interface | — | `ui` | Revamp completo do Menu e das telas (`src/ui/*`) | `menu_revamp` |
| fecho | — | — | Integração, verificação visual e equilíbrio final | coordenador (fase 2) |

---

## 1. Visão e regras gerais

**Visão.** A *Cosmos* olhou para cima (vazio e gravidade); a *Ocean Dawn* olhou para o horizonte (mar e alvorada).
**The Ember Crucible** desce ao coração da matéria transformada pelo fogo e pelo ofício humano: o aço levado ao rubro
e mergulhado na têmpera (`pirra`), o vidro soprado incandescente que esfria em vitral (`vitra`), o mercúrio vivo do
alambique alquímico (`merc`), o bronze fundido que guarda a vibração de cada badalada (`kane`) e o pavio aceso da
pólvora de sais metálicos (`pavio`). Junto com os cinco mestres (levando o elenco a **49 lutadores**), toda a interface
do jogo recebe uma reforma completa no padrão 4.5: atmosfera viva de brasas e nanquim, navegação fluida com molas,
grade de seleção espaçosa com abas de capítulos e rolagem suave, grimório de golpes com boneco vivo, opções visuais
com barras e chaves, e cartões de controles desenhados.

**Regras obrigatórias para todos os agentes:**

1. **Padrão de qualidade.** Iara das Marés (`tide`), Monge da Gravidade (`monk`), Destiny (`destiny`) e Koi (`koi`,
   motor 4.5) são os modelos de referência. Leia os arquivos deles antes de escrever. Cada lutador novo tem silhueta e
   roupa próprias, aparelho físico (`PhysRope`, `OrbitSwarm`, `look.cloth`, arma), efeitos e sons próprios, **49 golpes**
   com `name` em português, `desc` nos especiais (`SN`, `SF`, `SD`, `SU`, `SB`), `HD` e `X`, dez combos fluidos com
   coreografia única, supremo com cinemática de **≥ 260 de dano** e mecânica determinística exclusiva. Arquivos de até
   800 linhas; funções curtas e claras.
2. **Zero bugs visuais.**
   - Todo desenho de lutador (`draw-<id>.js` e `draw-<id>-rig.js`) DEVE funcionar perfeitamente tanto em partida
     quanto no boneco `Puppet` da seleção/grimório (`env.M === null`, sem `F.ib`). Qualquer leitura de entrada em
     `draw-*.js` deve checar `F.ib` na mesma linha (`tests/puppet-select.test.mjs`).
   - Limite de membros (`<id>Fit`) em todas as poses para nunca esticar pernas ou braços além da anatomia, e todas as
     chaves de pose normalizadas por `<id>Poses` (zerando `glow`, `rot`, `aux`, `spear`/`pl`, etc.) para nenhum canal
     vazar de uma pose para a seguinte.
   - Verificação de sanidade do tecido (`cloth.ready = false` se houver `NaN` ou afastamento absurdo no teleporte de
     round novo).
   - Contorno de tinta (`#121218` ou equivalente escuro) e brilho/fio de luz nas peças escuras para leitura perfeita em
     fundo claro e escuro, a 100% e a 30% de escala.
3. **Árvore git com alterações sem commit do usuário.** Proibido rodar `git commit`, `git stash`, `git checkout`,
   `git restore`, `git reset` ou `git clean`. Não reformate nem edite arquivos fora da sua lista (§4).
4. **Convivência em paralelo.** Seis agentes trabalham ao mesmo tempo na mesma pasta, cada um em arquivos disjuntos.
   Grave arquivos inteiros de uma vez e rode `node --check <arquivo>` imediatamente após gravar qualquer arquivo de
   simulação (`src/fighters/<id>.js` e `src/moves/<id>*.js`).
5. **Simulação pura e simétrica.** Mecânica vive em `src/moves/<id>.js`, determinística, sem ler apresentação nem
   `Math.random()`, idêntica no slot 0 e no slot 1. Nenhum agente edita `src/engine/`, `src/rules/` ou `src/v4/`.
6. **Prefixo exclusivo em tudo que é global:** `pir` (`pirra`), `vtr` (`vitra`), `mrc` (`merc`), `knb` (`kane`),
   `pav` (`pavio`). Isso vale para constantes de topo, funções de topo, poses, `GENERIC_ANIMS`, `PROJ`, `CINE`, `SFX`,
   `FXD`, `FXP.events`, `FXP.moves`, `FXP.hitTypes`, `Supreme.extra`, `Kairos.defineKind`, `PROJ_SFX`, `ELEMENT_SFX`.

---

## 2. Revamp Completo do Menu (Menu 4.5 — Edição Crisol)

O agente `menu_revamp` reforma `src/ui/kit.js`, `src/ui/menu-fx.js` (novo), `src/ui/menus.js`, `src/ui/select.js`,
`src/ui/movelist.js`, `src/ui/screens.js` e `src/ui/results.js`.

### 2.1 Direção visual e atmosfera (`src/ui/kit.js` + `src/ui/menu-fx.js`)
- **Identidade "Nanquim & Brasa Forjada":** painéis oblíquos de laca escura (`#101016` / `#181722`) cortados por fios
  de ouro forjado (`#f2b84b`) e brasa viva (`#ff6229`), selos de kanji em marca d'água, partículas leves de fagulhas e
  cinza subindo em `MenuFX` (determinísticas/leves, zero peso em CPU, e seguras quando rodadas em `vm` sem DOM).
- **Molas de interface (`UI.spring` / cursor fluido):** o destaque do `Menu` desliza suavemente entre itens com mola
  crítica, barra lateral incandescente no item ativo, suporte a subtítulo descritivo por item (`item.sub`), barras de
  progresso segmentadas para volumes (`item.meter`), pílulas de estado (`SIM`/`NÃO`) para opções booleanas e realce ao
  passar o mouse (`pointermove` / hover) além do clique/toque.
- **Versão do motor atualizada:** `ENGINE_VERSION = '4.5'`, `ENGINE_NAME = 'Kinesis'` em `src/ui/movelist.js`.

### 2.2 Tela de Título (`TitleScreen` em `src/ui/menus.js`)
- **Cabeçalho da Atualização:** insígnia `THE EMBER CRUCIBLE` em ouro incandescente (`#ffbe6b`) com linha de brasa
  pulsante e bigorna/chama estilizada acima do logotipo `TRAÇOS DE FÚRIA` (mantendo a string literal `'TRAÇOS DE FÚRIA'`
  no código e no desenho).
- **Fundo Vivo:** luta de demonstração destacando os mestres da atualização (`TITLE_DEMO_FIGHTERS`, que na fase 1 usa
  os já existentes e na fase 2 recebe `['pirra', 'vitra', 'merc', 'kane', 'pavio']`) emoldurada por vinheta assimétrica:
  à esquerda a coluna de comando em laca escura; à direita a janela ampla mostrando a luta ao vivo com uma discreta
  etiqueta de "EM EXIBIÇÃO: <P1> × <P2> · <CENÁRIO>".
- **Deck de Modos com Subtítulos e Ícones:**
  1. **LUTA RÁPIDA** — cartão de destaque maior mostrando os glifos e nomes dos dois lutadores salvos + arena;
  2. **CONTRA A CPU** — *Escolha seu mestre e enfrente 9 níveis de IA*;
  3. **2 JOGADORES** — *Duelo local na mesma tela (teclado dividido ou controles)*;
  4. **DOJO DE TREINO** — *Hitboxes, barra infinita e boneco configurável*;
  5. **GRIMÓRIO DE GOLPES** — *Todos os 49 golpes, comandos e mecânicas*;
  6. **OPÇÕES** — *Áudio, dificuldade, impacto visual e controles*;
  7. **CONTROLES** — *Mapa visual de teclado e gamepad*.
- **Faixa de Elenco no Rodapé:** em vez de espremer 49 bolinhas minúsculas numa única linha estática, exibe o contador
  de coleção (`49 MESTRES · MOTOR 4.5 KINESIS`) e uma faixa contínua/elegante de insígnias destacando os capítulos.

### 2.3 Seleção de Lutadores (`SelectScreen` em `src/ui/select.js`) — Feita para 50+ Cartões!
- **Problema antigo resolvido:** com 45–50 cartões numa grade sem rolagem, cada cartão ficava com ~46 px em paisagem e
  ~22 px em retrato.
- **Nova Grade Espaçosa com Janela de Rolagem Suave + Abas de Filtro:**
  - **Abas de Capítulo** no topo da grade (clicáveis por toque/mouse e alternáveis com `Tab` / botão `alt`, padrão
    `TODOS`): `TODOS` · `CRISOL` · `OCEANO` · `COSMOS` · `CLÁSSICOS`. Trocar de aba posiciona o cursor no primeiro
    lutador daquele capítulo (mantendo `this.cursor[slot]` sempre como índice real em `0..RANDOM_CARD`, para 100% de
    compatibilidade com todos os testes e `scenarios-*.mjs`!).
  - **Colunas largas e rolagem vertical suave:** em paisagem, **10 colunas** com **2 fileiras visíveis** de cartões
    altos e largos (rolagem suave `scrollY` acompanhando a fileira do cursor, com indicador de página/barra lateral e
    suporte a roda do mouse!); em retrato (`390×844`), **5 colunas** com **3 fileiras visíveis** (altura de cada cartão
    ≥ 58 px, passando com folga em `tests/roster-layout.test.mjs` que exige ≥ 45 px!).
  - **Cartão rico:** boneco `Puppet` vivo bem visível sem encostar no selo `4.5` (`#6fd3ff`), glifo caligráfico ao
    fundo, faixa inferior chanfrada com `C.short`, selo `NOVO` dourado-brasa para a coleção atual, e moldura dupla
    colorida para `J1` e `J2`/`CPU`/`BONECO`.
  - **Dossiê do Mestre (`drawInfo`) + Prévia Viva (`Preview`):** cabeçalho com selo do glifo, papel tático (`ESTILO`),
    caixa destacada para a mecânica única (`C.desc`), 4 barras segmentadas (`VIDA`, `FORÇA`, `VELOCIDADE`, `MOBILIDADE`),
    lista limpa de especiais + supremo, e moldura de cinema na janela da `Preview` com notação em destaque.
  - **Painel de IA (`LevelMenu`):** cabeçalho claro de estilo (`AGRESSIVA`, `DEFENSIVA`, `CAÓTICA`) + grade 3×3 dos 9
    níveis com rampa térmica, descrição e medidores de Reação, Defesa e Leitura.

### 2.4 Seleção de Cenário, Grimório de Golpes, Opções, Controles, Pausa e Resultados
- **`StageScreen`:** carrossel em perspectiva com moldura de laca, cartão central amplo com os dois `Puppet`s frente a
  frente, faixa de **Palco Vivo** mostrando não só `REGRA: <NOME>` mas também o resumo curto `rule.desc` quando ativo,
  chave `REGRAS DE PALCO` clara no topo direito (`toggleRules()`), e placa `VS` estilizada com os glifos e cores de
  `P1` e `P2`.
- **`MoveListScreen` (Grimório de Golpes):** adiciona um **boneco `Puppet` vivo** do lutador selecionado no cabeçalho
  (que executa o golpe selecionado quando possível ou respira em guarda!), abas rápidas de grupo (`TODOS`, `NORMAIS`,
  `ESPECIAIS`, `COMBOS FLUIDOS`, `SUPREMO`) ou navegação por grupos, pílulas de comando legíveis e barra de rolagem.
- **`OptionsScreen` & `PauseScreen`:** painel central em laca e ouro com barras visuais para volumes, chaves pílula
  para `SIM`/`NÃO` e rodapé de atalhos.
- **`ControlsScreen`:** cartões visuais organizados com teclas desenhadas (`[W][A][S][D]`, `[J][K][L][I][O]`) e esquema
  de controle DualSense/Xbox limpos, sem texto espremido, perfeito em 1280×720 e 390×844.
- **`ResultsScreen`:** barras cinematográficas refinadas no replay e painel de vitória com placar, medalhas (`K.O.`,
  `PERFEITO`) e barras comparativas animadas nas estatísticas.

### 2.5 Contratos intocáveis da UI (para não quebrar nenhum teste nem ferramenta)
1. `src/ui/menus.js` + `src/ui/select.js` avaliados sozinhos em `vm.runInNewContext` com apenas
   `{ SCREENS: {}, Display: { W: 390, H: 844, portrait: true } }` DEVEM carregar sem erro e expor `ROSTER_ORDER`,
   `HOME_STAGE`, `RANDOM_CARD`, `SelectScreen`, `StageScreen`, `TitleScreen`, `OptionsScreen`, `ControlsScreen`.
2. `SelectScreen.layout().cards` deve continuar retornando `{ x, y, w, h, cols, ... }` tal que em retrato `390×844` a
   altura calculada por `tests/roster-layout.test.mjs` — `(cards.h - gap * (Math.ceil((RANDOM_CARD + 1) / cards.cols) - 1)) / Math.ceil((RANDOM_CARD + 1) / cards.cols)` OU se `cards` usa rolagem — ATENÇÃO: leia `tests/roster-layout.test.mjs`!
   Em `tests/roster-layout.test.mjs`:
   ```js
   const cards = S.SelectScreen.layout().cards;
   const rows = Math.ceil((S.RANDOM_CARD + 1) / cards.cols);
   const gap = Math.max(6, cards.w * 0.012);
   const height = (cards.h - gap * (rows - 1)) / rows;
   assert.ok(height >= 45);
   ```
   Portanto, em `portrait` (`390×844`), para `RANDOM_CARD + 1 === 50`: se `rows === 4`, `cols = Math.ceil(50 / 4) = 13`,
   e `cards.h` precisa ser pelo menos `4 * 45 + 3 * 6 = 198 px` (`H * 0.26 = 219 px` dá `50.3 px >= 45`!). E para os
   cartões NÃO ficarem estreitos ao desenhar em retrato ou paisagem, podemos usar paginação horizontal/capítulos ou
   `cards.viewCols` / carrossel de página no `drawCards` mantendo `cards.cols` e `cards.h` compatíveis com a fórmula exata
   de `tests/roster-layout.test.mjs`! Confira rodando `node --test tests/roster-layout.test.mjs`!
3. `SelectScreen` mantém `C.engine === 4.5 ? '#6fd3ff'` e `Number.isInteger(C.engine) ? \`${C.engine}.0\` : \`${C.engine}\``
   (verificados por `tests/ocean.test.mjs` e `tests/cosmos.test.mjs`).
4. `SelectScreen.cursor`, `SelectScreen.curIndex()`, `StageScreen.sel`, `StageScreen.toggleRules()`,
   `MoveListScreen.move(d)`, `ResultsScreen.phase` e `SCREENS.{title,options,controls,select,stage,moves,fight,pause,results}`
   continuam funcionando exatamente igual para automação.

---

## 3. Atributos e vizinhos dos cinco lutadores

### 3.1 Vizinhos que não podem confundir

| novo | vizinho atual | o que separa |
|---|---|---|
| `pirra` (Ferreira da Têmpera) | `lava` (Punhos de Lava), `ronin` (Lâmina Longa) | `lava` luta de manoplas e deixa magma no chão; `pirra` empunha um lingote-lâmina preso em tenaz longa, avental de couro e aquece/tempera o próprio aço no vapor ciano |
| `vitra` (Sopradora de Vidro) | `ice` (Gelo), `astra` (Luneta), `jian` (Espadas) | `vitra` usa cana de sopro de latão longa, manto de vitral colorido com chumbo e 3 ampolas ocas (Rubi, Cobalto, Âmbar) que ela sopra e estilhaça; nada congela |
| `merc` (Alquimista Líquido) | `tide` (Iara), `smeu`, `hex` | zero poça no chão; corpo e capa de mercúrio espelhado cromado + cinábrio vermelho, combinando 2 reagentes (Enxofre, Mercúrio, Sal) no alambique do peito até a Pedra Filosofal |
| `kane` (Fundidor de Sinos) | `drum` (Compasso), `monk` (Gravidade) | sem relógio de batida musical; carrega um sino de bronze patinado rachado nas costas e bate com badalo pesado — absorver/bloquear golpes carrega Vibração no bronze, que ele descarrega em ondas estacionárias ou abafa com a palma para curar |
| `pavio` (Artífice da Pólvora) | `spark` (Faísca), `nauta` | `spark` patina com inércia; `pavio` é artífice de happi com morteiro de laca e uma corda de pavio acesa (`PhysRope`) cuja fagulha corre até explodir em fogos de sais metálicos (vermelho, esmeralda, violeta) |

### 3.2 Atributos de partida e cenários de casa

| id | nome curto | glifo | `hp` | `walkF` | `run` | `weight` (4.5) | papel IA (`plan`) | `HOME_STAGE` |
|---|---|---|---|---|---|---|---|---|
| `pirra` | `PIRRA` | `鍛` | 930 | 255 | 600 | 1.35 | `poke` | `lava` |
| `vitra` | `VITRA` | `琉` | 920 | 275 | 635 | 0.78 | `zoner` | `abismo` |
| `merc` | `AZOUGUE` | `汞` | 970 | 280 | 650 | 0.88 | `rush` | `necropole` |
| `kane` | `KANE` | `鐘` | 940 | 235 | 560 | 1.65 | `grappler` / `poke` | `temple` |
| `pavio` | `HANABI` | `焔` | 930 | 305 | 700 | 0.82 | `rush` | `beco` |

---

## 4. Divisão de arquivos (zero colisão)

### 4.1 Cada agente de lutador (`char_pirra`, `char_vitra`, `char_merc`, `char_kane`, `char_pavio`) — 14 arquivos exclusivos:
- `src/fighters/<id>.js`
- `src/fighters/draw-<id>-rig.js`
- `src/fighters/draw-<id>.js`
- `src/fighters/draw-<id>-motion.js`
- `src/moves/<id>.js`
- `src/moves/<id>-special.js`
- `src/moves/<id>-plus.js`
- `src/moves/<id>-combos.js`
- `src/fx/<id>.js`
- `src/fx/<id>-combo.js`
- `src/fx/<id>-cine.js`
- `src/audio/sfx-<id>.js`
- `tests/<id>.test.mjs`
- `tools/scenarios-<id>.mjs`

**Proibido aos agentes de lutador editar:** `index.html` (já vem pronto do andaime!), `src/ui/*`, `docs/*`, `src/ai/*`,
`src/v4/*`, `src/engine/*`, `src/rules/*`, `tests/harness.mjs` ou qualquer arquivo de outro lutador.

### 4.2 Agente `menu_revamp` — arquivos exclusivos na Fase 1:
- `src/ui/kit.js`
- `src/ui/menu-fx.js` (já registrado no `index.html` pelo andaime, logo depois de `src/ui/kit.js`)
- `src/ui/menus.js` (**ATENÇÃO:** na Fase 1, mantenha `ROSTER_ORDER` com os 44 lutadores atuais até a Fase 2 adicionar
  os 5 novos, para não apontar para lutadores ainda em obra! Já deixe `TITLE_UPGRADE = 'THE EMBER CRUCIBLE'` e o menu
  novo pronto para qualquer tamanho de `ROSTER_ORDER`!)
- `src/ui/select.js` (idem: mantenha `HOME_STAGE` atual ou com os 5 novos — chaves extras em `HOME_STAGE` são seguras!)
- `src/ui/movelist.js`
- `src/ui/screens.js`
- `src/ui/results.js`
- `tests/menu-revamp.test.mjs`
- `tools/scenarios-menus-crisol.mjs`

**Proibido ao `menu_revamp` editar:** `index.html`, lutadores, motor, `tests/cosmos.test.mjs` (a integração ajusta a
asserção do rótulo na Fase 2).

### 4.3 Coordenador (Fase 0 e Fase 2):
- **Fase 0:** cria todos os esboços vazios, registra no `index.html` e `tools/scenarios.mjs`, cria
  `tests/crucible-harness.mjs` (`loadCrucible(id)`).
- **Fase 2:** adiciona `pirra, vitra, merc, kane, pavio` em `ROSTER_ORDER`, `TITLE_DEMO_FIGHTERS` e `HOME_STAGE`;
  atualiza `tests/cosmos.test.mjs` e `tests/ocean.test.mjs` (onde checam `slice(-5)` do `ROSTER_ORDER`, tal como a
  Ocean Dawn fez com a Cosmos!); cria `tests/crucible.test.mjs` e `tools/scenarios-crucible.mjs`; roda `node --test`,
  `strings.mjs`, `teclado.mjs`, `equilibrio.mjs`, gera todas as capturas em `out/crucible/`, inspeciona visualmente cada
  imagem para garantir zero bugs visuais, e atualiza `docs/COMBOS.md` e `docs/PERSONAGENS-FUTUROS.md`.
