# Ficha: Emiscero, o Deus da Tempestade (`emiscero`, prefixo `ems`, motor 5.0 MoveGo)

> **Versão antiga.** O lutador foi refeito em 22/12/2026; a ficha válida é [docs/3dmatrix/ficha-emiscero.md](../3dmatrix/ficha-emiscero.md).

Pedido do usuário em 6/12/2026: criar os cinco **MultiGods** (categoria `MULTIGODS`), todos no motor 5.0 (`MoveGo`).
**Emiscero** é **o Deus da Tempestade**. Ficha escrita pelo coordenador; o construtor completa a §9 antes de construir e
registra em "Decisões" qualquer ajuste.

## 1. Conceito

O lanceiro humano (`storm`) ergue um para-raios esperando que o céu responda; **Emiscero É o próprio céu em fúria**. Antigo
soberano das tormentas primordiais, carrega nos ombros a nuvem-bigorna onde nascem os furacões e nas costas o arco dos
Tambores Celestes. Quando seu punho corta o ar, a física obedece à lei real da tempestade: **primeiro fere a Luz do
relâmpago, instantânea; depois chega o Som do trovão**, esmagando o espaço num segundo impacto sísmico.

- Nome no jogo: **Emiscero, o Deus da Tempestade**; curto **EMISCERO**; glifo **霆** (trovão fulminante).
- Aba: **MULTIGODS**. Cenário de casa: **`storm`**. Plano de luta: `poke` / `rush` híbrido (pressão em dois tempos com
  Relâmpago + Trovão atrasado e armadilhas de Fulgurito).
- Referências de qualidade: Iara (`tide`), Monge do Vento (`wind`), Destiny (`destiny`), Rōnin (`ronin`) e Yǒng (`yong`).
  Desenho (`draw-emiscero*.js`) com **26 KB ou mais**, total entre **160 e 260 KB**, nenhum arquivo acima de 800 linhas.

## 2. Visual (ZERO lança — inconfundível com `storm` e `vendaval`!)

- **Silhueta:** colosso divino de ombros largos e peito aberto (`scale: 1.06`, `tw: 26`, braços fortes nus envoltos em
  manoplas de bronze celeste, postura de soberano marcial-divino). A 30% de tamanho destacam-se três elementos únicos:
  1. **O Arco de Tambores Celestes (`draw-emiscero-rig.js`, `drawBack`):** um grande halo circular de **5 tambores/esferas de
     bronze e trovão** (inspirado nos deuses primordiais do trovão, mas com geometria cósmica própria) flutuando atrás dos
     ombros com mola física; cada esfera tem o símbolo do trovão e acende em sequência antes de um estrondo!
  2. **Manto de Cumulonimbus Viva (`draw-emiscero-rig.js`):** sobre os ombros e descendo pela cintura/costas como um manto de
     nuvem densa azul-chumbo (`#232b3d` → `#121722`) dentro do qual **clarões internos âmbar/ciano acendem** nos golpes! Mais
     duas faixas longas de seda azul-tempestade com borda de ouro elétrico (comprimento travado ≤ 1,12×).
  3. **Corpo Fulgurítico:** pele bronze-azulada escura `#3a4659` (sombra `#1d2433`) sulcada por **veias de relâmpago vivo**
     (`#8cf0ff` e branco `#ffffff`), cabelos brancos/ciano erguidos para o alto como chamas de estática e chifres/coroa de
     ouro celeste `#e8b84b` na fronte.
- **Sem arma longa na mão:** luta de mãos nuas divinas, trovoadas de palma, pisões que racham o ar e arcos de plasma entre os
  punhos.
- **Sem sangue humano:** `look.bloodless: '#6fe7ff'` (faíscas de plasma e ozônio azul-elétrico; zere `view.wounds.length = 0`).

## 3. Mecânica: LUZ ANTES DO SOM — RELÂMPAGO INSTANTÂNEO, TROVÃO ATRASADO & FULGURITOS (`MoveGoWorld`)

**Atenção:** NÃO repita o `storm` (lança como para-raios no ponto mais alto que descarrega na terra) nem o `vendaval` (faixas
de corrente de vento desenhadas com bambu). A mecânica de Emiscero nasce da **diferença real entre a velocidade da luz e a do
som** + **núcleos físicos de Fulgurito no `MoveGoWorld`**.

### 3.1 Luz Antes do Som (Marca de Trovão Atrasado)
- Os golpes elétricos principais de Emiscero (`SN`, `SF`, `SU`, `HD` e o último golpe de certos pesados) acertam na hora com
  o **Clarão (a Luz)** e cravam no ar, na coordenada exata do impacto/disparo `(x, y)`, um **Epicentro Ionizado**!
- Após um compasso determinístico proporcional à distância entre Emiscero e o Epicentro —
  `atraso = clamp(18 + Math.round(|x - F.x| / 22), 18, 42)` quadros — chega **O TROVÃO (o Som)**: uma onda de choque física
  concêntrica estoura naquele ponto (28 a 38 de dano, empurrão/lançamento curto que **estende combos enquanto Emiscero já se
  move livremente** ou obriga quem bloqueou o Relâmpago a respeitar o segundo pulso!). Até 2 Epicentros de Trovão podem estar
  armados ao mesmo tempo.

### 3.2 Fulguritos / Esferas de Bigorna no `MoveGoWorld` (`F.emsW = W.st`)
- Com **`SD` Semear Fulgurito** (ou quando um Trovão toca o chão), cai/nasce no palco uma **Pedra de Fulgurito Eletrizada**
  (até **3 corpos físicos** num `MoveGoWorld` na simulação, `Float64Array`, usando exclusivamente `mg-math.js`, roladas pelo
  gerente único `PROJ.emsMestre` em `projStep` invisível à IA rival: `solid: true`, `x = 1e6`, dono trocado, `P.t = 99`).
- Os Fulguritos pesam, quicam no chão e **são arremessados pela onda de choque de qualquer Trovão próximo** (virando
  projéteis físicos de rocha fundida e raio quando passam de 6,5 u/q!).
- **`SB` Arco Voltaico (a grande assinatura, recarga 85 q):** Emiscero bate os dois punhos e fecha um **circuito de relâmpago
  contínuo** ligando **o próprio corpo → todos os Fulguritos ativos em cadeia**! Tudo o que estiver sobre as linhas retas
  desse polígono de raio leva o choque instantâneo (54 de dano) **E** arma simultaneamente um **Trovão Atrasado** em cada
  Fulgurito da rede! Posicionar um Fulgurito atrás do rival e fechar o `SB` Arco Voltaico prende o rival entre a Luz e o
  Trovão! Respeite `O.pinv` e `reflect`.

## 4. Status

Vida `1030`, `walkF: 240`, `walkB: 205`, `run: 590`, `weight: 1.10`, `maxJumps: 2`, `airDashes: 1`. Pesado, sonoro e
explosivo; cada soco e pisão sacode os 5 Tambores Celestes nas costas (mediana um fio acima em força: L1 ~33, H ~80, K ~52,
HF ~76).

## 5. Especiais e dez combos fluidos

- `SN` **Lança de Luz** (feixe instantâneo horizontal curto-médio que deixa Epicentro de Trovão atrasado na ponta!) · `SF`
  **Investida de Relâmpago** (vira um risco quebrado em ziguezague para a frente, atravessa e deixa Trovão atrasado no meio
  do rastro) · `SD` **Bigorna Celeste** (arremessa um Fulgurito físico pesado no chão à frente, que quica e fica ativo) ·
  `SU` **Coluna de Raios** (salto ascendente envolto em trovoada antiaérea + Trovão atrasado na base) · `SB` **Arco
  Voltaico** (fecha o circuito elétrico entre Emiscero e todos os Fulguritos ativos + arma Trovões neles!) · `HD` **Rufar
  dos Cinco Tambores** (bate o pé com 1 golpe de armadura; onda curta que arremessa Fulguritos próximos para a frente) · `HB`
  **Punho Barométrico** (queda súbita de pressão que suga o rival e os Fulguritos um passo para perto) · `JS` **Raio em
  Diagonal** · `JSD` **Queda do Trovão** (desce como meteoro elétrico quicando Fulguritos) · `X` Supremo.
- **Dez combos fluidos** (`LC..KCB`), pelo menos três usando o compasso de Relâmpago → Trovão atrasado segurando o rival no
  ar e o circuito `SB` Arco Voltaico nos Fulguritos!

## 6. Supremo — **Sinfonia dos Cinco Trovões** (≥ 260 de dano)

Emiscero flutua até o alto enquanto o céu fecha numa supercélula negra iluminada por relâmpagos dourados e cianos. Os **5
Tambores Celestes** crescem ao redor do palco formando um pentágono gigante no céu. Em cinco batidas de mão na velocidade da
luz, cinco raios brancos cegantes cruzam o rival em estrela (quase em silêncio agudo, só o chiado de ozônio — a Luz!); um
instante de vácuo absoluto engole o som, e então **chegam os cinco Trovões juntos** rachando a tela em ondas concêntricas
enquanto Emiscero despenca do olho da tempestade cravando o rival no chão (~296 de dano).

## 7. Sons e HUD

- **Sons (`sfx-emiscero.js`):** contraste dramático entre a **Luz** (estalo elétrico seco, agudo e crocante de arco voltaico)
  e o **Trovão** (estrondo grave profundo de tambor *taiko* celeste + sub-grave que treme o peito quando a onda estoura!).
- **HUD (`draw-emiscero-extra.js`):** o arco dos 5 pequenos tambores mostrando quantos Fulguritos físicos estão no palco
  (1 a 3 acesos em ciano), anéis pulsantes indicando Trovões prestes a estourar e a recarga do Arco Voltaico.

## 8. IA (`AI_PLUS.emiscero`)

Semeia Fulguritos com `SD` e ataca com `SN`/`SF` aproveitando a pressão do **Trovão atrasado** para continuar ofensiva;
**aciona `SB` Arco Voltaico quando o rival está na linha entre Emiscero e um Fulgurito** (a jogada assinatura, medida nas
partidas!). Equilíbrio **40–60%** nos níveis 4 e 8 contra os 55 lutadores prontos.

## 9. Tabela dos 49 golpes

Quadros em `s/a/r` (preparo, ativo, recuperação). **⚡** = crava um Epicentro (o Trovão estoura depois, 28 a 38 de dano,
fora do golpe). Danos do golpe em si; nos combos fluidos, a soma das etapas.

| comando | nome | o que faz | dano | s/a/r |
|---|---|---|---|---|
| `L1` | Palma de Faísca | palma aberta reta, a faísca estala entre os dedos | 33 | 5/3/12 |
| `L2` | Cotovelo de Bigorna | o cotovelo de trás entra curto, o ombro gira junto | 33 | 6/3/14 |
| `H` | Punho do Trovão Rolante | o braço vai atrás, os cinco tambores acendem em fila e o soco reto sai com a onda de ar ⚡ | 80 | 13/4/20 |
| `HF` | Frente Fria | avança de ombro com o manto de nuvem inflado como frente fria | 76 | 14/5/20 |
| `HU` | Gancho de Bigorna | agacha e o punho sobe como a nuvem-bigorna; lança | 64 | 11/5/21 |
| `K` | Chute de Rajada | chute frontal reto, o manto estala atrás | 52 | 8/4/14 |
| `KD` | Rasteira de Granizo | rasteira baixa que derruba | 50 | 9/5/17 |
| `JL` | Palma que Cai | palma no ar, para a frente e para baixo | 34 | 5/4/11 |
| `JK` | Joelho de Cúmulo | joelhada no ar | 46 | 6/5/12 |
| `JH` | Martelo de Saraiva | os dois punhos juntos descem; quica no chão | 62 | 9/7/13 |
| `JLD` | Palma em Raio Baixo | palma em diagonal para baixo | 36 | 5/4/12 |
| `JHD` | Pisão de Trovoada | pisão no ar que mergulha curto; quica no chão | 60 | 8/6/14 |
| `JKD` | Calcanhar de Granizo | calcanhar em machado de cima para baixo | 50 | 7/5/13 |
| `SN` | Lança de Luz | feixe instantâneo curto-médio (até ~330 u); Epicentro no ponto do acerto ou na ponta do feixe ⚡ | 42 | 12/3/20 |
| `SF` | Investida de Relâmpago | vira um risco em ziguezague, atravessa o rival e deixa o Epicentro no meio do rastro ⚡ | 58 | 10/10/16 |
| `SD` | Bigorna Celeste | arremessa um Fulgurito físico à frente, que quica e fica no palco (até 3) | 48 (a pedra) | 12/3/22 |
| `SU` | Coluna de Raios | sobe envolto na trovoada (invulnerável no começo), três acertos; Epicentro na base ⚡ | 74 | 5/12/22 |
| `SB` | Arco Voltaico | bate os punhos e fecha o circuito corpo → Fulguritos: choque em quem estiver nas linhas e um Trovão armado em cada pedra; sem pedra, só o estalo das palmas; recarga 85 | 54 (circuito) / 36 (palmas) | 10/4/18 |
| `HD` | Rufar dos Cinco Tambores | pisão com armadura de 1 golpe; onda curta que arremessa os Fulguritos próximos para a frente ⚡ | 58 | 14/5/20 |
| `HB` | Punho Barométrico | a pressão despenca: suga o rival e os Fulguritos um passo para perto | 44 | 12/8/18 |
| `JS` | Raio em Diagonal | no ar, um raio para a frente e para baixo; Epicentro no ponto ⚡ | 44 | 8/3/16 |
| `JSD` | Queda do Trovão | desce como meteoro elétrico; ao pousar, a onda quica os Fulguritos | 64 | 6/12/16 |
| `X` | Sinfonia dos Cinco Trovões | supremo com cinemática (§6) | 296 | 16/8/24 |
| `LF` | Palma que Avança | passo longo à frente com a palma | 34 | 7/3/14 |
| `LU` | Palma ao Céu | palma para cima, antiaérea | 32 | 6/4/14 |
| `LD` | Faísca Rasteira | palma baixa agachado (baixo) | 30 | 5/3/13 |
| `LB` | Revés de Estática | revés que puxa o rival um pouco | 32 | 6/4/15 |
| `KF` | Pé de Rajada | chute de empurrão avançando | 54 | 9/4/16 |
| `KU` | Lua de Cirro | chute crescente para cima; lança curto | 50 | 9/5/18 |
| `KB` | Coice do Trovão | gira de costas e dá o coice | 56 | 10/4/18 |
| `LC` | Tempestade de Palmas | três palmas no ritmo dos tambores e a palma final com Clarão no peito ⚡ | 122 | 3/36/22 |
| `LF2` | Segunda Palma | a palma de trás avançando | 30 | 6/3/15 |
| `LCF` | Frente de Rajada | palma, cotovelo, joelho e a ombrada que arremessa contra a parede ⚡ | 126 | 3/40/22 |
| `LD2` | Faísca no Joelho | palma baixa e joelho | 28 | 6/3/15 |
| `LCD` | Granizo no Chão | duas palmas baixas, a rasteira e o martelo que crava no chão (quique) | 120 | 3/30/24 |
| `LU2` | Palma em Subida | a palma sobe junto com o rival | 30 | 7/4/19 |
| `LCU` | Escada de Relâmpagos | sobe com o rival em três palmas, crava o Epicentro nele e desce: o Trovão estoura com ele ainda no ar ⚡ | 118 | 3/36/22 |
| `LB2` | Revés Duplo | o segundo revés | 30 | 6/4/16 |
| `LCB` | Retorno do Raio | revés, vira risco de luz e reaparece nas costas do rival; palma e coice que o mandam para o outro lado | 125 | 3/34/22 |
| `K2` | Segundo Chute de Rajada | o chute com a outra perna | 40 | 6/4/15 |
| `KC` | Tambor de Guerra Celeste | quatro chutes no ritmo dos cinco tambores (cada um acende) e o giratório com Clarão ⚡ | 135 | 3/40/22 |
| `KF2` | Pé que Avança | o segundo chute avançando | 38 | 6/4/15 |
| `KCF` | Bigorna no Caminho | lança um Fulgurito por cima do rival, empurra-o contra a pedra e fecha o Arco Voltaico entre o corpo e a pedra (arma o Trovão nela); pisão final | 140 | 3/44/22 |
| `KD2` | Rasteira Dupla | a segunda rasteira | 38 | 6/4/16 |
| `KCD` | Granizo Pesado | rasteira, calcanhar em machado e pisão com onda (derruba, quica) | 130 | 3/34/24 |
| `KU2` | Lua Dupla | o segundo chute crescente, sobe | 40 | 7/4/19 |
| `KCU` | Trovão Suspenso | chute que lança, dois chutes subindo, crava o Epicentro e desce: o Trovão segura o rival no ar ⚡ | 128 | 3/38/22 |
| `KB2` | Coice Duplo | o segundo coice | 42 | 6/4/16 |
| `KCB` | Circuito Fechado | coice, salto por cima do rival com o manto aberto e, do outro lado, a palma dupla que fecha o circuito nele (com Fulgurito no palco, o raio passa pela pedra e arma o Trovão nela) | 132 | 3/38/22 |

### 9.1 Decisões do construtor

- **Atraso do Trovão:** `clamp(18 + Math.round(|x − F.x| / 22), 18, 42)` exatamente como a §3.1: o argumento é um valor
  absoluto (igual nos dois lados do espelho, a negação é exata) e o `Math.round` é determinístico, então o atraso é o
  mesmo nos slots 0 e 1. O dano do Trovão cresce com o atraso: `28 + floor((atraso − 18) × 10 / 24)` (28 colado, 38 no
  atraso máximo), recompensando o Relâmpago de longe.
- **Epicentros e cargas:** os dois Epicentros da §3.1 são os do Relâmpago (golpes ⚡); um terceiro empurra o mais velho
  para fora (ele se apaga sem estourar). Os Trovões que o Arco Voltaico arma ficam **na própria pedra** (um por
  Fulgurito, até 3) e não contam nesse limite; acompanham a pedra se ela rolar.
- **Trovão que toca o chão** (estoura a menos de 40 u do chão) crava um Fulgurito novo só se houver menos de 3 e nenhum
  a menos de 110 u (senão o palco enche); o Trovão que nasce numa pedra (Arco Voltaico) nunca cria pedra.
- **Quem o Trovão empurra:** só os Fulguritos do próprio Emiscero (num Emiscero contra Emiscero, cada um mexe as suas
  pedras); pedra arremessada acima de 6,5 u/q (390 u/s) vira projétil e acerta o rival.
- **Chutes nas pedras:** golpe do rival que toca um Fulgurito o chuta longe sem dano; os golpes de **pé** do Emiscero
  chutam a pedra contra o rival (projétil). Pedra com mais de 720 quadros (12 s) se desfaz.
- **Respeito ao rival:** Trovão, pedra e circuito testam a hurtbox no gerente, depois dos dois slots; `O.pinv` deixa
  passar (as pedras continuam armadas); a janela de `reflect` do rival dissipa o Trovão e rebate o circuito (as pedras
  perdem a carga).
- **Supremo:** abre com 14, cinco raios de 24 (a Luz, quase em silêncio), vácuo, cinco Trovões de 20 e a queda final de
  62: 296. A caixa de abertura alcança 280 u (com 260 o supremo não conectava no rival a meia distância). Ele flutua com
  os pés a −175 a −195, 250 u ao lado da vítima (com −250 a −270, a coroa e o rosto ficavam atrás da barra de vida em 76
  quadros da cinemática, medido com a câmera do supremo em `out/multigods/emiscero/sup-cabeca.mjs`).
- **Lança de Luz:** alcance de 330 u, como a §4 pede: a caixa vai até 330, o risco desenhado acaba em 330 e o
  Epicentro crava na ponta (330) quando não bate em ninguém. Antes a caixa ia a 365 e o risco a ~520.
- **Radar do Trovão para a IA:** a IA do nível 5 para cima ignora projétil que anda a menos de 30 u/s e calcula a
  chegada como distância / velocidade. O radar `emsTrovao` fica a t unidades do rival e anda até ele a 60 u/s, então a
  chegada que ela calcula é o número de quadros até o estouro (t ≤ 12). Ele só existe se o estouro alcança o rival
  (228 u: a onda de 108, o corpo e um passo), para nenhum radar parado ficar na frente da lista escondendo outra ameaça.
- **Acerto à distância não conecta o golpe atual:** o Trovão e a pedra guardam e devolvem `connected` e `confirmed` do
  Emiscero (`emsContact`, como o `dream.js` e o `infernal.js`); um golpe que errou não ganha cancelamento nem
  continuação de combo da IA porque o Trovão acertou no meio dele. O choque do Arco continua marcando (é o acerto do
  próprio `SB`).
- **Mesclas do corpo:** pouso do pulo em 6 quadros (`'air>land'`; com 4 a cabeça saltava 51 u e a mão 62 u no quadro
  do pouso, com 6 ficam 30 e 31, contra 21 da queda) e frenada em 8 (`'run>brake'`; o pé plantado deslizava 1,70 u, com
  8 desliza 1,41). Com 8 no pouso a deriva do pé depois do `SU` subia para 3,2 u; 6 deixa 0,3 a 1,4.
- **Paleta clareada:** a pele `#3a4659` e o manto `#232b3d` da §2 sumiam nos palcos escuros a 30% (`lava`, `abismo`).
  Pele `#5a6a8a` (sombra `#323d56`, luz `#8597ba`) e manto `#3a4662` (fundo `#1e2537`, borda `#9aa8c6`): continua
  bronze-azulado e nuvem de chumbo, mas a silhueta se segura sem depender só das veias.
- **Simetria do espelho:** numa troca de golpes, o segundo atacante já está em `hitstun` quando o acerto dele é aplicado
  (`combatStep`); por isso o golpe de cada um fica guardado no começo do quadro (`F.emsMv`) e o Arco Voltaico é decidido
  na fase 1 do gerente (`emsArcGo`). Os golpes que chutam pedras também são lidos antes de qualquer acerto do quadro
  (Trovão, pedra, Arco): sem isso, quem levava a pedra do outro no mesmo quadro em que a rasteira tocava a própria pedra
  chutava num slot e não no outro (roteiro 16 do revisor, q901). Emiscero × Emiscero dá igual bit a bit nos dois slots.
- **Ajustes de golpe para os combos ligarem:** o `KB` empurra reto (`kb [380, 0]`; com o lançamento de antes o rival ia
  ao chão e o `KB2` errava) e o `KB2` e o `LU` ganharam alcance; a rasteira (`KD`/`KD2`) estende o pé de apoio
  (`fB −60`, `fF −56`) para o corpo do 5.0 não arrastar o braço na volta; o fim da Escada de Relâmpagos (`LCU`) desce
  mais cedo e suave; o `emsRise` (decolagem) leva a mão de trás junto do corpo.
- **Pano que cai:** manto e faixas são cordas de Verlet (`PhysRope`), mas o amortecimento do motor é sobre a velocidade
  do mundo e fazia o pano boiar quando ele caía e virar prancha na decolagem. Agora o arrasto é relativo ao corpo
  (`emsDragWith`, velocidade relativa travada em 9 u/q), a aceleração para baixo do quadril no ar passa para o pano, e
  cada segmento fica num cone em volta do "para baixo" do mundo (75° no chão, 120° no ar), com o comprimento travado em
  1,1×. Testado em `tests/emiscero.test.mjs` ("pano que cai").
- **Pedra que para:** no chão, a pedra que não está perigosa perde 14% da velocidade e 25% do giro por quadro
  (`emsGroundDrag`); sem isso rolava ~130 quadros antes de assentar e o Arco quase nunca achava o rival entre ela e o
  corpo.
- **Status:** os da §4 (vida 1030 no quartil de cima; peso 1,10), sem mudança.
- **Choque do Arco Voltaico:** atordoa 18 quadros (10 na guarda), não 30: com 30 o rival preso na linha tomava o combo
  inteiro de graça. A ficha não fixa esse número; o dano (54) e a recarga (85) ficam os da §3.2.
- **Equilíbrio fora da faixa (decisão do usuário, guia §14).** Com as alavancas que a ficha deixa livres, o Emiscero
  fica acima de 60%: N = 6 por lado, 56 rivais, sementes 300 e 911, com as correções da revisão — normal 63,2% e
  66,7%, mestre 69,9% e 69,0% (antes do choque de 18: 67,6% e 67,6%, 76,5% e 78,4%). Com os acertos da mecânica
  desligados (a CPU ainda gasta os especiais nela) ele cai para 37 a 45%: o excesso é o Trovão estendendo combos (65 a
  68% dos Trovões pegam o rival já preso), não os golpes de base, que estão na mediana. Já medido sem efeito ou com
  efeito contrário: a vontade da IA na mecânica pela metade, o raio do Trovão, o lançamento e o atordoamento do Trovão,
  a armadura do Rufar, a invulnerabilidade da Coluna, um radar do Arco para a IA rival e a recarga do Arco em 180. As
  opções que caem na faixa mudam vida e dano e ficam para o usuário: vida 920 e golpes ×0,85 (a recomendada pela
  revisão: normal 49 a 50%, mestre 55 a 56%), ou vida 950, golpes ×0,85 e Trovão ×0,75 (normal 52 a 54%, mestre 54 a
  55%); o supremo fica fora do corte. Detalhes em `out/multigods/emiscero/pedidos.md` e `relatorio.md`.