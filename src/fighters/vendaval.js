// Vendaval, o Monge Feiticeiro do Vento (MOTOR 4.5, variante feiticeira do Monge do Vento). O mesmo gajeiro do Templo
// Nevado, anos depois: largou o tessen e o mastro e aprendeu a DESENHAR o vento. Com o bastão bo de bambu ele risca
// CORRENTES de ar que ficam no palco e levam tudo o que entra nelas (moves/vendaval.js e moves/vendaval-extra.js).
// O mesmo corpo do `wind`: o mais alto da Ordem, ombros em V, cintura fina, cabeça raspada e curtida de sol, orelhas de
// abano, o 風 açafrão na testa, túnica cruzada em breu quente, faixa açafrão, mala de madeira escura, pés enfaixados e o
// selo 風 nas costas. Do feiticeiro: o BO DE BAMBU de 190 u (gomos, nós, seis furos de flauta perto do bocal da ponta de
// trás, a ponta da frente cortada em bisel, a pegada enrolada em cordão açafrão e dois talismãs num cordão na ponta), os
// TRÊS TALISMÃS que orbitam o corpo (cada um é uma corrente por riscar), as espirais de vento pintadas nos antebraços que
// acendem ao conjurar e as folhas de bambu soltas no vento dele. Desenho em draw-vendaval*.js; efeitos em fx/vendaval*.js;
// sons em audio/sfx-vendaval.js. O cadastro em CHAR_DEFS acontece no fim de moves/vendaval-combos.js.
'use strict';

// limites de membro (o corpo em cadeia gira membro esticado demais em pausas longas)
const VDV_LEG_MAX = 88, VDV_ARM_MAX = 64;
function vdvFit(p) {
  const q = Object.assign({}, p);
  if (q.hip) {
    let hy = q.hip[1];
    for (const f of ['fF', 'fB']) {
      if (!q[f] || q[f][1] < -2) continue;
      const dx = q[f][0] - q.hip[0], need = q[f][1] - Math.sqrt(Math.max(0, VDV_LEG_MAX * VDV_LEG_MAX - dx * dx));
      if (hy < need) hy = need;
    }
    q.hip = [q.hip[0], hy];
    for (const f of ['fF', 'fB']) {
      if (!q[f]) continue;
      const dx = q[f][0] - q.hip[0], dy = q[f][1] - q.hip[1], d = Math.hypot(dx, dy);
      if (d > VDV_LEG_MAX) q[f] = [q.hip[0] + dx / d * VDV_LEG_MAX, q.hip[1] + dy / d * VDV_LEG_MAX];
    }
  }
  for (const h of ['hF', 'hB']) {
    if (!q[h]) continue;
    const d = Math.hypot(q[h][0], q[h][1]);
    if (d > VDV_ARM_MAX) q[h] = [q[h][0] / d * VDV_ARM_MAX, q[h][1] / d * VDV_ARM_MAX];
  }
  return q;
}
// toda pose declara o bastão (spear/sa/sg/sb; sb -1 = a mão de trás solta), brilho, giro, sopro (aux), rastro e giro
// vertical: nenhum canal vaza de uma pose para a seguinte
// pl 1 = o bambu atrás do corpo; bl 1 = hélice (o bambu deitado gira em volta da mão, fase ba): draw-vendaval-rig.js
const VDV_POSE_BASE = { glow: 0, rot: 0, aux: 0, gh: 0, turn: 0, spear: 1, sa: -24, sg: 98, sb: 40, pl: 0, bl: 0, ba: 0 };
function vdvPoses(lib) {
  const out = {};
  for (const k in lib) out[k] = vdvFit(Object.assign({}, VDV_POSE_BASE, lib[k]));
  return out;
}

const VDV_DEF = {
  id: 'vendaval',
  name: 'Monge Feiticeiro do Vento',
  short: 'VENDAVAL',
  glyph: '嵐',
  engine: 4.5,
  desc: 'Risca correntes de ar com o bastão de bambu: faixas que levam, colunas que sobem e descidas que derrubam. Quem entra nelas vai junto, e os tiros também são levados. Uma de cada, perto, fecham o Redemoinho que prende.',
  stats: {
    hp: 1000, walkF: 270, walkB: 240, run: 660,
    dashV: 920, dashF: 16, dashInv: [2, 8], bdashV: 880, bdashF: 16, bdashInv: [1, 9],
    jumpV: 1280, jump2V: 1040, jumpX: 330, airAccel: 2400, airMax: 370, jumpPre: 3,
    gravity: 2900, fallMax: 1450, maxJumps: 2, weight: 0.95,
    airDashes: 1, airDashV: 940, airDashF: 15, wallJumpX: 620,
  },
  // o bo de bambu: 176 × 1,08 = 190 u, flexão física do motor (weapon 'bo'); o desenho é o próprio (draw-vendaval.js)
  rig: { scale: 1.08, lw: 13, tw: 19, hr: 19, weapon: 'bo', spearLen: 176, staffMass: 0.4 },
  // folga da câmera acima dele no ar: o bo erguido e os talismãs passam da cabeça
  cameraHeadroom: 280,
  look: {
    accent: '#ec8a1f', ghost: '#f4f1df', tint: '#8f9a42', glowRGB: '255,226,160',
    smear: 0.55, smearRGB: '214,224,150',
    vdv: {
      robe: '#2a231e', fold: '#3d332b', robeHi: '#5a4a3c', ink: '#0d0f12', sash: '#ec8a1f', sashDeep: '#a35a16', sashHi: '#ffc276',
      bronze: '#b07a3a', bronzeHi: '#e2b06a',
      skin: '#a87a58', skinShade: '#7c573d', skinHi: '#c99a74', wrap: '#d9cdb4', wrapShade: '#a89a7e', bead: '#3b2516', beadHi: '#6d4a30',
      // o bambu de verdade: verde-palha, a luz amarelada, o nó escuro e o oco
      bamboo: '#a7a24e', bambooHi: '#dcd68c', bambooDeep: '#5f6627', bambooNode: '#7b7a33', bambooIn: '#3b3a1a',
      paper: '#f3ead2', paperShade: '#cdbf9c', vermilion: '#b8321f', leaf: '#6f9a3a', leafHi: '#b2cf72', leafDeep: '#3d5c1e',
    },
    // as mangas largas, as duas pontas da faixa açafrão e a tira de talismã presa na faixa. O pano é a física; o desenho é
    // do draw-vendaval.js. `wind` pequeno: o vento do palco quase não entra (as correntes dele, sim: draw-vendaval-rig.js)
    cloth: [
      { type: 'strip', vdv: 'sleeveB', bone: ['sh', 'eB'], at: 0.42, cols: 3, rows: 5, w: 40, len: 60, color: 'rgba(0,0,0,0)', line: 'rgba(0,0,0,0)', tatter: 0, wind: 60, lift: 0.3, flare: 1.6, grav: 620, layer: 'back', seed: 61 },
      { type: 'strip', vdv: 'sashA', bone: ['hip', 'neck'], at: 0.08, cols: 2, rows: 6, w: 16, len: 64, color: 'rgba(0,0,0,0)', line: 'rgba(0,0,0,0)', tatter: 0, wind: 90, lift: 0.5, flare: 1.1, grav: 380, layer: 'back', seed: 63 },
      { type: 'strip', vdv: 'sashB', bone: ['hip', 'neck'], at: 0.12, cols: 2, rows: 6, w: 14, len: 52, color: 'rgba(0,0,0,0)', line: 'rgba(0,0,0,0)', tatter: 0, wind: 110, lift: 0.5, flare: 1.1, grav: 360, layer: 'back', seed: 67 },
      { type: 'strip', vdv: 'paper', bone: ['hip', 'neck'], at: 0.04, cols: 2, rows: 5, w: 11, len: 48, color: 'rgba(0,0,0,0)', line: 'rgba(0,0,0,0)', tatter: 0, wind: 130, lift: 0.6, flare: 1, grav: 300, layer: 'front', seed: 71 },
      { type: 'strip', vdv: 'sleeveF', bone: ['sh', 'eF'], at: 0.42, cols: 3, rows: 5, w: 40, len: 60, color: 'rgba(0,0,0,0)', line: 'rgba(0,0,0,0)', tatter: 0, wind: 60, lift: 0.3, flare: 1.6, grav: 620, layer: 'front', seed: 73 },
    ],
  },
  poses: vdvPoses({
    // guarda de bo: de lado, larga; o bambu na diagonal, a ponta da frente na altura da cabeça do rival, a de trás baixa
    ready: { hip: [-4, -80], ln: 6, hd: -4, hF: [30, 2], hB: [-10, 24], fF: [42, 0], fB: [-44, 0], sa: -24, sg: 98, sb: 40 },
    // defesa: o bambu de pé na frente do corpo, as mãos afastadas
    guard: { hip: [-8, -76], ln: 2, hd: 2, hF: [28, -30], hB: [16, 30], fF: [40, 0], fB: [-46, 0], sa: -80, sg: 112, sb: 44 },
    // corre com o bambu atrás, numa mão, como quem arrasta a corrente
    run: { hip: [12, -78], ln: 28, hd: -14, hF: [-10, 26], hB: [-36, 10], fF: [30, 0], fB: [-34, -12], sa: 170, sg: 60, sb: -1, pl: 1 },
    vdvReady: { hip: [-4, -80], ln: 8, hd: -6, hF: [32, 4], hB: [-10, 26], fF: [44, 0], fB: [-46, 0], sa: -20, sg: 98, sb: 40 },
    // alerta: afunda na base, o bambu baixa para a linha do peito do rival
    vdvAlert: { hip: [-8, -70], ln: 10, hd: -6, hF: [34, 8], hB: [-12, 26], fF: [46, 0], fB: [-50, 0], sa: -10, sg: 100, sb: 44 },
    vdvGuard: { hip: [-8, -74], ln: 4, hd: 2, hF: [30, -32], hB: [18, 30], fF: [42, 0], fB: [-48, 0], sa: -84, sg: 114, sb: 44 },
    // ---- locomoção ----
    vdvCrouch: { hip: [-2, -52], ln: 24, hd: -8, hF: [34, 20], hB: [-10, 30], fF: [36, 0], fB: [-36, 0], sa: -10, sg: 96, sb: 40 },
    // sobe numa mão, o bambu apontando o céu
    vdvRise: { hip: [0, -92], ln: -4, hd: -10, hF: [20, -12], hB: [-30, 8], fF: [16, -30], fB: [-14, -12], sa: -62, sg: 80, sb: -1 },
    // ápice: lótus no ar, o bambu atravessado acima da cabeça, nas duas mãos
    vdvApex: { hip: [0, -92], ln: 2, hd: 6, hF: [22, -50], hB: [-24, -48], fF: [8, -34], fB: [-10, -30], sa: 0, sg: 96, sb: 50 },
    // cai com o bambu na frente, a ponta para baixo
    vdvFall: { hip: [0, -90], ln: 6, hd: -6, hF: [30, -18], hB: [-30, -8], fF: [20, -20], fB: [-18, -6], sa: -30, sg: 96, sb: -1 },
    vdvTuck: { hip: [0, -88], ln: 22, hd: 8, hF: [26, 10], hB: [12, 18], fF: [24, -46], fB: [2, -40], sa: 0, sg: 96, sb: 50 },
    vdvLand: { hip: [2, -60], ln: 20, hd: -8, hF: [36, 10], hB: [-14, 26], fF: [36, 0], fB: [-38, 0], sa: 10, sg: 96, sb: 40 },
    // freada: a ponta do bambu crava no chão à frente, o corpo segura nela
    vdvBrake: { hip: [-16, -64], ln: -14, hd: 8, hF: [40, 8], hB: [10, 14], fF: [52, 0], fB: [-26, 0], sa: 70, sg: 70, sb: 30 },
    // dash: o bambu na frente como uma lança, numa mão
    vdvDash: { hip: [16, -66], ln: 34, hd: -18, hF: [40, -2], hB: [-30, 10], fF: [40, 0], fB: [-58, -12], sa: -6, sg: 110, sb: -1 },
    vdvHop: { hip: [-14, -84], ln: -14, hd: 4, hF: [26, -10], hB: [-6, 8], fF: [20, -22], fB: [-28, -28], sa: -40, sg: 96, sb: 40 },
    vdvAirDash: { hip: [0, -88], ln: 44, hd: -24, hF: [44, -6], hB: [-30, -10], fF: [-18, -36], fB: [-44, -26], sa: -4, sg: 120, sb: -1 },
    vdvWall: { hip: [-14, -76], ln: -8, hd: 6, hF: [30, -2], hB: [-30, -26], fF: [12, -34], fB: [-34, -8], sa: -70, sg: 90, sb: -1 },
    vdvWallKick: { hip: [8, -86], ln: 34, hd: -14, hF: [-24, 12], hB: [-40, 2], fF: [16, -44], fB: [-44, -10], sa: 160, sg: 60, sb: -1 },
    // cumprimento: o bambu de pé entre as mãos postas
    vdvBow: { hip: [0, -88], ln: 16, hd: 14, hF: [32, -14], hB: [20, -12], fF: [14, 0], fB: [-14, 0], sa: -90, sg: 120, sb: 112 },
    // ---- apanhando: o bambu escapa para o lado, as mangas chicoteiam ----
    vdvHitHi: { hip: [-10, -82], ln: -22, hd: -28, hF: [30, -2], hB: [-42, 4], fF: [32, 0], fB: [-38, 0], sa: 40, sg: 90, sb: -1 },
    vdvHitMid: { hip: [-14, -68], ln: 40, hd: 22, hF: [32, 40], hB: [-12, 38], fF: [30, 0], fB: [-42, 0], sa: 100, sg: 80, sb: -1 },
    vdvHitLow: { hip: [-6, -60], ln: 30, hd: -10, hF: [40, 18], hB: [-34, 8], fF: [16, -14], fB: [-42, 0], sa: 30, sg: 90, sb: -1 },
    // ---- cenas ----
    // chega surfando numa faixa de vento: de pé em nada, o bambu atravessado nos ombros
    vdvRide: { hip: [-4, -84], ln: -6, hd: -4, hF: [10, -46], hB: [-12, -34], fF: [36, 0], fB: [-36, 0], sa: 2, sg: 120, sb: 92 },
    vdvRide2: { hip: [-8, -80], ln: -12, hd: 0, hF: [12, -48], hB: [-10, -32], fF: [40, -4], fB: [-34, 0], sa: -6, sg: 120, sb: 92 },
    // o bambu cravado de pé ao lado, a mão no topo
    vdvPlant: { hip: [0, -86], ln: 6, hd: 2, hF: [30, -26], hB: [-10, 50], fF: [20, 0], fB: [-20, 0], sa: 90, sg: 24, sb: -1 },
    // tocando o bambu como flauta (o bocal é a ponta de trás, na boca; os furos sob os dedos)
    vdvFlute: { hip: [0, -86], ln: 4, hd: 8, hF: [58, 10], hB: [36, -4], fF: [24, 0], fB: [-24, 0], sa: 35, sg: 46, sb: 20, glow: 0.3 },
    vdvFlute2: { hip: [0, -86], ln: 2, hd: 4, hF: [60, 6], hB: [38, -6], fF: [24, 0], fB: [-24, 0], sa: 28, sg: 46, sb: 20, glow: 0.6 },
    // vitória: de costas (o selo à mostra), o bambu atravessado nos ombros
    vdvShoulder: { hip: [0, -86], ln: 4, hd: 2, hF: [26, -46], hB: [-24, -34], fF: [24, 0], fB: [-24, 0], sa: 0, sg: 132, sb: 40, turn: 1 },
    vdvLook: { hip: [0, -88], ln: -6, hd: -20, hF: [26, -46], hB: [-24, -36], fF: [24, 0], fB: [-24, 0], sa: -4, sg: 132, sb: 40, turn: 1 },
  }),
  anims: {
    prejump: { k: [[0, 'ready'], [3, 'vdvCrouch', 'o']], blend: 2 },
    // sobe com o bambu apontando o céu; no ápice, lótus com o bambu atravessado acima da cabeça; cai
    jump: { k: [[0, 'vdvCrouch'], [4, 'vdvRise', 'o'], [18, 'vdvApex', 'sine'], [26, 'vdvApex', 'sine'], [36, 'vdvFall', 'sine']], blend: 1 },
    jumpB: { k: [[0, 'vdvCrouch'], [4, { p: 'vdvRise', ln: -12 }, 'o'], [18, 'vdvApex', 'sine'], [26, 'vdvApex', 'sine'], [36, 'vdvFall', 'sine']], blend: 1 },
    fall: { k: [[0, 'vdvFall'], [14, { p: 'vdvFall', hd: 2, fB: [-20, -2] }, 'sine']], blend: 5 },
    // segundo pulo: uma cambalhota com o bambu girando junto (o giro do corpo leva o bambu)
    jump2: { k: [[0, { p: 'vdvRise', gh: 0.4 }], [5, { p: 'vdvTuck', rot: 140 }, 'i2'], [11, { p: 'vdvTuck', rot: 300 }, 'o2'], [18, { p: 'vdvApex', rot: 360, gh: 0 }, 'sine'], [28, { p: 'vdvApex', rot: 360 }], [40, { p: 'vdvFall', rot: 360 }, 'sine']], blend: 1 },
    jump2b: { k: [[0, { p: 'vdvRise', gh: 0.4 }], [5, { p: 'vdvTuck', rot: -140 }, 'i2'], [11, { p: 'vdvTuck', rot: -300 }, 'o2'], [18, { p: 'vdvApex', rot: -360, gh: 0 }, 'sine'], [28, { p: 'vdvApex', rot: -360 }], [40, { p: 'vdvFall', rot: -360 }, 'sine']], blend: 1 },
    land: { k: [[0, { p: 'vdvLand', sq: 0.88 }], [4, { p: 'vdvLand', sq: 1 }, 'o'], [12, 'ready', 'sine']], blend: 1 },
    dash: { k: [[0, 'ready'], [2, { p: 'vdvDash', gh: 0.9 }, 'o'], [11, { p: 'vdvDash', gh: 0.6 }], [16, { p: 'ready', gh: 0 }, 'sine']], blend: 1 },
    backdash: { k: [[0, 'ready'], [3, { p: 'vdvHop', gh: 0.5 }, 'o'], [11, { p: 'vdvHop', gh: 0.2 }], [16, { p: 'ready', gh: 0 }, 'sine']], blend: 2 },
    airdash: { k: [[0, { p: 'vdvAirDash', gh: 1 }], [3, { p: 'vdvAirDash', gh: 1 }, 'o'], [11, { p: 'vdvAirDash', gh: 0.5 }], [15, { p: 'vdvFall', gh: 0 }, 'sine']], blend: 1 },
    wallSlide: { k: [[0, { p: 'vdvWall', sq: 0.94 }], [4, { p: 'vdvWall', sq: 1 }, 'o'], [30, { p: 'vdvWall', hd: 12 }, 'sine']], blend: 2 },
    wallJump: { k: [[0, 'vdvWall'], [2, 'vdvWallKick', 'snap'], [6, { p: 'vdvTuck', rot: -140 }, 'o'], [12, { p: 'vdvTuck', rot: -330 }], [18, { p: 'vdvFall', rot: -360 }, 'sine']], blend: 1 },
    brake: { k: [[0, { p: 'vdvBrake', sq: 0.94 }], [5, { p: 'vdvBrake', hip: [-18, -60], sq: 1 }, 'o'], [10, { p: 'vdvReady' }, 'sine'], [16, 'ready', 'sine']], blend: 2 },
    // gestos soltos (camada aditiva sobre a guarda): leva o bocal à boca e tira uma nota; gira o bambu numa mão; toca com
    // dois dedos o talismã que passa
    'fid.vdvFlute': {
      k: [[0, 'ready'], [10, { p: 'vdvFlute', glow: 0 }, 'o'], [16, { p: 'vdvFlute', glow: 0.5 }, 'sine'], [34, { p: 'vdvFlute2', glow: 0.5 }, 'sine'], [42, { p: 'vdvFlute', glow: 0 }, 'sine'], [56, 'ready', 'sine']],
      blend: 3,
    },
    'fid.vdvTwirl': {
      k: [[0, 'ready'], [6, { p: 'ready', hF: [30, 22], sb: -1, sa: 0, sg: 88, bl: 1, ba: 0 }, 'o'], [12, { p: 'ready', hF: [32, 20], sb: -1, sa: 0, sg: 88, bl: 1, ba: 240 }, 'l'],
        [18, { p: 'ready', hF: [32, 22], sb: -1, sa: 0, sg: 88, bl: 1, ba: 480 }, 'l'], [24, { p: 'ready', hF: [30, 22], sb: -1, sa: 0, sg: 88, bl: 1, ba: 680 }, 'o'], [32, 'ready', 'sine']],
      blend: 3,
    },
    'fid.vdvTalisman': {
      k: [[0, 'ready'], [10, { p: 'ready', hB: [30, -30], hd: 4, sb: -1 }, 'o'], [24, { p: 'ready', hB: [34, -34], hd: 8, sb: -1, glow: 0.4 }, 'sine'], [34, { p: 'ready', hB: [20, -20], sb: -1 }, 'o'], [46, 'ready', 'sine']],
      blend: 3,
    },
    // reações próprias: o bambu escapa para o lado e as mangas chicoteiam
    hitHigh: { k: [[0, { p: 'vdvHitHi', hd: -14 }], [3, { p: 'vdvHitHi' }, 'o'], [9, { p: 'vdvHitHi', hd: -20 }], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    hitMid: { k: [[0, { p: 'vdvHitMid', ln: 24 }], [3, 'vdvHitMid', 'o'], [9, { p: 'vdvHitMid', hd: 16 }], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    hitLow: { k: [[0, 'vdvHitLow'], [3, { p: 'vdvHitLow', hip: [-8, -54], ln: 36 }, 'o'], [9, 'vdvHitLow'], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    // entrada: chega surfando numa faixa de vento, desce dela, crava o bambu e toca três notas; os talismãs acendem e
    // começam a orbitar; cumprimenta
    intro: {
      k: [
        [0, { p: 'vdvRide', hip: [-120, -84] }], [18, { p: 'vdvRide2', hip: [-80, -80] }, 'sine'], [36, { p: 'vdvRide', hip: [-40, -84] }, 'sine'], [50, { p: 'vdvRide2', hip: [-12, -80] }, 'sine'],
        [60, { p: 'vdvLand', sq: 0.92 }, 'o'], [68, { p: 'vdvPlant', sq: 1 }, 'o'], [78, 'vdvFlute', 'sine'], [92, { p: 'vdvFlute2', glow: 0.8 }, 'sine'], [104, { p: 'vdvFlute', glow: 0.8 }, 'sine'],
        [116, { p: 'vdvFlute2', glow: 1 }, 'sine'], [126, { p: 'vdvBow', glow: 0.3 }, 'o'], [140, { p: 'vdvBow', hd: 18, glow: 0 }, 'sine'], [150, 'ready', 'sine'],
      ],
      blend: 1,
    },
    // vitória: toca a flauta; as folhas sobem; vira de costas (o selo à mostra) com o bambu nos ombros
    victory: {
      k: [[0, 'ready'], [10, { p: 'vdvPlant' }, 'o'], [20, 'vdvFlute', 'o'], [36, { p: 'vdvFlute2', glow: 1 }, 'sine'], [52, { p: 'vdvFlute', glow: 0.6 }, 'sine'],
        [66, { p: 'vdvBow', turn: 0.5 }, 'o'], [80, { p: 'vdvShoulder', turn: 1 }, 'o'], [100, { p: 'vdvLook', turn: 1 }, 'sine'], [120, { p: 'vdvShoulder', turn: 1 }, 'sine']],
      blend: 4,
    },
  },
};

// reações do rival nos feitiços do Vendaval (valem para o elenco inteiro; só usam poses da biblioteca comum)
Object.assign(GENERIC_ANIMS, {
  // preso no olho do Redemoinho: o corpo solto girando de frente para as costas, braços para cima
  vdvWhirl: {
    k: [[0, { p: 'flyBack', rot: 0, turn: 0, hF: [30, -50], hB: [-20, -54] }], [10, { p: 'flyBack', rot: 14, turn: 0.5, ln: 10 }, 'l'], [20, { p: 'flyBack', rot: 0, turn: 1, hF: [20, -56], hB: [-14, -50] }, 'l'],
      [30, { p: 'flyBack', rot: -14, turn: 1.5, ln: -6 }, 'l'], [40, { p: 'flyBack', rot: 0, turn: 2, hF: [30, -50], hB: [-20, -54] }, 'l']],
    loop: true, len: 40, blend: 2,
  },
  // levado pela coluna que sobe: deitado de costas no ar, os braços soltos para cima
  vdvLift: {
    k: [[0, { p: 'flyBack', rot: 0, ln: -20, hF: [24, -58], hB: [-16, -60] }], [10, { p: 'flyBack', rot: 0, ln: -8, hF: [34, -48], hB: [-24, -54] }, 'sine'],
      [20, { p: 'flyBack', rot: 0, ln: -20, hF: [24, -58], hB: [-16, -60] }, 'sine']],
    loop: true, len: 20, blend: 2,
  },
  // deitado no colchão de folhas da Folhas que Varrem
  vdvFloat: { k: [[0, { p: 'lie', sq: 0.95 }], [6, { p: 'lie', sq: 1, hd: -8 }, 'o'], [12, { p: 'lie', hd: -4 }, 'sine']], blend: 2 },
});

// parado: o balanço de quem ouve o vento — o tronco ondula devagar, a ponta do bambu desenha um oito pequeno, o calcanhar
// de trás sobe e desce
VDV_DEF.look.idleFn = (out, t) => {
  const w = Math.sin(t * 1.5);
  out[PX.ln] += w * 1.6;
  out[PX.hd] -= Math.sin(t * 1.5 - 0.8) * 1.4;
  out[PX['hip.0']] += Math.sin(t * 1.5 + 0.5) * 1.2;
  out[PX['hF.1']] += Math.sin(t * 3 + 0.3) * 1.4;
  out[PX.sa] += Math.sin(t * 1.5) * 2.4;
  out[PX['fB.1']] -= Math.max(0, Math.sin(t * 0.75)) * 2;
};
