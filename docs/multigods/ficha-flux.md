# Ficha: Flux, a Deusa do Sol (`flux`, prefixo `flx`, motor 5.0 MoveGo)

Pedido do usuário em 6/12/2026: criar os cinco **MultiGods** (os deuses do multiverso, categoria `MULTIGODS`), todos no
motor 5.0 (`MoveGo`). **Flux** é a **Irmã Dourada**, deusa da luz e do sol, gêmea de **Ikra** (a Irmã Prateada, deusa dos
espelhos e reflexos). Arte de referência das duas irmãs: `out/multigods/referencia-gemeas.webp` (abra com Read antes de
desenhar). Ficha escrita pelo coordenador; o construtor completa a §9 (tabela dos 49 golpes) antes de construir e registra
em "Decisões" tudo o que ajustar.

> **Nota do coordenador (6/12/2026):** a arte das gêmeas é inspiração de clima, paleta e silhueta (halo, crescente,
> manto, máscara lisa); o desenho é autoral, no traço do Traços de Fúria. Leia também `docs/multigods/ficha-ikra.md`:
> as gêmeas têm de bater (mesma estatura, poses espelhadas, ouro × prata). A Ikra que aparece no seu supremo é desenhada
> no código deste lutador (`src/fx/flux-cine.js`), com a paleta e a silhueta da ficha dela; não dependa dos arquivos
> dela, que outro construtor escreve ao mesmo tempo.

## 1. Conceito

Antes de haver mundos, duas irmãs teceram o dia e o reflexo da noite no vazio entre os universos. Flux carrega a fornalha
primeira: não é fogo de lenha nem lava de vulcão, é plasma estelar obediente à gravidade das mãos dela. Serena, sem rosto
humano, fala em acordes de luz e molda pequenos sóis que orbitam, quicam e se fundem em supernovas.

- Nome no jogo: **Flux, a Deusa do Sol**; curto **FLUX**; glifo **日** (o Sol primordial).
- Aba: **MULTIGODS**. Cenário de casa: **`acrecao`**. Plano de luta: `zoner` (controle espacial com bilhar estelar e fusão).
- Referências de qualidade: Iara (`tide`), Monge do Vento (`wind`), Destiny (`destiny`), Rōnin (`ronin`) e Yǒng (`yong`).
  Desenho (`draw-flux*.js`) com **26 KB ou mais**, total do lutador entre **160 e 260 KB**, nenhum arquivo acima de 800
  linhas.

> **Decisão do coordenador (7/12/2026):** cabeça, rosto, membros e a irmã do supremo seguem
> `docs/multigods/gemeas-folha-comum.md`, que vale sobre esta ficha onde as duas discordarem (por exemplo: rosto esculpido
> com relevo em vez de oval liso, cabeça clara em vez de escura, membros contínuos com dedos).

## 2. Visual (inspirado em `out/multigods/referencia-gemeas.webp`, figura da esquerda)

- **Silhueta:** deusa celeste alta e esguia (`scale: 1.03`, postura ereta, queixo levemente erguido, mãos abertas de quem
  sustenta astros). Silhueta inconfundível a 30% pela **coroa-halo horizontal larga** sobre a cabeça + o **grande anel
  solar vertical flamejante** atrás dos ombros + o **manto longo bicolor** (cosmos escuro por fora, chama viva por dentro).
- **Pele/corpo celeste:** marfim estelar pálido `#ede6da`, sombra fria `#b8afa2`, contorno de tinta escura `#18110c` e fio
  de luz dourada `#ffe9a6` nas bordas.
- **Cabeça e máscara:** rosto liso de porcelana celeste sem olhos nem boca humanos, com um losango solar aceso `#ffd86b` na
  testa e queixo esculpido em ouro escuro `#8c6223`. Do topo da cabeça brota uma **cabeleira/cauda de chama solar viva**
  (`#fff4b8` → `#ff9d2e` → `#d94814`) que escorre para trás atravessando a auréola vertical (física de tiras de fogo sem
  esticar além de 1,10×).
- **Coroa e Auréola (aparelho físico em `draw-flux-rig.js`):**
  1. **Coroa-disco horizontal** em arco duplo de ouro polido (`#f3c45a`, sombra `#7a4f16`) presa à cabeça com leve atraso
     angular de mola.
  2. **Grande Halo Solar vertical** atrás da nuca/ombros (`drawBack`), com anel metálico dourado e língua de plasma solar
     que responde à inércia do tronco e pulsa conforme o número de Sóis ativos.
- **Vestes e Manto:** corpete negro-obsidiana `#1c1618` com recortes em V de marfim `#ece4d5` e frisos de ouro `#d8a33a` no
  peito e nos quadris; saia escura fluida até os pés. O **Manto Solar** cai dos ombros (`drawBack`, física de pano preso em
  cone/comprimento travado ≤ 1,12×): face externa em negro-estrelado `#1b141a` com poeira cósmica, face interna em **gradiente
  incandescente** (`#ffcf56` → `#ff7324` → `#9e2512`).
- **Pulsos e Orbe:** dois **aros de ouro flutuantes** (`#f2c14e`) orbitando os antebraços sem tocar a pele, e um **Sol em
  miniatura** levitando sobre a palma da frente quando nenhum golpe o lançou.
- **Sem sangue humano:** `look.bloodless: '#ffb347'` (centelhas e pó de ouro solar; zere `view.wounds.length = 0`).

## 3. Mecânica: SÓIS FÍSICOS & FUSÃO ESTELAR (simulação, determinística, simétrica)

Não repete `pulsar` (feixes giratórios presos ao corpo), `astra` (distância focal) nem `geleira` (espelhos parados). Aqui os
astros são **esferas físicas de verdade no `MoveGoWorld` dentro da simulação**.

### 3.1 Os Sóis (`MoveGoWorld` na simulação)
- Até **3 Sóis ativos** por Flux (`maxCorpos = 3`, `maxJuntas = 0`, cada Sol um corpo-raiz em `F.flxW = W.st`,
  `Float64Array` preservado por `structuredClone`). Use **somente `mg-math.js`** (`mgSin`, `mgCos`, `mgAtan2`, `MG_SQRT`),
  nunca `Math.sin`/`Math.hypot`/`Math.random`.
- Física dos Sóis: gravidade reduzida celeste (flutuam em arcos longos e quicam com elasticidade no chão `y = 0` e nas
  paredes simétricas `|x| = ARENA.half - folga`), mais uma **atração gravitacional mútua suave** quando há 2 ou 3 Sóis em
  campo (eles se curvam um na direção do outro!). Duram até 420 quadros se não fundirem antes.
- **Gerente único** (`PROJ.flxMestre`, `solid: true`, `x = 1e6`, dono trocado, `P.t = 99` para **não afetar a IA rival** —
  meça isso!): anda o mundo de cada Flux na ordem dos slots (0 depois 1) em `projStep` e resolve colisões e acertos de
  forma 100% simétrica, inclusive em `Flux × Flux`. Enquanto um Sol viaja rápido (≥ 7 u/q), um radar leve permite reação
  honesta sem travar a IA quando o Sol paira lento. Respeite `O.pinv` e a janela de `reflect` do rival (um Sol refletido
  troca de dono ou rebate contra Flux!).

### 3.2 Rebater e Fundir (a assinatura)
- **Nascer:** `SN` (**Semente Estelar**) lança um Sol reto-curvo à frente; `SD` (**Poço de Luz**) planta um Sol estacionário
  pairando a meia altura; `SU` (**Zênite**) ergue um Sol alto acima do palco.
- **Bilhar Estelar (rebater com o corpo):** qualquer golpe pesado ou chute de Flux cuja caixa toque um Sol próprio dá um
  **impulso físico dirigido** nele (`applyImpulse`), acendendo-o em **Sol Branco** (velocidade alta, dano 52–68 conforme a
  velocidade, quica nas paredes).
- **Fusão Estelar → Supernova (a jogada assinatura):** quando **dois Sóis de Flux se chocam** na física (distância entre
  centros ≤ soma dos raios + 18) — seja porque ela rebateu um contra o outro, seja porque apertou **`SB` Convergência
  Solar** (puxa todos os Sóis ativos uns contra os outros pelo puxão gravitacional!) — os dois Sóis se fundem numa
  **Supernova**: explosão dourada-branca (raio ~115 u, 78 de dano, lança o rival para combo e aplica **Ofuscado** por 150
  quadros: o próximo golpe solar de Flux nele ganha +15% de dano e estalo de coroa). Se 3 Sóis fundirem juntos, sai
  **Hipernova** (96 de dano, quebra guarda pesada).
- **Na vista 5.0 (`cameraPoints` + desmontar celeste):** `cameraPoints(F)` inclui os Sóis ativos até 420 u. Na queda/KO da
  vista, os aros e a coroa podem se soltar/oscilar e no nocaute final a chama da cabeça apaga em brasa dourada.

## 4. Status

Vida `960`, `walkF: 245`, `walkB: 210`, `run: 585`, `weight: 0.94`, `maxJumps: 2`, `airDashes: 1`. Golpes de base fluidos
com arcos de palma, aros dourados e clarões de plasma (dano na mediana do elenco: L1 ~32, H ~76, K ~50, HF ~74).

## 5. Especiais e dez combos fluidos

- `SN` Semente Estelar · `SF` **Raio de Coroa** (avanço deslizante envolta em chama solar que também rebate Sóis no caminho)
  · `SD` Poço de Luz (planta um Sol pairando) · `SU` Zênite (ergue Sol alto antiaéreo) · `SB` **Convergência Solar**
  (colapsa a gravidade entre os Sóis ativos para forçar a Fusão/Supernova; recarga 80 q) · `HD` **Clarão da Alvorada**
  (pulso curto ao redor de Flux que repele pressão e empurra Sóis próximos) · `HB` **Espelho da Irmã** (um lampejo prateado
  de Ikra guarda o peito de Flux por instantes e devolve projétil com luz dourada) · `JS` Sol Cadente (lança Sol diagonal no
  ar) · `JSD` Mergulho da Coroa · `X` Supremo.
- **Dez combos fluidos** (`LC LCF LCD LCU LCB KC KCF KCD KCU KCB`), únicos e encadeando contra `tide`, `koi` e `kane` nos
  dois lados; pelo menos três usam Sóis e Fusão (ex.: plantar um Sol, chutar outro nele através do rival; erguer ao Zênite
  e cravar).

## 6. Supremo — **Eclipse das Irmãs** (≥ 260 de dano, com aparição de Ikra!)

Flux ergue os dois braços e o céu escurece num cosmos profundo estrelado (`out/multigods/referencia-gemeas.webp`). Do lado
oposto do rival rasga-se um espelho lunar e surge **Ikra, a Irmã Prateada** (desenhada com sua silhueta real: crescente nas
costas, máscara prateada e manto azul-noite!). Flux molda o Grande Sol dourado à esquerda; Ikra ergue a Lua Crescente
prateada à direita. As duas gêmeas disparam feixes cruzados de ouro e prata que prendem o rival em órbita, aceleram os dois
astros um contra o outro até se sobreporem exatamente sobre o rival num **Eclipse Total** (silêncio de 12 quadros em preto
e anel de diamante branco) — e a coroa do eclipse explode em luz dourada e prateada (~290 de dano). Ikra se desfaz em
reflexos de prata e Flux pousa em reverência serena.

## 7. Sons e HUD

- **Sons (`sfx-flux.js`):** acorde harmônico quente de vidro e bronze solar ao criar um Sol, estalo agudo de plasma ao
  rebater, grave ressonante de contração gravitacional no `SB` e trovão luminoso cintilante na Supernova; coro sintético
  dourado-prateado no Eclipse.
- **HUD (`draw-flux-extra.js`):** até 3 pequenos discos solares com anel orbital mostrando quantos Sóis estão ativos, seu
  calor (ouro / branco) e a recarga da Convergência, mais o selo de Ofuscado quando ativo.

## 8. IA (`AI_PLUS.flux`)

Planta um Sol com `SD` ou `SN` a média/longa distância; quando já há 1 Sol em campo, lança o segundo ou rebate o primeiro
na direção do rival e **aciona `SB` Convergência Solar quando os Sóis cercam ou passam perto do rival** (a jogada
assinatura: Fusão/Supernova medida em estatística própria). Equilíbrio entre **40% e 60%** nos níveis 4 e 8 (N = 6 por
lado, duas sementes, contra os 55 lutadores prontos do elenco, filtrando os 5 MultiGods em obra).

## 9. Tabela dos 49 golpes (o construtor completa antes de construir)

Referência do elenco (COMBOS.md §3 e a mediana medida para o Yǒng): L1 32 e partida 5, H 76 e 13, K 50 e 7, HF 74 e 13.
Flux fica na mediana do dano e meio quadro mais rápida nos leves (é a mais leve do elenco celeste). "Sol" na coluna do que
faz quer dizer um corpo físico do `MoveGoWorld` (§3): o dano do Sol escala com a velocidade, como o da peça do Yǒng.
Tempos em quadros (partida/ativo/recuperação).

| comando | nome | o que faz | dano | s/a/r |
|---|---|---|---|---|
| L1 | Palma da Aurora | palma reta da mão da frente; o aro do pulso acende | 32 | 5/3/12 |
| L2 | Aro Dourado | a mão de trás cruza e o aro do pulso bate em arco curto | 32 | 6/3/13 |
| H | Coroa de Plasma | as duas palmas se juntam e empurram um clarão de plasma à frente; rebate Sol | 76 | 13/4/20 |
| HF | Leque de Corona | passo longo e o braço varre um leque de fogo na horizontal; rebate Sol | 74 | 13/5/20 |
| HU | Ascensão Solar | palma que sobe com coluna de luz; lança (cancela em pulo) | 64 | 11/5/21 |
| HD | Clarão da Alvorada | pulso de luz em volta dela (os dois lados): afasta o rival e empurra os Sóis perto para fora | 42 | 9/5/18 |
| HB | Espelho da Irmã | o reflexo prateado de Ikra guarda o peito (devolve projétil em ouro, 3–14) e estoura em luz | 44 | 14/4/18 |
| K | Chute do Horizonte | chute frontal reto com rastro de chama; rebate Sol | 50 | 7/4/14 |
| KD | Rasteira do Poente | rasteira em arco baixo; derruba | 48 | 8/5/17 |
| SN | Semente Estelar | lança um Sol à frente em arco longo; quica no chão e nas paredes | 50 (Sol, na velocidade cheia) | 12/3/18 |
| SF | Raio de Coroa | avanço deslizante envolta em chama; rebate os Sóis do caminho | 66 | 10/8/18 |
| SD | Poço de Luz | planta um Sol parado no ar, a meia altura, 150 u à frente (queima quem encosta) | 26 (encostar) | 14/3/18 |
| SU | Zênite | ergue um Sol que sobe rápido (antiaéreo) e fica pairando no alto | 58 (subindo) | 10/3/20 |
| SB | Convergência Solar | colapsa a gravidade: os Sóis disparam uns contra os outros (com um só, ele volta para ela atravessando o rival); recarga 80 | fusão 78 / 96 | 8/4/16 |
| JL | Palma Cadente | palma no ar para a frente e para baixo | 32 | 5/4/11 |
| JK | Joelho de Brasa | joelhada no ar; rebate Sol | 44 | 6/5/12 |
| JH | Disco Solar | as duas mãos descem um disco de luz em arco; rebate Sol | 60 | 9/7/13 |
| JLD | Gota de Luz | palma que desce reta | 32 | 5/4/11 |
| JHD | Coluna do Meio-Dia | cai reta como um raio de sol; no chão, anel de luz dos dois lados | 58 + 20 | 8/30/12 |
| JKD | Pisão Estelar | pisão em diagonal que quica no rival | 46 | 6/14/10 |
| JS | Sol Cadente | no ar, lança um Sol em diagonal para baixo (quica no chão) | 48 (Sol) | 7/3/16 |
| JSD | Mergulho da Coroa | mergulho reto de coroa; no chão, a coroa estala em onda | 52 | 7/24/14 |
| X | Eclipse das Irmãs | supremo com a aparição de Ikra (§6) | 290 | 16/8/24 |
| LF | Passo do Alvorecer | passo e palma que avança; empurra | 34 | 6/3/13 |
| LU | Palma do Zênite | palma da mão de trás que sobe reta; ergue | 32 | 6/4/15 |
| LD | Raio Rasteiro | agachada, os dedos riscam rente ao chão; baixo | 30 | 5/3/12 |
| LB | Revés do Crepúsculo | meia-volta com as costas da mão e o aro; puxa | 32 | 6/4/15 |
| KF | Chute Meridiano | passo cruzado e chute lateral; empurra; rebate Sol | 54 | 9/5/16 |
| KU | Arco do Nascente | chute em meia-lua que sobe; lança; rebate Sol | 50 | 8/5/19 |
| KB | Coice da Coroa | gira e dá o coice de costas; empurra; rebate Sol | 56 | 10/5/19 |
| LF2 | Segunda Aurora | a outra palma avança no mesmo passo | 30 | 6/3/15 |
| LD2 | Raio Rasteiro Duplo | segundo risco baixo com a outra mão | 28 | 5/3/14 |
| LU2 | Palma Erguida | a palma da frente sobe e segura no alto | 30 | 6/4/17 |
| LB2 | Revés que Puxa | o aro volta e puxa o rival | 30 | 6/4/16 |
| K2 | Chute Gêmeo | chute alto com a outra perna | 40 | 6/4/15 |
| KF2 | Meridiano Duplo | segundo chute lateral, um passo adiante | 42 | 7/4/16 |
| KD2 | Poente Duplo | segunda rasteira com a outra perna | 40 | 7/5/17 |
| KU2 | Joelho do Zênite | pulinho e joelhada que segue o rival no ar | 40 | 7/4/19 |
| KB2 | Coice Duplo | o segundo coice de costas | 40 | 7/4/16 |
| LC | Coroa de Doze Raios | três palmas (frente, trás, as duas) e a coroa estoura em raios; empurra | 26 + 26 + 26 + 46 = 124 | 3/25/24 |
| LCF | Órbita Rasante | duas palmas avançando; o Sol da palma vira bola de bilhar: ela o empurra contra o rival seguro (Sol de verdade) e o leque final arremessa; parede | 24 + 24 + 30 (Sol) + 48 = 126 | 3/31/22 |
| LCD | Raízes de Luz | dois riscos baixos, a palma no chão abre raízes de luz e o rival quica | 24 + 24 + 28 + 46 = 122 | 3/31/22 |
| LCU | Nascer do Sol | a palma ergue, ela sobe junto, a palma dupla no alto e o disco crava; quique | 26 + 24 + 28 + 48 = 126 | 3/30/22 |
| LCB | Eclipse Rasante | o revés segura, ela passa por cima do rival num arco de luz e, do outro lado, a palma dupla o manda embora | 22 + 24 + 26 + 50 = 122 | 3/34/22 |
| KC | Dança dos Planetas | quatro chutes alternados em órbita e o giratório de chama | 24 × 4 + 44 = 140 | 3/31/22 |
| KCF | Cometa de Bilhar | dois chutes; ela planta um Sol entre os dois e o chuta através do rival (Sol Branco de verdade); o voador final; parede | 26 + 26 + 40 (Sol) + 50 = 142 | 3/36/22 |
| KCD | Poente em Brasa | duas rasteiras e o machado de calcanhar em chama; quique | 30 + 30 + 70 = 130 | 3/31/22 |
| KCU | Escada de Raios | joelho e chutes subindo; o pisão crava de cima; quique | 28 + 28 + 30 + 52 = 138 | 3/32/22 |
| KCB | Supernova de Bolso | coice, salto por cima do rival soltando um Sol de cada lado; os dois se fundem no rival (Fusão de verdade) e o coice de lá o manda embora | 26 + 28 + 40 (fusão) + 46 = 140 | 3/38/22 |

### 9.1 Decisões do construtor

- **Os números da §9 são os do código** (`src/moves/flux*.js`); se a medida mudar algum, a tabela é atualizada junto.
- **Sóis com tipo de voo** (como as peças do Yǒng): cada Sol guarda o tipo (Semente, Poço, Zênite, Cadente, Branco, Combo,
  Frio, Refletido). O dano sai do tipo e da velocidade; depois de acertar, o Sol quica para trás e vira **Sol Frio** (não
  machuca), mas continua no palco como bola de bilhar: um golpe pesado ou chute dela o acende de novo em Sol Branco.
- **Golpe do rival no Sol:** o rival também pode rebater um Sol com qualquer golpe (o Sol voa para longe dele e esfria); no
  giro defensivo (`reflect`) o Sol vira **Refletido** e volta contra Flux (40 de dano nela). É a resposta honesta à zona.
- **Explosões como projétil comum:** a Supernova e a Hipernova nascem como um projétil de vida curta (`PROJ.flxNova`, caixa
  de raio 115 u, sem reflexo) e acertam pelo caminho normal do `projStep` (respeita `pinv`, defesa e aparo).
- **Ofuscado:** vale para o próximo golpe de Flux que acertar esse rival (todos os golpes dela são solares), +15% e estalo
  de coroa; dura 150 quadros.
- **Gerente:** `P.t = 1000` em vez de 99, o mesmo do `yngMestre` do guia 5.0 (a IA rival ignora projéteis com `t` alto); a
  medida de que ele não muda a IA rival está no relatório.
- **Sol pairando não tem radar:** só os Sóis rápidos (≥ 7 u/q) e o Zênite subindo aparecem para a IA rival.
- **LU mais longa (7/12/2026):** a Palma do Zênite entra num passo (pose de investida e `vel` de 230 u/s nos quadros 3 a
  7, caixa com 26 u de folga) e alcança 120 u; sem isso ela errava o Monge a 100 u e o `teclado` dava 27/30.
- **Sem sangue:** `look.bloodless: '#ffb347'` (centelhas e pó de ouro no lugar do sangue), e as feridas genéricas da vista
  são esvaziadas a cada quadro. A gota vermelha que a lança do Kane pingava depois de acertá-la era do motor e o
  coordenador já a corrigiu em `src/fx/present.js`.
- **Sol Frio legível:** a brasa apagada tem as rachaduras acesas (sulco de tinta, fenda laranja e o fio quente que pulsa),
  para não ler como uma bola marrom.
- **Panos sem prancha:** manto e saia por ângulos (`FlxFlap`), com a vizinha presa entre −`nLo` e +`neigh` (fileiras que
  não cruzam), gravidade efetiva com piso de 35% e arrasto do ar (o manto não deita na queda livre do pulo) e, no chão, a
  fileira gira para o lado do cone que sobe. A cabeleira de chama fica num cone de 62° em volta do "para cima".
- **Revisão de 7/12/2026:**
  - *Rosto e roupa pela folha comum das gêmeas.* Onde ela e a §2 discordam, vale a folha. O rosto é uma máscara esculpida
    (arco da sobrancelha, cavas, duas fendas de luz dourada, nariz fino, maçãs, lábios finos com o traço de ouro, queixo),
    e não o oval liso "sem olhos nem boca". O corpete é claro: o painel de marfim cobre a frente, os lados ficam de
    obsidiana, e o cinto é em V. O losango solar fica no diadema, sobre a testa.
  - *Mãos:* dedos longos de duas falanges que abrem (o Sol pousa na palma), fecham em punho e fazem lâmina conforme o golpe.
  - *A Ikra do supremo é a vista dela de verdade* (`makeFighterView` com um F de enfeite, no molde do `Puppet` da
    seleção), animada pelas animações dela. Sem `CHARS.ikra`, a cinemática segue sem ela.
  - *Manto:* o cone do manto vai até 75° (era 86°), para não ficar em prancha com o corpo em pé.
  - *IA:* a Convergência sai quando o centro dos Sóis (onde a Fusão nasce) está a menos de 130 u do rival previsto; com o
    rival entre os Sóis, às vezes a menos de 260 u. Até o nível 5 ela planta Sóis 1,6 vez mais (a zona é a defesa dela).

