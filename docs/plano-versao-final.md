# Plano: Versão Final (Edição 4.5)

Pedido do usuário em 20/11/2026: caminhar para a versão final. Algumas escolas são **refeitas do zero no motor 4.5**
(kit, mecânica, desenho, aparelho físico, efeitos, sons, combos e supremo novos; não é retoque visual), cinco
lutadores saem do elenco e os clássicos ganham categorias de verdade, com uma categoria nova: **Monges**.

| o quê | id | prefixo novo | nome | agente |
|---|---|---|---|---|
| refazer | `hex` | `fcx` (a ficha previa `hxc`) | Feiticeira do Caos | `rb_hex` |
| refazer | `gate` | `prt` | Mestre dos Portais | `rb_gate` |
| refazer | `hood` | `chv` | Chapeuzinho Verde (personagem do usuário; guia é a lei) | `rb_hood` |
| refazer | `monk` | `grv` | Monge da Gravidade (categoria Monges) | `rb_monk` |
| refazer | `ice` | `mgl` | Monge do Gelo (era Mestre do Gelo; categoria Monges) | `rb_ice` |
| refazer | `wind` | `vnt` | Monge do Vento (categoria Monges) | `rb_wind` |
| fundir | `ronin` | `rln` | Rōnin da Lâmina Guiada (Rōnin + Telecinético) | `rb_ronin` |
| novo | `nevoa` | `nvo` | Monge da Névoa (categoria Monges) | `rb_nevoa` |
| remover | `rune`, `curu`, `drum`, `scrap`, `telekinetic` | — | Rúnico, Curupira, Compasso, Polos, Psíquico | fase 0 |
| categorias | — | — | Monges, Marciais, Arcanos, Sombras, Lendas | fase 0 |
| fecho | — | — | Integração, verificação e revisão de qualidade | `integracao` |

O prefixo é **novo** de propósito: qualquer sobra do kit antigo (`gv*`, `cv*`, `hex*` antigos etc.) aparece numa busca
e é apagada. O agente confere com `rg` que o prefixo está livre antes de usar (minúsculo e MAIÚSCULO).

---

## 1. Regras gerais (valem para todos os agentes)

1. **Padrão de qualidade.** Modelos: Iara das Marés (`tide`), Destiny (`destiny`), Koi (`koi`, 4.5) e Kane (`kane`,
   4.5). Leia os arquivos deles em `src/fighters`, `src/moves`, `src/fx`, `src/audio`, `tests` e `tools` antes de
   escrever. Silhueta e roupa próprias, aparelho físico (`PhysRope`, `OrbitSwarm`, `look.cloth`, arma), efeitos e sons
   próprios, **49 golpes** com `name` em português, `desc` nos especiais (`SN`, `SF`, `SD`, `SU`, `SB`), no `HD` e no
   `X`, dez combos fluidos com coreografia única, supremo com cinemática de **≥ 260 de dano**, mecânica determinística
   que ninguém mais tem. Total do lutador na faixa de 160 a 260 KB, desenho (`draw-*`) de 26 KB ou mais. Passar nos
   testes não basta: compare as capturas com a vitrine da Iara e do Koi.
2. **Do zero de verdade.** Nada do kit antigo é reaproveitado por inércia: mecânica, golpes, poses, combos, supremo,
   desenho e sons são novos. Ficam só o `id`, a posição no elenco, o elemento/tema e o que a ficha mandar manter. A
   ficha está em `docs/final45/ficha-<id>.md`.
3. **Motor 4.5.** `engine: 4.5` em `CHAR_DEFS.<id>`, perfil em `draw-<id>-motion.js` com `defineMotion` (API em
   `docs/COMBOS.md` §4g e em `src/v4/v45-*.js`; leia, não edite). Poses de parado, alerta, ar (subida, ápice, queda),
   freada e gestos `fid.*`. O movimento é metade da entrega.
4. **Zero bug visual.** Desenho funciona na partida e no `Puppet` da seleção e do grimório (`env.M === null`, sem
   `F.ib`; toda leitura de entrada em `draw-*` checa `F.ib` na mesma linha). Limite de membros em todas as poses,
   chaves de pose normalizadas (nenhum canal vaza de uma pose para a próxima), tecido com `ready = false` se aparecer
   `NaN` ou salto absurdo. Contorno de tinta escuro e fio de luz nas peças escuras: leitura em fundo claro e escuro, a
   100% e a 30%.
5. **Árvore git com centenas de alterações do usuário sem commit.** Proibido `git commit`, `git stash`,
   `git checkout`, `git restore`, `git reset`, `git clean`. Não reformate arquivos.
6. **Oito agentes na mesma pasta ao mesmo tempo.** Cada um só escreve nos arquivos do próprio `id` (§3). Não reverta
   nem "conserte" arquivo alheio, nem que um teste alheio falhe: anote no relatório. Grave arquivos inteiros de uma
   vez e rode `node --check <arquivo>` logo depois de gravar qualquer arquivo de simulação (`src/fighters/<id>.js`,
   `src/moves/<id>*.js`): `tests/harness.mjs` junta toda a simulação num pacote só e um erro de sintaxe seu derruba os
   testes de todo mundo.
7. **Simulação pura e simétrica.** Mecânica em `src/moves/<id>.js`, com os ganchos que já existem (`onTick`,
   `afterState`, `canStart`, `modHit`, `onContact`, `absorbHit`, `onDefend`, `onTaut`, `aiHook`). Sem
   `Math.random()`, sem ler apresentação, igual no slot 0 e no slot 1. Ninguém edita `src/engine/`, `src/rules/`,
   `src/v4/`, `tests/harness.mjs` nem lutador de outro `id`.
8. **Prefixo em tudo que é global**: constantes e funções de topo, poses, `GENERIC_ANIMS`, `PROJ`, `CINE`, `SFX`,
   `FXD`, `FXP.events`, `FXP.moves`, `FXP.hitTypes`, `Supreme.extra`, `Kairos.defineKind`, `PROJ_SFX`, `ELEMENT_SFX`.
   Função global com nome repetido sobrescreve outra em silêncio.
9. **`index.html` é da fase 0 e da integração.** O andaime já tem as linhas de todos os arquivos que você precisa,
   inclusive três irmãos de reserva (`-extra`). Arquivo antigo do seu `id` que você não usar: regrave com uma linha
   só, `// aposentado (versão final)`, e liste no relatório; a integração tira a linha do `index.html`.
10. **Textos do jogo em português do Brasil**, com acentos. Arquivos de até 800 linhas; funções curtas.
11. **Trabalho de arte não vai para modelo menor.** Desenho, aparelho físico, efeitos e cinemática são feitos pelo
    próprio agente.
12. **Capturas** em `out/final45/<id>/`. Nada de imagem solta em `out/`. Olhe as capturas de verdade (ferramenta
    Read na imagem) antes de dar por pronto.

**Linha de base.** `out/final45/baseline-tests.txt` (suíte inteira antes de qualquer edição). "Sem regressão" quer
dizer: todo teste que passava ali continua passando, fora os que testam o kit antigo dos oito `id` refeitos (esses
são reescritos ou aposentados pelo dono do `id`) e os dos cinco removidos (arquivados na fase 0).

**Estado de antes.** A fase 0 copia todos os arquivos de cada `id` refeito para `out/final45/<id>/antes/` (com
`telekinetic` em `out/final45/ronin/antes-telekinetic/`). É referência do que existia, não molde.

---

## 2. Categorias (escolas) da seleção

`CHAPTER_SPEC` em `src/ui/select.js`. A aba CLÁSSICOS deixa de existir; todo lutador fica em exatamente uma categoria.

| aba | ids |
|---|---|
| TODOS | todos |
| MONGES | `wind`, `monk`, `ice`, `nevoa`, `exorcist` |
| MARCIAIS | `storm`, `lava`, `ninja`, `ronin`, `capoeira`, `spark`, `shen`, `zui` |
| ARCANOS | `hex`, `gate`, `chrono`, `puppeteer`, `edict`, `hood`, `ink`, `jian` |
| SOMBRAS | `reaper`, `infernal`, `dream`, `smeu` |
| MERGIES | `destiny`, `crown`, `constantino`, `sanctum`, `magnus`, `dormam`, `samael`, `decker` (aba criada fora deste plano, junto com as Mergies; `destiny`, `crown` e `constantino` saíram de SOMBRAS) |
| LENDAS | `tide`, `huli` |
| CRISOL | `pirra`, `vitra`, `merc`, `kane`, `pavio` |
| OCEAN DAWN | `alga`, `koi`, `crab`, `ipu`, `levi` (a `hex` vai para ARCANOS) |
| COSMOS | `holy`, `pulsar`, `nauta`, `astra`, `peri` |

`tests/categorias.test.mjs` garante que cada id do `ROSTER_ORDER` está em uma e só uma aba.

### 2.1 A Ordem dos Monges

Os quatro monges refeitos (`wind`, `monk`, `ice`, `nevoa`) são da mesma ordem, o **Templo Nevado** (cenário `temple`
é a casa de todos). Linguagem visual comum, para a aba parecer uma escola: túnica de monge no mesmo corte (cruzada no
peito, mangas largas presas no antebraço por faixas), **faixa de cintura na cor do elemento**, um **mala** (fio de
contas) com física, pés enfaixados, e um **selo do elemento** desenhado nas costas da túnica (glifo). Fora isso, cada
um tem corpo, silhueta e jeito de lutar próprios: idade, altura, peso, cabeça (raspada, chapéu, capuz, véu) e postura
bem diferentes. O Monge Exorcista entra na aba sem mudar.

As quatro mecânicas não podem se parecer entre si nem com as do elenco. Vizinhos que não podem confundir: Iara e
Koi (água), Pulsara e BlackHoly (gravidade, órbita), Faísca e Lança da Tempestade (vento, velocidade), Cultivadora e
Shen (objetos orbitando, pilares).

---

## 3. Arquivos de cada agente refazedor (`rb_<id>`)

O andaime (fase 0) deixa no `index.html`, para cada um dos oito `id`, o conjunto padrão abaixo (os que já existem
ficam onde estão; os que faltam entram como esboço vazio com cabeçalho e `'use strict';`):

| arquivo | conteúdo |
|---|---|
| `src/fighters/<id>.js` | `CHAR_DEFS.<id>` (`engine: 4.5`, stats, rig, look, poses, anims, `intro`, `victory`, `fid.*`, poses de ar e de freada), reações do rival em `GENERIC_ANIMS` |
| `src/fighters/draw-<id>-rig.js` | aparelho físico (`look.attach`) |
| `src/fighters/draw-<id>.js` | desenho do corpo, peças, marcas no palco, `hudDraw`, `hudLabel` |
| `src/fighters/draw-<id>-motion.js` | `defineMotion('<id>', {...})` e os `hooks` |
| `src/fighters/draw-<id>-extra.js` | reserva (desenho que passar de 800 linhas) |
| `src/moves/<id>.js` | constantes, estado e ganchos da mecânica, poses de golpe, golpes de base, projéteis |
| `src/moves/<id>-special.js` | especiais, `HD`, `HB`, `CINE.*`, animação da cinemática, `AI_PLUS.<id>` e o `aiHook` |
| `src/moves/<id>-plus.js` | golpes por direção, aéreos e `LC` |
| `src/moves/<id>-combos.js` | as 18 sequências |
| `src/moves/<id>-extra.js` | reserva (simulação que passar de 800 linhas) |
| `src/fx/<id>.js` | impactos, eventos, `mvfx`, desenho de projéteis |
| `src/fx/<id>-combo.js` | peças dos dez combos fluidos |
| `src/fx/<id>-cine.js` | `Supreme.extra.*` e a cena do supremo |
| `src/fx/<id>-extra.js` | reserva |
| `src/audio/sfx-<id>.js` | sons |
| `tests/<id>.test.mjs` | testes (e os `tests/<id>-*.test.mjs` antigos do kit velho: reescreva ou apague, e diga qual) |
| `tools/scenarios-<id>.mjs` | capturas (já importado em `tools/scenarios.mjs`) |

Também são do dono os arquivos antigos do `id` (lista em `out/final45/<id>/antes/LISTA.txt`). Os de `ronin` incluem
os antigos do `telekinetic`, já arquivados pela fase 0 em `arquivo/aposentados/telekinetic/` (só leitura).

Teste do lutador em obra: `import { loadFinal } from './final-harness.mjs'; const S = loadFinal('<id>');` carrega a
simulação sem os outros sete em obra. **Oponente dos seus testes**: um lutador fora da obra (`storm`, `reaper`,
`tide`, `koi`, `kane`), nunca `monk`, `ice`, `ronin`, `hood`, `gate`, `hex`, `wind` ou `nevoa`.

Ferramentas: `node tools/shot.mjs <cenário> <saída.png> [--cols N --scale K]` (cenários em `tools/scenarios*.mjs`;
`vitrine:<id>`, `cordas:<id>`, `filme:andar:<id>:2`, `filme:pulo:<id>:2`, `filme:ko:<id>:2`, `motor45:<id>:<op>`),
`node tools/strings.mjs <id>`, `node tools/teclado.mjs <id>`, `node tools/equilibrio.mjs`. Confira as opções no
código antes de rodar.

---

## 4. Ordem

1. **Fase 0** (coordenador): linha de base; cópia "antes"; arquivar os cinco removidos em `arquivo/aposentados/`;
   andaime no `index.html`; `tests/final-harness.mjs`; categorias; `nevoa` reservado (entra no `ROSTER_ORDER` e no
   `HOME_STAGE` só na integração, porque id sem lutador pronto quebra a seleção).
2. **Fichas** (em paralelo com a fase 0): um designer por `id` escreve `docs/final45/ficha-<id>.md`, um crítico
   confere unicidade, fidelidade e viabilidade no motor, e o designer revisa.
3. **Fase 1**: os oito `rb_<id>` ao mesmo tempo, cada um seguindo a própria ficha; depois de cada um, um revisor
   independente olha capturas e código contra o padrão de qualidade e o dono corrige.
4. **Fase 2**: `integracao` sozinho: `index.html` (tira esboços aposentados), `ROSTER_ORDER`/`HOME_STAGE` com
   `nevoa`, `src/ui/movetips.js`, `src/ai/*` se preciso, `docs/COMBOS.md` (uma seção nova por `id`, seções dos
   removidos marcadas como aposentadas), `tests/` que usavam os kits antigos como oponente, suíte inteira, equilíbrio,
   captura da seleção real (`node tools/shot.mjs` da tela de seleção) e relatório em `out/final45/relatorio.md`.

## 5. Critérios de pronto de cada `rb_<id>`

- `tests/<id>.test.mjs` passa, com pelo menos: identidade (`engine: 4.5`, 49 golpes com `name`, `desc` nos
  especiais, peça física), cada golpe sai e acerta o oponente parado, mecânica (estado, limites, simetria slot 0 e
  slot 1, determinismo com a mesma semente), os dez combos fluidos encadeiam, supremo ≥ 260, a vista 4.5 dá esqueleto
  finito numa partida inteira contra a IA, o `Puppet` desenha sem erro.
- `node tools/strings.mjs <id>` sem golpe órfão; IA nível 4 e 8 sem travar (partida inteira).
- Capturas em `out/final45/<id>/`: `vitrine.png`, `cordas.png`, `andar.png`, `pulo.png`, `ko.png`, `supremo.png`,
  três combos, `motor45.png`, e as mesmas da Iara para comparar. Olhadas uma a uma.
- Taxa de vitória no equilíbrio entre 40% e 60% no nível normal.
- Relatório final: arquivos escritos, arquivos aposentados, testes antigos reescritos/apagados, texto pronto da seção
  do `docs/COMBOS.md`, pendências honestas.
- **Exceção registrada (hood).** A Chapeuzinho Verde fechou com cerca de 283 KB somando os arquivos `*hood*` de `src`
  (281 KB no acabamento, mais o impacto próprio `chvDeer` do Cervo de Luar), acima do teto de 260 KB da regra 1. Foi
  decisão: o acabamento procurou código morto ou duplicado e não achou nada para tirar sem perder fidelidade ao guia
  (Amora, Raposa Branca, Cervo de Luar, as Treze Luas, o Eclipse e as Oferendas). O teto continua valendo para os
  outros.
