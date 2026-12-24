// Zé Bunda, o Javali Lutador: impactos, efeitos dos golpes, a mecânica (Disparada de Cerdas) e a locomoção.
// Linguagem: TERRA DO MERCADO (torrões com contorno de tinta, pó marrom-ocre que rola rente ao chão), LAMA (bolotas
// escuras com brilho molhado que achatam no chão e deixam mancha), CERDAS (espinhos escuros de ponta ocre), PRESAS
// (crescentes creme), FAIXAS (a fita creme que segue o punho) e os CARIMBOS do bicho: o casco fendido, o focinho de duas
// narinas, a bunda de dois lobos. Comédia no traço: estrelinhas amarelas na trombada, etiquetas curtas no mundo só onde
// ajudam a ler o evento sem som. Combos em fx/zebunda-combo.js; supremo e abraço em fx/zebunda-cine.js.
'use strict';

const zbnFxK4 = () => typeof Kairos !== 'undefined';
const ZBN_FX_INK = '#170F12', ZBN_FX_CREAM = '#F3DFB6', ZBN_FX_OCHRE = '#F5AC4B', ZBN_FX_MANE = '#2E1E1C';
const ZBN_FX_CREAM_RGB = '243,223,182', ZBN_FX_OCHRE_RGB = '245,172,75', ZBN_FX_MUD_RGB = '106,74,51', ZBN_FX_DUSTS_RGB = '190,160,122';
const ZBN_FX_DUST_ARR = [176, 146, 110], ZBN_FX_DIRT_ARR = [138, 100, 64], ZBN_FX_MUD_ARR = [106, 74, 51], ZBN_FX_OCHRE_ARR = [245, 172, 75];
// as passadas da Disparada (os quadros dos zbnStrideFx do golpe SF): o índice sobe o tom e o peso do casco
const ZBN_FX_STRIDES = [13, 17, 20, 23, 25, 27, 29];
// o torrão do Kairos: um bloco de terra achatado e torto
if (zbnFxK4()) Kairos.defineKind('zbnClod', T => { const g = new T.DodecahedronGeometry(0.6, 0); g.scale(1, 0.68, 0.82); return g; });

// ---------- peças de efeito ----------
// torrões de terra (ou bolotas de lama, com e.mud): voam em arco, tocam o chão e ficam achatados
FXD.zbnFxClods = {
  layer: 'front', life: 0.9,
  draw(ctx, e, age) {
    const k = age / e.life, rr = rng(e.seed), n = e.n || 8, g = e.grav || 1500, mud = !!e.mud;
    ctx.globalAlpha = k > 0.6 ? (1 - k) / 0.4 : 1;
    ctx.lineJoin = 'round';
    for (let i = 0; i < n; i++) {
      const a = ((e.dir !== undefined ? e.dir : -90) + (rr() - 0.5) * (e.spread || 140)) * DEG, sp = (e.speed || 420) * (0.35 + rr() * 0.65);
      const sz = (e.size || 5) * (0.55 + rr() * 0.9), rot0 = rr() * TAU, spin = (rr() - 0.5) * 18, shade = rr();
      const rad = [rr(), rr(), rr(), rr(), rr(), rr()];
      const vx = Math.cos(a) * sp, vy = Math.sin(a) * sp, ground = Math.max(e.y, -sz * 0.45);
      const disc = vy * vy - 4 * g * (e.y - ground), tl = disc >= 0 ? (-vy + Math.sqrt(disc)) / (2 * g) : 9;
      const t = Math.min(age, tl), flat = age > tl ? Math.max(0.35, 1 - (age - tl) * 7) : 1;
      const x = e.x + vx * t, y = Math.min(ground, e.y + vy * t + g * t * t);
      ctx.save(); ctx.translate(x, y); ctx.rotate(rot0 + spin * t); ctx.scale(1 + (1 - flat) * 0.6, flat);
      const pts = [];
      for (let j = 0; j < 6; j++) { const aa = (j / 6) * TAU, r = sz * (0.7 + rad[j] * 0.45); pts.push([Math.cos(aa) * r, Math.sin(aa) * r]); }
      poly(ctx, pts); ctx.closePath();
      ctx.fillStyle = mud ? (shade > 0.5 ? '#4A3324' : '#6A4A33') : (shade > 0.62 ? '#A67C4E' : shade > 0.3 ? '#8A6440' : '#6B4A30');
      ctx.fill(); ctx.strokeStyle = ZBN_FX_INK; ctx.lineWidth = 1.1; ctx.stroke();
      if (mud) { ctx.fillStyle = 'rgba(255,240,214,0.55)'; circle(ctx, -sz * 0.28, -sz * 0.3, sz * 0.22); ctx.fill(); }
      ctx.restore();
    }
  },
};
// a nuvem de pó do chão batido: rola rente e abre
FXD.zbnFxPuff = {
  layer: 'back', life: 0.8,
  draw(ctx, e, age) {
    const k = age / e.life, rr = rng(e.seed), n = e.n || 8, dir = e.dir || 0;
    ctx.fillStyle = `rgb(${e.rgb || ZBN_FX_DUSTS_RGB})`;
    for (let i = 0; i < n; i++) {
      const side = dir || (i % 2 ? 1 : -1), sp = (e.speed || 240) * (0.4 + rr() * 0.6), x = e.x + side * (rr() * 24 + sp * age * (1 - k * 0.5));
      const y = (e.y !== undefined ? e.y : -6) - rr() * 22 - age * (e.rise || 30) * rr(), r = (e.size || 12) * (0.6 + rr() * 0.6) * (1 + k * 1.3);
      ctx.globalAlpha = (1 - k) * (e.alpha || 0.42);
      ctx.beginPath(); ctx.ellipse(x, y, r * 1.45, r * 0.8, 0, 0, TAU); ctx.fill();
    }
  },
};
// a estrela de impacto com contorno de tinta (miolo claro); squash achata, rot gira
FXD.zbnFxStar = {
  layer: 'front', life: 0.18,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), rr = rng(e.seed), n = e.n || 7, R = (e.r || 30) * (0.55 + 0.6 * Ease.o(Math.min(1, k * 3.2)));
    ctx.globalAlpha = 1 - k * k;
    ctx.translate(x, y); ctx.rotate((e.rot || 0) * DEG); ctx.scale(1, e.squash || 1);
    const pts = [];
    for (let i = 0; i < n * 2; i++) { const a = (i / (n * 2)) * TAU + rr() * 0.25, r = i % 2 ? R * (0.38 + rr() * 0.12) : R * (0.85 + rr() * 0.35); pts.push([Math.cos(a) * r, Math.sin(a) * r]); }
    poly(ctx, pts); ctx.closePath();
    ctx.fillStyle = e.fill || ZBN_FX_CREAM; ctx.fill();
    ctx.strokeStyle = ZBN_FX_INK; ctx.lineWidth = 2.2; ctx.lineJoin = 'round'; ctx.stroke();
    ctx.fillStyle = e.core || 'rgba(255,250,236,0.95)'; circle(ctx, 0, 0, R * 0.3); ctx.fill();
  },
};
// o crescente do golpe (n arcos empilhados viram os riscos do tapa): a0 → a1 em graus, espelhado pelo face
FXD.zbnFxArc = {
  layer: 'front', life: 0.22,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), f = e.face || 1, u = Ease.o(Math.min(1, k * 2.8));
    const a0 = (e.a0 !== undefined ? e.a0 : -70) * DEG, a1 = (e.a1 !== undefined ? e.a1 : 60) * DEG;
    const end = lerp(a0, a1, u), start = lerp(a0, a1, Math.max(0, u - 0.6 - k * 0.3));
    ctx.globalAlpha = 1 - k * k; ctx.lineJoin = 'round';
    for (let j = 0; j < (e.n || 1); j++) {
      const R = (e.r || 60) - j * (e.gap || 11), W = (e.w || 14) * (1 - j * 0.28) * (1 - k * 0.45), inner = [], outer = [];
      for (let i = 0; i <= 12; i++) {
        const v = i / 12, a = lerp(start, end, v), w = W * Math.sin(Math.PI * Math.min(1, v * 1.1));
        inner.push([x + Math.cos(a) * (R - w / 2) * f, y + Math.sin(a) * (R - w / 2)]);
        outer.push([x + Math.cos(a) * (R + w / 2) * f, y + Math.sin(a) * (R + w / 2)]);
      }
      poly(ctx, inner.concat(outer.reverse())); ctx.closePath();
      ctx.fillStyle = `rgba(${e.rgb || ZBN_FX_CREAM_RGB},0.88)`; ctx.fill();
      ctx.strokeStyle = 'rgba(23,15,18,0.85)'; ctx.lineWidth = 1.6; ctx.stroke();
    }
  },
};
// o desenho de cada carimbo, em coordenadas locais (raio R; a frente aponta para +x)
function zbnFxStampShape(ctx, kind, R) {
  ctx.strokeStyle = ZBN_FX_INK; ctx.lineWidth = 2.4; ctx.lineJoin = 'round';
  if (kind === 'hoof') {
    // o casco fendido: duas unhas em gota com a fenda no meio e os dois esporões atrás
    for (const s of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(-R * 0.5, s * R * 0.08);
      ctx.quadraticCurveTo(-R * 0.45, s * R * 0.72, R * 0.2, s * R * 0.62); ctx.quadraticCurveTo(R * 0.78, s * R * 0.42, R * 0.62, s * R * 0.08); ctx.closePath();
      ctx.fillStyle = 'rgba(243,223,182,0.92)'; ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(194,122,34,0.9)'; circle(ctx, -R * 0.82, s * R * 0.5, R * 0.14); ctx.fill(); ctx.stroke();
    }
  } else if (kind === 'snout') {
    // o focinho de frente: o disco rosado e as duas narinas
    ctx.beginPath(); ctx.ellipse(0, 0, R, R * 0.72, 0, 0, TAU); ctx.fillStyle = '#C77864'; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, 0, R * 0.8, R * 0.56, 0, 0, TAU); ctx.strokeStyle = '#9A5244'; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.fillStyle = '#4A2230';
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(s * R * 0.36, 0, R * 0.16, R * 0.28, s * 0.2, 0, TAU); ctx.fill(); }
  } else if (kind === 'rump') {
    // a bunda de dois lobos no vinho do calção, com o brilho creme por cima
    ctx.fillStyle = '#922E45';
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(s * R * 0.46, 0, R * 0.62, 0, TAU); ctx.fill(); }
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(s * R * 0.46, 0, R * 0.62, 0, TAU); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(243,223,182,0.85)'; ctx.lineWidth = 2; ctx.lineCap = 'round';
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(s * R * 0.46, 0, R * 0.42, -2.4, -1.4); ctx.stroke(); }
  } else {
    // as duas presas cruzadas (crescentes creme)
    for (const s of [-1, 1]) {
      ctx.save(); ctx.scale(s, 1);
      ctx.beginPath(); ctx.moveTo(-R * 0.72, R * 0.5);
      ctx.quadraticCurveTo(-R * 0.6, -R * 0.7, R * 0.3, -R * 0.95); ctx.quadraticCurveTo(-R * 0.2, -R * 0.42, -R * 0.36, R * 0.56); ctx.closePath();
      ctx.fillStyle = ZBN_FX_CREAM; ctx.fill(); ctx.strokeStyle = ZBN_FX_INK; ctx.stroke();
      ctx.strokeStyle = '#C9B08A'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(-R * 0.52, R * 0.36); ctx.quadraticCurveTo(-R * 0.42, -R * 0.4, R * 0.1, -R * 0.78); ctx.stroke();
      ctx.restore();
    }
  }
}
// o carimbo: estala com sobra (Ease.back) e desbota
FXD.zbnFxStamp = {
  layer: 'front', life: 0.34,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), pop = k < 0.2 ? Ease.back(k / 0.2) : 1 + (k - 0.2) * 0.12;
    ctx.globalAlpha = k > 0.55 ? (1 - k) / 0.45 : 1;
    ctx.translate(x, y); ctx.rotate((e.rot || 0) * DEG); ctx.scale(pop, pop);
    zbnFxStampShape(ctx, e.kind, e.r || 30);
  },
};
// tufos de pelo e cerda que soltam no acerto: riscos curvos que caem devagar
FXD.zbnFxTufts = {
  layer: 'front', life: 0.8,
  draw(ctx, e, age) {
    const k = age / e.life, rr = rng(e.seed), n = e.n || 5, glide = (1 - Math.exp(-age * 4)) / 4;
    ctx.globalAlpha = 1 - k; ctx.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      const a = ((e.dir !== undefined ? e.dir : -90) + (rr() - 0.5) * (e.spread || 150)) * DEG, sp = (e.speed || 340) * (0.4 + rr() * 0.6), L = 6 + rr() * 6, rot = rr() * TAU + age * (rr() - 0.5) * 14;
      const x = e.x + Math.cos(a) * sp * glide, y = e.y + Math.sin(a) * sp * glide + 110 * age * age;
      ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
      ctx.strokeStyle = i % 3 ? '#59382F' : ZBN_FX_MANE; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(-L / 2, 0); ctx.quadraticCurveTo(0, -L * 0.35, L / 2, 0); ctx.stroke();
      ctx.restore();
    }
  },
};
// um espinho de cerda: base escura, contorno fino, ponta ocre
function zbnFxSpike(ctx, bx, by, ang, L, w) {
  const tip = [bx + Math.cos(ang) * L, by + Math.sin(ang) * L], nx = -Math.sin(ang) * w / 2, ny = Math.cos(ang) * w / 2;
  poly(ctx, [[bx + nx, by + ny], tip, [bx - nx, by - ny]]); ctx.closePath();
  ctx.fillStyle = ZBN_FX_MANE; ctx.fill(); ctx.strokeStyle = ZBN_FX_INK; ctx.lineWidth = 1; ctx.stroke();
  const m = [bx + Math.cos(ang) * L * 0.6, by + Math.sin(ang) * L * 0.6];
  poly(ctx, [[m[0] + nx * 0.42, m[1] + ny * 0.42], tip, [m[0] - nx * 0.42, m[1] - ny * 0.42]]); ctx.closePath();
  ctx.fillStyle = ZBN_FX_OCHRE; ctx.fill();
}
// o leque de cerdas que eriça (o limiar) ou que quebra e cai (a armadura gasta, com e.fall)
FXD.zbnFxBristles = {
  layer: 'front', life: 0.42,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), rr = rng(e.seed), n = e.n || 9, grow = Ease.back(Math.min(1, age / 0.08)), fall = e.fall ? age : 0;
    ctx.globalAlpha = k > 0.6 ? (1 - k) / 0.4 : 1; ctx.lineJoin = 'round';
    for (let i = 0; i < n; i++) {
      const a = ((e.a !== undefined ? e.a : -90) + (i / Math.max(1, n - 1) - 0.5) * (e.spread || 120) + (rr() - 0.5) * 12) * DEG;
      const L = (e.len || 34) * (0.7 + rr() * 0.5) * (fall ? 1 : grow), w = (e.w || 5) * (0.8 + rr() * 0.4), vx = (rr() - 0.5) * 220, vy = -80 - rr() * 140, spin = (rr() - 0.5) * 10;
      let bx = x + Math.cos(a) * (e.r || 12), by = y + Math.sin(a) * (e.r || 12);
      if (fall) { bx += vx * fall; by += vy * fall + 1100 * fall * fall; }
      zbnFxSpike(ctx, bx, by, a + spin * fall, L, w);
    }
  },
};
// a armadura da Disparada longa: brilho ocre atrás do lombo, a crista de cerdas eriçada da anca à nuca e o cone de
// pressão que pulsa na frente do focinho. Vive enquanto a armadura vale (e.alive) e some rápido quando acaba
FXD.zbnFxAura = {
  layer: 'front', life: 2,
  draw(ctx, e, age) {
    if (e.gone === undefined && !e.alive()) e.gone = age;
    const fade = e.gone === undefined ? Math.min(1, age / 0.06) : 1 - (age - e.gone) / 0.15;
    if (fade <= 0) { e.life = Math.min(e.life, age + 0.01); return; }
    const S = e.view && e.view.S, F = e.F;
    if (!S) return;
    const f = F.face || 1, cx = lerp(S.hip[0], S.neck[0], 0.5), cy = lerp(S.hip[1], S.neck[1], 0.5);
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(cx, cy, 10, cx, cy, 130);
    g.addColorStop(0, `rgba(${ZBN_FX_OCHRE_RGB},${0.34 * fade})`); g.addColorStop(1, `rgba(${ZBN_FX_OCHRE_RGB},0)`);
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(cx, cy, 140, 100, 0, 0, TAU); ctx.fill();
    ctx.restore();
    ctx.globalAlpha = fade; ctx.lineJoin = 'round';
    for (let i = 0; i < 9; i++) {
      const v = i / 8, bx = lerp(S.hip[0], S.head[0], v * 0.9), by = lerp(S.hip[1], S.head[1], v * 0.9) - 14;
      const L = 22 + Math.sin(v * Math.PI) * 24 + Math.sin(age * 40 + i * 1.7) * 3;
      zbnFxSpike(ctx, bx, by, (-90 - f * (26 + v * 26)) * DEG, L, 6);
    }
    const hx = S.head[0] + f * 44, hy = S.head[1] + 12;
    ctx.lineCap = 'round';
    for (let j = 0; j < 3; j++) {
      const ph = (age * 5 + j / 3) % 1, d = ph * 70, al = (1 - ph) * 0.85 * fade;
      for (const [col, lw] of [[`rgba(23,15,18,${al * 0.7})`, 5], [`rgba(${ZBN_FX_CREAM_RGB},${al})`, 2.6]]) {
        ctx.strokeStyle = col; ctx.lineWidth = lw;
        ctx.beginPath(); ctx.moveTo(hx + f * (d - 14), hy - 40 + ph * 10); ctx.quadraticCurveTo(hx + f * (d + 12), hy, hx + f * (d - 14), hy + 40 - ph * 10); ctx.stroke();
      }
    }
  },
};
// uma estrelinha de cinco pontas com contorno (as da trombada)
function zbnFxStar5(ctx, x, y, r, rot, fill) {
  const pts = [];
  for (let i = 0; i < 10; i++) { const a = rot + (i / 10) * TAU - Math.PI / 2, rad = i % 2 ? r * 0.45 : r; pts.push([x + Math.cos(a) * rad, y + Math.sin(a) * rad]); }
  poly(ctx, pts); ctx.closePath();
  ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = ZBN_FX_INK; ctx.lineWidth = 1.6; ctx.lineJoin = 'round'; ctx.stroke();
}
// as estrelinhas girando em volta da cabeça tonta (vivem enquanto ele bambeia)
FXD.zbnFxDazed = {
  layer: 'front', life: 2,
  draw(ctx, e, age) {
    if (e.gone === undefined && !e.alive()) e.gone = age;
    const fade = e.gone === undefined ? Math.min(1, age / 0.1) : 1 - (age - e.gone) / 0.2;
    if (fade <= 0) { e.life = Math.min(e.life, age + 0.01); return; }
    const S = e.view && e.view.S;
    if (!S) return;
    const hx = S.head[0], hy = S.head[1] - 34;
    ctx.globalAlpha = fade * 0.4; ctx.strokeStyle = '#FFE58A'; ctx.lineWidth = 1.2; ctx.setLineDash([4, 5]);
    ctx.beginPath(); ctx.ellipse(hx, hy, 40, 11, 0, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
    const stars = [];
    for (let i = 0; i < 4; i++) { const a = age * 7 + (i / 4) * TAU; stars.push([Math.sin(a), hx + Math.cos(a) * 40, hy + Math.sin(a) * 11, a, i]); }
    stars.sort((p, q) => p[0] - q[0]);
    for (const [dep, sx, sy, a, i] of stars) { const s = 0.72 + 0.28 * dep; ctx.globalAlpha = fade * (0.65 + 0.35 * s); zbnFxStar5(ctx, sx, sy, 8 * s, a * 1.6, i % 2 ? '#FFD54A' : '#FFF1A8'); }
  },
};
// etiqueta no mundo (TOIM!, AGUENTOU!): estala com sobra e sobe
FXD.zbnFxTag = {
  layer: 'front', life: 1,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), pop = k < 0.12 ? Ease.back(k / 0.12) : 1;
    ctx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : 1;
    ctx.translate(x, y - k * 24); ctx.rotate((e.rot || 0) * DEG); ctx.scale(pop, pop);
    ctx.font = `700 ${e.size || 24}px "Bebas Neue", Impact, sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    ctx.lineWidth = 6; ctx.strokeStyle = ZBN_FX_INK; ctx.strokeText(e.text, 0, 0);
    ctx.fillStyle = e.color || ZBN_FX_CREAM; ctx.fillText(e.text, 0, 0);
  },
};
function zbnFxTag(x, y, text, color, size = 24, rot = 0) {
  if (typeof Effects === 'undefined') return;
  const now = Effects.time, near = Effects.list.filter(e => e.type === 'zbnFxTag' && now - e.t0 < 0.5 && Math.abs(e.p[0] - x) < 200);
  if (near.some(e => e.text === text)) return;
  Effects.spawn('zbnFxTag', { p: [x, y - near.length * 26], text, color, size, rot, life: 1 });
}
// as três setas no chão que travam a direção da Disparada
FXD.zbnFxChevron = {
  layer: 'back', life: 0.55,
  draw(ctx, e, age) {
    const k = age / e.life, d = e.dir || 1, out = k > 0.6 ? (1 - k) / 0.4 : 1;
    for (let j = 0; j < 3; j++) {
      const kj = clamp((k - j * 0.1) / 0.25, 0, 1);
      if (kj <= 0) continue;
      ctx.save(); ctx.globalAlpha = out * Ease.o(kj);
      ctx.translate(e.x + d * (56 + j * 48 + kj * 10), -2); ctx.scale(d, 0.3);
      poly(ctx, [[-16, -28], [12, 0], [-16, 28], [-30, 28], [-2, 0], [-30, -28]]); ctx.closePath();
      ctx.fillStyle = ZBN_FX_OCHRE; ctx.fill(); ctx.strokeStyle = ZBN_FX_INK; ctx.lineWidth = 3; ctx.lineJoin = 'round'; ctx.stroke();
      ctx.restore();
    }
  },
};
// o sulco da Disparada longa: a cunha escura que rasga o chão do arranque até o impacto, com os lábios de terra
FXD.zbnFxRip = {
  layer: 'back', life: 1.3,
  draw(ctx, e, age) {
    const k = age / e.life, u = Ease.o(Math.min(1, age / 0.12)), x0 = e.x0, x1 = lerp(e.x0, e.x1, u), d = Math.sign(e.x1 - e.x0) || 1, rr = rng(e.seed);
    ctx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : 1;
    poly(ctx, [[x0, -1], [x1, -6], [x1 + d * 8, 0], [x1, 6], [x0, 1]]); ctx.closePath();
    ctx.fillStyle = '#2A1C16'; ctx.fill();
    ctx.strokeStyle = '#8A6440'; ctx.lineWidth = 2; ctx.lineCap = 'round';
    poly(ctx, [[x0, -2], [x1, -8]]); ctx.stroke();
    for (let i = 0; i < 12; i++) {
      const v = rr(), sz = 2.5 + rr() * 3.5, side = rr() > 0.5 ? -1 : 1, x = lerp(x0, e.x1, v);
      if ((x - x1) * d > 0) continue;
      ctx.fillStyle = i % 2 ? '#8A6440' : '#6B4A30'; ctx.beginPath(); ctx.ellipse(x, side * (3 + v * 5) - 2, sz * 1.3, sz * 0.7, 0, 0, TAU); ctx.fill();
      ctx.strokeStyle = ZBN_FX_INK; ctx.lineWidth = 0.8; ctx.stroke();
    }
  },
};
// as baforadas do focinho: nuvenzinhas que saem e se enrolam
FXD.zbnFxBreath = {
  layer: 'front', life: 0.45,
  draw(ctx, e, age) {
    const k = age / e.life, rr = rng(e.seed), n = e.n || 2, glide = (1 - Math.exp(-age * 6)) / 6;
    for (let i = 0; i < n; i++) {
      const a = ((e.dir || 0) + (i - (n - 1) / 2) * (e.spread !== undefined ? e.spread : 22) + (rr() - 0.5) * 8) * DEG, sp = (e.speed || 160) * (0.7 + rr() * 0.4);
      const x = e.p[0] + Math.cos(a) * sp * glide, y = e.p[1] + Math.sin(a) * sp * glide - age * 22, r = (e.size || 7) * (1 + k * 2.2);
      ctx.globalAlpha = (1 - k) * 0.6; ctx.fillStyle = 'rgba(246,240,228,1)'; circle(ctx, x, y, r); ctx.fill();
      ctx.globalAlpha = (1 - k) * 0.5; ctx.strokeStyle = 'rgba(200,186,166,1)'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(x + r * 0.2, y - r * 0.1, r * 0.55, 0.4 + age * 6, 3.6 + age * 6); ctx.stroke();
    }
  },
};
// as ondas da barriga ")))": a pancada mole que reverbera para a frente
FXD.zbnFxRipple = {
  layer: 'front', life: 0.32,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), f = e.face || 1, n = e.n || 3, base = f > 0 ? 0 : Math.PI;
    ctx.lineCap = 'round';
    for (let j = 0; j < n; j++) {
      const kj = clamp(k * 1.4 - j * 0.16, 0, 1), R = (e.r || 30) + kj * (e.grow || 70), al = 1 - kj;
      if (kj <= 0 || al <= 0) continue;
      for (const [col, lw] of [[`rgba(23,15,18,${al * 0.8})`, 6], [`rgba(${ZBN_FX_CREAM_RGB},${al})`, 3]]) {
        ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath(); ctx.arc(x, y, R, base - 0.75, base + 0.75); ctx.stroke();
      }
    }
  },
};
// a rachadura no chão batido: fissuras de tinta com a beira de terra
FXD.zbnFxCrack = {
  layer: 'back', life: 1.3,
  draw(ctx, e, age) {
    const k = age / e.life, rr = rng(e.seed), n = e.n || 5, W = e.w || 120, open = Math.min(1, age * 9);
    ctx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : 1; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (let i = 0; i < n; i++) {
      const side = i % 2 ? 1 : -1, pts = [[e.x, 0]];
      let x = e.x;
      for (let j = 0; j < 4; j++) { x += side * (W / 4) * (0.6 + rr() * 0.6) * open; pts.push([x, (rr() - 0.5) * 7]); }
      ctx.strokeStyle = ZBN_FX_INK; ctx.lineWidth = 3.6 - i * 0.4; poly(ctx, pts); ctx.stroke();
      ctx.strokeStyle = 'rgba(166,124,78,0.8)'; ctx.lineWidth = 1; poly(ctx, pts.map(p => [p[0], p[1] - 2])); ctx.stroke();
    }
  },
};
// a fita creme que segue o punho (ou a terra que segue o casco): guarda as últimas posições da junta
FXD.zbnFxTrail = {
  layer: 'front', life: 0.22,
  step(e, age, env) {
    const p = e.follow && e.follow(env);
    if (!p) return;
    e.pts.push([p[0], p[1]]);
    if (e.pts.length > (e.n || 6)) e.pts.shift();
  },
  draw(ctx, e, age) {
    const P = e.pts, k = age / e.life;
    if (!P || P.length < 2) return;
    ctx.lineCap = 'round'; ctx.globalAlpha = 1 - k;
    for (const [col, w] of [[ZBN_FX_INK, (e.w || 7) + 2.6], [e.col || ZBN_FX_CREAM, e.w || 7]]) {
      ctx.strokeStyle = col;
      for (let i = 1; i < P.length; i++) { ctx.lineWidth = w * (i / P.length); ctx.beginPath(); ctx.moveTo(P[i - 1][0], P[i - 1][1]); ctx.lineTo(P[i][0], P[i][1]); ctx.stroke(); }
    }
  },
};

// ---------- marcas no chão (casco, lama, sulco) ----------
function zbnFxDecal(fn) {
  if (typeof Decals === 'undefined' || !Decals.ctx) return;
  const c = Decals.begin();
  c.save();
  try { fn(c); } finally { c.restore(); }
}
const zbnFxSeed = x => (Math.round(Math.abs(x) * 37) ^ ((Effects.time * 1000) | 0)) >>> 0;
// a pegada do casco fendido: as duas unhas lado a lado e a terra empurrada para trás
function zbnFxHoofPrint(x, face, a = 0.5) {
  zbnFxDecal(c => {
    c.fillStyle = `rgba(40,26,20,${a})`;
    for (const s of [-1, 1]) { c.beginPath(); c.ellipse(x + face * 2, 3 + s * 1.7, 5.5, 1.5, 0, 0, TAU); c.fill(); }
    c.fillStyle = `rgba(150,112,74,${a * 0.6})`; c.beginPath(); c.ellipse(x - face * 8, 3, 6, 1.2, 0, 0, TAU); c.fill();
  });
}
// a mancha de lama: borda irregular, achatada no plano do chão, com o brilho molhado
function zbnFxMudStain(x, w, a = 0.55) {
  zbnFxDecal(c => {
    const rr = rng(zbnFxSeed(x));
    c.translate(x, 3); c.scale(1, 0.18);
    c.fillStyle = `rgba(62,42,30,${a})`; c.beginPath();
    for (let i = 0; i < 14; i++) { const ang = (i / 14) * TAU, r = w * (0.7 + rr() * 0.45); if (i) c.lineTo(Math.cos(ang) * r, Math.sin(ang) * r); else c.moveTo(Math.cos(ang) * r, Math.sin(ang) * r); }
    c.closePath(); c.fill();
    c.fillStyle = `rgba(255,236,200,${a * 0.22})`; c.beginPath(); c.ellipse(-w * 0.2, -w * 0.2, w * 0.35, w * 0.14, 0, 0, TAU); c.fill();
  });
}
// o sulco que fica (mais claro que o efeito)
function zbnFxFurrow(x0, x1) {
  zbnFxDecal(c => {
    c.lineCap = 'round';
    c.strokeStyle = 'rgba(42,28,22,0.5)'; c.lineWidth = 3; c.beginPath(); c.moveTo(x0, 2); c.lineTo(x1, 3); c.stroke();
    c.strokeStyle = 'rgba(150,112,74,0.35)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x0, 0); c.lineTo(x1, 0.5); c.stroke();
  });
}

// ---------- atalhos ----------
const zbnFxS = view => (view && view.S) || null;
const zbnFxSnoutOf = (F, S) => [S.head[0] + F.face * 24, S.head[1] + 8];
const zbnFxBackOf = (F, S) => (S ? [lerp(S.hip[0], S.neck[0], 0.55), lerp(S.hip[1], S.neck[1], 0.55) - 18] : [F.x, F.y - 120]);
function zbnFxClods(x, y, n, dir = -90, speed = 420, size = 5, o = {}) { return Effects.spawn('zbnFxClods', Object.assign({ x, y, n, dir, spread: 140, speed, size, life: 0.9 }, o)); }
function zbnFxDust(x, n = 8, dir = 0, y = -6, o = {}) { return Effects.spawn('zbnFxPuff', Object.assign({ x, y, n, dir, life: 0.8 }, o)); }
function zbnFxArcAt(x, y, dir, r, a0, a1, w, o = {}) { return Effects.spawn('zbnFxArc', Object.assign({ p: [x, y], r, face: dir, a0, a1, w, life: 0.22 }, o)); }
function zbnFxStampAt(x, y, kind, r, o = {}) { return Effects.spawn('zbnFxStamp', Object.assign({ p: [x, y], kind, r, life: 0.34 }, o)); }
function zbnFxTrailOf(view, key, o = {}) {
  if (!zbnFxS(view)) return null;
  return Effects.spawn('zbnFxTrail', Object.assign({ follow: () => view.S && view.S[key], pts: [], life: 0.22 }, o));
}
function zbnFxBreathAt(F, S, dir, o = {}) { if (S) Effects.spawn('zbnFxBreath', Object.assign({ p: zbnFxSnoutOf(F, S), dir, life: 0.42 }, o)); }
const zbnFxDustBurst = (x, y, n, dir, speed, o = {}) => Particles.burst(PT.DUST, x, y, n, Object.assign({ dir, spread: 60, speed, size: 10, life: 0.42, alpha: 0.34, grow: 1.4, drag: 3.5, rgb: ZBN_FX_DUST_ARR }, o));

// ---------- impactos ----------
// o miolo comum: o clarão creme, a estrela de tinta, os tufos de pelo e o pó; big ≥ 2 ganha o quadro de impacto
function zbnFxHitCore(x, y, dir, dmg, s, big, o = {}) {
  Effects.spawn('impact', { p: [x, y], size: (22 + dmg * 0.16) * s, color: o.rgb || ZBN_FX_CREAM_RGB, spikeColor: '255,246,226', spikes: 6, dir: dir > 0 ? 0 : 180, spread: 150 });
  Effects.spawn('zbnFxStar', { p: [x, y], r: (24 + dmg * 0.26) * s, n: 6 + big * 2, fill: o.fill, squash: o.squash, rot: o.rot, life: 0.16 + big * 0.04 });
  Effects.spawn('zbnFxTufts', { x, y, n: 3 + big * 2 + (dmg > 40 ? 2 : 0), dir: dir > 0 ? -30 : -150, life: 0.8 });
  Particles.burst(PT.DUST, x, y, 4 + big * 2, { dir: dir > 0 ? 0 : 180, spread: 120, speed: 210, size: 14, life: 0.5, alpha: 0.36, grow: 1.6, drag: 3.5, rgb: ZBN_FX_DUST_ARR });
  if (big >= 2) {
    if (zbnFxK4()) { Kairos.impactFrame(2, { ink: [23, 15, 18], paper: [243, 223, 182] }); Kairos.shot('slam', { dir }); Kairos.wave(x, y, { amp: 20, r: 320, life: 0.32 }); }
    Effects.spawn('ring', { p: [x, y], r0: 10, r1: 170, w: 7, color: ZBN_FX_OCHRE_RGB, life: 0.28 });
  }
}
Object.assign(FXP.hitTypes, {
  // o tapa de casco: os três riscos do tapa e o estalo creme
  zbnSlap: (x, y, dir, big, dmg) => {
    zbnFxHitCore(x, y, dir, dmg, 0.9 + big * 0.2, big);
    zbnFxArcAt(x - dir * 26, y + 4, dir, 38, -55, 55, 7, { n: 3, gap: 9, life: 0.17 });
  },
  // o pilão de cocho: a estrela esmagada de cima, o arco que desce por cima do rival e o pó dos dois lados
  zbnHeavy: (x, y, dir, big, dmg) => {
    zbnFxHitCore(x, y, dir, dmg, 1.25 + big * 0.2, big, { squash: 0.72 });
    zbnFxArcAt(x - dir * 20, y + 30, dir, 64, -150, 10, 18, { life: 0.24 });
    zbnFxDust(x, 8, 0, -6, { speed: 300 });
    if (dmg >= 30) Decals.crack(x, 34, 4, 0);
  },
  // a ombrada: o anel achatado na horizontal e as linhas de velocidade
  zbnShove: (x, y, dir, big, dmg) => {
    zbnFxHitCore(x, y, dir, dmg, 1.1 + big * 0.2, big);
    Effects.spawn('ring', { p: [x, y], r0: 16, r1: 130, w: 6, squash: 0.55, color: ZBN_FX_CREAM_RGB, life: 0.22 });
    Effects.spawn('speedlines', { dir, life: 0.14, n: 5, alpha: 0.22 });
    zbnFxDust(x, 6, dir, -6);
  },
  // o gancho de pernil: o arco que sobe e o jato de terra do chão
  zbnUp: (x, y, dir, big, dmg) => {
    zbnFxHitCore(x, y, dir, dmg, 1.1 + big * 0.2, big);
    zbnFxArcAt(x - dir * 24, y + 40, dir, 66, 110, -70, 16, { life: 0.24 });
    zbnFxClods(x, -6, 7, -90, 520, 5, { spread: 40 });
  },
  // o casco: o carimbo do casco fendido e as pedrinhas
  zbnHoof: (x, y, dir, big, dmg) => {
    zbnFxHitCore(x, y, dir, dmg, 1 + big * 0.2, big);
    zbnFxStampAt(x + dir * 4, y, 'hoof', 22 + dmg * 0.1, { rot: dir > 0 ? 0 : 180 });
    zbnFxClods(x, y, 4, dir > 0 ? -30 : -150, 360, 3.5);
  },
  // a lama: as bolotas rente ao chão e a mancha que fica
  zbnMud: (x, y, dir, big, dmg) => {
    zbnFxHitCore(x, y, dir, dmg, 0.9 + big * 0.2, big, { fill: '#C9A27A' });
    zbnFxClods(x, y, 9, dir > 0 ? -20 : -160, 420, 5, { mud: 1, spread: 70 });
    zbnFxMudStain(x, 34);
    zbnFxDust(x, 6, dir, -4, { rgb: ZBN_FX_MUD_RGB });
  },
  // a Disparada curta: a cabeça bate como saco de feijão e o "boing" sai em ondas
  zbnBump: (x, y, dir, big, dmg) => {
    zbnFxHitCore(x, y, dir, dmg, 1 + big * 0.2, big);
    Effects.spawn('zbnFxRipple', { p: [x - dir * 10, y], face: dir, r: 20, grow: 60, n: 3, life: 0.28 });
    zbnFxDust(x, 6, dir, -6);
  },
  // a presa (Disparada longa, presas ao alto, a cabeçada do Fuça a Fuça): as presas cruzadas, a estrela grande e terra
  zbnGore: (x, y, dir, big, dmg) => {
    zbnFxHitCore(x, y, dir, dmg, 1.4 + big * 0.15, big);
    zbnFxStampAt(x, y, 'tusk', 40 + dmg * 0.12, { life: 0.4 });
    zbnFxClods(x, y + 20, 10 + big * 3, dir > 0 ? -35 : -145, 560, 5.5);
    zbnFxDust(x, 10, dir, -6, { speed: 360 });
    if (zbnFxK4() && big) Kairos.debris('zbnClod', x, y, 4 + big, { speed: 600, size: 8, spread: 160, dir: dir > 0 ? -35 : -145, color: 0x8a6440, life: 1.2 });
  },
  // a fuçada: o torrão espirra na cara do rival e a nuvem de terra cobre
  zbnDirt: (x, y, dir, big, dmg) => {
    zbnFxHitCore(x, y, dir, dmg, 0.75, big, { fill: '#C9A27A' });
    zbnFxClods(x, y, 12, dir > 0 ? -10 : -170, 420, 4.5, { spread: 90 });
    Particles.burst(PT.DUST, x, y, 10, { dir: dir > 0 ? 0 : 180, spread: 100, speed: 200, size: 20, life: 0.8, alpha: 0.5, grow: 1.8, drag: 3, rgb: ZBN_FX_DIRT_ARR });
  },
  // o coice: dois carimbos de casco (um logo depois do outro) e a onda de choque
  zbnKick2: (x, y, dir, big, dmg) => {
    zbnFxHitCore(x, y, dir, dmg, 1.25 + big * 0.2, big);
    zbnFxStampAt(x, y - 16, 'hoof', 24, { rot: dir > 0 ? -10 : 190 });
    const late = zbnFxStampAt(x - dir * 10, y + 18, 'hoof', 22, { rot: dir > 0 ? 10 : 170 });
    if (late) late.t0 += 0.045;
    Effects.spawn('ring', { p: [x, y], r0: 18, r1: 150, w: 6, color: ZBN_FX_CREAM_RGB, life: 0.24 });
  },
  // o quebra-torrão: o chão racha, a terra sobe e as pedras voam
  zbnQuake: (x, y, dir, big, dmg) => {
    zbnFxHitCore(x, y, dir, dmg, 1.3 + big * 0.2, big);
    Effects.spawn('zbnFxCrack', { x, n: 6, w: 180, life: 1.5 });
    Decals.crack(x, 70, 7, 3);
    zbnFxClods(x, -6, 12, -90, 560, 6, { spread: 90 });
    zbnFxDust(x, 14, 0, -6, { size: 15 });
    if (zbnFxK4()) Kairos.debris('rock', x, -6, 5, { speed: 520, size: 8, spread: 140, dir: -90, color: 0x8a6440, life: 1.2 });
  },
  // a pegada do abraço: os dois braços fecham como uma braçadeira e o anel aperta
  zbnGrab: (x, y, dir, big, dmg) => {
    zbnFxHitCore(x, y, dir, dmg, 0.85, big);
    zbnFxArcAt(x, y, 1, 54, -150, -30, 12, { life: 0.2 });
    zbnFxArcAt(x, y, 1, 54, 150, 30, 12, { life: 0.2 });
    Effects.spawn('ring', { p: [x, y], r0: 80, r1: 20, w: 5, color: ZBN_FX_OCHRE_RGB, life: 0.18 });
  },
  // a barrigada: a estrela larga e as ondas da barriga que reverberam
  zbnBelly: (x, y, dir, big, dmg) => {
    zbnFxHitCore(x, y, dir, dmg, 1.2 + big * 0.2, big, { squash: 0.85 });
    Effects.spawn('zbnFxRipple', { p: [x - dir * 26, y], face: dir, r: 26, grow: 80, n: 3, life: 0.32 });
  },
  // o banho de lama: a coroa de lama, a mancha larga e o anel rente ao chão
  zbnSplash: (x, y, dir, big, dmg) => {
    zbnFxHitCore(x, y, dir, dmg, 1.2 + big * 0.2, big, { fill: '#C9A27A' });
    zbnFxClods(x, -6, 16, -90, 560, 6, { mud: 1, spread: 160 });
    zbnFxMudStain(x, 80, 0.6);
    Effects.spawn('ring', { p: [x, -2], r0: 16, r1: 170, w: 6, squash: 0.2, color: ZBN_FX_MUD_RGB, life: 0.32 });
  },
  // o focinho: o carimbo do focinho e a baforada que sai junto
  zbnSnout: (x, y, dir, big, dmg) => {
    zbnFxHitCore(x, y, dir, dmg, 0.85 + big * 0.2, big);
    zbnFxStampAt(x, y, 'snout', 22 + dmg * 0.1);
    Effects.spawn('zbnFxBreath', { p: [x - dir * 20, y + 6], dir: dir > 0 ? 0 : 180, n: 2, speed: 160, life: 0.35 });
  },
});

// ---------- a mecânica: Disparada de Cerdas ----------
Object.assign(FXP.events, {
  // a preparação: as setas no chão travam a direção e o focinho funga
  zbnInicio(e, G) {
    const F = G.M.fighters[e.slot], S = zbnFxS(G.views[e.slot]), d = e.dir || F.face;
    Effects.spawn('zbnFxChevron', { x: F.x, dir: d, life: 0.55 });
    zbnFxBreathAt(F, S, d > 0 ? 30 : 150, { n: 2, spread: 26, speed: 140 });
    Sound.sfx('zbnSnort', 0.8);
  },
  // o limiar de 120 u: as cerdas eriçam num leque, o anel ocre, as linhas de velocidade e a armadura acende no lombo
  zbnFirme(e, G) {
    const F = G.M.fighters[e.slot], v = G.views[e.slot], S = zbnFxS(v), f = e.dir || F.face, back = zbnFxBackOf(F, S);
    Effects.spawn('zbnFxBristles', { p: back, a: -90 - f * 35, spread: 150, n: 11, len: 40, life: 0.42 });
    Effects.spawn('ring', { p: back, r0: 20, r1: 130, w: 5, color: ZBN_FX_OCHRE_RGB, life: 0.22 });
    Effects.spawn('speedlines', { dir: f, life: 0.3, n: 10, alpha: 0.32 });
    zbnFxDust(F.x - f * 30, 10, -f, -6, { speed: 380 });
    if (e.armor && S) {
      const alive = () => zbnInSF(F) && !!F.zbnLong && !F.zbnArmorSpent && !F.zbnHit && F.mf < ZBN_SF.s + ZBN_SF.a;
      Effects.spawn('zbnFxAura', { F, view: v, alive, layer: 'mid' + e.slot, life: 2 });
    }
    Sound.sfx('zbnBristle', 0.9);
    if (typeof Camera.kick === 'function') Camera.kick(0.012);
    if (zbnFxK4()) { Kairos.light(back[0], back[1], ZBN_FX_OCHRE_ARR, 260, 0.3, 0.6); Kairos.bloom(0.25, 0.25); }
  },
  // a armadura gastou: as cerdas quebram e caem, o anel amassa no ponto do golpe e a etiqueta diz que ele aguentou
  zbnArmorGasta(e, G) {
    const F = G.M.fighters[e.slot], S = zbnFxS(G.views[e.slot]), back = zbnFxBackOf(F, S);
    const px = e.px !== undefined ? e.px : F.x + F.face * 40, py = e.py !== undefined ? e.py : F.y - 120;
    Effects.spawn('zbnFxBristles', { p: back, a: -90 - F.face * 35, spread: 150, n: 9, len: 30, fall: 1, life: 0.7 });
    Effects.spawn('ring', { p: [px, py], r0: 70, r1: 14, w: 7, color: ZBN_FX_OCHRE_RGB, life: 0.2 });
    Effects.spawn('ring', { p: [px, py], r0: 46, r1: 8, w: 4, color: ZBN_FX_CREAM_RGB, life: 0.16 });
    Effects.spawn('zbnFxStar', { p: [px, py], r: 34, n: 5, fill: '#C27A22', squash: 0.8, life: 0.16 });
    zbnFxTag(F.x, F.y - 250, 'AGUENTOU!', ZBN_FX_OCHRE, 26);
    Sound.sfx('zbnMuffle', 1);
    Camera.shake(5, 0.16);
    if (zbnFxK4()) Kairos.wave(px, py, { amp: 10, r: 160, life: 0.22 });
  },
  // a longa conectou: o sulco rasga o chão do arranque até o rival, a terra explode e ele ronca
  zbnLonga(e, G) {
    const F = G.M.fighters[e.slot], f = F.zbnDir || F.face, x0 = F.zbnAct ? F.zbnX0 : F.x - f * 160, x1 = F.x + f * 30;
    const px = e.px !== undefined ? e.px : F.x + f * 60, py = e.py !== undefined ? e.py : F.y - 110;
    Effects.spawn('zbnFxRip', { x0, x1, life: 1.3 });
    zbnFxFurrow(x0, x1);
    zbnFxClods(px, -6, 14, f > 0 ? -50 : -130, 620, 6);
    zbnFxDust(F.x, 14, 0, -6, { speed: 420, size: 16 });
    Sound.sfx('zbnGrunt', 0.8, { pitch: 0.9 });
    if (zbnFxK4()) Kairos.debris('zbnClod', px, py, 6, { speed: 640, size: 9, spread: 160, dir: f > 0 ? -40 : -140, color: 0x8a6440, life: 1.2 });
  },
  // errou e chegou à parede: a parede racha, a estrela amarela "TOIM!", os tufos voam e as estrelinhas giram na cabeça
  zbnTromba(e, G) {
    const F = G.M.fighters[e.slot], v = G.views[e.slot], S = zbnFxS(v), side = e.dir || F.face;
    const y = S ? S.head[1] : F.y - 150, wx = side * WALL_FACE;
    FXP.wallBounce(side, y);
    Effects.spawn('zbnFxStar', { p: [wx - side * 6, y], r: 64, n: 9, fill: '#FFD54A', core: 'rgba(255,255,240,1)', life: 0.3 });
    Effects.spawn('zbnFxTufts', { x: wx - side * 20, y, n: 7, dir: side > 0 ? -150 : -30, spread: 90, speed: 300, life: 0.9 });
    zbnFxTag(wx - side * 110, y - 70, 'TOIM!', '#FFD54A', 36, -side * 8);
    Effects.spawn('zbnFxDazed', { view: v, alive: () => F.st === 'parried' && F.anim === 'zbnTonto', layer: 'mid' + e.slot, life: 1.4 });
    Sound.sfx('zbnBonk', 1);
    Camera.shake(12, 0.32);
    if (zbnFxK4()) { Kairos.wave(wx, y, { amp: 18, r: 260, life: 0.3 }); Kairos.impactFrame(1, { ink: [23, 15, 18], paper: [255, 213, 74] }); }
  },
});

// ---------- entrada, vitória, gestos e tontura (por quadro de animação) ----------
// [som, ganho, pitch, efeito]
const ZBN_FX_CUES = {
  intro: { 6: ['zbnSnort', 0.35, 1], 18: ['zbnSnort', 0.3, 1.12], 44: ['zbnGrunt', 0.5, 1.15], 62: ['zbnScrape', 0.6, 1, 'scrape'], 78: ['zbnScrape', 0.6, 1.05, 'scrape'], 102: ['zbnKnuckle', 0.8, 1, 'knuckle'], 118: ['zbnHuff', 0.7, 0.9, 'snort'] },
  victory: { 16: ['zbnGrunt', 0.6, 1], 54: ['zbnGrunt', 0.5, 1.1], 70: ['zbnSwish', 0.3, 0.8], 80: ['zbnPat', 0.8, 1, 'pat'], 96: ['zbnPat', 0.8, 1.12, 'pat'] },
  'fid.zbnSniff': { 12: ['zbnSnort', 0.22, 1.15] },
  'fid.zbnScrape': { 8: ['zbnScrape', 0.3, 1, 'scrape'], 18: ['zbnScrape', 0.3, 1, 'scrape'] },
  'fid.zbnScratch': { 14: ['zbnScuff', 0.15, 1], 22: ['zbnScuff', 0.15, 1] },
  timeLose: { 30: ['zbnSit', 0.6, 1, 'sit'] },
  zbnTonto: { 6: ['zbnTinkle', 0.35, 1], 18: ['zbnTinkle', 0.3, 1.1], 30: ['zbnTinkle', 0.28, 0.95] },
};
function zbnFxCueFx(F, S, kind) {
  switch (kind) {
    case 'scrape': {
      const x = S.fB[0];
      zbnFxClods(x, -4, 5, F.face > 0 ? -150 : -30, 320, 4, { spread: 50 });
      zbnFxDust(x, 5, -F.face, -4);
      Decals.skid(x, 26, -F.face);
      break;
    }
    case 'knuckle': {
      const p = [lerp(S.hF[0], S.hB[0], 0.5), lerp(S.hF[1], S.hB[1], 0.5)];
      Effects.spawn('zbnFxStar', { p, r: 22, n: 6, life: 0.14 });
      Effects.spawn('zbnFxTufts', { x: p[0], y: p[1], n: 3, life: 0.6 });
      break;
    }
    case 'snort': zbnFxBreathAt(F, S, F.face > 0 ? 50 : 130, { n: 3, spread: 30, speed: 180, size: 8, life: 0.55 }); break;
    case 'pat': zbnFxStampAt(S.hB[0], S.hB[1], 'rump', 15, { life: 0.26 }); break;
    case 'sit': zbnFxDust(F.x, 10, 0, -6); break;
    default: break;
  }
}
function zbnFxAnimCue(F, S) {
  const table = ZBN_FX_CUES[F.anim], cue = table && table[F.af];
  if (!cue) return;
  Sound.sfx(cue[0], cue[1], { pitch: cue[2] });
  if (cue[3]) zbnFxCueFx(F, S, cue[3]);
}

// ---------- locomoção e golpes de base ----------
Object.assign(FXP.moves, {
  // a cada passo da simulação: o pó da corrida e da Disparada; os sons da entrada e da vitória uma vez por quadro de
  // animação (o passo também roda na pausa de impacto, por isso a chave anim:quadro fica guardada na vista)
  'frame.zebunda'(F, view) {
    const S = zbnFxS(view);
    if (!S) return;
    const key = F.anim + ':' + F.af, fresh = view.zbnFxKey !== key;
    view.zbnFxKey = key;
    view.zbnFxT = (view.zbnFxT || 0) + 1;
    if (F.st === 'run' && view.zbnFxT % 9 === 0) { zbnFxDustBurst(F.x - F.face * 20, -6, 2, -90, 60, { spread: 80 }); zbnFxHoofPrint(F.x - F.face * 10, F.face, 0.3); }
    if (zbnInSF(F) && F.zbnAct && !F.zbnHit && view.zbnFxT % 2 === 0) zbnFxDustBurst(F.x - F.face * 26, -4, F.zbnLong ? 2 : 1, F.face > 0 ? 180 : 0, 140, { spread: 40, size: 12 });
    if (fresh) zbnFxAnimCue(F, S);
  },
  'land.zebunda'(F, view, e) {
    const v = (e && e.v) || 0;
    if (v < 700) return;
    zbnFxHoofPrint(F.x - 12, F.face, 0.5); zbnFxHoofPrint(F.x + 12, F.face, 0.5);
    zbnFxDust(F.x, 6 + Math.round(v / 500), 0, -6);
    if (v > 1600) Decals.crack(F.x, 30, 4, 0);
    Sound.sfx('zbnSlam', clamp(v / 3200, 0.2, 0.6));
  },
  'jump.zebunda'(F, view, e) {
    // o segundo pulo sai do ar: um sopro de poeira nos cascos e a bufada do esforço, sem pó no chão
    if (e && e.n >= 2) { Effects.spawn('zbnFxBreath', { p: [F.x, F.y - 6], dir: 90, n: 3, spread: 70, speed: 160, size: 10, life: 0.4 }); Sound.sfx('zbnHuff', 0.4, { pitch: 1.15 }); return; }
    zbnFxDust(F.x, 5, 0, -6); Sound.sfx('zbnScuff', 0.25);
  },
  'dash.zebunda'(F) { zbnFxDust(F.x - F.face * 20, 6, -F.face, -6); zbnFxHoofPrint(F.x - F.face * 10, F.face, 0.4); Sound.sfx('zbnClop', 0.3, { pitch: 0.9 }); },

  // o preparo: o casco de trás empurra o chão
  zbnPushFx(F, view) { const S = zbnFxS(view); if (!S) return; zbnFxDustBurst(S.fB[0], -4, 4, F.face > 0 ? 180 : 0, 160, { spread: 50 }); Sound.sfx('zbnScuff', 0.25); },
  // o soco: a faixa creme segue o punho
  zbnPunchFx(F, view) { zbnFxTrailOf(view, /^(L2|LB|LB2)$/.test(F.mv || '') ? 'hB' : 'hF'); Sound.sfx('zbnWrap', 0.35); },
  // a bufada de esforço
  zbnHuffFx(F, view) { zbnFxBreathAt(F, zbnFxS(view), F.face > 0 ? 40 : 140, { n: 2 }); Sound.sfx('zbnHuff', 0.45); },
  // o pilão: as duas faixas descem juntas
  zbnPestleFx(F, view) { zbnFxTrailOf(view, 'hF', { w: 9 }); zbnFxTrailOf(view, 'hB', { w: 9 }); Sound.sfx('zbnSwish', 0.5, { pitch: 0.75 }); },
  // a arrancada da ombrada: pó atrás, a pegada e as linhas
  zbnRushFx(F) {
    zbnFxDust(F.x - F.face * 30, 9, -F.face, -6, { speed: 320 });
    Effects.spawn('speedlines', { dir: F.face, life: 0.16, n: 6, alpha: 0.22 });
    zbnFxHoofPrint(F.x - F.face * 10, F.face);
    Sound.sfx('zbnScuff', 0.4);
  },
  zbnShoveFx(F, view) {
    const S = zbnFxS(view), p = S ? S.sh : [F.x + F.face * 40, F.y - 140];
    Effects.spawn('ring', { p: [p[0] + F.face * 30, p[1]], r0: 14, r1: 90, w: 5, squash: 0.55, color: ZBN_FX_CREAM_RGB, life: 0.18 });
    Sound.sfx('zbnSwish', 0.45, { pitch: 0.9 });
  },
  zbnUpperFx(F, view) { zbnFxTrailOf(view, 'hF', { w: 8 }); const S = zbnFxS(view); if (S) zbnFxClods(S.fF[0], -4, 4, -90, 260, 4); Sound.sfx('zbnSwish', 0.45, { pitch: 1.2 }); },
  zbnHoofFx(F, view) { zbnFxTrailOf(view, 'fF', { w: 6, col: '#A67C4E' }); Sound.sfx('zbnSwish', 0.4, { pitch: 1.1 }); },
  // a rasteira de lama: as bolotas raspam o chão e deixam a mancha
  zbnMudFx(F) {
    const x = F.x + F.face * 60;
    zbnFxClods(x, -4, 8, F.face > 0 ? -25 : -155, 380, 5, { mud: 1, spread: 50 });
    zbnFxMudStain(x, 26);
    Sound.sfx('zbnSquelch', 0.55);
  },
  // a fungada (na Disparada o zbnInicio já tocou a fungada; aqui só a baforada)
  zbnSnortFx(F, view) {
    zbnFxBreathAt(F, zbnFxS(view), F.face > 0 ? 20 : 160, { n: 3, spread: 18, speed: 200, size: 6, life: 0.4 });
    if (F.mv !== 'SF') Sound.sfx('zbnSnort', 0.6);
  },
  // o casco de trás raspa o chão como touro
  zbnScrapeFx(F, view) {
    const S = zbnFxS(view), x = S ? S.fB[0] : F.x - F.face * 40;
    zbnFxClods(x, -4, 6, F.face > 0 ? -150 : -30, 360, 4, { spread: 50 });
    zbnFxDust(x, 6, -F.face, -4);
    Decals.skid(x, 30, -F.face);
    Sound.sfx('zbnScrape', 0.6);
  },
  // o arranque da Disparada: o chão explode atrás, o anel rente e as linhas
  zbnLaunchFx(F) {
    const x = F.x - F.face * 30;
    zbnFxDust(x, 14, -F.face, -6, { speed: 480, size: 15 });
    zbnFxClods(x, -4, 8, F.face > 0 ? -160 : -20, 460, 5, { spread: 40 });
    Effects.spawn('ring', { p: [F.x - F.face * 20, -30], r0: 10, r1: 110, w: 5, squash: 0.4, color: ZBN_FX_DUSTS_RGB, life: 0.24 });
    Effects.spawn('speedlines', { dir: F.face, life: 0.3, n: 8, alpha: 0.26 });
    zbnFxHoofPrint(x, F.face, 0.6);
    Sound.sfx('zbnLaunch', 0.9);
  },
  // cada passada da Disparada: a pegada, o pó e o casco que acelera (o tom e o peso sobem); com a armadura, faíscas ocre
  zbnStrideFx(F) {
    if (F.zbnHit) return;
    const i = Math.max(0, ZBN_FX_STRIDES.indexOf(F.mf)), x = F.x - F.face * 12;
    zbnFxHoofPrint(x, F.face, 0.5);
    zbnFxDustBurst(x, -4, 3 + (i >> 1), F.face > 0 ? 200 : -20, 180 + i * 30, { spread: 50, size: 11 });
    if (i >= 3) zbnFxClods(x, -4, 2 + (i >> 1), F.face > 0 ? -160 : -20, 300 + i * 20, 3.5, { spread: 40 });
    if (F.armorT > 0) Particles.burst(PT.SPARK, x, -6, 3, { dir: F.face > 0 ? 200 : -20, spread: 50, speed: 320, size: 2.4, life: 0.25, drag: 3, rgb: ZBN_FX_OCHRE_ARR });
    Sound.sfx('zbnClop', 0.35 + i * 0.07, { pitch: 0.85 + i * 0.06 });
  },
  // a fuçada: o focinho joga um arco de terra para a frente
  zbnDirtArcFx(F, view) {
    const S = zbnFxS(view), p = S ? zbnFxSnoutOf(F, S) : [F.x + F.face * 60, -40];
    zbnFxClods(p[0], p[1], 10, F.face > 0 ? -35 : -145, 560, 5, { spread: 40 });
    zbnFxDust(F.x + F.face * 50, 6, F.face, -4);
    Sound.sfx('zbnShovel', 0.7);
  },
  // o breque de barro: os dois cascos arrastam, a lama espirra para a frente e mancha o chão
  zbnSkidFx(F) {
    zbnFxClods(F.x + F.face * 30, -4, 9, F.face > 0 ? -25 : -155, 420, 4.5, { mud: 1, spread: 40 });
    zbnFxMudStain(F.x, 40);
    zbnFxDust(F.x + F.face * 20, 8, F.face, -4, { rgb: ZBN_FX_MUD_RGB });
    Sound.sfx('zbnScuff', 0.5);
    Sound.sfx('zbnSquelch', 0.5);
  },
  // presas ao alto: o crescente creme sobe pelo focinho
  zbnTuskFx(F, view) {
    const S = zbnFxS(view);
    if (!S) return;
    const p = zbnFxSnoutOf(F, S);
    zbnFxArcAt(p[0] - F.face * 10, p[1] + 10, F.face, 56, 70, -80, 14, { life: 0.24 });
    Sound.sfx('zbnSwish', 0.5, { pitch: 1.35 });
  },
  // o coice: a terra segue os dois cascos
  zbnBuckFx(F, view) {
    zbnFxTrailOf(view, 'fF', { w: 6, col: '#A67C4E' }); zbnFxTrailOf(view, 'fB', { w: 6, col: '#A67C4E' });
    zbnFxDust(F.x, 8, 0, -4);
    Sound.sfx('zbnSwish', 0.5, { pitch: 0.9 });
  },
  // o ombro enterra no chão: racha, a terra sobe e a câmera treme
  zbnQuakeFx(F) {
    const x = F.x + F.face * 70;
    Effects.spawn('zbnFxCrack', { x, n: 6, w: 160, life: 1.4 });
    Decals.crack(x, 60, 6, 3);
    zbnFxDust(x, 16, 0, -6, { size: 15 });
    zbnFxClods(x, -6, 12, -90, 520, 6, { spread: 80 });
    Camera.shake(9, 0.3);
    if (zbnFxK4()) { Kairos.wave(x, -20, { amp: 16, r: 260, life: 0.3 }); Kairos.debris('zbnClod', x, -10, 5, { speed: 540, size: 8, spread: 120, dir: -90, color: 0x8a6440, life: 1.2 }); }
    Sound.sfx('zbnSlam', 0.9);
  },
  // o abraço abre: os dois arcos dos braços
  zbnHugFx(F, view) {
    const S = zbnFxS(view), c = S ? [S.sh[0] + F.face * 50, S.sh[1] + 20] : [F.x + F.face * 60, F.y - 120];
    zbnFxArcAt(c[0], c[1], F.face, 60, -100, -10, 12, { life: 0.2 });
    zbnFxArcAt(c[0], c[1], F.face, 60, 100, 10, 12, { life: 0.2 });
    Sound.sfx('zbnSwish', 0.45, { pitch: 0.7 });
  },
  zbnBellyFx(F, view) {
    const S = zbnFxS(view), p = S ? [lerp(S.hip[0], S.sh[0], 0.4) + F.face * 40, lerp(S.hip[1], S.sh[1], 0.4)] : [F.x + F.face * 50, F.y - 90];
    Effects.spawn('zbnFxRipple', { p, face: F.face, r: 24, grow: 50, n: 2, life: 0.22 });
    Sound.sfx('zbnSwish', 0.4, { pitch: 0.75 });
  },
  // o mergulho de barriga: o rastro claro do corpo que cai
  zbnDiveFx(F, view) { zbnFxTrailOf(view, 'hip', { w: 14, n: 8, col: 'rgba(243,223,182,0.75)', life: 0.32 }); Sound.sfx('zbnSwish', 0.55, { pitch: 0.6 }); },
  // o pouso na poça: a coroa de lama, a mancha e o tranco
  zbnSplashFx(F) {
    zbnFxClods(F.x, -6, 14, -90, 520, 6, { mud: 1, spread: 150 });
    zbnFxMudStain(F.x, 70, 0.6);
    Effects.spawn('ring', { p: [F.x, -2], r0: 14, r1: 150, w: 6, squash: 0.2, color: ZBN_FX_MUD_RGB, life: 0.3 });
    zbnFxDust(F.x, 10, 0, -6, { rgb: ZBN_FX_MUD_RGB });
    Sound.sfx('zbnSquelch', 0.7);
    Sound.sfx('zbnSlam', 0.5);
    Camera.shake(6, 0.2);
  },
  zbnSnoutFx(F, view) { zbnFxBreathAt(F, zbnFxS(view), F.face > 0 ? -10 : 190, { n: 2, speed: 220, life: 0.35 }); Sound.sfx('zbnHuff', 0.4, { pitch: 1.3 }); },
  // o pisão de tamanco: os dois cascos descem com o rastro de terra
  zbnClogFx(F, view) { zbnFxTrailOf(view, 'fF', { w: 7, col: '#A67C4E' }); zbnFxTrailOf(view, 'fB', { w: 7, col: '#A67C4E' }); Sound.sfx('zbnSwish', 0.5, { pitch: 0.7 }); },
  // o pouso do pisão: racha, as duas pegadas e o anel rente ao chão
  zbnThudFx(F) {
    Effects.spawn('zbnFxCrack', { x: F.x, n: 4, w: 100, life: 1 });
    zbnFxHoofPrint(F.x - 12, F.face, 0.6); zbnFxHoofPrint(F.x + 12, F.face, 0.6);
    zbnFxDust(F.x, 12, 0, -6);
    Effects.spawn('ring', { p: [F.x, -2], r0: 12, r1: 140, w: 6, squash: 0.2, color: ZBN_FX_DUSTS_RGB, life: 0.3 });
    Camera.shake(7, 0.2);
    Sound.sfx('zbnSlam', 0.8);
  },
});
