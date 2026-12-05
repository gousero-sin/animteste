// Desenho de Destiny (parte 1): a paleta das duas formas, a ankh (presente em tudo), o aparelho com física (capa, enxame de
// ankhs em órbita, fitas do cinto com ankh na ponta, cauda do elmo e fios de sangue) e o elmo. O corpo está em draw-destinybody.js.
// O elmo é desenho deste jogo: máscara de falcão em ouro com o bico curto, visor em forma de ankh aceso, coroa alta de duas
// plumas e a toalha listrada caindo atrás. No Lado Vermelho, a mesma geometria em carmesim e preto, com o ouro rachado.
'use strict';

const DTN_ORBIT_N = 6;
const DTN_HALO_N = 3;
const DTN_FADE_SPEED = 0.09;     // velocidade da troca de cor entre as formas
const DTN_PAL_STEPS = 24;
const DTN_HEM_GAP = 26;         // distância mínima entre as ankhs bordadas na barra da capa

const DTN_PAL_GOLD = {
  capeHi: '#ffdc6e', cape: '#e6ab2a', capeLo: '#9a650e', lining: '#1b4296', liningLo: '#0c1f55', hem: '#fff0b4', hemLo: '#a86f10', thread: '#7a4c07',
  metal: '#f5c740', metalHi: '#fff4ad', metalLo: '#a06e10', line: '#4a2d05', stripe: '#1d48a8', stripeHi: '#3a78e0',
  tunic: '#1a3f92', tunicHi: '#3268d2', tunicLo: '#0d2158', kilt: '#f7eed8', kiltLo: '#c8b78b', leg: '#13285a', legHi: '#25478e', legLo: '#0a1533',
  eye: '#7cf4ff', eyeHot: '#ffffff', ankh: '#ffd23e', ankhHi: '#fff6c0', ankhLo: '#c98a14', ankhInk: '#4f3205',
};
const DTN_PAL_RED = {
  capeHi: '#e12a42', cape: '#a10f24', capeLo: '#47060c', lining: '#120b0d', liningLo: '#050304', hem: '#ff6a5a', hemLo: '#5a0910', thread: '#2a0408',
  metal: '#bc1a30', metalHi: '#ff7e6c', metalLo: '#47060e', line: '#120204', stripe: '#0d0709', stripeHi: '#3a1419',
  tunic: '#17100f', tunicHi: '#3a1f22', tunicLo: '#070405', kilt: '#3a0a10', kiltLo: '#180509', leg: '#100a0b', legHi: '#311719', legLo: '#050304',
  eye: '#ff2a28', eyeHot: '#ffd9c8', ankh: '#e61c34', ankhHi: '#ff9a88', ankhLo: '#7f0a18', ankhInk: '#1f0306',
};
const DTN_RGB_GOLD = [255, 205, 80], DTN_RGB_RED = [255, 40, 50];
const dtnPalCache = [];
// a paleta do instante: k 0 é ouro, 1 é sangue. Guardada em degraus para não misturar cor a cada traço
function dtnPal(k) {
  const i = Math.round(clamp(k, 0, 1) * DTN_PAL_STEPS);
  if (dtnPalCache[i]) return dtnPalCache[i];
  const u = i / DTN_PAL_STEPS, out = { u };
  for (const key in DTN_PAL_GOLD) out[key] = u === 0 ? DTN_PAL_GOLD[key] : u === 1 ? DTN_PAL_RED[key] : mixHex(DTN_PAL_GOLD[key], DTN_PAL_RED[key], u);
  out.rgb = DTN_RGB_GOLD.map((v, j) => Math.round(lerp(v, DTN_RGB_RED[j], u))).join(',');
  dtnPalCache[i] = out;
  return out;
}

// ---------- a ankh ----------
// y para baixo no canvas: a alça fica no alto. Peça opaca com contorno de tinta, face clara e uma linha de brilho
function dtnAnkhPath(ctx, s, thick) {
  const w = thick * s, cy = -0.52 * s, rx = 0.34 * s, ry = 0.46 * s, arm = 0.62 * s, by = -0.02 * s;
  ctx.moveTo(-w, s);
  ctx.lineTo(-w * 0.82, by + w);
  ctx.lineTo(-arm, by + w * 1.1);
  ctx.lineTo(-arm, by - w * 0.9);
  ctx.lineTo(-w, by - w);
  ctx.bezierCurveTo(-rx * 1.5, cy + ry * 0.4, -rx * 1.2, cy - ry, 0, cy - ry);
  ctx.bezierCurveTo(rx * 1.2, cy - ry, rx * 1.5, cy + ry * 0.4, w, by - w);
  ctx.lineTo(arm, by - w * 0.9);
  ctx.lineTo(arm, by + w * 1.1);
  ctx.lineTo(w * 0.82, by + w);
  ctx.lineTo(w, s);
  ctx.closePath();
}
function drawDtnAnkh(ctx, x, y, s, rot, fill, ink, hi) {
  ctx.save();
  ctx.translate(x, y); ctx.rotate(rot);
  ctx.lineJoin = 'round';
  ctx.beginPath(); dtnAnkhPath(ctx, s, 0.15);
  // o furo da alça
  const hx = 0.17 * s, hy = 0.27 * s, cy = -0.53 * s;
  ctx.moveTo(hx, cy); ctx.ellipse(0, cy, hx, hy, 0, 0, TAU, true);
  ctx.fillStyle = fill; ctx.fill('evenodd');
  ctx.strokeStyle = ink; ctx.lineWidth = Math.max(1.2, s * 0.09); ctx.stroke();
  if (hi) {
    ctx.strokeStyle = hi; ctx.lineWidth = Math.max(0.8, s * 0.05); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-s * 0.05, s * 0.86); ctx.lineTo(-s * 0.05, s * 0.1);
    ctx.moveTo(-s * 0.5, -s * 0.04); ctx.lineTo(s * 0.1, -s * 0.04);
    ctx.moveTo(-s * 0.2, -s * 0.72); ctx.quadraticCurveTo(-s * 0.32, -s * 0.5, -s * 0.2, -s * 0.28);
    ctx.stroke();
  }
  ctx.restore();
}
const drawDtnAnkhPal = (ctx, x, y, s, rot, pal) => drawDtnAnkh(ctx, x, y, s, rot, pal.ankh, pal.ankhInk, pal.ankhHi);

// ---------- o aparelho ----------
const DTN_ROPES = [{ n: 6, len: 68, at: 7 }, { n: 5, len: 50, at: -7 }];
class DtnRig {
  constructor(view) {
    this.view = view;
    this.F = null; this.t = 0; this.fresh = true;
    this.sx = 0; this.sy = 0; this.sReady = false; this.sAlpha = 0; this.sigilOn = false;
    this.aux = 0; this.heat = 0; this.snap = 0; this.flare = 0; this.redK = 0; this.crack = 0;
    this.swarm = new OrbitSwarm(DTN_ORBIT_N, { radius: 84, flat: 0.32, speed: 1.5, hz: 2.4, zeta: 0.5 });
    this.halo = new OrbitSwarm(DTN_HALO_N, { radius: 40, flat: 0.28, speed: -2, hz: 3.4, zeta: 0.55 });
    this.ropes = DTN_ROPES.map(c => new PhysRope(c.n, c.len, { grav: 1500, damp: 0.975, floor: -3 }));
    this.tail = new PhysRope(5, 44, { grav: 1300, damp: 0.97, floor: -3 });
    this.blood = [new PhysRope(5, 40, { grav: 1800, damp: 0.96 }), new PhysRope(5, 30, { grav: 1800, damp: 0.96 })];
    this.scale = 0; this.scaleTilt = 0; this.scaleHit = 0; this.lit = 0; this.litPop = 0; this.printT = 0;
  }

  step(F, T, S, live, shakeX) {
    this.t++;
    this.F = F;
    const f = Math.sign(S.face) || 1;
    if (this.fresh) {
      // cada vista tem a própria cor de capa (no espelho, um pode estar vermelho e o outro não)
      for (const cl of this.view.cloths) cl.cfg = Object.assign({}, cl.cfg);
      this.fresh = false;
    }
    this.redK = approach(this.redK, F.dtnRedT > 0 ? 1 : 0, DTN_FADE_SPEED);
    this.dressCloth(dtnPal(this.redK));
    if (live) this.stirCape(F, T, S, f);

    const on = !!T.sigil && T.P[PX.pl] > 0.5 && F.st !== 'cine';
    if (T.sigil) {
      const dec = F.st === 'attack' ? 0.8 : 0.34;
      if (!this.sReady || !this.sigilOn) { this.sx = T.sigil[0]; this.sy = T.sigil[1]; this.sReady = true; } else { this.sx = lerp(this.sx, T.sigil[0], dec); this.sy = lerp(this.sy, T.sigil[1], dec); }
      this.aux = clamp(Math.round(T.P[PX.aux] || 0), 0, 4);
      S.sigil = [this.sx + shakeX, this.sy];
    }
    this.sigilOn = !!T.sigil;
    this.sAlpha = approach(this.sAlpha, on ? 1 : 0, 0.22);
    this.heat = approach(this.heat, clamp(T.P[PX.glow], 0, 1), 0.1);
    this.snap = Math.max(0, this.snap - 0.08);
    this.flare = Math.max(0, this.flare - 0.04);
    this.crack = Math.max(0, this.crack - 0.006);
    this.litPop = Math.max(0, this.litPop - 0.05);
    this.scaleHit = Math.max(0, this.scaleHit - 0.06);
    this.scale = approach(this.scale, F.dtnScale ? 1 : 0, 0.14);
    this.stepPhysics(F, S, f, live);
  }

  // a cor do pano acompanha a forma; o pano em si é o `look.cloth`, com física de verdade
  dressCloth(pal) {
    const [cape, skirt] = this.view.cloths;
    if (cape) { cape.cfg.color = pal.lining; cape.cfg.edge = pal.thread; cape.cfg.sheen = null; }
    if (skirt) { skirt.cfg.color = pal.kilt; skirt.cfg.edge = pal.metal; }
  }

  // a capa procura a forma de um sino atrás dele, abre no feitiço forte e no vermelho nunca fica de todo parada
  stirCape(F, T, S, f) {
    const C = this.view.cloths[0];
    if (!C || !C.ready) return;
    const s = S.R.s, t = this.t / 60, n = C.cols * C.rows, red = this.redK;
    const big = F.st === 'attack' || F.st === 'cine' ? clamp(T.P[PX.glow], 0, 1) : 0;
    const spd = Math.hypot(F.vx, F.vy), keep = 0.018 * (1 - clamp(spd / 520, 0, 0.85)), bx = S.neck[0], by = S.neck[1];
    const fan = clamp(Math.abs(F.vx) / 420, 0, 1);
    for (let i = C.cols; i < n; i++) {
      const r = Math.floor(i / C.cols), c = i - r * C.cols, k = r / (C.rows - 1), cu = c / (C.cols - 1) - 0.5;
      const rx = bx - f * (14 + k * 62) + cu * (52 + k * 128) * s, ry = Math.min(-2, by + k * C.len * 0.95 - Math.abs(cu) * k * 14 * s);
      C.x[i] += (rx - C.x[i]) * keep; C.y[i] += (ry - C.y[i]) * keep;
      let dx = Math.sin(t * 1.3 + r * 0.5 + c * 0.7) * 0.2 * k, dy = cu * fan * 1.4 * k + Math.sin(t * 6 + r * 0.8 + c * 0.6) * fan * 0.3 * k;
      dx -= f * big * 0.45 * k; dy -= big * 0.24 * k;
      dx -= f * red * (0.34 + Math.sin(t * 2.6 + c) * 0.3) * k; dy -= red * (0.32 + Math.sin(t * 3.2 + r) * 0.26) * k;
      if (this.flare > 0) { dx += cu * this.flare * 2.4 * k - f * this.flare * 1.2 * k; dy -= this.flare * 1.7 * k; }
      if (this.snap > 0) { const wave = Math.sin(k * 7 - (1 - this.snap) * 14); dx += f * this.snap * (1.6 + wave * 1.5) * k; dy -= this.snap * 1.2 * k * k; }
      C.x[i] += dx * s; C.y[i] += dy * s;
    }
  }

  // enxame com inércia, fitas do cinto, cauda do elmo e os fios de sangue das mãos
  stepPhysics(F, S, f, live) {
    const hr = S.R.hr, t = this.t / 60;
    this.lit = F.dtnRedT > 0 ? (F.dtnStacks || 0) : (F.dtnAnkh || 0);
    this.swarm.step(S.hip[0], lerp(S.hip[1], S.neck[1], 0.45), t, live);
    this.halo.step(S.head[0], S.head[1] - hr * 1.3, t, live);
    if (live && Math.abs(F.vx) > 300) this.swarm.spread = Math.min(1.4, this.swarm.spread + 0.01);
    const beltX = S.hip[0] + f * 5, beltY = lerp(S.hip[1], S.neck[1], 0.1);
    DTN_ROPES.forEach((c, i) => {
      const R = this.ropes[i];
      if (R.ready && Math.hypot(R.pts[0][0] - beltX, R.pts[0][1] - beltY) > 160) R.ready = false;
      R.step([beltX + f * c.at, beltY], null, live);
      if (live && Math.abs(F.vx) > 80) for (let k = 2; k < R.n; k++) R.old[k][0] += F.vx * DT * 0.03 * k;
    });
    const back = [S.head[0] - f * hr * 0.9, S.head[1] + hr * 0.5];
    if (this.tail.ready && Math.hypot(this.tail.pts[0][0] - back[0], this.tail.pts[0][1] - back[1]) > 160) this.tail.ready = false;
    this.tail.step(back, null, live);
    if (this.redK > 0.5) { this.blood[0].step(S.hF, null, live); this.blood[1].step(S.hB, null, live); } else for (const b of this.blood) b.ready = false;
  }

  // o golpe recebido espalha as ankhs e sacode as fitas
  hit(e, dmg) {
    const p = dmg * 7;
    this.swarm.kick(e.px, e.py, p);
    this.halo.kick(e.px, e.py, p * 0.6);
    for (const R of this.ropes) R.kick(e.px, e.py, (e.dir || 1) * p * 1.4, -p * 0.5, 170);
    this.snap = Math.max(this.snap, clamp(dmg / 50, 0.2, 1));
  }
  recoil(e) { this.swarm.kick(e.px, e.py, 120 + (e.dmg || 0) * 3); }
}

// ---------- elmo ----------
// referencial da cabeça: a para a frente do rosto, b para o alto, em raios da cabeça
function dtnHeadFrame(S) {
  const f = Math.sign(S.face) || 1, fa = Math.max(0.34, Math.abs(S.face)), hr = S.R.hr, H = S.head;
  let ux = H[0] - S.neck[0], uy = H[1] - S.neck[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  const nx = -uy * f, ny = ux * f;
  return { hr, f, fa, ux, uy, nx, ny, p: (a, b) => [H[0] + (nx * a * fa + ux * b) * hr, H[1] + (ny * a * fa + uy * b) * hr] };
}
const dtnSmooth = (ctx, pts) => { poly(ctx, catmullPts(pts, 3)); ctx.closePath(); };

// a toalha listrada que cai atrás do elmo, com a cauda de pano físico
function drawDtnNemes(ctx, H, pal, tail) {
  const { p, hr } = H, pts = [p(-0.32, 1), p(-1.02, 0.7), p(-1.42, -0.22), p(-1.38, -1.28), p(-0.82, -1.92), p(-0.14, -1.36), p(0.14, -0.72)];
  ctx.fillStyle = pal.metal; ctx.strokeStyle = pal.line; ctx.lineWidth = 2; dtnSmooth(ctx, pts); ctx.fill(); ctx.stroke();
  ctx.save();
  dtnSmooth(ctx, pts); ctx.clip();
  ctx.strokeStyle = pal.stripe; ctx.lineWidth = hr * 0.2; ctx.lineCap = 'butt';
  for (let i = 0; i < 6; i++) {
    const u = -0.2 + i * 0.3;
    poly(ctx, catmullPts([p(-0.2, u + 0.5), p(-0.8, u), p(-1.6, u - 0.34)], 3)); ctx.stroke();
  }
  ctx.strokeStyle = pal.metalHi; ctx.lineWidth = hr * 0.05;
  poly(ctx, catmullPts([p(-0.5, 0.96), p(-1.12, 0.44), p(-1.3, -0.5)], 3)); ctx.stroke();
  ctx.restore();
  // a cauda atrás do pescoço, com física
  if (tail && tail.ready) {
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.strokeStyle = pal.line; ctx.lineWidth = hr * 0.5; poly(ctx, tail.pts); ctx.stroke();
    ctx.strokeStyle = pal.metal; ctx.lineWidth = hr * 0.36; poly(ctx, tail.pts); ctx.stroke();
    ctx.strokeStyle = pal.stripe; ctx.lineWidth = hr * 0.12; poly(ctx, tail.pts); ctx.stroke();
    const e = tail.pts[tail.n - 1];
    drawDtnAnkhPal(ctx, e[0], e[1] + hr * 0.5, hr * 0.5, 0, pal);
  }
}
// a coroa: duas penas altas e retas, coladas uma na outra e levemente jogadas para trás, com faixas em chevron. O disco
// solar fica na base, na frente: é o que dá a silhueta de longe
function drawDtnCrown(ctx, H, pal, t, heat) {
  const { p, hr } = H, base = 1.0, top = 3.2, lean = -0.3;
  const at = (u, v) => p(lerp(-0.56, 0.2, u) * lerp(1, 0.78, v) + lean * v - 0.04, lerp(base, top, v));
  const outline = [at(0, 0), at(0, 0.5), at(0.02, 0.94), at(0.24, 1.02), at(0.47, 0.95), at(0.53, 0.95), at(0.76, 1.02), at(0.98, 0.94), at(1, 0.5), at(1, 0)];
  const g0 = at(0, 0.3), g1 = at(1, 0.3), g = ctx.createLinearGradient(g0[0], g0[1], g1[0], g1[1]);
  g.addColorStop(0, pal.metalLo); g.addColorStop(0.45, pal.metal); g.addColorStop(0.8, pal.metalHi); g.addColorStop(1, pal.metal);
  ctx.fillStyle = g; ctx.strokeStyle = pal.line; ctx.lineWidth = 2.2; ctx.lineJoin = 'round';
  dtnSmooth(ctx, outline); ctx.fill(); ctx.stroke();
  ctx.save();
  dtnSmooth(ctx, outline); ctx.clip();
  for (let i = 0; i < 7; i++) {
    const v = 0.08 + i * 0.135;
    ctx.strokeStyle = pal.stripe; ctx.lineWidth = hr * 0.17;
    poly(ctx, [at(-0.1, v + 0.06), at(0.5, v - 0.015), at(1.1, v + 0.06)]); ctx.stroke();
    ctx.strokeStyle = pal.metalHi; ctx.lineWidth = hr * 0.03;
    poly(ctx, [at(-0.1, v + 0.1), at(0.5, v + 0.025), at(1.1, v + 0.1)]); ctx.stroke();
  }
  ctx.strokeStyle = pal.line; ctx.lineWidth = 1.8;
  poly(ctx, [at(0.5, -0.05), at(0.5, 1.05)]); ctx.stroke();
  ctx.restore();
  // o disco solar na base
  const c = p(0.2, 1.2), R = hr * 0.36;
  ctx.fillStyle = pal.ankh; ctx.strokeStyle = pal.line; ctx.lineWidth = 1.8;
  circle(ctx, c[0], c[1], R); ctx.fill(); ctx.stroke();
  ctx.fillStyle = pal.ankhHi; circle(ctx, c[0] - R * 0.25, c[1] - R * 0.25, R * (0.34 + heat * 0.2)); ctx.fill();
  void t;
}
// a máscara de falcão: bico curto, visor em ankh aceso, faixa pintada em volta do olho
function drawDtnMask(ctx, H, pal, t, heat, crack) {
  const { p, hr, f } = H;
  const pts = [p(1.0, 0.36), p(1.28, -0.1), p(1.02, -0.3), p(0.84, -0.62), p(0.62, -0.98), p(0.02, -1.06), p(-0.72, -0.82), p(-1.04, -0.08), p(-0.86, 0.72), p(-0.2, 1.16), p(0.62, 0.96)];
  const a = p(0.8, 0.8), b = p(-0.8, -0.9), g = ctx.createLinearGradient(a[0], a[1], b[0], b[1]);
  g.addColorStop(0, pal.metalHi); g.addColorStop(0.38, pal.metal); g.addColorStop(1, pal.metalLo);
  ctx.fillStyle = g; ctx.strokeStyle = pal.line; ctx.lineWidth = 2.4; ctx.lineJoin = 'round';
  dtnSmooth(ctx, pts); ctx.fill(); ctx.stroke();
  ctx.save();
  dtnSmooth(ctx, pts); ctx.clip();
  // divisão entre máscara e casco
  ctx.strokeStyle = pal.line; ctx.lineWidth = 1.8;
  poly(ctx, catmullPts([p(0.2, 1.16), p(-0.14, 0.32), p(-0.28, -0.3), p(0.1, -1.08)], 3)); ctx.stroke();
  // listras do casco, atrás
  ctx.strokeStyle = pal.stripe; ctx.lineWidth = hr * 0.17;
  for (const u of [-0.45, -0.75, -1]) { poly(ctx, catmullPts([p(u + 0.32, 1.1), p(u, 0.2), p(u + 0.06, -0.9)], 3)); ctx.stroke(); }
  // brilho do metal
  ctx.strokeStyle = pal.metalHi; ctx.lineWidth = hr * 0.09; ctx.lineCap = 'round';
  poly(ctx, catmullPts([p(0.86, 0.72), p(0.36, 0.96), p(-0.1, 1.02)], 3)); ctx.stroke();
  // a faixa pintada: linha do olho do falcão, com a gota embaixo
  ctx.strokeStyle = pal.stripe; ctx.lineWidth = hr * 0.14;
  poly(ctx, catmullPts([p(1.0, 0.34), p(0.54, 0.5), p(0.06, 0.34), p(-0.22, 0.2)], 3)); ctx.stroke();
  poly(ctx, catmullPts([p(0.24, -0.38), p(0.16, -0.72), p(0.34, -0.8)], 3)); ctx.stroke();
  // o bico
  ctx.fillStyle = pal.metalLo; ctx.strokeStyle = pal.line; ctx.lineWidth = 1.2;
  dtnSmooth(ctx, [p(1.32, -0.08), p(0.98, 0.04), p(0.78, -0.2), p(0.86, -0.36), p(1.06, -0.3)]); ctx.fill(); ctx.stroke();
  ctx.restore();
  // o visor: uma ankh recortada, e dentro dela a luz
  const v = p(0.52, 0.02), rot = Math.atan2(H.uy, H.ux) + Math.PI / 2, pulse = 0.85 + Math.sin(t * 3.2) * 0.15, sz = hr * 0.5;
  drawDtnAnkh(ctx, v[0], v[1], sz, rot, '#090503', '#090503');
  ctx.save();
  ctx.globalAlpha = pulse;
  drawDtnAnkh(ctx, v[0], v[1], sz * 0.8, rot, pal.eye, pal.eye);
  ctx.globalAlpha = pulse * 0.9;
  drawDtnAnkh(ctx, v[0], v[1], sz * 0.42, rot, pal.eyeHot, pal.eyeHot);
  ctx.restore();
  // o brilho do visor (sprites em cache): halo, miolo e, quando ele aquece, o risco horizontal de lente
  const R = hr * (0.9 + heat * 0.5), red = pal.u > 0.5;
  dtnGlow(ctx, v[0], v[1], R, red, 0.34 + heat * 0.3, 'halo');
  dtnGlow(ctx, v[0], v[1], R * 0.4, red, (0.3 + heat * 0.5) * pulse, 'core');
  if (heat > 0.3) {
    const L = dtnLitOf(red), a = (heat - 0.3) * 0.9 * pulse, op = ctx.globalCompositeOperation, ga = ctx.globalAlpha;
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = ga * a;
    ctx.drawImage(SpriteCache.soft(L.core[0], L.core[1], L.core[2]), v[0] - R * 2.6, v[1] - R * 0.12, R * 5.2, R * 0.24);
    ctx.globalCompositeOperation = op; ctx.globalAlpha = ga;
  }
  // a cobra da testa
  const u0 = p(0.82, 0.62), u1 = p(0.98, 0.98), u2 = p(1.14, 1.02);
  ctx.lineCap = 'round'; ctx.strokeStyle = pal.line; ctx.lineWidth = hr * 0.22; poly(ctx, catmullPts([u0, u1, u2], 3)); ctx.stroke();
  ctx.strokeStyle = pal.metalHi; ctx.lineWidth = hr * 0.11; poly(ctx, catmullPts([u0, u1, u2], 3)); ctx.stroke();
  ctx.fillStyle = pal.eye; circle(ctx, u2[0], u2[1], hr * 0.07); ctx.fill();
  // no Lado Vermelho (e no instante de virar) o ouro racha e a luz sai pelas frestas
  const K = Math.max(crack, pal.u * 0.3);
  if (K > 0.02) {
    const rr = rng(4), out = pal.u > 0.5 ? '#ff7a58' : '#fff4b0';
    ctx.strokeStyle = out; ctx.lineWidth = 1.3 * Math.min(1.4, K + 0.4); ctx.globalAlpha = Math.min(1, K * 1.5);
    for (let i = 0; i < 5; i++) {
      let a0 = rr() * 1.6 - 0.8, b0 = rr() * 1.6 - 0.7;
      const line = [p(a0, b0)];
      for (let k = 0; k < 3; k++) { a0 += (rr() - 0.5) * 0.7; b0 += (rr() - 0.5) * 0.7; line.push(p(a0, b0)); }
      poly(ctx, line); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  void f;
}
function drawDtnHelm(ctx, S, ex, t) {
  const H = dtnHeadFrame(S), pal = dtnPal(ex ? ex.redK : 0), heat = clamp(S.P[PX.glow], 0, 1);
  ctx.save();
  drawDtnNemes(ctx, H, pal, ex && ex.tail);
  drawDtnCrown(ctx, H, pal, t, heat);
  drawDtnMask(ctx, H, pal, t, heat, ex ? ex.crack : 0);
  ctx.restore();
}

// ---------- a capa por cima do pano físico ----------
// o avesso é o pano cru (lápis-lazúli ou preto); por fora, o ouro (ou o carmesim), a barra bordada e as ankhs bordadas
function drawDtnCape(ctx, ex, S, shift, alpha) {
  const C = ex.view.cloths[0];
  if (!C || !C.ready) return;
  const pal = dtnPal(ex.redK), f = Math.sign(S.face) || 1, cols = C.cols, rows = C.rows, hemI = C.idx(cols >> 1, rows - 1);
  const away = clamp(Math.hypot(C.x[hemI] - S.hip[0], C.y[hemI] - S.hip[1]) / 170 - 0.5, 0, 1), lin = 0.08 + away * 0.3;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const side = f > 0 ? 0 : cols - 1, other = cols - 1 - side, pts = [];
  for (let r = 0; r < rows; r++) {
    const i0 = C.idx(side, r), i1 = C.idx(other, r), w = lin * (r / (rows - 1));
    pts.push([lerp(C.x[i0], C.x[i1], w) + shift, lerp(C.y[i0], C.y[i1], w)]);
  }
  const step = side === 0 ? 1 : -1;
  for (let c = side + step; c !== other + step; c += step) pts.push([C.x[C.idx(c, rows - 1)] + shift, C.y[C.idx(c, rows - 1)]]);
  for (let r = rows - 2; r >= 0; r--) pts.push([C.x[C.idx(other, r)] + shift, C.y[C.idx(other, r)]]);
  const outer = catmullPts(pts, 2);
  const g = ctx.createLinearGradient(C.x[C.idx(0, 0)], C.y[C.idx(0, 0)], C.x[hemI], C.y[hemI]);
  g.addColorStop(0, pal.capeHi); g.addColorStop(0.45, pal.cape); g.addColorStop(1, pal.capeLo);
  ctx.fillStyle = g; poly(ctx, outer); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = pal.thread; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.save();
  poly(ctx, outer); ctx.closePath(); ctx.clip();
  // as dobras e o brilho que corre nelas
  for (let c = 1; c < cols - 1; c++) {
    const col = catmullPts(C.column(c, shift), 2);
    ctx.strokeStyle = pal.thread; ctx.globalAlpha = alpha * 0.4; ctx.lineWidth = 5; poly(ctx, col); ctx.stroke();
    ctx.strokeStyle = pal.capeHi; ctx.globalAlpha = alpha * 0.4; ctx.lineWidth = 2.2; poly(ctx, col.map(p => [p[0] + 4, p[1]])); ctx.stroke();
  }
  ctx.globalAlpha = alpha;
  // a barra: duas fitas com ankhs pequenas entre elas
  const row = r => { const out = []; for (let c = 0; c < cols; c++) out.push([C.x[C.idx(c, r)] + shift, C.y[C.idx(c, r)]]); return catmullPts(out, 3); };
  const hemA = row(rows - 1), hemB = row(rows - 2);
  ctx.strokeStyle = pal.hemLo; ctx.lineWidth = 8; poly(ctx, hemB); ctx.stroke();
  ctx.strokeStyle = pal.hem; ctx.lineWidth = 4; poly(ctx, hemB); ctx.stroke();
  ctx.strokeStyle = pal.hemLo; ctx.lineWidth = 12; poly(ctx, hemA); ctx.stroke();
  ctx.strokeStyle = pal.hem; ctx.lineWidth = 5; poly(ctx, hemA); ctx.stroke();
  ctx.restore();
  // as ankhs bordadas seguem o pano: na barra, nas colunas, e uma grande no meio das costas
  const point = (cu, r) => { const c = clamp(cu, 0, cols - 1), c0 = Math.floor(c), c1 = Math.min(cols - 1, c0 + 1), u = c - c0, r0 = Math.floor(r), r1 = Math.min(rows - 1, r0 + 1), v = r - r0;
    const P = (a, b) => [C.x[C.idx(a, b)], C.y[C.idx(a, b)]], A = P(c0, r0), B = P(c1, r0), D = P(c0, r1), E = P(c1, r1);
    return [lerp(lerp(A[0], B[0], u), lerp(D[0], E[0], u), v) + shift, lerp(lerp(A[1], B[1], u), lerp(D[1], E[1], u), v)]; };
  const angleAt = (cu, r) => { const a = point(cu, Math.max(0, r - 0.5)), b = point(cu, Math.min(rows - 1, r + 0.5)); return Math.atan2(b[1] - a[1], b[0] - a[0]) - Math.PI / 2; };
  const inside = c => (f > 0 ? c >= lin * (cols - 1) : c <= (cols - 1) * (1 - lin));
  // (o pano dobrado junta as colunas: duas ankhs muito perto viram uma só)
  let last = null;
  for (let i = 0; i < 5; i++) {
    const c = 0.5 + i * (cols - 2) / 4, r = rows - 2.8;
    if (!inside(c)) continue;
    const q = point(c, r);
    if (last && Math.hypot(q[0] - last[0], q[1] - last[1]) < DTN_HEM_GAP) continue;
    last = q;
    drawDtnAnkh(ctx, q[0], q[1], 10, angleAt(c, r), pal.hem, pal.thread);
  }
  for (const [c, r, s] of [[1.2, 6.6, 12], [cols - 2.2, 6.6, 12], [(cols - 1) / 2, 3.2, 12]]) {
    if (!inside(c)) continue;
    const q = point(c, r);
    drawDtnAnkh(ctx, q[0], q[1], s, angleAt(c, r), pal.hem, pal.thread);
  }
  const mid = (cols - 1) / 2;
  if (inside(mid)) {
    const q = point(mid, 7.2);
    drawDtnAnkh(ctx, q[0], q[1], 30, angleAt(mid, 7.2), pal.hem, pal.thread, pal.capeHi);
  }
  ctx.restore();
}

// ---------- ankhs em órbita ----------
// só as que ele já ganhou (ouro) ou os stacks (sangue). Atrás do corpo com depth < 0; na frente com depth > 0. Metal de
// verdade (o reflexo corre quando giram), mais brilho na frente, e a centelha na que acabou de chegar
function drawDtnOrbit(ctx, ex, pal, front) {
  const { swarm, halo, lit, litPop } = ex, red = pal.u > 0.5;
  for (let i = 0; i < lit && i < DTN_ORBIT_N; i++) {
    const q = swarm.items[i];
    if ((q.depth > 0) !== front) continue;
    const k = 0.78 + 0.28 * q.depth, pop = i === lit - 1 ? 1 + litPop * 0.9 : 1, rot = q.a * 0.4 + Math.sin(ex.t * 0.04 + i) * 0.3;
    drawDtnAnkhLit(ctx, q.x, q.y, 14 * k * pop, rot, pal, front ? 0.35 + 0.2 * q.depth : 0.12, Math.sin(ex.t * 0.05 + i * 1.3) * 0.8);
    if (pop > 1.05) dtnGlint(ctx, q.x, q.y - 6, 30 * litPop, red, litPop, ex.t * 0.1);
  }
  for (const q of halo.items) {
    if ((q.depth > 0) !== front) continue;
    drawDtnAnkh(ctx, q.x, q.y, 6.5 * (0.8 + 0.2 * q.depth), q.a * 0.5, pal.metalHi, pal.line);
  }
}
