// Kane, o Fundidor de Sinos — especiais, carga de SN (Mandala Acústica Real), projéteis, supremo CINE.knbBell em 3 atos e IA.
//   SN   Onda de Badalo        anel acústico (PROJ.knbRing, 38) · segure: Mandala Acústica Real 2x (PROJ.knbGrandRing, 64)
//   SF   Aríete de Fundição    investida com cabeça de dragão-aríete (armadura 5..12, 50) · Sino Dobrado: 2º harmônico
//   SD   Tocar o Bronze        bate no próprio sino (+28 de Vibração, pulso 32 ao redor, cd 90)
//   SU   Jugo Ascendente       pilar acústico de campanário (inv 1..6, 56) · Sino Dobrado: coluna harmônica
//   SB   Mão no Bronze         exige knbVib >= 20 (cd 180): palma dourada selando o sino, cura round(knbVib*0.5) + pulso 24
//   JS   Dobrar do Alto        anel sonoro em diagonal para baixo (PROJ.knbAirRing, 36) · Sino Dobrado: eco extra
//   JSD  Queda do Sino         campânula gigante envolve Kane na queda (58, gb) e quica no impacto
//   X    Meia-Noite na Fundição CINE.knbBell em 3 atos (276 base + até +30 pela Vibração = até 306)
'use strict';

const KNB_RING_V = 880, KNB_RING_RANGE = 470, KNB_GRAND_RING_V = 640, KNB_GRAND_RING_RANGE = 530;
const KNB_X_OPEN = 16, KNB_X_DROP_DMG = 24, KNB_X_TOLL1 = 42, KNB_X_TOLL2 = 46, KNB_X_FINAL_DMG = 148;
const KNB_X_LEN = 316, KNB_X_FINAL = 236;

Object.assign(KNB_DEF.poses, knbPoses({
  // SN: Onda de Badalo — puxa a trave até o sino das costas e dispara a mandala acústica à frente
  knbRingPre: { hip: [-8, -70], ln: -2, hd: 2, hF: [20, -10], hB: [-18, 20], fF: [36, 0], fB: [-42, 0], sa: -88, sg: 44, sbw: 0, glow: 0.3, aux: 0.35 },
  knbRingW: { hip: [-14, -68], ln: -10, hd: 6, hF: [8, -32], hB: [-26, 16], fF: [32, 0], fB: [-46, 0], sa: -152, sg: 40, sbw: 0, glow: 0.55, aux: 0.65 },
  knbRing: { hip: [18, -67], ln: 22, hd: -10, hF: [58, -4], hB: [14, 14], fF: [54, 0], fB: [-38, -2], sa: -4, sg: 30, sb: 8, sbw: 1, glow: 0.95, aux: 0.2 },
  knbRingOver: { hip: [22, -66], ln: 26, hd: -12, hF: [58, 6], hB: [16, 18], fF: [56, 0], fB: [-38, -4], sa: 6, sg: 30, sb: 8, sbw: 1, glow: 0.45 },
  // SF: Aríete de Fundição — agacha atrás da trave horizontal e avança com a cabeça de dragão-aríete
  knbRamPre: { hip: [-12, -62], ln: 14, hd: -4, hF: [18, 18], hB: [-20, 24], fF: [32, 0], fB: [-46, 0], sa: -4, sg: 54, sb: 12, sbw: 1, aux: 0.2 },
  knbRamW: { hip: [-22, -56], ln: 24, hd: -8, hF: [8, 18], hB: [-32, 24], fF: [26, 0], fB: [-56, 0], sa: 0, sg: 60, sb: 16, sbw: 1, glow: 0.5, aux: 0.35 },
  knbRam: { hip: [28, -55], ln: 40, hd: -18, hF: [58, 6], hB: [20, 12], fF: [66, 0], fB: [-46, -10], sa: 0, sg: 26, sb: 6, sbw: 1, glow: 1 },
  knbRamOver: { hip: [32, -54], ln: 44, hd: -20, hF: [60, 12], hB: [22, 16], fF: [68, 0], fB: [-42, -12], sa: 6, sg: 26, sb: 6, sbw: 1, glow: 0.55 },
  knbRamEnd: { hip: [18, -64], ln: 20, hd: -10, hF: [44, 14], hB: [6, 20], fF: [58, 0], fB: [-40, 0], sa: 6, sg: 42, sb: 10, sbw: 1 },
  // SD: Tocar o Bronze — gira a trave sobre o ombro e percute a parede rachada do próprio sino
  knbSelfW: { hip: [-8, -66], ln: -10, hd: -8, hF: [36, -36], hB: [-18, 18], fF: [40, 0], fB: [-44, 0], sa: -72, sg: 44, sbw: 0, glow: 0.35, aux: 0.45 },
  knbSelfHit: { hip: [4, -60], ln: 18, hd: 8, hF: [-10, -30], hB: [26, 12], fF: [46, 0], fB: [-46, 0], sa: -160, sg: 28, sbw: 0, glow: 1, aux: 0.9 },
  knbSelfOver: { hip: [2, -62], ln: 14, hd: 4, hF: [-4, -22], hB: [18, 16], fF: [44, 0], fB: [-44, 0], sa: -146, sg: 32, sbw: 0, glow: 0.55, aux: 0.6 },
  // SU: Jugo Ascendente — ergue o jugo do sino e a trave num pilar acústico de campanário
  knbYokeW: { hip: [-6, -46], ln: 28, hd: 4, hF: [28, 32], hB: [-10, 36], fF: [38, 0], fB: [-42, 0], sa: 26, sg: 52, sb: 14, sbw: 1, aux: 0.25 },
  knbYokeUp: { hip: [4, -92], ln: -12, hd: -24, hF: [34, -54], hB: [-4, -46], fF: [18, -32], fB: [-12, -16], sa: -86, sg: 32, sb: 8, sbw: 1, glow: 1, aux: 0.5 },
  // SB: Mão no Bronze — finca a base e espalma a palma dourada na parede do sino para abafá-lo
  knbMuteW: { hip: [-8, -66], ln: 6, hd: 4, hF: [32, 12], hB: [12, -16], fF: [42, 0], fB: [-44, 0], sa: 78, sg: 40, sbw: 0, aux: 0.5 },
  knbMuteHold: { hip: [-4, -60], ln: 12, hd: 10, hF: [34, 14], hB: [-24, -24], fF: [46, 0], fB: [-48, 0], sa: 86, sg: 36, sbw: 0, glow: 0.8, aux: 0.88 },
  // JS: Dobrar do Alto — bate no sino no ar apontando a onda em diagonal para baixo
  knbAirBellW: { hip: [0, -88], ln: -10, hd: 2, hF: [10, -34], hB: [-24, 8], fF: [22, -38], fB: [-12, -22], sa: -144, sg: 40, sbw: 0, aux: 0.55 },
  knbAirBell: { hip: [0, -86], ln: 28, hd: 10, hF: [54, 22], hB: [12, 24], fF: [20, -34], fB: [-18, -18], sa: 38, sg: 32, sb: 8, sbw: 1, glow: 0.95 },
  knbAirBellOver: { hip: [0, -84], ln: 32, hd: 12, hF: [50, 28], hB: [8, 28], fF: [18, -30], fB: [-20, -14], sa: 46, sg: 34, sb: 8, sbw: 1, glow: 0.45 },
  // JSD: Queda do Sino — vira de costas/ombro envolvido pela campânula gigante e despenca
  knbBellDropW: { hip: [0, -90], ln: -20, hd: -12, hF: [28, -26], hB: [12, -18], fF: [22, -40], fB: [-10, -28], sa: -74, sg: 52, sb: 14, sbw: 1, aux: 0.45 },
  knbBellDrop: { hip: [0, -78], ln: -50, hd: -20, hF: [36, -12], hB: [22, -4], fF: [34, -28], fB: [12, -36], sa: -30, sg: 54, sb: 14, sbw: 1, glow: 0.95, aux: 0.95 },
  // Supremo em 3 atos (incluindo salto acima das nuvens sobre o ryūzu do sino colossal na 108ª badalada!)
  knbXWind: { hip: [-26, -62], ln: -22, hd: 10, hF: [-24, -20], hB: [-46, 4], fF: [28, 0], fB: [-54, 0], sa: -156, sg: 56, sb: 16, sbw: 1, glow: 0.9, aux: 0.5 },
  knbXStrike: { hip: [30, -60], ln: 36, hd: -14, hF: [60, 2], hB: [22, 10], fF: [70, 0], fB: [-40, -6], sa: -2, sg: 26, sb: 6, sbw: 1, glow: 1 },
  knbXSkyRaise: { hip: [0, -90], ln: -24, hd: -22, hF: [18, -56], hB: [-10, -52], fF: [24, -40], fB: [-16, -24], sa: -96, sg: 44, sb: 12, sbw: 1, glow: 1, aux: 0.6 },
  knbXCrownSlam: { hip: [4, -76], ln: 44, hd: 16, hF: [44, 34], hB: [20, 32], fF: [22, -26], fB: [-26, -18], sa: 86, sg: 26, sb: 8, sbw: 1, glow: 1, aux: 0.4 },
}));

Object.assign(MOVES.kane, {
  SN: {
    name: 'Onda de Badalo', s: 11, a: 4, r: 19, special: true,
    desc: 'Dispara um anel acústico de verdigris (38). Segure: Mandala Acústica Real de 2 acertos. Em Sino Dobrado (65+) ecoa um 2º anel atrás.',
    charge: { at: 7, min: 14, max: 36, btn: IN.SPECIAL },
    anim: [[0, 'ready'], [3, 'knbRingPre', 'o'], [7, { p: 'knbRingW', gh: 0.35, aux: 0.7 }, 'sine'], [11, { p: 'knbRing', gh: 0.85 }, 'snap'], [15, 'knbRing'], [19, { p: 'knbRingOver', gh: 0.2 }, 'o'], [26, 'knbTollEnd', 'sine'], [34, 'ready', 'sine']],
    script(M, F, O, f) {
      if (F.chargeDone && F.chargeLv === 2 && !F.knbChargePaid) {
        F.knbChargePaid = 1;
        emit(M, 'knbChargeMax', F, { mv: 'SN', vib: Math.round(F.knbVib), heavy: 0 });
      }
      if (f === 11) spawnProjectile(M, F, O, F.chargeLv === 2 ? 'knbGrandRing' : 'knbRing');
      if (f === 17 && F.knbEchoMv === 'SN') spawnProjectile(M, F, O, 'knbEcho', { kind: 'SN' });
    },
    ev: [[5, 'knbSelfBellFx'], [11, 'knbRingCastFx']],
    cancel: ['X'], cw: [11, 25],
  },
  SF: {
    name: 'Aríete de Fundição', s: 11, a: 9, r: 24, special: true,
    desc: 'Investida de duas mãos com cabeça de aríete de bronze (armadura nos quadros 5 a 12, 50 de dano). Em Sino Dobrado solta 2º harmônico.',
    anim: [[0, 'ready'], [3, 'knbRamPre', 'o'], [6, { p: 'knbRamW', gh: 0.35 }, 'o'], [11, { p: 'knbRam', gh: 1 }, 'snap'], [20, { p: 'knbRam', gh: 0.7 }], [24, { p: 'knbRamOver', gh: 0.25 }, 'o'], [32, 'knbRamEnd', 'sine'], [44, 'ready', 'sine']],
    vel: [[0, 0], [10, 80], [11, 760], [19, 460], [24, 0]],
    armor: [5, 12],
    hits: [{ f: 11, n: 9, seg: KNB_RAM, pad: 24, dmg: 50, stun: 25, bstun: 13, kb: [680, -120], akb: [660, -240], stop: 8, h: 'mid', fx: 'knbHeavy', sfx: 'knbRam', big: 1, chip: 3 }],
    script(M, F, O, f) {
      if (f === 1) F.knbRamArmUsed = 0;
      if (F.knbRamArmUsed) F.armorT = 0;
      if (f >= 5 && f <= 12 && M.events.some(e => e.type === 'armor' && e.slot === F.slot)) F.knbRamArmUsed = 1;
      if (f === 14 && F.knbEchoMv === 'SF') spawnProjectile(M, F, O, 'knbEcho', { kind: 'SF' });
    },
    ev: [[5, 'knbStepDust'], [11, 'knbRamFx']],
    cancel: ['X'], cw: [13, 30],
  },
  SD: {
    name: 'Tocar o Bronze', s: 8, a: 5, r: 17, special: true, cd: 90,
    desc: 'Bate a trave na parede do próprio Grande Sino: soma +28 de Vibração na hora e expande ondas estacionárias ao redor (32 de dano, cd 90).',
    anim: [[0, 'ready'], [4, { p: 'knbSelfW', gh: 0.35 }, 'o'], [8, { p: 'knbSelfHit', gh: 0.95, sq: 0.92 }, 'snap'], [13, { p: 'knbSelfHit', sq: 1 }], [17, { p: 'knbSelfOver', gh: 0.2 }, 'o'], [23, { p: 'knbReady', aux: 0.2 }, 'sine'], [30, 'ready', 'sine']],
    vel: [[0, 0], [8, 40], [12, 0]],
    hits: [{ f: 8, n: 5, box: [-130, -200, 290, 200], dmg: 32, stun: 22, bstun: 13, kb: [380, 0], akb: [340, -260], stop: 7, h: 'mid', fx: 'knbWave', sfx: 'knbDeep', big: 1, chip: 3 }],
    script(M, F, O, f) {
      if (f === 8) {
        knbGain(M, F, KNB_SD_GAIN, 'sd');
        emit(M, 'knbTollSelfEv', F, { vib: Math.round(F.knbVib) });
      }
      void O;
    },
    ev: [[8, 'knbSelfTollFx']],
    cancel: ['X'], cw: [8, 22],
  },
  SU: {
    name: 'Jugo Ascendente', s: 4, a: 14, r: 16, special: true, landEnds: true, landLag: 10,
    desc: 'Anti-aéreo erguendo um pilar acústico de campanário (invulnerável nos quadros 1 a 6, 56 de dano). Em Sino Dobrado dispara 2º harmônico.',
    anim: [[0, 'ready'], [3, { p: 'knbYokeW', gh: 0.35 }, 'o'], [4, { p: 'knbYokeUp', gh: 1 }, 'snap'], [14, { p: 'knbYokeUp', gh: 0.7 }], [23, { p: 'knbFall', gh: 0 }, 'o'], [34, 'knbFall']],
    inv: [1, 6],
    impulse: [[4, -1380, 90]],
    hits: [{ f: 4, n: 10, box: [-50, -230, 210, 230], dmg: 56, stun: 30, bstun: 15, kb: [90, -920], akb: [100, -960], stop: 8, h: 'mid', fx: 'knbHeavy', sfx: 'knbBell', big: 1, chip: 4 }],
    script(M, F, O, f) {
      if (f === 10 && F.knbEchoMv === 'SU') spawnProjectile(M, F, O, 'knbEcho', { kind: 'SU' });
    },
    ev: [[4, 'knbYokeUpFx']],
    cancel: ['X'], cw: [8, 26],
  },
  SB: {
    name: 'Mão no Bronze', s: 6, a: 5, r: 19, special: true, cd: 180,
    desc: 'Exige 20+ de Vibração (cd 180). Sela o sino com palma dourada e armadura, curando até +50 de vida e soltando pulso defensivo (24).',
    anim: [[0, 'ready'], [3, { p: 'knbMuteW', sq: 0.95 }, 'o'], [6, { p: 'knbMuteHold', gh: 0.65, sq: 0.91 }, 'snap'], [14, { p: 'knbMuteHold', sq: 1 }, 'o'], [22, 'knbMuteW', 'o'], [30, 'ready', 'sine']],
    armor: [1, 18],
    hits: [{ f: 6, n: 5, box: [-100, -195, 250, 195], dmg: 24, stun: 20, bstun: 12, kb: [520, 0], akb: [460, -220], stop: 6, h: 'mid', fx: 'knbWave', sfx: 'knbMute', chip: 2 }],
    ev: [[6, 'knbMuteWaveFx']],
    cancel: ['X'], cw: [8, 22],
  },
  JS: {
    name: 'Dobrar do Alto', s: 7, a: 5, r: 14, air: true, special: true, landLag: 7,
    desc: 'No ar, toca o bronze e dispara um anel sonoro diagonal (36 de dano). Em Sino Dobrado um segundo harmônico segue na mesma trajetória.',
    anim: [[0, 'knbFall'], [4, { p: 'knbAirBellW', gh: 0.35 }, 'o'], [7, { p: 'knbAirBell', gh: 0.85 }, 'snap'], [12, 'knbAirBell'], [17, { p: 'knbAirBellOver', gh: 0.2 }, 'o'], [26, { p: 'knbFall', gh: 0 }, 'sine']],
    impulse: [[7, -260, -110]],
    proj: [[7, 'knbAirRing']],
    script(M, F, O, f) {
      if (f === 7) { F.knbJsX = F.x + F.face * 48; F.knbJsY = F.y - 84; }
      if (f === 11 && F.knbEchoMv === 'JS') spawnProjectile(M, F, O, 'knbEcho', { kind: 'JS' });
    },
    ev: [[7, 'knbAirRingFx']],
  },
  JSD: {
    name: 'Queda do Sino', s: 8, a: 18, r: 12, air: true, special: true, landEnds: true, landLag: 7,
    desc: 'Uma campânula gigante de bronze envolve Kane na queda (58 de dano, quica o rival no chão e impulsiona Kane de volta ao ar no impacto).',
    anim: [[0, 'knbFall'], [4, { p: 'knbBellDropW', gh: 0.35 }, 'o'], [8, { p: 'knbBellDrop', gh: 1 }, 'snap'], [26, { p: 'knbBellDrop', gh: 0.6 }], [38, { p: 'knbFall', gh: 0 }, 'sine']],
    impulse: [[8, 1620, 120]],
    hitBounce: [190, 740],
    hits: [{ f: 8, n: 18, box: [-75, -150, 185, 165], dmg: 58, stun: 25, bstun: 15, kb: [240, -280], akb: [200, 820], gb: true, stop: 9, h: 'high', fx: 'knbHeavy', sfx: 'knbDeep', big: 1, chip: 4 }],
    ev: [[8, 'knbDropStartFx']],
    onLand(M, F) {
      F.vy = -720; F.y = -1; F.vx = F.face * 110;
      F.jumps = Math.max(1, statsOf(F).maxJumps - 1);
      go(F, 'air', 'jump2');
      emit(M, 'mvfx', F, { name: 'knbBellCrashFx', o: { r: 95 }, mv: 'JSD' });
    },
  },
  X: {
    name: 'Meia-Noite na Fundição', super: true, special: true, freeze: 20,
    desc: 'Um sino Bonshō colossal prende o rival para duas toras de santuário e a 108ª badalada do alto (276 base + até +30 pela Vibração).',
    s: 17, a: 8, r: 24,
    anim: [[0, 'ready'], [5, { p: 'knbRamW', gh: 0.4, glow: 0.8 }, 'o'], [12, { p: 'knbCrouch', gh: 0.7, glow: 1 }, 'o'], [17, { p: 'knbRam', gh: 1, glow: 1 }, 'snap'], [25, { p: 'knbRam', gh: 0.7 }], [36, { p: 'knbBrake', gh: 0 }, 'o'], [49, 'ready', 'sine']],
    script(M, F, O, f) {
      if (f < 8) F.vx = 0;
      else if (f <= 24) chaseTo(F, O, 52, 1380);
      else F.vx *= 0.8;
    },
    hits: [{ f: 17, n: 8, seg: [KNB_RAM, KNB_BODY], pad: 28, dmg: KNB_X_OPEN, noScale: true, stun: 40, bstun: 26, kb: [60, -180], stop: 10, h: 'mid', fx: 'knbHeavy', sfx: 'knbRam', chip: 24, g: 60, big: 2, cine: 'knbBell' }],
    ev: [[2, 'knbXCallFx'], [9, 'knbStepDust'], [17, 'knbRamFx']],
  },
});

// ---------- projéteis acústicos ----------
PROJ.knbRing = {
  life: 36, hits: 1, w: 68, h: 112, noReflect: false,
  hit: { dmg: 38, stun: 22, bstun: 12, kb: [260, 0], akb: [240, -280], stop: 6, h: 'mid', fx: 'knbWave', sfx: 'knbBell', chip: 3 },
  init(M, P, F) {
    P.x0 = F.x + F.face * 58; P.y0 = F.y - 104;
    P.x = P.x0; P.y = P.y0; P.face = F.face;
    P.vx = F.face * KNB_RING_V; P.vy = 0;
    void M;
  },
  step(M, P) {
    P.x += P.vx * DT;
    if (Math.abs(P.x - P.x0) >= KNB_RING_RANGE) killProj(M, P, 'range');
  },
};

// SN carregado até o limite (chargeLv === 2): Mandala Acústica Real dourada/verdigris que acerta 2 vezes!
PROJ.knbGrandRing = {
  life: 52, hits: 2, rehit: 5, pierce: true, w: 124, h: 162, noReflect: false,
  hit: { dmg: 32, stun: 25, bstun: 15, kb: [220, 0], akb: [220, -280], stop: 6, h: 'mid', fx: 'knbChargedHit', sfx: 'knbDeep', big: 1, chip: 4, g: 34 },
  init(M, P, F) {
    P.x0 = F.x + F.face * 64; P.y0 = F.y - 108;
    P.x = P.x0; P.y = P.y0; P.face = F.face;
    P.vx = F.face * KNB_GRAND_RING_V; P.vy = 0;
    void M;
  },
  step(M, P) {
    P.x += P.vx * DT;
    if (Math.abs(P.x - P.x0) >= KNB_GRAND_RING_RANGE) killProj(M, P, 'range');
  },
};

PROJ.knbAirRing = {
  life: 34, hits: 1, w: 66, h: 86, noReflect: false,
  hit: { dmg: 36, stun: 21, bstun: 12, kb: [240, -140], akb: [240, -260], stop: 6, h: 'mid', fx: 'knbWave', sfx: 'knbBell', chip: 3 },
  init(M, P, F) {
    P.x = F.x + F.face * 48; P.y = F.y - 84; P.face = F.face;
    P.vx = F.face * 760; P.vy = 660;
    void M;
  },
  step(M, P) {
    P.x += P.vx * DT; P.y += P.vy * DT;
    if (P.y >= -6) {
      emit(M, 'knbRingGround', M.fighters[P.owner], { px: P.x });
      killProj(M, P, 'ground');
    }
  },
};

// Segundo Harmônico do Sino Dobrado (SN, SF, SU, JS): sempre 18 de dano logo atrás do golpe principal
PROJ.knbEcho = {
  life: 32, hits: 1, w: 84, h: 124, noReflect: false, noClash: true,
  hit: { dmg: KNB_ECHO_DMG, noScale: true, stun: 24, bstun: 10, kb: [280, -160], akb: [260, -300], stop: 5, h: 'mid', fx: 'knbEchoHit', sfx: 'knbEcho', chip: 2 },
  init(M, P, F, O, cfg) {
    const kind = (cfg && cfg.kind) || 'SN';
    P.kind = kind; P.face = F.face;
    if (kind === 'SU') {
      P.x = F.x + F.face * 44; P.y = F.y - 90;
      P.vx = F.face * 90; P.vy = -820; P.w = 136; P.h = 140; P.life = 22;
    } else if (kind === 'JS') {
      P.x = (F.knbJsX ?? F.x + F.face * 48) + F.face * 12; P.y = F.knbJsY ?? F.y - 84;
      P.vx = F.face * 880; P.vy = 620; P.w = 88; P.h = 108; P.life = 30;
    } else if (kind === 'SF') {
      P.x = F.x + F.face * 95; P.y = F.y - 102;
      P.vx = F.face * 1180; P.vy = 0; P.w = 128; P.h = 156; P.life = 26;
    } else {
      P.x = F.x + F.face * 54; P.y = F.y - 104;
      P.vx = F.face * KNB_RING_V; P.vy = 0; P.w = 78; P.h = 122; P.life = 34;
    }
    P.x0 = P.x;
    void M; void O;
  },
  step(M, P) {
    P.x += P.vx * DT; P.y += P.vy * DT;
    if (P.kind === 'SN' && Math.abs(P.x - P.x0) >= KNB_RING_RANGE) { killProj(M, P, 'range'); return; }
    if (P.kind === 'JS' && P.y >= -6) {
      emit(M, 'knbRingGround', M.fighters[P.owner], { px: P.x, gold: 1 });
      killProj(M, P, 'ground');
    }
  },
  box(P) { return [P.x - P.w / 2, P.y - P.h / 2, P.w, P.h]; },
};

// ---------- cinemática em 3 atos: Meia-Noite na Fundição ----------
KNB_DEF.anims['cine.knbBell'] = {
  k: [
    // Ato 1: invoca as correntes e o sino colossal ancestral
    [0, { p: 'knbRam', gh: 0.8, glow: 1 }],
    [16, { p: 'knbHoist', gh: 0.4, glow: 0.9 }, 'o'],
    [40, { p: 'knbPlant', glow: 1 }, 'snap'],
    // Ato 2: 1ª badalada da esquerda com o 1º Shumoku suspenso
    [66, { p: 'knbXWind', glow: 0.9 }, 'o'],
    [84, { p: 'knbXStrike', gh: 1, glow: 1 }, 'snap'],
    [100, { p: 'knbTollOver', glow: 0.7 }, 'o'],
    // Salto largo para a direita e 2ª badalada com o 2º Shumoku suspenso
    [114, { p: 'knbApex', turn: 0.5, gh: 0.8, glow: 0.9 }, 'o'],
    [122, { p: 'knbXWind', turn: 1, glow: 0.95 }, 'o'],
    [136, { p: 'knbXStrike', turn: 1, gh: 1, glow: 1 }, 'snap'],
    [152, { p: 'knbTollOver', turn: 1, glow: 0.8 }, 'o'],
    // Ato 3 (A 108ª Badalada): salta acima das nuvens sobre o ryūzu do sino colossal e crava de cima para baixo!
    [182, { p: 'knbCrouch', turn: 2, glow: 1 }, 'o'],
    [206, { p: 'knbXSkyRaise', turn: 2, gh: 0.9, glow: 1 }, 'o'],
    [224, { p: 'knbXSkyRaise', turn: 2, sq: 1.06, gh: 1, glow: 1 }, 'sine'],
    [KNB_X_FINAL, { p: 'knbXCrownSlam', turn: 2, gh: 1, glow: 1, sq: 0.9 }, 'snap'],
    [254, { p: 'knbQuake', turn: 2, sq: 0.94, glow: 0.9 }, 'o'],
    [282, { p: 'knbSalute', turn: 2, glow: 0.6 }, 'sine'],
    [KNB_X_LEN, { p: 'ready', turn: 2, glow: 0 }, 'sine'],
  ],
  blend: 2,
};

CINE.knbBell = {
  len: KNB_X_LEN, aAnim: 'cine.knbBell',
  vAnim: [[0, 'cineHit'], [36, 'knbDeafened'], [84, 'knbDeafened'], [136, 'knbDeafened'], [KNB_X_FINAL - 4, 'airHit']],
  setup(M, A, D) {
    knbInit(M, A);
    A.knbXVib = Math.round(clamp(A.knbVib || 0, 0, KNB_MAX));
    const f = A.face, lim = ARENA.half - ARENA.wallPad - 60;
    const vx = clamp(D.x, -lim + 240, lim - 240);
    emit(M, 'knbXSetup', A, { target: D.slot, cx: vx, side: f, vib: A.knbXVib });
    return {
      a: [
        [0, A.x, 0], [18, vx - f * 195, 0, 'o'], [66, vx - f * 220, 0, 'sine'],
        [84, vx - f * 142, 0, 'snap'], [102, vx - f * 175, 0, 'o'],
        // Salto por cima para o outro lado do sino colossal
        [114, vx, -145, 'o'], [124, vx + f * 215, 0, 'o'],
        [136, vx + f * 142, 0, 'snap'], [156, vx + f * 180, 0, 'o'],
        // Ato 3: recua, salta acima das nuvens sobre o topo (ryūzu) do sino colossal e crava verticalmente!
        [182, vx - f * 225, 0, 'io'], [212, vx - f * 18, -338, 'o'], [224, vx - f * 12, -352, 'sine'],
        [KNB_X_FINAL, vx - f * 32, -235, 'i2'], [254, vx - f * 138, 0, 'o'], [KNB_X_LEN, vx - f * 150, 0, 'sine'],
      ],
      v: [
        [0, D.x, D.y], [20, vx, 0, 'o'],
        // Preso dentro da campânula colossal: estremece a cada badalada
        [84, vx + f * 22, -16, 'snap'], [98, vx, 0, 'o'],
        [136, vx - f * 22, -20, 'snap'], [152, vx, 0, 'o'],
        [KNB_X_FINAL - 1, vx, -24, 'sine'],
      ],
    };
  },
  events: [
    [6, 'knbXCast'],
    [36, 'knbXDrop'],
    [38, 'dmg', { dmg: KNB_X_DROP_DMG, fx: 'knbHeavy', sfx: 'knbXDrop', big: 1 }],
    [70, 'knbXSwing'],
    [84, 'knbXToll1'],
    [84, 'dmg', { dmg: KNB_X_TOLL1, fx: 'knbWave', sfx: 'knbXToll', big: 1 }],
    [122, 'knbXSwing'],
    [136, 'knbXToll2'],
    [136, 'dmg', { dmg: KNB_X_TOLL2, fx: 'knbWave', sfx: 'knbXToll', big: 1 }],
    [206, 'knbXSkyLeap'],
    [KNB_X_FINAL - 4, 'knbXToll3'],
    [KNB_X_FINAL + 2, 'knbXShatter'],
    [288, 'knbXEnd'],
  ],
  step(M, A, D, f) {
    if (f === KNB_X_FINAL - 1 && A.knbXVib > 0 && D.hp > 1) {
      const extra = Math.round(30 * clamp(A.knbXVib / 100, 0, 1));
      if (extra > 0) {
        D.hp = Math.max(1, D.hp - extra);
        D.comboDmg += extra;
        emit(M, 'knbXBonusDmg', A, { target: D.slot, dmg: extra, vib: A.knbXVib });
      }
    }
    if (f === KNB_X_LEN - 2) {
      A.knbVib = 0; A.knbIdleT = 0; A.knbHp = A.hp; A.knbXVib = 0;
    }
  },
  final: {
    f: KNB_X_FINAL,
    hit: { dmg: KNB_X_FINAL_DMG, stun: 44, kb: [780, -640], akb: [780, -720], gb: true, stop: 22, h: 'mid', fx: 'knbXFinalHit', sfx: 'knbXCrack', big: 2 },
  },
  cam: [
    [0, 'mid', 1.05], [24, 'victim', 0.84], [38, 'victim', 0.96], [84, 'victim', 1.02],
    [136, 'victim', 1.04], [208, 'mid', 0.78], [KNB_X_FINAL, 'victim', 1.24], [268, 'mid', 0.92], [KNB_X_LEN, 'mid', 1.0],
  ],
};

// ---------- IA ----------
function knbAiHook(AI, M, F, O, dist) {
  if (F.knbRound !== M.round || !aiFree(F)) return undefined;
  const R = () => aiRand(AI);
  if (F.meter >= 100 && dist < 250 && R() < 0.06) return IN.SUPER;
  if (O.y < -90 && O.vy < 300 && dist < 210 && R() < 0.15) return aiPress(AI, F, 'SU');
  if (F.knbVib >= KNB_MUTE_MIN && !(F.cd.SB > 0)) {
    const missing = F.hpMax - F.hp;
    if (missing >= 45 && F.knbVib >= 36 && (dist > 140 || O.st === 'down') && R() < 0.14) return aiPress(AI, F, 'SB');
    if (missing >= 16 && dist < 150 && R() < 0.05) return aiPress(AI, F, 'SB');
  }
  if (F.knbVib < 42 && !(F.cd.SD > 0) && dist > 95 && dist < 240 && R() < 0.06) return aiPress(AI, F, 'SD');
  if (F.knbVib >= KNB_DOUBLE_AT) {
    if (dist > 220 && dist < 480 && R() < 0.08) return aiPress(AI, F, 'SN');
    if (dist > 140 && dist < 350 && R() < 0.08) return aiPress(AI, F, 'SF');
  }
  if (F.knbVib >= KNB_RES_AT && dist < 170 && R() < 0.05) return aiPress(AI, F, dist > 125 ? 'HF' : 'H');
  if (dist > 250 && dist < 470 && R() < 0.035) return aiPress(AI, F, 'SN');
  if (dist > 160 && dist < 250 && R() < 0.03) return aiPress(AI, F, 'HB');
  return undefined;
}

AI_PLUS.kane = {
  plan: 'grappler', range: 145, keep: 185,
  poke: ['L1', 'LF', 'LD', 'K', 'KD', 'KF'],
  far: ['SN', 'SF'],
  mid: ['SF', 'HF', 'HB', 'SN', 'SD'],
  approach: ['SF', 'HF', 'LF', 'KF'],
  antiAir: ['SU', 'HU', 'LU', 'KU'],
  combos: [
    ['L1', 'L2', 'LC'], ['LF', 'LF2', 'LCF'], ['LD', 'LD2', 'LCD'], ['LU', 'LU2', 'LCU'], ['LB', 'LB2', 'LCB'],
    ['K', 'K2', 'KC'], ['KF', 'KF2', 'KCF'], ['KD', 'KD2', 'KCD'], ['KU', 'KU2', 'KCU'], ['KB', 'KB2', 'KCB'],
    ['L1', 'L2', 'H'], ['L1', 'L2', 'SF'], ['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH'], ['K', 'HF'], ['HD'], ['HB'],
  ],
  punish: [['L1', 'L2', 'LC'], ['K', 'K2', 'KC'], ['H'], ['HF'], ['L1', 'L2', 'SF'], ['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH']],
  aiHook: knbAiHook,
};
