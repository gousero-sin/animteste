// Zonas dos elementos fixos novos (simulação; comportamento em src/engine/fixos-novos.js, modelos 3D em
// src/fx/relevo-fixos.js). Ficam à parte das fichas do Bastidor (fxnZonas soma às zonas do cenário sem registrar o
// cenário de novo). Posições longe dos pontos de partida (±230) quando é perigo, e das zonas fixas antigas.
'use strict';

// Tempestade (o único cenário sem elemento fixo): para-raios na esquerda e vento em todo o palco (a biruta fica em `at`)
fxnZonas('storm', [
  { kind: 'fixture', type: 'raio', look: 'para-raios', x0: -620, x1: -500 },
  { kind: 'fixture', type: 'vento', look: 'biruta', x0: -1000, x1: 1000, at: 700, dir: -1 },
]);
// Convés: canhão na direita, apontado para a esquerda (o barril de pólvora fica no caminho da bala, em -650)
fxnZonas('conves', [{ kind: 'fixture', type: 'canhao', look: 'canhao', x0: 570, x1: 690, dir: -1 }]);
// Abismo: duas fendas ligadas e um cristal que devolve projéteis (o gêiser da fenda está em 440..580)
fxnZonas('abismo', [
  { kind: 'fixture', type: 'portal', look: 'portal-fenda', x0: -720, x1: -640, pair: 'abismo' },
  { kind: 'fixture', type: 'portal', look: 'portal-fenda', x0: 640, x1: 720, pair: 'abismo' },
  { kind: 'fixture', type: 'espelho', look: 'cristal', x0: -470, x1: -440 },
]);
// Acreção: portais nas pontas e uma faixa de gravidade baixa (o jato de plasma está em -560..-420)
fxnZonas('acrecao', [
  { kind: 'fixture', type: 'portal', look: 'portal-anel', x0: -800, x1: -720, pair: 'acrecao' },
  { kind: 'fixture', type: 'portal', look: 'portal-anel', x0: 720, x1: 800, pair: 'acrecao' },
  { kind: 'fixture', type: 'gravidade', look: 'gravidade-rocha', x0: 280, x1: 600, k: 0.5 },
]);
// Mar da Serenidade: faixa de gravidade baixa na cratera (o jato de gás está em -520..-380)
fxnZonas('lunar', [{ kind: 'fixture', type: 'gravidade', look: 'gravidade-pilar', x0: 300, x1: 700, k: 0.5 }]);
// Lux: espelho na esquerda e a alavanca do guincho do lustre (o lustre de cristal cai em 520..740)
fxnZonas('lux', [
  { kind: 'fixture', type: 'espelho', look: 'espelho', x0: -560, x1: -520 },
  { kind: 'fixture', type: 'alavanca', look: 'alavanca-lux', x0: 400, x1: 440, target: 'lustre' },
]);
// Santuário: espelho na direita (o candelabro cai em -760..-540)
fxnZonas('santuario', [{ kind: 'fixture', type: 'espelho', look: 'espelho', x0: 520, x1: 560 }]);
// Necrópole: areia movediça na direita (o braseiro cai em -740..-560)
fxnZonas('necropole', [{ kind: 'fixture', type: 'areia', look: 'areia', x0: 360, x1: 620 }]);
// Templo Nevado: lago congelado na esquerda (o sino cai em 560..760)
fxnZonas('temple', [{ kind: 'fixture', type: 'gelo', look: 'gelo', x0: -720, x1: -380 }]);
// Fundição: esteira na esquerda (leva para a parede; o motor fica na ponta de dentro) e a alavanca que corta o vapor
fxnZonas('fundicao', [
  { kind: 'fixture', type: 'esteira', look: 'esteira', x0: -900, x1: -600, dir: -1 },
  { kind: 'fixture', type: 'alavanca', look: 'alavanca-fundicao', x0: 480, x1: 520, target: 'geiser' },
]);
// Quebra-Mar: comporta do dreno na esquerda, aberta pela alavanca do píer na direita (o barril de óleo está em 610..670)
fxnZonas('quebramar', [
  { kind: 'fixture', type: 'comporta', look: 'comporta', x0: -560, x1: -420 },
  { kind: 'fixture', type: 'alavanca', look: 'alavanca-quebramar', x0: 380, x1: 420, target: 'comporta' },
]);
