// Golpes de Vitra, a Sopradora de Vidro — mecânica SOPRO & ESTILHAÇO e golpes de base (L1, L2, H, HF, HU, K, KD, JL,
// JK, JH), incluindo golpes pesados carregados (`charge` em H e HF). Especiais, projéteis, cinemática em 3 atos e IA
// ficam em vitra-special.js; normais direcionais, HD carregado, aéreos ↓ e LC em vitra-plus.js; sequências e o
// cadastro final em CHAR_DEFS.vitra em vitra-combos.js.
'use strict';

const VTR_RUBY = 1, VTR_COBALT = 2, VTR_AMBER = 3, VTR_AMP_MAX = 3;
const VTR_DEF_MIN = 28, VTR_DEF_REFUND = 0.18;
const VTR_RUBY_DMG = 16, VTR_COBALT_STUN = 6, VTR_COBALT_BSTUN = 5;
const VTR_AMBER_METER = 14, VTR_AMBER_SHARD_DMG = 12;
const VTR_ROSE_BASE = 24, VTR_ROSE_PER = 18, VTR_ROSE_CD = 180, VTR_BLOW_CD = 75;
const VTR_SHAT_LABEL_T = 45;

const VTR_SHATTER_MVS = new Set(['SF', 'SU', 'HD', 'JS']);
const VTR_FREE_ST = new Set(['idle', 'walk', 'run', 'crouch', 'air', 'prejump', 'land', 'brake', 'block', 'dash', 'backdash', 'airdash']);
const VTR_HELD_ST = new Set(['hitstun', 'juggle']);

const VTR_PIPE = ['sh', 'eF', 'hF', 'tip'];
const VTR_BUTT = ['sh', 'eB', 'hB', 'butt'];
const VTR_SHAFT = ['butt', 'hF', 'tip'];
const VTR_HAND = ['sh', 'eF', 'hF'];
const VTR_LEG = ['kF', 'fF'];
const VTR_LEG_HIP = ['hip', 'kF', 'fF'];
const VTR_HEEL = ['kB', 'fB'];
const VTR_HEEL_HIP = ['hip', 'kB', 'fB'];

const vtrLim = () => ARENA.half - ARENA.wallPad;
const vtrLive = M => M.phase === 'fight' && !M.cine;

// ---------- estado da mecânica (determinístico, simétrico, zerado a cada round) ----------
function vtrInit(M, F) {
  if (F.vtrRound === M.round) return;
  F.vtrRound = M.round;
  F.vtrAmp = [];
  F.vtrSeq = 0;
  F.vtrHp = F.hp;
  F.vtrDefLock = 0;
  F.vtrCineSkip = 0;
  F.vtrUsed = 0;
  F.vtrShardDone = 0;
  F.vtrRoseN = 0;
  F.vtrShatT = 0;
  F.vtrDryT = 0;
}

// Sopra uma nova Ampola em ciclo determinístico: 1 Rubi -> 2 Cobalto -> 3 Âmbar (mantendo até 3; substitui a mais antiga)
function vtrBlow(M, F, why) {
  vtrInit(M, F);
  const color = (F.vtrSeq++ % 3) + 1;
  if (F.vtrAmp.length >= VTR_AMP_MAX) F.vtrAmp.shift();
  F.vtrAmp.push(color);
  emit(M, 'vtrBlow', F, { color, count: F.vtrAmp.length, amps: F.vtrAmp.slice(), why: why || '' });
  return color;
}

// Aviso visual/sonoro quando o jogador tenta Rosa de Catedral (← + S) sem nenhuma ampola
function vtrDryCheck(M, F) {
  if (F.vtrDryT > 0 || !vtrLive(M) || F.y < -2 || !VTR_FREE_ST.has(F.st) || F.cd.SB > 0) return;
  if (pressed(M, F, IN.SPECIAL, 1) && held(F, backBit(F)) && !held(F, IN.DOWN) && !held(F, IN.UP) && F.vtrAmp.length === 0) {
    F.vtrDryT = 24;
    emit(M, 'vtrDry', F, {});
  }
}

function vtrOnTick(M, F, O) {
  vtrInit(M, F);
  if (F.vtrShatT > 0) F.vtrShatT--;
  if (F.vtrDryT > 0) F.vtrDryT--;
  vtrDryCheck(M, F);
  // Estilhaço dourado extra de Âmbar: dispara no primeiro quadro ativo do golpe que consumiu Âmbar
  if (F.st === 'attack' && F.vtrUsed === VTR_AMBER && !F.vtrShardDone && vtrLive(M)) {
    const mv = moveOf(F);
    if (mv && F.mf >= mv.s) {
      F.vtrShardDone = 1;
      spawnProjectile(M, F, O, 'vtrShard', {});
    }
  }
}

// Defesa Frágil: devolve 18% de golpe pesado recebido (lost >= 28) fora de M.cine e com F.hp > 0, no máx. 1 por combo levado
function vtrAfterState(M, F) {
  vtrInit(M, F);
  if (M.cine) {
    F.vtrCineSkip = 1;
    F.vtrHp = F.hp;
    return;
  }
  if (F.vtrCineSkip) {
    F.vtrCineSkip = 0;
    F.vtrHp = F.hp;
    return;
  }
  const lost = F.vtrHp - F.hp;
  if (lost <= 0 && VTR_FREE_ST.has(F.st)) F.vtrDefLock = 0;
  if (M.phase === 'fight' && lost >= VTR_DEF_MIN && F.hp > 0 && !F.vtrDefLock && F.vtrAmp.length > 0) {
    const color = F.vtrAmp.shift();
    const heal = Math.round(lost * VTR_DEF_REFUND);
    F.hp = Math.min(F.hpMax, F.hp + heal);
    F.vtrDefLock = 1;
    F.vtrShatT = VTR_SHAT_LABEL_T;
    emit(M, 'vtrShatterDef', F, { color, lost, heal, hp: F.hp, amps: F.vtrAmp.slice() });
  }
  F.vtrHp = F.hp;
}

function vtrCanStart(M, F, id) {
  vtrInit(M, F);
  if (id === 'SB') return F.vtrAmp.length >= 1;
  return true;
}

function vtrOnStart(M, F, O, id) {
  vtrInit(M, F);
  F.vtrUsed = 0;
  F.vtrShardDone = 0;
  if (id === 'SB') {
    F.vtrRoseN = F.vtrAmp.length;
    const amps = F.vtrAmp.slice();
    F.vtrAmp.length = 0;
    F.vtrShatT = VTR_SHAT_LABEL_T;
    emit(M, 'vtrRose', F, { count: F.vtrRoseN, amps });
    return;
  }
  if (VTR_SHATTER_MVS.has(id) && F.vtrAmp.length > 0) {
    F.vtrUsed = F.vtrAmp.shift();
    F.vtrShatT = VTR_SHAT_LABEL_T;
    if (F.vtrUsed === VTR_AMBER) F.meter = Math.min(100, F.meter + VTR_AMBER_METER);
    emit(M, 'vtrShatterAtk', F, { color: F.vtrUsed, mv: id, amps: F.vtrAmp.slice() });
  }
  void O;
}

function vtrModHit(M, A, D, h, p, P) {
  vtrInit(M, A);
  if (!P && A.mv === 'SB') {
    const n = Math.max(1, A.vtrRoseN || 1);
    return Object.assign({}, h, { dmg: VTR_ROSE_BASE + VTR_ROSE_PER * n, vtrRose: n });
  }
  const amp = P ? (P.type === 'vtrRain' && P.o ? P.o.amp || 0 : 0) : (VTR_SHATTER_MVS.has(A.mv) ? A.vtrUsed || 0 : 0);
  if (amp === VTR_RUBY) {
    return Object.assign({}, h, { dmg: h.dmg + VTR_RUBY_DMG, fx: h.big >= 2 ? h.fx : 'vtrRubyHit', sfx: h.big >= 2 ? h.sfx : 'vtrRuby', vtrAmp: VTR_RUBY });
  }
  if (amp === VTR_COBALT) {
    return Object.assign({}, h, { stun: h.stun + VTR_COBALT_STUN, bstun: h.bstun + VTR_COBALT_BSTUN, fx: h.big >= 2 ? h.fx : 'vtrCobaltHit', sfx: h.big >= 2 ? h.sfx : 'vtrCobalt', vtrAmp: VTR_COBALT });
  }
  if (amp === VTR_AMBER) {
    return Object.assign({}, h, { fx: h.big >= 2 ? h.fx : 'vtrAmberHit', sfx: h.big >= 2 ? h.sfx : 'vtrAmber', vtrAmp: VTR_AMBER });
  }
  void D; void p;
  return h;
}

function vtrOnContact(M, A, D, r, h, p, P) {
  vtrInit(M, A);
  if (!vtrLive(M) || r !== 'hit') return;
  // Acertar Bolha Iridescente (SN) ou Orbe Real de Murano (SN carregado) sopra +1 Ampola
  if (P && P.type === 'vtrBubble') {
    vtrBlow(M, A, 'SN');
    return;
  }
  if (P && P.type === 'vtrGrandOrb' && P.o && !P.o.blew) {
    P.o.blew = 1;
    vtrBlow(M, A, 'SN:charge');
    return;
  }
  // Acertar o último golpe de qualquer combo fluido sopra +1 Ampola
  if (!P && FIN_IDS.has(A.mv)) {
    const mv = moveOf(A);
    if (mv && h.idx === mv.hits.length - 1) vtrBlow(M, A, A.mv);
  }
  void D; void p;
}

function vtrOnDefend(M, D, A, r, hit) {
  vtrInit(M, D);
  if (M.cine || (hit && hit.cine)) {
    D.vtrCineSkip = 1;
    D.vtrHp = D.hp;
  }
  void A; void r;
}

Object.assign(VTR_DEF, {
  onTick: vtrOnTick,
  afterState: vtrAfterState,
  canStart: vtrCanStart,
  onStart: vtrOnStart,
  modHit: vtrModHit,
  onContact: vtrOnContact,
  onDefend: vtrOnDefend,
});

// ---------- ajudas de roteiro dos combos ----------
function vtrGoTo(F, tx, ty) {
  const lim = vtrLim();
  tx = clamp(tx, -lim, lim);
  ty = Math.min(0, ty);
  F.vx = (tx - F.x) / DT;
  F.vy = (ty - F.y) / DT - statsOf(F).gravity * F.grav * DT;
}
function vtrHoldAt(O, x, y, k, anim) {
  if (O.st === 'hitstun') { setState(O, 'juggle'); O.stunT = 12; }
  O.x = lerp(O.x, clamp(x, -vtrLim(), vtrLim()), k);
  O.y = Math.min(-2, lerp(O.y, y, k));
  O.vx = 0; O.vy = 0; O.grav = 1; O.noPush = 1;
  O.stunT = Math.max(O.stunT, O.sf + 8);
  if (anim && O.anim !== anim) playAnim(O, anim);
}
const vtrCanHold = (F, O) => (F.hitMask & 1) && VTR_HELD_ST.has(O.st) && O.hp > 0 && F.connected && F.confirmed;
function vtrPin(M, F, O, f, f0, f1, anim) {
  if (f < f0 || f > f1 || !vtrCanHold(F, O)) return false;
  if (O.y < -2) { vtrHoldAt(O, O.x, O.y, 0.4, anim === 'hitLow' ? 'airHit' : anim || 'airHit'); return true; }
  O.vx = 0; O.noPush = 1;
  O.stunT = Math.max(O.stunT, O.sf + 8);
  if (anim && O.anim !== anim) playAnim(O, anim);
  if (f === f1) O.noPush = 0;
  void M;
  return true;
}
const vtrFaceO = (F, O) => { F.face = sgn(O.x - F.x) || F.face; };

// ---------- poses de base com antecipação (Pre/W), impacto estendido e passagem do ponto (Over/End) ----------
Object.assign(VTR_DEF.poses, vtrPoses({
  vtrPokePre: { hip: [-4, -80], ln: -2, hd: -4, hF: [24, -4], hB: [6, 8], fF: [28, 0], fB: [-32, 0], sa: -22, sg: 48, sb: 12, sbw: 1, aux: 0.2 },
  vtrPokeW: { hip: [-8, -78], ln: 2, hd: -2, hF: [16, 6], hB: [-6, 14], fF: [26, 0], fB: [-36, 0], sa: -12, sg: 54, sb: 12, sbw: 1 },
  vtrPoke: { hip: [16, -74], ln: 16, hd: -8, hF: [56, -4], hB: [-18, 12], fF: [50, 0], fB: [-34, -4], sa: -4, sg: 34, sbw: 0, glow: 0.4, aux: 0.6 },
  vtrPokeOver: { hip: [19, -73], ln: 18, hd: -10, hF: [59, -2], hB: [-24, 14], fF: [52, 0], fB: [-34, -4], sa: -2, sg: 31, sbw: 0, glow: 0.25, aux: 0.45 },
  vtrPokeEnd: { hip: [12, -76], ln: 12, hd: -6, hF: [42, 6], hB: [-10, 14], fF: [46, 0], fB: [-32, -2], sa: -10, sg: 40, sbw: 0 },

  vtrCrossW: { hip: [-6, -76], ln: -4, hd: -2, hF: [22, -16], hB: [22, 6], fF: [32, 0], fB: [-36, 0], sa: -58, sg: 60, sb: 16, sbw: 1, turn: -0.1 },
  vtrCross: { hip: [16, -72], ln: 20, hd: -10, hF: [50, 8], hB: [-26, 4], fF: [52, 0], fB: [-36, -4], sa: 16, sg: 42, sbw: 0, glow: 0.5, aux: 0.8 },
  vtrCrossOver: { hip: [18, -71], ln: 22, hd: -12, hF: [54, 12], hB: [-30, 8], fF: [54, 0], fB: [-36, -4], sa: 22, sg: 38, sbw: 0, glow: 0.3, aux: 0.6 },
  vtrCrossEnd: { hip: [12, -74], ln: 14, hd: -6, hF: [38, 12], hB: [-16, 12], fF: [48, 0], fB: [-34, 0], sa: 6, sg: 44, sbw: 0 },

  // H — Arco Incandescente (com sopro de carga na cana antes do arco de clava/sino)
  vtrArcPre: { hip: [-8, -80], ln: -8, hd: -6, hF: [28, -20], hB: [8, -14], fF: [28, 0], fB: [-36, 0], sa: -32, sg: 36, sb: 8, sbw: 1, glow: 0.55, aux: 0.45 },
  vtrArcW: { hip: [-16, -76], ln: -14, hd: 6, hF: [12, -26], hB: [-12, -14], fF: [26, 0], fB: [-44, 0], sa: -112, sg: 46, sb: 10, sbw: 1, glow: 0.85, aux: 0.7 },
  vtrArc: { hip: [22, -70], ln: 26, hd: -12, hF: [56, 4], hB: [-28, 14], fF: [60, 0], fB: [-38, -6], sa: 10, sg: 32, sbw: 0, glow: 0.95, aux: 1 },
  vtrArcOver: { hip: [25, -67], ln: 32, hd: -14, hF: [58, 14], hB: [-32, 18], fF: [62, 0], fB: [-38, -6], sa: 26, sg: 30, sbw: 0, glow: 0.5, aux: 0.8 },
  vtrArcEnd: { hip: [18, -72], ln: 18, hd: -8, hF: [44, 14], hB: [-22, 16], fF: [56, 0], fB: [-36, 0], sa: 22, sg: 38, sbw: 0, aux: 0.4 },

  // HF — Lança de Sílica (inspira no bocal de latão e estoca em afundo olímpico)
  vtrLungePre: { hip: [-10, -76], ln: -6, hd: -6, hF: [28, -18], hB: [8, -14], fF: [26, 0], fB: [-40, 0], sa: -14, sg: 34, sb: 8, sbw: 1, glow: 0.55, aux: 0.45 },
  vtrLungeW: { hip: [-20, -66], ln: -10, hd: 4, hF: [16, -6], hB: [-10, -2], fF: [22, 0], fB: [-54, 0], sa: -6, sg: 48, sb: 10, sbw: 1, glow: 0.9, aux: 0.75 },
  vtrLunge: { hip: [32, -62], ln: 34, hd: -16, hF: [60, -6], hB: [-36, -8], fF: [76, 0], fB: [-38, -10], sa: -2, sg: 26, sbw: 0, glow: 1, aux: 1 },
  vtrLungeOver: { hip: [36, -60], ln: 38, hd: -18, hF: [62, -4], hB: [-40, -12], fF: [78, 0], fB: [-40, -10], sa: 0, sg: 24, sbw: 0, glow: 0.55, aux: 0.85 },
  vtrLungeEnd: { hip: [24, -66], ln: 22, hd: -10, hF: [44, 6], hB: [-22, 8], fF: [68, 0], fB: [-36, 0], sa: -8, sg: 38, sbw: 0, aux: 0.4 },

  vtrRiseArcPre: { hip: [-2, -68], ln: 14, hd: -2, hF: [30, 14], hB: [8, 18], fF: [32, 0], fB: [-36, 0], sa: 24, sg: 46, sb: 12, sbw: 1 },
  vtrRiseArcW: { hip: [-4, -56], ln: 28, hd: -6, hF: [26, 34], hB: [4, 30], fF: [36, 0], fB: [-40, 0], sa: 52, sg: 46, sb: 12, sbw: 1, glow: 0.35 },
  vtrRiseArc: { hip: [12, -90], ln: -10, hd: -22, hF: [42, -46], hB: [-24, 4], fF: [44, 0], fB: [-26, -8], sa: -72, sg: 34, sbw: 0, glow: 0.9, aux: 1 },
  vtrRiseArcTop: { hip: [8, -94], ln: -16, hd: -24, hF: [26, -56], hB: [-28, -8], fF: [40, 0], fB: [-22, -12], sa: -94, sg: 38, sbw: 0, glow: 0.5, aux: 0.6 },

  vtrStepKickPre: { hip: [-4, -82], ln: 2, hd: -4, hF: [32, -2], hB: [-12, 10], fF: [22, -8], fB: [-28, 0], sa: -22, sg: 46, sbw: 0 },
  vtrStepKickW: { hip: [-6, -82], ln: 6, hd: -4, hF: [28, -4], hB: [-16, 10], fF: [26, -20], fB: [-28, 0], sa: -28, sg: 48, sbw: 0 },
  vtrStepKick: { hip: [12, -84], ln: -14, hd: 2, hF: [22, -10], hB: [-32, 4], fF: [82, -40], fB: [-24, 0], sa: -40, sg: 50, sbw: 0, aux: 0.7 },
  vtrStepKickOver: { hip: [14, -83], ln: -18, hd: 4, hF: [18, -12], hB: [-36, 2], fF: [86, -44], fB: [-24, 0], sa: -44, sg: 50, sbw: 0, aux: 0.5 },
  vtrStepKickEnd: { hip: [10, -80], ln: -2, hd: -4, hF: [30, -2], hB: [-20, 10], fF: [52, -14], fB: [-26, 0], sa: -22, sg: 46, sbw: 0 },

  vtrSweepW: { hip: [-6, -56], ln: 24, hd: -6, hF: [28, 24], hB: [-14, 20], fF: [34, 0], fB: [-40, 0], sa: 24, sg: 48, sbw: 0 },
  vtrSweep: { hip: [8, -40], ln: 38, hd: -12, hF: [44, 34], hB: [-28, 12], fF: [96, -6], fB: [-32, 0], sa: 18, sg: 36, sbw: 0, glow: 0.5, aux: 0.8 },
  vtrSweepOver: { hip: [12, -42], ln: 40, hd: -14, hF: [48, 36], hB: [-32, 10], fF: [100, -10], fB: [-32, 0], sa: 12, sg: 34, sbw: 0, aux: 0.5 },

  vtrAirPokeW: { hip: [0, -90], ln: 4, hd: -4, hF: [16, -14], hB: [-20, 6], fF: [22, -38], fB: [-10, -20], sa: -14, sg: 52, sbw: 0 },
  vtrAirPoke: { hip: [0, -88], ln: 18, hd: -10, hF: [56, 2], hB: [-28, 10], fF: [24, -36], fB: [-14, -14], sa: 6, sg: 34, sbw: 0, glow: 0.5, aux: 0.8 },
  vtrAirPokeOver: { hip: [0, -88], ln: 22, hd: -12, hF: [58, 6], hB: [-32, 12], fF: [22, -34], fB: [-16, -12], sa: 10, sg: 32, sbw: 0, aux: 0.5 },

  vtrAirKickW: { hip: [0, -90], ln: 18, hd: -2, hF: [24, -10], hB: [-22, 4], fF: [-8, -46], fB: [-20, -38], sa: -36, sg: 52, sbw: 0 },
  vtrAirKick: { hip: [0, -88], ln: -20, hd: 4, hF: [18, -6], hB: [-34, 8], fF: [82, -24], fB: [-12, -34], sa: -52, sg: 52, sbw: 0, aux: 0.9 },
  vtrAirKickOver: { hip: [0, -88], ln: -24, hd: 6, hF: [14, -8], hB: [-38, 6], fF: [86, -30], fB: [-14, -32], sa: -56, sg: 52, sbw: 0, aux: 0.55 },

  vtrAirSlamW: { hip: [0, -92], ln: -18, hd: 14, hF: [20, -48], hB: [4, -42], fF: [20, -36], fB: [-14, -22], sa: -108, sg: 50, sb: 14, sbw: 1, glow: 0.4 },
  vtrAirSlam: { hip: [0, -86], ln: 44, hd: -14, hF: [52, 24], hB: [18, 22], fF: [-22, -44], fB: [-38, -32], sa: 42, sg: 36, sb: 10, sbw: 1, glow: 0.9, aux: 1 },
  vtrAirSlamOver: { hip: [0, -84], ln: 50, hd: -16, hF: [54, 30], hB: [20, 28], fF: [-26, -42], fB: [-42, -30], sa: 52, sg: 34, sb: 10, sbw: 1, glow: 0.45, aux: 0.7 },
}));

MOVES.vitra = {
  L1: {
    name: 'Toque de Cana', s: 5, a: 3, r: 11,
    anim: [[0, 'ready'], [2, 'vtrPokePre', 'o'], [4, 'vtrPokeW', 'o'], [5, { p: 'vtrPoke', gh: 0.45 }, 'snap'], [8, 'vtrPokeOver', 'o'], [13, 'vtrPokeEnd', 'sine'], [19, 'ready', 'sine']],
    vel: [[0, 0], [3, 220], [6, 0]],
    hits: [{ f: 5, n: 3, seg: VTR_PIPE, pad: 18, dmg: 32, stun: 18, bstun: 11, kb: [190, 0], stop: 4, h: 'mid', fx: 'vtrTingHit', sfx: 'vtrTing' }],
    ev: [[5, 'vtrTipArcFx']],
    cancel: ['L2', 'K', 'HF', 'HU', 'S', 'X'], cw: [5, 15],
  },
  L2: {
    name: 'Corte de Bocal', s: 6, a: 3, r: 13,
    anim: [[0, 'vtrPokeOver'], [3, { p: 'vtrCrossW', gh: 0.2 }, 'o'], [6, { p: 'vtrCross', gh: 0.65 }, 'snap'], [9, 'vtrCrossOver', 'o'], [15, 'vtrCrossEnd', 'sine'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 250], [7, 0]],
    hits: [{ f: 6, n: 3, seg: [VTR_PIPE, VTR_BUTT], pad: 19, dmg: 34, stun: 21, bstun: 12, kb: [220, 0], stop: 5, h: 'mid', fx: 'vtrTingHit', sfx: 'vtrTing' }],
    ev: [[6, 'vtrTipArcFx']],
    cancel: ['H', 'HF', 'HU', 'K', 'S', 'X'], cw: [6, 17],
  },
  H: {
    name: 'Arco Incandescente', s: 11, a: 4, r: 20,
    charge: { at: 8, min: 15, max: 40, btn: IN.HEAVY },
    anim: [[0, 'ready'], [3, { p: 'vtrArcPre', gh: 0.15 }, 'o'], [8, { p: 'vtrArcW', gh: 0.28 }, 'sine'], [11, { p: 'vtrArc', gh: 0.95 }, 'snap'], [15, { p: 'vtrArcOver', gh: 0.35 }, 'o'], [24, 'vtrArcEnd', 'sine'], [35, 'ready', 'sine']],
    vel: [[0, 0], [8, -40], [10, 420], [14, 120], [17, 0]],
    hits: [{
      f: 11, n: 4, seg: VTR_PIPE, pad: 24, dmg: 68, stun: 26, bstun: 17, kb: [430, 0], stop: 8, h: 'high', fx: 'vtrGlassHeavy', sfx: 'vtrShatter', big: 1, g: 30,
      ch: { dmg: 98, stun: 34, bstun: 22, kb: [940, -340], akb: [940, -360], wb: true, g: 68, gbreak: true, big: 2, stop: 10, fx: 'vtrChargeBellHit', sfx: 'vtrChargeImpact' },
    }],
    script(M, F, O, f) {
      if (f === 9 && F.chargeLv === 2 && vtrLive(M)) {
        vtrBlow(M, F, 'H:charge');
        emit(M, 'mvfx', F, { name: 'vtrChargeBellFx', o: { mv: 'H' }, mv: 'H' });
      }
      void O;
    },
    ev: [[4, 'vtrGatherGlowFx'], [11, 'vtrHotRibbonFx']],
    cancel: ['S', 'X'], cw: [11, 29],
  },
  HF: {
    name: 'Lança de Sílica', s: 12, a: 5, r: 20,
    charge: { at: 9, min: 15, max: 40, btn: IN.HEAVY },
    anim: [[0, 'ready'], [4, { p: 'vtrLungePre', gh: 0.15 }, 'o'], [9, { p: 'vtrLungeW', gh: 0.28 }, 'sine'], [12, { p: 'vtrLunge', gh: 1 }, 'snap'], [17, { p: 'vtrLungeOver', gh: 0.35 }, 'o'], [26, 'vtrLungeEnd', 'sine'], [37, 'ready', 'sine']],
    vel: [[0, 0], [9, 0], [11, 780], [16, 360], [20, 0]],
    hits: [{
      f: 12, n: 5, seg: VTR_PIPE, pad: 23, dmg: 72, stun: 28, bstun: 16, kb: [860, -140], stop: 9, wb: true, h: 'mid', fx: 'vtrGlassHeavy', sfx: 'vtrShatter', big: 1, chip: 4, g: 32,
      ch: { dmg: 102, stun: 36, bstun: 22, kb: [1020, -340], akb: [1020, -360], wb: true, g: 68, gbreak: true, big: 2, stop: 10, chip: 8, fx: 'vtrChargeLanceHit', sfx: 'vtrChargeImpact' },
    }],
    script(M, F, O, f) {
      if (f === 10 && F.chargeLv === 2 && vtrLive(M)) {
        vtrBlow(M, F, 'HF:charge');
        emit(M, 'mvfx', F, { name: 'vtrChargeLanceFx', o: { mv: 'HF' }, mv: 'HF' });
      }
      void O;
    },
    ev: [[6, 'vtrGatherGlowFx'], [12, 'vtrThrustFx']],
    cancel: ['S', 'X'], cw: [12, 28],
  },
  HU: {
    name: 'Sopro Ascendente', s: 10, a: 5, r: 21,
    anim: [[0, 'ready'], [2, 'vtrRiseArcPre', 'o'], [5, { p: 'vtrRiseArcW', gh: 0.2 }, 'o'], [10, { p: 'vtrRiseArc', gh: 0.9 }, 'snap'], [15, { p: 'vtrRiseArcTop', gh: 0.35 }, 'o'], [25, { p: 'vtrRiseArcTop', turn: 1, gh: 0 }, 'sine'], [36, { p: 'ready', turn: 2 }, 'sine']],
    vel: [[0, 0], [5, 340], [10, 60], [12, 0]],
    hits: [{ f: 10, n: 5, seg: VTR_PIPE, pad: 24, dmg: 58, stun: 34, bstun: 14, kb: [50, -1080], stop: 7, h: 'mid', fx: 'vtrGlassHeavy', sfx: 'vtrTing', big: 1, jp: 0 }],
    ev: [[10, 'vtrUpArcFx']],
    jc: true, cancel: ['S', 'X'], cw: [10, 26],
  },
  K: {
    name: 'Passo de Cristal', s: 7, a: 4, r: 14,
    anim: [[0, 'ready'], [2, 'vtrStepKickPre', 'o'], [5, 'vtrStepKickW', 'o'], [7, { p: 'vtrStepKick', gh: 0.55 }, 'snap'], [11, { p: 'vtrStepKickOver', gh: 0.18 }, 'o'], [17, { p: 'vtrStepKickEnd', gh: 0 }, 'sine'], [25, 'ready', 'sine']],
    vel: [[0, 0], [3, 400], [8, 120], [10, 0]],
    hits: [{ f: 7, n: 4, seg: VTR_LEG_HIP, pad: 22, dmg: 50, stun: 19, bstun: 13, kb: [360, 0], stop: 6, h: 'mid', fx: 'vtrTingHit', sfx: 'vtrTing' }],
    ev: [[7, 'vtrKickGlintFx']],
    cancel: ['H', 'HF', 'HU', 'S', 'X'], cw: [7, 19],
  },
  KD: {
    name: 'Rasteira de Vidro', s: 8, a: 5, r: 17,
    anim: [[0, 'ready'], [4, 'vtrSweepW', 'o'], [8, { p: 'vtrSweep', gh: 0.65 }, 'snap'], [13, { p: 'vtrSweepOver', gh: 0.22 }, 'o'], [21, { p: 'vtrSweepW', turn: 1, gh: 0 }, 'sine'], [30, { p: 'ready', turn: 2 }, 'sine']],
    vel: [[0, 0], [4, 170], [9, 0]],
    hits: [{ f: 8, n: 5, seg: [VTR_LEG_HIP, VTR_PIPE], pad: 22, dmg: 50, stun: 20, bstun: 12, kb: [180, 0], kd: true, stop: 6, h: 'low', fx: 'vtrTingHit', sfx: 'vtrTing' }],
    ev: [[8, 'vtrLowSweepFx']],
    cancel: ['S', 'X'], cw: [8, 21],
  },
  JL: {
    name: 'Ponteira no Ar', s: 5, a: 4, r: 11, air: true, landLag: 4,
    anim: [[0, 'vtrFall'], [3, 'vtrAirPokeW', 'o'], [5, { p: 'vtrAirPoke', gh: 0.6 }, 'snap'], [9, { p: 'vtrAirPokeOver', gh: 0.25 }, 'o'], [20, { p: 'vtrFall', gh: 0 }, 'sine']],
    hits: [{ f: 5, n: 4, seg: VTR_PIPE, pad: 20, dmg: 36, stun: 18, kb: [220, -180], akb: [200, -340], stop: 4, h: 'high', fx: 'vtrTingHit', sfx: 'vtrTing' }],
    ev: [[5, 'vtrTipArcFx']],
    cancel: ['JK', 'JH', 'JS'], cw: [5, 16],
  },
  JK: {
    name: 'Meia-Lua de Murano', s: 6, a: 6, r: 11, air: true, landLag: 5,
    anim: [[0, 'vtrFall'], [3, 'vtrAirKickW', 'o'], [6, { p: 'vtrAirKick', gh: 0.7 }, 'snap'], [12, { p: 'vtrAirKickOver', gh: 0.25 }, 'o'], [23, { p: 'vtrFall', gh: 0 }, 'sine']],
    hits: [{ f: 6, n: 6, seg: VTR_LEG_HIP, pad: 22, dmg: 44, stun: 20, kb: [320, -120], akb: [300, -320], stop: 5, h: 'high', fx: 'vtrTingHit', sfx: 'vtrTing' }],
    ev: [[6, 'vtrKickGlintFx']],
    cancel: ['JH', 'JS'], cw: [6, 18],
  },
  JH: {
    name: 'Pêndulo de Cristal', s: 8, a: 8, r: 13, air: true, landLag: 9,
    anim: [[0, 'vtrFall'], [4, { p: 'vtrAirSlamW', gh: 0.2 }, 'o'], [8, { p: 'vtrAirSlam', gh: 0.9 }, 'snap'], [16, { p: 'vtrAirSlamOver', gh: 0.35 }, 'o'], [29, { p: 'vtrFall', gh: 0 }, 'sine']],
    impulse: [[8, 860, 150]],
    hits: [{ f: 8, n: 8, seg: VTR_PIPE, pad: 25, dmg: 62, stun: 22, kb: [260, -220], akb: [180, 900], gb: true, stop: 8, h: 'high', fx: 'vtrGlassHeavy', sfx: 'vtrShatter', big: 1 }],
    ev: [[4, 'vtrGatherGlowFx'], [8, 'vtrHotRibbonFx']],
  },
};
