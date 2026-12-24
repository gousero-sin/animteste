// Emiscero: aparelho físico (só apresentação). Tudo nele é pano, couro e cabelo que obedecem ao FURACÃO: o vento da vista
// sopra sempre para o lado onde ele está, mais forte quanto maior o nível. Quem se mexe é o ar; o rosto não.
//  - CABELO branco comprido: duas cordas (PhysRope) presas na nuca, desenhadas atrás da cabeça (nunca cobrem o rosto).
//  - SAIOTE: sete tiras pesadas de couro e bronze, uma corda curta cada; escorrem por cima da coxa que sobe.
//  - MANTO DE NUVEM: uma corda presa no ombro de trás; a nuvem é desenhada em volta dela (draw-emiscero.js).
//  - O OLHO DO PEITO: abre com o canal aux, pisca sozinho, arregala no golpe recebido; a espiral de cicatriz gira devagar.
//  - Não sangra: as feridas genéricas da vista são esvaziadas a cada quadro (no lugar delas, claridade).
'use strict';

const EMS_INK = '#0b1016', EMS_LIGHT_RGB = '127,212,255', EMS_PALE_RGB = '220,233,242', EMS_BOLT_RGB = '255,233,168';
const EMS_KO_ST = new Set(['ko', 'koDown']);
const EMS_HAIR_N = 7, EMS_HAIR_LEN = [82, 62], EMS_CAPE_N = 6, EMS_CAPE_LEN = 78;
const EMS_STRIPS = [-0.98, -0.72, -0.42, -0.08, 0.26, 0.58, 0.86], EMS_STRIP_N = 4, EMS_STRIP_LEN = 52;
const EMS_CLOTH_MAX = 1.1, EMS_CLOTH_VREL = 9;
const EMS_CONE_GROUND = 78 * Math.PI / 180, EMS_CONE_AIR = 122 * Math.PI / 180;

// referencial do tronco: u (do quadril ao pescoço), n (para a frente do rosto)
function emsDFrame(S) {
  const f = Math.sign(S.face) || 1, fa = Math.max(0.35, Math.abs(S.face));
  let ux = S.neck[0] - S.hip[0], uy = S.neck[1] - S.hip[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  return { f, fa, ux, uy, nx: -uy * f, ny: ux * f, T: d };
}
const emsDMix = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
const emsDBack = S => { const t = ((S.P[PX.turn] % 2) + 2) % 2; return t > 0.5 && t < 1.5; };
// ponto no referencial do tronco a partir de uma origem (a ao longo de u, b ao longo de n)
const emsDAt = (o, fr, a, b, out = [0, 0]) => { out[0] = o[0] + fr.ux * a + fr.nx * b * fr.fa; out[1] = o[1] + fr.uy * a + fr.ny * b * fr.fa; return out; };

// o vento da vista: lado e força (-1 a 1). Com furacão, para ele; sem, uma brisa para as costas
function emsWindOf(F, f) {
  const M = typeof G !== 'undefined' && G ? G.M : null, E = M && M.projectiles && F.slot !== undefined ? emsTor(M, F.slot) : null;
  if (!E) return { w: -f * 0.22, lvl: 0, tight: 0 };
  const d = E.x - F.x, near = Math.abs(d) < 30;
  return { w: (near ? Math.sin(E.ph) : Math.sign(d)) * (0.3 + 0.13 * E.lvl), lvl: E.lvl, tight: E.tight > 0 ? 1 : 0 };
}

function emsLookAttach(view) {
  const ex = {
    F: null, S: null, t: 0, glow: 0, zap: 0, aux: 0, flash: 0, ko: 0, f: 0, wind: 0, lvl: 0, spin: 0, blink: 0, wide: 0,
    hair: EMS_HAIR_LEN.map(L => new PhysRope(EMS_HAIR_N, L, { grav: 900, damp: 0.93, floor: -2 })),
    cape: new PhysRope(EMS_CAPE_N, EMS_CAPE_LEN, { grav: 950, damp: 0.92, floor: -2 }),
    strip: EMS_STRIPS.map(() => new PhysRope(EMS_STRIP_N, EMS_STRIP_LEN, { grav: 1900, damp: 0.9, floor: -1 })),
    at: { hair: [[0, 0], [0, 0]], cape: [0, 0], strip: EMS_STRIPS.map(() => [0, 0]) }, prev: new Map(), resets: 0, ry: null, rvy: 0,
  };
  ex.step = (F, T, S, live) => {
    ex.F = F; ex.S = S;
    if (view.wounds) view.wounds.length = 0;
    if (live) ex.t++;
    const P = S.P;
    ex.glow += (clamp(P[PX.glow], 0, 1) - ex.glow) * 0.3;
    ex.zap += (clamp(P[PX.zap], 0, 1) - ex.zap) * 0.45;
    ex.aux += (clamp(P[PX.aux], 0, 1) - ex.aux) * 0.3;
    if (live) { ex.flash *= 0.86; ex.wide *= 0.93; }
    const M = typeof G !== 'undefined' && G ? G.M : null;
    const dead = EMS_KO_ST.has(F.st) && F.hp <= 0 && (!M || M.phase !== 'fight');
    ex.ko += ((dead ? 1 : 0) - ex.ko) * (live ? 0.04 : 0);
    const fr = emsDFrame(S), W = emsWindOf(F, fr.f);
    ex.wind += (W.w - ex.wind) * 0.08; ex.lvl += (W.lvl - ex.lvl) * 0.1;
    if (live) ex.spin += 0.007 + 0.004 * ex.lvl + 0.05 * ex.glow + 0.03 * W.tight;
    // pisca devagar, de tempos em tempos
    ex.blink = ex.t % 230 < 10 ? Math.sin((ex.t % 230) / 10 * Math.PI) : 0;
    if (ex.f && ex.f !== fr.f) emsMirrorCloth(ex, S.hip[0]);
    ex.f = fr.f;
    emsStepCloth(ex, S, fr, live);
  };
  ex.ropes = () => [...ex.hair, ex.cape, ...ex.strip];
  ex.hit = (e, dmg) => {
    const d = e.dir || 1, m = 200 + Math.min(dmg, 150) * 4;
    for (const R of ex.ropes()) if (R.ready) R.kick(R.pts[1][0], R.pts[1][1], d * m, -m * 0.35, 120);
    ex.flash = Math.min(1, ex.flash + 0.3 + dmg / 200); ex.wide = 1;
  };
  ex.recoil = () => { ex.flash = Math.min(1, ex.flash + 0.2); };
  return ex;
}
// quanto o olho do peito está aberto (0 fechado, 1 aberto, até 1,35 arregalado)
const emsEyeOpen = ex => Math.max(0, (0.62 + 0.38 * ex.aux + 0.35 * ex.wide * (1 - ex.aux)) * (1 - ex.blink) * (1 - ex.ko));

// ---------- panos ----------
function emsMirrorCloth(ex, x0) {
  for (const R of ex.ropes()) {
    if (!R.ready) continue;
    for (let i = 0; i < R.n; i++) { R.pts[i][0] = 2 * x0 - R.pts[i][0]; R.old[i][0] = 2 * x0 - R.old[i][0]; }
  }
}
// nenhum nó passa à frente da linha do quadril ao pescoço (mais uma folga)
function emsKeepBehind(R, S, fr, slack) {
  for (let i = 1; i < R.n; i++) {
    const p = R.pts[i], b = ((p[0] - S.hip[0]) * fr.nx + (p[1] - S.hip[1]) * fr.ny) / fr.fa;
    if (b > slack) { p[0] -= fr.nx * (b - slack); p[1] -= fr.ny * (b - slack); }
  }
}
// cada elo a no máximo 1,1× do natural
function emsClampRope(R, maxK) {
  const P = R.pts, seg = R.seg * maxK;
  for (let i = 1; i < R.n; i++) {
    const dx = P[i][0] - P[i - 1][0], dy = P[i][1] - P[i - 1][1], d = Math.hypot(dx, dy);
    if (d > seg) { P[i][0] = P[i - 1][0] + dx / d * seg; P[i][1] = P[i - 1][1] + dy / d * seg; }
  }
}
// arrasto relativo à âncora, com a velocidade de cada nó limitada: o tranco do corpo não vira chicotada
function emsDragWith(R, a, prev, damp) {
  if (!prev || !R.ready) return;
  const vx = clamp(a[0] - prev[0], -30, 30), vy = clamp(a[1] - prev[1], -30, 30), k = 1 - damp;
  for (let i = 1; i < R.n; i++) {
    const O = R.old[i], P = R.pts[i];
    O[0] -= k * vx * 0.5; O[1] -= k * vy;
    const rx = P[0] - O[0] - vx, ry = P[1] - O[1] - vy, d = Math.hypot(rx, ry);
    if (d > EMS_CLOTH_VREL) { const u = EMS_CLOTH_VREL / d; O[0] = P[0] - vx - rx * u; O[1] = P[1] - vy - ry * u; }
  }
}
// cada elo dentro de um cone em volta do "para baixo", e o chão de novo depois
function emsCone(R, maxA) {
  const P = R.pts, c = Math.cos(maxA), sn = Math.sin(maxA);
  for (let i = 1; i < R.n; i++) {
    const dx = P[i][0] - P[i - 1][0], dy = P[i][1] - P[i - 1][1], d = Math.hypot(dx, dy);
    if (d > 1e-6 && dy / d < c) { const side = dx < 0 ? -1 : 1; P[i][0] = P[i - 1][0] + side * sn * d; P[i][1] = P[i - 1][1] + c * d; }
    if (P[i][1] > R.floor) P[i][1] = R.floor;
  }
}
function emsRopeSane(R, a, len) {
  for (const p of R.pts) if (!Number.isFinite(p[0]) || !Number.isFinite(p[1]) || Math.hypot(p[0] - a[0], p[1] - a[1]) > len * 1.6) return false;
  return true;
}
// a tira escorre por cima da coxa que sobe (fica do lado de fora da linha do quadril ao joelho)
function emsDrape(R, hip, knee, side, gap) {
  const dx = knee[0] - hip[0], dy = knee[1] - hip[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
  const nx = uy * side, ny = -ux * side;               // para fora: a frente da coxa da frente, as costas da de trás
  for (let i = 1; i < R.n; i++) {
    const p = R.pts[i], qx = p[0] - hip[0], qy = p[1] - hip[1], a = qx * ux + qy * uy, b = qx * nx + qy * ny;
    if (a > 0 && a < L * 1.1 && b < gap && b > -30) { p[0] += nx * (gap - b) * 0.7; p[1] += ny * (gap - b) * 0.7; }
  }
}
function emsStepRope(ex, R, a, key, live, o) {
  R.step(a, null, live);
  const prev = ex.prev.get(key);
  if (live) {
    emsDragWith(R, a, prev, R.damp);
    for (let i = 1; i < R.n; i++) R.pts[i][0] += (ex.wind * o.wind + Math.sin(ex.t * o.hz + i * 0.85 + o.ph) * (0.1 + Math.abs(ex.wind) * 0.35) * o.flap) * (i / R.n);
  }
  ex.prev.set(key, [a[0], a[1]]);
  if (o.keep) o.keep(R);
  emsCone(R, o.cone); emsClampRope(R, EMS_CLOTH_MAX);
  if (R.ready && !emsRopeSane(R, a, o.len)) { R.ready = false; ex.resets++; }
}
function emsStepCloth(ex, S, fr, live) {
  const s = S.R.s, air = ex.F && ex.F.y < -2, tw = S.R.tw;
  // na queda o pano cai junto: herda a aceleração do corpo para baixo
  if (live) {
    const y = S.hip[1];
    if (ex.ry !== null) {
      const vy = y - ex.ry, ay = vy - ex.rvy; ex.rvy = vy;
      if (air && ay > 0) { const k = Math.min(ay, 1.5) * 0.8; for (const R of ex.ropes()) if (R.ready) for (let i = 1; i < R.n; i++) R.pts[i][1] += k; }
    }
    ex.ry = y;
  }
  const hx = S.head[0] - S.neck[0], hy = S.head[1] - S.neck[1], hd = Math.hypot(hx, hy) || 1, ux = hx / hd, uy = hy / hd, hr = 21 * s, nx = -uy * fr.f, ny = ux * fr.f;
  for (let i = 0; i < 2; i++) {
    const a = ex.at.hair[i], up = i ? -0.1 : 0.22, bk = i ? -0.72 : -0.8;
    a[0] = S.head[0] + (ux * up + nx * bk) * hr; a[1] = S.head[1] + (uy * up + ny * bk) * hr;
    emsStepRope(ex, ex.hair[i], a, 'h' + i, live, { wind: 1.5 - i * 0.3, flap: 1.1, hz: 0.11, ph: i * 1.7, cone: air ? 2.4 : 1.62, len: EMS_HAIR_LEN[i] });
  }
  emsDAt(S.hip, fr, fr.T * 0.93, -tw * 0.7, ex.at.cape);
  emsStepRope(ex, ex.cape, ex.at.cape, 'c', live, { wind: 0.9, flap: 0.8, hz: 0.06, ph: 0.4, cone: air ? EMS_CONE_AIR : EMS_CONE_GROUND, len: EMS_CAPE_LEN, keep: R => emsKeepBehind(R, S, fr, -4 * s) });
  for (let i = 0; i < EMS_STRIPS.length; i++) {
    const b = EMS_STRIPS[i], a = emsDAt(S.hip, fr, 1 * s, b * tw * 0.8, ex.at.strip[i]), front = b > 0;
    emsStepRope(ex, ex.strip[i], a, i, live, { wind: 1.0, flap: 0.7, hz: 0.13, ph: i * 0.6, cone: air ? EMS_CONE_AIR : 1.2, len: EMS_STRIP_LEN,
      keep: R => emsDrape(R, S.hip, front ? S.kF : S.kB, front ? fr.f : -fr.f, (9 + Math.abs(b) * 6) * s) });
  }
}
// a maior razão entre um elo e o natural (o teste do pano que não estica)
function emsClothStretch(ex) {
  let m = 0;
  for (const R of ex.ropes()) if (R.ready) for (let i = 1; i < R.n; i++) m = Math.max(m, Math.hypot(R.pts[i][0] - R.pts[i - 1][0], R.pts[i][1] - R.pts[i - 1][1]) / R.seg);
  return m;
}
