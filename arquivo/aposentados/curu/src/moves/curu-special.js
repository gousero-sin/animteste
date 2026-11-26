// Curupira — especiais, aéreos e supremo. Os especiais mexem na mata de verdade: a Semente vira planta onde cai; o Assobio
// manda as plantas crescidas chicotearem e deixa o oponente perdido; o Rastro Trocado atravessa o oponente correndo de costas;
// o Cipó é um pêndulo na simulação; os Vaga-lumes são boids. A física e as plantas estão em curu.js.
// Supremo: Quem Entra na Mata. A floresta fecha em volta, os cipós erguem o oponente, o Curupira passa quatro vezes no balanço,
// a vara de queixadas atropela e ele desce do alto de cabeça em brasa.
'use strict';

Object.assign(CHAR_DEFS.curu.poses, curPoses({
  // vaga-lumes: mete as mãos no cabelo, sacode, e joga a cabeça para trás; eles saem do fogo
  curFlyW: { hip: [-4, -52], ln: 30, hd: 22, hF: [22, -30], hB: [-4, -32], fF: [32, 0], fB: [-34, 0], aux: 5, nk: 5, glow: 0.8 },
  curFlyGo: { hip: [2, -76], ln: -16, hd: -34, hF: [46, -38], hB: [-46, -34], fF: [30, 0], fB: [-32, 0], glow: 1 },
  curFlyRest: { hip: [-2, -70], ln: 6, hd: -18, hF: [38, -10], hB: [-30, 0], fF: [32, 0], fB: [-32, 0], glow: 0.4 },
  // rastro trocado: vira as costas e dispara; os pés virados correm "de frente"
  curTrailW: { hip: [-10, -50], ln: 30, hd: -6, hF: [-22, 22], hB: [-36, 10], fF: [30, 0], fB: [-36, 0], aux: 5, nk: 5, turn: 0.5 },
  curTrailRun: { hip: [-14, -54], ln: -44, hd: 20, hF: [30, 18], hB: [46, 6], fF: [-48, -6], fB: [44, -10], aux: 5, nk: 5, turn: 1 },
  curTrailRunB: { hip: [-14, -56], ln: -40, hd: 16, hF: [42, 10], hB: [28, 20], fF: [40, -12], fB: [-46, -4], aux: 5, nk: 5, turn: 1 },
  curTrailEnd: { hip: [-8, -58], ln: 18, hd: -20, hF: [34, 20], hB: [-22, 22], fF: [36, 0], fB: [-34, 0], aux: 5, turn: 0 },
  // semente: tira uma do colar e joga por baixo
  curSeedW: { hip: [-8, -64], ln: 8, hd: 4, hF: [8, -14], hB: [-22, 18], fF: [32, 0], fB: [-36, 0], aux: 3 },
  curSeedBack: { hip: [-12, -58], ln: 20, hd: -8, hF: [-30, 26], hB: [20, 4], fF: [34, 0], fB: [-40, 0], aux: 3 },
  curSeedThrow: { hip: [14, -66], ln: 14, hd: -20, hF: [56, -30], hB: [-28, 14], fF: [52, 0], fB: [-40, 0], aux: 0 },
  // assobio: enche o peito, dois dedos na boca, dobra o corpo e sopra
  curWhisW: { hip: [-8, -80], ln: -16, hd: -20, hF: [14, -38], hB: [-30, 10], fF: [28, 0], fB: [-32, 0], aux: 4, glow: 0.5 },
  curWhis: { hip: [10, -66], ln: 26, hd: -26, hF: [24, -30], hB: [-36, -6], fF: [44, 0], fB: [-38, 0], aux: 4, glow: 1 },
  curWhisEnd: { hip: [4, -68], ln: 16, hd: -18, hF: [34, -4], hB: [-28, 8], fF: [38, 0], fB: [-36, 0], aux: 0, glow: 0.3 },
  // cipó: joga a ponta para o alto, sobe de calcanhar, pendura e chuta com os dois pés
  curVineThrow: { hip: [-4, -46], ln: 16, hd: -24, hF: [30, -48], hB: [-18, 28], fF: [34, 0], fB: [-36, 0], aux: 2, pl: 110, pa: -68 },
  curVineRise: { hip: [4, -84], ln: -14, hd: -18, hF: [20, -60], hB: [-24, 6], fF: [52, -62], fB: [-10, -6], aux: 2, glow: 0.4 },
  curVineHang: { hip: [0, -92], ln: -22, hd: 0, hF: [12, -62], hB: [2, -60], fF: [-14, -34], fB: [-34, -22], aux: 2, nk: 2 },
  curVineKick: { hip: [0, -92], ln: -40, hd: 14, hF: [-12, -60], hB: [-22, -56], fF: [80, -22], fB: [70, -6], aux: 2, nk: 2, glow: 0.5 },
  curVineLet: { hip: [0, -90], ln: -10, hd: -10, hF: [30, -40], hB: [-30, -36], fF: [40, -30], fB: [-10, -30], aux: 0 },
  // ---- no ar ----
  curAirClawW: { hip: [0, -88], ln: -6, hd: -4, hF: [8, -28], hB: [-24, -6], fF: [22, -32], fB: [-14, -14], aux: 5 },
  curAirClaw: { hip: [0, -86], ln: 22, hd: -6, hF: [62, 6], hB: [-30, -6], fF: [18, -38], fB: [-22, -16], aux: 5 },
  curAirKickW: { hip: [0, -86], ln: 12, hd: 0, hF: [24, 4], hB: [-26, 6], fF: [26, -46], fB: [-6, -30], aux: 1 },
  curAirKick: { hip: [0, -86], ln: -24, hd: 6, hF: [4, 0], hB: [-30, -8], fF: [90, -22], fB: [-8, -36], aux: 1 },
  curAirWhipW: { hip: [0, -90], ln: -16, hd: -10, hF: [-6, -60], hB: [-20, -20], fF: [22, -30], fB: [-14, -16], aux: 2, pl: 90, pa: 240, glow: 0.3 },
  curAirWhip: { hip: [0, -84], ln: 32, hd: -4, hF: [50, 30], hB: [-26, -10], fF: [10, -36], fB: [-24, -20], aux: 2, pl: 118, pa: 52, glow: 0.6 },
  curAirElbW: { hip: [0, -90], ln: -10, hd: -6, hF: [12, -40], hB: [-22, -22], fF: [22, -32], fB: [-12, -18], aux: 1 },
  curAirElb: { hip: [0, -86], ln: 28, hd: 6, hF: [46, 26], hB: [-24, -10], fF: [18, -38], fB: [-14, -22], aux: 5 },
  curAirStomp: { hip: [0, -86], ln: -30, hd: 14, hF: [-4, -22], hB: [-26, -12], fF: [60, 10], fB: [-20, -40], aux: 1 },
  curMeteorW: { hip: [0, -90], ln: 20, hd: 20, hF: [20, -30], hB: [-4, -34], fF: [-6, -48], fB: [-24, -40], aux: 1, nk: 1, glow: 0.8 },
  curMeteor: { hip: [0, -88], ln: 80, hd: -10, hF: [-30, 10], hB: [-44, 0], fF: [-36, -54], fB: [-48, -44], aux: 1, nk: 1, glow: 1, gh: 0.8 },
  curAirSeedW: { hip: [0, -88], ln: -8, hd: 0, hF: [6, -18], hB: [-24, -8], fF: [22, -30], fB: [-12, -16], aux: 3 },
  curAirSeed: { hip: [0, -86], ln: 24, hd: 6, hF: [48, 34], hB: [-28, -14], fF: [16, -36], fB: [-18, -20], aux: 0 },
  // ---- supremo ----
  curXCall: { hip: [-2, -70], ln: -10, hd: -30, hF: [44, -40], hB: [-44, -40], fF: [34, 0], fB: [-34, 0], aux: 5, nk: 5, glow: 1 },
  curXStomp: { hip: [0, -50], ln: 26, hd: -10, hF: [36, 10], hB: [-30, 14], fF: [36, 0], fB: [-36, 0], aux: 1, nk: 1, glow: 1 },
  curXPoint: { hip: [12, -66], ln: 18, hd: -22, hF: [62, -22], hB: [-40, -30], fF: [52, 0], fB: [-42, 0], aux: 0, nk: 5, glow: 1 },
  curXPerch: { hip: [-2, -40], ln: 26, hd: -8, hF: [26, 20], hB: [-12, 28], fF: [24, 0], fB: [-22, 0], aux: 5, nk: 5, glow: 0.8 },
  curXLeap: { hip: [0, -92], ln: -20, hd: -24, hF: [36, -50], hB: [-36, -48], fF: [20, -30], fB: [-18, -18], aux: 1, nk: 1, glow: 1 },
}));

const CUR_AIR = 'curFall';

// ---------- a semente ----------
function curSeedLand(M, P, x, g) {
  const F = M.fighters[P.owner];
  curPlantAt(M, F, M.fighters[1 - P.owner], x, g);
}
PROJ.curSeed = {
  life: 90, hits: 1,
  hit: { dmg: 16, stun: 16, bstun: 8, kb: [80, 0], akb: [80, -260], stop: 3, h: 'mid', fx: 'curSeedHit', sfx: 'curSeed', chip: 1, g: 6 },
  init(M, P, F, O, o) {
    P.face = F.face;
    if (o.air) { P.x = F.x + F.face * 40; P.y = F.y - 70; P.vx = F.face * 330; P.vy = 440; }
    else { P.x = F.x + F.face * 46; P.y = F.y - 104; P.vx = F.face * 400; P.vy = -430; }
  },
  step(M, P) {
    P.x += P.vx * DT; P.y += P.vy * DT; P.vy += 1500 * DT;
    if (P.y >= -6) { P.y = -6; curSeedLand(M, P, P.x, 0); killProj(M, P, 'floor'); }
  },
  // acertou ou foi defendida: brota aos pés dele (se acertou, já sai adiantada)
  onContact(M, P, r, A, D) { if (r === 'hit' || r === 'block') curSeedLand(M, P, D.x, r === 'hit' ? 18 : 0); },
  box(P) { return [P.x - 16, P.y - 16, 32, 32]; },
};

// o que o mergulho de brasa solta no pouso, para os dois lados
PROJ.curEmberRing = {
  life: 14, hits: 1, noClash: true, noReflect: true,
  hit: { dmg: 26, stun: 20, bstun: 10, kb: [300, -440], stop: 5, h: 'low', fx: 'curEmber', sfx: 'curButt', chip: 3, g: 10 },
  init(M, P, F, O, o) { P.face = o.side || 1; P.x = F.x; P.y = 0; },
  box(P) { const r = 46 + P.t * 14; return P.face > 0 ? [P.x, -66, r, 66] : [P.x - r, -66, r, 66]; },
};

Object.assign(MOVES.curu, {
  SN: {
    name: 'Vaga-lumes', s: 13, a: 3, r: 22, special: true, cd: 130,
    desc: 'Sacode o cabelo e solta quatro vaga-lumes que perseguem o oponente em bando. Cada um arde um pouco, e os que passam por cima de uma planta dele a fazem crescer.',
    anim: [[0, 'ready'], [5, { p: 'curFlyW', gh: 0.2 }, 'o'], [8, { p: 'curFlyW', hd: -10 }, 'sine'], [11, { p: 'curFlyW', hd: 24 }, 'sine'], [13, { p: 'curFlyGo', gh: 0.7 }, 'snap'], [18, 'curFlyGo'], [26, 'curFlyRest', 'o'], [38, 'ready', 'sine']],
    ev: [[5, 'curHairFlare'], [13, 'curFlyBurst']],
    script(M, F, O, f) { if (f === 13) for (let i = 0; i < 4; i++) spawnProjectile(M, F, O, 'curFly', { i }); },
    cancel: ['X'], cw: [13, 26], whiffCancel: true,
  },
  SF: {
    name: 'Rastro Trocado', s: 9, a: 6, r: 17, special: true,
    desc: 'Vira as costas e dispara: os pés virados o levam através do oponente. Acertando, deixa-o PERDIDO, de costas para ele.',
    anim: [[0, 'ready'], [5, { p: 'curTrailW', gh: 0.3 }, 'o'], [8, { p: 'curTrailRun', gh: 1 }, 'snap'], [12, { p: 'curTrailRunB', gh: 1 }, 'l'], [16, { p: 'curTrailRun', gh: 0.8 }, 'l'], [20, { p: 'curTrailRunB', gh: 0.4 }, 'l'], [25, { p: 'curTrailEnd', gh: 0 }, 'o'], [32, 'ready', 'sine']],
    vel: [[0, 0], [5, 0], [7, 1250], [16, 900], [20, 0]],
    noPush: [5, 22],
    hits: [{ f: 9, n: 6, box: [-40, -150, 96, 150], dmg: 40, stun: 30, bstun: 12, kb: [40, 0], akb: [60, -360], stop: 6, h: 'mid', fx: 'curTrailHit', sfx: 'curSlap', chip: 2, lost: CUR_LOST_PASS }],
    ev: [[5, 'curTurnBack'], [8, 'curTrailDash']],
    // do outro lado: vira para o oponente (na parede não há outro lado)
    script(M, F, O, f) { if (f === 21) { F.face = sgn(O.x - F.x) || F.face; emit(M, 'mvfx', F, { name: 'curTrailStop', o: {}, mv: 'SF' }); } },
    cancel: ['X'], cw: [22, 30],
  },
  SD: {
    name: 'Semente', s: 11, a: 2, r: 18, special: true, cd: 40,
    desc: 'Joga uma semente em arco. Onde ela cair nasce uma planta (até três): broto, cipoal e pé florido. Acertando o oponente, brota aos pés dele já adiantada.',
    anim: [[0, 'ready'], [4, 'curSeedW', 'o'], [8, { p: 'curSeedBack', gh: 0.2 }, 'o'], [11, { p: 'curSeedThrow', gh: 0.6 }, 'snap'], [15, 'curSeedThrow'], [22, { p: 'curSeedThrow', hF: [44, -4] }, 'o'], [31, 'ready', 'sine']],
    proj: [[11, 'curSeed']],
    ev: [[4, 'curSeedPick'], [11, 'curSeedToss']],
    cancel: ['X'], cw: [11, 22], whiffCancel: true,
  },
  SU: {
    name: 'Cipó', s: 7, a: 32, r: 16, special: true, landEnds: true, landLag: 8,
    desc: 'Anti-aéreo e travessia: prende o cipó no alto, sobe de calcanhar (invulnerável no começo) e balança por cima do oponente chutando com os dois pés. Solta sozinho no fim do arco, ou antes com especial ou pulo, e sai voando livre para golpear.',
    anim: [[0, 'ready'], [3, { p: 'curVineThrow', gh: 0.2 }, 'o'], [7, { p: 'curVineRise', gh: 0.9 }, 'snap'], [11, { p: 'curVineRise', gh: 0.5 }], [15, { p: 'curVineHang', gh: 0.3 }, 'o'], [20, { p: 'curVineKick', gh: 0.9 }, 'o'], [38, { p: 'curVineKick', gh: 0.6 }], [46, { p: 'curVineLet', gh: 0 }, 'o'], [55, CUR_AIR, 'sine']],
    inv: [1, 8],
    hits: [
      { f: 7, n: 5, seg: CUR_LEG_HIP, pad: 24, dmg: 30, stun: 26, bstun: 12, kb: [60, -820], akb: [60, -780], stop: 6, h: 'mid', fx: 'curKick', sfx: 'curKick', chip: 2, jp: 0 },
      { f: 17, n: 21, seg: [CUR_LEG, CUR_HEEL], pad: 24, dmg: 58, stun: 26, bstun: 14, kb: [520, -320], akb: [520, -360], stop: 8, h: 'high', fx: 'curKickBig', sfx: 'curKick', big: 1, chip: 3 },
    ],
    ev: [[3, 'curVineUp']],
    script(M, F, O, f) { curSwingScript(M, F, O, f, 7, false); },
    cancel: ['X'], cw: [17, 38],
  },
  SB: {
    name: 'Assobio', s: 12, a: 5, r: 20, special: true, cd: 80,
    desc: 'O assobio que ninguém sabe de onde vem. Quem o leva de perto fica PERDIDO: não se vira mais sozinho. E a mata responde: cada planta crescida ao alcance do oponente dá uma chicotada de cipó; a florida o enraíza.',
    anim: [[0, 'ready'], [6, { p: 'curWhisW', gh: 0.2 }, 'o'], [10, { p: 'curWhisW', hip: [-10, -82] }], [12, { p: 'curWhis', gh: 0.6 }, 'snap'], [17, 'curWhis'], [26, 'curWhisEnd', 'o'], [37, 'ready', 'sine']],
    hits: [{ f: 12, n: 5, box: [6, -150, 190, 120], dmg: 22, stun: 22, bstun: 12, kb: [160, 0], akb: [160, -300], stop: 5, h: 'high', fx: 'curWhistleHit', sfx: 'curWhistle', chip: 1, g: 10, lost: CUR_LOST_WHISTLE }],
    ev: [[6, 'curInhale'], [12, 'curWhistleRings']],
    script(M, F, O, f) { if (f === 12) curWhistle(M, F, O); },
    cancel: ['X'], cw: [12, 26], whiffCancel: true,
  },

  // ---------- no ar ----------
  JL: {
    name: 'Unhada de Cima', s: 5, a: 4, r: 10, air: true, landLag: 5,
    anim: [[0, CUR_AIR], [3, 'curAirClawW', 'o'], [5, { p: 'curAirClaw', gh: 0.4 }, 'snap'], [9, 'curAirClaw'], [19, CUR_AIR, 'sine']],
    hits: [{ f: 5, n: 4, seg: CUR_CLAW, pad: 19, dmg: 30, stun: 18, kb: [200, -180], akb: [180, -360], stop: 4, h: 'high', fx: 'curClaw', sfx: 'curClaw' }],
    ev: [[5, 'curClawArc']],
    cancel: ['JK', 'JH', 'JS', 'JLD', 'JKD', 'JHD', 'JSD'], cw: [5, 16],
  },
  JK: {
    name: 'Calcanhar no Ar', s: 6, a: 6, r: 12, air: true, landLag: 6,
    anim: [[0, CUR_AIR], [4, 'curAirKickW', 'o'], [6, { p: 'curAirKick', gh: 0.5 }, 'snap'], [12, 'curAirKick'], [24, CUR_AIR, 'sine']],
    hits: [{ f: 6, n: 6, seg: CUR_LEG_HIP, pad: 21, dmg: 44, stun: 20, kb: [320, -120], akb: [280, -340], stop: 5, h: 'high', fx: 'curKick', sfx: 'curKick' }],
    ev: [[6, 'curHeelArc']],
    cancel: ['JH', 'JS', 'JHD', 'JSD'], cw: [6, 18],
  },
  JH: {
    name: 'Cipó que Desce', s: 9, a: 7, r: 15, air: true, landLag: 9,
    anim: [[0, CUR_AIR], [4, { p: 'curAirWhipW', gh: 0.2 }, 'o'], [9, { p: 'curAirWhip', gh: 1 }, 'snap'], [16, { p: 'curAirWhip', gh: 0.3 }], [31, CUR_AIR, 'sine']],
    hits: [{ f: 9, n: 7, seg: CUR_WHIP, pad: 24, dmg: 60, stun: 22, kb: [240, -220], akb: [200, 900], gb: true, stop: 8, h: 'high', fx: 'curWhipHit', sfx: 'curCrack', big: 1 }],
    ev: [[9, 'curWhipCrack']],
    cancel: ['JS', 'JSD'], cw: [9, 24],
  },
  JS: {
    name: 'Cipó no Ar', s: 5, a: 28, r: 14, air: true, special: true, landLag: 8,
    desc: 'Prende o cipó no alto em pleno ar e balança chutando. Um por salto. Solta no fim do arco, ou antes com especial ou pulo.',
    anim: [[0, CUR_AIR], [3, { p: 'curVineThrow', hip: [0, -88], fF: [20, -30], fB: [-14, -16], gh: 0.2 }, 'o'], [5, { p: 'curVineHang', gh: 0.5 }, 'snap'], [10, { p: 'curVineKick', gh: 0.9 }, 'o'], [30, { p: 'curVineKick', gh: 0.6 }], [38, { p: 'curVineLet', gh: 0 }, 'o'], [47, CUR_AIR, 'sine']],
    hits: [{ f: 9, n: 22, seg: [CUR_LEG, CUR_HEEL], pad: 24, dmg: 54, stun: 26, bstun: 14, kb: [500, -300], akb: [500, -340], stop: 8, h: 'high', fx: 'curKickBig', sfx: 'curKick', big: 1, chip: 3 }],
    ev: [[3, 'curVineUp']],
    script(M, F, O, f) { curSwingScript(M, F, O, f, 5, true); },
  },
  JLD: {
    name: 'Cotovelo de Galho', s: 5, a: 4, r: 10, air: true, landLag: 5,
    anim: [[0, CUR_AIR], [3, 'curAirElbW', 'o'], [5, { p: 'curAirElb', gh: 0.5 }, 'snap'], [9, 'curAirElb'], [19, CUR_AIR, 'sine']],
    hits: [{ f: 5, n: 4, seg: CUR_CLAW, pad: 21, dmg: 32, stun: 18, kb: [150, -100], akb: [150, 320], stop: 4, h: 'high', fx: 'curClaw', sfx: 'curSlap' }],
    cancel: ['JK', 'JH', 'JS', 'JKD', 'JHD', 'JSD'], cw: [5, 16],
  },
  // tição que cai: mergulha de testa, o cabelo vira cometa; no pouso, brasa para os dois lados
  JHD: {
    name: 'Tição que Cai', s: 8, a: 14, r: 12, air: true, landEnds: true, landLag: 12,
    anim: [[0, CUR_AIR], [5, { p: 'curMeteorW', gh: 0.3 }, 'o'], [8, { p: 'curMeteor', gh: 1 }, 'snap'], [22, { p: 'curMeteor', gh: 0.6 }], [34, { p: CUR_AIR, gh: 0 }, 'sine']],
    impulse: [[8, 1650, 140]],
    hits: [{ f: 8, n: 14, seg: CUR_HEAD, pad: 26, dmg: 62, stun: 24, bstun: 16, kb: [200, -300], akb: [120, 1100], gb: true, stop: 8, h: 'high', fx: 'curEmberBig', sfx: 'curButt', big: 1 }],
    ev: [[5, 'curHairFlare'], [8, 'curMeteorFx']],
    onLand(M, F, O) { spawnProjectile(M, F, O, 'curEmberRing', { side: 1 }); spawnProjectile(M, F, O, 'curEmberRing', { side: -1 }); emit(M, 'mvfx', F, { name: 'curHardLand', o: {}, mv: 'JHD' }); },
  },
  JKD: {
    name: 'Pisada ao Contrário', s: 6, a: 16, r: 10, air: true, landEnds: true, landLag: 8,
    anim: [[0, CUR_AIR], [4, { p: 'curTuck' }, 'o'], [6, { p: 'curAirStomp', gh: 0.7 }, 'snap'], [22, { p: 'curAirStomp', gh: 0.4 }], [32, CUR_AIR, 'sine']],
    impulse: [[6, 1150, 860]],
    hitBounce: [240, 800],
    hits: [{ f: 6, n: 16, seg: CUR_LEG, pad: 22, dmg: 44, stun: 22, bstun: 14, kb: [300, -160], akb: [260, 600], stop: 5, h: 'high', fx: 'curKick', sfx: 'curKick' }],
  },
  JSD: {
    name: 'Semente Cadente', s: 8, a: 2, r: 16, air: true, special: true, landLag: 7, cd: 40,
    desc: 'Atira uma semente para baixo e para a frente e ganha um pouco de altura. Ela brota onde cair.',
    anim: [[0, CUR_AIR], [4, 'curAirSeedW', 'o'], [8, { p: 'curAirSeed', gh: 0.5 }, 'snap'], [12, 'curAirSeed'], [26, CUR_AIR, 'sine']],
    impulse: [[8, -420, -80]],
    proj: [[8, 'curSeed', { air: true }]],
    ev: [[8, 'curSeedToss']],
  },

  // ---------- supremo ----------
  X: {
    name: 'Quem Entra na Mata', super: true, special: true, freeze: 44,
    desc: 'Bate o calcanhar e a mata inteira fecha em volta. Os cipós erguem o oponente, o Curupira passa quatro vezes no balanço, a vara de queixadas atropela e ele desce do alto de cabeça em brasa. Cada planta dele de pé entra na floresta e soma dano.',
    s: 40, a: 8, r: 26,
    anim: [
      [0, 'ready'], [10, { p: 'curXCall' }, 'o'], [28, { p: 'curXCall', hd: -36, hip: [-2, -74] }, 'sine'], [36, { p: 'curXStomp' }, 'i2'], [40, { p: 'curXPoint', gh: 0.8 }, 'snap'], [48, 'curXPoint'], [74, { p: 'ready', gh: 0 }, 'sine'],
    ],
    hits: [{ f: 40, n: 8, box: [-20, -250, 410, 250], dmg: 28, stun: 40, bstun: 26, kb: [60, -200], stop: 10, h: 'mid', fx: 'curEmberBig', sfx: 'curButt', chip: 30, g: 60, big: 2, cine: 'curMata' }],
    ev: [[6, 'curXCallFx'], [36, 'curXStompFx'], [40, 'curXPointFx']],
  },
});

// ---------- cinemática do supremo: Quem Entra na Mata ----------
const CUR_X_LEN = 334, CUR_X_FINAL = 264;
const CUR_X_SWINGS = [[132, 16], [152, 18], [172, 20], [192, 22]];   // as quatro passadas no balanço
const CUR_X_HERD = [[212, 14], [222, 14], [232, 14]];                 // a vara de queixadas
const CUR_X_PLANT_K = 0.18;                                           // dano por ponto de crescimento das plantas de pé

CHAR_DEFS.curu.anims['cine.curMata'] = {
  k: [
    // bate o calcanhar virado, enche o peito e assobia comprido; a mata sobe
    [0, { p: 'curXStomp' }], [10, { p: 'curXCall' }, 'o'], [26, { p: 'curWhisW', glow: 1 }, 'o'], [34, { p: 'curWhis', glow: 1 }, 'snap'], [70, { p: 'curWhis', hd: -32, glow: 1 }, 'sine'],
    [92, { p: 'curXPoint' }, 'o'], [108, { p: 'curVineThrow', glow: 1 }, 'o'], [118, { p: 'curVineHang', glow: 1 }, 'o'],
    // quatro passadas: recolhe as pernas na subida, chuta com os dois pés na descida
    [128, { p: 'curVineKick', gh: 1 }, 'o'], [136, { p: 'curVineKick', gh: 0.6 }], [142, { p: 'curVineHang', turn: 1 }, 'sine'],
    [148, { p: 'curVineKick', turn: 1, gh: 1 }, 'o'], [156, { p: 'curVineKick', turn: 1, gh: 0.6 }], [162, { p: 'curVineHang', turn: 2 }, 'sine'],
    [168, { p: 'curVineKick', turn: 2, gh: 1 }, 'o'], [176, { p: 'curVineKick', turn: 2, gh: 0.6 }], [182, { p: 'curVineHang', turn: 3 }, 'sine'],
    [188, { p: 'curVineKick', turn: 3, gh: 1 }, 'o'], [196, { p: 'curVineKick', turn: 3, gh: 0.6 }], [204, { p: 'curVineLet', turn: 4 }, 'sine'],
    // empoleirado no galho, olhando a vara passar lá embaixo
    [212, { p: 'curXPerch', turn: 4 }, 'o'], [236, { p: 'curXPerch', turn: 4, hd: 6, glow: 1 }, 'sine'],
    // salta e desce de testa: o cabelo é um cometa
    [246, { p: 'curXLeap', turn: 4 }, 'o'], [254, { p: 'curMeteorW', turn: 4 }, 'o'], [CUR_X_FINAL, { p: 'curMeteor', turn: 4, hip: [0, -60], gh: 1 }, 'snap'],
    [276, { p: 'curButtEnd', turn: 4, gh: 0 }, 'o'], [300, { p: 'curSquat', turn: 4, glow: 0.6 }, 'sine'], [CUR_X_LEN, { p: 'ready', turn: 4 }, 'sine'],
  ],
  blend: 2,
};

CINE.curMata = {
  len: CUR_X_LEN, aAnim: 'cine.curMata',
  vAnim: [[0, 'curLostLook'], [44, 'curCower'], [100, 'curHung'], [206, 'curRooted'], [CUR_X_FINAL - 4, 'airHit']],
  setup(M, A, D) {
    const f = A.face, lim = ARENA.half - ARENA.wallPad - 90;
    const vx = clamp(D.x, -lim + 300, lim - 300), ax = vx - f * 240;
    // as plantas de pé entram na floresta: o crescimento delas vira dano extra
    const plants = curPlants(M, A).map(P => ({ px: P.x, g: P.o.g, seed: P.o.seed }));
    const extra = Math.round(plants.reduce((n, p) => n + p.g, 0) * CUR_X_PLANT_K);
    if (extra > 0) { D.hp = Math.max(1, D.hp - extra); D.comboDmg += extra; }
    D.noTurnT = 0;
    emit(M, 'curMataPull', A, { target: D.slot, plants, extra, ax, vx });
    const hi = -290, lo = -150, far = 270;
    return {
      a: [
        [0, A.x, 0], [10, ax, 0, 'o'], [108, ax, 0], [120, vx - f * far, hi, 'o'],
        [132, vx - f * 40, lo, 'i2'], [142, vx + f * far, hi, 'o2'], [152, vx + f * 40, lo, 'i2'], [162, vx - f * far, hi, 'o2'],
        [172, vx - f * 40, lo, 'i2'], [182, vx + f * far, hi, 'o2'], [192, vx + f * 40, lo, 'i2'], [204, vx - f * 220, -330, 'o2'],
        [212, vx - f * 220, -350, 'sine'], [240, vx - f * 220, -350], [250, vx - f * 150, -470, 'o'], [CUR_X_FINAL, vx - f * 34, -70, 'i2'],
        [280, vx - f * 110, 0, 'o'], [CUR_X_LEN, vx - f * 110, 0],
      ],
      v: [[0, D.x, D.y], [16, vx, 0, 'o'], [100, vx, 0], [118, vx, -150, 'o'], [200, vx, -150], [207, vx, 0, 'i2'], [CUR_X_FINAL - 1, vx, 0]],
    };
  },
  events: [
    [2, 'curXStomp'], [14, 'curXRoots'], [34, 'curXWhistle'], [44, 'curXGrow'], [70, 'curXCanopy'], [84, 'curXFlies'], [96, 'curXVines'], [116, 'curXLift'],
    ...CUR_X_SWINGS.map(([f]) => [f - 6, 'curXSwing']),
    ...CUR_X_SWINGS.map(([f, dmg]) => [f, 'dmg', { dmg, fx: 'curKickBig', sfx: 'curKick', big: 1 }]),
    [200, 'curXDrop'], [204, 'curXHerd'],
    ...CUR_X_HERD.map(([f, dmg]) => [f, 'dmg', { dmg, fx: 'curTrample', sfx: 'curHoof', big: 1 }]),
    [238, 'curXBlaze'], [250, 'curXDive'], [CUR_X_FINAL, 'curXImpact'], [274, 'curXWither'], [318, 'curXSettle'],
  ],
  final: { f: CUR_X_FINAL, hit: { dmg: 118, stun: 44, kb: [720, -680], akb: [720, -680], gb: true, wb: true, stop: 20, h: 'high', fx: 'curEmberBig', sfx: 'curCrash', big: 2 } },
  cam: [[0, 'mid', 1.05], [14, 'attacker', 1.3], [40, 'mid', 0.84], [84, 'mid', 0.66], [100, 'victim', 1.12], [122, 'mid', 0.72], [200, 'mid', 0.74], [210, 'victim', 0.96], [236, 'attacker', 1.2], [250, 'mid', 0.7], [CUR_X_FINAL, 'victim', 1.14], [286, 'mid', 0.68], [CUR_X_LEN, 'mid', 1.0]],
};
