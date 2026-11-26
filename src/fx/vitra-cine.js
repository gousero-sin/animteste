// The Ember Crucible — supremo cinematográfico em 3 atos de Vitra: VITRAL DA CATEDRAL (CINE.vtrCathedral).
// Ato 1: A Nave Escura de uma Catedral Gótica Monumental cobre 100% da câmera (ctx.getTransform()); arcos ogivais de
//        chumbo se fecham e fios de vidro incandescente prendem o rival no centro da Rosácea Gigantesca.
// Ato 2: Os 3 vitrais góticos (Rubi, Cobalto e Âmbar) acendem um por um, disparando feixes volumétricos largos de luz
//        sagrada em ângulos cruzados (Kairos.shot com Dutch tilt + Kairos.light).
// Ato 3: Vitra flutua diante da Rosácea, toca o cristal central com a ponta da cana — trincas brancas luminosas correm
//        pela tela inteira — seguidas de impactFrame prismático e estilhaçamento completo em dezenas de painéis!
'use strict';

const vtrCineOn = M => M && M.cine && M.cine.id === 'vtrCathedral';
const vtrCineF = env => env.M.cine.f + (env.alpha || 0);

// Coordenadas do mundo cobrindo 100% do enquadramento atual da câmera (mesmo com zoom, pan ou Dutch tilt)
function vtrView(ctx) {
  const T = ctx.getTransform(), W = ctx.canvas.width, H = ctx.canvas.height;
  const det = T.a * T.d - T.b * T.c || 1;
  const toW = (sx, sy) => [
    (T.d * (sx - T.e) - T.c * (sy - T.f)) / det,
    (-T.b * (sx - T.e) + T.a * (sy - T.f)) / det,
  ];
  const c0 = toW(0, 0), c1 = toW(W, 0), c2 = toW(W, H), c3 = toW(0, H);
  const xs = [c0[0], c1[0], c2[0], c3[0]], ys = [c0[1], c1[1], c2[1], c3[1]];
  const x0 = Math.min(...xs) - 180, x1 = Math.max(...xs) + 180;
  const top = Math.min(-340, Math.min(...ys) - 80), bot = Math.max(40, Math.max(...ys) + 80);
  const mx0 = (c0[0] + c3[0]) * 0.5, mx1 = (c1[0] + c2[0]) * 0.5;
  return { top, bot, x0, x1, w: x1 - x0, x: u => lerp(mx0, mx1, u) };
}

function vtrDrawLancet(ctx, lx, base, lh, lw, litK, rgb) {
  const top = base - lh;
  const arch = [
    [lx - lw / 2, base],
    [lx - lw / 2, top + lw * 0.85],
    [lx - lw * 0.34, top + lw * 0.24],
    [lx, top],
    [lx + lw * 0.34, top + lw * 0.24],
    [lx + lw / 2, top + lw * 0.85],
    [lx + lw / 2, base],
  ];
  poly(ctx, arch); ctx.closePath();
  if (litK > 0.02) {
    const g = ctx.createLinearGradient(lx, top, lx, base);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.18, `rgba(${rgb},${0.55 + 0.42 * litK})`);
    g.addColorStop(0.75, `rgba(${rgb},${0.32 + 0.52 * litK})`);
    g.addColorStop(1, `rgba(${rgb},${0.18 + 0.38 * litK})`);
    ctx.fillStyle = g;
  } else {
    ctx.fillStyle = 'rgba(20,24,42,0.88)';
  }
  ctx.fill();

  // Malha gótica interna de chumbo: montante central, losangos e rosácea trilobada no topo
  ctx.save();
  ctx.clip();
  ctx.strokeStyle = VTR_LEAD; ctx.lineWidth = 3.2;
  poly(ctx, [[lx, top + lw * 0.45], [lx, base]]); ctx.stroke();
  const rows = 5;
  for (let r = 1; r <= rows; r++) {
    const y = lerp(top + lw * 0.8, base, r / (rows + 0.5));
    poly(ctx, [[lx - lw / 2, y], [lx, y - lw * 0.32], [lx + lw / 2, y], [lx, y + lw * 0.32], [lx - lw / 2, y]]);
    ctx.stroke();
  }
  ctx.fillStyle = litK > 0.2 ? '#fffef2' : 'rgba(90,110,150,0.28)';
  circle(ctx, lx, top + lw * 0.48, lw * 0.2); ctx.fill();
  ctx.strokeStyle = VTR_LEAD; ctx.lineWidth = 3.2; circle(ctx, lx, top + lw * 0.48, lw * 0.2); ctx.stroke();
  ctx.restore();

  ctx.strokeStyle = VTR_LEAD; ctx.lineWidth = 6.5; poly(ctx, arch); ctx.closePath(); ctx.stroke();
  ctx.strokeStyle = VTR_BRASS; ctx.lineWidth = 2.0; poly(ctx, arch); ctx.closePath(); ctx.stroke();
}

// ---------- FUNDO MONUMENTAL: NAVE ESCURA DA CATEDRAL GÓTICA + ROSÁCEA GIGANTE ----------
FXD.vtrXScene = {
  layer: 'back', life: 6.8,
  draw(ctx, e, age, env) {
    const M = env.M;
    if (!vtrCineOn(M)) { e.life = age; return; }
    const f = vtrCineF(env);
    const on = clamp((f - 2) / 14, 0, 1) * (1 - clamp((f - 216) / 4, 0, 1));
    if (on < 0.01) return;

    const V = vtrView(ctx), D = M.fighters[1 - M.cine.a];
    const cx = e.cx !== undefined ? e.cx : D.x;
    const roseY = Math.min(-245, V.top * 0.44);
    const R = Math.max(245, Math.min(390, -V.top * 0.46));
    const closeK = Ease.o(clamp((f - 4) / 24, 0, 1));
    const rubyK = clamp((f - 52) / 10, 0, 1);
    const cobaltK = clamp((f - 84) / 10, 0, 1);
    const amberK = clamp((f - 116) / 10, 0, 1);
    const lightK = clamp((f - 146) / 12, 0, 1);

    ctx.save();
    ctx.globalAlpha = on;

    // 1) Fundo opaco cobrindo 100% da câmera: Nave Gótica Noturna + piso de mármore escuro
    const skyG = ctx.createLinearGradient(0, V.top, 0, 0);
    skyG.addColorStop(0, '#04050c');
    skyG.addColorStop(0.55, '#0b0e1e');
    skyG.addColorStop(1, '#14182c');
    ctx.fillStyle = skyG;
    ctx.fillRect(V.x0, V.top, V.w, -V.top + 4);

    const floorG = ctx.createLinearGradient(0, 0, 0, V.bot);
    floorG.addColorStop(0, '#101324');
    floorG.addColorStop(1, '#05060d');
    ctx.fillStyle = floorG;
    ctx.fillRect(V.x0, 0, V.w, V.bot);
    ctx.strokeStyle = 'rgba(212,168,79,0.28)'; ctx.lineWidth = 2;
    poly(ctx, [[V.x0, 0], [V.x1, 0]]); ctx.stroke();

    // 2) Três Vitrais Góticos Altos (Rubi à esquerda, Cobalto ao centro, Âmbar à direita)
    const naveH = Math.max(420, -V.top * 0.78) * closeK;
    const lancetSpecs = [
      [V.x(0.18), 108, naveH * 0.88, rubyK, VTR_FX_RGB[1]],
      [cx, 132, naveH * 0.98, cobaltK, VTR_FX_RGB[2]],
      [V.x(0.82), 108, naveH * 0.88, amberK, VTR_FX_RGB[3]],
    ];
    for (const [lx, lw, lh, lk, rgb] of lancetSpecs) {
      if (lh > 24) vtrDrawLancet(ctx, lx, -4, lh, lw, lk, rgb);
    }

    // 3) Rosácea Central Gigantesca ocupando o céu inteiro atrás do rival!
    const petals = 24;
    ctx.save();
    ctx.translate(cx, roseY);
    ctx.rotate(f * 0.0032);
    ctx.fillStyle = 'rgba(10,12,22,0.94)';
    circle(ctx, 0, 0, R); ctx.fill();

    for (let i = 0; i < petals; i++) {
      const a0 = (i / petals) * TAU, a1 = ((i + 1) / petals) * TAU, am = (a0 + a1) * 0.5;
      const cIdx = (i % 3) + 1;
      const lk = cIdx === 1 ? rubyK : cIdx === 2 ? cobaltK : amberK;
      const rgb = VTR_FX_RGB[cIdx];
      poly(ctx, [
        [Math.cos(a0) * R * 0.24, Math.sin(a0) * R * 0.24],
        [Math.cos(a0) * R * 0.84, Math.sin(a0) * R * 0.84],
        [Math.cos(am) * R * 0.98, Math.sin(am) * R * 0.98],
        [Math.cos(a1) * R * 0.84, Math.sin(a1) * R * 0.84],
        [Math.cos(a1) * R * 0.24, Math.sin(a1) * R * 0.24],
      ]);
      ctx.closePath();
      ctx.fillStyle = `rgba(${rgb},${0.16 + 0.72 * lk})`;
      ctx.fill();
      ctx.strokeStyle = VTR_LEAD; ctx.lineWidth = 3.2; ctx.stroke();
      // Medalhão trevo em cada raio
      if (i % 2 === 0) {
        const mx = Math.cos(am) * R * 0.64, my = Math.sin(am) * R * 0.64;
        ctx.fillStyle = lk > 0.2 ? VTR_FX_HI[cIdx] : 'rgba(60,72,105,0.4)';
        circle(ctx, mx, my, R * 0.048); ctx.fill();
        ctx.strokeStyle = VTR_LEAD; ctx.lineWidth = 2.2; circle(ctx, mx, my, R * 0.048); ctx.stroke();
      }
    }
    for (const [rk, lw, bw] of [[0.24, 5.5, 2.0], [0.52, 5.0, 1.8], [0.84, 5.5, 2.0], [1.0, 9.5, 3.0]]) {
      ctx.strokeStyle = VTR_LEAD; ctx.lineWidth = lw; circle(ctx, 0, 0, R * rk); ctx.stroke();
      ctx.strokeStyle = VTR_BRASS; ctx.lineWidth = bw; circle(ctx, 0, 0, R * rk); ctx.stroke();
    }
    ctx.fillStyle = `rgba(255,250,235,${0.48 + 0.5 * lightK})`;
    circle(ctx, 0, 0, R * 0.16); ctx.fill();
    ctx.strokeStyle = VTR_LEAD; ctx.lineWidth = 3.5; circle(ctx, 0, 0, R * 0.16); ctx.stroke();
    ctx.restore();

    // 4) Quatro Colunas Góticas Nervuradas + Arcos Ogivais fechando a Abóbada no topo!
    const colUs = [0.06, 0.28, 0.72, 0.94];
    for (const u of colUs) {
      const px = V.x(u), colH = (-V.top + 10) * closeK, cw = u === 0.06 || u === 0.94 ? 26 : 19;
      const cg = ctx.createLinearGradient(px - cw, 0, px + cw, 0);
      cg.addColorStop(0, '#090b16'); cg.addColorStop(0.45, '#222842'); cg.addColorStop(1, '#090b16');
      ctx.fillStyle = cg;
      ctx.fillRect(px - cw, -colH, cw * 2, colH);
      ctx.strokeStyle = VTR_LEAD; ctx.lineWidth = 3.5;
      ctx.strokeRect(px - cw, -colH, cw * 2, colH);
      // Nervuras verticais e capitel de latão
      ctx.strokeStyle = 'rgba(212,168,79,0.45)'; ctx.lineWidth = 1.6;
      poly(ctx, [[px, 0], [px, -colH]]); ctx.stroke();
      vtrLeadPoly(ctx, [[px - cw - 6, -colH * 0.68], [px + cw + 6, -colH * 0.68], [px + cw + 4, -colH * 0.68 + 12], [px - cw - 4, -colH * 0.68 + 12]], VTR_BRASS, 2.2, false);
      // Arco ogival subindo da coluna até a chave da abóbada
      ctx.strokeStyle = VTR_LEAD; ctx.lineWidth = 9;
      ctx.beginPath(); ctx.moveTo(px, -colH * 0.68); ctx.quadraticCurveTo(lerp(px, cx, 0.45), V.top * 0.95, cx, V.top + 18); ctx.stroke();
      ctx.strokeStyle = VTR_BRASS; ctx.lineWidth = 2.4; ctx.stroke();
    }

    // 5) ATO 2: Feixes Volumétricos Largos de Luz Sagrada cruzando a tela em ângulos distintos!
    const vx = D.x, vy = D.y - 108;
    const shafts = [
      [rubyK, V.x(0.15), V.top * 0.68, vx + 180, 12, 82, VTR_FX_RGB[1]],
      [cobaltK, cx - 30, V.top * 0.88, vx + 20, 12, 96, VTR_FX_RGB[2]],
      [amberK, V.x(0.85), V.top * 0.68, vx - 180, 12, 82, VTR_FX_RGB[3]],
    ];
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const [lk, sx0, sy0, ex1, ey1, hw, rgb] of shafts) {
      if (lk < 0.02) continue;
      const sg = ctx.createLinearGradient(sx0, sy0, ex1, ey1);
      sg.addColorStop(0, `rgba(${rgb},${0.62 * lk})`);
      sg.addColorStop(0.55, `rgba(${rgb},${0.36 * lk})`);
      sg.addColorStop(1, `rgba(${rgb},0)`);
      ctx.fillStyle = sg;
      poly(ctx, [[sx0 - hw * 0.75, sy0], [sx0 + hw * 0.75, sy0], [ex1 + hw * 1.45, ey1], [ex1 - hw * 1.45, ey1]]);
      ctx.closePath(); ctx.fill();
    }
    if (lightK > 0.02) {
      vtrGlow(ctx, [vx, vy], 290, 0.65 * lightK, '255,242,205');
    }
    ctx.restore();

    ctx.restore();
  },
};

// ---------- CAMADA FRONTAL: FIOS INCANDESCENTES DO ATO 1 + TRINCAS TELA-INTEIRA DO ATO 3 ----------
FXD.vtrXFront = {
  layer: 'front', life: 6.8,
  draw(ctx, e, age, env) {
    const M = env.M;
    if (!vtrCineOn(M)) { e.life = age; return; }
    const f = vtrCineF(env), D = M.fighters[1 - M.cine.a];
    const vx = D.x, vy = D.y - 108;

    // ATO 1..3 (f 8..215): Fios de vidro incandescente prendendo o rival no centro da Rosácea!
    if (f >= 8 && f <= 215) {
      const bindK = Ease.o(clamp((f - 8) / 22, 0, 1));
      const coolK = clamp((f - 34) / 20, 0, 1);
      const threadCol = mixHex('#ff8a24', VTR_BRASS_HI, coolK);
      const anchors = [[-260, -340], [260, -340], [-300, -90], [300, -90], [-190, 0], [190, 0]];
      ctx.save();
      ctx.lineCap = 'round';
      for (let i = 0; i < anchors.length; i++) {
        const ax = vx + anchors[i][0], ay = anchors[i][1];
        const tx = lerp(ax, vx + (i % 2 ? 14 : -14), bindK), ty = lerp(ay, vy + ((i >> 1) - 1) * 26, bindK);
        const mx = (ax + tx) * 0.5, my = (ay + ty) * 0.5 + Math.sin(f * 0.14 + i) * 14 * (1 - coolK * 0.6);
        ctx.strokeStyle = VTR_LEAD; ctx.lineWidth = 6.5;
        ctx.beginPath(); ctx.moveTo(ax, ay); ctx.quadraticCurveTo(mx, my, tx, ty); ctx.stroke();
        ctx.strokeStyle = threadCol; ctx.lineWidth = 3.0; ctx.stroke();
      }
      // Aro gótico prendendo o peito do rival
      if (bindK > 0.65) {
        ctx.strokeStyle = VTR_LEAD; ctx.lineWidth = 6;
        ctx.beginPath(); ctx.ellipse(vx, vy, 42, 16, -0.18, 0, Math.PI); ctx.stroke();
        ctx.strokeStyle = threadCol; ctx.lineWidth = 2.6; ctx.stroke();
      }
      ctx.restore();
    }

    // ATO 3 (f 201..216): Trincas brancas luminosas correm pela TELA INTEIRA ao toque da cana!
    if (f >= 201 && f <= 217) {
      const V = vtrView(ctx);
      const k = Ease.o(clamp((f - 201) / 13, 0, 1));
      const maxL = Math.hypot(V.w, V.bot - V.top) * 0.68 * k;
      ctx.save();
      vtrGlow(ctx, [vx, vy], 180 * k, 0.95, '255,255,255');
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      const rays = 18;
      for (let i = 0; i < rays; i++) {
        const baseA = (i / rays) * TAU + 0.13;
        const pts = [[vx, vy]];
        let px = vx, py = vy;
        for (let s = 1; s <= 5; s++) {
          const stepL = (maxL / 5) * (0.75 + ((i * 7 + s * 3) % 5) * 0.11);
          const jag = ((i + s) % 2 ? 1 : -1) * (0.11 + (s % 3) * 0.04);
          px += Math.cos(baseA + jag) * stepL;
          py += Math.sin(baseA + jag) * stepL;
          pts.push([px, py]);
          // Ramificação secundária da trinca
          if (s === 3 && k > 0.45) {
            const ba = baseA + (i % 2 ? 0.48 : -0.48), bl = stepL * 1.35;
            ctx.strokeStyle = 'rgba(180,225,255,0.85)'; ctx.lineWidth = 2.2;
            poly(ctx, [[px, py], [px + Math.cos(ba) * bl, py + Math.sin(ba) * bl]]); ctx.stroke();
          }
        }
        ctx.strokeStyle = 'rgba(140,210,255,0.55)'; ctx.lineWidth = 7.0; poly(ctx, pts); ctx.stroke();
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.8; poly(ctx, pts); ctx.stroke();
      }
      ctx.restore();
    }
  },
};

// ---------- ESTILHAÇAMENTO COMPLETO DA CATEDRAL EM DEZENAS DE PAINÉIS DE VITRAL ----------
FXD.vtrXCathedralShatter = {
  layer: 'front', life: 1.05,
  draw(ctx, e, age) {
    const V = vtrView(ctx), k = age / e.life, rr = rng(731);
    const fade = clamp(1 - Math.pow(k, 1.8), 0, 1);
    ctx.save();
    ctx.globalAlpha = fade;
    for (let i = 0; i < 46; i++) {
      const a = rr() * TAU, sp = 280 + rr() * 880;
      const x0 = e.x + (rr() - 0.5) * V.w * 0.55;
      const y0 = e.y + (rr() - 0.5) * 320;
      const x = x0 + Math.cos(a) * sp * age;
      const y = y0 + Math.sin(a) * sp * age + 520 * age * age;
      const sz = (16 + rr() * 24) * (1 - k * 0.28);
      const rot = rr() * TAU + age * (rr() - 0.5) * 14;
      const ci = (i % 3) + 1;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      vtrLeadPoly(ctx, [[0, -sz * 1.15], [sz * 0.85, -sz * 0.1], [sz * 0.35, sz], [-sz * 0.78, sz * 0.45], [-sz * 0.65, -sz * 0.55]], `rgba(${VTR_FX_RGB[ci]},0.86)`, 3.0, false);
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      circle(ctx, -sz * 0.18, -sz * 0.25, sz * 0.18); ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  },
};

function vtrXGrandHit(x, y, dir, dmg) {
  vtrHitCore(x, y, dir, dmg, 2.4, 2, 0);
  Effects.spawn('vtrXCathedralShatter', { x, y: y - 40, life: 1.05 });
  Effects.spawn('vtrRoseHalo', { p: [x, y], r: 310, life: 0.58 });
  vtrShards(x, y, 36, { spread: 360, speed: 820, size: 10.5 });
  if (vtrK4()) {
    Kairos.wave(x, y, { amp: 46, r: 680, life: 0.5 });
    Kairos.debris('vtrPane', x, y, 24, { speed: 920, size: 11.5, spread: 360, colors: [0xe63b60, 0x3a88f5, 0xffad33], z: 60, vz: 260, life: 1.6 });
  }
  Camera.shake(20, 0.48);
}

Object.assign(FXP.hitTypes, {
  vtrXHit: (x, y, dir, big, dmg) => vtrXGrandHit(x, y, dir, dmg),
});

Object.assign(FXP.moves, {
  vtrXCallFx(F, view) {
    const tip = vtrTipOf(F, view);
    Effects.spawn('vtrRoseHalo', { p: tip, r: 120, life: 0.36 });
    vtrShards(tip[0], tip[1], 12, { spread: 360, speed: 340, size: 7 });
  },
});

Object.assign(FXP.events, {
  vtrXSetup(e) {
    Effects.spawn('vtrXScene', { life: 6.8, cx: e.cx });
    Effects.spawn('vtrXFront', { life: 6.8, cx: e.cx });
  },
  vtrXBonusDmg(e) {
    vtrShards(e.px, e.py, 6 + e.amps * 3, { color: 3, spread: 360, speed: 440, size: 8 });
  },
});

Object.assign(Supreme.extra, {
  // ATO 1: Abertura arquitetônica da Catedral Gótica
  vtrXDome(e, G, A) {
    if (typeof Music !== 'undefined') Music.duck(0.3, 0.8);
    ScreenFX.barsTarget = 1;
    Sound.sfx('vtrXDome', 1);
    if (vtrK4()) {
      Kairos.grade({ sat: 1.16, tint: [0.92, 0.95, 1.1], contrast: 1.12 }, 4.6, 0.8);
      Kairos.shot({ dur: 1.2, zoom: [[0, 0.14], [0.45, -0.05], [1.2, 0]], panY: [[0, 28], [1.2, 0]] });
    }
    Camera.shake(8, 0.45);
    void e; void G; void A;
  },
  // ATO 2: Os 3 Vitrais Góticos acendem com Dutch tilt + Kairos.light!
  vtrXArchRuby(e, G, A, D) {
    Effects.spawn('ring', { p: [D.x, D.y - 110], r0: 24, r1: 195, w: 6, color: VTR_FX_RGB[1], life: 0.32 });
    if (vtrK4()) {
      Kairos.light(D.x - 110, D.y - 150, [230, 59, 96], 480, 0.52, 0.88);
      Kairos.shot({ dur: 0.5, zoom: [[0, 0], [0.18, 0.05], [0.5, 0]], dutch: [[0, 0], [0.16, -3.4], [0.5, 0]], panX: [[0, 0], [0.18, -24], [0.5, 0]] });
    }
    void e; void G; void A;
  },
  vtrXArchCobalt(e, G, A, D) {
    Effects.spawn('ring', { p: [D.x, D.y - 110], r0: 24, r1: 205, w: 6, color: VTR_FX_RGB[2], life: 0.32 });
    if (vtrK4()) {
      Kairos.light(D.x, D.y - 180, [58, 136, 245], 500, 0.52, 0.88);
      Kairos.shot({ dur: 0.5, zoom: [[0, 0], [0.18, 0.05], [0.5, 0]], dutch: [[0, 0], [0.16, 3.4], [0.5, 0]], panY: [[0, 0], [0.18, -20], [0.5, 0]] });
    }
    void e; void G; void A;
  },
  vtrXArchAmber(e, G, A, D) {
    Effects.spawn('ring', { p: [D.x, D.y - 110], r0: 24, r1: 215, w: 6, color: VTR_FX_RGB[3], life: 0.32 });
    if (vtrK4()) {
      Kairos.light(D.x + 110, D.y - 150, [255, 173, 51], 480, 0.52, 0.88);
      Kairos.shot({ dur: 0.5, zoom: [[0, 0], [0.18, 0.06], [0.5, 0]], dutch: [[0, 0], [0.16, -2.8], [0.5, 0]], panX: [[0, 0], [0.18, 24], [0.5, 0]] });
    }
    void e; void G; void A;
  },
  vtrXLight(e, G, A, D) {
    Sound.sfx('vtrXLight', 1);
    if (vtrK4()) {
      Kairos.bloom(0.72, 1.05);
      Kairos.light(D.x, D.y - 125, [255, 245, 220], 560, 0.95, 0.9);
      Kairos.shot({ dur: 0.7, zoom: [[0, 0], [0.3, -0.06], [0.7, 0]] });
    }
    void e; void G; void A;
  },
  // ATO 3: Vitra flutua diante da Rosácea, toca o cristal central e racha a tela inteira!
  vtrXApproach(e, G, A, D) {
    Sound.sfx('vtrTing', 0.9, { pitch: 1.32 });
    if (vtrK4()) { Kairos.ramp(0.42, 0.28); Kairos.blur(D.x, D.y - 110, 0.38, 0.3); }
    void e; void G; void A;
  },
  vtrXCrack(e, G, A, D) {
    Sound.sfx('vtrXCrack', 1);
    Camera.shake(7, 0.24);
    if (vtrK4()) {
      Kairos.light(D.x, D.y - 110, [255, 255, 255], 540, 0.35, 0.95);
      Kairos.shot({ dur: 0.26, zoom: [[0, 0], [0.22, 0.1], [0.26, 0]] });
    }
    void e; void G; void A;
  },
  vtrXShatter(e, G, A) {
    ScreenFX.doFlash(0.62, '240,248,255');
    if (vtrK4()) {
      Kairos.impactFrame(4, { ink: [14, 16, 26], paper: [255, 246, 228] });
      Kairos.shot('final', { dir: A.face });
      Kairos.bloom(0.92, 0.6);
      Kairos.chroma(0.48, 0.32);
    }
    void e; void G;
  },
  vtrXSettle(e, G, A) {
    if (typeof Music !== 'undefined') Music.duck(1, 1.1);
    if (vtrK4()) Kairos.grade({ sat: 1, tint: [1, 1, 1], contrast: 1 }, 0.9, 0.8);
    vtrShards(A.x, A.y - 130, 8, { spread: 360, speed: 240, size: 6 });
    Sound.sfx('vtrTing', 0.65, { pitch: 1.1 });
    void e; void G;
  },
});
