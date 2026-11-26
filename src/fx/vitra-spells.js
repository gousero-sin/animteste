// The Ember Crucible — Vitra, a Sopradora de Vidro: artes dedicadas de vitral e chumbo (#151722) para TODOS os especiais
// (SN + Orbe Real de Murano, SF, SD, SU, SB, JS, JSD) e para a escultura viva dos Golpes Carregados (H, HF, HD, SN).
'use strict';

Object.assign(MVFX_SFX, {
  vtrChargeLanceFx: ['vtrChargeImpact', 0.8],
  vtrChargeBellFx: ['vtrChargeImpact', 0.8],
  vtrGrandOrbCastFx: ['vtrGrandOrb', 0.95],
  vtrSpellLanceFx: ['vtrShatter', 0.68],
  vtrMuranoGloryFx: ['vtrBlow', 0.78],
  vtrSpellChandelierFx: ['vtrShatter', 0.68],
  vtrRoseMandalaFx: ['vtrRose', 0.92],
  vtrPrismFanFx: ['vtrBlow', 0.6],
  vtrRupertDiveFx: ['vtrTing', 0.5],
  vtrRupertBounceFx: ['vtrShatter', 0.65],
});

// ============================================================================
// 1. ESCULTURA VIVA DE CARGA NA PONTA DA CANA (H, HF, HD, SN)
// ============================================================================
function vtrDrawChargeTip(ctx, S, F, s, env) {
  const a = S.butt, b = S.tip;
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
  const ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
  const maxT = F.mv === 'SN' ? 34 : 40;
  const u = clamp((F.chargeT || 1) / maxT, 0.08, 1);
  const full = u >= 0.98 ? 1 : 0;
  const t = ((env && env.frame) || F.chargeT || 0) * 0.16;

  ctx.save();
  // Fôlego visível entrando no bocal de latão (S.butt) e pulso térmico correndo pela cana
  for (let i = 0; i < 3; i++) {
    const ph = ((t * 1.4 + i / 3) % 1);
    const bx = a[0] - ux * (28 - ph * 24) * s, by = a[1] - uy * (28 - ph * 24) * s;
    const br = (12 - ph * 8) * s;
    ctx.strokeStyle = `rgba(210,240,255,${(1 - ph) * 0.75})`;
    ctx.lineWidth = 2.0 * s;
    ctx.beginPath();
    ctx.ellipse(bx, by, br * 0.45, br, Math.atan2(uy, ux), 0, TAU);
    ctx.stroke();
  }
  const travel = (t * 1.9) % 1;
  const hx = lerp(a[0], b[0], travel), hy = lerp(a[1], b[1], travel);
  vtrGlow(ctx, [hx, hy], 16 * s, 0.65 * u, '255,180,75');

  // Escultura de vidro incandescente laranja-ouro que infla de verdade em S.tip
  const R = (10 + 30 * Ease.o(u)) * s * (1 + 0.05 * Math.sin(t * 5));
  const cx = b[0] + ux * R * 0.52, cy = b[1] + uy * R * 0.52;
  vtrGlow(ctx, [cx, cy], R * 2.2, 0.65 + 0.35 * u, full ? '255,230,140' : '255,140,45');

  // Anéis refrativos giratórios em Rubi, Cobalto e Âmbar (trás)
  for (let c = 1; c <= 3; c++) {
    const tilt = t * (c % 2 ? 1.8 : -1.6) + (c * TAU) / 3;
    const rx = R * (1.28 + c * 0.1), ry = R * 0.42;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(tilt);
    ctx.strokeStyle = VTR_LEAD;
    ctx.lineWidth = 4.4 * s;
    ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, Math.PI, TAU); ctx.stroke();
    ctx.strokeStyle = VTR_FX_HEX[c];
    ctx.lineWidth = 2.4 * s;
    ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, Math.PI, TAU); ctx.stroke();
    ctx.restore();
  }

  // Gota/escultura piriforme de sílica derretida
  const sculpt = [
    [b[0] - ux * 6 * s + nx * 4 * s, b[1] - uy * 6 * s + ny * 4 * s],
    [cx - ux * R * 0.35 + nx * R * 0.88, cy - uy * R * 0.35 + ny * R * 0.88],
    [cx + ux * R * 0.35 + nx * R * 0.96, cy + uy * R * 0.35 + ny * R * 0.96],
    [cx + ux * R * 1.28, cy + uy * R * 1.28],
    [cx + ux * R * 0.35 - nx * R * 0.96, cy + uy * R * 0.35 - ny * R * 0.96],
    [cx - ux * R * 0.35 - nx * R * 0.88, cy - uy * R * 0.35 - ny * R * 0.88],
    [b[0] - ux * 6 * s - nx * 4 * s, b[1] - uy * 6 * s - ny * 4 * s],
  ];
  const g = ctx.createRadialGradient(cx - ux * R * 0.15, cy - uy * R * 0.15, R * 0.1, cx, cy, R * 1.22);
  g.addColorStop(0, '#fffef4');
  g.addColorStop(0.38, '#ffd463');
  g.addColorStop(0.75, '#ff771f');
  g.addColorStop(1, '#d9264e');
  poly(ctx, sculpt);
  ctx.closePath();
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = VTR_LEAD;
  ctx.lineWidth = 2.6 * s;
  ctx.stroke();

  // Gomos helicoidais de sopro dentro do vidro quente
  ctx.strokeStyle = 'rgba(255,255,255,0.78)';
  ctx.lineWidth = 1.8 * s;
  for (const side of [-0.45, 0.45]) {
    ctx.beginPath();
    ctx.moveTo(b[0], b[1]);
    ctx.quadraticCurveTo(cx + nx * R * side * 1.3, cy + ny * R * side * 1.3, cx + ux * R * 1.05, cy + uy * R * 1.05);
    ctx.stroke();
  }

  // Anéis refrativos giratórios (frente)
  for (let c = 1; c <= 3; c++) {
    const tilt = t * (c % 2 ? 1.8 : -1.6) + (c * TAU) / 3;
    const rx = R * (1.28 + c * 0.1), ry = R * 0.42;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(tilt);
    ctx.strokeStyle = VTR_LEAD;
    ctx.lineWidth = 4.4 * s;
    ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI); ctx.stroke();
    ctx.strokeStyle = VTR_FX_HEX[c];
    ctx.lineWidth = 2.6 * s;
    ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI); ctx.stroke();
    ctx.restore();
  }

  // Clarão de carga máxima (lv === 2 pronto!)
  if (full) {
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.6 * s;
    for (let k = 0; k < 4; k++) {
      const ang = t * 0.9 + (k * Math.PI) / 2, Lf = R * (k % 2 ? 1.25 : 1.75);
      poly(ctx, [[cx - Math.cos(ang) * Lf, cy - Math.sin(ang) * Lf], [cx + Math.cos(ang) * Lf, cy + Math.sin(ang) * Lf]]);
      ctx.stroke();
    }
  }
  ctx.restore();
}

// Lança de Vitral Gótico Gigante (resfriada no chargeLv === 2 de HF)
FXD.vtrGothicLance = {
  layer: 'front', life: 0.42,
  draw(ctx, e, age) {
    const v = vtrViewOf(e.slot), S = v && v.S;
    if (!S || !S.tip || !S.butt) return;
    const k = age / e.life, a = S.butt, b = S.tip;
    const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
    const grow = Ease.o(Math.min(1, k * 4)), fade = 1 - k * k;
    const L = 178 * grow, W = 28 * (1 - k * 0.25);
    ctx.save();
    ctx.translate(b[0], b[1]);
    ctx.rotate(ang);
    ctx.globalAlpha = fade * 0.96;
    vtrGlow(ctx, [24, 0], 85, 0.7 * fade, '180,225,255');
    // 6 painéis góticos de vitral com caixilho grosso de chumbo
    vtrLeadPoly(ctx, [[-56, 0], [-18, -W], [28, -W * 0.72], [20, 0]], 'rgba(230,59,96,0.88)', 3.4);
    vtrLeadPoly(ctx, [[-56, 0], [20, 0], [28, W * 0.72], [-18, W]], 'rgba(58,136,245,0.88)', 3.4);
    vtrLeadPoly(ctx, [[20, 0], [28, -W * 0.72], [L * 0.62, -W * 0.34], [L * 0.56, 0]], 'rgba(255,173,51,0.9)', 3.4);
    vtrLeadPoly(ctx, [[20, 0], [L * 0.56, 0], [L * 0.62, W * 0.34], [28, W * 0.72]], 'rgba(230,59,96,0.88)', 3.4);
    vtrLeadPoly(ctx, [[L * 0.56, 0], [L * 0.62, -W * 0.34], [L * 0.92, 0]], 'rgba(58,136,245,0.92)', 3.4);
    vtrLeadPoly(ctx, [[L * 0.56, 0], [L * 0.92, 0], [L * 0.62, W * 0.34]], '#eef8ff', 3.4);
    // Guardamão em arco gótico de latão
    ctx.strokeStyle = VTR_BRASS_HI; ctx.lineWidth = 3.2;
    poly(ctx, [[-18, -W * 1.18], [-6, 0], [-18, W * 1.18]]); ctx.stroke();
    vtrSolder(ctx, 20, 0, 3.4);
    vtrSolder(ctx, L * 0.56, 0, 3.0);
    ctx.restore();
  },
};

// Sino de Vitral Gótico Gigante (resfriado no chargeLv === 2 de H e HD)
FXD.vtrGothicBell = {
  layer: 'front', life: 0.44,
  draw(ctx, e, age) {
    const v = vtrViewOf(e.slot), S = v && v.S;
    if (!S || !S.tip || !S.butt) return;
    const k = age / e.life, a = S.butt, b = S.tip;
    const ang = Math.atan2(b[1] - a[1], b[0] - a[0]) - Math.PI / 2;
    const grow = Ease.back(Math.min(1, k * 3.8)), fade = 1 - k * k;
    const H = 108 * grow, W = 52 * grow;
    ctx.save();
    ctx.translate(b[0], b[1]);
    ctx.rotate(ang);
    ctx.globalAlpha = fade * 0.96;
    vtrGlow(ctx, [0, H * 0.48], 92, 0.72 * fade, '255,205,120');
    // 3 gomos verticais de sino gótico (Rubi, Cobalto, Âmbar)
    vtrLeadPoly(ctx, [[-12, 0], [-W * 0.68, H * 0.42], [-W, H * 0.92], [-W * 0.34, H], [-6, H * 0.14]], 'rgba(230,59,96,0.88)', 3.4);
    vtrLeadPoly(ctx, [[-6, 0], [-W * 0.34, H], [W * 0.34, H], [6, 0]], 'rgba(58,136,245,0.88)', 3.4);
    vtrLeadPoly(ctx, [[12, 0], [6, H * 0.14], [W * 0.34, H], [W, H * 0.92], [W * 0.68, H * 0.42]], 'rgba(255,173,51,0.9)', 3.4);
    // Coroa de latão no topo e badalo luminoso embaixo
    vtrLeadPoly(ctx, [[-18, -6], [18, -6], [14, 8], [-14, 8]], VTR_BRASS_HI, 2.6, false);
    ctx.strokeStyle = VTR_BRASS_HI; ctx.lineWidth = 3.2;
    poly(ctx, [[-W * 0.96, H * 0.9], [0, H * 0.98], [W * 0.96, H * 0.9]]); ctx.stroke();
    ctx.fillStyle = '#ffffff'; circle(ctx, 0, H * 1.08, 9 * grow); ctx.fill();
    ctx.strokeStyle = VTR_LEAD; ctx.lineWidth = 2.4; circle(ctx, 0, H * 1.08, 9 * grow); ctx.stroke();
    ctx.restore();
  },
};

// ============================================================================
// 2. SN — BOLHA IRIDESCENTE FACETADA & ORBE REAL DE MURANO GIGANTE
// ============================================================================
PROJ.vtrBubble.draw = (ctx, P, x, y) => {
  const cIdx = P.color || 2, col = VTR_FX_HEX[cIdx], rgb = VTR_FX_RGB[cIdx];
  const t = P.t || 0, r = 23 + Math.sin(t * 0.28) * 2.2;
  vtrGlow(ctx, [x, y], r * 2.0, 0.6, rgb);
  ctx.save();
  ctx.translate(x, y);
  // Esfera octogonal facetada de vidro soprado
  const oct = [];
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * TAU + t * 0.05;
    oct.push([Math.cos(a) * r, Math.sin(a) * r]);
  }
  const g = ctx.createRadialGradient(-r * 0.3, -r * 0.32, r * 0.1, 0, 0, r * 1.05);
  g.addColorStop(0, 'rgba(255,255,255,0.95)');
  g.addColorStop(0.45, `rgba(${rgb},0.42)`);
  g.addColorStop(0.85, `rgba(${rgb},0.84)`);
  g.addColorStop(1, col);
  poly(ctx, oct); ctx.closePath();
  ctx.fillStyle = g; ctx.fill();
  ctx.strokeStyle = VTR_LEAD; ctx.lineWidth = 2.8; ctx.stroke();

  // Reflexo triplo de arco-íris (Rubi, Cobalto, Âmbar) + equador de chumbo
  ctx.strokeStyle = VTR_LEAD; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.ellipse(0, 0, r * 0.94, r * 0.34, -0.28, 0, Math.PI); ctx.stroke();
  for (let c = 1; c <= 3; c++) {
    ctx.strokeStyle = VTR_FX_HI[c];
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(0, 0, r * (0.82 - c * 0.11), -2.45 + c * 0.08, -1.05 + c * 0.08);
    ctx.stroke();
  }
  ctx.fillStyle = '#ffffff';
  circle(ctx, -r * 0.36, -r * 0.34, 4.2); ctx.fill();
  vtrSolder(ctx, -r * 0.9, 0.1 * r, 2.2);
  vtrSolder(ctx, r * 0.9, -0.1 * r, 2.2);
  ctx.restore();
};

PROJ.vtrGrandOrb.draw = (ctx, P, x, y) => {
  const t = P.t || 0, pulse = 1 + 0.07 * Math.sin(t * 0.32);
  const R = (P.lv === 1 ? 37 : 44) * pulse;
  vtrGlow(ctx, [x, y], R * 2.15, 0.82, '255,215,140');
  ctx.save();
  ctx.translate(x, y);

  // Corpo esférico real com fitas murrine multicoloridas girando lá dentro
  const g = ctx.createRadialGradient(-R * 0.28, -R * 0.3, R * 0.12, 0, 0, R);
  g.addColorStop(0, '#ffffff');
  g.addColorStop(0.38, 'rgba(158,202,255,0.72)');
  g.addColorStop(0.75, 'rgba(230,59,96,0.78)');
  g.addColorStop(1, 'rgba(255,173,51,0.92)');
  circle(ctx, 0, 0, R);
  ctx.fillStyle = g; ctx.fill();

  ctx.save();
  ctx.clip();
  for (let c = 1; c <= 3; c++) {
    const a = t * 0.08 + (c * TAU) / 3;
    ctx.fillStyle = `rgba(${VTR_FX_RGB[c]},0.65)`;
    ctx.beginPath();
    ctx.ellipse(Math.cos(a) * R * 0.28, Math.sin(a) * R * 0.22, R * 0.72, R * 0.3, a, 0, TAU);
    ctx.fill();
  }
  ctx.restore();

  // Armila imperial de chumbo (#151722) e filigrana de latão (#ffe69e)
  for (const rot of [-0.42, 0.42]) {
    ctx.save();
    ctx.rotate(rot + t * 0.03);
    ctx.strokeStyle = VTR_LEAD; ctx.lineWidth = 4.6;
    ctx.beginPath(); ctx.ellipse(0, 0, R * 0.98, R * 0.38, 0, 0, TAU); ctx.stroke();
    ctx.strokeStyle = VTR_BRASS_HI; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.ellipse(0, 0, R * 0.98, R * 0.38, 0, 0, TAU); ctx.stroke();
    ctx.restore();
  }
  ctx.strokeStyle = VTR_LEAD; ctx.lineWidth = 3.8; circle(ctx, 0, 0, R); ctx.stroke();
  ctx.strokeStyle = VTR_BRASS; ctx.lineWidth = 1.5; circle(ctx, 0, 0, R - 2); ctx.stroke();

  // Pequena coroa de Murano no polo superior da orbe
  vtrLeadPoly(ctx, [[-14, -R + 2], [-18, -R - 12], [-7, -R - 5], [0, -R - 16], [7, -R - 5], [18, -R - 12], [14, -R + 2]], VTR_BRASS_HI, 2.2, false);
  ctx.fillStyle = '#ffffff'; circle(ctx, -R * 0.34, -R * 0.34, 6.2); ctx.fill();
  ctx.restore();
};

// Coroa de Vitral Gótico quando a Orbe Real de Murano explode!
FXD.vtrCrownBurst = {
  layer: 'front', life: 0.48,
  draw(ctx, e, age) {
    const k = age / e.life, grow = Ease.o(Math.min(1, k * 2.6)), fade = 1 - k * k;
    const R = 142 * grow, spires = 8;
    ctx.save();
    ctx.translate(e.x, e.y);
    ctx.globalAlpha = fade * 0.95;
    vtrGlow(ctx, [0, 0], R * 1.3, 0.75 * fade, '255,220,150');
    for (let i = 0; i < spires; i++) {
      const a = (i / spires) * TAU - Math.PI / 2, da = TAU / spires * 0.42;
      const ci = (i % 3) + 1;
      vtrLeadPoly(ctx, [
        [Math.cos(a - da) * R * 0.34, Math.sin(a - da) * R * 0.34],
        [Math.cos(a - da * 0.55) * R * 0.76, Math.sin(a - da * 0.55) * R * 0.76],
        [Math.cos(a) * R * 1.08, Math.sin(a) * R * 1.08],
        [Math.cos(a + da * 0.55) * R * 0.76, Math.sin(a + da * 0.55) * R * 0.76],
        [Math.cos(a + da) * R * 0.34, Math.sin(a + da) * R * 0.34],
      ], `rgba(${VTR_FX_RGB[ci]},0.84)`, 3.0);
      vtrSolder(ctx, Math.cos(a) * R * 1.08, Math.sin(a) * R * 1.08, 3.0);
    }
    ctx.strokeStyle = VTR_BRASS_HI; ctx.lineWidth = 3.4;
    circle(ctx, 0, 0, R * 0.35); ctx.stroke();
    ctx.restore();
  },
};

// ============================================================================
// 3. SF (QUEBRA-VITRAL), SD (FORNO DE MURANO), SU (LUSTRE), SB (ROSÁCEA 12 PÉTALAS), JS & JSD
// ============================================================================
FXD.vtrSpellLance = {
  layer: 'front', life: 0.36,
  draw(ctx, e, age) {
    const v = vtrViewOf(e.slot), S = v && v.S;
    const k = age / e.life, split = clamp((k - 0.35) / 0.65, 0, 1);
    const x = S && S.tip ? S.tip[0] : e.x, y = S && S.tip ? S.tip[1] : e.y;
    const f = e.face || 1, ci = e.color || 0;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(f, 1);
    ctx.globalAlpha = (1 - k * k) * 0.95;
    const panels = [
      [-64 - split * 18, -16 - split * 26, [[-24, 0], [0, -16], [28, -8], [4, 4]], ci || 1],
      [-64 - split * 18, 16 + split * 26, [[-24, 0], [4, -4], [28, 8], [0, 16]], ci || 2],
      [-12 + split * 22, -10 - split * 18, [[-18, 0], [6, -13], [42, -5], [16, 2]], ci || 3],
      [-12 + split * 22, 10 + split * 18, [[-18, 0], [16, -2], [42, 5], [6, 13]], ci || 1],
      [34 + split * 48, 0, [[-14, 0], [12, -10], [54, 0], [12, 10]], ci || 2],
    ];
    for (const [ox, oy, pts, colI] of panels) {
      ctx.save();
      ctx.translate(ox, oy);
      ctx.rotate(split * (oy < 0 ? -0.35 : oy > 0 ? 0.35 : 0));
      vtrLeadPoly(ctx, pts, `rgba(${VTR_FX_RGB[colI]},0.86)`, 3.0);
      ctx.restore();
    }
    ctx.restore();
  },
};

// SD — Forno/Maçarico de Murano soprando anel incandescente que esfria em ampola
FXD.vtrMuranoGlory = {
  layer: 'front', life: 0.5,
  draw(ctx, e, age) {
    const k = age / e.life, f = e.face || 1, cool = clamp((k - 0.32) / 0.5, 0, 1);
    const x0 = e.x, y0 = e.y, cIdx = e.color || 1;
    ctx.save();
    // Boca arqueada do forno de Murano ("glory hole") debruada a latão e chumbo
    const fA = clamp(1 - k * 1.5, 0, 1);
    if (fA > 0.02) {
      ctx.save();
      ctx.translate(x0 + f * 16, y0 + 6);
      ctx.globalAlpha = fA * 0.92;
      vtrLeadPoly(ctx, [[-24, 34], [-24, -12], [-14, -28], [0, -36], [14, -28], [24, -12], [24, 34]], '#261419', 3.4, false);
      const fg = ctx.createRadialGradient(0, 4, 3, 0, 4, 28);
      fg.addColorStop(0, '#fffce0');
      fg.addColorStop(0.5, '#ff8d24');
      fg.addColorStop(1, 'rgba(230,59,96,0)');
      ctx.fillStyle = fg; circle(ctx, 0, 4, 24); ctx.fill();
      ctx.strokeStyle = VTR_BRASS_HI; ctx.lineWidth = 2.0;
      poly(ctx, [[-20, 30], [-20, -10], [0, -30], [20, -10], [20, 30]]); ctx.stroke();
      ctx.restore();
    }
    // Anel incandescente soprado que sobe e esfria na nova ampola da órbita
    const rx = lerp(x0 + f * 28, x0 - f * 12, Ease.io(k));
    const ry = lerp(y0, y0 - 44, Ease.o(k));
    const R = lerp(34, 13, cool);
    const ringHex = mixHex('#ff8a24', VTR_FX_HEX[cIdx], cool);
    ctx.globalAlpha = 1 - k * 0.45;
    vtrGlow(ctx, [rx, ry], R * 2.1, 0.78, cool > 0.5 ? VTR_FX_RGB[cIdx] : '255,155,50');
    ctx.strokeStyle = VTR_LEAD; ctx.lineWidth = 8.5 - cool * 3;
    circle(ctx, rx, ry, R); ctx.stroke();
    ctx.strokeStyle = ringHex; ctx.lineWidth = 5.0 - cool * 1.5;
    circle(ctx, rx, ry, R); ctx.stroke();
    if (cool > 0.45) {
      vtrLeadPoly(ctx, [[rx, ry - 15], [rx + 10, ry], [rx, ry + 14], [rx - 10, ry]], VTR_FX_HEX[cIdx], 2.4);
    }
    ctx.restore();
  },
};

// SU — Lustre Ascendente Giratório de Cristal e Chumbo
FXD.vtrSpellChandelier = {
  layer: 'front', life: 0.52,
  draw(ctx, e, age, env) {
    const F = env.M.fighters[e.slot];
    const k = age / e.life, fade = (1 - k * k) * 0.94;
    const x = F ? F.x : e.x, y = (F ? F.y : e.y) - 122;
    const W = 74 * Ease.o(Math.min(1, k * 3.5)), H = 92;
    const spin = age * 11, cBase = e.color || 0;
    ctx.save();
    ctx.translate(x, y);
    ctx.globalAlpha = fade;
    vtrGlow(ctx, [0, -10], 115, 0.65 * fade, VTR_FX_RGB[cBase]);
    // Haste central e dois aros elípticos de chumbo e latão
    ctx.strokeStyle = VTR_LEAD; ctx.lineWidth = 5; poly(ctx, [[0, -H * 0.62], [0, H * 0.34]]); ctx.stroke();
    ctx.strokeStyle = VTR_BRASS_HI; ctx.lineWidth = 2.4; poly(ctx, [[0, -H * 0.62], [0, H * 0.34]]); ctx.stroke();
    for (const [ry, rw, nP] of [[-H * 0.24, W * 0.68, 6], [H * 0.12, W, 8]]) {
      ctx.strokeStyle = VTR_LEAD; ctx.lineWidth = 5.4;
      ctx.beginPath(); ctx.ellipse(0, ry, rw, rw * 0.24, 0, 0, TAU); ctx.stroke();
      ctx.strokeStyle = VTR_BRASS; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.ellipse(0, ry, rw, rw * 0.24, 0, 0, TAU); ctx.stroke();
      for (let i = 0; i < nP; i++) {
        const a = spin + (i / nP) * TAU;
        const px = Math.cos(a) * rw, py = ry + Math.sin(a) * rw * 0.24;
        const ci = cBase || ((i % 3) + 1);
        vtrLeadPoly(ctx, [[px, py], [px + 6, py + 13], [px, py + 24], [px - 6, py + 13]], VTR_FX_HEX[ci], 2.0, false);
        // Pequena chama vítrea sobre o aro
        ctx.fillStyle = '#fff5c2';
        circle(ctx, px, py - 5, 2.8); ctx.fill();
      }
    }
    ctx.restore();
  },
};

// SB — Rosácea Gótica Completa de 12 Pétalas girando como escudo-mandala!
FXD.vtrRoseMandala = {
  layer: 'front', life: 0.56,
  draw(ctx, e, age, env) {
    const F = env.M.fighters[e.slot];
    const x = F ? F.x : e.x, y = (F ? F.y : e.y) - 110;
    const k = age / e.life, grow = Ease.back(Math.min(1, k * 3.2)), fade = 1 - Math.pow(k, 2.2);
    const R = (118 + (e.amps || 1) * 12) * grow;
    const petals = 12, rot = age * 2.8 * (e.face || 1);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.globalAlpha = fade * 0.96;
    vtrGlow(ctx, [0, 0], R * 1.28, 0.8 * fade, '255,220,165');

    // Fundo escuro translúcido de vitral para contraste absoluto em palco claro ou escuro
    ctx.fillStyle = 'rgba(14,16,26,0.58)';
    circle(ctx, 0, 0, R * 1.02); ctx.fill();

    // 12 pétalas ogivais de vitral + trevo interno
    for (let i = 0; i < petals; i++) {
      const a = (i / petals) * TAU, da = TAU / petals * 0.48;
      const ci = (i % 3) + 1;
      vtrLeadPoly(ctx, [
        [Math.cos(a - da) * R * 0.34, Math.sin(a - da) * R * 0.34],
        [Math.cos(a - da * 0.72) * R * 0.82, Math.sin(a - da * 0.72) * R * 0.82],
        [Math.cos(a) * R, Math.sin(a) * R],
        [Math.cos(a + da * 0.72) * R * 0.82, Math.sin(a + da * 0.72) * R * 0.82],
        [Math.cos(a + da) * R * 0.34, Math.sin(a + da) * R * 0.34],
      ], `rgba(${VTR_FX_RGB[ci]},0.84)`, 3.2);
      // Medalhão trilobado interno
      const mx = Math.cos(a) * R * 0.58, my = Math.sin(a) * R * 0.58;
      ctx.fillStyle = VTR_FX_HI[ci]; circle(ctx, mx, my, R * 0.065); ctx.fill();
      ctx.strokeStyle = VTR_LEAD; ctx.lineWidth = 2.0; circle(ctx, mx, my, R * 0.065); ctx.stroke();
      vtrSolder(ctx, Math.cos(a) * R * 0.98, Math.sin(a) * R * 0.98, 2.8);
    }

    // Aros concêntricos de chumbo e latão + estrela central
    for (const [rk, lw, bw] of [[1.01, 6.5, 2.2], [0.34, 5.2, 2.2]]) {
      ctx.strokeStyle = VTR_LEAD; ctx.lineWidth = lw; circle(ctx, 0, 0, R * rk); ctx.stroke();
      ctx.strokeStyle = VTR_BRASS_HI; ctx.lineWidth = bw; circle(ctx, 0, 0, R * rk); ctx.stroke();
    }
    ctx.fillStyle = '#fffef2'; circle(ctx, 0, 0, R * 0.16); ctx.fill();
    ctx.strokeStyle = VTR_LEAD; ctx.lineWidth = 2.6; circle(ctx, 0, 0, R * 0.16); ctx.stroke();
    ctx.restore();
  },
};

// JS — Leque de Prismas Refratados + desenho do projétil vtrRain
FXD.vtrPrismFan = {
  layer: 'front', life: 0.32,
  draw(ctx, e, age) {
    const k = age / e.life, grow = Ease.o(Math.min(1, k * 3.5)), fade = 1 - k * k;
    const f = e.face || 1, L = 112 * grow, cBase = e.color || 0;
    ctx.save();
    ctx.translate(e.x, e.y);
    ctx.scale(f, 1);
    ctx.globalAlpha = fade * 0.94;
    for (let i = 0; i < 5; i++) {
      const a = (12 + i * 14) * DEG, da = 6.2 * DEG;
      const ci = cBase || ((i % 3) + 1);
      vtrLeadPoly(ctx, [
        [0, 0],
        [Math.cos(a - da) * L * 0.86, Math.sin(a - da) * L * 0.86],
        [Math.cos(a) * L, Math.sin(a) * L],
        [Math.cos(a + da) * L * 0.86, Math.sin(a + da) * L * 0.86],
      ], `rgba(${VTR_FX_RGB[ci]},0.82)`, 2.6);
    }
    vtrSolder(ctx, 0, 0, 3.2);
    ctx.restore();
  },
};

PROJ.vtrRain.draw = (ctx, P, x, y) => {
  const cIdx = (P.o && P.o.amp) || 0, ang = Math.atan2(P.vy || 760, P.vx || 800);
  vtrGlow(ctx, [x, y], 42, 0.65, VTR_FX_RGB[cIdx]);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang);
  for (const [ox, oy, sc, k] of [[10, 0, 1.25, 0], [-12, -13, 0.92, 1], [-14, 13, 0.92, 2]]) {
    const ci = cIdx || ((k % 3) + 1);
    ctx.save();
    ctx.translate(ox, oy);
    vtrLeadPoly(ctx, [[20 * sc, 0], [-6 * sc, -9.5 * sc], [-17 * sc, 0], [-6 * sc, 9.5 * sc]], VTR_FX_HEX[ci], 2.4, false);
    ctx.fillStyle = '#ffffff';
    poly(ctx, [[14 * sc, 0], [-2 * sc, -4 * sc], [-9 * sc, 0]]); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  ctx.restore();
};

// JSD — Gota de Príncipe Rupert Gigante mergulhando (bulbo temperado + cauda curva!)
FXD.vtrRupertDropDive = {
  layer: 'front', life: 0.44,
  draw(ctx, e, age, env) {
    const v = vtrViewOf(e.slot), S = v && v.S;
    if (!S || !S.tip || !S.butt) return;
    const fade = vtrFadeOut(e, age, env, 'JSD', 0.12);
    if (fade < 0.02) return;
    const a = S.butt, b = S.tip, f = Math.sign(S.face) || 1;
    const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
    ctx.save();
    ctx.translate(b[0], b[1]);
    ctx.rotate(ang);
    ctx.globalAlpha = fade * 0.94;
    vtrGlow(ctx, [10, 0], 68, 0.72 * fade, '160,220,255');

    // Bulbo indestrutível na frente + longa cauda curva temperada para trás (sem cruzar bordas)
    const drop = [
      [36, 0], [24, -22], [2, -25], [-28, -16], [-76, -16 * f], [-132, -34 * f],
      [-82, -4 * f], [-28, 16], [2, 25], [24, 22],
    ];
    const g = ctx.createRadialGradient(12, -6, 4, 4, 0, 42);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.4, 'rgba(150,215,255,0.85)');
    g.addColorStop(0.8, 'rgba(58,136,245,0.82)');
    g.addColorStop(1, 'rgba(230,59,96,0.82)');
    poly(ctx, drop); ctx.closePath();
    ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = VTR_LEAD; ctx.lineWidth = 3.2; ctx.stroke();

    // Franjas internas de tensão fotoelástica (Rubi, Cobalto, Âmbar)
    for (let c = 1; c <= 3; c++) {
      ctx.strokeStyle = VTR_FX_HI[c];
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(6 - c * 7, 0, 18 - c * 3, 15 - c * 2.5, 0, -1.3, 1.3);
      ctx.stroke();
    }
    ctx.restore();
  },
};

// ---------- ganchos em FXP.moves e FXP.events ----------
Object.assign(FXP.moves, {
  vtrChargeLanceFx(F) {
    Effects.spawn('vtrGothicLance', { slot: F.slot, life: 0.42 });
    Effects.spawn('speedlines', { dir: F.face, life: 0.24, n: 12, alpha: 0.4 });
    if (vtrK4()) Kairos.wave(F.x + F.face * 70, F.y - 115, { amp: 20, r: 300, life: 0.28 });
  },
  vtrChargeBellFx(F) {
    Effects.spawn('vtrGothicBell', { slot: F.slot, life: 0.44 });
    if (vtrK4()) Kairos.wave(F.x + F.face * 60, F.y - 95, { amp: 20, r: 290, life: 0.28 });
  },
  vtrGrandOrbCastFx(F, view) {
    const tip = vtrTipOf(F, view);
    Effects.spawn('vtrRoseHalo', { p: tip, r: 105, life: 0.34 });
    if (vtrK4()) Kairos.wave(tip[0], tip[1], { amp: 16, r: 240, life: 0.25 });
    Camera.shake(5, 0.16);
  },
  vtrSpellLanceFx(F, view) {
    const tip = vtrTipOf(F, view), cIdx = F.vtrUsed || 0;
    Effects.spawn('vtrSpellLance', { slot: F.slot, x: tip[0], y: tip[1], face: F.face, color: cIdx, life: 0.36 });
    vtrShards(tip[0], tip[1], 9, { color: cIdx, dir: F.face > 0 ? -10 : -170, spread: 65, speed: 500, size: 7.5 });
    Effects.spawn('speedlines', { dir: F.face, life: 0.18, n: 8, alpha: 0.32 });
  },
  vtrMuranoGloryFx(F, view) {
    const tip = vtrTipOf(F, view), cIdx = ((F.vtrSeq || 1) - 1 + 3) % 3 + 1;
    Effects.spawn('vtrMuranoGlory', { x: tip[0], y: tip[1], face: F.face, color: cIdx, life: 0.5 });
    vtrShards(tip[0], tip[1], 5, { color: 3, dir: F.face > 0 ? -20 : -160, spread: 80, speed: 320, size: 6 });
  },
  vtrSpellChandelierFx(F) {
    Effects.spawn('vtrSpellChandelier', { slot: F.slot, x: F.x, y: F.y, color: F.vtrUsed || 0, life: 0.52 });
    vtrShards(F.x, F.y - 135, 9, { color: F.vtrUsed || 0, dir: -90, spread: 140, speed: 440, size: 7 });
  },
  vtrRoseMandalaFx(F) {
    Effects.spawn('vtrRoseMandala', { slot: F.slot, x: F.x, y: F.y, face: F.face, amps: F.vtrRoseN || 1, life: 0.56 });
    vtrShards(F.x, F.y - 110, 16, { spread: 360, speed: 540, size: 8.5 });
    if (vtrK4()) {
      Kairos.wave(F.x, F.y - 110, { amp: 24, r: 340, life: 0.34 });
      Kairos.light(F.x, F.y - 110, [255, 225, 175], 360, 0.38, 0.82);
    }
    Camera.shake(8, 0.24);
  },
  vtrPrismFanFx(F, view) {
    const tip = vtrTipOf(F, view), cIdx = F.vtrUsed || 0;
    Effects.spawn('vtrPrismFan', { x: tip[0], y: tip[1], face: F.face, color: cIdx, life: 0.32 });
    vtrShards(tip[0], tip[1], 6, { color: cIdx, dir: F.face > 0 ? 35 : 145, spread: 55, speed: 380, size: 6.5 });
  },
  vtrRupertDiveFx(F) {
    Effects.spawn('vtrRupertDropDive', { slot: F.slot, life: 0.44 });
  },
  vtrRupertBounceFx(F) {
    vtrShards(F.x, -8, 12, { dir: -90, spread: 155, speed: 440, size: 7.5 });
    Effects.spawn('vtrRoseHalo', { p: [F.x, -16], r: 105, life: 0.3 });
    if (vtrK4()) Kairos.debris('vtrPane', F.x, -12, 5, { speed: 480, size: 8, spread: 180, colors: [0xe63b60, 0x3a88f5, 0xffad33], life: 0.9 });
  },
});

Object.assign(FXP.events, {
  vtrGrandOrbCrown(e) {
    Effects.spawn('vtrCrownBurst', { x: e.px, y: e.py, life: 0.48 });
    vtrShards(e.px, e.py, 16, { spread: 360, speed: 560, size: 8.5 });
    if (vtrK4()) {
      Kairos.wave(e.px, e.py, { amp: 22, r: 300, life: 0.3 });
      Kairos.debris('vtrPane', e.px, e.py, 8, { speed: 580, size: 9, spread: 360, colors: [0xe63b60, 0x3a88f5, 0xffad33], life: 1.05 });
    }
    Sound.sfx('vtrRose', 0.8);
  },
});
