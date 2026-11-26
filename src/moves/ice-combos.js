// Monge do Gelo — sequências de leve e de chute (etapa 2 e combo fluido de cada direção). Cada combo é um serviço do
// pátio do Templo Nevado, e no fim o kit inteiro é cadastrado em CHAR_DEFS.ice.
// Leve: → Caminho Limpo (corre curvado de lâmina rente e leva o rival sentado nela; três trancos e o despejo contra a
// frente); ↓ Telha Virada (duas bordas nos tornozelos, o rival deitado na lâmina vira como telha e leva a lâmina chata);
// ↑ Neve do Telhado (lança, bate a lâmina no chão duas vezes e a placa de neve despenca do alto); ← Pedra que Faz Curva
// (o rival desliza numa meia-lua rente ao chão e a lâmina chata o empurra; ninguém troca de lado).
// Chute: parado Canga do Aguadeiro (a pá atravessada na nuca, cinco chutes balançando nela, a lâmina bate na volta);
// → Trenó (senta na lâmina e desce o chão: três joelhadas e o salto com chute); ↓ Pingente que Cai (o calcanhar desce
// reto como pingente do beiral); ↑ Equilíbrio no Cabo (finca a pá, fica de cócoras no T e salta com pisão duplo);
// ← Hélice de Neve (a pá gira na horizontal acima da cabeça e o rival sobe em parafuso no rastro).
'use strict';

Object.assign(MGL_DEF.poses, mglPoses({
  // ---------- etapas 2 ----------
  mglPasso2: { hip: [28, -62], ln: 34, hd: -26, hF: [52, 30], hB: [28, 32], fF: [68, 0], fB: [-32, -6], sa: 10, sg: 40, sb: 10, aux: 0.8 },
  mglRasp2: { hip: [14, -42], ln: 44, hd: -26, hF: [50, 42], hB: [26, 44], fF: [58, 0], fB: [-44, 0], sa: 24, sg: 42, sb: 10, aux: 1 },
  mglVento: { hip: [0, -92], ln: -10, hd: -26, hF: [40, -40], hB: [16, -30], fF: [22, -40], fB: [-14, -20], sa: -54, sg: 60, sb: 12, aux: 1 },
  mglGancho: { hip: [-16, -64], ln: 12, hd: -10, hF: [30, 40], hB: [6, 40], fF: [36, 0], fB: [-44, 0], sa: 8, sg: 96, sb: 24, aux: 0.5 },
  mglSand2: { hip: [-6, -84], ln: -14, hd: -6, hF: [16, 12], hB: [0, 18], fF: [-20, 0], fB: [82, -40], sa: -70, sg: 40, sb: 8 },
  mglGelo2: { hip: [22, -56], ln: -10, hd: -6, hF: [30, 30], hB: [6, 30], fF: [86, -14], fB: [-30, -8], sa: 120, sg: 30, sb: 0, sbw: 0 },
  mglCalc: { hip: [6, -52], ln: 30, hd: -16, hF: [40, 44], hB: [16, 44], fF: [76, -30], fB: [-30, 0], sa: 30, sg: 60, sb: 12 },
  mglSaltoT: { hip: [0, -92], ln: -24, hd: -14, hF: [10, 30], hB: [-12, 24], fF: [60, -84], fB: [-8, -20], sa: 164, sg: 30, sb: 0, sbw: 0 },
  mglCoice2: { hip: [6, -84], ln: 40, hd: 14, hF: [8, 42], hB: [-8, 40], fF: [24, 0], fB: [-100, -74], sa: 176, sg: 34, sb: 0, sbw: 0 },
  // ---------- combos ----------
  // caminho limpo: curvado, a lâmina rente leva o rival sentado; os trancos; a pá sobe e despeja
  mglLimpa: { hip: [10, -58], ln: 42, hd: -30, hF: [46, 44], hB: [20, 44], fF: [48, 0], fB: [-40, -6], sa: 6, sg: 70, sb: 16, aux: 1 },
  mglTranco: { hip: [20, -54], ln: 48, hd: -34, hF: [56, 40], hB: [30, 42], fF: [60, 0], fB: [-38, -10], sa: 2, sg: 60, sb: 14, aux: 1, glow: 0.3 },
  mglDespeja: { hip: [14, -80], ln: -6, hd: -24, hF: [44, -30], hB: [20, -20], fF: [52, 0], fB: [-32, -4], sa: -40, sg: 70, sb: 14, aux: 1, glow: 0.8 },
  // telha virada: a lâmina por baixo do rival deitado, ergue, vira e bate chata
  mglTelhaErgue: { hip: [4, -60], ln: 30, hd: -20, hF: [44, 26], hB: [18, 28], fF: [44, 0], fB: [-36, 0], sa: -10, sg: 70, sb: 14 },
  mglTelhaVira: { hip: [0, -80], ln: -6, hd: -26, hF: [30, -38], hB: [8, -28], fF: [36, 0], fB: [-32, -4], sa: -100, sg: 60, sb: 12, aux: 0.6 },
  mglTelhaBate: { hip: [16, -52], ln: 48, hd: -24, hF: [46, 44], hB: [22, 44], fF: [52, 0], fB: [-38, 0], sa: 78, sg: 62, sb: 14, aux: 1, glow: 0.8 },
  // neve do telhado: bate a lâmina chata no chão (tum, tum)
  mglBateChao: { hip: [6, -58], ln: 40, hd: -10, hF: [40, 44], hB: [16, 44], fF: [40, 0], fB: [-36, 0], sa: 70, sg: 60, sb: 14, aux: 0.6 },
  mglOlhaCima: { hip: [-4, -72], ln: -10, hd: -36, hF: [30, 20], hB: [8, 22], fF: [30, 0], fB: [-34, 0], sa: 82, sg: 30, sb: 6 },
  // pedra que faz curva: a borda engancha e conduz a curva; a lâmina chata empurra
  mglCurva: { hip: [-6, -58], ln: 30, hd: -16, hF: [40, 40], hB: [14, 40], fF: [40, 0], fB: [-40, 0], sa: 18, sg: 66, sb: 14, aux: 0.6 },
  mglCurvaEmp: { hip: [22, -60], ln: 36, hd: -26, hF: [54, 30], hB: [28, 34], fF: [62, 0], fB: [-36, -6], sa: 4, sg: 44, sb: 12, aux: 1, glow: 0.7 },
  // canga do aguadeiro: a pá atravessada na nuca, os pulsos pendurados no cabo; chutes alternados
  mglCanga: { hip: [0, -80], ln: 4, hd: -12, hF: [14, -12], hB: [-22, -12], fF: [20, 0], fB: [-22, 0], sa: 180, sg: 12, sb: 40 },
  mglCangaF: { hip: [-4, -82], ln: -14, hd: -6, hF: [14, -12], hB: [-22, -12], fF: [78, -44], fB: [-18, 0], sa: 184, sg: 12, sb: 40 },
  mglCangaB: { hip: [-4, -82], ln: -14, hd: -6, hF: [14, -12], hB: [-22, -12], fF: [-18, 0], fB: [78, -48], sa: 176, sg: 12, sb: 40 },
  mglCangaDois: { hip: [0, -98], ln: -30, hd: -2, hF: [14, -14], hB: [-22, -14], fF: [78, -30], fB: [70, -40], sa: 188, sg: 12, sb: 40, glow: 0.5 },
  mglCangaVolta: { hip: [14, -64], ln: 36, hd: -26, hF: [50, 30], hB: [24, 32], fF: [52, 0], fB: [-36, -4], sa: 26, sg: 76, sb: 16, aux: 1, glow: 0.8 },
  // trenó: sentado na lâmina, o cabo à frente; joelhadas; o salto com chute
  mglTreno: { hip: [0, -30], ln: -4, hd: -16, hF: [34, 22], hB: [22, 26], fF: [40, -14], fB: [30, -10], sa: 168, sg: -2, sb: 6, aux: 1 },
  mglTrenoJoelho: { hip: [6, -40], ln: 10, hd: -20, hF: [34, 20], hB: [20, 24], fF: [46, -40], fB: [26, -8], sa: 168, sg: -2, sb: 6, aux: 1 },
  mglTrenoSalto: { hip: [8, -92], ln: -24, hd: -10, hF: [20, 24], hB: [-6, 28], fF: [84, -36], fB: [-12, -30], sa: 150, sg: 30, sb: 0, sbw: 0, glow: 0.8 },
  // pingente que cai: chute no joelho, meia volta e o calcanhar reto de cima
  mglPingW: { hip: [0, -86], ln: -16, hd: -18, hF: [16, 20], hB: [-12, 16], fF: [40, -120], fB: [-6, 0], sa: -70, sg: 40, sb: 8, glow: 0.4 },
  mglPing: { hip: [0, -82], ln: 20, hd: 4, hF: [20, 24], hB: [-14, 20], fF: [56, -10], fB: [-10, -24], sa: -60, sg: 40, sb: 8, glow: 1 },
  // equilíbrio no cabo: de cócoras em cima do T, a mão segurando o cabo entre os pés
  mglNoT: { hip: [0, -34], ln: 54, hd: -30, hF: [-36, 50], hB: [-30, 30], fF: [14, -2], fB: [-14, -2], sa: 90, sg: 0, sb: 0, sbw: 0 },
  mglFinca: { hip: [6, -70], ln: 20, hd: -14, hF: [36, 4], hB: [16, 8], fF: [24, 0], fB: [-30, 0], sa: 90, sg: 6, sb: 0, sbw: 0 },
  mglPisaDois: { hip: [0, -84], ln: 10, hd: 4, hF: [20, -20], hB: [-20, -24], fF: [20, 10], fB: [6, 6], sa: 150, sg: 30, sb: 0, sbw: 0, glow: 0.8 },
  // hélice de neve: a pá na horizontal acima da cabeça, girando
  mglHelice: { hip: [0, -82], ln: -4, hd: -28, hF: [14, -56], hB: [-8, -52], fF: [24, 0], fB: [-28, 0], sa: 0, sg: 62, sb: 40, aux: 1, glow: 0.4 },
  mglHeliceDesce: { hip: [12, -60], ln: 40, hd: -20, hF: [46, 34], hB: [22, 36], fF: [48, 0], fB: [-36, 0], sa: 70, sg: 66, sb: 14, aux: 1, glow: 1 },
}));

// o rival vai sentado na lâmina, empurrado, sem passar da parede (e o monge para junto)
function mglNaLamina(F, O, dx, y, anim) {
  mglHoldAt(O, F.x + F.face * dx, y, 0.6, anim);
  if (Math.abs(O.x) >= mglLim() - 1) F.vx = 0;
}
// o rival atordoado escorrega sentado no chão até tx (fica em hitstun, sem deixar o chão)
function mglDeslizaSentado(O, tx) {
  O.x = clamp(lerp(O.x, tx, 0.5), -mglLim(), mglLim()); O.y = 0; O.vx = 0; O.vy = 0; O.noPush = 1;
  O.stunT = Math.max(O.stunT, O.sf + 8);
  if (O.anim !== 'mglSentado') playAnim(O, 'mglSentado');
}
const mglPlacaViva =(M, F) => M.projectiles.some(P => !P.dead && P.owner === F.slot && P.type === 'mglPlaca');

Object.assign(MOVES.ice, {
  // ================= leve → =================
  LF2: {
    name: 'Segunda Pazada', s: 6, a: 3, r: 15,
    anim: [[0, 'mglPasso'], [2, { p: 'mglPassoW', gh: 0.2 }, 'o'], [6, { p: 'mglPasso2', gh: 0.7 }, 'snap'], [9, { p: 'mglPasso2', gh: 0.2 }], [16, { p: 'mglPassoEnd', gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 640], [7, 240], [10, 0]],
    hits: [{ f: 6, n: 3, seg: MGL_SEG_PA, pad: 22, dmg: 30, stun: 21, bstun: 11, kb: [200, 0], stop: 4, h: 'mid', fx: 'mglHit', sfx: 'mglScrape' }],
    ev: [[2, 'mglStepFx'], [6, 'mglSnowPuff']],
  },
  // caminho limpo: corre curvado como um limpa-neve, pega o rival pelos pés e o leva sentado na lâmina; três trancos e o
  // despejo contra a frente
  LCF: {
    name: 'Caminho Limpo', s: 3, a: 25, r: 24, multi: true,
    anim: [
      [0, 'mglPasso2'], [1, { p: 'mglLimpa', gh: 0.3 }, 'o'], [3, { p: 'mglTranco', gh: 0.6 }, 'snap'], [6, 'mglLimpa', 'o'], [9, { p: 'mglTranco', gh: 0.6 }, 'snap'],
      [11, 'mglLimpa', 'o'], [14, { p: 'mglTranco', gh: 0.6 }, 'snap'], [16, 'mglLimpa', 'o'], [19, { p: 'mglTranco', gh: 0.6 }, 'snap'],
      [22, { p: 'mglLimpa', hF: [40, 50] }, 'o'], [26, { p: 'mglDespeja', gh: 1 }, 'snap'], [32, 'mglDespeja'], [40, { p: 'mglAlert', gh: 0 }, 'o'], [52, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: MGL_SEG_PA, pad: 26, dmg: 20, stun: 28, bstun: 10, kb: [40, 0], stop: 3, h: 'low', fx: 'mglHit', sfx: 'mglScrape' },
      { f: 9, n: 2, box: [0, -170, 170, 170], dmg: 16, stun: 26, bstun: 9, kb: [0, 0], stop: 3, h: 'mid', fx: 'mglHit', sfx: 'mglPack' },
      { f: 14, n: 2, box: [0, -170, 170, 170], dmg: 16, stun: 26, bstun: 9, kb: [0, 0], stop: 3, h: 'mid', fx: 'mglHit', sfx: 'mglPack' },
      { f: 19, n: 2, box: [0, -170, 170, 170], dmg: 18, stun: 28, bstun: 9, kb: [0, 0], stop: 3, h: 'mid', fx: 'mglHit', sfx: 'mglPack' },
      { f: 26, n: 4, box: [-10, -200, 210, 200], dmg: 62, stun: 36, bstun: 16, kb: [960, -300], akb: [960, -320], wb: true, stop: 10, h: 'mid', fx: 'mglBig', sfx: 'mglCrunch', big: 2 },
    ],
    noPush: [4, 26],
    ev: [[1, 'mglPlowFx'], [9, 'mglSnowPuff'], [14, 'mglSnowPuff'], [19, 'mglSnowPuff'], [26, 'mglDumpFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 84, 560);
      if (!mglCanHold(F, O)) return;
      if (f >= 4 && f <= 24) { F.vx = F.face * 380; mglNaLamina(F, O, 82, -24, 'mglSentado'); }
      if (f === 25) F.vx = 0;
    },
    cancel: ['X'], cw: [30, 47],
  },

  // ================= leve ↓ =================
  LD2: {
    name: 'Borda no Tornozelo', s: 6, a: 3, r: 15, mglRaspa: true,
    anim: [[0, 'mglRasp'], [3, { p: 'mglRaspW', gh: 0.2 }, 'o'], [6, { p: 'mglRasp2', gh: 0.7 }, 'snap'], [9, 'mglRasp2'], [16, { p: 'mglRaspW', gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 280], [7, 0]],
    hits: [{ f: 6, n: 3, seg: MGL_SEG_PA, pad: 22, dmg: 28, stun: 21, bstun: 11, kb: [140, 0], stop: 4, h: 'low', fx: 'mglHit', sfx: 'mglScrape' }],
    ev: [[6, 'mglScrapeLine']],
  },
  // telha virada: duas bordas nos tornozelos; o rival deita de lado na lâmina, vira como telha e leva a lâmina chata
  LCD: {
    name: 'Telha Virada', s: 3, a: 25, r: 26, multi: true,
    anim: [
      [0, 'mglRasp2'], [1, { p: 'mglRaspW', gh: 0.2 }, 'o'], [3, { p: 'mglRasp', gh: 0.7 }, 'snap'], [5, 'mglRaspW', 'o'], [8, { p: 'mglRasp2', gh: 0.7 }, 'snap'],
      [11, { p: 'mglTelhaErgue', gh: 0.4 }, 'o'], [16, 'mglTelhaErgue', 'sine'], [21, { p: 'mglTelhaVira', gh: 0.6 }, 'o'], [24, 'mglTelhaVira'],
      [28, { p: 'mglTelhaBate', gh: 1 }, 'snap'], [34, 'mglTelhaBate'], [42, { p: 'mglAlert', gh: 0 }, 'o'], [54, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: MGL_SEG_PA, pad: 24, dmg: 24, stun: 28, bstun: 10, kb: [0, 0], stop: 4, h: 'low', fx: 'mglHit', sfx: 'mglScrape' },
      { f: 8, n: 3, seg: MGL_SEG_PA, pad: 24, dmg: 22, stun: 28, bstun: 10, kb: [0, 0], stop: 4, h: 'low', fx: 'mglHit', sfx: 'mglScrape' },
      { f: 28, n: 4, box: [-40, -260, 220, 260], dmg: 68, stun: 36, bstun: 16, kb: [100, 950], akb: [100, 1100], gb: true, stop: 10, h: 'high', fx: 'mglBig', sfx: 'mglKnock', big: 2 },
    ],
    noPush: [4, 28],
    ev: [[3, 'mglScrapeLine'], [8, 'mglScrapeLine'], [11, 'mglScoopFx'], [21, 'mglSnowArc'], [28, 'mglSlabFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 80, 560);
      if (!mglCanHold(F, O)) return;
      if (f >= 4 && f <= 10) mglPin(M, F, O, f, 4, 10, 'hitLow');
      if (f >= 11 && f <= 27) {
        const u = clamp((f - 16) / 8, 0, 1), up = f <= 16 ? -44 : lerp(-44, -150, Ease.o(u));
        mglHoldAt(O, F.x + F.face * 84, f >= 25 ? lerp(-150, -70, (f - 24) / 3) : up, 0.6, 'mglScooped');
      }
      if (f >= 11 && f <= 27) F.vx = 0;
    },
    cancel: ['X'], cw: [36, 54],
  },

  // ================= leve ↑ =================
  LU2: {
    name: 'Neve ao Vento', s: 7, a: 4, r: 19, landEnds: true, landLag: 6,
    anim: [[0, 'mglBordaTop'], [2, { p: 'mglCrouch', gh: 0.2 }, 'o'], [4, { p: 'mglRise', gh: 0.5 }, 'o'], [7, { p: 'mglVento', gh: 0.7 }, 'snap'], [11, { p: 'mglVento', gh: 0.3 }], [20, { p: 'mglFall', gh: 0 }, 'sine'], [30, 'mglFall']],
    script(M, F, O, f) {
      if (f === 3) leapAfter(F, O, -780, 420);
      if (f >= 3 && f <= 10) chaseTo(F, O, 64, 500);
    },
    hits: [{ f: 7, n: 4, seg: MGL_SEG_PA, pad: 26, dmg: 30, stun: 26, bstun: 12, kb: [60, -760], akb: [50, -780], stop: 4, h: 'mid', fx: 'mglPowder', sfx: 'mglScrape' }],
    ev: [[3, 'mglStepFx'], [7, 'mglPowderFx']],
  },
  // neve do telhado: lança, bate a lâmina chata no chão duas vezes e a placa de neve despenca do alto sobre o rival
  LCU: {
    name: 'Neve do Telhado', s: 3, a: 40, r: 14, multi: true,
    anim: [
      [0, 'mglVento'], [1, { p: 'mglTelW', gh: 0.2 }, 'o'], [3, { p: 'mglTel', gh: 0.8 }, 'snap'], [7, 'mglTelTop'],
      [10, 'mglTelW', 'o'], [12, { p: 'mglBateChao', gh: 0.5 }, 'snap'], [15, 'mglTelW', 'o'], [18, { p: 'mglBateChao', gh: 0.5 }, 'snap'],
      [24, 'mglOlhaCima', 'o'], [40, { p: 'mglOlhaCima', hd: -30 }, 'sine'], [46, 'mglAlert', 'o'], [57, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: MGL_SEG_PA, pad: 30, dmg: 26, stun: 34, kb: [30, -860], akb: [30, -860], stop: 4, h: 'mid', fx: 'mglHit', sfx: 'mglCrunch' },
      { f: 12, n: 3, box: [20, -460, 220, 330], dmg: 12, stun: 34, kb: [0, 0], akb: [0, -10], stop: 3, h: 'mid', fx: 'mglPowder', sfx: 'mglKnock' },
      { f: 18, n: 3, box: [20, -460, 220, 330], dmg: 12, stun: 34, kb: [0, 0], akb: [0, -10], stop: 3, h: 'mid', fx: 'mglPowder', sfx: 'mglKnock' },
    ],
    ev: [[3, 'mglSnowUp'], [12, 'mglThumpFx'], [18, 'mglThumpFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 80, 520);
      if (f >= 3 && f <= 9) F.vx = 0;
      if (f === 19 && mglCanHold(F, O)) spawnProjectile(M, F, O, 'mglPlaca', {});
      if (!mglCanHold(F, O)) return;
      if (f >= 6 && (f < 19 || (mglPlacaViva(M, F) && f < 44))) mglHoldAt(O, F.x + F.face * 96, -250, 0.25, 'airHit');
    },
    cancel: ['X'], cw: [40, 57],
  },

  // ================= leve ← =================
  LB2: {
    name: 'Gancho de Borda', s: 8, a: 4, r: 17,
    anim: [[0, 'mglVoltaBack'], [3, { p: 'mglPuxaW', gh: 0.2 }, 'o'], [8, { p: 'mglGancho', gh: 0.7 }, 'snap'], [11, { p: 'mglGancho', gh: 0.3 }], [17, { p: 'mglVoltaBack', gh: 0.2 }, 'o'], [29, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [3, 520], [8, 140], [10, 0], [14, -120], [18, 0]],
    hits: [{ f: 8, n: 4, seg: MGL_SEG_PA, pad: 24, dmg: 28, stun: 26, bstun: 12, kb: [0, 0], pullTo: 90, stop: 4, h: 'mid', fx: 'mglHit', sfx: 'mglScrape' }],
    ev: [[8, 'mglHookFx']],
  },
  // pedra que faz curva: a borda engancha atrás dos joelhos e o rival desliza numa meia-lua rente ao chão na frente do
  // velho; no fim da curva a lâmina chata o empurra para longe. Ninguém troca de lado
  LCB: {
    name: 'Pedra que Faz Curva', s: 3, a: 25, r: 26, multi: true,
    anim: [
      [0, 'mglGancho'], [1, { p: 'mglPuxaW', gh: 0.2 }, 'o'], [3, { p: 'mglGancho', gh: 0.7 }, 'snap'], [6, { p: 'mglCurva', gh: 0.5 }, 'o'],
      [10, { p: 'mglCurva', hF: [48, 30], sa: 4, gh: 0.6 }, 'sine'], [16, { p: 'mglCurva', hF: [36, 46], sa: 30, gh: 0.6 }, 'sine'], [20, 'mglCurva', 'sine'],
      [24, { p: 'mglCurvaEmp', gh: 1 }, 'snap'], [30, 'mglCurvaEmp'], [40, { p: 'mglPassoEnd', gh: 0 }, 'o'], [54, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: MGL_SEG_PA, pad: 26, dmg: 22, stun: 30, bstun: 10, kb: [0, 0], stop: 3, h: 'low', fx: 'mglHit', sfx: 'mglScrape' },
      { f: 10, n: 3, box: [-20, -200, 240, 200], dmg: 18, stun: 30, bstun: 10, kb: [0, 0], stop: 3, h: 'mid', fx: 'mglPowder', sfx: 'mglGlide' },
      { f: 16, n: 3, box: [-20, -200, 240, 200], dmg: 18, stun: 30, bstun: 10, kb: [0, 0], stop: 3, h: 'mid', fx: 'mglPowder', sfx: 'mglGlide' },
      { f: 24, n: 4, box: [-20, -210, 230, 210], dmg: 64, stun: 36, bstun: 16, kb: [940, -240], akb: [940, -260], wb: true, stop: 10, h: 'mid', fx: 'mglBig', sfx: 'mglCrunch', big: 2 },
    ],
    noPush: [4, 24],
    ev: [[3, 'mglHookFx'], [5, 'mglCurveFx'], [24, 'mglDumpFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 88, 560);
      if (!mglCanHold(F, O)) return;
      // a curva corre no plano do chão (de lado ela é o vaivém à frente dele). De pé no começo, o rival desliza SENTADO
      // NO CHÃO (atordoado, não lançado): no ar a vista o trocava pelo boneco de pano e cada toque o virava de pernas
      // para o ar. Se ele já vinha no ar, segue segurado baixo, como antes
      if (f >= 4 && f <= 23) {
        const u = (f - 4) / 19, s = Math.sin(Math.PI * u), tx = F.x + F.face * (96 + 60 * s);
        F.vx = 0;
        if (O.st === 'hitstun' && O.y >= -2) mglDeslizaSentado(O, tx);
        else mglHoldAt(O, tx, -18, 0.5, 'mglSentado');
      }
    },
    cancel: ['X'], cw: [30, 52],
  },

  // ================= chute parado =================
  K2: {
    name: 'Sandália Dupla', s: 7, a: 4, r: 17,
    anim: [[0, 'mglSand'], [3, { p: 'mglSandW', fB: [20, -34], fF: [26, 0] }, 'o'], [7, { p: 'mglSand2', gh: 0.5 }, 'snap'], [11, { p: 'mglSand2', gh: 0.2 }], [18, { p: 'mglSandEnd', gh: 0 }, 'o'], [28, 'ready', 'sine']],
    vel: [[0, 0], [3, 300], [8, 120], [11, 0]],
    hits: [{ f: 7, n: 4, seg: MGL_SEG_COICE, pad: 22, dmg: 40, stun: 23, bstun: 13, kb: [340, 0], stop: 5, h: 'mid', fx: 'mglHit', sfx: 'mglStraw' }],
    ev: [[7, 'mglKickFx']],
  },
  // canga do aguadeiro: a pá atravessada na nuca como quem carrega baldes; cinco chutes alternados balançando o corpo
  // na pá, o último com os dois pés juntos, e a lâmina bate na volta
  KC: {
    name: 'Canga do Aguadeiro', s: 3, a: 31, r: 20, multi: true,
    anim: [
      [0, 'mglSand2'], [1, { p: 'mglCanga', gh: 0.2 }, 'o'], [3, { p: 'mglCangaF', gh: 0.6 }, 'snap'], [6, 'mglCanga', 'o'], [8, { p: 'mglCangaB', gh: 0.6 }, 'snap'],
      [11, 'mglCanga', 'o'], [13, { p: 'mglCangaF', gh: 0.6 }, 'snap'], [16, 'mglCanga', 'o'], [18, { p: 'mglCangaB', gh: 0.6 }, 'snap'],
      [21, { p: 'mglCanga', hip: [0, -72] }, 'o'], [23, { p: 'mglCangaDois', gh: 0.8 }, 'snap'], [26, { p: 'mglCanga', hip: [0, -76] }, 'o'],
      [30, { p: 'mglCangaVolta', gh: 1 }, 'snap'], [36, 'mglCangaVolta'], [44, { p: 'mglPazEnd', gh: 0 }, 'o'], [54, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 2, seg: MGL_SEG_PE, pad: 24, dmg: 20, stun: 26, bstun: 10, kb: [40, 0], stop: 3, h: 'mid', fx: 'mglHit', sfx: 'mglStraw' },
      { f: 8, n: 2, box: [-20, -170, 180, 170], dmg: 18, stun: 26, bstun: 9, kb: [0, 0], stop: 3, h: 'mid', fx: 'mglHit', sfx: 'mglStraw' },
      { f: 13, n: 2, box: [-20, -170, 180, 170], dmg: 18, stun: 26, bstun: 9, kb: [0, 0], stop: 3, h: 'mid', fx: 'mglHit', sfx: 'mglStraw' },
      { f: 18, n: 2, box: [-20, -170, 180, 170], dmg: 18, stun: 26, bstun: 9, kb: [0, 0], stop: 3, h: 'mid', fx: 'mglHit', sfx: 'mglStraw' },
      { f: 23, n: 2, box: [-20, -180, 190, 180], dmg: 30, stun: 30, bstun: 10, kb: [0, 0], stop: 5, h: 'mid', fx: 'mglHit', sfx: 'mglTok' },
      { f: 30, n: 4, seg: MGL_SEG_PA, pad: 34, dmg: 36, stun: 36, bstun: 16, kb: [900, -320], akb: [900, -340], wb: true, stop: 10, h: 'mid', fx: 'mglBig', sfx: 'mglCrunch', big: 2 },
    ],
    noPush: [4, 29],
    ev: [[1, 'mglYokeFx'], [3, 'mglKickFx'], [8, 'mglKickFx'], [13, 'mglKickFx'], [18, 'mglKickFx'], [23, 'mglKickFx'], [30, 'mglSnowArc']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 86, 560);
      if (!mglCanHold(F, O)) return;
      mglPin(M, F, O, f, 4, 29, 'hitMid');
      if (f >= 4 && f <= 27) chaseTo(F, O, 84, 220);
      if (f >= 28 && f <= 31) F.vx = F.face * 200;
    },
    cancel: ['X'], cw: [34, 54],
  },

  // ================= chute → =================
  KF2: {
    name: 'Passo no Gelo', s: 7, a: 5, r: 18,
    anim: [[0, 'mglJoelho'], [3, { p: 'mglCrouch', gh: 0.3 }, 'o'], [7, { p: 'mglGelo2', gh: 0.7 }, 'snap'], [12, { p: 'mglGelo2', gh: 0.3 }], [19, { p: 'mglLand', gh: 0 }, 'o'], [30, 'ready', 'sine']],
    vel: [[0, 0], [3, 760], [10, 500], [14, 0]],
    hits: [{ f: 7, n: 5, seg: MGL_SEG_PE, pad: 24, dmg: 40, stun: 22, bstun: 13, kb: [380, 0], akb: [380, -200], stop: 5, h: 'low', fx: 'mglHit', sfx: 'mglGlide' }],
    ev: [[3, 'mglSlideFx'], [7, 'mglKickFx']],
  },
  // trenó: senta na lâmina como num trenó, o cabo à frente, e desce o chão levantando neve; três joelhadas no caminho e
  // salta do trenó com um chute
  KCF: {
    name: 'Trenó', s: 3, a: 27, r: 22, multi: true,
    anim: [
      [0, 'mglGelo2'], [1, { p: 'mglTreno', gh: 0.3 }, 'o'], [3, { p: 'mglTrenoJoelho', gh: 0.6 }, 'snap'], [6, 'mglTreno', 'o'], [9, { p: 'mglTrenoJoelho', gh: 0.6 }, 'snap'],
      [11, 'mglTreno', 'o'], [14, { p: 'mglTrenoJoelho', gh: 0.6 }, 'snap'], [16, 'mglTreno', 'o'], [19, { p: 'mglTrenoJoelho', gh: 0.6 }, 'snap'],
      [23, { p: 'mglCrouch', gh: 0.4 }, 'o'], [27, { p: 'mglTrenoSalto', gh: 1 }, 'snap'], [33, 'mglTrenoSalto'], [42, { p: 'mglLand', gh: 0 }, 'o'], [52, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: [MGL_SEG_PE, MGL_SEG_PA], pad: 26, dmg: 22, stun: 30, bstun: 10, kb: [40, 0], stop: 4, h: 'low', fx: 'mglHit', sfx: 'mglGlide' },
      { f: 9, n: 2, box: [0, -170, 170, 170], dmg: 20, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'mglHit', sfx: 'mglTok' },
      { f: 14, n: 2, box: [0, -170, 170, 170], dmg: 20, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'mglHit', sfx: 'mglTok' },
      { f: 19, n: 2, box: [0, -170, 170, 170], dmg: 20, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'mglHit', sfx: 'mglTok' },
      { f: 27, n: 4, box: [-10, -210, 220, 210], dmg: 58, stun: 36, bstun: 16, kb: [1000, -280], akb: [1000, -300], wb: true, stop: 10, h: 'mid', fx: 'mglBig', sfx: 'mglCrunch', big: 2 },
    ],
    noPush: [4, 27],
    ev: [[1, 'mglSledFx'], [9, 'mglSnowPuff'], [14, 'mglSnowPuff'], [19, 'mglSnowPuff'], [27, 'mglKickFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 82, 620);
      if (!mglCanHold(F, O)) return;
      if (f >= 4 && f <= 24) { mglShove(F, O, 5.6); mglPin(M, F, O, f, 4, 24, 'hitMid'); chaseTo(F, O, 80, 420); }
      if (f === 25) { F.vy = -620; F.vx = F.face * 200; }
    },
    cancel: ['X'], cw: [32, 49],
  },

  // ================= chute ↓ =================
  KD2: {
    name: 'Cabo no Calcanhar', s: 5, a: 4, r: 17, mglRaspa: true,
    anim: [[0, 'mglRast'], [2, { p: 'mglRastW', gh: 0.2 }, 'o'], [5, { p: 'mglCalc', gh: 0.7 }, 'snap'], [9, { p: 'mglCalc', gh: 0.3 }], [16, { p: 'mglRastW', gh: 0 }, 'o'], [26, 'ready', 'sine']],
    vel: [[0, 0], [2, 320], [6, 60], [8, 0]],
    hits: [{ f: 5, n: 4, seg: [MGL_SEG_PE, MGL_SEG_PA], pad: 24, dmg: 38, stun: 26, bstun: 12, kb: [80, -460], akb: [70, -440], stop: 5, h: 'low', fx: 'mglHit', sfx: 'mglScrape' }],
    ev: [[5, 'mglSweepFx']],
  },
  // pingente que cai: o chute no joelho dobra o rival, ele sobe em meia volta e o calcanhar desce reto como o pingente do
  // beiral (os pingentes do gorro tilintam)
  KCD: {
    name: 'Pingente que Cai', s: 3, a: 25, r: 24, multi: true, landEnds: true, landLag: 10,
    anim: [
      [0, 'mglCalc'], [1, { p: 'mglRastW', gh: 0.3 }, 'o'], [3, { p: 'mglCalc', gh: 0.7 }, 'snap'], [6, 'mglCrouch', 'o'], [10, { p: 'mglBeiralK', gh: 0.6 }, 'snap'],
      [14, { p: 'mglPingW', gh: 0.4 }, 'o'], [20, { p: 'mglPingW', hd: -22, gh: 0.6, glow: 0.8 }, 'sine'], [22, { p: 'mglPing', gh: 1 }, 'snap'], [30, { p: 'mglPing', gh: 0.4 }], [40, { p: 'mglFall', gh: 0 }, 'sine'], [52, 'mglFall'],
    ],
    hits: [
      { f: 3, n: 3, seg: [MGL_SEG_PE, MGL_SEG_PA], pad: 26, dmg: 24, stun: 32, bstun: 10, kb: [0, 0], akb: [0, -100], stop: 4, h: 'low', fx: 'mglHit', sfx: 'mglStraw' },
      { f: 10, n: 3, box: [-20, -220, 190, 240], dmg: 20, stun: 32, kb: [0, -300], akb: [0, -300], stop: 4, h: 'mid', fx: 'mglHit', sfx: 'mglStraw' },
      { f: 22, n: 4, box: [-60, -200, 220, 260], dmg: 84, stun: 36, bstun: 16, kb: [80, 1000], akb: [80, 1100], gb: true, stop: 10, h: 'high', fx: 'mglIcicle', sfx: 'mglKnock', big: 2 },
    ],
    noPush: [4, 26],
    ev: [[3, 'mglKickFx'], [10, 'mglKickFx'], [14, 'mglTinkleFx'], [22, 'mglIcicleFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 80, 600);
      if (!mglCanHold(F, O)) return;
      if (f >= 4 && f <= 9) mglPin(M, F, O, f, 4, 9, 'hitLow');
      if (f === 10) { F.mglPx0 = F.x; }
      if (f >= 10 && f <= 21) {
        const u = (f - 9) / 12;
        mglGoTo(F, F.mglPx0 === undefined ? F.x : F.mglPx0, -Math.sin(Math.PI * Math.min(1, u * 1.1)) * 150 - 40 * u);
        if (f >= 11) mglHoldAt(O, F.x + F.face * 70, lerp(-60, -170, Ease.o(u)), 0.5, 'mglFlipped');
      }
      if (f === 22) { F.vy = 900; F.vx = 0; }
    },
    cancel: ['X'], cw: [26, 48],
  },

  // ================= chute ↑ =================
  KU2: {
    name: 'Salto do Telhado', s: 6, a: 4, r: 18, landEnds: true, landLag: 8,
    anim: [[0, 'mglBeiralKTop'], [2, { p: 'mglRise', gh: 0.3 }, 'o'], [6, { p: 'mglSaltoT', gh: 0.7 }, 'snap'], [10, { p: 'mglSaltoT', gh: 0.3 }], [18, { p: 'mglFall', gh: 0 }, 'o'], [28, 'mglFall']],
    script(M, F, O, f) { if (f === 2) leapAfter(F, O, -1120, 260); },
    hits: [{ f: 6, n: 4, seg: MGL_SEG_LEG, pad: 24, dmg: 38, stun: 30, kb: [60, -760], akb: [60, -820], stop: 5, h: 'mid', fx: 'mglHit', sfx: 'mglStraw' }],
    ev: [[2, 'mglStepFx'], [6, 'mglKickFx']],
  },
  // equilíbrio no cabo: o chute lança; ele finca a lâmina, sobe e fica de cócoras em cima do T, a mão segurando o cabo
  // entre os pés — um instante de mestre velho de filme; salta de lá com pisão duplo
  KCU: {
    name: 'Equilíbrio no Cabo', s: 3, a: 36, r: 16, multi: true, landEnds: true, landLag: 10,
    anim: [
      [0, 'mglSaltoT'], [1, { p: 'mglBeiralKW', gh: 0.2 }, 'o'], [3, { p: 'mglBeiralK', gh: 0.8 }, 'snap'], [6, { p: 'mglFinca', gh: 0.3 }, 'o'], [10, { p: 'mglNoT', gh: 0.4 }, 'o'],
      [24, { p: 'mglNoT', hd: -36 }, 'sine'], [28, { p: 'mglCrouch', gh: 0.4 }, 'o'], [30, { p: 'mglRise', gh: 0.6 }, 'o'], [32, { p: 'mglPisaDois', gh: 0.8 }, 'snap'],
      [34, { p: 'mglRise', gh: 0.5 }, 'o'], [36, { p: 'mglPisaDois', gh: 1 }, 'snap'], [44, 'mglPisaDois'], [55, { p: 'mglFall', gh: 0 }, 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: MGL_SEG_LEG, pad: 30, dmg: 26, stun: 40, kb: [30, -950], akb: [30, -900], stop: 4, h: 'mid', fx: 'mglHit', sfx: 'mglStraw' },
      { f: 32, n: 2, box: [-60, -40, 200, 200], dmg: 40, stun: 36, kb: [0, 0], akb: [0, -10], stop: 5, h: 'high', fx: 'mglHit', sfx: 'mglStraw' },
      { f: 36, n: 4, box: [-60, -40, 200, 240], dmg: 62, stun: 36, kb: [80, 1000], akb: [80, 1100], gb: true, stop: 10, h: 'high', fx: 'mglBig', sfx: 'mglKnock', big: 2 },
    ],
    ev: [[3, 'mglKickFx'], [6, 'mglPlantFx'], [12, 'mglPerchFx'], [32, 'mglKickFx'], [36, 'mglQuakeFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 70, 520);
      if (!mglCanHold(F, O)) return;
      if (f === 4) { F.mglPx0 = F.x; F.mglOx = O.x; }
      if (f >= 4 && f <= 27) {
        const u = clamp((f - 4) / 6, 0, 1);
        mglGoTo(F, F.mglPx0, lerp(0, -100, Ease.o(u)));
        mglHoldAt(O, (F.mglOx === undefined ? O.x : F.mglOx), lerp(O.y, -270, 0.2), 0.3, 'airHit');
      }
      if (f >= 28 && f <= 31) {
        const u = (f - 27) / 4;
        mglGoTo(F, lerp(F.mglPx0, O.x - F.face * 12, Ease.io(u)), lerp(-100, O.y - 150, Ease.o(u)));
        mglHoldAt(O, O.x, -260, 0.3, 'airHit');
      }
      if (f >= 32 && f <= 35) { mglGoTo(F, O.x - F.face * 12, O.y - 140); mglHoldAt(O, O.x, lerp(-260, -200, (f - 31) / 4), 0.5, 'airHit'); }
      if (f === 36) { F.vy = -300; F.vx = -F.face * 120; }
    },
    cancel: ['X'], cw: [40, 55],
  },

  // ================= chute ← =================
  KB2: {
    name: 'Coice Girado', s: 8, a: 4, r: 18,
    anim: [[0, { p: 'ready', turn: 2 }], [3, { p: 'mglCoiceW', turn: 2.5 }, 'i2'], [8, { p: 'mglCoice2', turn: 3, gh: 0.6 }, 'snap'], [12, { p: 'mglCoice2', turn: 3.1, gh: 0.2 }], [20, { p: 'ready', turn: 4, gh: 0 }, 'o'], [30, { p: 'ready', turn: 4 }]],
    vel: [[0, 0], [3, 600], [8, 120], [10, 0]],
    hits: [{ f: 8, n: 4, seg: MGL_SEG_COICE, pad: 26, dmg: 36, stun: 24, bstun: 15, kb: [0, 0], pullTo: 86, stop: 5, h: 'mid', fx: 'mglHit', sfx: 'mglStraw' }],
    ev: [[8, 'mglKickFx']],
  },
  // hélice de neve: o coice girado; a pá sobe na horizontal acima da cabeça e gira como hélice, a neve sai em espiral;
  // três batidas no giro, o rival sobe em parafuso no rastro e a lâmina chata o derruba
  KCB: {
    name: 'Hélice de Neve', s: 3, a: 29, r: 22, multi: true,
    anim: [
      [0, { p: 'mglCoice2', turn: 0 }], [1, { p: 'mglCoiceW', turn: 0.5, gh: 0.2 }, 'i2'], [3, { p: 'mglCoice', turn: 1, gh: 0.6 }, 'snap'], [7, { p: 'mglHelice', turn: 2, sa: 0 }, 'o'],
      [10, { p: 'mglHelice', turn: 2, sa: 180, gh: 0.6 }, 'l'], [15, { p: 'mglHelice', turn: 2, sa: 360, gh: 0.6 }, 'l'], [20, { p: 'mglHelice', turn: 2, sa: 540, gh: 0.6 }, 'l'],
      [24, { p: 'mglHelice', turn: 2, sa: 660, gh: 0.4 }, 'o'], [28, { p: 'mglHeliceDesce', turn: 2, gh: 1 }, 'snap'], [34, { p: 'mglHeliceDesce', turn: 2 }], [42, { p: 'mglAlert', turn: 2, gh: 0 }, 'o'], [54, { p: 'ready', turn: 2 }, 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: MGL_SEG_COICE, pad: 26, dmg: 24, stun: 32, bstun: 12, kb: [0, 0], stop: 4, h: 'mid', fx: 'mglHit', sfx: 'mglStraw' },
      { f: 10, n: 3, box: [-80, -320, 260, 320], dmg: 16, stun: 34, bstun: 10, kb: [0, 0], akb: [0, -10], stop: 3, h: 'mid', fx: 'mglPowder', sfx: 'mglScrape' },
      { f: 15, n: 3, box: [-80, -340, 260, 340], dmg: 16, stun: 34, bstun: 10, kb: [0, 0], akb: [0, -10], stop: 3, h: 'mid', fx: 'mglPowder', sfx: 'mglScrape' },
      { f: 20, n: 3, box: [-80, -360, 260, 360], dmg: 16, stun: 34, bstun: 10, kb: [0, 0], akb: [0, -10], stop: 3, h: 'mid', fx: 'mglPowder', sfx: 'mglScrape' },
      { f: 28, n: 4, box: [-40, -320, 260, 320], dmg: 66, stun: 36, bstun: 16, kb: [100, 1000], akb: [100, 1100], gb: true, stop: 10, h: 'high', fx: 'mglBig', sfx: 'mglKnock', big: 2 },
    ],
    noPush: [4, 28],
    ev: [[3, 'mglKickFx'], [7, 'mglPropFx'], [28, 'mglSlabFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 84, 560);
      if (!mglCanHold(F, O)) return;
      if (f >= 4 && f <= 27) {
        const u = (f - 4) / 23;
        F.vx = 0;
        mglHoldAt(O, F.x + F.face * (88 + 16 * Math.sin(u * 9)), lerp(-30, -230, Ease.o(u)), 0.4, 'cineSpin');
      }
    },
    cancel: ['X'], cw: [32, 52],
  },
});

// ---------- cadastro ----------
// o kit inteiro está pronto: só agora o Monge do Gelo entra no elenco compilado (buildRoster)
CHAR_DEFS.ice = MGL_DEF;
