// Aparelho do Senhor do Sono: tudo o que tem física própria pendurado no corpo. A bolsa de couro de areia e a gema (PhysRope), as
// mariposas pálidas que o seguem (OrbitSwarm), a areia que cai sem parar da barra da capa e das mangas (grãos próprios, opacos, com
// sombra embaixo para ler em palco claro) e as formas que a areia toma na ponta do gesto: punhado, mão, lâmina, mariposa, onda.
// Só apresentação.
'use strict';

const SNO_POUCH_LEN = 24, SNO_GEM_LEN = 34;
const SNO_MOTHS = 6;
const SNO_GRAIN_CAP = 150, SNO_GRAIN_G = 520;
const SNO_CAPE_SMOOTH = 0.3;

// referencial do corpo: u (do quadril ao pescoço), n (para a frente do rosto), f = lado, fa = achatamento no giro
function snoFrame(S) {
  const f = Math.sign(S.face) || 1, fa = Math.abs(S.face);
  let ux = S.neck[0] - S.hip[0], uy = S.neck[1] - S.hip[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  return { f, fa, ux, uy, nx: -uy * f, ny: ux * f };
}
function snoHeadFrame(S) {
  const f = Math.sign(S.face) || 1, fa = Math.abs(S.face);
  let ux = S.head[0] - S.neck[0], uy = S.head[1] - S.neck[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  return { f, fa, ux, uy, nx: -uy * f, ny: ux * f };
}
const snoAt = (S, Fr, a, b) => [S.hip[0] + Fr.ux * a + Fr.nx * b, S.hip[1] + Fr.uy * a + Fr.ny * b];

// pano pesado não amassa em zigue-zague
function snoSmoothCloth(C) {
  const cols = C.cols, rows = C.rows, x = C.x, y = C.y;
  for (let r = 1; r < rows - 1; r++) {
    for (let c = 1; c < cols - 1; c++) {
      const i = r * cols + c;
      x[i] += ((x[i - 1] + x[i + 1] + x[i - cols] + x[i + cols]) * 0.25 - x[i]) * SNO_CAPE_SMOOTH;
      y[i] += ((y[i - 1] + y[i + 1] + y[i - cols] + y[i + cols]) * 0.25 - y[i]) * SNO_CAPE_SMOOTH;
    }
  }
}

class SnoRig {
  constructor(view) {
    this.view = view; this.F = null; this.t = 0;
    this.sx = 0; this.sy = 0; this.sReady = false; this.sAlpha = 0; this.sigilOn = false; this.aux = 0;
    this.heat = 0; this.open = 0; this.flare = 0; this.spine = 0; this.spineV = 0;
    this.pouch = new PhysRope(4, SNO_POUCH_LEN, { grav: 1500, damp: 0.975, floor: -3 });
    this.gem = new PhysRope(4, SNO_GEM_LEN, { grav: 1300, damp: 0.975, floor: -3 });
    this.moths = new OrbitSwarm(SNO_MOTHS, { radius: 118, flat: 0.62, speed: 0.72, hz: 1.2, zeta: 0.42 });
    this.grains = [];
    this.mark = null;
  }

  step(F, T, S, live, shakeX) {
    this.t++;
    this.F = F;
    const Fr = snoFrame(S), s = S.R.s;
    // a areia vai quase direto para a pose: é de lá que saem as hitboxes
    const on = !!T.sigil && T.P[PX.pl] > 0.5;
    if (T.sigil) {
      const dec = F.st === 'attack' ? 0.84 : 0.36;
      if (!this.sReady || !this.sigilOn) { this.sx = T.sigil[0]; this.sy = T.sigil[1]; this.sReady = true; } else { this.sx = lerp(this.sx, T.sigil[0], dec); this.sy = lerp(this.sy, T.sigil[1], dec); }
      this.aux = Math.round(T.P[PX.aux] || 0);
      S.sigil = [this.sx + shakeX, this.sy];
    }
    this.sigilOn = !!T.sigil;
    this.sAlpha = approach(this.sAlpha, on ? 1 : 0, 0.24);
    this.heat = approach(this.heat, clamp(T.P[PX.glow], 0, 1), 0.1);
    this.flare = Math.max(0, this.flare - 0.024);
    // as peças penduradas
    const belt = snoAt(S, Fr, 6 * s, S.R.tw * 0.75 * Math.max(0.5, Fr.fa));
    this.pouch.step(belt, null, live);
    const chest = snoAt(S, Fr, S.R.torso * 0.84, S.R.tw * 0.5 * Math.max(0.5, Fr.fa));
    this.gem.step(chest, null, live);
    const tm = this.t / 60;
    this.moths.step(S.hip[0] - Fr.f * 8, lerp(S.hip[1], S.neck[1], 0.9), tm, live);
    // as espinhas do elmo atrasam atrás da cabeça: mola pequena
    if (live) {
      this.spineV += (F.vx * 0.0012 * Fr.f - this.spine * 0.3 - this.spineV * 0.28) * 0.5;
      this.spine = clamp(this.spine + this.spineV, -0.5, 0.5);
      this.stir(F, S, Fr);
      this.stepGrains(F, S, Fr);
    }
    // a marca do Sono sobre a cabeça do oponente sobrevive ao desenho dele sumir: é um efeito próprio
    if (F.snoRound !== undefined && typeof FXD !== 'undefined' && FXD.snoMark && (!this.mark || !Effects.list.includes(this.mark))) this.mark = Effects.spawn('snoMark', { slot: this.view.slot, life: 1e6 });
  }

  // a capa procura um sino comprido e pesado atrás dele; o gesto de areia a abre, e o resto do tempo ela só respira
  stir(F, S, Fr) {
    const cast = F.st === 'attack' || F.st === 'cine' ? this.heat * 0.6 : 0;
    const target = Math.max(cast, this.flare, F.snoRealmT > 0 ? 0.22 : 0);
    this.open = approach(this.open, target, target > this.open ? 0.08 : 0.025);
    const t = this.t / 60, spd = Math.hypot(F.vx, F.vy), slack = 1 - clamp(spd / 480, 0, 0.9), f = Fr.f, s = S.R.s;
    this.view.cloths.forEach((C, li) => {
      if (C.cfg.type !== 'cape' || !C.ready) return;
      const n = C.cols * C.rows, bx = S.neck[0], by = S.neck[1], big = li === 0 ? 1.12 : 1;
      const keep = 0.014 * slack + this.open * 0.05;
      const wide = (li === 0 ? 16 : 12) + this.open * (li === 0 ? 240 : 190);
      for (let i = C.cols; i < n; i++) {
        const r = Math.floor(i / C.cols), c = i - r * C.cols, k = r / (C.rows - 1), cu = c / (C.cols - 1) - 0.5;
        const rx = bx - f * (8 + k * (30 + this.open * 120) * big) + cu * (26 + k * wide * 2) * s;
        const ry = Math.min(-2, by + k * C.len * (0.98 - this.open * 0.3) - Math.abs(cu) * k * (10 + this.open * 90) * s);
        C.x[i] += (rx - C.x[i]) * keep; C.y[i] += (ry - C.y[i]) * keep;
        C.x[i] += Math.sin(t * 0.9 + r * 0.42 + c * 0.6) * 0.14 * k;
        C.y[i] += Math.sin(t * 1.6 + c * 0.9 + r * 0.3) * 0.06 * k * (1 + this.open * 3);
      }
      snoSmoothCloth(C);
    });
  }

  addGrain(x, y, vx, vy, life, size) {
    if (this.grains.length >= SNO_GRAIN_CAP) this.grains.shift();
    this.grains.push({ x, y, vx, vy, t: 0, life, s: size });
  }

  // a barra e as mangas se desfazem: nasce areia o tempo todo, mais se ele se mexe
  stepGrains(F, S, Fr) {
    const vis = S.P[PX.vis], cape = this.view.cloths[1];
    if (vis > 0.3) {
      const hemN = 1 + (Math.abs(F.vx) > 120 ? 1 : 0);
      if (cape && cape.ready) {
        for (let i = 0; i < hemN; i++) {
          const c = Math.floor(Math.random() * cape.cols), r = cape.rows - 1 - Math.floor(Math.random() * 2), j = cape.idx(c, r);
          this.addGrain(cape.x[j] + (Math.random() - 0.5) * 8, cape.y[j], F.vx * 0.12 + (Math.random() - 0.5) * 26, 10 + Math.random() * 40, 0.8 + Math.random() * 0.8, 1.5 + Math.random() * 1.7);
        }
      }
      if (this.t % 2 === 0) {
        for (const [e, h] of [[S.eF, S.hF], [S.eB, S.hB]]) {
          const cx = lerp(e[0], h[0], 0.72), cy = lerp(e[1], h[1], 0.72);
          this.addGrain(cx + (Math.random() - 0.5) * 12, cy + 7, F.vx * 0.1 + (Math.random() - 0.5) * 20, 12 + Math.random() * 30, 0.6 + Math.random() * 0.6, 1.3 + Math.random() * 1.3);
        }
      }
      // da bolsa escapa um fio fino
      if (this.t % 5 === 0 && this.pouch.ready) {
        const p = this.pouch.pts[this.pouch.n - 1];
        this.addGrain(p[0], p[1] + 8, (Math.random() - 0.5) * 8, 20, 0.7, 1.4);
      }
    }
    const gs = this.grains;
    let w = 0;
    for (let i = 0; i < gs.length; i++) {
      const g = gs[i];
      g.t += DT; g.vy += SNO_GRAIN_G * DT; g.vx *= 0.985;
      g.x += g.vx * DT; g.y += g.vy * DT;
      if (g.t < g.life && g.y < 0) gs[w++] = g;
    }
    gs.length = w;
  }

  // solta um punhado de grãos num ponto (o braço que abre, o impacto na capa)
  burst(x, y, n, speed = 240) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * TAU, v = speed * (0.3 + Math.random());
      this.addGrain(x, y, Math.cos(a) * v, Math.sin(a) * v - 60, 0.5 + Math.random() * 0.7, 1.6 + Math.random() * 2);
    }
  }

  hit(e, dmg) {
    this.moths.kick(e.px, e.py, 180 + dmg * 3);
    this.burst(e.px, e.py, 8 + Math.min(14, dmg >> 3), 320);
    for (const q of [this.pouch, this.gem]) q.kick(e.px, e.py, (e.dir || 1) * 420, -260, 180);
    this.flare = Math.max(this.flare, 0.2);
  }
  recoil() { this.flare = Math.max(this.flare, 0.22); }
}

// ---------- areia que lê em qualquer palco ----------
// grãos: sombra de tinta um pouco abaixo e o grão pálido por cima, em duas passadas (retângulos, porque são muitos)
function drawSnoGrains(ctx, gs, look, shift) {
  ctx.fillStyle = look.sandInk;
  for (const g of gs) { const q = g.s + 1.2; ctx.fillRect(g.x + shift - q / 2, g.y - q / 2 + 0.8, q, q); }
  ctx.fillStyle = look.sand;
  for (const g of gs) ctx.fillRect(g.x + shift - g.s / 2, g.y - g.s / 2, g.s, g.s);
}
// um fio de areia sólida: tinta por baixo, corpo cor de areia, grãos soltos em volta. pts = espinha; w0, w1 = larguras
function snoSandStroke(ctx, pts, w0, w1, rr, o = {}) {
  const ink = o.ink || '#2a2110', col = o.col || '#e0c88c', hi = o.hi || '#f8ecc2', lo = o.lo || '#a98c52';
  ctx.fillStyle = ink; taper(ctx, pts, w0 + 5, w1 + 5); ctx.fill();
  ctx.fillStyle = col; taper(ctx, pts, w0, w1); ctx.fill();
  ctx.fillStyle = lo; taper(ctx, pts.map(p => [p[0], p[1] + w0 * 0.14]), w0 * 0.42, w1 * 0.42); ctx.fill();
  const dots = o.dots === undefined ? Math.min(26, pts.length * 3) : o.dots;
  for (let i = 0; i < dots; i++) {
    const k = rr() * (pts.length - 1), a = pts[Math.floor(k)], b = pts[Math.min(pts.length - 1, Math.floor(k) + 1)], u = k % 1;
    const w = lerp(w0, w1, k / Math.max(1, pts.length - 1)) * 0.62;
    const x = lerp(a[0], b[0], u) + (rr() - 0.5) * w * 2, y = lerp(a[1], b[1], u) + (rr() - 0.5) * w * 2, q = 1.2 + rr() * 2;
    ctx.fillStyle = rr() < 0.5 ? hi : lo;
    ctx.fillRect(x - q / 2, y - q / 2, q, q);
  }
}
// mão de areia: palma e cinco dedos grossos. a = para onde os dedos apontam; open de 0 (fechada) a 1 (aberta); r = tamanho
function snoSandHand(ctx, x, y, a, r, open, seed, o = {}) {
  const rr = rng(seed);
  const ink = o.ink || '#2a2110', col = o.col || '#e0c88c', lo = o.lo || '#a98c52';
  ctx.save();
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const fingers = [];
  for (let i = 0; i < 5; i++) {
    const u = i / 4 - 0.5, thumb = i === 0;
    const a0 = a + u * lerp(0.7, 1.9, open) + (thumb ? -0.35 : 0);
    const L = r * (thumb ? 0.92 : 1.3 - Math.abs(u) * 0.5);
    const bx = x + Math.cos(a0) * r * 0.52, by = y + Math.sin(a0) * r * 0.52;
    const bend = (thumb ? 0.9 : Math.sign(-u) * 0.5 + (u === 0 ? 0.1 : 0)) * lerp(1.3, 0.1, open);
    const kx = bx + Math.cos(a0) * L * 0.55, ky = by + Math.sin(a0) * L * 0.55;
    const ex = kx + Math.cos(a0 + bend) * L * 0.5, ey = ky + Math.sin(a0 + bend) * L * 0.5;
    fingers.push([[bx, by], [kx, ky], [ex, ey]]);
  }
  const w = r * 0.32;
  ctx.strokeStyle = ink; ctx.lineWidth = w + 5;
  for (const q of fingers) { poly(ctx, q); ctx.stroke(); }
  circle(ctx, x, y, r * 0.72 + 2.5); ctx.fillStyle = ink; ctx.fill();
  ctx.strokeStyle = col; ctx.lineWidth = w;
  for (const q of fingers) { poly(ctx, q); ctx.stroke(); }
  ctx.fillStyle = col; circle(ctx, x, y, r * 0.72); ctx.fill();
  // sombra na palma e grão
  ctx.fillStyle = lo; circle(ctx, x - Math.cos(a) * r * 0.16, y - Math.sin(a) * r * 0.16 + r * 0.1, r * 0.4); ctx.fill();
  const n = o.dots === undefined ? 22 : o.dots;
  for (let i = 0; i < n; i++) {
    const th = rr() * TAU, d = rr() * r * 1.1, q = 1.1 + rr() * 2;
    ctx.fillStyle = rr() < 0.5 ? '#f8ecc2' : lo;
    ctx.fillRect(x + Math.cos(th) * d - q / 2, y + Math.sin(th) * d - q / 2, q, q);
  }
  ctx.restore();
}
// mariposa pálida: corpo, quatro asas que batem e um olho falso em cada asa. flap de 0 a 1; a = ângulo do voo
function snoDrawMoth(ctx, x, y, a, flap, r, look, alpha = 1, skull = false) {
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(x, y); ctx.rotate(a);
  const up = 0.34 + flap * 0.66, ink = look.ink;
  const wing = (side) => {
    ctx.save(); ctx.scale(1, side * up);
    // asa de cima
    ctx.fillStyle = look.moth; ctx.strokeStyle = ink; ctx.lineWidth = Math.max(1.3, r * 0.12); ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(r * 0.3, 0); ctx.quadraticCurveTo(r * 0.5, -r * 1.2, -r * 0.5, -r * 1.25); ctx.quadraticCurveTo(-r * 0.7, -r * 0.5, -r * 0.2, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    // asa de baixo
    ctx.fillStyle = look.mothLo;
    ctx.beginPath(); ctx.moveTo(-r * 0.1, 0); ctx.quadraticCurveTo(-r * 0.5, -r * 0.8, -r * 1.05, -r * 0.62); ctx.quadraticCurveTo(-r * 1.0, -r * 0.2, -r * 0.5, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    // olho falso
    ctx.fillStyle = ink; circle(ctx, -r * 0.14, -r * 0.8, r * 0.17); ctx.fill();
    ctx.fillStyle = look.gem; circle(ctx, -r * 0.14, -r * 0.8, r * 0.09); ctx.fill();
    ctx.restore();
  };
  wing(1); wing(-1);
  ctx.strokeStyle = ink; ctx.lineWidth = r * 0.34; ctx.lineCap = 'round';
  poly(ctx, [[r * 0.36, 0], [-r * 0.46, 0]]); ctx.stroke();
  ctx.strokeStyle = look.mothLo; ctx.lineWidth = r * 0.18;
  poly(ctx, [[r * 0.36, 0], [-r * 0.46, 0]]); ctx.stroke();
  // antenas
  ctx.strokeStyle = ink; ctx.lineWidth = Math.max(1, r * 0.07);
  for (const q of [-1, 1]) { poly(ctx, [[r * 0.36, q * r * 0.04], [r * 0.62, q * r * 0.26]]); ctx.stroke(); }
  // a dormideira do pesadelo: uma caveira no dorso
  if (skull) {
    ctx.fillStyle = look.bone; ctx.strokeStyle = ink; ctx.lineWidth = 1.6;
    circle(ctx, r * 0.04, 0, r * 0.22); ctx.fill(); ctx.stroke();
    ctx.fillStyle = ink; circle(ctx, r * 0.1, -r * 0.09, r * 0.05); ctx.fill(); circle(ctx, r * 0.1, r * 0.09, r * 0.05); ctx.fill();
  }
  ctx.restore();
}
function drawSnoMoths(ctx, ex, look, env, layer) {
  const vis = ex.F && ex.F.snoRealmT > 0 ? 1 : 0.94;
  for (const q of ex.moths.items) {
    if ((q.depth >= 0) !== (layer > 0)) continue;
    const flap = Math.abs(Math.sin(env.time * 13 + q.i * 2.1));
    const r = 6.6 + q.i % 3;
    snoDrawMoth(ctx, q.x + Math.sin(env.time * 2.6 + q.i) * 7, q.y + Math.cos(env.time * 3.1 + q.i * 2) * 6, Math.sin(env.time * 1.7 + q.i) * 0.7 - Math.PI / 2, flap, r, look, vis);
  }
}

// ---------- as formas da areia ----------
// 1 punhado, 2 mão, 3 lâmina, 4 mariposa, 5 onda. O fio de areia liga a mão ao ponto do gesto, sempre opaco
function drawSnoSandForm(ctx, S, ex, look, t) {
  const p = S.sigil, h = S.hF;
  if (!p || ex.sAlpha < 0.04) return;
  const rr = rng((ex.t >> 2) + 3), a = Math.atan2(p[1] - h[1], p[0] - h[0]), L = Math.hypot(p[0] - h[0], p[1] - h[1]);
  ctx.save();
  ctx.globalAlpha *= ex.sAlpha;
  const f = Math.sign(S.face) || 1, nx = -Math.sin(a), ny = Math.cos(a);
  const line = (k, off = 0) => [lerp(h[0], p[0], k) + nx * off, lerp(h[1], p[1], k) + ny * off];
  switch (ex.aux) {
    case 2: {
      // o braço de areia sai da mão e abre em mão enorme
      snoSandStroke(ctx, [h, line(0.5, Math.sin(t * 5) * 4), p], 13, 19, rr, { dots: 16 });
      snoSandHand(ctx, p[0], p[1], a, 30 + ex.heat * 8, clamp(ex.heat, 0.25, 1), ex.t >> 3);
      break;
    }
    case 3: {
      // lâmina: um dente fino e reto que sai dos dedos
      const pts = [h, line(0.34), line(0.72), [p[0] + Math.cos(a) * 16, p[1] + Math.sin(a) * 16]];
      snoSandStroke(ctx, pts, 11, 1.6, rr, { dots: 14 });
      break;
    }
    case 4: {
      snoSandStroke(ctx, [h, p], 5, 3, rr, { dots: 6 });
      snoDrawMoth(ctx, p[0], p[1], a, Math.abs(Math.sin(t * 13)), 15, look);
      break;
    }
    case 5: {
      // onda: uma crista curva que levanta em volta do braço
      const pts = [];
      for (let i = 0; i <= 8; i++) { const k = i / 8; pts.push([lerp(h[0], p[0], k), lerp(h[1], p[1], k) + Math.sin(k * Math.PI) * -26 + Math.sin(t * 8 + i) * 2]); }
      snoSandStroke(ctx, pts, 16, 5, rr, { dots: 22 });
      break;
    }
    default: {
      // punhado: um fio e o redemoinho de grãos em volta do ponto
      if (L > 8) snoSandStroke(ctx, [h, line(0.5, Math.sin(t * 7) * 3), p], 5, 7, rr, { dots: 6 });
      const n = 26, R = 12 + ex.heat * 14;
      ctx.fillStyle = look.sandInk;
      for (let i = 0; i < n; i++) {
        const th = i * 2.399 + t * (2 + (i % 3)), d = R * (0.3 + (i * 0.618 % 1) * 0.9);
        ctx.fillRect(p[0] + Math.cos(th) * d - 2.1, p[1] + Math.sin(th) * d * 0.8 - 1.5, 4.2, 4.2);
      }
      for (let i = 0; i < n; i++) {
        const th = i * 2.399 + t * (2 + (i % 3)), d = R * (0.3 + (i * 0.618 % 1) * 0.9);
        ctx.fillStyle = i % 3 ? look.sand : look.sandHi;
        ctx.fillRect(p[0] + Math.cos(th) * d - 1.4, p[1] + Math.sin(th) * d * 0.8 - 2, 2.8, 2.8);
      }
    }
  }
  void f;
  ctx.restore();
}
