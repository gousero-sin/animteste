// Punhos de Lava — golpes por direção, combo fluido e locomoção de peso-pesado: o pulo é um
// foguete (soca o chão e explode para cima), o pulo duplo explode sob os pés, o pouso é de
// super-herói (joelho e punho no chão, cratera), o dash é de magma e a mão queima a parede.
'use strict';

Object.assign(CHAR_DEFS.lava.poses, lvFitLib({
  // ---- locomoção ----
  // o foguete: soca o chão agachado, a lava explode e ele sobe com a manopla da frente apontando o céu
  lvPunchDown: { hip: [2, -44], ln: 52, hd: 14, hF: [36, 56], hB: [-28, 18], fF: [42, 0], fB: [-50, 0], glow: 1 },
  lvRocket: { hip: [0, -94], ln: -6, hd: -16, hF: [30, -56], hB: [-24, 26], fF: [10, -22], fB: [-18, -6], glow: 0.9 },
  lvRise: { hip: [0, -92], ln: 6, hd: -6, hF: [40, -18], hB: [-30, -4], fF: [22, -34], fB: [-16, -14], glow: 0.5 },
  // caindo pesado: as manoplas descem e abrem, as pernas se armam para o baque
  lvFall: { hip: [0, -90], ln: 12, hd: 10, hF: [40, 14], hB: [-30, 20], fF: [24, -26], fB: [-20, -10], glow: 0.4 },
  lvBlast: { hip: [0, -96], ln: -4, hd: -12, hF: [40, -36], hB: [-38, -30], fF: [14, 6], fB: [-16, 6], glow: 1 },
  // pouso de super-herói: joelho e punho no chão
  lvHeroLand: { hip: [0, -40], ln: 44, hd: 18, hF: [44, 56], hB: [-34, 10], fF: [44, 0], fB: [-56, 0], glow: 1 },
  // arrancada de touro: ombro na frente, antebraço de escudo
  lvCharge: { hip: [16, -62], ln: 42, hd: -6, hF: [24, 24], hB: [-30, 20], fF: [52, 0], fB: [-58, -4], glow: 1 },
  lvAirDash: { hip: [0, -88], ln: 48, hd: -16, hF: [30, 20], hB: [-44, 18], fF: [-22, -24], fB: [-48, -14], glow: 1 },
  lvAirDashB: { hip: [0, -88], ln: -20, hd: 10, hF: [50, -6], hB: [40, 10], fF: [30, -20], fB: [-6, -36], glow: 1 },
  lvWall: { hip: [-14, -80], ln: -10, hd: 8, hF: [36, -10], hB: [-44, -34], fF: [12, -30], fB: [-30, -8], glow: 0.8 },
  lvWallPush: { hip: [8, -88], ln: 28, hd: -10, hF: [50, -20], hB: [-50, -6], fF: [16, -44], fB: [-44, -10], glow: 1 },
  // recuo pesado: um saltinho baixo, sem tirar as manoplas da frente
  hopBack: { hip: [-12, -72], ln: -10, hd: 10, hF: [40, 6], hB: [20, 20], fF: [30, -10], fB: [-34, -6] },
  skid: { hip: [-16, -58], ln: -6, hd: 10, hF: [46, 10], hB: [-30, 16], fF: [60, 0], fB: [-36, 0] },
  // ---- golpes ----
  lvLowPunch: { hip: [10, -46], ln: 38, hd: 10, hF: [58, 30], hB: [18, 18], fF: [58, 0], fB: [-50, 0], glow: 0.6 },
  // esquiva: joga o peso na perna de trás e tira a cabeça
  lvSway: { hip: [-22, -64], ln: -24, hd: -6, hF: [34, -12], hB: [20, 6], fF: [44, 0], fB: [-48, 0] },
  lvHook: { hip: [16, -64], ln: 24, hd: 10, hF: [56, -20], hB: [22, 16], fF: [58, 0], fB: [-42, 0], glow: 0.8 },
  lvBackFist: { hip: [-6, -72], ln: -12, hd: -4, hF: [30, 8], hB: [-60, -14], fF: [30, 0], fB: [-46, 0], glow: 1 },
  lvSpinWind: { hip: [-8, -66], ln: 10, hd: 8, hF: [30, 0], hB: [18, 10], fF: [40, 0], fB: [-42, 0], glow: 0.8 },
  // pisão frontal: o corpo recua e a sola empurra como um aríete
  lvFrontKick: { hip: [-8, -82], ln: -20, hd: 10, hF: [36, -4], hB: [-26, 8], fF: [94, -50], fB: [-14, 0], glow: 0.5 },
  lvKneeUp: { hip: [12, -96], ln: -10, hd: -6, hF: [44, -24], hB: [24, -8], fF: [48, -54], fB: [-10, -4], glow: 1 },
  lvMuleKick: { hip: [10, -80], ln: 40, hd: 14, hF: [24, 34], hB: [16, 38], fF: [24, 0], fB: [-96, -42], glow: 0.6 },
  lvAirHammer: { hip: [0, -88], ln: 34, hd: 14, hF: [50, 36], hB: [42, 40], fF: [18, -36], fB: [-16, -18], glow: 1 },
  lvSkyHammer: { hip: [0, -88], ln: 52, hd: 20, hF: [54, 40], hB: [46, 46], fF: [-16, -44], fB: [-36, -30], glow: 1 },
  lvDiveStomp: { hip: [0, -88], ln: -28, hd: 12, hF: [34, -30], hB: [-26, -34], fF: [40, 40], fB: [-16, -36], glow: 0.6 },
  lvBlastPalm: { hip: [10, -62], ln: 28, hd: 6, hF: [58, 10], hB: [52, 22], fF: [54, 0], fB: [-50, 0], glow: 1 },
  lvThrowDown: { hip: [0, -88], ln: 30, hd: 16, hF: [56, 36], hB: [-34, -24], fF: [24, -36], fB: [-12, -16], glow: 1 },
  // queda vulcânica: joelhos juntos para baixo e as manoplas no alto, prontas para socar a terra
  lvMeteorFall: { hip: [0, -96], ln: 8, hd: 14, hF: [24, -50], hB: [-20, -48], fF: [12, -6], fB: [-12, -4], glow: 1 },
  // marreta dupla no chão (Chão em Brasa): as duas manoplas juntas
  lvDoubleHammer: { hip: [4, -40], ln: 64, hd: 18, hF: [44, 52], hB: [36, 56], fF: [46, 0], fB: [-54, 0], glow: 1 },
  // arremesso: o corpo inteiro empurra o oponente para a frente
  lvHurl: { hip: [18, -58], ln: 40, hd: 6, hF: [56, -10], hB: [50, 0], fF: [66, 0], fB: [-50, 0], glow: 1 },
}));

Object.assign(CHAR_DEFS.lava.anims, {
  // foguete: soca o chão, a lava explode e o lança para cima
  prejump: { k: [[0, 'ready'], [3, { p: 'upperWind', glow: 1 }, 'o'], [6, 'lvPunchDown', 'snap']], blend: 2 },
  jump: { k: [[0, 'lvPunchDown'], [3, { p: 'lvRocket', gh: 0.6 }, 'o'], [14, { p: 'lvRocket', gh: 0.2 }], [24, { p: 'lvRise', gh: 0 }, 'sine']], blend: 1 },
  jumpB: { k: [[0, 'lvPunchDown'], [3, { p: 'lvRocket', ln: -20, gh: 0.6 }, 'o'], [14, { p: 'lvRocket', ln: -12, gh: 0.2 }], [24, { p: 'lvRise', gh: 0 }, 'sine']], blend: 1 },
  fall: { k: [[0, 'lvRise'], [12, 'lvFall', 'sine']], blend: 5 },
  // pulo duplo: explosão sob os pés
  jump2: { k: [[0, { p: 'tuck', glow: 1 }], [3, { p: 'lvBlast', gh: 0.6 }, 'snap'], [12, { p: 'lvBlast', gh: 0.2 }], [22, { p: 'lvRise', gh: 0 }, 'sine']], blend: 1 },
  jump2b: { k: [[0, { p: 'tuck', glow: 1 }], [3, { p: 'lvBlast', ln: -16, gh: 0.6 }, 'snap'], [12, { p: 'lvBlast', ln: -10 }], [22, { p: 'lvRise', gh: 0 }, 'sine']], blend: 1 },
  // pouso de super-herói: joelho e punho no chão
  land: { k: [[0, { p: 'lvHeroLand', sq: 0.84 }], [4, { p: 'lvHeroLand', sq: 0.98 }, 'o'], [12, { p: 'lvHeroLand', glow: 0.6 }], [18, 'ready', 'sine']], blend: 1 },
  dash: { k: [[0, 'ready'], [3, { p: 'lvCharge', gh: 1 }, 'o'], [11, { p: 'lvCharge', gh: 0.8 }], [16, { p: 'ready', gh: 0 }, 'sine']], blend: 2 },
  airdash: { k: [[0, { p: 'lvAirDash', gh: 1 }], [3, { p: 'lvAirDash', ln: 56 }, 'o'], [11, { gh: 0.6 }], [17, { p: 'lvFall', gh: 0 }, 'sine']], blend: 1 },
  airdashB: { k: [[0, { p: 'lvAirDashB', gh: 0.9 }], [3, { p: 'lvAirDashB', ln: -26 }, 'o'], [11, { gh: 0.5 }], [17, { p: 'lvFall', gh: 0 }, 'sine']], blend: 1 },
  wallSlide: { k: [[0, { p: 'lvWall', sq: 0.94 }], [4, { p: 'lvWall', sq: 1 }, 'o'], [30, { p: 'lvWall', hd: 12, hip: [-14, -76] }, 'sine']], blend: 2 },
  wallJump: { k: [[0, 'lvWall'], [3, { p: 'lvWallPush' }, 'snap'], [8, { p: 'tuck', rot: 120 }, 'o'], [16, { p: 'tuck', rot: 300 }], [24, { p: 'lvRise', rot: 360 }, 'sine']], blend: 1 },
});

// respiração pesada: os ombros sobem e descem e as manoplas pulsam
CHAR_DEFS.lava.look.idleFn = (out, t) => {
  const b = Math.sin(t * 2.2);
  out[PX['hip.1']] += b * 2.5;
  out[PX['hF.1']] += Math.sin(t * 2.2 - 0.6) * 3.4;
  out[PX['hB.1']] += Math.sin(t * 2.2 - 0.9) * 3;
  out[PX.ln] += b * 1.6;
  out[PX.hd] -= b * 1.2;
  out[PX.glow] = 0.3 + 0.25 * (0.5 + 0.5 * Math.sin(t * 3.1));
};
// passada pesada: lê o pé que está no ar (o plantador de pés da vista) e põe o peso nele — o corpo sobe sobre a perna
// de apoio, os ombros jogam o passo para a frente, as manoplas balançam ao contrário e, quando o pé planta, o quadril
// afunda. Só desenho: a simulação não passa por aqui.
function lvStepPhase(view) {
  const pl = view && view.planter;
  let k = 0, side = 0;
  if (pl && pl.feet) pl.feet.forEach((ft, i) => { if (ft.sw) { const s = Math.sin(Math.PI * ft.sw.u); if (s > k) { k = s; side = i ? -1 : 1; } } });
  return [k, side];
}
CHAR_DEFS.lava.look.gait = {
  walk: {
    D: 112, lift: 16, bob: 4.2,
    fn: (out, ph, dir, view) => {
      const [k, side] = lvStepPhase(view);
      out[PX['hip.1']] += 2.5 - 5 * k;
      out[PX.ln] += 4 * k * dir;
      out[PX.hd] -= 2 * k;
      out[PX['hF.0']] += 6 * k * side; out[PX['hB.0']] -= 6 * k * side;
      out[PX['hF.1']] -= 3 * k;
    },
  },
  run: {
    D: 240, lift: 32, bob: 7.5,
    fn: (out, ph, dir, view) => {
      const [k, side] = lvStepPhase(view);
      out[PX.ln] += 6;
      out[PX.glow] = 0.9;
      out[PX['hip.1']] += 3 - 6 * k;
      out[PX['hF.0']] += 16 * k * side; out[PX['hF.1']] -= 8 * k * Math.max(0, side);
      out[PX['hB.0']] -= 16 * k * side; out[PX['hB.1']] -= 8 * k * Math.max(0, -side);
    },
  },
};

const LV_F = ['eF', 'hF'], LV_B = ['eB', 'hB'];

Object.assign(MOVES.lava, {
  LF: {
    name: 'Jab Avançado', s: 7, a: 3, r: 14,
    anim: [[0, 'ready'], [4, 'jabWind', 'o'], [7, { p: 'jab', hip: [22, -62], gh: 0.5 }, 'snap'], [10, { p: 'jab', hip: [24, -62], ln: 28, gh: 0.2 }], [17, { p: 'jab', hip: [14, -64], hF: [42, 16], gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [4, 500], [8, 120], [11, 0]],
    hits: [{ f: 7, n: 3, seg: LV_F, pad: 24, dmg: 46, stun: 19, bstun: 11, kb: [240, 0], stop: 5, h: 'high', fx: 'fire', sfx: 'L' }],
  },
  LU: {
    name: 'Gancho Curto', s: 6, a: 4, r: 16,
    anim: [[0, 'ready'], [3, { p: 'upperWind', hip: [-12, -50], ln: 34 }, 'o'], [6, 'upperMid', 'snap'], [9, 'uppercut', 'o'], [12, 'uppercut'], [19, { p: 'uppercut', hip: [6, -72], ln: 2, hF: [30, -24] }, 'o'], [26, 'ready', 'sine']],
    hits: [{ f: 6, n: 4, seg: LV_F, pad: 24, dmg: 42, stun: 22, bstun: 11, kb: [60, -580], akb: [60, -660], stop: 5, h: 'high', fx: 'fireUp', sfx: 'L' }],
  },
  LD: {
    name: 'Soco Baixo', s: 7, a: 3, r: 14,
    anim: [[0, 'ready'], [4, { p: 'lvBodyWind', hip: [-12, -48], ln: 30, hF: [20, 30] }, 'o'], [7, 'lvLowPunch', 'snap'], [10, { p: 'lvLowPunch', hip: [12, -46] }], [16, { p: 'lvBodyWind', hip: [-2, -52] }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [4, 160], [8, 0]],
    hits: [{ f: 7, n: 3, seg: LV_F, pad: 22, dmg: 40, stun: 18, bstun: 11, kb: [170, 0], stop: 5, h: 'low', fx: 'fire', sfx: 'L' }],
  },
  LB: {
    name: 'Esquiva e Gancho', s: 9, a: 4, r: 15,
    anim: [[0, 'ready'], [4, { p: 'lvSway', hB: [-40, -6] }, 'o'], [7, { p: 'lvSway', hip: [-24, -62], ln: -28 }], [9, { p: 'lvHook', gh: 0.6 }, 'snap'], [13, { p: 'lvHook', hip: [18, -63], ln: 26, gh: 0.2 }], [20, { p: 'lvHook', hip: [8, -65], hF: [40, 16], gh: 0 }, 'o'], [28, 'ready', 'sine']],
    vel: [[0, -340], [6, -100], [8, 260], [12, 0]],
    inv: [1, 6],
    hits: [{ f: 9, n: 4, seg: LV_F, pad: 24, dmg: 50, stun: 22, bstun: 12, kb: [300, 0], stop: 5, h: 'high', fx: 'fire', sfx: 'L' }],
  },
  HD: {
    name: 'Punho Sísmico', s: 16, a: 3, r: 24, armor: [2, 16],
    anim: [[0, 'ready'], [8, { p: 'liftOver', hip: [-10, -80], ln: -26, hF: [28, -56], hB: [-20, -30], glow: 1 }, 'o'], [12, { p: 'liftOver', hip: [-12, -82], ln: -30, hF: [22, -58], hB: [-24, -26] }], [16, { p: 'groundPunch', gh: 0.5 }, 'snap'], [20, { p: 'groundPunch', gh: 0 }], [32, { p: 'groundPunch', hip: [2, -46], ln: 52 }], [43, 'ready', 'sine']],
    hits: [{ f: 16, n: 3, seg: LV_F, pad: 26, dmg: 66, stun: 22, bstun: 14, kb: [180, -300], kd: true, stop: 8, h: 'low', fx: 'fireBig', sfx: 'stomp', big: 1, g: 30 }],
    proj: [[16, 'magmaWave']],
    ev: [[16, 'groundPunch']],
  },
  HB: {
    name: 'Revés Vulcânico', s: 14, a: 5, r: 20, armor: [2, 12],
    anim: [[0, 'ready'], [6, { p: 'lvSpinWind', turn: 0.2 }, 'o'], [11, { p: 'lvSpinWind', turn: 0.7 }, 'i2'], [14, { p: 'lvBackFist', turn: 1, gh: 0.7 }, 'snap'], [19, { p: 'lvBackFist', turn: 1.15, gh: 0.3 }], [26, { p: 'ready', turn: 2, gh: 0 }, 'o'], [39, { p: 'ready', turn: 2 }]],
    vel: [[0, 0], [8, 160], [16, 60], [20, 0]],
    hits: [{ f: 14, n: 5, seg: LV_B, pad: 26, dmg: 90, stun: 26, bstun: 17, kb: [760, -260], wb: true, stop: 9, h: 'high', fx: 'fireBig', sfx: 'H', big: 1 }],
  },
  KF: {
    name: 'Pisão Frontal', s: 10, a: 5, r: 20,
    anim: [[0, 'ready'], [6, { p: 'kneeWind', hip: [-8, -78], ln: -6, hF: [36, -4], hB: [-20, 10], fF: [40, -56] }, 'o'], [10, { p: 'lvFrontKick', gh: 0.4 }, 'snap'], [15, 'lvFrontKick'], [23, { p: 'stompDown', sq: 0.95 }, 'o'], [35, 'ready', 'sine']],
    vel: [[0, 0], [6, 0], [9, 320], [13, 0]],
    hits: [{ f: 10, n: 5, seg: ['kF', 'fF'], pad: 24, dmg: 70, stun: 22, bstun: 15, kb: [640, 0], stop: 7, h: 'mid', fx: 'fire', sfx: 'K', big: 1 }],
  },
  KU: {
    name: 'Joelhada Vulcânica', s: 9, a: 5, r: 22, landEnds: true, landLag: 8,
    anim: [[0, 'ready'], [5, { p: 'upperWind', glow: 1 }, 'o'], [9, { p: 'lvKneeUp', gh: 0.5 }, 'snap'], [14, { p: 'lvKneeUp', hip: [10, -102] }], [24, 'lvFall', 'o'], [36, 'ready', 'sine']],
    vel: [[0, 0], [5, 200], [10, 0]],
    impulse: [[9, -480, 60]],
    hits: [{ f: 9, n: 5, seg: ['hip', 'kF'], pad: 28, dmg: 62, stun: 30, bstun: 14, kb: [70, -1120], akb: [70, -1060], stop: 7, h: 'mid', fx: 'fireUp', sfx: 'K', big: 1 }],
    jc: true, cw: [9, 26],
  },
  KB: {
    name: 'Coice de Magma', s: 10, a: 5, r: 20,
    anim: [[0, 'ready'], [6, { p: 'knee', turn: 0.5 }, 'i2'], [10, { p: 'lvMuleKick', turn: 1, gh: 0.5 }, 'snap'], [15, { p: 'lvMuleKick', turn: 1.12, gh: 0.2 }], [23, { p: 'ready', turn: 2, gh: 0 }, 'o'], [35, { p: 'ready', turn: 2 }]],
    hits: [{ f: 10, n: 5, seg: ['kB', 'fB'], pad: 24, dmg: 74, stun: 24, bstun: 16, kb: [660, 0], wb: true, stop: 8, h: 'mid', fx: 'fireBig', sfx: 'K', big: 1 }],
  },
  JLD: {
    name: 'Martelo Aéreo', s: 7, a: 4, r: 13, air: true, landLag: 7,
    anim: [[0, 'lvRise'], [4, { p: 'liftOver', glow: 1 }, 'o'], [7, { p: 'lvAirHammer', gh: 0.5 }, 'snap'], [11, 'lvAirHammer'], [24, 'lvFall', 'sine']],
    hits: [{ f: 7, n: 4, seg: [LV_F, LV_B], pad: 26, dmg: 50, stun: 20, kb: [140, -100], akb: [140, 520], stop: 6, h: 'high', fx: 'fire', sfx: 'L' }],
  },
  JHD: {
    name: 'Martelo do Céu', s: 10, a: 14, r: 12, air: true, landEnds: true, landLag: 12,
    anim: [[0, 'lvRise'], [7, { p: 'liftOver', glow: 1 }, 'o'], [10, { p: 'lvSkyHammer', gh: 0.8 }, 'snap'], [24, { p: 'lvSkyHammer', gh: 0.4 }], [36, 'lvFall', 'sine']],
    impulse: [[10, 1400, 540]],
    hits: [{ f: 10, n: 14, seg: [LV_F, LV_B], pad: 28, dmg: 76, stun: 24, bstun: 16, kb: [220, -300], akb: [140, 1100], gb: true, stop: 8, h: 'high', fx: 'fireBig', sfx: 'H', big: 1 }],
    onLand(M, F, O) { spawnProjectile(M, F, O, 'lavaBurst', {}); },
  },
  JKD: {
    name: 'Pisão Meteoro', s: 7, a: 16, r: 10, air: true, landEnds: true, landLag: 9,
    anim: [[0, 'lvRise'], [4, { p: 'tuck', glow: 0.8 }, 'o'], [7, { p: 'lvDiveStomp', gh: 0.6 }, 'snap'], [23, { p: 'lvDiveStomp', gh: 0.3 }], [33, 'lvFall', 'sine']],
    impulse: [[7, 1250, 640]],
    hitBounce: [220, 760],
    hits: [{ f: 7, n: 16, seg: ['kF', 'fF'], pad: 24, dmg: 56, stun: 22, bstun: 14, kb: [320, -160], akb: [260, 640], stop: 6, h: 'high', fx: 'fire', sfx: 'K' }],
  },
  // explosão na frente que o joga para trás
  SB: {
    name: 'Explosão Recuante', s: 10, a: 2, r: 22, special: true,
    anim: [[0, 'ready'], [6, { p: 'hayWind', glow: 1 }, 'o'], [10, { p: 'lvBlastPalm', gh: 0.6 }, 'snap'], [16, { p: 'lvBlastPalm', hip: [-6, -66], gh: 0.2 }], [24, { p: 'lvSway', gh: 0 }, 'o'], [34, 'ready', 'sine']],
    vel: [[0, 0], [10, -620], [18, -200], [22, 0]],
    proj: [[10, 'fireBlast']],
  },
  // bomba de magma lançada do ar em diagonal para baixo
  JS: {
    name: 'Bomba de Magma', s: 9, a: 2, r: 20, air: true, special: true, landLag: 9,
    anim: [[0, 'lvRise'], [5, { p: 'hayWind', glow: 1, fF: [20, -36], fB: [-14, -16] }, 'o'], [9, { p: 'lvThrowDown', gh: 0.4 }, 'snap'], [14, 'lvThrowDown'], [31, 'lvFall', 'sine']],
    impulse: [[9, -200, 0]],
    proj: [[9, 'magmaBomb']],
  },
  // queda vulcânica: cai reto como um meteoro e a terra explode em volta
  JSD: {
    name: 'Queda Vulcânica', s: 8, a: 14, r: 16, air: true, special: true, landEnds: true, landLag: 16, armor: [2, 22],
    anim: [[0, 'lvRise'], [5, { p: 'lvMeteorFall', glow: 1 }, 'o'], [8, { p: 'lvMeteorFall', gh: 0.8 }, 'snap'], [22, { p: 'lvMeteorFall', gh: 0.5 }], [38, 'lvFall', 'sine']],
    impulse: [[8, 1800, 0]],
    hits: [{ f: 8, n: 14, seg: [['kF', 'fF'], ['kB', 'fB']], pad: 30, dmg: 64, stun: 24, bstun: 16, kb: [120, -400], akb: [100, 1100], gb: true, stop: 8, h: 'high', fx: 'fireBig', sfx: 'H', big: 1 }],
    onLand(M, F, O) { spawnProjectile(M, F, O, 'eruptionRing', {}); },
  },
  // combo fluido: jab, direto, gancho no corpo, uppercut, marreta no chão e o soco final
  LC: {
    name: 'Martelo Vulcânico', s: 3, a: 44, r: 19, multi: true, armor: [30, 46],
    anim: [
      [0, 'ready'], [2, 'jabWind', 'o'], [4, { p: 'jab', gh: 0.5 }, 'snap'], [7, { p: 'crossWind', gh: 0.2 }, 'o'], [9, { p: 'cross', gh: 0.5 }, 'snap'],
      [12, { p: 'lvSway', ln: -10, gh: 0.2 }, 'o'], [15, { p: 'lvHook', hF: [52, -4], gh: 0.6 }, 'snap'], [18, { p: 'upperWind', gh: 0.2 }, 'o'],
      [22, { p: 'upperMid', gh: 0.7 }, 'snap'], [25, { p: 'uppercut', gh: 0.3 }, 'o'], [29, { p: 'liftOver', glow: 1, gh: 0 }, 'o'],
      [32, { p: 'slamDown', glow: 1, gh: 1 }, 'snap'], [37, { p: 'slamDown', hip: [12, -42] }], [41, { p: 'hayWind', glow: 1, gh: 0.3 }, 'o'],
      [46, { p: 'haymaker', glow: 1, gh: 1 }, 'snap'], [52, { p: 'haymaker', hip: [28, -57], ln: 38, gh: 0.3 }], [58, { p: 'haymaker', hip: [20, -57], ln: 32, hF: [4, 30], hB: [42, 26], gh: 0 }, 'o'], [66, { p: 'ready', gh: 0 }, 'sine'],
    ],
    vel: [[0, 0], [3, 140], [14, 120], [20, 80], [30, 0], [44, 200], [48, 0]],
    hits: [
      { f: 4, n: 2, seg: LV_F, pad: 24, dmg: 22, stun: 16, bstun: 10, kb: [60, 0], stop: 3, h: 'high', fx: 'fire', sfx: 'L' },
      { f: 9, n: 2, seg: LV_B, pad: 24, dmg: 24, stun: 18, bstun: 10, kb: [60, 0], stop: 4, h: 'high', fx: 'fire', sfx: 'L' },
      { f: 15, n: 3, seg: LV_F, pad: 24, dmg: 26, stun: 20, bstun: 10, kb: [70, 0], stop: 4, h: 'mid', fx: 'fire', sfx: 'H' },
      { f: 22, n: 3, seg: LV_F, pad: 26, dmg: 28, stun: 26, bstun: 12, kb: [40, -620], akb: [40, -600], stop: 5, h: 'mid', fx: 'fireUp', sfx: 'H' },
      { f: 32, n: 4, seg: [LV_F, LV_B], pad: 30, dmg: 34, stun: 30, bstun: 14, kb: [80, -200], akb: [60, 1000], gb: true, stop: 7, h: 'high', fx: 'fireBig', sfx: 'stomp', big: 1 },
      { f: 46, n: 4, seg: LV_B, pad: 30, dmg: 48, stun: 34, bstun: 16, kb: [820, -480], akb: [820, -480], wb: true, stop: 11, h: 'mid', fx: 'fireHuge', sfx: 'fireHit', big: 2 },
    ],
    ev: [[32, 'groundPunch']],
    cancel: ['X'], cw: [48, 56],
  },
});

// onda de magma correndo rasteira pelo chão
PROJ.magmaWave = {
  life: 18, hits: 1, noClash: true, noReflect: true,
  hit: { dmg: 40, stun: 22, bstun: 12, kb: [240, -460], stop: 5, h: 'low', fx: 'fireUp', sfx: 'fireHit', chip: 5, g: 18 },
  init(M, P, F) { P.x = F.x + F.face * 110; P.y = 0; P.vx = F.face * 880; },
  box(P) { return [P.x - 44, -72, 88, 72]; },
};
// explosão curta à frente (Explosão Recuante)
PROJ.fireBlast = {
  life: 10, hits: 1, noClash: true, noReflect: true,
  hit: { dmg: 46, stun: 22, bstun: 14, kb: [560, -320], stop: 6, h: 'mid', fx: 'fireBig', sfx: 'fireHit', chip: 5, big: 1 },
  init(M, P, F) { P.x = F.x + F.face * 110; P.y = F.y - 70; },
  box(P) { const r = 60 + P.t * 6; return [P.x - r, P.y - r, r * 2, r * 2]; },
  active(P) { return P.t < 6; },
};
// bomba de magma: cai em arco e explode no chão
PROJ.magmaBomb = {
  life: 60, hits: 1, w: 52, h: 52,
  hit: { dmg: 52, stun: 22, bstun: 12, kb: [240, -420], akb: [200, 600], stop: 6, h: 'high', fx: 'fireBig', sfx: 'fireHit', chip: 6 },
  init(M, P, F) { P.x = F.x + F.face * 60; P.y = F.y - 80; P.vx = F.face * 620; P.vy = 380; },
  step(M, P) {
    P.vy += 1800 * DT;
    P.x += P.vx * DT; P.y += P.vy * DT;
    if (P.y >= -8) { killProj(M, P, 'ground'); const B = spawnProjectile(M, M.fighters[P.owner], M.fighters[1 - P.owner], 'lavaBurst', {}); B.x = P.x; }
  },
};
// anel de erupção ao cair do céu
PROJ.eruptionRing = {
  life: 16, hits: 1, noClash: true, noReflect: true,
  hit: { dmg: 46, stun: 24, bstun: 14, kb: [380, -720], stop: 7, h: 'low', fx: 'fireUp', sfx: 'eruption', chip: 6, big: 1 },
  init(M, P, F) { P.x = F.x; P.y = 0; },
  box(P) { const r = 80 + P.t * 12; return [P.x - r, -120, r * 2, 120]; },
};

AI_PLUS.lava = {
  poke: ['L1', 'LF', 'LD', 'K', 'KF', 'KD'], antiAir: ['HU', 'LU', 'KU', 'SU'], mid: ['SF', 'SD', 'HF', 'KF'],
  combos: [['L1', 'L2', 'LC'], ['LF', 'L2', 'LC'], ['L1', 'L2', 'H'], ['K', 'KU'], ['LD', 'KB'], ['HB'], ['L1', 'L2', 'HU', 'J', 'JL', 'JH']],
};
