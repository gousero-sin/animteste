// Vésper costura o espaço. A guarda deixa um vão entre as mãos, onde pende a linha.
'use strict';

function vspPose(p) {
  return ppFitLimbs(Object.assign({
    rot: 0, sq: 1, turn: 0, aux: 0, glow: 0, gh: 0,
    swa: p.wa === undefined ? -24 : p.wa, sF: 1, sB: 1, kF: -1, kB: -1,
  }, p));
}

const VSP_DEF = {
  id: 'vesper', name: 'Vésper, o Alfaiate do Abismo', short: 'VÉSPER', glyph: '縫', engine: 5,
  desc: 'Costura o espaço com uma agulha de obsidiana. Arme um nó e acerte um pesado para lançar o rival para cima ou cravá-lo no chão.',
  stats: {
    hp: 950, weight: 0.95, walkF: 235, walkB: 195, run: 540,
    dashV: 900, dashF: 15, dashInv: [2, 7], bdashV: 810, bdashF: 17, bdashInv: [1, 8],
    jumpV: 1320, jump2V: 1060, jumpX: 305, airAccel: 2180, airMax: 335,
    jumpPre: 4, gravity: 3350, fallMax: 1610, maxJumps: 1,
    airDashes: 1, airDashV: 780, airDashF: 14, wallJumpX: 555,
  },
  rig: { scale: 1.06, lw: 11.5, tw: 18, hr: 19 },
  look: {
    accent: '#B38CFF', ghost: '#cfbbec', tint: '#81495F', glowRGB: '179,140,255',
    smear: 0.46, smearRGB: '203,159,210', cloth: [],
    vsp: {
      ink: '#100A12', black: '#1a1220', plum: '#261524', wine: '#422439', damson: '#64364b',
      rust: '#81495F', binding: '#b2727c', worn: '#d9a397', lining: '#9b5360',
      ceramic: '#B8A1A2', pearl: '#efe0d1', smoke: '#66586b', shade: '#423547',
      obsidian: '#252337', facet: '#625975', silver: '#bab2cf', violet: '#B38CFF',
      fire: '#e5d0ff', copper: '#F3B17E', bronze: '#a66958', walnut: '#593948',
    },
    gait: {
      walk: { D: 99, p: 0.57, lift: 14, bob: 1.1 },
      run: { D: 194, p: 0.38, lift: 32, bob: 3.2 },
    },
  },
  poses: {
    ready: vspPose({ hip: [-5,-80], ln: 15, hd: -7, hF: [40,3], hB: [-14,28], fF: [24,0], fB: [-34,0], swa: -28 }),
    guard: vspPose({ hip: [-9,-75], ln: 9, hd: 3, hF: [25,-18], hB: [10,7], fF: [22,0], fB: [-39,0], swa: -73 }),
    run: vspPose({ hip: [8,-73], ln: 33, hd: -17, hF: [32,18], hB: [-37,12], fF: [30,0], fB: [-34,-8], swa: 17 }),
    vspAlert: vspPose({ hip: [-8,-75], ln: 16, hd: -13, hF: [37,-12], hB: [-7,17], fF: [24,0], fB: [-34,0], swa: -40 }),
    vspCrouch: vspPose({ hip: [-3,-48], ln: 37, hd: -22, hF: [39,31], hB: [-22,19], fF: [29,0], fB: [-27,0], swa: 9 }),
    vspRise: vspPose({ hip: [1,-88], ln: 2, hd: -12, hF: [30,-33], hB: [-21,35], fF: [31,-40], fB: [-15,-14], swa: -63 }),
    vspApex: vspPose({ hip: [0,-84], ln: 11, hd: -8, hF: [47,-7], hB: [-40,8], fF: [33,-30], fB: [-24,-32], swa: -11 }),
    vspFall: vspPose({ hip: [0,-83], ln: 22, hd: -5, hF: [27,17], hB: [-28,-13], fF: [30,-11], fB: [-21,-19], swa: 30 }),
    vspLand: vspPose({ hip: [3,-51], ln: 39, hd: -16, hF: [38,36], hB: [-38,15], fF: [36,0], fB: [-25,0], swa: 15 }),
    vspBrake: vspPose({ hip: [-12,-62], ln: -7, hd: 13, hF: [46,-2], hB: [-30,-9], fF: [35,0], fB: [-29,0], swa: 23 }),
    vspSlip: vspPose({ hip: [9,-63], ln: 42, hd: -22, hF: [43,8], hB: [-35,7], fF: [38,0], fB: [-43,-6], swa: -3 }),
    vspReel: vspPose({ hip: [-7,-77], ln: -17, hd: 16, hF: [42,13], hB: [8,28], fF: [32,-11], fB: [-22,-30], swa: 24 }),
    vspWall: vspPose({ hip: [-8,-76], ln: 8, hd: -5, hF: [20,-34], hB: [-31,18], fF: [22,-35], fB: [-20,-9], swa: -104 }),
    vspWallLeave: vspPose({ hip: [8,-84], ln: 30, hd: -18, hF: [37,-19], hB: [-42,10], fF: [21,-40], fB: [-46,-18] }),
    vspMeasure: vspPose({ hip: [-2,-82], ln: 9, hd: 13, hF: [36,-9], hB: [-29,24], fF: [22,0], fB: [-28,0], swa: -7 }),
    vspThreadEye: vspPose({ hip: [-4,-81], ln: 13, hd: 17, hF: [23,-20], hB: [17,-18], fF: [20,0], fB: [-27,0], swa: -56, glow: 0.65 }),
    vspDrawTaut: vspPose({ hip: [-9,-74], ln: -2, hd: 8, hF: [49,-16], hB: [-38,14], fF: [28,0], fB: [-32,0], swa: -17, glow: 0.8 }),
    vspMend: vspPose({ hip: [-8,-45], ln: 38, hd: 17, hF: [11,46], hB: [17,38], fF: [31,0], fB: [-27,-2], swa: 72 }),
    vspFlinchH: vspPose({ hip: [-8,-78], ln: -23, hd: -21, hF: [32,18], hB: [-33,-10], fF: [24,0], fB: [-32,0], swa: 52 }),
    vspFlinchM: vspPose({ hip: [-10,-65], ln: 40, hd: 21, hF: [8,32], hB: [-2,33], fF: [22,0], fB: [-34,0], swa: 80 }),
    vspFlinchL: vspPose({ hip: [-9,-61], ln: 22, hd: -5, hF: [41,-13], hB: [-30,10], fF: [19,-19], fB: [-32,0], swa: -72 }),
  },
  anims: {}, moves: {},
};

// O primeiro gesto é oferecer o olho da agulha à luz. A vitória repete esse gesto,
// mas o último tranco desfaz o nó em vez de iniciar outra costura.
Object.assign(VSP_DEF.anims,{
  intro: { blend:1,k:[[0,'vspMend'],[32,{p:'vspMend',hd:23}],[48,'vspThreadEye','sine'],[63,{p:'vspThreadEye',hB:[25,-22]},'o'],[76,'vspMeasure','sine'],[84,'vspDrawTaut','snap'],[106,{p:'vspDrawTaut',hd:-10},'sine'],[136,'ready','sine']] },
  victory: { blend:4,k:[[0,'ready'],[18,'vspMeasure','sine'],[34,'vspThreadEye','o'],[52,{p:'vspThreadEye',hd:8},'sine'],[60,'vspDrawTaut','snap'],[83,'vspMeasure','sine'],[122,'vspMend','sine']] },
  timeLose: { blend:4,k:[[0,'ready'],[15,{p:'vspMeasure',hd:23},'sine'],[44,'vspMend','sine']] },
  prejump: { blend:2,k:[[0,'ready'],[4,'vspCrouch','o']] },
  jump: { blend:4,k:[[0,'vspCrouch'],[8,'vspRise','sine'],[18,'vspApex','sine']] },
  jumpB: { blend:4,k:[[0,'vspCrouch'],[8,{p:'vspRise',ln:-14,hd:7},'sine'],[20,'vspApex','sine']] },
  fall: { blend:4,k:[[0,'vspApex'],[12,'vspFall','sine']] },
  land: { blend:2,k:[[0,{p:'vspLand',sq:0.93}],[5,{p:'vspLand',hB:[-32,20],sq:1},'o'],[13,'ready','sine']] },
  dash: { blend:2,k:[[0,'ready'],[3,{p:'vspSlip',gh:0.6},'o'],[10,{p:'vspSlip',hd:-16},'sine'],[15,'ready','sine']] },
  backdash: { blend:2,k:[[0,'ready'],[4,'vspReel','o'],[11,{p:'vspReel',hB:[-8,25]},'sine'],[17,'ready','sine']] },
  airdash: { blend:2,k:[[0,'vspApex'],[3,{p:'vspSlip',fF:[31,-28],fB:[-35,-40],swa:5,gh:0.5},'o'],[13,'vspFall','sine']] },
  airdashB: { blend:2,k:[[0,'vspApex'],[4,{p:'vspReel',hF:[36,-13],gh:0.4},'o'],[14,'vspFall','sine']] },
  wallSlide: { blend:3,k:[[0,'vspWall'],[8,{p:'vspWall',hd:11,hB:[-13,20]},'sine'],[30,'vspWall','sine']] },
  wallJump: { blend:2,k:[[0,'vspWall'],[3,'vspWallLeave','snap'],[9,'vspRise','o'],[18,'vspFall','sine']] },
  brake: { blend:2,k:[[0,'vspBrake'],[5,{p:'vspBrake',hd:18,hB:[-20,-9]},'o'],[14,'ready','sine']] },
  blockHit: { blend:1,k:[[0,'guard'],[3,{p:'guard',hip:[-13,-70],ln:-5,swa:-91},'o'],[12,'guard','sine']] },
  parry: { blend:1,k:[[0,'guard'],[3,{p:'vspDrawTaut',swa:-83,glow:0.9},'snap'],[13,'ready','sine']] },
  hitHigh: { blend:1,hold:9,k:[[0,{p:'vspFlinchH',hd:-8}],[3,'vspFlinchH','o'],[9,{p:'vspFlinchH',hF:[27,26]},'sine'],[18,'ready','sine']] },
  hitMid: { blend:1,hold:9,k:[[0,{p:'vspFlinchM',ln:22}],[3,'vspFlinchM','o'],[9,{p:'vspFlinchM',hd:12},'sine'],[18,'ready','sine']] },
  hitLow: { blend:1,hold:9,k:[[0,{p:'vspFlinchL',ln:10}],[3,'vspFlinchL','o'],[9,{p:'vspFlinchL',swa:-55},'sine'],[18,'ready','sine']] },
  knockdown: { blend:2,k:[[0,{p:'lie',swa:12,hF:[33,-10],hB:[-28,1]}],[5,{p:'lie',swa:-9,hF:[35,-7],hB:[-27,6]},'o'],[14,{p:'lie',swa:0,hF:[38,-5],hB:[-24,8]},'sine']] },
  getup: { blend:2,k:[[0,{p:'lie',swa:0}],[8,{p:'vspMend',hF:[10,54],swa:63},'o'],[15,'vspMend','sine'],[25,'ready','sine']] },
  ko: { blend:1,k:[[0,'vspFlinchM'],[6,{p:'flyBack',hF:[31,-13],swa:48},'o'],[21,{p:'flyBack',rot:-42,hF:[28,-30],swa:70},'sine'],[65,{p:'flyBack',rot:-114,hB:[-18,-29],swa:86},'sine']] },
  'fid.vspEnfia': {blend:4,k:[[0,'ready'],[12,'vspThreadEye','sine'],[20,{p:'vspThreadEye',hB:[23,-20]},'o'],[28,'vspMeasure','sine'],[43,'ready','sine']]},
  'fid.vspTesta': {blend:3,k:[[0,'ready'],[9,'vspMeasure','sine'],[14,{p:'vspDrawTaut',hF:[42,-12]},'snap'],[23,{p:'vspDrawTaut',hd:-5},'sine'],[38,'ready','sine']]},
  'fid.vspCarretel': {blend:4,k:[[0,'ready'],[13,{p:'ready',hB:[-12,44],hd:17,swa:7},'o'],[22,{p:'ready',hB:[2,40],hd:14},'sine'],[35,'ready','sine']]},
});
