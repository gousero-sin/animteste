# Micélia, a Rainha do Micélio

[Fenômenos](plano.md) · `micelia` · `mcl` / `MCL_` · MICÉLIA · 菌 · casa Bambuzal (`bambuzal`) · `zoner`.

Embaixo do bambuzal existe um corpo só, com muitos quilômetros de fios. Ele aprendeu a ficar de pé para ver quem pisava
nele. Micélia fala baixo, anda sem pressa e trata cada luta como uma estação do ano.

| Vida | Peso | Escala | Andar frente / trás | Corrida | Impulso vertical | Saltos | Gravidade |
|---:|---:|---:|---:|---:|---:|---:|---:|
| 980 | 1,00 | 1,04 | 215 / 185 | 490 | 1280 | 2 | 3500 |

## Visual e som

- **Silhueta:** chapéu de cogumelo largo e inclinado, como um chapéu de aba, com lamelas por baixo que abrem e fecham
  quando ela respira; véu de rede (o "véu de noiva" do cogumelo real) caindo da aba até o quadril, em pano físico com
  furos; vestido de camadas de orelha-de-pau subindo em degraus por um lado só; pés descalços com raízes finas.
- **Paleta:** marfim quente `#F1E4CB`, vinho-terra `#5A2430`, coral pálido `#E58A74`, tinta `#1B0F14`, esporo luminoso
  `#BFE8C5`. Evitar verde de planta: a Vívia já é o jardim.
- **Textura viva:** as manchas do chapéu e do vestido são um Gray-Scott 2D pequeno (96×96 ou menos) que evolui na vista
  durante a luta; o padrão muda de pontos para labirinto conforme a colônia cresce.
- **Som:** estalo úmido, sopro de esporos, madeira oca, um zumbido grave que sobe com a biomassa.

## Mecânica — a Colônia

1. **O campo.** Grade 1D de 80 células de 25 u no chão (−1000 a 1000), com duas substâncias, `U` (alimento) e `V`
   (fungo), em `Float64Array`. Passo Gray-Scott clássico: `U += Du·∇²U − U·V² + F·(1 − U)`,
   `V += Dv·∇²V + U·V² − (F + k)·V`, bordas sem fluxo, passos fixos por quadro vivo. Escolher `Du`, `Dv`, `F`, `k` na faixa em
   que os focos **se dividem e se espalham**, provar com um teste e registrar os números aqui. Um foco sozinho deve
   levar de 5 a 7 s para dobrar de largura e a colônia não passa de 45% do chão sem ela replantar.
2. **Vivo** é a célula com `V ≥ 0,22`. Focos são trechos seguidos de células vivas. Ela planta um foco com `SN`, `SF` e
   `JSD`; no máximo 10 células semeadas por golpe.
3. **No rival:** pisar numa célula viva por 40 quadros seguidos lhe pega uma **Marca** (0 a 3, cogumelos no corpo dele, 600
   quadros cada). Marca não dá dano sozinha nem tira controle: cada uma soma 6% ao dano do próximo **Estouro** e
   deixa os especiais marcados com `mclRoot` puxá-lo 20 u na direção da colônia.
4. **Estouro** (`SD`): após aviso de 20 quadros, o foco mais perto do rival explode em esporos. Dano `34 + 5·n`, com `n` as
   células vivas do foco (n até 14, teto de 104), bloqueável. **Consome o foco inteiro** e as Marcas. É a decisão do
   personagem: colher cedo por pouco ou esperar e arriscar a poda.
5. **O rival poda:** pousar de um pulo ou acertar um golpe baixo (`KD`, `HD`) sobre a colônia zera `V` num raio de 45 u.
   Golpe de fogo poda 90 u: a lista de tipos de impacto de fogo do elenco é explícita (`MCL_FIRE`), tirada dos `fx` reais, com
   teste. Correr por cima não poda.
6. **Dela:** em célula viva ela anda a 112%. Sem cura.
7. **Aviso:** a altura e a densidade do tapete mostram `V`. O foco que `SD` vai estourar incha e pulsa. Contagem de
   células na HUD. No espelho há dois campos, com formas diferentes (chapéus e corais), que não se misturam.

## Especiais

| Cmd | Nome | Função |
|---|---|---|
| `SN` | Semear | Toque curto e um foco a 110 u. |
| `SF` | Fio Subterrâneo | Um fio corre sob o chão e brota a 340 u: golpe baixo e foco. |
| `SD` | Estouro de Esporos | Aviso e explosão do foco mais perto do rival. |
| `SU` | Estipe | Um cogumelo cresce sob a mão dela e lança quem pula. Sobre colônia, sobe mais. |
| `SB` | Alimentar | Recua e aumenta `F` nas células vivas por 90 q: cresce mais depressa e fica visível. |
| `HD` | Rede de Hifas | Varredura baixa; com Marca, puxa (`mclRoot`). |
| `HB` | Chapéu Aberto | Gira o chapéu; afasta e sopra esporos à curta distância. |
| `JS` | Chuva de Esporos | Nuvem que cai devagar, um acerto. |
| `JSD` | Raiz-Mestra | Mergulho que semeia no pouso. |
| `X` | Primavera Debaixo da Terra | Cinemática. Total ≥ 268. |

**Supremo.** A câmera desce para dentro do solo e segue os fios em Gray-Scott, que se ramificam até desenhar o rival por
baixo. Tudo brota ao mesmo tempo, em quatro pulsos, e um cogumelo do tamanho do palco abre o chapéu.

## IA

Semear a média distância; alimentar com espaço; estourar quando `n ≥ 7` ou quando o rival vai podar (no ar, caindo
sobre a colônia). Assinatura: Estouro com 7 células ou mais.

## Casos de teste próprios

Crescimento e divisão com números de referência, colônia morta não renasce, valores sempre em [0, 1], poda por pouso, golpe
baixo e fogo, 39/40 quadros para a Marca, foco podado durante o aviso, estouro na parede, espelho com dois campos.

---

# Registro da construção

## Os números do Gray-Scott (varredura feita antes de tudo)

`Du = 0,3 · Dv = 0,12 · F = 0,024 · k = 0,053 · h = 0,08`, um passo por quadro vivo, bordas sem fluxo. Semente: `U = 0,5` e
`V ≥ 0,4` nas células plantadas. Larguras vivas (`V ≥ 0,22`) de um foco sozinho no centro:

| Semente | 0 s | 2 s | 4 s | 6 s | 8 s | 10 s | 12 s | 14 s | 30 s | 60 s | 90 s |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 5 células | 5 | 7 | 9 | 11 | 11 | 13 | 15 | **7+7** | 7+7 | 9+9 | 7+6+6+7 |
| 6 células | 6 | – | 10 | 12 | – | – | 16 | **divide** | – | – | – |
| 7 células | 7 | – | 11 | 13 | – | – | **7+7** | – | – | – | – |

- Dobra de largura entre 5 e 6 s. Cresce até umas 15 células e, aos 14 s, **se divide em dois focos de 7**: esperar demais
  parte o foco ao meio, então há uma hora certa de colher.
- Sem replantar, o máximo medido em 90 s foi 26 células de 80 (32%), abaixo do teto de 45% (36). Replantando a cada 3 s, o
  pico foi 44 e o campo volta sozinho a 28 a 33.
- `U` e `V` ficaram sempre em [0, 1].
- **Espelho:** a soma dos vizinhos é uma parcela só, `(U[l] + U[r]) − 2u`. Com duas sementes assimétricas e o campo
  espelhado, 6.000 passos deram zero diferença, bit a bit.
- **Alimentar (`SB`):** só aumentar `F` por 90 quadros quase não muda nada (mais 0 a 2 células). O que a ficha pede (crescer
  mais depressa) sai com `F×2` nas vivas **e 4 passos por quadro** por 90 quadros: 5 → 13 células em 3,5 s, contra 9 sem ele.
  `F` dobrado para sempre inunda o chão inteiro, por isso é curto.

## Conferência de não repetição

Vívia: até três plantas com estágios por idade e cipós que prendem. Sargaça: enrosco por região do corpo, que atrasa. Ann:
gelo que enraíza e cacos. Micélia não prende, não atrasa e não tem estágio: é um campo de reação e difusão no chão, a Marca
conta o tempo do rival parado nele, e o Estouro gasta a largura do foco. Nada é flor nem folha.

## Os 49 golpes

| Cmd | Nome | Coreografia | Dano |
|---|---|---|---|
| `L1` | Toque de Chapéu | A palma aberta sai reta e pousa no peito. | 34 |
| `L2` | Costas da Mão Fria | O braço de trás cruza sob o véu e o dorso estala. | 34 |
| `H` | Orelha-de-Pau | Uma prateleira cresce no antebraço e corta na horizontal. | 82 |
| `HF` | Passo de Estação | Desliza de lado com o quadril e a saia de prateleiras. | 74 |
| `HU` | Haste da Palma | Agacha e a palma sobe com o corpo inteiro. Lança. | 64 |
| `K` | Raiz Descalça | A sola empurra devagar e estica no fim. | 52 |
| `KD` | Ceifa de Raiz | Palmas na terra, a perna faz a volta rente. Derruba. | 48 |
| `JL` | Dedo de Esporo | Descendo sob o chapéu, a mão toca adiante. | 34 |
| `JK` | Joelho de Volva | O joelho rompe a barra da saia. | 46 |
| `JH` | Aba que Desce | Segura a aba e corta de cima para baixo com ela. | 64 |
| `JLD` | Palma de Húmus | Mergulho curto com a palma na frente. | 44 |
| `JHD` | Chapéu Fechado | Fecha as lamelas, encolhe e cai com a copa. Quica. | 66 |
| `JKD` | Pisada de Micélio | Pisa no rival e volta a subir. | 48 |
| `LF` | Dedos de Hifa | Os dedos se alongam em fios e tocam longe. | 40 |
| `LU` | Broto de Dedos | Os dedos fechados sobem e se abrem no queixo. | 36 |
| `LD` | Toque no Húmus | Ajoelha e a palma rasteja até a canela. | 32 |
| `LB` | Véu que Recua | Recua um passo e a borda do véu chicoteia. | 38 |
| `KF` | Passada Rente | Passo longo com o pé rente e a saia atrás. | 56 |
| `KU` | Anel da Saia | O pé sobe em arco e a saia abre em anel. | 54 |
| `KB` | Volta da Saia | Gira de costas e a barra de prateleiras bate. | 60 |
| `LF2` | Segunda Hifa | A outra mão repete o fio. | 30 |
| `LU2` | Broto Dobrado | O segundo broto, da mão de trás. | 30 |
| `LD2` | Húmus Revirado | A outra palma revira a terra. | 28 |
| `LB2` | Véu que Puxa | A mão de trás puxa o rival pelo véu. | 30 |
| `K2` | Calcanhar de Raiz | O calcanhar de trás empurra. | 38 |
| `KF2` | Passada Dobrada | A outra perna completa o passo. | 40 |
| `KD2` | Segunda Ceifa | A perna da frente volta pelo mesmo chão. | 36 |
| `KU2` | Joelho de Estipe | O joelho sobe reto como uma haste. | 40 |
| `KB2` | Barra da Saia | Desfaz o giro e a barra bate de volta. | 40 |
| `LC` | Três Estações | Palma, dorso e as duas palmas juntas. Empurra. | 116 |
| `LCF` | Corrida do Fio | Dedo, corrida curta com o ombro, dez dedos em leque. Parede. | 122 |
| `LCD` | Folha Podre | Toca o pulso, ajoelha com ele e as palmas fazem brotar o chão. Derruba. | 116 |
| `LCU` | Colheita | Agarra pela raiz, arranca e ergue. Lança. | 122 |
| `LCB` | Véu da Noiva | Envolve no véu, dá a volta por trás e solta. Troca de lado. | 118 |
| `KC` | Dança da Roda | Dois passos do anel de fadas e o calcanhar. Derruba. | 130 |
| `KCF` | Marcha do Bosque | Dois passos que empurram e a batida de quadril. Parede. | 138 |
| `KCD` | Rastro de Raiz | Canela, canela e o giro ajoelhado. Derruba. | 132 |
| `KCU` | Salto do Esporo | Joelho, subida e o calcanhar que desce. Quica. | 140 |
| `KCB` | Volta do Anel | Pé, pé, salta por cima e a saia bate de costas. Troca de lado. | 140 |
| `SN` `SF` `SD` `SU` `SB` `HD` `HB` `JS` `JSD` `X` | nomes acima | Tabela de especiais. | ver "Decisões" |

## Decisões

- **Marca por permanência, com o rival de pé.** Conta parado, andando, defendendo ou atacando no chão; no ar, caído ou em
  atordoamento a conta volta a zero. Marcas não crescem com a sequência dela.
- **`HU` chama Haste da Palma**, porque `SU` já é Estipe.
- **Dano dos especiais:** `SN` 34, `SF` 56, `SD` 34 + 5 por célula, `SU` 70 (78 sobre a colônia), `HD` 66, `HB` 72, `JS` 44,
  `JSD` 64, `X` 274 (30 + 34 + 38 + 42 + 46 + 84).
- **`SD` sem colônia** é um sopro de 34 que não gasta as Marcas.
- **Alimentar** é `F×2` e quatro passos por quadro, por 90 quadros (motivo na seção dos números).
- **O puxão** de 20 u se espalha por 5 quadros, para não virar um salto. O Estouro acerta 18 u além da borda do foco.
- **Ajustes de equilíbrio**, sem tocar em vida nem dano: `SN` e `JSD` plantam 7 células em vez de 5 (o teto da ficha é 10);
  recuperação de `SN` 16 → 10, `SF` 22 → 14 e `SD` 22 → 12; plano da IA `zoner` → `poke`. Com 7 células, o foco de `SN`
  já nasce maduro para a assinatura: ela colhe mais vezes e menor, em vez de esperar sempre o foco grande.
- **`HU`** avança um pouco mais, para alcançar 110 u também contra rivais estreitos.
- **Vista:** em golpe ajoelhado o joelho fica a 9 u ou mais do chão e a velocidade do corpo é amortecida no quadro ativo; sem
  isso a física a jogava de costas. Traço do boneco base com 7 u, para não sobrar sob o pé. Colunas do véu não se cruzam.
- **Supremo:** campo de 260×130 na vista, semeado pela ponta dos fios; o rival aparece de pé e de braços abertos.
- **`JSD`:** a raiz trançada acompanha os pés até o pouso.

## Medidas finais

| Equilíbrio (900 lutas cada) | Semente 1 | Semente 2 |
|---|---:|---:|
| Nível 4 | 49,1% | 45,9% |
| Nível 8 | 55,7% | 49,1% |

Mecânica em 100% das partidas; 7,4 a 8,8 colheitas de 7 células ou mais por partida. Pior confronto no nível 4: Dormam,
1 vitória em 24. Antes dos ajustes: 32,0% (nível 4, semente 1).

Mecânica: 0,003 ms por quadro, 0,004 no espelho (Node, fora do `vm`). Desenho próprio no Chromium com Metal, 1920×1080:
0,5 a 0,9 ms por quadro contra a Iara, 0,8 a 1,8 no espelho (as duas somadas); com a GPU, até 2,3 e até 5,1 no espelho. Pé: maior passo 1,01 u. Pano: 0 cruzamentos em 4.500 quadros.
