// The Ember Crucible — Pirra, a Ferreira da Têmpera: artes sólidas com contorno #121014 para especiais e golpes carregados.
//  - Carga viva (H, HF, HD, SN): Fole de Forja & Crisol Runado inflando sob/atrás de Pirra + Bigorna Fantasma e Martelo Colossal no nível 2.
//  - Projéteis: lasca giratória chanfrada (SN), Lâmina-Cometa de Escória Viva de 2 acertos (SN carregado) e cunhas de escória (JS).
//  - Especiais: Mandíbula Dupla de Tenaz + Rasgo de Brasa (SF), Fole Sanfonado Soprando Fornalha (SD), Pilar Espiral com Correntes (SU),
//    Tanque/Barril de Têmpera + Gêiser Ciano com Cristais de Aço (SB), e Meteoro de Malho + Veios de Magma/Ciano (JSD / HD).
'use strict';

Object.assign(MVFX_SFX, {
  pirSNFireFx: ['pirSpark', 0.72],
  pirSFJawsFx: ['pirHeavy', 0.68],
  pirSFRipFx: ['pirClang', 0.62],
  pirSDBellowsOpenFx: ['pirBellows', 0.45],
  pirSDBellowsBlastFx: ['pirBellows', 0.88],
  pirSUPillarFx: ['pirChainClank', 0.75],
  pirSBBarrelFx: ['pirClang', 0.45],
  pirQuenchFx: ['pirQuench', 0.9],
  pirJSFanFx: ['pirSpark', 0.68],
  pirJSDMeteorFx: ['pirHeavy', 0.65],
  pirMagmaFloorFx: ['pirHeavy', 0.78],
});

// Desenha um fole sanfonado sólido de couro e latão (comp = 0 aberto, 1 comprimido)
function pirDrawBellowsBody(ctx, x, y, f, scale, comp, glowCol) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(f * scale, scale);
  const open = (1 - comp * 0.62) * 24;
  // Câmara sanfonada de couro chamuscado com costuras em zigue-zague
  pirInkFill(ctx, [
    [-48, -open], [-10, -open * 0.65], [14, -6], [14, 6], [-10, open * 0.65], [-48, open],
    [-42, open * 0.45], [-49, 0], [-42, -open * 0.45],
  ], PIR_LEATHER, 2.8);
  ctx.strokeStyle = PIR_INK;
  ctx.lineWidth = 2.0;
  for (const u of [0.28, 0.56, 0.8]) {
    const px = lerp(-44, 8, u), py = lerp(open * 0.88, 5, u);
    poly(ctx, [[px, -py], [px + 4, 0], [px, py]]);
    ctx.stroke();
  }
  // Tábuas superior/inferior de carvalho e cabos com rebites de latão
  pirInkFill(ctx, [[-56, -open - 5], [12, -8], [12, -3], [-54, -open + 1]], PIR_LEATHER_SH, 2.4);
  pirInkFill(ctx, [[-56, open + 5], [12, 8], [12, 3], [-54, open - 1]], PIR_LEATHER_SH, 2.4);
  // Bico cônico de latão forjado
  pirInkFill(ctx, [[12, -8], [34, -4], [34, 4], [12, 8]], PIR_BRASS, 2.6);
  ctx.fillStyle = glowCol || PIR_WHITE;
  circle(ctx, 33, 0, 3.5);
  ctx.fill();
  for (const rx of [-44, -24, -4]) {
    ctx.fillStyle = PIR_BRASS_HI;
    circle(ctx, rx, -lerp(open + 1, 6, (rx + 48) / 56), 1.8);
    ctx.fill();
    circle(ctx, rx, lerp(open + 1, 6, (rx + 48) / 56), 1.8);
    ctx.fill();
  }
  ctx.restore();
}

// 1) CARGA VIVA: Fole de Forja & Crisol Runado enquanto segura o botão de carga!
FXD.pirChargeCrucible = {
  layer: 'back', life: 1.4,
  draw(ctx, e, age, env) {
    const F = env.M && env.M.fighters[e.slot];
    const v = typeof G !== 'undefined' && G.views ? G.views[e.slot] : null;
    if (!F) return;
    const charging = F.st === 'attack' && F.chargeT > 0 && !F.chargeDone;
    if (!charging && e.endT === undefined) { e.endT = age; e.life = Math.min(e.life, age + 0.16); }
    const fade = e.endT === undefined ? Math.min(1, age / 0.08) : clamp(1 - (age - e.endT) / 0.16, 0, 1);
    if (fade < 0.02) return;
    const mv = CHARS.pirra && CHARS.pirra.moves[e.mv];
    const maxC = mv && mv.charge ? mv.charge.max : 40;
    const pct = clamp((F.chargeT || maxC) / maxC, 0, 1);
    const f = F.face || 1, x = F.x, temp = F.pirTemp > 0;
    const colMain = temp ? PIR_CYAN : pct > 0.75 ? PIR_WHITE : PIR_EMBER;
    const colRGB = temp ? PIR_CYAN_RGB : pct > 0.75 ? PIR_WHITE_RGB : PIR_EMBER_RGB;

    ctx.save();
    ctx.globalAlpha = fade;

    // Crisol runado circular/chanfrado sob os pés de Pirra
    const cw = (48 + pct * 22) * fade, ch = 18 * fade;
    pirGlow(ctx, x, -10, 82 + pct * 54, colRGB, 0.32 + pct * 0.38);
    pirInkFill(ctx, [
      [x - cw, 2], [x + cw, 2], [x + cw * 1.14, -ch], [x - cw * 1.14, -ch],
    ], PIR_IRON, 3.0);
    // Metal líquido borbulhando na boca do crisol
    pirInkFill(ctx, [
      [x - cw * 0.96, -ch + 1], [x + cw * 0.96, -ch + 1], [x + cw * 0.82, -ch - 5], [x - cw * 0.82, -ch - 5],
    ], colMain, 2.0);
    // Runas de forja acesas ao redor do crisol
    ctx.strokeStyle = colMain;
    ctx.lineWidth = 2.2;
    for (let i = -2; i <= 2; i++) {
      const rx = x + i * cw * 0.34;
      poly(ctx, [[rx - 4, -4], [rx, -ch + 4], [rx + 4, -4]]);
      ctx.stroke();
    }

    // Fole vivo atrás de Pirra bombeando jatos crescentes de brasa até o lingote na mão!
    const pump = 0.5 + 0.5 * Math.sin((F.chargeT || 1) * 0.42);
    const bx = x - f * 52, by = F.y - 54;
    pirDrawBellowsBody(ctx, bx, by, f, 0.95 + pct * 0.2, pump, colMain);

    const tip = v && v.S ? pirBladeCenter(v.S) : [x + f * 48, F.y - 98];
    const noz = [bx + f * 32, by];
    const jetW = (7 + pct * 14) * (0.75 + pump * 0.35);
    const n = pirSide(noz, tip, jetW);
    const g = ctx.createLinearGradient(noz[0], noz[1], tip[0], tip[1]);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.5, colMain);
    g.addColorStop(1, `rgba(${colRGB},0.15)`);
    pirInkFill(ctx, [
      [noz[0] + n[0] * 0.35, noz[1] + n[1] * 0.35],
      [tip[0] + n[0], tip[1] + n[1]],
      [tip[0] - n[0], tip[1] - n[1]],
      [noz[0] - n[0] * 0.35, noz[1] - n[1] * 0.35],
    ], g, 2.0);
    ctx.restore();
  },
};

// 2) LIBERAÇÃO NÍVEL 2: Bigorna Fantasma + Martelo Colossal de Ferro e Fogo descendo com o golpe!
FXD.pirPhantomAnvil = {
  layer: 'front', life: 0.48,
  draw(ctx, e, age) {
    const k = age / e.life, f = e.face || 1, x = e.x, temp = !!e.temp;
    const slam = Ease.i2(clamp(age / 0.11, 0, 1));
    const fade = k > 0.62 ? (1 - k) / 0.38 : Math.min(1, k * 10);
    const runeCol = temp ? PIR_CYAN : PIR_EMBER;
    const coreCol = temp ? '#ffffff' : PIR_WHITE;

    ctx.save();
    ctx.globalAlpha = fade * 0.94;
    // Bigorna Fantasma pesada cravada sob o ponto de impacto
    const ay = (1 - Ease.o(clamp(age / 0.08, 0, 1))) * 32;
    ctx.save();
    ctx.translate(x, ay);
    pirInkFill(ctx, [
      [-58, 2], [58, 2], [44, -12], [32, -26], [62 * f, -38],
      [88 * f, -36], [58 * f, -48], [-56 * f, -48], [-38, -26], [-44, -12],
    ], '#201c24', 3.2);
    ctx.strokeStyle = runeCol;
    ctx.lineWidth = 2.8;
    poly(ctx, [[-44 * f, -44], [52 * f, -44]]);
    ctx.stroke();
    poly(ctx, [[-26, -30], [26, -30], [20, -14], [-20, -14]]);
    ctx.stroke();
    ctx.restore();

    // Martelo Colossal de Ferro e Fogo descendo em arco esmagador
    const ang = lerp(-f * 1.45, f * 0.12, slam);
    ctx.save();
    ctx.translate(x - f * 88, -54);
    ctx.rotate(ang);
    // Cabo reforçado com anéis de latão
    pirInkFill(ctx, [[-9, 14], [9, 14], [7, -155], [-7, -155]], '#4a2916', 3.0);
    pirInkFill(ctx, [[-11, -70], [11, -70], [11, -82], [-11, -82]], PIR_BRASS, 2.2);
    // Cabeça monumental do malho com canais de brasa/ciano
    pirInkFill(ctx, [
      [-54, -145], [54, -145], [64 * f, -162], [54, -196], [-54, -196], [-46 * f, -170],
    ], '#28232e', 3.4);
    pirInkFill(ctx, [[-38, -162], [38, -162], [38, -178], [-38, -178]], runeCol, 2.0);
    ctx.strokeStyle = coreCol;
    ctx.lineWidth = 3.0;
    poly(ctx, [[-30, -170], [30, -170]]);
    ctx.stroke();
    ctx.restore();

    if (slam > 0.92 && age < 0.24) {
      pirGlow(ctx, x, -48, 125, temp ? PIR_CYAN_RGB : PIR_WHITE_RGB, (1 - (age - 0.1) / 0.14) * 0.75);
    }
    ctx.restore();
  },
};

// 3) PROJÉTEIS SÓLIDOS COM CONTORNO #121014
PROJ.pirSpark.draw = (ctx, P, x, y) => {
  const f = Math.sign(P.vx || P.face || 1), temp = !!P.tempered;
  const colBody = temp ? PIR_CYAN : P.slag ? PIR_SLAG : P.heat >= 40 ? PIR_EMBER : PIR_RUBY;
  const colCore = temp ? '#ffffff' : P.heat >= 80 ? PIR_WHITE : '#ffe3a3';
  const spin = (P.t || 0) * 0.42 * f;

  ctx.save();
  pirGlow(ctx, x, y, temp ? 34 : 26, temp ? PIR_CYAN_RGB : PIR_EMBER_RGB, 0.52);
  ctx.translate(x, y);
  // Cauda sólida segmentada de escória/vapor
  ctx.save();
  ctx.scale(f, 1);
  pirInkFill(ctx, [[-64, 0], [-28, -10], [8, -12], [18, 0], [8, 12], [-28, 10]], temp ? PIR_CYAN_DEEP : '#7a2218', 2.4);
  pirFill(ctx, [[-44, 0], [-14, -5], [10, 0], [-14, 5]], colBody, null);
  ctx.restore();
  // Lasca chanfrada de aço girando
  ctx.rotate(spin);
  pirInkFill(ctx, [[-22, -7], [0, -14], [26, 0], [0, 14], [-22, 7], [-12, 0]], colBody, 2.6);
  pirFill(ctx, [[-10, -4], [2, -7], [18, 0], [2, 7], [-10, 4]], colCore, null);
  ctx.restore();
};
PROJ.pirSparkTemp.draw = PROJ.pirSpark.draw;

// SN carregado nível 2: Lâmina-Cometa de Escória Viva (muito maior, serrilhada, cauda dupla de brasa e escória)
PROJ.pirGrandSpark.draw = (ctx, P, x, y) => {
  const f = Math.sign(P.vx || P.face || 1), temp = !!P.tempered, t = P.t || 0;
  const colOuter = temp ? PIR_CYAN_DEEP : '#7a1f16';
  const colMid = temp ? PIR_CYAN : PIR_EMBER;
  const colCore = temp ? '#ffffff' : PIR_WHITE;

  ctx.save();
  pirGlow(ctx, x, y, 56, temp ? PIR_CYAN_RGB : PIR_EMBER_RGB, 0.65);
  ctx.translate(x, y);
  ctx.scale(f, 1);

  // Duas fitas espirais sólidas de escória/chama arrastadas atrás da Lâmina-Cometa
  for (const sgnY of [-1, 1]) {
    const wob = Math.sin(t * 0.55 + sgnY) * 7;
    pirInkFill(ctx, [
      [-126, wob], [-78, sgnY * 22 + wob * 0.5], [-26, sgnY * 26],
      [16, sgnY * 14], [-24, sgnY * 8], [-82, sgnY * 10 + wob * 0.5],
    ], colOuter, 2.6);
  }
  // Fragmentos sólidos de escória orbitando na esteira
  for (let i = 0; i < 3; i++) {
    const ox = -46 - i * 28, oy = Math.sin(t * 0.5 + i * 2.1) * 14;
    pirInkFill(ctx, [[ox - 7, oy], [ox, oy - 6], [ox + 8, oy], [ox, oy + 6]], i === 0 ? colMid : PIR_IRON_HI, 2.0);
  }
  // Corpo colossal da Lâmina-Cometa chanfrada e dentada
  pirInkFill(ctx, [
    [-46, -12], [-18, -26], [-6, -18], [14, -24], [58, 0],
    [14, 24], [-6, 18], [-18, 26], [-46, 12], [-28, 0],
  ], colMid, 3.2);
  pirInkFill(ctx, [[-20, -9], [12, -12], [44, 0], [12, 12], [-20, 9], [-10, 0]], colCore, 1.8);
  // Rebite de latão no coração do cometa
  ctx.fillStyle = PIR_INK; circle(ctx, -6, 0, 5.5); ctx.fill();
  ctx.fillStyle = PIR_BRASS_HI; circle(ctx, -6, 0, 3.5); ctx.fill();
  ctx.restore();
};

PROJ.pirCinder.draw = (ctx, P, x, y) => {
  const ang = Math.atan2(P.vy || 1, P.vx || 1), temp = !!P.tempered;
  ctx.save();
  pirGlow(ctx, x, y, 24, temp ? PIR_CYAN_RGB : PIR_EMBER_RGB, 0.5);
  ctx.translate(x, y);
  ctx.rotate(ang);
  pirInkFill(ctx, [[-38, 0], [-12, -10], [8, -8], [22, 0], [8, 8], [-12, 10]], temp ? PIR_CYAN : PIR_EMBER, 2.4);
  pirFill(ctx, [[-12, 0], [2, -4], [15, 0], [2, 4]], '#ffffff', null);
  ctx.restore();
};

// 4) PEÇAS SÓLIDAS EXCLUSIVAS DE CADA ESPECIAL
// SF: Mandíbula Dupla de Tenaz Gigante mordendo à frente!
FXD.pirGiantTongs = {
  layer: 'front', life: 0.36,
  draw(ctx, e, age) {
    const k = age / e.life, f = e.face || 1, sc = e.scale || 1;
    const snap = Ease.o(clamp(age / 0.09, 0, 1));
    const jawAng = lerp(0.58, 0.05, snap);
    ctx.save();
    ctx.globalAlpha = k > 0.65 ? (1 - k) / 0.35 : 1;
    ctx.translate(e.x - f * 48 * sc, e.y);
    ctx.scale(f * sc, sc);
    for (const sgnY of [-1, 1]) {
      ctx.save();
      ctx.rotate(sgnY * jawAng);
      // Haste traseira + mandíbula curva denteada de ferro forjado
      pirInkFill(ctx, [
        [-48, -sgnY * 14], [0, -sgnY * 6], [42, sgnY * 26], [88, sgnY * 18],
        [98, sgnY * 4], [76, sgnY * 2], [68, sgnY * 10], [38, sgnY * 12], [0, sgnY * 5], [-44, -sgnY * 4],
      ], sgnY > 0 ? PIR_IRON_HI : '#2a2632', 3.2);
      // Dente incandescente na ponta da mandíbula
      pirInkFill(ctx, [[74, sgnY * 3], [98, sgnY * 4], [88, sgnY * 16], [70, sgnY * 11]], e.hex || PIR_EMBER, 2.0);
      ctx.restore();
    }
    // Rebite central maciço de latão
    ctx.fillStyle = PIR_INK; circle(ctx, 0, 0, 10); ctx.fill();
    ctx.fillStyle = PIR_BRASS_HI; circle(ctx, 0, 0, 6.8); ctx.fill();
    ctx.fillStyle = PIR_INK; circle(ctx, 0, 0, 2.2); ctx.fill();
    ctx.restore();
  },
};

// SF (2º hit em Branco/Temperada): Rasgo dentado de brasa/ciano puxando de volta
FXD.pirEmberRip = {
  layer: 'front', life: 0.32,
  draw(ctx, e, age) {
    const k = age / e.life, f = e.face || 1, L = 165 * Ease.o(Math.min(1, k * 2.6));
    ctx.save();
    ctx.globalAlpha = 1 - k * k;
    ctx.translate(e.x, e.y);
    ctx.scale(f, 1);
    pirInkFill(ctx, [
      [85, -8], [46, -28], [22, -12], [-8, -32], [-L + 50, -6],
      [-L + 30, 0], [-L + 55, 12], [-2, 26], [28, 10], [58, 22], [90, 4],
    ], e.hex || PIR_EMBER, 2.8);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3.2;
    poly(ctx, [[78, -2], [18, -8], [-L + 46, 0]]);
    ctx.stroke();
    ctx.restore();
  },
};

// SD: Fole Sanfonado visível soprando cone volumétrico de fornalha!
FXD.pirBellowsProp = {
  layer: 'front', life: 0.44,
  draw(ctx, e, age) {
    const k = age / e.life, f = e.face || 1;
    const fired = age >= (e.fireAt || 0.07);
    const comp = fired ? Ease.o(clamp((age - (e.fireAt || 0.07)) / 0.1, 0, 1)) : 0;
    const fade = k > 0.72 ? (1 - k) / 0.28 : Math.min(1, k * 10);

    ctx.save();
    ctx.globalAlpha = fade;
    const bx = e.x + f * 18, by = e.y;
    if (fired) {
      const fk = clamp((age - (e.fireAt || 0.07)) / 0.28, 0, 1);
      const L = 188 * Ease.o(Math.min(1, fk * 2.5)), W = 52 * (1 - fk * 0.32);
      const ox = bx + f * 32;
      // Cone externo de fornalha com contorno grosso #121014
      pirInkFill(ctx, [
        [ox, by - 8], [ox + f * L * 0.45, by - W], [ox + f * L * 0.82, by - W * 0.65],
        [ox + f * L, by - 6], [ox + f * L * 0.88, by + 8], [ox + f * L * 0.78, by + W * 0.7],
        [ox + f * L * 0.4, by + W * 0.85], [ox, by + 8],
      ], PIR_EMBER, 3.0);
      // Língua interna branca incandescente
      pirInkFill(ctx, [
        [ox + f * 4, by - 4], [ox + f * L * 0.42, by - W * 0.46],
        [ox + f * L * 0.74, by - 2], [ox + f * L * 0.4, by + W * 0.4], [ox + f * 4, by + 4],
      ], PIR_WHITE, 1.8);
    }
    pirDrawBellowsBody(ctx, bx, by, f, 1.25, comp, PIR_WHITE);
    ctx.restore();
  },
};

// SU: Pilar Espiral de Forja & Correntes subindo!
FXD.pirFurnacePillar = {
  layer: 'back', life: 0.52,
  draw(ctx, e, age) {
    const k = age / e.life, up = Ease.o(clamp(age / 0.14, 0, 1));
    const H = 265 * up, W = 52 * (1 - k * 0.38);
    if (H < 10 || W < 6) return;
    const temp = !!e.temp, colMain = temp ? PIR_CYAN : PIR_EMBER, colShade = temp ? PIR_CYAN_DEEP : '#8a2318';
    ctx.save();
    ctx.globalAlpha = k > 0.65 ? (1 - k) / 0.35 : 1;
    const x = e.x;
    // Coluna espiral opaca com contorno de tinta
    const L = [], R = [];
    for (let i = 0; i <= 10; i++) {
      const u = i / 10, y = -u * H, sw = Math.sin(u * 7 - age * 22) * 12;
      const w = W * lerp(1.15, 0.55, u);
      L.push([x - w + sw, y]);
      R.push([x + w + sw, y]);
    }
    pirInkFill(ctx, L.concat([[x, -H - 22]], R.reverse()), colShade, 3.2);
    // Fita espiral clara e elos de corrente de ferro subindo ao redor do pilar
    for (let c = 0; c < 4; c++) {
      const u0 = ((c * 0.25 + age * 2.4) % 0.85), y0 = -u0 * H, y1 = -Math.min(1, u0 + 0.18) * H;
      const w0 = W * lerp(1.05, 0.6, u0);
      pirInkFill(ctx, [[x - w0, y0], [x + w0, y1 - 8], [x + w0, y1 + 8], [x - w0, y0 + 14]], colMain, 2.2);
    }
    // Duas correntes de forja cruzando o pilar
    ctx.strokeStyle = PIR_INK; ctx.lineWidth = 7;
    const chPts = [];
    for (let i = 0; i <= 8; i++) { const u = i / 8; chPts.push([x + Math.sin(u * 5 + age * 14) * W * 1.1, -u * H * 0.92]); }
    poly(ctx, chPts); ctx.stroke();
    ctx.strokeStyle = PIR_IRON_HI; ctx.lineWidth = 3.5;
    ctx.setLineDash([9, 6]); poly(ctx, chPts); ctx.stroke(); ctx.setLineDash([]);
    ctx.restore();
  },
};

// SB: Tanque/Barril de Têmpera + Gêiser denso de vapor ciano com cristais de aço!
FXD.pirQuenchBarrel = {
  layer: 'front', life: 0.68,
  draw(ctx, e, age) {
    const k = age / e.life, up = Ease.o(clamp(age / 0.1, 0, 1));
    const fade = k > 0.7 ? (1 - k) / 0.3 : 1;
    const x = e.x, gey = age >= 0.05 ? Ease.o(clamp((age - 0.05) / 0.14, 0, 1)) : 0;

    ctx.save();
    ctx.globalAlpha = fade;

    // Gêiser denso de vapor ciano com contorno #121014 jorrando do barril
    if (gey > 0.02) {
      const H = 215 * gey, W = 48 * (1 - k * 0.25);
      pirInkFill(ctx, [
        [x - 24, -42], [x - W * 1.15, -42 - H * 0.45], [x - W * 0.85, -42 - H * 0.88],
        [x, -42 - H], [x + W * 0.85, -42 - H * 0.88], [x + W * 1.15, -42 - H * 0.45], [x + 24, -42],
      ], PIR_CYAN, 3.0);
      pirFill(ctx, [
        [x - 12, -44], [x - W * 0.5, -42 - H * 0.5], [x, -42 - H * 0.9], [x + W * 0.5, -42 - H * 0.5], [x + 12, -44],
      ], '#ecfeff', null);

      // Cristais geométricos de Aço Temperado disparados no vapor
      for (let i = 0; i < 6; i++) {
        const a = -Math.PI / 2 + (i - 2.5) * 0.38;
        const d = (45 + (i % 2) * 32) + gey * 95;
        const cx = x + Math.cos(a) * d, cy = -52 + Math.sin(a) * d * 0.85;
        const r = (9 + (i % 3) * 3) * (1 - k * 0.35);
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(a + Math.PI / 2);
        pirInkFill(ctx, [[0, -r * 1.6], [r * 0.75, 0], [0, r * 1.6], [-r * 0.75, 0]], i % 2 ? '#ffffff' : PIR_CYAN_HI, 2.2);
        ctx.restore();
      }
    }

    // Tanque/Barril pesado de carvalho e aros de ferro rebitados
    const by = (1 - up) * 38;
    ctx.translate(x, by);
    pirInkFill(ctx, [[-34, 2], [34, 2], [40, -24], [35, -48], [-35, -48], [-40, -24]], '#4a2918', 3.2);
    // Aros de ferro com rebites de latão
    pirInkFill(ctx, [[-39, -12], [39, -12], [40, -20], [-40, -20]], PIR_IRON_HI, 2.2);
    pirInkFill(ctx, [[-37, -34], [37, -34], [36, -42], [-36, -42]], PIR_IRON_HI, 2.2);
    // Água/óleo de têmpera ciano brilhando na boca
    pirInkFill(ctx, [[-33, -46], [33, -46], [28, -52], [-28, -52]], PIR_CYAN_HI, 2.2);
    for (const rx of [-24, 0, 24]) {
      ctx.fillStyle = PIR_BRASS_HI;
      circle(ctx, rx, -16, 2.0); ctx.fill();
      circle(ctx, rx, -38, 2.0); ctx.fill();
    }
    ctx.restore();
  },
};

// JSD / HD: Fissura sólida no solo com veios de magma/ciano + lascas de basalto
FXD.pirMagmaCrack = {
  layer: 'back', life: 0.65,
  draw(ctx, e, age) {
    const k = age / e.life, R = (e.r || 92) * Ease.o(Math.min(1, age / 0.08));
    const fade = k > 0.58 ? (1 - k) / 0.42 : 1;
    const temp = !!e.temp, colVein = temp ? PIR_CYAN : PIR_EMBER, colCore = temp ? '#ffffff' : PIR_WHITE;
    ctx.save();
    ctx.globalAlpha = fade;
    // Cratera dentada no chão com veios acesos
    pirInkFill(ctx, [
      [e.x - R, 2], [e.x - R * 0.55, -14], [e.x - R * 0.2, -6], [e.x, -22],
      [e.x + R * 0.24, -7], [e.x + R * 0.62, -16], [e.x + R, 2],
    ], '#221c22', 2.8);
    ctx.strokeStyle = colVein;
    ctx.lineWidth = 4.2;
    ctx.lineCap = 'round';
    poly(ctx, [[e.x - R * 0.85, 0], [e.x - R * 0.35, -7], [e.x, -2], [e.x + R * 0.42, -8], [e.x + R * 0.88, 0]]);
    ctx.stroke();
    ctx.strokeStyle = colCore;
    ctx.lineWidth = 2.0;
    poly(ctx, [[e.x - R * 0.6, -2], [e.x, -3], [e.x + R * 0.6, -2]]);
    ctx.stroke();
    ctx.restore();
  },
};

// JSD: Meteoro de Malho descendo em diagonal
FXD.pirMeteorMallet = {
  layer: 'front', life: 0.28,
  draw(ctx, e, age, env) {
    const F = env.M && env.M.fighters[e.slot];
    const v = typeof G !== 'undefined' && G.views ? G.views[e.slot] : null;
    if (!F || !v || !v.S || F.y >= -4) { e.life = Math.min(e.life, age + 0.05); }
    const k = age / e.life, tip = pirTipOf(F || { x: e.x, y: e.y, face: e.face }, v);
    const f = (F && F.face) || e.face || 1, temp = !!(F && F.pirTemp > 0);
    ctx.save();
    ctx.globalAlpha = (1 - k * 0.7);
    ctx.translate(tip[0], tip[1]);
    ctx.rotate(f > 0 ? 1.18 : Math.PI - 1.18);
    pirInkFill(ctx, [[-82, 0], [-28, -22], [18, -18], [34, 0], [18, 18], [-28, 22]], temp ? PIR_CYAN : PIR_EMBER, 2.8);
    pirFill(ctx, [[-44, 0], [-6, -9], [22, 0], [-6, 9]], '#ffffff', null);
    ctx.restore();
  },
};

// ---------- gatilhos mvfx dos especiais ----------
Object.assign(FXP.moves, {
  pirSNFireFx(F, view) {
    const tip = pirTipOf(F, view), grand = F.chargeLv === 2;
    pirSparks(tip[0], tip[1], grand ? 20 : 12, { dir: F.face > 0 ? -15 : -165, spread: 80, speed: grand ? 660 : 520, size: grand ? 4.5 : 3.5, rgb: pirRgbOf(F) });
    Effects.spawn('ring', { p: tip, r0: 8, r1: grand ? 115 : 58, w: grand ? 6 : 3.5, color: PIR_WHITE_RGB, life: 0.2 });
    if (grand) Camera.shake(8, 0.2);
  },
  pirSFJawsFx(F, view) {
    const tip = pirTipOf(F, view);
    Effects.spawn('pirGiantTongs', { x: tip[0] + F.face * 24, y: tip[1], face: F.face, rgb: pirRgbOf(F), hex: pirHexOf(F), scale: 1.08, life: 0.36 });
    pirSparks(tip[0], tip[1], 12, { dir: F.face > 0 ? -10 : -170, spread: 65, speed: 560, rgb: pirRgbOf(F) });
    Effects.spawn('speedlines', { dir: F.face, life: 0.2, n: 10, alpha: 0.34 });
  },
  pirSFRipFx(F, view) {
    if (!(F.pirTemp > 0 || F.pirHeat >= 80)) return;
    const tip = pirTipOf(F, view);
    Effects.spawn('pirEmberRip', { x: F.x + F.face * 68, y: F.y - 96, face: F.face, hex: pirHexOf(F), life: 0.32 });
    pirSparks(tip[0], tip[1], 14, { dir: F.face > 0 ? -155 : -25, spread: 85, speed: 540, rgb: pirRgbOf(F) });
  },
  pirSDBellowsOpenFx(F) {
    Effects.spawn('pirBellowsProp', { x: F.x, y: F.y - 92, face: F.face, fireAt: 0.08, life: 0.44 });
  },
  pirSDBellowsBlastFx(F) {
    pirSparks(F.x + F.face * 78, F.y - 92, 16, { dir: F.face > 0 ? -12 : -168, spread: 68, speed: 600, size: 4.0, rgb: PIR_EMBER_RGB });
    if (pirK4()) Kairos.wave(F.x + F.face * 58, F.y - 92, { amp: 14, r: 220, life: 0.24 });
    Camera.shake(6, 0.18);
  },
  pirSUPillarFx(F) {
    Effects.spawn('pirFurnacePillar', { x: F.x + F.face * 26, temp: F.pirTemp > 0, life: 0.52 });
    Effects.spawn('pirArc', { p: [F.x, F.y - 84], r: 128, face: F.face, a0: 78, a1: -118, w: 22, rgb: pirRgbOf(F), life: 0.25 });
    pirSparks(F.x + F.face * 48, F.y - 110, 14, { dir: -85, spread: 60, speed: 580, rgb: pirRgbOf(F) });
  },
  pirSBBarrelFx(F) {
    Effects.spawn('pirQuenchBarrel', { x: F.x + F.face * 28, life: 0.68 });
  },
  pirQuenchFx(F) {
    Effects.spawn('pirSteamPuff', { x: F.x + F.face * 28, y: F.y - 96, r: 135, n: 16, life: 0.6 });
    Effects.spawn('pirAnvilRing', { x: F.x + F.face * 24, r1: 165, w: 7, rgb: PIR_CYAN_RGB, life: 0.42 });
  },
  pirJSFanFx(F, view) {
    const tip = pirTipOf(F, view);
    Effects.spawn('pirArc', { p: [F.x, F.y - 92], r: 92, face: F.face, a0: -10, a1: 72, w: 18, rgb: pirRgbOf(F), life: 0.22 });
    pirSparks(tip[0], tip[1], 12, { dir: F.face > 0 ? 38 : 142, spread: 55, speed: 540, rgb: pirRgbOf(F) });
  },
  pirJSDMeteorFx(F) {
    Effects.spawn('pirMeteorMallet', { slot: F.slot, x: F.x, y: F.y - 90, face: F.face, life: 0.34 });
    pirSparks(F.x, F.y - 80, 10, { dir: -90, spread: 80, speed: 420, rgb: pirRgbOf(F) });
  },
  pirMagmaFloorFx(F, view, e) {
    const r = e && e.o && e.o.r ? e.o.r : (F.chargeLv === 2 ? 135 : 98);
    const x = F.x + F.face * 68;
    Effects.spawn('pirMagmaCrack', { x, r, temp: F.pirTemp > 0, life: 0.68 });
    Effects.spawn('pirAnvilRing', { x, r1: r * 1.8, w: F.chargeLv === 2 ? 10 : 7.5, rgb: pirRgbOf(F), life: 0.45 });
    pirSparks(x, -6, F.chargeLv === 2 ? 22 : 15, { dir: -90, spread: 155, speed: F.chargeLv === 2 ? 680 : 560, size: 4.0, rgb: pirRgbOf(F) });
    Decals.crack(x, 68, 7, 3);
    if (pirK4()) Kairos.wave(x, -8, { amp: F.chargeLv === 2 ? 24 : 16, r: 280, life: 0.3 });
    Camera.shake(F.chargeLv === 2 ? 12 : 8, 0.24);
    void view;
  },
});
