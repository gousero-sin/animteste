// Desenho da Crown: a capa roxa de três camadas de pano físico (cada célula da malha pega luz conforme estica ou dobra, e o
// avesso aparece onde o pano vira), o capuz fundo com o rosto em sombra e dois olhos acesos, a coroa partida de três pontas
// na testa do capuz, o manto curto sobre os ombros, o corpo escuro, as botas e as faixas dos braços. O aparelho CrwRig pendura tudo
// no corpo físico: fitas em corda, ponta do capuz, destroços e penas em órbita, o fio que segura o preso, a abertura da capa
// com a energia. A ave, a telecinese e a barra da Contenção estão em draw-crownbird.js.
'use strict';

const CRW_OPEN_REST = [0, 0.1, 0.24];     // abertura da capa por faixa de emoção
const CRW_SHADE_N = 8;                    // tons por lado do pano
const CRW_RIBBON_LEN = 54;
const CRW_TETHER_LEN = 240;
const CRW_HOOD_TAIL = 30;
const CRW_CLOTH_SMOOTH = 0.32;

// referencial do corpo: u (do quadril ao pescoço), n (para a frente do rosto), f = lado
function crwFrame(S) {
  const f = Math.sign(S.face) || 1, fa = Math.abs(S.face);
  let ux = S.neck[0] - S.hip[0], uy = S.neck[1] - S.hip[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  return { f, fa, ux, uy, nx: -uy * f, ny: ux * f };
}

class CrwRig {
  constructor(view) {
    this.view = view; this.F = null; this.t = 0;
    this.sx = 0; this.sy = 0; this.sReady = false; this.sAlpha = 0; this.sigilOn = false;
    this.aux = 0; this.heat = 0; this.open = 0; this.flare = 0; this.wrap = 0; this.hurtK = 0;
    this.ribbonF = new PhysRope(7, CRW_RIBBON_LEN, { grav: 620, damp: 0.965, floor: -1 });
    this.ribbonB = new PhysRope(7, CRW_RIBBON_LEN * 0.8, { grav: 620, damp: 0.965, floor: -1 });
    this.hoodTail = new PhysRope(5, CRW_HOOD_TAIL, { grav: 900, damp: 0.95, floor: -1 });
    this.threads = [new PhysRope(5, 30, { grav: 380, damp: 0.94, floor: -1 }), new PhysRope(5, 22, { grav: 380, damp: 0.94, floor: -1 })];
    this.tether = new PhysRope(12, CRW_TETHER_LEN, { grav: 260, damp: 0.93, floor: -1 });
    this.tetherOn = 0;
    this.rocks = new OrbitSwarm(CRW_ORBIT_MAX, { radius: 104, flat: 0.34, speed: 1.3, hz: 2.1, zeta: 0.5 });
    this.quills = new OrbitSwarm(6, { radius: 78, flat: 0.6, speed: -0.9, hz: 1.6, zeta: 0.42 });
    this.quillsA = 0;
    this.bird = new CrwBird(1);
    this.bindFx = null;
  }

  step(F, T, S, live, shakeX) {
    this.t++;
    this.F = F;
    const f = Math.sign(S.face) || 1;
    this.stepSigil(F, T, S, shakeX);
    this.heat = approach(this.heat, clamp(T.P[PX.glow], 0, 1), 0.1);
    this.flare = Math.max(0, this.flare - 0.028);
    if (live) this.stir(F, S, f);
    this.stepRopes(F, S, f, live);
    this.stepOrbit(F, S, live);
    this.stepTether(F, S, live);
    if (this.aux === 4 && S.sigil && this.sAlpha > 0.05) this.bird.step(S.sigil[0], S.sigil[1], live, 0.5);
    else this.bird.ready = false;
  }

  // a energia vai quase direto para a pose (é de lá que saem as hitboxes)
  stepSigil(F, T, S, shakeX) {
    const on = !!T.sigil && T.P[PX.pl] > 0.5;
    if (T.sigil) {
      const dec = F.st === 'attack' ? 0.82 : 0.34;
      if (!this.sReady || !this.sigilOn) { this.sx = T.sigil[0]; this.sy = T.sigil[1]; this.sReady = true; } else { this.sx = lerp(this.sx, T.sigil[0], dec); this.sy = lerp(this.sy, T.sigil[1], dec); }
      this.aux = clamp(Math.round(T.P[PX.aux] || 0), 0, 4);
      S.sigil = [this.sx + shakeX, this.sy];
    }
    this.sigilOn = !!T.sigil;
    this.sAlpha = approach(this.sAlpha, on ? 1 : 0, 0.22);
  }

  // o pano procura um sino largo atrás dela; a energia abre a capa como asas e a recolhida fecha
  stir(F, S, f) {
    const lv = F.crwE === undefined ? 0 : crwLevel(F);
    this.wrap = approach(this.wrap, F.st === 'attack' && F.mv === 'SD' ? 1 : 0, 0.06);
    const cast = (F.st === 'attack' || F.st === 'cine') ? this.heat * 0.72 : 0;
    const soul = F.crwVoidT > 0 ? 0.3 : 0;
    // recolhendo, a capa fecha: a emoção está indo para dentro
    const target = Math.max(CRW_OPEN_REST[lv], cast, this.flare, soul) * (1 - this.wrap * 0.9);
    this.open = approach(this.open, target, target > this.open ? 0.1 : 0.03);
    const t = this.t / 60, spd = Math.hypot(F.vx, F.vy), slack = 1 - clamp(spd / 520, 0, 0.85), s = S.R.s;
    this.view.cloths.forEach((C, li) => {
      if (C.cfg.type !== 'cape' || !C.ready) return;
      const n = C.cols * C.rows, bx = S.neck[0], by = S.neck[1], big = li === 0 ? 1 : 0.62;
      const keep = 0.015 * slack + this.open * 0.05;
      const wide = (li === 0 ? 34 : 22) + this.open * (li === 0 ? 300 : 170) - this.wrap * 20;
      for (let i = C.cols; i < n; i++) {
        const r = Math.floor(i / C.cols), c = i - r * C.cols, k = r / (C.rows - 1), cu = c / (C.cols - 1) - 0.5;
        const rx = bx - f * (8 + k * (38 + this.open * 130) * big) + cu * (36 + k * wide * 2) * s;
        const ry = Math.min(-2, by + k * C.len * (0.96 - this.open * 0.34) - Math.abs(cu) * k * (16 + this.open * 90) * s - this.open * k * k * 40);
        C.x[i] += (rx - C.x[i]) * keep; C.y[i] += (ry - C.y[i]) * keep;
        C.x[i] += Math.sin(t * 1.5 + r * 0.55 + c * 0.7) * 0.18 * k;
        C.y[i] += Math.sin(t * 2.6 + c * 1.1 + r * 0.4) * 0.1 * k * (1 + this.open * 3);
      }
      crwSmoothCloth(C);
    });
  }

  stepRopes(F, S, f, live) {
    const R = crwFrame(S), s = S.R.s;
    this.ribbonF.step([S.hF[0] - (S.hF[0] - S.eF[0]) * 0.3, S.hF[1] - (S.hF[1] - S.eF[1]) * 0.3], null, live);
    this.ribbonB.step([S.hB[0] - (S.hB[0] - S.eB[0]) * 0.3, S.hB[1] - (S.hB[1] - S.eB[1]) * 0.3], null, live);
    // a ponta do capuz cai para trás da cabeça, com peso
    const hu = crwHeadAxis(S);
    this.hoodTail.step([S.head[0] + hu[0] * S.R.hr * 1.1 - f * S.R.hr * 0.8, S.head[1] + hu[1] * S.R.hr * 1.1], null, live);
    // fios de energia saindo da barra, só com emoção alta
    const belt = [S.hip[0] + R.ux * 6 * s, S.hip[1] + R.uy * 6 * s];
    this.threads[0].step([belt[0] - f * 8, belt[1]], null, live);
    this.threads[1].step([belt[0] + f * 6, belt[1]], null, live);
    if (live && F.vx) for (const q of [this.ribbonF, this.ribbonB]) q.pts[q.n - 1][0] -= F.vx * DT * 0.2;
  }

  stepOrbit(F, S, live) {
    const cx = S.hip[0], cy = S.neck[1] - 26, t = this.t / 60;
    this.rocks.step(cx, cy, t, live);
    this.quills.step(S.neck[0], S.neck[1] - 8, t, live);
    this.quillsA = approach(this.quillsA, F.crwE !== undefined && crwLevel(F) >= 1 ? 1 : 0, 0.03);
  }

  // o fio que segura o preso: corda com as duas pontas presas, chicoteia quando ele se mexe
  stepTether(F, S, live) {
    const G0 = typeof G !== 'undefined' ? G : null, M = G0 && G0.M;
    const O = M ? M.fighters[1 - this.view.slot] : null, v = O && G0.views ? G0.views[1 - this.view.slot] : null;
    const on = O && v && v.S && (O.crwHeldT > 0 || (O.crwGripF !== undefined && M.frame - O.crwGripF <= 1));
    this.tetherOn = approach(this.tetherOn, on ? 1 : 0, on ? 0.34 : 0.14);
    if (!v || !v.S) return;
    const b = [lerp(v.S.neck[0], v.S.hip[0], 0.35), lerp(v.S.neck[1], v.S.hip[1], 0.35)];
    this.tether.step(S.hF, b, live);
  }

  hit(e, dmg) {
    this.rocks.kick(e.px, e.py, 120 + dmg * 2);
    this.quills.kick(e.px, e.py, 140 + dmg * 3);
    for (const q of [this.ribbonF, this.ribbonB]) q.kick(e.px, e.py, (e.dir || 1) * 300, -200, 160);
  }
  recoil() { this.flare = Math.max(this.flare, 0.24); }
}

// pano pesado não amassa em zigue-zague: cada ponto puxa um pouco para a média dos vizinhos
function crwSmoothCloth(C) {
  const cols = C.cols, rows = C.rows, x = C.x, y = C.y;
  for (let r = 1; r < rows - 1; r++) {
    for (let c = 1; c < cols - 1; c++) {
      const i = r * cols + c;
      x[i] += ((x[i - 1] + x[i + 1] + x[i - cols] + x[i + cols]) * 0.25 - x[i]) * CRW_CLOTH_SMOOTH;
      y[i] += ((y[i - 1] + y[i + 1] + y[i - cols] + y[i + cols]) * 0.25 - y[i]) * CRW_CLOTH_SMOOTH;
    }
  }
  for (let r = 1; r < rows - 1; r++) {
    for (const c of [0, cols - 1]) {
      const i = r * cols + c;
      x[i] += ((x[i - cols] + x[i + cols]) * 0.5 - x[i]) * CRW_CLOTH_SMOOTH;
      y[i] += ((y[i - cols] + y[i + cols]) * 0.5 - y[i]) * CRW_CLOTH_SMOOTH;
    }
  }
}

function crwHeadAxis(S) {
  const ux = S.head[0] - S.neck[0], uy = S.head[1] - S.neck[1], d = Math.hypot(ux, uy) || 1;
  return [ux / d, uy / d];
}

// tons do pano, do mais escuro ao mais claro (por lado), calculados uma vez
let crwShades = null;
function crwShadeTable(look) {
  if (crwShades) return crwShades;
  const ramp = (lo, mid, hi) => Array.from({ length: CRW_SHADE_N }, (_, i) => {
    const u = i / (CRW_SHADE_N - 1);
    return u < 0.5 ? mixHex(lo, mid, u * 2) : mixHex(mid, hi, (u - 0.5) * 2);
  });
  crwShades = { outer: ramp(look.purpleLo, look.purple, look.purpleHi), inner: ramp('#0d0620', look.lining, look.liningHi) };
  return crwShades;
}

// capa: a malha inteira, célula por célula. Pano esticado pega luz; pano dobrado escurece; onde vira, aparece o avesso
function drawCrwCloak(ctx, cl, look, shift, alpha, top) {
  if (!cl.ready) return;
  const T = crwShadeTable(look), cols = cl.cols, rows = cl.rows;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  // contorno de tinta por baixo, célula por célula: o contorno da peça inteira fura onde o pano torce (o preenchimento se
  // cancela nas áreas sobrepostas) e deixaria a capa vazada
  ctx.beginPath();
  for (let r = 0; r < rows - 1; r++) {
    for (let c = 0; c < cols - 1; c++) {
      const a = cl.idx(c, r), b = cl.idx(c + 1, r), q = cl.idx(c + 1, r + 1), d = cl.idx(c, r + 1);
      ctx.moveTo(cl.x[a] + shift, cl.y[a]); ctx.lineTo(cl.x[b] + shift, cl.y[b]); ctx.lineTo(cl.x[q] + shift, cl.y[q]); ctx.lineTo(cl.x[d] + shift, cl.y[d]); ctx.closePath();
    }
  }
  ctx.strokeStyle = look.ink; ctx.lineWidth = 3.6; ctx.stroke();
  const flare = cl.cfg.flare !== undefined ? cl.cfg.flare : 0.6;
  for (let r = 0; r < rows - 1; r++) {
    const kr = r / (rows - 2);
    for (let c = 0; c < cols - 1; c++) {
      const a = cl.idx(c, r), b = cl.idx(c + 1, r), q = cl.idx(c + 1, r + 1), d = cl.idx(c, r + 1);
      const ax = cl.x[a] + shift, bx = cl.x[b] + shift, qx = cl.x[q] + shift, dx = cl.x[d] + shift;
      const ay = cl.y[a], by = cl.y[b], qy = cl.y[q], dy = cl.y[d];
      const cross = (qx - ax) * (dy - by) - (qy - ay) * (dx - bx);
      const rest = cl.segW * (1 + flare * kr) || 1;
      const stretch = clamp(Math.hypot(bx - ax, by - ay) / rest, 0, 1.1);
      // luz de cima e da esquerda: o lado que aponta para a luz clareia
      const tilt = clamp((dy - ay) / (cl.segH || 1), 0, 1);
      const face = cross >= 0 ? 1 : 0.55;
      const lit = clamp(0.2 + stretch * 0.3 + (1 - kr) * 0.2 - (1 - tilt) * 0.12 + (top ? 0.1 : 0), 0, 1) * face;
      const ramp = cross >= 0 ? T.outer : T.inner;
      ctx.fillStyle = ramp[Math.min(CRW_SHADE_N - 1, Math.floor(lit * CRW_SHADE_N))];
      ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.lineTo(qx, qy); ctx.lineTo(dx, dy); ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = ctx.fillStyle; ctx.lineWidth = 1.2; ctx.stroke();
    }
  }
  // dobras: as colunas do meio, de cima até o meio da altura em que o pano cai
  for (let c = 1; c < cols - 1; c++) {
    const col = catmullPts(cl.column(c, shift), 2);
    ctx.strokeStyle = 'rgba(10,3,26,0.3)'; ctx.lineWidth = 3; poly(ctx, col); ctx.stroke();
    ctx.strokeStyle = 'rgba(200,170,255,0.1)'; ctx.lineWidth = 1.6; poly(ctx, col.map(p => [p[0] + 2.6, p[1]])); ctx.stroke();
  }
  if (top) { ctx.restore(); return; }
  // a faixa da barra, só na capa de fora, com pontos que lembram penas
  const r0 = rows - 1, band = [], band2 = [];
  for (let c = 0; c < cols; c++) {
    const u = [cl.x[cl.idx(c, r0)] + shift, cl.y[cl.idx(c, r0)]], v = [cl.x[cl.idx(c, r0 - 1)] + shift, cl.y[cl.idx(c, r0 - 1)]];
    band.push([lerp(u[0], v[0], 0.22), lerp(u[1], v[1], 0.22)]);
    band2.push([lerp(u[0], v[0], 0.5), lerp(u[1], v[1], 0.5)]);
  }
  const bandS = catmullPts(band, 3), band2S = catmullPts(band2, 3);
  ctx.strokeStyle = look.silverLo; ctx.lineWidth = 1.8; poly(ctx, bandS); ctx.stroke();
  ctx.fillStyle = look.silver;
  for (let i = 1; i < band2S.length - 1; i += 3) {
    const p = band2S[i], q = band2S[i + 1], a = Math.atan2(q[1] - p[1], q[0] - p[0]) + Math.PI / 2;
    ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(a);
    ctx.beginPath(); ctx.moveTo(0, -4.4); ctx.quadraticCurveTo(2.4, 0, 0, 4.4); ctx.quadraticCurveTo(-2.4, 0, 0, -4.4); ctx.fill();
    ctx.restore();
  }
  // fio da barra e contorno fino por cima
  const rim = [];
  for (let c = 0; c < cols; c++) rim.push([cl.x[cl.idx(c, rows - 1)] + shift, cl.y[cl.idx(c, rows - 1)]]);
  ctx.strokeStyle = look.silver; ctx.lineWidth = 1.5; poly(ctx, catmullPts(rim, 3)); ctx.stroke();
  ctx.restore();
}

// fita afinada com contorno, numa corda física
function drawCrwRibbon(ctx, rope, w0, w1, fill, shift, ink) {
  if (!rope.ready) return;
  const pts = catmullPts(rope.pts.map(p => [p[0] + shift, p[1]]), 2);
  ctx.fillStyle = ink; taper(ctx, pts, w0 + 2.4, w1 + 2.4); ctx.fill();
  ctx.fillStyle = fill; taper(ctx, pts, w0, w1); ctx.fill();
}

// um membro em dois ossos, com contorno de tinta e cor por cima
function drawCrwLimb(ctx, a, b, c, w, col, ink) {
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = ink; ctx.lineWidth = w + 3;
  poly(ctx, [a, b, c]); ctx.stroke();
  ctx.strokeStyle = col; ctx.lineWidth = w;
  poly(ctx, [a, b, c]); ctx.stroke();
}

function drawCrwLeg(ctx, hip, knee, foot, s, look, back, f) {
  const suit = back ? look.suitLo : look.suit, boot = back ? look.purpleLo : look.purple;
  drawCrwLimb(ctx, hip, knee, foot, 10.5 * s, suit, look.ink);
  // bota alta: do meio da canela ao pé
  const mid = [lerp(knee[0], foot[0], 0.16), lerp(knee[1], foot[1], 0.16)];
  ctx.strokeStyle = look.ink; ctx.lineWidth = 12.6 * s; ctx.lineCap = 'round';
  poly(ctx, [mid, foot]); ctx.stroke();
  ctx.strokeStyle = boot; ctx.lineWidth = 9.8 * s;
  poly(ctx, [mid, foot]); ctx.stroke();
  // cano dobrado da bota, prata
  const dx = foot[0] - knee[0], dy = foot[1] - knee[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
  ctx.strokeStyle = back ? look.silverLo : look.silver; ctx.lineWidth = 2.2 * s; ctx.lineCap = 'butt';
  poly(ctx, [[mid[0] + nx * 5.6 * s, mid[1] + ny * 5.6 * s], [mid[0] - nx * 5.6 * s, mid[1] - ny * 5.6 * s]]); ctx.stroke();
  // pé em ponta
  const toe = [foot[0] + f * 13 * s, Math.min(-0.5, foot[1] + 2 * s)];
  ctx.lineCap = 'round';
  ctx.strokeStyle = look.ink; ctx.lineWidth = 9.6 * s; poly(ctx, [foot, toe]); ctx.stroke();
  ctx.strokeStyle = boot; ctx.lineWidth = 7 * s; poly(ctx, [foot, toe]); ctx.stroke();
  // reflexo da canela
  if (!back) {
    ctx.strokeStyle = 'rgba(210,180,255,0.32)'; ctx.lineWidth = 1.6 * s;
    poly(ctx, [[lerp(mid[0], foot[0], 0.15) + nx * 2.4 * s * f, lerp(mid[1], foot[1], 0.15) + ny * 2.4 * s * f], [lerp(mid[0], foot[0], 0.85) + nx * 2.4 * s * f, lerp(mid[1], foot[1], 0.85) + ny * 2.4 * s * f]]); ctx.stroke();
  }
}

// braço: manga escura, faixas roxas no antebraço e mão clara de dedos longos
function drawCrwArm(ctx, sh, e, h, s, look, heat, back) {
  drawCrwLimb(ctx, sh, e, h, 8.6 * s, back ? look.suitLo : look.suit, look.ink);
  const dx = h[0] - e[0], dy = h[1] - e[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
  ctx.lineCap = 'butt'; ctx.strokeStyle = back ? look.purpleLo : look.purple; ctx.lineWidth = 3.2 * s;
  for (let i = 0; i < 4; i++) {
    const k = 0.2 + i * 0.18, x = lerp(e[0], h[0], k), y = lerp(e[1], h[1], k);
    poly(ctx, [[x + nx * 5.2 * s - ux * 1.8 * s, y + ny * 5.2 * s - uy * 1.8 * s], [x - nx * 5.2 * s + ux * 1.8 * s, y - ny * 5.2 * s + uy * 1.8 * s]]); ctx.stroke();
  }
  ctx.lineCap = 'round';
  // os dedos abrem com a energia
  const spread = 0.34 + heat * 0.5;
  for (let i = -1; i <= 2; i++) {
    const a = Math.atan2(uy, ux) + i * spread * 0.5, l = (i === 2 ? 7 : 10.5) * s, tip = [h[0] + Math.cos(a) * l, h[1] + Math.sin(a) * l];
    ctx.strokeStyle = look.ink; ctx.lineWidth = 3.6 * s; poly(ctx, [h, tip]); ctx.stroke();
    ctx.strokeStyle = back ? look.skinLo : look.skin; ctx.lineWidth = 2 * s; poly(ctx, [h, tip]); ctx.stroke();
  }
  ctx.fillStyle = look.ink; circle(ctx, h[0], h[1], 6.2 * s); ctx.fill();
  ctx.fillStyle = back ? look.skinLo : look.skin; circle(ctx, h[0], h[1], 4.6 * s); ctx.fill();
  if (heat > 0.05) {
    ctx.fillStyle = `rgba(160,100,255,${0.75 * heat})`; circle(ctx, h[0], h[1], (3 + 2.4 * heat) * s); ctx.fill();
    ctx.fillStyle = `rgba(245,235,255,${heat})`; circle(ctx, h[0], h[1], 1.8 * s); ctx.fill();
  }
}

// tronco: escuro e justo, com a corrente de prata na cintura
function drawCrwTorso(ctx, S, look) {
  const s = S.R.s, R = crwFrame(S), w = 7.4 * s;
  const a = [S.hip[0] - R.ux * 4 * s, S.hip[1] - R.uy * 4 * s], b = S.neck;
  const nxs = -R.uy, nys = R.ux;
  ctx.fillStyle = look.suit; ctx.strokeStyle = look.ink; ctx.lineWidth = 2.4; ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(a[0] + nxs * w * 1.25, a[1] + nys * w * 1.25);
  ctx.quadraticCurveTo(lerp(a[0], b[0], 0.45) + nxs * w * 0.82, lerp(a[1], b[1], 0.45) + nys * w * 0.82, b[0] + nxs * w * 1.05, b[1] + nys * w * 1.05);
  ctx.lineTo(b[0] - nxs * w * 1.05, b[1] - nys * w * 1.05);
  ctx.quadraticCurveTo(lerp(a[0], b[0], 0.45) - nxs * w * 0.82, lerp(a[1], b[1], 0.45) - nys * w * 0.82, a[0] - nxs * w * 1.25, a[1] - nys * w * 1.25);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  // reflexo frio do lado da frente
  ctx.strokeStyle = look.suitHi; ctx.lineWidth = 2.2 * s;
  const off = w * 0.55 * (R.nx * nxs + R.ny * nys >= 0 ? 1 : -1);
  poly(ctx, [[lerp(a[0], b[0], 0.15) + nxs * off, lerp(a[1], b[1], 0.15) + nys * off], [lerp(a[0], b[0], 0.8) + nxs * off, lerp(a[1], b[1], 0.8) + nys * off]]); ctx.stroke();
  // corrente de prata: elos caindo em arco na cintura
  const cx = lerp(a[0], b[0], 0.14), cy = lerp(a[1], b[1], 0.14);
  ctx.fillStyle = look.silver;
  for (let i = -3; i <= 3; i++) {
    const u = i / 3, x = cx + nxs * u * w * 1.3 + R.ux * (-Math.abs(0) ) , y = cy + nys * u * w * 1.3 + (1 - u * u) * 4 * s;
    ctx.beginPath(); ctx.ellipse(x, y, 2.3 * s, 1.5 * s, Math.atan2(nys, nxs), 0, TAU); ctx.fill();
  }
}

// o manto curto em cima dos ombros, preso pelo fecho; desce do capuz
function drawCrwMantle(ctx, S, look, ex) {
  const s = S.R.s, R = crwFrame(S), fa = Math.max(0.45, R.fa);
  const nk = [lerp(S.neck[0], S.head[0], 0.3), lerp(S.neck[1], S.head[1], 0.3)];
  const down = [S.neck[0] - R.ux * 33 * s, S.neck[1] - R.uy * 33 * s];
  const front = [down[0] + R.nx * 21 * s * fa, down[1] + R.ny * 21 * s * fa], back = [down[0] - R.nx * 26 * s, down[1] - R.ny * 26 * s];
  ctx.lineJoin = 'round';
  ctx.fillStyle = look.purple; ctx.strokeStyle = look.ink; ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(nk[0] + R.nx * 9 * s, nk[1] + R.ny * 9 * s);
  ctx.quadraticCurveTo(S.neck[0] + R.nx * 22 * s * fa, S.neck[1] + R.ny * 22 * s * fa, front[0], front[1]);
  ctx.quadraticCurveTo(down[0] - R.ux * 8 * s, down[1] - R.uy * 8 * s, back[0], back[1]);
  ctx.quadraticCurveTo(S.neck[0] - R.nx * 22 * s, S.neck[1] - R.ny * 22 * s, nk[0] - R.nx * 10 * s, nk[1] - R.ny * 10 * s);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  // luz no ombro e sombra embaixo
  ctx.strokeStyle = look.purpleHi; ctx.lineWidth = 2.4 * s;
  ctx.beginPath(); ctx.moveTo(nk[0] + R.nx * 8 * s - R.ux * 8 * s, nk[1] + R.ny * 8 * s - R.uy * 8 * s); ctx.quadraticCurveTo(S.neck[0] + R.nx * 18 * s * fa, S.neck[1] + R.ny * 18 * s * fa, front[0] - R.ux * -5 * s, front[1] - R.uy * -5 * s); ctx.stroke();
  ctx.strokeStyle = 'rgba(14,5,34,0.55)'; ctx.lineWidth = 2;
  for (const k of [-0.4, 0.15]) {
    const x = lerp(back[0], front[0], k + 0.5), y = lerp(back[1], front[1], k + 0.5);
    ctx.beginPath(); ctx.moveTo(lerp(x, S.neck[0], 0.68), lerp(y, S.neck[1], 0.68)); ctx.lineTo(x, y); ctx.stroke();
  }
  // o fecho: um aro de prata com a pedra roxa
  const c = [S.neck[0] + R.nx * 8 * s * fa - R.ux * 7 * s, S.neck[1] + R.ny * 8 * s * fa - R.uy * 7 * s], lv = ex ? ex.heat : 0;
  ctx.fillStyle = look.ink; circle(ctx, c[0], c[1], 5.6 * s); ctx.fill();
  ctx.fillStyle = look.silver; circle(ctx, c[0], c[1], 4.5 * s); ctx.fill();
  ctx.fillStyle = mixHex(look.stone, '#ffffff', lv * 0.7); circle(ctx, c[0], c[1], 2.6 * s); ctx.fill();
}

// o capuz: casca grande, abertura funda e escura para o lado do rosto; dentro, só os olhos e um fio de queixo
function drawCrwHood(ctx, S, look, t, ex) {
  const s = S.R.s, hr = S.R.hr, R = crwFrame(S), [ux, uy] = crwHeadAxis(S);
  const f = R.f, fa = Math.max(0.3, R.fa), H = S.head;
  const nx = -uy * f, ny = ux * f;   // para a frente do rosto
  const P = (u, n) => [H[0] + ux * u * hr + nx * n * hr, H[1] + uy * u * hr + ny * n * hr];
  const lv = ex && ex.F && ex.F.crwE !== undefined ? crwLevel(ex.F) : 0, heat = ex ? ex.heat : 0;
  // casca
  const brow = P(0.86, 1.12 * fa), peak = P(1.72, -0.5), nape = P(-0.5, -1.36), chin = P(-1.0, 0.72 * fa), back = P(0.8, -1.42);
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(chin[0], chin[1]);
  { const c = P(-0.14, 1.34 * fa); ctx.quadraticCurveTo(c[0], c[1], brow[0], brow[1]); }
  { const c = P(1.62, 0.56); ctx.quadraticCurveTo(c[0], c[1], peak[0], peak[1]); }
  { const c = P(1.56, -1.26); ctx.quadraticCurveTo(c[0], c[1], back[0], back[1]); }
  { const c = P(0.06, -1.74); ctx.quadraticCurveTo(c[0], c[1], nape[0], nape[1]); }
  { const c = P(-1.28, -0.3); ctx.quadraticCurveTo(c[0], c[1], chin[0], chin[1]); }
  ctx.closePath();
  const gr = ctx.createLinearGradient(P(1.5, -0.8)[0], P(1.5, -0.8)[1], P(-1.2, 0.6)[0], P(-1.2, 0.6)[1]);
  gr.addColorStop(0, look.purpleHi); gr.addColorStop(0.45, look.purple); gr.addColorStop(1, look.purpleLo);
  ctx.fillStyle = gr; ctx.fill();
  ctx.strokeStyle = look.ink; ctx.lineWidth = 3; ctx.stroke();
  // dobras da casca
  ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(16,6,38,0.5)'; ctx.lineWidth = 2.2;
  for (const [a, b, c] of [[P(1.3, -0.3), P(0.5, -1.2), P(-0.5, -1.18)], [P(1.0, 0.3), P(0.2, -0.7), P(-0.8, -0.72)]]) {
    ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(b[0], b[1], c[0], c[1]); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(205,175,255,0.3)'; ctx.lineWidth = 1.6;
  { const a = P(1.42, 0.05), b = P(1.12, -0.95), c = P(0.1, -1.46); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(b[0], b[1], c[0], c[1]); ctx.stroke(); }
  // abertura: a sombra funda
  const cx = 0.03, cn = 0.42 * fa, ang = Math.atan2(ny, nx);
  const oc = P(cx, cn);
  ctx.fillStyle = look.void;
  ctx.beginPath(); ctx.ellipse(oc[0], oc[1], 0.66 * hr * Math.max(0.5, fa), 0.86 * hr, ang, 0, TAU); ctx.fill();
  ctx.strokeStyle = look.purpleLo; ctx.lineWidth = 2.2; ctx.stroke();
  // borda virada do capuz, mais clara
  ctx.strokeStyle = look.purpleHi; ctx.lineWidth = 1.5;
  { const a = P(0.84, 1.08 * fa), b = P(-0.12, 1.24 * fa), c = P(-0.96, 0.7 * fa); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(b[0], b[1], c[0], c[1]); ctx.stroke(); }
  // fio de queixo, pego por uma luz fraca de baixo
  ctx.save();
  ctx.beginPath(); ctx.ellipse(oc[0], oc[1], 0.62 * hr * Math.max(0.5, fa), 0.82 * hr, ang, 0, TAU); ctx.clip();
  const ch = P(-0.92, 0.52 * fa);
  ctx.fillStyle = look.skinLo; ctx.beginPath(); ctx.ellipse(ch[0], ch[1], 0.36 * hr * fa, 0.17 * hr, ang, 0, TAU); ctx.fill();
  ctx.restore();
  // olhos: dois riscos acesos; piscam, e a emoção os abre
  const blink = Math.sin(t * 0.8 + S.head[0] * 0.001) > 0.985 ? 0.2 : 1;
  const open = (0.075 + lv * 0.022 + heat * 0.04) * blink, ew = 0.2 + lv * 0.015 + heat * 0.03;
  const eyes = fa > 0.55 ? [0.74, 0.14] : [0.56];
  for (let i = 0; i < eyes.length; i++) {
    const e = P(0.2 - i * 0.03, eyes[i] * fa), a2 = ang + (i ? -0.22 : 0.22) * f;
    ctx.fillStyle = `rgba(150,90,255,${0.55 + heat * 0.3})`;
    ctx.beginPath(); ctx.ellipse(e[0], e[1], (ew + 0.06) * hr, (open + 0.055) * hr, a2, 0, TAU); ctx.fill();
    ctx.fillStyle = look.eye;
    ctx.beginPath(); ctx.ellipse(e[0], e[1], ew * hr, open * hr, a2, 0, TAU); ctx.fill();
  }
  // a coroa partida na testa do capuz: três pontas de prata, a de trás quebrada
  drawCrwCrown(ctx, P, fa, s, look, heat);
}

function drawCrwCrown(ctx, P, fa, s, look, heat) {
  const q = [P(0.98, 1.16 * fa), P(1.5, 1.08 * fa), P(1.22, 0.72 * fa), P(1.84, 0.46 * fa), P(1.26, 0.2 * fa), P(1.5, -0.1), P(1.24, -0.24), P(1.12, -0.5), P(0.84, -0.4)];
  ctx.lineJoin = 'miter';
  ctx.fillStyle = look.silver; ctx.strokeStyle = look.ink; ctx.lineWidth = 2.2;
  poly(ctx, q); ctx.closePath(); ctx.stroke(); ctx.fill();
  // sombra do metal
  ctx.fillStyle = look.silverLo;
  const low = [P(0.98, 1.14 * fa), P(1.12, 0.74 * fa), P(1.08, 0.2 * fa), P(0.96, -0.42), P(0.84, -0.38)];
  poly(ctx, low); ctx.closePath(); ctx.fill();
  // a pedra no meio
  const c = P(1.18, 0.5 * fa);
  ctx.fillStyle = look.ink; circle(ctx, c[0], c[1], 3.6 * s); ctx.fill();
  ctx.fillStyle = mixHex(look.stone, '#ffffff', heat * 0.8); circle(ctx, c[0], c[1], 2.5 * s); ctx.fill();
  ctx.lineJoin = 'round';
}

Object.assign(CHAR_DEFS.crown.look, {
  attach(view) { return new CrwRig(view); },
  // atrás do corpo: destroços do chão, as duas camadas da capa, a ponta do capuz, as fitas de trás e o que orbita por trás
  drawBack(ctx, S, view, env) {
    const ex = view.extra, vis = S.P[PX.vis];
    if (!ex) return;
    const shift = view.shakeX || 0;
    if (ex.F && ex.F.crwPieces) drawCrwPieces(ctx, ex, env);
    const [outer, mid] = view.cloths;
    if (vis > 0.03) {
      drawCrwCloak(ctx, outer, this, shift, vis, false);
      drawCrwCloak(ctx, mid, this, shift, vis, true);
    }
    ctx.save();
    ctx.globalAlpha = vis;
    drawCrwRibbon(ctx, ex.hoodTail, 10 * S.R.s, 1.6 * S.R.s, this.purpleLo, shift, this.ink);
    drawCrwRibbon(ctx, ex.ribbonB, 6.4 * S.R.s, 1.2 * S.R.s, this.purpleLo, shift, this.ink);
    ctx.restore();
    drawCrwOrbit(ctx, ex, S, env, -1);
    if (ex.F && ex.F.crwE >= CRW_LV2 && ex.sAlpha >= 0) drawCrwThreads(ctx, ex, shift, env.time, this);
  },
  // sobre o corpo: pernas, braço de trás, tronco, manto e capuz
  drawBody(ctx, S, view, env) {
    const s = S.R.s, heat = clamp(S.P[PX.glow], 0, 1), f = Math.sign(S.face) || 1, ex = view.extra;
    ctx.save();
    ctx.globalAlpha = S.P[PX.vis];
    drawCrwLeg(ctx, S.hip, S.kB, S.fB, s, this, true, f);
    drawCrwArm(ctx, S.sh, S.eB, S.hB, s, this, heat * 0.7, true);
    drawCrwLeg(ctx, S.hip, S.kF, S.fF, s, this, false, f);
    drawCrwTorso(ctx, S, this);
    drawCrwMantle(ctx, S, this, ex);
    drawCrwHood(ctx, S, this, env.time, ex);
    ctx.restore();
  },
  // na frente: o braço da frente, as fitas, a energia, o que orbita pela frente e o fio que segura o preso
  drawFront(ctx, S, view, env) {
    const heat = clamp(S.P[PX.glow], 0, 1), ex = view.extra, shift = view.shakeX || 0;
    ctx.save();
    ctx.globalAlpha = S.P[PX.vis];
    drawCrwArm(ctx, S.sh, S.eF, S.hF, S.R.s, this, heat, false);
    if (ex) drawCrwRibbon(ctx, ex.ribbonF, 7 * S.R.s, 1.2 * S.R.s, this.purple, shift, this.ink);
    ctx.restore();
    if (!ex) return;
    drawCrwOrbit(ctx, ex, S, env, 1);
    drawCrwTether(ctx, ex, S, env, this, shift);
    drawCrwEnergy(ctx, S, ex, env, this);
  },
});
