// Bambuzal sob Chuva (id bambuzal, 竹): duelo wuxia num bambuzal fechado, aguaceiro de fim de tarde, relâmpago longe.
// Primeiro cenário inteiro no Bastidor (defineStage2): camadas do Biombo em bambuzal-art.js, física em
// bambuzal-world.js, desenho por quadro em bambuzal-draw.js, props/sons/música em bambuzal-props.js. A parte da
// simulação (catálogo de props e zonas) está em src/palco/bambuzal.js. Ficha: docs/cenarios-update/fichas/bambuzal.md.
// Tudo aqui é apresentação: a luta nunca lê nada destes arquivos.
'use strict';

const BMB_HIT_KICK = { 0: 0.14, 1: 0.3, 2: 0.55 };   // rad/s no colmo colado ao golpe, por tamanho
const BMB_KO_KICK = 1.1;

function bmbImpact(x, y, power) {
  bmbKickAll(x, power);
  bmbKickFog(x, y, power * 2600);
  bmbNudgeShishi(x, power);
  if (power >= 0.3) {
    const n = Math.round(power * 10);
    for (let i = 0; i < n; i++) bmbSpawnLeaf(x + (Math.random() - 0.5) * 700, -420 - Math.random() * 360, (Math.random() - 0.5) * 120, 0);
  }
}

// relâmpago perto: clarão inteiro, raio grande e trovão alto (o clima só faz os de longe)
function bmbNearBolt(x) {
  StageFX.flash = 1;
  if (typeof Weather !== 'undefined') {
    const cx = typeof Camera !== 'undefined' ? Camera.x : 0;
    Weather.bolt = { x: clamp(0.5 + (x - cx) / 2400, 0.05, 0.95), age: 0, life: 0.5, seed: (Math.random() * 1e5) | 0 };
    Weather.next = Math.max(Weather.next, 4);
  }
  bmbSound('thunder', 0.9);
}

function bmbOnKO(x, y, dir) {
  bmbImpact(x, y, BMB_KO_KICK);
  bmbNearBolt(x);
  Bmb.glow = 1;
  // corte em leque: até três colmos em volta do nocaute
  for (let k = 0; k < 3; k++) if (!bmbCutNearest(x + (k - 1) * 260 * (dir || 1), y - k * 40, dir, 340)) break;
  for (let i = 0; i < 26; i++) bmbSpawnLeaf(x + (Math.random() - 0.5) * 1400, -500 - Math.random() * 400, (Math.random() - 0.5) * 400, 0);
  if (typeof Kairos !== 'undefined') Kairos.light(x, -300, [210, 224, 255], 900, 0.5, 0.4);
}

function bmbOnHit(e, x, y) {
  const big = e.big || 0, dir = e.dir || 1;
  if (e.ko) { bmbOnKO(x, y, dir); return; }
  bmbImpact(x, y, BMB_HIT_KICK[big] || BMB_HIT_KICK[2]);
  if (big >= 2 && !e.proj) bmbCutNearest(x, y, dir);
}

function bmbOnFall(x, v) {
  const k = clamp(v / 1400, 0.4, 1.5);
  if (bmbRipple(x, 5 * k)) bmbSplashAt(x, 8);
  else bmbSplashAt(x, 3);
  bmbImpact(x, -20, 0.22 * k);
}

function bmbOnWall(e) {
  const side = e.side || 1, wall = (typeof WALL_FACE !== 'undefined' ? WALL_FACE : 986) * side;
  bmbImpact(wall, -120, 0.45);
  Bmb.fgV[side > 0 ? 1 : 0] += 9;
  for (let i = 0; i < 12; i++) bmbSpawnLeaf(wall - side * (80 + Math.random() * 300), -600 - Math.random() * 200, -side * 160, 0);
}

function bmbOnEvent(e, G) {
  Bmb.ready();
  Bmb.G = G || Bmb.G;
  const x = Number.isFinite(e.px) ? e.px : Number.isFinite(e.x) ? e.x : 0;
  const y = Number.isFinite(e.py) ? e.py : Number.isFinite(e.y) ? e.y : -100;
  switch (e.type) {
    case 'hit': bmbOnHit(e, x, y); break;
    case 'block': bmbImpact(x, y, 0.1); break;
    case 'parry': bmbImpact(x, y, 0.2); break;
    case 'guardBreak': bmbImpact(x, y, 0.5); bmbCutNearest(x, y, e.dir || e.face || 1); break;
    case 'land': { const v = e.v || 500; if (bmbRipple(x, clamp(v / 500, 1.5, 5)) && v > 900) bmbSplashAt(x, 4); break; }
    case 'dash': bmbRipple(x, 2); break;
    case 'knockdown': case 'groundBounce': bmbOnFall(x, e.v || 900); break;
    case 'koLand': bmbOnFall(x, (e.v || 900) + 500); break;
    case 'wallBounce': bmbOnWall(e); break;
    // supremo: a chuva para em fios de prata, a névoa recua e o bosque se curva para longe de quem chamou
    case 'superFlash': Bmb.still = 1; bmbImpact(x, -200, 0.6); break;
    case 'cineHit': bmbImpact(x, y, 0.35); break;
    // simulação (src/engine/fixos.js): golpe na poça escorrega e espirra
    case 'fixSlip': bmbSplashAt(x, 6); bmbRipple(x, 3); break;
    case 'fixRelease': bmbCutNearest(x, -200, x < 0 ? 1 : -1, 260); break;
    case 'cineFinal': bmbImpact(x, y, 0.9); bmbCutNearest(x, y, e.dir || 1, 420); StageFX.flash = Math.max(StageFX.flash, 0.7); break;
    default: break;
  }
}

defineStage2({
  id: 'bambuzal', name: 'Bambuzal sob Chuva', glyph: '竹',
  sky: [[34, 46, 48], [204, 212, 204]],
  skyStops: [[0, [30, 42, 42]], [0.3, [74, 92, 88]], [0.62, [168, 182, 174]], [0.82, [204, 212, 204]], [1, [196, 204, 196]]],
  ink: [86, 112, 84],
  weather: 'rain',     // relâmpago de longe com trovão e a garoa do clima; o aguaceiro vem dos véus do cenário
  wind: BMB_WIND,
  layers: [
    { p: 0.03, key: 'montes', box: [-2900, -1000, 5800, 1040], paint: bmbMountains([176, 192, 186], 0.95), soft: 1 },
    { p: 0.07, key: 'longe', box: [-2800, -1160, 5600, 1220], soft: 1, haze: [196, 206, 198, 0.4],
      paint: bmbRank({ seed: 11, x0: -2700, x1: 2700, gap: 30, hMin: 760, hMax: 1100, wMin: 6, wMax: 10, lean: 30, rgb: [150, 172, 160], flat: true, node: 70, fade: 520, keep: 0.08 }) },
    { p: 0.07, key: 'longe-sombra', box: [-2800, -1160, 5600, 1220], soft: 1, res: 0.4, alpha: () => (StageFX.flash || 0) * 0.85,
      paint: bmbRank({ seed: 11, x0: -2700, x1: 2700, gap: 30, hMin: 760, hMax: 1100, wMin: 6, wMax: 10, lean: 30, rgb: [44, 58, 54], flat: true, node: 70, fade: 520, keep: 0.08 }) },
    { p: 0.14, key: 'longe2', box: [-2600, -1240, 5200, 1300], soft: 0.6, haze: [196, 206, 198, 0.22], live: bmbLiveLonge2,
      paint: bmbRank({ seed: 23, x0: -2500, x1: 2500, gap: 46, hMin: 860, hMax: 1180, wMin: 10, wMax: 15, lean: 40, rgb: [124, 148, 132], node: 85, leaves: true, from: 0.6, dense: 0.45, leafK: 0.8, fade: 460, keep: 0.1 }) },
    { p: 0.14, key: 'longe2-sombra', box: [-2600, -1240, 5200, 1300], soft: 0.6, res: 0.4, alpha: () => (StageFX.flash || 0) * 0.7,
      paint: bmbRank({ seed: 23, x0: -2500, x1: 2500, gap: 46, hMin: 860, hMax: 1180, wMin: 10, wMax: 15, lean: 40, rgb: [36, 50, 44], node: 85, leaves: true, from: 0.6, dense: 0.45, leafK: 0.8, flat: true, fade: 460, keep: 0.1 }) },
    { p: 0.24, key: 'meio', box: [-2300, -1300, 4600, 1360], soft: 0.3, haze: [196, 206, 198, 0.1], live: bmbLiveMeio,
      paint: bmbRank({ seed: 37, x0: -2200, x1: 2200, gap: 72, hMin: 950, hMax: 1260, wMin: 14, wMax: 21, lean: 50, rgb: [98, 126, 106], node: 95, leaves: true, from: 0.5, dense: 0.6, leafK: 1, fade: 330, keep: 0.25,
        skip: x => Math.abs(x - BMB_HUT.x) < 230, extra: bmbHut }) },
    { p: 0.40, key: 'perto', box: [-2000, -1400, 4000, 1450], soft: 0.1,
      paint: bmbRank({ seed: 53, x0: -1900, x1: 1900, gap: 128, hMin: 1050, hMax: 1350, wMin: 19, wMax: 27, lean: 60, rgb: [72, 100, 78], node: 110, leaves: true, from: 0.42, dense: 0.75, leafK: 1.25, fade: 240, keep: 0.45,
        extra: (c, rr) => bmbFerns(c, rr, -1900, 1900, 26, 1.2, [66, 92, 62]) }) },
    { p: 0.58, key: 'perto2', box: [-1800, -1500, 3600, 1540], soft: 0.04, live: bmbLivePerto2,
      paint: bmbRank({ seed: 71, x0: -1700, x1: 1700, gap: 460, hMin: 1200, hMax: 1480, wMin: 32, wMax: 42, lean: 40, rgb: [52, 76, 58], node: 140, leaves: true, from: 0.35, dense: 0.8, leafK: 1.6, fade: 160, keep: 0.6,
        skip: x => Math.abs(x) < 260 }) },
    { p: 0.86, key: 'lanterna', box: [240, -215, 470, 232], live: bmbLiveLanterna, paint: bmbLantern },
    { p: 1, key: 'chao', box: [-1500, -30, 3000, 330], paint: bmbGround },  // a câmera mais aberta mostra ~240 abaixo do chão
  ],
  art: bmbArt,
  // parede desejada: 'bamboo' (paliçada de colmos amarrados com corda, musgo na base, água escorrendo; racha em lascas
  // verdes). A biblioteca de materiais está sendo feita em paralelo: por ora a placa lisa no tom do bambuzal.
  walls: { mat: 'bamboo' }, // cerca de bambu
  floor: bmbFloor,
  front: bmbFront,
  step: bmbStep,
  onEvent: bmbOnEvent,
  reset() { Bmb.reset(); },
});

// leitura para os testes e as capturas
STAGES.bambuzal.debug = () => ({
  stalks: Bmb.stalks.map(S => ({ x: S.x, a1: S.a1, a2: S.a2, cut: S.cut })),
  pieces: Bmb.pieces.length, cuts: Bmb.cuts, leaves: Bmb.leaves.length, still: Bmb.still,
  puddles: Bmb.puddles.map(P => ({ x: P.x, rx: P.rx, rings: P.rings.length })),
  shishi: { ...Bmb.shishi },
});
