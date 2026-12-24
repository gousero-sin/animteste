// Mercado Noturno: a parte do cenário que muda a luta (simulação determinística, Bastidor). Só dados nesta fase:
// o catálogo de props entra em STAGE_PROPS.mercado; as zonas ficam em PALCO.mercado para os itens na mão (F4) e os
// elementos fixos (F6) lerem com palZonesAt. Ficha: docs/cenarios-update/fichas/mercado.md. Vista em src/stages/mercado*.js.
'use strict';

definePalco({
  id: 'mercado',
  props: [
    { kind: 'mktCrate', name: 'Caixote de Laranjas', w: 50, h: 40, mat: 'wood', mass: 0.9, dmg: 18, hp: 1, use: 'throw' },
    { kind: 'mktPole', name: 'Vara de Bambu', w: 22, h: 112, mat: 'wood', mass: 0.7, dmg: 16, hp: 3, use: 'swing' },
    { kind: 'mktWok', name: 'Tampa de Wok', w: 54, h: 32, metal: true, mat: 'metal', mass: 1.0, dmg: 20, hp: 2, use: 'shield' },
  ],
  zones: [
    // wok sobre brasa da barraca de macarrão: corpo que cai ou quica ali queima (dano fixo, nunca nocauteia)
    { kind: 'fixture', name: 'fogareiro', x0: -760, x1: -600, dmg: 6, cd: 300 },
    // óleo derramado: quem está solto no chão desliza na direção em que se movia; caído, o dobro
    { kind: 'hazard', name: 'oleo', x0: 380, x1: 600, slide: 60 },
    // varal de lanternas no alto: lançamento acima de y −430 arrebenta a lanterna mais perto, que cai e queima no chão
    { kind: 'fixture', name: 'varal', x0: -900, x1: 900, y: -560, reach: -430, dmg: 4, burn: 120 },
    // barraca da direita: quique forte na parede derruba a vara do toldo, que vira o prop mktPole
    { kind: 'fixture', name: 'barraca', x0: 760, x1: 900, spawn: 'mktPole' },
  ],
});
