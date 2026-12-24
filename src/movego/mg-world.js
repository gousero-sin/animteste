// MoveGo (motor 5.0): solver XPBD de corpos rígidos em 2D (Müller et al., 2020; Macklin et al., 2016/2019), em JS puro.
// Cada corpo é uma cápsula (centro, rotação guardada como par cos/sin, velocidade linear e angular). As juntas são
// dobradiças: prender ponto com compliance zero, limite de ângulo duro e um servo angular (PD implícito na forma XPBD,
// com o modelo de dados do Physics Control da Unreal: frequência, razão de amortecimento, torque máximo, multiplicador
// de velocidade-alvo, modo aceleração e multiplicador por grupo). Muitos substeps com uma iteração cada.
// Nenhuma parte se separa no desenho: o esqueleto de saída é reconstruído a partir da raiz, do ângulo de cada corpo e
// da medida do osso (mg-rig.js, skel). O estado em si fica puramente XPBD: reconstruir posições aqui dentro só
// transladaria corpos (sem girar), e isso injeta energia; a folga física das juntas fica na casa de centésimos.
// Todo o estado mora num único Float64Array (snapshot, histórico e rollback são uma cópia); a trigonometria é a de
// mg-math.js e a ordem de iteração é fixa, então o mesmo passo dá o mesmo resultado bit a bit em qualquer navegador.
'use strict';

// ---------- formato do estado ----------
// cabeçalho
const MG_H_SUB = 0, MG_H_GRAV = 1, MG_H_FLOOR = 2, MG_H_WALL = 3, MG_H_FRAME = 4, MG_H_MU = 5, MG_H_REST = 6;
const MG_H_REST_MIN = 7, MG_H_LDAMP = 8, MG_H_SLAM = 9, MG_H_SLAMX = 10, MG_H_NB = 11, MG_H_NJ = 12;
const MG_H_SIZE = 16;
// corpo
const MG_B_X = 0, MG_B_Y = 1, MG_B_C = 2, MG_B_S = 3, MG_B_VX = 4, MG_B_VY = 5, MG_B_W = 6;
const MG_B_PX = 7, MG_B_PY = 8, MG_B_PC = 9, MG_B_PS = 10, MG_B_IM = 11, MG_B_II = 12, MG_B_RAD = 13, MG_B_HALF = 14;
const MG_B_GRAV = 15, MG_B_MU = 16, MG_B_HEAVY = 17, MG_B_M = 18, MG_B_I = 19, MG_B_CONTACT = 20;
// FREE = 1: o corpo não está ligado ao corpo 0 por juntas inteiras (peça solta ou raiz de outra árvore). A raiz, o
// arrasto (shift, addVel) e o centro de massa só valem para os ligados
const MG_B_FREE = 21;
const MG_BS = 24;
// junta
const MG_J_P = 0, MG_J_C = 1, MG_J_PAX = 2, MG_J_PAY = 3, MG_J_CAX = 4, MG_J_CAY = 5, MG_J_LIM = 6, MG_J_LO = 7, MG_J_HI = 8;
const MG_J_TGT = 9, MG_J_TGT0 = 10, MG_J_FREQ = 11, MG_J_ZETA = 12, MG_J_STR = 13, MG_J_MAXT = 14, MG_J_ACCEL = 15;
const MG_J_VELM = 16, MG_J_GROUP = 17, MG_J_ERR = 18, MG_J_TORQ = 19, MG_J_PDAMP = 20, MG_J_SERVO = 21, MG_J_PINERR = 22;
const MG_J_OFF = 23;      // 1 = junta solta: sem pino, sem servo, sem limite (a peça cai e rola sozinha)
const MG_JS = 28;
// grupos de juntas (multiplicador de força por grupo)
const MG_GROUPS = 8;
// raiz: arrasto do corpo-raiz até um alvo cinemático (posição e ângulo), limitado em aceleração
const MG_R_ON = 0, MG_R_BODY = 1, MG_R_TX = 2, MG_R_TY = 3, MG_R_TA = 4, MG_R_TX0 = 5, MG_R_TY0 = 6, MG_R_TA0 = 7;
const MG_R_FLIN = 8, MG_R_FANG = 9, MG_R_ZETA = 10, MG_R_STR = 11, MG_R_MAXA = 12, MG_R_MAXW = 13, MG_R_VELM = 14;
const MG_R_ANG = 15, MG_R_ERR = 16;
const MG_RS = 20;

const MG_EPS = 1e-12;
const MG_PIN_ITERS = 3;   // passadas de pino por substep
const MG_W_MAX = 90;      // giro máximo de um corpo (rad/s): 0,19 rad por substep a 8 substeps

class MoveGoWorld {
  // maxBodies e maxJoints fixam o tamanho do estado; o = { substeps, gravity, floor, wall, mu, rest, restMin, linDamp,
  // state }. Com state (um Float64Array do tamanho certo), o mundo passa a operar sobre ele sem reiniciar nada: é assim
  // que a simulação guarda o mundo em M (que o replay copia com structuredClone) e volta a usá-lo a cada quadro
  constructor(maxBodies, maxJoints, o = {}) {
    this.maxB = maxBodies; this.maxJ = maxJoints;
    this.OB = MG_H_SIZE;
    this.OJ = this.OB + maxBodies * MG_BS;
    this.OG = this.OJ + maxJoints * MG_JS;
    this.OR = this.OG + MG_GROUPS;
    const size = this.OR + MG_RS;
    if (o.state) {
      // (sem instanceof: a cópia do replay pode vir de outro contexto)
      const ok = Object.prototype.toString.call(o.state) === '[object Float64Array]' && o.state.length === size;
      if (!ok) throw new Error('MoveGo: estado de tamanho errado');
      this.st = o.state;
    } else {
      this.st = new Float64Array(size);
      const st = this.st;
      st[MG_H_SUB] = o.substeps || 8;
      st[MG_H_GRAV] = o.gravity !== undefined ? o.gravity : 2600;
      st[MG_H_FLOOR] = o.floor !== undefined ? o.floor : 0;
      st[MG_H_WALL] = o.wall !== undefined ? o.wall : 0;        // 0 = sem paredes
      st[MG_H_MU] = o.mu !== undefined ? o.mu : 0.7;
      st[MG_H_REST] = o.rest !== undefined ? o.rest : 0.3;
      st[MG_H_REST_MIN] = o.restMin !== undefined ? o.restMin : 260;
      st[MG_H_LDAMP] = o.linDamp !== undefined ? o.linDamp : 0.05;
      for (let g = 0; g < MG_GROUPS; g++) st[this.OG + g] = 1;
      st[this.OR + MG_R_BODY] = 0;
      st[this.OR + MG_R_VELM] = 1;
    }
    // rascunho do substep (não é estado: recalculado a cada substep)
    const nc = maxBodies * 2 + 4;
    this.cB = new Int32Array(nc); this.cRx = new Float64Array(nc); this.cRy = new Float64Array(nc);
    this.cNx = new Float64Array(nc); this.cNy = new Float64Array(nc); this.cLam = new Float64Array(nc);
    this.nC = 0;
    this.vPre = new Float64Array(maxBodies * 3);
    // só da montagem (ordem da árvore)
    this.hasParent = new Uint8Array(maxBodies);
    this.isRoot = new Uint8Array(maxBodies);
  }

  // mundo sobre um estado já montado (uma cópia do st de outro mundo com as mesmas capacidades)
  static adopt(st, maxBodies, maxJoints) { return new MoveGoWorld(maxBodies, maxJoints, { state: st }); }

  get nb() { return this.st[MG_H_NB]; }
  get nj() { return this.st[MG_H_NJ]; }
  bo(b) { return this.OB + b * MG_BS; }
  jo(j) { return this.OJ + j * MG_JS; }

  // ---------- montagem ----------
  // cápsula ao longo do eixo x local, de -half a +half. o = { m, half, rad, x, y, a, grav, mu, heavy, I, root }
  // root: raiz de outra árvore no mesmo mundo (peças avulsas; fica FREE, fora da assistência da raiz)
  addBody(o) {
    const st = this.st, b = st[MG_H_NB];
    if (b >= this.maxB) throw new Error('MoveGo: corpos demais');
    const k = this.bo(b), m = o.m, half = o.half || 0, rad = o.rad || 0;
    const L = half * 2;
    const I = o.I !== undefined ? o.I : m * (L * L / 12 + rad * rad / 4) + 1e-6;
    st[k + MG_B_M] = m; st[k + MG_B_I] = I;
    st[k + MG_B_IM] = m > 0 ? 1 / m : 0;
    st[k + MG_B_II] = m > 0 ? 1 / I : 0;
    st[k + MG_B_HALF] = half; st[k + MG_B_RAD] = rad;
    st[k + MG_B_GRAV] = o.grav !== undefined ? o.grav : 1;
    st[k + MG_B_MU] = o.mu !== undefined ? o.mu : 1;
    st[k + MG_B_HEAVY] = o.heavy ? 1 : 0;
    st[k + MG_B_FREE] = b === 0 ? 0 : 1;
    if (o.root) this.isRoot[b] = 1;
    st[MG_H_NB] = b + 1;
    this.setPose(b, o.x || 0, o.y || 0, o.a || 0);
    return b;
  }

  // dobradiça entre parent e child (o pai precisa já ser a raiz ou filho de uma junta anterior: ordem da árvore)
  // o = { parent, child, pa: [x, y], ca: [x, y], lo, hi, freq, zeta, strength, maxTorque, accel, velMult, group, damp }
  addJoint(o) {
    const st = this.st, j = st[MG_H_NJ];
    if (j >= this.maxJ) throw new Error('MoveGo: juntas demais');
    const p = o.parent, c = o.child;
    if (c <= 0 || c >= st[MG_H_NB] || p < 0 || p >= st[MG_H_NB]) throw new Error('MoveGo: junta com corpo inválido');
    if (this.hasParent[c]) throw new Error('MoveGo: corpo com dois pais');
    if (p !== 0 && !this.hasParent[p] && !this.isRoot[p]) throw new Error('MoveGo: junta fora da ordem da árvore');
    this.hasParent[c] = 1;
    const k = this.jo(j);
    st[k + MG_J_P] = p; st[k + MG_J_C] = c;
    st[k + MG_J_PAX] = o.pa[0]; st[k + MG_J_PAY] = o.pa[1];
    st[k + MG_J_CAX] = o.ca[0]; st[k + MG_J_CAY] = o.ca[1];
    const lim = o.lo !== undefined && o.hi !== undefined;
    st[k + MG_J_LIM] = lim ? 1 : 0;
    st[k + MG_J_LO] = lim ? o.lo : 0; st[k + MG_J_HI] = lim ? o.hi : 0;
    st[k + MG_J_FREQ] = o.freq || 0;
    st[k + MG_J_ZETA] = o.zeta !== undefined ? o.zeta : 1;
    st[k + MG_J_STR] = o.strength !== undefined ? o.strength : 1;
    st[k + MG_J_MAXT] = o.maxTorque || 0;
    st[k + MG_J_ACCEL] = o.accel === false ? 0 : 1;
    st[k + MG_J_VELM] = o.velMult !== undefined ? o.velMult : 1;
    st[k + MG_J_GROUP] = o.group || 0;
    st[k + MG_J_PDAMP] = o.damp !== undefined ? o.damp : 0;
    st[k + MG_J_SERVO] = o.freq > 0 ? 1 : 0;
    const rel = this.relAngle(j);
    st[k + MG_J_TGT] = st[k + MG_J_TGT0] = rel;
    st[MG_H_NJ] = j + 1;
    this.updateFree();
    return j;
  }

  // ---------- juntas que soltam ----------
  // FREE de cada corpo pela ordem da árvore: ligado = o pai ligado e a junta inteira
  updateFree() {
    const st = this.st, nb = st[MG_H_NB], nj = st[MG_H_NJ];
    for (let b = 0; b < nb; b++) st[this.bo(b) + MG_B_FREE] = b === 0 ? 0 : 1;
    for (let j = 0; j < nj; j++) {
      const k = this.jo(j);
      if (st[k + MG_J_OFF] > 0) continue;
      if (st[this.bo(st[k + MG_J_P]) + MG_B_FREE] === 0) st[this.bo(st[k + MG_J_C]) + MG_B_FREE] = 0;
    }
  }
  breakJoint(j) { this.st[this.jo(j) + MG_J_OFF] = 1; this.updateFree(); }
  joinJoint(j) { this.st[this.jo(j) + MG_J_OFF] = 0; this.updateFree(); }
  joinAll() {
    for (let j = 0; j < this.st[MG_H_NJ]; j++) this.st[this.jo(j) + MG_J_OFF] = 0;
    this.updateFree();
  }
  broken(j) { return this.st[this.jo(j) + MG_J_OFF] > 0; }
  isFree(b) { return this.st[this.bo(b) + MG_B_FREE] > 0; }

  // ---------- acesso ----------
  setPose(b, x, y, a) {
    const st = this.st, k = this.bo(b), c = mgCos(a), s = mgSin(a);
    st[k + MG_B_X] = st[k + MG_B_PX] = x;
    st[k + MG_B_Y] = st[k + MG_B_PY] = y;
    st[k + MG_B_C] = st[k + MG_B_PC] = c;
    st[k + MG_B_S] = st[k + MG_B_PS] = s;
    st[k + MG_B_VX] = st[k + MG_B_VY] = st[k + MG_B_W] = 0;
  }
  setAngle(b, a) {
    const st = this.st, k = this.bo(b);
    st[k + MG_B_C] = mgCos(a); st[k + MG_B_S] = mgSin(a);
  }
  angle(b) { const k = this.bo(b); return mgAtan2(this.st[k + MG_B_S], this.st[k + MG_B_C]); }
  // ponta da cápsula: side -1 = proximal, +1 = distal
  endPoint(b, side, out) {
    const st = this.st, k = this.bo(b), h = st[k + MG_B_HALF] * side;
    out[0] = st[k + MG_B_X] + st[k + MG_B_C] * h;
    out[1] = st[k + MG_B_Y] + st[k + MG_B_S] * h;
    return out;
  }
  // ponto preso da junta, no mundo (pelo lado do pai)
  anchorWorld(j, out) {
    const st = this.st, k = this.jo(j), p = this.bo(st[k + MG_J_P]);
    const c = st[p + MG_B_C], s = st[p + MG_B_S], ax = st[k + MG_J_PAX], ay = st[k + MG_J_PAY];
    out[0] = st[p + MG_B_X] + c * ax - s * ay;
    out[1] = st[p + MG_B_Y] + s * ax + c * ay;
    return out;
  }
  // ângulo do filho medido a partir do pai, em (-π, π]
  relAngle(j) {
    const st = this.st, k = this.jo(j), p = this.bo(st[k + MG_J_P]), c = this.bo(st[k + MG_J_C]);
    const cp = st[p + MG_B_C], sp = st[p + MG_B_S], cc = st[c + MG_B_C], sc = st[c + MG_B_S];
    return mgAtan2(sc * cp - cc * sp, cc * cp + sc * sp);
  }
  setTarget(j, a) { this.st[this.jo(j) + MG_J_TGT] = a; }
  setStrength(j, s) { this.st[this.jo(j) + MG_J_STR] = s; }
  setGroup(g, mul) { this.st[this.OG + g] = mul; }
  jget(j, f) { return this.st[this.jo(j) + f]; }
  jset(j, f, v) { this.st[this.jo(j) + f] = v; }
  bget(b, f) { return this.st[this.bo(b) + f]; }
  bset(b, f, v) { this.st[this.bo(b) + f] = v; }

  // raiz: o = { on, body, x, y, a, freqLin, freqAng, zeta, strength, maxAccel, maxAngAccel, velMult, angular }
  setRoot(o) {
    const st = this.st, R = this.OR;
    if (o.on !== undefined) st[R + MG_R_ON] = o.on ? 1 : 0;
    if (o.body !== undefined) st[R + MG_R_BODY] = o.body;
    if (o.x !== undefined) st[R + MG_R_TX] = o.x;
    if (o.y !== undefined) st[R + MG_R_TY] = o.y;
    if (o.a !== undefined) st[R + MG_R_TA] = o.a;
    if (o.freqLin !== undefined) st[R + MG_R_FLIN] = o.freqLin;
    if (o.freqAng !== undefined) st[R + MG_R_FANG] = o.freqAng;
    if (o.zeta !== undefined) st[R + MG_R_ZETA] = o.zeta;
    if (o.strength !== undefined) st[R + MG_R_STR] = o.strength;
    if (o.maxAccel !== undefined) st[R + MG_R_MAXA] = o.maxAccel;
    if (o.maxAngAccel !== undefined) st[R + MG_R_MAXW] = o.maxAngAccel;
    if (o.velMult !== undefined) st[R + MG_R_VELM] = o.velMult;
    if (o.angular !== undefined) st[R + MG_R_ANG] = o.angular ? 1 : 0;
  }
  // alvo anterior = atual (sem velocidade de alvo no primeiro passo, depois de um teleporte ou de um reset)
  settleTargets() {
    const st = this.st, R = this.OR;
    for (let j = 0; j < st[MG_H_NJ]; j++) { const k = this.jo(j); st[k + MG_J_TGT0] = st[k + MG_J_TGT]; }
    st[R + MG_R_TX0] = st[R + MG_R_TX]; st[R + MG_R_TY0] = st[R + MG_R_TY]; st[R + MG_R_TA0] = st[R + MG_R_TA];
  }

  // impulso num ponto do mundo (golpe): muda a velocidade linear e a angular do corpo
  applyImpulse(b, px, py, jx, jy) {
    const st = this.st, k = this.bo(b);
    const im = st[k + MG_B_IM], ii = st[k + MG_B_II];
    st[k + MG_B_VX] += jx * im; st[k + MG_B_VY] += jy * im;
    st[k + MG_B_W] += ii * ((px - st[k + MG_B_X]) * jy - (py - st[k + MG_B_Y]) * jx);
  }

  // centro de massa e velocidade dele: out = [x, y, vx, vy]
  com(out) {
    const st = this.st, n = st[MG_H_NB];
    let x = 0, y = 0, vx = 0, vy = 0, m = 0;
    for (let b = 0; b < n; b++) {
      const k = this.bo(b), w = st[k + MG_B_M];
      if (st[k + MG_B_FREE] > 0) continue;
      x += st[k + MG_B_X] * w; y += st[k + MG_B_Y] * w; vx += st[k + MG_B_VX] * w; vy += st[k + MG_B_VY] * w; m += w;
    }
    out[0] = x / m; out[1] = y / m; out[2] = vx / m; out[3] = vy / m;
    return out;
  }
  // arrasta o corpo ligado junto sem criar velocidade (all: também as peças soltas, para mover o mundo inteiro)
  shift(dx, dy, all = false) {
    const st = this.st, n = st[MG_H_NB];
    for (let b = 0; b < n; b++) {
      const k = this.bo(b);
      if (!all && st[k + MG_B_FREE] > 0) continue;
      st[k + MG_B_X] += dx; st[k + MG_B_Y] += dy; st[k + MG_B_PX] += dx; st[k + MG_B_PY] += dy;
    }
  }
  addVel(dvx, dvy) {
    const st = this.st, n = st[MG_H_NB];
    for (let b = 0; b < n; b++) {
      const k = this.bo(b);
      if (st[k + MG_B_FREE] > 0) continue;
      st[k + MG_B_VX] += dvx; st[k + MG_B_VY] += dvy;
    }
  }

  snapshot() { return this.st.slice(); }
  restore(snap) { this.st.set(snap); }
  hash() { return mgHash(this.st); }

  // ---------- passo ----------
  step(dt) {
    const st = this.st, n = st[MG_H_SUB], h = dt / n;
    st[MG_H_SLAM] = 0;
    for (let i = 0; i < n; i++) this.substep(h, i / n, (i + 1) / n);
    for (let j = 0; j < st[MG_H_NJ]; j++) { const k = this.jo(j); st[k + MG_J_TGT0] = st[k + MG_J_TGT]; }
    const R = this.OR;
    st[R + MG_R_TX0] = st[R + MG_R_TX]; st[R + MG_R_TY0] = st[R + MG_R_TY]; st[R + MG_R_TA0] = st[R + MG_R_TA];
    st[MG_H_FRAME] += 1;
    mgCanon(st);
  }

  // Ordem: contato, servos e limites, raiz, e só então os pinos. Assim tudo o que abre uma junta (o chão empurrando, o
  // limite girando um corpo em torno do próprio centro) é fechado pelo pino com as massas certas, virando giro de verdade.
  // Depois dos pinos, uma passada final de limites (os pinos podem girar um corpo além do limite) antes da velocidade.
  substep(h, u0, u1) {
    this.integrate(h);
    this.solveContacts();
    const nj = this.st[MG_H_NJ];
    for (let j = 0; j < nj; j++) this.solveAngular(j, h, u0, u1);
    this.solveRoot(h, u0, u1);
    for (let it = 0; it < MG_PIN_ITERS; it++) for (let j = 0; j < nj; j++) this.solvePin(j);
    this.enforceLimits();
    this.updateVelocities(h);
    this.solveVelocities(h);
  }

  integrate(h) {
    const st = this.st, n = st[MG_H_NB], g = st[MG_H_GRAV], damp = 1 / (1 + st[MG_H_LDAMP] * h), vp = this.vPre;
    for (let b = 0; b < n; b++) {
      const k = this.bo(b);
      vp[b * 3] = st[k + MG_B_VX]; vp[b * 3 + 1] = st[k + MG_B_VY]; vp[b * 3 + 2] = st[k + MG_B_W];
      st[k + MG_B_PX] = st[k + MG_B_X]; st[k + MG_B_PY] = st[k + MG_B_Y];
      st[k + MG_B_PC] = st[k + MG_B_C]; st[k + MG_B_PS] = st[k + MG_B_S];
      st[k + MG_B_CONTACT] = 0;
      if (st[k + MG_B_IM] === 0) continue;
      st[k + MG_B_VY] += g * st[k + MG_B_GRAV] * h;
      st[k + MG_B_VX] *= damp; st[k + MG_B_VY] *= damp;
      // teto de giro: acima de π por substep a velocidade angular derivada do ângulo embrulharia
      const w = st[k + MG_B_W];
      if (w > MG_W_MAX) st[k + MG_B_W] = MG_W_MAX; else if (w < -MG_W_MAX) st[k + MG_B_W] = -MG_W_MAX;
      st[k + MG_B_X] += st[k + MG_B_VX] * h;
      st[k + MG_B_Y] += st[k + MG_B_VY] * h;
      this.rotate(k, st[k + MG_B_W] * h);
    }
  }

  // gira o corpo (offset k no estado) por um ângulo e renormaliza o par cos/sin
  rotate(k, d) {
    if (d === 0) return;
    const st = this.st, cd = mgCos(d), sd = mgSin(d), c = st[k + MG_B_C], s = st[k + MG_B_S];
    const nc = c * cd - s * sd, ns = s * cd + c * sd, inv = 1 / MG_SQRT(nc * nc + ns * ns);
    st[k + MG_B_C] = nc * inv; st[k + MG_B_S] = ns * inv;
  }

  // prender ponto (compliance zero)
  solvePin(j) {
    const st = this.st, kj = this.jo(j);
    if (st[kj + MG_J_OFF] > 0) return;
    const kp = this.bo(st[kj + MG_J_P]), kc = this.bo(st[kj + MG_J_C]);
    const cp = st[kp + MG_B_C], sp = st[kp + MG_B_S], cc = st[kc + MG_B_C], sc = st[kc + MG_B_S];
    const pax = st[kj + MG_J_PAX], pay = st[kj + MG_J_PAY], cax = st[kj + MG_J_CAX], cay = st[kj + MG_J_CAY];
    const rpx = cp * pax - sp * pay, rpy = sp * pax + cp * pay;
    const rcx = cc * cax - sc * cay, rcy = sc * cax + cc * cay;
    const dx = (st[kc + MG_B_X] + rcx) - (st[kp + MG_B_X] + rpx);
    const dy = (st[kc + MG_B_Y] + rcy) - (st[kp + MG_B_Y] + rpy);
    const C = MG_SQRT(dx * dx + dy * dy);
    if (C < MG_EPS) return;
    const nx = dx / C, ny = dy / C;
    const crp = rpx * ny - rpy * nx, crc = rcx * ny - rcy * nx;
    const imp = st[kp + MG_B_IM], iip = st[kp + MG_B_II], imc = st[kc + MG_B_IM], iic = st[kc + MG_B_II];
    const w = imp + iip * crp * crp + imc + iic * crc * crc;
    if (w < MG_EPS) return;
    const dl = -C / w;
    st[kc + MG_B_X] += imc * dl * nx; st[kc + MG_B_Y] += imc * dl * ny;
    this.rotate(kc, iic * crc * dl);
    st[kp + MG_B_X] -= imp * dl * nx; st[kp + MG_B_Y] -= imp * dl * ny;
    this.rotate(kp, -iip * crp * dl);
  }

  // servo (PD implícito) e limite de ângulo de uma junta
  solveAngular(j, h, u0, u1) {
    const st = this.st, kj = this.jo(j);
    if (st[kj + MG_J_OFF] > 0) { st[kj + MG_J_TORQ] = 0; return; }
    const kp = this.bo(st[kj + MG_J_P]), kc = this.bo(st[kj + MG_J_C]);
    const iip = st[kp + MG_B_II], iic = st[kc + MG_B_II], w = iip + iic;
    if (w < MG_EPS) return;
    const cp = st[kp + MG_B_C], sp = st[kp + MG_B_S], cc = st[kc + MG_B_C], sc = st[kc + MG_B_S];
    let rel = mgAtan2(sc * cp - cc * sp, cc * cp + sc * sp);
    const str = st[kj + MG_J_STR] * st[this.OG + st[kj + MG_J_GROUP]];
    st[kj + MG_J_TORQ] = 0;
    if (st[kj + MG_J_SERVO] > 0 && str > 0) {
      const t0 = st[kj + MG_J_TGT0], span = mgWrap(st[kj + MG_J_TGT] - t0);
      const ta = t0 + span * u1, tb = t0 + span * u0;
      const C = mgWrap(rel - ta);
      // quanto a junta já andou neste substep, descontada a parte que acompanha a velocidade do alvo
      const pcp = st[kp + MG_B_PC], psp = st[kp + MG_B_PS], pcc = st[kc + MG_B_PC], psc = st[kc + MG_B_PS];
      const rel0 = mgAtan2(psc * pcp - pcc * psp, pcc * pcp + psc * psp);
      const delta = mgWrap(rel - rel0) - st[kj + MG_J_VELM] * (ta - tb);
      const om = MG_TAU * st[kj + MG_J_FREQ], kk = om * om * str, bb = 2 * st[kj + MG_J_ZETA] * om * MG_SQRT(str);
      const accel = st[kj + MG_J_ACCEL] > 0;
      const K = accel ? kk / w : kk, B = accel ? bb / w : bb, h2 = h * h;
      let dl = -(C * K * h2 + B * h * delta) / ((K * h2 + B * h) * w + 1);
      const maxT = st[kj + MG_J_MAXT];
      if (maxT > 0) {
        const cap = accel ? maxT * h2 / w : maxT * h2;
        if (dl > cap) dl = cap; else if (dl < -cap) dl = -cap;
      }
      this.rotate(kc, iic * dl);
      this.rotate(kp, -iip * dl);
      rel += w * dl;
      st[kj + MG_J_ERR] = C;
      st[kj + MG_J_TORQ] = (dl < 0 ? -dl : dl) / h2;
    }
    if (st[kj + MG_J_LIM] > 0) {
      const C = mgLimitErr(mgWrap(rel), st[kj + MG_J_LO], st[kj + MG_J_HI]);
      if (C !== 0) {
        const dl = -C / w;
        this.rotate(kc, iic * dl);
        this.rotate(kp, -iip * dl);
      }
    }
  }

  // passada final de limites (depois dos pinos, antes da velocidade): os pinos podem ter girado um corpo além do limite.
  // Gira só o filho, na ordem da árvore: corrigir o pulso não desfaz o cotovelo (girar o pai desfaria)
  enforceLimits() {
    const st = this.st, nj = st[MG_H_NJ];
    for (let j = 0; j < nj; j++) {
      const kj = this.jo(j);
      if (st[kj + MG_J_LIM] <= 0 || st[kj + MG_J_OFF] > 0) continue;
      const kp = this.bo(st[kj + MG_J_P]), kc = this.bo(st[kj + MG_J_C]);
      if (st[kc + MG_B_II] === 0) continue;
      const cp = st[kp + MG_B_C], sp = st[kp + MG_B_S], cc = st[kc + MG_B_C], sc = st[kc + MG_B_S];
      const C = mgLimitErr(mgAtan2(sc * cp - cc * sp, cc * cp + sc * sp), st[kj + MG_J_LO], st[kj + MG_J_HI]);
      if (C !== 0) this.rotate(kc, -C);
    }
  }

  // raiz: puxa o corpo inteiro pelo corpo-raiz até o alvo (posição e ângulo), com aceleração limitada (assistência,
  // não teleporte). Transladar e girar o conjunto não abre junta nenhuma
  solveRoot(h, u0, u1) {
    const st = this.st, R = this.OR;
    if (st[R + MG_R_ON] <= 0) return;
    const str = st[R + MG_R_STR];
    if (str <= 0) return;
    const k = this.bo(st[R + MG_R_BODY]);
    if (st[k + MG_B_IM] === 0) return;
    const h2 = h * h, z = st[R + MG_R_ZETA], vm = st[R + MG_R_VELM];
    const tx0 = st[R + MG_R_TX0], ty0 = st[R + MG_R_TY0], dtx = st[R + MG_R_TX] - tx0, dty = st[R + MG_R_TY] - ty0;
    const txa = tx0 + dtx * u1, tya = ty0 + dty * u1, txb = tx0 + dtx * u0, tyb = ty0 + dty * u0;
    let om = MG_TAU * st[R + MG_R_FLIN], kk = om * om * str, bb = 2 * z * om * MG_SQRT(str);
    let den = kk * h2 + bb * h + 1;
    const x = st[k + MG_B_X], y = st[k + MG_B_Y];
    let ddx = -((x - txa) * kk * h2 + bb * h * ((x - st[k + MG_B_PX]) - vm * (txa - txb))) / den;
    let ddy = -((y - tya) * kk * h2 + bb * h * ((y - st[k + MG_B_PY]) - vm * (tya - tyb))) / den;
    const capL = st[R + MG_R_MAXA] * h2;
    if (capL > 0) {
      const d = MG_SQRT(ddx * ddx + ddy * ddy);
      if (d > capL) { ddx *= capL / d; ddy *= capL / d; }
    }
    // a correção linear translada o corpo inteiro (não abre nenhuma junta: é a assistência na raiz)
    const nb = st[MG_H_NB];
    for (let b = 0; b < nb; b++) {
      const kb = this.bo(b);
      if (st[kb + MG_B_IM] === 0 || st[kb + MG_B_FREE] > 0) continue;
      st[kb + MG_B_X] += ddx; st[kb + MG_B_Y] += ddy;
    }
    st[R + MG_R_ERR] = MG_SQRT((x - txa) * (x - txa) + (y - tya) * (y - tya));
    if (st[R + MG_R_ANG] <= 0) return;
    const ta0 = st[R + MG_R_TA0], span = mgWrap(st[R + MG_R_TA] - ta0), taa = ta0 + span * u1, tab = ta0 + span * u0;
    const a = mgAtan2(st[k + MG_B_S], st[k + MG_B_C]);
    const a0 = mgAtan2(st[k + MG_B_PS], st[k + MG_B_PC]);
    om = MG_TAU * st[R + MG_R_FANG]; kk = om * om * str; bb = 2 * z * om * MG_SQRT(str);
    den = kk * h2 + bb * h + 1;
    let da = -(mgWrap(a - taa) * kk * h2 + bb * h * (mgWrap(a - a0) - vm * (taa - tab))) / den;
    const capA = st[R + MG_R_MAXW] * h2;
    if (capA > 0) { if (da > capA) da = capA; else if (da < -capA) da = -capA; }
    if (da === 0) return;
    // o giro também vale para o corpo inteiro, em torno do centro do corpo-raiz: segura a orientação mesmo com os pés
    // fora do chão, sem abrir nenhuma junta
    const cx = st[k + MG_B_X], cy = st[k + MG_B_Y], cd = mgCos(da), sd = mgSin(da);
    for (let b = 0; b < nb; b++) {
      const kb = this.bo(b);
      if (st[kb + MG_B_IM] === 0 || st[kb + MG_B_FREE] > 0) continue;
      const rx = st[kb + MG_B_X] - cx, ry = st[kb + MG_B_Y] - cy;
      st[kb + MG_B_X] = cx + rx * cd - ry * sd; st[kb + MG_B_Y] = cy + rx * sd + ry * cd;
      this.rotate(kb, da);
    }
  }

  // chão (y = floor, y para baixo) e paredes (|x| = wall): pontas das cápsulas
  solveContacts() {
    const st = this.st, n = st[MG_H_NB], floor = st[MG_H_FLOOR], wall = st[MG_H_WALL];
    this.nC = 0;
    for (let b = 0; b < n; b++) {
      const k = this.bo(b), im = st[k + MG_B_IM];
      if (im === 0) continue;
      const half = st[k + MG_B_HALF], rad = st[k + MG_B_RAD];
      for (let side = -1; side <= 1; side += 2) {
        const c = st[k + MG_B_C], s = st[k + MG_B_S];
        const ex = st[k + MG_B_X] + c * half * side, ey = st[k + MG_B_Y] + s * half * side;
        const pen = ey + rad - floor;
        if (pen > 0) this.contact(b, k, ex - st[k + MG_B_X], ey + rad - st[k + MG_B_Y], 0, -1, pen);
        if (wall > 0) {
          const out = (ex < 0 ? -ex : ex) + rad - wall;
          if (out > 0) {
            const sx = ex < 0 ? -1 : 1;
            this.contact(b, k, ex + sx * rad - st[k + MG_B_X], ey - st[k + MG_B_Y], -sx, 0, out);
          }
        }
      }
    }
  }

  // corrige a penetração pen no ponto (centro + r) ao longo da normal n (que aponta para fora do obstáculo)
  contact(b, k, rx, ry, nx, ny, pen) {
    const st = this.st, im = st[k + MG_B_IM], ii = st[k + MG_B_II];
    const cr = rx * ny - ry * nx, w = im + ii * cr * cr;
    const dl = pen / w;
    st[k + MG_B_X] += im * dl * nx; st[k + MG_B_Y] += im * dl * ny;
    this.rotate(k, ii * cr * dl);
    st[k + MG_B_CONTACT] = 1;
    const i = this.nC++;
    if (i >= this.cB.length) { this.nC--; return; }
    this.cB[i] = b; this.cRx[i] = rx; this.cRy[i] = ry; this.cNx[i] = nx; this.cNy[i] = ny; this.cLam[i] = dl;
  }

  // reconstrução cinemática: cada filho volta exatamente para o ponto preso no pai. Só para correções cinemáticas
  // deliberadas (reset, levar o corpo à pose); no passo normal ela injetaria energia (ver o cabeçalho)
  reconstruct() {
    const st = this.st, nj = st[MG_H_NJ];
    for (let j = 0; j < nj; j++) {
      const kj = this.jo(j);
      if (st[kj + MG_J_OFF] > 0) continue;
      const kp = this.bo(st[kj + MG_J_P]), kc = this.bo(st[kj + MG_J_C]);
      const cp = st[kp + MG_B_C], sp = st[kp + MG_B_S], cc = st[kc + MG_B_C], sc = st[kc + MG_B_S];
      const pax = st[kj + MG_J_PAX], pay = st[kj + MG_J_PAY], cax = st[kj + MG_J_CAX], cay = st[kj + MG_J_CAY];
      const ax = st[kp + MG_B_X] + cp * pax - sp * pay, ay = st[kp + MG_B_Y] + sp * pax + cp * pay;
      const nx = ax - (cc * cax - sc * cay), ny = ay - (sc * cax + cc * cay);
      const ex = nx - st[kc + MG_B_X], ey = ny - st[kc + MG_B_Y];
      st[kj + MG_J_PINERR] = MG_SQRT(ex * ex + ey * ey);
      st[kc + MG_B_X] = nx; st[kc + MG_B_Y] = ny;
    }
  }

  updateVelocities(h) {
    const st = this.st, n = st[MG_H_NB];
    for (let b = 0; b < n; b++) {
      const k = this.bo(b);
      if (st[k + MG_B_IM] === 0) continue;
      st[k + MG_B_VX] = (st[k + MG_B_X] - st[k + MG_B_PX]) / h;
      st[k + MG_B_VY] = (st[k + MG_B_Y] - st[k + MG_B_PY]) / h;
      const c = st[k + MG_B_C], s = st[k + MG_B_S], pc = st[k + MG_B_PC], ps = st[k + MG_B_PS];
      st[k + MG_B_W] = mgAtan2(s * pc - c * ps, c * pc + s * ps) / h;
    }
  }

  // nível de velocidade: atrito de Coulomb e quique nos contatos, amortecimento passivo das juntas
  solveVelocities(h) {
    const st = this.st, vp = this.vPre, mu0 = st[MG_H_MU], e = st[MG_H_REST], vmin = st[MG_H_REST_MIN];
    for (let i = 0; i < this.nC; i++) {
      const b = this.cB[i], k = this.bo(b), im = st[k + MG_B_IM], ii = st[k + MG_B_II];
      const rx = this.cRx[i], ry = this.cRy[i], nx = this.cNx[i], ny = this.cNy[i];
      // velocidade do ponto de contato
      let w = st[k + MG_B_W];
      let px = st[k + MG_B_VX] - w * ry, py = st[k + MG_B_VY] + w * rx;
      const vn = px * nx + py * ny;
      let tx = px - vn * nx, ty = py - vn * ny;
      const vt = MG_SQRT(tx * tx + ty * ty), mu = mu0 * st[k + MG_B_MU];
      if (vt > MG_EPS && mu > 0) {
        tx /= vt; ty /= vt;
        const ct = rx * ty - ry * tx, wt = im + ii * ct * ct;
        let J = vt / wt;
        const cap = mu * this.cLam[i] / h;
        if (J > cap) J = cap;
        st[k + MG_B_VX] -= im * J * tx; st[k + MG_B_VY] -= im * J * ty;
        st[k + MG_B_W] -= ii * J * ct;
      }
    }
    // quique: por corpo e por normal, no ponto médio dos contatos daquele substep (uma cápsula que cai deitada toca com
    // as duas pontas: resolvidas uma de cada vez, a primeira tiraria a velocidade da segunda e o corpo quase não quicaria)
    for (let i = 0; i < this.nC;) {
      const b = this.cB[i], nx = this.cNx[i], ny = this.cNy[i];
      let n = 0, rx = 0, ry = 0;
      let i2 = i;
      while (i2 < this.nC && this.cB[i2] === b && this.cNx[i2] === nx && this.cNy[i2] === ny) { rx += this.cRx[i2]; ry += this.cRy[i2]; n++; i2++; }
      i = i2;
      rx /= n; ry /= n;
      const k = this.bo(b), im = st[k + MG_B_IM], ii = st[k + MG_B_II];
      const vx0 = vp[b * 3], vy0 = vp[b * 3 + 1], w0 = vp[b * 3 + 2];
      const vn0 = (vx0 - w0 * ry) * nx + (vy0 + w0 * rx) * ny;
      if (st[k + MG_B_HEAVY] > 0 && -vn0 > st[MG_H_SLAM] && ny < 0) {
        st[MG_H_SLAM] = -vn0; st[MG_H_SLAMX] = st[k + MG_B_X] + rx;
      }
      if (vn0 < -vmin && e > 0) {
        const w = st[k + MG_B_W];
        const vnNow = (st[k + MG_B_VX] - w * ry) * nx + (st[k + MG_B_VY] + w * rx) * ny, want = -e * vn0;
        if (want > vnNow) {
          const cn = rx * ny - ry * nx, wn = im + ii * cn * cn, J = (want - vnNow) / wn;
          st[k + MG_B_VX] += im * J * nx; st[k + MG_B_VY] += im * J * ny;
          st[k + MG_B_W] += ii * J * cn;
        }
      }
    }
    const nj = st[MG_H_NJ];
    for (let j = 0; j < nj; j++) {
      const kj = this.jo(j), d = st[kj + MG_J_PDAMP];
      if (d <= 0 || st[kj + MG_J_OFF] > 0) continue;
      const kp = this.bo(st[kj + MG_J_P]), kc = this.bo(st[kj + MG_J_C]);
      const iip = st[kp + MG_B_II], iic = st[kc + MG_B_II], w = iip + iic;
      if (w < MG_EPS) continue;
      const rel = st[kc + MG_B_W] - st[kp + MG_B_W];
      const dl = -rel * (1 - 1 / (1 + d * h)) / w;
      st[kc + MG_B_W] += iic * dl; st[kp + MG_B_W] -= iip * dl;
    }
    // o mesmo teto de giro da integração, também para o giro que as correções deixaram
    const nb = st[MG_H_NB];
    for (let b = 0; b < nb; b++) {
      const k = this.bo(b), w = st[k + MG_B_W];
      if (w > MG_W_MAX) st[k + MG_B_W] = MG_W_MAX; else if (w < -MG_W_MAX) st[k + MG_B_W] = -MG_W_MAX;
    }
  }
}
