// MoveGo (motor 5.0): o corpo humano completo sobre o solver (mg-world.js). Quinze corpos (bacia e peito formam a coluna,
// cabeça, braço, antebraço, mão, coxa, canela e pé dos dois lados) e catorze juntas, com as medidas do rig do lutador.
// A pose desenhada vira alvo: cada junta mira o ângulo relativo que a pose pede e a bacia é puxada até o quadril da pose
// por uma raiz de aceleração limitada. A força de cada junta fica em [0, 1]: golpe ativo perto de 1 (quase cinemático),
// o golpe recebido derruba a força a partir do membro atingido e ela volta em rampa, o nocaute zera tudo.
// O desenho sai da física, sempre com as partes presas (reconstrução cinemática no solver). Não depende de DOM nem de
// globais do jogo: a entrada é um esqueleto { hip, neck, sh, head, eF, hF, eB, hB, kF, fF, kB, fB, face } e o rig.
'use strict';

const MG_PARTS = ['pelvis', 'chest', 'head', 'uaF', 'faF', 'handF', 'uaB', 'faB', 'handB', 'thF', 'shF', 'footF', 'thB', 'shB', 'footB'];
const MG_PELVIS = 0, MG_CHEST = 1, MG_HEAD = 2, MG_UAF = 3, MG_FAF = 4, MG_HANDF = 5, MG_UAB = 6, MG_FAB = 7, MG_HANDB = 8;
const MG_THF = 9, MG_SHF = 10, MG_FOOTF = 11, MG_THB = 12, MG_SHB = 13, MG_FOOTB = 14;
const MG_JOINT_NAMES = ['spine', 'neck', 'shoulderF', 'elbowF', 'wristF', 'shoulderB', 'elbowB', 'wristB', 'hipF', 'kneeF', 'ankleF', 'hipB', 'kneeB', 'ankleB'];
const MG_J_SPINE = 0, MG_J_NECK = 1, MG_J_ELBOWF = 3, MG_J_ELBOWB = 6, MG_J_KNEEF = 9, MG_J_ANKLEF = 10, MG_J_KNEEB = 12, MG_J_ANKLEB = 13;
// grupos (multiplicador de força por grupo, como os multiplicadores esparsos do Physics Control)
const MG_G_CORE = 0, MG_G_HEAD = 1, MG_G_ARMF = 2, MG_G_ARMB = 3, MG_G_LEGF = 4, MG_G_LEGB = 5;

const MG_SUBSTEPS = 8;
const MG_SHOULDER_DROP = 0.07;   // ombro: 7% do tronco abaixo do pescoço (o mesmo do solvePose)
const MG_PELVIS_SHARE = 0.45;    // a bacia é 45% do tronco; o peito, o resto
const MG_DEV_MAX = 14;           // golpe ativo: desvio máximo (unidades do rig) entre o desenho e a pose das hitboxes
const MG_SAG_MIN_STR = 0.2;      // abaixo dessa força da raiz não há compensação de gravidade
const MG_SAG_MAX = 10;           // compensação máxima (unidades do rig)
const MG_DEV_JOINTS = ['hF', 'hB', 'fF', 'fB', 'head', 'neck', 'eF', 'eB', 'kF', 'kB'];
// parte cuja ponta é cada ponto acima (peça solta não conta no desvio: a pose não manda nela)
const MG_DEV_PART = [MG_FAF, MG_FAB, MG_SHF, MG_SHB, MG_HEAD, MG_CHEST, MG_UAF, MG_UAB, MG_THF, MG_THB];
const MG_DEV_ITERS = 4;          // passadas da correção de desvio (a última leva o corpo inteiro à pose)
const MG_TARGET_JUMP = 34;       // salto do alvo da raiz num quadro (u) acima do qual o corpo é transladado junto
const MG_TELEPORT = 140;         // o alvo pulou mais que isso num quadro: o corpo vai junto
const MG_HIT_SOFT = 0.22;        // força mínima das juntas do membro atingido
const MG_HIT_NEAR = 0.55;        // e das vizinhas
const MG_RECOVER = 0.035;        // volta da força por quadro (rampa)
const MG_HIT_DV_MAX = 2.2;       // o membro atingido ganha no máximo 2,2 vezes a velocidade do golpe; o resto vai ao tronco
const MG_BEND_ON = 0.15;         // cotovelo e joelho: dobra (rad) a partir da qual a pose decide o lado da dobra
const MG_ANKLE_RANGE = 1.4;       // folga do tornozelo para cada lado do ângulo reto (rad)
const MG_MU_STAND = 0.25;        // atrito do chão com o corpo em pé
const MG_BEND_MAX = 3.08;        // dobra máxima de cotovelo e joelho (176°: as poses do jogo dobram quase tudo)
const MG_FOOT_PLANT = 6;         // tornozelo da pose a menos disso do chão: o pé fica plano
const MG_PLANT_RATE = 0.2;       // pé plantado no desenho: o peso vai de 0 a 1 (e volta) nessa taxa por quadro
const MG_PLANT_REACH = 0.9995;  // a perna desenhada estica no máximo isso do comprimento (o joelho não trava reto)
const MG_REJOIN_GAP = 4;         // reencaixe: distância (u) e ângulo (rad) abaixo dos quais a junta fecha
const MG_REJOIN_ANG = 0.3;

// massa de cada parte (total ~11,2) e frequência/amortecimento do servo de cada junta (Hz, razão de amortecimento)
const MG_MASS = [2.4, 2.6, 1.0, 0.35, 0.25, 0.08, 0.35, 0.25, 0.08, 1.2, 0.55, 0.18, 1.2, 0.55, 0.18];
const MG_SERVO = [
  [12, 0.95], [8, 0.62], [9, 0.62], [10, 0.6], [7, 0.5], [9, 0.62], [10, 0.6], [7, 0.5],
  [12, 0.85], [12, 0.85], [10, 0.9], [12, 0.85], [12, 0.85], [10, 0.9],
];
const MG_JOINT_GROUP = [MG_G_CORE, MG_G_HEAD, MG_G_ARMF, MG_G_ARMF, MG_G_ARMF, MG_G_ARMB, MG_G_ARMB, MG_G_ARMB,
  MG_G_LEGF, MG_G_LEGF, MG_G_LEGF, MG_G_LEGB, MG_G_LEGB, MG_G_LEGB];
const MG_PASSIVE_DAMP = 2.5;     // atrito interno das juntas (1/s): o corpo solto não fica girando para sempre

// modos (por estado do lutador): força alvo, força da raiz, reforço de frequência e multiplicadores por grupo.
// plant: o desenho das pernas segue o pé da pose (o plantador de pés), não o pé físico (skel, plantLegOut)
const MG_MODES = {
  stand: { str: 0.85, root: 1, boost: 2.2, groups: [1, 1, 0.85, 0.85, 1, 1], plant: true },
  guard: { str: 1, root: 1, boost: 1.2, groups: [1, 1, 1, 1, 1, 1], plant: true },
  antic: { str: 0.92, root: 1, boost: 1.1, groups: [1, 1, 1, 1, 1, 1], plant: true },
  active: { str: 1, root: 1, boost: 2.2, groups: [1, 1, 1, 1, 1, 1], clamp: true },
  recover: { str: 0.75, root: 1, boost: 1, groups: [1, 0.9, 0.85, 0.85, 1, 1], plant: true },
  stun: { str: 0.5, root: 0.8, boost: 1, groups: [1, 0.55, 0.6, 0.6, 1, 1] },
  held: { str: 0.35, root: 0.6, boost: 1, groups: [1, 0.5, 0.5, 0.5, 0.8, 0.8] },
  juggle: { str: 0.12, root: 0, boost: 1, groups: [1, 0.6, 0.6, 0.6, 0.8, 0.8], loose: true, mu: 0.7 },
  ko: { str: 0, root: 0, boost: 1, groups: [1, 1, 1, 1, 1, 1], loose: true, instant: true, mu: 0.7 },
  down: { str: 0.06, root: 0, boost: 1, groups: [1, 1, 1, 1, 1, 1], loose: true, mu: 0.7 },
  getup: { str: 0.7, root: 0.8, boost: 1, groups: [1, 1, 1, 1, 1, 1] },
  cine: { str: 1, root: 1, boost: 1.8, groups: [1, 1, 1, 1, 1, 1] },
};

// estado do rig (além do mundo): força atual, força da raiz, tônus pós-golpe e o tônus de cada junta
const MG_RS_HIT = 0, MG_RS_STR = 1, MG_RS_ROOT = 2, MG_RS_LOOSE = 3, MG_RS_PCX = 4, MG_RS_PCY = 5, MG_RS_PCF = 6;
const MG_RS_RTX = 7, MG_RS_RTY = 8, MG_RS_RTF = 9, MG_RS_TONE = 10;

class MoveGoRig {
  // R: rig do lutador (makeRig); o = { substeps, weaponMass, wall }
  constructor(R, o = {}) {
    this.R = R;
    const s = R.s, lw = R.lw / 2;
    this.L = {
      pelvis: R.torso * MG_PELVIS_SHARE, chest: R.torso * (1 - MG_PELVIS_SHARE), head: R.hr + 2,
      ua: R.ua, fa: R.fa, hand: Math.max(6 * s, R.lw * 0.5), th: R.th, sh: R.sh, foot: 15 * s,
    };
    const L = this.L;
    const len = [L.pelvis, L.chest, L.head, L.ua, L.fa, L.hand, L.ua, L.fa, L.hand, L.th, L.sh, L.foot, L.th, L.sh, L.foot];
    // raio de contato com o chão (canela e pé finos: o tornozelo pisa em y = 0, como no resto do jogo)
    const rad = [lw + 2, R.tw / 2, R.hr * 0.8, lw, lw, lw * 0.8, lw, lw, lw * 0.8, lw, 1.5, 1, lw, 1.5, 1];
    this.len = len;
    this.W = new MoveGoWorld(MG_PARTS.length, MG_JOINT_NAMES.length, { substeps: o.substeps || MG_SUBSTEPS, wall: o.wall || 0 });
    const W = this.W, wm = o.weaponMass || 0;
    for (let b = 0; b < MG_PARTS.length; b++) {
      const m = MG_MASS[b] + (b === MG_HANDF ? wm : 0);
      W.addBody({ m, half: len[b] / 2, rad: rad[b], heavy: b <= MG_HEAD, mu: b === MG_FOOTF || b === MG_FOOTB ? 1.2 : 1 });
    }
    const half = b => len[b] / 2;
    const J = (parent, child, pa, ca, lim) => {
      const j = W.st[MG_H_NJ];
      const [freq, zeta] = MG_SERVO[j];
      W.addJoint(Object.assign({ parent, child, pa, ca, freq, zeta, group: MG_JOINT_GROUP[j], damp: MG_PASSIVE_DAMP }, lim || {}));
    };
    const shoulderX = half(MG_CHEST) - R.torso * MG_SHOULDER_DROP;
    J(MG_PELVIS, MG_CHEST, [half(MG_PELVIS), 0], [-half(MG_CHEST), 0], { lo: -0.6, hi: 0.6 });
    J(MG_CHEST, MG_HEAD, [half(MG_CHEST), 0], [-half(MG_HEAD), 0], { lo: -1.0, hi: 1.0 });
    for (const [ua, fa, hd] of [[MG_UAF, MG_FAF, MG_HANDF], [MG_UAB, MG_FAB, MG_HANDB]]) {
      J(MG_CHEST, ua, [shoulderX, 0], [-half(ua), 0]);
      J(ua, fa, [half(ua), 0], [-half(fa), 0], { lo: -0.1, hi: MG_BEND_MAX });
      J(fa, hd, [half(fa), 0], [-half(hd), 0], { lo: -1.2, hi: 1.2 });
    }
    for (const [th, sh, ft] of [[MG_THF, MG_SHF, MG_FOOTF], [MG_THB, MG_SHB, MG_FOOTB]]) {
      J(MG_PELVIS, th, [-half(MG_PELVIS), 0], [-half(th), 0]);
      J(th, sh, [half(th), 0], [-half(sh), 0], { lo: -MG_BEND_MAX, hi: 0.1 });
      J(sh, ft, [half(sh), 0], [-half(ft), 0], { lo: -MG_HALF_PI - MG_ANKLE_RANGE, hi: -MG_HALF_PI + MG_ANKLE_RANGE });
    }
    W.setRoot({ on: true, body: MG_PELVIS, freqLin: 7, freqAng: 8, zeta: 0.9, strength: 1, maxAccel: 60000, maxAngAccel: 2500, angular: true });
    this.nj = MG_JOINT_NAMES.length;
    // depois dos tônus: o peso do pé plantado no desenho, por perna
    this.rsPlant = MG_RS_TONE + this.nj;
    this.rs = new Float64Array(this.rsPlant + 2);
    this.rs[MG_RS_HIT] = 1; this.rs[MG_RS_STR] = 0.85; this.rs[MG_RS_ROOT] = 1; this.rs[MG_RS_PCF] = -1; this.rs[MG_RS_RTF] = -1;
    for (let j = 0; j < this.nj; j++) this.rs[MG_RS_TONE + j] = 1;
    this.floor = o.floor || 0;
    this.ready = false;
    // rascunho (não é estado)
    this.tgtAbs = new Float64Array(MG_PARTS.length);
    this.tmp = new Float64Array(4); this.ptA = new Float64Array(2); this.ptB = new Float64Array(2);
    this.lenK = new Float64Array(MG_PARTS.length).fill(1);
    this.devOut = {};
    this.hitPt = new Float64Array(2);
    this.carriesWeapon = !!o.carriesWeapon;
    this.dev = 0;
    this.lastT = null;
  }

  // ---------- alvos a partir do esqueleto ----------
  // ângulos absolutos de cada parte na pose T (rascunho tgtAbs)
  targetAngles(T) {
    const A = this.tgtAbs, face = T.face < 0 ? -1 : 1;
    const ang = (a, b) => mgAtan2(b[1] - a[1], b[0] - a[0]);
    const torso = ang(T.hip, T.neck);
    A[MG_PELVIS] = torso; A[MG_CHEST] = torso;
    A[MG_HEAD] = ang(T.neck, T.head);
    A[MG_UAF] = ang(T.sh, T.eF); A[MG_FAF] = ang(T.eF, T.hF); A[MG_HANDF] = A[MG_FAF];
    A[MG_UAB] = ang(T.sh, T.eB); A[MG_FAB] = ang(T.eB, T.hB); A[MG_HANDB] = A[MG_FAB];
    A[MG_THF] = ang(T.hip, T.kF); A[MG_SHF] = ang(T.kF, T.fF);
    A[MG_THB] = ang(T.hip, T.kB); A[MG_SHB] = ang(T.kB, T.fB);
    // pé: plano no chão quando a pose pisa; no ar, em ângulo reto com a canela
    const flat = face > 0 ? 0 : MG_PI, ground = this.floor - MG_FOOT_PLANT * this.R.s;
    A[MG_FOOTF] = T.fF[1] > ground ? flat : A[MG_SHF] - face * MG_HALF_PI;
    A[MG_FOOTB] = T.fB[1] > ground ? flat : A[MG_SHB] - face * MG_HALF_PI;
    return A;
  }

  // lado da dobra de cotovelos e joelhos e do tornozelo, pela pose (com histerese: dobra pequena não troca o lado)
  bendSides(T, A) {
    const W = this.W, face = T.face < 0 ? -1 : 1;
    // perto de ±180° (mão no ombro, calcanhar no glúteo) o sinal da dobra é ambíguo: aí o lado não troca
    const side = (j, rel, lo, hi) => {
      const a = rel < 0 ? -rel : rel;
      if (a < MG_BEND_ON || a > MG_PI - MG_BEND_ON) return;
      if (rel > 0) { W.jset(j, MG_J_LO, -lo); W.jset(j, MG_J_HI, hi); }
      else { W.jset(j, MG_J_LO, -hi); W.jset(j, MG_J_HI, lo); }
    };
    side(MG_J_ELBOWF, mgWrap(A[MG_FAF] - A[MG_UAF]), 0.1, MG_BEND_MAX);
    side(MG_J_ELBOWB, mgWrap(A[MG_FAB] - A[MG_UAB]), 0.1, MG_BEND_MAX);
    side(MG_J_KNEEF, mgWrap(A[MG_SHF] - A[MG_THF]), 0.1, MG_BEND_MAX);
    side(MG_J_KNEEB, mgWrap(A[MG_SHB] - A[MG_THB]), 0.1, MG_BEND_MAX);
    // tornozelo: o pé aponta para a frente do corpo, com folga larga (as guardas do jogo abrem muito a base)
    for (const j of [MG_J_ANKLEF, MG_J_ANKLEB]) {
      const mid = -face * MG_HALF_PI;
      W.jset(j, MG_J_LO, mid - MG_ANKLE_RANGE); W.jset(j, MG_J_HI, mid + MG_ANKLE_RANGE);
    }
  }

  // centro da bacia que a pose pede (alvo da raiz)
  rootTarget(T, A, out) {
    const h = this.L.pelvis / 2;
    out[0] = T.hip[0] + mgCos(A[MG_PELVIS]) * h;
    out[1] = T.hip[1] + mgSin(A[MG_PELVIS]) * h;
    return out;
  }

  // coloca o corpo exatamente na pose T, parado
  reset(T) {
    const W = this.W, A = this.targetAngles(T), st = W.st;
    W.joinAll();
    this.bendSides(T, A);
    for (let b = 0; b < MG_PARTS.length; b++) W.setAngle(b, A[b]);
    const r = this.rootTarget(T, A, this.ptA);
    W.bset(MG_PELVIS, MG_B_X, r[0]); W.bset(MG_PELVIS, MG_B_Y, r[1]);
    W.reconstruct();
    for (let b = 0; b < MG_PARTS.length; b++) {
      const k = W.bo(b);
      st[k + MG_B_PX] = st[k + MG_B_X]; st[k + MG_B_PY] = st[k + MG_B_Y];
      st[k + MG_B_PC] = st[k + MG_B_C]; st[k + MG_B_PS] = st[k + MG_B_S];
      st[k + MG_B_VX] = st[k + MG_B_VY] = st[k + MG_B_W] = 0;
    }
    this.applyTargets(T, A);
    W.setRoot({ x: r[0], y: r[1], a: A[MG_PELVIS] });
    W.settleTargets();
    this.rs[MG_RS_RTX] = r[0]; this.rs[MG_RS_RTY] = r[1]; this.rs[MG_RS_RTF] = st[MG_H_FRAME];
    st[MG_H_SLAM] = 0;
    this.rs[this.rsPlant] = this.rs[this.rsPlant + 1] = 1;
    this.lastT = T;
    this.ready = true;
  }

  // alvo de cada junta = ângulo relativo da pose, preso dentro do limite (o servo não briga com o limite: uma dobra de
  // 180° na pose vira a dobra máxima do lado certo, nunca a volta pelo outro lado)
  applyTargets(T, A) {
    const W = this.W, st = W.st;
    for (let j = 0; j < this.nj; j++) {
      const k = W.jo(j);
      let t = mgWrap(A[st[k + MG_J_C]] - A[st[k + MG_J_P]]);
      if (st[k + MG_J_LIM] > 0) {
        const lo = st[k + MG_J_LO], hi = st[k + MG_J_HI];
        if (t < lo || t > hi) {
          // fora do intervalo: vai para a borda mais próxima pelo círculo
          const dlo = mgWrap(lo - t), dhi = mgWrap(t - hi);
          t = (dlo < 0 ? -dlo : dlo) <= (dhi < 0 ? -dhi : dhi) ? lo : hi;
        }
      }
      W.setTarget(j, t);
    }
  }

  // ---------- passo ----------
  // T: esqueleto-alvo; mode: chave de MG_MODES; o = { dt, airborne, live }
  step(T, mode, o = {}) {
    const W = this.W, st = W.st, rs = this.rs, M = MG_MODES[mode] || MG_MODES.stand;
    if (!this.ready) this.reset(T);
    // a pose do quadro (o desenho das pernas plantadas segue ela, também no hitstop)
    this.lastT = T;
    const A = this.targetAngles(T);
    const root = this.rootTarget(T, A, this.ptA);
    // teleporte (início de round, treino, cinemática): o corpo vai junto, sem velocidade nova
    const pk = W.bo(MG_PELVIS);
    const jx = root[0] - st[pk + MG_B_X], jy = root[1] - st[pk + MG_B_Y], jump = MG_SQRT(jx * jx + jy * jy);
    if (jump > MG_TELEPORT * this.R.s * 1.5 && !M.loose) { this.reset(T); st[MG_H_SLAM] = 0; return; }
    // o alvo saltou num quadro mais do que uma passada rápida anda (reposicionamento, troca de lado, empurrão de
    // parede): o corpo vai junto, sem ganhar velocidade nem chicotear o que está pendurado nele
    if (rs[MG_RS_RTF] === st[MG_H_FRAME] && !M.loose) {
      const dx = root[0] - rs[MG_RS_RTX], dy = root[1] - rs[MG_RS_RTY];
      if (MG_SQRT(dx * dx + dy * dy) > MG_TARGET_JUMP * this.R.s) {
        W.shift(dx, dy);
        const R0 = W.OR;
        st[R0 + MG_R_TX0] += dx; st[R0 + MG_R_TY0] += dy;
      }
    }
    rs[MG_RS_RTX] = root[0]; rs[MG_RS_RTY] = root[1];
    if (o.live === false) {
      rs[MG_RS_RTF] = st[MG_H_FRAME];
      // hitstop que começa num quadro ativo: o quadro congelado tem de ser o do impacto, não o fim do preparo
      if (M.clamp) { this.bendSides(T, A); this.dev = this.clampDeviation(T, A, MG_DEV_MAX * this.R.s); }
      return;
    }
    this.bendSides(T, A);
    this.applyTargets(T, A);
    for (let i = 0; i < 2; i++) {
      const w = rs[this.rsPlant + i], want = M.plant && !o.airborne ? 1 : 0;
      rs[this.rsPlant + i] = want > w ? Math.min(want, w + MG_PLANT_RATE) : Math.max(want, w - MG_PLANT_RATE);
    }
    // força: sobe em rampa, cai na hora (nocaute zera)
    const want = M.str * rs[MG_RS_HIT];
    rs[MG_RS_STR] = M.instant || want < rs[MG_RS_STR] ? want : Math.min(want, rs[MG_RS_STR] + 0.06);
    rs[MG_RS_HIT] = Math.min(1, rs[MG_RS_HIT] + 0.03);
    rs[MG_RS_ROOT] = M.instant || M.root < rs[MG_RS_ROOT] ? M.root : Math.min(M.root, rs[MG_RS_ROOT] + 0.05);
    for (let g = 0; g < 6; g++) W.setGroup(g, M.groups[g]);
    // em pé os pés seguem a pose (que já planta e dá os passos); solto, o corpo arrasta no chão
    st[MG_H_MU] = M.mu !== undefined ? M.mu : MG_MU_STAND;
    for (let j = 0; j < this.nj; j++) {
      const t = rs[MG_RS_TONE + j] = Math.min(1, rs[MG_RS_TONE + j] + MG_RECOVER);
      // peça solta não tem músculo: as juntas de dentro dela ficam só com o atrito passivo
      W.setStrength(j, W.isFree(W.jget(j, MG_J_C)) ? 0 : rs[MG_RS_STR] * t);
      W.jset(j, MG_J_FREQ, MG_SERVO[j][0] * M.boost);
    }
    const rootStr = rs[MG_RS_ROOT] * rs[MG_RS_HIT];
    W.setRoot({ x: root[0], y: root[1] - this.sagComp(rootStr, o.dt || 1 / 60), a: A[MG_PELVIS], strength: rootStr });
    W.step(o.dt || 1 / 60);
    rs[MG_RS_RTF] = st[MG_H_FRAME];
    if (M.loose) this.assistCom(T, A, o.airborne);
    rs[MG_RS_LOOSE] = M.loose ? 1 : 0;
    this.dev = M.clamp ? this.clampDeviation(T, A, MG_DEV_MAX * this.R.s) : 0;
  }

  // a raiz é uma mola: parada, ela afunda g/k abaixo do alvo. O alvo sobe esse tanto (a pose bate e os pés não abrem)
  sagComp(str, dt) {
    if (str < MG_SAG_MIN_STR) return 0;
    const st = this.W.st, h = dt / st[MG_H_SUB], om = MG_TAU * st[this.W.OR + MG_R_FLIN], k = om * om * str;
    return mgClamp(st[MG_H_GRAV] * (1 + k * h * h) / k, 0, MG_SAG_MAX * this.R.s);
  }

  // corpo solto: no ar o centro de massa segue a trajetória da simulação (a hurtbox não pode mentir);
  // no chão só acompanha o deslize, de leve
  assistCom(T, A, airborne) {
    const W = this.W, c = W.com(this.tmp), cx = c[0], cy = c[1], cvx = c[2], cvy = c[3];
    const t = this.targetCom(T, A);
    if (airborne) {
      W.shift(t[0] - cx, t[1] - cy);
      const rs = this.rs;
      if (rs[MG_RS_PCF] === W.st[MG_H_FRAME] - 1) W.addVel((t[0] - rs[MG_RS_PCX]) * 60 - cvx, (t[1] - rs[MG_RS_PCY]) * 60 - cvy);
    } else W.shift((t[0] - cx) * 0.06, 0);
    this.rs[MG_RS_PCX] = t[0]; this.rs[MG_RS_PCY] = t[1]; this.rs[MG_RS_PCF] = W.st[MG_H_FRAME];
  }

  // centro de massa da pose (com as massas e medidas do corpo físico)
  targetCom(T, A) {
    const L = this.len;
    let x = 0, y = 0, m = 0;
    const W = this.W;
    const add = (b, p) => {
      if (W.isFree(b)) return;   // o centro de massa do mundo (com) também não conta as peças soltas
      const w = MG_MASS[b], h = L[b] / 2; x += (p[0] + mgCos(A[b]) * h) * w; y += (p[1] + mgSin(A[b]) * h) * w; m += w;
    };
    add(MG_PELVIS, T.hip);
    const nk = [T.hip[0] + mgCos(A[MG_PELVIS]) * L[MG_PELVIS], T.hip[1] + mgSin(A[MG_PELVIS]) * L[MG_PELVIS]];
    add(MG_CHEST, nk); add(MG_HEAD, T.neck);
    add(MG_UAF, T.sh); add(MG_FAF, T.eF); add(MG_HANDF, T.hF);
    add(MG_UAB, T.sh); add(MG_FAB, T.eB); add(MG_HANDB, T.hB);
    add(MG_THF, T.hip); add(MG_SHF, T.kF); add(MG_FOOTF, T.fF);
    add(MG_THB, T.hip); add(MG_SHB, T.kB); add(MG_FOOTB, T.fB);
    return [x / m, y / m];
  }

  // golpe ativo: se alguma ponta do desenho se afastar mais que maxDev da pose das hitboxes, o corpo inteiro anda o que
  // falta em direção à pose (ângulos e bacia), sem mexer na velocidade. Devolve o desvio antes da correção.
  clampDeviation(T, A, maxDev) {
    const d0 = this.deviation(T);
    let d = d0;
    // misturar ângulos não move as pontas em linha reta: algumas passadas, e na última o corpo vai inteiro para a pose
    for (let it = 0; it < MG_DEV_ITERS && d > maxDev; it++) {
      const last = it === MG_DEV_ITERS - 1;
      // no encaixe final a pose vence até o limite de ângulo: é ela que gera as hitboxes
      this.blendToPose(T, A, last ? 1 : 1 - maxDev / d, !last);
      d = this.deviation(T);
    }
    return d0;
  }
  // maior distância entre as pontas do desenho (física com a escala de osso que a pose pede) e as da pose
  deviation(T) {
    const S = this.skel(this.devOut, 0, this.lengthsFrom(T));
    let d = 0;
    const W = this.W;
    for (let i = 0; i < MG_DEV_JOINTS.length; i++) {
      if (W.isFree(MG_DEV_PART[i])) continue;
      const j = MG_DEV_JOINTS[i], ex = S[j][0] - T[j][0], ey = S[j][1] - T[j][1], e = MG_SQRT(ex * ex + ey * ey);
      if (e > d) d = e;
    }
    // arma longa presa à mão da frente (a vista a carrega girando com o antebraço): a ponta é a hitbox, então conta aqui
    if (this.carriesWeapon && T.tip && !W.isFree(MG_FAF)) {
      const q = this.carried(T, S, T.tip), ex = q[0] - T.tip[0], ey = q[1] - T.tip[1], e = MG_SQRT(ex * ex + ey * ey);
      if (e > d) d = e;
    }
    return d;
  }
  // ponto q da pose levado rigidamente com o antebraço da frente: da pose T para o desenho S
  carried(T, S, q) {
    const a = mgWrap(mgAtan2(S.hF[1] - S.eF[1], S.hF[0] - S.eF[0]) - mgAtan2(T.hF[1] - T.eF[1], T.hF[0] - T.eF[0]));
    const c = mgCos(a), s = mgSin(a), x = q[0] - T.hF[0], y = q[1] - T.hF[1];
    return [S.hF[0] + c * x - s * y, S.hF[1] + s * x + c * y];
  }
  // anda a fração k dos ângulos e da bacia em direção à pose, sem mexer nas velocidades
  blendToPose(T, A, k, limits = true) {
    const W = this.W, st = W.st;
    for (let b = 0; b < MG_PARTS.length; b++) {
      const kb = W.bo(b);
      if (st[kb + MG_B_FREE] > 0) continue;
      const a = mgAtan2(st[kb + MG_B_S], st[kb + MG_B_C]);
      W.rotate(kb, mgWrap(A[b] - a) * k);
    }
    const r = this.rootTarget(T, A, this.ptA), kp = W.bo(MG_PELVIS);
    st[kp + MG_B_X] += (r[0] - st[kp + MG_B_X]) * k;
    st[kp + MG_B_Y] += (r[1] - st[kp + MG_B_Y]) * k;
    if (limits) W.enforceLimits();
    W.reconstruct();
  }

  // ---------- reações ----------
  // parte mais perto de um ponto (distância até o segmento da cápsula); o ponto mais perto do segmento fica em hitPt
  nearestPart(px, py) {
    const W = this.W, a = this.ptA, b = this.ptB;
    let best = MG_CHEST, bd = Infinity;
    for (let i = 0; i < MG_PARTS.length; i++) {
      if (W.isFree(i)) continue;
      W.endPoint(i, -1, a); W.endPoint(i, 1, b);
      const dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy || 1;
      const u = mgClamp(((px - a[0]) * dx + (py - a[1]) * dy) / L2, 0, 1);
      const qx = a[0] + dx * u, qy = a[1] + dy * u, ex = qx - px, ey = qy - py, d = ex * ex + ey * ey;
      if (d < bd) { bd = d; best = i; this.hitPt[0] = qx; this.hitPt[1] = qy; }
    }
    return best;
  }

  // golpe recebido: impulso no membro atingido (com braço de alavanca), o excesso vai ao tronco, e a força cai a partir dali
  hit(px, py, vx, vy) {
    if (!this.ready) return -1;
    // o impulso entra no ponto do membro mais perto do contato (o ponto do evento pode estar longe da cápsula, e o braço de
    // alavanca viraria um giro absurdo)
    const W = this.W, b = this.nearestPart(px, py), m = MG_MASS[b];
    px = this.hitPt[0]; py = this.hitPt[1];
    const v = MG_SQRT(vx * vx + vy * vy) || 1;
    const total = 11.2;
    let J = v * (m + 0.12 * total);
    const cap = MG_HIT_DV_MAX * v * m;
    const rest = J > cap ? J - cap : 0;
    if (J > cap) J = cap;
    W.applyImpulse(b, px, py, vx / v * J, vy / v * J);
    if (rest > 0) {
      const core = b === MG_PELVIS ? MG_PELVIS : MG_CHEST, c = this.ptA;
      W.endPoint(core, 0, c);
      W.applyImpulse(core, c[0], c[1], vx / v * rest * 0.7, vy / v * rest * 0.7);
    }
    this.soften(b);
    this.rs[MG_RS_HIT] = Math.min(this.rs[MG_RS_HIT], 0.6);
    return b;
  }

  // tranco sem amolecer (o próprio golpe acertou: a arma e o braço recuam)
  jolt(px, py, vx, vy) {
    if (!this.ready) return;
    const b = this.nearestPart(px, py);
    this.W.applyImpulse(b, this.hitPt[0], this.hitPt[1], vx * MG_MASS[b] * 0.8, vy * MG_MASS[b] * 0.8);
  }

  // juntas do membro atingido amolecem; as vizinhas, menos
  soften(b) {
    const W = this.W, rs = this.rs;
    for (let j = 0; j < this.nj; j++) {
      const p = W.jget(j, MG_J_P), c = W.jget(j, MG_J_C);
      const near = c === b ? MG_HIT_SOFT : (p === b ? MG_HIT_SOFT + 0.1 : -1);
      if (near > 0) rs[MG_RS_TONE + j] = Math.min(rs[MG_RS_TONE + j], near);
      else if (MG_JOINT_GROUP[j] === MG_JOINT_GROUP[this.jointOf(b)]) rs[MG_RS_TONE + j] = Math.min(rs[MG_RS_TONE + j], MG_HIT_NEAR);
    }
  }
  jointOf(b) { return b === MG_PELVIS ? MG_J_SPINE : b - 1; }

  // ---------- saída ----------
  // esqueleto no formato do jogo, a partir da física. lenK: escala de cada osso (o desenho pode amassar/esticar ou
  // achatar no giro; a física mantém as medidas reais). Sempre conectado: cada ponto sai do anterior. Peça solta (junta
  // quebrada, rig.detach): sai de onde a física a deixou, com a medida real e sem o tremor do impacto; out.free marca as
  // partes soltas (bit 1 << parte) e out.starts[parte] traz o começo de cada peça que se soltou pela própria junta
  skel(out, shakeX, lenK) {
    const W = this.W, L = this.len, k = lenK || this.lenK, st = W.st;
    let free = 0, starts = null;
    const bone = (p, b, ks) => {
      const kb = W.bo(b);
      if (st[kb + MG_B_FREE] > 0) {
        free |= 1 << b; ks = 1;
        if (st[W.jo(b - 1) + MG_J_OFF] > 0) {
          const q = W.endPoint(b, -1, this.ptB);
          p = [q[0], q[1]];
          if (!starts) starts = [];
          starts[b] = p;
        }
      }
      const l = L[b] * ks;
      return [p[0] + st[kb + MG_B_C] * l, p[1] + st[kb + MG_B_S] * l];
    };
    const hp = W.endPoint(MG_PELVIS, -1, this.ptA);
    const hip = [hp[0] + (shakeX || 0), hp[1]];
    const mid = bone(hip, MG_PELVIS, k[MG_PELVIS]);
    const neck = bone(mid, MG_CHEST, k[MG_CHEST]);
    const kc = W.bo(MG_CHEST), lsh = (L[MG_CHEST] - this.R.torso * MG_SHOULDER_DROP) * k[MG_CHEST];
    const sh = [mid[0] + st[kc + MG_B_C] * lsh, mid[1] + st[kc + MG_B_S] * lsh];
    out.hip = hip; out.spine = mid; out.neck = neck; out.sh = sh;
    out.head = bone(neck, MG_HEAD, k[MG_HEAD]);
    out.eF = bone(sh, MG_UAF, k[MG_UAF]); out.hF = bone(out.eF, MG_FAF, k[MG_FAF]);
    out.eB = bone(sh, MG_UAB, k[MG_UAB]); out.hB = bone(out.eB, MG_FAB, k[MG_FAB]);
    out.kF = bone(hip, MG_THF, k[MG_THF]); out.fF = bone(out.kF, MG_SHF, k[MG_SHF]);
    out.kB = bone(hip, MG_THB, k[MG_THB]); out.fB = bone(out.kB, MG_SHB, k[MG_SHB]);
    out.fistF = bone(out.hF, MG_HANDF, k[MG_FAF]); out.fistB = bone(out.hB, MG_HANDB, k[MG_FAB]);
    const T = this.lastT, rs = this.rs;
    if (T && free === 0) {
      if (rs[this.rsPlant] > 0) this.plantLegOut(out, 'kF', 'fF', MG_THF, MG_SHF, T, rs[this.rsPlant], k);
      if (rs[this.rsPlant + 1] > 0) this.plantLegOut(out, 'kB', 'fB', MG_THB, MG_SHB, T, rs[this.rsPlant + 1], k);
    }
    out.toeF = bone(out.fF, MG_FOOTF, k[MG_SHF]); out.toeB = bone(out.fB, MG_FOOTB, k[MG_SHB]);
    out.free = free; out.starts = starts;
    return out;
  }

  // pé plantado no desenho. A raiz e os servos seguem a pose com atraso de mola, e a perna física que acompanha o
  // quadril arrasta o pé que o plantador de pés pôs no chão (o pé escorregaria andando). Com o corpo de pé, a perna
  // desenhada vai do quadril desenhado até o tornozelo da pose (misturado ao físico pelo peso w), por dois ossos, com o
  // joelho do lado da pose. Só a saída: a física continua a mesma (travar o estado brigaria com os servos da perna).
  // Direções por cosseno e seno, sem ângulo absoluto: a cena espelhada dá exatamente o desenho espelhado
  plantLegOut(out, kn, an, th, sh, T, w, k) {
    const L = this.len, hx = out.hip[0], hy = out.hip[1], p = out[an], q = T[an];
    const tx = p[0] + (q[0] - p[0]) * w, ty = p[1] + (q[1] - p[1]) * w;
    const dx = tx - hx, dy = ty - hy, d = MG_SQRT(dx * dx + dy * dy);
    if (d < 1e-6) return;
    const l1 = L[th] * k[th], l2 = L[sh] * k[sh];
    const dc = mgClamp(d, (l1 > l2 ? l1 - l2 : l2 - l1) + 1e-6, (l1 + l2) * MG_PLANT_REACH);
    const ca = mgClamp((l1 * l1 + dc * dc - l2 * l2) / (2 * l1 * dc), -1, 1), sn = MG_SQRT(1 - ca * ca);
    const kp = T[kn], side = dx * (kp[1] - hy) - dy * (kp[0] - hx) >= 0 ? 1 : -1;
    const ux = dx / d, uy = dy / d;
    const kx = hx + (ux * ca - uy * side * sn) * l1, ky = hy + (ux * side * sn + uy * ca) * l1;
    out[kn] = [kx, ky];
    out[an] = [hx + ux * dc, hy + uy * dc];
  }

  // escala de cada osso pela pose T (amassar/esticar e giro), limitada
  lengthsFrom(T) {
    const k = this.lenK, L = this.len, R = this.R;
    const d = (a, b) => { const x = b[0] - a[0], y = b[1] - a[1]; return MG_SQRT(x * x + y * y); };
    const f = (x, l) => mgClamp(x / l, 0.25, 1.5);
    const torso = f(d(T.hip, T.neck), R.torso);
    k[MG_PELVIS] = torso; k[MG_CHEST] = torso;
    k[MG_HEAD] = f(d(T.neck, T.head), L[MG_HEAD]);
    k[MG_UAF] = f(d(T.sh, T.eF), R.ua); k[MG_FAF] = f(d(T.eF, T.hF), R.fa);
    k[MG_UAB] = f(d(T.sh, T.eB), R.ua); k[MG_FAB] = f(d(T.eB, T.hB), R.fa);
    k[MG_THF] = f(d(T.hip, T.kF), R.th); k[MG_SHF] = f(d(T.kF, T.fF), R.sh);
    k[MG_THB] = f(d(T.hip, T.kB), R.th); k[MG_SHB] = f(d(T.kB, T.fB), R.sh);
    return k;
  }

  // ---------- peças que soltam ----------
  isFree(b) { return this.W.isFree(b); }
  // a parte b e tudo o que pende dela (pela ordem da árvore: a junta de cada filho vem depois da do pai)
  subtree(b) {
    const W = this.W, out = [b];
    for (let j = b; j < this.nj; j++) {
      const p = W.jget(j, MG_J_P);
      for (let i = 0; i < out.length; i++) if (out[i] === p) { out.push(W.jget(j, MG_J_C)); break; }
    }
    return out;
  }
  // solta a parte b (com o que pende dela) da junta que a prende, somando a velocidade (vx, vy) e o giro w à peça.
  // Ela cai, quica e rola sozinha; a raiz e o arrasto do corpo deixam de valer para ela
  detach(b, vx = 0, vy = 0, w = 0) {
    if (b <= 0 || b >= MG_PARTS.length || !this.ready) return false;
    const W = this.W, st = W.st, j = this.jointOf(b);
    if (W.broken(j)) return false;
    W.breakJoint(j);
    const sub = this.subtree(b);
    for (let i = 0; i < sub.length; i++) {
      const kq = W.bo(sub[i]);
      st[kq + MG_B_VX] += vx; st[kq + MG_B_VY] += vy; st[kq + MG_B_W] += w;
    }
    return true;
  }
  // leva a peça b de volta ao encaixe: anda a fração k da distância e do ângulo (a peça inteira, rígida, sem criar
  // velocidade) e fecha a junta quando chega (k = 1 fecha na hora). Devolve true quando a junta está fechada
  rejoin(b, k = 1) {
    if (b <= 0 || b >= MG_PARTS.length) return true;
    const W = this.W, st = W.st, j = this.jointOf(b);
    if (!W.broken(j)) return true;
    if (!this.ready) { W.joinJoint(j); return true; }
    const kj = W.jo(j), kp = W.bo(st[kj + MG_J_P]), kc = W.bo(b), sub = this.subtree(b);
    const want = mgAtan2(st[kp + MG_B_S], st[kp + MG_B_C]) + st[kj + MG_J_TGT];
    const da = mgWrap(want - mgAtan2(st[kc + MG_B_S], st[kc + MG_B_C])) * mgClamp(k, 0, 1);
    // gira em torno do próprio ponto de encaixe e depois anda até o encaixe do pai
    const cax = st[kj + MG_J_CAX], cay = st[kj + MG_J_CAY];
    const px = st[kc + MG_B_X] + st[kc + MG_B_C] * cax - st[kc + MG_B_S] * cay;
    const py = st[kc + MG_B_Y] + st[kc + MG_B_S] * cax + st[kc + MG_B_C] * cay;
    const cd = mgCos(da), sd = mgSin(da);
    for (let i = 0; i < sub.length; i++) {
      const kq = W.bo(sub[i]), rx = st[kq + MG_B_X] - px, ry = st[kq + MG_B_Y] - py;
      st[kq + MG_B_X] = px + rx * cd - ry * sd; st[kq + MG_B_Y] = py + rx * sd + ry * cd;
      W.rotate(kq, da);
    }
    const a = W.anchorWorld(j, this.ptA);
    const qx = st[kc + MG_B_X] + st[kc + MG_B_C] * cax - st[kc + MG_B_S] * cay;
    const qy = st[kc + MG_B_Y] + st[kc + MG_B_S] * cax + st[kc + MG_B_C] * cay;
    const kk = mgClamp(k, 0, 1), dx = (a[0] - qx) * kk, dy = (a[1] - qy) * kk;
    for (let i = 0; i < sub.length; i++) {
      const kq = W.bo(sub[i]);
      st[kq + MG_B_X] += dx; st[kq + MG_B_Y] += dy;
      // a peça chega com a velocidade do corpo (o encaixe não dá tranco)
      st[kq + MG_B_VX] = st[kp + MG_B_VX]; st[kq + MG_B_VY] = st[kp + MG_B_VY]; st[kq + MG_B_W] = st[kp + MG_B_W];
    }
    const ex = a[0] - qx - dx, ey = a[1] - qy - dy, gap = MG_SQRT(ex * ex + ey * ey);
    const left = mgWrap(want - mgAtan2(st[kc + MG_B_S], st[kc + MG_B_C]));
    // perto o bastante, fecha (a sobra some num quadro; com k < 1 a gravidade do passo não deixaria chegar a zero)
    if (kk >= 1 || (gap < MG_REJOIN_GAP * this.R.s && (left < 0 ? -left : left) < MG_REJOIN_ANG)) {
      // fecha exatamente no encaixe (sem folga de pino)
      if (gap > 0) for (let i = 0; i < sub.length; i++) { const kq = W.bo(sub[i]); st[kq + MG_B_X] += ex; st[kq + MG_B_Y] += ey; }
      W.joinJoint(j);
      return true;
    }
    return false;
  }

  // ---------- estado ----------
  snapshot() {
    const w = this.W.st, out = new Float64Array(w.length + this.rs.length + 1);
    out.set(w); out.set(this.rs, w.length); out[out.length - 1] = this.ready ? 1 : 0;
    return out;
  }
  restore(snap) {
    const n = this.W.st.length;
    this.W.st.set(snap.subarray(0, n));
    this.rs.set(snap.subarray(n, n + this.rs.length));
    this.ready = snap[snap.length - 1] > 0;
  }
  hash() { return mgHash(this.rs, this.W.hash()); }

  // desvio máximo das juntas (separação) depois do último passo: deve ser zero
  maxSeparation() {
    const W = this.W, a = this.ptA, b = this.ptB, st = W.st;
    let e = 0;
    for (let j = 0; j < this.nj; j++) {
      if (W.broken(j)) continue;
      W.anchorWorld(j, a);
      const k = W.jo(j), kc = W.bo(st[k + MG_J_C]), cc = st[kc + MG_B_C], sc = st[kc + MG_B_S];
      const cx = st[k + MG_J_CAX], cy = st[k + MG_J_CAY];
      b[0] = st[kc + MG_B_X] + cc * cx - sc * cy; b[1] = st[kc + MG_B_Y] + sc * cx + cc * cy;
      const dx = a[0] - b[0], dy = a[1] - b[1], d = MG_SQRT(dx * dx + dy * dy);
      if (d > e) e = d;
    }
    return e;
  }
}
