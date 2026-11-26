// Smeu — especiais, o Engolir, aéreos e supremo.
//  - DEVORAR (especial): a lanterna rasga numa boca e ele inspira. Durante a sucção projéteis do oponente são puxados e
//    engolidos (enchem a fome pelo dano deles) e o oponente de pé no chão é puxado para a boca. Se ele chegar colado no fim,
//    é ENGOLIDO: agarrão que não se bloqueia e não pega quem está no ar. Lá dentro ele some (gancho F.hideT), leva três
//    mastigadas e é cuspido com moedas, derrubado. Contra quem está Ganancioso a sucção vem de muito mais longe.
//  - OFERENDA (→ especial, custa 12): cospe um lingote de ouro de papel (元宝) em arco. Acertou: o oponente fica Ganancioso.
//    Errou (ou foi bloqueado): o lingote fica no chão como isca (até 3, alguns segundos). Quem pisa fica Ganancioso; o Smeu
//    passando por cima come de volta.
//  - EXPURGO (↓ especial, precisa de 30): vomita tudo de uma vez num leque de lama preta, moedas e papel. O dano vem da
//    saciedade gasta e ele volta a Faminto.
//  - REVOADA DE PAPEL (↑ especial): anti-aéreo, pássaros de papel recortado explodem de dentro do manto.
//  - DESVANECER (← especial): some em fumaça, invulnerável, e reaparece atrás do oponente (recarga).
// Supremo: Banquete do Rio das Lanternas (CINE.smuBanquet, desenho em fx/smeu-cine.js).
'use strict';

const SMU_SUCK_F0 = 12, SMU_SUCK_F1 = 33;   // quadros da sucção do Devorar
const SMU_GOLD_G = 1750;                    // gravidade do lingote em voo
const SMU_GOLD_FLOOR = 420;                 // quadros que o lingote fica no chão
const SMU_GOLD_MAX = 3;                     // lingotes no chão ao mesmo tempo
const SMU_PURGE_LEN = 330;                  // alcance da torrente do Expurgo (no tamanho dele)
const SMU_PURGE_HITS = 4;
const SMU_PURGE_K = 1.1;                    // dano do Expurgo por ponto de saciedade gasto (mais 30)
const SMU_VANISH_GAP = 84;                  // reaparece a esta distância atrás do oponente
const SMU_BELLY = [-46, -206, 120, 206];    // a barriga dele: onde a mastigada acerta o engolido
const SMU_CHEWS = [[18, 0], [32, 1], [46, 2]];
const SMU_SPIT_F = 56;
const SMU_AIR = 'smuFall';

Object.assign(CHAR_DEFS.smeu.poses, smuPoses({
  // ---- devorar ----
  smuInhaleW: { hip: [-10, -88], ln: -14, hd: -24, hF: [34, -30], hB: [-30, -26], fF: [16, 0], fB: [-20, 0], aux: 2, nk: 2, bl: 0.5, glow: 0.5 },
  smuInhale: { hip: [-6, -84], ln: 18, hd: 10, hF: [54, -10], hB: [42, 4], fF: [26, 0], fB: [-30, 0], aux: 2, nk: 2, pl: 18, pa: -20, bl: 1, glow: 1, cl: 14, ca: 2 },
  smuInhaleB: { hip: [-10, -84], ln: 14, hd: 8, hF: [58, -2], hB: [46, 10], fF: [26, 0], fB: [-32, 0], aux: 2, nk: 2, pl: 20, pa: -12, bl: 1, glow: 1, cl: 18, ca: 4 },
  smuDevourClose: { hip: [6, -82], ln: 26, hd: 18, hF: [40, 14], hB: [28, 18], fF: [30, 0], fB: [-26, 0], aux: 2, nk: 2, bl: 0.25, cl: 8, ca: 6, glow: 0.6 },
  smuDevourMiss: { hip: [-4, -82], ln: 12, hd: 22, hF: [24, 22], hB: [-4, 32], fF: [20, 0], fB: [-20, 0], aux: 0, nk: 0, bl: 0.12 },
  // ---- engolir ----
  smuSwallowA: { hip: [-6, -88], ln: -10, hd: -28, hF: [30, -18], hB: [-20, -10], fF: [16, 0], fB: [-18, 0], aux: 2, nk: 2, bl: 1, glow: 0.8 },
  smuSwallowB: { hip: [-4, -84], ln: 4, hd: 8, hF: [24, 22], hB: [-6, 26], fF: [16, 0], fB: [-16, 0], aux: 0, nk: 0, bl: 0.1, glow: 0.6 },
  smuChewA: { hip: [-4, -82], ln: 8, hd: 18, hF: [28, 16], hB: [-4, 22], fF: [16, 0], fB: [-16, 0], aux: 0, nk: 0, bl: 0.6, glow: 0.6 },
  smuChewB: { hip: [-4, -87], ln: 0, hd: 2, hF: [30, 18], hB: [-6, 24], fF: [16, 0], fB: [-16, 0], aux: 0, nk: 0, bl: 0, glow: 0.8 },
  smuSpitW: { hip: [-12, -88], ln: -18, hd: -22, hF: [16, 6], hB: [-24, 4], fF: [18, 0], fB: [-22, 0], aux: 3, nk: 3, bl: 0.2, glow: 0.8 },
  smuSpit: { hip: [16, -80], ln: 30, hd: 24, hF: [44, 20], hB: [-18, 24], fF: [40, 0], fB: [-26, 0], aux: 3, nk: 3, bl: 1, cl: 18, ca: 10, glow: 1 },
  // ---- oferenda ----
  smuOfferW: { hip: [-6, -84], ln: 4, hd: 12, hF: [20, 14], hB: [12, 18], fF: [14, 0], fB: [-16, 0], aux: 1, nk: 1, glow: 0.3 },
  smuOfferRaise: { hip: [-4, -86], ln: -4, hd: 2, hF: [30, -16], hB: [22, -8], fF: [14, 0], fB: [-16, 0], aux: 5, nk: 1, glow: 0.7 },
  smuOfferToss: { hip: [12, -82], ln: 18, hd: -4, hF: [58, -28], hB: [-20, 10], fF: [34, 0], fB: [-22, 0], aux: 0, nk: 0, pl: 16, pa: -40, glow: 1 },
  // ---- expurgo ----
  smuPurgeW: { hip: [-10, -90], ln: -16, hd: -20, hF: [10, 26], hB: [-4, 28], fF: [16, 0], fB: [-22, 0], aux: 0, nk: 0, bl: 0.4, glow: 0.4 },
  smuPurgeHeave: { hip: [-4, -82], ln: 16, hd: 20, hF: [14, 30], hB: [0, 32], fF: [20, 0], fB: [-22, 0], aux: 0, nk: 0, bl: 0.6, glow: 0.7 },
  smuPurge: { hip: [12, -74], ln: 36, hd: 26, hF: [30, 36], hB: [-10, 36], fF: [40, 0], fB: [-34, 0], aux: 2, nk: 2, bl: 1, cl: 16, ca: 30, glow: 1 },
  smuPurgeEnd: { hip: [0, -80], ln: 22, hd: 26, hF: [24, 32], hB: [-6, 36], fF: [24, 0], fB: [-24, 0], aux: 0, nk: 0, bl: 0.3 },
  // ---- revoada de papel ----
  smuFlockW: { hip: [-2, -56], ln: 24, hd: 10, hF: [26, 30], hB: [-12, 30], fF: [26, 0], fB: [-26, 0], aux: 0, nk: 0, glow: 0.4 },
  smuFlock: { hip: [0, -92], ln: -12, hd: -18, hF: [40, -50], hB: [-36, -50], fF: [20, -4], fB: [-20, 0], aux: 2, nk: 2, glow: 1 },
  smuFlockTop: { hip: [0, -94], ln: -6, hd: -12, hF: [30, -58], hB: [-28, -56], fF: [18, -6], fB: [-18, 0], aux: 0, nk: 0, glow: 0.6 },
  // ---- desvanecer ----
  smuFadeW: { hip: [-4, -84], ln: 6, hd: 14, hF: [16, 6], hB: [-10, 10], fF: [14, 0], fB: [-14, 0], aux: 0, nk: 0, vis: 0.8 },
  smuFade: { hip: [0, -78], ln: 14, hd: 20, hF: [10, 16], hB: [-6, 18], fF: [12, 0], fB: [-12, 0], aux: 0, nk: 0, vis: 0.04 },
  smuForm: { hip: [6, -84], ln: 14, hd: 6, hF: [36, -4], hB: [-14, 18], fF: [24, 0], fB: [-18, 0], aux: 2, pl: 14, pa: -20, vis: 1 },
  // ---- no ar ----
  smuAirJabW: { hip: [0, -90], ln: -6, hd: 4, hF: [8, -26], hB: [-22, -2], fF: [16, -30], fB: [-12, -14], aux: 2, pl: 12, pa: -40 },
  smuAirJab: { hip: [0, -88], ln: 20, hd: 8, hF: [58, 8], hB: [-28, -4], fF: [14, -34], fB: [-18, -16], aux: 2, pl: 22, pa: 24 },
  smuAirKneeW: { hip: [0, -88], ln: 10, hd: 4, hF: [24, 2], hB: [-26, 4], fF: [24, -44], fB: [-6, -30] },
  smuAirKnee: { hip: [0, -88], ln: -20, hd: 6, hF: [6, -4], hB: [-30, -10], fF: [86, -26], fB: [-8, -36] },
  smuAirHugW: { hip: [0, -92], ln: -14, hd: -10, hF: [36, -54], hB: [-34, -52], fF: [16, -30], fB: [-14, -14], aux: 2, nk: 2, glow: 0.6, bl: 0.4 },
  smuAirHug: { hip: [0, -86], ln: 32, hd: 14, hF: [56, 30], hB: [44, 36], fF: [10, -36], fB: [-22, -20], aux: 3, nk: 3, glow: 1, bl: 0.8 },
  smuAirClawW: { hip: [0, -92], ln: -10, hd: -4, hF: [12, -40], hB: [-22, -22], fF: [18, -32], fB: [-12, -18], aux: 2 },
  smuAirClaw: { hip: [0, -88], ln: 28, hd: 14, hF: [44, 30], hB: [-24, -10], fF: [14, -38], fB: [-14, -22], aux: 2, pl: 20, pa: 70 },
  smuAirDiveW: { hip: [0, -94], ln: -8, hd: -10, hF: [14, -58], hB: [-14, -56], fF: [20, -34], fB: [-16, -28], aux: 2, nk: 2, glow: 0.6 },
  smuAirDive: { hip: [0, -92], ln: 18, hd: 16, hF: [32, 46], hB: [-12, 46], fF: [12, -30], fB: [-12, -26], aux: 2, nk: 2, pl: 18, pa: 90, glow: 1 },
  smuAirStomp: { hip: [0, -88], ln: -30, hd: 16, hF: [-4, -22], hB: [-26, -12], fF: [60, 8], fB: [-20, -40] },
  smuAirFlingW: { hip: [0, -92], ln: -14, hd: -6, hF: [12, -40], hB: [-26, -30], fF: [18, -30], fB: [-14, -14], aux: 1, nk: 1, glow: 0.6 },
  smuAirFling: { hip: [0, -90], ln: 22, hd: 10, hF: [56, 24], hB: [40, 30], fF: [18, -34], fB: [-16, -18], aux: 3, nk: 3, glow: 1 },
  smuLanternDiveW: { hip: [0, -92], ln: 36, hd: 18, hF: [44, 6], hB: [30, 12], fF: [-10, -46], fB: [-26, -40], aux: 0, nk: 0, glow: 0.6, bl: 0.4 },
  smuLanternDive: { hip: [0, -90], ln: 74, hd: 26, hF: [36, 40], hB: [22, 44], fF: [-34, -54], fB: [-46, -44], aux: 2, nk: 2, glow: 1, bl: 0.9, gh: 0.8 },
  // ---- supremo ----
  smuXInhale: { hip: [-8, -90], ln: -18, hd: -30, hF: [44, -44], hB: [-44, -42], fF: [18, 0], fB: [-22, 0], aux: 2, nk: 2, bl: 1, glow: 1 },
  smuXLunge: { hip: [20, -78], ln: 34, hd: 20, hF: [62, -6], hB: [46, 8], fF: [48, 0], fB: [-30, 0], aux: 2, nk: 2, pl: 22, pa: -14, bl: 1, cl: 24, ca: 4, glow: 1 },
  smuXCall: { hip: [-2, -88], ln: -6, hd: -16, hF: [46, -40], hB: [-44, -40], fF: [14, 0], fB: [-16, 0], aux: 1, nk: 1, glow: 1 },
  smuXGone: { hip: [-2, -88], ln: -10, hd: -20, hF: [48, -46], hB: [-46, -46], fF: [14, 0], fB: [-16, 0], aux: 2, nk: 2, glow: 1, vis: 0 },
  smuXSlump: { hip: [-2, -80], ln: 20, hd: 26, hF: [22, 26], hB: [-6, 34], fF: [14, 0], fB: [-14, 0], aux: 0, nk: 0, bl: 0.2, vis: 1 },
}));

// ---------- o Devorar: a sucção ----------
// puxa os projéteis do oponente para a boca (engolidos enchem a fome) e o oponente de pé no chão para perto
function smuSuck(M, F, O, f) {
  const k = sizeOf(F), band = smuBand(F), greedy = O.smuGreedT > 0;
  const R = SMU_SUCK_R[band] + (greedy ? SMU_GREED_REACH : 0), mouth = smuMouth(F);
  for (const P of M.projectiles) {
    if (!smuEdible(F, P)) continue;
    const ahead = (P.x - F.x) * F.face, dy = P.y - mouth[1];
    if (ahead < -50 * k || ahead > R || Math.abs(dy) > 240 * k) continue;
    if (Math.hypot(P.x - mouth[0], P.y - mouth[1]) < 52 * k || ahead < 36 * k) {
      const dmg = projHit(P).dmg || 10, [g0, gk, g1] = SMU_TUNE.proj, gain = clamp(g0 + dmg * gk, g0, g1);
      killProj(M, P, 'eaten');
      smuAdd(M, F, gain, 'proj');
      F.smuAte++;
      emit(M, 'smuEatProj', F, { ptype: P.type, px: P.x, py: P.y, gain: Math.round(gain) });
      continue;
    }
    P.x += (mouth[0] - P.x) * 0.24; P.y += (mouth[1] - P.y) * 0.24;
    P.vx *= 0.6; P.vy *= 0.6;
  }
  // o oponente: de pé, no chão, à frente e ao alcance
  if (O.y < -6 || O.hp <= 0 || isInvulnerable(O) || SMU_NO_PULL.has(O.st) || O.smuIn === F.slot) return;
  const d = (O.x - F.x) * F.face;
  if (d < 70 * k || d > R) return;
  const pull = (greedy ? 340 : 250) * (1 - 0.5 * clamp(d / R, 0, 1));
  O.x -= F.face * Math.min(pull * DT, d - 70 * k);
  // andar contra o vento: a caminhada de quem é puxado fica lenta (o lento genérico moveK/moveT), dá para fugir só de longe.
  // moveT 3, e não 2: quem tem passo próprio por quadro (o peso do Monge da Gravidade, a água da Iara, o tambor) só o aplica
  // com moveT <= 2, então a sucção, que é efeito de fora, não é apagada por ele no mesmo quadro
  O.moveK = Math.min(O.moveK, 0.4); O.moveT = Math.max(O.moveT, 3);
  if (f % 6 === 0) emit(M, 'smuPull', F, { target: O.slot, d: Math.round(d), greedy });
}

// ---------- engolir ----------
function smuSwallowStart(M, A, D) {
  if (D.hp <= 0 || A.st !== 'attack' || A.mv !== 'SN') return;
  D.smuIn = A.slot;
  startMove(M, A, 'SG', 0);
  smuHold(M, A, D, 40);
  emit(M, 'smuSwallow', A, { target: D.slot, px: D.x, greedy: D.smuGreedT > 0 });
}
function smuSwallowStep(M, F, O, f) {
  if (O.smuIn !== F.slot) return;
  const k = sizeOf(F), lim = smuLim();
  if (f < SMU_SPIT_F - 1) smuHold(M, F, O, f < 8 ? lerp(40, 8, f / 8) : 8);
  if (f === 8) { smuAdd(M, F, SMU_TUNE.gulp, 'gulp'); emit(M, 'smuGulp', F, { target: O.slot }); }
  const mv = moveOf(F);
  for (const [cf, idx] of SMU_CHEWS) {
    // a mastigada nunca nocauteia lá dentro: o nocaute fica para a cusparada
    if (f === cf - 1 && mv) {
      const h = mv.hits[idx], dmg = Math.max(1, Math.round(h.dmg * SMU_DMG[smuBand(F)]));
      if (O.hp <= dmg) F.hitMask |= 1 << idx;
    }
    if (f === cf) { smuAdd(M, F, SMU_TUNE.gulp, 'chew'); emit(M, 'smuChew', F, { target: O.slot, i: idx }); }
  }
  // cospe: o engolido aparece na frente da boca e leva a cusparada
  if (f === SMU_SPIT_F - 1) {
    O.x = clamp(F.x + F.face * 62 * k, -lim, lim); O.y = 0; O.vx = 0; O.vy = 0;
    O.hideT = 0; O.noPush = 0; O.pinv = 0;
    if (O.st === 'hitstun') O.stunT = Math.max(O.stunT, O.sf + 10);
    emit(M, 'smuSpitOut', F, { target: O.slot, px: O.x });
  }
  if (f >= SMU_SPIT_F + 1) smuRelease(M, F, O, 'spit');
}

// ---------- desvanecer ----------
function smuVanishCast(M, F, O) {
  const lim = smuLim(), k = sizeOf(F), x0 = F.x, d = O.x - F.x, side = sgn(d) || F.face;
  let x1;
  if (Math.abs(d) < 560) {
    x1 = O.x + side * SMU_VANISH_GAP * k;
    if (Math.abs(x1) > lim - 4) x1 = O.x - side * SMU_VANISH_GAP * k;   // na parede: fica do lado de cá
  } else x1 = F.x + side * 360;                                          // longe: só chega mais perto
  F.x = clamp(x1, -lim, lim);
  F.face = sgn(O.x - F.x) || F.face;
  F.vx = 0;
  emit(M, 'smuVanish', F, { x0, x1: F.x });
}

// ---------- projéteis ----------
// o lingote da Oferenda: arco; acerta e deixa ganancioso, ou cai e fica de isca
function smuGoldLand(M, P) {
  P.o.floor = true; P.o.spent = true; P.y = -9; P.vx = 0; P.vy = 0;
  P.life = P.t + SMU_GOLD_FLOOR;
  const F = M.fighters[P.owner], floor = smuGolds(M, F).sort((a, b) => a.id - b.id);
  while (floor.length > SMU_GOLD_MAX) killProj(M, floor.shift(), 'replace');
  emit(M, 'smuGoldLand', F, { id: P.id, px: P.x });
}
PROJ.smuGold = {
  life: 200, hits: 6, rehit: 1, pierce: true, noClash: true, noReflect: true,
  hit: { dmg: 30, stun: 24, bstun: 10, kb: [160, -180], akb: [160, -320], stop: 6, h: 'mid', fx: 'smuGoldHit', sfx: 'smuCoins', chip: 2, g: 8, smuGreed: true },
  init(M, P, F, O, o) {
    P.x = F.x + F.face * 34; P.y = F.y - 132; P.face = F.face;
    P.vx = F.face * (o.vx || 430); P.vy = o.vy || -560;
    P.o = { floor: false, spent: false };
  },
  step(M, P) {
    const D = M.fighters[1 - P.owner];
    if (!P.o.floor) {
      P.vy += SMU_GOLD_G * DT; P.x += P.vx * DT; P.y += P.vy * DT;
      const lim = smuLim();
      if (Math.abs(P.x) > lim) { P.x = sgn(P.x) * lim; P.vx = -P.vx * 0.4; }
      if (P.y >= -9 && P.vy > 0) smuGoldLand(M, P);
      return;
    }
    // no chão, a isca: quem pisa fica ganancioso (e o ouro some)
    if (D.y > -6 && Math.abs(D.x - P.x) < 34 && D.hp > 0 && !isInvulnerable(D) && !SMU_NO_PULL.has(D.st) && D.smuIn !== P.owner) {
      D.smuGreedT = SMU_GREED_T;
      emit(M, 'smuGreed', D, { by: P.owner, px: P.x, how: 'step' });
      killProj(M, P, 'greed');
    }
  },
  active(P) { return !P.o.spent; },
  box(P) { return P.o.floor ? [P.x - 20, -26, 40, 26] : [P.x - 20, P.y - 16, 40, 32]; },
  // acertou: quebra em moedas. Bloqueado: quica de volta e cai como isca
  onContact(M, P, r) {
    if (r === 'hit') { killProj(M, P, 'hit'); return; }
    P.o.spent = true; P.vx = -P.vx * 0.35; P.vy = -360;
  },
};
// a torrente do Expurgo: um leque de lama preta, moedas e papel que sai da boca e cresce para a frente
PROJ.smuPurge = {
  life: 34, hits: SMU_PURGE_HITS, rehit: 6, pierce: true, noClash: true, noReflect: true,
  hit: { dmg: 20, stun: 22, bstun: 12, kb: [140, 0], akb: [160, -260], stop: 5, h: 'mid', fx: 'smuMud', sfx: 'smuMudHit', chip: 3, g: 10, smuFlat: true },
  init(M, P, F, O, o) {
    P.x = F.x + F.face * 30; P.y = F.y - 136; P.face = F.face; P.vx = 0; P.vy = 0;
    P.o = { k: sizeOf(F), dmg: o.dmg || 20, spent: o.spent || 0 };
    P.hitOverride = Object.assign({}, projHit(P), { dmg: P.o.dmg });
  },
  step() {},
  box(P) {
    const k = P.o.k, L = Math.min(SMU_PURGE_LEN, 60 + P.t * 42) * k;
    return P.face > 0 ? [P.x - 10, P.y - 30, L, -P.y + 30] : [P.x - L + 10, P.y - 30, L, -P.y + 30];
  },
  onContact(M, P, r) {
    if (P.hits === 1) P.hitOverride = Object.assign({}, P.hitOverride, { kb: [520, -380], akb: [520, -420], kd: true, stop: 10, big: 2, fx: 'smuMudBig', sfx: 'smuMudBig' });
    void r;
  },
};
// papel-moeda que chove do alto: quatro notas em leque para baixo
PROJ.smuNote = {
  life: 50, hits: 1,
  hit: { dmg: 15, stun: 16, bstun: 8, kb: [120, -120], akb: [140, -300], stop: 3, h: 'high', fx: 'smuPaperHit', sfx: 'smuPaper', chip: 1, g: 5 },
  init(M, P, F, O, o) {
    const i = o.i || 0, a = (22 + i * 15) * DEG, sp = 660 - i * 30;
    P.x = F.x + F.face * (18 + i * 8); P.y = F.y - 96; P.face = F.face;
    P.vx = F.face * Math.cos(a) * sp; P.vy = Math.sin(a) * sp; P.o.i = i;
  },
  step(M, P) { P.x += P.vx * DT; P.y += P.vy * DT; P.vx *= 0.992; if (P.y >= -8) killProj(M, P, 'floor'); },
  box(P) { return [P.x - 16, P.y - 12, 32, 24]; },
};
// lanternas de rio que correm rente ao chão para os dois lados no pouso da Lanterna que Cai
PROJ.smuRiver = {
  life: 24, hits: 1, noClash: true, noReflect: true, worldOut: true,
  hit: { dmg: 26, stun: 20, bstun: 10, kb: [320, -420], stop: 5, h: 'low', fx: 'smuLotusHit', sfx: 'smuRiver', chip: 3, g: 10 },
  init(M, P, F, O, o) { P.face = o.side || 1; P.x = F.x; P.y = 0; P.vx = P.face; P.o.k = sizeOf(F); },
  step() {},
  box(P) { const r = (40 + P.t * 13) * P.o.k; return P.face > 0 ? [P.x, -64, r, 64] : [P.x - r, -64, r, 64]; },
};

Object.assign(MOVES.smeu, {
  SN: {
    name: 'Devorar', s: 12, a: 22, r: 20, special: true,
    desc: 'A lanterna rasga numa boca e ele inspira: projéteis do oponente são engolidos (enchem a fome) e quem estiver de pé no chão é puxado. Chegou colado no fim, é engolido: não se bloqueia, não pega quem está no ar. Contra quem está Ganancioso puxa de muito mais longe.',
    anim: [[0, 'ready'], [5, { p: 'smuInhaleW', gh: 0.2 }, 'o'], [12, { p: 'smuInhale', gh: 0.5 }, 'snap'], [18, 'smuInhaleB', 'sine'], [24, 'smuInhale', 'sine'], [30, { p: 'smuInhaleB', gh: 0.6 }, 'sine'], [34, { p: 'smuDevourClose', gh: 0.3 }, 'snap'], [42, 'smuDevourMiss', 'o'], [54, 'ready', 'sine']],
    vel: [[0, 0], [12, 0], [30, 60], [33, 0]],
    pinv: [SMU_SUCK_F0, SMU_SUCK_F1],
    hits: [{ f: 30, n: 4, box: [4, -190, 100, 190], grab: true, unblock: true, dmg: 12, stun: 70, bstun: 0, kb: [0, 0], stop: 8, h: 'mid', fx: 'smuGulpHit', sfx: 'smuGulp', g: 0, chip: 0, onHit: smuSwallowStart }],
    ev: [[5, 'smuMouthTear'], [12, 'smuInhale'], [34, 'smuMouthShut']],
    script(M, F, O, f) { if (f >= SMU_SUCK_F0 && f <= SMU_SUCK_F1) smuSuck(M, F, O, f); },
    cancel: ['X'], cw: [30, 40],
  },
  SG: {
    name: 'Engolir', s: 3, a: 56, r: 17, special: true, hidden: true, multi: true,
    inv: [0, 76], noPush: [0, 76],
    anim: [
      [0, 'smuInhaleB'], [4, { p: 'smuSwallowA', gh: 0.2 }, 'snap'], [10, { p: 'smuSwallowB', sq: 1.06 }, 'o'], [14, 'smuChewA', 'sine'],
      [18, { p: 'smuChewB', sq: 0.96 }, 'snap'], [26, 'smuChewA', 'o'], [32, { p: 'smuChewB', sq: 0.96 }, 'snap'], [40, 'smuChewA', 'o'], [46, { p: 'smuChewB', sq: 0.94 }, 'snap'],
      [52, { p: 'smuSpitW', gh: 0.2 }, 'o'], [56, { p: 'smuSpit', gh: 1 }, 'snap'], [62, 'smuSpit'], [76, 'ready', 'sine'],
    ],
    hits: [
      { f: 18, n: 2, box: SMU_BELLY, dmg: 14, stun: 70, bstun: 0, kb: [0, 0], stop: 6, h: 'mid', unblock: true, noScale: true, fx: 'smuChew', sfx: 'smuChew', g: 0, chip: 0 },
      { f: 32, n: 2, box: SMU_BELLY, dmg: 16, stun: 70, bstun: 0, kb: [0, 0], stop: 6, h: 'mid', unblock: true, noScale: true, fx: 'smuChew', sfx: 'smuChew', g: 0, chip: 0 },
      { f: 46, n: 2, box: SMU_BELLY, dmg: 18, stun: 70, bstun: 0, kb: [0, 0], stop: 7, h: 'mid', unblock: true, noScale: true, fx: 'smuChew', sfx: 'smuChew', g: 0, chip: 0 },
      { f: SMU_SPIT_F, n: 3, box: [6, -214, 140, 214], dmg: 30, stun: 40, kb: [460, -620], akb: [460, -620], kd: true, stop: 12, h: 'mid', unblock: true, noScale: true, fx: 'smuSpit', sfx: 'smuSpit', big: 2, g: 0, chip: 0 },
    ],
    ev: [[4, 'smuSwallowFx'], [SMU_SPIT_F, 'smuSpitFx']],
    script(M, F, O, f) { smuSwallowStep(M, F, O, f); },
  },
  SF: {
    name: 'Oferenda', s: 12, a: 2, r: 22, special: true,
    desc: 'Custa 12 de saciedade. Cospe um lingote de ouro de papel em arco: quem é atingido fica Ganancioso. Errou ou foi bloqueado, o lingote fica no chão como isca (até 3): quem pisa fica Ganancioso, e o Smeu passando por cima come de volta (+18).',
    anim: [[0, 'ready'], [5, { p: 'smuOfferW', gh: 0.2 }, 'o'], [9, 'smuOfferRaise', 'o'], [12, { p: 'smuOfferToss', gh: 0.8 }, 'snap'], [16, 'smuOfferToss'], [24, 'smuJabEnd', 'o'], [36, 'ready', 'sine']],
    ev: [[5, 'smuGoldForm'], [12, 'smuGoldToss']],
    script(M, F, O, f) {
      if (f !== 12) return;
      smuAdd(M, F, -SMU_OFFER_COST, 'offer');
      spawnProjectile(M, F, O, 'smuGold', {});
    },
    cancel: ['X'], cw: [12, 26], whiffCancel: true,
  },
  SD: {
    name: 'Expurgo', s: 16, a: 26, r: 28, special: true,
    desc: 'Precisa de 30 de saciedade. Vomita tudo de uma vez: um leque de lama preta, moedas e papel à frente, com quatro acertos. Dano 30 mais 1,1 por ponto gasto. Depois ele volta a Faminto.',
    anim: [[0, 'ready'], [6, { p: 'smuPurgeW', gh: 0.2 }, 'o'], [12, { p: 'smuPurgeHeave', sq: 1.05 }, 'o'], [16, { p: 'smuPurge', gh: 0.8, sq: 0.97 }, 'snap'], [24, { p: 'smuPurge', hd: 30 }, 'sine'], [32, { p: 'smuPurge', hd: 24 }, 'sine'], [42, { p: 'smuPurgeEnd', gh: 0 }, 'o'], [70, 'ready', 'sine']],
    ev: [[6, 'smuPurgeGather'], [16, 'smuPurgeFx']],
    script(M, F, O, f) {
      if (f !== 16) return;
      const spent = Math.max(0, F.smuFull - SMU_PURGE_LEFT), total = 30 + SMU_PURGE_K * spent;
      F.smuPurged = Math.round(spent);
      smuAdd(M, F, -spent, 'purge');
      spawnProjectile(M, F, O, 'smuPurge', { dmg: Math.max(6, Math.round(total / SMU_PURGE_HITS)), spent: Math.round(spent) });
    },
    cancel: ['X'], cw: [16, 34],
  },
  SU: {
    name: 'Revoada de Papel', s: 6, a: 10, r: 24, special: true,
    desc: 'Anti-aéreo: pássaros de papel recortado explodem para cima de dentro do manto. Invulnerável no começo.',
    anim: [[0, 'ready'], [3, { p: 'smuFlockW', gh: 0.2 }, 'o'], [6, { p: 'smuFlock', gh: 0.9 }, 'snap'], [12, { p: 'smuFlockTop', gh: 0.5 }], [16, 'smuFlock', 'sine'], [26, { p: 'smuFlockTop', gh: 0 }, 'o'], [40, 'ready', 'sine']],
    inv: [1, 9],
    hits: [
      { f: 6, n: 4, box: [-46, -250, 196, 252], dmg: 38, stun: 26, bstun: 13, kb: [60, -900], akb: [60, -860], stop: 6, h: 'mid', fx: 'smuBirdHit', sfx: 'smuBirds', chip: 2 },
      { f: 11, n: 5, box: [-56, -282, 212, 284], dmg: 46, stun: 30, bstun: 13, kb: [120, -900], akb: [120, -860], stop: 8, h: 'mid', fx: 'smuBirdHit', sfx: 'smuBirds', big: 1, chip: 2 },
    ],
    ev: [[3, 'smuFlockFx'], [11, 'smuFlockFx2']],
    jc: true, cancel: ['X'], cw: [6, 26],
  },
  SB: {
    name: 'Desvanecer', s: 6, a: 14, r: 16, special: true, cd: 150,
    desc: 'Some em fumaça, invulnerável, e reaparece atrás do oponente (longe, só chega mais perto). Dá para emendar um golpe ou o Devorar logo na saída. Recarga.',
    anim: [[0, 'ready'], [3, { p: 'smuFadeW', gh: 0.3 }, 'o'], [7, { p: 'smuFade', gh: 0.5 }, 'o'], [13, 'smuFade'], [16, { p: 'smuForm', gh: 0.6 }, 'o'], [22, 'smuForm'], [36, 'ready', 'sine']],
    inv: [3, 22], noPush: [3, 22],
    ev: [[3, 'smuFadeFx']],
    script(M, F, O, f) { if (f === 12) smuVanishCast(M, F, O); },
    cancel: ['L1', 'K', 'H', 'HF', 'SN', 'X'], cw: [16, 30], whiffCancel: true,
  },

  // ---------- no ar ----------
  JL: {
    name: 'Dedos no Ar', s: 5, a: 4, r: 11, air: true, landLag: 5,
    anim: [[0, SMU_AIR], [3, 'smuAirJabW', 'o'], [5, { p: 'smuAirJab', gh: 0.5 }, 'snap'], [9, 'smuAirJab'], [20, SMU_AIR, 'sine']],
    hits: [{ f: 5, n: 4, seg: SMU_HAND, pad: 18, dmg: 32, stun: 18, kb: [200, -180], akb: [180, -360], stop: 4, h: 'high', fx: 'smuPoke', sfx: 'smuPoke' }],
    ev: [[5, 'smuFingerTrail']],
    cancel: ['JK', 'JH', 'JS', 'JLD', 'JKD', 'JHD', 'JSD'], cw: [5, 16],
  },
  JK: {
    name: 'Joelho de Fumaça', s: 6, a: 6, r: 12, air: true, landLag: 6,
    anim: [[0, SMU_AIR], [4, 'smuAirKneeW', 'o'], [6, { p: 'smuAirKnee', gh: 0.5 }, 'snap'], [12, 'smuAirKnee'], [24, SMU_AIR, 'sine']],
    hits: [{ f: 6, n: 6, seg: SMU_LEG_HIP, pad: 20, dmg: 46, stun: 20, kb: [320, -120], akb: [280, -340], stop: 5, h: 'high', fx: 'smuSmoke', sfx: 'smuKick' }],
    ev: [[6, 'smuLegSmoke']],
    cancel: ['JH', 'JS', 'JHD', 'JSD'], cw: [6, 18],
  },
  JH: {
    name: 'Manto Aberto', s: 9, a: 8, r: 15, air: true, landLag: 9,
    anim: [[0, SMU_AIR], [4, { p: 'smuAirHugW', gh: 0.2 }, 'o'], [9, { p: 'smuAirHug', gh: 1 }, 'snap'], [17, { p: 'smuAirHug', gh: 0.3 }], [32, SMU_AIR, 'sine']],
    hits: [{ f: 9, n: 8, seg: [SMU_HAND, SMU_BACKH], pad: 24, dmg: 62, stun: 22, kb: [240, -220], akb: [200, 900], gb: true, stop: 8, h: 'high', fx: 'smuClap', sfx: 'smuClap', big: 1 }],
    ev: [[4, 'smuMantleOpen'], [9, 'smuMantleShut']],
    cancel: ['JS', 'JSD'], cw: [9, 24],
  },
  JS: {
    name: 'Chuva de Papel-Moeda', s: 8, a: 3, r: 18, air: true, special: true, landLag: 8,
    desc: 'No ar, espalha quatro notas de papel-moeda em leque para baixo.',
    anim: [[0, SMU_AIR], [4, { p: 'smuAirFlingW', gh: 0.2 }, 'o'], [8, { p: 'smuAirFling', gh: 0.8 }, 'snap'], [11, 'smuAirFling'], [29, SMU_AIR, 'sine']],
    impulse: [[8, -160, 50]],
    ev: [[4, 'smuGoldForm'], [8, 'smuNotesFx']],
    script(M, F, O, f) { if (f === 8) for (let i = 0; i < 4; i++) spawnProjectile(M, F, O, 'smuNote', { i }); },
  },
  JLD: {
    name: 'Mão que Desce', s: 5, a: 4, r: 11, air: true, landLag: 5,
    anim: [[0, SMU_AIR], [3, 'smuAirClawW', 'o'], [5, { p: 'smuAirClaw', gh: 0.5 }, 'snap'], [9, 'smuAirClaw'], [20, SMU_AIR, 'sine']],
    hits: [{ f: 5, n: 4, seg: SMU_HAND, pad: 20, dmg: 34, stun: 18, kb: [150, -100], akb: [150, 320], stop: 4, h: 'high', fx: 'smuPoke', sfx: 'smuPoke' }],
    cancel: ['JK', 'JH', 'JS', 'JKD', 'JHD', 'JSD'], cw: [5, 16],
  },
  JHD: {
    name: 'Queda do Manto', s: 8, a: 14, r: 12, air: true, landEnds: true, landLag: 12,
    anim: [[0, SMU_AIR], [5, { p: 'smuAirDiveW', gh: 0.3 }, 'o'], [8, { p: 'smuAirDive', gh: 1 }, 'snap'], [22, { p: 'smuAirDive', gh: 0.5 }], [34, { p: SMU_AIR, gh: 0 }, 'sine']],
    impulse: [[8, 1650, 120]],
    hits: [{ f: 8, n: 14, seg: [SMU_HAND, SMU_LEG], pad: 22, dmg: 64, stun: 24, bstun: 16, kb: [200, -300], akb: [120, 1100], gb: true, stop: 8, h: 'high', fx: 'smuClap', sfx: 'smuClap', big: 1 }],
    onLand(M, F) { emit(M, 'mvfx', F, { name: 'smuHardLand', o: {}, mv: 'JHD' }); },
  },
  JKD: {
    name: 'Pisada de Sombra', s: 6, a: 16, r: 10, air: true, landEnds: true, landLag: 8,
    anim: [[0, SMU_AIR], [4, { p: 'smuTuck' }, 'o'], [6, { p: 'smuAirStomp', gh: 0.7 }, 'snap'], [22, { p: 'smuAirStomp', gh: 0.4 }], [32, SMU_AIR, 'sine']],
    impulse: [[6, 1150, 860]],
    hitBounce: [240, 780],
    hits: [{ f: 6, n: 16, seg: SMU_LEG, pad: 22, dmg: 46, stun: 22, bstun: 14, kb: [300, -160], akb: [260, 600], stop: 5, h: 'high', fx: 'smuSmoke', sfx: 'smuKick' }],
    ev: [[6, 'smuLegSmoke']],
  },
  JSD: {
    name: 'Lanterna que Cai', s: 8, a: 12, r: 12, air: true, special: true, landEnds: true, landLag: 12,
    desc: 'Mergulha de lanterna acesa; o pouso solta lanternas de rio correndo rente ao chão para os dois lados.',
    anim: [[0, SMU_AIR], [4, { p: 'smuLanternDiveW', gh: 0.2 }, 'o'], [8, { p: 'smuLanternDive', gh: 1 }, 'snap'], [20, { p: 'smuLanternDive', gh: 0.6 }], [32, SMU_AIR, 'sine']],
    impulse: [[8, 1750, 200]],
    hits: [{ f: 8, n: 12, seg: [SMU_MAW, SMU_HAND], pad: 26, dmg: 52, stun: 24, bstun: 13, kb: [160, -240], akb: [120, 900], gb: true, stop: 7, h: 'high', fx: 'smuBite', sfx: 'smuBite', big: 1, chip: 3, bite: true }],
    ev: [[8, 'smuDiveFx']],
    onLand(M, F, O) { spawnProjectile(M, F, O, 'smuRiver', { side: 1 }); spawnProjectile(M, F, O, 'smuRiver', { side: -1 }); emit(M, 'mvfx', F, { name: 'smuRiverLand', o: {}, mv: 'JSD' }); },
  },

  // ---------- supremo ----------
  X: {
    name: 'Banquete do Rio das Lanternas', super: true, special: true, freeze: 34,
    desc: 'A luz acaba e o palco vira um rio raso de lanternas. O Smeu cresce até o céu, a lanterna rasga, ele inspira tudo para dentro, mastiga quatro vezes e cospe o oponente num gêiser de moedas e pássaros de papel. A saciedade vira dano extra; depois ele volta Faminto.',
    s: 30, a: 10, r: 26,
    anim: [
      [0, 'ready'], [8, { p: 'smuXInhale' }, 'o'], [24, { p: 'smuXInhale', hd: -36, hip: [-10, -92] }, 'sine'], [28, { p: 'smuXInhale', hip: [-12, -86] }, 'o'], [30, { p: 'smuXLunge', gh: 0.8 }, 'snap'], [40, 'smuXLunge'], [66, { p: 'ready', gh: 0 }, 'sine'],
    ],
    vel: [[0, 0], [28, 0], [30, 340], [36, 0]],
    hits: [{ f: 30, n: 10, box: [-10, -270, 340, 270], dmg: 22, stun: 40, bstun: 26, kb: [60, -200], stop: 10, h: 'mid', fx: 'smuGulpHit', sfx: 'smuInhaleBig', chip: 30, g: 60, big: 2, cine: 'smuBanquet' }],
    ev: [[2, 'smuXCharge'], [24, 'smuMouthTear'], [30, 'smuXLungeFx']],
  },
});

// ---------- cinemática do supremo: Banquete do Rio das Lanternas ----------
const SMU_X_LEN = 340, SMU_X_FINAL = 276;
const SMU_X_CHEWS = [[206, 22], [222, 24], [238, 26], [254, 30]];
const SMU_X_EXTRA = 0.7;             // saciedade que vira dano extra (por ponto)
const SMU_X_AFTER = 4;               // o que sobra: ele volta Faminto

CHAR_DEFS.smeu.anims['cine.smuBanquet'] = {
  k: [
    // a luz acaba: ele abre os braços e a lanterna fica acesa sozinha
    [0, { p: 'smuXCall' }], [30, { p: 'smuXCall', hd: -22 }, 'sine'],
    // as lanternas acendem na água; ele se ergue e some dentro do gigante que cresce
    [70, { p: 'smuXCall', hip: [-2, -92], hF: [50, -50], hB: [-48, -50] }, 'sine'], [96, { p: 'smuXCall', hd: -28 }, 'sine'],
    [116, { p: 'smuXGone' }, 'sine'], [296, { p: 'smuXGone' }],
    // o gigante encolhe e ele volta pequeno, faminto
    [316, { p: 'smuXSlump' }, 'o'], [340, { p: 'ready' }, 'sine'],
  ],
  blend: 2,
};

CINE.smuBanquet = {
  len: SMU_X_LEN, aAnim: 'cine.smuBanquet',
  vAnim: [[0, 'smuAwe'], [150, 'airHit'], [196, 'smuTumble'], [SMU_X_FINAL - 4, 'airHit']],
  setup(M, A, D) {
    smuInit(M, A);
    const f = A.face, lim = ARENA.half - ARENA.wallPad - 90;
    const ax = clamp(A.x, -lim + 240, lim - 300), vx = ax + f * 290, mx = ax + f * 40;
    // toda a saciedade vira banquete: dano extra agora, e ele volta faminto (o ouro do chão o supremo já engoliu)
    const full = A.smuFull, extra = Math.round(full * SMU_X_EXTRA);
    if (extra > 0) { D.hp = Math.max(1, D.hp - extra); D.comboDmg += extra; }
    A.smuFull = SMU_X_AFTER; A.smuBand = 0; A.sizeK = SMU_SIZE[0]; A.smuSizeV = 0;
    if (D.smuIn === A.slot) { D.smuIn = -1; D.hideT = 0; D.noPush = 0; D.pinv = 0; }
    emit(M, 'smuXStart', A, { target: D.slot, ax, vx, mx, full: Math.round(full), extra });
    return {
      a: [[0, A.x, 0], [10, ax, 0], [SMU_X_LEN, ax, 0]],
      v: [[0, D.x, D.y], [24, vx, 0, 'o'], [150, vx, 0], [168, lerp(vx, mx, 0.5), -200, 'i'], [186, mx, -330, 'o'], [196, mx, -330, 'sine'], [SMU_X_FINAL - 1, mx, -320, 'sine']],
    };
  },
  events: [
    [2, 'smuXDark'], [18, 'smuXSea'],
    ...Array.from({ length: 12 }, (_, i) => [28 + i * 5, 'smuXLanterns', { i }]),
    [62, 'smuXRaft'], [80, 'smuXTrain'], [96, 'smuXGrow'], [136, 'smuXTear'], [150, 'smuXInhale'], [190, 'smuXSwallow'],
    ...SMU_X_CHEWS.map(([fr], i) => [fr - 3, 'smuXChew', { i }]),
    ...SMU_X_CHEWS.map(([fr, dmg]) => [fr, 'dmg', { dmg, fx: 'smuChewBig', sfx: 'smuChewBig', big: 1 }]),
    [264, 'smuXRise'], [SMU_X_FINAL, 'smuXSpit'], [294, 'smuXShrink'], [318, 'smuXEbb'],
  ],
  final: { f: SMU_X_FINAL, hit: { dmg: 136, stun: 44, kb: [380, -1120], akb: [380, -1120], stop: 20, h: 'high', fx: 'smuGeyserHuge', sfx: 'smuSpitBig', big: 2 }, impact: { ink: [26, 8, 4], paper: [255, 214, 120] } },
  cam: [[0, 'mid', 1.05], [20, 'attacker', 1.25], [40, 'mid', 0.78], [90, 'mid', 0.6], [130, 'mid', 0.45], [156, 'mid', 0.47], [186, 'victim', 0.9], [200, 'victim', 1.15], [262, 'victim', 1.1], [SMU_X_FINAL, 'victim', 0.84], [300, 'mid', 0.58], [SMU_X_LEN, 'mid', 1.0]],
};
