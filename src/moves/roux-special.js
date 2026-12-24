// Roux: os especiais e o supremo. Com máscara, SN, SU, SD, HD e JS viram o golpe de verdade do dono (a troca está em
// src/moves/roux.js); aqui estão as versões dele mesmo, que são poder 3D de colecionador: unhadas de prata que giram no
// espaço, corrente de vitrine que passa por trás e pela frente do corpo, o martelo do leilão caindo do alto, e a VITRINE,
// a moldura que engole projétil e poder 3D e os guarda como máscara.
'use strict';

const RUX_X_OPEN = 18, RUX_X_LEN = 280, RUX_X_FINAL = 226, RUX_X_FINAL_DMG = 109;
// os três deuses: quadro em que cada um sai da parede; bate 24 e 34 quadros depois
const RUX_X_GODS = [38, 80, 122], RUX_X_HITS = [[24, 22], [34, 34]];
const RUX_X_CLAPS = [170, 180, 190], RUX_X_MASK = 200;
const RUX_SHOW = [6, 26], RUX_SHOW_BOX = [14, -200, 118, 196];

// ---------- poderes 3D ----------
// três luas de prata em volta de um eixo que anda: cada uma cruza o plano da luta na sua vez
mxDefine('ruxOnda', {
  life: 24, hits: 1, limit: 2, slab: 26,
  hit: { dmg: 34, stun: 22, bstun: 14, kb: [280, 0], stop: 7, h: 'mid', fx: 'ruxClaw', sfx: 'ruxClaw', big: 1 },
  init(M, F, O, E) { E.x = F.x + F.face * 46; E.y = F.y - 96; E.vx = F.face * 700; E.wx = F.face * 9; E.r = 58; },
  step(M, F, O, E) { E.vx *= 0.975; E.s = 1 + E.t * 0.012; mxDrift(E); },
  slice(E) {
    const out = [], a = E.face > 0 ? 0 : MG_PI;
    for (let i = -1; i <= 1; i++) {
      const z = mgSin(E.rx + i * 2.1) * 46, c = [E.x + i * 13 * E.face, E.y + mgCos(E.rx + i * 2.1) * 20, z];
      out.push(...mxSliceRing(c, MX_ID, E.r * E.s, 12, MX_SLAB, a - 1.1, a + 1.1));
    }
    return out;
  },
});
// a moldura que sobe girando em volta dele (Salto da Vitrine): os lados de pé cortam na frente e atrás
mxDefine('ruxQuadro', {
  life: 26, hits: 1, hurtKills: true,
  hit: { dmg: 20, stun: 24, bstun: 10, kb: [120, -520], akb: [100, -520], stop: 5, h: 'mid', fx: 'ruxFrame', sfx: 'ruxFrame' },
  init(M, F, O, E) { E.x = F.x; E.y = F.y - 96; E.wy = F.face * 15; E.w = 84; E.h = 96; },
  step(M, F, O, E) { E.x = F.x; E.y = F.y - 96; E.ry += E.wy * DT; E.s = Math.min(1, 0.4 + E.t * 0.1); },
  slice(E) {
    const R = mxRotY(E.ry), w = E.w * E.s, h = E.h * E.s, c = [E.x, E.y, 0], q = [[-w, -h, 0], [w, -h, 0], [w, h, 0], [-w, h, 0], [-w, -h, 0]].map(p => mxAt(c, R, p));
    return mxSlicePath(q, 11);
  },
});
// a corrente de vitrine: uma volta e meia rente ao chão, presa no pé dele; a ponta passa por trás e volta pela frente
mxDefine('ruxCorrente', {
  life: 30, hits: 2, rehit: 9, hurtKills: true,
  hit: { dmg: 27, stun: 24, bstun: 12, kb: [90, 0], stop: 6, h: 'low', fx: 'ruxChain', sfx: 'ruxChain' },
  hitOf: (M, F, O, E) => (E.n > 0 || E.t > 16 ? { kd: true, kb: [240, 0], stun: 26, big: 1 } : null),
  init(M, F, O, E) { E.x = F.x; E.y = F.y - 14; E.a = MG_PI * 0.75; E.r = 60; },
  step(M, F, O, E) { E.x = F.x; E.y = F.y - 14; E.a -= 0.42; E.r = Math.min(206, E.r + 13); },
  // ry positivo leva a ponta para o fundo: 0 é a frente dele, no plano
  pts(E) {
    const out = [];
    for (let i = 0; i <= 8; i++) { const u = i / 8, a = E.a + (1 - u) * 0.5, r = E.r * u; out.push([E.x + E.face * mgCos(a) * r, E.y - mgSin(u * MG_PI) * 10, mgSin(a) * r]); }
    return out;
  },
  slice(E) { return mxSlicePath(MXK.ruxCorrente.pts(E), 15, 34); },
});
// o martelo do leilão: cai do alto, do fundo para o plano, e a batida abre um anel no chão
mxDefine('ruxMartelo', {
  life: 44, hits: 2, rehit: 8, limit: 1,
  hit: { dmg: 40, stun: 26, bstun: 18, kb: [160, 0], stop: 10, h: 'high', fx: 'ruxGavel', sfx: 'ruxGavel', big: 1 },
  hitOf: (M, F, O, E) => (E.t >= RUX_GAVEL_T ? { dmg: 26, h: 'low', kd: true, kb: [260, 0], stop: 6, fx: 'ruxChain', sfx: 'ruxShoe' } : null),
  init(M, F, O, E) { const l = ruxLim(); E.x0 = clamp(F.x + F.face * 128, -l, l); E.x = E.x0; E.gy = pisoY(F); E.y = E.gy - 330; E.z = -260; E.rx = -1.3; E.r = 0; },
  step(M, F, O, E) {
    const u = Math.min(1, E.t / RUX_GAVEL_T), k = u * u;
    E.y = E.gy - 46 - 290 * (1 - k); E.z = -240 * (1 - k); E.rx = -1.3 * (1 - k);
    if (E.t === RUX_GAVEL_T) emit(M, 'ruxGavelLand', F, { px: E.x, py: E.gy });
    if (E.t > RUX_GAVEL_T) E.r = 30 + (E.t - RUX_GAVEL_T) * 11;
  },
  active: E => E.t <= RUX_GAVEL_T + 2 || E.r < 240,
  slice(E) {
    if (E.t < RUX_GAVEL_T - 2) return [];
    if (E.t <= RUX_GAVEL_T + 2) return mxSliceSphere([E.x, E.y, E.z], 62);
    return mxSliceRing([E.x, E.gy - 12, 0], mxRotX(MG_PI / 2), E.r, 14);
  },
});
const RUX_GAVEL_T = 13;

Object.assign(RUX_DEF.poses, ruxPoses({
  ruxTearW: { hip: [-14, -82], ln: -14, hd: 8, hF: [-30, -36], hB: [28, 0], fF: [20, 0], fB: [-30, 0], aux: 1, glow: 0.7 },
  ruxTear: { hip: [18, -78], ln: 30, hd: -18, hF: [54, 28], hB: [-44, -6], fF: [40, 0], fB: [-32, 0], aux: 1, glow: 0.7 },
  ruxLeapW: { hip: [-4, -56], ln: 22, hd: -12, hF: [22, 36], hB: [-22, 34], fF: [18, 0], fB: [-20, 0], aux: 1 },
  ruxLeap: { hip: [4, -98], ln: -8, hd: -24, hF: [18, -61], hB: [-36, 22], fF: [16, -50], fB: [-12, -14], aux: 1, glow: 0.4 },
  ruxLungeW: { hip: [-22, -76], ln: 12, hd: -10, hF: [30, -20], hB: [22, -30], fF: [12, 0], fB: [-40, 0], aux: 1, glow: 0.8 },
  ruxLunge: { hip: [34, -78], ln: 44, hd: -30, hF: [58, -14], hB: [52, 6], fF: [58, 0], fB: [-32, 0], aux: 1, glow: 1 },
  ruxBite: { hip: [14, -88], ln: 26, hd: 16, hF: [36, 10], hB: [30, -14], fF: [36, 0], fB: [-26, 0], aux: 1, glow: 1 },
  ruxToss: { hip: [-10, -88], ln: -16, hd: -8, hF: [44, -30], hB: [-34, 10], fF: [24, 0], fB: [-26, 0], aux: 3, glow: 1 },
  ruxWhirlW: { hip: [-6, -64], ln: 20, hd: -4, hF: [-26, 22], hB: [-34, 10], fF: [18, 0], fB: [-24, 0], aux: 3 },
  ruxWhirl: { hip: [4, -58], ln: 28, hd: -12, hF: [54, 26], hB: [-40, -4], fF: [30, 0], fB: [-26, 0], aux: 3 },
  ruxShowW: { hip: [-10, -84], ln: -4, hd: 4, hF: [22, 4], hB: [26, -8], fF: [18, 0], fB: [-28, 0], aux: 3 },
  ruxShow: { hip: [2, -84], ln: 6, hd: -8, hF: [50, -30], hB: [46, 20], fF: [28, 0], fB: [-28, 0], aux: 3, glow: 0.6 },
  ruxShowPush: { hip: [16, -82], ln: 22, hd: -14, hF: [60, -16], hB: [56, 14], fF: [40, 0], fB: [-32, 0], aux: 3, glow: 0.6 },
  ruxCallW: { hip: [-4, -86], ln: -6, hd: -14, hF: [20, -56], hB: [-22, 22], fF: [20, 0], fB: [-20, 0], aux: 2 },
  ruxCall: { hip: [8, -76], ln: 26, hd: -8, hF: [48, 26], hB: [-36, 2], fF: [32, 0], fB: [-24, 0], aux: 2, glow: 0.5 },
  ruxReelW: { hip: [-10, -86], ln: -10, hd: 4, hF: [-18, -20], hB: [22, 8], fF: [20, 0], fB: [-26, 0], aux: 3 },
  ruxReelOut: { hip: [14, -82], ln: 22, hd: -14, hF: [62, -12], hB: [-26, 18], fF: [38, 0], fB: [-28, 0], aux: 3 },
  ruxReel: { hip: [-18, -80], ln: -20, hd: 6, hF: [10, 6], hB: [20, -4], fF: [22, 0], fB: [-36, 0], aux: 1 },
  ruxRaidW: { hip: [0, -94], ln: 14, hd: -4, hF: [10, -36], hB: [-34, -10], fF: [6, -50], fB: [-22, -40], aux: 1 },
  ruxRaid: { hip: [6, -90], ln: 74, hd: -44, hF: [56, 26], hB: [48, 40], fF: [-56, -92], fB: [-66, -74], aux: 1, glow: 0.5 },
  ruxDropW: { hip: [0, -98], ln: -18, hd: 14, hF: [4, -60], hB: [-10, -56], fF: [18, -52], fB: [-10, -46], aux: 2 },
  ruxDrop: { hip: [0, -92], ln: 40, hd: -10, hF: [36, 50], hB: [22, 54], fF: [-14, -60], fB: [-30, -66], aux: 2, glow: 0.4 },
  ruxDropEnd: { hip: [2, -52], ln: 46, hd: -14, hF: [36, 46], hB: [20, 50], fF: [30, 0], fB: [-26, 0], aux: 2 },
  ruxFrameThrow: { hip: [16, -86], ln: 18, hd: -14, hF: [60, -20], hB: [50, -4], fF: [36, 0], fB: [-28, 0], aux: 3, glow: 1 },
}));

// ---------- a Vitrine: engole o que entrar na moldura ----------
function ruxSwallow(M, F, O, f) {
  if (F.ruxAte || f < RUX_SHOW[0] || f > RUX_SHOW[1]) return;
  const box = worldBox(F, RUX_SHOW_BOX);
  let at = null, c = null;
  const P = M.projectiles.find(p => !p.dead && !p.hold && p.owner === O.slot && !projDef(p).solid && overlapBox(box, projBox(p)));
  if (P) { at = [P.x, P.y]; c = P.mxc; killProj(M, P, 'blocked'); } else {
    for (const E of mxOf(M, O.slot)) {
      const def = MXK[E.kind];
      if (!def.hit || !def.slice || (def.active && !def.active(E, M))) continue;
      const p = mxSliceHit(def.slice(E, O, M), [box]);
      if (!p) continue;
      at = p; c = E.char; mxKill(M, E, 'engolido');
      break;
    }
  }
  if (!at) return;
  F.ruxAte = 1;
  const own = c || mxBaseChar(O), last = F.ruxLast && F.ruxLast.c === own ? F.ruxLast.mv : 'SN';
  emit(M, 'ruxSwallow', F, { px: at[0], py: at[1], c: own });
  ruxSteal(M, F, O, own, last, 'vitrine', at);
  F.meter = Math.min(100, F.meter + 6);
  if (F.mf < 20) { F.mf = 20; F.af = 20; }
}
const ruxKiss = (M, A, D, p) => { A.ruxSip = 36; ruxStealLast(M, A, D, 'beijo', p); };

Object.assign(MOVES.roux, {
  SN: {
    name: 'Vestir a Primeira', special: true, s: 12, a: 4, r: 20,
    desc: 'Põe a primeira máscara no rosto, vira o dono dela e dá o golpe verdadeiro. Sem máscara, é a Unhada de Prata: três luas de unha que avançam girando.',
    anim: [[0, 'ready'], [7, 'ruxTearW', 'o'], [12, { p: 'ruxTear', gh: 0.8 }, 'snap'], [18, 'ruxTear'], [36, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [9, 180], [14, 0]],
    hits: [ruxClaw(12, 4, [6, -160, 110, 130], 24, 24, [150, 0], { chip: 3 })],
    ev: [[12, 'ruxSwipeFx', { a: 'hF', k: 1.5, big: 1 }]], cancel: ['X'], cw: [12, 26],
    script(M, F, O, f) { if (f === 12) mxSpawn(M, F, O, 'ruxOnda'); },
  },
  SF: {
    name: 'Beijo do Colecionador', special: true, s: 15, a: 5, r: 24,
    desc: 'Bote que agarra e atravessa a guarda. A mordida cura um pouco e ROUBA o último especial que o rival usou: ele vira a sua primeira máscara, com dois usos.',
    anim: [[0, 'ready'], [8, 'ruxLungeW', 'o'], [12, { p: 'ruxLungeW', glow: 1 }], [15, { p: 'ruxLunge', gh: 0.9 }, 'snap'], [20, 'ruxLunge'], [24, 'ruxBite', 'o'], [30, 'ruxToss', 'back'], [44, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [11, 0], [12, 820], [18, 520], [20, 0]],
    hits: [{ f: 15, n: 5, box: [6, -170, 100, 140], grab: true, unblock: true, dmg: 72, stun: 34, kb: [220, -420], akb: [220, -420], stop: 14, h: 'mid', fx: 'ruxBite', sfx: 'ruxBite', big: 1, onHit: ruxKiss }],
    ev: [[4, 'ruxEyesFx'], [12, 'ruxDashFx', { big: 1 }]], cancel: ['X'], cw: [15, 30],
  },
  SD: {
    name: 'Fusão', special: true, s: 10, a: 22, r: 16,
    desc: 'Com duas máscaras, funde os donos: dá o golpe real de um e emenda no golpe real do outro. Sem duas, gira a corrente da vitrine rente ao chão e derruba.',
    anim: [[0, 'ready'], [6, 'ruxWhirlW', 'o'], [11, { p: 'ruxWhirl', gh: 0.6 }, 'snap'], [18, 'ruxWhirlW', 'sine'], [26, { p: 'ruxWhirl', gh: 0.6 }, 'snap'], [48, { p: 'ready', gh: 0 }, 'sine']],
    hits: [],
    ev: [[6, 'ruxChainFx']], cancel: ['X'], cw: [14, 34],
    script(M, F, O, f) { if (f === 6) mxSpawn(M, F, O, 'ruxCorrente'); },
  },
  SU: {
    name: 'Vestir a Segunda', special: true, s: 6, a: 16, r: 14, inv: [1, 8],
    desc: 'Põe a segunda máscara e dá o golpe verdadeiro do dono. Com menos de duas, é o Salto da Vitrine: sobe rasgando dentro de uma moldura que gira em volta dele.',
    anim: [[0, 'ready'], [4, 'ruxLeapW', 'o'], [6, { p: 'ruxLeap', gh: 0.9 }, 'snap'], [18, 'ruxLeap'], [28, { p: 'ruxFall', gh: 0 }, 'sine'], [36, 'ruxFall']],
    impulse: [[5, -1180, 190]],
    hits: [ruxClaw(6, 5, [-6, -230, 96, 210], 48, 34, [110, -900], { akb: [100, -760], stop: 8, big: 1 })],
    ev: [[6, 'ruxRiseFx']], cancel: ['X'], cw: [6, 18], landLag: 12,
    script(M, F, O, f) { if (f === 5) mxSpawn(M, F, O, 'ruxQuadro'); },
  },
  SB: {
    name: 'Vitrine', special: true, s: 6, a: 26, r: 15,
    desc: 'Ergue uma moldura vazia na frente. Projétil ou poder que entrar nela some do palco, vira máscara com dois usos, e a moldura devolve a pancada na hora.',
    anim: [[0, 'ready'], [4, 'ruxShowW', 'o'], [7, { p: 'ruxShow', gh: 0.4 }, 'back'], [20, { p: 'ruxShow', hip: [0, -83] }, 'sine'], [24, { p: 'ruxShowPush', gh: 0.7 }, 'snap'], [30, 'ruxShowPush'], [47, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [21, 0], [23, 260], [27, 0]],
    hits: [{ f: 24, n: 5, box: [10, -190, 118, 170], dmg: 44, stun: 26, bstun: 16, kb: [420, 0], stop: 8, h: 'mid', fx: 'ruxFrame', sfx: 'ruxFrame', big: 1 }],
    ev: [[5, 'ruxShowFx']], cancel: ['X'], cw: [24, 36],
    script(M, F, O, f) { ruxSwallow(M, F, O, f); },
  },
  HD: {
    name: 'Panteão', special: true, s: 14, a: 24, r: 10,
    desc: 'Com três máscaras, veste todas por seis segundos: neutro, frente e trás viram os três golpes reais, sem gastar usos. Sem as três, o martelo do leilão cai do alto.',
    anim: [[0, 'ready'], [8, 'ruxCallW', 'o'], [14, { p: 'ruxCallW', hip: [-4, -90] }, 'sine'], [18, { p: 'ruxCall', gh: 0.6 }, 'snap'], [32, 'ruxCall'], [48, { p: 'ready', gh: 0 }, 'sine']],
    hits: [],
    ev: [[5, 'ruxCallFx']], cancel: ['X'], cw: [18, 36],
    script(M, F, O, f) { if (f === 5) mxSpawn(M, F, O, 'ruxMartelo'); },
  },
  'HD~P': {
    name: 'Panteão: as três faces', hidden: true, special: true, s: 18, a: 4, r: 14, inv: [0, 20],
    anim: [[0, 'ready'], [8, { p: 'ruxClapB', hip: [-6, -84], glow: 0.6 }, 'o'], [15, { p: 'ruxMaskOn', hF: [14, -30], hB: [12, -32], glow: 1 }, 'sine'], [18, { p: 'ruxArms', gh: 1, glow: 1 }, 'snap'], [24, { p: 'ruxArms', glow: 1 }], [36, { p: 'ready', gh: 0 }, 'sine']],
    hits: [{ f: 18, n: 4, box: [-150, -210, 300, 210], dmg: 30, stun: 24, bstun: 16, kb: [420, 0], stop: 10, h: 'mid', fx: 'ruxFrame', sfx: 'ruxFrame', big: 1 }],
    ev: [[2, 'ruxPanInFx'], [18, 'ruxPanFx']], cancel: ['X'], cw: [18, 30],
    script(M, F, O, f) {
      if (f !== 18 || ruxHas(F) < RUX_MAX) return;
      F.ruxPan = RUX_PAN_T; F.ruxCnt.pan++;
      emit(M, 'ruxPan', F, { cs: F.ruxM.map(m => m.c), px: F.x, py: F.y - 160 });
    },
  },
  HB: {
    name: 'Trocar a Moldura', special: true, s: 14, a: 5, r: 19,
    desc: 'Lança a corrente da coleção e puxa o rival para perto. No mesmo gesto as máscaras giram: a primeira vai para o fim da fila e a segunda passa a ser a primeira.',
    anim: [[0, 'ready'], [8, 'ruxReelW', 'o'], [14, { p: 'ruxReelOut', gh: 0.5 }, 'snap'], [18, 'ruxReelOut'], [22, 'ruxReel', 'snap'], [28, 'ruxReel'], [38, { p: 'ready', gh: 0 }, 'sine']],
    hits: [{ f: 14, n: 5, box: [16, -150, 330, 74], dmg: 50, stun: 36, bstun: 16, kb: [0, 0], pullTo: 120, stop: 8, h: 'mid', fx: 'ruxChain', sfx: 'ruxChain', big: 1 }],
    ev: [[14, 'ruxReelFx']], cancel: ['S', 'X'], cw: [15, 30],
  },
  JS: {
    name: 'Voo de Leilão', special: true, s: 8, a: 14, r: 12, air: true, landLag: 10,
    desc: 'Rasante de garras com a casaca aberta como asa. Se a primeira máscara guarda um golpe aéreo, ele a veste no ar e dá o golpe do dono.',
    anim: [[0, 'ruxFall'], [5, 'ruxRaidW', 'o'], [8, { p: 'ruxRaid', gh: 1 }, 'snap'], [20, 'ruxRaid'], [34, { p: 'ruxFall', gh: 0 }, 'sine']],
    hits: [ruxClaw(8, 14, [-10, -130, 128, 110], 58, 24, [320, -260], { akb: [300, -380], stop: 9, h: 'high', big: 1 })],
    ev: [[8, 'ruxDiveFx', { side: 1 }]], cancel: ['X'], cw: [8, 22],
    script(M, F, O, f) {
      const g = statsOf(F).gravity * F.grav * DT;
      if (f < 8) { F.vx *= 0.8; F.vy = -60 - g; } else if (f < 22) { F.vx = F.face * 640; F.vy = 70 - g; } else if (f === 22) F.vx = F.face * 200;
    },
  },
  JSD: {
    name: 'Martelo Batido', special: true, s: 10, a: 26, r: 10, air: true, landEnds: true, landLag: 14,
    desc: 'Vendido! Ergue a bengala acima da cabeça, para um instante no ar e mergulha como o martelo de um leiloeiro. Acerta por cima da guarda baixa e quica quem está no ar.',
    anim: [[0, 'ruxFall'], [7, 'ruxDropW', 'o'], [10, { p: 'ruxDrop', gh: 1 }, 'snap'], [36, 'ruxDrop'], [46, { p: 'ruxFall', gh: 0 }]],
    hits: [ruxCane(10, 26, [-20, -120, 116, 150], 64, 26, [260, 0], { akb: [200, 900], gb: true, stop: 11, h: 'high' })],
    ev: [[10, 'ruxDiveFx', { big: 1 }]], onLand(M, F) { emit(M, 'ruxSold', F, { px: F.x, py: F.y }); },
    script(M, F, O, f) {
      if (f < 9) { F.vx *= 0.7; F.vy = -40 - statsOf(F).gravity * F.grav * DT; } else if (f === 9) { F.vx = F.face * 190; F.vy = 1500; }
    },
  },
  X: {
    name: 'A Galeria', super: true, special: true, freeze: 18, s: 18, a: 6, r: 32, inv: [0, 20],
    desc: 'Prende o rival numa moldura do corredor sem fim. As máscaras guardadas saem da parede, crescem, e os deuses de verdade atacam um por vez; o golpe final é o do próprio rival.',
    anim: [[0, 'ready'], [8, { p: 'ruxClapA', glow: 0.8 }, 'o'], [14, { p: 'ruxShowW', glow: 1 }, 'o'], [18, { p: 'ruxFrameThrow', gh: 1 }, 'snap'], [26, 'ruxFrameThrow'], [56, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [14, 0], [16, 720], [22, 160], [26, 0]],
    hits: [{ f: 18, n: 6, box: [0, -182, 206, 172], dmg: RUX_X_OPEN, stun: 40, bstun: 24, kb: [60, -120], stop: 10, h: 'mid', fx: 'ruxFrame', sfx: 'ruxFrame', chip: 18, g: 60, big: 2, cine: 'ruxGaleria' }],
    ev: [[1, 'ruxXCallFx'], [18, 'ruxXThrowFx']],
  },
});

// ---------- a cinemática ----------
// quem sai da parede: as máscaras guardadas e, no que faltar, peças da casa; por último, o próprio rival
function ruxCast(M, A, D) {
  ruxInit(M, A, D);
  const foe = mxBaseChar(D), out = A.ruxM.map(m => [m.c, m.mv]);
  while (out.length < RUX_MAX) { const q = ruxHouse(M, foe, 0, out.map(g => g[0])); out.push([q[0], ruxPick(q[0], q[1])]); }
  const L = A.ruxLast;
  out.push([foe, ruxPick(foe, L && L.c === foe ? L.mv : 'SN')]);
  return out;
}
RUX_DEF.anims['cine.ruxGaleria'] = {
  k: [[0, 'ruxFrameThrow'], [12, 'ruxShoo', 'o'], [26, { p: 'ruxArms', glow: 0.8 }, 'back'],
    ...RUX_X_GODS.reduce((a, g, i) => a.concat([[g + 6, i % 2 ? 'ruxLens' : 'ruxNails', 'o'], [g + 20, i % 2 ? { p: 'ruxLens', ln: 14 } : { p: 'ruxNails', hd: 4 }, 'sine'], [g + 24, i % 2 ? 'ruxPoint' : 'ruxShoo', 'snap'], [g + 34, i % 2 ? { p: 'ruxPoint', gh: 0.3 } : { p: 'ruxShoo', gh: 0.3 }]]), []),
    ...RUX_X_CLAPS.reduce((a, q) => a.concat([[q - 4, { p: 'ruxClapA', gh: 0 }, 'o'], [q, 'ruxClapB', 'snap']]), []),
    [RUX_X_MASK, { p: 'ruxToss', hF: [44, -34] }, 'o'], [RUX_X_MASK + 14, { p: 'ruxToss', hF: [48, -40], hd: -16 }, 'sine'], [RUX_X_FINAL - 6, { p: 'ruxCallW', aux: 3, glow: 1 }, 'o'], [RUX_X_FINAL, { p: 'ruxCall', aux: 0, gh: 1, glow: 1 }, 'snap'],
    [242, { p: 'ruxCall', aux: 0, glow: 0.4 }], [254, 'ruxBow', 'sine'], [270, 'ruxBow'], [RUX_X_LEN, 'ready', 'sine']],
  blend: 2,
};
CINE.ruxGaleria = {
  len: RUX_X_LEN, aAnim: 'cine.ruxGaleria',
  vAnim: [[0, 'cineHit'], [14, 'airHit'], [30, 'cineHitLoop'], ...RUX_X_GODS.reduce((a, g) => a.concat(RUX_X_HITS.map(([d]) => [g + d, 'cineHit'])), []), [164, 'cineHitLoop']],
  setup(M, A, D) {
    const f = A.face, lim = ruxLim() - 260, cx = clamp(D.x, -lim, lim), side = cx - f * 232, y = -64, cast = ruxCast(M, A, D);
    emit(M, 'ruxXSetup', A, { target: D.slot, cx, side: f, cast });
    const v = [[0, D.x, D.y], [16, cx, y - 26, 'o'], [30, cx, y, 'sine']];
    for (const g of RUX_X_GODS) v.push([g + 24, cx, y], [g + 27, cx + f * 12, y - 8, 'o'], [g + 34, cx, y, 'sine'], [g + 37, cx + f * 16, y - 12, 'o'], [g + 40, cx, y, 'sine']);
    v.push([RUX_X_FINAL - 1, cx, y]);
    return { a: [[0, A.x, A.y], [10, A.x, A.y], [28, side, 0, 'o'], [RUX_X_LEN, side, 0]], v, rux: cast, cx };
  },
  events: [
    [6, 'ruxXOpen'],
    ...RUX_X_GODS.map((g, k) => [g, 'ruxXGod', { k }]),
    ...RUX_X_GODS.reduce((a, g, k) => a.concat(RUX_X_HITS.map(([d, dmg], i) => [g + d, 'dmg', { dmg, fx: 'ruxGod', sfx: 'ruxGod', big: i }]), RUX_X_HITS.map(([d], i) => [g + d, 'ruxXStrike', { k, i }])), []),
    ...RUX_X_CLAPS.map(q => [q, 'ruxXClap']), [RUX_X_MASK, 'ruxXMask'],
  ],
  final: { f: RUX_X_FINAL, hit: { dmg: RUX_X_FINAL_DMG, stun: 44, kb: [600, -620], akb: [600, -640], wb: true, stop: 20, h: 'high', fx: 'ruxXFinal', sfx: 'ruxXFinal', big: 2 } },
  cam: [[0, 'mid', 0.95], [24, 'mid', 0.82], [RUX_X_GODS[0], 'mid', 0.8], [160, 'mid', 0.8], [176, 'attacker', 1.15], [196, 'attacker', 1.1], [210, 'mid', 0.84], [RUX_X_FINAL, 'mid', 0.84], [246, 'attacker', 1.05], [RUX_X_LEN, 'attacker', 1.05]],
};
