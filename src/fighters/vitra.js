// The Ember Crucible — Vitra, a Sopradora de Vidro (MOTOR 4.5). Mestre vidreira de Murano e esgrimista de precisão:
// alta, esguia e ereta, colete escuro debruado a latão polido, óculos redondos duplos erguidos na testa, capa-vitral
// assimétrica em três tiras translúcidas (Rubi, Cobalto e Âmbar) cortadas por chumbo preto, cordão de pêndulo de cristal
// no cinto e até três Ampolas de Vidro Soprado flutuando sobre os ombros. Na mão, a longa cana de sopro de latão polido
// (`spear`, 132 u) com bocal numa ponta e uma gota luminosa de vidro incandescente na outra.
// Mecânica (moves/vitra.js): SOPRO & ESTILHAÇO — sopra ampolas em ciclo determinístico (Rubi → Cobalto → Âmbar) que a
// protegem de golpes pesados, estilhaçam nos ataques aplicando o efeito da cor ou explodem juntas na Rosa de Catedral.
// O cadastro em CHAR_DEFS.vitra acontece apenas na última linha de moves/vitra-combos.js, com os 49 golpes prontos.
'use strict';

const VTR_LEG_MAX = 86, VTR_ARM_MAX = 62;
function vtrFit(p) {
  const q = Object.assign({}, p);
  if (q.hip) {
    let hy = q.hip[1];
    for (const f of ['fF', 'fB']) {
      if (!q[f] || q[f][1] < -2) continue;
      const dx = q[f][0] - q.hip[0], need = q[f][1] - Math.sqrt(Math.max(0, VTR_LEG_MAX * VTR_LEG_MAX - dx * dx));
      if (hy < need) hy = need;
    }
    q.hip = [q.hip[0], hy];
    for (const f of ['fF', 'fB']) {
      if (!q[f]) continue;
      const dx = q[f][0] - q.hip[0], dy = q[f][1] - q.hip[1], d = Math.hypot(dx, dy);
      if (d > VTR_LEG_MAX) q[f] = [q.hip[0] + dx / d * VTR_LEG_MAX, q.hip[1] + dy / d * VTR_LEG_MAX];
    }
  }
  for (const h of ['hF', 'hB']) {
    if (!q[h]) continue;
    const d = Math.hypot(q[h][0], q[h][1]);
    if (d > VTR_ARM_MAX) q[h] = [q[h][0] / d * VTR_ARM_MAX, q[h][1] / d * VTR_ARM_MAX];
  }
  return q;
}

// Normaliza todos os canais extras para nenhum ajuste vazar de uma chave para a seguinte
function vtrPoses(lib) {
  const out = {};
  for (const k in lib) {
    out[k] = vtrFit(Object.assign({
      spear: 1, sa: -18, sg: 44, sb: 10, sbw: 1,
      glow: 0, rot: 0, aux: 0, vis: 1, turn: 0, pl: 0, pa: 0,
    }, lib[k]));
  }
  return out;
}

const VTR_DEF = {
  id: 'vitra',
  name: 'Vitra, a Sopradora de Vidro',
  short: 'VITRA',
  glyph: '琉',
  engine: 4.5,
  desc: 'Sopra até três ampolas de vidro (Rubi, Cobalto e Âmbar): amortecem golpes fortes, estilhaçam nos ataques por cor ou explodem juntas na Rosa.',
  stats: {
    hp: 920, walkF: 275, walkB: 235, run: 635,
    dashV: 1020, dashF: 14, dashInv: [2, 8], bdashV: 940, bdashF: 15, bdashInv: [1, 10],
    jumpV: 1310, jump2V: 1050, jumpX: 330, airAccel: 2400, airMax: 360, jumpPre: 3,
    gravity: 3250, fallMax: 1480, maxJumps: 2, weight: 0.78,
    airDashes: 1, airDashV: 980, airDashF: 14, wallJumpX: 630,
  },
  rig: { scale: 1.0, lw: 13, tw: 15, hr: 20, weapon: 'spear', spearLen: 132, staffMass: 0.42 },
  look: {
    accent: '#4da6ff', ghost: '#bfe3ff', tint: '#4da6ff', glowRGB: '140,210,255',
    smear: 1.05, smearRGB: '90,185,255',
    pumpArms: false,
    vtr: {
      ink: '#10121a', lead: '#151722', vest: '#1c2030', vestShade: '#111420', vestHi: '#343c59',
      sleeve: '#e6eff8', sleeveShade: '#b8cbe0',
      brass: '#d4a84f', brassHi: '#ffe69e', brassShade: '#876420',
      glass: '#eef8ff', ruby: '#e63b60', rubyHi: '#ff8da3',
      cobalt: '#3a88f5', cobaltHi: '#96c5ff',
      amber: '#ffad33', amberHi: '#ffe38f',
    },
    skin: { base: '#e2c2ad', shade: '#b59079', hi: '#f5ddd0', line: '#221512' },
    // Três tiras assimétricas da capa-vitral: a malha verlet dá a física, e draw-vitra.js pinta o vidro translúcido e o chumbo
    cloth: [
      { type: 'strip', vtr: 'ruby', bone: ['neck', 'hip'], at: 0.22, cols: 3, rows: 7, w: 32, len: 114, color: 'rgba(0,0,0,0)', line: 'rgba(0,0,0,0)', tatter: 0, wind: 175, lift: 0.22, flare: 1.28, grav: 1280, layer: 'back', seed: 19 },
      { type: 'strip', vtr: 'cobalt', bone: ['neck', 'hip'], at: 0.13, cols: 3, rows: 7, w: 34, len: 124, color: 'rgba(0,0,0,0)', line: 'rgba(0,0,0,0)', tatter: 0, wind: 235, lift: 0.28, flare: 1.32, grav: 1160, layer: 'back', seed: 29 },
      { type: 'strip', vtr: 'amber', bone: ['neck', 'hip'], at: 0.05, cols: 3, rows: 6, w: 28, len: 96, color: 'rgba(0,0,0,0)', line: 'rgba(0,0,0,0)', tatter: 0, wind: 295, lift: 0.34, flare: 1.24, grav: 1060, layer: 'back', seed: 43 },
    ],
  },
  poses: vtrPoses({
    // Guarda de flautista/esgrimista: tronco ereto, cana de sopro inclinada à frente, gota luminosa erguida
    ready: { hip: [-2, -80], ln: 5, hd: -4, hF: [36, 4], hB: [8, 12], fF: [30, 0], fB: [-30, -2], sa: -18, sg: 44, sb: 10, sbw: 1 },
    guard: { hip: [-8, -76], ln: -2, hd: 4, hF: [30, -10], hB: [16, 18], fF: [34, 0], fB: [-34, 0], sa: -56, sg: 64, sb: 18, sbw: 1 },
    run: { hip: [12, -76], ln: 24, hd: -12, hF: [18, 16], hB: [-24, 6], fF: [26, 0], fB: [-28, -10], sa: -158, sg: 48, sbw: 0 },
    // Postura realçada de Vitral Completo (3 ampolas): queixo erguido, cana mais alta, mão de trás aberta como maestrina
    vtrFull: { hip: [0, -82], ln: 2, hd: -8, hF: [38, -2], hB: [-18, -10], fF: [32, 0], fB: [-30, -3], sa: -24, sg: 46, sbw: 0, glow: 0.45, aux: 0.5 },
    vtrAlert: { hip: [-4, -76], ln: 10, hd: -6, hF: [40, -6], hB: [10, 8], fF: [34, 0], fB: [-34, -4], sa: -12, sg: 42, sb: 10, sbw: 1, aux: 0.3 },
    // Locomoção
    vtrCrouch: { hip: [0, -54], ln: 20, hd: -8, hF: [28, 20], hB: [4, 24], fF: [30, 0], fB: [-32, 0], sa: -8, sg: 48, sb: 12, sbw: 1 },
    vtrRise: { hip: [0, -92], ln: -4, hd: -12, hF: [28, -28], hB: [-14, -12], fF: [18, -32], fB: [-12, -14], sa: -48, sg: 50, sbw: 0 },
    vtrApex: { hip: [0, -90], ln: 10, hd: 4, hF: [34, -8], hB: [-22, 4], fF: [22, -44], fB: [-6, -36], sa: -14, sg: 48, sbw: 0 },
    vtrFall: { hip: [0, -90], ln: 8, hd: -4, hF: [36, -12], hB: [-26, -6], fF: [20, -18], fB: [-18, -6], sa: -28, sg: 48, sbw: 0 },
    vtrTuck: { hip: [0, -88], ln: 18, hd: 8, hF: [26, 8], hB: [10, 14], fF: [24, -46], fB: [0, -38], sa: -20, sg: 58, sb: 18, sbw: 1 },
    vtrLand: { hip: [2, -56], ln: 22, hd: -8, hF: [34, 18], hB: [-20, 16], fF: [34, 0], fB: [-34, 0], sa: -10, sg: 46, sbw: 0 },
    vtrBrake: { hip: [-14, -66], ln: -12, hd: 6, hF: [38, -6], hB: [-30, 8], fF: [48, 0], fB: [-24, 0], sa: -26, sg: 48, sbw: 0, aux: 0.4 },
    vtrDash: { hip: [16, -64], ln: 34, hd: -18, hF: [44, -2], hB: [12, 8], fF: [38, 0], fB: [-52, -12], sa: -4, sg: 40, sb: 10, sbw: 1 },
    vtrHop: { hip: [-12, -86], ln: -12, hd: 4, hF: [28, -4], hB: [-22, 12], fF: [22, -20], fB: [-24, -28], sa: -32, sg: 50, sbw: 0 },
    vtrAirDash: { hip: [0, -88], ln: 42, hd: -22, hF: [46, -6], hB: [14, 4], fF: [-18, -38], fB: [-42, -28], sa: -2, sg: 38, sb: 10, sbw: 1 },
    vtrWall: { hip: [-14, -74], ln: -8, hd: 8, hF: [28, 4], hB: [-28, -22], fF: [12, -34], fB: [-34, -8], sa: -72, sg: 56, sbw: 0 },
    vtrWallKick: { hip: [8, -86], ln: 28, hd: -12, hF: [22, -10], hB: [-34, 6], fF: [16, -42], fB: [-42, -10], sa: -20, sg: 48, sbw: 0 },
    // Reações de impacto
    vtrHitHi: { hip: [-10, -80], ln: -24, hd: -28, hF: [26, 18], hB: [-36, 4], fF: [28, 0], fB: [-34, 0], sa: -64, sg: 54, sbw: 0, aux: 0.5 },
    vtrHitMid: { hip: [-14, -68], ln: 38, hd: 22, hF: [14, 36], hB: [-14, 34], fF: [28, 0], fB: [-38, 0], sa: 18, sg: 52, sbw: 0, aux: 0.5 },
    vtrHitLow: { hip: [-6, -58], ln: 30, hd: -10, hF: [36, 18], hB: [-30, 10], fF: [16, -14], fB: [-38, 0], sa: 8, sg: 50, sbw: 0, aux: 0.4 },
    // Poses de sopro, entrada e vitória
    vtrBlowPose: { hip: [-2, -82], ln: -4, hd: -8, hF: [34, -22], hB: [12, -18], fF: [28, 0], fB: [-28, 0], sa: -8, sg: 34, sb: 8, sbw: 1, glow: 0.85, aux: 0.7 },
    vtrBow: { hip: [0, -82], ln: 16, hd: 14, hF: [28, 12], hB: [-16, -8], fF: [18, 0], fB: [-22, 0], sa: -78, sg: 64, sbw: 0 },
    vtrSalute: { hip: [0, -84], ln: -4, hd: -14, hF: [30, -34], hB: [-22, -26], fF: [20, 0], fB: [-22, 0], sa: -68, sg: 52, sbw: 0, glow: 0.9, aux: 1 },
  }),
  anims: {
    prejump: { k: [[0, 'ready'], [3, 'vtrCrouch', 'o']], blend: 2 },
    jump: { k: [[0, 'vtrCrouch'], [4, 'vtrRise', 'o'], [20, 'vtrFall', 'sine']], blend: 1 },
    jumpB: { k: [[0, 'vtrCrouch'], [4, { p: 'vtrRise', ln: -14 }, 'o'], [20, 'vtrFall', 'sine']], blend: 1 },
    fall: { k: [[0, 'vtrFall'], [14, { p: 'vtrFall', hd: 4, fB: [-20, -2] }, 'sine']], blend: 5 },
    jump2: { k: [[0, { p: 'vtrApex', gh: 0.4 }], [5, { p: 'vtrTuck', rot: 120, sa: -40 }, 'i2'], [12, { p: 'vtrTuck', rot: 300, sa: -30 }, 'o2'], [19, { p: 'vtrFall', rot: 360, gh: 0 }, 'sine']], blend: 1 },
    jump2b: { k: [[0, { p: 'vtrApex', gh: 0.4 }], [5, { p: 'vtrTuck', rot: -120, sa: -40 }, 'i2'], [12, { p: 'vtrTuck', rot: -300, sa: -30 }, 'o2'], [19, { p: 'vtrFall', rot: -360, gh: 0 }, 'sine']], blend: 1 },
    land: { k: [[0, { p: 'vtrLand', sq: 0.86 }], [4, { p: 'vtrLand', sq: 1 }, 'o'], [11, 'ready', 'sine']], blend: 1 },
    dash: { k: [[0, 'ready'], [2, { p: 'vtrDash', gh: 0.9, aux: 0.7 }, 'o'], [10, { p: 'vtrDash', gh: 0.6 }], [14, { p: 'ready', gh: 0 }, 'sine']], blend: 1 },
    backdash: { k: [[0, 'ready'], [3, { p: 'vtrHop', gh: 0.6 }, 'o'], [11, { p: 'vtrHop', gh: 0.25 }], [16, { p: 'ready', gh: 0 }, 'sine']], blend: 2 },
    airdash: { k: [[0, { p: 'vtrAirDash', gh: 0.95 }], [3, { p: 'vtrAirDash', gh: 0.95, aux: 0.8 }, 'o'], [11, { p: 'vtrAirDash', gh: 0.5 }], [15, { p: 'vtrFall', gh: 0 }, 'sine']], blend: 1 },
    wallSlide: { k: [[0, { p: 'vtrWall', sq: 0.94 }], [4, { p: 'vtrWall', sq: 1 }, 'o'], [30, { p: 'vtrWall', hd: 12 }, 'sine']], blend: 2 },
    wallJump: { k: [[0, 'vtrWall'], [2, 'vtrWallKick', 'snap'], [6, { p: 'vtrTuck', rot: -140 }, 'o'], [12, { p: 'vtrTuck', rot: -330 }], [18, { p: 'vtrFall', rot: -360 }, 'sine']], blend: 1 },
    brake: { k: [[0, { p: 'vtrBrake', sq: 0.94 }], [5, { p: 'vtrBrake', hip: [-18, -62], sq: 1 }, 'o'], [12, 'ready', 'sine']], blend: 2 },
    // Gestos ociosos (camada aditiva sobre a guarda): girar a cana nos dedos para a gota não escorrer, e ajustar os óculos testando o sopro
    'fid.vtrSpin': {
      k: [
        [0, 'ready'],
        [8, { p: 'ready', hF: [40, -4], sbw: 0, hB: [-10, 14], sa: -12, glow: 0.35 }, 'o'],
        [16, { p: 'ready', hF: [42, -8], sbw: 0, hB: [-14, 10], sa: -26, glow: 0.5 }, 'sine'],
        [24, { p: 'ready', hF: [38, 0], sbw: 0, hB: [-8, 12], sa: -10, glow: 0.35 }, 'sine'],
        [36, 'ready', 'sine'],
      ],
      blend: 3,
    },
    'fid.vtrBreath': {
      k: [
        [0, 'ready'],
        [9, { p: 'ready', hB: [8, -32], sbw: 0, hd: -8 }, 'o'],
        [18, { p: 'vtrBlowPose', glow: 0.6 }, 'sine'],
        [28, { p: 'vtrBlowPose', hd: -12, glow: 0.8 }, 'sine'],
        [40, 'ready', 'sine'],
      ],
      blend: 3,
    },
    hitHigh: { k: [[0, { p: 'vtrHitHi', hd: -14 }], [3, 'vtrHitHi', 'o'], [9, { p: 'vtrHitHi', hd: -22 }], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    hitMid: { k: [[0, { p: 'vtrHitMid', ln: 22 }], [3, 'vtrHitMid', 'o'], [9, { p: 'vtrHitMid', hd: 16 }], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    hitLow: { k: [[0, 'vtrHitLow'], [3, { p: 'vtrHitLow', hip: [-8, -52], ln: 36 }, 'o'], [9, 'vtrHitLow'], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    // Entrada: caminha girando a gota incandescente na cana, sopra um halo colorido e faz a vênia de esgrimista
    intro: {
      k: [
        [0, { p: 'vtrSalute', hip: [-40, -82], glow: 0.5 }],
        [18, { p: 'vtrBlowPose', hip: [-18, -82], glow: 0.9, aux: 0.8 }, 'sine'],
        [38, { p: 'vtrSalute', hip: [-6, -84], glow: 1, aux: 1 }, 'o'],
        [62, { p: 'vtrBow', glow: 0.3 }, 'o'],
        [88, { p: 'vtrBow', hd: 18 }, 'sine'],
        [114, 'ready', 'sine'],
      ],
      blend: 2,
    },
    // Vitória: sopra uma rosácea alta com a cana erguida e encerra na reverência de mestre vidreira
    victory: {
      k: [
        [0, 'ready'], [14, 'vtrBlowPose', 'o'], [32, 'vtrSalute', 'o'],
        [54, { p: 'vtrSalute', hd: -20, glow: 1 }, 'sine'],
        [76, 'vtrBow', 'o'], [104, { p: 'vtrBow', hd: 18 }, 'sine'],
      ],
      blend: 4,
    },
  },
};

// Reações do rival nos combos de Vitra (usam apenas canais comuns do elenco)
Object.assign(GENERIC_ANIMS, {
  vtrDomed: {
    k: [
      [0, { p: 'flyBack', rot: 0, ln: -8, hd: -14, hF: [24, -46], hB: [-18, -42] }],
      [8, { p: 'flyBack', rot: 0, ln: 6, hd: -6, hF: [34, -32], hB: [-26, -50] }, 'sine'],
      [16, { p: 'flyBack', rot: 0, ln: -8, hd: -14, hF: [24, -46], hB: [-18, -42] }, 'sine'],
    ],
    loop: true, len: 16, blend: 2,
  },
  vtrPinned: { k: [[0, { p: 'lie', sq: 0.92 }], [4, { p: 'lie', sq: 1 }, 'o'], [12, { p: 'lie', hd: -8 }, 'sine']], blend: 2 },
});

// Respiração calma de sopro controlado: o peito inspira devagar e a cana gira milimetricamente nos dedos
VTR_DEF.look.idleFn = (out, t) => {
  const b = Math.sin(t * 1.9);
  out[PX.ln] += b * 1.5;
  out[PX.hd] -= Math.sin(t * 1.9 - 0.8) * 1.8;
  out[PX['hip.1']] += b * 1.2;
  out[PX['hF.1']] += Math.sin(t * 3.8 + 0.4) * 1.6;
  out[PX.sa] += Math.cos(t * 1.9) * 1.4;
};
