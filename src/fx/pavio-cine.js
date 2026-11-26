// The Ember Crucible — Supremo Cinematográfico em 3 Atos de Hanabi: GRANDE FESTIVAL DE VERÃO (CINE.pavFestival).
// Usa ctx.getTransform() (pavCineView) para cobrir 100% da câmera em qualquer zoom com uma Noite Panorâmica de Matsuri
// (céu índigo estrelado, lua cheia, nuvens iluminadas, telhados tradicionais, ponte arqueada sobre o rio com reflexos e
// dezenas de lanternas chōchin):
//  - Ato 1: close na pederneira acendendo o Rojão-Dragão Colossal Listrado que rasga o céu deixando coluna de fumaça iluminada;
//  - Ato 2: 3 aberturas autênticas gigantes e distintas (Peônia Dupla Rubra, Saturno Esmeralda de Anel Cruzado, Crossette Violeta);
//  - Ato 3: Hanabi contra a lua dispara a Coroa Imperial de Cem Sóis (impactFrame 3q ouro/nanquim + abóbada Kamuro 100% da tela!).
'use strict';

const pavCineOn = M => M && M.cine && M.cine.id === 'pavFestival';
const pavCineF = env => env.M.cine.f + (env.alpha || 0);

Object.assign(MVFX_SFX, { pavXCall: ['pavLight', 0.85] });
Object.assign(ELEMENT_SFX, { pavXHit: 'pavXGrand' });

// Enquadramento real da câmera em coordenadas do mundo (cobre 100% da tela mesmo em zoom 0.56!)
function pavCineView(ctx) {
  const T = ctx.getTransform(), W = ctx.canvas.width, H = ctx.canvas.height;
  const a = T.a || 1, d = T.d || 1;
  const x0 = -T.e / a - 120, x1 = (W - T.e) / a + 120;
  const top = Math.min(-420, -T.f / d - 120), bot = Math.max(80, (H - T.f) / d + 80);
  return { x0, x1, w: x1 - x0, top, bot, x: u => lerp(x0 + 120, x1 - 120, u) };
}

// ---------- Aberturas Pirotécnicas Autênticas do Ato 2 ----------

// 1ª Abertura (Estrôncio Rubro): Peônia Dupla Esférica com contorno de nanquim
function pavDrawDoublePeony(ctx, cx, cy, u, maxR) {
  if (u <= 0 || u >= 1) return;
  const R = maxR * Ease.o(Math.min(1, u * 1.5)), fade = 1 - u * u;
  ctx.save(); ctx.lineCap = 'round';
  pavGlow(ctx, cx, cy, R * 1.25, '255,59,92', fade * 0.72);
  if (u < 0.3) pavGlow(ctx, cx, cy, R * 0.65, '255,244,184', (1 - u / 0.3) * 0.95);

  for (const [rk, n, col, hi] of [[1.0, 28, '#ff3b5c', '#ff9eb0'], [0.56, 18, '#ffe596', '#ffffff']]) {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + rk * 0.18;
      const r0 = R * rk * Math.max(0, u * 0.84 - 0.2), r1 = R * rk;
      const dr = u * u * 48 * rk;
      const x0 = cx + Math.cos(a) * r0, y0 = cy + Math.sin(a) * r0 + dr * 0.4;
      const x1 = cx + Math.cos(a) * r1, y1 = cy + Math.sin(a) * r1 + dr;
      ctx.globalAlpha = fade * 0.95;
      ctx.strokeStyle = PAV_INK; ctx.lineWidth = (8.2 - u * 3.2) * (rk < 1 ? 0.85 : 1);
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
      ctx.strokeStyle = col; ctx.lineWidth = (4.8 - u * 2.0) * (rk < 1 ? 0.85 : 1);
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
      pavInkCircle(ctx, x1, y1, (6.8 - u * 2.5) * rk, hi, 2.0);
    }
  }
  ctx.restore();
}

// 2ª Abertura (Cobre Esmeralda): Saturno de Anel Duplo Cruzado!
function pavDrawSaturnShell(ctx, cx, cy, u, maxR) {
  if (u <= 0 || u >= 1) return;
  const R = maxR * Ease.o(Math.min(1, u * 1.5)), fade = 1 - u * u;
  ctx.save(); ctx.lineCap = 'round';
  pavGlow(ctx, cx, cy, R * 1.3, '44,232,162', fade * 0.72);
  ctx.globalAlpha = fade * 0.96;

  // Núcleo esférico esmeralda
  const coreN = 20, cR = R * 0.56;
  for (let i = 0; i < coreN; i++) {
    const a = (i / coreN) * TAU;
    const x0 = cx + Math.cos(a) * cR * 0.25, y0 = cy + Math.sin(a) * cR * 0.25;
    const x1 = cx + Math.cos(a) * cR, y1 = cy + Math.sin(a) * cR + u * u * 26;
    ctx.strokeStyle = PAV_INK; ctx.lineWidth = 6.8 - u * 2.4;
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
    ctx.strokeStyle = '#2ce8a2'; ctx.lineWidth = 4.0 - u * 1.6;
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
  }

  // Dois anéis planetários cruzados (±24°) cravejados de estrelas douradas e esmeraldas
  for (const tilt of [-0.42, 0.42]) {
    ctx.save();
    ctx.translate(cx, cy + u * u * 24);
    ctx.rotate(tilt);
    ctx.strokeStyle = PAV_INK; ctx.lineWidth = 9.5 * (1 - u * 0.35);
    ctx.beginPath(); ctx.ellipse(0, 0, R * 1.18, R * 0.32, 0, 0, TAU); ctx.stroke();
    ctx.strokeStyle = tilt < 0 ? '#a8ffdf' : '#ffe596'; ctx.lineWidth = 5.0 * (1 - u * 0.35);
    ctx.beginPath(); ctx.ellipse(0, 0, R * 1.18, R * 0.32, 0, 0, TAU); ctx.stroke();
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * TAU + u * 1.2;
      const sx = Math.cos(a) * R * 1.18, sy = Math.sin(a) * R * 0.32;
      pavStar(ctx, sx, sy, 9.5 * (1 - u * 0.3), 4, 0.36, i % 2 ? '#ffffff' : '#2ce8a2', a);
    }
    ctx.restore();
  }
  ctx.restore();
}

// 3ª Abertura (Potássio Violeta): Crossette Cintilante (cometas que se partem em 4 em cruz no ar!)
function pavDrawCrossetteShell(ctx, cx, cy, u, maxR) {
  if (u <= 0 || u >= 1) return;
  const fade = 1 - u * u, splitU = 0.34;
  ctx.save(); ctx.lineCap = 'round';
  pavGlow(ctx, cx, cy, maxR * 1.2, '196,92,255', fade * 0.72);
  ctx.globalAlpha = fade * 0.96;

  const n = 14;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU + 0.12;
    const baseR = maxR * 0.62 * Ease.o(Math.min(1, u / splitU));
    const bx = cx + Math.cos(a) * baseR, by = cy + Math.sin(a) * baseR + u * u * 28;
    if (u <= splitU + 0.12) {
      const x0 = cx + Math.cos(a) * baseR * 0.25, y0 = cy + Math.sin(a) * baseR * 0.25;
      ctx.strokeStyle = PAV_INK; ctx.lineWidth = 8.0;
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(bx, by); ctx.stroke();
      ctx.strokeStyle = '#c45cff'; ctx.lineWidth = 4.6;
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(bx, by); ctx.stroke();
    }
    if (u > splitU) {
      // Cada cometa se abre numa cruz (+) de 4 sub-estrelas cintilantes!
      const su = (u - splitU) / (1 - splitU), subR = maxR * 0.42 * Ease.o(su);
      for (let q = 0; q < 4; q++) {
        const qa = a + q * (Math.PI / 2);
        const sx = bx + Math.cos(qa) * subR, sy = by + Math.sin(qa) * subR + su * su * 24;
        ctx.strokeStyle = PAV_INK; ctx.lineWidth = 6.2 * (1 - su * 0.4);
        ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(sx, sy); ctx.stroke();
        ctx.strokeStyle = q % 2 ? '#ffe596' : '#e7bdff'; ctx.lineWidth = 3.4 * (1 - su * 0.4);
        ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(sx, sy); ctx.stroke();
        pavStar(ctx, sx, sy, 8.5 * (1 - su * 0.3), 4, 0.34, '#ffffff', su * 10 + q);
      }
    } else {
      pavInkCircle(ctx, bx, by, 7.5, '#fff4b8', 2.0);
    }
  }
  ctx.restore();
}

// ---------- Fundo Panorâmico 100% da Câmera: Noite de Festival de Verão Japonês ----------
FXD.pavXScene = {
  layer: 'back', life: 8,
  draw(ctx, e, age, env) {
    const M = env.M;
    if (!pavCineOn(M)) { e.life = age; return; }
    const f = pavCineF(env);
    const on = clamp((f - 2) / 14, 0, 1) * (1 - clamp((f - 292) / 34, 0, 1));
    if (on < 0.01) return;

    const V = pavCineView(ctx);
    const cx = e.cx !== undefined ? e.cx : 0;

    ctx.save();
    ctx.globalAlpha = on;

    // 1. Céu índigo profundo de verão cobrindo 100% da vista atual
    const sky = ctx.createLinearGradient(0, V.top, 0, V.bot);
    sky.addColorStop(0, '#050511');
    sky.addColorStop(0.55, '#11102b');
    sky.addColorStop(0.84, '#251537');
    sky.addColorStop(1, '#100c1c');
    ctx.fillStyle = sky;
    ctx.fillRect(V.x0, V.top, V.w, V.bot - V.top);

    // 2. Clarão colorido nas nuvens a cada abertura dos Atos 2 e 3
    let skyGlowRgb = null, skyGlowA = 0;
    for (const [f0, dur, rgb, gy] of [
      [88, 44, '255,59,92', -680],
      [134, 44, '44,232,162', -750],
      [180, 46, '196,92,255', -790],
      [PAV_X_FINAL, 72, '255,215,115', -460],
    ]) {
      if (f >= f0 && f <= f0 + dur) {
        const k = 1 - (f - f0) / dur;
        pavGlow(ctx, cx, gy, 1050, rgb, k * 0.55 * on);
        skyGlowRgb = rgb; skyGlowA = Math.max(skyGlowA, k);
      }
    }

    // 3. Estrelas cintilantes + Grande Lua Cheia de Festival (onde Hanabi faz silhueta no Ato 3!)
    const rr = rng(73);
    for (let i = 0; i < 56; i++) {
      const sx = V.x0 + rr() * V.w, sy = V.top * (0.22 + rr() * 0.72);
      const tw = 0.4 + 0.6 * Math.sin(env.time * 2.6 + i);
      ctx.fillStyle = `rgba(255,246,216,${(0.3 + tw * 0.55) * on})`;
      circle(ctx, sx, sy, 1.3 + (i % 3) * 0.8); ctx.fill();
    }
    const moonX = cx, moonY = -885, moonR = 108;
    pavGlow(ctx, moonX, moonY, moonR * 2.6, '255,236,178', 0.42 * on);
    pavInkCircle(ctx, moonX, moonY, moonR, '#fff4cf', 3.0);
    ctx.fillStyle = 'rgba(225,198,142,0.32)';
    circle(ctx, moonX - 28, moonY - 18, 22); ctx.fill();
    circle(ctx, moonX + 34, moonY + 24, 16); ctx.fill();

    // Nuvens estilizadas de verão iluminadas pelos fogos
    for (const [u, yk, sc] of [[0.18, 0.55, 1.1], [0.82, 0.62, 1.2], [0.35, 0.38, 0.85], [0.68, 0.42, 0.9]]) {
      const clX = V.x(u), clY = V.top * yk;
      const rim = skyGlowRgb && skyGlowA > 0.15 ? `rgba(${skyGlowRgb},${0.45 * skyGlowA})` : 'rgba(92,78,136,0.35)';
      pavCloudBlob(ctx, clX, clY, 48 * sc, '#191636', rim, 2.0);
    }

    // 4. Rio escuro na base com reflexos trêmulos das lanternas e dos fogos na água!
    ctx.fillStyle = '#0b0a18';
    ctx.fillRect(V.x0, -54, V.w, V.bot + 60);
    const reflCol = skyGlowRgb || '255,195,105';
    for (let i = 0; i < 22; i++) {
      const rx = V.x(0.05 + (i / 21) * 0.9), ry = -38 + (i % 4) * 11;
      const rw = 26 + Math.sin(f * 0.16 + i) * 12;
      ctx.strokeStyle = `rgba(${reflCol},${(0.24 + skyGlowA * 0.38) * on})`;
      ctx.lineWidth = 2.6;
      poly(ctx, [[rx - rw, ry], [rx + rw, ry]]); ctx.stroke();
    }

    // 5. Silhueta de Telhados Tradicionais (beirais curvos kawara) nas duas margens + Ponte Taiko Arqueada no centro!
    for (const side of [-1, 1]) {
      const rx = side < 0 ? V.x(0.11) : V.x(0.89);
      // Pagode / pavilhão de festival de dois andares
      pavInkPoly(ctx, [[rx - 140, 6], [rx - 118, -96], [rx + 118, -96], [rx + 140, 6]], '#131020', 2.8);
      pavInkPoly(ctx, [[rx - 165, -88], [rx - 120, -124], [rx + 120, -124], [rx + 165, -88], [rx + 145, -82], [rx - 145, -82]], '#1d1830', 2.8);
      pavInkPoly(ctx, [[rx - 115, -148], [rx, -196], [rx + 115, -148], [rx + 96, -138], [rx - 96, -138]], '#231b38', 2.8);
      // Janelas acesas quentes nos pavilhões
      ctx.fillStyle = '#ffcf78';
      for (let w = -2; w <= 2; w++) ctx.fillRect(rx + w * 34 - 8, -72, 16, 22);
    }

    // Ponte arqueada tradicional de laca escura cruzando o rio ao fundo
    const bSpan = Math.min(540, V.w * 0.36);
    const archTop = [], archBot = [];
    for (let i = 0; i <= 16; i++) {
      const u = i / 16, bx = cx + (u - 0.5) * bSpan * 2;
      const arc = Math.sin(Math.PI * u) * 78;
      archTop.push([bx, -18 - arc]);
      archBot.unshift([bx, 2 - arc * 0.72]);
    }
    pavInkPoly(ctx, archTop.concat(archBot), '#2c1522', 2.8);
    // Guarda-corpo de madeira vermelha e pilares da ponte
    ctx.strokeStyle = '#981b27'; ctx.lineWidth = 4.2;
    poly(ctx, archTop.map(p => [p[0], p[1] - 14])); ctx.stroke();
    for (let i = 1; i < 16; i += 2) {
      const p = archTop[i];
      ctx.strokeStyle = PAV_INK; ctx.lineWidth = 4.0;
      poly(ctx, [p, [p[0], p[1] - 16]]); ctx.stroke();
    }

    // 6. Dois cordões panorâmicos de dezenas de lanternas Chōchin acesas de ponta a ponta da câmera!
    for (const [yBase, count, sc] of [[-145, 18, 1.0], [-205, 14, 0.78]]) {
      const pts = [];
      for (let i = 0; i <= count; i++) {
        const u = i / count, lx = lerp(V.x0 + 40, V.x1 - 40, u);
        const sag = Math.sin(u * Math.PI * 3) * 18;
        pts.push([lx, yBase + sag]);
      }
      ctx.strokeStyle = PAV_INK; ctx.lineWidth = 2.6 * sc; poly(ctx, pts); ctx.stroke();
      for (let i = 1; i < count; i++) {
        const [lx, ly] = pts[i], sw = Math.sin(f * 0.1 + i) * 2.5;
        const isRed = i % 2 === 0;
        pavGlow(ctx, lx + sw, ly + 13 * sc, 28 * sc, isRed ? '255,75,85' : '255,215,115', 0.45 * on);
        ctx.fillStyle = isRed ? '#e83845' : '#fff2c6';
        ctx.strokeStyle = PAV_INK; ctx.lineWidth = 1.8 * sc;
        ctx.beginPath(); ctx.ellipse(lx + sw, ly + 13 * sc, 9.5 * sc, 13.5 * sc, 0, 0, TAU); ctx.fill(); ctx.stroke();
        ctx.fillStyle = PAV_INK;
        ctx.fillRect(lx + sw - 5 * sc, ly - 1 * sc, 10 * sc, 3 * sc);
        ctx.fillRect(lx + sw - 5 * sc, ly + 25 * sc, 10 * sc, 3 * sc);
      }
    }
    ctx.restore();
  },
};

// ---------- Primeiro Plano: Ato 1 (Rojão-Dragão + Coluna), Ato 2 (3 Aberturas) e Ato 3 (Abóbada Kamuro 100%) ----------
FXD.pavXFront = {
  layer: 'front', life: 8,
  draw(ctx, e, age, env) {
    const M = env.M;
    if (!pavCineOn(M)) { e.life = age; return; }
    const f = pavCineF(env), D = M.fighters[1 - M.cine.a], A = M.fighters[M.cine.a];
    const cx = e.cx !== undefined ? e.cx : D.x;
    const V = pavCineView(ctx);

    // ATO 1 (quadros 18..27): Close dramático na pederneira acendendo o estopim do Rojão-Dragão!
    if (f >= 18 && f < 28) {
      const fk = (f - 18) / 10, fx = lerp(A.x + A.face * 48, D.x, fk), fy = -26;
      pavGlow(ctx, fx, fy, 75, '255,220,120', 0.85);
      pavStar(ctx, fx, fy, 26 * (1 - fk * 0.3), 8, 0.34, PAV_INK, f * 0.5);
      pavStar(ctx, fx, fy, 21 * (1 - fk * 0.3), 8, 0.32, '#ff3b5c', f * 0.5);
      pavStar(ctx, fx, fy, 12, 6, 0.4, '#fff4b8', -f * 0.5);
    }

    // ATO 1 (quadros 25..88): Rojão-Dragão Colossal Listrado + Coluna Grossa de Fumaça Iluminada!
    if (f >= 25 && f < 102) {
      const colFade = f < 88 ? 1 : clamp(1 - (f - 88) / 14, 0, 1);
      const topY = f < 88 ? D.y - 30 : -650;
      ctx.save(); ctx.globalAlpha = colFade;
      // Coluna ascendente de nuvens de fumaça iluminada por dentro pelo jato alaranjado
      const steps = 11;
      for (let i = 0; i <= steps; i++) {
        const u = i / steps, py = lerp(-12, topY + 60, u);
        const r = lerp(42, 18, u) + Math.sin(f * 0.3 + i) * 4;
        const px = cx + Math.sin(u * 6 - f * 0.22) * 14;
        pavCloudBlob(ctx, px, py, r, u > 0.65 ? '#ffd6a6' : '#cfc6dc', '#fff4df', 2.4);
      }
      ctx.restore();
    }

    if (f >= 25 && f < 88) {
      const rx = D.x, ry = D.y - 78;
      ctx.save();
      // Jato colossal de magnésio e chamas na cauda do Rojão-Dragão
      pavGlow(ctx, rx, ry + 78, 110, '255,185,75', 0.92);
      pavInkPoly(ctx, [[rx - 22, ry + 42], [rx + 22, ry + 42], [rx + Math.sin(f * 1.6) * 8, ry + 158]], '#ff3b5c', 2.8);
      pavInkPoly(ctx, [[rx - 12, ry + 42], [rx + 12, ry + 42], [rx, ry + 122]], '#fff4b8', 0);

      // Aletas estabilizadoras de bambu e laca
      pavInkPoly(ctx, [[rx - 22, ry + 14], [rx - 44, ry + 48], [rx - 22, ry + 42]], '#d9a543', 2.4);
      pavInkPoly(ctx, [[rx + 22, ry + 14], [rx + 44, ry + 48], [rx + 22, ry + 42]], '#d9a543', 2.4);

      // Cilindro listrado colossal (vermelho-laca, creme e aros de latão)
      pavInkPoly(ctx, [[rx - 24, ry - 42], [rx + 24, ry - 42], [rx + 24, ry + 42], [rx - 24, ry + 42]], '#f7efe2', 3.0);
      ctx.strokeStyle = '#e83845'; ctx.lineWidth = 9;
      for (const yOff of [-22, 4, 28]) { poly(ctx, [[rx - 22, ry + yOff], [rx + 22, ry + yOff - 12]]); ctx.stroke(); }
      pavInkPoly(ctx, [[rx - 26, ry - 44], [rx + 26, ry - 44], [rx + 26, ry - 35], [rx - 26, ry - 35]], '#d9a543', 2.2);
      pavInkPoly(ctx, [[rx - 26, ry + 35], [rx + 26, ry + 35], [rx + 26, ry + 44], [rx - 26, ry + 44]], '#d9a543', 2.2);

      // Ogiva esculpida de Cabeça de Dragão voltada para o céu!
      pavInkPoly(ctx, [[rx - 28, ry - 44], [rx - 18, ry - 76], [rx, ry - 96], [rx + 18, ry - 76], [rx + 28, ry - 44]], '#e83845', 3.0);
      pavInkPoly(ctx, [[rx - 24, ry - 48], [rx - 38, ry - 70], [rx - 16, ry - 64]], '#ffe596', 2.2);
      pavInkPoly(ctx, [[rx + 24, ry - 48], [rx + 38, ry - 70], [rx + 16, ry - 64]], '#ffe596', 2.2);
      pavInkCircle(ctx, rx - 9, ry - 62, 4.8, '#2ce8a2', 1.8);
      pavInkCircle(ctx, rx + 9, ry - 62, 4.8, '#2ce8a2', 1.8);
      ctx.restore();
    }

    // ATO 2: As 3 Aberturas Pirotécnicas Gigantes e Distintas no alto do céu!
    if (f >= 88 && f <= 138) pavDrawDoublePeony(ctx, cx + 18, -680, (f - 88) / 50, 340);
    if (f >= 134 && f <= 184) pavDrawSaturnShell(ctx, cx - 18, -755, (f - 134) / 50, 360);
    if (f >= 180 && f <= 232) pavDrawCrossetteShell(ctx, cx, -790, (f - 180) / 52, 380);

    // ATO 3 (f >= 244): COROA IMPERIAL DE CEM SÓIS (Grande Shakudama Kamuro cobrindo 100% da largura da tela!)
    if (f >= PAV_X_FINAL && f <= 322) {
      const u = (f - PAV_X_FINAL) / 78, fade = 1 - Math.pow(u, 1.8);
      const apexY = Math.max(V.top * 0.72, -410), halfSpan = V.w * 0.52;
      ctx.save();
      ctx.lineCap = 'round';
      pavGlow(ctx, cx, apexY, 920, '255,220,120', fade * 0.65);

      const strands = 42;
      for (let i = 0; i < strands; i++) {
        const sU = (i / (strands - 1)) * 2 - 1; // -1 .. +1 cobrindo 100% da tela!
        const endX = cx + sU * halfSpan * Ease.o(Math.min(1, u * 2.1));
        const archPeakY = apexY - (1 - sU * sU) * 145 * Ease.o(Math.min(1, u * 2.2));
        const dropY = lerp(apexY, -22 + Math.abs(sU) * 28, Ease.o(Math.min(1, u * 2.1)));
        const ctrlX = lerp(cx, endX, 0.56), ctrlY = archPeakY - 45;

        ctx.globalAlpha = fade * 0.94;
        ctx.strokeStyle = PAV_INK; ctx.lineWidth = (7.8 - u * 3.4);
        ctx.beginPath(); ctx.moveTo(cx + sU * 28, apexY); ctx.quadraticCurveTo(ctrlX, ctrlY, endX, dropY); ctx.stroke();

        ctx.strokeStyle = i % 3 === 0 ? '#fff4b8' : i % 3 === 1 ? '#ffe074' : '#ff8ca3';
        ctx.lineWidth = (4.5 - u * 2.0);
        ctx.beginPath(); ctx.moveTo(cx + sU * 28, apexY); ctx.quadraticCurveTo(ctrlX, ctrlY, endX, dropY); ctx.stroke();

        pavStar(ctx, endX, dropY, (10.5 - u * 4.2), 4, 0.35, '#ffffff', u * 14 + i);
      }
      if (u < 0.45) {
        pavStar(ctx, cx, apexY, 92 * (1 - u / 0.45), 12, 0.36, '#fff4b8', u * 8);
      }
      ctx.restore();
    }
  },
};

Object.assign(FXP.hitTypes, {
  pavXHit: (x, y, dir, big, dmg) => {
    pavHitCore(x, y, dir, dmg, 2, 2.4, 2);
    for (let i = 0; i < 3; i++) {
      Effects.spawn('pavImpactStar', { x: x + (i - 1) * 45, y: -90 - (i % 2) * 30, r: 82, salt: i, n: 12 });
    }
    pavSmoke(x, -20, 18, 400);
    if (pavK4()) {
      Kairos.wave(x, -60, { amp: 44, r: 720, life: 0.55 });
      Kairos.debris('pavStar', x, -80, 16, { speed: 920, size: 11, spread: 180, dir: -90, color: 0xffe394, z: 60, vz: 280, life: 1.6 });
    }
    Camera.shake(20, 0.5);
  },
});

Object.assign(FXP.moves, {
  pavXCall(F, view) {
    const p = pavTipOf(F, view);
    Effects.spawn('ring', { p, r0: 155, r1: 10, w: 5.5, color: '255,244,184', life: 0.28 });
    pavSparks(p[0], p[1], 14, F.pavSalt || 0, { spread: 360, speed: 340 });
  },
});

Object.assign(FXP.events, {
  pavXSetup(e) {
    Effects.spawn('pavXScene', { life: 8, cx: e.cx });
    Effects.spawn('pavXFront', { life: 8, cx: e.cx });
  },
  pavXBonus(e) {
    Effects.spawn('pavShakudamaDouble', { x: e.px, y: e.py });
  },
});

Object.assign(Supreme.extra, {
  pavXNight() {
    if (typeof Music !== 'undefined') Music.duck(0.3, 0.8);
    if (pavK4()) Kairos.grade({ sat: 1.2, tint: [0.96, 0.93, 1.14], contrast: 1.14 }, 5.0, 0.85);
  },
  pavXCloseFlint(e, G, A) {
    Sound.sfx('pavLight', 1);
    if (pavK4()) {
      Kairos.shot({ dur: 0.45, zoom: [[0, 0], [0.16, 0.14], [0.45, 0]], dutch: [[0, 0], [0.16, -2.2 * A.face], [0.45, 0]] });
      Kairos.light(A.x + A.face * 54, -28, [255, 220, 120], 320, 0.35, 0.85);
    }
  },
  pavXIgnite(e, G, A, D) {
    pavSparks(D.x, -18, 20, 0, { spread: 160, speed: 560 });
    pavSmoke(D.x, -10, 12, 300);
    Sound.sfx('pavXLaunch', 1);
    if (pavK4()) Kairos.wave(D.x, -24, { amp: 24, r: 420, life: 0.4 });
    void A;
  },
  pavXShell0(e, G, A, D) {
    ScreenFX.doFlash(0.24, '255,210,115');
    if (pavK4()) { Kairos.shot('bump', { dir: A.face }); Kairos.bloom(0.5, 0.4); }
    void D;
  },
  pavXShell1(e, G, A, D) {
    ScreenFX.doFlash(0.28, '255,59,92');
    if (pavK4()) {
      Kairos.shot('bump', { dir: 1 });
      Kairos.bloom(0.55, 0.45);
      Kairos.light(D.x, -680, [255, 59, 92], 680, 0.55, 0.85);
    }
  },
  pavXShell2(e, G, A, D) {
    ScreenFX.doFlash(0.28, '44,232,162');
    if (pavK4()) {
      Kairos.shot('bump', { dir: -1 });
      Kairos.bloom(0.6, 0.45);
      Kairos.light(D.x, -755, [44, 232, 162], 700, 0.55, 0.85);
    }
  },
  pavXShell3(e, G, A, D) {
    ScreenFX.doFlash(0.28, '196,92,255');
    if (pavK4()) {
      Kairos.shot('bump', { dir: 1 });
      Kairos.bloom(0.62, 0.45);
      Kairos.light(D.x, -790, [196, 92, 255], 720, 0.55, 0.85);
    }
  },
  pavXFinaleAim(e, G, A, D) {
    Sound.sfx('pavWhistle', 0.95, { pitch: 0.85 });
    if (pavK4()) {
      Kairos.ramp(0.36, 0.3);
      Kairos.blur(D.x, D.y - 90, 0.48, 0.35);
      Kairos.light(A.x, A.y - 90, [255, 240, 180], 420, 0.4, 0.9);
    }
  },
  pavXFinaleBoom(e, G, A) {
    ScreenFX.doFlash(0.52, '255,244,184');
    if (pavK4()) {
      Kairos.impactFrame(3, { ink: [18, 12, 24], paper: [255, 244, 184] });
      Kairos.shot('final', { dir: A.face });
      Kairos.bloom(0.9, 0.7);
      Kairos.light(A.x, -420, [255, 220, 120], 950, 0.8, 0.95);
    }
  },
  pavXSettle() {
    if (typeof Music !== 'undefined') Music.duck(1, 1.1);
    if (pavK4()) Kairos.grade({ sat: 1, tint: [1, 1, 1], contrast: 1 }, 1, 0.8);
  },
});
