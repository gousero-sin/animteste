// Zonas das cordas, tirolesas e pêndulos (simulação; comportamento em src/engine/cordas.js, modelos 3D em
// src/fx/relevo-cordas.js). Ficam à parte das fichas do Bastidor (crdZonas soma às zonas do cenário). y para baixo
// (negativo é para cima), como na luta. As pontas altas ficam acima do quadro fechado: a corda entra pelo alto.
// corda: âncora em (centro de x0..x1, ay), comprimento L (a ponta de baixo fica em ay + L, alcançável com um pulo);
// tirolesa: ponta alta (hx, hy), estaca no chão (lx, ly) e o batente onde o cabo chega a stopY;
// pêndulo: pivô em (centro, py), L até o centro do peso (parado ele fica na altura do peito, ao alcance do golpe em pé
// e por baixo de quem pula), r o raio do peso.
'use strict';

// Convés: cordame da enxárcia na esquerda (longe da lanterna de proa, em -330); a âncora do turco vira pêndulo na direita (o canhão fica em 570..690)
crdZonas('conves', [
  { kind: 'fixture', type: 'corda', look: 'cordame', x0: -570, x1: -550, ay: -720, L: 460 },
  { kind: 'fixture', type: 'pendulo', look: 'ancora', x0: 320, x1: 340, py: -660, L: 545, r: 54 },
]);
// Bambuzal: cipó pendurado de um colmo deitado, entre a poça e o colmo da direita
crdZonas('bambuzal', [{ kind: 'fixture', type: 'corda', look: 'cipo', x0: 410, x1: 430, ay: -740, L: 480 }]);
// Fundição: corrente do guindaste no meio e o gancho da ponte rolante em pêndulo sobre a esteira
crdZonas('fundicao', [
  { kind: 'fixture', type: 'corda', look: 'corrente', x0: 30, x1: 50, ay: -720, L: 460 },
  { kind: 'fixture', type: 'pendulo', look: 'gancho', x0: -610, x1: -590, py: -700, L: 585, r: 50 },
]);
// Templo Nevado: o sino pequeno do pórtico balança sobre o lago congelado (o sino grande cai em 560..760)
crdZonas('temple', [{ kind: 'fixture', type: 'pendulo', look: 'sino', x0: -570, x1: -550, py: -680, L: 565, r: 50 }]);
// Abismo: corda presa numa rocha flutuante; aguenta 2,5 s ou um golpe forte e rompe com quem estiver nela
crdZonas('abismo', [{ kind: 'fixture', type: 'corda', look: 'corda-abismo', x0: 170, x1: 190, ay: -740, L: 480, breaks: true, life: 150 }]);
// Mercado: o varal diagonal vira tirolesa, do sobrado da esquerda até a estaca no chão
crdZonas('mercado', [{ kind: 'fixture', type: 'tirolesa', look: 'varal-tirolesa', x0: -940, x1: 280, hx: -940, hy: -560, lx: 280, ly: 0, stopY: -220 }]);
// Telhados: cabo do beiral da direita até a calha lá embaixo
crdZonas('telhados', [{ kind: 'fixture', type: 'tirolesa', look: 'cabo-telhado', x0: -280, x1: 940, hx: 940, hy: -560, lx: -280, ly: 0, stopY: -220 }]);
