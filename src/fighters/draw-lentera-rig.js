// Lentera: aparelho físico da vista (só apresentação; nada daqui volta para a simulação nem decide alcance).
//  - BONECO DE COURO: a vareta central sai da mão de trás (canais bl e ba da pose, os mesmos que a simulação usa no golpe)
//    e a figura gira em torno da ponta dela num pêndulo amortecido; os dois braços são cordas de três nós, com as
//    varetas finas de chifre voltando para a mão. Quando a vareta estica no golpe, os braços do boneco vão junto.
//  - SARONGUE: duas abas angulares (frente e trás) de três segmentos presas na cintura, num cone de ±1,2 rad; as coxas
//    empurram as abas e a perna do chute sai pela fenda (o pano nunca passa do limite nem atravessa a perna).
//  - TURBANTE e FAIXA: a ponta solta do pano e as duas pontas da faixa em PhysRope, com o elo preso a 1,1×.
//  - BARBICHA e BRINCO: molas curtas na cabeça.
//  - A LUZ: ex.lamp guarda onde está a chama e quanto ela brilha; o desenho acende só as bordas viradas para ela.
// Rede de segurança: valor não finito devolve o pano ao lugar e conta em ex.resets.
'use strict';

const LTR_INK = LTR_COLORS.ink;
const LTR_CLOTH_MAX = 1.1, LTR_TAIL_N = 6, LTR_TAIL_LEN = 58, LTR_SASH_N = 4, LTR_SASH_LEN = 34;
const LTR_PANEL_SEG = [22, 20, 19], LTR_PANEL_LIM = 1.2;
const LTR_PUP_ARM = 34, LTR_PUP_K = 1.12;

const ltrVMix = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
const ltrVUnit = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; return [dx / L, dy / L, L]; };
// referencial do tronco: u do quadril ao pescoço, n para a frente do rosto
function ltrVFrame(S) {
  const f = Math.sign(S.face) || 1, [ux, uy, T] = ltrVUnit(S.hip, S.neck);
  return { f, ux, uy, nx: -uy * f, ny: ux * f, T };
}
const ltrVAt = (S, fr, a, b) => [S.hip[0] + fr.ux * a + fr.nx * b, S.hip[1] + fr.uy * a + fr.ny * b];
const ltrVFwd = (fr, dx, dy) => Math.atan2(dx * fr.nx + dy * fr.ny, -(dx * fr.ux + dy * fr.uy));
const ltrVDir = (fr, phi) => { const c = Math.cos(phi), s = Math.sin(phi); return [-fr.ux * c + fr.nx * s, -fr.uy * c + fr.ny * s]; };
// referencial da cabeça: at(a, b), a para o alto da cabeça e b para a frente do rosto
function ltrVHead(S) {
  const f = Math.sign(S.face) || 1, c = S.head, [ux, uy] = ltrVUnit(S.neck, c);
  return { f, c, ux, uy, at: (a, b) => [c[0] + ux * a - uy * f * b, c[1] + uy * a + ux * f * b] };
}
// a ponta da vareta no esqueleto da vista (o corpo físico do 5.0 não a preenche: sai da mão e dos canais da pose)
function ltrVTip(S) {
  const f = Math.sign(S.face) || 1, a = (S.P[RI.ba] || 0) * DEG, L = Math.max(16, S.P[RI.bl] || 0) * S.R.s;
  return { hand: S.hB, dx: Math.cos(a) * f, dy: Math.sin(a), L, tip: [S.hB[0] + Math.cos(a) * f * L, S.hB[1] + Math.sin(a) * L] };
}

// uma aba do sarongue: dir +1 a da frente, −1 a de trás
class LtrPanel {
  constructor(dir) { this.dir = dir; this.phi = [0, 0, 0]; this.v = [0, 0, 0]; this.pts = [[0, 0], [0, 0], [0, 0], [0, 0]]; this.ready = false; }
  target(S, fr, F) {
    const a = ltrVFwd(fr, S.kF[0] - S.hip[0], S.kF[1] - S.hip[1]), b = ltrVFwd(fr, S.kB[0] - S.hip[0], S.kB[1] - S.hip[1]);
    const vx = F.vx || 0, open = 0.12 + clamp(Math.abs(vx) / 700, 0, 1) * 0.16, trail = -clamp(vx * fr.f / 900, -0.5, 0.5);
    const t = this.dir > 0 ? Math.max(open + trail * 0.4, Math.max(a, b) + 0.13) : Math.min(-open + trail, Math.min(a, b) - 0.13);
    return clamp(t, -LTR_PANEL_LIM, LTR_PANEL_LIM);
  }
  step(S, fr, F, live) {
    const t = this.target(S, fr, F), s = S.R.s;
    if (!this.ready) { this.phi = [t, t, t]; this.v = [0, 0, 0]; this.ready = true; }
    else if (live) for (let i = 0; i < 3; i++) {
      const want = i ? this.phi[i - 1] + (t * 0.72 - this.phi[i - 1]) * 0.45 : t;
      this.v[i] += (want - this.phi[i]) * (0.32 - i * 0.07) - this.v[i] * 0.27;
      this.phi[i] = clamp(this.phi[i] + this.v[i], -LTR_PANEL_LIM, LTR_PANEL_LIM);
    }
    this.pts[0] = ltrVAt(S, fr, 9 * s, this.dir * 11 * s);
    for (let i = 0; i < 3; i++) {
      const d = ltrVDir(fr, this.phi[i]), L = LTR_PANEL_SEG[i] * s, p = this.pts[i];
      this.pts[i + 1] = [p[0] + d[0] * L, Math.min(p[1] + d[1] * L, -2)];
    }
  }
  kick(w) { for (let i = 0; i < 3; i++) this.v[i] += w * (0.6 + i * 0.3) * this.dir; }
  sane() { return this.phi.every(Number.isFinite) && this.pts.every(p => Number.isFinite(p[0]) && Number.isFinite(p[1])); }
}

function ltrClampRope(R) {
  const P = R.pts, L = R.seg * LTR_CLOTH_MAX;
  for (let i = 1; i < R.n; i++) {
    const [ux, uy, d] = ltrVUnit(P[i - 1], P[i]);
    if (d > L) { P[i][0] = P[i - 1][0] + ux * L; P[i][1] = P[i - 1][1] + uy * L; }
  }
}
// rigidez de dobra: um nó e o segundo vizinho não chegam mais perto do que LTR_BEND elos, então a fita faz curva
// larga em vez de se dobrar sobre si mesma; a sobra de velocidade da dobra morre no próprio nó
const LTR_BEND = 1.72;
function ltrUnbend(R) {
  const P = R.pts, O = R.old, min = R.seg * LTR_BEND;
  for (let i = 2; i < R.n; i++) {
    let dx = P[i][0] - P[i - 2][0], dy = P[i][1] - P[i - 2][1], d = Math.hypot(dx, dy);
    if (d >= min) continue;
    if (d < 1e-3) { dx = P[i - 1][0] - P[i - 2][0]; dy = P[i - 1][1] - P[i - 2][1]; d = Math.hypot(dx, dy) || 1; }
    const k = (min - d) / d, y = Math.min(P[i][1] + dy * k, R.floor);
    O[i][0] += dx * k * 0.8; O[i][1] += (y - P[i][1]) * 0.8;
    P[i][0] += dx * k; P[i][1] = y;
  }
}
function ltrSafeStep(ex, R, a, live, far) {
  R.step(a, null, live);
  if (live) ltrUnbend(R);
  ltrClampRope(R);
  for (const p of R.pts) if (!Number.isFinite(p[0]) || !Number.isFinite(p[1]) || Math.hypot(p[0] - a[0], p[1] - a[1]) > far) {
    R.ready = false; ex.resets++; R.step(a, null, false); ltrClampRope(R); return;
  }
}

// ---------- o boneco ----------
// a figura gira em volta da ponta da vareta: guarda o ângulo de atraso (rad) e a velocidade dele
function ltrPupAt(ex, S) {
  const V = ltrVTip(S), f = Math.sign(S.face) || 1, c = Math.cos(ex.pup.a), n = Math.sin(ex.pup.a), k = S.R.s * LTR_PUP_K;
  const ux = V.dx * c - V.dy * n, uy = V.dx * n + V.dy * c;
  const at = (a, b) => [V.tip[0] + (ux * a - uy * f * b) * k, V.tip[1] + (uy * a + ux * f * b) * k];
  return { ...V, ux, uy, at, k, f };
}
function ltrPupStep(ex, S, live) {
  const V = ltrVTip(S), P = ex.pup;
  if (!P.last) P.last = V.tip.slice();
  if (live) {
    // a ponta que acelera de lado deixa a figura para trás; a gravidade e o atrito a trazem de volta à vareta
    const vx = clamp(V.tip[0] - P.last[0], -40, 40), vy = clamp(V.tip[1] - P.last[1], -40, 40), side = -V.dy * vx + V.dx * vy;
    P.v += -side * 0.0042 - P.a * 0.13 - P.v * 0.16;
    P.a = clamp(P.a + P.v, -0.6, 0.6);
    if (Math.abs(P.a) >= 0.6) P.v *= -0.3;
  }
  if (!Number.isFinite(P.a + P.v)) { P.a = P.v = 0; ex.resets++; }
  P.last = V.tip.slice();
  const Q = ltrPupAt(ex, S);
  ltrSafeStep(ex, ex.arms[0], Q.at(12, 8), live, LTR_PUP_ARM * 3);
  ltrSafeStep(ex, ex.arms[1], Q.at(12, -7), live, LTR_PUP_ARM * 3);
}

// ---------- a luz que a vista usa ----------
// sem estado (prévia do menu): a chama fica atrás e acima dele
function ltrLampOf(F, S) {
  if (F && F.ltrSh) return { x: F.ltrLx, y: -F.ltrLy, lit: F.ltrLit ? 1 : 0, pale: ltrPale(F) };
  const f = Math.sign(S.face) || 1;
  return { x: S.X - f * LTR_BACK, y: -LTR_LEVELS[1], lit: 1, pale: false };
}
// no espelho, a chama de quem está no segundo lugar é azul-pálida
let ltrMirror = false;
function ltrPale(F) { return ltrMirror && F.slot === 1; }

function ltrLookAttach() {
  const ex = {
    F: null, S: null, t: 0, resets: 0, aux: 0, face: { mouth: 0, brow: 0, blink: 0 }, lamp: null, glow: 1,
    tail: new PhysRope(LTR_TAIL_N, LTR_TAIL_LEN, { grav: 1000, damp: 0.93, floor: -2 }),
    sash: [new PhysRope(LTR_SASH_N, LTR_SASH_LEN, { grav: 1400, damp: 0.93, floor: -2 }), new PhysRope(LTR_SASH_N, LTR_SASH_LEN * 0.8, { grav: 1400, damp: 0.92, floor: -2 })],
    arms: [new PhysRope(3, LTR_PUP_ARM, { grav: 1500, damp: 0.95, floor: -2 }), new PhysRope(3, LTR_PUP_ARM, { grav: 1500, damp: 0.95, floor: -2 })],
    panels: [new LtrPanel(1), new LtrPanel(-1)],
    pup: { a: 0, v: 0, last: null }, beard: { x: 0, v: 0 }, headLast: null,
  };
  ex.step = (F, T, S, live) => {
    ex.F = F; ex.S = S;
    if (live) ex.t++;
    ex.aux += (clamp(S.P[PX.aux] || 0, 0, 1) - ex.aux) * (live ? 0.4 : 0);
    const L = ltrLampOf(F, S);
    ex.glow += (L.lit - ex.glow) * (live ? 0.2 : 0);
    ex.lamp = L;
    const fr = ltrVFrame(S), H = ltrVHead(S), r = S.R.hr, s = S.R.s;
    for (const pn of ex.panels) { pn.step(S, fr, F, live); if (!pn.sane()) { pn.ready = false; ex.resets++; pn.step(S, fr, F, false); } }
    ltrSafeStep(ex, ex.tail, H.at(0.34 * r, -1.12 * r), live, LTR_TAIL_LEN * 3);
    ltrSafeStep(ex, ex.sash[0], ltrVAt(S, fr, 8 * s, 10 * s), live, 120);
    ltrSafeStep(ex, ex.sash[1], ltrVAt(S, fr, 9 * s, 7 * s), live, 120);
    ltrPupStep(ex, S, live);
    if (!ex.headLast) ex.headLast = S.head.slice();
    if (live) {
      const b = ex.beard;
      b.v += -(S.head[0] - ex.headLast[0]) * 0.35 - b.x * 0.2 - b.v * 0.24;
      b.x = clamp(b.x + b.v, -7, 7);
      ltrFaceStep(ex, F);
    }
    ex.headLast = S.head.slice();
  };
  // o gesto do manipulador: a figura chicoteia e os braços dela sobem
  ex.flick = power => {
    const S = ex.S;
    if (!S) return;
    const V = ltrVTip(S), f = Math.sign(S.face) || 1;
    ex.pup.v += 0.09 * power * f;
    for (const R of ex.arms) R.kick(V.tip[0], V.tip[1], (V.dx * 700 + f * 160) * power, (V.dy * 700 - 200) * power, 120);
    ex.tail.kick(S.head[0], S.head[1], -f * 200 * power, -120 * power, 90);
  };
  ex.hit = (e, dmg) => {
    const d = e.dir || 1, m = 200 + Math.min(dmg, 140) * 5, S = ex.S;
    if (S) for (const R of [ex.tail, ...ex.sash, ...ex.arms]) R.kick(R.pts[0][0], R.pts[0][1], d * m, -m * 0.5, 130);
    for (const pn of ex.panels) pn.kick(0.05 + dmg / 900);
    ex.pup.v += d * 0.1; ex.beard.v += d * 2.4;
  };
  ex.recoil = e => { ex.beard.v -= e && e.dir ? e.dir : 1; };
  ex.land = v => { for (const pn of ex.panels) pn.kick(Math.min(0.14, v / 8000)); ex.pup.v += 0.05; };
  return ex;
}

// ---------- a expressão ----------
const LTR_TALK = new Set(['fid.ltrTalk', 'victory', 'intro']);
// boca (0 fechada a 1 aberta), sobrancelha (−1 brava, 1 erguida) e pálpebra
function ltrFaceStep(ex, F) {
  const E = ex.face, hurt = F.st === 'hitstun' || F.st === 'juggle' || F.st === 'parried', atk = F.st === 'attack';
  const talk = LTR_TALK.has(F.anim) ? 0.35 + 0.35 * Math.sin(ex.t * 0.5) * Math.sin(ex.t * 0.17) : 0;
  const mouth = hurt ? 0.9 : atk ? 0.55 : talk, brow = hurt ? 0.8 : atk ? -1 : talk ? 0.7 : 0;
  E.mouth += (mouth - E.mouth) * 0.4; E.brow += (brow - E.brow) * 0.35;
  E.blink = hurt ? 1 : ex.t % 171 < 5 ? 1 : 0;
}
