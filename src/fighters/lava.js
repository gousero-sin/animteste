// 4. Punhos de Lava — motor 4.0 (Kairos): pesado e lento, manoplas de rocha vulcânica, agarrões, chão em brasa e
// armadura de super. O corpo continua stickman; a tanga chamuscada e as duas pontas do cinto são pano físico e o resto
// (manoplas com chamas, couraça, máscara, cinto com corrente, placas da armadura) é desenhado em draw-lava.js.
'use strict';

// braço e perna da pose nunca esticam por inteiro: o braço para em 63 de 66 e a perna em 89 de 92 (no corpo em cadeia
// do 4.0 um membro reto não tem para que lado dobrar e gira nas pausas longas); com o pé no chão, o quadril sobe o que
// for preciso para a perna caber
const LV_ARM_MAX = 63, LV_LEG_MAX = 89;
function lvFitPose(p) {
  const q = Object.assign({}, p);
  if (q.hip) {
    let hy = q.hip[1];
    for (const f of ['fF', 'fB']) {
      if (!q[f] || Math.abs(q[f][1]) > 2) continue; // só pé apoiado no chão (no ar, abaixo da âncora, a perna é que encurta)
      const dx = q[f][0] - q.hip[0], need = q[f][1] - Math.sqrt(Math.max(0, LV_LEG_MAX * LV_LEG_MAX - dx * dx));
      if (hy < need) hy = need;
    }
    q.hip = [q.hip[0], hy];
    for (const f of ['fF', 'fB']) {
      if (!q[f]) continue;
      const dx = q[f][0] - q.hip[0], dy = q[f][1] - q.hip[1], d = Math.hypot(dx, dy);
      if (d > LV_LEG_MAX) q[f] = [q.hip[0] + dx / d * LV_LEG_MAX, q.hip[1] + dy / d * LV_LEG_MAX];
    }
  }
  for (const h of ['hF', 'hB']) {
    if (!q[h]) continue;
    const d = Math.hypot(q[h][0], q[h][1]);
    if (d > LV_ARM_MAX) q[h] = [q[h][0] / d * LV_ARM_MAX, q[h][1] / d * LV_ARM_MAX];
  }
  return q;
}
function lvFitLib(lib) {
  const out = {};
  for (const k in lib) out[k] = lvFitPose(lib[k]);
  return out;
}

CHAR_DEFS.lava = {
  id: 'lava',
  engine: 4,
  name: 'Punhos de Lava',
  short: 'LAVA',
  glyph: '炎',
  desc: 'Pesado e lento. Agarrões, armadura de super e socos que deixam o chão em brasa.',
  stats: {
    hp: 1030, walkF: 222, walkB: 192, run: 540,
    dashV: 950, dashF: 16, dashInv: [2, 7], bdashV: 770, bdashF: 18, bdashInv: [1, 8],
    jumpV: 1330, jump2V: 1060, jumpX: 290, airAccel: 2070, airMax: 310, jumpPre: 6,
    gravity: 3800, fallMax: 1850, maxJumps: 2, weight: 1.3,
    airDashes: 1, airDashV: 960, airDashF: 16, wallJumpX: 600,
  },
  rig: { scale: 1.1, lw: 20, tw: 25, hr: 23, weapon: 'gauntlet', weaponCfg: { lvOwn: true } },
  look: {
    accent: '#ff6a1a', ghost: '#ffb066', tint: '#ff7a3a', glowRGB: '255,140,60',
    pumpArms: true,
    smearRGB: '255,105,30',
    // pano físico: tanga de couro chamuscado com a barra em brasa e as duas pontas soltas do cinto
    cloth: [
      { type: 'waist', cols: 4, rows: 6, w: 40, len: 46, color: '#2c1511', edge: '#e2581c', line: 'rgba(255,110,40,0.28)', sheen: 'rgba(255,170,90,0.12)', tatter: 0.55, wind: 140, flare: 0.22, seed: 5 },
      { type: 'strip', bone: ['hip', 'neck'], at: 0.07, cols: 2, rows: 8, w: 12, len: 78, color: '#3a1610', edge: '#ff6a1a', tatter: 0.45, wind: 380, lift: 0.7, grav: 1000, layer: 'back', seed: 9 },
      { type: 'strip', bone: ['hip', 'neck'], at: 0.11, cols: 2, rows: 7, w: 9, len: 58, color: '#4a1d12', edge: '#ff8a2a', tatter: 0.4, wind: 420, lift: 0.8, grav: 900, layer: 'back', seed: 15 },
    ],
  },
  // Poses do peso-pesado (refeitas para o 4.0): base larga, ombros à frente e queixo baixo; as manoplas puxam o corpo.
  // Toda pose passa por lvFitLib: braço e perna nunca esticam por inteiro (membro reto gira no corpo em cadeia).
  poses: lvFitLib({
    // guarda de lutador de sumô: joelhos dobrados, pés bem abertos, manoplas baixas na frente do peito e da barriga
    // (a máscara fica à mostra, acima delas), o peso caído para a frente
    ready: { hip: [-5, -69], ln: 12, hd: 10, hF: [40, 22], hB: [24, 30], fF: [50, 0], fB: [-54, 0], glow: 0.3 },
    // bloqueio: afunda o quadril e põe a manopla da frente como escudo à frente do peito, a de trás cobre a barriga
    guard: { hip: [-8, -60], ln: 22, hd: 8, hF: [46, 0], hB: [30, 18], fF: [46, 0], fB: [-54, 0], glow: 0.35 },
    // corrida de touro: tronco deitado, cabeça erguida para ver, manoplas baixas balançando
    run: { hip: [12, -72], ln: 32, hd: -10, hF: [30, 24], hB: [-20, 34], fF: [18, 0], fB: [-18, 0] },
    // ---- leves ----
    jabWind: { hip: [-14, -64], ln: -8, hd: 16, hF: [24, 6], hB: [26, 20], fF: [48, 0], fB: [-50, 0], glow: 0.4 },
    jab: { hip: [10, -65], ln: 20, hd: 12, hF: [58, -12], hB: [24, 20], fF: [60, 0], fB: [-44, 0], glow: 0.6 },
    crossWind: { hip: [-18, -63], ln: -16, hd: 14, hF: [40, -6], hB: [-10, 14], fF: [48, 0], fB: [-52, 0], glow: 0.5 },
    cross: { hip: [14, -64], ln: 24, hd: 10, hF: [16, 24], hB: [58, -8], fF: [58, 0], fB: [-42, 0], glow: 0.7 },
    // ---- pesados ----
    // o soco vulcânico: enrola o corpo inteiro para trás, manopla de trás lá atrás e no alto, a da frente mira
    hayWind: { hip: [-24, -60], ln: -14, hd: 16, hF: [40, -12], hB: [-52, -20], fF: [50, 0], fB: [-50, 0], glow: 1 },
    // ...e solta tudo: o tronco vai junto, a mão da frente puxa para o quadril, o pé da frente avança
    haymaker: { hip: [26, -58], ln: 36, hd: 6, hF: [-6, 30], hB: [62, -4], fF: [70, 0], fB: [-48, 0], glow: 1 },
    // investida de ombro: linha de ação do pé de trás ao ombro, cabeça enterrada, antebraço de escudo
    shoulder: { hip: [24, -60], ln: 44, hd: 18, hF: [36, 14], hB: [8, 30], fF: [66, 0], fB: [-58, 0], glow: 0.9 },
    lvChargeSet: { hip: [-16, -52], ln: 30, hd: 18, hF: [26, 18], hB: [-22, 26], fF: [44, 0], fB: [-56, 0], glow: 0.8 },
    // uppercut: agacha fundo com a manopla no joelho e sobe esticando o corpo todo
    upperWind: { hip: [-14, -46], ln: 40, hd: 16, hF: [16, 50], hB: [30, 0], fF: [46, 0], fB: [-50, 0], glow: 1 },
    upperMid: { hip: [10, -74], ln: 10, hd: -4, hF: [56, -30], hB: [16, 20], fF: [50, 0], fB: [-40, 0], glow: 1 },
    uppercut: { hip: [10, -82], ln: -14, hd: -18, hF: [38, -60], hB: [8, 22], fF: [40, 0], fB: [-26, 0], glow: 1 },
    // joelhada de clinche: as duas manoplas puxam a cabeça do oponente para o joelho
    kneeWind: { hip: [-8, -70], ln: -2, hd: 12, hF: [50, -8], hB: [40, 2], fF: [42, 0], fB: [-36, 0], glow: 0.4 },
    knee: { hip: [8, -84], ln: -8, hd: 8, hF: [48, 10], hB: [38, 18], fF: [46, -58], fB: [-16, 0] },
    // pisão de sumô: o joelho sobe até o peito, os braços abrem de contrapeso; e afunda o quadril no chão
    stompUp: { hip: [-12, -86], ln: -16, hd: 10, hF: [44, -20], hB: [-34, -10], fF: [44, -98], fB: [-14, 0], glow: 0.8 },
    stompDown: { hip: [6, -52], ln: 24, hd: 14, hF: [46, 14], hB: [-26, 20], fF: [62, 0], fB: [-52, 0], glow: 1 },
    // ---- agarrões ----
    grabReach: { hip: [16, -62], ln: 32, hd: 8, hF: [58, -14], hB: [54, 6], fF: [62, 0], fB: [-46, 0], glow: 0.6 },
    liftOver: { hip: [-4, -80], ln: -20, hd: -14, hF: [22, -62], hB: [8, -60], fF: [36, 0], fB: [-38, 0], glow: 0.8 },
    slamDown: { hip: [14, -44], ln: 60, hd: 18, hF: [50, 40], hB: [44, 48], fF: [56, 0], fB: [-52, 0], glow: 1 },
    groundPunch: { hip: [2, -40], ln: 62, hd: 16, hF: [40, 58], hB: [-26, -10], fF: [44, 0], fB: [-54, 0], glow: 1 },
    // ---- no ar ----
    meteor: { hip: [0, -88], ln: 50, hd: 18, hF: [48, 48], hB: [-24, 14], fF: [-20, -46], fB: [-40, -26], glow: 1 },
    airJab: { hip: [0, -88], ln: 16, hd: 8, hF: [60, -8], hB: [24, 18], fF: [24, -40], fB: [-16, -18], glow: 0.6 },
    airKnee: { hip: [0, -88], ln: -6, hd: 10, hF: [44, 4], hB: [34, 14], fF: [42, -64], fB: [-14, -12] },
    // ---- cenas ----
    flex: { hip: [0, -80], ln: -6, hd: -14, hF: [34, -40], hB: [-30, -38], fF: [44, 0], fB: [-44, 0], glow: 1 },
    lvCrab: { hip: [-2, -60], ln: 26, hd: 20, hF: [28, 30], hB: [18, 36], fF: [50, 0], fB: [-50, 0], glow: 1 },
    // ---- reações: o peso-pesado mal sai do lugar; a pancada dobra o corpo, não o arranca do chão ----
    hit: { hip: [-10, -68], ln: -14, hd: -22, hF: [30, -6], hB: [8, 8], fF: [44, 0], fB: [-48, 0] },
    hitFwd: { hip: [2, -62], ln: 38, hd: 22, hF: [24, 28], hB: [2, 36], fF: [40, 0], fB: [-46, 0] },
    hitLow: { hip: [-6, -52], ln: 32, hd: 18, hF: [30, 36], hB: [8, 40], fF: [36, 0], fB: [-42, 0] },
    stagger: { hip: [-16, -70], ln: -22, hd: -12, hF: [-10, 16], hB: [-40, 0], fF: [26, 0], fB: [-44, 0] },
  }),
  anims: {
    land: { k: [[0, { p: 'stompDown', sq: 0.84 }], [3, { sq: 0.96 }], [12, { p: 'ready', sq: 1 }, 'sine']], blend: 1 },
    // entrada: curva-se e ruge (pose de caranguejo), abre os braços e soca o chão
    intro: {
      k: [[0, { p: 'ready', glow: 0.2 }], [20, { p: 'lvCrab', glow: 0.5 }, 'o'], [44, { p: 'lvCrab', hd: 26, glow: 0.9 }, 'sine'], [58, { p: 'flex', glow: 1 }, 'back'],
        [76, { p: 'flex', hd: -20 }, 'sine'], [84, { p: 'liftOver', hF: [30, -50], hB: [-6, -54] }, 'o'], [92, { p: 'groundPunch', glow: 1 }, 'snap'], [112, 'groundPunch'], [140, 'ready', 'sine']],
      blend: 1,
    },
    // vitória: bíceps duplo e o caranguejo, respirando pesado entre as duas
    victory: { k: [[0, 'ready'], [14, { p: 'flex' }, 'back'], [50, { p: 'flex', hd: -18 }, 'sine'], [62, { p: 'lvCrab' }, 'o'], [100, { p: 'lvCrab', hd: 24, hip: [-2, -58] }, 'sine']], blend: 3 },
    // bloqueio: a pancada empurra a guarda para trás e ele afunda mais um pouco
    blockHit: { k: [[0, { p: 'guard', hip: [-18, -58], ln: 12, hd: 12 }], [4, { p: 'guard', hip: [-14, -57] }, 'o'], [14, 'guard', 'sine']], blend: 1 },
    stagger: { k: [[0, { p: 'stagger', ln: -12 }], [6, { p: 'stagger', ln: -28, hd: -18 }, 'o'], [24, 'stagger'], [34, 'ready', 'sine']], blend: 1 },
  },
};
