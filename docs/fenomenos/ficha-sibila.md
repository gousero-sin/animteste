# Sibila, o Oráculo dos Hábitos

[Fenômenos](plano.md) · `sibila` · `sbl` / `SBL_` · SIBILA · 卜 · casa Santuário (`santuario`) · `poke`.

Sibila nunca viu o futuro. Ela presta atenção. Quem senta à mesa dela ouve o que vai fazer em seguida, porque já fez a
mesma coisa três vezes sem notar. O baralho é teatro; o caderno de anotações é que assusta.

| Vida | Peso | Escala | Andar frente / trás | Corrida | Impulso vertical | Saltos | Gravidade |
|---:|---:|---:|---:|---:|---:|---:|---:|
| 950 | 0,93 | 1,02 | 235 / 215 | 540 | 1320 | 2 | 3400 |

## Visual e som

- **Silhueta:** alta e ereta; meia-máscara com três lentes de latão, que giram e focam no rival; cabelo curto geométrico;
  casaco comprido de um ombro só, forrado de páginas anotadas que aparecem quando o pano vira; um **leque de oito
  cartas** que orbita a mão de trás, cada carta com um pictograma de ação.
- **Paleta:** petróleo `#12343B`, papel `#EADFC6`, cobre `#B8693D`, magenta frio `#C43E7B`, tinta `#0B1417`.
- **Aparelhos:** casaco em pano, cartas com mola individual e atraso, corrente do monóculo. As cartas viram, escorregam
  uma sob a outra e se alinham em régua quando ela sela a previsão.
- **Som:** cartas cortadas, engrenagem de lente, risco de lápis, um acorde que resolve no acerto e fica suspenso no erro.

## Mecânica — o Caderno

1. **O que ela lê:** toda ação que o rival **começa** e que qualquer pessoa veria. Oito símbolos: leve, pesado, chute, especial, pulo,
   guarda, avanço (corrida ou dash) e recuo. Nunca lê botões, só ações iniciadas, com um quadro de atraso, no gerente. Guarda
   mantida conta uma vez a cada 40 quadros.
2. **O modelo:** contagens de n-gramas de ordem 1, 2 e 3 em arrays fixos (8, 64 e 512 números), com esquecimento: a cada
   anotação, as linhas usadas são multiplicadas por 0,92. A previsão usa a maior ordem com pelo menos 3 observações e recua para a menor
   (*backoff*). Confiança = maior probabilidade. Empate escolhe o símbolo mais recente; depois, a ordem fixa dos símbolos.
3. **À vista de todos:** a carta prevista flutua sobre a cabeça do rival com o pictograma e de um a três traços de confiança. Quem
   joga contra ela vê exatamente o que ela espera. A tela é o jogo.
4. **Selar** (`SD`): sela a carta por 70 quadros. Se a próxima ação do rival for a prevista, **Previsto**: Sibila ganha uma **Leitura** (0 a 3)
   e, se ela estiver livre ou no próprio selo, 10 quadros de guarda automática contra golpe bloqueável. Se for outra ação, **Contradição**: a carta
   rasga, ela perde uma Leitura e leva 12% a mais de dano por 60 quadros. Se ele nada fizer, a carta só cai. Recarga de 120
   quadros.
5. **Gastar:** especiais marcados `sblRead` gastam uma Leitura e saem na versão marcada (dano +25% e um traço a mais de
   efeito descrito na tabela). Sem Leitura, saem normais.
6. **Entre rounds:** as contagens caem pela metade e continuam; as Leituras zeram. É a exceção da leva: ela aprende durante a
   partida. Partida nova começa em branco.
7. **Contra a CPU** vale o mesmo, com as ações da CPU. No espelho cada uma lê a outra; ação que nasce do próprio golpe
   automático de guarda não é anotada.

## Especiais

| Cmd | Nome | Função |
|---|---|---|
| `SN` | Carta Cortante | Carta reta de médio alcance. Com Leitura, volta e acerta de novo. |
| `SF` | Página Virada | Avanço que troca de pé na metade. Com Leitura, passa por projétil. |
| `SD` | Selar a Carta | Sela a previsão. |
| `SU` | Lente Alta | Antiaéreo com as lentes. Com Leitura, começa 3 q antes. |
| `SB` | Riscar do Caderno | Recuo e contra-ataque fraco; apaga as contagens da última ação. |
| `HD` | Rodapé | Varredura baixa com as cartas em régua. |
| `HB` | Capa Dura | Fecha o casaco como um livro: empurra. Com Leitura, quica na parede. |
| `JS` | Leque Aberto | Três cartas em leque descendente, um acerto cada. |
| `JSD` | Ponto Final | Mergulho reto de calcanhar. |
| `X` | Eu Já Sabia | Cinemática. Total ≥ 262. |

**Supremo.** O tempo para e oito cartas mostram as oito ações que o rival **realmente** mais usou nesta partida, na ordem
das contagens. O fantasma dele tenta as quatro primeiras; Sibila já está no lugar certo em cada uma. A última carta está em branco.

## IA

Selar quando a confiança passa de 0,55 e o rival está entre 110 e 420 u, sem golpe dele à vista; gastar Leitura em `SU`
contra salto previsto, `SN` contra recuo e `SF` contra especial. Assinatura: Previsto seguido de golpe com Leitura em 90 quadros. Medir a taxa de acerto do modelo contra os três
estilos da CPU e contra um robô que alterna duas ações (deve passar de 80%) e um sorteio uniforme (perto de 1/8).

## Casos de teste próprios

Contagens e *backoff* à mão, esquecimento, empate, robô previsível e sorteio, ação no quadro do selo, 70 quadros, Contradição com 0
Leituras, metade entre rounds, partida nova em branco, espelho, replay clonado com o selo aberto.

## Tabela dos 49 golpes

Início / ativo / recuperação em quadros, como estão no código (a decisão 9 diz o que mudou da ficha aprovada). `T` = total de dano sem escala. Os dez fins têm três acertos, `multi`, e só
cancelam no supremo.

| Id | Nome | i / a / r | Dano | O corpo |
|---|---|---|---:|---|
| `L1` | Primeira Nota | 5/3/9 | 30 | Estocada curta com a quina da carta entre dois dedos. |
| `L2` | Segunda Nota | 6/3/11 | 32 | Troca de mão: a carta de trás corta na diagonal. |
| `H` | Carimbo | 14/4/18 | 72 | Palma alta que desce e carimba; o casaco sobe atrás. |
| `HF` | Vinco Longo | 13/4/18 | 68 | Passo de esgrima com oito cartas em régua na mão. |
| `HU` | Cabeçalho | 11/5/19 | 60 | Corte de baixo para cima, lança. |
| `K` | Salto Medido | 7/4/12 | 46 | Chute reto com o salto da bota. |
| `KD` | Margem Inferior | 9/5/15 | 46 | Agacha e risca o chão com o pé. |
| `JL` | Recorte | 5/4/11 | 32 | Corte curto de carta no ar. |
| `JK` | Parágrafo | 6/5/12 | 44 | Perna estendida na horizontal. |
| `JH` | Virar a Mesa | 9/7/13 | 60 | As duas mãos descem juntas; crava. |
| `JLD` | Entrelinha | 6/5/11 | 30 | Carta para baixo, entre os pés do rival. |
| `JHD` | Carimbo em Queda | 9/20/14 | 58 | Palma para baixo, o corpo cai atrás. |
| `JKD` | Ponto e Vírgula | 7/12/12 | 44 | Pisada dupla; quica no alvo. |
| `SN` | Carta Cortante | 13/3/18 | 46 (`~L` 58 + 32) | Peteleco de lado, a carta sai reta. |
| `SF` | Página Virada | 14/4/19 | 62 (`~L` 78) | Passo, giro de página, cotovelo do outro pé. |
| `SD` | Selar a Carta | 10/2/16 | 0 | Aponta a carta e fecha o punho; as cartas viram régua. |
| `SU` | Lente Alta | 9/6/23 (`~L` 6/6/23) | 62 (`~L` 78) | As três lentes crescem acima dela e a mão empurra o foco. |
| `SB` | Riscar do Caderno | 17/4/19 | 38 | Pula para trás e risca o ar com a pena. |
| `HD` | Rodapé | 14/4/20 | 58 | A régua de cartas varre rente ao chão. |
| `HB` | Capa Dura | 11/5/21 | 54 (`~L` 68) | Abre o casaco e o fecha como um livro. |
| `JS` | Leque Aberto | 9/4/16 | 22 × 3 | Abre o leque para baixo. |
| `JSD` | Ponto Final | 7/26/12 | 58 | Calcanhar reto para o chão. |
| `X` | Eu Já Sabia | 15/8/26 | 268 no total | Um toque de carta na testa; o resto já estava escrito. |
| `LF` | Passo Anotado | 6/4/11 | 32 | Passo e corte de revés. |
| `LU` | Sublinhar | 7/4/12 | 32 | Risco de baixo até o queixo. |
| `LD` | Nota de Canto | 6/4/10 | 28 | Agacha e corta a canela. |
| `LB` | Folha de Volta | 7/4/11 | 32 | A mão puxa de volta, de costas de carta. |
| `KF` | Travessão | 9/4/13 | 48 | Chute lateral longo. |
| `KU` | Circunflexo | 9/5/15 | 48 | Joelho e bico para cima. |
| `KB` | Meia Página | 9/5/14 | 46 | Meio giro, chute de gancho que puxa. |
| `LC` | Três Acertos | 3/24/24 | T 104 | Carta alta, carta média, carimbo. |
| `LF2` | Segunda Linha | 6/3/12 | 32 | Segundo passo, outra mão. |
| `LCF` | Linha Corrida | 3/26/24 | T 106 | Três passadas empurrando por uma linha pautada; quica na parede. |
| `LD2` | Rasura | 6/3/12 | 30 | Risco baixo de volta. |
| `LCD` | Castelo de Cartas | 3/26/24 | T 102 | Arma o castelo nas canelas e tira a carta de baixo. |
| `LU2` | Grifo | 6/4/13 | 32 | Cotovelo que sobe. |
| `LCU` | Carta no Alto | 3/26/24 | T 102 | Gira duas vezes subindo com o rival na espiral. |
| `LB2` | Corte do Baralho | 6/4/13 | 32 | As duas mãos se cruzam e puxam. |
| `LCB` | Página Trocada | 3/28/24 | T 104 | O casaco cobre o rival e ela sai do outro lado. |
| `K2` | Contratempo | 7/4/12 | 44 | O outro pé, mais alto. |
| `KC` | Caso Encerrado | 3/24/24 | T 104 | Joelho, giro inteiro, chute lateral. |
| `KF2` | Reticências | 8/4/14 | 46 | Três toques de bico, um acerto. |
| `KCF` | Exclamação | 3/28/26 | T 108 | Sobe e estica os dois pés; quica na parede. |
| `KD2` | Vírgula | 8/5/14 | 42 | Rasteira curta de volta. |
| `KCD` | Errata | 3/26/26 | T 102 | Dois cortes em xis e o machado de calcanhar. |
| `KU2` | Acento Agudo | 8/5/16 | 46 | Bico alto. |
| `KCU` | Fecho de Latão | 3/26/28 | T 104 | Mortal para trás com os dois pés. |
| `KB2` | Parêntese | 8/4/14 | 44 | A perna abraça a dele e puxa. |
| `KCB` | Fora do Texto | 3/28/26 | T 106 | Passa por cima e dá o coice de costas. |

Versões ocultas: `SN~L`, `SF~L`, `SU~L`, `HB~L` (com Leitura).

## Decisões

1. **O que é "recuo".** Dash para trás no chão ou no ar. Andar para trás não conta: quem só anda não rompe um selo sem se
   comprometer. "Avanço" é o dash, a corrida ou o dash aéreo para a frente; dash que vira corrida é um avanço só.
2. **"Pelo menos 3 observações"** é um contador inteiro por linha, separado da soma com esquecimento (0,92 faz a soma de três
   anotações valer 2,77). Os contadores também caem pela metade entre rounds.
3. **Ação automática não é anotada:** contra-golpe oculto do motor (`counterMove`), bloqueio que nasce da guarda do Previsto e
   qualquer atordoamento.
4. **Ação no quadro do selo não resolve o selo.** Vale a que começa do quadro seguinte até o 70º. Ela continua anotada.
5. **Contradição com 0 Leituras:** as Leituras ficam em 0 e os 12% valem do mesmo jeito. O dano extra nunca nocauteia sozinho.
6. **`SD` sem previsão:** o gesto sai, a carta em branco cai e a recarga é de 40 quadros.
7. **`SB` não é postura de contra-golpe** (isso é a Vigília do Pujithy): ela sai do lugar e devolve um risco longo e fraco. A
   vantagem é apagar do modelo a última ação, para mudar a carta de propósito.
8. **Não repete o elenco.** Destiny troca de forma por contagem de feitiços; Mei decide o tempo da própria palma; Crown administra
   emoção e destroços; Pujithy marca lugar e tempo; a Feiticeira conta dados. Nenhum deles aprende o que o rival faz. A única
   sobreposição é a carta como objeto: as da Sibila são de papel com pictograma, sem naipe, sem ouro e sem sorte.
9. **Alcance e recuperação mudaram; vida e dano, não.** Com os números da ficha aprovada ela vencia 34,0% no nível 4 e 26,4% no
   nível 8 (900 partidas cada). As cutucadas alcançavam menos que as do elenco. O que mudou:
   - os 20 leves e chutes de base e de segundo toque (`L1` a `KB2`) avançam 1,6 vez mais rápido e têm 6 u a mais de folga na caixa;
   - 2 quadros a menos de recuperação nesses 20 e em `H`, `HF`, `HU`, `HD`, `SF` e `SN`;
   - 1 quadro a mais de atordoamento no acerto e 2 na guarda, nos mesmos golpes, menos `SN`.
   A folga ficou entre 24 e 32 u; no elenco a mediana é 21 e o percentil 95 é 26. É a parte mais generosa do ajuste: se alguém
   sentir golpe "pegando no ar", o primeiro número a baixar é este.
10. **Não abriu laço infinito.** Os 14 golpes de chão, repetidos ou alternados dois a dois, no meio do palco e na parede, com o rival
    segurando a guarda, dão no máximo 5 acertos seguidos (`L1`-`L1`); a Koi chega a 7 na mesma prova (`medidas/laco.mjs`).
11. **`JHD` fica ativo 20 quadros e `JKD`, 12** (a ficha previa 7 e 8): são quedas, e o golpe acompanha o corpo até perto do chão.
12. **`SB` apaga as contagens, não as observações.** O contador de observações da linha só zera quando a linha esvazia; senão
    um risco faria o modelo esquecer também as outras ações daquela linha.
13. **A carta fica atrás do corpo do rival e acima da cabeça dele.** As marcas do selo também. No supremo, a fileira de oito cartas é
    presa à tela, para caber inteira em qualquer zoom.
14. **A IA** cutuca com `LF`, `K`, `L1`, `HF` e `KF`, chega com `SF` e pune com a rota aérea. As vontades do selo não mudaram.

## Medidas

**Taxa de acerto da carta à vista**, contra a ação que o rival de fato começou (12 rivais por linha). "Mais comum" é quanto acertaria
quem soubesse de antemão a ação mais usada na partida inteira e apostasse sempre nela.

| Rival | Ações | Acerto | Mais comum | 1 / 2 / 3 traços | Selos certos |
|---|---:|---:|---:|---|---:|
| Agressivo, nível 4 | 666 | 34,2% | 34,2% | 29 / 40 / 33% | 7 de 28 |
| Defensivo, nível 4 | 815 | 28,3% | 30,4% | 23 / 35 / 33% | 3 de 22 |
| Caótico, nível 4 | 885 | 26,4% | 28,3% | 22 / 29 / 45% | 4 de 22 |
| Agressivo, nível 8 | 920 | 31,4% | 32,8% | 27 / 36 / 36% | 5 de 18 |
| Defensivo, nível 8 | 824 | 32,2% | 31,7% | 26 / 36 / 44% | 8 de 20 |
| Caótico, nível 8 | 925 | 27,4% | 28,9% | 22 / 33 / 42% | 7 de 19 |
| Robô: leve, chute | 443 | 99,1% | | | |
| Robô: leve, leve, guarda | 443 | 99,1% | | | |
| Sorteio uniforme | 443 | 10,2% | (1/8 = 12,5%) | | |

O modelo funciona: pega o robô quase sempre e não inventa padrão no sorteio. A CPU, porém, sorteia as próprias ações, e contra ela a carta
acerta de duas a três vezes o acaso, o mesmo que apostar na ação mais comum. Contra a CPU, a maioria dos selos vira Contradição. Contra
gente não foi medido.

**Equilíbrio, contra o elenco inteiro** (900 partidas por linha):

| Nível | Semente | Vitórias | Partidas com a mecânica | Selos / Previstos / Contradições por partida |
|---:|---:|---:|---:|---|
| 4 | 1 | 47,8% | 76% | 1,47 / 0,39 / 1,04 |
| 4 | 2 | 44,8% | 75% | 1,39 / 0,34 / 1,00 |
| 8 | 1 | 48,7% | 84% | 1,99 / 0,54 / 1,41 |
| 8 | 2 | 48,3% | 84% | 2,01 / 0,54 / 1,42 |

A assinatura (golpe com Leitura logo depois do Previsto) sai de 0,22 a 0,40 vez por partida. São 12 partidas por rival, então o número de um
rival sozinho é ruidoso.

**Custo por quadro.** Caderno: 0,0004 ms. Partida inteira com ela: 0,016 a 0,026 ms (três medidas; a Koi, 0,015 a 0,021). Desenho em luta real (Chromium com Metal, 1920×1080):
0,43 ms em média e 0,7 no percentil 95, somando corpo, efeitos, HUD e aparelhos; a Iara, na mesma medição, 0,27 e 0,5.

**Vista, em três lutas de CPU (14 391 quadros).** Desvio entre o desenho e a pose nos quadros ativos: 14,3 u, o teto do motor. Casaco sem
esticar (1,00×), também em 1500 quadros andando, com giro máximo de 25,5° por quadro na virada. Fora dos golpes, 58 saltos de uma
junta passam de 30 u por quadro, o maior de 56,7 (mão de trás, ao parar de andar); a Koi, na mesma prova, tem 105 e 88,2. Não foram
corrigidos: nascem ao sair de rolamento, recuperação no ar e troca de passo.

**Supremo:** 268 de dano, cena completa contra Storm, Kane, Iara e Gate.
