// The Ember Crucible — supremo em 3 atos de Azougue: OPUS MAGNUM (CINE.mrcMagnum).
// Cobre 100% da câmera (mrcView via ctx.getTransform()) com um Planetário/Laboratório Alquímico Hermético:
//  - ATO 1 (Nigredo & Albedo, f 24..128) : Corvos e espinhos de mercúrio negro selam o rival numa Retorta/Alambique de
//    Cristal Gigante suspensa, purificada por sete agulhas lunares espelhadas (Albedo) com cortes Kairos.shot!
//  - ATO 2 (Citrinitas, f 126..214)      : Atrás da redoma ergue-se o COLOSSO ALQUÍMICO COROADO (Rebis de Prata e Ouro)
//    com seis asas líquidas espelhadas e sol astrolábico girando, fundindo Enxofre, Mercúrio e Sal dentro da retorta!
//  - ATO 3 (Rubedo, f 204..312)          : Tudo colapsa num cristal octaedro carmesim-dourado incandescente — 3 quadros
//    de Kairos.impactFrame carmesim/ouro/nanquim — e detona em supernova geométrica!
'use strict';

const mrcCineOn = M => M && M.cine && M.cine.id === 'mrcMagnum';
const mrcCineF = env => env.M.cine.f + (env.alpha || 0);

// janela completa da câmera em coordenadas de mundo (cobre 100% do canvas em qualquer zoom)
function mrcView(ctx) {
  const T = ctx.getTransform(), W = ctx.canvas.width, H = ctx.canvas.height;
  return {
    top: Math.min(-340, (H * 0.02 - T.f) / T.d),
    bot: Math.max(50, (H * 0.99 - T.f) / T.d),
    x: u => (u * W - T.e) / T.a,
    x0: -T.e / T.a - 320,
    x1: (W - T.e) / T.a + 320,
  };
}

function mrcDrawAstrolabe(ctx, cx, cy, R, rot, col, subCol) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  ctx.strokeStyle = MRC_INK; ctx.lineWidth = 6.5;
  circle(ctx, 0, 0, R); ctx.stroke();
  ctx.strokeStyle = col; ctx.lineWidth = 3.2;
  circle(ctx, 0, 0, R); ctx.stroke();
  circle(ctx, 0, 0, R * 0.84); ctx.lineWidth = 1.8; ctx.stroke();
  // Quadratura Circuli: triângulo + quadrado + hexagrama hermético
  for (const off of [0, Math.PI]) {
    const tri = [];
    for (let i = 0; i < 4; i++) {
      const a = off + (i % 3) * TAU / 3 - Math.PI / 2;
      tri.push([Math.cos(a) * R * 0.84, Math.sin(a) * R * 0.84]);
    }
    poly(ctx, tri); ctx.stroke();
  }
  const sq = R * 0.5;
  ctx.strokeStyle = subCol; ctx.lineWidth = 2.2;
  ctx.strokeRect(-sq, -sq, sq * 2, sq * 2);
  circle(ctx, 0, 0, R * 0.34); ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const a = i * TAU / 12;
    poly(ctx, [[Math.cos(a) * R * 0.84, Math.sin(a) * R * 0.84], [Math.cos(a) * R, Math.sin(a) * R]]);
    ctx.stroke();
  }
  ctx.restore();
}

// ==================== FUNDO EM TELA CHEIA: PLANETÁRIO HERMÉTICO + COLOSSO REBIS (ATO 2) ====================
FXD.mrcXSky = {
  layer: 'back', life: 7.5,
  step(e) { if (typeof G !== 'undefined' && G && !mrcCineOn(G.M)) e.life = 0; },
  draw(ctx, e, age, env) {
    const M = env.M;
    if (!mrcCineOn(M)) { e.life = age; return; }
    const f = mrcCineF(env);
    const fadeIn = clamp(f / 12, 0, 1), fadeOut = 1 - clamp((f - 276) / 34, 0, 1);
    const on = fadeIn * fadeOut;
    if (on <= 0.01) return;

    const V = mrcView(ctx);
    const D = M.fighters[1 - M.cine.a], cx = e.cx !== undefined ? e.cx : D.x;
    const act2 = clamp((f - 124) / 16, 0, 1), act3 = clamp((f - 204) / 14, 0, 1);
    const boom = clamp((f - 235) / 10, 0, 1) * (1 - clamp((f - 265) / 28, 0, 1));

    ctx.save();
    ctx.globalAlpha = on;

    // 1. CÉU DE PLANETÁRIO HERMÉTICO cobrindo 100% da câmera (V.x0..V.x1, V.top..V.bot)
    const sg = ctx.createLinearGradient(0, V.top, 0, V.bot);
    if (act3 > 0.4) {
      sg.addColorStop(0, '#18070d');
      sg.addColorStop(0.55, '#4d131c');
      sg.addColorStop(0.88, '#9e3824');
      sg.addColorStop(1, '#12080c');
    } else if (act2 > 0.3) {
      sg.addColorStop(0, '#121022');
      sg.addColorStop(0.55, '#3b2614');
      sg.addColorStop(0.88, '#7a521b');
      sg.addColorStop(1, '#141118');
    } else {
      sg.addColorStop(0, '#090c16');
      sg.addColorStop(0.6, '#151d2e');
      sg.addColorStop(0.9, '#232e44');
      sg.addColorStop(1, '#0d1018');
    }
    ctx.fillStyle = sg;
    ctx.fillRect(V.x0, V.top, V.x1 - V.x0, V.bot - V.top);

    // 2. CONSTELAÇÕES GEOMÉTRICAS no firmamento
    const stars = [
      [0.14, 0.18], [0.22, 0.30], [0.31, 0.15], [0.26, 0.42],
      [0.72, 0.16], [0.82, 0.28], [0.89, 0.17], [0.77, 0.40],
    ];
    ctx.strokeStyle = 'rgba(255,215,110,0.34)'; ctx.lineWidth = 1.6;
    const sp = stars.map(([u, v]) => [V.x(u), lerp(V.top, 0, v)]);
    poly(ctx, [sp[0], sp[1], sp[2], sp[0], sp[3], sp[1]]); ctx.stroke();
    poly(ctx, [sp[4], sp[5], sp[6], sp[4], sp[7], sp[5]]); ctx.stroke();
    for (const [sx, sy] of sp) {
      ctx.fillStyle = MRC_GOLD_HI; circle(ctx, sx, sy, 3.6); ctx.fill();
    }

    // 3. ASTROLÁBIOS DOURADOS GIGANTES girando no céu + PILARES DE LABORATÓRIO nas bordas
    const ringCol = act3 > 0.3 ? '#ff5940' : act2 > 0.2 ? MRC_GOLD : (f >= 88 ? '#ffffff' : MRC_CHROME);
    const collapseK = 1 - Ease.i2(clamp((f - 210) / 24, 0, 1)) * 0.72;
    ctx.save();
    ctx.globalAlpha = on * 0.55;
    mrcDrawAstrolabe(ctx, cx, lerp(V.top, 0, 0.44), 340 * collapseK, f * 0.012, MRC_GOLD, ringCol);
    mrcDrawAstrolabe(ctx, V.x(0.18), lerp(V.top, 0, 0.32), 165 * collapseK, -f * 0.018, MRC_BRONZE, MRC_CHROME);
    mrcDrawAstrolabe(ctx, V.x(0.82), lerp(V.top, 0, 0.32), 165 * collapseK, f * 0.018, MRC_BRONZE, MRC_CHROME);
    ctx.restore();

    for (const u of [0.06, 0.94]) {
      const px = V.x(u);
      mrcFill(ctx, [[px - 24, 0], [px - 20, V.top], [px + 20, V.top], [px + 24, 0]], '#161b26', MRC_INK, 3.2);
      ctx.strokeStyle = MRC_BRONZE; ctx.lineWidth = 3;
      poly(ctx, [[px - 12, 0], [px - 12, V.top]]); ctx.stroke();
      poly(ctx, [[px + 12, 0], [px + 12, V.top]]); ctx.stroke();
    }

    // chão seco de obsidiana alquímica + GRANDE CÍRCULO DA QUADRATURA em perspectiva
    ctx.fillStyle = '#0c0f17';
    ctx.fillRect(V.x0, 0, V.x1 - V.x0, V.bot);
    ctx.strokeStyle = ringCol; ctx.lineWidth = 3;
    poly(ctx, [[V.x0, 0], [V.x1, 0]]); ctx.stroke();
    ctx.save();
    ctx.translate(cx, -4); ctx.scale(1, 0.24);
    mrcDrawAstrolabe(ctx, 0, 0, 340 * collapseK, f * 0.026, ringCol, MRC_GOLD);
    ctx.restore();

    // 4. ATO 2 — O COLOSSO ALQUÍMICO COROADO (REBIS DE PRATA E OURO, 6 ASAS LÍQUIDAS + SOL ASTROLÁBICO!)
    const rebisVis = clamp((f - 124) / 16, 0, 1) * (1 - Ease.i2(clamp((f - 214) / 20, 0, 1)));
    if (rebisVis > 0.01) {
      const H = Math.max(340, -V.top * 0.86), riseY = (1 - Ease.o(Math.min(1, (f - 124) / 18))) * H * 0.55;
      ctx.save();
      ctx.globalAlpha = on * rebisVis;
      ctx.translate(cx, riseY);
      ctx.lineJoin = 'round'; ctx.lineCap = 'round';

      // Sol Astrolábico flamejante girando atrás da cabeça coroada do Colosso
      const headY = -H * 0.78;
      mrcGlow(ctx, [0, headY], H * 0.42, 0.9, MRC_GOLD_RGB);
      mrcDrawAstrolabe(ctx, 0, headY, H * 0.28, -f * 0.032, MRC_GOLD_HI, MRC_CINNABAR);

      // SEIS ASAS LÍQUIDAS ESPELHADAS (3 pares: superior, médio, inferior; esquerda Prata Lunar, direita Ouro Solar!)
      const wingUnfurl = Ease.o(clamp((f - 128) / 16, 0, 1));
      for (const side of [-1, 1]) {
        const wCol = side < 0 ? '#ffffff' : MRC_GOLD;
        const wSub = side < 0 ? MRC_CHROME : '#e69b28';
        for (let tier = 0; tier < 3; tier++) {
          ctx.save();
          ctx.translate(side * H * 0.09, -H * (0.68 - tier * 0.11));
          ctx.scale(side * wingUnfurl, wingUnfurl);
          ctx.rotate(-0.42 + tier * 0.36 + Math.sin(f * 0.09 + tier) * 0.05);
          const wL = H * (0.62 - tier * 0.08), wW = H * 0.09;
          mrcFill(ctx, [[0, -wW * 0.4], [wL * 0.58, -wW], [wL, -4], [wL * 0.72, wW * 0.65], [0, wW * 0.4]], wCol, MRC_INK, 3.4);
          mrcFill(ctx, [[wL * 0.16, 0], [wL * 0.82, -2], [wL * 0.58, wW * 0.52], [wL * 0.1, wW * 0.3]], wSub, MRC_INK, 2.0);
          ctx.restore();
        }
      }

      // Tronco Real Bipartido do REBIS: metade esquerda Prata Lunar, metade direita Ouro Solar!
      mrcFill(ctx, [[0, 0], [-H * 0.22, 0], [-H * 0.16, -H * 0.44], [-H * 0.21, -H * 0.68], [0, -H * 0.71]], MRC_CHROME_HI, MRC_INK, 3.8);
      mrcFill(ctx, [[0, 0], [H * 0.22, 0], [H * 0.16, -H * 0.44], [H * 0.21, -H * 0.68], [0, -H * 0.71]], MRC_GOLD, MRC_INK, 3.8);

      // Braços colossais erguidos despejando Enxofre, Mercúrio e Sal para o centro da Retorta!
      for (const [side, col, streamCol] of [[-1, MRC_CHROME_HI, MRC_SALT], [1, MRC_GOLD, MRC_SULFUR]]) {
        const arm = [
          [side * H * 0.18, -H * 0.66], [side * H * 0.34, -H * 0.56],
          [side * H * 0.26, -H * 0.40], [side * H * 0.18, -H * 0.42], [side * H * 0.25, -H * 0.54], [side * H * 0.14, -H * 0.60],
        ];
        mrcFill(ctx, arm, col, MRC_INK, 3.4);
        if (f >= 142 && f <= 208) {
          const hand = [side * H * 0.22, -H * 0.41], target = [0, -225];
          const flow = catmullPts([hand, [lerp(hand[0], 0, 0.5), hand[1] + 35 * Math.sin(f * 0.25 + side)], target], 3);
          ctx.strokeStyle = MRC_INK; ctx.lineWidth = 10; poly(ctx, flow); ctx.stroke();
          ctx.strokeStyle = streamCol; ctx.lineWidth = 5.5; poly(ctx, flow); ctx.stroke();
        }
      }

      // Cabeça Bipartida Prata/Ouro + Coroa Alquímica de 7 Pontas + Terceiro Olho de Cinábrio
      const hr = H * 0.085;
      ctx.save();
      ctx.beginPath(); ctx.arc(0, headY, hr, Math.PI / 2, Math.PI * 1.5); ctx.closePath();
      ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.strokeStyle = MRC_INK; ctx.lineWidth = 3.4; ctx.stroke();
      ctx.beginPath(); ctx.arc(0, headY, hr, -Math.PI / 2, Math.PI / 2); ctx.closePath();
      ctx.fillStyle = MRC_GOLD; ctx.fill(); ctx.stroke();
      // Coroa de 7 pontas
      const cr = [[-hr * 1.05, headY - hr * 0.55]];
      for (let i = 0; i < 7; i++) {
        const u = i / 6, xk = lerp(-hr, hr, u), pk = headY - hr * (1.28 + (i === 3 ? 0.55 : (i % 2 ? 0.18 : 0.35)));
        cr.push([xk - hr * 0.12, headY - hr * 0.72], [xk, pk], [xk + hr * 0.12, headY - hr * 0.72]);
      }
      cr.push([hr * 1.05, headY - hr * 0.55]);
      mrcFill(ctx, cr, MRC_GOLD_HI, MRC_INK, 3.0);
      ctx.fillStyle = MRC_CINNABAR; circle(ctx, 0, headY - hr * 0.12, hr * 0.24); ctx.fill();
      ctx.strokeStyle = MRC_INK; ctx.lineWidth = 2.0; ctx.stroke();
      ctx.restore();

      ctx.restore();
    }

    if (boom > 0.01) {
      ctx.globalAlpha = boom * 0.55;
      ctx.fillStyle = '#fff5cf';
      ctx.fillRect(V.x0, V.top, V.x1 - V.x0, V.bot - V.top);
    }
    ctx.restore();
  },
};

// ==================== FRENTE: RETORTA DE CRISTAL (ATO 1), FUSÃO E PEDRA FILOSOFAL + SUPERNOVA (ATO 3) ====================
FXD.mrcXFront = {
  layer: 'front', life: 7.5,
  step(e) { if (typeof G !== 'undefined' && G && !mrcCineOn(G.M)) e.life = 0; },
  draw(ctx, e, age, env) {
    const M = env.M;
    if (!mrcCineOn(M)) { e.life = age; return; }
    const f = mrcCineF(env), D = M.fighters[1 - M.cine.a];
    const cx = e.cx !== undefined ? e.cx : D.x, vy = D.y - 100;

    // 1. RETORTA / ALAMBIQUE DE CRISTAL GIGANTE SUSPENSO prendendo o rival (f 28..214)
    const retA = clamp((f - 26) / 12, 0, 1) * (1 - Ease.i2(clamp((f - 204) / 18, 0, 1)));
    if (retA > 0.01) {
      const shrink = 1 - Ease.i2(clamp((f - 202) / 18, 0, 1)) * 0.75;
      const rx = 68 * shrink, ry = 96 * shrink;
      ctx.save();
      ctx.globalAlpha = retA;
      ctx.translate(cx, vy);
      ctx.lineJoin = 'round';

      // líquido alquímico fervendo dentro da retorta na Citrinitas (f >= 138)
      const boil = clamp((f - 138) / 16, 0, 1);
      if (boil > 0.01) {
        mrcGlow(ctx, [0, 0], rx * 2.3, boil * 0.85, MRC_GOLD_RGB);
        ctx.fillStyle = 'rgba(255,205,64,0.42)';
        ctx.beginPath(); ctx.ellipse(0, 10, rx * 0.92, ry * 0.86, 0, 0, TAU); ctx.fill();
        // 3 núcleos girando (Enxofre, Mercúrio e Sal fundindo-se!)
        for (const [i, col] of [[0, MRC_SULFUR], [1, '#ffffff'], [2, MRC_SALT]]) {
          const a = f * 0.22 + i * TAU / 3, ox = Math.cos(a) * rx * 0.55 * (1 - boil * 0.35), oy = Math.sin(a) * ry * 0.35;
          ctx.fillStyle = col; circle(ctx, ox, oy, 11); ctx.fill();
          ctx.strokeStyle = MRC_INK; ctx.lineWidth = 2.2; ctx.stroke();
        }
      }

      // redoma de cristal + pescoço curvo de cisne no topo + anéis de bronze
      ctx.fillStyle = f >= 88 && f < 138 ? 'rgba(235,248,255,0.28)' : 'rgba(200,235,255,0.20)';
      ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, TAU); ctx.fill();
      ctx.strokeStyle = MRC_INK; ctx.lineWidth = 5.0; ctx.stroke();
      ctx.strokeStyle = '#dcf2ff'; ctx.lineWidth = 2.4; ctx.stroke();
      // pescoço de alambique curvo no topo
      const neck = [[-18, -ry + 4], [-14, -ry - 48], [34, -ry - 62], [68, -ry - 28], [56, -ry - 18], [26, -ry - 44], [12, -ry - 34], [18, -ry + 4]];
      mrcFill(ctx, neck, 'rgba(220,242,255,0.65)', MRC_INK, 3.2);
      // cintas equatoriais de bronze
      mrcFill(ctx, [[-rx - 6, -ry * 0.55], [rx + 6, -ry * 0.55], [rx + 6, -ry * 0.45], [-rx - 6, -ry * 0.45]], MRC_BRONZE, MRC_INK, 2.4);
      mrcFill(ctx, [[-rx - 6, ry * 0.52], [rx + 6, ry * 0.52], [rx + 6, ry * 0.62], [-rx - 6, ry * 0.62]], MRC_BRONZE, MRC_INK, 2.4);
      // reflexo especular de vidro
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3.2;
      ctx.beginPath(); ctx.ellipse(0, 0, rx * 0.84, ry * 0.84, 0, Math.PI * 1.08, Math.PI * 1.46); ctx.stroke();
      ctx.restore();
    }

    // 2. ATO 1A — NIGREDO (f 40..88): 6 Corvos/Espinhos de Mercúrio Negro cravando na Retorta!
    const nig = clamp((f - 38) / 10, 0, 1) * (1 - clamp((f - 84) / 10, 0, 1));
    if (nig > 0.01) {
      ctx.save(); ctx.globalAlpha = nig;
      const lock = Ease.o(clamp((f - 44) / 10, 0, 1));
      for (let i = 0; i < 6; i++) {
        const a = i * TAU / 6 - 0.35, d = lerp(220, 62, lock);
        const rx = cx + Math.cos(a) * d, ry = vy + Math.sin(a) * d * 0.85;
        ctx.save();
        ctx.translate(rx, ry);
        ctx.rotate(a + Math.PI);
        // silhueta estilizada de Corvo-Espinho de Azougue Negro com bico perfurante e olho rubro!
        const raven = [[-42, -26], [-12, -16], [34, 0], [-12, 16], [-42, 26], [-24, 4], [-52, 0], [-24, -4]];
        mrcFill(ctx, raven, '#1c212e', MRC_INK, 2.8);
        ctx.strokeStyle = MRC_CHROME; ctx.lineWidth = 1.6;
        poly(ctx, [[-36, -20], [28, 0], [-36, 20]]); ctx.stroke();
        ctx.fillStyle = MRC_CINNABAR; circle(ctx, 4, -4, 3.6); ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    }

    // 3. ATO 1B — ALBEDO (f 88..128): 7 Agulhas Lunares Brancas convergindo em estrela!
    const alb = clamp((f - 88) / 7, 0, 1) * (1 - clamp((f - 122) / 10, 0, 1));
    if (alb > 0.01) {
      ctx.save(); ctx.globalAlpha = alb;
      const pierce = Ease.o(clamp((f - 92) / 8, 0, 1));
      for (let i = 0; i < 7; i++) {
        const a = -Math.PI / 2 + i * TAU / 7;
        const rOut = lerp(310, 195, pierce), rIn = lerp(145, 8, pierce);
        const ux = Math.cos(a), uy = Math.sin(a), nx = -uy, ny = ux;
        const base = [cx + ux * rOut, vy + uy * rOut], tip = [cx + ux * rIn, vy + uy * rIn];
        mrcFill(ctx, [[base[0] + nx * 13, base[1] + ny * 13], tip, [base[0] - nx * 13, base[1] - ny * 13]], '#ffffff', MRC_INK, 2.8);
        ctx.strokeStyle = MRC_SALT; ctx.lineWidth = 2.4; poly(ctx, [base, tip]); ctx.stroke();
      }
      ctx.restore();
    }

    // 4. ATO 3 — RUBEDO (f 200..240): Colapso no Cristal Octaedro Carmesim-Dourado da PEDRA FILOSOFAL!
    const stn = clamp((f - 200) / 10, 0, 1) * (1 - clamp((f - 239) / 5, 0, 1));
    if (stn > 0.01) {
      const drop = clamp((f - 224) / 12, 0, 1), sy = lerp(vy - 95, vy, Ease.i2(drop));
      const R = 52 * Ease.o(stn) * (1 + Math.sin(f * 0.9) * 0.05);
      ctx.save(); ctx.globalAlpha = stn;
      mrcGlow(ctx, [cx, sy], 190, 1, MRC_CINN_RGB);
      // raios convergentes de colapso
      for (let i = 0; i < 8; i++) {
        const a = i * TAU / 8 + f * 0.08, r1 = lerp(220, 48, clamp((f - 202) / 28, 0, 1));
        ctx.strokeStyle = i % 2 ? MRC_GOLD : '#ff5940'; ctx.lineWidth = 2.8;
        poly(ctx, [[cx + Math.cos(a) * 24, sy + Math.sin(a) * 24], [cx + Math.cos(a) * r1, sy + Math.sin(a) * r1]]);
        ctx.stroke();
      }
      // octaedro facetado carmesim-ouro com arestas de nanquim e ouro puro
      const top = [cx, sy - R * 1.32], bot = [cx, sy + R * 1.32], L = [cx - R * 0.92, sy], Rr = [cx + R * 0.92, sy], mid = [cx + R * 0.14, sy - R * 0.08];
      mrcFill(ctx, [top, L, mid], '#ff6e54', MRC_INK, 3.0);
      mrcFill(ctx, [top, mid, Rr], MRC_CINNABAR, MRC_INK, 3.0);
      mrcFill(ctx, [L, bot, mid], '#9c1b18', MRC_INK, 3.0);
      mrcFill(ctx, [mid, bot, Rr], '#6e1014', MRC_INK, 3.0);
      ctx.strokeStyle = MRC_GOLD_HI; ctx.lineWidth = 2.6;
      poly(ctx, [top, Rr, bot, L, top]); ctx.stroke();
      ctx.fillStyle = '#fff9d6'; circle(ctx, mid[0], mid[1], 8.5); ctx.fill();
      ctx.restore();
    }

    // 5. SUPERNOVA GEOMÉTRICA DO RUBEDO (f >= 236)
    const nova = clamp((f - 235.5) / 28, 0, 1);
    if (nova > 0.005 && nova < 1) {
      const k = Ease.o(nova), R = lerp(40, 560, k);
      ctx.save();
      ctx.globalAlpha = 1 - nova * nova;
      mrcDrawAstrolabe(ctx, cx, -95, R, nova * 2.2, MRC_GOLD_HI, '#ff4d38');
      for (let i = 0; i < 16; i++) {
        const a = i * TAU / 16, r0 = R * 0.25, r1 = R * (i % 2 ? 1.18 : 0.88);
        const ux = Math.cos(a), uy = Math.sin(a), nx = -uy, ny = ux;
        mrcFill(ctx, [
          [cx + ux * r0 + nx * 10 * (1 - nova), -95 + uy * r0 + ny * 10 * (1 - nova)],
          [cx + ux * r1, -95 + uy * r1],
          [cx + ux * r0 - nx * 10 * (1 - nova), -95 + uy * r0 - ny * 10 * (1 - nova)],
        ], i % 2 ? MRC_GOLD : MRC_CINNABAR, MRC_INK, 2.2);
      }
      ctx.restore();
    }
  },
};

function mrcXHit(x, y, dir, dmg) {
  mrcHitCore(x, y, dir, dmg, 2.5, 2, MRC_GOLD_RGB);
  Effects.spawn('mrcSpikes', { p: [x, -10], r: 270, n: 18, dir: -90, spread: 176, fill: MRC_GOLD, w: 12 });
  Effects.spawn('mrcSigil', { p: [x, -6], r0: 34, r1: 390, flat: 0.25, color: MRC_GOLD, life: 0.9 });
  mrcBeads(x, -26, 32, { fill: MRC_GOLD, speed: 880, spread: 155, size: 5.6, life: 1.08 });
  if (mrcK4()) {
    Kairos.wave(x, -40, { amp: 48, r: 660, life: 0.52 });
    Kairos.debris('mrcBead', x, -60, 14, { speed: 900, size: 10.5, spread: 165, dir: -90, color: 0xffd24c, z: 60, vz: 260, life: 1.5 });
  }
  Decals.crack(x, 96, 9, 3);
  Camera.shake(20, 0.48);
}

Object.assign(FXP.hitTypes, { mrcXHit: (x, y, dir, big, dmg) => mrcXHit(x, y, dir, dmg) });

Object.assign(FXP.moves, {
  mrcXCall(F, view) {
    const c = mrcChestPos(F, view);
    Effects.spawn('mrcSigil', { p: c, r0: 145, r1: 14, color: MRC_GOLD, life: 0.34 });
    mrcGlint(c[0], c[1], 14, MRC_GOLD_ARR);
    if (view && view.extra) { view.extra.pulse = 1; view.extra.orbs.kick(c[0], c[1], 540); }
  },
});

Object.assign(FXP.events, {
  mrcXSetup(e) {
    Effects.spawn('mrcXSky', { life: 7.5, cx: e.cx });
    Effects.spawn('mrcXFront', { life: 7.5, cx: e.cx });
  },
  mrcXBonusDmg(e) {
    mrcGlint(e.px, e.py, 10, MRC_GOLD_ARR);
    mrcTag(e.px, e.py - 60, `OBRA +${e.dmg}`, MRC_GOLD, 24);
  },
});

Object.assign(Supreme.extra, {
  mrcXCircle() {
    if (typeof Music !== 'undefined') Music.duck(0.28, 0.8);
    Sound.sfx('mrcXCircle', 1);
    if (mrcK4()) Kairos.grade({ sat: 0.94, tint: [0.92, 0.98, 1.14], contrast: 1.12 }, 4.6, 0.75);
  },
  mrcXRetortLock(e, G, A, D) {
    Sound.sfx('mrcBrew', 0.95, { pitch: 0.82 });
    if (mrcK4()) Kairos.shot({ dur: 0.6, zoom: [[0, 0], [0.25, 0.08], [0.6, 0]], dutch: [[0, 0], [0.25, -2.2], [0.6, 0]] }, { dir: A.face });
    void G; void D;
  },
  mrcXNigredo(e, G, A, D) {
    mrcTag(D.x, D.y - 255, 'ATO I · NIGREDO', MRC_CHROME, 25);
    Effects.spawn('mrcSpikes', { p: [D.x, -8], r: 165, n: 9, dir: -90, spread: 90, fill: MRC_SHADE });
    if (mrcK4()) Kairos.shot('slam', { dir: A.face });
    Sound.sfx('mrcHeavy', 0.9, { pitch: 0.8 });
    void G;
  },
  mrcXAlbedo(e, G, A, D) {
    mrcTag(D.x, D.y - 265, 'ALBEDO · PURIFICAÇÃO', '#ffffff', 26);
    ScreenFX.doFlash(0.38, '235,248,255');
    if (mrcK4()) {
      Kairos.bloom(0.6, 0.8);
      Kairos.shot({ dur: 0.45, zoom: [[0, 0], [0.08, 0.14], [0.45, 0]], dutch: [[0, 0], [0.08, 3.2], [0.45, 0]] }, { dir: -A.face });
    }
    Sound.sfx('mrcWhip', 1, { pitch: 1.2 });
    void G;
  },
  mrcXRebisRise(e, G, A, D) {
    mrcTag(D.x, D.y - 285, 'ATO II · COLOSSO REBIS', MRC_GOLD_HI, 28);
    ScreenFX.doFlash(0.28, '255,225,140');
    if (mrcK4()) {
      Kairos.shot({ dur: 1.35, zoom: [[0, 0], [0.65, -0.07], [1.35, 0]], panY: [[0, 0], [0.7, -55], [1.35, 0]], dutch: [[0, 0], [0.65, -1.8], [1.35, 0]] }, { dir: A.face });
      Kairos.grade({ sat: 1.15, tint: [1.1, 1.02, 0.88], contrast: 1.14 }, 2.4, 0.7);
    }
    Sound.sfx('mrcXRebis', 1);
    Camera.shake(8, 0.35);
    void G;
  },
  mrcXCitrinitas(e, G, A, D) {
    mrcTag(D.x, D.y - 270, 'CITRINITAS · FUSÃO SOLAR', MRC_GOLD, 26);
    mrcGlint(D.x, D.y - 110, 18, MRC_GOLD_ARR);
    if (mrcK4()) Kairos.light(D.x, D.y - 110, [255, 210, 76], 480, 1.3, 0.85);
    Sound.sfx('mrcXBoil', 1);
    void G; void A;
  },
  mrcXStone(e, G, A, D) {
    mrcTag(D.x, D.y - 295, 'ATO III · PEDRA FILOSOFAL', '#ff5238', 29);
    if (mrcK4()) { Kairos.ramp(0.36, 0.3); Kairos.blur(D.x, D.y - 110, 0.48, 0.35); }
    Sound.sfx('mrcRubedo', 1);
    void G; void A;
  },
  mrcXRubedo(e, G, A) {
    ScreenFX.doFlash(0.55, '255,215,105');
    if (mrcK4()) {
      // 3 quadros de impactFrame carmesim / ouro / nanquim!
      Kairos.impactFrame(3, { ink: [22, 10, 14], paper: [255, 214, 92] });
      Kairos.shot('final', { dir: A.face });
      Kairos.bloom(0.9, 0.6);
    }
    void e; void G;
  },
  mrcXSettle(e, G, A) {
    if (typeof Music !== 'undefined') Music.duck(1, 1.2);
    if (mrcK4()) Kairos.grade({ sat: 1, tint: [1, 1, 1], contrast: 1 }, 1, 0.8);
    mrcGlint(A.x, A.y - 120, 14, MRC_GOLD_ARR);
    Sound.sfx('mrcBrew', 0.7);
    void e; void G;
  },
});
