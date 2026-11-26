// Aparelho da Magistrada dos Éditos: tudo o que tem física própria no corpo. As ASAS DO CHAPÉU (duas PhysRope curtas e duras,
// presas à nuca, que voltam à horizontal por mola e chicoteiam nos giros), o CORDÃO DO SELO de jade pendurado no cinto e o
// TUBO DE TALAS do quadril (cinco molas simples: as talas chacoalham no passo e no golpe). Só apresentação.
'use strict';

const EDT_INK = '#17161a', EDT_PAPER = '#efe9da', EDT_GOLD = '#c9a24a', EDT_RED = '#c2352b', EDT_JADE = '#2f6b5a';
const EDT_LINE = '#060507';
const EDT_WING_N = 6, EDT_WING_LEN = 64;
const EDT_TUBE_N = 5;

// referencial do corpo: u (do quadril ao pescoço), n (para a frente do rosto), f = lado, fa = achatamento no giro
function edtFrame(S) {
  const f = Math.sign(S.face) || 1, fa = Math.abs(S.face);
  let ux = S.neck[0] - S.hip[0], uy = S.neck[1] - S.hip[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  return { f, fa, ux, uy, nx: -uy * f, ny: ux * f };
}
const edtBodyAt = (S, Fr, a, b) => [S.hip[0] + Fr.ux * a + Fr.nx * b, S.hip[1] + Fr.uy * a + Fr.ny * b];
function edtHeadFrame(S) {
  const f = Math.sign(S.face) || 1, fa = Math.abs(S.face);
  let ux = S.head[0] - S.neck[0], uy = S.head[1] - S.neck[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  return { f, fa, ux, uy, nx: -uy * f, ny: ux * f };
}
// ponto na cabeça em raios: lx para a frente do rosto, ly para cima
function edtHeadPt(S, H, lx, ly) {
  const hr = S.R.hr, k = Math.max(0.5, H.fa);
  return [S.head[0] + H.nx * lx * hr * k + H.ux * ly * hr, S.head[1] + H.ny * lx * hr * k + H.uy * ly * hr];
}

// asa do chapéu: a corda puxa de volta para a linha reta (para fora, na horizontal da cabeça) a cada passo
function edtWingStep(rope, root, dir, len, live, stiff) {
  rope.step(root, null, live);
  if (!live) return;
  const P = rope.pts, n = P.length;
  for (let i = 1; i < n; i++) {
    const u = i / (n - 1), tx = root[0] + dir[0] * len * u, ty = root[1] + dir[1] * len * u;
    P[i][0] += (tx - P[i][0]) * stiff; P[i][1] += (ty - P[i][1]) * stiff;
  }
}

function edtAttach(view) {
  const ex = {
    F: null, S: null, t: 0, heat: 0, pulse: 0, last: null,
    wingF: new PhysRope(EDT_WING_N, EDT_WING_LEN, { grav: 260, damp: 0.86, floor: 40 }),
    wingB: new PhysRope(EDT_WING_N, EDT_WING_LEN, { grav: 260, damp: 0.86, floor: 40 }),
    seal: new PhysRope(7, 52, { grav: 1600, damp: 0.95 }),
    tube: Array.from({ length: EDT_TUBE_N }, (_, i) => ({ a: 0, v: 0, len: 26 + (i * 7) % 9 })),
  };
  const all = () => [ex.wingF, ex.wingB, ex.seal];
  ex.step = (F, T, S, live) => {
    ex.F = F; ex.S = S;
    const Fr = edtFrame(S), H = edtHeadFrame(S), s = S.R.s, f = Fr.f;
    if (live) ex.t++;
    ex.heat += (clamp(S.P[PX.glow], 0, 1) - ex.heat) * 0.2;
    ex.pulse *= 0.9;
    // o corpo saltou de lugar (troca de lado, cena nova): as cordas recomeçam no lugar
    if (ex.last && Math.hypot(S.hip[0] - ex.last[0], S.hip[1] - ex.last[1]) > 140) for (const r of all()) r.ready = false;
    ex.last = S.hip.slice();
    // asas: saem da nuca, uma para a frente do rosto e outra para trás, quase na horizontal da cabeça
    const root = edtHeadPt(S, H, -0.1, 0.62), k = Math.max(0.35, H.fa);
    const side = [H.nx * k, H.ny * k], up = [H.ux, H.uy];
    const dF = [side[0] - up[0] * 0.04, side[1] - up[1] * 0.04], dB = [-side[0] - up[0] * 0.04, -side[1] - up[1] * 0.04];
    const len = EDT_WING_LEN * s * (0.4 + 0.6 * k);
    const stiff = 0.22 - ex.heat * 0.08;
    edtWingStep(ex.wingF, [root[0] + side[0] * S.R.hr * 0.9, root[1] + side[1] * S.R.hr * 0.9], dF, len, live, stiff);
    edtWingStep(ex.wingB, [root[0] - side[0] * S.R.hr * 0.9, root[1] - side[1] * S.R.hr * 0.9], dB, len, live, stiff);
    // selo de jade: pendurado do cinto, do lado da frente
    ex.seal.step(edtBodyAt(S, Fr, 6 * s, S.R.tw * 0.5), null, live);
    // tubo de talas: molas que respondem ao passo, ao pulo e ao golpe
    if (live) {
      const kick = -(F.vx || 0) * 0.00016 * f + (F.vy || 0) * 0.00008;
      ex.tube.forEach((q, i) => { q.v += -q.a * (0.16 + i * 0.01) + kick * (1 + i * 0.1); q.v *= 0.82; q.a = clamp(q.a + q.v, -0.9, 0.9); });
    }
  };
  ex.hit = (e, dmg) => {
    const m = 260 + Math.min(dmg, 140) * 5, d = e.dir || 1;
    ex.wingF.kick(e.px, e.py, d * m, -m * 0.5, 220);
    ex.wingB.kick(e.px, e.py, d * m, -m * 0.5, 220);
    ex.seal.kick(e.px, e.py, d * m, -m * 0.3, 200);
    ex.tube.forEach((q, i) => { q.v += (i % 2 ? 0.2 : -0.2) * d; });
  };
  ex.recoil = () => { ex.pulse = 1; ex.tube.forEach((q, i) => { q.v += i % 2 ? 0.12 : -0.12; }); };
  ex.land = (v) => { ex.tube.forEach(q => { q.v += v * 0.0003; }); };
  return ex;
}
