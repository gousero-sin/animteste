# Vésper, o Alfaiate do Abismo

Traços de Fúria · MoveGo 5.0

## Conceito

Vésper costurava mortalhas na borda do Abismo Violeta. Ao coser a mortalha de alguém que ainda respirava, descobriu que sua agulha atravessava a distância entre dois lugares como se ela fosse tecido. Desde então, luta dobrando o espaço ao alcance da mão. Quando ele levanta o pé, o chão pode subir junto. Quando puxa um fio preso ao impacto, o próprio golpe muda para onde manda o adversário.

- **Nome no jogo:** Vésper, o Alfaiate do Abismo. **Curto:** VÉSPER. **Glifo:** 縫. **ID e prefixo:** `vesper` e `vsp`.
- **Aba:** Sombras. **Casa:** Abismo Violeta (`abismo`). **Motor:** `engine: 5`. **Estilo:** controle de média distância com conversões situacionais. Golpes comprometidos deixam espaço para punir de perto.
- **Descrição no jogo:** “Costura o espaço com uma agulha de obsidiana. Arme um nó e acerte um pesado para lançar o rival para cima ou cravá-lo no chão.”
- **Meta:** os 49 comandos têm uma dobra que muda algo na luta. Conforme o golpe, ela define o alcance, o momento do contato, o deslocamento, a reação ao impacto ou a rota da sequência. O preparo mostra a área e a forma do contato antes do quadro ativo.

## Direção visual e som

- **Silhueta:** mago alto, de postura curvada, com um capuz curto virado de lado e gola que termina em dois bicos. Meia-máscara de porcelana fumê com costuras de cobre e um olho exposto. A agulha tem uma ponta comprida, um olho oval grande e um carretel de fio no cinto.
- **Paleta:** tecido de ameixa `#261524`, borda ferrugem `#81495F`, porcelana `#B8A1A2`, tinta `#100A12`, luz violeta `#B38CFF` e tensão cobre `#F3B17E`. A silhueta escura recebe filete claro.
- **Aparelho:** abas assimétricas do manto no pano da vista, carretel com mola e fio físico curto passando pela mão. A agulha acompanha a mão do rig, inclusive na recuperação. O fio do aparelho tem folga visível no repouso e reancora depois de mudanças de lado. As dobras ofensivas usam a geometria do golpe ou a posição real do projétil.
- **Leitura:** linhas tracejadas mostram o preparo. Um contorno contínuo marca o trecho ativo e desaparece na recuperação. A cor ajuda, mas a forma indica a direção. Subida usa duas pontas convergindo para cima. Queda usa três pontos convergindo para baixo. Os mesmos desenhos aparecem no nó junto à mão e no HUD.
- **Som:** a agulha comprida dá um clique metálico curto. Dobras de espaço aspiram o ar antes de estalar. Subida usa corda ascendente, Queda usa baque surdo. Agulha, palmas e chutes têm impactos próprios. Na locomoção, o carretel reage à freada, o manto abre no ápice do pulo e fecha um tempo depois do pouso.

## Costura do Impacto

### Como jogar

1. **↓ + especial, Ponto Suspenso (`SD`):** arma **Subida**. A agulha passa por baixo e ergue um laço que também é um golpe baixo de curto alcance.
2. **← + especial, Ponto de Chumbo (`SB`):** arma **Queda**. Vésper encolhe o espaço atrás do próprio calcanhar para dar um recuo curto e fecha uma faixa pesada à frente.
3. O primeiro contato limpo elegível consome o nó e reorienta o golpe. Valem `H`, `HF`, `HU`, `JH` e `JHD`. O mesmo pesado pode iniciar uma rota aérea com Subida ou encerrar a perseguição com Queda. Leves e chutes já têm dobras próprias.

### Números iniciais

- **Um nó por Vésper**, armado no quadro 14 de `SD` ou 16 de `SB`, mesmo que o golpe de preparo erre. O segundo nó pode substituir o primeiro depois dos **75 quadros** de recarga compartilhada. Durante a recarga, os dois especiais ainda saem e acertam com sua dobra base. O HUD indica quando a costura pode ser armada de novo.
- O nó dura **150 passos próprios de luta** a partir do armamento. A contagem acompanha o ritmo do próprio Vésper e pausa durante hitstop, clarão de supremo e cinemática. O estado começa vazio a cada round.
- **Subida:** substitui o empurrão do pesado por `kb: [110, -650]`, `akb: [105, -540]` e `jp: 2` no ar. Abre conversão curta. O peso do alvo e o limite de malabarismo são os do motor.
- **Conversão de referência:** `SD → H → ↑ sozinho → JL`. O `H` tem superpulo padrão após acerto confirmado (`jc`). A altura de Subida deve fazer `JL` alcançar o rival na mesma contagem de combo. O `H` base dá o mesmo acesso ao salto, com empurrão horizontal.
- **Queda:** `kb: [85, -420]`, `akb: [80, 720]` e `kd: false`. Contra um rival no chão, o fio dá um levantamento curto seguido de queda. Contra um rival no ar, o impulso aponta para baixo e permite a recuperação de queda do motor. A flag `kd` fica desligada porque ela inverteria o impulso aéreo para cima.
- As duas versões herdam dano, pausa de impacto e pressão na guarda do golpe base. Sobrescrevem `wb`, `gb`, `kd` e demais modificadores de trajetória conflitantes do contato. O acerto usa a reação normal de nocaute quando for letal.
- Guarda, aparo, armadura, barreira, contra-ataque e erro preservam o nó. Interromper o preparo antes do quadro de costura impede que ele arme. Depois de armar, Vésper pode apanhar e ainda guardar o nó até expirar. O rival pode guardar o pesado ou ganhar espaço até o nó acabar.

### Contrato com a simulação

- Guardar modo, duração e recarga no próprio lutador, com estado copiável por `structuredClone`. Armar no roteiro dos especiais, emitir o evento na armação e atualizar a contagem no passo do dono. A vista só lê estado e eventos.
- Identificar os contatos elegíveis com uma marca no próprio acerto compilado. `modHit` cria uma cópia local com `kb` e `akb` novos e a marca do nó aplicado. `onContact` consome o nó e emite o efeito apenas se o resultado for `hit` e a cópia tiver a marca. Assim o contato que o motor já encontrou continua elegível numa troca simultânea, mesmo após o primeiro acerto limpar `F.mv`. A reação usa o resultado do motor, sem mudar posição ou velocidade do rival por fora do contato.
- Dobras sem corpo ofensivo são geometria de golpe. `SN`, `JS` e `JSD` têm projéteis reais, com avisos visuais correspondentes às caixas e as regras comuns de colisão, guarda, aparo, reflexão e `pinv`. Em `JS`, a virada de trajetória ocorre uma vez, contada por passos próprios do projétil, inclusive após reflexão. A esfera de `JSD` pode chocar com paredes e projéteis durante a queda. Ela só pode acertar um lutador ou ser refletida depois de tocar o chão. O nó usa apenas estado do lutador e os ganchos de contato.
- Roteiros de aproximação e troca de lado leem a posição gravada no histórico, conforme o guia. Na parede, o cruzamento que não tem espaço de saída vira um fecho do lado atual. Nos contatos com nó, a direção segue o lado normal do impacto. Se as posições empatarem, passar `dir` explícita com o lado anterior do atacante, lido do histórico.

## Status e IA

- **Base para ajuste:** 950 de vida, peso 0,95, `walkF` 235, `walkB` 195, `run` 540. O alcance do neutro vem da agulha e das caixas mágicas, com recuperação maior nos feitiços à distância e nos nós.
- **IA:** pressionar leve e chute de forma normal de perto. Armar Subida em média distância com margem para `H` ou `HF`. Buscar Queda quando um pesado aéreo tiver linha ou quando o rival estiver pressionando o canto. Treinar prioridade de acerto antes de gastar um pesado, com decisão no `aiHook`. Medir a conversão limpa separada da quantidade de nós armados.
- **Meta de ajuste do guia:** 40–60% de vitória nos níveis 4 e 8, mecânica usada em mais de metade das partidas da CPU em ambos. Seis partidas por lado e confronto, três estilos balanceados, pelo menos 300 por nível e duas sementes.

## Os 49 golpes

Os preparos e danos abaixo são alvos iniciais em quadros e pontos. Nos finalizadores, o dano indicado é a meta do próprio finalizador com os acertos dele, antes da escala acumulada dos golpes anteriores. O marcador **nó** indica contatos que podem consumir a Costura do Impacto. As dez sequências fluidas preservam o comportamento por direção do jogo.

### Base no chão

| ID | Golpe | Dobra e efeito mecânico | Preparo · dano |
|---|---|---|---|
| `L1` | Ponto de Agulha | Comprime um palmo de distância. A ponta curta acerta além da mão por uma caixa estreita à frente. | 5 · 34 |
| `L2` | Costura de Retorno | A mão de trás desfaz o primeiro gesto e fecha duas bordas do espaço na palma. O contato largo alcança o empurrão de `L1`. | 6 · 30 |
| `H` | Tesoura de Sombra | Duas lâminas de ar convergem no tronco, formando um único contato médio largo e horizontal. **Nó.** | 13 · 74 |
| `HF` | Colapso da Distância | Uma dobra no chão encurta a passada. Vésper avança continuamente até um corte de ponta com empurrão de parede. **Nó.** | 16 · 81 |
| `HU` | Fio de Prumo | Endireita um fio oblíquo em coluna da cintura para cima. A coluna acerta e lança quem está à frente. **Nó.** | 12 · 70 |
| `K` | Sola de Pedra | Condensa o ar numa placa na sola. Chute reto de contato largo com empurrão rente ao chão. | 8 · 51 |
| `KD` | Vinco Rasteiro | A ponta do pé levanta o piso sob a canela do rival. Acerto baixo que dá um lançamento curto para `KD2`. | 10 · 48 |

### Aéreos

| ID | Golpe | Dobra e efeito mecânico | Preparo · dano |
|---|---|---|---|
| `JL` | Agulha sem Peso | A ponta flutua um instante adiante da mão. Caixa curta e estável para interceptar outro salto. | 5 · 34 |
| `JK` | Degrau de Ar | Solidifica o ar sob a bota. O impulso dá um pequeno avanço aéreo no início do chute horizontal. | 8 · 49 |
| `JH` | Corte do Horizonte | Gira a linha do horizonte numa diagonal. A caixa pega da altura do peito até abaixo dos pés. **Nó.** | 11 · 68 |
| `JLD` | Pesponto Cadente | Desfia a sombra para baixo, alinhada à mão. Contato fino que alcança um rival mais baixo durante a descida. | 7 · 36 |
| `JHD` | Rasgo até o Chão | Arrasta uma faixa vertical com as duas mãos. Mergulho sem rastreamento e final que crava no chão e quica na versão base. **Nó.** | 14 · 72 |
| `JKD` | Passo pelo Avesso | Inverte a normal de uma placa de ar. No contato de mergulho, Vésper rebate para trás e ganha altura com `hitBounce`. | 9 · 49 |

### Especiais e supremo

| ID | Golpe | Dobra e efeito mecânico | Preparo · dano |
|---|---|---|---|
| `SN` | Bainha no Ar | Fecha o ar numa lâmina fina que viaja na altura do peito. Seu alcance termina quando a costura se desfaz. | 15 · 59 |
| `SF` | Quina de Lugar Nenhum | Dobra a trajetória de uma investida: o ombro cobre a linha baixa no avanço e a agulha sobe no fim. Duas janelas com caixas próprias. | 14 · 27 + 47 |
| `SD` | Ponto Suspenso | Passa a agulha rente ao chão, produz um contato baixo e arma Subida no mesmo quadro ativo. | 14 · 42 |
| `SU` | Teto Aberto | Abre uma costura acima da cabeça e projeta as bordas para os lados. Antiaéreo largo em altura, com pouco alcance horizontal. | 11 · 62 |
| `SB` | Ponto de Chumbo | Puxa o próprio calcanhar para trás e fecha à frente uma faixa de ar que empurra. Arma Queda no primeiro quadro ativo. | 16 · 45 |
| `HD` | Chão ao Meio | Ajoelha e puxa uma faixa presa ao piso. A caixa baixa se alonga em duas etapas visíveis com um único contato que derruba. | 18 · 77 |
| `HB` | Aresta Reversa | Vira uma placa fina e reflete projéteis na área desenhada durante uma janela curta. Ao terminar o giro, a borda da placa golpeia de perto. | 16 · 57 |
| `JS` | Alinhavo Oblíquo | Lança um fio que começa reto e dobra para baixo no oitavo passo do projétil. O ângulo de descida é indicado desde o lançamento. | 13 · 54 |
| `JSD` | Selo de Piso | Solta uma esfera que pode ser quebrada em descida. Ao tocar o piso, ela se abre numa onda baixa na direção do lançamento, com um acerto. | 16 · 54 |
| `X` | O Mundo pelo Avesso | Uma abertura curta da agulha dobra o mundo em torno do alvo e inicia a cinemática ao acertar. | 15 · 284 alvo |

### Leves e chutes direcionais

| ID | Golpe | Dobra e efeito mecânico | Preparo · dano |
|---|---|---|---|
| `LF` | Prega à Frente | Recolhe uma pequena prega do chão durante o avanço e a solta na ponta. Leve de aproximação com caixa fina e longa. | 7 · 36 |
| `LU` | Ponto Ascendente | Puxa uma costura de baixo para cima em frente ao ombro. Lança a curta distância e prepara a perseguição de `LU2`. | 7 · 35 |
| `LD` | Fio no Rodapé | A mão corta ao redor do próprio tornozelo e o fio corre rente ao chão. Acerto baixo à frente da mão. | 6 · 33 |
| `LB` | Laçada de Retorno | Vésper recua o tronco, curva o fio ao redor da palma e fecha à frente, puxando curto no acerto. | 7 · 34 |
| `KF` | Passo Comprimido | Encosta a sola num plano de ar e o empurra para trás. Vésper avança até um chute que desloca o rival no chão. | 9 · 52 |
| `KU` | Escada Invertida | Ergue uma placa sob o joelho e a golpeia para cima. Lançador de chute com superpulo pela regra comum. | 9 · 50 |
| `KB` | Calcanhar pelo Avesso | O calcanhar curva um plano semicircular. O fecho traz o alvo para perto no impacto, preparando `KB2`. | 9 · 49 |

### Rotas de leve

| ID | Golpe | Dobra e efeito mecânico | Preparo · dano |
|---|---|---|---|
| `LC` | Três Pontos Cegos | A mão prende três bordas visíveis: agulhada curta, palma de aresta vertical e fecho horizontal com solavanco. Cada ponto muda a área do próximo contato. | 3 · 121 |
| `LF2` | Rebatida da Prega | Desdobra o vinco deixado pelo avanço em uma extensão de braço. Persegue o empurrão de `LF`. | 6 · 32 |
| `LCF` | Corredor de Bainhas | Três pregas marcam o trajeto. Vésper avança perfurando as duas primeiras e a última se fecha como uma porta batendo. Final com quique de parede. | 3 · 126 |
| `LD2` | Fio de Sutura | Pinça o piso com dois dedos e puxa uma cunha baixa sob o rival, com alcance suficiente para fechar depois de `LD`. | 6 · 29 |
| `LCD` | Piso de Papel | Levanta uma língua de chão, dobra a ponta de volta sobre o alvo e a fecha com a agulha. Último contato crava e quica no chão. | 3 · 119 |
| `LU2` | Linha de Subida | Um fio diagonal puxa Vésper num salto curto atrás do lançamento. A agulha o alcança com um contato acima da cabeça. | 6 · 31 |
| `LCU` | Zênite Costurado | Sobe costurando em diagonal, gira ao passar da altura do ombro e arremata erguendo uma coluna de linha que relança. | 3 · 124 |
| `LB2` | Nó de Retorno | Dá meia-volta com o fio estendido e fecha o arco num puxão que traz o rival para a distância do cruzamento. | 6 · 31 |
| `LCB` | Margem Trocada | Prende o rival com um toque curto, desenha uma dobra por cima dele e a atravessa em arco. Corta ao fechar do outro lado e o repele dali. | 4 · 120 |

### Rotas de chute

| ID | Golpe | Dobra e efeito mecânico | Preparo · dano |
|---|---|---|---|
| `K2` | Sola de Vidro | Condensa uma placa mais fina que se quebra no impacto de uma estocada de sola. Avança para recuperar a distância de `K`. | 7 · 41 |
| `KC` | Tear de Calcanhares | Planta uma placa curta para cada chute. Calcanhar quebra a primeira, joelho ergue a segunda, sola empurra a terceira com o corpo inteiro. | 3 · 137 |
| `KF2` | Segunda Passada | Rebata a mesma dobra para estender a segunda passada, com a outra bota à frente e contato mais comprido. | 7 · 42 |
| `KCF` | Rua em Sanfona | Avança por três degraus visíveis de espaço comprimido. Joelho, voadora e chute de ponta percorrem a rua. O último arremessa na horizontal com quique de parede. | 4 · 142 |
| `KD2` | Meio-fio Virado | Ergue uma dobra baixa mais alta que a primeira. O chute baixo alcança o rival ainda no arco curto de `KD`. | 6 · 39 |
| `KCD` | Laje de Sombra | Uma rasteira fende a área baixa, o joelho levanta o alvo e Vésper fecha a laje desenhada com o calcanhar. Final com quique de chão. | 3 · 136 |
| `KU2` | Degrau Suspenso | Pisa numa placa de ar e persegue o lançamento de `KU` com um novo impulso e contato de joelho. | 6 · 40 |
| `KCU` | Escada sem Último Degrau | Corre por duas placas de ar, gira no ápice e desfaz a última placa sob o calcanhar. O contato final manda o rival para baixo e quica no chão. | 4 · 145 |
| `KB2` | Contrapeso de Ar | Usa o giro para transformar o semicírculo numa aresta voltada para dentro. O chute puxa o rival para a abertura. | 7 · 40 |
| `KCB` | Casa do Avesso | O primeiro chute vira o plano à frente, a segunda perna passa por cima do rival enquanto as bordas trocam de lado, e o coice fecha o plano do novo lado. | 4 · 141 |

## Supremo · O Mundo pelo Avesso

A agulha prende a sombra do rival com um contato de **12**. A câmera recua e o cenário perde a perspectiva: chão, paredes e horizonte viram três lâminas de tecido. Vésper caminha sobre a borda da primeira lâmina, vira a segunda sobre a primeira e usa a terceira como uma mortalha. Os três fechos dão **32 + 38 + 42**. No silêncio, o rival volta a aparecer no centro. Vésper estica a costura final e o palco volta ao lugar com um estalo de **160**. Total nominal de **284** em cerca de **285 quadros**. Medir dano efetivo da rota isolada com Iara, Koi e Kane.

## Decisões e verificação

- **Conceito escolhido na conversa:** mago sombrio de Sombras, Costura do Impacto e manipulação de realidade em todos os golpes. A ficha propõe Subida e Queda como as duas saídas do nó. O controle de trajetória reforça a confirmação de acerto. Entre as outras abordagens consideradas, suspender feitiços organizaria o kit em torno de atraso, e trocar a matéria dos projéteis concentraria o combate no alcance longo.
- **Propostas desta ficha:** comandos de armação, golpes elegíveis, duração, recarga, status, palco, linguagem visual e danos iniciais. Registrar aqui o que mudar na construção e a razão observada.
- **Implementação:** a abertura de cada dobra comprime uma região da imagem real da arena dentro da caixa ativa. Queda também cancela um quique de chão já pendente no rival. A IA programa `KU → ↑ sozinho → JH` para confirmar Queda no ar e espera o fim do hitstop antes do toque de salto. Os valores de vida, danos do supremo, duração e recarga vieram da ficha. O leve aéreo ganhou 12 unidades de cobertura vertical para que a rota de Subida alcançasse Kane.
- **Prova dos 49:** além de sair e acertar, medir pelo menos uma propriedade de combate de cada dobra com entrada normal. Conforme o golpe, medir contato dentro e fora da área desenhada, distância percorrida, altura, quadro de mudança de trajetória, puxão, quique ou refletor. Verificar os dez combos com a sequência inteira de botões. Em `JSD`, testar a esfera interceptável durante a queda e o acerto da onda depois do pouso.
- **Prova do nó:** armação no quadro previsto, recarga compartilhada, troca de modo, expiração, hitstop, clarão, cinemática, round novo, derrota, guarda, aparo, armadura, barreira, contra-ataque, erro, canto, troca simultânea, invariância ao espelhar e replay. Confirmar a rota aérea de Subida e o impulso descendente de Queda. Cobrir Vésper contra ele mesmo e contra Iara, Koi e Kane nos dois slots.
- **Prova de apresentação:** vitrine e seleção, leitura a 30% em palco claro e escuro, trajetória e efeitos alinhados às caixas ativas, cordas e manto sob movimento e no Puppet, pés plantados, partida inteira com rig finito, supremo e os dez combos filmados. Comparar a vitrine com Iara e Rōnin. Aplicar também os limites e testes das seções 12, 15 e 16 do [guia 5.0](../movego/GUIA-LUTADOR-5.md).
