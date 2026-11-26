// Punhos de Lava — sequências de leve e de chute por direção (etapa 2 e combo fluido de cada direção).
// → socos e joelhadas que avançam como avalanche; ↓ golpes no corpo e no chão que levantam erupções;
// ↑ o foguete de magma persegue o oponente no ar e crava com martelada; ← giros que puxam, suplex e
// o pulo-foguete por cima do oponente para bater do outro lado.
'use strict';

Object.assign(CHAR_DEFS.lava.poses, lvFitLib({
  // gancho no corpo: desce o quadril, gira o tronco e enterra a manopla de trás no fígado
  lvBodyWind: { hip: [-10, -54], ln: 20, hd: 12, hF: [36, 6], hB: [-26, 18], fF: [48, 0], fB: [-50, 0], glow: 0.6 },
  lvBodyHook: { hip: [14, -52], ln: 36, hd: 10, hF: [28, 8], hB: [58, 24], fF: [58, 0], fB: [-46, 0], glow: 0.7 },
  lvRocketUpper: { hip: [6, -94], ln: -12, hd: -18, hF: [34, -54], hB: [-18, 22], fF: [16, -24], fB: [-20, -8], glow: 1 },
  lvAirCross: { hip: [0, -88], ln: 20, hd: 8, hF: [20, 16], hB: [60, -6], fF: [26, -32], fB: [-12, -16], glow: 0.8 },
  lvAirHook: { hip: [0, -88], ln: 24, hd: 8, hF: [56, -22], hB: [16, 16], fF: [20, -34], fB: [-14, -18], glow: 0.9 },
  // gancho que fisga: estica para pegar e arranca de volta com o corpo todo
  lvHookReach: { hip: [18, -64], ln: 28, hd: 6, hF: [62, -14], hB: [20, 14], fF: [62, 0], fB: [-42, 0], glow: 0.9 },
  lvHookPull: { hip: [-6, -64], ln: 4, hd: 10, hF: [30, -2], hB: [22, 16], fF: [46, 0], fB: [-52, 0], glow: 0.7 },
  // suplex: abraça, ergue com as costas e arqueia até cravar do outro lado
  lvSuplexLift: { hip: [-10, -80], ln: -30, hd: -16, hF: [12, -56], hB: [2, -52], fF: [40, 0], fB: [-36, 0], glow: 0.8 },
  lvSuplexArch: { hip: [-18, -74], ln: -58, hd: -30, hF: [-26, -50], hB: [-34, -44], fF: [42, 0], fB: [-28, 0], glow: 1 },
  // joelhada trocada de clinche: as manoplas seguram, o joelho de trás sobe
  lvKneeSwitch: { hip: [14, -86], ln: -6, hd: 6, hF: [48, -2], hB: [38, 8], fF: [-10, 0], fB: [52, -56], glow: 0.6 },
  // chute circular de peso: o tronco cai para trás para a perna subir, a manopla de trás equilibra
  lvRoundhouse: { hip: [-10, -86], ln: -32, hd: 10, hF: [26, 2], hB: [-40, 6], fF: [92, -98], fB: [-12, 0], glow: 0.8 },
  lvKneeDrive: { hip: [18, -90], ln: 14, hd: -2, hF: [-18, 22], hB: [42, -10], fF: [60, -62], fB: [-36, -10], glow: 0.8 },
  lvDropKick: { hip: [0, -80], ln: -64, hd: 24, hF: [-20, -6], hB: [-30, 4], fF: [98, -32], fB: [90, -18], glow: 0.9 },
  lvLowSweepK: { hip: [-8, -40], ln: 36, hd: 4, hF: [32, 36], hB: [-22, 44], fF: [98, -4], fB: [-26, 0], glow: 0.4 },
  lvRisingKick: { hip: [0, -90], ln: -28, hd: -10, hF: [30, -20], hB: [-34, 10], fF: [60, -112], fB: [-10, -20], glow: 1 },
  lvHeelDrop: { hip: [0, -88], ln: 26, hd: 14, hF: [22, 22], hB: [-30, 4], fF: [66, 26], fB: [-22, -42], glow: 1 },
  lvHookKick: { hip: [-6, -90], ln: -30, hd: 10, hF: [20, 0], hB: [-30, 10], fF: [10, 0], fB: [98, -82], glow: 0.6 },
}));

const LV_KNEE = ['hip', 'kF'], LV_LEG = ['kF', 'fF'], LV_LEGB = ['kB', 'fB'];
const LV_LIM = () => ARENA.half - ARENA.wallPad;

// propulsão de foguete: paira na altura do oponente (dy acima dos pés dele), a `gap` dele
function lvHover(F, O, dy, gap, ky) {
  F.vy = clamp((O.y - dy - F.y) * ky, -1500, 700);
  F.vx = clamp((O.x - F.face * gap - F.x) * 6, -560, 560);
}
// segura o oponente no alto (no estado de juggle, sem cair e sem se recuperar)
function lvHold(O, x, y) {
  if (O.st !== 'juggle') { setState(O, 'juggle'); playAnim(O, 'airHit'); }
  O.stunT = Math.max(O.stunT, O.sf + 16);
  O.x = clamp(x, -LV_LIM(), LV_LIM()); O.y = y;
  O.vx = 0; O.vy = 0;
}
// passou por cima: vira de frente para o oponente
function lvTurnTo(F, O) { const s = sgn(O.x - F.x); if (s && s !== F.face) F.face = s; }

Object.assign(MOVES.lava, {
  // → leve ×2: direto com a mão de trás, deslizando para alcançar o empurrão
  LF2: {
    name: 'Cruzado Avançado', s: 6, a: 3, r: 14,
    anim: [[0, 'jab'], [3, { p: 'crossWind', hip: [-4, -70] }, 'o'], [6, { p: 'cross', hip: [26, -66], gh: 0.6 }, 'snap'], [9, { p: 'cross', gh: 0.2 }], [15, { p: 'cross', hip: [16, -68], gh: 0 }, 'o'], [23, 'ready', 'sine']],
    vel: [[0, 0], [2, 560], [7, 160], [10, 0]],
    hits: [{ f: 6, n: 3, seg: LV_B, pad: 24, dmg: 32, stun: 21, bstun: 12, kb: [230, 0], stop: 5, h: 'mid', fx: 'fire', sfx: 'L' }],
  },
  // → leve ×3: avalanche de socos andando para a frente e o direto que explode e arremessa
  LCF: {
    name: 'Avalanche de Magma', s: 3, a: 30, r: 20, multi: true, armor: [21, 30],
    anim: [
      [0, 'ready'], [1, 'jabWind', 'o'], [3, { p: 'jab', gh: 0.5 }, 'snap'], [6, { p: 'crossWind', gh: 0.2 }, 'o'], [8, { p: 'cross', gh: 0.5 }, 'snap'],
      [11, { p: 'lvSway', ln: -6, gh: 0.2 }, 'o'], [13, { p: 'lvHook', gh: 0.6 }, 'snap'], [16, { p: 'lvBodyWind', gh: 0.2 }, 'o'], [18, { p: 'lvBodyHook', gh: 0.6 }, 'snap'],
      [21, { p: 'hayWind', glow: 1, gh: 0 }, 'o'], [26, { p: 'hayWind', hip: [-20, -72], glow: 1 }], [29, { p: 'haymaker', glow: 1, gh: 1 }, 'snap'],
      [34, { p: 'haymaker', gh: 0.3 }], [53, { p: 'ready', gh: 0 }, 'sine'],
    ],
    vel: [[0, 0], [2, 260], [20, 200], [23, 0], [28, 0], [29, 540], [33, 0]],
    hits: [
      { f: 3, n: 2, seg: LV_F, pad: 24, dmg: 20, stun: 16, bstun: 10, kb: [70, 0], stop: 3, h: 'high', fx: 'fire', sfx: 'L' },
      { f: 8, n: 2, seg: LV_B, pad: 24, dmg: 22, stun: 18, bstun: 10, kb: [70, 0], stop: 4, h: 'mid', fx: 'fire', sfx: 'L' },
      { f: 13, n: 3, seg: LV_F, pad: 24, dmg: 22, stun: 20, bstun: 10, kb: [70, 0], stop: 4, h: 'high', fx: 'fire', sfx: 'H' },
      { f: 18, n: 3, seg: LV_B, pad: 24, dmg: 24, stun: 26, bstun: 12, kb: [60, 0], stop: 5, h: 'mid', fx: 'fire', sfx: 'H' },
      { f: 29, n: 4, seg: LV_B, pad: 32, dmg: 46, stun: 34, bstun: 16, kb: [880, -260], akb: [880, -300], wb: true, stop: 10, h: 'mid', fx: 'fireHuge', sfx: 'fireHit', big: 2 },
    ],
    ev: [[29, 'lavaBlast']],
    cancel: ['X'], cw: [33, 42],
  },
  // ↓ leve ×2: gancho baixo no fígado com a mão de trás
  LD2: {
    name: 'Gancho no Fígado', s: 6, a: 3, r: 15,
    anim: [[0, 'lvLowPunch'], [3, { p: 'lvBodyWind', hip: [-18, -46], ln: -18, hF: [-10, 20] }, 'o'], [6, { p: 'lvBodyHook', gh: 0.5 }, 'snap'], [9, { p: 'lvBodyHook', gh: 0.2 }], [16, { p: 'lvBodyHook', hip: [8, -54], gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [3, 220], [7, 0]],
    hits: [{ f: 6, n: 3, seg: LV_B, pad: 24, dmg: 30, stun: 21, bstun: 12, kb: [160, 0], stop: 5, h: 'low', fx: 'fire', sfx: 'L' }],
  },
  // ↓ leve ×3: três socos no corpo e o punho no chão que levanta uma erupção sob o oponente
  LCD: {
    name: 'Erupção Rasteira', s: 4, a: 22, r: 20, multi: true, armor: [16, 24],
    anim: [
      [0, 'lvLowPunch'], [2, { p: 'lvBodyWind', gh: 0 }, 'o'], [4, { p: 'lvLowPunch', gh: 0.5 }, 'snap'], [7, { p: 'lvBodyWind', gh: 0.2 }, 'o'], [9, { p: 'lvBodyHook', gh: 0.5 }, 'snap'],
      [11, { p: 'lvBodyWind', hip: [-2, -54] }, 'o'], [12, { p: 'lvLowPunch', gh: 0.5 }, 'snap'], [16, { p: 'liftOver', hip: [-4, -76], glow: 1, gh: 0 }, 'o'],
      [22, { p: 'groundPunch', gh: 1 }, 'snap'], [30, { p: 'groundPunch', gh: 0.2 }], [46, { p: 'ready', gh: 0 }, 'sine'],
    ],
    vel: [[0, 0], [3, 140], [14, 90], [16, 0]],
    hits: [
      { f: 4, n: 2, seg: LV_F, pad: 24, dmg: 20, stun: 18, bstun: 10, kb: [50, 0], stop: 3, h: 'low', fx: 'fire', sfx: 'L' },
      { f: 9, n: 2, seg: LV_B, pad: 24, dmg: 22, stun: 20, bstun: 10, kb: [50, 0], stop: 4, h: 'low', fx: 'fire', sfx: 'L' },
      { f: 12, n: 2, seg: LV_F, pad: 24, dmg: 22, stun: 24, bstun: 12, kb: [50, 0], stop: 4, h: 'low', fx: 'fire', sfx: 'H' },
      { f: 22, n: 4, box: [0, -96, 200, 96], dmg: 48, stun: 34, bstun: 16, kb: [140, -700], akb: [140, -620], gb: true, stop: 9, h: 'low', fx: 'fireUp', sfx: 'eruption', big: 2 },
    ],
    ev: [[22, 'groundPunch'], [22, 'lavaGeyser']],
    cancel: ['X'], cw: [26, 36],
  },
  // ↑ leve ×2: soca o chão e o foguete sobe com o gancho atrás do oponente
  LU2: {
    name: 'Gancho Foguete', s: 6, a: 6, r: 18, landEnds: true, landLag: 6,
    anim: [[0, 'uppercut'], [2, { p: 'upperWind', hip: [-12, -47], ln: 42, glow: 1 }, 'o'], [4, { p: 'lvPunchDown', gh: 0.3 }, 'snap'], [6, { p: 'lvRocketUpper', gh: 0.8 }, 'snap'], [12, { p: 'lvRocketUpper', gh: 0.3 }], [20, { p: 'lvRise', gh: 0 }, 'o'], [30, 'lvFall', 'sine']],
    impulse: [[5, -900]],
    script(M, F, O, f) {
      if (f >= 2 && f <= 11) F.vx = clamp((O.x - F.face * 52 - F.x) * 12, -820, 820);
      if (f >= 5 && f <= 11) F.vy = clamp((O.y - 40 - F.y) * 7, -1500, 700);
    },
    hits: [{ f: 6, n: 6, seg: LV_F, pad: 28, dmg: 30, stun: 28, bstun: 12, kb: [40, -760], akb: [40, -820], stop: 5, h: 'high', fx: 'fireUp', sfx: 'H' }],
    ev: [[4, 'rocketPop']],
  },
  // ↑ leve ×3: no ar, jab, direto, explosão nos pés e gancho, e a martelada dupla que crava no chão
  LCU: {
    name: 'Martelada Celeste', s: 2, a: 26, r: 14, multi: true, landEnds: true, landLag: 10,
    anim: [
      [0, 'lvRise'], [2, { p: 'airJab', gh: 0.5 }, 'snap'], [5, { p: 'airJab', hF: [30, 0], gh: 0.2 }, 'o'], [7, { p: 'lvAirCross', gh: 0.5 }, 'snap'],
      [10, { p: 'lvBlast', gh: 0.3 }, 'o'], [13, { p: 'lvAirHook', gh: 0.6 }, 'snap'], [17, { p: 'liftOver', fF: [20, -30], fB: [-14, -16], glow: 1, gh: 0 }, 'o'],
      [22, { p: 'lvSkyHammer', gh: 1 }, 'snap'], [28, { p: 'lvSkyHammer', gh: 0.4 }], [42, { p: 'lvFall', gh: 0 }, 'sine'],
    ],
    impulse: [[0, -560], [10, -620]],
    script(M, F, O, f) {
      if (f <= 20) lvHover(F, O, f < 17 ? 40 : 110, 70, 6);
      else if (f === 23) F.vy = 900;
    },
    hits: [
      { f: 2, n: 3, seg: LV_F, pad: 26, dmg: 22, stun: 22, bstun: 10, kb: [50, -380], akb: [50, -420], stop: 3, h: 'high', fx: 'fire', sfx: 'L' },
      { f: 7, n: 3, seg: LV_B, pad: 26, dmg: 24, stun: 22, bstun: 10, kb: [50, -380], akb: [50, -420], stop: 4, h: 'high', fx: 'fire', sfx: 'L' },
      { f: 13, n: 3, seg: LV_F, pad: 28, dmg: 26, stun: 26, bstun: 12, kb: [40, -520], akb: [40, -560], stop: 5, h: 'high', fx: 'fireUp', sfx: 'H' },
      { f: 22, n: 5, seg: [LV_F, LV_B], pad: 32, dmg: 46, stun: 34, bstun: 16, kb: [120, -200], akb: [120, 1250], gb: true, stop: 10, h: 'high', fx: 'fireHuge', sfx: 'stomp', big: 2 },
    ],
    ev: [[10, 'rocketPop']],
    cancel: ['X'], cw: [26, 34],
  },
  // ← leve ×2: gira o corpo inteiro e o gancho de frente fisga o oponente de volta
  LB2: {
    name: 'Gancho Giratório', s: 8, a: 4, r: 16,
    anim: [[0, 'lvHook'], [3, { p: 'lvSpinWind', turn: 0.4 }, 'o'], [6, { p: 'lvSpinWind', turn: 1.2, gh: 0.5 }, 'i2'], [8, { p: 'lvHookReach', turn: 2, gh: 0.8 }, 'snap'], [12, { p: 'lvHookPull', turn: 2, gh: 0.3 }, 'o'], [20, { p: 'ready', turn: 2, gh: 0 }, 'sine'], [28, { p: 'ready', turn: 2 }]],
    vel: [[0, 0], [3, 320], [9, 100], [12, 0]],
    hits: [{ f: 8, n: 4, seg: LV_F, pad: 28, dmg: 32, stun: 26, bstun: 14, kb: [0, 0], pullTo: 62, stop: 6, h: 'high', fx: 'fire', sfx: 'H' }],
  },
  // ← leve ×3: agarra, ergue por cima da cabeça e crava do outro lado (suplex), e o soco que explode
  LCB: {
    name: 'Suplex Vulcânico', s: 3, a: 31, r: 22, multi: true, noPush: [3, 26],
    anim: [
      [0, 'ready'], [3, { p: 'grabReach', hip: [20, -66], gh: 0.4 }, 'snap'], [6, { p: 'grabReach', hip: [6, -70], gh: 0 }, 'o'],
      [10, { p: 'lvSuplexLift', gh: 0.2 }, 'o'], [15, { p: 'lvSuplexArch', gh: 0.4 }], [18, { p: 'slamDown', glow: 1, gh: 0.8 }, 'snap'],
      [24, 'slamDown'], [27, { p: 'hayWind', glow: 1, gh: 0 }, 'o'], [31, { p: 'haymaker', glow: 1, gh: 1 }, 'snap'], [36, { p: 'haymaker', gh: 0.3 }],
      [56, { p: 'ready', gh: 0 }, 'sine'],
    ],
    vel: [[0, 0], [1, 300], [4, 0]],
    script(M, F, O, f) {
      // só carrega se o agarrão pegou
      if (!(F.hitMask & 1) || O.hp <= 0 || f < 6 || f > 17) return;
      const u = (f - 5) / 12, a = Math.PI * Ease.sine(u);
      lvHold(O, F.x + F.face * Math.cos(a) * 62, -40 - Math.sin(a) * 150);
      if (f === 17) { O.y = -30; F.face = -F.face; }
    },
    hits: [
      { f: 3, n: 3, seg: [LV_F, LV_B], pad: 28, dmg: 18, stun: 40, bstun: 12, kb: [0, 0], stop: 4, h: 'mid', fx: 'hit', sfx: 'grab' },
      { f: 18, n: 4, seg: [LV_F, LV_B], pad: 32, dmg: 46, stun: 34, bstun: 16, kb: [60, -500], akb: [60, 900], gb: true, stop: 8, h: 'mid', fx: 'fireBig', sfx: 'stomp', big: 1 },
      { f: 31, n: 4, seg: LV_B, pad: 32, dmg: 54, stun: 34, bstun: 16, kb: [900, -340], akb: [900, -380], wb: true, stop: 10, h: 'mid', fx: 'fireHuge', sfx: 'fireHit', big: 2 },
    ],
    ev: [[18, 'suplexBlast'], [31, 'lavaBlast']],
    cancel: ['X'], cw: [35, 44],
  },
  // chute ×2: troca a perna e mete a segunda joelhada subindo
  K2: {
    name: 'Joelhada Dupla', s: 7, a: 4, r: 16,
    anim: [[0, 'knee'], [3, { p: 'ready', hip: [-2, -74] }, 'o'], [7, { p: 'lvKneeSwitch', gh: 0.5 }, 'snap'], [11, { p: 'lvKneeSwitch', gh: 0.2 }], [18, { p: 'stompDown', gh: 0 }, 'o'], [27, 'ready', 'sine']],
    vel: [[0, 0], [3, 300], [8, 60], [11, 0]],
    hits: [{ f: 7, n: 4, seg: ['hip', 'kB'], pad: 26, dmg: 40, stun: 22, bstun: 13, kb: [300, 0], stop: 6, h: 'mid', fx: 'hit', sfx: 'K' }],
  },
  // chute ×3: joelhada, joelhada trocada, chute frontal e o chute circular em chamas
  KC: {
    name: 'Fúria do Vulcão', s: 2, a: 27, r: 20, multi: true,
    anim: [
      [0, 'ready'], [2, { p: 'knee', gh: 0.5 }, 'snap'], [4, { p: 'ready', hip: [0, -76], gh: 0 }, 'o'], [6, { p: 'lvKneeSwitch', gh: 0.5 }, 'snap'],
      [9, { p: 'kickChamber', glow: 0.6, gh: 0 }, 'o'], [12, { p: 'lvFrontKick', gh: 0.6 }, 'snap'], [15, 'lvFrontKick'], [18, { p: 'stompDown', glow: 1, gh: 0 }, 'o'],
      [22, { p: 'lvSpinWind', glow: 1 }, 'o'], [25, { p: 'lvRoundhouse', gh: 1 }, 'snap'], [30, { p: 'lvRoundhouse', gh: 0.4 }], [38, { p: 'stompDown', gh: 0 }, 'o'], [49, 'ready', 'sine'],
    ],
    vel: [[0, 320], [3, 220], [14, 120], [16, 0], [21, 0], [24, 240], [28, 0]],
    hits: [
      { f: 2, n: 3, seg: LV_KNEE, pad: 28, dmg: 24, stun: 20, bstun: 10, kb: [60, 0], stop: 3, h: 'mid', fx: 'hit', sfx: 'K' },
      { f: 6, n: 3, seg: ['hip', 'kB'], pad: 26, dmg: 24, stun: 22, bstun: 10, kb: [60, 0], stop: 4, h: 'mid', fx: 'hit', sfx: 'K' },
      { f: 12, n: 3, seg: LV_LEG, pad: 26, dmg: 28, stun: 26, bstun: 12, kb: [110, 0], stop: 5, h: 'mid', fx: 'fire', sfx: 'K' },
      { f: 25, n: 4, seg: LV_LEG, pad: 30, dmg: 56, stun: 34, bstun: 16, kb: [900, -320], akb: [900, -360], wb: true, stop: 10, h: 'high', fx: 'fireHuge', sfx: 'K', big: 2 },
    ],
    ev: [[25, 'fireKick']],
    cancel: ['X'], cw: [29, 38],
  },
  // → chute ×2: arranca como um touro e mete a joelhada correndo
  KF2: {
    name: 'Investida do Touro', s: 8, a: 5, r: 16,
    anim: [[0, 'lvFrontKick'], [3, { p: 'lvCharge', gh: 0.8 }, 'o'], [8, { p: 'lvKneeDrive', gh: 0.8 }, 'snap'], [13, { p: 'lvKneeDrive', gh: 0.3 }], [19, { p: 'stompDown', gh: 0 }, 'o'], [29, 'ready', 'sine']],
    vel: [[0, 0], [2, 700], [8, 700], [10, 200], [13, 0]],
    script(M, F, O, f) { if (f >= 2 && f <= 8) chaseTo(F, O, 64, 1000); },
    hits: [{ f: 8, n: 5, seg: LV_KNEE, pad: 28, dmg: 42, stun: 24, bstun: 14, kb: [320, 0], stop: 6, h: 'mid', fx: 'fire', sfx: 'K', big: 1 }],
    ev: [[2, 'magmaTrail']],
  },
  // → chute ×3: joelhada correndo, chute frontal, joelhada que sobe e a voadora de dois pés em chamas
  KCF: {
    name: 'Trem de Lava', s: 3, a: 26, r: 18, multi: true, landEnds: true, landLag: 8,
    anim: [
      [0, 'ready'], [3, { p: 'lvKneeDrive', gh: 0.6 }, 'snap'], [6, { p: 'stompDown', gh: 0 }, 'o'], [9, { p: 'lvFrontKick', gh: 0.6 }, 'snap'], [12, 'lvFrontKick'],
      [14, { p: 'stompDown', glow: 1, gh: 0 }, 'o'], [16, { p: 'lvKneeUp', gh: 0.6 }, 'snap'], [19, 'lvKneeUp'], [21, { p: 'tuck', glow: 1, gh: 0 }, 'o'],
      [24, { p: 'lvDropKick', gh: 1 }, 'snap'], [30, { p: 'lvDropKick', gh: 0.4 }], [38, { p: 'lvFall', gh: 0 }, 'o'], [47, 'lvFall'],
    ],
    vel: [[0, 0], [2, 420], [12, 300], [15, 200], [20, 0], [21, 520], [30, 300], [36, 0]],
    impulse: [[21, -620]],
    hits: [
      { f: 3, n: 3, seg: LV_KNEE, pad: 26, dmg: 24, stun: 22, bstun: 10, kb: [80, 0], stop: 3, h: 'mid', fx: 'hit', sfx: 'K' },
      { f: 9, n: 3, seg: LV_LEG, pad: 26, dmg: 26, stun: 24, bstun: 10, kb: [90, 0], stop: 4, h: 'mid', fx: 'fire', sfx: 'K' },
      { f: 16, n: 3, seg: LV_KNEE, pad: 28, dmg: 26, stun: 26, bstun: 12, kb: [60, -300], akb: [60, -360], stop: 5, h: 'mid', fx: 'fireUp', sfx: 'K' },
      { f: 24, n: 5, seg: [LV_LEG, LV_LEGB], pad: 30, dmg: 58, stun: 34, bstun: 16, kb: [1000, -260], akb: [1000, -320], wb: true, stop: 10, h: 'mid', fx: 'fireHuge', sfx: 'K', big: 2 },
    ],
    ev: [[2, 'magmaTrail'], [24, 'fireKick']],
    cancel: ['X'], cw: [28, 36],
  },
  // ↓ chute ×2: rasteira rápida que pega o oponente ainda no ar depois do pisão
  KD2: {
    name: 'Rasteira de Brasa', s: 5, a: 4, r: 18,
    anim: [[0, 'stompDown'], [2, { p: 'crouch', glow: 0.6 }, 'o'], [5, { p: 'lvLowSweepK', gh: 0.6 }, 'snap'], [9, { p: 'lvLowSweepK', gh: 0.2 }], [16, { p: 'crouch', gh: 0 }, 'o'], [27, 'ready', 'sine']],
    vel: [[0, 0], [2, 220], [6, 0]],
    hits: [{ f: 5, n: 4, seg: LV_LEG, pad: 30, dmg: 38, stun: 24, bstun: 13, kb: [120, -380], akb: [100, -380], stop: 6, h: 'low', fx: 'fire', sfx: 'K' }],
  },
  // ↓ chute ×3: rasteira, dois pisões e o pisão sísmico que levanta gêiseres de magma
  KCD: {
    name: 'Terremoto de Magma', s: 3, a: 27, r: 20, multi: true, armor: [18, 28],
    anim: [
      [0, 'stompDown'], [3, { p: 'lvLowSweepK', gh: 0.6 }, 'snap'], [6, { p: 'crouch', gh: 0 }, 'o'], [9, { p: 'stompDown', fF: [70, 0], gh: 0.6 }, 'snap'],
      [12, { p: 'ready', gh: 0 }, 'o'], [15, { p: 'stompDown', fF: [66, 0], gh: 0.6 }, 'snap'], [18, { p: 'stompUp', glow: 1, gh: 0 }, 'o'], [22, { p: 'stompUp', hip: [0, -96], glow: 1 }],
      [25, { p: 'stompDown', glow: 1, gh: 1, sq: 0.94 }, 'snap'], [31, 'stompDown'], [50, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 160], [16, 120], [18, 0]],
    hits: [
      { f: 3, n: 3, seg: LV_LEG, pad: 28, dmg: 24, stun: 22, bstun: 10, kb: [60, -300], akb: [60, -300], stop: 3, h: 'low', fx: 'fire', sfx: 'K' },
      { f: 9, n: 3, seg: LV_LEG, pad: 28, dmg: 26, stun: 24, bstun: 10, kb: [60, -280], akb: [60, -280], stop: 4, h: 'low', fx: 'fire', sfx: 'stomp' },
      { f: 15, n: 3, seg: LV_LEG, pad: 28, dmg: 26, stun: 26, bstun: 12, kb: [60, -380], akb: [60, -380], stop: 4, h: 'low', fx: 'fire', sfx: 'stomp' },
      { f: 25, n: 4, box: [-20, -110, 240, 110], dmg: 52, stun: 34, bstun: 16, kb: [160, -720], akb: [140, -760], gb: true, stop: 10, h: 'low', fx: 'fireUp', sfx: 'eruption', big: 2 },
    ],
    ev: [[25, 'stompQuake'], [25, 'lavaGeyser']],
    cancel: ['X'], cw: [29, 40],
  },
  // ↑ chute ×2: explosão nos pés e o chute que sobe atrás do oponente lançado
  KU2: {
    name: 'Foguete de Joelho', s: 6, a: 6, r: 18, landEnds: true, landLag: 8,
    anim: [[0, 'lvKneeUp'], [2, { p: 'tuck', glow: 1 }, 'o'], [4, { p: 'lvBlast', gh: 0.6 }, 'snap'], [6, { p: 'lvRisingKick', gh: 0.8 }, 'snap'], [11, { p: 'lvRisingKick', gh: 0.3 }], [20, { p: 'lvRise', gh: 0 }, 'o'], [30, 'lvFall', 'sine']],
    impulse: [[4, -1200]],
    script(M, F, O, f) { if (f >= 4 && f <= 11) lvHover(F, O, 30, 64, 9); },
    hits: [{ f: 6, n: 6, seg: LV_LEG, pad: 30, dmg: 40, stun: 30, bstun: 13, kb: [40, -700], akb: [40, -640], stop: 6, h: 'high', fx: 'fireUp', sfx: 'K' }],
    ev: [[4, 'rocketPop']],
  },
  // ↑ chute ×3: joelhada e chute subindo, mortal no ar e o calcanhar que crava o oponente no chão
  KCU: {
    name: 'Cometa Flamejante', s: 3, a: 23, r: 16, multi: true, landEnds: true, landLag: 10,
    anim: [
      [0, 'lvRise'], [3, { p: 'airKnee', gh: 0.5 }, 'snap'], [5, { p: 'tuck', gh: 0 }, 'o'], [8, { p: 'lvRisingKick', gh: 0.6 }, 'snap'],
      [11, { p: 'tuck', rot: 100, glow: 1, gh: 0.4 }, 'i2'], [14, { p: 'tuck', rot: 220, gh: 0.8 }], [18, { p: 'tuck', rot: 320, gh: 0.6 }],
      [21, { p: 'lvHeelDrop', rot: 360, gh: 1 }, 'snap'], [27, { p: 'lvHeelDrop', rot: 360, gh: 0.4 }], [42, { p: 'lvFall', rot: 360, gh: 0 }, 'sine'],
    ],
    impulse: [[0, -600], [9, -700]],
    script(M, F, O, f) {
      if (f <= 19) lvHover(F, O, f < 10 ? 30 : 120, 72, 6);
      else if (f === 22) F.vy = 950;
    },
    hits: [
      { f: 3, n: 3, seg: LV_KNEE, pad: 26, dmg: 26, stun: 24, bstun: 10, kb: [40, -400], akb: [40, -420], stop: 3, h: 'high', fx: 'hit', sfx: 'K' },
      { f: 8, n: 3, seg: LV_LEG, pad: 28, dmg: 28, stun: 26, bstun: 10, kb: [40, -420], akb: [40, -460], stop: 4, h: 'high', fx: 'fireUp', sfx: 'K' },
      { f: 14, n: 4, seg: [LV_LEG, LV_LEGB], pad: 30, dmg: 26, stun: 28, bstun: 12, kb: [40, -300], akb: [40, -320], stop: 4, h: 'high', fx: 'fire', sfx: 'K' },
      { f: 21, n: 5, seg: LV_LEG, pad: 32, dmg: 54, stun: 34, bstun: 16, kb: [100, -200], akb: [100, 1250], gb: true, stop: 10, h: 'high', fx: 'fireHuge', sfx: 'stomp', big: 2 },
    ],
    ev: [[9, 'rocketPop'], [21, 'fireKick']],
    cancel: ['X'], cw: [24, 32],
  },
  // ← chute ×2: chute em gancho girando que fisga com o calcanhar e puxa de volta
  KB2: {
    name: 'Gancho de Calcanhar', s: 9, a: 4, r: 17,
    anim: [[0, 'lvMuleKick'], [3, { p: 'ready', turn: 0.4, hip: [0, -78] }, 'o'], [6, { p: 'lvSpinWind', turn: 1, glow: 0.8 }, 'i2'], [9, { p: 'lvHookKick', turn: 1.6, gh: 0.8 }, 'snap'], [13, { p: 'lvHookKick', turn: 1.9, gh: 0.3 }], [20, { p: 'ready', turn: 2, gh: 0 }, 'o'], [30, { p: 'ready', turn: 2 }]],
    vel: [[0, 0], [3, 360], [9, 120], [12, 0]],
    script(M, F, O, f) { if (f >= 2 && f <= 7) chaseTo(F, O, 84, 900); },
    hits: [{ f: 9, n: 4, seg: LV_LEGB, pad: 30, dmg: 40, stun: 26, bstun: 14, kb: [0, 0], pullTo: 64, stop: 6, h: 'high', fx: 'fire', sfx: 'K' }],
  },
  // ← chute ×3: joelhada, pulo-foguete por cima do oponente, calcanhar pelas costas e o coice que arremessa
  KCB: {
    name: 'Cometa Reverso', s: 2, a: 30, r: 20, multi: true, noPush: [4, 26],
    anim: [
      [0, 'ready'], [2, { p: 'knee', gh: 0.5 }, 'snap'], [4, { p: 'lvPunchDown', glow: 1, gh: 0 }, 'o'], [6, { p: 'lvRocket', gh: 0.8 }, 'snap'],
      [10, { p: 'tuck', glow: 1, gh: 0.6 }, 'o'], [14, { p: 'tuck', glow: 1, gh: 0.3 }], [16, { p: 'lvHeelDrop', gh: 1 }, 'snap'], [19, { p: 'lvHeelDrop', gh: 0.3 }],
      [23, { p: 'lvHeroLand', gh: 0 }, 'o'], [26, { p: 'knee', turn: 0.5 }, 'i2'], [29, { p: 'lvMuleKick', turn: 1, gh: 0.8 }, 'snap'], [34, { p: 'lvMuleKick', turn: 1.12, gh: 0.3 }],
      [41, { p: 'ready', turn: 2, gh: 0 }, 'o'], [52, { p: 'ready', turn: 2 }],
    ],
    impulse: [[5, -1700]],
    script(M, F, O, f) {
      if (f >= 7 && f <= 13) F.vx = clamp((O.x + F.face * 100 - F.x) * 8, -1500, 1500);
      else if (f >= 5 && f < 7) F.vx = 0;
      if (f === 14) lvTurnTo(F, O);
      if (f >= 14 && f <= 16) { F.vx = clamp((O.x - F.face * 66 - F.x) * 6, -600, 600); F.vy = Math.max(F.vy, 200); }
      if (f === 17) F.vy = 1600;
      if (f >= 17 && F.y >= -1) F.vx = 0;
    },
    hits: [
      { f: 2, n: 3, seg: LV_KNEE, pad: 26, dmg: 28, stun: 34, bstun: 12, kb: [30, 0], stop: 4, h: 'mid', fx: 'hit', sfx: 'K' },
      { f: 16, n: 4, seg: LV_LEG, pad: 30, dmg: 40, stun: 34, bstun: 14, kb: [60, -640], akb: [60, -660], stop: 6, h: 'high', fx: 'fireBig', sfx: 'K', big: 1 },
      { f: 29, n: 4, seg: LV_LEGB, pad: 30, dmg: 62, stun: 34, bstun: 16, kb: [900, -300], akb: [900, -340], wb: true, stop: 10, h: 'mid', fx: 'fireHuge', sfx: 'K', big: 2 },
    ],
    ev: [[5, 'rocketPop']],
    cancel: ['X'], cw: [33, 42],
  },
});
