// Roux: a tabela medida do elenco (que golpe roubado presta e de onde ele alcança), as direções e a etapa 2.
//
// RUX_ALCANCE: medida com out/3dmatrix/roux/medir.mjs (cada especial de cada lutador nas mãos de outro, contra um rival
// parado a 80, 150, 230, 320, 430 e 560 u). Por lutador, três letras para cada golpe de RUX_SPECIALS (SN SF SD SU SB HD HB
// JS JSD): a menor e a maior distância em que tirou 14 ou mais de vida (índice em RUX_DIST) e o quadro do primeiro acerto
// dividido por 4 (base 36). '---' = não faz nada sozinho: a regra do roubo passa para o próximo especial do mesmo dono.
// Holy, Tiamara, Emiscero e o próprio Roux estão fora da tabela: valem as contas pelos dados dos golpes (ruxGuess).
'use strict';

const RUX_DIST = [80, 150, 230, 320, 430, 560];
const RUX_ALCANCE = {
  alga: '043042044001---014024022012',
  ann: '053043014012014019033032012',
  astra: '053033---012053013033022012',
  bento: '013024002002003024024012002',
  bianlian: '014023013002013015013012012',
  capoeira: '014034015002------015003012',
  cerracao: '125055033001---015023022002',
  chrono: '003022023022052014014---022',
  constantino: '012053022002---042034022012',
  crab: '03303300c---053034023011022',
  crown: '053057---002056014034052022',
  decker: '052022022001---023023032012',
  delirio: '053033003012032014012043012',
  destiny: '053053058012---024054052032',
  dormam: '053053032---012023023032012',
  dream: '013054---012---014024042032',
  edict: '054034---002---014023033004',
  exorcist: '043033002011014024014022012',
  filo: '032024004012011023023005003',
  flux: '053023014013---012014032002',
  gate: '053042023001---023024022002',
  geleira: '053034---01105605a012022013',
  hex: '053033054001---024033022022',
  hood: '053---124011---014012022002',
  huli: '---053054012---014024022032',
  ice: '023025014011024024012012013',
  ikra: '053032---012---044---022022',
  infernal: '043024034012012013014022002',
  ink: '---153003002004034034---022',
  ipu: '054024023011---024013012012',
  jian: '053053053002---013024032002',
  kane: '053033012011012023024022012',
  koi: '033022022001---013024033002',
  lava: '012033---002012014014023012',
  lentera: '053013013002---034013022012',
  lina: '033022012012001014013011---',
  magnus: '052032022011011023023042012',
  merc: '053032022001012023024042002',
  micelia: '012337017012---023012012002',
  monk: '023032012011013013002012012',
  monolito: '12304z047012002026002032011',
  nauta: '013033002---043014013011022',
  nevoa: '033033002001026019022002002',
  ninja: '013025007001012014013022122',
  pavio: '053022032011012023024032012',
  peri: '55a052---001033024024022012',
  perseguida: '054023013012013023013012012',
  pirra: '053032022001012023024032012',
  pujithy: '133033---022---034013023002',
  pulsar: '012022---002---055014012002',
  puppeteer: '033---001011032003024022002',
  reaper: '023042012012024024013012012',
  ronin: '053033012011---225035042003',
  samael: '---032057------023023042032',
  samra: '013024013012---013012002002',
  sanctum: '053053055002012023023052032',
  shen: '053043038012023044034022032',
  sibila: '053024---012014024013022002',
  sigma: '043053023012043023014032032',
  smeu: '018043034012---024124042032',
  spark: '053032052002054013024052032',
  storm: '012153---027012014013---002',
  tide: '053014016012---014024058012',
  vendaval: '053022023022042053013042012',
  vesper: '054024014003014025014145047',
  vitra: '053032012011012023023022022',
  vivia: '053032013012014014013033013',
  weiqi: '013014012002002013013012012',
  wind: '053032016011047024013052012',
  yong: '05302305325h012---014052002',
  zebunda: '022033012012013014012012002',
  zui: '02404a---012---024033022032',
};

// alcance de quem não está na tabela, pelos dados do golpe: caixas, avanço, projétil
function ruxGuess(c, mv) {
  const m = CHARS[c].moves[mv];
  if (!m) return null;
  let r = 0, d = 0;
  for (const h of m.hits) for (const fr of h.boxes) for (const b of fr) r = Math.max(r, b[0] + b[2]);
  if (m.vel) for (let f = 0; f < m.s + m.a; f++) d += Math.max(0, velAt(m.vel, f)) * DT;
  r = m.proj || !m.hits.length ? 420 : r + d + 20;
  let far = 0;
  while (far < RUX_DIST.length - 1 && RUX_DIST[far + 1] <= r) far++;
  return { near: 0, far, t: m.s, ok: m.hits.length > 0 || !!m.proj };
}
const RUX_INFO = {};
// { near, far } (índices de RUX_DIST), t (quadro do acerto), ok (faz alguma coisa sozinho)
function ruxReach(c, mv) {
  const key = c + ' ' + mv;
  if (RUX_INFO[key]) return RUX_INFO[key];
  const row = RUX_ALCANCE[c], i = RUX_SPECIALS.indexOf(mv);
  let q = null;
  if (row && i >= 0) {
    const s = row.slice(i * 3, i * 3 + 3);
    q = s === '---' ? { near: 0, far: 0, t: 20, ok: false } : { near: +s[0], far: +s[1], t: parseInt(s[2], 36) * 4, ok: true };
  } else q = ruxGuess(c, mv) || { near: 0, far: 0, t: 20, ok: false };
  RUX_INFO[key] = q;
  return q;
}
// o golpe que a máscara guarda: o roubado, ou o próximo especial do dono que presta
function ruxPick(c, mv) {
  const at = Math.max(0, RUX_SPECIALS.indexOf(mv)), n = RUX_SPECIALS.length;
  for (let k = 0; k < n; k++) {
    const id = RUX_SPECIALS[(at + k) % n];
    if (CHARS[c].moves[id] && ruxReach(c, id).ok) return id;
  }
  return CHARS[c].moves[mv] ? mv : 'SN';
}

Object.assign(RUX_DEF.poses, ruxPoses({
  ruxPointW: { hip: [-10, -86], ln: -2, hd: 4, hF: [10, -20], hB: [-18, 30], fF: [18, 0], fB: [-26, 0], aux: 1 },
  ruxPoint: { hip: [20, -80], ln: 24, hd: -18, hF: [62, -4], hB: [-20, 30], fF: [48, 0], fB: [-32, 0], aux: 1 },
  ruxClapUpW: { hip: [-2, -74], ln: 20, hd: -10, hF: [34, 26], hB: [-20, 24], fF: [20, 0], fB: [-20, 0], aux: 3 },
  ruxClapUp: { hip: [6, -92], ln: 0, hd: -22, hF: [38, -50], hB: [28, -54], fF: [22, 0], fB: [-20, 0], aux: 3 },
  ruxChinW: { hip: [2, -78], ln: 16, hd: -6, hF: [20, 30], hB: [14, 34], fF: [26, 0], fB: [-20, 0], aux: 1 },
  ruxChin: { hip: [10, -94], ln: -8, hd: -20, hF: [-6, 22], hB: [38, -52], fF: [28, 0], fB: [-20, 0], aux: 1 },
  ruxFloorW: { hip: [-4, -58], ln: 34, hd: -14, hF: [10, 34], hB: [-24, 14], fF: [22, 0], fB: [-26, 0], aux: 1 },
  ruxFloor: { hip: [10, -50], ln: 44, hd: -22, hF: [52, 40], hB: [-36, 4], fF: [38, 0], fB: [-30, 0], aux: 1 },
  ruxFloor2: { hip: [14, -50], ln: 46, hd: -22, hF: [-12, 40], hB: [50, 42], fF: [40, 0], fB: [-28, 0], aux: 1 },
  ruxShooW: { hip: [-4, -88], ln: 8, hd: 0, hF: [30, 10], hB: [18, -26], fF: [18, 0], fB: [-22, 0], aux: 0 },
  ruxShoo: { hip: [-12, -88], ln: -12, hd: 6, hF: [20, 6], hB: [54, -26], fF: [24, 0], fB: [-26, 0], aux: 0 },
  ruxLapelW: { hip: [6, -86], ln: 16, hd: -8, hF: [52, -10], hB: [-24, 20], fF: [30, 0], fB: [-22, 0], aux: 1 },
  ruxLapel: { hip: [-14, -84], ln: -14, hd: 8, hF: [20, 2], hB: [-30, 14], fF: [22, 0], fB: [-32, 0], aux: 1 },
  // verniz
  ruxStrideW: { hip: [-14, -84], ln: 12, hd: -4, hF: [24, 10], hB: [-34, 10], fF: [14, -34], fB: [-30, 0], aux: 0 },
  ruxStride: { hip: [22, -82], ln: -16, hd: 8, hF: [-10, 24], hB: [-46, 0], fF: [96, -56], fB: [-18, 0], aux: 0 },
  ruxHatW: { hip: [2, -76], ln: 18, hd: -6, hF: [30, 14], hB: [-28, 18], fF: [-14, -26], fB: [-10, 0], aux: 0 },
  ruxHat: { hip: [4, -88], ln: -36, hd: 24, hF: [4, 26], hB: [-46, 8], fF: [52, -160], fB: [-6, 0], aux: 0 },
  ruxTurnW: { hip: [0, -86], ln: 18, hd: -10, hF: [30, 16], hB: [-10, 30], fF: [10, -30], fB: [2, 0], aux: 0 },
  ruxTurn: { hip: [-4, -88], ln: -34, hd: 18, hF: [24, 20], hB: [-40, 10], fF: [82, -98], fB: [-10, 0], aux: 0 },
  ruxSoleW: { hip: [2, -88], ln: -8, hd: 4, hF: [22, 10], hB: [-32, 10], fF: [22, -60], fB: [-16, 0], aux: 0 },
  ruxSole: { hip: [14, -86], ln: -14, hd: 6, hF: [26, 4], hB: [-40, 8], fF: [86, -104], fB: [-14, 0], aux: 0 },
  ruxTrip: { hip: [22, -76], ln: 10, hd: -4, hF: [30, 0], hB: [-36, 12], fF: [80, -34], fB: [-24, 0], aux: 0 },
  ruxLowTwo: { hip: [6, -48], ln: 32, hd: -14, hF: [30, 34], hB: [-20, 38], fF: [10, 0], fB: [86, -10], aux: 0 },
  ruxHat2: { hip: [10, -92], ln: -30, hd: 20, hF: [10, 24], hB: [-44, 4], fF: [4, -10], fB: [62, -148], aux: 0 },
  ruxHeel: { hip: [8, -88], ln: 34, hd: -20, hF: [34, 22], hB: [-20, 24], fF: [2, 0], fB: [84, -92], aux: 0 },
}));

Object.assign(MOVES.roux, {
  // ================= leve com direção =================
  LF: {
    name: 'Dedo no Preço', s: 7, a: 4, r: 12,
    anim: [[0, 'ready'], [3, 'ruxPointW', 'o'], [7, { p: 'ruxPoint', gh: 0.4 }, 'snap'], [11, 'ruxPoint'], [23, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [3, 460], [8, 60], [10, 0]],
    hits: [ruxClaw(7, 4, [10, -146, 124, 76], 38, 20, [260, 0])],
    ev: [[7, 'ruxPokeFx', { a: 'hF' }]], cancel: ['S', 'X'], cw: [7, 18],
  },
  LU: {
    name: 'Aplauso Curto', s: 6, a: 4, r: 13,
    anim: [[0, 'ready'], [3, 'ruxClapUpW', 'o'], [6, { p: 'ruxClapUp', gh: 0.4 }, 'snap'], [10, 'ruxClapUp'], [23, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [2, 300], [7, 0]],
    hits: [ruxClaw(6, 4, [0, -214, 112, 156], 36, 20, [130, 0], { akb: [110, -420], fx: 'ruxGlove', sfx: 'ruxClap' })],
    ev: [[6, 'ruxClapFx', { a: 'hF' }]], cancel: ['S', 'X'], cw: [6, 17],
  },
  LD: {
    name: 'Unha no Tapete', s: 6, a: 3, r: 12,
    anim: [[0, 'ready'], [3, 'ruxFloorW', 'o'], [6, { p: 'ruxFloor', gh: 0.4 }, 'snap'], [9, 'ruxFloor'], [21, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [2, 280], [7, 0]],
    hits: [ruxClaw(6, 3, [8, -60, 118, 60], 33, 19, [170, 0], { h: 'low' })],
    ev: [[6, 'ruxSwipeFx', { a: 'hF', k: 0.9, low: 1 }]], cancel: ['S', 'X'], cw: [6, 16],
  },
  LB: {
    name: 'Recusa Educada', s: 7, a: 4, r: 13,
    anim: [[0, 'ready'], [4, 'ruxShooW', 'o'], [7, { p: 'ruxShoo', gh: 0.4 }, 'snap'], [11, 'ruxShoo'], [24, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [2, 200], [6, -40], [10, 0]],
    hits: [ruxClaw(7, 4, [4, -172, 118, 96], 35, 21, [60, 0], { fx: 'ruxGlove', sfx: 'ruxSlap' })],
    ev: [[7, 'ruxSwipeFx', { a: 'hB', k: 0.9 }]], cancel: ['S', 'X'], cw: [7, 18],
  },
  // ================= chute com direção =================
  KF: {
    name: 'Passo do Herdeiro', s: 10, a: 4, r: 15,
    anim: [[0, 'ready'], [6, 'ruxStrideW', 'o'], [10, { p: 'ruxStride', gh: 0.7 }, 'snap'], [14, 'ruxStride'], [29, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [5, 80], [6, 660], [11, 80], [13, 0]],
    hits: [ruxShoe(10, 4, RUX_LEG_F, 58, 21, [430, 0], { stop: 7, pad: 36 })],
    ev: [[6, 'ruxDashFx'], [10, 'ruxShoeFx', { a: 'fF', big: 1 }]], cancel: ['S', 'X'], cw: [10, 21],
  },
  KU: {
    name: 'Tira-Chapéu', s: 8, a: 5, r: 16,
    anim: [[0, 'ready'], [4, 'ruxHatW', 'o'], [8, { p: 'ruxHat', gh: 0.6 }, 'snap'], [13, 'ruxHat'], [29, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [3, 420], [9, 0]],
    hits: [ruxShoe(8, 5, RUX_LEG_F, 54, 22, [160, 0], { pad: 28, akb: [130, -460] })],
    ev: [[8, 'ruxShoeFx', { a: 'fF' }]], cancel: ['S', 'X'], cw: [8, 20],
  },
  KB: {
    name: 'Meia-Volta', s: 9, a: 4, r: 15,
    anim: [[0, 'ready'], [5, 'ruxTurnW', 'o'], [9, { p: 'ruxTurn', gh: 0.5 }, 'snap'], [13, 'ruxTurn'], [28, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [3, 280], [9, 60], [12, -120], [18, 0]],
    hits: [ruxShoe(9, 4, RUX_LEG_F, 56, 22, [420, 0], { pad: 26, stop: 7 })],
    ev: [[9, 'ruxShoeFx', { a: 'fF', big: 1 }]], cancel: ['S', 'X'], cw: [9, 20],
  },
  // ================= etapa 2 =================
  LF2: {
    name: 'Contraproposta', s: 5, a: 3, r: 12,
    anim: [[0, 'ruxPoint'], [2, 'ruxRakeW', 'o'], [5, { p: 'ruxRake', gh: 0.4, hip: [22, -80] }, 'snap'], [8, 'ruxRake'], [20, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [2, 420], [6, 0]],
    hits: [ruxClaw(5, 3, [6, -156, 128, 90], 31, 22, [180, 0])], ev: [[5, 'ruxSwipeFx', { a: 'hB', k: 1 }]],
  },
  LU2: {
    name: 'Queixo Erguido', s: 5, a: 3, r: 12,
    anim: [[0, 'ruxClapUp'], [2, 'ruxChinW', 'o'], [5, { p: 'ruxChin', gh: 0.4 }, 'snap'], [8, 'ruxChin'], [20, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [2, 300], [6, 0]],
    hits: [ruxClaw(5, 3, [-2, -220, 122, 164], 30, 22, [140, 0], { akb: [110, -380] })], ev: [[5, 'ruxSwipeFx', { a: 'hB', k: 1.1, up: 1 }]],
  },
  LD2: {
    name: 'Cláusula Miúda', s: 5, a: 3, r: 12,
    anim: [[0, 'ruxFloor'], [2, 'ruxFloorW', 'o'], [5, { p: 'ruxFloor2', gh: 0.4 }, 'snap'], [8, 'ruxFloor2'], [20, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [2, 330], [6, 0]],
    hits: [ruxClaw(5, 3, [4, -60, 126, 60], 28, 22, [150, 0], { h: 'low' })], ev: [[5, 'ruxSwipeFx', { a: 'hB', k: 0.9, low: 1 }]],
  },
  LB2: {
    name: 'Puxão de Lapela', s: 6, a: 3, r: 12,
    anim: [[0, 'ruxShoo'], [3, 'ruxLapelW', 'o'], [6, { p: 'ruxLapelW', gh: 0.4, hip: [14, -84] }, 'snap'], [9, 'ruxLapel', 'snap'], [21, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [2, 360], [6, 0]],
    hits: [ruxClaw(6, 3, [0, -158, 128, 104], 30, 23, [-40, 0], { sfx: 'ruxGrab' })], ev: [[6, 'ruxPokeFx', { a: 'hF' }]],
  },
  K2: {
    name: 'Sola de Verniz', s: 6, a: 3, r: 14,
    anim: [[0, 'ruxKick'], [3, 'ruxSoleW', 'o'], [6, { p: 'ruxSole', gh: 0.5 }, 'snap'], [9, 'ruxSole'], [23, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [2, 320], [7, 0]],
    hits: [ruxShoe(6, 3, RUX_LEG_F, 42, 22, [200, 0], { pad: 30 })], ev: [[6, 'ruxShoeFx', { a: 'fF' }]],
  },
  KF2: {
    name: 'Passo em Falso', s: 6, a: 3, r: 14,
    anim: [[0, 'ruxStride'], [3, 'ruxStrideW', 'o'], [6, { p: 'ruxTrip', gh: 0.5 }, 'snap'], [9, 'ruxTrip'], [23, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [2, 440], [7, 0]],
    hits: [ruxShoe(6, 3, RUX_LEG_F, 42, 23, [180, 0], { pad: 30 })], ev: [[6, 'ruxShoeFx', { a: 'fF' }]],
  },
  KD2: {
    name: 'Rasteira de Gala', s: 6, a: 3, r: 14,
    anim: [[0, 'ruxSweep'], [3, 'ruxSweepW', 'o'], [6, { p: 'ruxLowTwo', gh: 0.5 }, 'snap'], [9, 'ruxLowTwo'], [23, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [2, 380], [7, 0]],
    hits: [ruxShoe(6, 3, RUX_LEG_B, 38, 23, [150, 0], { pad: 30, h: 'low' })], ev: [[6, 'ruxShoeFx', { a: 'fB', low: 1 }]],
  },
  KU2: {
    name: 'Cartola ao Vento', s: 6, a: 3, r: 14,
    anim: [[0, 'ruxHat'], [3, 'ruxHatW', 'o'], [6, { p: 'ruxHat2', gh: 0.5 }, 'snap'], [9, 'ruxHat2'], [23, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [2, 400], [7, 0]],
    hits: [ruxShoe(6, 3, RUX_LEG_B, 40, 23, [140, 0], { pad: 32, akb: [110, -400] })], ev: [[6, 'ruxShoeFx', { a: 'fB' }]],
  },
  KB2: {
    name: 'Calcanhar Cortês', s: 6, a: 3, r: 14,
    anim: [[0, 'ruxTurn'], [3, 'ruxTurnW', 'o'], [6, { p: 'ruxHeel', gh: 0.5 }, 'snap'], [9, 'ruxHeel'], [23, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [2, 380], [7, 0]],
    hits: [ruxShoe(6, 3, RUX_LEG_B, 42, 23, [160, 0], { pad: 30 })], ev: [[6, 'ruxShoeFx', { a: 'fB' }]],
  },
});
