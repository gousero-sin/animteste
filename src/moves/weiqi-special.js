// A tigela sai da cintura numa curva curta. No supremo, os passos ocupam o tabuleiro
// enquanto as duas pedras da partida permanecem no mesmo lugar e com o mesmo tempo.
'use strict';

const WQI_SEAL_W = wqiPose([-11, -72], -8, 11, [12, 26], [14, 40], [31, 0], [-41, 0], { aux: 1 });
const WQI_SEAL_H = wqiPose([12, -68], 25, -5, [52, 30], [7, 31], [44, 0], [-39, 0], { glow: 0.85 });
const WQI_SEAL_R = wqiPose([8, -69], 29, -2, [37, 32], [19, 36], [42, 0], [-36, 0]);
const WQI_CAST_W = wqiPose([-16, -83], -13, -10, [14, -38], [-34, 26], [44, -5], [-39, 0], { aux: 1 });
const WQI_CAST_H = wqiPose([12, -75], 18, -11, [57, 5], [-48, 12], [50, 0], [-40, 0], { glow: 0.65 });
const WQI_CAST_R = wqiPose([7, -77], 19, -7, [48, 21], [-35, 22], [45, 0], [-38, 0]);
const WQI_X_STRIKE = wqiPose([20, -70], 26, -10, [58, -3], [23, 22], [63, 0], [-30, -2], { glow: 1, aux: 0.3 });
const WQI_X_RAISE = wqiPose([-9, -82], -6, -15, [26, -42], [15, 24], [32, 0], [-34, 0], { glow: 0.8, aux: 1 });
const WQI_X_WALK = wqiPose([12, -79], 11, -11, [33, -22], [17, 26], [53, -16], [-35, 0], { glow: 0.45, aux: 1 });
const WQI_X_TWO = wqiPose([9, -77], 18, -10, [14, 14], [55, -23], [52, 0], [-33, 0], { glow: 0.8 });
const WQI_X_THREE = wqiPose([14, -69], 27, -4, [41, 28], [24, 34], [69, -10], [-29, 0], { glow: 0.9 });
const WQI_X_FOUR = wqiPose([12, -81], -6, -21, [35, -37], [17, 18], [40, -9], [-28, 0], { glow: 1, aux: 1 });
const WQI_X_DROP = wqiPose([9, -74], 17, 17, [50, 26], [38, 34], [44, 0], [-36, 0], { glow: 1, aux: 0.07 });

Object.assign(MOVES.weiqi, {
  SN: wqiStrike('Primeira Pedra', 10, 3, 16, WQI_SEAL_W, WQI_SEAL_H, WQI_SEAL_R,
    { seg: WQI_ARM, pad: 19, dmg: 34, kb: [190, 0], stun: 22 },
    { special: true, cd: 30, script: wqiPlaceScript, cancel: ['X'], ev: [[10, 'wqiSetPalm']],
      desc: 'Toca o adversário com dois dedos e marca 120 unidades à frente. A cruz mostra o destino e risca a jogada se a distância até a outra pedra estiver fora da faixa.' }),
  SF: wqiStrike('Jogada Distante', 16, 4, 18, WQI_CAST_W, WQI_CAST_H, WQI_CAST_R,
    { seg: WQI_PALMS, pad: 24, dmg: 40, kb: [360, 0], stun: 25, stop: 6 },
    { family: 'silk', special: true, cd: 42, script: wqiPlaceScript, cancel: ['X'], ev: [[8, 'wqiGather', { family: 'silk' }], [16, 'wqiSetThrow']],
      desc: 'A manga estala perto do corpo e a peça cai na interseção a 360 unidades. Um golpe recebido durante o preparo pode interromper a colocação.' }),
  SD: wqiStrike('Fechar o Cerco', 9, 4, 16,
    wqiPose([-13, -58], 17, 6, [10, 32], [-17, 31], [40, 0], [-42, 0]),
    wqiPose([18, -52], 34, -14, [61, 22], [17, 37], [54, 0], [-39, 0]),
    wqiPose([13, -57], 28, -6, [49, 27], [10, 33], [50, 0], [-37, 0]),
    { seg: WQI_ARM, dmg: 38, kb: [230, 0], h: 'low' },
    { family: 'snow', special: true, cancel: ['X'],
      desc: 'Palma baixa de perto. Com o rival entre as duas pedras, anuncia um pulso de 18 quadros que gasta o par. Salte, atravesse uma ponta ou tome uma peça para escapar.' }),
  'SD~C': {
    name: 'Fechar o Cerco — Duas Liberdades', special: true, hidden: true, s: 18, a: 1, r: 24,
    anim: [[0, 'ready'], [5, { ...WQI_SEAL_W, hF: [28, -10], hB: [16, 36] }, 'o'],
      [11, { ...WQI_X_RAISE, glow: 0.7, hF: [34, -23], hB: [30, 4] }, 'sine'],
      [16, { ...WQI_X_RAISE, hip: [-8, -72], hF: [22, -30], hB: [46, 4] }, 'o'],
      [18, { ...WQI_X_DROP, hip: [4, -66], ln: 23, hF: [57, 25], hB: [30, 30] }, 'snap'],
      [25, { ...WQI_X_DROP, glow: 0.26, hF: [43, 29], hB: [21, 36] }, 'o'], [43, 'ready', 'sine']],
    hits: [], script: wqiCaptureScript,
  },
  SU: wqiStrike('Coluna Aberta', 7, 6, 23,
    wqiPose([-11, -66], 23, 3, [26, 27], [-18, 35], [37, 0], [-42, 0]),
    wqiPose([19, -83], 3, -20, [37, -46], [31, -12], [43, 0], [-34, 0]),
    wqiPose([17, -84], -12, -19, [21, -56], [22, -15], [44, 0], [-32, 0]),
    { seg: WQI_PALMS, pad: 31, dmg: 67, stun: 31, kb: [125, -805], akb: [125, -880], stop: 8, big: 1 },
    { family: 'copper', special: true, cancel: ['X'],
      desc: 'Ergue a tampa junto ao antebraço, começa à altura do peito e termina acima da cabeça. Intercepta quem tenta saltar a linha sem colocar uma casa nova.' }),
  SB: wqiStrike('Voltar a Jogada', 8, 4, 15,
    wqiPose([-14, -71], -10, 6, [21, -7], [3, 37], [34, 0], [-44, 0], { aux: 0.66 }),
    wqiPose([-5, -77], 10, -4, [59, -2], [-33, 34], [43, 0], [-46, -2], { aux: 0.15 }),
    wqiPose([-20, -70], -13, 11, [49, 6], [-18, 42], [28, 0], [-58, 0], { aux: 0.7 }),
    { seg: WQI_ARM, pad: 22, dmg: 35, kb: [310, 0], stun: 21 },
    { family: 'silk', special: true, cancel: ['X'], script: wqiRecallScript,
      vel: [[0, 0], [7, 0], [8, 0], [9, -376], [19, -376], [24, 0]],
      desc: 'Estende a palma enquanto abandona a posição. A peça mais antiga retorna à tigela no quadro oito e o recuo abre distância para preparar outra linha.' }),
  HD: wqiStrike('Corte na Base', 12, 5, 20,
    wqiPose([-18, -54], 20, 12, [36, 38], [-4, 46], [17, 0], [-64, 0]),
    wqiPose([22, -37], 44, -16, [36, 15], [-20, 35], [96, -12], [-27, 0]),
    wqiPose([20, -41], 49, -13, [27, 24], [-22, 39], [87, -2], [-37, 0]),
    { seg: WQI_KICK, pad: 28, dmg: 66, kb: [420, -205], stun: 29, h: 'low', kd: true, stop: 8, big: 1 },
    { family: 'snow', vel: [[0, 0], [8, 0], [10, 380], [15, 190], [18, 0]], cancel: ['X'], tierCancel: false,
      desc: 'Desce o peso sobre a perna firme e varre a base do rival. Derruba quem demora dentro do anel para tomar a pedra mais próxima.' }),
  HB: wqiStrike('Ceder Terreno', 11, 5, 18,
    wqiPose([-16, -76], -15, 14, [5, 20], [-45, 24], [29, 0], [-46, 0], { turn: -0.26 }),
    wqiPose([16, -72], 28, -9, [45, 11], [52, 3], [53, 0], [-40, 0]),
    wqiPose([14, -74], 18, -6, [62, 11], [35, 24], [53, 0], [-34, 0]),
    { seg: WQI_PALMS, pad: 26, dmg: 65, kb: [720, 0], stun: 29, bstun: 14, stop: 8, big: 1 },
    { family: 'lacquer', cancel: ['X'], tierCancel: false,
      desc: 'Gira a tigela para fora da linha e completa o movimento com o ombro baixo. Empurra para longe e devolve espaço para colocar as pedras.' }),
  JS: wqiStrike('Manga sobre o Rio', 7, 6, 15,
    wqiPose([-4, -86], -12, -8, [8, -40], [-41, 12], [22, -37], [-26, -30]),
    wqiPose([12, -81], 21, -9, [43, -9], [57, 9], [43, -34], [-30, -17]),
    wqiPose([11, -81], 24, -8, [32, 12], [54, 24], [45, -29], [-36, -9]),
    { seg: WQI_PALMS, pad: 26, dmg: 52, kb: [360, -150], akb: [390, -340], h: 'high', stop: 7 },
    { special: true, air: true, family: 'silk', landLag: 8,
      desc: 'Abre a manga de tinta num arco amplo em pleno salto. Pode disputar o caminho horizontal sobre a linha sem arriscar as pedras já colocadas.' }),
  JSD: wqiStrike('Ponto de Queda', 7, 13, 19,
    wqiPose([0, -88], 5, 9, [24, -27], [19, -10], [32, -65], [-17, -46]),
    wqiPose([12, -80], 22, -5, [38, 44], [43, 39], [57, -31], [-18, -9]),
    wqiPose([6, -75], 32, -1, [36, 37], [30, 37], [46, -18], [-34, -5]),
    { seg: [WQI_KNEE, WQI_PALMS[1]], pad: 30, dmg: 63, kb: [220, 0], akb: [180, 610], kd: true, h: 'high', stop: 8, big: 1 },
    { special: true, air: true, family: 'lacquer', impulse: [[7, 1000, 240]], landEnds: true, landLag: 13,
      desc: 'Recolhe a sandália e cai com o joelho à frente da tampa. A descida derruba quem estiver embaixo e deixa Qiu exposto no pouso.',
      onLand(M, F) { emit(M, 'mvfx', F, { name: 'wqiLandPrint', mv: 'JSD' }); } }),
  X: wqiStrike('A Última Interseção', 11, 4, 31, WQI_X_RAISE, WQI_X_STRIKE, WQI_X_DROP,
    { seg: WQI_ARM, pad: 29, dmg: 12, kb: [40, 0], stun: 38, g: 36, stop: 10, big: 2, cine: 'wqiUltima' },
    { special: true, super: true, cost: 100, freeze: 9, family: 'copper', ev: [[3, 'wqiXSeal'], [11, 'wqiSetPalm']],
      desc: 'A palma confirmada abre um tabuleiro de laca sob a neve. Em quatro interseções Qiu conduz o rival até a última casa livre e deixa a peça cair sobre a tampa.' }),
});

const WQI_CINE_STEPS = [30, 49, 70, 94];
const WQI_CINE_HITS = [WQI_X_STRIKE, WQI_X_TWO, WQI_X_THREE, WQI_X_FOUR];
const WQI_CINE_FINAL = 137;
const WQI_CINE_LEN = 165;

WQI_DEF.anims['cine.wqiBoard'] = {
  k: [[0, WQI_X_STRIKE], [14, WQI_X_RAISE, 'sine'],
    ...WQI_CINE_STEPS.flatMap((f, i) => [[f - 8, WQI_X_WALK, 'o'], [f, WQI_CINE_HITS[i], 'snap'], [f + 5, WQI_CINE_HITS[i]]]),
    [110, { ...WQI_X_RAISE, hd: 6, hB: [30, 30] }, 'o'], [129, { ...WQI_X_RAISE, aux: 1, hF: [27, -31], hB: [31, 24] }, 'sine'],
    [WQI_CINE_FINAL, WQI_X_DROP, 'snap'], [147, { ...WQI_X_DROP, glow: 0.35 }, 'o'], [WQI_CINE_LEN, 'ready', 'sine']],
  blend: 2,
};

CINE.wqiUltima = {
  len: WQI_CINE_LEN, aAnim: 'cine.wqiBoard',
  vAnim: [[0, 'cineHit'], [23, 'wqiAtari'], [44, 'hitHigh'], [65, 'hitLow'], [90, 'airHit'], [110, 'wqiAtari'], [132, 'wqiTomado']],
  setup(M, A, D) {
    const face = A.face;
    const limit = ARENA.half - ARENA.wallPad - 80;
    const x = clamp(A.x, -limit + (face < 0 ? 410 : 0), limit - (face > 0 ? 410 : 0));
    const a = [[0, A.x, A.y], [17, x, 0, 'sine']];
    const v = [[0, D.x, D.y], [17, x + face * 95, 0, 'sine']];
    const offsets = [35, 99, 184, 242];
    const heights = [0, -16, 0, -35];
    WQI_CINE_STEPS.forEach((f, k) => {
      a.push([f - 7, x + face * (offsets[k] - 19), heights[k] - 14, 'o'], [f, x + face * offsets[k], heights[k], 'o']);
      v.push([f, x + face * (offsets[k] + 91), heights[k] - (k === 3 ? 42 : 8), 'o']);
    });
    a.push([112, x + face * 239, 0], [WQI_CINE_FINAL, x + face * 248, 0], [WQI_CINE_LEN, x + face * 248, 0]);
    v.push([117, x + face * 345, -5, 'i2'], [WQI_CINE_FINAL, x + face * 360, 0, 'o']);
    emit(M, 'wqiBoardAnchor', A, { px: x, py: 0, target: D.slot, side: face });
    return { a, v };
  },
  events: [
    [2, 'wqiBoardOpen'], [15, 'wqiBoardGrid'],
    ...WQI_CINE_STEPS.flatMap((f, k) => [[f, 'wqiBoardPoint', { k }], [f, 'dmg', { dmg: 36, fx: 'wqiCopper', sfx: 'wqiBoardStep', big: 1 }]]),
    [110, 'wqiBoardSilence'], [129, 'wqiBoardDrop'], [WQI_CINE_FINAL + 2, 'wqiBoardWave'],
  ],
  final: { f: WQI_CINE_FINAL, hit: { dmg: 114, stun: 40, kb: [860, -470], akb: [820, -520], wb: true, stop: 16, fx: 'wqiCapture', sfx: 'wqiBoardFinal', big: 2 } },
  cam: [[0, 'mid', 1.03], [16, 'mid', 0.76], [30, 'victim', 1.03], [49, 'mid', 0.96], [70, 'attacker', 1.06],
    [94, 'mid', 0.86], [113, 'attacker', 1.21], [129, 'mid', 0.9], [137, 'victim', 1.13], [156, 'mid', 0.88]],
};

// CPU (ficha §6). O pulso sai 18 quadros depois do aperto e não toca quem está caído ou nos 18 primeiros quadros do
// levantar; então a jogada forte é o despertar: com o rival no chão entre as duas pedras, o SD sai no último quadro
// do chão ou nos quatro primeiros do levantar e o pulso chega na janela vulnerável antes de ele andar. No meio da
// luta, só com o rival preso 20 quadros ou mais (atordoado, desequilibrado, preso no fim de um golpe). As pedras vão
// ao piso nos tempos mortos: rival no chão, preso ou longe. Uma ponta tomada pede o HD ou outra pedra.
const WQI_AI = { capture: 0.85, bait: 0.3, place: 0.6, second: 0.15, secondDist: 170, far: 0.025, cut: 0.06, cross: 0.08, open: 0.1, baitDist: 0, hop: 0.01, defend: 0.25 };

// quadros que o rival ainda fica preso (sem poder saltar nem andar)
function wqiCpuStuck(O) {
  if (['parried', 'gbreak', 'frozen', 'thaw'].includes(O.st)) return Math.max(0, (O.stunT || 20) - O.sf);
  if (O.st === 'hitstun') return Math.max(0, O.stunT - O.sf);
  if (O.st === 'down') return 34 - O.sf + 24;
  if (O.st === 'getup') return 24 - O.sf;
  if (O.st === 'juggle') return 40;
  if (O.st === 'attack' && O.mv) { const mv = moveOf(O); return mv ? Math.max(0, mv.total - O.mf) : 0; }
  return 0;
}

// o despertar: o pulso cai entre o 18º e o 23º quadro do levantar
const wqiCpuWake = O => (O.st === 'down' && O.sf >= 32) || (O.st === 'getup' && O.sf <= 3);

// onde o rolamento de levantar termina (ST.tech: 520 u/s decaindo até o 22º quadro)
function wqiCpuLanding(O) {
  if (O.st !== 'tech') return O.x;
  let dx = 0;
  for (let k = O.sf + 1; k < 22; k++) dx += 520 * (1 - k / 22) / 60;
  const lim = ARENA.half - ARENA.wallPad;
  return clamp(O.x + O.face * (O.techDir || 1) * dx, -lim, lim);
}

// a jogada que fecha o cerco: a peça nova cai do outro lado do rival em relação à que fica no piso
function wqiCpuPlace(F, O, time, ox = O.x) {
  const stay = (F.wqiStones || []).at(-1);
  for (const id of ['SN', 'SF']) {
    if (F.cd[id] > 0 || CHARS[F.char].moves[id].total > time) continue;
    const plan = wqiStonePlan(F, WQI_PLACEMENT[id]);
    if (!plan.valid || Math.abs(plan.x - ox) <= WQI_RADIUS + 12) continue;
    if (stay && (plan.x - ox) * (stay.x - ox) >= 0) continue;
    return id;
  }
  return null;
}

function wqiCpuHook(AI, M, F, O, dist) {
  if (O.hp <= 0) return undefined;
  const R = () => aiRand(AI);
  const stones = F.wqiStones || [];
  const stuck = wqiCpuStuck(O);
  const grounded = O.y > -1 && !['prejump', 'air', 'juggle', 'tech'].includes(O.st);
  // no rolamento, o cerco mira onde ele vai parar: o pulso chega logo que o rolamento acaba
  if (O.st === 'tech' && O.sf >= 3 && O.sf <= 5 && stones.length === 2) {
    const end = wqiCpuLanding(O);
    const ok = wqiLiberties(F, end).closed && stones.every(st => Math.abs(st.x - end) > WQI_RADIUS + 10 && st.life > 24);
    if (ok && R() < WQI_AI.capture) return aiPress(AI, F, 'SD');
  }
  // encurralado: atravessa por cima do rival em dois saltos (o segundo é o passo no ponto invisível)
  const fwd = O.x > F.x ? IN.RIGHT : IN.LEFT;
  if (Math.abs(F.x) > ARENA.half - ARENA.wallPad - 110 && Math.sign(F.x) !== Math.sign(O.x - F.x) && dist < 170 && O.st !== 'attack' && R() < WQI_AI.cross) {
    AI.plan = [{ bits: IN.UP | fwd, n: 3 }, { bits: fwd, n: 11 }, { bits: IN.UP | fwd, n: 2 }, { bits: fwd, n: 14 }];
    return 0;
  }
  // o rival cai de cima perto demais: recua em dois saltos e deixa o pouso dele no meio das pedras
  if (O.y < -80 && O.vy > 0 && dist < 190 && R() < WQI_AI.cross * 0.6) {
    const back = fwd === IN.RIGHT ? IN.LEFT : IN.RIGHT;
    AI.plan = [{ bits: IN.UP | back, n: 3 }, { bits: back, n: 10 }, { bits: IN.UP | back, n: 2 }, { bits: back, n: 12 }];
    return 0;
  }
  // a liberdade disputada: o rival parado em cima de uma pedra está a meio caminho de tomá-la (12 quadros). Perto,
  // o Qiu o tira dali com o golpe mais rápido que alcança; longe e com a outra pedra viva, troca a pedra de lugar
  const held = stones.find(st => st.contest >= 4 && Math.abs(st.x - O.x) <= WQI_RADIUS);
  if (held && grounded && O.st !== 'attack' && R() < WQI_AI.defend) {
    if (dist < 120) return aiPress(AI, F, 'L1');
    if (dist < 170) return aiPress(AI, F, 'KF');
    const id = wqiCpuPlace(F, O, 99);
    if (id && stones.length === 1) return aiPress(AI, F, id);
  }
  // a entrada pelo alto: dois saltos para a frente e a Queda da Tampa sobre quem ficou parado no chão
  if (dist > 220 && dist < 330 && grounded && O.st !== 'attack' && R() < WQI_AI.hop) {
    AI.plan = [{ bits: IN.UP | fwd, n: 3 }, { bits: fwd, n: 9 }, { bits: IN.UP | fwd, n: 2 }, { bits: fwd, n: 10 },
      { bits: (F2, O2) => (O2.y - F2.y > 70 && Math.abs(O2.x - F2.x) < 150 ? IN.HEAVY | IN.DOWN : fwd), n: 6 }];
    return 0;
  }
  const lib = wqiLiberties(F, O.x);
  if (lib.closed && stones.length === 2) {
    const edge = stones.some(st => Math.abs(st.x - O.x) <= WQI_RADIUS + 6);
    const fresh = stones.every(st => st.life > WQI_CAPTURE_FRAME + 2);
    if (fresh && !edge && grounded && wqiCpuWake(O) && R() < WQI_AI.capture) return aiPress(AI, F, 'SD');
    if (fresh && !edge && grounded && O.st === 'hitstun' && stuck >= 20 && R() < WQI_AI.capture) return aiPress(AI, F, 'SD');
    if (fresh && !edge && grounded && O.st !== 'down' && O.st !== 'getup' && stuck >= 22 && R() < WQI_AI.capture * 0.6) return aiPress(AI, F, 'SD');
    if (fresh && !edge && grounded && dist > WQI_AI.baitDist && O.st !== 'attack' && R() < WQI_AI.bait) return aiPress(AI, F, 'SD');
    if (edge && dist < 150 && !(F.cd.HD > 0) && R() < WQI_AI.cut) return aiPress(AI, F, 'HD');
    if (O.st === 'down' || O.st === 'getup') return undefined;
  }
  // tempo morto: rival no chão (o despertar ainda vai chegar), preso, ou muito longe
  if (O.st === 'tech') {
    const id = wqiCpuPlace(F, O, 30 - O.sf, wqiCpuLanding(O));
    if (id && R() < WQI_AI.place) return aiPress(AI, F, id);
    return undefined;
  }
  const helpless = O.st === 'down' || (['hitstun', 'parried', 'gbreak', 'frozen', 'thaw'].includes(O.st) && grounded);
  const time = O.st === 'down' ? 34 - O.sf + 2 : helpless ? stuck : O.st === 'attack' && dist > 260 ? stuck : 0;
  if (time >= 26 || O.st === 'down') {
    const id = wqiCpuPlace(F, O, time + 6);
    if (id && R() < WQI_AI.place) return aiPress(AI, F, id);
  }
  // a abertura: com o rival a meia distância e sem pedras, a primeira perto e a distante logo atrás dele
  if (!stones.length && dist >= 250 && dist <= 330 && grounded && O.st !== 'attack' && !(F.cd.SN > 0) && !(F.cd.SF > 0) && R() < WQI_AI.open) {
    AI.plan = [{ bits: slotBits(F, 'SN'), n: 2 }, { bits: 0, n: 27 }, { bits: slotBits(F, 'SF'), n: 2 }, { bits: 0, n: 4 }];
    return 0;
  }
  // a segunda pedra fecha o rival que ficou entre ela e a primeira, de longe e sem golpe dele no caminho
  if (stones.length === 1 && dist > WQI_AI.secondDist && O.st !== 'attack' && grounded) {
    const id = wqiCpuPlace(F, O, 99);
    if (id && R() < WQI_AI.second) return aiPress(AI, F, id);
  }
  if (dist > 330 && stones.length < 2 && O.st !== 'attack') {
    const id = wqiCpuPlace(F, O, 99);
    if (id && R() < WQI_AI.far) return aiPress(AI, F, id);
  }
  return undefined;
}

AI_PLUS.weiqi = {
  plan: 'poke', range: 140, keep: 190,
  poke: ['L1', 'LF', 'K', 'KD', 'LD', 'KF'], far: [], mid: ['HF', 'KF', 'LF'], approach: ['HF', 'KF', 'LF'],
  antiAir: ['SU', 'HU', 'LU', 'KU'],
  // a Ponte Oblíqua (KF › KF2 › KCF) fica fora das rotas: é a de maior dano, então o nível alto a repetia sem parar
  // (8,7 KF por partida) e o rival aprendia a bloquear; com ela fora, o nível 8 foi de 37,9% a 40,6% (semente 300, N=2)
  combos: [['L1', 'L2', 'LC'], ['LF', 'LF2', 'LCF'], ['LD', 'LD2', 'LCD'], ['LU', 'LU2', 'LCU'], ['LB', 'LB2', 'LCB'], ['K', 'K2', 'KC'],
    ['KD', 'KD2', 'KCD'], ['KU', 'KU2', 'KCU'], ['KB', 'KB2', 'KCB'], ['L1', 'L2', 'H'], ['K', 'HF'], ['L1', 'L2', 'HU']],
  punish: [['L1', 'L2', 'LC'], ['K', 'K2', 'KC'], ['HF'], ['L1', 'L2', 'H'], ['LF', 'LF2', 'LCF'], ['KD', 'KD2', 'KCD']],
  aiHook: wqiCpuHook,
};
