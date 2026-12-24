# Traços de Fúria · redesenho neochinês da interface (plano)

Data: 6/12/2026. Capturas do estado atual em `out/ui-neo/antes/` (14 telas × paisagem 1280×720 e retrato 390×844, geradas por `node tools/ui-neo-shots.mjs out/ui-neo/antes`). Maquetes das direções em `docs/ui-neo/maquetes/direcao-{a,b,c}.png` (seleção de lutador + HUD da luta, em 1280 px).

## 1. O que a auditoria achou

A interface inteira é desenhada em canvas 2D (`src/ui/*.js`, nenhum DOM além do `<canvas>`). O kit (`kit.js`) dá painéis chanfrados de laca e ouro, o `Menu` com mola e as barras segmentadas; `menu-fx.js` dá o fundo de forja, as brasas e o rodapé de teclas. Fontes: `Impact` para títulos e `system-ui` para o resto (`hud.js`), glifos em `Kaiti SC`/`Hiragino Mincho` (`fx/effects.js`).

Problemas de uso, em ordem de peso:

1. **Seleção de lutador**: as 10 abas ficam espremidas (rótulos de 9–10 px no retrato); o texto do dossiê invade as barras de atributo ("VIDA" por cima da última linha); a pílula do confronto corta ("CPU: ..."); não há rodapé com teclas; o selo "4.5" em todo cartão é ruído; não existe atalho para "Aleatório" nem para trocar de aba além do `Tab`.
2. **Não existe tela de versus**: do cenário a luta começa direto; o confronto só aparece numa placa pequena na tela de cenários.
3. **HUD**: a dica de controles das primeiras lutas cobre os medidores; o rótulo da mecânica do lutador ("PRUMO 35") encosta em "ESPECIAL"; nomes grandes demais em `Impact` competem com as barras.
4. **Grimório**: comandos em pílulas largas com letra pequena; descrição a 11–12 px; metade da tela vazia nas abas curtas.
5. **Resultado**: os itens do menu ficam baixos (letra ~13 px); a tabela de estatísticas aperta.
6. **Título**: dez coisas brigando (selo inglês "THE EMBER CRUCIBLE", logo inclinado, meta, 7 modos com subtítulo, ao vivo, esteira de glifos, rodapé).
7. Identidade: hoje é "forja" (brasa, laranja, Impact), não neochinesa; nada de papel, selo, caligrafia ou composição assimétrica com respiro.

Contratos que o redesenho precisa manter (testes): `ROSTER_ORDER`, `CHAPTER_SPEC`, `HOME_STAGE`, `TITLE_UPGRADE = 'THE EMBER CRUCIBLE'`, o texto `'TRAÇOS DE FÚRIA'` em `menus.js`, a regra do selo `C.engine === 4.5 ? '#6fd3ff'` em `select.js`, as quatro regiões de `SelectScreen.layout()` (prévia, dossiê, abas, cartões) sem sobreposição e com cartões ≥ 45 px no retrato, `Menu` com mola, `MenuFX` sem DOM, e todo arquivo de `src/ui/` com no máximo 800 linhas (`select.js` já tem 799: o desenho novo vai para arquivos novos).

## 2. Melhorias de uso comuns às três direções

- **Fluxo em três passos visíveis** na seleção: `1 Lutador → 2 Rival → 3 Arena`, com o passo atual destacado e o confronto sempre legível no topo.
- **Abas por categoria** com `Q`/`E` (e `LB`/`RB` no controle, além do `Tab` atual), contagem por aba e rótulos de 15–16 px. No retrato, as abas viram uma faixa rolável centrada na aba ativa.
- **Dossiê sem sobreposição**: nome, estilo, 3 linhas de descrição, 4 atributos com número, especiais em duas colunas e o botão "Escolher" com a tecla desenhada.
- **Aleatório** com `R` / botão `Y`, além do cartão "?".
- **Tela de VERSUS nova** (≈2,2 s, pulável com Enter/A): os dois selos-glifo frente a frente, nomes, arena e nível da CPU. Revanche e Luta Rápida podem pular.
- **Rodapé de teclas em toda tela** (muda para gamepad/toque sozinho), tecla desenhada como selo pequeno.
- **HUD**: barras com rastro de dano mais claro, nomes menores, medidor especial com estado "SUPREMO PRONTO" inequívoco, rótulo da mecânica do lutador acima do medidor sem colisão, dica de controles das primeiras lutas no alto do terço inferior, longe dos medidores.
- **Pausa** em painel lateral (a luta congelada continua visível) com o confronto e a arena.
- **Grimório** com comandos em teclas desenhadas, nome + selo de tipo (projétil, agarrão, invulnerável) e descrição de 14 px.
- **Resultado** com o veredito em caligrafia grande (勝 / 敗), placar de rounds em selos e o menu com itens altos.
- **Opções** agrupadas (Áudio · CPU · Imagem · Controles) com a explicação do item focado.
- Legibilidade no Safari do Mac: texto de interface nunca abaixo de 13 px lógicos em 1280×720; contraste AA (4,5:1) no texto corrido; foco sempre indicado por forma (moldura/selo) além da cor.
- Desempenho: texturas (papel, laca, nuvens) pintadas uma vez num canvas fora da tela por tamanho de janela; gradientes em cache; zero `shadowBlur`; partículas de menu limitadas (≤ 40).

## 3. As três direções

### A · 宣纸 Papel de arroz e selo — *recomendada*

![Direção A](maquetes/direcao-a.png)

- **Ideia**: um pergaminho pintado. Fundo claro de papel de arroz com fibra sutil, tinta nanquim para estrutura, selo vermelho-cinábrio para tudo que é escolha/confirmação, ouro só em filetes. Muito respiro (留白) e composição assimétrica: título à esquerda, dossiê como coluna de texto com um traço vertical de pincel.
- **Paleta**: papel `#ECE3CF`, papel claro `#F4ECDB`, nanquim `#15120F`, tinta média `#4A4137`, cinábrio `#B3261E`, ouro velho `#C99A3C`, jade `#2F6B5A` (estados de sucesso/estamina).
- **Tipografia**: títulos e nomes em serifada Song/Mincho pesada (Noto Serif JP Black, só os glifos latinos); rótulos e números em Barlow Condensed (600–800); texto corrido em Barlow 500–600; glifos dos mestres em pincel (Yuji Boku). Todas OFL, subconjunto empacotado em `assets/fonts/` (≈150 kB no total).
- **Componentes**: selo quadrado com borda dupla (seleção, confirmação, aba ativa, glifo do mestre); cartões de papel com faixa de nanquim no nome; prévia viva emoldurada como rolo pendurado (moldura dupla de tinta); teclas como selos pretos; barras de atributo em traço seco de pincel.
- **Fluxo**: Título = rolo vertical à esquerda com o nome em pincel e a luta ao vivo à direita sob véu de papel · Seleção = maquete acima · Versus = papel rasgado ao meio, dois selos se chocando · HUD = barras de nanquim com miolo de papel, cronômetro num círculo de tinta (ensō) · Pausa = folha de papel deslizando da esquerda · Grimório = livro de técnicas em colunas · Resultado = 勝 enorme em pincel + selo vermelho · Opções = lista de papel com marcadores de selo.
- **Risco**: é a mais diferente do jogo atual; telas claras numa sala escura. O HUD da luta fica em nanquim (escuro) para não ofuscar os cenários.

### B · 漆金 Laca negra e folha de ouro

![Direção B](maquetes/direcao-b.png)

- **Ideia**: um estojo de laca. Fundo laca negra e vinho com treliça de janela (窗棂) quase invisível, filetes de folha de ouro, cantos em L dourados, cinábrio para a ação principal e jade para estados positivos.
- **Paleta**: laca `#0E0A09`/`#17100E`, vinho `#22100D`, ouro `#C8A15A` e `#E6C98A`, marfim `#F2E9DA`, cinábrio `#C0392B`, jade `#4FA58C`.
- **Tipografia**: títulos em Bodoni Moda Black (didone de alto contraste, cara de cartaz de luxo); rótulos em Barlow Condensed; corpo em Barlow; glifos em Yuji Boku dourado.
- **Componentes**: painéis com moldura de ouro e cantos em L; aba ativa sublinhada em cinábrio; cartões de laca com glifo dourado; cronômetro octogonal; medidor especial em jade.
- **Risco**: a mais próxima do visual atual (escuro), portanto a menos surpreendente; precisa de cuidado para não virar "luxo genérico".

### C · 国潮 Guochao (maré nacional)

![Direção C](maquetes/direcao-c.png)

- **Ideia**: o pop chinês contemporâneo: blocos chapados de cinábrio, jade e ouro sobre grafite, sol vermelho com aro dourado, ondas de nuvem (祥云) em padrão, cortes diagonais, títulos altos e condensados.
- **Paleta**: grafite `#12161A`/`#1B2126`, cinábrio `#D8322A`, jade `#21A37F`, ouro `#E8BE50`, branco.
- **Tipografia**: títulos em League Gothic (alta e condensada); rótulos em Barlow Condensed; corpo em Barlow; glifos em Yuji Boku branco sobre selo redondo.
- **Componentes**: abas e botões em paralelogramo; cartão ativo vira bloco cinábrio; HUD com etiquetas chapadas em ouro; cronômetro hexagonal.
- **Risco**: muito energético, pode ficar "streetwear"; menos tinta/papel do que o pedido.

## 4. Como implementar (qualquer direção)

1. `src/ui/neo-theme.js` (novo): tokens (paleta, fontes, escala tipográfica 13/15/18/24/32/48), carga das fontes por `FontFace` a partir de `assets/fonts/`, texturas em cache e primitivas de desenho (selo, traço de pincel, tecla, faixa de abas, rodapé, painel). Os módulos que os testes carregam isolados (`menus.js`, `select.js`, `kit.js`, `menu-fx.js`, `movelist.js`) só chamam o tema dentro de funções de desenho, com `typeof` de guarda.
2. `kit.js` e `menu-fx.js`: `UI.panel/title/button/keycap/pill`, `Menu.draw`, `MenuFX.backdrop/footer/drawTransition` passam a desenhar na direção escolhida (mesmas assinaturas).
3. Tela por tela: título → seleção (desenho movido para `neo-select.js` para `select.js` encolher) → versus (`neo-versus.js`, nova) → HUD → pausa → grimório → resultado → opções/controles. Navegação extra (`Q`/`E`, `R`, `LB`/`RB`, `Y`) num ouvinte próprio da UI, sem mexer em `src/engine/input.js`.
4. `index.html`: só linhas novas (os scripts `neo-*` antes de `kit.js`, depois dos cenários).
5. Capturas de depois em `out/ui-neo/depois/` (mesmas 14 telas, paisagem, retrato e 1512×945 @2x como no MacBook), comparadas lado a lado com o antes; `node --test tests/*.test.mjs` sem falhas novas; relatório em `docs/ui-neo/relatorio.md`.
