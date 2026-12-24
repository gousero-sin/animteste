# Filó, a Rendeira de Oito Patas

[Fenômenos](plano.md) · `filo` · `fil` / `FIL_` · FILÓ · 絲 · casa Mercado (`mercado`) · `rush` com controle.

Filó faz renda de bilro na feira desde menina. Dizem que ganhou as patas numa aposta com uma aranha: quem terminasse a
toalha primeiro ficava com as pernas da outra. Ela conta a história rindo e nunca diz quem ganhou.

| Vida | Peso | Escala | Andar frente / trás | Corrida | Impulso vertical | Saltos | Gravidade |
|---:|---:|---:|---:|---:|---:|---:|---:|
| 940 | 0,92 | 1,00 | 250 / 220 | 580 | 1330 | 2 | 3400 |

## Visual e som

- **Silhueta:** senhora de coque alto com três bilros espetados, óculos redondos na ponta do nariz, blusa de manga
  bufante e saia curta de renda em pano físico. Da lombar saem **seis patas** finas de madeira torneada, com juntas de latão e
  ponta de alfinete. Com as duas pernas dela, são oito. As patas não são enfeite: sustentam o corpo.
- **Paleta:** linho cru `#EFE6D2`, azul-anil `#27427A`, madeira de bilro `#8A5230`, latão `#D7A64A`, tinta `#14121B`.
- **Andar procedural (a vista):** cada pata tem um apoio travado no chão e IK de dois ou três ossos. Quando o apoio fica longe do
  ponto ideal, ela dá um passo em arco, com previsão pela velocidade. Marcha em dois grupos alternados de três: nunca levanta uma pata vizinha
  de outra no ar. O corpo sobe e inclina conforme os apoios. No pulo recolhem, no pouso abrem, no nocaute
  ficam moles. Medir: apoio plantado desliza menos de 1,5 u e nenhum osso estica.
- **Som:** bilros batendo em ritmo de madeira, fio esticando, alfinete no chão a cada passo.

## Mecânica — a Renda

1. **Fios** são cordas XPBD dentro da simulação: 10 nós cada, no máximo 3, 900 quadros vivos de vida, num `Float64Array` por Filó. As
   pontas ficam presas em **alfinetes**: no chão, na parede ou a uma altura até 300 u. Pontos em XPBD próprios no arquivo
   dela (só distância e gravidade), com a matemática do MoveGo.
2. **Fio estendido:** `SN` finca o alfinete a 260 u à frente, a 40 u do chão; `SU` finca no alto (260 u à frente, 260 u de altura). A outra ponta
   fica aos pés dela. O fio não bloqueia projéteis nem prende ninguém.
3. **O rival encosta:** o ponto tocado cede e o fio **vibra** (a onda corre pela corda de verdade). Enquanto encosta no
   chão ou no ar, o rival anda a 82%. Após 26 quadros encostado, ou com **qualquer golpe dele que toque o fio**, o fio
   arrebenta. Pular por cima ou passar por baixo é resposta normal.
4. **Aviso para ela:** fio vibrando dá **Fio Tenso** por 40 quadros: a próxima Corrida na Linha (`SF`) sai com 6 quadros a menos de
   preparo (mínimo 8).
5. **Corrida na Linha** (`SF`): com um fio a até 90 u, ela corre por cima dele até o outro alfinete, seguindo a curva
   real da corda, e golpeia ao chegar ou ao cruzar o rival. Sem fio, é uma investida curta. O fio usado arrebenta no fim.
6. **Fio no rival:** `HB` acerta e prende um fio do rival ao alfinete mais próximo por 80 quadros. Passando de 240 u de
   comprimento, a corda puxa com força elástica limitada (nunca mais que 40% da velocidade de andar dele). Golpear corta.
   Não acumula com outro fio preso.
7. **Rede:** três fios vivos ao mesmo tempo somem juntos quando ela usa `SD` e batem numa vez só em quem encosta
   em qualquer um (dano 60 + 14 por fio, até 102). É a troca: perder o terreno todo por um golpe grande.
8. No espelho os fios têm cor e trançado diferentes; cada Filó só corre nos seus.

## Especiais

| Cmd | Nome | Função |
|---|---|---|
| `SN` | Alfinete | Lança o bilro: golpe na ponta e fio baixo. |
| `SF` | Corrida na Linha | Corre pelo fio e golpeia com as patas. |
| `SD` | Fechar a Renda | Recolhe todos os fios de uma vez, com aviso de 16 q. |
| `SU` | Ponto Alto | Fio em diagonal para cima; as patas da frente sobem em antiaéreo. |
| `SB` | Desfazer o Ponto | Recua saltando para trás e recolhe o fio mais velho. |
| `HD` | Oito Tamancos | As patas varrem em sequência, baixo, três acertos. |
| `HB` | Laçada | Prende o fio no rival. |
| `JS` | Descer pelo Fio | Pendura-se por 20 q e escolhe cair reto ou em diagonal. |
| `JSD` | Alfinetada | Mergulho com as seis patas juntas. |
| `X` | A Toalha da Aposta | Cinemática. Total ≥ 266. |

**Supremo.** Os bilros voam, a renda se tece de verdade em volta do rival (fios XPBD visíveis, com padrão que fecha do
centro para fora), Filó corre pelos raios da toalha dando quatro golpes e puxa o último ponto.

## IA

Um fio baixo cedo; `SF` quando o fio vibra e o rival está no caminho; `SD` com 3 fios e rival encostado; `SU`
contra salto. Assinatura: Corrida na Linha que acerta depois de fio vibrando.

## Casos de teste próprios

Corda nunca estica mais de 8%, sem `NaN` na parede, alfinete fora da arena, corte no mesmo quadro da corrida, 25/26 quadros,
4º fio substitui o mais velho, força do `HB` no limite, replay clonado no meio da vibração, espelho.

## Os 49 golpes

Início/ativos/recuperação em quadros; dano por acerto, antes da escala de combo.

| Id | Nome | q | Dano | Altura | Nota |
|---|---|---|---|---|---|
| `L1` | Ponto Miúdo | 5/3/9 | 33 | médio |  |
| `L2` | Contraponto | 5/3/11 | 34 | médio |  |
| `H` | Agulhada Dupla | 10/4/18 | 78 | médio |  |
| `HF` | Bilro de Arremesso | 11/5/18 | 74 | médio |  |
| `HU` | Alinhavo para Cima | 7/5/20 | 62 | médio |  |
| `K` | Par de Tamancos | 7/4/13 | 50 | médio |  |
| `KD` | Rasteira de Bainha | 8/4/16 | 47 | baixo |  |
| `JL` | Dedal | 4/4/10 | 34 | alto |  |
| `JK` | Tamancada | 5/5/12 | 46 | alto |  |
| `JH` | Tesoura de Patas | 7/4/14 | 62 | alto |  |
| `JLD` | Ponto Baixo | 6/14/4 | 44 | alto |  |
| `JHD` | Bate-Bilro | 8/6/14 | 66 | alto |  |
| `JKD` | Pisa-Renda | 6/6/14 | 48 | alto |  |
| `SN` | Alfinete | 9/10/15 | 44 (bilro) | médio | fio baixo a 260 u; o bilro bate no caminho |
| `SF` | Corrida na Linha | 15/5/21 | 66 | médio | sem fio: investida curta |
| `SD` | Fechar a Renda | 17/3/22 | 50 | médio | com fios: 74, 88 ou 102, uma vez só |
| `SU` | Ponto Alto | 8/6/24 | 66 | médio | antiaéreo; fio alto a 260 u |
| `SB` | Desfazer o Ponto | 5/4/20 | 42 | médio | recolhe o fio mais velho |
| `HD` | Oito Tamancos | 11/21/20 | 24 + 24 + 36 | baixo | três varridas; a última derruba |
| `HB` | Laçada | 13/4/20 | 54 | médio | laça o rival por 80 quadros |
| `JS` | Descer pelo Fio | 21/24/4 | 58 | alto | pendura 20 quadros e escolhe a queda |
| `JSD` | Alfinetada | 10/22/4 | 74 | alto | mergulho das seis patas |
| `X` | A Toalha da Aposta | 20/6/32 | 18 | médio | o arremesso dos bilros; se acerta, abre a cinemática: 266 no total |
| `LF` | Ponto Corrido | 7/4/12 | 38 | médio |  |
| `LU` | Ponto Puxado | 6/4/13 | 36 | médio |  |
| `LD` | Bainha | 6/3/12 | 33 | baixo |  |
| `LB` | Ponto de Gancho | 7/4/13 | 35 | médio |  |
| `KF` | Balanço de Tamanco | 10/4/15 | 58 | médio |  |
| `KU` | Tamanco no Teto | 8/5/16 | 54 | médio |  |
| `KB` | Coice de Lado | 9/4/15 | 56 | médio |  |
| `LF2` | Ponto Atrás | 5/3/12 | 31 | médio |  |
| `LU2` | Ponto Alto Dobrado | 5/3/12 | 30 | médio |  |
| `LD2` | Bainha Dupla | 5/3/12 | 28 | baixo |  |
| `LB2` | Laço Apertado | 6/3/12 | 30 | médio |  |
| `K2` | Bico do Tamanco | 6/3/13 | 38 | médio |  |
| `KF2` | Volta do Balanço | 7/3/13 | 42 | médio |  |
| `KU2` | Calcanhar de Teto | 6/4/13 | 40 | médio |  |
| `KD2` | Varrida de Volta | 6/4/13 | 36 | baixo |  |
| `KB2` | Pisa no Pedal | 7/3/13 | 40 | médio |  |
| `LC` | Meio-Ponto | 6/26/18 | 32 + 34 + 58 | médio |  |
| `LCF` | Costura Reta | 7/33/19 | 31 + 33 + 60 | médio |  |
| `LCD` | Ponto Cruz | 7/28/20 | 31 + 32 + 56 | baixo |  |
| `LCU` | Renda no Ar | 7/38/22 | 32 + 30 + 54 | médio |  |
| `LCB` | Avesso | 7/39/19 | 32 + 30 + 60 | médio |  |
| `KC` | Roda de Tamancos | 8/32/18 | 38 + 38 + 64 | médio |  |
| `KCF` | Trem da Feira | 8/35/21 | 38 + 38 + 68 | médio |  |
| `KCD` | Pé de Valsa | 7/33/20 | 38 + 36 + 62 | médio, baixo |  |
| `KCU` | Carrossel | 8/40/22 | 38 + 36 + 62 | médio |  |
| `KCB` | Passo Atrás | 7/39/19 | 38 + 36 + 66 | médio |  |

Variantes da Corrida na Linha, escolhidas sozinhas no quadro em que o `SF` sai (não são golpes a mais na lista):

| Id | Nome | q | Dano | Altura | Nota |
|---|---|---|---|---|---|
| `SF~T` | Investida Tensa | 9/5/21 | 66 | médio | sem fio, com Fio Tenso |
| `SF~R` | Corrida na Linha (fio) | 15/22/17 | 78 | médio | corre a curva real da corda; gasta o fio |
| `SF~RT` | Corrida na Linha (tenso) | 9/22/17 | 78 | médio | com Fio Tenso: 6 quadros a menos |

## O que ela não repete

- **Mestre das Marionetes (`puppeteer`):** os cordéis dele comandam um boneco à distância. A Filó não comanda nada: a corda
  é terreno, com nós na simulação, e quem corre por ela é ela mesma.
- **Vésper (`vesper`):** a costura dela guarda o impacto num ponto do espaço. Aqui nada fica guardado: o fio sente, cede e
  arrebenta.
- **Nauta (`nauta`):** cabo reto entre ele e uma âncora, com recuo dos golpes. Os fios da Filó ligam dois alfinetes, vivem
  sem ela e são cortáveis pelo rival.
- **Cordas de palco (`src/engine/cordas.js`):** penduradas, qualquer lutador agarra e balança. Os fios da Filó não têm estado
  de agarrar, o rival não sobe neles e só ela corre em cima.

## Decisões

Desvios e pontos que a ficha deixava abertos, com o motivo e a medida.

1. **`SD` sem fio também bate** (50, ao redor dela). Um especial que não faz nada sem fio era um botão morto no começo do
   round. Com fios, quem está perto leva um golpe só, nunca os dois.
2. **`X` com preparo 20 e congelamento 18.** O golpe que abre a cinemática precisa sair depois do congelamento; com os dois
   iguais o motor pulava o acerto. Total da cinemática: 266, em 6 acertos, também nos dois cantos.
3. **Corda na parede:** com o alfinete preso no limite da arena, a corda chegava a esticar 9,7%. O limite passou a até 40
   voltas, com alisamento para a reta a partir da 24ª: fica dentro dos 8% da ficha.
4. **Carrossel (`KCU`) sobe 88 u, não 118:** acima de 92 u as patas não alcançam o chão, e o golpe é justamente ela subir
   sobre as próprias patas.
5. **Caída, as patas tombam três para cada lado.** Na primeira versão as seis escorregavam para o mesmo lado e o corpo
   parecia um pé de tripé.
6. **A CPU fecha a renda com dois ou três fios**, não só com três. Com a regra de três ela usava o `SD` 0,01 vez por partida;
   agora, 0,27 a 0,37.
7. **Vida, peso, andar, corrida, dano dos especiais e da rede:** os números da ficha, sem mudança.

**Medidas finais** (900 partidas por linha, todos os rivais, N = 6 por lado):

| Nível | Semente | Vitórias | Corridas | Vibrações | Rendas fechadas | Laçadas |
|---|---|---|---|---|---|---|
| 4 | 1 | 46,7% | 4,87 | 12,10 | 0,27 | 0,37 |
| 4 | 2 | 47,8% | 4,77 | 11,80 | 0,30 | 0,35 |
| 8 | 1 | 47,4% | 4,93 | 14,34 | 0,37 | 0,09 |
| 8 | 2 | 47,3% | 4,83 | 13,84 | 0,30 | 0,10 |

As quatro últimas colunas são médias por partida. A mecânica aparece em 100% das partidas.
