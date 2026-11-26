// The Ocean Dawn — Ipupiara, o Afogador da Costa: desenho do corpo, da crina de água, dos bigodes, da rede e o HUD.
// O MAIOR DO ELENCO. Tronco em BARRIL (largo atrás, a barriga estufada na frente, que balança na mola do papo) e nada
// de pescoço: a cabeça de foca nasce direto do peito. Cabeça arredondada atrás, FOCINHO comprido na frente com as
// narinas e os BIGODES longos (molas), OLHOS claros e redondos que brilham no escuro. Braços grossos que vão até o
// joelho e MÃOS ENORMES de dedos unidos por pele; pernas curtas e grossas com pés de NADADEIRA. Pele preta, lisa e
// MOLHADA (reflexos que escorrem), com a FAIXA DE LUZ no dorso e um CONTORNO CLARO em volta de tudo, para não sumir
// em fundo escuro (e a mancha preta segura o fundo claro do amanhecer). Cracas no ombro, um pedaço de rede de pesca
// pendurado. Atrás: a crina de água que escorre e pinga.
// HUD: a barra de AR DO RIVAL desenhada do lado dele, logo abaixo da vida, desde o primeiro quadro; o rótulo AR n,
// BOLHA, FALTA DE AR, AFOGADO.
'use strict';

function ipuFill(ctx, pts, fill, edge, w = 1.6) {
  poly(ctx, pts); ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = w; ctx.stroke(); }
}
// caminho fechado e liso pelos pontos (curvas pelos pontos médios)
function ipuSmooth(ctx, pts) {
  const n = pts.length;
  ctx.beginPath();
  const m0 = [(pts[n - 1][0] + pts[0][0]) / 2, (pts[n - 1][1] + pts[0][1]) / 2];
  ctx.moveTo(m0[0], m0[1]);
  for (let i = 0; i < n; i++) {
    const a = pts[i], b = pts[(i + 1) % n];
    ctx.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
  }
  ctx.closePath();
}
function ipuNorm(a, b) { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; return [dx / L, dy / L, L]; }
function ipuGlow(ctx, p, r, a, rgb = IPU_GLOW_RGB) {
  if (a < 0.02) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(p[0], p[1], r * 0.2, p[0], p[1], r);
  g.addColorStop(0, `rgba(${rgb},${0.6 * a})`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g; circle(ctx, p[0], p[1], r); ctx.fill();
  ctx.restore();
}
const IPU_RIM = 'rgba(170,220,230,0.62)';

// ---------- membros grossos (pele de foca) ----------
// perfis de carne (meia-largura relativa ao longo da corrente: 0 = raiz, 1 = junta do meio, 2 = ponta): o braço tem o
// muque de gordura em cima e o antebraço que engrossa antes do pulso; a perna é coxa de foca, larga e curta
const IPU_ARM_PROF = [[0, 1.2], [0.3, 1.42], [0.62, 1.22], [1, 0.9], [1.35, 1.18], [1.75, 1.08], [2, 0.92]];
const IPU_LEG_PROF = [[0, 1.55], [0.32, 1.72], [0.7, 1.38], [1, 1.04], [1.3, 1.1], [1.7, 0.92], [2, 0.8]];
function ipuProfW(prof, u) {
  for (let i = 1; i < prof.length; i++) {
    if (u <= prof[i][0]) { const a = prof[i - 1], b = prof[i], k = (u - a[0]) / ((b[0] - a[0]) || 1); return lerp(a[1], b[1], k * k * (3 - 2 * k)); }
  }
  return prof[prof.length - 1][1];
}
// amostra a corrente (3 juntas) com a junta do meio arredondada; devolve pontos, normais e larguras
const IPU_LIMB_N = 8;
function ipuLimbSamples(pts, w, prof) {
  const out = [];
  for (let seg = 0; seg < 2; seg++) {
    const a = pts[seg], b = pts[seg + 1];
    for (let i = seg ? 1 : 0; i <= IPU_LIMB_N; i++) {
      const k = i / IPU_LIMB_N;
      out.push({ x: lerp(a[0], b[0], k), y: lerp(a[1], b[1], k), u: seg + k });
    }
  }
  const n = out.length;
  for (let i = 0; i < n; i++) {
    const p = out[Math.max(0, i - 2)], q = out[Math.min(n - 1, i + 2)];
    const [ux, uy] = ipuNorm([p.x, p.y], [q.x, q.y]);
    out[i].ux = ux; out[i].uy = uy; out[i].w = w * ipuProfW(prof, out[i].u);
  }
  return out;
}
// contorno fechado do membro (com as pontas redondas)
function ipuLimbOutline(sm) {
  const n = sm.length, L = [], R = [], a = sm[0], z = sm[n - 1];
  for (const p of sm) { L.push([p.x - p.uy * p.w, p.y + p.ux * p.w]); R.push([p.x + p.uy * p.w, p.y - p.ux * p.w]); }
  const cap0 = [a.x - a.ux * a.w * 0.9, a.y - a.uy * a.w * 0.9], cap1 = [z.x + z.ux * z.w * 0.9, z.y + z.uy * z.w * 0.9];
  return [cap0].concat(L, [cap1], R.reverse());
}
// membro inteiro (ombro-cotovelo-mão ou quadril-joelho-pé) como uma peça só de carne: pele preta com o contorno claro,
// a barriga do membro em cinza molhado, o brilho que escorre por cima e as dobras na junta; o de trás fica mais escuro
function ipuChain(ctx, pts, w, prof, back) {
  const sm = ipuLimbSamples(pts, w, prof), out = ipuLimbOutline(sm);
  ipuSmooth(ctx, out);
  ctx.fillStyle = back ? '#090c0f' : IPU_SEAL; ctx.fill();
  ctx.strokeStyle = back ? 'rgba(170,220,230,0.38)' : IPU_RIM; ctx.lineWidth = 2.2; ctx.stroke();
  ctx.strokeStyle = 'rgba(5,8,10,0.85)'; ctx.lineWidth = 0.9; ctx.stroke();
  ctx.save(); ipuSmooth(ctx, out); ctx.clip();
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // o lado de baixo (a barriga do membro): o lado cuja normal aponta para baixo
  const side = (p) => (p.ux >= 0 ? 1 : -1);
  const under = [], top = [];
  for (const p of sm) {
    const sd = side(p);
    under.push([p.x - p.uy * p.w * 0.72 * sd, p.y + p.ux * p.w * 0.72 * sd]);
    top.push([p.x + p.uy * p.w * 0.5 * sd, p.y - p.ux * p.w * 0.5 * sd]);
  }
  ctx.strokeStyle = back ? 'rgba(42,52,58,0.7)' : 'rgba(58,69,77,0.9)'; ctx.lineWidth = w * 0.7; poly(ctx, under); ctx.stroke();
  ctx.strokeStyle = back ? 'rgba(70,84,92,0.35)' : 'rgba(92,108,118,0.55)'; ctx.lineWidth = w * 0.28; poly(ctx, under); ctx.stroke();
  // o brilho molhado em cima, em dois pedaços (muque e antebraço / coxa e canela)
  ctx.strokeStyle = back ? 'rgba(143,163,173,0.22)' : 'rgba(170,190,198,0.5)';
  ctx.lineWidth = Math.max(1, w * 0.22);
  const n = top.length, mid = IPU_LIMB_N;
  poly(ctx, top.slice(1, mid - 1)); ctx.stroke();
  poly(ctx, top.slice(mid + 2, n - 2)); ctx.stroke();
  ipuLimbSkin(ctx, sm, w, back);
  ctx.restore();
  // dobras de gordura na junta do meio (do lado de dentro da dobra)
  const j = sm[mid], bend = (pts[1][0] - pts[0][0]) * (pts[2][1] - pts[1][1]) - (pts[1][1] - pts[0][1]) * (pts[2][0] - pts[1][0]);
  const sd = bend >= 0 ? 1 : -1;
  ctx.strokeStyle = back ? 'rgba(5,8,10,0.6)' : 'rgba(5,8,10,0.9)'; ctx.lineWidth = 1.4; ctx.lineCap = 'round';
  for (let i = -1; i <= 1; i += 2) {
    const cx = j.x + j.ux * i * w * 0.32 - j.uy * w * 0.55 * sd, cy = j.y + j.uy * i * w * 0.32 + j.ux * w * 0.55 * sd;
    poly(ctx, [[cx - j.uy * w * 0.45 * sd, cy + j.ux * w * 0.45 * sd], [cx + j.ux * w * 0.12, cy + j.uy * w * 0.12], [cx + j.uy * w * 0.2 * sd, cy - j.ux * w * 0.2 * sd]]); ctx.stroke();
  }
}
// a pele do membro (dentro do recorte): manchas de foca cinza de tamanho variado e as rugas cruzadas no pulso e no
// tornozelo. Posições fixas: não pisca.
const IPU_LIMB_SPOTS = [[0.25, 0.35, 0.34], [0.45, -0.3, 0.24], [0.7, 0.15, 0.3], [1.15, -0.4, 0.22], [1.35, 0.3, 0.28], [1.55, -0.1, 0.2], [0.9, -0.5, 0.18]];
function ipuLimbSkin(ctx, sm, w, back) {
  const at = (u, v) => {
    const i = clamp(Math.round(u / 2 * (sm.length - 1)), 0, sm.length - 1), p = sm[i];
    return [p.x - p.uy * p.w * v, p.y + p.ux * p.w * v, p];
  };
  ctx.fillStyle = back ? 'rgba(40,50,56,0.55)' : 'rgba(52,63,71,0.8)';
  for (const [u, v, r] of IPU_LIMB_SPOTS) { const [x, y, p] = at(u, v); ctx.beginPath(); ctx.ellipse(x, y, w * r * 1.4, w * r, Math.atan2(p.uy, p.ux), 0, TAU); ctx.fill(); }
  // rugas cruzadas na ponta (a pele junta antes da mão ou do pé)
  ctx.strokeStyle = back ? 'rgba(5,8,10,0.5)' : 'rgba(5,8,10,0.85)'; ctx.lineWidth = 1.1; ctx.lineCap = 'round';
  for (const u of [1.8, 1.88, 1.95]) { const [x0, y0] = at(u, -0.75), [x1, y1] = at(u + 0.03, 0.75); poly(ctx, [[x0, y0], [x1, y1]]); ctx.stroke(); }
}
// a mão enorme: uma pá de carne. Quatro dedos compridos, grossos na raiz e finos na ponta, unidos por PELE quase até a
// ponta (a membrana mais clara e translúcida entre os ossos, com a borda em festão); garras curvas de chifre na ponta de
// cada dedo, viradas para baixo. Nada de disco: a palma é o começo dos dedos, larga no pulso.
function ipuHandGeo(e, h, s, open) {
  const [ux, uy] = ipuNorm(e, h), nx = -uy, ny = ux;
  const sp = 0.3 + open * 0.16, W = 9 * s;
  const fingers = [];
  for (let i = 0; i < 4; i++) {
    const k = i - 1.5, a = k * sp, ca = Math.cos(a), sa = Math.sin(a);
    const dx = ux * ca + nx * sa, dy = uy * ca + ny * sa;
    const base = [h[0] + ux * 8 * s + nx * k * W * 0.75, h[1] + uy * 8 * s + ny * k * W * 0.75];
    const L = (20 - Math.abs(k) * 3.5) * s;
    // o dedo dobra um pouco para baixo na ponta (a mão pesada pende)
    const mid = [base[0] + dx * L * 0.55, base[1] + dy * L * 0.55];
    const tip = [base[0] + dx * L + ny * 2.2 * s, base[1] + dy * L - nx * 2.2 * s + 1.5 * s];
    fingers.push({ base, mid, tip, dx, dy, w0: (3.6 - Math.abs(k) * 0.35) * s });
  }
  const wl = [h[0] - nx * W * 1.2 - ux * 3 * s, h[1] - ny * W * 1.2 - uy * 3 * s];
  const wr = [h[0] + nx * W * 1.2 - ux * 3 * s, h[1] + ny * W * 1.2 - uy * 3 * s];
  return { ux, uy, nx, ny, fingers, wl, wr };
}
function ipuHandOutline(ctx, G, s) {
  const f = G.fingers;
  ctx.beginPath();
  ctx.moveTo(G.wl[0], G.wl[1]);
  // borda de fora do dedo de cima, até a ponta
  const o0 = [f[0].mid[0] - G.nx * f[0].w0 * 1.1, f[0].mid[1] - G.ny * f[0].w0 * 1.1];
  ctx.quadraticCurveTo(o0[0], o0[1], f[0].tip[0], f[0].tip[1]);
  // festões de pele entre as pontas (a membrana vai quase até a ponta)
  for (let i = 1; i < 4; i++) {
    const a = f[i - 1], b = f[i];
    const c = [lerp(lerp(a.base[0], b.base[0], 0.5), lerp(a.tip[0], b.tip[0], 0.5), 0.74), lerp(lerp(a.base[1], b.base[1], 0.5), lerp(a.tip[1], b.tip[1], 0.5), 0.74)];
    ctx.quadraticCurveTo(c[0], c[1], b.tip[0], b.tip[1]);
  }
  const o3 = [f[3].mid[0] + G.nx * f[3].w0 * 1.1, f[3].mid[1] + G.ny * f[3].w0 * 1.1];
  ctx.quadraticCurveTo(o3[0], o3[1], G.wr[0], G.wr[1]);
  ctx.closePath();
  void s;
}
function ipuHand(ctx, e, h, s, open, back) {
  const G = ipuHandGeo(e, h, s, open), f = G.fingers;
  // a pá inteira: contorno claro, depois a membrana (cinza molhado translúcido)
  ipuHandOutline(ctx, G, s);
  ctx.strokeStyle = back ? 'rgba(170,220,230,0.38)' : IPU_RIM; ctx.lineWidth = 3.2; ctx.lineJoin = 'round'; ctx.stroke();
  const web = ctx.createLinearGradient(h[0], h[1], h[0] + G.ux * 30 * s, h[1] + G.uy * 30 * s);
  web.addColorStop(0, back ? '#10161a' : IPU_SEAL); web.addColorStop(0.45, back ? '#26323a' : '#3e505a'); web.addColorStop(1, back ? 'rgba(52,72,82,0.85)' : 'rgba(96,132,146,0.82)');
  ctx.fillStyle = web; ctx.fill();
  ctx.save(); ipuHandOutline(ctx, G, s); ctx.clip();
  // veias da membrana: riscos finos do meio de cada vão até a borda
  ctx.strokeStyle = back ? 'rgba(5,8,10,0.35)' : 'rgba(5,8,10,0.45)'; ctx.lineWidth = 0.8;
  for (let i = 1; i < 4; i++) {
    const a = f[i - 1], b = f[i];
    const m0 = [lerp(a.base[0], b.base[0], 0.5), lerp(a.base[1], b.base[1], 0.5)], m1 = [lerp(a.tip[0], b.tip[0], 0.5), lerp(a.tip[1], b.tip[1], 0.5)];
    poly(ctx, [m0, [lerp(m0[0], m1[0], 0.7), lerp(m0[1], m1[1], 0.7)]]); ctx.stroke();
  }
  // os ossos dos dedos: carne preta grossa por cima da pele, afinando
  ctx.lineCap = 'round';
  for (const d of f) {
    ctx.strokeStyle = back ? '#0a0e11' : IPU_SEAL;
    ctx.lineWidth = d.w0 * 2; poly(ctx, [d.base, d.mid]); ctx.stroke();
    ctx.lineWidth = d.w0 * 1.3; poly(ctx, [d.mid, d.tip]); ctx.stroke();
    // nó do dedo e o brilho molhado em cima
    ctx.strokeStyle = back ? 'rgba(143,163,173,0.18)' : 'rgba(170,190,198,0.45)'; ctx.lineWidth = Math.max(0.8, d.w0 * 0.45);
    poly(ctx, [[d.base[0] - G.nx * d.w0 * 0.4, d.base[1] - G.ny * d.w0 * 0.4], [d.mid[0] - G.nx * d.w0 * 0.35, d.mid[1] - G.ny * d.w0 * 0.35]]); ctx.stroke();
  }
  // o dorso da mão: a base dos dedos funde no pulso, com dois vincos
  ctx.fillStyle = back ? '#0a0e11' : IPU_SEAL;
  ctx.beginPath(); ctx.ellipse(h[0] + G.ux * 6 * s, h[1] + G.uy * 6 * s, 10 * s, 8.5 * s, Math.atan2(G.uy, G.ux), 0, TAU); ctx.fill();
  ctx.strokeStyle = 'rgba(58,69,77,0.9)'; ctx.lineWidth = 1;
  for (const k of [-0.5, 0.5]) { const c = [h[0] + G.ux * 10 * s + G.nx * k * 6 * s, h[1] + G.uy * 10 * s + G.ny * k * 6 * s]; poly(ctx, [[c[0] - G.ux * 3 * s, c[1] - G.uy * 3 * s], [c[0] + G.ux * 3 * s, c[1] + G.uy * 3 * s]]); ctx.stroke(); }
  ctx.restore();
  // garras: ganchos curvos de chifre, saindo da ponta e virando para baixo
  for (const d of f) {
    const t = d.tip, L = 5.5 * s, cx = t[0] + d.dx * L * 0.6, cy = t[1] + d.dy * L * 0.6;
    const end = [t[0] + d.dx * L + G.ny * 0 + 0, t[1] + d.dy * L + 3.2 * s];
    ctx.beginPath();
    ctx.moveTo(t[0] - G.nx * d.w0 * 0.55, t[1] - G.ny * d.w0 * 0.55);
    ctx.quadraticCurveTo(cx - G.nx * 1.5 * s, cy - G.ny * 1.5 * s - 1.5 * s, end[0], end[1]);
    ctx.quadraticCurveTo(cx + G.nx * 0.6 * s, cy + G.ny * 0.6 * s, t[0] + G.nx * d.w0 * 0.55, t[1] + G.ny * d.w0 * 0.55);
    ctx.closePath();
    ctx.fillStyle = back ? '#6f6a5c' : '#a39c86'; ctx.fill();
    ctx.strokeStyle = IPU_INK; ctx.lineWidth = 0.9; ctx.stroke();
  }
}
// a mão do abraço: fechada nas costas do rival, os dedos descendo e voltando em direção a ele (não a palma aberta)
// (os dedos descem e voltam em direção à espinha do rival; pequena, para não cobrir o tronco dele)
function ipuHugHand(ctx, h, s, f, back) {
  const e = [h[0] + f * 10 * s, h[1] - 17 * s];
  ipuHand(ctx, e, h, s * (back ? 0.78 : 0.82), 0, back);
}
// Onde as mãos fecham no Abraço: nas costas do rival, medidas no esqueleto dele neste quadro (cada corpo tem um tamanho
// e uma inclinação). A da frente na cintura, a de trás no alto das costas, as duas um pouco para fora da linha das
// costas. Sem o esqueleto do rival, fica a pose (`S.hF`, `S.hB`).
function ipuHugFoeS(slot) {
  const v = typeof G !== 'undefined' && G && G.views ? G.views[1 - slot] : null;
  return v && v.S && v.S.hip && v.S.neck ? v.S : null;
}
function ipuHugGrip(S, O, k, out) {
  const f = Math.sign(S.face) || 1, rs = (O.R && O.R.s) || 1;
  return [lerp(O.hip[0], O.neck[0], k) + f * out * rs, lerp(O.hip[1], O.neck[1], k)];
}
// o braço em dois ossos até a mão, com o cotovelo para baixo (o comprimento é o do esqueleto deste quadro). O braço de
// carne mole estica (até 35%) para ficar sempre dobrado: o braço reto em diagonal cobria o tronco do rival; dobrado, o
// antebraço passa na horizontal pela cintura dele e o cotovelo fica junto da barriga do Ipupiara.
const IPU_HUG_STRETCH = 1.35, IPU_HUG_BEND = 0.78;
function ipuHugIK(sh, el, h, T) {
  let L1 = Math.hypot(el[0] - sh[0], el[1] - sh[1]), L2 = Math.hypot(h[0] - el[0], h[1] - el[1]);
  const [ux, uy, d0] = ipuNorm(sh, T);
  const k = clamp(d0 / (IPU_HUG_BEND * (L1 + L2)), 1, IPU_HUG_STRETCH); L1 *= k; L2 *= k;
  const d = clamp(d0, Math.abs(L1 - L2) + 1, L1 + L2 - 0.5);
  const a = (L1 * L1 - L2 * L2 + d * d) / (2 * d), hh = Math.sqrt(Math.max(0, L1 * L1 - a * a));
  const m = [sh[0] + ux * a, sh[1] + uy * a];
  const e1 = [m[0] - uy * hh, m[1] + ux * hh], e2 = [m[0] + uy * hh, m[1] - ux * hh];
  return { e: e1[1] > e2[1] ? e1 : e2, h: [sh[0] + ux * d, sh[1] + uy * d] };
}
function ipuHugArmPts(S, slot, front) {
  const O = ipuHugFoeS(slot), sh = S.sh, el = front ? S.eF : S.eB, h = front ? S.hF : S.hB;
  if (!O) return { e: el, h };
  return ipuHugIK(sh, el, h, front ? ipuHugGrip(S, O, 0.3, 19) : ipuHugGrip(S, O, 0.74, 32));
}
// o braço da frente no Abraço, desenhado por cima do rival: passa na frente da cintura dele e a mão fecha nas costas
function ipuHugFrontArm(ctx, S, slot) {
  const s = S.R.s, lw = S.R.lw * 0.5, f = Math.sign(S.face) || 1, heat = clamp(S.P[PX.glow], 0, 1);
  const A = ipuHugArmPts(S, slot, true);
  ctx.save(); ctx.globalAlpha = S.P[PX.vis];
  ipuChain(ctx, [S.sh, A.e, A.h], lw * 1.05, IPU_ARM_PROF, false);
  ipuHugHand(ctx, A.h, s, f, false);
  // o aperto: o muque estufa e a água espremida brilha no braço
  if (heat > 0.3) ipuGlow(ctx, A.e, 22 + heat * 12, heat * 0.4, IPU_WATER_RGB);
  ctx.restore();
}
// pé de nadadeira: chato, largo, três dedos marcados
function ipuFlipper(ctx, k, f0, s, fdir, back) {
  const up = f0[1] < -4 ? Math.atan2(f0[1] - k[1], f0[0] - k[0]) - fdir * Math.PI / 2 : 0;
  ctx.save();
  ctx.translate(f0[0], Math.min(f0[1], -1)); ctx.rotate(up); ctx.scale(fdir * s, s);
  ipuFill(ctx, [[-8, -12], [-11, -2], [-4, 1], [26, 2], [30, -3], [22, -9], [8, -13]], back ? '#141b20' : '#1d262c', IPU_RIM, 1.5);
  ctx.strokeStyle = 'rgba(143,163,173,0.6)'; ctx.lineWidth = 1;
  for (const x of [10, 17, 24]) { poly(ctx, [[x - 9, -9], [x, -1]]); ctx.stroke(); }
  ctx.restore();
}

// ---------- o barril ----------
// contorno do tronco: costas quase retas, barriga estufada na frente (a mola do papo empurra a barriga)
function ipuTorsoPts(S, Q, ex) {
  const s = S.R.s, B = ex ? ex.belly : null, bx = B ? B.ox : 0, by = B ? B.oy : 0;
  const prof = [[-0.1, 21, 22], [0.12, 29, 25], [0.36, 35, 26], [0.6, 31, 25], [0.82, 25, 23], [1.0, 19, 20], [1.1, 10, 14]];
  const front = [], back = [];
  const swell = ex ? ex.breath * 0.16 + ex.gulp * 0.05 : 0;
  for (const [a, fw, bw] of prof) {
    const k = Math.sin(clamp(a, 0, 1) * Math.PI) * 0.8;
    const pf = ipuAt(S, Q, a, fw * s * (1 + swell * Math.sin(clamp(a, 0, 1) * Math.PI))), pb = ipuAt(S, Q, a, -bw * s);
    front.push([pf[0] + bx * k, pf[1] + by * k]); back.push(pb);
  }
  return front.concat(back.reverse());
}
function ipuTorso(ctx, S, Q, ex, heat) {
  const s = S.R.s, pts = ipuTorsoPts(S, Q, ex);
  // corpo inteiro: preto-foca com o contorno claro
  ipuSmooth(ctx, pts); ctx.fillStyle = IPU_SEAL; ctx.fill();
  ctx.strokeStyle = IPU_RIM; ctx.lineWidth = 2.2; ctx.stroke();
  ctx.strokeStyle = 'rgba(5,8,10,0.8)'; ctx.lineWidth = 1; ctx.stroke();
  // a barriga: cinza molhado, oval na frente
  const B = ex ? ex.belly : { ox: 0, oy: 0 };
  const bc = ipuAt(S, Q, 0.36, 15 * s), ang = Math.atan2(Q.uy, Q.ux);
  ctx.save();
  ipuSmooth(ctx, pts); ctx.clip();
  ctx.beginPath(); ctx.ellipse(bc[0] + B.ox * 0.8, bc[1] + B.oy * 0.8, 36 * s, 21 * s * Q.fa, ang, 0, TAU);
  const g = ctx.createLinearGradient(bc[0] - Q.nx * 30 * s, bc[1] - Q.ny * 30 * s, bc[0] + Q.nx * 24 * s, bc[1] + Q.ny * 24 * s);
  g.addColorStop(0, 'rgba(58,69,77,0)'); g.addColorStop(0.45, 'rgba(66,79,88,0.95)'); g.addColorStop(1, 'rgba(92,108,118,1)');
  ctx.fillStyle = g; ctx.fill();
  // dobras do papo: três arcos rasos
  ctx.strokeStyle = 'rgba(5,8,10,0.55)'; ctx.lineWidth = 1.3;
  for (let i = 0; i < 3; i++) {
    const c = ipuAt(S, Q, 0.62 + i * 0.1, 10 * s);
    ctx.beginPath(); ctx.ellipse(c[0] + B.ox * 0.5, c[1] + B.oy * 0.5, 13 * s, 5 * s, ang + Math.PI / 2, -0.9 * Q.f, 0.9 * Q.f, Q.f < 0); ctx.stroke();
  }
  // reflexos molhados que escorrem pelas costas (andam devagar para baixo)
  const t = ex ? ex.t : 0;
  ctx.strokeStyle = 'rgba(143,163,173,0.55)'; ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    const a0 = 0.88 - ((t * 0.004 + i * 0.31) % 0.8);
    const p0 = ipuAt(S, Q, a0, -(17 - i * 2) * s), p1 = ipuAt(S, Q, a0 - 0.14, -(15 - i * 2) * s);
    ctx.lineWidth = (2.6 - i * 0.5) * s; poly(ctx, [p0, p1]); ctx.stroke();
  }
  ctx.restore();
  // a faixa de luz no dorso: um fio claro da nuca à cintura, que acende com o golpe
  const band = [];
  for (let i = 0; i <= 8; i++) band.push(ipuAt(S, Q, 0.06 + i * 0.11, -(21 - Math.sin(i / 8 * Math.PI) * 2) * s));
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.globalCompositeOperation = 'lighter';
  ctx.strokeStyle = `rgba(${IPU_GLOW_RGB},${0.22 + heat * 0.35})`; ctx.lineWidth = (7 + heat * 6) * s; poly(ctx, band); ctx.stroke();
  ctx.restore();
  ctx.strokeStyle = `rgba(212,241,247,${0.75 + heat * 0.25})`; ctx.lineWidth = 2.2 * s; ctx.lineCap = 'round'; poly(ctx, band); ctx.stroke();
}
// cracas no ombro: uma crosta. Cada craca é um vulcãozinho de placas calcárias (o cone visto de lado, as placas
// marcadas por sulcos, a boca no alto com as duas plaquinhas fechadas num risco), apontando para fora do corpo e meio
// encavaladas umas nas outras; em volta, a pele áspera e esbranquiçada de onde elas brotam, com as menores de filhote.
const IPU_BARN = [[0.86, -15, 4.8, 0.2], [0.78, -19, 4, -0.15], [0.93, -9, 3.6, 0.35], [0.7, -21, 3.2, -0.3], [0.97, -17, 2.8, 0.1], [0.82, -7, 2.6, 0.5], [0.64, -22, 2.2, -0.45], [0.9, -21, 2, 0]];
const IPU_BARN_SPECK = (() => { const rr = rng(57), out = []; for (let i = 0; i < 26; i++) out.push([0.6 + rr() * 0.42, -(3 + rr() * 22), 0.5 + rr() * 1.1]); return out; })();
function ipuBarnacle(ctx, p, R, ox, oy, tilt) {
  // eixo do cone: para fora do corpo, com um giro próprio
  const ca = Math.cos(tilt), sa = Math.sin(tilt);
  const ax = ox * ca - oy * sa, ay = ox * sa + oy * ca, px = -ay, py = ax;
  const H = R * 1.05, top = [p[0] + ax * H, p[1] + ay * H];
  const b0 = [p[0] - px * R, p[1] - py * R], b1 = [p[0] + px * R, p[1] + py * R];
  const t0 = [top[0] - px * R * 0.48, top[1] - py * R * 0.48], t1 = [top[0] + px * R * 0.48, top[1] + py * R * 0.48];
  // o cone (a sombra do lado de baixo, o claro em cima)
  const g = ctx.createLinearGradient(b0[0], b0[1], b1[0], b1[1]);
  g.addColorStop(0, IPU_SHELL_HI); g.addColorStop(0.55, IPU_SHELL); g.addColorStop(1, IPU_SHELL_SH);
  ctx.beginPath(); ctx.moveTo(b0[0], b0[1]);
  ctx.quadraticCurveTo(p[0] - px * R * 0.9 + ax * H * 0.5, p[1] - py * R * 0.9 + ay * H * 0.5, t0[0], t0[1]);
  ctx.lineTo(t1[0], t1[1]);
  ctx.quadraticCurveTo(p[0] + px * R * 0.9 + ax * H * 0.5, p[1] + py * R * 0.9 + ay * H * 0.5, b1[0], b1[1]);
  ctx.closePath();
  ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = 'rgba(42,38,32,0.95)'; ctx.lineWidth = 0.9; ctx.stroke();
  // sulcos entre as placas (do pé até a boca)
  if (R > 2.2) {
    ctx.strokeStyle = 'rgba(90,84,70,0.8)'; ctx.lineWidth = 0.7;
    for (const k of [-0.45, 0, 0.45]) poly(ctx, [[p[0] + px * R * k * 1.6, p[1] + py * R * k * 1.6], [top[0] + px * R * k * 0.7, top[1] + py * R * k * 0.7]]), ctx.stroke();
  }
  // a boca: abertura em losango com as duas plaquinhas fechadas (um risco claro no meio, nunca um olho)
  ctx.beginPath(); ctx.ellipse(top[0], top[1], R * 0.5, R * 0.2, Math.atan2(py, px), 0, TAU);
  ctx.fillStyle = '#4a4336'; ctx.fill(); ctx.strokeStyle = 'rgba(42,38,32,0.9)'; ctx.lineWidth = 0.6; ctx.stroke();
  ctx.strokeStyle = 'rgba(236,230,211,0.85)'; ctx.lineWidth = 0.7;
  poly(ctx, [[top[0] - px * R * 0.36, top[1] - py * R * 0.36], [top[0] + px * R * 0.36, top[1] + py * R * 0.36]]); ctx.stroke();
}
function ipuBarnacles(ctx, S, Q) {
  const s = S.R.s;
  // a pele áspera da crosta: manchas esbranquiçadas e pontinhos de calcário
  for (const [a, b, r] of IPU_BARN_SPECK) {
    const p = ipuAt(S, Q, a, b * s);
    ctx.fillStyle = 'rgba(185,179,161,0.42)'; circle(ctx, p[0], p[1], r * s); ctx.fill();
  }
  // as cracas, das de trás para as da frente (as maiores por cima)
  const out = [-Q.nx, -Q.ny];
  const order = IPU_BARN.slice().sort((x, y) => x[2] - y[2]);
  for (const [a, b, r, tilt] of order) ipuBarnacle(ctx, ipuAt(S, Q, a, b * s), r * s, out[0], out[1], tilt);
}
// ---------- o papo, as manchas e os brilhos molhados ----------
// o papo debaixo do focinho: uma bolsa de pele que balança com a mola da barriga e ENCHE quando ele inspira ou cospe
function ipuPouch(ctx, S, Q, ex, heat) {
  const s = S.R.s, B = ex ? ex.belly : { ox: 0, oy: 0 }, gulp = ex ? ex.gulp : 0, fill = clamp(Math.max(heat * 1.1, gulp), 0, 1);
  const c = ipuAt(S, Q, 1.0 - gulp * 0.06, (13 + gulp * 6) * s), r = (11 + fill * 5 + gulp * 9) * s;
  const p = [c[0] + B.ox * 0.35, c[1] + B.oy * 0.35 + r * 0.25];
  ctx.fillStyle = IPU_RIM; ctx.beginPath(); ctx.ellipse(p[0], p[1], r * 1.05 + 1.6, r * 0.82 + 1.6, 0, 0, TAU); ctx.fill();
  const g = ctx.createRadialGradient(p[0] - r * 0.3, p[1] - r * 0.3, r * 0.1, p[0], p[1], r);
  g.addColorStop(0, fill > 0.3 ? '#6b7e88' : '#4a5961'); g.addColorStop(1, IPU_WET);
  ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(p[0], p[1], r * 1.05, r * 0.82, 0, 0, TAU); ctx.fill();
  // as rugas do papo (somem quando ele enche)
  ctx.strokeStyle = `rgba(5,8,10,${0.5 * (1 - fill)})`; ctx.lineWidth = 1;
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(p[0], p[1] - r * 0.6 + i * r * 0.4, r * 0.7, 0.35 * Math.PI, 0.65 * Math.PI); ctx.stroke(); }
  ctx.fillStyle = 'rgba(212,241,247,0.5)'; circle(ctx, p[0] - r * 0.35, p[1] - r * 0.3, 1.8 * s); ctx.fill();
  // cheio d'água: a pele esticada fica lisa e brilhante, com a água escura aparecendo por dentro
  if (gulp > 0.15) {
    ctx.save(); ctx.globalAlpha *= gulp;
    ctx.fillStyle = 'rgba(47,111,134,0.55)'; ctx.beginPath(); ctx.ellipse(p[0] + r * 0.1, p[1] + r * 0.15, r * 0.7, r * 0.5, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(238,249,251,0.9)'; ctx.lineWidth = 1.6 * s; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(p[0], p[1], r * 0.8, Math.PI * 1.1, Math.PI * 1.45); ctx.stroke();
    ctx.restore();
  }
}
// manchas de foca nas costas (pontos cinza de tamanho variado, sorteio fixo) e brilhos d'água que piscam pelo corpo
const IPU_SPOTS = (() => { const rr = rng(83), out = []; for (let i = 0; i < 9; i++) out.push([0.15 + rr() * 0.75, -(8 + rr() * 14), 1.4 + rr() * 2.4]); return out; })();
function ipuSpots(ctx, S, Q, ex) {
  const s = S.R.s, t = ex ? ex.t : 0;
  ctx.fillStyle = 'rgba(58,69,77,0.85)';
  for (const [a, b, r] of IPU_SPOTS) { const p = ipuAt(S, Q, a, b * s); ctx.beginPath(); ctx.ellipse(p[0], p[1], r * s * 1.3, r * s, 0.4, 0, TAU); ctx.fill(); }
  for (let i = 0; i < 4; i++) {
    const k = (t * 0.03 + i * 0.27) % 1, tw = Math.sin(k * Math.PI);
    if (tw < 0.4) continue;
    const p = ipuAt(S, Q, 0.2 + ((i * 0.37) % 0.7), (i % 2 ? -18 : 20) * s);
    ctx.fillStyle = `rgba(255,255,255,${(tw - 0.4) * 1.4})`;
    ctx.beginPath(); ctx.moveTo(p[0], p[1] - 3.5 * s); ctx.lineTo(p[0] + 1, p[1]); ctx.lineTo(p[0], p[1] + 3.5 * s); ctx.lineTo(p[0] - 1, p[1]); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(p[0] - 3.5 * s, p[1]); ctx.lineTo(p[0], p[1] + 1); ctx.lineTo(p[0] + 3.5 * s, p[1]); ctx.lineTo(p[0], p[1] - 1); ctx.closePath(); ctx.fill();
  }
}

// ---------- a cabeça de foca ----------
function ipuHead(ctx, S, Q, ex, heat) {
  const s = S.R.s, hr = S.R.hr, c = ipuHeadC(S), f = Q.f;
  const [hx, hy] = ipuNorm(S.neck, S.head), ang = Math.atan2(hy, hx) + Math.PI / 2;
  // para a frente do rosto e para baixo do rosto, girando com a cabeça
  const fx = Math.cos(ang) * f, fy = Math.sin(ang) * f, dx = -fy * f, dy = fx * f;
  const fa = Q.fa;
  // cabeça de foca: um ovo deitado para a frente, a testa baixa descendo direto no focinho (sem pescoço: o peito
  // continua até a nuca)
  const skull = [c[0] + fx * hr * 0.06, c[1] + fy * hr * 0.06];
  const muz = [c[0] + fx * hr * 0.88 * fa + dx * hr * 0.3, c[1] + fy * hr * 0.88 * fa + dy * hr * 0.3];
  const nape = ipuAt(S, Q, 0.9, -17 * s), chin = ipuAt(S, Q, 0.95, 17 * s);
  const outline = () => {
    ctx.beginPath(); ctx.ellipse(skull[0], skull[1], hr * 1.14, hr * 0.93, ang, 0, TAU);
    ctx.moveTo(muz[0] + hr * 0.7, muz[1]); ctx.ellipse(muz[0], muz[1], hr * 0.7 * fa + hr * 0.18, hr * 0.48, ang, 0, TAU);
  };
  // o contorno claro de tudo (cabeça e o pescoço grosso que some no peito), depois a pele por cima, sem costura
  ctx.fillStyle = IPU_RIM; ctx.save(); ctx.translate(0, 0);
  ctx.beginPath(); ctx.ellipse(skull[0], skull[1], hr * 1.14 + 2, hr * 0.93 + 2, ang, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.ellipse(muz[0], muz[1], hr * 0.7 * fa + hr * 0.18 + 2, hr * 0.48 + 2, ang, 0, TAU); ctx.fill();
  ctx.restore();
  ctx.fillStyle = IPU_SEAL;
  poly(ctx, [nape, [skull[0] - fx * hr * 0.6, skull[1] - fy * hr * 0.6], [muz[0] + dx * hr * 0.3, muz[1] + dy * hr * 0.3], chin]); ctx.closePath(); ctx.fill();
  outline(); ctx.fill();
  // brilho molhado no alto da cabeça e no focinho
  ctx.fillStyle = 'rgba(143,163,173,0.6)';
  ctx.beginPath(); ctx.ellipse(skull[0] - dx * hr * 0.5, skull[1] - dy * hr * 0.5, hr * 0.48, hr * 0.13, ang, 0, TAU); ctx.fill();
  ctx.fillStyle = 'rgba(143,163,173,0.45)';
  ctx.beginPath(); ctx.ellipse(muz[0] - dx * hr * 0.28 + fx * hr * 0.2, muz[1] - dy * hr * 0.28 + fy * hr * 0.2, hr * 0.3, hr * 0.08, ang, 0, TAU); ctx.fill();
  // boca: um risco escuro embaixo do focinho; aberta quando cospe ou inspira (glow)
  const mo = [muz[0] + dx * hr * 0.32, muz[1] + dy * hr * 0.32], open = clamp(heat - 0.3, 0, 0.7);
  ctx.strokeStyle = IPU_INK; ctx.lineWidth = 1.8; ctx.lineCap = 'round';
  poly(ctx, [[mo[0] - fx * hr * 0.6, mo[1] - fy * hr * 0.6], [mo[0] + fx * hr * 0.45, mo[1] + fy * hr * 0.45 + open * 4]]); ctx.stroke();
  if (open > 0.1) {
    ctx.fillStyle = '#1a0d10';
    ctx.beginPath(); ctx.ellipse(mo[0], mo[1] + dy * open * 5, hr * 0.3, hr * open * 0.35, ang, 0, TAU); ctx.fill();
  }
  // narinas na ponta do focinho
  const tip = [muz[0] + fx * hr * 0.7, muz[1] + fy * hr * 0.7];
  ctx.fillStyle = IPU_INK;
  ctx.beginPath(); ctx.ellipse(tip[0] - dx * hr * 0.12, tip[1] - dy * hr * 0.12, 2.6 * s, 1.5 * s, ang + 0.6 * f, 0, TAU); ctx.fill();
  // almofada dos bigodes: a bochecha inchada do focinho, cinza molhado, com os furinhos de onde saem os fios
  const pad = [tip[0] - fx * hr * 0.34 + dx * hr * 0.08, tip[1] - fy * hr * 0.34 + dy * hr * 0.08];
  ctx.fillStyle = '#26323a';
  ctx.beginPath(); ctx.ellipse(pad[0], pad[1], hr * 0.36, hr * 0.26, ang, 0, TAU); ctx.fill();
  ctx.fillStyle = 'rgba(143,163,173,0.4)';
  ctx.beginPath(); ctx.ellipse(pad[0] - dx * hr * 0.1, pad[1] - dy * hr * 0.1, hr * 0.24, hr * 0.08, ang, 0, TAU); ctx.fill();
  ctx.fillStyle = IPU_INK;
  for (let i = 0; i < 7; i++) {
    const u = (i % 4) / 3 - 0.5, v = i < 4 ? -0.05 : 0.12;
    circle(ctx, pad[0] + fx * hr * u * 0.42 + dx * hr * v, pad[1] + fy * hr * u * 0.42 + dy * hr * v, 0.9 * s); ctx.fill();
  }
  // a testa pesada sobre o olho: uma dobra escura com o brilho molhado em cima (dá o olhar parado de foca)
  const brow = [c[0] + fx * hr * 0.42 * fa - dx * hr * 0.52, c[1] + fy * hr * 0.42 * fa - dy * hr * 0.52];
  ctx.strokeStyle = 'rgba(58,69,77,0.95)'; ctx.lineWidth = 4 * s; ctx.lineCap = 'round';
  poly(ctx, [[brow[0] - fx * hr * 0.42, brow[1] - fy * hr * 0.42 + dy * 2], brow, [brow[0] + fx * hr * 0.34 + dx * hr * 0.1, brow[1] + fy * hr * 0.34 + dy * hr * 0.1]]); ctx.stroke();
  ctx.strokeStyle = 'rgba(170,190,198,0.6)'; ctx.lineWidth = 1.4 * s;
  poly(ctx, [[brow[0] - fx * hr * 0.36 - dx * 2, brow[1] - fy * hr * 0.36 - dy * 2], [brow[0] - dx * 2.5, brow[1] - dy * 2.5]]); ctx.stroke();
  // olhos: claros, redondos e grandes (o de lá aparece só de frente)
  const eye = (k, r, far) => {
    const e = [c[0] + fx * hr * k * fa - dx * hr * 0.24, c[1] + fy * hr * k * fa - dy * hr * 0.24];
    if (heat > 0.5) ipuGlow(ctx, e, r * 4, (heat - 0.4) * 1.2, '233,243,240');
    ctx.fillStyle = far ? '#c9d6d3' : IPU_EYE; circle(ctx, e[0], e[1], r); ctx.fill();
    ctx.strokeStyle = IPU_INK; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.fillStyle = '#1a2a30'; circle(ctx, e[0] + fx * r * 0.3, e[1] + fy * r * 0.3 + 0.5, r * 0.46); ctx.fill();
    ctx.fillStyle = '#ffffff'; circle(ctx, e[0] - dx * r * 0.35 + fx * r * 0.1, e[1] - dy * r * 0.35 + fy * r * 0.1, r * 0.22); ctx.fill();
  };
  if (fa < 0.9) eye(0.05, hr * 0.26, true);
  eye(0.42, hr * 0.33, false);
  // bigodes: seis fios longos e duros saindo do focinho
  if (ex) {
    ctx.lineCap = 'round';
    for (const w of ex.whiskers) {
      const base = [tip[0] - fx * hr * 0.3 + dx * hr * (w.up > 0 ? 0.12 : -0.06), tip[1] - fy * hr * 0.3 + dy * hr * (w.up > 0 ? 0.12 : -0.06)];
      const a = Math.atan2(fy, fx) + w.a * DEG * f, L = w.len * s;
      const mid = [base[0] + Math.cos(a) * L * 0.5, base[1] + Math.sin(a) * L * 0.5 + 2];
      const end = [base[0] + Math.cos(a) * L, base[1] + Math.sin(a) * L + 5];
      ctx.strokeStyle = 'rgba(5,8,10,0.7)'; ctx.lineWidth = 2.4; poly(ctx, [base, mid, end]); ctx.stroke();
      ctx.strokeStyle = 'rgba(233,243,240,0.92)'; ctx.lineWidth = 1.1; poly(ctx, [base, mid, end]); ctx.stroke();
    }
  }
}

// ---------- a crina de água e as gotas ----------
function ipuMane(ctx, ex, s, vis) {
  if (!ex) return;
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.globalAlpha = vis;
  for (let r = 0; r < ex.mane.length; r++) {
    const R = ex.mane[r];
    if (!R.ready) continue;
    const P = catmullPts(R.pts, 3), n = P.length;
    // fita de água: larga na raiz, fina na ponta, translúcida, com a borda escura fina e o brilho que corre no meio
    const L = [], Rr = [];
    for (let i = 0; i < n; i++) {
      const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)], k = i / (n - 1);
      const w = (6.5 - 5 * k + Math.sin(ex.t * 0.12 + i * 0.6 + r) * 0.7) * s * (1 - r * 0.04);
      const [ux, uy] = ipuNorm(a, b);
      L.push([P[i][0] - uy * w, P[i][1] + ux * w]); Rr.push([P[i][0] + uy * w, P[i][1] - ux * w]);
    }
    const shape = L.concat(Rr.reverse());
    const g = ctx.createLinearGradient(P[0][0], P[0][1], P[n - 1][0], P[n - 1][1]);
    g.addColorStop(0, 'rgba(127,196,214,0.78)'); g.addColorStop(0.7, 'rgba(127,196,214,0.6)'); g.addColorStop(1, 'rgba(212,241,247,0.7)');
    poly(ctx, shape); ctx.closePath(); ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = 'rgba(5,8,10,0.45)'; ctx.lineWidth = 1; ctx.stroke();
    ctx.strokeStyle = 'rgba(238,249,251,0.9)'; ctx.lineWidth = 1.3 * s;
    poly(ctx, P.slice(1, Math.ceil(n * 0.75))); ctx.stroke();
    void Rr;
    // a gota pendurada na ponta, prestes a cair
    const tip = P[n - 1], swell = 2 + ((ex.t * 0.05 + r * 0.37) % 1) * 2.2;
    ipuDropShape(ctx, tip[0], tip[1] + swell * s * 0.6, swell * s, 1);
  }
  for (const d of ex.drops) {
    if (d.land > 0) {
      ctx.globalAlpha = vis * clamp(d.life, 0, 1) * 0.8;
      ctx.strokeStyle = IPU_WATER_HI; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.ellipse(d.x, -1, 3 + d.land * 18, 1 + d.land * 3, 0, 0, TAU); ctx.stroke();
      continue;
    }
    ctx.globalAlpha = vis;
    ipuDropShape(ctx, d.x, d.y, d.r * s, clamp(d.vy / 600, 0.6, 1.8));
  }
  ctx.restore();
}
// gota: redonda embaixo, afinando para cima (esticada pela queda)
function ipuDropShape(ctx, x, y, r, stretch) {
  ctx.beginPath();
  ctx.moveTo(x, y - r * 1.6 * stretch);
  ctx.quadraticCurveTo(x + r, y - r * 0.3, x + r * 0.95, y + r * 0.2);
  ctx.arc(x, y + r * 0.2, r * 0.95, 0, Math.PI);
  ctx.quadraticCurveTo(x - r, y - r * 0.3, x, y - r * 1.6 * stretch);
  ctx.fillStyle = `rgba(${IPU_WATER_RGB},0.9)`; ctx.fill();
  ctx.strokeStyle = 'rgba(5,8,10,0.5)'; ctx.lineWidth = 0.8; ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.85)'; circle(ctx, x - r * 0.35, y - r * 0.05, r * 0.28); ctx.fill();
}

// ---------- a rede de pesca no ombro ----------
// um pedaço de rede velha enroscado no ombro e caído pelas costas: malha em losango de corda clara com os NÓS marcados,
// a corda grossa de cima presa no ombro, uma boia de cortiça laranja-desbotada na ponta e um fio de alga pendurado
function ipuNet(ctx, view, s) {
  const cl = (view.cloths || []).find(c => c.cfg.type === 'strip');
  if (!cl || !cl.ready) return;
  const at = (c, r) => { const i = cl.idx(c, r); return [cl.x[i], cl.y[i]]; };
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const lines = [];
  for (let r = 0; r + 1 < cl.rows; r++) for (let c = 0; c < cl.cols; c++) {
    if (c + 1 < cl.cols) lines.push([at(c, r), at(c + 1, r + 1)]);
    if (c > 0) lines.push([at(c, r), at(c - 1, r + 1)]);
  }
  // corda: risco escuro por baixo (sombra no corpo preto) e a fibra clara por cima
  ctx.strokeStyle = 'rgba(5,8,10,0.7)'; ctx.lineWidth = 3.2 * s;
  for (const L of lines) { poly(ctx, L); ctx.stroke(); }
  ctx.strokeStyle = '#c7b98e'; ctx.lineWidth = 1.5 * s;
  for (const L of lines) { poly(ctx, L); ctx.stroke(); }
  // os nós da malha
  ctx.fillStyle = '#e4d6a8';
  for (let r = 1; r < cl.rows; r++) for (let c = 0; c < cl.cols; c++) { const p = at(c, r); circle(ctx, p[0], p[1], 1.5 * s); ctx.fill(); }
  // a corda grossa de cima, torcida
  const top = []; for (let c = 0; c < cl.cols; c++) top.push(at(c, 0));
  ctx.strokeStyle = IPU_INK; ctx.lineWidth = 5 * s; poly(ctx, top); ctx.stroke();
  ctx.strokeStyle = '#9c8f6c'; ctx.lineWidth = 3.4 * s; poly(ctx, top); ctx.stroke();
  ctx.strokeStyle = 'rgba(236,230,211,0.7)'; ctx.lineWidth = 0.9;
  for (let c = 0; c + 1 < cl.cols; c++) { const a = top[c], b = top[c + 1]; for (let k = 0.2; k < 1; k += 0.3) { const m = [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]; poly(ctx, [[m[0] - 1.5 * s, m[1] - 1.5 * s], [m[0] + 1.5 * s, m[1] + 1.5 * s]]); ctx.stroke(); } }
  // fio de alga caindo de um nó
  const g0 = at(1, cl.rows - 1);
  ctx.strokeStyle = '#3f6a3a'; ctx.lineWidth = 2.2 * s;
  ctx.beginPath(); ctx.moveTo(g0[0], g0[1]); ctx.quadraticCurveTo(g0[0] + 4 * s, g0[1] + 9 * s, g0[0] - 1 * s, g0[1] + 17 * s); ctx.stroke();
  // a boia de cortiça na ponta
  const b = at(cl.cols - 1, cl.rows - 1);
  ctx.fillStyle = '#c97a45'; ctx.strokeStyle = IPU_INK; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.ellipse(b[0], b[1] + 5 * s, 6.5 * s, 4.6 * s, 0.3, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#efe2c2'; ctx.lineWidth = 1.6 * s;
  ctx.beginPath(); ctx.ellipse(b[0], b[1] + 5 * s, 2.2 * s, 4.4 * s, 0.3, 0, TAU); ctx.stroke();
  ctx.restore();
}

// ---------- HUD: a barra de Ar do rival, debaixo da vida dele ----------
function ipuAirColor(F) {
  if (F.ipuDrownP) return '#ff6a6a';
  if (F.ipuAir <= IPU_LOW) return '#ffb36a';
  return F.ipuBubDeep ? '#3fa0c4' : IPU_WATER;
}
function ipuHudRect(B) {
  const D = typeof Display !== 'undefined' && Display.view ? Display.view : null;
  const K = B.K, j = 1 - B.side;
  if (!D) return { x: B.x, y: B.y + B.h + 14 * K, w: B.w * 0.6, h: 10 * K, dir: B.side === 0 ? 1 : -1, sl: 0 };
  const top = D.y + 26 * K, barW = Math.min(D.w * 0.4, 760 * K), barH = 34 * K, cx = D.x + D.w / 2;
  const dir = j === 0 ? -1 : 1, x0 = cx + dir * 70 * K, sy = top + barH + 9 * K + 8 * K + 5 * K;
  const xa = x0 + dir * barW * 0.46, xb = x0 + dir * barW * 1.0;
  return { x: Math.min(xa, xb), y: sy, w: Math.abs(xb - xa), h: 12 * K, dir, sl: 7 * K };
}
Object.assign(CHAR_DEFS.ipu.look, {
  attach: ipuAttach,
  hudLabel(M, F0, O) {
    if (F0.ipuAir === undefined) return null;
    const F = ipuSeen(M, F0);
    if (F.ipuDrownP || (F !== IPU_FRESH && O && O.st === 'gbreak' && O.anim === 'ipuDrowned')) return { text: 'AFOGADO', color: '#ff8a8a' };
    if (F.ipuAir <= IPU_LOW) return { text: 'FALTA DE AR', color: '#ffb36a' };
    if (F.ipuBubT > 0) return { text: F.ipuBubDeep ? 'BOLHA ×2' : 'BOLHA', color: '#bfeaf3' };
    if (F.ipuDeep) return { text: 'FÔLEGO FUNDO', color: '#7fc4d6' };
    return { text: `AR ${Math.ceil(F.ipuAir)}`, color: '#d4f1f7' };
  },
  hudDraw(ctx, M, F0, B) {
    if (F0.ipuAir === undefined) return;
    const F = ipuSeen(M, F0);
    const R = ipuHudRect(B), K = B.K, k = clamp(F.ipuAir / IPU_AIR_MAX, 0, 1), sl = R.sl;
    const quad = (x, w, y, h) => { ctx.beginPath(); ctx.moveTo(x + sl, y); ctx.lineTo(x + w + sl, y); ctx.lineTo(x + w, y + h); ctx.lineTo(x, y + h); ctx.closePath(); };
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.82)'; quad(R.x - 26 * K, R.w + 30 * K, R.y - 3 * K, R.h + 6 * K); ctx.fill();
    ctx.fillStyle = 'rgba(127,196,214,0.16)'; quad(R.x, R.w, R.y, R.h); ctx.fill();
    // cresce de fora para dentro, como a vida do rival
    const fw = R.w * k, fx = R.dir < 0 ? R.x + R.w - fw : R.x;
    ctx.fillStyle = ipuAirColor(F); quad(fx, fw, R.y, R.h); ctx.fill();
    // a marca de 40 (falta de ar)
    const mx = R.dir < 0 ? R.x + R.w * (1 - IPU_LOW / 100) : R.x + R.w * IPU_LOW / 100;
    ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.fillRect(mx - 0.7 * K, R.y - 2 * K, 1.4 * K, R.h + 4 * K);
    // bolhinhas subindo dentro da barra enquanto a bolha dura
    if (F.ipuBubT > 0) {
      const t = (typeof HUD !== 'undefined' ? HUD.pulse : 0) || 0;
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      for (let i = 0; i < 5; i++) { const u = (i * 0.21 + t * 0.6) % 1; circle(ctx, fx + fw * ((i * 0.37) % 1), R.y + R.h * (1 - u), 1.6 * K); ctx.fill(); }
      const bt = clamp(F.ipuBubT / Math.max(1, F.ipuBubMax), 0, 1);
      ctx.fillStyle = '#ffffff'; ctx.fillRect(R.dir < 0 ? R.x + R.w * (1 - bt) : R.x, R.y + R.h + 1.5 * K, R.w * bt, 1.6 * K);
    }
    // o ícone: a bolha (com o "AR" dentro)
    const ix = R.dir < 0 ? R.x + R.w + 14 * K : R.x - 14 * K, iy = R.y + R.h / 2;
    ctx.strokeStyle = F.ipuBubT > 0 ? '#ffffff' : '#7fc4d6'; ctx.lineWidth = 1.6 * K;
    circle(ctx, ix, iy, 8 * K); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.8)'; circle(ctx, ix - 3 * K, iy - 3 * K, 1.8 * K); ctx.fill();
    ctx.restore();
  },
  // atrás do corpo: a crina de água e as gotas
  drawBack(ctx, S, view) {
    const vis = S.P[PX.vis];
    ipuMane(ctx, view.extra, S.R.s, vis);
  },
  // o corpo: o braço e a perna de trás, o barril, as cracas, a perna da frente e a cabeça de foca
  drawBody(ctx, S, view) {
    const s = S.R.s, Q = ipuFrame(S), ex = view.extra, heat = clamp(S.P[PX.glow], 0, 1), vis = S.P[PX.vis], f = Q.f, lw = S.R.lw * 0.5;
    ctx.save(); ctx.globalAlpha = vis;
    if (ex && ex.hug) {
      // o braço de trás passa por trás do rival: só a mão aparece, fechada no alto das costas dele
      const B = ipuHugArmPts(S, view.slot, false);
      ipuChain(ctx, [S.sh, B.e, B.h], lw * 1.05, IPU_ARM_PROF, true);
      ipuHugHand(ctx, B.h, s, f, true);
    } else {
      ipuChain(ctx, [S.sh, S.eB, S.hB], lw * 1.05, IPU_ARM_PROF, true);
      ipuHand(ctx, S.eB, S.hB, s, 0.6, true);
    }
    ipuChain(ctx, [S.hip, S.kB, S.fB], lw, IPU_LEG_PROF, true);
    ipuFlipper(ctx, S.kB, S.fB, s, f, true);
    ipuTorso(ctx, S, Q, ex, heat);
    ipuSpots(ctx, S, Q, ex);
    ipuBarnacles(ctx, S, Q);
    ipuNet(ctx, view, s);
    ipuChain(ctx, [S.hip, S.kF, S.fF], lw, IPU_LEG_PROF, false);
    ipuFlipper(ctx, S.kF, S.fF, s, f, false);
    ipuHead(ctx, S, Q, ex, heat);
    ipuPouch(ctx, S, Q, ex, heat);
    ctx.restore();
  },
  // na frente: o braço da frente grosso, a mão enorme e o brilho da palma no golpe. No Abraço o braço da frente sai
  // daqui: ele passa por cima do rival e é desenhado depois dele (ipuHugArm em fx/ipu-combo.js, com este esqueleto)
  drawFront(ctx, S, view) {
    const s = S.R.s, vis = S.P[PX.vis], heat = clamp(S.P[PX.glow], 0, 1), lw = S.R.lw * 0.5, ex = view.extra;
    if (ex && ex.hug) { ex.hugS = S; return; }
    ctx.save(); ctx.globalAlpha = vis;
    ipuChain(ctx, [S.sh, S.eF, S.hF], lw * 1.12, IPU_ARM_PROF, false);
    ipuHand(ctx, S.eF, S.hF, s * 1.12, 1, false);
    if (heat > 0.3) ipuGlow(ctx, S.hF, 26 + heat * 14, heat * 0.55, IPU_WATER_RGB);
    if (S.sigil) {
      // a palma que vai longe (o Caldo, os agarrões): um arco d'água marca até onde ela chega
      ctx.strokeStyle = `rgba(${IPU_WATER_RGB},0.55)`; ctx.lineWidth = 3 * s; ctx.lineCap = 'round';
      poly(ctx, [S.hF, S.sigil]); ctx.stroke();
    }
    ctx.restore();
  },
});
