// Efeitos do Constantino. Linguagem própria: tudo opaco, com contorno de tinta, porque os cenários são claros. Impactos de
// briga (estrela de nanquim com miolo cor de papel), a garrafa que estoura em cacos 3D, o sinal carimbado no ar, sigilos que
// se riscam no chão em traço de nanquim, mãos de sombra, rostos que gritam, a tela que escurece um instante. O sangue dele
// é físico: gotas 3D que caem e mancham o chão. O supremo fica em constantino-demon.js.
'use strict';

const CTN_INK = '#0c0709', CTN_RED = '#b3122a', CTN_PAPER = '#ece1c8', CTN_RIM = '#7c0d1b';
const CTN_INK_RGB = [22, 3, 9], CTN_PAPER_RGB = [236, 222, 192];
const CTN_GLASS_COLORS = [0x34502c, 0x4d7240, 0xb08a3e, 0xe4d9bb];
const CTN_BLOOD_COLORS = [0x8f0f1e, 0xb3122a, 0x6e0a16];

Kairos.defineKind('ctnButt', T => { const g = new T.CylinderGeometry(0.18, 0.18, 1.6, 6); g.rotateZ(Math.PI / 2); return g; });
Kairos.defineKind('ctnCard', T => new T.BoxGeometry(1.4, 0.95, 0.05));
Kairos.defineKind('ctnBone', T => {
  const s = new T.Shape();
  s.moveTo(-1, -0.14); s.lineTo(0.92, -0.2); s.lineTo(1.08, -0.42); s.lineTo(1.24, -0.1); s.lineTo(1.2, 0.26); s.lineTo(0.9, 0.2); s.lineTo(-1, 0.14); s.lineTo(-1.24, 0.34); s.lineTo(-1.3, -0.3); s.closePath();
  return new T.ExtrudeGeometry(s, { depth: 0.22, bevelEnabled: false });
});

Object.assign(PROJ_SFX, { ctnCard: 'ctnCard', ctnCellar: 'ctnClaim', ctnRiser: 'ctnClaim', ctnTremor: 'ctnClaim' });
Object.assign(MVFX_SFX, {
  ctnBottleOut: ['ctnBottleOut', 1], ctnSwing: ['whoosh', 0.9], ctnSignCast: ['ctnScratch', 0.6], ctnAirSign: ['ctnInk', 0.5], ctnUpInk: ['ctnInk', 0.5],
  ctnFlickFx: ['ctnFlick', 0.9], ctnDash: ['dash', 0.9], ctnSealFx: ['whoosh', 0.8], ctnScratch: ['ctnScratch', 0.9], ctnScuff: ['dash', 0.4], ctnCoatSnap: ['whoosh', 0.6],
  ctnFloorCrack: ['stomp', 0.9], ctnFloorHands: ['ctnClaim', 0.6], ctnAshFx: ['ctnBurn', 0.5], ctnSignBreak: ['shatter', 0.5], ctnNapeFx: ['ctnGrab', 0.7], ctnCollarFx: ['ctnGrab', 0.6],
  ctnNooseFx: ['ctnWhisper', 0.8], ctnShadowIn: ['ctnWhisper', 0.8], ctnShadowOut: ['ctnClaim', 0.5], ctnStepHand: ['ctnClaim', 0.6], ctnSlideFx: ['skid', 0.8], ctnStompFx: ['ctnStomp', 0.7],
  ctnPalmOffer: ['ctnCut', 0.5], ctnCardFx: ['ctnCard', 0.6],
  ctnXBlade: ['ctnCut', 1], ctnXDrip: ['ctnDrip', 1], ctnXPressFx: ['ctnPay', 1],
});
Object.assign(ELEMENT_SFX, { ctnGlass: 'ctnGlass', ctnHuge: 'ctnPunchBig' });

// ---------- peças de desenho ----------
// traço de nanquim: a largura respira ao longo do caminho, como pena apoiada
function ctnInkPath(ctx, pts, w, col, rr) {
  ctx.strokeStyle = col; ctx.lineCap = 'round';
  for (let i = 1; i < pts.length; i++) {
    ctx.lineWidth = w * (0.55 + rr() * 0.9);
    poly(ctx, [pts[i - 1], pts[i]]); ctx.stroke();
  }
}
// rosto de sombra: alongado, olhos vazios, boca aberta num grito com dentes finos. x, y = centro; f = para onde olha
function ctnShadowFace(ctx, x, y, r, open, t, f = 1, alpha = 1) {
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(x, y); ctx.scale(f, 1);
  const w = Math.sin(t * 9) * 0.03;
  // fiapos de sombra atrás da cabeça
  ctx.fillStyle = CTN_INK;
  for (let i = 0; i < 5; i++) {
    const a = Math.PI * (0.72 + i * 0.14), L = r * (1.5 + Math.sin(t * 7 + i * 1.7) * 0.3);
    ctx.beginPath(); ctx.moveTo(Math.cos(a - 0.2) * r * 0.7, Math.sin(a - 0.2) * r * 0.8); ctx.quadraticCurveTo(Math.cos(a) * L * 0.8, Math.sin(a) * L * 0.8 + Math.sin(t * 8 + i) * r * 0.2, Math.cos(a) * L * 1.5, Math.sin(a) * L * 1.1); ctx.lineTo(Math.cos(a + 0.2) * r * 0.7, Math.sin(a + 0.2) * r * 0.8); ctx.closePath(); ctx.fill();
  }
  // máscara cor de osso sujo, com o queixo caído: quanto mais abre, mais comprida
  const j = r * (0.9 + open * 0.85);
  const skull = [[-r * 0.66, -r * 0.52], [-r * 0.3, -r * 1.02], [r * 0.34, -r * 1.04], [r * (0.72 + w), -r * 0.44], [r * 0.62, r * 0.1], [r * 0.46, j], [-r * 0.02, j + r * 0.14], [-r * 0.42, j * 0.76], [-r * 0.64, r * 0.1]];
  ctnFill(ctx, skull, '#a89e8c', CTN_INK, 3.2);
  ctnFill(ctx, [[-r * 0.64, r * 0.1], [-r * 0.66, -r * 0.52], [-r * 0.3, -r * 1.02], [-r * 0.1, -r * 0.5], [-r * 0.16, r * 0.1], [-r * 0.16, j * 0.8], [-r * 0.42, j * 0.76]], '#6f6657', null);
  // órbitas vazias, fundas, com um ponto vermelho lá dentro
  ctx.fillStyle = CTN_INK;
  ctx.beginPath(); ctx.ellipse(-r * 0.16, -r * 0.3, r * 0.2, r * 0.32, 0.25, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.ellipse(r * 0.32, -r * 0.3, r * 0.17, r * 0.3, -0.25, 0, TAU); ctx.fill();
  ctx.fillStyle = '#e0261c';
  circle(ctx, -r * 0.13, -r * 0.26, r * 0.045); ctx.fill();
  circle(ctx, r * 0.34, -r * 0.26, r * 0.045); ctx.fill();
  // nariz de caveira e rachadura
  ctnFill(ctx, [[r * 0.1, -r * 0.1], [r * 0.2, r * 0.06], [r * 0.02, r * 0.06]], CTN_INK, null);
  ctx.strokeStyle = 'rgba(12,7,9,0.8)'; ctx.lineWidth = 1.6;
  poly(ctx, [[r * 0.06, -r * 1.02], [r * 0.14, -r * 0.72], [r * 0.02, -r * 0.56]]); ctx.stroke();
  // a boca: um buraco preto com dentes finos, do tamanho do grito
  const my = r * 0.2, mh = r * (0.2 + open * 0.68), mw = r * (0.32 + open * 0.08);
  ctx.fillStyle = CTN_INK;
  ctx.beginPath(); ctx.ellipse(r * 0.08, my + mh * 0.5, mw, mh, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#7c0d1b';
  ctx.beginPath(); ctx.ellipse(r * 0.08, my + mh * 0.72, mw * 0.56, mh * 0.34, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#e4dbc6';
  for (let i = -2; i <= 2; i++) {
    const tx = r * 0.08 + i * mw * 0.34;
    poly(ctx, [[tx - mw * 0.13, my - mh * 0.12], [tx, my + mh * 0.26], [tx + mw * 0.13, my - mh * 0.12]]); ctx.closePath(); ctx.fill();
    poly(ctx, [[tx - mw * 0.13, my + mh * 1.1], [tx, my + mh * 0.76], [tx + mw * 0.13, my + mh * 1.1]]); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}
// respingo de nanquim: mancha irregular com pingos em volta
function ctnBlot(ctx, x, y, r, rr, col) {
  ctx.fillStyle = col;
  ctx.beginPath();
  const n = 11;
  for (let i = 0; i <= n; i++) {
    const a = i / n * TAU, q = r * (0.72 + rr() * 0.52), px = x + Math.cos(a) * q, py = y + Math.sin(a) * q;
    if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py);
  }
  ctx.closePath(); ctx.fill();
  for (let i = 0; i < 6; i++) { const a = rr() * TAU, d = r * (1.2 + rr() * 1.1); circle(ctx, x + Math.cos(a) * d, y + Math.sin(a) * d, r * (0.06 + rr() * 0.14)); ctx.fill(); }
}

// ---------- efeitos com forma ----------
// estrela de briga: dente de serra opaco em tinta, papel e miolo vermelho
FXD.ctnStar = {
  life: 0.18,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), rr = rng(e.seed);
    const R = e.size * (0.65 + 0.5 * Ease.o(Math.min(1, k * 3))) * (k > 0.65 ? 1 - (k - 0.65) * 1.6 : 1);
    const n = e.spikes || 9, rot = rr() * TAU;
    const shape = (rad, inn) => {
      const q = [];
      for (let i = 0; i < n * 2; i++) {
        const a = rot + i / (n * 2) * TAU, d = i % 2 ? rad * inn : rad * (0.75 + rr() * 0.5);
        q.push([x + Math.cos(a) * d, y + Math.sin(a) * d]);
      }
      return q;
    };
    ctnFill(ctx, shape(R, 0.44), CTN_INK, null);
    ctnFill(ctx, shape(R * 0.72, 0.5), e.color || CTN_PAPER, null);
    if (e.core !== null) ctnFill(ctx, shape(R * 0.34, 0.6), e.core || CTN_RED, null);
  },
};
// carimbo do sinal: anel com o triângulo, batido em nanquim e sumindo; gira um pouco no nascimento
function ctnSignGeom(ctx, r, heat) {
  ctx.lineCap = 'round';
  ctx.strokeStyle = CTN_INK; ctx.lineWidth = r * 0.2;
  circle(ctx, 0, 0, r); ctx.stroke();
  ctx.strokeStyle = heat; ctx.lineWidth = r * 0.09;
  circle(ctx, 0, 0, r); ctx.stroke();
  ctx.strokeStyle = CTN_INK; ctx.lineWidth = r * 0.14;
  for (let i = 0; i < 3; i++) { const a = -Math.PI / 2 + i * TAU / 3, b = a + TAU / 3; poly(ctx, [[Math.cos(a) * r, Math.sin(a) * r], [Math.cos(b) * r, Math.sin(b) * r]]); ctx.stroke(); }
  ctx.strokeStyle = CTN_PAPER; ctx.lineWidth = r * 0.05;
  for (let i = 0; i < 3; i++) { const a = -Math.PI / 2 + i * TAU / 3, b = a + TAU / 3; poly(ctx, [[Math.cos(a) * r, Math.sin(a) * r], [Math.cos(b) * r, Math.sin(b) * r]]); ctx.stroke(); }
  ctx.fillStyle = heat;
  circle(ctx, 0, 0, r * 0.14); ctx.fill();
}
FXD.ctnAirGlyph = {
  life: 0.5,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env);
    const r = (e.r || 38) * (1 + Ease.o(Math.min(1, k * 4)) * 0.14);
    ctx.globalAlpha = k > 0.6 ? (1 - k) / 0.4 : 1;
    ctx.translate(x, y); ctx.rotate(e.a0 + k * 1.2);
    ctnSignGeom(ctx, r, e.heat || '#c1182c');
  },
};
// mãos que sobem do chão num ponto: quem viu, viu. follow opcional
FXD.ctnHandsUp = {
  life: 0.7,
  draw(ctx, e, age, env) {
    const x = e.follow ? e.follow(env) : e.x, n = e.n || 3, H = e.H || 170;
    ctx.save();
    for (let i = 0; i < n; i++) {
      const u = n > 1 ? i / (n - 1) - 0.5 : 0, t = Math.max(0, age - i * 0.03);
      const up = t < 0.14 ? Ease.back(t / 0.14) : t > e.life - 0.2 ? (e.life - t) / 0.2 : 1;
      const close = clamp((t - 0.08) / 0.2, 0, 1);
      ctnShadowHand(ctx, x + u * (e.spread || 120), 2, H * (1 - Math.abs(u) * 0.3), e.w || 15, Math.max(0, up), close, e.seed + i * 7, u * 0.7);
    }
    ctx.restore();
  },
};
// mãos segurando os tornozelos de quem pisou no sigilo
FXD.ctnAnkleHands = {
  life: 1,
  draw(ctx, e, age, env) {
    const D = env.M.fighters[e.target];
    if (D.st !== 'hitstun' && age > 0.2) { e.life = Math.min(e.life, age + 0.15); }
    const up = Math.min(1, age / 0.1), t = env.time;
    ctnShadowHand(ctx, D.x - 16, 2, 86, 12, up, 0.85, 3, 0.18 + Math.sin(t * 9) * 0.05);
    ctnShadowHand(ctx, D.x + 16, 2, 92, 12, up, 0.85, 11, -0.2 + Math.sin(t * 8) * 0.05);
    ctnShadowHand(ctx, D.x + 2, 2, 62, 10, up, 0.9, 23, Math.sin(t * 7) * 0.06);
  },
};
// sigilo no chão: risca-se aos poucos em nanquim, em perspectiva de piso; armado, a linha acesa pulsa
FXD.ctnFloorSigil = {
  layer: 'back', life: 20,
  step(e, age, env) {
    if (e.cine) {
      const c = env.M.cine;
      if (c && c.f < e.until) { e.t = c.f - e.f0; return; }
    } else {
      const P = env.M.projectiles.find(q => q.id === e.pid);
      if (P) { e.t = P.t; e.gone = false; return; }
    }
    if (!e.gone) { e.gone = true; e.life = age + 0.35; e.end = age; }
  },
  draw(ctx, e, age, env) {
    const rr = rng(e.seed), r = e.r * 1.42, armT = e.arm, t = e.t === undefined ? 0 : e.t;
    const k = clamp(t / armT, 0, 1), fade = e.gone ? clamp(1 - (age - e.end) / 0.35, 0, 1) : 1, armed = t >= armT;
    ctx.globalAlpha = fade;
    ctx.translate(e.x, 2); ctx.scale(1, 0.2);
    const col = armed ? (e.paid ? '#c1182c' : '#120809') : '#120809', w = 5 + (e.paid ? 2 : 0);
    const arc = (R, a0, a1, q) => { const N = Math.max(2, Math.round(26 * q)), out = []; for (let i = 0; i <= N; i++) { const a = a0 + (a1 - a0) * q * (i / N); out.push([Math.cos(a) * R, Math.sin(a) * R]); } return out; };
    // sombra de tinta embaixo de tudo, para ler em chão claro
    if (armed) { ctx.fillStyle = `rgba(30,6,10,${0.32 + Math.sin(env.time * 7) * 0.05})`; circle(ctx, 0, 0, r * 1.04); ctx.fill(); }
    const stroke = (pts, wd, c) => ctnInkPath(ctx, pts, wd, c, rr);
    stroke(arc(r, -1.2, -1.2 + TAU, clamp(k * 1.5, 0, 1)), w * 1.5, CTN_INK);
    stroke(arc(r, -1.2, -1.2 + TAU, clamp(k * 1.5, 0, 1)), w * 0.55, armed ? '#d41f34' : '#3a0b13');
    if (k > 0.2) {
      stroke(arc(r * 0.72, 2.2, 2.2 - TAU, clamp((k - 0.2) * 1.8, 0, 1)), w * 1, col);
      // triângulo e riscos do sinal
      const q = clamp((k - 0.4) * 2.2, 0, 1), N = Math.floor(q * 3 + 0.001);
      for (let i = 0; i < 3; i++) {
        const a = -Math.PI / 2 + i * TAU / 3 + 0.3, b = a + TAU / 3;
        const A = [Math.cos(a) * r * 0.72, Math.sin(a) * r * 0.72], B = [Math.cos(b) * r * 0.72, Math.sin(b) * r * 0.72];
        if (i > N) continue;
        const u = i < N ? 1 : (q * 3) % 1;
        stroke([A, [lerp(A[0], B[0], u), lerp(A[1], B[1], u)]], w * 0.9, col);
      }
    }
    // marcas em volta, como letras de um alfabeto ruim
    for (let i = 0; i < 12; i++) {
      const a = i / 12 * TAU, v = rr(), v2 = rr();
      if (k < i / 12) continue;
      const R0 = r * 0.8, R1 = r * (0.92 + v * 0.04);
      stroke([[Math.cos(a) * R0, Math.sin(a) * R0], [Math.cos(a + (v2 - 0.5) * 0.14) * R1, Math.sin(a + (v2 - 0.5) * 0.14) * R1]], 3.4, CTN_INK);
    }
  },
};
// a roda da cobrança: nasce sob os pés, com o aviso, dedos saindo da borda e um vermelho que fecha
FXD.ctnDemandRing = {
  layer: 'back', life: 2.2,
  step(e, age, env) {
    const P = env.M.projectiles.find(q => q.type === 'ctnDemand' && q.id === e.pid);
    if (P) { e.x = P.x; e.t = P.t; }
    else if (!e.gone) { e.gone = true; e.life = age + 0.18; }
  },
  draw(ctx, e, age, env) {
    if (e.x === undefined) return;
    const t = e.t || 0, k = clamp(t / CTN_DEMAND_WARN, 0, 1), R = CTN_DEMAND_R;
    const pulse = 0.5 + 0.5 * Math.sin(env.time * (8 + k * 16));
    const fadeOut = e.gone ? 0.5 : 1;
    ctx.save();
    ctx.globalAlpha = Math.min(1, age / 0.1) * fadeOut;
    ctx.translate(e.x, 2); ctx.scale(1, 0.2);
    ctx.fillStyle = `rgba(16,4,8,${0.55 + k * 0.3})`;
    circle(ctx, 0, 0, R); ctx.fill();
    ctx.lineCap = 'round';
    ctx.strokeStyle = CTN_INK; ctx.lineWidth = 12; circle(ctx, 0, 0, R); ctx.stroke();
    ctx.strokeStyle = `rgb(${(150 + pulse * 90) | 0},16,${(30 + pulse * 20) | 0})`; ctx.lineWidth = 5;
    circle(ctx, 0, 0, R); ctx.stroke();
    // o anel de dentro aperta até encostar na borda quando as mãos saem
    ctx.strokeStyle = '#ede0c6'; ctx.lineWidth = 4;
    circle(ctx, 0, 0, R * (1 - k)); ctx.stroke();
    ctx.restore();
    // dedos saindo da borda, mais altos conforme chega a hora
    const h = 8 + k * k * 40;
    for (let i = 0; i < 6; i++) {
      const a = i / 6 * TAU + 0.4, x = e.x + Math.cos(a) * R * 0.92, y = 2 + Math.sin(a) * R * 0.18;
      ctnShadowHand(ctx, x, y, h, 5.4, 1, 0.1, 40 + i * 3, Math.cos(a) * 0.28 + Math.sin(env.time * 9 + i) * 0.08);
    }
  },
};
// a tela escurece um instante: todo o fundo fica preto e rostos abrem nas bordas (atrás dos lutadores)
FXD.ctnDread = {
  layer: 'back', life: 0.7,
  draw(ctx, e, age, env) {
    const k = age / e.life, a = (e.a || 0.6) * (k < 0.14 ? k / 0.14 : Math.pow(1 - (k - 0.14) / 0.86, 1.3));
    const V = env.V, c = env.cam;
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = `rgba(4,2,4,${a})`;
    ctx.fillRect(V.x, V.y, V.w, V.h);
    ctx.restore();
    const n = e.faces || 0;
    if (!n) return;
    const rr = rng(e.seed), halfW = V.w / 2 / c.s, halfH = V.h / 2 / c.s;
    for (let i = 0; i < n; i++) {
      const side = i % 2 ? 1 : -1, x = c.x + side * halfW * (0.62 + rr() * 0.3), y = c.y - halfH * 0.7 + rr() * halfH * 1.2, r = (28 + rr() * 34);
      const on = clamp((k - 0.04 - i * 0.03) * 7, 0, 1) * clamp((1 - k) * 2.2, 0, 1);
      ctnShadowFace(ctx, x, y, r, 0.4 + Math.sin(env.time * 11 + i) * 0.3 + 0.3, env.time + i, -side, on);
    }
  },
};
// a poça da própria sombra, de onde ele afunda ou sai
FXD.ctnShadowPool = {
  layer: 'back', life: 0.6,
  draw(ctx, e, age) {
    const k = age / e.life, up = k < 0.25 ? k / 0.25 : (1 - k) / 0.75, rr = rng(e.seed);
    ctx.translate(e.x, 2); ctx.scale(1, 0.2);
    ctx.fillStyle = CTN_INK;
    ctx.beginPath();
    for (let i = 0; i <= 18; i++) { const a = i / 18 * TAU, q = 92 * up * (0.78 + rr() * 0.4); if (i) ctx.lineTo(Math.cos(a) * q, Math.sin(a) * q); else ctx.moveTo(Math.cos(a) * q, Math.sin(a) * q); }
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = CTN_RIM; ctx.lineWidth = 4; ctx.stroke();
  },
};
// fita de fumaça que aperta o pescoço de quem foi laçado
FXD.ctnNoose = {
  life: 0.5,
  draw(ctx, e, age, env) {
    const D = env.M.fighters[e.target], A = G_ctnView(env, e.slot), V = G_ctnView(env, e.target);
    if (!A || !V || !A.S || !V.S) return;
    const S = A.S, a = S.sigil || S.hF, b = V.S.neck, k = age / e.life, rr = rng(e.seed + Math.floor(age * 30));
    ctx.lineCap = 'round';
    const pts = catmullPts([a, [lerp(a[0], b[0], 0.5) + (rr() - 0.5) * 18, lerp(a[1], b[1], 0.5) - 8 + (rr() - 0.5) * 18], b], 4);
    ctx.globalAlpha = 1 - k * 0.5;
    ctx.fillStyle = '#3d3d46'; taper(ctx, pts, 5, 9); ctx.fill();
    ctx.fillStyle = '#9b9ba6'; taper(ctx, pts, 2, 4); ctx.fill();
    ctx.strokeStyle = '#2c2c34'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.ellipse(b[0], b[1], 16, 6, 0.2, 0, TAU); ctx.stroke();
    ctx.strokeStyle = '#a8a8b2'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(b[0], b[1], 16, 6, 0.2, 0, TAU); ctx.stroke();
    void D;
  },
};
function G_ctnView(env, slot) { return typeof G !== 'undefined' && G.views ? G.views[slot] : null; }
// mão de sombra que sobe embaixo do pé dele: a escada
FXD.ctnStepArm = {
  life: 0.55,
  draw(ctx, e, age, env) {
    const F = env.M.fighters[e.slot], k = age / e.life;
    const yTop = F.y + 2, up = k < 0.2 ? Ease.back(k / 0.2) : k > 0.75 ? (1 - k) / 0.25 : 1;
    ctnShadowHand(ctx, e.x, 2, Math.max(40, -yTop + 22), 18, up, 0.18, e.seed, (F.x - e.x) * 0.0012);
  },
};
// número flutuante da dívida: o preço pago (vermelho) ou o abatido (papel)
FXD.ctnTag = {
  life: 0.9,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env);
    ctx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : 1;
    ctx.font = `700 ${e.size || 22}px "Bebas Neue", Impact, sans-serif`;
    ctx.textAlign = 'center';
    ctx.lineWidth = 5; ctx.strokeStyle = CTN_INK; ctx.lineJoin = 'round';
    ctx.strokeText(e.text, x, y - k * 34);
    ctx.fillStyle = e.color || '#e8e0cc';
    ctx.fillText(e.text, x, y - k * 34);
  },
};

// ---------- impactos ----------
function ctnBloodBurst(x, y, n, dir, speed = 560, spread = 90) {
  bloodSpray(x, y, Math.max(1, Math.round(n * 0.7)), dir, speed, spread);
  if (typeof Kairos === 'undefined' || !Kairos.gl) return;
  Kairos.debris('drop', x, y, n, {
    dir: dir > 0 ? -28 : 208, spread: spread + 30, speed, size: 7, life: 2.1, colors: CTN_BLOOD_COLORS, z: 40, vz: 120,
    onLand: lx => Decals.blood(lx, 2.6 + Math.random() * 3.2, dir * 180, 480, 155),
  });
}
Object.assign(FXP.hitTypes, {
  ctnPunch: (x, y, dir, big, dmg) => {
    Effects.spawn('ctnStar', { p: [x, y], size: 32 + big * 10, spikes: 8 });
    sparks(x, y, 4, [240, 228, 200], dir, 460);
    ctnBloodBurst(x, y, Math.max(1, Math.round(dmg / 16)), dir, 440);
  },
  ctnPunchBig: (x, y, dir, big, dmg) => {
    Effects.spawn('ctnStar', { p: [x, y], size: 52 + big * 12, spikes: 10 });
    Particles.burst(PT.DUST, x, y, 5, { spread: 360, speed: 180, size: 12, life: 0.4, alpha: 0.3, grow: 1.4, drag: 4, rgb: [90, 80, 70] });
    ctnBloodBurst(x, y, Math.round(2 + dmg / 12), dir, 540);
  },
  ctnKick: (x, y, dir, big, dmg) => {
    Effects.spawn('ctnStar', { p: [x, y], size: 36 + big * 12, spikes: 7, color: '#dcd2bc', core: '#3a2c20' });
    Particles.burst(PT.DUST, x, y, 5, { dir: dir > 0 ? 0 : 180, spread: 70, speed: 240, size: 12, life: 0.42, alpha: 0.32, grow: 1.5, drag: 4, rgb: DUST_RGB });
    ctnBloodBurst(x, y, Math.max(1, Math.round(dmg / 20)), dir, 420);
  },
  // a garrafa estoura: cacos 3D, uísque e sangue
  ctnGlass: (x, y, dir, big, dmg) => {
    Effects.spawn('ctnStar', { p: [x, y], size: 74, spikes: 12, color: '#f2e6c2', core: '#7a9a56' });
    Kairos.debris('shard', x, y, 16, { spread: 300, speed: 760, size: 13, colors: CTN_GLASS_COLORS, life: 1.2, z: 60, vz: 460 });
    Particles.burst(PT.SPARK, x, y, 14, { dir: dir > 0 ? -30 : 210, spread: 110, speed: 620, size: 3.2, life: 0.55, drag: 2, grav: 1400, rgb: [192, 146, 60] });
    ctnBloodBurst(x, y, Math.round(3 + dmg / 14), dir, 600);
    Kairos.chroma(0.4, 0.2);
    Camera.shake(9, 0.3);
    void big;
  },
  // brasa e cinza
  ctnBurn: (x, y, dir, big, dmg) => {
    Effects.spawn('ctnStar', { p: [x, y], size: 40 + big * 14, spikes: 9, color: '#ffc066', core: '#d13a10' });
    Particles.burst(PT.EMBER, x, y, 12, { dir: -60, spread: 170, speed: 320, size: 3.4, life: 0.8, drag: 2, grav: 300, alpha: 1, rgb: [255, 150, 50] });
    Particles.burst(PT.SMOKE, x, y, 5, { dir: -90, spread: 90, speed: 90, size: 15, life: 0.8, alpha: 0.36, grow: 1.8, drag: 2, grav: -40, rgb: [64, 60, 60] });
    bloodSpray(x, y, Math.max(1, Math.round(dmg / 18)), dir, 400);
  },
  // sinal carimbado: o oponente leva um círculo de nanquim na cara
  ctnInk: (x, y, dir, big, dmg) => {
    Effects.spawn('ctnStar', { p: [x, y], size: 42 + big * 12, spikes: 9, color: '#1a0c10', core: '#c1182c' });
    Effects.spawn('ctnAirGlyph', { p: [x, y], r: 30 + big * 12, a0: Math.random() * TAU, life: 0.36 });
    ctnBloodBurst(x, y, Math.max(1, Math.round(dmg / 15)), dir, 480);
  },
  // mãos do chão
  ctnHands: (x, y, dir, big) => {
    Effects.spawn('ctnHandsUp', { x, n: big >= 2 ? 5 : 3, H: big >= 2 ? 230 : 180, spread: big >= 2 ? 170 : 110, w: big >= 2 ? 18 : 15, life: 0.7 });
    Effects.spawn('ctnStar', { p: [x, Math.min(y, -30)], size: 44 + big * 16, spikes: 9, color: '#2a0c12', core: '#c1182c' });
    Decals.crack(x, 44 + big * 16, 6, 2);
    Kairos.debris('rock', x, -4, 7 + big * 3, { speed: 520, size: 10, color: 0x2b2024, spread: 120, z: 40 });
    Kairos.wave(x, -10, { amp: 10 + big * 6, r: 220, life: 0.3 });
    ctnBloodBurst(x, Math.min(y, -40), 3 + big * 2, dir, 420);
  },
  ctnBlood: (x, y, dir, big, dmg) => {
    Effects.spawn('ctnStar', { p: [x, y], size: 58 + big * 16, spikes: 11, color: '#c1182c', core: '#5e0813' });
    ctnBloodBurst(x, y, Math.round(5 + dmg / 8), dir, 660, 160);
  },
  ctnCut: (x, y, dir, big, dmg) => {
    Effects.spawn('slash', { p: [x, y], r: 70, face: dir, a0: -80, a1: 50, color: '236,222,192', life: 0.16 });
    Effects.spawn('ctnStar', { p: [x, y], size: 26, spikes: 6 });
    ctnBloodBurst(x, y, Math.max(2, Math.round(dmg / 12)), dir, 520);
  },
  ctnFaceHit: (x, y, dir, big, dmg) => {
    Effects.spawn('ctnStar', { p: [x, y], size: 70, spikes: 12, color: '#2a0c12', core: '#c1182c' });
    Effects.spawn('ctnFaceFlash', { p: [x, y], f: dir, life: 0.34 });
    ctnBloodBurst(x, y, Math.round(3 + dmg / 12), dir, 480);
  },
  // o fim do combo: quadro de impacto em tinta e papel, sangue e o chão sentindo
  ctnHuge: (x, y, dir, big, dmg) => {
    Kairos.impactFrame(3, { ink: CTN_INK_RGB, paper: CTN_PAPER_RGB });
    Kairos.grade('blood', 0.55, 0.7);
    Effects.spawn('ctnStar', { p: [x, y], size: 110, spikes: 14, color: CTN_PAPER, core: CTN_RED });
    Effects.spawn('ctnAirGlyph', { p: [x, y], r: 34, a0: Math.random() * TAU, life: 0.24 });
    Effects.spawn('ring', { p: [x, y], r0: 16, r1: 200, w: 7, color: '140,18,30', life: 0.32 });
    ctnBloodBurst(x, y, Math.round(8 + dmg / 8), dir, 760, 120);
    Camera.shake(12, 0.34);
  },
});
FXD.ctnFaceFlash = {
  life: 0.34,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env);
    ctnShadowFace(ctx, x + e.f * k * 30, y - 10, (e.r || 46) * (1 + k * 0.3), 1, env.time, e.f, 1 - k * k);
  },
};

// ---------- golpes ----------
const ctnPalmOf = S => (Math.round(S.P[PX.aux]) === 3 ? S.hF : S.hB);
Object.assign(FXP.moves, {
  // a cada quadro: sons da entrada e da vitória; o sinal aceso solta um fiapo de brasa; pagando, a mão pinga
  'frame.constantino'(F, view) {
    if (!view.S) return;
    if (F.anim === 'intro') {
      if (F.af === 40) Sound.sfx('ctnLighter', 0.9);
      if (F.af === 72) Sound.sfx('ctnDrag', 0.8);
    }
    if (F.anim === 'victory') {
      if (F.af === 40) Sound.sfx('ctnDrag', 0.8);
      if (F.af === 110) Sound.sfx('ctnFlick', 0.8);
    }
    if (F.st === 'attack' && F.chargeT === 1 && !F.chargeDone) {
      const p = ctnPalmOf(view.S);
      Sound.sfx('ctnCut', 0.9);
      ctnBloodBurst(p[0], p[1], 4, F.face, 180, 120);
    }
  },
  'land.constantino'(F) { Particles.burst(PT.DUST, F.x, -3, 4, { dir: -90, spread: 170, speed: 100, size: 11, flat: 0.3, life: 0.4, alpha: 0.26, grow: 1.5, drag: 3, rgb: DUST_RGB }); },
  'jump.constantino'(F, view, e) { if (e.n > 1) Particles.burst(PT.SMOKE, F.x, F.y - 10, 5, { dir: 90, spread: 90, speed: 120, size: 12, life: 0.45, alpha: 0.3, grow: 1.6, drag: 3, rgb: [90, 88, 92] }); },
  'dash.constantino'(F, view) { const S = view.S; if (S) Particles.burst(PT.SMOKE, S.head[0], S.head[1], 3, { dir: F.face > 0 ? 180 : 0, spread: 40, speed: 160, size: 9, life: 0.5, alpha: 0.26, grow: 1.8, drag: 2.5, rgb: [110, 110, 116] }); },

  // só corta a palma se o botão continua apertado: quem tocou leva o feitiço de graça
  ctnPalmCut(F, view) {
    if (!held(F, IN.SPECIAL)) return;
    const p = ctnPalmOf(view.S);
    Effects.spawn('ctnStar', { p: p.slice(), size: 16, spikes: 5, color: '#c1182c', core: '#5e0813', life: 0.12 });
  },
  ctnPalmOffer(F, view) {
    const p = view.S.hF;
    Effects.spawn('ctnStar', { p: p.slice(), size: 18, spikes: 5, color: '#c1182c', core: '#5e0813', life: 0.14 });
    ctnDropBlood(p[0], p[1], F.vx * 0.2);
  },
  ctnBottleOut(F, view) { Particles.burst(PT.DUST, view.S.hF[0], view.S.hF[1], 3, { spread: 360, speed: 60, size: 6, life: 0.25, alpha: 0.2, drag: 3, rgb: [160, 140, 100] }); },
  ctnSwing(F, view) { Effects.spawn('slash', { p: view.S.sh.slice(), r: 90, face: F.face, a0: -130, a1: 30, color: '176,138,62', life: 0.14 }); },
  ctnSignCast(F, view) { const p = view.S.hF; Effects.spawn('ctnAirGlyph', { follow: () => view.S.hF, r: 14, a0: 0, life: 0.3 }); ctnDropBlood(p[0], p[1]); },
  ctnAirSign(F, view) {
    const S = view.S, p = (S.sigil || S.hF).slice();
    Effects.spawn('ctnAirGlyph', { follow: () => view.S.sigil || view.S.hF, r: 26, a0: Math.random() * TAU, life: 0.3 });
    Kairos.wave(p[0], p[1], { amp: 7, r: 130, life: 0.22 });
  },
  ctnUpInk(F, view) { Effects.spawn('ctnAirGlyph', { follow: () => view.S.hF, r: 22, a0: 0, life: 0.3 }); },
  ctnSignBreak(F, view) {
    const p = (view.S.hF).slice();
    Kairos.debris('shard', p[0], p[1], 12, { spread: 360, speed: 620, size: 12, colors: [0x0c0709, 0xc1182c, 0xece1c8], life: 0.9, z: 50, vz: 300 });
    Kairos.wave(p[0], p[1], { amp: 18, r: 300, life: 0.35 });
    Effects.spawn('speedlines', { dir: F.face, life: 0.22, n: 14, alpha: 0.45 });
  },
  // o peteleco: a bituca sai voando, o cigarro apaga e volta aceso depois
  ctnFlickFx(F, view) {
    if (view.extra) view.extra.cigOff = 44;
    const p = view.S.hF;
    Particles.burst(PT.EMBER, p[0], p[1], 6, { dir: F.face > 0 ? -10 : 190, spread: 40, speed: 280, size: 2.6, life: 0.4, drag: 3, grav: 400, alpha: 1, rgb: [255, 150, 50] });
    if (F.chargeLv === 2) { Sound.sfx('ctnFaceFly', 1); Kairos.light(p[0], p[1], [200, 20, 30], 260, 0.3, 0.5); }
  },
  ctnDash(F) {
    Effects.spawn('speedlines', { dir: F.face, life: 0.24, alpha: 0.45 });
    Particles.burst(PT.DUST, F.x - F.face * 20, -2, 8, { dir: F.face > 0 ? 180 : 0, spread: 30, speed: 340, size: 13, flat: 0.25, rise: 14, life: 0.5, alpha: 0.3, grow: 1.6, drag: 3.5, rgb: DUST_RGB });
    Kairos.gust(F.x, 500, 200);
  },
  // o soco selado: pago, o braço do demônio vem por cima do dele
  ctnSealFx(F, view) {
    if (F.chargeLv === 2) {
      Effects.spawn('ctnDemonArm', { slot: F.slot, life: 0.42 });
      Kairos.grade('blood', 0.4, 0.8);
      Sound.sfx('ctnScream', 0.5);
    } else Effects.spawn('ctnAirGlyph', { follow: () => view.S.hF, r: 20, a0: 0, life: 0.22 });
  },
  ctnScratch(F, view) {
    const p = view.S.hF;
    Particles.burst(PT.DUST, p[0], -2, 5, { dir: -90, spread: 120, speed: 90, size: 7, life: 0.3, alpha: 0.26, drag: 3, rgb: [30, 26, 30] });
  },
  ctnScuff(F, view) {
    const S = view.S, x = (S.fF[0] + S.fB[0]) / 2;
    Particles.burst(PT.DUST, x, -2, 5, { dir: F.face > 0 ? 180 : 0, spread: 40, speed: 240, size: 10, flat: 0.25, rise: 10, life: 0.42, alpha: 0.28, grow: 1.5, drag: 3.5, rgb: DUST_RGB });
  },
  ctnCoatSnap(F, view) { for (const cl of view.cloths) clothGust(cl, -F.face * 900, -360); },
  ctnFloorCrack(F, view) {
    const S = view.S, x = (S.hF[1] > -40 ? S.hF[0] : F.x + F.face * 40);
    Decals.crack(x, 62, 7, 3);
    Effects.spawn('ring', { p: [x, -4], r0: 10, r1: 170, squash: 0.2, w: 6, color: '40,12,16', life: 0.3 });
    Kairos.debris('rock', x, -4, 10, { speed: 560, size: 11, color: 0x2b2024, spread: 110, z: 40 });
    Particles.burst(PT.DUST, x, -4, 8, { dir: -90, spread: 170, speed: 280, size: 13, life: 0.5, alpha: 0.3, grow: 1.6, drag: 3, rgb: DUST_RGB });
    Camera.shake(8, 0.26);
    Kairos.wave(x, -6, { amp: 12, r: 240, life: 0.3 });
  },
  ctnFloorHands(F) {
    const x = F.x + F.face * 96;
    Effects.spawn('ctnHandsUp', { x, n: 3, H: 150, spread: 90, w: 13, life: 0.62 });
    Decals.crack(x, 40, 5, 1);
  },
  ctnAshFx(F, view) {
    const S = view.S, p = S.hF;
    Particles.burst(PT.EMBER, p[0], p[1], 12, { dir: F.face > 0 ? -5 : 185, spread: 60, speed: 500, size: 3, life: 0.5, drag: 3, grav: 300, alpha: 1, rgb: [255, 140, 44] });
    Particles.burst(PT.SMOKE, p[0], p[1], 5, { dir: F.face > 0 ? 0 : 180, spread: 60, speed: 220, size: 12, life: 0.55, alpha: 0.34, grow: 1.8, drag: 3, rgb: [84, 80, 80] });
  },
  ctnNapeFx(F, view) { const p = view.S.hF; Effects.spawn('ctnStar', { p: p.slice(), size: 22, spikes: 6, life: 0.14 }); },
  ctnCollarFx(F, view) { const p = view.S.hF; Effects.spawn('ctnStar', { p: p.slice(), size: 24, spikes: 6, life: 0.14 }); },
  ctnNooseFx(F) { Effects.spawn('ctnNoose', { slot: F.slot, target: 1 - F.slot, life: 0.5 }); },
  ctnShadowIn(F) { Effects.spawn('ctnShadowPool', { x: F.x, life: 0.5 }); Kairos.grade('void', 0.3, 0.6); },
  ctnShadowOut(F) { Effects.spawn('ctnShadowPool', { x: F.x, life: 0.5 }); Effects.spawn('ctnHandsUp', { x: F.x, n: 2, H: 100, spread: 70, w: 10, life: 0.4 }); },
  ctnStepHand(F) { Effects.spawn('ctnStepArm', { slot: F.slot, x: F.x, life: 0.5 }); Decals.crack(F.x, 28, 4, 0); },
  ctnSlideFx(F) {
    Particles.burst(PT.DUST, F.x, -2, 12, { dir: F.face > 0 ? 180 : 0, spread: 30, speed: 300, size: 12, flat: 0.25, rise: 8, life: 0.55, alpha: 0.3, grow: 1.6, drag: 3.5, rgb: DUST_RGB });
    Decals.skid(F.x, 90, F.face);
  },
  ctnStompFx(F, view) { Decals.crack(view.S.fF[0], 26, 4, 1); },
  ctnCardFx(F) { Sound.sfx('ctnCard', F.chargeLv === 2 ? 1 : 0.5); },
});
// o braço do demônio sobre o braço dele: garra enorme que avança junto com o soco
FXD.ctnDemonArm = {
  life: 0.42,
  draw(ctx, e, age, env) {
    const v = G_ctnView(env, e.slot), S = v && v.S;
    if (!S) return;
    const k = age / e.life, fade = k > 0.55 ? (1 - k) / 0.45 : 1, f = Math.sign(S.face) || 1;
    const h = S.hF, sh = S.sh, reach = 40 + Ease.o(Math.min(1, k * 3)) * 70;
    const tip = [h[0] + f * reach, h[1] - 6], back = [sh[0] - f * 40, sh[1] - 60];
    ctx.globalAlpha = fade;
    const arm = catmullPts([back, [lerp(back[0], tip[0], 0.45), back[1] - 18], tip], 5);
    ctx.fillStyle = CTN_RIM; taper(ctx, arm, 34, 22); ctx.fill();
    ctx.fillStyle = CTN_INK; taper(ctx, arm, 30, 18); ctx.fill();
    ctx.lineCap = 'round';
    for (let i = 0; i < 4; i++) {
      const a = (f > 0 ? 0 : Math.PI) + (i - 1.5) * 0.3, L = 46 + (i === 1 ? 10 : 0);
      const ex = tip[0] + Math.cos(a) * L, ey = tip[1] + Math.sin(a) * L;
      ctx.strokeStyle = CTN_RIM; ctx.lineWidth = 11; poly(ctx, [tip, [ex, ey]]); ctx.stroke();
      ctx.strokeStyle = CTN_INK; ctx.lineWidth = 8.5; poly(ctx, [tip, [ex, ey]]); ctx.stroke();
      ctx.strokeStyle = CTN_PAPER; ctx.lineWidth = 3.4; poly(ctx, [[ex, ey], [ex + Math.cos(a) * 12, ey + Math.sin(a) * 12]]); ctx.stroke();
    }
  },
};

// ---------- projéteis ----------
PROJ.ctnEmber.draw = (ctx, P, x, y, G) => {
  if (P.o.paid) {
    const f = sgn(P.vx) || 1;
    // rastro de sombra e o rosto: o grito abre mais conforme voa
    ctx.save();
    for (let i = 4; i >= 1; i--) ctnShadowFace(ctx, x - f * i * 26, y + Math.sin(G.frame * 0.3 + i) * 3, 48 - i * 5, 0.4, G.time + i, f, 0.22 - i * 0.03);
    ctnShadowFace(ctx, x, y, 56, 0.5 + 0.5 * Math.sin(P.t * 0.28), G.time, f);
    ctx.restore();
    return;
  }
  const a = Math.atan2(P.vy, P.vx);
  ctx.save();
  ctx.translate(x, y); ctx.rotate(a);
  // brasa com cauda de faíscas, opaca
  const pts = [];
  for (let i = 0; i < 6; i++) pts.push([-i * 9, Math.sin(P.t * 0.6 + i) * i * 0.7]);
  ctx.fillStyle = CTN_INK; taper(ctx, pts, 9, 2); ctx.fill();
  ctx.fillStyle = '#ff8a2a'; taper(ctx, pts, 5.5, 1); ctx.fill();
  ctx.lineCap = 'butt'; ctx.strokeStyle = '#0e0a06'; ctx.lineWidth = 6; poly(ctx, [[-8, 0], [8, 0]]); ctx.stroke();
  ctx.strokeStyle = '#efe9da'; ctx.lineWidth = 4; poly(ctx, [[-8, 0], [4, 0]]); ctx.stroke();
  ctx.fillStyle = '#ffb23c'; ctx.strokeStyle = '#3a1604'; ctx.lineWidth = 1.5;
  circle(ctx, 7, 0, 5.2); ctx.fill(); ctx.stroke();
  ctx.restore();
  if (G.frame % 2 === 0) Particles.burst(PT.EMBER, x, y, 1, { spread: 360, speed: 60, size: 2.4, life: 0.35, drag: 2, grav: 300, alpha: 1, rgb: [255, 150, 50] });
};
PROJ.ctnSigil.draw = () => {};
PROJ.ctnDemand.draw = () => {};
PROJ.ctnRiser.draw = (ctx, P, x, y, G) => {
  const k = clamp(P.t / 7, 0, 1), end = clamp((P.life - P.t) / 7, 0, 1), rise = Ease.back(k) * end;
  const M = G.M, D = M.fighters[1 - P.owner];
  const close = P.o.held ? 1 : clamp((P.t - 6) / 8, 0, 1);
  let H = Math.min(CTN_RISER_TOP + 40, 90 + P.t * 26);
  if (P.o.held) H = Math.max(120, -D.y + 90);
  if (P.t > 24 && !P.o.paid) H *= clamp(1 - (P.t - 24) / 8, 0.2, 1);
  ctnShadowHand(ctx, x, 2, H, P.o.paid ? 28 : 22, rise, close, P.id * 7 + 3, Math.sin(G.frame * 0.1) * 0.05);
};
PROJ.ctnCellar.draw = (ctx, P, x, y, G) => {
  const up = P.t < 5 ? Ease.back(P.t / 5) : clamp((P.life - P.t) / 5, 0, 1);
  ctnShadowHand(ctx, x, 2, 176, 17, up, clamp((P.t - 3) / 8, 0, 1), P.id * 5 + 1, Math.sin(G.frame * 0.13) * 0.06);
};
PROJ.ctnCard.draw = (ctx, P, x, y, G) => {
  ctx.save();
  ctx.translate(x, y); ctx.rotate(G.frame * 0.55 + P.id);
  ctx.scale(1, 0.45 + Math.abs(Math.sin(G.frame * 0.3)) * 0.55);
  ctx.fillStyle = '#efe9da'; ctx.strokeStyle = '#120a06'; ctx.lineWidth = 2;
  ctx.fillRect(-20, -13, 40, 26); ctx.strokeRect(-20, -13, 40, 26);
  ctx.strokeStyle = '#8f1020'; ctx.lineWidth = 1.6; ctx.strokeRect(-16, -9.5, 32, 19);
  ctx.fillStyle = '#8f1020'; poly(ctx, [[0, -7], [6, 0], [0, 7], [-6, 0]]); ctx.closePath(); ctx.fill();
  ctx.restore();
};
PROJ.ctnTremor.draw = (ctx, P, x, y, G) => {
  const r = 50 + P.t * 15, x1 = x + P.face * r, a = 1 - P.t / P.life, rr = rng(P.id * 13);
  ctx.save();
  ctx.lineCap = 'round';
  const pts = [];
  for (let i = 0; i <= 8; i++) pts.push([lerp(x, x1, i / 8), -2 - rr() * 6]);
  ctx.strokeStyle = `rgba(14,6,8,${a})`; ctx.lineWidth = 6; poly(ctx, pts); ctx.stroke();
  ctx.strokeStyle = `rgba(178,20,36,${a})`; ctx.lineWidth = 2; poly(ctx, pts); ctx.stroke();
  ctnShadowHand(ctx, x1, 2, 66, 8, a, 0.4, P.id + 3, P.face * 0.3);
  ctx.restore();
  void G;
};

// ---------- eventos da mecânica ----------
Object.assign(FXP.events, {
  // pagou: a palma espirra, o grave responde, a tela escurece um instante
  ctnPay(e, G) {
    const F = G.M.fighters[e.slot], S = G.views[e.slot].S, p = S ? ctnPalmOf(S) : [F.x, F.y - 100];
    ctnBloodBurst(p[0], p[1], 12, F.face, 340, 140);
    Effects.spawn('ctnTag', { p: [F.x, F.y - 220], text: `-${e.price}`, color: '#ff5a50', size: 30 });
    Effects.spawn('ctnDread', { a: 0.34, life: 0.42 });
    Kairos.grade('blood', 0.5, 0.75);
    Kairos.light(p[0], p[1], [210, 20, 34], 240, 0.35, 0.5);
    Camera.shake(6, 0.2);
    Sound.sfx('ctnPay', 1);
  },
  // a dívida subiu de faixa: alguma coisa percebeu
  ctnTier(e, G) {
    Effects.spawn('ctnDread', { a: 0.72, faces: 2 + e.tier * 2, life: 0.95 });
    Kairos.grade('void', 0.9, 0.9);
    Sound.sfx('ctnDread', 0.9);
    const F = G.M.fighters[e.slot];
    Effects.spawn('ctnTag', { p: [F.x, F.y - 250], text: e.tier >= 3 ? 'DÍVIDA CHEIA' : e.tier === 2 ? 'ESTÃO OLHANDO' : 'ANOTARAM', color: '#ff6a54', size: 28 });
  },
  // o círculo nasce embaixo do devedor
  ctnDemandWarn(e, G) {
    const P = G.M.projectiles.find(q => q.type === 'ctnDemand' && q.o.who === e.who && q.owner === e.slot);
    if (P) Effects.spawn('ctnDemandRing', { pid: P.id, x: P.x });
    Effects.spawn('ctnDread', { a: 0.5, faces: 2, life: 0.7 });
    Effects.spawn('ctnTag', { p: [G.M.fighters[e.who].x, -190], text: 'COBRANÇA', color: '#ff5a50', size: 30 });
    Sound.sfx('ctnDemand', 1);
  },
  // as mãos saem: pegaram ou fecharam no vazio
  ctnDemandEnd(e) {
    Effects.spawn('ctnHandsUp', { x: e.px, n: 6, H: 200, spread: CTN_DEMAND_R * 1.9, w: 16, life: 0.62 });
    Kairos.wave(e.px, -10, { amp: 14, r: 260, life: 0.32 });
    Kairos.debris('rock', e.px, -4, 8, { speed: 520, size: 10, color: 0x2b2024, spread: 130, z: 30 });
    Decals.crack(e.px, 70, 7, 2);
    Camera.shake(e.hit ? 10 : 6, 0.3);
    if (!e.hit) { Sound.sfx('ctnMiss', 1); Effects.spawn('ctnTag', { p: [e.px, -220], text: 'ESCAPOU, POR ORA', color: '#e8e0cc', size: 24 }); }
  },
  // aperto de mão: o sangue atravessa de uma mão para a outra, e as vozes mudam de lado
  ctnTransfer(e, G) {
    const D = G.M.fighters[e.target], A = G.M.fighters[e.slot];
    Effects.spawn('ctnDread', { a: 0.66, faces: 4, life: 0.8 });
    Effects.spawn('ctnAirGlyph', { p: [(A.x + D.x) / 2, D.y - 92], r: 30, a0: 0, life: 0.5 });
    Effects.spawn('ctnTag', { p: [D.x, D.y - 250], text: e.n > 0 ? `DEVE ${e.owed}` : 'NADA A PASSAR', color: e.n > 0 ? '#ffd27a' : '#c8bfa8', size: 34 });
    Kairos.grade('blood', 0.7, 0.9);
    ctnBloodBurst((A.x + D.x) / 2, D.y - 120, 12, A.face, 500, 200);
    Sound.sfx('ctnPact', 1);
    if (e.n > 0) Sound.sfx('ctnTransfer', 0.9);
  },
  // sangue alheio abateu a dívida
  ctnPayDown(e, G) {
    const F = G.M.fighters[e.slot];
    Effects.spawn('ctnTag', { p: [F.x, F.y - 220], text: `DÍVIDA -${e.n}`, color: '#e8e0cc', size: 24 });
    Sound.sfx('ctnCoin', 0.8);
  },
  // o medo: um rosto passa na frente de quem apanhou
  ctnFear(e, G) {
    const D = G.M.fighters[e.target];
    Effects.spawn('ctnFaceFlash', { p: [D.x, D.y - 150], f: -D.face, life: 0.4 });
    Effects.spawn('ctnTag', { p: [D.x, D.y - 260], text: 'MEDO', color: '#c9a0ff', size: 26 });
    Sound.sfx('ctnWhisper', 0.8);
  },
  ctnSigilNew(e) {
    Effects.spawn('ctnFloorSigil', { pid: e.id, x: e.px, r: e.r, arm: e.arm, paid: e.paid, life: 20 });
    if (e.paid) Kairos.grade('blood', 0.4, 0.6);
    Sound.sfx('ctnScratch', 1);
  },
  ctnGrasp(e) {
    Effects.spawn('ctnAnkleHands', { target: e.target, life: e.t / 60 + 0.1, layer: 'mid' + e.target });
    Decals.crack(e.px, 44, 6, 1);
  },
  ctnRiserNew(e) {
    Decals.crack(e.px, e.small ? 34 : 48, 6, 2);
    Kairos.debris('rock', e.px, -4, e.small ? 5 : 9, { speed: 500, size: 10, color: 0x2b2024, spread: 80, z: 30 });
    Particles.burst(PT.DUST, e.px, -4, 6, { dir: -90, spread: 120, speed: 240, size: 12, life: 0.4, alpha: 0.3, grow: 1.5, drag: 3, rgb: DUST_RGB });
    if (e.paid) { Effects.spawn('ctnDread', { a: 0.3, life: 0.3 }); }
  },
  ctnRiserSlam(e, G) {
    const D = G.M.fighters[e.target];
    Kairos.shot('slam');
    Kairos.wave(D.x, D.y - 60, { amp: 18, r: 300, life: 0.35 });
    Kairos.impactFrame(2, { ink: CTN_INK_RGB, paper: CTN_PAPER_RGB });
    Sound.sfx('ctnClaim', 1);
    Camera.shake(12, 0.32);
  },
  ctnEmberOut(e) {
    Effects.spawn('ctnStar', { p: [e.px, -6], size: 24, spikes: 7, color: '#ffc066', core: '#d13a10', life: 0.14 });
    Particles.burst(PT.EMBER, e.px, -6, 8, { dir: -90, spread: 140, speed: 240, size: 2.6, life: 0.5, drag: 2.4, grav: 500, alpha: 1, rgb: [255, 150, 50] });
    Decals.scorch(e.px, 26, '30,18,14', 0.7);
  },
});
