# Porte 4.5: lições da primeira leva (para a segunda leva)

A primeira leva (`chrono`, `infernal`, `storm`, `puppeteer`, `capoeira`) passou por construtor, revisor independente,
correção e segunda revisão. Os defeitos abaixo apareceram em mais de um lutador e o revisor vai procurá-los no seu.
Trate como parte do §5 de `REGRAS-FASE1.md`.

## 1. Equilíbrio: medir direito

- **N múltiplo de 3 por lado (use N = 6), e no mínimo 300 partidas por nível, em pelo menos duas sementes.** Com N = 2
  o estilo caótico nunca enfrenta o agressivo e a taxa sai inflada em até 20 pontos (aconteceu com `chrono`, `storm`,
  `puppeteer` e `capoeira`). Com N = 4 o par agressivo × defensivo conta em dobro.
- Meça os níveis **normal (4) e 8**. A faixa vale para os dois.
- Meça as referências no mesmo molde: o script `out/porte45/infernal/revisao/eq-ref.*` já roda Kane, Koi e Iara. No
  molde comum elas dão, nos níveis 4 e 8: Kane ≈ 56% e 47%, Koi ≈ 47% e 41%, Iara ≈ 55% e 66%.
- Se a ficha não chega à faixa com as alavancas dela, **pare e escreva no relatório** os números e a proposta; mudar
  vida ou dano fora da ficha é decisão do usuário (o `capoeira` precisou de vida 1000 e +15%, aprovado).
- O cérebro da CPU joga o neutro com a sua tabela de golpes: golpe de base 20–35% abaixo do elenco derruba o nível 8.
  Compare os seus números de base com a mediana do elenco antes de mexer na IA.

## 2. Entidades sem corpo enganam a IA e os kits dos rivais

`src/ai/ai.js:288` trata como "projétil chegando" todo projétil do rival inativo com `P.t ≤ 30`, e vários kits varrem
`projectiles` sem filtro (Magnus, Samael, Vitra, Dormam, Sanctum, Faísca, Névoa, Vento, Gelo, Jian, Capoeira). Um
projétil gerente, marcador ou boneco parado faz o rival bloquear, aparar e pular à toa, e muda a taxa em até 50 pontos
por confronto.
- Se você precisa de entidade sem dano (gerente, marcador, mostrador), siga a solução do `chrono`: `solid`, `x = 1e6`,
  dono trocado (`src/moves/chrono.js`, procure `P.hrs`), ou ao menos `P.t` já acima de 30 e nunca zerado (`infernal`,
  `crcWard`). Escreva no relatório o pedido de uma marca comum `aiIgnore` (a integração faz).
- **Meça**: rode partidas com e sem a entidade escondida (o oráculo `out/porte45/chrono/fantasma.mjs` é o molde) e
  mostre que a IA rival não muda.
- Ao ler projéteis alheios no seu kit, filtre `hold`, `active() === false` e a distância em y (molde: `gngTiroVem` em
  `src/moves/capoeira.js`).

## 3. Simetria: nada do rival no meio do quadro

`sim.js` e `fighter.js` atualizam os slots em ordem. Toda leitura do estado atual do rival (`O.state`, `O.x`, `O.vy`)
no seu `onTick`, `modHit` ou `step` dá resultado diferente no slot 0 e no 1 quando o rival muda naquele quadro.
- Decida com o passado guardado (`O.hist`) ou no `afterState`/`projStep`, que rodam depois dos dois.
- Valor que o motor só calcula na soltura do botão (nível de carga, `fighter.js:480`) não existe ainda no `onTick`.
- Empate de lado: o motor tem `sgn(0) = 1`; use um auxiliar que devolva o lado anterior (molde: `mrnLado`).
- O teste espelhado tem de cobrir **a mecânica e os dez combos** contra `tide`, `koi` e `kane`, nos dois slots, quadro
  a quadro — não só um golpe de base. Molde: `out/porte45/infernal/revisao/simetria-revisor.mjs`.

## 4. Visual: os defeitos que se repetiram

- Pano e cordas (`cloth`) que viram prancha, torcem ou esticam como elástico: meça o comprimento (≤ 1,15× o natural,
  `out/porte45/storm/revisao/pano-ref.mjs`) e as fileiras cruzadas numa caminhada de 1500 quadros.
- Pé que escorrega: deriva por plantada < 1 u, parado, andando e parando (`out/porte45/capoeira/revisao/pes.mjs`).
- Filme do pulo até o pouso (subida, ápice, pulo duplo, queda, pouso), com a câmera seguindo.
- HUD próprio do tamanho do da Iara e dentro da tela; silhueta legível a 30% e no palco de lava.
- `motor45.png` com o lutador dentro do quadro em "apanhando" e "defendendo".
- Global com o seu prefixo declarado duas vezes derruba a página inteira (`mrnCloth`, `mrnSide`): procure antes de
  criar nome novo e olhe o console das capturas.

## 5. Máquina compartilhada

- `tests/sim.test.mjs` inteiro leva mais de 8 minutos com vários agentes: rode só o que interessa com
  `--test-name-pattern`. A integração roda o arquivo inteiro.
- Falhas desses testes que já existem por causa de outros lutadores em obra estão em
  `out/porte45/pedidos-integracao.md`; não tente consertar.
- Os quatro primeiros (`chrono`, `infernal`, `storm`, `puppeteer`) já estão commitados no kit novo; o `capoeira` está
  terminando. Use-os como rivais se a ficha pedir, mas os rivais padrão continuam `tide`, `koi` e `kane`.

## 6. Globais de efeito (`FXD.*`) também contam

O `reaper` apagou `FXD.lifeSteal`, usado por `src/fx/present.js` e `src/fx/supreme.js`; a Destiny perdeu o efeito de
roubo de vida em silêncio, porque `src/fx/effects.js` devolve `null` sem avisar. Antes de apagar qualquer `FXD.*`,
`FXP.*`, `SFX.*` ou `PROJ.*`, rode `rg` pelo nome em `src/`, `tests/` e `tools/`.
