// Monge Exorcista — golpes por direção (leve e chute com → ↑ ↓ ←), os aéreos para baixo e o combo fluido neutro (Lacre).
// As ajudas de segurar o rival nos combos fluidos (xrcPin, xrcHoldAt) moram aqui porque exorcist-combos.js carrega
// depois. Toda cabeça de argolas é `xrcRing` (toca a alma); o último golpe de cada combo fluido é `xrcExpel` (arranca).
'use strict';

// ---------- ajudas dos combos fluidos ----------
// SEGURAR O RIVAL sem ler nem escrever o estado dele no meio do quadro: o roteiro do golpe só PEDE (F.xrcHoldQ) e quem
// segura é a entidade sem corpo PROJ.xrcMao, no projStep, depois dos dois lutadores. Assim o rival já deu o passo dele nas
// duas ordens (slot 0 e slot 1) quando é preso, e o próximo passo dele sai do mesmo lugar e da mesma velocidade.
const XRC_PRESO = new Set(['hitstun', 'juggle']);
// o primeiro acerto do combo entrou (só o estado do próprio monge)
const xrcCanHold = F => !!(F.hitMask & 1) && F.connected && F.confirmed;
function xrcHoldReq(M, F, o) {
  F.xrcHoldQ = Object.assign({ at: M.frame }, o);
  if (!M.projectiles.some(P => !P.dead && P.type === 'xrcMao' && P.xrc === F.slot)) spawnProjectile(M, F, M.fighters[1 - F.slot], 'xrcMao', {});
}
// leva o rival preso até (x, y), com a fração k por quadro (no ar ele fica pendurado ali)
function xrcHoldAt(M, F, x, y, k, anim, end) { xrcHoldReq(M, F, { x, y, k, anim, end: end ? 1 : 0 }); }
// segura o rival onde está enquanto o roteiro trabalha (de pé, ou parado no ar)
function xrcPin(M, F, O, f, f0, f1, anim) {
  if (f < f0 || f > f1 || !xrcCanHold(F)) return false;
  xrcHoldReq(M, F, { pin: 1, anim, end: f === f1 ? 1 : 0 });
  return true;
}
function xrcMaoStep(M, P) {
  const F = M.fighters[P.xrc], O = M.fighters[1 - P.xrc], q = F.xrcHoldQ;
  if (F.xrcRound !== M.round) { killProj(M, P, 'round'); return; }
  xrcCobraGolpes(M, F, O);
  // o primeiro quadro sem pedido (combo acabou, foi interrompido ou o rival escapou) devolve o empurrão de corpo do rival
  const solta = () => { if (F.xrcNoPush) { F.xrcNoPush = 0; if (O.st !== 'attack') O.noPush = 0; } };
  if (!q || q.at !== M.frame) { solta(); return; }
  F.xrcHoldQ = null;
  if (!XRC_PRESO.has(O.st) || O.hp <= 0) { solta(); return; }
  let anim = q.anim;
  if (q.pin) {
    if (q.push) O.x = clamp(O.x + q.push, -xrcLim(), xrcLim());
    O.vx = 0;
    if (O.y < -2) { O.vy = 0; anim = anim === 'hitLow' || !anim ? 'airHit' : anim; }
  } else {
    const lim = xrcLim();
    O.x = lerp(O.x, clamp(q.x, -lim, lim), q.k); O.y = Math.min(-2, lerp(O.y, q.y, q.k));
    O.vx = 0; O.vy = 0; O.grav = 1;
  }
  O.noPush = q.end ? 0 : 1; F.xrcNoPush = O.noPush;
  O.stunT = Math.max(O.stunT, O.sf + 8);
  if (anim && O.anim !== anim) playAnim(O, anim);
}
PROJ.xrcMao = {
  life: 1e9, hits: 1, solid: true, noClash: true, noReflect: true, worldOut: true,
  hit: { dmg: 0, stun: 0, kb: [0, 0] },
  active() { return false; },
  init(M, P, F) { xrcGhost(P, F); },
  step: xrcMaoStep,
  box: xrcGhostBox,
};
// distância à frente dele até o rival
const xrcGap = (F, O) => (O.x - F.x) * F.face;
// encosta até ficar a `gap` do rival
function xrcClose(F, O, gap, k) {
  const lim = xrcLim();
  F.x = clamp(lerp(F.x, O.x - F.face * gap, k), -lim, lim);
  F.vx = 0;
}

Object.assign(XRC_DEF.poses, xrcPoses({
  // Passo e Ponteira: um passo e a ponteira curta no peito (o bastão deitado, a ponta de ferro à frente)
  xrcPokeW: { hip: [-10, -80], ln: -2, hd: 10, hF: [14, 6], hB: [2, -4], fF: [24, -2], fB: [-28, 0], sa: 192, sg: 60, sb: 120 },
  xrcPoke: { hip: [14, -76], ln: 18, hd: 8, hF: [48, -2], hB: [20, 2], fF: [50, 0], fB: [-30, 0], sa: 186, sg: 64, sb: 120 },
  xrcPokeEnd: { hip: [8, -78], ln: 12, hd: 10, hF: [38, 2], hB: [12, 2], fF: [44, 0], fB: [-30, 0], sa: 184, sg: 64, sb: 120 },
  // Toque no Queixo: a cabeça de argolas sobe rente ao corpo e toca o queixo por baixo
  xrcChinW: { hip: [-6, -70], ln: 16, hd: 14, hF: [34, 24], hB: [14, 0], fF: [26, 0], fB: [-28, 0], sa: 26, sg: 50 },
  xrcChin: { hip: [4, -86], ln: -6, hd: -10, hF: [34, 8], hB: [10, -4], fF: [26, 0], fB: [-24, 0], sa: -42, sg: 98, glow: 0.5 },
  // Ponteira no Pé: a ponteira desce em diagonal nos dedos do pé do rival
  xrcFootW: { hip: [-8, -76], ln: 6, hd: 14, hF: [24, -10], hB: [8, -6], fF: [26, 0], fB: [-28, 0], sa: -120, sg: 96 },
  xrcFoot: { hip: [6, -66], ln: 26, hd: 22, hF: [36, 20], hB: [14, 12], fF: [38, 0], fB: [-32, 0], sa: -146, sg: 96, sb: 140 },
  // Tapa de Papel: a mão de trás vai para trás com o papel e volta espalmada
  xrcSlapW: { hip: [-12, -80], ln: -8, hd: 10, hF: [28, 4], hB: [-30, -16], fF: [24, -2], fB: [-28, 0], sa: -92, sg: 126, aux: 1 },
  xrcSlap: { hip: [10, -78], ln: 12, hd: 4, hF: [24, 8], hB: [60, -14], fF: [34, 0], fB: [-24, 0], sa: -86, sg: 126, aux: 1, glow: 0.4 },
  // Meio Passo: o pé de trás vem à frente num chute lateral, o bastão inclinado como apoio
  xrcSideW: { hip: [-4, -84], ln: -6, hd: 10, hF: [26, 0], hB: [10, -16], fF: [24, -36], fB: [-26, 0], sa: -100, sg: 120 },
  xrcSide: { hip: [4, -84], ln: -24, hd: 18, hF: [20, -6], hB: [4, -24], fF: [88, -50], fB: [-18, 0], sa: -104, sg: 116 },
  // Pé ao Alto: o joelho sobe colado ao peito e a sola sobe na vertical
  xrcHighW: { hip: [-4, -86], ln: 2, hd: 8, hF: [28, 0], hB: [12, -14], fF: [26, -54], fB: [-24, 0], sa: -90, sg: 124 },
  xrcHigh: { hip: [-2, -88], ln: -24, hd: 20, hF: [22, -6], hB: [0, -20], fF: [76, -124], fB: [-20, 0], sa: -96, sg: 122 },
  // Calcanhar de Romeiro: meia volta de costas e o calcanhar de trás (de costas, o pé de trás aponta para o rival)
  xrcSpinW: { hip: [-4, -82], ln: 6, hd: 12, hF: [26, 8], hB: [12, -8], fF: [20, 0], fB: [-26, 0], sa: -90, sg: 124 },
  xrcHeel: { hip: [6, -82], ln: 26, hd: 16, hF: [24, 20], hB: [14, -4], fF: [14, 0], fB: [-84, -52], sa: -100, sg: 110 },
  // no ar ↓: a ponteira cravada para baixo, o cajado inteiro descendo, o pisão de sandália
  xrcAirPokeW: { hip: [0, -90], ln: -6, hd: 6, hF: [24, -20], hB: [6, -30], fF: [16, -34], fB: [-12, -22], sa: -90, sg: 100 },
  xrcAirPoke: { hip: [0, -88], ln: 14, hd: 14, hF: [26, 20], hB: [10, 4], fF: [14, -36], fB: [-12, -22], sa: -90, sg: 150 },
  xrcDiveW: { hip: [0, -92], ln: -18, hd: 0, hF: [14, -56], hB: [-6, -50], fF: [16, -30], fB: [-14, -18], sa: -90, sg: 60, sb: 30 },
  xrcDive: { hip: [0, -88], ln: 18, hd: 20, hF: [28, 30], hB: [12, 26], fF: [16, -40], fB: [-16, -30], sa: 92, sg: 30, sb: 14, glow: 1 },
  xrcStompW: { hip: [0, -90], ln: 0, hd: 10, hF: [24, -10], hB: [8, -30], fF: [18, -54], fB: [-12, -30], sa: -100, sg: 110 },
  xrcStomp: { hip: [0, -88], ln: -10, hd: 16, hF: [20, -16], hB: [-4, -36], fF: [24, 6], fB: [-10, -40], sa: -110, sg: 110 },
  // Lacre: os dois dedos, o papel tirado da fieira, a palma na testa e a ponteira que lacra em cima do papel
  xrcLacrePalm: { hip: [8, -78], ln: 10, hd: 4, hF: [24, 8], hB: [60, -30], fF: [34, 0], fB: [-24, 0], sa: -86, sg: 126, aux: 1, glow: 0.4 },
  xrcLacreW: { hip: [-8, -82], ln: -8, hd: 6, hF: [6, -24], hB: [-14, -24], fF: [30, 0], fB: [-26, 0], sa: 200, sg: 70, sb: 120 },
  xrcLacre: { hip: [14, -76], ln: 18, hd: 6, hF: [46, -14], hB: [22, -14], fF: [44, 0], fB: [-30, 0], sa: 192, sg: 80, sb: 124, glow: 1 },
}));

Object.assign(MOVES.exorcist, {
  LF: {
    name: 'Passo e Ponteira', s: 7, a: 3, r: 13,
    anim: [[0, 'ready'], [3, 'xrcPokeW', 'o'], [7, { p: 'xrcPoke', gh: 0.4 }, 'snap'], [10, 'xrcPoke'], [16, 'xrcPokeEnd', 'o'], [23, 'ready', 'sine']],
    vel: [[0, 0], [3, 380], [8, 120], [10, 0]],
    hits: [{ f: 7, n: 3, seg: XRC_FERRULE_LONG, pad: 18, dmg: 38, stun: 20, bstun: 12, kb: [240, 0], stop: 5, h: 'mid', fx: 'xrcPonteira', sfx: 'xrcTap' }],
    ev: [[3, 'xrcPassoFx'], [7, 'xrcPonteiraFx']],
    cancel: ['K', 'HF', 'HU', 'S', 'X'], cw: [7, 18],
  },
  LU: {
    name: 'Toque no Queixo', s: 6, a: 4, r: 14, xrcRing: true,
    anim: [[0, 'ready'], [3, 'xrcChinW', 'o'], [6, { p: 'xrcChin', gh: 0.5 }, 'snap'], [10, 'xrcChin'], [16, 'xrcTapEnd', 'o'], [24, 'ready', 'sine']],
    hits: [{ f: 6, n: 4, seg: XRC_RING_HASTE, pad: 22, dmg: 36, stun: 30, bstun: 12, kb: [40, -600], akb: [40, -620], stop: 5, h: 'high', fx: 'xrcTinir', sfx: 'xrcRing', jp: 0 }],
    ev: [[6, 'xrcTinidoFx']],
    jc: true, cancel: ['K', 'H', 'HU', 'S', 'X'], cw: [6, 20],
  },
  LD: {
    name: 'Ponteira no Pé', s: 6, a: 3, r: 13,
    anim: [[0, 'ready'], [3, 'xrcFootW', 'o'], [6, { p: 'xrcFoot', gh: 0.4 }, 'snap'], [9, 'xrcFoot'], [15, { p: 'xrcFoot', hip: [0, -72] }, 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 160], [7, 0]],
    hits: [{ f: 6, n: 3, seg: XRC_FERRULE, pad: 18, dmg: 32, stun: 20, bstun: 11, kb: [140, 0], stop: 4, h: 'low', fx: 'xrcPonteira', sfx: 'xrcTap' }],
    ev: [[6, 'xrcPonteiraChao']],
    cancel: ['K', 'KD', 'HF', 'S', 'X'], cw: [6, 18],
  },
  LB: {
    name: 'Tapa de Papel', s: 8, a: 3, r: 15,
    anim: [[0, 'ready'], [4, { p: 'xrcSlapW', gh: 0.2 }, 'o'], [8, { p: 'xrcSlap', gh: 0.5 }, 'snap'], [11, 'xrcSlap'], [18, 'xrcThrowEnd', 'o'], [26, 'ready', 'sine']],
    vel: [[0, 0], [3, 440], [9, 0]],
    hits: [{ f: 8, n: 3, seg: XRC_PALM, pad: 22, dmg: 34, stun: 22, bstun: 12, kb: [160, 0], stop: 6, h: 'mid', fx: 'xrcPapelada', sfx: 'xrcSlap', seal: XRC_SEAL_LB }],
    ev: [[4, 'xrcTiraPapel'], [8, 'xrcTapaFx']],
    cancel: ['K', 'HB', 'HF', 'S', 'X'], cw: [8, 20],
  },
  KF: {
    name: 'Meio Passo', s: 8, a: 5, r: 17,
    anim: [[0, 'ready'], [4, 'xrcSideW', 'o'], [8, { p: 'xrcSide', gh: 0.5 }, 'snap'], [13, 'xrcSide'], [20, 'xrcKickEnd', 'o'], [30, 'ready', 'sine']],
    vel: [[0, 0], [3, 420], [9, 120], [12, 0]],
    hits: [{ f: 8, n: 5, seg: XRC_LEG_HIP, pad: 22, dmg: 58, stun: 20, bstun: 13, kb: [280, 0], stop: 6, h: 'mid', fx: 'xrcSola', sfx: 'xrcSola', big: 1 }],
    ev: [[4, 'xrcPassoFx'], [8, 'xrcChuteFx']],
    cancel: ['H', 'HF', 'S', 'X'], cw: [8, 22],
  },
  KU: {
    name: 'Pé ao Alto', s: 8, a: 5, r: 22,
    anim: [[0, 'ready'], [4, 'xrcHighW', 'o'], [8, { p: 'xrcHigh', gh: 0.5 }, 'snap'], [13, 'xrcHigh'], [22, 'xrcKickEnd', 'o'], [35, 'ready', 'sine']],
    hits: [{ f: 8, n: 5, seg: XRC_LEG, pad: 22, dmg: 54, stun: 32, bstun: 13, kb: [60, -900], akb: [60, -900], stop: 6, h: 'high', fx: 'xrcSola', sfx: 'xrcSola', big: 1, jp: 0 }],
    ev: [[8, 'xrcChuteFx']],
    jc: true, cancel: ['H', 'HU', 'S', 'X'], cw: [8, 26],
  },
  KB: {
    name: 'Calcanhar de Romeiro', s: 9, a: 5, r: 19,
    anim: [[0, 'ready'], [4, { p: 'xrcSpinW', turn: 0.5 }, 'o'], [9, { p: 'xrcHeel', turn: 1, gh: 0.6 }, 'snap'], [14, { p: 'xrcHeel', turn: 1 }], [21, { p: 'xrcSpinW', turn: 1.5 }, 'o'], [33, { p: 'ready', turn: 2 }, 'sine']],
    vel: [[0, 0], [4, 160], [10, 0]],
    hits: [{ f: 9, n: 5, seg: XRC_HEEL_HIP, pad: 22, dmg: 60, stun: 22, bstun: 14, kb: [300, 0], stop: 7, h: 'mid', fx: 'xrcSola', sfx: 'xrcSola', big: 1 }],
    ev: [[4, 'xrcGiroFx'], [9, 'xrcChuteFx']],
    cancel: ['H', 'HF', 'S', 'X'], cw: [9, 24],
  },
  // ---------- no ar, para baixo ----------
  JLD: {
    name: 'Ponteira para Baixo', s: 5, a: 4, r: 12, air: true, landLag: 5,
    anim: [[0, 'xrcFall'], [3, 'xrcAirPokeW', 'o'], [5, { p: 'xrcAirPoke', gh: 0.5 }, 'snap'], [9, 'xrcAirPoke'], [21, 'xrcFall', 'sine']],
    hits: [{ f: 5, n: 4, seg: XRC_FERRULE, pad: 20, dmg: 34, stun: 18, kb: [160, -120], akb: [100, 600], stop: 4, h: 'high', fx: 'xrcPonteira', sfx: 'xrcTap' }],
    ev: [[5, 'xrcPonteiraFx']],
    cancel: ['JK', 'JH', 'JS'], cw: [5, 16],
  },
  // o cajado inteiro desce cravando a cabeça de argolas: toca a alma e arranca a de quem está selado
  JHD: {
    name: 'Cajado Cravado', s: 9, a: 14, r: 12, air: true, landEnds: true, landLag: 9, xrcRing: true,
    anim: [[0, 'xrcFall'], [4, { p: 'xrcDiveW', gh: 0.3 }, 'o'], [9, { p: 'xrcDive', gh: 1 }, 'snap'], [23, { p: 'xrcDive', gh: 0.6 }], [35, 'xrcFall', 'sine']],
    impulse: [[9, 1300, 120]],
    hits: [{ f: 9, n: 14, seg: XRC_RING, pad: 26, dmg: 60, stun: 24, bstun: 13, kb: [200, -240], akb: [160, 700], gb: true, stop: 7, h: 'high', fx: 'xrcTinir', sfx: 'xrcRingBig', big: 1, xrcExpel: true }],
    ev: [[4, 'xrcErgueFx']],
    onLand(M, F) { emit(M, 'mvfx', F, { name: 'xrcCravaFx', o: {}, mv: 'JHD' }); },
  },
  JKD: {
    name: 'Pisão de Peregrino', s: 6, a: 16, r: 10, air: true, landEnds: true, landLag: 8,
    anim: [[0, 'xrcFall'], [3, 'xrcStompW', 'o'], [6, { p: 'xrcStomp', gh: 0.8 }, 'snap'], [22, { p: 'xrcStomp', gh: 0.5 }], [32, 'xrcFall', 'sine']],
    impulse: [[6, 1400, 260]],
    hits: [{ f: 6, n: 16, seg: XRC_LEG, pad: 22, dmg: 48, stun: 22, bstun: 12, kb: [200, -200], akb: [160, 700], gb: true, stop: 6, h: 'high', fx: 'xrcSola', sfx: 'xrcSola', big: 1 }],
    ev: [[6, 'xrcChuteFx']],
    onLand(M, F) { emit(M, 'mvfx', F, { name: 'xrcPoeiraFx', o: {}, mv: 'JKD' }); },
  },
  // ---------- combo fluido neutro ----------
  // Lacre: três toques de dois dedos; puxa um papel da fieira, cola com a palma na testa do rival (selo 120) e bate a
  // ponteira EM CIMA DO PAPEL, como quem lacra uma carta: o rival dobra para trás
  LC: {
    name: 'Lacre', s: 3, a: 31, r: 24, multi: true,
    anim: [
      [0, 'xrcJabEnd'], [1, 'xrcJabW', 'o'], [3, { p: 'xrcJab', gh: 0.4 }, 'snap'], [5, 'xrcJabW', 'o'], [8, { p: 'xrcJab', hB: [58, -28], gh: 0.4 }, 'snap'], [10, 'xrcJabW', 'o'], [13, { p: 'xrcJab', hB: [58, -10], gh: 0.4 }, 'snap'],
      [16, { p: 'xrcDraw', gh: 0.2 }, 'o'], [20, 'xrcSlapW', 'o'], [22, { p: 'xrcLacrePalm', gh: 0.6 }, 'snap'], [25, 'xrcLacrePalm'], [28, { p: 'xrcLacreW', gh: 0.4 }, 'o'],
      [30, { p: 'xrcLacre', gh: 1 }, 'snap'], [35, 'xrcLacre'], [45, 'xrcPokeEnd', 'o'], [58, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 2, seg: XRC_PALM, pad: 18, dmg: 17, stun: 30, bstun: 9, kb: [0, 0], stop: 3, h: 'high', fx: 'xrcDedos', sfx: 'xrcTap' },
      { f: 8, n: 2, seg: XRC_PALM, pad: 18, dmg: 17, stun: 30, bstun: 9, kb: [0, 0], stop: 3, h: 'high', fx: 'xrcDedos', sfx: 'xrcTap' },
      { f: 13, n: 2, seg: XRC_PALM, pad: 18, dmg: 18, stun: 30, bstun: 9, kb: [0, 0], stop: 3, h: 'mid', fx: 'xrcDedos', sfx: 'xrcTap' },
      { f: 22, n: 3, seg: XRC_PALM, pad: 22, dmg: 22, stun: 30, bstun: 10, kb: [0, 0], stop: 5, h: 'high', fx: 'xrcPapelada', sfx: 'xrcSlap', seal: XRC_SEAL_PALM },
      { f: 30, n: 4, seg: XRC_FERRULE, pad: 22, dmg: 56, stun: 36, bstun: 16, kb: [820, -300], akb: [820, -320], wb: true, stop: 10, h: 'high', fx: 'xrcLacreHit', sfx: 'xrcLacre', big: 2, xrcExpel: true },
    ],
    noPush: [2, 30],
    ev: [[3, 'xrcDedosFx'], [8, 'xrcDedosFx'], [13, 'xrcDedosFx'], [16, 'xrcTiraPapel'], [22, 'xrcColaTesta'], [30, 'xrcLacreFx']],
    script(M, F, O, f) {
      if (f <= 2 && !F.connected) chaseTo(F, xrcPast(O), 70, 520);
      if (!xrcCanHold(F)) return;
      xrcPin(M, F, O, f, 3, 29, f >= 22 ? 'hitHigh' : 'hitMid');
      if (f >= 3 && f <= 28) xrcClose(F, xrcPast(O), 72, 0.3);
    },
    cancel: ['X'], cw: [34, 50],
  },
});
