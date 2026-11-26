# Crítica de viabilidade e fidelidade: reaper, infernal, exorcist

Crítico técnico das fichas `ficha-reaper.md`, `ficha-infernal.md` e `ficha-exorcist.md` (26/11/2026). Tudo abaixo foi
conferido no código de hoje (`src/engine/`, `src/v4/`, `src/v3/`, `src/moves/common.js`, `src/ai/ai.js`) e nas cópias de
`out/porte45/<id>/antes/`. Unicidade contra o elenco não é assunto deste arquivo. Gravidades: **BLOQUEIA** (a ficha não
pode ir para a fase 1 assim), **AJUSTAR** (corrigir o texto da ficha antes da fase 1), **MENOR** (anotar).

## O que vale para as três (fatos do motor)

- **Ordem de um quadro** (`src/engine/sim.js:190-230`): `fighterStep` do slot 0, depois do slot 1 (`:212-213`),
  `resolvePush`, `chainTether` (é aqui que roda o `onTaut`, `:116`), `solidPush`, `projStep`, `combatStep`, `propsStep`.
  Dentro do `fighterStep` (`src/engine/fighter.js:707-731`): `onTick` → relógios (`sealT--`, `boundT--`, `:716-717`) →
  estado → `afterState` → integração. Em `hitstop`, cinemática e super flash nada disso roda (`sim.js:199-208`).
- **Ordem de um contato** (`src/engine/combat.js:259-269`): `modHit` → `absorbHit` do defensor → `resolveContact` →
  `onContact` → `onDefend`. `canStart` em `fighter.js:174`, `onStart` em `fighter.js:204`, `hitPortal` em
  `combat.js:72-79`. Todos os ganchos citados nas três fichas existem com essas assinaturas.
- **Troca de golpes não é simétrica por slot**: `combatStep` acha os dois acertos e aplica o do slot 0 inteiro (com
  `onContact` e `onDefend`) antes do do slot 1 (`combat.js:289-295`). Quem lê estado próprio no `modHit`/`onContact` vê
  valores diferentes conforme o slot.
- **Supremo**: os eventos `dmg` da cinemática têm dano fixo, não matam e não passam por gancho nenhum
  (`src/engine/cine.js:67-76`); o golpe final é `doHit` direto, sem `modHit`, `onContact` nem `onDefend` (`cine.js:83-93`).
  O único lugar para dano variável e para o "depois" (colher, zerar Pena, argolas em 1) é `CINE.<id>.step(M, A, D, f)`
  (`cine.js:80`). As três fichas descrevem o resultado, mas nenhuma diz que é pelo `step`: **acrescentar essa frase**.
  O `X` de abertura (20) passa pelo `doHit` normal, com escala de combo (`combat.js:155-156`): os totais de 280, 262 e
  264 só valem com o `X` saindo do neutro.
- **`startCine` apaga os projéteis de quem ativou, sem evento** (`cine.js:40`). Interessa à chave do Carcereiro (se
  virar projétil) e aos papéis e à alma do Exorcista.
- **Perfil 4.5** (`src/v4/v45-motion.js:15-36`): as chaves usadas nas três fichas existem (`weight` até 2, `over` até
  0,6, `lead` em `hip/chest/head/hand/foot`, `blend` livre, `air.rise/apex/fall/apexV`, `loco.sway/bob/lean/brake`,
  `idle.breath/shift/alert/fidgets`, `react`, `moves`, `hooks.pre/post/skel/react`). Os ganchos são chamados em
  `src/v4/v45-view.js:202-203`, `:295-299`, `:332`, `:361-362`. Gestos no formato do Kane
  (`src/fighters/draw-kane-motion.js:46`): `{ anim: 'fid.x', every: [a, b] }`.
- **Aparelho**: `PhysRope(n, len, { grav, damp, floor })` com `step(a, b, live)` e `kick` (`src/v4/phys.js:9-55`);
  `OrbitSwarm(n, { radius, flat, speed, hz, zeta })` (`phys.js:57-90`); `VecSpring(n, hz, zeta)` com `kick`, `step`, `x`
  (`src/v4/v45-layers.js:16-27`); `look.cloth` com `cape`, `waist` e `strip` (`bone: [a, b]`) (`src/v3/cloth.js:15-67`);
  `look.attach` (`src/v3/view.js:53`); `look.hudDraw`/`hudLabel` (`src/ui/hud.js`). Armas `scythe`, `chains` e `shakujo`
  existem no rig (`src/engine/rig.js:49`, `:125`).
- **Prefixos**: `cef`/`CEF`, `crc`/`CRC` e `xrc`/`XRC` dão zero em `src`, `tests`, `tools` e `index.html` (busca sem
  diferenciar maiúsculas, por palavra). O único `xrc` é `xrCompatible` em `src/vendor/three.min.js`. **Livres.**
- **Completude comum**: as três têm 49 golpes nomeados (10 de comando + 14 de corpo + 6 aéreos + 9 de etapa 2 + 10 combos
  fluidos), dez combos com coreografia, supremo de 260 ou mais e IA com meta de uso da mecânica. **Nenhuma das três
  prevê o tamanho** (a regra é 160 a 260 KB, `docs/Next-plan.md` B5). Referência medida: Koi 222 KB, Iara 242 KB, Kane
  248 KB.

---

## reaper — Ceifador de Sangue

**Veredito: viável com ajustes.** Nenhum bloqueio. Rig, stats e a pose `ready` batem com o código de hoje, o `hitPortal`
aguenta o alcance variável, e a conta de vida fecha (não se mata, não passa do máximo, não há laço).

Conferido e certo:
- `rig` e `stats` da ficha são, campo a campo, os de `out/porte45/reaper/antes/src/fighters/reaper.js` (`hp 1000`,
  `walkF 272`, `walkB 226`, `run 690`, `jumpV 1350`, `jump2V 1150`, `gravity 3450`, `fallMax 1700`, `maxJumps 2`,
  `airDashes 1`, `weight 1`; `scale 1.04, lw 14, tw 15, hr 21, scythe, spearLen 168`). A `ready` de hoje tem
  `hip [-10, -74]`, `ln 16`, `hd 16`, `fF [36, 0]`, `fB [-40, 0]`, como a ficha promete manter.
- `hitPortal`: o kit de hoje já estica a caixa do corte pela face do atacante (`antes/src/moves/reaper.js:113-119`,
  `cfHitPortal`) e o motor chama o gancho a cada quadro ativo, por caixa (`combat.js:60-79`). Trocar três níveis fixos por
  `round(0,5 × Gume)` não muda nada no motor e é simétrico (espelha pela `A.face`).
- Vida: pagar exige vida ≥ 200 e tira 40, com piso de 160; colher usa `hpMax` (`fighter.js:26`) e a sobra fica no gume;
  as únicas fontes de Gume são o que ele pagou (1 para 1) e 10 a 14% do dano causado. Não há laço de vida.
- `tests/weapon-alignment.test.mjs:42-44, 73` cita `JL`, `LF2`, `HD` e `KB` dele e `tests/view.test.mjs:85` o `SN`, como
  a ficha diz. 17 arquivos de teste usam `'reaper'`.
- "Fica" existe no kit de hoje: Cálice, Colheita, Crescente de Sangue, Gancho da Nuca (`L3`), Roda da Morte, Ceifada que
  quebra a guarda, `cfGrip`, gotas em `OrbitSwarm`, espinhos, cachecol (duas `strip` no `look.cloth`), Passo da Névoa.

Problemas:

1. **AJUSTAR — troca de golpes depende do slot.** Trecho: "Beber: golpe de lâmina que acerta com Gume ≥ 20 soma 10% do
   dano (14% com Gume ≥ 80)" e "Farto (Gume ≥ 80): +6%", junto com "ele leva um golpe: −(0,25 × Gume + 0,10 × dano)".
   Prova: `src/engine/combat.js:289-295`. Numa troca, o Ceifador do slot 0 bebe e depois derrama; o do slot 1 derrama
   antes do próprio `modHit`/`onContact` e pode cair abaixo de 20 ou de 80. O teste "slots 0 e 1" da ficha falha em
   troca. Correção: o `onTick` guarda `F.cefGumeQ = F.cefGume` e os limiares de Farto e de Beber leem essa cópia do
   quadro; o derrame subtrai do valor vivo.
2. **AJUSTAR — "10% do dano" não tem de onde ler o dano real.** Trecho: "soma ao Gume 10% do dano". Prova: o `onContact`
   recebe o golpe, não o dano aplicado (`combat.js:266`); a escala de combo, o contra-golpe e o gelo são calculados
   dentro do `doHit` (`combat.js:153-156`). Com `h.dmg`, no fim de um combo longo (escala 0,3) ele bebe 14% do dano
   nominal, o triplo do real. Correção: no `modHit` guardar `A.cefHp0 = D.hp` e no `onContact` beber sobre
   `A.cefHp0 − D.hp`; dizer na ficha que é dano aplicado.
3. **AJUSTAR — "desenho e caixa coincidem em ±4 u" só vale para corte horizontal.** Trecho: "Lâmina de sangue. Continua
   o crescente além da ponta do aço, com comprimento igual ao alcance extra (teste: desenho e caixa coincidem em ±4 u)".
   Prova: o gancho só devolve caixas, e a de hoje cresce apenas em x, pela face (`antes/src/moves/reaper.js:113-119`); a
   lâmina desenhada segue a ponta, que nos cortes que sobem ou descem (`HU`, `HD`, `JH`, `SU`) não aponta para a frente.
   Correção: ou a extensão segue a direção do último segmento do `seg` (caixa a mais na ponta, calculada no próprio
   `hitPortal`), ou o teste mede só a extensão em x nos cortes horizontais (`L1`, `LF`, `HF`, `SN`, `SB`).
4. **AJUSTAR — Colher e bônus do supremo não passam por `onContact`.** Trecho: "Colher (campo `cefColhe: k` no acerto)...
   Supremo: 100%" e "Total 280, mais `floor(Gume / 6)` no último". Prova: `src/engine/cine.js:67-76` (dano fixo) e
   `:83-93` (final por `doHit` direto). Correção: `CINE.cefSafra.step` soma o bônus no quadro do final (antes do `doHit`,
   com piso de 1 de vida) e colhe; o kit de hoje já usa esse `step` (comentário em `cine.js:79`).
5. **AJUSTAR — sem previsão de tamanho.** Hoje o kit soma 146,5 KB (`antes/src`, nove arquivos). A ficha acrescenta
   `draw-reaper-motion.js`, `fx/reaper-combo.js` e `fx/reaper-cine.js`. Correção: uma linha com o orçamento por arquivo
   (alvo 200 a 230 KB, desenho ≥ 26 KB somando `draw-reaper*.js`).
6. **MENOR — a `hurtStand` também lê os joelhos.** Trecho: "`bodyBox` ... só lê quadril, pescoço, cabeça e pés". Prova:
   `src/moves/common.js:76-83` usa `kF[1]` e `kB[1]` no piso da caixa, e `hurtStand` sai de `C.seed` (`common.js:176`).
   Com os pés em `y = 0` o resultado é o mesmo; basta corrigir a frase. O teste de igualdade exata da ficha continua
   sendo a garantia certa.
7. **MENOR — a lâmina de sangue não alcança parede sólida.** O teste de parede usa só a caixa original do golpe
   (`combat.js:63-64`), antes do `hitPortal`. Anotar em Cuidados (vale contra o gelo e os pilares).
8. **MENOR — vida no gume conta como vida perdida no placar.** `PERFEITO` exige `hp === hpMax` (`sim.js:140`) e o tempo
   esgotado decide por `hp / hpMax` (`sim.js:145`). A IA já colhe com menos de 8 s; falta dizer ao jogador (na `desc` ou
   no HUD `GUME n`) que sangue fora do corpo não vale no relógio.
9. **MENOR — treino.** `trainingRefill` devolve 2% de vida por quadro em neutro (`sim.js:233-242`): no treino pagar é
   de graça. Teste de pagamento tem de rodar com `training: false`.
10. **MENOR — fidelidade: duas saídas sem decisão.** A ficha põe a corrente nas "Decisões", mas joga fora, só na lista
    "Sai", o **Passo da Névoa** (teleporte, `antes/src/moves/reaper-special.js`) e a **Sangria no rival com colheita
    automática**, que é a frase de abertura da `desc` de hoje (`antes/src/fighters/reaper.js`, `CHAR_DEFS.reaper.desc`).
    O B2 permite refazer a mecânica dos seis do motor 4, então não bloqueia; vale uma quinta decisão curta ("some o
    teleporte?").

---

## infernal — Carcereiro do Inferno

**Veredito: viável com ajustes, com um bloqueio de regra.** O motor dá tudo o que a ficha pede (`boundT`/`boundBy`/
`boundLen`, `onTaut`, variantes ocultas, `yank` na IA), mas a regra central "a distância decide se o golpe se defende"
não se sustenta como está escrita, e a medição de tensão falha em dois dos três jeitos de fugir.

Conferido e certo:
- `crcBound` usa campos que existem (`fighter.js:39`); `bind: 600` e o `boundLen` reescrito no `onContact` são o padrão
  de hoje (`combat.js:212-215`; `antes/src/moves/infernal-chain.js:40-49, 78-86`).
- "Golpear o carcereiro solta tudo" é do motor (`sim.js:101-109`). O ricochete de hoje é o da ficha, número por número
  (`infernal-chain.js:25-28, 98-109`: 380, ×0,62, 360, −470).
- Variantes ocultas trocadas no quadro 1 já existem (`src/moves/infernal-special.js:84, 122`, `hidden: true`), e o teste
  do `gate` mostra como contar 49 visíveis mais as ocultas (`tests/gate.test.mjs:54-56`). O `yank` da IA existe
  (`src/ai/ai.js:310`). `airDashes: 0` é aceito (`fighter.js:409, 457`).
- A conta do Tranco fecha: +3,5 no `onTaut`, −1 no `onTick`, 100 em 40 quadros.
- "Fica" existe: gancho e bola (`chains`), molho de chaves no desenho, grilhão, ricochete, os três usos, gancho do
  supremo (`damnHook`). A lanterna **não existe hoje** (nasce nova, como o B3 pede; a ficha não diz que fica).

Problemas:

1. **BLOQUEIA — o carcereiro estica a corrente sozinho, e a Pena nunca é gasta.** Trecho: "com a corrente esticada a
   execução não se bloqueia; com ela frouxa é um golpe comum... Perto, o preso cumpre e defende; longe, o ferro decide",
   "Toda execução acaba a prisão e soma dano por ano de Pena, mas a Pena não é gasta" e "prender e executar na hora rende
   pouco". Prova: quando quem prendeu recua, o motor põe o preso **exatamente** em `boundLen` a cada quadro
   (`sim.js:111-114`), então `|dx| ≥ crcLen − 6` é verdade enquanto ele andar para trás; o recuo rápido dele é de 780 u/s
   (stats da ficha) contra 196 a 280 de caminhada de qualquer rival. Logo, todo `SN` que acerta vira: prende (+1 ano),
   recuo, execução sem defesa. Como a execução não gasta ano e a Pena só desce se o preso cumprir (o que nunca acontece),
   ela sobe a 5 em cinco ganchos e fica: 22 + 64 garantidos por gancho. Não é trava dura (acertá-lo abre, `sim.js:106`),
   mas a escolha "perto ou longe" deixa de ser do preso, que é a frase que define o lutador. Correção (as três juntas):
   (a) "esticada" para efeito de `unblock` exige que **o preso** tenha puxado: `F.crcPuxouT` armado no `onTaut` só quando
   é ele quem se afasta (ver o item 2) e valendo 20 quadros; corrente esticada pelo carcereiro ou pelo Recolher conta
   como frouxa; (b) execução antes de 60 quadros de prisão não soma o ano novo no dano; (c) decidir se a execução gasta
   1 ano (recomendo que sim: aí "prender de novo e encurtar" vira escolha de verdade).
2. **AJUSTAR — a tensão não sobe correndo nem pulando.** Trecho: "Se quem puxa é o preso (`D.vx·side > 60`...)". Prova:
   o motor zera a `vx` do preso em todo quadro esticado (`sim.js:117`); no quadro seguinte a caminhada devolve 70
   (`fighter.js:262`, 4200 × DT), a corrida devolve **60** (`fighter.js:327`, 3600 × DT, que não passa de 60) e o ar uns
   42 (`fighter.js:427`, `airAccel` × DT). Só quem anda leva tranco; quem corre ou pula na ponta da corrente fica lá sem
   custo. Correção: medir intenção, não velocidade: preso em `walk`, `run`, `dash`, `backdash` ou `air` com a direção
   para longe apertada (`held`), ou `D.vx·side > 0` nesses estados.
3. **AJUSTAR — Tranco por `applyContact` dentro do `onTaut` mexe no golpe do próprio carcereiro.** Trecho: "A 100, o
   Tranco: `applyContact` de `CRC_TRANCO`". Prova: `resolveContact` marca `A.hitMask` com o `idx` do golpe
   (`combat.js:272`), o `doHit` liga `A.connected` e `A.confirmed` (`combat.js:162-163`), que abrem a janela de
   cancelamento de um golpe que errou (`fighter.js:498`), e `bounceOff` faz o atacante quicar se estiver num golpe com
   `hitBounce` (`combat.js:246-255, 284`; o kit de hoje tem um, `infernal-special.js:205`). Entra ainda a escala de
   combo e o +20% de contra-golpe (`combat.js:150-156`). Correção: `CRC_TRANCO` com `idx: 30` e `noScale: true`; guardar
   e devolver `hitMask`, `connected` e `confirmed` em volta da chamada; nenhum golpe novo com `hitBounce`; dano descrito
   como "6 + 2·Pena, sem escala".
4. **AJUSTAR — prisão sem teto.** Trecho: "mantém `O.boundT ≥ 3` enquanto `crcPrazo > 0`" e "Atacando, apanhando ou
   esticando, o prazo pára". Prova: hoje o grilhão tem teto de 240 e esticar o gasta em dobro
   (`infernal-chain.js:17, 72-73`); na ficha nada o gasta fora do "cumprir", e o relógio do motor é reposto todo quadro
   (`fighter.js:717`). Um rival que só ataca de longe fica preso o round inteiro. Correção: teto duro por prisão
   (`crcTotalT`, 480 quadros; 600 se trancada); no teto abre sem tirar ano.
5. **AJUSTAR — prender e Recolher teleportam o preso.** Trecho: "`crcLen = 332 − 32·Pena` (300... 172), `O.boundLen =
   crcLen`" com o gancho a 420 u, e "Recolher: tira 56 u de `crcLen`". Prova: o motor corrige a posição num quadro só
   (`sim.js:112-114`). Com Pena 5, um gancho que pega a 420 traz o rival 248 u de uma vez. Correção: no fecho,
   `O.boundLen = max(crcLen, |dx|)` e o `onTick` encurta até `crcLen` a 20 u por quadro; o Recolher idem.
6. **AJUSTAR — Içar: posição escrita no rival depende do slot, e o teto não fecha.** Trecho: "`crcHang = 40 + 8·Pena`,
   rival a `y = −170`" e "nunca passa de 80 quadros", com "as execuções contam um ano a mais (teto de 6 na conta)".
   Prova: `sim.js:212-213` (o gancho do carcereiro roda antes ou depois do passo do rival conforme o slot; é o mesmo
   defeito aberto no A1 do `Next-plan.md` para o `ronin`). 40 + 8 × 6 = 88. Correção: fixar o rival no `onTick` **e** no
   `afterState` (mesmo valor nos dois), teste de posição com os dois slots, e `min(80, ...)` na fórmula.
7. **AJUSTAR — a chave no chão: por onde entra.** Trecho: "`crcKeyX = F.x`, `crcKeyT = 300`... Quem passar a 34 u dela...
   (os dois no mesmo quadro: o mais perto; empate, o rival)". Estado no lutador funciona sem tocar no motor. `props.js`
   **não serve**: só cria objetos do catálogo `STAGE_PROPS`, no começo do round (`src/engine/props.js:17-78, 131-145`), e
   é arquivo do motor. O problema é a simetria: no `onTick` do carcereiro a posição do rival é a do quadro anterior ou a
   deste, conforme o slot (`sim.js:212-213`). Correção: a chave vira `PROJ.crcKey` gerente (`worldOut`, `noClash`,
   `noReflect: true`, `active() { return false; }`, como a alma de hoje em `antes/src/moves/exorcist-spirit.js:85-88`),
   com a coleta no `step` dela: `projStep` roda depois dos dois lutadores (`sim.js:218`), igual nos dois slots. Cuidado:
   o supremo dele apaga a chave sem evento (`cine.js:40`); a rede de segurança devolve a chave ao aro se o projétil
   sumiu.
8. **AJUSTAR — a cópia de "antes" está incompleta.** Trecho: "o `IfRig` e o `draw-ifgear.js` são aposentados". Prova:
   `src/fighters/draw-ifgear.js` existe (16,3 KB) e não está em `out/porte45/infernal/antes/` nem no `LISTA.txt`.
   Correção (coordenador, fase 0): copiar antes da fase 1. De passagem: o desenho de hoje é 15,5 + 16,3 KB, não os
   15 KB da tabela do B1.
9. **AJUSTAR — supremo com margem de 2.** Trecho: "Total 262 + 10·Pena". Prova: 20 do `X` com escala
   (`combat.js:155-156`) + 242 fixos. Com o `X` como quarto acerto de um combo dá 258. Correção: subir um dos golpes
   fixos (por exemplo `crcXGate` 32 → 40) e somar o `10·Pena` e o "Pena 0" no `CINE.crcPerpetua.step`.
10. **AJUSTAR — sem previsão de tamanho.** Hoje: 149,7 KB em `antes/src` mais os 16,3 KB do `draw-ifgear.js`. A ficha
    pede cinco variantes ocultas, chave, Alvará, Içar e HUD de três peças. Correção: orçamento por arquivo, alvo 210 a
    245 KB.
11. **MENOR — a chave cai por mais motivos do que a ficha diz.** Trecho: "se a prisão trancada acabar porque ele foi
    atingido". Prova: `BIND_BREAK` inclui `parried`, `gbreak`, `frozen` e `down` (`sim.js:101`): ter o golpe aparado
    também derruba a chave. Ajustar o texto e o teste.
12. **MENOR — `PhysRope` de comprimento variável.** O comprimento do elo é fixado no construtor (`phys.js:11`); o
    grilhão de 300 a 116 u precisa regravar `rope.seg = crcLen / 27` a cada quadro. Uma linha em Peças físicas.
13. **MENOR — fidelidade: chifres, manto, serra e fogo no chão saem sem decisão própria.** Existem hoje
    (`antes/src/fighters/infernal.js`, `draw-infernal.js`, `moves/infernal-special.js`, `moves/infernal-plus.js`). A
    Decisão 1 fala da cabeça, mas não diz "os chifres somem"; acrescentar ali.

---

## exorcist — Monge Exorcista

**Veredito: viável com ajustes.** Nenhum bloqueio. A alma como entidade já entra hoje pela tabela `PROJ` (é o `exSpirit`),
o selo é campo do motor, o dano de alma à distância tem teto e o Corpo de Luz não deixa o lutador sem saída. O que falta
é acertar quatro frases que o motor não cumpre como estão escritas, e cortar dez linhas.

Conferido e certo:
- Selo: `seal` só se aplica no acerto (`combat.js:210`), trava `special` e `super` (`fighter.js:177`) e desce 1 por
  quadro (`fighter.js:716`). O `HD` sem `special` abre mesmo selado, como a ficha quer.
- A alma de hoje é um projétil gerente (`antes/src/moves/exorcist-spirit.js:85-93`): `noClash`, `noReflect`, dano 0 e
  `active() { return false; }`. É o molde de `xrcAlma` e de `xrcPapel`.
- **Teto do dano de alma**: no papel, três toques de 8 por alma (24, nunca abaixo de 1 de vida) e um Atar de 36 a 66,
  uma alma por vez, recarga de 180 a 300 quadros. Na luz, quatro toques por alma e o quarto fecha a luz. O motor não
  impõe limite nenhum; o teto é todo da ficha, e existe.
- **Corpo de Luz não trava**: o rito do papel não custa argola; o `canStart` só pula o golpe recusado, e com a ordem dos
  slots (`src/moves/common.js:12-25`) `↓ + especial` recusado não vira outro golpe (o `SN` também é recusado); `HD`
  fecha a luz; Bastão Nu deixa todos os golpes. Com 0 argola ele ainda sela, arranca, toca e ata.
- Ordem dos Monges (`docs/plano-versao-final.md:97-103`): túnica cruzada, mangas presas, faixa na cor do elemento,
  mala com física, pés enfaixados e selo nas costas estão na ficha. O §2.1 dizia "entra na aba sem mudar"; o B3 do
  `Next-plan.md` mudou isso e a ficha segue o B3. Já está em `MONGES` e em `temple` (`src/ui/select.js:5, 14`).
- "Fica" existe: `ofuda`, `expel`, `exSpirit`, shakujō, tengai (`antes/src/fighters/draw-exorcist.js`), `封`, argolas
  (hoje `EX_RING_MAX = 3`). Hoje: `scale 1`, `spearLen 186`, `hp 950`; 177,8 KB em `antes/src`.

Problemas:

1. **AJUSTAR — `xrcFerir` está descrito de dois jeitos que não cabem juntos.** Trecho: "`xrcFerir`: ignora guarda, não
   dá `hitstun`, nunca leva a vida abaixo de 1" e, em Cuidados, "passa pelo caminho de dano do motor (modelo: `mglBater`
   em `src/moves/ice.js`), nunca subtrai `hp` direto". Prova: o único caminho de dano do motor é `applyContact`/`doHit`,
   que sempre põe o alvo em `hitstun`, `juggle` ou gelo (`combat.js:179-198`); e o `mglBater` **subtrai `hp` direto**
   (`src/moves/ice.js:120`) e refaz à mão contagem, medidores, `onLethal`, KO, pausa e o evento `hit`
   (`ice.js:116-137`). Correção: escrever "`xrcFerir` refaz o que o `doHit` faz, como o `mglBater`: piso de 1 nos
   toques (e no treino), `comboDmg`, medidores, `onLethal` e KO só no Atar, evento `hit`; **sem** `comboHits++` (senão o
   toque encolhe o combo seguinte do monge) e sem `hitstop` nos toques".
2. **AJUSTAR — `h.box` não existe nos golpes de argola.** Trecho: "no `onTick`: `overlapBox(worldBox(F, h.box), caixa)`".
   Prova: o golpe compilado guarda `h.boxes[k]`, uma lista por quadro ativo; `h.box` só existe em golpe escrito com
   caixa fixa (`src/moves/common.js:129-136`; uso em `combat.js:57-61`). Golpes de bastão usam `seg`. Correção: para cada
   `h` do golpe com `0 ≤ F.mf − h.f < h.n`, testar todas as caixas de `h.boxes[F.mf − h.f]`. E fazer o teste (com reaver,
   atar e relógio) no `step` de `PROJ.xrcAlma`, que roda depois dos dois lutadores (`sim.js:218`): no `onTick` o
   resultado muda um quadro conforme o slot (`sim.js:212-213`).
3. **AJUSTAR — "sem caixa" não é opção de projétil.** Trecho: "`xrcPapel` é gerente (`worldOut`, `noClash`, sem caixa)".
   Prova: sem `box`, todo projétil tem caixa de 60 × 30 (`src/engine/projectile.js:18-23`) e entra no laço de acerto
   (`:130-141`). O que tira do laço é `active() { return false; }` (`:116`). E falta `noReflect: true`: há lutadores que
   varrem os projéteis do rival que não o têm (`src/moves/samael.js:139`, `src/moves/sanctum.js:127`). Correção: as duas
   chaves em `xrcPapel` e `xrcAlma`. Para o talismã lançado: refletido, ele troca de dono (`projectile.js:124`) e
   "colaria" um papel do rival; ou `noReflect` também nele, ou o papel só nasce se o dono for um `exorcist`.
4. **AJUSTAR — "cola onde o voo acaba" e "no máximo 2" não têm gancho pronto.** Trecho: "O talismã que não acerta nem é
   bloqueado cola onde o voo acaba: no chão, ou na parede" e "o terceiro queima o mais velho (nunca o que segura uma
   alma)". Prova: o fim de vida e a saída da arena matam o projétil sem chamar nada do lutador
   (`projectile.js:108-109`), e `def.limit` mata sempre o mais antigo (`:28-31`). Correção: o `step` de `xrcOfuda` cola
   o papel em `P.t === life − 1` ou quando `|P.x| ≥ ARENA.half − ARENA.wallPad`, e se mata; o limite de 2 é feito no
   código do kit, sem `limit`.
5. **AJUSTAR — invulnerabilidade "do tronco para cima" não existe.** Trecho: "`inv` 1–7 do tronco para cima" (`SU`).
   Prova: `mv.inv` liga `F.inv` e o lutador fica sem nenhuma caixa (`fighter.js:490`, `combat.js:27-32`). Correção:
   `inv` de corpo inteiro mais curta (1–5, como os outros dois) ou nenhuma.
6. **AJUSTAR — 260 linhas, teto de 250.** Onde cortar sem perder regra: o parágrafo "Fica do antigo, em espírito"
   (linhas 10 a 13) repete a seção final; a lista de sons (linhas 213 a 215) cabe em duas linhas; a comparação de alturas
   da Ordem (linhas 22 a 26) cabe em uma.
7. **AJUSTAR — sem previsão de tamanho, e é o maior dos três.** Hoje 177,8 KB, dos quais uns 56 KB são aposentados
   (`moves/exorcist-spirit.js`, `fx/exorcist-special.js`, `-spirit.js`, `-plus.js`). A ficha soma três projéteis
   gerentes, um modo inteiro (luz, halo, Bastão Nu), motion, rig e cinemática. Correção: orçamento por arquivo com teto
   de 250 KB; se estourar, o primeiro corte é o Bastão Nu (vira só recarga).
8. **AJUSTAR — supremo com margem de 4.** Trecho: "Total 264". Com o `X` (20) escalado num combo, cai para 260 ou menos
   (`combat.js:155-156`). Subir um golpe fixo e pôr o "+6 por argola" e o "argolas em 1" no `CINE.xrcSeis.step`.
9. **AJUSTAR — o próprio supremo apaga papéis e alma sem aviso.** Prova: `cine.js:40`. A rede de segurança da ficha
   ("alma fora com `M.cine`... volta e zera") só roda quando a cinemática acaba (`sim.js:201`). Correção: `F.xrcHold` é
   conferido contra a existência do projétil em todo `afterState`; sumiu, zera e solta o selo.
10. **MENOR — estado `crouch` não existe.** Trecho: "Rival no chão (`idle`, `walk`, `run`, `crouch`, `block`)". Prova:
    lista de estados em `fighter.js:2-4`. Tirar.
11. **MENOR — `paper: 1` não é opção do tecido.** Trecho: "duas `look.cloth` `strip` com `paper: 1`". Prova: opções
    aceitas em `src/v3/cloth.js:15`; a chave é ignorada. O papel rígido tem de ser desenhado no rig.
12. **MENOR — o `HD` tem três comportamentos num `id` só** (abrir a luz, Bater o Cajado, Recolher a Luz). Dizer que as
    variantes são golpes ocultos trocados no quadro 1, e contar 49 visíveis como o `gate` (`tests/gate.test.mjs:54-56`).
13. **MENOR — o Atar de Luz não custa argola.** Trecho: "a luz fecha e as argolas que sobraram ficam acesas". Com seis
    argolas dá para reabrir e repetir até o tempo gastá-las (uns três ciclos de 76 sem escala). É equilíbrio, não motor:
    sugerir custo de 2 argolas no Atar de Luz.
14. **MENOR — fidelidade: Barreira Sagrada e pilar de luz saem sem decisão.** Existem hoje (`antes/src/moves/
    exorcist-special.js`) e estão só em "Muda". As quatro decisões cobrem corpo, vajra, cor e dano de alma; falta uma
    para "os dois especiais de luz somem e viram o Corpo de Luz".
