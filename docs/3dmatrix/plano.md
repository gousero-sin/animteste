# Revamp dos quatro: Holy, Tiamara, Roux e Emiscero

Pedido de 22/12/2026: refazer os quatro **por inteiro**, conceito e habilidades, com poderes espetaculares em 3D. Motor
escolhido pelo usuário: 5.0 (MoveGo) + 3DMatrix. Conceitos escolhidos por ele, fixos:

| Ficha | id · prefixo | Casa | O 3D é | A decisão |
|---|---|---|---|---|
| [Holy, o Serafim do Vazio](ficha-holy.md) | `holy` · `bh/BH_` | `acrecao` | três rodas de olhos que giram em volta dele | em que inclinação deixar cada roda |
| [Tiamara, a Mãe das Cinco Cabeças](ficha-levi.md) | `levi` · `lvt/LVT_` | `conves` | hidra de cinco cabeças que sai das costas | quais três cabeças manter acordadas |
| [Roux, o Colecionador de Deuses](ficha-roux.md) | `roux` · `rux/RUX_` | `lux` | máscaras em órbita que guardam golpes reais | usar, fundir ou guardar para vestir todas |
| [Emiscero, o Olho do Furacão](ficha-emiscero.md) | `emiscero` · `ems/EMS_` | `storm` | furacão que arrasta pedra, raio e rival | onde pôr o furacão, quando apertar e soltar |

## Contratos
1. Leia o [guia do 3DMatrix](GUIA-3DMATRIX.md) e a Parte A do [guia do 5.0](../movego/GUIA-LUTADOR-5.md).
2. **Refazer é refazer.** Corpo, roupa, rosto, nomes, golpes, combos, supremo, sons, HUD e IA novos. Do código antigo só
   se aproveita encanamento. O estado de antes está em `out/3dmatrix/antes/quatro-antes.tgz`.
3. Os 49 golpes, os dez combos, a ficha de status, o supremo de 260 ou mais: guia do 5.0, §7.
4. **Os combos emendam misturando botões:** L e K em qualquer ordem, nos ritmos de 7, 8 e 14 quadros (o usuário já se
   queixou disso). Rode `tests/fluidos-mistos.test.mjs`.
5. O espetáculo está nos especiais comuns, não só no supremo: cada um dos dez mostra o 3D de um jeito próprio.
6. Todo poder tem aviso legível e uma resposta que qualquer lutador consegue dar com golpes normais.
7. Estado zera por round. Simétrico nos slots 0 e 1, também contra si mesmo. Replay com `structuredClone`.
8. Custo: simulação até 0,15 ms por quadro no Node; 3D até 2,5 ms por quadro no Chromium com Metal.
9. Sem WebGL a luta continua jogável (o `wire`).
