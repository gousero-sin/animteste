// Ikra: aparelho físico da vista (só apresentação).
//  - GRANDE CRESCENTE ASTRAL: o crescente de prata e safira flutua atrás dos ombros preso por uma mola de posição e uma
//    de ângulo. Atrasa quando o corpo arranca, balança na freada, inclina com o tronco, gira nos golpes espelháveis e na
//    vitória, e leva o tranco do golpe recebido. O centro nunca chega a menos de 24 u da linha das costas (fica atrás do
//    tronco; o desenho vem no drawBack).
//  - MANTO DA NOITE ESPELHADA: quatro colunas de 5 segmentos presas na linha dos ombros, por trás. Cada segmento é só um
//    ângulo em relação ao "para baixo" do corpo (positivo para as costas): o comprimento nunca muda (1,00× o natural). O
//    ângulo fica num cone de −7° a 74° (de pé, de 0° até 10° abaixo da horizontal do mundo: nenhuma aba sobe), cada
//    coluna fica entre 0° e 12° atrás da vizinha de dentro (as colunas nunca cruzam: a de fora é sempre a de trás) e
//    duas fileiras seguidas não dobram mais de 29°. As molas: a gravidade efetiva (gravidade menos a aceleração dos
//    ombros), o arrasto do ar (correndo, o manto abre para trás), a amarração no ombro e a dobra entre fileiras. No chão, a fileira inteira gira para trás até caber.
//  - ARO DOS PULSOS: um anel de prata que flutua em volta de cada antebraço, subindo e descendo devagar.
//  - AS MÃOS: a dobra dos dedos, o leque e o polegar de cada mão andam para o estado do golpe (draw-ikra-motion.js).
//  - Deusa de espelho não sangra: as feridas genéricas da vista são esvaziadas a cada quadro.
'use strict';

const IKR_KO_ST = new Set(['ko', 'koDown']);
const IKR_MIRROR_MV = new Set(['H', 'HF', 'HU', 'SN', 'SF', 'SU', 'SD', 'HD', 'X']);

// referencial do tronco: u (do quadril ao pescoço), n (para a frente do rosto)
function ikrDFrame(S) {
  const f = Math.sign(S.face) || 1, fa = Math.max(0.35, Math.abs(S.face));
  let ux = S.neck[0] - S.hip[0], uy = S.neck[1] - S.hip[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  return { f, fa, ux, uy, nx: -uy * f, ny: ux * f, T: d };
}
const ikrDMix = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];

function ikrLookAttach(view) {
  const ex = {
    F: null, S: null, t: 0, glow: 0, ko: 0, kick: 0,
    cres: { x: 0, y: 0, vx: 0, vy: 0, a: 0, w: 0, spin: 0, ready: false },
    cloak: new IkrCloak(), cloakResets: 0, crescentResets: 0,
    ring: [0, 1.7],
    hand: [[0.5, 0.1, 0.45], [0.5, 0.1, 0.45]],
  };
  ex.step = (F, T, S, live) => {
    ex.F = F; ex.S = S;
    if (view.wounds) view.wounds.length = 0;
    if (live) ex.t++;
    ex.glow += (clamp(S.P[PX.glow], 0, 1) - ex.glow) * 0.25;
    const M = typeof G !== 'undefined' && G ? G.M : null;
    const dead = IKR_KO_ST.has(F.st) && F.hp <= 0 && (!M || M.phase !== 'fight');
    ex.ko += ((dead ? 1 : 0) - ex.ko) * (live ? 0.03 : 0);
    const fr = ikrDFrame(S);
    // o crescente gira no começo do golpe espelhável e na vitória
    if (live && F.st === 'attack' && F.mf === 1 && IKR_MIRROR_MV.has(F.mv)) ex.cres.spin += fr.f * (F.mv === 'X' ? 0.18 : 0.08);
    if (live && F.anim === 'victory' && F.af === 20) ex.cres.spin += fr.f * 0.22;
    ikrStepCrescent(ex, S, fr, live);
    ex.cloak.step(S, fr, live, ex.t, F);
    if (!ex.cloak.sane()) { ex.cloak.ready = false; ex.cloakResets++; }
    if (live) { ex.ring[0] += 0.045; ex.ring[1] += 0.039; }
    ikrStepHands(ex, F, live);
  };
  ex.hit = (e, dmg) => {
    const d = e.dir || 1, m = 120 + Math.min(dmg, 140) * 3;
    const c = ex.cres;
    if (c.ready) { c.vx += d * m * 0.012; c.vy -= m * 0.006; c.w += d * (0.02 + dmg / 3000); }
    ex.cloak.kick(d * m * 0.8, -m * 0.4);
  };
  ex.recoil = () => { if (ex.cres.ready) ex.cres.w += 0.01; };
  ex.land = v => { if (ex.cres.ready) ex.cres.vy += Math.min(4, v / 500); ex.cloak.flare(Math.min(0.12, v / 9000)); };
  return ex;
}

// ---------- as mãos ----------
// cada mão anda para o estado do quadro (ikrHandGoal, em draw-ikra-motion.js) em 3 ou 4 quadros: o punho fecha rápido,
// sem saltar (no congelamento do impacto elas ficam paradas)
const IKR_HAND_EASE = 0.38;
function ikrStepHands(ex, F, live) {
  if (typeof ikrHandGoal !== 'function') return;
  const goal = ikrHandGoal(F), k = live ? IKR_HAND_EASE : 0;
  for (let i = 0; i < 2; i++) {
    const g = IKR_HAND[goal[i]] || IKR_HAND.relax, h = ex.hand[i];
    for (let j = 0; j < 3; j++) h[j] += (g[j] - h[j]) * k;
  }
}

// ---------- o grande crescente ----------
const IKR_CRES_BACK = 34, IKR_CRES_MIN_BACK = 24, IKR_CRES_MAX_OFF = 18, IKR_CRES_TILT = -0.12;
// o ponto de repouso do centro: atrás da parte de cima das costas
function ikrCrescentAnchor(S, fr) {
  const s = S.R.s, b = ikrDMix(S.neck, S.hip, 0.14);
  return [b[0] - fr.nx * IKR_CRES_BACK * s * fr.fa, b[1] - fr.ny * IKR_CRES_BACK * s * fr.fa];
}
function ikrStepCrescent(ex, S, fr, live) {
  const c = ex.cres, A = ikrCrescentAnchor(S, fr), s = S.R.s;
  const tilt = Math.atan2(fr.ux * fr.f, -fr.uy) * 0.55 + IKR_CRES_TILT * fr.f;
  if (!c.ready || !Number.isFinite(c.x + c.y + c.a) || Math.hypot(c.x - A[0], c.y - A[1]) > 200) {
    c.x = A[0]; c.y = A[1]; c.vx = c.vy = 0; c.a = tilt; c.w = 0; c.spin = 0; c.ready = true;
    ex.crescentResets++;
    return;
  }
  if (live) {
    // mola de posição (atrasa e balança) e de ângulo (inclina com o tronco, gira no golpe)
    c.vx += (A[0] - c.x) * 0.16; c.vy += (A[1] - c.y) * 0.16 + Math.sin(ex.t * 0.045) * 0.06;
    c.vx *= 0.74; c.vy *= 0.74;
    c.x += c.vx; c.y += c.vy;
    c.w += (tilt - c.a) * 0.08 + c.spin; c.spin *= 0.82;
    c.w *= 0.86; c.a += c.w;
    // o giro grande (golpe espelhável) passa de uma volta: volta a contar perto do alvo
    if (c.a - tilt > Math.PI) c.a -= TAU; else if (tilt - c.a > Math.PI) c.a += TAU;
  } else { c.x += (A[0] - c.x) * 0.5; c.y += (A[1] - c.y) * 0.5; }
  // nunca longe do ombro, e sempre atrás da linha das costas
  let dx = c.x - A[0], dy = c.y - A[1], d = Math.hypot(dx, dy);
  const lim = IKR_CRES_MAX_OFF * s;
  if (d > lim) { c.x = A[0] + dx / d * lim; c.y = A[1] + dy / d * lim; }
  const bk = S.neck, along = (c.x - bk[0]) * fr.nx + (c.y - bk[1]) * fr.ny, need = -IKR_CRES_MIN_BACK * s * fr.fa;
  if (along > need) { c.x -= fr.nx * (along - need); c.y -= fr.ny * (along - need); }
}

// ---------- o manto da noite espelhada ----------
const IKR_CL_COLS = 4, IKR_CL_ROWS = 6, IKR_CL_SEG = 21, IKR_CL_GRAV = 1500, IKR_CL_DRAG = 1.45;
const IKR_CL_LO = -7 * Math.PI / 180, IKR_CL_HI = 74 * Math.PI / 180, IKR_CL_GAP = 12 * Math.PI / 180, IKR_CL_BEND = 29 * Math.PI / 180;
const IKR_CL_REST = [0.05, 0.11, 0.17, 0.23], IKR_CL_FLARE = [0, 0.012, 0.024, 0.036];
const IKR_CL_TIE = 0.03, IKR_CL_K = 0.2, IKR_CL_DAMP = 0.86;
// de pé (no chão, num destes estados) o cone aperta: nenhuma aba à frente da linha do corpo (0° em vez de −7°) e nenhum
// segmento acima de 10° da horizontal do mundo (o corpo inclinado não leva o manto a virar prancha para cima). O aperto
// entra e sai em poucos quadros (IKR_CL_EASE), para o pano não saltar
const IKR_CL_STAND = new Set(['idle', 'walk', 'run', 'brake', 'block', 'dash', 'backdash', 'land', 'hitstun', 'crouch']);
const IKR_CL_STAND_HI = 80 * Math.PI / 180, IKR_CL_EASE = 0.35;
class IkrCloak {
  constructor() {
    this.n = IKR_CL_COLS * IKR_CL_ROWS;
    this.x = new Float32Array(this.n); this.y = new Float32Array(this.n);
    const m = IKR_CL_COLS * (IKR_CL_ROWS - 1);
    this.rel = new Float32Array(m); this.om = new Float32Array(m);
    this.ready = false; this.f = 0; this.du = [0, 1]; this.pp = [0, 0]; this.pv = [0, 0]; this.acc = [0, 0];
    this.kx = 0; this.ky = 0; this.fl = 0; this.s = 1; this.speed = 0; this.floorRows = 0; this.lo = IKR_CL_LO; this.hi = IKR_CL_HI;
    this.cx = new Float32Array(IKR_CL_COLS); this.cy = new Float32Array(IKR_CL_COLS);
  }
  idx(c, r) { return r * IKR_CL_COLS + c; }
  seg(c, r) { return (r - 1) * IKR_CL_COLS + c; }
  at(c, r, out) { const i = this.idx(c, r); out[0] = this.x[i]; out[1] = this.y[i]; return out; }
  restOf(c, r) { return IKR_CL_REST[c] + IKR_CL_FLARE[c] * r; }
  reset() {
    for (let r = 1; r < IKR_CL_ROWS; r++) for (let c = 0; c < IKR_CL_COLS; c++) this.rel[this.seg(c, r)] = this.restOf(c, r);
    this.om.fill(0); this.pv[0] = this.pv[1] = this.acc[0] = this.acc[1] = 0; this.ready = true;
  }
  kick(vx, vy) { if (this.ready) { this.kx += vx; this.ky += vy; } }
  flare(k) { if (this.ready) this.fl += k; }
  // o pino da coluna c: na linha dos ombros, atrás (a de fora mais para trás e um pouco mais baixa)
  pin(S, fr, c, out) {
    const s = S.R.s, b = ikrDMix(S.neck, S.hip, 0.07), back = (3 + c * 4.6) * s * fr.fa, down = c * 2.2 * s;
    out[0] = b[0] - fr.nx * back - fr.ux * down; out[1] = b[1] - fr.ny * back - fr.uy * down;
    return out;
  }
  step(S, fr, live, t, F) {
    this.s = S.R.s;
    const ox = -fr.nx, oy = -fr.ny, dx = -fr.ux, dy = -fr.uy;   // o: para as costas; d: para baixo do corpo
    const P0 = this.pin(S, fr, 0, [0, 0]);
    this.cone(F, oy, dy, live);
    if (!this.ready || Math.hypot(P0[0] - this.pp[0], P0[1] - this.pp[1]) > 160) this.reset();
    else if (live) {
      const turn = this.f === fr.f ? Math.atan2(this.du[0] * ox + this.du[1] * oy, this.du[0] * dx + this.du[1] * dy) : 0;
      const vx = P0[0] - this.pp[0], vy = P0[1] - this.pp[1];
      this.acc[0] = lerp(this.acc[0], vx - this.pv[0], 0.5); this.acc[1] = lerp(this.acc[1], vy - this.pv[1], 0.5);
      this.pv[0] = vx; this.pv[1] = vy;
      this.speed = lerp(this.speed, Math.hypot(vx, vy) / DT, 0.2);
      this.dyn(turn, ox, oy, dx, dy, t);
    }
    this.f = fr.f; this.du[0] = dx; this.du[1] = dy; this.pp[0] = P0[0]; this.pp[1] = P0[1];
    this.place(S, fr, ox, oy, dx, dy);
  }
  // o cone do quadro: o "para baixo" do mundo no referencial do manto (0 com o corpo de pé) dá o teto de pé
  cone(F, oy, dy, live) {
    const stand = !!F && F.y > -2 && IKR_CL_STAND.has(F.st), wd = Math.atan2(oy, dy);
    const lo = stand ? 0 : IKR_CL_LO, hi = stand ? clamp(wd + IKR_CL_STAND_HI, 0.35, IKR_CL_HI) : IKR_CL_HI;
    const k = live && this.ready ? IKR_CL_EASE : 1;
    this.lo += (lo - this.lo) * k; this.hi += (hi - this.hi) * k;
  }
  dyn(turn, ox, oy, dx, dy, t) {
    // a gravidade efetiva com o arrasto do ar (u/s²) e o ângulo em que ela deixaria o manto pender
    const vxs = this.pv[0] / DT, vys = this.pv[1] / DT;
    const gx = -this.acc[0] / (DT * DT) - vxs * IKR_CL_DRAG, gy = IKR_CL_GRAV - this.acc[1] / (DT * DT) - vys * IKR_CL_DRAG * 0.45;
    const gEq = Math.atan2(gx * ox + gy * oy, gx * dx + gy * dy), kG = Math.min(4200, Math.hypot(gx, gy)) / 40 * DT * DT;
    const kick = (this.kx * ox + this.ky * oy) * DT / 90, fl = this.fl, flut = clamp(this.speed / 600, 0, 1) * 0.006;
    this.kx = this.ky = this.fl = 0;
    for (let r = 1; r < IKR_CL_ROWS; r++) for (let c = 0; c < IKR_CL_COLS; c++) {
      const i = this.seg(c, r);
      let a = this.rel[i] + turn, w = this.om[i];
      w += kG * Math.sin(gEq - a) + (this.restOf(c, r) - a) * IKR_CL_TIE + (kick + fl) * (0.3 + 0.25 * r);
      if (r > 1) w += (this.rel[this.seg(c, r - 1)] - a) * IKR_CL_K;
      w += Math.sin(t * 0.31 + c * 1.3 + r * 0.9) * flut * r;
      w *= IKR_CL_DAMP; a += w;
      // os limites: o cone, a coluna de dentro (já andou neste passo) e a dobra entre fileiras
      let lo = this.lo, hi = this.hi;
      if (c > 0) { const nb = this.rel[this.seg(c - 1, r)]; lo = Math.max(lo, nb); hi = Math.min(hi, nb + IKR_CL_GAP); }
      if (r > 1) { const up = this.rel[this.seg(c, r - 1)]; lo = Math.max(lo, up - IKR_CL_BEND); hi = Math.min(hi, up + IKR_CL_BEND); }
      if (lo > hi) lo = hi;
      if (a < lo) { a = lo; if (w < 0) w *= -0.2; } else if (a > hi) { a = hi; if (w > 0) w *= -0.2; }
      this.rel[i] = a; this.om[i] = w;
    }
  }
  // os nós: do pino, fileira a fileira. Se a fileira passa do chão, ela inteira gira para trás até caber (o manto deita
  // no chão para trás); se nem assim couber, os segmentos daquela fileira encurtam juntos
  place(S, fr, ox, oy, dx, dy) {
    const X = this.cx, Y = this.cy, SEG = IKR_CL_SEG * this.s, P = [0, 0];
    for (let c = 0; c < IKR_CL_COLS; c++) {
      this.pin(S, fr, c, P);
      const i = this.idx(c, 0);
      X[c] = this.x[i] = P[0]; Y[c] = this.y[i] = P[1];
    }
    const syAt = a => (dy * Math.cos(a) + oy * Math.sin(a)) * SEG;
    const up = oy > 0 ? IKR_CL_LO : IKR_CL_HI;
    this.floorRows = 0;
    for (let r = 1; r < IKR_CL_ROWS; r++) {
      // a fileira que o chão deitou e depois saiu dele volta para dentro da dobra máxima já aqui (no quadro congelado
      // do impacto a dinâmica não roda, e a barra ficaria dobrada no ar)
      if (r > 1) for (let c = 0; c < IKR_CL_COLS; c++) { const j = this.seg(c, r), u = this.rel[this.seg(c, r - 1)]; this.rel[j] = clamp(this.rel[j], u - IKR_CL_BEND, u + IKR_CL_BEND); }
      let k = 0;
      for (; k < 4; k++) {
        let fits = true;
        for (let c = 0; c < IKR_CL_COLS && fits; c++) fits = Y[c] + syAt(lerp(this.rel[this.seg(c, r)], up, k / 4)) <= -1;
        if (fits) break;
      }
      if (k) for (let c = 0; c < IKR_CL_COLS; c++) { const j = this.seg(c, r); this.rel[j] = lerp(this.rel[j], up, k / 4); this.om[j] *= 0.5; }
      let tk = 1;
      for (let c = 0; c < IKR_CL_COLS; c++) { const sy = syAt(this.rel[this.seg(c, r)]); if (sy > 0 && Y[c] + sy > -1) tk = Math.min(tk, Math.max(0.15, (-1 - Y[c]) / sy)); }
      // a fileira que o chão deitou ou encolheu (a dobra dela com a de cima é a do pano no chão, não a do ar)
      if (k || tk < 1) this.floorRows |= 1 << r;
      for (let c = 0; c < IKR_CL_COLS; c++) {
        const a = this.rel[this.seg(c, r)], i = this.idx(c, r);
        X[c] += (dx * Math.cos(a) + ox * Math.sin(a)) * SEG * tk; Y[c] += syAt(a) * tk;
        this.x[i] = X[c]; this.y[i] = Y[c];
      }
    }
  }
  // maior razão entre um elo vertical e o comprimento natural (o teste do pano que não estica)
  stretch() {
    let m = 0;
    const SEG = IKR_CL_SEG * this.s;
    for (let c = 0; c < IKR_CL_COLS; c++) for (let r = 1; r < IKR_CL_ROWS; r++) {
      const a = this.idx(c, r - 1), b = this.idx(c, r);
      m = Math.max(m, Math.hypot(this.x[b] - this.x[a], this.y[b] - this.y[a]) / SEG);
    }
    return m;
  }
  sane() {
    for (let i = 0; i < this.n; i++) if (!Number.isFinite(this.x[i]) || !Number.isFinite(this.y[i])) return false;
    for (let i = 0; i < this.rel.length; i++) if (!Number.isFinite(this.rel[i]) || !Number.isFinite(this.om[i])) return false;
    return this.stretch() < 1.2;
  }
}
