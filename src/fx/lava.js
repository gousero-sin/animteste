// Punhos de Lava (motor 4.5): impactos, projéteis e os eventos da mecânica Crosta e Brasa.
// Linguagem: PEDRA E LÍQUIDO GROSSO. O soco é basalto que bate (lascas com a face clara e contorno de tinta) e magma que
// espirra viscoso (gotas que esticam e escurecem em 20 quadros); o calor é fumaça cinza e tremor de ar quente, e a luz
// laranja vem de baixo. Nunca labareda. A poça é mancha abaixo da linha do chão, com a borda no accent e contorno de
// tinta: o aceso é exatamente a caixa que queima, e no fim a crosta fecha das bordas para o centro.
// Combos fluidos em fx/lava-combo.js; o supremo e as cenas dos agarrões em fx/lava-cine.js.
'use strict';

const brsK4 = () => typeof Kairos !== 'undefined';
const BRS_INK = '#0d0a09', BRS_MIOLO = '#ff5a14', BRS_QUENTE = '#ffb23a', BRS_BRANCO = '#ffe9a8', BRS_CROSTA = '#2b2422', BRS_CROSTA_HI = '#4a3f3a';
const BRS_MIOLO_ARR = [255, 90, 20], BRS_QUENTE_ARR = [255, 178, 58], BRS_MIOLO_RGB = '255,90,20', BRS_QUENTE_RGB = '255,178,58';

Object.assign(PROJ_SFX, { brsBlob: 'brsBlob', brsGush: 'brsGush' });
Object.assign(MVFX_SFX, {
  brsArmaFx: ['brsCrust', 0.35], brsSocoFx: ['brsKnuckle', 0.4], brsArrancaFx: ['brsStep', 0.7], brsSobeFx: ['brsMolten', 0.4], brsPisaoFx: ['brsStomp', 0.8],
  brsAssentaFx: ['brsSettle', 0.8], brsVarridaFx: ['brsKnuckle', 0.3], brsMalhoFx: ['brsStomp', 1], brsXChama: ['brsSettle', 1], brsPassoFx: ['brsStep', 0.5],
  brsRasteiroFx: ['brsStep', 0.4], brsPousoFx: ['brsStomp', 0.7],
});
Object.assign(ELEMENT_SFX, { brsGushHit: 'brsGush', brsBlobHit: 'brsBlob', brsXFimHit: 'brsXRise' });

// ---------- peças ----------
// lasca de basalto (Kairos, 3D com contorno de tinta): a forma é um prisma irregular de seis lados
if (brsK4() && Kairos.defineKind) {
  Kairos.defineKind('brsRock', T => {
    const sh = new T.Shape(), pts = [[-0.5, -0.32], [0.05, -0.55], [0.5, -0.22], [0.42, 0.34], [-0.1, 0.52], [-0.52, 0.18]];
    sh.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) sh.lineTo(p[0], p[1]); sh.closePath();
    return new T.ExtrudeGeometry(sh, { depth: 0.36, bevelEnabled: false });
  });
}
const brsRochas = (x, y, n, o = {}) => { if (brsK4()) Kairos.debris(Kairos.defineKind ? 'brsRock' : 'rock', x, y, n, Object.assign({ speed: 520, size: 9, spread: 120, dir: -90, colors: [0x2b2422, 0x4a3f3a, 0x1b1716], life: 1.2 }, o)); };
// lascas 2D (sempre): face clara, sombra e contorno
const brsLascas2D = (x, y, n, dir = -90, spread = 120, speed = 460, size = 4.2) => Particles.burst(PT.DEBRIS, x, y, n, { dir, spread, speed, size, life: 0.75, drag: 0.6, grav: 1700, spin: 14, rgb: [58, 50, 46] });
// fumaça cinza que sobe (calor)
const brsFumaca = (x, y, n = 4, size = 18) => Particles.burst(PT.SMOKE, x, y, n, { dir: -90, spread: 50, speed: 90, size, life: 0.9, alpha: 0.32, grow: 1.9, drag: 1.6, grav: -60, rgb: [107, 99, 94] });
const brsPo = (x, y, n = 4, dir = -90) => Particles.burst(PT.DUST, x, y, n, { dir, spread: 120, speed: 220, size: 13, flat: 0.3, life: 0.5, alpha: 0.3, grow: 1.5, drag: 3.2, rgb: DUST_RGB });
const brsTag = (x, y, text, color, size = 24) => Effects.spawn('brsTag', { p: [x, y], text, color, size });
const brsRespingo = (x, y, n = 6, dir = -90, k = 1) => Effects.spawn('brsRespingo', { p: [x, y], n, dir, k, life: 0.55 });
const brsMarca = (x, r, o = {}) => Effects.spawn('brsMarca', Object.assign({ x, r, n: 4, life: 0.8, seed: (Math.abs(x * 5.3) | 0) + r }, o));
const brsLuz = (x, y, r = 260, a = 0.6, life = 0.3) => { if (brsK4()) Kairos.light(x, y, [255, 120, 40], r, life, a); };

// respingo viscoso: gotas grossas que voam, esticam com a velocidade e escurecem em 20 quadros (desenhado, sem partícula)
FXD.brsRespingo = {
  life: 0.55,
  draw(ctx, e, age) {
    const rr = rng(e.seed), [x, y] = e.p, g = 1500;
    for (let i = 0; i < e.n; i++) {
      const a = (e.dir + (rr() - 0.5) * 130) * DEG, v = (240 + rr() * 380) * e.k, t = age;
      const vx = Math.cos(a) * v, vy = Math.sin(a) * v + g * t;
      const px = x + Math.cos(a) * v * t, py = Math.min(-1, y + Math.sin(a) * v * t + 0.5 * g * t * t);
      const esc = clamp(t / 0.33, 0, 1), r = (2.4 + rr() * 2.6) * e.k, st = clamp(Math.hypot(vx, vy) / 700, 0.4, 2);
      ctx.globalAlpha = 1 - clamp((t - 0.38) / 0.17, 0, 1);
      ctx.fillStyle = esc < 0.5 ? BRS_MIOLO : esc < 0.9 ? '#b8360c' : '#5a1a0a'; ctx.strokeStyle = BRS_INK; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.ellipse(px, py, r, r * st, Math.atan2(vy, vx) - Math.PI / 2, 0, TAU); ctx.fill(); ctx.stroke();
    }
  },
};
// rótulo flutuante (QUEBRA, GUARDA MOLE, +n)
FXD.brsTag = {
  life: 0.9, layer: 'front',
  draw(ctx, e, age) {
    const k = age / e.life, [x, y] = e.p;
    ctx.globalAlpha = 1 - clamp((k - 0.6) / 0.4, 0, 1);
    ctx.font = `${Math.round(e.size)}px ${typeof FONT_DISPLAY !== 'undefined' ? FONT_DISPLAY : 'sans-serif'}`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const yy = y - 30 * Ease.o(Math.min(1, k * 2));
    ctx.lineWidth = 5; ctx.strokeStyle = BRS_INK; ctx.strokeText(e.text, x, yy);
    ctx.fillStyle = e.color; ctx.fillText(e.text, x, yy);
  },
};
// a marca no chão que esfria: rachaduras de luz que escurecem (somem em menos de um segundo)
FXD.brsMarca = {
  life: 0.8, layer: 'back',
  draw(ctx, e, age) {
    const k = age / e.life, rr = rng(e.seed), a = 1 - clamp((k - 0.4) / 0.6, 0, 1);
    ctx.globalAlpha = a; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (let i = 0; i < e.n; i++) {
      const dir = (rr() < 0.5 ? -1 : 1), L = e.r * (0.5 + rr() * 0.7), pts = [[e.x, -1]];
      for (let j = 1; j <= 3; j++) pts.push([e.x + dir * L * j / 3 + (rr() - 0.5) * 10, -1 + (rr() - 0.5) * 3]);
      ctx.strokeStyle = BRS_INK; ctx.lineWidth = 4; poly(ctx, pts); ctx.stroke();
      ctx.strokeStyle = k < 0.5 ? BRS_MIOLO : '#7a2408'; ctx.lineWidth = 2; poly(ctx, pts); ctx.stroke();
    }
  },
};
// o ar quente que treme sobre a poça e sobre o braço em brasa (faixas onduladas claras)
FXD.brsTremor = {
  life: 0.6,
  draw(ctx, e, age) {
    const k = age / e.life, [x, y] = fxPos(e, null);
    ctx.globalAlpha = 0.22 * (1 - k); ctx.strokeStyle = '#ffe9c8'; ctx.lineWidth = 1.4;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      for (let j = 0; j <= 8; j++) { const yy = y - j * 9 - age * 60 - i * 12, xx = x + (i - 1) * 12 + Math.sin(j * 1.3 + age * 14 + i) * 4; if (j === 0) ctx.moveTo(xx, yy); else ctx.lineTo(xx, yy); }
      ctx.stroke();
    }
  },
};
// a quebra da crosta: anel de lascas que abre a partir do punho e o miolo que derrama
FXD.brsQuebra = {
  life: 0.36, layer: 'front',
  draw(ctx, e, age) {
    const k = age / e.life, rr = rng(e.seed), [x, y] = e.p, n = 6 + e.n * 3, R = (30 + e.n * 16) * Ease.o(k);
    ctx.globalAlpha = 1 - k * k;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(x, y, 0, x, y, R * 1.3 + 10);
    g.addColorStop(0, `rgba(255,233,168,${0.7 * (1 - k)})`); g.addColorStop(0.5, `rgba(${BRS_MIOLO_RGB},${0.4 * (1 - k)})`); g.addColorStop(1, 'rgba(255,90,20,0)');
    ctx.fillStyle = g; circle(ctx, x, y, R * 1.3 + 10); ctx.fill(); ctx.restore();
    for (let i = 0; i < n; i++) {
      const a = i / n * TAU + rr() * 0.4, d = R * (0.7 + rr() * 0.5), r = (3 + rr() * 3 + e.n) * (1 - k * 0.4);
      const px = x + Math.cos(a) * d, py = y + Math.sin(a) * d * 0.8;
      const pts = [[px - r, py - r * 0.4], [px, py - r], [px + r, py - r * 0.2], [px + r * 0.4, py + r * 0.8], [px - r * 0.7, py + r * 0.5]];
      poly(ctx, pts); ctx.closePath(); ctx.fillStyle = BRS_CROSTA; ctx.fill(); ctx.strokeStyle = BRS_INK; ctx.lineWidth = 1.6; ctx.stroke();
      poly(ctx, [pts[0], pts[1], [px, py]]); ctx.closePath(); ctx.fillStyle = BRS_CROSTA_HI; ctx.fill();
    }
  },
};

// ---------- impactos ----------
function brsImpacto(x, y, dir, dmg, s, big = 0, quente = 0.6) {
  Effects.spawn('impact', { p: [x, y], size: 34 * s, color: quente > 0.5 ? '255,160,70' : '230,200,180', spikeColor: '255,240,210', spikes: 8 });
  brsLascas2D(x, y, Math.round(3 + 3 * s), dir > 0 ? -30 : -150, 110, 420 * s, 4);
  if (quente > 0.3) brsRespingo(x, y, Math.round(3 + 2 * s), dir > 0 ? -40 : -140, 0.8 + 0.3 * s);
  bloodSpray(x, y, Math.max(1, Math.round(dmg / 22)), dir);
  if (big >= 1) { brsRochas(x, y, 3 + 2 * big, { dir: dir > 0 ? -30 : -150, speed: 520 + 180 * big }); brsLuz(x, y + 40, 220 + 60 * big, 0.6); }
  if (big >= 2) {
    if (brsK4()) { Kairos.impactFrame(2, { ink: [13, 10, 9], paper: [255, 178, 58] }); Kairos.shot('slam', { dir }); Kairos.wave(x, y, { amp: 18, r: 280, life: 0.3 }); }
    Camera.shake(11, 0.3);
  }
}
Object.assign(FXP.hitTypes, {
  // o punho de basalto: lasca e respingo
  brsSoco: (x, y, dir, big, dmg) => brsImpacto(x, y, dir, dmg, 0.9 + big * 0.3, big, 0.5),
  brsSocoGrande: (x, y, dir, big, dmg) => { brsImpacto(x, y, dir, dmg, 1.3 + big * 0.25, Math.max(1, big), 0.8); Effects.spawn('ring', { p: [x, y], r0: 10, r1: 110, w: 6, color: BRS_QUENTE_RGB, life: 0.22 }); Camera.shake(6 + big * 3, 0.24); },
  brsSocoPlaca: (x, y, dir, big, dmg) => { brsImpacto(x, y, dir, dmg, 1.1, big, 0.7); Effects.spawn('brsQuebra', { p: [x, y], n: 1 + big }); },
  brsGanchoHit: (x, y, dir, big, dmg) => { brsImpacto(x, y, dir, dmg, 1.1 + big * 0.2, big, 0.7); brsLascas2D(x, y, 4, -90, 50, 640); },
  brsEsternoHit: (x, y, dir, big, dmg) => { brsImpacto(x, y, dir, dmg, 1.6, 2, 0.9); Effects.spawn('brsQuebra', { p: [x, y], n: 4 }); },
  brsCabecadaHit: (x, y, dir, big, dmg) => { brsImpacto(x, y, dir, dmg, 1.4, 2, 0.6); brsLascas2D(x, y, 8, -90, 70, 700); },
  brsPulsoHit: (x, y, dir, big, dmg) => { brsImpacto(x, y, dir, dmg, 0.9, 0, 1); brsFumaca(x, y, 5, 14); },
  // corpo, joelho e pé: pedra e poeira
  brsPedraHit: (x, y, dir, big, dmg) => { brsImpacto(x, y, dir, dmg, 0.9 + big * 0.25, big, 0); brsPo(x, y, 3, dir > 0 ? -30 : -150); },
  brsOmbroHit: (x, y, dir, big, dmg) => { brsImpacto(x, y, dir, dmg, 1.3, Math.max(1, big), 0.2); brsPo(x, y, 6, dir > 0 ? 0 : 180); Effects.spawn('speedlines', { dir, life: 0.2, n: 8, alpha: 0.3 }); },
  brsPisaoHit: (x, y, dir, big, dmg) => {
    brsImpacto(x, -14, dir, dmg, 1.1, big, 0.3);
    Effects.spawn('ring', { p: [x, -3], r0: 12, r1: 150 + big * 50, squash: 0.2, w: 6, color: '230,200,180', life: 0.28 });
    brsPo(x, -3, 6); brsMarca(x, 60, { n: 5 });
    if (brsK4()) Kairos.wave(x, -10, { amp: 10 + big * 6, r: 240, life: 0.3 });
  },
  brsMalhoHit: (x, y, dir, big, dmg) => { FXP.hitTypes.brsPisaoHit(x, y, dir, Math.max(1, big), dmg); brsRespingo(x, -10, 8, -90, 1.2); },
  brsRachaHit: (x, y, dir, big, dmg) => { brsImpacto(x, -10, dir, dmg, 0.9, 0, 0.5); brsMarca(x, 80, { n: 3 }); },
  brsFioHit: (x, y, dir, big, dmg) => { brsImpacto(x, y, dir, dmg, 1.4, 2, 1); brsRespingo(x, y, 10, -60, 1.4); },
  brsCrateraHit: (x, y, dir, big, dmg) => { FXP.hitTypes.brsPisaoHit(x, y, dir, 2, dmg); brsRochas(x, -10, 8, { speed: 640 }); },
  brsBolaHit: (x, y, dir, big, dmg) => { brsImpacto(x, y, dir, dmg, 1.2, 1, 0.2); brsFumaca(x, y, 6, 20); },
  brsSuplexHit: (x, y, dir, big, dmg) => { FXP.hitTypes.brsPisaoHit(x, y, dir, 2, dmg); Camera.shake(14, 0.4); },
  // agarrões: o calor no peito do rival
  brsAgarra: (x, y, dir) => { Effects.spawn('impact', { p: [x, y], size: 30, color: BRS_QUENTE_RGB, spikes: 6 }); brsFumaca(x, y, 4, 14); void dir; },
  brsHugHit: (x, y, dir, big, dmg) => { brsImpacto(x, y, dir, dmg, 1.2, 1, 0.9); Effects.spawn('brsQuebra', { p: [x, y], n: 2 }); brsFumaca(x, y, 6, 18); },
  brsArremessoHit: (x, y, dir, big, dmg) => { brsImpacto(x, y, dir, dmg, 1.6, 2, 0.4); Effects.spawn('speedlines', { dir, life: 0.3, n: 12, alpha: 0.4 }); },
  brsEmpurraoHit: (x, y, dir, big, dmg) => { brsImpacto(x, y, dir, dmg, 1.5, 2, 0.5); brsPo(x, -3, 8, dir > 0 ? 0 : 180); Effects.spawn('speedlines', { dir, life: 0.3, n: 12, alpha: 0.4 }); },
  // a poça e a placa
  brsGushHit: (x, y, dir, big, dmg) => { brsImpacto(x, y, dir, dmg, 1.3, 1, 1); brsRespingo(x, y, 9, -90, 1.4); brsFumaca(x, y - 30, 6, 22); },
  brsBlobHit: (x, y, dir, big, dmg) => { brsImpacto(x, y, dir, dmg, 1, 0, 0.6); brsRespingo(x, y, 6, -70, 1); },
  brsCuspeHit: (x, y, dir, big, dmg) => { brsRespingo(x, y, 6, -70, 0.9); brsFumaca(x, y, 3, 12); bloodSpray(x, y, 1, dir); void big; void dmg; },
  brsXChaoHit: (x, y, dir, big, dmg) => { brsImpacto(x, y, dir, dmg, 1.4, 1, 0.8); brsPo(x, -3, 6); },
});

// ---------- projéteis ----------
// a poça: mancha viscosa abaixo do chão, borda no accent e contorno de tinta; acesa na largura exata da caixa que
// queima; no fim a crosta fecha das bordas para o centro. Entidade sem corpo: o centro está em P.px
PROJ.brsPool.draw = (ctx, P, x0, y0, G) => {
  const x = P.px, w = P.w, life = P.life || 1, t = P.t || 0;
  if (!Number.isFinite(x) || !Number.isFinite(w)) return;
  const fim = clamp((life - t) / 18, 0, 1), nasce = Ease.o(clamp(t / 6, 0, 1)), hw = (w / 2) * nasce, h = 7 + w * 0.02;
  const lit = hw * fim, fr = (G && G.frame) || t;
  ctx.save(); ctx.lineJoin = 'round';
  // a crosta que se forma por baixo e nas bordas (escura, sempre na largura toda)
  ctx.fillStyle = BRS_CROSTA; ctx.strokeStyle = BRS_INK; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(x, 3, hw + 4, h, 0, 0, TAU); ctx.fill(); ctx.stroke();
  if (lit > 1) {
    // o miolo aceso: a largura da caixa
    ctx.fillStyle = BRS_MIOLO; ctx.beginPath(); ctx.ellipse(x, 2.5, lit, h * 0.72, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#ff6a1a'; ctx.lineWidth = 2.4; ctx.stroke();
    ctx.fillStyle = BRS_QUENTE; ctx.beginPath(); ctx.ellipse(x, 2, lit * 0.6, h * 0.34, 0, 0, TAU); ctx.fill();
    // bolhas que sobem e estouram (viscoso, nada de chama)
    for (let i = 0; i < 3; i++) {
      const ph = ((fr * 0.03 + i * 0.37 + P.id * 0.13) % 1), bx = x + Math.sin(i * 2.4 + P.id) * lit * 0.6, br = 2 + ph * 3;
      ctx.globalAlpha = 1 - ph; ctx.fillStyle = BRS_BRANCO; ctx.strokeStyle = BRS_INK; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(bx, 1 - ph * 3, br, Math.PI, TAU); ctx.fill(); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    // luz de baixo
    ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(x, -10, 0, x, -10, lit * 1.4 + 30);
    g.addColorStop(0, `rgba(${BRS_MIOLO_RGB},${0.3 * fim})`); g.addColorStop(1, 'rgba(255,90,20,0)');
    ctx.fillStyle = g; ctx.fillRect(x - lit * 1.4 - 30, -80, lit * 2.8 + 60, 90);
  }
  ctx.restore();
  if (fr % 9 === P.id % 9 && fim > 0.2) brsFumaca(x + Math.sin(fr) * hw * 0.5, -4, 1, 14);
};
// o jorro: a poça estoura numa coluna curta de magma viscoso, com placas voando
PROJ.brsGush.draw = (ctx, P) => {
  const t = P.t || 0, k = clamp(t / 4, 0, 1), fim = clamp((16 - t) / 6, 0, 1), H = 170 * Ease.o(k) * (0.4 + 0.6 * fim), x = P.x;
  ctx.save(); ctx.lineJoin = 'round';
  const pts = [];
  for (let i = 0; i <= 8; i++) { const u = i / 8; pts.push([x - 35 * (1 - u * 0.45) + Math.sin(t * 0.9 + i) * 3, -H * u]); }
  for (let i = 8; i >= 0; i--) { const u = i / 8; pts.push([x + 35 * (1 - u * 0.45) + Math.sin(t * 0.8 + i * 1.7) * 3, -H * u]); }
  poly(ctx, pts); ctx.closePath(); ctx.fillStyle = BRS_MIOLO; ctx.fill(); ctx.strokeStyle = BRS_INK; ctx.lineWidth = 3.4; ctx.stroke();
  poly(ctx, pts.map(p => [lerp(x, p[0], 0.45), p[1]])); ctx.closePath(); ctx.fillStyle = BRS_QUENTE; ctx.fill();
  // a cabeça da coluna: um borbotão grosso
  ctx.fillStyle = BRS_MIOLO; ctx.beginPath(); ctx.ellipse(x, -H, 30, 16, 0, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.restore();
};
// a Bomba de Placa: a placa arrancada gira e cai; o cuspe de brasa é uma gota acesa
PROJ.brsBlob.draw = (ctx, P, x, y) => {
  const t = P.t || 0;
  ctx.save(); ctx.translate(x, y); ctx.lineJoin = 'round';
  if (P.weak) {
    ctx.fillStyle = BRS_MIOLO; ctx.strokeStyle = BRS_INK; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.ellipse(0, 0, 9, 13, Math.atan2(P.vy, P.vx) - Math.PI / 2, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.fillStyle = BRS_BRANCO; circle(ctx, 0, 0, 3.5); ctx.fill();
  } else {
    ctx.rotate(t * 0.4 * (P.face || 1));
    const pts = [[-16, -10], [-2, -16], [15, -8], [13, 9], [-3, 14], [-15, 6]];
    poly(ctx, pts); ctx.closePath(); ctx.fillStyle = BRS_CROSTA; ctx.fill(); ctx.strokeStyle = BRS_INK; ctx.lineWidth = 2.6; ctx.stroke();
    poly(ctx, [pts[0], pts[1], pts[2], [0, 0]]); ctx.closePath(); ctx.fillStyle = BRS_CROSTA_HI; ctx.fill();
    ctx.strokeStyle = BRS_MIOLO; ctx.lineWidth = 2.6; poly(ctx, [pts[3], pts[4], pts[5]]); ctx.stroke();
  }
  ctx.restore();
  if (t % 3 === 0) Particles.burst(PT.SMOKE, x, y, 1, { dir: -90, spread: 40, speed: 40, size: 10, life: 0.5, alpha: 0.25, grow: 1.6, rgb: [107, 99, 94] });
};

// ---------- movimento base e golpes ----------
const brsPunhoDe = (F, view, side = 0) => (view && view.S && view.S[side ? 'hB' : 'hF'] ? view.S[side ? 'hB' : 'hF'].slice() : [F.x + F.face * 70, F.y - 80]);
const brsExV = view => (view && view.extra && view.extra.brs ? view.extra : null);
Object.assign(FXP.moves, {
  // a cada quadro: o tremor de ar quente sobre o braço em brasa, a fumaça da poça, a entrada e a vitória
  'frame.lava'(F, view) {
    if (!view || !view.S) return;
    const ex = brsExV(view), t = view.t || 0;
    if (ex) for (let s = 0; s < 2; s++) if (ex.heat[s] > 0.6 && t % 24 === s * 12) Effects.spawn('brsTremor', { p: brsPunhoDe(F, view, s), life: 0.6 });
    if (F.st === 'run' && t % 14 === 0) Sound.sfx('brsStep', 0.35, { pitch: 0.9 });
    if (F.anim === 'intro') {
      if (F.af === 40) { brsRochas(F.x, -60, 10, { speed: 620, size: 12 }); brsPo(F.x, -3, 8); Camera.shake(8, 0.3); Sound.sfx('brsBreak3', 0.9); brsLuz(F.x, -40, 320, 0.8); }
      if (F.af === 92) Sound.sfx('brsCrust', 0.8);
      if (F.af === 104) { Sound.sfx('brsCrust', 0.9, { pitch: 0.8 }); brsFumaca(F.x, F.y - 120, 5, 20); }
    }
    if (F.anim === 'victory') {
      if (F.af === 24) { for (const s of [0, 1]) brsPo(brsPunhoDe(F, view, s)[0], -3, 4); Sound.sfx('brsStomp', 0.6); }
      if (F.af > 30 && F.af < 110 && F.af % 16 === 0) Sound.sfx('brsCrust', 0.5, { pitch: 0.9 + (F.af % 3) * 0.1 });
    }
  },
  'land.lava'(F, view, e) {
    const v = e && e.v ? e.v : 600;
    if (view && view.extra && view.extra.land) view.extra.land(v);
    brsPo(F.x, -3, v > 1000 ? 6 : 3);
    if (v > 900) { Sound.sfx('brsClack', 0.6); Camera.shake(3, 0.12); }
  },
  'jump.lava'(F, view, e) { brsPo(F.x, -3, e && e.n === 1 ? 5 : 3); if (!(e && e.n === 1)) { Effects.spawn('ring', { p: [F.x, F.y + 10], r0: 10, r1: 70, squash: 0.3, w: 4, color: BRS_QUENTE_RGB, life: 0.22 }); Sound.sfx('brsMolten', 0.4); } },
  'dash.lava'(F) { brsPo(F.x - F.face * 30, -3, 5, F.face > 0 ? 180 : 0); Sound.sfx('brsStep', 0.5); },
  'airdash.lava'(F, view, dx) { Effects.spawn('speedlines', { dir: dx, life: 0.18, n: 6, alpha: 0.3 }); },
  'wallGrab.lava'(F, view, e) { brsLascas2D(e.side * WALL_FACE - e.side * 4, F.y - 110, 5, e.side > 0 ? 180 : 0, 60, 300); },
  // o golpe arma: a crosta range e o miolo acende
  brsArmaFx(F, view) { brsLuz(F.x, F.y - 60, 200, 0.5); const p = brsPunhoDe(F, view, 1); brsFumaca(p[0], p[1], 2, 12); },
  brsSocoFx(F, view) { const p = brsPunhoDe(F, view, 1); Effects.spawn('speedlines', { dir: F.face, life: 0.16, n: 6, alpha: 0.28 }); brsLascas2D(p[0], p[1], 2, F.face > 0 ? -20 : -160, 60, 300); },
  brsArrancaFx(F) { brsPo(F.x - F.face * 30, -4, 7, F.face > 0 ? 180 : 0); Effects.spawn('speedlines', { dir: F.face, life: 0.22, n: 10, alpha: 0.35 }); },
  brsSobeFx(F, view) { const p = brsPunhoDe(F, view, 0); brsLascas2D(p[0], p[1], 3, -90, 60, 500); brsPo(F.x, -3, 3); },
  brsPisaoFx(F) { const x = F.x + F.face * 70; brsPo(x, -3, 7); brsMarca(x, 70, { n: 5 }); Camera.shake(6, 0.2); if (brsK4()) Kairos.wave(x, -6, { amp: 9, r: 220, life: 0.28 }); },
  brsAssentaFx(F) { brsPo(F.x, -3, 4); brsLuz(F.x, -20, 240, 0.4, 0.6); },
  brsVarridaFx(F, view) { Effects.spawn('slash', { p: view.S.sh.slice(), r: 110, face: F.face, a0: -140, a1: 30, color: '255,178,58', life: 0.16 }); },
  brsMalhoFx(F) { const x = F.x + F.face * 90; brsPo(x, -3, 9); brsRespingo(x, -6, 6, -90, 1); brsMarca(x, 90, { n: 6 }); Camera.shake(8, 0.24); if (brsK4()) Kairos.wave(x, -6, { amp: 12, r: 260, life: 0.3 }); },
  brsXChama(F, view) { Effects.spawn('charge', { follow: () => brsPunhoDe(F, view, 0), life: 0.34, r: 160, n: 22, color: BRS_QUENTE_RGB }); brsLuz(F.x, F.y - 40, 360, 0.7, 0.5); },
  brsPassoFx(F) { brsPo(F.x, -3, 3, F.face > 0 ? 180 : 0); },
  brsRasteiroFx(F) { const x = F.x + F.face * 100; brsPo(x, -3, 4); brsLascas2D(x, -6, 3, -90, 80, 260); },
  // pouso dos aéreos de chão: o tremor e, se houve jorro, a luz de baixo
  brsPousoFx(F, view, o) {
    const x = F.x + F.face * 30, w = (o && o.w) || 1;
    brsPo(x, -3, Math.round(6 * w)); brsMarca(x, 60 * w, { n: 5 });
    Effects.spawn('ring', { p: [x, -3], r0: 12, r1: 160 * w, squash: 0.2, w: 6, color: '230,200,180', life: 0.26 });
    Camera.shake(6 * w, 0.22);
    if (view && view.extra && view.extra.land) view.extra.land(1500);
  },
});

// ---------- eventos da mecânica ----------
const brsFighterView = (G, slot) => [G.M.fighters[slot], G.views[slot]];
Object.assign(FXP.events, {
  // uma camada nova fechou: estalo de louça esfriando e o vapor que escapa
  brsCrust(e, G) {
    const [F, v] = brsFighterView(G, e.slot);
    const p = brsPunhoDe(F, v, e.arm === 1 ? 1 : 0);
    brsFumaca(p[0], p[1], 2, 10);
    Sound.sfx('brsCrust', e.why === 'caldeira' ? 1 : 0.55, { pitch: 0.9 + (e.n || 1) * 0.08 });
  },
  brsLoss(e) { void e; },
  // a quebra: o anel de lascas no punho, o respingo e o estouro (1, 2, 3 camadas ou mais)
  brsBreak(e, G) {
    const [F, v] = brsFighterView(G, e.slot);
    const p = e.arm === 2 ? brsMix(brsPunhoDe(F, v, 0), brsPunhoDe(F, v, 1), 0.5) : brsPunhoDe(F, v, e.arm);
    Effects.spawn('brsQuebra', { p, n: e.n });
    brsRespingo(p[0], p[1], 4 + e.n * 2, F.face > 0 ? -40 : -140, 1 + e.n * 0.15);
    brsRochas(p[0], p[1], 2 + e.n * 2, { dir: F.face > 0 ? -30 : -150, speed: 420 + 80 * e.n });
    brsLuz(p[0], p[1] + 30, 200 + 50 * e.n, 0.7);
    if (e.n >= 3) { Camera.shake(6 + e.n, 0.22); if (brsK4()) Kairos.chroma(0.18, 0.14); }
    brsTag(F.x, F.y - 260, 'QUEBRA ×' + e.n, BRS_BRANCO, 22 + e.n * 2);
    Sound.sfx('brsBreak' + Math.min(3, Math.max(1, e.n)), 0.9);
  },
  brsWhiff(e, G) { const [F, v] = brsFighterView(G, e.slot); const p = brsPunhoDe(F, v, e.arm === 1 ? 1 : 0); brsRespingo(p[0], p[1], 5, 90, 0.9); },
  // a poça derramou
  brsPool(e) { brsRespingo(e.px, -8, 6, -90, 0.9); brsFumaca(e.px, -6, 3, 16); Sound.sfx('brsPool', 0.7); },
  brsPoolEnd(e) { if (e.why !== 'jorro') { brsFumaca(e.px, -4, 3, 14); Sound.sfx('brsSoft', 0.25, { pitch: 1.3 }); } },
  // o jorro: a poça estoura (a coluna é o projétil)
  brsGush(e) {
    brsRespingo(e.px, -20, 12, -90, 1.6); brsRochas(e.px, -20, 6, { speed: 760, spread: 50 });
    brsLuz(e.px, -60, 380, 1, 0.4); Camera.shake(9, 0.3);
    if (brsK4()) Kairos.wave(e.px, -20, { amp: 16, r: 300, life: 0.32 });
  },
  // gruda: o chiado do magma colado no corpo dele
  brsGruda(e) { brsFumaca(e.px, e.py, 3, 12); Sound.sfx('brsMolten', 0.5); },
  // a armadura aguentou e lascou uma placa
  brsChip(e, G) {
    const [F, v] = brsFighterView(G, e.slot), p = brsPunhoDe(F, v, e.arm);
    brsLascas2D(p[0], p[1], 5, -90, 120, 420, 5); brsRochas(p[0], p[1], 2, { speed: 360 });
    Sound.sfx('brsChip', 0.9);
  },
  brsSoft(e, G) { const F = G.M.fighters[e.slot]; brsTag(F.x, F.y - 250, 'GUARDA MOLE', '#ff8f6b', 22); brsFumaca(F.x + F.face * 40, F.y - 110, 3, 14); Sound.sfx('brsSoft', 0.8); },
  brsSettle(e, G) { const F = G.M.fighters[e.slot]; brsPo(F.x, -3, 3); brsLuz(F.x, -30, 220, 0.5); Sound.sfx('brsSettle', 0.7, { pitch: 0.9 + e.n * 0.1 }); },
  brsBurn(e, G) { const D = G.M.fighters[e.target]; brsFumaca(D.x, -6, 3, 14); brsRespingo(D.x, -4, 3, -90, 0.6); Sound.sfx('brsBurn', 0.6); },
  brsSplash(e) { brsRespingo(e.px, -6, e.weak ? 4 : 8, -90, e.weak ? 0.7 : 1.1); if (!e.weak) brsLascas2D(e.px, -6, 4, -90, 120, 300); Sound.sfx(e.weak ? 'brsMolten' : 'brsPool', 0.6); },
  // passar a crosta: os punhos batem e as placas escorregam de um braço para o outro
  brsPass(e, G) {
    const [F, v] = brsFighterView(G, e.slot), p = brsMix(brsPunhoDe(F, v, 0), brsPunhoDe(F, v, 1), 0.5);
    Effects.spawn('ring', { p, r0: 6, r1: 60, w: 4, color: BRS_QUENTE_RGB, life: 0.18 });
    if (e.n) brsLascas2D(p[0], p[1], 2 + e.lost * 3, -90, 140, 380);
    if (e.lost) brsTag(F.x, F.y - 250, '−' + e.lost, '#cfc4bb', 20);
  },
  brsPlacaSolta(e, G) { const [F, v] = brsFighterView(G, e.slot), p = brsPunhoDe(F, v, 0); if (!e.weak) brsLascas2D(p[0], p[1], 3, 60, 80, 260); Sound.sfx(e.weak ? 'brsMolten' : 'brsChip', 0.6); },
  brsTrocaLado(e, G) { const F = G.M.fighters[e.slot]; brsPo(e.x1, -3, 4); void F; },
});
