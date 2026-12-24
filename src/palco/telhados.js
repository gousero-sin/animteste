// Telhados da Cidade Proibida: a parte do cenário que muda a luta (simulação determinística, Bastidor). Só dados nesta
// fase: o catálogo entra em STAGE_PROPS.telhados; as zonas ficam em PALCO.telhados para os itens na mão (F4) e os
// elementos fixos (F6). Ficha: docs/cenarios-update/fichas/telhados.md. Vista em src/stages/telhados*.js.
'use strict';

definePalco({
  id: 'telhados',
  props: [
    { kind: 'telTile', name: 'Telha Vidrada', w: 44, h: 34, mat: 'ceramic', mass: 0.8, dmg: 19, hp: 1, use: 'throw' },
    { kind: 'telMast', name: 'Mastro de Bandeira', w: 24, h: 120, mat: 'wood', mass: 0.9, dmg: 18, hp: 3, use: 'swing' },
    { kind: 'telShield', name: 'Escudo de Bronze', w: 46, h: 50, metal: true, mat: 'metal', mass: 1.2, dmg: 22, hp: 2, use: 'shield' },
  ],
  zones: [
    // gongo no pórtico sobre a cumeeira: golpe forte ou corpo arremessado ali toca o gongo (onda que empurra, sem dano)
    { kind: 'fixture', name: 'gongo', x0: -660, x1: -500, y: -200, push: 8, radius: 260, cd: 240 },
    // telhas soltas na cumeeira: pouso, freada ou queda ali escorrega para o lado em que vinha
    { kind: 'hazard', name: 'telhasSoltas', x0: 200, x1: 420, slide: 120, frames: 20 },
    // mastro da bandeira: golpe forte no mastro o quebra e nasce o prop telMast no chão
    { kind: 'fixture', name: 'mastro', x0: 500, x1: 560, spawn: 'telMast' },
  ],
});
