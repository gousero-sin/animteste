# Mapa de UI/UX: da primeira tecla ao replay

Levantamento de 17/12/2026, feito sobre o jogo de hoje: 69 mestres, 17 arenas, Palco Vivo com cinco famílias de
dinâmicas, CPU de 9 níveis, treino, 2 jogadores locais e toque. A identidade visual continua a mesma (tema "Papel de
arroz e selo", aprovado em 6/12). Este mapa não troca o visual. Ele mexe em **como se usa** o jogo: navegação,
escolha, leitura da luta, aprendizado e o que acontece depois da luta.

Capturas do estado atual: `out/ui-ux/antes/` (15 telas, paisagem 1280×720 e retrato 390×844), geradas por
`node tools/ui-neo-shots.mjs out/ui-ux/antes`.

## 1. O que a auditoria achou

### 1.1 Nas telas

![Auditoria anotada](auditoria.jpg)

| # | Tela | Problema |
|---|---|---|
| 1 | Seleção | As abas transbordam: CRISOL aparece cortada; MULTIGODS, COSMOS e OCEANO ficam fora da faixa e só aparecem rolando com Q/E. |
| 2 | Seleção | Nomes espremidos por escala horizontal: A CULTIVADORA, SENHOR DO SONO, CHAMA-MARÉ, CONSTANTINO. |
| 3 | Seleção | São 70 cartões e cabem 56. No retrato cabem 15. Não há busca, filtro, favoritos nem recentes, e segurar a seta não repete o movimento. |
| 4 | Nível da CPU | É um passo a mais, numa janela por cima da seleção. O nível poderia ficar na própria ficha do rival, com uma sugestão tirada do seu histórico. |
| 5 | Arena | As 17 arenas aparecem de 3 em 3, marcadas por losangos (1/17). Não há visão geral, arena aleatória nem atalho para a arena do mestre. |
| 6 | Arena | O Palco Vivo é tudo ou nada: uma chave só liga ou desliga as cinco famílias de dinâmicas. |
| 7 | Luta | A dica de controles das 3 primeiras lutas ainda está no estilo antigo (fonte do sistema, faixa escura) e cobre o pé da arena. Ela também aparece atrás da pausa. |
| 8 | Luta | Medidor especial e rótulo da mecânica (VACILA, PONTA FRIA) são pequenos e ficam colados no pé da tela. |
| 9 | Luta | O HUD não avisa o que o palco vai fazer (gêiser, sino, coluna) nem mostra o item na mão. O aviso existe, mas só no cenário (`src/fx/fixos.js:380`). |
| 10 | Pausa | "Sair para o menu" e "Recomeçar" não pedem confirmação: um toque errado perde a luta. |
| 11 | Pausa | Metade da folha fica vazia. Cabem ali opções rápidas, os golpes do rival e o que há neste palco. |
| 12 | Treino | O boneco tem 4 comportamentos fixos e não dá para gravar nem reproduzir uma sequência. |
| 13 | Treino | Não há histórico de comandos, câmera lenta nem quadro a quadro. O painel de quadros usa a fonte do sistema (`training.js:156`). |
| 14 | Grimório | O boneco que demonstra é uma miniatura de 120 px. |
| 15 | Grimório | A metade de baixo fica vazia. Não há dados de quadro (início, ativo, recuperação, vantagem) nem um botão "experimentar no treino". |
| 16 | Resultado | São só 5 números. Não dá para ver como a luta andou nem receber um conselho. |
| 17 | Resultado | Faltam "próximo nível", "trocar só o rival", "trocar arena" e "salvar replay". |
| 18 | Opções | Lista plana de 12 itens, sem nada de acessibilidade (tamanho do texto, tremor de tela, cores, movimento) e sem "restaurar padrão". |
| 19 | Opções | A nota à direita só repete a frase. Poderia mostrar o efeito ao vivo. |

### 1.2 O que não aparece na foto

- **Segurar não repete.** O teclado ignora a repetição (`input.js:89`) e o menu só lê a borda do aperto (`input.js:242`).
  Atravessar 69 nomes exige 69 toques.
- **A navegação junta todos os aparelhos.** `Input.menu()` soma teclado e controles num só fluxo, por isso hoje é
  impossível os dois jogadores escolherem ao mesmo tempo.
- **Os atalhos dependem da tela.** Q/E, R, LB e RB só existem na seleção e no versus (`NeoNav`, `neo-select.js:9`). O
  rodapé de teclas é escrito à mão em cada tela e pode prometer uma tecla que a tela não atende.
- **Não dá para remapear.** As teclas estão fixas em `KEYS_A`/`KEYS_B` e os botões em `padBits`. Além disso, o controle
  Xbox aparece como PlayStation (`padKind`, bug anotado em 6/12).
- **No espelho, os dois lados ficam iguais.** Na luta Iara × Iara não dá para saber quem é quem
  ([captura](espelho-iara.png)). Trocar a paleta pelo `look` não resolve sozinho: os 240 arquivos de desenho têm 4.083
  cores escritas direto no código e 1.497 leituras de `look`.
- **Vermelho e verde carregam significado.** O J1 travado aparece em jade e o foco em cinábrio. Para quem tem
  daltonismo vermelho-verde (cerca de 8% dos homens), os dois estados se confundem.
- **O tremor de tela não tem ajuste.** `Settings.data.shake` existe e nenhum código lê esse valor.
- **O replay só guarda os últimos 22 segundos** (`replay.js:8`). Rever a luta inteira é impossível.

### 1.3 O que está bom e fica

A identidade de papel e selo; o palco com o lutador grande que demonstra os especiais; a tela de versus; o replay do
golpe final; as explicações reais do grimório; a lista do Palco Vivo na arena; as ferramentas de captura
(`ui-neo-shots`) e de navegação (`ui-neo-nav`) no Chromium e no WebKit.

## 2. Regras que valem para todas as frentes

1. **Quatro entradas, um comportamento.** Toda ação funciona por teclado, controle, mouse e toque. Cada tela declara suas
   ações numa tabela, e é dessa tabela que saem o rodapé, a dica de toque e os atalhos. O rodapé nunca mais é escrito à mão.
2. **A interface não mexe na simulação.** Quando uma frente precisa de uma chave nova na simulação (regras por família,
   gravação do boneco), ela entra por `opts`, é determinística, e "tudo como hoje" mantém as impressões digitais dos
   testes antigos.
3. **Contratos que não quebram:** `ROSTER_ORDER`, `CHAPTER_SPEC`, `HOME_STAGE`, `TITLE_UPGRADE`, o texto
   `'TRAÇOS DE FÚRIA'`, a regra do selo do motor em `select.js` e as quatro regiões de `SelectScreen.layout()` sem
   sobreposição (cartões ≥ 45 px no retrato). Além disso, `menus.js` e `select.js` carregados isolados precisam
   registrar `title`, `options`, `controls`, `select` e `stage` (`tests/menu-revamp.test.mjs:32`). Por isso telas novas
   entram como subtelas chamadas por elas, nunca no lugar delas. As abas continuam filtrando: depois de
   `setTab('crisol')` o cursor anda só pelos 5 mestres do Crisol (`menu-revamp.test.mjs:115-131`).
4. **Limites de código:** no máximo 800 linhas por arquivo em `src/ui/` (o novo vai para arquivo novo); texto sempre por
   `NEO.text` (o `fillText` com largura máxima some no WebKit); nada de `shadowBlur`; o que é estático vai para cache.
   No teste, `menus.js` e `select.js` rodam sozinhos, num contexto que só tem `SCREENS` e `Display`
   (`menu-revamp.test.mjs:13-17`). Por isso `NEO` e todo módulo novo (`acoes`, `colecoes`, `roster-meta`, `arena`,
   `Registro`) só são lidos dentro de funções, com `typeof X !== 'undefined'`, nunca no topo do arquivo.
5. **Safari do Mac primeiro.** Toda tela nova é conferida no WebKit em 1512×945 @2x, além do Chromium em 1280×720 e do
   retrato 390×844.
6. **Orçamento de desempenho.** Nenhuma tela fica mais cara que hoje (tabela do `docs/ui-neo/relatorio.md:48-56`). A
   seleção não tem folga: 21,4 ms de desenho e 22,3 ms de quadro inteiro no Chromium headless. Por isso, nela, só um
   lutador grande demonstra por vez. HUD: até 0,6 ms com tudo novo ligado.
7. **Salvar com versão.** O que é salvo ganha esquema versionado com migração. Replays ficam numa chave própria, com teto
   de 1 MB, para não inflar as opções.
8. **Acessível por padrão:** contraste AA, estado marcado por forma e não só por cor, e toda animação nova obedece a
   "reduzir movimento".
9. **Dois arquivos têm um dono só.** `index.html` recebe uma tag para cada arquivo novo, e `tests/harness.mjs:11` lê a
   ordem dele. `src/main.js` é o laço: grava o replay (`main.js:89`), monta as opções da luta (`main.js:55`) e decide o
   treino (`main.js:61`). Antes de cada leva, eu ponho as tags e os ganchos pequenos que as duas frentes pedirem; as
   frentes não editam esses dois arquivos.
10. **Tecla de uma tela não vaza para a próxima.** Ao entrar numa tela, o que já estava apertado não conta, e a repetição
    só começa depois de um aperto novo. O R de bloqueio apertado na luta já chegou a sortear o J1 na seleção seguinte
    (`docs/ui-neo/relatorio.md:59`).

## 3. As frentes

O custo vai de **B** (baixo, cabe no que existe) a **A** (alto, mexe em várias camadas ou exige dado novo para 69 mestres).

### A · Navegação e entrada (fundação) · custo M

| Item | O que muda para quem joga | Como |
|---|---|---|
| A1 Repetir ao segurar | Segurar a seta percorre listas: 360 ms de espera, depois repete acelerando até 45 ms | Temporizador por direção em `Input.menu()` (teclado e controle), que zera ao trocar de tela (regra 10). A luta não muda, porque `e.repeat` continua fora dos bits de jogo |
| A2 Navegação por jogador | Cada jogador navega com o seu aparelho | `Input.menuFor(slot)`: grupo A ou B do teclado no modo dividido, mais o controle do lado. `Input.menu()` continua sendo a soma |
| A3 Ações da tela | Os mesmos atalhos em todo lugar e um rodapé que nunca mente. No teclado, cada ação de menu cai num botão de luta do próprio jogador (tabela abaixo) | `src/ui/acoes.js` generaliza o `NeoNav`: cada tela declara `{ id, rótulo, quando, faz }`, e as teclas saem do mapa de botões |
| A4 Remapear | Tela "Mapa de controles" com perfis (teclado solo, teclado J1, teclado J2, controle J1, controle J2), "aperte a tecla" com 5 s, conflito destacado com troca, e restaurar padrão | `KEYS_A`/`KEYS_B` viram o padrão e `keyBits`/`padBits` leem o mapa salvo. Grimório, rodapé e dicas leem os rótulos do mapa. A tela de remapear é uma subtela aberta pelo `ControlsScreen`, que continua em `menus.js` |
| A5 Xbox certo | Ícones de Xbox no controle Xbox | Corrigir a ordem dos padrões em `padKind` |
| A6 Peças comuns | Diálogo de confirmação, aviso flutuante, chip de filtro e contagem regressiva no tema | `src/ui/neo-comp.js` (novo). Fica pronto antes da leva 1, porque D usa o diálogo na mesma leva; `kit.js` (486 linhas) e `neo-theme.js` (517) não devem crescer |
| A7 Modo de texto | Enquanto a busca está aberta, as letras escrevem e nenhum atalho de menu dispara | Hoje `menuKey` transforma F, G, H, J, K, L, W, A, S, D e P em comandos de menu, e o `NeoNav` pega Q, E e R (`neo-select.js:22-24`). A frente B usa este modo na leva 2 |

Botões do menu. A tabela mantém o que já funciona hoje e só completa o que falta. No teclado, cada ação cai num botão
de luta do próprio jogador; no controle, vale o costume dos consoles:

| Ação no menu | Teclado J1 | Teclado J2 | Controle | Hoje |
|---|---|---|---|---|
| Confirmar | F (Leve), Enter, Espaço | J (Leve) | A | igual |
| Voltar | G (Forte), Esc | K (Forte) | B | igual |
| Categoria seguinte | H (Chute), Tab; Q e E nos dois sentidos | L (Chute) | X, LB e RB | igual (`input.js:253`, `select.js:248`) |
| Sortear | R (Bloquear) | U (Bloquear) | Y | R igual; no controle o Y deixa de trocar categoria (o X continua) |
| Favorito | T (Especial) | I (Especial) | View | novo |
| Alternar vista (grade ou selos; carrossel ou mapa) | Y (Supremo) | O (Supremo) | clicar o direcional direito | novo |

No teclado solo (WASD com J, K, L, U, I e O), as duas colunas valem. "/" abre a busca e "[" e "]" mudam o nível da CPU;
nenhuma dessas teclas tem função hoje.

Arquivos: `src/engine/input.js`, `src/ui/acoes.js`, `src/ui/mapa-controles.js`, `menus.js` (só o
botão "Remapear" no mapa de controles), `neo-select.js` (o `NeoNav` passa a usar `acoes.js`).
Verificação: `tests/entrada.test.mjs` (repetição com relógio falso, `menuFor` separando os grupos, mapa salvo mudando
`keyBits`, conflito de tecla); `ui-neo-nav.mjs` ampliado (segurar a seta atravessa a lista; remapear uma tecla e lutar
com ela) no Chromium e no WebKit.

### B · Seleção de lutador para 69 mestres ou mais · custo A

| Item | O que muda | Como |
|---|---|---|
| B1 Escolha simultânea no 2 Jogadores | Dois cursores ao mesmo tempo (J1 em cinábrio ▶, J2 em índigo ◀), cada um com o seu aparelho; palco dividido; selo PRONTO; quando os dois estão prontos, vai para a arena. Só o lutador de quem mexeu por último demonstra; o outro fica parado na pose (regra 6) | `src/ui/select-duo.js` (novo) com `menuFor`. No retrato, o palco vira uma faixa com os dois selos sobre a grade. No toque e contra a CPU, a escolha continua em sequência |
| B2 Elenco inteiro à vista | As 11 abas cabem numa faixa só (rótulo curto e contagem), sem nada cortado. Na aba TODOS, a grade agrupa por categoria, com o nome da categoria fixo no topo de cada grupo. As outras abas continuam filtrando, como hoje. A largura da célula segue o nome. "Alternar vista" troca para o modo selos, que mostra os 70 de uma vez, com o nome no foco | Desenho novo em `src/ui/select-grade.js`, para `neo-select.js` (425 linhas) não passar de 800. Os contratos das abas e do retrato (≥ 45 px por cartão) continuam |
| B3 Busca | "/" abre a busca e as letras filtram pelo nome, sem ligar para acento ("mares" acha IARA DAS MARÉS). Enter escolhe, Esc fecha. No controle e no toque, a busca abre um teclado de letras na tela | Só "/" abre a busca, porque as letras dos dois grupos de luta já têm função nos menus. Usa o modo de texto (A7) |
| B4 Coleções e filtros | Favoritos (o botão Especial marca), Recentes (os últimos 8), estilo (controla o espaço, alcance, pressão, agarrão), dificuldade (●○○ a ●●●) e motor | `src/ui/colecoes.js` (salva favoritos, recentes e contagens) e `src/ui/roster-meta.js` (ficha nova: dificuldade e "como jogar"). Os textos dos 69 mestres saem dos kits e você revisa |
| B5 Dossiê útil | "Como jogar" em 3 linhas, dificuldade, e os botões "Golpes" (grimório desse mestre) e "Experimentar" (abre o treino com esse mestre e volta para a seleção) | Usa B4, o grimório e o modo treino que já existe; o Dojo da frente E entra sozinho quando ficar pronto |
| B6 Nível sem janela | O nível da CPU fica na ficha do rival e muda com [ e ] ou LT/RT. A grade 3×3 de hoje abre ao clicar ou tocar no chip do nível. Quando o registro existir (G3, leva 3), o chip sugere o nível pelo histórico (venceu 3 de 4 no nível 5, sugere o 6). O fluxo cai de 4 para 3 passos | `select.js` e `kit.js` (`LevelMenu` vira detalhe). A sugestão e os selos de maestria nos cartões entram por ganchos com `typeof Registro !== 'undefined'`, deixados por B |

Arquivos: `select.js`, `neo-select.js`, `select-duo.js`, `select-grade.js`, `colecoes.js`, `roster-meta.js`, `kit.js`.
Verificação: os testes de hoje (`menu-revamp`, `roster-layout`, `categorias`, `puppet-select`) e testes novos
(`selecao-duo`: cursores independentes, pronto/cancelar, aleatório por jogador; `colecoes`: favoritos e recentes salvos);
capturas em paisagem, retrato e Mac no WebKit; navegação com dois controles simulados.

### C · Arena e regras de palco · custo M na interface, M no motor

| Item | O que muda | Como |
|---|---|---|
| C1 Mapa das arenas | "Alternar vista" troca o carrossel pela grade 6×3 com as 17 pinturas, cada uma com os selos das famílias | Miniaturas pintadas uma vez por tamanho (cache, como o Biombo) |
| C2 Atalhos | Aleatória (botão Sortear), arena do mestre (de J1 ou J2) e a última jogada | `HOME_STAGE` já existe |
| C3 Regras por família | Cinco chaves no lugar de uma: Elementos, Movimento, Obstáculos, Itens, Clima e eventos. A lista do Palco Vivo apaga a família desligada | A simulação já tem três chaves (`rule`, `fixtures` e `items`, `main.js:55`) e 9 testes e o parâmetro `?fixos=` usam `fixtures`. Nada disso muda: entra uma máscara opcional `familias = { elem, mov, obs, item, ceu }`, e sem ela tudo fica como hoje. Os registros (fixos, cordas, plataformas, obstáculos, itens, e o clima e os eventos do palco, `stage-dinamicas.js:83-84`) e a IA (`src/ai/ai-cordas.js`, `ai-plataformas.js`, `ai-itens-novos.js`) leem a máscara |
| C4 Onde fica | Com o foco numa família, a pintura marca em tinta onde aquilo está na arena | As zonas já têm posição em x |

Arquivos: `src/ui/arena.js` (novo, lógica nova), `neo-stage.js`, `stage-dinamicas.js`; o `StageScreen` continua
registrado em `select.js` (contrato do teste) e chama `arena.js`. Motor: os registros em `src/engine/` e `src/palco/` e os
três arquivos de IA acima. A máscara chega à simulação por um gancho em `main.js`, posto antes da leva (regra 9).
Verificação: `tests/palco.test.mjs` e os testes que passam `fixtures:` sem mudar nenhuma impressão digital; teste novo
`regras-familia` (cada família desligada tira só as zonas dela; a IA não trava nem procura o que foi desligado); capturas
das fases (`tools/scenarios-fase*.mjs`) e da arena.

### D · Leitura da luta: HUD, dicas e lados · custo M

| Item | O que muda | Como |
|---|---|---|
| D1 Dicas do mestre | No lugar da faixa antiga, uma ficha pequena de papel no terço de cima, com uma dica por vez e só quando faz sentido: nunca aparou → ensina o aparo; item perto do pé → "↓ + Bloquear pega"; barra cheia sem uso → o supremo. Opção: sempre, só no começo, nunca | `src/ui/dicas.js` (novo) ouve os eventos que o HUD já recebe (`hit`, `parry`, `block`, `move`, `prpGrab`…). A chamada a `drawControlsHint` sai de `main.js` pelo gancho da regra 9. Os rótulos das teclas vêm de `Input.labels()` (`input.js:185`), que A4 passa a alimentar com o mapa salvo |
| D2 Marcador de lado | Pincelada no chão sob cada lutador (J1 cinábrio, J2/CPU índigo) e seta na borda quando alguém sai da câmera. "Automático" liga no espelho, no 2 jogadores e em arenas com cordas ou plataformas | Desenho no mundo, em `render.js`, entre a sombra e o lutador (`render.js:34-38`) |
| D3 Segunda paleta no espelho | No espelho, o J2 ganha outra paleta | "Contexto tingido": o `ctx` passado a `drawFighter` troca cada cor por outra numa tabela. É uma prova à parte, fora das levas, em Iara, no monge e em Destiny: os desenhos de `src/fighters` têm 182 gradientes e montam cores `rgba` na hora, então a tabela precisa de teto e de cores arredondadas. Quem desenha por sprite em cache fica só com o marcador |
| D4 Faixa do palco | Selos dos próximos eventos com um anel de contagem (gêiser, sino, coluna, clima) e o item na mão de cada um | `src/ui/hud-palco.js` (novo), só leitura do estado de `M` |
| D1 e D4: posição | O terço de cima já tem o contador de golpes, as plaquinhas de nome e os anúncios no meio | Antes de desenhar, D fixa o lugar da dica e da faixa em paisagem e em retrato e confere na captura: nada cobre o contador, os nomes ou os anúncios |
| D5 Medidor e recursos | Medidor maior, selo "SUPREMO PRONTO", e o rótulo da mecânica vira um chip com lugar fixo. Opção de tamanho do HUD (90 a 130%) e "HUD mínimo" | `hud.js` |
| D6 Pausa completa | Opções rápidas (volumes, dicas, marcador, tamanho do HUD), golpes do rival, "este palco" (o painel do Palco Vivo) e confirmação em "Recomeçar" e "Sair" | `screens.js` (`PauseScreen`) e o diálogo de `neo-comp.js`, pronto antes da leva |

Arquivos: `hud.js`, `dicas.js`, `hud-palco.js`, `src/fx/marcador-lado.js` (novo), `src/engine/render.js` (só a chamada do
marcador), `screens.js`.
Verificação: capturas do HUD em 3 arenas com Palco Vivo; antes e depois de Iara × Iara; HUD ≤ 0,6 ms; testes das regras
de dica (sequência de eventos → dica esperada) e da confirmação da pausa.

### E · Dojo: o treino de verdade · custo A

| Item | O que muda | Como |
|---|---|---|
| E1 Painel no tema | Quadros com vantagem em cor, sinal e forma (+3 jade, −5 cinábrio), dano, combo atual e o melhor | `src/ui/dojo-painel.js` (novo) no lugar do painel em `FONT_UI` |
| E2 Histórico de comandos | Coluna com as últimas 18 entradas (seta e botão desenhados, e por quantos quadros) | Leitura dos bits de cada quadro, só apresentação |
| E3 Gravar o boneco | 3 gravações de até 10 s. "Gravar" passa o controle para o boneco, com contagem 3-2-1; "Reproduzir" uma vez, em laço ou sorteando a gravação; "depois de bloquear, faz a gravação" | `Training.dummyInput` toca os bits gravados; enquanto grava, os bits do J1 vão para o boneco, por um gancho em `main.js` (regra 9). Determinístico, porque são só bits |
| E4 Boneco completo | Postura (em pé, agachado, no ar, CPU de 1 a 9), guarda (nunca, sempre, depois do 1º golpe, aleatória), aparo (nunca, sempre, 50%) e levantar (parado, rolando) | Extensão de `TRAINING_DUMMIES` |
| E5 Tempo | Câmera lenta (½×, ¼×) e quadro a quadro (pausa e avança 1 quadro) | `G.speed` (`main.js:120`) e um gatilho de passo único. "Voltar 3 s" fica fora das levas: no treino o replay não grava (`G.record = !o.training`, `main.js:61`), o estado das CPUs (`Training.ai`, `G.ai`) mora fora de `M`, e o reposicionamento mexe em `M` fora do passo (`training.js:64`). Só entra com instantâneos próprios do Dojo que incluam a IA, se você quiser |
| E6 Recomeçar posição | Uma tecla volta ao centro, ao canto esquerdo ou ao direito, e pode trocar os lados | `Training.reposition` com destino |
| E7 Desafios de combo | Por mestre, desafios gerados dos dados (3× ↓ Leve acertando, Leve › Chute › Pesado › Especial, terminar no supremo) e desafios feitos à mão para Iara, o monge e Destiny como piloto; progresso salvo | `src/ui/dojo-desafios.js` (novo) confere a sequência de golpes que acertam |

Arquivos: `training.js` (fica só o núcleo), `dojo-painel.js`, `dojo-gravacao.js`, `dojo-desafios.js`, `screens.js` (os
itens de treino da pausa vão para o Dojo). Os ganchos de `main.js` (desviar os bits do J1, passo único) entram antes da
leva (regra 9).
Verificação: `tests/dojo.test.mjs` (a gravação reproduz os bits exatos; o quadro a quadro avança 1; o boneco guarda
depois do 1º golpe); teclado real com `tools/teclado.mjs`; capturas.

### F · Aprender: lições guiadas e grimório vivo · custo A

| Item | O que muda | Como |
|---|---|---|
| F1 Lições | 8 lições curtas com o monge de professor: mover, pular e dash; golpes e direções; bloquear e aparo; combos fluidos e destinos; especiais; supremo; parede e queda rápida; palco (item, corda, plataforma). Cada uma tem objetivo, conferência ao vivo, selo de concluída, e dá para pular | `src/ui/licoes.js` e `licoes-dados.js` (novos), conferindo pelos mesmos eventos do HUD |
| F2 Primeira vez | No primeiro acesso, o título oferece "Primeira vez? Aprenda em 4 minutos" | Sem opções salvas = primeira vez |
| F3 Grimório vivo | O golpe escolhido é demonstrado grande na metade de baixo, com colunas de início, ativo, recuperação e vantagem; "Experimentar" abre o Dojo com o golpe marcado; aba de desafios (E7) | `movelist.js` + `src/ui/grimorio-demo.js` (novo), reusando o `SelectHero` e `frameAdvantage` |

Verificação: cada lição tem um teste que injeta uma sequência de bits e confere que ela termina (a simulação é
determinística); capturas de cada lição.

### G · Depois da luta: resultado, registro e replays · custo A

| Item | O que muda | Como |
|---|---|---|
| G1 Resultado com história | Gráfico em tinta da vida das duas ao longo de cada round, com marcas de supremo, aparo, quebra e K.O.; o "momento da luta" (o maior combo), que abre o replay naquele ponto; "conselho do mestre" com 1 ou 2 frases tiradas dos números; ações novas: próximo nível, trocar rival, trocar arena, salvar replay | `results.js` e a amostragem das estatísticas na apresentação (`present.js`). O dano já vai para quem bate (`combat.js:217`). A captura de hoje do resultado força a vitória depois de 240 quadros (`tools/ui-neo-shots.mjs:39`), por isso mostra 2 × 0 com menos dano do vencedor; as capturas de G1 vêm de uma luta inteira de verdade |
| G2 Teatro de replays | Toda luta gravada inteira; as 10 últimas ficam e as salvas não saem. Linha do tempo com marcas, play/pausa, 0,25× a 2×, pulo de ±5 s, esconder o HUD, e exportar ou importar como código de texto | `src/engine/replay-longo.js` (novo, separado do buffer de 22 s do "rever golpe final"): opções e bits em RLE (na casa de 10 KB por luta; estimativa a medir na primeira prova). A gravação guarda tudo o que a luta recebeu: semente, `rule`, `items`, `fixtures`, `labels`, `winsNeeded` e os parâmetros do endereço (`main.js:55`), e entra no laço pelo gancho de `main.js:89` (regra 9). Pular ±5 s ou ir ao "momento da luta" exige simular de novo; para isso o teatro tira, só na memória, um instantâneo por segundo enquanto toca (`structuredClone`, como `replay.js:24`). A versão é um resumo dos arquivos da simulação, não o `ENGINE_VERSION`, que não muda quando a simulação muda; replay de outra versão aparece marcado e não toca |
| G3 Registro do mestre | Por mestre: lutas, vitórias por nível da CPU, maior combo e tempo jogado; selos de maestria (5 degraus) que aparecem nos cartões da seleção | `src/ui/registro.js` (novo). Os cartões e o chip de nível já chamam o registro pelos ganchos que B deixou; G não edita `neo-select.js` |

Verificação: um replay de luta CPU × CPU inteira reproduz o mesmo estado final, também depois de um pulo; o RLE vai e
volta igual; capturas do resultado e do teatro.

### H · Título, opções e acessibilidade · custo M

| Item | O que muda | Como |
|---|---|---|
| H1 Título em grupos | LUTAR (rápida, contra a CPU, 2 jogadores), APRENDER (lições, Dojo, grimório), TEATRO (replays, registro) e AJUSTES (opções, controles), mais "Continuar" quando houver uma última luta. A luta ao vivo continua | `menus.js`, com o `TitleScreen` no lugar (contrato) |
| H2 Opções em abas | Áudio · Jogo · Imagem · Acessibilidade · Controles, "restaurar padrão" em cada aba, e a nota passa a mostrar o efeito ao vivo (o HUD em miniatura, por exemplo) | `OptionsScreen` continua em `menus.js`; o desenho das abas vai para arquivo novo |
| H3 Acessibilidade | Tamanho do texto (100, 115, 130%); reduzir movimento (animações da interface, tremores e clarões, com o tremor passando a respeitar `shake`); cores dos lados (cinábrio × índigo por padrão, mais variantes para cada tipo de daltonismo); alto contraste no HUD; e um espelho para leitor de tela (texto escondido com `aria-live` que lê o item em foco) | O tamanho do texto é um fator próprio em `NEO.text` (`neo-theme.js`), porque `UI.scale` (`kit.js:37`) escala o layout inteiro. O tremor tem três caminhos e todos obedecem: `Camera.shake` (`camera.js:86`), `Camera.kick` (7 chamadas) e os tremores do Relevo. O espelho fica em `src/ui/leitor.js` (novo) |

### I · Toque e formatos de tela · custo M

Editor dos botões de toque (arrastar, tamanho, transparência, salvo por orientação); arrastar o dedo em listas e abas;
segurar para ver detalhes; área mínima de 44 pt. Conferência de formatos que ninguém testou ainda: iPad 4:3, celular
deitado (844×390), 21:9 e 4K. Como você joga no Mac, esta frente vai por último.

### J · Continuidade e pequenos detalhes · custo M

O selo do mestre escolhido voa do cartão para o versus e do versus para o HUD, e a pintura da arena se abre na luta
(elemento compartilhado entre telas). Sons próprios para aba, favorito, pronto e "não pode". Estados vazios
("nenhum replay ainda"). Quando o controle de um jogador cai no meio da luta, o jogo pausa sozinho (hoje só aparece o aviso).

## 4. Três rascunhos

Escolha simultânea no 2 Jogadores (paisagem):

```
┌────────────────────────────────────────────────────────────────────────────────────────────────┐
│ Esc voltar                          ESCOLHAM SEUS MESTRES        J1 ■ PRONTO   J2 □ escolhendo │
│                                                                                                │
│ ┌ palco J1 ──────────┐  TODOS · MONGES · MARCIAIS · LENDAS · …          ┌ palco J2 ──────────┐ │
│ │ lutador grande     │  (aba TODOS: agrupada por categoria)             │ lutador grande     │ │
│ │ demonstrando       │  ── MONGES ──────────────────────────────────    │ parado na pose     │ │
│ │ os especiais       │  MONGE DO VENTO  [J1▶ MONGE DA GRAVIDADE]  …     │ (anima quando      │ │
│ │                    │  ── LENDAS ──────────────────────────────────    │ J2 mexer)          │ │
│ │ MONGE DA GRAVIDADE │  [IARA DAS MARÉS ◀J2]  RAPOSA  YǑNG  LINA  …     │ IARA DAS MARÉS     │ │
│ │ dificuldade ●●○    │                                                  │ dificuldade ●○○    │ │
│ └────────────────────┘                                                  └────────────────────┘ │
│                                                                                                │
│ J1: WASD · F escolhe · R sorteia · T favorito    / busca     J2: setas · J escolhe · U sorteia │
└────────────────────────────────────────────────────────────────────────────────────────────────┘
```

Dojo durante a luta (números ilustrativos):

```
┌────────────────────────────── HUD de sempre ───────────────────────────────┐
│ ┌ comandos ───┐                                   ┌ boneco ─────────────┐  │
│ │ → Leve    3 │                                   │ ● REPRODUZINDO 2    │  │
│ │ ↓ Forte  12 │             (a luta)              │ guarda: após o 1º   │  │
│ │ ·        40 │                                   │ aparo: 50%          │  │
│ └─────────────┘                                   └─────────────────────┘  │
│ → Especial · início 14 · ativo 4 · recuperação 22 · vantagem +3            │
│ combo 4 golpes · 132 de dano (melhor: 210)           ½×   ▮▮   ▶| 1 quadro │
└────────────────────────────────────────────────────────────────────────────┘
```

Resultado:

```
 VITÓRIA                                MONGE DA GRAVIDADE 2 × 1 IARA DAS MARÉS
 R1 ‾‾╲__╱‾╲___    R2 ‾╲_╱‾‾╲___    R3 ‾‾╲____✕     vida das duas · ◆ supremo · ○ aparo · ✕ K.O.
 Momento da luta: combo de 7 golpes no R3 (ver no replay)
 Conselho: você levou 5 combos seguidos. Toque em Bloquear no instante do golpe para aparar.
 [Revanche] [Próximo nível: 6] [Trocar rival] [Trocar arena] [Salvar replay] [Menu]
```

## 5. Ordem para fazer

Dois agentes por vez, no mesmo checkout, sem commit, como nas dinâmicas de palco. Num par, os dois nunca editam o
mesmo arquivo, e nenhuma frente espera pelo que o seu par ainda está fazendo: o que uma frente usa de outra que vem
depois entra por ganchos com `typeof` (regra 4).

Antes da leva 1, eu mesmo:
- rodo a suíte inteira e guardo a linha de base em `out/ui-ux/linha-de-base-falhas.txt` (a última conhecida, de 16/12,
  tinha 3095 testes e 40 falhas);
- crio `neo-comp.js` (A6: diálogo de confirmação, aviso e chip), porque A e D usam na leva 1.

Antes de cada leva, ponho as tags do `index.html` e os ganchos de `main.js` que as duas frentes pedirem (regra 9).

| Leva | Par | Por que juntos | Arquivos de cada um |
|---|---|---|---|
| 1 | **A** Navegação e entrada ‖ **D** Leitura da luta | A é a base de quase tudo; D só usa o que já existe (`neo-comp.js`, `Input.labels()`) e é o que mais muda a luta | A: `input.js`, `acoes.js`, `mapa-controles.js`, `neo-select.js` (só o `NeoNav`), `menus.js` (só o botão de remapear) · D: `hud.js`, `dicas.js`, `hud-palco.js`, `marcador-lado.js`, `render.js`, `screens.js` |
| 2 | **B** Seleção ‖ **E** Dojo | Os dois usam `menuFor`, as ações e o modo de texto de A | B: `select.js`, `neo-select.js`, `select-duo.js`, `select-grade.js`, `colecoes.js`, `roster-meta.js`, `kit.js` · E: `training.js`, `dojo-painel.js`, `dojo-gravacao.js`, `dojo-desafios.js`, `screens.js` |
| 3 | **C** Arena e regras ‖ **G** Resultado e replays | C precisa da seleção pronta; G pluga o registro nos ganchos que B deixou | C: `arena.js`, `select.js` (só o `StageScreen` chamando `arena.js`), `neo-stage.js`, `stage-dinamicas.js`, registros do palco em `src/engine/` e `src/palco/`, `ai-cordas.js`, `ai-plataformas.js`, `ai-itens-novos.js` · G: `results.js`, `replay-longo.js`, `registro.js`, `teatro.js`, `present.js` |
| 4 | **F** Aprender ‖ **H** Título e acessibilidade | F usa o Dojo e o grimório; H liga tudo no título, inclusive a oferta de F2 | F: `licoes.js`, `licoes-dados.js`, `movelist.js`, `grimorio-demo.js` · H: `menus.js`, `kit.js`, `neo-theme.js`, `camera.js`, os tremores de `src/relevo/` (`beco.js`, `lux.js`, `lava.js`), `leitor.js` |
| 5 | **J** Continuidade ‖ **I** Toque | O polimento por último | J: `screens.js`, `menu-fx.js`, `neo-select.js`, `neo-stage.js`, `hud.js` · I: `touch.js` e o editor de toque |
| À parte | **D3** contexto tingido (prova) e, se você quiser, "voltar 3 s" no Dojo | Os dois podem dar errado; decidem pelas capturas e pelos testes | D3, depois da leva 1: `draw.js`, `render.js` e um arquivo novo de tingimento |
| Fim | Verificação integrada | | Capturas de todas as telas em Chromium e WebKit, `ui-neo-nav` ampliado, suíte inteira contra a linha de base, tabela de custo por tela e relatório em `docs/ui-ux/relatorio.md` |

Os agentes rodam no Opus 5.5 com esforço high, cada um com a lista dos próprios arquivos, os contratos da seção 2 e a
exigência de olhar as próprias capturas antes de dizer que terminou.

## 6. Decisões que dependem de você

1. **Escopo.** Minha sugestão: aprovar o mapa inteiro e ir leva por leva, conferindo cada uma antes da próxima. Também
   dá para parar depois da leva 2, que já cobre navegação, luta, seleção e Dojo.
2. **Cor do J2.** Trocar o jade por índigo nos cursores e marcadores. Cinábrio e índigo continuam distintos no
   daltonismo vermelho-verde, e cada lado leva também número e forma (J1 ▶, J2 ◀). O jade fica para sucesso e estamina.
   Sugiro sim.
3. **Regras por família na simulação** (C3). Sugiro sim, com "tudo ligado" idêntico a hoje.
4. **Segunda paleta no espelho por "contexto tingido"** (D3). Sugiro começar pela prova em Iara, no monge e em Destiny e
   decidir pelo resultado nas capturas.
5. **Fora deste mapa, para depois:** modo Torre (escada de 9 lutas), jogo pela internet, outros idiomas e paletas
   desenhadas à mão por mestre.
