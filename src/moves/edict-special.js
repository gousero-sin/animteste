// Magistrada dos Éditos — especiais (a tala de comando, água e fogo, lavrar o flagrante, o édito de ofício, erguer o bloco,
// a tala do alto e a queda da placa), a Sentença e a Intimação, o supremo Tribunal do Chifre Único (CINE.edtTrial) e a IA.
'use strict';

const EDT_X_LEN = 330, EDT_X_FINAL = 262;
const EDT_X_DMG = [[90, 26, 'edtWood', 'edtStaffH'], [126, 24, 'edtSlipHit', 'edtSlipStick'], [138, 26, 'edtSlipHit', 'edtSlipStick'], [150, 28, 'edtSlipHit', 'edtSlipStick']];

Object.assign(CHAR_DEFS.edict.poses, edtPoses({
  // a tala de comando sai da mão de trás, de lado, como quem joga uma ordem no chão
  edtThrowW: { hip: [-10, -80], ln: -10, hd: -4, hF: [26, 6], hB: [-44, -26], fF: [38, 0], fB: [-40, 0], sa: -86, sg: 108, sb: -1, aux: 1 },
  edtThrow: { hip: [12, -76], ln: 16, hd: -4, hF: [18, 16], hB: [62, -20], fF: [52, 0], fB: [-40, 0], sa: -80, sg: 108, sb: -1, aux: 0 },
  // água e fogo: a vara gira na horizontal acima da cabeça entre a ponta preta e a vermelha
  edtSpin: { hip: [8, -80], ln: 6, hd: -4, hF: [34, -34], fF: [52, 0], fB: [-40, 0], sa: 250, sg: 90, sb: -1 },
  edtSwing: { hip: [14, -72], ln: 16, hd: -2, hF: [58, -6], fF: [56, 0], fB: [-44, 0], sa: 8, sg: 76, sb: 26, sbw: 1, glow: 1 },
  // proclamar: a vara sobe e crava de pé no chão; a mão de trás aponta a tala para quem vai obedecer
  edtDecreeW: { hip: [-4, -86], ln: -8, hd: -14, hF: [18, -46], hB: [-34, -20], fF: [30, 0], fB: [-32, 0], sa: -90, sg: 150, sb: -1, aux: 1 },
  edtDecree: { hip: [0, -74], ln: 4, hd: -6, hF: [22, -2], hB: [58, -40], fF: [34, 0], fB: [-34, 0], sa: -90, sg: 146, sb: -1, aux: 1, glow: 1 },
  // o édito de ofício: a tala erguida para o alto, sobre a própria cabeça
  edtDecreeSelf: { hip: [-2, -76], ln: -2, hd: -18, hF: [22, -2], hB: [12, -70], fF: [32, 0], fB: [-34, 0], sa: -90, sg: 146, sb: -1, aux: 1, glow: 1 },
  // erguer o bloco: agacha e o bloco de espanto sobe na mão de trás, a vara junto
  edtBlockUpW: { hip: [-4, -58], ln: 20, hd: 6, hF: [30, 20], hB: [24, 32], fF: [42, 0], fB: [-42, 0], sa: -60, sg: 108, sb: -1, aux: 2 },
  edtBlockUp: { hip: [4, -94], ln: -12, hd: -20, hF: [36, -26], hB: [30, -64], fF: [36, -6], fB: [-30, 0], sa: -76, sg: 80, sb: -1, aux: 2, glow: 1 },
  // no ar
  edtAirThrowW: { hip: [0, -92], ln: -10, hd: -2, hF: [26, -6], hB: [-36, -30], fF: [22, -40], fB: [-12, -24], sa: -70, sg: 108, sb: -1, aux: 1 },
  edtAirThrow: { hip: [0, -88], ln: 18, hd: 10, hF: [30, -6], hB: [56, 20], fF: [24, -40], fB: [-12, -22], sa: -60, sg: 108, sb: -1, aux: 0 },
  edtAirBoard: { hip: [0, -94], ln: -6, hd: 12, hF: [22, -40], hB: [-8, -56], fF: [20, -36], fB: [-12, -26], sa: -90, sg: 110, sb: -1, aux: 0 },
  edtAirBoardDrop: { hip: [0, -90], ln: 22, hd: 18, hF: [34, 22], hB: [22, 28], fF: [20, -36], fB: [-12, -26], sa: 80, sg: 60, sb: -1, aux: 0, glow: 1 },
  // sentença: o bloco sobe acima da cabeça e desce com o corpo inteiro
  edtSentW: { hip: [-6, -88], ln: -14, hd: -12, hF: [24, 4], hB: [8, -66], fF: [34, 0], fB: [-38, 0], sa: -88, sg: 108, sb: -1, aux: 2, glow: 0.5 },
  edtSent: { hip: [14, -58], ln: 38, hd: 10, hF: [30, 26], hB: [68, 18], fF: [60, 0], fB: [-46, 0], sa: -70, sg: 108, sb: -1, aux: 2, glow: 1 },
  edtSentEnd: { hip: [10, -56], ln: 34, hd: 14, hF: [30, 28], hB: [60, 26], fF: [58, 0], fB: [-46, 0], sa: -70, sg: 108, sb: -1, aux: 2 },
  // intimação: a vara estende, a ponta passa da nuca e volta puxando
  edtHookW: { hip: [-8, -78], ln: -4, hd: 0, hF: [10, 0], fF: [40, 0], fB: [-44, 0], sa: -24, sg: 120, sb: 50, sbw: 1 },
  edtHook: { hip: [12, -72], ln: 16, hd: -4, hF: [60, -10], fF: [58, 0], fB: [-44, 0], sa: -14, sg: 50, sb: 24, sbw: 1, glow: 0.6 },
  edtHookPull: { hip: [-14, -76], ln: -10, hd: 2, hF: [14, 6], fF: [40, 0], fB: [-48, 0], sa: 10, sg: 110, sb: 44, sbw: 1 },
  // supremo
  edtXRaise: { hip: [-4, -86], ln: -10, hd: -20, hF: [28, 10], hB: [4, -70], fF: [32, 0], fB: [-32, 0], sa: -88, sg: 112, sb: -1, aux: 2, glow: 1 },
  edtXPoint: { hip: [10, -76], ln: 12, hd: -6, hF: [62, -8], fF: [56, 0], fB: [-40, 0], sa: -4, sg: 70, sb: 24, sbw: 1, glow: 1 },
  edtXToss: { hip: [-2, -80], ln: -4, hd: -8, hF: [28, 10], hB: [56, -50], fF: [32, 0], fB: [-34, 0], sa: -88, sg: 112, sb: -1, aux: 3, glow: 0.6 },
  edtXFix: { hip: [-4, -80], ln: -4, hd: -2, hF: [30, 10], hB: [-2, -48], fF: [30, 0], fB: [-32, 0], sa: -86, sg: 108, sb: -1, aux: 0 },
}));

Object.assign(MOVES.edict, {
  SN: {
    name: 'Tala de Comando', special: true, s: 16, a: 2, r: 22,
    desc: 'Joga uma tala de comando reta, rápida. Ela crava no chão ou na parede e fica lá um tempo, como uma ordem dada.',
    anim: [[0, 'ready'], [8, { p: 'edtThrowW', gh: 0.2 }, 'o'], [14, 'edtThrowW'], [16, { p: 'edtThrow', gh: 0.6 }, 'snap'], [22, 'edtThrow'], [40, 'ready', 'sine']],
    proj: [[16, 'edtSlip', { y: 128 }]],
    ev: [[8, 'edtSlipDraw'], [16, 'edtSlipThrowFx']],
    cancel: ['X'], cw: [16, 26], whiffCancel: false,
  },
  SF: {
    name: 'Água e Fogo', special: true, s: 14, a: 10, r: 20, multi: true,
    desc: 'Avança girando a vara de meirinho: primeiro a ponta preta da água, depois a ponta vermelha do fogo, que derruba de longe.',
    anim: [
      [0, 'ready'], [6, { p: 'edtButtW', gh: 0.2 }, 'o'], [14, { p: 'edtButt', gh: 0.8 }, 'snap'], [17, { p: 'edtSpin', gh: 0.7, sa: 200 }, 'l'],
      [19, { p: 'edtSwing', gh: 1 }, 'snap'], [24, 'edtSwing'], [32, { p: 'edtOverEnd', gh: 0 }, 'o'], [44, 'ready', 'sine'],
    ],
    vel: [[0, 0], [8, 0], [10, 520], [20, 300], [24, 0]],
    hits: [
      { f: 14, n: 3, seg: EDT_BUTT, pad: 22, dmg: 30, stun: 26, bstun: 12, kb: [120, 0], stop: 4, h: 'mid', fx: 'edtWood', sfx: 'edtStaffL' },
      { f: 19, n: 4, seg: EDT_STAFF, pad: 24, dmg: 48, stun: 26, bstun: 16, kb: [620, -260], akb: [620, -300], stop: 8, h: 'mid', fx: 'edtWood', sfx: 'edtStaffH', big: 1 },
    ],
    ev: [[10, 'edtStepDust'], [14, 'edtStaffTrail'], [19, 'edtFireArc']],
    cancel: ['X'], cw: [19, 30],
  },
  SD: {
    name: 'Lavrar o Flagrante', special: true, s: 18, a: 2, r: 20, cd: 120, edtDecree: 'opp',
    desc: 'Proíbe a categoria do último ato do oponente (pulo, dash, guarda, leve, chute, pesado ou especial). A lei vale para os dois e dura oito segundos.',
    anim: [[0, 'ready'], [6, { p: 'edtDecreeW', gh: 0.2 }, 'o'], [14, 'edtDecreeW'], [18, { p: 'edtDecree', gh: 0.8 }, 'snap'], [24, 'edtDecree'], [40, 'ready', 'sine']],
    ev: [[6, 'edtDecreeRaise'], [18, 'edtDecreeSlam']],
    script(M, F, O, f) { edtDecreeStep(M, F, O, f); },
    cancel: ['X'], cw: [18, 30],
  },
  SB: {
    name: 'Édito de Ofício', special: true, s: 18, a: 2, r: 20, cd: 120, edtDecree: 'self',
    desc: 'Proíbe a categoria do último ato dela mesma. Ela abre mão de um recurso para negar o mesmo ao oponente; se quebrar a própria lei, paga 45.',
    anim: [[0, 'ready'], [6, { p: 'edtDecreeW', gh: 0.2 }, 'o'], [14, 'edtDecreeW'], [18, { p: 'edtDecreeSelf', gh: 0.8 }, 'snap'], [24, 'edtDecreeSelf'], [40, 'ready', 'sine']],
    ev: [[6, 'edtDecreeRaise'], [18, 'edtDecreeSlam']],
    script(M, F, O, f) { edtDecreeStep(M, F, O, f); },
    cancel: ['X'], cw: [18, 30],
  },
  SU: {
    name: 'Erguer o Bloco', special: true, s: 7, a: 6, r: 26, inv: [1, 8],
    desc: 'Anti-aéreo: o bloco de espanto sobe com a vara num estalo seco. Invulnerável no começo.',
    anim: [[0, 'ready'], [3, { p: 'edtBlockUpW', gh: 0.3 }, 'o'], [7, { p: 'edtBlockUp', gh: 1 }, 'snap'], [13, 'edtBlockUp'], [24, { p: 'edtFall', gh: 0 }, 'o'], [39, 'ready', 'sine']],
    vel: [[0, 0], [4, 160], [8, 0]],
    hits: [{ f: 7, n: 6, seg: [EDT_BACK, EDT_TIP], pad: 26, dmg: 78, stun: 30, bstun: 14, kb: [90, -860], stop: 8, h: 'mid', fx: 'edtBlock', sfx: 'edtBlockHit', big: 1 }],
    ev: [[7, 'edtBlockClap']],
    cancel: ['X'], cw: [7, 22],
  },
  JS: {
    name: 'Tala do Alto', special: true, air: true, s: 12, a: 2, r: 18, landLag: 6,
    desc: 'Do alto, joga a tala de comando a 40 graus para baixo; ela crava no chão onde cai.',
    anim: [[0, 'edtRise'], [6, { p: 'edtAirThrowW', gh: 0.2 }, 'o'], [12, { p: 'edtAirThrow', gh: 0.6 }, 'snap'], [18, 'edtAirThrow'], [32, { p: 'edtFall', gh: 0 }, 'sine']],
    proj: [[12, 'edtSlip', { y: 110, ang: 40, v: 960 }]],
    ev: [[12, 'edtSlipThrowFx']],
    cancel: ['X'], cw: [12, 22],
  },
  JSD: {
    name: 'Queda da Placa', special: true, air: true, s: 14, a: 6, r: 20, landLag: 8,
    desc: 'Solta uma placa de madeira do tribunal na vertical, logo abaixo dela. Crava quem estiver embaixo no chão.',
    anim: [[0, 'edtRise'], [6, { p: 'edtAirBoard', gh: 0.2 }, 'o'], [12, 'edtAirBoard'], [14, { p: 'edtAirBoardDrop', gh: 0.8 }, 'snap'], [20, 'edtAirBoardDrop'], [40, { p: 'edtFall', gh: 0 }, 'sine']],
    impulse: [[6, -240, 0]],
    proj: [[14, 'edtPlank', {}]],
    ev: [[6, 'edtBoardCall']],
    cancel: ['X'], cw: [14, 24],
  },
  // a Sentença: o bloco de espanto cobra os Autos (o dano cresce em edtModHit; com três, não se bloqueia)
  HD: {
    name: 'Sentença', s: 14, a: 4, r: 26,
    desc: 'Bate o bloco de espanto: 58 de dano mais 34 por Auto do oponente, que são cobrados no acerto. Com três Autos é a Pena Máxima: não se bloqueia e joga contra a parede.',
    anim: [[0, 'ready'], [6, { p: 'edtSentW', gh: 0.3 }, 'o'], [12, { p: 'edtSentW', hip: [-8, -92] }], [14, { p: 'edtSent', gh: 1 }, 'snap'], [18, 'edtSent'], [28, 'edtSentEnd', 'o'], [44, 'ready', 'sine']],
    vel: [[0, 0], [11, 0], [13, 360], [16, 0]],
    hits: [{ f: 14, n: 4, seg: EDT_BACK, pad: 30, dmg: 58, stun: 30, bstun: 18, kb: [520, -160], akb: [520, -260], stop: 10, h: 'mid', fx: 'edtBlock', sfx: 'edtBlockHit', big: 1, edtSent: true }],
    ev: [[6, 'edtSentRaise'], [14, 'edtSentSlam']],
    cancel: ['S', 'X'], cw: [14, 30],
  },
  HB: {
    name: 'Intimação', s: 12, a: 4, r: 22,
    anim: [[0, 'ready'], [5, { p: 'edtHookW', gh: 0.2 }, 'o'], [12, { p: 'edtHook', gh: 0.8 }, 'snap'], [16, 'edtHook'], [24, { p: 'edtHookPull', gh: 0.4 }, 'o'], [38, 'ready', 'sine']],
    vel: [[0, 0], [8, 260], [13, 0]],
    hits: [{ f: 12, n: 4, seg: EDT_THRUST, pad: 22, dmg: 62, stun: 30, bstun: 14, kb: [0, 0], pullTo: 96, stop: 6, h: 'mid', fx: 'edtWood', sfx: 'edtStaffL' }],
    ev: [[12, 'edtHookFx']],
    cancel: ['S', 'X'], cw: [12, 28],
  },
  X: {
    name: 'Tribunal do Chifre Único', super: true, special: true, freeze: 44,
    desc: 'O gongo soa e o tribunal se abre: placas, meirinhos, o réu de joelhos, as talas cravadas e os Autos lidos. O xiezhi abre os olhos e chifra o culpado. Cada Auto vale 14 de dano a mais; os éditos dela voltam cheios.',
    s: 44, a: 8, r: 26,
    anim: [[0, 'ready'], [8, { p: 'edtXRaise' }, 'o'], [36, { p: 'edtXRaise', hd: -24 }, 'sine'], [44, { p: 'edtXPoint', gh: 1 }, 'snap'], [52, 'edtXPoint'], [78, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [42, 0], [44, 420], [50, 0]],
    hits: [{ f: 44, n: 8, seg: [EDT_THRUST, EDT_STAFF], pad: 34, dmg: 30, stun: 40, bstun: 26, kb: [60, -200], stop: 10, h: 'mid', fx: 'edtBlock', sfx: 'edtGong', chip: 30, g: 60, big: 2, cine: 'edtTrial' }],
    ev: [[6, 'edtXCall'], [44, 'edtXPointFx']],
  },
});

// ---------- projéteis ----------
// a placa do tribunal: cai na vertical, crava quem estiver embaixo e se parte no chão
PROJ.edtPlank = {
  life: 60, hits: 1, noClash: true, noReflect: true,
  hit: { dmg: 66, stun: 22, bstun: 14, kb: [120, -200], akb: [100, 950], gb: true, stop: 8, h: 'high', fx: 'edtWood', sfx: 'edtBlockHit', big: 1, chip: 6 },
  init(M, P, F, O, o) { P.x = F.x + F.face * 16; P.y = F.y - 10; P.vy = 1500; P.vx = 0; },
  step(M, P) {
    P.vy = Math.min(2400, P.vy + 3000 * DT);
    P.y += P.vy * DT;
    if (P.y >= -20) { P.y = -20; emit(M, 'edtPlankLand', M.fighters[P.owner], { px: P.x, py: 0 }); killProj(M, P, 'ground'); }
  },
  box(P) { return [P.x - 56, P.y - 30, 112, 50]; },
};
// a onda curta do Bloco que Cai: rente ao chão, dos dois lados
PROJ.edtShock = {
  life: 9, hits: 1, noClash: true, noReflect: true,
  hit: { dmg: 22, stun: 20, bstun: 10, kb: [300, -480], stop: 5, h: 'low', fx: 'edtBlock', sfx: 'edtBlockHit', chip: 3 },
  init(M, P, F) { P.x = F.x; P.y = 0; },
  box(P) { const r = 60 + P.t * 8; return [P.x - r, -60, r * 2, 60]; },
};

// ---------- supremo ----------
CHAR_DEFS.edict.anims['cine.edtTrial'] = {
  k: [
    // o gongo: ela ergue o bloco; as placas descem; os meirinhos batem as varas
    [0, { p: 'edtXPoint' }], [10, { p: 'edtXRaise' }, 'o'], [40, { p: 'edtXRaise', hd: -24 }, 'sine'], [56, { p: 'edtBow' }, 'sine'],
    // o réu de joelhos: a vara crava e o bloco desce
    [80, { p: 'edtGavelUp' }, 'o'], [88, { p: 'edtGavelDown' }, 'snap'], [104, { p: 'edtGavelDown' }],
    // vira o tubo e joga as talas: três vezes
    [114, { p: 'edtThrowW' }, 'o'], [124, { p: 'edtXToss' }, 'snap'], [130, { p: 'edtThrowW' }, 'o'], [136, { p: 'edtXToss' }, 'snap'], [142, { p: 'edtThrowW' }, 'o'], [148, { p: 'edtXToss' }, 'snap'],
    // a leitura: o leque aberto, silêncio
    [170, { p: 'edtFan' }, 'sine'], [200, { p: 'edtFan', hd: -16 }, 'sine'],
    // a fera abre os olhos atrás dela; o bloco sobe e bate na mesa
    [226, { p: 'edtXRaise' }, 'o'], [244, { p: 'edtXRaise', hip: [-6, -90] }, 'sine'], [248, { p: 'edtGavelDown', gh: 1 }, 'snap'], [270, { p: 'edtGavelDown', gh: 0 }],
    // ajeita a asa do chapéu
    [300, { p: 'edtXFix' }, 'sine'], [318, { p: 'edtXFix', hd: -8 }, 'sine'], [EDT_X_LEN, 'ready', 'sine'],
  ],
  blend: 2,
};

CINE.edtTrial = {
  len: EDT_X_LEN, aAnim: 'cine.edtTrial',
  vAnim: [[0, 'cineHit'], [80, 'edtKneel'], [244, 'edtGored'], [EDT_X_FINAL - 1, 'airHit']],
  setup(M, A, D) {
    edtInit(M, A, D);
    const f = A.face, lim = ARENA.half - ARENA.wallPad - 40;
    const ax = clamp(A.x, -lim + 200, lim - 200), vx = ax + f * 150;
    emit(M, 'edtTrialOpen', A, { target: D.slot, n: edtAutosOf(D), ax, vx });
    return {
      a: [[0, A.x, 0], [12, ax, 0, 'o'], [EDT_X_LEN, ax, 0]],
      v: [[0, D.x, D.y], [20, vx + f * 30, -40, 'o'], [80, vx, 0, 'i2'], [244, vx, 0], [EDT_X_FINAL - 1, vx - f * 10, -30, 'o']],
    };
  },
  events: [
    [1, 'edtXGong'], [24, 'edtXBoards'], [50, 'edtXRunners'], [86, 'edtXKneel'],
    [118, 'edtXSlips'], [176, 'edtXRead'], [206, 'edtXBeast'], [246, 'edtXGore'], [300, 'edtXSettle'],
    ...EDT_X_DMG.map(([f, dmg, fx, sfx]) => [f, 'dmg', { dmg, fx, sfx, big: 1 }]),
  ],
  // os Autos lidos viram dano no veredito; os éditos dela voltam cheios no fim
  step(M, A, D, f) {
    if (f === EDT_X_FINAL) {
      const n = edtAutosOf(D), extra = n * EDT_X_K;
      if (extra > 0) { D.hp = Math.max(1, D.hp - extra); D.comboDmg += extra; }
      D.edtAutos = 0;
      emit(M, 'edtSentence', A, { target: D.slot, n, extra, max: n >= EDT_AUTOS_MAX, px: D.x, py: D.y - 110, x: true });
    }
    if (f === EDT_X_LEN) for (const l of A.edtLaws || []) { l.until = M.frame + EDT_TIME; l.auth = EDT_AUTH; }
  },
  final: { f: EDT_X_FINAL, hit: { dmg: 158, stun: 44, kb: [900, -520], akb: [900, -560], wb: true, stop: 20, h: 'mid', fx: 'edtVerdict', sfx: 'edtVerdict', big: 2 } },
  cam: [[0, 'mid', 1.0], [20, 'attacker', 1.3], [50, 'mid', 0.8], [86, 'victim', 1.2], [118, 'mid', 0.92], [176, 'victim', 1.35], [206, 'attacker', 1.2], [246, 'mid', 0.85], [EDT_X_FINAL, 'victim', 1.2], [290, 'mid', 0.75], [EDT_X_LEN, 'mid', 1.0]],
};

// ---------- IA ----------
// lê o hábito do oponente (F.edtSeen, estado da simulação) e o torna ilegal; cobra os Autos na hora; não paga multa à toa
function edtAiHook(AI, M, F, O, dist) {
  if (F.edtRound !== M.round || !aiFree(F)) return undefined;
  const R = () => aiRand(AI), autos = edtAutosOf(O), laws = F.edtLaws.length;
  // supremo: com Autos para cobrar, ou para fechar
  if (F.meter >= 100 && dist < 300 && (autos >= 1 || O.hp < 300) && R() < 0.08) return IN.SUPER;
  // a Sentença: com três Autos não se bloqueia; com um ou dois, de perto
  if (autos >= 3 && dist < 150 && R() < 0.35) return aiPress(AI, F, 'HD');
  if (autos >= 1 && dist < 130 && R() < 0.05 + autos * 0.03) return aiPress(AI, F, 'HD');
  // lavrar o flagrante: o último ato dele vale e é uma categoria que ele repete
  const act = edtLastAct(M, F, O.slot);
  if (act && !(F.cd.SD > 0) && dist > 240 && !edtLawOf(F, act.cat) && laws < EDT_MAX) {
    const seen = F.edtSeen[O.slot][act.cat] || 0;
    if (seen >= 3 && R() < 0.12) return aiPress(AI, F, 'SD');
  }
  // édito de ofício: pulou e está longe, proíbe o pulo para os dois
  const mine = edtLastAct(M, F, F.slot);
  if (mine && mine.cat === 'PULO' && !(F.cd.SB > 0) && dist > 320 && !edtLawOf(F, 'PULO') && R() < 0.06) return aiPress(AI, F, 'SB');
  // de longe: a tala de comando
  if (dist > 300 && !edtForbids(M, F, 'ESPECIAL') && R() < 0.03) return aiPress(AI, F, 'SN');
  return undefined;
}

AI_PLUS.edict = {
  plan: 'poke', range: 190, keep: 230,
  poke: ['L1', 'LF', 'LD', 'K', 'KD', 'KF'], far: ['SN', 'SF'], mid: ['HF', 'SN', 'SF', 'HB'], approach: ['HF', 'LF', 'KF'],
  antiAir: ['SU', 'HU', 'LU', 'KU'],
  combos: [['L1', 'L2', 'LC'], ['LF', 'LF2', 'LCF'], ['LD', 'LD2', 'LCD'], ['LU', 'LU2', 'LCU'], ['LB', 'LB2', 'LCB'], ['K', 'K2', 'KC'], ['KF', 'KF2', 'KCF'], ['KD', 'KD2', 'KCD'], ['KU', 'KU2', 'KCU'], ['KB', 'KB2', 'KCB'], ['L1', 'L2', 'H'], ['K', 'HF'], ['L1', 'L2', 'HD']],
  punish: [['L1', 'L2', 'LC'], ['K', 'K2', 'KC'], ['HF'], ['L1', 'L2', 'HD']],
  aiHook: edtAiHook,
};
