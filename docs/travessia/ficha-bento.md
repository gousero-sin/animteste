# Bento, o Barqueiro das Duas Margens

[Travessia](plano.md) · ficha de projeto 5/7 · MoveGo 5.0 · metas de protótipo.

## 1. Identidade

`bento` · `bnt` / `BNT_` · BENTO · 舟 · OCEAN DAWN (`ocean`) · Convés ao Amanhecer (`conves`) · `poke`.

Bento aprendeu a remar num canal estreito demais para virar o barco. Depois de uma remada longa, o cabo
já está nas mãos para a volta curta. O jogador decide entre gastar a próxima passada, preservar a pegada
com chutes ou pagar o tempo de inverter o remo parado. O rival vê qual ponta está livre.

| Vida | Peso | Escala | Andar frente / trás | Corrida | Impulso vertical | Saltos | Gravidade |
|---:|---:|---:|---:|---:|---:|---:|---:|
| 1010 | 1,06 | 1,03 | 235 / 190 | 555 | 1300 | 2 | 3400 |

Velocidades em u/s e gravidade em u/s². A caminhada de costas curta torna a escolha do cabo arriscada.

**Pulo duplo** (pedido do usuário para todos da Travessia, 15/12/2026). `maxJumps` passou de 1 para 2, com impulso do
segundo pulo de 1100. O segundo pulo é uma remada no ar: o remo sobe à frente, os joelhos encolhem e a pá varre para
baixo e para trás, com um giro do corpo e um leque d'água (`jump2`). Para trás, o giro é invertido (`jump2b`). Depois
dele saem todos os aéreos. A ponta não muda, e a IA usa o pulo duplo para se aproximar de longe e chegar com um aéreo.

## 2. Leitura visual, som e HUD

Chapéu largo inclinado, cabelo prateado e calças arregaçadas. Casaco impermeável azul `#145772`, punhos
laranja `#ED793D`, madeira clara `#D7A366` e ferragem escura `#273E45`. A pá maciça recortada e o anel
na base distinguem as pontas mesmo em silhueta. Duas cabaças de flutuação pendem de uma corda na cintura.
A corda tem física na vista e o casaco abre ao girar, sem determinar o alcance.

A HUD traz um remo horizontal, o nome **PÁ** ou **CABO** e a ponta ativa em relevo. Durante a troca,
destacar a próxima ponta vazada até o momento em que assume. Som grave de madeira molhada na pá, dois
toques leves no cabo, argola metálica na inversão. No Convés, verificar legibilidade sobre a espuma e
o horizonte inclinado. As mãos deslizam pelo cabo em vez de o objeto saltar de uma mão para a outra.

## 3. Mecânica — Remada e Volta

- **Início.** A cada round, começa em Pá. A pegada persiste até a próxima remada válida. Andar, trocar
  de lado, pular, defender, sofrer golpe e usar chutes preservam a ponta. Não há tempo de expiração.
- **Passada de remo.** Apenas `SN`, `SF`, `HD` e `HB` alternam automaticamente. Fixar a versão no início.
  Pá é lenta e longa, com referência para `SN` de 180 u, 13 quadros de preparo e 50 de dano. Cabo é rápido
  e curto, com referência de 92 u, 7 quadros e 34 de dano. Valores de alcance medidos na direção do golpe,
  relativos à raiz. No alvo parado colado, ambas precisam alcançar. Ajustar a pose da pá para cobrir a base.
- **Custo de se comprometer.** Ao entrar no primeiro quadro ativo, alternar uma única vez, mesmo se errar,
  houver guarda, aparo ou absorção. Resolver o golpe inteiro na versão de partida. Interrompido antes do
  primeiro ativo, mantém a ponta. Se for interrompido depois, mantém a troca. O desenho conclui a passagem
  das mãos na recuperação ou na reação ao impacto. A HUD informa a próxima ponta, sem mudar a caixa em curso.
- **Inversão manual.** `SD` faz um giro curto, bloqueável, de 22 quadros totais. A ponta muda no quadro 12,
  com ou sem alvo. Interromper até o quadro 11 impede a inversão. Não empilhar a regra automática de remada.
  Os outros comandos, inclusive `X` e as dez sequências, não consomem a ponta.
- **Resposta.** Após uma pá no vazio, recuar até o cabo não alcançar ou pressionar o giro de `SD`. Se Bento
  guardar a pá, entrar durante o preparo. Uma passada não exige confirmação de contato. O erro já revela o
  próximo alcance.

O alcance vem da orientação do remo, sem o foco por distância de Astra, a carga elétrica de Tempestade ou
o deslocamento global do Monge do Vento. O movimento do Convés não é uma passada. O kit deve funcionar
no templo seco e com regras de palco desligadas.

**Implementação prevista.** Gerar variantes ocultas antes de `buildRoster`, com poses, caixas e tempos próprios.
Preparar a intenção em `onStart` e trocar a variante em `afterState` como faz `yngAfterState` em
`src/moves/yong.js`. Guardar ponta atual, versão do movimento e
indicador de troca por ação em `F`. Mudar no instante ativo pelo roteiro do golpe. Não usar `onContact` como
relógio, nem alterar o objeto do golpe de todos os Bentos. Usar o mesmo alcance da variante na IA.

## 4. Especiais e supremo

| Comando | Nome | Função |
|---|---|---|
| `SN` | Remada | Pá alcança em linha, cabo responde com estocada curta. Alterna. |
| `SF` | Cruzar o Canal | Avança com a pá em arco ou encurta com o cabo junto ao ombro. Alterna. |
| `SD` | Troca de Mão | Giro de alcance curto para inverter a próxima ponta por escolha. |
| `SU` | Levantar Âncora | Empurra o remo acima da cabeça para cobrir saltos. |
| `SB` | Soltar a Amarra | Recua apoiado no remo com o joelho erguido, mantendo a ponta. |
| `HD` | Fundo de Areia | Pá varre longe, cabo toca a canela de perto e derruba. Alterna. |
| `HB` | Virar a Balsa | Pá abre espaço num arco largo, cabo interrompe a aproximação. Alterna. |
| `JS` | Garça do Cais | Remo deitado acompanha uma joelhada horizontal no ar. |
| `JSD` | Medir o Fundo | Desce com os dois pés e assenta o remo no piso, vulnerável se errar. |
| `X` | Última Travessia | Um toque de proa confirma a cena em que Bento cruza o rio de uma vez. |

**Cinemática de `X`.** Meta de 274 de dano total, igual nas duas pegadas. A câmera abaixa até a linha
d'água, uma balsa de tinta se forma sob os dois e três remadas aproximam a margem. Bento crava o remo,
salta por cima dele e cai na proa. A onda alcança o adversário quando a balsa já parou. Devolver a ponta
original ao sair da cena. Nenhuma mudança real na regra de palco.

## 5. Coreografia das dez sequências

| Final | Ideia de três tempos |
|---|---|
| `LC` | **Bater no Cais** · dois toques de mão no peito e ombro contra o adversário. |
| `LCF` | **Proa Alta** · mão aberta, passo cruzado e remo horizontal empurrado com as duas mãos. |
| `LCD` | **Água Rasa** · cotovelo, agachamento e varrida rente ao convés. |
| `LCU` | **Rede Erguida** · ergue o pulso, dobra o braço e lança o rival com o cabo na horizontal. |
| `LCB` | **Nó de Volta** · recua a cintura, puxa o braço de volta e fecha com o cotovelo. |
| `KC` | **Tábua Solta** · calcanhar no chão, joelho e pisão à frente. |
| `KCF` | **Salto de Margem** · duas passadas no ar, com apoio no remo, e chute lateral longo. |
| `KCD` | **Banco de Lodo** · toca os dois tornozelos e roda na sola de apoio. |
| `KCU` | **Correnteza** · chute ascendente, rotação do quadril e calcanhar na descida. |
| `KCB` | **A Contramaré** · intercepta com o joelho, recolhe o pé e solta um coice que afasta. |

## 6. IA e aceite individual

A IA em Pá busca o limite do alcance. Após uma remada bloqueada, escolher entre cabo curto, chute ou
troca manual em segurança. Contar alternâncias, acertos com as duas pontas e punições de `SD`. Para uso
da mecânica, exigir uma remada em cada pegada na mesma partida.

- [ ] Conferir a ponta antes do primeiro ativo e depois dele nas quatro remadas, em erro, acerto, defesa,
  aparo, absorção e interrupção. `SD` troca uma vez no quadro 12. Manter a ponta nos outros comandos.
- [ ] Testar com alvos próximos e separados por 140 u. Nesse segundo caso `SN` de Pá deve alcançar e o de
  Cabo deve errar contra `tide` em posição neutra. Validar o alcance desenhado em cada quadro ativo.
- [ ] Clonar o replay no meio da troca. Espelhar Bento contra Bento com pegadas iguais e opostas.
  Repetir no Convés com Balanço e sem Balanço. Novo round começa em Pá, mesmo após nocaute na troca.
- [ ] Revisar contato das duas mãos, extensão do remo e enquadramento do supremo. Cumprir os
  [critérios comuns](plano.md#6-critérios-para-encerrar-cada-entrega).

## 7. Matriz e decisões da implementação

Antes de codificar, detalhar os 49 comandos da [matriz comum](plano.md#7-matriz-comum-dos-49-golpes)
e as quatro variantes internas. Registrar à parte os alcances efetivos e os ajustes de equilíbrio.

### 7.1 Tabela dos 49 golpes (metas de partida; medidas finais em §7.4)

Quadros a 60 Hz. Preparo = `s` (o primeiro ativo é o quadro `s`), ativo = `a`, recuperação = `r`. Alcance =
borda da caixa mais à frente, medida a partir da raiz na direção do golpe (`moveReach`), com o deslocamento
do golpe. Reação: `kb [x, y]` em u/s, `kd` derruba, `ln` lança. Cancelamento: `nível` = cancela por nível
(leve < chute < pesado), `X` = só no supremo, `seq` = segue a sequência. Custo 0 salvo o supremo (barra cheia).
Os golpes que não são remada acertam com o corpo ou com o trecho do cabo entre as mãos, que não muda com a
pegada: a versão `~C` deles muda só o desenho do remo (tempos, caixas e dano iguais).

| Cmd | Nome | s | a | r | Dano | Alcance | Reação | Cancela | Função |
|---|---|--:|--:|--:|--:|--:|---|---|---|
| `L1` | Mão de Proa | 5 | 3 | 9 | 34 | 100 | kb [200, 0] | nível, seq | jab do punho da frente que segura o cabo |
| `L2` | Bate-Remo | 5 | 3 | 10 | 30 | 100 | kb [220, 0] | nível, seq | tapa da mão de trás no ombro |
| `H` | Empurrão de Través | 10 | 4 | 18 | 62 | 125 | kb [420, 0] | nível | cabo horizontal empurrado com as duas mãos |
| `HF` | Passo de Estiva | 12 | 5 | 18 | 64 | 165 | kb [480, −80] | nível | passada longa com ombro e cabo |
| `HU` | Içar a Vela | 9 | 5 | 20 | 60 | 95 | ln [120, −720] | nível | ergue o cabo acima da cabeça, antiaéreo |
| `K` | Pé de Cais | 7 | 3 | 12 | 50 | 115 | kb [320, 0] | nível, seq | chute frontal de sola |
| `KD` | Rasteira de Convés | 8 | 4 | 15 | 48 | 125 | baixo, kb [120, −420] | nível, seq | rasteira de perna esticada |
| `JL` | Mão no Mastro | 4 | 4 | 10 | 32 | 85 | aéreo | nível | soco no ar |
| `JK` | Pé de Vento | 6 | 5 | 12 | 46 | 105 | aéreo | nível | chute lateral no ar |
| `JH` | Remo Deitado | 9 | 5 | 16 | 58 | 110 | aéreo, kb [300, −200] | nível | cabo deitado batido com as duas mãos |
| `JLD` | Cotovelo de Popa | 6 | 5 | 12 | 38 | 70 | alto | nível | cotovelada para baixo |
| `JHD` | Âncora Solta | 10 | 6 | 18 | 60 | 90 | alto, kb [160, −300] | nível | mergulho com o cabo nas duas mãos |
| `JKD` | Pisão de Balsa | 7 | 6 | 14 | 50 | 80 | alto | nível | pisão de dois pés |
| `SN` | Remada (Pá) | 13 | 4 | 18 | 50 | 180 | kb [320, 0] | X | pá em linha; alterna para Cabo no 1º ativo |
| `SF` | Cruzar o Canal (Pá) | 15 | 6 | 20 | 62 | 215 | kb [440, −120] | X | avança com a pá em arco; alterna |
| `SD` | Troca de Mão | 8 | 5 | 9 | 36 | 95 | kb [220, 0] | — | giro curto bloqueável; inverte no quadro 12 |
| `SU` | Levantar Âncora | 8 | 7 | 20 | 56 | 90 | ln [140, −640] | X | remo acima da cabeça, cobre saltos; mantém a ponta |
| `SB` | Soltar a Amarra | 10 | 6 | 14 | 46 | 70 | kb [380, −160] | X | recua apoiado no remo, joelho erguido; mantém |
| `HD` | Fundo de Areia (Pá) | 14 | 5 | 20 | 58 | 190 | baixo, kb [220, −400] | X | pá varre longe rente ao chão; alterna |
| `HB` | Virar a Balsa (Pá) | 14 | 6 | 18 | 56 | 185 | kb [560, −120] | X | pá abre espaço num arco largo; alterna |
| `JS` | Garça do Cais | 7 | 6 | 14 | 52 | 110 | aéreo, kb [380, −200] | X | remo deitado e joelhada horizontal no ar |
| `JSD` | Medir o Fundo | 6 | 12 | 22 | 62 | 80 | alto, kb [140, −380] | X | desce com os dois pés e assenta o remo; vulnerável |
| `X` | Última Travessia | 14 | 6 | 26 | 274 | 130 | cinemática | — | toque de proa que confirma a travessia (custa a barra) |
| `LF` | Proa Curta | 6 | 3 | 11 | 36 | 115 | kb [220, 0] | nível, seq | passo curto e jab |
| `LU` | Gancho de Amarra | 6 | 4 | 12 | 34 | 90 | kb [140, 0] | nível, seq | pulso que sobe por baixo |
| `LD` | Mão Rasa | 5 | 3 | 10 | 30 | 95 | baixo | nível, seq | mão baixa agachado |
| `LB` | Cotovelo de Ré | 6 | 3 | 11 | 34 | 85 | kb [200, 0] | nível, seq | recua a cintura e cotovela |
| `KF` | Chute de Prancha | 9 | 4 | 14 | 54 | 150 | kb [380, 0] | nível, seq | chute lateral com passada |
| `KU` | Joelho de Mastro | 8 | 4 | 14 | 50 | 85 | kb [160, −380] | nível, seq | joelhada que sobe |
| `KB` | Coice de Âncora | 9 | 4 | 15 | 52 | 120 | kb [360, 0] | nível, seq | giro e coice de calcanhar |
| `LC` | Bater no Cais | 5 | 26 | 14 | 120 | 120 | 34 + 34 + 52 | X | dois toques de mão e o empurrão final |
| `LF2` | Mão Aberta | 5 | 3 | 10 | 30 | 105 | kb [220, 0] | nível, seq | palma aberta |
| `LCF` | Proa Alta | 5 | 28 | 16 | 122 | 170 | 32 + 36 + 54, arremessa | X | palma, passo cruzado, remo empurrado |
| `LD2` | Cotovelo Baixo | 5 | 3 | 10 | 28 | 90 | baixo | nível, seq | cotovelo baixo |
| `LCD` | Água Rasa | 5 | 28 | 16 | 120 | 140 | 34 + 30 + 56, derruba | X | cotovelo, agacha e varre rente |
| `LU2` | Pulso Erguido | 5 | 3 | 11 | 30 | 90 | kb [140, 0] | nível, seq | ergue o pulso |
| `LCU` | Rede Erguida | 5 | 30 | 18 | 122 | 120 | 32 + 34 + 56, lança e sobe | X | ergue, dobra, lança com o cabo |
| `LB2` | Puxão de Cabo | 5 | 3 | 11 | 30 | 90 | kb [160, 0] | nível, seq | puxa o braço do rival |
| `LCB` | Nó de Volta | 5 | 28 | 16 | 120 | 110 | 34 + 34 + 52, troca de lado | X | recua, puxa, fecha com o cotovelo |
| `K2` | Calcanhar de Cais | 6 | 4 | 12 | 40 | 115 | kb [260, 0] | nível, seq | calcanhar no chão |
| `KC` | Tábua Solta | 6 | 28 | 16 | 138 | 140 | 42 + 42 + 54 | X | calcanhar, joelho e pisão |
| `KF2` | Passada de Margem | 6 | 4 | 12 | 42 | 140 | kb [300, 0] | nível, seq | passada e chute |
| `KCF` | Salto de Margem | 6 | 30 | 18 | 138 | 200 | 40 + 42 + 56, arremessa | X | duas passadas no ar apoiado no remo e chute longo |
| `KD2` | Tornozelo de Lodo | 6 | 4 | 13 | 38 | 120 | baixo | nível, seq | toca o tornozelo |
| `KCD` | Banco de Lodo | 6 | 28 | 16 | 136 | 140 | 40 + 40 + 56, derruba | X | os dois tornozelos e o giro na sola |
| `KU2` | Joelho Alto | 6 | 4 | 13 | 40 | 90 | kb [140, 0] | nível, seq | joelho alto |
| `KCU` | Correnteza | 6 | 30 | 18 | 138 | 120 | 42 + 40 + 56, sobe | X | chute ascendente, giro e calcanhar |
| `KB2` | Joelho de Contramaré | 6 | 4 | 13 | 40 | 95 | kb [160, 0] | nível, seq | joelho que intercepta |
| `KCB` | A Contramaré | 6 | 28 | 16 | 138 | 130 | 42 + 40 + 56, troca de lado | X | joelho, recolhe e coice que afasta |

### 7.2 Variantes ocultas e respostas automáticas (fora da contagem)

| Id | Nome | s | a | r | Dano | Alcance | Reação | Observação |
|---|---|--:|--:|--:|--:|--:|---|---|
| `SN~C` | Remada (Cabo) | 7 | 3 | 13 | 34 | 92 | kb [180, 0] | estocada curta do anel; alterna para Pá |
| `SF~C` | Cruzar o Canal (Cabo) | 9 | 4 | 15 | 44 | 120 | kb [280, 0] | cabo junto ao ombro, passo curto |
| `HD~C` | Fundo de Areia (Cabo) | 8 | 3 | 16 | 42 | 98 | baixo, `kd` | o anel toca a canela e derruba |
| `HB~C` | Virar a Balsa (Cabo) | 6 | 4 | 14 | 40 | 95 | kb [280, 0] | interrompe a aproximação |
| `SD~C` | Troca de Mão (Cabo) | 8 | 5 | 9 | 36 | 95 | kb [220, 0] | o mesmo giro no sentido contrário (Cabo → Pá) |
| `<id>~C` | (43 golpes) | = | = | = | = | = | = | pose do remo invertida; acerto igual ao do original |

`X` não tem versão `~C`: a animação dele parte do remo em pé, que as duas pegadas alcançam sem salto. Não
há respostas automáticas (contra-golpe ou golpe disparado sem entrada).

### 7.3 Regra da ponta (o que os testes conferem)

- `F.bntTip` (0 Pá, 1 Cabo) começa em 0 em cada round, detectado pela mudança de `M.round`.
- `onStart` guarda a intenção (`F.bntIntent`, `F.bntIntentAt`, `F.bntIntentTip`). `afterState`, uma vez por
  ação (`F.bntVerAt === F.mvAt`), troca `F.mv` para `<id>~C` quando a pegada é Cabo e chama `playAnim`.
- As remadas trocam a ponta no roteiro (`script`) no quadro `s` da versão em curso, uma vez por ação
  (`F.bntSwapAt`). `SD` troca no quadro 12. Os roteiros só rodam com o golpe vivo: interrompido antes, a ponta
  fica. A troca não depende de contato (`onContact` só conta estatística).

### 7.4 Alcances medidos

`moveReach` mede a borda mais à frente das caixas a partir da raiz, com o deslocamento do golpe. A tabela inteira está em
`out/travessia/bento/alcance.txt`, gerada por `alcance.mjs`. Os tempos e os danos dos 49 golpes e das cinco variantes
próprias são os da §7.1 e da §7.2, sem nenhuma mudança.

- **As remadas batem com a meta:** `SN` 182 (meta 180), `SN~C` 92 (92), `SF` 220 (215), `SF~C` 122 (120), `HD` 189 (190),
  `HD~C` 98 (98), `HB` 188 (185) e `HB~C` 96 (95). `SD` mede 94 e `SD~C` 91 (meta 95). A 140 u da Iara neutra, `SN` de Pá
  acerta e o de Cabo erra (`tests/bento.test.mjs`).
- **Golpes simples:** todos ficam a até ±10 u da meta, menos dois. `JS` mede 98 (meta 110) e `JSD` mede 72 (meta 80),
  porque a joelhada e os dois pés descem junto do corpo. `KU` mede 95 (85) e `KF2` mede 150 (140).
- **Finais de sequência:** medem mais que a meta (`LC` 193, `KCD` 211), porque `moveReach` soma o avanço dos três
  tempos. O primeiro acerto de cada final sai colado, e os dez fecham contra tide, koi e kane nos dois slots.

### 7.5 Decisões do construtor

Nenhum número da ficha foi alterado: vida, peso, escala, velocidades, tempos, danos, alcances e o supremo de 274
continuam como estão.

- **IA:** o plano passou de `zoner` para `poke`, como pede a §1. As vontades do gancho (`BNT_AI`) caíram à metade da
  primeira tentativa: remar mais perdia mais (nível 8, semente 300, 396 partidas: 23,7% com o gancho inteiro, 31,6%
  pela metade, 35,9% com um quarto). A metade foi mantida para preservar a mecânica.
- **IA depois da revisão independente** (`out/travessia/bento/revisao/relatorio.md`, 15/12/2026):
  - I-2: sem `mid` nem `far` em `AI_PLUS.bento`. O plano genérico apertava `H` (126 u) e `HF` (169 u) a 300 u.
  - I-3: o gancho não age com o rival golpeando ao alcance (`bntAiThreat`), e a faixa usa o alcance medido de
    verdade: `moveReach` + 22 u (`BNT_AI_BODY`, o corpo do rival em `revisao/conecta.txt`), em vez de + 34.
  - I-1: gancho opcional em `src/ai/ai-brain.js`. Quando o def do lutador oferece `aiMoveTable(F, C)`, o cérebro
    usa a tabela da versão em curso: em Cabo, as remadas e o `SD` saem `~C`, com alcance, tempo, dano e vantagem da
    variante. O `aiBaseId` faz o cérebro reconhecer `SN~C` como o `SN` que ele mandou. Sem a função, o caminho é o
    de antes. Prova em `out/travessia/bento/gancho/provas.txt`: `sim.test` com as mesmas 12 falhas antigas antes e
    depois, nenhuma do Bento; `ai-levels` + `travessia-ai` 15/15 antes e depois; 42 partidas sem o Bento (níveis
    6, 8 e 9, cérebro antigo × novo) idênticas quadro a quadro.
  - I-4 (só desenho): as variantes `~C` herdam o perfil de movimento do golpe. As quatro remadas de Cabo têm perfil
    próprio: antecipação curta, estalo, puxadas pela mão ou pelo peito.
- **Pulo duplo** (§1): a IA usa o pulo duplo para se aproximar de longe (`BNT_AI.j2`, rival a mais de 280 u e no
  chão). Ela pula, rema no ar no alto do primeiro pulo e chega com chute, `JSD` ou pesado aéreo.
- **Equilíbrio, jogo corrigido** (sementes 300 e 911, 792 partidas por medição, 66 rivais): 39,3% / 38,8% no nível 4
  e 41,4% / 36,5% no nível 8. Remada nas duas pegadas em 73–74% (nível 4) e 63% (nível 8) das partidas. A assinatura
  aparece em 52–53% (nível 4) e 21–22% (nível 8). Por decisão do usuário (15/12/2026), vida e dano ficam como na ficha.
  Os golpes simples do Bento alcançam menos que os do elenco: `L1` 103 contra 117–130; `H` 126 com 62 de dano, contra
  162–197 com 76–82 de dano.
- **Comprimento do remo na vista:** o esmagar e esticar do 4.5 (corrida, pouso) deformava o esqueleto inteiro e o remo
  ganhava até 1 u. O gancho `skel` da vista devolve o comprimento do rig mantendo a direção e o ponto da mão da frente.
  Erro máximo medido: 1,4e-4 u (`out/travessia/bento/medidas.txt`).
- **Cordão do chapéu e rosto:** visto de perto, o cordão cruzando a bochecha parecia um corte. Agora ele desce pela
  nuca. O rosto ganhou nariz no contorno, sombra, barba de pontas desiguais e sobrancelha grossa (`perto.png`).
- **Sem sangue no remo:** o `present.js` marca toda arma `spear` como ensanguentada no acerto. A vista zera esse
  `weaponBlood` a cada quadro, porque o remo é rombudo e o acerto já espirra água.
- **Equilíbrio sem os quatro irmãos da leva** (zebunda, pujithy, perseguida, lina), que estavam em obra ao mesmo tempo:
  66 rivais, N = 6 por lado e confronto, estilos alternados. Desde 15/12, Mei (`bianlian`) e Weiqi (`weiqi`) entram
  no elenco medido.
