# Holy, o Serafim do Vazio

[Plano](plano.md) · `holy` · `bh/BH_` · HOLY · 熾 · casa `acrecao` · motor 5.0 + 3DMatrix · controle de espaço.

Quando a primeira estrela morreu, o anjo que a vigiava não saiu do lugar. O buraco que ela deixou abriu dentro do peito
dele. As três rodas do trono continuam girando em volta, cheias de olhos, porque ninguém mandou parar.

| Vida | Peso | Escala | Andar frente / trás | Corrida | Impulso | Saltos | Gravidade |
|---:|---:|---:|---:|---:|---:|---:|---:|
| 960 | 1,00 | 1,06 | 225 / 200 | 540 | 1260 | 2 | 3200 |

## Visual
- **Silhueta:** corpo alto e magro, seis asas (duas cobrem o rosto quando ele descansa, duas abertas, duas cobrem as pernas
  como saia), auréola partida e um **vão redondo no peito** com um buraco negro pequeno de verdade (`K.hole`). As asas são
  penas grandes e duras, de porcelana com fio de ouro, com física leve de atraso.
- **Rosto:** porcelana rachada, feições finas esculpidas, olhos fechados. Abre os olhos só ao golpear forte e no supremo.
- **As três rodas (3D):** Ofanim de ouro escovado com aro duplo, raios finos e muitos olhos (`K.eyes`) que **acompanham o
  rival** e piscam. Pequena (raio 92), média (128), grande (166), giros e grossuras diferentes. Dormindo: pálidas, olhos quase
  fechados, giro lento. Acordadas: ouro vivo, olhos abertos, faixa de energia no aro.
- **Paleta:** porcelana `#EFE7DA`, ouro `#D9A83F`, ouro escuro `#7A5420`, vazio `#0B0714`, laranja do disco `#FF8A3A`,
  íris `#3F7FD9`.
- **Som:** coro grave de vidro, metal grande girando, um estalo seco de pálpebra quando a roda acorda.

## Mecânica: as três Rodas
1. Cada roda é uma entidade em volta do peito. Um círculo inclinado cruza o plano da luta em **dois pontos opostos**: é lá
   que corta. A inclinação `θ` escolhe os pontos: 0° = na frente e atrás; 90° = em cima e embaixo; 45° e −45° = diagonais.
2. **Acordar:** cada especial acorda uma roda e a deixa numa inclinação por **300 quadros**. Roda acordada corta quem encostar
   nos dois pontos: dano 16, atordoa pouco, novo corte a cada 48 quadros por roda, bloqueável, não derruba. Dormindo, não acerta.
3. **Reinclinar:** segurar uma direção e apertar o especial da roda já acordada a gira até a nova inclinação; a varrida corta
   no caminho.
4. **Coro:** com as três acordadas, os olhos se abrem juntos e o `HD` fica pronto: as rodas se alinham de frente e viram um
   disco que corta o círculo inteiro. Depois dormem. É a troca: perder a guarda por um golpe grande.
5. **Resposta do rival:** acertar o Holy com um golpe forte ou derrubá-lo faz dormir a roda mais nova. Entre os dois pontos há
   sempre um corredor livre; agachar, pular ou bloquear passa.
6. HUD: três arcos com a inclinação real de cada roda e o tempo acordado.

## Especiais
| Cmd | Nome | Função |
|---|---|---|
| `SN` | Roda dos Olhos | A pequena sai rolando de pé, mergulha no fundo do palco e volta pela frente: dois cruzamentos do plano. Acorda em 0°. |
| `SF` | Carro de Fogo | As três giram em volta dele como um giroscópio e ele avança dentro; atravessa um projétil. |
| `SD` | Prato do Abismo | A grande deita e varre rente ao chão dos dois lados. Baixo. Acorda em −20°. |
| `SU` | Escada do Trono | A média sobe em pé e ele sobe dentro dela. Antiaéreo. Acorda em 90°. |
| `SB` | Seis Asas Fechadas | As asas e as rodas se fecham em esfera: guarda por 22 quadros; se for tocado, abre cortando em volta. |
| `HD` | Coro | Sem as três rodas: pulso curto do vazio. Com as três: o alinhamento (84), quebra de guarda, 26 quadros de aviso. |
| `HB` | Horizonte | Abre o buraco do peito e puxa o rival até 130 u; as rodas acordadas esperam lá. |
| `JS` | Queda do Trono | A média cai em pé na frente dele, corta do alto ao chão. |
| `JSD` | Estrela Morta | Desce de cabeça, com o vazio aberto; onda dos dois lados. |
| `X` | O Céu Abre um Olho | Cinemática, 285. |

**Supremo.** As três rodas crescem até sair da tela, uma dentro da outra, e se alinham com a câmera. No centro o céu se rasga e
abre uma **pálpebra do tamanho do palco**; o olho acha o rival, a íris vira o buraco negro com o disco em volta, o rival é
esticado para dentro, tudo fica preto e mudo por um instante, a pálpebra fecha e ele cai do alto com as rodas em volta.

**Combos.** Cada final usa uma roda de um jeito: prender o rival no aro, serrar com o giro, passá-lo de um ponto do aro ao outro.

**IA.** Acorda uma roda cedo; mantém o rival na distância do ponto de corte; `HB` quando há roda acordada; `HD` com as três e o
rival até 150 u; `SU` contra salto. **Assinatura:** Horizonte que puxa o rival para dentro de uma roda acordada.

**Testes próprios.** Os dois pontos batem com o ângulo pedido (erro < 1 u); o corredor livre existe para as três rodas; dormir ao
apanhar; 48 quadros entre cortes; reinclinar corta só no caminho; espelho; round novo; `SN` cruza o plano duas vezes.

## Os 49 golpes
Leve = **pena-lâmina** (uma pena dura e comprida que sai do pulso). Pesado = **asa**. Chute = perna de mármore e a saia de penas.
Tempos em quadros: preparo / ativo / volta. Inclinação das rodas no referencial do Holy: 0° = na frente, positivo = a ponta da
frente sobe.

| Id | Nome | Tempos | Dano | O que é |
|---|---|---|---:|---|
| `L1` | Pena Lisa | 5/3/9 | 28 | corte curto da pena da frente |
| `L2` | Contrapena | 5/3/11 | 30 | volta com a outra mão |
| `LF` | Cálamo | 7/4/12 | 35 | estocada com a ponta da pena, avança |
| `LU` | Pena ao Alto | 6/4/13 | 33 | corta de baixo para cima |
| `LD` | Pena Rasteira | 6/3/12 | 30 | baixo |
| `LB` | Gancho de Asa | 7/4/13 | 32 | a asa engancha e traz para perto |
| `H` | Bofetada de Asa | 10/4/18 | 70 | a asa de cá fecha de uma vez |
| `HF` | Voo Raso | 11/5/18 | 64 | avança com as duas asas em ponta |
| `HU` | Asa que Ergue | 7/5/20 | 56 | lançador |
| `K` | Pé de Mármore | 7/4/13 | 45 | chute frontal |
| `KF` | Passo do Trono | 10/4/15 | 54 | passada longa com o calcanhar |
| `KU` | Calcanhar de Sino | 8/5/16 | 50 | chute vertical |
| `KD` | Saia de Penas | 8/4/16 | 43 | as asas da saia varrem o chão, derruba |
| `KB` | Meia-Volta do Altar | 9/4/15 | 52 | giro com o pé de trás |
| `LF2` | Cálamo Dobrado | 5/3/12 | 28 | segunda estocada, mão de trás |
| `LU2` | Pena Cruzada | 5/3/12 | 27 | corte alto de volta |
| `LD2` | Volta Rasteira | 5/3/12 | 25 | baixo, de volta |
| `LB2` | Gancho Fechado | 6/3/12 | 27 | a outra asa fecha |
| `K2` | Joelho de Gesso | 6/3/13 | 34 | joelhada |
| `KF2` | Segundo Degrau | 7/3/13 | 38 | outra passada |
| `KU2` | Sino Rachado | 6/4/13 | 36 | machado de calcanhar |
| `KD2` | Contrassaia | 6/4/13 | 33 | baixo, varre de volta |
| `KB2` | Pisada do Juízo | 7/3/13 | 36 | pisa na frente |
| `JL` | Pluma Solta | 4/4/10 | 34 | pena no ar |
| `JK` | Pé de Estátua | 5/5/12 | 46 | chute no ar |
| `JH` | Tesoura de Asas | 7/4/14 | 58 | as duas asas fecham |
| `JLD` | Pena Caída | 6/14/4 | 44 | desce em diagonal com a pena |
| `JHD` | Martelo de Asas | 8/6/14 | 60 | bate para baixo, quica |
| `JKD` | Pisa-Nuvem | 6/6/14 | 48 | pisa no rival e sobe |
| `SN` | Roda dos Olhos | 14/54/6 | 40+40 | a pequena cruza o plano longe (340) e perto (100); acorda em 0° |
| `SF` | Carro de Fogo | 10/26/20 | 3×20+34 | giroscópio que avança; engole um projétil; acorda a próxima roda em 45° |
| `SD` | Prato do Abismo | 15/16/20 | 62 | a grande deita e abre rente ao chão; baixo; acorda em −20° |
| `SU` | Escada do Trono | 7/18/26 | 30+40 | sobe dentro da média; acorda em 90° |
| `SB` | Seis Asas Fechadas | 4/22/16 | 64 | esfera de guarda; tocada, abre cortando |
| `HD` | Coro | 26/6/26 | 84 | com as três; sem elas, pulso de 58 (14/4/22) |
| `HB` | Horizonte | 17/6/22 | 34 | puxa até 130 u |
| `JS` | Queda do Trono | 10/16/16 | 58 | a média cai em pé na frente; acorda em 0° |
| `JSD` | Estrela Morta | 10/22/4 | 60+30 | mergulho e onda dos dois lados; acorda a grande em 0° |
| `X` | O Céu Abre um Olho | 20/6/32 | 285 | cinemática |
| `LC` | Colar de Ofanim | 6/30/18 | 26+28+58 | a pequena se fecha no rival como um colar e o cospe para longe |
| `LCF` | Procissão | 7/33/19 | 26+28+60 | três cálamos avançando; a média rola por cima dele até a parede |
| `LCD` | Mó do Abismo | 7/32/20 | 26+26+58 | a grande deita e mói; derruba |
| `LCU` | Elevador do Trono | 7/38/22 | 26+26+60 | a média sobe com o rival dentro e o lança |
| `LCB` | Passagem | 7/39/19 | 26+26+60 | o rival vai preso no aro da grande, da frente para trás, por cima da cabeça |
| `KC` | Serra dos Olhos | 8/34/18 | 32+32+64 | a pequena encosta girando e serra |
| `KCF` | Biga | 8/35/21 | 32+32+68 | ele entra na média e atropela até a parede |
| `KCD` | Degrau Quebrado | 7/35/20 | 32+30+64 | a média despenca do alto e prega o rival no chão |
| `KCU` | Roda-Gigante | 8/42/22 | 32+30+64 | o aro da grande leva o rival ao topo e o Holy o bate de volta; quica |
| `KCB` | Eclipse | 7/39/19 | 32+30+66 | some no próprio vão e sai do outro lado do rival |

**Reinclinar, na prática.** O manche já escolhe qual especial sai, então a reinclinação usa o botão: com a roda daquele especial
acordada, **segurar** o especial até o quadro 8 troca o golpe por um gesto curto e a roda gira até a direção do manche
(neutro ou → 0°, ↗ 45°, ↑ 90°, ↘ −45°, ↓ −20°, ← 0°). Um toque solta o especial inteiro.

## Decisões
Desvios da ficha, com motivo e medida (equilíbrio: 900 partidas por medida, 75 rivais, N = 6 por lado).

1. **Vida 1000 → 960 e golpes de base, direcionais e combos 3 a 10 de dano mais leves.** Com os números iniciais ele venceu
   64,2% no nível 8 e 57,1% no nível 4 (semente 1). Só com o dano menor caiu para 58%; com a vida, ficou entre 49,8% e 55,0%
   nas quatro medidas. Os números das rodas (16 por corte, 300 e 48 quadros, Coro 84, supremo 285) não mudaram. A tabela
   acima já traz o dano final.
2. **Reinclinar segura o botão**, não a direção: a direção já escolhe o especial. O gesto sai no quadro 8.
3. **O centro sobe quando a roda fica em pé** (`bhCy`): sem isso o ponto de baixo da grande afundava no chão.
4. **Rodas dormindo recuam para trás do corpo no corpo a corpo** (rival a menos de 230, ou Holy atacando). Só desenho:
   dormindo elas não cortam, e na frente escondiam os golpes. Acordadas nunca recuam: o que se vê é o que corta.
5. **Brasa própria nos dois pontos de corte**, no lugar da marca de fatia padrão do 3DMatrix. Sem WebGL a marca padrão volta.
6. **O olho do supremo fica 780 atrás do plano**, com raio 335: mais perto ele cobria o rival e o Holy.
7. **Porcelana não sangra:** `look.bloodless` e as feridas vermelhas do boneco apagadas, como no Yǒng.

