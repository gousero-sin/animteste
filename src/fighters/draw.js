// Desenho dos bonecos (de src/render.js): membros grossos de ponta redonda, cabeça grande,
// armas, acessórios esvoaçantes, rastros brancos (smear) e afterimages.
'use strict';

const BODY_COLORS = ['#0d0d10', '#4f4f4f'];

function poly(ctx, pts) {
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
}
function strokeLine(ctx, pts, w) {
  ctx.lineWidth = w;
  poly(ctx, pts);
  ctx.stroke();
}
function circle(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, Math.max(0.01, r), 0, TAU);
}
// fita afinada ao longo de uma polilinha
function taper(ctx, pts, w0, w1) {
  const n = pts.length;
  if (n < 2) return;
  const L = [], R = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
    let dx = b[0] - a[0], dy = b[1] - a[1];
    const d = Math.hypot(dx, dy) || 1;
    dx /= d; dy /= d;
    const w = lerp(w0, w1, i / (n - 1)) / 2;
    L.push([pts[i][0] - dy * w, pts[i][1] + dx * w]);
    R.push([pts[i][0] + dy * w, pts[i][1] - dx * w]);
  }
  ctx.beginPath();
  ctx.moveTo(L[0][0], L[0][1]);
  for (let i = 1; i < n; i++) ctx.lineTo(L[i][0], L[i][1]);
  for (let i = n - 1; i >= 0; i--) ctx.lineTo(R[i][0], R[i][1]);
  ctx.closePath();
}
function jagged(a, b, rr, n, amp) {
  const pts = [a];
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const L = Math.hypot(dx, dy) || 1;
  const nx = -dy / L, ny = dx / L;
  for (let i = 1; i < n; i++) {
    const u = i / n;
    const off = (rr() * 2 - 1) * amp * Math.sin(u * Math.PI);
    pts.push([a[0] + dx * u + nx * off, a[1] + dy * u + ny * off]);
  }
  pts.push(b);
  return pts;
}
function drawElectric(ctx, pts, alpha, width = 1) {
  ctx.save();
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = `rgba(150,110,255,${0.35 * alpha})`;
  ctx.lineWidth = 9 * width;
  poly(ctx, pts); ctx.stroke();
  ctx.strokeStyle = `rgba(255,225,90,${0.95 * alpha})`;
  ctx.lineWidth = 3.6 * width;
  poly(ctx, pts); ctx.stroke();
  ctx.strokeStyle = `rgba(255,255,245,${alpha})`;
  ctx.lineWidth = 1.5 * width;
  poly(ctx, pts); ctx.stroke();
  ctx.restore();
}

function drawShadow(ctx, S) {
  // escondido (S.hideK, gancho de apresentação da vista): a sombra some junto com o corpo
  if (S.hideK >= 0.99) return;
  const low = Math.max(S.fF[1], S.fB[1], S.hip[1], S.kF[1], S.kB[1]);
  const x = (S.fF[0] + S.fB[0] + S.hip[0] * 2) / 4;
  // chão sob o corpo: 0, ou o topo de uma plataforma logo abaixo (src/fx/plataformas.js; sem plataforma é sempre 0)
  const gy = typeof pltShadowY === 'function' ? pltShadowY(x, low) : 0;
  const h = Math.max(0, gy - low);
  const s = clamp(1 - h / 340, 0.22, 1);
  const spread = Math.abs(S.fF[0] - S.fB[0]);
  const rx = (34 * S.R.s + spread * 0.45) * s, ry = 7 * s + 1;
  ctx.fillStyle = `rgba(60,60,60,${0.3 * s * (1 - (S.hideK || 0))})`;
  ctx.beginPath();
  ctx.ellipse(x, gy + 3, rx, ry, 0, 0, TAU);
  ctx.fill();
}

// a perna do palito que serve de base ao corpo próprio: recua meia espessura, para a ponta redonda não sobrar sob o calcanhar
function baseLeg(k, ft, w) {
  const dx = k[0] - ft[0], dy = k[1] - ft[1], u = Math.min(1, w / (Math.hypot(dx, dy) || 1));
  return [ft[0] + dx * u, ft[1] + dy * u];
}
function drawFigure(ctx, S, col, alpha = 1, ownBody = false) {
  const R = S.R, tip = (k, ft) => (ownBody ? baseLeg(k, ft, R.lw / 2) : ft);
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = col;
  ctx.fillStyle = col;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  strokeLine(ctx, [S.sh, S.eB, S.hB], R.lw);
  strokeLine(ctx, [S.hip, S.kB, tip(S.kB, S.fB)], R.lw);
  strokeLine(ctx, [S.hip, S.neck], R.tw);
  strokeLine(ctx, [S.hip, S.kF, tip(S.kF, S.fF)], R.lw);
  circle(ctx, S.head[0], S.head[1], R.hr);
  ctx.fill();
  ctx.globalAlpha = 1;
}
function drawFrontArm(ctx, S, col, alpha = 1) {
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = col;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  strokeLine(ctx, [S.sh, S.eF, S.hF], S.R.lw);
  ctx.globalAlpha = 1;
}

// bastão bo de bambu: segue a curva do bambu (motor 2.0 dobra no embalo), com nós, pontas
// reforçadas e vento enrolado quando carregado
function drawBo(ctx, S, view) {
  if (!S.tip) return;
  const look = view.C.look.bo || {};
  const raw = S.staffPts || [S.butt, S.tip];
  const pts = raw.length > 2 ? catmullPts(raw, 3) : raw;
  const n = pts.length;
  // comprimento acumulado e normal local de cada ponto da curva
  const acc = [0];
  for (let i = 1; i < n; i++) acc.push(acc[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const total = acc[n - 1] || 1;
  const at = (s) => {
    let i = 1;
    while (i < n - 1 && acc[i] < s) i++;
    const s0 = acc[i - 1], s1 = acc[i], u = s1 > s0 ? (s - s0) / (s1 - s0) : 0;
    const p0 = pts[i - 1], p1 = pts[i], dx = p1[0] - p0[0], dy = p1[1] - p0[1], L = Math.hypot(dx, dy) || 1;
    return { x: p0[0] + dx * u, y: p0[1] + dy * u, ux: dx / L, uy: dy / L, nx: -dy / L, ny: dx / L };
  };
  const w = 7 * S.R.s;
  const glow = S.P[PX.glow];
  if (glow > 0.05) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.strokeStyle = `rgba(${view.C.look.glowRGB},${0.28 * glow})`;
    ctx.lineWidth = w + 18 * glow;
    poly(ctx, pts); ctx.stroke();
    const ph = view.t * 0.35;
    ctx.strokeStyle = `rgba(235,255,240,${0.7 * glow})`;
    ctx.lineWidth = 2;
    for (let k = 0; k < 2; k++) {
      ctx.beginPath();
      for (let i = 0; i <= 20; i++) {
        const q = at(total * i / 20), off = Math.sin(i / 20 * 14 + ph + k * Math.PI) * (w * 0.5 + 6 * glow);
        if (i) ctx.lineTo(q.x + q.nx * off, q.y + q.ny * off); else ctx.moveTo(q.x + q.nx * off, q.y + q.ny * off);
      }
      ctx.stroke();
    }
    ctx.restore();
  }
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = '#1b1d12'; ctx.lineWidth = w + 3;
  poly(ctx, pts); ctx.stroke();
  ctx.strokeStyle = look.color || '#c9d27a'; ctx.lineWidth = w;
  poly(ctx, pts); ctx.stroke();
  // brilho do bambu: uma faixa clara correndo pela curva
  ctx.strokeStyle = 'rgba(255,255,225,0.35)'; ctx.lineWidth = w * 0.28;
  ctx.beginPath();
  for (let i = 0; i <= 16; i++) {
    const q = at(lerp(8, total - 8, i / 16));
    if (i) ctx.lineTo(q.x + q.nx * w * 0.2, q.y + q.ny * w * 0.2); else ctx.moveTo(q.x + q.nx * w * 0.2, q.y + q.ny * w * 0.2);
  }
  ctx.stroke();
  // nós do bambu, perpendiculares à curva
  ctx.lineCap = 'butt';
  ctx.strokeStyle = look.node || '#7d8a3a'; ctx.lineWidth = 2.4;
  for (let u = 0.16; u < 0.9; u += 0.17) {
    const q = at(total * u);
    poly(ctx, [[q.x + q.nx * w * 0.62, q.y + q.ny * w * 0.62], [q.x - q.nx * w * 0.62, q.y - q.ny * w * 0.62]]); ctx.stroke();
  }
  // pontas reforçadas
  ctx.strokeStyle = look.ring || '#5e6a2a'; ctx.lineWidth = w + 1.5;
  for (const s0 of [0, total - 9]) {
    const q0 = at(s0), q1 = at(s0 + 9);
    poly(ctx, [[q0.x, q0.y], [q1.x, q1.y]]); ctx.stroke();
  }
  ctx.lineCap = 'round';
}

// shakujō (bastão de argolas do monge): haste de madeira, ponteira de metal embaixo e, em cima,
// o arco dourado com argolas que balançam (pêndulos do motor 2.0) e brilham com a energia do selo
function drawShakujo(ctx, S, view) {
  if (!S.tip) return;
  const [bx, by] = S.butt, [tx, ty] = S.tip;
  const dx = tx - bx, dy = ty - by, L = Math.hypot(dx, dy) || 1;
  const ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
  const s = S.R.s, gold = '#d9a93b', goldDark = '#7a5a12';
  const loopH = 30 * s, loopW = 12 * s;
  const lb = [tx - ux * loopH, ty - uy * loopH];          // base do arco
  const glow = S.P[PX.glow];
  if (glow > 0.05) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const cx = tx - ux * loopH * 0.5, cy = ty - uy * loopH * 0.5;
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, 70 * glow);
    g.addColorStop(0, `rgba(255,235,160,${0.6 * glow})`);
    g.addColorStop(1, 'rgba(255,200,90,0)');
    ctx.fillStyle = g; circle(ctx, cx, cy, 70 * glow); ctx.fill();
    ctx.restore();
  }
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#1a120a'; ctx.lineWidth = 7 * s;
  poly(ctx, [[bx, by], lb]); ctx.stroke();
  ctx.strokeStyle = '#6b4423'; ctx.lineWidth = 5 * s;
  poly(ctx, [[bx, by], lb]); ctx.stroke();
  // ponteira e anel de metal
  ctx.strokeStyle = gold; ctx.lineWidth = 6 * s;
  poly(ctx, [[bx, by], [bx + ux * 12 * s, by + uy * 12 * s]]); ctx.stroke();
  poly(ctx, [[lb[0] - ux * 4 * s, lb[1] - uy * 4 * s], [lb[0] + ux * 3 * s, lb[1] + uy * 3 * s]]); ctx.stroke();
  // arco dourado em ponta
  ctx.strokeStyle = goldDark; ctx.lineWidth = 5 * s;
  const arc = [];
  for (let i = 0; i <= 14; i++) {
    const a = Math.PI * i / 14, w = Math.sin(a) * loopW * (1 - 0.25 * Math.sin(a * 2));
    const h = (1 - Math.cos(a)) / 2 * loopH;
    arc.push([lb[0] + ux * h + nx * w * (i <= 7 ? 1 : 1), lb[1] + uy * h + ny * w]);
  }
  const arc2 = arc.map(([x, y]) => [x - (x - lb[0] - ux * ((x - lb[0]) * ux + (y - lb[1]) * uy)) * 2, y - (y - lb[1] - uy * ((x - lb[0]) * ux + (y - lb[1]) * uy)) * 2]);
  for (const side of [arc, arc2]) { poly(ctx, side); ctx.stroke(); }
  ctx.strokeStyle = gold; ctx.lineWidth = 3 * s;
  for (const side of [arc, arc2]) { poly(ctx, side); ctx.stroke(); }
  // espeto central e jóia na ponta
  ctx.lineWidth = 2.5 * s;
  poly(ctx, [lb, [tx + ux * 5 * s, ty + uy * 5 * s]]); ctx.stroke();
  ctx.fillStyle = gold; circle(ctx, tx + ux * 6 * s, ty + uy * 6 * s, 3.2 * s); ctx.fill();
  // argolas penduradas: 3 de cada lado do arco, cada uma no seu pêndulo
  const R = S.rings;
  ctx.lineWidth = 2 * s;
  for (let i = 0; i < 6; i++) {
    const side = i < 3 ? 1 : -1, k = i % 3;
    const at = arc[3 + k * 2];
    const px = side > 0 ? at[0] : arc2[3 + k * 2][0], py = side > 0 ? at[1] : arc2[3 + k * 2][1];
    const a = R ? R[i] : 0, l = 10 * s;
    const rx = px + Math.sin(a) * l, ry = py + Math.cos(a) * l;
    ctx.strokeStyle = goldDark;
    poly(ctx, [[px, py], [rx, ry]]); ctx.stroke();
    ctx.strokeStyle = gold;
    ctx.beginPath(); ctx.arc(rx, ry, 4.2 * s, 0, TAU); ctx.stroke();
  }
}

// manto de monge (motor 2.0 ou não): saia que segue as pernas e fica pendurada quando um pé sobe,
// manto no tronco com a faixa de kesa em diagonal; desenhado por cima do corpo
function drawRobe(ctx, S, robe) {
  const R = S.R;
  const hip = S.hip, neck = S.neck;
  let ux = neck[0] - hip[0], uy = neck[1] - hip[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  const nx = -uy, ny = ux;
  const w = R.tw * 0.95;
  const hem = (k, f) => {
    const kx = lerp(hip[0], S[k][0], 1.2), ky = lerp(hip[1], S[k][1], 1.2);
    const lowY = Math.max(ky, hip[1] + 40 * R.s, lerp(S[k][1], S[f][1], 0.3));
    return [kx, Math.min(lowY, -2)];
  };
  const hF = hem('kF', 'fF'), hB = hem('kB', 'fB');
  const left = hF[0] < hB[0] ? hF : hB, right = hF[0] < hB[0] ? hB : hF;
  // saia
  ctx.fillStyle = robe.base;
  ctx.strokeStyle = robe.hem; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(hip[0] - nx * w - ux * 4, hip[1] - ny * w - uy * 4);
  ctx.lineTo(left[0] - 6, left[1]);
  ctx.quadraticCurveTo((left[0] + right[0]) / 2, Math.max(left[1], right[1]) + 8, right[0] + 6, right[1]);
  ctx.lineTo(hip[0] + nx * w - ux * 4, hip[1] + ny * w - uy * 4);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  // tronco
  const t0 = [hip[0] - ux * 6, hip[1] - uy * 6], t1 = [lerp(hip[0], neck[0], 1.02), lerp(hip[1], neck[1], 1.02)];
  ctx.fillStyle = robe.base;
  ctx.beginPath();
  ctx.moveTo(t0[0] - nx * w * 1.1, t0[1] - ny * w * 1.1);
  ctx.lineTo(t1[0] - nx * w * 0.9, t1[1] - ny * w * 0.9);
  ctx.lineTo(t1[0] + nx * w * 0.9, t1[1] + ny * w * 0.9);
  ctx.lineTo(t0[0] + nx * w * 1.1, t0[1] + ny * w * 1.1);
  ctx.closePath(); ctx.fill();
  // faixa de kesa: do ombro da frente ao quadril de trás
  const f = Math.sign(S.face) || 1;
  ctx.strokeStyle = robe.kesa; ctx.lineWidth = R.tw * 0.75; ctx.lineCap = 'butt';
  poly(ctx, [[t1[0] + nx * w * 0.6 * f, t1[1] + ny * w * 0.6 * f], [t0[0] - nx * w * 0.8 * f + ux * 10, t0[1] - ny * w * 0.8 * f + uy * 10]]); ctx.stroke();
  // faixa da cintura
  ctx.strokeStyle = robe.belt; ctx.lineWidth = 6;
  poly(ctx, [[hip[0] - nx * w * 1.15 + ux * 8, hip[1] - ny * w * 1.15 + uy * 8], [hip[0] + nx * w * 1.15 + ux * 8, hip[1] + ny * w * 1.15 + uy * 8]]); ctx.stroke();
  ctx.lineCap = 'round';
}

// manga larga: pano pendurado do ombro até depois do cotovelo
function drawSleeve(ctx, S, e, h, robe) {
  const sh = S.sh, el = S[e], R = S.R;
  const wx = lerp(el[0], S[h][0], 0.35), wy = lerp(el[1], S[h][1], 0.35);
  ctx.fillStyle = robe.sleeve; ctx.strokeStyle = robe.hem; ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(sh[0] - 6, sh[1] - 4);
  ctx.lineTo(sh[0] + 6, sh[1] - 4);
  ctx.lineTo(wx + 9, wy + 4);
  ctx.quadraticCurveTo(wx + 2, wy + 22 * R.s, wx - 8, wy + 26 * R.s);
  ctx.lineTo(wx - 8, wy);
  ctx.closePath(); ctx.fill(); ctx.stroke();
}

// contas de oração enroladas no pulso
function drawBeads(ctx, S, color) {
  const e = S.eF, h = S.hF;
  const dx = h[0] - e[0], dy = h[1] - e[1], L = Math.hypot(dx, dy) || 1;
  const ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
  const cx = h[0] - ux * 9, cy = h[1] - uy * 9;
  ctx.fillStyle = color;
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * TAU;
    circle(ctx, cx + nx * Math.cos(a) * 8 + ux * Math.sin(a) * 3, cy + ny * Math.cos(a) * 8 + uy * Math.sin(a) * 3, 2.6);
    ctx.fill();
  }
}

// chapéu de palha (kasa): cone largo e baixo que acompanha a cabeça e achata no giro
function drawHat(ctx, S, look) {
  const hat = look.hat, R = S.R;
  let ux = S.head[0] - S.neck[0], uy = S.head[1] - S.neck[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  const nx = -uy, ny = ux;
  const cx = S.head[0] + ux * R.hr * 0.42, cy = S.head[1] + uy * R.hr * 0.42;
  const hw = R.hr * hat.w * 0.5 * Math.max(0.3, Math.abs(S.face)), hh = R.hr * hat.h;
  const tilt = -0.12 * (Math.sign(S.face) || 1);
  const ax = cx + (ux + nx * tilt) * hh, ay = cy + (uy + ny * tilt) * hh;
  const a = [cx + nx * hw, cy + ny * hw], b = [cx - nx * hw, cy - ny * hw];
  ctx.fillStyle = hat.color;
  ctx.strokeStyle = hat.line;
  ctx.lineWidth = 2.2;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(a[0], a[1]);
  ctx.quadraticCurveTo(cx + ux * hh * 0.45, cy + uy * hh * 0.45, ax, ay);
  ctx.quadraticCurveTo(cx + ux * hh * 0.45, cy + uy * hh * 0.45, b[0], b[1]);
  ctx.quadraticCurveTo(cx - ux * 4, cy - uy * 4, a[0], a[1]);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  // trama da palha
  ctx.lineWidth = 1.1;
  ctx.strokeStyle = 'rgba(107,90,46,0.7)';
  for (const k of [0.3, 0.58]) {
    const p0 = [lerp(a[0], ax, k), lerp(a[1], ay, k)], p1 = [lerp(b[0], ax, k), lerp(b[1], ay, k)];
    poly(ctx, [p0, p1]); ctx.stroke();
  }
}

function drawSpear(ctx, S, view) {
  if (!S.tip) return;
  const [bx, by] = S.butt, [tx, ty] = S.tip;
  const dx = tx - bx, dy = ty - by, L = Math.hypot(dx, dy) || 1;
  const ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
  const zap = S.P[PX.zap];
  const bladeL = 34 * S.R.s;
  const bs = [tx - ux * bladeL, ty - uy * bladeL];
  if (zap > 0.05) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const cx = tx - ux * 14, cy = ty - uy * 14;
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, 70 * zap);
    g.addColorStop(0, `rgba(255,235,140,${0.55 * zap})`);
    g.addColorStop(0.4, `rgba(170,120,255,${0.25 * zap})`);
    g.addColorStop(1, 'rgba(120,80,255,0)');
    ctx.fillStyle = g;
    circle(ctx, cx, cy, 70 * zap);
    ctx.fill();
    ctx.restore();
  }
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#2a2a33';
  ctx.lineWidth = 6;
  poly(ctx, [[bx, by], bs]);
  ctx.stroke();
  ctx.strokeStyle = '#8c8c99';
  ctx.lineWidth = 7;
  for (const u of [0.02, 0.83]) {
    const px = bx + dx * u, py = by + dy * u;
    poly(ctx, [[px - ux * 3, py - uy * 3], [px + ux * 3, py + uy * 3]]);
    ctx.stroke();
  }
  // borla dourada (corda própria)
  if (view && view.tassel && view.tassel.ready) {
    ctx.fillStyle = view.C.look.tassel;
    taper(ctx, catmullPts(view.tassel.points(), 2), 7, 2);
    ctx.fill();
  }
  const w = 8;
  const blade = [bs, [bs[0] + ux * 9 + nx * w, bs[1] + uy * 9 + ny * w], [tx, ty], [bs[0] + ux * 9 - nx * w, bs[1] + uy * 9 - ny * w]];
  ctx.fillStyle = zap > 0.3 ? '#fff6c8' : '#d9dde6';
  poly(ctx, blade); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#3a3a48'; ctx.lineWidth = 2; ctx.stroke();
  ctx.strokeStyle = 'rgba(60,60,80,0.6)'; ctx.lineWidth = 1.5;
  poly(ctx, [bs, [tx - ux * 3, ty - uy * 3]]); ctx.stroke();
  ctx.strokeStyle = '#2a2a33'; ctx.lineWidth = 5;
  poly(ctx, [[bs[0] + nx * 9, bs[1] + ny * 9], [bs[0] - nx * 9, bs[1] - ny * 9]]); ctx.stroke();
  if (zap > 0.05) {
    const rr = rng(((view ? view.t : 0) >> 1) * 31 + 7);
    const n = Math.round(1 + zap * 4);
    for (let i = 0; i < n; i++) {
      const u0 = 0.35 + rr() * 0.65, span = 0.12 + rr() * 0.25;
      const a = [bx + dx * u0, by + dy * u0];
      const u1 = Math.min(1, u0 + span);
      drawElectric(ctx, jagged(a, [bx + dx * u1, by + dy * u1], rr, 5, 9 * zap), 0.8 * zap, 1);
    }
    if (zap > 0.6) {
      for (let i = 0; i < 2; i++) {
        const ang = rr() * TAU, len = 30 + rr() * 40 * zap;
        drawElectric(ctx, jagged([tx, ty], [tx + Math.cos(ang) * len, ty + Math.sin(ang) * len], rr, 4, 10), zap * 0.9, 0.8);
      }
    }
  }
}

function drawIceSword(ctx, S) {
  if (!S.swTip) return;
  const [bx, by] = S.swBase, [tx, ty] = S.swTip;
  const dx = tx - bx, dy = ty - by, L = Math.hypot(dx, dy);
  if (L < 2) return;
  const ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
  const g0 = [bx + ux * 10, by + uy * 10];
  const w = 6.5 * Math.min(1, L / 60);
  const blade = [
    [g0[0] + nx * w, g0[1] + ny * w],
    [tx - ux * 14 + nx * w * 0.8, ty - uy * 14 + ny * w * 0.8],
    [tx, ty],
    [tx - ux * 14 - nx * w * 0.8, ty - uy * 14 - ny * w * 0.8],
    [g0[0] - nx * w, g0[1] - ny * w],
  ];
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.strokeStyle = 'rgba(120,220,255,0.35)';
  ctx.lineWidth = w * 3.2; ctx.lineCap = 'round';
  poly(ctx, [g0, [tx, ty]]); ctx.stroke();
  ctx.restore();
  const grd = ctx.createLinearGradient(bx, by, tx, ty);
  grd.addColorStop(0, '#9fe6ff');
  grd.addColorStop(1, '#f2fdff');
  ctx.fillStyle = grd;
  poly(ctx, blade); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#2f8fc4'; ctx.lineWidth = 2;
  poly(ctx, blade); ctx.closePath(); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 1.6;
  poly(ctx, [g0, [tx - ux * 6, ty - uy * 6]]); ctx.stroke();
  ctx.strokeStyle = '#3aa6d8'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  poly(ctx, [[g0[0] + nx * 12, g0[1] + ny * 12], [g0[0] - nx * 12, g0[1] - ny * 12]]); ctx.stroke();
  ctx.strokeStyle = '#1b5e80'; ctx.lineWidth = 5;
  poly(ctx, [[bx - ux * 8, by - uy * 8], g0]); ctx.stroke();
}

// foice com corrente: cabo, lâmina curva perpendicular na ponta e corrente até a mão de trás
function drawScythe(ctx, S, view) {
  if (!S.tip) return;
  const R = S.R, sc = R.s;
  const [bx, by] = S.butt, [tx, ty] = S.tip;
  const dx = tx - bx, dy = ty - by, L = Math.hypot(dx, dy) || 1;
  const ux = dx / L, uy = dy / L;
  const f = Math.sign(S.face) || 1;
  const nx = -uy * f, ny = ux * f;
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#2b1d1d'; ctx.lineWidth = 6 * sc;
  poly(ctx, [[bx, by], [tx, ty]]); ctx.stroke();
  ctx.strokeStyle = '#6e1a24'; ctx.lineWidth = 7 * sc;
  for (const u of [0.15, 0.55]) { const px = bx + dx * u, py = by + dy * u; poly(ctx, [[px - ux * 4, py - uy * 4], [px + ux * 4, py + uy * 4]]); ctx.stroke(); }
  // lâmina em meia-lua
  const bl = 78 * sc;
  const tipB = [tx + nx * bl - ux * 34 * sc, ty + ny * bl - uy * 34 * sc];
  const c1 = [tx + nx * bl * 0.55 + ux * 22 * sc, ty + ny * bl * 0.55 + uy * 22 * sc];
  const c2 = [tx + nx * bl * 0.45 - ux * 4 * sc, ty + ny * bl * 0.45 - uy * 4 * sc];
  ctx.beginPath();
  ctx.moveTo(tx - nx * 4 * sc, ty - ny * 4 * sc);
  ctx.quadraticCurveTo(c1[0], c1[1], tipB[0], tipB[1]);
  ctx.quadraticCurveTo(c2[0], c2[1], tx - ux * 14 * sc, ty - uy * 14 * sc);
  ctx.closePath();
  ctx.fillStyle = '#dde1e8'; ctx.fill();
  ctx.strokeStyle = '#2a2a33'; ctx.lineWidth = 2; ctx.stroke();
  ctx.strokeStyle = 'rgba(200,20,40,0.9)'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(tx - nx * 2 * sc, ty - ny * 2 * sc); ctx.quadraticCurveTo(c1[0], c1[1], tipB[0], tipB[1]); ctx.stroke();
  // corrente pendurada até a mão de trás
  if (S.P[PX.sbw] < 0.5) drawChain(ctx, [bx, by], S.hB, 26 * sc, view ? view.t : 0);
}

function drawChain(ctx, a, b, sag, t) {
  const n = 10;
  const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2 + sag + Math.sin(t * 0.15) * 3;
  ctx.strokeStyle = '#4a4a55'; ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(mx, my, b[0], b[1]); ctx.stroke();
  ctx.fillStyle = '#7d7d8a';
  for (let i = 1; i < n; i++) {
    const u = i / n, v = 1 - u;
    const x = v * v * a[0] + 2 * v * u * mx + u * u * b[0], y = v * v * a[1] + 2 * v * u * my + u * u * b[1];
    ctx.beginPath(); ctx.ellipse(x, y, 3.2, 2, (i % 2) * 1.2, 0, TAU); ctx.fill();
  }
}

// manoplas: antebraço blindado com veias de lava e punho grande
function drawGauntlet(ctx, e, h, R, glow, t, back) {
  const k = clamp(glow, 0, 1);
  ctx.lineCap = 'round';
  ctx.strokeStyle = back ? '#241c19' : '#2e2420';
  ctx.lineWidth = R.lw + 7 * R.s;
  poly(ctx, [[lerp(e[0], h[0], 0.25), lerp(e[1], h[1], 0.25)], h]); ctx.stroke();
  const r = 15.5 * R.s;
  if (k > 0.05) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(h[0], h[1], 0, h[0], h[1], r * 2.6);
    g.addColorStop(0, `rgba(255,170,70,${0.7 * k})`); g.addColorStop(1, 'rgba(255,90,20,0)');
    ctx.fillStyle = g; circle(ctx, h[0], h[1], r * 2.6); ctx.fill(); ctx.restore();
  }
  ctx.fillStyle = back ? '#2a201c' : '#3a2c26';
  circle(ctx, h[0], h[1], r); ctx.fill();
  ctx.strokeStyle = mixHex('#7a3a1a', '#ffb347', k); ctx.lineWidth = 2.4;
  ctx.stroke();
  // veias de lava
  ctx.strokeStyle = `rgba(255,${(120 + 100 * k) | 0},40,${0.5 + 0.5 * k})`;
  ctx.lineWidth = 2;
  const ang = Math.atan2(h[1] - e[1], h[0] - e[0]);
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.moveTo(h[0] + Math.cos(ang + i * 0.9) * r * 0.2, h[1] + Math.sin(ang + i * 0.9) * r * 0.2);
    ctx.lineTo(h[0] + Math.cos(ang + i * 0.7 + 0.2 * Math.sin(t * 0.2 + i)) * r * 0.85, h[1] + Math.sin(ang + i * 0.7) * r * 0.85);
    ctx.stroke();
  }
}

function drawDagger(ctx, S) {
  if (!S.swTip) return;
  const [bx, by] = S.swBase, [tx, ty] = S.swTip;
  const dx = tx - bx, dy = ty - by, L = Math.hypot(dx, dy);
  if (L < 2) return;
  const ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
  const g0 = [bx + ux * 7, by + uy * 7], w = 4.5;
  ctx.fillStyle = '#3a4048';
  poly(ctx, [[g0[0] + nx * w, g0[1] + ny * w], [tx - ux * 8 + nx * w * 0.7, ty - uy * 8 + ny * w * 0.7], [tx, ty], [g0[0] - nx * w * 0.6, g0[1] - ny * w * 0.6]]);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#7ff0cf'; ctx.lineWidth = 1.6;
  poly(ctx, [[g0[0] + nx * w, g0[1] + ny * w], [tx - ux * 8 + nx * w * 0.7, ty - uy * 8 + ny * w * 0.7], [tx, ty]]); ctx.stroke();
  ctx.strokeStyle = '#151518'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  poly(ctx, [[g0[0] + nx * 7, g0[1] + ny * 7], [g0[0] - nx * 7, g0[1] - ny * 7]]); ctx.stroke();
}

function drawGravityAura(ctx, S, t, amt) {
  if (amt < 0.03) return;
  for (const h of [S.hF, S.hB]) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const R = 30 * amt + 6;
    const g = ctx.createRadialGradient(h[0], h[1], 0, h[0], h[1], R);
    g.addColorStop(0, `rgba(200,180,255,${0.75 * amt})`);
    g.addColorStop(1, 'rgba(120,80,255,0)');
    ctx.fillStyle = g; circle(ctx, h[0], h[1], R); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = `rgba(150,120,255,${0.8 * amt})`;
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 2; i++) {
      const r = (12 + ((t * 0.6 + i * 9) % 18)) * (0.6 + amt * 0.6);
      ctx.beginPath(); ctx.ellipse(h[0], h[1], r, r * 0.45, t * 0.05 + i, 0, TAU); ctx.stroke();
    }
  }
}

function drawHandGlow(ctx, S, t, amt, rgb) {
  if (amt < 0.02) return;
  for (const h of [S.hF, S.hB]) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const R = 34 * amt;
    const g = ctx.createRadialGradient(h[0], h[1], 0, h[0], h[1], R);
    g.addColorStop(0, `rgba(220,248,255,${0.85 * amt})`);
    g.addColorStop(0.35, `rgba(${rgb},${0.45 * amt})`);
    g.addColorStop(1, `rgba(${rgb},0)`);
    ctx.fillStyle = g;
    circle(ctx, h[0], h[1], R); ctx.fill();
    ctx.restore();
    ctx.fillStyle = `rgba(235,252,255,${0.95 * amt})`;
    for (let i = 0; i < 4; i++) {
      const a = t * 5 + i * 1.57 + h[0] * 0.01;
      const rad = 16 + 5 * Math.sin(t * 7 + i);
      const px = h[0] + Math.cos(a) * rad, py = h[1] + Math.sin(a) * rad * 0.6;
      const s = 3.2;
      poly(ctx, [[px, py - s * 1.6], [px + s, py], [px, py + s * 1.6], [px - s, py]]);
      ctx.closePath(); ctx.fill();
    }
  }
}

function drawBodyZap(ctx, S, frame, amt) {
  if (amt < 0.05) return;
  const rr = rng((frame >> 1) * 13 + 5);
  const joints = [S.head, S.hip, S.hF, S.hB, S.fF, S.fB, S.neck, S.kF];
  const n = Math.round(amt * 5);
  for (let i = 0; i < n; i++) {
    const a = joints[Math.floor(rr() * joints.length)], b = joints[Math.floor(rr() * joints.length)];
    if (a === b) continue;
    drawElectric(ctx, jagged(a, b, rr, 5, 12), Math.min(1, amt * 1.3), 0.7);
  }
}

// rastros brancos de mãos, pés e armas (velocidade relativa ao quadril)
function drawTrails(ctx, view) {
  const H = view.hist;
  if (H.length < 4) return;
  const S0 = H[0];
  if (S0.P[PX.vis] < 0.5) return;
  const K = S0.trail ?? 1;
  const N = Math.min(7, H.length);
  const relSpeed = (nm) => {
    const a = H[0], b = H[2];
    if (!a[nm] || !b[nm]) return 0;
    return Math.hypot((a[nm][0] - a.hip[0]) - (b[nm][0] - b.hip[0]), (a[nm][1] - a.hip[1]) - (b[nm][1] - b.hip[1])) * 30;
  };
  for (const nm of ['hF', 'hB', 'fF', 'fB']) {
    const a = clamp((relSpeed(nm) - 650) / 900, 0, 0.8) * K;
    if (a <= 0.01) continue;
    ctx.fillStyle = `rgba(255,255,255,${a})`;
    taper(ctx, catmullPts(H.slice(0, N).map(s => s[nm]), 3), S0.R.lw * 0.95, 1);
    ctx.fill();
  }
  const blades = [];
  if (S0.tip) blades.push(['tip', 'butt', 0.45, '255,255,255', 0.75]);
  if (S0.swTip) blades.push(['swTip', 'swBase', 0, '215,248,255', 0.8]);
  for (const [tipN, baseN, mixU, rgb, amax] of blades) {
    const a = clamp((relSpeed(tipN) - 700) / 1300, 0, amax) * K;
    if (a <= 0.01) continue;
    const hs = H.slice(0, N).filter(s => s[tipN]);
    if (hs.length < 3) continue;
    const tips = catmullPts(hs.map(s => s[tipN]), 2);
    const mids = catmullPts(hs.map(s => [lerp(s[baseN][0], s[tipN][0], mixU), lerp(s[baseN][1], s[tipN][1], mixU)]), 2);
    const n = Math.min(tips.length, mids.length);
    for (let k = 0; k < n - 1; k++) {
      ctx.fillStyle = `rgba(${rgb},${a * (1 - k / (n - 1)) * 0.7})`;
      poly(ctx, [tips[k], tips[k + 1], mids[k + 1], mids[k]]);
      ctx.closePath(); ctx.fill();
    }
    ctx.strokeStyle = `rgba(255,255,255,${a})`;
    ctx.lineWidth = 3;
    poly(ctx, tips); ctx.stroke();
    if (S0.P[PX.zap] > 0.3 && tipN === 'tip') {
      ctx.strokeStyle = `rgba(255,220,80,${a * S0.P[PX.zap]})`;
      ctx.lineWidth = 2;
      poly(ctx, tips); ctx.stroke();
    }
  }
}

function drawAccessoryTails(ctx, view) {
  const acc = view.C.look.acc;
  if (!acc) return;
  ctx.fillStyle = acc.color;
  for (const { cfg, rope } of view.ropes) {
    if (!rope.ready) continue;
    taper(ctx, catmullPts(rope.points(), 2), cfg.w0 * view.R.s, cfg.w1 * view.R.s);
    ctx.fill();
  }
}

// faixa na cabeça / cachecol / faixa na cintura desenhados sobre o corpo
function drawAccessoryWrap(ctx, S, view) {
  const acc = view.C.look.acc;
  if (!acc) return;
  const R = S.R;
  ctx.strokeStyle = acc.color;
  ctx.fillStyle = acc.color;
  ctx.lineCap = 'round';
  if (acc.type === 'headband') {
    let ux = S.head[0] - S.neck[0], uy = S.head[1] - S.neck[1];
    const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
    const f = Math.sign(S.face) || 1;
    const fx = -uy * f, fy = ux * f;
    const cx = S.head[0] + ux * R.hr * 0.22, cy = S.head[1] + uy * R.hr * 0.22;
    const hw = R.hr * 0.97 * Math.abs(S.face);
    ctx.lineWidth = 6 * R.s;
    poly(ctx, [[cx - fx * hw, cy - fy * hw], [cx + fx * hw, cy + fy * hw]]);
    ctx.stroke();
    circle(ctx, cx - fx * hw * 0.92, cy - fy * hw * 0.92, 4.5 * R.s);
    ctx.fill();
  } else if (acc.type === 'scarf') {
    // gola enrolada no pescoço, mais larga que o tronco
    ctx.lineWidth = R.tw + 8 * R.s;
    const a = [lerp(S.neck[0], S.head[0], 0.18), lerp(S.neck[1], S.head[1], 0.18)];
    const b = [lerp(S.neck[0], S.hip[0], 0.06), lerp(S.neck[1], S.hip[1], 0.06)];
    poly(ctx, [a, b]); ctx.stroke();
  } else if (acc.type === 'sash') {
    ctx.lineWidth = R.tw + 6 * R.s;
    const a = [lerp(S.hip[0], S.neck[0], 0.04), lerp(S.hip[1], S.neck[1], 0.04)];
    const b = [lerp(S.hip[0], S.neck[0], 0.16), lerp(S.hip[1], S.neck[1], 0.16)];
    poly(ctx, [a, b]); ctx.stroke();
  } else if (acc.type === 'hood') {
    // capuz: meia-lua cobrindo a nuca e o alto da cabeça, aberta para o rosto
    let ux = S.head[0] - S.neck[0], uy = S.head[1] - S.neck[1];
    const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
    const f = Math.sign(S.face) || 1;
    const base = Math.atan2(uy, ux);
    const hr = R.hr * 1.22;
    const a0 = base - f * 0.35, a1 = base + f * 2.3;
    ctx.beginPath();
    ctx.arc(S.head[0] - ux * 2, S.head[1] - uy * 2, hr, a0, a1, f < 0);
    ctx.arc(S.head[0] + ux * 1, S.head[1] + uy * 1, R.hr * 0.92, a1 - f * 0.15, a0 + f * 0.25, f > 0);
    ctx.closePath();
    ctx.fill();
    ctx.lineWidth = R.tw * 0.9;
    poly(ctx, [[lerp(S.neck[0], S.head[0], 0.1), lerp(S.neck[1], S.head[1], 0.1)], [lerp(S.neck[0], S.hip[0], 0.1), lerp(S.neck[1], S.hip[1], 0.1)]]);
    ctx.stroke();
  } else if (acc.type === 'mask') {
    // cachecol alto que vira máscara sobre a metade de baixo do rosto
    ctx.lineWidth = R.tw + 6 * R.s;
    const a = [lerp(S.neck[0], S.head[0], 0.15), lerp(S.neck[1], S.head[1], 0.15)];
    const b = [lerp(S.neck[0], S.hip[0], 0.05), lerp(S.neck[1], S.hip[1], 0.05)];
    poly(ctx, [a, b]); ctx.stroke();
    ctx.save();
    circle(ctx, S.head[0], S.head[1], R.hr + 0.5); ctx.clip();
    let ux = S.head[0] - S.neck[0], uy = S.head[1] - S.neck[1];
    const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
    ctx.lineWidth = R.hr * 1.1;
    const cx = S.head[0] - ux * R.hr * 0.55, cy = S.head[1] - uy * R.hr * 0.55;
    poly(ctx, [[cx + uy * R.hr * 1.4, cy - ux * R.hr * 1.4], [cx - uy * R.hr * 1.4, cy + ux * R.hr * 1.4]]); ctx.stroke();
    ctx.restore();
  } else if (acc.type === 'monk') {
    // faixa diagonal no peito e contas de oração no pescoço
    const f = Math.sign(S.face) || 1;
    ctx.lineWidth = 7 * R.s;
    const top = [lerp(S.hip[0], S.neck[0], 0.85) + f * 6, lerp(S.hip[1], S.neck[1], 0.85)];
    const bot = [lerp(S.hip[0], S.neck[0], 0.2) - f * 6, lerp(S.hip[1], S.neck[1], 0.2)];
    poly(ctx, [top, bot]); ctx.stroke();
    ctx.fillStyle = '#5a3a22';
    for (let i = 0; i < 7; i++) {
      const a = Math.PI * (0.15 + i * 0.12);
      const bx = S.neck[0] + Math.cos(a) * 11 * R.s * f, by = S.neck[1] + Math.sin(a) * 7 * R.s;
      circle(ctx, bx, by, 3.3 * R.s); ctx.fill();
    }
  }
}

// feridas: mancha escura com centro vivo, orientada pelo osso; as frescas escorrem
function drawWounds(ctx, view, S) {
  const W = view.wounds;
  if (!W.length) return;
  const R = S.R;
  ctx.lineCap = 'round';
  for (const w of W) {
    const [x, y] = view.woundPos(w, S);
    const head = w.a === 'head';
    // eixo da mancha: ao longo do osso (ou tangente à cabeça); meia-largura do traço do corpo
    let ang, half, rx, ry;
    if (head) {
      ang = Math.atan2(y - S.head[1], x - S.head[0]) + Math.PI / 2;
      half = R.hr * 0.3;
    } else {
      const A = S[w.a], B = S[w.b];
      ang = Math.atan2(B[1] - A[1], B[0] - A[0]);
      half = (w.a === 'hip' && w.b === 'neck' ? R.tw : R.lw) * 0.5;
    }
    // mancha encharcada que se espalha ao longo do membro sem sair do contorno
    ctx.fillStyle = 'rgba(118,0,12,0.92)';
    ctx.beginPath(); ctx.ellipse(x, y, half * (0.8 + w.r), half * 0.72, ang, 0, TAU); ctx.fill();
    // corte vivo atravessando o membro
    const ca = ang + Math.PI / 2 + w.side * 0.9, cl = half * (0.5 + 0.3 * w.r);
    ctx.strokeStyle = 'rgba(218,24,40,0.95)';
    ctx.lineWidth = Math.max(1.2, half * 0.34);
    ctx.beginPath(); ctx.moveTo(x - Math.cos(ca) * cl, y - Math.sin(ca) * cl); ctx.lineTo(x + Math.cos(ca) * cl, y + Math.sin(ca) * cl); ctx.stroke();
    // filete escorrendo pelo próprio membro, para o lado que fica mais baixo (cresce com o tempo)
    const grow = half * (1.2 + 2.6 * w.r) * (1.15 - w.fresh * 0.75);
    let ex, ey;
    if (head) {
      const dx = x - S.head[0], bottom = S.head[1] + Math.sqrt(Math.max(0, R.hr * R.hr * 0.8 - dx * dx));
      ex = x; ey = Math.min(y + grow, bottom);
    } else {
      const s = Math.sin(ang) >= 0 ? 1 : -1, down = Math.abs(Math.sin(ang));
      ex = x + Math.cos(ang) * s * grow * down; ey = y + Math.sin(ang) * s * grow * down;
    }
    if (Math.hypot(ex - x, ey - y) > 1.5) {
      ctx.strokeStyle = 'rgba(150,4,18,0.9)';
      ctx.lineWidth = Math.max(1, half * 0.3);
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(ex, ey); ctx.stroke();
      ctx.fillStyle = 'rgba(150,4,18,0.9)';
      circle(ctx, ex, ey, Math.max(1, half * 0.24)); ctx.fill();
    }
  }
}

// lâmina suja de sangue logo depois de cortar
function drawWeaponBlood(ctx, view, S) {
  if (view.weaponBlood < 0.03) return;
  const tip = S.swTip || S.tip, base = S.swTip ? S.swBase : S.butt;
  if (!tip || !base) return;
  ctx.strokeStyle = `rgba(160,6,22,${0.85 * view.weaponBlood})`;
  ctx.lineCap = 'round'; ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.moveTo(lerp(base[0], tip[0], 0.82), lerp(base[1], tip[1], 0.82)); ctx.lineTo(tip[0], tip[1]); ctx.stroke();
}

function drawFighter(ctx, view, S, env) {
  // desarmado pela telecinese: a arma sai da mão até o prazo acabar (ela flutua com quem a roubou)
  if (env.M && view.disarmUntil > env.M.frame) S = Object.assign({}, S, { tip: null, butt: null, swTip: null, swBase: null });
  const P = S.P, C = view.C, look = C.look;
  const vis = P[PX.vis];
  if (vis <= 0.01) return;
  const base = BODY_COLORS[view.slot];
  let col = base;
  if (P[PX.tint] > 0.01) col = mixHex(base, look.tint, clamp(P[PX.tint], 0, 1));
  if (view.flash > 0) col = mixHex(base, '#ffffff', view.flash);
  const gh = P[PX.gh];
  if (gh > 0.02) {
    for (let k = 4; k >= 1; k--) {
      const Sk = view.hist[k * 2];
      if (!Sk) continue;
      const a = gh * (0.42 - k * 0.08);
      if (a <= 0) continue;
      drawFigure(ctx, Sk, look.ghost, a);
      drawFrontArm(ctx, Sk, look.ghost, a);
    }
  }
  drawAccessoryTails(ctx, view);
  // motor 3.0: tecidos de trás e rastros largos de movimento
  if (view.drawBehind) view.drawBehind(ctx, S, env);
  const W = C.R.weapon;
  if (W === 'gauntlet') drawGauntlet(ctx, S.eB, S.hB, S.R, P[PX.glow], view.t, true);
  // camadas próprias do personagem: atrás do corpo, sobre o corpo e na frente do braço da frente
  if (look.drawBack) look.drawBack(ctx, S, view, env);
  // armadura de super: contorno incandescente
  if (view.outline) {
    ctx.save();
    ctx.globalAlpha = 0.55 + 0.25 * Math.sin(view.t * 0.6);
    ctx.strokeStyle = view.outline; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const R = S.R, ow = 7 * R.s;
    strokeLine(ctx, [S.sh, S.eB, S.hB], R.lw + ow); strokeLine(ctx, [S.hip, S.kB, S.fB], R.lw + ow);
    strokeLine(ctx, [S.hip, S.neck], R.tw + ow); strokeLine(ctx, [S.hip, S.kF, S.fF], R.lw + ow);
    strokeLine(ctx, [S.sh, S.eF, S.hF], R.lw + ow);
    ctx.fillStyle = view.outline; circle(ctx, S.head[0], S.head[1], R.hr + ow / 2); ctx.fill();
    ctx.restore();
  }
  drawFigure(ctx, S, col, vis, !!look.drawBody);
  if (look.robe) { drawSleeve(ctx, S, 'eB', 'hB', look.robe); drawRobe(ctx, S, look.robe); }
  drawAccessoryWrap(ctx, S, view);
  if (view.drawOver) view.drawOver(ctx, S, env);
  if (look.drawBody) look.drawBody(ctx, S, view, env);
  if (W === 'spear') (look.drawSpear || drawSpear)(ctx, S, view, env);
  else if (W === 'scythe') drawScythe(ctx, S, view);
  else if (W === 'bo') drawBo(ctx, S, view);
  else if (W === 'shakujo') drawShakujo(ctx, S, view);
  if (look.hat) drawHat(ctx, S, look);
  if (W === 'ice') drawIceSword(ctx, S);
  if (W === 'dagger') drawDagger(ctx, S);
  drawFrontArm(ctx, S, col, vis);
  if (look.drawFront) look.drawFront(ctx, S, view, env);
  if (look.robe) drawSleeve(ctx, S, 'eF', 'hF', look.robe);
  if (look.beads) drawBeads(ctx, S, look.beads);
  drawWounds(ctx, view, S);
  drawWeaponBlood(ctx, view, S);
  if (W === 'gauntlet') drawGauntlet(ctx, S.eF, S.hF, S.R, P[PX.glow], view.t, false);
  if (W === 'ice') drawHandGlow(ctx, S, env.time, P[PX.glow], look.glowRGB);
  // (o brilho de gravidade do monge agora fica no desenho próprio dele: draw-monk.js)
  drawBodyZap(ctx, S, env.frame, P[PX.bz]);
  // por cima de tudo do lutador (gancho da vista: sobreposição de depuração do motor 5.0)
  if (view.drawTop) view.drawTop(ctx, S, env);
}
