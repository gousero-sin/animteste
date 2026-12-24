// Zonas dos obstáculos sólidos e o efeito das paredes de cada cenário (simulação; comportamento em
// src/engine/obstaculos.js, modelos 3D em src/fx/relevo-obstaculos.js, 2D de reserva em src/fx/obstaculos.js).
// Posições: longe dos pontos de partida (±230, com o corpo até ±256), dos itens iniciais (±520/±540) e das paredes
// (pelo menos 250 de folga para ninguém ficar preso entre o sólido e a parede). Só com a chave Regras de palco.
'use strict';

// ---------- obstáculos (x = centro) ----------
// Beco: barricada de caixotes à direita (o botijão fica à esquerda, em -630); quebrada, solta um caixote
obsZonas('beco', [{ type: 'barricada', look: 'caixotes-beco', x: 400, drop: 'becoCrate' }]);
// Mercado: barricada de caixotes de laranja à esquerda (o fogareiro está em -760..-600)
obsZonas('mercado', [{ type: 'barricada', look: 'caixotes-mercado', x: -400, drop: 'mktCrate' }]);
// Quebra-Mar: barricada de carga perto do mar (protege o parapeito do ring out até ser quebrada); solta a boia
obsZonas('quebramar', [{ type: 'barricada', look: 'caixotes-cais', x: -690, drop: 'quebraBuoy' }]);
// Necrópole: o obelisco de pé à esquerda (o braseiro cai em -740..-560); racha, tomba e a areia o devolve
obsZonas('necropole', [{ type: 'coluna', look: 'obelisco', x: -380 }]);
// Santuário: coluna de pedra à direita (o espelho fica em 520..560)
obsZonas('santuario', [{ type: 'coluna', look: 'coluna-santuario', x: 370 }]);
// Templo Nevado: coluna à direita (o sino cai em 560..760) e mureta no meio do lago congelado (-720..-380)
obsZonas('temple', [
  { type: 'coluna', look: 'coluna-templo', x: 400 },
  { type: 'muro', look: 'mureta', x: -640 },
]);
// Recife: rocha baixa à esquerda (o gêiser d'água está em 420..560)
obsZonas('recife', [{ type: 'muro', look: 'rocha-baixa', x: -440, w: 96, h: 64 }]);

// ---------- paredes da arena ----------
// Bambuzal: cerca de bambu elástica dos dois lados
obsParedes('bambuzal', { left: { kind: 'elastica', look: 'bambu' }, right: { kind: 'elastica', look: 'bambu' } });
// Mercado: biombo de papel à direita (rasga)
obsParedes('mercado', { right: { kind: 'papel', look: 'papel' } });
// Telhados: biombo de papel do pavilhão à esquerda; à direita o beiral (cai do telhado e volta pela escada)
obsParedes('telhados', { left: { kind: 'papel', look: 'papel' }, right: { kind: 'ringout', look: 'beiral', mode: 'telhado', rail: 2 } });
// Arena de Lava: rocha em brasa dos dois lados
obsParedes('lava', { left: { kind: 'perigosa', look: 'brasa' }, right: { kind: 'perigosa', look: 'brasa' } });
// Beco: cerca elétrica à direita
obsParedes('beco', { right: { kind: 'perigosa', look: 'cerca-eletrica' } });
// Tempestade: cerca elétrica carregada pela tempestade à direita (o para-raios fica à esquerda)
obsParedes('storm', { right: { kind: 'perigosa', look: 'cerca-eletrica' } });
// Quebra-Mar: o parapeito do lado do mar (esquerda, os tetrápodes); a onda leva
obsParedes('quebramar', { left: { kind: 'ringout', look: 'parapeito', mode: 'mar', rail: 2 } });
