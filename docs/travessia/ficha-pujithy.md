# Pujithy, o Eremita

[Travessia](plano.md) · ficha de projeto 2/7 · MoveGo 5.0 · metas de protótipo.

## 1. Identidade

`pujithy` · `pjt` / `PJT_` · PUJITHY · 灯 · ARCANOS (`arcanos`) · Bambuzal sob Chuva (`bambuzal`) · `poke`.

Pujithy conhece o caminho da montanha de memória. Carrega uma lanterna para ensinar o outro a dar o
primeiro passo. Se a deixa no chão, consegue responder a uma aproximação mais cedo e mais longe.
Quem contorna o facho obriga o eremita a escolher entre correr atrás e guardar a própria posição.

| Vida | Peso | Escala | Andar frente / trás | Corrida | Impulso vertical | Saltos | Gravidade |
|---:|---:|---:|---:|---:|---:|---:|---:|
| 960 | 0,97 | 1,01 | 220 / 185 | 510 | 1280 | 2 | 3400 |

Velocidades em u/s, gravidade em u/s². O cajado compensa a caminhada lenta.

## 2. Leitura visual, som e HUD

Manto azul-petróleo `#174852` com forro verde `#398579`, capuz fundo, nariz anguloso, barba marfim
`#F5EBD0` e mãos nodosas. A lanterna de latão `#D89B44` guarda uma estrela de seis pontas. Corrente
física presa ao cajado, barba em mechas e bainha pesada com pano. Na mão, a lanterna oscila. Ao pousar,
a corrente afrouxa e o cajado sai livre. A simulação define o centro da zona, sem depender do balanço.

O piso mostra duas extremidades nítidas mesmo no bambuzal. A estrela abre seis pontas quando ambos
estão dentro. A HUD exibe **MÃO** ou **CHÃO** e um arco de duração. Um tilintar confirma a colocação,
outro anuncia os últimos 30 quadros. O som da madeira na Vigília começa e termina junto da janela ativa.
Distinguir duas lanternas no espelho com recortes de base diferentes por slot.

## 3. Mecânica — Vigília

1. Cada round começa com uma lanterna na mão, sem recarga. O facho portátil acompanha a posição horizontal
   de Pujithy, com raio de 90 u. `SD` fixa a luz no ponto onde ele está no quadro 14, por 240 quadros vivos.
   Raio fixo de 185 u. Outro `SD` recolhe no quadro 14, sem custo à distância. Interromper antes desse
   quadro mantém a situação anterior. A expiração devolve a luz à mão. Se expirar durante recolhimento,
   encerrar a ação sem plantar de novo. Não podem coexistir duas lanternas do mesmo dono.
2. A zona é uma faixa horizontal, bordas inclusivas, tanto no chão quanto em salto. Fora da própria faixa
   fixa, Pujithy anda a 88% da velocidade normal. Renovar a penalidade só durante a condição, sem apagar
   uma lentidão mais forte de outro efeito. Pousar não causa dano. A luz não é item, projétil ou parede.
3. Ao iniciar `SB`, congelar a escolha da janela conforme as duas posições do último quadro completo
   (`histAt(F, 0)` e `histAt(O, 0)`). Se não houver histórico, usar a janela curta. Se os dois estiverem na
   faixa, a Vigília cobre os quadros 5–12 inclusive. Fora disso, 5–7. Sair da luz ou a luz expirar durante
   a defesa não muda a janela já anunciada. Erro deixa 20 quadros de recuperação após o fechamento.
4. Um contato corpo a corpo bloqueável durante a janela dispara exatamente uma varrida de 55 de dano base,
   no lugar, sem teleporte. Usar `counterStay` e uma resposta oculta. Seguir `resolveContact` em
   `src/engine/combat.js`, inclusive para o contato inicial bloqueável de um supremo corpo a corpo.
   O contra-ataque prevalece antes de iniciar a cinemática. Projéteis e golpes marcados `unblock`
   passam pela Vigília. Um agarrão deve ter essa propriedade para escapar da resposta.

**Como enfrentar.** Usar ataques de longe, atrasar o golpe, agarrar ou sair da faixa. O prazo fixo evita
uma fortaleza permanente. A estrela permite reconhecer o risco antes do contato. O Eremita não lê
entradas futuras. Seu diferencial frente ao Exorcista e a Pulsara é o local onde a defesa manual dura mais.

**Implementação prevista.** Guardar modo, centro, duração e intenção de `SD` no dono. Fixar a variante
de `SB` no início, com tempos e animações pré-compilados conforme o [plano](plano.md). O cajado e a
lanterna permanecem distintos de objetos de cenário. Nenhum novo gancho de motor é necessário em princípio.

## 4. Especiais e supremo

| Comando | Nome | Função |
|---|---|---|
| `SN` | Cajado da Trilha | Estende o cajado na horizontal e pune um passo dentro do alcance. |
| `SF` | Passo da Estrela | Avança com um passo longo e toca o centro da guarda. |
| `SD` | Luz no Caminho | Pousa a lanterna no chão ou chama a única luz de volta à mão. |
| `SU` | Gume da Serra | Ergue a ponta do cajado em arco para interceptar quem salta. |
| `SB` | Vigília | Responde no lugar durante a janela indicada pela estrela. |
| `HD` | Raiz Exposta | Varre os pés junto ao limite frontal do cajado e derruba. |
| `HB` | Porteira de Cedro | Recolhe as mãos junto ao peito e empurra com o cabo atravessado. |
| `JS` | Lua no Bambu | Balança o cajado em semicírculo durante a travessia aérea. |
| `JSD` | Degrau de Pedra | Desce com o cajado de ponta, com recuperação visível ao pousar. |
| `X` | Sexta Luz | Um toque confirmado apaga o caminho e abre seis degraus de luz. |

**Cinemática de `X`.** Meta de 268 de dano total. A estrela se desfaz em seis pontos sobre uma encosta
de tinta. O cajado toca cada degrau com um som mais alto. O sexto ilumina os dois de perfil, a varrida
fecha o círculo e a luz retorna ao lugar de origem. Congelar o tempo de lanterna durante a cena.
Se estava fixa, o adereço da cena é uma projeção e a peça real permanece no ponto anterior.

## 5. Coreografia das dez sequências

| Final | Ideia de três tempos |
|---|---|
| `LC` | **Três Batidas** · nó dos dedos, palma e base do cajado no peito. |
| `LCF` | **Ladeira** · dois passos ascendentes e estocada no avanço. |
| `LCD` | **Musgo** · desvia o pulso, baixa o corpo e varre o tornozelo com o cabo. |
| `LCU` | **Estrela Guia** · palma por baixo, ombro em arco e ponta do cajado para o alto. |
| `LCB` | **Volta à Gruta** · retira a mão, recua apoiado e fecha o arco com as costas da mão. |
| `KC` | **Passos Curtos** · dois toques de sandália e um joelho firme. |
| `KCF` | **Travessia Alta** · finca o cajado, sobe no apoio e estica os dois pés. |
| `KCD` | **Folhas Caídas** · toque na canela, giro rasteiro e calcanhar sobre as folhas. |
| `KCU` | **Cume** · joelho curto, pé ascendente e meia-lua no ápice. |
| `KCB` | **Eco do Vale** · recua a perna, prende o passo e devolve um coice longo. |

## 6. IA e aceite individual

A IA planta se puder disputar a borda, reage a aproximações já visíveis e recolhe quando obrigada a perseguir.
Registrar colocações, Vigílias longas iniciadas e respostas confirmadas separadamente. Conta como uso da
mecânica uma Vigília longa iniciada com os dois na faixa.

- [ ] Testar raios a 89/90/91 e 184/185/186 u, colocação e recolhimento nos quadros 13/14,
  tempo 239/240, expiração durante o recolhimento e saída da zona de lentidão.
- [ ] Verificar quadros 4/5, 7/8 e 12/13. Confirmar uma resposta por ação, inclusive diante de vários
  contatos. Distinguir supremo bloqueável de perto, projétil e golpe não bloqueável.
- [ ] Espelhar contra si com lanternas sobrepostas. Clonar o replay antes de assentar a lanterna e antes
  do contato. Reiniciar o round sem marca fixa, lentidão ou resposta pendente.
- [ ] Verificar as duas extremidades da luz, a corrente e o enquadramento de `X`. Aplicar os
  [critérios comuns](plano.md#6-critérios-para-encerrar-cada-entrega).

## 7. Matriz e decisões da implementação

Antes de codificar, detalhar aqui os 49 comandos da [matriz comum](plano.md#7-matriz-comum-dos-49-golpes).
Incluir a resposta oculta e a variante de Vigília em linhas auxiliares. Registrar ajustes e medições.

### 7.1 Tabela dos 49 (metas de construção, 14/12/2026)

Quadros a 60 Hz: preparo (s), ativo (a), recuperação (r). Dano base antes do escalonamento de combo. Alcance = ponta
da caixa à frente do centro do corpo, em u (aproximado, pose de pico). Cancelamento: `S` especiais, `X` supremo, `T`
por nível (leve < chute < pesado), `F` combo fluido. Custo: nenhum salvo o supremo (barra cheia). Cajado de 150 u
(× 1,01), o gancho na ponta de cima segura a corrente da lanterna.

| Cmd | Nome | s | a | r | Dano | Alcance | Reação | Canc. | Função |
|---|---|---:|---:|---:|---:|---:|---|---|---|
| `L1` | Nó dos Dedos | 5 | 3 | 11 | 30 | 70 | médio | T S X | cutucão rápido, abre as sequências |
| `L2` | Palma da Encosta | 6 | 3 | 13 | 32 | 75 | médio | T S X F | 2º tempo das Três Batidas |
| `H` | Cajado que Desce | 14 | 4 | 20 | 74 | 175 | médio, grande | S X | pesado de cima com o cajado |
| `HF` | Estocada do Peregrino | 13 | 4 | 20 | 70 | 215 | empurra longe | S X | cutucão longo do plano `poke` |
| `HU` | Ponta ao Céu | 11 | 5 | 21 | 60 | 120 | lança | S X, superpulo | antiaéreo e lançador |
| `K` | Toque de Sandália | 7 | 4 | 14 | 46 | 95 | médio | T S X | chute curto |
| `KD` | Raiz do Bambu | 9 | 5 | 17 | 46 | 120 | derruba (baixo) | S X | rasteira |
| `JL` | Mão que Desce | 5 | 4 | 11 | 32 | 70 | alto | JK JH JS | aéreo rápido |
| `JK` | Joelho do Monte | 6 | 5 | 12 | 44 | 70 | alto | JH JS | aéreo de joelho |
| `JH` | Cajado no Ar | 9 | 7 | 13 | 60 | 160 | quica no chão | — | aéreo pesado de cima |
| `JLD` | Cotovelo de Pedra | 5 | 4 | 11 | 32 | 60 | alto | aéreos ↓ | cotovelo para baixo |
| `JHD` | Prumo do Cajado | 8 | 28 | 12 | 56 | 90 | quica no chão | — | cai reto com a ponta embaixo |
| `JKD` | Pisada da Garça | 6 | 14 | 10 | 44 | 70 | alto, quica nele | — | pisão que quica no rival |
| `SN` | Cajado da Trilha | 11 | 4 | 19 | 62 | 235 | empurra | X | pune um passo dentro do alcance |
| `SF` | Passo da Estrela | 12 | 6 | 20 | 58 | 190 + passo 140 | empurra, dano de guarda alto (`g` 44) | X | toca o centro da guarda |
| `SD` | Luz no Caminho | — | — | — | 0 | — | — | X | 26 q: pousa no quadro 14 (versão oculta `SD~R` recolhe no 14) |
| `SU` | Gume da Serra | 9 | 6 | 22 | 64 | 150 alto | lança | X | antiaéreo em arco |
| `SB` | Vigília | 5 | 3 | 20 | 0 | — | — | — | janela curta 5–7; longa 5–12 em `SB~L` |
| `HD` | Raiz Exposta | 15 | 4 | 22 | 60 | 225 (baixo) | derruba | S X | varre os pés no limite do cajado |
| `HB` | Porteira de Cedro | 10 | 5 | 20 | 54 | 110 | empurra 760 | S X | tira o rival de cima |
| `JS` | Lua no Bambu | 8 | 9 | 14 | 56 | 170 | alto | — | semicírculo no ar |
| `JSD` | Degrau de Pedra | 7 | 26 | 12 | 58 | 80 | quica no chão | — | desce de ponta; pouso de 16 q |
| `X` | Sexta Luz | 16 | 8 | 26 | 268 | 230 + avanço | cinemática | — | supremo (12 + 6 × 26 + 100) |
| `LF` | Primeiro Degrau | 7 | 3 | 13 | 34 | 90 | médio | T S X | passo que sobe e soco |
| `LU` | Palma por Baixo | 6 | 4 | 15 | 32 | 70 | ergue | T S X | palma que sobe |
| `LD` | Pulso Desviado | 6 | 3 | 14 | 30 | 110 (baixo) | baixo | T S X | o cabo rente ao chão |
| `LB` | Mão Retirada | 6 | 4 | 15 | 32 | 80 | puxa | T S X | revés recuando |
| `KF` | Cajado Fincado | 9 | 5 | 16 | 52 | 120 | empurra | T S X | finca o cajado e chuta |
| `KU` | Joelho Curto | 8 | 5 | 20 | 50 | 80 | lança | T S X, superpulo | joelhada que sobe |
| `KB` | Perna Recolhida | 10 | 5 | 19 | 52 | 120 | empurra | T S X | recua a perna e devolve |
| `LF2` | Segundo Degrau | 6 | 3 | 14 | 32 | 95 | médio | F S X | 2º passo, mais alto |
| `LCF` | Ladeira | 3 | 24 | 24 | 26+26+52 | 210 | parede | X | estocada no avanço |
| `LD2` | Corpo Baixo | 6 | 3 | 14 | 30 | 110 | baixo | F S X | baixa o corpo |
| `LCD` | Musgo | 3 | 22 | 24 | 24+28+48 | 160 | derruba | X | varre o tornozelo com o cabo |
| `LU2` | Ombro em Arco | 6 | 4 | 15 | 32 | 75 | ergue | F S X | ombro que sobe |
| `LCU` | Estrela Guia | 3 | 26 | 24 | 24+26+50 | 140 alto | lança alto | X | a ponta do cajado para o alto |
| `LB2` | Recuo Apoiado | 6 | 4 | 15 | 32 | 120 | puxa | F S X | recua no apoio do cajado |
| `LCB` | Volta à Gruta | 3 | 26 | 24 | 24+24+50 | 120 | troca de lado | X | gira no cajado e fecha o arco com as costas da mão |
| `LC` | Três Batidas (base no peito) | 3 | 24 | 24 | 24+24+52 | 150 | empurra longe | X | a base do cajado no peito |
| `K2` | Segundo Toque | 7 | 4 | 14 | 44 | 95 | médio | F S X | 2º toque de sandália |
| `KC` | Passos Curtos (joelho firme) | 3 | 24 | 24 | 26+26+50 | 90 | empurra | X | joelho firme |
| `KF2` | Sobe no Apoio | 8 | 4 | 16 | 46 | 100 | médio | F S X | sobe no cajado fincado |
| `KCF` | Travessia Alta | 3 | 26 | 26 | 26+26+56 | 150 | parede | X | estica os dois pés do alto do cajado |
| `KD2` | Toque na Canela | 8 | 5 | 16 | 42 | 120 | baixo | F S X | toque rasteiro |
| `KCD` | Folhas Caídas | 3 | 24 | 26 | 24+26+52 | 140 | quica no chão | X | giro rasteiro e calcanhar sobre as folhas |
| `KU2` | Pé Ascendente | 8 | 5 | 18 | 46 | 85 | lança | F S X | pé que sobe |
| `KCU` | Cume | 3 | 26 | 26 | 24+26+52 | 120 alto | lança | X | sobe atrás e meia-lua no ápice |
| `KB2` | Passo Preso | 8 | 4 | 16 | 44 | 110 | puxa | F S X | prende o passo |
| `KCB` | Eco do Vale | 3 | 26 | 26 | 24+24+56 | 170 | empurra longe | X | coice longo |

Linhas auxiliares (fora da contagem dos 49, `hidden: true`):

| Cmd | Nome | s | a | r | Dano | Regra |
|---|---|---:|---:|---:|---:|---|
| `SB~L` | Vigília (janela longa) | 5 | 8 | 20 | 0 | `counter: [5, 12]`; trocada no `afterState` do quadro de início quando a decisão congelada diz "os dois na faixa" |
| `SB~R` | Resposta da Vigília | 5 | 4 | 18 | 55 | `counterMove` das duas Vigílias (`counterStay`, `counterInv` 12): varrida no lugar, derruba |
| `SD~R` | Luz no Caminho (recolher) | — | — | — | 0 | mesma duração; no quadro 14 recolhe; se a luz já expirou, a ação termina no quadro seguinte sem plantar |

### 7.2 Decisões

- **Tempo da lanterna em quadros próprios vivos.** O prazo de 240 conta um quadro por passo vivo do Pujithy
  (fase de luta, sem pausa de impacto, clarão ou cinemática; uma vez por quadro da partida). Sob o tempo lento de um
  campo gravitacional ele envelhece no ritmo do corpo dele, como os próprios golpes. Teste: `tempo 239/240`.
- **Idade 0 no quadro de colocação.** A luz está fixa ao fim dos quadros de idade 0 a 239 e volta à mão no quadro de
  idade 240 (240 quadros fixa). Os últimos 30 quadros são as idades 210 a 239 (o tilintar de aviso sai na 210).
- **Lentidão.** `moveK = 0,88` por `moveT = 2` renovado a cada quadro fora da faixa fixa; se outro efeito já tem
  `moveT > 2` com `moveK ≤ 0,88`, nada muda; se o outro efeito é mais fraco, só o `moveK` desce para 0,88 e o prazo
  dele fica. Sai da faixa e no quadro seguinte o andar volta.
- **Expiração durante o recolhimento.** A intenção de `SD` é decidida no `onStart` (mão → pousar, chão → recolher) e a
  versão trocada no `afterState`. Se no quadro 14 do recolhimento a luz já voltou sozinha, o golpe pula para o fim
  (termina no quadro seguinte) e emite `pjtRecallVoid`.
- **`LU2` com caixa em vez do segmento do tronco (15/12/2026).** O ombro pelo segmento quadril–pescoço alcançava 61 u
  do centro e, depois do empurrão da `LU`, a sequência `↑ J ×3` não fechava no teclado real. Caixa `[10, −165, 80, 125]`
  (ponta a 90 u, meta 75) e avanço 280 → 330 u/s; dano, quadros e reação iguais à tabela.
- **IA (15/12/2026, refeita depois da revisão).** A defesa vem antes de tudo no gancho: a Vigília contra um golpe já
  visto sai quando o acerto chega do quadro 6 ao fim da janela + 1 (a janela abre no quadro 5 da Vigília, que começa
  no quadro seguinte ao aperto); a IA lê o rival pela foto do quadro anterior (ou mais antiga, pelo atraso do nível),
  nunca pelo quadro presente. A leitura de aproximação (`read` 0,08 × perícia do nível) só responde a compromisso
  visível (corrida ou dash para dentro do alcance com os dois na luz); ler o andar custava duas pancadas por resposta.
  Os planos de andar, parar e pular não começam com o rival atacando. Os cutucões são os golpes que chegam na ponta do
  cajado (`LD`, `HF`, `SN`, `HD`), e as aberturas de sequência começam por `LD`; `L1`, `K` e `LF` ficam para perto.
  `place` 0,01, `watch` 0,8, `hop` 0,006, `range` 230 / `keep` 250. Números em `out/travessia/pujithy/eq2/`.
- **Pisada da Garça (`JKD`) quica com `[220, 760]`.** A primeira versão tinha `hitBounce: true`; o motor espera o par
  `[vx, vy]` e o Pujithy ficava com posição NaN no acerto (achado da revisão; era a causa das quebras em `ink` e `vivia`).
  Teste de posição e velocidade finitas no acerto e na defesa de todos os golpes.
- **Alcances: desvios registrados, caixas mantidas (revisão de 15/12/2026; decisão do usuário: não mexer nas caixas,
  que mudaria o jogo).** A tabela 7.1 guarda as metas de 14/12; o alcance real (ponta da caixa à frente do centro, pico)
  está em `out/travessia/pujithy/alcances.txt` (`alcances.mjs`). Desvios de 10 u ou mais, com o motivo:
  - Golpes do cajado, cuja caixa segue o cajado desenhado (150 u × 1,01 mais a folga do segmento): `H` 175 → 252, `HF`
    215 → 286, `HU` 120 → 200, `JH` 160 → 204, `JHD` 90 → 104, `SN` 235 → 294, `SU` 150 → 223, `HD` 225 → 272, `JS`
    170 → 221, `LB2` 120 → 163. A meta foi estimada antes das poses; cortar a caixa deixaria o cajado visível passar
    pelo rival sem acertar.
  - `LD` 110 → 223 e `LD2` 110 → 245: "o cabo rente ao chão" virou a base do cajado correndo à frente pela mão da
    frente (segmento mão–base), e a caixa segue esse desenho. É o cutucão longo da IA.
  - Fins de sequência com caixa explícita larga: `LC` 150 → 220, `LCF` 210 → 240, `LCD` 160 → 190, `LCU` 140 → 180,
    `LCB` 120 → 220, `KC` 90 → 220, `KCF` 150 → 210, `KCD` 140 → 190, `KCU` 120 → 180, `KCB` 170 → 230. Os três
    acertos saem com o rival preso a 60–90 u (medido), então a sobra só pesa quando a etapa anterior foi defendida.
  - Mãos e braço (segmento ombro–mão com folga): `L1` 70 → 105, `L2` 75 → 123, `JL` 70 → 99, `JLD` 60 → 74, `LF` 90 →
    112, `LB` 80 → 96, `LF2` 95 → 120; `LU2` 75 → 90 (decisão acima); `HB` 110 → 120 (caixa da porteira).
  - Pernas (segmento quadril–joelho–pé desenhado): `JKD` 70 → 49, `KF` 120 → 104, `KB` 120 → 102, `KD2` 120 → 105,
    `KB2` 110 → 99 (mais curtas que a meta) e `K2` 95 → 108. Todos acertam o rival parado no teste.
- **Pulo duplo (pedido do usuário, 15/12/2026).** Jogando os heróis já integrados, o usuário pediu pulo duplo como o
  resto do elenco: `maxJumps` 1 → 2 (segundo impulso `jump2V` 1040). O segundo pulo tem animação própria (`jump2` e
  `jump2b`, pose `pjtTuck`: joelhos no peito e o cajado atravessado na horizontal); na vista a corrente, a lanterna, a
  bainha, a barba e o capuz ficam para trás com o tranco (`ex.hop`) e um arco de pincel marca o impulso. A Vigília não
  muda (é de chão; a faixa continua valendo no ar). A IA usa o pulo duplo para passar por cima na meia distância e cair
  com o chute aéreo só se o rival estiver embaixo e perto (`hop` 0,006, revisão de 15/12/2026).
- **Corrente na vista.** No voo de volta ao gancho as duas pontas ficam presas; o ajuste de comprimento passou a idas e
  voltas (FABRIK só de esticar) e os elos de dentro acompanham o passo das pontas. Partida inteira: ≤ 1,10.
