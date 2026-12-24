// Fundição a Vapor: a parte da simulação (determinística, só dados). Catálogo de props e zonas do cenário; a vista
// fica em src/stages/fundicao*.js. Ficha de design: docs/cenarios-update/fichas/fundicao.md.
// As zonas ainda são só dados: quem as lê (perigos, elementos fixos) chega numa fase seguinte do plano. A vista já anima
// o jato das grades no ciclo declarado aqui (period, offset, warn, on), lendo M.frame, para casar quando a regra ligar.
'use strict';

definePalco({
  id: 'fundicao',
  props: [
    // pedaço da corrente da ponte rolante: golpe longo
    { kind: 'fndCorrente', name: 'Corrente com Gancho', w: 30, h: 76, metal: true, mat: 'metal', mass: 1.2, dmg: 23, hp: 3, use: 'swing' },
    // disco de ferro fundido com alça: escudo pesado
    { kind: 'fndTampa', name: 'Tampa de Fornalha', w: 50, h: 48, metal: true, mat: 'metal', mass: 1.35, dmg: 21, hp: 3, use: 'shield' },
    // barril de madeira com cintas de ferro: deixado no chão, pega fogo e explode ao ser acertado
    { kind: 'fndBarril', name: 'Barril de Óleo', w: 42, h: 56, metal: true, mat: 'wood', mass: 1.05, dmg: 26, hp: 1, use: 'trap' },
  ],
  zones: [
    // grade de respiro: chia `warn` quadros e sopra `on` quadros a cada `period` (desde `offset`); quem está no chão na faixa
    // leva `dmg` fixo (piso de 1 de vida) e sobe com vy = −lift; no ar, agarrado ou em cinemática passa ileso
    { kind: 'hazard', name: 'vapor', x0: -470, x1: -370, period: 420, offset: 120, warn: 50, on: 36, dmg: 6, lift: 520 },
    { kind: 'hazard', name: 'vapor', x0: 330, x1: 430, period: 420, offset: 330, warn: 50, on: 36, dmg: 6, lift: 520 },
    // cadinho suspenso: `hits` golpes fortes (ou um prop arremessado acima de −300) o tombam; derrama metal por 3 s (dano 10)
    { kind: 'fixture', name: 'cadinho', x0: 600, x1: 760, hits: 2 },
  ],
});
