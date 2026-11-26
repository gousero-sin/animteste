// The Ember Crucible — Hanabi, a Artífice da Pólvora: artes pirotécnicas ricas com contorno de tinta (#141218) para
// golpes carregados (pressão no morteiro, selo giratório e Boca de Dragão-Canhão tricolor), Bomba Shakudama Tripla
// (PROJ.pavGrandStar) e todos os especiais (SN, SF, SD, SU, SB, JS, JSD) + direcionais pesados (HD, HB).
'use strict';

Object.assign(MVFX_SFX, {
  pavSnBlastFx: ['pavMortar', 0.85],
  pavSfBoosterFx: ['pavWhistle', 0.85],
  pavSdFlintFx: ['pavLight', 0.85],
  pavSuHelixFx: ['pavWhistle', 0.9],
  pavSbToolFx: ['pavSnip', 0.7],
  pavJsSalvoFx: ['pavMortar', 0.75],
  pavJsdDiveFx: ['pavWhistle', 0.8],
  pavWheelFx: ['pavCrackle', 0.75],
  pavLassoFx: ['pavSnip', 0.65],
});

// ---------- 1. Carga Viva do Morteiro: Pressão nos Aros + Anéis de Fumaça + Selo Festivo Giratório ----------
FXD.pavChargePress = {
  layer: 'front', life: 1.8,
  draw(ctx, e, age, env) {
    const M = env.M, F = M && M.fighters[e.slot], view = pavView(e.slot);
    if (!F || !view || !view.S || F.st !== 'attack' || !F.chargeT || F.chargeDone) {
      e.life = age;
      return;
    }
    const S = view.S, mv = CHARS.pavio && CHARS.pavio.moves[F.mv];
    const maxT = (mv && mv.charge && mv.charge.max) || 38;
    const k = clamp(F.chargeT / maxT, 0, 1);
    const [bx, by] = S.butt || S.hF, [tx, ty] = S.tip || [bx + F.face * 95, by - 12];
    const dx = tx - bx, dy = ty - by, L = Math.hypot(dx, dy) || 1;
    const ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
    const P = (u, off = 0) => [bx + ux * L * u + nx * off, by + uy * L * u + ny * off];
    const t = env.time;

    ctx.save();
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';

    // Jatos de faíscas coloridas escapando sob pressão pelos 3 aros de latão do morteiro
    const seamUs = [0.06, 0.57, 0.94];
    for (let i = 0; i < seamUs.length; i++) {
      const salt = PAV_SALTS[(F.pavSalt + i) % 3];
      for (const side of [-1, 1]) {
        const base = P(seamUs[i], side * (9 + k * 5));
        const jetLen = (14 + k * 34) * (0.72 + 0.28 * Math.sin(t * 28 + i * 2 + side));
        const tip = [base[0] + nx * side * jetLen - ux * 6, base[1] + ny * side * jetLen - uy * 6];
        const w = 3.2 + k * 3.5;
        pavInkPoly(ctx, [
          [base[0] - ux * w, base[1] - uy * w],
          tip,
          [base[0] + ux * w, base[1] + uy * w],
        ], salt.hex, 2.0);
        ctx.strokeStyle = '#fff4b8'; ctx.lineWidth = 1.8;
        poly(ctx, [base, [lerp(base[0], tip[0], 0.68), lerp(base[1], tip[1], 0.68)]]); ctx.stroke();
        if (k > 0.35) pavStar(ctx, tip[0], tip[1], 4.5 + k * 3.5, 4, 0.34, '#ffffff', t * 14 + i);
      }
    }

    // Anéis de fumaça pulsando para fora da boca
    for (let i = 0; i < 2; i++) {
      const ph = (t * 2.8 + i * 0.5) % 1;
      const mp = P(1.02 + ph * 0.38, 0), rRing = (10 + ph * 24) * (0.6 + k * 0.6);
      ctx.save();
      ctx.globalAlpha = (1 - ph) * (0.55 + k * 0.35);
      ctx.translate(mp[0], mp[1]); ctx.rotate(Math.atan2(uy, ux));
      ctx.strokeStyle = PAV_INK; ctx.lineWidth = 4.6 * (1 - ph * 0.5);
      ctx.beginPath(); ctx.ellipse(0, 0, rRing * 0.42, rRing, 0, 0, TAU); ctx.stroke();
      ctx.strokeStyle = '#efe9f5'; ctx.lineWidth = 2.4 * (1 - ph * 0.5);
      ctx.beginPath(); ctx.ellipse(0, 0, rRing * 0.42, rRing, 0, 0, TAU); ctx.stroke();
      ctx.restore();
    }

    // Mostrador / Selo Festivo girando ao redor da boca do morteiro
    const dialC = P(0.96, 0), R = 24 + k * 20, rot = t * (3.2 + k * 4.5) * F.face;
    pavGlow(ctx, dialC[0], dialC[1], R * 1.6, PAV_SALTS[F.pavSalt || 0].rgb, 0.32 + k * 0.48);
    ctx.save();
    ctx.translate(dialC[0], dialC[1]);
    // Aro duplo de latão e nanquim
    ctx.strokeStyle = PAV_INK; ctx.lineWidth = 6.2; circle(ctx, 0, 0, R); ctx.stroke();
    ctx.strokeStyle = k >= 0.96 ? '#fff4b8' : '#ffe596'; ctx.lineWidth = 3.0; circle(ctx, 0, 0, R); ctx.stroke();
    // Arco de preenchimento da pressão
    ctx.strokeStyle = PAV_SALTS[F.pavSalt || 0].hex; ctx.lineWidth = 4.2;
    ctx.beginPath(); ctx.arc(0, 0, R - 5, -Math.PI / 2, -Math.PI / 2 + TAU * k); ctx.stroke();
    // 6 raios de lanterna e as 3 esferas de Sal Metálico girando
    ctx.rotate(rot);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU, r0 = R - 3, r1 = R + 7 + (i % 2) * 4 * k;
      ctx.strokeStyle = PAV_INK; ctx.lineWidth = 4.2;
      poly(ctx, [[Math.cos(a) * r0, Math.sin(a) * r0], [Math.cos(a) * r1, Math.sin(a) * r1]]); ctx.stroke();
      ctx.strokeStyle = '#d9a543'; ctx.lineWidth = 2.0;
      poly(ctx, [[Math.cos(a) * r0, Math.sin(a) * r0], [Math.cos(a) * r1, Math.sin(a) * r1]]); ctx.stroke();
    }
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * TAU, sx = Math.cos(a) * R, sy = Math.sin(a) * R;
      const litOrb = k >= (i + 1) / 3 - 0.08;
      pavInkCircle(ctx, sx, sy, litOrb ? 6.5 : 4.5, litOrb ? PAV_SALTS[i].hex : '#3d3a4d', 2.0);
      if (litOrb) pavStar(ctx, sx, sy, 5.2, 4, 0.36, '#fff4b8', -rot * 2);
    }
    ctx.restore();
    ctx.restore();
  },
};

// ---------- 2. Soltura de Carga (lv === 2): Boca de Canhão-Dragão Festivo + Clarão Tricolor ----------
FXD.pavDragonCannon = {
  layer: 'front', life: 0.42,
  draw(ctx, e, age) {
    const k = age / e.life, pop = Ease.back(Math.min(1, age / 0.08)), fade = Math.min(1, (1 - k) * 2.6);
    const f = e.face || 1, sc = (e.lv === 2 ? 1.18 : 0.82) * pop;
    ctx.save();
    ctx.globalAlpha = fade;
    ctx.translate(e.x, e.y);
    ctx.rotate(e.ang || 0);
    ctx.scale(sc, sc * (f < 0 ? -1 : 1));

    // Clarão tricolor em 3 línguas de fogo (Estrôncio, Cobre, Potássio) saindo das fauces!
    if (e.lv === 2) {
      const tongueLen = (135 + k * 95);
      for (let i = -1; i <= 1; i++) {
        const S0 = PAV_SALTS[i + 1], ay = i * 0.28;
        ctx.save(); ctx.rotate(ay);
        pavInkPoly(ctx, [
          [16, -16], [tongueLen * 0.55, -24], [tongueLen, 0], [tongueLen * 0.55, 24], [16, 16],
        ], S0.hex, 2.8);
        pavInkPoly(ctx, [[20, -8], [tongueLen * 0.68, 0], [20, 8]], '#fff4b8', 0);
        pavStar(ctx, tongueLen * 0.88, 0, 12 * (1 - k * 0.4), 6, 0.38, '#ffffff', age * 18 + i);
        ctx.restore();
      }
    }

    // Cabeça esculpida de Dragão-Canhão de Laca Vermelha e Latão (Shishi/Ryū)
    const jaw = 0.34 + (1 - k) * 0.28;
    // Juba/chifres de latão atrás
    pavInkPoly(ctx, [[-26, -14], [-48, -34], [-18, -28], [-6, -18]], '#d9a543', 2.4);
    pavInkPoly(ctx, [[-24, 14], [-44, 30], [-16, 24], [-6, 16]], '#d9a543', 2.4);
    // Maxilar superior
    ctx.save(); ctx.rotate(-jaw);
    pavInkPoly(ctx, [[-18, -18], [16, -24], [38, -12], [32, -2], [-14, -2]], '#e83845', 2.6);
    for (let i = 0; i < 3; i++) pavInkPoly(ctx, [[8 + i * 8, -2], [12 + i * 8, 8], [16 + i * 8, -2]], '#fff4b8', 1.6);
    pavInkCircle(ctx, 4, -14, 5.2, '#ffe596', 1.8);
    ctx.fillStyle = PAV_INK; circle(ctx, 5.2, -14, 2.0); ctx.fill();
    ctx.restore();
    // Maxilar inferior
    ctx.save(); ctx.rotate(jaw);
    pavInkPoly(ctx, [[-16, 2], [30, 2], [34, 12], [10, 20], [-16, 16]], '#981b27', 2.6);
    for (let i = 0; i < 3; i++) pavInkPoly(ctx, [[8 + i * 7, 2], [11.5 + i * 7, -6], [15 + i * 7, 2]], '#fff4b8', 1.6);
    ctx.restore();
    // Colar de latão na base
    pavInkPoly(ctx, [[-22, -20], [-12, -20], [-12, 20], [-22, 20]], '#ffe596', 2.2);
    ctx.restore();
  },
};

Object.assign(FXP.hitTypes, {
  pavChargeBoom: (x, y, dir, big, dmg) => {
    pavHitCore(x, y, dir, dmg, 0, 1.85, 2);
    for (let i = 0; i < 3; i++) {
      Effects.spawn('pavImpactStar', { x: x + (i - 1) * 26, y: y + (i % 2 ? -18 : 14), r: 62, salt: i, n: 10, rot: i * 0.7 });
      Effects.spawn('ring', { p: [x, y], r0: 14 + i * 10, r1: 175 + i * 32, w: 6 - i, color: PAV_SALTS[i].rgb, life: 0.28 + i * 0.05 });
    }
    Effects.spawn('pavSmokePuff', { x: x - dir * 24, y: y - 16, r: 34, vx: -dir * 90, vy: -60 });
    if (pavK4()) {
      Kairos.impactFrame(3, { ink: [20, 14, 26], paper: [255, 244, 184] });
      Kairos.wave(x, y, { amp: 30, r: 440, life: 0.4 });
      Kairos.light(x, y, [255, 215, 120], 380, 0.4, 0.85);
      for (let i = 0; i < 3; i++) {
        Kairos.debris('pavStar', x, y, 4, { speed: 740, size: 9, spread: 280, color: PAV_SALTS[i].kHex, life: 1.2 });
      }
    }
    Camera.shake(15, 0.36);
  },
});

// ---------- 3. Bomba Shakudama Tripla (PROJ.pavGrandStar) & Crisântemo Duplo ----------
PROJ.pavGrandStar.draw = (ctx, P, x, y) => {
  const f = Math.sign(P.vx) || 1, t = P.t || 0;
  ctx.save();
  // Três fitas trançadas das 3 cores (Estrôncio, Cobre, Potássio) atrás da esfera Shakudama
  for (let sIdx = 0; sIdx < 3; sIdx++) {
    const S0 = PAV_SALTS[sIdx], pts = [];
    for (let i = 0; i <= 8; i++) {
      const bx = x - f * i * 14;
      const by = y + Math.sin(t * 0.45 + i * 0.75 + sIdx * (TAU / 3)) * (14 + i * 1.4);
      pts.push([bx, by]);
    }
    ctx.lineCap = 'round';
    ctx.strokeStyle = PAV_INK; ctx.lineWidth = 8.5; poly(ctx, pts); ctx.stroke();
    ctx.strokeStyle = S0.hex; ctx.lineWidth = 5.0; poly(ctx, pts); ctx.stroke();
    const tailPt = pts[4 + (sIdx % 3)];
    pavStar(ctx, tailPt[0], tailPt[1], 8.5, 4, 0.36, '#fff4b8', t * 0.3 + sIdx);
  }

  pavGlow(ctx, x, y, 64, '255,210,110', 0.85);
  ctx.translate(x, y); ctx.rotate(t * 0.22 * f);
  // Casca esférica Shakudama de papel kraft/laca com 3 gomos coloridos e cinta de latão
  pavInkCircle(ctx, 0, 0, 25, '#1d1c24', 3.2);
  for (let i = 0; i < 3; i++) {
    const a0 = (i / 3) * TAU, a1 = a0 + TAU / 3;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 22, a0, a1); ctx.closePath();
    ctx.fillStyle = PAV_SALTS[i].hex; ctx.fill();
    ctx.strokeStyle = PAV_INK; ctx.lineWidth = 2.0; ctx.stroke();
  }
  ctx.strokeStyle = '#ffe596'; ctx.lineWidth = 4.0;
  ctx.beginPath(); ctx.arc(0, 0, 23, 0, TAU); ctx.stroke();
  pavInkCircle(ctx, 0, 0, 9.5, '#fff4b8', 2.2);
  pavStar(ctx, 0, 0, 12, 6, 0.4, '#ffffff', -t * 0.4);
  ctx.restore();
};

FXD.pavShakudamaDouble = {
  layer: 'front', life: 0.68,
  draw(ctx, e, age) {
    const k = age / e.life, grow = Ease.o(Math.min(1, k * 1.7)), fade = 1 - k * k;
    const R = 195 * grow;
    ctx.save(); ctx.lineCap = 'round';
    pavGlow(ctx, e.x, e.y, R * 1.2, '255,215,130', fade * 0.7);
    // Coroa externa (24 pétalas alternando Estrôncio & Cobre) + pistilo interno (16 pétalas Potássio & Ouro)
    for (const [rk, n, mode] of [[1.0, 24, 0], [0.58, 16, 1]]) {
      for (let i = 0; i < n; i++) {
        const S0 = PAV_SALTS[mode ? 2 : (i % 2)];
        const a = (i / n) * TAU + mode * 0.2;
        const r0 = R * rk * Math.max(0, k * 0.85 - 0.22), r1 = R * rk;
        const droop = k * k * 42 * rk;
        const x0 = e.x + Math.cos(a) * r0, y0 = e.y + Math.sin(a) * r0 + droop * 0.4;
        const x1 = e.x + Math.cos(a) * r1, y1 = e.y + Math.sin(a) * r1 + droop;
        ctx.globalAlpha = fade * 0.95;
        ctx.strokeStyle = PAV_INK; ctx.lineWidth = (6.8 - k * 2.8) * (mode ? 0.85 : 1);
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
        ctx.strokeStyle = i % 3 === 0 ? '#fff4b8' : S0.hex;
        ctx.lineWidth = (4.2 - k * 1.8) * (mode ? 0.85 : 1);
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
        pavInkCircle(ctx, x1, y1, (4.8 - k * 2.0) * rk, '#ffffff', 1.6);
      }
    }
    ctx.restore();
  },
};

// ---------- 4. Artes Exclusivas com Contorno de Tinta para cada Especial ----------

// SN: Cone de disparo de bacamarte + buchas de papel festivo + anel de latão
FXD.pavBacamarteCone = {
  layer: 'front', life: 0.28,
  draw(ctx, e, age) {
    const k = age / e.life, grow = Ease.o(Math.min(1, age / 0.05)), fade = Math.min(1, (1 - k) * 2.5);
    const salt = pavSaltOf(e.salt || 0), f = e.face || 1, L = 118 * grow, W = 44 * (1 - k * 0.35);
    ctx.save();
    ctx.globalAlpha = fade;
    ctx.translate(e.x, e.y); ctx.scale(f, 1);
    pavInkPoly(ctx, [[0, -10], [L * 0.65, -W], [L, -W * 0.45], [L * 0.82, 0], [L, W * 0.45], [L * 0.65, W], [0, 10]], salt.hex, 2.8);
    pavInkPoly(ctx, [[4, -5], [L * 0.62, -W * 0.42], [L * 0.72, 0], [L * 0.62, W * 0.42], [4, 5]], '#fff4b8', 0);
    // Confetes / buchas de papel de arroz voando
    const rr = rng(31);
    for (let i = 0; i < 6; i++) {
      const px = (30 + rr() * 95) * grow, py = (rr() - 0.5) * W * 2.1 + k * k * 18;
      ctx.save(); ctx.translate(px, py); ctx.rotate(age * 12 + i);
      pavInkPoly(ctx, [[-5, -3], [5, -3], [5, 3], [-5, 3]], i % 2 ? '#e83845' : '#ffe596', 1.5);
      ctx.restore();
    }
    ctx.restore();
  },
};

// SF: Cauda de Foguete Listrada acoplada ao morteiro durante o voo rasante
FXD.pavRocketBooster = {
  layer: 'front', life: 0.48,
  draw(ctx, e, age, env) {
    const F = env.M && env.M.fighters[e.slot], view = pavView(e.slot);
    if (!F || !view || !view.S) return;
    const on = F.st === 'attack' && F.mv === 'SF' && F.mf <= 22;
    if (!on && e.endT === undefined) { e.endT = age; e.life = Math.min(e.life, age + 0.14); }
    const fade = e.endT === undefined ? 1 : clamp(1 - (age - e.endT) / 0.14, 0, 1);
    if (fade <= 0.02) return;
    const S = view.S, p = S.tip || [F.x - F.face * 42, F.y - 72], f = F.face, salt = pavSaltOf(F.pavSalt || 0);
    const L = (125 + Math.sin(env.time * 42) * 18) * fade, W = 24 * fade;

    ctx.save();
    ctx.globalAlpha = fade;
    // Nuvens opacas de fumaça ficando para trás
    for (let i = 1; i <= 3; i++) {
      const bx = p[0] - f * (L * 0.55 + i * 28), by = p[1] + Math.sin(env.time * 16 + i) * 8;
      pavCloudBlob(ctx, bx, by, (13 + i * 4) * fade, '#dcd5e8', '#ffffff', 2.2);
    }
    ctx.translate(p[0], p[1]); ctx.scale(-f, 1);
    // Cone dentado de chama de rojão com listras festivas
    pavInkPoly(ctx, [
      [0, -12], [L * 0.42, -W], [L * 0.34, -W * 0.55], [L * 0.78, -W * 0.65],
      [L, 0], [L * 0.78, W * 0.65], [L * 0.34, W * 0.55], [L * 0.42, W], [0, 12],
    ], salt.hex, 2.8);
    pavInkPoly(ctx, [[2, -7], [L * 0.52, -W * 0.38], [L * 0.76, 0], [L * 0.52, W * 0.38], [2, 7]], '#fff4b8', 1.8);
    ctx.restore();
  },
};

// SD: Pederneira e fuzil de aço riscando faísca viva rente ao chão
FXD.pavFlintStrike = {
  layer: 'front', life: 0.34,
  draw(ctx, e, age) {
    const k = age / e.life, grow = Ease.o(Math.min(1, age / 0.05)), fade = Math.min(1, (1 - k) * 2.4);
    const f = e.face || 1, salt = pavSaltOf(e.salt || 0);
    ctx.save();
    ctx.globalAlpha = fade;
    ctx.translate(e.x, -6); ctx.scale(f, 1);
    // Arco queimado no chão + 5 lâminas dentadas de faísca baixa
    pavInkPoly(ctx, [[-14, 2], [148 * grow, -4], [126 * grow, 6], [-10, 6]], '#2b2533', 2.0);
    for (let i = 0; i < 5; i++) {
      const a = -0.12 - i * 0.22, len = (135 - i * 14) * grow;
      ctx.save(); ctx.rotate(a);
      pavInkPoly(ctx, [[8, -4], [len * 0.65, -9], [len, 0], [len * 0.65, 5], [8, 3]], i % 2 ? '#fff4b8' : salt.hex, 2.2);
      ctx.restore();
    }
    // Pedra de sílex (pederneira) e fuzil curvo de latão se chocando
    const sep = k * 18;
    pavInkPoly(ctx, [[-18 - sep, -28], [-2 - sep, -36], [6 - sep, -18], [-12 - sep, -12]], '#524d63', 2.4);
    pavInkPoly(ctx, [[4 + sep, -34], [22 + sep, -26], [18 + sep, -10], [2 + sep, -16]], '#d9a543', 2.4);
    pavStar(ctx, 2, -22, 18 * (1 - k * 0.5), 8, 0.34, '#ffffff', age * 16);
    ctx.restore();
  },
};

// SU: Cratera de decolagem + Dupla Espiral Ascendente de Rojão envolvendo Hanabi
FXD.pavRisingHelix = {
  layer: 'front', life: 0.56,
  draw(ctx, e, age, env) {
    const F = env.M && env.M.fighters[e.slot];
    const k = age / e.life, fade = Math.min(1, (1 - k) * 2.2), salt = pavSaltOf(e.salt || 0);
    const topY = F ? Math.min(-70, F.y - 120) : -260 * Ease.o(k);
    ctx.save(); ctx.globalAlpha = fade; ctx.lineCap = 'round';
    // Base de fumaça no chão de onde ela decolou
    pavCloudBlob(ctx, e.x - 24, -12, 22 * (1 - k * 0.3), '#dcd5e8', '#ffffff', 2.2);
    pavCloudBlob(ctx, e.x + 24, -12, 22 * (1 - k * 0.3), '#dcd5e8', '#ffffff', 2.2);

    // Duas fitas helicoidais trançadas do chão até o alto do rojão
    for (let sIdx = 0; sIdx < 2; sIdx++) {
      const pts = [];
      for (let i = 0; i <= 14; i++) {
        const u = i / 14, yy = lerp(-8, topY, u);
        const rad = lerp(42, 18, u);
        const xx = lerp(e.x, F ? F.x : e.x, u) + Math.sin(u * 8.5 - age * 22 + sIdx * Math.PI) * rad;
        pts.push([xx, yy]);
      }
      ctx.strokeStyle = PAV_INK; ctx.lineWidth = 9.5 * (1 - k * 0.4); poly(ctx, pts); ctx.stroke();
      ctx.strokeStyle = sIdx === 0 ? salt.hex : '#fff4b8'; ctx.lineWidth = 5.4 * (1 - k * 0.4); poly(ctx, pts); ctx.stroke();
    }
    pavStar(ctx, F ? F.x : e.x, topY, 16 * (1 - k * 0.4), 6, 0.38, '#fff4b8', age * 18);
    ctx.restore();
  },
};

// SB: Tambor Giratório das 3 Cores (apagado) OU Tesoura de Latão cortando a Brasa (aceso)
FXD.pavSaltDrumFx = {
  layer: 'front', life: 0.42,
  draw(ctx, e, age) {
    const k = age / e.life, pop = Ease.back(Math.min(1, age / 0.08)), fade = Math.min(1, (1 - k) * 2.4);
    const f = e.face || 1;
    ctx.save();
    ctx.globalAlpha = fade;
    ctx.translate(e.x, e.y);

    if (e.snip) {
      // Modo Aceso: Tesoura de Artífice (Hasami de latão/aço) fechando e lançando a brasa cortada!
      const close = Ease.o(Math.min(1, age / 0.12)), jaw = (1 - close) * 0.55 + 0.06;
      ctx.save(); ctx.scale(f * pop, pop);
      for (const s of [-1, 1]) {
        ctx.save(); ctx.rotate(s * jaw);
        pavInkPoly(ctx, [[-26, -s * 5], [38, -s * 2], [44, s * 2], [-22, s * 6]], '#e6ecf5', 2.4);
        pavInkCircle(ctx, -28, s * 10, 9, '#d9a543', 2.4);
        ctx.fillStyle = PAV_INK; circle(ctx, -28, s * 10, 4); ctx.fill();
        ctx.restore();
      }
      pavInkCircle(ctx, 0, 0, 4.5, '#ffe596', 1.8);
      ctx.restore();
      // Brasa cortada voando à frente
      const ex = f * (34 + k * 140), ey = -12 * Math.sin(Math.PI * k);
      const S0 = pavSaltOf(e.salt || 0);
      pavGlow(ctx, ex, ey, 28, S0.rgb, 0.8 * fade);
      pavInkCircle(ctx, ex, ey, 8.5, S0.hex, 2.2);
      pavStar(ctx, ex, ey, 13, 6, 0.36, '#fff4b8', age * 20);
    } else {
      // Modo Apagado: Tambor Revólver das 3 Câmaras de Sal Metálico girando 120° para a nova cor!
      const rot = -Math.PI / 2 - (1 - Ease.o(Math.min(1, age / 0.18))) * (TAU / 3);
      const R = 30 * pop;
      ctx.save();
      pavInkCircle(ctx, 0, 0, R, '#1d1c24', 3.0);
      ctx.strokeStyle = '#d9a543'; ctx.lineWidth = 3.2; circle(ctx, 0, 0, R - 3); ctx.stroke();
      for (let i = 0; i < 3; i++) {
        const a = rot + ((i - (e.salt || 0) + 3) % 3) * (TAU / 3);
        const cx = Math.cos(a) * R * 0.54, cy = Math.sin(a) * R * 0.54;
        const active = i === (e.salt || 0);
        pavInkCircle(ctx, cx, cy, active ? 9.5 * pop : 7.2 * pop, PAV_SALTS[i].hex, 2.2);
        if (active) pavStar(ctx, cx, cy, 8.5 * pop, 4, 0.36, '#ffffff', age * 14);
      }
      // Seta indicadora superior de latão
      pavInkPoly(ctx, [[-7, -R - 9], [7, -R - 9], [0, -R + 2]], '#ffe596', 2.0);
      ctx.restore();
    }
    ctx.restore();
  },
};

// JS: Cone diagonal de Salva Aérea + anel de recuo
FXD.pavAirSalvoFan = {
  layer: 'front', life: 0.26,
  draw(ctx, e, age) {
    const k = age / e.life, grow = Ease.o(Math.min(1, age / 0.05)), fade = Math.min(1, (1 - k) * 2.4);
    const f = e.face || 1, salt = pavSaltOf(e.salt || 0);
    ctx.save(); ctx.globalAlpha = fade;
    ctx.translate(e.x, e.y); ctx.scale(f, 1); ctx.rotate(0.58);
    pavInkPoly(ctx, [[0, -9], [96 * grow, -32], [112 * grow, 0], [96 * grow, 32], [0, 9]], salt.hex, 2.6);
    pavInkPoly(ctx, [[4, -4], [74 * grow, -14], [86 * grow, 0], [74 * grow, 14], [4, 4]], '#fff4b8', 0);
    ctx.restore();
  },
};

// JSD / JHD: Cratera Vulcânica de Morteiro Invertido no pouso
FXD.pavMortarCrater = {
  layer: 'front', life: 0.44,
  draw(ctx, e, age) {
    const k = age / e.life, grow = Ease.o(Math.min(1, age / 0.07)), fade = Math.min(1, (1 - k) * 2.3);
    const salt = pavSaltOf(e.salt || 0), W = 115 * grow, H = 98 * grow * (1 - k * 0.25);
    ctx.save(); ctx.globalAlpha = fade;
    ctx.translate(e.x, -4);
    // Domo central dentado de explosão terrestre
    pavInkPoly(ctx, [
      [-W, 4], [-W * 0.72, -H * 0.55], [-W * 0.42, -H * 0.28], [-W * 0.22, -H],
      [0, -H * 0.62], [W * 0.24, -H * 1.05], [W * 0.45, -H * 0.3], [W * 0.75, -H * 0.58], [W, 4],
    ], salt.hex, 2.8);
    pavInkPoly(ctx, [[-W * 0.52, 2], [-W * 0.18, -H * 0.65], [0, -H * 0.35], [W * 0.2, -H * 0.7], [W * 0.52, 2]], '#fff4b8', 1.8);
    ctx.restore();
  },
};

// HD: Roda Catarina de 4 Tubos de Bambu girando no chão
FXD.pavCathWheel = {
  layer: 'front', life: 0.38,
  draw(ctx, e, age) {
    const k = age / e.life, fade = 1 - k * k, salt = pavSaltOf(e.salt || 0), f = e.face || 1;
    const R = (e.r || 78) * Ease.o(Math.min(1, age / 0.06)), spin = age * 24 * f;
    ctx.save(); ctx.globalAlpha = fade;
    ctx.translate(e.x, e.y); ctx.rotate(spin);
    // Aro de bambu com contorno #141218
    ctx.strokeStyle = PAV_INK; ctx.lineWidth = 9.5; circle(ctx, 0, 0, R * 0.68); ctx.stroke();
    ctx.strokeStyle = '#d9a543'; ctx.lineWidth = 5.0; circle(ctx, 0, 0, R * 0.68); ctx.stroke();
    for (let i = 0; i < 4; i++) {
      ctx.save(); ctx.rotate((i / 4) * TAU);
      // Tubo de laca tangencial + jato curvo
      pavInkPoly(ctx, [[R * 0.56, -12], [R * 0.8, -12], [R * 0.8, 12], [R * 0.56, 12]], '#e83845', 2.0);
      pavInkPoly(ctx, [[R * 0.62, -12], [R * 0.78, -R * 0.68], [R * 0.52, -R * 0.42]], salt.hex, 2.0);
      pavStar(ctx, R * 0.76, -R * 0.64, 7.5, 4, 0.34, '#fff4b8', -spin);
      ctx.restore();
    }
    pavInkCircle(ctx, 0, 0, 9, '#e83845', 2.2);
    ctx.restore();
  },
};

// HB: Laço de Estopim trançado envolvendo o rival e puxando com fagulha viva
FXD.pavFuseLasso = {
  layer: 'front', life: 0.38,
  draw(ctx, e, age, env) {
    const M = env.M, F = M && M.fighters[e.slot], D = M && M.fighters[1 - e.slot];
    if (!F || !D) return;
    const k = age / e.life, fade = Math.min(1, (1 - k) * 2.5), view = pavView(e.slot);
    const p0 = view && view.S ? view.S.hF : [F.x + F.face * 42, F.y - 92];
    const tx = lerp(F.x + F.face * 210, D.x, Math.min(1, age / 0.08)), ty = D.y - 92;
    const mid = [(p0[0] + tx) / 2, (p0[1] + ty) / 2 - 22 * (1 - k)];
    const curve = catmullPts([p0, mid, [tx, ty]], 4);

    ctx.save(); ctx.globalAlpha = fade; ctx.lineCap = 'round';
    ctx.strokeStyle = PAV_INK; ctx.lineWidth = 8.0; poly(ctx, curve); ctx.stroke();
    ctx.strokeStyle = '#d8be8c'; ctx.lineWidth = 4.6; poly(ctx, curve); ctx.stroke();
    // Laçada oval no tronco do alvo + estrela chispando no nó
    ctx.strokeStyle = PAV_INK; ctx.lineWidth = 7.5;
    ctx.beginPath(); ctx.ellipse(tx, ty, 32, 13, -0.12 * F.face, 0, TAU); ctx.stroke();
    ctx.strokeStyle = '#e83845'; ctx.lineWidth = 4.0;
    ctx.beginPath(); ctx.ellipse(tx, ty, 32, 13, -0.12 * F.face, 0, TAU); ctx.stroke();
    pavStar(ctx, tx - F.face * 28, ty, 11, 6, 0.36, '#fff4b8', age * 18);
    ctx.restore();
  },
};

// ---------- Registro em FXP.moves e FXP.events ----------
Object.assign(FXP.moves, {
  pavSnBlastFx(F, view) {
    const p = pavTipOf(F, view);
    Effects.spawn('pavBacamarteCone', { x: p[0], y: p[1], face: F.face, salt: F.pavSalt || 0 });
    Effects.spawn('pavSmokePuff', { x: p[0] + F.face * 16, y: p[1] - 8, r: 22, vx: F.face * 110, vy: -45 });
    if (view && view.extra && view.extra.recoil) view.extra.recoil();
  },
  pavSfBoosterFx(F) {
    Effects.spawn('pavRocketBooster', { slot: F.slot, life: 0.48 });
    Effects.spawn('speedlines', { dir: F.face, life: 0.22, n: 10, alpha: 0.36 });
  },
  pavSdFlintFx(F) {
    Effects.spawn('pavFlintStrike', { x: F.x + F.face * 48, face: F.face, salt: F.pavSalt || 0 });
    pavSparks(F.x + F.face * 56, -12, 12, F.pavSalt || 0, { dir: F.face > 0 ? -32 : -148, spread: 90, speed: 460 });
  },
  pavSuHelixFx(F) {
    Effects.spawn('pavRisingHelix', { slot: F.slot, x: F.x, salt: F.pavSalt || 0 });
    pavSparks(F.x, -12, 14, F.pavSalt || 0, { dir: -90, spread: 140, speed: 520 });
  },
  pavSbToolFx(F, view) {
    const p = view && view.S ? view.S.hF : [F.x + F.face * 36, F.y - 96];
    Effects.spawn('pavSaltDrumFx', { x: p[0] + F.face * 14, y: p[1] - 12, face: F.face, salt: F.pavSalt || 0, snip: F.pavSbMode === 1 });
    pavSparks(p[0], p[1], 8, F.pavSalt || 0, { dir: F.face > 0 ? -20 : -160, spread: 90, speed: 380 });
  },
  pavJsSalvoFx(F, view) {
    const p = pavTipOf(F, view);
    Effects.spawn('pavAirSalvoFan', { x: p[0], y: p[1], face: F.face, salt: F.pavSalt || 0 });
    Effects.spawn('pavSmokePuff', { x: p[0], y: p[1], r: 18, vx: -F.face * 70, vy: -50 });
    if (view && view.extra && view.extra.recoil) view.extra.recoil();
  },
  pavJsdDiveFx(F) {
    Effects.spawn('pavRocketBooster', { slot: F.slot, life: 0.36 });
    pavSparks(F.x, F.y - 40, 10, F.pavSalt || 0, { dir: -90, spread: 90, speed: 420 });
  },
  pavInvertLandFx(F) {
    Effects.spawn('pavMortarCrater', { x: F.x, salt: F.pavSalt || 0 });
    pavSmoke(F.x, -8, 10, 260);
    if (pavK4()) Kairos.wave(F.x, -14, { amp: 18, r: 240, life: 0.28 });
    Camera.shake(8, 0.22);
  },
  pavWheelFx(F) {
    const big = F.chargeLv === 2 ? 112 : 84;
    Effects.spawn('pavCathWheel', { x: F.x + F.face * 54, y: -44, r: big, face: F.face, salt: F.pavSalt || 0 });
    pavSparks(F.x + F.face * 54, -12, 12, F.pavSalt || 0, { spread: 180, speed: 440 });
  },
  pavLassoFx(F) {
    Effects.spawn('pavFuseLasso', { slot: F.slot });
    pavSparks(F.x + F.face * 110, F.y - 88, 9, F.pavSalt || 0, { spread: 180, speed: 340 });
  },
});

Object.assign(FXP.events, {
  pavChargeRelease(e, G) {
    const F = G.M.fighters[e.slot], view = pavView(e.slot);
    const S = view && view.S;
    const tip = S && S.tip ? S.tip : [F.x + F.face * 76, F.y - 98];
    const butt = S && S.butt ? S.butt : [F.x, F.y - 90];
    const ang = Math.atan2(tip[1] - butt[1], tip[0] - butt[0]);
    Effects.spawn('pavDragonCannon', { x: tip[0], y: tip[1], ang, face: F.face, lv: e.lv, salt: e.salt || 0 });
    if (e.lv === 2) {
      pavTag(F.x, F.y - 284, e.mv === 'SN' ? 'SHAKUDAMA TRIPLA!' : 'CARGA MÁXIMA!', '#fff4b8', 25);
      if (pavK4()) {
        Kairos.wave(tip[0], tip[1], { amp: 22, r: 340, life: 0.32 });
        Kairos.bloom(0.65, 0.35);
      }
      Sound.sfx('pavMortar', 1);
    }
  },
  pavGrandTrail(e) {
    const salt = e.t % 3;
    pavSparks(e.px, e.py, 4, salt, { spread: 360, speed: 240, life: 0.35 });
  },
  pavGrandDouble(e) {
    Effects.spawn('pavShakudamaDouble', { x: e.px, y: e.py });
    pavSmoke(e.px, e.py, 10, 280);
    if (pavK4()) {
      Kairos.wave(e.px, e.py, { amp: 26, r: 380, life: 0.36 });
      Kairos.light(e.px, e.py, [255, 215, 130], 360, 0.4, 0.8);
    }
    Sound.sfx('pavBloom', 1);
    Camera.shake(11, 0.28);
  },
});
