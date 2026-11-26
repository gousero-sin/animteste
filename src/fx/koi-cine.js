// The Ocean Dawn — supremo do Koi: DRAGÃO DA CACHOEIRA. O fundo vira uma cachoeira que desce pela tela inteira; ele
// mergulha na base e sobe por dentro dela, silhueta contra a água, em três trancos; no topo atravessa um arco de pedra
// e névoa e a tela fica branca (três quadros); desce como DRAGÃO D'ÁGUA COMPLETO (cabeça com chifres e bigodes, corpo de
// 20 segmentos que segue o caminho da cabeça), dá duas voltas no rival e mergulha com ele no chão. Só apresentação: o
// roteiro de posições e danos está em moves/koi-special.js (CINE.koiDragon); o corpo do dragão lê a trilha da cena
// (M.cine.tracks.a) em quadros passados, então ele é sempre o caminho que a cabeça fez.
'use strict';

const koiCineOn = M => M && M.cine && M.cine.id === 'koiDragon';
const koiCineF = env => env.M.cine.f + (env.alpha || 0);
const KOI_XFALL_W = 760, KOI_XSEG = 20, KOI_XLAG = 3;
// onde estava a cabeça do dragão no quadro f da cena
function koiXAt(M, f) { return trackAt(M.cine.tracks.a, Math.max(0, f)); }
function koiXCenter(M) { const D = M.fighters[1 - M.cine.a]; return D.x; }

// a contraluz da subida: um clarão branco atrás do corpo, o canal fundo que ele abre na queda (logo abaixo dele) e as
// duas esteiras de espuma que descem dos ombros
function koiXClimbLight(ctx, A, f, k) {
  if (k < 0.01) return;
  const cx = A.x, cy = A.y - 100;
  ctx.save(); ctx.globalAlpha *= k;
  const g = ctx.createRadialGradient(cx, cy, 20, cx, cy, 210);
  g.addColorStop(0, 'rgba(255,255,255,0.95)'); g.addColorStop(0.45, 'rgba(236,248,252,0.7)'); g.addColorStop(1, 'rgba(236,248,252,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(cx, cy, 170, 240, 0, 0, TAU); ctx.fill();
  // o canal: a água rasgada atrás dele, funda, que vai até a base
  const ch = ctx.createLinearGradient(0, cy + 90, 0, cy + 520);
  ch.addColorStop(0, 'rgba(30,86,120,0.55)'); ch.addColorStop(1, 'rgba(30,86,120,0)');
  ctx.fillStyle = ch; ctx.beginPath(); ctx.moveTo(cx - 34, cy + 90); ctx.lineTo(cx + 34, cy + 90); ctx.lineTo(cx + 60, cy + 520); ctx.lineTo(cx - 60, cy + 520); ctx.closePath(); ctx.fill();
  // as esteiras: a água que ele parte com a cabeça, de cada lado, descendo
  ctx.lineCap = 'round';
  for (const s of [-1, 1]) {
    for (const [w, col] of [[9, 'rgba(42,111,147,0.55)'], [5, 'rgba(255,255,255,0.95)']]) {
      ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath();
      ctx.moveTo(cx + s * 16, cy - 120);
      ctx.quadraticCurveTo(cx + s * (86 + Math.sin(f * 0.3 + s) * 6), cy - 40, cx + s * 74, cy + 260);
      ctx.stroke();
    }
  }
  ctx.restore();
}
// a cachoeira: uma cortina d'água atrás da luta, com listras que descem, a névoa da base e, no topo, o arco de pedra
FXD.koiXScene = {
  layer: 'back', life: 7,
  draw(ctx, e, age, env) {
    const M = env.M;
    if (!koiCineOn(M)) { e.life = age; return; }
    const f = koiCineF(env), on = clamp((f - 2) / 14, 0, 1) * (1 - clamp((f - 250) / 40, 0, 1)), cx = e.cx !== undefined ? e.cx : koiXCenter(M);
    if (on < 0.01) return;
    const W = KOI_XFALL_W, top = -2600, x0 = cx - W / 2;
    ctx.save(); ctx.globalAlpha = on;
    const g = ctx.createLinearGradient(x0, 0, x0 + W, 0);
    g.addColorStop(0, 'rgba(42,111,147,0)'); g.addColorStop(0.12, 'rgba(60,140,180,0.78)'); g.addColorStop(0.5, 'rgba(150,212,236,0.86)'); g.addColorStop(0.88, 'rgba(60,140,180,0.78)'); g.addColorStop(1, 'rgba(42,111,147,0)');
    ctx.fillStyle = g; ctx.fillRect(x0, top, W, -top + 4);
    // as listras que descem (a água caindo)
    ctx.lineCap = 'round';
    const rr = rng(e.seed);
    for (let i = 0; i < 46; i++) {
      const x = x0 + 40 + rr() * (W - 80), L = 120 + rr() * 260, sp = 1400 + rr() * 900, y = top + ((rr() * 3000 + f * DT * sp) % (-top));
      ctx.strokeStyle = i % 4 ? 'rgba(236,248,252,0.55)' : 'rgba(255,255,255,0.9)'; ctx.lineWidth = i % 4 ? 3 : 5;
      poly(ctx, [[x, y], [x + Math.sin(i) * 4, y + L]]); ctx.stroke();
    }
    // a base: espuma e névoa
    for (let i = 0; i < 9; i++) {
      const x = x0 + W * (i + 0.5) / 9, r = 70 + Math.sin(f * 0.15 + i * 1.7) * 18;
      ctx.fillStyle = 'rgba(244,250,252,0.55)'; ctx.beginPath(); ctx.ellipse(x, -10, r, r * 0.4, 0, 0, TAU); ctx.fill();
    }
    // a subida: a água acende ATRÁS dele (contraluz) e se abre em duas esteiras de espuma a partir da cabeça; ele é a
    // silhueta escura e inteira contra a água clara, e é o que o olho segue
    if (f > 40 && f < 132) koiXClimbLight(ctx, M.fighters[M.cine.a], f, clamp((f - 40) / 8, 0, 1) * clamp((132 - f) / 8, 0, 1));
    // o arco de pedra no topo, com névoa (aparece quando ele chega lá)
    const arch = clamp((f - 100) / 20, 0, 1) * (1 - clamp((f - 170) / 30, 0, 1));
    if (arch > 0.01) {
      ctx.globalAlpha = on * arch;
      const ay = -1180, R = 330;
      ctx.lineWidth = 64; ctx.strokeStyle = '#4a4740'; ctx.beginPath(); ctx.arc(cx, ay + 120, R, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
      ctx.lineWidth = 50; ctx.strokeStyle = '#8c877a'; ctx.stroke();
      ctx.lineWidth = 3; ctx.strokeStyle = '#2a2824';
      for (let i = 0; i < 9; i++) { const a = Math.PI * (1.05 + 0.9 * i / 8); poly(ctx, [[cx + Math.cos(a) * (R - 25), ay + 120 + Math.sin(a) * (R - 25)], [cx + Math.cos(a) * (R + 25), ay + 120 + Math.sin(a) * (R + 25)]]); ctx.stroke(); }
      for (let i = 0; i < 7; i++) { const x = cx + (i - 3) * 110, r = 120 + Math.sin(f * 0.08 + i) * 20; ctx.fillStyle = 'rgba(250,252,255,0.5)'; ctx.beginPath(); ctx.ellipse(x, ay + 40, r, r * 0.45, 0, 0, TAU); ctx.fill(); }
    }
    ctx.restore();
  },
};

// o dragão d'água inteiro: a cabeça na posição da cena e o corpo de 20 segmentos no caminho que ela fez
function koiDrawDragon(ctx, M, f, a) {
  const pts = [];
  for (let i = 0; i < KOI_XSEG; i++) { const p = koiXAt(M, f - i * KOI_XLAG); pts.push([p[0], p[1] - 90]); }
  const head = pts[0], nx0 = pts[1], dx = head[0] - nx0[0], dy = head[1] - nx0[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
  ctx.save(); ctx.globalAlpha = a; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const body = catmullPts(pts, 3), rb = koiRibbon(body, 92, 18, 22);
  const g = ctx.createLinearGradient(head[0], head[1], pts[KOI_XSEG - 1][0], pts[KOI_XSEG - 1][1]);
  g.addColorStop(0, 'rgba(95,182,217,0.95)'); g.addColorStop(0.6, 'rgba(120,196,226,0.85)'); g.addColorStop(1, 'rgba(214,241,251,0.5)');
  koiFill(ctx, rb.outline, g, KOI_WATER_DEEP, 3);
  // a crista e as escamas
  ctx.fillStyle = 'rgba(236,248,252,0.9)';
  for (let i = 3; i < rb.L.length - 3; i += 3) {
    const p0 = rb.L[i], p1 = rb.L[i + 2], up = koiSide(p1, p0, 26 * (1 - i / rb.L.length));
    poly(ctx, [p0, [lerp(p0[0], p1[0], 0.5) + up[0], lerp(p0[1], p1[1], 0.5) + up[1]], p1]); ctx.closePath(); ctx.fill();
  }
  ctx.strokeStyle = 'rgba(42,111,147,0.6)'; ctx.lineWidth = 2;
  for (let i = 2; i < body.length - 2; i += 2) { const p = body[i]; ctx.beginPath(); ctx.arc(p[0], p[1], 14 * (1 - i / body.length * 0.7), 0.2, Math.PI - 0.2); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 6; poly(ctx, body.slice(0, Math.ceil(body.length * 0.85))); ctx.stroke();
  // a cauda: nadadeira grande
  const t1 = pts[KOI_XSEG - 1], t0 = pts[KOI_XSEG - 3], tx = t1[0] - t0[0], ty = t1[1] - t0[1], tl = Math.hypot(tx, ty) || 1, vx = tx / tl, vy = ty / tl;
  koiFill(ctx, [t1, [t1[0] + vx * 30 - vy * 60, t1[1] + vy * 30 + vx * 60], [t1[0] + vx * 80 - vy * 40, t1[1] + vy * 80 + vx * 40], [t1[0] + vx * 46, t1[1] + vy * 46],
    [t1[0] + vx * 80 + vy * 40, t1[1] + vy * 80 - vx * 40], [t1[0] + vx * 30 + vy * 60, t1[1] + vy * 30 - vx * 60]], 'rgba(214,241,251,0.85)', KOI_WATER_DEEP, 2);
  // a cabeça: focinho comprido, mandíbula, chifres, bigodes, olho de ouro
  const nx = -uy, ny = ux, HK = 1.55, H = (a, b) => [head[0] + ux * a * HK + nx * b * HK, head[1] + uy * a * HK + ny * b * HK];
  koiFill(ctx, [H(-30, -34), H(20, -30), H(64, -14), H(74, 0), H(60, 10), H(30, 6), H(56, 22), H(36, 34), H(-10, 34), H(-36, 18)], 'rgba(95,182,217,0.98)', KOI_WATER_DEEP, 3);
  ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 3; poly(ctx, [H(-20, -24), H(40, -20), H(66, -6)]); ctx.stroke();
  for (const s of [-1, 1]) {
    const b0 = H(-10, -26 * s), b1 = H(-60, -70 * s), b2 = H(-100, -60 * s);
    ctx.strokeStyle = KOI_WATER_DEEP; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(b0[0], b0[1]); ctx.quadraticCurveTo(b1[0], b1[1], b2[0], b2[1]); ctx.stroke();
    ctx.strokeStyle = KOI_WATER_HI; ctx.lineWidth = 7; ctx.stroke();
    const w0 = H(60, 14 * s), wv = Math.sin(f * 0.2 + s) * 20, w1 = [w0[0] - ux * 60 + nx * (40 * s + wv), w0[1] - uy * 60 + ny * (40 * s + wv)], w2 = [w0[0] - ux * 150 + nx * (60 * s - wv), w0[1] - uy * 150 + ny * (60 * s - wv)];
    ctx.strokeStyle = KOI_WATER_C; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(w0[0], w0[1]); ctx.quadraticCurveTo(w1[0], w1[1], w2[0], w2[1]); ctx.stroke();
  }
  const eye = H(20, -12);
  koiGlow(ctx, eye, 40, 1);
  ctx.fillStyle = KOI_GOLD_HI; circle(ctx, eye[0], eye[1], 7); ctx.fill(); ctx.fillStyle = KOI_INK; circle(ctx, eye[0] + ux * 2, eye[1] + uy * 2, 3); ctx.fill();
  ctx.restore();
}
FXD.koiXFront = {
  layer: 'front', life: 7,
  draw(ctx, e, age, env) {
    const M = env.M;
    if (!koiCineOn(M)) { e.life = age; return; }
    const f = koiCineF(env);
    // na subida o RIVAL é que vai dentro da água: um véu d'água por cima dele (o Koi fica limpo, na frente)
    if (f > 44 && f < 128) {
      // (o véu fica só do lado de fora do rival, longe do corpo do Koi, que sobe logo atrás e abaixo dele)
      const D = M.fighters[1 - M.cine.a], sd = M.cine.face, k = clamp((f - 44) / 8, 0, 1) * clamp((128 - f) / 8, 0, 1), vx = D.x + sd * 18;
      ctx.save(); ctx.globalAlpha = 0.5 * k;
      ctx.fillStyle = 'rgba(150,212,236,0.85)'; ctx.beginPath(); ctx.ellipse(vx, D.y - 110, 64, 140, 0, 0, TAU); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 3;
      for (let i = 0; i < 4; i++) { const x = vx - 42 + i * 28, y = D.y - 230 + ((f * 18 + i * 61) % 240); poly(ctx, [[x, y], [x, y + 50]]); ctx.stroke(); }
      ctx.restore();
    }
    // o dragão: nasce no branco do topo e some no mergulho
    const on = clamp((f - 144) / 8, 0, 1) * (1 - clamp((f - 240) / 6, 0, 1));
    if (on > 0.01) koiDrawDragon(ctx, M, f, on);
  },
};

// o golpe final: o mergulho com o rival no chão (coroa enorme, ondas e escamas)
function koiXHit(x, y, dir, dmg) {
  koiHitCore(x, y, dir, dmg, 2.4, 2);
  Effects.spawn('koiCrown', { p: [x, -8], r: 260, n: 19, spread: 175 });
  Effects.spawn('koiRipple', { x, r1: 560, w: 12, rings: 4, life: 0.8 });
  koiDrops(x, -20, 34, { speed: 900, spread: 120, size: 6, life: 1.2 });
  if (koiK4()) { Kairos.wave(x, -40, { amp: 45, r: 640, life: 0.5 }); Kairos.debris('koiScale', x, -60, 10, { speed: 900, size: 10, spread: 160, dir: -90, color: 0xf2b63c, z: 60, vz: 260, life: 1.6 }); }
  Camera.shake(18, 0.45);
}
Object.assign(FXP.hitTypes, { koiXHit: (x, y, dir, big, dmg) => koiXHit(x, y, dir, dmg) });

Object.assign(FXP.moves, {
  // chama o supremo: as carpas abrem e a água sobe pelo corpo
  koiXCall(F, view) {
    const h = koiHeadOf(F, view);
    Effects.spawn('ring', { p: h, r0: 160, r1: 10, w: 5, color: KOI_WATER_RGB, life: 0.3 });
    Effects.spawn('koiScales', { x: h[0], y: h[1] + 30, n: 10, spread: 360, speed: 260 });
    if (view.extra) { view.extra.pulse = 1; view.extra.carps.kick(h[0], h[1], 500); }
  },
});

Object.assign(FXP.events, {
  // a cena nasce aqui
  koiXSetup(e, G) {
    Effects.spawn('koiXScene', { life: 7, cx: e.cx });
    Effects.spawn('koiXFront', { life: 7 });
  },
  // supremo lançado no Dragão: os 12% a mais de cada acerto saem como escamas de ouro no rival
  koiXDragonDmg(e) {
    Effects.spawn('koiScales', { x: e.px, y: e.py, n: 6, spread: 360, speed: 240 });
  },
});

Object.assign(Supreme.extra, {
  // o fundo vira cachoeira
  koiXFall() {
    if (typeof Music !== 'undefined') Music.duck(0.3, 0.8);
    Sound.sfx('koiXFall', 1);
    if (koiK4()) Kairos.grade({ sat: 0.9, tint: [0.86, 1.0, 1.14], contrast: 1.08 }, 4.5, 0.8);
  },
  // mergulha na base
  koiXPlunge(e, G, A) {
    Effects.spawn('koiCrown', { p: [A.x, -8], r: 140, n: 15, spread: 170 });
    Effects.spawn('koiRipple', { x: A.x, r1: 260, w: 9, rings: 3 });
    Sound.sfx('koiSplash', 1, { pitch: 0.7 });
  },
  // cada tranco subindo
  koiXClimb(e, G, A) {
    Sound.sfx('koiXClimb', 0.9);
    koiDrops(A.x, A.y - 60, 14, { dir: 90, spread: 160, speed: 420, size: 5, life: 0.9 });
    Effects.spawn('speedlines', { dir: -1, vertical: true, life: 0.2, n: 10, alpha: 0.3 });
    if (koiK4()) Kairos.shot('bump', { dir: 1 });
  },
  // o arco de pedra e a névoa
  koiXArch() { Sound.sfx('koiXArch', 1); if (koiK4()) Kairos.bloom(0.5, 1.2); },
  // a tela fica branca: três quadros
  koiXWhite() {
    ScreenFX.doFlash(0.6, '255,255,255');
    if (koiK4()) Kairos.impactFrame(3, { ink: [255, 255, 255], paper: [214, 241, 251] });
  },
  // o dragão aparece: rugido e a flauta de uma nota
  koiXDragon(e, G, A) { Sound.sfx('koiDragon', 1); if (koiK4()) { Kairos.light(A.x, A.y - 100, [95, 182, 217], 520, 1.4, 0.7); Kairos.chroma(0.3, 0.3); } },
  // cada volta em volta do rival
  koiXCoil(e, G, A, D) {
    Sound.sfx('koiXCoil', 1);
    Effects.spawn('ring', { p: [D.x, D.y - 100], r0: 40, r1: 180, w: 8, squash: 0.5, color: KOI_WATER_RGB, life: 0.3 });
    koiDrops(D.x, D.y - 100, 14, { speed: 520, spread: 360, size: 4 });
  },
  // o mergulho
  koiXDive(e, G, A, D) {
    Sound.sfx('koiXDive', 1);
    Effects.spawn('speedlines', { dir: 1, life: 0.3, n: 14, alpha: 0.4 });
    if (koiK4()) { Kairos.ramp(0.35, 0.3); Kairos.blur(D.x, D.y - 100, 0.5, 0.4); }
  },
  koiXSplash(e, G, A, D) {
    ScreenFX.doFlash(0.4, '214,241,251');
    if (koiK4()) { Kairos.impactFrame(3, { ink: [12, 30, 44], paper: [236, 248, 252] }); Kairos.shot('final', { dir: A.face }); Kairos.bloom(0.8, 0.5); }
    Effects.spawn('koiColumn', { x: D.x, h: 900, w: 260, life: 1.1 });
  },
  // termina dourado: as escamas acendem, a música volta
  koiXSettle(e, G, A) {
    if (typeof Music !== 'undefined') Music.duck(1, 1.2);
    if (koiK4()) Kairos.grade({ sat: 1, tint: [1, 1, 1], contrast: 1 }, 1, 0.8);
    Effects.spawn('koiScales', { x: A.x, y: A.y - 120, n: 14, spread: 360, speed: 300 });
    Sound.sfx('koiFormUp', 0.7);
  },
});
