// Tiamara, a Voz do Leviatã — especiais, aéreos com especial, o supremo e a IA. Todo especial de serpente é um GESTO DE
// CHAMAR (o cajado batido no chão, a mão erguida), nunca um golpe dela: quem bate é o Leviatã, no ponto onde ele está.
//   especial        Mordida             a serpente sobe reta onde está: coluna de 90 × 420, 62, lança (a esteira ferve 14 quadros antes)
//   → especial      Arco                a serpente salta de onde está até a Tiamara, a 1500 por segundo: 50 em tudo no caminho
//   ↓ especial      Rédea               sem direção no quadro 8 inverte o rumo; com → acelera (520) e com ← freia (120) por 3 s
//   ↑ especial      Dorso               com a serpente a 110 ou menos: sobe 380 em cima da cabeça dela; longe, só o cajado para cima
//   ← especial      Chamar para Perto   recarga 420: ela mergulha e reaparece 260 atrás da Tiamara depois de 50 quadros
//   no ar           Olhar de Cima       ela aponta e a serpente cospe um jato vertical fino de onde estiver (altura 600, 36)
//   no ar ↓         Queda no Dorso      cai; com a serpente embaixo (110 ou menos) quica nela, ganha outro pulo e a cabeça bate
//   supremo         O Leviatã Inteiro
'use strict';

const LVT_RIDE_V = Math.sqrt(2 * 3300 * LVT_RIDE_H);   // a velocidade que sobe 380 com a gravidade dela
const LVT_RIDE_AIR_F = 10;                             // no quadro 10 do Dorso ela já está no ar, livre para o aéreo

Object.assign(CHAR_DEFS.levi.poses, lvtPoses({
  // o cajado batido no chão: a ponta de baixo crava, as conchas balançam no alto
  lvtStampW: { hip: [-4, -70], ln: -4, hd: -8, hF: [20, -8], hB: [4, -20], fF: [16, 0], fB: [-20, 0], sa: -92, sg: 120 },
  lvtStamp: { hip: [4, -60], ln: 12, hd: 4, hF: [26, 26], hB: [-4, -40], fF: [20, 0], fB: [-22, 0], sa: -86, sg: 84, glow: 1 },
  // o arco: a mão de trás aponta para onde a serpente está e puxa para si
  lvtPullW: { hip: [-6, -66], ln: -12, hd: 6, hF: [22, 20], hB: [-44, -22], fF: [18, 0], fB: [-24, 0], sa: -90, sg: 96, glow: 0.5 },
  lvtPull: { hip: [6, -64], ln: 14, hd: -6, hF: [26, 18], hB: [26, -6], fF: [22, 0], fB: [-20, 0], sa: -88, sg: 96, glow: 1 },
  // o dorso: agacha, o cajado de lado, e sobe na cabeça dela
  lvtDorsoW: { hip: [0, -46], ln: 20, hd: 6, hF: [28, 20], hB: [-20, 18], fF: [18, 0], fB: [-22, 0], sa: -50, sg: 70 },
  lvtDorso: { hip: [0, -84], ln: -6, hd: -16, hF: [30, -40], hB: [-26, -10], fF: [14, -14], fB: [-14, -6], sa: -94, sg: 50, glow: 0.8 },
  // o mergulho chamado: as duas mãos para baixo, depois para trás dela
  lvtDiveCall: { hip: [-6, -60], ln: 18, hd: 18, hF: [26, 30], hB: [-30, 26], fF: [16, 0], fB: [-24, 0], sa: -92, sg: 88, glow: 0.8 },
  // no ar: aponta para baixo, para onde a serpente está
  lvtPointW: { hip: [0, -88], ln: -10, hd: -6, hF: [24, -10], hB: [-10, -30], fF: [14, -36], fB: [-12, -22], sa: -110, sg: 80, glow: 0.4 },
  lvtPoint: { hip: [0, -88], ln: 16, hd: 18, hF: [24, 0], hB: [30, 40], fF: [14, -34], fB: [-14, -20], sa: -100, sg: 80, glow: 1 },
  // a queda no dorso: as duas pernas juntas para baixo, o cajado por cima da cabeça
  lvtDropW: { hip: [0, -92], ln: 4, hd: 6, hF: [14, -40], hB: [-14, -36], fF: [16, -40], fB: [-12, -30], sa: -100, sg: 66 },
  lvtDrop: { hip: [0, -88], ln: -4, hd: 10, hF: [18, -44], hB: [-12, -40], fF: [12, -6], fB: [-8, -4], sa: -96, sg: 66, glow: 0.5 },
  // supremo
  lvtXCall: { hip: [0, -40], ln: -4, hd: -22, hF: [24, 24], hB: [-6, -56], fF: [22, 0], fB: [-34, -3], sa: -86, sg: 64, glow: 1 },
  lvtXStrike: { hip: [6, -38], ln: 14, hd: 0, hF: [30, 30], hB: [20, -40], fF: [22, 0], fB: [-34, -3], sa: -82, sg: 56, glow: 1 },
}));

// ---------- a Rédea ----------
function lvtRein(M, F) {
  if (lvtWhy(F)) return;
  const fwd = held(F, fwdBit(F)), back = held(F, backBit(F));
  let mode;
  if (fwd && !back) { mode = 'fast'; F.lvtV = LVT_V_FAST; F.lvtReinT = LVT_REIN_T; }
  else if (back && !fwd) { mode = 'slow'; F.lvtV = LVT_V_SLOW; F.lvtReinT = LVT_REIN_T; }
  else { mode = 'turn'; F.lvtDir = -F.lvtDir; }
  emit(M, 'lvtRein', F, { mode, px: F.lvtX, dir: F.lvtDir, v: F.lvtV });
}
// ---------- o Dorso ----------
function lvtDorso(M, F, O, f) {
  if (f === 1) {
    F.lvtRiding = !lvtWhy(F) && Math.abs(F.lvtX - F.x) <= LVT_NEAR;
    if (F.lvtRiding) {
      F.vy = -LVT_RIDE_V; F.inv = Math.max(F.inv, 8); F.lvtRideT = 40;
      spawnProjectile(M, F, O, 'lvtRide');
      emit(M, 'lvtRide', F, { px: F.x });
    }
  }
  // lá em cima, livre: o golpe aéreo sai da cabeça dela
  if (f === LVT_RIDE_AIR_F && F.lvtRiding && F.y < -60) {
    F.mv = null; F.lvtRiding = false;
    go(F, 'air', 'lvtRideAir');
    F.jumps = 1; F.airDash = 0;
  }
}
// ---------- a Queda no Dorso: com a serpente embaixo, quica nela ----------
function lvtDropLand(M, F, O) {
  if (lvtWhy(F) || Math.abs(F.lvtX - F.x) > LVT_NEAR) { emit(M, 'mvfx', F, { name: 'lvtStompFx', o: {}, mv: 'JSD' }); return; }
  F.y = -1; F.vy = -1500; F.vx = F.face * 140;
  go(F, 'air', 'jump2');
  F.jumps = 1; F.airDash = 0;
  spawnProjectile(M, F, O, 'lvtHead');
  emit(M, 'lvtBounce', F, { px: F.lvtX });
}

Object.assign(MOVES.levi, {
  SN: {
    name: 'Mordida', s: 8, a: 3, r: 20, special: true,
    desc: 'Bate o cajado no chão: a esteira ferve onde a serpente está e, 14 quadros depois, ela sobe reta numa coluna que lança. Fica 30 quadros fora d\'água.',
    anim: [[0, 'ready'], [4, { p: 'lvtStampW', gh: 0.2 }, 'o'], [8, { p: 'lvtStamp', gh: 0.6 }, 'snap'], [12, 'lvtStamp'], [20, { p: 'lvtStamp', glow: 0.4 }, 'sine'], [31, 'ready', 'sine']],
    proj: [[8, 'lvtBite']],
    ev: [[3, 'lvtShake'], [8, 'lvtCallFx']],
    cancel: ['X'], cw: [8, 24],
  },
  SF: {
    name: 'Arco', s: 10, a: 3, r: 18, special: true,
    desc: 'Aponta para a serpente e puxa: ela salta de onde está até a Tiamara num arco baixo, a 1500 por segundo, e bate em tudo no caminho. De longe demora mais e cobre mais chão.',
    anim: [[0, 'ready'], [6, { p: 'lvtPullW', gh: 0.2 }, 'o'], [10, { p: 'lvtPull', gh: 0.6 }, 'snap'], [14, 'lvtPull'], [22, { p: 'lvtPull', glow: 0.3 }, 'sine'], [31, 'ready', 'sine']],
    proj: [[10, 'lvtArc']],
    ev: [[6, 'lvtPointFx'], [10, 'lvtCallFx']],
    cancel: ['X'], cw: [10, 24],
  },
  SD: {
    name: 'Rédea', s: 8, a: 2, r: 14, special: true, cd: 60,
    desc: 'Bate o cajado no chão e fala com a serpente. Sem direção no quadro 8, ela inverte o rumo; segurando →, acelera para 520 por 3 s; segurando ←, freia para 120 por 3 s.',
    anim: [[0, 'ready'], [4, { p: 'lvtStampW', gh: 0.1 }, 'o'], [8, { p: 'lvtStamp', gh: 0.3 }, 'snap'], [12, 'lvtStamp'], [24, 'ready', 'sine']],
    script(M, F, O, f) { if (f === 8) lvtRein(M, F); },
    ev: [[3, 'lvtShake'], [8, 'lvtStampFx']],
    cancel: ['X'], cw: [8, 16], whiffCancel: true,
  },
  SU: {
    name: 'Dorso', s: 4, a: 8, r: 16, special: true, landEnds: true, landLag: 8,
    desc: 'Com a serpente a 110 ou menos: ela sobe 380 em cima da cabeça dele, invulnerável nos 8 primeiros quadros, e de lá usa o golpe aéreo. Longe, só o cajado sobe.',
    anim: [[0, 'ready'], [3, { p: 'lvtDorsoW', gh: 0.2 }, 'o'], [5, { p: 'lvtDorso', gh: 0.7 }, 'snap'], [12, { p: 'lvtDorso', gh: 0.3 }], [20, { p: 'lvtLiftTop', gh: 0 }, 'o'], [28, 'ready', 'sine']],
    hits: [{ f: 4, n: 8, seg: [LVT_STAFF, LVT_HAND], pad: 26, dmg: 30, stun: 26, bstun: 12, kb: [60, -760], akb: [60, -800], stop: 5, h: 'mid', fx: 'lvtTap', sfx: 'lvtStaff' }],
    script: lvtDorso,
    ev: [[3, 'lvtScrape'], [5, 'lvtLiftFx']],
    cancel: ['X'], cw: [6, 20],
  },
  SB: {
    name: 'Chamar para Perto', s: 10, a: 2, r: 18, special: true, cd: 420,
    desc: 'O único jeito de mudar a serpente de lugar: ela mergulha e reaparece 260 atrás da Tiamara, 50 quadros depois. Recarga longa.',
    anim: [[0, 'ready'], [5, { p: 'lvtCall', gh: 0.2 }, 'o'], [10, { p: 'lvtDiveCall', gh: 0.4 }, 'snap'], [16, 'lvtDiveCall'], [30, 'ready', 'sine']],
    script(M, F, O, f) { if (f === 10 && !lvtWhy(F)) { F.lvtDiveT = LVT_CALL_T; emit(M, 'lvtCall', F, { px: F.lvtX, to: clamp(F.x - F.face * LVT_CALL_BACK, -LVT_X_MAX, LVT_X_MAX), back: LVT_CALL_BACK, n: LVT_CALL_T }); } },
    ev: [[5, 'lvtShake'], [10, 'lvtStampFx']],
    cancel: ['X'], cw: [10, 18], whiffCancel: true,
  },
  // ---------- no ar ----------
  JS: {
    name: 'Olhar de Cima', s: 8, a: 3, r: 16, air: true, special: true, landLag: 7,
    desc: 'No ar, ela aponta: a serpente põe a cabeça para fora de onde estiver e cospe um jato vertical fino, até 600 de altura.',
    anim: [[0, 'lvtFall'], [4, { p: 'lvtPointW', gh: 0.2 }, 'o'], [8, { p: 'lvtPoint', gh: 0.6 }, 'snap'], [12, 'lvtPoint'], [27, 'lvtFall', 'sine']],
    impulse: [[8, -220, 30]],
    proj: [[8, 'lvtSpit']],
    ev: [[4, 'lvtShake'], [8, 'lvtPointFx']],
  },
  JSD: {
    name: 'Queda no Dorso', s: 5, a: 22, r: 10, air: true, special: true, landEnds: true, landLag: 10,
    desc: 'Cai reto com os dois pés. Com a serpente embaixo (110 ou menos), quica nela, ganha outro pulo e a cabeça dela bate em quem está em cima. Sem a serpente, é só um pisão fraco.',
    anim: [[0, 'lvtFall'], [3, { p: 'lvtDropW', gh: 0.2 }, 'o'], [5, { p: 'lvtDrop', gh: 0.8 }, 'snap'], [27, { p: 'lvtDrop', gh: 0.4 }], [37, 'lvtFall', 'sine']],
    impulse: [[5, 1500, 60]],
    hits: [{ f: 5, n: 22, seg: [LVT_LEG, LVT_HEEL], pad: 20, dmg: 32, stun: 20, bstun: 12, kb: [200, -160], akb: [160, 500], stop: 5, h: 'high', fx: 'lvtSplash', sfx: 'lvtTap' }],
    ev: [[3, 'lvtShake']],
    onLand: lvtDropLand,
  },
  // ---------- supremo ----------
  X: {
    name: 'O Leviatã Inteiro', super: true, special: true, freeze: 20,
    desc: 'Ela ajoelha e canta. O mar atrás do palco sobe numa lombada do tamanho da tela, a cabeça rompe com olhos de luz e o corpo inteiro dá uma volta na luta levando o rival no anel; o anel fecha, ela mergulha com ele e o cospe do alto.',
    s: 18, a: 6, r: 26,
    anim: [[0, 'ready'], [6, { p: 'lvtKneel', gh: 0.2 }, 'o'], [12, { p: 'lvtXCall', gh: 0.4 }, 'o'], [18, { p: 'lvtXStrike', gh: 0.8 }, 'snap'], [24, 'lvtXStrike'], [36, { p: 'lvtKneel', glow: 0.5 }, 'o'], [50, 'ready', 'sine']],
    script(M, F) { F.vx = 0; },
    // a cabeça rompe embaixo do rival: alcança de perto até 350
    hits: [{ f: 18, n: 6, box: [20, -300, 340, 300], dmg: 30, stun: 40, bstun: 26, kb: [40, -300], stop: 10, h: 'mid', fx: 'lvtBite', sfx: 'lvtXHead', chip: 24, g: 60, big: 2, cine: 'lvtWhole' }],
    ev: [[2, 'lvtXCallFx'], [18, 'lvtCallFx']],
  },
});

// ---------- cinemática do supremo: O Leviatã Inteiro ----------
// Total 288, como na ficha, já com os 30 da cabeça que abre a cinemática: 30 + 24 + 26 + 28 + 30 + 40 + 110 (a ficha
// soma 288 com o final 140 e sem contar a abertura; o final perde os 30 da abertura para o total ficar o da ficha)
const LVT_X_LEN = 350, LVT_X_FINAL = 300, LVT_X_FINAL_DMG = 110;
const LVT_X_RINGS = [[130, 24], [160, 26], [190, 28], [220, 30]];
const LVT_X_CLOSE = 250, LVT_X_CLOSE_DMG = 40;

CHAR_DEFS.levi.anims['cine.lvtWhole'] = {
  k: [
    // ajoelha e canta: as mãos sobem devagar
    [0, { p: 'lvtXStrike', glow: 1 }], [16, { p: 'lvtKneel', glow: 0.7 }, 'o'], [36, { p: 'lvtSing', glow: 1 }, 'o'], [70, { p: 'lvtSing', hB: [-10, -60], hd: -30 }, 'sine'],
    [92, { p: 'lvtSing', hB: [-20, -56], hF: [30, -16], sa: -70 }, 'o'], [130, { p: 'lvtSing', hB: [-6, -60] }, 'sine'], [160, { p: 'lvtSing', hB: [-24, -52], hd: -22 }, 'sine'],
    [190, { p: 'lvtSing', hB: [-6, -60] }, 'sine'], [220, { p: 'lvtSing', hB: [-24, -52] }, 'sine'],
    // o anel fecha: a mão fecha em punho e desce
    [244, { p: 'lvtXCall', glow: 1 }, 'o'], [250, { p: 'lvtXStrike', glow: 1 }, 'snap'], [262, { p: 'lvtKneel', hd: 20 }, 'o'],
    // ela olha para cima quando a serpente cospe
    [290, { p: 'lvtKneel', hd: -30 }, 'o'], [300, { p: 'lvtSing', hd: -34 }, 'snap'], [320, 'lvtStand', 'o'], [334, 'lvtBow', 'sine'], [LVT_X_LEN, 'ready', 'sine'],
  ],
  blend: 2,
};

CINE.lvtWhole = {
  len: LVT_X_LEN, aAnim: 'cine.lvtWhole',
  vAnim: [[0, 'cineHit'], [30, 'airHit'], [104, 'lvtCoiled'], [262, 'airHit'], [286, 'cineSpin'], [LVT_X_FINAL - 2, 'airHit']],
  setup(M, A, D) {
    lvtInit(M, A);
    const f = A.face, lim = ARENA.half - ARENA.wallPad - 40;
    const cx = clamp(D.x, -lim + 300, lim - 300), ax = clamp(A.x, -lim, lim);
    emit(M, 'lvtXSetup', A, { target: D.slot, cx, side: f });
    return {
      a: [[0, ax, 0], [16, ax - f * 20, 0, 'o'], [LVT_X_LEN, ax - f * 20, 0]],
      v: [
        [0, D.x, D.y], [30, cx, -40, 'o'], [92, cx, -60, 'sine'], [112, cx, -250, 'o'], [150, cx, -300, 'sine'], [230, cx, -280, 'sine'],
        [LVT_X_CLOSE, cx, -260, 'sine'], [264, cx + f * 60, -130, 'i2'], [278, cx + f * 110, -20, 'i2'], [292, cx + f * 130, -430, 'o'],
        [LVT_X_FINAL - 1, cx + f * 120, -560, 'sine'],
      ],
    };
  },
  // depois do cuspe a serpente volta inteira (cura a ferida), 200 atrás dela
  step(M, A, D, f) {
    if (f !== LVT_X_FINAL + 10) return;
    A.lvtHurtT = 0; A.lvtDiveT = 0; A.lvtUpT = 0; A.lvtUpK = ''; A.lvtReinT = 0; A.lvtV = LVT_V0; A.lvtHomeT = 0;
    lvtBehind(A, 200);
    emit(M, 'lvtXHome', A, { px: A.lvtX });
  },
  events: [
    [4, 'lvtXSing'], [40, 'lvtXSwell'], [92, 'lvtXHead'], [112, 'lvtXCoil'],
    ...LVT_X_RINGS.map(([fr]) => [fr - 2, 'lvtXRing']),
    ...LVT_X_RINGS.map(([fr, dmg]) => [fr, 'dmg', { dmg, fx: 'lvtCoil', sfx: 'lvtXRing', big: 1 }]),
    [LVT_X_CLOSE - 6, 'lvtXClose'], [LVT_X_CLOSE, 'dmg', { dmg: LVT_X_CLOSE_DMG, fx: 'lvtCoil', sfx: 'lvtXRing', big: 2 }],
    [262, 'lvtXDive'], [284, 'lvtXRise'], [LVT_X_FINAL - 2, 'lvtXSpit'], [326, 'lvtXCalm'],
  ],
  final: { f: LVT_X_FINAL, hit: { dmg: LVT_X_FINAL_DMG, stun: 48, kb: [300, 1200], akb: [300, 1250], gb: true, stop: 20, h: 'high', fx: 'lvtXHit', sfx: 'lvtXSpit', big: 2 } },
  cam: [[0, 'mid', 1.05], [18, 'attacker', 1.3], [40, 'mid', 0.62], [92, 'mid', 0.58], [118, 'victim', 0.82], [240, 'victim', 0.95], [262, 'mid', 0.8], [292, 'victim', 1.05], [LVT_X_FINAL, 'victim', 1.3], [318, 'mid', 0.8], [LVT_X_LEN, 'mid', 1.0]],
};

// ---------- IA ----------
// Ela espera: a Mordida só sai quando o rival estiver a 60 ou menos de onde a serpente vai estar (o aviso é a esteira),
// também quando ele vai cair em cima da coluna (no ar ninguém defende); a Rédea alinha a serpente com ele (vira quando
// ela se afasta, acelera de longe, freia quando chega); o Arco sai com o rival entre as duas; o Dorso quando ele pula
// perto da serpente ou quando ele bate nela com a serpente embaixo; a Cauda quando ele pisa no ponto dela; e o Chamar
// para Perto quando a serpente ficou longe dos dois. Gesto de chamar é lento: com o rival perto e livre para castigar,
// ela só chama a Mordida certeira e deixa a guarda e o cajado decidirem (medido: 264 de dano por partida levado no meio
// do gesto, antes desta regra; 120 depois).
function lvtAiRein(AI, F, mode) {
  const f = fwdBit(F), b = backBit(F), dir = mode === 'fast' ? f : mode === 'slow' ? b : 0;
  AI.plan = [{ bits: IN.SPECIAL | IN.DOWN | dir, n: 2 }, { bits: dir, n: 10 }, { bits: 0, n: 4 }];
  return IN.SPECIAL | IN.DOWN | dir;
}
// o rival está batendo e a pancada chega nela antes de a serpente subir: chamar agora é apanhar
function lvtAiThreat(F, O, dist) {
  if (O.st !== 'attack' || !O.mv) return false;
  const OC = charOf(O), mv = OC.moves[O.mv];
  return !!mv && O.mf < mv.s + mv.a && dist < moveReach(OC, O.mv) + 60;
}
// ela pode parar para chamar: o rival está longe ou não pode castigar o gesto
const LVT_AI_OPEN = new Set(['hitstun', 'blockstun', 'block', 'parried', 'gbreak', 'frozen', 'thaw', 'juggle']);
const lvtAiSafe = (O, dist) => dist > 210 || LVT_AI_OPEN.has(O.st) || oppRecovering(O);
// a altura do rival daqui a n quadros, caindo com a gravidade dele
function lvtAiFallY(O, n) {
  const t = n / 60;
  return Math.min(0, O.y + O.vy * t + 0.5 * statsOf(O).gravity * (O.grav || 1) * t * t);
}
function lvtAiHook(AI, M, F, O, dist) {
  if (F.lvtRound !== M.round || !aiFree(F)) return undefined;
  const R = () => aiRand(AI);
  if (F.meter >= 100 && dist < 320 && R() < 0.05) return IN.SUPER;
  const near = Math.abs(F.lvtX - F.x) <= LVT_NEAR && !lvtWhy(F);
  // apertada com a serpente embaixo: o Dorso tira o corpo (invulnerável no começo); senão a guarda decide
  if (lvtAiThreat(F, O, dist)) return near && R() < 0.3 ? aiPress(AI, F, 'SU') : undefined;
  if (lvtWhy(F)) return dist > 320 && R() < 0.02 ? aiPress(AI, F, 'SU') : undefined;
  const safe = lvtAiSafe(O, dist), grounded = O.y > -60 && O.st !== 'down';
  // onde a serpente vai estar quando a Mordida sair (ela crava no quadro 8 e sobe 14 depois) e onde o rival vai estar
  const ahead = F.lvtX + F.lvtDir * F.lvtV * 8 / 60, ox = O.x + clamp(O.vx, -700, 700) * 22 / 60, gap = Math.abs(ahead - ox);
  if (gap <= LVT_UNDER && grounded && (safe || gap <= 30) && R() < 0.55) return aiPress(AI, F, 'SN');
  // no ar ninguém defende: a coluna pega quem vai cair em cima dela
  if (gap <= LVT_UNDER - 10 && O.st === 'air' && lvtAiFallY(O, 22) > -LVT_BITE_H + 40 && R() < 0.6) return aiPress(AI, F, 'SN');
  // o rival entre as duas: o Arco o pega pelas costas no caminho de volta
  const between = (O.x - F.lvtX) * (F.x - O.x) > 0 && Math.abs(O.x - F.lvtX) > 40 && Math.abs(F.x - F.lvtX) > 180;
  if (between && O.y > -160 && R() < (safe ? 0.2 : 0.1)) return aiPress(AI, F, 'SF');
  if (!safe) return undefined;
  if (Math.abs(F.lvtX - O.x) < 150 && grounded && R() < 0.05) return aiPress(AI, F, 'HD');
  if (near && O.y < -80 && dist < 280 && R() < 0.14) return aiPress(AI, F, 'SU');
  if (!(F.cd.SD > 0) && dist > 260 && R() < 0.05) {
    const toward = sgn(O.x - F.lvtX) === F.lvtDir, far = Math.abs(O.x - F.lvtX);
    if (!toward && far > 140) return lvtAiRein(AI, F, 'turn');
    if (toward && far > 520 && F.lvtReinT === 0) return lvtAiRein(AI, F, 'fast');
    if (toward && far < 220 && F.lvtV > LVT_V0) return lvtAiRein(AI, F, 'slow');
  }
  if (!(F.cd.SB > 0) && Math.abs(F.lvtX - F.x) > 620 && Math.abs(F.lvtX - O.x) > 520 && R() < 0.02) return aiPress(AI, F, 'SB');
  return undefined;
}

AI_PLUS.levi = {
  plan: 'zoner', range: 150, keep: 300,
  // os golpes de serpente saem pelo aiHook, que sabe onde ela está; o plano normal só tem cajado e corpo
  poke: ['L1', 'LF', 'LD', 'K', 'KD', 'KF'], mid: ['HF', 'KF'], approach: ['HF', 'LF', 'KF'],
  antiAir: ['SU', 'HU', 'LU', 'KU'],
  combos: [['L1', 'L2', 'LC'], ['LF', 'LF2', 'LCF'], ['LD', 'LD2', 'LCD'], ['LU', 'LU2', 'LCU'], ['LB', 'LB2', 'LCB'], ['K', 'K2', 'KC'], ['KF', 'KF2', 'KCF'], ['KD', 'KD2', 'KCD'], ['KU', 'KU2', 'KCU'], ['KB', 'KB2', 'KCB'], ['L1', 'L2', 'H'], ['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH'], ['K', 'HF'], ['HB']],
  punish: [['L1', 'L2', 'LC'], ['K', 'K2', 'KC'], ['HF'], ['L1', 'L2', 'H'], ['KD', 'KD2', 'KCD']],
  aiHook: lvtAiHook,
};
