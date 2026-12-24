// Lentera: os especiais que movem a chama, a Folha do Cosmo, a Sombra que Varre, os do ar e A Última Cena.
// Cada especial de luz é também um golpe curto do corpo (menos o Reacender, que só recua): mover a lamparina custa um
// gesto que o rival pode punir. O que a chama faz no palco é anotado aqui e andado pelo gerente (lentera-extra.js).
'use strict';

// no primeiro ativo de cada especial de luz a chama começa a andar
function ltrPushLight(M, F, O, f) {
  if (f !== moveOf(F).s) return;
  ltrMoveX(F, F.ltrLx + F.face * LTR_PUSH, LTR_PUSH_T);
  F.ltrBurn = 1;
  emit(M, 'ltrMove', F, { how: 'push' });
}
function ltrShiftLight(dir) {
  return (M, F, O, f) => {
    if (f !== moveOf(F).s) return;
    ltrMoveLevel(F, F.ltrLv + dir);
    emit(M, 'ltrMove', F, { how: dir > 0 ? 'up' : 'down', lv: F.ltrLv });
  };
}
// a chama volta acesa para trás dele (o recuo já aconteceu no preparo)
function ltrRelight(M, F, O, f) {
  if (f !== moveOf(F).s) return;
  const was = F.ltrLit;
  F.ltrLit = 1; F.ltrOff = 0; F.ltrBurn = 0;
  ltrMoveX(F, F.x - F.face * LTR_BACK, LTR_MOVE_T);
  emit(M, 'ltrMove', F, { how: 'back' });
  if (!was) emit(M, 'ltrLit', F, { by: 'SB' });
}
// a folha abre no primeiro ativo, se há luz e ninguém a tapa: guarda a chama e a folha daquele instante
function ltrOpenLeaf(M, F, O, f) {
  if (f !== moveOf(F).s) return;
  const sh = ltrAim(F, F.mv, true);
  if (!sh || ltrBlocked(O, F.ltrLx, F.ltrLy, sh.px, sh.py)) return;
  F.ltrLeaf = { t: LTR_LEAF_T, lx: F.ltrLx, ly: F.ltrLy, px: sh.px, py: sh.py, x: sh.x, y: sh.y, m: sh.m, wall: sh.wall };
  emit(M, 'ltrLeafOpen', F, { px: sh.x, py: -sh.y });
}
// o pano que cai: a sombra redonda dele no pouso, curta e colada nos pés
function ltrDropCurtain(M, F) {
  if (!F.ltrLit || F.ltrSh.filter(s => !s.done).length >= LTR_SH_CAP) return;
  ltrCast(M, F, { x: F.x, y: 0, wall: 0, m: 2.4, px: F.x, py: 60, sw: 0 }, 'JSD', { at: 3, rnd: 1 });
}

const LTR_SN_WIND = ltrPose([-12,-78], -5, 6,[28,12],[-30,-34],[32,0],[-44,0],34,-132,{turn:0.1});
const LTR_SN_PUNCH = ltrPose([12,-74], 25,-14,[-14,22],[52,-10],[49,0],[-41,0],74,-10,{gh:0.5,glow:0.6});
const LTR_X_LOAD = ltrPose([-12,-70], -4,10,[16,-10],[-30,-36],[32,0],[-46,0],40,-120,{turn:0.1});
const LTR_X_OPEN = ltrPose([15,-74], 22,-10,[-20,10],[54,-14],[48,0],[-37,0],72,-12,{glow:1,gh:0.6});
const LTR_X_RAISE = ltrPose([-2,-87], -9,-12,[34,-44],[18,-64],[26,0],[-28,0],62,-74,{glow:0.7});
const LTR_X_SMALL = ltrPose([4,-80], 14,-8,[20,14],[46,-24],[38,0],[-34,0],62,-22,{glow:0.7});
const LTR_X_SLASH = ltrPose([10,-74], 26,-10,[-24,-6],[48,18],[46,0],[-38,0],66,24,{glow:0.8});
const LTR_X_WIDE = ltrPose([2,-84], -14,-14,[-44,-24],[40,-46],[36,0],[-36,0],70,-44,{glow:0.9});
const LTR_X_GIANT = ltrPose([12,-66], 34,-16,[56,-8],[52,-22],[52,0],[-44,0],72,-6,{glow:1});
const LTR_X_BREATH = ltrPose([-10,-80],-14,-10,[-24,14],[-40,-10],[30,0],[-36,0],44,-150);
const LTR_X_LAST = ltrPose([16,-66], 36,-18,[62,0],[56,10],[54,0],[-44,0],76,4,{glow:1,gh:0.8});

Object.assign(MOVES.lentera, {
  SN: ltrMove({ name: 'Sombra do Punho', time: [12, 4, 13], dmg: 46, special: true, style: 'hide', ltrShadow: 'tip',
    desc: 'O boneco estica nas varetas e bate de perto. Logo depois, a sombra dele bate de longe, no ponto que a lamparina manda.',
    poses: ['ready', LTR_SN_WIND, LTR_SN_PUNCH, { ...LTR_SN_PUNCH, bl: 70, ba: -4, ln: 27 },
      ltrPose([4,-79], 16,-6,[18,10],[18,-26],[42,0],[-37,0],50,-58)],
    seg: LTR_ROD, pad: 23, vel: ltrStep(5,12,16,170), hit: { kb: [230,0], stun: 23, stop: 6 },
    ev: [[4,'ltrRod'],[12,'ltrGesture']] }),
  SF: ltrMove({ name: 'Empurrar a Luz', time: [10, 4, 20], dmg: 40, special: true, script: ltrPushLight,
    desc: 'A palma empurra o ar e a lamparina desliza para a frente. Quem encosta na chama se queima, e as sombras dali em diante caem mais perto.',
    poses: ['ready',
      ltrPose([-12,-74], -4, 5,[4,-10],[-42,-12],[32,0],[-45,0],44,-140,{turn:0.16}),
      ltrPose([16,-72], 26,-12,[64,-16],[-46,-16],[54,0],[-42,0],46,-146,{gh:0.45}),
      ltrPose([18,-72], 27,-11,[63,-12],[-46,-14],[55,0],[-42,0],46,-144),
      ltrPose([7,-77], 17,-5,[44,-6],[-40,-18],[45,0],[-36,0],46,-118)],
    seg: LTR_ARM, pad: 23, vel: ltrStep(4,10,14,190), hit: { kb: [270,0], stun: 21 },
    ev: [[3,'ltrRod'],[10,'ltrGesture']] }),
  SD: ltrMove({ name: 'Luz Rasteira', time: [11, 4, 20], dmg: 45, special: true, style: 'foot', script: ltrShiftLight(-1),
    desc: 'Ele gira baixo com a barra do sarongue e a lamparina desce uma altura. Chama baixa estica as sombras até o fundo do palco.',
    poses: ['ready',
      ltrPose([-12,-54], 30,-10,[26,30],[-42,-4],[24,0],[-46,0],42,-150,{turn:0.34}),
      ltrPose([12,-42],-10, 2,[26,34],[-46,-18],[98,-6],[-36,-4],44,-140,{turn:0.05,gh:0.52}),
      ltrPose([15,-44], 20,-9,[18,36],[-44,-8],[88,-7],[-36,0],44,-148,{turn:0.12}),
      ltrPose([0,-62], 22,-6,[30,18],[-40,-12],[44,-3],[-36,0],46,-124)],
    seg: LTR_LEG, pad: 25, vel: ltrStep(4,11,15,220), hit: { h: 'low', kb: [190,0], stun: 25, stop: 6 },
    ev: [[4,'ltrRod'],[11,'ltrGesture']] }),
  SU: ltrMove({ name: 'Luz do Alto', time: [8, 6, 23], dmg: 54, special: true, style: 'horn', script: ltrShiftLight(1),
    desc: 'A vareta sobe em gancho e derruba quem vem pelo ar, enquanto a lamparina ganha uma altura. Chama alta traz a sombra para perto e a deixa rápida.',
    poses: ['ready',
      ltrPose([-6,-62], 28,-10,[30,22],[-16,34],[34,0],[-43,0],40,-168),
      ltrPose([7,-91], -5,-16,[-20,26],[40,-50],[36,0],[-35,-13],62,-72,{sq:1.05,gh:0.62}),
      ltrPose([3,-91],-11,-18,[-24,22],[22,-64],[36,0],[-36,-6],62,-98,{gh:0.3}),
      ltrPose([0,-82],  2,-3,[18,10],[-14,-48],[35,0],[-32,0],46,-110)],
    seg: [LTR_BACK_ARM, LTR_ROD], pad: 27, vel: ltrStep(4,8,12,300), hit: { kb: [190,-690], akb: [175,-660], stop: 7, stun: 33 },
    ev: [[3,'ltrRod'],[8,'ltrGesture']] }),
  SB: { name: 'Reacender', special: true, s: 10, a: 4, r: 24, script: ltrRelight,
    desc: 'Ele recua e chama a lamparina de volta para trás das costas, acesa. Enquanto cuida do pavio fica sem defesa, então abra espaço antes.',
    anim: [[0,'ready'],[4,ltrPose([-16,-78],-14,10,[40,-18],[-30,-34],[22,-14],[-42,-3],46,-92,{gh:0.25}),'o'],
      [10,ltrPose([-9,-80], -8,-16,[-26,-42],[-44,-8],[32,0],[-38,0],40,-150,{turn:0.18}),'snap'],
      [16,ltrPose([-8,-80], -9,-20,[-20,-48],[-44,-6],[32,0],[-37,0],40,-152,{turn:0.16}),'sine'],
      [27,ltrPose([-7,-82],  3,-8,[10,-20],[-40,-18],[31,0],[-32,0],46,-120),'sine'],[38,'ready','sine']],
    hits: [], vel: [[0,0],[2,-330],[8,-250],[12,-40],[16,0]], ev: [[2,'ltrStepBack'],[10,'ltrWick']] },
  HD: ltrMove({ name: 'Sombra que Varre', time: [17, 4, 17], dmg: 70, style: 'heavy', ltrShadow: 'fF', ltrAt: 9, ltrSweep: true,
    desc: 'O calcanhar sobe acima do peito e desce. A sombra do pé nasce lá longe e volta correndo rente ao chão, derrubando quem defende de pé.',
    poses: ['ready',
      ltrPose([-6,-87],-20, 9,[30,-6],[-46,-16],[62,-121],[-26,0],46,-146,{turn:0.04}),
      ltrPose([16,-64], 28,-13,[26,20],[-46,-20],[74,-4],[-42,0],46,-140,{sq:0.94,gh:0.62}),
      ltrPose([17,-64], 31,-10,[24,24],[-46,-16],[74,0],[-42,0],46,-142,{sq:0.96}),
      ltrPose([5,-74], 21,-5,[34,12],[-40,-16],[46,0],[-36,0],46,-120)],
    seg: LTR_LEG, pad: 27, vel: ltrStep(9,17,21,90), cancel: ['X'], hit: { h: 'high', kb: [300,0], stun: 28, bstun: 17, big: 1, stop: 9 },
    ev: [[6,'ltrRod'],[17,'ltrGesture']] }),
  HB: ltrMove({ name: 'Folha do Cosmo', time: [10, 4, 18], dmg: 52, style: 'hide', ltrShadow: 'hF', ltrGuard: true, script: ltrOpenLeaf,
    desc: 'Ergue a folha recortada diante da chama. Por meio segundo, a faixa de sombra atrás dela apaga os projéteis que a cruzam.',
    poses: ['ready',
      ltrPose([-13,-76],  4,-6,[2,24],[-42,-14],[29,0],[-46,0],44,-138,{turn:0.24,aux:0.4}),
      ltrPose([9,-77], 14,-9,[56,-24],[-44,-18],[46,0],[-41,0],46,-134,{gh:0.5,aux:1}),
      ltrPose([10,-78], 11,-9,[54,-30],[-44,-20],[46,0],[-41,0],46,-130,{aux:1}),
      ltrPose([2,-80],  8,-3,[40,-22],[-39,-20],[42,0],[-36,0],46,-112,{aux:0.8})],
    seg: LTR_ARM, pad: 30, vel: ltrStep(5,10,14,170), cancel: ['S'], hit: { kb: [390,0], stun: 25, stop: 7 },
    ev: [[4,'ltrRod'],[10,'ltrGesture']] }),
  JS: ltrMove({ name: 'Voo do Boneco', time: [8, 6, 15], dmg: 46, air: true, keepMomentum: true, style: 'hide',
    desc: 'No ar, o boneco mergulha em diagonal preso às varetas compridas e volta para a mão. Alcança quem está bem abaixo e à frente.',
    poses: ['ltrApex',
      ltrPose([-6,-88],-10, 6,[30,-20],[-30,-48],[30,-40],[-33,-26],40,-110,{turn:0.16}),
      ltrPose([8,-82], 28,-12,[-22,10],[50,8],[33,-24],[-33,-40],112,36,{gh:0.52}),
      ltrPose([7,-82], 26,-10,[-24,12],[50,10],[34,-22],[-32,-34],118,40,{gh:0.3}),
      ltrPose([3,-84], 14,-3,[20,2],[10,-30],[33,-17],[-32,-20],58,-34)],
    seg: LTR_ROD, pad: 24, impulse: [[6,-60,170]], hit: { h: 'high', kb: [250,0], akb: [265,-340], stun: 21 },
    ev: [[4,'ltrRod'],[8,'ltrGesture']] }),
  JSD: ltrMove({ name: 'Cortina que Cai', time: [9, 6, 18], dmg: 54, air: true, keepMomentum: true, landEnds: true, landLag: 15, style: 'foot',
    desc: 'Mergulha com o pano aberto nas duas mãos. No pouso, uma sombra redonda se abre em volta dos pés dele, se a chama estiver acesa.',
    onLand: ltrDropCurtain,
    poses: ['ltrFall',
      ltrPose([-8,-90],-16,12,[34,-46],[-40,-46],[14,-52],[-30,-36],46,-116,{turn:0.1,aux:0.3}),
      ltrPose([7,-66], 18,-9,[44,-34],[-46,-38],[70,-2],[-22,-38],46,-120,{gh:0.68,aux:0.3}),
      ltrPose([10,-64], 22,-7,[42,-38],[-46,-40],[64,-1],[-22,-34],46,-118,{gh:0.5}),
      ltrPose([5,-68], 17,-4,[36,2],[-38,-28],[46,-10],[-38,-12],46,-112)],
    seg: LTR_LEG, pad: 26, impulse: [[8,400,240]], hit: { h: 'high', kb: [255,-370], akb: [260,650], kd: true, stop: 7, stun: 25 },
    ev: [[5,'ltrCloth'],[9,'ltrGesture']] }),
  X: ltrMove({ name: 'A Última Cena', time: [10, 5, 30], dmg: 26, cost: 100, super: true, freeze: 8, style: 'hide',
    desc: 'Se o boneco acerta, a lamparina vira a única luz do mundo e o palco vira tela. Quatro sombras cada vez maiores, um sopro, um segundo de escuro.',
    poses: ['ready', LTR_X_LOAD, LTR_X_OPEN, { ...LTR_X_OPEN, ln: 25, bl: 70 }, 'ltrShow'],
    seg: LTR_ROD, pad: 28, vel: ltrStep(3,10,15,430,130), hit: { cine: 'ltrCena', noScale: true, kb: [170,0], stun: 28, stop: 7, big: 1 },
    ev: [[3,'ltrRod'],[10,'ltrGesture']] }),
});

// ---------- A Última Cena ----------
const LTR_X_HITS = [54, 82, 112, 142];       // as quatro sombras, da menor à maior
const LTR_X_BLOW = 164, LTR_X_FINAL = 214, LTR_X_LEN = 252;

LTR_DEF.anims['cine.ltrCena'] = {
  k: [[0,LTR_X_OPEN],[14,'ltrShow','o'],[34,LTR_X_RAISE,'sine'],[46,{...LTR_X_RAISE,ba:-96,hd:-6},'sine'],
    [LTR_X_HITS[0],LTR_X_SMALL,'snap'],[64,{...LTR_X_SMALL,ba:-8},'o'],[75,{...LTR_X_RAISE,hF:[20,-30]},'sine'],
    [LTR_X_HITS[1],LTR_X_SLASH,'snap'],[92,{...LTR_X_SLASH,ba:44,ln:30},'o'],[104,LTR_X_LOAD,'sine'],
    [LTR_X_HITS[2],LTR_X_WIDE,'snap'],[122,{...LTR_X_WIDE,ba:-58,ln:-17},'o'],[134,{...LTR_X_LOAD,hip:[-14,-64],bl:34},'sine'],
    [LTR_X_HITS[3],LTR_X_GIANT,'snap'],[152,{...LTR_X_GIANT,ln:37},'o'],[159,LTR_X_BREATH,'sine'],
    [LTR_X_BLOW,'ltrBlow','snap'],[178,{p:'ltrBlow',ln:27},'o'],[196,LTR_X_LOAD,'sine'],[208,{...LTR_X_LOAD,hip:[-16,-64]},'sine'],
    [LTR_X_FINAL,LTR_X_LAST,'snap'],[224,{...LTR_X_LAST,ln:38,ba:12},'o'],[236,'ltrBow','sine'],[246,'ltrBow'],[LTR_X_LEN,'ready','sine']],
  blend: 3,
};

CINE.ltrCena = {
  len: LTR_X_LEN, aAnim: 'cine.ltrCena',
  setup(M, A, D) {
    const side = A.face, c = clamp((A.x + D.x) * 0.5, -600, 600);
    // a cena apaga as sombras da luta e devolve a chama acesa atrás dele
    Object.assign(A, { ltrLit: 1, ltrOff: 0, ltrLx: c - side * (74 + LTR_BACK), ltrXt: 0, ltrYt: 0, ltrLv: 1, ltrLy: LTR_LEVELS[1], ltrBurn: 0, ltrLeaf: null });
    if (A.ltrSh) A.ltrSh = [];
    if (D.ltrSh) D.ltrSh = [];
    const track = keys => keys.map(([f, x, y, e]) => [f, c + x * side, y, e]);
    return {
      a: [[0,A.x,A.y],...track([[14,-150,0,'o'],[40,-190,0],[50,-190,0],[54,-172,0,'o'],[76,-190,0],[82,-164,0,'o'],[106,-196,0],
        [112,-182,0,'o'],[136,-200,0],[142,-170,0,'o'],[164,-176,0],[206,-150,0],[214,-62,0,'o2'],[232,-70,0],[LTR_X_LEN,-74,0]])],
      v: [[0,D.x,D.y],...track([[14,70,0],[52,82,0],[60,104,-6,'o'],[74,100,0],[88,122,-18,'o'],[104,112,0],[118,132,-46,'o'],
        [134,120,0,'i2'],[150,150,-84,'o'],[170,142,0,'i2'],[212,60,0]])],
    };
  },
  vAnim: [[0,'ltrShade'],[24,'cineKneel'],[54,'ltrFold'],[82,'ltrShade'],[112,'ltrTossed'],[134,'cineKneel'],[142,'ltrTossed'],[170,'cineKneel'],[196,'ltrShade']],
  events: [
    [1,'ltrCenaAbre'],
    [LTR_X_HITS[0],'dmg',{dmg:28,fx:'ltrShade',sfx:'ltrGong',big:0}],
    [LTR_X_HITS[1],'dmg',{dmg:34,fx:'ltrShade',sfx:'ltrGong',big:1}],
    [LTR_X_HITS[2],'dmg',{dmg:42,fx:'ltrShade',sfx:'ltrGong',big:1}],
    [LTR_X_HITS[3],'dmg',{dmg:52,fx:'ltrShade',sfx:'ltrGong',big:1}],
    [LTR_X_BLOW,'ltrCenaSopro'],[LTR_X_FINAL,'ltrCenaFim'],[236,'ltrCenaVenia'],
  ],
  final: { f: LTR_X_FINAL, hit: { dmg: 90, stun: 40, kb: [770,-520], akb: [770,-520], stop: 18, h: 'mid', fx: 'ltrFinal', sfx: 'ltrFinal', big: 2 } },
  cam: [[0,'mid',1],[14,'mid',0.86],[38,'attacker',1.05],[50,'mid',0.86],[LTR_X_HITS[0],'victim',0.96],[74,'mid',0.84],[LTR_X_HITS[1],'victim',0.94],
    [104,'mid',0.8],[LTR_X_HITS[2],'mid',0.86],[134,'mid',0.76],[LTR_X_HITS[3],'mid',0.82],[158,'attacker',1.16],[LTR_X_BLOW + 6,'mid',0.92],
    [208,'mid',1.02],[LTR_X_FINAL,'victim',1.2],[230,'mid',0.88],[LTR_X_LEN,'mid',1]],
};
