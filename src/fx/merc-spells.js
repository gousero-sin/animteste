// The Ember Crucible — Azougue, o Alquimista Líquido: esculturas sólidas de CARGA (charge) e de TODOS os especiais
// (SN + mrcGrandGlob, SF, SD, SU, SB, JS, JSD). Cromo espelhado multi-banda + cinábrio/ouro/sal + contorno grosso de
// nanquim (#10131a). Zero poça d'água no chão.
'use strict';

// degradê cromado espelhado sólido de 5 bandas para esculturas opacas
function mrcMetalGrad(ctx, x0, y0, x1, y1, rub = 0) {
  const g = ctx.createLinearGradient(x0, y0, x1 + 0.01, y1 + 0.01);
  if (rub > 0.3) {
    g.addColorStop(0, '#fff7cf');
    g.addColorStop(0.26, MRC_GOLD);
    g.addColorStop(0.5, '#591e24');
    g.addColorStop(0.76, '#ffe082');
    g.addColorStop(1, '#2b131a');
  } else {
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.25, MRC_CHROME);
    g.addColorStop(0.5, MRC_SHADE);
    g.addColorStop(0.75, '#dce6f5');
    g.addColorStop(1, MRC_DEEP);
  }
  return g;
}

function mrcDrawHermeticRing(ctx, cx, cy, R, rot, col, flat = 1) {
  ctx.save();
  ctx.translate(cx, cy);
  if (flat !== 1) ctx.scale(1, flat);
  ctx.rotate(rot);
  ctx.strokeStyle = MRC_INK; ctx.lineWidth = 5.2;
  circle(ctx, 0, 0, R); ctx.stroke();
  ctx.strokeStyle = col; ctx.lineWidth = 2.5;
  circle(ctx, 0, 0, R); ctx.stroke();
  circle(ctx, 0, 0, R * 0.8); ctx.lineWidth = 1.4; ctx.stroke();
  const sq = R * 0.56;
  ctx.strokeRect(-sq, -sq, sq * 2, sq * 2);
  const tri = [];
  for (let i = 0; i < 4; i++) {
    const a = (i % 3) * TAU / 3 - Math.PI / 2;
    tri.push([Math.cos(a) * R * 0.8, Math.sin(a) * R * 0.8]);
  }
  poly(ctx, tri); ctx.stroke();
  for (let i = 0; i < 8; i++) {
    const a = i * TAU / 8;
    poly(ctx, [[Math.cos(a) * R * 0.8, Math.sin(a) * R * 0.8], [Math.cos(a) * R * 1.04, Math.sin(a) * R * 1.04]]);
    ctx.stroke();
  }
  ctx.restore();
}

// esculpe a arma monumental de mercúrio (Guilhotina em H, Aríete em HF, Foice-Onda Salina em HD, Núcleo Homúnculo em SN)
function mrcDrawMonumentWeapon(ctx, kind, x, y, f, sc, ang, col, rub) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang);
  ctx.scale(f * sc, sc);
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const g = mrcMetalGrad(ctx, -40, -75, 95, 75, rub);
  if (kind === 'HF') {
    // Aríete Monumental de Cinábrio: cabeça cônica blindada com nervuras de bronze e espigões traseiros
    const body = [[-48, -22], [18, -36], [96, -14], [122, 0], [96, 14], [18, 36], [-48, 22], [-32, 0]];
    mrcFill(ctx, body, g, MRC_INK, 3.2);
    mrcFill(ctx, [[12, -16], [88, -6], [108, 0], [88, 6], [12, 16]], col, MRC_INK, 1.8);
    ctx.strokeStyle = MRC_BRONZE; ctx.lineWidth = 3.2;
    poly(ctx, [[8, -32], [8, 32]]); ctx.stroke();
    poly(ctx, [[-22, -26], [-22, 26]]); ctx.stroke();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.4;
    poly(ctx, [[-34, -15], [92, -9]]); ctx.stroke();
  } else if (kind === 'HD') {
    // Guilhotina Rasteira Salina: crescente pesada de mercúrio + dentes geométricos de sal
    const blade = [[-36, -14], [24, -30], [92, -18], [126, 8], [84, 24], [10, 22], [-36, 10]];
    mrcFill(ctx, blade, g, MRC_INK, 3.0);
    for (let i = 0; i < 3; i++) {
      const cx = 18 + i * 30, cy = -22 + i * 3;
      mrcFill(ctx, [[cx - 9, cy], [cx, cy - 16], [cx + 11, cy - 4], [cx + 2, cy + 8]], MRC_SALT, MRC_INK, 1.8);
    }
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.2;
    poly(ctx, [[-20, -10], [98, -4]]); ctx.stroke();
  } else if (kind === 'SN') {
    // Esfera de Homúnculo em Destilação
    const r = 34;
    mrcGlow(ctx, [0, 0], 62, 0.75, MRC_CINN_RGB);
    ctx.fillStyle = g; circle(ctx, 0, 0, r); ctx.fill();
    ctx.strokeStyle = MRC_INK; ctx.lineWidth = 3.0; ctx.stroke();
    ctx.fillStyle = MRC_CINNABAR; circle(ctx, 4, 0, r * 0.48); ctx.fill();
    ctx.fillStyle = MRC_SULFUR; circle(ctx, 6, -2, r * 0.24); ctx.fill();
    ctx.fillStyle = '#ffffff'; circle(ctx, -10, -11, 5.5); ctx.fill();
  } else {
    // H padrão: Guilhotina/Cutelo Monumental de Amálgama com olho de cinábrio
    const axe = [[-34, -18], [32, -58], [106, -42], [122, 12], [78, 46], [8, 28], [-34, 14]];
    mrcFill(ctx, axe, g, MRC_INK, 3.2);
    // fio chanfrado branco na lâmina da guilhotina
    mrcFill(ctx, [[88, -36], [106, -42], [122, 12], [78, 46], [68, 30], [98, 6]], '#ffffff', MRC_INK, 1.8);
    ctx.fillStyle = col; circle(ctx, 36, -6, 12); ctx.fill();
    ctx.strokeStyle = MRC_INK; ctx.lineWidth = 2.0; ctx.stroke();
    ctx.fillStyle = '#fff5c0'; circle(ctx, 36, -6, 5); ctx.fill();
  }
  ctx.restore();
}

// ---------- 1) FORJA DE CARGA CONTÍNUA (enquanto F.st === 'attack' && F.chargeT > 0 && !F.chargeDone) ----------
function mrcSpellFrame(F, view) {
  if (!view || !view.S || typeof G === 'undefined' || !G || !G.M) return;
  const charging = F.st === 'attack' && F.chargeT > 0 && !F.chargeDone;
  if (charging && view._mrcChargeId !== F.aseq) {
    view._mrcChargeId = F.aseq;
    Effects.spawn('mrcChargeForge', { slot: F.slot, mv: F.mv, aseq: F.aseq, life: 2.2 });
  }
}

FXD.mrcChargeForge = {
  layer: 'front', life: 2.2,
  draw(ctx, e, age, env) {
    const M = env && env.M ? env.M : (typeof G !== 'undefined' && G ? G.M : null);
    if (!M) { e.life = age; return; }
    const F = M.fighters[e.slot], view = typeof G !== 'undefined' && G && G.views ? G.views[e.slot] : null;
    if (!F || F.st !== 'attack' || !F.chargeT || F.chargeDone || F.aseq !== e.aseq || !view || !view.S) {
      e.life = age;
      return;
    }
    e.life = age + 0.25;
    const mv = CHARS.merc && CHARS.merc.moves[F.mv], ch = mv && mv.charge;
    const max = ch ? ch.max : 40, min = ch ? ch.min : 15;
    const u = clamp(F.chargeT / max, 0, 1), lv1 = F.chargeT >= min;
    const S = view.S, f = F.face, rub = F.mrcRubedoT > 0 ? 1 : 0;
    const col = F.mv === 'HD' ? MRC_SALT : (rub ? MRC_GOLD : (F.mv === 'SN' ? MRC_SULFUR : MRC_CINNABAR));

    ctx.save();
    // 1. Círculo Hermético girando no chão + halo vertical atrás dos ombros
    mrcDrawHermeticRing(ctx, F.x, -4, 88 + u * 54, age * 5.2 * f, col, 0.25);
    ctx.globalAlpha = 0.78 + u * 0.22;
    mrcDrawHermeticRing(ctx, S.sh[0] - f * 14, S.sh[1] - 8, 46 + u * 28, -age * 4.0 * f, lv1 ? MRC_GOLD : col, 1);

    // 2. Quatro tentáculos espelhados de mercúrio subindo do círculo e fundindo os dois braços
    const target = F.mv === 'SN'
      ? [S.hF[0] + f * 26, S.hF[1] - 6]
      : [lerp(S.hF[0], S.hB[0], 0.3) + f * (14 + u * 18), lerp(S.hF[1], S.hB[1], 0.3) - (F.mv === 'H' ? 28 * u : 0)];
    for (let i = 0; i < 4; i++) {
      const ox = F.x + (i - 1.5) * (34 + u * 14);
      const midX = lerp(ox, target[0], 0.5) + Math.sin(age * 11 + i * 1.7) * 18;
      const midY = lerp(-8, target[1], 0.52);
      const pts = catmullPts([[ox, -4], [midX, midY], S[i % 2 ? 'hF' : 'hB'], target], 3);
      const rb = mrcRibbon(pts, (9 + u * 6), (5 + u * 5), 4 * u);
      mrcFill(ctx, rb.outline, mrcMetalGrad(ctx, ox, -4, target[0], target[1], rub), MRC_INK, 2.0);
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.4;
      poly(ctx, pts.slice(1, pts.length - 1)); ctx.stroke();
    }

    // 3. Peça monumental de mercúrio sendo forjada entre os braços (cresce até lv === 2!)
    const ang = F.mv === 'H' ? -0.95 * f : F.mv === 'HD' ? 0.35 * f : 0;
    ctx.globalAlpha = 0.96;
    mrcDrawMonumentWeapon(ctx, F.mv, target[0], target[1], f, 0.52 + u * 0.62, ang, col, rub);
    if (F.chargeT >= max - 1) {
      ctx.strokeStyle = MRC_GOLD; ctx.lineWidth = 3.2;
      circle(ctx, target[0], target[1], 56); ctx.stroke();
    }
    ctx.restore();
  },
};

// ---------- 2) IMPACTO MONUMENTAL DE CARGA NÍVEL 2 (mrcChargeSlamFx) ----------
FXD.mrcChargeSlam = {
  layer: 'front', life: 0.42,
  draw(ctx, e, age) {
    const k = age / e.life, f = e.face || 1, col = e.col || MRC_CINNABAR;
    ctx.save();
    ctx.globalAlpha = k < 0.7 ? 1 : (1 - k) / 0.3;
    if (e.mv === 'SN') {
      const R = lerp(28, 128, Ease.o(k));
      mrcDrawHermeticRing(ctx, e.x, e.y, R, age * 7 * f, MRC_SULFUR, 1);
    } else {
      const prog = Ease.o(Math.min(1, k * 2.8));
      const x = e.x + f * lerp(18, e.mv === 'HF' ? 128 : 86, prog);
      const y = e.mv === 'H' ? lerp(e.y - 95, e.y + 18, prog) : e.mv === 'HD' ? -24 : e.y;
      const ang = e.mv === 'H' ? lerp(-1.1, 0.32, prog) * f : e.mv === 'HD' ? 0.14 * f : 0;
      // rastro metálico de esmagamento atrás da peça gigante
      ctx.globalAlpha *= 0.95;
      mrcDrawMonumentWeapon(ctx, e.mv, x, y, f, 1.32 - k * 0.16, ang, col, e.rub || 0);
      mrcDrawHermeticRing(ctx, x + f * 24, -5, lerp(30, 150, Ease.o(k)), age * 6, col, 0.24);
    }
    ctx.restore();
  },
};

// ---------- 3) PROJ.mrcGrandGlob.draw (Esfera de Homúnculo Volátil — 2 acertos!) ----------
if (typeof PROJ !== 'undefined' && PROJ.mrcGrandGlob) {
  PROJ.mrcGrandGlob.draw = (ctx, P, x, y) => {
    const f = Math.sign(P.vx || 1), r = 34, t = P.t || 0;
    ctx.save();
    // cauda de 5 glóbulos satélites espelhados
    for (let i = 1; i <= 5; i++) {
      const px = x - f * i * 19, py = y + Math.sin(t * 0.36 + i * 1.1) * 7, br = r * (0.46 - i * 0.065);
      ctx.fillStyle = i % 2 ? MRC_SULFUR : MRC_CHROME;
      circle(ctx, px, py, Math.max(3, br)); ctx.fill();
      ctx.strokeStyle = MRC_INK; ctx.lineWidth = 1.8; ctx.stroke();
    }
    mrcGlow(ctx, [x, y], 72, 0.85, MRC_CINN_RGB);
    // dois anéis astrolábicos cruzados de enxofre e bronze
    for (const [tilt, sp, col] of [[0.42, 0.18, MRC_SULFUR], [-0.42, -0.14, MRC_BRONZE]]) {
      ctx.save();
      ctx.translate(x, y); ctx.rotate(tilt + t * sp * f);
      ctx.strokeStyle = MRC_INK; ctx.lineWidth = 5.2;
      ctx.beginPath(); ctx.ellipse(0, 0, r * 1.42, r * 0.5, 0, 0, TAU); ctx.stroke();
      ctx.strokeStyle = col; ctx.lineWidth = 2.4; ctx.stroke();
      ctx.restore();
    }
    // casca de mercúrio espelhado semi-aberta revelando o olho/embrião de cinábrio
    const g = ctx.createRadialGradient(x - f * 8, y - 10, 4, x, y, r);
    g.addColorStop(0, '#ffffff'); g.addColorStop(0.38, MRC_CHROME); g.addColorStop(0.74, MRC_SHADE); g.addColorStop(1, MRC_DEEP);
    ctx.fillStyle = g; circle(ctx, x, y, r); ctx.fill();
    ctx.strokeStyle = MRC_INK; ctx.lineWidth = 3.2; ctx.stroke();
    // núcleo vivo de cinábrio + íris vertical alquímica de enxofre
    ctx.fillStyle = MRC_CINNABAR; circle(ctx, x + f * 5, y, r * 0.56); ctx.fill();
    ctx.strokeStyle = MRC_INK; ctx.lineWidth = 2.0; ctx.stroke();
    ctx.fillStyle = MRC_SULFUR;
    ctx.beginPath(); ctx.ellipse(x + f * 7, y, r * 0.16, r * 0.38, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = MRC_INK;
    ctx.beginPath(); ctx.ellipse(x + f * 7, y, r * 0.05, r * 0.28, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#ffffff'; circle(ctx, x - 10, y - 12, 6); ctx.fill();
    ctx.restore();
  };
}

// ---------- 4) ESCULTURAS SÓLIDAS DE CADA ESPECIAL ----------

// SN: Retorta de Vidro e Cromo + Anel de Enxofre na destilação
FXD.mrcGlobRetort = {
  layer: 'front', life: 0.36,
  draw(ctx, e, age) {
    const k = age / e.life, f = e.face || 1, x = e.x, y = e.y;
    ctx.save();
    ctx.globalAlpha = 1 - k * k;
    ctx.translate(x, y); ctx.scale(f, 1);
    // pescoço curvo de retorta alquímica com colar de bronze e bulbo espelhado
    const neck = [[-36, 12], [-18, -22], [18, -18], [44, -4], [44, 6], [14, 4], [-14, 18]];
    mrcFill(ctx, neck, mrcMetalGrad(ctx, -36, -22, 44, 18, e.rub), MRC_INK, 2.5);
    ctx.fillStyle = MRC_SULFUR; circle(ctx, -16, -2, 9); ctx.fill();
    ctx.strokeStyle = MRC_INK; ctx.lineWidth = 2.0; ctx.stroke();
    ctx.restore();
    mrcDrawHermeticRing(ctx, x + f * 38, y, lerp(16, 56, Ease.o(k)), age * 8 * f, MRC_SULFUR, 1);
  },
};

// SF: Lança-Agulha Multi-Facetada de 260u com gotas satélite em órbita
FXD.mrcNeedleLance = {
  layer: 'front', life: 0.34,
  draw(ctx, e, age) {
    const k = age / e.life, f = e.face || 1, u = Ease.o(Math.min(1, k * 3.2));
    const L = 260 * u * (1 - k * 0.18), W = 22 * (1 - k * 0.35);
    const x = e.x, y = e.y;
    ctx.save();
    ctx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : 1;
    // anel hermético de ruptura no ombro
    mrcDrawHermeticRing(ctx, x + f * 18, y, 36 + k * 24, age * 7 * f, MRC_CHROME_HI, 0.45);
    ctx.translate(x, y); ctx.scale(f, 1);
    // metade superior clara + metade inferior horizonte escuro = faceta de diamante!
    mrcFill(ctx, [[-18, 0], [28, -W], [L, 0]], '#ffffff', null);
    mrcFill(ctx, [[-18, 0], [L, 0], [28, W]], MRC_SHADE, null);
    poly(ctx, [[-18, 0], [28, -W], [L, 0], [28, W]]); ctx.closePath();
    ctx.strokeStyle = MRC_INK; ctx.lineWidth = 3.0; ctx.stroke();
    // sulco central de cinábrio + guarda anelar de bronze
    ctx.strokeStyle = e.rub ? MRC_GOLD : MRC_CINNABAR; ctx.lineWidth = 2.6;
    poly(ctx, [[8, 0], [L * 0.78, 0]]); ctx.stroke();
    mrcFill(ctx, [[16, -W * 1.25], [28, -W * 1.25], [24, W * 1.25], [12, W * 1.25]], MRC_BRONZE, MRC_INK, 2.0);
    // 6 gotas satélites de mercúrio orbitando ao longo da lança
    for (let i = 0; i < 6; i++) {
      const lx = 36 + i * 34 * u, ly = Math.sin(age * 22 + i * 1.3) * (W * 1.05);
      ctx.fillStyle = i % 2 ? MRC_CHROME_HI : MRC_CINNABAR;
      circle(ctx, lx, ly, 4.4); ctx.fill();
      ctx.strokeStyle = MRC_INK; ctx.lineWidth = 1.5; ctx.stroke();
    }
    ctx.restore();
  },
};

// SD: Lâmina Cromada Rasteira + 5 Cristais Cúbicos Isométricos de Sal (acima do solo: y <= -3)
FXD.mrcSaltCrystals = {
  layer: 'front', life: 0.46,
  draw(ctx, e, age) {
    const k = age / e.life, f = e.face || 1, x = e.x, grow = Ease.o(Math.min(1, k * 3.0));
    ctx.save();
    ctx.globalAlpha = k > 0.72 ? (1 - k) / 0.28 : 1;
    // lâmina sólida espelhada varrendo rente ao solo (sem poça!)
    const W = 175 * grow;
    const sheet = [[x - f * 18, -6], [x + f * W * 0.55, -24], [x + f * W, -8], [x + f * W * 0.7, -3], [x - f * 10, -3]];
    mrcFill(ctx, sheet, mrcMetalGrad(ctx, x, -26, x + f * W, -3, e.rub), MRC_INK, 2.6);
    // 5 cubos isométricos de sal alquímico emergindo em sequência
    for (let i = 0; i < 5; i++) {
      const ck = clamp((k * 3.4) - i * 0.22, 0, 1);
      if (ck <= 0) continue;
      const cx = x + f * (30 + i * 29), s = (13 + (i % 2) * 5) * Ease.o(ck), cy = -6 - s * 1.15;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(f * (-0.18 + i * 0.09));
      // face topo (#ffffff), face esquerda (#a8e6ff), face direita (#5a8aa8)
      mrcFill(ctx, [[0, -s], [s, -s * 0.45], [0, s * 0.1], [-s, -s * 0.45]], '#ffffff', MRC_INK, 2.0);
      mrcFill(ctx, [[-s, -s * 0.45], [0, s * 0.1], [0, s * 1.05], [-s, s * 0.5]], MRC_SALT, MRC_INK, 2.0);
      mrcFill(ctx, [[0, s * 0.1], [s, -s * 0.45], [s, s * 0.5], [0, s * 1.05]], '#5e8ba8', MRC_INK, 2.0);
      ctx.restore();
    }
    ctx.restore();
  },
};

// SU: Gêiser Catedralício Espiralado de Mercúrio
FXD.mrcCathedralGeyser = {
  layer: 'front', life: 0.5,
  draw(ctx, e, age) {
    const k = age / e.life, rise = Ease.o(Math.min(1, k * 3.2));
    const H = 268 * rise, W = 54 * (1 - k * 0.32), x = e.x;
    ctx.save();
    ctx.globalAlpha = k > 0.68 ? (1 - k) / 0.32 : 1;
    mrcDrawHermeticRing(ctx, x, -4, 96 + k * 42, age * 6, e.rub ? MRC_GOLD : MRC_CHROME_HI, 0.24);
    // 3 pináculos góticos entrelaçados de mercúrio espelhado
    for (const [dx, hk, wk] of [[-W * 0.68, 0.72, 0.56], [W * 0.68, 0.76, 0.56], [0, 1.0, 0.85]]) {
      const sx = x + dx, sh = H * hk, sw = W * wk;
      const pts = [[sx - sw, -3], [sx - sw * 0.45, -sh * 0.62], [sx, -sh], [sx + sw * 0.45, -sh * 0.62], [sx + sw, -3]];
      mrcFill(ctx, pts, mrcMetalGrad(ctx, sx - sw, -sh, sx + sw, -3, e.rub), MRC_INK, 2.8);
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.0;
      poly(ctx, [[sx - sw * 0.16, -8], [sx, -sh * 0.94]]); ctx.stroke();
    }
    // dupla hélice líquida subindo em torno do pináculo central
    for (let s = 0; s < 2; s++) {
      const rib = [];
      for (let i = 0; i <= 14; i++) {
        const v = i / 14, a = v * Math.PI * 3 + age * 14 + s * Math.PI;
        rib.push([x + Math.sin(a) * (W * (1.05 - v * 0.65)), -6 - v * H * 0.92]);
      }
      ctx.strokeStyle = MRC_INK; ctx.lineWidth = 6.5; poly(ctx, rib); ctx.stroke();
      ctx.strokeStyle = s ? MRC_CINNABAR : MRC_CHROME_HI; ctx.lineWidth = 3.0; poly(ctx, rib); ctx.stroke();
    }
    ctx.restore();
  },
};

// SB: Alambique Gigante de Bronze e Cristal abrindo 6 válvulas de vapor prateado em 360°
FXD.mrcPurgeAlembic = {
  layer: 'front', life: 0.44,
  draw(ctx, e, age) {
    const k = age / e.life, cx = e.x, cy = e.y, pop = Ease.o(Math.min(1, k * 3.4));
    ctx.save();
    ctx.globalAlpha = (1 - k * k) * 0.96;
    // 6 jatos cônicos opacos de vapor prateado em 360° saindo das válvulas
    for (let i = 0; i < 6; i++) {
      const a = i * TAU / 6 - Math.PI / 6, r0 = 36, r1 = lerp(48, 152, Ease.o(k));
      const ux = Math.cos(a), uy = Math.sin(a), nx = -uy, ny = ux;
      const jet = [
        [cx + ux * r0 + nx * 7, cy + uy * r0 + ny * 7],
        [cx + ux * r1 + nx * 24 * (1 - k * 0.4), cy + uy * r1 + ny * 24 * (1 - k * 0.4)],
        [cx + ux * (r1 + 14), cy + uy * (r1 + 14)],
        [cx + ux * r1 - nx * 24 * (1 - k * 0.4), cy + uy * r1 - ny * 24 * (1 - k * 0.4)],
        [cx + ux * r0 - nx * 7, cy + uy * r0 - ny * 7],
      ];
      mrcFill(ctx, jet, MRC_CHROME_HI, MRC_INK, 2.2);
      // bocal de bronze da válvula aberta
      mrcFill(ctx, [
        [cx + ux * 28 + nx * 9, cy + uy * 28 + ny * 9],
        [cx + ux * 42 + nx * 11, cy + uy * 42 + ny * 11],
        [cx + ux * 42 - nx * 11, cy + uy * 42 - ny * 11],
        [cx + ux * 28 - nx * 9, cy + uy * 28 - ny * 9],
      ], MRC_BRONZE, MRC_INK, 2.0);
    }
    // redoma central do alambique gigante
    const R = 36 * pop;
    ctx.fillStyle = 'rgba(220,242,255,0.68)'; circle(ctx, cx, cy, R); ctx.fill();
    ctx.strokeStyle = MRC_INK; ctx.lineWidth = 4.2; circle(ctx, cx, cy, R); ctx.stroke();
    ctx.strokeStyle = MRC_GOLD; ctx.lineWidth = 2.2; circle(ctx, cx, cy, R); ctx.stroke();
    mrcFill(ctx, [[cx - 14, cy - R], [cx - 9, cy - R - 26], [cx + 9, cy - R - 26], [cx + 14, cy - R]], MRC_BRONZE, MRC_INK, 2.2);
    ctx.restore();
  },
};

// JS: Halo Hermético Aéreo + 3 Ponteiras Gotejadoras de Azougue
FXD.mrcRainHalo = {
  layer: 'front', life: 0.32,
  draw(ctx, e, age) {
    const k = age / e.life, f = e.face || 1, cx = e.x, cy = e.y;
    ctx.save();
    ctx.globalAlpha = 1 - k * k;
    ctx.translate(cx, cy); ctx.rotate(f * 0.72);
    mrcDrawHermeticRing(ctx, 0, 0, 48 + k * 14, age * 6, MRC_GOLD, 0.42);
    for (const d of [-22, 0, 22]) {
      mrcFill(ctx, [[d - 6, -4], [d + 6, -4], [d + 3, 26], [d - 3, 26]], MRC_CHROME_HI, MRC_INK, 2.0);
    }
    ctx.restore();
  },
};

// JSD: Esfera Maciça Blindada de Chumbo-Mercúrio acompanhando a queda + Cratera Seca Espinhosa no impacto
FXD.mrcLeadSphere = {
  layer: 'front', life: 0.55,
  draw(ctx, e, age, env) {
    const M = env && env.M ? env.M : (typeof G !== 'undefined' && G ? G.M : null);
    const F = M ? M.fighters[e.slot] : null;
    if (!F || F.st !== 'attack' || F.mv !== 'JSD') { e.life = age; return; }
    const cx = F.x, cy = F.y - 78, R = 48, rot = age * 14 * F.face;
    ctx.save();
    // esteira cônica metálica de queda diagonal
    const wx = -F.face * 26, wy = -68;
    mrcFill(ctx, [[cx - 32, cy - 16], [cx + wx * 2.2, cy + wy * 2.0], [cx + 32, cy + 16]], 'rgba(226,233,243,0.45)', MRC_INK, 2.0);
    const g = ctx.createRadialGradient(cx - 14, cy - 16, 5, cx, cy, R);
    g.addColorStop(0, '#ffffff'); g.addColorStop(0.38, MRC_CHROME); g.addColorStop(0.74, MRC_SHADE); g.addColorStop(1, MRC_DEEP);
    ctx.fillStyle = g; circle(ctx, cx, cy, R); ctx.fill();
    ctx.strokeStyle = MRC_INK; ctx.lineWidth = 3.4; ctx.stroke();
    ctx.translate(cx, cy); ctx.rotate(rot);
    ctx.strokeStyle = MRC_BRONZE; ctx.lineWidth = 4.2;
    ctx.beginPath(); ctx.ellipse(0, 0, R * 0.96, R * 0.34, 0, 0, TAU); ctx.stroke();
    ctx.fillStyle = MRC_CINNABAR; circle(ctx, R * 0.42, 0, 8.5); ctx.fill();
    ctx.strokeStyle = MRC_INK; ctx.lineWidth = 2.0; ctx.stroke();
    ctx.restore();
  },
};

FXD.mrcMercuryCrater = {
  layer: 'front', life: 0.44,
  draw(ctx, e, age) {
    const k = age / e.life, R = (e.r || 86) * Ease.o(Math.min(1, k * 3.0)), x = e.x;
    ctx.save();
    ctx.globalAlpha = k > 0.68 ? (1 - k) / 0.32 : 1;
    mrcDrawHermeticRing(ctx, x, -4, R * 1.45, age * 4, MRC_CHROME_HI, 0.22);
    // coroa seca de dentes espelhados na borda da cratera (estritamente y <= -2, zero poça!)
    const crown = [[x - R * 1.15, -2]];
    const n = 9;
    for (let i = 0; i < n; i++) {
      const u = i / (n - 1), px = lerp(x - R, x + R, u);
      const edge = Math.abs(u - 0.5) * 2, h = (26 + edge * 48) * (1 - k * 0.35);
      const tilt = (u - 0.5) * 34;
      crown.push([px - 8, -4], [px + tilt, -4 - h], [px + 8, -4]);
    }
    crown.push([x + R * 1.15, -2]);
    mrcFill(ctx, crown, mrcMetalGrad(ctx, x - R, -72, x + R, -2, e.rub), MRC_INK, 2.6);
    ctx.restore();
  },
};

// ---------- registro em FXP.moves ----------
Object.assign(FXP.moves, {
  mrcChargeSlamFx(F, view) {
    if (F.chargeLv !== 2) return;
    const c = mrcChestPos(F, view), rub = F.mrcRubedoT > 0 ? 1 : 0;
    const col = F.mv === 'HD' ? MRC_SALT : (rub ? MRC_GOLD : (F.mv === 'SN' ? MRC_SULFUR : MRC_CINNABAR));
    Effects.spawn('mrcChargeSlam', { x: c[0], y: c[1], face: F.face, mv: F.mv, col, rub, life: 0.42 });
    mrcBeads(c[0] + F.face * 64, F.mv === 'HD' ? -18 : c[1], 14, { fill: col, speed: 560, spread: 160, size: 4.8 });
    if (mrcK4()) {
      Kairos.impactFrame(2, { ink: [16, 19, 26], paper: F.mv === 'HD' ? [200, 240, 255] : [255, 232, 185] });
      Kairos.wave(c[0] + F.face * 60, c[1], { amp: 22, r: 320, life: 0.32 });
    }
    Camera.shake(11, 0.28);
  },
  mrcGlobCastFx(F, view) {
    const p = mrcHandPos(F, view);
    Effects.spawn('mrcGlobRetort', { x: p[0], y: p[1], face: F.face, rub: F.mrcRubedoT > 0 ? 1 : 0, life: 0.36 });
    mrcBeads(p[0], p[1], 7, { fill: MRC_SULFUR, dir: F.face > 0 ? -15 : -165, spread: 55, speed: 460, size: 3.8 });
  },
  mrcNeedleSculptFx(F, view) {
    const sh = view && view.S ? view.S.sh : [F.x, F.y - 120];
    Effects.spawn('mrcNeedleLance', { x: sh[0], y: sh[1] - 2, face: F.face, rub: F.mrcRubedoT > 0 ? 1 : 0, life: 0.34 });
    Effects.spawn('speedlines', { dir: F.face, life: 0.18, n: 10, alpha: 0.34 });
  },
  mrcSaltSculptFx(F) {
    Effects.spawn('mrcSaltCrystals', { x: F.x + F.face * 24, face: F.face, rub: F.mrcRubedoT > 0 ? 1 : 0, life: 0.46 });
    mrcBeads(F.x + F.face * 86, -16, 8, { fill: MRC_SALT, dir: -90, spread: 120, speed: 360, size: 4.0 });
  },
  mrcGeyserSculptFx(F) {
    Effects.spawn('mrcCathedralGeyser', { x: F.x + F.face * 10, rub: F.mrcRubedoT > 0 ? 1 : 0, life: 0.5 });
    mrcBeads(F.x, -28, 12, { dir: -90, spread: 60, speed: 620, size: 4.4 });
  },
  mrcPurgeSculptFx(F, view) {
    const c = mrcChestPos(F, view);
    Effects.spawn('mrcPurgeAlembic', { x: c[0], y: c[1], life: 0.44 });
    mrcVapor(c[0], c[1], 14, MRC_CHROME_ARR, 380);
    mrcBeads(c[0], c[1], 12, { spread: 360, speed: 440, size: 4.2 });
  },
  mrcRainSculptFx(F, view) {
    const p = mrcHandPos(F, view);
    Effects.spawn('mrcRainHalo', { x: p[0], y: p[1], face: F.face, life: 0.32 });
  },
  mrcSphereSculptFx(F) {
    Effects.spawn('mrcLeadSphere', { slot: F.slot, life: 0.55 });
  },
  mrcBounceFx(F, view, e) {
    const r = e && e.o && e.o.r ? e.o.r : 84;
    Effects.spawn('mrcMercuryCrater', { x: F.x, r, rub: F.mrcRubedoT > 0 ? 1 : 0, life: 0.44 });
    mrcBeads(F.x, -16, 12, { dir: -90, spread: 150, speed: 460, size: 4.2 });
    if (mrcK4()) Kairos.wave(F.x, -10, { amp: 16, r: r * 2.5, life: 0.28 });
    Camera.shake(8, 0.22);
    void view;
  },
});
