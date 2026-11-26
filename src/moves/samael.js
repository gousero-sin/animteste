// Golpes de Samael / Lúcifer — mecânicas do Rosto do Diabo e golpes de base.
// Especiais, projéteis, X, XF e IA em samael-special.js; direções, aéreos ↓ e LC em samael-plus.js;
// etapas 2 e 9 combos fluidos restantes em samael-combos.js.
//
// A Graça fortalece poderes celestiais. Ao revelar o Rosto do Diabo (X), metade da
// Graça vira cargas da forma, que dura 13 segundos com poderes e recargas reforçados.
// Além da Criação (XF) consome as seis cargas e encerra a forma, mesmo se a fenda errar.
'use strict';

const SML_GRACE_MAX = 6;
const SML_GRACE_DMG = 0.03;       // cada Graça: +3% dano em poderes angelicais
const SML_GRACE_METER = 2.5;      // cada Graça adianta o medidor
const SML_GAIN_CD = 14;           // evita múltiplos ganhos no mesmo multi-hit
const SML_STACK_MAX = 6;
const SML_GRACE_PER_STACK = 2;    // 2 Graças -> 1 Chama do Abismo inicial ao despertar Lúcifer
const SML_DEMON_LIFE = 780;       // 13 segundos na Forma Lúcifer
const SML_DEMON_SPELL = 1.16;     // +16% dano de fogo infernal na Forma Lúcifer
const SML_DEMON_CHIP = 3;         // queimadura extra em bloqueio
const SML_PRICE_LIFE = 360;       // 6 segundos de cinzas após sair da Forma Lúcifer
const SML_PRICE_SPELL = 0.86;
const SML_SHIELD_LIFE = 96;       // Manto de Asas (1,6 s)
const SML_SHIELD_HP = 95;
const SML_SHIELD_R = 122;

const SML_REACH = ['sh', 'hF', 'sigil'];
const SML_HAND = ['sh', 'eF', 'hF'];
const SML_LEG = ['hip', 'kF', 'fF'];
const SML_SHIN = ['kF', 'fF'];
const SML_HEEL = ['hip', 'kB', 'fB'];
const SML_HELD_ST = new Set(['hitstun', 'juggle']);
const SML_FREE_ST = new Set(['idle', 'walk', 'run', 'land', 'brake', 'block']);

// Na Forma Lúcifer, cada acerto angelical vira impacto e som de fogo infernal
const SML_DEMON_FX = {
  smlLightFx: 'smlFireFx',
  smlLightBig: 'smlFireBig',
  smlLightHuge: 'smlFireHuge',
  smlFeatherFx: 'smlEmberFx',
  smlKickFx: 'smlKickDemon',
};
const SML_DEMON_SFX = {
  smlLightS: 'smlFireS',
  smlLightB: 'smlFireB',
  smlWingS: 'smlFireS',
  smlBell: 'smlFireB',
};

const smlLim = () => ARENA.half - ARENA.wallPad;
const smlIsDemon = F => !!(F && F.smlDemonT > 0);

// ---------- estado por round ----------
function smlInit(M, F, O) {
  if (F.smlRound === M.round) return;
  F.smlRound = M.round;
  F.smlGrace = 0;
  F.smlStacks = 0;
  F.smlDemonT = 0;
  F.smlPriceT = 0;
  F.smlGainCd = 0;
  F.smlEndPending = false;
  F.smlBreach = null;
  F.smlShield = null;
  void O;
}

function smlGainGrace(M, F, n = 1) {
  if (F.smlPriceT > 0 || smlIsDemon(F) || F.smlGainCd > 0 || F.smlGrace >= SML_GRACE_MAX) return;
  F.smlGrace = Math.min(SML_GRACE_MAX, F.smlGrace + n);
  F.smlGainCd = SML_GAIN_CD;
  F.meter = Math.min(100, F.meter + SML_GRACE_METER * n);
  emit(M, 'smlGraceGain', F, { n: F.smlGrace, full: F.smlGrace >= SML_GRACE_MAX });
}

function smlGainStack(M, F, n = 1) {
  if (!smlIsDemon(F) || F.smlEndPending || F.smlGainCd > 0 || F.smlStacks >= SML_STACK_MAX) return;
  F.smlStacks = Math.min(SML_STACK_MAX, F.smlStacks + n);
  F.smlGainCd = SML_GAIN_CD;
  emit(M, 'smlStackGain', F, { n: F.smlStacks, full: F.smlStacks >= SML_STACK_MAX });
}

// Revela o Rosto do Diabo e converte a Graça em cargas da forma.
function smlTransform(M, F) {
  F.smlStacks = Math.min(SML_STACK_MAX, Math.floor((F.smlGrace || 0) / SML_GRACE_PER_STACK));
  emit(M, 'smlTransform', F, { grace: F.smlGrace, stacks: F.smlStacks });
  F.smlGrace = 0;
  F.smlDemonT = SML_DEMON_LIFE;
  F.smlPriceT = 0;
  F.smlEndPending = false;
  F.smlBreach = null;
}

// Encerra a Forma Lúcifer de forma limpa com breve recuperação
function smlDemonEnd(M, F) {
  F.smlDemonT = 0;
  F.smlStacks = 0;
  F.smlGrace = 0;
  F.smlEndPending = false;
  F.smlBreach = null;
  F.smlPriceT = SML_PRICE_LIFE;
  emit(M, 'smlDemonEnd', F, {});
}

// ---------- Manto de Asas (SB) ----------
function smlShieldEnd(M, F, why) {
  if (!F.smlShield) return;
  emit(M, 'smlShieldEnd', F, { why, demon: smlIsDemon(F) });
  F.smlShield = null;
}

function smlAbsorbHit(M, D, A, h, p, P) {
  smlInit(M, D, A);
  if (!D.smlShield || h.unblock || h.cine || h.grab) return false;
  const dir = h.dir || (P ? sgn(P.vx || P.face) : (sgn(D.x - A.x) || A.face));
  const demon = smlIsDemon(D);
  if (P) {
    killProj(M, P, 'absorbed');
    // Reflete disparando um projétil de luz / fogo infernal de volta!
    if (PROJ.smlOrb) spawnProjectile(M, D, A, 'smlOrb', { reflect: true });
  } else {
    A.hitMask |= 1 << h.idx;
    A.connected = true;
    A.vx = -dir * 310;
  }
  M.hitstop = Math.max(M.hitstop, Math.min(h.stop || 4, 6));
  D.smlShield.hp -= h.dmg;
  if (demon) smlGainStack(M, D, 1);
  else smlGainGrace(M, D, 1);
  emit(M, 'smlShieldHit', D, { px: p[0], py: p[1], dir, demon, proj: !!P });
  if (D.smlShield.hp <= 0) smlShieldEnd(M, D, 'broke');
  return true;
}

function smlStepShield(M, F, O) {
  const Q = F.smlShield;
  if (!Q) return;
  if (--Q.t <= 0) { smlShieldEnd(M, F, 'life'); return; }
  for (const P of M.projectiles) {
    const def = PROJ[P.type];
    if (P.dead || P.owner === F.slot || P.hold || def.solid || def.noReflect || (def.active && !def.active(P))) continue;
    if (Math.hypot(P.x - F.x, P.y - (F.y - 100)) > SML_SHIELD_R) continue;
    smlAbsorbHit(M, F, O, projHit(P), [P.x, P.y], P);
    if (!F.smlShield) return;
  }
}

// ---------- passo por quadro ----------
function smlOnTick(M, F, O) {
  smlInit(M, F, O);
  if (F.smlGainCd > 0) F.smlGainCd--;
  smlStepShield(M, F, O);
  if (F.smlPriceT > 0) F.smlPriceT--;

  if (F.smlEndPending) {
    if (!(F.st === 'attack' && F.mv === 'XF')) smlDemonEnd(M, F);
    return;
  }
  if (!smlIsDemon(F)) return;
  if (--F.smlDemonT <= 0) { smlDemonEnd(M, F); return; }

  // Fogo do Inferno acelera o sangue: recargas correm em dobro
  for (const k in F.cd) if (F.cd[k] > 0) F.cd[k]--;

  // Na forma do diabo, o botão de Supremo gasta as seis cargas para abrir a fenda.
  const ready = SML_FREE_ST.has(F.st) || (F.st === 'attack' && F.connected);
  if (M.phase === 'fight' && F.y >= -2 && F.sealT <= 0 && F.smlStacks >= SML_STACK_MAX && ready && pressed(M, F, IN.SUPER, 3)) {
    startMove(M, F, 'XF', IN.SUPER);
  }
}

// ---------- ganchos do lutador ----------
function smlCanStart(M, F, id) {
  smlInit(M, F, M.fighters[1 - F.slot]);
  if (id === 'X') return !smlIsDemon(F) && !(F.smlPriceT > 0);
  return true;
}

function smlOnStart(M, F, O, id) {
  smlInit(M, F, O);
  if (id === 'XF') {
    F.smlBreach = smlBreach(F);
    F.smlStacks = 0;
    F.smlEndPending = true;
  }
}

function smlModHit(M, A, D, h) {
  smlInit(M, A, D);
  if (h.cine) return h;
  const demon = smlIsDemon(A), spell = h.spell || 0;
  if (!demon && !spell) return h;
  if (demon) {
    return Object.assign({}, h, {
      dmg: spell ? Math.round(h.dmg * SML_DEMON_SPELL) : h.dmg,
      chip: spell ? (h.chip || 0) + SML_DEMON_CHIP : h.chip,
      fx: SML_DEMON_FX[h.fx] || h.fx,
      sfx: SML_DEMON_SFX[h.sfx] || h.sfx,
    });
  }
  const k = (A.smlPriceT > 0 ? SML_PRICE_SPELL : 1) * (1 + (A.smlGrace || 0) * SML_GRACE_DMG);
  if (Math.abs(k - 1) < 1e-4) return h;
  return Object.assign({}, h, { dmg: Math.round(h.dmg * k) });
}

function smlOnContact(M, A, D, r, h) {
  if (r !== 'hit') return;
  if (h.spell === 2 || h.stack) {
    if (smlIsDemon(A)) smlGainStack(M, A, 1);
    else smlGainGrace(M, A, 1);
  }
  void D;
}

Object.assign(CHAR_DEFS.samael, {
  onTick: smlOnTick,
  canStart: smlCanStart,
  onStart: smlOnStart,
  modHit: smlModHit,
  onContact: smlOnContact,
  absorbHit: smlAbsorbHit,
});

// ---------- ajudas determinísticas para combos fluidos ----------
function smlCanHold(F, O) {
  return !!(F.hitMask & 1) && SML_HELD_ST.has(O.st) && O.hp > 0;
}
function smlGoTo(F, x, y) {
  const lim = smlLim();
  F.x = clamp(x, -lim, lim);
  F.y = Math.min(0, y);
  F.vx = 0; F.vy = 0; F.grav = 1;
}
function smlFaceO(F, O) {
  const s = sgn(O.x - F.x);
  if (s) F.face = s;
}
function smlHoldAt(O, x, y, k, anim) {
  const lim = smlLim();
  const tx = clamp(x, -lim, lim), ty = Math.min(-2, y);
  if (O.st === 'hitstun') { setState(O, 'juggle'); O.stunT = 12; }
  O.x = lerp(O.x, tx, k);
  O.y = lerp(O.y, ty, k);
  O.vx = 0; O.vy = 0; O.grav = 1; O.noPush = 1;
  O.stunT = Math.max(O.stunT, O.sf + 8);
  if (anim && O.anim !== anim) playAnim(O, anim);
}
function smlPin(M, F, O, f, f0, f1, anim) {
  if (f < f0 || f > f1 || !smlCanHold(F, O)) return;
  O.vx = 0;
  O.stunT = Math.max(O.stunT, O.sf + 8);
  if (anim && O.anim !== anim) playAnim(O, anim);
  void M;
}

// ---------- poses dos 10 golpes de base ----------
Object.assign(CHAR_DEFS.samael.poses, smlPoses({
  // L1 / L2: estalo de luz e corte de pluma luminosa
  smlSnapW: { hip: [-10, -84], ln: -10, hd: -4, hF: [10, -34], hB: [-16, 16], fF: [26, 0], fB: [-32, 0], pl: 32, pa: -120, aux: 0, sq: 0.97 },
  smlSnap: { hip: [12, -80], ln: 14, hd: -6, hF: [58, -18], hB: [-32, 16], fF: [42, 0], fB: [-32, 0], pl: 52, pa: -6, aux: 2, nk: 0.5, glow: 0.7 },
  smlSnapOver: { hip: [14, -78], ln: 20, hd: -2, hF: [52, -4], hB: [-36, 10], fF: [42, 0], fB: [-32, 0], pl: 42, pa: 22, aux: 2, glow: 0.3 },
  smlSnapEnd: { hip: [4, -86], ln: 6, hd: -2, hF: [44, -14], hB: [-20, 14], fF: [32, 0], fB: [-28, 0], pl: 24, pa: -45, aux: 0 },
  smlBackW: { hip: [-8, -84], ln: 8, hd: 0, hF: [-14, -6], hB: [22, -18], fF: [28, 0], fB: [-30, 0], pl: 46, pa: 158, aux: 2, sq: 0.97 },
  smlBack: { hip: [16, -78], ln: 18, hd: -8, hF: [60, -6], hB: [-34, 16], fF: [48, 0], fB: [-32, 0], pl: 64, pa: 4, aux: 2, nk: 0.8, glow: 0.75 },
  smlBackOver: { hip: [14, -82], ln: 10, hd: -12, hF: [46, -42], hB: [-36, 12], fF: [48, 0], fB: [-32, 0], pl: 52, pa: -56, aux: 2, glow: 0.3 },
  // H: Golpe de Glória (carregável) — lâmina da Estrela da Manhã desce do alto com as asas abertas
  smlGloryPre: { hip: [-10, -76], ln: 10, hd: 4, hF: [16, -12], hB: [-18, 12], fF: [28, 0], fB: [-38, 0], pl: 56, pa: -140, aux: 4, glow: 0.45 },
  smlGloryW: { hip: [-10, -96], ln: -18, hd: -16, hF: [12, -62], hB: [-18, -36], fF: [24, -2], fB: [-36, -4], pl: 112, pa: -110, aux: 4, nk: 1, glow: 0.9, sq: 1.03 },
  smlGlory: { hip: [18, -66], ln: 28, hd: -6, hF: [60, 12], hB: [-36, 16], fF: [58, 0], fB: [-44, 0], pl: 118, pa: 18, aux: 4, nk: 1, glow: 1, sq: 0.97 },
  smlGlorySink: { hip: [22, -58], ln: 36, hd: 2, hF: [54, 28], hB: [-32, 22], fF: [60, 0], fB: [-46, 0], pl: 102, pa: 46, aux: 4, glow: 0.55, sq: 0.96 },
  // HF: Lança da Alva (longo alcance + wall bounce)
  smlLancePre: { hip: [-10, -84], ln: -6, hd: 0, hF: [10, -24], hB: [18, -12], fF: [34, 0], fB: [-40, 0], pl: 36, pa: 170, aux: 1, glow: 0.55 },
  smlLanceW: { hip: [-22, -74], ln: -14, hd: 4, hF: [-20, 4], hB: [34, -22], fF: [36, 0], fB: [-48, 0], pl: 42, pa: 176, aux: 1, nk: 1, glow: 0.9, sq: 0.97 },
  smlLance: { hip: [24, -74], ln: 18, hd: -8, hF: [62, -16], hB: [-44, 14], fF: [64, 0], fB: [-46, 0], pl: 215, pa: 0, aux: 1, nk: 1, glow: 1, sq: 1.02 },
  smlLanceOver: { hip: [28, -72], ln: 22, hd: -6, hF: [62, -8], hB: [-48, 6], fF: [64, 0], fB: [-46, 0], pl: 225, pa: 4, aux: 1, glow: 0.75 },
  // HU: Leque de Serafim (lançador ascendente com batida de asas)
  smlWingUpW: { hip: [-6, -54], ln: 28, hd: 6, hF: [26, 30], hB: [-20, 22], fF: [38, 0], fB: [-40, 0], pl: 58, pa: 68, aux: 2, nk: 2, glow: 0.5, sq: 0.94 },
  smlWingUp1: { hip: [8, -82], ln: 4, hd: -10, hF: [48, -24], hB: [-22, 14], fF: [34, 0], fB: [-30, 0], pl: 102, pa: -36, aux: 2, nk: 1, glow: 0.85 },
  smlWingUp2: { hip: [8, -98], ln: -14, hd: -22, hF: [28, -62], hB: [-30, 8], fF: [26, -6], fB: [-20, -4], pl: 126, pa: -82, aux: 2, nk: 1, glow: 1, sq: 1.05 },
  smlWingTop: { hip: [2, -94], ln: -8, hd: -16, hF: [20, -60], hB: [-36, -6], fF: [22, -2], fB: [-16, -2], pl: 86, pa: -94, aux: 2, glow: 0.4 },
  // K / KD: chutes elegantes de gala
  smlKickPre: { hip: [-6, -80], ln: 8, hd: 4, hF: [36, -8], hB: [-22, 6], fF: [28, 0], fB: [-26, 0], sq: 0.96 },
  smlKickW: { hip: [-10, -88], ln: -12, hd: 2, hF: [34, -24], hB: [-32, -6], fF: [40, -58], fB: [-14, 0] },
  smlKick: { hip: [-12, -90], ln: -30, hd: 12, hF: [30, -32], hB: [-48, -18], fF: [100, -70], fB: [-14, 0], nk: 0.6, glow: 0.35 },
  smlKickOver: { hip: [-8, -89], ln: -26, hd: 10, hF: [28, -30], hB: [-46, -12], fF: [94, -86], fB: [-14, 0], glow: 0.2 },
  smlKickEnd: { hip: [-4, -87], ln: -8, hd: 4, hF: [40, -20], hB: [-22, 0], fF: [40, -34], fB: [-14, 0] },
  smlSweepW: { hip: [-6, -52], ln: 26, hd: 2, hF: [30, 20], hB: [-8, 32], fF: [38, 0], fB: [-38, 0], sq: 0.96 },
  smlSweep: { hip: [4, -44], ln: 36, hd: -10, hF: [26, 36], hB: [-28, 28], fF: [106, -4], fB: [-30, 0], nk: 0.5, glow: 0.45 },
  // Aéreos base (JL, JK, JH)
  smlAirSnapW: { hip: [0, -89], ln: -6, hd: 0, hF: [16, -30], hB: [-18, 8], fF: [18, -30], fB: [-18, -18], pl: 38, pa: -42, aux: 2 },
  smlAirSnap: { hip: [0, -89], ln: 10, hd: 0, hF: [54, -4], hB: [-22, 10], fF: [20, -28], fB: [-20, -14], pl: 62, pa: 18, aux: 2, nk: 0.8, glow: 0.55 },
  smlAirKickW: { hip: [0, -89], ln: 6, hd: 2, hF: [28, -16], hB: [-24, 2], fF: [20, -48], fB: [-16, -18] },
  smlAirKick: { hip: [0, -89], ln: -22, hd: 10, hF: [20, -22], hB: [-36, -6], fF: [94, -38], fB: [-22, -20], nk: 0.7, glow: 0.35 },
  smlAirGloryW: { hip: [0, -90], ln: -14, hd: -8, hF: [20, -52], hB: [-18, -6], fF: [14, -30], fB: [-16, -14], pl: 96, pa: -104, aux: 4, nk: 1, glow: 0.75 },
  smlAirGlory: { hip: [0, -87], ln: 24, hd: 8, hF: [48, 16], hB: [-18, 10], fF: [20, -40], fB: [-24, -8], pl: 108, pa: 48, aux: 4, nk: 1, glow: 1 },
}));

MOVES.samael = {
  L1: {
    name: 'Estalo da Alva', s: 5, a: 3, r: 11,
    anim: [[0, 'ready'], [2, 'smlSnapW', 'o'], [5, { p: 'smlSnap', gh: 0.5 }, 'snap'], [8, { p: 'smlSnapOver', gh: 0.2 }, 'o'], [13, 'smlSnapEnd', 'sine'], [19, 'ready', 'sine']],
    vel: [[0, 0], [3, 170], [6, 0]],
    hits: [{ f: 5, n: 3, seg: SML_REACH, pad: 24, dmg: 31, stun: 18, bstun: 11, kb: [190, 0], stop: 4, h: 'high', fx: 'smlLightFx', sfx: 'smlLightS', spell: 1 }],
    ev: [[3, 'smlSwishFx']],
    cancel: ['L2', 'K', 'HF', 'HU', 'S', 'X'], cw: [5, 15],
  },
  L2: {
    name: 'Corte de Pluma', s: 6, a: 3, r: 13,
    anim: [[0, 'smlSnapOver'], [3, 'smlBackW', 'o'], [6, { p: 'smlBack', gh: 0.7 }, 'snap'], [9, { p: 'smlBackOver', gh: 0.2 }, 'o'], [15, 'smlSnapEnd', 'sine'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 210], [7, 0]],
    hits: [{ f: 6, n: 3, seg: SML_REACH, pad: 24, dmg: 34, stun: 20, bstun: 12, kb: [215, 0], stop: 5, h: 'mid', fx: 'smlFeatherFx', sfx: 'smlWingS', spell: 1 }],
    ev: [[3, 'smlWingSwishFx']],
    cancel: ['K', 'HF', 'HU', 'S', 'X'], cw: [6, 17],
  },
  H: {
    name: 'Espada da Estrela', s: 13, a: 4, r: 21,
    charge: { at: 9, min: 16, max: 42, btn: IN.HEAVY },
    anim: [[0, 'ready'], [4, 'smlGloryPre', 'o'], [9, 'smlGloryW', 'sine'], [13, { p: 'smlGlory', gh: 0.9 }, 'snap'], [17, { p: 'smlGlorySink', gh: 0.25 }, 'o'], [27, 'smlSnapEnd', 'sine'], [38, 'ready', 'sine']],
    vel: [[0, 0], [10, 190], [15, 0]],
    hits: [{
      f: 13, n: 4, seg: SML_REACH, pad: 30, dmg: 70, stun: 25, bstun: 16, kb: [390, 0], stop: 7, h: 'mid', fx: 'smlLightBig', sfx: 'smlLightB', big: 1, g: 30, spell: 2,
      ch: { dmg: 108, stun: 32, bstun: 20, g: 64, gbreak: true, kb: [760, -180], wb: true, stop: 10, big: 2, chip: 6, fx: 'smlLightHuge', sfx: 'smlLightB', spell: 2 },
    }],
    ev: [[4, 'smlGatherFx'], [13, 'smlGlorySlamFx']],
    cancel: ['S', 'X'], cw: [13, 27],
  },
  HF: {
    name: 'Lança da Manhã', s: 14, a: 4, r: 22,
    anim: [[0, 'ready'], [5, 'smlLancePre', 'sine'], [10, 'smlLanceW', 'o'], [14, { p: 'smlLance', gh: 1 }, 'snap'], [18, { p: 'smlLanceOver', gh: 0.35 }, 'o'], [28, { p: 'smlLance', pl: 90, hip: [16, -76], gh: 0 }, 'sine'], [40, 'ready', 'sine']],
    vel: [[0, 0], [10, 290], [16, 70], [20, 0]],
    hits: [{ f: 14, n: 4, seg: SML_REACH, pad: 24, dmg: 72, stun: 26, bstun: 16, kb: [840, -140], wb: true, stop: 8, h: 'mid', fx: 'smlLightBig', sfx: 'smlLightB', big: 1, g: 28, spell: 2 }],
    ev: [[8, 'smlGatherFx'], [14, 'smlLanceFx']],
    cancel: ['S', 'X'], cw: [14, 29],
  },
  HU: {
    name: 'Leque de Serafim', s: 9, a: 4, r: 20,
    anim: [[0, 'ready'], [5, 'smlWingUpW', 'o'], [9, { p: 'smlWingUp1', gh: 0.8 }, 'snap'], [12, { p: 'smlWingUp2', gh: 0.8 }], [17, { p: 'smlWingTop', gh: 0.2 }, 'o'], [25, { p: 'smlWingTop', turn: 1 }, 'sine'], [33, { p: 'ready', turn: 2 }, 'sine']],
    vel: [[0, 0], [5, 160], [10, 0]],
    jc: true,
    hits: [{ f: 9, n: 4, seg: SML_REACH, pad: 30, dmg: 62, stun: 30, bstun: 14, kb: [90, -1150], akb: [90, -1020], stop: 7, h: 'mid', fx: 'smlFeatherFx', sfx: 'smlWingS', big: 1, spell: 2 }],
    ev: [[9, 'smlWingBeatFx']],
    cancel: ['S', 'X'], cw: [9, 26],
  },
  K: {
    name: 'Salto de Gala', s: 7, a: 4, r: 13,
    anim: [[0, 'ready'], [2, 'smlKickPre', 'o'], [5, 'smlKickW', 'o'], [7, { p: 'smlKick', gh: 0.5 }, 'snap'], [11, { p: 'smlKickOver', gh: 0.1 }, 'o'], [17, 'smlKickEnd', 'sine'], [24, 'ready', 'sine']],
    vel: [[0, 0], [4, 175], [8, 0]],
    hits: [{ f: 7, n: 4, seg: SML_SHIN, pad: 22, dmg: 46, stun: 20, bstun: 13, kb: [300, 0], stop: 6, h: 'mid', fx: 'smlKickFx', sfx: 'smlKickS' }],
    ev: [[5, 'smlSwishFx'], [7, 'smlWingSwishFx']],
    cancel: ['L1', 'HF', 'S', 'X'], cw: [7, 19],
  },
  KD: {
    name: 'Varrida de Salão', s: 8, a: 5, r: 18,
    anim: [[0, 'ready'], [4, 'smlSweepW', 'o'], [8, { p: 'smlSweep', gh: 0.7 }, 'snap'], [13, { p: 'smlSweep', fF: [110, -10], gh: 0.2 }, 'o'], [22, { p: 'smlSweepW', turn: 1 }, 'sine'], [31, { p: 'ready', turn: 2 }, 'sine']],
    vel: [[0, 0], [4, 165], [9, 0]],
    hits: [{ f: 8, n: 5, seg: SML_LEG, pad: 20, dmg: 49, stun: 26, bstun: 12, kb: [130, 0], kd: true, stop: 6, h: 'low', fx: 'smlKickFx', sfx: 'smlKickS' }],
    ev: [[8, 'smlSweepFx']],
    cancel: ['S', 'X'], cw: [8, 21],
  },
  JL: {
    name: 'Centelha no Ar', s: 5, a: 4, r: 11, air: true, landLag: 5,
    anim: [[0, 'smlFall'], [3, 'smlAirSnapW', 'o'], [5, { p: 'smlAirSnap', gh: 0.5 }, 'snap'], [9, 'smlAirSnap'], [20, 'smlFall', 'sine']],
    hits: [{ f: 5, n: 4, seg: SML_REACH, pad: 24, dmg: 31, stun: 18, kb: [150, -80], akb: [150, -120], stop: 4, h: 'high', fx: 'smlLightFx', sfx: 'smlLightS', spell: 1 }],
    ev: [[3, 'smlSwishFx']],
    cancel: ['JK', 'JH', 'JS', 'JSD'], cw: [5, 16],
  },
  JK: {
    name: 'Ponta de Verniz', s: 6, a: 5, r: 12, air: true, landLag: 6,
    anim: [[0, 'smlFall'], [3, 'smlAirKickW', 'o'], [6, { p: 'smlAirKick', gh: 0.5 }, 'snap'], [11, 'smlAirKick'], [23, 'smlFall', 'sine']],
    hits: [{ f: 6, n: 5, seg: SML_LEG, pad: 20, dmg: 45, stun: 20, kb: [240, -100], akb: [240, -160], stop: 5, h: 'high', fx: 'smlKickFx', sfx: 'smlKickS' }],
    ev: [[6, 'smlWingSwishFx']],
    cancel: ['JH', 'JS', 'JSD'], cw: [6, 18],
  },
  JH: {
    name: 'Corte Celeste', s: 9, a: 5, r: 15, air: true, landLag: 8,
    anim: [[0, 'smlFall'], [5, 'smlAirGloryW', 'o'], [9, { p: 'smlAirGlory', gh: 0.7 }, 'snap'], [14, 'smlAirGlory'], [29, 'smlFall', 'sine']],
    hits: [{ f: 9, n: 5, seg: SML_REACH, pad: 28, dmg: 68, stun: 24, kb: [240, 260], akb: [220, 520], stop: 7, h: 'high', fx: 'smlLightBig', sfx: 'smlLightB', big: 1, spell: 2 }],
    ev: [[4, 'smlGatherFx'], [9, 'smlGlorySlamFx']],
    cancel: ['JS', 'JSD'], cw: [9, 22],
  },
};
