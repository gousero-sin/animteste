# Crítica de viabilidade e fidelidade: capoeira, chrono, puppeteer

Conferido em 26/11/2026 contra o código (leitura inteira de `src/engine/sim.js`, `fighter.js`, `combat.js`,
`projectile.js`, `cine.js`, `replay.js`, `src/v4/phys.js`, `v45-motion.js`, `v45-view.js`, `src/v3/view.js`, e trechos
de `v45-layers.js`, `src/v3/cloth.js`, `src/moves/common.js`, `hood.js`, `destiny.js`, `src/ui/select.js`, `hud.js`,
`draw-koi-motion.js` e dos três kits em `out/porte45/<id>/antes/`). Só entra aqui o que foi lido no código.
**Não conferido**: os commits `15e7bad` e `dcc8895` (sem git nesta tarefa), o convívio da ginga com o `FootPlanter`
e custo gráfico.

## O que vale para as três (fatos do motor)

- **Ordem do quadro** (`sim.js:212-222`): passo do slot 0, passo do slot 1, `resolvePush`, `chainTether`,
  `solidPush`, `projStep`, `combatStep`, `histPush`. Dentro do passo (`fighter.js:707-731`): `onTick`, estado (com o
  `script` do golpe, `fighter.js:496`), `afterState`, `integrate`. **Tudo que um roteiro ou `onTick` lê do rival vem
  um quadro mais velho no slot 0 do que no slot 1.** Leitura simétrica só existe em `projStep` e `combatStep`.
- **Nada de gancho de lutador roda em `hitstop`, na cinemática nem no super flash alheio** (`sim.js:199-207`). Na
  cinemática só anda `cineStep`; a vítima só volta ao `fighterStep` depois do golpe final (`cine.js:61-63`).
- **Ganchos**: todos existem com a assinatura que as fichas usam. `onTick`/`afterState` (`fighter.js:711`, `729`),
  `canStart(M, F, id, mv)` (`fighter.js:174`), `onStart(M, F, O, id, mv)` depois de `hitMask = 0` (`fighter.js:201-204`),
  `modHit` → `absorbHit` → contato → `onContact` → `onDefend` (`combat.js:259-269`), `onTaut(M, quemPrendeu, preso,
  lado)` (`sim.js:116`), `aiHook(AI, M, F, O, dist)` (`src/ai/ai.js:238-240`), `onContact` de projétil
  (`projectile.js:137`), `h.onHit` (`combat.js:283`).
- **Aparelho físico**: `PhysRope(n, len, { grav, damp, floor })` com `seg` público e `kick` (`phys.js:9-54`);
  `OrbitSwarm(n, { radius, flat, speed })` (`phys.js:57-89`); `VecSpring(n, hz, zeta)` e `SquashSpring` em
  `src/v4/v45-layers.js:16,31` (só apresentação, com guarda `typeof`); `look.cloth` com `type` `cape`/`waist`/`strip`
  e `bone`, `at`, `cols`, `rows`, `w`, `len`, `flare`, `grav`, `wind`, `back` (`cloth.js:13-15`). Tudo confere.
- **`defineMotion`** (`v45-motion.js:15-35`). Chaves de topo: `weight, snap, antic, over` (teto 0,6), `follow, lead,
  arc, squash, hold, blend, air, loco, idle, react, moves, hooks`. `hooks`: `pre, post, skel, react` (o `skel` existe:
  `v45-view.js:361-362`). **Erros comuns às três fichas (MENOR):** (a) gesto solto não é chave `fid.*`: é
  `idle.fidgets: [{ anim: 'fid.xxx', every: [a, b] }]` (`v45-layers.js:92-108`, modelo em `draw-koi-motion.js`);
  (b) não há chave `run`: a corrida usa `C.runPose` (`src/v2/body.js:418`) e o resto vai no `hooks.pre`; a freada é
  `loco.brake`; (c) o alerta só liga com o rival **atacando** dentro de `dist` (`v45-layers.js:128`), não por
  proximidade; (d) `look.hudDraw` recebe o retângulo do **medidor de especial** (`hud.js:206`), não "sob a barra de
  vida": a ficha deve dizer onde desenha a partir dele.
- **Bônus variável do supremo**: os danos da cena são fixos (`cine.js:69-71`); o bônus (Corda, Malícia, tensão) tem
  de sair no `step` opcional da cena (`cine.js:80`, precedente `nevoa-special.js:234`).
- **Prefixos** (`gng`/`GNG`, `hrs`/`HRS`, `mrn`/`MRN`): busca em `src`, `tests`, `tools`, `index.html` (fora
  `src/vendor`) por início de identificador: **zero** nos três. Sem distinção de caixa, `gng` só aparece no meio de
  `mgnGlow`, `mgnGlintFx`, `mgnGoTo`, `mgnGlide`, `mgnGirder`, `mgnGainShard`, `hulSignGlow`, `ctnSignGeom`; `hrs` e
  `mrn`, em nada. Livres.
- **Tamanho**: nenhuma das três fichas traz previsão em KB (o item pedia 160 a 260). Kits de hoje: capoeira 138 KB,
  chrono 152 KB, puppeteer 174 KB. Referência 4.5: Koi 222 KB, Kane 248 KB. Acrescentar uma linha em cada ficha.
- **Contagem**: as três fecham em 49 golpes nomeados (14 de chão + `HD`, `HB` + 5 especiais + 8 aéreos + 9 de etapa 2
  + 10 combos + `X`), dez combos com coreografia e supremo de 270 a 272.

---

## capoeira — Mestre da Ginga

**Veredito: viável com ajustes.** Um bloqueio (a leitura da finta não é simétrica como está escrita). Ganchos,
aparelho e apoio de mão existem.

1. **BLOQUEIA. A Pergunta lida no roteiro depende do slot.** Ficha (l. 48-53, 83): "No quadro `gngAsk`, o roteiro
   chama `gngLe(M, F, O)`" e "igual nos slots 0 e 1". O roteiro roda dentro do passo do próprio lutador
   (`fighter.js:496`), e o slot 0 anda antes do slot 1 (`sim.js:212-213`). Caso concreto: o rival aperta um chute no
   mesmo quadro em que a finta chega ao `gngAsk`. Capoeira no slot 0 lê o rival ainda parado (`livre`, golpe
   anunciado); no slot 1 lê `attack` com `mf 0` (`aberto`: gasta 30, esquiva e bate 62). Mesmas entradas, resultado
   oposto. No espelho capoeira × capoeira vale o mesmo, e a releitura da Mandinga (quadro 5) repete o problema.
   **Correção** (a mesma que a ficha do chrono já adota): a leitura sai de uma sonda. O golpe-pergunta solta
   `PROJ.gngOlho` pelo `mv.proj` no quadro `gngAsk` (`life: 2`, `noClash`, `noReflect`, `active() → false`); o
   `step` dela roda em `projStep` (`sim.js:218`), depois de os dois andarem, e grava `F.gngLido`. O roteiro troca de
   golpe no quadro `gngAsk + 1` lendo só `F.gngLido`. A Mandinga usa outra sonda no quadro 4 da resposta. Todos os
   tempos da tabela ganham 1 quadro; o teste de simetria tem de incluir "rival muda de estado no quadro da leitura".
2. **AJUSTAR. "Pego na mentira" no `afterState` não tem o dado.** Ficha (l. 75, 82). No acerto o motor já zerou
   `D.mv` (`combat.js:166`), e o `afterState` só roda no quadro seguinte. Use `onDefend` (`combat.js:267`, resultado
   `hit`) com uma marca posta no `onStart` (`F.gngPergAt = F.mvAt`, quadro limite `gngAsk`). E "nunca em cinemática
   alheia" não precisa de código: nenhum gancho roda nela (`sim.js:201`); a rede de `gngEsqT` vai no `onDefend` do
   golpe com `h.cine`.
3. **AJUSTAR. Esquiva de projétil.** Ficha (l. 68-69): "`killProj` só no que um choque mataria, senão passa sem
   dano". Depois de `absorbHit` devolver `true`, o motor já faz `P.hits--`, `hitCD` e mata o projétil de um acerto
   só (`projectile.js:134-138`), com ou sem `noClash`. O que a ficha pode prometer: projétil de um acerto some
   sempre; de vários, perde um e segue. Para golpe de corpo, marcar `A.hitMask` como em `destiny.js:107` (a ficha
   já diz) e **não** pôr `A.connected = true`, senão o rival cancela em cima da esquiva.
4. **AJUSTAR. 57 golpes num elenco que testa 49.** Ficha (l. 62-63, 116). Ids fora das entradas compilam
   (`common.js:142-176`; precedentes `nevoa-special.js:60`, `infernal-special.js:66`), mas os testes de identidade
   do 4.5 pedem `Object.keys(C.moves).length === 49` (`tests/koi.test.mjs:47` e outros) e a lista de golpes mostra
   tudo que não tem `hidden` (`src/ui/movelist.js:103`). As oito `Q**` precisam de `hidden: true`, sem `special`
   (senão entram no selo e no `tier 4`), e o teste deve contar "49 visíveis + 8 ocultos". O `canStart` que recusa
   `Q**` é inofensivo e inútil: não há entrada que as peça (`common.js:12-26`).
5. **AJUSTAR. Fidelidade: quatro trocas de mecânica aprovada fora das "Decisões".** O kit de hoje
   (`antes/src/moves/capoeira.js:19-28`, `desc` em `antes/src/fighters/capoeira.js:14`) tem: finta que lê a guarda e
   solta o **golpe de verdade imbloqueável, com dano cheio**; **três contas** de malícia; **malícia cheia** (três
   contas tornam o próximo especial malicioso); fantasma dourado que completa a ameaça; esquiva do aú que conta. A
   ficha troca por derrubada de 30 a 40, barra de 0 a 100 com custo, tira a malícia cheia, o fantasma e a conta do
   aú, e só lista isso em "O que muda". As decisões 1, 2 e 4 são cosméticas. **Correção:** juntar 1, 2 e 4 numa
   linha e abrir duas decisões: "a resposta à guarda vira derrubada fraca em vez de golpe cheio imbloqueável?" e
   "três contas viram barra de 0 a 100 com custo (some a malícia cheia)?".
6. **MENOR. Apoio de mão.** `hooks.skel(view, F, S, live)` existe e roda depois do amassar e antes das cordas e do
   pano (`v45-view.js:353-363`; `src/v3/view.js:149` contra `159-161`): dreads e fitas seguem a mão corrigida. O
   motor não oferece dois ossos para `S`: a solução do cotovelo é código do kit. Com `live === false` (hitstop) o `x`
   guardado não pode ser regravado. Nos ativos o gancho roda igual; a regra "não prende mão do `seg` ativo" fica a
   cargo do kit, como a ficha diz.
7. **MENOR.** Itens (a) a (d) da seção comum: `fid.gng*` em `idle.fidgets`; corrida por `runPose` mais `hooks.pre`
   (a mão que roça o chão lê `view.m45Gait`, `v45-view.js:131`); `gngAlert` só com o rival atacando; cordão do HUD
   posicionado a partir do medidor.
8. **Cortes para caber em 250 linhas (hoje 262):** lista de sons (l. 202-205, 4 linhas viram 1: os nomes saem do
   prefixo); item "Arquivos" de "O que muda" (l. 249-251, 3 linhas: o conjunto é o do plano §3); "Vizinhos" (l.
   217-224, de 8 para 4: a unicidade é do outro crítico); "Regra da gravidade" (l. 22-23, vira meia linha nas
   peças); decisões 1, 2 e 4 fundidas (ganha 5, gasta 4 com as duas novas). Saldo: cerca de 14 linhas.

**Conferido e certo:** `crossUp(M, F, O, gap, ev)` (`common.js:60`); `startMove` dentro de roteiro; `isBlocking`
(`combat.js:91-95`); `h.h`, `h.grab`, `h.cine` para o filtro da esquiva; `whiffCancel` para a Chamada; `look.idleFn`
existe hoje e sai; nomes que "ficam" (`SN`, `SF`, `SD`, `JS`, `H`, `HF`, `HU`, `K`, `KD`) estão no kit atual.

---

## chrono — Mestre das Horas

**Veredito: viável com ajustes.** A mecânica cabe no motor (o Rebobinar pelo `onContact` do projétil está certo e é
simétrico). Um bloqueio que não é de motor: a tabela de dano está fora da escala do jogo.

1. **BLOQUEIA. Dano dos golpes em um terço da escala.** Ficha (l. 104-112, 120-134): `L1` 5, `L2` 6, `H` 20, `HF` 17,
   `K` 8, especiais de 14 a 34, projétil 22. No kit de hoje `L1` 34, `L2` 38, `H` 96, `HF` 90, `K` 52
   (`antes/src/moves/chrono.js:134-186`); no Koi `L1` 32, `H` 70 (`src/moves/koi.js:261-278`); nas fichas irmãs,
   leve 26 a 40 e pesado 58 a 72. Com `hp 930` e supremo de 270, `L1 › L2 › H` daria 31. O Guardado (teto 45) e o
   supremo estão na escala certa; os 39 golpes de corpo e especiais, não. Os dez combos também não trazem dano nem
   total. **Correção:** refazer a coluna de dano (leve 26 a 40, chute 28 a 46, pesado 58 a 72, especial 40 a 64,
   mostrador 40 a 50) e dar o total de cada combo (120 a 160), antes da aprovação.
2. **AJUSTAR. O anel de vida não é simétrico como a ficha afirma.** Ficha (l. 89-91): "o dano do quadro é aplicado
   depois, no combate, para os dois". Não é sempre: rivais tiram vida no próprio passo (`dream.js:129`, `ice.js:120`,
   `spark.js:136`) e por `applyContact` em roteiro (`shen`, `ink-special`, `infernal-chain`, o próprio boneco das
   Marionetes). Com o `onTick` no começo do passo (`fighter.js:711`), o Mestre no slot 1 grava esse dano um quadro
   antes do que no slot 0, e o Retrocesso lê a "vida de agora" com a mesma defasagem. Além disso o `onTick` anda no
   super flash dele (90 quadros, `sim.js:203-207`) e o `F.hist` não. **Correção:** quem escreve o anel é uma entidade
   `PROJ.hrsRelogio` (`life: 1e9`, `noClash`, `noReflect`, `active() → false`) no `step` dela: `projStep`
   (`sim.js:218`) roda depois dos dois passos e exatamente nos mesmos quadros que o `histPush` (`sim.js:222`). O
   `onTick` só a recria quando falta: round novo (`sim.js:43`) e depois do supremo dele (`cine.js:39` apaga os
   projéteis do atacante). O `SN` usa o Guardado calculado nesse `step` (`F.hrsSaved`), não a vida lida no roteiro.
3. **AJUSTAR. "Zeram na cinemática" e "anel igualado no fim da cena".** Ficha (l. 60, 222). Ganchos não rodam na
   cena (`sim.js:201`) e `projStep` também não; o dano de cena é escrita direta (`cine.js:71`) e o golpe final é
   `doHit` sem `applyContact` (`cine.js:90`): não há `onDefend`. **Correção:** o escritor do item 2 guarda
   `F.hrsLogAt = M.frame`; a vítima volta ao `fighterStep` ainda com `M.cine` ligado (`cine.js:61-63`) e o `onTick`
   marca `F.hrsCineSeen`; na primeira escrita com a marca, o anel inteiro recebe a vida atual e `hrsOffT`,
   `hrsDeadT` e o arrasto zeram. Teste: cena com `final.f` igual a `len`.
4. **AJUSTAR. Suspenso no ar não existe pronto.** Ficha (l. 70-72, 191). A gravidade só some em `cine`, `cineVictim`
   e `grabbed` (`fighter.js:675-681`); `frozen` é o gelo (dano ×1,3 e estilhaço em `combat.js:151-156`, tinta em
   `src/v3/view.js:124-126`). **Correção escrita na ficha:** o acerto do estalo põe o rival em `hitstun` (chão) ou
   `juggle` (ar) com `stun 26`; `PROJ.hrsStop` guarda `x`, `y` e, no `step` (depois do `integrate`), recoloca a
   posição e zera `vx`, `vy` por 26 quadros; a pose `hrsHang` entra por `h.onHit` (`combat.js:283`). Dizer se o
   Suspenso no ar conta `juggle` (hoje contaria: `combat.js:189`).
5. **AJUSTAR. A Hora Parada apaga entidades alheias.** Ficha (l. 72-73): "projétil do rival de 30 de dano ou menos
   [...] se desfaz". Entidade sem `hit` próprio vale o padrão de 40, mas várias têm `hit` baixo e vida longa (o eco
   da Chapeuzinho, `hood.js:262-263`; o boneco `PROJ.mrnDoll` da ficha vizinha). **Correção:** pular `solid`,
   `noClash`, `hold` e `active() === false`, como em `hood.js:286-289`.
6. **AJUSTAR. Abertura do supremo.** Ficha (l. 153-154): "`freeze` 90, ele anda sobre o mundo parado até o alcance e
   o ponteiro desce". No super flash não há `combatStep` (`sim.js:203-207`): acerto com quadro ativo antes do 91
   nunca pega. Ou `X` tem `s ≥ 91`, ou o `freeze` cai para a casa dos 20 (Koi e Kane: `koi-special.js:151`). A
   caminhada é `vel` fixo, não "até o alcance". O bônus de +2 por Corda vai no `step` da cena (seção comum).
7. **AJUSTAR. Fidelidade.** As decisões cobrem o que sai (eco, bronze, areia, Suspensão). Faltam duas notas: (a) a
   decisão 2 deve dizer que o `Next-plan.md` B3 pedia "efeitos de eco (o golpe que se repete)" e areia como opção, ou
   o usuário aprova sem saber que contraria a direção dele; (b) o Retrocesso e o Rebobina, hoje de graça com recarga
   (`cd: 150` e `cd: 240`, `antes/src/moves/chrono-special.js:55,88`), passam a custar 3 e 4 de uma Corda que começa
   em 4: vira decisão própria ou entra na 1.
8. **MENOR.** Itens (a) a (d) da seção comum (`fid.hrs*`, `run`, `brake` solto, alerta, HUD).
9. **MENOR.** Sem previsão de tamanho. 250 linhas: no teto, nada a cortar.

**Conferido e certo:** `F.hist`, `histAt`, `HIST_LEN 90` (`fighter.js:12`, `134-142`), escrito só pelo motor, zerado
a cada round (`sim.js:38`) e cheio ao fim da intro; leitura do caminho do rival no `onContact` de `PROJ.hrsDial`
(`projectile.js:137`) é simétrica; arrasto por entidade tem precedente (`PROJ.chDrag`); `F.hrsLog` como vetor de
inteiros passa no `structuredClone` do replay (`replay.js:24`); cura por escrita em `F.hp` não tem gancho contrário;
arma `clockhand` existe (`rig.js:49`); os nomes que "ficam" estão no kit de hoje (Retrocesso, Passo Adiantado, Passo
no Ar, Queda Cronometrada, Três em Ponto, Tique-Taque, Pêndulo, Volta do Ponteiro, Segundo Perdido, Hora Trocada,
Hora Final). Espelho chrono × chrono: cada um lê o próprio anel e o próprio `hist`; com o item 2 corrigido, simétrico.

---

## puppeteer — Mestre das Marionetes

**Veredito: viável com ajustes.** Nenhum bloqueio: o boneco como entidade com esqueleto no `look.attach` funciona na
partida e no `Puppet`, e a caixa de dano dele tem precedente. Há três ajustes graves no golpe remoto, no fim do fio e
na cinemática.

1. **AJUSTAR (grave). Golpe remoto aplicado no roteiro do mestre.** Ficha (l. 46-49): "o `script` aplica os do boneco
   com caixa no mundo e `applyContact`". Três efeitos, lidos em `combat.js`:
   (a) **direção**: sem `h.dir`, o empurrão é para longe do **mestre** (`combat.js:273`). Em Pinça o rival seria
   jogado para cima do boneco que o acertou. O kit de hoje corrige à mão (`antes/src/moves/puppeteer.js:189-199`); a
   ficha não diz nada. Usar `h.dir = sgn(O.x − P.x)` em `mrnBoxHit`. O `pullTo` mede a distância até o mestre
   (`combat.js:203-207`): no `LB`, `LB2` e `SB` remotos, trocar por velocidade própria em `h.onHit`.
   (b) **slot**: o roteiro do slot 0 roda antes do passo do slot 1 (`sim.js:212-213`). No espelho, dois golpes remotos
   no mesmo quadro não trocam: o do slot 0 entra, tira o rival de `attack` e o outro nunca sai. A Pinça lida ali
   também usa o `O.x` de um quadro atrás no slot 0. **Correção:** o `onStart` agenda o golpe na entidade
   (`P.atk = { id, f0 }`); o `step` de `PROJ.mrnDoll` (`projStep`, depois dos dois passos) testa a caixa, calcula `T`
   e Pinça e chama `applyContact`; o agendamento só é cancelado no `onTick` seguinte do dono, não no mesmo quadro.
   (c) **aparo e contragolpe**: aparar o golpe do boneco atordoa o **mestre** por 34 quadros à distância
   (`combat.js:104-109`) e o contragolpe automático teleporta o rival para as costas do mestre (`combat.js:238`). É
   aceitável como risco, mas tem de estar escrito na ficha e no teste.
2. **AJUSTAR (grave). Fim do fio no `onTick`.** Ficha (l. 54-56, 89). O `onTick` roda antes do movimento do próprio
   quadro (`fighter.js:711` contra `727-730`) e antes do empurrão de corpos e do `chainTether`: o fio passaria do
   limite por um quadro e a correção viria atrasada. Resolver no `step` da entidade (`sim.js:218`). Mais dois
   cuidados do mesmo `step`: a entidade morre se `|x| > ARENA.half + 40` (`projectile.js:109`), então todo
   deslocamento do boneco passa por `clamp` no limite do palco; e ela não anda em `hitstop`, cena nem super flash.
3. **AJUSTAR (grave). Supremo e cinemática.** (a) Ao começar a cena dele, o motor apaga os projéteis não sólidos do
   atacante (`cine.js:39`): o boneco no palco some no quadro 0 de `mrnTitere`. Isso combina com "depois: boneco na
   mão", mas o bônus `floor(T / 5)` (l. 179-180) tem de ser guardado no `modHit` do acerto de abertura
   (`combat.js:261`, antes de `startCine` em `combat.js:285`); no `onContact` a entidade já não existe. (b) "No
   `afterState`, na cinemática alheia, `mrnRemote = 0` e boneco em `sag`" (l. 91): o `afterState` não roda na cena
   (`sim.js:201`). O acerto de abertura do rival passa por `applyContact`: fazer isso no `onDefend` com `hit.cine`.
4. **AJUSTAR. `Puppet` e prévia.** O desenho funciona sem partida: `look.attach(view)` é chamado uma vez por vista
   (`src/v3/view.js:53`), o `step` recebe `(F, T, S, live, shakeX)` (`view.js:160`) e o `Puppet` tem um `F` mínimo,
   sem `hp`, `mv`, `mf`, `ib`, `hist` nem campos `mrn*` (`select.js:30`). Condições a escrever na ficha: ligar a
   vista à entidade só por evento de efeito, como hoje (`pinF`, `antes/src/fighters/draw-puppeteer.js:139-148`);
   nunca procurar em `G.M.projectiles` pelo slot sem conferir `G.M.fighters[slot] === F` (`v45-view.js:87`), porque
   a prévia da seleção roda uma partida de verdade ao lado dos `Puppet` (`select.js:80`); o corpo do boneco estende
   `KairosBody`, cujo `step` lê `F.st` (`src/v4/body.js:39`): passar um `F` de mentira completo; nenhuma classe de
   `src/v4/` citada em arquivo de simulação.
5. **AJUSTAR. Fidelidade: duas saídas fora das "Decisões".** Hoje o golpe do boneco pelas costas é **sempre**
   imbloqueável (`antes/src/moves/puppeteer.js:189-197`, campo `back`); na ficha só com Retesado, Pinça e `mrnHeavy`.
   Hoje o boneco fica 300 quadros e volta sozinho (`PP_DOLL_LEFT`, l. 115 do mesmo arquivo); na ficha é permanente.
   As duas estão só em "Sai". Abrir uma decisão: "a pinça deixa de ser sempre imbloqueável e passa a exigir fio
   retesado?".
6. **AJUSTAR. Tamanho.** Sem previsão. O kit de hoje já tem 174 KB com um boneco sem movimento próprio; a ficha
   soma 24 poses do boneco, `mrnDollStep`, 20 golpes com versão remota e três arquivos novos. Risco real de passar
   de 260 KB (a única exceção registrada é a Chapeuzinho, 283 KB). Pôr meta (até 250 KB) e o que sai primeiro: os
   três gestos do boneco e as variações de "na mão" por estado do mestre.
7. **MENOR. Caixa de dano do boneco.** O padrão citado existe (`hood.js:271-283`): o `step` da entidade lê
   `moveOf(O).hits`, `h.boxes[O.mf − h.f]` e `worldBox`. Limites a registrar: não consome o `hitMask` do rival (o
   mesmo golpe pode pegar boneco e mestre), não vê acerto de roteiro nem projétil, e no espelho o boneco de um nunca
   acerta o do outro.
8. **MENOR. Laço.** `bind`/`bindLen` entram pelo acerto e o motor grava `boundT`, `boundBy`, `boundLen` no preso
   (`combat.js:212-215`, campos em `fighter.js:39`); o `onTaut` devolve `true` para pular o freio (`sim.js:116-117`);
   o laço mede a distância até o **mestre** (`sim.js:111-114`) e solta se ele apanhar (`sim.js:101-106`). Confere com
   a ficha; o acerto do `HB` tem de sair com o mestre como atacante.
9. **MENOR.** Itens (a) a (d) da seção comum; `moves` do perfil é por `id` (não há grupo "regências" nem "chutes").
10. **Cortes para caber em 250 linhas (hoje 281):** a seção "Viabilidade" (l. 94-116, 23 linhas) vira 6: o resto
    está conferido aqui; "Convívio com o Carcereiro" (l. 76-84, 9 linhas) vira 3, porque o motor já separa por
    preso; "Vizinhos" (l. 243-252, de 10 para 4); gestos do boneco e detalhe de "na mão" (l. 208-210, 219-220, menos
    3); lista de sons (menos 2). Saldo: cerca de 34 linhas.

**Conferido e certo:** arma `puppet`, junta `puppet` e parâmetros `pl`/`pa` são do rig (`rig.js:106-109`, `138`);
`hitMask` pode ser mascarado no `onStart`; índices 20 em diante cabem na máscara; `F.confirmed` do acerto remoto
habilita o combo fluido (`fighter.js:507`); `moveK`/`moveT` existem (`fighter.js:43`, `713`); `rope.seg` pode ser
reajustado por quadro; `onTaut` é por lutador e não disputa com o Carcereiro; os itens que "ficam" (`SD` Corpo
Deixado, `SN` Marionete Lançada, `SF` Troca de Lugar, Pinça a Dois Corpos, fio rente ao chão) estão no kit de hoje.
