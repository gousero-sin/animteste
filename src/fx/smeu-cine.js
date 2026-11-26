// Banquete do Rio das Lanternas: o supremo do Smeu. A luz acaba e o palco vira um rio raso e escuro que espelha o céu do
// crepúsculo; centenas de lanternas de lótus acendem na água em ondas que saem dos pés dele; ao longe passa uma balsa de
// lanternas e, bem no horizonte, uma fileira de janelas acesas corre rente à água. O Smeu cresce até o céu, afundado no rio
// até a cintura; a lanterna rasga numa boca de ouro e ele inspira tudo (lanternas, papel-moeda, a água e o oponente). Dentro
// dele: um corredor de costelas de bambu e lanternas vermelhas, papel-moeda flutuando e o oponente girando; quatro mordidas
// fecham os dentes de papel. Ele cospe o oponente num gêiser de moedas e pássaros de papel, encolhe de volta, faminto, e o
// rio baixa. Tudo é apresentação; o roteiro e o dano estão em CINE.smuBanquet (moves/smeu-special.js).
'use strict';

const SMU_XG_K = 4.2;               // tamanho do gigante no auge (vezes o Smeu): a lanterna e as mãos cabem no quadro aberto
const SMU_XG_HOR = -150;            // horizonte do rio, no mundo
const SMU_XG_WL = -60;              // linha d'água do gigante (ele fica mais longe que os lutadores)
const SMU_XG_N = 230;               // lanternas de lótus no rio
const SMU_XG_MOUTH_Y = -330;        // altura da boca na sucção (o roteiro leva o engolido até ela no quadro 186); a lanterna
                                    // e as mãos erguidas ficam abaixo das faixas de cinema no plano aberto
const SMU_XG_NEAR = 120;            // o rio perto da câmera (as lanternas mais próximas)
const SMU_XG_POSES = {
  rise: { hip: [0, -92], ln: -4, hd: -10, hF: [62, -72], hB: [-60, -68], fF: [14, 0], fB: [-16, 0], aux: 1, nk: 1 },
  inhale: { hip: [0, -90], ln: 16, hd: 18, hF: [74, -6], hB: [44, -18], fF: [14, 0], fB: [-16, 0], aux: 2, nk: 2 },
  spit: { hip: [0, -92], ln: -16, hd: -40, hF: [54, -66], hB: [-52, -60], fF: [14, 0], fB: [-16, 0], aux: 2, nk: 2 },
  slump: { hip: [0, -84], ln: 22, hd: 26, hF: [24, 24], hB: [-4, 30], fF: [14, 0], fB: [-16, 0], aux: 0, nk: 0 },
};
let smuXS = null, smuXGP = null, smuXSpr = null;

// quadro do banquete: o da cinemática enquanto ela dura; depois continua contando (o rio baixando)
function smuXFrame(env) {
  const c = env.M && env.M.cine;
  if (c && c.id === 'smuBanquet') { if (smuXS) { smuXS.lastF = c.f; smuXS.lastT = env.time; } return c.f; }
  if (!smuXS || smuXS.lastF === undefined) return -1;
  return smuXS.lastF + (env.time - smuXS.lastT) * 60;
}
function smuXSprites() {
  if (smuXSpr) return smuXSpr;
  const c = document.createElement('canvas');
  c.width = 80; c.height = 64;
  smuLotus(c.getContext('2d'), 40, 44, 16, 0, 1, 0, CHARS.smeu.look);
  const rr = rng(9137), field = [];
  for (let i = 0; i < SMU_XG_N; i++) field.push({ d: Math.pow(rr(), 0.75), u: rr() * 2 - 1, ph: rr() * TAU, eat: rr() < 0.55, sp: 0.5 + rr() });
  field.sort((a, b) => b.d - a.d);
  smuXSpr = { lotus: c, field, glow: SpriteCache.soft(255, 184, 92), gold: SpriteCache.soft(255, 220, 140) };
  return smuXSpr;
}
function smuXPoses() {
  if (smuXGP) return smuXGP;
  const C = CHARS.smeu;
  smuXGP = {};
  for (const k in SMU_XG_POSES) {
    const r = resolvePose(SMU_XG_POSES[k], C.lib), P = Float32Array.from(C.seed);
    for (let i = 0; i < NP; i++) if (!Number.isNaN(r.v[i])) P[i] = r.v[i];
    smuXGP[k] = P;
  }
  return smuXGP;
}
const smuXMouthPt = Sk => smuLanternPt(smuLanternAt(Sk), Sk.R.hr, 0.1, -0.5);
const smuXTo = (env, x, y) => Camera.toScreen(env.V, env.cam, x, y);

// ---------- o gigante ----------
// tamanho, pose, âncora, boca, luz e expressão pelo quadro: cresce (96–136), rasga (136–148), inspira (150–190), some lá
// dentro (190–270), cospe (270–294), encolhe e some (294–316). O esqueleto é o do Smeu no tamanho do rig, na origem; o
// desenho entra numa escala do canvas (smuXDrawGiant), então o contorno de tinta engrossa junto com ele
function smuXGiant(f, t) {
  const S = smuXS;
  if (!S || f < 96 || f > 318 || (f >= 190 && f < 270)) return null;
  const PP = smuXPoses(), face = S.face, R = CHARS.smeu.R;
  const grow = Ease.o(clamp((f - 96) / 40, 0, 1)), shrink = Ease.io(clamp((f - 294) / 22, 0, 1));
  const K = f < 294 ? 1 + (SMU_XG_K - 1) * grow : lerp(SMU_XG_K, 1.6, shrink);
  let A = PP.rise, B = PP.inhale, w = Ease.sine(clamp((f - 140) / 16, 0, 1));
  if (f >= 270) { A = PP.spit; B = PP.slump; w = shrink; }
  const P = new Float32Array(NP);
  for (let i = 0; i < NP; i++) P[i] = lerp(A[i], B[i], w);
  P[PX.ln] += Math.sin(t * 1.3) * 2.5; P[PX.hd] += Math.sin(t * 1.3 + 0.8) * 3;
  P[PX['hF.1']] += Math.sin(t * 1.6) * 5; P[PX['hB.1']] += Math.sin(t * 1.6 + 1.4) * 5;
  // a sucção: as mãos recolhem em concha para a boca
  if (f >= 150 && f < 190) {
    const s = Ease.io(clamp((f - 156) / 30, 0, 1));
    P[PX['hF.0']] = lerp(P[PX['hF.0']], 46, s); P[PX['hF.1']] = lerp(P[PX['hF.1']], -50, s);
    P[PX['hB.0']] = lerp(P[PX['hB.0']], 30, s); P[PX['hB.1']] = lerp(P[PX['hB.1']], -62, s);
  }
  P[PX.glow] = 1; P[PX.vis] = 1;
  let X, Y;
  if (f < 270) {
    // cresce a partir do Smeu pequeno e afunda no rio até a boca da sucção ficar onde o roteiro leva o oponente
    if (!S.inAt) { const m = smuXMouthPt(solvePose(PP.inhale, R, 0, 0, face)); S.inAt = [S.mx - m[0] * SMU_XG_K, SMU_XG_MOUTH_Y - m[1] * SMU_XG_K]; }
    const a = (K - 1) / (SMU_XG_K - 1);
    X = lerp(S.ax, S.inAt[0], a); Y = lerp(0, S.inAt[1], a);
  } else {
    // ao cuspir, a boca fica onde o engolido chegou subindo pela garganta
    if (!S.spitAt) { const m = smuXMouthPt(solvePose(PP.spit, R, 0, 0, face)); S.spitAt = [S.mx - m[0] * SMU_XG_K, -326 - m[1] * SMU_XG_K]; }
    const a = (K - 1.6) / (SMU_XG_K - 1.6);
    X = lerp(S.ax, S.spitAt[0], a); Y = lerp(0, S.spitAt[1], a);
  }
  const S1 = solvePose(P, R, 0, 0, face);
  S1.k = 1; S1.smuWave = t;          // o véu estático ondula (draw-smeu.js)
  // boca: rasga, fica aberta na sucção, fecha no gole; reabre para cuspir
  let mouth = 0;
  if (f < 190) mouth = f < 136 ? 0 : f < 148 ? Ease.o((f - 136) / 12) : f < 186 ? 1 : 1 - (f - 186) / 4;
  else mouth = f < 276 ? lerp(0.5, 1, (f - 270) / 6) : f < 290 ? 1 : Math.max(0.15, 1 - (f - 290) / 10);
  const grin = f < 136 ? clamp((f - 104) / 24, 0, 1) : f < 294 ? 1 : 1 - shrink, anx = f >= 294 ? shrink : 0;
  const light = f < 294 ? clamp(0.8 + grow * 0.4, 0, 1.2) - (f >= 150 && f < 190 ? Math.abs(Math.sin(t * 17)) * 0.18 : 0) : lerp(1.2, 0.45, shrink);
  const ex = { light, mouth: clamp(mouth, 0, 1), tears: [], expr: [Math.max(0, 1 - grin - anx), anx, grin, 0], tassel: { ready: false }, necklace: { ready: false }, lotus: { ready: false }, smoke: [], full: 90, bulge: 0, gulp: 0 };
  const alpha = f < 112 ? clamp((f - 96) / 14, 0, 1) : f < 296 ? 1 : 1 - Ease.i2(clamp((f - 296) / 18, 0, 1));
  const W = p => [X + p[0] * K, Y + p[1] * K], L1 = smuLanternAt(S1);
  return { S1, K, X, Y, ex, alpha, mouth: W(smuXMouthPt(S1)), lantern: W(L1.c), hrW: R.hr * K, hipW: W(S1.hip), neckW: W(S1.neck), twW: R.tw * K, water: lerp(0, SMU_XG_WL, clamp((K - 1) / 1.5, 0, 1)) };
}
// desenha o gigante (inteiro ou só a cabeça) na escala dele
function smuXDrawGiant(ctx, G, t, part) {
  const look = CHARS.smeu.look;
  ctx.save(); ctx.translate(G.X, G.Y); ctx.scale(G.K, G.K);
  if (part === 'lantern') smuLantern(ctx, G.S1, look, G.ex, t, 1);
  else smuDrawStatic(ctx, G.S1, look, t, { ex: G.ex });
  ctx.restore();
}

// ---------- céu e rio ----------
function smuXWaterGrad(ctx, hy, V) {
  const g = ctx.createLinearGradient(0, hy, 0, hy + V.h * 0.95);
  g.addColorStop(0, '#9a5238'); g.addColorStop(0.06, '#5e3446'); g.addColorStop(0.4, '#262447'); g.addColorStop(1, '#0c0e20');
  return g;
}
function smuXSky(ctx, env, f, a) {
  const V = env.V, hy = smuXTo(env, 0, SMU_XG_HOR)[1], top = V.y, bot = V.y + V.h, hyc = clamp(hy, top, bot), t = env.time;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = a;
  if (hyc > top) {
    const g = ctx.createLinearGradient(0, hy - V.h * 1.2, 0, hy);
    g.addColorStop(0, '#15123a'); g.addColorStop(0.45, '#2e2a62'); g.addColorStop(0.78, '#5c3a66'); g.addColorStop(0.94, '#a65a4e'); g.addColorStop(1, '#d88a54');
    ctx.fillStyle = g; ctx.fillRect(V.x, top, V.w, hyc - top);
    // estrelas poucas e paradas, piscando
    const rr = rng(441);
    for (let i = 0; i < 46; i++) {
      const x = V.x + rr() * V.w, y = top + rr() * (hyc - top) * 0.7, tw = 0.45 + 0.55 * Math.sin(t * (1.5 + rr() * 2) + i);
      ctx.fillStyle = `rgba(236,232,255,${0.75 * tw})`; ctx.fillRect(x, y, 2, 2);
    }
  }
  if (hyc < bot) {
    ctx.fillStyle = smuXWaterGrad(ctx, hy, V); ctx.fillRect(V.x, hyc, V.w, bot - hyc);
    // o brilho do horizonte espelhado, logo abaixo da linha
    ctx.fillStyle = 'rgba(255,190,120,0.35)'; ctx.fillRect(V.x, hy, V.w, 2);
    ctx.fillStyle = 'rgba(255,170,110,0.12)'; ctx.fillRect(V.x, hy + 2, V.w, 10);
  }
  ctx.restore();
}
// cinzas de papel queimado subindo devagar (oferenda), no mundo
function smuXEmbers(ctx, f, t, cx) {
  const rr = rng(77);
  for (let i = 0; i < 34; i++) {
    const x = cx + (rr() - 0.5) * 3200 + Math.sin(t * 0.8 + i) * 30, y = 120 - ((t * (26 + rr() * 30) + rr() * 1500) % 1500);
    const fl = 0.5 + 0.5 * Math.sin(t * 7 + i * 2.1);
    ctx.fillStyle = `rgba(255,${150 + (i % 3) * 30},70,${0.7 * fl})`; ctx.fillRect(x, y, 3, 3);
  }
  void f;
}
// ondinhas: traços curtos claros que correm no espelho d'água
function smuXRipples(ctx, t, cx, y0) {
  const rr = rng(311);
  ctx.lineCap = 'round';
  for (let i = 0; i < 46; i++) {
    const d = rr(), y = lerp(SMU_XG_NEAR + 60, SMU_XG_HOR + 8, d), x = cx + (rr() - 0.5) * 3600 + ((t * 18 * (1 - d)) % 300), L = lerp(60, 14, d);
    if (y < y0) continue;
    ctx.strokeStyle = d > 0.7 ? 'rgba(255,190,130,0.22)' : 'rgba(150,170,230,0.18)'; ctx.lineWidth = lerp(3, 1, d);
    ctx.beginPath(); ctx.moveTo(x - L, y); ctx.lineTo(x + L, y); ctx.stroke();
  }
}
// a balsa de lanternas ao longe: casco, pavilhão de telhado curvo, janelas de papel acesas e lanternas na beira
function smuXRaft(ctx, x, y, s, t) {
  const sp = smuXSprites();
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.5;
  ctx.drawImage(sp.glow, x - 110 * s, y - 120 * s, 220 * s, 160 * s); ctx.restore();
  // reflexo: faixas acesas tremendo na água
  for (let i = 0; i < 5; i++) { ctx.fillStyle = `rgba(255,200,120,${0.22 - i * 0.03})`; ctx.fillRect(x - 40 * s + Math.sin(t * 3 + i) * 6 * s, y + 8 * s + i * 7 * s, 80 * s - i * 8 * s, 3 * s); }
  smuInk(ctx, [[x - 90 * s, y - 6 * s], [x + 90 * s, y - 6 * s], [x + 76 * s, y + 7 * s], [x - 76 * s, y + 7 * s]], '#2a1a10', 1.4, '#0a0604');
  ctx.fillStyle = '#ffcf7a';
  for (const px of [-34, 0, 34]) ctx.fillRect(x + px * s - 12 * s, y - 40 * s, 24 * s, 30 * s);
  ctx.fillStyle = '#7a1c16';
  for (const px of [-50, -17, 17, 50]) ctx.fillRect(x + px * s - 2.2 * s, y - 48 * s, 4.4 * s, 42 * s);
  smuInk(ctx, [[x - 78 * s, y - 50 * s], [x - 62 * s, y - 56 * s], [x - 30 * s, y - 64 * s], [x, y - 68 * s], [x + 30 * s, y - 64 * s], [x + 62 * s, y - 56 * s], [x + 78 * s, y - 50 * s], [x + 64 * s, y - 46 * s], [x - 64 * s, y - 46 * s]], '#1e1218', 1.2, '#050304');
  for (let i = -3; i <= 3; i++) {
    const lx = x + i * 22 * s, ly = y - 40 * s + Math.sin(t * 2 + i) * 1.5 * s;
    ctx.fillStyle = '#c8202c'; ctx.beginPath(); ctx.ellipse(lx, ly, 4 * s, 5.5 * s, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#ffd98a'; ctx.beginPath(); ctx.ellipse(lx, ly, 1.8 * s, 3 * s, 0, 0, TAU); ctx.fill();
  }
}
// ao longe, no horizonte: uma fileira de janelas acesas correndo rente à água
function smuXTrain(ctx, x, y, s, a, t) {
  ctx.save(); ctx.globalAlpha = a;
  for (let c = 0; c < 5; c++) {
    const cx = x - c * 136 * s;
    ctx.fillStyle = '#17162e'; ctx.fillRect(cx - 64 * s, y - 28 * s, 128 * s, 24 * s);
    ctx.fillStyle = '#0d0c1c'; ctx.fillRect(cx - 64 * s, y - 31 * s, 128 * s, 4 * s);
    for (let w = 0; w < 6; w++) {
      const on = (c * 6 + w) % 7 !== 3;
      ctx.fillStyle = on ? '#ffd98a' : '#3a3046'; ctx.fillRect(cx - 56 * s + w * 20 * s, y - 24 * s, 12 * s, 9 * s);
      if (on) { ctx.fillStyle = `rgba(255,214,140,${0.16 + 0.06 * Math.sin(t * 4 + w)})`; ctx.fillRect(cx - 56 * s + w * 20 * s, y + 4 * s, 12 * s, 16 * s); }
    }
  }
  ctx.restore();
}

// ---------- as lanternas do rio ----------
// posição no mundo (de perto, embaixo, a longe, no horizonte), tamanho, quadro em que acende e se foi engolida
function smuXLantern(q, f, t, S, G) {
  const x0 = S.cx + q.u * (1500 + q.d * 900);
  let x = x0 + Math.sin(t * 0.3 * q.sp + q.ph) * 20 + t * 8 * (1 - q.d);
  let y = lerp(SMU_XG_NEAR, SMU_XG_HOR + 5, q.d) + Math.sin(t * 1.4 + q.ph) * 3 * (1 - q.d), r = lerp(17, 3.2, q.d);
  // acendem em ondas a partir dos pés dele (ele está na profundidade d0 do rio)
  const d0 = SMU_XG_NEAR / (SMU_XG_NEAR - SMU_XG_HOR), band = Math.floor(clamp(Math.hypot((x0 - S.ax) / 2000, (q.d - d0) * 1.3), 0, 0.999) * 12);
  const on = clamp((f - (28 + band * 5 + (q.ph % 3))) / 8, 0, 1);
  if (on <= 0) return null;
  let suck = 0, a = 1;
  if (q.eat && f >= 150 && G) {
    const m = G.mouth, dist = Math.hypot(x - m[0], y - m[1]);
    if (dist < 1900) {
      const p = clamp((f - 150 - dist / 1900 * 16) / 22, 0, 1);
      if (p >= 1) return null;
      suck = Ease.i2(p);
      const sw = Math.sin(p * Math.PI) * 60;
      x = lerp(x, m[0], suck) + sw * Math.sign(m[0] - x); y = lerp(y, m[1], suck); r *= 1 - 0.65 * suck;
    }
  } else if (q.eat && f >= 186 && f < 330) return null;
  // o rio baixa: as lanternas que sobraram sobem devagar e somem (soltas)
  if (f > 318) { const k = Ease.i2(clamp((f - 318 - (q.ph % 2) * 6) / 36, 0, 1)); y -= k * 320 * (1 - q.d * 0.5); a = 1 - k; }
  return { x, y, r: r * (on < 1 ? Ease.back(on) : 1), on, suck, a };
}
function smuXDrawLantern(ctx, L, t, i, a) {
  const sp = smuXSprites(), r = L.r, fl = 0.8 + 0.2 * Math.sin(t * 9 + i * 1.7);
  ctx.save(); ctx.globalAlpha = a * L.a * Math.min(1, L.on * 2);
  // o reflexo da luz na água (embaixo) e o halo (aditivo, por cima do opaco)
  if (!L.suck) { ctx.fillStyle = `rgba(255,190,110,${0.28 * fl})`; ctx.fillRect(L.x - r * 0.35, L.y + r * 0.2, r * 0.7, r * 2.6); }
  ctx.drawImage(sp.lotus, L.x - r * 2.5, L.y - r * 2.75, r * 5, r * 4);
  ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha *= 0.55 * fl;
  ctx.drawImage(sp.glow, L.x - r * 2.6, L.y - r * 3.4, r * 5.2, r * 5.2);
  ctx.restore();
}

// o reflexo do gigante: no espelho escuro só aparecem os brilhos dele (a lanterna e o ouro da gola), esticados em faixas
// verticais e cortados pelas ondas; o corpo de sombra some na água
function smuXReflectGlow(ctx, G, t, a) {
  const sp = smuXSprites(), wl = G.water, L = G.lantern, mx = L[0], my = 2 * wl - L[1], hr = G.hrW;
  if (my <= wl) return;
  ctx.save();
  ctx.beginPath(); ctx.rect(mx - hr * 8, wl + 2, hr * 16, 3000); ctx.clip();
  // o halo da lanterna, achatado e mais fraco
  ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a * 0.5;
  ctx.drawImage(sp.glow, mx - hr * 3.2, my - hr * 1.6, hr * 6.4, hr * 3.2);
  ctx.globalCompositeOperation = 'source-over';
  // as faixas de luz partidas: tracinhos quentes que tremem com as ondas, mais largos perto da linha d'água
  for (let i = 0; i < 18; i++) {
    const u = i / 17, y = lerp(wl + 6, my + hr * 1.6, u), w = hr * (1.6 - u * 0.9) * (0.7 + 0.3 * Math.sin(t * 5 + i * 1.9));
    const x = mx + Math.sin(t * 2.6 + i * 1.3) * hr * 0.25;
    ctx.globalAlpha = a * (0.55 - u * 0.35);
    ctx.fillStyle = i % 3 ? 'rgba(255,196,110,1)' : 'rgba(255,236,190,1)';
    ctx.fillRect(x - w / 2, y, w, Math.max(1.5, hr * 0.08));
  }
  // o ouro da gola: brilhos curtos mais embaixo
  const g = G.neckW, gy = 2 * wl - g[1];
  if (gy > wl) for (let i = 0; i < 6; i++) {
    ctx.globalAlpha = a * 0.35;
    ctx.fillStyle = 'rgba(242,193,61,1)';
    ctx.fillRect(g[0] + (i - 2.5) * hr * 0.5 + Math.sin(t * 3 + i) * 4, gy + Math.sin(t * 4 + i) * 3, hr * 0.35, Math.max(1.2, hr * 0.06));
  }
  ctx.restore();
}

// ---------- o mundo do banquete (céu, rio, balsa, trem, lanternas e o gigante) ----------
FXD.smuXWorld = {
  layer: 'back', life: 8,
  draw(ctx, e, age, env) {
    const f = smuXFrame(env), S = smuXS;
    if (f < 0 || !S) return;
    if (f > 372) { e.life = Math.min(e.life, age); return; }
    const V = env.V, t = env.time, look = CHARS.smeu.look, sp = smuXSprites();
    // a luz acaba antes do rio aparecer
    if (f < 30) {
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = `rgba(4,4,12,${0.82 * clamp((f - 2) / 10, 0, 1)})`; ctx.fillRect(V.x, V.y, V.w, V.h); ctx.restore();
      if (f < 18) return;
    }
    const a = clamp((f - 18) / 12, 0, 1) * (f > 318 ? 1 - Ease.i2(clamp((f - 330) / 40, 0, 1)) : 1);
    if (a <= 0) return;
    smuXSky(ctx, env, f, a);
    ctx.globalAlpha = a;
    const G = smuXGiant(f, t);
    // o halo quente da lanterna gigante no céu
    if (G) {
      const L = G.lantern, R = G.hrW * 5;
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a * G.alpha * 0.55;
      ctx.drawImage(sp.glow, L[0] - R, L[1] - R, R * 2, R * 2); ctx.restore();
    }
    smuXEmbers(ctx, f, t, S.cx);
    // ao longe: o trem de luzes e a balsa
    if (f >= 80) smuXTrain(ctx, S.cx - 1500 + (f - 80) * 7, SMU_XG_HOR - 2, 0.42, a * 0.7 * clamp((f - 80) / 20, 0, 1), t);
    if (f >= 62) { ctx.save(); ctx.globalAlpha = a * clamp((f - 62) / 16, 0, 1); smuXRaft(ctx, S.cx + S.face * 760 - (f - 62) * 0.8, SMU_XG_HOR + 3, 0.62, t); ctx.restore(); }
    smuXRipples(ctx, t, S.cx, SMU_XG_HOR);
    // lanternas de trás do gigante
    const front = [];
    sp.field.forEach((q, i) => {
      const L = smuXLantern(q, f, t, S, G);
      if (!L) return;
      if (L.suck > 0 || L.y >= (G ? G.water : 0)) front.push([L, i]); else smuXDrawLantern(ctx, L, t, i, a);
    });
    if (G) {
      // o gigante, afundado no rio até a linha d'água; o rio por cima das pernas e o reflexo dele
      ctx.save(); ctx.globalAlpha = a * G.alpha;
      smuXDrawGiant(ctx, G, t);
      ctx.restore();
      const wy = smuXTo(env, 0, G.water)[1], hy = smuXTo(env, 0, SMU_XG_HOR)[1];
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = a;
      ctx.fillStyle = smuXWaterGrad(ctx, hy, V); ctx.fillRect(V.x, wy, V.w, V.y + V.h - wy);
      ctx.restore();
      // o reflexo: só os brilhos dele na água escura (a luz da lanterna e o ouro da gola), partidos pelas ondas
      smuXReflectGlow(ctx, G, t, a * G.alpha);
      // espuma da linha d'água em volta dele
      const hip = G.hipW, wW = G.twW * 3.2;
      ctx.strokeStyle = 'rgba(200,214,240,0.45)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
      for (let i = 0; i < 4; i++) { const ww = wW * (1 + i * 0.35) + Math.sin(t * 3 + i) * 10; ctx.beginPath(); ctx.ellipse(hip[0], G.water + 4 + i * 6, ww, 5 + i * 2, 0, 0, TAU); ctx.stroke(); }
      smuXRipples(ctx, t + 3, S.cx, G.water + 10);
    }
    for (const [L, i] of front) smuXDrawLantern(ctx, L, t, i, a);
    // a sucção: papel-moeda e respingos do rio correndo para a boca
    if (G && f >= 150 && f < 192) smuXStreams(ctx, f, t, G);
    // saída de dentro dele: o ouro da garganta clareia a tela e abre na cena de fora
    if (f >= 270 && f < 278) {
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = `rgba(255,236,190,${0.85 * (1 - (f - 270) / 8)})`; ctx.fillRect(V.x, V.y, V.w, V.h); ctx.restore();
    }
  },
};
// o que a sucção arrasta: folhas de papel-moeda girando e fitas de água subindo em espiral para a boca
function smuXStreams(ctx, f, t, G) {
  const m = G.mouth, rr = rng(5150);
  for (let i = 0; i < 44; i++) {
    const a0 = rr() * TAU, d0 = 700 + rr() * 1100, off = rr(), p = clamp(((f - 150) / 34 + off) % 1.0001, 0, 1);
    const e = Ease.i2(p), ang = a0 + e * 2.4, d = d0 * (1 - e);
    const x = m[0] + Math.cos(ang) * d, y = Math.min(m[1] + Math.sin(ang) * d * 0.7, 40);
    if (i % 3) smuNote2D(ctx, x, y, 14 * (1 - e * 0.6), t * 6 + i, Math.cos(t * 9 + i));
    else smuCoin2D(ctx, x, y, 7 * (1 - e * 0.5), t * 8 + i, Math.cos(t * 12 + i));
  }
  // fitas de água: do espelho até a boca, finas e claras
  ctx.lineCap = 'round';
  for (let j = 0; j < 9; j++) {
    const bx = m[0] + (j - 4) * 170 + Math.sin(t * 2 + j) * 30, ph = ((t * 1.6 + j * 0.13) % 1);
    const pts = [];
    for (let k = 0; k <= 10; k++) { const u = k / 10; pts.push([lerp(bx, m[0], u * u) + Math.sin(u * 6 + t * 5 + j) * 18 * (1 - u), lerp(SMU_XG_WL + 20, m[1], u)]); }
    const seg = pts.slice(Math.floor(ph * 6), Math.floor(ph * 6) + 5);
    if (seg.length < 2) continue;
    ctx.strokeStyle = 'rgba(16,20,40,0.6)'; ctx.lineWidth = 9; poly(ctx, seg); ctx.stroke();
    ctx.strokeStyle = 'rgba(170,190,240,0.7)'; ctx.lineWidth = 4; poly(ctx, seg); ctx.stroke();
  }
}
// a cabeça do gigante por cima do oponente enquanto ele entra na boca (parece que entra mesmo)
FXD.smuXJaw = {
  layer: 'front', life: 8,
  draw(ctx, e, age, env) {
    const f = smuXFrame(env);
    if (f < 0 || f > 372) { if (f > 372) e.life = Math.min(e.life, age); return; }
    if (f < 180 || f > 191) return;
    const G = smuXGiant(f, env.time);
    if (!G) return;
    smuXDrawGiant(ctx, G, env.time, 'lantern');
  },
};

// ---------- dentro dele ----------
// um corredor de costelas de bambu e papel vermelho aceso pelo ouro do fundo, lanternas vermelhas penduradas, papel-moeda
// e moedas flutuando para a câmera; a cada mordida o corredor aperta e os dentes de papel fecham
const smuXChewAt = f => {
  let sq = 0;
  for (const [cf] of SMU_X_CHEWS) { const d = f - (cf - 5); if (d >= 0 && d < 16) sq = Math.max(sq, d < 5 ? Ease.o(d / 5) : 1 - Ease.sine((d - 5) / 11)); }
  return sq;
};
function smuXHangLantern(ctx, x, y, r, fog, t, i) {
  const ink = fog > 0.6 ? 'rgba(90,30,10,0.6)' : '#1a0606';
  ctx.strokeStyle = ink; ctx.lineWidth = Math.max(1, r * 0.08);
  ctx.beginPath(); ctx.moveTo(x, y - r * 1.9); ctx.lineTo(x, y - r * 1.1); ctx.stroke();
  ctx.fillStyle = ink; ctx.beginPath(); ctx.ellipse(x, y, r * 0.98, r * 1.18, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = mixHex('#c8202c', '#ffcf7a', fog * 0.7); ctx.beginPath(); ctx.ellipse(x, y, r * 0.86, r * 1.06, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = mixHex('#ffb85a', '#fff2c8', fog); ctx.beginPath(); ctx.ellipse(x, y + r * 0.05, r * 0.36, r * 0.6 * (0.9 + 0.1 * Math.sin(t * 8 + i)), 0, 0, TAU); ctx.fill();
  ctx.fillStyle = mixHex('#7a4a10', '#f2c13d', 0.5 + fog * 0.5);
  ctx.fillRect(x - r * 0.5, y - r * 1.22, r, r * 0.22); ctx.fillRect(x - r * 0.5, y + r * 1.0, r, r * 0.22);
  ctx.strokeStyle = mixHex('#c8202c', '#ffcf7a', fog); ctx.lineWidth = Math.max(1, r * 0.12);
  ctx.beginPath(); ctx.moveTo(x, y + r * 1.2); ctx.lineTo(x + Math.sin(t * 2 + i) * r * 0.2, y + r * 1.9); ctx.stroke();
}
FXD.smuXInside = {
  layer: 'back', life: 3,
  draw(ctx, e, age, env) {
    const f = smuXFrame(env);
    if (f < 189 || f > 274) return;
    const V = env.V, t = env.time, sp = smuXSprites();
    const into = Ease.o(clamp((f - 189) / 7, 0, 1)), rush = Ease.i2(clamp((f - 260) / 12, 0, 1)), sq = smuXChewAt(f);
    const cx = V.x + V.w / 2, cy = V.y + V.h * 0.42, D = Math.hypot(V.w, V.h), R0 = D * 0.62 * (1 - sq * 0.22);
    // perspectiva do corredor: z 0 perto, 1 no fundo; o passo anda sozinho e dispara na subida
    const ph = (t * 0.5 + rush * 3.5) % 1, K = z => Math.pow(1 - z, 2.1);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (into < 1) { ctx.beginPath(); ctx.arc(cx, cy, D * into, 0, TAU); ctx.clip(); }
    // o papel vermelho aceso por dentro, ouro no fim da garganta (que cresce na subida)
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, R0);
    g.addColorStop(0, '#fff3c4'); g.addColorStop(0.06 + rush * 0.5, '#f6b84e'); g.addColorStop(0.22 + rush * 0.5, '#c8442a'); g.addColorStop(Math.min(0.96, 0.6 + rush * 0.3), '#5a1410'); g.addColorStop(1, '#1c0606');
    ctx.fillStyle = g; ctx.fillRect(V.x, V.y, V.w, V.h);
    // as emendas do papel: raios finos saindo do fundo
    ctx.strokeStyle = 'rgba(90,20,10,0.22)'; ctx.lineWidth = 2;
    for (let i = 0; i < 18; i++) { const a = i / 18 * TAU + 0.1; ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * 30, cy + Math.sin(a) * 22); ctx.lineTo(cx + Math.cos(a) * D, cy + Math.sin(a) * D * 0.72); ctx.stroke(); }
    // o chão: um rio preto lá dentro também, em trapézio até o fundo
    const fl = (z) => { const k = K(z); return [cx - R0 * 1.02 * k, cx + R0 * 1.02 * k, cy + R0 * 0.44 * k]; };
    const n0 = fl(0), wg = ctx.createLinearGradient(0, cy, 0, V.y + V.h);
    wg.addColorStop(0, '#3a0e0a'); wg.addColorStop(0.3, '#160505'); wg.addColorStop(1, '#070202');
    ctx.fillStyle = wg; ctx.beginPath(); ctx.moveTo(cx - 6, cy + 3); ctx.lineTo(cx + 6, cy + 3); ctx.lineTo(n0[1] * 1.6 - cx * 0.6, V.y + V.h + 40); ctx.lineTo(n0[0] * 1.6 - cx * 0.6, V.y + V.h + 40); ctx.closePath(); ctx.fill();
    // o reflexo do ouro do fundo correndo no rio
    for (let i = 0; i < 7; i++) { const z = 1 - ((i / 7 + ph) % 1), q = fl(z), w = (q[1] - q[0]) * 0.18; ctx.fillStyle = `rgba(255,200,110,${0.28 * (1 - z)})`; ctx.fillRect(cx - w / 2, q[2] - 2, w, 3 + 6 * (1 - z)); }
    // as costelas de bambu: arcos finos por cima do rio, de longe para perto
    const N = 10;
    for (let i = N - 1; i >= 0; i--) {
      const z = (i + 1 - ph) / N, k = K(z), rx = R0 * 1.2 * k + 6, ry = R0 * 0.86 * k + 4, fog = z * z;
      ctx.strokeStyle = mixHex('#1a0604', '#d88a3a', fog); ctx.lineWidth = 1.5 + 13 * k;
      ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, Math.PI - 0.5, TAU + 0.5); ctx.stroke();
      ctx.strokeStyle = mixHex('#8a4a1c', '#ffe0a0', fog); ctx.lineWidth = Math.max(1, 3.5 * k);
      ctx.beginPath(); ctx.ellipse(cx, cy, rx - 4 * k, ry - 4 * k, 0, -2.5, -0.65); ctx.stroke();
    }
    // duas fileiras de lanternas vermelhas penduradas no teto, sumindo no fundo (o corredor de lanternas)
    for (const side of [-1, 1]) {
      const a = side < 0 ? -2.32 : -0.82, pts = [];
      for (let j = 0; j < 9; j++) {
        const z = (j + 1 - ph) / 9, k = K(z), x = cx + Math.cos(a) * R0 * 1.04 * k, y = cy + Math.sin(a) * R0 * 0.74 * k;
        pts.push([x, y, k, z, j]);
      }
      // o cordão que liga as lanternas, com a barriga entre uma e outra
      ctx.strokeStyle = 'rgba(40,8,6,0.8)'; ctx.lineWidth = 2;
      for (let j = 0; j < pts.length - 1; j++) {
        const [x0, y0, k0] = pts[j], [x1, y1] = pts[j + 1];
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 + 30 * k0, x1, y1); ctx.stroke();
      }
      for (let j = pts.length - 1; j >= 0; j--) {
        const [x, y, k, z, jj] = pts[j], lr = R0 * 0.085 * k + 2;
        if (lr < 2.5) continue;
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.5 * (1 - z * 0.6);
        ctx.drawImage(sp.glow, x - lr * 3, y + lr * 0.6 - lr * 3, lr * 6, lr * 6); ctx.restore();
        smuXHangLantern(ctx, x, y + lr * 2.2, lr, z * z, t, jj * 2 + (side > 0 ? 1 : 0));
      }
    }
    // lanternas de lótus no rio de dentro, nas duas margens, vindo para a câmera
    for (const side of [-1, 1]) for (let j = 8; j >= 0; j--) {
      const z = (j + 1 - ((ph * 1.3 + (side > 0 ? 0.5 : 0)) % 1)) / 9, q = fl(z), k = K(z), x = side < 0 ? lerp(cx, q[0], 0.7) : lerp(cx, q[1], 0.7), r = 26 * k + 1.5;
      if (r < 2.5) continue;
      ctx.drawImage(sp.lotus, x - r * 2.5, q[2] - r * 2.75, r * 5, r * 4);
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.5; ctx.drawImage(sp.glow, x - r * 2.6, q[2] - r * 3.4, r * 5.2, r * 5.2); ctx.restore();
    }
    // papel-moeda e moedas flutuando na direção da câmera
    const rr = rng(2026);
    for (let i = 0; i < 30; i++) {
      const u = rr() * 2 - 1, v = rr() * 2 - 1.2, s0 = rr(), z = 1 - ((s0 + t * 0.28 + rush * 2) % 1), k = Math.pow(1 - z, 1.6);
      const x = cx + u * R0 * 0.95 * k, y = cy + v * R0 * 0.5 * k, size = 3 + 46 * (1 - z) * (1 - z);
      ctx.globalAlpha = clamp((1 - z) * 3, 0, 1);
      if (i % 3) smuNote2D(ctx, x, y, size, t * (1 + s0) + i, Math.cos(t * 3 + i * 1.3));
      else smuCoin2D(ctx, x, y, size * 0.45, t * 2 + i, Math.cos(t * 4 + i));
    }
    ctx.globalAlpha = 1;
    // a subida: o ouro do fim da garganta toma a tela
    if (rush > 0) {
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = rush;
      ctx.drawImage(sp.gold, cx - D * rush, cy - D * rush, D * 2 * rush, D * 2 * rush);
      ctx.globalCompositeOperation = 'source-over';
      if (rush > 0.75) { ctx.globalAlpha = (rush - 0.75) / 0.25 * 0.85; ctx.fillStyle = '#ffe6b0'; ctx.fillRect(V.x, V.y, V.w, V.h); }
    }
    // vinheta escura nas bordas: a carne de sombra em volta
    ctx.globalAlpha = 1;
    const vg = ctx.createRadialGradient(cx, cy, D * 0.3, cx, cy, D * 0.64);
    vg.addColorStop(0, 'rgba(10,2,2,0)'); vg.addColorStop(1, `rgba(10,2,2,${0.72 - rush * 0.6})`);
    ctx.fillStyle = vg; ctx.fillRect(V.x, V.y, V.w, V.h);
    ctx.restore();
    void e; void age;
  },
};
// os dentes de papel que fecham a cada mordida, na frente do engolido
FXD.smuXTeeth = {
  layer: 'front', life: 3,
  draw(ctx, e, age, env) {
    const f = smuXFrame(env);
    if (f < 196 || f > 270) return;
    const sq = smuXChewAt(f);
    if (sq <= 0.02) return;
    const V = env.V, cy = V.y + V.h * 0.44, n = 7, tw = V.w / n, th = V.h * 0.24, t = env.time;
    const yTop = lerp(V.y - th - 10, cy - th - V.h * 0.1, sq), yBot = lerp(V.y + V.h + th + 10, cy + th + V.h * 0.16, sq);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    for (const [y0, dir] of [[yTop, 1], [yBot, -1]]) {
      // a gengiva de sombra e os dentes de papel claro, um pouco tortos
      ctx.fillStyle = '#12060a'; ctx.fillRect(V.x, dir > 0 ? V.y : y0, V.w, dir > 0 ? y0 - V.y + 6 : V.y + V.h - y0);
      for (let i = 0; i < n; i++) {
        const x = V.x + tw * (i + 0.5) + Math.sin(i * 2.3) * tw * 0.06, w = tw * 0.46, h = th * (0.8 + 0.2 * Math.sin(i * 1.7));
        const pts = [[x - w, y0], [x - w * 0.6, y0 + dir * h * 0.7], [x, y0 + dir * h], [x + w * 0.6, y0 + dir * h * 0.7], [x + w, y0]];
        smuInk(ctx, pts, '#f0e2bc', 5, '#1a0806');
        ctx.strokeStyle = 'rgba(160,120,60,0.6)'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(x - w * 0.3, y0 + dir * h * 0.15); ctx.lineTo(x - w * 0.1, y0 + dir * h * 0.65); ctx.stroke();
        if (sq > 0.9) { ctx.fillStyle = SMU_GOLD_HI; ctx.beginPath(); ctx.arc(x, y0 + dir * h, 6 + 4 * Math.sin(t * 30 + i), 0, TAU); ctx.fill(); }
      }
    }
    ctx.restore();
    void e; void age;
  },
};
// o gêiser: uma coluna de moedas, papel-moeda e pássaros de papel saindo da boca para o céu
FXD.smuXGeyser = {
  layer: 'front', life: 1.3,
  draw(ctx, e, age, env) {
    const k = age / e.life, rr = rng(e.seed), x = e.x, y = e.y, t = env.time, sp = smuXSprites();
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = (1 - k) * 0.42;
    const H = 900 * Ease.o(Math.min(1, age / 0.3));
    ctx.drawImage(sp.gold, x - 140, y - H, 280, H + 80);
    ctx.restore();
    ctx.globalAlpha = k > 0.75 ? (1 - k) / 0.25 : 1;
    for (let i = 0; i < 70; i++) {
      const t0 = rr() * 0.45, tau = age - t0;
      if (tau <= 0) continue;
      const v = 900 + rr() * 700, h = v * tau - 520 * tau * tau, side = (rr() - 0.5);
      const px = x + side * (30 + Math.max(0, h) * 0.55) + Math.sin(tau * 8 + i) * 8, py = y - h;
      if (i % 5 === 0) smuBird2D(ctx, px + side * tau * 240, py - tau * 60, 13, -Math.PI / 2 + side * 1.2, Math.sin(t * 24 + i), i % 10 === 0);
      else if (i % 2) smuCoin2D(ctx, px, py, 6 + rr() * 3, tau * 10 + i, Math.cos(tau * 16 + i));
      else smuNote2D(ctx, px, py, 12, tau * 7 + i, Math.cos(tau * 11 + i));
    }
  },
};
// o gigante desfeito: fumaça e papel voltando para o Smeu pequeno
FXD.smuXReturn = {
  layer: 'front', life: 0.9,
  draw(ctx, e, age, env) {
    const S = smuXS, V = S && typeof G !== 'undefined' && G.views ? G.views[S.slot] : null;
    if (!V || !V.S) return;
    const k = Ease.i2(Math.min(1, age / e.life)), to = smuMix(V.S.hip, V.S.neck, 0.5), rr = rng(e.seed);
    for (let i = 0; i < 26; i++) {
      const a = rr() * TAU, d = 300 + rr() * 500, x0 = e.x + Math.cos(a) * d, y0 = e.y + Math.sin(a) * d * 0.6;
      const x = lerp(x0, to[0], k) + Math.sin(k * Math.PI) * Math.cos(a + 1.3) * 120, y = lerp(y0, to[1], k) - Math.sin(k * Math.PI) * 80;
      if (i % 2) smuNote2D(ctx, x, y, 11 * (1 - k * 0.6), env.time * 6 + i, Math.cos(env.time * 9 + i));
      else { ctx.fillStyle = 'rgba(18,24,48,0.8)'; circle(ctx, x, y, 14 * (1 - k * 0.7)); ctx.fill(); }
    }
  },
};

// o clarão do supremo, no lugar do ideograma genérico: um anel de luz de lanterna se desenha em volta dele, doze lanterninhas
// de lótus acendem uma a uma no anel (o rio que vem aí) e o papel-moeda entra em espiral para a boca
FXD.smuXFlash = {
  layer: 'back', life: 1.5,
  draw(ctx, e, age, env) {
    const F = env.M.fighters[e.slot], V = smuViewOf(e.slot), S = V && V.S;
    if (!S) return;
    const sp = smuXSprites(), k = S.k || 1, t = env.time, c = smuMix(S.hip, S.neck, 0.75), m = smuMouthOf(V);
    const grow = Ease.o(Math.min(1, age / 0.45)), out = age > e.life - 0.35 ? (e.life - age) / 0.35 : 1, R = 168 * k;
    ctx.save(); ctx.globalAlpha = Math.max(0, out);
    // o anel: um traço quente que se fecha em volta dele, com halo aditivo por cima
    const a0 = -Math.PI / 2, a1 = a0 + TAU * grow, pts = [];
    for (let i = 0; i <= 48; i++) { const a = lerp(a0, a1, i / 48); pts.push([c[0] + Math.cos(a) * R, c[1] + Math.sin(a) * R * 0.9]); }
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(70,24,10,0.9)'; ctx.lineWidth = 9 * k; poly(ctx, pts); ctx.stroke();
    ctx.strokeStyle = '#f2b04a'; ctx.lineWidth = 4.5 * k; poly(ctx, pts); ctx.stroke();
    ctx.strokeStyle = '#fff1c8'; ctx.lineWidth = 1.6 * k; poly(ctx, pts); ctx.stroke();
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.max(0, out) * 0.45;
    ctx.drawImage(sp.gold, c[0] - R * 1.3, c[1] - R * 1.2, R * 2.6, R * 2.4);
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = Math.max(0, out);
    // as lanterninhas acendendo no anel
    for (let i = 0; i < 12; i++) {
      const on = clamp((age - 0.08 - i * 0.045) / 0.12, 0, 1);
      if (on <= 0) continue;
      const a = a0 + i / 12 * TAU, x = c[0] + Math.cos(a) * R, y = c[1] + Math.sin(a) * R * 0.9 - Math.sin(t * 2 + i) * 4, r = 9 * k * Ease.back(on);
      ctx.drawImage(sp.lotus, x - r * 2.5, y - r * 2.75, r * 5, r * 4);
      ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(sp.glow, x - r * 2.6, y - r * 3.4, r * 5.2, r * 5.2); ctx.globalCompositeOperation = 'source-over';
    }
    // papel-moeda em espiral para a boca
    for (let i = 0; i < 16; i++) {
      const u = ((age * 0.9 + i / 16) % 1), a = i / 16 * TAU + u * 3.2, d = R * 1.4 * (1 - Ease.i2(u));
      smuNote2D(ctx, m[0] + Math.cos(a) * d, m[1] + Math.sin(a) * d * 0.8, 9 * k * (1 - u * 0.6), t * 6 + i, Math.cos(t * 9 + i));
    }
    ctx.restore();
    void F;
  },
};

// ---------- eventos ----------
Object.assign(FXP.events, {
  smuXStart(e, G) {
    const A = G.M.fighters[e.slot];
    smuXS = { slot: e.slot, target: e.target, face: e.face, ax: e.ax, vx: e.vx, mx: e.mx, cx: (e.ax + e.vx) / 2, full: e.full, extra: e.extra, spitAt: null, inAt: null };
    smuXSprites(); smuXPoses();
    Effects.spawn('smuXWorld', { life: 8 });
    Effects.spawn('smuXJaw', { life: 8 });
    // a saciedade gasta vira dano: o número sobe do oponente
    if (e.extra > 0) {
      const D = G.M.fighters[e.target];
      Effects.spawn('smuTag', { p: [D.x, D.y - 260], text: `BANQUETE +${e.extra}`, color: SMU_GOLD_HI, size: 30, life: 1.4 });
    }
    if (typeof Music !== 'undefined') Music.duck(0.15, 0.6);
    Kairos.grade({ sat: 0.55, tint: [0.88, 0.9, 1.12], contrast: 1.12 }, 1.2, 0.8);
    void A;
  },
});

Object.assign(Supreme.extra, {
  smuXDark() { Sound.sfx('smuXDark', 1); },
  smuXSea(e, G, A) {
    Effects.spawn('smuRing', { x: A.x, r1: 900, w: 10, flat: 0.12, life: 1.2, gold: true });
    Kairos.wave(A.x, -10, { amp: 18, r: 900, life: 0.9 });
    Kairos.grade({ sat: 0.85, tint: [1.08, 0.94, 0.9], contrast: 1.1 }, 5, 0.7);
    Sound.sfx('smuXSea', 1); Sound.sfx('smuXiao', 0.9, { n: 0 });
  },
  smuXLanterns(e) {
    const i = e.o.i;
    if (i % 2 === 0) Sound.sfx('smuXLantern', 0.7, { i });
  },
  smuXRaft() { Sound.sfx('smuChime', 0.5); },
  smuXTrain() { Sound.sfx('smuXTrain', 1); },
  smuXGrow(e, G, A) {
    Kairos.shot({ dur: 1.2, zoom: [[0, 0], [1.2, -0.06]], panY: [[0, 0], [1.2, -40]] }, { dir: A.face });
    Kairos.wave(A.x, -40, { amp: 30, r: 1000, life: 0.8 });
    Camera.shake(8, 1.1);
    smuSmokeBurst(A.x, -20, 26, -90, 520, 200, 44);
    Effects.spawn('smuNotes', { x: A.x, y: -140, n: 22, dir: -90, spread: 4, speed: 620, life: 1.6, size: 12 });
    Sound.sfx('smuXGrow', 1); Sound.sfx('smuXiao', 0.7, { n: 1 });
  },
  smuXTear(e, G, A) {
    const Gi = smuXGiant(e.f, G.time);
    Kairos.impactFrame(2, { ink: [26, 8, 4], paper: [255, 222, 150] });
    Kairos.bloom(0.9, 0.5);
    if (Gi) {
      const m = Gi.mouth;
      Particles.burst(PT.DEBRIS, m[0], m[1], 24, { dir: -90, spread: 200, speed: 700, size: 9, life: 1.4, drag: 0.6, grav: 900, spin: 12, rgb: [243, 226, 189] });
      Kairos.light(m[0], m[1], [255, 200, 90], 700, 0.8, 0.9);
    }
    Camera.shake(12, 0.5);
    Sound.sfx('smuXTear', 1);
    void A;
  },
  smuXInhale(e, G, A, D) {
    Kairos.shot({ dur: 0.9, zoom: [[0, 0], [0.9, 0.06]], dutch: [[0, 0], [0.9, -1.5]] }, { dir: A.face });
    Kairos.chroma(0.5, 0.9);
    Effects.spawn('speedlines', { dir: -A.face, life: 0.7, n: 30, alpha: 0.4 });
    Camera.shake(10, 0.9);
    Sound.sfx('smuInhaleBig', 1.2); Sound.sfx('smuInhale', 1);
    void D;
  },
  smuXSwallow(e, G, A, D) {
    Effects.spawn('smuXInside', { life: 3 });
    Effects.spawn('smuXTeeth', { life: 3 });
    Kairos.impactFrame(3, { ink: [20, 4, 4], paper: [255, 214, 150] });
    Kairos.grade({ sat: 1.1, tint: [1.12, 0.92, 0.82], contrast: 1.12 }, 1.6, 0.9);
    Camera.shake(16, 0.4);
    Sound.sfx('smuXSwallow', 1);
    void D;
  },
  smuXChew(e, G, A, D) {
    Kairos.shot('bump', { dir: e.o.i % 2 ? 1 : -1 });
    Kairos.chroma(0.4, 0.2);
    Effects.spawn('smuCoins', { x: D.x, y: D.y - 120, n: 8, dir: -90, spread: 3, speed: 420, life: 0.9, size: 6 });
    Effects.spawn('smuNotes', { x: D.x, y: D.y - 120, n: 6, dir: -90, spread: 3, speed: 300, life: 1, size: 10 });
    Sound.sfx('smuChew', 1);
  },
  smuXRise(e, G, A) {
    Kairos.bloom(1, 0.6);
    Kairos.shot({ dur: 0.4, zoom: [[0, 0], [0.4, 0.1]] }, { dir: A.face });
    Sound.sfx('smuXRise', 1);
  },
  smuXSpit(e, G, A, D) {
    const Gi = smuXGiant(e.f, G.time), m = Gi ? Gi.mouth : [D.x, D.y - 100];
    Effects.spawn('smuXGeyser', { x: m[0], y: m[1], life: 1.3 });
    Kairos.light(m[0], m[1] - 200, [255, 210, 110], 900, 0.9, 0.7);
    Kairos.bloom(0.6, 0.6);
    if (Kairos.gl) Kairos.debris('smuBird', m[0], m[1], 14, { dir: -90, spread: 120, speed: 1100, size: 14, life: 2, colors: SMU_BIRD_COLORS, z: 60, vz: 120, floats: true });
    Sound.sfx('smuSpitBig', 1);
  },
  smuXShrink(e, G, A) {
    const Gi = smuXGiant(e.f, G.time);
    if (Gi) Effects.spawn('smuXReturn', { x: Gi.neckW[0], y: Gi.neckW[1], life: 0.9 });
    Kairos.grade({ sat: 0.9, tint: [1, 0.96, 0.94], contrast: 1.04 }, 1, 0.5);
    smuSmokeBurst(A.x, -160, 18, -90, 300, 360, 36);
    Sound.sfx('smuXShrink', 1);
  },
  smuXEbb(e, G, A) {
    Kairos.wave(A.x, -10, { amp: 14, r: 900, life: 0.9 });
    Sound.sfx('smuXEbb', 1); Sound.sfx('smuXiao', 0.8, { n: 2 });
    if (typeof Music !== 'undefined') Music.duck(1, 1.4);
  },
});
