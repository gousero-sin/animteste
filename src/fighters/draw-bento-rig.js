// Bento: aparelho físico da vista (só apresentação; nada daqui volta para a simulação nem decide alcance).
//  - ABAS DO CASACO: o casaco impermeável abre em duas abas (frente e trás) presas na cintura, 3 segmentos cada. Cada
//    segmento é um ângulo medido do "para baixo" do tronco (positivo para a frente), preso num cone: a aba nunca vira
//    prancha nem aponta para cima (|ângulo| ≤ 1,15 rad) e não estica (são ângulos, o comprimento é fixo). As coxas
//    empurram as abas (o casaco não atravessa a perna); o canal aux da pose (os giros) e a velocidade as abrem.
//  - CORDA DAS CABAÇAS: PhysRope de 7 nós presa no cinto, do lado de trás; uma cabaça no meio e outra na ponta. Depois
//    do passo da corda cada elo é puxado para no máximo 1,1× o natural (nunca estica além de 1,15×). Rede de segurança:
//    valor não finito volta a corda ao lugar e conta em ropeResets.
//  - CHAPÉU: mola de ângulo (a aba larga balança atrasada quando a cabeça vira, bate no golpe recebido).
//  - PINGOS: a pá vem molhada; quando ela corre rápido (ou parada, de vez em quando) cai um pingo, que faz um anel no chão.
'use strict';

const BNT_INK = '#10161a';
const BNT_C = BNT_DEF.look.bnt;
const BNT_ROPE_N = 7, BNT_ROPE_LEN = 54, BNT_ROPE_MAX = 1.1;
const BNT_FLAP_SEG = [15, 13, 11];         // comprimento de cada segmento da aba (u, antes da escala)
const BNT_FLAP_LIM = 1.15, BNT_FLAP_BEND = 0.5;
const BNT_DRIP_MAX = 12;

// referencial do tronco: u (do quadril ao pescoço), n (para a frente do rosto)
function bntVFrame(S) {
  const f = Math.sign(S.face) || 1;
  let ux = S.neck[0] - S.hip[0], uy = S.neck[1] - S.hip[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  return { f, ux, uy, nx: -uy * f, ny: ux * f, T: d };
}
const bntVAt = (S, fr, a, b) => [S.hip[0] + fr.ux * a + fr.nx * b, S.hip[1] + fr.uy * a + fr.ny * b];
const bntVMix = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
// o quanto uma direção vai "para a frente" em relação ao para baixo do tronco (0 = reto para baixo)
function bntVFwd(fr, dx, dy) { return Math.atan2(dx * fr.nx + dy * fr.ny, -(dx * fr.ux + dy * fr.uy)); }
// a direção de um ângulo medido do para baixo do tronco
function bntVDir(fr, phi) { const c = Math.cos(phi), s = Math.sin(phi); return [-fr.ux * c + fr.nx * s, -fr.uy * c + fr.ny * s]; }
// de costas (meia-volta do giro): o desenho troca o que vai na frente
const bntVTurned = S => { const t = ((S.P[PX.turn] % 2) + 2) % 2; return t > 0.5 && t < 1.5; };
// a cintura (a faixa onde o casaco se prende): um pouco acima do quadril
const bntVWaist = s => 10 * s;

// uma aba do casaco: dir = +1 a da frente, −1 a de trás
class BntFlap {
  constructor(dir) {
    this.dir = dir; this.phi = [0, 0, 0]; this.v = [0, 0, 0]; this.pts = [[0, 0], [0, 0], [0, 0], [0, 0]];
    this.ready = false; this.open = 0;
  }
  target(S, fr, F, aux) {
    const thF = bntVFwd(fr, S.kF[0] - S.hip[0], S.kF[1] - S.hip[1]), thB = bntVFwd(fr, S.kB[0] - S.hip[0], S.kB[1] - S.hip[1]);
    const run = clamp(Math.abs(F.vx || 0) / 600, 0, 1), trail = -clamp((F.vx || 0) * fr.f / 900, -0.5, 0.5);
    this.open = 0.12 + aux * 0.7 + run * 0.18;
    let t;
    if (this.dir > 0) t = Math.max(this.open + trail * 0.5, Math.max(thF, thB) + 0.24);
    else t = Math.min(-this.open + trail, Math.min(thF, thB) - 0.24);
    return clamp(t, -BNT_FLAP_LIM, BNT_FLAP_LIM);
  }
  step(S, fr, F, live, aux) {
    const t = this.target(S, fr, F, aux), s = S.R.s;
    if (!this.ready) { this.phi = [t, t, t]; this.v = [0, 0, 0]; this.ready = true; }
    else if (live) {
      for (let i = 0; i < 3; i++) {
        const want = i === 0 ? t : this.phi[i - 1] + (t - this.phi[i - 1]) * 0.45;
        this.v[i] += (want - this.phi[i]) * (0.32 - i * 0.07) - this.v[i] * 0.3;
        this.phi[i] += this.v[i];
      }
    }
    // o cone: nunca para cima, nunca dobra demais entre um segmento e o próximo; a perna empurra o primeiro segmento
    for (let i = 0; i < 3; i++) {
      this.phi[i] = clamp(this.phi[i], -BNT_FLAP_LIM, BNT_FLAP_LIM);
      if (i > 0) this.phi[i] = clamp(this.phi[i], this.phi[i - 1] - BNT_FLAP_BEND, this.phi[i - 1] + BNT_FLAP_BEND);
    }
    if (this.dir > 0) this.phi[0] = Math.max(this.phi[0], t - 0.35); else this.phi[0] = Math.min(this.phi[0], t + 0.35);
    const hw = 13 * s, w = bntVWaist(s);
    this.pts[0] = bntVAt(S, fr, w, this.dir * hw);
    for (let i = 0; i < 3; i++) {
      const d = bntVDir(fr, this.phi[i]), L = BNT_FLAP_SEG[i] * s;
      this.pts[i + 1] = [this.pts[i][0] + d[0] * L, this.pts[i][1] + d[1] * L];
    }
  }
  kick(w) { for (let i = 0; i < 3; i++) this.v[i] += w * (0.6 + i * 0.25) * this.dir; }
  sane() { return this.pts.every(p => Number.isFinite(p[0]) && Number.isFinite(p[1])) && this.phi.every(Number.isFinite); }
}

// o nó da corda: no cinto, do lado de trás da cintura
function bntRopeKnot(S, fr) { const s = S.R.s; return bntVAt(S, fr, bntVWaist(s) - 3 * s, -9 * s); }
function bntRopeSane(R, a) {
  for (const p of R.pts) if (!Number.isFinite(p[0]) || !Number.isFinite(p[1]) || Math.hypot(p[0] - a[0], p[1] - a[1]) > BNT_ROPE_LEN * 3) return false;
  return true;
}
function bntStepRope(ex, S, fr, F, live) {
  const R = ex.rope;
  ex.knot = bntRopeKnot(S, fr);
  R.step(ex.knot, null, live);
  const P = R.pts, seg = R.seg;
  // andando, as cabaças batem na coxa de trás e balançam
  if (live && (F.st === 'walk' || F.st === 'run')) {
    const k = F.st === 'run' ? 0.9 : 0.45;
    for (let i = 2; i < R.n; i++) P[i][0] += Math.sin(ex.t * (F.st === 'run' ? 0.48 : 0.26) + i * 0.4) * k * (i / R.n);
  }
  // a corda não atravessa a coxa de trás (empurra para trás do tronco)
  for (let i = 1; i < R.n; i++) {
    const dx = P[i][0] - S.hip[0], dy = P[i][1] - S.hip[1], fw = dx * fr.nx + dy * fr.ny;
    if (fw > -6 * S.R.s && dx * -fr.ux + dy * -fr.uy < 46 * S.R.s) { P[i][0] -= fr.nx * (fw + 6 * S.R.s) * 0.5; P[i][1] -= fr.ny * (fw + 6 * S.R.s) * 0.5; }
  }
  for (let i = 1; i < R.n; i++) {
    const dx = P[i][0] - P[i - 1][0], dy = P[i][1] - P[i - 1][1], d = Math.hypot(dx, dy);
    if (d > seg * BNT_ROPE_MAX) { P[i][0] = P[i - 1][0] + dx / d * seg * BNT_ROPE_MAX; P[i][1] = P[i - 1][1] + dy / d * seg * BNT_ROPE_MAX; }
  }
  if (!bntRopeSane(R, ex.knot)) { R.ready = false; ex.ropeResets++; R.step(ex.knot, null, false); }
}

// os pingos da pá
function bntStepDrips(ex, S, live) {
  if (!live) return;
  const tip = S.tip, butt = S.butt;
  const D = ex.drips;
  for (const d of D) { d.vy += 0.45; d.x += d.vx; d.y += d.vy; d.life--; if (d.y >= -1 && !d.ring) { d.ring = 1; d.y = -1; d.vx = 0; d.vy = 0; d.life = 14; } }
  for (let i = D.length - 1; i >= 0; i--) if (D[i].life <= 0) D.splice(i, 1);
  if (!tip || !butt) return;
  // a ponta da pá (um pouco antes da ponta, onde a água escorre)
  const ux = tip[0] - butt[0], uy = tip[1] - butt[1], L = Math.hypot(ux, uy) || 1;
  const p = [tip[0] - ux / L * 10 * S.R.s, tip[1] - uy / L * 10 * S.R.s];
  const lp = ex.bladeLast || p, sp = Math.hypot(p[0] - lp[0], p[1] - lp[1]);
  ex.bladeLast = p;
  ex.wet = clamp(ex.wet - 0.0015 + (sp > 6 ? 0.01 : 0), 0.15, 1);
  const every = sp > 9 ? 3 : Math.round(70 / ex.wet);
  if (D.length < BNT_DRIP_MAX && ex.t % every === 0 && p[1] < -4) {
    const h = ((ex.t * 2654435761) >>> 0) / 4294967296;
    D.push({ x: p[0] + (h - 0.5) * 6, y: p[1], vx: (p[0] - lp[0]) * 0.25, vy: (p[1] - lp[1]) * 0.25, life: 70, ring: 0, r: 1.6 + h * 1.4 });
  }
}

function bntLookAttach(view) {
  const ex = {
    F: null, S: null, t: 0, aux: 0, wet: 0.6, knot: [0, 0], bladeLast: null,
    rope: new PhysRope(BNT_ROPE_N, BNT_ROPE_LEN, { grav: 1700, damp: 0.95, floor: -2 }), ropeResets: 0,
    flaps: [new BntFlap(1), new BntFlap(-1)], flapResets: 0,
    hat: { a: 0, v: 0, last: null }, drips: [],
  };
  ex.step = (F, T, S, live) => {
    ex.F = F; ex.S = S;
    // o remo é rombudo: a madeira molha de água, não pinga sangue (o present.js marca toda arma 'spear' no acerto)
    view.weaponBlood = 0;
    if (live) ex.t++;
    ex.aux += (clamp(S.P[PX.aux] || 0, 0, 1) - ex.aux) * (live ? 0.35 : 0);
    const fr = bntVFrame(S);
    for (const fl of ex.flaps) { fl.step(S, fr, F, live, ex.aux); if (!fl.sane()) { fl.ready = false; ex.flapResets++; fl.step(S, fr, F, false, 0); } }
    bntStepRope(ex, S, fr, F, live);
    // o chapéu: atrasa quando a cabeça vira (ângulo do pescoço até a cabeça), volta com mola
    const ha = Math.atan2(S.head[1] - S.neck[1], S.head[0] - S.neck[0]), H = ex.hat;
    if (H.last === null || !Number.isFinite(H.last)) H.last = ha;
    if (live) {
      const dw = wrap180((ha - H.last) / DEG) * DEG;
      H.v += -dw * 0.5 - H.a * 0.16 - H.v * 0.28;
      H.a = clamp(H.a + H.v, -0.4, 0.4);
    }
    H.last = ha;
    bntStepDrips(ex, S, live);
  };
  ex.hit = (e, dmg) => {
    const d = e.dir || 1, m = 200 + Math.min(dmg, 140) * 5;
    ex.rope.kick(ex.knot[0], ex.knot[1] + 30, d * m, -m * 0.6, 140);
    for (const fl of ex.flaps) fl.kick(0.05 + dmg / 900);
    ex.hat.v += d * (0.05 + dmg / 1200) * (Math.sign(ex.S ? ex.S.face : 1) || 1);
    ex.wet = Math.min(1, ex.wet + 0.2);
  };
  ex.recoil = e => { ex.hat.v -= 0.04 * (e && e.dir ? e.dir : 1); ex.wet = Math.min(1, ex.wet + 0.1); };
  ex.land = v => { for (const fl of ex.flaps) fl.kick(Math.min(0.12, v / 9000)); ex.hat.v += Math.min(0.12, v / 12000); };
  return ex;
}
