// Golpes de Sanctum (dados e mecânicas determinísticas) — base: mandalas arcanas, chicotes místicos, lâmina de sigilo e chutes.
//
// MECÂNICAS (100% determinísticas na simulação):
//  - PORTAIS MÍSTICOS (F.sncPortals, até 2 aros ativos no palco): abertos por SN (Mandala e Portal) e SD (Anel Dimensional).
//    Quando 2 portais estão ativos, `hitPortal` projeta golpes físicos/chicotes que encostam no Portal A para atravessar
//    e atingir pelo Portal B (e vice-versa)!
//  - MANTO VIVO (F.sncCloakT): SB (Manto Protetor) rebate projéteis (`mv.reflect`) e ergue uma guarda breve do manto que
//    absorve um golpe/projétil via `absorbHit`, puxando rivais próximos.
//  - O DARKHOLD (X → F.sncDarkT = 780 quadros = 13 s): ativa com ou sem acerto. No modo Darkhold, todas as magias e golpes
//    por portal ganham +18% de dano, recargas mais rápidas (1,5×), impactos carmesim-violeta e +6 de barra bônus ao acertar!
//  - RUPTURA DO DARKHOLD (XF — A ULTIMATE REAL): durante o Darkhold, ao atingir 65% da barra (F.meter >= SNC_REAL_MARK) e
//    apertar Supremo (IN.SUPER) em neutro ou cancelamento de ataque, consome a barra e dispara a cinemática real em 3 atos!
//  - ECO PROIBIDO (F.sncPriceT = 240 quadros): recuo breve após o fim do Darkhold antes de poder invocar X novamente.
'use strict';

const SNC_DARK_LIFE = 780;        // 13 segundos de modo Darkhold
const SNC_REAL_MARK = 65;         // marca alvo de 65% na barra de supremo para liberar XF!
const SNC_DARK_DMG = 1.18;        // +18% dano em feitiços e golpes por portal durante o Darkhold
const SNC_DARK_METER = 6;         // +6 barra bônus por acerto de feitiço no Darkhold
const SNC_GAIN_CD = 10;           // evita múltiplos ganhos no mesmo quadro/multi-hit
const SNC_PRICE_LIFE = 240;       // 4 segundos de eco proibido após o fim do Darkhold
const SNC_PORTAL_LIFE = 600;      // 10 segundos de duração de cada portal no palco
const SNC_PORTAL_MAX = 2;
const SNC_PORTAL_R = 56;
const SNC_CLOAK_LIFE = 26;        // janela de proteção do Manto Vivo em SB
const SNC_CLOAK_HP = 90;

const SNC_REACH = ['sh', 'hF', 'sigil'];
const SNC_WHIP = ['hF', 'sigil'];
const SNC_LEG = ['hip', 'kF', 'fF'];
const SNC_SHIN = ['kF', 'fF'];
const SNC_HEEL = ['hip', 'kB', 'fB'];
const SNC_FREE_ST = new Set(['idle', 'walk', 'run', 'land', 'brake', 'block']);
const SNC_HELD_ST = new Set(['hitstun', 'juggle']);

const SNC_DARK_FX = {
  sncGold: 'sncDark', sncGoldBig: 'sncDarkBig', sncPortalFx: 'sncDarkBig',
};
const SNC_DARK_SFX = {
  sncMandala: 'sncDarkHit', sncWhip: 'sncDarkHit', sncHeavy: 'sncDarkHit',
};

const sncLim = () => ARENA.half - ARENA.wallPad;
const sncIsDark = F => F.sncDarkT > 0;

// ---------- estado por round ----------
function sncInit(M, F, O) {
  if (F.sncRound === M.round) return;
  F.sncRound = M.round;
  F.sncDarkT = 0;
  F.sncPriceT = 0;
  F.sncEndPending = false;
  F.sncGainCd = 0;
  F.sncPortals = [];
  F.sncPortalSeq = 0;
  F.sncCloakT = 0;
  F.sncCloakHp = 0;
  F.sncRealReadyNotified = false;
  void O;
}

// ---------- Portais Místicos ----------
function sncOpenPortal(M, F, x, y) {
  const lim = sncLim() - 26;
  const px = clamp(x, -lim, lim), py = clamp(y, -300, -78);
  const p = { id: ++F.sncPortalSeq, x: px, y: py, t: SNC_PORTAL_LIFE, face: F.face };
  if (F.sncPortals.length >= SNC_PORTAL_MAX) {
    const old = F.sncPortals.shift();
    emit(M, 'sncPortalClose', F, { x: old.x, y: old.y, dark: sncIsDark(F) });
  }
  F.sncPortals.push(p);
  emit(M, 'sncPortalOpen', F, { id: p.id, x: p.x, y: p.y, count: F.sncPortals.length, dark: sncIsDark(F) });
  return p;
}

function sncOpenPair(M, F, O) {
  const lim = sncLim() - 26;
  const ax = clamp(F.x + F.face * 92, -lim, lim);
  const side = sgn(O.x - F.x) || F.face;
  const bx = clamp(O.x + side * 66, -lim, lim);
  F.sncPortals = [];
  sncOpenPortal(M, F, ax, -108);
  sncOpenPortal(M, F, Math.abs(bx - ax) < 110 ? clamp(ax + side * 190, -lim, lim) : bx, -108);
}

// Golpes físicos/chicotes que atravessam um portal saem pelo outro portal do par!
function sncHitPortal(M, A, D, h, box) {
  sncInit(M, A, D);
  if (!A.sncPortals || A.sncPortals.length < 2 || h.grab || h.cine) return null;
  const [pA, pB] = A.sncPortals;
  const out = [];
  const r = SNC_PORTAL_R;
  const bA = [pA.x - r, pA.y - r * 1.25, r * 2, r * 2.5];
  const bB = [pB.x - r, pB.y - r * 1.25, r * 2, r * 2.5];
  if (overlapBox(box, bA)) {
    out.push({ box: [pB.x - 80, pB.y - 84, 160, 168], dir: sgn(D.x - pB.x) || A.face });
  }
  if (overlapBox(box, bB)) {
    out.push({ box: [pA.x - 80, pA.y - 84, 160, 168], dir: sgn(D.x - pA.x) || A.face });
  }
  return out.length ? out : null;
}

// ---------- Darkhold ----------
function sncTurnDark(M, F) {
  F.sncDarkT = SNC_DARK_LIFE;
  F.sncPriceT = 0;
  F.sncEndPending = false;
  F.sncRealReadyNotified = false;
  emit(M, 'sncDarkOn', F, { x: F.x, y: F.y });
}

function sncDarkEnd(M, F) {
  F.sncDarkT = 0;
  F.sncEndPending = false;
  F.sncRealReadyNotified = false;
  F.sncPriceT = SNC_PRICE_LIFE;
  emit(M, 'sncDarkEnd', F, { x: F.x, y: F.y });
}

// ---------- Manto Protetor (SB absorbHit) ----------
function sncAbsorbHit(M, D, A, h, p, P) {
  sncInit(M, D, A);
  if (!(D.sncCloakT > 0) || h.unblock || h.cine || h.grab) return false;
  const dir = h.dir || (P ? sgn(P.vx || P.face) : (sgn(D.x - A.x) || A.face));
  if (P) {
    if (!PROJ[P.type].noReflect) {
      P.owner = D.slot; P.vx = -P.vx * 1.15; P.face = -P.face; P.t = Math.min(P.t, 8);
      emit(M, 'reflect', D, { px: p[0], py: p[1] });
    } else {
      killProj(M, P, 'absorbed');
    }
  } else {
    A.hitMask |= 1 << h.idx;
    A.connected = true;
    A.vx = -dir * 260;
  }
  M.hitstop = Math.max(M.hitstop, Math.min(h.stop || 4, 6));
  D.meter = Math.min(100, D.meter + 8);
  D.sncCloakHp -= h.dmg;
  emit(M, 'sncCloakWard', D, { px: p[0], py: p[1], dir, dark: sncIsDark(D), proj: !!P });
  if (D.sncCloakHp <= 0) { D.sncCloakT = 0; D.sncCloakHp = 0; }
  return true;
}

// ---------- passo por quadro ----------
function sncOnTick(M, F, O) {
  sncInit(M, F, O);
  if (F.sncGainCd > 0) F.sncGainCd--;
  if (F.sncCloakT > 0) {
    if (--F.sncCloakT <= 0) F.sncCloakHp = 0;
  }

  // Vida dos portais no palco
  if (F.sncPortals.length) {
    for (let i = F.sncPortals.length - 1; i >= 0; i--) {
      if (--F.sncPortals[i].t <= 0) {
        const old = F.sncPortals.splice(i, 1)[0];
        emit(M, 'sncPortalClose', F, { x: old.x, y: old.y, dark: sncIsDark(F) });
      }
    }
  }

  // Recuo após o Darkhold
  if (F.sncPriceT > 0) F.sncPriceT--;

  // Fim pendente após a cinemática da Ultimate Real XF
  if (F.sncEndPending) {
    if (!(F.st === 'attack' && F.mv === 'XF')) sncDarkEnd(M, F);
    return;
  }

  // Modo Darkhold ativo
  if (!sncIsDark(F)) return;
  if (--F.sncDarkT <= 0) { sncDarkEnd(M, F); return; }

  // Recargas mais rápidas (1,5×) sob o poder proibido do Darkhold
  if (F.sncDarkT % 2 === 0) {
    for (const k in F.cd) if (F.cd[k] > 0) F.cd[k]--;
  }

  // Sinaliza uma vez quando a barra atinge a marca de 65%
  if (F.meter >= SNC_REAL_MARK && !F.sncRealReadyNotified) {
    F.sncRealReadyNotified = true;
    emit(M, 'sncDarkCharge', F, { meter: F.meter, ready: true, first: true });
  }

  // ULTIMATE REAL (XF): durante o Darkhold, com barra >= 65% e apertando Supremo!
  if (
    M.phase === 'fight' &&
    !(F.sealT > 0) &&
    F.meter >= SNC_REAL_MARK &&
    pressed(M, F, IN.SUPER, 3) &&
    (SNC_FREE_ST.has(F.st) || (F.st === 'attack' && F.connected && F.mv !== 'XF'))
  ) {
    startMove(M, F, 'XF', IN.SUPER);
  }
}

// ---------- ganchos do lutador ----------
function sncModHit(M, A, D, h) {
  sncInit(M, A, D);
  if (!sncIsDark(A)) return h;
  const boost = !!(h.spell || h.viaPortal);
  if (!boost) return h;
  return Object.assign({}, h, {
    dmg: Math.round(h.dmg * SNC_DARK_DMG),
    fx: SNC_DARK_FX[h.fx] || h.fx,
    sfx: SNC_DARK_SFX[h.sfx] || h.sfx,
  });
}

function sncOnContact(M, A, D, r, h) {
  if (r !== 'hit') return;
  if (h.viaPortal && A.sncPortals && A.sncPortals.length === 2) {
    emit(M, 'sncPortalHit', A, {
      ax: A.sncPortals[0].x, ay: A.sncPortals[0].y,
      bx: A.sncPortals[1].x, by: A.sncPortals[1].y,
      px: D.x, py: D.y - 100, dark: sncIsDark(A),
    });
  }
  if (sncIsDark(A) && !A.sncEndPending && (h.spell || h.viaPortal) && A.sncGainCd <= 0) {
    A.meter = Math.min(100, A.meter + SNC_DARK_METER);
    A.sncGainCd = SNC_GAIN_CD;
    const ready = A.meter >= SNC_REAL_MARK;
    emit(M, 'sncDarkCharge', A, { meter: A.meter, ready, first: ready && !A.sncRealReadyNotified });
    if (ready) A.sncRealReadyNotified = true;
  }
}

Object.assign(CHAR_DEFS.sanctum, {
  onTick: sncOnTick,
  modHit: sncModHit,
  onContact: sncOnContact,
  absorbHit: sncAbsorbHit,
  hitPortal: sncHitPortal,
  canStart(M, F, id) {
    sncInit(M, F, M.fighters[1 - F.slot]);
    if (id === 'X') return !sncIsDark(F) && !(F.sncPriceT > 0);
    return true;
  },
  onStart(M, F, O, id) {
    sncInit(M, F, O);
    if (id === 'XF') {
      F.sncEndPending = true;
    }
  },
});

// ---------- ajudas determinísticas de combos fluidos ----------
const sncCanHold = (F, O) => (F.hitMask & 1) && SNC_HELD_ST.has(O.st) && O.hp > 0;
function sncGoTo(F, x, y) {
  const lim = sncLim();
  F.x = clamp(x, -lim, lim); F.y = Math.min(0, y);
  F.vx = 0; F.vy = 0; F.grav = 1;
}
function sncHoldAt(O, x, y, k = 0.45, anim = 'sncHeld') {
  const lim = sncLim();
  if (O.st === 'hitstun' && y < -4) { setState(O, 'juggle'); O.stunT = 16; }
  O.x = lerp(O.x, clamp(x, -lim, lim), k);
  O.y = lerp(O.y, Math.min(0, y), k);
  O.vx = 0; O.vy = 0; O.grav = 1; O.noPush = 1;
  O.stunT = Math.max(O.stunT, O.sf + 10);
  if (anim && O.anim !== anim) playAnim(O, anim);
}
function sncPin(M, F, O, f, f0, f1, anim = 'sncHeld', dx = 96) {
  if (f < f0 || f > f1 || !sncCanHold(F, O)) return false;
  sncHoldAt(O, F.x + F.face * dx, O.y, 0.38, anim);
  if (f === f1) O.noPush = 0;
  void M;
  return true;
}
function sncFaceO(F, O) {
  if (Math.abs(O.x - F.x) > 4) F.face = sgn(O.x - F.x);
}

// ---------- poses de base ----------
Object.assign(CHAR_DEFS.sanctum.poses, sncPoses({
  // L1: golpe seco com mandala na palma
  sncPalmW: { hip: [-10, -86], ln: -10, hd: -4, hF: [10, -38], hB: [18, -8], fF: [28, 0], fB: [-32, 0], pl: 30, pa: -120, aux: 0, sq: 0.97 },
  sncPalm: { hip: [12, -82], ln: 14, hd: -6, hF: [58, -20], hB: [-30, 10], fF: [42, 0], fB: [-32, 0], pl: 52, pa: -4, aux: 0, glow: 0.7 },
  sncPalmOver: { hip: [14, -80], ln: 18, hd: -2, hF: [52, -8], hB: [-34, 4], fF: [42, 0], fB: [-32, 0], pl: 40, pa: 22, aux: 0, glow: 0.3 },
  sncPalmEnd: { hip: [4, -86], ln: 6, hd: -3, hF: [46, -16], hB: [-16, 8], fF: [32, 0], fB: [-28, 0], pl: 24, pa: -45, aux: 0 },
  // L2: corte cruzado com lâmina-leque de sigilo
  sncFanW: { hip: [-8, -84], ln: 8, hd: 0, hF: [-14, -10], hB: [24, -22], fF: [28, 0], fB: [-30, 0], pl: 46, pa: 162, aux: 2, sq: 0.97 },
  sncFan: { hip: [14, -80], ln: 18, hd: -8, hF: [58, -8], hB: [-32, 14], fF: [46, 0], fB: [-32, 0], pl: 68, pa: 4, aux: 2, glow: 0.75 },
  sncFanOver: { hip: [14, -84], ln: 12, hd: -12, hF: [44, -42], hB: [-34, 10], fF: [46, 0], fB: [-32, 0], pl: 56, pa: -56, aux: 2, glow: 0.35 },
  // H: grande chicote arcano de energia
  sncWhipPre: { hip: [-14, -76], ln: -10, hd: 4, hF: [-10, -44], hB: [18, -14], fF: [28, 0], fB: [-40, 0], pl: 66, pa: -146, aux: 1, glow: 0.5 },
  sncWhipW: { hip: [-18, -86], ln: -18, hd: -10, hF: [-16, -60], hB: [14, -30], fF: [26, 0], fB: [-42, 0], pl: 98, pa: -135, aux: 1, glow: 0.85, sq: 1.02 },
  sncWhip: { hip: [18, -74], ln: 24, hd: -6, hF: [60, -8], hB: [-36, 12], fF: [56, 0], fB: [-44, 0], pl: 158, pa: 6, aux: 1, glow: 1, sq: 0.98 },
  sncWhipOver: { hip: [22, -70], ln: 30, hd: 0, hF: [54, 14], hB: [-40, 6], fF: [58, 0], fB: [-44, 0], pl: 132, pa: 28, aux: 1, glow: 0.55 },
  // HF: estocada longa de feixe-chicote arcano
  sncLanceW: { hip: [-22, -74], ln: -14, hd: 4, hF: [-18, 6], hB: [34, -24], fF: [36, 0], fB: [-48, 0], pl: 40, pa: 174, aux: 4, glow: 0.85, sq: 0.97 },
  sncLance: { hip: [24, -76], ln: 18, hd: -8, hF: [62, -16], hB: [-44, 12], fF: [64, 0], fB: [-46, 0], pl: 210, pa: 0, aux: 4, glow: 1, sq: 1.02 },
  sncLanceOver: { hip: [26, -74], ln: 22, hd: -6, hF: [60, -8], hB: [-46, 4], fF: [64, 0], fB: [-46, 0], pl: 190, pa: 6, aux: 4, glow: 0.65 },
  // HU: leque arcano ascendente que lança o rival
  sncUpArcW: { hip: [-6, -54], ln: 28, hd: 6, hF: [28, 30], hB: [-18, 22], fF: [40, 0], fB: [-42, 0], pl: 58, pa: 68, aux: 2, glow: 0.5, sq: 0.94 },
  sncUpArc1: { hip: [6, -82], ln: 4, hd: -10, hF: [48, -22], hB: [-18, 16], fF: [34, 0], fB: [-30, 0], pl: 102, pa: -36, aux: 2, glow: 0.85 },
  sncUpArc2: { hip: [6, -98], ln: -14, hd: -24, hF: [30, -68], hB: [-26, 12], fF: [28, -6], fB: [-20, -4], pl: 126, pa: -84, aux: 2, glow: 1, sq: 1.04 },
  sncUpArcTop: { hip: [2, -96], ln: -8, hd: -18, hF: [22, -68], hB: [-34, -8], fF: [22, -2], fB: [-16, -2], pl: 86, pa: -96, aux: 2, glow: 0.4 },
  // K / KD: chutes místicos envoltos no manto
  sncKickW: { hip: [-10, -88], ln: -14, hd: 2, hF: [36, -26], hB: [-32, -8], fF: [38, -56], fB: [-14, 0] },
  sncKick: { hip: [-10, -90], ln: -30, hd: 14, hF: [30, -32], hB: [-48, -18], fF: [98, -68], fB: [-14, 0], glow: 0.35 },
  sncKickOver: { hip: [-8, -90], ln: -26, hd: 12, hF: [28, -30], hB: [-46, -14], fF: [92, -86], fB: [-14, 0], glow: 0.2 },
  sncKickEnd: { hip: [-4, -87], ln: -10, hd: 4, hF: [42, -20], hB: [-22, -4], fF: [38, -32], fB: [-14, 0] },
  sncSweepW: { hip: [-6, -54], ln: 26, hd: 2, hF: [32, 20], hB: [-6, 32], fF: [40, 0], fB: [-40, 0], sq: 0.96 },
  sncSweep: { hip: [2, -44], ln: 36, hd: -10, hF: [28, 36], hB: [-28, 28], fF: [104, -4], fB: [-30, 0], glow: 0.4 },
  // Aéreos base (JL, JK, JH)
  sncAirPalmW: { hip: [0, -90], ln: -6, hd: 0, hF: [16, -32], hB: [-18, 8], fF: [18, -30], fB: [-18, -18], pl: 40, pa: -44, aux: 0 },
  sncAirPalm: { hip: [0, -90], ln: 10, hd: 0, hF: [54, -4], hB: [-20, 10], fF: [20, -28], fB: [-20, -14], pl: 66, pa: 20, aux: 0, glow: 0.6 },
  sncAirKickW: { hip: [0, -90], ln: 6, hd: 2, hF: [28, -16], hB: [-24, 2], fF: [20, -50], fB: [-16, -18] },
  sncAirKick: { hip: [0, -90], ln: -22, hd: 12, hF: [20, -22], hB: [-36, -6], fF: [96, -38], fB: [-22, -20], glow: 0.35 },
  sncAirWhipW: { hip: [0, -90], ln: -14, hd: -8, hF: [20, -54], hB: [-18, -6], fF: [14, -30], fB: [-16, -14], pl: 98, pa: -104, aux: 1, glow: 0.75 },
  sncAirWhip: { hip: [0, -88], ln: 24, hd: 8, hF: [50, 16], hB: [-18, 10], fF: [20, -40], fB: [-24, -8], pl: 126, pa: 48, aux: 1, glow: 1 },
}));

MOVES.sanctum = {
  L1: {
    name: 'Palma de Mandala', s: 5, a: 3, r: 11,
    anim: [[0, 'ready'], [2, 'sncPalmW', 'o'], [5, { p: 'sncPalm', gh: 0.5 }, 'snap'], [8, { p: 'sncPalmOver', gh: 0.2 }, 'o'], [13, 'sncPalmEnd', 'sine'], [19, 'ready', 'sine']],
    vel: [[0, 0], [3, 175], [6, 0]],
    hits: [{ f: 5, n: 3, seg: SNC_REACH, pad: 24, dmg: 30, stun: 18, bstun: 11, kb: [185, 0], stop: 4, h: 'high', fx: 'sncGold', sfx: 'sncMandala', spell: 1 }],
    ev: [[3, 'sncArcFx']],
    cancel: ['L2', 'K', 'HF', 'HU', 'S', 'X'], cw: [5, 15],
  },
  L2: {
    name: 'Corte de Sigilo', s: 6, a: 4, r: 13,
    anim: [[0, 'sncPalmOver'], [3, 'sncFanW', 'o'], [6, { p: 'sncFan', gh: 0.65 }, 'snap'], [10, { p: 'sncFanOver', gh: 0.25 }, 'o'], [17, 'sncPalmEnd', 'sine'], [23, 'ready', 'sine']],
    vel: [[0, 0], [3, 240], [7, 0]],
    hits: [{ f: 6, n: 4, seg: SNC_REACH, pad: 26, dmg: 36, stun: 20, bstun: 12, kb: [240, 0], stop: 5, h: 'mid', fx: 'sncGold', sfx: 'sncMandala', spell: 1 }],
    ev: [[5, 'sncArcFx']],
    cancel: ['LC', 'H', 'HF', 'HU', 'K', 'S', 'X'], cw: [6, 17],
  },
  H: {
    name: 'Chicote Eldritch', s: 11, a: 5, r: 20,
    anim: [[0, 'ready'], [4, 'sncWhipPre', 'o'], [8, 'sncWhipW', 'sine'], [11, { p: 'sncWhip', gh: 0.9 }, 'snap'], [16, { p: 'sncWhipOver', gh: 0.35 }, 'o'], [26, 'sncPalmEnd', 'sine'], [36, 'ready', 'sine']],
    vel: [[0, 0], [8, 220], [13, 0]],
    hits: [{ f: 11, n: 5, seg: SNC_REACH, pad: 30, dmg: 64, stun: 26, bstun: 15, kb: [430, -120], akb: [400, -260], stop: 8, h: 'mid', fx: 'sncGoldBig', sfx: 'sncWhip', big: 1, chip: 4, spell: 2 }],
    ev: [[8, 'sncGlintFx'], [11, 'sncWhipFx']],
    cancel: ['S', 'X'], cw: [11, 24],
  },
  HF: {
    name: 'Lança Astral', s: 12, a: 5, r: 21,
    anim: [[0, 'ready'], [5, 'sncLanceW', 'o'], [12, { p: 'sncLance', gh: 1 }, 'snap'], [17, { p: 'sncLanceOver', gh: 0.35 }, 'o'], [28, 'sncPalmEnd', 'sine'], [38, 'ready', 'sine']],
    vel: [[0, 0], [8, 280], [14, 0]],
    hits: [{ f: 12, n: 5, seg: SNC_REACH, pad: 28, dmg: 68, stun: 28, bstun: 16, kb: [560, -150], akb: [520, -280], wb: true, stop: 8, h: 'mid', fx: 'sncGoldBig', sfx: 'sncHeavy', big: 1, chip: 5, spell: 2 }],
    ev: [[7, 'sncGlintFx'], [12, 'sncWhipFx']],
    cancel: ['S', 'X'], cw: [12, 26],
  },
  HU: {
    name: 'Leque Ascendente', s: 10, a: 5, r: 20,
    anim: [[0, 'ready'], [4, 'sncUpArcW', 'o'], [10, { p: 'sncUpArc1', gh: 0.8 }, 'snap'], [13, { p: 'sncUpArc2', gh: 0.95 }, 'o'], [18, 'sncUpArcTop', 'sine'], [35, 'ready', 'sine']],
    vel: [[0, 0], [5, 160], [11, 0]],
    hits: [{ f: 10, n: 5, seg: SNC_REACH, pad: 30, dmg: 60, stun: 32, bstun: 14, kb: [90, -1040], akb: [90, -1020], stop: 8, h: 'high', fx: 'sncGoldBig', sfx: 'sncHeavy', big: 1, spell: 2 }],
    ev: [[10, 'sncLiftFx']],
    jc: true, cancel: ['S', 'X'], cw: [10, 26],
  },
  K: {
    name: 'Chute do Manto', s: 7, a: 4, r: 15,
    anim: [[0, 'ready'], [3, 'sncKickW', 'o'], [7, { p: 'sncKick', gh: 0.6 }, 'snap'], [11, { p: 'sncKickOver', gh: 0.2 }, 'o'], [18, 'sncKickEnd', 'sine'], [26, 'ready', 'sine']],
    vel: [[0, 0], [3, 210], [8, 0]],
    hits: [{ f: 7, n: 4, seg: SNC_LEG, pad: 22, dmg: 42, stun: 21, bstun: 13, kb: [310, 0], stop: 5, h: 'mid', fx: 'sncCloak', sfx: 'sncCloak' }],
    ev: [[6, 'sncCloakSnapFx']],
    cancel: ['K2', 'H', 'HF', 'HU', 'S', 'X'], cw: [7, 19],
  },
  KD: {
    name: 'Rasteira Arcana', s: 8, a: 4, r: 17,
    anim: [[0, 'ready'], [4, 'sncSweepW', 'o'], [8, { p: 'sncSweep', gh: 0.65 }, 'snap'], [12, { p: 'sncSweep', gh: 0.2 }], [21, 'sncSweepW', 'sine'], [29, 'ready', 'sine']],
    vel: [[0, 0], [4, 290], [9, 0]],
    hits: [{ f: 8, n: 4, seg: SNC_LEG, pad: 22, dmg: 44, stun: 24, bstun: 13, kb: [200, -180], kd: true, stop: 6, h: 'low', fx: 'sncCloak', sfx: 'sncCloak' }],
    ev: [[8, 'sncCloakSnapFx']],
    cancel: ['KD2', 'S', 'X'], cw: [8, 20],
  },
  JL: {
    name: 'Mandala Aérea', s: 5, a: 4, r: 11, air: true, landLag: 5,
    anim: [[0, 'sncFall'], [3, 'sncAirPalmW', 'o'], [5, { p: 'sncAirPalm', gh: 0.55 }, 'snap'], [9, { p: 'sncAirPalm', gh: 0.2 }], [20, 'sncFall', 'sine']],
    hits: [{ f: 5, n: 4, seg: SNC_REACH, pad: 24, dmg: 32, stun: 18, bstun: 10, kb: [160, -120], akb: [160, -240], stop: 4, h: 'high', fx: 'sncGold', sfx: 'sncMandala', spell: 1 }],
    ev: [[5, 'sncArcFx']],
    cancel: ['JK', 'JH', 'JS', 'JSD', 'JLD', 'JKD', 'JHD'], cw: [5, 16],
  },
  JK: {
    name: 'Chute Levitado', s: 7, a: 5, r: 12, air: true, landLag: 6,
    anim: [[0, 'sncFall'], [3, 'sncAirKickW', 'o'], [7, { p: 'sncAirKick', gh: 0.65 }, 'snap'], [12, { p: 'sncAirKick', gh: 0.2 }], [24, 'sncFall', 'sine']],
    hits: [{ f: 7, n: 5, seg: SNC_LEG, pad: 22, dmg: 44, stun: 21, bstun: 12, kb: [260, -140], akb: [240, -260], stop: 5, h: 'high', fx: 'sncCloak', sfx: 'sncCloak' }],
    ev: [[7, 'sncCloakSnapFx']],
    cancel: ['JH', 'JS', 'JSD'], cw: [7, 19],
  },
  JH: {
    name: 'Chicote Celeste', s: 9, a: 5, r: 15, air: true, landLag: 8,
    anim: [[0, 'sncFall'], [4, 'sncAirWhipW', 'o'], [9, { p: 'sncAirWhip', gh: 0.85 }, 'snap'], [14, { p: 'sncAirWhip', gh: 0.3 }], [29, 'sncFall', 'sine']],
    hits: [{ f: 9, n: 5, seg: SNC_REACH, pad: 28, dmg: 58, stun: 24, bstun: 14, kb: [260, -180], akb: [220, 820], gb: true, stop: 7, h: 'high', fx: 'sncGoldBig', sfx: 'sncWhip', big: 1, spell: 2 }],
    ev: [[9, 'sncWhipFx']],
    cancel: ['JS', 'JSD'], cw: [9, 22],
  },
};
