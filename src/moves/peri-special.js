// Peri, o Cometa — especiais, aéreos com especial, o supremo e a IA.
//   especial        Fragmento          uma lasca de gelo sobe à frente, faz a curva e desce ATRÁS do oponente (em órbita: Estilingue)
//   → especial      Passagem Rasante   atravessa o oponente rente ao chão, dois acertos, e termina do outro lado
//   ↓ especial      Entrar em Órbita   a até 320: gira em volta do oponente (segurar mantém; soltar é o Estilingue)
//   ↑ especial      Afélio             salto alto que quase para no topo (anti-aéreo na subida); do topo, o aéreo desce com tudo
//   ← especial      Cauda de Íons      meia volta: a cauda fina vira para a frente e fura reto, alcance 360 (recarga 80)
//   no ar           Fragmento do Alto  a lasca desce em curva
//   no ar ↓         Queda de Cometa    mergulho em diagonal com a cabeça de gelo na frente; quica no acerto
//   supremo         O Grande Retorno
'use strict';

const CMT_HOVER_F = 22;   // quadros quase parado no topo do Afélio
const CMT_APEX_T = 70;    // janela do Afélio (depois disso é um pulo comum)

Object.assign(CHAR_DEFS.peri.poses, cmtPoses({
  // fragmento: a mão tira uma lasca da cabeça e lança para o alto, à frente
  cmtThrowW: { hip: [-10, -74], ln: 4, hd: -4, hF: [-6, -16], hB: [26, -6], fF: [34, 0], fB: [-40, 0], glow: 0.6 },
  cmtThrow: { hip: [14, -70], ln: 24, hd: -14, hF: [52, -36], hB: [-26, 12], fF: [50, 0], fB: [-36, -4], glow: 0.9 },
  cmtThrowEnd: { hip: [10, -70], ln: 18, hd: -10, hF: [44, -14], hB: [-22, 14], fF: [48, 0], fB: [-36, 0] },
  // passagem rasante: quase deitado, rente ao chão, os braços para trás como as caudas
  cmtSkimW: { hip: [-12, -56], ln: 30, hd: -16, hF: [20, 26], hB: [-34, 10], fF: [30, 0], fB: [-52, 0] },
  cmtSkim: { hip: [10, -46], ln: 60, hd: -30, hF: [-30, 30], hB: [-46, 16], fF: [50, 0], fB: [-60, -10], glow: 0.7 },
  // afélio: o punho sobe na frente, o corpo vai atrás; no topo, encolhe
  cmtAphW: { hip: [-4, -48], ln: 30, hd: -12, hF: [30, 36], hB: [-30, 22], fF: [36, 0], fB: [-38, 0], glow: 0.4 },
  cmtAphRise: { hip: [4, -94], ln: -10, hd: -22, hF: [30, -56], hB: [-30, -10], fF: [20, -40], fB: [-16, -10], glow: 1 },
  // cauda de íons: meia volta de costas, a cauda fina vira para a frente e fura
  cmtIonW: { hip: [-10, -72], ln: 6, hd: -6, hF: [26, -6], hB: [-20, 10], fF: [30, 0], fB: [-40, 0], glow: 0.5 },
  cmtIon: { hip: [-16, -70], ln: -14, hd: -10, hF: [40, -24], hB: [-30, -20], fF: [34, 0], fB: [-44, 0], glow: 1 },
  cmtIonEnd: { hip: [-8, -72], ln: 0, hd: -6, hF: [34, -8], hB: [-24, 8], fF: [32, 0], fB: [-40, 0] },
  // no ar
  cmtAirThrowW: { hip: [0, -90], ln: -8, hd: 4, hF: [-6, -22], hB: [26, -6], fF: [22, -40], fB: [-10, -24], glow: 0.5 },
  cmtAirThrow: { hip: [0, -88], ln: 24, hd: -6, hF: [54, 24], hB: [-30, 4], fF: [24, -36], fB: [-12, -18], glow: 0.9 },
  cmtCometW: { hip: [0, -92], ln: -16, hd: 10, hF: [24, -40], hB: [-14, -36], fF: [16, -40], fB: [-16, -26], glow: 0.6 },
  // supremo
  cmtXGone: { hip: [0, -88], ln: 80, hd: -30, hF: [-30, 20], hB: [-44, 10], fF: [-58, -46], fB: [-70, -34], glow: 1, gh: 1 },
  cmtXLand: { hip: [10, -52], ln: 40, hd: -16, hF: [36, 34], hB: [-40, 10], fF: [52, 0], fB: [-46, -4], glow: 0.6 },
}));

// fragmento: o alvo é atrás do oponente (do lado de lá), onde a lasca vai descer
function cmtShardTarget(F, O) {
  const side = sgn(O.x - F.x) || F.face, lim = cmtLim();
  return clamp(O.x + side * 70, -lim, lim);
}
// afélio: sobe, quase para no topo; golpe aéreo do topo desce com tudo
function cmtApexScript(M, F, O, f) {
  if (f === 4) { F.cmtApexT = CMT_APEX_T; F.cmtHover = 0; }
}
function cmtApexTick(M, F, O) {
  if (!(F.cmtApexT > 0)) return;
  F.cmtApexT--;
  const airborne = F.y < -20 && (F.st === 'air' || (F.st === 'attack' && moveOf(F) && (moveOf(F).id === 'SU' || moveOf(F).air)));
  if (!airborne) { F.cmtApexT = 0; F.cmtHover = 0; return; }
  // no topo (subida acabando), ele quase para no ar
  if (F.cmtHover === 0 && F.vy > -180 && F.st !== 'attack') { F.cmtHover = CMT_HOVER_F; emit(M, 'cmtApex', F, { px: F.x, py: F.y }); }
  if (F.cmtHover > 0) {
    F.cmtHover--;
    F.vy = 24 - statsOf(F).gravity * DT;
    F.vx *= 0.9;
    if (F.cmtHover === 0) F.cmtApexT = 0;
  }
}
// do topo do Afélio, o aéreo desce com tudo na direção do oponente
function cmtApexDive(M, F, O, id) {
  if (!(F.cmtHover > 0) && !(F.cmtApexT > 0 && F.vy > -120)) return;
  F.cmtHover = 0; F.cmtApexT = 0;
  F.vy = 1350;
  F.vx = clamp((O.x - F.x) * 2.4, -560, 560);
  emit(M, 'cmtApexDive', F, { id });
}

Object.assign(MOVES.peri, {
  SN: {
    name: 'Fragmento', s: 10, a: 3, r: 20, special: true,
    desc: 'Tira uma lasca de gelo da cabeça e lança para o alto: ela faz a curva por cima e desce atrás do oponente. Em órbita, o especial é o Estilingue.',
    anim: [[0, 'ready'], [5, { p: 'cmtThrowW', gh: 0.2 }, 'o'], [8, { p: 'cmtThrowW', hip: [-12, -74] }], [10, { p: 'cmtThrow', gh: 0.7 }, 'snap'], [14, 'cmtThrow'], [21, 'cmtThrowEnd', 'o'], [33, 'ready', 'sine']],
    proj: [[10, 'cmtShard']],
    ev: [[5, 'cmtPluck'], [10, 'cmtThrowFx']],
    cancel: ['X'], cw: [10, 24],
  },
  SF: {
    name: 'Passagem Rasante', s: 8, a: 13, r: 16, special: true, multi: true,
    desc: 'Abaixa como quem larga e atravessa o oponente rente ao chão, deixando a cauda de poeira: dois acertos, e ele termina do outro lado.',
    anim: [[0, 'ready'], [5, { p: 'cmtSkimW', gh: 0.3 }, 'o'], [8, { p: 'cmtSkim', gh: 1 }, 'snap'], [20, { p: 'cmtSkim', gh: 0.8 }], [26, { p: 'cmtBrake', gh: 0.2 }, 'o'], [37, 'ready', 'sine']],
    hits: [
      { f: 9, n: 4, seg: [CMT_HAND, CMT_LEG_HIP], pad: 26, dmg: 32, stun: 24, bstun: 12, kb: [60, 0], stop: 4, h: 'low', fx: 'cmtDust', sfx: 'cmtPass' },
      // a cauda de poeira bate quando ele já passou: o acerto é atrás dele
      { f: 14, n: 5, box: [-190, -150, 220, 150], dmg: 40, stun: 24, bstun: 12, kb: [-320, -200], stop: 7, h: 'mid', fx: 'cmtDust', sfx: 'cmtDust', big: 1 },
    ],
    script(M, F, O, f) {
      if (f === 8) { F.cmtPx0 = F.x; F.cmtPx1 = clamp(O.x + (sgn(O.x - F.x) || F.face) * 150, -cmtLim(), cmtLim()); }
      if (f >= 8 && f <= 20) {
        const u = Ease.io((f - 7) / 13);
        cmtGoTo(F, lerp(F.cmtPx0, F.cmtPx1, u), 0);
        F.noPush = 1;
      }
      if (f === 21) { F.vx = 0; F.face = sgn(O.x - F.x) || F.face; }
    },
    ev: [[5, 'cmtRunStart'], [8, 'cmtSkimFx'], [14, 'cmtTailWhip'], [21, 'cmtSkidFx']],
    cancel: ['X'], cw: [14, 28],
  },
  // a entrada da órbita: agacha, e a órbita começa (a posição passa a ser escrita pelo ângulo em moves/peri.js)
  SD: {
    name: 'Entrar em Órbita', s: 5, a: 1, r: 4, special: true,
    desc: 'A até 320 do oponente: Peri deixa o chão e gira em volta dele numa elipse, rápido rente ao chão e quase parado no alto. Segurar mantém; soltar é o Estilingue.',
    anim: [[0, 'ready'], [4, { p: 'cmtCrouch', gh: 0.2 }, 'o'], [6, { p: 'cmtOrbit', gh: 0.6 }, 'snap'], [10, 'cmtOrbit']],
    script(M, F, O, f) { if (f === 5) cmtEnter(M, F, O); },
    ev: [[3, 'cmtOrbitCall']],
  },
  SU: {
    name: 'Afélio', s: 4, a: 9, r: 13, special: true, landEnds: true, landLag: 8,
    desc: 'Salto alto que pega quem vem de cima na subida e quase para no topo. Do topo, qualquer golpe aéreo desce com tudo em cima do oponente.',
    anim: [[0, 'ready'], [3, { p: 'cmtAphW', gh: 0.2 }, 'o'], [5, { p: 'cmtAphRise', gh: 1 }, 'snap'], [13, { p: 'cmtAphRise', gh: 0.6 }], [20, { p: 'cmtApex', gh: 0.2 }, 'o'], [26, 'cmtApex', 'sine']],
    impulse: [[4, -1720]],
    vel: [[0, 0], [3, 340], [13, 90]],
    inv: [1, 6],
    hits: [{ f: 4, n: 9, seg: [CMT_HAND, CMT_HEAD], pad: 38, dmg: 58, stun: 30, bstun: 14, kb: [100, -900], akb: [120, -980], stop: 7, h: 'mid', fx: 'cmtIce', sfx: 'cmtApex', big: 1 }],
    script: cmtApexScript,
    ev: [[3, 'cmtFloorTouch'], [5, 'cmtAphFx']],
    cancel: ['X'], cw: [8, 20],
  },
  SB: {
    name: 'Cauda de Íons', s: 12, a: 4, r: 22, special: true, cd: 80,
    desc: 'Meia volta rápida de costas: a cauda fina de íons vira para a frente e fura reto até 360. Recarga longa.',
    anim: [[0, 'ready'], [6, { p: 'cmtIonW', gh: 0.2 }, 'o'], [10, { p: 'cmtIon', turn: 0.6, gh: 0.5 }, 'sine'], [12, { p: 'cmtIon', turn: 1, gh: 0.8 }, 'snap'], [16, { p: 'cmtIon', turn: 1 }], [26, { p: 'cmtIonEnd', turn: 2 }, 'o'], [38, { p: 'ready', turn: 2 }, 'sine']],
    hits: [{ f: 12, n: 4, box: [24, -132, 336, 44], dmg: 58, stun: 24, bstun: 13, kb: [520, -120], stop: 7, h: 'high', fx: 'cmtIon', sfx: 'cmtIon', big: 1, chip: 5 }],
    ev: [[6, 'cmtIonCharge'], [12, 'cmtIonFx']],
    cancel: ['X'], cw: [12, 28],
  },
  // ---------- no ar ----------
  JS: {
    name: 'Fragmento do Alto', s: 8, a: 3, r: 17, air: true, special: true, landLag: 7,
    desc: 'No ar, arranca uma lasca do núcleo e a joga para baixo: ela desce em curva, à frente e por baixo.',
    anim: [[0, 'cmtFall'], [4, { p: 'cmtAirThrowW', gh: 0.2 }, 'o'], [8, { p: 'cmtAirThrow', gh: 0.7 }, 'snap'], [11, 'cmtAirThrow'], [28, 'cmtFall', 'sine']],
    impulse: [[8, -180, 40]],
    proj: [[8, 'cmtShardDive']],
    ev: [[4, 'cmtPluck']],
  },
  JSD: {
    name: 'Queda de Cometa', s: 7, a: 16, r: 12, air: true, special: true, landEnds: true, landLag: 12,
    desc: 'Mergulho em diagonal com a cabeça de gelo na frente e as caudas abertas atrás. Se acerta, quica no oponente e volta para o ar.',
    anim: [[0, 'cmtFall'], [4, { p: 'cmtCometW', gh: 0.3 }, 'o'], [7, { p: 'cmtDive', ln: 52, gh: 1, glow: 1 }, 'snap'], [23, { p: 'cmtDive', ln: 52, gh: 0.6, glow: 0.6 }], [35, { p: 'cmtFall', gh: 0, glow: 0 }, 'sine']],
    impulse: [[7, 1300, 760]],
    hitBounce: [260, 980],
    hits: [{ f: 7, n: 16, seg: [CMT_HEAD, CMT_HAND], pad: 28, dmg: 56, stun: 24, bstun: 13, kb: [260, -260], akb: [240, 700], gb: true, stop: 8, h: 'high', fx: 'cmtIce', sfx: 'cmtImpact', big: 1, chip: 4 }],
    ev: [[4, 'cmtGlowFx'], [7, 'cmtCometFx']],
    onLand(M, F) { emit(M, 'mvfx', F, { name: 'cmtCraterFx', o: { r: 90 }, mv: 'JSD' }); },
  },
  // ---------- supremo ----------
  X: {
    name: 'O Grande Retorno', super: true, special: true, freeze: 20,
    desc: 'Uma rasante que acerta e vai embora: Peri some numa curva longa, vira um ponto de luz no céu escurecido e volta como cometa inteiro, três passagens cada vez mais perto e a última atravessando o oponente.',
    s: 20, a: 8, r: 24,
    anim: [[0, 'ready'], [4, { p: 'cmtSkimW', gh: 0.3 }, 'o'], [8, { p: 'cmtSkim', gh: 0.7 }, 'o'], [15, { p: 'cmtSkimW', hip: [-16, -54], gh: 0.9 }], [20, { p: 'cmtSkim', gh: 1, glow: 1 }, 'snap'], [28, { p: 'cmtSkim', gh: 0.8 }], [38, { p: 'cmtBrake', gh: 0 }, 'o'], [50, 'ready', 'sine']],
    // agacha no flash e dispara ainda com o tempo parado; para rente ao oponente (nunca o atravessa antes do golpe)
    script(M, F, O, f) {
      if (f < 8) F.vx = 0;
      else if (f <= 27) chaseTo(F, O, 46, 1500);
      else F.vx *= 0.8;
    },
    hits: [{ f: 20, n: 8, seg: [CMT_HAND, CMT_LEG_HIP, CMT_HEAD], pad: 30, dmg: 24, stun: 40, bstun: 26, kb: [60, -200], stop: 10, h: 'mid', fx: 'cmtIce', sfx: 'cmtPass', chip: 24, g: 60, big: 2, cine: 'cmtReturn' }],
    ev: [[2, 'cmtXCall'], [8, 'cmtRunStart'], [20, 'cmtSkimFx']],
  },
});

// ---------- projéteis ----------
// fragmento: sobe à frente, faz a curva por cima e desce atrás do oponente (só acerta na descida)
const CMT_SHARD_T = 36;
PROJ.cmtShard = {
  life: CMT_SHARD_T + 6, hits: 1, w: 46, h: 46,
  hit: { dmg: 36, stun: 20, bstun: 11, kb: [-180, -80], akb: [-160, 360], stop: 6, h: 'high', fx: 'cmtIce', sfx: 'cmtIce', chip: 4 },
  init(M, P, F, O) {
    P.x0 = F.x + F.face * 40; P.y0 = F.y - 150; P.x = P.x0; P.y = P.y0;
    P.x1 = cmtShardTarget(F, O); P.vx = F.face * 400; P.seed = 5 + (P.id % 11);
  },
  step(M, P) {
    const u = Math.min(1, P.t / CMT_SHARD_T), px = P.x, py = P.y;
    P.x = lerp(P.x0, P.x1, Ease.sine(u));
    P.y = lerp(P.y0, -20, u * u) - Math.sin(Math.PI * u) * 230;
    P.vx = (P.x - px) / DT; P.vy = (P.y - py) / DT;
    if (u >= 1) { killProj(M, P, 'ground'); emit(M, 'cmtShardLand', M.fighters[P.owner], { px: P.x }); }
  },
  active(P) { return P.t > CMT_SHARD_T * 0.48; },
};
// fragmento do alto: desce em curva, à frente e por baixo
PROJ.cmtShardDive = {
  life: 44, hits: 1, w: 46, h: 46,
  hit: { dmg: 38, stun: 18, bstun: 11, kb: [220, -200], akb: [200, 520], stop: 5, h: 'high', fx: 'cmtIce', sfx: 'cmtIce', chip: 4 },
  init(M, P, F) { P.x = F.x + F.face * 50; P.y = F.y - 70; P.vx = F.face * 820; P.vy = 120; P.seed = 3 + (P.id % 11); },
  step(M, P) {
    // a curva: perde velocidade na frente e ganha na queda
    P.vx *= 0.965; P.vy += 2600 * DT;
    P.x += P.vx * DT; P.y += P.vy * DT;
    if (P.y >= -20) { killProj(M, P, 'ground'); emit(M, 'cmtShardLand', M.fighters[P.owner], { px: P.x }); }
  },
};

// ---------- cinemática do supremo: O Grande Retorno ----------
const CMT_X_LEN = 330, CMT_X_FINAL = 236;
const CMT_X_PASS = [[150, 26], [180, 28], [206, 30]];

CHAR_DEFS.peri.anims['cine.cmtReturn'] = {
  k: [
    // passa e vai embora numa curva longa, deitado; as caudas ficam para trás
    [0, { p: 'cmtSkim', gh: 1, glow: 1 }], [10, { p: 'cmtBank', gh: 1 }, 'o'], [30, { p: 'cmtXGone', rot: -30 }, 'sine'], [56, { p: 'cmtXGone', rot: -40, vis: 0.4 }, 'sine'],
    // no alto, longe: um ponto de luz (o corpo quase some)
    [70, { p: 'cmtXGone', rot: 20, vis: 0.15 }, 'sine'], [120, { p: 'cmtXGone', rot: 30, vis: 0.4 }, 'sine'],
    // as passagens: cada vez mais perto, deitado na curva
    [140, { p: 'cmtDive', rot: 20, vis: 1, gh: 1, glow: 1 }, 'o'], [150, { p: 'cmtDive', rot: 10, gh: 1 }, 'snap'], [164, { p: 'cmtBank', rot: -20 }, 'sine'],
    [180, { p: 'cmtDive', rot: 10, gh: 1 }, 'snap'], [194, { p: 'cmtBank', rot: -24 }, 'sine'], [206, { p: 'cmtDive', rot: 6, gh: 1 }, 'snap'], [222, { p: 'cmtXGone', rot: -10 }, 'sine'],
    // o cometa inteiro atravessa o oponente
    [CMT_X_FINAL, { p: 'cmtXGone', rot: 0, gh: 1, glow: 1 }, 'snap'], [252, { p: 'cmtXLand', rot: 0, sq: 0.84, gh: 0.6 }, 'o'], [262, { p: 'cmtBrake', sq: 1, gh: 0 }, 'o'],
    [290, { p: 'cmtStand', glow: 0 }, 'sine'], [304, { p: 'cmtStand', hd: 14 }, 'o'], [310, { p: 'cmtStand', hd: -10 }, 'snap'], [316, { p: 'cmtStand', hd: 6 }, 'snap'], [CMT_X_LEN, 'ready', 'sine'],
  ],
  blend: 2,
};

CINE.cmtReturn = {
  len: CMT_X_LEN, aAnim: 'cine.cmtReturn',
  vAnim: [[0, 'cineHit'], [14, 'airHit'], [60, 'cineHeld'], [138, 'cineSpin'], [CMT_X_FINAL - 2, 'airHit']],
  setup(M, A, D) {
    cmtInit(M, A);
    A.cmtOrb = false; A.grav = 1;
    const f = A.face, lim = ARENA.half - ARENA.wallPad - 40;
    const vx = clamp(D.x, -lim + 240, lim - 240), vy = -110;
    // ele vai embora para a frente e para o alto, e volta pelos dois lados (a elipse inteira, cada vez mais perto)
    const far = clamp(vx + f * 900, -lim, lim), back = clamp(vx - f * 900, -lim, lim);
    emit(M, 'cmtXSetup', A, { target: D.slot, cx: vx, cy: vy, side: f });
    return {
      a: [
        [0, A.x, 0], [12, vx + f * 220, -40, 'o'], [34, vx + f * 640, -420, 'sine'], [60, far, -1000, 'sine'],
        [120, back, -1100, 'sine'], [136, back, -520, 'i2'], [150, vx, vy - 20, 'l'], [164, vx + f * 520, -360, 'o'],
        [172, vx + f * 380, -260, 'sine'], [180, vx, vy - 10, 'l'], [190, vx - f * 360, -220, 'o'], [198, vx - f * 220, -160, 'sine'],
        [206, vx, vy, 'l'], [222, vx + f * 300, -300, 'o'], [230, vx + f * 120, -160, 'i2'], [CMT_X_FINAL, vx - f * 40, -60, 'l'],
        [252, vx - f * 260, 0, 'o'], [270, vx - f * 300, 0, 'sine'], [CMT_X_LEN, vx - f * 300, 0],
      ],
      v: [[0, D.x, D.y], [16, vx, vy - 60, 'o'], [60, vx, vy - 80, 'sine'], [140, vx, vy - 70, 'sine'], [CMT_X_FINAL - 1, vx, vy - 40, 'sine']],
    };
  },
  events: [
    [2, 'cmtXLeave'], [40, 'cmtXCool'], [66, 'cmtXStar'], [84, 'cmtXPath'], [118, 'cmtXGrow'],
    ...CMT_X_PASS.map(([f], i) => [f - 6, i === 0 ? 'cmtXFar' : 'cmtXNear']),
    ...CMT_X_PASS.map(([f, dmg]) => [f, 'dmg', { dmg, fx: 'cmtIce', sfx: 'cmtPass', big: 1 }]),
    [CMT_X_FINAL - 6, 'cmtXCross'], [CMT_X_FINAL, 'cmtXImpact'], [244, 'cmtXRain'], [296, 'cmtXSettle'],
  ],
  final: { f: CMT_X_FINAL, hit: { dmg: 162, stun: 44, kb: [-420, -700], akb: [-380, -760], stop: 20, h: 'high', fx: 'cmtXHit', sfx: 'cmtXCross', big: 2 } },
  cam: [[0, 'mid', 1.05], [12, 'attacker', 1.15], [40, 'mid', 0.72], [70, 'victim', 0.8], [118, 'victim', 0.9], [146, 'victim', 1.15], [212, 'mid', 1.0], [CMT_X_FINAL, 'victim', 1.3], [252, 'mid', 0.76], [CMT_X_LEN, 'mid', 1.0]],
};

// ---------- IA ----------
// a órbita é o centro: perto e com fôlego, entra; em órbita, segura o especial e escolhe a hora de sair — descendo um
// lado, rente ao chão e perto dele (o periélio: rasante com o chute, bônus alto), ou bem em cima dele (o mergulho do
// Núcleo, que troca o lado). Sem hora boa, solta antes de acabar o fôlego. De longe, fragmento; quem pula de perto leva
// o Afélio; a cauda de íons pune de média distância.
function cmtAiOrbitStep(AI) {
  const R = () => aiRand(AI);
  let t = 0;
  return (F, O) => {
    t++;
    if (!F.cmtOrb) { if (t > 8) AI.plan.length = 0; return 0; }
    const dx = Math.abs(O.x - F.x), k = cmtSpeedK(F.cmtW);
    const skim = k > 0.6 && F.y > -150 && F.vy > 0 && dx < 170 && F.cmtT > 12;
    const over = dx < 34 && Math.sin(F.cmtTh) > 0.9 && O.y > -10;
    if (skim) { AI.plan.length = 0; return IN.SPECIAL | (R() < 0.7 ? IN.KICK : IN.LIGHT); }
    if (over && R() < 0.5) { AI.plan.length = 0; return IN.SPECIAL | IN.DOWN | IN.HEAVY; }
    if (F.cmtLap < 10) { AI.plan.length = 0; return 0; }
    return IN.SPECIAL;
  };
}
function cmtAiHook(AI, M, F, O, dist) {
  if (F.cmtRound !== M.round || !aiFree(F) || F.cmtOrb) return undefined;
  const R = () => aiRand(AI);
  if (F.meter >= 100 && dist < 260 && R() < 0.05) return IN.SUPER;
  // anti-aéreo: o Afélio pega quem vem de cima
  if (O.y < -90 && O.vy < 300 && dist < 200 && R() < 0.14) return aiPress(AI, F, 'SU');
  // órbita: entra perto e decide a saída a cada quadro
  if (dist > 130 && dist < 300 && F.cmtLap >= 60 && !cmtWhyNot(M, F, O) && O.st !== 'attack' && R() < 0.06) {
    const bits = slotBits(F, 'SD');
    AI.plan = [{ bits, n: 2 }, { bits: IN.SPECIAL, n: 8 }, { bits: cmtAiOrbitStep(AI), n: 200 }];
    return bits;
  }
  if (dist > 340 && R() < 0.035) return aiPress(AI, F, 'SN');
  if (dist > 160 && dist < 340 && !(F.cd.SB > 0) && R() < 0.03) return aiPress(AI, F, 'SB');
  if (dist > 200 && dist < 420 && R() < 0.025) return aiPress(AI, F, 'SF');
  return undefined;
}

AI_PLUS.peri = {
  plan: 'poke', range: 140, keep: 220,
  poke: ['L1', 'LF', 'LD', 'K', 'KD', 'KF'], far: ['SN', 'SF', 'SB'], mid: ['SF', 'HF', 'SB', 'SN'], approach: ['HF', 'LF', 'KF', 'SF'],
  antiAir: ['SU', 'HU', 'LU', 'KU'],
  combos: [['L1', 'L2', 'LC'], ['LF', 'LF2', 'LCF'], ['LD', 'LD2', 'LCD'], ['LU', 'LU2', 'LCU'], ['LB', 'LB2', 'LCB'], ['K', 'K2', 'KC'], ['KF', 'KF2', 'KCF'], ['KD', 'KD2', 'KCD'], ['KU', 'KU2', 'KCU'], ['KB', 'KB2', 'KCB'], ['L1', 'L2', 'H'], ['L1', 'L2', 'SF'], ['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH'], ['K', 'HF'], ['HD'], ['HB']],
  punish: [['L1', 'L2', 'LC'], ['K', 'K2', 'KC'], ['HF'], ['L1', 'L2', 'H'], ['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH']],
  aiHook: cmtAiHook,
};

// ---------- o Afélio no passo do quadro ----------
// o topo quase parado e o mergulho do aéreo começado lá em cima (encadeados nos ganchos de moves/peri.js)
{
  const tick = CHAR_DEFS.peri.onTick, start = CHAR_DEFS.peri.onStart;
  CHAR_DEFS.peri.onTick = (M, F, O) => { tick(M, F, O); cmtApexTick(M, F, O); };
  CHAR_DEFS.peri.onStart = (M, F, O, id, mv) => {
    const wasOrb = F.cmtOrb;
    start(M, F, O, id, mv);
    if (!wasOrb && mv && mv.air && id !== 'SU') cmtApexDive(M, F, O, id);
  };
}
