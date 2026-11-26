// Golpes de Pirra, a Ferreira da Têmpera — mecânica de assinatura (Têmpera), carga pesada (+12°) e golpes de base.
// Especiais, projéteis, supremo em 3 atos e IA em pirra-special.js; golpes por direção, Malho no Chão (HD carregável),
// aéreos ↓ e LC em pirra-plus.js; etapas 2, combos fluidos restantes e cadastro em CHAR_DEFS.pirra em pirra-combos.js.
//
// MECÂNICA DE ASSINATURA — TÊMPERA (100% determinística na simulação, prefixo `pir`):
//  - F.pirHeat (0..100, começa em 0), F.pirTemp (quadros de Aço Temperado, 0..500) e F.pirSlag (Escória, 0..150).
//  - Aquecer (só com pirTemp === 0 e pirSlag === 0): +9 por acerto de leve/chute, +15 por acerto de pesado/especial,
//    +5 por golpe bloqueado, +24 no Sopro do Fole (SD), e +12 extras ao carregar golpe até chargeLv === 2.
//    Após 120 quadros sem ganhar Calor, esfria 4 por segundo.
//  - Faixas (fora de Temperada e Escória): Frio (0–39), Rubro (40–79: +8% dano em lâmina), Branco (80–100: +16% dano e +2 bstun).
//  - Superaquecimento: iniciar SN, SF, SU, JS, JSD, H, HF, HD ou HU já com pirHeat === 100 faz o metal virar Escória
//    ao fim do golpe (pirSlag = 150, pirHeat = 0, evento pirOverheat): −15% de dano em lâmina e zero ganho de Calor.
//  - Banho de Têmpera (SB): exige pirHeat >= 40 e pirTemp === 0; consome todo o Calor e ativa Aço Temperado por
//    Math.round(260 + pirHeat * 2.2) quadros (+18% dano em lâmina, +4 bstun, evento pirChime a cada acerto de lâmina).
'use strict';

const PIR_HEAT_MAX = 100, PIR_TH_RUBY = 40, PIR_TH_WHITE = 80;
const PIR_GAIN_LK = 9, PIR_GAIN_HS = 15, PIR_GAIN_BLOCK = 5, PIR_GAIN_BELLOWS = 24, PIR_GAIN_CHARGE2 = 12;
const PIR_COOL_WAIT = 120, PIR_COOL_RATE = 4;
const PIR_SLAG_DUR = 150;
const PIR_RUBY_DMG = 0.08, PIR_WHITE_DMG = 0.16, PIR_WHITE_BSTUN = 2;
const PIR_TEMP_DMG = 0.18, PIR_TEMP_BSTUN = 4, PIR_SLAG_DMG = -0.15;
const PIR_OVER_MOVES = new Set(['SN', 'SF', 'SU', 'JS', 'JSD', 'H', 'HF', 'HD', 'HU']);

const PIR_THRUST = ['sh', 'eF', 'hF', 'mid', 'tip'];
const PIR_BLADE = ['hF', 'mid', 'tip'];
const PIR_STAFF = ['butt', 'mid', 'tip'];
const PIR_HAND = ['sh', 'eF', 'hF'];
const PIR_BOOT = ['hip', 'kF', 'fF'];
const PIR_LOW_BOOT = ['kF', 'fF'];
const PIR_BACK_BOOT = ['hip', 'kB', 'fB'];

const pirLim = () => ARENA.half - ARENA.wallPad;
const pirLive = M => M.phase === 'fight' && !M.cine;

function pirInit(M, F) {
  if (F.pirRound === M.round) return;
  F.pirRound = M.round;
  F.pirHeat = 0;
  F.pirTemp = 0;
  F.pirTempMax = 480;
  F.pirSlag = 0;
  F.pirIdleHeatT = 0;
  F.pirOverArmed = 0;
  F.pirChargeGranted = 0;
  F.pirZone = 0;
}

function pirZoneOf(heat) {
  return heat >= PIR_TH_WHITE ? 2 : heat >= PIR_TH_RUBY ? 1 : 0;
}

function pirSetHeat(M, F, val, why) {
  const next = clamp(val, 0, PIR_HEAT_MAX);
  F.pirHeat = next;
  const z = pirZoneOf(next);
  if (z !== F.pirZone) {
    const prev = F.pirZone;
    F.pirZone = z;
    if (z > prev && M && pirLive(M)) emit(M, 'pirZoneUp', F, { zone: z, heat: Math.round(next), why: why || '' });
  }
}

function pirAddHeat(M, F, d, why) {
  if (!d) return;
  if (d > 0) {
    if (F.pirTemp > 0 || F.pirSlag > 0) return;
    F.pirIdleHeatT = 0;
  }
  pirSetHeat(M, F, F.pirHeat + d, why);
}

function pirTriggerOverheat(M, F) {
  F.pirOverArmed = 0;
  F.pirHeat = 0;
  F.pirZone = 0;
  F.pirSlag = PIR_SLAG_DUR;
  F.pirIdleHeatT = 0;
  emit(M, 'pirOverheat', F, { slag: PIR_SLAG_DUR });
}

function pirIsBlade(A, h, P) {
  if (h.pirBlade === false) return false;
  if (h.pirBlade) return true;
  if (P) return P.type === 'pirSpark' || P.type === 'pirSparkTemp' || P.type === 'pirGrandSpark' || P.type === 'pirCinder';
  const mv = moveOf(A);
  return !!(mv && mv.tier >= 3 && !mv.super);
}

function pirCanStart(M, F, id) {
  pirInit(M, F);
  if (id === 'SB') return F.pirHeat >= PIR_TH_RUBY && F.pirTemp === 0 && F.pirSlag === 0;
  return true;
}

function pirOnStart(M, F, O, id, mv) {
  pirInit(M, F);
  F.pirChargeGranted = 0;
  if (F.pirOverArmed) {
    if (id === 'SB' || id === 'X') F.pirOverArmed = 0;
    else pirTriggerOverheat(M, F);
  }
  for (const h of mv.hits) {
    if (h.pirHotRip && !(F.pirTemp > 0 || F.pirHeat >= PIR_TH_WHITE)) F.hitMask |= 1 << h.idx;
  }
  if (id === 'SB') {
    const heat = F.pirHeat;
    F.pirHeat = 0;
    F.pirZone = 0;
    F.pirIdleHeatT = 0;
    F.pirTemp = Math.round(260 + heat * 2.2);
    F.pirTempMax = F.pirTemp;
    emit(M, 'pirQuench', F, { heat: Math.round(heat), dur: F.pirTemp });
    return;
  }
  if (PIR_OVER_MOVES.has(id) && F.pirTemp === 0 && F.pirSlag === 0 && F.pirHeat >= PIR_HEAT_MAX - 1e-6) {
    F.pirOverArmed = 1;
  }
  void O;
}

function pirAfterState(M, F) {
  if (F.st === 'attack' && F.chargeDone && !F.pirChargeGranted) {
    F.pirChargeGranted = 1;
    if (F.chargeLv === 2) {
      pirAddHeat(M, F, PIR_GAIN_CHARGE2, 'charge2');
      emit(M, 'pirChargeColossus', F, { lv: 2, mv: F.mv });
    } else if (F.chargeLv === 1) {
      emit(M, 'pirChargeColossus', F, { lv: 1, mv: F.mv });
    }
  }
  if (F.pirOverArmed && F.st !== 'attack' && F.st !== 'cine') pirTriggerOverheat(M, F);
}

function pirOnTick(M, F) {
  pirInit(M, F);
  if (F.pirOverArmed && F.st !== 'attack' && F.st !== 'cine') pirTriggerOverheat(M, F);
  if (!pirLive(M)) return;
  if (F.pirTemp > 0) {
    if (--F.pirTemp === 0) {
      F.pirHeat = 0;
      F.pirZone = 0;
      F.pirIdleHeatT = 0;
      emit(M, 'pirTempEnd', F, {});
    }
    return;
  }
  if (F.pirSlag > 0) {
    if (--F.pirSlag === 0) {
      F.pirIdleHeatT = 0;
      emit(M, 'pirSlagEnd', F, {});
    }
    return;
  }
  if (F.pirHeat > 0) {
    F.pirIdleHeatT++;
    if (F.pirIdleHeatT > PIR_COOL_WAIT) pirSetHeat(M, F, F.pirHeat - PIR_COOL_RATE * DT, 'cool');
  } else {
    F.pirIdleHeatT = 0;
  }
}

function pirModHit(M, A, D, h, p, P) {
  pirInit(M, A);
  if (!pirIsBlade(A, h, P)) return h;
  if (A.pirTemp > 0) {
    return Object.assign({}, h, {
      dmg: Math.max(1, Math.round(h.dmg * (1 + PIR_TEMP_DMG))),
      bstun: (h.bstun || 10) + PIR_TEMP_BSTUN,
      pirTempered: true,
    });
  }
  if (A.pirSlag > 0) {
    return Object.assign({}, h, {
      dmg: Math.max(1, Math.round(h.dmg * (1 + PIR_SLAG_DMG))),
      pirSlagged: true,
    });
  }
  if (A.pirHeat >= PIR_TH_WHITE) {
    return Object.assign({}, h, {
      dmg: Math.max(1, Math.round(h.dmg * (1 + PIR_WHITE_DMG))),
      bstun: (h.bstun || 10) + PIR_WHITE_BSTUN,
      pirWhite: true,
    });
  }
  if (A.pirHeat >= PIR_TH_RUBY) {
    return Object.assign({}, h, {
      dmg: Math.max(1, Math.round(h.dmg * (1 + PIR_RUBY_DMG))),
      pirRuby: true,
    });
  }
  void D; void p;
  return h;
}

function pirOnContact(M, A, D, r, h, p, P) {
  pirInit(M, A);
  if (!pirLive(M)) return;
  if (r === 'hit' && A.pirTemp > 0 && pirIsBlade(A, h, P)) {
    emit(M, 'pirChime', A, { px: p[0], py: p[1], target: D.slot });
  }
  if (h.noHeatGain || A.pirTemp > 0 || A.pirSlag > 0) return;
  if (P && P.pirHeated) return;
  if (P && P.type === 'pirGrandSpark') P.pirHeated = 1;
  if (r === 'block') {
    pirAddHeat(M, A, PIR_GAIN_BLOCK, 'block');
    return;
  }
  if (r === 'hit') {
    if (P) { pirAddHeat(M, A, PIR_GAIN_HS, 'proj'); return; }
    const mv = moveOf(A);
    pirAddHeat(M, A, mv && mv.tier >= 3 ? PIR_GAIN_HS : PIR_GAIN_LK, 'hit');
  }
}

Object.assign(PIR_DEF, {
  onTick: pirOnTick,
  afterState: pirAfterState,
  canStart: pirCanStart,
  onStart: pirOnStart,
  modHit: pirModHit,
  onContact: pirOnContact,
});

// ---------- ajudas de coreografia dos combos ----------
function pirGoTo(F, tx, ty) {
  const lim = pirLim();
  tx = clamp(tx, -lim, lim);
  ty = Math.min(0, ty);
  F.vx = (tx - F.x) / DT;
  F.vy = (ty - F.y) / DT - statsOf(F).gravity * F.grav * DT;
}

function pirHoldAt(O, x, y, k, anim) {
  if (O.st === 'hitstun') { setState(O, 'juggle'); O.stunT = 12; }
  O.x = lerp(O.x, clamp(x, -pirLim(), pirLim()), k);
  O.y = Math.min(-2, lerp(O.y, y, k));
  O.vx = 0; O.vy = 0; O.grav = 1; O.noPush = 1;
  O.stunT = Math.max(O.stunT, O.sf + 8);
  if (anim && O.anim !== anim) playAnim(O, anim);
}

const PIR_HELD_ST = new Set(['hitstun', 'juggle']);
const pirCanHold = (F, O) => (F.hitMask & 1) && PIR_HELD_ST.has(O.st) && O.hp > 0 && F.connected && F.confirmed;

function pirPin(M, F, O, f, f0, f1, anim) {
  if (f < f0 || f > f1 || !pirCanHold(F, O)) return false;
  if (O.y < -2) { pirHoldAt(O, O.x, O.y, 0.45, anim === 'hitLow' ? 'airHit' : anim || 'airHit'); return true; }
  O.vx = 0; O.noPush = 1;
  O.stunT = Math.max(O.stunT, O.sf + 8);
  if (anim && O.anim !== anim) playAnim(O, anim);
  if (f === f1) O.noPush = 0;
  void M;
  return true;
}

const pirFaceO = (F, O) => { F.face = sgn(O.x - F.x) || F.face; };

// ---------- poses refinadas (Pre → W → Impacto → Over → End) dos golpes de base ----------
Object.assign(PIR_DEF.poses, pirPoses({
  // L1: batida curta de lingote pela frente com torção de ombro e passagem do ponto
  pirTapPre: { hip: [-6, -77], ln: 2, hd: -2, hF: [24, -10], hB: [0, 12], fF: [34, 0], fB: [-36, 0], sa: -40, sg: 42, sb: 14, sbw: 1 },
  pirTapW: { hip: [-10, -75], ln: -4, hd: -2, hF: [12, -24], hB: [-8, 4], fF: [32, 0], fB: [-38, 0], sa: -64, sg: 44, sb: 14, sbw: 1 },
  pirTap: { hip: [14, -71], ln: 20, hd: -10, hF: [54, 2], hB: [18, 16], fF: [50, 0], fB: [-34, -2], sa: -3, sg: 36, sb: 11, sbw: 1, glow: 0.35 },
  pirTapOver: { hip: [16, -69], ln: 24, hd: -8, hF: [56, 10], hB: [20, 22], fF: [52, 0], fB: [-34, -3], sa: 10, sg: 36, sb: 11, sbw: 1, glow: 0.2 },
  pirTapEnd: { hip: [8, -74], ln: 14, hd: -6, hF: [42, 12], hB: [10, 22], fF: [46, 0], fB: [-34, 0], sa: 8, sg: 40, sb: 12, sbw: 1 },
  // L2: volta de revés chanfrada
  pirBackW: { hip: [0, -73], ln: 6, hd: -2, hF: [18, 20], hB: [-2, 26], fF: [38, 0], fB: [-38, 0], sa: 42, sg: 44, sb: 14, sbw: 1 },
  pirBack: { hip: [18, -69], ln: 22, hd: -12, hF: [58, -12], hB: [20, 6], fF: [54, 0], fB: [-36, -4], sa: -14, sg: 34, sb: 11, sbw: 1, glow: 0.5 },
  pirBackOver: { hip: [20, -70], ln: 18, hd: -14, hF: [54, -22], hB: [18, -2], fF: [54, 0], fB: [-36, -4], sa: -28, sg: 36, sb: 12, sbw: 1, glow: 0.25 },
  // H: Baque de Malho (carregável! Pre → W alto arqueado → Slam → Sink/Over pesado → End)
  pirSlamPre: { hip: [-8, -74], ln: 4, hd: -4, hF: [22, -26], hB: [0, -10], fF: [34, 0], fB: [-38, 0], sa: -78, sg: 40, sb: 13, sbw: 1, glow: 0.25 },
  pirSlamW: { hip: [-16, -82], ln: -18, hd: -14, hF: [4, -56], hB: [-14, -40], fF: [28, -2], fB: [-44, 0], sa: -136, sg: 38, sb: 14, sbw: 1, glow: 0.55 },
  pirSlam: { hip: [22, -62], ln: 38, hd: -6, hF: [56, 16], hB: [24, 24], fF: [60, 0], fB: [-40, -4], sa: 20, sg: 32, sb: 10, sbw: 1, glow: 0.9 },
  pirSlamOver: { hip: [25, -54], ln: 46, hd: 6, hF: [54, 28], hB: [22, 32], fF: [62, 0], fB: [-40, -2], sa: 34, sg: 32, sb: 10, sbw: 1, glow: 0.45 },
  pirSlamEnd: { hip: [16, -68], ln: 24, hd: -6, hF: [44, 20], hB: [14, 26], fF: [54, 0], fB: [-38, 0], sa: 24, sg: 38, sb: 12, sbw: 1 },
  // HF: Cravada de Bancada (carregável! Pre → W recuado na mola → Drive → Over estendido)
  pirDrivePre: { hip: [-10, -72], ln: 6, hd: -4, hF: [12, 12], hB: [-12, 20], fF: [32, 0], fB: [-42, 0], sa: 4, sg: 42, sb: 14, sbw: 1, glow: 0.25 },
  pirDriveW: { hip: [-20, -66], ln: 14, hd: -8, hF: [-8, 14], hB: [-30, 22], fF: [26, 0], fB: [-52, 0], sa: -2, sg: 46, sb: 15, sbw: 1, glow: 0.55 },
  pirDrive: { hip: [30, -60], ln: 38, hd: -16, hF: [61, 0], hB: [24, 10], fF: [70, 0], fB: [-38, -8], sa: -2, sg: 28, sb: 8, sbw: 1, glow: 0.95 },
  pirDriveOver: { hip: [34, -58], ln: 42, hd: -12, hF: [62, 4], hB: [26, 14], fF: [72, 0], fB: [-40, -6], sa: 4, sg: 28, sb: 8, sbw: 1, glow: 0.4 },
  // HU: Corte de Chaminé
  pirUpperPre: { hip: [-4, -66], ln: 16, hd: -4, hF: [28, 22], hB: [6, 28], fF: [36, 0], fB: [-38, 0], sa: 22, sg: 42, sb: 14, sbw: 1 },
  pirUpperW: { hip: [-8, -54], ln: 32, hd: -6, hF: [24, 34], hB: [2, 40], fF: [36, 0], fB: [-42, 0], sa: 44, sg: 42, sb: 14, sbw: 1, glow: 0.35 },
  pirUpper: { hip: [14, -88], ln: -12, hd: -22, hF: [46, -46], hB: [16, -22], fF: [48, 0], fB: [-26, -6], sa: -70, sg: 32, sb: 10, sbw: 1, glow: 0.9 },
  pirUpperTop: { hip: [8, -94], ln: -20, hd: -26, hF: [30, -56], hB: [4, -32], fF: [44, 0], fB: [-24, -10], sa: -92, sg: 36, sb: 12, sbw: 1, glow: 0.45 },
  // K: Bota Ferrada
  pirBootPre: { hip: [-4, -78], ln: 2, hd: -2, hF: [30, 8], hB: [-6, 18], fF: [28, -12], fB: [-28, 0], sa: -26, sg: 44, sb: -1, sbw: 0 },
  pirBootW: { hip: [-10, -82], ln: -6, hd: -2, hF: [24, 6], hB: [-16, 20], fF: [20, -34], fB: [-24, 0], sa: -38, sg: 46, sb: -1, sbw: 0 },
  pirBoot: { hip: [12, -82], ln: -18, hd: 4, hF: [18, 12], hB: [-28, 16], fF: [84, -40], fB: [-22, 0], sa: -50, sg: 48, sb: -1, sbw: 0 },
  pirBootOver: { hip: [14, -80], ln: -12, hd: 2, hF: [22, 14], hB: [-24, 18], fF: [76, -24], fB: [-24, 0], sa: -42, sg: 46, sb: -1, sbw: 0 },
  pirBootEnd: { hip: [8, -80], ln: -4, hd: -2, hF: [28, 10], hB: [-16, 20], fF: [52, -12], fB: [-26, 0], sa: -28, sg: 44, sb: -1, sbw: 0 },
  // KD: Calcanhar de Escória
  pirLowKickW: { hip: [-8, -52], ln: 26, hd: -6, hF: [30, 24], hB: [6, 30], fF: [32, 0], fB: [-42, 0], sa: -14, sg: 46, sb: 14, sbw: 1 },
  pirLowKick: { hip: [8, -40], ln: 38, hd: -10, hF: [22, 34], hB: [-20, 26], fF: [88, -8], fB: [-32, 0], sa: -28, sg: 48, sb: -1, sbw: 0 },
  pirLowKickOver: { hip: [10, -44], ln: 32, hd: -8, hF: [26, 30], hB: [-14, 28], fF: [78, -2], fB: [-34, 0], sa: -20, sg: 46, sb: -1, sbw: 0 },
  // Aéreos com antecipação e passagem
  pirAirSlashW: { hip: [0, -90], ln: -4, hd: -4, hF: [10, -30], hB: [-14, 4], fF: [22, -38], fB: [-12, -20], sa: -72, sg: 42, sb: -1, sbw: 0 },
  pirAirSlash: { hip: [0, -88], ln: 22, hd: -10, hF: [54, 6], hB: [16, 16], fF: [26, -34], fB: [-14, -14], sa: 10, sg: 34, sb: 10, sbw: 1, glow: 0.45 },
  pirAirSlashOver: { hip: [0, -87], ln: 26, hd: -6, hF: [50, 18], hB: [14, 24], fF: [24, -30], fB: [-16, -12], sa: 24, sg: 36, sb: 11, sbw: 1, glow: 0.2 },
  pirAirBootW: { hip: [0, -90], ln: 14, hd: 0, hF: [26, 0], hB: [-22, 12], fF: [14, -46], fB: [-16, -28], sa: -30, sg: 46, sb: -1, sbw: 0 },
  pirAirBoot: { hip: [0, -88], ln: -20, hd: 8, hF: [18, 8], hB: [-30, 14], fF: [80, -18], fB: [-10, -36], sa: -46, sg: 46, sb: -1, sbw: 0 },
  pirAirSlamW: { hip: [0, -92], ln: -22, hd: -10, hF: [6, -56], hB: [-12, -42], fF: [20, -40], fB: [-14, -22], sa: -126, sg: 38, sb: 12, sbw: 1, glow: 0.55 },
  pirAirSlam: { hip: [0, -86], ln: 38, hd: 8, hF: [50, 26], hB: [20, 30], fF: [-22, -38], fB: [-38, -26], sa: 42, sg: 34, sb: 10, sbw: 1, glow: 0.9 },
}));

MOVES.pirra = {
  L1: {
    name: 'Toque de Tenaz', s: 5, a: 3, r: 11,
    anim: [[0, 'ready'], [1, 'pirTapPre', 'o'], [3, 'pirTapW', 'o'], [5, { p: 'pirTap', gh: 0.45 }, 'snap'], [8, { p: 'pirTapOver', gh: 0.2 }, 'o'], [13, 'pirTapEnd', 'sine'], [19, 'ready', 'sine']],
    vel: [[0, 0], [3, 210], [6, 0]],
    hits: [{ f: 5, n: 3, seg: PIR_THRUST, pad: 18, dmg: 33, stun: 18, bstun: 11, kb: [190, 0], stop: 4, h: 'mid', fx: 'pirClang', sfx: 'pirClang', pirBlade: true }],
    ev: [[5, 'pirSwingFx']],
    cancel: ['L2', 'K', 'H', 'HF', 'HU', 'S', 'X'], cw: [5, 15],
  },
  L2: {
    name: 'Revés de Lingote', s: 6, a: 3, r: 13,
    anim: [[0, 'pirTapOver'], [3, 'pirBackW', 'o'], [6, { p: 'pirBack', gh: 0.6 }, 'snap'], [9, { p: 'pirBackOver', gh: 0.2 }, 'o'], [15, 'pirTapEnd', 'sine'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 250], [7, 0]],
    hits: [{ f: 6, n: 3, seg: PIR_THRUST, pad: 19, dmg: 35, stun: 21, bstun: 12, kb: [220, 0], stop: 5, h: 'mid', fx: 'pirClang', sfx: 'pirClang', pirBlade: true }],
    ev: [[6, 'pirSwingFx']],
    cancel: ['H', 'HF', 'HU', 'K', 'S', 'X'], cw: [6, 17],
  },
  H: {
    name: 'Baque de Malho', s: 12, a: 4, r: 20,
    charge: { at: 8, min: 15, max: 40, btn: IN.HEAVY },
    anim: [
      [0, 'ready'], [3, 'pirSlamPre', 'o'], [8, 'pirSlamW', 'sine'], [10, { p: 'pirSlamW', hip: [-18, -84] }],
      [12, { p: 'pirSlam', gh: 1 }, 'snap'], [16, { p: 'pirSlamOver', gh: 0.35 }, 'o'], [25, 'pirSlamEnd', 'sine'], [36, 'ready', 'sine'],
    ],
    vel: [[0, 0], [9, -40], [11, 380], [15, 110], [18, 0]],
    hits: [{
      f: 12, n: 4, seg: PIR_THRUST, pad: 24, dmg: 72, stun: 26, bstun: 17, kb: [450, 0], stop: 9, h: 'high', fx: 'pirHeavy', sfx: 'pirHeavy', big: 1, pirBlade: true,
      ch: { dmg: 118, stun: 34, bstun: 22, g: 72, gbreak: true, kb: [880, -240], akb: [880, -280], wb: true, stop: 11, big: 2, chip: 8, fx: 'pirColossusHit', sfx: 'pirColossusHit', pirBlade: true },
    }],
    ev: [[6, 'pirGlintFx'], [12, 'pirSlamFx']],
    cancel: ['S', 'X'], cw: [12, 29],
  },
  HF: {
    name: 'Cravada de Bancada', s: 13, a: 5, r: 20,
    charge: { at: 9, min: 15, max: 40, btn: IN.HEAVY },
    anim: [
      [0, 'ready'], [4, 'pirDrivePre', 'o'], [9, 'pirDriveW', 'sine'], [11, { p: 'pirDriveW', hip: [-22, -64] }],
      [13, { p: 'pirDrive', gh: 1 }, 'snap'], [18, { p: 'pirDriveOver', gh: 0.35 }, 'o'], [27, 'pirSlamEnd', 'sine'], [38, 'ready', 'sine'],
    ],
    vel: [[0, 0], [10, 0], [12, 740], [17, 340], [21, 0]],
    hits: [{
      f: 13, n: 5, seg: PIR_THRUST, pad: 23, dmg: 76, stun: 28, bstun: 17, kb: [880, -150], stop: 9, wb: true, h: 'mid', fx: 'pirHeavy', sfx: 'pirHeavy', big: 1, chip: 4, pirBlade: true,
      ch: { dmg: 122, stun: 35, bstun: 22, g: 72, gbreak: true, kb: [1040, -240], akb: [1040, -280], wb: true, stop: 11, big: 2, chip: 9, fx: 'pirColossusHit', sfx: 'pirColossusHit', pirBlade: true },
    }],
    ev: [[11, 'pirStepDust'], [13, 'pirThrustFx']],
    cancel: ['S', 'X'], cw: [13, 28],
  },
  HU: {
    name: 'Corte de Chaminé', s: 10, a: 5, r: 21,
    anim: [[0, 'ready'], [2, 'pirUpperPre', 'o'], [6, 'pirUpperW', 'o'], [10, { p: 'pirUpper', gh: 0.9 }, 'snap'], [15, { p: 'pirUpperTop', gh: 0.3 }, 'o'], [25, 'pirTapEnd', 'sine'], [36, 'ready', 'sine']],
    vel: [[0, 0], [5, 320], [10, 60], [12, 0]],
    hits: [{ f: 10, n: 5, seg: PIR_THRUST, pad: 24, dmg: 60, stun: 34, bstun: 14, kb: [55, -1080], stop: 7, h: 'mid', fx: 'pirSlash', sfx: 'pirHeavy', big: 1, jp: 0, pirBlade: true }],
    ev: [[10, 'pirUpperFx']],
    jc: true, cancel: ['S', 'X'], cw: [10, 26],
  },
  K: {
    name: 'Bota Ferrada', s: 7, a: 4, r: 14,
    anim: [[0, 'ready'], [2, 'pirBootPre', 'o'], [5, 'pirBootW', 'o'], [7, { p: 'pirBoot', gh: 0.55 }, 'snap'], [11, { p: 'pirBootOver', gh: 0.15 }, 'o'], [17, 'pirBootEnd', 'sine'], [25, 'ready', 'sine']],
    vel: [[0, 0], [3, 360], [8, 100], [10, 0]],
    hits: [{ f: 7, n: 4, seg: PIR_BOOT, pad: 22, dmg: 50, stun: 19, bstun: 13, kb: [360, 0], stop: 6, h: 'mid', fx: 'pirBoot', sfx: 'pirBoot', pirBlade: false }],
    ev: [[7, 'pirBootFx']],
    cancel: ['H', 'HF', 'HU', 'S', 'X'], cw: [7, 19],
  },
  KD: {
    name: 'Calcanhar de Escória', s: 8, a: 5, r: 17,
    anim: [[0, 'ready'], [4, 'pirLowKickW', 'o'], [8, { p: 'pirLowKick', gh: 0.65 }, 'snap'], [13, { p: 'pirLowKickOver', gh: 0.2 }, 'o'], [21, 'pirLowKickW', 'sine'], [30, 'ready', 'sine']],
    vel: [[0, 0], [4, 210], [9, 0]],
    hits: [{ f: 8, n: 5, seg: PIR_BOOT, pad: 22, dmg: 50, stun: 22, bstun: 12, kb: [180, 0], kd: true, stop: 6, h: 'low', fx: 'pirBoot', sfx: 'pirBoot', pirBlade: false }],
    ev: [[8, 'pirSweepFx']],
    cancel: ['S', 'X'], cw: [8, 21],
  },
  JL: {
    name: 'Corte em Salto', s: 5, a: 4, r: 11, air: true, landLag: 4,
    anim: [[0, 'pirFall'], [3, 'pirAirSlashW', 'o'], [5, { p: 'pirAirSlash', gh: 0.6 }, 'snap'], [9, { p: 'pirAirSlashOver', gh: 0.2 }, 'o'], [20, 'pirFall', 'sine']],
    hits: [{ f: 5, n: 4, seg: PIR_BLADE, pad: 20, dmg: 36, stun: 18, kb: [220, -180], akb: [200, -340], stop: 4, h: 'high', fx: 'pirClang', sfx: 'pirClang', pirBlade: true }],
    ev: [[5, 'pirSwingFx']],
    cancel: ['JK', 'JH', 'JS'], cw: [5, 16],
  },
  JK: {
    name: 'Sola de Ferro no Ar', s: 6, a: 6, r: 11, air: true, landLag: 5,
    anim: [[0, 'pirFall'], [3, 'pirAirBootW', 'o'], [6, { p: 'pirAirBoot', gh: 0.7 }, 'snap'], [12, { p: 'pirAirBoot', fF: [70, -10], gh: 0.2 }, 'o'], [23, 'pirFall', 'sine']],
    hits: [{ f: 6, n: 6, seg: PIR_BOOT, pad: 22, dmg: 45, stun: 20, kb: [300, -120], akb: [280, -320], stop: 5, h: 'high', fx: 'pirBoot', sfx: 'pirBoot', pirBlade: false }],
    ev: [[6, 'pirBootFx']],
    cancel: ['JH', 'JS'], cw: [6, 18],
  },
  JH: {
    name: 'Bigornada Aérea', s: 8, a: 8, r: 13, air: true, landLag: 9,
    anim: [[0, 'pirFall'], [4, 'pirAirSlamW', 'o'], [8, { p: 'pirAirSlam', gh: 0.9 }, 'snap'], [15, { p: 'pirAirSlam', ln: 44, gh: 0.3 }, 'o'], [29, 'pirFall', 'sine']],
    impulse: [[8, 860, 140]],
    hits: [{ f: 8, n: 8, seg: PIR_THRUST, pad: 24, dmg: 64, stun: 22, kb: [240, -220], akb: [180, 900], gb: true, stop: 8, h: 'high', fx: 'pirHeavy', sfx: 'pirHeavy', big: 1, pirBlade: true }],
    ev: [[4, 'pirGlintFx'], [8, 'pirSlamFx']],
  },
};
