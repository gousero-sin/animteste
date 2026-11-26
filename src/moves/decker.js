// Golpes de Detetive Decker — Leitura do Caso e munição de serviço
// e os 10 golpes de base (L1, L2, H, HF, HU, K, KD, JL, JK, JH).
// Especiais, projéteis, supremo Caso Encerrado e IA em decker-special.js; direcionais + HD + aéreos ↓ + LC em decker-plus.js;
// etapas 2 e os 9 combos fluidos restantes em decker-combos.js.
//
// MECÂNICAS DE ASSINATURA (100% determinísticas, sem Math.random()):
//  1) Leitura do Caso (`F.dckVuln` 0..100, `F.dckExposed` 0..300):
//     - Golpes, bloqueios e aparos revelam aberturas. Sem novas pistas, a leitura decai.
//     - 50..99 (Abertura): +14% de dano, +3 quadros de bloqueio e +5 de dano de guarda.
//     - 100 (Caso Exposto por 300 quadros): +24% de dano, +4 quadros de atordoamento e +8 de dano de guarda.
//     - Apenas a proximidade de Samael rende pistas passivas e permite atingir sua armadura a partir de 50.
//  2) Munição Tática (`F.dckAmmo` 0..6, começa em 6):
//     - SN e JS consomem 1 projétil; com 0 projéteis SN executa recarga evasiva; SB recua e recarrega.
'use strict';

const DCK_VULN_MAX = 100, DCK_OPENING = 50, DCK_EXPOSED_DUR = 300;
const DCK_CLOSE_DIST = 260, DCK_CLOSE_HEIGHT = 120, DCK_CLOSE_RATE = 0.12;
const DCK_STALE_WAIT = 180, DCK_DECAY_RATE = 0.14;
const DCK_OPENING_DMG = 0.14, DCK_OPENING_BSTUN = 3, DCK_OPENING_G = 5;
const DCK_EXPOSED_DMG = 0.24, DCK_EXPOSED_STUN = 4, DCK_EXPOSED_BSTUN = 4, DCK_EXPOSED_G = 8;
const DCK_AMMO_MAX = 6;

const DCK_HAND = ['sh', 'eF', 'hF'];
const DCK_BATON = ['sh', 'eF', 'hF', 'sigil'];
const DCK_BACK_HAND = ['sh', 'eB', 'hB'];
const DCK_BOOT = ['hip', 'kF', 'fF'];
const DCK_LOW_BOOT = ['kF', 'fF'];
const DCK_BACK_BOOT = ['hip', 'kB', 'fB'];

const dckLim = () => ARENA.half - ARENA.wallPad;
const dckLive = M => M.phase === 'fight' && !M.cine;
const dckNearSamael = (F, O) => O && O.char === 'samael'
  && Math.abs(O.x - F.x) <= DCK_CLOSE_DIST && Math.abs(O.y - F.y) <= DCK_CLOSE_HEIGHT;

function dckInit(M, F) {
  if (F.dckRound === M.round) return;
  F.dckRound = M.round;
  F.dckVuln = 0;
  F.dckExposed = 0;
  F.dckStaleT = 0;
  F.dckTier = 0;
  F.dckSamaelOpen = false;
  F.dckAmmo = DCK_AMMO_MAX;
  F.dckCoverUsed = 0;
  F.dckReloadMode = 0;
}

function dckAddVuln(M, F, amount, why) {
  if (!amount || F.dckExposed > 0) return;
  const next = clamp((F.dckVuln || 0) + amount, 0, DCK_VULN_MAX);
  F.dckVuln = next;
  F.dckStaleT = 0;
  if (next >= DCK_VULN_MAX) {
    F.dckVuln = DCK_VULN_MAX;
    F.dckExposed = DCK_EXPOSED_DUR;
    F.dckTier = 2;
    if (M && dckLive(M)) emit(M, 'dckExposed', F, { dur: DCK_EXPOSED_DUR, why: why || '' });
    return;
  }
  const tier = next >= DCK_OPENING ? 1 : 0;
  if (tier > F.dckTier) {
    F.dckTier = tier;
    if (M && dckLive(M)) emit(M, 'dckOpening', F, { vuln: Math.round(next), why: why || '' });
  }
}

function dckReloadAmmo(M, F, why) {
  F.dckAmmo = DCK_AMMO_MAX;
  if (M && dckLive(M)) emit(M, 'dckReload', F, { ammo: F.dckAmmo, why: why || '' });
}

function dckOnTick(M, F) {
  dckInit(M, F);
  if (!dckLive(M)) return;
  const O = M.fighters[1 - F.slot];
  if (!O) return;
  const nearSamael = dckNearSamael(F, O);
  const samaelOpen = nearSamael && F.dckVuln >= DCK_OPENING;
  if (samaelOpen && !F.dckSamaelOpen) emit(M, 'dckSamaelOpen', F, { target: O.slot });
  F.dckSamaelOpen = samaelOpen;

  if (F.dckExposed > 0) {
    if (--F.dckExposed === 0) {
      F.dckVuln = 25;
      F.dckTier = 0;
      F.dckStaleT = 0;
      emit(M, 'dckExposedEnd', F, {});
    }
    return;
  }

  if (nearSamael) {
    dckAddVuln(M, F, DCK_CLOSE_RATE, 'samael');
  } else {
    F.dckStaleT++;
    if (F.dckStaleT > DCK_STALE_WAIT && F.dckVuln > 0) {
      F.dckVuln = Math.max(0, F.dckVuln - DCK_DECAY_RATE);
      F.dckTier = F.dckVuln >= DCK_OPENING ? 1 : 0;
    }
  }
}

function dckOnStart(M, F, _O, id) {
  dckInit(M, F);
  F.dckCoverUsed = 0;
  F.dckReloadMode = id === 'SN' && F.dckAmmo <= 0 ? 1 : 0;
}

function dckModHit(M, A, D, h, p, P) {
  dckInit(M, A);
  const exposed = A.dckExposed > 0;
  const opening = exposed || A.dckVuln >= DCK_OPENING;
  if (!opening || h.cine) return h;

  // A proximidade de Chloe afeta apenas a resistência de Samael.
  if (D.armorT && !h.unblock && !D.smlShield && dckNearSamael(A, D) && !isBlocking(D) && !canParry(M, D)) {
    const counter = !P && D.st === 'attack' && moveOf(D)?.counter;
    if (!counter || D.mf < counter[0] || D.mf > counter[1]) {
      D.armorT = 0;
      if (dckLive(M)) emit(M, 'dckArmorStrip', A, { px: p[0], py: p[1], target: D.slot });
    }
  }

  if (exposed) {
    return Object.assign({}, h, {
      dmg: Math.max(1, Math.round(h.dmg * (1 + DCK_EXPOSED_DMG))),
      stun: (h.stun || 16) + DCK_EXPOSED_STUN,
      bstun: (h.bstun || 10) + DCK_EXPOSED_BSTUN,
      g: (h.g || 16) + DCK_EXPOSED_G,
      dckExposedHit: true,
    });
  }
  return Object.assign({}, h, {
    dmg: Math.max(1, Math.round(h.dmg * (1 + DCK_OPENING_DMG))),
    bstun: (h.bstun || 10) + DCK_OPENING_BSTUN,
    g: (h.g || 16) + DCK_OPENING_G,
  });
}

function dckOnContact(M, A, D, r, h, p, P) {
  dckInit(M, A);
  if (!dckLive(M)) return;
  if (r === 'hit') {
    const gain = h.dckVuln !== undefined ? h.dckVuln : (P ? 14 : 8);
    if (gain > 0) dckAddVuln(M, A, gain, P ? 'proj' : 'hit');
    if (h.dckExposedHit) emit(M, 'dckCritMark', A, { px: p[0], py: p[1], target: D.slot });
  } else if (r === 'block') {
    const bgain = h.dckVulnBlock !== undefined ? h.dckVulnBlock : (h.dckVuln >= 14 ? 5 : 3);
    if (bgain > 0) dckAddVuln(M, A, bgain, 'block');
  }
}

// O antebraço livre apara um único golpe corpo a corpo durante o recuo.
function dckAbsorbHit(M, D, A, hit, p, P) {
  dckInit(M, D);
  if (P || !A || D.st !== 'attack' || D.mv !== 'SB' || D.dckCoverUsed) return false;
  if (D.mf < 3 || D.mf > 13 || hit.unblock || hit.cine || hit.grab || hit.h === 'low') return false;
  D.dckCoverUsed = 1;
  A.hitMask |= 1 << hit.idx;
  A.connected = true;
  A.vx = (sgn(A.x - D.x) || D.face) * 260;
  M.hitstop = Math.max(M.hitstop, 6);
  dckAddVuln(M, D, 18, 'parry');
  emit(M, 'dckCoverParry', D, { px: p[0], py: p[1] });
  return true;
}

Object.assign(CHAR_DEFS.decker, {
  onTick: dckOnTick,
  onStart: dckOnStart,
  modHit: dckModHit,
  onContact: dckOnContact,
  absorbHit: dckAbsorbHit,
});

// ---------- ajudas de coreografia para combos fluidos ----------
function dckGoTo(F, tx, ty) {
  const lim = dckLim();
  tx = clamp(tx, -lim, lim);
  ty = Math.min(0, ty);
  F.vx = (tx - F.x) / DT;
  F.vy = (ty - F.y) / DT - statsOf(F).gravity * F.grav * DT;
}

function dckHoldAt(O, x, y, k, anim) {
  if (O.st === 'hitstun') { setState(O, 'juggle'); O.stunT = 12; }
  O.x = lerp(O.x, clamp(x, -dckLim(), dckLim()), k);
  O.y = Math.min(-2, lerp(O.y, y, k));
  O.vx = 0; O.vy = 0; O.grav = 1; O.noPush = 1;
  O.stunT = Math.max(O.stunT, O.sf + 8);
  if (anim && O.anim !== anim) playAnim(O, anim);
}

const DCK_HELD_ST = new Set(['hitstun', 'juggle']);
const dckCanHold = (F, O) => (F.hitMask & 1) && DCK_HELD_ST.has(O.st) && O.hp > 0 && F.connected && F.confirmed;

function dckPin(M, F, O, f, f0, f1, anim) {
  if (f < f0 || f > f1 || !dckCanHold(F, O)) return false;
  if (O.y < -2) { dckHoldAt(O, O.x, O.y, 0.45, anim === 'hitLow' ? 'airHit' : anim || 'airHit'); return true; }
  O.vx = 0; O.noPush = 1;
  O.stunT = Math.max(O.stunT, O.sf + 8);
  if (anim && O.anim !== anim) playAnim(O, anim);
  if (f === f1) O.noPush = 0;
  void M;
  return true;
}

const dckFaceO = (F, O) => { F.face = sgn(O.x - F.x) || F.face; };

function dckShove(F, O, dx) {
  const lim = dckLim();
  O.x = clamp(O.x + F.face * dx, -lim, lim);
  O.vx = 0;
}

function dckThrough(M, F, O, f, f0, f1, gap) {
  if (f < f0 || f > f1) return;
  const fresh = f === f0 || (F.dckThF !== f - 1 && F.dckThF !== f);
  F.dckThF = f;
  if (fresh) {
    const side = sgn(O.x - F.x) || F.face, lim = dckLim();
    F.dckPx0 = F.x;
    F.dckPx1 = clamp(O.x + side * gap, -lim, lim);
  }
  const u = Ease.io((f - f0 + 1) / (f1 - f0 + 1));
  dckGoTo(F, lerp(F.dckPx0, F.dckPx1, u), 0);
  F.noPush = 1;
  if (f === f1) { F.vx = 0; F.noPush = 0; }
  void M;
}

function dckCarryFresh(F, f, f0, f1) {
  return f >= f0 && f <= f1 && (f === f0 || (F.dckCf !== f - 1 && F.dckCf !== f));
}

function dckCarry(F, O, f, f0, f1, y1, dx, dy, ease) {
  if (f < f0 || f > f1) return;
  if (dckCarryFresh(F, f, f0, f1)) { F.dckCy0 = F.y; F.dckCx0 = F.x; }
  F.dckCf = f;
  const u = (Ease[ease || 'o'])((f - f0 + 1) / (f1 - f0 + 1));
  dckGoTo(F, F.dckCx0, lerp(F.dckCy0, y1, u));
  dckHoldAt(O, F.x + F.face * dx, F.y + dy, 0.58, 'airHit');
}

// ---------- poses dos 10 golpes de base ----------
Object.assign(CHAR_DEFS.decker.poses, dckPoses({
  // L1: jab tático CQC rápido
  dckJabW: { hip: [-6, -80], ln: 2, hd: -2, hF: [14, -4], hB: [-4, 14], fF: [30, 0], fB: [-32, 0], aux: 0 },
  dckJab: { hip: [12, -76], ln: 18, hd: -8, hF: [56, -8], hB: [4, 12], fF: [46, 0], fB: [-30, -2], aux: 0, glow: 0.25 },
  dckJabOver: { hip: [14, -75], ln: 20, hd: -6, hF: [58, -2], hB: [8, 16], fF: [48, 0], fB: [-30, -2], aux: 0 },
  // L2: saque curto de bastão tático (aux: 2, pl: 58)
  dckBatonSnapW: { hip: [-4, -78], ln: 6, hd: -2, hF: [12, 16], hB: [-6, 18], fF: [34, 0], fB: [-32, 0], aux: 2, pl: 42, pa: 35 },
  dckBatonSnap: { hip: [16, -74], ln: 22, hd: -10, hF: [54, -10], hB: [2, 12], fF: [50, 0], fB: [-32, -4], aux: 2, pl: 64, pa: -8, glow: 0.5 },
  dckBatonOver: { hip: [18, -74], ln: 18, hd: -10, hF: [50, -18], hB: [4, 14], fF: [50, 0], fB: [-32, -2], aux: 2, pl: 58, pa: -26, glow: 0.2 },
  // H: Golpe de Bastão Tático descendente
  dckClubW: { hip: [-14, -84], ln: -14, hd: -10, hF: [6, -50], hB: [-12, -16], fF: [28, 0], fB: [-40, 0], aux: 2, pl: 62, pa: -125, glow: 0.45 },
  dckClub: { hip: [20, -64], ln: 34, hd: -6, hF: [56, 14], hB: [-10, 20], fF: [58, 0], fB: [-38, -4], aux: 2, pl: 68, pa: 18, glow: 0.85 },
  dckClubOver: { hip: [22, -60], ln: 38, hd: 4, hF: [54, 26], hB: [-12, 24], fF: [60, 0], fB: [-38, -2], aux: 2, pl: 64, pa: 34, glow: 0.35 },
  // HF: Estocada de Bastão / Investida Policial
  dckDriveW: { hip: [-18, -68], ln: 12, hd: -6, hF: [-4, 10], hB: [-24, 18], fF: [28, 0], fB: [-46, 0], aux: 2, pl: 58, pa: 0, glow: 0.45 },
  dckDrive: { hip: [28, -62], ln: 36, hd: -14, hF: [60, -4], hB: [-12, 16], fF: [66, 0], fB: [-38, -8], aux: 2, pl: 70, pa: -4, glow: 0.9 },
  dckDriveOver: { hip: [30, -60], ln: 38, hd: -10, hF: [61, 2], hB: [-10, 18], fF: [68, 0], fB: [-40, -6], aux: 2, pl: 68, pa: 4, glow: 0.4 },
  // HU: Corte Ascendente de Bastão
  dckUpperW: { hip: [-8, -56], ln: 30, hd: -6, hF: [22, 32], hB: [-4, 30], fF: [36, 0], fB: [-40, 0], aux: 2, pl: 58, pa: 48, glow: 0.35 },
  dckUpper: { hip: [14, -88], ln: -12, hd: -20, hF: [44, -48], hB: [-8, 8], fF: [46, 0], fB: [-26, -6], aux: 2, pl: 68, pa: -68, glow: 0.85 },
  dckUpperTop: { hip: [8, -92], ln: -18, hd: -24, hF: [28, -56], hB: [-10, 10], fF: [42, 0], fB: [-24, -10], aux: 2, pl: 64, pa: -92, glow: 0.4 },
  // K: Chute Frontal Tático
  dckKickW: { hip: [-8, -82], ln: -4, hd: -2, hF: [24, 2], hB: [-14, 16], fF: [20, -34], fB: [-24, 0] },
  dckKick: { hip: [12, -82], ln: -16, hd: 4, hF: [20, 10], hB: [-24, 14], fF: [82, -40], fB: [-22, 0] },
  dckKickOver: { hip: [14, -80], ln: -10, hd: 2, hF: [24, 12], hB: [-20, 16], fF: [72, -22], fB: [-24, 0] },
  // KD: Rasteira de Imobilização
  dckSweepW: { hip: [-8, -52], ln: 24, hd: -6, hF: [28, 22], hB: [2, 28], fF: [32, 0], fB: [-40, 0] },
  dckSweep: { hip: [8, -40], ln: 36, hd: -8, hF: [22, 30], hB: [-18, 26], fF: [84, -8], fB: [-32, 0] },
  dckSweepOver: { hip: [10, -44], ln: 30, hd: -6, hF: [26, 26], hB: [-14, 28], fF: [74, -2], fB: [-34, 0] },
  // Aéreos JL, JK, JH
  dckAirBatonW: { hip: [0, -90], ln: -4, hd: -4, hF: [10, -28], hB: [-14, 6], fF: [22, -38], fB: [-12, -20], aux: 2, pl: 54, pa: -68 },
  dckAirBaton: { hip: [0, -88], ln: 20, hd: -8, hF: [52, 6], hB: [-10, 16], fF: [26, -34], fB: [-14, -14], aux: 2, pl: 66, pa: 10, glow: 0.45 },
  dckAirKickW: { hip: [0, -90], ln: 12, hd: 0, hF: [24, 0], hB: [-20, 12], fF: [14, -46], fB: [-16, -28] },
  dckAirKick: { hip: [0, -88], ln: -18, hd: 6, hF: [18, 8], hB: [-26, 14], fF: [78, -18], fB: [-10, -36] },
  dckAirSlamW: { hip: [0, -92], ln: -20, hd: -10, hF: [8, -54], hB: [-14, -22], fF: [20, -40], fB: [-14, -22], aux: 2, pl: 60, pa: -120, glow: 0.5 },
  dckAirSlam: { hip: [0, -86], ln: 36, hd: 8, hF: [48, 26], hB: [-12, 24], fF: [-20, -38], fB: [-36, -26], aux: 2, pl: 68, pa: 40, glow: 0.9 },
}));

MOVES.decker = {
  L1: {
    name: 'Jab de Abordagem', s: 4, a: 3, r: 10,
    anim: [[0, 'ready'], [2, 'dckJabW', 'o'], [4, { p: 'dckJab', gh: 0.45 }, 'snap'], [7, { p: 'dckJabOver', gh: 0.15 }, 'o'], [12, 'ready', 'sine'], [17, 'ready']],
    vel: [[0, 0], [2, 220], [5, 0]],
    hits: [{ f: 4, n: 3, seg: DCK_HAND, pad: 17, dmg: 30, stun: 17, bstun: 10, kb: [170, 0], stop: 4, h: 'mid', fx: 'dckCqc', sfx: 'dckPunch', dckVuln: 8 }],
    ev: [[4, 'dckSwingFx']],
    cancel: ['L2', 'K', 'H', 'HF', 'HU', 'S', 'X'], cw: [4, 14],
  },
  L2: {
    name: 'Estalo de Bastão', s: 5, a: 3, r: 12,
    anim: [[0, 'dckJabOver'], [2, 'dckBatonSnapW', 'o'], [5, { p: 'dckBatonSnap', gh: 0.6 }, 'snap'], [8, { p: 'dckBatonOver', gh: 0.2 }, 'o'], [14, 'ready', 'sine'], [20, 'ready']],
    vel: [[0, 0], [2, 260], [6, 0]],
    hits: [{ f: 5, n: 3, seg: DCK_BATON, pad: 19, dmg: 36, stun: 20, bstun: 12, kb: [210, 0], stop: 5, h: 'mid', fx: 'dckBaton', sfx: 'dckBaton', dckVuln: 14 }],
    ev: [[5, 'dckBatonFx']],
    cancel: ['H', 'HF', 'HU', 'K', 'S', 'X'], cw: [5, 16],
  },
  H: {
    name: 'Quebra-Guarda de Bastão', s: 10, a: 4, r: 18,
    anim: [[0, 'ready'], [5, 'dckClubW', 'o'], [10, { p: 'dckClub', gh: 0.95 }, 'snap'], [14, { p: 'dckClubOver', gh: 0.3 }, 'o'], [23, 'ready', 'sine'], [32, 'ready']],
    vel: [[0, 0], [6, 360], [11, 100], [14, 0]],
    hits: [{ f: 10, n: 4, seg: DCK_BATON, pad: 23, dmg: 68, stun: 26, bstun: 17, kb: [460, 0], stop: 8, h: 'high', fx: 'dckHeavy', sfx: 'dckBatonHeavy', big: 1, dckVuln: 14 }],
    ev: [[5, 'dckGlintFx'], [10, 'dckBatonArcFx']],
    cancel: ['S', 'X'], cw: [10, 26],
  },
  HF: {
    name: 'Avanço Tático', s: 11, a: 5, r: 19,
    anim: [[0, 'ready'], [5, 'dckDriveW', 'o'], [11, { p: 'dckDrive', gh: 0.95 }, 'snap'], [16, { p: 'dckDriveOver', gh: 0.35 }, 'o'], [25, 'ready', 'sine'], [35, 'ready']],
    vel: [[0, 0], [8, 0], [10, 760], [15, 320], [19, 0]],
    hits: [{ f: 11, n: 5, seg: DCK_BATON, pad: 22, dmg: 72, stun: 28, bstun: 17, kb: [860, -160], stop: 9, wb: true, h: 'mid', fx: 'dckHeavy', sfx: 'dckBatonHeavy', big: 1, chip: 4, dckVuln: 16 }],
    ev: [[9, 'dckStepDust'], [11, 'dckThrustFx']],
    cancel: ['S', 'X'], cw: [11, 26],
  },
  HU: {
    name: 'Gancho de Bastão', s: 9, a: 5, r: 19,
    anim: [[0, 'ready'], [4, 'dckUpperW', 'o'], [9, { p: 'dckUpper', gh: 0.9 }, 'snap'], [14, { p: 'dckUpperTop', gh: 0.3 }, 'o'], [23, 'ready', 'sine'], [33, 'ready']],
    vel: [[0, 0], [4, 300], [9, 60], [11, 0]],
    hits: [{ f: 9, n: 5, seg: DCK_BATON, pad: 23, dmg: 58, stun: 34, bstun: 14, kb: [55, -1060], stop: 7, h: 'mid', fx: 'dckBaton', sfx: 'dckBatonHeavy', big: 1, jp: 0, dckVuln: 14 }],
    ev: [[9, 'dckUpperFx']],
    jc: true, cancel: ['S', 'X'], cw: [9, 25],
  },
  K: {
    name: 'Chute de Imobilização', s: 6, a: 4, r: 13,
    anim: [[0, 'ready'], [3, 'dckKickW', 'o'], [6, { p: 'dckKick', gh: 0.55 }, 'snap'], [10, { p: 'dckKickOver', gh: 0.15 }, 'o'], [16, 'ready', 'sine'], [23, 'ready']],
    vel: [[0, 0], [3, 350], [7, 90], [10, 0]],
    hits: [{ f: 6, n: 4, seg: DCK_BOOT, pad: 21, dmg: 46, stun: 19, bstun: 12, kb: [340, 0], stop: 5, h: 'mid', fx: 'dckCqc', sfx: 'dckKick', dckVuln: 8 }],
    ev: [[6, 'dckBootFx']],
    cancel: ['H', 'HF', 'HU', 'S', 'X'], cw: [6, 18],
  },
  KD: {
    name: 'Rasteira Policial', s: 7, a: 5, r: 16,
    anim: [[0, 'ready'], [3, 'dckSweepW', 'o'], [7, { p: 'dckSweep', gh: 0.65 }, 'snap'], [12, { p: 'dckSweepOver', gh: 0.2 }, 'o'], [20, 'dckSweepW', 'sine'], [28, 'ready', 'sine']],
    vel: [[0, 0], [3, 240], [8, 0]],
    hits: [{ f: 7, n: 5, seg: DCK_BOOT, pad: 21, dmg: 48, stun: 22, bstun: 12, kb: [170, 0], kd: true, stop: 6, h: 'low', fx: 'dckCqc', sfx: 'dckKick', dckVuln: 10 }],
    ev: [[7, 'dckSweepFx']],
    cancel: ['S', 'X'], cw: [7, 20],
  },
  JL: {
    name: 'Bastão em Salto', s: 5, a: 4, r: 11, air: true, landLag: 4,
    anim: [[0, 'dckFall'], [3, 'dckAirBatonW', 'o'], [5, { p: 'dckAirBaton', gh: 0.6 }, 'snap'], [9, { p: 'dckAirBaton', pa: 26, gh: 0.2 }, 'o'], [20, 'dckFall', 'sine']],
    hits: [{ f: 5, n: 4, seg: DCK_BATON, pad: 20, dmg: 34, stun: 18, kb: [210, -170], akb: [190, -330], stop: 4, h: 'high', fx: 'dckBaton', sfx: 'dckBaton', dckVuln: 12 }],
    ev: [[5, 'dckBatonFx']],
    cancel: ['JK', 'JH', 'JS'], cw: [5, 16],
  },
  JK: {
    name: 'Voadora Tática', s: 6, a: 6, r: 11, air: true, landLag: 5,
    anim: [[0, 'dckFall'], [3, 'dckAirKickW', 'o'], [6, { p: 'dckAirKick', gh: 0.7 }, 'snap'], [12, { p: 'dckAirKick', fF: [66, -10], gh: 0.2 }, 'o'], [23, 'dckFall', 'sine']],
    hits: [{ f: 6, n: 6, seg: DCK_BOOT, pad: 21, dmg: 44, stun: 20, kb: [290, -120], akb: [270, -320], stop: 5, h: 'high', fx: 'dckCqc', sfx: 'dckKick', dckVuln: 8 }],
    ev: [[6, 'dckBootFx']],
    cancel: ['JH', 'JS'], cw: [6, 18],
  },
  JH: {
    name: 'Golpe Aéreo de Bastão', s: 8, a: 7, r: 13, air: true, landLag: 8,
    anim: [[0, 'dckFall'], [4, 'dckAirSlamW', 'o'], [8, { p: 'dckAirSlam', gh: 0.9 }, 'snap'], [15, { p: 'dckAirSlam', ln: 42, gh: 0.3 }, 'o'], [28, 'dckFall', 'sine']],
    impulse: [[8, 820, 140]],
    hits: [{ f: 8, n: 7, seg: DCK_BATON, pad: 23, dmg: 60, stun: 22, kb: [230, -210], akb: [170, 880], gb: true, stop: 8, h: 'high', fx: 'dckHeavy', sfx: 'dckBatonHeavy', big: 1, dckVuln: 14 }],
    ev: [[4, 'dckGlintFx'], [8, 'dckBatonArcFx']],
  },
};
