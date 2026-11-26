# Crítica de viabilidade e fidelidade: `storm`, `lava`, `ninja`

Conferido em 26/11/2026 contra o código da árvore (`src/engine/`, `src/moves/common.js`, `src/v4/`, `src/v3/`,
`src/ai/ai.js`, `tests/`) e contra o kit de hoje em `out/porte45/<id>/antes/`. Os números de caixa, altura e contagem de
golpes saíram da simulação carregada por `tests/harness.mjs` e `tests/final-harness.mjs` (só leitura). Nada além deste
arquivo foi escrito.

**Gravidade.** BLOQUEIA: como está escrito não funciona no motor ou fere regra do plano; a ficha tem de mudar antes da
fase 1. AJUSTAR: funciona, mas a ficha supõe algo que o motor não faz, ou esquece uma consequência; corrigir na revisão
da ficha. MENOR: detalhe de redação ou de número.

## O que vale para as três (conferido uma vez)

- **Ordem dos ganchos** (`src/engine/fighter.js:707-731`): `onTick` (711) → relógios (`cd`, `inv`) → estado (`ST[F.st]`,
  727; no golpe, `F.mf++` na linha 483 e o `script` na 496) → `afterState` (729) → `integrate` (730). Depois, em
  `src/engine/sim.js:212-219`: empurrão, projéteis, combate. **No `onTick` o `F.mf` ainda é o do quadro anterior.** O
  `rlnCommit` do Rōnin, que a ficha da Lava cita como modelo, roda no `afterState` justamente por isso
  (`src/moves/ronin.js:13`, `:99`).
- **Ganchos que existem:** `canStart(M, F, id, mv)` devolve só verdadeiro ou falso (`fighter.js:174`); `onStart`
  (`fighter.js:204`, depois de `hitMask = 0`: mascarar acerto ali funciona, como o Koi em `src/moves/koi.js:180`);
  `modHit`, `absorbHit`, `onContact`, `onDefend` (`src/engine/combat.js:259-269`); os resultados `'armor'` e `'parry'`
  existem (`combat.js:278-280`). O `modHit` roda **antes** de saber se o golpe foi bloqueado e também para projéteis
  (recebe `P`).
- **Simetria de slot.** O slot 0 anda inteiro antes do slot 1 (`sim.js:212-213`). Tudo que lê `O.y`, `O.st` ou `O.mf` num
  quadro exato vê o rival um quadro atrasado no slot 0 e em dia no slot 1. O passado guardado (`histPush`, `sim.js:222`)
  é gravado para os dois no fim do quadro e é igual nos dois slots.
- **Estado próprio não zera sozinho.** `startRound` faz `Object.assign(F, fresh)` (`sim.js:38-39`): campo `F.lnc*`,
  `F.brs*`, `F.nsb*` sobrevive ao round. Só a ficha do Ninja diz como zera (`F.nsbRound !== M.round`); as outras duas
  devem usar o mesmo padrão.
- **Aparelho físico.** `PhysRope(n, len, { grav, damp, floor })` e `OrbitSwarm(n, { radius, flat, speed, hz, zeta })`
  (cada item tem `on`) estão em `src/v4/phys.js:9` e `:57`; `VecSpring(n, hz, zeta)` está em `src/v4/v45-layers.js:16`
  (já usado por `draw-ronin-rig.js`, `draw-nevoa-rig.js`, `draw-ice-rig.js`); `look.cloth` aceita `cape`, `waist` e
  `strip` com `cols`, `rows`, `len`, `tatter`, `bone` (`src/v3/cloth.js:13-15`); `look.attach`, `look.drawSpear`,
  `look.smear`, `look.hudDraw` e `look.hudLabel` existem (`src/v3/view.js:53`, `:196`; `src/fighters/draw.js:829`;
  `src/ui/hud.js:206`, `:216`). `Kairos.grade` aceita nome ou `{ sat, tint, contrast }` (`src/v4/kairos.js:212`). As
  três fichas usam essas APIs do jeito certo.
- **Perfil de movimento.** Todas as chaves usadas cabem no `defineMotion` (`src/v4/v45-motion.js:15-35`): `lead` com
  os cinco valores válidos, `weight` até 2, `over` até 0,6, `snap` até 3, `loco.brake`, `air.*`, `react.*`, `hooks.pre`,
  `post`, `skel`, `react`. Atenção: `breath`, `shift`, `alert` e os gestos ficam **dentro de `idle`**
  (`idle.fidgets: [{ anim, every: [a, b] }]`), não no topo; chave desconhecida só dá aviso.
- **49 golpes.** As três tabelas somam os mesmos 49 ids do Koi e do Kane (30 de base + 19 de sequência). Os dez combos
  fluidos têm coreografia nas três. Os supremos somam 270 nas três (≥ 260).
- **Tamanho.** Nenhuma das três fichas traz previsão de tamanho. Referência medida: Koi 222 KB, Kane 248 KB, Iara
  242 KB, Destiny 239 KB (desenho de 34 a 49 KB). As três têm mais peças que o Koi; o risco é o teto de 260, não o piso.
  **MENOR nas três:** pôr na ficha uma previsão por arquivo.

---

## `storm` — Lança da Tempestade

**Veredito: viável com ajustes.** Nenhum problema bloqueia. A mecânica cabe nos ganchos, o prefixo `lnc`/`LNC` está
livre (zero ocorrências, com ou sem borda de palavra, em `src`, `tests`, `tools` e `index.html`; as 11 ocorrências sem
borda são `rlnC…` do Rōnin) e a promessa de corpo de rival bate com o kit de hoje.

**Corpo de rival de teste (conferido).** Kit de hoje: `rig { scale: 1, weapon: 'spear', spearLen: 210 }` (`hr`, `lw`,
`tw` e `staffMass` no padrão; o padrão de `staffMass` é 0,5, `src/engine/rig.js:17`), `hp 1110`, `weight 1`,
`gravity 3450`, `fallMax 1700`, `jumpV 1490`, `jump2V 1140`, `jumpX 380`, `maxJumps 2`, `airDashes 1`, `walkF 282`,
`walkB 228`, `run 672`, `dashV 1100`, `bdashV 924`; `ready` com `hip [-4, -76]`, `ln 10`, `hd 0`; `guard` com
`hip [-12, -70]`, `ln -2`, `hd 10`. Tudo igual ao que a ficha diz. A caixa de pé de hoje é
`[-24, -178,8, 53,9, 178,8]` e sai só da pose `ready` e do rig (`src/moves/common.js:83-90`, `:176-177`;
`src/fighters/roster.js:16`). 62 arquivos de teste alheios citam `'storm'`.

1. **AJUSTAR — a regra 1 lê o rival ao vivo e muda conforme o slot.** Ficha: "`lncQuemAlto(M, F, O)`, no quadro 18 do
   `SD` e no 12 do `JS` […] `O.y −` altura da caixa de dano de `O` naquele quadro […] mais de 8 u acima". Motor:
   `sim.js:212-213`. Um rival subindo a 1490 u/s anda 25 u por quadro; com limiar de 8 u, o mesmo lance dá raio num slot
   e carga no outro. O mesmo vale para o Espelho ("se ele estiver em janela `lncUp`", que lê `O.mf`). **Correção:** ler a
   altura do rival do passado guardado (`O.hist[O.hist.length - 1].y`, igual nos dois slots) e a altura da caixa por
   estado (`hurtStand`, ou 160 × escala em `juggle`, `combat.js:38`), e dizer isso na ficha; o teste de slots 0 e 1 tem
   de incluir o rival **subindo**, não só parado.
2. **AJUSTAR — a IA de base continua com rota do kit velho.** Ficha: `AI_PLUS.storm` com `plan`, `range`, `keep`, `poke`,
   `antiAir`, `far`, `mid`. Motor: `AI_DATA.storm` mora em `src/ai/ai.js:21-24` (arquivo alheio) com
   `combos: [..., ['L1', 'SD']]`, `punish`, `approach: ['SF']` e `reflect: 'SN'`; `AI_PLUS` só sobrescreve as chaves que
   declara (`ai.js:28`). Sem mexer, a IA fecha combo com o Para-raios de 42 quadros. **Correção:** a ficha lista também
   `combos`, `punish`, `approach` e mantém `reflect: 'SN'` no `AI_PLUS`.
3. **AJUSTAR — "+10 de Carga por projétil rebatido" não tem gancho.** Ficha: `SN` com `reflect: [4, 26]` e "+10 de Carga
   por projétil rebatido". Motor: a reflexão do `mv.reflect` só troca o dono e emite o evento `reflect`
   (`src/engine/projectile.js:118-126`); os eventos são apagados no começo do quadro seguinte (`sim.js:191`), antes do
   `onTick`. **Correção:** fazer a reflexão no próprio `onTick` (como `src/moves/sanctum.js:129`), ou guardar os `id`
   dos projéteis do rival e contar os que mudaram de dono; dizer qual.
4. **AJUSTAR — o que é a cara dele sai sem virar decisão.** Ficha, em "Sai": "a 'velocidade de relâmpago' (investida
   invulnerável que atravessa) […] os relâmpagos arremessados". Kit de hoje: `SF` *Investida Relâmpago* com
   `inv: [7, 15]`, `JS` *Relâmpago Aéreo*, `JSD` *Raio Descendente*, `SB` *Vento Contrário* (rebate e solta rajada).
   As "Decisões" só perguntam do raio que persegue, do rosto, da corrida e do arremesso. **Correção:** quinta decisão:
   "a investida deixa de atravessar e de ser invulnerável, e ele perde todo projétil arremessado".
5. **MENOR — `lncGnd` e `lncUp` no `onTick` estão um quadro adiantados.** Ficha: "Terra (`onTick`, no quadro `lncGnd`)".
   Motor: `fighter.js:711` contra `:483`. **Correção:** tratar no `afterState` ou no `script` do golpe.
6. **MENOR — "caixa de defesa" e "deitada" não existem no motor.** Ficha: "as caixas de pé, de defesa […] e deitada
   […] são idênticas". Motor: fora de golpe a caixa é sempre `hurtStand` (`combat.js:40`); caído é invulnerável
   (`combat.js:25`); `lie` nem está nas poses do kit de hoje. **Correção:** o teste confere `hurtStand`, `R.s`, `weight`,
   `gravity`, `fallMax` e `hp`; é o que decide como ele apanha.
7. **MENOR — "pés acima de 160 u" depende do rival.** O limiar é `332 −` altura de pé: Kane 150, Lança 153, Iara 156,
   Koi 158, Dormam 123, Caranguejo 187 (medido). O teste da ficha ("150 u e 170 u") fica a 0,1 u do limiar contra o
   Kane. **Correção:** fixar o rival do teste (Iara ou Koi) e escrever na `desc` "mais alto que a ponta", sem número.
8. **MENOR — gesto com condição não existe.** Ficha: "`fid.lncBorla` […] só com Carga ≥ 25". Motor: o sorteio dos
   gestos só conhece `anim` e `every` (`src/v4/v45-layers.js:86-107`). **Correção:** o gesto roda sempre e o rig só
   desenha o choque com Carga ≥ 25.
9. **MENOR — freada de 12 quadros.** Motor: o estado `brake` dura no máximo 10 (`fighter.js:334`). Cortar para 10.
10. **MENOR — `LCU` contradiz a regra 2.** Ficha: "Com Carga ≥ 25, um raio fino de cena cai nele no alto (vale como o
    Salto do último acerto)", mas o Salto exige "rival com os pés no chão". **Correção:** dizer que é exceção da regra 1
    (o céu) ou tirar o gasto.

---

## `lava` — Punhos de Lava

**Veredito: viável com ajustes.** Um problema bloqueia (o peso da crosta). O prefixo `brs`/`BRS` está livre (zero
ocorrências, inclusive como pedaço de palavra). O que a ficha diz que fica existe: `SN` e `SF` são agarrões, o `X` é
agarrão com cinemática (`eruption`), há armadura em `H`, `HF`, `HD`, `HB`, `SD`, `SU`, `JSD`, o `SD` é *Chão em Brasa*,
`weaponCfg.lvOwn` é lido em `src/fighters/draw-lava.js:416`, e `tests/crab.test.mjs:129` usa `emberPatch`.

1. **BLOQUEIA — multiplicar `F.vx` no `afterState` não dá −4% por camada na corrida.** Ficha: "Cada camada […] tira 4%
   da velocidade de andar e correr (até −24%): o `afterState` multiplica `F.vx` em `walk` e `run`." Motor: o estado
   acelera **a partir do `vx` já reduzido** (`fighter.js:262`, 70 u/s por quadro no andar; `fighter.js:327`, 60 u/s por
   quadro na corrida). No andar a conta fecha (teto × k). Na corrida, com `run 520`, o ponto de equilíbrio é
   `60·k/(1−k)`: 3 camadas dão 440 (esperado 458), 4 dão 315 (esperado 437), 6 dão **190** (esperado 395), mais lento
   que andar. O teste da própria ficha ("deslocamento em 60 quadros com 0 e com 6 camadas") falha. **Correção:** no
   `afterState`, **limitar** em vez de multiplicar: `F.vx = sgn(F.vx) × min(|F.vx|, teto × (1 − 0,04·n))`; ou usar o
   campo do motor `F.moveK` com `F.moveT` (`fighter.js:43`, `:713`), com `Math.min` para não apagar lentidão posta pelo
   rival.
2. **AJUSTAR — toda cinemática dele apaga as poças.** Ficha: poças duram até 4 s e alimentam o Jorro; `SN`, `SF` e `X`
   são cinemáticas. Motor: `startCine` remove todos os projéteis não sólidos do atacante
   (`src/engine/cine.js:39`). Agarrar, que é o jogo dele, limpa o chão. **Correção:** ou vira regra escrita ("agarrar
   apaga as poças"), ou o `setup` da cinemática (chamado antes do filtro, `cine.js:35`) guarda as poças e o `step`
   (`cine.js:80`) as devolve no quadro 1.
3. **AJUSTAR — a armadura fica acesa depois de aparo e de agarrão.** Ficha: "`F.armorT` só é escrito no `afterState`,
   com `F.st === 'attack'` e golpe com `brsArmor`." Motor: só `ST.attack` e `startMove` zeram `armorT`
   (`fighter.js:492`, `:202`); aparado (`combat.js:105-108`) ou agarrado no meio da janela, ele sai do golpe com
   `armorT = 1` e passa a aguentar golpes em `parried` e `hitstun` (`combat.js:280`). **Correção:** o `afterState` também
   escreve `F.armorT = 0` quando `F.st !== 'attack'`, e relê as camadas **atuais** a cada quadro (não as do começo do
   golpe), para a armadura acabar "no ato".
4. **AJUSTAR — o Abraço em brasa não consegue largar o rival de pé.** Ficha: "Em brasa: […] o rival cai **a 90 dele**,
   de pé"; com crosta, "arremesso longe com `wb`". Motor: o golpe final é um só por `CINE` e sempre põe a vítima em
   `juggle` (`cine.js:82-84`); sem final, o fim da cena também (`cine.js:96`). **Correção:** dois roteiros
   (`brsHug` e `brsHugHot`), escolhidos no `modHit` pelo `h.cine`; no de brasa, `final.f` além de `len` e o `step`, no
   último quadro, põe o rival em `hitstun` no chão (aí a linha 96 não age). Os danos variáveis ("+6·n", "3 queimaduras
   de 8", "+4 por camada" no supremo) também vão no `step`: os eventos `dmg` são fixos (`cine.js:69`).
5. **AJUSTAR — corpo de rival de teste muda e a ficha não avisa.** Ficha: `rig.scale 1.12`, `tw 26`, `hr 21`,
   `hp 1040`, `weight 1.35`, `gravity 3900`. Hoje: `scale 1.1`, `tw 25`, `hr 23`, `hp 1030`, `weight 1.3`,
   `gravity 3800`, caixa de pé `[-27,5, -188,8, 67, 188,8]`. 14 arquivos de teste alheios citam `'lava'`, e
   `tests/motor45.test.mjs:92-94` usa `lava` como exemplo **fora** do 4.5 e como rival dos outros quatro. **Correção:**
   parágrafo igual ao da Lança ("o que muda no corpo") e a nota da integração sobre `motor45.test.mjs`.
6. **AJUSTAR — a armadura condicional é a maior mudança de sensação e não está nas Decisões.** Hoje sete golpes têm
   armadura sempre; na ficha só com 2 ou mais camadas no braço. As quatro decisões cobrem chama, máscara, jogo de longe
   e peso. **Correção:** quinta decisão: "a armadura dos pesados passa a depender da crosta".
7. **MENOR — `canStart` não troca golpe.** Ficha: "`canStart` (o `JS` com 0 camadas na frente troca para a versão
   fraca)". Motor: `fighter.js:174`. **Correção:** marcar no `onStart` e escolher o projétil no `script`.
8. **MENOR — não existe estado `crouch`.** Ficha: "parado (`idle`, `crouch`, `block`)". Motor: lista de estados em
   `fighter.js:2-4`. Tirar `crouch`; decidir se `blockstun` conta.
9. **MENOR — `hits: 0` não vale.** Ficha: "`PROJ.brsPool`: `hits: 0`". Motor: `hits: def.hits || 1`
   (`projectile.js:34`). Quem impede o acerto é o `active()` falso, que a ficha já tem. O limite de três poças pode usar
   `limit: 3` do motor (`projectile.js:28-31`).
10. **MENOR — a Quebra "no `onTick`".** Ver a ordem dos ganchos acima: `brsCommit` no `afterState`, com o `modHit` de
    garantia, como o Rōnin faz de verdade.

---

## `ninja` — Ninja da Sombra

**Veredito: viável com ajustes.** Dois problemas bloqueiam: o prefixo e de onde sai a caixa do `dentro`. O que a ficha
diz que fica existe (`maxJumps 3`, `airDashes 2`, `hp 930` hoje, corrida deitada, selos, a ponta da atadura em corda,
`HOME_STAGE.ninja = 'storm'` em `src/ui/select.js:5`). A conta `nsbPoint`, o `JSD` com teleporte e pouso, o segurar do
`SF` (pelo `charge` do motor, `fighter.js:471-478`), o aparo (`onDefend`, `'parry'`) e a abertura do supremo vinda de
projétil (`combat.js:285` vale para `P`) cabem no motor.

1. **BLOQUEIA — prefixo: trocar para `kge` / `KGE`.** Ficha: "manter `nsb` e `NSB_` e proibir golpe de id `NSB` aqui".
   Código: `NSB` é golpe vivo da Névoa (`src/moves/nevoa-special.js:115`, `:125`; `tests/nevoa.test.mjs:47`, `:335`;
   `tools/scenarios-nevoa.mjs:50`; `docs/COMBOS.md:2643`), e `nsb` aparece como pedaço de palavra em 16 arquivos.
   `kge` tem zero ocorrências em qualquer caixa, inclusive como pedaço de palavra. A regra do plano é prefixo livre em
   minúsculo **e** MAIÚSCULO (`docs/plano-versao-final.md` §1, `docs/Next-plan.md` B1), e o critério "busca pelo prefixo
   não acha nada" passa a depender de lembrar da exceção para sempre. Nada foi escrito ainda: trocar custa zero agora e
   caro depois. **Decisão: `kge`.** Na ficha, todo `nsb*` vira `kge*` e `Next-plan.md` B1 é atualizado pelo coordenador.
2. **BLOQUEIA — a caixa de 24 u não pode vir do `hooks.pre`.** Ficha: "`hooks.pre`: em `dentro`, troca o alvo por
   `nsbFlat` (é dessa pose que sai a caixa de 24 u; teste: caixa e desenho coincidem)". Motor: o perfil de movimento é
   só apresentação e a simulação nunca o carrega (`src/v4/v45-motion.js:1-3`; `tests/harness.mjs:13`); a caixa de quem
   está em golpe vem da **animação do golpe**, quadro a quadro (`src/moves/common.js:157-164`; `combat.js:34-37`). Feito
   como a ficha manda, ele some no desenho e continua com a caixa em pé. **Correção:** `nsbFlat` entra nas chaves da
   `anim` de `SF`, `SD` e `JSD` nos quadros de `dentro`; o `hooks.pre` não troca pose nenhuma. Medido com o rig de hoje:
   deitado com o quadril a −16 a caixa tem 39 u de altura; para chegar perto de 24 o quadril e a cabeça ficam a −4
   (meio corpo abaixo da linha do chão). A ficha deve dar o número da pose.
3. **AJUSTAR — "alto e médio passam, agarrão pega" não é o que as caixas do elenco fazem.** Ficha: "Golpe alto, médio e
   projétil passam por cima; **baixo, golpe de chão e agarrão pegam**." Medido no elenco de hoje: de 3043 acertos de
   chão altos ou médios, 1382 (45%) descem abaixo de 24 u; e de 11 agarrões, **7 não descem** (os três da Lava a −56 e
   −64, `ipu` `SF`, `X` e `HB`, `constantino` `SB`). O motor só testa sobreposição (`combat.js:50-69`); não há como
   declarar "agarrão pega". **Correção:** escrever a regra como geometria ("passa o que não desce abaixo de N u"),
   tirar "agarrão pega" do texto do jogo, e o teste usa golpes reais de `tide`, `koi` e `kane`. Se a resposta por
   agarrão for essencial, a pose do `dentro` precisa ficar mais alta (uns 60 u) e a promessa muda.
4. **AJUSTAR — as versões a seco prometem caixa e movimento que um id só não dá.** Ficha: "mascara os acertos de sombra
   (`hitMask`) e o golpe sai na versão de corpo"; `SD` a seco "só agacha (caixa de agachado)"; `SF` a seco "desliza 140
   agachado". Motor: cada id tem uma animação e uma lista de caixas (`common.js:138-164`); a seco, o `SF` continuaria
   rente ao chão de graça. **Correção:** as versões a seco viram ids extras (como `NSE` e `NVV` da Névoa), trocados
   no quadro 1 por `startMove` no `script` (`src/moves/nevoa-extra.js:42`); isso desfaz o "Nenhum `startMove` em script"
   dos Cuidados, que precisa sair.
5. **AJUSTAR — a Pisada não vê o pulo com golpe.** Ficha: "`O.st === 'land'` vindo de `air`, não de golpe levado".
   Motor: quem pousa no meio de um golpe aéreo vem de `attack` (`fighter.js:628-636`), e é assim que quase todo mundo
   cai em cima de alguém. Além disso o `onTick` do slot 0 vê o pouso um quadro depois do slot 1 (`sim.js:212-213`).
   **Correção:** vale `land` vindo de `air`, `airdash` ou de `attack` com golpe aéreo; comparar com o estado do quadro
   anterior tirado do próprio registro (`F.nsbOSt`) e a posição de `O.hist`, para os dois slots verem o mesmo quadro.
6. **AJUSTAR — a segunda caixa do supremo não diz como existe.** Ficha: abertura `X` "com **duas caixas**: junto do
   corpo (até 120) e no ponto da sombra (`S` ±40)". Motor: caixa de golpe é fixa no referencial do corpo
   (`common.js:122-136`); um ponto que anda pede projétil com `hit.cine` (`combat.js:285`) ou `hitPortal`
   (`combat.js:72-79`), que não está na lista de ganchos da ficha. **Correção:** dizer "projétil `…XFang` em `S`, com
   `cine`", e testar a cinemática começando a 500 u do corpo.
7. **AJUSTAR — rivais de teste e projétil usado por teste alheio.** Ficha: `scale 0.92`, `hr 20`, `hp 900`,
   `weight 0.88` (hoje 0,94, 21, 930, 0,9; caixa de pé de 154 u), e `PROJ.kunai` some. 11 arquivos de teste alheios
   citam `'ninja'`, `tests/motor3-hooks.test.mjs:104-121` usa `PROJ.kunai`, e `src/ui/select.js:81` usa o ninja como
   rival da vitrine de todos. **Correção:** anotar para a integração, como a Lança fez.
8. **MENOR — `cd: 90` no `SB` mata o comando.** Ficha: "`cd` 90" e, adiante, "nenhum comando morre". Motor: golpe em
   recarga não sai (`fighter.js:173`). Usar só `F.nsbNailCd` e a versão a seco.
9. **MENOR — o segurar do `SF` pelo `charge` dá +20% de dano.** Motor: `combat.js:46`. Declarar `min` maior que `max`
   (nível 1 nunca acontece) e gastar o Breu no `onTick`, porque o `script` não roda enquanto segura (`fighter.js:477`).
10. **MENOR — o kit de hoje tem 51 golpes.** Saem `L3` (terceiro leve) e `SD2` (o revés da Substituição) sem estarem
    em "Sai". Acrescentar.
11. **MENOR — `JSD`: "pousa no quadro seguinte".** Com `F.y = −2` e `F.vy = 1200` ele pousa no **mesmo** quadro
    (`fighter.js:683-688`). Só acertar o texto e o teste.
