// 9. Carcereiro do Inferno — motor 4.0 (Kairos). O carcereiro das almas condenadas: uma corrente em brasa
// enrolada em cada antebraço, com um gancho na ponta da mão da frente e uma bola de ferro cravejada
// na da mão de trás. Soltas, as correntes balançam com física de verdade; nos golpes elas seguem a
// pose (comprimento cl/bl e ângulo ca/ba). Certos golpes prendem o oponente no grilhão, uma terceira
// corrente que sai do cinto: elos a encurtam, a tensão esquenta o ferro e o preso ricocheteia no fim dela
// (src/moves/infernal-chain.js). Couro queimado, manto de couro com física, molho de chaves na cintura.
'use strict';

// toda pose do carcereiro declara as correntes: soltas (comprimento 0) a não ser que a pose estique;
// assim uma corrente esticada numa chave não "vaza" para as poses seguintes do golpe
function ifPoses(lib) {
  const out = {};
  for (const k in lib) out[k] = Object.assign({ cl: 0, bl: 0 }, lib[k]);
  return out;
}

CHAR_DEFS.infernal = {
  id: 'infernal',
  name: 'Carcereiro do Inferno',
  short: 'INFERNO',
  glyph: '獄',
  engine: 4,
  desc: 'Correntes com gancho e bola de ferro. O grilhão prende: cada golpe de corrente forja um elo e encurta o ferro, e quem foge esquenta a corrente. Puxe, voe ou crave o preso, e ele ricocheteia no fim dela.',
  stats: {
    hp: 910, walkF: 262, walkB: 222, run: 610,
    dashV: 1040, dashF: 15, dashInv: [2, 9], bdashV: 900, bdashF: 18, bdashInv: [1, 11],
    jumpV: 1330, jump2V: 1050, jumpX: 350, airAccel: 2500, airMax: 370, jumpPre: 4,
    gravity: 3250, fallMax: 1550, maxJumps: 2, weight: 1,
    airDashes: 1, airDashV: 980, airDashF: 14, airDashInv: [1, 6], wallJumpX: 620,
  },
  rig: { scale: 1, weapon: 'chains', lw: 16, tw: 20, hr: 22 },
  look: {
    accent: '#ff5a1f', ghost: '#ffd2b0', tint: '#b8390e', glowRGB: '255,120,45',
    pumpArms: false,
    // rastros largos em brasa nos açoites
    smear: 0.8, smearRGB: '255,120,50',
    // manto curto de couro queimado nos ombros, saiote de tiras na cintura e o avental de couro à frente
    cloth: [
      { type: 'cape', cols: 5, rows: 8, w: 60, len: 92, color: '#2a120c', edge: '#0d0503', line: 'rgba(0,0,0,0.45)', sheen: 'rgba(255,130,70,0.2)', tatter: 0.9, wind: 240, flare: 0.75, seed: 41 },
      { type: 'waist', cols: 4, rows: 7, w: 42, len: 78, color: '#33140d', edge: '#120604', line: 'rgba(0,0,0,0.4)', tatter: 0.75, flare: 0.5, wind: 240, lift: 0.6, layer: 'back', seed: 13 },
      { type: 'strip', bone: ['hip', 'neck'], at: 0.03, cols: 3, rows: 6, w: 24, len: 62, color: '#4a1d12', edge: '#170805', line: 'rgba(0,0,0,0.4)', tatter: 0.55, wind: 200, lift: 0.5, layer: 'front', seed: 5 },
    ],
    // correntes: comprimento solto (pendurada da mão) e o maior alcance desenhado
    chains: { hook: { hang: 62, links: 18 }, ball: { hang: 44, links: 14 } },
    horns: '#1c1110', iron: '#3b3a3f', ironDark: '#1d1c21', ember: '255,110,40',
  },
  poses: ifPoses({
    // guarda: corcunda e pesado, o gancho pendurado da mão da frente e a bola de ferro da de trás
    ready: { hip: [-4, -76], ln: 12, hd: 6, hF: [30, 28], hB: [-8, 38], fF: [38, 0], fB: [-36, 0] },
    // bloqueio: antebraços cruzados à frente (as voltas de corrente protegem)
    guard: { hip: [-8, -74], ln: -2, hd: 8, hF: [34, -22], hB: [30, -6], fF: [38, 0], fB: [-40, 0] },
    // correndo: inclinado, as duas correntes arrastadas para trás
    run: { hip: [8, -80], ln: 26, hd: -8, hF: [-14, 34], hB: [-24, 26], fF: [18, 0], fB: [-18, 0] },
    // locomoção
    jCrouch: { hip: [-4, -54], ln: 22, hd: 4, hF: [36, 30], hB: [12, 40], fF: [36, 0], fB: [-34, 0] },
    jRise: { hip: [0, -92], ln: 2, hd: -8, hF: [30, -24], hB: [-20, -10], fF: [22, -30], fB: [-10, -12] },
    jFall: { hip: [0, -92], ln: 6, hd: 4, hF: [34, 6], hB: [-22, 12], fF: [20, -10], fB: [-16, -2] },
    jTuck: { hip: [0, -88], ln: 26, hd: 10, hF: [28, 18], hB: [18, 24], fF: [24, -46], fB: [4, -40] },
    jLand: { hip: [-6, -52], ln: 26, hd: 6, hF: [40, 34], hB: [8, 42], fF: [40, 0], fB: [-44, 0] },
    jDash: { hip: [12, -68], ln: 38, hd: -12, hF: [-30, 30], hB: [-44, 18], fF: [46, -6], fB: [-50, -8] },
    jHop: { hip: [-10, -86], ln: -16, hd: 6, hF: [34, 4], hB: [-20, 20], fF: [26, -16], fB: [-22, -24] },
    jAirDash: { hip: [0, -88], ln: 32, hd: -12, hF: [-28, 24], hB: [-44, 14], fF: [24, -34], fB: [-44, -20] },
    jWall: { hip: [-14, -74], ln: -10, hd: 8, hF: [30, 6], hB: [-34, -30], fF: [12, -34], fB: [-34, -8] },
    jWallKick: { hip: [8, -86], ln: 30, hd: -12, hF: [-30, 20], hB: [-46, 6], fF: [16, -44], fB: [-44, -10] },
    // ---- golpes de base (os demais ficam nos arquivos de golpes) ----
    // açoite: a mão sobe atrás da cabeça com o gancho para trás e chicoteia reto à frente
    jLashW: { hip: [-10, -76], ln: -4, hd: 2, hF: [-6, -34], hB: [14, 30], fF: [34, 0], fB: [-42, 0], cl: 64, ca: -150 },
    jLash: { hip: [12, -74], ln: 16, hd: -2, hF: [58, -8], hB: [-12, 30], fF: [52, 0], fB: [-44, 0], cl: 150, ca: -2 },
    // bola de ferro curta: a mão de trás traz a bola de baixo para a frente na altura do peito
    jBallW: { hip: [-8, -74], ln: 4, hd: 2, hF: [30, 8], hB: [-34, 26], fF: [36, 0], fB: [-42, 0], bl: 60, ba: 150 },
    jBall: { hip: [12, -72], ln: 18, hd: -2, hF: [20, 14], hB: [54, -18], fF: [54, 0], fB: [-44, 0], bl: 104, ba: -14 },
    // laço duplo: as duas correntes cruzam à frente (X)
    jCrossW: { hip: [-10, -80], ln: -8, hd: 0, hF: [-4, -40], hB: [-26, -30], fF: [36, 0], fB: [-42, 0], cl: 70, ca: -130, bl: 60, ba: -150 },
    jCross: { hip: [14, -70], ln: 20, hd: -2, hF: [54, 20], hB: [56, -20], fF: [56, 0], fB: [-46, 0], cl: 150, ca: 24, bl: 120, ba: -26, glow: 0.6 },
    // bola de ferro do alto: a bola sobe atrás da cabeça e desce cravada no chão à frente
    jSlamW: { hip: [-8, -84], ln: -12, hd: -6, hF: [30, 8], hB: [8, -62], fF: [36, 0], fB: [-40, 0], bl: 70, ba: -120, glow: 0.4 },
    jSlam: { hip: [14, -62], ln: 32, hd: 4, hF: [24, 24], hB: [56, 14], fF: [58, 0], fB: [-50, 0], bl: 132, ba: 30, glow: 1 },
    // chicote infernal: passo longo e o gancho estica reto até o fim da corrente
    jWhipW: { hip: [-16, -72], ln: -6, hd: 2, hF: [-26, -20], hB: [14, 28], fF: [36, 0], fB: [-50, 0], cl: 90, ca: 170, glow: 0.6 },
    jWhip: { hip: [26, -64], ln: 28, hd: -8, hF: [64, -2], hB: [-20, 30], fF: [82, 0], fB: [-54, 0], cl: 236, ca: 0, glow: 1 },
    // bola ascendente: a bola sai de baixo à frente e sobe por cima da cabeça
    jRiseW: { hip: [-4, -54], ln: 24, hd: 4, hF: [32, 30], hB: [30, 36], fF: [42, 0], fB: [-42, 0], bl: 70, ba: 100, glow: 0.6 },
    jRise2: { hip: [6, -88], ln: -6, hd: -16, hF: [26, 10], hB: [34, -56], fF: [30, -6], fB: [-16, 0], bl: 124, ba: -76, glow: 1 },
    // chutes: bota pesada, as correntes soltas balançando
    jKickW: { hip: [-8, -84], ln: -6, hd: 2, hF: [24, 22], hB: [-10, 26], fF: [34, -48], fB: [-12, 0] },
    jKick: { hip: [-10, -84], ln: -24, hd: 8, hF: [18, 18], hB: [-16, 24], fF: [90, -66], fB: [-12, 0] },
    jSweepW: { hip: [-4, -56], ln: 24, hd: 0, hF: [32, 30], hB: [4, 38], fF: [40, 0], fB: [-40, 0], cl: 50, ca: 170 },
    jSweep: { hip: [4, -42], ln: 36, hd: -10, hF: [58, 34], hB: [0, 40], fF: [98, -4], fB: [-24, 0], cl: 150, ca: 12 },
    // gancho infernal: o gancho é lançado da mão da frente
    jThrowW: { hip: [-10, -78], ln: -8, hd: 2, hF: [-14, -26], hB: [20, 24], fF: [36, 0], fB: [-42, 0], cl: 70, ca: -160, glow: 0.6 },
    jThrow: { hip: [14, -72], ln: 18, hd: -4, hF: [62, -10], hB: [-14, 30], fF: [52, 0], fB: [-42, 0], glow: 1 },
  }),
  anims: {
    prejump: { k: [[0, 'ready'], [4, 'jCrouch', 'o']], blend: 2 },
    jump: { k: [[0, 'jCrouch'], [4, 'jRise', 'o'], [20, 'jFall', 'sine']], blend: 1 },
    jumpB: { k: [[0, 'jCrouch'], [4, { p: 'jRise', ln: -14 }, 'o'], [20, 'jFall', 'sine']], blend: 1 },
    fall: { k: [[0, 'jFall'], [14, { p: 'jFall', hd: 6, fB: [-18, -4] }, 'sine']], blend: 5 },
    jump2: { k: [[0, { p: 'jTuck', rot: 0, gh: 0.5 }], [4, { p: 'jTuck', rot: 120 }, 'i2'], [12, { p: 'jTuck', rot: 330 }, 'o2'], [19, { p: 'jFall', rot: 360, gh: 0 }, 'sine']], blend: 1 },
    jump2b: { k: [[0, { p: 'jTuck', rot: 0, gh: 0.5 }], [4, { p: 'jTuck', rot: -120 }, 'i2'], [12, { p: 'jTuck', rot: -330 }, 'o2'], [19, { p: 'jFall', rot: -360, gh: 0 }, 'sine']], blend: 1 },
    land: { k: [[0, { p: 'jLand', sq: 0.9 }], [4, { p: 'jLand', sq: 1 }, 'o'], [13, 'ready', 'sine']], blend: 1 },
    dash: { k: [[0, 'ready'], [2, { p: 'jDash', gh: 1 }, 'o'], [11, { p: 'jDash', gh: 0.8 }], [16, { p: 'ready', gh: 0 }, 'sine']], blend: 1 },
    backdash: { k: [[0, 'ready'], [3, { p: 'jHop', gh: 0.9 }, 'o'], [12, { p: 'jHop', gh: 0.4 }], [18, { p: 'ready', gh: 0 }, 'sine']], blend: 2 },
    airdash: { k: [[0, { p: 'jAirDash', gh: 1 }], [3, { p: 'jAirDash', gh: 1 }, 'o'], [11, { p: 'jAirDash', gh: 0.6 }], [16, { p: 'jFall', gh: 0 }, 'sine']], blend: 1 },
    wallSlide: { k: [[0, { p: 'jWall', sq: 0.94 }], [4, { p: 'jWall', sq: 1 }, 'o'], [30, { p: 'jWall', hd: 12 }, 'sine']], blend: 2 },
    wallJump: { k: [[0, 'jWall'], [2, 'jWallKick', 'snap'], [7, { p: 'jTuck', rot: -130 }, 'o'], [14, { p: 'jTuck', rot: -320 }], [20, { p: 'jFall', rot: -360 }, 'sine']], blend: 1 },
    brake: { k: [[0, { p: 'skid', hF: [36, 24], hB: [-20, 30] }], [7, {}], [12, 'ready', 'sine']], blend: 3 },
  },
};

// respiração pesada: os ombros sobem e descem devagar e as mãos balançam as correntes de leve
CHAR_DEFS.infernal.look.idleFn = (out, t) => {
  out[PX['hip.1']] += Math.sin(t * 2.4) * 1.6;
  out[PX['hF.0']] += Math.sin(t * 1.7) * 2.4;
  out[PX['hB.0']] += Math.sin(t * 1.7 + 2.2) * 2;
  out[PX.hd] += Math.sin(t * 1.2) * 1.5;
};
