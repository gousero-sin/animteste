// Lentera, o Mestre das Sombras (id lentera, prefixo ltr) · Fenômenos · motor 5.0 (MoveGo).
// Um contador de histórias magro, de costas curvadas, que segura no alto uma figura de couro vazado e luta com a sombra
// que a lamparina faz dela. A rig usa a "baqueta" da mão de trás (canais bl e ba da pose: comprimento e ângulo a partir
// da mão de trás) como a vareta de chifre do boneco: a ponta da vareta é o meio do boneco, e os golpes do boneco saem
// da mesma pose que o desenha.
'use strict';

const LTR_COLORS = {
  ink: '#0D0F1A', indigo: '#1E2440', indigoLit: '#343f6b', indigoDeep: '#13172b',
  saffron: '#C9762B', saffronDeep: '#7f4417', hide: '#E3A95C', hideDeep: '#9c5d24', flame: '#FFD98A',
  brass: '#c79a3f', brassDeep: '#6f4e1c', horn: '#e9dcb8', hornDeep: '#8b7748',
  skin: '#a9683f', skinLit: '#d0905c', skinDeep: '#6d3d24', cloth: '#efe3c6', pale: '#bfe0ff',
};

// a pose inteira de uma vez: bacia, inclinação, cabeça, mãos (do ombro), pés (do chão), vareta (comprimento e ângulo)
function ltrPose(hip, ln, hd, hF, hB, fF, fB, bl = 44, ba = -98, more = {}) {
  return { hip, ln, hd, hF, hB, fF, fB, bl, ba, turn: 0, rot: 0, sq: 1, gh: 0, glow: 0, aux: 0, nk: 0, ...more };
}

const LTR_DEF = {
  id: 'lentera', name: 'Lentera, o Mestre das Sombras', short: 'LENTERA', glyph: '幕', engine: 5,
  desc: 'O golpe dele acerta onde a sombra cai. Mova a lamparina com os especiais para mudar o lugar e o tamanho da sombra. O rival apaga a chama batendo nela, ou fica no meio e tapa a luz.',
  stats: {
    hp: 960, weight: 0.94, walkF: 225, walkB: 200, run: 520,
    dashV: 880, dashF: 16, dashInv: [2, 8], bdashV: 800, bdashF: 17, bdashInv: [1, 8],
    jumpV: 1310, jump2V: 1050, jumpX: 280, jumpPre: 4, maxJumps: 2,
    airAccel: 2000, airMax: 360, gravity: 3400, fallMax: 1650,
    airDashes: 1, airDashV: 800, airDashF: 13, wallJumpX: 570,
  },
  rig: { scale: 1.03, lw: 12, tw: 19, hr: 20, ua: 35, fa: 35, th: 47, sh: 48, torso: 57, weapon: 'bachi' },
  look: { accent: LTR_COLORS.saffron, ghost: '#e3a95c', tint: LTR_COLORS.indigo, glowRGB: '255,217,138', smear: 0.4, smearRGB: '227,169,92' },
  poses: {
    ready:     ltrPose([-7,-83], 13,-4,[41,17],[-37,-22],[30,0],[-30,0],46,-101),
    guard:     ltrPose([-13,-74],-5,9,[40,-12],[26,4],[33,0],[-40,0],40,-86),
    run:       ltrPose([10,-78], 31,-15,[28,12],[-47,-10],[33,0],[-38,-10],46,-152),
    ltrHeel:   ltrPose([ 0,-82], 13,-5,[40,19],[-36,-23],[40,-1],[-41,0],46,-103),
    ltrPass:   ltrPose([ 1,-85], 11,-3,[42,14],[-38,-20],[11,-15],[-15,0],46,-97),
    ltrBall:   ltrPose([-2,-81],  9, 0,[44,10],[-36,-24],[31,0],[-40,-6],46,-104),
    ltrRunA:   ltrPose([ 8,-78], 30,-14,[34,-6],[-48,-6],[50,-4],[-46,-24],46,-160),
    ltrRunB:   ltrPose([12,-76], 36,-18,[-18,28],[-45,-14],[-29,-7],[36,-28],46,-150),
    ltrBrake:  ltrPose([-14,-67],-15,10,[42,2],[-30,-34],[55,0],[-28,0],48,-70),
    ltrLoad:   ltrPose([-9,-60], 27,-10,[28,22],[-41,3],[29,0],[-35,0],44,-128),
    ltrRise:   ltrPose([ 3,-91], -5,-10,[24,-32],[-19,-50],[24,-40],[-27,-11],48,-86),
    ltrApex:   ltrPose([ 0,-88],  6, 0,[41,-20],[-34,-44],[33,-39],[-29,-36],48,-92,{turn:0.12}),
    ltrFall:   ltrPose([-2,-84], 16,-2,[36,6],[-24,-54],[24,-8],[-25,-17],50,-84),
    // o segundo pulo: ele sobe pendurado no próprio boneco, como se a figura o erguesse pelas varetas
    ltrLift:   ltrPose([ 0,-92],-10,-13,[22,34],[14,-62],[17,-22],[-15,-33],52,-88),
    ltrLand:   ltrPose([ 7,-57], 30,-9,[39,20],[-40,-10],[38,0],[-32,0],46,-120,{sq:0.92}),
    ltrDash:   ltrPose([24,-69], 38,-19,[35,-4],[-50,-4],[59,-4],[-41,-12],46,-170,{gh:0.45}),
    ltrSkip:   ltrPose([-17,-85],-17,11,[46,-14],[-24,-40],[18,-23],[-39,-5],48,-76,{gh:0.3}),
    ltrWall:   ltrPose([-13,-76],-9,8,[36,-6],[-40,-32],[19,-30],[-42,-9],44,-96),
    ltrAlert:  ltrPose([-6,-74], 19,-10,[34,-20],[-30,-30],[37,0],[-37,0],48,-78),
    // conversando com o boneco: a figura desce diante do rosto e ele inclina a cabeça para ouvir
    ltrWhisper:ltrPose([-5,-82],  9, 9,[24,10],[34,-24],[28,0],[-30,0],38,-62),
    ltrShow:   ltrPose([ 2,-86], -7,-9,[44,-16],[28,-58],[31,0],[-29,0],54,-70),
    ltrBow:    ltrPose([-9,-74], 58,20,[24,34],[-36,-12],[25,0],[-30,0],44,-130),
    ltrBlow:   ltrPose([ 6,-78], 24,-8,[45,-26],[-34,14],[36,0],[-36,0],40,-140),
    ltrSit:    ltrPose([-8,-46],  8,14,[32,26],[12,-20],[30,0],[-38,0],44,-66),
    ltrHiHurt: ltrPose([-11,-80],-22,-22,[28,16],[-44,-14],[36,0],[-41,0],44,-142),
    ltrMidHurt:ltrPose([-14,-65], 33,20,[6,32],[-28,14],[34,0],[-40,0],44,-160),
    ltrLowHurt:ltrPose([-8,-61], 24,-8,[33,20],[-40,8],[17,-25],[-38,0],44,-128),
    ltrDropped:ltrPose([-12,-24],-50,-25,[30,25],[-42,10],[54,-10],[-44,-1],40,-178,{rot:-31}),
    ltrVeil:   ltrPose([-13,-73],-8,6,[43,-10],[32,6],[38,0],[-38,0],34,-94),
    ltrVeilLow:ltrPose([-9,-52], 19,-6,[31,22],[24,2],[38,0],[-37,0],34,-88),
  },
  anims: {
    idle: { k: [[0,'ready'],[24,{p:'ready',hF:[39,14],hB:[-36,-26],hd:-7,ba:-95},'sine'],[44,{p:'ready',hF:[42,20],hd:-2,ba:-108},'sine'],[66,'ready','sine']], len:66, loop:true, blend:7 },
    walk: { k: [[0,'ltrHeel'],[7,'ltrPass','sine'],[14,'ltrBall','sine'],[21,{p:'ltrPass',hd:-6,hF:[42,18],ba:-106},'sine'],[28,'ltrHeel','sine']], len:28, loop:true, blend:6 },
    run: { k: [[0,'ltrRunA'],[4,{p:'run',fF:[20,-14],fB:[-51,-21]},'o'],[9,'ltrRunB','sine'],[13,{p:'run',ln:26,fF:[-40,-18],fB:[48,-7]},'sine'],[18,'ltrRunA','sine']], len:18, loop:true, blend:4 },
    brake: { k: [[0,'run'],[4,'ltrBrake','o'],[9,'ltrBall','sine'],[16,'ready','sine']], blend:3 },
    prejump: { k: [[0,'ready'],[4,'ltrLoad','o']], blend:2 },
    jump: { k: [[0,'ltrLoad'],[8,'ltrRise','sine'],[17,'ltrApex','sine'],[33,'ltrFall','sine']], blend:2 },
    jumpB: { k: [[0,'ltrLoad'],[8,{p:'ltrRise',ln:-20,hF:[34,-16]},'sine'],[17,'ltrApex','sine'],[32,'ltrFall','sine']], blend:2 },
    jump2: { k: [[0,'ltrApex'],[4,'ltrLift','snap'],[12,{p:'ltrLift',fF:[24,-30],fB:[-6,-20],ba:-72},'sine'],[21,'ltrApex','sine'],[32,'ltrFall','sine']], blend:2 },
    jump2b: { k: [[0,'ltrApex'],[4,{p:'ltrLift',ln:-20,hF:[32,14]},'snap'],[12,{p:'ltrLift',ln:-16,fF:[8,-34],fB:[-24,-16],ba:-104},'sine'],[21,'ltrApex','sine'],[32,'ltrFall','sine']], blend:2 },
    fall: { k: [[0,'ltrApex'],[9,'ltrFall','sine'],[22,{p:'ltrFall',hB:[-28,-52],hF:[38,0]},'sine']], blend:4 },
    land: { k: [[0,'ltrFall'],[3,'ltrLand','o'],[7,{p:'ltrLand',sq:1},'sine'],[14,'ready','sine']], blend:2 },
    dash: { k: [[0,'ltrLoad'],[4,'ltrDash','snap'],[10,'ltrRunA','o'],[16,'ready','sine']], blend:2 },
    backdash: { k: [[0,'ready'],[5,'ltrSkip','snap'],[11,'ltrBrake','sine'],[17,'ready','sine']], blend:2 },
    airdash: { k: [[0,'ltrApex'],[4,{p:'ltrDash',fF:[22,-23],fB:[-52,-28]},'snap'],[12,'ltrFall','sine']], blend:2 },
    airdashB: { k: [[0,'ltrFall'],[4,{p:'ltrSkip',fB:[-40,-27],gh:0.5},'snap'],[13,'ltrFall','sine']], blend:2 },
    wallSlide: { k: [[0,'ltrFall'],[6,'ltrWall','sine'],[26,{p:'ltrWall',hd:14},'sine']], blend:3 },
    wallJump: { k: [[0,'ltrWall'],[8,'ltrRise','sine'],[15,'ltrApex','o'],[28,'ltrFall','sine']], blend:2 },
    block: { k: [[0,'guard'],[4,'ltrVeil','o'],[14,{p:'ltrVeil',ln:-4,ba:-90},'sine']], blend:3 },
    blockLow: { k: [[0,'guard'],[5,'ltrVeilLow','o']], blend:3 },
    blockHit: { k: [[0,'ltrVeil'],[2,{p:'ltrVeil',hip:[-20,-66],ln:-17,ba:-112},'snap'],[12,'guard','sine']], blend:2, hold:4 },
    parry: { k: [[0,'guard'],[3,{p:'ltrShow',hF:[30,4],hB:[40,-30]},'snap'],[11,'guard','sine']], blend:2 },
    hitHigh: { k: [[0,'ready'],[3,'ltrHiHurt','snap'],[9,{p:'ltrHiHurt',hd:-15},'o'],[18,'ready','sine']], blend:2, hold:9 },
    hitMid: { k: [[0,'ready'],[3,'ltrMidHurt','snap'],[10,'ltrMidHurt','o'],[19,'ready','sine']], blend:2, hold:9 },
    hitLow: { k: [[0,'ready'],[3,'ltrLowHurt','snap'],[9,'ltrLowHurt','o'],[18,'ready','sine']], blend:2, hold:9 },
    ko: { k: [[0,'ltrHiHurt'],[7,'ltrMidHurt','o'],[18,'ltrDropped','sine']], blend:2 },
    koDown: { k: [[0,'ltrDropped'],[14,{p:'ltrDropped',ln:-62,hF:[37,23]},'sine']], blend:3 },
    // a entrada: sentado atrás da tela, ergue a figura contra a luz, ela faz a reverência antes dele
    intro: { k: [[0,'ltrSit'],[22,{p:'ltrSit',hB:[20,-38],ba:-80},'sine'],[40,{p:'ltrSit',hB:[34,-50],bl:54,ba:-52},'sine'],[54,{p:'ltrSit',hB:[34,-44],bl:54,ba:-24},'sine'],[70,{p:'ltrSit',hB:[30,-52],bl:54,ba:-66},'sine'],[92,'ltrShow','sine'],[112,'ltrBow','sine'],[126,'ltrBow'],[146,'ready','sine']], blend:2 },
    // a vitória: o boneco agradece à plateia, ele cochicha com o couro e os dois se curvam juntos
    victory: { k: [[0,'ready'],[18,'ltrShow','o'],[34,{p:'ltrShow',ba:-28},'sine'],[50,'ltrShow','sine'],[74,'ltrWhisper','sine'],[92,{p:'ltrWhisper',hd:14,ba:-48},'sine'],[108,'ltrWhisper','sine'],[130,'ltrBow','sine'],[150,'ltrBow'],[172,'ltrShow','sine'],[186,'ltrShow']], blend:4 },
    timeLose: { k: [[0,'ready'],[18,'ltrWhisper','sine'],[44,{p:'ltrBow',hd:26},'sine']], blend:6 },
    'fid.ltrTalk': { k: [[0,'ready'],[14,'ltrWhisper','sine'],[24,{p:'ltrWhisper',ba:-40,hd:15},'sine'],[34,{p:'ltrWhisper',ba:-74},'sine'],[50,'ready','sine']], blend:5 },
    'fid.ltrWick': { k: [[0,'ready'],[13,{p:'ready',hF:[-8,-30],hd:-22,ln:6},'o'],[26,{p:'ready',hF:[-2,-36],hd:-24,ln:5},'sine'],[42,'ready','sine']], blend:4 },
  },
};

Object.assign(GENERIC_ANIMS, {
  ltrShade: { k: [[0,'hit'],[6,{p:'hit',ln:-24,hd:-20,hB:[-30,-14]},'snap'],[24,{p:'hit',ln:10,hd:12},'sine']], blend:2, hold:12 },
  ltrFold: { k: [[0,'hitFwd'],[6,{p:'hitFwd',ln:44,hF:[10,30]},'snap'],[24,'hit','sine']], blend:2, hold:9 },
  ltrTossed: { k: [[0,'flyBack'],[9,{p:'flyBack',rot:-28,hF:[24,-26],hB:[-34,10]},'snap'],[26,{p:'flyBack',rot:-70},'sine']], blend:2 },
});
