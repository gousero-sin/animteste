# Travessia — sete heróis para Traços de Fúria

**Plano ampliado em 15/12/2026 para o motor 5.0 MoveGo.**
A Travessia explora como cada lutador controla a distância. Os dois novos heróis disputam também o tempo.
Mei tenta induzir uma defesa antecipada com a troca de rosto. Qiu precisa fechar o cerco antes que o
adversário tome uma de suas pedras.

**Escopo.** Sete lutadores completos, 343 golpes visíveis, 70 sequências e sete supremos cinematográficos.
As sequências usam golpes desse total. Reaproveitar as categorias e arenas existentes. Os parâmetros
das fichas são metas iniciais. O equilíbrio, o desempenho e a cobertura das novidades ainda serão medidos.
Na implementação, Opus confere a tabela por golpe conforme a [matriz comum](#7-matriz-comum-dos-49-golpes).

## 1. Elenco e ordem de entrega

| Ordem e ficha | ID · prefixo | Categoria · casa | Decisão do jogador | Meta de vida / supremo |
|---|---|---|---|---:|
| 1 · [Zé Bunda](ficha-zebunda.md) | `zebunda` · `zbn` | MARCIAIS · `mercado` | Arriscar a disparada longa ou encurtar para agarrar | 1080 / 272 |
| 2 · [Pujithy](ficha-pujithy.md) | `pujithy` · `pjt` | ARCANOS · `bambuzal` | Carregar a luz ou plantar a zona de contra-ataque | 960 / 268 |
| 3 · [Perseguida](ficha-perseguida.md) | `perseguida` · `psg` | SOMBRAS · `telhados` | Gastar o perfume para atrair ou preservar distância | 930 / 264 |
| 4 · [Lina](ficha-lina.md) | `lina` · `lna` | LENDAS · `storm` | Escolher a altura e o comprimento da rasante | 900 / 266 |
| 5 · [Bento](ficha-bento.md) | `bento` · `bnt` | OCEAN DAWN · `conves` | Alternar pá e cabo a cada golpe válido de remo ou reservar a ponta | 1010 / 274 |
| 6 · [Mei](ficha-bianlian.md) | `bianlian` · `bln` | MARCIAIS · `telhados` | Revelar o rosto cedo ou trocar de expressão para atrasar o impacto | 940 / 268 |
| 7 · [Qiu](ficha-weiqi.md) | `weiqi` · `wqi` | ARCANOS · `temple` | Fechar o cerco ou recolher uma pedra antes que o rival a tome | 970 / 270 |

Em 15/12/2026, a simulação carregou 69 lutadores e o seletor listou 62. Os cinco primeiros da Travessia,
Vivia e Delírio estavam só na simulação. Inserir Mei e Qiu leva a simulação a 71. Integrar os sete da
Travessia ao seletor leva a 69 selecionáveis, mantendo Vivia e Delírio independentes. Recontar por ID
ao integrar. Preservar o código existente dos cinco primeiros e conferir seus resultados antes do aceite.

## 2. Por que estes sete

A [fila do projeto](../PERSONAGENS-FUTUROS.md#fila) descreve os três primeiros. O [plano dos Éditos](../plano-edict.md)
também cita Mestre do Tai Chi e Dona Brasa, mas só sugere contra-ataque e agarrões. Essas funções já
cabem a Pujithy e Zé Bunda. Priorizar dois originais abre uma opção de pressão aérea e outra de combate
com alternância de alcance. As duas ideias antigas continuam disponíveis para uma leva futura.

| Herói | Mecânica já presente a evitar | Diferença a comprovar na prévia |
|---|---|---|
| Zé Bunda | Embalo contínuo de Faísca, proteção de Lava e agarrões de Ipupiara | Ganha proteção uma vez ao percorrer 120 u só durante a Disparada. Errar na parede custa 36 quadros. |
| Pujithy | Feixe de Pulsara, alma do Exorcista e contra-ataque fixo de Zui | A localização de ambos em relação à lanterna determina a janela manual de resposta. |
| Perseguida | Tontura da Raposa, grilhão do Carcereiro e atraso de comandos do Senhor do Sono | Três notas compram uma única aproximação bloqueável contra alvo no chão. |
| Lina | Voo de Samael, cabo de Nauta, órbita de Peri e planar genérico | A queda desde o ápice determina duas distâncias de avanço em linha reta. Uma viagem por salto. |
| Bento | Foco de Astra, carga de Tempestade e controle de vento de Wind | Cada golpe de remo que chega ao primeiro ativo muda a ponta seguinte, mesmo no vazio. |
| Mei | Fintas da Ginga e pegadas de Bento | Na troca de rostos inspirada no bian lian da ópera de Sichuan, o jogador muda o tempo do golpe durante a própria preparação. |
| Qiu | Pilares de ShenHuan e luz de Pujithy | Adaptação do cerco do weiqi a uma linha. O rival pode tomar uma pedra ao ocupar o ponto. |

A referência histórica em [elenco e mecânicas](../porte45/elenco-mecanicas.md) antecede os lutadores
mais recentes. Confirmar na definição atual de cada rival em `src/fighters/<id>.js` e em [COMBOS](../COMBOS.md).
A pipa de Lina permite mudar a trajetória da própria lutadora, e o remo de Bento altera o próximo alcance.
Nenhum dos dois requer uma nova categoria, um cenário, um comando global ou uma alteração de física geral.

## 3. Sequência de trabalho e riscos

Cada etapa entrega um lutador jogável, provas individuais e uma revisão independente. A ordem facilita a
validação cruzada. Os arquivos de um herói não importam código privado do anterior.

| Etapa | Primeira prova | Risco que precisa ser resolvido antes de publicar |
|---|---|---|
| 1 · Zé Bunda | `GAME.reset('zebunda', 'tide', 'mercado')`, disparada curta, longa e erro no canto | Distinguir parede real, separação máxima e contato no mesmo quadro. Nunca renovar a proteção gasta. |
| 2 · Pujithy | Disparada contra Vigília na borda da luz | Mesma janela de defesa nos dois slots. O agarrão não bloqueável deve passar. |
| 3 · Perseguida | Convite contra Zé no chão e contra Pujithy em defesa | Confirmar pétalas só ao acertar, impedir atravessamento e preservar a trajetória de quem saltou. |
| 4 · Lina | Saltar o Convite e atacar antes ou depois do segundo estalo | Evitar uma segunda rasante ao quicar, cortar o avanço no contato e tornar o pouso punível. |
| 5 · Bento | Variar pegada contra a aproximação de Lina no Convés | Trocar a ponta uma vez por ação. Alinhar alcance, desenho e IA com Balanço ligado ou desligado. |
| 6 · Mei | Testar as duas revelações contra a Vigília curta e longa | Garantir que soltar e tocar de novo seja uma escolha deliberada no teclado e no toque. |
| 7 · Qiu | Disputar uma pedra com Bento e escapar por cima com Lina | Resolver a remoção antes do pulso e conferir a mesma ordem nos dois lados. |

**Fecho da leva.** Exercitar os 21 pares distintos em ambas as ordens e os sete espelhos, com duas
sementes reproduzíveis em cada caso. Incluir as arenas de casa, regras e itens ligados e desligados.
Repetir as entradas para comparar o estado final, inspecionar KO, reinício de round e revanche. Esse
conjunto de regressão complementa a amostra de equilíbrio contra o elenco inteiro.

## 4. Contratos técnicos comuns

- **Estado por round.** `startRound` em `src/engine/sim.js` usa `Object.assign(F, fresh)` e pode conservar
  campos extras. Cada herói deve detectar a mudança de `M.round` e reinicializar explicitamente todos os
  seus campos antes do primeiro uso, inclusive quando o treino pula a introdução. Valores padrão seguros
  para a prévia da seleção. Nenhum recurso carrega entre rounds.
- **Tempo e simetria.** Medidas em unidades do mundo e quadros vivos a 60 Hz. Congelar temporizadores nas
  pausas de impacto, clarão do supremo e cinemática. O passo de um lutador acontece antes do outro.
  `afterState` vem antes de `integrate`. Para decisões sobre os dois, usar o último histórico completo
  com `histAt(F, 0)` e `histAt(O, 0)` ou resolver no contato após ambos se moverem.
- **Variantes.** `startMove` em `src/engine/fighter.js` chama `onStart` antes de tocar e emitir o golpe
  original. Registrar só a intenção ali. Em `afterState`, uma vez por ação, ajustar `F.mv` e `playAnim`
  conforme `yngAfterState` em `src/moves/yong.js`. Pré-compilar as variantes ocultas. Nunca editar o
  objeto de golpe compartilhado. A entrada original e a versão executada devem ser verificadas nos testes.
- **Contato.** `applyContact` em `src/engine/combat.js` pode voltar por `absorbHit` antes de notificar
  `onContact` e `onDefend`. Não inferir acerto pelo silêncio. `resolveContact` permite contra-ataque ao
  início bloqueável de um supremo de perto. `pullTo` define velocidade e tem tratamento próprio no ar.
  As fichas de Pujithy e Perseguida fixam os casos de teste.
- **Vista.** Usar `FighterViewV5` e `defineMotion`. Acessórios de pano e corda são visuais. Nenhuma regra
  depende do desenho. Guardar só dados clonáveis em `M`. Se surgir necessidade de um gancho global,
  documentar o caso mínimo e o teste em `out/travessia/<id>/pedidos.md` antes de alterar o motor.

## 5. Construção e integração

Seguir o [guia MoveGo](../movego/GUIA-LUTADOR-5.md), em especial §§4–9 e 14–20. Um responsável por
personagem, outro para a revisão. O coordenador integra os arquivos compartilhados, preservando o trabalho
concomitante. As etapas abaixo valem para cada herói.

1. **Ficha e testes.** Confirmar prefixos livres em `src`, `tests` e `tools`. Detalhar na ficha a tabela dos
   49 golpes. Registrar a linha de base dos testes existentes. Criar o teste em `tests/<id>.test.mjs` e
   confirmar a falha pela ausência do comportamento desejado antes de implementá-lo.
2. **Prévia em desenvolvimento.** Preparar os blocos de `index.html` na ordem do Yǒng. Há um arquivo de
   definição, cinco de golpes, um de áudio, quatro de desenho e quatro de efeitos. Importar e espalhar
   `tools/scenarios-<id>.mjs` em `tools/scenarios.mjs`. O `tests/harness.mjs` já lê os scripts do HTML.
   Registrar `CHAR_DEFS.<id>` no fim de `src/moves/<id>-extra.js` quando o kit estiver carregável.
   Exercitar a prévia com um cenário próprio e `GAME.reset`. A prévia pode existir antes do aceite no seletor.
3. **Construção.** Corpo, roupa, aparelho físico, perfil `defineMotion`, mecânica, base, direcionais, aéreos,
   dez combos, supremo, efeitos, sons, HUD e IA. Simulação determinística a 60 Hz, dados compatíveis com
   `structuredClone`, nenhum cálculo de combate dependente da vista. Guardar capturas e relatórios em
   `out/travessia/<id>/`. Registrar mudanças na ficha.
4. **Revisão.** Conferir os critérios abaixo, corrigir falhas e repetir a revisão. Documentar qualquer falha
   preexistente separadamente. Mudança de motor compartilhado requer justificativa e teste de regressão.
5. **Seleção final.** Após a revisão, incluir o ID uma vez em `src/ui/menus.js` (`ROSTER_ORDER`), em
   `src/ui/select.js` (`HOME_STAGE` e uma categoria de `CHAPTER_SPEC`) e as dez dicas em
   `src/ui/movetips.js` (`MOVE_TIPS`). Conferir seleção real, cartão, selo 5.0, HUD, lista de golpes e luta.
   Acrescentar a próxima seção livre de `docs/COMBOS.md` e atualizar a fila quando o personagem constar nela.

## 6. Critérios para encerrar cada entrega

- **Combate.** 49 golpes visíveis nomeados, dez especiais com descrições de mais de 40 caracteres,
  dez combos com coreografias distintas que encadeiam contra `tide`, `koi` e `kane` dos dois lados, supremo
  de pelo menos 260 de dano com cinemática própria. Sem golpes órfãos.
- **Testes.** Cobrir pelo menos 80% do código novo. Testar limites da mecânica, partidas espelhadas inclusive
  contra si, repetição por semente, replay clonado, reinício, hitstop, cinemática, regras de palco ligadas
  e desligadas. Testar `Puppet` e esqueleto finito em partida completa.
- **Visual.** Referências de identidade e movimento em Iara, Monge do Vento e Destiny. Comparar capturas com
  Iara e Rōnin. Conferir a silhueta na seleção, chão, corrida, salto, impacto, KO e supremo em retrato e
  paisagem, sem cortes ou saltos de pose. Aplicar as medidas das §§5 e 12 do guia.
- **IA e equilíbrio.** Níveis 4 e 8, duas sementes, seis partidas por lado e confronto, estilos distribuídos
  igualmente, pelo menos 300 partidas por nível. Meta de 40–60% de vitórias em cada nível e uso da mecânica
  em mais de metade das partidas. Relatar também a frequência da jogada de assinatura.
- **Verificação.** Rodar os testes e comandos da §15 do guia e, na integração, `tests/categorias.test.mjs`,
  `tests/roster-layout.test.mjs`, `tests/movelist.test.mjs` e `tests/menu-revamp.test.mjs`. Registrar o que foi
  medido e o que ainda falta. A prévia isolada comprova apenas a parte que foi exercitada.

### Como verificar a cobertura e separar a linha de base

O coordenador registrou **38 verificações verdes de seleção, MoveGo e globais** antes da implementação dos cinco primeiros, em 14/12.
Essa é a linha de base do jogo existente. Nenhum resultado dos sete heróis é presumido. Comparar também
os testes históricos que usam posições fixas em `ROSTER_ORDER`, como `tests/ocean.test.mjs`, com a
situação anterior. Preservar o contrato de ordem dos IDs antigos sem forçar novas posições absolutas.

`tests/harness.mjs` concatena a simulação em `sim-bundle.js`. Para medir 80% de cobertura de linhas nos
módulos novos, preparar na execução um carregador de cobertura separado que percorra `simFiles()` na
ordem do HTML e execute cada script com `vm.Script`, caminho real em `filename` e contexto compartilhado.
Coletar cobertura V8 por caminho e instrumentar também os scripts de apresentação usados pelos testes
de vista. Confirmar primeiro que o carregador reproduz a luta do `loadSim()` com a mesma semente. Incluir
módulos não exercitados com cobertura zero. Relatar linhas cobertas e executáveis por arquivo, por herói
e no total. O percentual isolado do pacote concatenado não comprova a meta.

## 7. Matriz comum dos 49 golpes

Cada ficha define os nomes e as funções dos dez especiais, a coreografia das dez sequências e o ciclo
do recurso. Ao executar, Opus deve conferir em cada ficha a tabela de preparo, duração ativa, recuperação, dano, alcance, reação, cancelamento e custo
por golpe. Usar os dados das fichas como ponto de partida. Anotar o motivo de cada alteração e a medida
que a sustentou. Variantes ocultas e respostas automáticas são auxiliares, fora da contagem.

| Família | Quantidade | Comandos visíveis |
|---|---:|---|
| Base no chão | 7 | `L1 L2 H HF HU K KD` |
| Aéreos | 6 | `JL JK JH JLD JHD JKD` |
| Especiais | 10 | `SN SF SD SU SB HD HB JS JSD X` |
| Leves direcionais | 4 | `LF LU LD LB` |
| Chutes direcionais | 3 | `KF KU KB` |
| Sequências de leve | 9 | `LC LF2 LCF LD2 LCD LU2 LCU LB2 LCB` |
| Sequências de chute | 10 | `K2 KC KF2 KCF KD2 KCD KU2 KCU KB2 KCB` |

As dez cadeias de referência são `L1 → L2 → LC`, `LF → LF2 → LCF`, `LD → LD2 → LCD`,
`LU → LU2 → LCU`, `LB → LB2 → LCB`, `K → K2 → KC`, `KF → KF2 → KCF`, `KD → KD2 → KCD`,
`KU → KU2 → KCU` e `KB → KB2 → KCB`. Verificar por entradas reais de teclado e pela interface de toque.
