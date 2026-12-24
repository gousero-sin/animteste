# Ficha: Roux, o Vampiro de Poderes (`roux`, prefixo `rux`, motor 5.0 MoveGo)

> **Versão antiga.** O lutador foi refeito em 22/12/2026; a ficha válida é [docs/3dmatrix/ficha-roux.md](../3dmatrix/ficha-roux.md).

Pedido do usuário em 6/12/2026: criar os cinco **MultiGods** (categoria `MULTIGODS`), todos no motor 5.0 (`MoveGo`).
**Roux** é **o Deus Vampiro de Poderes, que rouba as habilidades de seus inimigos**. Ficha escrita pelo coordenador; o
construtor completa a §9 antes de construir e registra em "Decisões" qualquer ajuste.

## 1. Conceito

Entre os deuses do multiverso, Roux nasceu oco: sem sol, sem trovão, sem gelo próprio — apenas uma fome infinita pelo dom
alheio. Onde outros vampiros bebem sangue, Roux bebe **divindade**. No centro do peito aberto bate um Relicário Vazio preso
por correntes de ouro negro; quando suas garras cravam num inimigo, o Relicário se acende com a cor, o símbolo e a técnica
viva da vítima, virando o próprio dom do rival contra seu criador.

- Nome no jogo: **Roux, o Vampiro de Poderes**; curto **ROUX**; glifo **奪** (usurpar, tomar à força).
- Aba: **MULTIGODS**. Cenário de casa: **`lux`** (ou `santuario` nos cenários; `HOME_STAGE` entra na integração como `'lux'`).
  Plano de luta: `rush` (caçador agressivo que encurta distância para drenar e descarregar o poder usurpado).
- Referências de qualidade: Iara (`tide`), Monge do Vento (`wind`), Destiny (`destiny`), Rōnin (`ronin`) e Yǒng (`yong`).
  Desenho (`draw-roux*.js`) com **26 KB ou mais**, total entre **160 e 260 KB**, nenhum arquivo acima de 800 linhas.

## 2. Visual

- **Silhueta:** predador divino alto, de ombros angulosos e postura arqueada pronta para o bote (`scale: 1.03`, garras
  abertas, manto rasgado em duas asas/abas pontiagudas). A 30% de tamanho destacam-se:
  1. **Manto-Asa Vampírico (`draw-roux-rig.js`):** gola alta imperial rígida atrás da nuca e duas longas abas assimétricas
     carmesim-obsidiana que abrem como asas nos saltos e botes (comprimento travado ≤ 1,12×).
  2. **O Relicário do Peito:** abertura losangular no esterno emoldurada em ouro negro `#2b2018` e costelas metálicas;
     vazio ele pulsa em carmesim faminto `#d91e3a`, mas **assim que Roux rouba o poder de um rival, o núcleo, as veias dos
     braços e o forro do manto mudam dinamicamente para `CHARS[F.ruxStolenId].look.accent`** e projetam o glifo
     `CHARS[F.ruxStolenId].glyph` brilhando sobre o peito! (No `Puppet` da seleção, sem `M`, cicla sutilmente ou brilha em
     carmesim real).
  3. **Correntes de Sifão nos Pulsos (`draw-roux-rig.js`):** duas correntes curtas de elos escuros com ponteiras de garra/
     agulha faminta penduradas dos antebraços com física real (nunca esticam além de 1,06×).
- **Cabeça:** pele pálida cinza-pérola `#d8d2dc`, cabelos longos prateado-escuros jogados para trás em mechas vivas, olhos
  acesos em rubi `#ff2947`, presas sutis e coroa partida de ferro escuro flutuando sobre a fronte.
- **Paleta base:** obsidiana `#130f18`, veludo carmesim `#7a1428`, rubi vivo `#eb2646`, ouro velho `#b88b4a`, pele `#d8d2dc`,
  contorno `#09060c` e fio de luz rubi/prata para contraste em qualquer palco.

## 3. Mecânica: USURPAÇÃO DIVINA — ROUBO REAL DE HABILIDADES (simulação, determinística, simétrica)

Não repete `reaper` (sangria e cálice de sangue), `exorcist` (selar especial para carregar o bastão) nem `smeu` (comer para
crescer). Aqui Roux **rouba e executa de verdade as habilidades especiais de qualquer um dos lutadores do elenco**!

### 3.1 Drenar e Usurpar (`SD` Mordida de Poder / `SB` Sifão Arcano)
- **`SD` Mordida do Usurpador** (investida curta de garra/agarrão de impacto; ou acerto de `HB`): ao acertar o rival, Roux
  arranca a **Essência do Rival** (`F.ruxStolenId = O.char`, **3 cargas** de uso em `F.ruxCharges = 3`, duração de 720
  quadros) e aplica **Exaurido** no rival por 180 quadros (drena 12 de `meter` do rival para Roux e reduz em 20% o dano dos
  especiais **de contato (corpo a corpo)** do rival enquanto dura, via `absorbHit`; os projéteis do rival saem inteiros até
  o motor ter um `modIncoming` — ver a §9.1).
- **`SB` Sifão Arcano:** Roux abre a mão num vórtice carmesim curto à frente (janela de absorção): se engolir um **projétil
  do rival** (respeitando projéteis `solid` / gerentes!), destrói o projétil, cura um fio (18 HP) e também rouba a Essência
  do rival (`2 cargas`)!
- **Relíquias Físicas de Poder no `MoveGoWorld` (`F.ruxW = W.st`):** quando a Mordida, um combo ou um contra-ataque pesado
  acertam forte, solta-se do corpo do rival um **Cristal de Poder físico** no `MoveGoWorld` (até 2 no palco, cápsula/orbe
  facetado que quica e rola com `mg-math.js`, gerente único `PROJ.ruxMestre` em `projStep` invisível à IA rival). Se Roux
  passar por cima ou puxar com a corrente, **absorve +1 carga** (até 4) e +8 de barra; se o próprio rival recuperar o cristal
  encostando nele fora de hitstun, limpa Exaurido!

### 3.2 Executar a Habilidade Roubada (`SN` / `SU` / `JS` Usurpados!) — funciona para TODO o elenco!
- **Sem poder roubado (`F.ruxCharges === 0`):** `SN` dispara **Garra Faminta** (onda carmesim rápida, 42 de dano, que se
  acertar à queima-roupa já rouba 1 carga!).
- **Com poder roubado (`F.ruxCharges > 0`):** apertar **`SN`** (ou **`SU`** para roubar o antiaéreo/vertical do rival!)
  gasta 1 carga e executa **A HABILIDADE ROUBADA DO RIVAL**, lida **dinamicamente dos dados reais de `CHARS[id]`**
  (sem chamar `mv.script` cru alheio, que dependeria de variáveis privadas como `F.yngW`, mas lendo a estrutura real de
  `CHARS[id].moves.SN` / `SF` / `SU`!):
  - Lê de `CHARS[id]`: o **nome real** do especial roubado (exibido na HUD e em anúncio sutil: `USURPADO · <mv.name>`), a
    **cor e brilho** (`look.accent`, `look.glowRGB`), o `glyph`, e classifica/sintetiza fielmente o golpe a partir dos dados
    reais do `moves.SN`/`SU`/`SF` do rival (se o golpe do rival tem `proj`, dispara um **Projétil Usurpado** com a velocidade,
    altura, múltiplos acertos e cor do rival envolto em chamas vampíricas; se tem avanço/corpo a corpo, projeta uma **Efígie
    Astral do Rival** saindo do peito de Roux na pose real amostrada de `CHARS[id].anims[mv.animId]` cortando com o alcance,
    dano escalado `[56..78]` e `kb` daquele golpe!).
  - **Contra outro Roux (`id === 'roux'`):** desperta o **Sangue Ancestral** (feixe duplo carmesim de alto impacto, 72 de
    dano).
  - Garanta por teste automatizado em `tests/roux.test.mjs` que roubar e usar `SN` e `SU` funciona **contra TODOS os 55+
    lutadores carregados em `S.CHARS`** sem nenhum erro, `NaN` ou travamento!

## 4. Status

Vida `980`, `walkF: 268`, `walkB: 225`, `run: 635`, `weight: 0.96`, `maxJumps: 2`, `airDashes: 1`. Rápido, predatório e
incisivo; golpes de base rasgam com garras, chicoteadas das correntes de sifão e chutes acrobáticos (mediana do elenco:
L1 ~32, H ~76, K ~50, HF ~74).

## 5. Especiais e dez combos fluidos

- `SN` **Garra Faminta / Poder Usurpado (SN do rival)** · `SF` **Bote Carmesim** (avanço rasante de garras que atravessa e
  coleta Cristais de Poder no caminho) · `SD` **Mordida do Usurpador** (drena o rival e rouba 3 cargas da Essência!) · `SU`
  **Ascensão Vampírica / Poder Usurpado Alto (SU do rival com carga, ou gancho alado sem carga)** · `SB` **Sifão Arcano**
  (absorve projétil em cargas de poder) · `HD` **Pulso do Relicário** (crava a mão no próprio peito e explode uma onda na cor
  do poder roubado; gasta 1 carga para dano alto e quebra de guarda) · `HB` **Corrente de Sangue Divino** (lança a corrente
  do pulso e puxa o rival ou um Cristal de Poder até Roux) · `JS` **Rasante / Disparo Usurpado Aéreo** · `JSD` **Mergulho
  Predador** · `X` Supremo.
- **Dez combos fluidos** (`LC..KCB`), pelo menos três integrando o roubo de Essência, as correntes e a projeção da Efígie
  roubada do rival!

## 6. Supremo — **Banquete do Panteão** (≥ 260 de dano)

Roux avança num bote sombrio e crava as duas mãos no peito do rival; correntes de ouro negro prendem o inimigo no ar no
centro de uma catedral carmesim escura. Roux arranca do corpo da vítima **quatro Efígies Luminosas** na cor (`look.accent`)
e com o glifo (`glyph`) real do próprio rival — representando `SN`, `SF`, `SD` e `SU` dele — e comanda as quatro sombras a
bombardearem o próprio dono em sequência furiosa! Por fim, Roux puxa toda a energia roubada para dentro do Relicário do
peito e desce rasgando o rival num corte em X carmesim e na cor usurpada (~294 de dano), saindo do Supremo com 3 cargas
cheias da Essência do rival!

## 7. Sons e HUD

- **Sons (`sfx-roux.js`):** rasgo úmido-metálico de garras, tilintar tenso de correntes, sucção grave harmônica ao usurpar
  poder, estalo cristalino ao colher Cristal de Poder e um rugido coral distorcido quando a Efígie roubada dispara.
- **HUD (`draw-roux-extra.js`):** o Relicário losangular na cor do poder roubado (`look.accent` do rival, ou cinza-rubi se
  vazio), o `glyph` roubado dentro dele, até 4 gemas de carga acesas e o nome curto do golpe pronto para sair!

## 8. IA (`AI_PLUS.roux`)

Sem cargas, busca ativamente `SD` Mordida do Usurpador de perto, `HB` puxão + Mordida, ou `SB` Sifão contra projéteis, e
recolhe Cristais caídos; **com cargas, dispara o Poder Usurpado (`SN` / `SU`) contra o rival** (a jogada assinatura: roubar
e acertar o rival com o poder dele mesmo, medida nas partidas!). Equilíbrio **40–60%** nos níveis 4 e 8 contra os 55
lutadores prontos.

## 9. Tabela dos 49 golpes (o construtor completa antes de construir)

Dano é o dano cheio (antes da escala de combo); `s/a/r` são partida, ativo e recuperação. Nos combos fluidos o dano é a soma
dos acertos (o último com `big: 2`). "Usurpado" = a versão com carga, que troca o golpe pelo poder roubado (§3.2).

| # | Comando | Nome | O que faz | Dano | s/a/r |
|---|---|---|---|---|---|
| 1 | leve | Garra Rápida | a garra da frente rasga na altura do peito | 32 | 5/3/12 |
| 2 | leve › leve | Garra Cruzada | a garra de trás cruza em diagonal | 34 | 6/3/13 |
| 3 | leve ×3 (fluido) | Banquete de Garras | quatro garras alternadas segurando o rival, a mordida no pescoço (rouba 1 carga) e o Relicário estoura | 128 | 3/26/24 |
| 4 | → leve | Passo do Predador | passo longo e estocada de garra | 36 | 7/3/13 |
| 5 | → leve ×2 | Garra de Arrasto | a garra de trás arrasta para a frente | 32 | 6/3/15 |
| 6 | → leve ×3 | Caçada Carmesim | a corrente do pulso enlaça o rival, Roux o arrasta nas garras e o chute de asa o manda na parede | 130 | 3/40/22 |
| 7 | ↓ leve | Corte no Tornozelo | agachado, a garra corta rente | 32 | 6/3/14 |
| 8 | ↓ leve ×2 | Rasgo Rasteiro | a outra garra rasga baixo | 30 | 6/3/15 |
| 9 | ↓ leve ×3 | Sangria Rasteira | garras baixas e o gêiser carmesim do Relicário que crava o rival no chão (quique) | 126 | 3/34/24 |
| 10 | ↑ leve | Garra Ascendente | a garra sobe em arco e ergue | 34 | 6/4/15 |
| 11 | ↑ leve ×2 | Asa que Sobe | o manto abre e a outra garra sobe | 32 | 6/4/16 |
| 12 | ↑ leve ×3 | Revoada de Morcegos | sobe com o rival entre garras e uma revoada de morcegos de sangue; desce cravando (quique) | 128 | 3/36/22 |
| 13 | ← leve | Revés de Corrente | as costas da mão com a corrente puxam e ele recua | 34 | 6/4/15 |
| 14 | ← leve ×2 | Volta da Corrente | a corrente dá a volta no rival | 30 | 6/4/15 |
| 15 | ← leve ×3 | Corrente do Eclipse | as duas correntes enlaçam, Roux salta pela corrente por cima do rival e do outro lado o arremessa (parede) | 130 | 3/36/22 |
| 16 | pesado | Rasgo do Usurpador | as duas garras sobem e descem rasgando em X | 78 | 13/4/20 |
| 17 | → pesado | Açoite de Corrente | a corrente do pulso estala reta, de longe | 74 | 14/5/20 |
| 18 | ↑ pesado | Gancho de Presa | agacha e a garra sobe com o manto aberto (lança) | 64 | 10/5/21 |
| 19 | ↓ pesado | Pulso do Relicário | crava a mão no próprio peito e solta a onda na cor roubada; com carga gasta 1 e quebra a guarda | 58 / 96 | 16/5/22 |
| 20 | ← pesado | Corrente de Sangue Divino | a corrente voa reta e puxa o rival até ele; sem rival, puxa o Cristal de Poder mais perto | 44 | 14/6/20 |
| 21 | chute | Chute de Asa | chute reto com o manto em leque | 50 | 8/4/14 |
| 22 | chute ×2 | Asa Dupla | o calcanhar de trás em seguida | 40 | 6/4/15 |
| 23 | chute ×3 | Dança da Meia-Noite | quatro chutes girando o manto e o giratório | 140 | 3/30/22 |
| 24 | → chute | Bote em Asa Aberta | salto curto e chute com as asas do manto abertas | 56 | 9/5/16 |
| 25 | → chute ×2 | Garra do Pé | o joelho entra avançando | 40 | 7/4/16 |
| 26 | → chute ×3 | Bote das Asas | chutes avançando e o voador de duas pernas (parede) | 142 | 3/28/22 |
| 27 | ↓ chute | Rasteira Noturna | rasteira com o manto varrendo o chão (derruba) | 48 | 9/5/17 |
| 28 | ↓ chute ×2 | Segunda Rasteira | a outra perna varre | 38 | 7/5/16 |
| 29 | ↓ chute ×3 | Ceifa Noturna | duas rasteiras e o machado de calcanhar (quique) | 136 | 3/32/22 |
| 30 | ↑ chute | Pirueta Sanguínea | mortal com o pé de trás (lança) | 54 | 9/5/22 |
| 31 | ↑ chute ×2 | Pirueta Dobrada | segundo mortal | 40 | 7/5/18 |
| 32 | ↑ chute ×3 | Ascensão das Asas | chutes subindo e o pisão que crava (quique) | 138 | 3/34/22 |
| 33 | ← chute | Coice do Morcego | gira de costas e dá o coice | 56 | 10/5/19 |
| 34 | ← chute ×2 | Coice Duplo | o outro coice | 40 | 7/4/16 |
| 35 | ← chute ×3 | Eclipse Invertido | o manto cobre a vista, Roux passa para o outro lado e a Efígie Astral do rival (pose do chute dele) dá o coice final | 144 | 3/34/22 |
| 36 | no ar leve | Garra que Cai | a garra desce em diagonal | 34 | 5/4/11 |
| 37 | no ar chute | Joelho de Morcego | joelhada com o manto aberto | 46 | 6/5/12 |
| 38 | no ar pesado | Mergulho das Garras | as duas garras de cima para baixo (crava) | 62 | 9/7/13 |
| 39 | no ar especial | Rasante / Disparo Usurpado Aéreo | sem carga: rasante de garras em diagonal; com carga: o JS do rival roubado | 52 / 56–78 | 8/4/16 |
| 40 | no ar ↓ leve | Garra Descendente | a garra crava para baixo | 34 | 5/4/11 |
| 41 | no ar ↓ pesado | Queda da Gárgula | cai reto de asas fechadas; no chão, a onda de sangue | 60 (+20) | 8/30/12 |
| 42 | no ar ↓ chute | Pisão do Corvo | pisão que quica no rival | 46 | 6/14/10 |
| 43 | no ar ↓ especial | Mergulho Predador | mergulho diagonal de garras; pegando, quica para continuar | 58 | 7/18/12 |
| 44 | especial | Garra Faminta / Poder Usurpado | sem carga: onda carmesim (à queima-roupa rouba 1 carga); com carga: o SN do rival roubado | 42 / 56–78 | 11/3/20 · usurpado 12/4/20 |
| 45 | → especial | Bote Carmesim | rasante de garras que atravessa o rival e colhe os Cristais no caminho | 66 | 10/10/18 |
| 46 | ↓ especial | Mordida do Usurpador | bote curto: agarra (não se defende), morde, drena 12 de barra, rouba 3 cargas e deixa o rival Exaurido; solta Cristal | 16 + 54 | 9/18/18 |
| 47 | ↑ especial | Ascensão Vampírica / Poder Usurpado Alto | sem carga: gancho alado que sobe; com carga: o SU do rival roubado | 30 + 40 / 56–78 | 5/12/22 |
| 48 | ← especial | Sifão Arcano | vórtice na mão (quadros 6 a 24): engole projétil do rival, cura 18 e rouba 2 cargas; de perto, a sucção acerta | 30 | 6/18/16 |
| 49 | supremo | Banquete do Panteão | bote, as mãos no peito, a catedral carmesim, quatro Efígies (SN, SF, SD, SU do rival) bombardeiam o dono e o corte em X; sai com 3 cargas | 294 | 16/8/24 |

### 9.1 Decisões do construtor

- **Síntese do poder roubado (pura, só dados).** O plano do golpe usurpado é calculado uma vez por `<id>.<golpe>` a partir
  de `CHARS[id]` (dados estáticos) e guardado num cache do módulo; o estado da luta só guarda o `id` roubado. Ordem:
  outro Roux → Sangue Ancestral (feixe duplo, 2 × 36); o golpe tem `hits` compilados → **Efígie Astral** que usa as
  próprias caixas compiladas do rival quadro a quadro (até 3 acertos, dano somado levado para 56–78) e anda com o `vel` e o
  `impulse` dele; o golpe tem `proj` → **Projétil Usurpado** com o acerto de `PROJ[tipo].hit` (só campos de dado: dano,
  atordoamento, empurrão, altura, `kd/gb/wb/big/chip/jp`, congelar limitado a 40), tamanho `w/h` se forem números e
  número de acertos até 3; velocidade padrão 960 (a velocidade do rival nasce no `init` alheio, que não é chamado); só
  `script` (ou dados faltando) → Efígie com o corte sintetizado pela extensão das mãos e pés da pose amostrada no quadro
  ativo do rival. Nunca chama `script`, `init`, `onHit` nem `box` alheios; `grab/pull/pullTo/unblock/cine/bind/seal`
  ficam de fora. Golpe que falta: SU → SN → SF; JS → SN → SF; nada → onda genérica nas cores do rival (ou cinza-rubi).
- **A Efígie é um projétil inativo** (`active()` falso; ela mesma testa as caixas no seu `step`, depois dos dois slots):
  respeita invulnerabilidade a projétil e o giro de reflexo do rival (dissipa). Vive no máximo 70 quadros. Nasce 40 u à
  frente do Roux. A do `JS` roubado e a do `SN` dos rivais que o usam de longe (`'SN'` em `AI_DATA[id].far`) voam até a
  posição do rival no fim do quadro anterior (a mesma leitura nos dois slots), até 520 u, e chegam no quadro do primeiro
  acerto com o miolo da caixa no meio do corpo dele; o `JS` (e a do `SN` lançada no ar) mira também a altura dele e, no
  ar, cai a 460 u/s depois do voo. As outras andam com a velocidade do golpe original; o `KCB` nunca mira.
- **Cargas:** Mordida dá 3 (ou mantém 4), Sifão +2, Cristal +1, Garra Faminta à queima-roupa +1, `HB` que acerta sem carga
  nenhuma +1; teto 4. A Essência dura 720 quadros e renova a cada roubo; sem cargas, ela se apaga.
- **Exaurido (180 quadros no rival):** os especiais **de contato (corpo a corpo)** do rival (golpe `special`/`super`)
  que acertam Roux saem com 80% do dano. Feito no `absorbHit` do Roux: só quando o resultado seria acerto (sem guarda,
  aparo ou armadura), ele resolve o contato com a cópia de dano reduzido e chama os ganchos que o `applyContact` chamaria;
  devolve absorvido. **Projétil não:** com projétil o `projStep` passaria `'absorbed'` ao `onContact` do projétil e
  desligaria a mecânica do rival (a Mão de Sombra da `crown`, a chave do `gate`, o pilar da `shen`). Os 80% nos projéteis
  voltam quando o motor tiver um modificador de dano recebido do defensor, `modIncoming` (pedido 2 em
  `out/multigods/roux/pedidos.md`). Resíduo visual conhecido: o golpe remoto da `puppeteer` (o boneco que bate, resolvido
  como contato sem projétil) sai com 80% e perde só a serragem do `mrnBate`, que olha `r === 'hit'`.
- **Cristais e Sifão no gerente** `PROJ.ruxMestre` (sólido, em x = 1e6, `t` 1000, um por partida, na frente da lista),
  que anda em `projStep`: o mundo `F.ruxW` (2 cápsulas MoveGo, só `mg-math.js`), coleta, a corrente que puxa o cristal, o
  toque do rival que limpa Exaurido e a janela do Sifão contra projéteis do rival (ignora sólidos, presos, inativos,
  gerentes e os próprios). Assim Roux contra Roux dá o mesmo resultado em qualquer slot.
- **`HD` com carga** gasta 1 no começo (o `onStart`) e o `modHit` sobe o dano para 96 com `gbreak`.
- **A versão usurpada** é um golpe escondido (`SN~U`, `SU~U`, `JS~U`) trocado no `afterState` do quadro em que o golpe
  começa, como as versões de toco do Yǒng.
- Arma do rig `sigil`: o ponto `sigil` (canais `pl/pa`) é a ponta da corrente do pulso nos açoites; o desenho da corrente e
  das correntes soltas é aparelho próprio da vista.
