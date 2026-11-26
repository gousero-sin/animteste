// Monge Exorcista — especiais, golpes aéreos e supremo (com cinemática).
// Especiais: rosário que laça e puxa (selo curto), pilar de sutras anti-aéreo que sela, barreira
// sagrada que rebate projéteis e segura um golpe (e revida selando) e o círculo de exorcismo que
// empurra para longe e arranca a alma de quem está selado (ver exorcist-spirit.js). No ar: argolas, chute, roda do bastão, talismã em diagonal, ponteira para
// baixo, selo cadente com anel de luz, chute mergulhando e chuva de talismãs. Supremo: o Grande
// Selamento prende o oponente num círculo de talismãs, enrola em tiras de papel, o monge reza,
// bate com o shakujō, arranca a alma e crava um 封 gigante de luz; as argolas acesas viram dano.
'use strict';

Object.assign(CHAR_DEFS.exorcist.poses, {
  // ---- especiais ----
  // rosário: as contas giram acima da cabeça, voam da mão do selo e são puxadas de volta
  esLassoW: { hip: [-10, -78], ln: -8, hd: 4, hF: [20, 32], hB: [-30, -50], fF: [36, 0], fB: [-40, 0], spear: 1, sa: -100, sg: 88, sb: 40, sbw: 0, glow: 0.4 },
  esLasso: { hip: [14, -72], ln: 20, hd: -4, hF: [8, 36], hB: [64, -14], fF: [60, 0], fB: [-44, 0], spear: 1, sa: -78, sg: 84, sb: 40, sbw: 0, glow: 0.8 },
  esYank: { hip: [-14, -76], ln: -16, hd: 8, hF: [18, 32], hB: [-14, 14], fF: [42, 0], fB: [-40, 0], spear: 1, sa: -98, sg: 88, sb: 40, sbw: 0, glow: 0.6 },
  // pilar de sutras: finca o bastão e aponta o selo de espada (dois dedos) para o céu
  esPlantW: { hip: [-6, -84], ln: -6, hd: -6, hF: [26, -14], hB: [26, -30], fF: [30, 0], fB: [-34, 0], spear: 1, sa: -90, sg: 100, sb: 40, sbw: 0, glow: 0.6 },
  esPlant: { hip: [4, -70], ln: 10, hd: -12, hF: [34, 36], hB: [30, -60], fF: [46, 0], fB: [-42, 0], spear: 1, sa: -90, sg: 86, sb: 40, sbw: 0, glow: 1 },
  // barreira sagrada: base firme, selo de mão diante do rosto e o bastão em pé; depois empurra a luz
  esWardW: { hip: [-6, -76], ln: 2, hd: 4, hF: [24, 32], hB: [22, -4], fF: [34, 0], fB: [-38, 0], spear: 1, sa: -90, sg: 88, sb: 40, sbw: 0, glow: 0.6 },
  esWard: { hip: [-8, -66], ln: 8, hd: 2, hF: [30, 36], hB: [40, -26], fF: [46, 0], fB: [-48, 0], spear: 1, sa: -88, sg: 80, sb: 40, sbw: 0, glow: 1 },
  esWardPush: { hip: [12, -70], ln: 18, hd: -4, hF: [52, 10], hB: [62, -20], fF: [54, 0], fB: [-46, 0], spear: 1, sa: -64, sg: 92, sb: 40, sbw: 0, glow: 1 },
  // círculo de exorcismo: o bastão sobe nas duas mãos e desce cravado no chão
  esCircleW: { hip: [-4, -88], ln: -4, hd: -8, hF: [16, -52], fF: [26, 0], fB: [-30, 0], spear: 1, sa: -90, sg: 116, sb: 70, sbw: 1, glow: 0.8 },
  esCircle: { hip: [0, -56], ln: 22, hd: 6, hF: [36, 30], fF: [46, 0], fB: [-46, 0], spear: 1, sa: -90, sg: 72, sb: 56, sbw: 1, glow: 1 },
  // ---- no ar ----
  esAirJabW: { hip: [0, -90], ln: -6, hd: 2, hF: [6, 8], hB: [22, -16], fF: [24, -30], fB: [-14, -14], spear: 1, sa: -6, sg: 120, sb: 60, sbw: 1 },
  esAirJab: { hip: [0, -88], ln: 22, hd: 6, hF: [62, 8], hB: [24, -8], fF: [20, -36], fB: [-22, -16], spear: 1, sa: 6, sg: 84, sb: 26, sbw: 1 },
  esAirKickW: { hip: [0, -88], ln: 10, hd: 2, hF: [18, 10], hB: [24, -20], fF: [26, -46], fB: [-6, -30], spear: 1, sa: -100, sg: 96, sb: 40, sbw: 0 },
  esAirKick: { hip: [0, -88], ln: -18, hd: 4, hF: [12, 8], hB: [20, -26], fF: [84, -24], fB: [-8, -36], spear: 1, sa: -118, sg: 96, sb: 40, sbw: 0 },
  esAirWheel: { hip: [0, -90], ln: 10, hd: 2, hF: [46, -10], hB: [22, -20], fF: [20, -36], fB: [-12, -20], spear: 1, sa: -90, sg: 93, sb: 40, sbw: 0, glow: 0.6 },
  esAirWheelEnd: { hip: [0, -90], ln: 28, hd: 8, hF: [50, 22], hB: [20, -4], fF: [22, -40], fB: [-16, -22], spear: 1, sa: 70, sg: 93, sb: 40, sbw: 0, glow: 0.8 },
  esAirCastW: { hip: [0, -90], ln: -10, hd: -4, hF: [22, 14], hB: [-22, -30], fF: [22, -30], fB: [-14, -16], spear: 1, sa: -100, sg: 96, sb: 40, sbw: 0, glow: 0.5 },
  esAirCast: { hip: [0, -88], ln: 18, hd: 8, hF: [18, 20], hB: [62, 20], fF: [22, -36], fB: [-10, -20], spear: 1, sa: -72, sg: 96, sb: 40, sbw: 0, glow: 1 },
  esAirStabW: { hip: [0, -92], ln: -4, hd: -4, hF: [26, -36], hB: [22, -48], fF: [22, -32], fB: [-12, -18], spear: 1, sa: -90, sg: 64, sb: 30, sbw: 1 },
  esAirStab: { hip: [0, -88], ln: 14, hd: 12, hF: [30, 16], hB: [24, 20], fF: [18, -38], fB: [-14, -22], spear: 1, sa: -84, sg: 140, sb: 110, sbw: 1 },
  esPlungeW: { hip: [0, -92], ln: -6, hd: -8, hF: [14, -50], hB: [10, -40], fF: [24, -34], fB: [-16, -28], spear: 1, sa: -90, sg: 110, sb: 70, sbw: 1, glow: 0.6 },
  esPlunge: { hip: [0, -96], ln: 4, hd: 12, hF: [14, 16], hB: [8, 6], fF: [12, -30], fB: [-12, -26], spear: 1, sa: 90, sg: 40, sb: 76, sbw: 1, glow: 1 },
  esDiveKick: { hip: [0, -88], ln: -30, hd: 14, hF: [-4, -32], hB: [18, -30], fF: [62, 10], fB: [-20, -40], spear: 1, sa: -150, sg: 100, sb: 40, sbw: 0 },
  esRainW: { hip: [0, -92], ln: -4, hd: -10, hF: [20, 10], hB: [12, -58], fF: [24, -34], fB: [-16, -28], spear: 1, sa: -100, sg: 96, sb: 40, sbw: 0, glow: 1 },
  esRain: { hip: [0, -96], ln: 10, hd: 16, hF: [20, 18], hB: [28, 44], fF: [26, -44], fB: [-18, -40], spear: 1, sa: -72, sg: 96, sb: 40, sbw: 0, glow: 1 },
  // ---- supremo e cinemática ----
  esChantW: { hip: [-4, -82], ln: 0, hd: -6, hF: [24, 30], hB: [22, -30], fF: [30, 0], fB: [-32, 0], spear: 1, sa: -90, sg: 88, sb: 40, sbw: 0, glow: 1 },
  esSpin: { hip: [0, -84], ln: -4, hd: -10, hF: [14, -62], hB: [26, -24], fF: [32, 0], fB: [-32, 0], spear: 1, sa: 0, sg: 93, sb: 40, sbw: 0, glow: 1 },
  esThrow: { hip: [14, -72], ln: 18, hd: -4, hF: [30, 30], hB: [66, -16], fF: [58, 0], fB: [-44, 0], spear: 1, sa: -76, sg: 88, sb: 40, sbw: 0, glow: 1 },
  esMudra: { hip: [-4, -82], ln: -2, hd: -10, hF: [22, 32], hB: [24, -40], fF: [28, 0], fB: [-32, 0], spear: 1, sa: -90, sg: 88, sb: 40, sbw: 0, glow: 1 },
  esChant2: { hip: [-6, -70], ln: 6, hd: 8, hF: [26, 34], hB: [30, -16], fF: [40, 0], fB: [-44, 0], spear: 1, sa: -90, sg: 80, sb: 40, sbw: 0, glow: 1 },
  esRaise: { hip: [-6, -86], ln: -8, hd: -14, hF: [12, -64], hB: [32, -18], fF: [30, 0], fB: [-34, 0], spear: 1, sa: -90, sg: 50, sb: 40, sbw: 0, glow: 1 },
  esSlamDown: { hip: [12, -66], ln: 24, hd: 0, hF: [60, 4], hB: [30, -6], fF: [56, 0], fB: [-46, 0], spear: 1, sa: 10, sg: 88, sb: 40, sbw: 0, glow: 1 },
  esFinale: { hip: [-2, -84], ln: 8, hd: 16, hF: [24, 34], hB: [18, -12], fF: [22, 0], fB: [-24, 0], spear: 1, sa: -90, sg: 88, sb: 40, sbw: 0, glow: 0.4 },
  esBow: { hip: [-4, -80], ln: 22, hd: 18, hF: [26, 36], hB: [14, -6], fF: [24, 0], fB: [-26, 0], spear: 1, sa: -90, sg: 84, sb: 40, sbw: 0, glow: 0.2 },
});

const ES_AIR = 'eFall';
const ES_ARM_TIP = ['eF', 'hF', 'tip'];
const ES_SD_BURST = 1;      // bit da onda normal da barreira (hits[0])
const ES_SD_REVENGE = 2;    // bit da onda que revida quando a barreira segura um golpe (hits[1])
const ES_RING_REACH = 18;   // quadros de voo do rosário reforçado (o normal voa 11)
const ES_ROSARY_REACH = 11;
const ES_X_RING_BONUS = 24; // dano do supremo por argola queimada

// quantas metades da barreira sagrada ainda estão de pé
function esBarrierUp(M, F) {
  let n = 0;
  for (const P of M.projectiles) if (!P.dead && P.owner === F.slot && P.type === 'sacredBarrier') n++;
  return n;
}

Object.assign(MOVES.exorcist, {
  // rosário prendedor: as contas voam, enrolam no oponente e o puxam para perto (selo curto)
  SF: {
    name: 'Rosário Prendedor', s: 12, a: 2, r: 22, special: true,
    desc: 'As contas laçam, puxam e selam. Pegam a alma solta.',
    anim: [[0, 'ready'], [6, { p: 'esLassoW', gh: 0.3 }, 'o'], [12, { p: 'esLasso', gh: 0.8 }, 'snap'], [16, 'esLasso'], [22, { p: 'esYank', gh: 0.4 }, 'o'], [36, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [10, 0], [12, 120], [15, 0]],
    proj: [[12, 'rosary']],
    ev: [[6, 'esLassoSpin'], [12, 'esLasso']],
  },
  // pilar de sutras: o bastão finca e uma coluna de papel e luz sobe à frente (anti-aéreo; o 2º acerto sela)
  SU: {
    name: 'Pilar de Sutras', s: 8, a: 14, r: 20, special: true, multi: true,
    desc: 'Coluna para quem vem do alto. O segundo acerto sela e ela pega a alma solta.',
    exCatch: [8, 21, [24, -420, 120, 420]],
    script(M, F, O, f) { if (f === 8 && exBoosted(F, 'SU')) spawnProjectile(M, F, O, 'exFarPillar', {}); },
    anim: [[0, 'ready'], [4, { p: 'esPlantW', gh: 0.3 }, 'o'], [8, { p: 'esPlant', gh: 0.6 }, 'snap'], [15, { p: 'esPlant', hB: [26, -64] }], [22, { p: 'esPlant', hB: [30, -58], glow: 0.6 }], [42, { p: 'ready', glow: 0, gh: 0 }, 'sine']],
    inv: [1, 7],
    hits: [
      { f: 8, n: 6, box: [24, -360, 120, 360], dmg: 36, stun: 26, bstun: 12, kb: [40, -1000], akb: [40, -1000], stop: 5, h: 'mid', fx: 'holy', sfx: 'paper', chip: 3, jp: 0 },
      { f: 15, n: 7, box: [24, -420, 120, 420], dmg: 52, stun: 30, bstun: 14, kb: [180, -760], akb: [180, -760], stop: 8, h: 'mid', fx: 'holyBig', sfx: 'H', chip: 4, big: 1, seal: 150 },
    ],
    ev: [[8, 'esPillar']],
    cancel: ['X'], cw: [15, 30],
  },
  // barreira sagrada: cúpula dourada que rebate projéteis e segura um golpe; se segurar, revida selando
  SD: {
    name: 'Barreira Sagrada', s: 4, a: 30, r: 16, special: true, multi: true,
    desc: 'Rebate projéteis e segura um golpe; se segurar, revida selando. Prende a alma.',
    exCatch: [5, 34, [-120, -260, 240, 270]],
    anim: [
      [0, 'ready'], [3, 'esWardW', 'o'], [6, { p: 'esWard', gh: 0.5 }, 'snap'], [18, { p: 'esWard', hd: -2, hB: [42, -30] }, 'sine'],
      [30, { p: 'esWard', gh: 0 }, 'sine'], [34, { p: 'esWardPush', gh: 0.8 }, 'snap'], [40, 'esWardPush'], [50, { p: 'ready', glow: 0, gh: 0 }, 'sine'],
    ],
    reflect: [5, 34], reflectBox: [-70, -260, 280, 270],
    proj: [[5, 'sacredBarrier', { side: 1 }], [5, 'sacredBarrier', { side: -1 }]],
    hits: [
      { f: 34, n: 4, box: [0, -230, 220, 230], dmg: 32, stun: 22, bstun: 14, kb: [760, -140], stop: 6, h: 'mid', fx: 'holyBig', sfx: 'H', chip: 4, big: 1, push: 2 },
      { f: 34, n: 4, box: [-40, -250, 280, 250], dmg: 48, stun: 30, bstun: 16, kb: [820, -320], stop: 9, h: 'mid', fx: 'holyHuge', sfx: 'sealBell', chip: 6, big: 2, push: 2, seal: 120 },
    ],
    ev: [[5, 'esWard'], [34, 'esWardBurst']],
    // a barreira segurou um golpe: estoura na hora num contra-ataque que sela
    script(M, F, O, f) {
      if (f < 6 || f > 33 || F.hitMask & (ES_SD_BURST | ES_SD_REVENGE)) return;
      if (esBarrierUp(M, F) < 2) {
        for (const P of M.projectiles) if (!P.dead && P.owner === F.slot && P.type === 'sacredBarrier') killProj(M, P, 'break');
        F.hitMask |= ES_SD_BURST;
        F.mf = 33;
        F.inv = Math.max(F.inv, 9);
        emit(M, 'mvfx', F, { name: 'esBarrierBreak', o: {}, mv: 'SD' });
      } else if (f === 33) F.hitMask |= ES_SD_REVENGE;
    },
  },
  // círculo de exorcismo: o bastão crava e um anel de talismãs explode em volta, empurrando para longe
  SB: {
    name: 'Círculo de Exorcismo', s: 7, a: 8, r: 22, special: true,
    desc: 'Empurra em volta, arranca a alma de quem está selado e pega a alma por perto.',
    exCatch: [7, 14, [-260, -320, 520, 320]],
    anim: [[0, 'ready'], [4, { p: 'esCircleW', gh: 0.4 }, 'o'], [7, { p: 'esCircle', gh: 0.8 }, 'snap'], [15, 'esCircle'], [24, { p: 'esCircle', glow: 0.3, gh: 0 }, 'o'], [37, { p: 'ready', glow: 0 }, 'sine']],
    inv: [1, 9],
    hits: [{ f: 7, n: 6, box: [-160, -240, 320, 240], dmg: 46, stun: 24, bstun: 14, kb: [700, -200], akb: [600, -500], stop: 7, h: 'mid', fx: 'holyBig', sfx: 'H', chip: 5, big: 1, push: 2, expel: true }],
    ev: [[7, 'esExorcism']],
    cancel: ['X'], cw: [7, 24],
  },

  // ---------- no ar ----------
  // estocada aérea com as argolas
  JL: {
    name: 'Argolas no Ar', s: 5, a: 4, r: 11, air: true, landLag: 5,
    anim: [[0, ES_AIR], [3, 'esAirJabW', 'o'], [5, { p: 'esAirJab', gh: 0.4 }, 'snap'], [9, 'esAirJab'], [20, ES_AIR, 'sine']],
    hits: [{ f: 5, n: 4, seg: ES_ARM_TIP, pad: 16, dmg: 36, stun: 18, kb: [200, -180], akb: [180, -360], stop: 4, h: 'high', fx: 'holy', sfx: 'L' }],
    cancel: ['JK', 'JH', 'JS', 'JLD', 'JKD', 'JHD', 'JSD'], cw: [5, 16],
  },
  // chute do peregrino no ar, com o bastão erguido atrás
  JK: {
    name: 'Chute do Peregrino no Ar', s: 6, a: 6, r: 12, air: true, landLag: 6,
    anim: [[0, ES_AIR], [4, 'esAirKickW', 'o'], [6, { p: 'esAirKick', gh: 0.5 }, 'snap'], [12, 'esAirKick'], [24, ES_AIR, 'sine']],
    hits: [{ f: 6, n: 6, seg: EX_LEG, pad: 20, dmg: 48, stun: 20, kb: [320, -120], akb: [280, -340], stop: 5, h: 'high', fx: 'holy', sfx: 'K' }],
    cancel: ['JH', 'JS', 'JHD', 'JSD'], cw: [6, 18],
  },
  // roda das argolas: uma volta inteira do shakujō numa mão; o segundo acerto crava para baixo
  JH: {
    name: 'Roda das Argolas', s: 8, a: 12, r: 14, air: true, multi: true, landLag: 9,
    anim: [
      [0, ES_AIR], [5, { p: 'esAirWheel', sa: -150 }, 'o'], [8, { p: 'esAirWheel', sa: -60, gh: 0.8 }, 'snap'], [12, { p: 'esAirWheel', sa: 60, gh: 0.8 }, 'l'],
      [16, { p: 'esAirWheelEnd', sa: 150, gh: 0.8 }, 'l'], [20, { p: 'esAirWheelEnd', sa: 210, gh: 0.3 }, 'o'], [34, { p: ES_AIR, sa: 276, gh: 0 }, 'sine'],
    ],
    hits: [
      { f: 8, n: 4, seg: EX_STAFF, pad: 16, dmg: 30, stun: 20, kb: [200, -240], akb: [200, -300], stop: 4, h: 'high', fx: 'holy', sfx: 'L' },
      { f: 14, n: 5, seg: EX_STAFF, pad: 18, dmg: 44, stun: 22, kb: [220, -200], akb: [150, 1000], gb: true, stop: 8, h: 'high', fx: 'holyBig', sfx: 'H', big: 1 },
    ],
    ev: [[8, 'esRingSpin']],
    cancel: ['JS', 'JSD'], cw: [14, 24],
  },
  // talismã cadente: sai em diagonal para baixo e sela
  JS: {
    name: 'Talismã Cadente', s: 8, a: 2, r: 18, air: true, special: true, landLag: 8,
    desc: 'No ar: papel em diagonal para baixo que sela.',
    script(M, F, O, f) { if (f === 8 && exBoosted(F, 'JS')) { spawnProjectile(M, F, O, 'ofudaRain', { k: -1 }); spawnProjectile(M, F, O, 'ofudaRain', { k: 1 }); } },
    anim: [[0, ES_AIR], [5, { p: 'esAirCastW', gh: 0.3 }, 'o'], [8, { p: 'esAirCast', gh: 0.8 }, 'snap'], [12, 'esAirCast'], [28, ES_AIR, 'sine']],
    proj: [[8, 'ofudaAir']],
  },
  // ponteira descendente: a ponta de metal do bastão estoca para baixo
  JLD: {
    name: 'Ponteira Descendente', s: 5, a: 4, r: 11, air: true, landLag: 5,
    anim: [[0, ES_AIR], [3, 'esAirStabW', 'o'], [5, { p: 'esAirStab', gh: 0.5 }, 'snap'], [9, 'esAirStab'], [20, ES_AIR, 'sine']],
    hits: [{ f: 5, n: 4, seg: EX_BUTT, pad: 16, dmg: 36, stun: 18, kb: [150, -100], akb: [150, 320], stop: 4, h: 'high', fx: 'holy', sfx: 'L' }],
    cancel: ['JK', 'JH', 'JS', 'JKD', 'JHD', 'JSD'], cw: [5, 16],
  },
  // selo cadente: o monge desce cravando as argolas; ao pousar, um anel de luz corre para os dois lados
  JHD: {
    name: 'Selo Cadente', s: 9, a: 14, r: 12, air: true, landEnds: true, landLag: 12,
    anim: [[0, ES_AIR], [6, { p: 'esPlungeW', sa: -90, gh: 0.4 }, 'o'], [9, { p: 'esPlunge', sa: 90, gh: 1 }, 'snap'], [23, { p: 'esPlunge', sa: 90, gh: 0.5 }], [35, { p: ES_AIR, sa: 276, gh: 0 }, 'sine']],
    impulse: [[9, 1650, 120]],
    hits: [{ f: 9, n: 14, seg: [EX_STAFF, EX_LEG], pad: 22, dmg: 62, stun: 24, bstun: 16, kb: [200, -300], akb: [120, 1100], gb: true, stop: 7, h: 'high', fx: 'holyBig', sfx: 'H', big: 1 }],
    ev: [[9, 'esPlunge']],
    onLand(M, F, O) { spawnProjectile(M, F, O, 'holyShock', { side: 1 }); spawnProjectile(M, F, O, 'holyShock', { side: -1 }); },
  },
  // chute do peregrino cadente: mergulho em diagonal que quica no alvo e devolve o monge ao ar
  JKD: {
    name: 'Mergulho do Peregrino', s: 6, a: 16, r: 10, air: true, landEnds: true, landLag: 8,
    anim: [[0, ES_AIR], [4, { p: 'eTuck', sa: -70 }, 'o'], [6, { p: 'esDiveKick', gh: 0.7 }, 'snap'], [22, { p: 'esDiveKick', gh: 0.4 }], [32, ES_AIR, 'sine']],
    impulse: [[6, 1150, 860]],
    hitBounce: [240, 780],
    hits: [{ f: 6, n: 16, seg: EX_LEG, pad: 22, dmg: 48, stun: 22, bstun: 14, kb: [300, -160], akb: [260, 600], stop: 5, h: 'high', fx: 'holy', sfx: 'K' }],
  },
  // chuva de talismãs: três papéis em leque para baixo; o empurrão devolve o monge para cima
  JSD: {
    name: 'Chuva de Talismãs', s: 8, a: 2, r: 18, air: true, special: true, landLag: 8,
    desc: 'No ar: três papéis em leque para baixo; o monge volta para cima.',
    script(M, F, O, f) { if (f === 8 && exBoosted(F, 'JSD')) { spawnProjectile(M, F, O, 'ofudaRain', { k: -2 }); spawnProjectile(M, F, O, 'ofudaRain', { k: 2 }); } },
    anim: [[0, ES_AIR], [5, { p: 'esRainW', gh: 0.3 }, 'o'], [8, { p: 'esRain', gh: 0.8 }, 'snap'], [14, 'esRain'], [28, ES_AIR, 'sine']],
    impulse: [[8, -760, 0]],
    proj: [[8, 'ofudaRain', { k: -1 }], [8, 'ofudaRain', { k: 0 }], [8, 'ofudaRain', { k: 1 }]],
    ev: [[8, 'esRain']],
  },

  // ---------- supremo ----------
  // o shakujō gira sobre a cabeça com as argolas tilintando; a mão do selo solta uma revoada de talismãs
  X: {
    name: 'Grande Selamento', super: true, special: true, freeze: 44,
    desc: 'Amarra em papel, arranca a alma e crava o 封 gigante. Cada argola soma 24 de dano.',
    s: 46, a: 2, r: 34,
    anim: [
      [0, 'ready'], [6, { p: 'esChantW' }, 'o'], [14, { p: 'esSpin', sa: 0 }, 'o'], [22, { p: 'esSpin', sa: 330 }, 'l'],
      [30, { p: 'esSpin', sa: 660 }, 'l'], [38, { p: 'esSpin', sa: 990 }, 'l'], [43, { p: 'esChantW', sa: 990 }, 'o'],
      [46, { p: 'esThrow', sa: 1004, gh: 1 }, 'snap'], [60, { p: 'esThrow', sa: 1004, gh: 0.3 }], [82, { p: 'ready', sa: 990, gh: 0 }, 'sine'],
    ],
    proj: [[46, 'sealStorm']],
    ev: [[6, 'esX'], [46, 'esThrowX']],
  },
});

// ---------- projéteis ----------
// rosário: as contas voam presas à mão; se pegam, enrolam no oponente e ficam presas enquanto ele é puxado
PROJ.rosary = {
  life: 24, hits: 1, noClash: true, noReflect: true,
  hit: { dmg: 34, stun: 34, bstun: 12, kb: [0, 0], pullTo: 92, stop: 6, h: 'mid', fx: 'holy', sfx: 'jingle', chip: 3, g: 10, seal: 90 },
  init(M, P, F) {
    P.x = F.x + F.face * 70; P.y = F.y - 126; P.vx = F.face * 1500;
    P.reach = ES_ROSARY_REACH;
    if (exBoosted(F, 'SF')) {
      P.reach = ES_RING_REACH; P.life = PROJ.rosary.life + ES_RING_REACH - ES_ROSARY_REACH;
      P.hitOverride = Object.assign({}, projHit(P), { dmg: 44, seal: EX_BOOST_SEAL });
    }
  },
  step(M, P) {
    if (P.latch !== undefined) {
      const D = M.fighters[P.latch];
      P.x = D.x; P.y = D.y - 110; P.vx = 0;
      return;
    }
    if (P.t <= P.reach) { P.x += P.vx * DT; return; }
    // errou: as contas voltam para a mão
    const F = M.fighters[P.owner];
    P.vx = 0;
    P.x += (F.x + F.face * 40 - P.x) * 0.35;
    P.y += (F.y - 120 - P.y) * 0.35;
  },
  active(P) { return P.latch === undefined && P.t <= P.reach; },
  box(P) { return [P.x - 30, P.y - 44, 60, 88]; },
  onContact(M, P, r, A, D) {
    if (r !== 'hit') return;
    P.latch = D.slot; P.hits = 1; P.hitCD = 999; P.life = P.t + 18;
  },
};
// talismã aéreo: desce em diagonal, some no chão e sela quem acertar
PROJ.ofudaAir = {
  life: 50, hits: 1, limit: 2,
  hit: { dmg: 30, stun: 20, bstun: 11, kb: [200, 0], akb: [180, 520], stop: 5, h: 'high', fx: 'holy', sfx: 'paper', chip: 4, g: 10, seal: 150 },
  init(M, P, F) { P.x = F.x + F.face * 60; P.y = F.y - 96; P.vx = F.face * 720; P.vy = 720; },
  step(M, P) { P.x += P.vx * DT; P.y += P.vy * DT; if (P.y >= -6) killProj(M, P, 'ground'); },
  box(P) { return [P.x - 26, P.y - 30, 52, 60]; },
};
// chuva de talismãs: três papéis em leque (k = -1, 0, 1), cada um com um selo curto
PROJ.ofudaRain = {
  life: 40, hits: 1,
  hit: { dmg: 22, stun: 16, bstun: 10, kb: [120, 0], akb: [100, 600], stop: 4, h: 'high', fx: 'holy', sfx: 'paper', chip: 3, g: 8, seal: 90 },
  init(M, P, F, O, o) {
    const k = o.k || 0;
    P.x = F.x + F.face * (20 + k * 18); P.y = F.y - 60;
    P.vx = F.face * (120 + k * 300); P.vy = 980 - Math.abs(k) * 120;
  },
  step(M, P) { P.x += P.vx * DT; P.y += P.vy * DT; if (P.y >= -6) killProj(M, P, 'ground'); },
  box(P) { return [P.x - 22, P.y - 28, 44, 56]; },
};
// anel de luz no chão quando o selo cadente crava (um para cada lado)
PROJ.holyShock = {
  life: 16, hits: 1, noClash: true, noReflect: true,
  hit: { dmg: 26, stun: 18, bstun: 10, kb: [320, -420], stop: 4, h: 'low', fx: 'holy', sfx: 'sealBell', chip: 3 },
  init(M, P, F, O, o) { P.face = o.side || 1; P.x = F.x; P.y = 0; },
  box(P) { const r = 50 + P.t * 13; return P.face > 0 ? [P.x, -80, r, 80] : [P.x - r, -80, r, 80]; },
};
// barreira sagrada: duas metades sólidas (frente e costas) presas ao monge enquanto ele mantém o selo.
// Absorvem um golpe ou projétil do oponente (wallHp 1); com o oponente já dentro, a metade se abre.
PROJ.sacredBarrier = {
  life: 30, hits: 1, solid: true, wallHp: 1, noReflect: true, noClash: true,
  hit: { dmg: 0, stun: 0, bstun: 0, kb: [0, 0], stop: 0 },
  init(M, P, F, O, o) { P.side = o.side || 1; PROJ.sacredBarrier.step(M, P); },
  step(M, P) {
    const F = M.fighters[P.owner], O = M.fighters[1 - P.owner];
    if (F.st !== 'attack' || F.mv !== 'SD') { killProj(M, P, 'end'); return; }
    const dir = F.face * P.side, rel = (O.x - F.x) * dir;
    P.dir = dir;
    P.open = rel > 0 && rel < 56 && O.y > -250;
    P.x = F.x + dir * 56; P.y = F.y;
  },
  // da borda do corpo do monge até 56 px dele: o oponente encostado sempre é empurrado para fora
  box(P) { return P.open ? [P.x, P.y - 1, 0, 0] : [P.x - (P.dir > 0 ? 28 : 0), P.y - 250, 28, 250]; },
};
// revoada do Grande Selamento: talismãs voando à frente; quem for pego entra na cinemática
PROJ.sealStorm = {
  life: 50, hits: 1, noReflect: true, noClash: true,
  hit: { dmg: 40, stun: 40, bstun: 26, kb: [100, -200], stop: 10, h: 'mid', fx: 'holyHuge', sfx: 'paper', chip: 30, g: 60, big: 2, cine: 'grandSeal' },
  init(M, P, F) { P.x = F.x + F.face * 90; P.y = 0; P.vx = F.face * 900; },
  box(P) { return [P.x - 75, -250, 150, 250]; },
};

// ---------- cinemática do supremo ----------
// preso pelas tiras de papel: braços colados ao corpo, pernas juntas, lutando para se soltar
const ES_BOUND = { p: 'stand', hip: [0, -90], ln: -6, hd: -12, hF: [10, 56], hB: [-8, 56], fF: [5, 0], fB: [-5, 0] };
const ES_BOUND2 = { p: 'stand', hip: [2, -91], ln: -1, hd: -5, hF: [12, 55], hB: [-6, 57], fF: [7, -2], fB: [-4, 0] };
Object.assign(GENERIC_ANIMS, {
  cineBound: {
    k: [[0, { p: 'hit', ln: -18, hd: -14 }], [8, ES_BOUND, 'o'], [22, ES_BOUND2, 'sine'], [36, ES_BOUND, 'sine'], [50, ES_BOUND2, 'sine'],
      [64, ES_BOUND, 'sine'], [78, ES_BOUND2, 'sine'], [92, ES_BOUND, 'sine'], [106, ES_BOUND2, 'sine'], [120, ES_BOUND, 'sine']],
    blend: 3,
  },
  // cada pancada do shakujō sacode o corpo preso, que volta à posição amarrada
  cineBoundJolt: {
    k: [[0, Object.assign({}, ES_BOUND, { hip: [-8, -88], ln: -30, hd: -28 })], [3, Object.assign({}, ES_BOUND, { hip: [-10, -88], ln: -36, hd: -30 })], [12, ES_BOUND, 'sine']],
    blend: 1,
  },
});

CHAR_DEFS.exorcist.anims['cine.grandSeal'] = {
  k: [
    [0, { p: 'esThrow', glow: 1 }], [10, { p: 'esMudra', glow: 1 }, 'o'], [34, { p: 'esMudra', glow: 1, hd: -14 }, 'sine'],
    [40, { p: 'esChant2', glow: 1 }, 'o'], [60, { p: 'esChant2', glow: 1, hd: 12 }, 'sine'],
    [66, { p: 'eDash', glow: 1, gh: 1 }, 'o'], [71, { p: 'eJabW', glow: 1, gh: 0.6 }, 'o'],
    [74, { p: 'eJab', glow: 1, gh: 1 }, 'snap'], [79, { p: 'eButtW', glow: 1 }, 'o'],
    [82, { p: 'eButt', glow: 1, gh: 1 }, 'snap'], [87, { p: 'eSwingW', glow: 1 }, 'o'],
    [90, { p: 'eSwing', glow: 1, gh: 1 }, 'snap'], [95, { p: 'eOverW', glow: 1 }, 'o'],
    [100, { p: 'eOver', glow: 1, gh: 1 }, 'snap'], [106, { p: 'eHop', glow: 1, gh: 0.6 }, 'o'],
    [114, { p: 'esRaise', glow: 1, gh: 0 }, 'o'], [124, { p: 'esRaise', glow: 1, hd: -18 }, 'sine'],
    [128, { p: 'esSlamDown', glow: 1, gh: 1 }, 'snap'], [142, { p: 'esSlamDown', glow: 0.6, gh: 0.2 }],
    [158, { p: 'esFinale', glow: 0.3, gh: 0 }, 'sine'], [172, { p: 'esFinale', glow: 0.2 }],
  ],
  blend: 2,
};

CINE.grandSeal = {
  len: 172, aAnim: 'cine.grandSeal',
  vAnim: [[0, 'cineHit'], [8, 'cineBound'], [74, 'cineBoundJolt'], [82, 'cineBoundJolt'], [90, 'cineBoundJolt'], [100, 'cineBoundJolt']],
  setup(M, A, D) {
    exBurnRings(M, A, D, ES_X_RING_BONUS);
    const f = A.face, lim = ARENA.half - ARENA.wallPad - 70;
    const vx = clamp(D.x + f * 16, -lim, lim);
    const bx = vx - f * 96, cx = vx - f * 210;
    return {
      // o oponente é erguido pelo círculo de talismãs e fica preso no ar; cada pancada o empurra um pouco
      v: [[0, D.x, D.y], [10, vx, -34, 'o'], [64, vx, -54, 'sine'], [74, vx, -54], [77, vx + f * 14, -56, 'o'], [82, vx + f * 6, -54],
        [85, vx + f * 18, -56, 'o'], [90, vx + f * 10, -54], [93, vx + f * 24, -58, 'o'], [100, vx + f * 14, -56],
        [104, vx + f * 34, -62, 'o'], [126, vx + f * 30, -64, 'sine'], [172, vx + f * 30, -64]],
      // o monge reza onde está, corre até o oponente, bate quatro vezes, salta para trás e crava o selo
      a: [[0, A.x, 0], [64, A.x, 0], [71, bx, 0, 'o'], [74, bx + f * 8, 0], [82, bx + f * 4, 0], [90, bx + f * 12, 0], [100, bx + f * 18, 0],
        [106, lerp(bx, cx, 0.5), -46, 'o'], [112, cx, 0, 'i2'], [128, cx + f * 14, 0, 'o'], [172, cx + f * 14, 0]],
    };
  },
  events: [
    [4, 'esCircle'], [12, 'esWrap'],
    [14, 'dmg', { dmg: 12, fx: 'holy', sfx: 'paper' }], [22, 'dmg', { dmg: 12, fx: 'holy', sfx: 'paper' }], [30, 'dmg', { dmg: 12, fx: 'holy', sfx: 'paper' }],
    [38, 'esChant'], [56, 'dmg', { dmg: 16, fx: 'holyBig', sfx: 'sealBell', big: 1 }], [64, 'esDash'],
    [74, 'dmg', { dmg: 18, fx: 'holy', sfx: 'L' }], [82, 'dmg', { dmg: 18, fx: 'holy', sfx: 'K' }],
    [90, 'dmg', { dmg: 22, fx: 'holyBig', sfx: 'L' }], [100, 'dmg', { dmg: 30, fx: 'holyBig', sfx: 'H', big: 1 }], [100, 'exCineRip'],
    [112, 'esGlyph'], [128, 'esSealBurst'],
  ],
  final: { f: 128, hit: { dmg: 120, stun: 44, kb: [700, -620], stop: 18, h: 'mid', fx: 'holyHuge', sfx: 'sealBell', big: 2, seal: 300 } },
  cam: [[0, 'victim', 1.05], [12, 'victim', 1.3], [36, 'attacker', 1.3], [58, 'attacker', 1.2], [66, 'mid', 1.1], [102, 'mid', 1.05],
    [112, 'victim', 0.7], [124, 'victim', 0.85], [128, 'victim', 1.25], [140, 'mid', 1.0]],
};

// ---------- entrada e vitória ----------
CHAR_DEFS.exorcist.anims.intro = {
  k: [
    [0, { p: 'esBow', hd: 26 }], [28, { p: 'esBow', hd: 20 }, 'sine'], [44, { p: 'esMudra', glow: 0.6 }, 'o'], [62, { p: 'esPlantW', glow: 0.6 }, 'o'],
    [68, { p: 'esPlant', glow: 1 }, 'snap'], [90, { p: 'esPlant', glow: 0.4 }], [110, { p: 'ready', glow: 0 }, 'sine'],
  ],
  blend: 2,
};
CHAR_DEFS.exorcist.anims.victory = {
  k: [[0, 'ready'], [10, 'esPlantW', 'o'], [16, { p: 'esPlant', glow: 0.8 }, 'snap'], [36, { p: 'esFinale', glow: 0.4 }, 'sine'], [62, { p: 'esBow', glow: 0.2 }, 'sine'], [100, { p: 'esBow', hd: 24, glow: 0 }]],
  blend: 3,
};

// a IA usa a barreira contra projéteis, o pilar como anti-aéreo, o círculo para sair de pressão
// e o rosário para puxar de média distância
Object.assign(AI_DATA.exorcist, {
  far: ['SN'], mid: ['SN', 'HF', 'SF'], antiAir: ['SU', 'HU', 'LU'], reflect: 'SD', counter: 'SB',
  combos: AI_DATA.exorcist.combos.concat([['L1', 'L2', 'SU'], ['K', 'SB']]),
  punish: AI_DATA.exorcist.punish.concat([['L1', 'L2', 'SU']]),
});
