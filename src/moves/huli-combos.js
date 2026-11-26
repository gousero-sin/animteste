// Raposa de Nove Caudas — sequências de leve e de chute (etapa 2 e combo fluido de cada direção). Cada combo fluido tem uma
// peça própria de fogo-de-raposa (desenhada em fx/huli-combo.js) e uma coreografia de raposa.
// Leve: → Matilha de Fogo (três raposinhas de fogo correm ao lado dela e mordem); ↓ Caudas da Terra (caudas de fogo brotam
// do chão, enrolam as canelas e puxam para baixo); ↑ Lua da Raposa (uma lua cheia nasce atrás dos dois e ela crava de cima);
// ← Espelho de Bronze (um espelho de fogo sobe entre os dois; ela entra por ele e sai do outro lado).
// Chute: parado Nove Chicotadas (gira no lugar e as caudas batem em leque); → Pegadas de Fogo (cada chute deixa uma pegada
// que acende e estoura); ↓ Fogos do Pântano (fogos-fátuos sobem do chão sob ele); ↑ Roda da Raposa Branca (no ar, as caudas
// fecham uma roda e o calcanhar crava); ← Lanterna Virada (escorrega por baixo dele, a lanterna de papel acende e estoura).
'use strict';

Object.assign(CHAR_DEFS.huli.poses, hulPoses({
  // etapas 2
  hulStep2W: { hip: [-6, -72], ln: 4, hd: 6, hF: [8, 2], hB: [-20, -14], fF: [38, 0], fB: [-44, 0], nk: 0 },
  hulStep2: { hip: [22, -66], ln: 28, hd: -2, hF: [-10, 8], hB: [62, -12], fF: [66, 0], fB: [-42, 0], nk: 2 },
  hulLow2W: { hip: [-6, -58], ln: 26, hd: 6, hF: [14, 16], hB: [-14, 6], fF: [40, 0], fB: [-46, 0], nk: 0 },
  hulLow2: { hip: [14, -48], ln: 34, hd: -6, hF: [-6, 24], hB: [62, 24], fF: [60, 0], fB: [-52, 0], nk: 2 },
  hulUp2: { hip: [0, -90], ln: -8, hd: -18, hF: [34, -44], hB: [-20, 8], fF: [24, -34], fB: [-14, -16], aux: 2, pl: 24, pa: -80 },
  hulHook2W: { hip: [-6, -80], ln: -2, hd: 4, hF: [26, -12], hB: [-14, 12], fF: [30, 0], fB: [-44, 0], aux: 2, pl: 20, pa: 0 },
  hulHook2: { hip: [-4, -78], ln: 10, hd: 0, hF: [60, -14], hB: [-22, 18], fF: [36, 0], fB: [-46, 0], aux: 2, pl: 34, pa: 30, glow: 0.8 },
  hulReel: { hip: [-18, -78], ln: -8, hd: 6, hF: [24, 2], hB: [-20, 18], fF: [28, 0], fB: [-50, 0], aux: 2, pl: 24, pa: 70, glow: 0.6 },
  hulSwitch: { hip: [8, -86], ln: -26, hd: 10, hF: [8, 6], hB: [-30, 2], fF: [10, 0], fB: [98, -70] },
  hulFly2W: { hip: [8, -70], ln: 22, hd: -4, hF: [24, 0], hB: [-30, 8], fF: [36, 0], fB: [-40, -10] },
  hulFly2: { hip: [22, -104], ln: -36, hd: 14, hF: [-14, 0], hB: [-30, -14], fF: [108, -92], fB: [82, -78] },
  hulScoopW: { hip: [-2, -52], ln: 24, hd: 2, hF: [30, 18], hB: [-18, 20], fF: [30, 0], fB: [-36, 0] },
  hulScoop: { hip: [6, -60], ln: 20, hd: -12, hF: [32, 18], hB: [-22, 14], fF: [82, -56], fB: [-42, 0] },
  hulAirUp: { hip: [0, -88], ln: -28, hd: -14, hF: [12, -32], hB: [-22, -24], fF: [54, -152], fB: [-8, -40] },
  hulHookKick: { hip: [8, -90], ln: 26, hd: 10, hF: [14, 12], hB: [-14, 18], fF: [22, 0], fB: [-104, -92] },

  // ---------- leve →: Matilha de Fogo ----------
  hulPackRun: { hip: [18, -70], ln: 30, hd: -6, hF: [40, -6], hB: [-40, -4], fF: [48, 0], fB: [-44, 0], aux: 1, nk: 1, glow: 0.8 },
  hulPackCall: { hip: [16, -74], ln: 18, hd: -4, hF: [56, -24], hB: [-30, -20], fF: [52, 0], fB: [-40, 0], aux: 3, nk: 1, glow: 1 },
  hulPackClaw: { hip: [24, -66], ln: 32, hd: -8, hF: [62, -4], hB: [-34, -6], fF: [64, 0], fB: [-48, 0], aux: 2, pl: 26, pa: 10, glow: 1 },
  hulPackWind: { hip: [-6, -72], ln: -10, hd: 6, hF: [10, -10], hB: [6, -4], fF: [30, 0], fB: [-52, 0], aux: 5, nk: 5, glow: 1 },
  hulPackPalm: { hip: [32, -66], ln: 30, hd: -8, hF: [64, -12], hB: [58, -2], fF: [80, 0], fB: [-56, 0], aux: 4, nk: 5, pl: 34, pa: -4, glow: 1 },

  // ---------- leve ↓: Caudas da Terra ----------
  hulEarthOn: { hip: [10, -58], ln: 34, hd: 6, hF: [58, 24], hB: [-24, 8], fF: [48, 0], fB: [-42, 0], aux: 2, pl: 18, pa: 60, glow: 0.8 },
  hulEarthPull: { hip: [-4, -60], ln: 18, hd: 8, hF: [30, 34], hB: [-30, 20], fF: [44, 0], fB: [-48, 0], aux: 1, nk: 1, glow: 1 },
  hulEarthPullB: { hip: [-10, -64], ln: 10, hd: 6, hF: [18, 26], hB: [-36, 12], fF: [42, 0], fB: [-50, 0], aux: 0, nk: 1, glow: 1 },
  hulEarthLift: { hip: [0, -94], ln: -8, hd: -4, hF: [44, -16], hB: [-8, -54], fF: [36, 0], fB: [-34, 0], aux: 2, nk: 2, glow: 0.9 },
  hulEarthDrop: { hip: [14, -42], ln: 54, hd: 14, hF: [58, 46], hB: [36, 50], fF: [46, 0], fB: [-46, 0], aux: 2, nk: 2, pl: 20, pa: 90, glow: 1 },

  // ---------- leve ↑: Lua da Raposa ----------
  hulMoonOn: { hip: [0, -90], ln: -6, hd: -14, hF: [38, -46], hB: [-22, -8], fF: [24, -36], fB: [-12, -16], aux: 2, pl: 24, pa: -60, glow: 0.8 },
  hulMoonA: { hip: [0, -88], ln: 6, hd: -12, hF: [54, -26], hB: [-26, -14], fF: [20, -40], fB: [-16, -18], aux: 2, pl: 22, pa: 30, glow: 0.9 },
  hulMoonB: { hip: [0, -88], ln: -8, hd: -18, hF: [-8, -14], hB: [52, -34], fF: [28, -34], fB: [-12, -24], nk: 2, glow: 0.9 },
  hulMoonW: { hip: [0, -92], ln: -18, hd: -10, hF: [12, -60], hB: [-8, -58], fF: [20, -30], fB: [-14, -12], aux: 2, nk: 2, pl: 22, pa: -100, glow: 1 },
  hulMoonSpike: { hip: [0, -86], ln: 36, hd: 12, hF: [54, 34], hB: [40, 40], fF: [14, -36], fB: [-22, -20], aux: 2, nk: 2, pl: 26, pa: 80, glow: 1 },

  // ---------- leve ←: Espelho de Bronze ----------
  hulMirrorCall: { hip: [-6, -80], ln: 4, hd: 4, hF: [58, -16], hB: [-26, -30], fF: [34, 0], fB: [-44, 0], aux: 5, nk: 3, glow: 1 },
  hulMirrorDuck: { hip: [8, -62], ln: 32, hd: 10, hF: [46, 10], hB: [-16, 22], fF: [38, 0], fB: [-38, 0], aux: 5, glow: 0.8, gh: 0.3 },
  hulMirrorPass: { hip: [10, -66], ln: 40, hd: 16, hF: [40, 22], hB: [-20, 30], fF: [34, -8], fB: [-40, -6], aux: 0, gh: 0.8, vis: 0.3 },
  hulMirrorOut: { hip: [-2, -68], ln: -8, hd: 4, hF: [14, -24], hB: [-22, 12], fF: [30, 0], fB: [-40, 0], aux: 0, glow: 0.8 },
  hulMirrorClaw: { hip: [18, -76], ln: 26, hd: 6, hF: [56, -20], hB: [-16, 18], fF: [54, 0], fB: [-38, 0], aux: 2, pl: 22, pa: 30 },
  hulMirrorShoveW: { hip: [-12, -74], ln: -10, hd: 6, hF: [6, -12], hB: [2, -2], fF: [30, 0], fB: [-48, 0], aux: 5, nk: 5, glow: 1 },
  hulMirrorShove: { hip: [30, -68], ln: 28, hd: -6, hF: [64, -16], hB: [58, 0], fF: [74, 0], fB: [-52, 0], aux: 4, nk: 5, pl: 40, pa: -4, glow: 1 },

  // ---------- chute parado: Nove Chicotadas ----------
  hulSpinA: { hip: [2, -82], ln: 8, hd: 8, hF: [34, -10], hB: [-30, -14], fF: [36, 0], fB: [-30, 0], aux: 5, nk: 5, glow: 0.6 },
  hulSpinB: { hip: [4, -80], ln: 14, hd: 10, hF: [-24, 4], hB: [30, -16], fF: [32, 0], fB: [-34, 0], aux: 5, nk: 5, glow: 0.8 },
  hulSpinKick: { hip: [8, -84], ln: -16, hd: 8, hF: [34, -4], hB: [-30, -4], fF: [90, -60], fB: [-10, 0], glow: 0.9 },
  hulSpinLow: { hip: [6, -52], ln: 30, hd: 8, hF: [40, 24], hB: [-20, 22], fF: [44, 0], fB: [-40, 0], aux: 5, nk: 5, glow: 1 },
  hulNineW: { hip: [-10, -86], ln: -12, hd: 6, hF: [24, -12], hB: [-22, -4], fF: [24, -56], fB: [-20, 0], aux: 1, nk: 1, glow: 1 },
  hulNine: { hip: [14, -88], ln: -34, hd: 12, hF: [-8, 12], hB: [-30, 2], fF: [108, -84], fB: [-16, -2], glow: 1 },

  // ---------- chute →: Pegadas de Fogo ----------
  hulPrintOn: { hip: [12, -92], ln: 8, hd: -2, hF: [40, -18], hB: [-36, -12], fF: [34, -22], fB: [-30, -18], glow: 0.5 },
  hulPrintKick: { hip: [16, -92], ln: -18, hd: 6, hF: [14, -10], hB: [-36, -14], fF: [104, -56], fB: [-28, -18] },
  hulPrintKnee: { hip: [18, -92], ln: 10, hd: 2, hF: [50, -18], hB: [-30, -14], fF: [58, -60], fB: [-26, -20], aux: 2, pl: 16, pa: 30 },
  hulPrintPaw: { hip: [28, -84], ln: 24, hd: -4, hF: [62, -14], hB: [52, -4], fF: [66, -12], fB: [-40, -10], aux: 2, nk: 2, pl: 20, pa: 10 },
  hulPrintCrouch: { hip: [6, -68], ln: 26, hd: -4, hF: [-20, 10], hB: [-34, 14], fF: [34, -16], fB: [-40, -14], glow: 0.7 },
  hulPrintFly: { hip: [20, -112], ln: -44, hd: 16, hF: [-22, 0], hB: [-34, -12], fF: [112, -96], fB: [90, -80], glow: 1 },
  hulPrintLand: { hip: [10, -46], ln: 24, hd: 6, hF: [32, 34], hB: [-22, 28], fF: [42, 0], fB: [-44, 0], aux: 5, nk: 5 },

  // ---------- chute ↓: Fogos do Pântano ----------
  hulMarshOn: { hip: [8, -60], ln: 26, hd: 10, hF: [40, 40], hB: [-22, 14], fF: [52, 0], fB: [-40, 0], aux: 1, glow: 0.8 },
  hulMarshA: { hip: [-2, -66], ln: 6, hd: 8, hF: [26, 12], hB: [-30, 6], fF: [96, -10], fB: [-30, 0] },
  hulMarshB: { hip: [-2, -62], ln: 8, hd: 8, hF: [26, 12], hB: [-30, 6], fF: [20, 0], fB: [92, -12] },
  hulAxeUp: { hip: [-4, -92], ln: -24, hd: -6, hF: [30, -18], hB: [-36, -16], fF: [70, -146], fB: [-14, 0], glow: 1 },
  hulAxeDown: { hip: [10, -68], ln: 26, hd: 12, hF: [14, 8], hB: [-18, 12], fF: [92, -14], fB: [-30, 0], glow: 1 },

  // ---------- chute ↑: Roda da Raposa Branca ----------
  hulWheelOn: { hip: [2, -86], ln: 2, hd: -10, hF: [46, -34], hB: [-24, -16], fF: [28, -24], fB: [-16, -6], aux: 5, glow: 0.8 },
  hulWheelA: { hip: [0, -88], ln: -18, hd: -6, hF: [14, -22], hB: [-30, -18], fF: [84, -82], fB: [-12, -30], glow: 0.9 },
  hulWheelB: { hip: [0, -88], ln: -22, hd: -8, hF: [12, -24], hB: [-30, -14], fF: [-6, -34], fB: [84, -96], glow: 0.9 },
  hulWheelAxeW: { hip: [0, -92], ln: -26, hd: -14, hF: [30, -30], hB: [-34, -26], fF: [56, -156], fB: [-8, -36], glow: 1 },
  hulWheelAxe: { hip: [4, -84], ln: 24, hd: 12, hF: [22, -4], hB: [-20, 2], fF: [86, -26], fB: [-14, -30], glow: 1 },

  // ---------- chute ←: Lanterna Virada ----------
  hulSlideW: { hip: [-4, -46], ln: 30, hd: 0, hF: [22, 32], hB: [-30, 38], fF: [50, 0], fB: [-40, 0] },
  hulSlide: { hip: [10, -24], ln: -60, hd: 22, hF: [-20, 36], hB: [-34, 40], fF: [98, -12], fB: [40, -2] },
  hulSlideUp: { hip: [0, -60], ln: 14, hd: 10, hF: [24, 10], hB: [-14, 24], fF: [30, 0], fB: [-44, 0], aux: 1 },
  hulLanternKick: { hip: [2, -82], ln: -6, hd: 8, hF: [24, 6], hB: [-20, 14], fF: [84, -24], fB: [-20, 0] },
  hulBackKick: { hip: [6, -86], ln: 26, hd: 10, hF: [18, 18], hB: [-6, 24], fF: [22, 0], fB: [-100, -80], glow: 0.9 },
}));

// atravessa o oponente rente ao chão até ficar a `gap` do outro lado, sem virar (encurralado na parede, fica do lado de cá)
function hulPassThrough(M, F, O, f, f0, n, gap) {
  if (f === f0) {
    const side = O.x >= F.x ? 1 : -1, lim = hulLim();
    let x1 = O.x + side * gap;
    if (Math.abs(x1) > lim - 4) x1 = F.x;
    F.hulPass = { x0: F.x, x1 };
  }
  const V = F.hulPass;
  if (!V || f < f0 || f >= f0 + n) return;
  F.vx = (lerp(V.x0, V.x1, Ease.i2((f - f0 + 1) / n)) - F.x) / DT;
  if (f === f0 + n - 1) F.hulPass = null;
}
const hulFaceOpp = (F, O) => { F.face = sgn(O.x - F.x) || F.face; };
// segura o oponente de pé no lugar (atordoado), girando ou tonto, entre f0 e f1
function hulHoldStand(F, O, f, f0, f1, anim) {
  if (f < f0 || f > f1 || !(F.hitMask & 1) || O.st !== 'hitstun' || O.y < -2) return;
  O.vx = 0; O.stunT = Math.max(O.stunT, O.sf + 8);
  if (anim && O.anim !== anim) playAnim(O, anim);
}

Object.assign(MOVES.huli, {
  // ---------- leve → ----------
  LF2: {
    name: 'Segundo Passo', s: 6, a: 3, r: 15,
    anim: [[0, 'hulStep'], [2, { p: 'hulStep2W', gh: 0.3 }, 'o'], [6, { p: 'hulStep2', gh: 0.8 }, 'snap'], [9, { p: 'hulStep2', gh: 0.3 }], [16, { p: 'hulStep2', hB: [46, 6], gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 660], [7, 260], [10, 0]],
    hits: [{ f: 6, n: 3, seg: HUL_BACK, pad: 18, dmg: 28, stun: 21, bstun: 11, kb: [200, 0], stop: 4, h: 'mid', fx: 'hulClaw', sfx: 'hulClaw' }],
    ev: [[2, 'hulStepFx']],
  },
  // matilha de fogo: três raposinhas de fogo correm ao lado dela; ela corta, elas mordem, e a palma manda o oponente embora
  LCF: {
    name: 'Matilha de Fogo', s: 3, a: 31, r: 24, multi: true,
    anim: [
      [0, 'hulStep2'], [1, { p: 'hulPackRun', gh: 0.4 }, 'o'], [3, { p: 'hulPackClaw', gh: 0.7 }, 'snap'], [7, 'hulPackRun', 'sine'], [10, { p: 'hulPackCall', gh: 0.4 }, 'snap'],
      [14, 'hulPackRun', 'sine'], [17, { p: 'hulPackCall', gh: 0.4 }, 'snap'], [21, 'hulPackRun', 'sine'], [24, { p: 'hulPackClaw', gh: 0.7 }, 'snap'], [27, { p: 'hulPackWind', gh: 0.3 }, 'o'], [31, { p: 'hulPackWind', hip: [-8, -70] }], [33, { p: 'hulPackPalm', gh: 1 }, 'snap'], [38, 'hulPackPalm'], [46, { p: 'hulLungeEnd', gh: 0 }, 'o'], [58, 'ready', 'sine'],
    ],
    vel: [[0, 0], [1, 220], [4, 310], [24, 310], [28, 0], [31, 0], [32, 460], [36, 120], [38, 0]],
    hits: [
      { f: 3, n: 3, seg: HUL_CLAW, pad: 22, dmg: 16, stun: 24, bstun: 9, kb: [70, 0], stop: 3, h: 'mid', fx: 'hulClaw', sfx: 'hulClaw' },
      { f: 10, n: 2, box: [20, -150, 150, 140], dmg: 16, stun: 24, bstun: 9, kb: [60, 0], stop: 3, h: 'mid', fx: 'hulBiteSmall', sfx: 'hulYip' },
      { f: 17, n: 2, box: [20, -150, 150, 140], dmg: 18, stun: 24, bstun: 9, kb: [60, 0], stop: 3, h: 'mid', fx: 'hulBiteSmall', sfx: 'hulYip' },
      { f: 24, n: 2, seg: HUL_CLAW, pad: 24, dmg: 20, stun: 28, bstun: 10, kb: [40, 0], stop: 4, h: 'mid', fx: 'hulClaw', sfx: 'hulRake' },
      { f: 33, n: 4, seg: HUL_CLAW, pad: 26, dmg: 54, stun: 36, bstun: 16, kb: [1050, -240], akb: [1050, -260], wb: true, stop: 10, h: 'mid', fx: 'hulHuge', sfx: 'hulFoxBlast', big: 2 },
    ],
    ev: [[1, 'hulPackFx'], [33, 'hulPackBurst']],
    script(M, F, O, f) { hulGrip(M, F, O, f, 3, 28, { joint: 'hF', dx: 54, k: 0.55, ground: true }); },
    cancel: ['X'], cw: [34, 52],
  },

  // ---------- leve ↓ ----------
  LD2: {
    name: 'Outra Rasteira', s: 6, a: 3, r: 15,
    anim: [[0, 'hulLow'], [3, { p: 'hulLow2W', gh: 0.3 }, 'o'], [6, { p: 'hulLow2', gh: 0.8 }, 'snap'], [9, { p: 'hulLow2', gh: 0.3 }], [16, { p: 'hulLow2W', gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 260], [7, 0]],
    hits: [{ f: 6, n: 3, seg: HUL_BACK, pad: 18, dmg: 26, stun: 21, bstun: 11, kb: [140, 0], stop: 4, h: 'low', fx: 'hulClaw', sfx: 'hulClaw' }],
  },
  // caudas da terra: caudas de fogo brotam do chão e enrolam as canelas dele; ela puxa duas vezes, ergue as garras e crava
  LCD: {
    name: 'Caudas da Terra', s: 3, a: 31, r: 26, multi: true,
    anim: [
      [0, 'hulLow2'], [1, { p: 'hulLowW', gh: 0.2 }, 'o'], [3, { p: 'hulEarthOn', gh: 0.7 }, 'snap'], [8, { p: 'hulEarthPull', gh: 0.2 }, 'sine'],
      [12, { p: 'hulEarthPullB', gh: 0.7 }, 'snap'], [15, 'hulEarthPull', 'sine'], [18, { p: 'hulEarthPullB', gh: 0.7 }, 'snap'], [22, 'hulEarthPull', 'sine'],
      [27, { p: 'hulEarthLift', gh: 0.3 }, 'o'], [31, { p: 'hulEarthLift', hip: [0, -98] }], [33, { p: 'hulEarthDrop', gh: 1 }, 'snap'], [39, 'hulEarthDrop'], [50, { p: 'hulCrouch', gh: 0 }, 'o'], [60, 'ready', 'sine'],
    ],
    vel: [[0, 0], [1, 240], [5, 40], [8, 0]],
    hits: [
      { f: 3, n: 4, seg: HUL_CLAW, pad: 22, dmg: 16, stun: 26, bstun: 9, kb: [40, 0], stop: 3, h: 'low', fx: 'hulClaw', sfx: 'hulClaw' },
      { f: 12, n: 2, box: [20, -150, 170, 150], dmg: 20, stun: 26, bstun: 9, kb: [10, 0], stop: 4, h: 'low', fx: 'hulRootHit', sfx: 'hulRoot' },
      { f: 18, n: 2, box: [20, -150, 170, 150], dmg: 22, stun: 28, bstun: 10, kb: [10, 0], stop: 4, h: 'low', fx: 'hulRootHit', sfx: 'hulRoot' },
      { f: 33, n: 4, box: [10, -190, 200, 190], dmg: 62, stun: 36, bstun: 16, kb: [80, 950], akb: [80, 1050], kd: true, gb: true, stop: 10, h: 'high', fx: 'hulHuge', sfx: 'hulFoxBlast', big: 2 },
    ],
    ev: [[3, 'hulEarthTails'], [27, 'hulGatherFire'], [33, 'hulEarthSlam']],
    script(M, F, O, f) {
      if (f <= 6 && !(F.hitMask & 1)) chaseTo(F, O, 70, 720);
      hulGrip(M, F, O, f, 4, 32, { joint: 'hF', dx: 40, k: 0.36, ground: true, anim: 'hitLow' });
    },
    cancel: ['X'], cw: [34, 54],
  },

  // ---------- leve ↑ ----------
  LU2: {
    name: 'Salto atrás da Lua', s: 7, a: 4, r: 19, landEnds: true, landLag: 6,
    anim: [[0, 'hulRiseClawTop'], [2, { p: 'hulCrouch', gh: 0.2 }, 'o'], [4, { p: 'hulTuck', gh: 0.6 }, 'o'], [7, { p: 'hulUp2', gh: 0.8 }, 'snap'], [11, { p: 'hulUp2', gh: 0.3 }], [20, { p: 'hulFall', gh: 0 }, 'sine'], [30, 'hulFall']],
    script(M, F, O, f) {
      if (f === 3) leapAfter(F, O, -780, 420);
      if (f >= 3 && f <= 10) chaseTo(F, O, 64, 520);
    },
    hits: [{ f: 7, n: 4, seg: HUL_CLAW, pad: 22, dmg: 28, stun: 26, bstun: 12, kb: [60, -760], akb: [50, -780], stop: 4, h: 'mid', fx: 'hulClaw', sfx: 'hulClaw' }],
    ev: [[3, 'hulStepFx']],
  },
  // lua da raposa: a lua cheia nasce atrás dos dois; ela corta duas vezes no ar e, no alto da lua, crava de cima para baixo
  LCU: {
    name: 'Lua da Raposa', s: 3, a: 27, r: 22, multi: true, landEnds: true, landLag: 10,
    anim: [
      [0, 'hulUp2'], [1, { p: 'hulMoonOn', pl: 12 }, 'o'], [3, { p: 'hulMoonOn', gh: 0.7 }, 'snap'], [7, 'hulMoonOn'],
      [9, { p: 'hulMoonA', gh: 0.7 }, 'snap'], [12, 'hulMoonA'], [14, { p: 'hulMoonB', gh: 0.7 }, 'snap'], [18, 'hulMoonB'],
      [21, { p: 'hulMoonW', gh: 0.3 }, 'o'], [27, { p: 'hulMoonW', hip: [0, -96] }], [30, { p: 'hulMoonSpike', gh: 1 }, 'snap'], [36, 'hulMoonSpike'], [44, { p: 'hulFall', gh: 0 }, 'o'], [52, 'hulFall', 'sine'],
    ],
    impulse: [[1, -700, 30], [9, -420, 10], [14, -380, 10], [22, -300, 0], [31, 900, 0]],
    hits: [
      { f: 3, n: 3, seg: HUL_CLAW, pad: 28, dmg: 18, stun: 28, kb: [30, -500], akb: [30, -500], stop: 3, h: 'mid', fx: 'hulClaw', sfx: 'hulClaw' },
      { f: 9, n: 2, seg: HUL_CLAW, pad: 24, dmg: 20, stun: 28, kb: [10, -440], akb: [10, -440], stop: 3, h: 'mid', fx: 'hulClaw', sfx: 'hulClaw' },
      { f: 14, n: 2, seg: HUL_BACK, pad: 24, dmg: 22, stun: 28, kb: [10, -400], akb: [10, -400], stop: 4, h: 'mid', fx: 'hulClaw', sfx: 'hulRake' },
      { f: 30, n: 4, seg: [HUL_CLAW, HUL_BACK], pad: 30, dmg: 62, stun: 36, kb: [80, 950], akb: [80, 1150], gb: true, stop: 10, h: 'high', fx: 'hulHuge', sfx: 'hulFoxBlast', big: 2 },
    ],
    ev: [[3, 'hulMoonRise'], [30, 'hulMoonFall']],
    script(M, F, O, f) { hulGrip(M, F, O, f, 4, 29, { joint: 'hF', dy: 60, dx: 26, k: 0.5 }); },
    cancel: ['X'], cw: [31, 44],
  },

  // ---------- leve ← ----------
  LB2: {
    name: 'Garra que Puxa', s: 8, a: 4, r: 17,
    anim: [[0, 'hulCatHop'], [3, { p: 'hulHook2W', gh: 0.2 }, 'o'], [8, { p: 'hulHook2', gh: 0.8 }, 'snap'], [11, { p: 'hulHook2', gh: 0.3 }], [16, { p: 'hulReel', gh: 0.5 }, 'o'], [29, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [3, 430], [8, 140], [10, 0], [14, -120], [18, 0]],
    hits: [{ f: 8, n: 4, seg: HUL_CLAW, pad: 24, dmg: 28, stun: 26, bstun: 12, kb: [0, 0], pullTo: 84, stop: 4, h: 'mid', fx: 'hulClaw', sfx: 'hulClaw' }],
    ev: [[8, 'hulClawTrail']],
  },
  // espelho de bronze: um espelho de fogo sobe entre os dois; ela entra por ele, sai do outro lado, corta e empurra
  LCB: {
    name: 'Espelho de Bronze', s: 3, a: 30, r: 24, multi: true,
    anim: [
      [0, 'hulReel'], [1, { p: 'hulPawW', gh: 0.2 }, 'o'], [3, { p: 'hulMirrorCall', gh: 0.7 }, 'snap'], [6, { p: 'hulMirrorDuck' }, 'o'], [9, { p: 'hulMirrorPass' }, 'o'], [14, { p: 'hulMirrorPass' }],
      [16, { p: 'hulMirrorOut', vis: 1, gh: 0.5 }, 'o'], [19, { p: 'hulMirrorClaw', gh: 0.9 }, 'snap'], [23, 'hulMirrorClaw'],
      [27, { p: 'hulMirrorShoveW', gh: 0.2 }, 'o'], [30, { p: 'hulMirrorShoveW', hip: [-16, -72] }], [32, { p: 'hulMirrorShove', gh: 1 }, 'snap'], [38, 'hulMirrorShove'], [46, { p: 'hulWispRest', gh: 0 }, 'o'], [57, 'ready', 'sine'],
    ],
    vel: [[0, 0], [31, 0], [32, 300], [36, 0]],
    noPush: [4, 24],
    inv: [6, 15],
    script(M, F, O, f) {
      if (f === 14) { crossUp(M, F, O, 72); emit(M, 'mvfx', F, { name: 'hulMirrorOut', o: {}, mv: 'LCB' }); }
      if (F.hitMask & 1) O.vx = 0;
    },
    hits: [
      { f: 3, n: 3, seg: HUL_PALM, pad: 22, dmg: 18, stun: 44, bstun: 12, kb: [0, 0], stop: 4, h: 'high', fx: 'hulSealHit', sfx: 'hulSeal' },
      { f: 19, n: 3, seg: HUL_CLAW, pad: 26, dmg: 28, stun: 34, bstun: 12, kb: [0, 0], stop: 5, h: 'high', fx: 'hulClaw', sfx: 'hulRake' },
      { f: 32, n: 4, seg: HUL_CLAW, pad: 28, dmg: 70, stun: 34, bstun: 16, kb: [960, -240], akb: [960, -260], wb: true, stop: 10, h: 'mid', fx: 'hulHuge', sfx: 'hulMirror', big: 2 },
    ],
    ev: [[3, 'hulMirrorRise'], [27, 'hulGatherFire'], [32, 'hulMirrorBreak']],
    cancel: ['X'], cw: [33, 50],
  },

  // ---------- chute parado ----------
  K2: {
    name: 'Pata Trocada', s: 7, a: 4, r: 17,
    anim: [[0, 'hulKick'], [3, { p: 'hulKickW', fB: [20, -40], fF: [30, 0] }, 'o'], [7, { p: 'hulSwitch', gh: 0.7 }, 'snap'], [11, { p: 'hulSwitch', gh: 0.3 }], [18, { p: 'hulKickW', gh: 0 }, 'o'], [28, 'ready', 'sine']],
    vel: [[0, 0], [3, 300], [8, 140], [11, 0]],
    hits: [{ f: 7, n: 4, seg: HUL_HEEL, pad: 22, dmg: 38, stun: 23, bstun: 13, kb: [340, 0], stop: 5, h: 'mid', fx: 'hulKick', sfx: 'hulKick' }],
  },
  // nove chicotadas: ela gira no lugar e as caudas abertas batem em leque, uma volta depois da outra; no fim as nove estalam juntas
  KC: {
    name: 'Nove Chicotadas', s: 3, a: 31, r: 20, multi: true,
    anim: [
      [0, 'hulSwitch'], [1, { p: 'hulSpinA', turn: 0.3, gh: 0.2 }, 'o'], [3, { p: 'hulSpinB', turn: 1, gh: 0.7 }, 'snap'], [5, { p: 'hulSpinA', turn: 1.6 }, 'o'],
      [8, { p: 'hulSpinKick', turn: 2, gh: 0.7 }, 'snap'], [10, { p: 'hulSpinA', turn: 2.4 }, 'o'],
      [13, { p: 'hulSpinB', turn: 3, gh: 0.7 }, 'snap'], [18, { p: 'hulSpinLow', turn: 3.6 }], [20, { p: 'hulSpinA', turn: 4 }, 'o'], [23, { p: 'hulSpinKick', turn: 4, gh: 0.8 }, 'snap'], [25, 'hulSpinKick'],
      [29, { p: 'hulNineW', turn: 4.5, gh: 0.2 }, 'o'], [31, { p: 'hulNineW', turn: 5, hip: [-14, -84] }], [33, { p: 'hulNine', turn: 6, gh: 1 }, 'snap'], [38, { p: 'hulNine', turn: 6 }], [46, { p: 'hulCrane', turn: 6, gh: 0 }, 'o'], [54, { p: 'ready', turn: 6 }, 'sine'],
    ],
    vel: [[0, 0], [1, 200], [8, 110], [10, 0], [11, 160], [14, 0], [21, 80], [24, 0], [31, 0], [32, 420], [36, 100], [38, 0]],
    hits: [
      { f: 3, n: 2, box: [-10, -170, 170, 170], dmg: 20, stun: 22, bstun: 10, kb: [90, 0], stop: 3, h: 'mid', fx: 'hulTailHit', sfx: 'hulTailWhip', hulTail: true },
      { f: 8, n: 2, seg: HUL_LEG_HIP, pad: 24, dmg: 22, stun: 24, bstun: 10, kb: [80, 0], stop: 4, h: 'mid', fx: 'hulKick', sfx: 'hulKick' },
      { f: 13, n: 3, box: [-10, -170, 170, 170], dmg: 22, stun: 30, bstun: 10, kb: [10, 0], stop: 5, h: 'mid', fx: 'hulTailHit', sfx: 'hulTailWhip', hulTail: true },
      { f: 23, n: 2, seg: HUL_LEG_HIP, pad: 26, dmg: 26, stun: 28, bstun: 10, kb: [30, 0], stop: 4, h: 'mid', fx: 'hulKick', sfx: 'hulKick' },
      { f: 33, n: 4, box: [-6, -190, 220, 190], dmg: 56, stun: 36, bstun: 16, kb: [900, -380], akb: [900, -400], wb: true, stop: 10, h: 'mid', fx: 'hulHuge', sfx: 'hulTailCrack', big: 2, hulTail: true },
    ],
    ev: [[3, 'hulNineArcs'], [33, 'hulNineSnap']],
    script(M, F, O, f) { hulHoldStand(F, O, f, 4, 32, 'hitMid'); },
    cancel: ['X'], cw: [34, 48],
  },

  // ---------- chute → ----------
  KF2: {
    name: 'Voadora Esguia', s: 7, a: 5, r: 18,
    anim: [[0, 'hulSide'], [3, { p: 'hulFly2W', gh: 0.3 }, 'o'], [7, { p: 'hulFly2', gh: 0.8 }, 'snap'], [12, { p: 'hulFly2', gh: 0.3 }], [19, { p: 'hulLand', gh: 0 }, 'o'], [30, 'ready', 'sine']],
    vel: [[0, 0], [3, 780], [10, 520], [14, 0]],
    impulse: [[4, -420]],
    hits: [{ f: 7, n: 5, seg: [HUL_LEG, HUL_HEEL], pad: 22, dmg: 40, stun: 22, bstun: 13, kb: [380, 0], akb: [380, -200], stop: 5, h: 'mid', fx: 'hulKick', sfx: 'hulKick' }],
    ev: [[3, 'hulStepFx']],
  },
  // pegadas de fogo: a cada chute ela pula para a frente e a sola deixa uma pegada de raposa acesa; na voadora, todas estouram
  KCF: {
    name: 'Pegadas de Fogo', s: 3, a: 27, r: 28, multi: true,
    anim: [
      [0, 'hulFly2'], [1, { p: 'hulPrintOn', gh: 0.2 }, 'o'], [3, { p: 'hulPrintKick', gh: 0.7 }, 'snap'], [6, { p: 'hulPrintOn', gh: 0.2 }, 'o'],
      [9, { p: 'hulPrintKnee', gh: 0.7 }, 'snap'], [12, 'hulPrintKnee'], [14, { p: 'hulPrintOn', gh: 0.2 }, 'o'], [17, { p: 'hulPrintPaw', gh: 0.7 }, 'snap'],
      [21, { p: 'hulPrintCrouch', gh: 0.2 }, 'o'], [25, { p: 'hulPrintCrouch', hip: [2, -64] }], [28, { p: 'hulPrintFly', gh: 1 }, 'snap'], [34, { p: 'hulPrintFly', gh: 0.4 }], [42, { p: 'hulPrintLand', gh: 0 }, 'o'], [58, 'ready', 'sine'],
    ],
    vel: [[0, 0], [1, 300], [13, 280], [14, 120], [17, 240], [20, 60], [25, 0], [27, 980], [33, 600], [37, 0]],
    impulse: [[27, -480]],
    hits: [
      { f: 3, n: 2, seg: HUL_LEG_HIP, pad: 22, dmg: 22, stun: 22, bstun: 10, kb: [120, 0], stop: 4, h: 'mid', fx: 'hulKick', sfx: 'hulKick' },
      { f: 9, n: 3, seg: ['hip', 'kF'], pad: 26, dmg: 24, stun: 24, bstun: 10, kb: [60, 0], stop: 4, h: 'mid', fx: 'hulKick', sfx: 'hulKick' },
      { f: 17, n: 2, seg: HUL_CLAW, pad: 24, dmg: 22, stun: 26, bstun: 10, kb: [240, 0], stop: 4, h: 'mid', fx: 'hulClaw', sfx: 'hulClaw' },
      { f: 28, n: 4, seg: [HUL_LEG, HUL_HEEL], pad: 26, dmg: 68, stun: 36, bstun: 16, kb: [1100, -260], akb: [1100, -280], wb: true, stop: 10, h: 'mid', fx: 'hulHuge', sfx: 'hulFoxBlast', big: 2 },
    ],
    ev: [[3, 'hulPrintA'], [9, 'hulPrintB'], [17, 'hulPrintC'], [28, 'hulPrintsBurst']],
    cancel: ['X'], cw: [29, 44],
  },

  // ---------- chute ↓ ----------
  KD2: {
    name: 'Pá de Raposa', s: 5, a: 4, r: 17,
    anim: [[0, 'hulSweep'], [2, { p: 'hulScoopW', gh: 0.2 }, 'o'], [5, { p: 'hulScoop', gh: 0.8 }, 'snap'], [9, { p: 'hulScoop', gh: 0.3 }], [16, { p: 'hulScoopW', gh: 0 }, 'o'], [26, 'ready', 'sine']],
    vel: [[0, 0], [2, 340], [6, 60], [8, 0]],
    hits: [{ f: 5, n: 4, seg: HUL_LEG, pad: 24, dmg: 36, stun: 26, bstun: 12, kb: [80, -460], akb: [70, -440], stop: 5, h: 'low', fx: 'hulKick', sfx: 'hulKick' }],
  },
  // fogos do pântano: fogos-fátuos sobem do chão sob ele e o seguram; duas varridas baixas e o calcanhar de cima crava
  KCD: {
    name: 'Fogos do Pântano', s: 3, a: 28, r: 28, multi: true,
    anim: [
      [0, 'hulScoop'], [1, { p: 'hulSweepW', gh: 0.2 }, 'o'], [3, { p: 'hulMarshOn', gh: 0.8 }, 'snap'], [8, 'hulMarshOn'],
      [11, { p: 'hulCrane' }, 'o'], [13, { p: 'hulMarshA', gh: 0.7 }, 'snap'], [16, { p: 'hulSweepW' }, 'o'], [19, { p: 'hulMarshB', gh: 0.7 }, 'snap'],
      [23, { p: 'hulCrane', gh: 0.2 }, 'o'], [27, { p: 'hulAxeUp', gh: 0.4 }, 'o'], [29, { p: 'hulAxeUp', hip: [-4, -94] }], [31, { p: 'hulAxeDown', gh: 1 }, 'snap'], [37, 'hulAxeDown'], [47, { p: 'hulCrouch', gh: 0 }, 'o'], [59, 'ready', 'sine'],
    ],
    vel: [[0, 0], [1, 260], [4, 0], [11, 80], [14, 0]],
    hits: [
      { f: 3, n: 4, box: [10, -190, 170, 190], dmg: 24, stun: 34, bstun: 10, kb: [0, 0], stop: 4, h: 'low', fx: 'hulWispHit', sfx: 'hulWispRise' },
      { f: 13, n: 2, seg: HUL_LEG, pad: 24, dmg: 26, stun: 28, bstun: 10, kb: [10, 0], stop: 4, h: 'low', fx: 'hulKick', sfx: 'hulKick' },
      { f: 19, n: 2, seg: HUL_HEEL, pad: 24, dmg: 26, stun: 30, bstun: 10, kb: [10, 0], stop: 4, h: 'low', fx: 'hulKick', sfx: 'hulKick' },
      { f: 31, n: 4, seg: HUL_LEG, pad: 28, dmg: 64, stun: 34, bstun: 16, kb: [80, 950], akb: [80, 1050], kd: true, gb: true, stop: 10, h: 'high', fx: 'hulHuge', sfx: 'hulFoxBlast', big: 2 },
    ],
    ev: [[3, 'hulMarshFx'], [31, 'hulMarshSlam']],
    script(M, F, O, f) {
      if (f <= 6 && !(F.hitMask & 1)) chaseTo(F, O, 76, 720);
      hulGrip(M, F, O, f, 4, 30, { joint: 'hF', dx: 44, k: 0.34, ground: true, anim: 'hulDazed' });
    },
    cancel: ['X'], cw: [32, 48],
  },

  // ---------- chute ↑ ----------
  KU2: {
    name: 'Degrau no Ar', s: 6, a: 4, r: 18, landEnds: true, landLag: 8,
    anim: [[0, 'hulMoonKickTop'], [2, { p: 'hulTuck', gh: 0.3 }, 'o'], [6, { p: 'hulAirUp', gh: 0.8 }, 'snap'], [10, { p: 'hulAirUp', gh: 0.3 }], [18, { p: 'hulFall', gh: 0 }, 'o'], [28, 'hulFall']],
    script(M, F, O, f) { if (f === 2) leapAfter(F, O, -1150, 260); },
    hits: [{ f: 6, n: 4, seg: HUL_LEG, pad: 24, dmg: 38, stun: 30, kb: [60, -760], akb: [60, -820], stop: 5, h: 'mid', fx: 'hulKick', sfx: 'hulKick' }],
    ev: [[2, 'hulMoonArc']],
  },
  // roda da raposa branca: as nove caudas fecham uma roda em volta dos dois no ar; dois chutes dentro dela e o calcanhar crava
  KCU: {
    name: 'Roda da Raposa Branca', s: 3, a: 27, r: 22, multi: true, landEnds: true, landLag: 10,
    anim: [
      [0, 'hulAirUp'], [1, { p: 'hulWheelOn', hF: [34, -12] }, 'o'], [3, { p: 'hulWheelOn', gh: 0.7 }, 'snap'], [8, { p: 'hulWheelOn' }],
      [10, { p: 'hulWheelA', gh: 0.7 }, 'snap'], [14, { p: 'hulWheelOn' }, 'o'], [17, { p: 'hulWheelB', gh: 0.7 }, 'snap'], [21, { p: 'hulWheelOn', gh: 0.2 }, 'o'],
      [25, { p: 'hulWheelAxeW', gh: 0.4 }, 'o'], [28, { p: 'hulWheelAxeW', hip: [0, -96] }], [30, { p: 'hulWheelAxe', gh: 1 }, 'snap'], [36, { p: 'hulWheelAxe' }], [44, { p: 'hulFall', gh: 0 }, 'o'], [52, { p: 'hulFall' }, 'sine'],
    ],
    impulse: [[1, -700, 30], [10, -420, 10], [17, -360, 10], [24, -300, 0], [32, 900, 0]],
    hits: [
      { f: 3, n: 3, box: [-30, -200, 190, 200], dmg: 22, stun: 28, kb: [20, -460], akb: [20, -460], stop: 3, h: 'mid', fx: 'hulTailHit', sfx: 'hulTailWhip', hulTail: true },
      { f: 10, n: 2, seg: HUL_LEG, pad: 26, dmg: 26, stun: 28, kb: [10, -420], akb: [10, -420], stop: 4, h: 'mid', fx: 'hulKick', sfx: 'hulKick' },
      { f: 17, n: 2, seg: HUL_HEEL, pad: 26, dmg: 28, stun: 28, kb: [10, -400], akb: [10, -400], stop: 4, h: 'mid', fx: 'hulKick', sfx: 'hulKick' },
      { f: 30, n: 4, seg: HUL_LEG, pad: 28, dmg: 62, stun: 36, kb: [80, 950], akb: [80, 1150], gb: true, stop: 10, h: 'high', fx: 'hulHuge', sfx: 'hulFoxBlast', big: 2 },
    ],
    ev: [[3, 'hulWheelFx'], [30, 'hulWheelDrop']],
    script(M, F, O, f) { hulGrip(M, F, O, f, 4, 29, { joint: 'hF', dy: 128, dx: 30, k: 0.5 }); },
    cancel: ['X'], cw: [31, 44],
  },

  // ---------- chute ← ----------
  KB2: {
    name: 'Gancho de Calcanhar', s: 8, a: 4, r: 18,
    anim: [[0, { p: 'ready', turn: 2 }], [3, { p: 'hulChamber', turn: 2.5 }, 'i2'], [8, { p: 'hulHookKick', turn: 3, gh: 0.7 }, 'snap'], [12, { p: 'hulHookKick', turn: 3.1, gh: 0.3 }], [20, { p: 'ready', turn: 4, gh: 0 }, 'o'], [30, { p: 'ready', turn: 4 }]],
    vel: [[0, 0], [3, 640], [8, 120], [10, 0]],
    hits: [{ f: 8, n: 4, seg: HUL_HEEL, pad: 26, dmg: 36, stun: 24, bstun: 15, kb: [0, 0], pullTo: 86, stop: 5, h: 'mid', fx: 'hulKick', sfx: 'hulKick' }],
  },
  // lanterna virada: a rasteira o levanta e uma lanterna de papel acende em volta dele; ela escorrega por baixo, chuta a lanterna
  // do outro lado e o coice estoura tudo
  KCB: {
    name: 'Lanterna Virada', s: 3, a: 28, r: 26, multi: true,
    anim: [
      [0, { p: 'ready', turn: 0 }], [2, { p: 'hulSlideW', gh: 0.2 }, 'o'], [5, { p: 'hulSlide', gh: 0.9 }, 'snap'], [12, { p: 'hulSlide', gh: 0.6 }],
      [15, { p: 'hulSlideUp', gh: 0.3 }, 'o'], [18, { p: 'hulLanternKick', gh: 0.8 }, 'snap'], [21, 'hulCrane', 'o'],
      [25, { p: 'hulChamber', turn: 0.5 }, 'i2'], [31, { p: 'hulBackKick', turn: 1, gh: 1 }, 'snap'], [36, { p: 'hulBackKick', turn: 1.15, gh: 0.3 }], [44, { p: 'ready', turn: 2, gh: 0 }, 'o'], [57, { p: 'ready', turn: 2 }, 'sine'],
    ],
    vel: [[0, 0], [30, 0], [31, 240], [35, 0]],
    noPush: [3, 16],
    script(M, F, O, f) {
      hulPassThrough(M, F, O, f, 4, 8, 78);
      if (f === 14) hulFaceOpp(F, O);
      if (f >= 6 && f <= 30 && (F.hitMask & 1) && HUL_HELD_ST.has(O.st) && O.hp > 0) {
        if (O.st === 'hitstun' || O.y > -44) { setState(O, 'juggle'); O.stunT = 12; }
        O.y = lerp(O.y, -44, 0.3); O.vx = 0; O.vy = 0; O.grav = 1; O.stunT = Math.max(O.stunT, O.sf + 8);
        if (O.anim !== 'hulHeld') playAnim(O, 'hulHeld');
      }
    },
    hits: [
      { f: 5, n: 4, seg: HUL_LEG_HIP, pad: 24, dmg: 26, stun: 44, bstun: 12, kb: [0, 0], stop: 4, h: 'low', fx: 'hulKick', sfx: 'hulLantern' },
      { f: 18, n: 3, seg: HUL_LEG_HIP, pad: 28, dmg: 30, stun: 34, bstun: 12, kb: [0, 0], stop: 5, h: 'mid', fx: 'hulKick', sfx: 'hulKick' },
      { f: 31, n: 4, seg: HUL_HEEL_HIP, pad: 30, dmg: 74, stun: 34, bstun: 16, kb: [1020, -280], akb: [1020, -300], wb: true, stop: 10, h: 'mid', fx: 'hulHuge', sfx: 'hulFoxBlast', big: 2 },
    ],
    ev: [[5, 'hulLanternFx'], [31, 'hulLanternBurst']],
    cancel: ['X'], cw: [32, 48],
  },
});
