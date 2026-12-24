// Mei, a Atriz das Cem Faces (MoveGo 5.0). A seda começa a frase, o quadril termina.
'use strict';

const BLN_COLORS = {
  ink: '#130d1c', coat: '#211b30', plum: '#4a2549', shadow: '#28132d',
  gold: '#f4c35a', bronze: '#ab6b36', light: '#fff1b6',
  silk: '#fff0dc', silkFold: '#d6a8a8', silkDeep: '#875c7a',
  red: '#cf343f', wine: '#751731', blue: '#287cc2', navy: '#163459',
  aqua: '#70decd', celadon: '#318f8b', skin: '#df9f84',
};

// Os oito canais de articulação entram juntos em cada pose. A barra segue a bacia física.
function blnPose(hip, ln, hd, hF, hB, fF, fB, more = {}) {
  return { hip, ln, hd, hF, hB, fF, fB, turn: 0, rot: 0, sq: 1, gh: 0, glow: 0, aux: 0, nk: 0, ...more };
}

const BLN_DEF = {
  id: 'bianlian', name: 'Mei, a Atriz das Cem Faces', short: 'MEI', glyph: '面', engine: 5,
  desc: 'A seda encobre a palma de Mei. Toque especial outra vez durante o preparo para revelar a face azul, adiar o golpe e derrubar. O leque mostra quando a próxima troca está pronta.',
  stats: {
    hp: 940, weight: 0.91, walkF: 260, walkB: 210, run: 610,
    dashV: 1000, dashF: 15, dashInv: [2, 8], bdashV: 830, bdashF: 16, bdashInv: [1, 8],
    jumpV: 1320, jump2V: 1060, jumpX: 300, jumpPre: 3, maxJumps: 2,
    airAccel: 2200, airMax: 390, gravity: 3400, fallMax: 1650,
    airDashes: 1, airDashV: 860, airDashF: 13, wallJumpX: 600,
  },
  rig: { scale: 0.99, lw: 13, tw: 23, hr: 21, ua: 35, fa: 34, th: 47, sh: 47, torso: 56 },
  look: { accent: BLN_COLORS.gold, ghost: '#ffc2a0', tint: BLN_COLORS.coat, glowRGB: '244,195,90', smear: 0.47, smearRGB: '248,224,205' },
  poses: {
    ready:    blnPose([-5,-83],  1,-4,[34,-12],[-22,22],[35,0],[-33,0]),
    guard:    blnPose([-13,-73],-9,12,[27,-31],[27,4],[31,0],[-42,0],{ turn:0.14 }),
    run:      blnPose([11,-79], 29,-13,[31,5],[-42,12],[35,0],[-39,-9],{ turn:0.26 }),
    blnHeel:  blnPose([ 1,-82],  6,-4, [29,-7],[-26,17],[43,-1],[-43,0],{turn:0.08}),
    blnPass:  blnPose([ 2,-86],  2,-5, [29,-18],[-19,21],[10,-17],[-17,0],{turn:0.16}),
    blnBall:  blnPose([-3,-80], -6, 6, [33,-20],[-16,21],[32,0],[-42,-6],{turn:0.03}),
    blnRunA:  blnPose([ 9,-79], 28,-12,[39,-10],[-38,18],[52,-3],[-48,-23],{turn:0.35}),
    blnRunB:  blnPose([13,-76], 35,-17,[-30,15],[36,-13],[-30,-6],[37,-27],{turn:0.17}),
    blnBrake: blnPose([-15,-66],-18,12,[43,-7],[17,-38],[56,0],[-29,0],{turn:0.09}),
    blnLoad:  blnPose([-11,-60], 22,-8,[24,19],[-39,15],[29,0],[-36,0]),
    blnRise:  blnPose([ 4,-92], -8,-12,[19,-45],[-27,-9],[26,-42],[-28,-10],{turn:0.17}),
    blnApex:  blnPose([ 0,-88], -2, 9,[44,-32],[-49,-10],[34,-41],[-31,-38],{turn:0.30}),
    blnFall:  blnPose([-2,-83], 13, 3,[38,-8],[-30,13],[25,-9],[-26,-16],{turn:0.07}),
    // o segundo pulo: pirueta em pé com as duas mangas abertas em leque, pés cruzados (sem mortal)
    blnFanSpin: blnPose([0,-90], -4, 6,[47,-46],[-49,-44],[13,-36],[-13,-30],{turn:0.3,aux:0.2}),
    blnLand:  blnPose([ 9,-56], 27,-5,[40,14],[-24,36],[39,0],[-33,0],{sq:0.91}),
    blnDash:  blnPose([25,-71], 35,-16,[27,-3],[-46,-1],[61,-3],[-42,-11],{turn:0.24,gh:0.5}),
    blnSkip:  blnPose([-18,-86],-20,12,[43,-27],[-25,20],[18,-24],[-40,-5],{turn:0.26}),
    blnWall:  blnPose([-14,-75],-11,7,[36,-12],[-44,-18],[19,-31],[-43,-9]),
    blnAlert: blnPose([-5,-74], 12,-8,[31,-28],[17,10],[38,0],[-39,0]),
    blnCurtain: blnPose([-4,-84],-5,8,[5,-31],[-30,-12],[25,0],[-26,0],{aux:1}),
    blnCover: blnPose([-13,-75],-12,10,[7,-32],[-9,16],[35,0],[-41,0],{aux:1,turn:0.23}),
    blnPresent:blnPose([0,-87],-7,-12,[43,-25],[-45,-14],[30,0],[-29,0],{nk:1}),
    blnBow:   blnPose([-8,-73],61,23,[26,31],[7,19],[24,0],[-30,0],{turn:0.32}),
    blnBows:  blnPose([-11,-77],-7,-12,[37,-23],[-44,13],[35,0],[-25,0],{turn:0.14}),
    blnHiHurt:blnPose([-11,-80],-23,-24,[24,16],[-38,-19],[37,0],[-42,0]),
    blnMidHurt:blnPose([-14,-64],30,22,[3,30],[-5,18],[35,0],[-41,0]),
    blnLowHurt:blnPose([-8,-60],20,-9,[31,18],[-38,19],[17,-25],[-38,0]),
    blnDropped:blnPose([-12,-24],-50,-25,[29,25],[-39,18],[55,-10],[-44,-1],{rot:-31}),
    blnCrossGuard:blnPose([-12,-72],-12,3,[20,-18],[20,-37],[40,0],[-37,0],{turn:0.24}),
    blnGuardLow:blnPose([-8,-51],17,-7,[29,24],[19,3],[38,0],[-36,0]),
  },
  anims: {
    idle: { k: [[0,'ready'],[26,{p:'ready', hF:[31,-18], hB:[-25,18],hd:-7},'sine'],[57,'ready','sine']], len:57, loop:true, blend:7 },
    walk: { k: [[0,'blnHeel'],[6,'blnPass','sine'],[12,'blnBall','sine'],[18,{p:'blnPass',hd:-2,hF:[32,-12]},'sine'],[24,'blnHeel','sine']], len:24,loop:true,blend:6 },
    run: { k: [[0,'blnRunA'],[4,{p:'run',fF:[21,-14],fB:[-53,-21]},'o'],[8,'blnRunB','sine'],[12,{p:'run',ln:22,fF:[-41,-18],fB:[50,-7]},'sine'],[16,'blnRunA','sine']],len:16,loop:true,blend:4 },
    brake: { k: [[0,'run'],[4,'blnBrake','o'],[8,'blnBall','sine'],[15,'ready','sine']], blend:3 },
    prejump: { k: [[0,'ready'],[3,'blnLoad','o']], blend:2 },
    jump: { k: [[0,'blnLoad'],[5,'blnRise','snap'],[17,'blnApex','sine'],[33,'blnFall','sine']], blend:2 },
    jumpB: { k: [[0,'blnLoad'],[5,{p:'blnRise',ln:-24,hB:[-40,-13]},'snap'],[17,'blnApex','sine'],[32,'blnFall','sine']], blend:2 },
    // a pirueta: meia-volta de 2 em turn é uma volta inteira; passos menores que 1 para o blend seguir o caminho certo
    jump2: { k: [[0,'blnApex'],[3,{p:'blnFanSpin',turn:0.85},'o'],[8,{p:'blnFanSpin',turn:1.45},'sine'],[13,{p:'blnFanSpin',turn:2.05,hd:-6},'sine'],[18,{p:'blnFanSpin',turn:2.3},'sine'],[28,{p:'blnFall',turn:2.07},'sine']], blend:2 },
    jump2b: { k: [[0,'blnApex'],[3,{p:'blnFanSpin',turn:-0.25},'o'],[8,{p:'blnFanSpin',turn:-0.85},'sine'],[13,{p:'blnFanSpin',turn:-1.45,hd:-6},'sine'],[18,{p:'blnFanSpin',turn:-1.7},'sine'],[28,{p:'blnFall',turn:-1.93},'sine']], blend:2 },
    fall: { k: [[0,'blnApex'],[9,'blnFall','sine'],[22,{p:'blnFall',hB:[-41,9]},'sine']], blend:4 },
    land: { k: [[0,'blnFall'],[3,'blnLand','o'],[7,{p:'blnLand',sq:1},'sine'],[14,'ready','sine']], blend:2 },
    dash: { k: [[0,'blnLoad'],[4,'blnDash','snap'],[9,'blnRunA','o'],[15,'ready','sine']],blend:2 },
    backdash: { k: [[0,'ready'],[5,'blnSkip','snap'],[11,'blnBrake','sine'],[16,'ready','sine']],blend:2 },
    airdash: { k: [[0,'blnApex'],[4,{p:'blnDash',fF:[22,-23],fB:[-54,-28]},'snap'],[12,'blnFall','sine']],blend:2 },
    airdashB: { k: [[0,'blnFall'],[4,{p:'blnSkip',fB:[-40,-27],gh:0.6},'snap'],[13,'blnFall','sine']],blend:2 },
    wallSlide: { k: [[0,'blnFall'],[6,'blnWall','sine'],[26,{p:'blnWall',hd:13},'sine']],blend:3 },
    wallJump: { k: [[0,'blnWall'],[5,'blnRise','snap'],[15,'blnApex','o'],[28,'blnFall','sine']],blend:2 },
    block: { k: [[0,'guard'],[4,'blnCrossGuard','o'],[13,{p:'blnCrossGuard',ln:-7},'sine']],blend:3 },
    blockLow: { k: [[0,'guard'],[5,'blnGuardLow','o']],blend:3 },
    blockHit: { k: [[0,'blnCrossGuard'],[2,{p:'blnCrossGuard',hip:[-19,-65],ln:-20},'snap'],[12,'guard','sine']],blend:2,hold:4 },
    parry: { k: [[0,'guard'],[3,{p:'blnPresent',hF:[43,-7],hB:[-25,-18]},'snap'],[10,'guard','sine']],blend:2 },
    hitHigh: { k: [[0,'ready'],[3,'blnHiHurt','snap'],[9,{p:'blnHiHurt',hd:-17},'o'],[18,'ready','sine']], blend:2, hold:9 },
    hitMid: { k: [[0,'ready'],[3,'blnMidHurt','snap'],[10,'blnMidHurt','o'],[19,'ready','sine']], blend:2, hold:9 },
    hitLow: { k: [[0,'ready'],[3,'blnLowHurt','snap'],[9,'blnLowHurt','o'],[18,'ready','sine']], blend:2, hold:9 },
    ko: { k: [[0,'blnHiHurt'],[7,'blnMidHurt','o'],[18,'blnDropped','sine']],blend:2 },
    koDown: { k: [[0,'blnDropped'],[14,{p:'blnDropped',ln:-62,hF:[37,23]},'sine']],blend:3 },
    intro: { k: [[0,'blnCurtain'],[18,'blnCurtain'],[32,'blnBow','sine'],[48,{p:'blnBow',hd:20}], [68,'blnCover','sine'],[72,'blnPresent','snap'],[93,'blnPresent'],[117,'blnBows','sine'],[144,'ready','sine']],blend:2 },
    victory: { k: [[0,'ready'],[18,'blnPresent','o'],[32,'blnBow','sine'],[50,'blnBow'],[65,'blnBows','sine'],[89,'blnBows'],[106,'blnBow','sine'],[122,'blnBow'],[142,'blnPresent','sine'],[167,'blnPresent']],blend:4 },
    timeLose: { k: [[0,'ready'],[17,'blnCurtain','sine'],[40,'blnBow','sine']],blend:6 },
    'fid.blnFingers': { k: [[0,'ready'],[13,{p:'ready',hF:[22,-29],hd:9},'o'],[21,{p:'ready',hF:[28,-34],hd:6},'sine'],[37,'ready','sine']],blend:4 },
    'fid.blnCap': { k: [[0,'ready'],[12,{p:'ready',hB:[-9,-42],hd:-17},'o'],[23,{p:'ready',hB:[-13,-24],hd:-4},'sine'],[37,'ready','sine']],blend:4 },
  },
};

Object.assign(GENERIC_ANIMS, {
  blnReel: { k: [[0,'hit'],[7,{p:'hit',ln:-21,hd:-24,hB:[-27,-10]},'snap'],[22,{p:'hit',ln:8,hd:14},'sine']],blend:2,hold:12 },
  blnStagger: { k: [[0,'hitFwd'],[6,{p:'hitFwd',ln:26,hF:[12,26]},'snap'],[21,'hit','sine']],blend:2,hold:9 },
  blnLifted: { k: [[0,'flyBack'],[8,{p:'flyBack',rot:-24,hF:[26,-23],hB:[-33,12]},'snap'],[23,{p:'flyBack',rot:-62},'sine']],blend:2 },
});
