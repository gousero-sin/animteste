// The Ember Crucible — supremo em 3 atos de Pirra: BIGORNA PRIMORDIAL (CINE.pirAnvil).
//  - Tela cheia (pirCineView via ctx.getTransform()): Catedral Subterrânea da Grande Forja com arcos góticos de basalto,
//    cascatas de ferro derretido, engrenagens giratórias e correntes monumentais.
//  - Ato 1 (f 0..38): Correntes e tenazes monumentais prendem o rival sobre a Bigorna Primordial; câmera fecha com Kairos.shot.
//  - Ato 2 (f 34..148): O Colosso Ferreiro Primordial (silhueta opaca debruada a ouro e brasa) ergue-se do fogo e bate um
//    malho do tamanho da tela em sincronia exata com as 3 marteladas de Pirra (Rubro → Ouro → Branco, com Dutch angles!).
//  - Ato 3 (f 150..260): Comportas laterais despejam vapor ciano; Pirra salta diante da Lua de Vapor empunhando a Grande Espada
//    Temperada de 400u, dispara impactFrame preto-e-ciano de 3 quadros e parte a Bigorna Primordial e a tela ao meio!
'use strict';

const pirCineOn = M => M && M.cine && M.cine.id === 'pirAnvil';
const pirCineF = env => env.M.cine.f + (env.alpha || 0);

function pirCineView(ctx) {
  const T = ctx.getTransform(), W = ctx.canvas.width, H = ctx.canvas.height;
  return {
    top: Math.min(-320, (H * 0.09 - T.f) / T.d),
    bot: Math.max(40, (H - T.f) / T.d + 80),
    x: u => (u * W - T.e) / T.a,
    x0: -T.e / T.a - 340,
    x1: (W - T.e) / T.a + 340,
  };
}

// Engrenagem pesada de ferro girando na Catedral da Forja
function pirDrawGear(ctx, x, y, R, teeth, ang, fill, rim) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang);
  const pts = [];
  for (let i = 0; i < teeth; i++) {
    const a0 = i / teeth * TAU, da = TAU / teeth;
    pts.push(
      [Math.cos(a0) * R * 0.84, Math.sin(a0) * R * 0.84],
      [Math.cos(a0 + da * 0.18) * R, Math.sin(a0 + da * 0.18) * R],
      [Math.cos(a0 + da * 0.52) * R, Math.sin(a0 + da * 0.52) * R],
      [Math.cos(a0 + da * 0.7) * R * 0.84, Math.sin(a0 + da * 0.7) * R * 0.84],
    );
  }
  pirFill(ctx, pts, fill, rim, 2.6);
  ctx.fillStyle = '#0d0b10';
  circle(ctx, 0, 0, R * 0.36);
  ctx.fill();
  ctx.strokeStyle = rim;
  ctx.lineWidth = 2.4;
  circle(ctx, 0, 0, R * 0.36);
  ctx.stroke();
  ctx.restore();
}

// Metade esquerda/direita da Bigorna Primordial (parte ao meio no Ato 3!)
function pirDrawHalfAnvil(ctx, x, y, side, fDir, runeCol, crackOpen) {
  ctx.save();
  ctx.translate(x + side * crackOpen * 34, y);
  ctx.rotate(side * crackOpen * 0.16);
  if (side < 0) {
    pirFill(ctx, [
      [-145, 2], [0, 2], [0, -82], [-122, -82], [-168 * (fDir < 0 ? 1.15 : 0.85), -70],
      [-118, -52], [-94, -28], [-126, -12],
    ], '#1c1922', PIR_INK, 3.6);
    ctx.strokeStyle = runeCol;
    ctx.lineWidth = 3.6;
    poly(ctx, [[-104, -66], [-18, -66], [-18, -24], [-80, -24]]);
    ctx.stroke();
  } else {
    pirFill(ctx, [
      [0, 2], [145, 2], [126, -12], [94, -28], [122, -54],
      [188 * (fDir > 0 ? 1.12 : 0.88), -68], [128, -82], [0, -82],
    ], '#24202c', PIR_INK, 3.6);
    ctx.strokeStyle = runeCol;
    ctx.lineWidth = 3.6;
    poly(ctx, [[18, -66], [116, -66], [76, -24], [18, -24]]);
    ctx.stroke();
  }
  ctx.strokeStyle = PIR_IRON_HI;
  ctx.lineWidth = 2.6;
  poly(ctx, [[side < 0 ? -120 : 0, -80], [side < 0 ? 0 : 124, -80]]);
  ctx.stroke();
  ctx.restore();
}

// Ato 2: Colosso Ferreiro Primordial (silhueta opaca gigante debruada a ouro, brasa e tinta!)
function pirDrawColossus(ctx, x, H, fDir, up, strike, stageCol, rimGold, fade) {
  const y = (1 - up) * H * 0.85;
  ctx.save();
  ctx.globalAlpha = fade;
  ctx.translate(x, y);
  ctx.scale(fDir, 1);

  // Halo de fornalha atrás dos ombros do Colosso
  pirGlow(ctx, 0, -H * 0.62, H * 0.48, stageCol.rgb, 0.42 * fade);

  ctx.save();
  ctx.scale(H, H);
  ctx.lineJoin = 'round';
  const bodyGrad = ctx.createLinearGradient(0, -1, 0, 0);
  bodyGrad.addColorStop(0, '#1e1318');
  bodyGrad.addColorStop(1, '#09070c');

  // Tronco colossal, ombreiras de bigorna e avental de placas de ferro
  ctx.fillStyle = bodyGrad;
  ctx.strokeStyle = rimGold;
  ctx.lineWidth = 4.6 / H;
  ctx.beginPath();
  ctx.moveTo(-0.18, 0);
  ctx.lineTo(-0.15, -0.28);
  ctx.lineTo(-0.28, -0.52);
  ctx.lineTo(-0.24, -0.66);
  ctx.lineTo(-0.09, -0.69);
  ctx.lineTo(0.09, -0.69);
  ctx.lineTo(0.26, -0.65);
  ctx.lineTo(0.3, -0.5);
  ctx.lineTo(0.16, -0.28);
  ctx.lineTo(0.19, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Elmo chifrudo de Mestre da Forja Primordial
  ctx.beginPath();
  ctx.moveTo(-0.08, -0.69);
  ctx.lineTo(-0.11, -0.83);
  ctx.lineTo(-0.2, -0.95);
  ctx.lineTo(-0.06, -0.88);
  ctx.lineTo(0.06, -0.88);
  ctx.lineTo(0.2, -0.95);
  ctx.lineTo(0.11, -0.83);
  ctx.lineTo(0.08, -0.69);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Fivela/Brasão 鍛 e cintas de ouro no peitoral do Colosso
  ctx.strokeStyle = stageCol.hex;
  ctx.lineWidth = 3.5 / H;
  ctx.beginPath();
  ctx.moveTo(-0.19, -0.56); ctx.lineTo(0, -0.44); ctx.lineTo(0.2, -0.56);
  ctx.moveTo(-0.13, -0.34); ctx.lineTo(0.14, -0.34);
  ctx.stroke();

  // Fenda acesa do visor do elmo
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(-0.06, -0.79); ctx.lineTo(0.08, -0.78); ctx.lineTo(0.06, -0.755); ctx.lineTo(-0.05, -0.765);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Braço colossal + Malho do tamanho da tela sincronizado com as 3 marteladas!
  const armAng = lerp(-2.12, 0.24, Ease.i2(strike));
  ctx.save();
  ctx.translate(H * 0.18, -H * 0.56);
  ctx.rotate(armAng);
  const armL = H * 0.34, armW = H * 0.045;
  pirFill(ctx, [
    [0, -armW], [armL, -armW * 0.72], [armL, armW * 0.72], [0, armW],
  ], '#1a1116', rimGold, 4.2);
  // Manopla enfaixada de ouro
  pirFill(ctx, [
    [armL * 0.62, -armW * 0.86], [armL * 0.92, -armW * 0.78], [armL * 0.92, armW * 0.78], [armL * 0.62, armW * 0.86],
  ], stageCol.hex, PIR_INK, 3.0);

  // Malho Primordial do Colosso
  ctx.translate(armL, 0);
  const hLen = H * 0.42;
  pirFill(ctx, [[-H * 0.018, -H * 0.08], [H * 0.018, -H * 0.08], [H * 0.016, hLen], [-H * 0.016, hLen]], '#3b2114', rimGold, 3.6);
  pirFill(ctx, [
    [-H * 0.12, hLen * 0.76], [H * 0.13, hLen * 0.76], [H * 0.16, hLen * 0.88],
    [H * 0.12, hLen * 1.02], [-H * 0.12, hLen * 1.02], [-H * 0.14, hLen * 0.88],
  ], '#18141f', rimGold, 4.4);
  pirFill(ctx, [
    [-H * 0.085, hLen * 0.83], [H * 0.095, hLen * 0.83], [H * 0.095, hLen * 0.95], [-H * 0.085, hLen * 0.95],
  ], stageCol.hex, PIR_INK, 2.6);
  ctx.restore();
  ctx.restore();
}

// ==================== CATEDRAL SUBTERRÂNEA EM TELA CHEIA + COLOSSO + COMPORTAS ====================
FXD.pirXCathedral = {
  layer: 'back', life: 7,
  draw(ctx, e, age, env) {
    const M = env.M;
    if (!pirCineOn(M)) { e.life = age; return; }
    const f = pirCineF(env);
    const on = clamp(f / 8, 0, 1) * (1 - clamp((f - 232) / 24, 0, 1));
    if (on < 0.01) return;

    const V = pirCineView(ctx), top = V.top, x0 = V.x0, x1 = V.x1, w = x1 - x0;
    const cx = e.cx !== undefined ? e.cx : M.fighters[1 - M.cine.a].x;
    const side = e.side || 1;
    const act3 = clamp((f - 150) / 10, 0, 1);

    // Estágio cromático: Ato 1/2 Rubro → Ouro → Branco; Ato 3 Ciano Temperado
    let stageHex = PIR_RUBY, stageRGB = PIR_RUBY_RGB;
    if (f >= 150) { stageHex = PIR_CYAN; stageRGB = PIR_CYAN_RGB; }
    else if (f >= 122) { stageHex = PIR_WHITE; stageRGB = PIR_WHITE_RGB; }
    else if (f >= 86) { stageHex = '#ffb638'; stageRGB = PIR_EMBER_RGB; }
    else if (f >= 50) { stageHex = PIR_RUBY; stageRGB = PIR_RUBY_RGB; }

    ctx.save();
    ctx.globalAlpha = on;

    // 1) FUNDO OPACO EM TELA CHEIA: abóbada da Catedral Subterrânea da Grande Forja
    const sky = ctx.createLinearGradient(0, top, 0, 20);
    sky.addColorStop(0, mixHex('#0d080c', '#07111a', act3));
    sky.addColorStop(0.55, mixHex('#2b1110', '#0f2d3d', act3));
    sky.addColorStop(1, mixHex('#6e2314', '#1b5f78', act3));
    ctx.fillStyle = sky;
    ctx.fillRect(x0, top * 2.2, w, -top * 2.2 + V.bot);

    // Engrenagens colossais girando atrás das arcadas
    const rimCol = act3 > 0.5 ? '#5899b0' : '#7a4528';
    pirDrawGear(ctx, V.x(0.24), top * 0.56, -top * 0.24, 12, env.time * 0.55, mixHex('#1a0e10', '#0c1d28', act3), rimCol);
    pirDrawGear(ctx, V.x(0.76), top * 0.52, -top * 0.28, 14, -env.time * 0.45, mixHex('#1a0e10', '#0c1d28', act3), rimCol);

    // Cascatas de ferro derretido (viram cataratas incandescentes/ciano no Ato 3)
    for (const u of [0.16, 0.84]) {
      const lx = V.x(u), lw = Math.max(24, w * 0.022);
      const lg = ctx.createLinearGradient(lx - lw, 0, lx + lw, 0);
      const cEdge = act3 > 0.5 ? PIR_CYAN : PIR_EMBER, cMid = act3 > 0.5 ? '#ecfeff' : PIR_WHITE;
      lg.addColorStop(0, cEdge); lg.addColorStop(0.5, cMid); lg.addColorStop(1, cEdge);
      pirFill(ctx, [[lx - lw, top * 0.85], [lx + lw, top * 0.85], [lx + lw * 1.25, 4], [lx - lw * 1.25, 4]], lg, PIR_INK, 3.0);
    }

    // Pilares e Arcos Góticos de Basalto da Catedral
    const archFill = mixHex('#161016', '#0d1822', act3);
    for (const u of [0.08, 0.29, 0.5, 0.71, 0.92]) {
      const px = V.x(u), pw = Math.max(22, w * 0.018);
      pirFill(ctx, [[px - pw, 4], [px + pw, 4], [px + pw * 0.82, top * 1.05], [px - pw * 0.82, top * 1.05]], archFill, PIR_INK, 3.2);
    }
    // Correntes penduradas da abóbada
    for (const u of [0.2, 0.39, 0.61, 0.8]) {
      const hx = V.x(u), sway = Math.sin(env.time * 2.2 + u * 9) * 10;
      pirDrawChain(ctx, hx, top * 1.05, hx + sway, top * 0.34, 6.5);
    }

    // 2) ATO 2: O COLOSSO FERREIRO PRIMORDIAL (f 32..162)
    if (f >= 32 && f <= 164) {
      const colUp = Ease.o(clamp((f - 32) / 14, 0, 1));
      const colOut = 1 - clamp((f - 148) / 14, 0, 1);
      // Calcula a batida exata sincronizada com [54, 90, 126]
      let strike = 0;
      for (const sf of [54, 90, 126]) {
        if (f >= sf - 14 && f <= sf + 14) {
          strike = Math.max(strike, f <= sf ? clamp((f - (sf - 14)) / 14, 0, 1) : clamp(1 - (f - sf) / 14, 0, 1));
        }
      }
      const rimGold = f >= 122 ? '#ffffff' : '#f4cf7a';
      pirDrawColossus(ctx, cx - side * 44, -top * 0.95, side, colUp, strike, { hex: stageHex, rgb: stageRGB }, rimGold, on * colOut);
    }

    // 3) ATO 3: LUA DE VAPOR CIANO + COMPORTAS LATERAIS DESPEJANDO VAPOR DE TÊMPERA!
    if (f >= 150) {
      const moonK = Ease.o(clamp((f - 150) / 16, 0, 1));
      const my = top * 0.56, mr = Math.min(185, -top * 0.34) * moonK;
      pirGlow(ctx, cx, my, mr * 2.1, PIR_CYAN_RGB, 0.65 * on);
      ctx.fillStyle = PIR_INK; circle(ctx, cx, my, mr + 4); ctx.fill();
      ctx.fillStyle = '#d9fbff'; circle(ctx, cx, my, mr); ctx.fill();
      ctx.strokeStyle = PIR_CYAN; ctx.lineWidth = 3.5;
      circle(ctx, cx, my, mr * 0.78); ctx.stroke();
      // Glifo 鍛 gravado na Lua de Vapor
      ctx.font = `700 ${Math.round(mr * 0.95)}px serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = 'rgba(27,95,120,0.34)';
      ctx.fillText('鍛', cx, my + 4);
      ctx.textBaseline = 'alphabetic';

      // Comportas laterais de ferro nas bordas da tela despejando jatos de vapor ciano (f 150..202)
      if (f <= 204) {
        const sk = clamp((f - 150) / 7, 0, 1) * (1 - clamp((f - 190) / 14, 0, 1));
        for (const sgnX of [-1, 1]) {
          const gx = V.x(sgnX < 0 ? 0.05 : 0.95), gy = -95;
          pirInkFill(ctx, [[gx - 24, gy - 52], [gx + 24, gy - 52], [gx + 24, gy + 52], [gx - 24, gy + 52]], '#252a34', 3.4);
          const jetEnd = lerp(gx, cx + sgnX * 30, sk);
          pirInkFill(ctx, [
            [gx, gy - 22], [jetEnd, -125], [jetEnd, -24], [gx, gy + 22],
          ], 'rgba(205,250,255,0.82)', 2.8);
        }
      }
    }

    // Chão de lajes de basalto da Catedral
    pirFill(ctx, [[x0, 0], [x1, 0], [x1, V.bot], [x0, V.bot]], '#121016', PIR_INK, 3.0);

    // 4) BIGORNA PRIMORDIAL (emerge no Ato 1, recebe as 3 marteladas no Ato 2 e parte ao meio no Ato 3!)
    const rise = Ease.o(clamp((f - 3) / 13, 0, 1));
    const ay = (1 - rise) * 92;
    const split = Ease.o(clamp((f - PIR_X_FINAL) / 18, 0, 1));
    pirGlow(ctx, cx, -55 + ay, 220, stageRGB, 0.55 * on);
    pirDrawHalfAnvil(ctx, cx, ay, -1, side, stageHex, split);
    pirDrawHalfAnvil(ctx, cx, ay, 1, side, stageHex, split);

    // ATO 1: Correntes Monumentais prendendo o rival sobre a Bigorna (f 8..150)
    if (f >= 8 && f < PIR_X_FINAL) {
      const lock = Ease.o(clamp((f - 8) / 10, 0, 1));
      const tx = cx, ty = -58 + ay;
      pirDrawChain(ctx, cx - 220, 4, lerp(cx - 220, tx - 18, lock), lerp(4, ty, lock), 7.5);
      pirDrawChain(ctx, cx + 220, 4, lerp(cx + 220, tx + 18, lock), lerp(4, ty, lock), 7.5);
    }
    ctx.restore();
  },
};

// ==================== CAMADA FRONTAL: TENAZES DO ATO 1 + GRANDE ESPADA TEMPERADA DE 400u + FENDA DE TELA ====================
FXD.pirXFront = {
  layer: 'front', life: 7,
  draw(ctx, e, age, env) {
    const M = env.M;
    if (!pirCineOn(M)) { e.life = age; return; }
    const f = pirCineF(env), cx = e.cx !== undefined ? e.cx : M.fighters[1 - M.cine.a].x;

    // Ato 1 (f 10..36): Mandíbulas de Tenaz Monumentais fechando sobre o rival na Bigorna!
    if (f >= 10 && f <= 38) {
      const clampK = Ease.o(clamp((f - 10) / 8, 0, 1));
      const fade = 1 - clamp((f - 28) / 10, 0, 1);
      const jaw = lerp(0.65, 0.06, clampK);
      ctx.save();
      ctx.globalAlpha = fade;
      ctx.translate(cx, -58);
      for (const sgnX of [-1, 1]) {
        ctx.save();
        ctx.rotate(sgnX * jaw);
        pirInkFill(ctx, [
          [sgnX * 135, 36], [sgnX * 52, 8], [sgnX * 18, -32], [sgnX * 4, -44],
          [sgnX * 26, -12], [sgnX * 68, 22], [sgnX * 130, 52],
        ], '#2b2634', 3.4);
        ctx.restore();
      }
      ctx.restore();
    }

    // Ato 3 (f 178..214): A GRANDE ESPADA TEMPERADA DE 400u descendo diante da Lua de Vapor!
    if (f >= 178 && f <= 216) {
      const u = clamp((f - 182) / (PIR_X_FINAL - 182), 0, 1);
      const fade = 1 - clamp((f - PIR_X_FINAL) / 18, 0, 1);
      const yTip = f < 182 ? lerp(-320, -260, (f - 178) / 4) : lerp(-260, 4, Ease.i2(u));
      const swordLen = 400;

      ctx.save();
      ctx.globalAlpha = fade * 0.96;
      pirGlow(ctx, cx, yTip - swordLen * 0.45, 195, PIR_CYAN_RGB, 0.72 * fade);

      // Lâmina colossal de 400u em Aço Temperado ciano cristalino com contorno #121014
      pirInkFill(ctx, [
        [cx - 34, yTip - swordLen], [cx + 34, yTip - swordLen],
        [cx + 42, yTip - 78], [cx, yTip], [cx - 42, yTip - 78],
      ], PIR_CYAN, 4.0);
      // Chanfro central branco-diamante
      pirFill(ctx, [
        [cx - 12, yTip - swordLen + 16], [cx + 12, yTip - swordLen + 16],
        [cx + 14, yTip - 68], [cx, yTip - 14], [cx - 14, yTip - 68],
      ], '#ffffff', null);
      // Guarda-mão monumental de ferro forjado e latão no topo dos 400u
      const gy = yTip - swordLen;
      pirInkFill(ctx, [
        [cx - 88, gy - 16], [cx + 88, gy - 16], [cx + 74, gy + 12], [cx - 74, gy + 12],
      ], '#262130', 3.6);
      ctx.fillStyle = PIR_BRASS_HI;
      circle(ctx, cx, gy - 2, 11);
      ctx.fill();
      ctx.restore();
    }

    // Fenda luminosa que parte a tela inteira ao meio no impacto final (f 198..224)!
    if (f >= PIR_X_FINAL && f <= 224) {
      const V = pirCineView(ctx);
      const k = (f - PIR_X_FINAL) / 26;
      const wSplit = 28 * (1 - k);
      ctx.save();
      ctx.globalAlpha = 1 - k * k;
      pirInkFill(ctx, [
        [cx - wSplit, V.top * 1.4], [cx + wSplit, V.top * 1.4],
        [cx + wSplit * 1.3, V.bot], [cx - wSplit * 1.3, V.bot],
      ], '#ecfeff', 3.0);
      ctx.strokeStyle = PIR_CYAN;
      ctx.lineWidth = 6 * (1 - k);
      poly(ctx, [[cx, V.top * 1.4], [cx, V.bot]]);
      ctx.stroke();
      ctx.restore();
    }
  },
};

function pirXFinalHit(x, y, dir, dmg) {
  pirHitCore(x, y, dir, dmg, 2.5, 2, PIR_CYAN_RGB);
  Effects.spawn('pirSteamPuff', { x, y: -36, r: 240, n: 24, life: 0.85 });
  Effects.spawn('pirAnvilRing', { x, r1: 560, w: 13, rgb: PIR_CYAN_RGB, life: 0.78 });
  pirSparks(x, -30, 34, { dir: -90, spread: 175, speed: 920, size: 5.4, rgb: PIR_WHITE_RGB });
  pirSparks(x, -30, 26, { dir: -90, spread: 175, speed: 800, size: 4.8, rgb: PIR_CYAN_RGB });
  Decals.crack(x, 110, 9, 3);
  if (pirK4()) {
    // 3 quadros de impactFrame preto-e-ciano!
    Kairos.impactFrame(3, { ink: [10, 14, 20], paper: [175, 250, 255] });
    Kairos.wave(x, -40, { amp: 46, r: 680, life: 0.52 });
    Kairos.shot('final', { dir });
    Kairos.bloom(0.85, 0.55);
    Kairos.debris('pirIngot', x, -50, 12, { speed: 900, size: 11, spread: 170, dir: -90, color: 0x6be2f5, z: 60, vz: 280, life: 1.5 });
  }
  Camera.shake(20, 0.48);
}

Object.assign(FXP.hitTypes, { pirXFinal: (x, y, dir, big, dmg) => pirXFinalHit(x, y, dir, dmg) });

Object.assign(FXP.moves, {
  pirXCall(F, view) {
    const h = view && view.S ? view.S.head : [F.x, F.y - 150];
    Effects.spawn('ring', { p: h, r0: 165, r1: 10, w: 5.5, color: PIR_EMBER_RGB, life: 0.28 });
    pirSparks(F.x + F.face * 40, F.y - 100, 16, { spread: 360, speed: 380, rgb: pirRgbOf(F) });
    if (view && view.extra) view.extra.pulse = 1;
  },
});

Object.assign(FXP.events, {
  pirXSetup(e) {
    Effects.spawn('pirXCathedral', { life: 7, cx: e.cx, side: e.side, seed: 73 });
    Effects.spawn('pirXFront', { life: 7, cx: e.cx, side: e.side });
  },
  pirXBonusDmg(e) {
    pirSparks(e.px, e.py, 12, { spread: 360, speed: 360, rgb: PIR_CYAN_RGB });
  },
});

Object.assign(Supreme.extra, {
  // Ato 1: Bigorna Primordial e correntes prendem o rival
  pirXAnvil(e, G, A, D) {
    if (typeof Music !== 'undefined') Music.duck(0.32, 0.8);
    ScreenFX.darkTarget = 0;
    ScreenFX.barsTarget = 1;
    Sound.sfx('pirXAnvil', 1);
    Sound.sfx('pirChainClank', 0.9);
    Effects.spawn('pirAnvilRing', { x: D.x, r1: 280, w: 10, rgb: PIR_EMBER_RGB, life: 0.52 });
    if (pirK4()) {
      Kairos.grade({ sat: 1.15, tint: [1.14, 0.95, 0.86], contrast: 1.12 }, 3.8, 0.78);
      Kairos.shot({ dur: 0.55, zoom: [[0, 0.08], [0.25, 0.14], [0.55, 0]], dutch: [[0, -2.2 * A.face], [0.55, 0]], panY: [[0, 22], [0.55, 0]] });
    }
    Camera.shake(11, 0.3);
  },

  // Ato 2: O Colosso Ferreiro Primordial ergue-se do horizonte de fogo!
  pirXColossusRise(e, G, A, D) {
    Sound.sfx('pirColossusHorn', 1);
    if (pirK4()) {
      Kairos.wave((A.x + D.x) / 2, -220, { amp: 24, r: 640, life: 0.55 });
      Kairos.shot({ dur: 0.65, zoom: [[0, -0.06], [0.35, -0.1], [0.65, 0]], panY: [[0, -34], [0.65, 0]] });
    }
    Camera.shake(12, 0.36);
  },

  // Ato 2: As 3 marteladas sincronizadas do Colosso + Pirra (Rubro → Ouro → Branco com Dutch angles!)
  pirXStrike(e, G, A, D) {
    const step = (e && e.o && e.o.step) || (e && e.step) || 1;
    const rgb = step === 3 ? PIR_WHITE_RGB : step === 2 ? PIR_EMBER_RGB : PIR_RUBY_RGB;
    const dutch = (step === 2 ? 3.6 : step === 3 ? -4.4 : -3.0) * A.face;
    Sound.sfx('pirXStrike', 1, { pitch: 0.92 + step * 0.1 });
    Sound.sfx('pirColossusHit', 0.65 + step * 0.12);
    pirSparks(D.x, D.y - 60, 18 + step * 5, { dir: -90, spread: 170, speed: 560 + step * 90, size: 4.4, rgb });
    Effects.spawn('pirAnvilRing', { x: D.x, r1: 210 + step * 48, w: 8.5, rgb, life: 0.4 });
    if (pirK4()) {
      Kairos.impactFrame(2, { ink: [18, 12, 14], paper: step === 3 ? [255, 250, 225] : step === 2 ? [255, 215, 140] : [255, 140, 120] });
      Kairos.shot({ dur: 0.42, zoom: [[0, 0.08 + step * 0.02], [0.42, 0]], dutch: [[0, dutch], [0.42, 0]] });
      Kairos.light(D.x, D.y - 80, step === 3 ? PIR_WHITE_ARR : PIR_EMBER_ARR, 380, 0.34, 0.75);
    }
    Camera.shake(9 + step * 2.5, 0.24);
  },

  // Ato 3: Comportas despejam vapor ciano e a Lua de Vapor nasce
  pirXQuench(e, G, A, D) {
    Sound.sfx('pirXQuench', 1);
    Effects.spawn('pirSteamPuff', { x: D.x, y: -70, r: 210, n: 24, life: 0.78 });
    Effects.spawn('ring', { p: [D.x, -80], r0: 24, r1: 260, w: 8.5, color: PIR_CYAN_RGB, life: 0.4 });
    ScreenFX.doFlash(0.45, PIR_CYAN_RGB);
    if (pirK4()) {
      Kairos.impactFrame(2, { ink: [12, 24, 34], paper: [215, 252, 255] });
      Kairos.grade({ sat: 1.14, tint: [0.88, 1.05, 1.16], contrast: 1.12 }, 1.7, 0.82);
    }
    void A;
  },

  pirXFinalPre(e, G, A, D) {
    Effects.spawn('speedlines', { dir: 1, vertical: true, life: 0.28, n: 14, alpha: 0.42 });
    if (pirK4()) {
      Kairos.ramp(0.36, 0.26);
      Kairos.blur(D.x, D.y - 80, 0.48, 0.35);
    }
    void A;
  },

  pirXSettle(e, G, A) {
    if (typeof Music !== 'undefined') Music.duck(1, 1.2);
    if (pirK4()) Kairos.grade({ sat: 1, tint: [1, 1, 1], contrast: 1 }, 0.9, 0.8);
    pirSparks(A.x + A.face * 40, A.y - 100, 12, { spread: 360, speed: 320, rgb: PIR_CYAN_RGB });
    Sound.sfx('pirChime', 0.75);
  },
});
