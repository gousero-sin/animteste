// Filó — os especiais (que mexem na RENDA de src/moves/filo.js), os dois golpes de segurar (HD e HB), os especiais do ar,
// o supremo com a cinemática e a IA. SF tem quatro versões: SF (sem fio), SF~T (Fio Tenso), SF~R (com fio) e SF~RT.
'use strict';

const FIL_X_OPEN = 18, FIL_X_LEN = 236, FIL_X_FINAL = 184, FIL_X_FINAL_DMG = 106, FIL_X_R = 168, FIL_X_CY = -176;
// os quatro raios que ela corre: [quadro do golpe, dano, ângulo de onde sai (graus), ângulo onde chega]
const FIL_X_RAYS = [[84, 34, 200, 20], [104, 34, 20, 235], [124, 36, 235, 340], [144, 38, 340, 160]];

Object.assign(FIL_DEF.poses, filPoses({
  filThrowW: { hip: [-10, -94], ln: -12, hd: 8, hF: [-16, -34], hB: [28, -4], fF: [10, -14], fB: [-8, -22], aux: 1 },
  filThrow: { hip: [10, -90], ln: 24, hd: -10, hF: [58, 12], hB: [-20, 22], fF: [-8, -16], fB: [-22, -24], aux: 0 },
  filThreadPull: { hip: [2, -92], ln: 8, hd: 0, hF: [28, 8], hB: [34, -10], fF: [6, -12], fB: [-10, -18], aux: 2 },
  filHighW: { hip: [-2, -70], ln: 20, hd: -10, hF: [12, 34], hB: [-8, 34], fF: [10, -4], fB: [-12, -4], aux: 1 },
  filHigh: { hip: [4, -112], ln: -8, hd: -24, hF: [22, -58], hB: [-22, -30], fF: [6, -30], fB: [-12, -38], aux: 0 },
  // a corrida na linha: tronco deitado, tamancos passando um pelo outro sobre o fio, os braços abertos no equilíbrio
  filLineA: { hip: [6, -78], ln: 34, hd: -20, hF: [48, 12], hB: [-44, 0], fF: [38, -8], fB: [-34, -26], aux: 1 },
  filLineB: { hip: [6, -82], ln: 34, hd: -20, hF: [44, 4], hB: [-40, -8], fF: [-32, -28], fB: [32, -6], aux: 1 },
  filLineHit: { hip: [22, -84], ln: 40, hd: -24, hF: [62, 6], hB: [50, 18], fF: [-28, -30], fB: [-42, -36], aux: 2 },
  // fechar a renda: junta os fios no peito e puxa os braços abertos para trás
  filGatherW: { hip: [-2, -88], ln: 20, hd: 6, hF: [34, 20], hB: [30, 28], fF: [8, -8], fB: [-10, -12], aux: 2 },
  filGather: { hip: [-4, -94], ln: 6, hd: 14, hF: [16, -8], hB: [12, -2], fF: [6, -12], fB: [-10, -16], aux: 2 },
  filPullAll: { hip: [-14, -92], ln: -20, hd: 4, hF: [-36, 2], hB: [-44, 12], fF: [22, -20], fB: [6, -28], aux: 2 },
  filLandLow: { hip: [0, -70], ln: 22, hd: 0, hF: [38, 14], hB: [-26, 20], fF: [16, -2], fB: [-14, -2], aux: 1 },
  filUndo: { hip: [-20, -100], ln: -18, hd: 10, hF: [30, -20], hB: [18, -30], fF: [30, -40], fB: [12, -48], aux: 2 },
  filEightW: { hip: [-6, -80], ln: 12, hd: 2, hF: [26, 0], hB: [-22, 6], fF: [6, -10], fB: [-12, -14], aux: 1 },
  filEight: { hip: [8, -74], ln: 26, hd: -10, hF: [36, 14], hB: [-32, 0], fF: [-4, -14], fB: [-22, -20], aux: 1 },
  filLassoW: { hip: [-10, -94], ln: -8, hd: 4, hF: [-4, -56], hB: [24, 6], fF: [12, -14], fB: [-6, -22], aux: 1 },
  filLasso: { hip: [12, -90], ln: 22, hd: -8, hF: [60, -14], hB: [26, 16], fF: [-6, -16], fB: [-22, -24], aux: 1 },
  filLassoTie: { hip: [-6, -90], ln: -4, hd: 6, hF: [22, 4], hB: [16, 14], fF: [10, -10], fB: [-8, -16], aux: 2 },
  // pendurada pelo fio, de cabeça para cima, uma mão no alto e o corpo mole
  filHang: { hip: [0, -86], ln: 2, hd: 10, hF: [6, -62], hB: [-4, -50], fF: [6, -20], fB: [-6, -14], aux: 1 },
  filDrop: { hip: [0, -96], ln: 16, hd: 12, hF: [28, 34], hB: [-24, 30], fF: [6, -14], fB: [-8, -18], aux: 2 },
  filDiveW: { hip: [0, -98], ln: 24, hd: 14, hF: [22, 26], hB: [10, 32], fF: [14, -52], fB: [0, -50], aux: 2 },
  filDive: { hip: [0, -112], ln: 8, hd: 18, hF: [22, -46], hB: [-24, -44], fF: [6, -32], fB: [-6, -32], aux: 2 },
  filTossW: { hip: [-12, -88], ln: 10, hd: 0, hF: [-10, 26], hB: [-22, 22], fF: [10, -10], fB: [-10, -14], aux: 2 },
  filToss: { hip: [14, -96], ln: 14, hd: -12, hF: [56, -26], hB: [48, -10], fF: [-8, -18], fB: [-24, -26], aux: 0 },
  filXLast: { hip: [-10, -92], ln: -22, hd: 6, hF: [-34, 6], hB: [-44, 16], fF: [24, -18], fB: [8, -26], aux: 2 },
}));

// ---------- a corrida: um quadro sobre a corda ----------
function filRunStep(M, F, f, s, n) {
  const i = F.filRun;
  if (i < 0) {
    // sem o fio (cortado no meio): o golpe morre aqui, ela cai e recupera
    F.hitMask |= 1;
    if (F.mf < s + n) { F.mf = s + n; F.af = F.mf; }
    F.vx *= 0.9;
    return;
  }
  const q = filPins(F, i), d = F.filRunDir, x0 = Math.min(q[0], q[2]), x1 = Math.max(q[0], q[2]), end = d > 0 ? x1 : x0;
  F.face = d;
  if (f < s) {
    // no preparo ela sobe na linha: chega ao ponto mais perto nos últimos 5 quadros
    const k = f - (s - 5);
    if (k < 0) { F.vx = 0; return; }
    const x = F.x + (clamp(F.x, x0, x1) - F.x) / (5 - k), y = F.y + (filYAt(F, i, clamp(F.x, x0, x1)) - F.y) / (5 - k);
    filGo(F, x, y);
    return;
  }
  if (f >= s + n) { filSnap(M, F, i, 'run'); return; }
  const m = (filYAt(F, i, F.x + d * 12) - filYAt(F, i, F.x)) / 12, step = FIL_RUN_V * DT / MG_SQRT(1 + m * m);
  const left = (end - F.x) * d, x = left <= step ? end : F.x + d * step;
  filGo(F, x, filYAt(F, i, x));
  if (left <= step) {
    filSnap(M, F, i, 'run');
    // o golpe da chegada ainda vale por três quadros
    if (F.mf < s + n - 3) { F.mf = s + n - 3; F.af = F.mf; }
    F.filRun = -2;
  }
}
function filRunMove(name, s) {
  const n = FIL_RUN_N, r = 17;
  return {
    name, hidden: true, special: true, filRunner: true, s, a: n, r,
    anim: [[0, 'ready'], [Math.max(3, s - 5), 'filLungeW', 'o'], [s, { p: 'filLineA', gh: 0.8 }, 'snap'], [s + 4, { p: 'filLineB', gh: 0.8 }, 'sine'], [s + 8, { p: 'filLineA', gh: 0.8 }, 'sine'], [s + 12, { p: 'filLineB', gh: 0.8 }, 'sine'],
      [s + 16, { p: 'filLineA', gh: 0.8 }, 'sine'], [s + 19, { p: 'filLineHit', gh: 1 }, 'snap'], [s + n + 3, 'filLineHit'], [s + n + r, { p: 'ready', gh: 0 }, 'sine']],
    hits: [{ f: s, n, box: [-10, -150, 128, 140], dmg: 78, stun: 28, bstun: 18, kb: [420, -420], akb: [380, -460], stop: 10, h: 'mid', fx: 'filStab', sfx: 'filStab', big: 1, chip: 6, filRunner: 1 }],
    ev: [[Math.max(1, s - 6), 'filLineUpFx'], [s, 'filLineGoFx']], pat: [[0, s + 14, s + 18, s + n + 5, 128, -78], [3, s + 14, s + 18, s + n + 5, 118, -104]],
    cancel: ['X'], cw: [s, s + n + 6],
    script(M, F, O, f) {
      if (F.filRun === -2) { if (f >= s + n) F.filRun = -1; F.vx = F.face * 220; return; }
      filRunStep(M, F, f, s, n);
    },
  };
}
const filDash = s => ({
  special: true, s, a: 5, r: 21,
  anim: [[0, 'ready'], [Math.max(3, s - 5), 'filLungeW', 'o'], [s, { p: 'filLineHit', gh: 0.9 }, 'snap'], [s + 5, 'filLineHit'], [s + 26, { p: 'ready', gh: 0 }, 'sine']],
  vel: [[0, 0], [s - 4, 0], [s - 3, 900], [s + 3, 620], [s + 6, 0]], pat: [[0, s - 5, s, s + 8, 140, -80], [3, s - 4, s, s + 8, 132, -108]],
  hits: [{ f: s, n: 5, box: [4, -150, 142, 120], dmg: 66, stun: 25, bstun: 16, kb: [440, 0], stop: 9, h: 'mid', fx: 'filStab', sfx: 'filStab', big: 1, chip: 5 }],
  ev: [[s - 3, 'filDustFx'], [s, 'filPokeFx', { x: 140, y: -94, big: 1 }]], cancel: ['X'], cw: [s, s + 14],
});

Object.assign(MOVES.filo, {
  SN: {
    name: 'Alfinete', special: true, s: 9, a: 10, r: 15,
    desc: 'Lança o bilro: a ponta golpeia no caminho e finca um alfinete a 260 de distância, com um fio baixo esticado até os pés dela. No máximo três fios; o quarto troca o mais velho.',
    anim: [[0, 'ready'], [6, 'filThrowW', 'o'], [9, { p: 'filThrow', gh: 0.5 }, 'snap'], [15, 'filThrow'], [21, 'filThreadPull', 'o'], [34, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0]], hits: [], proj: [[9, 'filBilro']], ev: [[9, 'filThrowFx']], cancel: ['X'], cw: [9, 22],
  },
  SF: Object.assign({
    name: 'Corrida na Linha',
    desc: 'Perto de um fio, corre por cima dele até o outro alfinete e golpeia quem estiver no caminho; o fio arrebenta no fim. Sem fio, dá uma investida curta. Com Fio Tenso sai 6 quadros antes.',
  }, filDash(15)),
  'SF~T': Object.assign({ name: 'Investida Tensa', hidden: true }, filDash(9)),
  'SF~R': filRunMove('Corrida na Linha (fio)', 15),
  'SF~RT': filRunMove('Corrida na Linha (tenso)', 9),
  SD: {
    name: 'Fechar a Renda', special: true, s: 17, a: 3, r: 22,
    desc: 'Recolhe todos os fios de uma vez, com um aviso claro. Quem encosta em qualquer um deles leva um golpe só: 74 com um fio, 88 com dois, 102 com três. Sem fio, bate só ao redor dela.',
    anim: [[0, 'ready'], [7, 'filGatherW', 'o'], [14, { p: 'filGather', glow: 0.6 }, 'sine'], [17, { p: 'filPullAll', gh: 0.8, glow: 0.8 }, 'snap'], [23, 'filPullAll'], [42, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0]], pat: [[0, 6, 17, 24, 96, -36], [3, 7, 17, 24, 104, -96]],
    hits: [{ f: 17, n: 3, box: [-30, -140, 118, 132], dmg: 50, stun: 22, bstun: 14, kb: [300, 0], stop: 7, h: 'mid', fx: 'filStab', sfx: 'filStab' }],
    ev: [[1, 'filNetWarnFx'], [17, 'filNetPullFx']], cancel: ['X'], cw: [17, 26],
    script(M, F, O, f) { if (f === 17 && filCount(F)) F.filNet = 1; },
  },
  SU: {
    name: 'Ponto Alto', special: true, s: 8, a: 6, r: 24,
    desc: 'As patas da frente sobem em golpe antiaéreo e o bilro finca no alto, a 260 de altura: o fio sobe em diagonal, fecha o caminho do salto e serve de rampa para a Corrida na Linha.',
    anim: [[0, 'ready'], [4, 'filHighW', 'o'], [8, { p: 'filHigh', gh: 0.6 }, 'snap'], [15, 'filHigh'], [22, 'filThreadPull', 'o'], [38, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [3, 120], [9, 0]], pat: [[0, 1, 8, 16, 88, -222], [3, 2, 8, 16, 46, -238], [4, 3, 9, 16, 116, -186]],
    hits: [{ f: 8, n: 6, box: [-14, -252, 140, 188], dmg: 66, stun: 30, bstun: 15, kb: [160, -860], akb: [150, -820], stop: 8, h: 'mid', fx: 'filStab', sfx: 'filStab', big: 1 }],
    ev: [[8, 'filRiseFx', { big: 1 }]], cancel: ['X'], cw: [8, 22], inv: [3, 8],
    script(M, F, O, f) { if (f === 8) filMakeThread(M, F, 1); },
  },
  SB: {
    name: 'Desfazer o Ponto', special: true, s: 5, a: 4, r: 20, inv: [1, 6],
    desc: 'Recua num salto para trás empurrando com as patas da frente e recolhe o fio mais velho. É a saída da pressão, e desocupa a vaga para um fio novo.',
    anim: [[0, 'ready'], [3, 'filLandLow', 'o'], [5, { p: 'filUndo', gh: 0.5 }, 'snap'], [16, 'filUndo'], [23, 'filLand', 'o'], [29, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [4, 0], [5, -760], [16, -420], [22, 0]], pat: [[0, 1, 5, 11, 112, -52], [3, 1, 5, 11, 104, -92]],
    hits: [{ f: 5, n: 4, box: [0, -140, 132, 120], dmg: 42, stun: 18, bstun: 12, kb: [380, 0], stop: 5, h: 'mid', fx: 'filPrick', sfx: 'filTap' }],
    ev: [[5, 'filUndoFx']], cancel: [], tierCancel: false,
    script(M, F, O, f) {
      if (f === 5) { const i = filOldest(F); if (i >= 0) filSnap(M, F, i, 'back'); }
      if (f >= 5 && f <= 20) { const u = (f - 4) / 17; F.vy = (Math.min(0, -46 * 4 * u * (1 - u)) - F.y) / DT - statsOf(F).gravity * F.grav * DT; }
    },
  },
  HD: {
    name: 'Oito Tamancos', special: true, multi: true, s: 11, a: 21, r: 20,
    desc: 'As patas varrem o chão em sequência, da de trás para a da frente: três acertos baixos, e o último derruba. Precisa ser defendido agachado e dá tempo de pular.',
    anim: [[0, 'ready'], [8, 'filEightW', 'o'], [11, { p: 'filEight', gh: 0.4 }, 'snap'], [16, 'filEightW', 'sine'], [20, { p: 'filEight', gh: 0.4 }, 'snap'], [25, 'filEightW', 'sine'], [29, { p: 'filSweep', gh: 0.7 }, 'snap'], [34, 'filSweep'], [52, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [9, 160], [30, 200], [33, 0]],
    pat: [[2, 2, 11, 14, 96, -10], [5, 3, 12, 15, 84, -8], [1, 11, 20, 23, 128, -10], [4, 12, 21, 24, 118, -8], [0, 20, 29, 36, 160, -12], [3, 21, 29, 36, 150, -8]],
    hits: [
      { f: 11, n: 3, box: [-10, -44, 122, 44], dmg: 24, stun: 22, bstun: 14, kb: [70, 0], stop: 5, h: 'low', fx: 'filClog', sfx: 'filSweep' },
      { f: 20, n: 3, box: [-10, -44, 150, 44], dmg: 24, stun: 22, bstun: 14, kb: [70, 0], stop: 5, h: 'low', fx: 'filClog', sfx: 'filSweep' },
      { f: 29, n: 3, box: [0, -46, 170, 46], dmg: 36, stun: 24, bstun: 16, kb: [260, 0], kd: true, stop: 8, h: 'low', fx: 'filClog', sfx: 'filSweep', big: 1 },
    ],
    ev: [[11, 'filSweepFx', { x: 100 }], [20, 'filSweepFx', { x: 128 }], [29, 'filSweepFx', { x: 160, big: 1 }]], cancel: ['X'], cw: [29, 38],
  },
  HB: {
    name: 'Laçada', special: true, s: 13, a: 4, r: 20,
    desc: 'Laça o rival e amarra o fio no alfinete mais próximo. Por 80 quadros, quem passar de 240 de distância é puxado de volta devagar. Qualquer golpe do rival corta a laçada.',
    anim: [[0, 'ready'], [9, 'filLassoW', 'o'], [13, { p: 'filLasso', gh: 0.6 }, 'snap'], [18, 'filLasso'], [24, 'filLassoTie', 'o'], [37, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [8, 0], [9, 260], [14, 0]], pat: [[0, 5, 13, 19, 158, -98]],
    hits: [{ f: 13, n: 4, box: [6, -150, 172, 104], dmg: 54, stun: 24, bstun: 15, kb: [120, 0], stop: 8, h: 'mid', fx: 'filLace', sfx: 'filLace', big: 1, filLeash: 1 }],
    ev: [[4, 'filLassoFx'], [13, 'filLassoGoFx']], cancel: ['X'], cw: [13, 26],
  },
  JS: {
    name: 'Descer pelo Fio', special: true, s: 21, a: 24, r: 4, air: true, landLag: 9, landEnds: true, cancel: [], tierCancel: false,
    desc: 'No ar, prende um fio no alto e fica pendurada por 20 quadros. Depois cai com as patas para baixo: reto, ou em diagonal se segurar para um lado. Uma vez por salto.',
    anim: [[0, 'filApex'], [4, 'filHang', 'o'], [12, { p: 'filHang', ln: -4, hd: 4 }, 'sine'], [18, { p: 'filDiveW', aux: 2 }, 'o'], [21, { p: 'filDrop', gh: 0.8 }, 'snap'], [45, { p: 'filDrop', gh: 0.5 }], [49, { p: 'filDrop', gh: 0 }]],
    pat: [[0, 16, 21, 60, 44, 20], [1, 16, 21, 60, 22, 34], [2, 16, 21, 60, -8, 28], [3, 16, 21, 60, 56, 8], [4, 16, 21, 60, 34, 26], [5, 16, 21, 60, -20, 18]],
    hits: [{ f: 21, n: 24, box: [-44, -110, 112, 150], dmg: 58, stun: 22, bstun: 14, kb: [220, -120], akb: [200, 360], stop: 7, h: 'high', fx: 'filStab', sfx: 'filStab', big: 1 }],
    ev: [[1, 'filHangFx'], [21, 'filDiveFx']],
    script(M, F, O, f) {
      const g = statsOf(F).gravity * F.grav * DT;
      if (f <= 1 && !F.filHung) {
        F.filHung = 1; F.filDrop = 0;
        const y = F.y - 96;
        filLay(F, FIL_HANG, 3, F.x, y - FIL_HANG_L, F.x, y, F.x, y, 0);
      }
      if (f <= FIL_HANG_T) {
        const u = Math.max(0, 1 - f / 5);
        F.vx *= 0.7; F.vy = -g - 90 * u;
        const dir = held(F, IN.RIGHT) ? 1 : held(F, IN.LEFT) ? -1 : 0;
        F.filDrop = dir;
        if (filLive(F, FIL_HANG)) { const o = filAt(FIL_HANG, 0); F.filW[o + FIL_BX] = F.x; F.filW[o + FIL_BY] = Math.min(0, F.y - 150); }
        return;
      }
      if (f === FIL_HANG_T + 1) { filSnap(M, F, FIL_HANG, 'end'); if (F.filDrop) F.face = F.filDrop; }
      F.vx = F.filDrop * 640; F.vy = 1080 - g;
    },
  },
  JSD: {
    name: 'Alfinetada', special: true, s: 10, a: 22, r: 4, air: true, landLag: 15, landEnds: true, cancel: [], tierCancel: false,
    desc: 'Junta as seis patas numa ponta só e mergulha na vertical. Bate forte em quem está embaixo e quica no ar; o pouso é lento e pode ser punido.',
    anim: [[0, 'filFall'], [6, 'filDiveW', 'o'], [10, { p: 'filDive', gh: 1 }, 'snap'], [32, { p: 'filDive', gh: 0.8 }], [36, { p: 'filDive', gh: 0 }]],
    pat: [[0, 2, 10, 60, 14, 42], [1, 2, 10, 60, 6, 46], [2, 2, 10, 60, -2, 44], [3, 2, 10, 60, 18, 38], [4, 2, 10, 60, 2, 48], [5, 2, 10, 60, -8, 40]],
    hits: [{ f: 10, n: 22, box: [-36, -96, 82, 146], dmg: 74, stun: 26, bstun: 16, kb: [240, -260], akb: [160, 820], gb: true, stop: 10, h: 'high', fx: 'filStab', sfx: 'filStab', big: 1 }],
    ev: [[10, 'filDiveFx', { big: 1 }]],
    script(M, F, O, f) {
      const g = statsOf(F).gravity * F.grav * DT;
      if (f < 10) { F.vx *= 0.8; F.vy = -g - 160 * (1 - f / 10); } else { F.vx = F.face * 90; F.vy = 1480 - g; }
    },
  },
  X: {
    name: 'A Toalha da Aposta', super: true, special: true, freeze: 18, s: 20, a: 6, r: 32, inv: [0, 21],
    desc: 'Lança todos os bilros de uma vez. Se acerta, a renda da aposta se tece em volta do rival, do centro para fora; Filó corre por quatro raios da toalha e puxa o último ponto.',
    anim: [[0, 'ready'], [7, { p: 'filTossW', glow: 0.6 }, 'o'], [16, { p: 'filTossW', hip: [-15, -84], glow: 1 }, 'sine'], [20, { p: 'filToss', gh: 1, glow: 1 }, 'snap'], [28, { p: 'filToss', glow: 0.6 }], [58, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [17, 0], [18, 760], [25, 200], [28, 0]], pat: [[0, 8, 20, 28, 170, -96], [3, 8, 20, 28, 164, -128], [1, 9, 21, 28, 150, -60]],
    hits: [{ f: 20, n: 6, box: [0, -176, 214, 168], dmg: FIL_X_OPEN, stun: 40, bstun: 24, kb: [60, -160], stop: 10, h: 'mid', fx: 'filLace', sfx: 'filLace', chip: 18, g: 60, big: 2, cine: 'filToalha' }],
    ev: [[1, 'filXCallFx'], [20, 'filXTossFx']],
  },
});

// ---------- a cinemática ----------
FIL_DEF.anims['cine.filToalha'] = {
  k: [[0, 'filToss'], [10, { p: 'filToss', glow: 0.6 }], [22, 'filKnit', 'o'], [30, 'filKnitB', 'snap'], [38, 'filKnit', 'snap'], [46, 'filKnitB', 'snap'], [54, 'filKnit', 'snap'], [62, 'filKnitB', 'snap'], [70, 'filLungeW', 'o'],
    ...FIL_X_RAYS.reduce((a, [f]) => a.concat([[f - 6, { p: 'filLineA', gh: 0.9 }, 'snap'], [f, { p: 'filLineHit', gh: 1 }, 'snap'], [f + 7, { p: 'filLineB', gh: 0.7 }, 'sine']]), []),
    [158, { p: 'filLand', gh: 0 }, 'o'], [168, 'filGatherW', 'o'], [178, { p: 'filGather', glow: 0.8 }, 'sine'], [FIL_X_FINAL, { p: 'filXLast', gh: 1, glow: 1 }, 'snap'], [204, { p: 'filXLast', glow: 0.4 }], [216, 'filGlasses', 'o'], [222, { p: 'filGlasses', hF: [22, -38], hd: -4 }, 'snap'], [236, 'ready', 'sine']],
  blend: 2,
};
const filXAt = (cx, f, deg, r) => { const a = deg * MG_PI / 180; return [cx + f * mgCos(a) * r, Math.min(0, FIL_X_CY - mgSin(a) * r + 70)]; };
CINE.filToalha = {
  len: FIL_X_LEN, aAnim: 'cine.filToalha',
  vAnim: [[0, 'cineHit'], [22, 'airHit'], [50, 'cineHitLoop'], ...FIL_X_RAYS.map(([f]) => [f, 'cineHit']), [162, 'cineHitLoop']],
  setup(M, A, D) {
    filInit(M, A);
    const f = A.face, lim = ARENA.half - ARENA.wallPad - FIL_X_R - 60, cx = clamp(D.x, -lim, lim), at = d => filXAt(cx, f, d, FIL_X_R);
    emit(M, 'filXSetup', A, { target: D.slot, cx, cy: FIL_X_CY, r: FIL_X_R, side: f });
    const a = [[0, A.x, A.y], [12, A.x, A.y], [26, cx - f * 214, 0, 'o'], [70, cx - f * 214, 0, 'sine']];
    for (const [q, , d0, d1] of FIL_X_RAYS) { const s = at(d0), e = at(d1); a.push([q - 7, s[0], s[1], 'o'], [q + 6, e[0], e[1], 'i2']); }
    a.push([160, cx - f * 214, 0, 'o'], [FIL_X_FINAL, cx - f * 214, 0, 'sine'], [FIL_X_LEN, cx - f * 224, 0, 'sine']);
    return { a, v: [[0, D.x, D.y], [26, cx, FIL_X_CY + 86, 'o'], ...FIL_X_RAYS.map(([q], k) => [q + 3, cx + f * (k % 2 ? -10 : 10), FIL_X_CY + 86 - (k % 2) * 8, 'o']), [160, cx, FIL_X_CY + 86, 'sine'], [FIL_X_FINAL - 1, cx, FIL_X_CY + 96, 'sine']] };
  },
  events: [
    [8, 'filXWeave'], ...FIL_X_RAYS.map(([q], k) => [q - 7, 'filXRun', { k }]),
    ...FIL_X_RAYS.map(([q, dmg], k) => [q, 'dmg', { dmg, fx: 'filStab', sfx: 'filStab', big: k === 3 ? 1 : 0 }]),
    [168, 'filXPull'],
  ],
  final: { f: FIL_X_FINAL, hit: { dmg: FIL_X_FINAL_DMG, stun: 44, kb: [620, -620], akb: [620, -640], wb: true, stop: 20, h: 'high', fx: 'filXFinal', sfx: 'filXFinal', big: 2 } },
  cam: [[0, 'mid', 0.95], [26, 'mid', 0.78], [70, 'mid', 0.74], [150, 'mid', 0.74], [172, 'mid', 0.86], [FIL_X_FINAL, 'mid', 0.9], [206, 'attacker', 1.05], [FIL_X_LEN, 'attacker', 1.05]],
};

// ---------- IA ----------
const filTouching = F => { for (let i = 0; i < FIL_MAX; i++) if (filLive(F, i) && F.filW[filAt(i, FIL_ON)] > 0) return true; return false; };
function filAiHook(AI, M, F, O, dist) {
  if (!F.filW || !aiFree(F) || F.y < pisoY(F) || M.phase !== 'fight') return undefined;
  const R = aiRand(AI), n = filCount(F), ground = O.y > pisoY(O) - 10, busy = O.st === 'down' || O.st === 'getup';
  const i = filPick(F);
  // o rival encostado, fora do alcance da mão dele e com dois ou três fios: fecha a renda
  if (n >= 2 && dist > 120 && filTouching(F) && R < (n === FIL_MAX ? 0.7 : 0.45)) return aiPress(AI, F, 'SD');
  // o fio vibra e o rival está no caminho: corre
  if (i >= 0 && F.filTense > 0 && (O.x - F.x) * F.face > 40 && R < 0.4) return aiPress(AI, F, 'SF');
  // fio pronto com o rival na linha
  if (i >= 0 && ground && dist > 130 && dist < 330 && R < 0.05) return aiPress(AI, F, 'SF');
  // o salto entrando por cima
  if (!ground && O.vy > 0 && dist < 150 && O.y < -90 && R < 0.12) return aiPress(AI, F, 'SU');
  // um fio cedo, e sempre que houver espaço
  if (n === 0 && dist > 170 && R < 0.12) return aiPress(AI, F, 'SN');
  if (n < FIL_MAX && (dist > 200 || busy) && R < 0.14) return aiPress(AI, F, R < 0.02 ? 'SU' : 'SN');
  if (!F.filLeash && dist > 90 && dist < 165 && ground && R < 0.012) return aiPress(AI, F, 'HB');
  return undefined;
}
AI_PLUS.filo = {
  plan: 'rush', range: 140, keep: 230,
  poke: ['L1', 'LF', 'K', 'KF', 'KD'], far: ['SN', 'SF'], mid: ['SN', 'SF', 'HF', 'KF'], approach: ['HF', 'SF', 'LF', 'KF'],
  antiAir: ['SU', 'HU', 'LU', 'KU'],
  combos: [['L1', 'L2', 'LC'], ['LF', 'LF2', 'LCF'], ['LD', 'LD2', 'LCD'], ['LU', 'LU2', 'LCU'], ['LB', 'LB2', 'LCB'], ['K', 'K2', 'KC'], ['KF', 'KF2', 'KCF'], ['KD', 'KD2', 'KCD'], ['KU', 'KU2', 'KCU'], ['KB', 'KB2', 'KCB'], ['L1', 'L2', 'H'], ['L1', 'L2', 'SF'], ['L1', 'L2', 'HU', 'J', 'JL', 'JK']],
  punish: [['L1', 'L2', 'LC'], ['K', 'K2', 'KC'], ['HF'], ['L1', 'L2', 'H'], ['LF', 'LF2', 'LCF']],
  aiHook: filAiHook,
};
