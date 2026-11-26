// Raposa de Nove Caudas — especiais, aéreos e supremo. Cada especial de truque gasta cauda: a Ilusão deixa o eco um passo à
// frente; a Troca troca de lugar com ele (ou larga um e salta para trás); o Fogo-de-raposa põe três fogos-fátuos em órbita
// que depois caçam; o Encanto tonteia por um instante. O Leque de Caudas (anti-aéreo) é de graça e bate com as caudas.
// Supremo: Raposa Celeste. As nove caudas acendem, o fogo-de-raposa sobe atrás dela e vira uma raposa do tamanho do palco,
// que salta, morde, enrola o oponente nas nove caudas e se desfaz em fogos-fátuos.
'use strict';

const HUL_WISP_N = 3;
const HUL_WISP_ORBIT = 46;          // quadros em órbita antes de caçar
const HUL_WISP_GAP = 9;             // um sai depois do outro
const HUL_WISP_SPEED = 640;
const HUL_WISP_TURN = 0.15;         // o quanto a caça corrige a rota por quadro (rad)
const HUL_AIR = 'hulFall';

Object.assign(CHAR_DEFS.huli.poses, hulPoses({
  // ilusão: passa a manga diante do corpo; a imagem dela sai pela frente e ela recua
  hulIllW: { hip: [-6, -82], ln: -4, hd: 6, hF: [10, -24], hB: [-20, -4], fF: [32, 0], fB: [-36, 0], aux: 5, nk: 0, glow: 0.6 },
  hulIll: { hip: [-16, -78], ln: -12, hd: 10, hF: [54, -20], hB: [-34, -18], fF: [26, 0], fB: [-48, 0], aux: 5, nk: 3, glow: 1 },
  hulIllEnd: { hip: [-10, -80], ln: -4, hd: 4, hF: [34, -8], hB: [-18, -26], fF: [30, 0], fB: [-38, 0], aux: 0, nk: 3, glow: 0.3 },
  // fogo-de-raposa: as duas mãos se abrem em concha e o fogo sobe
  hulWispW: { hip: [-4, -78], ln: 6, hd: 10, hF: [22, 10], hB: [10, 12], fF: [32, 0], fB: [-38, 0], aux: 1, nk: 1, glow: 0.7 },
  hulWispGo: { hip: [6, -86], ln: -10, hd: -10, hF: [48, -40], hB: [-36, -40], fF: [36, 0], fB: [-36, 0], aux: 1, nk: 1, glow: 1 },
  hulWispRest: { hip: [2, -82], ln: 0, hd: -2, hF: [40, -14], hB: [-26, -10], fF: [34, 0], fB: [-36, 0], aux: 1, nk: 0, glow: 0.4 },
  // encanto: o sinal de dois dedos desenha o selo e sopra
  hulCharmW: { hip: [-10, -80], ln: -6, hd: 4, hF: [10, -36], hB: [-22, 4], fF: [30, 0], fB: [-40, 0], aux: 3, glow: 0.6 },
  hulCharmDraw: { hip: [-6, -80], ln: 2, hd: 2, hF: [40, -30], hB: [-22, 6], fF: [32, 0], fB: [-40, 0], aux: 3, pl: 30, pa: -40, glow: 0.9 },
  hulCharmGo: { hip: [16, -76], ln: 18, hd: -6, hF: [62, -16], hB: [-30, 8], fF: [56, 0], fB: [-42, 0], aux: 4, pl: 40, pa: -6, glow: 1 },
  // leque de caudas: agacha e sobe girando, as caudas abertas para cima
  hulFanW: { hip: [-2, -52], ln: 26, hd: 8, hF: [28, 30], hB: [-14, 32], fF: [36, 0], fB: [-36, 0], aux: 5, nk: 5, glow: 0.5 },
  hulFan: { hip: [0, -92], ln: -10, hd: -20, hF: [34, -54], hB: [-22, -58], fF: [14, -32], fB: [-12, -12], aux: 2, nk: 2, pl: 20, pa: -90, glow: 1 },
  hulFanTop: { hip: [0, -94], ln: -16, hd: -24, hF: [16, -64], hB: [-26, -54], fF: [20, -38], fB: [-16, -22], aux: 0, nk: 0, glow: 0.6 },
  // troca: gira no lugar e some num rodopio de fogo
  hulSwapW: { hip: [-4, -78], ln: 4, hd: 6, hF: [24, -18], hB: [-26, -14], fF: [30, 0], fB: [-34, 0], aux: 3, nk: 5, glow: 0.5 },
  hulSwap: { hip: [0, -82], ln: -6, hd: 0, hF: [20, -50], hB: [-20, -48], fF: [16, 0], fB: [-16, 0], aux: 3, nk: 3, glow: 1, vis: 0.15 },
  hulSwapOut: { hip: [-4, -74], ln: 14, hd: 8, hF: [40, -14], hB: [-14, -30], fF: [36, 0], fB: [-38, 0], aux: 0, nk: 3, glow: 0.6 },
  // ---- no ar ----
  hulAirClawW: { hip: [0, -90], ln: -6, hd: 4, hF: [8, -30], hB: [-24, -6], fF: [24, -30], fB: [-14, -14], aux: 0 },
  hulAirClaw: { hip: [0, -88], ln: 20, hd: 6, hF: [60, 6], hB: [-30, -6], fF: [20, -36], fB: [-22, -16], aux: 2, pl: 20, pa: 30 },
  hulAirKnW: { hip: [0, -88], ln: 10, hd: 2, hF: [24, 2], hB: [-26, 4], fF: [26, -46], fB: [-6, -30] },
  hulAirKn: { hip: [0, -88], ln: -22, hd: 4, hF: [4, -4], hB: [-30, -10], fF: [88, -24], fB: [-8, -36] },
  hulAirRakeW: { hip: [0, -92], ln: -14, hd: -8, hF: [12, -58], hB: [-8, -56], fF: [22, -30], fB: [-14, -16], aux: 2, nk: 2, pl: 20, pa: -100, glow: 0.5 },
  hulAirRake: { hip: [0, -86], ln: 34, hd: 10, hF: [56, 32], hB: [42, 38], fF: [10, -36], fB: [-24, -20], aux: 2, nk: 2, pl: 24, pa: 70, glow: 1 },
  hulAirFireW: { hip: [0, -90], ln: -14, hd: -8, hF: [16, -44], hB: [-24, -30], fF: [22, -30], fB: [-14, -14], aux: 1, glow: 0.8 },
  hulAirFire: { hip: [0, -90], ln: 22, hd: 8, hF: [56, 24], hB: [-30, -6], fF: [22, -34], fB: [-16, -18], aux: 5, glow: 1 },
  hulAirElbW: { hip: [0, -92], ln: -10, hd: -4, hF: [12, -40], hB: [-22, -22], fF: [22, -32], fB: [-12, -18], aux: 0 },
  hulAirElb: { hip: [0, -88], ln: 28, hd: 12, hF: [44, 28], hB: [-24, -10], fF: [18, -38], fB: [-14, -22], aux: 2, pl: 20, pa: 70 },
  hulAirDiveW: { hip: [0, -94], ln: -8, hd: -10, hF: [14, -60], hB: [-14, -58], fF: [24, -34], fB: [-16, -28], aux: 2, nk: 2, glow: 0.6 },
  hulAirDive: { hip: [0, -92], ln: 16, hd: 14, hF: [32, 46], hB: [-12, 46], fF: [12, -30], fB: [-12, -26], aux: 2, nk: 2, pl: 18, pa: 90, glow: 1 },
  hulAirStomp: { hip: [0, -88], ln: -30, hd: 14, hF: [-4, -22], hB: [-26, -12], fF: [62, 8], fB: [-20, -40] },
  hulFoxDiveW: { hip: [0, -92], ln: 36, hd: 16, hF: [50, 8], hB: [40, 14], fF: [-10, -50], fB: [-26, -44], aux: 1, nk: 1, glow: 0.6 },
  hulFoxDive: { hip: [0, -90], ln: 72, hd: 24, hF: [58, 32], hB: [46, 40], fF: [-34, -56], fB: [-46, -46], aux: 2, nk: 2, pl: 22, pa: 60, glow: 1, gh: 0.8 },
  // ---- supremo ----
  hulXCall: { hip: [-2, -84], ln: -8, hd: -16, hF: [46, -46], hB: [-46, -44], fF: [30, 0], fB: [-30, 0], aux: 1, nk: 1, glow: 1 },
  hulXPalm: { hip: [12, -76], ln: 14, hd: -8, hF: [62, -24], hB: [-44, -40], fF: [54, 0], fB: [-44, 0], aux: 4, nk: 1, pl: 30, pa: -10, glow: 1 },
  hulXFloat: { hip: [0, -88], ln: -4, hd: -8, hF: [44, -34], hB: [-40, -30], fF: [14, -16], fB: [-20, -6], aux: 1, nk: 1, glow: 1 },
  hulXPoint: { hip: [4, -86], ln: 6, hd: -2, hF: [62, -20], hB: [-30, 6], fF: [16, -14], fB: [-20, -6], aux: 3, nk: 5, glow: 1 },
  hulXSnap: { hip: [-4, -86], ln: -6, hd: -12, hF: [20, -54], hB: [-16, 24], fF: [18, -8], fB: [-22, 0], aux: 3, nk: 5, glow: 1 },
}));

// ---------- o fogo-de-raposa ----------
// três fogos-fátuos: orbitam o corpo dela (seguram projéteis que batem neles) e depois, um a um, caçam o oponente
PROJ.hulWisp = {
  life: 230, hits: 1, rehit: 30, noReflect: true,
  hit: { dmg: 22, stun: 20, bstun: 9, kb: [150, 0], akb: [170, -300], stop: 4, h: 'mid', fx: 'hulWispHit', sfx: 'hulWispHit', chip: 2, g: 8 },
  init(M, P, F, O, o) {
    P.o.i = o.i; P.o.a = o.i / HUL_WISP_N * TAU; P.o.go = HUL_WISP_ORBIT + o.i * HUL_WISP_GAP;
    P.x = F.x + Math.cos(P.o.a) * 60; P.y = F.y - 110 + Math.sin(P.o.a) * 22; P.face = F.face;
    P.o.ang = F.face > 0 ? -0.4 : Math.PI + 0.4;
  },
  step(M, P) {
    const F = M.fighters[P.owner], D = M.fighters[1 - P.owner];
    if (P.t < P.o.go) {
      P.o.a += 0.16;
      const r = 62 + Math.sin(P.t * 0.2 + P.o.i) * 8;
      P.x = lerp(P.x, F.x + Math.cos(P.o.a) * r, 0.5); P.y = lerp(P.y, F.y - 112 + Math.sin(P.o.a) * r * 0.36, 0.5);
      if (P.t === P.o.go - 1) emit(M, 'hulWispHunt', F, { id: P.id, px: P.x, py: P.y });
      return;
    }
    // caça: corrige a rota para o peito dele, sem virar de uma vez
    const tx = D.x, ty = D.y - 100, want = Math.atan2(ty - P.y, tx - P.x);
    let d = want - P.o.ang;
    while (d > Math.PI) d -= TAU;
    while (d < -Math.PI) d += TAU;
    // perto, ela não erra: vira de uma vez para o peito dele
    const near = Math.hypot(tx - P.x, ty - P.y) < 150;
    P.o.ang += near ? d * 0.5 : clamp(d, -HUL_WISP_TURN, HUL_WISP_TURN);
    const sp = HUL_WISP_SPEED * Math.min(1, (P.t - P.o.go + 4) / 14);
    P.vx = Math.cos(P.o.ang) * sp; P.vy = Math.sin(P.o.ang) * sp;
    P.x += P.vx * DT; P.y = Math.min(-14, P.y + P.vy * DT);
    P.face = P.vx >= 0 ? 1 : -1;
  },
  box(P) { return [P.x - 24, P.y - 24, 48, 48]; },
};
// o selo do encanto: lento, gira no ar, tonteia quem pegar
PROJ.hulCharm = {
  life: 68, hits: 1, noReflect: false,
  hit: { dmg: 14, stun: HUL_DAZE, bstun: 12, kb: [60, 0], akb: [60, -300], stop: 6, h: 'mid', fx: 'hulCharmHit', sfx: 'hulCharm', chip: 1, g: 6, hulDaze: HUL_DAZE },
  init(M, P, F) {
    P.x = F.x + F.face * 90; P.y = F.y - 116; P.face = F.face; P.vx = F.face * 560; P.vy = 0;
    emit(M, 'hulCharmNew', F, { id: P.id, px: P.x, py: P.y });
  },
  step(M, P) { P.x += P.vx * DT; P.y += Math.sin(P.t * 0.3) * 1.2; P.vx *= 0.995; },
  box(P) { return [P.x - 30, P.y - 30, 60, 60]; },
};
// fogo cadente (no ar): uma labareda em diagonal
PROJ.hulFallFire = {
  life: 60, hits: 1,
  hit: { dmg: 40, stun: 20, bstun: 11, kb: [220, -120], akb: [220, -300], stop: 5, h: 'high', fx: 'hulWispHit', sfx: 'hulWispHit', chip: 3, g: 12 },
  init(M, P, F) { P.x = F.x + F.face * 50; P.y = F.y - 70; P.face = F.face; P.vx = F.face * 720; P.vy = 640; },
  step(M, P) { P.x += P.vx * DT; P.y += P.vy * DT; if (P.y >= -12) { P.y = -12; killProj(M, P, 'floor'); } },
  box(P) { return [P.x - 26, P.y - 26, 52, 52]; },
};
// o pouso do mergulho de fogo: uma língua de fogo-de-raposa rente ao chão, para cada lado
PROJ.hulLandFire = {
  life: 18, hits: 1, noClash: true, noReflect: true,
  hit: { dmg: 26, stun: 20, bstun: 10, kb: [320, -420], stop: 5, h: 'low', fx: 'hulWispHit', sfx: 'hulPop', chip: 3, g: 10 },
  init(M, P, F, O, o) { P.face = o.side || 1; P.x = F.x; P.y = 0; P.vx = P.face; },
  step() {},
  box(P) { const r = 50 + P.t * 14; return P.face > 0 ? [P.x, -70, r, 70] : [P.x - r, -70, r, 70]; },
};

// ---------- a troca ----------
function hulSwapCast(M, F, O) {
  const lim = hulLim(), E = hulLastEcho(M, F), x0 = F.x;
  hulSpend(M, F, 1, 'swap');
  if (E) {
    let x1 = E.x;
    // nunca dentro dele: fica do lado em que o eco estava
    if (Math.abs(x1 - O.x) < 64) x1 = O.x + (x1 >= O.x ? 1 : -1) * 64;
    E.x = x0; E.o.mv = null; E.o.q.length = 0; E.o.cur = null; E.o.fading = false; E.life = Math.max(E.life, E.t + 120);
    F.x = clamp(x1, -lim, lim);
    E.face = sgn(O.x - E.x) || E.face;
    emit(M, 'hulSwap', F, { x0, x1: F.x, id: E.id });
  } else {
    // sem eco: larga a pele onde está e salta para trás
    spawnProjectile(M, F, O, 'hulEcho', { x: x0, shed: true });
    F.x = clamp(x0 - F.face * HUL_SHED, -lim, lim);
    emit(M, 'hulSwap', F, { x0, x1: F.x, shed: true });
  }
  F.face = sgn(O.x - F.x) || F.face;
  F.vx = 0;
}

Object.assign(MOVES.huli, {
  SN: {
    name: 'Ilusão', s: 10, a: 2, r: 20, special: true, tails: 1,
    desc: 'Gasta 1 cauda. Um eco de fogo-de-raposa fica um passo à frente dela. Parado, é isca: quem bater nele leva a labareda. Se ela golpear, o eco repete o golpe logo depois, de onde está.',
    anim: [[0, 'ready'], [5, { p: 'hulIllW', gh: 0.2 }, 'o'], [10, { p: 'hulIll', gh: 0.8 }, 'snap'], [14, 'hulIll'], [22, 'hulIllEnd', 'o'], [32, 'ready', 'sine']],
    vel: [[0, 0], [9, 0], [11, -300], [17, -60], [20, 0]],
    ev: [[5, 'hulIllFx']],
    script(M, F, O, f) { if (f === 10) { hulSpend(M, F, 1, 'echo'); spawnProjectile(M, F, O, 'hulEcho', { dx: HUL_ECHO_FWD }); } },
    cancel: ['X'], cw: [10, 24], whiffCancel: true,
  },
  SF: {
    name: 'Fogo-de-Raposa', s: 12, a: 2, r: 22, special: true, tails: 1, cd: 90,
    desc: 'Gasta 1 cauda. Três fogos-fátuos giram em volta dela, seguram projéteis e depois caçam o oponente, um de cada vez.',
    anim: [[0, 'ready'], [6, { p: 'hulWispW', gh: 0.2 }, 'o'], [12, { p: 'hulWispGo', gh: 0.8 }, 'snap'], [17, 'hulWispGo'], [24, 'hulWispRest', 'o'], [36, 'ready', 'sine']],
    ev: [[6, 'hulGatherFire'], [12, 'hulWispFx']],
    script(M, F, O, f) { if (f === 12) { hulSpend(M, F, 1, 'wisp'); for (let i = 0; i < HUL_WISP_N; i++) spawnProjectile(M, F, O, 'hulWisp', { i }); } },
    cancel: ['X'], cw: [12, 26], whiffCancel: true,
  },
  SD: {
    name: 'Encanto', s: 14, a: 2, r: 24, special: true, tails: 2, cd: 280,
    desc: 'Gasta 2 caudas. Um selo de fogo-de-raposa lento que, se pegar, deixa o oponente tonto por um instante. Bloqueado, não tonteia.',
    anim: [[0, 'ready'], [5, { p: 'hulCharmW', gh: 0.2 }, 'o'], [10, { p: 'hulCharmDraw', gh: 0.4 }, 'io'], [14, { p: 'hulCharmGo', gh: 0.9 }, 'snap'], [19, 'hulCharmGo'], [27, 'hulWispRest', 'o'], [40, 'ready', 'sine']],
    vel: [[0, 0], [12, 0], [14, 120], [17, 0]],
    ev: [[5, 'hulCharmDrawFx']],
    script(M, F, O, f) { if (f === 14) { hulSpend(M, F, 2, 'charm'); spawnProjectile(M, F, O, 'hulCharm', {}); } },
    cancel: ['X'], cw: [14, 28], whiffCancel: true,
  },
  SU: {
    name: 'Leque de Caudas', s: 6, a: 9, r: 24, special: true, landEnds: true, landLag: 8,
    desc: 'Anti-aéreo: sobe girando com as nove caudas abertas em leque, invulnerável no começo. Bate com quantas caudas houver.',
    anim: [[0, 'ready'], [3, { p: 'hulFanW', gh: 0.2 }, 'o'], [6, { p: 'hulFan', rot: -120, gh: 0.9 }, 'snap'], [11, { p: 'hulFan', rot: -300, gh: 0.7 }], [15, { p: 'hulFanTop', rot: -360, gh: 0.4 }], [26, { p: 'hulFall', rot: -360, gh: 0 }, 'o'], [39, { p: 'hulFall', rot: -360 }, 'sine']],
    inv: [1, 9],
    vel: [[0, 0], [3, 160], [7, 40], [9, 0]],
    impulse: [[6, -1080, 60]],
    hits: [
      { f: 6, n: 4, box: [-40, -230, 190, 236], dmg: 40, stun: 26, bstun: 13, kb: [60, -900], akb: [60, -860], stop: 6, h: 'mid', fx: 'hulTailHit', sfx: 'hulTailWhip', chip: 2, hulTail: true },
      { f: 11, n: 4, box: [-50, -250, 200, 250], dmg: 46, stun: 30, bstun: 13, kb: [120, -900], akb: [120, -860], stop: 8, h: 'mid', fx: 'hulTailHit', sfx: 'hulTailWhip', big: 1, chip: 2, hulTail: true },
    ],
    ev: [[3, 'hulFanFx']],
    jc: true, cancel: ['X'], cw: [6, 26],
  },
  SB: {
    name: 'Troca', s: 6, a: 6, r: 18, special: true, tails: 1, cd: 36,
    desc: 'Gasta 1 cauda. Troca de lugar com o eco mais recente, invulnerável no meio: o golpe que vinha nela acerta a ilusão, que estoura. Sem eco, larga um onde está e salta para trás.',
    anim: [[0, 'ready'], [3, { p: 'hulSwapW', turn: 0.3, gh: 0.2 }, 'o'], [7, { p: 'hulSwap', turn: 1, gh: 0.9 }, 'io'], [9, { p: 'hulSwap', turn: 1.6, gh: 0.9 }], [13, { p: 'hulSwapOut', turn: 2, vis: 1, gh: 0.4 }, 'o'], [30, { p: 'ready', turn: 2, gh: 0 }, 'sine']],
    inv: [3, 15], noPush: [3, 15],
    ev: [[3, 'hulSwapSpin']],
    script(M, F, O, f) { if (f === 8) hulSwapCast(M, F, O); },
    cancel: ['L1', 'K', 'H', 'HF', 'X'], cw: [12, 22], whiffCancel: true,
  },

  // ---------- no ar ----------
  JL: {
    name: 'Arranhão no Ar', s: 5, a: 4, r: 11, air: true, landLag: 5,
    anim: [[0, HUL_AIR], [3, 'hulAirClawW', 'o'], [5, { p: 'hulAirClaw', gh: 0.5 }, 'snap'], [9, 'hulAirClaw'], [20, HUL_AIR, 'sine']],
    hits: [{ f: 5, n: 4, seg: HUL_CLAW, pad: 18, dmg: 32, stun: 18, kb: [200, -180], akb: [180, -360], stop: 4, h: 'high', fx: 'hulClaw', sfx: 'hulClaw' }],
    ev: [[5, 'hulClawTrail']],
    cancel: ['JK', 'JH', 'JS', 'JLD', 'JKD', 'JHD', 'JSD'], cw: [5, 16],
  },
  JK: {
    name: 'Joelho de Pelo', s: 6, a: 6, r: 12, air: true, landLag: 6,
    anim: [[0, HUL_AIR], [4, 'hulAirKnW', 'o'], [6, { p: 'hulAirKn', gh: 0.5 }, 'snap'], [12, 'hulAirKn'], [24, HUL_AIR, 'sine']],
    hits: [{ f: 6, n: 6, seg: HUL_LEG_HIP, pad: 20, dmg: 46, stun: 20, kb: [320, -120], akb: [280, -340], stop: 5, h: 'high', fx: 'hulKick', sfx: 'hulKick' }],
    ev: [[6, 'hulFootArc']],
    cancel: ['JH', 'JS', 'JHD', 'JSD'], cw: [6, 18],
  },
  JH: {
    name: 'Garras do Céu', s: 9, a: 8, r: 15, air: true, landLag: 9,
    anim: [[0, HUL_AIR], [4, { p: 'hulAirRakeW', gh: 0.2 }, 'o'], [9, { p: 'hulAirRake', gh: 1 }, 'snap'], [17, { p: 'hulAirRake', gh: 0.3 }], [32, HUL_AIR, 'sine']],
    hits: [{ f: 9, n: 8, seg: [HUL_CLAW, HUL_BACK], pad: 24, dmg: 62, stun: 22, kb: [240, -220], akb: [200, 900], gb: true, stop: 8, h: 'high', fx: 'hulClawBig', sfx: 'hulRake', big: 1 }],
    ev: [[9, 'hulRakeFx']],
    cancel: ['JS', 'JSD'], cw: [9, 24],
  },
  JS: {
    name: 'Fogo Cadente', s: 8, a: 3, r: 18, air: true, special: true, landLag: 8,
    desc: 'Atira uma labareda de fogo-de-raposa em diagonal para baixo. Não gasta cauda.',
    anim: [[0, HUL_AIR], [4, { p: 'hulAirFireW', gh: 0.2 }, 'o'], [8, { p: 'hulAirFire', gh: 0.8 }, 'snap'], [11, 'hulAirFire'], [29, HUL_AIR, 'sine']],
    impulse: [[8, -140, 60]],
    proj: [[8, 'hulFallFire']],
    ev: [[4, 'hulGatherFire']],
  },
  JLD: {
    name: 'Garra que Desce', s: 5, a: 4, r: 11, air: true, landLag: 5,
    anim: [[0, HUL_AIR], [3, 'hulAirElbW', 'o'], [5, { p: 'hulAirElb', gh: 0.5 }, 'snap'], [9, 'hulAirElb'], [20, HUL_AIR, 'sine']],
    hits: [{ f: 5, n: 4, seg: HUL_CLAW, pad: 20, dmg: 34, stun: 18, kb: [150, -100], akb: [150, 320], stop: 4, h: 'high', fx: 'hulClaw', sfx: 'hulClaw' }],
    cancel: ['JK', 'JH', 'JS', 'JKD', 'JHD', 'JSD'], cw: [5, 16],
  },
  // queda das nove caudas: cai de garras abertas, as caudas por cima; o pouso abre fogo para os dois lados
  JHD: {
    name: 'Queda das Nove Caudas', s: 8, a: 14, r: 12, air: true, landEnds: true, landLag: 12,
    anim: [[0, HUL_AIR], [5, { p: 'hulAirDiveW', gh: 0.3 }, 'o'], [8, { p: 'hulAirDive', gh: 1 }, 'snap'], [22, { p: 'hulAirDive', gh: 0.5 }], [34, { p: HUL_AIR, gh: 0 }, 'sine']],
    impulse: [[8, 1650, 120]],
    hits: [{ f: 8, n: 14, seg: [HUL_CLAW, HUL_LEG], pad: 22, dmg: 64, stun: 24, bstun: 16, kb: [200, -300], akb: [120, 1100], gb: true, stop: 8, h: 'high', fx: 'hulClawBig', sfx: 'hulRake', big: 1 }],
    onLand(M, F, O) { spawnProjectile(M, F, O, 'hulLandFire', { side: 1 }); spawnProjectile(M, F, O, 'hulLandFire', { side: -1 }); emit(M, 'mvfx', F, { name: 'hulHardLand', o: {}, mv: 'JHD' }); },
  },
  JKD: {
    name: 'Pisada de Raposa', s: 6, a: 16, r: 10, air: true, landEnds: true, landLag: 8,
    anim: [[0, HUL_AIR], [4, { p: 'hulTuck' }, 'o'], [6, { p: 'hulAirStomp', gh: 0.7 }, 'snap'], [22, { p: 'hulAirStomp', gh: 0.4 }], [32, HUL_AIR, 'sine']],
    impulse: [[6, 1150, 860]],
    hitBounce: [240, 780],
    hits: [{ f: 6, n: 16, seg: HUL_LEG, pad: 22, dmg: 46, stun: 22, bstun: 14, kb: [300, -160], akb: [260, 600], stop: 5, h: 'high', fx: 'hulKick', sfx: 'hulKick' }],
  },
  JSD: {
    name: 'Mergulho de Fogo-Fátuo', s: 8, a: 12, r: 12, air: true, special: true, landEnds: true, landLag: 12,
    desc: 'Mergulha de cabeça envolta em fogo-de-raposa; o pouso solta uma língua de fogo para cada lado. Não gasta cauda.',
    anim: [[0, HUL_AIR], [4, { p: 'hulFoxDiveW', gh: 0.2 }, 'o'], [8, { p: 'hulFoxDive', gh: 1 }, 'snap'], [20, { p: 'hulFoxDive', gh: 0.6 }], [32, HUL_AIR, 'sine']],
    impulse: [[8, 1750, 200]],
    hits: [{ f: 8, n: 12, seg: HUL_CLAW, pad: 24, dmg: 52, stun: 24, bstun: 13, kb: [160, -240], akb: [120, 900], gb: true, stop: 7, h: 'high', fx: 'hulWispHit', sfx: 'hulDive', big: 1, chip: 3 }],
    ev: [[8, 'hulDiveFx']],
    onLand(M, F, O) { spawnProjectile(M, F, O, 'hulLandFire', { side: 1 }); spawnProjectile(M, F, O, 'hulLandFire', { side: -1 }); emit(M, 'mvfx', F, { name: 'hulFireLand', o: {}, mv: 'JSD' }); },
  },

  // ---------- supremo ----------
  X: {
    name: 'Raposa Celeste', super: true, special: true, freeze: 32,
    desc: 'Só com as nove caudas abertas e a barra cheia. As caudas acendem, o fogo-de-raposa sobe atrás dela e vira uma raposa do tamanho do palco, que salta, morde quatro vezes, enrola o oponente nas nove caudas e se desfaz. Gasta todas as caudas.',
    s: 36, a: 8, r: 26,
    anim: [
      [0, 'ready'], [10, { p: 'hulXCall' }, 'o'], [28, { p: 'hulXCall', hd: -22, hip: [-2, -88] }, 'sine'], [33, { p: 'hulXCall', hip: [-6, -78] }, 'o'], [36, { p: 'hulXPalm', gh: 0.8 }, 'snap'], [44, 'hulXPalm'], [70, { p: 'ready', gh: 0 }, 'sine'],
    ],
    vel: [[0, 0], [33, 0], [36, 300], [42, 0]],
    hits: [{ f: 36, n: 8, box: [-10, -250, 330, 250], dmg: 28, stun: 40, bstun: 26, kb: [60, -200], stop: 10, h: 'mid', fx: 'hulFoxBurst', sfx: 'hulPop', chip: 30, g: 60, big: 2, cine: 'hulFox' }],
    ev: [[4, 'hulXIgniteAll'], [36, 'hulXPalmFx']],
  },
});

// ---------- cinemática do supremo: Raposa Celeste ----------
const HUL_X_LEN = 330, HUL_X_FINAL = 270;
const HUL_X_BITES = [[150, 24], [172, 26], [194, 28], [216, 32]];
const HUL_X_AFTER = 2;              // caudas que sobram depois: a raposa volta pequena

CHAR_DEFS.huli.anims['cine.hulFox'] = {
  k: [
    // abre os braços: as caudas acendem uma a uma
    [0, { p: 'hulXCall' }], [36, { p: 'hulXCall', hd: -22 }, 'sine'],
    // sobe no fogo; a raposa nasce atrás dela
    [60, { p: 'hulXFloat' }, 'o'], [100, { p: 'hulXFloat', hd: -14 }, 'sine'],
    // aponta: a raposa salta
    [118, { p: 'hulXPoint' }, 'snap'], [140, { p: 'hulXPoint', hF: [60, -10] }, 'sine'],
    [150, { p: 'hulXPalm' }, 'snap'], [162, { p: 'hulXPoint' }, 'sine'], [172, { p: 'hulXPalm' }, 'snap'], [184, { p: 'hulXPoint' }, 'sine'],
    [194, { p: 'hulXPalm' }, 'snap'], [206, { p: 'hulXPoint' }, 'sine'], [216, { p: 'hulXPalm' }, 'snap'], [230, { p: 'hulXFloat' }, 'sine'],
    // estala os dedos: a raposa se desfaz
    [256, { p: 'hulXSnap', hF: [26, -46] }, 'o'], [HUL_X_FINAL, { p: 'hulXSnap', gh: 1 }, 'snap'], [290, { p: 'hulXSnap', gh: 0 }], [312, { p: 'hulFall' }, 'sine'], [330, { p: 'ready' }, 'sine'],
  ],
  blend: 2,
};

CINE.hulFox = {
  len: HUL_X_LEN, aAnim: 'cine.hulFox',
  vAnim: [[0, 'hulAwe'], [126, 'hulHeld'], [HUL_X_FINAL - 4, 'airHit']],
  setup(M, A, D) {
    hulInit(M, A);
    const f = A.face, lim = ARENA.half - ARENA.wallPad - 90;
    const ax = clamp(A.x, -lim + 260, lim - 300), vx = ax + f * 300;
    const had = A.hulTails;
    A.hulTails = 0; A.hulGrow = 0; A.hulLastSpend = M.frame; A.hulFoxPend = true;
    emit(M, 'hulXStart', A, { target: D.slot, ax, vx, had });
    return {
      a: [[0, A.x, 0], [8, ax, 0], [40, ax, 0], [70, ax, -110, 'o'], [110, ax, -150, 'sine'], [HUL_X_FINAL, ax, -140, 'sine'], [300, ax, -90, 'sine'], [HUL_X_LEN, ax, 0, 'sine']],
      v: [[0, D.x, D.y], [20, vx, 0, 'o'], [124, vx, 0], [146, vx - f * 20, -150, 'o'], [216, vx - f * 30, -170, 'sine'], [HUL_X_FINAL - 1, vx, -190, 'sine']],
    };
  },
  events: [
    ...Array.from({ length: HUL_MAX }, (_, i) => [6 + i * 4, 'hulXIgnite', { i }]),
    [44, 'hulXGather'], [58, 'hulXFoxRise'], [100, 'hulXEyes'], [112, 'hulXHowl'], [124, 'hulXPounce'],
    ...HUL_X_BITES.map(([fr], i) => [fr - 3, 'hulXBite', { i }]),
    ...HUL_X_BITES.map(([fr, dmg]) => [fr, 'dmg', { dmg, fx: 'hulBiteHit', sfx: 'hulBite', big: 1 }]),
    [230, 'hulXCoil'], [254, 'hulXGlow'], [HUL_X_FINAL, 'hulXBurst'], [288, 'hulXReturn'], [318, 'hulXSettle'],
  ],
  final: { f: HUL_X_FINAL, hit: { dmg: 152, stun: 44, kb: [760, -640], akb: [760, -640], gb: true, wb: true, stop: 20, h: 'high', fx: 'hulFoxHuge', sfx: 'hulFoxBlast', big: 2 } },
  cam: [[0, 'mid', 1.05], [20, 'attacker', 1.3], [44, 'mid', 0.84], [70, 'mid', 0.62], [100, 'attacker', 0.8], [124, 'mid', 0.66], [150, 'victim', 0.92], [216, 'victim', 0.9], [232, 'mid', 0.7], [256, 'victim', 1.2], [HUL_X_FINAL, 'victim', 1.06], [290, 'mid', 0.68], [HUL_X_LEN, 'mid', 1.0]],
};
