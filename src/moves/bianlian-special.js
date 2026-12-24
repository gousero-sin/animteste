// Ataques de palco e Mil Rostos, Um Aplauso. As lanternas só existem na vista.
'use strict';

const BLN_SN_DESC = 'A manga oculta uma palma. Solte e toque o especial de novo durante o preparo para atrasar o golpe e derrubar.';
const BLN_SN_IN = [
  [0,'ready'],
  [3,blnPose([-9,-80],3,-5,[23,-19],[-27,15],[34,0],[-40,0],{turn:0.07}),'o'],
  [6,blnPose([-13,-76],-8,5,[10,-21],[-14,22],[34,0],[-43,0],{turn:0.18}),'sine'],
  [7,'blnCover','snap'],
  [8,'blnCover'],
];
const BLN_RED_PALM = blnPose([8,-76],18,-7,[61,-3],[-33,-11],[47,0],[-40,0],{gh:0.55});
const BLN_BLUE_PALM = blnPose([13,-71],24,-14,[60,14],[-43,-15],[52,0],[-41,-8],{gh:0.63});
const BLN_CURTAIN_DROP = blnPose([-11,-76],-9,6,[15,-23],[-14,14],[35,0],[-41,0],{turn:0.15});
const BLN_AWAIT = blnPose([-12,-71],-13,12,[21,1],[-30,-22],[34,0],[-42,0],{turn:0.12,nk:0.65});
const BLN_STAGE_FIRST = 47;
const BLN_STAGE_SECOND = 95;
const BLN_STAGE_FINAL = 155;
const BLN_STAGE_LEN = 198;

const BLN_X_LOAD = blnPose([-13,-67],-9,14,[17,-16],[-31,18],[32,0],[-47,0],{turn:0.13});
const BLN_X_OPEN = blnPose([16,-73],24,-8,[62,-8],[-33,-22],[49,0],[-37,0],{glow:1,gh:0.66});
const BLN_X_HOOK = blnPose([14,-73],18,-17,[-38,2],[58,-19],[48,0],[-33,0],{glow:0.95,gh:0.7});
const BLN_X_ASCENT = blnPose([4,-94],-16,-19,[39,-44],[-39,-13],[21,-48],[-27,-25],{glow:0.85,gh:0.53});
const BLN_X_TILT = blnPose([9,-87],12,3,[-47,-5],[16,-35],[42,-40],[-44,-17],{turn:0.32,glow:0.65,gh:0.64});
const BLN_X_CHOP = blnPose([14,-67],28,-16,[51,30],[50,20],[51,-7],[-45,-7],{sq:0.97,glow:0.92,gh:0.9});
const BLN_X_DRAW = blnPose([-14,-72],-13,8,[24,16],[-27,-39],[38,0],[-49,0],{glow:0.74});
const BLN_X_CLAP = blnPose([19,-62],40,-15,[60,10],[60,12],[54,0],[-44,0],{glow:1,gh:0.9});

Object.assign(MOVES.bianlian, {
  SN: {
    name:'Cem Faces',desc:BLN_SN_DESC,s:14,a:3,r:16,special:true,script:blnReveal,
    anim:[...BLN_SN_IN,[9,BLN_CURTAIN_DROP,'snap'],[11,blnPose([-4,-80],2,-7,[26,-6],[-23,-16],[39,0],[-42,0]),'o'],
      [14,BLN_RED_PALM,'snap'],[16,{...BLN_RED_PALM,hF:[56,6],ln:19},'o'],
      [24,blnPose([1,-77],12,-6,[32,14],[-21,14],[42,0],[-36,0]),'o'],[33,'ready','sine']],
    hits:[blnHit(14,3,45,BLN_ARM,30,{ style:'sleeve',stun:22,kb:[280,0] })],vel:[[0,0],[11,0],[14,300],[17,40],[19,0]],
    ev:[[7,'blnVeil'],[14,'blnPalmRed']],
  },
  [BLN_BLUE_ID]: {
    name:'Cem Faces · Azul',desc:BLN_SN_DESC,s:24,a:3,r:25,special:true,hidden:true,
    anim:[...BLN_SN_IN,[9,BLN_CURTAIN_DROP,'snap'],[12,BLN_AWAIT,'o'],
      [18,{...BLN_AWAIT,hd:9,hF:[16,4],hB:[-34,-16]},'sine'],
      [21,blnPose([-6,-70],3,-4,[15,11],[-34,-12],[41,0],[-46,0],{nk:0.75}),'o'],
      [24,BLN_BLUE_PALM,'snap'],[26,{...BLN_BLUE_PALM,hF:[52,26],ln:26},'o'],
      [33,blnPose([9,-69],23,-6,[43,37],[-30,10],[49,0],[-39,0]),'o'],
      [43,blnPose([-3,-79],7,4,[27,-14],[-26,18],[40,0],[-36,0]),'sine'],[52,'ready','sine']],
    vel:[[0,0],[21,0],[24,300],[27,40],[29,0]],hits:[blnHit(24,3,64,BLN_ARM,30,{style:'blue',stun:25,kb:[300,-445],kd:true,stop:8})],
    ev:[[24,'blnPalmBlue']],
  },
  SF: blnMove({name:'Entrada em Cena',desc:'Passo largo de ombro para alcançar quem recua da palma. A seda abre quando Mei ganha terreno.',
    time:[11,5,20],dmg:54,special:true,style:'sleeve',
    poses:['ready',
      blnPose([-4,-63],22,-10,[-10,-12],[-29,-22],[24,0],[-53,0],{turn:0.32}),
      blnPose([30,-67],38,-14,[41,11],[-46,-2],[66,0],[-37,-11],{turn:0.19,gh:0.63}),
      blnPose([34,-66],30,-17,[39,18],[-48,-1],[69,0],[-30,-9],{turn:0.17}),
      blnPose([14,-70],18,-5,[23,21],[-26,3],[50,0],[-31,0])],
    seg:[BLN_SHOULDER,BLN_ARM],pad:26,vel:blnStep(3,9,16,725,120),cancel:['X'],hit:{kb:[385,0],stun:25,stop:7},
    ev:[[5,'blnTread'],[11,'blnGesture',{style:'sleeve',sweep:0.22}]]}),
  SD: blnMove({name:'Cortina Baixa',desc:'Mei abaixa o quadril e varre rente ao chão com o calcanhar, derrubando quem defende de pé.',
    time:[12,4,21],dmg:48,special:true,style:'foot',
    poses:['ready',
      blnPose([-14,-52],30,-7,[26,34],[-37,17],[22,0],[-45,0],{turn:0.33}),
      blnPose([16,-39],-15,4,[21,31],[-44,10],[106,-6],[-35,-7],{turn:0.04,gh:0.6}),
      blnPose([19,-41],25,-12,[12,38],[-34,12],[92,-9],[-34,0],{turn:0.13}),
      blnPose([-2,-59],22,-2,[25,21],[-27,15],[44,-5],[-38,0])],
    seg:BLN_LEG,pad:26,vel:blnStep(5,12,16,285),hit:{h:'low',kd:true,kb:[250,-415],stun:27,stop:7},
    ev:[[9,'blnTread'],[12,'blnGesture',{style:'foot',sweep:1.05}]]}),
  SU: blnMove({name:'Pluma ao Céu',desc:'O cotovelo sobe diante do rosto e intercepta saltos. A palma de trás ampara o giro sem proteger Mei.',
    time:[8,6,23],dmg:57,special:true,style:'gold',
    poses:['ready',
      blnPose([-6,-62],24,-8,[27,28],[-8,-25],[34,0],[-43,0]),
      blnPose([ 8,-90],-2,-15,[50,-37],[-16,-16],[37,0],[-35,-13],{turn:0.06,sq:1.06,gh:0.7}),
      blnPose([ 3,-91],-8,-18,[37,-53],[-30,-11],[36,0],[-36,-6],{gh:0.35}),
      blnPose([ 0,-82],-5,-4,[26,-23],[-17,18],[35,0],[-32,0])],
    seg:BLN_ARM,pad:31,vel:blnStep(4,8,12,330),hit:{kb:[190,-705],akb:[175,-670],stop:7,stun:34},
    ev:[[8,'blnGesture',{style:'gold',sweep:-1.2}]]}),
  SB: blnMove({name:'Saída de Lado',desc:'Mei recolhe o corpo e dá um passo atrás, deixando a manga estendida no retorno para frear a perseguição.',
    time:[10,4,18],dmg:41,special:true,style:'sleeve',
    poses:['ready','blnSkip',
      blnPose([16,-73],27,-7,[60,11],[-40,-19],[57,0],[-27,0],{turn:0.07,gh:0.55}),
      blnPose([17,-74],25,-9,[51,21],[-31,-13],[56,0],[-26,0]),
      blnPose([-6,-78],-6,6,[28,-8],[-21,23],[40,0],[-42,0])],
    seg:BLN_ARM,pad:27,vel:[[0,0],[1,-260],[5,-200],[8,0],[10,380],[14,40],[18,0]],
    hit:{kb:[405,0],stun:24},ev:[[2,'blnTread'],[10,'blnGesture',{style:'sleeve',sweep:-0.42}]]}),
  HD: blnMove({name:'Última Vênia',desc:'Inclina a cabeça e desce as duas palmas. A pressão alta exige guarda em pé e abre caminho para o supremo.',
    time:[18,4,22],dmg:84,style:'heavy',
    poses:['ready',
      blnPose([-14,-85],-15,8,[20,-60],[-9,-57],[34,0],[-43,0],{turn:0.12}),
      blnPose([17,-59],39,16,[58,30],[47,35],[50,0],[-40,0],{sq:0.91,gh:0.71}),
      blnPose([20,-61],44,15,[47,45],[44,38],[53,0],[-38,0],{sq:0.94}),
      blnPose([4,-73],28,3,[31,26],[-12,24],[44,0],[-34,0])],
    seg:BLN_DUET,pad:26,vel:blnStep(9,18,22,80),cancel:['X'],
    hit:{h:'high',kb:[325,0],stun:29,bstun:18,big:1,stop:9},ev:[[10,'blnVeil'],[18,'blnGesture',{style:'heavy',sweep:0.88}]]}),
  HB: blnMove({name:'Bastidores',desc:'Gira no pé de apoio e devolve o braço de costas num arco firme. O impacto afasta o rival e aceita especial.',
    time:[10,4,18],dmg:63,style:'heavy',
    poses:['ready',
      blnPose([-14,-74],10,-14,[8,24],[-43,5],[28,0],[-46,0],{turn:0.68}),
      blnPose([10,-73],21,-11,[-32,-2],[62,-5],[47,0],[-41,-3],{turn:0.08,gh:0.6}),
      blnPose([14,-73],19,-8,[-31,0],[57,10],[48,0],[-40,-3],{turn:0.13}),
      blnPose([2,-79],-4,8,[24,-11],[5,18],[44,0],[-35,0])],
    seg:BLN_BACK_ARM,pad:27,vel:blnStep(6,10,14,205),cancel:['S'],hit:{kb:[430,0],stun:26,stop:8},
    ev:[[10,'blnGesture',{style:'heavy',back:true,sweep:-0.34}]]}),
  JS: blnMove({name:'Seda ao Vento',desc:'Abre as duas mangas no salto para disputar o ar na horizontal. O pano acompanha o avanço de Mei.',
    time:[7,5,14],dmg:49,air:true,keepMomentum:true,style:'sleeve',
    poses:['blnApex',
      blnPose([-5,-86],-15,12,[7,-39],[-3,-34],[31,-37],[-34,-25],{turn:0.31}),
      blnPose([13,-75],34,-14,[60,24],[-46,7],[37,-21],[-31,-38],{turn:0.07,gh:0.57}),
      blnPose([10,-76],30,-12,[56,29],[-43,21],[39,-19],[-30,-31],{gh:0.46}),
      blnPose([5,-83],17,-3,[43,-2],[-37,8],[37,-16],[-34,-19])],
    seg:BLN_DUET,pad:25,impulse:[[5,-85,150]],hit:{h:'high',kb:[290,0],akb:[285,-360],stun:20},
    ev:[[7,'blnGesture',{style:'sleeve',sweep:0.35}]]}),
  JSD: blnMove({name:'Queda do Pano',desc:'Mergulho de calcanhar em diagonal. Se cair no vazio, Mei demora a recolher o pé e fica exposta no pouso.',
    time:[9,6,18],dmg:60,air:true,keepMomentum:true,landEnds:true,landLag:15,style:'foot',
    poses:['blnFall',
      blnPose([-11,-88],-22,16,[23,-43],[-33,-26],[10,-55],[-34,-33],{turn:0.18}),
      blnPose([9,-63],22,-12,[-13,-43],[-36,1],[76,-3],[-20,-38],{turn:0.04,gh:0.75}),
      blnPose([14,-60],27,-7,[-9,-33],[-35,10],[68,-2],[-20,-34],{gh:0.55}),
      blnPose([6,-67],17,-2,[31,10],[-22,24],[47,-10],[-39,-12])],
    seg:BLN_LEG,pad:26,impulse:[[8,465,190]],hit:{h:'high',kb:[265,-380],akb:[270,680],kd:true,stop:8,stun:26},
    ev:[[9,'blnGesture',{style:'foot',sweep:0.95}]]}),
  X: blnMove({name:'Mil Rostos, Um Aplauso',desc:'Confirme a palma para abrir o teatro de lanternas. Cada gongo muda a expressão até o aplauso final de 268 de dano.',
    time:[10,5,30],dmg:28,cost:100,super:true,freeze:8,style:'gold',
    poses:['ready',BLN_X_LOAD,BLN_X_OPEN,{...BLN_X_OPEN,ln:28,hF:[58,4]},'blnPresent'],
    seg:BLN_ARM,pad:28,vel:blnStep(3,10,15,425,130),
    hit:{cine:'blnAplauso',noScale:true,kb:[170,0],stun:28,stop:7,big:1},
    ev:[[5,'blnVeil'],[10,'blnGesture',{style:'gold',sweep:0.2}]]}),
});

BLN_DEF.anims['cine.blnAplauso'] = {
  k:[[0,BLN_X_OPEN],[13,'blnPresent','o'],[24,'blnBow','sine'],[32,'blnCover','sine'],
    [36,BLN_X_DRAW,'snap'],[43,{...BLN_X_DRAW,ln:2,hB:[-11,-24]},'o'],[BLN_STAGE_FIRST,BLN_X_HOOK,'snap'],
    [53,{...BLN_X_HOOK,hB:[50,1],ln:26},'o'],[65,'blnPresent','sine'],[76,'blnLoad','sine'],
    [84,BLN_X_ASCENT,'snap'],[89,BLN_X_TILT,'sine'],[BLN_STAGE_SECOND,BLN_X_CHOP,'snap'],
    [104,{...BLN_X_CHOP,hip:[17,-62],ln:33},'o'],[116,'blnLand','sine'],[126,'blnCurtain','sine'],
    [134,BLN_X_DRAW,'snap'],[148,{...BLN_X_DRAW,hip:[-18,-65],hF:[10,12],ln:-23},'sine'],
    [BLN_STAGE_FINAL,BLN_X_CLAP,'snap'],[164,{...BLN_X_CLAP,ln:30,hF:[53,12],hB:[47,15]},'o'],
    [176,'blnBow','sine'],[183,'blnBow'],[194,'blnPresent','sine'],[BLN_STAGE_LEN,'ready','sine']],
  blend:3,
};

CINE.blnAplauso = {
  len:BLN_STAGE_LEN,aAnim:'cine.blnAplauso',
  setup(M,A,D) {
    const side = A.face;
    const center = clamp((A.x + D.x) * 0.5,-610,610);
    const track = keys => keys.map(([f,x,y,e]) => [f,center + x * side,y,e]);
    return {
      a:[[0,A.x,A.y],...track([[13,-98,0],[28,-125,0],[36,-118,0],[47,-40,0,'o'],[55,-42,0],[69,-111,0],
        [77,-102,0],[87,-30,-105,'o'],[95,-11,-53,'i2'],[116,-65,0,'o'],[130,-98,0],[149,-98,0],
        [155,-42,0,'o2'],[166,-39,0],[183,-52,0],[198,-54,0]])],
      v:[[0,D.x,D.y],...track([[14,45,0],[46,46,0],[53,88,-14,'o'],[68,69,0],[90,61,-10],
        [99,98,-67,'o'],[115,96,0,'i2'],[148,70,0],[155,75,0]])],
    };
  },
  vAnim:[[0,'blnReel'],[18,'cineKneel'],[47,'blnStagger'],[79,'blnReel'],[95,'blnLifted'],[117,'cineKneel'],[149,'blnReel']],
  events:[
    [1,'blnActOpen'],[35,'blnActTurn',{face:'blue'}],
    [BLN_STAGE_FIRST,'dmg',{dmg:44,fx:'blnBlue',sfx:'blnWood',big:1}],
    [68,'blnActTurn',{face:'jade'}],
    [BLN_STAGE_SECOND,'dmg',{dmg:62,fx:'blnJade',sfx:'blnChord',big:1}],
    [128,'blnActSilence'],[139,'blnActTurn',{face:'ivory'}],[BLN_STAGE_FINAL,'blnActFinal'],
    [189,'blnActBow'],
  ],
  final:{f:BLN_STAGE_FINAL,hit:{dmg:134,stun:40,kb:[785,-520],akb:[785,-520],stop:18,h:'mid',fx:'blnFinal',sfx:'blnAplauso',big:2}},
  cam:[[0,'mid',1],[13,'mid',0.85],[31,'attacker',1.14],[43,'mid',0.94],[47,'victim',1.21],[66,'mid',0.9],
    [82,'attacker',1.03],[95,'mid',1.06],[105,'victim',0.91],[123,'mid',0.84],[143,'attacker',1.19],
    [154,'mid',0.93],[155,'victim',1.21],[171,'mid',0.85],[194,'attacker',1.08],[198,'mid',1]],
};

// A IA de Mei: a mesma janela humana e a mesma recarga (o preparo e a segunda entrada ficam em src/ai/travessia.js).
// Aqui ela escolhe quando abrir o SN, persegue quem recua do sorriso com a Entrada em Cena e barra o salto com a Pluma.
// a CPU: a palma é lenta (14 ou 24 quadros), então ela só sai quando o rival não pode responder a tempo. Quem escolhe
// o rosto é a própria Mei, não o acaso: com a troca pronta ela só começa a palma quando o rival vai ficar preso até o
// quadro 24 (recuperação longa depois dos ativos, ou um golpe longo que não a alcança) e então crava o azul com um
// toque no quadro 3; sem a troca (recarga) a palma é sempre o sorriso, que castiga recuperação mais curta. Assim a
// palma azul nunca vai contra uma guarda que já está de pé. As chances são por decisão; o resto fica com o perfil
const BLN_AI = { sn: [60, 125], chase: [128, 215], open: 0.9, blue: 0.95, su: 0.32, sf: 0.24, late: 12, blueWait: 26 };
// quantos quadros o rival ainda fica preso no golpe dele: depois dos ativos, ou desde já se o golpe não chega nela
function blnAiFoeBusy(O, dist) {
  if (O.st === 'attack' && O.mv) {
    const m = moveOf(O);
    if (!m) return 0;
    const left = m.s + m.a + m.r - O.mf;
    if (O.mf >= m.s + m.a) return left;
    return dist !== undefined && moveReach(charOf(O), O.mv) < dist - 8 ? left : 0;
  }
  if (O.st === 'land' || O.st === 'brake') return O.landLag || 0;
  return 0;
}
// o toque do quadro 3 (a borda que escolhe o azul) vem do plano: aperta, solta 2, toca 3, solta (travessiaAiPrep só
// age nos quadros 4 e 5 e, com a escolha já feita, um toque a mais não muda nada)
function blnAiBlue(AI, F) {
  const bits = slotBits(F, 'SN');
  AI.plan = [{ bits, n: 1 }, { bits: 0, n: 2 }, { bits: IN.SPECIAL, n: 2 }, { bits: 0, n: 6 }];
  return bits;
}
function blnAiDecide(AI, M, F, O, dist) {
  if (F.sealT || F.lockHandT || inAt(F, 0) & IN.SPECIAL) return;
  const away = (O.x - F.x) * O.vx > 0 && Math.abs(O.vx) > 90;
  if (O.y < -60 && O.vy < 0 && dist < 135 && aiRand(AI) < BLN_AI.su) return aiPress(AI, F, 'SU');
  if (away && O.y > -20 && dist >= BLN_AI.chase[0] && dist <= BLN_AI.chase[1] && aiRand(AI) < BLN_AI.sf) return aiPress(AI, F, 'SF');
  if (dist < BLN_AI.sn[0] || dist > BLN_AI.sn[1] || O.y < -55) return;
  const busy = blnAiFoeBusy(O, dist);
  if (blnMaskOf(F, M).ready === 0) {
    if (busy >= BLN_AI.blueWait && aiRand(AI) < BLN_AI.blue) return blnAiBlue(AI, F);
    return;
  }
  if (busy > BLN_AI.late && aiRand(AI) < BLN_AI.open) return aiPress(AI, F, 'SN');
}

AI_PLUS.bianlian = {
  plan:'rush',range:116,keep:102,
  poke:['L1','LF','LU','K','KD','LD'],mid:['HF','SF','KF','H'],far:['SF','HF','KF'],
  approach:['SF','HF','KF'],antiAir:['SU','HU','LU','KU'],
  // os castigos e as sequências que mais rendem (KF, KU e KB passam de 240 de dano no tools/strings.mjs)
  punish:[['KF','KF2','KCF'],['KU','KU2','KCU'],['KB','KB2','KCB'],['LU','LU2','LCU'],['K','K2','KC']],
  combos:[['KF','KF2','KCF'],['KU','KU2','KCU'],['KB','KB2','KCB'],['LU','LU2','LCU'],['LB','LB2','LCB'],['LF','LF2','LCF'],['K','K2','KC'],['KD','KD2','KCD']],
  aiHook:blnAiDecide,
};

// a assinatura de palco de cada especial (fx/bianlian-extra.js): sai dois quadros antes do primeiro ativo
const BLN_SIGNATURE = ['SF', 'SD', 'SU', 'SB', 'HD', 'HB', 'JS', 'JSD'];
for (const id of BLN_SIGNATURE) {
  const mv = MOVES.bianlian[id];
  mv.ev = [...(mv.ev || []), [Math.max(1, mv.s - 2), 'blnSignature']].sort((a, b) => a[0] - b[0]);
}
