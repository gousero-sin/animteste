// Lentera, o Mestre das Sombras (id lentera, prefixo ltr) · Fenômenos · motor 5.0 — a luz e os golpes de base.
//
// A LUZ É UMA CONTA. A lamparina é um ponto do palco (ltrLx, altura ltrLy) que só os especiais dele movem. Todo golpe com
// a marca `ltrShadow` lança, no quadro do golpe do corpo, uma segunda batida: a sombra do ponto que bateu (a mão, o pé ou
// o boneco de couro), projetada pela chama até o chão, ou até a parede quando o raio sobe ou passa do fim do palco. O
// tamanho e o atraso saem da mesma razão de distâncias: perto da chama a sombra é enorme e lenta; longe, curta e rápida.
//   m = dist(chama, sombra) / dist(chama, punho), de 1 a 4 · atraso 4 + 5m · meia largura 26m · altura 44m · 55% do dano
// O RIVAL RESPONDE: no meio do caminho ele tapa a luz (não há sombra); batendo na chama ele a apaga (300 quadros vivos, e
// as sombras no ar somem com ela); e a sombra se bloqueia, se apara e respeita reflexo e invulnerabilidade a projétil.
// O estado fica em números no próprio lutador (o replay copia com structuredClone); quem anda tudo é o gerente
// PROJ.ltrMestre (moves/lentera-extra.js), depois dos dois lutadores, para o espelho dar igual nos dois lados.
// Alturas são positivas para cima; F.y do motor é negativo no ar.
'use strict';

const LTR_LEVELS = [90, 260, 430];       // as três alturas da lamparina
const LTR_BACK = 150, LTR_PUSH = 220;    // onde ela nasce (atrás dele) e quanto o SF empurra
const LTR_PUSH_T = 14, LTR_LEVEL_T = 10, LTR_MOVE_T = 12;
const LTR_FLAME_R = 26, LTR_RELIGHT = 300;
const LTR_M_MIN = 1, LTR_M_MAX = 4, LTR_SH_W = 26, LTR_SH_H = 44, LTR_SH_K = 0.55;
const LTR_SH_ON = 3, LTR_SH_FADE = 9, LTR_SH_CAP = 2;
const LTR_SWEEP_V = 17, LTR_LEAF_T = 30, LTR_LEAF_W = 30;
const LTR_SKY = 700;                     // sombra na parede acima disto não existe
const LTR_TORSO_R = 20, LTR_TORSO_GAP = 46;

// ---------- geometria ----------
// a sombra do ponto (Px, Py) pela chama (Lx, Ly): no chão (wall 0) ou na parede (±1); null quando o raio vai para o céu
function ltrProject(Lx, Ly, Px, Py) {
  const W = ARENA.half, dx = Px - Lx, dh = Ly - Py;
  if (dh > 0) {
    const r = Ly / dh, x = Lx + dx * r;
    if (x >= -W && x <= W) return { x, y: 0, wall: 0, m: clamp(r, LTR_M_MIN, LTR_M_MAX) };
  }
  if (Math.abs(dx) < 1) return null;
  const side = dx > 0 ? 1 : -1, r = (side * W - Lx) / dx, y = Ly - dh * r;
  if (y > LTR_SKY || r <= 0) return null;
  return { x: side * W, y: Math.max(0, y), wall: side, m: clamp(r, LTR_M_MIN, LTR_M_MAX) };
}
const ltrDelay = m => Math.round(4 + 5 * m);
// a caixa que acerta (e que a vista desenha): em pé no chão, ou deitada na parede para dentro do palco
function ltrShadowBox(sh) {
  const w = LTR_SH_W * sh.m, h = LTR_SH_H * sh.m * (sh.sw ? 0.6 : 1);
  if (!sh.wall) return [sh.x - w, -h, w * 2, h];
  return [sh.wall > 0 ? sh.x - h : sh.x, -(sh.y + w), h, w * 2];
}
// menor distância ao quadrado entre dois segmentos (só + − × ÷)
function ltrSegDist2(ax, ay, bx, by, cx, cy, dx, dy) {
  const ux = bx - ax, uy = by - ay, vx = dx - cx, vy = dy - cy, wx = ax - cx, wy = ay - cy;
  const a = ux * ux + uy * uy, b = ux * vx + uy * vy, c = vx * vx + vy * vy, d = ux * wx + uy * wy, e = vx * wx + vy * wy;
  const D = a * c - b * b;
  let s = D > 1e-9 ? clamp((b * e - c * d) / D, 0, 1) : 0;
  const t = c > 1e-9 ? clamp((b * s + e) / c, 0, 1) : 0;
  if (a > 1e-9) s = clamp((b * t - d) / a, 0, 1);
  const px = wx + ux * s - vx * t, py = wy + uy * s - vy * t;
  return px * px + py * py;
}
// a cápsula do tronco do rival (deitado ela fica rente ao chão)
function ltrTorso(O) {
  const s = charOf(O).R.s * sizeOf(O), y = -O.y, lying = O.st === 'down' || O.st === 'koDown';
  return lying ? [O.x - 40 * s, y + 14, O.x + 40 * s, y + 14, LTR_TORSO_R * s] : [O.x, y + 66 * s, O.x, y + 138 * s, LTR_TORSO_R * s];
}
// o rival está no meio do caminho da luz? O fim do raio (perto do punho) não conta: ali é o próprio golpe encostando nele
function ltrBlocked(O, Lx, Ly, Px, Py) {
  const dx = Px - Lx, dy = Py - Ly, L = MG_SQRT(dx * dx + dy * dy);
  if (L <= LTR_TORSO_GAP) return false;
  const k = (L - LTR_TORSO_GAP) / L, T = ltrTorso(O);
  return ltrSegDist2(Lx, Ly, Lx + dx * k, Ly + dy * k, T[0], T[1], T[2], T[3]) < T[4] * T[4];
}
// o ponto do corpo que faz a sombra de um golpe, no quadro do primeiro ativo, no referencial do corpo (x à frente, altura)
const LTR_POINTS = {};
function ltrPoint(F, id) {
  if (LTR_POINTS[id]) return LTR_POINTS[id];
  const C = charOf(F), mv = C.moves[id];
  const S = sampleSkel(C, C.anims[mv.animId], mv.ltrAt || mv.s), p = S[mv.ltrShadow] || S.hF;
  return LTR_POINTS[id] = [p[0], -p[1]];
}
// para onde a sombra do golpe `id` vai: durante o preparo soma o passo que ainda falta. Só leitura (vista, IA e gerente)
function ltrAim(F, id, started) {
  if (!F.ltrLit) return null;
  const mv = charOf(F).moves[id], q = ltrPoint(F, id);
  let dx = 0;
  if (mv.vel) for (let f = (started ? F.mf : 0) + 1; f <= mv.s; f++) dx += velAt(mv.vel, f) / 60;
  const px = F.x + F.face * (q[0] + dx), py = q[1] - F.y;
  const sh = ltrProject(F.ltrLx, F.ltrLy, px, py);
  if (!sh) return null;
  sh.px = px; sh.py = py; sh.sw = mv.ltrSweep ? 1 : 0;
  return sh;
}

// ---------- estado ----------
function ltrInit(M, F) {
  if (F.ltrRound === M.round) return;
  Object.assign(F, {
    ltrRound: M.round, ltrLx: F.x - F.face * LTR_BACK, ltrLy: LTR_LEVELS[1], ltrLv: 1, ltrLit: 1, ltrOff: 0,
    ltrXt: 0, ltrDx: 0, ltrYt: 0, ltrDy: 0, ltrBurn: 0, ltrSh: [], ltrLeaf: null, ltrCastAt: -1,
  });
}
// começa um movimento da chama em x (t quadros) ou para outro nível
function ltrMoveX(F, x, t) {
  const lim = ARENA.half - 20;
  F.ltrXt = t; F.ltrDx = (clamp(x, -lim, lim) - F.ltrLx) / t;
}
function ltrMoveLevel(F, lv) {
  F.ltrLv = clamp(lv, 0, LTR_LEVELS.length - 1);
  F.ltrYt = LTR_LEVEL_T; F.ltrDy = (LTR_LEVELS[F.ltrLv] - F.ltrLy) / LTR_LEVEL_T;
}

// ---------- peças de golpe ----------
const LTR_ARM = ['sh', 'eF', 'hF', 'fistF'];
const LTR_BACK_ARM = ['sh', 'eB', 'hB'];
const LTR_ROD = ['hB', 'tip'];
const LTR_ELBOW = ['sh', 'eF', 'hF'];
const LTR_LEG = ['kF', 'fF', 'toeF'];
const LTR_BACK_LEG = ['kB', 'fB', 'toeB'];
const LTR_DUET = [LTR_ARM, LTR_ROD];
// o som de cada toque (o impacto do mesmo nome mora em fx/lentera.js)
const LTR_SOUND = { hand: 'ltrTap', hide: 'ltrHide', horn: 'ltrHorn', foot: 'ltrFoot', heavy: 'ltrThud', shade: 'ltrGong' };

function ltrHit(f, n, dmg, seg, pad, options = {}) {
  const { style = 'hand', ...more } = options;
  return { f, n, dmg, seg, pad, stun: 18, bstun: 11, stop: 5, kb: [170, 0],
    fx: 'ltr' + style[0].toUpperCase() + style.slice(1), sfx: LTR_SOUND[style], ...more };
}
// todo golpe tem cinco poses próprias: de onde parte, o recolhimento, o impacto, a sobra do gesto e a soltura
function ltrMove({ name, desc, time: [s, a, r], dmg, poses: [origin, wind, strike, linger, release], seg, pad, hit, style = 'hand',
  vel, cancel, ev, end, ...rules }) {
  const far = s + a, total = far + r;
  return {
    name, desc, s, a, r,
    anim: [[0, origin], [Math.ceil(s * 0.55), wind, 'o'], [s, strike, 'snap'], [far - 1, linger, 'o'],
      [far + Math.floor(r * 0.5), release, 'o'], [total, end || (rules.air ? 'ltrFall' : 'ready'), 'sine']],
    hits: [ltrHit(s, a, dmg, seg, pad, { style, ...hit })],
    ev: ev || [[s, 'ltrGesture']],
    ...(vel ? { vel } : {}), ...(cancel ? { cancel } : {}), ...rules,
  };
}
// o passo: cresce antes do contato e assenta quando o gesto termina
function ltrStep(wind, strike, linger, speed, settle = 0) {
  return [[0, 0], [wind, 0], [strike, speed], [linger, settle], [linger + 4, 0]];
}

MOVES.lentera = {
  // os dedos que guiam as varetas estalam no rosto do rival
  L1: ltrMove({ name: 'Estalo de Dedos', time: [4, 3, 9], dmg: 28,
    poses: ['ready',
      ltrPose([-11,-83],  4, 2,[13,-14],[-34,-26],[31,0],[-35,0],46,-106),
      ltrPose([ 3,-80], 18,-9,[60,-17],[-41,-12],[39,0],[-37,0],46,-126,{gh:0.25}),
      ltrPose([ 5,-79], 20,-7,[57,-11],[-41,-11],[41,0],[-37,0],46,-122),
      ltrPose([ 0,-82], 15,-5,[41,-8],[-38,-18],[37,0],[-34,0],46,-110)],
    seg: LTR_ARM, pad: 20, hit: { kb: [112,0] }, cancel: ['L2'], vel: ltrStep(1,4,6,120) }),
  // o cabo de chifre desce de trás para a frente: o boneco dá a primeira bicada
  L2: ltrMove({ name: 'Vareta de Chifre', time: [5, 3, 10], dmg: 31, style: 'horn',
    poses: [ltrPose([4,-79], 18,-7,[56,-12],[-40,-14],[40,0],[-37,0],46,-122),
      ltrPose([-7,-80],  2, 6,[34,8],[-16,-46],[38,0],[-38,0],42,-118,{turn:0.14}),
      ltrPose([10,-76], 23,-10,[-8,22],[44,-18],[46,0],[-39,0],50,-8,{gh:0.38}),
      ltrPose([12,-76], 24,-8,[-10,25],[43,-6],[46,0],[-38,0],50,24),
      ltrPose([4,-81], 14,-2,[24,6],[14,-24],[41,0],[-35,0],46,-42)],
    seg: LTR_ROD, pad: 21, hit: { kb: [138,0], stun: 21 }, cancel: ['LC'], vel: ltrStep(2,5,8,150) }),
  // a palma aberta empurra a tela invisível: a sombra dela é uma mão enorme
  H: ltrMove({ name: 'Mão na Tela', time: [11, 4, 14], dmg: 72, style: 'heavy', ltrShadow: 'hF',
    poses: ['ready',
      ltrPose([-15,-77], -9, 8,[-14,-36],[-40,-14],[34,0],[-49,0],44,-134,{turn:0.22}),
      ltrPose([18,-68], 33,-15,[65,-2],[-46,0],[56,0],[-47,-5],44,-168,{sq:0.97,gh:0.55}),
      ltrPose([19,-68], 36,-13,[62,8],[-46,3],[57,0],[-46,-3],44,-172),
      ltrPose([9,-74], 22,-6,[42,8],[-40,-12],[48,0],[-36,0],46,-124)],
    seg: LTR_ARM, pad: 25, hit: { kb: [330,0], stun: 25, stop: 8 }, vel: ltrStep(5,11,14,150), cancel: ['S'] }),
  // o soco baixo, da altura do quadril: com a chama rente ao chão, a sombra dele atravessa o palco
  HF: ltrMove({ name: 'Golpe de Caixa', time: [14, 4, 15], dmg: 66, style: 'heavy', ltrShadow: 'hF',
    poses: ['ready',
      ltrPose([-17,-60], 14,-6,[-20,26],[-36,-20],[22,0],[-52,0],44,-116,{turn:0.36}),
      ltrPose([29,-52], 41,-24,[62,28],[-48,-8],[68,0],[-46,-8],44,-164,{gh:0.6}),
      ltrPose([28,-53], 38,-21,[60,30],[-48,-4],[66,0],[-45,-6],44,-168),
      ltrPose([8,-72], 22,-6,[38,18],[-38,-14],[47,0],[-37,0],46,-120)],
    seg: LTR_ARM, pad: 24, hit: { kb: [400,0], stun: 28, stop: 8 }, vel: ltrStep(5,13,18,260,60), cancel: ['X'] }),
  // o braço sobe com o boneco: antiaéreo do corpo, e a sombra mais comprida do elenco de golpes dele
  HU: ltrMove({ name: 'Gesto Alto', time: [10, 4, 15], dmg: 56, style: 'hide', ltrShadow: 'tip',
    poses: ['ready',
      ltrPose([-9,-59], 30,-9,[32,28],[-24,30],[34,0],[-43,0],38,-150),
      ltrPose([8,-91], -8,-19,[-16,30],[43,-44],[37,0],[-35,-9],50,-66,{sq:1.05,gh:0.55}),
      ltrPose([5,-89],-13,-16,[-20,24],[22,-62],[37,0],[-36,-4],50,-100),
      ltrPose([1,-80],  4, 0,[14,12],[-10,-48],[35,0],[-34,0],46,-116)],
    seg: [LTR_BACK_ARM, LTR_ROD], pad: 25, hit: { h: 'high', kb: [205,-610], stun: 33, stop: 7 }, vel: ltrStep(4,8,13,220), cancel: ['S'] }),
  // a fenda do sarongue abre e o pé sai por ela
  K: ltrMove({ name: 'Pé na Fenda', time: [6, 3, 11], dmg: 35, style: 'foot',
    poses: ['ready',
      ltrPose([-8,-83], 10,-8,[28,-10],[-42,-10],[28,-38],[-32,0],46,-128),
      ltrPose([7,-82],-14, 6,[34,-12],[-46,-14],[86,-50],[-27,0],46,-146,{gh:0.22}),
      ltrPose([8,-81],-10, 5,[32,-8],[-46,-10],[83,-42],[-28,0],46,-142),
      ltrPose([1,-80],  4,-3,[30,-10],[-40,-16],[48,-12],[-31,0],46,-116)],
    seg: LTR_LEG, pad: 19, hit: { kb: [152,0], stun: 21 }, vel: ltrStep(2,6,8,120), cancel: ['K2'] }),
  // a poeira do proscênio: a ponta do pé risca o chão
  KD: ltrMove({ name: 'Poeira de Ribalta', time: [7, 3, 12], dmg: 31, style: 'foot',
    poses: ['ready',
      ltrPose([-12,-63], 26,-8,[32,10],[-42,4],[27,-12],[-45,0],42,-140,{turn:0.12}),
      ltrPose([2,-50], 28,-16,[26,28],[-46,-14],[87,-7],[-40,0],44,-152,{gh:0.36}),
      ltrPose([4,-51], 24,-12,[20,30],[-45,-10],[83,-5],[-36,0],44,-150),
      ltrPose([3,-66], 18,-5,[32,10],[-40,-14],[47,0],[-33,0],46,-120)],
    seg: LTR_LEG, pad: 20, hit: { h: 'low', kb: [150,0], stun: 22 }, vel: ltrStep(3,7,9,110), cancel: ['KD2'] }),
};
