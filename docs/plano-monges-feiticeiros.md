# Plano: variantes feiticeiras dos monges

Pedido do usuário em 5/12/2026: "nos monges vamos fazer os mesmos que temos hoje, mas uma variante para cada 1, que use
realmente o elementos como monges feiticeiros de cada um desses elementos. o vento usara um bastao bo, de bambu".

Decisões do usuário (mesmo dia): variante para os **quatro monges de elemento** (Vento, Gravidade, Gelo, Névoa; o
Exorcista fica como está); cada variante é um **lutador próprio** na aba MONGES, ao lado do original; **construir
direto**, sem parar para aprovar ficha. O construtor escreve uma ficha curta para registro e segue.

| id | prefixo | variante de | nome no jogo | curto | foco/arma |
|---|---|---|---|---|---|
| `vendaval` | `vdv` | `wind` (Monge do Vento) | Monge Feiticeiro do Vento | VENDAVAL | **bastão bo de bambu** (pedido do usuário) |
| `monolito` | `mlt` | `monk` (Monge da Gravidade) | Monge Feiticeiro da Gravidade | MONÓLITO | à escolha (sugestão: mala de contas de pedra que viram lajes) |
| `geleira` | `glr` | `ice` (Monge do Gelo) | Monge Feiticeiro do Gelo | GELEIRA | à escolha (sugestão: disco de gelo polido, um espelho de mão) |
| `cerracao` | `crr` | `nevoa` (Monge da Névoa) | Monge Feiticeiro da Névoa | CERRAÇÃO | à escolha (sugestão: turíbulo numa corrente, que exala névoa) |

Se o nome longo não couber no cartão da seleção ou na HUD, use o curto (confira na captura).

---

## 1. O que é uma variante aqui

- **É o mesmo monge.** Rosto, idade, altura, corpo, cabeça (raspada, chapéu, capuz, véu), cores e a linguagem da Ordem
  dos Monges (túnica cruzada, mangas presas por faixas, faixa de cintura na cor do elemento, mala com física, pés
  enfaixados, selo do elemento nas costas; ver `docs/plano-versao-final.md` §2.1) ficam: quem conhece o original
  reconhece na hora. Leia o desenho do original (`src/fighters/draw-<original>*.js`) e **copie e adapte** o que
  precisar para os seus arquivos, com o seu prefixo. Nunca chame função global do original nem edite arquivo dele (se
  o original mudar, a variante não pode quebrar).
- **É feiticeiro de verdade.** O pedido é que ele "use realmente o elemento". A maior parte dos 49 golpes é feitiço em
  que o elemento aparece e age no palco: lâminas e tornados de ar, pedras e poços de gravidade, raios, lanças e muros
  de gelo, bancos e feras de névoa. Golpe de corpo existe (é monge), mas sempre com o elemento junto. O que o distingue
  do original à primeira vista: o foco/arma da tabela, peças de feiticeiro (talismãs, pergaminhos, marcas que acendem,
  aura do elemento) e o jeito de lutar.
- **Kit, mecânica e supremo novos**, diferentes do original e de todo o elenco (`docs/porte45/elenco-mecanicas.md`) e
  entre si. As sementes abaixo são ponto de partida: refine, troque o que não fechar no motor e registre na ficha.

## 2. Sementes de mecânica

**Vendaval (Vento, bo de bambu).** O bambu é oco, com gomos e furos de flauta; ele assobia nos giros. Semente:
**Correntes**: o bastão risca correntes de ar que ficam no palco (até três: faixa horizontal numa altura, coluna que
sobe, rajada que desce). Tudo que entra numa corrente é levado no sentido dela: os dois lutadores, os projéteis e as
lâminas de vento dele. Ele surfa e salta com vara nelas. Feitiços: lâmina de vento em meia-lua, bala de ar soprada
pelo bambu, vácuo que puxa, tornado que anda, ciclone. Correntes que se fecham em roda viram redemoinho que prende.
Não pode virar o mecanismo do `wind` (direção global do vento, Força, Vento Cruzado): aqui o vento é local, desenhado
com o bastão, com geometria no palco.

**Monólito (Gravidade).** Semente: **Peso e Leveza**: os feitiços dele mudam o peso do rival e das pedras. Leve:
gravidade baixa, sobe ao apanhar, fica no ar para malabarismo. Pesado: gravidade alta, pulo baixo, cai como chumbo e
quica. Trocar de Leve para Pesado no ar é a Queda (o golpe que paga). Ele arranca lajes do chão (até três) que obedecem
à mesma regra: sobem leves, caem pesadas. Feitiços: poço que curva trajetórias, chuva de pedras, prensa entre duas
lajes, órbita do mala. Não pode virar o mecanismo do `monk` (centro de gravidade fora do prumo, tombo), do `magnus`
(metais e lanças) nem do `holy` (Horizonte que freia quem recua).

**Geleira (Gelo).** Semente: **Espelhos de Geada**: ele ergue lâminas de gelo no palco (até três, ângulo pela direção
segurada). Os raios de frio dele refletem nelas; cada reflexão deixa o raio mais frio (mais dano e lentidão, e na
terceira o rival cristaliza no lugar). As lâminas seguram projéteis do rival e racham com golpes. Feitiços: lanças de
gelo do chão, chuva de estalactites, nevasca, armadura de geada, flor de gelo. Não pode virar o mecanismo do `ice` (pá,
neve, bloco que desliza), do `shen` (pilares que nascem e estilhaçam) nem do `pulsar` (feixes que giram).

**Cerração (Névoa).** Semente: **Banco de Névoa**: a névoa é recurso do palco. Ele espalha bancos de névoa (extensão e
densidade) e, dentro deles, se desfaz e reaparece em outro ponto da névoa, e os feitiços saem de qualquer ponto do
banco (mãos, serpentes e garças de névoa nascem dela, não da mão dele). O rival dentro da névoa fica Perdido (efeito de
simulação, determinístico e simétrico; defina na ficha). Vento e fogo do rival dispersam a névoa. Não pode virar o
mecanismo do `nevoa` (mudar o estado do próprio corpo pagando calor), da `huli` (ecos de isca) nem do `ninja` (clones).

## 3. Regras

Valem `docs/plano-versao-final.md` §1 (regras 1 a 12), §3 e §5, `docs/porte45/REGRAS-FASE1.md` e
`docs/porte45/LICOES-LEVA1.md` inteiras, com estas trocas:

| lá | aqui |
|---|---|
| ficha `docs/final45/` ou `docs/porte45/` | `docs/magos/ficha-<id>.md`, escrita por você antes de construir (curta: conceito, visual, mecânica com números, tabela dos 49 golpes, dez combos, supremo, IA) |
| `out/final45/<id>/`, `out/porte45/<id>/` | `out/magos/<id>/` (sem "antes": as capturas do original servem de comparação; tire `vitrine` e `parado` do original) |
| `loadFinal`, `loadPorte` | `loadMago('<id>')`, de `tests/final-harness.mjs` |
| oponente | só `tide`, `koi` ou `kane` |
| "do zero" | é variante: a identidade visual do monge fica (§1); kit, mecânica, golpes, poses, combos, supremo, efeitos e sons são novos |

- O andaime já está pronto: todos os arquivos do conjunto padrão do seu `id` existem como esboço e estão no
  `index.html`, e `tools/scenarios-<id>.mjs` já é importado em `tools/scenarios.mjs`. **Não edite o `index.html`**,
  `src/ui/`, `src/ai/`, `src/engine/`, `src/v4/`, `src/rules/`, `src/stages/`, `tests/harness.mjs`,
  `tests/final-harness.mjs`, `tools/scenarios.mjs`, `docs/COMBOS.md` nem arquivo de outro `id`. Esboço que você não
  usar: uma linha só, `// sem uso (variante feiticeira)`, e liste no relatório.
- O seu lutador **não entra no `ROSTER_ORDER`, no `HOME_STAGE` nem na aba MONGES** durante a obra (id sem lutador
  pronto quebra a seleção). A integração faz isso, com o cenário `temple`.
- Proibido git que escreve (`commit`, `add`, `stash`, `checkout`, `restore`, `reset`, `clean`). Leitura pode.
- **Há outra obra na mesma pasta:** uma sessão refaz o `constantino` e mexe nos efeitos do `sanctum` e da `destiny`, e
  o porte do `ninja` está sem commit. Não toque nesses arquivos nem nos dos outros três monges feiticeiros.
- Grave arquivos inteiros e rode `node --check` logo depois em todo arquivo de simulação; deixe o lutador sempre
  carregável. Não rode a suíte inteira: rode os seus testes e, no fim, os que citam o seu `id`.
- Critérios de pronto: os de `REGRAS-FASE1.md` §5 e `LICOES-LEVA1.md` (equilíbrio N = 6, ≥ 300 partidas por nível em
  duas sementes, níveis 4 e 8 entre 40% e 60%; mecânica usada pela IA em mais da metade das partidas; simetria
  espelhada da mecânica e dos dez combos contra `tide`, `koi` e `kane`; pé que não escorrega; pano que não estica;
  `Puppet` da seleção sem erro), total de 160 a 260 KB, desenho ≥ 26 KB, arquivos de até 800 linhas.
- Capturas em `out/magos/<id>/`: `vitrine.png`, `cordas.png`, `andar.png`, `pulo.png`, `ko.png`, `parado.png`,
  `supremo.png`, três combos, `motor45.png`, e a `vitrine` do original ao lado (`original.png`). Olhe cada uma com a
  ferramenta Read. Variante e original lado a lado têm de parecer o mesmo monge em outra disciplina.
- Relatório final (a sua resposta): curto e honesto, como em `REGRAS-FASE1.md` §6. O texto da seção do
  `docs/COMBOS.md` vai em `out/magos/<id>/COMBOS-secao.md`; pedidos para a integração em
  `out/magos/<id>/pedidos.md`.

## 4. Ordem

1. **Andaime** (coordenador, feito em 5/12/2026): esboços, `index.html`, cenários e `loadMago`.
2. **Obra**: os quatro construtores ao mesmo tempo, cada um com a própria ficha (passos da `REGRAS-FASE1.md` §4).
3. **Revisão**: um revisor independente por variante olha capturas e código contra o padrão e as regras; o dono corrige;
   segunda revisão.
4. **Integração** (coordenador): `ROSTER_ORDER`, `HOME_STAGE`, aba MONGES (cada variante ao lado do original),
   `src/ui/movetips.js`, `docs/COMBOS.md`, testes que dependem do elenco, captura da seleção real, testes que citam os
   quatro ids, e um commit por variante.
