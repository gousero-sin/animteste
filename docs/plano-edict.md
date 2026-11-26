# Plano: Magistrada dos Éditos (`edict`)

Plano de implementação do lutador nº 38. Quem executa segue este arquivo e o `docs/COMBOS.md` (§1 a §7 e §4c).
Modelos de referência: Iara das Marés (`tide`), Monge da Gravidade (`monk`) e Destiny (`destiny`). Para a arma longa,
olhe também o Monge do Vento (`wind`, `rig.weapon: 'bo'`).

A árvore git tem muito trabalho não commitado de outras frentes. Não reverta nem reformate nada: nos arquivos
compartilhados (`index.html`, `src/ui/menus.js`, `src/ui/select.js`, `tools/scenarios.mjs`, `src/ai/ai-brain.js`,
`docs/COMBOS.md`) só acrescente linhas.

---

## 1. O que já existe (para não repetir)

| lutador | mecânica que é só dele |
|---|---|
| `ice` Mestre do Gelo | congela, parede e armas de gelo |
| `storm` Lança da Tempestade | alcance de lança, investida relâmpago |
| `reaper` Ceifador de Sangue | Sangria acumulada e colhida, Cálice, roubo de vida |
| `lava` Punhos de Lava | agarrões, armadura, chão em brasa |
| `ninja` Ninja da Sombra | teleporte, clones, kunais |
| `monk` Monge da Gravidade | Lastro: pedras em órbita mudam o peso dele e grudam no oponente |
| `wind` Monge do Vento | Térmicas plantadas a cada pisada no ar |
| `exorcist` Monge Exorcista | selo que bloqueia os especiais do oponente, alma arrancada |
| `infernal` Carcereiro | grilhão: corrente que prende, elos e tensão |
| `capoeira` Mestre da Ginga | fintas, esquivas, contas de malícia |
| `ronin` Rōnin | lâmina embainhada ou não, iai |
| `puppeteer` Marionetes | um boneco luta por ele |
| `rune` Lutador Rúnico | marca com runas pelo acerto e detona |
| `telekinetic` Telecinético | mão invisível, devolve projéteis, desarma |
| `chrono` Mestre das Horas | volta no tempo, congela o mundo |
| `hex` Feiticeira do Caos | telecinese, levitação, caos |
| `drum` Mestre do Compasso | golpe no tempo da batida, Transe |
| `scrap` Sucateira | polos magnéticos, sucata no palco |
| `gate` Mestre dos Portais | aros ligados: o golpe sai no outro |
| `hood` Chapeuzinho Verde | mana, marca de luar, gata Amora |
| `crown` Crown | Contenção que transborda numa ave |
| `constantino` Constantino | feitiço pago com vida, Dívida, demônios cobradores |
| `destiny` Destiny | duas formas, ankhs, stacks de sangue |
| `tide` Iara das Marés | 100 unidades de água conservadas entre mão e chão |
| `dream` Senhor do Sono | Sono que atrasa comandos, dano em reserva |
| `ink` Mestre do Traço | traços no palco, fila de escrita, ideogramas |
| `spark` Faísca | inércia real, Embalo |
| `zui` Velho do Jarro | barra de Embriaguez |
| `jian` Cultivadora | cinco espadas em órbita, formações |
| `huli` Raposa de Nove Caudas | caudas como cargas, eco, troca, encanto |
| `smeu` Smeu | fome e tamanho, devora projéteis |
| `shen` ShenHuan | pilares de jade no palco, barra de Jade |
| `curu` Curupira | plantas que crescem, Assobio, oponente Perdido |
| fila: Pujithy | zona de luz da lanterna, leitura do golpe |
| fila: Zé Bunda | investida com embalo, tonto na parede |
| fila: Perseguida | Encanto: inverte comandos, atrai |
| citados: Mestre do Tai Chi, Dona Brasa | contra-ataque; agarradora |

Todas essas mecânicas são um recurso ou um poder **do lutador**. Nenhuma muda as regras da luta para os dois lados.
É aí que a Magistrada entra. O que fica perto e o que a separa:

- Selo do Exorcista: **impede** os especiais **do oponente**. O Édito não impede nada, vale para **os dois** e cobra.
- Runas e Sangria: marcas postas pelo acerto dela. O Auto de Infração nasce de uma **escolha do oponente**.
- Faísca perde Embalo ao repetir golpe: regra só dela, sem relação com lei.
- Mestre do Traço tem carimbo e pincel: a Magistrada não usa pincel nem tinta; os objetos dela são madeira (bloco, talas, placas, vara).

---

## 2. O personagem

- **Id:** `edict` · **Nome:** Magistrada dos Éditos · **short:** `JUÍZA` · **glyph:** `律` · **prefixo:** `edt` · **nº 38**
- **Motor:** 4.0 (`engine: 4`) · **cenário de casa:** `temple` · **plano da IA:** `poke`
- **Conceito:** magistrada de um tribunal de província (yamen) da China imperial, criação própria a partir de peças
  de domínio público: o chapéu de asas longas dos oficiais (长翅帽), o chifre do xiezhi (獬豸, a fera de um chifre só
  que chifra o culpado), o bloco de espanto (惊堂木, o "martelo" do juiz chinês), as talas de comando (令签, tiras de
  bambu que o juiz joga no chão para ordenar a pena), as placas de 肃静 ("silêncio") e 回避 ("afaste-se") e a vara de
  água e fogo (水火棍, metade preta, metade vermelha) dos meirinhos. Ela não tem poder mágico: ela **legisla a luta**.
- **Silhueta:** o chapéu preto com duas asas horizontais muito longas (uns 70 de cada lado) que balançam a cada
  passo e chicoteiam nos giros, e um chifre curto na frente do chapéu. Toga reta até o tornozelo, mangas enormes,
  cinto rígido de placas que fica afastado do corpo como um aro. Postura ereta, de quem não se curva: queixo alto,
  a vara em pé na mão de trás, a mão da frente com uma tala entre os dedos.
- **Peças físicas:**
  - asas do chapéu: 2 `PhysRope` curtas e duras (6 nós, pouca gravidade, muita mola) presas à nuca;
  - toga: `look.cloth` com `cape` curta nas costas (aba), `waist` longa (saia da toga, `flare` 0.35) e duas `strip`
    nas mangas (`bone: ['eF','hF']` e `['eB','hB']`, `layer: 'front'` na da frente);
  - cordão do selo de jade na cintura (`PhysRope`, 7 nós) e o tubo de talas no cinto (as talas chacoalham: `OrbitSwarm`
    não serve; use 5 molas simples no `look.attach`);
  - vara de água e fogo: `rig: { weapon: 'bo', spearLen: 178, staffMass: 0.7 }`, com `sa/sg/sb/sbw/spear`.
    Juntas de acerto: `tip` (ponta vermelha), `butt` (ponta preta), `mid`.
- **Paleta:** preto-carvão `#17161a` e branco-papel `#efe9da` (gola, forro das mangas), ouro velho `#c9a24a` (bordado
  de ondas na barra e o emblema do xiezhi no peito), cinábrio `#c2352b` (talas, selo, metade da vara), jade escuro
  `#2f6b5a` (placas do cinto). `accent: '#c9a24a'`, `glowRGB: '233,205,140'`, `smearRGB: '194,53,43'`.
  Fundo claro continua valendo: toda peça preta leva contorno e um brilho fino de papel.
- **Papel:** controle por regra. Alcance médio-longo com a vara, dano mediano, sem projétil forte, sem teleporte.
  Ganha quando lê o hábito do oponente e o torna ilegal; perde quando é pressionada e precisa quebrar a própria lei.
- **Stats:** `hp: 1020, walkF: 250, walkB: 215, run: 600, dashV: 980, dashF: 15, dashInv: [2, 8], bdashV: 880,
  bdashF: 18, bdashInv: [1, 10], jumpV: 1280, jump2V: 1020, jumpX: 330, airAccel: 2300, airMax: 360, jumpPre: 4,
  gravity: 3350, fallMax: 1580, maxJumps: 2, weight: 1.0, airDashes: 1`.
- **desc (seleção):** "Ela legisla a luta. ↓ + especial proíbe o que o oponente acabou de fazer; ← + especial proíbe
  o que ela mesma acabou de fazer. A lei vale para os dois: quem desobedece paga multa e soma um Auto. ↓ + pesado
  cobra os Autos na Sentença. Se ela quebrar a própria lei, paga mais caro e o édito cai."

---

## 3. Mecânica central: os Éditos

Tudo é estado da simulação, em `src/moves/edict.js`. Nada lê apresentação nem acaso.

### 3.1 Atos
Todo lutador tem um **último ato** (`edtAct[slot] = { cat, at }`), válido por `EDT_ACT_MEM = 150` quadros.
Sete categorias:

| categoria | o que conta | como detectar |
|---|---|---|
| `PULO` | pulo do chão, pulo duplo, pulo na parede | `jumps` subiu, ou `st` entrou em `prejump`; `wall` → `air` com `vy < 0` |
| `DASH` | dash, dash para trás, dash no ar | `st` entrou em `dash`, `backdash` ou `airdash` |
| `GUARDA` | bloquear um golpe ou projétil | `onContact` (ela ataca, `r === 'block'` ou `'guardBreak'`) e `onDefend` (ela bloqueia) |
| `LEVE` | golpe de botão leve | `mvAt` mudou e o id casa com `/^J?L/` |
| `CHUTE` | golpe de chute | `/^J?K/` |
| `PESADO` | golpe pesado | `/^J?H/` |
| `ESPECIAL` | especial no chão ou no ar | `/^J?S/` |

- O supremo (`X`) não é ato e nunca é infração.
- Aparar (`parry`) não é `GUARDA`. É a brecha de quem joga bem.
- Subir por `impulse`/`leapAfter` dentro de um golpe não é `PULO`: os lançadores dela e dos outros continuam legais.
- Detecção por **comparação de estado** no `onTick` dela (guarde em `F.edtSnap[slot]` o `st`, `mvAt`, `jumps` e
  `airDash` do quadro anterior dos dois lutadores). Não leia `M.events`: a ordem dos passos mudaria o resultado
  conforme o lado em que ela está. Para os atos dela mesma, golpes vêm de `onStart`.

### 3.2 Proclamar
- **↓ + especial, Lavrar o Flagrante (`SD`)**: proíbe a categoria do último ato **do oponente**.
- **← + especial, Édito de Ofício (`SB`)**: proíbe a categoria do último ato **dela** (ignorando o próprio `SB`/`SD`
  em curso: grave o ato dela antes de registrar o especial que proclama).
- Sem ato válido na memória: o golpe sai, nada é proclamado, evento `edtNoAct` (tag SEM FLAGRANTE).
- A lei entra em vigor no quadro 18 do golpe (evento `edtProclaim`). Recarga `cd: 120` em cada um.
- Vigoram no máximo `EDT_MAX = 2` éditos. Um terceiro derruba o mais antigo. Proclamar uma categoria que já vigora
  renova o tempo e a autoridade dela.
- Estado: `F.edtLaws = [{ cat, t, auth }]`, com `t = EDT_TIME = 480` quadros e `auth = EDT_AUTH = 150`.

### 3.3 O que derruba um édito
- O tempo: `t` chega a zero (evento `edtExpire`).
- O desacato: cada ponto de dano que **ela** leva tira um ponto de `auth` de todos os éditos dela; em zero, cai
  (`edtRevoke`, motivo `desacato`). Meça por diferença de `F.hp` entre quadros, sem contar a multa dela.
- A própria infração dela (3.4): o édito violado cai na hora (`edtRevoke`, motivo `propria`).
- Round novo: tudo zera (padrão `gvInit`: `F.edtRound !== M.round`).

### 3.4 Infração e multa
Quando qualquer lutador faz um ato de categoria proibida:

- **Oponente infringe:** multa de `EDT_FINE = 30`, mais `EDT_FINE_K = 12` por Auto que ele já tinha (30, 42, 54).
  Perde 10 de barra de supremo, que vão para ela. Ganha um **Auto** (`O.edtAutos`, até 3). Evento `edtFine`.
- **Ela infringe:** multa fixa de `EDT_SELF_FINE = 45`, o oponente ganha 12 de barra e o édito violado cai.
- A multa nunca nocauteia: `hp = Math.max(1, hp - multa)`. Não atordoa nem interrompe o golpe: a lei cobra, não impede.
- Uma multa por **sequência** e por categoria: guarde `edtFinedAt[slot][cat] = F.strAt` para golpes; para `PULO`,
  `DASH` e `GUARDA`, recarga de `EDT_FINE_CD = 45` quadros por lutador e categoria.
- Sem multa em quem está em `hitstun`, `juggle`, caído ou em cinemática (ele não escolheu nada).
- Os Autos ficam até a Sentença, o supremo ou o fim do round.

### 3.5 Sentença
- **↓ + pesado, Sentença (`HD`)**: bate o bloco de espanto. Dano 58, mais `EDT_SENT_K = 34` por Auto do oponente,
  que são consumidos no acerto (`modHit` soma, `onContact` com `r === 'hit'` zera). Com 3 Autos é a **Pena Máxima**:
  `unblock: true`, `wb: true`, `big: 2`. Bloqueada, não consome nada.
- O supremo soma 14 por Auto e também os consome.

### 3.6 HUD e leitura
A lei precisa ser lida pelos dois jogadores sem depender do Kairos:
- **Placas no palco**: uma placa de madeira por édito, pendurada no alto do centro da tela por duas correntes
  (`PhysRope`), com o texto `PROIBIDO PULAR` (ou DASH, DEFENDER, GOLPE LEVE, CHUTE, GOLPE PESADO, ESPECIAL), um ícone
  e a borda que se gasta com o tempo; racha conforme a autoridade cai. Efeito permanente recriado por quadro, no
  mesmo padrão do `tdeSurface` da Iara (procure `tdeSurface` e `frame.tide` em `src/fx/tide.js`).
- **`look.hudDraw`** (lado dela): dois nichos com o ícone e o tempo de cada édito, e o último ato do oponente
  ("FLAGRANTE: PULO") enquanto vale. **`look.hudLabel`**: `2 ÉDITOS`, `SEM FLAGRANTE` ou `PENA MÁXIMA`.
- **Autos**: até três talas de cinábrio cravadas no chão atrás do oponente, seguindo ele, desenhadas em
  `look.drawBack` do `draw-edict.js` lendo `O.edtAutos`.
- Infração: a placa balança, uma tala voa da placa até o infrator e a tag `MULTA 30` aparece sobre ele.

### 3.7 Espelho
Duas Magistradas: cada uma tem os seus éditos (até 2 cada, 4 placas, as dela de cada lado do centro). Todos valem
para as duas. Infringir o próprio édito segue a regra de 3.4 "ela infringe"; o da outra, "oponente infringe".

---

## 4. Arquivos

### Criar
| arquivo | conteúdo |
|---|---|
| `src/fighters/edict.js` | `CHAR_DEFS.edict`: stats, rig, look (cores, pano), poses com prefixo `edt`, anims de locomoção, `intro`, `victory`, `idleFn`; `GENERIC_ANIMS` do oponente nos combos e no supremo (`edtKneel`, `edtCangue`, `edtGored`) |
| `src/fighters/draw-edict-rig.js` | `edtAttach(view)`: asas do chapéu, cordão do selo, talas no tubo; passo de física com `live` |
| `src/fighters/draw-edict.js` | `look.attach`, `drawBack`, `drawBody`, `drawFront`, `hudDraw`, `hudLabel`: chapéu, chifre, toga, cinto, vara, tala na mão, Autos no oponente |
| `src/moves/edict.js` | constantes `EDT_*`, estado, `edtOnTick`, `edtOnStart`, `edtModHit`, `edtOnContact`, `edtOnDefend`, `edtForbids(M, F, cat)`, poses de golpe, os 15 golpes de base, `PROJ.edtSlip` |
| `src/moves/edict-special.js` | `SN SF SD SU SB JS JSD HD HB`, projéteis, `CINE.edtTrial`, anim `cine.edtTrial`, `edtAiHook`, `AI_PLUS.edict` |
| `src/moves/edict-plus.js` | `LF LU LD LB KF KU KB JLD JHD JKD LC` e o que sobrar dos golpes por direção |
| `src/moves/edict-combos.js` | as 18 sequências (9 etapas 2 e 9 combos fluidos) com os roteiros |
| `src/fx/edict.js` | `PROJ_SFX`, `MVFX_SFX`, `ELEMENT_SFX`, `FXD.*`, `FXP.hitTypes`, `FXP.moves`, `FXP.events` (proclamar, multa, revogar, expirar, sem flagrante), desenho de projéteis, as placas |
| `src/fx/edict-combo.js` | peças dos dez combos fluidos |
| `src/fx/edict-cine.js` | `Supreme.extra.edtX*` e a cena do tribunal |
| `src/audio/sfx-edict.js` | sons (seção 8) |
| `tests/edict.test.mjs` | testes (seção 10) |
| `tools/scenarios-edict.mjs` | capturas (seção 11) |

Limite do projeto: arquivos de até 800 linhas. Se `fx/edict.js` passar disso, separe as placas em `fx/edict-boards.js`.

### Editar (só acrescentar)
| arquivo | o que entra |
|---|---|
| `index.html` | cinco blocos, sempre depois das linhas do `curu`: `fighters/edict.js` (após a linha 85), os quatro `moves/edict*.js` (após a 216), `audio/sfx-edict.js` (após a 264), `fighters/draw-edict-rig.js` e `draw-edict.js` (após a 331), os três `fx/edict*.js` (após a 416). Confira os números antes: o arquivo está em edição |
| `src/ui/menus.js` | `'edict'` no fim de `ROSTER_ORDER` |
| `src/ui/select.js` | `edict: 'temple'` em `HOME_STAGE` |
| `tools/scenarios.mjs` | `import edictScn from './scenarios-edict.mjs'` e `...edictScn` |
| `src/ai/ai-brain.js` | perto da linha 100 (onde `canStart` filtra a tabela de golpes): se `typeof edtForbids === 'function'` e a categoria do golpe está proibida, descartar a opção com probabilidade pelo nível (níveis 1 a 3: 0%; 4 a 6: 60%; 7 a 9: 90%), usando `aiRand`. Sem isso a CPU paga multa o tempo todo e o equilíbrio estoura |
| `docs/COMBOS.md` | seção nova no fim, no formato da §22 (Iara) |
| `docs/PERSONAGENS-FUTUROS.md` | já tem a linha em "Em produção"; tirar quando o lutador ficar pronto |
| `src/ui/movetips.js` | só se os lutadores recentes (`tide`, `curu`) tiverem entrada lá; hoje só os antigos têm |

Nenhuma mudança em `src/engine/`: os ganchos `onTick`, `onStart`, `canStart`, `modHit`, `onContact` e `onDefend`
(`combat.js`, `applyContact`) já bastam.

---

## 5. Os 49 golpes

Quadros `s/a/r`. Danos dentro da tabela de referência do `COMBOS.md`. Todos com `name` em português; `desc` nos
especiais, no `HD` e no `X`.

### Base (`src/moves/edict.js`)
| id | comando | nome | s/a/r | dano | notas |
|---|---|---|---|---|---|
| `L1` | leve | Toque de Tala | 5/3/10 | 34 | a tala da mão da frente, `['sh','eF','hF']` |
| `L2` | leve › leve | Ponta Preta | 6/3/12 | 30 | a ponta de trás da vara vem por baixo (`butt`) |
| `H` | pesado | Vara de Fogo | 13/4/20 | 84 | arco de cima, ponta vermelha, `big: 1` |
| `HF` | → pesado | Estocada de Ofício | 15/4/22 | 90 | avança 180; linha `['sh','eF','hF','tip']`; `wb` |
| `HU` | ↑ pesado | Chifre Erguido | 9/5/22 | 76 | lançador, `kb: [60, -900]`, `jc` |
| `K` | chute | Passo de Audiência | 8/3/14 | 52 | sola no peito, `kb: [420, 0]` |
| `KD` | ↓ chute | Rasteira da Barra | 9/3/16 | 48 | `h: 'low'`, a barra da toga varre junto |
| `SN` | especial | Tala de Comando | 16/2/22 | 36 | `PROJ.edtSlip`: reta, 900 u/s, crava no chão ou na parede e fica 90 quadros de enfeite |
| `SF` | → especial | Água e Fogo | 14/10/20 | 30 + 48 | avança girando a vara: ponta preta e depois a vermelha (`multi`) |
| `SD` | ↓ especial | Lavrar o Flagrante | 18/2/20 | 0 | proclama pelo ato do oponente; `cd: 120` |
| `SU` | ↑ especial | Erguer o Bloco | 7/6/26 | 78 | anti-aéreo, `inv: [1, 8]`, o bloco sobe na mão da frente |
| `JL` | no ar: leve | Tala no Ar | 5/4/8 | 30 | |
| `JK` | no ar: chute | Sola de Toga | 7/5/10 | 46 | |
| `JH` | no ar: pesado | Vara que Desce | 10/5/14 | 70 | `akb` para baixo, `gb` |
| `X` | supremo | Tribunal do Chifre Único | cinemática | 262 + 14 por Auto | `CINE.edtTrial` |

### Por direção, aéreos e combo neutro (`edict-plus.js`; `HD`, `HB`, `SB`, `JS`, `JSD` em `edict-special.js`)
| id | comando | nome | s/a/r | dano | notas |
|---|---|---|---|---|---|
| `LF` | → leve | Passo de Cortejo | 7/3/13 | 38 | desliza 140 com a vara na horizontal |
| `LU` | ↑ leve | Asa do Chapéu | 6/4/14 | 36 | cabeçada curta para cima: o chifre acerta, as asas chicoteiam; lança `[40, -820]` |
| `LD` | ↓ leve | Ponta no Tornozelo | 6/3/12 | 32 | `low` |
| `LB` | ← leve | Meia-Volta de Manga | 7/3/14 | 34 | gira, a manga puxa (`pull: 260`) |
| `HD` | ↓ pesado | Sentença | 14/4/26 | 58 + 34 por Auto | seção 3.5 |
| `HB` | ← pesado | Intimação | 12/4/22 | 62 | a vara engancha a nuca e traz (`pullTo: 96`) |
| `KF` | → chute | Chute de Portão | 9/3/15 | 56 | avança, `kb: [520, 0]` |
| `KU` | ↑ chute | Joelho de Degrau | 8/4/16 | 54 | lança alto `[30, -860]` |
| `KB` | ← chute | Calcanhar de Costas | 9/3/16 | 50 | giro, `pull: 240` |
| `SB` | ← especial | Édito de Ofício | 18/2/20 | 0 | proclama pelo ato dela; `cd: 120` |
| `JLD` | no ar: ↓ leve | Tala Cravada | 6/5/10 | 34 | para baixo, `hitBounce` |
| `JHD` | no ar: ↓ pesado | Bloco que Cai | 11/até pousar | 74 | mergulho reto, `landEnds`, onda curta no pouso |
| `JKD` | no ar: ↓ chute | Pisão de Degrau | 8/6/12 | 50 | diagonal, `hitBounce` |
| `JS` | no ar: especial | Tala do Alto | 12/2/18 | 34 | `edtSlip` a 40° para baixo |
| `JSD` | no ar: ↓ especial | Queda da Placa | 14/6/20 | 66 | uma placa de madeira cai na vertical sob ela (`PROJ.edtPlank`), `gb` |
| `LC` | leve ×3 | Três Batidas de Silêncio | 3/— | 118 total | ver seção 6 |

### Sequências (`edict-combos.js`)
| id | comando | nome | s/a/r | dano | notas |
|---|---|---|---|---|---|
| `LF2` | → leve ×2 | Segunda Fila | 6/3/13 | 30 | `chaseTo(F, O, 92, 620)` |
| `LD2` | ↓ leve ×2 | Barra no Joelho | 6/3/13 | 28 | `low` |
| `LU2` | ↑ leve ×2 | Subida do Estrado | 7/4/14 | 30 | `leapAfter`, `landEnds` |
| `LB2` | ← leve ×2 | Manga que Recolhe | 7/3/14 | 30 | `pullTo: 84` |
| `K2` | chute ×2 | Segunda Sola | 7/3/14 | 40 | |
| `KF2` | → chute ×2 | Empurrão de Batente | 8/3/15 | 42 | `chaseTo` |
| `KD2` | ↓ chute ×2 | Varredura de Volta | 6/4/15 | 38 | pega antes de cair do `KD` |
| `KU2` | ↑ chute ×2 | Degrau de Cima | 8/4/15 | 40 | `leapAfter`, `landEnds` |
| `KB2` | ← chute ×2 | Gancho de Tornozelo | 8/3/15 | 38 | `pullTo: 88` |
| `LCF` `LCD` `LCU` `LCB` `KC` `KCF` `KCD` `KCU` `KCB` | combos fluidos | seção 6 | 2–4/— | 110–150 total | `multi: true`, `cancel: ['X']`, `cw` no fim |

Contagem: 15 de base + 10 por direção + 5 aéreos + `LC` + 18 sequências = 49.

---

## 6. Os dez combos fluidos

Cada um usa um objeto do tribunal que não aparece em nenhum outro. Todos com `multi: true`, todos os golpes
conectando, `cancel: ['X']`, `cw` no fim, último golpe com `big: 2` e `stop` 9 ou 10. Peças em `fx/edict-combo.js`.

| id | nome | coreografia | fecho |
|---|---|---|---|
| `LC` | Três Batidas de Silêncio | Três golpes do bloco de espanto na mão da frente: testa, peito, e o terceiro de cima para baixo. A cada batida a placa 肃静 desce um palmo atrás dela; na última, a placa cai inteira ao fundo | 30 + 34 + 54; `kd` |
| `LCF` | Cortejo | Ela anda para a frente sem parar, a vara na horizontal empurrando; duas placas 回避 em hastes marcham ao lado dela. Quatro toques curtos e a estocada | 5 golpes, 124; `wb: true` |
| `LCD` | Ajoelhar o Réu | Ponta preta atrás de um joelho, ponta vermelha atrás do outro, o oponente ajoelha (`edtKneel`), e o bloco bate no chão diante dele | 3 golpes `low`, 116; `gb: true` |
| `LCU` | Escada de Talas | Cinco talas cravam no ar em diagonal e viram degraus. Ela sobe por elas golpeando com a vara a cada degrau e crava de cima | 4 golpes, 128; `akb` para baixo, `gb` |
| `LCB` | Volta do Biombo | Um biombo de papel abre entre os dois. Ela some atrás dele (`vis: 0`), sai do outro lado (`crossUp`) e atravessa o biombo com a vara, levando o oponente | 3 golpes, 120; termina do outro lado |
| `KC` | Dança das Asas | Rajada de cinco chutes girando no lugar. As asas do chapéu marcam cada volta e a manga cobre o rosto entre um chute e outro | 5 golpes, 132 |
| `KCF` | Corredor de Varas | Chute que empurra para dentro de um corredor: seis varas de meirinhos sem corpo batem de cima, alternando os lados, enquanto ela avança chutando | 5 golpes, 140; `wb: true` |
| `KCD` | Canga | A rasteira derruba, uma canga de madeira (枷) fecha no pescoço e nos pulsos do oponente (`edtCangue`) e ela pisa na tábua | 3 golpes, 134; `gb: true` |
| `KCU` | Chifrada | Joelho que lança. A sombra do xiezhi passa por baixo e chifra para cima; ela sobe junto e desce com o calcanhar | 4 golpes, 144; `gb` |
| `KCB` | Portão do Yamen | Giro que puxa, ela passa por baixo do braço (`crossUp`) e as duas folhas de um portão vermelho de tachas fecham no oponente, jogando-o longe | 3 golpes, 138; termina do outro lado |

Regra da mecânica dentro dos combos: um combo fluido conta como ato da sua categoria (`LEVE` ou `CHUTE`) uma vez só.

---

## 7. Supremo: Tribunal do Chifre Único (`CINE.edtTrial`)

330 quadros. Eventos `cinefx` com prefixo `edtX`, tratados em `Supreme.extra` (`fx/edict-cine.js`).

1. `edtXGong` (0): gongo. O palco escurece nas bordas (desenho próprio, sem depender do Kairos). Ela ergue o bloco.
2. `edtXBoards` (24): as placas 肃静 e 回避 descem dos dois lados com as hastes.
3. `edtXRunners` (50): duas filas de varas de água e fogo batem o chão em cadência; o coro grave dos meirinhos (som).
4. `edtXKneel` (86): o oponente é posto de joelhos no centro (`edtKneel`). Primeiro acerto (26).
5. `edtXSlips` (118): ela vira o tubo e joga as talas; cada uma crava ao redor dele. Três acertos (24, 26, 28).
6. `edtXRead` (176): silêncio. Os Autos dele sobem do chão e ficam no ar; o número de Autos aparece.
7. `edtXBeast` (206): atrás dela, o xiezhi (silhueta de tinta e ouro, um chifre só, juba em `PhysRope`) abre os olhos.
8. `edtXGore` (246): o bloco bate na mesa e a fera atravessa a tela e chifra. Quadro de impacto preto e ouro.
9. `final` (262): `{ dmg: 158, stun: 44, kb: [900, -520], wb: true, stop: 20, big: 2, fx: 'edtVerdict', sfx: 'edtVerdict' }`.
10. `edtXSettle` (300): as placas sobem, as talas caem, ela ajeita uma asa do chapéu.

Dano: 26 + 24 + 26 + 28 + 158 = 262, mais 14 por Auto (até 42), somado no `final` por script. Os Autos zeram.
Depois da cinemática, os éditos dela em vigor voltam ao tempo e à autoridade cheios.
Kairos: `grade` dourado e escuro, `shot`, `wave` na chifrada, `impactFrame(3, { ink: [14, 12, 16], paper: [233, 205, 140] })`,
`debris` (`plank` e uma forma própria `edtSlipBit` por `Kairos.defineKind`).

---

## 8. Efeitos e sons

**Impactos (`FXP.hitTypes`):** `edtWood` (vara: lascas e pó), `edtSlipHit` (tala: estalo fino e tira de cinábrio),
`edtBlock` (bloco: anel seco e letras de poeira), `edtVerdict` (final do supremo e Pena Máxima).

**Eventos (`FXP.events`):** `edtProclaim` (a placa cai do alto e para no tranco das correntes), `edtFine` (tala da placa
até o infrator, tag `MULTA n`), `edtRevoke` (a placa racha no meio e despenca), `edtExpire` (a placa sobe), `edtNoAct`
(tag SEM FLAGRANTE), `edtAuto` (tala crava atrás do oponente), `edtSentence` (os Autos saem do chão e entram no bloco).

**Golpes (`FXP.moves`):** rastro da vara nas duas cores, tala saindo do tubo, mangas, poeira dos passos.

**Sons (`src/audio/sfx-edict.js`), madeira seca e metal de tribunal, nada de magia:**
`edtTap`, `edtStaffL`, `edtStaffH`, `edtSleeve`, `edtSlipThrow`, `edtSlipStick`, `edtBlockHit` (o estalo do bloco),
`edtGong`, `edtProclaim` (gongo curto e o tranco da corrente), `edtFine` (duas batidas de madeira e moeda), `edtRevoke`
(madeira partindo), `edtExpire`, `edtNoAct`, `edtAuto`, `edtSentence`, `edtMax`, `edtHorn` (grave de trompa),
`edtChant` (o coro "wēi wǔ" dos meirinhos: duas notas graves sustentadas), `edtGate`, `edtCangue`, `edtScreen`,
`edtVerdict`, `edtXBeast`, `edtXGore`.

---

## 9. IA (`AI_PLUS.edict` e `edtAiHook`, em `edict-special.js`)

```js
AI_PLUS.edict = {
  plan: 'poke', range: 190, keep: 230,
  poke: ['L1', 'LF', 'LD', 'K', 'KD', 'KF'], far: ['SN', 'SF'], mid: ['HF', 'SN', 'SF', 'HB'], approach: ['HF', 'LF', 'KF'],
  antiAir: ['SU', 'HU', 'LU', 'KU'],
  combos: [/* as dez sequências, mais ['L1','L2','H'], ['K','HF'], ['L1','L2','HD'] */],
  punish: [['L1', 'L2', 'LC'], ['K', 'K2', 'KC'], ['HF'], ['L1', 'L2', 'HD']],
  aiHook: edtAiHook,
};
```
`edtAiHook(AI, M, F, O, dist)`, só com `aiFree(F)`:
- Lavra (`SD`) quando o último ato do oponente vale, a distância passa de 240 e a categoria é uma que ele usa muito
  (conte os atos dele por categoria em `F.edtSeen`, estado da simulação).
- Usa o Édito de Ofício (`SB`) depois de um ato que ela não precisa (pulou e está longe: proíbe pulo).
- Com Autos no oponente e perto: `HD`; com 3 Autos, `HD` logo depois de um golpe bloqueado (é imbloqueável).
- Respeita os próprios éditos: descarta golpes de categoria proibida, salvo para fechar o round.
- Supremo com barra cheia e pelo menos 1 Auto, ou para fechar.

---

## 10. Testes (`tests/edict.test.mjs`)

Mesmo esqueleto do `tests/monk.test.mjs` (`loadSim`, `match`, `steps`, `hits`). Rodar:

```bash
node --test tests/edict.test.mjs
```

1. Identidade: motor 4, `weapon: 'bo'`, 49 golpes, todos com `name`, `desc` nos especiais, `HD` e `X`, pano físico.
2. Último ato: pular, dar dash, bloquear e cada botão gravam a categoria certa; some depois de 150 quadros.
3. Lavrar proíbe o último ato do oponente; sem ato, `edtNoAct` e nenhuma lei.
4. Édito de Ofício proíbe o último ato dela, e o próprio `SB` não conta como ato.
5. Multa do oponente: 30, depois 42, depois 54; um Auto por multa, teto de 3; 10 de barra mudam de lado.
6. A multa não nocauteia (oponente com 5 de vida fica com 1) e não interrompe o golpe.
7. Uma multa por sequência: `L1 › L2 › LC` sob `PROIBIDO GOLPE LEVE` paga uma vez.
8. Aparar não é defender; supremo não é infração; lançador por impulso não é pulo.
9. Ela infringe: paga 45, o édito cai, o oponente ganha 12 de barra.
10. O édito dura 480 quadros; 150 de dano nela o derruba antes.
11. Máximo de dois: o terceiro derruba o mais antigo; repetir a categoria renova.
12. Sentença: 58 sem Autos; 58 + 34 por Auto; com 3 não se bloqueia e quica na parede; bloqueada com 1 ou 2 não consome.
13. Cada especial (`SN`, `SF`, `SU`, `JS`, `JSD`) e `HB` (puxa para 96).
14. Os dez combos fluidos conectam 3 ou mais acertos contra `storm` e `monk`, a 90 e 110; `LCB` e `KCB` terminam do outro lado.
15. Supremo: cinemática completa, 262 ou mais, 14 por Auto, Autos zerados, éditos renovados.
16. Round novo zera éditos, Autos e atos.
17. Espelho: duas Magistradas, leis separadas, as duas pagam nas duas.
18. Determinismo: mesma semente, mesma luta, com ela nos dois lados (slot 0 e slot 1 dão o mesmo resultado espelhado
    numa cena roteirizada: é o teste que pega leitura de `M.events`).
19. A IA proclama, cobra a Sentença, e em 4 partidas não paga mais multas próprias do que o oponente.
20. Todo som, efeito de golpe, impacto, evento e cinemática citado existe (copie o teste do monge).
21. A simulação não lê apresentação nem acaso; todos os sons tocam sem erro.

---

## 11. Verificação (nesta ordem)

```bash
node --test tests/edict.test.mjs
node --test tests/sim.test.mjs
node --test tests/                 # o elenco inteiro: roster-layout, movelist, ai-levels
node tools/strings.mjs edict
node tools/strings.mjs edict --alvo storm
node tools/strings.mjs edict --dist 90
node tools/teclado.mjs edict
node tools/shot.mjs cordas:edict out/cordas-edict.png --cols 5 --scale 0.3
node tools/shot.mjs vitrine:edict out/vitrine-edict.png
node tools/shot.mjs kairos:edict:storm:temple out/kairos-edict.png --cols 4
node tools/equilibrio.mjs 2
```

Cenários em `tools/scenarios-edict.mjs` (copie a estrutura do `scenarios-monk.mjs`): `edict` (visual e golpes de
base), `edict2` (especiais), `edictLei` (proclamar, as sete placas, multa, Autos, revogar, Pena Máxima), `edictX`
(supremo passo a passo), `edictPerto`, `edictCena`, `edictLutas` (contra `tide`, `ronin`, `hood`, `storm`),
`edictFilme:<golpe>:<passo>` e `edictFluido:<combo>:<passo>`.

O que olhar nas capturas: as asas do chapéu não atravessam o corpo nem esticam; a toga preta se lê contra o fundo;
a placa cabe na tela em 16:9 e em retrato; o texto da lei é legível a 30% de escala; nenhuma captura com erro de página.

Critérios: todos os testes passam; `strings` todo `ok`; teclado 10 de 10 nos três ritmos; vitórias da Magistrada
entre 35% e 65% no `equilibrio`.

---

## 12. Ordem de trabalho

1. `fighters/edict.js` com poses e locomoção; registro em `index.html`, `menus.js`, `select.js`. A simulação carrega.
2. Teste de identidade primeiro, depois `moves/edict.js` com os golpes de base.
3. Mecânica: testes 2 a 11 escritos antes, depois `edtOnTick` e os ganchos.
4. Especiais, `HD`, projéteis; testes 12 e 13.
5. `edict-plus.js` e `edict-combos.js`; `tools/strings.mjs` até tudo `ok`.
6. `CINE.edtTrial`; teste 15.
7. Desenho (`draw-edict-rig.js`, `draw-edict.js`), efeitos, sons; teste 20 e 21.
8. IA, ajuste em `ai-brain.js`, `equilibrio`.
9. Capturas, seção no `COMBOS.md`, tirar a linha de "Em produção".

---

## 13. Riscos

| risco | como tratar |
|---|---|
| Resultado muda conforme o lado (slot) | detectar atos por comparação de estado, nunca por `M.events`; teste 18 |
| `stepFighterTimed` chama o `onTick` zero ou duas vezes por quadro (lento ou acelerado) | a comparação de estado aguenta; conte o tempo dos éditos por `M.frame`, guardando o quadro de início |
| CPU dos outros lutadores ignora a lei e a Magistrada ganha demais | o filtro em `ai-brain.js`; se não bastar, baixar `EDT_FINE` para 24 |
| `PROIBIDO DEFENDER` forte demais na pressão dela | a recarga de 45 quadros por multa limita a 1 multa por bloqueio de sequência; se ainda passar, `GUARDA` multa só 20 |
| Ela proíbe `ESPECIAL` e trava o próprio kit | é intencional (ela paga 45 para legislar de novo); a IA precisa saber disso |
| Travar o jogo com `LEVE` + `CHUTE` proibidos | sobra pesado, especial, pulo e supremo; a multa cobra, não impede. Conferir no `teclado` que nada fica sem saída |
| `rig.weapon: 'bo'` desenha o bastão de bambu do Monge do Vento | conferir em `src/fighters/draw.js` como o `bo` é desenhado; se for genérico, desligar pelo `look` e desenhar a vara em `draw-edict.js` |
| Texto das placas ilegível ou fora da tela em retrato | placa com largura máxima em fração da tela; ícone grande e texto curto; capturar em `390×844` |
| Poses novas colidem com outras | prefixo `edt` em tudo |
| Asas do chapéu instáveis no hitstop ou no teleporte | passar `live` para a física e reiniciar as cordas quando o corpo pular mais de 140 |
| Árvore com trabalho alheio | só acrescentar linhas nos arquivos compartilhados; conferir `git diff` de cada um antes de salvar |
