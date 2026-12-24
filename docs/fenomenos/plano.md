# Fenômenos — cinco lutadores em torno de técnicas de game dev

Leva de 21/12/2026, motor 5.0 MoveGo. O usuário pediu cinco personagens "usando o melhor de tech de gaming dev" e
escolheu estes entre oito conceitos. Em cada um, **uma técnica conhecida de desenvolvimento de jogos é a mecânica**: ela
decide a luta dentro da simulação e também aparece no desenho.

| Ficha | ID · prefixo · glifo | Casa | Técnica | Decisão do jogador | Vida |
|---|---|---|---|---|---:|
| [Lentera](ficha-lentera.md) | `lentera` · `ltr` · 幕 | `telhados` | Luz 2D: raios, oclusão e sombra projetada | Onde deixar a lamparina: sombra longa e lenta ou curta e rápida | 960 |
| [Micélia](ficha-micelia.md) | `micelia` · `mcl` · 菌 | `bambuzal` | Reação-difusão (Gray-Scott) | Deixar a colônia crescer ou estourar agora | 980 |
| [Filó](ficha-filo.md) | `filo` · `fil` · 絲 | `mercado` | Andar procedural com IK e fios XPBD | Que fio esticar, e quando correr por ele | 940 |
| [Sibila](ficha-sibila.md) | `sibila` · `sbl` · 卜 | `santuario` | Previsão por n-gramas | Quando selar a carta que lê o hábito do rival | 950 |
| [Samra](ficha-samra.md) | `samra` · `smr` · 沙 | `necropole` | Pilha de areia (autômato de talude) | Onde amontoar e quando derrubar a duna | 1020 |

Aba nova na integração: **FENÔMENOS** (`fenomenos`). Pastas: `docs/fenomenos/` e `out/fenomenos/<id>/`.

## 1. Contratos comuns

Valem o [guia MoveGo](../movego/GUIA-LUTADOR-5.md) (Parte A inteira) e os contratos do §4 e a matriz dos 49 do §7 do
[plano da Travessia](../travessia/plano.md). Mais estes, próprios da leva:

- **A técnica é de verdade.** O campo, a grade, o modelo ou os fios existem como estado da simulação e mudam o
  resultado. Efeito visual que só imita a técnica não conta. O desenho lê o estado; nunca o contrário.
- **Estado compacto e clonável.** Campos e grades em `Float64Array` de tamanho fixo (ou arrays de números) no `F`.
  Nada de `Map`, `Set`, classes, closures ou objetos do canvas em `M`. O replay copia com `structuredClone`.
- **Determinismo.** Só `+ − × ÷`, `Math.min/max/abs/floor` e `mg-math.js` no código do campo. Ordem de varredura fixa e
  **espelhada**: varrer uma grade só da esquerda para a direita quebra a simetria entre os slots. Calcular o passo num
  segundo buffer a partir do primeiro, ou varrer a partir do lado para onde o dono olha.
- **Gerente único.** O que depende dos dois lutadores roda no `projStep`, num gerente por partida (§9 do guia), também
  no espelho. Provar que ele não muda a IA rival.
- **Rounds.** Tudo volta ao começo no round novo, exceto o que a ficha disser.
- **Custo.** Mecânica na simulação até 0,15 ms por quadro no Node fora do `vm`; desenho próprio até 2 ms por quadro no
  Chromium com Metal, medido numa luta de verdade. Texturas procedurais em canvas próprio de baixa resolução,
  reutilizado, com o passo limitado por quadro. Nada de `getImageData` por quadro na tela inteira.
- **O rival entende e responde.** Cada mecânica tem aviso visível no palco (sem depender de cor nem de som) e uma
  resposta que qualquer lutador consegue dar com os golpes normais.
- **Legível no elenco escuro.** O campo desenhado nunca esconde os pés, as mãos nem os golpes dos dois lutadores.

## 2. Comandos lentos

O usuário espera o resultado, então os scripts de medida terminam em cerca de um minuto:

- Equilíbrio: `node out/fenomenos/equilibrio.mjs <id> <nível> <semente>` já divide os rivais em processos paralelos.
  As vagas são comuns aos cinco construtores (6 processos na máquina toda), então ele espera a vez sozinho.
- Rodar arquivos de teste independentes ao mesmo tempo, numa chamada só. Não cortar testes nem amostra para ganhar
  tempo: as metas do guia (300 partidas por nível, duas sementes) continuam.
- Enquanto ajusta, medir contra poucos rivais; a medida completa só no fim.

## 3. Pronto

Os critérios da §16 do guia, com a mecânica usada pela CPU em mais da metade das partidas nos níveis 4 e 8. Fora da
faixa de 40–60% com as alavancas da ficha: parar e relatar com números, porque vida e dano são decisão do usuário.
