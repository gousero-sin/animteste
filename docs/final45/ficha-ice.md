# ice — Monge do Gelo

Refeito do zero no motor 4.5 (versão final)

- **short** `GELO` · **glyph** `冰` (também o selo bordado nas costas da túnica) · **prefixo** `mgl` (conferido com
  `rg -n "mgl|MGL" src tools tests`: livre) · **arma do rig** `spear` com `spearLen: 124` (o cabo da pá: `butt` no T
  do punho, `tip` na lâmina) · **aba** MONGES · casa `temple` · `engine: 4.5`
- **Fica do antigo:** o `id`, a posição no elenco e o elemento gelo. **Todo o resto é novo.**
- **`name`** `'Monge do Gelo'` · **`desc`** pronto: `'Junta neve na pá e congela o rival num bloco que desliza:
  tacada, raspar à frente para ele não parar, parede que devolve e, na terceira racha, estilhaço.'`
- **Conceito.** O velho que limpa a neve do pátio do Templo Nevado com uma pá de madeira. Todos acham que ele só
  trabalha, e ele é o mais forte da Ordem. Enche a pá de neve, soca a neve numa pedra e congela o rival num bloco;
  depois **joga com o bloco** como numa pista de gelo: tacada, raspar o caminho à frente, parede que devolve, e a
  terceira racha estilhaça. (Referência para o executor: o curling. A palavra não aparece nos textos do jogo.)
- **Silhueta** (a 30% lê-se **cilindro escuro no alto + corcunda + lâmina larga**). Velho, **o mais baixo da Ordem** e
  magro de nós (`rig.scale 0.9`, `lw 14`, `tw 17`, `hr 20`; o gorro devolve a altura visual), **corcunda de verdade**: tronco inclinado `ln` 18 a 25 em toda a
  guarda. **Gorro alto de pele de iaque** (cilindro de 34 u acima da cabeça, topo achatado, borda de pele crua clara
  com geada) com **orelheiras** caídas e cordões com borla. **Rosto limpo, sem barba**: rugas fundas, bochechas
  vermelhas de frio, sobrancelhas curtas brancas de geada, olhos estreitos. Túnica da Ordem (cruzada no peito, mangas
  largas presas no antebraço por faixas), **manto curto de lã de iaque** até o quadril com borda de pele, **aberto em V na
  frente** (cobre ombros e costas; o cruzado da túnica, marca da Ordem, e a faixa de cintura branco-gelo ficam à mostra), pés enfaixados em sandálias de palha. A **pá de neve**: cabo de bambu de 124 u com **punho em
  T**, lâmina de madeira curva com borda de ferro, desenhada em 3/4 (trapézio de 58 u na borda, 44 u junto ao cabo,
  40 u de fundo). Diferente do Mestre do Traço (sem pincel, sem cerdas, sem barba, sem mangas enormes), do Velho do
  Jarro (sem cabaça nem barba rala, não cambaleia: a corcunda é firme), do Gravidade (coque com aro de ferro, barril,
  sempre a prumo), do Vento (raspado, sem venda, `風` pintado na testa, mastro), da Névoa (cabelo prata, véu, sombrinha) e do Rōnin (kasa cônico chato).
- **Peças físicas** (`draw-ice-rig.js`, `look.attach`):
  - **Neve na pá**: de 0 a 3 montes brancos dentro da lâmina, cada um com uma `VecSpring` (balança, escorrega pela
    lâmina no giro e volta); a lâmina cheia pesa (a ponta cai 4 u por monte). Ao perder neve, o monte cai em pó.
  - **Orelheiras** em `look.cloth` `strip` (rows 4, len 26, pesadas) e **cordões**: 2 `PhysRope` de 6 nós com borla
    de lã, que chicoteiam nos giros.
  - **Pingentes do gorro**: 4 `PhysRope` de 3 nós, rígidas, brilho de vidro na ponta; balançam ao apanhar e no pouso;
    tilintam (`mglTinkle`, no máximo um a cada 20 quadros).
  - **Mala**: 27 contas foscas de geada e um guru de gelo transparente; duas `PhysRope` de 7 nós, pontas ligadas no
    guru, o `post` do rig as mantém a no máximo 14 u uma da outra.
  - **Tecido**: saia `waist` (cols 4, rows 6, pesada); manto `cape` curto (cols 4, rows 5, pesado, quase sem vento, aberto em V na frente: não cobre o cruzado nem a faixa);
    faixa em `strip` (rows 8, len 70, leves); `ready = false` com `NaN`. **Hálito** com semente. **A pá nunca sai da mão.**
- **Paleta.** Túnica de lã crua marrom-iaque `#3a3128`, sombra `#221c16`, realce `#54483b`; manto `#4a3d30` com borda de
  pele `#cfc3ad`; gorro `#2a231d`; faixa branco-gelo `#eaf6ff` com borda cobalto `#2f6fd0`; cabo `#6a6238`, lâmina
  `#4b3a28` com ferro `#9aa4ad`; neve `#f2f8fc`, gelo `#9fe6ff`. `accent: '#a8e8ff'`, `glowRGB: '140,215,255'`,
  `smearRGB: '90,170,240'`. Contorno de tinta `#120e0b` em tudo e fio de luz azul-gelo no gorro, no manto e no cabo.
- **Papel.** Chão de média distância e castigo pesado no Bloco; perde para quem pula muito. `hp 880` (ver IA), `walkF 250`,
  `walkB 215`, `run 600`, `jumpV 1180`, `jump2V 980`, `jumpX 300`, `maxJumps 2`, `airDashes 0`, `gravity 3500`,
  `fallMax 1700`, `weight 1.05`.

## Mecânica: Pedra e Pá (estado em `src/moves/ice.js`, tudo com prefixo `mgl`)

- **Neve na pá** (`F.mglNeve`, 0 a 90; cada 30 é um **punhado**, de 0 a 3). Golpe dele marcado `mglRaspa: true`
  (rente ao chão: `SN`, `LD`, `LD2`, `KD`, `KD2`, `HD`) que **acerta** dá +12, **bloqueado** +8. `SD` (Encher a Pá):
  +15 por pazada que acerta ou é bloqueada, +5 se pega só o ar. `JS` que acerta: +8. Perde 15 ao levar golpe `big` ou
  ir ao chão. Nada enche sozinho; nunca passa de 90 nem fica negativa.
- **Congelar** custa um punhado e só sai pela **Pedra do Pátio** (`SF`) e pelo **Vira-Pedra** (`HB`). **Não usa o campo
  genérico `freeze`**: o golpe acerta normal e é o monge quem põe o rival em `frozen` (assim não aparece o `encase`
  nem o som `freeze` genéricos, que eram o bloco do kit antigo). Começar o Bloco = `O.frozenT = dur + 4`,
  `go(O, 'frozen', 'mglPreso')`, `O.vx = 0`, `O.stunT = 0`, `O.wb = O.gb = false`, `O.mglBloco = 1`,
  `O.mglRachas = 0`, `O.mglDano = 0`, `O.mglVel = 0`, evento `mglFreeze`.
  - **Punhado da Pedra**: gasto no lançamento (`P.mglCarga = 1`). Bloqueada: a pedra quebra e o punhado se perde. Se
    chega em quem está em degelo, ou acerta o próprio Bloco, vira golpe comum e devolve +30. Acertou: `onContact`
    (`r === 'hit'`, rival vivo, sem cinemática) começa o Bloco de **110** quadros (eram 80; ver IA).
  - **Vira-Pedra**: acerta sem `freeze`, com a reação `mglFlipped` e troca de lado (abaixo). Com punhado e sem degelo,
    o `onContact` marca `O.mglPouso = 1`; no `onTick`, no primeiro quadro com `O.y >= 0` em `juggle` ou `down` (sem
    `ko`), começa o Bloco de **100** e só então gasta o punhado. Se ele der *tech* no pouso, nada é gasto.
- **Bloco** (no rival). Relógio único: `O.frozenT` (lido, não contado à parte). Enquanto dura, o rival não age.
  - **Tacada.** Golpe dele que acerta o Bloco. O `modHit` põe `dmg × 0,77` (anula o ×1,3 genérico de `frozen`) e corta
    o dano ao que falta para o **teto de 150 por Bloco** (`O.mglDano`, mínimo 1; o estilhaço fica fora do teto). O
    `onContact` (`r === 'hit'`, sem KO) devolve o rival ao `frozen` com o `frozenT` que ele tinha antes (o `modHit`
    guarda em `O.mglFrz`, porque o `doHit` zera), `O.stunT = 0`, `O.wb = O.gb = false`, `go(O, 'frozen', 'mglPreso')`,
    soma **uma racha** e dá `O.mglVel = |kb[0]| × 1,4` (de 320 a 1100) para longe dele. Lançador (`kb[1] < 0`): o
    Bloco salta (`O.vy = kb[1] × 0,6`) e cai deslizando. Cada **golpe** racha uma vez; os outros acertos do mesmo
    golpe só empurram, com 60% do dano.
  - **Deslizar** (`onTick` do monge). Perde 700 u/s². **Raspar à frente**: monge atrás do Bloco, a até 220 u, andando
    ou correndo na direção dele: perda zero, e o andar vira `mglScrape` (lâmina rente, empurrando a neve). A tacada
    forte voa (1100) e ele só alcança quando ela baixa a 600; a fraca ele acompanha desde o início.
  - **Parede.** Bloco que chega a `ARENA.half − ARENA.wallPad` a 300 u/s ou mais: **batida** de `10 + v/50` (até
    32), uma racha, volta com 55% da velocidade. Abaixo disso encosta e para. A batida passa pelo helper
    `mglBater(M, F, O, dmg)` (ver Fatos do motor), nunca subtrai `hp` direto.
  - **Estilhaço.** A terceira racha estilhaça. Por golpe: o `modHit` soma **+28** a `h.dmg` quando `O.mglRachas === 2`
    (passa pelo `doHit`); pela parede: o `mglBater` soma +34. Depois: `O.juggle = 0`, `O.wb = false`, `O.gb` só se o
    golpe final o tiver de propósito, `O.vy = −820`, `O.vx = ±300` (para longe dele), `O.stunT = 34`,
    `go(O, 'juggle', 'launch')`, evento `mglShatter`. Fim do Bloco.
  - **Degelo.** O monge encerra o Bloco antes do motor: com `O.frozenT <= 4`, `O.frozenT = 0`, `O.stunT = 12`,
    `go(O, 'thaw', 'mglDegelo')`, evento `mglThaw` (neve que esfarela e água pingando, sem estilhaço). Depois de
    qualquer fim, `O.mglDegeloT = 300`: não pode ser congelado, desenhado pingando; Pedra e Vira-Pedra saem como
    golpes comuns e não gastam neve. Se o rival sair do `frozen` por outro caminho, o `onTick` limpa os campos `mgl*`.
- **Simetria e tempo.** O deslize mexe em `O.x` no `onTick` do monge (com `O.vx = 0` e a mesma conta de parede),
  nunca em `O.vx`: a posição sai igual com o monge no slot 0 ou 1. Não roda com `M.freeze` (super flash) nem em
  cinemática; roda uma vez por `M.frame` (`F.mglQuadro`), mesmo com `slowT`. Bloco a menos de `56 · s` do corpo do
  monge: `O.mglVel = 0` (o empurrão de corpos dividiria a sobreposição). Bloco a mais de 900 u do monge:
  `O.mglVel = 0` (o `maxSep` puxaria o monge). Sem `Math.random()`.
- **HUD.** `hudDraw`: lâmina com três montes e, com Bloco, cubinho com 0 a 3 rachas. `hudLabel`: `NEVE n`, `BLOCO`,
  `ESTILHAÇO`, `DEGELO`. **Espelho:** cada um congela o outro pelas mesmas regras; os campos `mgl*` ficam no preso.

| comando | golpe | quadros (s/a/r) | o que faz |
|---|---|---|---|
| especial | **Raspada Longa** | 13/4/20 | A lâmina corre rente ao chão, alcance 240, baixo, 40. `mglRaspa` |
| → + especial | **Pedra do Pátio** | 18/3/26 | Soca um punhado numa pedra e a faz deslizar no chão (`PROJ.mglPedra`, baixo, 560 u/s freando 300 u/s², 36). Acertou: **Bloco** (110). Sem neve sai o **Pó da Pá** (`PROJ.mglPo`, curto, 20, empurra) |
| ↓ + especial | **Encher a Pá** | 10/–/46 | Duas pazadas no chão em volta de si (quadros 14 e 30); dois toques baixos de 14 em quem estiver colado |
| ↑ + especial | **Pá ao Céu** | 5/8/26 | Anti-aéreo: joga a pá cheia para cima por cima da cabeça, um chafariz de neve. Invulnerável 1 a 6. 28 + 40, lança |
| ← + especial | **Recolher a Pedra** | 14/2/20 | Com Bloco a até 420 u: o Bloco desliza de volta à frente dele (600 u/s, sem racha). Sem Bloco: passo atrás e a borda da pá engancha o calcanhar (`pullTo: 90`), 34 |
| ↓ + pesado | **Tacada de Pá** | 15/5/24 | Estocada baixa com a lâmina, duas mãos no cabo. De pé: 72, derruba. No Bloco: velocidade 1100, uma racha. `mglRaspa` |
| ← + pesado | **Vira-Pedra** | 8/4/30 | Agarrão (`grab`, `unblock`): a lâmina entra atrás dos joelhos e ele joga o rival por cima do ombro como uma pazada de neve, 60. Rival cai do outro lado (`O.x = F.x − F.face·70`, `O.vy −520`, `go(O, 'juggle', 'mglFlipped')`, `stunT 40`, sem `gb`); com punhado, cai em **Bloco** (100) |
| no ar: especial | **Pá do Beiral** | 9/5/16 | Arco aéreo da lâmina que joga pó de neve no rosto; sem projétil, 34; +8 de neve se acertar |
| no ar: ↓ + especial | **Despejo** | 12/até o chão/18 | Cai de lâmina cheia sobre a cabeça e despeja tudo de cima, 54, `gb`. O tranco do pouso (raio 110, baixo, 18) manda um Bloco próximo a 600 u/s para longe |
| supremo | **Inverno no Pátio** | ver abaixo | `CINE.mglInverno` |

`desc` curtos com a regra em `SN SF SD SU SB HD HB X` (`SF`: "Gasta um punhado: a pedra congela quem acerta num bloco").

**Golpes de corpo.** `L1` Cabo Curto, `L2` Punho em T (o T no queixo), `H` Pazada (arco largo com a lâmina chata),
`HF` Empurra-Neve (lâmina de frente, `kb` longo), `HU` Pá do Telhado (lançador: a lâmina entra por baixo e joga para
cima), `K` Sandália de Palha, `KD` Rasteira de Cabo (`mglRaspa`), `LF` Passo de Pá, `LU` Borda que Sobe, `LD` Raspar o
Pé (`mglRaspa`), `LB` Volta de Cabo, `KF` Joelho do Velho, `KU` Chute do Beiral, `KB` Coice Curvado (pá debaixo do
braço, coice para trás com o tronco quase no chão), `JL` Cabo Caído, `JK` Sandália de Palha no Ar, `JH` Pazada do Céu, `JLD`
Borda Descendente, `JHD` Martelo de Cabo, `JKD` Pisão de Neve. Etapa 2: `LF2` Segunda Pazada, `LD2` Borda no Tornozelo
(`mglRaspa`), `LU2` Neve ao Vento, `LB2` Gancho de Borda (`pullTo: 90`), `K2` Sandália Dupla, `KF2` Passo no Gelo,
`KD2` Cabo no Calcanhar (`mglRaspa`), `KU2` Salto do Telhado, `KB2` Coice Girado.

**Dez combos fluidos** (dano na tabela do `COMBOS.md` §3; no Bloco, o último golpe vira tacada sozinho).

| id | nome | coreografia |
|---|---|---|
| `LC` | Três Pazadas | Três pazadas de trabalho, esquerda, direita, esquerda, cada uma jogando um arco de neve; na terceira o corpo torce inteiro e a pá despeja o rival junto com a neve |
| `LCF` | Caminho Limpo | Corre curvado com a lâmina rente, como um limpa-neve, e pega o rival pelos pés: ele vai sentado na lâmina, empurrado, três trancos; no último o velho ergue a pá e o despeja contra a frente (`wb`) |
| `LCD` | Telha Virada | Duas bordas nos tornozelos; o pé do rival sobe para a lâmina e ele fica deitado de lado na altura do joelho (reação `mglScooped`); o velho o vira como quem vira uma telha e bate a lâmina chata por cima (`gb`) |
| `LCU` | Neve do Telhado | Pá do Telhado lança; ele bate a lâmina chata no chão duas vezes (tum, tum) e uma placa de neve despenca do alto da tela sobre o rival (`PROJ.mglPlaca`, nasce acima dele, desce a 1400 u/s, `gb`) |
| `LCB` | Pedra que Faz Curva | A borda engancha atrás dos joelhos; o rival desliza numa meia-lua rente ao chão na frente do velho, como pedra fazendo curva, e no fim da curva a lâmina chata o empurra para longe. Sem volta inteira e sem troca de lado: os dois terminam do mesmo lado em que começaram |
| `KC` | Canga do Aguadeiro | Pá atravessada na nuca, os dois pulsos pendurados no cabo como quem carrega baldes; cinco chutes alternados balançando o corpo na pá; o último com os dois pés juntos, e a lâmina bate na volta |
| `KCF` | Trenó | Senta na lâmina como num trenó, o cabo à frente, e desce o chão levantando neve; três batidas de joelho no caminho e salta do trenó com um chute (`wb`) |
| `KCD` | Pingente que Cai | Chute no joelho dobra o rival; ele sobe em meia volta e o calcanhar desce reto como pingente do beiral, os pingentes do gorro tilintam (`gb`) |
| `KCU` | Equilíbrio no Cabo | Chute que lança; ele finca a lâmina no chão, sobe e fica **de cócoras em cima do T**, a mão da frente segurando o cabo entre os pés (`sg` perto do `butt`), um instante de mestre velho de filme; salta de lá com pisão duplo (`gb`). Único uso da pá fincada fora da pose de parado |
| `KCB` | Hélice de Neve | Coice girado; ele ergue a pá na horizontal acima da cabeça e a gira como hélice, a neve sai da lâmina em espiral; três batidas no giro, o rival sobe em parafuso no rastro e a lâmina chata o derruba (`gb`) |

**Supremo: Inverno no Pátio** (`CINE.mglInverno`, 320 quadros, eventos `mglX*`, `freeze` de tela 40).

- 0 a 24: o cabo bate no chão uma vez; o sino do templo soa longe (`mglXBell`); grade azul-gelo (`Kairos.grade`).
- 24 a 60: nevasca de lado; o rival vira uma **pedra de gelo redonda com alça de bambu**, ele dentro (`mglXPedra`).
  Primeiro empurrão do velho, 28.
- 60 a 150: o chão do palco vira uma folha de gelo e no fim dela aparece uma **mandala de quatro anéis** (marrom-iaque,
  gelo, branco, `冰` no centro). A pedra desliza; ele corre à frente raspando o caminho com a pá (neve voando dos dois
  lados, linhas de velocidade). A pedra bate na parede do fundo (36) e volta; ele a recebe com uma tacada de lâmina
  (34) e ela volta para a mandala.
- 150 a 240: a pedra perde velocidade; quatro raspadas ritmadas à frente dela, cada uma tirando uma racha (18, 20,
  22, 24; `mglXScrape`). Ela para **exatamente** no centro da mandala.
- 240 a 320: silêncio, câmera baixa e perto. Ele bate a neve do gorro, ergue a pá e toca a pedra com **o canto da
  lâmina** (`mglXTap`). A mandala acende e a pedra estoura num floco de seis braços (`mglXBurst`), 98, `gb`.
  Total **280**. Depois: rival deitado, sem Bloco, com degelo de 300.
- Animação em `CHAR_DEFS.ice.anims['cine.mglInverno']`; câmera aberta seguindo a pedra, fechada no toque.

**Movimento (perfil 4.5, `draw-ice-motion.js`).** `weight: 0.8`, `snap: 1.6`, `antic: 0.25`, `over: 0.15`,
`follow: 0.9`, `lead: 'hand'`, `arc: 0.7`, `squash: 0.2`, `hold: 0.6`. O velho não avisa: quase sem antecipação, estala
de repente e **segura** a pose depois do golpe; a pá puxa e o corpo vem atrás. `moves`: `H` e `HD` com `over: 0.3` (a
lâmina passa e volta), `L1` `snap: 2`, `SU` `arc: 1`, `KCB` `follow: 1.2`.
- Parado: apoiado na pá fincada, mãos no T, queixo nelas; `breath { amp: 1, period: 3.8 }`. Alerta (`mglAlert`,
  `dist: 230`): a corcunda sobe e a lâmina desce rente ao chão a 30°.
- Gestos (de `'ready'`, `every` 320 a 600): `fid.mglPazinha` (joga para trás a neve dos pés), `fid.mglGorro` (bate
  a neve do gorro, pingentes tilintam), `fid.mglMaos` (sopra nas mãos), `fid.mglTosse` (tosse com vapor).
- Andar: passos curtos arrastados, a lâmina raspando atrás (marcas leves, só desenho). Correr: trote curvado com a pá
  em riste. `loco { sway: 3, bob: 2, brake: 'mglBrake', lean: 0.8 }`; na freada ele crava a borda da lâmina e
  escorrega um palmo levantando uma onda de neve.
- Ar: `mglRise` (pá debaixo do braço, joelhos no peito), `mglApex` (abraçado à pá na horizontal, a outra mão segurando
  o gorro, `apexV: 220`), `mglFall` (pés juntos, pá atravessada nas costas).
- Apanhando: cambaleia e escora na lâmina; o gorro pula e volta (mola no `hooks.post`), orelheiras e pingentes balançam.
- Poses assinatura: `mglReady`, `mglScrape`, `mglTacada`, `mglNoT` (de cócoras no T), `mglAlert`, `mglBrake`.
  Reações do rival em `GENERIC_ANIMS`: `mglPreso` (encolhido, braços cruzados contra o frio), `mglFlipped`,
  `mglScooped`, `mglDegelo` (sacode a neve dos ombros).
- Intro: três pazadas no centro do palco, bate o cabo, reverência. Vitória: junta os cacos num montinho e se curva.

**Efeitos** (`src/fx/ice.js`, `ice-combo.js`, `ice-cine.js`). **Bloco próprio**: fardo arredondado de neve socada com
casca vidrada, o rival escuro dentro, 0 a 3 rachas, faixa polida atrás quando raspado. Arco de neve nas pazadas, pedra
girando, placa do telhado, cacos no estilhaço. `fx` próprios (`mglHit`, `mglBig`, `mglShatter`), nunca `ice`/`iceBig`.

**Som (`sfx-ice.js`)**, madeira raspando neve, bambu oco, gelo rangendo, vidro, sino grave: `mglScrape` `mglTok` `mglCrunch`
`mglPack` `mglStone` `mglGlide` `mglFreeze` `mglCrack` `mglKnock` `mglShatter` `mglThaw` `mglTinkle` `mglBreath` `mglXBell`
`mglXGlide` `mglXScrape` `mglXTap` `mglXBurst`.

**IA** (`AI_PLUS.ice`, `aiHook`, em `ice-special.js`). A CPU joga a mecânica em três tempos e escolhe a hora:
- **Encher.** Colado, as rotas que raspam o chão (`LD › LD2 › LCD`, `KD › KD2 › KCD`, `L1 › L2 › HD`) e as cutucadas
  `LD`/`KD`/`SN` enchem a pá sem gastar tempo. `SD` só quando o rival não castiga: caído ou em degelo (a mais de
  150 u), preso no fim de um golpe (a mais de 260 u), muito longe sem projétil, ou colado em quem se recupera ou
  levanta (as duas pazadas pegam: +30). Encher a esmo a 420 u custava 12 pontos de vitória.
- **Gastar.** Com punhado: leve ou chute, a Pazada que empurra e a Pedra cancelada nela (`K › H › SF`, `L1 › H › SF`,
  `H › SF`, conforme a distância). O rival ainda está atordoado quando a pedra chega, e o Bloco nasce a 90 u ou mais,
  fora do corpo do monge; colado demais, meio passo para trás antes. A média distância, a Pedra em quem se recupera,
  pousa ou levanta, e mais solta com a pá cheia ou no fim do round (a neve não passa de um round para o outro). Na
  guarda, `HB`; a CPU quase sempre dá *tech* no pouso, então contra ela os Blocos vêm da Pedra.
- **Jogar com o Bloco.** Colado (< 86 u), passo largo para trás (a tacada colada não desliza). Com espaço e a parede ao
  alcance (< 760 u do outro lado), `HD` a 1100; senão as rachas rápidas (`L1 › L2 › HF` ou `K › HF`: cada golpe racha
  e a terceira estilhaça). Fugindo rápido, corre atrás raspando; lento ou voltando da parede, nova tacada; parado
  longe, `SB`. Supremo só em quem está preso (Bloco, atordoado ou no fim de um golpe). Anti-aéreo `SU`.
- **Medido** (laço IA × elenco, nível normal, dos dois lados, semente do `tools/equilibrio.mjs`, 1568 partidas por
  base; 21/11/2026):

  | versão | vitória | Blocos por partida | punhado no tempo de luta | tacadas · parede · estilhaço |
  |---|---|---|---|---|
  | IA antiga, hp 1080, Bloco 80 | 48,6% | 0,19 | 5,3% | 0,16 · 0,02 · 0,00 |
  | IA nova em ajuste, hp 1080, Bloco 110 (784 partidas) | 66,5% | 0,70 | 22,1% | 1,24 · 0,21 · 0,14 |
  | **IA nova, hp 880, Bloco 110** | **52,0 / 53,1 / 52,4%** (bases 300, 1000, 5000) | **0,69–0,74** | **22–23%** | 1,15 · 0,27 · 0,15 |

  A IA nova bate mais (as rotas de raspar são boas contra a CPU) e o Bloco agora rende tacada, parede e estilhaço; a
  vida caiu de 1080 para **880** para trazer a vitória à faixa. O Bloco da Pedra passou de 80 para **110** quadros:
  com 80, a volta da própria Pedra (29 quadros) e o passo para trás comiam o Bloco e sobrava uma tacada só. O teste
  `tests/ice.test.mjs` ("a IA usa a Pedra e Pá contra a CPU") prova o uso mínimo com sementes fixas.

**Fatos do motor usados** (conferidos em `src/engine`, 20/11/2026). Genéricos que pode usar: os estados `frozen` e
`thaw` (`ST.frozen` desconta `frozenT` e emite `thaw` só quando chega a 0; hurtbox própria de 80×190; o `doHit` dá
×1,3 e zera `frozenT`), `go(F, st, anim)`, `emit`, `ARENA` (`half` 1000, `wallPad` 34, `maxSep` 960), `M.frame`,
`M.freeze`, `M.training`. O `grab` não pega quem está no ar, em `hitstun`, `juggle` ou `blockstun`; o pouso em
`juggle` aceita *tech*. Ganchos: `modHit` (×0,77, teto, +28, guarda `frozenT`), `onContact` (Bloco, racha, neve),
`onTick` (deslize, parede, degelo, pouso do `HB`), `canStart`, `aiHook`. O suporte de parede sólida (`solid`,
`ownerPass`, `bounce`, `wallHp`) é genérico (o ShenHuan usa), mas o Monge do Gelo **não ergue parede nenhuma**.
- **`mglBater(M, F, O, dmg)`** faz o que o `doHit` faria: `O.comboHits++`; dano limitado ao teto; `O.hp = max(
  M.training ? 1 : 0, O.hp − dmg)`; `O.comboDmg += dmg`; medidores `F.meter += dmg·0,1`, `O.meter += dmg·0,07`; se
  `O.hp <= 0` e o rival tem `onLethal`, chama como o `doHit`; com `hp <= 0`: `O.koed = true`, `go(O, 'ko')`,
  `O.vx = ±560`, `O.vy = −760`, `O.y = min(O.y, −2)`; `M.hitstop` 8 (16 no KO); emite `'hit'` com os campos do
  `doHit` (`target`, `px`, `py`, `dir`, `dmg`, `fx: 'mglKnock'`, `stop`, `combo`, `big: 1`, `ko`, `freeze: false`,
  `shatter: false`, `mv: 'mglParede'`, `h: 'mid'`, `proj: false`, `ls: 0`).
- **Testes** (`tests/ice.test.mjs`): KO pela parede encerra o round; treino para em 1; teto de 150; sem deslize no super
  flash; Bloco igual nos dois slots; tech no pouso do `HB` não gasta neve.

**Cuidados.**
- **Do kit antigo some tudo:** `PROJ.iceWall`, `iceLance`, `iceShards`, `iceSpikes`, as poses `ic*`, `ICE_FX`,
  `icFit`/`icPoses`, a arma `ice` do rig (agora `spear`), `src/fx/ice-crystal.js` (vira `// aposentado (versão final)`)
  e `tests/ice-v4.test.mjs` (reescrito como `tests/ice.test.mjs`).
- **Pendências para a integração** (o executor não edita `present.js`): (1) todo acerto em alvo `frozen` emite
  `shatter` (estilhaços e som `shatter`); pedir que pule quando o alvo tem `mglBloco`. Até lá, os estilhaços genéricos
  ficam por baixo das rachas próprias. (2) O pouso de `frozen` emite `land` com `frozen: true`: conferir o som. (3) As
  entradas `ice*` de `PROJ_SFX`, `MVFX_SFX` e `ELEMENT_SFX` ficam órfãs.
- Não é o Chama-Maré (desliza o próprio rival), a Faísca, a Iara (nada vira água), a Sargaça nem o ShenHuan.
- Bloco nunca começa em quem está em `mglDegeloT`, em cinemática ou nocauteado. KO dentro do Bloco é KO normal.
- O Puppet da seleção não tem `F.mglNeve`: desenhar dois montes fixos. Toda leitura de entrada no desenho checa `F.ib`.
- Equilíbrio: medir com `tools/equilibrio.mjs` e com robôs roteirizados (canto com `HB`, meio com `SF`), não só IA
  contra IA. Conta do pior caso no canto: `HB` 60 + tacada 72 + parede 32 + tacada 46 (teto) + 28 = 238 antes do
  juggle. Se passar de 60%, baixe primeiro a duração do Bloco e o ganho de neve, não o dano.

## O que muda em relação ao kit antigo

- Kung fu de palmas → **velho do pátio** do Templo Nevado: pá de neve, gorro de iaque, manto; aba MONGES.
- Congelar com a palma → custa **neve juntada na pá**; só pela Pedra (`SF`) e pelo Vira-Pedra (`HB`).
- Congelado parado → **Bloco que desliza**: tacada, raspar à frente, parede, três rachas, estilhaço, teto e degelo.
- Saem palmas, garça, lança, espada, parede, espinhos, chuva de gelo, estaca, dragão, trança e colete.
- Supremo Dragão de Gelo → **Inverno no Pátio** (280). Motor 4.0 → 4.5, perfil de velho mestre.

## Notas da revisão

- Opção (a) e rosto sem barba juntos: pá no lugar da vassoura (sem cerdas, cabo nunca solto); gorro no lugar do kasa.
- Não pedi ao Vento que mude o `LCD` dele: mudei o meu (`Telha Virada`) e tirei os dois "Redemoinhos".
- Além do ×0,77, o Bloco não usa o campo `freeze` (sem `encase` nem `thaw` genéricos); resta o `shatter`, pendência.
- Checagem cruzada: `rig.scale 0.9` (o mais baixo), manto aberto em V, `LCB` sem volta inteira nem troca de lado (a
  Feiticeira já tem a volta no `KCB`; Gravidade e Névoa já trocam de lado no `LCB`), `JK` renomeado (o Velho do Jarro
  já tem Sandália Voadora).
