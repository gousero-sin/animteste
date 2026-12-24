// Bambuzal sob Chuva: a parte da simulação (determinística, só dados). Catálogo de props e zonas do cenário; a vista
// fica em src/stages/bambuzal*.js. Ficha de design: docs/cenarios-update/fichas/bambuzal.md.
// As zonas ainda são só dados: quem as lê (itens na mão, elementos fixos) chega numa fase seguinte do plano.
'use strict';

definePalco({
  id: 'bambuzal',
  props: [
    // o bastão do bambuzal: o colmo que um golpe forte cortou
    { kind: 'bmbColmo', name: 'Colmo Cortado', w: 20, h: 112, mat: 'wood', mass: 0.75, dmg: 17, hp: 3, use: 'swing' },
    // seixo liso do riacho, pesado na mão
    { kind: 'bmbPedra', name: 'Pedra de Rio', w: 40, h: 30, mat: 'stone', mass: 1.15, dmg: 21, hp: 2, use: 'throw' },
    // chapéu cônico de ferro de monge andarilho: escudo (e o metálico do Magnus)
    { kind: 'bmbChapeu', name: 'Chapéu de Ferro', w: 52, h: 26, metal: true, mat: 'metal', mass: 1.0, dmg: 20, hp: 3, use: 'shield' },
  ],
  zones: [
    // poça escorregadia: dash, freada e recuo dentro dela deslizam mais (atrito × slip); a vista desenha a poça nesta faixa
    { kind: 'water', name: 'poca', x0: -724, x1: -516, slip: 0.5 },
    { kind: 'water', name: 'poca', x0: 166, x1: 354, slip: 0.5 },
    // colmo cortável: golpe forte (tier ≥ 2) na faixa corta o colmo e larga um Colmo Cortado no chão (teto de 2 props)
    { kind: 'fixture', name: 'colmo', x0: -440, x1: -356, drop: 'bmbColmo' },
    { kind: 'fixture', name: 'colmo', x0: 548, x1: 632, drop: 'bmbColmo' },
  ],
});
