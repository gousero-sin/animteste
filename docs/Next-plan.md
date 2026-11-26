# Next plan: Fecho da Versão Final e Porte dos Nove Clássicos

Pedido do usuário em 25/11/2026. Duas frentes:

- **Frente A, Fecho:** o que sobrou do relatório `out/final45/relatorio.md` (§5), fora a cinemática
  (`src/engine/cine.js`, direção nula no golpe final), que **já está sendo corrigida em outra sessão**.
- **Frente B, Porte:** levar para o motor 4.5 os **nove** lutadores que ainda não estão nele de verdade: os três do
  motor 3 e os seis que têm `engine: 4` mas corpo e movimento da era antiga. Revamp quase completo do kit, movimento
  do boneco (`defineMotion`), visual novo e efeitos novos.

Ao fim, os 50 do elenco têm perfil de movimento e nenhum fica abaixo do 4.5 por dentro, fora os que já nasceram
no 4.0 no padrão novo (Iara, Destiny, Raposa, Tinta e os demais de 180 KB para cima), que não entram aqui.

As regras gerais do `docs/plano-versao-final.md` §1 continuam valendo (padrão de qualidade, prefixo novo, simulação
pura e simétrica, zero bug visual, um dono por `id`, nada de git destrutivo). Aqui só está o que muda.

---

## 0. Antes de tudo

1. **Esperar a correção da cinemática fechar.** Ela mexe em `src/engine/cine.js`; ninguém deste plano toca nesse
   arquivo. Quando fechar, `ice` e `gate` tiram o contorno do próprio `step` (item A3).
2. **Salvar no git** (só com o "sim" do usuário): a árvore tem 782 arquivos sem commit. Commits por edição (Cosmos,
   Ocean Dawn, Crisol, Mergies, Versão Final), sem push. Depois disso os agentes passam a ter rede de segurança e a
   regra "proibido git" pode virar "proibido git fora do próprio `id`".
3. **Linha de base nova:** suíte inteira em `out/porte45/baseline-tests.txt` (hoje: 1932 testes, 8 falhas aceitas) e
   equilíbrio em `out/porte45/baseline-equilibrio.txt`.

---

## Frente A: Fecho

Tudo pequeno. A1 e A2 são do coordenador; A3 vai um agente por `id`, em paralelo, cada um só nos arquivos do seu `id`.

### A1. Motor (coordenador, sozinho)

| item | onde | pronto quando |
|---|---|---|
| Câmera corta o mastro do `wind` no pulo duplo | `src/engine/camera.js` (folga fixa de 225) | folga extra por personagem (`look.camTop` ou parecido), captura `filme:pulo:wind:2` com o mastro inteiro, nenhum outro lutador muda de enquadramento |
| Combos que erguem o rival divergem até 7 px conforme o slot (`ronin`) | ordem dos slots no motor | medir primeiro; se a causa for a ordem de atualização, corrigir no motor com teste de simetria; se custar mexer em todo mundo, registrar como limite aceito |

### A2. Testes (coordenador)

| item | onde | pronto quando |
|---|---|---|
| 6 falhas de realm do `deepStrictEqual` | testes de `crown`, `kane`, `koi`, `merc`, `pavio`, `vitra` | copiar o array antes de comparar (mesma correção de `astra` e `wind`) |
| `sanctum` sem `cineStart` no supremo e sem KD2 › KCD | `src/moves/sanctum*.js` | os 2 testes de `sim.test.mjs` passam |
| **Meta** | | suíte com **0 falhas** |

### A3. Lutadores (um agente por `id`)

| id | pendência | pronto quando |
|---|---|---|
| `ice` | ninguém conferiu os itens do revisor (`out/final45/ice/rev-*.png`); 41% de vitórias | itens do revisor fechados um a um com captura; contorno da cinemática removido |
| `hex` | LU2 erra rivais baixos e pesados (`leapAfter` fixo de −800); Quadras é 36% dos lances | `strings` fecha contra `monk` e `ice`; nenhum lance acima de 30% |
| `ronin` | haori rígido no KCB | haori com física no KCB, captura |
| `nevoa` | pedra genérica no quadro 250 do supremo | peça própria ou nada no lugar |
| `gate` | rival encosta no HUD no supremo; contorno da cinemática | rival abaixo do HUD em 16:9 e 4:3; contorno removido |
| `hood` | IA faz 0,04 Oferenda por partida (meta 0,2) | ≥ 0,2 em 196 partidas, sem sair de 40–60% |
| `monk` | supremo dá 286, ficha diz 276 | decidir um número e alinhar ficha, código e `COMBOS.md` |

### A4. Equilíbrio (depois de A1 a A3)

- `node tools/equilibrio.mjs` com amostra maior (≥ 600 partidas por lutador, margem perto de ±4 pontos).
- **Mergies** (`sanctum`, `magnus`, `dormam`, `samael`, `decker`) para dentro de 40–60%.
- `ice` (41%) e `nevoa` (58%): só mexer se a amostra maior confirmar que estão fora de 43–57%.
- Ajuste só por números (dano, quadros, custo); não mudar mecânica nesta etapa.

### A5. Docs

- `docs/PERSONAGENS-FUTUROS.md`: tirar `zui`, `jian` e `huli` de "Em produção" (já estão no elenco).
- Memória do projeto atualizada ao fim.

---

## Frente B: Porte para o motor 4.5

### B1. Quem entra

Nenhum dos nove tem `draw-<id>-motion.js`. Os prefixos abaixo estavam livres em `src/` em 25/11/2026; o agente
confere de novo com `rg` (minúsculo e MAIÚSCULO) antes de usar.

| id | nome | motor hoje | aba | total hoje | desenho hoje | prefixo novo | agente |
|---|---|---|---|---|---|---|---|
| `capoeira` | Mestre da Ginga | 3 | MARCIAIS | 134 KB | 12 KB | `gng` | `pt_capoeira` |
| `chrono` | Mestre das Horas | 3 | ARCANOS | 147 KB | 37 KB | `hrs` | `pt_chrono` |
| `puppeteer` | Mestre das Marionetes | 3 | ARCANOS | 169 KB | 29 KB | `mrn` | `pt_puppeteer` |
| `storm` | Lança da Tempestade | 4 | MARCIAIS | 114 KB | 29 KB | `lnc` | `pt_storm` |
| `lava` | Punhos de Lava | 4 | MARCIAIS | 114 KB | 24 KB | `brs` | `pt_lava` |
| `ninja` | Ninja da Sombra | 4 | MARCIAIS | 114 KB | 21 KB | `nsb` | `pt_ninja` |
| `reaper` | Ceifador de Sangue | 4 | SOMBRAS | 143 KB | 35 KB | `cef` | `pt_reaper` |
| `infernal` | Carcereiro do Inferno | 4 | SOMBRAS | 146 KB | 15 KB | `crc` | `pt_infernal` |
| `exorcist` | Monge Exorcista | 4 | MONGES | 173 KB | 20 KB | `xrc` | `pt_exorcist` |

**Atenção, rivais de teste.** `storm` e `reaper` eram os rivais padrão dos testes dos outros lutadores. Durante a
obra, o rival dos testes novos é só `tide`, `koi` ou `kane`. A integração (fase 2) vai ter mais trabalho que na
Versão Final: muitos testes alheios usam `storm`, `reaper`, `lava` e `ninja` como alvo parado e precisam ter a
expectativa conferida contra o corpo novo (altura, peso, caixa).

### B2. O que é "revamp quase completo"

Diferente da Versão Final (que era "do zero"), aqui **a identidade fica** e o resto é refeito:

| fica | é refeito |
|---|---|
| `id`, nome, posição no elenco, aba, cenário de casa | os 49 golpes (poses, quadros, alcances, nomes e `desc`) |
| o tema e a **ideia central da mecânica** (Malícia e fintas que leem a guarda; os Dois Corpos, com o boneco deixado no palco, pinça e troca de lugar; o tempo do Mestre das Horas). Nos seis do motor 4, que quase não têm mecânica própria, fica o tema e a arma, e **a mecânica nasce na ficha** | a mecânica reescrita com os ganchos do 4.5, aprofundada (um recurso visível no HUD, com custo e risco) |
| o que o usuário aprovou nos commits `15e7bad` e `dcc8895` como espírito | os dez combos fluidos, com coreografia nova |
| | supremo com cinemática nova, ≥ 260 de dano |
| | **movimento**: `draw-<id>-motion.js` com `defineMotion` (parado, alerta, andar, correr, freada, subida, ápice, queda, gestos `fid.*`) |
| | **visual**: silhueta, roupa, aparelho físico (`draw-<id>-rig.js`), desenho ≥ 26 KB |
| | **efeitos e sons**: `src/fx/<id>.js`, `-combo.js`, `-cine.js`, `src/audio/sfx-<id>.js` |

A ficha de cada um diz, golpe a golpe, o que se mantém em espírito e o que nasce novo. Na dúvida, o usuário decide
na aprovação das fichas (B4, passo 2).

### B3. Direção de cada um (ponto de partida para a ficha)

**Mestre da Ginga (`capoeira`).** É o que mais ganha com movimento: a ginga vira o próprio parado (o boneco nunca
fica imóvel, troca de base no compasso). Malícia como recurso visível; fintas que mudam conforme a guarda do rival.
Golpes de chão (rasteira, aú, queda de rins, meia-lua de compasso) com apoio de mão de verdade no esqueleto. Visual:
calça de abadá com cordão na cor da graduação (pano físico), pés descalços, berimbau ou pandeiro só nas cenas (intro,
vitória, supremo). Cuidado para não parecer o Velho do Jarro (cambaleio) nem o Faísca (velocidade).

**Mestre das Horas (`chrono`).** O tempo como recurso que se lê na tela: ponteiros, pêndulo ou areia com física, e
um HUD que mostra o que está "guardado". Efeitos de eco (o golpe que se repete), pausa e rebobinar no lugar de
brilho genérico. Visual: manto de relojoeiro, corrente de relógio com `PhysRope`, engrenagens em órbita. Cuidado com
os vizinhos: `edict`, `astra` (Foco e Exposição) e `gate` (Momento).

**Mestre das Marionetes (`puppeteer`).** Os Dois Corpos continuam, e o boneco ganha movimento próprio no 4.5 (um
segundo esqueleto com perfil de movimento dele, pendurado nos fios). Fios com tensão de verdade (`PhysRope`,
`onTaut`): esticar, cortar, enrolar o rival. Visual: cruzeta na mão, fios visíveis em fundo claro e escuro, boneco
com silhueta diferente da do mestre. Cuidado com `ronin` (lâmina guiada) e `jian` (objetos comandados).

**Lança da Tempestade (`storm`).** É o rosto do jogo e o primeiro que muita gente escolhe: tem de ficar no nível da
Iara. A lança ganha peso de verdade (haste que verga, ponta que arrasta no chão na corrida, borla com física) e o
raio passa a ser um recurso que se lê (carga na ponta, que descarrega no acerto ou no chão). Movimento de lanceiro:
guarda baixa e longa, passo deslizado, investida. Cuidado com `spark` (velocidade e faísca), `wind` (Rumo do Vento) e
`jian` (armas longas).

**Punhos de Lava (`lava`).** Lutador pesado de perto. A lava vira estado do corpo: braços que esquentam com os
acertos e esfriam em crosta se ele pára, com a crosta mudando o golpe (quebra e espirra). Poças que ficam no palco
por pouco tempo. Movimento de peso: passo que afunda, soco que leva o tronco junto. Cuidado com `pirra` (Têmpera,
quente e frio), `merc` (líquido) e `infernal` (fogo).

**Ninja da Sombra (`ninja`).** A sombra como segundo corpo plano no chão: ele troca de lugar com ela, some dentro
dela, ataca de onde ela está. Movimento baixo e silencioso, corrida inclinada, pouso sem quique, cachecol longo com
`PhysRope`. Cuidado com `puppeteer` (Dois Corpos), `huli` (ilusões e trocas), `gate` (portas) e `dream`.

**Ceifador de Sangue (`reaper`).** A foice é metade do boneco: cabo longo, lâmina com arrasto e inércia, giro que
continua depois do golpe. O sangue como recurso de risco (paga vida para ter alcance e roubo de vida). Manto rasgado
com pano físico, capuz, postura curvada, andar que flutua um palmo. Cuidado com `destiny`, `samael` e `crown`, que
dividem a aba e o tom.

**Carcereiro do Inferno (`infernal`).** É o de desenho mais magro (15 KB) e o que mais precisa de corpo novo.
Correntes com tensão de verdade (`PhysRope`, `onTaut`): prender, puxar, pendurar o rival, e uma "pena" que o rival
cumpre (marca que cresce a cada prisão). Molho de chaves, lanterna de brasa, grilhões no próprio corpo. Movimento
lento e inevitável, corrente que arrasta atrás. Cuidado com `alga` (Enrosco), `ipu` (Afogamento), `puppeteer` (fios)
e `kane` (bronze, peso).

**Monge Exorcista (`exorcist`).** Entra na Ordem dos Monges de verdade: mesma túnica cruzada, faixa de cintura na
cor do elemento (luz), mala com física, pés enfaixados e selo nas costas (`docs/plano-versao-final.md` §2.1), com
corpo e postura próprios. Selos de papel (ofuda) que colam no palco e no rival, sino ou vajra na mão, o corpo de luz
como estado com custo. Cuidado com `holy` (Santo do Vazio), `sanctum`, `edict` (decretos) e `hood` (luz), e com os
quatro monges: a mecânica não pode parecer Prumo, Pedra e Pá, Rumo do Vento nem Ciclo da Névoa.

### B4. Ordem

1. **Fase 0 (coordenador).** Cópia do estado atual em `out/porte45/<id>/antes/` com `LISTA.txt`; andaime no
   `index.html` com o conjunto de arquivos do `docs/plano-versao-final.md` §3; `tests/final-harness.mjs` estendido
   para os nove; capturas "antes" (vitrine, andar, pulo, ko, supremo) para comparar depois.
2. **Fichas.** Um designer por `id` escreve `docs/porte45/ficha-<id>.md`; um crítico confere unicidade (contra os 50
   e contra as outras oito fichas), fidelidade ao espírito e viabilidade no motor; o designer revisa. **O usuário
   aprova as nove fichas antes da fase 1.**
3. **Fase 1.** Os nove `pt_<id>` ao mesmo tempo (a Versão Final rodou oito assim), cada um só nos arquivos do próprio
   `id`. Se for preciso dividir por limite de uso, a primeira metade é `storm`, `capoeira`, `puppeteer`, `chrono` e
   `infernal`; a segunda, `lava`, `ninja`, `reaper` e `exorcist`. Ordem dentro de cada um, com captura olhada ao fim
   de cada passo:
   1. corpo, roupa e aparelho físico (vitrine e `Puppet` da seleção);
   2. movimento (`defineMotion`): parado, andar, pulo, freada, queda, KO;
   3. mecânica e golpes de base;
   4. especiais, direcionais, aéreos e combos;
   5. supremo e cinemática;
   6. efeitos e sons;
   7. IA (`AI_PLUS`, `aiHook`) e equilíbrio.

   Depois, um revisor independente por `id` olha capturas e código contra Iara, Koi e Kane; o dono corrige.
4. **Fase 2 (integração, sozinho).** `index.html` sem os arquivos aposentados; `src/ui/movetips.js`; seções novas no
   `docs/COMBOS.md`; testes de outros lutadores que usavam os três como rival; suíte inteira; equilíbrio; captura da
   seleção real; relatório em `out/porte45/relatorio.md`.

### B5. Critérios de pronto de cada `pt_<id>`

Os do `docs/plano-versao-final.md` §5, mais:

- **Movimento:** filmes `andar`, `pulo`, `ko` e um de parado (120 quadros) lado a lado com o "antes" e com o Koi; pé
  não escorrega no chão, nenhum membro passa do limite, nenhuma pose vaza canal para a próxima.
- **Mecânica aparece contra a CPU:** o recurso é usado em mais da metade das partidas da IA nível 4 e 8.
- **Sem sobra do kit velho:** busca pelo prefixo antigo não acha nada em `src/`.
- Total entre 160 e 260 KB; desenho ≥ 26 KB; 40–60% no equilíbrio; suíte sem regressão.
- Medição gráfica no Chromium com Metal (não SwiftShader): 60 qps no supremo de cada um.

---

## Ordem geral

| etapa | o quê | em paralelo com |
|---|---|---|
| 1 | §0 (cinemática fecha, git, linha de base) | fichas da Frente B (só leitura e docs) |
| 2 | A1, A2 | aprovação das fichas |
| 3 | A3 (sete agentes) | fase 0 da Frente B |
| 4 | Fase 1 da Frente B (nove agentes) | A4 começa só depois de A3 |
| 5 | Fase 2 da Frente B, e A4 de novo com os nove dentro | — |
| 6 | A5, commit final, e a fila de personagens novos (`docs/PERSONAGENS-FUTUROS.md`) | — |

A Frente A não mexe nos nove `id` do porte, e a Frente B não mexe em `src/engine/`: as duas podem andar juntas,
desde que A1 feche antes da fase 1 (para ninguém construir em cima de câmera velha). Um cuidado: os testes de A2 e
A3 que usam `storm` ou `reaper` como rival são conferidos de novo na fase 2.

## Decisões que são do usuário

1. Fazer os commits do §0 agora? Com nove lutadores sendo reescritos, é a única volta atrás além de
   `out/porte45/<id>/antes/`.
2. Aprovar as nove fichas antes da fase 1.

Decidido em 25/11/2026: os seis do motor 4 (`storm`, `lava`, `ninja`, `reaper`, `infernal`, `exorcist`) entram junto
com os três do motor 3.
