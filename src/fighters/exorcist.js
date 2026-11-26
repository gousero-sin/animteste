// 8. Monge Exorcista — MOTOR 4.0. Monge peregrino com o rosto escondido num tengai (cesto de palha), manto roxo com
// física, kesa dourado, rosário no pescoço e talismãs presos na faixa. O shakujō (bastão de argolas) bate e tilinta, os
// talismãs selam o oponente, os golpes de expulsar arrancam a alma de quem está selado e cada alma presa acende uma
// argola do bastão (mecânica em moves/exorcist-spirit.js; desenho em draw-exorcist.js). Fica em pé com o bastão numa
// mão e a outra em selo de mão diante do peito.
'use strict';

CHAR_DEFS.exorcist = {
  id: 'exorcist',
  name: 'Monge Exorcista',
  short: 'EXORCISTA',
  glyph: '封',
  engine: 4,
  desc: 'Sela os especiais do oponente e arranca a alma de quem está selado. Se prender a alma nas argolas do bastão, o próximo especial sai reforçado; se o oponente encostar nela antes, recupera tudo.',
  stats: {
    hp: 950, walkF: 278, walkB: 232, run: 640,
    dashV: 1060, dashF: 15, dashInv: [2, 9], bdashV: 920, bdashF: 18, bdashInv: [1, 11],
    jumpV: 1360, jump2V: 1080, jumpX: 360, airAccel: 2600, airMax: 380, jumpPre: 3,
    gravity: 3150, fallMax: 1500, maxJumps: 2, weight: 1,
    airDashes: 1, airDashV: 1000, airDashF: 14, airDashInv: [1, 6], wallJumpX: 640,
  },
  rig: { scale: 1, weapon: 'shakujo', spearLen: 186, lw: 15, tw: 18, hr: 22 },
  look: {
    accent: '#e3b341', ghost: '#f3e6ff', tint: '#8a5cc4', glowRGB: '255,225,150',
    pumpArms: false,
    // rastro das argolas: ouro queimado, que aparece nos cenários claros
    smear: 0.55, smearRGB: '226,150,44',
    // tecido com física: manto nas costas, saia na cintura, mangas largas e os talismãs presos na faixa
    cloth: [
      { type: 'cape', cols: 4, rows: 11, w: 54, len: 150, color: '#2a1842', edge: '#c99a35', line: 'rgba(0,0,0,0)', sheen: 'rgba(196,160,255,0.3)', wind: 360, flare: 0.75, seed: 31 },
      { type: 'waist', cols: 6, rows: 7, w: 56, len: 78, color: '#38215a', edge: '#170c28', line: 'rgba(10,4,22,0.4)', sheen: 'rgba(200,170,255,0.2)', flare: 0.9, wind: 240, layer: 'manual', seed: 13 },
      { type: 'strip', bone: ['hip', 'kF'], at: 0.06, cols: 2, rows: 5, w: 16, len: 54, color: '#efe4c4', edge: '#8a6a24', line: 'rgba(0,0,0,0)', wind: 620, layer: 'manual', seed: 5, paper: 1 },
      { type: 'strip', bone: ['hip', 'kB'], at: 0.02, cols: 2, rows: 5, w: 15, len: 44, color: '#e8dcb8', edge: '#8a6a24', line: 'rgba(0,0,0,0)', wind: 620, layer: 'manual', seed: 6, paper: 1 },
      { type: 'strip', bone: ['eB', 'hB'], at: 0.4, cols: 3, rows: 5, w: 28, len: 46, color: '#2f1b4a', edge: '#140a22', line: 'rgba(0,0,0,0.3)', wind: 360, seed: 7 },
      { type: 'strip', bone: ['eF', 'hF'], at: 0.4, cols: 3, rows: 5, w: 30, len: 50, color: '#442866', edge: '#170c28', line: 'rgba(0,0,0,0.3)', wind: 360, layer: 'sleeve', seed: 8 },
    ],
    // paleta do desenho
    robe2: { base: '#3b2259', dark: '#23133a', hem: '#140a22', sleeve: '#442866', belt: '#1c0f2e', belt2: '#c99a35', inner: '#ece6d8', kesa: '#b98a2c', kesaHi: '#ecc765', kesaLo: '#7c5a18', stitch: '#5a3f10' },
    tengai: { straw: '#b48e4f', hi: '#dcbd7c', lo: '#7a5a2a', ink: '#2a1a08', rim: '#4a3216', eye: '#ffd98a' },
    tabi: '#efe9db', sandal: '#8a6a3a',
    mala: { bead: '#3a2414', hi: 'rgba(255,225,160,0.7)', big: '#b3202a' },
  },
  poses: {
    // guarda: bastão em pé na mão da frente, a outra em selo de mão diante do peito
    ready: { hip: [-4, -80], ln: 4, hd: 0, hF: [22, 34], hB: [24, -22], fF: [32, 0], fB: [-34, 0], spear: 1, sa: -90, sg: 88, sb: 40, sbw: 0 },
    // bloqueio: o bastão deitado à frente nas duas mãos
    guard: { hip: [-8, -76], ln: -4, hd: 4, hF: [34, -26], fF: [36, 0], fB: [-40, 0], spear: 1, sa: 180, sg: 128, sb: 64, sbw: 1 },
    // correndo: o bastão inclinado para trás numa mão, o manto esvoaçando
    run: { hip: [8, -80], ln: 22, hd: -6, hF: [20, 26], hB: [34, 6], fF: [18, 0], fB: [-18, 0], spear: 1, sa: -128, sg: 84, sb: 40, sbw: 0 },
    // locomoção
    eCrouch: { hip: [-4, -56], ln: 20, hd: 2, hF: [28, 30], hB: [26, -4], fF: [34, 0], fB: [-32, 0], spear: 1, sa: -80, sg: 88, sb: 40, sbw: 0 },
    eRiseJ: { hip: [0, -92], ln: 2, hd: -6, hF: [24, -10], hB: [20, -30], fF: [22, -30], fB: [-10, -12], spear: 1, sa: -96, sg: 100, sb: 40, sbw: 0 },
    eFall: { hip: [0, -92], ln: 4, hd: 4, hF: [28, 4], hB: [22, -16], fF: [20, -10], fB: [-16, -2], spear: 1, sa: -84, sg: 100, sb: 40, sbw: 0 },
    eTuck: { hip: [0, -88], ln: 26, hd: 10, hF: [28, 16], hB: [18, 4], fF: [24, -46], fB: [4, -40], spear: 1, sa: -60, sg: 95, sb: 40, sbw: 0 },
    eLand: { hip: [-6, -54], ln: 24, hd: 6, hF: [30, 36], hB: [28, 0], fF: [38, 0], fB: [-42, 0], spear: 1, sa: -76, sg: 80, sb: 40, sbw: 0 },
    eDash: { hip: [12, -70], ln: 34, hd: -10, hF: [16, 30], hB: [-36, 18], fF: [44, -6], fB: [-48, -8], spear: 1, sa: -150, sg: 80, sb: 40, sbw: 0 },
    eHop: { hip: [-10, -86], ln: -16, hd: 6, hF: [28, 2], hB: [26, -24], fF: [24, -16], fB: [-22, -24], spear: 1, sa: -84, sg: 96, sb: 40, sbw: 0 },
    eAirDash: { hip: [0, -88], ln: 30, hd: -12, hF: [30, 10], hB: [36, -20], fF: [22, -34], fB: [-44, -20], spear: 1, sa: -20, sg: 110, sb: 40, sbw: 0 },
    eWall: { hip: [-14, -74], ln: -10, hd: 8, hF: [26, 8], hB: [24, -24], fF: [12, -34], fB: [-34, -8], spear: 1, sa: -96, sg: 100, sb: 40, sbw: 0 },
    eWallKick: { hip: [8, -86], ln: 30, hd: -12, hF: [32, 14], hB: [28, -10], fF: [18, -44], fB: [-44, -10], spear: 1, sa: -40, sg: 100, sb: 40, sbw: 0 },
    // golpes de base
    eJabW: { hip: [-12, -76], ln: -4, hd: 2, hF: [6, 10], fF: [34, 0], fB: [-44, 0], spear: 1, sa: -6, sg: 96, sb: 40, sbw: 1 },
    eJab: { hip: [14, -72], ln: 18, hd: -4, hF: [62, -4], fF: [58, 0], fB: [-46, 0], spear: 1, sa: -4, sg: 74, sb: 20, sbw: 1 },
    eButtW: { hip: [-6, -78], ln: 8, hd: 0, hF: [30, 4], fF: [38, 0], fB: [-40, 0], spear: 1, sa: 196, sg: 120, sb: 60, sbw: 1 },
    eButt: { hip: [12, -72], ln: 16, hd: -2, hF: [42, -10], fF: [54, 0], fB: [-44, 0], spear: 1, sa: 170, sg: 50, sb: 110, sbw: 1 },
    eSwingW: { hip: [-10, -76], ln: -6, hd: 0, hF: [-22, 2], fF: [40, 0], fB: [-42, 0], spear: 1, sa: 200, sg: 70, sb: 20, sbw: 1 },
    eSwing: { hip: [12, -72], ln: 14, hd: -2, hF: [58, -8], fF: [54, 0], fB: [-44, 0], spear: 1, sa: 12, sg: 70, sb: 20, sbw: 1, glow: 0.6 },
    eOverW: { hip: [-8, -82], ln: -12, hd: -6, hF: [8, -60], fF: [36, 0], fB: [-40, 0], spear: 1, sa: -150, sg: 70, sb: 20, sbw: 1, glow: 0.6 },
    eOver: { hip: [14, -60], ln: 34, hd: 4, hF: [56, 16], fF: [58, 0], fB: [-50, 0], spear: 1, sa: 26, sg: 70, sb: 20, sbw: 1, glow: 1 },
    eKickW: { hip: [-8, -84], ln: -6, hd: 2, hF: [18, 30], hB: [22, -24], fF: [34, -48], fB: [-12, 0], spear: 1, sa: -92, sg: 88, sb: 40, sbw: 0 },
    eKick: { hip: [-10, -84], ln: -24, hd: 8, hF: [14, 30], hB: [16, -26], fF: [88, -68], fB: [-12, 0], spear: 1, sa: -100, sg: 88, sb: 40, sbw: 0 },
    eSweepW: { hip: [-4, -56], ln: 24, hd: 0, hF: [28, 30], fF: [40, 0], fB: [-40, 0], spear: 1, sa: 160, sg: 100, sb: 40, sbw: 1 },
    eSweep: { hip: [4, -42], ln: 36, hd: -10, hF: [56, 40], fF: [96, -4], fB: [-24, 0], spear: 1, sa: 6, sg: 64, sb: 20, sbw: 1 },
    eLungeW: { hip: [-16, -70], ln: -6, hd: 2, hF: [-4, 16], fF: [36, 0], fB: [-50, 0], spear: 1, sa: -4, sg: 120, sb: 60, sbw: 1, glow: 0.6 },
    eLunge: { hip: [28, -60], ln: 32, hd: -8, hF: [86, 2], fF: [84, 0], fB: [-56, 0], spear: 1, sa: -2, sg: 70, sb: 20, sbw: 1, glow: 1 },
    eRiseW: { hip: [-4, -52], ln: 26, hd: 4, hF: [38, 30], fF: [42, 0], fB: [-42, 0], spear: 1, sa: 40, sg: 90, sb: 30, sbw: 1, glow: 0.6 },
    eRise: { hip: [4, -90], ln: -6, hd: -16, hF: [30, -58], fF: [26, -8], fB: [-14, 0], spear: 1, sa: -84, sg: 70, sb: 20, sbw: 1, glow: 1 },
    // lançar talismã: o bastão fica em pé na mão da frente e a mão do selo vai à frente com o papel
    eCastW: { hip: [-6, -78], ln: -6, hd: 2, hF: [18, 32], hB: [-6, -26], fF: [34, 0], fB: [-38, 0], spear: 1, sa: -92, sg: 88, sb: 40, sbw: 0 },
    eCast: { hip: [10, -76], ln: 12, hd: -4, hF: [16, 32], hB: [70, -22], fF: [48, 0], fB: [-40, 0], spear: 1, sa: -88, sg: 88, sb: 40, sbw: 0, glow: 0.8 },
  },
  anims: {
    prejump: { k: [[0, 'ready'], [3, 'eCrouch', 'o']], blend: 2 },
    jump: { k: [[0, 'eCrouch'], [4, 'eRiseJ', 'o'], [20, 'eFall', 'sine']], blend: 1 },
    jumpB: { k: [[0, 'eCrouch'], [4, { p: 'eRiseJ', ln: -14 }, 'o'], [20, 'eFall', 'sine']], blend: 1 },
    fall: { k: [[0, 'eFall'], [14, { p: 'eFall', hd: 6, fB: [-18, -4] }, 'sine']], blend: 5 },
    jump2: { k: [[0, { p: 'eTuck', rot: 0, gh: 0.5 }], [4, { p: 'eTuck', rot: 120 }, 'i2'], [12, { p: 'eTuck', rot: 330 }, 'o2'], [19, { p: 'eFall', rot: 360, gh: 0 }, 'sine']], blend: 1 },
    jump2b: { k: [[0, { p: 'eTuck', rot: 0, gh: 0.5 }], [4, { p: 'eTuck', rot: -120 }, 'i2'], [12, { p: 'eTuck', rot: -330 }, 'o2'], [19, { p: 'eFall', rot: -360, gh: 0 }, 'sine']], blend: 1 },
    land: { k: [[0, { p: 'eLand', sq: 0.92 }], [4, { p: 'eLand', sq: 1 }, 'o'], [12, 'ready', 'sine']], blend: 1 },
    dash: { k: [[0, 'ready'], [2, { p: 'eDash', gh: 1 }, 'o'], [11, { p: 'eDash', gh: 0.8 }], [16, { p: 'ready', gh: 0 }, 'sine']], blend: 1 },
    backdash: { k: [[0, 'ready'], [3, { p: 'eHop', gh: 0.9 }, 'o'], [12, { p: 'eHop', gh: 0.4 }], [18, { p: 'ready', gh: 0 }, 'sine']], blend: 2 },
    airdash: { k: [[0, { p: 'eAirDash', gh: 1 }], [3, { p: 'eAirDash', gh: 1 }, 'o'], [11, { p: 'eAirDash', gh: 0.6 }], [16, { p: 'eFall', gh: 0 }, 'sine']], blend: 1 },
    wallSlide: { k: [[0, { p: 'eWall', sq: 0.94 }], [4, { p: 'eWall', sq: 1 }, 'o'], [30, { p: 'eWall', hd: 12 }, 'sine']], blend: 2 },
    wallJump: { k: [[0, 'eWall'], [2, 'eWallKick', 'snap'], [7, { p: 'eTuck', rot: -130 }, 'o'], [14, { p: 'eTuck', rot: -320 }], [20, { p: 'eFall', rot: -360 }, 'sine']], blend: 1 },
    brake: { k: [[0, { p: 'skid', spear: 1, hF: [30, 26], sa: -80, sg: 88, sb: 40, sbw: 0 }], [7, {}], [12, 'ready', 'sine']], blend: 3 },
  },
};

// respiração: as contas balançam, o bastão oscila de leve (as argolas tilintam baixinho)
CHAR_DEFS.exorcist.look.idleFn = (out, t) => {
  out[PX.sa] += Math.sin(t * 1.6) * 2.5;
  out[PX['hB.1']] += Math.sin(t * 2.2) * 1.6;
  out[PX['hip.1']] += Math.sin(t * 3.2) * 1;
};
