# Crítica independente: ficha do Constantino (`trq`, refeito no 4.5)

**Veredito em cinco linhas.**
1. **Viável sem tocar em `src/engine/`, `src/v4/`, `src/rules/`, `src/ai/` nem `src/ui/`.** Todos os ganchos que a ficha cita existem com as assinaturas que ela usa. Os números batem: vida 980 é a mediana do elenco e os 29 golpes de corpo ficam a −0,1% dela. O supremo dá 290, ou 276 com o `X` no fim de um combo. Mas a ficha só vai para a construção depois de 10 ajustes.
2. **No motor, dois pontos quebram o jogo se forem escritos ao pé da letra.** O golpe devolvido sem `HIT_DEFAULTS` gera `NaN` na pausa de impacto e `TypeError` contra rival no ar. A recarga do `SB` é gravada no início do golpe, então o reflexo trava depois de toda frase com RETRO. Fora isso, os projéteis postos precisam de `noReflect`/`noClash`, e o "apagar tiro" precisa de filtro.
3. **A gramática matéria × ordem é própria** e passa contra o Traço, o Azougue, o Kane, a Chapeuzinho, a Raposa e a Magistrada. O que colide é o que está em volta dela. O RETRO seria o sétimo ← + especial da aba MERGIES que come golpe. O `HB` repete a algema da Decker, da mesma aba. As mãos de fumaça e o Sal nos Olhos (`noTurnT`) já são da Cerração, em obra desde hoje.
4. **O arquétipo do ocultista trapaceiro está inteiro, e são 22 magias com forma e som próprios.** Mas as 13 frases são ocultas, a lista de golpes as esconde e as descrições passam de duas linhas: assim o "mais magias" não chega à mão do jogador. Além disso, nome + figurino completo + enredo do supremo reproduzem um personagem protegido; isso é decisão do usuário.
5. **Contagem: 10 AJUSTAR, 14 MENOR e 7 OK.** Nenhum item bloqueia: todo AJUSTAR se resolve no texto da ficha, sem mudar a mecânica central.

Tudo foi conferido no código de hoje (5/12/2026). Os scripts de medição estão em `out/refeitos/constantino/critica/`:
- `mediana.mjs`: vida, dano e stats contra os 54 lutadores carregados.
- `nomes.mjs`: os 64 nomes da ficha contra todos os `name:` de `src/moves`.
- `descs.mjs`: comprimento das descrições, golpes ocultos e o `SB` da aba MERGIES.

## Fatos do motor que a crítica usa

- **Ordem do quadro** (`src/engine/sim.js:212-222`): passo do slot 0 → passo do slot 1 → empurrões → `projStep` → `combatStep` → `histPush` dos dois. Duas consequências:
  - `histAt(O, 0)` lido no passo do Constantino é o fim do quadro anterior nos dois slots.
  - O `step` dos projéteis roda depois dos dois lutadores.
- **Ordem do contato** (`src/engine/combat.js:259-268`): `modHit` do atacante → `absorbHit(M, D, A, hit, p, P)` do defensor → `resolveContact` → `onContact` → `onDefend(M, D, A, r, hit, p, P)`. O `absorbHit` vale também para projétil (`P` preenchido).
- **`startMove`** (`src/engine/fighter.js:193-210`):
  - grava `F.cd[id]` (`:203`) **antes** do `onStart` (`:204`);
  - zera `hitMask`/`connected`;
  - empilha o id em `F.str`.
- **`moveInput`** (`fighter.js:172-177`) testa, nesta ordem: `lockHandT` (regex `^(J?[LHS])`, `:11`), `cd`, `canStart` e selo.
- **Cancelamento** (`fighter.js:222`) recusa todo id que já está em `F.str`: não há laço matéria › matéria › matéria.
- **Supremo:**
  - Eventos `dmg` com dano fixo e piso de 1 (`src/engine/cine.js:67-76`).
  - `S.step(M, A, D, f)` antes do golpe final (`:80`).
  - Golpe final com `HIT_DEFAULTS` e `noScale` (`:82`).
  - `startCine` apaga os projéteis não sólidos de quem ativou (`:39`).
  - O `X` de abertura passa pela escala de combo (`combat.js:155`).

---

## Viabilidade no motor

1. **AJUSTAR: os golpes montados em tempo de execução não têm os campos que o `doHit` lê.**
   - **Trechos:** "`volta = { idx: 29, dmg: min(hit.dmg, 70) + 12, stun: max(hit.stun, 24), kb: [|hit.kb[0]|, 0], h: hit.h, noScale: true }`" e, no Sem Volta, "leva 26, `stun` 24 e é jogado 160 para o Constantino".
   - **Prova.**
     - O `doHit` faz `M.hitstop = Math.max(M.hitstop, h.stop + …)` (`combat.js:216`). Sem `stop`, o resultado é `NaN`, e daí em diante `M.hitstop > 0` é sempre falso (`sim.js:199`) e `Math.max` com `NaN` continua `NaN`: a partida perde toda pausa de impacto até o round acabar.
     - Rival no ar (pulo com chute refletido): `kb = airborne ? h.akb : h.kb` (`combat.js:185`) com `akb` ausente dá `TypeError` e a simulação para.
     - No Sem Volta, o empurrão sai de `h.dir || sgn(P.vx || P.face)` (`combat.js:273`). A marca tem `vx` 0 e `face` igual à do Constantino quando ela nasceu (`src/engine/projectile.js:33`): o rival seria jogado **para longe** dele, o contrário do que a ficha pede.
   - **Correção.**
     - Montar as duas como constantes, uma vez, no molde de `cine.js:82` / `projHit` (`projectile.js:12-14`): `Object.assign({}, HIT_DEFAULTS, { idx: 29, …, akb: [x, −300], stop: 8, bstun: 12, fx: 'trqVolta', sfx: … })`.
     - Por contato, copiar só `dmg`, `stun` e `h`.
     - No Sem Volta, passar `P` (a marca) ao `applyContact` e um `dir` explícito para o lado do Constantino.

2. **AJUSTAR: a recarga e a cobrança precisam morar no script do quadro 1.**
   - **Trechos:** "o `script` da ordem, no quadro 1, troca o golpe pelo oculto da frase com `startMove(M, F, id, 0)`", "`cd` 90" no `SB` e "a que fecha frase custa 18 em vez disso".
   - **Prova.**
     - O `startMove` do `SB` grava `F.cd.SB = 90` no quadro 0 (`fighter.js:203`). IGNIS › RETRO, SAL › RETRO, FUMUS › RETRO, AQUA › RETRO e VADE › RETRO deixariam o reflexo travado por 1,5 s, embora o RETRO não tenha saído.
     - O `startMove` da frase chama o `onStart` de novo (`:204`). Se o cigarro for cobrado no `onStart`, a frase cobra 12 + 18.
     - O `canStart` só recusa (`:174`): não serve para o "Cadê o Fogo?".
   - **Correção.**
     - Tirar o `cd` do objeto `SB`.
     - O script do quadro 1 decide entre frase, ordem sozinha e `SNF`, cobra **uma vez** e só então grava `F.cd.SB = 90`, apenas quando sai o RETRO sozinho.
     - Escrever isso na ficha e testar "frase com RETRO não põe o reflexo em recarga".

3. **AJUSTAR: projéteis postos e marcas precisam de `noReflect`/`noClash`, e o "apagar tiro" precisa de filtro.**
   - **Trechos:** "projéteis de verdade com aviso de 12 a 24 quadros", "`trqOnda` … `pierce`; apaga no `step` o tiro do rival que tocar" e "`trqLinha`: tiro do rival que entra na faixa até 220 u de altura morre (`killProj`)".
   - **Prova.**
     - O reflexo genérico (`projectile.js:118-129`) pega qualquer projétil sem `noReflect` dentro da `reflectBox` de quem está em golpe com `reflect`. Isso inclui Lança, Sanctum, Magnus, Dormam e Vitra (`storm-special.js:54`, `sanctum-special.js:178`, `magnus-special.js:172`, `dormam-special.js:116`, `vitra-special.js:133`). A Coluna de Fogo posta **sob** o rival cai dentro dessa caixa: troca de dono e o `P.t` volta a 8.
     - O choque entre projéteis (`projectile.js:144-156`) **não olha `active`**: um tiro do rival que nasce sobre o anel de aviso mata os dois. Atirar desfaria toda frase posta.
     - `pierce` só vale contra bloqueio (`projectile.js:138`): a Onda Benta morre no primeiro choque genérico se o tiro do rival andar depois do `step` dela.
     - Apagar sem filtro mata gerentes alheios. A alma do Exorcista já é `solid` (`src/moves/exorcist.js:150`), mas os talismãs são tiros (`:168-177`), e kits futuros podem ter gerentes ativos.
   - **Correção.**
     - `noReflect: true` em todos os `trq*`.
     - `noClash: true` nos postos (no aviso e no golpe) e na Onda, que apaga por conta própria.
     - Filtro de quem pode morrer, no molde `gngTiroVem` (`src/moves/capoeira.js:96-104`, LIÇÕES §2): `P.owner === rival && !P.dead && !P.hold && !def.solid && !def.noClash && (!def.active || def.active(P))`.

4. **AJUSTAR: a IA reflete sem atraso de reação, e `plan: 'zone'` não existe.**
   - **Trechos:** "Rival atacando ao alcance, ainda no preparo, sem agarrão: `SB`" (no `trqAiHook`) e "`plan: 'zone'`".
   - **Prova.**
     - O `aiHook` roda (`src/ai/ai.js:238`) **antes** do bloco de defesa, que lê o rival com o atraso do nível (`Od`, `:162`, `:252`). Lendo `O` direto, a CPU do nível 1 reagiria no mesmo quadro, abaixo do piso `AI_REACT_MIN = 4` (`:35`).
     - O `ai.js` só conhece `'zoner'`, `'poke'`, `'rush'` e `'grappler'` (`:381-410`). Com `'zone'`, a CPU perde o recuo, o `keep` e o peso do `far`.
   - **Correção.**
     - O reflexo sai pelo canal com atraso que já existe: `dodge: 'SB'`, `dodgeIf: (F, O) => !F.trqWord && F.trqCig >= 10 && !moveOf(O).hits.some(h => h.grab)`, `dodgeK` ≈ 0,35 (`ai.js:266`). O gancho fica só com palavra, frase e cigarro.
     - `plan: 'zoner'` (ou `'poke'`).

## Unicidade

5. **AJUSTAR: o RETRO seria o sétimo ← + especial da aba MERGIES que come golpe.**
   - **Trecho:** "Do quadro 5 ao 28 do `SB`, o `absorbHit` … pega o golpe de corpo … e o devolve".
   - **Prova.** Os sete vizinhos de aba (`src/ui/select.js:18`) têm `SB` defensivo, seis deles por `absorbHit` com o mesmo filtro `unblock || cine || grab` e o mesmo corpo (`A.hitMask |= …; A.connected = true; A.vx = −dir · k`):

     | lutador | `SB` | evidência |
     |---|---|---|
     | Destiny | Balança de Maat | `destiny.js:102-107` |
     | Sanctum | Manto Protetor | `sanctum.js:121-140` |
     | Samael | Manto de Asas | `samael.js:110-128` |
     | Dormam | Compressão Planar | `dormam.js:165-172` |
     | Decker | Recuo e Recarga: guarda de corpo nos quadros 3–13 | `decker.js:154-166` |
     | Magnus | Escudo de Campo Polar | `magnus.js:57-63` |

     "Devolver o dano" é a única diferença, e ela não aparece na mão: o jogador aperta ← + especial, o rival bate e é empurrado, como nos outros seis.
   - **Correção (recomendo a primeira):**
     - **(a) RETRO sozinho vira maldição, não guarda.** A brasa risca um sigilo de volta no rival a até 160 u (acerto de 10, sem dano relevante). Por 150 quadros, o primeiro golpe de corpo **que o rival acertar ou que for bloqueado pelo Constantino** volta para ele: `min(dano, 60) + 12`, aplicado no `onDefend` do Constantino. Ele ainda leva o golpe. É "quem bate, leva" ao pé da letra, sem janela de guarda nem `absorbHit`, e sem vizinho.
     - **(b)** Manter a guarda, mas como `counterStay` (molde `zui-special.js:219` e `nevoa-special.js:115`): no toque, sai um golpe dele (o sigilo na cara). Ainda é contra-golpe, mas não é mais "comer golpe" no `SB`.

6. **AJUSTAR: Os Que Ficaram é a algema da Decker, e trava como o selo do Exorcista.**
   - **Trecho:** "no `onContact`: `lockHandT` 72, `moveK` 0,7 por 72", e a `desc`: "nada de mão nem especial".
   - **Prova.**
     - Decker, mesma aba: `SF` Abordagem e Algema, `D.lockHandT = 48` (`decker-special.js:93`), e `SD` Lanterna Tática, `D.moveT = 65` (`:114`).
     - O `lockHandT` tira golpe de mão **e especial** (`fighter.js:11, 172`). O selo do Exorcista tira especial e supremo (`:177`), e é a mecânica de assinatura dele (`exorcist-special.js:84-95`).
     - O `KCB` (Os Amigos Seguram) repete a mesma imagem dos fantasmas segurando os braços.
   - **Correção.**
     - O `HB` fica sem trava e sem lentidão: os três fantasmas seguram o rival onde ele está, num acerto de longe com `stun` 40 e `kb [0, 0]`. A presença dos fantasmas é a assinatura.
     - Se quiser recurso de motor, o único livre e temático é segurar pelo pano: `pullTo` curto para o lado **dos fantasmas** (atrás do rival), não para o Constantino.
     - No `KCB`, os fantasmas fazem outra coisa: por exemplo, um tropeço pelas canelas.

7. **AJUSTAR: a fumaça em mãos e o Sal nos Olhos são da Cerração, em obra desde hoje.**
   - **Trechos:**
     - FUMUS: Mão Rasteira ("mão cinza-azul de dedos compridos"), Pela Gola ("punho de fumaça"), Puxão de Fumaça ("mão atrás do rival … agarra as costas; … `pullTo` 64").
     - `LC`: Fumaça na Cara ("a fumaça fecha num punho").
     - `SD`: "por um tempo o rival não se vira sozinho" (`noTurnT` 80).
   - **Prova.**
     - A Cerração (`docs/plano-monges-feiticeiros.md:15, 60`), "mãos, serpentes e garças de névoa", já tem:
       - `SN` Mão da Cerração (`src/moves/cerracao-special.js:73`);
       - `HB` A Mão que Puxa, com `pullTo: 90` (`:139-145`);
       - Mãos do Incenso (`cerracao-plus.js:132`), Mil Mãos (`cerracao-combos.js:362`) e Passo de Fumaça.
     - A mecânica dela inclui o PERDIDO: `noTurnT` no rival (`cerracao.js:14-16, 171`). A Chapeuzinho também usa `noTurnT` (`hood-combos.js:344`).
     - A ficha só se separou do `nevoa` antigo ("a fumaça vira mão, não ele"), que hoje é a Cerração.
   - **Correção.**
     - FUMUS vira **anéis de fumaça**, o truque de quem fuma e que ninguém usa:
       - **VADE:** anel que rola rente ao chão e derruba.
       - **SURGE:** anel que desce pela cabeça e aperta na gola.
       - **RETRO:** laço de fumaça atrás do rival que o puxa pelas costas.
       - **`LC`:** um anel na cara, não um punho.
     - Cor de tabaco morno (por volta de `#a39a88`), longe do cinza-azul frio da névoa.
     - O Sal nos Olhos perde o `noTurnT`: fica um acerto com `stun` 30 e a reação `trqCego`, só de desenho.

## Fidelidade e leitura

8. **AJUSTAR: as 13 frases não chegam à mão do jogador.**
   - **Trechos:** "13 frases, ocultos `SIV` … `SVR`", a `desc` do lutador (358 caracteres) e a de VADE (188).
   - **Prova.**
     - A lista de golpes esconde todo `hidden` (`src/ui/movelist.js:103`).
     - A `desc` do lutador é cortada em duas linhas (`:287`; três no retrato), e a de golpe também (`:409`).
     - A `desc` da ficha seria a segunda maior do elenco: a maior é a do ShenHuan, com 481, e a mediana é 218 (`descs.mjs`).
     - As `desc` de SURGE e RETRO não dão nome a nenhuma frase ("Depois de uma matéria, ela sobe debaixo do rival").
     - Hoje o máximo de ocultos num lutador é 8, no Mestre da Ginga; aqui seriam 14.
   - **Correção.**
     - `desc` do lutador com no máximo uns 200 caracteres, só a regra: "Cada especial é uma palavra em latim. IGNIS, SAL, FUMUS e AQUA dizem com o quê; VADE, SURGE e RETRO, para onde. Duas em seguida fazem outro feitiço. Tudo queima o cigarro."
     - Cada ordem cita as quatro saídas pelo nome, em duas linhas. Por exemplo, SURGE: "Braço do demônio. Depois de IGNIS: coluna de fogo; SAL: sal nos joelhos; FUMUS: anel na gola; AQUA: gêiser."
     - **Ensinar no próprio palco:** com uma matéria no ar, cada uma das três setinhas sobre a cabeça leva o ícone do que aquela ordem faria. O HUD já desenha as setinhas, então custa um ícone por seta, e o jogador aprende as 12 frases jogando.

9. **AJUSTAR: o `accent` e o brilho são os do Samael, na mesma aba.**
   - **Trecho:** "`accent: '#f0d58a'` …, `glowRGB: '255,214,140'`".
   - **Prova.** O Samael usa `accent '#f5d26a'` e `glowRGB '255,224,132'` (`src/fighters/samael.js:78`). A diferença é de 5, 3 e 32 nos canais e de até 10 no brilho. O cartão, o HUD e as faíscas dos dois sairiam iguais. A Destiny (`#f2c33a`) e o Sanctum (`#f5a623`) também são ouro.
   - **Correção.**
     - `accent` em branco de giz (por volta de `#e6dfcc`) e `glowRGB` da brasa (`255,138,42`).
     - O giz-ouro fica só nos traços dos sigilos.
     - Conferir lado a lado com o Samael na seleção.

10. **AJUSTAR: "mais fiel" está chegando a cópia de um personagem protegido.**
    - **Trechos:** o nome mantido ("Ficam o `id`, o nome"), a silhueta inteira (sobretudo bege, tufo loiro, gravata frouxa, cigarro) e o supremo "A Alma Vendida Três Vezes" (três demônios cobram a mesma alma e brigam entre si).
    - **Prova.**
      - A ficha cumpre "nenhum nome registrado" nos 64 nomes de golpe (`nomes.mjs` não acha nenhum título de obra).
      - Mas o nome do lutador é a forma em português do nome do personagem.
      - O figurino é a marca visual dele, peça por peça.
      - O enredo do supremo é o mote de um arco conhecido dos quadrinhos.
      - Somados, os três fazem do lutador o personagem, não um ocultista de beco inspirado no gênero.
    - **Correção.**
      - Manter o arquétipo: o trapaceiro de sobretudo, latim, sal, giz, água benta, fantasmas.
      - Dar a ele pelo menos dois traços próprios, que não venham da obra. Exemplos: um caderno de recibos onde anota as dívidas dos demônios; o isqueiro de latão com uma gravação dele; outra cor de cabelo.
      - Trocar o enredo do supremo por um golpe de vigarista original. Por exemplo, ele convence três credores de que a alma que eles vieram cobrar é a do rival.
      - O nome vai para o usuário (pergunta 1).

## Números e jogo

11. **MENOR: a palavra no ar sequestra as duas defesas.**
    - **Trechos:** "Qualquer outra sequência só troca a palavra no ar", "Combos fluidos deixam uma matéria no ar, de graça" e `SU` com "`inv` 1–6".
    - **Prova.**
      - Com uma matéria no ar, ← + especial vira a frase com RETRO e ↑ + especial vira a frase com SURGE (14 de preparo e 16 a 24 de aviso).
      - Isso vale também para a matéria dada de graça pelo combo, que dura justamente o levantar do rival. O reflexo e o anti-aéreo invulnerável somem por 80 quadros.
      - A IA também cai nisso: `antiAir` inclui `SU` (`ai.js:313-315`).
    - **Correção.** Ou aceitar e dizer na `desc` do SURGE, ou dar um jeito de calar a palavra: segurar defesa por 10 quadros apaga a palavra no ar. É estado próprio, então fica simétrico. Na IA, `SU` como anti-aéreo só sem palavra no ar.

12. **MENOR: o reflexo como está paga mais que qualquer defesa do jogo.**
    - **Trechos:** "guarda 5–28", "`min(dano, 70) + 12`" e "`cancel: ['S', 'X']`".
    - **Prova.**
      - São 24 quadros de janela, contra 7 do aparo (`PARRY_WIN`, `fighter.js:9`) e 11 da guarda da Decker (`decker.js:157`).
      - Devolve até 82, e o cancelamento em `X` leva a 290.
    - **Correção.** Se o item 5(b) for o escolhido:
      - janela 6–17;
      - teto 60 + 12;
      - `cancel: ['S']` só.

      No 5(a) o problema some.

13. **MENOR: o relógio queima demais o cigarro; o momento de acender é um risco justo.**
    - **Trecho:** "queima 1 a cada 24 quadros".
    - **Prova.**
      - Um round de 99 s (`sim.js:7`) queima 247 só de relógio: 2,5 cigarros sem falar nada.
      - Cada frase custa 26 (8 da matéria + 18).
      - O Outro Cigarro em si é justo: 48 quadros, a bituca no 8 cobre o começo, vulnerável do 14 ao 40, e apanhar ali deixa o cigarro apagado.
    - **Correção.**
      - Queima 1 a cada 40, para o risco vir de falar, não do relógio.
      - Medir o uso do `HD` por round, com meta de 1 a 2.

14. **MENOR: "Cadê o Fogo?" no ar.**
    - **Trecho:** "especial sem cigarro para pagar vira 28 quadros apalpando os bolsos". O `SNF` é golpe de chão, e JS e JSD são de ar.
    - **Prova.** Um golpe sem `air` começado no ar cai com gravidade e, ao pousar, não termina, porque só `air`/`landEnds` terminam no pouso (`fighter.js:628-637`).
    - **Correção.** Um `JSNF` com `air: true` e `landEnds`, ou `landEnds` no próprio `SNF`.

15. **MENOR: faltam dados para construir.**
    - O `SF` (VADE) não tem s/a/r.
    - O `SB` não tem `cw`, e o reflexo só abre cancelamento dentro do `cw` (`fighter.js:498`).
    - Não está dito em que quadro nasce a matéria de graça do combo (no último acerto ou no fim do golpe). Pelas contas, o rival sai do chão uns 70 a 76 quadros depois do último acerto; com a palavra nascendo no fim do golpe e valendo 80, sobram uns 30 quadros. Testar "a ordem cobra no levantar" contra `tide`, `koi` e `kane`.
    - Os fantasmas seguem pontos a 60, 110 e 160 u de `F.hist`, mas aparecem **parado**, quando todo o passado está no mesmo x (`fighter.js:134-137`). A ficha precisa dizer qual é o recuo fixo atrás dele quando o rastro é curto.

16. **MENOR: tamanho apertado nas frases.**
    - O `moves/-extra` tem 20 KB para 13 golpes ocultos.
    - Há 15 `PROJ` no total (6 tiros, 7 postos, 2 marcas), e o `fx/constantino.js` tem 22 KB para desenhar quase todos.
    - O kit de hoje gasta 62 KB só de `fx` para 7 feitiços.
    - O total de 247 KB e o desenho de 56 KB cabem, e o primeiro corte (AQUA só com o Gêiser) está escrito.
    - **Correção.** Reservar 6 KB do `-plus` ou do `-combos` para o `-extra`, e medir depois do primeiro dia.

17. **MENOR: a IA não sabe que matéria › ordem é cancelamento.**
    - **Trecho:** o gancho fala palavra a palavra.
    - **Prova.** O gancho só roda com a CPU livre (`ai.js:202`). A emenda no acerto (matéria com `cancel: ['S']`) só acontece se estiver nas rotas.
    - **Correção.** Pôr rotas como `['L1', 'L2', 'SN', 'SF']` e `['LD', 'SD', 'SU']` em `combos` e `punish`.

## Visual

18. **MENOR: o pano do sobretudo.**
    - **Trecho:** "aba da frente `strip` (`bone: ['hip', 'kF']`, 3×6, len 84 …)" sem `at`, e "leque na corrida, asa no pulo", "abre o sobretudo como asa".
    - **Prova.**
      - Sem `at`, a faixa nasce no meio da coxa (`src/v3/cloth.js:41-45`, padrão 0,5) e sobe com o joelho em todo chute: vira perneira, não aba.
      - O kit de hoje usa `at: 0.05`, e a Dormam usa 0,14.
      - Na aba já há cinco capas longas (Destiny 168, Sanctum 164, Crown 170, Magnus 174, Dormam 176) e as asas do Samael.
    - **Correção.**
      - `at: 0.05` nas duas abas.
      - No ar, o sobretudo fecha e chicoteia para baixo, como pano pesado, sem "asa".
      - A silhueta se segura pelas mangas, pela gola levantada e pela frente aberta com a camisa e a gravata à vista.
      - Medir o pano contra 1,15× (LIÇÕES §4).

19. **MENOR: dois sigilos em espiral.**
    - **Trecho:** "FUMUS espiral … RETRO espiral que volta".
    - **Prova:** a 30%, duas espirais em 6 a 10 quadros não se distinguem.
    - **Correção:** RETRO vira uma seta em gancho (↶) ou um aro cortado com a seta para trás.

20. **MENOR: o HUD tem quatro peças no tamanho do da Iara.**
    - As quatro peças: maço, palavra com pavio e setas, caderninho com 13 marcas, e três cabecinhas.
    - **Correção:** as cabecinhas saem do HUD, e a recarga do `HB` aparece nos próprios fantasmas no palco. O caderninho só abre quando uma frase acende.

## Nomes e coreografias

21. **MENOR: nomes.**
    - "Outra Canela" é igual ao `K2` do Smeu (`src/moves/smeu-combos.js:243`).
    - "Exorcismo de Beco" usa a palavra que nomeia o Exorcista, que já tem a palma que entra no corpo (Arrancar, `exorcist-special.js:161-162`). Sugestão: "Vade Retro na Testa".
    - "Coluna de Fogo" fica ao lado de "Coluna de Hieróglifos" (`SD` da Destiny, mesma aba, `destiny-special.js:173`).
    - "de Beco" aparece quatro vezes (Latim, Exorcismo, Batismo, Sapato).

22. **MENOR: três coreografias pisam em vizinhos.**
    - `KCF` Era Uísque: dar um gole e cuspir no rival é o especial do Velho do Jarro ("Cuspir aguardente", `src/moves/zui.js:8`). Basta acender o frasco; a piada continua sem o gole.
    - `LCF` Porta de Giz: porta que se abre e bate é o vocabulário do Mestre dos Portais. Por exemplo, a brasa risca um X no peito do rival e o X estoura.
    - `KCB` repete o `HB` (item 6).

23. **MENOR: os ecos do Azougue e do Traço.**
    - **A gramática passa contra os dois:**
      - O Azougue junta dois reagentes quaisquer num **estado** de 360 quadros (`src/moves/merc.js:5-21`).
      - O Traço fila três traços e precisa de um terceiro botão, o carimbo (`ink.js:4-13`).
      - Aqui a segunda tecla é sempre uma direção e sai um **golpe** num lugar.
    - **O que se confunde:**
      - **SAL no `SD`:** o Selo de Sal do Azougue também está no `SD` e também é ingrediente (`merc.js:9`).
      - **Grimório:** contar frases distintas por máscara de bits para um bônus repete o Rubedo (`merc.js:19`).
      - **Grade de 13 no HUD:** lembra os oito ideogramas acesos do Traço (`ink.js:11`).
    - **Correção.** O SAL fica (é o mais fiel do kit), mas o grimório deixa de ser coleção à vista. O bônus do supremo passa a contar só as frases que acertaram, e o caderninho só pisca a frase do momento.
    - Contra a ShenHuan, o Risco de Sal mata tiro e não barra corpo, e passa.

24. **MENOR: integração.**
    - **Trecho:** a ficha pede seis linhas novas no `index.html`.
    - **O que falta:** tirar a linha `index.html:694` (`src/fx/constantino-demon.js`, aposentado). Sem isso a página pede um arquivo que não existe, e o console da captura acusa.

## OK (conferido e certo)

25. **OK: os ganchos existem como a ficha diz.**

    | gancho | onde |
    |---|---|
    | troca no script do quadro 1 | `exorcist-special.js:61-62` |
    | `absorbHit` e `onDefend` com resultado `'hit'` | `combat.js:264, 267` |
    | agarrão que não pega em `blockstun` | `combat.js:59` |
    | `lockHandT`, `F.cd`, `canStart` e selo | `fighter.js:11, 172-177` |
    | `noTurnT` | `fighter.js:127-128` |
    | `histAt` | `fighter.js:139` |
    | `moveK`/`moveT` | `fighter.js:43, 713` |
    | `landEnds`/`landLag`/`onLand` | `fighter.js:630-636` |
    | `pullTo`, `floaty`, `wb`, `gb`, `kd`, `akb` | `combat.js:184-208` |
    | `CINE.step` | `cine.js:80` |
    | marca sólida poupada pelo supremo | `cine.js:39` |
    | `Supreme.extra` | ex.: `fx/exorcist-cine.js:107` |
    | `look.hudDraw` e `hudLabel` | `ui/hud.js:206, 216` |
    | `aiHook` e `AI.plan` | `ai.js:238, 143` |
    | `AI_PLUS` | `ai.js:28` |
    | reações por `Object.assign(GENERIC_ANIMS, …)` | ex.: `fighters/exorcist.js:159` |
    | `Kairos.grade` com tinta própria; `debris('shard')` e `'drop'` | `COMBOS.md` §4c |

    O perfil 4.5 só usa chaves válidas (§4g).

26. **OK: simetria.**
    - Toda decisão usa estado próprio.
    - O rival é lido no `step` dos projéteis ou por `histAt(O, 0)`, que é o fim do quadro anterior nos dois slots, porque o `histPush` roda depois de tudo (`sim.js:222`).
    - As marcas seguem o molde do Mestre das Horas (`src/moves/chrono.js:26-30`): sólidas, em 1e6, com o rival como dono, de modo que nenhuma IA as lê (`ai.js:139, 288`).
    - Os postos são tiros de verdade e aparecem para a IA como ameaça (`ai.js:286-290`), como a ficha quer (LIÇÕES §2).
    - Não há laço de cancelamento (`fighter.js:222`).
    - Nenhum `Math.random`.

27. **OK: números contra o elenco** (54 lutadores, `mediana.mjs`).
    - Vida 980 é a mediana (faixa de 770 a 1180; hoje são 1060).
    - Os 29 golpes de corpo somam 1268, contra 1269 da mediana (−0,1%); o maior desvio é o `L2`, +12%.
    - Os stats ficam colados à mediana (andar 252/262, recuo 960/910, pulo 1290/1310).
    - Atende a LIÇÕES §1.

28. **OK: supremo.** O total é 20 + 100 + 60 + 110 = 290, ou 276 com o `X` escalado (`combat.js:155`), e o bônus vai a até 316. O `+2` e o "depois" ficam no `step`, com piso de 1 de vida, como pede a crítica das Sombras.

29. **OK: completude.**
    - 49 golpes com nome: 10 de comando, 14 de corpo, 6 aéreos, 9 de etapa 2 e 10 combos.
    - Dez combos com coreografia própria.
    - Os testes listados cobrem LIÇÕES §1 a §4: N = 6, ≥ 300 partidas, duas sementes; robôs roteirizados; espelho com os dez combos contra `tide`, `koi` e `kane`.

30. **OK: prefixo e glifo.** `rg -i '\btrq[A-Z_]'` dá zero em `src`, `tests`, `tools` e `index.html`, e o `咒` não é glifo de ninguém. Nenhum global `ctn*` é usado fora do kit (a ficha conferiu, e o `rg` confirma).

31. **OK: o arquétipo e o "mais magias".**
    - Latim, sigilos riscados com a brasa, sal, água benta, isqueiro, demônios enganados e fantasmas dos amigos estão todos lá.
    - São 20 feitiços falados, mais o `HB` e o supremo, contra 7 de hoje.
    - Cada frase tem forma e som próprios na tabela.
    - Contra o Kane, a Chapeuzinho, a Raposa, a Magistrada e a Feiticeira do Caos, a gramática não reforça, não sorteia e não proíbe nada: passa.

## Perguntas para o usuário (além das "Decisões" da ficha)

1. **O nome fica "Constantino"?** Ele é a forma em português do nome de um personagem protegido, e com o figurino e o supremo o lutador vira o personagem (item 10). Opções: manter o nome com dois traços próprios e um supremo original; ou trocar o nome (o `id` pode continuar `constantino` por dentro).
2. **O RETRO sozinho:** maldição que devolve o próximo golpe (item 5a, recomendado) ou contra-golpe com janela curta (5b)?
3. **A Cerração está sendo construída hoje** com mãos de névoa e o Perdido. Vale a ordem "quem chegou primeiro fica", ou seja, o Constantino troca as mãos por anéis de fumaça e larga o `noTurnT` (item 7)?
4. **A palavra no ar** deve poder ser apagada segurando defesa, ou o reflexo e o anti-aéreo somem de propósito enquanto há palavra (item 11)?
