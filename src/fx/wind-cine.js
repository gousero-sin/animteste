// Monge do Vento: o supremo CAVALO DO VENTO (lung-ta). Ele crava o tessen e junta as mãos; o cordão se solta da verga e se
// multiplica em cinco cordões de bandeiras que atravessam o fundo; o céu vira CÉU DE ALTITUDE, limpo e seco (azul alto e
// fundo, luz âmbar rasante, os picos nevados lá embaixo — sem chuva e sem nuvem de tempestade, que são da Névoa); a poeira
// fina sobe do chão e corre no rumo. Quatro rajadas, cada uma de um ponto cardeal e na cor de uma bandeira, enrolam no
// rival um pano daquela cor e o torcem. De 170 a 225 o Cavalo do Vento se forma com as bandeiras e a poeira (a silhueta
// a galope, a crina de fitas, a joia de fogo amarela no lombo) e vem do fundo para a câmera; no 230 passa por dentro do
// rival. Só apresentação: o roteiro de posições e danos está em moves/wind-special.js (CINE.vntLungta).
'use strict';

const vntCineOn = M => M && M.cine && M.cine.id === 'vntLungta';
const vntCineF = env => env.M.cine.f + (env.alpha || 0);
const VNT_X_DIRS = { leste: [1, 0], sul: [0, 1], oeste: [-1, 0], norte: [0, -1] };

// o céu de altitude: azul alto e fundo, a faixa âmbar rasante no horizonte e os picos nevados
function vntXSky(ctx, cx, on, f) {
  const W = 3200, top = -1600, x0 = cx - W / 2;
  ctx.save(); ctx.globalAlpha = on;
  const g = ctx.createLinearGradient(0, top, 0, 0);
  g.addColorStop(0, '#0f2a5c'); g.addColorStop(0.45, '#2f63a8'); g.addColorStop(0.78, '#8fb7d6'); g.addColorStop(0.92, '#f2c27a'); g.addColorStop(1, '#e89a48');
  ctx.fillStyle = g; ctx.fillRect(x0, top, W, -top + 4);
  // a luz âmbar rasante: um leque largo que vem de um lado
  const lg = ctx.createRadialGradient(cx + 900, -120, 40, cx + 900, -120, 1500);
  lg.addColorStop(0, 'rgba(255,196,120,0.55)'); lg.addColorStop(1, 'rgba(255,196,120,0)');
  ctx.fillStyle = lg; ctx.fillRect(x0, top, W, -top);
  // os picos: duas camadas de montanha, a de trás clara (neve), a da frente azul funda
  for (const [h, col, snow, k] of [[520, '#7d97b8', '#eef3f8', 0.6], [360, '#3b5778', '#dfe8f1', 1]]) {
    ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x0, 0);
    for (let i = 0; i <= 16; i++) { const x = x0 + W * i / 16, y = -h * (0.45 + 0.55 * Math.abs(Math.sin(i * 1.7 + k * 3))); ctx.lineTo(x, y); }
    ctx.lineTo(x0 + W, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = snow;
    for (let i = 0; i < 16; i++) {
      const xa = x0 + W * i / 16, ya = -h * (0.45 + 0.55 * Math.abs(Math.sin(i * 1.7 + k * 3))), xb = x0 + W * (i + 1) / 16, yb = -h * (0.45 + 0.55 * Math.abs(Math.sin((i + 1) * 1.7 + k * 3)));
      const top2 = ya < yb ? [xa, ya] : [xb, yb];
      ctx.beginPath(); ctx.moveTo(top2[0], top2[1]); ctx.lineTo(top2[0] - 40, top2[1] + 50); ctx.lineTo(top2[0] + 40, top2[1] + 50); ctx.closePath(); ctx.fill();
    }
  }
  ctx.restore();
  void f;
}
// os cinco cordões de bandeiras que atravessam o fundo, no alto (acima da ação): fio fino de tinta em catenária e
// bandeiras pequenas com espaço entre elas, que estalam no vento do rumo; os de trás menores e mais apagados
function vntXStrings(ctx, cx, on, f, rumo) {
  ctx.save(); ctx.lineJoin = 'round';
  for (let s = 0; s < 5; s++) {
    const depth = 0.55 + s * 0.11, y0 = -720 + s * 52, sag = 40 + s * 10, x0 = cx - 1500, x1 = cx + 1500, n = 44;
    const fw = 26 * depth, fh = 20 * depth, pts = [];
    for (let i = 0; i <= n; i++) { const u = i / n; pts.push([lerp(x0, x1, u), y0 + Math.sin(Math.PI * u) * sag + Math.sin(f * 0.2 + i * 0.8 + s) * 5]); }
    ctx.globalAlpha = on * (0.45 + 0.1 * s);
    ctx.strokeStyle = 'rgba(13,15,18,0.85)'; ctx.lineWidth = 1.2 + s * 0.25; poly(ctx, pts); ctx.stroke();
    for (let i = 0; i < n; i++) {
      const a = pts[i], b = pts[i + 1], c = `rgb(${VNT_FLAG_RGB[(i + s) % 5]})`, fl = Math.sin(f * 0.6 + i * 1.3 + s * 2) * 5 * rumo;
      const m = [lerp(a[0], b[0], 0.2), lerp(a[1], b[1], 0.2)], m2 = [m[0] + fw, lerp(a[1], b[1], 0.2 + fw / (b[0] - a[0]))];
      vntFill(ctx, [m, m2, [m2[0] + fl + rumo * 3, m2[1] + fh], [m[0] + fl * 0.7 + rumo * 3, m[1] + fh]], c, 'rgba(13,15,18,0.7)', 1);
    }
  }
  ctx.restore();
}
FXD.vntXScene = {
  layer: 'back', life: 7,
  draw(ctx, e, age, env) {
    const M = env.M;
    if (!vntCineOn(M)) { e.life = age; return; }
    const f = vntCineF(env), on = clamp((f - 10) / 16, 0, 1) * (1 - clamp((f - 262) / 30, 0, 1)), cx = e.cx;
    if (on < 0.01) return;
    vntXSky(ctx, cx, on, f);
    vntXStrings(ctx, cx, on * clamp((f - 4) / 20, 0, 1), f, e.rumo || 1);
    // a poeira fina que sobe e corre no rumo
    const rr = rng(e.seed);
    ctx.save();
    for (let i = 0; i < 40; i++) {
      const sp = 200 + rr() * 500, x = cx - 1200 + ((rr() * 2400 + f * DT * sp * (e.rumo || 1) + 2400) % 2400), y = -10 - ((rr() * 600 + f * 2) % 600), r = 4 + rr() * 10;
      ctx.globalAlpha = on * 0.35; ctx.fillStyle = 'rgba(232,206,160,1)'; ctx.beginPath(); ctx.ellipse(x, y, r * 1.8, r * 0.7, 0, 0, TAU); ctx.fill();
    }
    ctx.restore();
  },
};

// o pano de cada rajada: uma fita da cor da bandeira que enrola no rival em espiral e o torce
FXD.vntXWrap = {
  layer: 'front', life: 1.4,
  draw(ctx, e, age, env) {
    const M = env.M;
    if (!vntCineOn(M)) { e.life = age; return; }
    const D = M.fighters[1 - M.cine.a], k = clamp(age / 0.35, 0, 1), fade = 1 - clamp((age - 1) / 0.4, 0, 1);
    const cx = D.x, cy = D.y - 100, col = VNT_FLAG_RGB[e.c], turns = 2.2 * k, spin = age * 9 * (e.c % 2 ? 1 : -1);
    ctx.save(); ctx.globalAlpha = fade; ctx.lineCap = 'round';
    const pts = [];
    for (let i = 0; i <= 40; i++) { const u = i / 40, a = spin + u * turns * TAU, y = cy + 90 - u * 180 * k; pts.push([cx + Math.cos(a) * 46, y + Math.sin(a) * 12]); }
    // a fita: borda de tinta, a cor e a dobra clara; a parte de trás mais escura
    for (const [w, c] of [[16, 'rgba(13,15,18,0.75)'], [12, `rgb(${col})`]]) { ctx.strokeStyle = c; ctx.lineWidth = w; poly(ctx, pts); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 2; poly(ctx, pts.map(p => [p[0], p[1] - 3])); ctx.stroke();
    // a ponta solta que chicoteia
    const end = pts[pts.length - 1], d = VNT_X_DIRS[e.dir] || [1, 0];
    ctx.strokeStyle = `rgb(${col})`; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(end[0], end[1]); ctx.quadraticCurveTo(end[0] - d[0] * 60, end[1] - d[1] * 60 - 20, end[0] - d[0] * 120 + Math.sin(age * 20) * 20, end[1] - d[1] * 100); ctx.stroke();
    ctx.restore();
  },
};
// a rajada que chega de um ponto cardeal: riscos grossos na cor da bandeira
FXD.vntXGustLine = {
  layer: 'front', life: 0.4,
  draw(ctx, e, age, env) {
    const M = env.M;
    if (!vntCineOn(M)) { e.life = age; return; }
    const D = M.fighters[1 - M.cine.a], d = VNT_X_DIRS[e.dir] || [1, 0], k = age / e.life, u = Ease.o(Math.min(1, k * 2));
    const tx = D.x, ty = D.y - 100, sx = tx + d[0] * 700, sy = ty + d[1] * 520;
    ctx.save(); ctx.lineCap = 'round';
    for (let i = 0; i < 9; i++) {
      const o = (i - 4) * 18, px = -d[1], py = d[0], hx = lerp(sx, tx, u) + px * o, hy = lerp(sy, ty, u) + py * o, L = 220 * (1 - k * 0.5);
      ctx.globalAlpha = (1 - k) * 0.85;
      ctx.strokeStyle = i % 3 ? `rgba(${VNT_WHITE_RGB},1)` : `rgb(${VNT_FLAG_RGB[e.c]})`; ctx.lineWidth = i % 3 ? 3 : 6;
      poly(ctx, [[hx + d[0] * L, hy + d[1] * L], [hx, hy]]); ctx.stroke();
    }
    ctx.restore();
  },
};

// o Cavalo do Vento (lung-ta) de perfil, olhando para +x: o contorno em curvas (cernelha, lombo, garupa redonda, nádega,
// barriga funda, peito, pescoço arqueado, cabeça longa com focinho, ganacha e orelhas); a origem é o meio da barriga
const VNT_HORSE_PATH = [
  ['M', 40, -70], ['Q', 0, -58, -56, -68], ['Q', -90, -72, -98, -44], ['Q', -102, -18, -84, -6], ['Q', -60, 8, -22, 8],
  ['Q', 22, 14, 52, 4], ['Q', 82, -6, 88, -30], ['Q', 94, -54, 108, -76], ['Q', 116, -88, 128, -87], ['Q', 148, -82, 156, -91],
  ['Q', 162, -102, 150, -108], ['Q', 138, -118, 129, -128], ['L', 127, -143], ['L', 119, -129], ['Q', 98, -120, 80, -97],
  ['Q', 62, -76, 40, -70],
];
// pernas articuladas: [base x, base y, comprimentos (braço, canela, quartela), traseira?, fase do galope]. Galope rotativo:
// traseira de lá, traseira de cá, dianteira de lá, dianteira de cá
const VNT_HORSE_LEGS = [
  { b: [-62, -24], L: [46, 42, 15], hind: 1, ph: 0.0, far: 1 }, { b: [-56, -20], L: [46, 42, 15], hind: 1, ph: 0.12, far: 0 },
  { b: [62, -22], L: [44, 40, 14], hind: 0, ph: 0.42, far: 1 }, { b: [68, -18], L: [44, 40, 14], hind: 0, ph: 0.54, far: 0 },
];
// direção a partir de um ângulo medido da vertical (positivo = para a frente, +x)
const vntDown = (p, a, l) => [p[0] + Math.sin(a) * l, p[1] + Math.cos(a) * l];
// os ângulos de uma perna na fase `ph` (0..1): no apoio a perna vai reta para trás; no voo o joelho (ou o jarrete) dobra
function vntLegAngles(leg, ph) {
  const w = TAU * ((ph + leg.ph) % 1), sw = Math.pow(Math.max(0, Math.cos(w)), 1.4);
  if (leg.hind) {
    const a1 = (-18 + 30 * Math.sin(w)) * DEG, a2 = a1 + (26 - 78 * sw) * DEG;
    return [a1, a2, a2 + (24 - 40 * sw) * DEG];
  }
  const a1 = (6 + 36 * Math.sin(w)) * DEG, a2 = a1 - 104 * sw * DEG;
  return [a1, a2, a2 + (22 - 60 * sw) * DEG];
}
function vntHorsePath(ctx) {
  ctx.beginPath();
  for (const c of VNT_HORSE_PATH) {
    if (c[0] === 'M') ctx.moveTo(c[1], c[2]);
    else if (c[0] === 'L') ctx.lineTo(c[1], c[2]);
    else ctx.quadraticCurveTo(c[1], c[2], c[3], c[4]);
  }
  ctx.closePath();
}
// um segmento de perna afinado (quadrilátero com pontas redondas), preenchido e com contorno de tinta
function vntLimbSeg(ctx, p, q, w0, w1, fill) {
  const n0 = vntSide(p, q, w0 / 2), n1 = vntSide(p, q, w1 / 2);
  ctx.beginPath();
  ctx.moveTo(p[0] + n0[0], p[1] + n0[1]); ctx.lineTo(q[0] + n1[0], q[1] + n1[1]);
  ctx.arc(q[0], q[1], w1 / 2, Math.atan2(n1[1], n1[0]), Math.atan2(-n1[1], -n1[0]), true);
  ctx.lineTo(p[0] - n0[0], p[1] - n0[1]);
  ctx.arc(p[0], p[1], w0 / 2, Math.atan2(-n0[1], -n0[0]), Math.atan2(n0[1], n0[0]), true);
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = VNT_INK; ctx.lineWidth = 2.6; ctx.stroke();
}
// uma perna: coxa (ou antebraço) musculosa, canela fina, quartela, casco escuro com o fio de luz e a fita no boleto
function vntHorseLeg(ctx, leg, ph, t) {
  const [a1, a2, a3] = vntLegAngles(leg, ph), p0 = leg.b, k = vntDown(p0, a1, leg.L[0]), h = vntDown(k, a2, leg.L[1]), f = vntDown(h, a3, leg.L[2]);
  const dark = leg.far, skin = dark ? 'rgba(178,118,58,1)' : 'rgba(238,190,118,1)', low = dark ? 'rgba(150,96,46,1)' : 'rgba(214,160,92,1)';
  vntLimbSeg(ctx, p0, k, leg.hind ? 42 : 32, 15, skin);
  vntLimbSeg(ctx, k, h, 14, 10, low);
  vntLimbSeg(ctx, h, f, 11, 10, low);
  // o músculo do braço (ou da coxa): luz de cima
  ctx.strokeStyle = 'rgba(255,246,222,0.45)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(lerp(p0[0], k[0], 0.1) - 4, lerp(p0[1], k[1], 0.1)); ctx.lineTo(lerp(p0[0], k[0], 0.6) - 3, lerp(p0[1], k[1], 0.6)); ctx.stroke();
  // o casco: um trapézio escuro alinhado à quartela
  const d = Math.atan2(f[1] - h[1], f[0] - h[0]);
  ctx.save(); ctx.translate(f[0], f[1]); ctx.rotate(d - Math.PI / 2);
  vntFill(ctx, [[-7, -2], [7, -2], [9, 9], [-8, 10]], dark ? '#241a12' : '#3a2a1c', VNT_INK, 2);
  ctx.strokeStyle = `rgba(${VNT_SAFFRON_RGB},0.7)`; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(-6, 8); ctx.lineTo(8, 7); ctx.stroke();
  ctx.restore();
  // a fita de bandeira no boleto (só as de cá), que esvoaça para trás
  if (!dark) {
    const c = `rgb(${VNT_FLAG_RGB[(leg.hind ? 2 : 0) + (leg.ph > 0.3 ? 1 : 0)]})`, fl = Math.sin(t * 0.7 + leg.ph * 9) * 4;
    vntFill(ctx, [[h[0] - 3, h[1] - 2], [h[0] - 22, h[1] - 6 + fl], [h[0] - 18, h[1] + 3 + fl], [h[0] - 2, h[1] + 4]], c, VNT_INK, 1.4);
  }
  return f;
}
// fitas que esvoaçam para trás (crina e cauda): da raiz `p`, com o comprimento `len`
function vntRibbon2(ctx, p, len, w, i, t, lift) {
  const s = Math.sin(t * 0.35 + i * 1.3) * 9;
  ctx.strokeStyle = VNT_INK; ctx.lineWidth = w + 3;
  ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.bezierCurveTo(p[0] - len * 0.35, p[1] - lift + s, p[0] - len * 0.7, p[1] + lift * 0.4 - s, p[0] - len, p[1] + lift * 0.2 + s * 1.4); ctx.stroke();
  ctx.strokeStyle = `rgb(${VNT_FLAG_RGB[i % 5]})`; ctx.lineWidth = w;
  ctx.stroke();
}
// a joia que realiza desejos (norbu): três gemas juntas num halo de fogo
function vntNorbu(ctx, x, y, t) {
  vntGlow(ctx, [x, y - 8], 70, 1, '255,214,90');
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI / 2 + (i - 3) * 0.42, r = 26 + Math.sin(t * 0.6 + i) * 4;
    ctx.fillStyle = i % 2 ? 'rgba(255,170,60,0.9)' : 'rgba(255,214,90,0.95)';
    ctx.beginPath(); ctx.moveTo(x + Math.cos(a - 0.25) * 12, y - 8 + Math.sin(a - 0.25) * 12);
    ctx.quadraticCurveTo(x + Math.cos(a) * r * 1.2, y - 8 + Math.sin(a) * r * 1.2, x + Math.cos(a + 0.25) * 12, y - 8 + Math.sin(a + 0.25) * 12); ctx.fill();
  }
  for (const [dx, dy, c] of [[-7, 0, '#3f6fb0'], [7, 0, '#c0463a'], [0, -12, '#4f9a64']]) {
    ctx.fillStyle = c; circle(ctx, x + dx, y + dy - 6, 7.5); ctx.fill();
    ctx.strokeStyle = VNT_INK; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.8)'; circle(ctx, x + dx - 2.5, y + dy - 9, 2.2); ctx.fill();
  }
}
function vntDrawHorse(ctx, x, y, sc, dir, ph, a, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(sc * dir, sc); ctx.globalAlpha = a; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const P = ph / TAU, bob = Math.sin(ph * 2) * 4;
  ctx.translate(0, bob);
  // a cauda de fitas
  for (let i = 0; i < 5; i++) vntRibbon2(ctx, [-92, -44 + i * 3], 120 + i * 12, 6, i, t, 18 - i * 6);
  // as pernas do lado de lá (mais escuras), atrás do corpo
  vntHorseLeg(ctx, VNT_HORSE_LEGS[0], P, t); vntHorseLeg(ctx, VNT_HORSE_LEGS[2], P, t);
  // o corpo: luz de cima (dourado claro) para o âmbar da barriga
  const gl = ctx.createLinearGradient(0, -130, 0, 12);
  gl.addColorStop(0, 'rgba(255,240,206,1)'); gl.addColorStop(0.45, 'rgba(242,198,128,1)'); gl.addColorStop(1, 'rgba(196,118,44,1)');
  vntHorsePath(ctx); ctx.fillStyle = gl; ctx.fill();
  ctx.save(); vntHorsePath(ctx); ctx.clip();
  // a sombra da barriga e do lado de baixo do pescoço
  const sh = ctx.createLinearGradient(0, -24, 0, 12);
  sh.addColorStop(0, 'rgba(120,62,20,0)'); sh.addColorStop(1, 'rgba(120,62,20,0.55)');
  ctx.fillStyle = sh; ctx.fillRect(-110, -30, 280, 50);
  // o corpo é feito de bandeiras: retalhos das cinco cores em fileiras que correm para trás com o vento
  for (let r = 0; r < 7; r++) {
    const yy = -112 + r * 17, off = ((t * (2.2 + r * 0.3) + r * 23) % 40);
    for (let i = 0; i < 9; i++) {
      const xx = 150 - i * 40 - off + (r % 2) * 20, c = VNT_FLAG_RGB[(i + r * 2) % 5], fl = Math.sin(t * 0.5 + i + r) * 2;
      ctx.globalAlpha = a * 0.3;
      vntFill(ctx, [[xx, yy], [xx + 22, yy + fl], [xx + 20, yy + 12 + fl], [xx - 2, yy + 12]], `rgb(${c})`, null);
    }
  }
  ctx.globalAlpha = a;
  // a poeira que corre: riscos claros e grãos
  for (let i = 0; i < 12; i++) {
    const yy = -108 + i * 10, xx = 170 - ((t * 8 + i * 47) % 280);
    ctx.strokeStyle = 'rgba(255,250,236,0.5)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(xx, yy); ctx.lineTo(xx - 38, yy + 1.5); ctx.stroke();
  }
  // a anatomia: a massa do ombro e a da anca (claras em cima, a dobra escura embaixo), as costelas
  for (const [cx, cy, rx, ry] of [[58, -40, 30, 34], [-64, -40, 34, 32]]) {
    const mg = ctx.createRadialGradient(cx - 6, cy - 14, 4, cx, cy, rx * 1.2);
    mg.addColorStop(0, 'rgba(255,246,222,0.55)'); mg.addColorStop(1, 'rgba(255,246,222,0)');
    ctx.fillStyle = mg; ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, TAU); ctx.fill();
  }
  ctx.strokeStyle = 'rgba(122,64,22,0.6)'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(74, -60); ctx.quadraticCurveTo(46, -34, 56, -6); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-36, -62); ctx.quadraticCurveTo(-70, -36, -58, -6); ctx.stroke();
  ctx.lineWidth = 1.6; ctx.strokeStyle = 'rgba(122,64,22,0.35)';
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(18 - i * 16, -34); ctx.quadraticCurveTo(10 - i * 16, -16, 16 - i * 16, 0); ctx.stroke(); }
  // as veias do pescoço e a bochecha
  ctx.beginPath(); ctx.moveTo(100, -78); ctx.quadraticCurveTo(88, -70, 84, -46); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(124, -104, 11, 9, 0.3, 0.3, 2.6); ctx.stroke();
  ctx.restore();
  // o contorno de tinta e o fio de luz açafrão no lombo
  vntHorsePath(ctx); ctx.strokeStyle = VNT_INK; ctx.lineWidth = 3.5; ctx.stroke();
  ctx.strokeStyle = `rgba(${VNT_SAFFRON_RGB},0.8)`; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(-90, -48); ctx.quadraticCurveTo(-84, -68, -56, -64); ctx.quadraticCurveTo(0, -55, 40, -66); ctx.quadraticCurveTo(64, -74, 80, -94); ctx.stroke();
  // as pernas do lado de cá saem de dentro do corpo: recortadas fora do contorno (sem costura de boneco na junta)
  ctx.save(); ctx.beginPath(); ctx.rect(-400, -300, 800, 600);
  for (const c of VNT_HORSE_PATH) { if (c[0] === 'M') ctx.moveTo(c[1], c[2]); else if (c[0] === 'L') ctx.lineTo(c[1], c[2]); else ctx.quadraticCurveTo(c[1], c[2], c[3], c[4]); }
  ctx.closePath(); ctx.clip('evenodd');
  vntHorseLeg(ctx, VNT_HORSE_LEGS[1], P, t); vntHorseLeg(ctx, VNT_HORSE_LEGS[3], P, t);
  ctx.restore();
  // a crina de fitas ao longo do pescoço arqueado
  for (let i = 0; i < 7; i++) {
    const u = i / 6, p = [lerp(44, 120, u), lerp(-70, -126, u) + u * (1 - u) * -28];
    vntRibbon2(ctx, p, 50 + (1 - u) * 26, 5, i, t, 10);
  }
  // o olho (com a pálpebra), a narina, a boca e o freio de fita
  ctx.fillStyle = VNT_INK; ctx.beginPath(); ctx.ellipse(128, -112, 4.5, 3.2, 0.4, 0, TAU); ctx.fill();
  ctx.fillStyle = '#fff6e0'; circle(ctx, 127, -113, 1.3); ctx.fill();
  ctx.strokeStyle = VNT_INK; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(121, -118); ctx.quadraticCurveTo(128, -121, 134, -115); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(152, -99, 3.5, 2.4, 0.5, 0, TAU); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(157, -92); ctx.quadraticCurveTo(148, -88, 140, -90); ctx.stroke();
  ctx.strokeStyle = `rgb(${VNT_FLAG_RGB[2]})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(142, -92); ctx.quadraticCurveTo(110, -84, 92, -70); ctx.stroke();
  // a sela de bandeiras (cinco faixas) e a joia de fogo no lombo
  for (let i = 0; i < 5; i++) {
    const x0 = -30 + i * 12;
    vntFill(ctx, [[x0, -60 + Math.abs(i - 2) * 0.8], [x0 + 12, -60 + Math.abs(i - 1.5) * 0.8], [x0 + 11, -30], [x0 - 1, -30]], `rgb(${VNT_FLAG_RGB[i]})`, null);
  }
  vntFill(ctx, [[-30, -60], [30, -59], [29, -30], [-31, -30]], null, VNT_INK, 2.4);
  ctx.fillStyle = '#d8b34a'; ctx.fillRect(-31, -33, 60, 4); ctx.strokeStyle = VNT_INK; ctx.lineWidth = 1.4; ctx.strokeRect(-31, -33, 60, 4);
  vntNorbu(ctx, 0, -68, t);
  ctx.restore();
}
// o cavalo é pintado num quadro à parte e entra na tela inteiro com uma opacidade só (as camadas de dentro não aparecem
// umas através das outras quando ele fica translúcido ao passar pelo rival). Sem `document` (testes), desenha direto.
const VNT_HORSE_BUF = { w: 920, h: 520, ox: 560, oy: 350, k: 2 };
function vntHorseBuf(e) {
  if (!e.buf && typeof document !== 'undefined' && document.createElement) {
    e.buf = document.createElement('canvas'); e.buf.width = VNT_HORSE_BUF.w; e.buf.height = VNT_HORSE_BUF.h;
  }
  return e.buf || null;
}
FXD.vntXHorse = {
  layer: 'front', life: 3,
  draw(ctx, e, age, env) {
    const M = env.M;
    if (!vntCineOn(M)) { e.life = age; return; }
    const f = vntCineF(env), D = M.fighters[1 - M.cine.a];
    if (f < 168 || f > 256) return;
    // forma-se (168-190), vem do fundo para a câmera (176-230), atravessa o rival e se desfaz em bandeiras e poeira
    const form = clamp((f - 168) / 22, 0, 1), u = clamp((f - 176) / 54, 0, 1), out = clamp((f - 234) / 20, 0, 1);
    const dir = M.cine.face || 1, sc = lerp(0.32, 1.42, Ease.i2(u)) * (1 + out * 0.25);
    const x = lerp(e.cx - dir * 520, D.x - dir * 30, Ease.io(u)) + dir * out * 260, y = lerp(-520, D.y - 30, Ease.io(u));
    // translúcido enquanto passa por dentro do rival (o rival aparece através dele)
    const ghost = clamp(1 - Math.abs(f - 231) / 12, 0, 1), alpha = form * (1 - out) * (1 - out) * (1 - 0.5 * ghost);
    const rr = rng(e.seed);
    // a poeira e as bandeiras que se juntam no começo e se espalham no fim
    if (form < 1 || out > 0) {
      const spread = form < 1 ? 1 - form : out;
      for (let i = 0; i < 36; i++) {
        const a = rr() * TAU, r = spread * (180 + rr() * 320), w = 6 + rr() * 10;
        ctx.globalAlpha = (form < 1 ? 0.25 + 0.6 * form : 0.8 * (1 - out));
        const px = x + Math.cos(a) * r * sc, py = y - 60 * sc + Math.sin(a) * r * 0.6 * sc;
        if (i % 3) { ctx.fillStyle = 'rgba(236,206,160,1)'; ctx.beginPath(); ctx.ellipse(px, py, w * 0.8, w * 0.4, a, 0, TAU); ctx.fill(); }
        else vntFill(ctx, [[px, py], [px + w * 1.6, py + 1], [px + w * 1.5, py + w], [px, py + w]], `rgb(${VNT_FLAG_RGB[i % 5]})`, VNT_INK, 1);
      }
      ctx.globalAlpha = 1;
    }
    if (alpha < 0.01) return;
    const buf = vntHorseBuf(e), B = VNT_HORSE_BUF;
    if (!buf) { vntDrawHorse(ctx, x, y, sc, dir, f * 0.42, alpha, f); return; }
    const g = buf.getContext('2d');
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, B.w, B.h); g.setTransform(B.k, 0, 0, B.k, 0, 0);
    vntDrawHorse(g, B.ox / B.k, B.oy / B.k, 1, 1, f * 0.42, 1, f);
    ctx.save(); ctx.translate(x, y); ctx.scale(sc * dir / B.k, sc / B.k); ctx.globalAlpha = alpha;
    ctx.drawImage(buf, -B.ox, -B.oy);
    ctx.restore();
  },
};

// o golpe final: o cavalo passa por dentro do rival (estouro de bandeiras, poeira e o quadro de papel)
function vntXHit(x, y, dir, dmg) {
  vntHitCore(x, y, dir, dmg, 2.4, 1);
  if (vntK4()) { Kairos.impactFrame(3, { ink: [13, 15, 18], paper: [255, 241, 223] }); Kairos.shot('final', { dir }); Kairos.bloom(0.8, 0.5); }
  ScreenFX.doFlash(0.35, '255,241,223');
  Effects.spawn('vntStreaks', { p: [x, y], dir, n: 30, len: 260, span: 320, speed: 1800, life: 0.5 });
  Effects.spawn('ring', { p: [x, y], r0: 40, r1: 420, w: 12, color: VNT_SAFFRON_RGB, life: 0.45 });
  Effects.spawn('vntDustRun', { x, dir, n: 24, life: 1 });
  if (vntK4()) {
    Kairos.wave(x, y, { amp: 45, r: 640, life: 0.5 });
    for (let i = 0; i < 5; i++) Kairos.debris('plank', x, y, 2, { speed: 900, size: 10, spread: 200, color: [0x3f6fb0, 0xefede4, 0xc0463a, 0x4f9a64, 0xd8b34a][i], life: 1.6, floats: true });
  }
  Camera.shake(18, 0.45);
}
// o bônus da Força: a joia de fogo do cavalo estoura em faíscas douradas (o número vem do evento vntXBonus)
function vntXBonusHit(x, y, dir) {
  Effects.spawn('ring', { p: [x, y], r0: 10, r1: 160, w: 6, color: '255,214,90', life: 0.35 });
  Effects.spawn('vntStreaks', { p: [x, y], dir, n: 10, len: 120, span: 160, speed: 900, life: 0.3 });
}
Object.assign(FXP.hitTypes, { vntXHit: (x, y, dir, big, dmg) => vntXHit(x, y, dir, dmg), vntXBonusHit: (x, y, dir) => vntXBonusHit(x, y, dir) });

Object.assign(FXP.moves, {
  // chama o supremo: o sino toca e o cordão estala
  vntXCall(F, view) {
    const ex = view.extra;
    if (ex) { ex.ring = 1; ex.rope.kick(ex.mast.ya[0], ex.mast.ya[1], (F.vntRumo || F.face) * 900, -400, 300); }
    Effects.spawn('vntStreaks', { p: [F.x, F.y - 160], dir: F.vntRumo || F.face, n: 18, len: 140, span: 260, speed: 1100, life: 0.4 });
  },
});

Object.assign(FXP.events, {
  // a cena nasce aqui
  vntXSetup(e, G) {
    const A = G.M.fighters[e.slot];
    Effects.spawn('vntXScene', { life: 7, cx: e.cx, rumo: A.vntRumo || A.face });
    Effects.spawn('vntXHorse', { life: 7, cx: e.cx });
  },
  // o bônus da Força que havia: o número sobe no rival
  vntXBonus(e) { vntTag(e.px, e.py - 60, '+' + e.dmg + ' FORÇA', '#ffd28a', 26); },
});

Object.assign(Supreme.extra, {
  // o cordão se solta da verga e se multiplica: o sino toca alto
  vntXFlags(e, G, A) {
    if (typeof Music !== 'undefined') Music.duck(0.3, 0.8);
    Sound.sfx('vntXFlags', 1);
    const v = G.views[A.slot];
    if (v && v.extra) v.extra.ring = 1;
  },
  // o céu de altitude: azul alto, luz âmbar rasante (seco: sem chuva, sem tempestade)
  vntXSky(e, G, A) {
    if (vntK4()) { Kairos.grade({ sat: 1.12, tint: [1.06, 1.0, 0.9], contrast: 1.08 }, 4.6, 0.75); Kairos.light(A.x + A.face * 600, -500, [255, 196, 120], 1400, 4, 0.5); }
  },
  // cada rajada: a linha que chega do ponto cardeal e o pano que enrola
  vntXGust(e, G, A, D) {
    const o = e.o || {};
    Effects.spawn('vntXGustLine', { dir: o.dir, c: o.c, life: 0.4 });
    Effects.spawn('vntXWrap', { dir: o.dir, c: o.c, life: 1.4 });
    Sound.sfx('vntXGust', 1, { pitch: 0.85 + (o.c || 0) * 0.08 });
    if (vntK4()) { Kairos.gust(D.x, 1.4, 600); Kairos.shot('bump', { dir: (VNT_X_DIRS[o.dir] || [1])[0] || 1 }); }
  },
  // o cavalo se forma: o tropel e o sino
  vntXHorse() {
    Sound.sfx('vntXHorse', 1);
    if (vntK4()) Kairos.bloom(0.5, 1.4);
  },
  vntXCharge(e, G, A, D) {
    if (vntK4()) { Kairos.ramp(0.4, 0.25); Kairos.blur(D.x, D.y - 100, 0.5, 0.35); }
    Effects.spawn('speedlines', { dir: A.face, life: 0.3, n: 16, alpha: 0.45 });
  },
  // assenta: o vento fica com ele (Força 6), a música volta
  vntXSettle(e, G, A) {
    if (typeof Music !== 'undefined') Music.duck(1, 1.2);
    if (vntK4()) Kairos.grade({ sat: 1, tint: [1, 1, 1], contrast: 1 }, 1, 0.8);
    Sound.sfx('vntBell', 0.8);
    void A;
  },
});
