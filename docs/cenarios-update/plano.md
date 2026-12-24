# Grande update dos cenários — plano (10/12/2026)

Já feito: UI neochinesa, elenco grande, motor 5.0 MoveGo.
Este update: variedade de cenários, um motor novo de criação de cenário e as features novas levadas aos 13 cenários antigos.

## Decisões do usuário (10/12/2026)

- **Interação**: itens que qualquer lutador pega e usa + elementos fixos do cenário (lustre, barril, gêiser). Parede que quebra com transição fica **fora** deste update.
- **Props**: sprites pré-renderizados no Blender (16–32 ângulos, sombreado de tinta e contorno).
- **Áudio**: híbrido local (ACE-Step 1.5 + Stable Audio Open + gravações CC0), **com limpeza cuidadosa depois de gerar** (§4.3).
- **Cenários novos**: 4 — Mercado Noturno, Bambuzal sob Chuva, Fundição a Vapor, Telhados da Cidade Proibida; ficha aprovada antes de cada um.

## 0. Ponto de partida (o que existe hoje)

| Área | Estado | Onde |
|---|---|---|
| Cenários | 13: Templo, Tempestade, Lava, Necrópole, Abismo, Beco, Acreção, Lunar, Convés, Recife, Quebra-Mar, Santuário, Lux | `src/stages/*.js` (~15 mil linhas) |
| Registro | `defineStage({ id, art, wall, floor, front, step, onEvent, rule })`; cada cenário é código à mão, de 3 a 8 arquivos | `src/engine/stage.js` |
| Fundo | Biombo: folhas pintadas uma vez e coladas com paralaxe (<1 ms com GPU) | `src/scene/biombo.js` |
| Água | Espelho, Alvorada, Molhado (só os cenários do mar) | `src/scene/` |
| Regras de palco | Balanço, Maré, Arrebentação; simulação determinística | `src/rules/` |
| Paredes | `WALL_ART` = degradê com riscos (blocos, rocha, veias); traço reto na face. Paredes não reagem a nada | `src/engine/stage.js:107` |
| Props | Até 2 por vez, 3 tipos por cenário, desenhados em canvas; arremessar, quebrar, puxar com magnetismo. **Lutador comum não pega item**: só quem tem poder (Magnus) | `src/engine/props.js`, `src/fx/props.js` |
| Música | 100% sintetizada em tempo real (`SONGS.<id>`: taiko, guzheng, drone). É a fonte do "ruído" | `src/audio/music.js`, `synth.js` |
| Som ambiente | Não existe | — |

Máquina: M1 Pro, 16 GB, **27 GB livres no disco** (apertado para modelos de áudio: cada um ocupa de 2 a 10 GB).
Blender 5 instalado; o MCP do Blender **não está conectado** (precisa abrir o Blender e ligar o servidor do addon).

## 1. Motor de cenários 2.0 — "Bastidor"

Objetivo: cenário novo deixa de ser 3 000 linhas de código à mão e vira **uma ficha de dados + arte**, e tudo o que é novo (parede viva, props, áudio, interação) vem de graça para todos.

```js
defineStage2({
  id, name, glyph, sky, ink,
  layers: [ { p: 0.1, art: 'png' | fn, soft, haze } ],   // por cima do Biombo
  walls: { kind: 'stone' | 'wood' | 'metal' | 'glass' | 'rock' | custom, art, breakable, hits },
  props: [ { kind, sprite: 'assets/props/<id>/<kind>.png', mat, mass, use: 'throw' | 'swing' | 'shield' | 'trap' } ],
  zones: [ { kind: 'hazard' | 'ledge' | 'water' | 'breakWall', x0, x1, ... } ],  // interação
  audio: { music: 'assets/audio/<id>/tema.ogg', intense: '.../tenso.ogg', ambience: [...], oneShots: {...} },
  rule, // regra de palco (sem mudança)
});
```

- **Camada de adaptação**: `defineStage` antigo continua valendo; `defineStage2` gera por baixo o mesmo objeto. Os 13 antigos ganham as features novas declarando só os blocos `walls`, `props`, `audio`, sem reescrever a arte.
- **Ferramenta de autoria**: `?editor=cenario` (painel por cima do jogo): arrastar camadas, ajustar paralaxe, posicionar zonas e props, ouvir a mistura de áudio, exportar a ficha.
- **Simulação × apresentação** continuam separadas: tudo o que muda a luta (zonas, parede que quebra, item na mão) entra na simulação determinística com prefixo próprio e teste de impressão digital; o resto é vista.

## 2. Interação com o cenário

Em camadas, da mais barata à mais cara (cada uma liga por cenário):

1. **Paredes vivas** (só vista): racham com quiques, soltam poeira e lascas, guardam marcas da luta, reagem a supremos.
2. **Pegar e usar itens** (simulação): qualquer lutador pega um prop perto do pé (botão de agarrar perto do item). Usos por tipo:
   - `throw` (vaso, pedra): arremessa;
   - `swing` (bastão, remo, corrente): 3 a 5 golpes com alcance maior, depois quebra;
   - `shield` (tampa, escudo de bronze): segura uma defesa forte e quebra;
   - `trap` (barril, lanterna de óleo): deixa no chão e explode ou incendeia ao ser acertado.
   A IA de nível 6+ aprende a pegar e a fugir de item na mão do outro.
3. **Elementos fixos do cenário** (simulação): lustre/sino que cai quando a parede é acertada, barril explosivo, gêiser, rachadura no chão.
4. **Parede que quebra e transição** (simulação + vista) — *fora deste update*: N quiques fortes na mesma parede derrubam a parede e a luta continua num segundo trecho do cenário (o lado de fora do templo, o porão do navio). É a feature mais cara; sugerida só para 2 ou 3 cenários.

Tudo desligável pela chave **Regras de palco** que já existe; modo competitivo sem itens.

## 3. Paredes laterais bonitas

Hoje: degradê + riscos + traço reto. Proposta:

- Biblioteca de paredes por material (`stone`, `wood`, `metal`, `glass`, `rock`, `paper` para o tema neochinês), pintadas uma vez no Biombo, com profundidade (face, espessura, sombra projetada no chão, luz de recorte).
- Estados: inteira → rachada → muito rachada (→ quebrada, se o cenário tiver transição), escolhidos por chave do Biombo (uma folha por estado; nada de `time` na folha).
- Partículas de impacto por material (lasca, faísca, estilhaço, pó) usando o sistema de detritos do 4.0 quando o lutador estiver nesse motor.
- Arte das paredes pode vir do Blender (render de alta resolução) e passar pelo mesmo tratamento de tinta.

## 4. Música tema e som ambiente

Trocar a síntese em tempo real por **áudio gravado em arquivo**, gerado localmente com modelos abertos, e manter a síntese só como reserva (sem rede / sem arquivo).

### 4.1 Ferramentas (alternativas abertas ao ElevenLabs)

| Uso | Modelo | Licença | Roda no M1 Pro? |
|---|---|---|---|
| Música tema (instrumental, loops de 1–3 min) | **ACE-Step 1.5** | MIT (pesos e código; treinado em material livre, segundo o projeto) | Sim: script oficial para Apple Silicon (MLX + MPS); há pesos quantizados em 8 e 4 bits |
| Ambiência e efeitos (vento, chuva, mar, multidão, fogo, sinos) | **Stable Audio Open Small** (341M) ou **Stable Audio 3 small/medium** | Stability Community License (grátis abaixo de US$ 1 mi/ano) | Sim; o Small roda até no celular |
| Complemento | Gravações CC0 (Freesound filtrado por CC0, bancos livres) | CC0 | — |

Fluxo: `tools/audio/` com scripts (`uv`, ambiente isolado) que geram várias tomadas por cenário a partir de uma ficha de prompts (`docs/cenarios-update/audio/<id>.md`); escolhemos as melhores ouvindo; `ffmpeg` corta, normaliza (−16 LUFS música, −24 ambiência), acerta o ponto de loop e exporta **Ogg Opus embrulhado em script** (`.ogg.js`). Decidido em 11/12/2026 depois de medir no Safari 27: Opus e MP3 decodificam com o comprimento exato, AAC sobra 752 amostras.

### 4.2 No jogo

- `src/audio/stage-audio.js`: tocador por arquivo com três faixas por cenário — **tema**, **tema tenso** (vida baixa, troca em cruzamento no compasso) e **ambiência** em camadas (base contínua + eventos esparsos aleatórios: trovão, gaivota, sino).
- Ducking: a música abaixa em supremo, KO e cinemática (já existe `Music.duck`).
- Opção "Trilha: Gravada / Sintetizada / Phonk" no menu.
- Orçamento: ~1,5 MB por tema (Opus 128 kbps, 90 s em loop; +33% do base64), ~0,5 MB por ambiência → cerca de 40 MB para 13+N cenários. Carregar só o cenário da luta.
- Risco resolvido: por `file://` o navegador não deixa o `fetch` ler o arquivo para o Web Audio. Saída adotada: o áudio vem em base64 dentro de um `<script>` carregado sob demanda, e o Web Audio toca o buffer em loop exato.

### 4.3 Limpeza depois de gerar (pedido do usuário)

Tudo o que for instalado para gerar áudio fica em **um só lugar**, para poder sair sem tocar em mais nada:

- Ambiente e modelos em `~/stick-audio-gen/` (fora do iCloud): `venv` do `uv`, código do ACE-Step, pesos.
- `HF_HOME`, `TORCH_HOME` e `XDG_CACHE_HOME` apontados para `~/stick-audio-gen/cache` durante a geração, para nada cair em `~/.cache` geral.
- Antes de instalar: anotar o espaço livre e listar `~/.cache/huggingface`, `~/.cache/torch`, `~/Library/Caches/pip` e `uv cache dir` (o que já existia **não** é apagado).
- Ao terminar: copiar os áudios escolhidos para `assets/audio/` e as tomadas descartadas para fora do projeto (ou apagar, se você disser); conferir que os arquivos finais tocam; **mostrar a lista do que vai sair e o tamanho**, e só apagar `~/stick-audio-gen/` depois do seu "sim". Depois, comparar o espaço livre com o anotado.
- Nada fora de `~/stick-audio-gen/` é apagado sem pedido explícito.

## 5. Props com o Blender

- Modelar no Blender via MCP (objetos low-poly com material próprio), renderizar em **sprites pré-renderizados** (16 ou 32 ângulos de rotação, 2 estados: inteiro e quebrado, + pedaços) com sombreamento de tinta (toon + contorno Freestyle) para combinar com os stickmen.
- Saída em `assets/props/<cenário>/<kind>.png` (atlas) + `.json` com caixa, pivô e ponto de pegada (mão).
- Alternativa: carregar o modelo 3D (glTF) no Three.js que já está vendorizado no motor 4.0. Mais fiel em rotação, mas mistura 3D real com traço 2D e custa mais; só se o sprite não convencer.
- Peças quebradas também saem do Blender (fratura com Cell Fracture) e viram detritos.

## 6. Cenários novos

Escolhidos 4 (Mercado Noturno, Bambuzal sob Chuva, Fundição a Vapor, Telhados da Cidade Proibida); os outros ficam na fila. Lista original, já nascendo no Bastidor e cobrindo temas que faltam:

- **Mercado Noturno** (lanternas, barracas, caixotes e varas para pegar; parede de tijolo que quebra para a rua de trás)
- **Ponte de Corda no Desfiladeiro** (tábuas que quebram, vento, queda como regra de palco)
- **Biblioteca Flutuante** (estantes caindo, pergaminhos, livros como arremesso; tema arcano)
- **Fundição a Vapor** (correntes, vapor como perigo, barris, peças de metal para o Magnus)
- **Bambuzal sob Chuva** (bambus que se cortam e viram bastão; som ambiente forte)
- **Telhados da Cidade Proibida** (telhas que escorregam, gongo que toca ao ser acertado)

## 7. Fases e ordem

| Fase | Entrega | Depende |
|---|---|---|
| F0 | Ambiente de áudio (ACE-Step + Stable Audio) instalado e testado com 1 cenário; Blender MCP conectado e 1 prop de teste. **Áudio feito em 11/12/2026**: Templo com tema, tenso, vento, sino e carrilhão (`src/stages/palco-audio.js`), conferido no Chromium e no Safari 27. Blender: **feito em 11/12/2026** (39 props renderizados, `tools/props/`) | espaço em disco; Blender aberto |
| F1 | Motor Bastidor: `defineStage2`, adaptador, testes de impressão digital, `stage-audio.js` — **feito em 10/12/2026** (COMBOS §4j) | — |
| F2 | Paredes vivas (material, estados, partículas) nos 13 antigos — **feito em 11/12/2026**: 9 materiais, 11 cenários antigos e os 4 novos (`src/scene/paredes*.js`, COMBOS §4j) | F1 |
| F3 | Áudio gravado (tema, tenso, ambiência) nos 13 antigos e nos 4 novos, pela fila `tools/audio/fila.py` (escolha por medida, registrada em `tools/audio/escolhas/`) — **feito em 11/12/2026**: 17 cenários, 85 arquivos (72 MB em `assets/audio/`), todos decodificados no Chromium com o comprimento exato do loop; limpeza do §4.3 no fim, só depois do sim do usuário | F0, F1 |
| F4 | Pegar e usar itens (simulação + IA + testes de equilíbrio) e props do Blender nos 13 antigos — **feito em 11/12/2026** (`src/engine/itens.js`, COMBOS §4k; sprites `src/fx/prop-sprites.js`) | F0, F1 |
| F5 | Cenários novos no Bastidor, um por vez, com fichas aprovadas antes — **feito em 11/12/2026**: Mercado, Telhados, Bambuzal e Fundição (fichas em `fichas/`; as escolhas de ficha foram minhas, a pedido do usuário: "me entregue a versão final") | F1–F4 |
| F6 | Editor `?editor=cenario` e elementos fixos (lustre, barril, gêiser) nos cenários que couberem — **feito em 11/12/2026**: 12 antigos com elemento fixo; nos 4 novos, fogareiro, óleo/poças/telhas, varal, gongo, vapor, cadinho e fontes de item | F1–F4 |
| F7 | Verificação final: suíte completa, capturas, custo medido com Chromium + Metal, teste no Safari pelo usuário | tudo |

F2, F3 e F4 são independentes entre si depois de F1 e podem rodar em paralelo (arquivos diferentes).

## 8. Riscos

- **Disco**: 27 GB livres. ACE-Step + Stable Audio + caches do PyTorch podem passar de 15 GB. Limpar caches ou usar disco externo.
- **Determinismo**: pegar item e parede que quebra mexem na simulação; precisam de prefixo, impressão digital e replay.
- **Equilíbrio**: itens de alcance longo podem dominar; teto de usos e dano fixo, medir com `tools/equilibrio.mjs`.
- **Qualidade do áudio gerado**: modelos erram em loops e em instrumentos chineses; prever várias tomadas e curadoria por ouvido (só o usuário julga o resultado final).
- **Peso do jogo**: sprites e áudio aumentam o tamanho; carregar sob demanda por cenário.
