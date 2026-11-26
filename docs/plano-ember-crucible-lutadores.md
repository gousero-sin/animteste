# The Ember Crucible: fichas dos cinco lutadores

Complemento de `docs/plano-ember-crucible.md`. Cada agente de lutador segue a própria ficha daqui e o `docs/COMBOS.md`
(§1 a §7, §4c, §4g).

**Vale para os cinco:**
- `engine: 4.5` em `CHAR_DEFS.<id>`, 49 golpes completos (`FULL_SET` da §2 do `COMBOS.md`), todos com `name` em
  português.
- `desc` nos especiais (`SN`, `SF`, `SD`, `SU`, `SB`), no `HD` e no `X`; `desc` da mecânica em `CHAR_DEFS.<id>` sem a
  palavra "motor".
- Estado de mecânica **só na simulação** (`src/moves/<id>.js`), com o prefixo exclusivo do lutador, determinístico,
  idêntico no slot 0 e no slot 1, reiniciado a cada round (`if (F.<pfx>Round !== M.round)`).
- Função `<pfx>Fit` e `<pfx>Poses` em `src/fighters/<id>.js` limitando alcance de braços/pernas e zerando todos os
  canais extras (`glow`, `rot`, `aux`, `spear`, `sg`, `sb`, `sbw`, `sa`, `pl`, `pa`, etc.) para nenhuma pose vazar nem
  quebrar anatomia.
- Em `draw-<id>.js` e `draw-<id>-rig.js`: funcionar perfeitamente no `Puppet` da seleção/grimório (`env.M === null`,
  sem `F.ib`, sem `G.M` obrigatório). Se ler `held`/`pressed`/`inAt`/`relDir`, proteger com `F.ib &&` na mesma linha!
  Verificar sanidade do `look.cloth` em cada quadro (`!Number.isFinite` ou distância > 420 da âncora → `cl.ready = false`).
- Contorno de tinta (`#121218` ou escuro próprio) em todas as peças e fio de luz nas partes pretas/escuras para leitura
  perfeita em fundo claro e escuro a 30% de escala.
- Capturas do agente em `out/crucible/<id>/`.

**Fatos do motor (conferidos):**
- Ganchos por lutador em `CHAR_DEFS`: `onTick(M, F, O)`, `afterState(M, F, O)`, `onStart(M, F, O, id, mv)`,
  `canStart(M, F, id, mv)`, `modHit(M, A, D, h)`, `onContact(M, A, D, r, h, p, P)`, `absorbHit`, `onDefend(M, D, A, r)`,
  `onTaut`, `aiHook(AI, M, F, O, dist)`.
- Não existe gancho de defensor que reduza parcialmente o dano antes do contato: quem reduz dano recebido (`vitra`,
  `merc`) devolve a fração no `afterState` comparando `F.hp` com o `hp` guardado no quadro anterior (e nunca quando
  `M.cine` estiver ativo nem se `F.hp <= 0`).
- Para arma longa (`rig: { weapon: 'spear', spearLen: ... }`), `draw.js` chama `(look.drawSpear || drawSpear)(ctx, S, view, env)`!
  Quando `spear: 1` na pose, `S.butt` e `S.tip` existem (e `mid` vale em `skelBox`); para golpes de estocada que avançam,
  inclua `'sh', 'eF', 'hF', 'tip'` no `seg` para nunca passar por dentro de quem está colado!
- Para `rig: { weapon: 'sigil' }`, `pl > 0.5` e `pa` colocam a junta `S.sigil` a partir de `S.hF`.

---

## 1. `pirra` — Pirra, a Ferreira da Têmpera

- **short** `PIRRA` · **glyph** `鍛` · **prefixo** `pir` · **arma do rig** `spear` (`spearLen: 118`, `look.drawSpear`:
  tenaz longa de ferro segurando um lingote-lâmina chanfrado cuja cor muda do ferro escuro ao rubro, branco-ouro e azul
  cristalino temperado!)
- **Conceito.** Mestra cuteleira da Grande Forja. Não entra na luta com a espada pronta: bate e sopra o aço bruto no
  corpo do rival até o metal brilhar branco, e o mergulha no vapor da têmpera para travar o fio perfeito.
- **Silhueta.** Ombros fortes, avental pesado de couro chamuscado com fivelas de latão sobre o tronco, antebraços
  enfaixados até os punhos, cabelo preso numa trança grossa que termina em brasa, óculos de forja erguidos na testa (ou
  abaixados na Têmpera). Anda plantada, o lingote pesado seguro pelas tenazes.
- **Peças físicas.**
  - Trança de brasa: `PhysRope` de 9 nós presa na nuca, pesada, com ponteira de cobre incandescente.
  - Avental de couro dividido e tira lateral de ferramentas: dois `strip` em `look.cloth` (`grav` mais alto: couro
    grosso que balança com peso, não seda leve).
  - Fagulhas da forja: `OrbitSwarm` de 7 fagulhas vivas que sobem ao redor do lingote conforme o calor cresce.
- **Paleta.** Ferro forjado `#242126`, couro `#5c331e`, latão `#c9963b`, rubro `#d93829`, brasa `#ff7b24`, branco
  incandescente `#fff3c4`, vapor de têmpera `#6be2f5`. `accent: '#ff6e24'`, `glowRGB: '255,140,50'`,
  `smearRGB: '255,110,36'`. Contorno escuro `#121014` em tudo.

**Mecânica: Têmpera (`src/moves/pirra.js`)**
- **Calor (`F.pirHeat`, 0 a 100, começa em 0)**, **Aço Temperado (`F.pirTemp`, quadros restantes, 0 a 500)** e
  **Escória (`F.pirSlag`, quadros restantes, 0 a 150)**.
- **Aquecer (só fora de `pirTemp > 0` e fora de `pirSlag > 0`):**
  - +9 por acerto de leve ou chute (`r === 'hit'`);
  - +15 por acerto de pesado ou especial;
  - +5 por golpe bloqueado (`r === 'block'`);
  - `↓ + especial` (**Sopro do Fole**): sopra brasa no lingote e ganha **+24 de Calor** na hora (além de um jato curto
    de fagulhas à frente).
  - Depois de 120 quadros sem ganhar Calor, esfria 4 por segundo.
- **Faixas de Calor (quando não está Temperada nem em Escória):**
  - **Frio** (0–39): dano normal.
  - **Rubro** (40–79): golpes que usam a lâmina (`pirBlade: true` ou tier ≥ 3) ganham **+8% de dano** (`modHit`).
  - **Branco** (80–100): golpes de lâmina ganham **+16% de dano** e +2 de `bstun`.
- **Superaquecimento (Escória):** se `pirHeat` já estava em **100** no começo de um golpe pesado ou especial (`SN`,
  `SF`, `SU`, `JS`, `JSD`, `H`, `HF`, `HD`, `HU`) que NÃO seja o `SB`, ao terminar esse golpe o metal passa do ponto e
  vira **Escória** (`pirSlag = 150`, `pirHeat = 0`): enquanto `pirSlag > 0`, golpes de lâmina causam **−15% de dano** e
  não acumulam Calor. Evento `pirOverheat`.
- **Banho de Têmpera (`← + especial`, `SB`):** exige `pirHeat >= 40` e `pirTemp === 0` (`canStart` recusa abaixo disso!).
  Mergulha o lingote num jato de vapor chiando: consome todo o `pirHeat`, solta uma nuvem curta de vapor que empurra de
  perto, e ativa **Aço Temperado** por `pirTemp = Math.round(260 + pirHeat * 2.2)` quadros (até 480 quadros = 8 s!).
  Enquanto `pirTemp > 0`: **+18% de dano em todos os golpes de lâmina**, **+4 quadros de `bstun`** na guarda do rival,
  e cada acerto de lâmina solta tinido cristalino ciano (`pirChime`). Ao acabar `pirTemp`, volta a Frio (`pirHeat = 0`).
- **HUD (`look.hudDraw` / `look.hudLabel`):** silhueta horizontal de lâmina-termômetro mudando de cor (cinza → rubro →
  branco, ou azul-cristalino pulsando em Temperada, ou rachada cinza-escura em Escória); rótulo `FRIO`, `RUBRO n°`,
  `BRANCO n°`, `TEMPERADA`, `ESCÓRIA`.

| comando | golpe | o que faz |
|---|---|---|
| especial (`SN`) | **Fagulha de Bigorna** | Bate na lâmina com o martelo-tenaz e dispara uma lasca incandescente (`PROJ.pirSpark`), alcance médio-longo, 38 de dano. Em Temperada sai mais rápida e perfura |
| → + especial (`SF`) | **Estocada de Tenaz** | Avança cravando o lingote em brasa de frente (`sh..tip`), 48 de dano; em Branco ou Temperada dá um segundo puxão rasgando ao recolher |
| ↓ + especial (`SD`) | **Sopro do Fole** | Bate o fole e sopra uma língua curta de fornalha à frente (34 de dano, empurra) e soma **+24 de Calor** mesmo sem acertar (recarga 90) |
| ↑ + especial (`SU`) | **Gancho de Fornalha** | Anti-aéreo ascendente rasgando de baixo para cima com o lingote em arco, invulnerável nos quadros 1 a 6 |
| ← + especial (`SB`) | **Banho de Têmpera** | Exige `pirHeat >= 40` e não estar Temperada. Chiado de vapor que afasta quem está colado (26 de dano) e trava a lâmina em **Aço Temperado** |
| ↓ + pesado (`HD`) | **Malho no Chão** | Bate o lingote no chão levantando fagulhas baixas (`h: 'low'`, derruba) |
| ← + pesado (`HB`) | **Giro de Tenaz** | Puxa com as mandíbulas da tenaz (`pullTo: 90`) e gira |
| no ar: especial (`JS`) | **Arco de Escória** | Dispara duas fagulhas em diagonal para baixo (`PROJ.pirCinder`) |
| no ar: ↓ + especial (`JSD`) | **Queda do Malho** | Mergulha cravando o lingote verticalmente no chão; quica ao acertar |
| supremo (`X`) | **Bigorna Primordial** | `CINE.pirAnvil` (≥ 265 de dano base + até +35 pelo Calor/Têmpera) |

**Dez combos fluidos:** `LC` *Três Marteladas* (bate cadenciado no ritmo da forja e achata), `LCF` *Lingote em Brasa*
(avança empurrando o rival na ponta quente até arremessar `wb`), `LCD` *Ferro na Bigorna* (varre os pés, prende no chão
e desce o malho `gb`), `LCU` *Chaminé Acesa* (lança numa coluna de ar quente, sobe junto e crava para baixo), `LCB`
*Virar na Tenaz* (pinça o rival, gira passando para o outro lado como o ferreiro que vira a peça na bigorna e arremessa),
`KC` *Fole Duplo* (chutes pesados de bota ferrada com fagulhas), `KCF` *Trilho Quente* (três pisões avançando e ombrada
`wb`), `KCD` *Quebra-Escória* (rasteira, levanta na tenaz e pisa `gb`), `KCU` *Fagulha Alta* (joelhada que lança e
corte cruzado no alto), `KCB` *Meia-Volta na Forja* (passa pelas costas girando o avental e chuta longe).

**Movimento 4.5 (`draw-pirra-motion.js`):** `weight: 1.35`, `lead: 'chest'`, `follow: 0.65`, `antic: 0.75`, `snap: 1.35`,
`arc: 0.65`, `squash: 0.5`, `over: 0.4`, `hold: 0.4`. Gestos: `fid.pirTap` (bate na lâmina ouvindo o som do aço),
`fid.pirWipe` (limpa o suor da testa com o antebraço). `hooks.pre` ajusta levemente a postura em Temperada (lâmina alta
e firme) e em Escória (ombros pesados).

**Sons (`sfx-pirra.js`):** bigorna aguda e grave, chiado de vapor de têmpera, fole soprando, aço cristalino, estalo de
fagulha (`pirClang`, `pirHeavy`, `pirBellows`, `pirQuench`, `pirChime`, `pirOverheat`, `pirSpark`, `pirXAnvil`,
`pirXStrike`, `pirXQuench`).

---

## 2. `vitra` — Vitra, a Sopradora de Vidro

- **short** `VITRA` · **glyph** `琉` · **prefixo** `vtr` · **arma do rig** `spear` (`spearLen: 132`, `look.drawSpear`:
  longa cana de sopro de latão polido com bocal numa ponta e uma gota incandescente/cristalina de vidro soprado na ponta
  da frente!)
- **Conceito.** Artesã mestre vidreira. Inspira fundo e sopra pela cana formas ocas de vidro incandescente que esfriam
  no ar em cristal colorido (Rubi, Cobalto, Âmbar) — belas enquanto orbitam, letais quando ela as quebra com um toque
  seco do ponteiro.
- **Silhueta.** Alta, esguia e ereta, postura de flautista/esgrimista. Capa-vitral assimétrica feita de tiras
  translúcidas coloridas debruadas a chumbo preto (`look.cloth`), colete justo de artesã, óculos redondos de lente
  dupla na testa, e até **3 ampolas de vidro soprado** flutuando em volta dos ombros (`OrbitSwarm`).
- **Peças físicas.**
  - Capa de vitral: três tiras `strip` em `look.cloth` (uma rubi, uma cobalto, uma âmbar, translúcidas com borda grossa
    de chumbo preto desenhada em `draw-vitra.js`).
  - Cordão de pêndulo de cristal no cinto: `PhysRope` de 7 nós.
  - Ampolas de vidro: `OrbitSwarm` de 3 esferas-gota facetadas/translúcidas que acendem conforme `F.vtrAmp` tem 1, 2 ou
    3 ampolas sopradas!
- **Paleta.** Cobalto `#3a88f5`, rubi `#e63b60`, âmbar `#ffad33`, vidro frio `#eef8ff`, latão `#d4a84f`, chumbo `#151722`.
  `accent: '#4da6ff'`, `glowRGB: '140,210,255'`, `smearRGB: '90,185,255'`.

**Mecânica: Sopro & Estilhaço (`src/moves/vitra.js`)**
- **Ampolas (`F.vtrAmp`: array de até 3 inteiros, cada um `1 = Rubi`, `2 = Cobalto`, `3 = Âmbar`; começa vazio `[]`)** e
  contador determinístico `F.vtrSeq = 0`.
- **Soprar uma Ampola (`vtrBlow`):** adiciona `(F.vtrSeq++ % 3) + 1` ao fim de `F.vtrAmp` (se já tiver 3, substitui a
  mais antiga, mantendo sempre tamanho ≤ 3). Acontece ao:
  - usar `↓ + especial` (**Sopro de Murano**, sopra uma ampola no lugar + bolha curta à frente);
  - acertar o último golpe de qualquer combo fluido;
  - acertar `SN` (**Bolha Iridescente**) no rival.
- **Defesa Frágil (no `afterState`):** se `F.vtrAmp.length > 0` e Vitra perdeu vida num golpe recebido neste quadro
  (`lost >= 28`, fora de `M.cine` e com `F.hp > 0`), a primeira ampola da fila **quebra para protegê-la**: devolve
  **18% do dano levado** (`F.hp = Math.min(F.hpMax, F.hp + Math.round(lost * 0.18))`) e emite `vtrShatterDef` com a cor
  da ampola! (No máximo 1 ampola quebrada por sequência/combo recebido: trava até voltar a estado livre.)
- **Estilhaçar no Ataque:** golpes de quebra (`SF` **Quebra-Vitral**, `SU` **Lustre Partido**, `HD` **Toque de Ponteira**
  e `JS` **Chuva de Cristal**) consomem a primeira ampola de `F.vtrAmp` quando iniciam/conectam e aplicam o efeito da
  cor (`modHit` + cacos visuais/projétil):
  - **1 — Rubi:** **+16 de dano extra** e labareda rubra de vidro quente;
  - **2 — Cobalto:** **+6 quadros de `stun` e +5 de `bstun`** + onda refratada azul;
  - **3 — Âmbar:** **+14 de barra de especial (`F.meter`)** + estilhaço dourado extra (`PROJ.vtrShard`, 12 de dano).
- **Rosa de Catedral (`← + especial`, `SB`, recarga 180):** exige pelo menos 1 ampola (`canStart` recusa com 0!).
  Estoura **todas** as ampolas atuais de uma vez num halo prismático ao redor dela: 24 de dano base + 18 por ampola
  consumida (até 78 com as 3 = **Vitral Completo**!), rebate projéteis nos quadros ativos e limpa `F.vtrAmp`.
- **HUD:** 3 engastes de vitral em chumbo mostrando as ampolas acesas (Rubi vermelho, Cobalto azul, Âmbar dourado);
  rótulo `SEM VIDRO`, `AMPOLA ×n`, `VITRAL COMPLETO`, `ESTILHAÇO!`.

| comando | golpe | o que faz |
|---|---|---|
| especial (`SN`) | **Bolha Iridescente** | Sopra pela cana uma esfera oca de vidro (`PROJ.vtrBubble`, 34 de dano) que flutua em arco suave; se acertar o rival, sopra +1 Ampola para a órbita |
| → + especial (`SF`) | **Quebra-Vitral** | Estocada longa de cana que estilhaça 1 Ampola na ponta (`sh..tip`, alcance longo, 44 base + bônus da cor) |
| ↓ + especial (`SD`) | **Sopro de Murano** | Inspira e sopra uma Ampola nova direto para a órbita, soltando calor vítreo curto à frente (26 de dano; recarga 75) |
| ↑ + especial (`SU`) | **Lustre Partido** | Anti-aéreo girando a cana para o alto em chuva de cristal (invulnerável 1..6; consome 1 Ampola se houver para potencializar) |
| ← + especial (`SB`) | **Rosa de Catedral** | Exige ≥ 1 Ampola (recarga 180). Detona todas as Ampolas da órbita num clarão radial prismático que rebate projéteis |
| ↓ + pesado (`HD`) | **Toque de Ponteira** | Bate o vidro frio no chão estilhaçando em leque baixo (`h: 'low'`, consome 1 Ampola se houver) |
| ← + pesado (`HB`) | **Laço de Vidro Mole** | Puxa o rival com um fio de vidro laranja esticado (`pullTo: 92`) |
| no ar: especial (`JS`) | **Chuva de Cristal** | Dispara cacos refratados em diagonal (`PROJ.vtrRain`; potencializado com Ampola) |
| no ar: ↓ + especial (`JSD`) | **Gota Rupert** | Mergulho em diagonal com a ponta de vidro temperado; quica no contato |
| supremo (`X`) | **Vitral da Catedral** | `CINE.vtrCathedral` (≥ 260 de dano base + 12 por Ampola em estoque) |

**Dez combos fluidos:** `LC` *Três Sopros*, `LCF` * Galeria dos Espelhos* (`wb`), `LCD` *Cacos no Chão* (`gb`), `LCU`
*Cúpula de Cristal*, `LCB` *Prisma Inverso* (atravessa refratada para o outro lado), `KC` *Valsa de Murano*, `KCF`
*Ponteira Viva* (`wb`), `KCD` *Gota Partida* (`gb`), `KCU` *Vitral Alto*, `KCB` *Fio de Sílica* (troca de lado).

**Movimento 4.5:** `weight: 0.78`, `lead: 'head'`, `follow: 0.85`, `antic: 0.45`, `snap: 1.4`, `arc: 0.95`,
`squash: 0.35`, `over: 0.3`. Gestos: `fid.vtrSpin` (gira a cana de sopro nos dedos para a gota não escorrer),
`fid.vtrBreath` (ajusta os óculos e testa o sopro).

**Sons (`sfx-vitra.js`):** sopro oco em tubo, tinido agudo de taça de cristal, vidro estilhaçando em harmônicos, vidro
incandescente chiando (`vtrBlow`, `vtrTing`, `vtrShatter`, `vtrRuby`, `vtrCobalt`, `vtrAmber`, `vtrRose`, `vtrBubble`,
`vtrXDome`, `vtrXLight`, `vtrXBreak`).

---

## 3. `merc` — Azougue, o Alquimista Líquido

- **short** `AZOUGUE` · **glyph** `汞` · **prefixo** `mrc` · **arma do rig** `sigil` (braços e tentáculos de mercúrio
  líquido cromado que se alongam em lâmina, agulha ou martelo a partir de `S.hF` → `S.sigil`)
- **Conceito.** Homúnculo-alquimista nascido da quebra de um alambique real. No centro do peito pulsa uma redoma de
  vidro com reagentes alquímicos; seu manto e seus membros são feitos de **azougue (mercúrio líquido espelhado)** que se
  molda a cada golpe em busca da Grande Obra (*Opus Magnum*).
- **Silhueta.** Gola alta de vidro e bronze em volta da cabeça lisa cromada com olho/núcleo de cinábrio vermelho;
  sobretudo longo de mercúrio líquido (`look.cloth` cape com brilho metálico especular e borda grossa de nanquim `#10131a`
  para destacar tanto no claro quanto no escuro!); 2 tentáculos finos de mercúrio saindo das costas/pulsos (`PhysRope`)
  e 5 gotas esféricas de cromo (`OrbitSwarm`).
- **Paleta.** Prata espelhada `#e2e9f3`, sombra de cromo `#4e586b`, nanquim `#10131a`, cinábrio `#e03428`, enxofre
  `#f5c842`, sal branco-azulado `#a8e6ff`, ouro filosofal `#ffd24c`. `accent: '#d6e2f2'`, `glowRGB: '220,235,255'`,
  `smearRGB: '205,220,240'`.

**Mecânica: O Alambique Alquímico (`src/moves/merc.js`)**
- **Frasco (`F.mrcFlask`: array de 0 a 2 reagentes, onde `1 = Enxofre 🜂`, `2 = Mercúrio ☿`, `3 = Sal 🜔`)**,
  **Transmutação Ativa (`F.mrcTrans`: `0` nenhuma, `1..6` conforme o par, por `F.mrcTransT` = 360 quadros)**,
  **Obras Concluídas (`F.mrcMask`: bitmask das transmutações distintas feitas no round)** e **Rubedo (`F.mrcRubedoT`:
  420 quadros quando completa 3 transmutações distintas!)**.
- **Como entram os reagentes (só quando `F.mrcTransT === 0` e `F.mrcRubedoT === 0`, ou mesmo durante transmutação para
  preparar a próxima — escolha: pode carregar o frasco a qualquer momento fora de `cine`!):**
  - `SN` (**Gota de Enxofre**) ou acertar `H`/`HF`: pinga **1 (Enxofre)**;
  - `SF` (**Agulha de Azougue**) ou fechar combo fluido de leve (`LC*`): pinga **2 (Mercúrio)**;
  - `SD` (**Cristal de Sal**) ou fechar combo fluido de chute (`KC*`): pinga **3 (Sal)**.
- **Reação (quando o 2º reagente entra em `F.mrcFlask`):** os dois reagentes reagem na hora (`F.mrcFlask = []`,
  `F.mrcTransT = 360`, evento `mrcReact`), ativando por 6 segundos:
  1. `1+1` (**Fogo de Cinábrio**): +16% de dano nos golpes pesados e especiais (`modHit`);
  2. `2+2` (**Prata Viva**): caminhada e corrida **+16% mais rápidas** (`F.moveK = Math.max(F.moveK, 1.16)` se não
     estiver lento por efeito inimigo) e projétil mais veloz;
  3. `3+3` (**Chumbo Filosófico**): reduz dano recebido em **18%** (`afterState`) e dá armadura (`armor`) no início de
     `H` e `SF`;
  4. `1+2` (**Mercúrio Rubro**): todo acerto de especial ou fim de combo causa **+12 de dano químico instantâneo**;
  5. `1+3` (**Calx Ardente**): golpes bloqueados dão **+5 de `bstun`** e +6 de dano de raspão (chip seguro piso 1);
  6. `2+3` (**Espelho Líquido**): ganha +10 de barra imediata (`F.meter`) e os especiais `SF`/`SU` atravessam projéteis
     fracos (≤ 30 dano).
- **A Pedra Filosofal — Rubedo:** ao ativar a **3ª transmutação distinta** no mesmo round (`popcount(F.mrcMask) >= 3`,
  uma vez por round: `F.mrcDidRubedo = 1`), ele alcança o **Rubedo (`F.mrcRubedoT = 420`)**: corpo brilha em ouro-rubi,
  **+18% de dano em tudo**, +12% de velocidade e regenera **35 de vida** na entrada!
- **Purgar Alambique (`← + especial`, `SB`, recarga 120):** esvazia `F.mrcFlask` (ou encerra a transmutação atual
  faltando pouco) soltando uma explosão curta de vapor cromado ao redor dele (30 de dano, afasta quem cola e dá +10 de
  barra por reagente purgado). Se o frasco estiver vazio e sem transmutação, ainda solta um pulso leve defensivo (18 de
  dano) para o golpe nunca falhar nos testes de golpe!
- **HUD:** redoma com 2 círculos de reagente (amarelo Enxofre, prata Mercúrio, azul Sal) + 3 estrelinhas da Grande Obra
  mostrando quantas faltam para o Rubedo; rótulo com o nome da transmutação ativa ou `RUBEDO!`.

| comando | golpe | o que faz |
|---|---|---|
| especial (`SN`) | **Gota de Enxofre** | Dispara um glóbulo volátil de cinábrio e mercúrio (`PROJ.mrcGlob`, 36 de dano) e pinga **Enxofre** no frasco |
| → + especial (`SF`) | **Agulha de Azougue** | O braço inteiro estica como agulha cromada longa (`hF..sigil`, 44 de dano) e pinga **Mercúrio** no frasco |
| ↓ + especial (`SD`) | **Selo de Sal** | Espalha mercúrio salino rente ao chão (`h: 'low'`, 34 de dano, derruba de perto) e pinga **Sal** no frasco |
| ↑ + especial (`SU`) | **Coluna de Mercúrio** | Anti-aéreo em que o manto sobe como gêiser metálico pontiagudo (invulnerável 1..6) |
| ← + especial (`SB`) | **Purgar Alambique** | Recarga 120. Estoura vapor metálico em volta do corpo (afasta e converte reagentes do frasco em barra) |
| ↓ + pesado (`HD`) | **Onda de Metal Líquido** | Rasteira que derrete rente ao chão (`h: 'low'`, derruba) |
| ← + pesado (`HB`) | **Laço de Cromo** | O tentáculo de mercúrio envolve e puxa o rival (`pullTo: 88`) |
| no ar: especial (`JS`) | **Chuva de Azougue** | Três gotas pesadas em leque diagonal (`PROJ.mrcDrop`) |
| no ar: ↓ + especial (`JSD`) | **Peso de Chumbo** | Transforma o corpo em esfera cromada pesada que despenca e quica |
| supremo (`X`) | **Opus Magnum** | `CINE.mrcMagnum` (≥ 265 de dano base + 25 se estiver em Transmutação ou +40 em Rubedo) |

**Dez combos fluidos:** `LC` *Três Formas* (lâmina, maça e agulha), `LCF` *Maré de Cromo* (`wb`), `LCD` *Poça Espelhada*
(`gb`), `LCU` *Termômetro Viva*, `LCB` *Passagem Líquida* (derrete passando por trás e remonta), `KC` *Chutes de
Amálgama*, `KCF` *Mercúrio Lançado* (`wb`), `KCD` *Bigorna de Chumbo* (`gb`), `KCU` *Sublimação*, `KCB` *Inversão do
Espelho* (troca de lado).

**Movimento 4.5:** `weight: 0.88`, `lead: 'hip'`, `follow: 1.0`, `antic: 0.5`, `snap: 1.3`, `arc: 0.85`,
`squash: 0.85` (amassa e estica como metal líquido!), `over: 0.45`. Gestos: `fid.mrcSpike` (a mão vira espinho cromado
e volta), `fid.mrcSwirl` (agita o alambique do peito).

**Sons (`sfx-merc.js`):** gota metálica espelhada, vidro de laboratório borbulhando, chicote líquido denso, reação
química chiando, acorde dourado do Rubedo (`mrcDrop`, `mrcWhip`, `mrcHeavy`, `mrcBrew`, `mrcReact`, `mrcRubedo`,
`mrcPurge`, `mrcXCircle`, `mrcXBoil`, `mrcXGold`).

---

## 4. `kane` — Kane, o Fundidor de Sinos

- **short** `KANE` · **glyph** `鐘` · **prefixo** `knb` · **arma do rig** `spear` (`spearLen: 112`, `look.drawSpear`:
  pesada trave-badalo de bronze fundido com inscrições e argola na ponta!)
- **Conceito.** Gigante fundidor que carrega pendurado num jugo sobre os ombros o **Grande Sino Rachado** da fundição —
  pátina verde-azulada por fora, bronze em brasa na rachadura. Cada pancada que ele leva, bloqueia ou desfere no próprio
  sino faz o bronze vibrar mais alto, até transformar cada golpe num terremoto acústico — ou até ele calar o sino com a
  palma aberta para recuperar o fôlego.
- **Silhueta.** O maior e mais largo dos cinco (`rig: { scale: 1.06, lw: 16, tw: 20, hr: 21, weapon: 'spear', spearLen: 112 }`).
  Nas costas/ombros pende o **Sino de Bronze** (`look.attach` com pêndulo físico real que balança quando ele anda ou
  apanha, e vibra com ondas concêntricas quando `F.knbVib > 0`!). Cordas grossas trançadas de santuário/fundição
  (`PhysRope`, 2 cordas com borla vermelha/dourada) e saiote pesado de fundidor (`look.cloth` waist).
- **Paleta.** Pátina verdigris `#3ca88e`, bronze fundido `#b87a3d`, bronze escuro `#4f3319`, fenda incandescente
  `#ff8c38`, onda acústica dourada `#ffe082`, tinta `#141210`. `accent: '#3ca88e'`, `glowRGB: '90,220,185'`,
  `smearRGB: '184,122,61'`.

**Mecânica: Vibração do Bronze (`src/moves/kane.js`)**
- **Vibração (`F.knbVib`, 0 a 100, começa em 0)** e **Armadura Abafada (`F.knbMuteT`, 0 a 30)**.
- **Como o Sino ganha Vibração:**
  - **Apanhar (`lost > 0` no `onTick`):** ganha `lost * 0.45` de Vibração (teto +28 num único quadro);
  - **Bloquear golpe (`onDefend` com `r === 'block'`):** ganha **+12 de Vibração** (o golpe inimigo bate no bronze!);
  - **Acertar golpe pesado (`H`, `HF`, `HD`, `HB`, `HU`):** ganha **+8 de Vibração**;
  - **`↓ + especial` (`SD`, Badalada Interna):** Kane bate o badalo no próprio sino — ganha **+28 de Vibração** na hora
    e solta um pulso curto ao redor (32 de dano, recarga 90).
  - Depois de 180 quadros sem ganhar Vibração, o som esmorece devagar (`-4` por segundo).
- **Como a Vibração age:**
  1. **Ressonância (`knbVib >= 30`):** golpes pesados (`H`, `HF`, `HD`, `HB`) que acertam transferem **12 de `knbVib`**
     para os ossos do rival (`modHit` + `onContact`): **+11 de dano extra** e **+3 quadros de `stun`**!
  2. **Sino Dobrado (`knbVib >= 65`):** especiais ofensivos (`SN`, `SF`, `SU`, `JS`) consomem **30 de `knbVib`** para
     disparar junto um **Segundo Harmônico (`PROJ.knbEcho` / onda extra de 18 de dano)** que ecoa logo atrás do golpe!
  3. **Abafar o Sino (`← + especial`, `SB`, recarga 180):** exige `knbVib >= 20` (`canStart` recusa abaixo de 20!).
     Kane espalma a mão pesada na parede do sino, calando toda a `knbVib` de uma vez: **recupera vida igual a
     `Math.round(knbVib * 0.5)`** (até **+50 de HP**, limitado a `hpMax`), ganha armadura durante o movimento e solta
     um deslocamento de ar grave que afasta quem está colado (24 de dano)!
- **HUD:** ícone do sino rachado com anéis acústicos ao lado vibrando em pátina/ouro conforme `knbVib`; rótulo
  `SILÊNCIO`, `VIBRAÇÃO n`, `SINO DOBRADO`, `ABAFADO`.

| comando | golpe | o que faz |
|---|---|---|
| especial (`SN`) | **Onda de Badalo** | Bate no sino disparando um anel acústico vertical de verdigris (`PROJ.knbRing`, 38 de dano; com `knbVib >= 65` sai um 2º anel atrás!) |
| → + especial (`SF`) | **Aríete de Fundição** | Avança segurando a trave-badalo com as duas mãos como aríete de cerco (1 hit de armadura nos quadros 5..12, 50 de dano, empurra longe) |
| ↓ + especial (`SD`) | **Tocar o Bronze** | Bate no próprio sino: pulso sonoro ao redor do corpo (32 de dano) e soma **+28 de Vibração** (recarga 90) |
| ↑ + especial (`SU`) | **Jugo Ascendente** | Anti-aéreo erguendo o sino e o badalo para o alto num estrondo (invulnerável 1..6) |
| ← + especial (`SB`) | **Mão no Bronze** | Exige `knbVib >= 20` (recarga 180). Abafa o sino, convertendo toda a Vibração em até **+50 de vida** + onda curta defensiva |
| ↓ + pesado (`HD`) | **Terremoto de Fundição** | Crava o badalo no chão abrindo onda rasteira (`h: 'low'`, derruba) |
| ← + pesado (`HB`) | **Laçada de Corda** | Enrosca a corda grossa do sino e puxa o rival para perto (`pullTo: 92`) |
| no ar: especial (`JS`) | **Dobrar do Alto** | Dispara onda sonora em diagonal para baixo (`PROJ.knbAirRing`) |
| no ar: ↓ + especial (`JSD`) | **Queda do Sino** | Desce de costas esmagando com o peso do sino de bronze; quica no impacto |
| supremo (`X`) | **Meia-Noite na Fundição** | `CINE.knbBell` (≥ 270 de dano base + até +30 pela Vibração): um sino colossal desce fechando o rival lá dentro e Kane desfere três badaladas monumentais por fora! |

**Dez combos fluidos:** `LC` *Três Badaladas*, `LCF` *Aríete do Templo* (`wb`), `LCD` *Molde de Barro* (`gb`), `LCU`
*Torre Sineira*, `LCB` *Volta do Jugo* (gira o rival pelo jugo dos ombros para o outro lado), `KC` *Passos de Bronze*,
`KCF` *Quebra-Portão* (`wb`), `KCD` *Fundação* (`gb`), `KCU` *Contrapeso*, `KCB` *Pêndulo Largo* (troca de lado).

**Movimento 4.5:** o mais pesado e imponente dos cinco (`weight: 1.65`, `lead: 'chest'`, `follow: 0.85`, `antic: 0.85`,
`snap: 1.15`, `arc: 0.6`, `squash: 0.55`, `over: 0.5`, `hold: 0.5`). O chão treme nos pousos; o sino nas costas atrasa e
passa do ponto! Gestos: `fid.knbSettle` (ajeita o peso do jugo do sino nos ombros), `fid.knbHum` (encosta dois dedos no
sino ouvindo o harmônico).

**Sons (`sfx-kane.js`):** sino grave de templo com parciais reais inarmônicos (hum, prime, tierce, quint, nominal!),
pancada de tora em bronze, abafamento surdo de mão no metal, corda grossa rangendo (`knbBell`, `knbDeep`, `knbRam`,
`knbMute`, `knbEcho`, `knbHeavy`, `knbRope`, `knbXDrop`, `knbXToll`, `knbXCrack`).

---

## 5. `pavio` — Hanabi, a Artífice da Pólvora

- **short** `HANABI` · **glyph** `焔` · **prefixo** `pav` · **arma do rig** `spear` (`spearLen: 108`, `look.drawSpear`:
  tubo-morteiro oco de laca vermelha reforçado com aros de latão e boca enfumaçada!)
- **Conceito.** Mestre fogueteira de festival e artilharia antiga. Ágil, sorridente e audaciosa, luta com um morteiro
  portátil de laca e uma **longa corda de pavio lento** enrolada na cintura — quando ela acende a ponta, a fagulha viva
  corre pela corda rumo à carga de pólvora colorida!
- **Silhueta.** Baixa/média e elétrica (`scale: 0.97`), casaco *happi* curto aberto com abas esvoaçantes (`look.cloth`
  strips com estampa de chama/crisantemo), calça curta com polainas, faixa *hachimaki* com nó longo na cabeça, tubos
  pequenos de fogos nas costas e a **Corda de Pavio (`PhysRope` de 12 nós)** saindo do quadril com uma **estrela de fogo
  chispeando no ponto exato de `F.pavFuse`**!
- **Peças físicas.**
  - Corda de pavio: `PhysRope` de 12 nós com a fagulha acesa caminhando do nó 11 (ponta) até o nó 0 (cintura/morteiro)
    conforme `F.pavFuse` desce de 150 até 0!
  - Abas do *happi* e pontas da faixa da cabeça: dois `strip` em `look.cloth` + cordão curto.
  - Fagulhas de magnésio: `OrbitSwarm` de 6 estrelinhas douradas/coloridas quando o pavio está aceso.
- **Paleta.** Vermelho-laca `#e83845`, carvão de pólvora `#1d1c24`, branco-magnésio `#fff4b8`, sais metálicos:
  **Estrôncio** `#ff3b5c` (rubro), **Cobre** `#2ce8a2` (esmeralda), **Potássio** `#c45cff` (violeta).
  `accent: '#ff4d5e'`, `glowRGB: '255,210,110'`, `smearRGB: '255,77,94'`.

**Mecânica: O Pavio Aceso (`src/moves/pavio.js`)**
- **Pavio (`F.pavLit` = 0 ou 1, `F.pavFuse` = 0 a 150 quadros)** e **Sal Metálico carregado (`F.pavSalt`: `0 = Estrôncio`
  [Rubro], `1 = Cobre` [Esmeralda], `2 = Potássio` [Violeta])**.
- **Acender o Pavio:** quando `F.pavLit === 0` (e fora de `cine`), usar `↓ + especial` (**Riscar Pederneira**) OU acertar
  qualquer especial ofensivo (`SN`, `SF`, `SU`, `JS`, `JSD`) acende o pavio em **`F.pavLit = 1`, `F.pavFuse = 150`**
  (2,5 segundos, evento `pavLight`).
- **A Fagulha Corre (`onTick` em luta fora de `cine`):**
  - Enquanto `F.pavLit === 1`, `F.pavFuse` diminui **1 por quadro**;
  - Cada golpe normal ou de combo de Hanabi que **acerta** o rival abana a brasa e adianta o pavio em **18 quadros**
    (`F.pavFuse = Math.max(0, F.pavFuse - 18)`): quanto mais ela bate, mais rápido chega o estouro!
- **Estouro no Zero (`F.pavFuse <= 0` enquanto `F.pavLit === 1`):** `F.pavLit = 0`;
  - **Se Hanabi NÃO está apanhando** (não está em `hitstun`, `juggle`, `grabbed`, `frozen`, `down`, `ko`) **e** o rival
    está vivo: dispara imediatamente na posição do rival (se `dist <= 380`, ou 220 à frente dela) a explosão de fogos
    **Crisântemo Real (`PROJ.pavBloom`)** na cor de `F.pavSalt`, e avança o sal (`F.pavSalt = (F.pavSalt + 1) % 3`):
    - **0 — Estrôncio (Rubro):** **30 de dano** e lança alto (`kb: [180, -420]`);
    - **1 — Cobre (Esmeralda):** **24 de dano** em raio amplo antiaéreo + empurrão forte;
    - **2 — Potássio (Violeta):** chuva crepitante de **3 estalos rápidos (9+9+10 = 28 de dano)** com **+8 de `bstun`**
      na guarda!
  - **Falha de Pólvora (contra-jogo!):** se o rival a pegou em **`hitstun` ou `juggle`** bem na hora em que `F.pavFuse`
    zera, a carga estoura abafada no cinto dela (`pavMisfire`): ela perde **10 de vida** (piso 1, nunca nocauteia!) e
    solta fumaça sem acertar o rival!
- **Trocar Sal / Beliscar Pavio (`← + especial`, `SB`, recarga 90):**
  - Se o pavio está **apagado (`pavLit === 0`)**: gira o tambor de pólvora trocando `F.pavSalt = (F.pavSalt + 1) % 3` e
    dá um passo curto para trás soltando estalinhos à frente (22 de dano, seguro);
  - Se o pavio está **aceso (`pavLit === 1`)**: corta/apaga a fagulha antes de explodir (`F.pavLit = 0`, `F.pavFuse = 0`),
    ganha **+15 de barra de especial (`F.meter`)** e joga a brasa cortada à frente (28 de dano)!
- **HUD:** desenho curvo do pavio queimando com a estrela chispando na ponta + pílula da cor do Sal atual (`ESTRÔNCIO`,
  `COBRE`, `POTÁSSIO`, `PAVIO ACESO!`, `CRISÂNTEMO!`, `FALHA!`).

| comando | golpe | o que faz |
|---|---|---|
| especial (`SN`) | **Bacamarte de Festa** | Dispara do morteiro uma bomba-estrela (`PROJ.pavStar`, 36 de dano) tingida pela cor de `pavSalt`; se acertar, acende o pavio |
| → + especial (`SF`) | **Foguete de Mão** | Usa o recuo do morteiro para voar rasante para a frente envolta em faíscas (46 de dano, acende o pavio no acerto) |
| ↓ + especial (`SD`) | **Riscar Pederneira** | Bate pederneira no chão soltando leque curto de faíscas baixas (`h: 'low'`, 28 de dano) e **acende o pavio na hora** mesmo sem acertar (se já aceso, adianta 45 quadros!) |
| ↑ + especial (`SU`) | **Subida de Rojão** | Dispara o morteiro para o chão e sobe como rojão girando (anti-aéreo, invulnerável 1..6) |
| ← + especial (`SB`) | **Cortar o Pavio** | Recarga 90. Apagado: cicla o Sal Metálico (`Estrôncio → Cobre → Potássio`) com estalo curto. Aceso: apaga o pavio convertendo em +15 de barra + brasa lançada |
| ↓ + pesado (`HD`) | **Roda Catarina** | Gira o morteiro rente ao chão soltando roda de faíscas (`h: 'low'`, derruba) |
| ← + pesado (`HB`) | **Laço de Estopim** | Enrola a corda de pavio no rival e puxa (`pullTo: 90`) |
| no ar: especial (`JS`) | **Salva Aérea** | Tiro diagonal do morteiro que a impulsiona um pouco para trás no ar (`PROJ.pavAirStar`) |
| no ar: ↓ + especial (`JSD`) | **Morteiro Invertido** | Mergulha cravando a boca do morteiro no chão num estouro que a faz quicar |
| supremo (`X`) | **Grande Festival de Verão** | `CINE.pavFestival` (≥ 265 de dano): dispara o rival para o céu noturno preso num rojão gigante e detona três aberturas colossais de Hanabi (Rubro, Esmeralda e Violeta-Ouro) que iluminam a tela inteira! |

**Dez combos fluidos:** `LC` *Bateria de Três Tiros*, `LCF` *Rastilho Vivo* (`wb`), `LCD` *Estalinhos de Chão* (`gb`),
`LCU` *Rojão Duplo*, `LCB` *Salto de Fumaça* (salta por cima no recuo do tubo e atira das costas), `KC` *Dança do
Festival*, `KCF` *Pólvora Seca* (`wb`), `KCD` *Bomba de Pé* (`gb`), `KCU` *Peônia Alta*, `KCB` *Giro da Roda de Fogo*
(troca de lado).

**Movimento 4.5:** elétrica, leve e saltitante (`weight: 0.82`, `lead: 'foot'`, `follow: 0.75`, `antic: 0.55`,
`snap: 1.55`, `arc: 0.9`, `squash: 0.6`, `over: 0.35`). Todo disparo do morteiro dá um coice nítido no tronco! Gestos:
`fid.pavCheck` (espia dentro da boca do tubo e assopra a fumaça), `fid.pavTwirl` (gira o morteiro sobre o ombro).

**Sons (`sfx-pavio.js`):** chiado contínuo/curto de pavio queimando, assobio de rojão subindo, estouro seco de morteiro,
crepitar agudo de estalinhos (*crackle*), estrondo aberto de crisântemo no céu (`pavHiss`, `pavPop`, `pavMortar`,
`pavWhistle`, `pavBloom`, `pavCrackle`, `pavSnip`, `pavMisfire`, `pavXLaunch`, `pavXSky`, `pavXGrand`).
