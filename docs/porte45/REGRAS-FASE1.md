# Porte 4.5: regras da fase 1 (construtores `pt_<id>`)

Vale para os nove: `capoeira`, `chrono`, `puppeteer`, `storm`, `lava`, `ninja`, `reaper`, `infernal`, `exorcist`.
Plano: `docs/Next-plan.md` (Frente B). A sua ficha, **aprovada pelo usuário em 26/11/2026 com todas as recomendações
do designer**, é `docs/porte45/ficha-<id>.md`: nas "Decisões para o usuário", vale a opção recomendada. A ficha manda;
onde ela e o motor não fecharem, resolva do jeito mais fiel à ficha e anote no relatório.

## 1. O que vale do plano da Versão Final

Leia `docs/plano-versao-final.md` §1 (regras 1 a 12), §3 (arquivos) e §5 (critérios). Tudo vale aqui, com estas
trocas:

| lá | aqui |
|---|---|
| `docs/final45/ficha-<id>.md` | `docs/porte45/ficha-<id>.md` |
| `out/final45/<id>/` | `out/porte45/<id>/` (o "antes" está em `out/porte45/<id>/antes/`, com 5 capturas) |
| `loadFinal('<id>')` | `loadPorte('<id>')`, de `tests/final-harness.mjs` |
| oponente `storm`, `reaper`, `tide`, `koi`, `kane` | **só `tide`, `koi` ou `kane`** (os outros oito estão em obra) |
| "do zero de verdade" | a identidade e a ideia central da mecânica ficam; o resto é refeito como a ficha diz |
| proibido qualquer git | proibido git que escreve (`commit`, `add`, `stash`, `checkout`, `restore`, `reset`, `clean`). Leitura (`git diff`, `git show`, `git log`) pode. Quem commita é o coordenador |
| oito agentes na pasta | até nove, mais uma sessão do usuário mexendo em `src/engine/cine.js` |

## 2. Estado da árvore

- A fase 0 já deixou no `index.html` todas as linhas do conjunto padrão do seu `id` (§3 do plano da Versão Final);
  os arquivos que faltavam são esboços de duas linhas. **Não edite o `index.html`.** Arquivo antigo que você não
  usar: regrave com uma linha só, `// aposentado (porte 4.5)`, e liste no relatório.
- `PP_LEG_MAX`, `PP_ARM_MAX` e `ppFitLimbs` saíram de `src/fighters/puppeteer.js` e moram em
  `src/fighters/limb-fit.js` (arquivo comum; pode usar, não edite).
- A correção da cinemática (`src/engine/cine.js`) está aberta em outra sessão. A suíte de referência
  (`out/porte45/baseline-tests.txt`) tem 14 falhas que não são suas (lista em `out/porte45/baseline-falhas.txt`).
  Não tente consertar; não contorne o `dir` nulo do golpe final da cinemática de um jeito que quebre quando o motor
  for corrigido (calcule a direção no seu `step` a partir das posições, que serve nos dois casos).
- Não edite `src/engine/`, `src/v4/`, `src/rules/`, `src/ai/`, `src/ui/`, `src/stages/`, `tests/harness.mjs`,
  `tests/final-harness.mjs`, `tools/scenarios.mjs`, `docs/COMBOS.md` nem arquivo de outro `id`. Se precisar de algo
  nesses lugares, escreva o pedido no relatório (a integração faz).

## 3. Globais do kit antigo que outros arquivos usam

Antes de apagar ou renomear qualquer função, constante, pose, `PROJ.*`, `SFX.*` ou `FXP.*` do kit antigo, procure o
nome em `src/`, `tests/` e `tools/` fora dos seus arquivos (`rg -n '\bNOME\b' src tests tools`). Se outro lutador ou
teste alheio usa, **mantenha** (com o corpo antigo, num bloco "legado em uso por <quem>") e liste no relatório. A
lista que o coordenador levantou está em `docs/porte45/globais-em-uso.md`; ela é ponto de partida, não é completa.

Testes alheios usam `storm`, `reaper`, `lava` e `ninja` como alvo parado (altura, peso, caixa, vida). Onde a ficha
diz que corpo, vida e caixas ficam iguais, confira com número contra `out/porte45/<id>/antes/`.

## 4. Ordem do trabalho (com captura olhada ao fim de cada passo)

1. corpo, roupa e aparelho físico (vitrine e `Puppet` da seleção);
2. movimento (`defineMotion`): parado, alerta, andar, correr, freada, pulo (subida, ápice, queda), KO, gestos `fid.*`;
3. mecânica e golpes de base;
4. especiais, direcionais, aéreos e combos;
5. supremo e cinemática;
6. efeitos e sons;
7. IA (`AI_PLUS`, `aiHook`) e equilíbrio.

Grave arquivos inteiros de uma vez e rode `node --check` logo depois de gravar qualquer arquivo de simulação
(`src/fighters/<id>.js`, `src/moves/<id>*.js`): um erro de sintaxe seu derruba os testes de todo mundo. Deixe o
lutador **sempre carregável** entre um passo e outro (a suíte dos outros carrega o seu arquivo).

## 5. Critérios de pronto (além do §5 do plano da Versão Final)

- `engine: 4.5`, 49 golpes, dez combos fluidos, supremo ≥ 260 (ou o número da ficha), mecânica determinística e
  simétrica nos slots 0 e 1, com teste que joga a mesma partida espelhada.
- **Movimento:** filmes `andar`, `pulo`, `ko` e um de parado (120 quadros), comparados com o "antes" e com o Koi; pé
  não escorrega, nenhum membro passa do limite, nenhuma pose vaza canal para a próxima.
- **Mecânica aparece contra a CPU:** o recurso é usado em mais da metade das partidas da IA nível 4 e 8 (meça).
- **Sem sobra do kit velho:** busca pelo prefixo antigo não acha nada em `src/` fora do bloco de legado em uso.
- Total do lutador entre 160 e 260 KB; desenho (`draw-*`) ≥ 26 KB; arquivos de até 800 linhas.
- `tests/<id>.test.mjs` passa; testes antigos do `id` (`tests/<id>-*.test.mjs`) reescritos ou apagados, dizendo qual.
- Equilíbrio entre 40% e 60% contra o elenco fora da obra (use `loadPorte` num script seu em `out/porte45/<id>/`,
  no molde de `tools/equilibrio-wind.mjs`; não rode `tools/equilibrio.mjs` inteiro, é a integração que roda).
- Capturas em `out/porte45/<id>/`: `vitrine.png`, `cordas.png`, `andar.png`, `pulo.png`, `ko.png`, `parado.png`,
  `supremo.png`, três combos. **Olhadas uma a uma** com a ferramenta Read. Rival das capturas: `tide`, `koi` ou
  `kane`. Em zsh escreva `${id}` antes de `:` (o `$id:t` vira modificador).
- A máquina está com vários agentes: não rode a suíte inteira (`node --test tests/*.test.mjs`); rode os seus testes
  e, no fim, os que citam o seu `id`.

## 6. Relatório final (a sua resposta)

Texto curto e honesto: arquivos escritos (com KB), arquivos aposentados, legado mantido e por quem é usado, testes
reescritos ou apagados, números (dano do supremo, taxa de vitória, uso da mecânica pela IA, total em KB), pedidos para
a integração, o que ficou diferente da ficha e por quê, e pendências. O texto da seção do `docs/COMBOS.md` vai num
arquivo `out/porte45/<id>/COMBOS-secao.md`, não na resposta.
