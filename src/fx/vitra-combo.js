// The Ember Crucible — Vitra, a Sopradora de Vidro: as DEZ peças monumentais de vitral e chumbo (#151722) dos combos
// fluidos, uma escultura exclusiva por combo — nenhuma se repete!
//  LC:  Três Esferas Concêntricas de Vidro Soprado (vtrComboSpheres)
//  LCF: Quatro Espelhos Venezianos em Arco Gótico (vtrComboMirrors)
//  LCD: Ampulheta Gigante de Vidro e Chumbo com Sílica Quente (vtrComboHourglass)
//  LCU: Lustre Imperial de Cristal de Múltiplos Andares (vtrComboChandelier)
//  LCB: Prisma Óptico Triangular Monumental + 3 Silhuetas de Arco-Íris (vtrComboPrism)
//  KC:  Cálice/Taça Espiral de Murano (vtrComboGoblet)
//  KCF: Passarela de Painéis de Vitral que Estilhaçam Atrás Dela (vtrComboRunway)
//  KCD: Lágrima do Príncipe Rupert Gigante com Implosão em Cadeia (vtrComboRupert)
//  KCU: Oculus/Abóbada de Observatório de Vidro com Estrelas Refratadas (vtrComboOculus)
//  KCB: Fita de Vidro Derretido em Oito (∞) que Esfria em Cristal Azul (vtrComboInfinity)
'use strict';

Object.assign(MVFX_SFX, {
  vtrComboSpheresFx: ['vtrBlow', 0.55], vtrThreeBlowCobaltFx: ['vtrBlow', 0.58], vtrComboSpheresBurstFx: ['vtrRose', 0.85],
  vtrComboMirrorsFx: ['vtrTing', 0.5], vtrMirrorStepFx: ['vtrTing', 0.48], vtrComboMirrorsBurstFx: ['vtrShatter', 0.85],
  vtrComboHourglassFx: ['vtrBlow', 0.55], vtrHourglassFlipFx: ['vtrCobalt', 0.62], vtrComboHourglassBurstFx: ['vtrShatter', 0.88],
  vtrComboChandelierFx: ['vtrBlow', 0.65], vtrComboChandelierBurstFx: ['vtrRose', 0.88],
  vtrComboPrismFx: ['vtrCobalt', 0.62], vtrComboPrismBurstFx: ['vtrRose', 0.85],
  vtrComboGobletFx: ['vtrTing', 0.48], vtrWaltzArcFx: ['vtrTing', 0.36], vtrComboGobletBurstFx: ['vtrShatter', 0.85],
  vtrComboRunwayFx: ['vtrBlow', 0.45], vtrRunwayPanelFx: ['vtrTing', 0.52], vtrComboRunwayBurstFx: ['vtrAmber', 0.85],
  vtrComboRupertFx: ['vtrBlow', 0.55], vtrRupertPulseFx: ['vtrTing', 0.48], vtrComboRupertBurstFx: ['vtrChargeImpact', 0.92],
  vtrComboOculusFx: ['vtrCobalt', 0.6], vtrStainedShardFx: ['vtrTing', 0.36], vtrComboOculusBurstFx: ['vtrRose', 0.88],
  vtrComboInfinityFx: ['vtrBlow', 0.6], vtrInfinityCoolFx: ['vtrCobalt', 0.68], vtrComboInfinityBurstFx: ['vtrShatter', 0.88],
});

function vtrComboBurst(x, y, cIdx = 0, n = 16) {
  Effects.spawn('vtrRoseHalo', { p: [x, y], r: 152, life: 0.38 });
  vtrShards(x, y, n, { color: cIdx, spread: 360, speed: 560, size: 8.5 });
  if (vtrK4()) {
    Kairos.impactFrame(2, { ink: [16, 18, 26], paper: [238, 248, 255] });
    Kairos.wave(x, y, { amp: 22, r: 320, life: 0.32 });
    Kairos.debris('vtrPane', x, y, 10, { speed: 640, size: 9.5, spread: 360, colors: [0xe63b60, 0x3a88f5, 0xffad33], life: 1.15 });
  }
  Camera.shake(9, 0.25);
}

// ============================================================================
// 1. LC — TRÊS ESFERAS CONCÊNTRICAS DE VIDRO SOPRADO (Rubi, Cobalto, Âmbar)
// ============================================================================
FXD.vtrComboSpheres = {
  layer: 'front', life: 0.72,
  draw(ctx, e, age, env) {
    const O = env.M.fighters[e.target], cx = O ? O.x : e.x, cy = (O ? O.y : e.y) - 102;
    const fade = e.burst ? clamp(1 - (age - e.burstAt) / 0.14, 0, 1) : vtrFadeOut(e, age, env, 'LC', 0.16);
    if (fade < 0.02) return;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.globalAlpha = fade * 0.94;
    const shells = [
      [0.0, 44, 1, 0.3],
      [0.12, 72, 2, -0.35],
      [0.24, 102, 3, 0.22],
    ];
    for (let s = shells.length - 1; s >= 0; s--) {
      const [t0, rMax, ci, tilt] = shells[s];
      if (age < t0) continue;
      const u = Ease.back(clamp((age - t0) / 0.11, 0, 1));
      const R = rMax * u * (e.burst ? 1 + (1 - fade) * 0.35 : 1);
      const g = ctx.createRadialGradient(-R * 0.28, -R * 0.3, R * 0.1, 0, 0, R);
      g.addColorStop(0, 'rgba(255,255,255,0.42)');
      g.addColorStop(0.72, `rgba(${VTR_FX_RGB[ci]},0.22)`);
      g.addColorStop(1, `rgba(${VTR_FX_RGB[ci]},0.62)`);
      circle(ctx, 0, 0, R); ctx.fillStyle = g; ctx.fill();
      ctx.strokeStyle = VTR_LEAD; ctx.lineWidth = 3.4; circle(ctx, 0, 0, R); ctx.stroke();
      ctx.strokeStyle = VTR_FX_HI[ci]; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(0, 0, R * 0.88, -2.4 + s * 0.4, -1.0 + s * 0.4); ctx.stroke();
      // Meridiano de chumbo inclinado
      ctx.save();
      ctx.rotate(tilt + age * (s % 2 ? -2.2 : 2.2));
      ctx.strokeStyle = VTR_LEAD; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.ellipse(0, 0, R, R * 0.32, 0, 0, TAU); ctx.stroke();
      vtrSolder(ctx, -R, 0, 2.4); vtrSolder(ctx, R, 0, 2.4);
      ctx.restore();
    }
    ctx.restore();
  },
};

// ============================================================================
// 2. LCF — QUATRO ESPELHOS VENEZIANOS EM ARCO GÓTICO (refletindo a silhueta!)
// ============================================================================
FXD.vtrComboMirrors = {
  layer: 'back', life: 0.86,
  draw(ctx, e, age, env) {
    const fade = e.burst ? clamp(1 - (age - e.burstAt) / 0.18, 0, 1) : vtrFadeOut(e, age, env, 'LCF', 0.18);
    if (fade < 0.02) return;
    const f = e.face || 1, O = env.M.fighters[e.target];
    ctx.save();
    ctx.globalAlpha = fade * 0.95;
    for (let i = 0; i < 4; i++) {
      const t0 = i * 0.095;
      if (age < t0) continue;
      if (e.burst && i === 3) continue;
      const up = Ease.o(clamp((age - t0) / 0.11, 0, 1));
      const mx = e.x0 + f * (34 + i * 54), W = 31, H = (168 + i * 10) * up;
      if (H < 12) continue;
      const ci = (i % 3) + 1;
      // Moldura ogival veneziana de chumbo e latão
      const arch = [
        [mx - W, 0], [mx - W, -H * 0.72], [mx - W * 0.55, -H * 0.92],
        [mx, -H], [mx + W * 0.55, -H * 0.92], [mx + W, -H * 0.72], [mx + W, 0],
      ];
      const mg = ctx.createLinearGradient(mx - W, -H, mx + W, 0);
      mg.addColorStop(0, `rgba(${VTR_FX_RGB[ci]},0.78)`);
      mg.addColorStop(0.28, 'rgba(185,228,255,0.68)');
      mg.addColorStop(0.75, 'rgba(34,48,78,0.82)');
      mg.addColorStop(1, 'rgba(120,185,245,0.65)');
      poly(ctx, arch); ctx.closePath();
      ctx.fillStyle = mg; ctx.fill();

      // Silhueta refletida dentro do espelho veneziano!
      ctx.save();
      ctx.clip();
      const sx = O ? clamp(mx + (O.x - mx) * 0.22, mx - 12, mx + 12) : mx;
      ctx.fillStyle = 'rgba(16,20,34,0.58)';
      circle(ctx, sx, -H * 0.66, 10); ctx.fill();
      poly(ctx, [[sx - 11, -H * 0.56], [sx + 11, -H * 0.56], [sx + 15, -10], [sx - 15, -10]]);
      ctx.closePath(); ctx.fill();
      // Reflexos bisotados brancos
      ctx.strokeStyle = 'rgba(255,255,255,0.68)'; ctx.lineWidth = 3.2;
      poly(ctx, [[mx - W * 0.75, -H * 0.25], [mx + W * 0.68, -H * 0.72]]); ctx.stroke();
      ctx.restore();

      ctx.strokeStyle = VTR_LEAD; ctx.lineWidth = 4.6; poly(ctx, arch); ctx.closePath(); ctx.stroke();
      ctx.strokeStyle = VTR_BRASS_HI; ctx.lineWidth = 1.7; poly(ctx, arch); ctx.closePath(); ctx.stroke();
      vtrSolder(ctx, mx, -H, 3.2);
    }
    ctx.restore();
  },
};

// ============================================================================
// 3. LCD — AMPULHETA GIGANTE DE VIDRO E CHUMBO (enche de sílica, vira e racha!)
// ============================================================================
FXD.vtrComboHourglass = {
  layer: 'front', life: 0.96,
  draw(ctx, e, age, env) {
    const O = env.M.fighters[e.target], cx = O ? O.x : e.x;
    const baseY = O ? Math.min(-6, O.y * 0.55) : -6;
    const cy = baseY - 104;
    const fade = e.burst ? clamp(1 - (age - e.burstAt) / 0.16, 0, 1) : vtrFadeOut(e, age, env, 'LCD', 0.18);
    if (fade < 0.02) return;
    const grow = Ease.o(Math.min(1, age / 0.12));
    const flipU = e.flipAt !== undefined ? Ease.io(clamp((age - e.flipAt) / 0.18, 0, 1)) : 0;
    const H = 104 * grow, W = 56 * grow;
    const sandFill = clamp(age / 0.42, 0.15, 0.92);

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(flipU * Math.PI);
    ctx.globalAlpha = fade * 0.95;
    vtrGlow(ctx, [0, 0], 120, 0.6 * fade, '255,180,70');

    // Bulbo superior e bulbo inferior de vidro
    const topBulb = [[-W, -H], [W, -H], [W * 0.88, -H * 0.45], [10, -4], [-10, -4], [-W * 0.88, -H * 0.45]];
    const botBulb = [[-10, 4], [10, 4], [W * 0.88, H * 0.45], [W, H], [-W, H], [-W * 0.88, H * 0.45]];
    vtrLeadPoly(ctx, topBulb, 'rgba(58,136,245,0.34)', 3.6);
    vtrLeadPoly(ctx, botBulb, 'rgba(230,59,96,0.34)', 3.6);

    // Areia incandescente de sílica escorrendo pelo gargalo e enchendo a base!
    const topH = H * (1 - sandFill) * 0.72, botH = H * sandFill * 0.82;
    if (topH > 6) {
      poly(ctx, [[-W * 0.68, -8 - topH], [W * 0.68, -8 - topH], [8, -4], [-8, -4]]);
      ctx.closePath(); ctx.fillStyle = '#ffad33'; ctx.fill();
    }
    poly(ctx, [[-W * 0.88, H - 4], [W * 0.88, H - 4], [W * 0.55, H - botH], [0, H - botH - 12], [-W * 0.55, H - botH]]);
    ctx.closePath(); ctx.fillStyle = '#ff9d29'; ctx.fill();
    ctx.strokeStyle = '#fff5c2'; ctx.lineWidth = 3.2;
    poly(ctx, [[0, -6], [0, H - botH]]); ctx.stroke();

    // Duas colunas laterais e tampas góticas de chumbo e latão
    for (const sx of [-W - 6, W + 6]) {
      ctx.strokeStyle = VTR_LEAD; ctx.lineWidth = 6; poly(ctx, [[sx, -H - 6], [sx, H + 6]]); ctx.stroke();
      ctx.strokeStyle = VTR_BRASS; ctx.lineWidth = 2.4; poly(ctx, [[sx, -H - 6], [sx, H + 6]]); ctx.stroke();
    }
    for (const sy of [-H - 6, H + 6]) {
      vtrLeadPoly(ctx, [[-W - 14, sy - 5], [W + 14, sy - 5], [W + 14, sy + 5], [-W - 14, sy + 5]], VTR_BRASS_HI, 2.6, false);
    }
    vtrLeadPoly(ctx, [[-16, -6], [16, -6], [16, 6], [-16, 6]], VTR_BRASS, 2.4, false);
    ctx.restore();
  },
};

// ============================================================================
// 4. LCU — LUSTRE IMPERIAL DE CRISTAL DE MÚLTIPLOS ANDARES (ergue e despenca!)
// ============================================================================
FXD.vtrComboChandelier = {
  layer: 'front', life: 0.92,
  draw(ctx, e, age, env) {
    const F = env.M.fighters[e.slot], O = env.M.fighters[e.target];
    const cx = O ? (F.x + O.x) * 0.5 : e.x;
    const cy = (O ? Math.min(F.y, O.y) : e.y) - 145 + (e.dropAt ? Math.pow(age - e.dropAt, 2) * 2600 : 0);
    const fade = e.dropAt ? clamp(1 - (age - e.dropAt) / 0.22, 0, 1) : vtrFadeOut(e, age, env, 'LCU', 0.2);
    if (fade < 0.02) return;
    const grow = Ease.o(Math.min(1, age / 0.12)), spin = age * 4.2;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.globalAlpha = fade * 0.96;
    vtrGlow(ctx, [0, 24], 155, 0.72 * fade, '255,220,150');

    // Corrente imperial de latão vindo lá do teto da tela
    ctx.strokeStyle = VTR_LEAD; ctx.lineWidth = 5.5; poly(ctx, [[0, -420], [0, 74 * grow]]); ctx.stroke();
    ctx.strokeStyle = VTR_BRASS_HI; ctx.lineWidth = 2.4; poly(ctx, [[0, -420], [0, 74 * grow]]); ctx.stroke();

    // 3 andares escalonados com pingentes prismáticos de Rubi, Cobalto e Âmbar
    const tiers = [[-22, 48, 6], [18, 92, 10], [56, 64, 8]];
    for (let ti = 0; ti < tiers.length; ti++) {
      const [ty, rw0, nP] = tiers[ti], rw = rw0 * grow, ry = ty * grow;
      ctx.strokeStyle = VTR_LEAD; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.ellipse(0, ry, rw, rw * 0.22, 0, 0, TAU); ctx.stroke();
      ctx.strokeStyle = VTR_BRASS_HI; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.ellipse(0, ry, rw, rw * 0.22, 0, 0, TAU); ctx.stroke();
      for (let i = 0; i < nP; i++) {
        const a = spin * (ti % 2 ? -1 : 1) + (i / nP) * TAU;
        const px = Math.cos(a) * rw, py = ry + Math.sin(a) * rw * 0.22;
        const ci = ((i + ti) % 3) + 1;
        vtrLeadPoly(ctx, [[px, py], [px + 6.5, py + 15], [px, py + 28], [px - 6.5, py + 15]], VTR_FX_HEX[ci], 2.0, false);
        if (ti === 1 && i % 2 === 0) {
          ctx.fillStyle = '#fff9d6'; circle(ctx, px, py - 8, 4.2); ctx.fill();
        }
      }
    }
    // Pinha facetada inferior
    vtrLeadPoly(ctx, [[0, 72 * grow], [14 * grow, 92 * grow], [0, 114 * grow], [-14 * grow, 92 * grow]], '#eef8ff', 2.8);
    ctx.restore();
  },
};

// ============================================================================
// 5. LCB — PRISMA ÓPTICO TRIANGULAR MONUMENTAL + 3 SILHUETAS DE ARCO-ÍRIS
// ============================================================================
FXD.vtrComboPrism = {
  layer: 'front', life: 0.88,
  draw(ctx, e, age, env) {
    const O = env.M.fighters[e.target], F = env.M.fighters[e.slot];
    const cx = O ? O.x : e.x, cy = (O ? O.y : 0) - 108;
    const fade = e.burst ? clamp(1 - (age - e.burstAt) / 0.16, 0, 1) : vtrFadeOut(e, age, env, 'LCB', 0.18);
    if (fade < 0.02) return;
    const dir = e.dir || 1, grow = Ease.o(Math.min(1, age / 0.1));
    const R = 126 * grow;
    const tri = [[cx, cy - R * 1.05], [cx + R * 0.98, cy + R * 0.78], [cx - R * 0.98, cy + R * 0.78]];

    ctx.save();
    ctx.globalAlpha = fade * 0.95;

    // Feixe branco entrando de um lado + 3 feixes e 3 silhuetas de arco-íris refratadas do outro lado!
    const passU = clamp((age - 0.02) / 0.22, 0, 1);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = 'rgba(255,255,255,0.88)';
    ctx.lineWidth = 10;
    poly(ctx, [[cx - dir * 185, cy + 8], [cx - dir * 24, cy - 8]]); ctx.stroke();
    for (let c = 1; c <= 3; c++) {
      const spreadY = (c - 2) * 34;
      const sx = cx + dir * (55 + passU * 92), sy = cy + spreadY * passU;
      ctx.strokeStyle = `rgba(${VTR_FX_RGB[c]},0.85)`;
      ctx.lineWidth = 8.5;
      poly(ctx, [[cx + dir * 18, cy - 8 + (c - 2) * 8], [sx, sy]]); ctx.stroke();
      // Silhueta refratada de Vitra em Rubi, Cobalto e Âmbar!
      if (passU > 0.15 && F) {
        ctx.fillStyle = `rgba(${VTR_FX_RGB[c]},0.55)`;
        circle(ctx, sx, sy - 32, 9); ctx.fill();
        poly(ctx, [[sx - 8, sy - 20], [sx + 8, sy - 20], [sx + dir * 14, sy + 28], [sx - dir * 10, sy + 28]]);
        ctx.closePath(); ctx.fill();
      }
    }
    ctx.restore();

    // Triângulo monumental de cristal óptico debruado a chumbo e latão
    const pg = ctx.createLinearGradient(cx - R, cy - R, cx + R, cy + R);
    pg.addColorStop(0, 'rgba(235,248,255,0.48)');
    pg.addColorStop(0.5, 'rgba(58,136,245,0.28)');
    pg.addColorStop(1, 'rgba(230,59,96,0.34)');
    vtrLeadPoly(ctx, tri, pg, 5.2);
    ctx.strokeStyle = VTR_BRASS_HI; ctx.lineWidth = 1.8;
    poly(ctx, tri); ctx.closePath(); ctx.stroke();
    // Linhas internas de refração até o baricentro
    ctx.strokeStyle = VTR_LEAD; ctx.lineWidth = 2.2;
    for (const p of tri) { poly(ctx, [[cx, cy], p]); ctx.stroke(); vtrSolder(ctx, p[0], p[1], 3.4); }
    ctx.restore();
  },
};

// ============================================================================
// 6. KC — CÁLICE / TAÇA ESPIRAL DE MURANO (esculpido em 5 giros até quebrar a haste!)
// ============================================================================
FXD.vtrComboGoblet = {
  layer: 'front', life: 0.88,
  draw(ctx, e, age, env) {
    const O = env.M.fighters[e.target], cx = O ? O.x : e.x, base = O ? Math.min(0, O.y) : 0;
    const fade = e.burst ? clamp(1 - (age - e.burstAt) / 0.16, 0, 1) : vtrFadeOut(e, age, env, 'KC', 0.16);
    if (fade < 0.02) return;
    const sculpt = clamp(age / 0.28, 0.2, 1), snapX = e.burst ? (1 - fade) * 26 : 0;

    ctx.save();
    ctx.translate(cx, base);
    ctx.globalAlpha = fade * 0.94;

    // 1) Pé circular de vidro e latão no chão
    ctx.fillStyle = 'rgba(255,173,51,0.62)';
    ctx.beginPath(); ctx.ellipse(0, -6, 54, 13, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = VTR_LEAD; ctx.lineWidth = 3.6;
    ctx.beginPath(); ctx.ellipse(0, -6, 54, 13, 0, 0, TAU); ctx.stroke();

    // 2) Haste espiral veneziana com nó facetado (parte-se ao meio no chute final!)
    const stemTop = -84 * Math.min(1, sculpt * 1.8);
    ctx.lineCap = 'round';
    for (let s = 0; s < 2; s++) {
      const pts = [];
      for (let i = 0; i <= 8; i++) {
        const v = i / 8, y = lerp(-8, stemTop, v);
        pts.push([Math.sin(v * 9 + age * 12 + s * Math.PI) * 9 + (v > 0.5 ? snapX : 0), y]);
      }
      ctx.strokeStyle = VTR_LEAD; ctx.lineWidth = 7.5; poly(ctx, pts); ctx.stroke();
      ctx.strokeStyle = s ? VTR_BRASS_HI : '#3a88f5'; ctx.lineWidth = 4.0; poly(ctx, pts); ctx.stroke();
    }
    vtrLeadPoly(ctx, [[snapX * 0.5, -46 - 10], [snapX * 0.5 + 13, -46], [snapX * 0.5, -46 + 10], [snapX * 0.5 - 13, -46]], '#ffad33', 2.4, false);

    // 3) Bojo largo da Taça de Murano envolvendo o tronco do rival
    if (sculpt > 0.42) {
      const bu = Ease.o((sculpt - 0.42) / 0.58);
      const topY = lerp(-86, -214, bu), W = 68 * bu;
      ctx.save();
      ctx.translate(snapX, 0);
      const panels = [
        [[-10, -84], [-W * 0.85, -135], [-W, topY], [-W * 0.34, topY], [-4, -84], 1],
        [[-4, -84], [-W * 0.34, topY], [W * 0.34, topY], [4, -84], 2],
        [[4, -84], [W * 0.34, topY], [W, topY], [W * 0.85, -135], [10, -84], 3],
      ];
      for (const p of panels) {
        const ci = p[p.length - 1];
        vtrLeadPoly(ctx, p.slice(0, -1), `rgba(${VTR_FX_RGB[ci]},0.44)`, 3.2);
      }
      ctx.strokeStyle = VTR_BRASS_HI; ctx.lineWidth = 3.0;
      ctx.beginPath(); ctx.ellipse(0, topY, W, W * 0.2, 0, 0, TAU); ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  },
};

// ============================================================================
// 7. KCF — PASSARELA DE PAINÉIS DE VITRAL (forma-se sob o pé e estilhaça atrás!)
// ============================================================================
FXD.vtrRunwayStep = {
  layer: 'back', life: 0.48,
  draw(ctx, e, age) {
    const k = age / e.life, crack = clamp((k - 0.48) / 0.52, 0, 1);
    const W = 52 * Ease.o(Math.min(1, k * 5)), H = 16, ci = e.color || 1;
    const y = e.y + crack * crack * 38;
    ctx.save();
    ctx.translate(e.x, y);
    ctx.globalAlpha = (1 - k * k) * 0.96;
    vtrGlow(ctx, [0, 0], 68, 0.65 * (1 - k), VTR_FX_RGB[ci]);

    // Coluna translúcida de luz sob o degrau de vitral
    ctx.fillStyle = `rgba(${VTR_FX_RGB[ci]},${0.28 * (1 - k)})`;
    ctx.fillRect(-W * 0.72, 0, W * 1.44, Math.max(0, -y));

    // Degrau octogonal dividido em 4 pétalas que se separam ao estilhaçar atrás dela
    for (let q = 0; q < 4; q++) {
      const a0 = (q / 4) * TAU, a1 = ((q + 1) / 4) * TAU, am = (a0 + a1) * 0.5;
      const ox = Math.cos(am) * crack * 26, oy = Math.sin(am) * crack * 14 + crack * 12;
      ctx.save();
      ctx.translate(ox, oy);
      ctx.rotate(crack * (q % 2 ? 0.35 : -0.35));
      vtrLeadPoly(ctx, [
        [0, 0],
        [Math.cos(a0) * W, Math.sin(a0) * H],
        [Math.cos(am) * W * 1.12, Math.sin(am) * H * 1.12],
        [Math.cos(a1) * W, Math.sin(a1) * H],
      ], `rgba(${VTR_FX_RGB[((ci + q - 1) % 3) + 1]},0.86)`, 2.8, false);
      ctx.restore();
    }
    if (crack < 0.25) vtrSolder(ctx, 0, 0, 3.0);
    ctx.restore();
  },
};

// ============================================================================
// 8. KCD — LÁGRIMA DO PRÍNCIPE RUPERT GIGANTE (bulbo no rival + cauda triscada!)
// ============================================================================
FXD.vtrComboRupert = {
  layer: 'front', life: 0.78,
  draw(ctx, e, age, env) {
    const O = env.M.fighters[e.target], cx = O ? O.x : e.x, f = e.face || 1;
    const fade = e.burst ? clamp(1 - (age - e.burstAt) / 0.15, 0, 1) : vtrFadeOut(e, age, env, 'KCD', 0.16);
    if (fade < 0.02) return;
    const grow = Ease.o(Math.min(1, age / 0.1));
    const tailX = cx - f * 96 * grow, tailY = -66;

    ctx.save();
    ctx.globalAlpha = fade * 0.95;
    vtrGlow(ctx, [cx, -44], 115, 0.7 * fade, '140,210,255');

    // Bulbo grosso temperado envolvendo o rival no chão + longa cauda curva até o calcanhar de Vitra!
    const bulb = [
      [cx + f * 66 * grow, -42],
      [cx + f * 48 * grow, -88 * grow],
      [cx - f * 8 * grow, -86 * grow],
      [cx - f * 48 * grow, -56 * grow],
      [cx - f * 76 * grow, -42],
      [tailX, tailY],
      [cx - f * 72 * grow, -28],
      [cx - f * 42 * grow, -12],
      [cx + f * 44 * grow, -6],
    ];
    const g = ctx.createRadialGradient(cx + f * 18, -52, 8, cx, -44, 78);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.38, 'rgba(158,215,255,0.62)');
    g.addColorStop(0.75, 'rgba(58,136,245,0.68)');
    g.addColorStop(1, 'rgba(230,59,96,0.75)');
    poly(ctx, bulb); ctx.closePath();
    ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = VTR_LEAD; ctx.lineWidth = 4.2; ctx.stroke();

    // Franjas de tensão fotoelástica pulsando dentro do bulbo
    for (let c = 1; c <= 3; c++) {
      const pr = (44 - c * 10) * (1 + 0.06 * Math.sin(age * 28 + c));
      ctx.strokeStyle = VTR_FX_HI[c]; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.ellipse(cx + f * (10 - c * 6), -45, pr, pr * 0.65, 0, 0, TAU); ctx.stroke();
    }
    // Ponto luminoso delicado na ponta da cauda + onda branca de implosão em cadeia!
    vtrSolder(ctx, tailX, tailY, 3.6);
    if (e.burst) {
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3.5;
      poly(ctx, [[tailX, tailY], [cx - f * 46, -42], [cx + f * 48, -46]]); ctx.stroke();
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * TAU;
        poly(ctx, [[cx, -44], [cx + Math.cos(a) * 62, -44 + Math.sin(a) * 42]]); ctx.stroke();
      }
    }
    ctx.restore();
  },
};

// ============================================================================
// 9. KCU — OCULUS / ABÓBADA DE OBSERVATÓRIO DE VIDRO COM ESTRELAS REFRATADAS
// ============================================================================
FXD.vtrComboOculus = {
  layer: 'back', life: 0.92,
  draw(ctx, e, age, env) {
    const F = env.M.fighters[e.slot], O = env.M.fighters[e.target];
    const cx = O ? (F.x + O.x) * 0.5 : e.x;
    const topY = (O ? Math.min(F.y, O.y) : e.y) - 185;
    const fade = e.burst ? clamp(1 - (age - e.burstAt) / 0.18, 0, 1) : vtrFadeOut(e, age, env, 'KCU', 0.2);
    if (fade < 0.02) return;
    const closeU = Ease.o(Math.min(1, age / 0.16));
    const R = 158 * closeU;

    ctx.save();
    ctx.translate(cx, topY + 65);
    ctx.globalAlpha = fade * 0.95;

    // 6 gomos de cúpula astronômica fechando lá no alto
    for (let i = 0; i < 6; i++) {
      const a0 = Math.PI + (i / 6) * Math.PI, a1 = Math.PI + ((i + 1) / 6) * Math.PI;
      const ci = (i % 3) + 1;
      vtrLeadPoly(ctx, [
        [0, -R * 0.22],
        [Math.cos(a0) * R, Math.sin(a0) * R * 0.78],
        [Math.cos((a0 + a1) * 0.5) * R * 1.04, Math.sin((a0 + a1) * 0.5) * R * 0.82],
        [Math.cos(a1) * R, Math.sin(a1) * R * 0.78],
      ], `rgba(${VTR_FX_RGB[ci]},0.52)`, 3.6);
    }
    // Anel equatorial de latão + Oculus central aberto para o cosmos
    ctx.strokeStyle = VTR_BRASS_HI; ctx.lineWidth = 3.0;
    ctx.beginPath(); ctx.ellipse(0, 0, R, R * 0.16, 0, Math.PI, TAU); ctx.stroke();
    ctx.fillStyle = '#0c1022'; circle(ctx, 0, -R * 0.42, 26 * closeU); ctx.fill();
    ctx.strokeStyle = VTR_BRASS_HI; ctx.lineWidth = 3.2; circle(ctx, 0, -R * 0.42, 26 * closeU); ctx.stroke();

    // Estrelas de 4 pontas refratadas cintilando na abóbada!
    for (let s = 0; s < 7; s++) {
      const sa = Math.PI + ((s + 0.5) / 7) * Math.PI, sr = R * (0.48 + (s % 2) * 0.22);
      const sx = Math.cos(sa) * sr, sy = Math.sin(sa) * sr * 0.75;
      const l = (6 + (s % 3) * 3) * (0.7 + 0.3 * Math.sin(age * 18 + s));
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.2;
      poly(ctx, [[sx - l, sy], [sx + l, sy]]); ctx.stroke();
      poly(ctx, [[sx, sy - l], [sx, sy + l]]); ctx.stroke();
    }
    ctx.restore();
  },
};

// ============================================================================
// 10. KCB — FITA DE VIDRO DERRETIDO EM OITO (∞) QUE ESFRIA EM CRISTAL AZUL
// ============================================================================
FXD.vtrComboInfinity = {
  layer: 'front', life: 0.96,
  draw(ctx, e, age, env) {
    const O = env.M.fighters[e.target], cx = O ? O.x : e.x, cy = (O ? O.y : 0) - 102;
    const fade = e.burst ? clamp(1 - (age - e.burstAt) / 0.16, 0, 1) : vtrFadeOut(e, age, env, 'KCB', 0.18);
    if (fade < 0.02) return;
    const cool = e.coolAt !== undefined ? clamp((age - e.coolAt) / 0.12, 0, 1) : 0;
    const drawLen = Math.min(1, age / 0.22);
    const Rx = 114, Ry = 48, steps = Math.max(6, Math.round(44 * drawLen));

    const pts = [];
    for (let i = 0; i <= steps; i++) {
      const t = (i / 44) * TAU + age * 4.5;
      const denom = 1 + Math.sin(t) * Math.sin(t) * 0.35;
      pts.push([cx + (Math.cos(t) * Rx) / denom, cy + (Math.sin(t) * Math.cos(t) * Ry * 2.1) / denom]);
    }
    const ribbonCol = mixHex('#ff7f1e', '#3a88f5', cool);
    const coreCol = mixHex('#fff5be', '#eef8ff', cool);

    ctx.save();
    ctx.globalAlpha = fade * 0.96;
    vtrGlow(ctx, [cx, cy], 130, 0.68 * fade, cool > 0.5 ? '90,175,255' : '255,150,45');
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.strokeStyle = VTR_LEAD; ctx.lineWidth = 15; poly(ctx, pts); ctx.stroke();
    ctx.strokeStyle = ribbonCol; ctx.lineWidth = 9.5; poly(ctx, pts); ctx.stroke();
    ctx.strokeStyle = coreCol; ctx.lineWidth = 3.4; poly(ctx, pts); ctx.stroke();

    // Quando esfria em cristal azul, engastes góticos de chumbo travam o cruzamento central do ∞!
    if (cool > 0.35) {
      vtrLeadPoly(ctx, [[cx, cy - 22 * cool], [cx + 18 * cool, cy], [cx, cy + 22 * cool], [cx - 18 * cool, cy]], '#3a88f5', 3.0);
      vtrSolder(ctx, cx, cy, 3.2);
    }
    ctx.restore();
  },
};

// ---------- ganchos dos 10 combos fluidos em FXP.moves ----------
Object.assign(FXP.moves, {
  vtrComboSpheresFx(F) {
    const O = vtrFoeOfF(F);
    F.vtrComboFx = Effects.spawn('vtrComboSpheres', { slot: F.slot, target: O ? O.slot : 1 - F.slot, x: F.x + F.face * 95, y: F.y, life: 0.72 });
  },
  vtrThreeBlowCobaltFx(F, view) {
    const tip = vtrTipOf(F, view);
    Effects.spawn('ring', { p: tip, r0: 6, r1: 66, w: 4, color: VTR_FX_RGB[2], life: 0.2 });
  },
  vtrComboSpheresBurstFx(F) {
    if (F.vtrComboFx) { F.vtrComboFx.burst = 1; F.vtrComboFx.burstAt = Effects.time - F.vtrComboFx.t0; }
    const p = vtrFoePos(F);
    vtrComboBurst(p[0], p[1], 3, 18);
  },

  vtrComboMirrorsFx(F) {
    const O = vtrFoeOfF(F);
    F.vtrComboFx = Effects.spawn('vtrComboMirrors', { slot: F.slot, target: O ? O.slot : 1 - F.slot, x0: F.x, face: F.face, life: 0.86 });
  },
  vtrMirrorStepFx(F, view) {
    const tip = vtrTipOf(F, view);
    Effects.spawn('ring', { p: tip, r0: 8, r1: 62, w: 3.2, color: '190,232,255', life: 0.18 });
  },
  vtrComboMirrorsBurstFx(F) {
    if (F.vtrComboFx) { F.vtrComboFx.burst = 1; F.vtrComboFx.burstAt = Effects.time - F.vtrComboFx.t0; }
    const p = vtrFoePos(F);
    vtrComboBurst(p[0], p[1], 0, 20);
  },

  vtrComboHourglassFx(F) {
    const O = vtrFoeOfF(F);
    F.vtrComboFx = Effects.spawn('vtrComboHourglass', { slot: F.slot, target: O ? O.slot : 1 - F.slot, x: F.x + F.face * 80, life: 0.96 });
  },
  vtrHourglassFlipFx(F) {
    if (F.vtrComboFx) F.vtrComboFx.flipAt = Effects.time - F.vtrComboFx.t0;
  },
  vtrComboHourglassBurstFx(F) {
    if (F.vtrComboFx) { F.vtrComboFx.burst = 1; F.vtrComboFx.burstAt = Effects.time - F.vtrComboFx.t0; }
    const p = vtrFoePos(F);
    vtrComboBurst(p[0], -36, 3, 20);
    Decals.crack(p[0], 68, 7, 2.2);
  },

  vtrComboChandelierFx(F) {
    const O = vtrFoeOfF(F);
    F.vtrComboFx = Effects.spawn('vtrComboChandelier', { slot: F.slot, target: O ? O.slot : 1 - F.slot, x: F.x + F.face * 60, y: F.y, life: 0.92 });
  },
  vtrComboChandelierBurstFx(F) {
    if (F.vtrComboFx) F.vtrComboFx.dropAt = Effects.time - F.vtrComboFx.t0;
    const p = vtrFoePos(F);
    vtrComboBurst(p[0], p[1], 0, 22);
  },

  vtrComboPrismFx(F) {
    const O = vtrFoeOfF(F);
    const dir = O ? (Math.sign(O.x - F.x) || F.face) : F.face;
    F.vtrComboFx = Effects.spawn('vtrComboPrism', { slot: F.slot, target: O ? O.slot : 1 - F.slot, x: F.x + dir * 90, dir, life: 0.88 });
  },
  vtrComboPrismBurstFx(F) {
    if (F.vtrComboFx) { F.vtrComboFx.burst = 1; F.vtrComboFx.burstAt = Effects.time - F.vtrComboFx.t0; }
    const p = vtrFoePos(F);
    vtrComboBurst(p[0], p[1], 2, 18);
    for (const cl of (vtrViewOf(F.slot) && vtrViewOf(F.slot).cloths) || []) {
      if (cl.ready) clothGust(cl, F.face * 900, -400);
    }
  },

  vtrComboGobletFx(F) {
    const O = vtrFoeOfF(F);
    F.vtrComboFx = Effects.spawn('vtrComboGoblet', { slot: F.slot, target: O ? O.slot : 1 - F.slot, x: F.x + F.face * 84, life: 0.88 });
  },
  vtrWaltzArcFx(F, view) {
    const cIdx = ((F.mf / 5) | 0) % 3 + 1;
    Effects.spawn('vtrArc', { p: view.S.hip.slice(), r: 106, face: F.face * ((F.mf % 10) < 5 ? 1 : -1), a0: -75, a1: 55, w: 15, color: cIdx, life: 0.22 });
  },
  vtrComboGobletBurstFx(F) {
    if (F.vtrComboFx) { F.vtrComboFx.burst = 1; F.vtrComboFx.burstAt = Effects.time - F.vtrComboFx.t0; }
    const p = vtrFoePos(F);
    vtrComboBurst(p[0], p[1], 1, 20);
  },

  vtrComboRunwayFx(F) {
    Effects.spawn('vtrRunwayStep', { x: F.x + F.face * 24, y: -18, color: 1, life: 0.46 });
  },
  vtrRunwayPanelFx(F) {
    const step = F.mf < 8 ? 2 : 3;
    Effects.spawn('vtrRunwayStep', { x: F.x + F.face * 34, y: Math.min(-18, F.y - 6), color: step, life: 0.48 });
  },
  vtrComboRunwayBurstFx(F) {
    Effects.spawn('vtrRunwayStep', { x: F.x + F.face * 64, y: -24, color: 3, life: 0.44 });
    const p = vtrFoePos(F);
    vtrComboBurst(p[0], p[1], 3, 18);
    Effects.spawn('speedlines', { dir: F.face, life: 0.22, n: 12, alpha: 0.38 });
  },

  vtrComboRupertFx(F) {
    const O = vtrFoeOfF(F);
    F.vtrComboFx = Effects.spawn('vtrComboRupert', { slot: F.slot, target: O ? O.slot : 1 - F.slot, x: F.x + F.face * 86, face: F.face, life: 0.78 });
  },
  vtrRupertPulseFx(F) {
    const p = vtrFoePos(F);
    Effects.spawn('ring', { p: [p[0], -42], r0: 12, r1: 78, w: 3.5, color: '180,228,255', life: 0.18 });
  },
  vtrComboRupertBurstFx(F) {
    if (F.vtrComboFx) { F.vtrComboFx.burst = 1; F.vtrComboFx.burstAt = Effects.time - F.vtrComboFx.t0; }
    const p = vtrFoePos(F);
    vtrComboBurst(p[0], -44, 0, 24);
    Decals.crack(p[0], 72, 7, 2.2);
  },

  vtrComboOculusFx(F) {
    const O = vtrFoeOfF(F);
    F.vtrComboFx = Effects.spawn('vtrComboOculus', { slot: F.slot, target: O ? O.slot : 1 - F.slot, x: F.x + F.face * 60, y: F.y, life: 0.92 });
  },
  vtrStainedShardFx(F) {
    const p = vtrFoePos(F), cIdx = ((F.mf / 4) | 0) % 3 + 1;
    vtrShards(p[0], p[1], 6, { color: cIdx, spread: 260, speed: 360, size: 6.5 });
  },
  vtrComboOculusBurstFx(F) {
    if (F.vtrComboFx) { F.vtrComboFx.burst = 1; F.vtrComboFx.burstAt = Effects.time - F.vtrComboFx.t0; }
    const p = vtrFoePos(F);
    vtrComboBurst(p[0], p[1] - 40, 2, 22);
  },

  vtrComboInfinityFx(F) {
    const O = vtrFoeOfF(F);
    F.vtrComboFx = Effects.spawn('vtrComboInfinity', { slot: F.slot, target: O ? O.slot : 1 - F.slot, x: F.x + F.face * 84, life: 0.96 });
  },
  vtrInfinityCoolFx(F) {
    if (F.vtrComboFx) F.vtrComboFx.coolAt = Effects.time - F.vtrComboFx.t0;
    const p = vtrFoePos(F);
    Effects.spawn('ring', { p, r0: 16, r1: 115, w: 4.5, color: VTR_FX_RGB[2], life: 0.24 });
  },
  vtrComboInfinityBurstFx(F) {
    if (F.vtrComboFx) { F.vtrComboFx.burst = 1; F.vtrComboFx.burstAt = Effects.time - F.vtrComboFx.t0; }
    const p = vtrFoePos(F);
    vtrComboBurst(p[0], p[1], 2, 20);
  },
});
