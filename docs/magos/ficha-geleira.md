# Ficha: Geleira, o Monge Feiticeiro do Gelo (`geleira`, prefixo `glr`, motor 4.5)

Variante feiticeira do Monge do Gelo (`ice`), pedida em 5/12/2026 ("uma variante para cada [monge], que use realmente o
elemento como monge feiticeiro"). Escrita pelo construtor antes da obra, sem esperar aprovação (plano
`docs/plano-monges-feiticeiros.md`).

## Conceito

O mesmo velho do pátio do Templo Nevado, numa outra disciplina: largou a pá e pegou o **Espelho de Geada**, um disco de
gelo polido num aro de bronze com cabo de bambu enrolado em cordão cobalto. Ele não trabalha a neve: ele a conjura.
Ergue lâminas de gelo espelhado no palco e dispara raios de frio que ricocheteiam nelas, cada vez mais frios.

## Visual (reconhecível como o `ice`)

Fica igual: o mais baixo da Ordem, corcunda, rosto enrugado de bochechas vermelhas, sobrancelhas de geada, gorro alto de
pele de iaque com orelheiras, cordões e borlas e os quatro pingentes, túnica marrom-iaque cruzada, mangas presas por
faixas, faixa branco-gelo de borda cobalto, manto curto com borda de pele, mala com física, pernas enfaixadas,
sandálias de palha, selo 冰 nas costas, hálito de vapor.

O que o distingue à primeira vista (peças de feiticeiro):
- **Espelho de Geada** na mão da frente (arma do rig `spear`, `spearLen 52`): disco de gelo com reflexo, aro de bronze
  com seis cravos de geada, cabo de bambu enrolado, borla cobalto em corda física. Acende (runa hexagonal) ao conjurar.
- **Dois talismãs de papel** pendurados atrás do gorro (cordas físicas), com 冰 e 鏡 a tinta e o carimbo vermelho.
- **Runas de geada** nos antebraços, que acendem ao conjurar; a mão de trás faz o **mudra** (dois dedos) nos feitiços.
- **Aura de cristais**: seis cristais hexagonais em órbita (`OrbitSwarm`), que aceleram e brilham ao conjurar.
- A mala vira contas de cristal com um espelhinho de guru.

## Mecânica: Espelhos de Geada (simulação, determinística e simétrica)

- **Espelhos** (`F.glrEsp`, até 3): lâminas de gelo espelhado de pé no chão (altura 160). Duram 480 quadros; o 4º
  estoura o mais velho. **↓ + especial** ergue um **atrás do rival** (110 além dele, entre 200 e 760 do monge);
  a direção segurada no quadro 9 escolhe o **ângulo**: nada (ou ↓) **reto**, → **baixo**, ↑ **alto**.
  Segurando **←** no quadro 9 ele ergue o **Espelho Diante** (a **lente**, um aro oco de cobalto num pé de gelo, contra a
  lâmina branca facetada do espelho; no HUD, um anel): 140 à frente do monge, entre os dois (com
  uma lente já de pé e o rival a mais de 150 além dela, a nova nasce 110 adiante, em fila). O raio do monge que vem do
  lado dele **atravessa a lente e esfria +1** (uma vez por lente); o que chega pela face reflete como num espelho reto.
  **← + especial** ergue um **atrás do monge** (95) e dispara um raio para trás, nele.
- **Raios de frio** (`PROJ.glrRaio`: especial, ← especial e especial no ar; os combos não disparam raio) refletem nos
  espelhos do monge, dos dois lados. Reto devolve na mesma altura; baixo devolve a 45° para o chão (onde bate nasce uma **Lança do
  Chão**, que lança); alto devolve a 45° para o alto (anti-aéreo). Cada reflexão dá **+1 Frio** (até 3) e +140 de
  velocidade. Até 2 raios ao mesmo tempo; vida de 140 quadros; **no máximo 4 reflexões** por raio (na 5ª o raio se
  gasta no espelho, com estalo e sem som repetido). Só o raio do próprio monge reflete e faz Lança do Chão: o raio que o
  rival refletiu (o `magnus`) passa reto.
- **Frio** no acerto: 0 → 30 de dano; 1 → 38 e Lento (pernas a 75% por 60 quadros); 2 → 46 e Lento (60% por 90);
  3 → 54 e **Cristaliza**: o rival fica preso num cristal de geada no lugar (70 quadros, estado `frozen`; o golpe que
  quebra leva o ×1,3 do motor; o cristal não mexe no limite de malabarismo). A geada **acumula**: o Frio que ficou nas
  pernas fica 240 quadros (ou o Lento, se for mais longo) e soma no próximo acerto (1 + 1 + 1 = 3, 1 + 2 = 3). Depois do cristal, **degelo**: 300 quadros sem cristalizar (o raio de Frio 3 dá Lento).
  Na guarda: desgaste 12/22/32/42 e lasca 3/4/5/6. As Lanças do Chão e as estalactites deixam Frio 1.
- **Os espelhos seguram projéteis do rival** (o projétil some, o espelho racha) e **racham com os golpes do rival**
  (1 racha por golpe; golpe grande, 2). Três rachas e ele estilhaça. Os golpes do monge passam por eles; corpos também.
- Diferente do `ice` (pá, neve, bloco que desliza), do `shen` (pilares são paredes de corpo), do `pulsar` (feixes que
  giram nela), do `magnus` (rebate o projétil do rival) e do `dormam` (fendas que ecoam a chama).

## Golpes (49)

| grupo | golpes |
|---|---|
| base | `L1` Toque de Geada 32 · `L2` Lasca do Espelho 34 · `H` Lâmina de Geada 70 · `HF` Lança de Gelo 72 (parede) · `HU` Pingente Invertido 58 (lança) · `K` Sandália de Geada 50 · `KD` Rasteira de Geada 50 (derruba) · `JL` Gota Fria · `JK` Sandália no Ar · `JH` Estilhaço do Céu |
| direções | `LF` Passo de Geada · `LU` Agulha de Gelo · `LD` Geada Rasteira (baixo) · `LB` Couraça de Geada (armadura 2–9) · `KF` Joelho de Granizo · `KU` Chute do Pingente · `KB` Coice de Geada · `JLD` Palma Descendente · `JHD` Martelo de Gelo · `JKD` Pisão de Granizo |
| especiais | `SN` Raio de Frio · `SF` Lanças do Chão (três lanças em fila) · `SD` Espelho de Geada · `SU` Flor de Gelo (anti-aéreo, invulnerável 1–6) · `SB` Espelho às Costas · `HD` Chuva de Estalactites · `HB` Abraço da Nevasca (agarrão, troca de lado e Lento) · `JS` Raio Cadente (diagonal) · `JSD` Iceberg |
| etapas 2 | `LF2` `LD2` `LU2` `LB2` `K2` `KF2` `KD2` `KU2` `KB2` |
| combos | `LC` Três Reflexos · `LCF` Caminho de Gelo · `LCD` Lanças em Fila · `LCU` Céu de Estalactites · `LCB` Passo pelo Espelho · `KC` Nevasca de Chutes · `KCF` Avalanche · `KCD` Raízes de Gelo · `KCU` Pilar de Gelo · `KCB` Espelho Partido |

## Dez combos fluidos (leve 110–135, chute 125–150)

- `LC` Três Reflexos: três clarões do espelho e um feixe curto à queima-roupa (um golpe de corpo, não um `glrRaio`).
- `LCF` Caminho de Gelo: congela o chão e desliza levando o rival; a lança de gelo o arremessa na parede.
- `LCD` Lanças em Fila: três lanças nascem sob o rival, uma atrás da outra; um bloco de gelo cai e o quica.
- `LCU` Céu de Estalactites: um pilar o lança; a geada o segura no alto e três estalactites o cravam no chão.
- `LCB` Passo pelo Espelho: um espelho de passagem (só efeito, não conta nos 3), some nele e sai do outro lado; os
  cacos mandam embora.
- `KC` Nevasca de Chutes: cinco chutes dentro do redemoinho de neve e o giro final.
- `KCF` Avalanche: surfa numa onda de gelo que cresce: três joelhadas e o salto com a onda quebrando.
- `KCD` Raízes de Gelo: raízes de gelo prendem as pernas do rival; o calcanhar de cima as estilhaça.
- `KCU` Pilar de Gelo: um pilar cresce sob o monge e o leva ao alto; o pisão desce do topo.
- `KCB` Espelho Partido: cacos de espelho orbitam o rival e o coice girado os estoura.

## Supremo: Flor dos Mil Espelhos (`CINE.glrFlor`, 300 quadros, 280)

Ergue o espelho; os talismãs acendem e o tempo para. Seis espelhos sobem em anel em volta do rival; um raio só
ricocheteia entre eles num hexagrama e passa seis vezes pelo rival (16+18+20+22+24+26), cada vez mais branco. Os
espelhos fecham como pétalas numa flor de gelo (30). Silêncio: o velho bafeja no espelho de mão, limpa na manga, vira o
reflexo da luz para a flor, e ela estilhaça (114). Abertura 10. Total 280.

## IA

`glrAiHook` e `glrAiEspelhos`: de longe a IA ergue primeiro a **lente** entre os dois, uma segunda lente se o rival
continua longe dela e, com lente de pé, o espelho atrás do rival (alto em 30% das vezes); com espelho atrás do rival,
o Espelho às Costas. Só dispara o raio com lente ou espelho de pé, e dispara de novo (45%) enquanto a geada está nas
pernas do rival. Lanças do chão a média distância, estalactites de longe, anti-aéreo Flor de Gelo, supremo só em quem está
cristalizado ou preso. Rival cristalizado: corre e emenda. Plano `poke` (alcance 175, distância 260); o `HU` fica fora
das rotas.
Medido (N = 6, sementes 1301 e 4242): mecânica em 99% das partidas; raio esfriado (Frio 1+) acertando em 48–54%;
cristal em 22–26%; reflexão em 26–36%.

## Vida

**900** (o `ice` tem 880). Equilíbrio N = 6 contra o elenco todo: nível 4, 49,7% e 52,6%; nível 8, 49,8% e 49,7%
(sementes 1301 e 4242).

## Mudanças na obra (5/12/2026)

- Vida 1000 nesta etapa (depois 900, ver abaixo), andar 252, corrida 620, dash 940; golpes de base com o gelo conjurado mais longo (o toque, a lasca, o
  passo, a geada rasteira, a couraça, a lâmina, a lança, a rasteira, o joelho, o chute do pingente e o pingente
  invertido). Com os números do `ice` copiados, a IA ganhava 24% no nível 4 e 11% no 8 (o próprio `ice` dá 16% no 8
  neste mesmo molde).
- **O `HU` saiu das rotas da IA** (a rota com superpulo errava e o nível 8 caía de 52% para 17%).
- **A geada acumula** e as **Lanças do Chão** (base 22 + 8 por Frio) e as **estalactites** deixam Frio 1: sem isso o
  cristal quase não aparecia na IA (0,01 por partida); agora 0,07 a 0,11.
- Os combos só PEDEM onde o rival fica e o gerente aplica em `projStep` (simetria: escrito no passo do monge, a altura
  do rival saía diferente nos dois slots).

## Mudanças depois da revisão (6/12/2026)

- `L2` empurra reto (`kb [230, 0]`) e `LF2` alcança mais (`[24, -150, 170, 90]`): os dez combos fluidos entram inteiros,
  todos os golpes, contra `tide`, `koi` e `kane` (o teste agora exige isso).
- Teto de 4 reflexões por raio e som de reflexo com intervalo mínimo (dois espelhos de frente não seguram mais o raio).
- Lança do Chão só do raio do próprio monge; o cristal não zera mais o malabarismo.
- **Espelho Diante** (lente) e geada que fica 240 quadros: o Frio sobe na luta de verdade (antes o cristal saía em
  poucas partidas). Com isso a vida voltou de 1000 para **900** (com 1000: 61% e 63%).
- Cordas inextensíveis (1,04× no máximo) depois dos empurrões, com reinício quando a raiz salta; o pano é medido de
  novo a cada passo (nenhum quadro acima de 1,15×); o manto parado cai como o do `ice`.
- Supremo: câmera abre no fim (o velho e a flor inteiros), reverência no 284; raio de Frio 0 com borda escura.
