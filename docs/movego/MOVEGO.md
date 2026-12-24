# MoveGo, o motor 5.0

Física articulada própria, em JavaScript puro e determinística, para o Traços de Fúria. Base: o relatório de tecnologias de 5/12/2026 (solver XPBD próprio, sem motor de terceiros). Criado em 6/12/2026.

## O que existe

| Arquivo | O que faz | Onde carrega |
| --- | --- | --- |
| `src/movego/mg-math.js` | Seno, cosseno e atan2 por polinômio fixo (coeficientes do fdlibm), hash FNV dos bits do estado, zero negativo canonicalizado | simulação, vistas, testes |
| `src/movego/mg-world.js` | Solver XPBD de corpos rígidos 2D (`MoveGoWorld`), todo o estado num `Float64Array` | simulação, vistas, testes |
| `src/movego/mg-rig.js` | O corpo humano (`MoveGoRig`): 15 corpos, 14 juntas, modos por estado, reações, saída no formato de esqueleto do jogo | simulação, vistas, testes |
| `src/v5/view.js` | `MoveGoBody` (mesma interface do corpo em cadeia do 3.0) e `FighterViewV5` (herda o 4.5 inteiro) | só no navegador |
| `tests/movego.test.mjs` | 17 testes do núcleo | `node --test tests/movego.test.mjs` |
| `tests/movego-view.test.mjs` | 6 testes na vista real, com todos os desenhos carregados | `node --test tests/movego-view.test.mjs` |
| `tests/movego-pecas.test.mjs` | 7 testes das peças que soltam e do mundo adotado | `node --test tests/movego-pecas.test.mjs` |
| `tests/globais.test.mjs` e `tools/globais.mjs` | Globais repetidas entre os ~840 scripts | `node tools/globais.mjs` |
| `tools/scenarios-movego.mjs` | Capturas `movego` e `movegoPassos` | `node tools/shot.mjs movego out/movego/m5.png --motor 5` |
| `?mgdebug` na URL | Sobreposição: cápsulas pela força da junta (verde 1, vermelho 0), juntas no limite em amarelo, alvo da raiz em ciano, modo e desvio no golpe ativo | gancho `view.drawTop` no fim de `drawFighter` (`src/fighters/draw.js`) |

Para ligar: `engine: 5` na ficha do lutador, ou `?motor=5` na URL para o elenco inteiro (`?motor=45` compara com o 4.5). O primeiro lutador do 5.0 é o Yǒng (`yong`, 6/12/2026); sem optar, as vistas dos outros continuam as mesmas (há teste disso). Para fazer um lutador novo no 5.0, siga `docs/movego/GUIA-LUTADOR-5.md`.

## Como funciona

**Corpo.** Bacia e peito (a coluna), cabeça, braço, antebraço, mão, coxa, canela e pé dos dois lados, com as medidas do rig do lutador (`makeRig`). Cada corpo é uma cápsula com rotação guardada como par (cos, sin). As juntas são dobradiças: pino com compliance zero, limite de ângulo duro (cotovelo e joelho dobram só para o lado que a pose pede; tornozelo com folga larga, porque as guardas abrem muito a base) e um servo.

**Servo.** PD implícito na forma XPBD, com o modelo de dados do Physics Control da Unreal: frequência (rigidez), razão de amortecimento, torque máximo, multiplicador de velocidade-alvo, modo aceleração (independente da massa) e multiplicador por grupo de juntas (tronco, cabeça, braço da frente, braço de trás, perna da frente, perna de trás). A "força" de cada junta, em [0, 1], multiplica a rigidez e mantém a razão de amortecimento.

**Substep.** 8 por quadro, uma iteração cada: integrar, contato com chão e parede, servos e limites, raiz, 3 passadas de pino, passada final de limites (só o filho, na ordem da árvore), velocidades, atrito de Coulomb, quique e atrito interno das juntas.

**Raiz.** A bacia é puxada até o quadril da pose por uma mola de aceleração limitada (a "assistência na raiz como impulso limitado" do relatório). Ela translada e gira o corpo inteiro em torno da bacia, o que não abre junta nenhuma, e compensa o afundamento pela gravidade.

**Modos por estado.** Guarda, preparo, ativo, recuperação, atordoado, preso, malabarismo, nocaute, caído, levantar e cinemática, cada um com força, força da raiz, reforço de frequência e multiplicadores por grupo (`MG_MODES`). A força sobe em rampa e cai na hora; o nocaute zera tudo. Na locomoção os servos são firmes (reforço 2,2): a moleza aparece nos impactos.

**Golpe recebido.** O impulso entra na parte mais perto do ponto de contato, com braço de alavanca (golpe longe do centro gira o corpo). O membro atingido ganha no máximo 2,2 vezes a velocidade do golpe; o excesso vai ao tronco. As juntas do membro atingido caem para 22% da força e as vizinhas para 55%, voltando em rampa (3,5% por quadro). Durante o hitstop da simulação o corpo fica parado e a reação sai quando o tempo volta.

**Golpe ativo.** Nos quadros ativos o desenho fica a no máximo `MG_DEV_MAX` (14 unidades do rig) da pose que gera as hitboxes, contando a ponta da arma longa: se passar disso, ângulos e bacia andam até a pose (no encaixe final a pose vence até o limite de ângulo). Vale também no hitstop que começa num quadro ativo, então o quadro congelado é o do impacto. O visual não mente sobre onde o golpe está.

**Saída.** O esqueleto desenhado sai da raiz, do ângulo de cada corpo e da medida de cada osso (a mesma escala que a pose pede, então o amassar e esticar e o giro do 4.5 continuam). Cada ponto sai do anterior: nenhuma parte se separa nem estica no desenho. O formato é o de sempre (`hip`, `neck`, `sh`, `head`, `eF`, `hF`, `eB`, `hB`, `kF`, `fF`, `kB`, `fB`, mais `spine`, `fistF/B` e `toeF/B`), então todos os desenhos de lutador funcionam sem mudança. Arma longa vai presa à mão da frente, girando com o antebraço; pega de duas mãos usa IK no braço de trás.

## Decisões que divergem do relatório

1. **O corpo roda na vista, não dentro da simulação.** O relatório imaginava o corpo físico no estado da partida. No código, a simulação não calcula esqueleto por quadro: as caixas de golpe e de dano são pré-calculadas por quadro de golpe no `buildRoster`. Levar a pose para dentro da simulação custaria a trigonometria e a locomoção do 4.5, que hoje só existem na vista. Por isso o MoveGo entrou como corpo físico da vista (item 4 do relatório: o corpo só reage e desenha). O núcleo (`src/movego/`) não depende de DOM, já carrega no pacote da simulação e tem estado de rollback pronto (`snapshot`/`restore`/`hash`), então pode migrar para dentro da partida quando a física precisar decidir algo de jogo.
2. **A reconstrução cinemática acontece na saída, não no estado.** Reconstruir as posições dentro do solver (a cada substep ou no fim do quadro) consertava juntas só transladando, sem girar, e isso injeta energia: medido, a perna erguida não caía no nocaute e, sem atrito, a energia crescia sem parar. O estado ficou XPBD puro (folga física mediana abaixo de 0,2 u, máxima abaixo de 4 u nos impactos mais fortes, medidas nos testes) e o "perfeito estado" é garantido onde ele aparece: no esqueleto desenhado, que sai construído a partir dos ângulos.
3. **15 corpos em vez de "uns 14"**: a coluna ficou em dois segmentos.
4. **A raiz translada e gira o corpo inteiro**, em vez de puxar só a bacia: puxar só a bacia deixava o monge reclinado quando os pés saíam do chão (a inércia da bacia sozinha não segura o peso do tronco).

## Revisão independente (6/12/2026)

Uma revisão de código separada achou sete defeitos, todos com cenário reproduzido, e todos foram corrigidos e cobertos por teste:

1. O limite de ângulo escolhia a borda errada quando a junta atravessava ±π (joelho girando 3 rad num substep). Agora a borda é a mais perto pelo círculo (`mgLimitErr`).
2. Um hitstop que começava num quadro ativo congelava o desenho no fim do preparo (até 155 u da pose). Agora o corpo vai à pose do impacto também nos quadros congelados.
3. O impulso do golpe entrava no ponto do evento, às vezes a 50 u do membro (giro de 3600 rad/s). Agora entra no ponto mais perto da cápsula, e o giro de cada corpo tem teto de 90 rad/s.
4. A ponta da arma longa ficava fora do limite de desvio (até 44 u). Agora conta, e o cotovelo e o joelho dobram até 176°, como as poses do jogo pedem.
5. `x ** 2` no núcleo (a especificação trata como aproximado) virou `x * x`; o teste de código passou a recusar `**`.
6. Uma cápsula que caía deitada quicava quatro vezes menos (as duas pontas resolvidas uma de cada vez). O quique agora é por corpo, no ponto médio dos contatos.
7. O teleporte não zerava o baque do quadro anterior (poeira repetida). Agora zera.

## Peças que soltam (6/12/2026, para o Soldado de Terracota)

- **Junta quebrada** (`MG_J_OFF`): `W.breakJoint(j)` tira o pino, o servo e o limite; `W.joinJoint(j)`/`joinAll()` fecham
  de novo. Cada corpo tem `MG_B_FREE` (não ligado ao corpo 0): a raiz, o arrasto (`shift`, `addVel`) e o centro de
  massa só valem para os ligados (`shift(dx, dy, true)` move tudo, para teleporte do mundo).
- **Rig:** `rig.detach(b, vx, vy, w)` solta a parte `b` com o que pende dela (as juntas de dentro da peça ficam sem servo,
  só com o atrito passivo: ela cai mole); `rig.rejoin(b, k)` a leva de volta ao encaixe, rígida e sem criar velocidade,
  e fecha a junta quando chega (abaixo de 4 u e 0,3 rad, ou com `k = 1`); `reset` fecha tudo. Peça solta não conta no
  desvio do golpe ativo, não leva golpe (`nearestPart`) e não entra no centro de massa da pose.
- **Saída:** `skel()` desenha a peça solta onde a física a deixou, com a medida real; `S.free` marca as partes soltas
  (bit `1 << parte`) e `S.starts[parte]` traz o começo de cada peça que se soltou pela própria junta. A vista
  (`MoveGoBody`) expõe `detach`, `rejoin` e `isFree`.
- **Mundo na simulação:** `MoveGoWorld.adopt(st, maxB, maxJ)` opera sobre um `Float64Array` guardado fora da classe (no
  estado do lutador, que o replay copia com `structuredClone`; a checagem não usa `instanceof`, porque a cópia pode vir
  de outro contexto). `addBody({ root: true })` abre outra árvore no mesmo mundo (peças avulsas).
- O hash de ouro da cena não mudou: com todas as juntas inteiras, o passo é bit a bit o de antes.

## Pé plantado no desenho (6/12/2026)

O construtor do Yǒng mediu o pé escorregando no 5.0 andando: deriva de 29 a 39 u por plantada (Yǒng, Koi e Iara
forçados no 5.0), contra 5 a 6 u no 4.5. A raiz e os servos seguem a pose com atraso de mola, e a perna física que
acompanha o quadril arrasta o pé que o plantador de pés pôs no chão. Travar o estado (perna por cinemática inversa a
cada quadro) resolvia o pé, mas brigava com os servos da perna e tombava o tronco (mão a 9 u da guarda). A solução
ficou na saída: nos modos de pé (`plant` em `MG_MODES`: stand, guard, antic, recover) a perna desenhada vai do quadril
desenhado até o tornozelo da pose, por dois ossos e com o joelho do lado da pose (`plantLegOut`), misturada à perna
física por um peso que sobe e desce em 5 quadros (`MG_PLANT_RATE`, no estado do rig). Sem ângulo absoluto: a cena
espelhada dá o desenho espelhado. Medida (`out/terracota/yong/pes-motor.mjs`, `MOTOR=5`): deriva por plantada de
1,2 u ou menos para Yǒng, Koi, Iara e monge. O hash de ouro da cena mudou (o estado do rig ganhou os dois pesos).

## Determinismo

- O núcleo não usa `Math.sin`, `cos`, `atan2`, `exp`, `pow`, `hypot`, `random` nem `Map`/`Set` (há teste que lê o código).
- A ordem de iteração é fixa e o zero negativo é canonicalizado no fim de cada passo.
- Valores de ouro bit a bit (`sin(1)`, um `atan2`, uma soma de mil termos) e o hash de uma cena violenta inteira ficam no teste: se outro navegador ou outra versão do Node der um bit diferente, o teste acusa. Para mudar a física de propósito: `MOVEGO_GOLDEN=1 node --test tests/movego.test.mjs` mostra os valores novos.
- Rollback: `snapshot()` copia o estado (um `Float64Array` de 823 números), `restore()` o devolve; restaurar e repetir as mesmas entradas dá o mesmo hash, também numa instância nova.
- Espelho: a mesma cena espelhada dá o corpo espelhado até o arredondamento em pé e atordoado; no corpo solto o contato é caótico e a diferença cresce até alguns pixels, com o mesmo desfecho.
- A entrada (a pose da vista do 4.5) ainda usa `Math.sin` no `solvePose`. O MoveGo é determinístico dado o alvo; a vista inteira só fica igual entre navegadores quando a pose também for.

## Medidas

- Dois corpos com 8 substeps, alternando guarda e atordoado: 0,19 ms por quadro no Node fora do `vm` (o mais perto do JIT do navegador) e 1,9 ms dentro do `vm` dos testes, onde cada acesso a `Math` passa por um interceptador.
- Luta de 20 s monge contra Iara: esqueleto finito em todo quadro, desvio máximo nos quadros ativos dentro de `MG_DEV_MAX`, reações (atordoado, malabarismo, nocaute) presentes.
- Elenco inteiro (todos os lutadores) com `?motor=5`: 90 quadros de luta sem NaN.

## Limitações conhecidas

- Depois de um nocaute, um pé pode cair longe da pose. No jogo o plantador de pés dá o passo que corrige (ele lê a posição física do pé); sem passo, o atrito o segura ali.
- Num reposicionamento forçado (o roteiro de captura move o lutador 50 u num quadro), o corpo é transladado de uma vez e o que está pendurado nele (cabelo da Iara) chicoteia mais que no 4.5. Não acontece numa luta normal.
- Braços em balanço muito rápido (corrida) atrasam alguns quadros em relação à pose: é o peso aparecendo, como no corpo em cadeia do 4.5.
- A flexão do bo de bambu (`staffPts`) e o alinhamento de lâmina curta no impacto (`shortImpact`) do corpo em cadeia ainda não têm equivalente no 5.0.
- Desempenho no Safari do Mac não foi medido daqui (os testes rodam no Node e as capturas no Chromium).

## Situação das prioridades do relatório

| # | Item | Situação |
| --- | --- | --- |
| 1 | Núcleo XPBD próprio, juntas, limites, servos, substeps, estado em Float64Array | Feito |
| 2 | Matemática determinística, ordem fixa, hash por quadro | Feito (hash de ouro nos testes; o replay ainda não grava o hash) |
| 3 | Servos no modelo do Physics Control | Feito |
| 4 | Corpo físico separado das caixas, limite de desvio | Feito |
| 5 | Impacto com peso: impulso dirigido, força em rampa, assistência na raiz | Feito; hitstop usa o da simulação |
| 6 | Rede de segurança: globais, snapshot de hash | Globais e hashes feitos; fast-check e `toHaveScreenshot` não |
| 7 a 10 | Rollback online, build de produção, twgl no Kairos, OpenSkill | Não começados |

## Próximos passos sugeridos

1. Escolher os primeiros lutadores no 5.0 (`engine: 5`), começando pelos de referência (Iara, monge, Destiny), e jogar no Safari.
2. Afinar o golpe ativo: a sobreposição mostra o corpo chegando até 36 u atrás da pose antes da correção (um reforço maior no preparo pode deixar a correção quase sem trabalho).
3. Gravar o hash do corpo por quadro no replay.
4. Panos e cordas dos lutadores no mesmo solver.
