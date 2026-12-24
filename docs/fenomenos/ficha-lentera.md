# Lentera, o Mestre das Sombras

[Fenômenos](plano.md) · `lentera` · `ltr` / `LTR_` · LENTERA · 幕 · casa Telhados (`telhados`) · `zoner`.

Lentera conta histórias num teatro de sombras que viaja de telhado em telhado. Uma lamparina, um pano e um boneco de
couro bastam. Numa noite de vento a chama balançou, a sombra do herói caiu por cima de um ladrão de verdade, e o ladrão
caiu também. Lentera é personagem próprio: inspira-se no ofício do teatro de sombras, sem usar figuras ou nomes sagrados.

| Vida | Peso | Escala | Andar frente / trás | Corrida | Impulso vertical | Saltos | Gravidade |
|---:|---:|---:|---:|---:|---:|---:|---:|
| 960 | 0,94 | 1,03 | 225 / 200 | 520 | 1310 | 2 | 3400 |

## Visual e som

- **Silhueta:** magro, de costas levemente curvadas; turbante baixo de pano dobrado com ponta solta; casaco curto
  aberto e sarongue até a canela, com fenda para o chute. Na mão de trás, a **figura de couro vazado** em varetas de
  chifre: recortada, articulada em três partes (tronco e dois braços), com pêndulo físico.
- **Paleta:** índigo de batique `#1E2440`, açafrão queimado `#C9762B`, couro translúcido `#E3A95C`, tinta `#0D0F1A`, chama
  `#FFD98A`. Padrão geométrico próprio na barra do sarongue. Fio de luz nas bordas viradas para a lamparina.
- **Aparelhos:** sarongue e ponta do turbante no pano; varetas presas à mão; a lamparina de latão pende de uma corrente
  invisível no ar e balança como pêndulo.
- **Luz de verdade na vista:** a lamparina projeta o polígono de visibilidade. As cápsulas do esqueleto dos dois
  lutadores tapam os raios e deixam sombra com penumbra (duas ou três amostras de fonte), numa camada de baixa resolução
  atrás dos lutadores. O escurecimento em volta fica abaixo de 25% para o palco continuar legível.
- **Som:** estalo de couro, varetas batendo em madeira, sopro de chama, um metalofone seco e curto nas sombras.

## Mecânica — a Lamparina e a Sombra

1. **A lamparina** é um ponto `(ltrLx, ltrLy)` da simulação. Começa o round acesa, 150 u atrás dele e a 260 u do chão.
   Fica parada no palco: só muda com os especiais. Três alturas: baixa 90, média 260, alta 430.
2. **A sombra bate.** Os golpes com a marca `ltrShadow` (pesados do chão, `SN`, `HD` e os finais de combo indicados)
   lançam, além do golpe do corpo, uma **sombra**: o raio da lamparina passa pelo ponto do punho ou do boneco e segue até o chão
   ou a parede. Geometria pura: `xs = Lx + (Px − Lx) · Ly / (Ly − Py)` com alturas positivas. Se o ponto estiver acima
   da lamparina, o raio não chega ao chão e a sombra vai para a parede daquele lado.
3. **Tamanho e atraso.** O aumento é `m = distância(lamparina, sombra) / distância(lamparina, punho)`, limitado de 1 a
   4. A sombra acerta `4 + 5·m` quadros depois do golpe do corpo, com meia largura `26·m` u e altura `44·m` u. O dano é
   fixo (55% do golpe). Longa cobre muito e avisa muito; curta é rápida e estreita.
4. **Resposta do rival:**
   - **Tapar a luz:** se o corpo do rival (cápsula do tronco) estiver no segmento entre a lamparina e o punho, a sombra não sai.
   - **Apagar a chama:** um golpe ou projétil do rival que toque a lamparina (raio 26 u) a apaga. Ela reacende sozinha
     em 300 quadros vivos ou com `SB`. Apagada, só o golpe do corpo vale.
   - A sombra é bloqueável e aparável, respeita `pinv` e reflexo e some se Lentera for interrompido antes do golpe do corpo.
5. **Aviso:** no preparo, a silhueta da sombra já aparece no lugar onde vai cair, em contorno tracejado, e se preenche.
   Uma sombra por golpe; no máximo duas ao mesmo tempo.
6. Espelho: cada um tem a sua lamparina, de chama açafrão ou azul-pálida, com formato diferente. Uma não ilumina a outra.

## Especiais

| Cmd | Nome | Função |
|---|---|---|
| `SN` | Sombra do Punho | Estende o boneco: golpe curto e a sombra no ponto projetado. |
| `SF` | Empurrar a Luz | Manda a lamparina 220 u para a frente em 14 q; ela queima quem encosta (leve, uma vez). |
| `SD` | Luz Rasteira | Baixa a lamparina uma altura. Golpe baixo de sarongue. |
| `SU` | Luz do Alto | Sobe a lamparina uma altura e dá um gancho antiaéreo com a vareta. |
| `SB` | Reacender | Recua e traz a lamparina para 150 u atrás dele, acesa. Vulnerável por 22 q. |
| `HD` | Sombra que Varre | A sombra do pé corre pelo chão do ponto projetado até ele (baixo, derruba). |
| `HB` | Folha do Cosmo | Ergue a folha recortada: por 30 q a sombra dela apaga projéteis na faixa projetada. |
| `JS` | Voo do Boneco | O boneco desce em diagonal preso às varetas e volta à mão. |
| `JSD` | Cortina que Cai | Mergulho com o pano aberto; no pouso, sombra redonda e curta sob ele. |
| `X` | A Última Cena | Cinemática. Total ≥ 264. |

**Supremo.** A lamparina cresce até virar a única luz. O palco vira um pano iluminado e os dois lutadores, silhuetas.
Lentera move o boneco à frente e a sombra gigante conta a luta em quatro golpes de tamanhos diferentes. No fim ele sopra
a chama: um segundo de escuro com só a brasa, e o impacto vem com a luz voltando.

## IA

Manter a lamparina atrás dele e média; baixar com o rival longe; subir contra quem pula; `SB` quando apagada e com
espaço. `aiHook` calcula o ponto da sombra e só usa `SN`/`HD` quando ele cai no rival. Assinatura: sombra que acerta a
mais de 300 u.

## Casos de teste próprios

Projeção nas três alturas, punho acima da lamparina, sombra na parede, `m` nos limites 1 e 4, rival tapando a luz,
apagar no mesmo quadro do golpe, reacender em 299/300 quadros, folha contra projétil, espelho com duas lamparinas.

## Os 49 golpes

Tempos em quadros (preparo/ativo/recuperação), dano do corpo e alcance em u com o passo do golpe. A sombra vale 55% do
dano. "varre" corre pelo chão; "folha" não bate, só apaga projéteis.

| Cmd | Nome | s/a/r | Dano | Alcance | Reação | Cancela | Sombra |
|---|---|---|---:|---:|---|---|---|
| L1 | Estalo de Dedos | 4/3/9 | 28 | 108 | leve | L2 | — |
| L2 | Vareta de Chifre | 5/3/10 | 31 | 155 | leve | LC | — |
| H | Mão na Tela | 11/4/14 | 72 | 152 | empurra | S | sim |
| HF | Golpe de Caixa | 14/4/15 | 66 | 178 | afasta | X | sim |
| HU | Gesto Alto | 10/4/15 | 56 | 106 | lança | S | sim |
| K | Pé na Fenda | 6/3/11 | 35 | 113 | leve | K2 | — |
| KD | Poeira de Ribalta | 7/3/12 | 31 | 112 | baixa | KD2 | — |
| SN | Sombra do Punho | 12/4/13 | 46 | 201 | média | — | sim |
| SF | Empurrar a Luz | 10/4/20 | 40 | 147 | empurra | — | — |
| SD | Luz Rasteira | 11/4/20 | 45 | 139 | baixa | — | — |
| SU | Luz do Alto | 8/6/23 | 54 | 104 | lança | — | — |
| SB | Reacender | 10/4/24 | 0 | 0 | — | — | — |
| HD | Sombra que Varre | 17/4/17 | 70 | 113 | empurra | X | varre |
| HB | Folha do Cosmo | 10/4/18 | 52 | 120 | afasta | S | folha |
| JS | Voo do Boneco | 8/6/15 | 46 | 223 | empurra | — | — |
| JSD | Cortina que Cai | 9/6/18 | 54 | 121 | derruba | — | — |
| X | A Última Cena | 10/5/30 | 272 | 240 | cinemática | — | — |
| LF | Couro na Cara | 6/3/10 | 30 | 182 | leve | LF2 | — |
| LU | Abrir a Tela | 6/4/11 | 29 | 98 | alta | LU2 | — |
| LD | Barra do Pano | 5/3/10 | 25 | 110 | baixa | LD2 | — |
| LB | Recolher o Fio | 6/3/11 | 29 | 137 | leve | LB2 | — |
| KF | Passo do Palco | 7/4/13 | 38 | 143 | média | KF2 | — |
| KU | Joelho à Luz | 7/4/13 | 36 | 100 | alta | KU2 | — |
| KB | Passo Atrás | 8/4/12 | 35 | 109 | leve | KB2 | — |
| JL | Boneco no Ar | 4/3/9 | 27 | 146 | alta | JS | — |
| JK | Voo de Sarongue | 6/4/11 | 41 | 112 | alta | JS | — |
| JH | Martelo de Couro | 9/4/16 | 59 | 167 | empurra | JSD | — |
| JLD | Bicada | 5/4/10 | 31 | 103 | descendente | JSD | — |
| JHD | Queda da Caixa | 10/4/18 | 63 | 122 | derruba | — | — |
| JKD | Pé de Pilão | 7/5/15 | 45 | 91 | quique | — | — |
| LF2 | Recorte | 6/4/11 | 33 | 169 | leve | LCF | — |
| LD2 | Rasteira de Vareta | 6/3/10 | 29 | 161 | baixa | LCD | — |
| LU2 | Boneco Salta | 6/4/12 | 32 | 132 | alta | LCU | — |
| LB2 | Cotovelo do Narrador | 5/3/11 | 30 | 110 | leve | LCB | — |
| K2 | Volta do Sarongue | 6/3/12 | 37 | 117 | leve | KC | — |
| KF2 | Calcanhar do Palco | 7/4/13 | 39 | 119 | média | KCF | — |
| KD2 | Varre-Tela | 6/4/12 | 33 | 127 | baixa | KCD | — |
| KU2 | Meia-lua Acesa | 7/4/12 | 36 | 107 | alta | KCU | — |
| KB2 | Costas para a Plateia | 6/4/11 | 35 | 110 | leve | KCB | — |
| LC | Três Vozes | 7/4/17 | 52 | 184 | empurra | — | sim |
| LCF | O Gigante Avança | 8/5/18 | 57 | 256 | afasta | — | sim |
| LCD | Chão de Teatro | 7/5/18 | 53 | 142 | derruba | — | — |
| LCU | O Boneco Voa | 8/4/19 | 53 | 130 | lança | — | sim |
| LCB | Troca de Cena | 7/4/16 | 52 | 179 | afasta | — | — |
| KC | Cena de Luta | 8/4/19 | 56 | 137 | derruba | — | sim |
| KCF | Perseguição | 9/5/20 | 59 | 174 | afasta | — | sim |
| KCD | Roda do Sarongue | 8/5/19 | 56 | 147 | derruba | — | — |
| KCU | Salto do Herói | 8/5/20 | 58 | 130 | lança | — | — |
| KCB | Saída pela Coxia | 8/4/18 | 57 | 132 | afasta | — | — |

## Decisões

- **Não repete ninguém.** Pujithy carrega e pousa a lanterna para vigiar uma faixa e contra-atacar, sem projeção. A
  sombra do ninja é um corpo no chão pago com o recurso Breu e não obedece à luz. As Marionetes têm um segundo corpo no
  palco, preso por fio. Lentera não tem recurso nem segundo corpo: a sombra é consequência da lamparina parada e do ponto
  do golpe, e o rival responde na mesma geometria (tapar, apagar, sair do lugar anunciado).
- `m` limitado de 1 a 4 vale para tamanho e atraso; a posição usa a conta sem limite.
- **Parede:** a sombra fica presa à parede daquele lado, deitada (44·m para dentro, 52·m de altura). Acima de 700 u não existe.
- **Tapar a luz:** o trecho testado termina 46 u antes do punho. Sem isso, todo golpe à queima-roupa se taparia sozinho.
- Apagar a chama desfaz as sombras a caminho. O reflexo do rival também desfaz a sombra.
- A sombra parada tem janela de 3 quadros. A de `HD` nasce do pé no quadro 9, tem 60% da altura, corre 17 u por quadro
  até Lentera, é baixa e derruba.
- `HB` não lança sombra que bate: abre a faixa da folha por 30 q, com a largura crescendo da folha (30 u) à sombra (26·m).
- `SB` não tem caixa de acerto. `JSD` faz a sombra redonda com `m` fixo em 2,4 no ponto do pouso.
- **Equilíbrio só por tempo, atordoamento e IA** (vida e dano intactos): os cinco golpes que lançam sombra no chão (`SN`, `H`, `HF`,
  `HU`, `HD`) recuperam 5 q antes do que a primeira versão. A sombra atordoa 27 q (guarda 17) e empurra pouco (90),
  porque ela acerta longe demais para emendar. A IA só lança sombra quando a conta diz que cai no rival.
- O supremo desfaz as sombras pendentes e devolve a chama acesa.
