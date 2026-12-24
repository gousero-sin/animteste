// Vésper — dobras de espaço, os dois pontos de armação e o supremo.
'use strict';

Object.assign(VSP_DEF.poses, vspPoses({
  vspSpBobbin: { hip: [-7,-72], ln: 14, hd: 12, hF: [12,16], hB: [15,33], fF: [28,0], fB: [-34,0], swa: -78 },
  vspSpSight: { hip: [-6,-75], ln: -7, hd: 3, hF: [20,-25], hB: [2,14], fF: [35,0], fB: [-34,0], swa: 13 },
  vspSpCast: { hip: [8,-72], ln: 22, hd: -8, hF: [57,-9], hB: [-25,24], fF: [42,0], fB: [-34,0], swa: -4, glow: .55 },
  vspSpTuck: { hip: [-6,-56], ln: 29, hd: -3, hF: [14,42], hB: [-17,-8], fF: [34,0], fB: [-42,0], swa: 54 },
  vspSpShoulder: { hip: [13,-57], ln: 42, hd: -22, hF: [25,24], hB: [-39,-6], fF: [52,0], fB: [-42,-6], swa: 33 },
  vspSpRise: { hip: [5,-78], ln: -7, hd: -19, hF: [41,-40], hB: [-19,34], fF: [37,0], fB: [-29,-8], swa: -60, glow: .55 },
  vspSpBaste: { hip: [4,-44], ln: 44, hd: -15, hF: [39,43], hB: [4,30], fF: [44,0], fB: [-39,0], swa: 31 },
  vspSpLoop: { hip: [6,-51], ln: 20, hd: -4, hF: [48,23], hB: [-10,-19], fF: [47,0], fB: [-35,0], swa: -41, glow: .65 },
  vspSpRoof: { hip: [-1,-80], ln: -17, hd: -24, hF: [31,-51], hB: [-34,-38], fF: [26,0], fB: [-32,0], swa: -79, glow: .8 },
  vspSpHeel: { hip: [-13,-66], ln: -18, hd: 14, hF: [10,-10], hB: [-32,23], fF: [23,-5], fB: [-48,0], swa: -28 },
  vspSpPress: { hip: [-6,-58], ln: 18, hd: 9, hF: [42,36], hB: [-20,1], fF: [39,0], fB: [-42,0], swa: 48, glow: .65 },
  vspSpHem: { hip: [-6,-42], ln: 38, hd: 6, hF: [20,47], hB: [-20,30], fF: [37,0], fB: [-42,0], swa: 74 },
  vspSpRip: { hip: [10,-45], ln: 42, hd: -18, hF: [48,35], hB: [-30,11], fF: [51,0], fB: [-43,0], swa: 17, glow: .62 },
  vspSpMirror: { hip: [-9,-70], ln: -8, hd: 6, hF: [32,-21], hB: [22,27], fF: [34,0], fB: [-34,0], swa: -90 },
  vspSpEdge: { hip: [7,-69], ln: 24, hd: -5, hF: [50,11], hB: [-29,-8], fF: [40,0], fB: [-32,0], swa: -20, glow: .6 },
  vspSpAirWind: { hip: [-5,-78], ln: -15, hd: 14, hF: [16,-22], hB: [-33,7], fF: [29,-35], fB: [-35,-22], swa: -14 },
  vspSpAirCast: { hip: [4,-76], ln: 24, hd: 2, hF: [54,1], hB: [-29,-14], fF: [34,-34], fB: [-48,-21], swa: 21, glow: .55 },
  vspSpDrop: { hip: [4,-71], ln: 42, hd: 14, hF: [21,48], hB: [-22,-12], fF: [30,-50], fB: [-29,-37], swa: 78, glow: .6 },
  vspSpWalkA: { hip: [-2,-76], ln: 8, hd: 10, hF: [26,9], hB: [-17,32], fF: [31,0], fB: [-29,-9], swa: -34 },
  vspSpWalkB: { hip: [2,-72], ln: 11, hd: 7, hF: [19,6], hB: [-7,27], fF: [-24,-7], fB: [31,0], swa: -26 },
  vspSpDraw: { hip: [-12,-68], ln: -21, hd: 10, hF: [28,0], hB: [-36,19], fF: [36,0], fB: [-44,0], swa: 6, glow: .8 },
}));

const VSP_SP_SHOULDER = [14,-89,116,73], VSP_SP_RISE = [33,-192,113,157];
const VSP_SP_LOOP = [11,-53,130,51], VSP_SP_WEIGHT = [24,-137,173,106];
const VSP_SP_ROOF = [-25,-260,119,207];
const VSP_SP_FLOOR1 = [12,-44,96,42], VSP_SP_FLOOR2 = [12,-44,190,42];
const VSP_SP_MIRROR = [20,-205,65,185], VSP_SP_EDGE = [14,-155,115,92];
const VSP_SP_EYE = [16,-164,128,112];
const VSP_SP_DAMAGE = { floor: 77, hem: 59, bias: 54, seal: 54 };
const VSP_CINE_DAMAGE = [12, 32, 38, 42, 160];

// A mesma caixa alimenta o contato e as duas fases do desenho. As projeções só
// desenham a saída durante o preparo; ao soltar, o desenho acompanha o projétil real.
function vspSpTell(event, shape, box, from, active, duration, angle = 0) {
  const tell = vspFormFx(event, shape, box, from, active, duration, angle);
  if (duration) return tell;
  return (M, F, O, f) => { if (f === from) tell(M, F, O, f); };
}
const VSP_SP_TELLS = {
  SN: vspSpTell('vspThread','needle',[28,-131,76,14],3,15,0),
  SF: vspSpTell('vspPlane','shoulder',VSP_SP_SHOULDER,4,14,4),
  SF2: vspSpTell('vspThread','rise',VSP_SP_RISE,16,23,4,-.85),
  SD: vspSpTell('vspThread','up',VSP_SP_LOOP,3,14,5),
  SU: vspSpTell('vspPlane','roof',VSP_SP_ROOF,3,11,5),
  SB: vspSpTell('vspPlane','down',VSP_SP_WEIGHT,4,16,5),
  HD: vspSpTell('vspPlane','floor',VSP_SP_FLOOR1,4,18,3),
  HD2: vspSpTell('vspPlane','floor',VSP_SP_FLOOR2,15,21,4),
  HB: vspSpTell('vspPlane','mirror',VSP_SP_MIRROR,2,6,10),
  HB2: vspSpTell('vspThread','edge',VSP_SP_EDGE,11,16,4,-.45),
  JS: vspSpTell('vspThread','oblique',[43,-136,34,18],3,13,0,.66),
  JSD: vspSpTell('vspPlane','seal',[34,-113,30,30],4,16,0),
  X: vspSpTell('vspThread','eye',VSP_SP_EYE,2,15,5),
};

Object.assign(MOVES.vesper, {
  SN: {
    name: 'Bainha no Ar', desc: 'Fecha uma bainha na altura do peito. A lâmina corre em linha reta e perde a ponta quando o fio acaba.',
    s: 15, a: 2, r: 24, special: true, proj: [[15,'vspHem']], script: VSP_SP_TELLS.SN,
    displayDamage: VSP_SP_DAMAGE.hem,
    anim: [[0,'ready'],[6,'vspSpBobbin','o'],[12,'vspSpSight','sine'],[15,'vspSpCast','snap'],[20,{p:'vspSpCast',swa:4}],[31,'vspSpBobbin','o'],[41,'ready','sine']],
  },
  SF: {
    name: 'Quina de Lugar Nenhum', desc: 'Comprime o espaço sob o ombro para entrar por baixo. Quando o vinco muda de direção, a agulha sobe pela quina.',
    s: 14, a: 13, r: 19, special: true, multi: true, cancel: ['X'], cw: [23,33],
    anim: [[0,'ready'],[6,'vspSpTuck','o'],[14,'vspSpShoulder','snap'],[18,{p:'vspSpShoulder',swa:53}],[23,'vspSpRise','snap'],[29,{p:'vspSpRise',ln:-11},'o'],[37,'vspSpSight','sine'],[46,'ready','sine']],
    vel: [[0,0],[7,0],[12,420],[17,510],[21,200],[25,0]],
    hits: [
      { f:14,n:4,box:VSP_SP_SHOULDER,dmg:27,stun:22,kb:[95,0],akb:[65,-145],stop:4,h:'low',fx:'vspFold',sfx:'vspWeight' },
      { f:23,n:4,box:VSP_SP_RISE,dmg:47,stun:25,kb:[265,-445],akb:[235,-405],stop:7,h:'mid',fx:'vspCut',sfx:'vspNeedle' },
    ],
    script(M,F,O,f) { VSP_SP_TELLS.SF(M,F,O,f); VSP_SP_TELLS.SF2(M,F,O,f); },
  },
  SD: {
    name: 'Ponto Suspenso', desc: 'Passa a agulha junto ao piso e levanta um laço baixo. Arma Subida para o próximo pesado mesmo quando o laço erra.',
    s:14,a:5,r:19,special:true,cancel:['H','HF','X'],cw:[16,24],
    anim:[[0,'ready'],[6,'vspSpHem','o'],[11,'vspSpBaste','sine'],[14,'vspSpLoop','snap'],[19,{p:'vspSpLoop',swa:-60}],[28,'vspSpBobbin','o'],[38,'ready','sine']],
    hits:[{ f:14,n:5,box:VSP_SP_LOOP,dmg:42,stun:22,bstun:12,kb:[115,0],stop:5,h:'low',fx:'vspStitch',sfx:'vspWeave' }],
    script(M,F,O,f) { VSP_SP_TELLS.SD(M,F,O,f); if (f === 14) vspArm(M,F,'up'); },
  },
  SU: {
    name:'Teto Aberto', desc:'Separa o teto com as duas mãos. As bordas passam acima do capuz e lançam quem salta por cima da agulha.',
    s:11,a:5,r:21,special:true,cancel:['X'],
    anim:[[0,'ready'],[5,'vspSpTuck','o'],[8,{p:'vspSpTuck',hB:[17,13]}],[11,'vspSpRoof','snap'],[17,{p:'vspSpRoof',swa:-111},'o'],[26,'vspSpSight','sine'],[37,'ready','sine']],
    hits:[{ f:11,n:5,box:VSP_SP_ROOF,dmg:62,stun:27,kb:[85,-640],akb:[75,-610],stop:7,h:'mid',fx:'vspSpace',sfx:'vspTear' }],
    script:VSP_SP_TELLS.SU,
  },
  SB: {
    name:'Ponto de Chumbo', desc:'Recolhe o espaço atrás do calcanhar, recua e fecha uma faixa pesada à frente. Arma Queda ao fechar a faixa.',
    s:16,a:5,r:23,special:true,cancel:['X'],
    anim:[[0,'ready'],[6,'vspSpBobbin','o'],[12,'vspSpHeel','sine'],[16,'vspSpPress','snap'],[22,{p:'vspSpPress',swa:59}],[32,'vspSpHeel','o'],[44,'ready','sine']],
    vel:[[0,0],[4,0],[7,-295],[12,-240],[15,0]],
    hits:[{ f:16,n:5,box:VSP_SP_WEIGHT,dmg:45,stun:20,bstun:14,kb:[320,0],stop:7,h:'mid',fx:'vspFold',sfx:'vspWeight' }],
    script(M,F,O,f) { VSP_SP_TELLS.SB(M,F,O,f); if (f === 16) vspArm(M,F,'down'); },
  },
  HD: {
    name:'Chão ao Meio', desc:'Ajoelha, fisga a orla do piso e rasga uma faixa em duas etapas. A ponta mais distante alcança tarde e derruba uma vez.',
    s:18,a:7,r:21,cancel:['X'],displayDamage:VSP_SP_DAMAGE.floor,
    anim:[[0,'ready'],[7,'vspSpHem','o'],[14,'vspSpBaste','sine'],[18,'vspSpRip','snap'],[21,{p:'vspSpRip',hB:[-42,6],swa:3},'snap'],[29,'vspSpLoop','o'],[46,'ready','sine']],
    hits:[VSP_SP_FLOOR1,VSP_SP_FLOOR2].map((box,i) => ({
      f:i ? 21 : 18,n:i ? 4 : 3,box,dmg:VSP_SP_DAMAGE.floor,stun:28,bstun:15,kb:[240,-320],akb:[210,-270],kd:true,stop:8,h:'low',fx:'vspStone',sfx:'vspWeight',
    })),
    script(M,F,O,f) {
      VSP_SP_TELLS.HD(M,F,O,f); VSP_SP_TELLS.HD2(M,F,O,f);
      // Os dois comprimentos pertencem à mesma faixa; quem já foi alcançado
      // pela base não recebe o fecho outra vez, inclusive na guarda e na parede.
      if (f === 21 && (F.hitMask & 1)) F.hitMask |= 2;
    },
  },
  HB: {
    name:'Aresta Reversa', desc:'Vira uma placa de ar diante do corpo para devolver projéteis. Ao fim da janela de reflexão, corta de perto com a borda.',
    s:16,a:4,r:21,reflect:[6,15],reflectBox:VSP_SP_MIRROR,cancel:['X'],
    anim:[[0,'ready'],[4,'vspSpSight','o'],[6,'vspSpMirror','snap'],[12,{p:'vspSpMirror',swa:-108}],[16,'vspSpEdge','snap'],[23,{p:'vspSpEdge',swa:13},'o'],[41,'ready','sine']],
    hits:[{ f:16,n:4,box:VSP_SP_EDGE,dmg:57,stun:22,kb:[285,0],stop:6,h:'mid',fx:'vspCut',sfx:'vspNeedle' }],
    script(M,F,O,f) { VSP_SP_TELLS.HB(M,F,O,f); VSP_SP_TELLS.HB2(M,F,O,f); },
  },
  JS: {
    name:'Alinhavo Oblíquo', desc:'Solta no ar um fio que percorre sete passos retos. A costura dobra para baixo no oitavo passo e conserva o rumo horizontal.',
    s:13,a:2,r:19,air:true,special:true,landEnds:true,landLag:11,proj:[[13,'vspBias']],script:VSP_SP_TELLS.JS,
    displayDamage:VSP_SP_DAMAGE.bias,
    anim:[[0,'vspFall'],[5,'vspSpAirWind','o'],[11,{p:'vspSpAirWind',swa:-26}],[13,'vspSpAirCast','snap'],[19,{p:'vspSpAirCast',swa:32},'o'],[34,'vspFall','sine']],
  },
  JSD: {
    name:'Selo de Piso', desc:'Larga uma esfera que outro projétil pode quebrar na descida. Ao tocar o piso, ela vira uma onda baixa na direção do arremesso.',
    s:16,a:2,r:20,air:true,special:true,landEnds:true,landLag:12,proj:[[16,'vspSeal']],script:VSP_SP_TELLS.JSD,
    displayDamage:VSP_SP_DAMAGE.seal,
    anim:[[0,'vspFall'],[7,'vspSpAirWind','o'],[13,{p:'vspSpAirWind',hF:[7,16],swa:45}],[16,'vspSpDrop','snap'],[23,{p:'vspSpDrop',ln:48,swa:87},'o'],[38,'vspFall','sine']],
  },
  X: {
    name:'O Mundo pelo Avesso', desc:'Prende a sombra do rival com a agulha. Chão, paredes e horizonte viram tecido, e o último puxão devolve o palco ao lugar.',
    s:15,a:5,r:32,special:true,super:true,freeze:14,script:VSP_SP_TELLS.X,
    displayDamage:VSP_CINE_DAMAGE.reduce((total, dmg) => total+dmg, 0),
    anim:[[0,'ready'],[5,'vspSpBobbin','o'],[11,'vspSpSight','sine'],[15,'vspSpCast','snap'],[21,{p:'vspSpCast',swa:-18}],[34,'vspSpBobbin','o'],[52,'ready','sine']],
    hits:[{ f:15,n:5,box:VSP_SP_EYE,dmg:VSP_CINE_DAMAGE[0],stun:26,bstun:13,kb:[0,0],stop:8,h:'mid',fx:'vspStitch',sfx:'vspNeedle',cine:'vspAvesso' }],
  },
});

PROJ.vspHem = {
  life: 41, hits: 1, limit: 1, w: 76, h: 14,
  hit: { dmg:VSP_SP_DAMAGE.hem,stun:22,bstun:13,kb:[260,0],akb:[230,-320],stop:6,h:'mid',chip:4,fx:'vspCut',sfx:'vspNeedle' },
  init(M,P,F) { P.x += F.face*66; P.y -= 124; P.vx = F.face*805; },
};
PROJ.vspBias = {
  life: 50, hits: 1, limit: 1, w: 34, h: 18,
  hit: { dmg:VSP_SP_DAMAGE.bias,stun:23,bstun:12,kb:[235,0],akb:[205,180],stop:6,h:'mid',chip:4,fx:'vspStitch',sfx:'vspNeedle' },
  init(M,P,F) { P.x += F.face*60; P.y -= 127; P.vx = F.face*700; P.vspAge = 0; },
  step(M,P) {
    // A reflexão rebobina P.t. O fio guarda o seu próprio número de passos.
    P.vspAge++;
    if (P.vspAge === 8) P.vy = 540;
    P.x += P.vx*DT; P.y += P.vy*DT;
    if (P.y > 9) killProj(M,P,'floor');
  },
};
PROJ.vspSeal = {
  life: 120, hits: 1, limit: 1,
  hit: { dmg:VSP_SP_DAMAGE.seal,stun:23,bstun:13,kb:[260,-230],akb:[190,-300],stop:6,h:'low',chip:4,fx:'vspStone',sfx:'vspWeight' },
  init(M,P,F) { P.x += F.face*49; P.y -= 98; P.vx = F.face*100; P.vy = 470; P.vspGround = false; },
  active(P) { return P.vspGround; },
  box(P) { return P.vspGround ? [P.x-42,P.y-16,84,32] : [P.x-15,P.y-15,30,30]; },
  step(M,P) {
    P.x += P.vx*DT;
    if (P.vspGround) return;
    P.vy += 1200*DT; P.y += P.vy*DT;
    if (P.y < -15) return;
    P.vspGround = true; P.y = -16; P.vy = 0; P.vx = P.face*555;
    P.life = P.t + 37;
  },
};

VSP_DEF.anims['cine.vspAvesso'] = {
  blend: 2, k: [
    [0,'vspSpCast'],[12,'vspSpDraw','o'],[26,'vspSpSight','sine'],
    [42,'vspSpWalkA','sine'],[53,'vspSpWalkB','sine'],[64,'vspSpWalkA','sine'],
    [70,'vspSpTuck','o'],[76,'vspSpRise','snap'],[90,'vspSpSight','sine'],
    [106,'vspSpMirror','sine'],[121,'vspSpRoof','o'],[133,'vspSpPress','snap'],
    [147,'vspSpHem','sine'],[164,'vspSpWalkB','sine'],[177,'vspSpRoof','o'],
    [190,'vspSpDraw','snap'],[204,'vspSpBobbin','sine'],[223,'vspSpSight','sine'],
    [238,'vspSpCast','o'],[249,'vspSpDraw','snap'],[266,'vspSpDraw','o'],[285,'ready','sine'],
  ],
};

CINE.vspAvesso = {
  len: 285, aAnim: 'cine.vspAvesso',
  vAnim: [[0,'cineHit'],[76,'cineHitLoop'],[133,'airHit'],[190,'cineHitLoop'],[222,'cineHit'],[248,'airHit']],
  setup(M,A,D) {
    const f = A.face, lim = ARENA.half - ARENA.wallPad;
    const x = clamp(D.x,-lim+235,lim-235), at = d => x + f*d;
    emit(M,'vspCineOpen',A,{ center:x, side:f, target:D.slot });
    return {
      a: [[0,A.x,A.y],[26,at(-224),0,'sine'],[42,at(-193),-29],[53,at(-167),-54],
        [64,at(-139),-80],[76,at(-131),-86],[108,at(-117),-82],[133,at(-111),-80],
        [147,at(-119),-70],[177,at(-139),-42],[190,at(-145),-30],[215,at(-145),0],
        [238,at(-130),0],[249,at(-169),0,'snap'],[285,at(-169),0]],
      v: [[0,D.x,D.y],[30,x,-6],[73,x,-14],[76,at(9),-34,'snap'],[112,x,-64],
        [133,at(-12),-80,'snap'],[165,x,-84],[190,x,-90],[222,x,-30],[248,x,-22]],
    };
  },
  events: [
    [7,'vspCineBreathe'],[76,'dmg',{dmg:VSP_CINE_DAMAGE[1],fx:'vspFold',sfx:'vspWeave',big:1}],
    [133,'dmg',{dmg:VSP_CINE_DAMAGE[2],fx:'vspStone',sfx:'vspWeight',big:1}],
    [190,'dmg',{dmg:VSP_CINE_DAMAGE[3],fx:'vspStitch',sfx:'vspNeedle',big:1}],
    [206,'vspCineHush'],[249,'vspCineSnap'],[268,'vspCineRelease'],
  ],
  final: { f:249, hit:{dmg:VSP_CINE_DAMAGE[4],stun:46,kb:[670,-760],akb:[670,-760],stop:19,h:'mid',big:2,fx:'vspSpace',sfx:'vspTear'} },
  cam: [[0,'mid',1.1],[34,'mid',.78],[66,'mid',.83],[99,'mid',.87],
    [133,'victim',.97],[170,'mid',.88],[206,'victim',1.04],[236,'mid',.94],
    [249,'victim',1.16],[267,'mid',.86],[285,'mid',1]],
};

const VSP_AI_STRINGS = [
  ['L1','L2','LC'], ['LF','LF2','LCF'], ['K','K2','KC'],
  ['KF','KF2','KCF'], ['KD','KD2','KCD'], ['LB','LB2','LCB'],
];

function vspAirRoute(AI, M, F, abertura, aerial) {
  let saltou = false;
  const inicio = M.frame;
  AI.plan = [{ n: 54, bits(G) {
    if (M.hitstop) return 0;
    if (saltou) {
      if (G.st === 'prejump') return 0;
      AI.plan.length = 0;
      return G.st === 'air' ? slotBits(G, aerial) : 0;
    }
    if (G.mv !== abertura) {
      if (M.frame - inicio > 4) AI.plan.length = 0;
      return 0;
    }
    const golpe = charOf(G).moves[abertura];
    if (G.confirmed && G.mf >= golpe.cw[0] && G.mf <= golpe.cw[1]) {
      saltou = true;
      return IN.UP;
    }
    if (G.mf > golpe.s + golpe.a) AI.plan.length = 0;
    return 0;
  } }];
  return slotBits(F, abertura);
}

function vspSewPunish(AI, M, F, O, dist, rest, knot) {
  if (rest < 4 || O.y <= -28 || isInvulnerable(O)) return undefined;
  if (F.meter >= 100 && rest >= 17 && dist < 145) return IN.SUPER;
  if (!knot.mode && !knot.cooldown && rest >= 17 && dist < 152 && aiRand(AI) < .45) {
    return aiStartCombo(AI, M, F, O, ['SD','H']);
  }
  if (knot.mode === 'down' && rest >= 10 && dist < 127 && aiRand(AI) < .64) {
    return vspAirRoute(AI, M, F, 'KU', 'JH');
  }
  if (knot.mode && rest >= 15 && dist < 145 && aiRand(AI) < .54) {
    return knot.mode === 'up' ? vspAirRoute(AI, M, F, 'H', 'JL') : aiPress(AI, F, 'H');
  }
  if (dist < 126 && rest >= 6) return aiStartCombo(AI, M, F, O, VSP_AI_STRINGS[0]);
  if (dist < 152 && rest >= 9) return aiStartCombo(AI, M, F, O, VSP_AI_STRINGS[2]);
  if (dist < 223 && rest >= 15) return aiPress(AI, F, 'HF');
  return undefined;
}

function vspSewGuard(AI, M, F, O, dist, seen) {
  if (seen.st !== 'attack' || O.st !== 'attack' || O.mv !== seen.mv || AI.vspRead === O.aseq) return undefined;
  const rival = charOf(O), move = rival.moves[O.mv];
  if (!move || O.mf > move.s + move.a || dist >= moveReach(rival, O.mv) + 49 || O.y <= -140) return undefined;
  AI.vspRead = O.aseq;
  if (aiRand(AI) >= (AI.cfg.iq ? .45 : .14)) return undefined;
  AI.blockUntil = M.frame + Math.max(7, move.s + move.a - O.mf + 5);
  return IN.BLOCK;
}

function vspSewDecision(AI, M, F, O, dist) {
  const knot = F.vspKnot, experto = AI.cfg.iq > 0;
  const reacao = Math.max(5, Math.round(AI.cfg.react * (experto ? .66 : .74)));
  const seen = AI.seen[Math.max(0, AI.seen.length - 1 - reacao)];
  if (!seen || !knot) return undefined;
  const punicao = vspSewPunish(AI, M, F, O, dist, aiOppLeft(O, seen), knot);
  if (punicao !== undefined) return punicao;
  const guarda = vspSewGuard(AI, M, F, O, dist, seen);
  if (guarda !== undefined) return guarda;
  const vemProjetil = M.projectiles.some(P =>
    !P.dead && P.owner === O.slot && Math.abs(P.x - F.x) < 310 && P.vx * (F.x - P.x) > 0);
  if (vemProjetil || O.st === 'attack' || O.y <= -28 || isInvulnerable(O) || F.st === 'block') return undefined;
  const canto = Math.abs(F.x) > ARENA.half - ARENA.wallPad - 155 && dist < 240;
  if (!knot.mode && !knot.cooldown && dist >= 168 && dist < 440 && O.st !== 'run' && aiRand(AI) < (experto ? .045 : .065)) {
    return aiPress(AI, F, canto || seen.y < -46 || aiRand(AI) < .22 ? 'SB' : 'SD');
  }
  if (dist <= 127 && aiRand(AI) < (experto ? .115 : .031)) return aiStartCombo(AI, M, F, O, VSP_AI_STRINGS[0]);
  if (dist <= 155 && aiRand(AI) < (experto ? .083 : .021)) return aiStartCombo(AI, M, F, O, VSP_AI_STRINGS[2]);
  if (dist > 155 && dist <= 216 && O.st === 'walk' && aiRand(AI) < .05) return aiPress(AI, F, 'HF');
  return undefined;
}
AI_PLUS.vesper = {
  plan:'poke',range:108,keep:190, poke:['L1','L1','LF','K','KF','KD'], far:['SN'], mid:['HF','SF','HF','HD','SN'], approach:['SF'],
  antiAir:['HU','SU'], reflect:'HB', reflectK:.47,
  combos:VSP_AI_STRINGS, punish:[...VSP_AI_STRINGS,['H'],['HF'],['HD']], aiHook:vspSewDecision,
};
