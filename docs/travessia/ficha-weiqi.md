# Qiu, o Mestre do Cerco

[Travessia](plano.md) · ficha de projeto 7/7 · MoveGo 5.0 · metas de protótipo.

## 1. Identidade

`weiqi` · `wqi` / `WQI_` · QIU · 围 · ARCANOS (`arcanos`) · Templo Nevado (`temple`) · `zoner`.

Qiu aceita partidas de qualquer viajante que consiga chegar ao templo. Enquanto conversa, desenha com
o calcanhar uma linha na neve. Quando o visitante percebe que está no meio do tabuleiro, já ouviu o
primeiro estalo de pedra. Na luta, Qiu quer que o rival hesite entre abandonar terreno e disputar uma ponta.

| Vida | Peso | Escala | Andar frente / trás | Corrida | Impulso vertical | Saltos | Gravidade |
|---:|---:|---:|---:|---:|---:|---:|---:|
| 970 | 0,96 | 1,02 | 235 / 200 | 550 | 1320 | 2 | 3400 |

Velocidades em u/s e gravidade em u/s². A corrida moderada permite perseguir quem sai da linha, mas
o preparo longo do cerco exige que Qiu antecipe a mudança de direção.

## 2. Leitura visual, som e HUD

**Silhueta.** Cabelo grisalho preso em coque achatado, sobrancelhas compridas, queixo estreito e dois dedos
erguidos com uma pedra entre eles. Túnica marfim `#F3E3C4`, manga direita justa e esquerda ampla em azul
de tinta `#17283C`. A barra repete uma grade incompleta de fios de cobre `#D59053`. Uma tigela de laca
preta pende da cintura em cordão curto. Ao caminhar, Qiu apoia o peso no pé de trás e testa o piso à frente.

**Movimento.** A manga ampla tem pano físico. A tigela oscila com o passo e a tampa bate na freada.
Os dedos se afastam exatamente quando a pedra aparece no chão. Na entrada, Qiu traça a linha com a sola.
Na vitória, abre a mão para oferecer a primeira jogada. No KO, a tampa se solta apenas na vista.

**Pedras e sinais.** Cada pedra no piso tem um anel de disputa com raio de 24 u. Doze riscos se apagam
à medida que o rival ocupa o anel. Uma fenda na borda marca a pedra mais antiga. Em espelho, usar pedras
escuras de aro claro para o primeiro jogador e claras de aro escuro para o segundo, com recortes diferentes
na base. As pedras ficam do mesmo tamanho nos dois lados e têm contorno legível sobre neve ou lava.
Sobreposições no mesmo ponto recebem duas meias-luas gráficas, mantendo o centro real de cada anel.

A HUD mostra duas casas para as pedras, o tempo de cada uma em arco e duas setas para as liberdades do
rival. O primeiro estalo é seco, o segundo é mais agudo. Quando as duas setas se fecham, aparece **CERCO**.
Durante o preparo de `SD`, dois traços percorrem o intervalo, acompanhados do som da tampa girando.
O aviso termina em um estalo duplo se o pulso sair ou num ruído de pedra recolhida se a tentativa falhar.
Os desenhos devem bastar para ler a jogada com o áudio desligado.

## 3. Mecânica — Duas Liberdades

O conceito de liberdade do weiqi inspira uma adaptação para a arena em linha. O rival tem duas saídas,
uma para a esquerda e outra para a direita. Qiu precisa marcar as duas e escolher quando tentar a captura.
Uma pedra sozinha sinaliza a intenção. Mesmo com as duas saídas marcadas, o rival continua livre para
andar, saltar, bloquear, aparar e atacar. As pedras não colidem com corpos, itens ou projéteis.

### 3.1 Colocar, substituir e recolher

1. Começar cada round com a tigela disponível, nenhuma pedra no chão e duas liberdades abertas. Há no
   máximo duas pedras por Qiu. Cada uma dura 300 quadros vivos do dono a partir da colocação. A primeira
   redução acontece no quadro vivo seguinte. Não renovar uma peça quando a outra muda.
2. `SN` coloca uma pedra 120 u à frente no quadro 10. `SF` coloca a 360 u no quadro 16. Fixar a origem e
   o sentido no início do golpe e mostrar uma cruz de previsão no piso desde o primeiro quadro. A mão
   também dá um golpe curto junto ao corpo. O acerto dessa mão é independente da colocação. Interromper
   antes do quadro indicado impede a pedra. No próprio quadro, a colocação já aconteceu.
3. Limitar o centro ao piso jogável, com margem de 24 u da borda física. Se já houver duas pedras,
   projetar a substituição da mais antiga. Aceitar o novo ponto se a distância até a pedra que ficaria
   for de 120 a 360 u, inclusive. Fora da faixa, riscar a cruz de previsão, manter todas as pedras e
   executar só o golpe curto. Validar de novo quando a peça cair, pois uma anterior pode ter expirado.
   Com uma única pedra antiga, aplicar a mesma faixa. A primeira pedra pode ocupar qualquer ponto válido.
4. `SB` recua e recolhe a mais antiga no quadro 8. Se a tigela já estiver completa, faz só o recuo e a
   palma. O recolhimento não devolve vida nem barra. É a forma rápida de abandonar uma posição ruim.
   Substituir ou recolher uma pedra apaga somente o progresso de disputa dela.

### 3.2 O rival joga também

- Uma pedra estritamente à esquerda da raiz do rival fecha a saída esquerda. A regra da direita é
  simétrica. Duas pedras do mesmo lado fecham somente uma saída. Empate de posição deixa a saída aberta.
  Uma parede da arena jamais substitui uma pedra. O cerco está completo somente entre as duas peças.
- Em cada quadro vivo, se o rival está no piso e a até 24 u do centro de uma pedra, soma um risco
  de disputa nela. Ao completar 12 quadros consecutivos, retira essa peça sem sofrer dano e reabre a
  saída correspondente. Ocupar defendendo também vale. A contagem usa apenas posição e contato com o piso,
  inclusive em uma reação no chão. Sair do anel ou saltar zera o progresso. O limite mínimo de 120 u
  impede a disputa de duas peças do mesmo dono ao mesmo tempo.
- Correr para além de uma ponta reabre a saída de imediato, mesmo antes de retirar a pedra. Qiu pode
  pressionar o anel com ataques comuns, trocar a pedra ou tentar `SD`. A ocupação não altera estamina,
  velocidade, altura do salto ou comandos. Evitar cura, dano passivo e captura automática.

### 3.3 Quando Qiu tenta a captura

Com menos de duas pedras ou com o rival fora do intervalo, `SD` dá uma palma baixa de perto. Com duas
saídas fechadas, o comando escolhe a versão **Fechar o Cerco**. Guardar os identificadores das duas
pedras e anunciar a linha por 18 quadros. A escolha não muda durante o gesto. O rival pode sair e voltar,
mas precisa estar fora do intervalo ou no ar no momento da resolução para escapar por movimento.

| Situação | Resultado |
|---|---|
| Qiu é interrompido antes do quadro 18 | Cancela o gesto. As pedras restantes continuam no piso com a duração que lhes resta. |
| Uma das peças foi retirada ou expirou até o quadro 18 | Falha, sem converter em palma baixa. A outra permanece. Disputa e expiração têm prioridade sobre o gasto. |
| As duas ainda existem no quadro 18 | Consumir o par uma vez, mesmo se o rival tiver escapado. A área de efeito fica fixa nos centros registrados. |
| Rival no chão e estritamente entre os centros | Um pulso baixo, bloqueável e aparável, com dano base 64 e empurrão curto. Não lança, prende ou sela. |
| Rival sobre um centro, do lado de fora ou no ar | Pulso sem acerto. Sem perseguição, correção de posição ou dano atrasado. |

O golpe é único, com 24 quadros de recuperação. Bloquear, aparar, absorver ou refletir o pulso gasta o par
da mesma forma. O golpe não devolve pedras. Respeitar invulnerabilidade a projéteis e a defesa já existente.
O supremo é independente da linha, inclusive quando a tigela está cheia.

**Exemplo jogável.** Com Qiu em x = 0, de frente para a direita, e o rival em x = 240, `SN` e `SF`
marcam 120 e 360. As mãos não alcançam o rival nessa posição. Se ele continuar em 240 no piso,
`SD` pode acertar. Se já estiver em 140 quando o gesto começar e mantiver a guarda ali por 12 quadros,
retira a pedra de 120 antes do pulso e sobra a de 360. Se correr até 365 sem parar, Qiu perde ambas
ao resolver o gesto e o pulso passa em branco. Inverter os sinais deve produzir a mesma decisão.

**Diferença no elenco.** Shen usa pilares com colisão. O Carcereiro restringe deslocamento com o grilhão.
Pujithy usa a luz como referência de defesa. Aqui o rival decide entre abandonar o espaço por um instante
ou gastar tempo sobre uma ponta para retirar o recurso de Qiu.

## 4. Especiais e supremo

| Comando | Nome | Função |
|---|---|---|
| `SN` | Primeira Pedra | Toca de perto com dois dedos e marca o ponto a 120 u. |
| `SF` | Jogada Distante | Estende a manga junto ao corpo enquanto lança uma peça para o ponto a 360 u. |
| `SD` | Fechar o Cerco | Palma baixa ou tentativa anunciada de captura entre as duas peças. |
| `SU` | Coluna Aberta | Ergue o antebraço sob quem tenta pular a linha, sem criar pedra. |
| `SB` | Voltar a Jogada | Recua com a palma estendida e recolhe a peça mais antiga. |
| `HD` | Corte na Base | Varre o pé de quem tenta ocupar o anel próximo. |
| `HB` | Ceder Terreno | Gira a tigela pelas costas e empurra o rival para longe com o ombro. |
| `JS` | Manga sobre o Rio | Abre o braço em arco horizontal para disputar a aproximação aérea. |
| `JSD` | Ponto de Queda | Desce com o joelho e a tampa da tigela, vulnerável no pouso. |
| `X` | A Última Interseção | Um golpe de palma confirmado abre um tabuleiro de neve sob os lutadores. |

**Cinemática de `X`.** Meta de 270 de dano total. A palma inicial dá 12. A câmera inclina para mostrar
um tabuleiro de laca preta coberto de neve. Qiu percorre quatro interseções em passos de 36 de dano cada.
O rival acompanha o desenho no piso e tenta alcançar a última casa livre. Qiu deixa cair uma única pedra
na tampa da tigela. O eco rompe a neve em ondas e confirma o impacto final de 114. As peças da cena são
gráficas. Preservar a posição, a ocupação e o tempo das pedras reais durante a cinemática.

## 5. Coreografia das dez sequências

Cada finalista tem três acentos visuais. Os pontos, linhas e pedras dessas animações se apagam na
recuperação. Só os comandos da seção 3 alteram a disputa no piso.

| Final | Ideia de três tempos |
|---|---|
| `LC` | **Três Pontos** · indicador, dedo médio e palma inteira marcam três pontos no peito. |
| `LCF` | **Linha de Avanço** · mão aberta, passada por dentro da guarda e ombro sobre a linha. |
| `LCD` | **Canto Vazio** · desce o pulso, gira a tampa rente ao joelho e corta o tornozelo com a manga. |
| `LCU` | **Escada de Jade** · punho sob o cotovelo, ombro ascendente e dois dedos apontados ao céu. |
| `LCB` | **Mão Escondida** · recua a palma, esconde a outra na manga e volta com o cotovelo. |
| `KC` | **Passos de Pedra** · duas pontas de pé tocam o piso e o joelho fecha a cadência. |
| `KCF` | **Ponte Oblíqua** · perna cruzada, segundo passo no ar e sola estendida em diagonal. |
| `KCD` | **Borda Rente** · toca a canela, apoia a mão no chão e varre com o calcanhar de trás. |
| `KCU` | **Quatro Cantos** · joelho sobe, a sola desenha um quadrado e o calcanhar desce pelo último canto. |
| `KCB` | **Troca de Margem** · freia o avanço com o pé, pivota no outro e solta um coice de costas. |

## 6. IA e aceite individual

Em `AI_PLUS.weiqi`, buscar a segunda pedra do lado livre quando o rival estiver ao alcance. Se o rival
ocupa uma ponta e pode retirá-la antes da captura, testar `HD` ou reposicionar. Usar `SU` contra salto
previsível e `SB` quando a composição estiver ruim. Não disparar `SD` forte em alvo já no ar. Medir
pares formados, tentativas de cerco, retiradas pelo rival, pulsos confirmados e falhas. Uma tentativa
forte com duas saídas fechadas conta como uso da mecânica. No rival controlado pela CPU, verificar se
há resposta efetiva ao aviso. Se a IA comum precisar de acesso ao risco do piso, registrar o caso no
relatório de integração, sem alterar comandos do rival no código de Qiu.

- [ ] Criar `tests/weiqi.test.mjs` com `loadSim()`. Testar a primeira colocação, a terceira, pontos
  separados por 119/120/360/361 u, ambas as bordas da arena e duração de 299/300 quadros vivos.
- [ ] Confirmar 23/24/25 u de distância do centro e 11/12 quadros de disputa. Sair ou saltar antes
  do 12º zera o progresso. Defender no chão permite retirar. Pisar na própria pedra é inofensivo.
- [ ] Conferir duas peças do mesmo lado, centro exato, reentrada, interrupção nos quadros 17/18, perda da
  peça no quadro de resolução e gasto mesmo em erro. A variante forte não pode duplicar o acerto de palma.
- [ ] Exercitar bloqueio, aparo, armadura, absorção, reflexão, invulnerabilidade e salto. Confirmar que
  caminhar e lançar projéteis através das pedras produz o mesmo movimento da partida sem pedras.
- [ ] Repetir o exemplo nos dois slots e em Qiu contra Qiu com pedras coincidentes. Clonar no 11º quadro
  de disputa e no 17º de captura. Verificar simetria, ausência de disputa própria e limpeza no novo round.
- [ ] Comparar `GAME.reset('weiqi', 'tide', 'temple')` com o Convés sob Balanço e com itens desligados.
  Conferir contornos e marcações em retrato e paisagem, inclusive no espelho e durante o supremo.
  Aplicar os [critérios comuns](plano.md#6-critérios-para-encerrar-cada-entrega).

## 7. Matriz dos 49 golpes

Metas iniciais a 60 Hz. As três colunas de tempo indicam preparo, atividade e recuperação em quadros.
O primeiro ativo ocorre no quadro `s`. Alcance em u a partir da raiz, incluindo o passo, antes da largura
do alvo. O dano é anterior à escala de combo. **Nível** permite cancelar em uma família superior no
contato. A sequência seguinte está indicada por ID. Todos custam zero de barra, exceto `X`, que gasta
100. A captura forte consome duas peças conforme a seção 3. Os outros custos são recargas locais.

| Cmd | Nome | s | a | r | Dano | Alcance | Reação | Cancela | Função |
|---|---|---:|---:|---:|---:|---:|---|---|---|
| `L1` | Toque de Marfim | 5 | 3 | 9 | 32 | 100 | leve | L2, nível | Toca com os dedos juntos. |
| `L2` | Palma de Laca | 5 | 3 | 10 | 31 | 105 | leve | LC, nível | Aproxima a palma da mão livre. |
| `H` | Peso da Tigela | 10 | 4 | 18 | 70 | 134 | empurra | especiais, X | Gira o braço com a tigela apoiada no pulso. |
| `HF` | Passo do Visitante | 12 | 5 | 19 | 68 | 176 | empurra forte | especiais, X | Percorre a distância com ombro e manga. |
| `HU` | Tampa ao Céu | 8 | 5 | 20 | 61 | 102 | lança | especiais, X | A tampa acompanha um gancho curto. |
| `K` | Passo no Pátio | 7 | 3 | 12 | 48 | 119 | médio | K2, nível | Sola reta no centro do corpo. |
| `KD` | Risco de Neve | 8 | 4 | 15 | 45 | 129 | baixo | KD2, nível | Desenha a linha com o pé da frente. |
| `JL` | Grão de Neve | 4 | 4 | 11 | 32 | 86 | leve | — | Estala a mão na altura do rosto. |
| `JK` | Sandália Solta | 6 | 5 | 13 | 45 | 105 | médio | — | Chute reto de travessia. |
| `JH` | Arco de Laca | 8 | 5 | 16 | 62 | 119 | empurra | — | Golpe de manga no ápice. |
| `JLD` | Dedo no Mapa | 6 | 5 | 12 | 39 | 78 | alto | — | Estende o braço em diagonal baixa. |
| `JHD` | Queda da Tampa | 9 | 6 | 17 | 64 | 98 | quique no piso | — | Traz as duas mãos de cima para baixo. |
| `JKD` | Sola de Pinheiro | 7 | 6 | 14 | 50 | 80 | alto | — | Pousa sobre a perna estendida. |
| `SN` | Primeira Pedra | 10 | 3 | 16 | 34 | 96 | leve | X | Coloca a 120 u, recarga 30 q. |
| `SF` | Jogada Distante | 16 | 4 | 18 | 40 | 116 | empurra | X | Coloca a 360 u, recarga 42 q. |
| `SD` | Fechar o Cerco | 9 | 4 | 16 | 38 | 110 | baixo | X | Palma local na ausência de cerco. |
| `SU` | Coluna Aberta | 7 | 6 | 23 | 67 | 112 | lança | X | Intercepta o salto com o antebraço. |
| `SB` | Voltar a Jogada | 8 | 4 | 15 | 35 | 88 | afasta | X | Recolhe no quadro 8 e recua 90 u. |
| `HD` | Corte na Base | 12 | 5 | 20 | 66 | 156 | baixo, derruba | X | Varre o anel próximo com a perna. |
| `HB` | Ceder Terreno | 11 | 5 | 18 | 65 | 127 | empurra forte | X | Gira a tigela e afasta com o ombro. |
| `JS` | Manga sobre o Rio | 7 | 6 | 15 | 52 | 135 | aéreo | — | Abre o arco da manga em voo. |
| `JSD` | Ponto de Queda | 7 | 13 | 19 | 63 | 89 | alto, derruba | — | Mergulho de joelho, pouso de 13 q. |
| `X` | A Última Interseção | 11 | 4 | 31 | 270 | 124 | cinemática | — | Confirma a palma e cruza o tabuleiro. |
| `LF` | Estender a Linha | 6 | 3 | 11 | 37 | 123 | leve | LF2, nível | Avança a mão aberta. |
| `LU` | Primeiro Degrau | 6 | 4 | 12 | 35 | 97 | leve alto | LU2, nível | Eleva o pulso diante do rosto. |
| `LD` | Marca na Base | 5 | 3 | 11 | 31 | 103 | baixo | LD2, nível | Toca o joelho por baixo. |
| `LB` | Lugar Vago | 7 | 3 | 12 | 36 | 104 | leve | LB2, nível | Recua o quadril e toca com o dorso. |
| `KF` | Diagonal de Entrada | 9 | 4 | 14 | 55 | 152 | médio | KF2, nível | Passada cruzada de sola. |
| `KU` | Pé na Nuvem | 8 | 5 | 15 | 51 | 111 | eleva pouco | KU2, nível | Chute ascendente curto. |
| `KB` | Borda de Trás | 9 | 4 | 15 | 53 | 131 | empurra | KB2, nível | Interrompe o avanço com o calcanhar. |
| `LF2` | Palma na Linha | 5 | 3 | 11 | 30 | 118 | leve | LCF, nível | Fecha o passo com a palma. |
| `LU2` | Degrau de Cima | 5 | 4 | 12 | 30 | 102 | eleva pouco | LCU, nível | Cotovelo erguido mantém o alvo perto. |
| `LD2` | Rente à Tábua | 5 | 3 | 10 | 28 | 107 | baixo | LCD, nível | Desliza o punho sob o joelho. |
| `LB2` | Punho Recolhido | 6 | 3 | 11 | 31 | 106 | leve | LCB, nível | Alterna as mãos por dentro da manga. |
| `K2` | Sandália de Cedro | 6 | 4 | 12 | 38 | 120 | médio | KC, nível | Golpe curto com a outra perna. |
| `KF2` | Passo Oblíquo | 7 | 4 | 13 | 41 | 146 | médio | KCF, nível | Recobre o espaço com o joelho da frente. |
| `KD2` | Neve Rasa | 6 | 4 | 12 | 37 | 131 | baixo | KCD, nível | Gira para dentro junto ao tornozelo. |
| `KU2` | Subida ao Templo | 6 | 4 | 13 | 39 | 109 | eleva pouco | KCU, nível | Sobe com o joelho dobrado. |
| `KB2` | Sola de Retorno | 7 | 4 | 13 | 40 | 128 | médio | KCB, nível | Pivota para o coice. |
| `LC` | Três Pontos | 5 | 26 | 15 | 30+32+54 | 119 | empurra | X | Fecha os três toques com a palma. |
| `LCF` | Linha de Avanço | 6 | 28 | 17 | 30+34+56 | 166 | quique na parede | X | Projeta o ombro pela linha. |
| `LCD` | Canto Vazio | 5 | 28 | 16 | 28+32+56 | 138 | derruba | X | A manga corta rente ao tornozelo. |
| `LCU` | Escada de Jade | 6 | 30 | 18 | 32+32+56 | 118 | lança | X | Fecha a subida com dois dedos. |
| `LCB` | Mão Escondida | 6 | 28 | 16 | 30+30+58 | 116 | afasta | X | Cotovelo aparece de dentro da manga. |
| `KC` | Passos de Pedra | 6 | 28 | 16 | 36+38+58 | 136 | derruba | X | Joelhada encerra os dois passos. |
| `KCF` | Ponte Oblíqua | 7 | 30 | 18 | 38+38+60 | 182 | quique na parede | X | Chute diagonal longo. |
| `KCD` | Borda Rente | 6 | 29 | 17 | 34+38+60 | 148 | derruba | X | Varre girando em uma mão. |
| `KCU` | Quatro Cantos | 7 | 31 | 19 | 36+40+62 | 128 | quique no piso | X | Calcanhar desce pelo canto. |
| `KCB` | Troca de Margem | 7 | 30 | 18 | 38+38+62 | 145 | empurra forte | X | Coice de costas no fim do pivô. |

**Variante oculta, fora da contagem.** `SD~C` usa 18/1/24, 64 de dano, alcance restrito ao intervalo
aberto entre os centros e empurrão de 220 u/s. Sem cancelamento. Um acerto no máximo, sem caixa de palma
local. Os dez finalistas têm `big: 2` no último contato e só cancelam em `X` ao final.

### 7.1 Estado e simulação

- Em `F`, guardar `wqiRound`, `wqiNextId`, `wqiStones` em ordem de colocação (id, centro x, tempo restante,
  disputa), a intenção travada de cada comando e o identificador da ação já aplicada. Reinicializar tudo
  quando mudar `M.round`, inclusive num treino sem introdução. As pedras são dados simples, fora da
  lista de projéteis. A vista e a IA leem os mesmos centros. Limpar efeitos pendentes no KO.
- No início de cada quadro vivo do dono, usar `histAt(O, 0)` do último quadro completo para contar
  ocupação e escolher a variante. Sem histórico, não contar nem supor o cerco. Expirar e retirar antes
  do roteiro do golpe. Pausar em hitstop, clarão do supremo e cinemática. Em `onStart`, registrar intenção.
  Aplicar a variante uma vez em `afterState`, seguindo `yngAfterState`, com caixa e animação próprias.
- No quadro 18, se os dois IDs ainda existirem, copiar os extremos antes de consumir o par. Uma opção
  local é um pulso de piso em `PROJ.wqiCerco`, `worldOut`, com um contato e somente um quadro ativo.
  Em `projStep`, após os dois movimentos, conferir o centro atual do alvo e o chão antes da colisão.
  A caixa fica restrita ao intervalo, sem se estender pela largura do alvo. Em erro, encerrar antes
  de testar paredes. Usar a resolução normal de contato e de reflexão. Uma reflexão dissipa o pulso
  estacionário no fim daquele quadro, sem gerar uma segunda onda ou pedra. Não renovar após hitstop.
- O desenho de previsão e as respostas de IA não antecipam a entrada do rival. Nenhum campo de
  `MOVES` ou definição global é alterado em combate. Confirmar no teste que nenhuma pedra parada dispara
  uma reação da IA a projétil. Medir separadamente o custo do desenho dos anéis em espelho.

### 7.2 Decisões e medições

Registrar na implementação o alcance real das palmas, a frequência de retirada por jogadores e pela IA,
o dano confirmado de `X`, as taxas por nível e semente e as diferenças frente a estas metas. A primeira
alavanca de ajuste do cerco é o intervalo de aviso de `SD`. Preservar a possibilidade de completar a
disputa iniciada junto com o aviso.

**Decisões registradas na construção (15/12/2026).**

- **Saltos 1 → 2, pedido do usuário.** Jogando os heróis já integrados, o usuário pediu pulo duplo como o
  resto do elenco ("só com 1 pulo"). `maxJumps: 2` com o `jump2V` 1080 que já existia. O segundo pulo tem
  pose e animação próprias (`jump2`: Qiu pisa num ponto invisível do tabuleiro, sola da frente esticada,
  joelho de trás alto, manga larga aberta; `jump2b`: o mesmo passo recuando), com uma pedra-fantasma
  marcando o ponto pisado e o pano reagindo ao impulso. O cerco continua só no chão (`D.y === 0`), então
  o pulo duplo amplia a fuga aérea; a medição de equilíbrio abaixo já é feita com os dois saltos.

- **CPU própria (`wqiCpuHook`, `AI_PLUS.weiqi.aiHook`).** O gancho antigo colocava pedras durante o ataque
  do rival e em malabarismo, e a taxa caía para 11–20%. Agora as pedras só saem em tempo morto: rival
  caído, rolando (mira o ponto onde o rolamento termina), preso 26 quadros ou mais, longe (> 330 u) ou na
  abertura (250–330 u, `SN` e depois `SF`). O `SD` forte sai no despertar (último quadro do chão ou os quatro
  primeiros do levantar), no fim do rolamento, com o rival preso 20+ quadros ou como isca com o par
  fechado (`bait` 0,3). A CPU defende a liberdade disputada com `L1`/`KF` ou trocando a pedra de lugar.
  Encurralada, ela atravessa por cima em dois saltos e recua em dois saltos de quem cai perto. Também entra
  pelo alto com o `JHD` depois do segundo salto. A Ponte Oblíqua (`KF › KF2 › KCF`) saiu das rotas da
  CPU: por ser a rota de maior dano, o nível 8 a repetia (8,7 `KF` por partida) e o rival bloqueava.
  Sem ela, o nível 8 foi de 37,9% para 40,6% (semente 300, N = 2, 64 rivais).
- **Reações do rival.** O pulso que acerta põe o rival em `wqiCercado` (encolhido entre as duas paredes).
  No supremo, `wqiAtari` (olha para os dois lados sem saída) entra nos quadros 23 e 110, e `wqiTomado`
  (sai encolhido como peça capturada) entra no 132. Só mudam a pose: caixas e tempos seguem os do motor.
- **Alcance medido** (maior distância entre centros que acerta Iara parada; `out/travessia/weiqi/alcance.txt`):
  L1 135 · L2 145 · H 145 · HF 225 · LF 160 · KF 185 · K 140 · KD 145 · HD 175 · SN 125 · SD 155 · X 150.
  Fica perto dos desarmados (Koi, Iara) e abaixo de Kane e Rōnin. Não mudei nenhum alcance: a ficha não
  fixa números de caixa, e a palma curta do supremo é parte do desenho (a CPU só o usa a 0,8 × 150 u).
- **Supremo medido.** 270 contra tide, koi e kane, no meio e nos dois cantos (12 + 4 × 36 + 114).
- **Uso da mecânica.** A ficha conta como uso "uma tentativa forte com duas saídas fechadas". Na medição
  final abaixo, separei pedra colocada, par formado, rival cercado (par fechado com o rival no chão
  entre as pedras) e tentativa de captura (`wqiAim`). Os CPUs rivais rolam no chão em quase todo
  derrubamento (cerca de 5 rolamentos por partida), o que dificulta o despertar.
- **Equilíbrio medido (15/12/2026, com pulo duplo, ficha intacta).** Roster inteiro (64 rivais), N = 6 por
  lado, sementes 300 e 900 (`out/travessia/weiqi/final/`). **Nível 4: 535/1536 = 34,8%** (37,1% e 32,6%).
  **Nível 8: 491/1536 = 32,0%** (29,8% e 34,1%). Os dois níveis ficam **abaixo da meta de 40–60%**.
  Ajustes só de IA (isca, defesa da pedra, segunda pedra, rotas) moveram a taxa em ±2 pontos, dentro do
  ruído. Uso da mecânica no nível 4 e no 8: pedra colocada em 95,6% e 99,5% das partidas, par formado em
  51,6% e 66,3%, rival cercado em 42,0% e 59,5%, tentativa de captura em 20,8% e 32,1%. Segundo pulo
  em 35,7% e 31,7% das partidas (0,5 e 0,4 por partida). Supremo: 1,16 e 1,25 por partida; acerta 0,72 e 1,16.
- **Alavancas medidas e não aplicadas (decisão do usuário).** Vida 970 → 1100: 43,0% no nível 4 e no 8
  (semente 300, N = 3). Alcance de H/LF/LD +20–25% e L1/K +10%: 39,1% e 34,1% (só a vida fecha a meta).

- **Cenário de casa.** Selecionar Qiu como primeiro lutador abre a escolha de arena no Templo Nevado.
- **Vista na caminhada.** O quadril da pose desce 3 u durante o passo para manter o tornozelo dentro do alcance da perna plantada. A medida final no Chromium ficou abaixo de 1,5 u de deriva. O som de linho usa um instante inicial não negativo no relógio do Web Audio.
