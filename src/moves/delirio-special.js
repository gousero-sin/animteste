// Delírio — especiais, ↓ e ← pesado, os golpes especiais no ar, o supremo PESADELO DE MIL FORMAS (com a cena) e a IA.
//  SN Bolha de Febre · SF Passo Errado · SD Febre Alta · SU Gargalhada que Sobe (com Asas: `SU~A`) · SB Derreter ·
//  HD Termômetro Quebrado · HB Abraço do Pesadelo · JS Revoada (com Asas: `JS~A` Mergulho em Espiral) · JSD Queda Mole · X.
// Projéteis: dlrBolha, dlrEspinho, dlrMariposa, dlrOnda (do JHD), dlrEstouro; desenho em fx/delirio-extra.js.
'use strict';

// o supremo: a abertura, o tentáculo (2), a pinça (3), as asas (6), a cauda (2) e o golpe final (total 280; +20 com a
// Febre acima de 75 ao ativar)
const DLR_X_LEN = 300, DLR_X_FINAL = 272, DLR_X_OPEN = 14, DLR_X_FINAL_DMG = 52, DLR_X_HOT = 750, DLR_X_BONUS = 20;
const DLR_X_TENT = [[40, 18], [54, 18]];
const DLR_X_PINCA = [[84, 22], [98, 22], [112, 22]];
const DLR_X_ASAS = [[146, 10], [156, 10], [166, 10], [176, 10], [186, 10], [196, 10]];
const DLR_X_CAUDA = [[222, 26], [240, 26]];
// a forma que o corpo mostra em cada trecho da cena (a vista lê esta tabela; 0 = humano)
const DLR_X_FORMS = [[0, 0], [26, DLR_TENT], [70, DLR_PINCA], [128, DLR_ASAS], [206, DLR_CAUDA], [256, 0]];
const DLR_X_SNAP2 = 256, DLR_X_GLASS = 262;
const dlrXFormAt = f => { let v = 0; for (const [g, form] of DLR_X_FORMS) if (f >= g) v = form; return v; };

Object.assign(DLR_DEF.poses, dlrPoses({
  // bolha: os dedos na boca e o sopro com a mão aberta
  dlrBlowW: { hip: [-6, -84], ln: -6, hd: -6, hF: [14, -28], hB: [-6, 26], fF: [30, 0], fB: [-36, 0], glow: 0.3 },
  dlrBlow: { hip: [6, -82], ln: 10, hd: 4, hF: [42, -30], hB: [-10, 24], fF: [38, 0], fB: [-34, 0], glow: 0.6, aux: 1 },
  // passo errado: recua o corpo e a palma sai de onde ele não estava
  dlrGlitchW: { hip: [-10, -82], ln: -8, hd: 10, hF: [-6, 10], hB: [10, 26], fF: [30, 0], fB: [-42, 0] },
  dlrGlitch: { hip: [26, -74], ln: 28, hd: -4, hF: [64, -16], hB: [-30, 18], fF: [74, 0], fB: [-34, -4], glow: 0.8, aux: 1 },
  // febre alta: encolhe abraçando a barriga e se arqueia quando a forma nasce
  dlrBoilW: { hip: [0, -70], ln: 30, hd: 24, hF: [10, 24], hB: [4, 26], fF: [32, 0], fB: [-34, 0], glow: 0.6 },
  dlrBoil: { hip: [0, -90], ln: -24, hd: -28, hF: [46, -40], hB: [-44, -36], fF: [28, 0], fB: [-28, 0], glow: 1, aux: 2 },
  // gargalhada: agacha e a cabeça vai para trás com os braços erguidos
  dlrLaughUpW: { hip: [-2, -60], ln: 20, hd: 18, hF: [24, 24], hB: [-10, 28], fF: [34, 0], fB: [-36, 0], glow: 0.4 },
  dlrLaughUp: { hip: [0, -92], ln: -14, hd: -32, hF: [30, -56], hB: [-24, -52], fF: [24, 0], fB: [-24, -2], glow: 1 },
  // derreter: ressurge da poça
  dlrRiseUp: { hip: [0, -88], ln: -12, hd: -16, hF: [30, -40], hB: [-20, -30], fF: [26, 0], fB: [-26, 0], glow: 0.8 },
  // termômetro: erguido com as duas mãos e quebrado no chão
  dlrThermoW: { hip: [-4, -86], ln: -14, hd: -14, hF: [14, -62], hB: [6, -60], fF: [30, 0], fB: [-36, 0], glow: 0.4 },
  dlrThermoSmash: { hip: [8, -50], ln: 50, hd: 24, hF: [50, 46], hB: [40, 48], fF: [44, 0], fB: [-40, 0], glow: 1 },
  // abraço: os braços abrem, fecham em volta e apertam
  dlrHugW: { hip: [-4, -82], ln: 6, hd: 0, hF: [50, -30], hB: [40, -40], fF: [36, 0], fB: [-38, 0] },
  dlrHug: { hip: [18, -80], ln: 16, hd: -6, hF: [52, -8], hB: [48, -2], fF: [56, 0], fB: [-36, 0], glow: 0.5, aux: 1 },
  dlrHugSqueeze: { hip: [14, -84], ln: -4, hd: -14, hF: [40, -12], hB: [38, -8], fF: [50, 0], fB: [-34, 0], glow: 1, aux: 2 },
  dlrHugThrow: { hip: [24, -78], ln: 26, hd: 0, hF: [64, -20], hB: [58, -14], fF: [66, 0], fB: [-38, -4], glow: 0.6 },
  // revoada: a mão varre para baixo e solta as mariposas
  dlrRevoadaW: { hip: [0, -92], ln: -10, hd: 4, hF: [-10, -40], hB: [20, 10], fF: [20, -34], fB: [-12, -22], glow: 0.3 },
  dlrRevoada: { hip: [0, -90], ln: 22, hd: -6, hF: [58, 18], hB: [-30, -10], fF: [20, -36], fB: [-12, -18], glow: 0.8, aux: 1 },
  // queda mole: o corpo de pano, cada membro para um lado
  dlrRagdoll: { hip: [0, -86], ln: 30, hd: 40, hF: [44, 26], hB: [-38, 36], fF: [36, -30], fB: [-26, -10], glow: 0.3 },
  dlrRagdoll2: { hip: [0, -86], ln: -20, hd: -36, hF: [-30, -30], hB: [40, -24], fF: [-10, -40], fB: [30, -20] },
  // supremo: o braço estendido antes do estalo, a regência e o acordar
  dlrXSnapW: { hip: [-4, -86], ln: -6, hd: -10, hF: [46, -36], hB: [-10, 26], fF: [26, 0], fB: [-30, 0], glow: 0.5 },
  dlrXConduct: { hip: [0, -90], ln: -10, hd: -16, hF: [44, -44], hB: [-40, -46], fF: [24, 0], fB: [-24, 0], glow: 1, aux: 2 },
}));

// ---------- projéteis ----------
// a bolha estoura em três espinhos de vidro em leque, de onde ela estiver
function dlrBurst(M, P, A) {
  if (P.o.burst) return;
  P.o.burst = 1;
  const D = M.fighters[1 - A.slot];
  for (let k = 0; k < 3; k++) spawnProjectile(M, A, D, 'dlrEspinho', { x: P.x, y: P.y, k, dir: P.face });
  emit(M, 'dlrBurst', A, { px: P.x, py: P.y });
}
PROJ.dlrBolha = {
  life: 90, hits: 1, limit: 1,
  hit: { dmg: 16, stun: 24, bstun: 14, kb: [60, 0], akb: [60, -240], stop: 5, h: 'mid', fx: 'dlrBubble', sfx: 'dlrPop', chip: 2 },
  init(M, P, F) { P.x = F.x + F.face * 58; P.y = F.y - 122; P.o.y0 = P.y; P.vx = F.face * 300; P.face = F.face; },
  // flutua devagar, subindo e descendo; no fim da vida estoura sozinha
  step(M, P) {
    P.x += P.vx * DT; P.vx *= 0.995;
    P.y = Math.min(-30, P.o.y0 + mgSin(P.t * 0.16) * 10);
    if (P.t >= P.life) dlrBurst(M, P, M.fighters[P.owner]);
  },
  box(P) { return [P.x - 24, P.y - 24, 48, 48]; },
  onContact(M, P, r, A) { if (r === 'hit' || r === 'block') dlrBurst(M, P, A); },
};
const DLR_SPIKE_A = [-0.45, 0, 0.45];
PROJ.dlrEspinho = {
  life: 16, hits: 1, noClash: true, worldOut: true,
  hit: { dmg: 12, stun: 16, bstun: 10, kb: [160, 0], akb: [140, -280], stop: 3, h: 'mid', fx: 'dlrGlass', sfx: 'dlrGlass', chip: 2 },
  init(M, P, F, O, o) {
    const a = DLR_SPIKE_A[o.k] || 0;
    P.x = o.x; P.y = o.y; P.face = o.dir;
    P.vx = o.dir * 1000 * mgCos(a); P.vy = 1000 * mgSin(a);
  },
  step(M, P) { P.x += P.vx * DT; P.y = Math.min(-6, P.y + P.vy * DT); },
  box(P) { return [P.x - 14, P.y - 10, 28, 20]; },
};
// mariposas de papel: descem em diagonal batendo as asas (a altura treme) e morrem no chão
PROJ.dlrMariposa = {
  life: 54, hits: 1,
  hit: { dmg: 16, stun: 18, bstun: 10, kb: [200, 0], akb: [180, -300], stop: 4, h: 'mid', fx: 'dlrMoth', sfx: 'dlrMoth', chip: 2 },
  init(M, P, F, O, o) {
    const k = o.k || 0, a = 0.42 + 0.2 * k;
    P.x = F.x + F.face * 40; P.y = F.y - 110; P.face = F.face;
    P.vx = F.face * 640 * mgCos(a); P.vy = 640 * mgSin(a); P.o.ph = k * 2.1;
  },
  step(M, P) {
    P.x += P.vx * DT; P.y += P.vy * DT + mgSin(P.t * 0.5 + P.o.ph) * 1.6;
    if (P.y >= -8) { P.y = -8; P.t = P.life; }
  },
  box(P) { return [P.x - 18, P.y - 14, 36, 28]; },
};
// a onda de calor da Queda de Febre (JHD) no pouso
PROJ.dlrOnda = {
  life: 6, hits: 1, noReflect: true, noClash: true,
  hit: { dmg: 20, stun: 22, bstun: 11, kb: [300, 0], akb: [260, -320], stop: 5, h: 'low', fx: 'dlrHeat', sfx: 'dlrHeat' },
  init(M, P, F) { P.x = F.x; P.y = -24; P.vx = 0; P.face = F.face; },
  step() {},
  box(P) { return [P.x - 160, -60, 320, 60]; },
};
// a carne-fumaça que explode no pouso da Queda Mole
PROJ.dlrEstouro = {
  life: 8, hits: 1, noReflect: true, noClash: true,
  hit: { dmg: 30, stun: 26, bstun: 12, kb: [380, -420], akb: [340, -560], stop: 7, h: 'mid', fx: 'dlrSplat', sfx: 'dlrSplat', big: 1, chip: 3 },
  init(M, P, F) { P.x = F.x; P.y = -40; P.vx = 0; P.face = F.face; },
  step() {},
  box(P) { return [P.x - 130, -150, 260, 150]; },
};

// ---------- roteiros ----------
// passo errado: o quadro que falta — reaparece até 170 à frente, sem passar do rival
function dlrWrongStep(M, F, O) {
  const Q = dlrFoe(O), x0 = F.x, lim = dlrLim();
  let nx = F.x + F.face * 170;
  if ((Q.x - F.x) * F.face > 0) {
    const stop = Q.x - F.face * 60;
    nx = F.face > 0 ? Math.min(nx, stop) : Math.max(nx, stop);
  }
  if ((nx - F.x) * F.face < 0) nx = F.x;
  F.x = clamp(nx, -lim, lim);
  emit(M, 'dlrBlink', F, { x0, x1: F.x, y: F.y, step: 1 });
}
// derreter: a poça passa por baixo do rival e ele ressurge do outro lado (se o rival estiver perto e no chão)
function dlrMeltCross(M, F, O) {
  const Q = dlrFoe(O), lim = dlrLim() - 20;
  if (Math.abs(Q.x - F.x) > 300 || Q.y < -60) return;
  const nx = clamp(Q.x + F.face * 70, -lim, lim);
  if (Math.abs(nx - Q.x) < 35) return;
  emit(M, 'dlrMeltMove', F, { x0: F.x, x1: nx });
  F.x = nx; F.vx = 0; F.dlrMeltAt = F.mvAt;
}

Object.assign(MOVES.delirio, {
  SN: {
    name: 'Bolha de Febre', s: 12, a: 4, r: 22, special: true,
    desc: 'Sopra uma bolha de sonho que flutua devagar à frente. No rival (ou no fim do caminho) ela estoura em três espinhos de vidro em leque.',
    anim: [[0, 'ready'], [6, { p: 'dlrBlowW', gh: 0.2 }, 'o'], [12, { p: 'dlrBlow', gh: 0.7 }, 'snap'], [16, 'dlrBlow'], [26, { p: 'dlrReady', gh: 0 }, 'o'], [38, 'ready', 'sine']],
    proj: [[12, 'dlrBolha']],
    ev: [[4, 'dlrFeverFx'], [12, 'dlrBlowFx']],
    cancel: ['X'], cw: [12, 28],
  },
  SF: {
    name: 'Passo Errado', s: 12, a: 6, r: 18, special: true,
    desc: 'Um passo que pula quadros: ele some e reaparece até 170 à frente (sem passar do rival) e a palma atravessa o peito dele. Some no meio do passo e atravessa projéteis.',
    anim: [[0, 'ready'], [6, { p: 'dlrGlitchW', gh: 0.3 }, 'o'], [9, { p: 'dlrGlitchW', vis: 0.15, gh: 0.6 }, 'snap'], [11, { p: 'dlrGlitch', vis: 0.15 }],
      [12, { p: 'dlrGlitch', vis: 1, gh: 1 }, 'snap'], [18, 'dlrGlitch'], [26, { p: 'dlrPokeEnd', gh: 0 }, 'o'], [36, 'ready', 'sine']],
    vel: [[0, 0], [4, 160], [8, 0]],
    pinv: [6, 12],
    hits: [{ f: 12, n: 6, box: [0, -170, 130, 140], dmg: 58, stun: 26, bstun: 14, kb: [420, -80], akb: [380, -420], stop: 8, h: 'mid', fx: 'dlrPalm', sfx: 'dlrPalm', chip: 5 }],
    ev: [[6, 'dlrGlitchFx'], [12, 'dlrPalmFx']],
    script(M, F, O, f) { if (f === 10) dlrWrongStep(M, F, O); },
    cancel: ['X'], cw: [12, 28],
  },
  SD: {
    name: 'Febre Alta', s: 10, a: 6, r: 22, special: true, cd: 100, whiffCancel: true,
    desc: 'O corpo borbulha e a próxima forma da Roda nasce no lugar dela (+25 de Febre); a carne que estoura empurra quem estiver perto. Do quadro 20 em diante sai direto num golpe de base — já com a forma nova. Recarga de 1,7 s.',
    anim: [[0, 'ready'], [4, { p: 'dlrBoilW', gh: 0.2 }, 'o'], [10, { p: 'dlrBoil', gh: 0.9 }, 'snap'], [16, 'dlrBoil'], [26, { p: 'dlrReady', gh: 0 }, 'o'], [38, 'ready', 'sine']],
    hits: [{ f: 10, n: 6, box: [-100, -190, 200, 190], dmg: 24, stun: 24, bstun: 12, kb: [300, -200], akb: [260, -460], stop: 6, h: 'mid', fx: 'dlrBoil', sfx: 'dlrBoil', chip: 3 }],
    ev: [[2, 'dlrBoilFx']],
    script(M, F, O, f) { if (f === 10) dlrMutate(M, F, 'sd'); },
    cancel: ['L1', 'LF', 'LD', 'H', 'HF', 'K', 'KD', 'KB', 'X'], cw: [20, 36],
  },
  SU: {
    name: 'Gargalhada que Sobe', s: 7, a: 10, r: 24, special: true,
    desc: 'Joga a cabeça para trás e a gargalhada sobe à frente como uma coluna: antiaéreo de dois acertos, invulnerável no começo. Com Asas ele sobe junto batendo as asas.',
    anim: [[0, 'ready'], [3, { p: 'dlrLaughUpW', gh: 0.2 }, 'o'], [7, { p: 'dlrLaughUp', gh: 0.9 }, 'snap'], [17, { p: 'dlrLaughUp', glow: 0.6 }], [28, { p: 'dlrReady', gh: 0 }, 'o'], [41, 'ready', 'sine']],
    inv: [1, 8],
    hits: [
      { f: 7, n: 4, box: [10, -200, 120, 200], dmg: 30, stun: 26, bstun: 12, kb: [40, -820], akb: [40, -860], stop: 5, h: 'mid', fx: 'dlrLaugh', sfx: 'dlrLaugh' },
      { f: 12, n: 5, box: [10, -330, 130, 330], dmg: 40, stun: 30, bstun: 14, kb: [100, -1000], akb: [100, -1050], stop: 8, h: 'mid', fx: 'dlrLaugh', sfx: 'dlrLaughHi', big: 1, chip: 4 },
    ],
    ev: [[3, 'dlrGiggleFx'], [7, 'dlrLaughFx']],
    cancel: ['X'], cw: [12, 30],
  },
  'SU~A': {
    name: 'Gargalhada que Sobe (Asas)', s: 7, a: 12, r: 22, special: true, landEnds: true, landLag: 10,
    desc: 'Com Asas: ele sobe junto com a gargalhada, batendo as asas de mariposa, e leva o rival mais alto.',
    anim: [[0, 'ready'], [3, { p: 'dlrLaughUpW', gh: 0.2 }, 'o'], [7, { p: 'dlrWingUp', gh: 1 }, 'snap'], [13, { p: 'dlrLaughUp', fF: [16, -30], fB: [-14, -20], glow: 1 }, 'o'],
      [22, 'dlrApex', 'sine'], [32, { p: 'dlrFall', gh: 0 }, 'o'], [41, 'dlrFall']],
    impulse: [[7, -1250, 80]],
    inv: [1, 9],
    hits: [
      { f: 7, n: 4, box: [-20, -200, 140, 200], dmg: 30, stun: 26, bstun: 12, kb: [40, -1100], akb: [40, -1100], stop: 5, h: 'mid', fx: 'dlrLaugh', sfx: 'dlrLaugh' },
      { f: 13, n: 6, box: [-30, -230, 150, 230], dmg: 40, stun: 30, bstun: 14, kb: [160, -900], akb: [160, -950], stop: 8, h: 'mid', fx: 'dlrLaugh', sfx: 'dlrLaughHi', big: 1, chip: 4 },
    ],
    ev: [[3, 'dlrGiggleFx'], [7, 'dlrLaughFx'], [7, 'dlrFlapFx']],
    cancel: ['X'], cw: [13, 30],
  },
  SB: {
    name: 'Derreter', s: 6, a: 16, r: 18, special: true, cd: 90, noPush: [3, 22],
    desc: 'Derrete numa poça (invulnerável do 3 ao 22) que escorre à frente e derruba baixo. Com o rival perto e no chão, a poça passa por baixo dele e ressurge do outro lado, virada para ele. Recarga de 1,5 s.',
    anim: [[0, 'ready'], [3, { p: 'dlrSink', gh: 0.3 }, 'o'], [6, { p: 'dlrPuddle', vis: 0.85 }, 'o'], [20, { p: 'dlrPuddle', vis: 0.85 }], [24, { p: 'dlrRiseUp', vis: 1, gh: 0.8 }, 'snap'], [30, 'dlrRiseUp'], [40, 'ready', 'sine']],
    vel: [[0, 0], [6, 480], [16, 480], [20, 0]],
    inv: [3, 22],
    hits: [{ f: 6, n: 16, box: [-80, -50, 160, 50], dmg: 44, stun: 34, bstun: 12, kb: [80, -560], akb: [80, -600], stop: 7, h: 'low', fx: 'dlrMelt', sfx: 'dlrMelt', chip: 4 }],
    ev: [[3, 'dlrMeltFx'], [22, 'dlrEmergeFx']],
    script(M, F, O, f) {
      if (f === 12) F.dlrMeltGo = F.mvAt;
      if (F.dlrMeltAt === F.mvAt && f > 12 && f < 22) F.vx = 0;
      if (f === 22) F.face = dlrSide(dlrFoe(O).x - F.x, F.face);
    },
    cancel: ['X'], cw: [22, 34],
  },
  HD: {
    name: 'Termômetro Quebrado', s: 16, a: 6, r: 20, cd: 60,
    desc: 'Ergue o termômetro do peito e o quebra no chão: a onda de calor empurra para longe e a Febre sobe 25. Recarga de 1 s.',
    anim: [[0, 'ready'], [6, { p: 'dlrThermoW', gh: 0.2 }, 'o'], [13, 'dlrThermoW'], [16, { p: 'dlrThermoSmash', gh: 1 }, 'snap'], [22, 'dlrThermoSmash'], [32, { p: 'dlrCrouch', gh: 0 }, 'o'], [42, 'ready', 'sine']],
    hits: [{ f: 16, n: 6, box: [-170, -160, 340, 160], dmg: 40, stun: 26, bstun: 14, kb: [560, -300], akb: [520, -520], stop: 8, h: 'mid', fx: 'dlrHeat', sfx: 'dlrThermo', big: 1, chip: 4 }],
    ev: [[6, 'dlrThermoUpFx'], [16, 'dlrHeatFx']],
    script(M, F, O, f) { if (f === 16) { dlrFever(M, F, DLR_FV_MUT); emit(M, 'dlrThermoBreak', F, {}); } },
    cancel: ['X'], cw: [16, 34],
  },
  // o abraço: agarra (não se defende; janela 8 a 11), aperta no 18 (o lugar vazio muta: onContact) e empurra no 28
  HB: {
    name: 'Abraço do Pesadelo', s: 8, a: 22, r: 24, multi: true,
    desc: 'Agarra (não se defende), aperta o rival contra o peito — o lugar vazio mais perto do corpo muta na hora — e o empurra longe. Errando, fica de braços abertos no vazio.',
    anim: [[0, 'ready'], [4, { p: 'dlrHugW', gh: 0.2 }, 'o'], [8, { p: 'dlrHug', gh: 0.6 }, 'snap'], [12, 'dlrHug'], [16, { p: 'dlrHugSqueeze', gh: 0.4 }, 'o'], [18, 'dlrHugSqueeze', 'snap'],
      [24, 'dlrHug', 'sine'], [28, { p: 'dlrHugThrow', gh: 0.8 }, 'snap'], [30, 'dlrHugThrow'], [40, { p: 'dlrPokeEnd', gh: 0 }, 'o'], [54, 'ready', 'sine']],
    vel: [[0, 0], [3, 300], [8, 0]],
    hits: [
      { f: 8, n: 4, box: [10, -170, 96, 170], grab: true, unblock: true, dmg: 20, stun: 60, bstun: 10, kb: [0, 0], akb: [0, 0], stop: 6, h: 'mid', fx: 'dlrHug', sfx: 'dlrHug' },
      { f: 18, n: 2, box: [-20, -200, 160, 200], unblock: true, dmg: 22, stun: 40, bstun: 10, kb: [0, 0], akb: [0, 0], stop: 8, h: 'mid', fx: 'dlrSqueeze', sfx: 'dlrSqueeze', dlrHug: 1 },
      { f: 28, n: 2, box: [-20, -200, 180, 200], unblock: true, dmg: 28, stun: 30, bstun: 12, kb: [420, -380], akb: [420, -520], stop: 10, h: 'mid', fx: 'dlrHugEnd', sfx: 'dlrHugEnd', big: 1 },
    ],
    ev: [[4, 'dlrHugWFx'], [18, 'dlrSqueezeFx']],
    script(M, F, O, f) {
      if (f === 12 && !(F.hitMask & 1)) { F.hitMask |= 6; F.mf = 30; F.af = 30; return; }
      if (!(F.hitMask & 1)) return;
      if (dlrPin(M, F, O, f, 9, 28, 'dlrHugged') && f < 28) dlrCarryAhead(F, O, 46, 0.5);
    },
    cancel: ['X'], cw: [30, 44],
  },
  // ---------- no ar ----------
  JS: {
    name: 'Revoada', s: 10, a: 8, r: 16, air: true, landLag: 8, special: true,
    desc: 'No ar, a mão varre para baixo e solta três mariposas de papel que descem em diagonal. Com Asas vira o Mergulho em Espiral.',
    anim: [[0, 'dlrFall'], [5, { p: 'dlrRevoadaW', gh: 0.2 }, 'o'], [10, { p: 'dlrRevoada', gh: 0.8 }, 'snap'], [18, 'dlrRevoada'], [34, { p: 'dlrFall', gh: 0 }, 'sine']],
    impulse: [[10, -220, -60]],
    proj: [[10, 'dlrMariposa', { k: 0 }], [12, 'dlrMariposa', { k: 1 }], [14, 'dlrMariposa', { k: 2 }]],
    ev: [[5, 'dlrMothCallFx'], [10, 'dlrRevoadaFx']],
  },
  'JS~A': {
    name: 'Mergulho em Espiral', s: 10, a: 8, r: 16, air: true, landEnds: true, landLag: 12, special: true,
    desc: 'Com Asas: sobe um palmo, fecha as asas e mergulha girando em diagonal; crava quem está embaixo e o faz quicar.',
    anim: [[0, 'dlrFall'], [4, { p: 'dlrWingUp', gh: 0.3 }, 'o'], [10, { p: 'dlrSpiral', rot: 0, gh: 0.8 }, 'snap'], [18, { p: 'dlrSpiral', rot: 360 }], [26, { p: 'dlrSpike', rot: 360 }, 'o'], [34, { p: 'dlrFall', rot: 360, gh: 0 }, 'sine']],
    impulse: [[4, -300, 0], [10, 1250, 720]],
    hits: [{ f: 10, n: 8, box: [-40, -170, 150, 190], dmg: 66, stun: 28, bstun: 14, kb: [240, 0], akb: [200, 700], gb: true, stop: 9, h: 'high', fx: 'dlrDive', sfx: 'dlrDive', big: 1, chip: 5 }],
    ev: [[4, 'dlrFlapFx'], [10, 'dlrDiveFx']],
  },
  JSD: {
    name: 'Queda Mole', s: 6, a: 30, r: 14, air: true, landEnds: true, landLag: 14, special: true,
    desc: 'No ar, desmancha como um boneco de pano e despenca reto; no pouso explode em carne-fumaça em volta.',
    anim: [[0, 'dlrFall'], [4, { p: 'dlrRagdoll2', gh: 0.2 }, 'o'], [6, 'dlrRagdoll', 'snap'], [14, { p: 'dlrRagdoll2', rot: -20 }, 'sine'], [22, { p: 'dlrRagdoll', rot: 10 }, 'sine'],
      [30, { p: 'dlrRagdoll2', rot: -10 }, 'sine'], [50, 'dlrRagdoll', 'sine']],
    impulse: [[0, -100, 0], [6, 1500, 60]],
    hits: [{ f: 6, n: 30, box: [-50, -160, 120, 170], dmg: 34, stun: 24, bstun: 12, kb: [160, 0], akb: [120, 600], stop: 6, h: 'high', fx: 'dlrFlop', sfx: 'dlrFlop', chip: 3 }],
    ev: [[2, 'dlrRagFx']],
    onLand(M, F, O) {
      spawnProjectile(M, F, O, 'dlrEstouro', {});
      emit(M, 'mvfx', F, { name: 'dlrSplatFx', o: {}, mv: 'JSD' });
    },
  },
  // ---------- supremo ----------
  X: {
    name: 'Pesadelo de Mil Formas', super: true, special: true, freeze: 18,
    desc: 'Estala os dedos e a tela derrete: o rival cai dentro da febre dele. O tentáculo prende, a pinça esmaga, as asas o erguem num redemoinho de pó de mariposa e a cauda o bate no chão. O segundo estalo recompõe o mundo como um vidro que volta inteiro. Com a Febre acima de 75 ao ativar, +20 de dano.',
    s: 14, a: 6, r: 24,
    anim: [[0, 'ready'], [6, { p: 'dlrXSnapW', gh: 0.3 }, 'o'], [14, { p: 'dlrSnap', gh: 0.8 }, 'snap'], [20, 'dlrSnap'], [30, { p: 'dlrReady', gh: 0 }, 'o'], [44, 'ready', 'sine']],
    hits: [{ f: 14, n: 6, box: [-40, -200, 300, 200], dmg: DLR_X_OPEN, stun: 40, bstun: 26, kb: [60, -200], stop: 10, h: 'mid', fx: 'dlrSnapX', sfx: 'dlrSnapX', chip: 24, g: 60, big: 2, cine: 'dlrPesadelo' }],
    ev: [[2, 'dlrXCall'], [14, 'dlrXSnapFx']],
  },
});

// ---------- cinemática do supremo: Pesadelo de Mil Formas ----------
DLR_DEF.anims['cine.dlrPesadelo'] = {
  k: [
    [0, { p: 'dlrSnap', gh: 0.4 }], [14, { p: 'dlrXConduct', sq: 0.97 }, 'o'],
    [26, { p: 'dlrTentReach', glow: 1 }, 'snap'], ...DLR_X_TENT.flatMap(([f]) => [[f - 4, 'dlrTentReach', 'o'], [f, { p: 'dlrTentHold', glow: 1 }, 'snap']]), [64, 'dlrTentThrow', 'o'],
    [70, 'dlrClawGrab', 'o'], ...DLR_X_PINCA.flatMap(([f]) => [[f - 6, { p: 'dlrClawGrab', glow: 0.6 }, 'sine'], [f, { p: 'dlrClawLift', glow: 1 }, 'snap']]),
    [128, { p: 'dlrWingUp', gh: 0.4 }, 'o'], ...DLR_X_ASAS.filter((e, i) => i % 2 === 0).flatMap(([f]) => [[f, { p: 'dlrXConduct', hF: [50, -30] }, 'snap'], [f + 6, 'dlrWingUp', 'sine']]),
    [206, { p: 'dlrTailCurl', gh: 0.3 }, 'o'], ...DLR_X_CAUDA.flatMap(([f]) => [[f - 6, 'dlrTailCurl', 'sine'], [f, { p: 'dlrSlam', glow: 1 }, 'snap']]),
    [250, { p: 'dlrXSnapW', gh: 0.2 }, 'o'], [DLR_X_SNAP2, { p: 'dlrSnap', glow: 1, gh: 0.8 }, 'snap'], [DLR_X_FINAL, { p: 'dlrSnap', glow: 1 }],
    [284, { p: 'dlrLaugh', glow: 0.4, gh: 0 }, 'o'], [DLR_X_LEN, 'ready', 'sine'],
  ],
  blend: 2,
};

CINE.dlrPesadelo = {
  len: DLR_X_LEN, aAnim: 'cine.dlrPesadelo',
  vAnim: [[0, 'cineHit'], [24, 'dlrWrapped'], [70, 'dlrPinched'], [128, 'cineSpin'], [214, 'airHit'], [224, 'cineHitLoop'], [DLR_X_FINAL - 10, 'airHit']],
  setup(M, A, D) {
    dlrInit(M, A);
    A.dlrXHot = A.dlrFv >= DLR_X_HOT || A.dlrDel > 0 ? 1 : 0;
    const f = A.face, lim = dlrLim() - 40;
    const cx = clamp(D.x, -lim + 260, lim - 260), ax = cx - f * 170;
    emit(M, 'dlrXSetup', A, { target: D.slot, cx, side: f, ax, hot: A.dlrXHot });
    return {
      a: [[0, A.x, 0], [16, ax, 0, 'o'], [128, ax, 0], [146, ax + f * 20, -120, 'o'], [196, ax + f * 30, -200, 'sine'], [214, ax + f * 40, -80, 'o'],
        [222, ax + f * 60, 0, 'sine'], [DLR_X_SNAP2, ax + f * 40, 0, 'sine'], [DLR_X_LEN, ax + f * 40, 0]],
      v: [[0, D.x, D.y], [20, cx, -40, 'o'], [40, cx - f * 20, -60, 'sine'], [56, cx - f * 50, -80, 'o'], [70, cx - f * 60, -60, 'sine'],
        ...DLR_X_PINCA.map(([g], k) => [g, cx - f * 60, -90 - k * 6, 'o']), [128, cx - f * 40, -120, 'sine'],
        ...DLR_X_ASAS.map(([g], k) => [g, cx + f * (k % 2 ? 14 : -14), -160 - k * 22, 'sine']), [214, cx, -300, 'o'],
        [222, cx + f * 30, -20, 'i2'], [240, cx + f * 50, -10, 'o'], [DLR_X_SNAP2, cx + f * 60, -60, 'o'], [DLR_X_FINAL - 1, cx + f * 60, -80, 'sine']],
    };
  },
  events: [
    [2, 'dlrXMelt'], ...DLR_X_FORMS.filter(e => e[0] > 0).map(([f, form]) => [f, 'dlrXForm', { form }]),
    ...DLR_X_TENT.map(([f, dmg]) => [f, 'dmg', { dmg, fx: 'dlrWhip', sfx: 'dlrWhip', big: 0 }]),
    ...DLR_X_PINCA.map(([f, dmg]) => [f, 'dmg', { dmg, fx: 'dlrCrush', sfx: 'dlrClack', big: 1 }]),
    ...DLR_X_ASAS.map(([f, dmg]) => [f, 'dmg', { dmg, fx: 'dlrDust', sfx: 'dlrFlap', big: 0 }]),
    ...DLR_X_CAUDA.map(([f, dmg]) => [f, 'dmg', { dmg, fx: 'dlrTailHit', sfx: 'dlrTailSlam', big: 1 }]),
    [DLR_X_SNAP2, 'dlrXSnap2'], [DLR_X_GLASS, 'dlrXGlass'], [DLR_X_FINAL + 24, 'dlrXSettle'],
  ],
  // a Febre alta ao ativar: mais 20 logo antes do golpe final
  step(M, A, D, f) {
    if (f !== DLR_X_FINAL - 4 || !A.dlrXHot) return;
    D.hp = Math.max(1, D.hp - DLR_X_BONUS); D.comboHits++; D.comboDmg += DLR_X_BONUS;
    emit(M, 'cineHit', A, { target: D.slot, px: D.x, py: D.y - 110, dmg: DLR_X_BONUS, fx: 'dlrFeverHit', sfx: 'dlrTic', big: 1, combo: D.comboHits, dir: A.face, ls: 0 });
  },
  final: { f: DLR_X_FINAL, hit: { dmg: DLR_X_FINAL_DMG, stun: 44, kb: [760, -560], akb: [760, -600], wb: true, stop: 20, h: 'high', fx: 'dlrXFinal', sfx: 'dlrXFinal', big: 2 } },
  cam: [[0, 'mid', 1.05], [18, 'mid', 0.8], [40, 'victim', 1.02], [70, 'mid', 0.92], [84, 'victim', 1.1], [128, 'mid', 0.78], [196, 'victim', 0.95],
    [222, 'mid', 0.86], [DLR_X_SNAP2, 'attacker', 1.12], [DLR_X_FINAL, 'victim', 1.22], [284, 'mid', 0.88], [DLR_X_LEN, 'mid', 1.0]],
};

// ---------- IA ----------
// vontade de cada jogada por quadro livre; distâncias de out/multigods/delirio/alcance.mjs (L1~T 250, LF~T 300,
// KD~C 180, H 180, HB 150): golpe fora delas era o que o nível 8 punia
const DLR_AI = { mutate: 0.08, mutate2: 0.02, chase: 0.03, thermo: 0.03, whip: 0.05, pinch: 0.03, hug: 0.05, dive: 0.015, tail: 0.04, laugh: 0.22, melt: 0.03, bubble: 0.03, step: 0.025 };
// o golpe da forma nova logo depois da Febre Alta (a assinatura): entra na janela de cancelamento do SD (20 a 36)
function dlrAiFollow(F, form) {
  const f = fwdBit(F);
  if (form === DLR_TENT) return [{ bits: IN.LIGHT, n: 2 }, { bits: 0, n: 4 }];
  if (form === DLR_PINCA) return [{ bits: IN.HEAVY | f, n: 2 }, { bits: 0, n: 4 }];
  if (form === DLR_CAUDA) return [{ bits: IN.KICK | IN.DOWN, n: 2 }, { bits: 0, n: 4 }];
  return [{ bits: 0, n: 16 }, { bits: IN.UP | f, n: 3 }, { bits: 0, n: 14 }, { bits: IN.SPECIAL, n: 2 }, { bits: 0, n: 4 }];
}
// muta de longe ou com o rival no chão; joga conforme a forma, só no alcance de verdade; busca a Febre 100 quando está
// na frente (troca de forma de propósito) e foge dela quando está perdendo feio
function dlrAiHook(AI, M, F, O, dist) {
  if (!F.dlrQ || !aiFree(F)) return undefined;
  const R = () => aiRand(AI);
  if (F.meter >= 100 && dist < 210 && R() < 0.06) return IN.SUPER;
  const lead = F.hp / statsOf(F).hp - O.hp / statsOf(O).hp;
  const shy = lead < -0.25 && F.dlrFv >= 500 && !(F.dlrDel > 0);
  if (O.y < -90 && dist < 220 && O.vy > -300 && R() < DLR_AI.laugh) return aiPress(AI, F, 'SU');
  const free = !shy && !(F.cd.SD > 0) && !(F.dlrDel > 0) && !F.dlrWake, safe = dist > 230 || O.st === 'down' || O.st === 'getup';
  const want = !F.dlrArm || !F.dlrBack ? (F.dlrArm || F.dlrBack ? DLR_AI.mutate2 : DLR_AI.mutate) : lead > 0 && F.dlrFv >= 600 ? DLR_AI.chase : 0;
  if (free && safe && R() < want) {
    const sd = slotBits(F, 'SD');
    AI.plan = [{ bits: sd, n: 2 }, { bits: 0, n: 20 }, ...dlrAiFollow(F, F.dlrQ[0])];
    return sd;
  }
  if (!shy && lead > 0.1 && F.dlrFv >= 500 && !(F.cd.HD > 0) && dist > 230 && R() < DLR_AI.thermo) return aiPress(AI, F, 'HD');
  const near = O.y > -60;
  if (F.dlrArm === DLR_TENT && near && dist > 150 && dist < 230 && R() < DLR_AI.whip) return aiPress(AI, F, dist > 200 ? 'LF' : 'L1');
  if (F.dlrArm === DLR_PINCA && near && dist < 160) {
    if (O.st === 'block' && dist < 130 && R() < DLR_AI.hug * 2) return aiPress(AI, F, 'HB');
    if (R() < DLR_AI.pinch) return aiPress(AI, F, 'H');
  }
  if (F.dlrBack === DLR_CAUDA && near && dist < 165 && R() < DLR_AI.tail) return aiPress(AI, F, 'KD');
  if (F.dlrBack === DLR_ASAS && near && O.st !== 'attack' && dist > 180 && dist < 320 && R() < DLR_AI.dive) {
    const f = fwdBit(F);
    AI.plan = [{ bits: IN.UP | f, n: 3 }, { bits: 0, n: 14 }, { bits: IN.SPECIAL, n: 2 }, { bits: 0, n: 4 }];
    return IN.UP | f;
  }
  if (dist < 130 && near && (O.st === 'block' || O.st === 'idle') && R() < DLR_AI.hug) return aiPress(AI, F, 'HB');
  const pressed = dist < 150 && (O.st === 'attack' || O.st === 'dash' || O.st === 'run');
  if (pressed && !(F.cd.SB > 0) && R() < DLR_AI.melt) return aiPress(AI, F, 'SB');
  if (dist > 300 && dist < 700 && R() < DLR_AI.bubble) return aiPress(AI, F, 'SN');
  if (dist > 180 && dist < 320 && near && R() < DLR_AI.step) return aiPress(AI, F, 'SF');
  return undefined;
}

// sem HB nas rotas: no nível 8 a rota de mais dano virava o agarrão curto, solto a 170 e punido
AI_PLUS.delirio = {
  plan: 'poke', range: 170, keep: 200,
  poke: ['L1', 'KD', 'K', 'LF', 'KF'], far: ['SN', 'SF'], mid: ['SN', 'SF', 'LF'], approach: ['HF', 'KF', 'LF', 'SF'],
  antiAir: ['SU', 'HU', 'LU', 'KU'],
  combos: [['L1', 'L2', 'LC'], ['LF', 'LF2', 'LCF'], ['LD', 'LD2', 'LCD'], ['LU', 'LU2', 'LCU'], ['LB', 'LB2', 'LCB'], ['K', 'K2', 'KC'], ['KF', 'KF2', 'KCF'], ['KD', 'KD2', 'KCD'], ['KU', 'KU2', 'KCU'], ['KB', 'KB2', 'KCB'], ['L1', 'L2', 'H'], ['L1', 'L2', 'SD'], ['K', 'HF']],
  punish: [['L1', 'L2', 'LC'], ['K', 'K2', 'KC'], ['KD', 'KD2', 'KCD'], ['HF'], ['L1', 'L2', 'H']],
  aiHook: dlrAiHook,
};
