// 7. Monge do Vento — MOTOR 2.0: o corpo é físico (músculos puxando a pose, inércia, embalo) e o
// bastão bo de bambu tem peso de verdade, preso às duas mãos. Leve e fluido como o vento:
// salto triplo pisando no ar, planar segurando ↑ na descida e giros do bastão que nunca param.
'use strict';

CHAR_DEFS.wind = {
  id: 'wind',
  name: 'Monge do Vento',
  short: 'VENTO',
  glyph: '風',
  engine: 2,
  desc: 'Motor 2.0: corpo com física de verdade e bastão bo de bambu. Giros com embalo, salto triplo no vento e planar.',
  stats: {
    hp: 990, walkF: 300, walkB: 250, run: 700,
    dashV: 1150, dashF: 14, dashInv: [2, 9], bdashV: 960, bdashF: 17, bdashInv: [1, 11],
    jumpV: 1400, jump2V: 1100, jumpX: 400, airAccel: 3100, airMax: 420, jumpPre: 3,
    gravity: 3050, fallMax: 1350, maxJumps: 3, weight: 0.95,
    airDashes: 1, airDashV: 1120, airDashF: 14, airDashInv: [1, 6], wallJumpX: 700,
    glide: { g: 0.28, fall: 230 },
  },
  rig: { scale: 1, weapon: 'bo', spearLen: 190, lw: 15, tw: 17, hr: 22 },
  look: {
    accent: '#9ccf4f', ghost: '#e9fff2', tint: '#5da882', glowRGB: '205,255,215',
    pumpArms: false,
    acc: { type: 'sash', color: '#8cc63f', tails: [{ n: 12, len: 112, w0: 10, w1: 2 }, { n: 10, len: 88, w0: 8, w1: 2, off: 4 }, { n: 9, len: 66, w0: 6, w1: 1.5, off: 8 }] },
    hat: { color: '#d8c27a', line: '#6b5a2e', w: 3.2, h: 1.05 },
    bo: { color: '#c9d27a', node: '#7d8a3a', ring: '#5e6a2a' },
  },
  poses: {
    // guarda do bo: ponta apontada para o rosto do oponente, ponta de trás baixa atrás do quadril
    ready: { hip: [-6, -76], ln: 8, hd: -2, hF: [34, 10], fF: [40, 0], fB: [-40, 0], spear: 1, sa: -25, sg: 120, sb: 50, sbw: 1 },
    guard: { hip: [-8, -74], ln: -2, hd: 4, hF: [30, -8], fF: [40, 0], fB: [-42, 0], spear: 1, sa: -96, sg: 110, sb: 36, sbw: 1 },
    // correndo: o bastão vai numa mão, arrastado para trás
    run: { hip: [8, -80], ln: 24, hd: -8, hF: [24, 30], hB: [34, 6], fF: [18, 0], fB: [-18, 0], spear: 1, sa: 162, sg: 64, sb: 30, sbw: 0 },
    // locomoção aérea
    wCrouch: { hip: [-4, -54], ln: 22, hd: 2, hF: [36, 26], fF: [36, 0], fB: [-34, 0], spear: 1, sa: -8, sg: 116, sb: 44, sbw: 1 },
    wRise: { hip: [0, -92], ln: 4, hd: -8, hF: [26, -34], fF: [22, -30], fB: [-10, -14], spear: 1, sa: -70, sg: 96, sb: 40, sbw: 1 },
    wTuck: { hip: [0, -88], ln: 26, hd: 10, hF: [30, 16], fF: [24, -46], fB: [4, -40], spear: 1, sa: 0, sg: 95, sb: 50, sbw: 1 },
    wStep: { hip: [0, -90], ln: 0, hd: -6, hF: [36, -10], fF: [34, -10], fB: [-30, -44], spear: 1, sa: -20, sg: 120, sb: 50, sbw: 1 },
    wFall: { hip: [0, -92], ln: 2, hd: 4, hF: [32, -6], fF: [20, -10], fB: [-16, -2], spear: 1, sa: -14, sg: 120, sb: 50, sbw: 1 },
    // planar: o bastão na horizontal acima da cabeça, as duas mãos abertas
    wGlide: { hip: [0, -92], ln: -4, hd: -4, hF: [30, -58], fF: [12, -6], fB: [-20, -18], spear: 1, sa: 180, sg: 52, sb: 138, sbw: 1 },
    wLand: { hip: [-6, -50], ln: 26, hd: 6, hF: [40, 34], fF: [40, 0], fB: [-44, 0], spear: 1, sa: 34, sg: 110, sb: 46, sbw: 1 },
    wDash: { hip: [12, -66], ln: 40, hd: -12, hF: [18, 36], hB: [-40, 20], fF: [46, -6], fB: [-52, -8], spear: 1, sa: 172, sg: 70, sb: 30, sbw: 0 },
    wHop: { hip: [-10, -86], ln: -18, hd: 6, hF: [30, -4], fF: [26, -16], fB: [-22, -24], spear: 1, sa: -60, sg: 110, sb: 44, sbw: 1 },
    wAirDash: { hip: [0, -88], ln: 34, hd: -14, hF: [44, -4], fF: [22, -34], fB: [-46, -20], spear: 1, sa: -6, sg: 140, sb: 70, sbw: 1 },
    wWall: { hip: [-14, -74], ln: -10, hd: 8, hF: [30, 4], fF: [12, -34], fB: [-34, -8], spear: 1, sa: -100, sg: 120, sb: 40, sbw: 1 },
    wWallKick: { hip: [8, -86], ln: 30, hd: -12, hF: [36, 16], fF: [18, -44], fB: [-44, -10], spear: 1, sa: 10, sg: 120, sb: 50, sbw: 1 },
    // golpes de base (os demais ficam nos arquivos de golpes)
    wThrustW: { hip: [-12, -74], ln: -4, hd: 2, hF: [10, 14], fF: [38, 0], fB: [-44, 0], spear: 1, sa: -6, sg: 128, sb: 56, sbw: 1 },
    wThrust: { hip: [14, -70], ln: 20, hd: -4, hF: [62, 0], fF: [60, 0], fB: [-46, 0], spear: 1, sa: -6, sg: 92, sb: 30, sbw: 1 },
    wButtW: { hip: [-6, -76], ln: 10, hd: 0, hF: [26, 6], fF: [40, 0], fB: [-40, 0], spear: 1, sa: 196, sg: 120, sb: 54, sbw: 1 },
    wButt: { hip: [12, -72], ln: 16, hd: -2, hF: [44, -12], fF: [56, 0], fB: [-44, 0], spear: 1, sa: 168, sg: 40, sb: 112, sbw: 1 },
    wOverW: { hip: [-8, -80], ln: -12, hd: -6, hF: [10, -60], fF: [36, 0], fB: [-40, 0], spear: 1, sa: -150, sg: 100, sb: 40, sbw: 1 },
    wOver: { hip: [14, -60], ln: 34, hd: 4, hF: [56, 18], fF: [58, 0], fB: [-50, 0], spear: 1, sa: 26, sg: 98, sb: 34, sbw: 1 },
    wKick: { hip: [-10, -84], ln: -24, hd: 8, hF: [10, 18], fF: [88, -70], fB: [-12, 0], spear: 1, sa: -120, sg: 104, sb: 40, sbw: 1 },
    wSwingW: { hip: [-10, -76], ln: -6, hd: 0, hF: [-24, 0], fF: [40, 0], fB: [-42, 0], spear: 1, sa: 200, sg: 100, sb: 30, sbw: 1 },
    wSwing: { hip: [12, -72], ln: 14, hd: -2, hF: [58, -8], fF: [54, 0], fB: [-44, 0], spear: 1, sa: 14, sg: 70, sb: 24, sbw: 1, glow: 1 },
  },
  anims: {
    prejump: { k: [[0, 'ready'], [3, 'wCrouch', 'o']], blend: 2 },
    // pulo: o bastão gira uma volta na mão enquanto sobe
    jump: { k: [[0, 'wCrouch'], [4, { p: 'wRise', sa: -110, sbw: 0 }, 'o'], [12, { p: 'wRise', sa: -250, sbw: 0 }], [20, { p: 'wFall', sa: -374, sbw: 1 }, 'sine']], blend: 1 },
    jumpB: { k: [[0, 'wCrouch'], [4, { p: 'wRise', ln: -14, sa: -60, sbw: 0 }, 'o'], [12, { p: 'wRise', ln: -8, sa: 60, sbw: 0 }], [20, { p: 'wFall', sa: 166, sbw: 1 }, 'sine']], blend: 1 },
    fall: { k: [[0, 'wFall'], [14, { p: 'wFall', hd: 6, fB: [-18, -4] }, 'sine']], blend: 5 },
    // pisa no vento (segundo e terceiro pulo): perna estendida, a outra recolhida, bastão girando
    jump2: { k: [[0, { p: 'wStep', gh: 0.6 }], [3, { p: 'wTuck', rot: 120 }, 'i2'], [11, { p: 'wTuck', rot: 330 }, 'o2'], [18, { p: 'wFall', rot: 360, gh: 0 }, 'sine']], blend: 1 },
    jump2b: { k: [[0, { p: 'wStep', gh: 0.6 }], [3, { p: 'wTuck', rot: -120 }, 'i2'], [11, { p: 'wTuck', rot: -330 }, 'o2'], [18, { p: 'wFall', rot: -360, gh: 0 }, 'sine']], blend: 1 },
    glide: { k: [[0, 'wGlide'], [20, { p: 'wGlide', hip: [0, -94], fF: [16, -10] }, 'sine'], [40, 'wGlide', 'sine']], loop: true, blend: 6 },
    land: { k: [[0, { p: 'wLand', sq: 0.92 }], [4, { p: 'wLand', sq: 1 }, 'o'], [12, 'ready', 'sine']], blend: 1 },
    dash: { k: [[0, 'ready'], [2, { p: 'wDash', gh: 1 }, 'o'], [11, { p: 'wDash', gh: 0.8 }], [16, { p: 'ready', gh: 0 }, 'sine']], blend: 1 },
    backdash: { k: [[0, 'ready'], [3, { p: 'wHop', gh: 0.9 }, 'o'], [12, { p: 'wHop', gh: 0.4 }], [18, { p: 'ready', gh: 0 }, 'sine']], blend: 2 },
    airdash: { k: [[0, { p: 'wAirDash', gh: 1, sa: -60, sg: 95, sbw: 0 }], [3, { p: 'wAirDash', gh: 1, sg: 95, sbw: 0 }, 'o'], [10, { p: 'wAirDash', gh: 0.6, sa: 300, sg: 95, sbw: 0 }], [15, { p: 'wFall', gh: 0, sa: 346 }, 'sine']], blend: 1 },
    airdashB: { k: [[0, { p: 'airDashB', spear: 1, sa: 150, sg: 120, sb: 50, sbw: 1, gh: 0.9 }], [3, { p: 'airDashB', ln: -30, gh: 0.9 }, 'o'], [11, { gh: 0.5 }], [16, { p: 'wFall', gh: 0 }, 'sine']], blend: 2 },
    wallSlide: { k: [[0, { p: 'wWall', sq: 0.94 }], [4, { p: 'wWall', sq: 1 }, 'o'], [30, { p: 'wWall', hd: 12 }, 'sine']], blend: 2 },
    wallJump: { k: [[0, 'wWall'], [2, 'wWallKick', 'snap'], [7, { p: 'wTuck', rot: -130 }, 'o'], [14, { p: 'wTuck', rot: -320 }], [20, { p: 'wFall', rot: -360 }, 'sine']], blend: 1 },
    brake: { k: [[0, { p: 'skid', spear: 1, hF: [36, 20], sa: -8, sg: 116, sb: 44, sbw: 1 }], [7, {}], [12, 'ready', 'sine']], blend: 3 },
  },
};

// respiração do monge: o bastão balança de leve, como bambu no vento
CHAR_DEFS.wind.look.idleFn = (out, t) => {
  out[PX.sa] += Math.sin(t * 1.9) * 3.5;
  out[PX['hF.1']] += Math.sin(t * 1.9 + 0.6) * 1.5;
  out[PX['hip.1']] += Math.sin(t * 3.8) * 1.2;
};
