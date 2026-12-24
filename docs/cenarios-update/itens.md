# Itens do cenário (texto pronto para `docs/COMBOS.md`)

Seção nova para entrar no COMBOS.md depois da §4j (Bastidor), como **§4k**. No fim deste arquivo está a troca de uma
frase da §4j, que hoje diz que o `use` ainda é só dado.

---

## 4k. Itens do cenário (`src/engine/itens.js`, desenho em `src/fx/props.js`)

Qualquer lutador pega um prop caído perto do pé e o usa conforme o `use` do catálogo (`STAGE_PROPS` em `src/engine/props.js`,
ou `props` de uma ficha `definePalco`). Fica todo na simulação, com o prefixo `itm`. O estado mora em `M.itm` e nos campos
`itm*` de cada prop, só números e textos, então o replay (structuredClone) copia tudo.

### Comando

| Ação | Teclado, 1 jogador | Teclado, versus (A / B) | Controle | Toque |
|---|---|---|---|---|
| Pegar o prop do pé / soltar o item | ↓ + Defesa (S ou ↓, com R, U ou Espaço) | S + R / ↓ + U | baixo + R1 ou L2 (RB ou LT) | botão de contexto **PEGAR** / **SOLTAR** |
| Usar o item | Pesado (G ou K) | G / K | △ (Y) | PESADO |
| Variante forte (golpe forte ou arremesso por cima) | ↑ + Pesado | W + G / ↑ + K | cima + △ (Y) | alavanca para cima + PESADO |

- Os dois seguros, com um deles apertado nos últimos 4 quadros. Sem prop no pé, ↓ + Defesa continua sendo a defesa de
  sempre, inclusive a guarda agachada contra o Monge da Gravidade. Nenhum golpe de lutador usa os dois juntos.
- Só pega no chão (neutro, andando, correndo, freando, aterrissando ou defendendo). O rival precisa estar a 150 px ou mais.
  O prop precisa estar parado no chão, a até 46 px + meia largura dele do pé. Com dois props, pega o mais perto.
- Se um projétil ou prop arremessado pelo rival estiver a menos de 320 px, ↓ + Defesa defende em vez de pegar.
- Com item na mão, só o Pesado muda. Leve, chute, especial, supremo, pulo e dash continuam sendo do lutador. Com o escudo,
  nem o Pesado muda (o escudo é passivo).
- **Toque:** o botão PEGAR fica escondido e só aparece com um prop no pé; com o item na mão, ele vira SOLTAR. O botão manda ↓ + Defesa no mesmo quadro.
  Ele fica junto do BLOQUEAR, menor que os botões de golpe. `itmTouchLabel(M, slot)` devolve o rótulo ou `null`.

### Usos (`use` do catálogo)

| `use` | O que faz | Números |
|---|---|---|
| `throw` | Arremessa com o mesmo voo e o mesmo contato dos props lançados (`propLaunch`), marcado com `itm`. Pesado sai reto; ↑ + Pesado sai em arco. Quebra no acerto ou ao bater no chão. | Dano fixo = dano do prop + 14. Uso único. |
| `swing` | Golpe com o item na mão: alcance maior que o dos golpes normais e dano fixo, sem escala de combo. Pesado é rápido; ↑ + Pesado é forte e empurra mais. Quebra no último golpe. | Pesado: 22 quadros, ativo do 7 ao 10, 1,5 × dano do prop. ↑ + Pesado: 30 quadros, ativo do 11 ao 14, 1,9 ×. Alcance 170 + 0,8 × altura do prop. Usos: 3 a 5 (2 + vida + metal). |
| `shield` | Passivo. Defender com ele na mão tira o raspão e 70% do desgaste de estamina, empurra menos e não quebra a guarda. Cada defesa gasta um uso e o dano dela sai da reserva. | Reserva 90 + 40 × vida + 30 se metal. Usos: 3 a 5. |
| `trap` | Pesado arma o item no chão à frente. Ele detona quando um golpe ativo, um projétil ou um prop voando passa por cima dele, e o próprio dono pode detonar com um chute. O dono não se machuca. Apaga em 12 s. | `boom`: 55 de dano em 130 px, imbloqueável, derruba. `fire`: 30 de dano em 115 px e chão queimando por 150 quadros (5 a cada 25 quadros a menos de 95 px, sem nunca baixar a vida para menos de 1). |

- **Cair da mão:** o item cai no chão, inteiro, quando o portador leva um golpe de 80 ou mais, é lançado, derrubado, agarrado
  ou nocauteado, ou tem a guarda quebrada. O ímã (`propGrab`, Magnus) rouba o item da mão e desarma a armadilha.
- **Aparo:** aparar o golpe com item deixa quem golpeou atordoado (34 quadros).
- **Pausa:** depois de pegar, soltar ou usar há 12 quadros sem poder pegar nem usar de novo.

### Catálogo (os 39 props dos 13 cenários)

| Cenário | Prop | Nome | `use` | Dano do prop | Com o item |
|---|---|---|---|---|---|
| temple | templeLantern | Lanterna de Pedra | swing | 22 | 5 golpes de 33 / 42 |
| temple | templeUrn | Vaso do Templo | throw | 18 | 32 |
| temple | templeBrazier | Incensário de Bronze | trap (fire) | 24 | 30 + queima |
| storm | stormRod | Para-raios Partido | swing | 24 | 5 golpes de 36 / 46 |
| storm | stormCrate | Caixa Ferrada | shield | 20 | 5 defesas, reserva 200 |
| storm | stormRock | Rocha do Penhasco | throw | 22 | 36 |
| lava | lavaIngot | Lingote Incandescente | trap (fire) | 26 | 30 + queima |
| lava | lavaBasalt | Bloco de Basalto | throw | 22 | 36 |
| lava | lavaChain | Âncora de Forja | swing | 25 | 5 golpes de 38 / 48 |
| abismo | abismoCrystal | Cristal do Abismo | trap (boom) | 22 | 55, derruba |
| abismo | abismoCenser | Turíbulo Sombrio | swing | 24 | 5 golpes de 36 / 46 |
| abismo | abismoPillar | Fragmento de Coluna | throw | 22 | 36 |
| beco | becoTrash | Lata de Lixo | trap (fire) | 22 | 30 + queima |
| beco | becoHydrant | Tampa de Ferro | shield | 24 | 5 defesas, reserva 200 |
| beco | becoCrate | Caixote do Beco | throw | 18 | 32 |
| necropole | necroUrn | Vaso Canópico | throw | 22 | 36 |
| necropole | necroScarab | Escudo de Bronze | shield | 24 | 5 defesas, reserva 200 |
| necropole | necroBlock | Bloco de Arenito | throw | 21 | 35 |
| acrecao | acrecaoShard | Meteorito Ferroso | throw | 25 | 39 |
| acrecao | acrecaoRing | Estabilizador Orbital | shield | 24 | 5 defesas, reserva 200 |
| acrecao | acrecaoCrystal | Prisma Gravitacional | trap (boom) | 22 | 55, derruba |
| lunar | lunarProbe | Painel de Sonda | shield | 23 | 5 defesas, reserva 200 |
| lunar | lunarRock | Rocha Lunar | throw | 20 | 34 |
| lunar | lunarCanister | Cilindro de Oxigênio | trap (boom) | 24 | 55, derruba |
| recife | recifeAnchor | Âncora Enferrujada | swing | 25 | 5 golpes de 38 / 48 |
| recife | recifeCoral | Coral Calcificado | throw | 19 | 33 |
| recife | recifeAmphora | Ânfora Submersa | throw | 18 | 32 |
| quebramar | quebraBollard | Cabeço de Ferro | swing | 25 | 5 golpes de 38 / 48 |
| quebramar | quebraBarrel | Barril Cintado | trap (boom) | 22 | 55, derruba |
| quebramar | quebraBuoy | Boia do Cais | throw | 18 | 32 |
| conves | convesCannonball | Bala de Canhão | throw | 26 | 40 |
| conves | convesLantern | Lampião de Latão | swing | 21 | 4 golpes de 32 / 40 |
| conves | convesBarrel | Barril do Convés | trap (boom) | 22 | 55, derruba |
| santuario | sntCandelabra | Candelabro de Latão | swing | 23 | 5 golpes de 35 / 44 |
| santuario | sntRelic | Astrolábio Místico | shield | 25 | 5 defesas, reserva 200 |
| santuario | sntLectern | Pedestal de Grimório | trap (fire) | 20 | 30 + queima |
| lux | luxStand | Balde de Champanhe | throw | 22 | 36 |
| lux | luxStool | Banqueta Art-Deco | swing | 23 | 5 golpes de 35 / 44 |
| lux | luxDecanter | Mesa de Cristal | shield | 21 | 3 defesas, reserva 130 |

São 14 de arremesso, 9 de golpe, 9 armadilhas e 7 escudos. Prop novo (em `STAGE_PROPS` ou em `definePalco`) precisa de `use`.
Armadilha diz `trap: 'boom'` ou `'fire'` (o padrão do Bastidor é `boom`). `trap` em prop que não é armadilha é erro de ficha.

### IA

- Do nível 6 ao 9 (`itmAi`, chamado no bloco `cfg.iq` de `src/ai/ai.js`):
  - pega item do seu lado da arena quando o rival está longe;
  - usa conforme o `use`: golpeia de perto, arremessa entre 200 e 640 px e arma a armadilha de longe, recuando depois;
  - chuta a própria armadilha com o rival em cima;
  - respeita o item do rival: defende ou recua do golpe com item (depois do atraso de reação do nível), pune a recuperação,
    defende o arremesso e sai de cima de armadilha e de fogo.
- Os níveis 1 a 5 não mudam: nunca pegam item e ignoram os do rival.
- `AI.noItems = true` faz uma CPU de nível alto ignorar os itens. Serve para medir o equilíbrio.

### Chave Regras de palco e modo competitivo

`createMatch({ items })` liga os itens. O `src/main.js` decide com `stageItemsOf(query, Settings.data)`:

- ligados por padrão;
- desligados com a chave **Regras de palco** desligada (`stageRules: false`, o modo competitivo);
- `?itens=0` ou `?regra=0` desligam; `?itens=1` força ligados (capturas).

Sem cenário ou com `props: false` também não há itens. Desligados, nada de `itens.js` roda e a luta é idêntica à de antes.

### Determinismo

- Tudo vive na simulação. Os quadros e o sorteio da IA usam `aiRand`, e não há `Math.random` em lugar nenhum.
- Luta em que ninguém pega item tem a mesma impressão digital com e sem itens.
- As animações (`itmPick`, `itmSwingL`, `itmSwingH`, `itmThrow`, `itmPlace`) só são compiladas quando alguém pega o primeiro item.
- Golpe com item e explosão são fontes com tipo próprio (`itm_swing`, `itm_boom`, `itm_fire`). Os ganchos dos lutadores
  veem `PROJ[tipo]` sem quebrar.

### Desenho (vista)

- Todo desenho de prop e de item passa por `drawPropArt(ctx, kind, t, opts)` em `src/fx/props.js`. Primeiro ela tenta o
  sprite renderizado (`drawPropSprite`, de `src/fx/prop-sprites.js`); enquanto o sprite não carregou, usa o nanquim do `PRP_ART`.
- O ponto da mão vem de `PropSprites.meta(kind).grip` quando o sprite o declara; senão, da conta por uso: golpe perto da base,
  escudo e arremesso pelo meio.
- Item na mão (`itmFxHeld`): preso à mão da frente do esqueleto de qualquer motor de vista (`env.skels`), girando com o
  antebraço. O golpe deixa um rastro entre a mão e a ponta. O escudo fica de pé e brilha na defesa. A armadilha armada
  mostra um anel piscando (vermelho na explosão, laranja no fogo, mais rápido no fim). O fogo vai na camada da frente.
- Eventos: `itmPick`, `itmDrop`, `itmUse`, `itmSwing`, `itmArm`, `itmGuard`, `itmBoom`, `itmBurn`, e mais o `prpThrow` com `itm: 1` e os `prpBreak`
  (`worn`, `shield`, `boom`, `fire`, `fizzle`).

### Testes e medição

- `tests/itens.test.mjs` cobre:
  - o catálogo;
  - pegar e soltar;
  - cada uso e a quebra;
  - o aparo;
  - a queda da mão e o ímã;
  - as armadilhas (dono imune, fogo sem nocaute, apagar, projétil);
  - a IA (6+ pega e respeita, 1 a 5 nunca);
  - a chave;
  - determinismo e replay;
  - a impressão digital sem item;
  - o botão de toque.
- `node tools/itens-robos.mjs [n] [--elenco a,b] [--cenarios x,y] [--nivel 6] [--so robos|ia] [--eventos]` mede no espelho:
  - um robô Coletor (pega e usa todo item) contra um Puro (nunca pega), com o mesmo roteiro de golpes;
  - a IA com itens contra a IA sem itens.
- `node tools/equilibrio.mjs [n] --nivel 6 --itens <cenário> [--elenco a,b]` faz o equilíbrio do elenco com os itens ligados
  (`--palco <cenário>` faz o mesmo com eles desligados, para comparar).
- Capturas: `node tools/shot.mjs itens:<cenário>:<p1>:<p2> out/x.png --motor 3|4|45|5 --cols 4` e
  `node tools/shot.mjs itensToque:<cenário> out/x.png --portrait --cols 2` (`tools/scenarios-itens.mjs`).

---

## Troca na §4j (Bastidor)

Trocar a frase:

> O catálogo precisa de ao menos um prop metálico (Magnus). `use` e as zonas ainda são só dados: os itens na mão e os elementos fixos chegam nas fases F4 e F6 (`docs/cenarios-update/plano.md`).

por:

> O catálogo precisa de ao menos um prop metálico (Magnus). `use` decide o item na mão (§4k); armadilha leva `trap: 'boom' | 'fire'` (padrão `boom`). As zonas ainda são só dados até a fase F6 (`docs/cenarios-update/plano.md`).
