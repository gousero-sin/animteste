// Vésper: leves e chutes direcionais, cortes de salto e mergulhos.
'use strict';

Object.assign(VSP_DEF.poses, vspPoses({
  vspLFDraw: { hip: [-7,-65], ln: 22, hd: -9, hF: [14,26], hB: [-22,16], fF: [35,0], fB: [-46,0], swa: 77, glow: .37 },
  vspLF: { hip: [15,-67], ln: 27, hd: -14, hF: [55,3], hB: [-37,18], fF: [62,0], fB: [-35,-6], swa: 0, glow: .85, gh: .64 },
  vspLFEnd: { hip: [16,-72], ln: 23, hd: -9, hF: [40,15], hB: [-24,18], fF: [62,0], fB: [-29,0], swa: 29 },
  vspLUDraw: { hip: [-6,-64], ln: 18, hd: 4, hF: [28,32], hB: [17,-22], fF: [34,0], fB: [-39,0], swa: 64, glow: .26 },
  vspLU: { hip: [9,-83], ln: 4, hd: -15, hF: [41,-35], hB: [-16,28], fF: [39,0], fB: [-22,-7], swa: -73, glow: .8, gh: .61 },
  vspLUEnd: { hip: [10,-81], ln: -7, hd: -17, hF: [19,-53], hB: [-20,15], fF: [38,0], fB: [-26,0], swa: -107 },
  vspLDDraw: { hip: [-11,-51], ln: 35, hd: -14, hF: [-5,42], hB: [30,10], fF: [34,0], fB: [-42,0], swa: 118, glow: .27 },
  vspLD: { hip: [9,-42], ln: 37, hd: -8, hF: [34,46], hB: [-23,16], fF: [55,0], fB: [-46,0], swa: 15, glow: .79, gh: .49 },
  vspLDEnd: { hip: [9,-47], ln: 27, hd: -9, hF: [48,27], hB: [-17,20], fF: [55,0], fB: [-44,0], swa: -15 },
  vspLBDraw: { hip: [-13,-76], ln: -25, hd: 11, hF: [25,-37], hB: [22,-5], fF: [37,0], fB: [-50,0], swa: -130, glow: .41 },
  vspLB: { hip: [-12,-76], ln: -12, hd: 9, hF: [18,-34], hB: [51,10], fF: [43,0], fB: [-47,0], swa: -30, glow: .85, gh: .53 },
  vspLBEnd: { hip: [-14,-74], ln: -17, hd: 4, hF: [33,-18], hB: [24,19], fF: [39,0], fB: [-46,0], swa: -66 },
  vspKFDraw: { hip: [-11,-72], ln: 12, hd: -11, hF: [24,9], hB: [-31,8], fF: [31,-33], fB: [-40,0], swa: 22, glow: .37 },
  vspKF: { hip: [18,-73], ln: -5, hd: -8, hF: [29,-16], hB: [-39,26], fF: [100,-49], fB: [-30,-7], swa: -59, glow: .8, gh: .59 },
  vspKFEnd: { hip: [20,-71], ln: 15, hd: -10, hF: [40,-7], hB: [-32,14], fF: [69,-11], fB: [-22,0], swa: -23 },
  vspKUDraw: { hip: [-8,-58], ln: 25, hd: -9, hF: [15,24], hB: [-30,24], fF: [22,-26], fB: [-39,0], swa: 27, glow: .31 },
  vspKU: { hip: [8,-85], ln: -12, hd: -12, hF: [15,-37], hB: [-36,12], fF: [43,-93], fB: [-12,0], kF: -1, swa: -86, glow: .94, gh: .5 },
  vspKUEnd: { hip: [8,-81], ln: 1, hd: -14, hF: [38,-29], hB: [-28,16], fF: [30,-65], fB: [-19,0], swa: -52 },
  vspKBDraw: { hip: [-9,-76], ln: 11, hd: 13, hF: [12,-34], hB: [37,11], fF: [27,0], fB: [-19,-51], turn: .33, swa: -112, glow: .35 },
  vspKB: { hip: [-6,-78], ln: -12, hd: -10, hF: [19,-28], hB: [-26,1], fF: [82,-61], fB: [-26,0], turn: .8, swa: -76, glow: .92, gh: .48 },
  vspKBEnd: { hip: [-8,-77], ln: -1, hd: -4, hF: [32,-18], hB: [-31,15], fF: [48,-37], fB: [-36,0], turn: .37, swa: -42 },
  vspJLDraw: { hip: [-6,-86], ln: -3, hd: 8, hF: [22,1], hB: [-31,-12], fF: [26,-36], fB: [-22,-27], swa: 30, glow: .32 },
  vspJL: { hip: [4,-87], ln: 14, hd: -3, hF: [48,34], hB: [-29,3], fF: [25,-29], fB: [-25,-38], swa: 17, glow: .75, gh: .58 },
  vspJLEnd: { hip: [4,-87], ln: 11, hd: -5, hF: [35,30], hB: [-26,8], fF: [18,-25], fB: [-20,-24], swa: 27 },
  vspJKDraw: { hip: [-6,-86], ln: 19, hd: -11, hF: [14,-25], hB: [-28,-7], fF: [31,-57], fB: [-20,-31], swa: -131, glow: .32 },
  vspJK: { hip: [5,-88], ln: -17, hd: 11, hF: [27,-26], hB: [-35,12], fF: [87,-59], fB: [-30,-30], swa: -87, glow: .83, gh: .46 },
  vspJKEnd: { hip: [8,-86], ln: -11, hd: 4, hF: [30,-11], hB: [-34,15], fF: [53,-36], fB: [-23,-22], swa: -47 },
  vspJHDraw: { hip: [-6,-92], ln: -13, hd: 8, hF: [5,-60], hB: [24,-31], fF: [24,-45], fB: [-31,-27], swa: -137, glow: .52 },
  vspJH: { hip: [8,-91], ln: 36, hd: -11, hF: [47,30], hB: [6,-41], fF: [-8,-27], fB: [-34,-43], swa: 56, glow: 1, gh: .82 },
  vspJHEnd: { hip: [10,-89], ln: 29, hd: -9, hF: [34,42], hB: [-25,-3], fF: [-14,-31], fB: [-28,-28], swa: 106 },
  vspJLDDraw: { hip: [-3,-87], ln: -6, hd: 12, hF: [31,-15], hB: [-28,-5], fF: [28,-29], fB: [-25,-45], swa: -35, glow: .38 },
  vspJLD: { hip: [3,-83], ln: 27, hd: -2, hF: [37,37], hB: [-33,-9], fF: [27,-26], fB: [-27,-36], swa: 88, glow: .79, gh: .59 },
  vspJLDEnd: { hip: [7,-86], ln: 21, hd: -3, hF: [30,30], hB: [-26,2], fF: [23,-38], fB: [-27,-29], swa: 76 },
  vspJHDDraw: { hip: [-4,-88], ln: -18, hd: 4, hF: [12,-59], hB: [26,-49], fF: [19,-42], fB: [-17,-42], swa: -61, glow: .58 },
  vspJHDTuck: { hip: [-2,-90], ln: 7, hd: -11, hF: [31,-44], hB: [21,-34], fF: [28,-44], fB: [-21,-51], swa: -21, glow: .72 },
  vspJHD: { hip: [5,-84], ln: 29, hd: -9, hF: [39,38], hB: [25,42], fF: [15,-5], fB: [-18,-12], swa: 100, glow: 1, gh: .9 },
  vspJHDEnd: { hip: [7,-60], ln: 36, hd: -9, hF: [35,36], hB: [12,32], fF: [30,0], fB: [-26,0], swa: 111, glow: .27 },
  vspJKDDraw: { hip: [-7,-88], ln: 9, hd: -8, hF: [21,-41], hB: [-37,11], fF: [24,-52], fB: [-28,-28], swa: -50, glow: .47 },
  vspJKD: { hip: [0,-85], ln: -20, hd: 14, hF: [-4,-42], hB: [-42,16], fF: [62,-27], fB: [-23,-39], swa: -102, glow: .96, gh: .68 },
  vspJKDEnd: { hip: [-6,-83], ln: -10, hd: 14, hF: [13,-24], hB: [-35,21], fF: [36,-30], fB: [-25,-27], swa: -53 },
}));

const VSP_LF_BOX = [21,-120,117,29];
const VSP_LU_BOX = [29,-175,74,86];
const VSP_LD_BOX = [27,-61,100,43];
const VSP_LB_BOX = [22,-142,110,57];
const VSP_KF_BOX = [12,-101,129,56];
const VSP_KU_BOX = [25,-143,90,86];
const VSP_KB_BOX = [20,-114,115,69];
const VSP_JL_BOX = [25,-108,84,44];
const VSP_JK_BOX = [27,-93,102,53];
const VSP_JH_BOX = [26,-140,94,163];
const VSP_JLD_BOX = [46,-89,35,125];
const VSP_JHD_BOX = [29,-118,63,180];
const VSP_JKD_BOX = [32,-77,93,96];

Object.assign(MOVES.vesper, {
  LF: {
    name: 'Prega à Frente', s: 7, a: 4, r: 15,
    anim: [[0,'ready'],[4,'vspLFDraw','o'],[7,'vspLF','snap'],[10,{ p:'vspLF', glow:.41, gh:.18 }],[15,'vspLFEnd','o'],[26,'ready','sine']],
    vel: [[0,0],[3,180],[6,330],[10,195],[13,0]],
    hits: [{ f:7, n:4, box:VSP_LF_BOX, dmg:36, stun:21, bstun:11, kb:[225,0], stop:5, fx:'vspStitch', sfx:'vspNeedle' }],
    script: vspFormFx('vspThread','prong',VSP_LF_BOX,3,7,4),
    cw: [7,19],
  },
  LU: {
    name: 'Ponto Ascendente', s: 7, a: 4, r: 16,
    anim: [[0,'ready'],[4,'vspLUDraw','o'],[7,'vspLU','snap'],[11,'vspLUEnd','o'],[16,{ p:'vspLUEnd', swa:-88 }],[27,'ready','sine']],
    vel: [[0,0],[4,115],[7,135],[10,0]],
    hits: [{ f:7, n:4, box:VSP_LU_BOX, dmg:35, stun:23, bstun:11, kb:[65,-545], akb:[65,-580], stop:5, fx:'vspStitch', sfx:'vspWeave' }],
    script: vspFormFx('vspThread','diagonal',VSP_LU_BOX,3,7,4,-1.05),
    cw: [7,20],
  },
  LD: {
    name: 'Fio no Rodapé', s: 6, a: 4, r: 14,
    anim: [[0,'ready'],[3,'vspLDDraw','o'],[6,'vspLD','snap'],[10,{ p:'vspLD', glow:.34, gh:.16 }],[15,'vspLDEnd','o'],[24,'ready','sine']],
    vel: [[0,0],[3,135],[6,95],[9,0]],
    hits: [{ f:6, n:4, box:VSP_LD_BOX, dmg:33, stun:20, bstun:11, kb:[162,0], stop:5, h:'low', fx:'vspStitch', sfx:'vspNeedle' }],
    script: vspFormFx('vspThread','crease',VSP_LD_BOX,3,6,4),
    cw: [6,18],
  },
  LB: {
    name: 'Laçada de Retorno', s: 7, a: 4, r: 16,
    anim: [[0,'ready'],[4,'vspLBDraw','o'],[7,'vspLB','snap'],[11,{ p:'vspLB', glow:.4, gh:.15 }],[16,'vspLBEnd','o'],[27,'ready','sine']],
    vel: [[0,0],[3,-90],[6,-125],[9,-30],[11,0]],
    hits: [{ f:7, n:4, box:VSP_LB_BOX, dmg:34, stun:22, bstun:11, kb:[-148,0], stop:5, fx:'vspFold', sfx:'vspWeave' }],
    script: vspFormFx('vspThread','arc',VSP_LB_BOX,3,7,4,-.26),
    cw: [7,20],
  },
  KF: {
    name: 'Passo Comprimido', s: 9, a: 5, r: 19,
    anim: [[0,'ready'],[4,'vspKFDraw','o'],[9,'vspKF','snap'],[13,{ p:'vspKF', glow:.37, gh:.2 }],[19,'vspKFEnd','o'],[33,'ready','sine']],
    vel: [[0,0],[3,155],[7,440],[10,470],[14,150],[17,0]],
    hits: [{ f:9, n:5, box:VSP_KF_BOX, dmg:52, stun:25, bstun:14, kb:[440,0], stop:7, fx:'vspStone', sfx:'vspWeight' }],
    script: vspFormFx('vspPlane','slab',VSP_KF_BOX,4,9,5,-.1),
    cw: [9,26],
  },
  KU: {
    name: 'Escada Invertida', s: 9, a: 5, r: 20,
    anim: [[0,'ready'],[5,'vspKUDraw','o'],[9,'vspKU','snap'],[13,{ p:'vspKU', glow:.49, gh:.18 }],[20,'vspKUEnd','o'],[34,'ready','sine']],
    vel: [[0,0],[4,170],[8,150],[12,0]],
    hits: [{ f:9, n:5, box:VSP_KU_BOX, dmg:50, stun:28, bstun:14, kb:[90,-690], akb:[82,-680], stop:7, fx:'vspStone', sfx:'vspWeight' }],
    script: vspFormFx('vspPlane','pillar',VSP_KU_BOX,4,9,5,-1.28),
    jc: true, cw: [9,25],
  },
  KB: {
    name: 'Calcanhar pelo Avesso', s: 9, a: 5, r: 19,
    anim: [[0,'ready'],[5,'vspKBDraw','o'],[9,'vspKB','snap'],[13,{ p:'vspKB', glow:.38, gh:.14 }],[20,'vspKBEnd','o'],[33,'ready','sine']],
    vel: [[0,0],[4,110],[7,130],[10,45],[13,0]],
    hits: [{ f:9, n:5, box:VSP_KB_BOX, dmg:49, stun:24, bstun:14, kb:[-195,0], akb:[-150,-365], stop:6, fx:'vspFold', sfx:'vspWeight' }],
    script: vspFormFx('vspPlane','arc',VSP_KB_BOX,4,9,5,-.14),
    cw: [9,24],
  },
  JL: {
    name: 'Agulha sem Peso', s: 5, a: 4, r: 12, air: true, landLag: 5,
    anim: [[0,'vspApex'],[3,'vspJLDraw','o'],[5,'vspJL','snap'],[9,{ p:'vspJL', glow:.31, gh:.11 }],[13,'vspJLEnd','o'],[21,'vspFall','sine']],
    hits: [{ f:5, n:4, box:VSP_JL_BOX, dmg:34, stun:19, bstun:10, kb:[155,-185], akb:[125,-310], stop:5, h:'high', fx:'vspStitch', sfx:'vspNeedle' }],
    script: vspFormFx('vspThread','needle',VSP_JL_BOX,2,5,4,.2),
    cw: [5,17],
  },
  JK: {
    name: 'Degrau de Ar', s: 8, a: 5, r: 15, air: true, landLag: 7,
    anim: [[0,'vspApex'],[4,'vspJKDraw','o'],[8,'vspJK','snap'],[13,{ p:'vspJK', glow:.41, gh:.14 }],[19,'vspJKEnd','o'],[28,'vspFall','sine']],
    impulse: [[6,-100,335]],
    hits: [{ f:8, n:5, box:VSP_JK_BOX, dmg:49, stun:22, bstun:12, kb:[290,0], akb:[280,-295], stop:6, h:'high', fx:'vspStone', sfx:'vspWeight' }],
    script: vspFormFx('vspPlane','slab',VSP_JK_BOX,4,8,5,.17),
    cw: [8,20],
  },
  JH: {
    name: 'Corte do Horizonte', s: 11, a: 6, r: 18, air: true, landLag: 10,
    anim: [[0,'vspApex'],[6,'vspJHDraw','o'],[11,'vspJH','snap'],[16,{ p:'vspJH', glow:.48, gh:.27 }],[22,'vspJHEnd','o'],[35,'vspFall','sine']],
    hits: [{ f:11, n:6, box:VSP_JH_BOX, dmg:68, stun:26, bstun:15, kb:[285,-265], akb:[275,580], stop:8, h:'high', fx:'vspCut', sfx:'vspTear', vspSew:true }],
    script: vspFormFx('vspPlane','diagonal',VSP_JH_BOX,5,11,6,1.02),
    cw: [11,27],
  },
  JLD: {
    name: 'Pesponto Cadente', s: 7, a: 5, r: 12, air: true, landLag: 6,
    anim: [[0,'vspFall'],[4,'vspJLDDraw','o'],[7,'vspJLD','snap'],[12,{ p:'vspJLD', glow:.39, gh:.16 }],[17,'vspJLDEnd','o'],[24,'vspFall','sine']],
    hits: [{ f:7, n:5, box:VSP_JLD_BOX, dmg:36, stun:20, bstun:10, kb:[137,0], akb:[110,350], stop:5, h:'high', fx:'vspStitch', sfx:'vspNeedle' }],
    script: vspFormFx('vspThread','needle',VSP_JLD_BOX,3,7,5,Math.PI/2),
    cw: [7,18],
  },
  JHD: {
    name: 'Rasgo até o Chão', s: 14, a: 22, r: 16, air: true, landEnds: true, landLag: 15,
    anim: [[0,'vspFall'],[6,'vspJHDDraw','o'],[11,'vspJHDTuck','o'],[14,'vspJHD','snap'],[32,{ p:'vspJHD', glow:.59, gh:.29 }],[42,'vspJHDEnd','o'],[52,'vspFall','sine']],
    impulse: [[14,990,90]],
    hits: [{ f:14, n:22, box:VSP_JHD_BOX, dmg:72, stun:26, bstun:15, kb:[195,-250], akb:[155,820], gb:true, stop:9, chip:3, h:'high', fx:'vspCut', sfx:'vspTear', vspSew:true }],
    script: vspFormFx('vspPlane','pillar',VSP_JHD_BOX,7,14,22,Math.PI/2),
    cw: [14,30],
  },
  JKD: {
    name: 'Passo pelo Avesso', s: 9, a: 12, r: 14, air: true, landEnds: true, landLag: 10,
    anim: [[0,'vspFall'],[5,'vspJKDDraw','o'],[9,'vspJKD','snap'],[18,{ p:'vspJKD', glow:.5, gh:.19 }],[24,'vspJKDEnd','o'],[35,'vspFall','sine']],
    impulse: [[9,740,360]], hitBounce: [275,695],
    hits: [{ f:9, n:12, box:VSP_JKD_BOX, dmg:49, stun:23, bstun:13, kb:[255,0], akb:[205,480], stop:6, h:'high', fx:'vspSpace', sfx:'vspWeight' }],
    script: vspFormFx('vspPlane','diagonal',VSP_JKD_BOX,4,9,12,.78),
  },
});
