// Mestre das Marionetes — especiais, ↓ e ← pesado, aéreos com especial, o supremo e a IA. Cada especial tem a forma com o
// boneco NA MÃO e a forma com o boneco NO PALCO (e o ↓ especial tem a terceira: reatar o fio cortado).
//   especial      Boneco Lançado     arremessa o Lasca; onde o voo acaba, ele fica · no palco: Cabeçada (salta 160)
//   → especial    Troca de Lugar     os dois corpos trocam de lugar · Agudo: Estilingue (os dois se cruzam batendo; gasta)
//                                    · na mão: joga o boneco atrás do rival e troca
//   ↓ especial    Soltar o Boneco    deixa o Lasca no chão e recua (termina em T 18) · no palco: Dedilhar (uma nota corre
//                                    o fio e o boneco roda os braços) · cortado: Reatar (30 quadros exposto)
//   ↑ especial    Volta por Cima     gira o boneco por cima da cabeça, da frente às costas · no palco: Alçar (sobe 280,
//                                    pende 20 quadros e cai de tamancos)
//   ← especial    Recolher           puxa o Lasca de volta empurrando quem estiver no caminho (gasta) · na mão: Fisgada
//   ↓ pesado      Afinar o Fio       enrola uma volta de fio na cruzeta: +90 de afinação, o fio encurta 90
//   ← pesado      Chicote de Fio     estala o fio à frente; em Pinça, chama o boneco às costas do rival
//   no ar         Boneco Cadente     joga o Lasca em diagonal · no palco: Travessia (desliza pelo fio até ele)
//   no ar ↓       Gangorra           ele desce, o boneco sobe
//   supremo       O Títere           CINE.mrnTitere
'use strict';

const MRN_THROW_V = 1300, MRN_THROW_F = 12;            // o arremesso: 12 quadros a 1300 u/s (260), saindo 50 à frente
const MRN_SLING_V = 1500, MRN_SLIDE_V = 900, MRN_RECALL_V = 1100;
const MRN_STRUM_V = [900, 1600];                       // a nota do Dedilhar: do Surdo ao No Limite
const MRN_X_LEN = 300, MRN_X_FINAL = 262, MRN_X_OPEN = 20, MRN_X_FINAL_DMG = 100;
const MRN_X_DANCE = [[80, 16], [98, 16], [116, 18], [134, 20], [152, 24]];
const MRN_X_YANK = [[196, 28], [214, 28]];

mrnFreeHit('throw', { dmg: 34, stun: 22, bstun: 12, kb: [300, -60], stop: 6, h: 'mid', fx: 'mrnTamanco', sfx: 'mrnTamanco', big: 1, dp: 'mrnDDive', dj: ['head'], dpad: 24 });
mrnFreeHit('drop', { dmg: 30, stun: 20, bstun: 11, kb: [260, -100], stop: 5, h: 'high', fx: 'mrnTamanco', sfx: 'mrnTamanco', dp: 'mrnDDive', dj: ['head'], dpad: 24 });
mrnFreeHit('shove', { dmg: 20, stun: 18, bstun: 10, kb: [280, 0], stop: 4, h: 'mid', fx: 'mrnToc', sfx: 'mrnToc', dp: 'mrnDHug', dj: ['hF', 'hB'], dpad: 20 });
mrnFreeHit('strum', { dmg: 28, stun: 20, bstun: 12, kb: [240, -60], stop: 5, h: 'mid', fx: 'mrnToc', sfx: 'mrnDedilha', both: true, dp: 'mrnDSpin', dj: ['hF', 'hB'], dpad: 22 });
mrnFreeHit('recall', { dmg: 24, stun: 24, bstun: 12, kb: [140, 0], stop: 5, h: 'mid', fx: 'mrnTamanco', sfx: 'mrnTamanco', both: true, dp: 'mrnDDive', dj: ['head', 'hip'], dpad: 24 });
mrnFreeHit('sling', { dmg: 30, stun: 24, bstun: 12, kb: [420, -160], stop: 6, h: 'mid', fx: 'mrnTamanco', sfx: 'mrnTamanco', big: 1, both: true, dp: 'mrnDStar', dj: ['hF', 'hB', 'fF'], dpad: 20 });
mrnFreeHit('call', { dmg: 26, stun: 20, bstun: 12, kb: [300, -60], stop: 6, h: 'mid', fx: 'mrnTamanco', sfx: 'mrnTamanco', big: 1, mrnHeavy: true, dp: 'mrnDHead', dj: ['head'], dpad: 24 });
mrnFreeHit('seesaw', { dmg: 30, stun: 30, bstun: 12, kb: [40, -820], akb: [40, -820], stop: 6, h: 'mid', fx: 'mrnToc', sfx: 'mrnGuizo', big: 1, dp: 'mrnDUp', dj: ['hF', 'hB'], dpad: 22 });

Object.assign(MRN_DEF.poses, mrnPoses({
  // Boneco Lançado: o braço recolhe atrás da cartola e arremessa por cima
  mrnThrowW: { hip: [-10, -84], ln: -10, hd: 2, hF: [-12, -44], hB: [20, 10], fF: [14, 0], fB: [-22, 0], pl: 44, pa: 170, aux: 4, glow: 0.5 },
  mrnThrow: { hip: [14, -76], ln: 20, hd: -4, hF: [60, -12], hB: [-22, 30], fF: [36, 0], fB: [-30, 0], glow: 0.8 },
  mrnThrowEnd: { hip: [8, -80], ln: 10, hd: -2, hF: [46, -30], hB: [-22, 28], fF: [28, 0], fB: [-24, 0] },
  // Troca de Lugar: a cruzeta gira no alto, o corpo vira no próprio eixo
  mrnSwapW: { hip: [-4, -84], ln: -6, hd: -6, hF: [10, -62], hB: [-24, 0], fF: [12, 0], fB: [-14, 0], glow: 0.5 },
  mrnSwap: { hip: [0, -90], ln: 0, hd: 0, hF: [24, -58], hB: [-26, -30], fF: [8, -10], fB: [-8, -4], glow: 1 },
  // Estilingue: deitado no ar, puxado pelo fio, os dois pés atrás
  mrnSling: { hip: [10, -66], ln: 62, hd: -26, hF: [60, -10], hB: [50, 4], fF: [-40, -30], fB: [-56, -18], glow: 1 },
  // Soltar o Boneco: pousa o Lasca no chão e sai num pulinho para trás
  mrnSetDown: { hip: [2, -64], ln: 26, hd: 6, hF: [46, 30], hB: [-20, 30], fF: [18, 0], fB: [-18, 0] },
  mrnHopBack: { hip: [-12, -88], ln: -14, hd: 6, hF: [40, -30], hB: [-22, 16], fF: [22, -18], fB: [-18, -26] },
  // Dedilhar: a mão de trás belisca o fio junto à cruzeta e solta
  mrnStrumW: { hip: [-6, -85], ln: -8, hd: -8, hF: [30, -48], hB: [34, -40], fF: [14, 0], fB: [-16, 0], glow: 0.4 },
  mrnStrum: { hip: [-8, -85], ln: -12, hd: -12, hF: [32, -50], hB: [-10, -30], fF: [14, 0], fB: [-18, 0], glow: 0.9 },
  // Reatar: ajoelha e dá o nó, de cabeça baixa (30 quadros exposto)
  mrnTie: { hip: [4, -52], ln: 30, hd: 24, hF: [36, 20], hB: [30, 30], fF: [26, 0], fB: [-30, 0] },
  mrnTieUp: { hip: [0, -84], ln: -4, hd: -8, hF: [26, -56], hB: [-20, 20], fF: [12, 0], fB: [-14, 0], glow: 0.8 },
  // Volta por Cima: o boneco vai da frente às costas num arco por cima da cartola
  mrnOverW: { hip: [-2, -80], ln: 8, hd: 2, hF: [40, 0], hB: [-18, 28], fF: [16, 0], fB: [-16, 0], pl: 70, pa: 50, aux: 9 },
  mrnOverA: { hip: [2, -86], ln: -2, hd: -6, hF: [42, -30], hB: [-20, 24], fF: [16, 0], fB: [-16, 0], pl: 100, pa: -24, aux: 9, glow: 0.6 },
  mrnOverB: { hip: [-2, -90], ln: -8, hd: -14, hF: [6, -63], hB: [-22, 18], fF: [14, 0], fB: [-16, 0], pl: 104, pa: -90, aux: 9, glow: 0.8 },
  mrnOverC: { hip: [-8, -86], ln: -18, hd: -8, hF: [-30, -44], hB: [20, 20], fF: [18, 0], fB: [-16, 0], pl: 100, pa: -160, aux: 9, glow: 0.8 },
  // Alçar (no palco): as duas mãos puxam a cruzeta para o alto
  mrnHoist: { hip: [-6, -90], ln: -12, hd: -18, hF: [16, -62], hB: [4, -60], fF: [14, 0], fB: [-16, 0], glow: 1 },
  // Recolher: gira o corpo e puxa o fio de braçada / Fisgada: lança o fio reto
  mrnReelW: { hip: [8, -80], ln: 16, hd: -4, hF: [58, -20], hB: [40, -10], fF: [26, 0], fB: [-22, 0] },
  mrnReel: { hip: [-12, -80], ln: -16, hd: 6, hF: [-14, -30], hB: [20, -20], fF: [22, 0], fB: [-26, 0], glow: 0.7 },
  // Afinar o Fio: a cruzeta dá uma volta no pulso (enrola), o cotovelo sai para a frente
  mrnWindW: { hip: [-4, -84], ln: -4, hd: -4, hF: [20, -54], hB: [10, -40], fF: [14, 0], fB: [-16, 0] },
  mrnWind: { hip: [8, -80], ln: 14, hd: -2, hF: [50, -24], hB: [-20, 20], fF: [26, 0], fB: [-20, 0], glow: 0.8 },
  // Chicote de Fio: o braço arma atrás e estala à frente
  mrnWhipW: { hip: [-12, -82], ln: -14, hd: 4, hF: [-30, -40], hB: [22, 6], fF: [16, 0], fB: [-24, 0] },
  mrnWhip: { hip: [14, -76], ln: 22, hd: -6, hF: [62, -8], hB: [-26, 26], fF: [36, 0], fB: [-30, 0], glow: 0.7 },
  // no ar: Boneco Cadente (arremesso para baixo) e Travessia (desliza pelo fio, os dois pés na frente)
  mrnCastW: { hip: [0, -92], ln: -16, hd: -6, hF: [-8, -60], hB: [-20, 6], fF: [16, -36], fB: [-8, -24], pl: 40, pa: -150, aux: 4 },
  mrnCast: { hip: [0, -88], ln: 26, hd: 2, hF: [50, 26], hB: [-26, 6], fF: [10, -40], fB: [-14, -22] },
  mrnSlide: { hip: [0, -84], ln: -30, hd: 12, hF: [-10, -62], hB: [-30, -50], fF: [76, -50], fB: [70, -34], glow: 0.6 },
  mrnPlunge: { hip: [0, -92], ln: -4, hd: 8, hF: [14, -62], hB: [-14, -40], fF: [6, 0], fB: [-6, -6] },
  // supremo: lança o fio reto; depois rege o rival como se regesse o boneco
  mrnXCastW: { hip: [-12, -84], ln: -14, hd: 0, hF: [-22, -50], hB: [24, 0], fF: [16, 0], fB: [-24, 0], glow: 1 },
  mrnXCast: { hip: [16, -76], ln: 22, hd: -6, hF: [62, -14], hB: [-28, 24], fF: [38, 0], fB: [-30, 0], glow: 1 },
  mrnXLift: { hip: [-4, -90], ln: -8, hd: -14, hF: [30, -58], hB: [-30, -30], fF: [14, 0], fB: [-16, 0], glow: 1 },
  mrnXDown: { hip: [2, -76], ln: 22, hd: 8, hF: [50, 14], hB: [-30, 20], fF: [22, 0], fB: [-18, 0], glow: 1 },
  mrnXTwirl: { hip: [-2, -88], ln: -2, hd: -6, hF: [16, -62], hB: [-28, 8], fF: [12, 0], fB: [-14, 0], glow: 1 },
  mrnXPush: { hip: [10, -80], ln: 18, hd: -4, hF: [62, -24], hB: [-30, 16], fF: [30, 0], fB: [-24, 0], glow: 1 },
  mrnXGive: { hip: [-4, -82], ln: 4, hd: 10, hF: [20, -30], hB: [-14, -50], fF: [14, 0], fB: [-16, 0] },
  mrnXSnip: { hip: [0, -86], ln: 6, hd: -2, hF: [40, -40], hB: [34, -30], fF: [16, 0], fB: [-16, 0] },
}));

// ---------- roteiros ----------
// leva o mestre até (tx, ty) neste quadro, compensando a gravidade
function mrnGoTo(F, tx, ty) {
  const lim = mrnLim();
  F.vx = (clamp(tx, -lim, lim) - F.x) / DT;
  F.vy = (Math.min(0, ty) - F.y) / DT - statsOf(F).gravity * F.grav * DT;
}
// Troca de Lugar. 1: troca simples (6 quadros); 2: Estilingue (Agudo; os dois se cruzam batendo e a afinação se gasta);
// 3: na mão (o boneco voa para trás do rival e os dois trocam)
function mrnSwapScript(M, F, O, f) {
  const mv = moveOf(F);
  let P = mrnDollOf(M, F);
  if (f === 1) {
    const T = mrnT(M, F, P);
    F.mrnVar = !P ? 3 : T >= MRN_T_AGUDO ? 2 : 1;
    if (F.mrnVar !== 2) F.hitMask |= 1;
    else {
      F.mrnSx = mrnBound(M, F, P.x); F.mrnSd = mrnLado(F.mrnSx, F.x, F.face); F.mrnSn = clamp(Math.ceil(Math.abs(F.mrnSx - F.x) / (MRN_SLING_V * DT)), 4, 19);
      mrnSpend(M, F, T);
    }
  }
  const v = F.mrnVar, t0 = v === 3 ? 14 : 4;
  if (v === 3 && f === 4) {
    const s = mrnLado(O.x, F.x, F.face);
    P = mrnSpawn(M, F, O, F.x + F.face * MRN_HAND[0], F.y + MRN_HAND[1], 'stand');
    mrnFly(P, clamp(O.x + s * 84, F.x - MRN_LEN, F.x + MRN_LEN), 0, 10, { arc: 70, pose: 'mrnDDive' });
    emit(M, 'mrnLanca', F, { px: P.x, py: P.y });
  }
  if (!P) return;
  if (v === 2) {
    if (f === 4) { mrnFly(P, F.x, 0, F.mrnSn, { arc: 0, pose: 'mrnDStar', hit: 'sling' }); emit(M, 'mrnEstilingue', F, { x0: F.x, x1: F.mrnSx }); }
    if (f >= 4 && f < 4 + F.mrnSn) { const left = (F.mrnSx - F.x) * F.mrnSd; F.vx = F.mrnSd * Math.min(MRN_SLING_V, Math.max(0, left) / DT); F.noPush = 1; }
    else if (f >= 4 + F.mrnSn) { F.vx = 0; F.hitMask |= 1; if (f === 6 + F.mrnSn) F.mf = Math.max(F.mf, mv.total - 9); }
    return;
  }
  if (f === t0) {
    F.mrnSx = mrnBound(M, F, P.x); F.mrnS0 = F.x;
    P.fl = null; P.stun = 0;
    mrnFly(P, F.x, 0, 6, { arc: 46, pose: 'mrnDStar', ease: 'io' });
    emit(M, 'mrnTroca', F, { x0: F.x, x1: F.mrnSx });
  }
  if (f >= t0 && f < t0 + 6) { mrnGoTo(F, lerp(F.mrnS0, F.mrnSx, Ease.io((f - t0 + 1) / 6)), 0); F.vy = 0; F.noPush = 1; }
  if (f === t0 + 6) { F.vx = 0; F.face = mrnLado(O.x, F.x, F.face); }
  if (f === t0 + 8) F.mf = Math.max(F.mf, mv.total - 8);
}
// ↓ especial. 4: Reatar (cortado); 5: Dedilhar (no palco); 6: Soltar (na mão)
function mrnDropScript(M, F, O, f) {
  const P = mrnDollOf(M, F);
  if (f === 1) F.mrnVar = F.mrnCut ? 4 : P ? 5 : 6;
  const v = F.mrnVar;
  if (v === 4) { if (f === 29 && P && F.mrnCut) mrnMend(M, F, P, 'reata'); return; }
  if (v === 5) {
    if (f !== 6 || !P) return;
    const T = mrnT(M, F, P), n = Math.max(2, Math.ceil(Math.abs(P.x - F.x) / (lerp(MRN_STRUM_V[0], MRN_STRUM_V[1], T / 100) * DT)));
    P.jobs.push({ t: n, n: 4, k: 'strum', tag: 0, note: 1 });
    emit(M, 'mrnDedilha', F, { px: P.x, py: P.y, n });
    return;
  }
  if (f === 2) {
    const Q = mrnSpawn(M, F, O, F.x + F.face * 30, 0, 'stand');
    Q.jobs.push({ t: 2, n: 4, k: 'shove', tag: 0, note: 1 });
    F.vy = -300;
    emit(M, 'mrnPlanta', F, { px: Q.x });
  }
  if (f >= 2 && f <= 10) F.inv = Math.max(F.inv, 1);
  if (f >= 2 && f <= 11) F.vx = -F.face * 1200; else if (f === 12) F.vx = 0;
}
// Volta por Cima na mão é invulnerável de 1 a 5; no palco (Alçar) o mestre só puxa
function mrnOverScript(M, F, O, f) { if (!F.mrnRem && f <= 5) F.inv = Math.max(F.inv, 1); }
function mrnRecallScript(M, F, O, f) {
  if (f !== 8) return;
  const P = mrnDollOf(M, F);
  if (!P) return;
  const T = mrnT(M, F, P), n = clamp(Math.ceil(Math.abs(P.x - F.x) / (MRN_RECALL_V * DT)), 4, 26);
  P.jobs = []; P.stun = 0;
  mrnFly(P, F.x, F.y, n, { to: 'hand', pose: 'mrnDDive', hit: 'recall', dmg: 24 + Math.round(T * 0.2), carry: 8 });
  mrnSpend(M, F, T);
  emit(M, 'mrnRecolhe', F, { px: P.x, py: P.y, n });
}
function mrnWindScript(M, F, O, f) {
  if (f !== 12) return;
  F.mrnWind = Math.min(MRN_WIND_MAX, (F.mrnWind || 0) + MRN_WIND_STEP);
  emit(M, 'mrnAfina', F, { wind: F.mrnWind });
}
// Chicote de Fio: com o rival no meio, o estalo chama o boneco às costas dele
function mrnWhipScript(M, F, O, f) {
  if (f !== 16) return;
  const P = mrnDollOf(M, F);
  if (!P || P.mode === 'heap' || mrnBusy(P) || !mrnPinch(F, P, O)) return;
  P.jobs.push({ go: 1, t: 0, to: 'behind', gap: 50, n: 5, arc: 40, pose: 'mrnDDive', tag: 0 }, { t: 6, n: 4, k: 'call', tag: 0, note: 1 });
  emit(M, 'mrnChamada', F, { px: P.x, py: P.y });
}
// Boneco Cadente (na mão: o boneco desce em diagonal e fica) e Travessia (no palco: o mestre desliza pelo fio até ele)
function mrnCastScript(M, F, O, f) {
  const P = mrnDollOf(M, F);
  if (!F.mrnRem) {
    if (f !== 6 || P) return;
    const Q = mrnSpawn(M, F, O, F.x + F.face * 30, F.y - 80, 'stand'), h = Math.max(80, -Q.y);
    mrnFly(Q, Q.x + F.face * h, 0, Math.max(4, Math.ceil(h * 1.414 / (MRN_THROW_V * DT))), { pose: 'mrnDDive', hit: 'drop', bounce: 40 });
    emit(M, 'mrnLanca', F, { px: Q.x, py: Q.y });
    return;
  }
  if (f < 6 || !P) return;
  const tx = mrnBound(M, F, P.x - F.face * 30), dx = tx - F.x, dy = Math.min(0, P.y) - F.y, d = Math.hypot(dx, dy), step = MRN_SLIDE_V * DT;
  if (d < step) { mrnGoTo(F, tx, 0); return; }
  mrnGoTo(F, F.x + dx / d * step, F.y + dy / d * step);
}
// Gangorra: ele desce, o boneco sobe à altura de onde ele estava
function mrnSeesawScript(M, F, O, f) {
  if (f === 1) F.mrnJy = F.y;
  if (f !== 6) return;
  const P = mrnDollOf(M, F);
  if (!P || P.mode === 'heap' || mrnBusy(P)) return;
  P.jobs.push({ go: 1, t: 0, to: 'up', y: Math.min(-80, F.mrnJy), n: 7, pose: 'mrnDUp', hit: 'seesaw', ease: 'l', tag: 0 });
  emit(M, 'mrnGangorra', F, { px: P.x, py: F.mrnJy });
}

Object.assign(MOVES.puppeteer, {
  SN: {
    name: 'Boneco Lançado', s: 11, a: 6, r: 16, special: true, mrnDoll: true,
    desc: 'Arremessa o Lasca; onde o voo acaba, ele fica de pé. No palco, ele salta de cabeça.',
    anim: [[0, 'ready'], [6, { p: 'mrnThrowW', gh: 0.3 }, 'o'], [9, { p: 'mrnThrowW', hip: [-14, -84] }], [11, { p: 'mrnThrow', gh: 0.8 }, 'snap'], [17, 'mrnThrow'], [24, 'mrnThrowEnd', 'o'], [33, 'ready', 'sine']],
    vel: [[0, 0], [9, 0], [11, 260], [14, 0]],
    // no palco, a Cabeçada: o Lasca salta 160 para o rival (é como ele muda de lugar)
    hits: [{ f: 11, n: 6, box: [40, -120, 90, 90], dmg: 30, stun: 22, bstun: 12, kb: [420, -80], stop: 7, h: 'mid', fx: 'mrnTamanco', sfx: 'mrnTamanco', big: 1, mrnHeavy: true, stage: true, dp: 'mrnDHead', dj: ['head'], dpad: 24 }],
    mrnGo: [{ f: 5, to: 'foe', max: 160, gap: 30, n: 6, arc: 44, pose: 'mrnDDive' }],
    script(M, F, O, f) {
      if (f !== 11 || F.mrnRem || mrnDollOf(M, F)) return;
      const P = mrnSpawn(M, F, O, F.x + F.face * 50, F.y - 110, 'stand');
      mrnFly(P, P.x + F.face * MRN_THROW_V * DT * MRN_THROW_F, 0, MRN_THROW_F, { arc: 16, pose: 'mrnDDive', hit: 'throw', bounce: 50 });
      emit(M, 'mrnLanca', F, { px: P.x, py: P.y });
    },
    ev: [[6, 'mrnPuxao'], [11, 'mrnPulso']],
    cancel: ['X'], cw: [11, 24],
  },
  SF: {
    name: 'Troca de Lugar', s: 4, a: 20, r: 12, special: true, cd: 50, mrnThread: true, inv: [4, 10],
    desc: 'Os dois corpos trocam de lugar pelo fio. Em Agudo vira Estilingue: os dois se cruzam batendo.',
    anim: [[0, 'ready'], [3, { p: 'mrnSwapW', gh: 0.3 }, 'o'], [5, { p: 'mrnSwap', turn: 0.5, gh: 1 }, 'snap'], [9, { p: 'mrnSwap', turn: 1.5, gh: 1 }, 'l'], [12, { p: 'mrnSwap', turn: 2, gh: 0.5 }, 'o'],
      [24, { p: 'mrnSwap', turn: 2, gh: 0.3 }], [29, { p: 'mrnThrowEnd', turn: 2, gh: 0 }, 'o'], [36, { p: 'ready', turn: 2 }, 'sine']],
    // só no Estilingue: o corpo do mestre atravessa batendo
    hits: [{ f: 4, n: 20, box: [-30, -150, 100, 150], dmg: 40, stun: 26, bstun: 14, kb: [700, -200], wb: true, stop: 7, h: 'mid', fx: 'mrnSapato', sfx: 'mrnEstilingue', big: 1, rem: true }],
    script: mrnSwapScript,
    ev: [[3, 'mrnGiro']],
    cancel: ['X'], cw: [10, 30],
  },
  SD: {
    name: 'Soltar o Boneco', s: 6, a: 6, r: 18, special: true, mrnThread: true,
    desc: 'Deixa o Lasca no chão e recua. No palco, dedilha o fio. Cortado, reata.',
    anim: [[0, 'ready'], [3, { p: 'mrnSetDown', gh: 0.2 }, 'o'], [6, { p: 'mrnHopBack', gh: 0.6 }, 'snap'], [12, { p: 'mrnHopBack', gh: 0.3 }], [20, 'mrnRege', 'o'], [30, 'ready', 'sine']],
    hits: [],
    script: mrnDropScript,
    cancel: ['X'], cw: [8, 24], whiffCancel: false,
  },
  SU: {
    name: 'Volta por Cima', s: 5, a: 16, r: 16, special: true, mrnDoll: true, lateHits: 14,
    desc: 'Gira o boneco por cima da cabeça. No palco, alça o boneco para o alto.',
    anim: [[0, 'ready'], [3, { p: 'mrnOverW', gh: 0.3 }, 'o'], [5, { p: 'mrnOverA', gh: 0.9 }, 'snap'], [10, { p: 'mrnOverB', gh: 0.9 }, 'l'], [15, { p: 'mrnOverC', gh: 0.9 }, 'l'], [19, { p: 'mrnOverC', gh: 0.4 }],
      [28, { p: 'mrnTocEnd', gh: 0 }, 'o'], [37, 'ready', 'sine']],
    hits: [
      { f: 5, n: 3, seg: MRN_LINE, pad: 24, dmg: 22, stun: 26, bstun: 12, kb: [60, -340], akb: [60, -420], stop: 4, h: 'mid', fx: 'mrnToc', sfx: 'mrnToc', hand: true },
      { f: 10, n: 3, seg: MRN_LINE, pad: 26, dmg: 20, stun: 26, bstun: 12, kb: [0, -460], akb: [0, -500], stop: 4, h: 'high', fx: 'mrnToc', sfx: 'mrnGuizo', hand: true },
      { f: 15, n: 4, seg: MRN_LINE, pad: 26, dmg: 30, stun: 30, bstun: 14, kb: [280, -520], akb: [280, -560], stop: 7, h: 'mid', fx: 'mrnTamanco', sfx: 'mrnTamanco', big: 1, hand: true },
      // no palco, Alçar: sobe 280 lançando, pende 20 quadros e cai de tamancos
      { f: 5, n: 6, box: [30, -260, 90, 240], dmg: 44, stun: 34, bstun: 14, kb: [40, -900], akb: [40, -900], stop: 7, h: 'mid', fx: 'mrnTamanco', sfx: 'mrnGuizo', big: 1, jp: 0, mrnHeavy: true, stage: true, dp: 'mrnDUp', dj: ['hF', 'hB', 'head'], dpad: 22 },
      { f: 31, n: 4, box: [30, -120, 90, 110], dmg: 24, stun: 22, bstun: 12, kb: [220, -200], akb: [160, 700], gb: true, stop: 6, h: 'high', fx: 'mrnTamanco', sfx: 'mrnTamanco', stage: true, dp: 'mrnDDrop', dj: ['fF', 'fB'], dpad: 22 },
    ],
    mrnGo: [{ f: 5, to: 'up', y: -280, n: 6, pose: 'mrnDUp', ease: 'o' }, { f: 31, to: 'down', y: 0, n: 4, pose: 'mrnDDrop', ease: 'i2' }],
    script: mrnOverScript,
    ev: [[5, 'mrnArcoFx']],
    cancel: ['X'], cw: [8, 30],
  },
  SB: {
    name: 'Recolher', s: 8, a: 8, r: 16, special: true, mrnThread: true,
    desc: 'Puxa o Lasca de volta rente ao chão; ele empurra na frente quem estiver no caminho.',
    anim: [[0, 'ready'], [5, { p: 'mrnReelW', gh: 0.3 }, 'o'], [8, { p: 'mrnReel', gh: 0.8 }, 'snap'], [16, { p: 'mrnReel', hF: [-20, -36] }, 'sine'], [24, 'mrnTocEnd', 'o'], [32, 'ready', 'sine']],
    // na mão, a Fisgada: o fio sai 260 e puxa
    hits: [{ f: 8, n: 5, box: [40, -150, 240, 70], dmg: 22, stun: 24, bstun: 12, kb: [0, 0], pullTo: 100, stop: 5, h: 'mid', fx: 'mrnFio', sfx: 'mrnEstalo', hand: true }],
    script: mrnRecallScript,
    ev: [[8, 'mrnFisgaFx']],
    cancel: ['X'], cw: [8, 24],
  },
  HD: {
    name: 'Afinar o Fio', s: 12, a: 3, r: 13, cd: 40,
    desc: 'Enrola uma volta de fio na cruzeta: a nota sobe, o fio encurta.',
    anim: [[0, 'ready'], [5, { p: 'mrnWindW', gh: 0.2 }, 'o'], [9, { p: 'mrnWindW', hF: [28, -58], hd: -8 }, 'sine'], [12, { p: 'mrnWind', gh: 0.6 }, 'snap'], [15, 'mrnWind'], [21, 'mrnTocEnd', 'o'], [28, 'ready', 'sine']],
    vel: [[0, 0], [9, 0], [12, 220], [14, 0]],
    hits: [{ f: 12, n: 3, seg: ['eF', 'hF'], pad: 24, dmg: 30, stun: 20, bstun: 12, kb: [260, 0], stop: 5, h: 'mid', fx: 'mrnToc', sfx: 'mrnToc' }],
    script: mrnWindScript,
    ev: [[5, 'mrnEnrola']],
    cancel: ['S', 'X'], cw: [12, 22],
  },
  HB: {
    name: 'Chicote de Fio', s: 16, a: 4, r: 18,
    desc: 'Estala o fio à frente. Com o rival no meio, o estalo chama o boneco às costas dele.',
    anim: [[0, 'ready'], [8, { p: 'mrnWhipW', gh: 0.2 }, 'o'], [13, { p: 'mrnWhipW', hip: [-16, -82] }], [16, { p: 'mrnWhip', gh: 0.9 }, 'snap'], [20, 'mrnWhip'], [29, 'mrnThrowEnd', 'o'], [38, 'ready', 'sine']],
    vel: [[0, 0], [13, 0], [16, 240], [19, 0]],
    hits: [{ f: 16, n: 4, box: [30, -150, 200, 70], dmg: 40, stun: 22, bstun: 13, kb: [260, 0], stop: 6, h: 'mid', fx: 'mrnFio', sfx: 'mrnEstalo', chip: 2 }],
    script: mrnWhipScript,
    ev: [[16, 'mrnChicoteFx']],
    cancel: ['S', 'X'], cw: [16, 28],
  },
  // ---------- no ar ----------
  JS: {
    name: 'Boneco Cadente', s: 6, a: 32, r: 10, air: true, special: true, landEnds: true, landLag: 8, mrnDoll: true,
    desc: 'Do alto, joga o Lasca em diagonal; ele fica onde cair. No palco, o mestre desliza pelo fio até ele.',
    anim: [[0, 'mrnFall'], [3, { p: 'mrnCastW', gh: 0.2 }, 'o'], [6, { p: 'mrnCast', gh: 0.7 }, 'snap'], [12, 'mrnCast'], [24, 'mrnFall', 'sine'], [48, 'mrnFall']],
    // Travessia: os dois pés na frente, só com o boneco no palco
    hits: [{ f: 6, n: 32, box: [10, -110, 110, 120], dmg: 34, stun: 22, bstun: 13, kb: [280, -200], akb: [260, 600], stop: 6, h: 'high', fx: 'mrnSapato', sfx: 'mrnSapato', big: 1, rem: true }],
    script: mrnCastScript,
    ev: [[6, 'mrnPulso']],
  },
  JSD: {
    name: 'Gangorra', s: 6, a: 16, r: 10, air: true, special: true, landEnds: true, landLag: 8, mrnThread: true,
    desc: 'Ele desce, o boneco sobe.',
    anim: [[0, 'mrnFall'], [4, { p: 'mrnHammerW', pl: 0, aux: 0, gh: 0.2 }, 'o'], [6, { p: 'mrnPlunge', gh: 0.9 }, 'snap'], [22, { p: 'mrnPlunge', gh: 0.5 }], [32, 'mrnFall', 'sine']],
    impulse: [[6, 1300, 0]],
    hits: [
      { f: 6, n: 16, seg: [MRN_LEG, MRN_HEEL], pad: 22, dmg: 28, stun: 22, bstun: 13, kb: [200, -200], akb: [160, 700], gb: true, stop: 6, h: 'high', fx: 'mrnSapato', sfx: 'mrnSapato', big: 1, rem: true },
      // na mão: o pisão com o boneco embaixo dele
      { f: 6, n: 16, box: [-40, -60, 100, 130], dmg: 32, stun: 22, bstun: 13, kb: [220, -240], akb: [160, 700], gb: true, stop: 7, h: 'high', fx: 'mrnTamanco', sfx: 'mrnTamanco', big: 1, hand: true },
    ],
    script: mrnSeesawScript,
    onLand(M, F) { emit(M, 'mvfx', F, { name: 'mrnPoeira', o: {}, mv: 'JSD' }); },
  },
  // ---------- supremo ----------
  X: {
    name: 'O Títere', super: true, special: true, freeze: 20,
    desc: 'Os fios trocam de dono: quem dança agora é o rival.',
    s: 16, a: 6, r: 26,
    anim: [[0, 'ready'], [6, { p: 'mrnXCastW', gh: 0.4 }, 'o'], [13, { p: 'mrnXCastW', hip: [-16, -84] }], [16, { p: 'mrnXCast', gh: 1 }, 'snap'], [22, 'mrnXCast'], [36, 'mrnThrowEnd', 'o'], [48, 'ready', 'sine']],
    vel: [[0, 0], [13, 0], [16, 300], [20, 0]],
    hits: [{ f: 16, n: 6, box: [30, -150, 320, 70], dmg: MRN_X_OPEN, stun: 40, bstun: 24, kb: [60, -120], stop: 10, h: 'mid', fx: 'mrnFio', sfx: 'mrnEstalo', chip: 20, g: 60, big: 2, cine: 'mrnTitere' }],
    ev: [[2, 'mrnXCall'], [16, 'mrnChicoteFx']],
  },
});

// ---------- cinemática do supremo: O Títere ----------
MRN_DEF.anims['cine.mrnTitere'] = {
  k: [
    [0, { p: 'mrnXCast', glow: 1 }], [20, 'mrnXLift', 'o'], [50, { p: 'mrnXLift', hd: -20 }, 'sine'],
    // rege as cinco figuras: reverência, pirueta, soco, espacate e marcha
    [72, 'mrnXLift'], [80, 'mrnXDown', 'snap'], [90, 'mrnXLift', 'o'], [98, 'mrnXTwirl', 'snap'], [108, 'mrnXLift', 'o'], [116, { p: 'mrnXPush', hF: [20, -30] }, 'snap'],
    [126, 'mrnXLift', 'o'], [134, { p: 'mrnXDown', hip: [0, -66] }, 'snap'], [144, 'mrnXLift', 'o'], [152, 'mrnXPush', 'snap'], [166, 'mrnXLift', 'o'],
    // passa a cruzeta pequena ao Lasca, que subiu no ombro
    [180, 'mrnXGive', 'o'], [196, { p: 'mrnXGive', hd: 16 }, 'sine'], [214, { p: 'mrnXGive', hd: 6 }, 'sine'],
    // a tesoura: corta os fios um a um
    [238, 'mrnXSnip', 'o'], [243, { p: 'mrnXSnip', hB: [44, -34] }, 'snap'], [248, { p: 'mrnXSnip', hB: [34, -30] }, 'snap'], [253, { p: 'mrnXSnip', hB: [44, -34] }, 'snap'], [258, { p: 'mrnXSnip', hB: [34, -30] }, 'snap'],
    [MRN_X_FINAL, { p: 'mrnXSnip', hB: [46, -36] }, 'snap'], [276, 'mrnBow', 'o'], [MRN_X_LEN, 'ready', 'sine'],
  ],
  blend: 2,
};

CINE.mrnTitere = {
  len: MRN_X_LEN, aAnim: 'cine.mrnTitere',
  vAnim: [[0, 'cineHit'], [50, 'mrnStrung'], [76, 'mrnDanceBow'], [94, 'mrnDanceSpin'], [112, 'mrnDancePunch'], [130, 'mrnDanceSplit'], [148, 'mrnDanceMarch'], [170, 'mrnStrung'],
    [190, 'mrnYanked'], [208, 'mrnYanked'], [224, 'mrnStrung'], [240, 'mrnUnstrung']],
  setup(M, A, D) {
    mrnInit(M, A);
    const f = A.face, lim = mrnLim() - 40;
    const vx = clamp(D.x, -lim + 260, lim - 260), mx = clamp(vx - f * 230, -lim, lim);
    emit(M, 'mrnXSetup', A, { target: D.slot, cx: (vx + mx) / 2, vx, mx, side: f, bonus: A.mrnXBonus || 0 });
    return {
      a: [[0, A.x, 0], [20, mx, 0, 'o'], [MRN_X_LEN, mx, 0]],
      v: [[0, D.x, D.y], [20, vx, 0, 'o'], [50, vx, 0], [62, vx, -34, 'o'], [148, vx, -34], [160, vx + f * 110, -34, 'i2'], [170, vx, -34, 'o'],
        [190, vx - f * 80, -170, 'o'], [196, vx - f * 110, 0, 'i2'], [208, vx + f * 80, -170, 'o'], [214, vx + f * 110, 0, 'i2'], [228, vx, -40, 'o'], [MRN_X_FINAL - 1, vx, -40]],
    };
  },
  events: [
    [20, 'mrnXPano'], [50, 'mrnXAta'],
    ...MRN_X_DANCE.map(([f]) => [f - 4, 'mrnXDanca']),
    ...MRN_X_DANCE.map(([f, dmg]) => [f, 'dmg', { dmg, fx: 'mrnToc', sfx: 'mrnXDanca', big: 1 }]),
    [180, 'mrnXLasca'],
    ...MRN_X_YANK.map(([f]) => [f - 6, 'mrnXPuxa']),
    ...MRN_X_YANK.map(([f, dmg]) => [f, 'dmg', { dmg, fx: 'mrnTamanco', sfx: 'mrnXPuxa', big: 1 }]),
    [240, 'mrnXTesoura'], [245, 'mrnXCorte'], [250, 'mrnXCorte'], [255, 'mrnXCorte'], [260, 'mrnXCorte'], [280, 'mrnXFim'],
  ],
  // o bônus da afinação (guardado no acerto de abertura, antes de o motor apagar o boneco) é pago aqui; no fim, boneco na
  // mão, nada enrolado e nada solto
  step(M, A, D, f) {
    if (f === 240 && A.mrnXBonus > 0 && D.hp > 1) {
      const b = Math.min(A.mrnXBonus, D.hp - 1);
      D.hp -= b; D.comboDmg += b;
      emit(M, 'mrnXBonus', A, { target: D.slot, dmg: b, px: D.x, py: D.y - 120 });
    }
    if (f === MRN_X_LEN - 2) { A.mrnWind = 0; A.mrnLoose = 0; A.mrnXBonus = 0; A.mrnCut = 0; A.mrnLimT = 0; A.mrnRem = 0; }
  },
  final: { f: MRN_X_FINAL, hit: { dmg: MRN_X_FINAL_DMG, stun: 44, kb: [160, 700], akb: [160, 900], gb: true, stop: 18, h: 'high', fx: 'mrnXHit', sfx: 'mrnXCorta', big: 2 } },
  cam: [[0, 'mid', 1.05], [20, 'mid', 0.92], [50, 'victim', 1.15], [76, 'mid', 0.95], [170, 'mid', 0.9], [182, 'attacker', 1.5], [192, 'mid', 0.84], [228, 'victim', 1.1], [MRN_X_FINAL, 'victim', 1.3], [276, 'mid', 0.9], [MRN_X_LEN, 'mid', 1.0]],
};

// ---------- IA ----------
// Dois corpos pedem dois jeitos de atacar, e o plano comum da CPU só conhece um (ele mede o alcance pela pose do
// mestre). Então: com o boneco NA MÃO ela luta como um lutador de pressão (plano `rush`, o alcance do boneco esticado,
// 150) e o lança de longe; com o boneco NO PALCO o plano é de zoneador, o plano comum não ataca de perto (holdAttack) e
// quem decide é este gancho. Ordem das prioridades (medida no equilíbrio, out/porte45/puppeteer/equilibrio.mjs):
//  1. barra cheia e fio inteiro: o supremo (o gancho vem antes do plano comum; sem isto a barra ficava cheia à toa);
//  2. o rival atacando ao alcance do MESTRE: cala e deixa a defesa do plano comum agir (reger aí é apanhar de graça);
//  3. cortado: vai ao boneco se o caminho está livre, reata de longe, chuta de perto;
//  4. na mão: arremessa de meia distância, troca de lugar às vezes, larga o boneco no caminho de quem chega;
//  5. no palco com o rival perto do mestre: nada de reger devagar — Descarga só se já estiver Agudo e com o boneco ao
//     lado do rival; No Limite ou arrastado: Estilingue ou Recolher; colado: chutes;
//  6. no palco com o rival longe do mestre: o boneco trabalha (combos de longe, Descarga em Agudo, o Dedilhar), anda
//     ou salta até o rival, afina o fio, afrouxa No Limite e recolhe quando ficou longe da luta.
// chances por quadro do boneco no palco com o rival longe do mestre (medidas no equilíbrio: a Descarga tem de aparecer em
// mais da metade das partidas dos níveis 4 e 8, critério B5 da ficha)
const MRN_AI_P = { wind: 0.06, jump: 0.5, strike: 0.6, call: 0.35, pinWind: 0.15, tune: 0.25, handWind: 0.1, nearJump: 0.4 };
const MRN_AI_DOLL = 80, MRN_AI_KICK = 128, MRN_AI_NEAR = 190, MRN_AI_THREAT = 60;
const MRN_AI_REMOTE = [['L1', 'L2', 'LC'], ['LD', 'LD2', 'LCD'], ['LU', 'LU2', 'LCU'], ['LF', 'LF2', 'LCF'], ['L1', 'L2', 'H'], ['LB', 'LB2', 'LCB']];
const MRN_AI_KICKS = [['K', 'K2', 'KC'], ['KD', 'KD2', 'KCD'], ['KF', 'KF2', 'KCF'], ['KU', 'KU2', 'KCU'], ['KB', 'KB2', 'KCB']];
const MRN_AI_CUT = [['K', 'K2'], ['KD', 'KD2'], ['KF', 'KF2'], ['KB']];
// o plano comum segura o ataque quando o golpe de mão não chegaria: boneco no palco (ou caído), ou rival fora do
// alcance do boneco esticado
function mrnAiHold(AI, M, F, O) {
  if (F.mrnRound !== M.round) return false;
  return !!mrnDollOf(M, F) || !!F.mrnCut || Math.abs(O.x - F.x) > 170;
}
// o plano do neutro muda com o boneco: na mão, pressão; no palco ou cortado, zoneador. AI_DATA é lido pelo aiNeutral
// na mesma chamada do aiInput, logo depois deste gancho (que roda sempre antes dele), então a troca vale só para quem
// está decidindo agora — no espelho cada slot escreve o seu antes de ler
function mrnAiPlan(M, F) {
  const D = AI_DATA.puppeteer, hand = F.mrnRound === M.round && !F.mrnCut && !mrnDollOf(M, F);
  if (!D) return;
  D.plan = hand ? 'rush' : 'zoner'; D.keep = hand ? 260 : 340;
}
// 1. supremo: o mesmo critério do plano comum (com o cérebro nos níveis 5 a 9)
function mrnAiSuper(AI, M, F, O, dist) {
  if (F.meter < 100 || F.mrnCut) return false;
  const C = charOf(F), cfg = AI.cfg;
  if (cfg.iq) return aiSmartSuper(AI, F, O, C, dist, AI.seen[Math.max(0, AI.seen.length - 1 - Math.max(0, cfg.react))] || O);
  const good = oppRecovering(O) || (dist < moveReach(C, 'X') * 0.8 && aiRand(AI) < 0.05);
  return good && aiRand(AI) < cfg.superUse * 0.5;
}
function mrnAiCut(AI, M, F, O, dist, P, R, walk, route) {
  if (!P) return undefined;
  const blocked = sgn(O.x - F.x) === sgn(P.x - F.x) && dist < Math.abs(P.x - F.x);
  if (dist < MRN_AI_KICK && R() < 0.2) return route(MRN_AI_CUT);
  if (!blocked && R() < 0.6) return walk(P.x > F.x ? IN.RIGHT : IN.LEFT, 8);
  if (dist > 220 && R() < 0.2) return aiPress(AI, F, 'SD');
  return undefined;
}
function mrnAiHand(AI, M, F, O, dist, R) {
  if (O.y < -90 && O.vy < 300 && dist < 190 && R() < 0.12) return aiPress(AI, F, 'SU');
  // de longe, uma volta de fio antes de arremessar: o boneco já cai mais afinado
  if (dist > 300 && O.st !== 'attack' && !(F.cd.HD > 0) && F.mrnWind < MRN_WIND_STEP && R() < MRN_AI_P.handWind) return aiPress(AI, F, 'HD');
  if (dist > 230 && dist < 430 && R() < 0.12) return aiPress(AI, F, 'SN');
  if (dist > 150 && dist < 300 && !(F.cd.SF > 0) && R() < 0.012) return aiPress(AI, F, 'SF');
  if (dist > 70 && dist < 170 && R() < 0.03) return aiPress(AI, F, 'SD');
  return undefined;
}
// 5. o rival perto do mestre
function mrnAiNear(AI, M, F, O, dist, s, R, route) {
  if (s.agudo && s.dO < MRN_AI_DOLL && s.low && R() < 0.6) return aiPress(AI, F, ['H', 'HU', 'HF'][Math.floor(R() * 3) % 3]);
  // em Pinça aguda o boneco salta de cabeça nas costas de quem veio atrás do mestre
  if (s.agudo && s.pin && s.low && s.dO < 170 && R() < MRN_AI_P.nearJump) return aiPress(AI, F, 'HF');
  if ((s.T >= 96 || s.P.mode === 'drag') && R() < 0.2) return aiPress(AI, F, !(F.cd.SF > 0) && s.agudo ? 'SF' : 'SB');
  if (dist < MRN_AI_KICK && R() < 0.35) return route(MRN_AI_KICKS);
  if (R() < 0.05) return aiPress(AI, F, !s.pin && !(F.cd.SF > 0) && R() < 0.5 ? 'SF' : 'SB');
  return undefined;
}
// 6. o rival longe do mestre: o boneco trabalha. Primeiro a nota: com folga, enrola o fio (o boneco fica Agudo mais de
// perto); em Agudo, o golpe pesado do boneco é Descarga — salta até o rival (Cabeça de Pau, Cabeçada) ou bate onde
// está
function mrnAiFar(AI, M, F, O, dist, s, R, walk, route) {
  const { T, pin, agudo, dO, low, P } = s, back = backBit(F);
  if (dist > 220 && O.st !== 'attack' && !(F.cd.HD > 0) && F.mrnWind < MRN_WIND_MAX && T < 96 - MRN_WIND_STEP / 2.8 && R() < MRN_AI_P.wind) return aiPress(AI, F, 'HD');
  if (agudo && low) {
    if (dO >= MRN_AI_DOLL && dO < 230 && R() < MRN_AI_P.jump) return aiPress(AI, F, dO < 170 ? 'HF' : 'SN');
    if (dO < MRN_AI_DOLL && R() < MRN_AI_P.strike) return aiPress(AI, F, ['H', 'HU', 'HF'][Math.floor(R() * 3) % 3]);
    // em Pinça e longe do boneco: o estalo chama o boneco às costas do rival
    if (pin && dO >= 230 && dist < 420 && R() < MRN_AI_P.call) return aiPress(AI, F, 'HB');
  }
  if (dO < MRN_AI_DOLL && low) {
    if (agudo && R() < (pin ? 0.5 : 0.3)) return aiPress(AI, F, R() < 0.6 ? 'H' : 'HU');
    if (R() < 0.3) return route(MRN_AI_REMOTE);
    if (R() < 0.05) return aiPress(AI, F, 'SD');
  } else if (dO < 210 && low) {
    if (R() < 0.16) return aiPress(AI, F, dO < 130 ? (R() < 0.65 ? 'LF' : 'HF') : R() < 0.5 ? 'HF' : 'SN');
  } else if (!low && dO < 90 && R() < 0.14) return aiPress(AI, F, 'SU');
  // No Limite sem ter em quem descarregar: afrouxa um passo (45 quadros ali cortam o fio)
  if (T >= 96) return walk(P.x > F.x ? IN.RIGHT : IN.LEFT, 6);
  if (pin && !agudo) {
    if (dist > 200 && !(F.cd.HD > 0) && F.mrnWind < MRN_WIND_MAX && R() < MRN_AI_P.pinWind) return aiPress(AI, F, 'HD');
    if (R() < MRN_AI_P.tune) return walk(back, 10);
    if (dist < 230 && R() < 0.03) return aiPress(AI, F, 'HB');
  }
  // o boneco ficou longe da luta: recolhe para lançar de novo
  if (!pin && dO > 240 && R() < 0.06) return aiPress(AI, F, 'SB');
  return undefined;
}
function mrnAiHook(AI, M, F, O, dist) {
  mrnAiPlan(M, F);
  if (F.mrnRound !== M.round || !aiFree(F)) return undefined;
  if (mrnAiSuper(AI, M, F, O, dist)) return IN.SUPER;
  // o rival atacando ao alcance do mestre: a defesa do plano comum cuida
  if (O.st === 'attack' && O.mv && dist < moveReach(charOf(O), O.mv) + MRN_AI_THREAT) return undefined;
  const R = () => aiRand(AI), P = mrnDollOf(M, F);
  const walk = (bits, n) => { AI.plan = [{ bits, n }]; return bits; };
  const route = list => aiStartCombo(AI, M, F, O, list[Math.floor(R() * list.length) % list.length]);
  if (F.mrnCut) return mrnAiCut(AI, M, F, O, dist, P, R, walk, route);
  if (!P) return mrnAiHand(AI, M, F, O, dist, R);
  if (P.mode === 'heap' || mrnBusy(P)) return dist < MRN_AI_KICK && R() < 0.1 ? route(MRN_AI_KICKS) : undefined;
  const T = mrnT(M, F, P), agudo = T >= MRN_T_AGUDO;
  // onde o rival vai estar quando o boneco bater (o boneco demora no Surdo e se adianta no Agudo)
  const wait = 7 + (T < MRN_T_AFIN ? MRN_LAG_SURDO : agudo ? -2 : 0), ground = O.st === 'idle' || O.st === 'walk' || O.st === 'run' || O.st === 'block';
  const s = { P, T, agudo, pin: mrnPinch(F, P, O), dO: Math.abs(O.x + (ground ? O.vx * DT * wait : 0) - P.x), low: O.y > -120 };
  if (dist < MRN_AI_NEAR) return mrnAiNear(AI, M, F, O, dist, s, R, route);
  return mrnAiFar(AI, M, F, O, dist, s, R, walk, route);
}

// (a ficha dá `range: 280`; no motor, `range` é o alcance do golpe de perto, e com 280 a CPU abria combo de onde o
// boneco na mão não chega: fica 150, o alcance dele esticado; a distância de zoneador é o `keep: 340`, e o `plan`
// troca com o boneco em mrnAiPlan)
AI_PLUS.puppeteer = {
  plan: 'zoner', range: 150, keep: 340,
  poke: ['L1', 'LF', 'LD', 'K', 'KD', 'KF'], far: ['SN'], mid: ['SN', 'HF', 'HB'], approach: ['HF', 'KF'],
  antiAir: ['SU', 'HU', 'KU', 'LU'],
  combos: [['L1', 'L2', 'LC'], ['LF', 'LF2', 'LCF'], ['LD', 'LD2', 'LCD'], ['LU', 'LU2', 'LCU'], ['LB', 'LB2', 'LCB'], ['K', 'K2', 'KC'], ['KF', 'KF2', 'KCF'], ['KD', 'KD2', 'KCD'], ['KU', 'KU2', 'KCU'], ['KB', 'KB2', 'KCB'],
    ['L1', 'L2', 'H'], ['L1', 'L2', 'HF'], ['K', 'HF'], ['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH'], ['HD'], ['HB']],
  punish: [['L1', 'L2', 'LC'], ['K', 'K2', 'KC'], ['KF', 'KF2', 'KCF'], ['L1', 'L2', 'H'], ['HF']],
  holdAttack: mrnAiHold, aiHook: mrnAiHook,
};
