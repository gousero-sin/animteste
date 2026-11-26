// Golpes de Magnus — mecânica determinística de magnetismo + manipulação de objetos do cenário (props.js),
// carga pesada polar e golpes de base (L1, L2, H, HF, HU, K, KD, JL, JK, JH).
//
// MECÂNICA DE ASSINATURA — CONTROLE FERROMAGNÉTICO (100% determinística, prefixo `mgn`):
//  - F.mgnShards (0..3, começa em 1): estilhaços/lâminas de aço magnetizados em órbita ao redor de Magnus.
//    Cada estilhaço dá +5% de dano em golpes magnéticos (`mgnMag: true`), e é gasto em SN/JS para disparos
//    perfurantes ou em X (Colapso Magnético) para bônus de dano.
//  - Props de cenário (via propsFindNear / propsHeldBy / propGrab / propLaunch / propDetonate, sempre com guarda):
//    SD puxa props próximos (priorizando `metal: true` em até 680px) para órbita ou arranca placas de aço (+1..2 cargas);
//    SN arremessa props levitados em alta velocidade com bônus metálico (ou dispara lança de aço / pulso);
//    SF repele props soltos à frente contra o rival; JSD abala props ao pousar; X detona/puxa props no colapso!
//  - Escudo de Campo Polar (SB): F.mgnShield ({ t, hp }) absorve golpes (mgnAbsorbHit), reflete/absorve projéteis
//    próximos (mgnStepShield), soma +1 mgnShards por absorção e repele atacantes corpo a corpo.
'use strict';

const MGN_SHARD_MAX = 3;
const MGN_SHARD_DMG = 0.05;
const MGN_SHIELD_LIFE = 84;
const MGN_SHIELD_HP = 95;
const MGN_SHIELD_R = 114;

const MGN_REACH = ['sh', 'hF', 'sigil'];
const MGN_HAND = ['sh', 'eF', 'hF'];
const MGN_BOOT = ['hip', 'kF', 'fF'];
const MGN_LOW_BOOT = ['kF', 'fF'];
const MGN_BACK_BOOT = ['hip', 'kB', 'fB'];

const mgnLim = () => ARENA.half - ARENA.wallPad;
const mgnLive = M => M.phase === 'fight' && !M.cine;

function mgnInit(M, F) {
  if (F.mgnRound === M.round) return;
  F.mgnRound = M.round;
  F.mgnShards = 1;
  F.mgnShield = null;
  F.mgnChargeGranted = 0;
  F.mgnHeldCount = 0;
}

function mgnAddShards(M, F, n, why) {
  mgnInit(M, F);
  const prev = F.mgnShards || 0;
  const next = clamp(prev + n, 0, MGN_SHARD_MAX);
  F.mgnShards = next;
  if (next > prev && M && mgnLive(M)) {
    emit(M, 'mgnShardGain', F, { n: next, added: next - prev, why: why || '' });
  }
  return next - prev;
}

function mgnShieldEnd(M, F, why) {
  if (!F.mgnShield) return;
  F.mgnShield = null;
  emit(M, 'mgnShieldEnd', F, { why: why || 'life' });
}

function mgnAbsorbHit(M, D, A, h, p, P) {
  mgnInit(M, D);
  if (!D.mgnShield || h.unblock || h.cine || h.grab) return false;
  const dir = h.dir || (P ? sgn(P.vx || P.face) : (sgn(D.x - A.x) || A.face));
  if (P) {
    const def = PROJ[P.type];
    if (def && !def.noReflect && !def.solid) {
      P.owner = D.slot;
      P.vx = -(P.vx || (P.face * 720)) * 1.18;
      P.face = -P.face;
      P.t = Math.min(P.t, 8);
      emit(M, 'reflect', D, { px: p[0], py: p[1] });
    } else {
      killProj(M, P, 'absorbed');
    }
  } else {
    A.hitMask |= 1 << h.idx;
    A.connected = true;
    A.vx = -dir * 380;
  }
  M.hitstop = Math.max(M.hitstop, Math.min(h.stop || 5, 7));
  D.mgnShield.hp -= h.dmg;
  mgnAddShards(M, D, 1, 'shield');
  emit(M, 'mgnShieldAbsorb', D, { px: p[0], py: p[1], dir, proj: !!P, shards: D.mgnShards });
  if (D.mgnShield.hp <= 0) mgnShieldEnd(M, D, 'broke');
  return true;
}

function mgnStepShield(M, F, O) {
  const Q = F.mgnShield;
  if (!Q) return;
  if (--Q.t <= 0) { mgnShieldEnd(M, F, 'life'); return; }
  for (const P of M.projectiles) {
    const def = PROJ[P.type];
    if (!def || P.dead || P.owner === F.slot || P.hold || def.solid || def.noReflect || (def.active && !def.active(P))) continue;
    if (Math.hypot(P.x - F.x, P.y - (F.y - 100)) > MGN_SHIELD_R) continue;
    mgnAbsorbHit(M, F, O, projHit(P), [P.x, P.y], P);
    if (!F.mgnShield) return;
  }
}

function mgnOnStart(M, F, O, id) {
  mgnInit(M, F);
  F.mgnChargeGranted = 0;
  if (id === 'SB') {
    F.mgnShield = { t: MGN_SHIELD_LIFE, hp: MGN_SHIELD_HP };
    emit(M, 'mgnShieldOn', F, { dur: MGN_SHIELD_LIFE });
  }
  void O;
}

function mgnAfterState(M, F) {
  if (F.st === 'attack' && F.chargeDone && !F.mgnChargeGranted) {
    F.mgnChargeGranted = 1;
    if (F.chargeLv === 2) {
      mgnAddShards(M, F, 1, 'charge2');
      emit(M, 'mgnPolaritySurge', F, { lv: 2, mv: F.mv });
    } else if (F.chargeLv === 1) {
      emit(M, 'mgnPolaritySurge', F, { lv: 1, mv: F.mv });
    }
  }
}

function mgnOnTick(M, F, O) {
  mgnInit(M, F);
  F.mgnHeldCount = typeof propsHeldBy === 'function' ? propsHeldBy(M, F.slot).length : 0;
  if (!mgnLive(M)) return;
  mgnStepShield(M, F, O);
}

function mgnModHit(M, A, D, h, p, P) {
  mgnInit(M, A);
  const mag = h.mgnMag || (P && P.type && P.type.startsWith('mgn'));
  if (!mag) return h;
  const shards = A.mgnShards || 0;
  const heldBonus = (A.mgnHeldCount || 0) > 0 ? 0.05 : 0;
  const mult = 1 + shards * MGN_SHARD_DMG + heldBonus;
  if (mult <= 1.001) return h;
  void D; void p;
  return Object.assign({}, h, { dmg: Math.max(1, Math.round(h.dmg * mult)) });
}

function mgnOnContact(M, A, D, r, h, p, P) {
  mgnInit(M, A);
  if (!mgnLive(M)) return;
  if (r === 'hit' && h.mgnGainShard) mgnAddShards(M, A, 1, 'hit');
  void D; void p; void P;
}

Object.assign(MGN_DEF, {
  onTick: mgnOnTick,
  afterState: mgnAfterState,
  onStart: mgnOnStart,
  modHit: mgnModHit,
  onContact: mgnOnContact,
  absorbHit: mgnAbsorbHit,
});

// ---------- ajudas determinísticas de coreografia ----------
function mgnGoTo(F, tx, ty) {
  const lim = mgnLim();
  tx = clamp(tx, -lim, lim);
  ty = Math.min(0, ty);
  F.vx = (tx - F.x) / DT;
  F.vy = (ty - F.y) / DT - statsOf(F).gravity * F.grav * DT;
}

function mgnHoldAt(O, x, y, k, anim) {
  if (O.st === 'hitstun') { setState(O, 'juggle'); O.stunT = 12; }
  O.x = lerp(O.x, clamp(x, -mgnLim(), mgnLim()), k);
  O.y = Math.min(-2, lerp(O.y, y, k));
  O.vx = 0; O.vy = 0; O.grav = 1; O.noPush = 1;
  O.stunT = Math.max(O.stunT, O.sf + 8);
  if (anim && O.anim !== anim) playAnim(O, anim);
}

const MGN_HELD_ST = new Set(['hitstun', 'juggle']);
const mgnCanHold = (F, O) => (F.hitMask & 1) && MGN_HELD_ST.has(O.st) && O.hp > 0 && F.connected && F.confirmed;

function mgnPin(M, F, O, f, f0, f1, anim) {
  if (f < f0 || f > f1 || !mgnCanHold(F, O)) return false;
  if (O.y < -2) { mgnHoldAt(O, O.x, O.y, 0.45, anim === 'hitLow' ? 'airHit' : anim || 'mgnHeld'); return true; }
  O.vx = 0; O.noPush = 1;
  O.stunT = Math.max(O.stunT, O.sf + 8);
  if (anim && O.anim !== anim) playAnim(O, anim);
  if (f === f1) O.noPush = 0;
  void M;
  return true;
}

const mgnFaceO = (F, O) => { F.face = sgn(O.x - F.x) || F.face; };

// ---------- poses dos golpes de base ----------
Object.assign(MGN_DEF.poses, mgnPoses({
  // L1: Pulso Magnético curto
  mgnJabPre: { hip: [-4, -88], ln: 0, hd: -2, hF: [26, -24], hB: [-26, 4], fF: [28, 0], fB: [-28, 0], pl: 22, pa: -40, aux: 0, glow: 0.25 },
  mgnJab: { hip: [14, -84], ln: 16, hd: -8, hF: [58, -14], hB: [-24, 14], fF: [46, 0], fB: [-30, -2], pl: 40, pa: -6, aux: 1, glow: 0.65 },
  mgnJabOver: { hip: [16, -84], ln: 18, hd: -6, hF: [56, -8], hB: [-22, 18], fF: [46, 0], fB: [-30, -2], pl: 30, pa: 6, aux: 0, glow: 0.3 },
  // L2: Talho de Lâmina Polar
  mgnSlashW: { hip: [-2, -84], ln: 4, hd: -2, hF: [16, 12], hB: [-30, 8], fF: [34, 0], fB: [-34, 0], pl: 26, pa: 45, aux: 1, glow: 0.4 },
  mgnSlash: { hip: [18, -82], ln: 20, hd: -10, hF: [60, -22], hB: [-22, 16], fF: [50, 0], fB: [-32, -4], pl: 46, pa: -18, aux: 1, glow: 0.8 },
  mgnSlashOver: { hip: [18, -84], ln: 16, hd: -10, hF: [52, -32], hB: [-24, 14], fF: [48, 0], fB: [-32, -4], pl: 28, pa: -36, aux: 0, glow: 0.35 },
  // H: Esmagamento Polar (carregável!)
  mgnCrushPre: { hip: [-8, -88], ln: -4, hd: -4, hF: [28, -42], hB: [-24, -18], fF: [28, 0], fB: [-34, 0], pl: 28, pa: -82, aux: 4, glow: 0.45 },
  mgnCrushW: { hip: [-14, -92], ln: -14, hd: -12, hF: [14, -58], hB: [-30, -34], fF: [24, -2], fB: [-40, 0], pl: 36, pa: -110, aux: 4, glow: 0.85 },
  mgnCrush: { hip: [22, -74], ln: 32, hd: -6, hF: [58, 6], hB: [-10, 18], fF: [56, 0], fB: [-36, -4], pl: 52, pa: 14, aux: 2, glow: 1 },
  mgnCrushOver: { hip: [24, -70], ln: 36, hd: 2, hF: [54, 18], hB: [-12, 22], fF: [58, 0], fB: [-36, -2], pl: 34, pa: 26, aux: 0, glow: 0.45 },
  // HF: Estaca de Ferro (carregável!)
  mgnLancePre: { hip: [-10, -84], ln: 4, hd: -4, hF: [12, -12], hB: [-28, 8], fF: [28, 0], fB: [-38, 0], pl: 26, pa: -10, aux: 1, glow: 0.4 },
  mgnLanceW: { hip: [-18, -80], ln: 10, hd: -6, hF: [-4, -10], hB: [-36, 12], fF: [24, 0], fB: [-46, 0], pl: 32, pa: 0, aux: 1, glow: 0.8 },
  mgnLance: { hip: [28, -74], ln: 34, hd: -14, hF: [62, -12], hB: [-18, 12], fF: [66, 0], fB: [-38, -6], pl: 58, pa: -2, aux: 1, glow: 1 },
  mgnLanceOver: { hip: [30, -72], ln: 36, hd: -10, hF: [60, -6], hB: [-20, 16], fF: [68, 0], fB: [-38, -4], pl: 38, pa: 4, aux: 0, glow: 0.45 },
  // HU: Espiral Ascendente
  mgnUpW: { hip: [-6, -68], ln: 20, hd: -4, hF: [24, 20], hB: [-18, 22], fF: [34, 0], fB: [-36, 0], pl: 24, pa: 38, aux: 2, glow: 0.45 },
  mgnUp: { hip: [12, -94], ln: -10, hd: -20, hF: [44, -48], hB: [-26, -12], fF: [42, 0], fB: [-26, -4], pl: 52, pa: -68, aux: 1, glow: 0.95 },
  mgnUpTop: { hip: [6, -98], ln: -16, hd: -22, hF: [28, -56], hB: [-32, -18], fF: [38, 0], fB: [-24, -8], pl: 34, pa: -88, aux: 0, glow: 0.45 },
  // K & KD: chutes de bota blindada
  mgnKickW: { hip: [-8, -88], ln: -6, hd: -2, hF: [32, -18], hB: [-26, 10], fF: [20, -34], fB: [-24, 0], pl: 18, pa: -50, aux: 0 },
  mgnKick: { hip: [12, -88], ln: -16, hd: 4, hF: [26, -14], hB: [-34, 12], fF: [84, -44], fB: [-22, 0], glow: 0.35 },
  mgnKickOver: { hip: [12, -86], ln: -10, hd: 2, hF: [30, -16], hB: [-30, 14], fF: [68, -22], fB: [-24, 0] },
  mgnSweepW: { hip: [-8, -58], ln: 22, hd: -4, hF: [30, 16], hB: [-18, 22], fF: [30, 0], fB: [-38, 0] },
  mgnSweep: { hip: [8, -46], ln: 34, hd: -8, hF: [24, 24], hB: [-24, 20], fF: [88, -8], fB: [-30, 0], glow: 0.35 },
  // Aéreos
  mgnAirJabW: { hip: [0, -92], ln: -4, hd: -2, hF: [18, -32], hB: [-26, -6], fF: [20, -34], fB: [-14, -18], pl: 24, pa: -50, aux: 1, glow: 0.4 },
  mgnAirJab: { hip: [0, -90], ln: 18, hd: -8, hF: [56, -4], hB: [-24, 12], fF: [22, -30], fB: [-16, -12], pl: 44, pa: 10, aux: 1, glow: 0.7 },
  mgnAirKickW: { hip: [0, -92], ln: 12, hd: 0, hF: [30, -16], hB: [-26, 6], fF: [14, -44], fB: [-16, -26] },
  mgnAirKick: { hip: [0, -90], ln: -18, hd: 6, hF: [26, -10], hB: [-32, 12], fF: [80, -18], fB: [-12, -34], glow: 0.45 },
  mgnAirSlamW: { hip: [0, -96], ln: -18, hd: -10, hF: [18, -54], hB: [-24, -36], fF: [18, -38], fB: [-14, -20], pl: 32, pa: -104, aux: 4, glow: 0.65 },
  mgnAirSlam: { hip: [0, -88], ln: 34, hd: 8, hF: [50, 24], hB: [-14, 20], fF: [-18, -36], fB: [-36, -24], pl: 48, pa: 42, aux: 2, glow: 0.95 },
}));

MOVES.magnus = {
  L1: {
    name: 'Pulso de Ferro', s: 5, a: 3, r: 11,
    anim: [[0, 'ready'], [2, 'mgnJabPre', 'o'], [5, { p: 'mgnJab', gh: 0.45 }, 'snap'], [8, { p: 'mgnJabOver', gh: 0.2 }, 'o'], [19, 'ready', 'sine']],
    vel: [[0, 0], [3, 210], [6, 0]],
    hits: [{ f: 5, n: 3, seg: MGN_REACH, pad: 18, dmg: 32, stun: 18, bstun: 11, kb: [195, 0], stop: 4, h: 'mid', fx: 'mgnPulse', sfx: 'mgnPulse', mgnMag: true }],
    ev: [[5, 'mgnSwipeFx']],
    cancel: ['L2', 'K', 'H', 'HF', 'HU', 'S', 'X'], cw: [5, 15],
  },
  L2: {
    name: 'Talho Polar', s: 6, a: 3, r: 13,
    anim: [[0, 'mgnJabOver'], [3, 'mgnSlashW', 'o'], [6, { p: 'mgnSlash', gh: 0.6 }, 'snap'], [9, { p: 'mgnSlashOver', gh: 0.2 }, 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 240], [7, 0]],
    hits: [{ f: 6, n: 3, seg: MGN_REACH, pad: 19, dmg: 36, stun: 21, bstun: 12, kb: [225, 0], stop: 5, h: 'mid', fx: 'mgnSteel', sfx: 'mgnSteel', mgnMag: true }],
    ev: [[6, 'mgnSwipeFx']],
    cancel: ['H', 'HF', 'HU', 'K', 'S', 'X'], cw: [6, 17],
  },
  H: {
    name: 'Esmagamento Polar', s: 12, a: 4, r: 19,
    charge: { at: 8, min: 15, max: 38, btn: IN.HEAVY },
    anim: [
      [0, 'ready'], [3, 'mgnCrushPre', 'o'], [8, 'mgnCrushW', 'sine'], [10, { p: 'mgnCrushW', hip: [-16, -94] }],
      [12, { p: 'mgnCrush', gh: 1 }, 'snap'], [16, { p: 'mgnCrushOver', gh: 0.35 }, 'o'], [35, 'ready', 'sine'],
    ],
    vel: [[0, 0], [11, 340], [15, 90], [18, 0]],
    hits: [{
      f: 12, n: 4, seg: MGN_REACH, pad: 24, dmg: 70, stun: 26, bstun: 17, kb: [460, 0], stop: 9, h: 'high', fx: 'mgnCrush', sfx: 'mgnCrush', big: 1, mgnMag: true,
      ch: { dmg: 116, stun: 34, bstun: 22, g: 72, gbreak: true, kb: [880, -250], akb: [880, -290], wb: true, stop: 11, big: 2, chip: 8, fx: 'mgnPolarBurst', sfx: 'mgnPolarBurst', mgnMag: true },
    }],
    ev: [[6, 'mgnGlintFx'], [12, 'mgnCrushFx']],
    cancel: ['S', 'X'], cw: [12, 28],
  },
  HF: {
    name: 'Estaca Ferromagnética', s: 12, a: 5, r: 20,
    charge: { at: 8, min: 15, max: 38, btn: IN.HEAVY },
    anim: [
      [0, 'ready'], [4, 'mgnLancePre', 'o'], [8, 'mgnLanceW', 'sine'], [10, { p: 'mgnLanceW', hip: [-20, -78] }],
      [12, { p: 'mgnLance', gh: 1 }, 'snap'], [17, { p: 'mgnLanceOver', gh: 0.35 }, 'o'], [37, 'ready', 'sine'],
    ],
    vel: [[0, 0], [11, 720], [16, 320], [20, 0]],
    hits: [{
      f: 12, n: 5, seg: MGN_REACH, pad: 24, dmg: 74, stun: 28, bstun: 17, kb: [860, -160], stop: 9, wb: true, h: 'mid', fx: 'mgnCrush', sfx: 'mgnCrush', big: 1, chip: 4, mgnMag: true,
      ch: { dmg: 120, stun: 35, bstun: 22, g: 72, gbreak: true, kb: [1040, -240], akb: [1040, -280], wb: true, stop: 11, big: 2, chip: 9, fx: 'mgnPolarBurst', sfx: 'mgnPolarBurst', mgnMag: true },
    }],
    ev: [[10, 'mgnStepFx'], [12, 'mgnThrustFx']],
    cancel: ['S', 'X'], cw: [12, 28],
  },
  HU: {
    name: 'Espiral Ascendente', s: 10, a: 5, r: 20,
    anim: [[0, 'ready'], [5, 'mgnUpW', 'o'], [10, { p: 'mgnUp', gh: 0.9 }, 'snap'], [15, { p: 'mgnUpTop', gh: 0.3 }, 'o'], [35, 'ready', 'sine']],
    vel: [[0, 0], [5, 290], [10, 50], [12, 0]],
    hits: [{ f: 10, n: 5, seg: MGN_REACH, pad: 24, dmg: 58, stun: 34, bstun: 14, kb: [60, -1080], stop: 7, h: 'mid', fx: 'mgnSteel', sfx: 'mgnCrush', big: 1, jp: 0, mgnMag: true }],
    ev: [[10, 'mgnUpFx']],
    jc: true, cancel: ['S', 'X'], cw: [10, 26],
  },
  K: {
    name: 'Chute Blindado', s: 7, a: 4, r: 14,
    anim: [[0, 'ready'], [4, 'mgnKickW', 'o'], [7, { p: 'mgnKick', gh: 0.55 }, 'snap'], [11, { p: 'mgnKickOver', gh: 0.15 }, 'o'], [25, 'ready', 'sine']],
    vel: [[0, 0], [3, 330], [8, 90], [10, 0]],
    hits: [{ f: 7, n: 4, seg: MGN_BOOT, pad: 21, dmg: 48, stun: 19, bstun: 13, kb: [350, 0], stop: 6, h: 'mid', fx: 'mgnBoot', sfx: 'mgnBoot' }],
    ev: [[7, 'mgnBootFx']],
    cancel: ['H', 'HF', 'HU', 'S', 'X'], cw: [7, 19],
  },
  KD: {
    name: 'Rasteira Magnética', s: 8, a: 5, r: 17,
    anim: [[0, 'ready'], [4, 'mgnSweepW', 'o'], [8, { p: 'mgnSweep', gh: 0.65 }, 'snap'], [13, { p: 'mgnSweep', fF: [76, -2], gh: 0.2 }, 'o'], [30, 'ready', 'sine']],
    vel: [[0, 0], [4, 210], [9, 0]],
    hits: [{ f: 8, n: 5, seg: MGN_BOOT, pad: 21, dmg: 48, stun: 22, bstun: 12, kb: [180, 0], kd: true, stop: 6, h: 'low', fx: 'mgnBoot', sfx: 'mgnBoot' }],
    ev: [[8, 'mgnSweepFx']],
    cancel: ['S', 'X'], cw: [8, 21],
  },
  JL: {
    name: 'Corte Aéreo de Aço', s: 5, a: 4, r: 11, air: true, landLag: 4,
    anim: [[0, 'mgnFall'], [3, 'mgnAirJabW', 'o'], [5, { p: 'mgnAirJab', gh: 0.6 }, 'snap'], [9, { p: 'mgnAirJab', hF: [48, 8], gh: 0.2 }, 'o'], [20, 'mgnFall', 'sine']],
    hits: [{ f: 5, n: 4, seg: MGN_REACH, pad: 20, dmg: 35, stun: 18, kb: [210, -180], akb: [190, -340], stop: 4, h: 'high', fx: 'mgnPulse', sfx: 'mgnPulse', mgnMag: true }],
    ev: [[5, 'mgnSwipeFx']],
    cancel: ['JK', 'JH', 'JS'], cw: [5, 16],
  },
  JK: {
    name: 'Chute em Levitação', s: 6, a: 6, r: 11, air: true, landLag: 5,
    anim: [[0, 'mgnFall'], [3, 'mgnAirKickW', 'o'], [6, { p: 'mgnAirKick', gh: 0.7 }, 'snap'], [12, { p: 'mgnAirKick', fF: [68, -10], gh: 0.2 }, 'o'], [23, 'mgnFall', 'sine']],
    hits: [{ f: 6, n: 6, seg: MGN_BOOT, pad: 21, dmg: 44, stun: 20, kb: [290, -120], akb: [270, -320], stop: 5, h: 'high', fx: 'mgnBoot', sfx: 'mgnBoot' }],
    ev: [[6, 'mgnBootFx']],
    cancel: ['JH', 'JS'], cw: [6, 18],
  },
  JH: {
    name: 'Impacto Gravitacional', s: 8, a: 8, r: 13, air: true, landLag: 8,
    anim: [[0, 'mgnFall'], [4, 'mgnAirSlamW', 'o'], [8, { p: 'mgnAirSlam', gh: 0.9 }, 'snap'], [16, { p: 'mgnAirSlam', ln: 40, gh: 0.3 }, 'o'], [29, 'mgnFall', 'sine']],
    impulse: [[8, 820, 140]],
    hits: [{ f: 8, n: 8, seg: MGN_REACH, pad: 24, dmg: 62, stun: 22, kb: [240, -220], akb: [180, 900], gb: true, stop: 8, h: 'high', fx: 'mgnCrush', sfx: 'mgnCrush', big: 1, mgnMag: true }],
    ev: [[4, 'mgnGlintFx'], [8, 'mgnCrushFx']],
  },
};
