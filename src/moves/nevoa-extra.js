// Monge da Névoa — o VAPOR e a CHUVA (golpes extras do Ciclo da Névoa), a IA e o cadastro em CHAR_DEFS.
//   NVV  Vapor           a nuvem pilotada: sobe sozinha até −120 em 14 quadros; depois a direção segurada a leva (200
//                        u/s de lado, 150 de cima a baixo, teto −300, piso −30). Gasta 0,3 por quadro, absorve golpe
//                        (−10) e projétil (−14), grava a trilha a cada 12 quadros. Qualquer botão condensa.
//   NCL  Pingo Grosso    leve: cai de punho para baixo (40, alto); +6 no acerto
//   NCK  Chuva Enviesada chute: vira para o rival e cai em diagonal com os dois pés (26 + 30)
//   NCH  Bica do Telhado pesado: segura 8 quadros e crava a ponta da sombrinha fechada (72, quica); +10 no acerto
//   NCS  Garoa           especial: desce reto a 1400 u/s, sem golpe; no pouso abre a copa de lado; a trilha chove duas
//                        vezes (a segunda sem calor)
//   NSE  Sereno          150 quadros sem botão: desce devagar, sem golpe, e a trilha se perde
// Todos são `air: false` com `landEnds` (o motor só cancela para golpe com o mesmo `air`); ao pousar, a forma volta a
// Água pela rede de segurança do afterState.
'use strict';

// todos os slots de cada botão condensam no golpe daquele botão
const NVO_VAP_CHAIN = {};
for (const s of ['L1', 'LF', 'LD', 'LU', 'LB']) NVO_VAP_CHAIN[s] = 'NCL';
for (const s of ['K', 'KF', 'KD', 'KU', 'KB']) NVO_VAP_CHAIN[s] = 'NCK';
for (const s of ['H', 'HF', 'HD', 'HU', 'HB']) NVO_VAP_CHAIN[s] = 'NCH';
for (const s of ['SN', 'SF', 'SD', 'SU', 'SB']) NVO_VAP_CHAIN[s] = 'NCS';
const NVO_NCS_V = 1400, NVO_SERENE_VY = 220, NVO_NCH_HOLD = 8;

// o voo do Vapor: subida automática e depois a direção segurada (absoluta), presa entre o teto e o piso
function nvoVaporScript(M, F, O, f) {
  F.grav = 0;
  const lim = nvoLim();
  if (f <= NVO_VAP_RISE_F) {
    const top = Math.min(NVO_VAP_Y0, F.nvoVapY0), ty = lerp(F.nvoVapY0, top, Ease.o(f / NVO_VAP_RISE_F));
    F.vx = 0; F.vy = (ty - F.y) / DT;
  } else {
    const dx = (held(F, IN.RIGHT) ? 1 : 0) - (held(F, IN.LEFT) ? 1 : 0);
    const dy = (held(F, IN.DOWN) ? 1 : 0) - (held(F, IN.UP) ? 1 : 0);
    let vx = dx * NVO_VAP_VX, vy = dy * NVO_VAP_VY;
    const ny = F.y + vy * DT, nx = F.x + vx * DT;
    if (ny < NVO_VAP_TOP) vy = (NVO_VAP_TOP - F.y) / DT;
    if (ny > NVO_VAP_BOT) vy = (NVO_VAP_BOT - F.y) / DT;
    if (Math.abs(nx) > lim) vx = (sgn(nx) * lim - F.x) / DT;
    F.vx = vx; F.vy = vy;
  }
  if (O) F.face = sgn(O.x - F.x) || F.face;
  // Sereno: o tempo acabou sem botão
  if (f === NVO_SERENE_F) startMove(M, F, 'NSE', 0);
}

Object.assign(NVO_DEF.poses, nvoPoses({
  // a gota que cai com os dois pés (enviesada)
  nvoSlantW: { hip: [0, -100], ln: 20, hd: 16, hF: [-4, 18], hB: [-24, 4], fF: [10, -50], fB: [-6, -44], sa: -126 },
  nvoSlant: { hip: [0, -92], ln: -16, hd: 10, hF: [-10, 14], hB: [-30, -6], fF: [56, 10], fB: [40, 2], sa: -126, glow: 0.3 },
  // a bica: segura no alto e crava de ponta
  nvoGutterHold: { hip: [0, -104], ln: -8, hd: 10, hF: [8, -54], hB: [-4, -48], fF: [14, -34], fB: [-10, -26], sa: -90, sg: 46, sb: 74 },
  nvoGutterDive: { hip: [0, -96], ln: 6, hd: 20, hF: [12, 46], hB: [8, 34], fF: [12, -36], fB: [-12, -30], sa: 90, sg: 30, sb: 62, glow: 0.6 },
  // garoa: desce reto, em pé, a copa fechada junto do corpo
  nvoDrizzleFall: { hip: [0, -96], ln: 2, hd: 10, hF: [4, 30], hB: [-6, 34], fF: [6, -6], fB: [-6, -4], sa: 94, sg: 40 },
  // sereno: desce devagar, ainda meio nuvem
  nvoSerene: { hip: [0, -100], ln: 12, hd: 18, hF: [14, 22], hB: [8, 28], fF: [8, -30], fB: [-6, -24], sa: -20, sg: 50 },
}));

Object.assign(NVO_DEF.anims, {
  // a Garoa pousa e abre a copa de lado, como biombo
  nvoScreenLand: { k: [[0, { p: 'nvoLand', sq: 0.86 }], [3, { p: 'nvoOpenSide', aux: 0.6, sq: 1 }, 'o'], [7, { p: 'nvoOpenSide', aux: 1 }, 'snap'], [14, { p: 'nvoAlert', aux: 0.5 }, 'sine']], blend: 1 },
});

Object.assign(MOVES.nevoa, {
  NVV: {
    name: 'Vapor', s: 10, a: 144, r: 10, landEnds: true, landLag: 10, whiffCancel: true, noPush: [0, NVO_VAP_LEN - 1],
    desc: 'A nuvem visível com a sombrinha atravessada: a direção segurada a pilota, gasta calor a cada quadro e absorve golpe e projétil pagando calor. Qualquer botão condensa.',
    anim: [[0, { p: 'nvoCloud', gh: 0.5, glow: 0.6 }], [8, { p: 'nvoCloud', gh: 0, glow: 0.3 }, 'o'], [40, { p: 'nvoCloud', hd: 36, ln: 34 }, 'sine'], [80, { p: 'nvoCloud', hd: 28, ln: 28 }, 'sine'],
      [120, { p: 'nvoCloud', hd: 36, ln: 34 }, 'sine'], [NVO_VAP_LEN, 'nvoCloud', 'sine']],
    chain: NVO_VAP_CHAIN, cancel: ['NCL', 'NCK', 'NCH', 'NCS'], cw: [10, NVO_VAP_LEN - 1],
    script: nvoVaporScript,
    ev: [[0, 'nvoVaporFx']],
  },
  NCL: {
    name: 'Pingo Grosso', s: 3, a: 40, r: 8, landEnds: true, landLag: 6,
    desc: 'Condensa e cai de punho para baixo, como gota grossa.',
    anim: [[0, { p: 'nvoCloud', vis: 0.6, gh: 1 }], [3, { p: 'nvoDrop', gh: 1 }, 'snap'], [43, { p: 'nvoDrop', gh: 0.6 }], [51, { p: 'nvoLand', gh: 0 }, 'o']],
    impulse: [[3, 1400]],
    hits: [{ f: 3, n: 40, seg: NVO_HAND, pad: 30, dmg: 40, stun: 22, bstun: 12, kb: [200, -100], akb: [160, 700], stop: 6, h: 'high', fx: 'nvoRain', sfx: 'nvoDrop', big: 1 }],
    ev: [[0, 'nvoCondenseFx']],
  },
  NCK: {
    name: 'Chuva Enviesada', s: 4, a: 36, r: 9, landEnds: true, landLag: 9,
    desc: 'Condensa virado para o rival e cai em diagonal com os dois pés.',
    anim: [[0, { p: 'nvoCloud', vis: 0.6, gh: 1 }], [2, { p: 'nvoSlantW', gh: 0.8 }, 'o'], [4, { p: 'nvoSlant', gh: 1 }, 'snap'], [40, { p: 'nvoSlant', gh: 0.6 }], [49, { p: 'nvoLand', gh: 0 }, 'o']],
    vel: [[0, 0], [4, 420], [40, 420]],
    impulse: [[4, 700]],
    hits: [
      { f: 4, n: 10, seg: [NVO_LEG, NVO_HEEL], pad: 26, dmg: 26, stun: 22, bstun: 12, kb: [260, -100], akb: [220, 200], stop: 4, h: 'high', fx: 'nvoRain', sfx: 'nvoKickHit' },
      { f: 14, n: 26, seg: [NVO_LEG, NVO_HEEL], pad: 26, dmg: 30, stun: 24, bstun: 12, kb: [360, -120], akb: [300, 300], stop: 6, h: 'high', fx: 'nvoSplash', sfx: 'nvoKickHit', big: 1 },
    ],
    ev: [[0, 'nvoCondenseFx']],
  },
  NCH: {
    name: 'Bica do Telhado', s: 8, a: 40, r: 16, landEnds: true, landLag: 16,
    desc: 'Condensa, segura no alto e desce cravando a ponta da sombrinha fechada: quica o rival. Errar custa caro.',
    anim: [[0, { p: 'nvoCloud', vis: 0.6, gh: 1 }], [3, { p: 'nvoGutterHold', gh: 0.4 }, 'o'], [7, { p: 'nvoGutterHold', hd: 4 }], [8, { p: 'nvoGutterDive', gh: 1 }, 'snap'], [48, { p: 'nvoGutterDive', gh: 0.6 }], [64, { p: 'nvoLand', gh: 0 }, 'o']],
    impulse: [[NVO_NCH_HOLD, 1700]],
    hits: [{ f: 8, n: 40, seg: [NVO_HASTE, NVO_HAND], pad: 28, dmg: 72, stun: 26, bstun: 16, kb: [120, -200], akb: [100, 1000], gb: true, stop: 9, h: 'high', fx: 'nvoHeavy', sfx: 'nvoGutter', big: 1 }],
    script(M, F, O, f) { if (f < NVO_NCH_HOLD) { F.vy = 0; F.vx = 0; } },
    ev: [[0, 'nvoCondenseFx'], [8, 'nvoGutterFx']],
    onLand(M, F) { emit(M, 'mvfx', F, { name: 'nvoGutterLand', o: { r: 100 }, mv: 'NCH' }); },
  },
  NCS: {
    name: 'Garoa', s: 1, a: 50, r: 10, landEnds: true, landLag: 14,
    desc: 'Condensa e desce reto até o chão, sem golpe; no pouso abre a copa de lado. A trilha chove duas vezes.',
    anim: [[0, { p: 'nvoCloud', vis: 0.6, gh: 1 }], [3, { p: 'nvoDrizzleFall', gh: 0.6 }, 'o'], [51, { p: 'nvoDrizzleFall', gh: 0.3 }], [61, { p: 'nvoLand', gh: 0 }, 'o']],
    hits: [],
    script(M, F) { if (M.cine) return; F.vy = NVO_NCS_V; F.vx = 0; },
    ev: [[0, 'nvoCondenseFx']],
    onLand(M, F) { playAnim(F, 'nvoScreenLand'); emit(M, 'mvfx', F, { name: 'nvoScreenOpen', o: {}, mv: 'NCS' }); },
  },
  NSE: {
    name: 'Sereno', s: 1, a: 100, r: 10, landEnds: true, landLag: 14,
    desc: 'Ninguém condensou: ele desce devagar como sereno, sem golpe, e a trilha se perde.',
    anim: [[0, { p: 'nvoCloud', vis: 0.7, gh: 0.6 }], [10, { p: 'nvoSerene', gh: 0.3 }, 'o'], [111, 'nvoSerene', 'sine']],
    hits: [],
    script(M, F) { F.vy = Math.min(F.vy, NVO_SERENE_VY - statsOf(F).gravity * DT); F.vx *= 0.9; },
    ev: [[0, 'nvoSereneFx']],
  },
});

// ---------- IA ----------
// pilota a nuvem para uns 200 acima do rival e condensa: leve colado (|dx| < 40), pesado com o rival parado, especial
// longe. Ferve com calor >= 50 e o rival a média distância (ou atirando); Fogo Interior frio e longe; anti-aéreo com
// calor; rival na guarda: Água Mole, Pedra Dura
const NVO_AI_STILL = new Set(['idle', 'walk', 'block', 'land', 'crouch', 'brake', 'blockstun']);
function nvoAiPilot(AI, F, O) {
  if (F.st === 'attack' && (F.mv === 'SD' || F.mv === 'JSD')) return 0;
  if (!(F.st === 'attack' && F.mv === 'NVV')) { AI.plan.length = 0; return 0; }
  const dx = O.x - F.x, adx = Math.abs(dx);
  if (F.mf >= 22) {
    if (adx < 40) return IN.LIGHT;
    if (adx < 70 && NVO_AI_STILL.has(O.st)) return IN.HEAVY;
    if (adx > 320 && F.mf >= 60) return IN.SPECIAL;
    if (F.mf >= 120 || F.nvoHeat < 8) return adx < 140 ? IN.KICK : IN.SPECIAL;
  }
  let bits = 0;
  if (adx > 16) bits |= dx > 0 ? IN.RIGHT : IN.LEFT;
  if (F.y > -190) bits |= IN.UP; else if (F.y < -215) bits |= IN.DOWN;
  return bits;
}
function nvoAiHook(AI, M, F, O, dist) {
  if (F.nvoRound !== M.round || !aiFree(F)) return undefined;
  const R = () => aiRand(AI), heat = F.nvoHeat;
  if (F.meter >= 100 && dist < 240 && R() < 0.05) return IN.SUPER;
  if (O.y < -90 && O.vy < 300 && dist < 200 && heat >= NVO_SU_COST && R() < 0.14) return aiPress(AI, F, 'SU');
  const omv = O.st === 'attack' ? moveOf(O) : null;
  if (omv && !omv.air && O.mf < omv.s && dist < 180 && !(F.cd.SB > 0) && R() < 0.12) return aiPress(AI, F, 'SB');
  if (O.st === 'block' && dist < 150 && R() < 0.08) return aiPress(AI, F, 'HB');
  if (heat < NVO_COLD && dist > 380 && !(F.cd.HD > 0) && R() < 0.05) return aiPress(AI, F, 'HD');
  const shooting = M.projectiles.some(P => P.owner === O.slot && !PROJ[P.type].solid);
  if (heat >= 45 && ((dist >= 200 && dist <= 520) || shooting || (heat >= 70 && dist > 520)) && R() < (shooting ? 0.12 : 0.05)) {
    const bits = slotBits(F, 'SD');
    AI.plan = [{ bits, n: 2 }, { bits: (Fa, Oa) => nvoAiPilot(AI, Fa, Oa), n: 200 }];
    return bits;
  }
  if (dist > 220 && dist < 330 && R() < 0.03) return aiPress(AI, F, 'SN');
  if (dist > 150 && dist < 250 && R() < 0.02) return aiPress(AI, F, 'SF');
  return undefined;
}

AI_PLUS.nevoa = {
  plan: 'poke', range: 150, keep: 220,
  poke: ['L1', 'LF', 'LD', 'K', 'KD', 'KF'], far: ['SN', 'SF'], mid: ['SF', 'HF', 'SN', 'HB'], approach: ['HF', 'LF', 'KF', 'SF'],
  antiAir: ['SU', 'HU', 'LU', 'KU'],
  combos: [['L1', 'L2', 'LC'], ['LF', 'LF2', 'LCF'], ['LD', 'LD2', 'LCD'], ['LU', 'LU2', 'LCU'], ['LB', 'LB2', 'LCB'], ['K', 'K2', 'KC'], ['KF', 'KF2', 'KCF'], ['KD', 'KD2', 'KCD'], ['KU', 'KU2', 'KCU'], ['KB', 'KB2', 'KCB'],
    ['L1', 'L2', 'H'], ['L1', 'L2', 'SF'], ['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH'], ['K', 'HF'], ['HB']],
  punish: [['L1', 'L2', 'LC'], ['K', 'K2', 'KC'], ['HF'], ['L1', 'L2', 'H'], ['L1', 'L2', 'SF'], ['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH']],
  aiHook: nvoAiHook,
};

// ---------- cadastro ----------
// o kit inteiro está pronto: só agora o Monge da Névoa entra no elenco compilado (buildRoster)
CHAR_DEFS.nevoa = NVO_DEF;
