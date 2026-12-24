# Mapa: o que mais cabe nos cenários e na dinâmica da luta

Levantamento de 16/12/2026. Primeiro, o que já existe e os limites do motor. Depois, as ideias por família, com custo e
risco. No fim, uma sugestão por cenário e uma ordem para fazer.

## 1. O que já existe

| Camada | O que faz | Onde |
|---|---|---|
| Itens | Qualquer lutador pega um prop do chão. Quatro usos: `throw`, `swing`, `shield` e `trap` (`boom`/`fire`). São 39 props nos 13 cenários antigos, mais 3 em cada um dos 4 novos. | `src/engine/itens.js`, `props.js`, COMBOS §4k |
| Elementos fixos | Nove tipos: lustre (cai), barril (explode), gêiser (ciclo com aviso), brasa, liso, varal, gongo, cadinho e fonte (solta item). A Tempestade é o único cenário sem nenhum. | `src/engine/fixos.js`, `src/palco/*.js` |
| Regras de palco | Três regras: Balanço (convés inclina, amurada quebra, homem ao mar), Maré (recife) e Arrebentação (onda no quebra-mar). | `src/rules/*.js` |
| Zonas do Bastidor | Quatro tipos: `hazard`, `water`, `fixture` e `ledge`. **`ledge` está declarado e nada o usa.** | `src/engine/bastidor.js` |
| Corpos sólidos | Projétil com `solid` bloqueia o lutador (pilar de jade do ShenHuan). | `solidPush` em `src/engine/projectile.js` |
| Parede | Quique, deslizar e pulo na parede. O dano na parede é só visual (3 estados). | `fighter.js`, `src/scene/paredes*.js` |
| 3D e som | Relevo (17 cenários, 24 modelos do Blender), som 3D, foley por superfície e acústica por cenário. Tudo só apresentação. | `src/v4/relevo.js`, `src/audio/som3d.js` |
| IA | Nos níveis 6 a 9, a IA já pega e usa itens e foge dos elementos fixos. | `itmAi`, `ai-brain.js` (`AI_FIX_LEAD`) |

**Limites do motor.** Valem para tudo o que vier:
- Toda mecânica nova roda na simulação: determinística, a 60 Hz, com estado em `M` só de números e textos (o replay copia
  com `structuredClone`) e um prefixo próprio.
- A mecânica fica atrás da chave **Regras de palco** (`opts.fixtures`), para a impressão digital dos testes antigos não mudar.
- As regras de sempre continuam: dano com piso de 1 de vida (o cenário não nocauteia sozinho), e nada mexe em quem está
  em combo, agarrado ou em cinemática.
- A IA precisa conhecer a novidade, senão ela vira armadilha só contra o humano.
- O desenho entra pelo Relevo 3D (modelo do Blender) e o som pelo `sfx-relevo`/foley, como já é feito.
- **A decisão de 10/12 continua valendo:** parede que quebra e leva para outro cenário (transição) ficou de fora. Este mapa respeita isso.

## 2. Famílias de ideias

O custo vai de **B** (baixo, cabe no que existe) a **A** (alto, mexe no núcleo do movimento).

### 2.1 Cordas, correntes e balanço (custo M)

O lutador agarra uma corda no ar, se pendura, balança e solta com impulso. O estado novo é `rope`, no molde do estado
`wall`, que já existe (agarrar segurando a direção, soltar com pulo). A corda é um pêndulo na simulação, só com números.

| Variante | Como funciona | Cenários |
|---|---|---|
| Corda pendurada | Pula, encosta e agarra. Balança com ←/→. O pulo solta com a velocidade do balanço. Pode dar golpe aéreo saindo da corda. Levar golpe solta. | Convés (cordame), Bambuzal (cipó), Fundição (corrente do guindaste) |
| Tirolesa | Cabo inclinado: agarra numa ponta e desliza até a outra. No caminho, um chute é um golpe com o dobro do empurrão. | Mercado (o varal em diagonal), Telhados (cabo entre beirais) |
| Corrente com peso | Golpear o peso faz ele balançar e acertar quem estiver no arco. É o lustre, só que como pêndulo e de volta. | Convés (âncora, que já existe em 3D), Fundição (gancho), Templo (sino) |
| Corda que rompe | Aguenta N segundos ou um golpe forte e cai junto com quem estiver nela. | Abismo, Necrópole |

Risco: golpes aéreos que supõem queda livre. Saindo da corda, o lutador vai para `air` e não ataca da corda, o que
mantém os golpes intactos.

**Feito (fase 2, 16/12/2026):** corda pendurada no Convés (cordame), Bambuzal (cipó) e Fundição (corrente do guindaste),
corda que rompe no Abismo, tirolesa no Mercado e nos Telhados, e o peso em pêndulo no Convés (âncora), na Fundição (gancho)
e no Templo (sino), em `src/engine/cordas.js` (estados `rope` e `zip`, prefixo `crd`) com zonas em `src/palco/cordas.js`,
IA em `src/ai/ai-cordas.js`, modelos em `tools/relevo/pecas/cordas.py` e sons em `src/audio/sfx-cordas.js`. Números e
comandos em COMBOS §4j (Cordas, tirolesa e pêndulos). A Necrópole ficou sem corda (o Abismo já tem a que rompe).

### 2.2 Plataformas e altura (custo A)

Hoje o chão é `F.y = 0` em toda a arena (`fighter.js:685`). Plataforma exige trocar isso por `groundAt(M, x)` e revisar
tudo que supõe y = 0: pouso, quique no chão, OTG, props, projéteis rasteiros, sombras, câmera e IA.

| Variante | Como funciona | Cenários |
|---|---|---|
| Plataforma de mão única | Sobe pulando por baixo. ↓ + pulo desce por ela. Fica alta, a 180–260, em um trecho do palco. | Telhados (beiral), Mercado (toldo firme), Necrópole (degrau do altar) |
| Degrau ou desnível | O chão tem dois níveis, ligados por uma rampa ou degrau. | Templo (escadaria), Recife (banco de areia), Lunar (cratera) |
| Plataforma móvel | Sobe e desce, ou anda, num ciclo, levando quem está em cima. | Fundição (elevador de carga), Acreção (rocha em órbita) |
| Toldo elástico | Cair em cima quica alto, e quem está em cima fica vulnerável por baixo. | Mercado, Beco |

Recomendação: protótipo em **um** cenário (Telhados), com uma só plataforma de mão única. Só depois estender. Esta é a
família que mais muda a luta, e também a que mais pode quebrar golpes de lutadores.

**Feito (fase 5, 16/12/2026):** plataforma de mão única nos Telhados (beiral, topo a 240) e no Beco (patamar da escada
de incêndio, topo a 240), em `src/engine/plataformas.js` (prefixo `plt`, só com as Regras de palco). O chão virou
`pisoY(F)`/`pltFloor` e quem está em cima roda num referencial local, então nenhum roteiro de lutador mudou. Medido o
elenco inteiro (71 lutadores, 3.653 golpes, `tools/plataformas-elenco.mjs`). Sobraram 5 casos documentados no COMBOS §4n.
Toldo firme do Mercado, degrau da Necrópole, desnível e plataforma móvel ficaram para depois.

### 2.3 Obstáculos sólidos (custo B a M)

Reaproveita o `solidPush` do pilar de jade: um corpo fixo do cenário bloqueia a passagem e os projéteis, e quebra depois de N golpes.

**Feito (fase 3, 16/12/2026):** barricada, coluna e muro baixo nos sete cenários da tabela, em `src/engine/obstaculos.js`
com modelos 3D por estado (inteiro, rachado, destroços/tombado) e IA de nível 6 a 9 (ver `docs/COMBOS.md`, fase 3).

| Variante | Como funciona | Cenários |
|---|---|---|
| Barricada quebrável | Caixotes empilhados no meio do palco. Bloqueiam e quebram em 3 golpes, soltando um item. | Beco, Mercado, Quebra-Mar |
| Coluna | Bloqueia projéteis e permite quique e pulo de parede no meio do palco. Racha e cai depois de vários quiques. | Necrópole, Santuário, Templo |
| Muro baixo | Bloqueia quem anda, mas não quem pula. Projétil rasteiro bate, aéreo passa. | Templo (mureta), Recife (rocha) |

### 2.4 Elementos fixos novos (custo B)

Entram no `fixos.js` do mesmo jeito que os nove de hoje, como zona `fixture` com `type`.

**Feito (fase 1, 16/12/2026):** para-raios e vento na Tempestade, canhão, portal, espelho/cristal, areia, gravidade baixa,
gelo, esteira, alavanca e comporta, em `src/engine/fixos-novos.js` com modelos 3D próprios (ver `docs/COMBOS.md` §4j).
Ficaram de fora o vento dos Telhados e o sino finalizador (só apresentação).

| Tipo | Como funciona | Cenários |
|---|---|---|
| Alavanca | Golpear liga ou desliga algo do cenário (o vapor, a luz, a comporta). O dono do golpe não escolhe o efeito, só a hora. | Fundição, Lux, Quebra-Mar |
| Canhão | Um golpe forte nele dispara uma bala na horizontal, que acerta quem está na linha (os dois). Tem recarga longa. | Convés |
| Para-raios | Durante a tempestade, cai um raio no para-raios a cada ciclo, com aviso. Quem está perto leva choque e o metal na mão atrai. | **Tempestade** (o único cenário sem elemento fixo) |
| Vento | Rajada em ciclo que empurra lutadores soltos, projéteis e props para um lado. | Tempestade, Telhados |
| Portal | Entra numa fenda e sai na outra ponta, com a mesma velocidade. Projéteis também passam. | Abismo, Acreção |
| Espelho ou cristal | Reflete projéteis que batem nele e racha depois de três. | Lux, Santuário, Abismo |
| Areia movediça | Parado ali afunda e anda mais devagar. Pular sai. | Necrópole |
| Gravidade baixa | Faixa do palco com metade da gravidade: pulo alto e malabarismo longo. | Lunar, Acreção |
| Gelo | Chão liso que, ao contrário do `liso`, vale também para andar e frear. | Templo |
| Esteira | Correia que leva quem está em cima. Golpear o motor inverte o sentido. | Fundição |
| Sino ou gongo finalizador | Nocautear o rival contra ele dá uma cena especial de fim. Só apresentação. | Templo, Telhados |

### 2.5 Itens e usos novos (custo B a M)

Hoje o `use` pode ser `throw`, `swing`, `shield` ou `trap`. Usos novos possíveis:

| `use` novo | Como funciona | Exemplo |
|---|---|---|
| `hook` | Gancho ou corrente: o Pesado puxa o rival para perto (como o ímã do Magnus, mas num lutador). | Corrente da Fundição, croque do Convés |
| `glide` | Segurar no ar faz planar. O Pesado vira um golpe que desce. | Guarda-chuva de papel (Mercado, Bambuzal) |
| `eat` | Uso único que cura pouco (10–15) e demora: dá para ser punido no meio. | Bao do Mercado, oferenda do Templo |
| `smoke` | Bomba de fumaça: some da vista por 2 s. A IA também perde o alvo. | Beco |
| `net` | Rede arremessada que prende por pouco tempo, como um agarrão à distância. | Convés, Quebra-Mar |
| `ball` | Quica nas paredes e no chão sem quebrar e acerta quem passar. | Lunar (pedra leve), Recife (coco) |

Eventos de item: uma caixa cai do céu (Convés, de um mastro) ou alguém joga um item pela janela (Beco). Tudo pelo
relógio da luta, sem acaso fora da semente.

**Feito (fase 4, 16/12/2026):** os seis usos (`hook`, `glide`, `eat`, `smoke`, `net`, `ball`) com itens próprios nos
cenários da tabela, e os eventos de item pelo relógio (caixa do mastro no Convés, janela do Beco, vendedores do Mercado),
em `src/engine/itens-novos.js` (catálogo separado em `src/palco/itens-novos.js`, IA em `src/ai/ai-itens-novos.js`). Só com
itens + Regras de palco. Ver COMBOS §4k e §4m.

### 2.6 Paredes que mudam a luta (custo B)

Hoje a parede racha só no desenho. Dá para o estado da parede passar para a simulação, sem transição de cenário:

**Feito (fase 3, 16/12/2026):** elástica (Bambuzal), que rasga (Mercado, Telhados), perigosa (Lava, Beco, Tempestade) e ring
out (Quebra-Mar com a onda, Telhados pelo beiral), estado mínimo em `M.obsS` (`src/engine/obstaculos.js`).

| Variante | Como funciona |
|---|---|
| Parede elástica | Bambu ou rede: o quique sai mais forte e mais alto, bom para malabarismo. |
| Parede que rasga | Papel: com estado 2 não quica mais, só para. Muda o jogo de canto. |
| Parede perigosa | Espinhos, brasa ou cerca elétrica: o quique tira dano fixo pequeno. |
| Ring out | Como o Homem ao Mar do Convés, estendido a mais cenários: o Quebra-Mar (onda leva) e os Telhados (cai do telhado, volta pela escada). |

### 2.7 Movimento e beirada (custo M)

**Ainda não feito:** fosso e água funda ficaram fora da fase 3 (pedem transição de chão e mexem em mais golpes).

**Feito (fase 5, 16/12/2026):** beirada nas plataformas da §2.2. Caindo perto da borda agarra; para dentro sobe, ↑ salta,
↓ larga, e golpe recebido solta (COMBOS §4n). Fosso e água funda continuam fora.

- **Beirada (`ledge`):** a zona já existe no Bastidor e está sem uso. Perto de uma beirada, agarra e sobe ou solta. Ela
  só faz sentido junto com plataformas (§2.2) ou fosso, e mostra que a ideia já estava prevista.
- **Fosso:** um buraco no chão que derruba e devolve pela lateral com dano. É a versão sem transição de "cair para o andar de baixo".
- **Água funda:** faixa onde não se corre e o pulo é mais baixo. É a Maré levada a outros cenários.

### 2.8 Clima e luz que mudam regras (custo B a M)

| Ideia | Efeito |
|---|---|
| Chuva forte | No Bambuzal, a partir de certo tempo, o chão todo fica `liso` leve. |
| Neve que acumula | No Templo, a neve junta onde ninguém pisa e um trecho com neve funda deixa o andar mais lento. |
| Escuridão | No Abismo ou Beco, quebrar o lampião apaga a luz. É só visual (silhuetas), a não ser que se queira que a IA também enxergue menos. |
| Plateia | No Mercado, os vendedores jogam um item para quem está perdendo por muito. É uma ajuda pequena, com regra clara. |

**Feito (fase 4, 16/12/2026):** chuva forte no Bambuzal, neve que acumula no Templo (fora da placa de gelo da fase 1),
lampião que quebra no Abismo e no Beco (só visual: a IA enxerga igual) e a plateia do Mercado, em `M.itnS`. Ver COMBOS §4m.

### 2.9 Peças 3D que podem virar simulação (custo B)

As peças do Relevo hoje só reagem. Algumas pedem para ser mecânica:
- **Âncora do Convés:** virar o pêndulo da §2.1. *Feito na fase 2: com as Regras de palco, a âncora decorativa sai e entra a do pêndulo.*
- **Escada de incêndio do Beco:** descer com o quique e virar plataforma curta (§2.2) ou corda (§2.1).
- **Anêmonas do Recife:** prender por um instante quem cai em cima delas (`trap` fixo).
- **Engrenagens da Fundição:** esteira (§2.4).
- **Sino de vento dos Telhados:** gongo pequeno (§2.4).

## 3. Sugestão por cenário

| Cenário | Já tem | Sugestão |
|---|---|---|
| Templo Nevado | lustre (sino), itens | gelo; mureta; corda do sino |
| Tempestade | só itens | **para-raios e vento** (preenche o único cenário vazio) |
| Arena de Lava | gêiser de lava | corrente de forja como pêndulo; parede perigosa |
| Abismo Violeta | gêiser (fenda) | portal; cristal refletor; corda que rompe |
| Beco do Pacto | barril (botijão) | barricada; fumaça; escada de incêndio como plataforma |
| Necrópole | lustre (braseiro) | areia movediça; coluna; degrau do altar |
| Acreção | jato de plasma | gravidade baixa; rocha em órbita (plataforma móvel) |
| Mar da Serenidade | jato de gás | gravidade baixa; cratera (desnível) |
| Recife | gêiser de água, Maré | anêmonas que prendem; rocha baixa |
| Quebra-Mar | barril de óleo, Arrebentação | alavanca da comporta; ring out pela onda; rede |
| Convés | barril de pólvora, Balanço | canhão; corda do cordame; âncora em pêndulo |
| Lux | lustre de cristal | espelho; alavanca da luz |
| Santuário | candelabro | coluna; espelho |
| Mercado | brasa, óleo, varal, barraca | tirolesa; toldo elástico; guarda-chuva (`glide`); bao (`eat`) |
| Bambuzal | poças, colmo | cipó; parede elástica de bambu; chuva forte |
| Fundição | vapor, cadinho | esteira; elevador; corrente do guindaste |
| Telhados | gongo, telhas soltas, mastro | **plataforma de mão única (protótipo)**; tirolesa; ring out |

## 4. Ordem sugerida

1. **Elementos fixos novos e a Tempestade** (§2.4). Custo baixo e o mesmo molde dos nove de hoje. Fecha o buraco do cenário sem nada.
2. **Cordas e pêndulos** (§2.1). Um estado novo, no molde do `wall`. É a mudança mais visível na luta que ainda não mexe no chão.
3. **Obstáculos sólidos** (§2.3), reaproveitando `solidPush`.
4. **Usos novos de item** (§2.5): `hook`, `glide` e `eat` primeiro.
5. **Plataformas** (§2.2), só depois, com protótipo nos Telhados. Antes de estender, medir quais golpes de lutador quebram.

Cada passo vem com teste de determinismo, cobertura na IA (níveis 6 a 9), modelo no Blender e som.

## 5. Na escolha de arena (16/12/2026)

`src/ui/stage-dinamicas.js` monta, a partir dos próprios registros da simulação (`palcoOf`, `FXN_ZONES`,
`CRD_ZONES`, `PLT_ZONES`, `OBS_ZONES`, `obsWallsOf`, `STAGE_PROPS`, `itnPropsOf`, `itnPalcoOf`), o que o Palco Vivo
põe em cada cenário, em cinco categorias: 機 Elementos, 繩 Movimento, 壁 Obstáculos, 器 Itens, 天 Clima e eventos.
- Paisagem: a carta do meio ganha a coluna "NO PALCO VIVO" com cada coisa pelo nome, e as cartas dos lados mostram os selos com a contagem.
- Retrato: os selos aparecem em todas as cartas, e uma faixa embaixo lista os nomes da arena do meio.
- Com a chave desligada, tudo fica esmaecido, com o aviso "PALCO VIVO DESLIGADO".
- Na tela de versus, uma linha em cima da faixa da arena resume o que vem, sem os itens.

Cenário com zona nova em qualquer um desses registros aparece sozinho. Um tipo novo só precisa ganhar o nome em
`DIN_NOME`. Captura: `node tools/shot.mjs arenas out/arenas/arenas.png --cols 3`, ou `arenas:<id>` para uma só.
