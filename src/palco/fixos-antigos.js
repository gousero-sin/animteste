// Elementos fixos dos cenários antigos (simulação): só zonas `fixture`, o catálogo de props continua o de
// STAGE_PROPS (propsMode 'append' sem props novos). O comportamento está em src/engine/fixos.js; o desenho, em
// src/fx/fixos.js, escolhido por `look`. Posições longe dos pontos de partida (±230) e das paredes (±966).
'use strict';

// lustre/sino: x0..x1 é onde ele cai; `side` é a parede cujos quiques o derrubam; `need` quiques; `h` altura
definePalco({ id: 'temple', zones: [{ kind: 'fixture', type: 'lustre', look: 'sino', x0: 560, x1: 760, side: 1, need: 2, h: 250 }] });
definePalco({ id: 'santuario', zones: [{ kind: 'fixture', type: 'lustre', look: 'candelabro', x0: -760, x1: -540, side: -1, need: 2, h: 240 }] });
definePalco({ id: 'lux', zones: [{ kind: 'fixture', type: 'lustre', look: 'lustre-cristal', x0: 520, x1: 740, side: 1, need: 2, h: 260 }] });
definePalco({ id: 'necropole', zones: [{ kind: 'fixture', type: 'lustre', look: 'braseiro', x0: -740, x1: -560, side: -1, need: 2, h: 250 }] });

// barril: fica no centro de x0..x1; golpe, item arremessado ou projétil acende o pavio
definePalco({ id: 'conves', zones: [{ kind: 'fixture', type: 'barril', look: 'barril-polvora', x0: -680, x1: -620 }] });
definePalco({ id: 'quebramar', zones: [{ kind: 'fixture', type: 'barril', look: 'barril-oleo', x0: 610, x1: 670 }] });
definePalco({ id: 'beco', zones: [{ kind: 'fixture', type: 'barril', look: 'botijao', x0: -660, x1: -600 }] });

// gêiser: irrompe a cada `every` quadros (primeira em `first`), com aviso 1,6 s antes
definePalco({ id: 'lava', zones: [{ kind: 'fixture', type: 'geiser', look: 'geiser-lava', x0: -560, x1: -420, first: 540, every: 720 }] });
definePalco({ id: 'recife', zones: [{ kind: 'fixture', type: 'geiser', look: 'geiser-agua', x0: 420, x1: 560, first: 600, every: 780 }] });
definePalco({ id: 'acrecao', zones: [{ kind: 'fixture', type: 'geiser', look: 'jato-plasma', x0: -560, x1: -420, first: 560, every: 700 }] });
definePalco({ id: 'abismo', zones: [{ kind: 'fixture', type: 'geiser', look: 'fenda', x0: 440, x1: 580, first: 620, every: 760 }] });
definePalco({ id: 'lunar', zones: [{ kind: 'fixture', type: 'geiser', look: 'jato-gas', x0: -520, x1: -380, first: 580, every: 820 }] });
