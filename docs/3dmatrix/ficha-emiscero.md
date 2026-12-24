# Emiscero, o Olho do Furacão

[Plano](plano.md) · `emiscero` · `ems/EMS_` · EMISCERO · 霆 · casa `storm` · motor 5.0 + 3DMatrix · dono do palco.

Emiscero não chama a tempestade. Ele é a parte calma do meio. Tudo em volta é o que ele deixou de sentir.

| Vida | Peso | Escala | Andar frente / trás | Corrida | Impulso | Saltos | Gravidade |
|---:|---:|---:|---:|---:|---:|---:|---:|
| 1040 | 1,12 | 1,07 | 228 / 200 | 560 | 1320 | 2 | 3400 |

## Visual
- **Silhueta:** colosso sereno: ombros largos, tronco nu com espiral de cicatriz clara que gira devagar em volta do **olho aberto
  no peito**; saiote de couro e bronze em tiras pesadas que sempre sopram para o lado do furacão; manto de nuvem em um ombro só;
  cabelo branco comprido puxado pelo vento, barba curta. Sem os cinco tambores antigos.
- **Rosto:** calmo, quase triste, olhos sem pupila que clareiam conforme o furacão cresce.
- **O furacão (3D):** `K.vortex` com casca de tinta, mais pedras facetadas, telhas, galhos e raios que **giram em órbita de
  verdade**, cada pedra com contorno. Cresce de um redemoinho da altura do joelho até passar da tela. Por dentro se vê quem está
  preso.
- **Paleta:** pele bronze-azulada `#5E7C93`, bronze `#B07A3C`, nuvem `#26303F`, vento claro `#DCE9F2`, raio `#FFE9A8`, sangue de
  luz `#7FD4FF`.
- **Som:** vento grave que muda de tom com o tamanho e silêncio súbito quando alguém entra no olho.

## Mecânica: o Furacão
1. Há **um furacão** por Emiscero no palco: posição, raio e **nível de 1 a 5**. Nasce no nível 1 com o `SN`. Vive enquanto for
   alimentado: perde um nível a cada 300 quadros sem acerto dele e some no nível 0.
2. **Cresce** com os golpes: cada três acertos de base ou um especial sobem um nível. Raio de 60 a 190 u.
3. **Destroços:** uma pedra por nível, em órbita (raio, altura e fase próprios). Cada uma cruza o plano duas vezes por volta e só
   fere ali: dano 14, novo acerto depois de 40 quadros por pedra, bloqueável. A volta dura de 96 a 60 quadros. O aviso é a pedra
   vindo pela frente.
4. **Vento:** dentro do raio, o rival é puxado para o centro a até 35% da velocidade de andar dele, menos ao bloquear. Nunca
   prende.
5. **Carregar:** só um golpe que diga isso (`HB`, alguns finais) põe o rival na órbita: ele dá uma volta de até 60 quadros por trás
   e pela frente (`F.mxZ` e x reais), leva até três pedradas e sai solto para o lado que o jogador segurar. Uma vez por combo.
6. **O olho:** quem estiver a menos de 34 u do centro está no olho: nada do furacão acerta ali. É a resposta corajosa. A outra é
   bater no Emiscero: derrubá-lo tira dois níveis.
7. O furacão não segura projétil. A partir do nível 4, desvia o do rival.
8. HUD: espiral que enche em cinco voltas e uma seta quando o furacão sai da tela.

## Especiais
| Cmd | Nome | Função |
|---|---|---|
| `SN` | Semente do Vento | Lança o furacão à frente; se já existe, manda-o andar até 260 u para onde o jogador segura. |
| `SF` | Atravessar | Investida; se passa pelo furacão, sai do outro lado girando com as pedras em volta. |
| `SD` | Apertar | O raio cai pela metade e tudo gira mais rápido por 90 quadros: menos alcance, o dobro de cruzamentos. |
| `SU` | Tromba | O furacão ergue uma coluna debaixo do rival. Antiaéreo. Sem furacão, sobe do próprio punho. |
| `SB` | Chamar de Volta | O furacão volta até ele e fica em volta como guarda por 60 quadros; varre o que estiver no caminho. |
| `HD` | Soltar | Os destroços saem todos de uma vez, em espiral 3D: 30 + 14 por pedra. O furacão volta ao nível 1. |
| `HB` | Arrancar do Chão | O vento agarra o rival e dá a volta. Aviso de 16 quadros. Sem furacão, puxão curto. |
| `JS` | Montar o Vento | Surfa a borda por até 40 quadros e escolhe a saída. |
| `JSD` | Pressão Zero | Cai com o olho aberto; o furacão pula para o ponto da queda. |
| `X` | O Olho | Cinemática, 295. |

**Supremo.** O furacão engole o palco. A **câmera sobe, entra pela parede de nuvem** com pedras e raios passando rente à lente, e cai
no silêncio do olho: círculo de céu limpo, parede girando em volta, Emiscero e o rival suspensos no meio. Ele encosta um dedo no
peito do outro. A parede fecha. Fora, o furacão se desfaz e o rival desce do céu com o que sobrou do cenário.

**IA.** Semeia cedo, deixa o furacão entre ele e o rival ou nas costas do rival, `SD` com rival no raio, `HB` de perto com nível 2
ou mais, `HD` no nível 4 ou 5, `SB` sob pressão. **Assinatura:** Arrancar do Chão com pelo menos uma pedrada.

**Testes próprios.** Pedra só fere com |z| ≤ 26; olho seguro em todos os níveis; vento nunca vence o andar; uma volta por combo;
`mxZ` volta a zero; espelho com dois furacões; parede do palco; nível cai e some; round novo; custo com dois furacões no nível 5.

## Os 49 golpes
Ele luta com **palmas em círculo**: mão aberta, passo que contorna, tronco que gira devagar e um golpe que chega sem pressa. O rosto
não muda. Quem se mexe é o ar. Números de partida (`s` = quadros até o golpe).

| Id | Nome | s | Dano | Como é |
|---|---|---:|---:|---|
| `L1` | Palma Aberta | 5 | 34 | a palma da frente encosta e empurra |
| `L2` | Palma de Volta | 5 | 30 | a palma de trás entra pelo giro do quadril |
| `LC` | Roda Mansa | 6 | 122 | três palmas em círculo: fora, dentro e as duas juntas · empurra |
| `LF` | Empurrar o Ar | 7 | 38 | passo longo, braço estendido |
| `LF2` | Duas Palmas | 6 | 32 | as duas mãos no peito |
| `LCF` | Frente Fria | 7 | 126 | avança três passos com o rival preso nas palmas · parede |
| `LD` | Palma Rasteira | 6 | 33 | joelho baixo, a palma corre o chão |
| `LD2` | Colher o Chão | 6 | 28 | a outra mão volta varrendo |
| `LCD` | Baixa Pressão | 7 | 120 | dobra o rival por cima da nuca e o assenta no chão · derruba |
| `LU` | Levantar o Vento | 6 | 36 | a palma sobe pela frente do corpo |
| `LU2` | Teto de Vento | 5 | 30 | as duas palmas erguidas |
| `LCU` | Corrente Ascendente | 7 | 120 | o rival sobe em espiral 3D em volta dele e é solto no alto |
| `LB` | Abrir Caminho | 7 | 35 | o braço abre como quem afasta uma cortina |
| `LB2` | Fechar a Porta | 6 | 30 | o mesmo braço volta |
| `LCB` | Meia-Volta | 7 | 124 | o rival passa **pela frente** da câmera e cai do outro lado |
| `K` | Passo Pesado | 8 | 54 | sola na altura do quadril |
| `K2` | Joelho da Calmaria | 6 | 38 | joelho curto |
| `KC` | Três Passos no Círculo | 8 | 138 | três solas contornando o rival · empurra |
| `KF` | Pé de Vento | 10 | 58 | chute de lado com o corpo inteiro |
| `KF2` | Pé de Vento Dobrado | 7 | 42 | o segundo pé, baixo |
| `KCF` | Vento de Través | 8 | 142 | dois chutes andando e uma voadora de lado · parede |
| `KD` | Rasteira Circular | 9 | 50 | a perna risca um arco no chão |
| `KD2` | Volta da Rasteira | 7 | 36 | o arco volta |
| `KCD` | Olho no Chão | 7 | 136 | duas pisadas e um pisão que abre um olho de poeira · derruba |
| `KU` | Calcanhar ao Céu | 8 | 54 | a perna sobe reta |
| `KU2` | Machado de Calcanhar | 7 | 40 | a mesma perna desce |
| `KCU` | Escada de Vento | 8 | 136 | ele sobe degraus de ar com o rival em volta e o crava · quica |
| `KB` | Coice do Mirante | 9 | 56 | olha para trás e a perna sai |
| `KB2` | Giro de Costas | 7 | 38 | gira e o outro pé fecha |
| `KCB` | Por Trás da Cortina | 7 | 140 | o rival some **por trás** dele e reaparece do outro lado |
| `H` | Peso do Barômetro | 13 | 88 | antebraço que desce |
| `HF` | Ombro de Montanha | 15 | 92 | ombro com armadura |
| `HU` | Abrir o Céu | 11 | 84 | as duas mãos rasgam para cima · lança |
| `HD` | Soltar | 18 | 30 + 14 por pedra | sem furacão, pisão de 46 |
| `HB` | Arrancar do Chão | 16 | 40 + 14 por pedra + 34 | volta de 60 quadros · sem furacão, puxão de 58 |
| `JL` | Palma Suspensa | 5 | 36 | palma no ar |
| `JK` | Joelho Suspenso | 7 | 50 | joelho no ar |
| `JH` | Virar o Tempo | 10 | 78 | giro inteiro com o braço aberto |
| `JLD` | Palma que Cai | 7 | 40 | palma para baixo |
| `JHD` | Peso do Céu | 11 | 80 | as duas mãos para baixo · quica |
| `JKD` | Pisar a Nuvem | 8 | 54 | pisa e sobe de novo |
| `SN` | Semente do Vento | 14 | 40 | a parede do redemoinho fere uma vez no caminho |
| `SF` | Atravessar | 12 | 60 (+ 34) | os 34 só passando pelo furacão |
| `SD` | Apertar | 12 | 46 | fecha as mãos; só bate de perto |
| `SU` | Tromba | 8 | 64 | punho para cima, ou coluna de 60 debaixo do rival |
| `SB` | Chamar de Volta | 9 | 42 (+ 56) | rajada curta; a volta do furacão varre 56 |
| `JS` | Montar o Vento | 6 | 60 | a saída é o golpe |
| `JSD` | Pressão Zero | 10 | 74 | queda reta · quica |
| `X` | O Olho | 20 | 295 | cinemática |

`LCU`, `LCB`, `KCU` e `KCB` levam o rival em profundidade (`F.mxZ`) em volta do próprio Emiscero, com ou sem furacão no palco. Isso
não é a volta do item 5: não há pedradas e não gasta o "uma vez por combo".

## Decisões do construtor
- **Recuperação:** todos os golpes de base, direcionais, pesados, aéreos e especiais ganharam 4 quadros de recuperação sobre a primeira
  versão. Início e dano são os da tabela. Com as pedras caladas (abaixo), menos atordoamento da pedra e da varrida, e a CPU menos
  insistente nos especiais, o equilíbrio saiu de 76% e 83% (12 rivais, níveis 4 e 8) para 52% a 56% (todos).
- **Pedras caladas:** além do olho, as pedras em órbita não ferem durante a volta (que tem as pedradas contadas dela) nem enquanto o
  Emiscero apanha. Em combo, a pedrada não encurta o atordoamento nem empurra o rival para longe.
- **Volta de 54 quadros**, dentro do "até 60". O centro do furacão vem buscar o rival agarrado, a um raio dele, em vez de puxar o rival
  de longe. Se o Emiscero apanha no meio, a volta acaba e o rival cai solto, sem o golpe da saída.
- **Varrida:** a parede do furacão só fere andando (`SN` 40, `SB` 56) e uma vez por ida. Não tem desenho próprio: é a casca chegando.
- **Aviso da pedra:** a que cruza o plano da luta ganha um segundo contorno, claro e grosso, no lugar da brasa padrão do motor, que
  cobria a pedra. Sem WebGL vale a marca amarela do motor.
- **Casca que se abre:** quando alguém está atrás do furacão (`F.mxZ` negativo), a casca se abre perto dele para não o esconder.
- **Supremo:** o furacão do palco vira a parede da cena e acaba com ela; depois do supremo é preciso semear de novo.
- **Tronco e cabeça desenhados na frente do braço padrão do motor**, para o olho do peito nunca ficar coberto na guarda.
