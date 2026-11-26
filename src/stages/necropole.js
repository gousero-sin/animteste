// Necrópole Dourada: vale egípcio ao entardecer. O céu e as peças de pedra ficam aqui; a areia, as ruínas e o primeiro
// plano têm arquivos próprios (necropole-sand/-ruin/-front). Música em maqam Hijaz com ritmo saidi, em necropole-song.js.
'use strict';

const NECRO_SUN = { r: 0.37, up: 0.4, x: 0.05, drift: 0.03 };   // frações da altura da vista
const NECRO_RING = { from: 1.02, to: 1.42 };                     // trecho da saída da lua com o anel de diamante
const NECRO_FAR_OBELISKS = [[-420, 260], [430, 310], [1080, 240], [-1130, 280]];

// forma própria das peças 3D: bloco lascado e escaravelho
if (typeof Kairos !== 'undefined') {
  Kairos.defineKind('necroBloco', T => {
    const s = new T.Shape();
    s.moveTo(-0.72, -0.5); s.lineTo(0.58, -0.64); s.lineTo(0.78, 0.3); s.lineTo(0.22, 0.62); s.lineTo(-0.2, 0.42); s.lineTo(-0.66, 0.54);
    s.closePath();
    return new T.ExtrudeGeometry(s, { depth: 0.72, bevelEnabled: false });
  });
  Kairos.defineKind('necroEscaravelho', T => {
    const s = new T.Shape();
    s.absellipse(0, -0.1, 0.56, 0.78, 0, Math.PI * 2, false, 0);
    const head = new T.Shape();
    head.absellipse(0, 0.84, 0.3, 0.24, 0, Math.PI * 2, false, 0);
    return new T.ExtrudeGeometry([s, head], { depth: 0.26, bevelEnabled: false, curveSegments: 7 });
  });
}

function necroIsLive(V) { return typeof Display === 'undefined' || !Display.view || V === Display.view; }

function necroFloorY(cam, V) { return V.y + V.h / 2 + cam.oy + (0 - cam.y) * cam.s; }

function necroSunAt(cam, V) {
  const R = V.h * NECRO_SUN.r;
  return { x: V.x + V.w * (0.5 + NECRO_SUN.x) - cam.x * cam.s * NECRO_SUN.drift, y: necroFloorY(cam, V) - V.h * NECRO_SUN.up, R };
}

function necroSunWorld() {
  const F = NecroFg;
  if (!F.cam || !F.V) return [0, -500];
  const S = necroSunAt(F.cam, F.V);
  return [F.cam.x + (S.x - F.V.x - F.V.w / 2 - F.cam.ox) / F.cam.s, F.cam.y + (S.y - F.V.y - F.V.h / 2 - F.cam.oy) / F.cam.s];
}

// céu inteiro pré-pintado (base mais faixa de pôr do sol), opaco e sem filtro: copiar é mais barato que dois gradientes
function necroSkySprite(V) {
  const h = Math.round(V.h * 1.8), fy = Math.round(V.h * 1.4);
  return necroSprite('ceu' + h, 0, 0, 2, h, 1, c => {
    const g = c.createLinearGradient(0, 0, 0, fy);
    g.addColorStop(0, rgbStr([120, 58, 66]));
    g.addColorStop(0.38, rgbStr([146, 76, 74]));
    g.addColorStop(0.7, rgbStr([222, 138, 96]));
    g.addColorStop(0.92, rgbStr([250, 196, 134]));
    g.addColorStop(1, rgbStr([254, 222, 166]));
    c.fillStyle = g;
    c.fillRect(0, 0, 2, h);
  });
}

// no eclipse o céu cai, mas a linha do horizonte continua acesa, como num eclipse real
function necroSkyWash(ctx, cam, V, amt) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const fy = necroFloorY(cam, V), S = necroSkySprite(V), top = Math.round(fy - V.h * 1.4);
  if (S.cv) {
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(S.cv, V.x, top, V.w, S.h);
    ctx.imageSmoothingEnabled = true;
  }
  if (amt < 0.01) return;
  const d = ctx.createLinearGradient(0, V.y, 0, fy);
  d.addColorStop(0, rgbStr(NECRO_C.plum, 0.94 * amt));
  d.addColorStop(0.52, `rgba(78,30,48,${0.82 * amt})`);
  d.addColorStop(0.84, `rgba(196,74,36,${0.6 * amt})`);
  d.addColorStop(1, `rgba(248,150,70,${0.28 * amt})`);
  ctx.fillStyle = d;
  ctx.fillRect(V.x, V.y, V.w, V.h);
  necroStars(ctx, V, fy, amt);
}

function necroStars(ctx, V, fy, amt) {
  const rr = rng(901);
  ctx.fillStyle = `rgba(255,236,200,${0.9 * amt * amt})`;
  for (let i = 0; i < 46; i++) {
    const x = V.x + rr() * V.w, y = V.y + rr() * (fy - V.y) * 0.62, s = (0.8 + rr() * 1.8) * V.h / 1080;
    ctx.fillRect(x, y, s, s);
  }
}

// disco e halo numa folha do tamanho exato: blit sem escala em posição inteira
function necroSunSprite(R) {
  const r = Math.round(R), out = r * 1.7;
  return necroSprite('sol' + r, -out, -out, out * 2, out * 2, 1, c => {
    const halo = c.createRadialGradient(0, 0, r * 0.8, 0, 0, out);
    halo.addColorStop(0, 'rgba(255,214,140,0.62)');
    halo.addColorStop(1, 'rgba(255,170,90,0)');
    c.fillStyle = halo;
    c.fillRect(-out, -out, out * 2, out * 2);
    const g = c.createRadialGradient(-r * 0.14, -r * 0.2, r * 0.1, 0, 0, r);
    g.addColorStop(0, '#fff6d8'); g.addColorStop(0.55, '#ffe09a'); g.addColorStop(1, '#fbae5e');
    c.fillStyle = g;
    c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(190,84,44,0.5)'; c.lineWidth = Math.max(1, r * 0.012);
    c.stroke();
  });
}

function necroSunDisc(ctx, S, amt) {
  if (amt > 0.98) return; // coberto: a coroa vem depois, por cima do véu
  ctx.globalAlpha = 1;
  necroBlit(ctx, necroSunSprite(S.R), Math.round(S.x), Math.round(S.y));
}

const necroMoonX = (S, u) => S.x + (1 - u) * S.R * 2.3;

function necroMoonDisc(ctx, S, u) {
  if (u <= 0.001 || u >= 1.999) return;
  // num céu claro a lua não aparece: só vira disco escuro enquanto o céu cai
  ctx.fillStyle = rgbStr(NECRO_C.plum, Math.min(1, necroEclAmount(u) * 2.4));
  ctx.beginPath(); ctx.arc(necroMoonX(S, u), S.y + (1 - u) * S.R * 0.2, S.R * 0.985, 0, TAU); ctx.fill();
}

// coroa e anel de diamante: luz por cima do véu, como o clarão que estoura a lente
function necroCorona(ctx, S, u, amt) {
  if (amt > 0.55) {
    const k = (amt - 0.55) / 0.45, rr = rng(733);
    const g = ctx.createRadialGradient(S.x, S.y, S.R * 0.97, S.x, S.y, S.R * 1.7);
    g.addColorStop(0, `rgba(255,246,220,${0.96 * k})`);
    g.addColorStop(0.12, `rgba(255,206,130,${0.62 * k})`);
    g.addColorStop(1, 'rgba(255,140,60,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(S.x, S.y, S.R * 1.7, 0, TAU); ctx.arc(S.x, S.y, S.R * 0.97, 0, TAU, true); ctx.fill();
    ctx.strokeStyle = `rgba(255,232,180,${0.6 * k})`; ctx.lineWidth = Math.max(1, S.R * 0.009); ctx.lineCap = 'round';
    for (let i = 0; i < 34; i++) {
      const a = rr() * TAU, r0 = S.R * 1.0, r1 = S.R * (1.12 + rr() * 0.8);
      ctx.beginPath(); ctx.moveTo(S.x + Math.cos(a) * r0, S.y + Math.sin(a) * r0); ctx.lineTo(S.x + Math.cos(a + 0.04) * r1, S.y + Math.sin(a + 0.04) * r1); ctx.stroke();
    }
  }
  if (u > NECRO_RING.from && u < NECRO_RING.to) necroDiamondRing(ctx, S, necroMoonX(S, u), u);
}

// o primeiro raio de volta: ponto quase branco na borda, com clarão de lente na horizontal
function necroDiamondRing(ctx, S, mx, u) {
  const k = Math.pow(Math.sin(((u - NECRO_RING.from) / (NECRO_RING.to - NECRO_RING.from)) * Math.PI), 0.6);
  const x = S.x + (S.x > mx ? 1 : -1) * S.R * 0.97, r = S.R * 0.62 * k;
  const g = ctx.createRadialGradient(x, S.y, 0, x, S.y, r);
  g.addColorStop(0, `rgba(255,255,244,${k})`); g.addColorStop(0.16, `rgba(255,240,190,${0.9 * k})`); g.addColorStop(0.45, `rgba(255,190,100,${0.36 * k})`); g.addColorStop(1, 'rgba(255,170,80,0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(x, S.y, r, 0, TAU); ctx.fill();
  const w = S.R * 1.5 * k, h = Math.max(1.5, S.R * 0.012);
  ctx.fillStyle = `rgba(255,244,210,${0.85 * k})`;
  ctx.beginPath(); ctx.moveTo(x - w, S.y); ctx.quadraticCurveTo(x, S.y - h, x + w, S.y); ctx.quadraticCurveTo(x, S.y + h, x - w, S.y); ctx.fill();
}

// fiapos de nuvem em nanquim que cruzam o disco
function necroClouds(ctx, V, S, time, amt) {
  const rr = rng(557), K = V.h / 1080;
  ctx.fillStyle = `rgba(126,62,62,${0.34 * (1 - amt * 0.6)})`;
  for (let i = 0; i < 11; i++) {
    const span = V.w + 900 * K, x = V.x + ((rr() * span + time * (5 + i * 1.6) * K) % span) - 450 * K;
    const y = S.y - S.R * (1.05 - rr() * 1.5), w = (160 + rr() * 460) * K, h = (2.5 + rr() * 8) * K;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + w * 0.5, y - h, x + w, y);
    ctx.quadraticCurveTo(x + w * 0.5, y + h * 0.5, x, y);
    ctx.fill();
  }
}

function necroFarLayers(ctx, cam, V) {
  parallaxLayer(ctx, cam, V, 0.1, () => {
    necroPyramid(ctx, 780, 300, 310, 0.88);
    necroPyramid(ctx, 300, 180, 188, 0.8);
    necroPyramid(ctx, -1040, 330, 340, 0.88);
    necroDunePair(ctx, { seed: 11, top: -128, low: -30, step: 40, lit: [228, 158, 112], dark: [190, 118, 90], shift: 26 }, -3400, 3400);
  });
  parallaxLayer(ctx, cam, V, 0.2, () => {
    for (const [x, h] of NECRO_FAR_OBELISKS) {
      ctx.fillStyle = 'rgba(176,104,80,0.86)';
      necroPoly(ctx, [[x - 15, 10], [x + 15, 10], [x + 9, -h], [x, -h - 22], [x - 9, -h]]); ctx.fill();
    }
    necroDunePair(ctx, { seed: 23, top: -112, low: -24, step: 40, lit: [232, 170, 118], dark: [186, 116, 84], shift: 34 }, -3200, 3200);
  });
}

const NECRO_PYLON = { p: 0.46, x: 690, k: 0.84 };

function necroPylonFlags(ctx, time) {
  ctx.lineCap = 'round';
  for (const x of [-322, -196, 196, 322]) {
    ctx.strokeStyle = 'rgba(120,70,54,0.9)'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(x, -420); ctx.lineTo(x, -590); ctx.stroke();
    ctx.fillStyle = 'rgba(186,84,62,0.9)';
    ctx.beginPath(); ctx.moveTo(x, -588);
    for (let i = 1; i <= 8; i++) ctx.lineTo(x + i * 10, -588 + i * 1.8 + Math.sin(time * 6 - i * 0.9 + x) * i * 1.3);
    for (let i = 8; i >= 1; i--) ctx.lineTo(x + i * 10, -562 - i * 0.6 + Math.sin(time * 6 - i * 0.9 + x) * i * 1.3);
    ctx.lineTo(x, -556); ctx.closePath(); ctx.fill();
  }
}

function necroMidLayers(ctx, cam, V, time) {
  parallaxLayer(ctx, cam, V, NECRO_COLOSSUS.p, () => {
    necroDrawColossus(ctx);
    necroDunePair(ctx, { seed: 37, top: -118, low: -34, step: 36, lit: [236, 182, 124], dark: [176, 112, 76], shift: 40 }, -2800, 2800);
  });
  parallaxLayer(ctx, cam, V, NECRO_PYLON.p, () => {
    ctx.save();
    ctx.translate(NECRO_PYLON.x, 0); ctx.scale(NECRO_PYLON.k, NECRO_PYLON.k);
    necroPylonFlags(ctx, time);
    necroBlit(ctx, necroSprite('pilono', -420, -470, 840, 490, 1.6, necroPaintPylon));
    ctx.restore();
    necroDunePair(ctx, { seed: 49, top: -82, low: -12, step: 32, lit: [239, 200, 145], dark: [190, 132, 88], shift: 36 }, -2400, 2400);
  });
}

function necroNearLayers(ctx, cam, V, live) {
  parallaxLayer(ctx, cam, V, 0.72, () => {
    necroDrawColumns(ctx);
    necroDunePair(ctx, { seed: 61, top: -50, low: -4, step: 30, lit: [238, 202, 148], dark: [202, 150, 100], shift: 22 }, -2000, 2000);
  });
  parallaxLayer(ctx, cam, V, NECRO_OB.p, () => {
    necroDrawObelisk(ctx, live);
    necroDrift(ctx, NECRO_OB.x, 118, 34);
    if (live && NecroRuin.tip && NecroRuin.tip.state > 0) necroDrift(ctx, NecroRuin.tip.x - 186, 150, 30);
  });
}

// monte de areia acumulado no pé da pedra
function necroDrift(ctx, x, w, h) {
  ctx.fillStyle = rgbStr(NECRO_C.sand);
  ctx.beginPath();
  ctx.moveTo(x - w * 1.5, 8);
  ctx.quadraticCurveTo(x - w * 0.7, 2, x - w * 0.3, -h);
  ctx.quadraticCurveTo(x + w * 0.2, -h * 1.1, x + w * 0.7, -h * 0.3);
  ctx.quadraticCurveTo(x + w * 1.1, 2, x + w * 1.6, 8);
  ctx.closePath();
  ctx.fill();
}

// por cima de tudo que é pedra: o eclipse apaga o vale do alto para baixo, e as brasas acendem por cima dele
function necroDuskVeil(ctx, cam, V, amt) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const fy = necroFloorY(cam, V), g = ctx.createLinearGradient(0, V.y, 0, fy);
  g.addColorStop(0, `rgba(30,14,34,${0.64 * amt})`);
  g.addColorStop(0.7, `rgba(84,30,40,${0.5 * amt})`);
  g.addColorStop(1, `rgba(170,70,40,${0.12 * amt})`);
  ctx.fillStyle = g;
  ctx.fillRect(V.x, V.y, V.w, V.h);
}

function necroLitLayers(ctx, cam, V, amt) {
  parallaxLayer(ctx, cam, V, NECRO_COLOSSUS.p, () => {
    if (amt < 0.02) return;
    ctx.save(); ctx.translate(NECRO_COLOSSUS.x, -26); ctx.rotate(NECRO_COLOSSUS.tilt);
    necroColossusEyes(ctx, amt);
    ctx.restore();
  });
  parallaxLayer(ctx, cam, V, 0.72, () => necroColumnsLit(ctx));
  parallaxLayer(ctx, cam, V, NECRO_OB.p, () => necroObeliskLit(ctx));
}

function necroStageArt(ctx, cam, V, time) {
  const live = necroIsLive(V), u = live ? necroEclShown() : 0, amt = necroEclAmount(u), S = necroSunAt(cam, V);
  necroSkyWash(ctx, cam, V, amt);
  necroSunDisc(ctx, S, amt);
  necroMoonDisc(ctx, S, u);
  necroClouds(ctx, V, S, time, amt);
  necroFarLayers(ctx, cam, V);
  necroMidLayers(ctx, cam, V, time);
  necroNearLayers(ctx, cam, V, live);
  if (live) {
    if (amt > 0.01) { necroDuskVeil(ctx, cam, V, amt); necroCorona(ctx, S, u, amt); }
    necroLitLayers(ctx, cam, V, amt);
  }
}

// ---------- chão ----------
const NECRO_RIPPLES = (() => {
  const rr = rng(4021), out = [];
  for (let i = 0; i < 90; i++) {
    const d = rr(), y = 4 + d * d * 300, len = 170 + rr() * 300 * (0.5 + d);
    out.push({ x: -1500 + rr() * 3000, y, len, amp: 0.8 + d * 2.6, ph: rr() * TAU, tone: rr() < 0.55 ? 0 : 1 });
  }
  return out;
})();
const NECRO_RUBBLE = (() => {
  const rr = rng(3307), out = [];
  for (let i = 0; i < 12; i++) out.push({ x: -1040 + i * 180 + rr() * 120, y: 16 + rr() * 110, w: 16 + rr() * 34, h: 8 + rr() * 16, rot: (rr() - 0.5) * 0.5, glyph: i % 3 === 0 ? NECRO_GLYPH_NAMES[(rr() * NECRO_GLYPH_NAMES.length) | 0] : null });
  return out;
})();

function necroFloorBase(ctx, cam, V) {
  const hw = V.w / 2 / cam.s + 260, bottom = V.h / cam.s + 200;
  const g = ctx.createLinearGradient(0, -6, 0, 300);
  g.addColorStop(0, rgbStr(NECRO_C.sand, 0));
  g.addColorStop(0.03, rgbStr(NECRO_C.sand));
  g.addColorStop(0.55, rgbStr([226, 182, 126]));
  g.addColorStop(1, rgbStr([196, 146, 96]));
  ctx.fillStyle = g;
  ctx.fillRect(cam.x - hw, -6, hw * 2, bottom);
}

function necroFloorRipples(ctx, time, x0, x1) {
  ctx.lineCap = 'round';
  for (let tone = 0; tone < 2; tone++) {
    ctx.strokeStyle = tone ? rgbStr(NECRO_C.sandLit, 0.62) : rgbStr(NECRO_C.sandDeep, 0.3);
    ctx.lineWidth = tone ? 1.6 : 2.1;
    ctx.beginPath();
    for (const r of NECRO_RIPPLES) {
      if (r.tone !== tone) continue;
      const x = r.x + time * 2.4;
      if (x + r.len < x0 || x > x1) continue;
      const off = tone ? 2 : 0;
      ctx.moveTo(x, r.y + off);
      for (let k = 1; k <= 7; k++) ctx.lineTo(x + (r.len * k) / 7, r.y + off + Math.sin(k * 0.8 + r.ph) * r.amp);
    }
    ctx.stroke();
  }
}

// entulho meio enterrado no plano da luta
function necroFloorRubble(ctx, x0, x1) {
  for (const q of NECRO_RUBBLE) {
    if (q.x + 60 < x0 || q.x - 60 > x1) continue;
    ctx.save();
    ctx.translate(q.x, q.y); ctx.rotate(q.rot);
    ctx.fillStyle = rgbStr(NECRO_C.sandDeep, 0.5);
    ctx.beginPath(); ctx.ellipse(q.w * 0.5, q.h * 0.6, q.w * 1.2, q.h * 0.46, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = rgbStr(NECRO_C.stone);
    necroPoly(ctx, [[-q.w, q.h * 0.5], [-q.w * 0.84, -q.h], [q.w * 0.7, -q.h * 1.1], [q.w, q.h * 0.5]]); ctx.fill();
    ctx.fillStyle = rgbStr(NECRO_C.stoneDeep, 0.72);
    necroPoly(ctx, [[q.w * 0.7, -q.h * 1.1], [q.w * 1.2, -q.h * 0.4], [q.w * 1.28, q.h * 0.5], [q.w, q.h * 0.5]]); ctx.fill();
    if (q.glyph) necroGlyph(ctx, q.glyph, -q.w * 0.06, -q.h * 0.26, Math.min(q.w, q.h) * 0.5, rgbStr(NECRO_C.carve, 0.8));
    ctx.fillStyle = rgbStr(NECRO_C.sand);
    ctx.beginPath(); ctx.ellipse(0, q.h * 0.72, q.w * 1.5, q.h * 0.3, 0, 0, TAU); ctx.fill();
    ctx.restore();
  }
}

function necroStageFloor(ctx, time, cam, V) {
  const S = NecroSand, hw = V.w / 2 / cam.s;
  necroFgView(cam, V);
  S.x0 = cam.x - hw; S.x1 = cam.x + hw;
  if (!S.ready) S.reset();
  necroFloorBase(ctx, cam, V);
  necroFloorRipples(ctx, time, S.x0 - 100, S.x1 + 100);
  necroFloorRubble(ctx, S.x0 - 100, S.x1 + 100);
  necroDrawRibbons(ctx, time, cam.x);
  necroDrawVeils(ctx, time, cam.x, hw);
  necroDrawMarks(ctx);
  necroDrawShocks(ctx);
  necroDrawGrains(ctx, false);
  necroDrawPuffs(ctx, false);
}

function necroStageFront(ctx, time, cam, V) {
  if (!NecroSand.ready) NecroSand.reset();
  necroDrawGrains(ctx, true);
  necroDrawPuffs(ctx, true);
  necroDrawFg(ctx, cam, V, time);
}

// ---------- reação aos eventos da luta ----------
function necroImpact(x, y, power, gustK = 0) {
  necroFgJolt(x, y, power);
  if (gustK) { NecroSand.gust += gustK; Kairos.gust(x, gustK * 3, 620); }
}

function necroOnHit(e) {
  const big = e.big || 0;
  if (e.ko) { necroEclipse(1); necroIgnite(e.px, e.py, 1.1); necroDamage(3, e.px); necroImpact(e.px, e.py, 1.8, 240); return; }
  if (big >= 2) { necroIgnite(e.px, e.py, 1); necroDamage(0.7, e.px); necroImpact(e.px, e.py, 1, 120); necroRaise(e.px, 0.3, e.dir || 0); }
  else if (big === 1) { necroIgnite(e.px, e.py, 0.42); necroDamage(0.18, e.px); necroImpact(e.px, e.py, 0.45); }
  else necroImpact(e.px, e.py, 0.14);
}

function necroFall(e, k, dmg) {
  const p = clamp((e.v || 700) / 1000, 0.5, 1.5) * k;
  necroRaise(e.x, p);
  necroDamage(dmg, e.x);
  necroIgnite(e.x, -40, 0.32 + p * 0.3);
  necroImpact(e.x, -10, p * 0.9, 90 * p);
}

function necroStageEvent(e) {
  switch (e.type) {
    case 'hit': necroOnHit(e); break;
    case 'groundBounce': necroFall(e, 0.9, 1.5); break;
    case 'knockdown': necroFall(e, 0.8, 1); break;
    case 'koLand': necroFall(e, 1.25, 2); break;
    case 'land': if ((e.v || 0) > 720) necroRaise(e.x, 0.26); break;
    case 'dash': if (e.y > -4) necroRaise(e.x, 0.12, -(e.dir || 1)); break;
    case 'wallBounce': {
      const y = (e.y || 0) - 100;
      necroWallCrack(e.side, y, 1.6);
      necroDamage(2, e.side * WALL_FACE);
      necroIgnite(e.side * WALL_FACE, y, 0.8);
      necroImpact(e.side * WALL_FACE, y, 1.2, 150);
      Kairos.debris('necroBloco', e.side * WALL_FACE, y, 5, { dir: e.side > 0 ? 180 : 0, spread: 70, speed: 420, size: 10, colors: NECRO_STONE_COLORS });
      break;
    }
    case 'wallHit': necroIgnite(e.x || 0, e.py || -100, 0.4); break;
    case 'cineHit': necroIgnite(e.px, e.py, 0.5); necroImpact(e.px, e.py, 0.6); break;
    case 'cineFinal': necroEclipse(1); necroDamage(4, e.px); necroIgnite(e.px, e.py, 1.2); necroImpact(e.px, e.py, 2, 300); necroRaise(e.px, 1.6, e.dir || 0); break;
    case 'roundStart': necroEclipseEnd(); break;
    case 'superFlash': NecroSand.gust += 200; necroIgnite(e.x, (e.y || 0) - 110, 0.7); necroImpact(e.x, -110, 0.7); break;
    default: break;
  }
}

// a corrida levanta areia atrás de quem corre
function necroRunDust(G, dt) {
  if (!G || !G.M) return;
  for (const F of G.M.fighters) {
    if (F.y < -4 || Math.abs(F.vx) < 280) continue;
    if (Math.random() < dt * 9) {
      const back = -Math.sign(F.vx);
      necroSpawnPuff(F.x + back * 14, -6, { vx: back * 60, vy: -40 - Math.random() * 50, r: 12 + Math.random() * 10, gr: 40, life: 0.5, a: 0.5 });
      necroThrowGrain(F.x, -3, back * (60 + Math.random() * 180), -(120 + Math.random() * 180), Math.random() * 20);
    }
  }
}

function necroStageStep(dt, G) {
  const live = !(G && G.M && G.M.hitstop > 0);
  necroSandStep(dt, G, live);
  necroRuinStep(dt, G, live);
  necroFgStep(dt, live);
  if (live) necroRunDust(G, dt);
}

function necroStageReset() {
  NecroSand.reset();
  NecroRuin.reset();
  NecroEcl.reset();
  NecroFg.reset();
}

defineStage({
  id: 'necropole', name: 'Necrópole Dourada', glyph: '墓',
  sky: [[132, 66, 70], [250, 196, 134]], ink: [150, 100, 64],
  weather: null, wind: NECRO_WIND, music: 'necropole',
  ownSky: true, // o céu pré-pintado cobre a vista inteira: o céu padrão do Biombo ficaria escondido
  art: necroStageArt,
  wall(ctx, s, x0) { necroDrawWall(ctx, s, x0); },
  floor: necroStageFloor,
  front: necroStageFront,
  step: necroStageStep,
  onEvent: necroStageEvent,
  reset: necroStageReset,
});
