// Dez caminhos de entrada: primeiro toque, segundo tempo e o final de cada frase (um impacto só, como na ficha).
// O segundo tempo acompanha o rival empurrado só quando ele está perto: no vazio, o golpe não anda além do passo.
'use strict';

const BLN_PURSUE_SPAN = 42;
function blnPursue(F,O,gap=69,cap=525) {
  const p = histAt(O,0);
  if (!p) return;
  const delta = (p.x - F.x) * F.face - gap;
  F.vx = delta > BLN_PURSUE_SPAN ? 0 : F.face * clamp(delta * 19,0,cap);
}

function blnLink(M,F,O,f) {
  const mv = moveOf(F);
  if (f <= mv.s + mv.a && !F.connected) blnPursue(F,O,62,510);
}

Object.assign(MOVES.bianlian,{
  LF2: blnMove({name:'Cruzar o Palco',time:[6,4,11],dmg:34,
    poses:[
      blnPose([14,-76],19,-5,[55,-6],[-28,19],[48,0],[-36,0]),
      blnPose([-6,-77],9,1,[22,-8],[-6,9],[38,-8],[-37,0],{turn:0.27}),
      blnPose([16,-73],24,-12,[13,-35],[61,-10],[50,0],[-39,-7],{turn:0.12,gh:0.36}),
      blnPose([18,-73],25,-8,[20,-26],[58,-5],[52,0],[-40,-4]),
      blnPose([8,-79],9,-3,[33,-12],[23,0],[42,0],[-36,0])],
    seg:BLN_BACK_ARM,pad:24,style:'sleeve',script:blnLink,hit:{kb:[140,0],stun:22},cancel:['LCF'],
    ev:[[6,'blnGesture',{style:'sleeve',back:true,sweep:-0.21}]]}),
  LD2: blnMove({name:'Joelho de Seda',time:[6,3,10],dmg:30,
    poses:[
      blnPose([8,-58],21,-7,[50,32],[-25,7],[45,0],[-38,0]),
      blnPose([-4,-54],30,-6,[14,22],[-17,27],[12,-23],[-38,0],{turn:0.14}),
      blnPose([13,-56],18,-3,[34,27],[57,40],[43,-25],[-42,0],{gh:0.43}),
      blnPose([15,-56],20,-6,[33,23],[54,40],[43,-23],[-39,0]),
      blnPose([6,-62],11,-4,[31,14],[24,28],[40,-13],[-34,0])],
    seg:[BLN_BACK_ARM,['hip','kF']],pad:25,style:'sleeve',script:blnLink,
    hit:{h:'low',kb:[110,0],stun:22},cancel:['LCD'],
    ev:[[6,'blnGesture',{style:'sleeve',back:true,sweep:0.58}]]}),
  LU2: blnMove({name:'Arco de Laca',time:[6,4,12],dmg:33,
    poses:[
      blnPose([5,-80],12,-13,[52,-31],[-24,12],[41,0],[-35,0]),
      blnPose([-5,-72],21,-3,[26,0],[0,2],[34,0],[-42,0],{turn:0.19}),
      blnPose([10,-85],11,-13,[-21,-24],[62,-20],[46,0],[-39,0],{gh:0.42}),
      blnPose([11,-88],7,-16,[-17,-18],[54,-34],[43,0],[-34,0]),
      blnPose([1,-80],-2,-3,[25,-14],[24,-18],[38,0],[-33,0])],
    seg:BLN_BACK_ARM,pad:24,style:'gold',script:blnLink,hit:{h:'high',kb:[104,0],stun:23},cancel:['LCU'],
    ev:[[6,'blnGesture',{style:'gold',back:true,sweep:-0.55}]]}),
  LB2: blnMove({name:'Cotovelo Fechado',time:[5,3,11],dmg:31,
    poses:[
      blnPose([4,-79],10,-5,[51,0],[-30,-12],[44,0],[-38,0]),
      blnPose([-12,-73],-3,14,[15,-25],[-11,24],[36,0],[-43,0],{turn:0.32}),
      blnPose([13,-72],27,-13,[44,-17],[-32,5],[48,0],[-40,0],{turn:0.11,gh:0.36}),
      blnPose([15,-71],22,-10,[38,-20],[-24,15],[47,0],[-38,0],{turn:0.14}),
      blnPose([2,-77],4,-2,[29,-12],[-15,15],[39,0],[-37,0])],
    seg:BLN_ELBOW,pad:29,style:'hand',script:blnLink,hit:{kb:[-110,0],stun:23},cancel:['LCB']}),
  K2: blnMove({name:'Segundo Toque',time:[6,3,12],dmg:38,
    poses:[
      blnPose([6,-80],-10,5,[36,-16],[-36,2],[69,-37],[-33,0]),
      blnPose([-8,-77],9,-5,[28,-22],[-31,4],[29,0],[-9,-42],{turn:0.24}),
      blnPose([11,-79],-8,11,[-25,-16],[34,-18],[-30,0],[91,-45],{turn:0.02,gh:0.42}),
      blnPose([13,-78],-5,8,[-22,-8],[32,-15],[-30,0],[80,-42]),
      blnPose([4,-78],3,1,[20,-13],[-23,10],[-22,0],[50,-20])],
    seg:BLN_BACK_LEG,pad:24,style:'foot',script:blnLink,hit:{kb:[127,0],stun:23},cancel:['KC'],
    ev:[[6,'blnGesture',{style:'foot',back:true,sweep:-0.18}]]}),
  KF2: blnMove({name:'Salto de Laca',time:[7,4,13],dmg:40,
    poses:[
      blnPose([17,-74],-9,5,[35,16],[-30,-15],[88,-41],[-38,0]),
      blnPose([-2,-63],23,-8,[27,-9],[-40,14],[32,0],[-12,-40],{turn:0.17}),
      blnPose([17,-76],-9,5,[41,-29],[-38,-4],[-33,-10],[91,-38],{turn:0.04,gh:0.48}),
      blnPose([19,-77],-2,7,[36,-25],[-37,4],[-32,-7],[85,-27]),
      blnPose([9,-78],14,-4,[29,-11],[-16,20],[38,0],[44,-15])],
    seg:BLN_BACK_LEG,pad:26,style:'foot',script:blnLink,hit:{kb:[186,0],stun:24},cancel:['KCF'],
    ev:[[7,'blnGesture',{style:'foot',back:true,sweep:0.37}]]}),
  KD2: blnMove({name:'Passo Rente',time:[6,4,12],dmg:34,
    poses:[
      blnPose([13,-53],26,-9,[26,26],[-37,3],[83,-10],[-39,0]),
      blnPose([-12,-56],21,5,[32,17],[-35,21],[29,0],[-22,-17],{turn:0.32}),
      blnPose([15,-41],16,-11,[24,24],[-40,-4],[-37,0],[102,-19],{turn:0.05,gh:0.48}),
      blnPose([20,-43],17,-10,[28,20],[-32,11],[-35,0],[92,-17],{turn:0.12}),
      blnPose([4,-59],25,-5,[28,11],[-24,17],[36,0],[60,-8])],
    seg:BLN_BACK_LEG,pad:24,style:'foot',script:blnLink,hit:{h:'low',kb:[123,0],stun:24},cancel:['KCD'],
    ev:[[6,'blnGesture',{style:'foot',back:true,sweep:1.12}]]}),
  KU2: blnMove({name:'Troca no Alto',time:[7,4,12],dmg:37,
    poses:[
      blnPose([8,-84],-13,6,[28,-29],[-37,-7],[58,-66],[-31,0]),
      blnPose([-7,-75],17,-12,[41,-21],[-11,-32],[34,0],[-9,-37],{turn:0.25}),
      blnPose([10,-87],-11,1,[-15,-29],[42,-22],[-27,0],[72,-73],{turn:0.08,gh:0.54}),
      blnPose([10,-87],-8,4,[-14,-18],[32,-17],[-28,0],[61,-63]),
      blnPose([-1,-78],8,-8,[26,-11],[-21,17],[35,0],[47,-24])],
    seg:BLN_BACK_LEG,pad:34,style:'foot',script:blnLink,hit:{h:'high',kb:[112,0],stun:24},cancel:['KCU'],
    ev:[[7,'blnGesture',{style:'foot',back:true,sweep:-0.68}]]}),
  KB2: blnMove({name:'Perna Recolhida',time:[6,4,11],dmg:36,
    poses:[
      blnPose([4,-77],-7,8,[30,-17],[-30,-16],[70,-35],[-36,0]),
      blnPose([-11,-78],-15,14,[16,-32],[-27,-14],[19,0],[-6,-54],{turn:0.29}),
      blnPose([13,-74],-12,6,[35,-10],[-39,-13],[-31,0],[83,-51],{turn:0.02,gh:0.45}),
      blnPose([11,-77],-8,5,[24,-7],[-32,-16],[-32,0],[69,-40]),
      blnPose([-5,-74],3,-4,[25,-12],[-20,15],[-34,0],[43,-10])],
    seg:BLN_BACK_LEG,pad:25,style:'foot',script:blnLink,hit:{kb:[-112,0],stun:23},cancel:['KCB'],
    ev:[[6,'blnGesture',{style:'foot',back:true,sweep:-0.1}]]}),
});

// O terceiro tempo: uma pose de partida própria, o recolhimento (eco da frase), o impacto e o assentar.
function blnFinale({ direction, foot, poses: [start, echo, strike, settle], ...rest }) {
  const move = blnMove({ ...rest, poses: [start, echo, strike, strike, settle] });
  return { ...move, ev: [[move.s, 'blnComboPhrase', { direction, beat: 2, foot }]] };
}

Object.assign(MOVES.bianlian, {
  LC: blnFinale({ name: 'Palmas da Plateia', time: [7, 4, 17], dmg: 55, direction: 'N', foot: false,
    poses: [
      blnPose([9,-76],15,-5,[-14,-13],[45,-1],[44,0],[-36,0]),
      blnPose([-11,-76],-15,9,[-21,-23],[-25,-28],[40,0],[-44,0]),
      blnPose([16,-69],27,-11,[61,7],[61,11],[52,0],[-42,0],{gh:0.66,sq:0.97}),
      blnPose([6,-76],18,0,[46,15],[41,17],[44,0],[-37,0]),
    ],
    seg: BLN_DUET, pad: 26, style: 'heavy', hit: { kb:[340,0],stun:26,stop:9 }, vel: blnStep(4,7,10,150) }),
  LCF: blnFinale({ name: 'Passarela', time: [8, 5, 18], dmg: 61, direction: 'F', foot: false,
    poses: [
      blnPose([12,-75],22,-7,[23,-22],[53,-7],[48,0],[-36,0]),
      blnPose([8,-62],32,-14,[-11,-14],[-39,-3],[35,0],[-52,0],{turn:0.31}),
      blnPose([35,-68],43,-11,[52,17],[-41,-5],[71,0],[-24,-17],{turn:0.09,gh:0.72}),
      blnPose([18,-69],29,-9,[32,23],[-32,12],[57,0],[-34,0]),
    ],
    seg: [BLN_SHOULDER,BLN_ARM], pad: 26, style: 'heavy', hit: { kb:[560,-180],stun:28,stop:10,wb:true }, vel: blnStep(4,9,13,420,80) }),
  LCD: blnFinale({ name: 'Poeira de Palco', time: [7, 5, 18], dmg: 54, direction: 'D', foot: false,
    poses: [
      blnPose([8,-59],22,-4,[33,24],[45,28],[42,-6],[-37,0]),
      blnPose([8,-39],40,-17,[11,44],[-27,23],[50,-15],[-36,0],{turn:0.36}),
      blnPose([17,-38],-8,0,[13,43],[-49,-1],[106,-9],[-29,-8],{turn:0.04,gh:0.7}),
      blnPose([4,-59],24,-2,[28,26],[-37,15],[53,0],[-32,0]),
    ],
    seg: BLN_LEG, pad: 24, style: 'foot', hit: { h:'low',kb:[240,-430],kd:true,stun:30,stop:9 }, vel: blnStep(4,7,11,200) }),
  LCU: blnFinale({ name: 'Fio de Ouro', time: [8, 4, 19], dmg: 56, direction: 'U', foot: false,
    poses: [
      blnPose([7,-81],10,-12,[-13,-20],[53,-24],[46,0],[-37,0]),
      blnPose([9,-68],25,-7,[35,15],[-37,6],[37,0],[-42,0]),
      blnPose([16,-91],-4,-17,[60,-28],[-36,-20],[46,0],[-35,-6],{gh:0.7}),
      blnPose([8,-86],0,-14,[38,-45],[-26,5],[45,0],[-32,0]),
    ],
    seg: BLN_ELBOW, pad: 28, style: 'gold', hit: { h:'high',kb:[230,-690],akb:[245,-655],stun:32,stop:9 }, vel: blnStep(4,8,11,170) }),
  LCB: blnFinale({ name: 'Falsa Saída', time: [7, 4, 16], dmg: 53, direction: 'B', foot: false,
    poses: [
      blnPose([8,-73],18,-7,[41,-13],[-30,5],[45,0],[-38,0]),
      blnPose([-12,-72],-7,7,[-26,-10],[8,20],[29,0],[-42,0],{turn:0.18}),
      blnPose([17,-74],25,-11,[-34,-9],[63,1],[49,0],[-38,0],{gh:0.68}),
      blnPose([3,-78],9,-7,[31,-5],[34,6],[40,0],[-38,0]),
    ],
    seg: BLN_BACK_ARM, pad: 26, style: 'gold', hit: { kb:[470,0],stun:27,stop:9 }, vel: [[0,-150],[4,-120],[6,330],[10,60],[14,0]] }),
  KC: blnFinale({ name: 'Três Gongos', time: [8, 4, 19], dmg: 60, direction: 'N', foot: true,
    poses: [
      blnPose([9,-78],-5,4,[31,-13],[-28,-7],[-27,0],[70,-42]),
      blnPose([-5,-72],20,-5,[31,-32],[-23,-28],[31,-53],[-41,0],{turn:0.13}),
      blnPose([11,-68],-15,4,[36,26],[-44,-22],[100,-39],[-27,0],{gh:0.72}),
      blnPose([6,-72],-6,0,[32,12],[-38,3],[66,-15],[-29,0]),
    ],
    seg: ['kF', 'fF'], pad: 24, style: 'heavy', hit: { kb:[360,-420],kd:true,stun:30,stop:10 }, vel: blnStep(4,8,12,170) }),
  KCF: blnFinale({ name: 'Degraus Vermelhos', time: [9, 5, 20], dmg: 64, direction: 'F', foot: true,
    poses: [
      blnPose([15,-77],-6,6,[35,-16],[-34,3],[-29,-3],[77,-36]),
      blnPose([9,-86],15,-5,[28,-41],[-38,-17],[48,-61],[-42,-15],{sq:1.05}),
      blnPose([29,-78],-18,14,[34,-24],[-43,-24],[111,-45],[-23,-33],{gh:0.76}),
      blnPose([16,-63],15,-7,[35,20],[-27,14],[51,-15],[-24,-5]),
    ],
    seg: BLN_LEG, pad: 25, style: 'heavy', hit: { kb:[600,-200],stun:29,stop:10,wb:true }, vel: blnStep(4,9,14,430,60) }),
  KCD: blnFinale({ name: 'Bainha Circular', time: [8, 5, 19], dmg: 57, direction: 'D', foot: true,
    poses: [
      blnPose([11,-45],19,-8,[25,23],[-34,11],[-34,0],[89,-16]),
      blnPose([4,-30],47,-14,[13,45],[-38,22],[40,-39],[-33,-5],{turn:0.29}),
      blnPose([14,-36],-9,9,[20,36],[-48,20],[105,-6],[-35,-4],{turn:0.07,gh:0.74}),
      blnPose([2,-53],31,-6,[23,31],[-32,18],[49,-7],[-36,0]),
    ],
    seg: [['hip', 'kF'], BLN_LEG], pad: 25, style: 'heavy', hit: { h:'low',kb:[320,-440],kd:true,stun:30,stop:9 }, vel: blnStep(4,8,13,260) }),
  KCU: blnFinale({ name: 'Plumas Cruzadas', time: [8, 5, 20], dmg: 60, direction: 'U', foot: true,
    poses: [
      blnPose([9,-84],-9,4,[-10,-22],[36,-17],[-28,0],[58,-57]),
      blnPose([7,-102],-4,-12,[28,-51],[-31,-30],[44,-80],[-4,-61],{sq:1.03}),
      blnPose([17,-91],-13,8,[38,-22],[-40,-23],[90,-75],[56,-85],{gh:0.79}),
      blnPose([4,-80],15,-3,[25,-10],[-24,5],[43,-28],[-26,-17]),
    ],
    seg: [BLN_LEG,BLN_BACK_LEG], pad: 25, style: 'heavy', hit: { h:'high',kb:[255,-710],akb:[275,-610],stun:32,stop:10 }, vel: blnStep(4,8,13,180) }),
  KCB: blnFinale({ name: 'Volta ao Camarim', time: [8, 4, 18], dmg: 58, direction: 'B', foot: true,
    poses: [
      blnPose([11,-76],-8,7,[32,-16],[-40,-11],[-29,0],[68,-42]),
      blnPose([6,-79],-15,7,[17,-27],[-29,-41],[48,-55],[-21,-39],{turn:0.23}),
      blnPose([14,-72],-13,15,[43,11],[-46,-23],[98,-43],[-27,-11],{turn:0.04,gh:0.74}),
      blnPose([-3,-76],7,-4,[32,-12],[-32,7],[56,-12],[-42,0]),
    ],
    seg: BLN_LEG, pad: 25, style: 'heavy', hit: { kb:[520,0],stun:28,stop:10 }, vel: [[0,-210],[4,-160],[7,360],[11,50],[15,0]] }),
});
