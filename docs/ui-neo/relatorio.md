# Traços de Fúria · redesenho neochinês da interface (relatório)

Data: 6/12/2026. Direção escolhida pelo usuário: **A · 宣纸 Papel de arroz e selo** (plano e as três maquetes em [plano.md](plano.md)). Comparação lado a lado das 11 telas principais em [antes-depois.jpg](antes-depois.jpg); as mesmas telas no WebKit (motor do Safari) em 1512×945 @2x em [depois-webkit.jpg](depois-webkit.jpg).

![Antes e depois](antes-depois.jpg)

## O que mudou, tela por tela

| Tela | Antes | Depois |
|---|---|---|
| **Título** | Logo em Impact inclinado, selo inglês grande, 7 modos com subtítulo cada, véu escuro | Folha de papel rasgada à esquerda sobre a luta ao vivo; logo em duas linhas em serifada Song com o selo 怒 carimbado; cada modo tem um selo (戰 敵 對 練 譜 設 控) e a explicação aparece só no modo em foco; esteira de glifos em pincel |
| **Seleção** | 10 abas espremidas, texto do dossiê invadindo os atributos, cartões com 20 bonecos, sem rodapé | A pedido do usuário, no estilo das seleções chinesas modernas: **palco à esquerda com o lutador em foco renderizado grande** (aguada na cor dele, sol de cinábrio, glifo enorme em pincel, nome em Song e estilo), que demonstra os especiais um a um com a legenda do comando; à direita, dossiê (3 linhas com reticências, atributos numerados, especiais, "Escolher" com a tecla desenhada), abas com contagem e **Q/E** (LB/RB no controle) além do Tab, e a **lista de nomes** (glifo + nome, 7 × 8: o elenco inteiro cabe sem rolar); **R** sorteia; cabeçalho com "Passo 1 de 4" e as duas fichas do confronto |
| **Nível da CPU** | Grade escura com números | Folha de papel; numerais em selo (一 … 九) numa rampa do jade ao cinábrio; texto do nível com maiúscula; medidores em pincel |
| **Arena** | Cartões escuros, chave de regras minúscula no canto | Pinturas com moldura dupla de nanquim, nome em Song com selo do glifo da arena, "Palco vivo" como interruptor legível, placa do confronto com 對 no meio |
| **Versus** (nova) | Não existia: a luta começava direto | Tela de ≈2,3 s (pula com Enter/A ou toque): papel cortado na diagonal com a cor de cada mestre, bonecos entrando pelos lados, nomes em Song, selo 對決 carimbado no centro e a arena |
| **HUD** | Barras chanfradas e textos em Impact; rótulos do medidor colidindo | Vida em moldura de nanquim com miolo de papel e rastro em cinábrio (ancorada junto do selo, como antes); selos-glifo nas pontas; nomes em fichas de nanquim com a etiqueta J1/CPU; cronômetro num disco de papel com ensō; vitórias em losangos; medidor especial com rótulo na mesma linha (não colide com a dica de controles nem com os ganchos `hudDraw`); "SUPREMO PRONTO" em cinábrio; anúncios em pincelada larga com Song |
| **Pausa** | Caixa central escura | Folha rasgada deslizando da esquerda (de baixo no retrato) com a luta congelada visível; selos por item |
| **Grimório** | Pílulas largas com letra pequena | Ficha do mestre com selo; abas com pincelada; comandos em teclas de nanquim; selos de tipo (supremo, agarrão, invulnerável, armadura, projétil); dicas de 14 px com reticências |
| **Resultado** | Painel escuro com menu baixo | Folha rasgada com o veredito em selo grande (勝 vitória, 敗 derrota, 和 empate), placar, selos de round e tabela J1 (nanquim) × rival (cinábrio); no retrato a câmera sobe para o vencedor aparecer acima da folha |
| **Opções** | Lista escura | Lista em papel à esquerda e uma "nota" à direita explicando a opção em foco |
| **Controles** | Letra de 9–11 px | Teclas e textos maiores (≈15 px em 1280×720), seções em papel, controles em faixa de nanquim |
| **Transição** | Lâmina de brasa | Pincelada de nanquim que cobre a tela com o selo 墨 carimbado no corte |
| **Toque** | Botões cinza | Faixa de papel no retrato, botões de nanquim, pressionado em cinábrio |

## Identidade

- **Paleta**: papel `#ECE3CF`, papel claro `#F5EEDD`, nanquim `#15120F`, tinta média `#4A4137`, cinábrio `#B3261E`, ouro velho `#C99A3C`, jade `#2F6B5A`.
- **Tipografia** (todas OFL, subconjuntadas em `assets/fonts/`, ≈310 kB no total, licença em `assets/fonts/OFL.txt`): títulos em Noto Serif JP Black (só latim), rótulos e números em Barlow Condensed 600–800, texto corrido em Barlow 500–600, glifos em Yuji Boku (pincel; ≈340 ideogramas, lista em `assets/fonts/neo-brush-chars.txt`). Carregam por `FontFace`; funcionam por `file://` e por servidor, no Chromium e no WebKit. Sem a fonte, cada pilha cai em fonte do sistema (Songti, Avenir Next Condensed, Kaiti).
- **Componentes**: selo de cinábrio com filete interno e bordas gastas (em cache), pincelada seca com cauda de cerdas (cursor de menu, aba ativa, títulos), ensō, folha rasgada, papel com fibra (ladrilho de 256 px em padrão), teclas de nanquim que trocam para os botões do controle quando ele é o último dispositivo usado.
- Nada copia marca, logotipo ou tela de outro jogo; os ideogramas são palavras comuns (勝 vitória, 對決 duelo, 怒 fúria…).

## Arquitetura

- `src/ui/neo-theme.js` (novo): `NEO` com tokens, fontes, texturas em cache e primitivas. `src/ui/neo-select.js` (novo): desenho da seleção e `NeoNav` (Q/E/PageUp/PageDown, R, LB/RB). `src/ui/neo-stage.js` (novo): desenho da arena e a `VersusScreen` (`SCREENS.versus`).
- `select.js` ficou só com a lógica (799 → 339 linhas); o contrato do selo 4.5 continua em `engineSeal(C)` e o selo aparece no palco ("MOTOR 4.5"). A partida de treino que alimentava a prévia (`Preview`) saiu: o palco usa um só boneco (`SelectHero`, em `neo-select.js`), em vez de uma luta inteira mais 50 bonecos por quadro.
- `tests/menu-revamp.test.mjs`: o contrato de paisagem dizia "prévia acima das abas"; com o palco ocupando a coluna esquerda inteira, passou a ser "palco à esquerda de dossiê, abas e nomes; dossiê acima das abas; abas acima dos nomes". O contrato de retrato (cartões ≥ 45 px) não mudou.
- `kit.js`, `menu-fx.js`, `menus.js`, `screens.js`, `hud.js`, `results.js`, `movelist.js`, `touch.js`: mesmas assinaturas, desenho novo. `FONT_DISPLAY`/`FONT_UI` não mudaram (oito arquivos de lutador usam).
- `index.html`: três linhas inseridas, nada reordenado.
- O que os testes carregam isolados (`menus.js`, `select.js`, `kit.js`, `menu-fx.js`, `movelist.js`) só lê `NEO` dentro de funções de desenho.

## Verificação

- **Capturas** (olhadas uma a uma): `out/ui-neo/antes/` e `out/ui-neo/depois/`, 15 telas × paisagem 1280×720, retrato 390×844 @2x e Mac 1512×945 @2x no **WebKit** (motor do Safari). Ferramenta: `node tools/ui-neo-shots.mjs <pasta> [telas] [--only-landscape|--only-portrait|--only-mac] [--webkit]`.
- **Teclado e controle**: `node tools/ui-neo-nav.mjs` percorre título → CPU → abas Q/E → lutador → rival → nível → arena → versus → Esc volta à arena → versus pulado → luta (com R de bloqueio apertado) → pausa → continuar → sair → opções (← muda o volume) → controles → grimório (→ e Tab) e, com um controle Xbox simulado, ↑/A, confere que o R da luta não vazou, RB/LB, rodapé trocando para "A", R sorteia, B volta ao J1 e ao título. **29 de 29 passos ok no Chromium e no WebKit, sem erro de página.**
- **Legibilidade**: texto de interface ≥ 13 px lógicos em 1280×720; texto corrido em nanquim sobre papel (contraste 14,6:1), secundário `#4A4137` (7,8:1), cinábrio sobre papel (5,1:1), papel sobre cinábrio (5,7:1), papel sobre nanquim (15,7:1) — todos acima de AA (4,5:1); foco sempre marcado por forma (pincelada, moldura, selo), não só por cor.
- **Custo da interface** (só o desenho da UI, sem o mundo da luta, ms por quadro, headless em 1512×945 @2x; vale a comparação, não o absoluto):

| Tela | Chromium antes → depois | WebKit antes → depois |
|---|---|---|
| Título | 21,2 → 7,5 | 28,3 → 13,6 |
| Seleção (só desenho) | 53,8 → 21,4 | 77,8 → 31,4 |
| Seleção (quadro inteiro: lógica, prévia/palco e desenho) | 85,6 → 22,3 | 156,4 → 30,6 |
| HUD | 0,47 → 0,39 | 4,46 → 1,50 |
| Pausa | 3,3 → 5,3 | 15,2 → 13,4 |
| Opções | 26,2 → 8,4 | 46,9 → 9,5 |

  Sem `shadowBlur`; papel, selos e medidas de texto em cache; 40 pétalas no máximo.
- **Testes**: linha de base antes de mexer: 2319 testes, 44 falhas (lista em `out/ui-neo/linha-de-base-falhas.txt`). Suíte completa depois do redesenho: 2353 testes, 41 falhas, **nenhuma falha nova** (as 3 que deixaram de falhar vêm de outras sessões). Depois da seleção nova e das correções da revisão, os 8 arquivos que carregam a interface (`menu-revamp`, `roster-layout`, `categorias`, `movelist`, `puppet-select`, `crucible`, `cosmos`, `ocean`): 108 testes, 4 falhas, as mesmas da linha de base (ordem de `ROSTER_ORDER` mexida por outras sessões e o hash do Palco Vivo).
- **Revisão de código independente** (subagente): 9 achados, todos tratados. Os dois graves: o R de bloqueio apertado na luta ficava guardado e sorteava o J1 na seleção seguinte (agora os atalhos só registram com a seleção ou o versus no topo e fora de transição, e zeram ao entrar); e o selo 對決 animado pintava um canvas novo por quadro (agora é pintado uma vez e ampliado). Também: pausa do retrato com layout fixo e deslize por `translate`, selo de tamanho < 2 ignorado, `getGamepads()` protegido, folha de papel com duas vagas em cache, medidas de texto com cache em `NEO.text` e invalidadas quando cada fonte chega, Esc/B no versus volta à arena (K e G não pulam mais).
- **Defeito do WebKit encontrado nas capturas**: no canvas principal, texto desenhado com a largura máxima do `fillText` (compressão) simplesmente some — vários nomes da lista ficavam em branco. `NEO.text` e `UI.text` não usam mais essa compressão: reduzem o corpo até caber e, no limite, estreitam com uma escala horizontal.

## Pendências e observações

- A dica de controles das primeiras lutas é desenhada em `src/main.js` (`drawControlsHint`) e continua no estilo antigo; não mexi porque `main.js` é compartilhado com a sessão do motor.
- Bug antigo do motor, não corrigido: `padKind` em `src/engine/input.js` classifica "Xbox Wireless Controller" como PlayStation (o padrão `wireless controller` casa antes de `xbox`). O rodapé novo contorna com `NEO.padFamily()`, mas a lista de golpes e o mapa de controles usam `Input.labels()` e mostram símbolos de PlayStation para controle Xbox.
- O `install` do WebKit do Playwright (autorizado) apagou `chromium-1234`, que nenhuma instalação registrada usava; o Chromium usado pelas ferramentas do projeto continua funcionando.
- Glifo de lutador novo fora de `neo-brush-chars.txt` aparece na fonte de reserva: refazer com `pyftsubset /Library/Fonts/YujiBoku-Regular.ttf --text-file=assets/fonts/neo-brush-chars.txt --flavor=woff2 --output-file=assets/fonts/neo-brush.woff2` depois de acrescentar o caractere.
- Nada foi commitado.
