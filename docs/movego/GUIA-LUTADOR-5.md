# Guia: como fazer um lutador no motor 5.0 (MoveGo)

Guia para o agente que vai **construir** um lutador novo no motor 5.0 do Traços de Fúria (pasta `stick`), para o
**revisor** e, na Parte B, para o **coordenador**, que prepara o terreno e integra. Leia a Parte A inteira antes de
escrever a primeira linha. O exemplo vivo de tudo o que está aqui é o primeiro lutador do 5.0, **Yǒng, o Soldado de
Terracota** (`yong`).

Escreva tudo em **português do Brasil com acentos**: comentários, textos do jogo, fichas, relatórios.

**Em conflito com outro documento do projeto, vale este guia.** Os documentos mais velhos foram escritos para os
motores 4.0 e 4.5; as trocas que importam:

| o documento velho diz | no 5.0 vale |
|---|---|
| `engine: 4.5` (`docs/plano-versao-final.md`, `REGRAS-FASE1.md`) | `engine: 5` |
| capturas em `out/final45/` ou `out/porte45/` | `out/<pasta>/<id>/` (§3) |
| `loadFinal`, `loadPorte`, `loadMago` | `loadSim()` de `tests/harness.mjs` |
| rodar `node tools/equilibrio.mjs` | um script seu no molde da §14 (o `equilibrio.mjs` inteiro é da integração) |
| equilíbrio "no nível normal" | níveis 4 **e** 8 |
| supremo ≥ 250 (`docs/COMBOS.md`) | supremo ≥ 260 |
| `motor45.png` | `motor5.png` (o cenário `motor45` troca a vista por 4.0/4.5 e não mostra o corpo 5.0) |
| `afterState` "roda depois dos dois slots" (`LICOES-LEVA1.md` §3) | errado: só o `projStep` roda depois dos dois (§9) |
| pé que escorrega < 1 u (`LICOES-LEVA1.md`) | < 1,5 u andando (o 5.0 trava o pé no desenho; o Yǒng dá 0) |

---

# Parte A — o construtor

## 0. A regra de ouro: visual e animação impecáveis

O usuário cobra isto acima de tudo. **Teste verde não é pronto.** Um lutador com os 49 golpes funcionando, equilíbrio
na faixa e desenho pobre ou animação dura **é rejeitado** (já aconteceu: "fez muito simples, trabalhe melhor").

- **Riqueza:** o padrão mínimo é o do Rōnin (`ronin`) e do Mestre das Marionetes (`puppeteer`): silhueta e roupa
  próprias, aparelho com física (pano, corda, arma, peças), efeitos e sons próprios, dez combos com coreografia única,
  desenho (`draw-*`) com 26 KB ou mais. Boneco preto com um enfeite pequeno não serve.
- **Animação:** cada golpe tem preparo legível, impacto com peso e recuperação; o corpo inteiro participa (quadril,
  ombro, cabeça, pano), não só o braço. Nada de pose que salta, membro que atravessa o corpo, pé que escorrega, pano que
  estica, arma que se solta da mão.
- **Prova:** você tira as capturas, **olha cada uma** (ferramenta Read na imagem) e compara lado a lado com **a vitrine
  da Iara e a do Rōnin** (o par de comparação de todo o guia). Se não estiver no nível delas, não está pronto. O
  checklist completo está na §12.

## 1. O motor 5.0 em um minuto

- O jogo é **JavaScript puro, sem build**: ~840 scripts clássicos carregados pelo `index.html` num **escopo global
  só**. Um `const`/`let`/`class` com nome repetido entre arquivos derruba a página inteira; uma `function` repetida
  sobrescreve outra em silêncio. Por isso **tudo que é global leva o prefixo do lutador** (`yng`/`YNG_` no Yǒng).
- A **simulação** é determinística a 60 Hz e pura (sem `Math.random`, sem ler a apresentação, igual nos slots 0 e 1).
  As hitboxes e hurtboxes saem da **pose** de cada quadro de golpe, pré-calculadas no `buildRoster`; a simulação não
  calcula esqueleto por quadro.
- A **vista** desenha. Com `engine: 5` no lutador, a vista é a `FighterViewV5` (`src/v5/view.js`), que **herda a do 4.5
  inteira** (mistura de animações, `defineMotion`, reações, pano, aparelhos) e troca o corpo de partículas pelo **corpo
  articulado do MoveGo**: 15 corpos rígidos e 14 juntas que não se separam nem esticam, servos por junta, boneco de pano
  de verdade no nocaute.
- O **MoveGo** (`src/movego/`) é um solver XPBD próprio, **determinístico bit a bit** (trigonometria própria em
  `mg-math.js`, estado num `Float64Array`). Por isso ele também pode rodar **dentro da simulação**, para física que
  decide o jogo (as peças do Yǒng). Detalhes: `docs/movego/MOVEGO.md`.
- O 5.0 dá de graça: reação física ao golpe (o membro atingido amolece e volta em rampa), nocaute em boneco de pano que
  assenta no chão, pé plantado travado no desenho, e nos quadros ativos o desenho fica a no máximo `MG_DEV_MAX × R.s`
  (14 u na escala 1) da pose das hitboxes. Ele **não** muda dano, caixas, quadros nem IA.

## 2. O que ler (e só isso)

1. **Este guia** inteiro.
2. `docs/movego/MOVEGO.md`.
3. A **ficha** do seu lutador (o coordenador escreve; §4).
4. `docs/COMBOS.md`: **§1** (como os combos funcionam), **§2** (o que cada lutador precisa ter), **§3** (como criar um
   golpe: formato, curvas, parâmetros de pose, valores de referência, ajudas de `src/moves/common.js`), **§4b** (pano e
   aparelho: `look.cloth`, `look.attach`, `drawBack`/`drawBody`/`drawFront`), **§4c** (Kairos, `PhysRope`,
   `OrbitSwarm`), **§4e** (IA), **§4g** (motor 4.5: `defineMotion`) e **§5 a §7** (antes da verificação, verificação,
   problemas que já apareceram).
5. `docs/porte45/LICOES-LEVA1.md` inteira (o que revisores pegaram antes), com as duas correções da tabela do topo.
6. **O Yǒng inteiro**: `src/fighters/yong.js` e `draw-yong*.js`, `src/moves/yong*.js`, `src/fx/yong*.js`,
   `src/audio/sfx-yong.js`, `tests/yong.test.mjs`, `tools/scenarios-yong.mjs`, `docs/terracota/ficha-yong.md`.
7. Dos outros, **só para tirar dúvida pontual**: o Koi (`koi`) é o molde 4.5 de golpes, efeitos e movimento
   (`src/moves/koi*.js`, `src/fx/koi.js`, `src/fighters/draw-koi*.js`); a Iara (`tide`), o Monge do Vento (`wind`) e a
   Destiny (`destiny`) são os modelos de qualidade do projeto (o "monge" do `CLAUDE.md` é o `wind`).

Os scripts de medida citados neste guia (`out/...`) **não estão no git** (`out/` é ignorado); se faltarem, os testes
`tests/yong.test.mjs` e `tests/movego*.test.mjs` servem de molde.

## 3. Regras da pasta

- `<pasta>`: o nome que o coordenador escolheu para o lutador (o tema, em minúsculas). Docs em `docs/<pasta>/`,
  capturas, scripts e relatórios em `out/<pasta>/<id>/`. No Yǒng: `docs/terracota/` e `out/terracota/yong/`.
- **Proibido git que escreve** (`commit`, `add`, `stash`, `checkout`, `restore`, `reset`, `clean`). Leitura pode.
- A árvore tem centenas de alterações sem commit de outras obras e **outras sessões trabalham na mesma pasta**. Só
  escreva nos arquivos do seu `id` (§5) e em `out/<pasta>/<id>/`. Não reverta nem "conserte" arquivo alheio: anote.
- **Não edite** `index.html`, `src/movego/`, `src/v5/`, `src/v4/`, `src/engine/`, `src/rules/`, `src/ai/`, `src/ui/`,
  `src/stages/`, `src/fx/present.js`, `src/fx/presets.js`, `tests/harness.mjs`, `tests/final-harness.mjs`,
  `tools/scenarios.mjs`, `docs/COMBOS.md`. Precisou de algo ali? Pedido em `out/<pasta>/<id>/pedidos.md` (o porquê e o
  teste que mostraria) e contorno nos seus arquivos com funções do seu prefixo.
- Grave arquivos inteiros e rode `node --check <arquivo>` logo depois de gravar qualquer arquivo de simulação
  (`src/fighters/<id>.js`, `src/moves/<id>*.js`): um erro de sintaxe seu derruba os testes de todo mundo. O lutador
  fica **sempre carregável**: a partir do momento em que `CHAR_DEFS.<id>` existe, ele entra nos testes e medidas do
  elenco inteiro (`tests/sim.test.mjs`, os equilíbrios dos outros).
- Não rode a suíte inteira (`node --test tests/*.test.mjs`): é lenta e falha por obras alheias. Rode a lista da §15.
- Trabalho de arte (desenho, aparelho, efeitos, cinemática) é seu; não delegue a modelo menor.

## 4. A ficha

O coordenador escreve `docs/<pasta>/ficha-<id>.md` (molde: `docs/terracota/ficha-yong.md`): conceito (nome, curto,
glifo, aba, cenário de casa), visual (paleta com hex), mecânica com números (algo que ninguém mais no elenco tem:
confira `docs/porte45/elenco-mecanicas.md` e as seções novas do fim do `docs/COMBOS.md`, porque a lista é de 25/11 e não
tem `yong`, `vendaval`, `monolito`, `geleira`, `cerracao`), status, especiais, supremo, sons, IA e o uso do MoveGo.
**Você completa a tabela dos 49 golpes antes de construir**, e registra numa seção "Decisões" tudo o que mudar na obra.

## 5. Os arquivos do lutador e o que vai em cada um

O andaime (Parte B) já deixa todos existindo e carregados:

| arquivo | conteúdo (como no Yǒng) |
|---|---|
| `src/fighters/<id>.js` | o objeto `<PFX>_DEF` (id, nome, status, rig, look, poses, anims) e as reações do rival em `GENERIC_ANIMS` |
| `src/fighters/draw-<id>-rig.js` | aparelho físico da vista (`look.attach`) |
| `src/fighters/draw-<id>.js` | desenho do corpo e das peças |
| `src/fighters/draw-<id>-motion.js` | `defineMotion('<id>', {...})` e os `hooks` da vista (aqui entram `body.detach`/`rejoin`) |
| `src/fighters/draw-<id>-extra.js` | o que passar de 800 linhas (no Yǒng, o HUD: `hudDraw`, `hudLabel`) |
| `src/moves/<id>.js` | constantes, estado e ganchos da mecânica, poses de golpe, golpes de base |
| `src/moves/<id>-special.js` | especiais, `HD`, `HB`, `CINE.*` do supremo, `AI_PLUS.<id>` e o `aiHook` |
| `src/moves/<id>-plus.js` | golpes por direção, aéreos, projéteis menores |
| `src/moves/<id>-combos.js` | as sequências dos dez combos |
| `src/moves/<id>-extra.js` | o que passar de 800 linhas; **termina com `CHAR_DEFS.<id> = <PFX>_DEF;`** |
| `src/fx/<id>.js` | impactos, efeitos de golpe, eventos, desenho de projéteis |
| `src/fx/<id>-combo.js` | peças visuais dos combos |
| `src/fx/<id>-cine.js` | `Supreme.extra.*` e a cena do supremo |
| `src/fx/<id>-extra.js` | reserva |
| `src/audio/sfx-<id>.js` | sons |
| `tests/<id>.test.mjs` | seus testes (você cria) |
| `tools/scenarios-<id>.mjs` | suas capturas (`export default {...}`) |

**Por que o `CHAR_DEFS` só no fim:** `src/fighters/<id>.js` carrega **antes** de `src/moves/common.js`, de `PROJ` e
`CINE` (`src/engine/projectile.js`), de `MOVES` e `AI_PLUS`, de `ARENA` e da IA. Então o objeto nasce em
`src/fighters/<id>.js`, os ganchos e golpes são pendurados nele nos arquivos de `src/moves/`, e o cadastro
`CHAR_DEFS.<id> = <PFX>_DEF` é a última linha do último arquivo de `src/moves/` (o Koi faz igual em
`koi-combos.js`). Nenhum desses nomes pode ser usado no topo de um arquivo de `src/fighters/`.

Arquivo sem uso: uma linha só, `// sem uso (<id>)`. Total do lutador (soma dos arquivos de `src/` com o `id` no nome)
entre 160 e 260 KB; desenho (os `src/fighters/draw-<id>*.js`) com 26 KB ou mais; nenhum arquivo acima de 800 linhas.

## 6. Ordem de trabalho e ferramentas

Capturas olhadas **ao fim de cada passo**:

1. Completar a tabela dos 49 na ficha.
2. **Corpo, roupa e aparelho físico** (vitrine e o `Puppet` da seleção).
3. **Movimento** (`defineMotion`): parado, alerta, andar, correr, freada, pulo (subida, ápice, queda), pouso, KO,
   gestos `fid.*`, intro e vitória.
4. **Mecânica** e golpes de base.
5. Especiais, direcionais, aéreos e os dez combos.
6. Supremo e cinemática.
7. Efeitos, sons e HUD.
8. IA e equilíbrio.

Qual ferramenta serve para quê:
- **Testes da simulação:** `loadSim()` de `tests/harness.mjs` (Node, sem vista: só simulação).
- **Testes da vista** (esqueleto finito, `Puppet`, desenho sem `NaN`): um contexto `vm` próprio com a simulação e os
  arquivos de vista, e um `ctx` de canvas falso. Molde: `viewCtx()` e `mockCtx()` em `tests/yong.test.mjs`.
- **Capturas:** `node tools/shot.mjs <cenário> <saída.png> [--cols N] [--scale S] [--motor 5] [--portrait]`, que abre o
  jogo num Chromium. Só aí existe o `GAME` (`GAME.reset('<id>', 'tide', '<cenário>')`, `GAME.run(n, botões)`).
- `?mgdebug` (sobreposição de depuração do MoveGo) não passa pelo `shot.mjs`: abra o `index.html?mgdebug` no
  navegador, ou desenhe a sobreposição num cenário seu chamando `mg5DrawDebug`.

## 7. `<PFX>_DEF`, os 49 golpes e o formato do golpe

**Campos** (veja `src/fighters/yong.js` e `src/fighters/koi.js`): `id`, `name`, `short` (cabe no cartão e na HUD),
`glyph` (um caractere chinês), `engine: 5`, `desc` (de 40 a ~200 caracteres; a lista de golpes corta em 2 ou 3
linhas), `stats`, `rig` (`scale`, `lw`, `tw`, `hr`, `weapon`...), `look` (cores, `accent`, `glowRGB`, `smear`, `cloth`,
`attach`, `hudDraw`, `hudLabel` e as opções da §13), `poses`, `anims`, `moves` e os ganchos da §9.

**Status do elenco** (55 lutadores): `hp` mediana 980 (quartis 930 a 1030, extremos 770 a 1180); `weight` mediana 0,96
(extremos 0,78 a 1,35). Fuja da mediana só com motivo escrito na ficha.

**Os 49 golpes visíveis** (todos com `name` em português; `desc` com mais de 40 caracteres em `SN SF SD SU SB JS JSD
HD HB X`):

| família | comandos |
|---|---|
| base no chão (7) | `L1 L2 H HF HU K KD` |
| aéreos (6) | `JL JK JH JLD JHD JKD` |
| especiais (10) | `SN SF SD SU SB HD HB JS JSD X` (o `X` é o supremo, ≥ 260 de dano, com cinemática) |
| leves por direção (4) | `LF LU LD LB` |
| chutes por direção (3) | `KF KU KB` |
| combos de leve (9) | `LC`, e `LF2 LCF`, `LD2 LCD`, `LU2 LCU`, `LB2 LCB` |
| combos de chute (10) | `K2 KC`, e `KF2 KCF`, `KD2 KCD`, `KU2 KCU`, `KB2 KCB` |

Os **dez combos fluidos** são as famílias `LC*` e `KC*`: coreografia própria cada um (não o mesmo golpe três vezes) e
encadeando de verdade. Versões escondidas (`hidden: true`, como as `~F` do Yǒng) não contam nos 49.

**Formato do golpe:** `docs/COMBOS.md` §3. O essencial: `s`/`a`/`r` (preparo, ativo, recuperação em quadros);
`anim: [[quadro, pose, curva]]`, com o padrão **antecipação `'o'` → impacto `'snap'` → continuação → volta
`'sine'`**; `hits: [{ f, n, seg | j | box, dmg, stun, bstun, kb, h, fx, sfx, ... }]`; `ev: [[quadro, 'efeito']]`;
`proj: [[quadro, 'tipo']]`; `script(M, F, O, f)`. O `validateMove` cobra que os acertos fiquem dentro de `[s, s+a]` e
que a última chave da animação não passe de `s+a+r`. Exemplo real: `src/moves/yong.js` (o `L1` e o `L2`).

## 8. O mapa do cadastro (o que liga em quê)

| o que | como se cadastra | o que dispara | exemplo |
|---|---|---|---|
| efeito de golpe | `Object.assign(FXP.moves, { <pfx>Nome(F, view) {...} })` e o som em `MVFX_SFX` | `ev: [[quadro, '<pfx>Nome']]` no golpe → evento `mvfx` (`src/fx/present.js`) | `src/fx/koi.js` (`FXP.moves`) |
| impacto | `Object.assign(FXP.hitTypes, { <pfx>Tipo(x, y, dir, big, dmg) {...} })` e `ELEMENT_SFX` | `hits[].fx: '<pfx>Tipo'` | `src/fx/koi.js` (`FXP.hitTypes`); `fx: 'yngClay'` |
| evento próprio | `Object.assign(FXP.events, { <pfx>Ev(e, G) {...} })` | `emit(M, '<pfx>Ev', {...})` na simulação | `src/fx/koi.js` (`FXP.events`) |
| efeito de desenho | `FXD.<pfx>Nome = { ... }` | `Effects.spawn('<pfx>Nome', {...})` na vista | `src/fx/yong.js` (`FXD.yngChips`) |
| projétil | `PROJ.<pfx>Nome = { life, hits, init, step, active, box, ... }`; desenho em `PROJ.<pfx>Nome.draw` no `src/fx/`; som em `PROJ_SFX` | `proj: [[quadro, '<pfx>Nome']]` no golpe ou `spawnProjectile` | `PROJ.yngQuake` em `src/moves/yong-plus.js` |
| supremo | `CINE.<pfx>Nome = { len, aAnim, vAnim, setup, events, final, cam }` e `Supreme.extra.<pfx>Nome` | `cine: '<pfx>Nome'` no acerto do `X` | `CINE.yngExercito` em `src/moves/yong-special.js`; `src/fx/yong-cine.js` |
| som | `Object.assign(SFX, { <pfx>Nome(X, t, g) {...} })` com `aTone`/`aNoise` (`src/audio/synth.js`) | `sfx: '<pfx>Nome'` no acerto, `MVFX_SFX`, `PROJ_SFX`, ou `Sound.sfx` na vista | `src/audio/sfx-yong.js` |
| HUD | `look.hudDraw(ctx, M, F, { x, y, w, h, K, side })` e `look.hudLabel(M, F, O) → { text, color }` | `src/ui/hud.js` | `src/fighters/draw-yong-extra.js` |
| IA | `AI_PLUS.<id> = { ..., aiHook }`; o `aiHook(AI, M, F, O, dist)` devolve os botões, ou `undefined` para seguir o plano normal | `src/ai/ai.js` | `AI_PLUS.yong` em `src/moves/yong-special.js` |

Todo nome leva o prefixo. Antes de apagar ou renomear um nome global (`PROJ.*`, `SFX.*`, `FXD.*`, `FXP.*`, poses),
procure-o em `src/`, `tests/` e `tools/`: outro lutador pode usar (`src/fx/effects.js` devolve `null` em silêncio para
um `FXD` que sumiu).

## 9. Simulação: pura, determinística e simétrica

**Ganchos** que o motor lê do `<PFX>_DEF`: `onStart`, `onTick`, `afterState`, `canStart`, `modHit`, `onContact`,
`onDefend`, `absorbHit`, `onTaut`, `onLethal` e, na câmera, `cameraPoints` (§13). A IA lê `AI_PLUS.<id>`. `F.moveK`
(com `F.moveT` quadros) escala o andar.

**Ordem do quadro** (`src/engine/sim.js`): o passo do lutador A (com o `onTick` e o `afterState` **dele**), depois o
passo do B (com os dele), depois o `projStep` (projéteis) e o `combatStep` (acertos). **Só o `projStep` e o
`combatStep` rodam depois dos dois.** Consequências:
- Ler o estado **atual** do rival (`O.st`, `O.x`, `O.vy`) no `onTick`, `afterState`, `modHit` ou no passo dá resultado
  diferente no slot 0 e no 1 quando o rival muda naquele quadro. Decida com o passado (`histAt(O, n)`: o `O.hist` guarda
  **só** `x`, `y` e `face`) ou num **gerente** em `projStep`.
- **Gerente**: uma entidade sem corpo em `PROJ`, que roda no `projStep`, depois dos dois. Ela **não pode parecer
  projétil**: a IA (`src/ai/ai.js`) e vários kits varrem `projectiles` e bloqueiam, aparam e pulam à toa (já mudou taxas
  em 50 pontos). Truque: `solid: true`, `x = 1e6`, dono trocado, `P.t` acima de 30 (molde: `PROJ.yngMestre` em
  `src/moves/yong-extra.js`). **Meça** partidas com e sem ela: a IA rival não pode mudar (oráculo de molde:
  `out/porte45/chrono/fantasma.mjs`). Com dois lutadores iguais (Yǒng × Yǒng), **um gerente só** para os dois, que
  anda tudo na ordem dos slots e depois testa os acertos.
- O `projStep` **não roda** no hitstop, no clarão do supremo nem na cinemática: o que vive nele precisa de um ajuste
  nesses momentos (molde: `yngSnapAll`).
- Empate de lado: o motor tem `sgn(0) = 1`, então `sgn(x) || alternativa` nunca usa a alternativa. Use um auxiliar que
  devolva o lado anterior no empate.
- Segurar o rival no ar (roteiros de combo) dá posição diferente nos slots, porque a gravidade dele anda antes ou depois
  do roteiro: desconte a gravidade quando o rival ainda vai dar o passo (molde: `yngHoldAt` em `src/moves/yong.js`).
- Projétil alheio que você lê: filtre `hold`, `active() === false` e a distância em y. E respeite `O.pinv`
  (invulnerável a projétil) e a janela de `reflect` do rival em tudo o que acerta à distância.

Outras regras: **nada de `Math.random()`** nem leitura da vista na simulação; **estado só em dados** (números, arrays,
objetos simples, `Float64Array`), porque o replay copia `M` inteiro com `structuredClone`, que perde o protótipo de
classes.

## 10. MoveGo na simulação (quando a física decide o jogo)

Só se a ficha pedir física que muda o resultado. Padrão do Yǒng (`src/moves/yong-extra.js`, `yngWorldMake`):

- **Montar uma vez:** `new MoveGoWorld(maxCorpos, maxJuntas, { substeps: 8, gravity, floor: 0, wall: ARENA.half -
  folga, mu, rest, restMin, linDamp })`; `addBody({ m, half, rad, x, y, a, root: true })` (cada peça avulsa é a raiz de
  uma árvore própria); `addJoint({ parent, child, pa, ca, lo, hi, damp })`. Guarde **só o array**: `F.<pfx>W = W.st`.
- **Usar a cada quadro:** `const W = MoveGoWorld.adopt(F.<pfx>W, maxCorpos, maxJuntas)` volta a operar sobre o mesmo
  array (barato; funciona com a cópia do replay). Depois `W.step(1 / 60)`, `W.applyImpulse(b, px, py, jx, jy)`,
  `W.endPoint(b, ±1, out)`, `W.breakJoint(j)`/`W.joinJoint(j)`, e `W.bget(b, campo)`/`W.bset(b, campo, v)` com os
  índices `MG_B_X`, `MG_B_Y`, `MG_B_VX`, `MG_B_VY`, `MG_B_W`... de `src/movego/mg-world.js`.
- **Determinismo:** nesse código, só `mg-math.js` (`mgSin`, `mgCos`, `mgAtan2`, `MG_SQRT`...). Nada de `Math.sin`,
  `Math.atan2`, `Math.hypot`, `**`, `Map`/`Set`. Ordem de iteração fixa.
- **Paredes** do mundo e do palco são simétricas (`|x| = wall`, `ARENA.half`).
- **Acertos da física** (cápsula contra hurtbox) no gerente, depois dos dois slots.
- **Testes:** a mesma partida espelhada nos dois slots, quadro a quadro; o replay (`structuredClone` do `M` no meio da
  luta, continuar as duas cópias, hashes iguais); peça presa na parede, todas fora, troca de round, morte com peça
  voando. Referência do núcleo: `tests/movego-pecas.test.mjs`.

## 11. MoveGo na vista (todo lutador 5.0)

- `engine: 5` e pronto. O corpo é o `MoveGoBody`; o esqueleto `S` tem o formato de sempre (`hip`, `neck`, `sh`,
  `head`, `eF`, `hF`, `eB`, `hB`, `kF`, `fF`, `kB`, `fB`, `fistF/B`, `toeF/B`) e mais `S.mg` (o rig).
- **Modos do corpo** pelo estado do lutador (`MG5_MODE` em `src/v5/view.js`): golpe em preparo, ativo e recuperação;
  guarda; atordoado; agarrado; malabarismo e nocaute soltos; levantar; cinemática.
- **Peças que soltam** (só apresentação): `view.body.detach(parte, vx, vy, w)`, `view.body.rejoin(parte, k)` (rampa;
  `k = 1` fecha na hora), `view.body.isFree(parte)`, com `parte` em `MG_PARTS` (`MG_HEAD`, `MG_UAF`, `MG_UAB`,
  `MG_THF`...). O esqueleto traz `S.free` (bit `1 << parte`) e `S.starts[parte]` (onde começa cada peça solta). Molde:
  o desmontar e remontar do Yǒng em `src/fighters/draw-yong-motion.js`.
- **Comparar:** `?motor=5` força o 5.0 no elenco inteiro (`--motor 5` no `shot.mjs`); `?motor=45` volta ao 4.5.
- Não leia o rig nem a vista na simulação.

## 12. Visual e animação: o checklist do impecável

O critério que mais derruba lutador. Cada item tem medida ou captura.

**Desenho**
- Silhueta reconhecível a 30% de tamanho, no palco mais claro e no mais escuro (lava, neve, deserto da necrópole).
- Contorno de tinta escuro e fio de luz nas peças escuras; paleta própria, nada de cinza genérico.
- Roupa e cabeça com detalhe próprio; o aparelho físico se mexe com o corpo e nunca atravessa o tronco (desenhe atrás
  o que está atrás: `drawBack`, `drawBody`, `drawFront`).
- O desenho funciona na partida **e** no `Puppet` da seleção e do grimório (`env.M === null`, sem `F.ib`): toda leitura
  de entrada em `draw-*` checa `F.ib` na mesma linha.
- Tecido com `ready = false` se aparecer `NaN` ou salto absurdo.

**Animação**
- **Princípios:** preparo legível antes do impacto; arcos, não retas; espaçamento que acelera no golpe e desacelera na
  recuperação; acompanhamento e sobreposição (pano, cabelo, peças continuam depois de o corpo parar); o corpo inteiro
  participa (quadril gira, ombro entra, cabeça acompanha); peso coerente com o personagem.
- **Impacto com peso:** cada golpe de base tem efeito e som próprios no acerto (no Yǒng: pó de barro, lascas, estalo de
  cerâmica). Golpe que acerta "em silêncio" é defeito.
- **Locomoção:** parado com respiração, alerta, andar e correr com passada própria, freada, pulo com subida, ápice e
  queda distintos, pouso com amortecimento, KO e levantar.
- Nenhuma pose vaza canal para a próxima (chaves normalizadas); nenhum membro passa do limite; **nenhum salto**: um
  ponto do esqueleto que anda mais de ~30 u num quadro fora de um golpe é pop, a explicar ou corrigir.

**Medidas obrigatórias** (scripts seus em `out/<pasta>/<id>/`)
- **Pé:** deriva por plantada < 1,5 u parado, andando, andando para trás, em alerta e depois de um golpe (molde:
  `out/terracota/yong/pes-motor.mjs`, rodado com `MOTOR=5 WHO=<id>,koi`).
- **Pano, saia e cordas:** comprimento ≤ 1,15× o natural, fileiras sem cruzar **e ângulo** (a aba não vira prancha nem
  aponta para cima) numa caminhada de 1500 quadros, parado, pulando e golpeando (moldes:
  `out/porte45/storm/revisao/pano-ref.mjs` e `out/terracota/yong/revisao/saia.mjs`).
- **Golpe ativo:** desvio ≤ `MG_DEV_MAX × R.s` (como `tests/movego-view.test.mjs`).
- **Partida inteira** contra a IA com esqueleto finito e o `Puppet` sem erro.

**Capturas obrigatórias**, em `out/<pasta>/<id>/`, **olhadas uma a uma**:

| captura | cenário |
|---|---|
| `vitrine.png` | `vitrine:<id>:tide` (genérico) |
| `vitrine-iara.png`, `vitrine-ronin.png` | `vitrine:tide`, `vitrine:ronin` (o par de comparação) |
| `cordas.png` | `cordas:<id>:tide` (genérico; apesar do nome, filma as sequências de golpes) |
| `andar.png`, `pulo.png`, `ko.png` | `filme:andar:<id>:2`, `filme:pulo:<id>:2`, `filme:ko:<id>:2` (genéricos; há também `filme:correr`) |
| `perto.png`, `parado.png`, `hud.png`, `supremo.png`, `motor5.png` (apanhando e defendendo), três combos, a da mecânica | cenários **seus** em `tools/scenarios-<id>.mjs` (moldes: `yongPerto`, `yongParado`, `yongMotor5`, `yongSupremo`, `yongCombos`, `yongPecas` em `tools/scenarios-yong.mjs`) |
| a 30% num palco claro e num escuro | cenário seu (ou `--scale 0.3`) |

Não use o cenário `motor45` para o 5.0: ele troca a vista por 4.0/4.5. O `movego:<id>:<rival>` filma o **rival**
apanhando, não serve de `motor5.png`. Em zsh, escreva `${id}` antes de `:` (o `$id:t` vira modificador).

## 13. Opções que já existem e o que ainda não existe

- `look.bloodless`: lutador sem sangue (barro, pedra, metal). `true` usa `look.accent`; uma string `'#rrggbb'`
  escolhe a cor. Os impactos de **qualquer** rival soltam lascas e pó nessa cor no lugar do sangue, e o nocaute não deixa
  poça. Esvazie também as feridas da vista no seu aparelho (`view.wounds.length = 0`, como o Yǒng).
- `cameraPoints(F)` no `<PFX>_DEF`: devolve `[[x, y], ...]`, pontos que a câmera tenta enquadrar além dos dois
  lutadores (até 420 u dele; `src/engine/camera.js`). Para a peça, o projétil ou o aparelho que vai longe.
- **Ainda não existem** (peça ao coordenador se precisar; o Yǒng contornou): hurtbox que muda por lutador em tempo de
  jogo (`hurtMod`), peso por lutador em tempo de jogo (`weightK`), um gancho por personagem depois dos dois slots
  (`afterBoth`), uma marca comum `aiIgnore` para entidades sem corpo, guarda por lado.

## 14. IA e equilíbrio

- `AI_PLUS.<id>` com o `aiHook`: a CPU usa a mecânica em **mais da metade** das partidas nos níveis 4 e 8, e faz a
  jogada assinatura da ficha (meça quantas vezes por partida). Um radar que convida o rival a reagir (refletir, aparar)
  tem de corresponder ao que funciona de verdade contra a sua mecânica.
- **Equilíbrio:** taxa de vitória entre **40% e 60%** nos níveis **4 e 8**, contra o elenco, com **N = 6** partidas por
  lado e confronto (múltiplo de 3: `aggressive`, `defensive` e `chaotic` se enfrentam por igual), **≥ 300 partidas por
  nível**, em **duas sementes**. Molde: `out/terracota/yong/equilibrio.mjs` (percorre todo o `S.CHARS`) ou
  `tools/equilibrio-wind.mjs`.
- Referências no mesmo molde: Kane ≈ 56% e 47%, Koi ≈ 47% e 41%, Iara ≈ 55% e 66% (níveis 4 e 8); o Yǒng, 49% a 52% e
  56% a 58%.
- O cérebro da CPU joga o neutro com a sua tabela de golpes: golpe de base 20 a 35% abaixo da mediana do elenco derruba
  o nível 8. Compare os seus números com a mediana antes de mexer na IA.
- Fora da faixa com as alavancas da ficha? Pare e escreva os números e a proposta no relatório: mudar vida ou dano fora
  da ficha é decisão do usuário.

## 15. Testes

`tests/<id>.test.mjs` (simulação com `loadSim()`, vista com o contexto próprio da §6; rivais `tide`, `koi` e `kane`),
no mínimo:
- identidade: `engine: 5`, 49 golpes com `name`, `desc` nos especiais, status, o aparelho, o perfil de movimento;
- cada golpe sai e acerta o rival parado (chão, ar, especiais, combos);
- a mecânica: estado, limites, casos de borda, **simetria nos slots 0 e 1 quadro a quadro** (também contra si mesmo),
  determinismo com a mesma semente, replay com `structuredClone`;
- os dez combos encadeiam, também espelhados contra `tide`, `koi` e `kane`;
- supremo ≥ 260;
- a vista 5.0 dá esqueleto finito numa partida inteira contra a IA; o `Puppet` desenha sem erro;
- a IA não trava nos níveis 4 e 8.

Rode, antes de entregar:
- `node --test tests/<id>.test.mjs`
- `node --test tests/movego.test.mjs tests/movego-view.test.mjs tests/movego-pecas.test.mjs tests/globais.test.mjs`
- `node --test --test-name-pattern="corpo a corpo|supremo|todas as classes|direção apertada|combo fluido|mesma entrada" tests/sim.test.mjs`
  (cobra de **todo** lutador o conjunto de golpes, o alcance, o supremo e as sequências; em 6/12/2026 já falhavam
  por outros lutadores, não pelo seu: `ninja` no alcance e no supremo, `sanctum` nas sequências, `capoeira` na roda da
  madrugada. Procure o seu `id` nas mensagens de falha)
- `node tools/globais.mjs`, `node tools/strings.mjs <id>` (sem golpe órfão), `node tools/teclado.mjs <id>`

## 16. Critérios de pronto (o revisor confere todos)

- [ ] `engine: 5`, 49 golpes, `desc` nos especiais, dez combos fluidos, supremo ≥ 260 com cinemática própria (§7).
- [ ] Mecânica que ninguém mais tem, determinística e simétrica, inclusive contra si mesmo; replay igual (§9, §10).
- [ ] Entidades sem corpo não mudam a IA rival (medido); `pinv` e reflexo do rival respeitados (§9).
- [ ] Equilíbrio 40–60% nos níveis 4 e 8; mecânica em mais da metade das partidas da CPU (§14).
- [ ] **Visual e animação impecáveis**: medidas e capturas da §12, olhadas e comparadas com Iara e Rōnin (§0).
- [ ] Tamanhos da §5; `node tools/globais.mjs` sem repetição fatal; `strings` sem órfão.
- [ ] Os testes da §15 passando. Textos do jogo em português do Brasil com acentos.

## 17. Relatório do construtor (a resposta final)

Curto e honesto: arquivos escritos (com KB), números (dano do supremo, taxas por nível com N e sementes, uso da
mecânica pela CPU, total em KB), o que ficou diferente da ficha e por quê, pedidos (em `out/<pasta>/<id>/pedidos.md`),
pendências. A seção do `docs/COMBOS.md` vai pronta em `out/<pasta>/<id>/COMBOS-secao.md`, não na resposta.

---

# Parte B — o coordenador

## 18. Fluxo

| etapa | quem | o que sai |
|---|---|---|
| 1. Conceito | o usuário escolhe, de opções que o coordenador propõe | uma linha de conceito |
| 2. Ficha | coordenador | `docs/<pasta>/ficha-<id>.md` (§4) |
| 3. Andaime | coordenador | os arquivos de esboço carregados (§19) |
| 4. Construção | construtor (um agente, modelo forte) | o lutador, na ordem da §6 |
| 5. Revisão independente | revisor (outro agente) | `out/<pasta>/<id>/revisao/relatorio.md` |
| 6. Correção e 2ª revisão | construtor, depois revisor | defeitos fechados |
| 7. Integração | coordenador | §20 |
| 8. Commit | coordenador, **só quando o usuário pedir** | um commit por lutador |

## 19. Andaime

- Prefixo de três letras sem colisão: `rg -n '\b<pfx>[A-Z_]|\b<PFX>_' src tests tools` vazio.
- Os 15 arquivos de `src/` da §5, cada um com um cabeçalho de uma linha e `'use strict';`, mais
  `tools/scenarios-<id>.mjs` (`export default {};`). O `tests/<id>.test.mjs` é o construtor quem cria.
- No `index.html`, cada grupo entra **no mesmo bloco** do grupo igual de um lutador recente (procure as linhas do
  `yong` e insira depois delas): `src/fighters/<id>.js`; os cinco `src/moves/<id>*.js` juntos; `src/audio/sfx-<id>.js`;
  os quatro `draw-<id>*` (rig, desenho, motion, extra); os quatro `src/fx/<id>*`. Em `tools/scenarios.mjs`, um
  `import <id>Scn from './scenarios-<id>.mjs';` e um `...<id>Scn,` no objeto.
- `node --check` em cada arquivo de simulação e `node tools/globais.mjs`.
- Durante a obra o lutador **não entra** no `ROSTER_ORDER`, no `HOME_STAGE` nem nas abas (id sem lutador pronto
  quebra a seleção).

## 20. Integração

1. `ROSTER_ORDER` (`src/ui/menus.js`), a aba em `CHAPTER_SPEC` e o `HOME_STAGE` (`src/ui/select.js`).
2. As dicas dos especiais em `MOVE_TIPS` (`src/ui/movetips.js`).
3. A seção do lutador no fim do `docs/COMBOS.md` (próximo número).
4. Os pedidos do `pedidos.md` que forem do motor (`src/movego/`, `src/engine/`, `src/fx/present.js`...), com teste.
5. A captura da seleção real (o cartão na aba, o selo 5.0 em âmbar `#ffb347`) e os testes do elenco
   (`tests/categorias.test.mjs`, `tests/roster-layout.test.mjs`, `tests/movelist.test.mjs`).
6. Commit **só quando o usuário pedir**, um por lutador. Em arquivos que outras sessões também mudaram (`index.html`,
   `src/ui/*`, `tools/scenarios.mjs`, `docs/COMBOS.md`), entra só o pedaço do lutador, nunca o trabalho alheio sem
   commit.

## 21. Pedidos prontos

**Para o construtor** (modelo forte, esforço alto, em segundo plano). Troque os `<...>`:

```text
Você é o construtor do lutador novo `<id>` (<Nome no jogo>, prefixo `<pfx>`) do jogo de luta stick, em
`/Users/gousero/Library/Mobile Documents/com~apple~CloudDocs/Abiente Dev/stick`. Escreva tudo em português do Brasil
com acentos. É um lutador do motor 5.0 (MoveGo).

Leia primeiro, inteira, a Parte A de `docs/movego/GUIA-LUTADOR-5.md`: ela manda no que ler, nas regras da pasta, na
ordem de trabalho, nos critérios de pronto e no relatório, e vale sobre qualquer documento mais velho. A sua ficha é
`docs/<pasta>/ficha-<id>.md` (conceito escolhido pelo usuário); complete a tabela dos 49 golpes antes de construir. O
andaime já está pronto. Saída de capturas, scripts e relatórios: `out/<pasta>/<id>/`.

O usuário exige visual e animações impecáveis: o padrão é o Rōnin e o Mestre das Marionetes, e teste verde não é
pronto. Olhe cada captura (ferramenta Read na imagem), compare com a vitrine da Iara e a do Rōnin, e faça as medidas
de pé, pano e desvio da §12. Não delegue arte a modelo menor.

Não edite fora dos arquivos do seu `id`; proibido git que escreve; outras sessões trabalham na mesma pasta. Pedidos
para o motor ou para a integração vão em `out/<pasta>/<id>/pedidos.md`. A resposta final é o relatório da §17.
```

**Para o revisor:** o mesmo guia, a ficha e a lista de arquivos do lutador, com a ordem de **não confiar no relatório
do construtor**: reproduzir cada defeito com cenário, número, captura ou linha de código; separar confirmado de
suspeita; conferir cada item da §16 e cada medida da §12 com scripts próprios; olhar as capturas; dizer também o que
está bom. Relatório em `out/<pasta>/<id>/revisao/relatorio.md`, sem editar nada fora dessa pasta.
