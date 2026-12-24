# Zé Bunda, o Javali Lutador

Ficha de projeto 1/7 · 14/12/2026 · [Travessia](plano.md) · `zebunda` · prefixo `zbn` / `ZBN_` · MoveGo 5.0.
Os números são alvos para a primeira implementação. A §9 fica com o construtor para completar e registrar
os ajustes feitos durante a obra. A ficha descreve o comportamento esperado, sem atestar testes ou aprovação.

## 1. Conceito

Zé tem duas maneiras de abrir caminho pelo Mercado Noturno. De perto, abaixa o focinho, espalha terra e
agarra quem insiste em defender. De longe, dispara em linha reta. O rival que pula a tempo deixa o javali
descobrir, de cabeça, onde acaba a feira.

| Campo | Proposta |
|---|---|
| Nome no jogo | Zé Bunda, o Javali Lutador |
| Curto e glifo | ZÉ BUNDA · 豕 |
| Categoria e casa | MARCIAIS (`marciais`) · Mercado Noturno (`mercado`) |
| Plano | `grappler` |
| Descrição | Javali teimoso que baixa a cabeça e dispara. Com espaço, aguenta um golpe e derruba. Se errar perto da parede, o tonto é ele. |

## 2. Visual e movimento

- **Silhueta.** Tronco largo e atarracado, focinho achatado que se move ao fungar, duas grandes presas,
  orelhas assimétricas, crina serrilhada e patas enfaixadas. Testar a leitura do perfil a 30% do tamanho.
- **Paleta inicial.** Pelo castanho `#59382F`, sombra `#261C24`, focinho `#C77864`, presas e faixas
  `#F3DFB6`, calção vinho `#922E45`, destaque ocre `#F5AC4B`. Verificar contraste no mercado e no templo.
- **Aparelho.** Mechas da crina e pontas das faixas com física de apresentação. As mechas se erguem na
  disparada, ficam eriçadas quando a armadura está disponível e baixam quando ela se gasta. A HUD
  exibe duas presas em torno do avanço de 0 a 120 u. Em 120 u, elas se fecham e aparece **FIRME**.
  Após absorver um golpe, uma delas fica vazada. Na parede, as presas vibram e as orelhas caem.
- **Corpo.** Anda com os ombros à frente, corre em passadas curtas, freia com os dois pés, prepara a
  investida raspando o chão. A cabeça acompanha o peito, o quadril inicia a virada e o corpo pesa no pouso.
  Construir intro, vitória, reações e KO no mesmo perfil. Na seleção, o `Puppet` precisa funcionar sem
  campos de combate inicializados.

## 3. Mecânica — Disparada de Cerdas

### 3.1 Uma corrida, uma decisão

Todo round começa sem corrida, distância, proteção ou trombada pendente. Somente a distância da
Disparada atual fortalece o golpe. A Faísca já acumula Embalo andando, prolonga
esse recurso entre movimentos e usa a parede como trampolim (`docs/COMBOS.md`, §24). O javali assume o
risco de continuar na mesma direção e perde o embalo ao terminar a ação.

| Fase de `SF` | Regra inicial |
|---|---|
| Preparo | 10 quadros. Fixar a direção no início. Focinho baixo e pé raspando o chão. |
| Ativo | 20 quadros a 900 u/s, ou 15 u por quadro livre a 60 Hz. Percurso máximo nominal de 300 u. |
| Curta | Antes de 120 u de avanço real, 48 de dano base e sem armadura. |
| Longa | A partir de 120 u inclusive, 72 de dano base, derrubada e armadura para um único impacto comum enquanto avança. |
| Recuperação | 22 quadros de referência. Não retomar a corrida após o primeiro contato. |
| Erro na parede | 36 quadros de tontura vulnerável, uma vez, sem dano automático. Substitui a recuperação normal. |

Contar o avanço no sentido travado a partir do primeiro quadro ativo. Usar o deslocamento efetivo, sem
acumular pela passagem do tempo contra um obstáculo. Nem caminhar antes da ação nem repetir `SF` guarda carga.

### 3.2 Contato e parede

1. Acerto, guarda, aparo, armadura rival ou contra-ataque encerram o avanço no primeiro contato.
   Preservar a reação normal do motor, inclusive o recuo após aparo. Sem segundo acerto na mesma corrida.
   Absorção por barreira é um caso separado. Preservar a regra da barreira, sem contabilizar acerto ou
   guarda. `absorbHit` pode voltar antes de `onContact`. Testar o caso sem presumir essa notificação.
2. Ao receber um golpe comum na fase protegida, consumir a armadura e manter o dano parcial padrão do motor.
   O próximo impacto pode interromper. Agarrões não bloqueáveis e golpes de cinemática ignoram a proteção.
3. Se a corrida ativa errou e tocou a parede para a qual Zé avançava, aplicar a tontura. Na dúvida entre
   contato e parede no mesmo quadro, vence o contato. Um adversário encurralado, uma parede criada por magia,
   um elemento de cenário ou a separação máxima entre lutadores não equivalem ao limite físico da arena.
4. Interrupção, KO, fim da ação e troca de round limpam a corrida, a proteção e a candidatura à trombada.
   Uma nova investida começa do zero. Durante pausas, evitar contar avanço ou tontura em dobro.

### 3.3 Pontos de implementação

- `src/engine/fighter.js`, estado de ataque. O motor reatribui `armorT` antes de `mv.script` em cada quadro.
  Guardar o consumo por ação (por exemplo, `zbnArmorSpent`). Usar `onDefend` para consumir no resultado
  `armor` e retirar a proteção de imediato. O script não deve rearmá-la no quadro seguinte.
- `fighterStep` chama `afterState` antes de `integrate`. Em `src/engine/sim.js`, os dois passos de lutador
  precedem `projStep` e `combatStep`. Para o dano, verificar a distância na hora do contato via `modHit`.
  Conferir o limiar de armadura no mesmo quadro. Para a parede, uma opção é confirmar a colisão no próximo
  `onTick` após excluir contato e interrupção. Testar também o último quadro ativo.
- Usar `ARENA.half - ARENA.wallPad` para a borda real, hoje 966 u. Usar os resultados de `applyContact`
  e `resolveContact` em `src/engine/combat.js`. Reaproveitar a reação de tontura existente se compatível.
  O desenho de rachaduras e poeira acompanha a simulação. Nenhuma leitura de partículas decide uma colisão.

## 4. Status

| Vida | Peso | Escala | Motivo |
|---|---|---|---|
| 1080 | 1,18 | 1,04 | Brigão pesado que precisa sobreviver à aproximação e se expõe quando erra. |

Começar com caminhada frente/trás de 210/170 u/s, corrida comum de 540 u/s, dois saltos (o primeiro de 1280 u/s, o segundo de 980 u/s, com cambalhota própria) e
gravidade de 3400 u/s². Medir dano e alcance da base contra a mediana antes de ajustar a IA.

## 5. Especiais e golpes de assinatura

| Comando | Nome de trabalho | Função |
|---|---|---|
| `SN` | Fuçada | Levanta terra em arco curto para disputar a entrada. |
| `SF` | Disparada de Cerdas | Investida da §3. O rival pode bloquear, aparar, agarrar ou pular. |
| `SD` | Breque de Barro | Raspa o chão junto aos pés e ameaça baixo. |
| `SU` | Presas ao Alto | Cobre o salto de quem espera a investida. |
| `SB` | Coice | Afasta o rival e recria espaço para correr. |
| `HD` | Quebra-Torrão | Enterra o ombro à frente dos pés e derruba com uma pancada baixa. |
| `HB` | Abraço de Urso | Agarrão curto que pune defesa parada. |
| `JS` | Barrigada de Feira | Abre os braços e disputa a passagem aérea com o peso da barriga. |
| `JSD` | Banho de Lama | Recolhe as pernas e mergulha sentado, com recuperação longa ao errar. |
| `X` | Estouro da Porteira | Supremo com cinemática própria. |

Os dez especiais precisam de descrição em português com mais de
40 caracteres. Distinguir o gesto de cada golpe da postura baixa da Disparada.

## 6. Supremo — Estouro da Porteira

Meta de 272 de dano total em alvo neutro, com mínimo de 260. Um arranque curto confirma o contato, o
mercado vira um corredor de porteiras pintadas e a última se abre em lascas de luz. Zé freia sentado,
olha para os dois lados e tenta disfarçar. Usar uma cinemática própria que funcione em qualquer cenário.
As porteiras são parte da cena, sem alterar paredes reais, itens ou regras de palco.

## 7. Sons

Fungada curta na preparação, cascos em ritmo crescente, estalo seco das cerdas ao atingir o limiar,
batida abafada ao gastar a armadura e pancada oca com tilintar cômico na trombada. A animação e o HUD
devem comunicar os mesmos eventos com o áudio desligado.

## 8. IA

Em `AI_PLUS.zebunda`, procurar distância para o contato longo, reduzir o uso de `SF` quando um salto
levaria à parede e optar por Fuçada ou agarrão de perto. Cobrir aproximações pelo alto com `SU`. Medir
por partida as tentativas de disparada, as que chegam a 120 u, os acertos longos e as trombadas. Chegar
a 120 u na investida ao menos uma vez conta como uso da mecânica naquela partida. Avaliar
os níveis 4 e 8 conforme os [critérios da leva](plano.md#6-critérios-para-encerrar-cada-entrega).

## 9. Matriz inicial dos 49 golpes

O construtor completa a tabela por golpe antes de codificar, com nome, preparo, ativo, recuperação,
dano, alcance, função e encadeamento. Variantes ocultas não contam. Cada família de combo tem uma
coreografia própria, com continuidade de pose entre os três golpes.

Usar a [matriz comum de comandos](plano.md#7-matriz-comum-dos-49-golpes). As sequências abaixo
não ganham armadura nem causam tontura de parede. Essas duas regras pertencem à Disparada.

| Final | Ideia de três tempos |
|---|---|
| `LC` | **Fuça a Fuça** · dois tapas curtos e uma cabeçada com as orelhas para trás. |
| `LCF` | **Fila da Feira** · cotovelo, passo de ombro e empurrão com a barriga. |
| `LCD` | **Raiz de Baixo** · bate na cintura, baixa o focinho e ergue um torrão sob o pé. |
| `LCU` | **Presas de Festa** · punho por baixo, joelho e salto com o queixo erguido. |
| `LCB` | **Troco Errado** · retira o braço, gira o quadril e acerta com as costas. |
| `KC` | **Casco Duplo** · dois pisões alternados e joelhada que sacode a crina. |
| `KCF` | **Carrinho de Mão** · apoio sobre as mãos, balanço e patada de dois pés à frente. |
| `KCD` | **Poça de Lama** · varre o pé, escorrega e termina sentado sobre o chão. |
| `KCU` | **Salto do Leitão** · sobe de joelho, estende o casco e desce de barriga. |
| `KCB` | **Porta dos Fundos** · finge recuar, planta as mãos e dispara um coice duplo. |

### 9.0 Tabela dos 49 golpes (especificada antes do código)

Quadros a 60 Hz (preparo · ativo · recuperação). Dano base, antes da escala de combo. Alcance medido da frente
do corpo ao fim da caixa, contra um rival de pé. Cancelamento: lista do golpe quando conecta (`S` = especiais,
`X` = supremo); as etapas 1 e 2 seguem também a regra de níveis do motor. Custo: nenhum golpe gasta barra além do `X`.

| Cmd | Nome | P · A · R | Dano | Alcance | Reação | Cancela | Função |
|---|---|---|---:|---:|---|---|---|
| `L1` | Tapa de Casco | 5 · 3 · 11 | 34 | 105 | empurra 200 | L2 K HF HU S X | cutucão rápido, abre o leve parado |
| `L2` | Tapa Torto | 6 · 3 · 13 | 32 | 110 | empurra 230 | H HF HU K S X | etapa 2 do leve parado |
| `H` | Pilão de Cocho | 14 · 4 · 20 | 82 | 125 | empurra 460, forte | S X | os dois punhos descem juntos |
| `HF` | Ombrada de Feira | 13 · 5 · 20 | 76 | 150 (avança) | empurra 620 | S X | ombro em pé, avança; o oposto da postura baixa da Disparada |
| `HU` | Gancho de Pernil | 11 · 5 · 21 | 66 | 100 | lança | S X, pulo | lançador |
| `K` | Patada de Casco | 8 · 4 · 14 | 52 | 125 | empurra 400 | H HF HU S X | chute frontal, abre o chute parado |
| `KD` | Rasteira de Lama | 9 · 5 · 17 | 50 | 130 baixo | derruba | S X | baixo; abre o chute ↓ |
| `JL` | Tapa do Alto | 5 · 4 · 11 | 34 | 95 | alto | JK JH JS | cutucão aéreo |
| `JK` | Joelho de Leitão | 6 · 5 · 12 | 46 | 80 | alto | JH JS | joelho no ar |
| `JH` | Pilão no Ar | 9 · 7 · 13 | 62 | 110 | crava (quique) | — | pancada dupla descendo |
| `JLD` | Cotovelo de Telhado | 6 · 5 · 12 | 38 | 90 diagonal | alto | JK JH JS | cotovelo que desce |
| `JHD` | Pisão de Tamanco | 10 · 8 · 14 | 64 | abaixo | crava | — | os dois cascos para baixo |
| `JKD` | Calcanhar de Lavrador | 7 · 6 · 13 | 48 | 95 diagonal | alto | JH JS | calcanhar em diagonal |
| `SN` | Fuçada | 9 · 6 · 18 | 56 | 190 | empurra 340, terra em arco | X | disputa a entrada |
| `SF` | Disparada de Cerdas | 10 · 20 · 22 | 48 / 72 | até 300 | curta empurra; longa derruba | X (ao conectar) | §3; armadura de um impacto a partir de 120 u |
| `SD` | Breque de Barro | 8 · 8 · 20 | 54 | 150 baixo | derruba | X | raspa o chão junto aos pés |
| `SU` | Presas ao Alto | 6 · 6 · 24 | 70 | 70 acima, 120 à frente | lança; invulnerável 2–8 | X | anti-aéreo das presas |
| `SB` | Coice | 10 · 4 · 22 | 70 | 120 | empurra 980 | X | recria espaço para correr |
| `HD` | Quebra-Torrão | 16 · 5 · 22 | 84 | 140 baixo | derruba | S X | ombro enterrado à frente dos pés |
| `HB` | Abraço de Urso | 9 · 4 · 26 | 96 (cinemática) | 100 | agarrão, não se defende | — | pune a guarda parada |
| `JS` | Barrigada de Feira | 7 · 10 · 12 | 58 | corpo todo | empurra 380 | — | disputa a passagem aérea |
| `JSD` | Banho de Lama | 8 · 18 · 14 (+24 no pouso) | 72 | abaixo | crava e derruba | — | mergulho sentado, castigo longo ao errar |
| `X` | Estouro da Porteira | 12 · 10 · 30 | 272 total | 300 | cinemática | barra cheia | supremo |
| `LF` | Cotovelada de Fila | 6 · 3 · 14 | 34 | 120 (avança 380) | empurra 180 | etapa 2, S X | abre o leve → |
| `LU` | Focinhada Alta | 5 · 4 · 14 | 32 | 100 alto | empurra 160 | etapa 2, S X | abre o leve ↑ |
| `LD` | Soco na Canela | 5 · 3 · 13 | 30 | 105 baixo | empurra 160 | etapa 2, S X | abre o leve ↓ |
| `LB` | Tapa de Recuo | 6 · 3 · 15 | 34 | 105 | empurra 200 | etapa 2, S X | recua meio passo e volta com o tapa |
| `KF` | Casco Avante | 8 · 4 · 16 | 54 | 140 (avança) | empurra 380 | etapa 2, S X | abre o chute → |
| `KU` | Joelhada Erguida | 7 · 5 · 16 | 50 | 100 | empurra 180 | etapa 2, S X | abre o chute ↑ |
| `KB` | Coice Curto | 8 · 4 · 16 | 52 | 125 (de costas) | empurra 380 | etapa 2, S X | abre o chute ← |
| `LF2` | Passo de Ombro | 6 · 3 · 15 | 30 | persegue | empurra 160 | fluido | etapa 2 → |
| `LD2` | Focinho Rasteiro | 6 · 3 · 15 | 28 | persegue, baixo | empurra 140 | fluido | etapa 2 ↓ |
| `LU2` | Joelho de Festa | 6 · 4 · 15 | 30 | persegue | empurra 140 | fluido | etapa 2 ↑ |
| `LB2` | Meia-Volta | 6 · 3 · 16 | 30 | persegue | empurra 160 | fluido | etapa 2 ← |
| `K2` | Segundo Pisão | 6 · 4 · 15 | 40 | persegue | empurra 200 | fluido | etapa 2 do chute parado |
| `KF2` | Mãos no Chão | 7 · 4 · 16 | 42 | persegue | empurra 220 | fluido | etapa 2 → |
| `KD2` | Varrida Escorregada | 6 · 4 · 16 | 38 | pega no ar baixo | segura no ar | fluido | etapa 2 ↓ (antes da queda do `KD`) |
| `KU2` | Casco Estendido | 6 · 4 · 16 | 40 | persegue | empurra 200 | fluido | etapa 2 ↑ |
| `KB2` | Recuo Fingido | 7 · 4 · 16 | 40 | persegue | empurra 200 | fluido | etapa 2 ← |
| `LC` | Fuça a Fuça | 3 · 32 · 22 | 118 total | segura | último forte, derruba | X | dois tapas e cabeçada |
| `LCF` | Fila da Feira | 3 · 36 · 24 | 124 total | leva junto | parede | X | cotovelo, ombro, barrigada |
| `LCD` | Raiz de Baixo | 3 · 36 · 24 | 120 total | segura | quique no chão | X | cintura, focinho, torrão |
| `LCU` | Presas de Festa | 3 · 38 · 24 | 126 total | sobe junto | lança alto | X | punho, joelho, salto de queixo |
| `LCB` | Troco Errado | 3 · 36 · 24 | 122 total | troca de lado | empurra para o outro lado | X | braço, quadril, costas |
| `KC` | Casco Duplo | 3 · 38 · 24 | 132 total | segura | último forte | X | dois pisões e joelhada |
| `KCF` | Carrinho de Mão | 3 · 40 · 24 | 140 total | leva junto | parede | X | apoio nas mãos e patada dupla |
| `KCD` | Poça de Lama | 3 · 38 · 26 | 134 total | segura | derruba | X | varre, escorrega, senta |
| `KCU` | Salto do Leitão | 3 · 42 · 24 | 142 total | sobe junto | quique no chão | X | joelho, casco, barrigada |
| `KCB` | Porta dos Fundos | 3 · 42 · 24 | 138 total | troca de lado | empurra para o outro lado | X | finge recuar, rola por baixo, coice duplo |

Auxiliares, fora da contagem: a **tontura da trombada** (estado `parried` do motor com a animação `zbnTonto`, 36
quadros, sem dano), as cinemáticas `zbnAbraco` (agarrão `HB`) e `zbnPorteira` (supremo) e as reações genéricas
`zbnHugged` e `zbnSquashed` que o rival usa nelas. Não há variantes ocultas de golpe: a Disparada que conecta pula
direto para o primeiro quadro da recuperação (`mf` 29 → 30), o que evita trocar o golpe executado.

### 9.1 Decisões do construtor

Anotar aqui cada mudança de valores ou de comportamento, o motivo e o teste ou a captura que a sustentam.

Vida 1080, peso 1,18, escala 1,04, caminhada 210/170, corrida 540, Disparada 10 · 20 · 22 a 15 u/quadro, limiar
120 u, curta 48, longa 72, tontura 36 e supremo 272 (40 + 6 × 22 + 100) ficaram como na ficha. A única mudança de
status é o pulo duplo, abaixo.

- **Pulo duplo (pedido do usuário, 15/12/2026, jogando: os heróis da Travessia estavam "só com 1 pulo")**:
  `maxJumps` 1 → 2. O segundo pulo usa `jump2V` 980 (não 1060): a Iara (peso 0,98) sobe 80% do primeiro e o Monge
  (1,2) 66%; o Zé (1,18) fica em 77%, cerca de 140 u a mais. Tem pose e animação próprias (`zbnJ2Kick` esperneando e
  `zbnJ2Tuck`, cambalhota pesada para a frente ou para trás), sopro de ar nos cascos em vez de pó no chão, e a IA o
  usa encurralada (passa por cima) e de longe (chega pelo alto e despenca no Banho de Lama). Prova: o teste "pulo
  duplo" (anima `jump2`/`jump2b`, sobe de novo, sem terceiro pulo, os oito aéreos pousam, a Disparada segue chegando
  a 120 u, a IA dá segundos pulos) e o equilíbrio refeito: 45,3% / 46,1% no nível 4 e 44,9% / 44,2% no nível 8
  (sementes 300 e 911, 792 partidas cada), mecânica em 73–84% das partidas.

- **Globais da vista renomeados** (`zbnSide` → `zbnNormal`, `ZBN_HEAD` → `ZBN_HEAD_SHAPE`, `zbnInSF` → `zbnViewSF` em
  `draw-zebunda.js`): repetiam nomes da simulação e derrubavam a página e os dois testes de vista
  (`Identifier 'zbnInSF' has already been declared`). Prova: `tests/zebunda.test.mjs` (vista) e `node tools/globais.mjs`.
- **Presas maiores** (`zbnTusk`): na captura de perto as presas sumiam atrás do focinho; ficaram em gancho largo, com
  contorno e brilho, legíveis a 30% (`out/travessia/zebunda/perto.png`, `mini30.png`).
- **HUD maior** (`draw-zebunda-extra.js`): a placa a 34% da largura não deixava ler as presas fechando; passou a 46%
  (130–190 px × K), com o focinho atrás e as presas na frente (`hud.png`, `hud-retrato.png`).
- **`zbnVaultFx` lê `F.zbnVx0`/`F.zbnVtx`**: o `FXP.move(name, F, view)` não repassa os parâmetros do quadro (`o`), então
  o arco do salto usa os campos que a simulação já grava no lutador (`out/travessia/zebunda/pedidos.md`).
- **Revisão independente (15/12/2026), correções:**
  - Supremo perto da parede: o corredor começa onde o Zé está e encurta até a parede (até 220 u), em vez de recuar o
    ponto de partida; o arranque não anda mais para trás (maior passo 15 u/quadro no canto, antes 76; dano 272 nos
    três casos; `out/travessia/zebunda/revisao/supremo-canto.mjs`).
  - FIRME no limiar: a corrida que encosta no quadro em que cruza 120 u marca o embalo e emite o FIRME antes de tratar o
    contato (sem prometer armadura). Teste "119 u é curta…" confere FIRME na longa e nenhum na curta; o equilíbrio
    passou a contar uso por FIRME **ou** acerto longo.
  - Alcances pela tabela §9.0 (frente do Zé até a ponta da caixa, com o deslizamento do ativo): Breque de Barro
    233 → 148 (desliza 27 u, não 102: "junto aos pés"), Quebra-Torrão 157 → 140, Pilão de Cocho 133 → 125, Ombrada
    107 → 154 (avança mais).
  - Combos pela tabela: Salto do Leitão com recuperação 24; Meia-Volta empurra 160 e Recuo Fingido empurra 200 (antes
    puxavam). As dez sequências seguem fechando (`node tools/strings.mjs zebunda`).
  - Rosto: focinho mais curto e alto terminando no disco chato e largo com as duas narinas à mostra, presas recuadas
    para não cobrir o disco, as duas orelhas maiores e visíveis; guarda com os punhos na altura do peito (antes na do
    focinho). Capturas `perto.png` e `vitrine.png` refeitas.
  - Abraço de Urso: o rival fica contra o peito e termina achatado sob a barriga antes do quique (o golpe final empurra
    380/−300 em vez de 420/−620 e segura 20 quadros de impacto); `abraco.png`.
- **Segunda revisão (15/12/2026), correções:**
  - FIRME no quadro do acerto (N-1): quando o contato cai no mesmo quadro em que o avanço passa de 120 u (contato entre
    120 e 134 u), o `onTick` daquele quadro ainda via 105 u e a pausa de impacto atrasava o estalo, a crina e o FIRME
    em 11 quadros. Agora o `onContact` marca o embalo e emite o FIRME (sem armadura) junto do acerto longo, e o dano
    continua 72. Prova: o teste "119 u é curta…" confere o FIRME no mesmo quadro do acerto a 120, 127 e 134 u, nos dois
    sentidos; `out/travessia/zebunda/revisao/firme-atraso.mjs` dá FIRME no quadro 0 de 120 a 150 u.
  - Alcances de `KB`, `KD`, `HU` e `KU` pela convenção da frente do corpo (N-2): o golpe batia na ficha medido do
    centro, mas ficava 22–32 u curto medido da frente. Em vez de esticar a caixa do membro, cada um ganhou passo para
    dentro no preparo (o corpo leva o membro): Coice Curto 93 → 125, Rasteira de Lama 101 → 130 (escorrega na lama),
    Gancho de Pernil 78 → 100, Joelhada Erguida 76 → 100; no contato real, frente a frente, 121/126/91/96. Dano,
    quadros, empurrões e as dez sequências não mudaram (`node tools/strings.mjs zebunda`). Tabela em
    `out/travessia/zebunda/alcance.txt`, captura `alcance.png` (cenário `zbnAlcance`).
  - Equilíbrio refeito depois das duas: 46,6% / 44,3% no nível 4 e 46,1% / 42,7% no nível 8 (sementes 300 e 911,
    792 partidas cada), mecânica em 74–83% das partidas e acerto longo em 69–79%.
- **Equilíbrio sem os quatro irmãos da leva** (pujithy, perseguida, lina, bento): estavam em obra ao mesmo tempo;
  64 rivais, N = 6 por lado e confronto, 768 partidas por medição (`out/travessia/zebunda/equilibrio.mjs`).
- **Trombada rara na IA contra IA** (0,00–0,01 por partida): a IA do Zé evita a Disparada quando o salto do rival o
  levaria à parede (§8) e a IA rival raramente pula na hora; a regra é coberta pelos testes de parede, cantos, salto e
  último quadro ativo, e pelo cenário `zbnMecanica` (`mecanica.png`, quadro "trombada: TOIM!").

## 10. Provas da prévia e do aceite

Começar em `tests/zebunda.test.mjs` usando `loadSim()`. A primeira prévia joga via cenário próprio com
`GAME.reset('zebunda', 'tide', 'mercado')`. Registrar capturas em `out/travessia/zebunda/`.

- [ ] Antes da implementação, confirmar a falha pelo comportamento ausente. Depois testar entrada real,
  119/120 u, os dois sentidos, defesa normal, aparo, armadura consumida uma vez, segundo impacto e agarrão.
- [ ] Exercitar os dois cantos, rival no canto, salto, contato e parede no mesmo quadro, limite de separação,
  último quadro ativo, reinício, KO e erro sem parede. Conferir exatamente 36 quadros de vulnerabilidade.
- [ ] Repetir a mesma semente e o replay com `structuredClone`. Espelhar Zé contra si mesmo e contra os
  três rivais de referência. Conferir a luta com regras de palco ligadas e desligadas.
- [ ] Testar os 49 golpes e os dez combos, dano real da cinemática, física, efeitos, sons, IA e equilíbrio.
  Revisar visual em movimento e os cartões em retrato e paisagem conforme o [guia MoveGo](../movego/GUIA-LUTADOR-5.md).
- [ ] Para o aceite final, conferir seleção em MARCIAIS, casa Mercado Noturno, selo 5.0, dicas e luta
  iniciada pelo menu, além dos critérios comuns do plano. Uma captura da prévia isolada não encerra esta etapa.
