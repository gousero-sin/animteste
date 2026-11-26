// Golpes de base, golpes carregados e Mecânica de Assinatura de Hanabi, a Artífice da Pólvora (prefixo `pav`).
// MECÂNICA: O PAVIO ACESO (estado 100% na simulação, determinístico e simétrico nos dois lados)
//  - F.pavLit (0 ou 1), F.pavFuse (0..150 quadros), F.pavSalt (0 = Estrôncio, 1 = Cobre, 2 = Potássio).
//  - Acender (quando pavLit === 0, fora de cine): usar SD (Riscar Pederneira), acertar qualquer especial ofensivo
//    (SN, SF, SU, JS, JSD, pavGrandStar) OU disparar H/HF/HD com carga máxima (chargeLv === 2) acende em 150 quadros.
//  - Contagem (onTick na luta fora de cine): pavFuse cai 1/quadro; cada golpe normal/combo que acerta adianta 18q;
//    SD já aceso adianta 45q; H/HF/HD em chargeLv === 2 já aceso adianta 30q!
//  - Estouro no Zero: livre dispara PROJ.pavBloom e cicla 0→1→2→0; em hitstun/juggle sofre Falha de Pólvora (-10 HP, piso 1).
//  - SB (recarga 90): apagado cicla pavSalt (22 dano); aceso apaga o pavio por +15 de barra e lança a brasa (28 dano).
'use strict';

const PAV_FUSE_MAX = 150, PAV_FUSE_FAN = 18, PAV_SD_ADV = 45, PAV_CH_FAN = 30;
const PAV_SB_CD = 90, PAV_SB_METER = 15, PAV_MISFIRE_DMG = 10;
const PAV_BLOOM_NEAR = 380, PAV_BLOOM_FWD = 220;
const PAV_LIGHT_SPEC = new Set(['SN', 'SF', 'SU', 'JS', 'JSD']);
const PAV_LIGHT_PROJ = new Set(['pavStar', 'pavAirStar', 'pavGrandStar']);
const PAV_HURT_ST = new Set(['hitstun', 'juggle', 'grabbed', 'frozen', 'down', 'ko', 'koDown', 'cineVictim']);

const PAV_TUBE = ['sh', 'eF', 'hF', 'mid', 'tip'];
const PAV_TUBE_FULL = ['sh', 'eF', 'hF', 'butt', 'mid', 'tip'];
const PAV_HAND = ['sh', 'eF', 'hF'];
const PAV_ELB = ['sh', 'eB', 'hB'];
const PAV_LEG = ['kF', 'fF'];
const PAV_LEG_HIP = ['hip', 'kF', 'fF'];
const PAV_HEEL = ['kB', 'fB'];
const PAV_HEEL_HIP = ['hip', 'kB', 'fB'];

const pavLim = () => ARENA.half - ARENA.wallPad;
const pavLive = M => M.phase === 'fight' && !M.cine;

function pavInit(M, F) {
  if (F.pavRound === M.round) return;
  F.pavRound = M.round;
  F.pavLit = 0; F.pavFuse = 0; F.pavSalt = 0;
  F.pavTagT = 0; F.pavTagKind = 0; F.pavSbMode = 0;
  F.pavLastMv = null; F.pavChargedMv = null;
}

function pavLight(M, F, why) {
  if (!pavLive(M) || F.pavLit === 1) return false;
  F.pavLit = 1;
  F.pavFuse = PAV_FUSE_MAX;
  emit(M, 'pavLight', F, { salt: F.pavSalt, fuse: F.pavFuse, why: why || '' });
  return true;
}

function pavDetonate(M, F, O) {
  F.pavLit = 0;
  F.pavFuse = 0;
  if (!M || M.phase !== 'fight') return;
  if (F.st === 'hitstun' || F.st === 'juggle') {
    if (F.hp > 1) F.hp = Math.max(1, F.hp - PAV_MISFIRE_DMG);
    F.pavTagKind = 2; F.pavTagT = 50;
    emit(M, 'pavMisfire', F, { salt: F.pavSalt, hp: F.hp });
    return;
  }
  if (!PAV_HURT_ST.has(F.st) && O && O.hp > 0 && !M.cine) {
    const salt = F.pavSalt;
    F.pavSalt = (salt + 1) % 3;
    F.pavTagKind = 1; F.pavTagT = 50;
    spawnProjectile(M, F, O, 'pavBloom', { salt });
    emit(M, 'pavBloomFire', F, { salt, nextSalt: F.pavSalt });
  }
}

// Aciona o efeito mecânico e visual de soltura de carga (H, HF, HD, SN)
function pavChargeRelease(M, F, O, mvId, boostFuse) {
  pavInit(M, F);
  if (!F.chargeLv) return;
  emit(M, 'pavChargeRelease', F, { lv: F.chargeLv, mv: mvId, salt: F.pavSalt || 0 });
  if (boostFuse && F.chargeLv === 2 && pavLive(M)) {
    F.pavChargedMv = mvId;
    if (F.pavLit === 0) pavLight(M, F, mvId);
    else {
      F.pavFuse = Math.max(0, F.pavFuse - PAV_CH_FAN);
      emit(M, 'pavFan', F, { fuse: F.pavFuse, by: PAV_CH_FAN, mv: mvId });
      if (F.pavFuse <= 0) pavDetonate(M, F, O);
    }
  }
}

function pavOnTick(M, F, O) {
  pavInit(M, F);
  if (F.pavTagT > 0) F.pavTagT--;
  if (!pavLive(M)) return;
  if (F.pavLit === 1) {
    F.pavFuse = Math.max(0, F.pavFuse - 1);
    if (F.pavFuse <= 0) pavDetonate(M, F, O);
  }
}

function pavOnStart(M, F, O, id) {
  pavInit(M, F);
  F.pavLastMv = id;
  F.pavChargedMv = null;
  if (id === 'SD' && pavLive(M)) {
    if (F.pavLit === 0) pavLight(M, F, 'SD');
    else {
      F.pavFuse = Math.max(0, F.pavFuse - PAV_SD_ADV);
      emit(M, 'pavFan', F, { fuse: F.pavFuse, by: PAV_SD_ADV, mv: 'SD' });
      if (F.pavFuse <= 0) pavDetonate(M, F, O);
    }
  } else if (id === 'SB') {
    if (F.pavLit === 1) {
      F.pavSbMode = 1;
      F.pavLit = 0; F.pavFuse = 0;
      if (pavLive(M)) F.meter = Math.min(100, F.meter + PAV_SB_METER);
      F.hitMask |= 1;
      emit(M, 'pavSnip', F, { salt: F.pavSalt, meter: Math.round(F.meter) });
    } else {
      F.pavSbMode = 0;
      if (pavLive(M)) F.pavSalt = (F.pavSalt + 1) % 3;
      F.hitMask |= 2;
      emit(M, 'pavSaltSwap', F, { salt: F.pavSalt });
    }
  }
}

function pavOnContact(M, A, D, r, h, p, P) {
  pavInit(M, A);
  if (!pavLive(M) || r !== 'hit') return;
  if (P) {
    if (PAV_LIGHT_PROJ.has(P.type) && A.pavLit === 0) pavLight(M, A, P.type);
    return;
  }
  const mvId = A.mv || A.pavLastMv;
  const mv = mvId ? charOf(A).moves[mvId] : null;
  if (!mv) return;
  if (PAV_LIGHT_SPEC.has(mvId)) {
    if (A.pavLit === 0) pavLight(M, A, mvId);
  } else if (!mv.special && A.pavLit === 1 && A.pavChargedMv !== mvId) {
    A.pavFuse = Math.max(0, A.pavFuse - PAV_FUSE_FAN);
    emit(M, 'pavFan', A, { fuse: A.pavFuse, by: PAV_FUSE_FAN, mv: mvId });
    if (A.pavFuse <= 0) pavDetonate(M, A, D);
  }
}

Object.assign(PAV_DEF, {
  onTick: pavOnTick, onStart: pavOnStart, onContact: pavOnContact,
});

// ---------- Ajudas de roteiro para combos ----------
function pavGoTo(F, tx, ty) {
  const lim = pavLim();
  tx = clamp(tx, -lim, lim); ty = Math.min(0, ty);
  F.vx = (tx - F.x) / DT;
  F.vy = (ty - F.y) / DT - statsOf(F).gravity * F.grav * DT;
}
function pavHoldAt(O, x, y, k, anim) {
  if (O.st === 'hitstun') { setState(O, 'juggle'); O.stunT = 12; }
  O.x = lerp(O.x, clamp(x, -pavLim(), pavLim()), k); O.y = Math.min(-2, lerp(O.y, y, k));
  O.vx = 0; O.vy = 0; O.grav = 1; O.noPush = 1;
  O.stunT = Math.max(O.stunT, O.sf + 8);
  if (anim && O.anim !== anim) playAnim(O, anim);
}
const PAV_HELD_ST = new Set(['hitstun', 'juggle']);
const pavCanHold = (F, O) => (F.hitMask & 1) && PAV_HELD_ST.has(O.st) && O.hp > 0 && F.connected && F.confirmed;
function pavPin(M, F, O, f, f0, f1, anim) {
  if (f < f0 || f > f1 || !pavCanHold(F, O)) return false;
  if (O.y < -2) { pavHoldAt(O, O.x, O.y, 0.4, anim === 'hitLow' ? 'airHit' : anim || 'airHit'); return true; }
  O.vx = 0; O.noPush = 1;
  O.stunT = Math.max(O.stunT, O.sf + 8);
  if (anim && O.anim !== anim) playAnim(O, anim);
  if (f === f1) O.noPush = 0;
  return true;
}
const pavFaceO = (F, O) => { F.face = sgn(O.x - F.x) || F.face; };

// ---------- Poses de base refinadas: Pre → W → Impact → Over (coice!) → End ----------
Object.assign(PAV_DEF.poses, pavPoses({
  // L1 & L2: estocada rápida de bocal e revés de culatra com coice vivo
  pavJabPre: { hip: [-4, -72], ln: 4, hd: -2, hF: [14, 10], hB: [-12, 20], fF: [34, 0], fB: [-38, 0], sa: -10, sg: 42, sb: 14 },
  pavJabW: { hip: [-10, -70], ln: -4, hd: 4, hF: [4, 6], hB: [-18, 16], fF: [32, 0], fB: [-42, 0], sa: -6, sg: 46, sb: 14 },
  pavJab: { hip: [18, -68], ln: 24, hd: -12, hF: [54, -4], hB: [20, 10], fF: [52, 0], fB: [-34, -6], sa: -4, sg: 30, sb: 10, aux: 0.7 },
  pavJabOver: { hip: [14, -70], ln: 16, hd: -8, hF: [44, -10], hB: [14, 6], fF: [50, 0], fB: [-36, -2], sa: -14, sg: 34, sb: 12, aux: 0.4 },
  pavJabEnd: { hip: [10, -74], ln: 12, hd: -6, hF: [36, 8], hB: [10, 16], fF: [44, 0], fB: [-34, 0], sa: 6, sg: 36, sb: 12 },
  pavSwingW: { hip: [-10, -70], ln: -6, hd: 4, hF: [14, -26], hB: [-20, 10], fF: [32, 0], fB: [-42, 0], sa: -72, sg: 44 },
  pavSwing: { hip: [20, -66], ln: 28, hd: -14, hF: [56, 4], hB: [-28, 14], fF: [56, 0], fB: [-36, -6], sa: 12, sg: 28, aux: 0.9 },
  pavSwingOver: { hip: [16, -68], ln: 20, hd: -8, hF: [48, 14], hB: [-22, 18], fF: [54, 0], fB: [-36, 0], sa: 24, sg: 32, aux: 0.5 },

  // H: Estrondo de Laca (com carga de pressão e coice violento do morteiro!)
  pavBlastPre: { hip: [-8, -66], ln: 14, hd: 4, hF: [22, 16], hB: [-4, 22], fF: [34, 0], fB: [-40, 0], sa: 6, sg: 40, sb: 14, glow: 0.3 },
  pavBlastW: { hip: [-18, -62], ln: -14, hd: 10, hF: [8, 6], hB: [-14, 16], fF: [30, 0], fB: [-48, 0], sa: -22, sg: 44, sb: 16, glow: 0.7, aux: 0.5 },
  pavBlast: { hip: [24, -64], ln: 28, hd: -14, hF: [58, -8], hB: [24, 6], fF: [62, 0], fB: [-36, -6], sa: -6, sg: 26, sb: 10, glow: 1, aux: 1 },
  pavRecoil: { hip: [-12, -72], ln: -18, hd: 10, hF: [28, -26], hB: [4, -10], fF: [48, -6], fB: [-44, 0], sa: -36, sg: 36, sb: 12, glow: 0.4, aux: 0.8 },

  // HF: Artilharia de Assalto (investida baixa carregada + coice fumegante)
  pavChargePre: { hip: [-10, -58], ln: 22, hd: -4, hF: [20, 20], hB: [-8, 26], fF: [32, 0], fB: [-48, 0], sa: 12, sg: 40, sb: 14, glow: 0.3 },
  pavChargeW: { hip: [-20, -54], ln: 32, hd: -10, hF: [10, 16], hB: [-16, 22], fF: [26, 0], fB: [-58, 0], sa: 6, sg: 44, sb: 16, glow: 0.75, aux: 0.6 },
  pavCharge: { hip: [32, -56], ln: 44, hd: -20, hF: [58, -2], hB: [22, 10], fF: [74, 0], fB: [-34, -12], sa: -2, sg: 24, sb: 8, glow: 1, aux: 1 },
  pavChargeOver: { hip: [16, -64], ln: 8, hd: -2, hF: [42, -16], hB: [14, -2], fF: [64, 0], fB: [-38, 0], sa: -22, sg: 32, sb: 10, aux: 0.6 },

  // HU: Morteiro Antiaéreo
  pavSkyPre: { hip: [-4, -50], ln: 34, hd: -6, hF: [26, 36], hB: [4, 40], fF: [36, 0], fB: [-42, 0], sa: 38, sg: 40, sb: 14, glow: 0.3 },
  pavSkyW: { hip: [0, -56], ln: 22, hd: -14, hF: [30, 24], hB: [8, 28], fF: [40, 0], fB: [-38, 0], sa: 18, sg: 36, sb: 12, glow: 0.5 },
  pavSky: { hip: [14, -94], ln: -16, hd: -28, hF: [42, -46], hB: [16, -26], fF: [46, -4], fB: [-26, -8], sa: -64, sg: 26, sb: 8, glow: 1, aux: 1 },
  pavSkyOver: { hip: [4, -84], ln: -22, hd: -20, hF: [28, -42], hB: [6, -24], fF: [40, 0], fB: [-32, 0], sa: -78, sg: 32, sb: 10, aux: 0.6 },

  // K & KD: Chute de Polaina e Rasteira de Faísca acrobática
  pavKickPre: { hip: [-4, -78], ln: 10, hd: -4, hF: [28, 8], hB: [-18, 16], fF: [22, -8], fB: [-30, 0], sa: 148, sg: 34 },
  pavKickW: { hip: [-8, -82], ln: 4, hd: -6, hF: [24, 2], hB: [-24, 12], fF: [30, -26], fB: [-26, 0], sa: 152, sg: 34 },
  pavKick: { hip: [16, -84], ln: -18, hd: 2, hF: [22, -8], hB: [-34, 6], fF: [84, -44], fB: [-22, 0], sa: 158, sg: 34, aux: 0.8 },
  pavKickOver: { hip: [12, -82], ln: -12, hd: 0, hF: [26, -2], hB: [-28, 10], fF: [74, -24], fB: [-26, 0], sa: 154, sg: 34, aux: 0.4 },
  pavSweepW: { hip: [-8, -50], ln: 30, hd: -6, hF: [30, 30], hB: [-20, 24], fF: [34, 0], fB: [-42, 0], sa: 148, sg: 36 },
  pavSweep: { hip: [10, -38], ln: 44, hd: -12, hF: [24, 46], hB: [-30, 18], fF: [94, -14], fB: [-30, 0], sa: 162, sg: 34, aux: 0.9 },
  pavSweepOver: { hip: [4, -46], ln: 32, hd: -8, hF: [28, 34], hB: [-22, 20], fF: [78, -4], fB: [-36, 0], sa: 154, sg: 35, aux: 0.5 },

  // Aéreos
  pavAirJabW: { hip: [0, -90], ln: -4, hd: -6, hF: [8, -22], hB: [-24, 8], fF: [22, -40], fB: [-12, -20], sa: -28, sg: 42 },
  pavAirJab: { hip: [0, -88], ln: 22, hd: -10, hF: [56, 0], hB: [-30, 12], fF: [26, -36], fB: [-14, -14], sa: 4, sg: 28, aux: 0.8 },
  pavAirKickW: { hip: [0, -90], ln: 24, hd: -2, hF: [24, -8], hB: [-24, 4], fF: [-14, -52], fB: [-26, -44], sa: 150, sg: 34 },
  pavAirKick: { hip: [0, -88], ln: -26, hd: 6, hF: [16, -4], hB: [-36, 8], fF: [82, -20], fB: [68, -38], sa: 164, sg: 34, aux: 0.9 },
  pavAirSlamW: { hip: [0, -94], ln: -24, hd: -16, hF: [14, -54], hB: [-6, -48], fF: [20, -38], fB: [-14, -22], sa: -126, sg: 38, sb: 14, glow: 0.5 },
  pavAirSlam: { hip: [0, -86], ln: 52, hd: 12, hF: [50, 26], hB: [24, 20], fF: [-30, -46], fB: [-44, -34], sa: 44, sg: 26, sb: 8, glow: 1, aux: 1 },
}));

MOVES.pavio = {
  L1: {
    name: 'Estocada de Bocal', s: 5, a: 3, r: 11,
    anim: [[0, 'ready'], [2, 'pavJabPre', 'o'], [4, 'pavJabW', 'o'], [5, { p: 'pavJab', gh: 0.5 }, 'snap'], [8, { p: 'pavJabOver', gh: 0.2 }, 'o'], [13, 'pavJabEnd', 'sine'], [19, 'ready', 'sine']],
    vel: [[0, 0], [2, 240], [6, 0]],
    hits: [{ f: 5, n: 3, seg: PAV_TUBE, pad: 18, dmg: 32, stun: 18, bstun: 11, kb: [190, 0], stop: 4, h: 'mid', fx: 'pavPop', sfx: 'pavStrike' }],
    ev: [[5, 'pavSwingFx']],
    cancel: ['L2', 'K', 'HF', 'HU', 'S', 'X'], cw: [5, 15],
  },
  L2: {
    name: 'Golpe de Culatra', s: 6, a: 3, r: 13,
    anim: [[0, 'pavJabOver'], [3, { p: 'pavSwingW', gh: 0.25 }, 'o'], [6, { p: 'pavSwing', gh: 0.65 }, 'snap'], [9, { p: 'pavSwingOver', gh: 0.2 }, 'o'], [15, 'pavJabEnd', 'sine'], [22, 'ready', 'sine']],
    vel: [[0, 0], [2, 260], [7, 0]],
    hits: [{ f: 6, n: 3, seg: PAV_TUBE_FULL, pad: 19, dmg: 34, stun: 21, bstun: 12, kb: [220, 0], stop: 5, h: 'mid', fx: 'pavPop', sfx: 'pavStrike' }],
    ev: [[6, 'pavSwingFx']],
    cancel: ['H', 'HF', 'HU', 'K', 'S', 'X'], cw: [6, 17],
  },
  H: {
    name: 'Estrondo de Laca', s: 11, a: 4, r: 19,
    charge: { at: 8, min: 15, max: 38, btn: IN.HEAVY },
    anim: [[0, 'ready'], [4, 'pavBlastPre', 'o'], [8, 'pavBlastW', 'sine'], [11, { p: 'pavBlast', gh: 0.95 }, 'snap'], [15, 'pavRecoil', 'o'], [24, 'pavJabEnd', 'o'], [34, 'ready', 'sine']],
    vel: [[0, 0], [8, -40], [11, 380], [14, -120], [18, 0]],
    script(M, F, O, f) { if (f === 9 && F.chargeLv) pavChargeRelease(M, F, O, 'H', true); },
    hits: [{
      f: 11, n: 4, seg: PAV_TUBE, pad: 24, dmg: 68, stun: 26, bstun: 17, kb: [440, 0], stop: 9, h: 'mid', fx: 'pavBlast', sfx: 'pavHeavy', big: 1,
      ch: { dmg: 102, stun: 34, bstun: 24, kb: [920, -240], akb: [920, -260], wb: true, g: 68, big: 2, stop: 10, chip: 6, fx: 'pavChargeBoom', sfx: 'pavBloom' },
    }],
    ev: [[4, 'pavPrimeFx'], [11, 'pavMuzzleFx']],
    cancel: ['S', 'X'], cw: [11, 28],
  },
  HF: {
    name: 'Artilharia de Assalto', s: 12, a: 5, r: 20,
    charge: { at: 9, min: 15, max: 38, btn: IN.HEAVY },
    anim: [[0, 'ready'], [4, 'pavChargePre', 'o'], [9, 'pavChargeW', 'sine'], [12, { p: 'pavCharge', gh: 1 }, 'snap'], [17, 'pavChargeOver', 'o'], [25, 'pavRecoil', 'o'], [37, 'ready', 'sine']],
    vel: [[0, 0], [9, 0], [11, 780], [17, 340], [21, 0]],
    script(M, F, O, f) { if (f === 10 && F.chargeLv) pavChargeRelease(M, F, O, 'HF', true); },
    hits: [{
      f: 12, n: 5, seg: PAV_TUBE, pad: 24, dmg: 72, stun: 28, bstun: 16, kb: [860, -160], stop: 9, wb: true, h: 'mid', fx: 'pavBlast', sfx: 'pavMortar', big: 1, chip: 4,
      ch: { dmg: 106, stun: 36, bstun: 24, kb: [1040, -240], akb: [1040, -260], wb: true, g: 68, big: 2, stop: 10, chip: 8, fx: 'pavChargeBoom', sfx: 'pavBloom' },
    }],
    ev: [[4, 'pavPrimeFx'], [10, 'pavRunSparks'], [12, 'pavMuzzleFx']],
    cancel: ['S', 'X'], cw: [12, 28],
  },
  HU: {
    name: 'Morteiro Antiaéreo', s: 9, a: 5, r: 21,
    anim: [[0, 'ready'], [3, 'pavSkyPre', 'o'], [6, { p: 'pavSkyW', gh: 0.25 }, 'o'], [9, { p: 'pavSky', gh: 0.9 }, 'snap'], [14, 'pavSkyOver', 'o'], [24, 'pavJabEnd', 'o'], [35, 'ready', 'sine']],
    vel: [[0, 0], [4, 340], [9, 60], [12, 0]],
    hits: [{ f: 9, n: 5, seg: PAV_TUBE, pad: 24, dmg: 58, stun: 34, bstun: 14, kb: [55, -1080], stop: 7, h: 'mid', fx: 'pavBlast', sfx: 'pavMortar', big: 1 }],
    ev: [[9, 'pavMuzzleUpFx']],
    jc: true, cancel: ['S', 'X'], cw: [9, 25],
  },
  K: {
    name: 'Chute de Polaina', s: 7, a: 4, r: 14,
    anim: [[0, 'ready'], [2, 'pavKickPre', 'o'], [5, 'pavKickW', 'o'], [7, { p: 'pavKick', gh: 0.55 }, 'snap'], [11, { p: 'pavKickOver', gh: 0.15 }, 'o'], [18, 'pavKickW', 'sine'], [25, 'ready', 'sine']],
    vel: [[0, 0], [3, 440], [8, 120], [10, 0]],
    hits: [{ f: 7, n: 4, seg: PAV_LEG_HIP, pad: 22, dmg: 50, stun: 19, bstun: 13, kb: [340, 0], stop: 6, h: 'mid', fx: 'pavPop', sfx: 'pavKick' }],
    ev: [[7, 'pavKickSparks']],
    cancel: ['H', 'HF', 'HU', 'S', 'X'], cw: [7, 19],
  },
  KD: {
    name: 'Rasteira de Faísca', s: 8, a: 5, r: 17,
    anim: [[0, 'ready'], [4, 'pavSweepW', 'o'], [8, { p: 'pavSweep', gh: 0.65 }, 'snap'], [13, { p: 'pavSweepOver', gh: 0.2 }, 'o'], [21, { p: 'pavSweepW', turn: 1 }, 'sine'], [30, { p: 'ready', turn: 2 }, 'sine']],
    vel: [[0, 0], [3, 250], [9, 0]],
    hits: [{ f: 8, n: 5, seg: PAV_LEG_HIP, pad: 24, dmg: 50, stun: 20, bstun: 12, kb: [180, 0], kd: true, stop: 6, h: 'low', fx: 'pavSpark', sfx: 'pavKick' }],
    ev: [[8, 'pavSweepSparks']],
    cancel: ['S', 'X'], cw: [8, 21],
  },
  JL: {
    name: 'Cutucada no Ar', s: 5, a: 4, r: 11, air: true, landLag: 4,
    anim: [[0, 'pavFall'], [3, 'pavAirJabW', 'o'], [5, { p: 'pavAirJab', gh: 0.6 }, 'snap'], [9, 'pavAirJab'], [20, 'pavFall', 'sine']],
    hits: [{ f: 5, n: 4, seg: PAV_TUBE, pad: 20, dmg: 35, stun: 18, kb: [220, -180], akb: [200, -340], stop: 4, h: 'high', fx: 'pavPop', sfx: 'pavStrike' }],
    ev: [[5, 'pavSwingFx']],
    cancel: ['JK', 'JH', 'JS'], cw: [5, 16],
  },
  JK: {
    name: 'Tesoura de Festival', s: 6, a: 6, r: 11, air: true, landLag: 5,
    anim: [[0, 'pavFall'], [3, 'pavAirKickW', 'o'], [6, { p: 'pavAirKick', gh: 0.7 }, 'snap'], [12, 'pavAirKick'], [23, 'pavFall', 'sine']],
    hits: [{ f: 6, n: 6, seg: [PAV_LEG_HIP, PAV_HEEL], pad: 22, dmg: 44, stun: 20, kb: [310, -120], akb: [290, -320], stop: 5, h: 'high', fx: 'pavPop', sfx: 'pavKick' }],
    ev: [[6, 'pavKickSparks']],
    cancel: ['JH', 'JS'], cw: [6, 18],
  },
  JH: {
    name: 'Marretada de Tubo', s: 8, a: 7, r: 13, air: true, landLag: 8,
    anim: [[0, 'pavFall'], [4, 'pavAirSlamW', 'o'], [8, { p: 'pavAirSlam', gh: 0.9 }, 'snap'], [15, 'pavAirSlam'], [28, 'pavFall', 'sine']],
    impulse: [[8, 860, 150]],
    hits: [{ f: 8, n: 7, seg: PAV_TUBE, pad: 25, dmg: 62, stun: 22, kb: [250, -220], akb: [180, 900], gb: true, stop: 8, h: 'high', fx: 'pavBlast', sfx: 'pavHeavy', big: 1 }],
    ev: [[8, 'pavMuzzleFx']],
  },
};
