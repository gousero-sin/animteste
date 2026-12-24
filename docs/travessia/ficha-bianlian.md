# Mei, a Atriz das Cem Faces

[Travessia](plano.md) · ficha de projeto 6/7 · MoveGo 5.0 · 15/12/2026

## 1. Identidade

`bianlian` · `bln` / `BLN_` · MEI · 面 · MARCIAIS · Telhados da Cidade Proibida (`telhados`) · `rush`

Mei atravessa os telhados para abrir o espetáculo antes da primeira badalada. O rival vê a manga passar
pelo rosto e precisa decidir se a palma vem agora ou depois do segundo toque do gongo. O gesto vem da
troca de rostos da ópera de Sichuan. As faces, os tempos e as regras de combate são invenções do jogo.

| Vida | Peso | Escala | Andar frente / trás | Corrida | Impulso vertical | Saltos | Gravidade |
|---:|---:|---:|---:|---:|---:|---:|---:|
| 940 | 0,91 | 0,99 | 260 / 210 | 610 | 1320 | 2 | 3400 |

Pouca vida para compensar a capacidade de mudar o ritmo de perto. Velocidades em u/s e gravidade em u/s².

## 2. Corpo, som e HUD

Casaco de palco preto #211B30 com bordas ouro #F4C35A, duas plumas curvas e mangas de seda marfim.
A barra acompanha a cintura e as plumas atrasam a virada com PhysRope. A manga cobre o rosto por dois
quadros, deixando visíveis o cotovelo e os pés. A face de sorriso vermelho #CF343F tem sobrancelhas
em arco. A azul #287CC2 tem olhos angulares e queixo estreito. Desenhar os traços inclusive a 30%.

Um leque aberto na HUD indica troca disponível. Ele se fecha ao gastar e abre em quatro partes durante
a recarga. No corpo, o rosto azul aparece junto com uma batida de madeira e a suspensão do cotovelo.
O sorriso vem com um toque seco de gongo. No KO a pluma encosta no piso. Na vitória, Mei faz uma
reverência e mostra outra face a cada vez que ergue a cabeça.

## 3. Mecânica de troca de rosto

- Começar o round com uma troca pronta. Especial neutro (`SN`) prepara uma palma de 14 quadros.
  Se o jogador mantiver o botão ou der um toque só, o sorriso aparece no quadro 9 e a palma sai no 14.
- Soltar e tocar especial novamente nos quadros 3 a 8 inclusive gasta a troca. No quadro 9, surge o
  rosto azul. Mei esconde a mão mais dez quadros e ataca no 24. Ela permanece vulnerável, sem mudar
  de lado. A palma azul derruba e tem recuperação maior. Ambas aceitam guarda e aparo.
- Consumir a segunda pressão uma vez e iniciar 150 quadros vivos de recarga no instante da escolha.
  Ser interrompida mantém o gasto. Sem carga, a palma sai cedo. Um toque durante o preparo nunca
  enfileira outro especial por acidente. A partir do primeiro ativo vale o fluxo comum do motor.
- Se Pujithy abrir a Vigília iluminada sete quadros depois de Mei, a defesa cobre os quadros 12 a 19
  da atriz. O sorriso cai na defesa. A palma azul chega depois. Na próxima troca, Pujithy pode esperar
  pelo rosto azul ou tentar interromper Mei. Verificar os dois lados com contato real.
- O rival pode defender as duas, interromper a demora ou recuar além de 130 u. A finta da Ginga
  observa a defesa. Mei depende da segunda entrada de quem a controla. Não consulta a guarda rival.

Guardar em F o round, a recarga, o identificador da ação e a escolha. Detectar a borda no histórico
de entrada do próprio jogador, inclusive durante pausas, sem repetir a borda ao retomar. No quadro 9,
trocar para a variante oculta SN~Azul se necessário, preservando a idade da animação e do golpe.
As duas versões compartilham os primeiros oito quadros. Não reiniciar o preparo nem pagar duas vezes.
A troca tardia exige uma verificação própria no roteiro, além do caso comum de variante no início.
Manter o dano e a pose de cada versão pré-compilados. Acessórios pertencem à vista.

## 4. Especiais

| Comando | Nome | Função |
|---|---|---|
| `SN` | Cem Faces | A manga oculta a palma. Toque duas vezes para atrasar a revelação e derrubar. |
| `SF` | Entrada em Cena | Desliza um passo de ombro para alcançar quem recua do sorriso. |
| `SD` | Cortina Baixa | Abaixa o corpo e desenha um arco rente ao chão com o pé. |
| `SU` | Pluma ao Céu | Ergue o cotovelo para barrar o salto de quem tenta cruzar. |
| `SB` | Saída de Lado | Dá um passo atrás e deixa a manga estendida na volta. |
| `HD` | Última Vênia | Inclina a cabeça e desce as duas palmas sobre a guarda. |
| `HB` | Bastidores | Gira no pé de apoio e abre espaço com as costas do braço. |
| `JS` | Seda ao Vento | Abre os braços em pleno salto para disputar a passagem horizontal. |
| `JSD` | Queda do Pano | Mergulha com o calcanhar e demora a levantar se cair no vazio. |
| `X` | Mil Rostos, Um Aplauso | Uma palma confirmada abre o palco e inicia o último ato. |

No supremo, lanternas de papel desenham uma plateia em semicírculo. A cada toque do gongo, muda o rosto
e muda o plano da câmera. No silêncio final, a manga cai, Mei sorri e as lanternas se apagam em onda.
Meta de 268 de dano em quatro tempos de 28, 44, 62 e 134. A cena preserva a carga e congela a recarga.

## 5. Dez sequências

| Final | Coreografia em três tempos |
|---|---|
| `LC` | **Palmas da Plateia** · toca o punho, abre a manga e fecha as mãos no centro. |
| `LCF` | **Passarela** · aponta, cruza os pés e avança com o ombro. |
| `LCD` | **Poeira de Palco** · baixa a mão, gira no joelho e varre com a bainha. |
| `LCU` | **Fio de Ouro** · ergue o pulso, abre o arco e lança com o cotovelo. |
| `LCB` | **Falsa Saída** · cede a frente, dobra o braço e retorna com a palma invertida. |
| `KC` | **Três Gongos** · ponta do pé, joelho e calcanhar em três alturas. |
| `KCF` | **Degraus Vermelhos** · passo alto, impulso na outra perna e chute voador. |
| `KCD` | **Bainha Circular** · toca o tornozelo, apanha a canela e completa o giro baixo. |
| `KCU` | **Plumas Cruzadas** · levanta o joelho, troca os pés e fecha a tesoura no ar. |
| `KCB` | **Volta ao Camarim** · freia, recolhe o pé e salta para trás num coice. |

## 6. IA e provas

A IA alterna os tempos com base nos aparos já observados, usando a mesma janela e recarga humana.
Medir por partida a escolha azul, a interrupção do preparo e a punição após guarda. Contar como uso
uma segunda entrada aceita. Contra recuo frequente, preferir SF. Contra salto, usar SU.

- [ ] Ensaiar quadros 2/3 e 8/9, manter pressionado, tocar três vezes, testar teclado e toque.
- [ ] Medir impactos em 14 e 24, guarda, aparo, interrupção, limite da recarga e reinício de round.
- [ ] Clonar no quadro 8 e espelhar duas atrizes em tempos opostos. Confirmar independência das máscaras.
- [ ] Verificar as duas expressões sem som, em retrato e paisagem. Aplicar os [critérios da leva](plano.md#6-critérios-para-encerrar-cada-entrega).

## 7. Matriz de protótipo

Metas a 60 Hz. P/A/R indica preparo, ativo e recuperação em quadros. Alcance em u a partir do corpo.
S indica especial. As sequências usam a [ordem comum](plano.md#7-matriz-comum-dos-49-golpes).
A versão interna SN~Azul usa 24/3/25, dano 64, alcance 130, derrubada e uma troca. Não soma um comando.

| ID | Nome | P/A/R | Dano | Alcance | Reação | Cancela | Custo | Função no código |
|---|---|---|---:|---:|---|---|---|---|
| L1 | Primeira Palma | 4/3/9 | 29 | 90 | leve | L2 | — | `blnMove` · bianlian.js |
| L2 | Abrir a Manga | 5/3/10 | 32 | 100 | leve | LC | — | `blnMove` · bianlian.js |
| H | Gongo Central | 11/4/19 | 78 | 132 | empurra | S | — | `blnMove` · bianlian.js |
| HF | Trono de Laca | 14/4/20 | 71 | 156 | empurra | X | — | `blnMove` · bianlian.js |
| HU | Pluma Alta | 10/4/19 | 58 | 106 | lança | S | — | `blnMove` · bianlian.js |
| K | Ponta de Seda | 6/3/11 | 36 | 110 | média | K2 | — | `blnMove` · bianlian.js |
| KD | Toque de Chão | 7/3/12 | 32 | 115 | baixa | KD2 | — | `blnMove` · bianlian.js |
| JL | Pincel no Ar | 4/3/9 | 28 | 85 | leve | JS | — | `blnMove` · bianlian-plus.js |
| JK | Pé de Nuvem | 6/4/11 | 42 | 114 | média | JS | — | `blnMove` · bianlian-plus.js |
| JH | Manga Pesada | 9/4/16 | 61 | 123 | empurra | JSD | — | `blnMove` · bianlian-plus.js |
| JLD | Toque na Testa | 5/4/10 | 32 | 86 | descendente | JSD | — | `blnMove` · bianlian-plus.js |
| JHD | Sino de Bronze | 10/4/18 | 65 | 100 | derruba | — | — | `blnMove` · bianlian-plus.js |
| JKD | Ponta de Chuva | 7/5/15 | 46 | 98 | quique | — | — | `blnMove` · bianlian-plus.js |
| SN | Cem Faces | 14/3/16 | 45 | 130 | média | — | — | objeto literal + `blnOnTick`/`blnReveal` · bianlian.js e bianlian-special.js |
| *SN~Azul* | *Cem Faces · Azul* (oculto) | *24/3/25* | *64* | *130* | *derruba* | *—* | *uma troca* | objeto literal (`hidden`); entra por `blnReveal` no quadro 9 · bianlian-special.js |
| SF | Entrada em Cena | 11/5/20 | 54 | 171 | empurra | X | — | `blnMove` · bianlian-special.js |
| SD | Cortina Baixa | 12/4/21 | 48 | 136 | derruba | — | — | `blnMove` · bianlian-special.js |
| SU | Pluma ao Céu | 8/6/23 | 57 | 108 | lança | — | — | `blnMove` · bianlian-special.js |
| SB | Saída de Lado | 10/4/18 | 41 | 125 | afasta | — | — | `blnMove` · bianlian-special.js |
| HD | Última Vênia | 18/4/22 | 84 | 126 | pressiona | X | — | `blnMove` · bianlian-special.js |
| HB | Bastidores | 10/4/18 | 63 | 116 | afasta | S | — | `blnMove` · bianlian-special.js |
| JS | Seda ao Vento | 7/5/14 | 49 | 128 | média | — | — | `blnMove` · bianlian-special.js |
| JSD | Queda do Pano | 9/6/18 | 60 | 112 | derruba | — | — | `blnMove` · bianlian-special.js |
| X | Mil Rostos, Um Aplauso | 10/5/30 | 268 | 153 | cinemática | — | 100 de barra | `blnMove` · bianlian-special.js |
| LF | Marca de Giz | 6/3/10 | 31 | 116 | leve | LF2 | — | `blnMove` · bianlian-plus.js |
| LU | Pulso de Ouro | 6/4/11 | 30 | 97 | alta | LU2 | — | `blnMove` · bianlian-plus.js |
| LD | Laço Baixo | 5/3/10 | 26 | 94 | baixa | LD2 | — | `blnMove` · bianlian-plus.js |
| LB | Meia Despedida | 6/3/11 | 30 | 103 | leve | LB2 | — | `blnMove` · bianlian-plus.js |
| KF | Passo da Escada | 7/4/13 | 39 | 128 | média | KF2 | — | `blnMove` · bianlian-plus.js |
| KU | Joelho de Garça | 7/4/13 | 37 | 103 | alta | KU2 | — | `blnMove` · bianlian-plus.js |
| KB | Freio de Cetim | 8/4/12 | 36 | 106 | média | KB2 | — | `blnMove` · bianlian-plus.js |
| LC | Palmas da Plateia | 7/4/17 | 55 | 129 | empurra | — | — | `blnFinale` · bianlian-combos.js |
| LF2 | Cruzar o Palco | 6/4/11 | 34 | 121 | média | LCF | — | `blnMove` · bianlian-combos.js |
| LCF | Passarela | 8/5/18 | 61 | 156 | afasta | — | — | `blnFinale` · bianlian-combos.js |
| LD2 | Joelho de Seda | 6/3/10 | 30 | 108 | baixa | LCD | — | `blnMove` · bianlian-combos.js |
| LCD | Poeira de Palco | 7/5/18 | 54 | 134 | derruba | — | — | `blnFinale` · bianlian-combos.js |
| LU2 | Arco de Laca | 6/4/12 | 33 | 110 | alta | LCU | — | `blnMove` · bianlian-combos.js |
| LCU | Fio de Ouro | 8/4/19 | 56 | 124 | lança | — | — | `blnFinale` · bianlian-combos.js |
| LB2 | Cotovelo Fechado | 5/3/11 | 31 | 108 | média | LCB | — | `blnMove` · bianlian-combos.js |
| LCB | Falsa Saída | 7/4/16 | 53 | 136 | afasta | — | — | `blnFinale` · bianlian-combos.js |
| K2 | Segundo Toque | 6/3/12 | 38 | 115 | média | KC | — | `blnMove` · bianlian-combos.js |
| KC | Três Gongos | 8/4/19 | 60 | 128 | derruba | — | — | `blnFinale` · bianlian-combos.js |
| KF2 | Salto de Laca | 7/4/13 | 40 | 130 | média | KCF | — | `blnMove` · bianlian-combos.js |
| KCF | Degraus Vermelhos | 9/5/20 | 64 | 163 | afasta | — | — | `blnFinale` · bianlian-combos.js |
| KD2 | Passo Rente | 6/4/12 | 34 | 120 | baixa | KCD | — | `blnMove` · bianlian-combos.js |
| KCD | Bainha Circular | 8/5/19 | 57 | 143 | derruba | — | — | `blnFinale` · bianlian-combos.js |
| KU2 | Troca no Alto | 7/4/12 | 37 | 112 | alta | KCU | — | `blnMove` · bianlian-combos.js |
| KCU | Plumas Cruzadas | 8/5/20 | 60 | 132 | lança | — | — | `blnFinale` · bianlian-combos.js |
| KB2 | Perna Recolhida | 6/4/11 | 36 | 110 | média | KCB | — | `blnMove` · bianlian-combos.js |
| KCB | Volta ao Camarim | 8/4/18 | 58 | 139 | afasta | — | — | `blnFinale` · bianlian-combos.js |

## 8. Decisões da construção (15/12/2026)

- **Mecânica na simulação, não na vista.** `blnOnTick` lê a borda da segunda pressão no histórico de entrada do
  próprio jogador (quadros 3 a 8 inclusive, `inAt`/`histAt`), inclusive em hitstop, sem repetir a borda ao retomar.
  No quadro 9, `blnReveal` troca `F.mv` para `SN~Azul` mantendo `mf`, `af` e `aseq` (as duas versões dividem os oito
  primeiros quadros). A recarga de 150 quadros vivos começa na escolha, não anda em hitstop, congelamento nem na
  cinemática, e o estado (`F.blnMask`) traz o round para reiniciar sozinho no round novo.
- **Finais de uma batida.** Os dez finais seguem a tabela (um impacto cada, `blnFinale`); as versões do Sol com
  cruzamento por trás e golpes de vários impactos saíram porque mudavam dano e reação da ficha.
- **Perseguição limitada.** As etapas de ligação só andam até 42 u (`BLN_PURSUE_SPAN`); antes elas percorriam até
  426 u atrás de um rival longe e o alcance medido fugia da ficha. Os alcances medidos ficam dentro de ±18 u ou 15%.
- **IA própria (`blnAiDecide`).** O plano comum do perfil `rush` cuida do resto; o gancho dispara SU contra salto,
  SF contra recuo e a palma. Quem escolhe o rosto é a Mei: com a troca pronta ela só começa a palma quando o rival
  fica preso até depois do quadro 24 (recuperação longa ou golpe longo que não a alcança) e crava o azul com um toque
  no quadro 3 (`blnAiBlue`); sem a troca, o sorriso castiga recuperação acima de 12 quadros. A palma azul da CPU não
  vai mais contra guarda: no nível 8 foram 18 acertos, 2 guardas e 0 aparos (antes 43, 183 e 99).
- **Pulo duplo.** `maxJumps` 2 com pirueta própria (`jump2`/`jump2b`, pose `blnFanSpin`): uma volta em pé com as
  duas mangas erguidas, sem o mortal genérico. A câmera do jogo a mantém inteira no pico (y −297).
- **Papel 3D e faixas do supremo.** O papel do Kairos usa o tipo `feather` (o motor não tem `paper`), sem marrom, com
  vida 0,9 s e gravidade baixa. As faixas próprias começam abaixo das barras genéricas: 15%, 19% e 23% da altura.
- **Assinatura de palco por especial.** Cada especial emite `blnSignature` dois quadros antes do ativo (só
  apresentação). A máscara velha voa de lado na revelação (`blnPeel`) e escorrega do rosto no desenho (`blnDPeel`).
- **Supremo.** Teatro de lanternas (15 lanternas em semicírculo, plateia, cortinas, ribalta e três telas pintadas,
  uma por gongo), faixas de cinema que fecham a cada ato sem Kairos; apaga as lanternas em onda depois do aplauso.
- **Pendência de equilíbrio (fica como está, por decisão do usuário: nenhum número da ficha muda).** Medida final
  (15/12/2026, 384 partidas por nível, 64 rivais, os dois lados, semente 300): nível 4 **23,2%**, nível 8 **21,6%**;
  a troca é gasta em 20,6% e 9,1% das partidas. Antes da IA nova: 20,3% e 15,9% (768 partidas). A revisão mediu, com
  64 rivais: sem a palma, 21,7%; vida 1100, +11 a +12 pontos; vida 1100 com dano ×1,2 nos normais e azul só com o
  rival preso, 40–42%. Essas mudanças não foram aplicadas. A troca em mais da metade das partidas não cabe nos
  números da ficha: rival preso até o quadro 24 da palma azul, com a Mei livre e no alcance, aparece 0,03 a 0,2 vez
  por partida.


- **Nova medição no elenco completo.** Com 70 rivais, seis partidas por lado e sementes 300 e 911,
  o nível 4 venceu 394/1680 (23,5%) e usou a troca em 356/1680 (21,2%). O nível 8 venceu 292/1680
  (17,4%) e usou a troca em 169/1680 (10,1%). Os quatro lotes estão em
  `out/travessia/bianlian/verificacao-n*-s*.json`. Os números de combate da ficha seguem como referência.
- **Cenário de casa.** Selecionar Mei como primeira lutadora abre a escolha de arena nos Telhados da Cidade Proibida.
- **Vista na caminhada.** O quadril da pose desce 3 u durante o passo para manter o tornozelo dentro do alcance da perna plantada. A medida final no Chromium ficou abaixo de 1,5 u de deriva.
