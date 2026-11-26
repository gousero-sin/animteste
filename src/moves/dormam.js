// Golpes de Dormam, o Soberano da Dimensão Negra — mecânica determinística da Dimensão Negra e 10 golpes de base.
// Especiais, projéteis, supremo em 3 atos e IA em dormam-special.js; golpes por direção, Colapso das Fendas (HD),
// aéreos ↓ e LC em dormam-plus.js; etapas 2 e 9 combos fluidos restantes em dormam-combos.js.
//
// MECÂNICA DE ASSINATURA — DIMENSÃO NEGRA (100% determinística na simulação, prefixo `drm`):
//  - F.drmRifts (até 2 Fendas Espaciais abertas no palco, duração 420 quadros cada) e F.drmPower (0..3 Poder Dimensional).
//  - Cada Fenda ativa carrega passivamente Poder Dimensional (+1 a cada 180 quadros-fenda) e amplifica o dano de
//    feitiços/especiais em +10% por Fenda (até +20% com 2 Fendas).
//  - SN (Chama Faltine): dispara bola de fogo Faltine; cada Fenda ativa ecoa um raio espacial secundário rumo ao alvo.
//  - SD (Fenda da Dimensão Negra): rasga e fixa uma Fenda Espacial na zona do oponente; especiais bem-sucedidos também
//    podem rasgar uma Fenda se houver espaço.
//  - SB (Compressão Planar): campo de distorção que reflete/absorve projéteis (`reflect` + `drmAbsorbHit`), puxa inimigos
//    próximos e concede +1 Poder Dimensional.
//  - HD (Colapso das Fendas): detona todas as Fendas ativas no palco em explosões espaciais massivas!
'use strict';

const DRM_RIFT_MAX = 2, DRM_RIFT_LIFE = 420, DRM_POWER_MAX = 3;
const DRM_CHARGE_STEP = 180, DRM_RIFT_DMG_PER = 0.10;
const DRM_SPEC_RIFT_CD = 70;
const DRM_PROJS = new Set(['drmFaltine', 'drmRiftBolt', 'drmAirOrb', 'drmRiftBlast']);

const DRM_SPELL = ['sh', 'eF', 'hF', 'sigil'];
const DRM_PALM = ['eF', 'hF', 'sigil'];
const DRM_HAND = ['sh', 'eF', 'hF'];
const DRM_BACK_HAND = ['sh', 'eB', 'hB'];
const DRM_BOOT = ['hip', 'kF', 'fF'];
const DRM_LOW_BOOT = ['kF', 'fF'];
const DRM_BACK_BOOT = ['hip', 'kB', 'fB'];

const drmLim = () => ARENA.half - ARENA.wallPad;
const drmLive = M => M.phase === 'fight' && !M.cine;

function drmInit(M, F) {
  if (F.drmRound === M.round) return;
  F.drmRound = M.round;
  F.drmRifts = [];
  F.drmPower = 0;
  F.drmChargeT = 0;
  F.drmRiftSeq = 0;
  F.drmShieldF = 0;
  F.drmSpecRiftCD = 0;
}

function drmAddPower(M, F, d, why) {
  if (!d) return;
  const prev = F.drmPower || 0;
  const next = clamp(prev + d, 0, DRM_POWER_MAX);
  F.drmPower = next;
  if (next > prev && M && drmLive(M)) {
    emit(M, 'drmPowerUp', F, { power: next, why: why || '' });
  }
}

function drmOpenRift(M, F, x, y, why) {
  drmInit(M, F);
  const lim = drmLim() - 28;
  const rx = clamp(x, -lim, lim);
  const ry = clamp(y, -260, -56);
  if (F.drmRifts.length >= DRM_RIFT_MAX) {
    const old = F.drmRifts.shift();
    if (M && drmLive(M)) emit(M, 'drmRiftFade', F, { px: old.x, py: old.y, replaced: true });
  }
  const rf = { id: ++F.drmRiftSeq, x: rx, y: ry, life: DRM_RIFT_LIFE, maxLife: DRM_RIFT_LIFE, pulse: 1 };
  F.drmRifts.push(rf);
  if (M && drmLive(M)) emit(M, 'drmRiftOpen', F, { px: rx, py: ry, count: F.drmRifts.length, why: why || '' });
  return rf;
}

function drmEchoRifts(M, F, O) {
  drmInit(M, F);
  if (!F.drmRifts.length) return 0;
  let fired = 0;
  for (let i = 0; i < F.drmRifts.length; i++) {
    const rf = F.drmRifts[i];
    rf.pulse = 1;
    spawnProjectile(M, F, O, 'drmRiftBolt', { rx: rf.x, ry: rf.y, tx: O.x, ty: O.y - 96 });
    emit(M, 'drmRiftEcho', F, { px: rf.x, py: rf.y, tx: O.x, ty: O.y - 96 });
    fired++;
  }
  return fired;
}

function drmCollapseRifts(M, F, O) {
  drmInit(M, F);
  if (!F.drmRifts.length) return 0;
  const list = F.drmRifts.slice();
  F.drmRifts = [];
  const pw = F.drmPower || 0;
  for (let i = 0; i < list.length; i++) {
    const rf = list[i];
    spawnProjectile(M, F, O, 'drmRiftBlast', { rx: rf.x, ry: rf.y, power: pw });
    emit(M, 'drmRiftCollapse', F, { px: rf.x, py: rf.y, power: pw });
  }
  if (pw > 0) F.drmPower = Math.max(0, pw - 1);
  return list.length;
}

function drmIsSpell(A, h, P) {
  if (h.drmSpell === false) return false;
  if (h.drmSpell) return true;
  if (P) return DRM_PROJS.has(P.type);
  const mv = moveOf(A);
  return !!(mv && (mv.tier >= 3 || mv.special) && !mv.super);
}

function drmOnTick(M, F) {
  drmInit(M, F);
  if (F.drmShieldF > 0) F.drmShieldF--;
  if (F.drmSpecRiftCD > 0) F.drmSpecRiftCD--;
  if (!drmLive(M)) return;
  if (F.drmRifts.length > 0) {
    const keep = [];
    for (let i = 0; i < F.drmRifts.length; i++) {
      const rf = F.drmRifts[i];
      rf.life--;
      if (rf.pulse > 0) rf.pulse = Math.max(0, rf.pulse - 0.06);
      if (rf.life > 0) keep.push(rf);
      else emit(M, 'drmRiftFade', F, { px: rf.x, py: rf.y });
    }
    F.drmRifts = keep;
    if (F.drmRifts.length > 0 && F.drmPower < DRM_POWER_MAX) {
      F.drmChargeT += F.drmRifts.length;
      if (F.drmChargeT >= DRM_CHARGE_STEP) {
        F.drmChargeT -= DRM_CHARGE_STEP;
        drmAddPower(M, F, 1, 'rift');
      }
    }
  } else {
    F.drmChargeT = 0;
  }
}

function drmModHit(M, A, D, h, p, P) {
  drmInit(M, A);
  if (!drmIsSpell(A, h, P)) return h;
  const rn = A.drmRifts.length;
  const pw = A.drmPower || 0;
  if (rn === 0 && pw === 0) return h;
  const mult = 1 + rn * DRM_RIFT_DMG_PER;
  const mv = !P ? moveOf(A) : null;
  const isSpec = !!(P || (mv && (mv.special || A.mv === 'HD')));
  const dmg = Math.max(1, Math.round(h.dmg * mult));
  const bstun = (h.bstun || 10) + (isSpec ? pw : 0);
  const chip = (h.chip || 0) + (isSpec && rn > 0 ? rn : 0);
  void M; void D; void p;
  return Object.assign({}, h, { dmg, bstun, chip, drmResonance: rn });
}

function drmOnContact(M, A, D, r, h, p, P) {
  drmInit(M, A);
  if (!drmLive(M) || r !== 'hit') return;
  if (!P && !h.cine) {
    const mv = moveOf(A);
    if (mv && mv.special && (A.mv === 'SF' || A.mv === 'SU' || A.mv === 'JSD')) {
      if (A.drmSpecRiftCD <= 0 && A.drmRifts.length < DRM_RIFT_MAX) {
        A.drmSpecRiftCD = DRM_SPEC_RIFT_CD;
        drmOpenRift(M, A, p[0], Math.min(-78, p[1]), A.mv);
      }
      if (A.drmPower < DRM_POWER_MAX) drmAddPower(M, A, 1, A.mv);
    }
  }
  void D;
}

function drmAbsorbHit(M, D, A, hit, p, P) {
  drmInit(M, D);
  if (!P) return false;
  const inSB = D.st === 'attack' && D.mv === 'SB' && D.mf >= 3 && D.mf <= 18;
  if (!inSB && D.drmShieldF <= 0) return false;
  killProj(M, P, 'drmAbsorb');
  drmAddPower(M, D, 1, 'absorb');
  emit(M, 'drmAbsorb', D, { px: p[0], py: p[1], ptype: P.type });
  void A; void hit;
  return true;
}

Object.assign(DRM_DEF, {
  onTick: drmOnTick,
  modHit: drmModHit,
  onContact: drmOnContact,
  absorbHit: drmAbsorbHit,
});

// ---------- Ajudas determinísticas de coreografia dos combos ----------
function drmGoTo(F, tx, ty) {
  const lim = drmLim();
  tx = clamp(tx, -lim, lim);
  ty = Math.min(0, ty);
  F.vx = (tx - F.x) / DT;
  F.vy = (ty - F.y) / DT - statsOf(F).gravity * F.grav * DT;
}

function drmHoldAt(O, x, y, k, anim) {
  if (O.st === 'hitstun') { setState(O, 'juggle'); O.stunT = 12; }
  O.x = lerp(O.x, clamp(x, -drmLim(), drmLim()), k);
  O.y = Math.min(-2, lerp(O.y, y, k));
  O.vx = 0; O.vy = 0; O.grav = 1; O.noPush = 1;
  O.stunT = Math.max(O.stunT, O.sf + 8);
  if (anim && O.anim !== anim) playAnim(O, anim);
}

const DRM_HELD_ST = new Set(['hitstun', 'juggle']);
const drmCanHold = (F, O) => (F.hitMask & 1) && DRM_HELD_ST.has(O.st) && O.hp > 0 && F.connected && F.confirmed;

function drmPin(M, F, O, f, f0, f1, anim) {
  if (f < f0 || f > f1 || !drmCanHold(F, O)) return false;
  if (O.y < -2) { drmHoldAt(O, O.x, O.y, 0.45, anim === 'hitLow' ? 'airHit' : anim || 'drmHeld'); return true; }
  O.vx = 0; O.noPush = 1;
  O.stunT = Math.max(O.stunT, O.sf + 8);
  if (anim && O.anim !== anim) playAnim(O, anim);
  if (f === f1) O.noPush = 0;
  void M;
  return true;
}

const drmFaceO = (F, O) => { F.face = sgn(O.x - F.x) || F.face; };

// ---------- Poses dos 10 golpes de base ----------
Object.assign(DRM_DEF.poses, drmPoses({
  // L1: Palma Faltine
  drmPalmW: { hip: [-8, -86], ln: -6, hd: -2, hF: [16, -24], hB: [-26, 10], fF: [28, 0], fB: [-34, 0], pl: 18, pa: -60, aux: 0, glow: 0.45 },
  drmPalm: { hip: [14, -82], ln: 16, hd: -8, hF: [56, -12], hB: [-30, 14], fF: [46, 0], fB: [-32, -2], pl: 40, pa: -8, aux: 0, glow: 0.8 },
  drmPalmOver: { hip: [16, -80], ln: 18, hd: -6, hF: [54, -4], hB: [-32, 18], fF: [48, 0], fB: [-34, -2], pl: 30, pa: 4, aux: 0, glow: 0.35 },
  drmSpellEnd: { hip: [6, -86], ln: 8, hd: -4, hF: [42, -12], hB: [-28, 12], fF: [36, 0], fB: [-30, 0], pl: 20, pa: -40, aux: 0 },
  // L2: Corte do Abismo (lâmina planar aux: 1)
  drmBladeW: { hip: [0, -82], ln: 6, hd: -2, hF: [14, 18], hB: [-26, 20], fF: [34, 0], fB: [-34, 0], pl: 24, pa: 56, aux: 1, glow: 0.5 },
  drmBlade: { hip: [18, -80], ln: 20, hd: -10, hF: [58, -20], hB: [-28, 14], fF: [52, 0], fB: [-36, -4], pl: 62, pa: -18, aux: 1, glow: 0.85 },
  drmBladeOver: { hip: [20, -82], ln: 16, hd: -12, hF: [52, -32], hB: [-30, 12], fF: [52, 0], fB: [-36, -4], pl: 46, pa: -42, aux: 1, glow: 0.4 },
  // H: Esmagamento Planar (mão espectral aux: 2)
  drmCrushW: { hip: [-14, -90], ln: -16, hd: -14, hF: [12, -52], hB: [-24, -34], fF: [28, 0], fB: [-42, 0], pl: 44, pa: -102, aux: 2, glow: 0.75 },
  drmCrush: { hip: [22, -74], ln: 32, hd: -4, hF: [58, 8], hB: [-24, 18], fF: [58, 0], fB: [-40, -4], pl: 64, pa: 14, aux: 2, glow: 1 },
  drmCrushOver: { hip: [24, -68], ln: 38, hd: 4, hF: [56, 20], hB: [-22, 24], fF: [60, 0], fB: [-40, -2], pl: 48, pa: 28, aux: 2, glow: 0.5 },
  // HF: Lança da Dimensão Negra (aux: 4)
  drmLanceW: { hip: [-16, -78], ln: 10, hd: -6, hF: [-4, -8], hB: [-34, 14], fF: [28, 0], fB: [-48, 0], pl: 32, pa: -6, aux: 4, glow: 0.7 },
  drmLance: { hip: [28, -74], ln: 34, hd: -14, hF: [62, -10], hB: [-30, 10], fF: [66, 0], fB: [-40, -8], pl: 78, pa: -4, aux: 4, glow: 1 },
  drmLanceOver: { hip: [30, -72], ln: 36, hd: -10, hF: [60, -4], hB: [-30, 14], fF: [68, 0], fB: [-40, -6], pl: 56, pa: 4, aux: 4, glow: 0.5 },
  // HU: Ascensão do Vazio
  drmRiseSpellW: { hip: [-6, -64], ln: 26, hd: -4, hF: [26, 26], hB: [-18, 28], fF: [36, 0], fB: [-40, 0], pl: 26, pa: 56, aux: 1, glow: 0.5 },
  drmRiseSpell: { hip: [12, -94], ln: -14, hd: -22, hF: [44, -50], hB: [-26, -14], fF: [46, 0], fB: [-28, -6], pl: 68, pa: -76, aux: 1, glow: 0.95 },
  drmRiseSpellTop: { hip: [8, -96], ln: -20, hd: -26, hF: [30, -58], hB: [-28, -22], fF: [42, 0], fB: [-26, -8], pl: 50, pa: -96, aux: 1, glow: 0.5 },
  // K: Chute do Éter
  drmKickW: { hip: [-10, -88], ln: -6, hd: -2, hF: [30, -14], hB: [-22, 16], fF: [20, -34], fB: [-24, 0], pl: 18, pa: -50, aux: 0 },
  drmKick: { hip: [12, -88], ln: -18, hd: 4, hF: [24, -10], hB: [-32, 12], fF: [84, -44], fB: [-22, 0], glow: 0.55 },
  drmKickOver: { hip: [14, -86], ln: -10, hd: 2, hF: [28, -8], hB: [-28, 16], fF: [72, -26], fB: [-24, 0] },
  // KD: Rasteira Abissal
  drmLowKickW: { hip: [-8, -56], ln: 24, hd: -4, hF: [30, 18], hB: [-14, 24], fF: [32, 0], fB: [-40, 0] },
  drmLowKick: { hip: [8, -46], ln: 36, hd: -8, hF: [24, 28], hB: [-22, 22], fF: [86, -8], fB: [-32, 0], glow: 0.5 },
  // Aéreos
  drmAirClawW: { hip: [0, -92], ln: -6, hd: -2, hF: [14, -32], hB: [-24, 4], fF: [20, -36], fB: [-14, -18], pl: 24, pa: -70, aux: 1, glow: 0.5 },
  drmAirClaw: { hip: [0, -90], ln: 20, hd: -8, hF: [56, 2], hB: [-26, 12], fF: [22, -32], fB: [-16, -14], pl: 58, pa: 12, aux: 1, glow: 0.85 },
  drmAirKneeW: { hip: [0, -92], ln: 12, hd: 0, hF: [30, -8], hB: [-26, 8], fF: [14, -46], fB: [-16, -26] },
  drmAirKnee: { hip: [0, -90], ln: -18, hd: 6, hF: [22, -4], hB: [-32, 12], fF: [78, -22], fB: [-12, -36], glow: 0.6 },
  drmAirCrushW: { hip: [0, -94], ln: -20, hd: -10, hF: [10, -54], hB: [-20, -34], fF: [18, -40], fB: [-14, -22], pl: 40, pa: -110, aux: 2, glow: 0.7 },
  drmAirCrush: { hip: [0, -88], ln: 36, hd: 10, hF: [52, 26], hB: [-20, 22], fF: [-20, -36], fB: [-36, -24], pl: 62, pa: 42, aux: 2, glow: 1 },
}));

MOVES.dormam = {
  L1: {
    name: 'Palma Faltine', s: 5, a: 3, r: 11,
    anim: [[0, 'ready'], [2, 'drmPalmW', 'o'], [5, { p: 'drmPalm', gh: 0.5 }, 'snap'], [8, { p: 'drmPalmOver', gh: 0.2 }, 'o'], [13, 'drmSpellEnd', 'sine'], [19, 'ready', 'sine']],
    vel: [[0, 0], [3, 190], [6, 0]],
    hits: [{ f: 5, n: 3, seg: DRM_SPELL, pad: 20, dmg: 32, stun: 18, bstun: 11, kb: [185, 0], stop: 4, h: 'mid', fx: 'drmSpark', sfx: 'drmCast', drmSpell: true }],
    ev: [[5, 'drmPalmFx']],
    cancel: ['L2', 'K', 'H', 'HF', 'HU', 'S', 'X'], cw: [5, 15],
  },
  L2: {
    name: 'Corte do Abismo', s: 6, a: 3, r: 13,
    anim: [[0, 'drmPalmOver'], [3, 'drmBladeW', 'o'], [6, { p: 'drmBlade', gh: 0.65 }, 'snap'], [9, { p: 'drmBladeOver', gh: 0.25 }, 'o'], [15, 'drmSpellEnd', 'sine'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 240], [7, 0]],
    hits: [{ f: 6, n: 3, seg: DRM_SPELL, pad: 22, dmg: 36, stun: 21, bstun: 12, kb: [215, 0], stop: 5, h: 'mid', fx: 'drmSlash', sfx: 'drmSlash', drmSpell: true }],
    ev: [[6, 'drmSlashFx']],
    cancel: ['H', 'HF', 'HU', 'K', 'S', 'X'], cw: [6, 17],
  },
  H: {
    name: 'Esmagamento Planar', s: 12, a: 4, r: 20,
    anim: [[0, 'ready'], [5, 'drmCrushW', 'o'], [10, { p: 'drmCrushW', hip: [-16, -92] }], [12, { p: 'drmCrush', gh: 1 }, 'snap'], [16, { p: 'drmCrushOver', gh: 0.35 }, 'o'], [25, 'drmSpellEnd', 'sine'], [36, 'ready', 'sine']],
    vel: [[0, 0], [9, 340], [15, 90], [18, 0]],
    hits: [{ f: 12, n: 4, seg: DRM_SPELL, pad: 26, dmg: 74, stun: 27, bstun: 17, kb: [460, 0], stop: 9, h: 'high', fx: 'drmHeavy', sfx: 'drmHeavy', big: 1, chip: 4, drmSpell: true }],
    ev: [[6, 'drmGlintFx'], [12, 'drmCrushFx']],
    cancel: ['S', 'X'], cw: [12, 28],
  },
  HF: {
    name: 'Lança da Dimensão Negra', s: 13, a: 5, r: 20,
    anim: [[0, 'ready'], [6, 'drmLanceW', 'o'], [10, { p: 'drmLanceW', hip: [-18, -76] }], [13, { p: 'drmLance', gh: 1 }, 'snap'], [18, { p: 'drmLanceOver', gh: 0.35 }, 'o'], [27, 'drmSpellEnd', 'sine'], [38, 'ready', 'sine']],
    vel: [[0, 0], [11, 680], [17, 260], [21, 0]],
    hits: [{ f: 13, n: 5, seg: DRM_SPELL, pad: 25, dmg: 76, stun: 28, bstun: 17, kb: [860, -160], stop: 9, wb: true, h: 'mid', fx: 'drmHeavy', sfx: 'drmHeavy', big: 1, chip: 5, drmSpell: true }],
    ev: [[10, 'drmStepFx'], [13, 'drmLanceFx']],
    cancel: ['S', 'X'], cw: [13, 28],
  },
  HU: {
    name: 'Ascensão do Vazio', s: 10, a: 5, r: 21,
    anim: [[0, 'ready'], [5, 'drmRiseSpellW', 'o'], [10, { p: 'drmRiseSpell', gh: 0.9 }, 'snap'], [15, { p: 'drmRiseSpellTop', gh: 0.3 }, 'o'], [25, 'drmSpellEnd', 'sine'], [36, 'ready', 'sine']],
    vel: [[0, 0], [5, 280], [10, 50], [12, 0]],
    hits: [{ f: 10, n: 5, seg: DRM_SPELL, pad: 26, dmg: 62, stun: 34, bstun: 14, kb: [55, -1080], stop: 7, h: 'mid', fx: 'drmSlash', sfx: 'drmHeavy', big: 1, jp: 0, drmSpell: true }],
    ev: [[10, 'drmUpperFx']],
    jc: true, cancel: ['S', 'X'], cw: [10, 26],
  },
  K: {
    name: 'Chute do Éter', s: 7, a: 4, r: 14,
    anim: [[0, 'ready'], [4, 'drmKickW', 'o'], [7, { p: 'drmKick', gh: 0.55 }, 'snap'], [11, { p: 'drmKickOver', gh: 0.15 }, 'o'], [17, 'drmSpellEnd', 'sine'], [25, 'ready', 'sine']],
    vel: [[0, 0], [3, 320], [8, 90], [10, 0]],
    hits: [{ f: 7, n: 4, seg: DRM_BOOT, pad: 22, dmg: 48, stun: 19, bstun: 13, kb: [340, 0], stop: 6, h: 'mid', fx: 'drmBoot', sfx: 'drmBoot', drmSpell: false }],
    ev: [[7, 'drmBootFx']],
    cancel: ['H', 'HF', 'HU', 'S', 'X'], cw: [7, 19],
  },
  KD: {
    name: 'Rasteira Abissal', s: 8, a: 5, r: 17,
    anim: [[0, 'ready'], [4, 'drmLowKickW', 'o'], [8, { p: 'drmLowKick', gh: 0.65 }, 'snap'], [13, { p: 'drmLowKick', fF: [76, -2], gh: 0.2 }, 'o'], [21, 'drmLowKickW', 'sine'], [30, 'ready', 'sine']],
    vel: [[0, 0], [4, 210], [9, 0]],
    hits: [{ f: 8, n: 5, seg: DRM_BOOT, pad: 22, dmg: 50, stun: 22, bstun: 12, kb: [180, 0], kd: true, stop: 6, h: 'low', fx: 'drmBoot', sfx: 'drmBoot', drmSpell: false }],
    ev: [[8, 'drmSweepFx']],
    cancel: ['S', 'X'], cw: [8, 21],
  },
  JL: {
    name: 'Garra Aérea', s: 5, a: 4, r: 11, air: true, landLag: 4,
    anim: [[0, 'drmFall'], [3, 'drmAirClawW', 'o'], [5, { p: 'drmAirClaw', gh: 0.6 }, 'snap'], [9, { p: 'drmAirClaw', pl: 44, gh: 0.2 }, 'o'], [20, 'drmFall', 'sine']],
    hits: [{ f: 5, n: 4, seg: DRM_PALM, pad: 22, dmg: 36, stun: 18, kb: [210, -180], akb: [190, -340], stop: 4, h: 'high', fx: 'drmSpark', sfx: 'drmCast', drmSpell: true }],
    ev: [[5, 'drmSlashFx']],
    cancel: ['JK', 'JH', 'JS'], cw: [5, 16],
  },
  JK: {
    name: 'Joelho Planar', s: 6, a: 6, r: 11, air: true, landLag: 5,
    anim: [[0, 'drmFall'], [3, 'drmAirKneeW', 'o'], [6, { p: 'drmAirKnee', gh: 0.7 }, 'snap'], [12, { p: 'drmAirKnee', fF: [68, -12], gh: 0.2 }, 'o'], [23, 'drmFall', 'sine']],
    hits: [{ f: 6, n: 6, seg: DRM_BOOT, pad: 22, dmg: 45, stun: 20, kb: [290, -120], akb: [270, -320], stop: 5, h: 'high', fx: 'drmBoot', sfx: 'drmBoot', drmSpell: false }],
    ev: [[6, 'drmBootFx']],
    cancel: ['JH', 'JS'], cw: [6, 18],
  },
  JH: {
    name: 'Martelo do Vazio Aéreo', s: 8, a: 8, r: 13, air: true, landLag: 9,
    anim: [[0, 'drmFall'], [4, 'drmAirCrushW', 'o'], [8, { p: 'drmAirCrush', gh: 0.9 }, 'snap'], [15, { p: 'drmAirCrush', ln: 42, gh: 0.3 }, 'o'], [29, 'drmFall', 'sine']],
    impulse: [[8, 820, 130]],
    hits: [{ f: 8, n: 8, seg: DRM_SPELL, pad: 26, dmg: 64, stun: 22, kb: [240, -220], akb: [180, 900], gb: true, stop: 8, h: 'high', fx: 'drmHeavy', sfx: 'drmHeavy', big: 1, drmSpell: true }],
    ev: [[4, 'drmGlintFx'], [8, 'drmCrushFx']],
  },
};
