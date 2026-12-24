# Meta: Traços de Fúria fluido, dinâmico e polido

Usar só os lutadores e cenários que já existem. Nada de elenco novo: o trabalho é fazer o que há correr liso, responder na
hora e não falhar.

## Como se mede

- `node tools/medir.mjs --parte 0|1|2`: lutas reais de CPU contra CPU no Chromium com a GPU do Mac, um navegador só, sem
  capturas. As três partes cobrem os 74 lutadores e os 17 cenários. Diz a causa de cada travada.
  Com `--motor webkit` mede o motor do Safari; com `--larg 1512 --alt 982 --dpr 2`, a tela Retina.
- `node tools/bateria.mjs`: a suíte em paralelo, comparada com a linha de base de falhas.

## Critérios

| # | Critério | Alvo | 24/12, antes |
|---|---|---|---|
| 1 | Travadas (> 40 ms) depois que a luta aparece | no máximo 1 a cada 10 lutas (no Safari ainda não: ver abaixo) | 41 em 37 lutas (pior 242 ms) |
| 2 | Quadros atrasados (> 20 ms) por luta | média ≤ 1%, pior luta ≤ 5% | não media |
| 3 | JavaScript por quadro, p95 | ≤ 8 ms em toda luta | pior 7,8 ms |
| 4 | Nitidez nesta máquina | 1,00 o tempo todo | caía para 0,55 e não voltava |
| 5 | Troca de tela até a luta | ≤ 0,8 s, atrás da cortina | não media |
| 6 | Memória depois de passar o elenco inteiro | estável, < 300 MB | 226 MB |
| 7 | Erros na página | 0 | 0 |
| 8 | Suíte | 0 falhas (fora as marcadas como pendência) | ~27 antigas |
| 9 | Carga do jogo | ≤ 2 s no Chromium e no WebKit | 1,9 s no Chromium |

## Limites da máquina (M1 Pro, 16 GB, já com 5,7 GB em swap)

- Um navegador de medição por vez, nunca junto com a suíte inteira.
- No máximo 7 processos de teste ao mesmo tempo.
- Nenhuma captura para medir; no máximo uma folha de conferência por ciclo, e só quando o desenho mudou.
- Cada medição em cerca de um minuto.

## Ciclos

### Ciclo 1: travadas e nitidez (24/12)

- **Causa das travadas:** shaders e texturas chegavam à placa de vídeo no meio da luta, na primeira vez que cada coisa
  aparecia. Agora `src/v4/aquece.js` desenha tudo numa área mínima atrás da cortina de nanquim, e a cortina só abre
  depois de dois quadros lisos. O mesmo vale para as combinações do canvas 2D que o Chromium compila sob demanda.
- **Causa da imagem borrada:** a resolução adaptativa mirava a taxa da tela (120 Hz) e nunca subia de volta.
  `src/engine/ritmo.js` mira 60 quadros, ignora travada isolada e devolve a nitidez quando baixar não ajuda.

### Ciclo 2: Safari e Retina (24/12)

- No Safari, copiar a tela para o pós-processamento custava 16 a 25 ms por quadro. A cópia agora pula uma conversão de alfa
  que não servia para nada e, quando o pós está reduzido, já copia no tamanho menor. O pós desce em três degraus.
- O jogo mede essa cópia ao abrir: onde ela é de graça (Chromium) a tela Retina passa de 2,4 para 3,6 megapixels.
- A leitura de botões, 26% do tempo da simulação, foi reescrita com resultado idêntico: simulação 29% mais rápida.

### Ciclo 3: servidor e testes (24/12)

- `./jogar.sh lan` negava fontes, músicas dos cenários, itens e texturas 3D (403). Liberado só `assets/`, com scripts
  comprimidos. No próprio computador, o navegador reaproveita o que não mudou.
- As 27 falhas antigas da suíte eram testes defasados, nenhuma do jogo.
- `tools/bateria.mjs` divide em fatias o teste das 16.428 partidas, que sozinho levava cerca de meia hora.

### Conferido e deixado como estava

- **Andamento da luta** (`node tools/andamento.mjs`, 228 partidas): 0,7% de tempo morto, 1,7 acerto por segundo, round de
  22 s, nenhum decidido no relógio. Não havia o que corrigir na IA.
- **Resposta ao comando** no Chromium: 9 a 16 ms entre a tecla e o golpe, menos de um quadro.
- **Carga:** juntar os 1.262 scripts num pacote só traria risco (funções repetidas entre arquivos) por pouco ganho.

### Ciclo 4: revisão e acabamento no Safari (24/12)

- Revisão de código: 8 achados corrigidos. Os maiores: com o dedo na alavanca, a troca de resolução virava "direita" em
  "cima"; o servidor podia entregar código velho depois de restaurar um arquivo; a prova do Ritmo vazava do menu para a luta.
- Seis variantes de material dos poderes 3D (Roux, Emiscero, Holy) ainda compilavam no meio da luta, até 150 ms no Safari.
- Onde copiar a tela é caro, o pós já começa a 0,75: ele só dura os instantes de impacto.

## Resultado: 74 lutadores, 37 lutas por motor, tela Retina 1512×982

| | Alvo | Chromium | WebKit (Safari) |
|---|---|---|---|
| Quadros por segundo | 60 | 119 (tela de 120 Hz) | 59,8 |
| Travadas > 40 ms | até 4 | **2** (pior 59 ms) | 13 (quase todas de 41 a 51 ms, pior 70 ms) |
| Quadros atrasados, média | 1% | **0,1%** | **0,7%** |
| Quadros atrasados, pior luta | 5% | **0,6%** | **2,8%** |
| JavaScript p95, pior luta | 8 ms | **7,2 ms** | 19 ms (inclui a espera da cópia) |
| Nitidez | 1,00 | **1,00** (3,6 MP) | **1,00** (2,4 MP) |
| Entrada na luta, pior | 0,8 s | **0,2 s** | **0,2 s** |
| Carga | 2 s | **1,8 s** | **1,8 s** |

**Em aberto no Safari:** o primeiro impacto da primeira luta às vezes ainda custa de 60 a 75 ms, e há um quadro perdido isolado
(41 a 51 ms) em cerca de uma luta a cada três. A causa é o próprio navegador, que para tudo para copiar a tela. Eliminar de vez pede
desenhar o mundo direto em WebGL ou refazer o pós em canvas 2D: mudança grande, a decidir.
