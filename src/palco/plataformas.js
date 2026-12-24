// Zonas das plataformas de mão única (simulação; comportamento em src/engine/plataformas.js, modelos 3D em
// src/fx/relevo-plataformas.js, desenho 2D de reserva em src/fx/plataformas.js). Entram como zona `ledge` do Bastidor
// (palZone valida). x0..x1 = o topo onde se pisa (a beirada fica nas duas pontas), h = altura do topo acima do chão.
// Ficam à parte das fichas do Bastidor (pltZonas soma às zonas do cenário).
'use strict';

// Telhados: o beiral alto do pavilhão vizinho, entre o pórtico do gongo (postes em -692 e -468) e o meio do palco.
// A estaca da tirolesa (-280, no chão) fica embaixo do topo; o cabo passa por baixo do beiral.
pltZonas('telhados', [{ type: 'mao', look: 'beiral', x0: -440, x1: -110, h: 240 }]);

// Beco: o patamar de uma escada de incêndio de ferro, no plano da luta, ao lado da janela da esquerda. Mesma altura do beiral (a 220 quem agarra a beirada ficava com os pés quase no
// chão); a escada desce para a esquerda até o chão.
pltZonas('beco', [{ type: 'mao', look: 'escada', x0: -330, x1: -130, h: 240 }]);
