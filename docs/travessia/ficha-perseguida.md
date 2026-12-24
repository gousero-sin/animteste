# Perseguida, a Feiticeira do Perfume

[Travessia](plano.md) · ficha de projeto 3/7 · MoveGo 5.0 · metas de protótipo.

## 1. Identidade

`perseguida` · `psg` / `PSG_` · PERSEGUIDA · 香 · SOMBRAS (`sombras`) · Telhados da Cidade Proibida
(`telhados`) · `zoner`.

Quando a perseguição começa, ela decide a distância. O perfume de três notas anuncia que o próximo
Convite pode trazer o rival até ela. Recuar para preparar outro beijo ou gastar as pétalas agora é a
escolha da feiticeira. O adversário ainda decide quando avançar, saltar e defender.

| Vida | Peso | Escala | Andar frente / trás | Corrida | Impulso vertical | Saltos | Gravidade |
|---:|---:|---:|---:|---:|---:|---:|---:|
| 930 | 0,90 | 1,00 | 245 / 215 | 565 | 1310 (segundo 1080) | 2 (decisão 16) | 3400 |

Velocidades em u/s e gravidade em u/s². Pouca vida, bons passos para trás e espaço para o adversário
punir uma tentativa de aproximação precipitada.

## 2. Leitura visual, som e HUD

Vestido ameixa `#582044` com barra recortada, véu de seda `#A94C76`, joias de âmbar `#FFB74A` e perfume
verde-claro `#9FF2C8`. O véu preso aos pulsos acompanha o recuo, deixando rosto, mãos e pés legíveis.
Pingentes de três contas com física balançam na cintura. A névoa segue a mão em curvas finas e se desfaz
antes da próxima troca de golpes. O corpo nunca desaparece atrás do efeito.

Uma flor junto ao ombro do alvo recebe pétalas em posições fixas. A HUD do dono repete as três casas e
um aro de expiração. Uma nota de vidro por pétala, acorde na terceira e inspiração de 16 quadros no
Convite. Durante o preparo, uma seta de perfume aponta para a origem do puxão. Em espelho, usar dois
contornos e manter a flor de cada alvo vinculada ao dono correto.

## 3. Mecânica — Três Notas

1. Iniciar todo round sem pétalas. Cada `SN` confirmado e cada final de combo `LC*` ou `KC*` confirmado
   vale uma pétala por execução, até três. Uma ação com vários impactos dá no máximo uma. A cada aplicação,
   inclusive com três, renovar a duração conjunta para 240 quadros vivos. Ao expirar, caem todas.
2. Guardar carga, duração e identidade da ação no dono. Para o beijo, levar um identificador no projétil,
   pois a feiticeira pode estar em outra animação no contato. Exigir acerto próprio no rival original.
   Guarda, armadura, aparo, absorção, projétil refletido e acerto em objeto não marcam. Conceder apenas
   em confirmação positiva. A absorção pode encerrar `applyContact` antes de `onContact`.
3. `SD` com menos de três dá uma nuvem rasteira de alcance 105 u que preserva as pétalas e não as renova.
   Com três, gastar tudo no início e travar a variante. Após 16 quadros de preparo visível, um pulso
   bloqueável de alcance horizontal 360 u dura dois quadros e acerta uma vez. Interromper, bloquear ou
   saltar faz perder a tentativa. A nuvem e o pulso têm alvo inicial de 24 de dano e 16 quadros de
   atordoamento base. Não aumentar o atordoamento pela carga. O Convite não cria pétalas.
4. O pulso forte precisa de alvo no chão. Um salto com pés fora do piso escapa do puxão. Não aplicar
   `pullTo` a alvo aéreo ou em `juggle`, nem usar lançamento ou derrubada no pulso. Na guarda, nenhuma
   aproximação extra. Em acerto no chão, mirar distância de 110 u com teto de 250 u de aproximação.
   Dentro de 110 u, o efeito não deve empurrar, puxar ou atravessar. A feiticeira permanece no lugar.
5. Em `src/engine/combat.js`, `doHit` converte `pullTo` em velocidade inicial e trata `juggle` de forma
   diferente. Não há garantia de posição final. Usar colisão rasteira e uma cópia local do contato,
   condicionada ao estado de chão. Testar parada em piso plano, ambos imóveis, sem comandos posteriores
   nem regra de palco. Para distâncias iniciais de 160, 240 e 360 u, aceitar distância final entre 95 e
   125 u quando cessar o movimento, no máximo 250 u aproximadas, sem trocar o lado. A 90 e 110 u,
   aceitar no máximo 2 u de deslocamento extra frente ao controle sem puxão. Com ação do rival, validar
   o impulso inicial e os limites, sem corrigir depois a posição à força.

**Resposta.** Bloquear o beijo impede a carga. Quando a terceira nota soar, afastar-se, interromper o
preparo, bloquear ou saltar sobre o Convite. A atração breve mantém a direção dos comandos. A Raposa
já oferece duplicatas, trocas e um selo de tontura de 50 quadros. O Carcereiro já tem vínculo contínuo.
Aqui o gasto compra uma única aproximação contestável.

## 4. Especiais e supremo

| Comando | Nome | Função |
|---|---|---|
| `SN` | Beijo ao Vento | Beijo lento, bloqueável e refletível que aplica uma pétala se acertar. |
| `SF` | Fio de Seda | Estica o véu em linha e toca a distância média sem consumir perfume. |
| `SD` | Convite | Nuvem curta ou, com três pétalas, pulso que aproxima um alvo no chão. |
| `SU` | Véu Ascendente | Ergue o tecido em arco sobre a cabeça para deter quem salta. |
| `SB` | Passo Velado | Recua à vista de todos e chicoteia a borda abandonada pelo corpo. |
| `HD` | Barra de Cetim | Varre rente ao chão e derruba quem tenta persegui-la a pé. |
| `HB` | Fecho de Âmbar | Golpe curto das duas joias que empurra o rival para longe. |
| `JS` | Pétala de Papel | Abre o véu no ar para disputar cruzamentos sem gerar carga. |
| `JSD` | Chuva de Essência | Desce em diagonal com o calcanhar, espalhando uma cauda de perfume. |
| `X` | Jardim ao Luar | Um giro confirmado do véu abre uma passagem entre três jardins. |

**Cinemática de `X`.** Meta de 264 de dano total, sem exigir nem consumir pétalas. Três arcos de seda
se abrem sobre os telhados. Em cada um, uma nota de vidro marca a passagem da feiticeira. Ela fecha
os pulsos, o jardim vira um único frasco e o estalo da tampa devolve os dois ao palco. Congelar a duração
da carga durante a cena. O frasco pertence à apresentação e não gera item.

## 5. Coreografia das dez sequências

| Final | Ideia de três tempos |
|---|---|
| `LC` | **Pulso de Vidro** · palma, toque de joia e estalo do punho contra o peito. |
| `LCF` | **Corredor de Seda** · desenrola o tecido, passa por dentro e desfere uma ombrada. |
| `LCD` | **Flores no Piso** · mão na cintura, joelho dobrado e chicotada baixa com o véu. |
| `LCU` | **Aroma Alto** · pulso sob o queixo, cotovelo e tecido que abre como leque. |
| `LCB` | **Despedida** · cede um passo, recolhe o braço e sopra uma flor de perto. |
| `KC` | **Três Valsas** · ponta de pé, joelho e meia-volta de calcanhar. |
| `KCF` | **Passarela** · dois passos cruzados e chute longo saindo da fenda do vestido. |
| `KCD` | **Renda no Chão** · toca dois tornozelos e fecha a tesoura de pernas rente ao piso. |
| `KCU` | **Pétala Aberta** · subida de joelho, giro e chute ascendente com o vestido em arco. |
| `KCB` | **Último Rastro** · retira o pé, roda sobre o apoio e deixa um coice entre os véus. |

## 6. IA e aceite individual

Buscar `SN` a média distância, variar com aproximação para fechar os combos e usar Convite quando o
rival estiver no chão, longe o bastante e dentro de 360 u. Medir cargas completas, Convites fortes
tentados e aproximações confirmadas. A tentativa da versão forte conta como uso da mecânica.

- [ ] Exercitar 0/1/2/3 pétalas, renovação e expiração, múltiplos impactos, dois beijos em trânsito,
  absorção, reflexão, invulnerabilidade e interrupção antes do pulso. Uma nuvem comum não marca.
- [ ] Medir as distâncias da etapa 5, limite 360/361 entre raízes, alvo pulando, alvo em `juggle`, guarda, canto e
  cruzamento durante o preparo. Não inverter a entrada de nenhum jogador.
- [ ] Espelhar com duas feiticeiras em cargas distintas. Clonar com o beijo em voo e com o Convite pago.
  Confirmar ausência de carga, flores, alvo e marcas de ação na troca de round.
- [ ] Conferir o aviso do pulso sem som, o véu e as flores nos dois enquadramentos. Aplicar os
  [critérios comuns](plano.md#6-critérios-para-encerrar-cada-entrega).

## 7. Matriz e decisões da implementação

Tempos em quadros (preparo/ativo/recuperação). Alcance medido da raiz até a ponta da caixa (u). Reação: atordoamento
no acerto e o que acontece com o rival. Custo: barra ou pétalas. Todos os golpes no chão aceitam o supremo (`X`) no
cancelamento quando conectam.

### 7.1 Base no chão e aéreos (13)

| Id | Nome | Tempos | Dano | Alcance | Reação | Cancela em | Custo | Função |
|---|---|---|---:|---:|---|---|---|---|
| `L1` | Palma de Seda | 5/3/11 | 34 | 125 | médio, 17 | `L2 K HF HU S` | — | abertura rápida, abre a sequência do leve |
| `L2` | Toque de Âmbar | 6/3/13 | 32 | 120 | médio, 20 | `H HF HU K S` | — | etapa 2 (a joia do pulso de trás) |
| `H` | Leque de Véu | 13/4/19 | 76 | 170 | médio, 26, empurra 460 | `S` | — | pesado de alcance: o véu abre em leque |
| `HF` | Passo de Cetim | 14/5/19 | 72 | 150 + avanço 70 | médio, 28, empurra 620 | `S` | — | avanço com o ombro e o véu |
| `HU` | Fonte de Perfume | 11/5/20 | 62 | 125, alto | lança | `S`, superpulo | — | lançador e antiaéreo |
| `K` | Ponta de Sapatilha | 8/4/13 | 50 | 140 | médio, 19 | `H HF HU S` | — | chute de abertura |
| `KD` | Rasteira de Barra | 9/5/16 | 48 | 150, baixo | derruba | `S` | — | rasteira com a barra do vestido |
| `JL` | Pulso no Ar | 5/4/10 | 32 | 110, alto | 18 | `JK JH JS` | — | aéreo rápido |
| `JK` | Joelho de Seda | 6/5/11 | 44 | 100, alto | 20 | `JH JS` | — | cruzamento |
| `JH` | Véu Descendente | 9/6/13 | 60 | 150, alto | 22; no ar quica no chão | — | — | aéreo pesado |
| `JLD` | Gota de Essência | 6/4/12 | 36 | 100, alto | 18 | `JK JH JS` | — | palma para baixo |
| `JKD` | Salto de Pluma | 7/6/12 | 48 | 120, alto | 20 | `JH JS` | — | chute em diagonal |
| `JHD` | Cascata de Cetim | 10/6/14 | 62 | 160, alto | 22; no ar quica no chão | — | — | o véu desce como cascata |

### 7.2 Especiais e supremo (10)

| Id | Nome | Tempos | Dano | Alcance | Reação | Cancela em | Custo | Função |
|---|---|---|---:|---:|---|---|---|---|
| `SN` | Beijo ao Vento | 14/2/18 | 38 | projétil a 400 u/s, vida 110 | médio, 22 | — | — | beijo lento, bloqueável e refletível; acerto próprio confirmado dá 1 pétala; no máximo 2 em voo |
| `SF` | Fio de Seda | 12/4/18 | 58 | 250 | médio, 24, empurra 300 | `X` | — | o véu em linha; não mexe nas pétalas |
| `SD` | Convite (nuvem) | 12/4/16 | 24 | 105, baixo | 16 | — | menos de 3 pétalas | nuvem rasteira; preserva e não renova as pétalas |
| `SU` | Véu Ascendente | 8/6/20 | 64 | 130, alto | lança | `X` | — | arco acima da cabeça contra quem salta |
| `SB` | Passo Velado | 12/4/16 | 54 | recua 90 e acerta de 60 a 190 à frente | médio, 24 | `X` | — | recua e chicoteia a borda abandonada |
| `HD` | Barra de Cetim | 12/6/20 | 62 | 190, baixo | derruba | `X` | — | varre rente ao chão |
| `HB` | Fecho de Âmbar | 10/4/18 | 66 | 120 | empurra 820, parede | `X` | — | as duas joias; empurra para longe |
| `JS` | Pétala de Papel | 6/8/12 | 46 | 110 em volta, alto | 20 | — | — | abre o véu no ar, disputa cruzamentos; não gera carga |
| `JSD` | Chuva de Essência | 8/14/10 | 58 | mergulho em diagonal | 22; no ar quica no chão | — | — | calcanhar com cauda de perfume; termina no pouso |
| `X` | Jardim ao Luar | 14/6/24 + cena de 240 | 264 | 200 | cinemática | — | 100 de barra | 12 na abertura, três arcos de 44, 120 no estalo da tampa; não exige nem gasta pétalas |

### 7.3 Direcionais (7)

| Id | Nome | Tempos | Dano | Alcance | Reação | Cancela em | Custo | Função |
|---|---|---|---:|---:|---|---|---|---|
| `LF` | Passo de Leque | 7/3/13 | 34 | 130 + avanço 50 | médio, 18 | `LF2 K H S` | — | leve que avança |
| `LU` | Pulso Erguido | 6/4/14 | 32 | 115, alto | 18 | `LU2 K HU S` | — | antiaéreo leve |
| `LD` | Mão Rasteira | 6/3/12 | 30 | 120, baixo | 17 | `LD2 KD S` | — | leve baixo |
| `LB` | Recuo de Seda | 7/3/14 | 32 | 115, recua 30 | 18 | `LB2 K S` | — | leve que cede espaço |
| `KF` | Passo Longo | 10/4/14 | 52 | 150 + avanço 60 | médio, 20 | `KF2 H HF S` | — | chute que avança |
| `KU` | Chute em Leque | 9/5/16 | 50 | 130, alto | 20 | `KU2 HU S` | — | antiaéreo de chute |
| `KB` | Coice de Seda | 10/4/15 | 54 | 140 | médio, 21 | `KB2 H S` | — | meia-volta e coice |

### 7.4 Sequências (19)

| Id | Nome | Tempos | Dano | Reação final | Função |
|---|---|---|---:|---|---|
| `LF2` | Segundo Leque | 6/3/14 | 30 | 20 | etapa 2 → |
| `LD2` | Raiz de Jasmim | 6/3/14 | 28 | 20, baixo | etapa 2 ↓ |
| `LU2` | Haste Erguida | 6/4/14 | 30 | 20 | etapa 2 ↑ |
| `LB2` | Volta de Seda | 6/3/14 | 30 | 20 | etapa 2 ← |
| `K2` | Segunda Valsa | 7/4/14 | 40 | 21 | etapa 2 do chute |
| `KF2` | Passo Cruzado | 7/4/14 | 40 | 21 | etapa 2 → |
| `KD2` | Tornozelo de Renda | 7/4/14 | 38 | 21, baixo | etapa 2 ↓ |
| `KU2` | Joelho em Leque | 7/4/15 | 40 | 21 | etapa 2 ↑ |
| `KB2` | Meia-Volta | 7/4/15 | 42 | 21 | etapa 2 ← |
| `LC` | Pulso de Vidro | 3/34/20 | 30+30+56 = 116 | empurra 700 | palma, toque de joia, estalo do punho no peito |
| `LCF` | Corredor de Seda | 3/36/22 | 26+28+64 = 118 | parede | desenrola o tecido, passa por dentro, ombrada |
| `LCD` | Flores no Piso | 3/36/22 | 28+30+60 = 118 | quique no chão | mão na cintura, joelho dobrado, chicotada baixa com o véu |
| `LCU` | Aroma Alto | 3/36/24 | 28+30+62 = 120 | lança para cima | pulso sob o queixo, cotovelo, tecido em leque |
| `LCB` | Despedida | 3/38/22 | 28+28+60 = 116 | rival do outro lado, empurra 760 | cede um passo, recolhe o braço, passa e sopra uma flor de perto |
| `KC` | Três Valsas | 3/36/22 | 36+40+62 = 138 | empurra 720 | ponta de pé, joelho, meia-volta de calcanhar |
| `KCF` | Passarela | 3/38/22 | 36+38+64 = 138 | parede | dois passos cruzados, chute longo da fenda do vestido |
| `KCD` | Renda no Chão | 3/36/22 | 34+36+66 = 136 | derruba | toca os dois tornozelos, tesoura rente ao piso |
| `KCU` | Pétala Aberta | 3/38/24 | 38+40+62 = 140 | lança para cima | joelho, giro, chute ascendente com o vestido em arco |
| `KCB` | Último Rastro | 3/40/22 | 36+38+64 = 138 | rival do outro lado, empurra 780 | retira o pé, roda no apoio por trás do rival, coice entre os véus |

Os dez combos fluidos dão 1 pétala por execução, no primeiro acerto confirmado (nunca dois, mesmo com vários
impactos). A carga só nasce de `SN` e dos combos fluidos.

### 7.5 Auxiliares (fora da contagem)

| Id | Nome | Tempos | Dano | Alcance | Reação | Cancela em | Custo | Função |
|---|---|---|---:|---:|---|---|---|---|
| `SD~P` | Convite (pulso) | 16/2/14 | 24 | 360 entre raízes, só à frente | médio, 16; no chão, aproximação até 110 u (teto 250) | `L1 LF K KF H HF` | as 3 pétalas, gastas no quadro 0 | a variante oculta travada no início do `SD` com 3 pétalas; o pulso é resolvido pelo gerente |
| `PROJ.psgBeijo` | o beijo | — | 38 | 400 u/s | médio, 22 | — | — | leva o quadro da ação (`act`) e o slot de origem (`from`) |
| `PROJ.psgMestre` | gerente | — | — | — | — | — | — | um por partida; conta os 240 quadros vivos e resolve os pulsos dos dois slots |

Sem respostas automáticas (nada de contra-golpe próprio).

### 7.6 Decisões

1. **Gerente sem corpo** (`PROJ.psgMestre`, molde do `yngMestre`): sólido, em x = 1e6, dono = o rival, criado no
   `onTick` se faltar e posto no começo da lista. Anda em `projStep` (só em quadros vivos: nada no impacto, no
   supremo nem na cena), e por isso conta os 240 quadros vivos da carga. Motivo: os dois lutadores já deram o passo
   quando ele avalia o pulso, então o espelho dá o mesmo resultado nos dois slots. Medida: testes de espelho e de
   duas feiticeiras.
2. **Pulso sem projétil**: o gerente avalia as duas feiticeiras primeiro e só depois aplica (como a troca do
   `combatStep`), com `applyContact(M, A, D, golpe, p, null)`. Com `P` nulo o golpe é tratado como corpo a corpo
   (aparo atordoa a feiticeira, contra-golpe vale), e o `absorbHit` de quem tem barreira recebe um contato normal.
   O gerente confere antes: a dona em `SD~P` da mesma ação, quadro ativo, alvo à frente (lado travado no início),
   no máximo 360 u entre raízes, alvo no chão (y ≥ −2, fora de `juggle`/`air`/`airRecover`/`airdash`/`wall`),
   vulnerável e sem a marca de já ter conectado. Medida: limite 360/361, salto, `juggle`, invulnerabilidade.
3. **Aproximação exata**: no `onHit` do pulso (só depois do `doHit`), com o alvo em `hitstun`: d = min(distância − 110,
   250). Se d ≤ 0, vx = 0 (igual ao controle). Senão, a velocidade sai de uma bisseção determinística que simula o
   atrito real quadro a quadro: 2550/s² durante `stunT` quadros e 3400/s² depois, no neutro. O golpe leva
   `pullTo: 110` para os outros kits o tratarem como puxão; `kb` [0, 0], sem `kd`, sem lançamento; a feiticeira fica
   parada (`vel` 0). Erros medidos estão em `out/travessia/perseguida/medidas.md`.
4. **Pétala só na confirmação positiva**: o beijo leva `act` (o `mvAt` do `SN`) e `from` (o slot de origem) e só dá a
   pétala no `onContact` do projétil com `r === 'hit'`, `P.owner === from` e o defensor sendo o rival original. Os
   combos fluidos usam o `onHit` do acerto (que só roda depois do `doHit`), com a lista das últimas ações premiadas
   (`F.psgActs`) para não marcar duas vezes. Guarda, armadura, aparo, absorção, reflexão e objeto não chegam ao
   `doHit`, então não marcam.
5. **Variante travada**: o `onStart` do `SD` com 3 pétalas gasta as três e grava a intenção; o `afterState` troca
   uma vez por ação para `SD~P` (guarda `F.psgSwapAt === F.mvAt`). O objeto de golpe compartilhado nunca é editado.
6. **Estado por round**: `psgInit` zera tudo que começa com `psg` quando `M.round` muda (pétalas, duração, ações
   premiadas, marca do pulso, alvo). O desenho das flores lê só o estado do dono.
7. **Aviso sem som**: durante os 16 quadros de preparo, o desenho do gerente (por cima dos dois lutadores) traça a
   seta de perfume do pé do alvo até a feiticeira e o aro de 360 u no chão; a seta enche conforme o preparo.
8. **`LU` e `LB` alcançam o que a tabela pede** (15/12/2026): o `LU` media 64 u e o `LB` 86 u (o recuo vinha antes
   do golpe), e as sequências ↑ e ← falhavam em `tools/strings.mjs` (110 u) e em `tools/teclado.mjs` (100 u). A pose
   `psgRaise` passou a erguer a palma para a frente e para cima, com avanço curto (`vel` 320 de 2 a 7); o `LB` avança
   um passo, acerta e só então recua (`vel` −620 de 10 a 16, deslocamento final −31 u, o "recua 30"); a pose
   `psgUpper2` do `LU2` abre o braço de trás à frente. Medido: `LU` 118 u, `LB` 112 u, `LU2` 92 u; `strings` e
   `teclado` 10/10. Dano e tempos sem mudança. (A frase original dizia também "reações sem mudança", o que não era
   verdade: nessa rodada tinham subido empurrões, atordoamentos e cancelamentos. A decisão 11 os devolve à tabela.)
9. **IA sem o cérebro (nível ≤ 4)**: o plano `zoner` do estilo recua e espera demais e o nível 4 ficava em 30% (e o
   Convite forte em 43% das partidas). No `aiHook`, só com `AI.cfg.iq` = 0: perto (≤ 160 u) e com o rival no chão e
   fora de ataque, começa uma das sequências (`lowCombo` 0,10 por quadro livre); a 240–560 u anda à frente
   (`lowWalk` 0,08); o beijo sai 1,8× mais (`lowKiss`). Do nível 5 em diante nada muda. Medido: nível 4 50,4% e 49,7%
   (sementes 300 e 911), Convite forte em 59,5% e 63,3% das partidas; nível 8 48,2% e 47,5%.
10. **Antiaéreos medidos na horizontal**: `HU` 94 u, `KU` 97 u e `SU` 115 u pelo `moveReach` (raiz a raiz, na
    horizontal); a tabela dá o alcance da caixa alta (125/130/130), que sobe em diagonal. Não é falha: os três acertam
    colado e a 110 u (testes de cada golpe e `sim.test` "corpo a corpo").
11. **Reações de volta à tabela** (revisão de 15/12/2026): `SF` empurra 300 (estava 420); `JS` atordoa 20 (22);
    `LU` 18, `KU` 20, `KB` 21 (estavam 20, 22, 22); as etapas 2 de chute (`K2`, `KF2`, `KD2`, `KU2`, `KB2`) 21 (22);
    finais `LC` 700, `KC` 720, `LCB` 760 e `KCB` 780, os dois de trás sem quique de parede (estavam 760, 800, 900 e
    920 com parede); os cancelamentos de `LF` (`LF2 K H S`), `LU` (`LU2 K HU S`), `LB`, `LD` e `KU` voltam aos da
    coluna (saíram `HF`, `HU` e `H` a mais). O supremo `X` cancela de tudo, como manda o guia, e segue em todos.
    O `LU` e o `LU2` deixam de erguer o rival no chão (o empurrão vertical −320/−260 não está na tabela, que dá só o
    atordoamento): o rival saltava 15 u, caía derrubado no quadro 23 e a ↑ J ×3 falhava no teclado a 220 ms. No ar
    seguem lançando (antiaéreo). Medido em simulação: ↑ J ×3 fecha com 7 a 20 quadros entre os toques, como a J ×3.
12. **Alcances ajustados à tabela** (revisão): o avanço (`vel`) e a folga das peças (`pad`), ou a caixa quando o golpe
    é de caixa, foram acertados até o `moveReach` bater com a coluna: `L1` 125, `H` 170 (caixa do véu 156 → 129),
    `HF` 222 (150 + 70), `KD` 150, `LF` 179 (130 + 50), `KF` 208 (150 + 60), `KB` 141, `HB` 119 (o avanço do
    golpe curto caiu de 260 para 60), `HD` 191, `SF` 250 (caixa 230 → 216, o fio desenhado acompanha) e `X` 200
    (caixa 300 → 230). `LU` 118 e `LB` 112 seguem fechando as sequências (decisão 8).
13. **Coreografias da tabela 5 com poses próprias** (revisão): `LCF` desenrola o tecido (`psgUnroll`), passa por
    dentro (`psgInside`) e fecha na ombrada (`psgShoulder`); `LCU` pulso sob o queixo (`psgChin`), cotovelo
    (`psgElbow`) e o leque acima da cabeça (`psgAromaFan`); `LCB` cede um passo (`psgCede`), recolhe o braço
    (`psgRecall`), salta por cima (`psgLeap`) e sopra a flor de perto (`psgBlow`, efeito `psgBlowFx`); `KC` ponta de
    pé, joelho (`psgWaltzKnee`) e meia-volta de calcanhar (`psgHeelSpin`); `KCD` toca os dois tornozelos
    (`psgAnkleA/B`) e fecha a tesoura rente ao piso (`psgScissor`, golpe baixo, `psgScissorFx`); `KCB` retira o pé
    (`psgFlick`, `psgWithdraw`), roda baixa no apoio por trás do rival (`psgPivot`, salto de 36 u em vez do de 200 do
    `LCB`, os miolos não se repetem mais) e o coice entre os véus (`psgVeilBuck`, `psgBuckFx`). Nenhum final usa mais
    a pose de outro golpe.
14. **Troca de lado no canto** (revisão): com o rival encostado na parede, `LCB` e `KCB` não têm onde pousar atrás
    dele. Agora ela pousa rente à parede e traz o rival para dentro durante o salto (o rival anda junto, preso), e os
    dois trocam de lado como no meio da tela. Os campos do salto (`psgVf`, `psgVx0`, `psgVtx`, `psgVo0`, `psgVox`) e
    `psgShare` voltam ao início em cada round no `psgInit`.
15. **Supremo: ela atravessa os três jardins** (revisão): os três portões de lua ficam de pé no telhado (raios 118,
    140 e 118, o aro assentado no chão; cabem no quadro em paisagem e em retrato, onde só as laterais dos portões de
    fora passam da borda). O primeiro fica do lado dela, o do meio sob o rival flutuando e o último do outro lado.
    Ela anda em procissão de um a outro, cada arco sai quando ela atravessa o seu portão; no terceiro vira o corpo
    para varrer para trás, volta pelo portão do meio, por baixo do rival, e gira para soprar o fecho. Dano e duração
    iguais (12 + 3 × 44 + 120 = 264, 240 quadros).
16. **Pulo duplo** (pedido do usuário em 15/12/2026, jogando: os heróis da Travessia estavam "só com 1 pulo"):
    `maxJumps` 1 → 2, com o segundo pulo de 1080 que já estava na ficha. O segundo pulo tem animação própria
    (`jump2`/`jump2b`): uma pirueta no ar, os braços abrem o véu em roda (`psgPirouette`, véu e contas giram juntos)
    e as pernas recolhem sob o vestido. Os aéreos saem depois dele (teste "pulo duplo"). A IA usa o segundo pulo
    para perseguir o rival no alto, para entrar pelo alto de meia distância (chute aéreo descendo) e, encurralada,
    para passar por cima do rival. Equilíbrio depois das decisões 11 a 16 (792 partidas por linha, 66 rivais):
    nível 4 51,1%, 50,1% e 50,0% (sementes 300, 911 e 4242); nível 8 46,5%, 46,0% e 46,0%; Convite forte tentado
    em 56% a 61% das partidas.
17. **Flores no Piso com poses próprias** (segunda revisão): a mão de trás vai à cintura e fica lá (`psgWaist`), a
    da frente bate baixo; o joelho dobra fundo e a palma sobe (`psgKnee`); ela abaixa o corpo e chicoteia o véu rente
    ao chão (`psgLowWhip`, efeito `psgLowWhipFx`). Saem as poses do `LD`, do `HU` e do `JHD`. Dano e reações iguais.
18. **↑ J ×3 no teclado real**: a falha aparece quando o segundo toque chega 23 quadros ou mais depois do primeiro
    (máquina carregada: o `press` + 220 ms vira 21 a 27 quadros). Com o `LU` da tabela (6/4/14, atordoa 18), um `LU2`
    tão tardio não combina e o terceiro toque vira `L1`. Não muda nada aqui; os pedidos estão em
    `out/travessia/perseguida/pedidos.md`.
