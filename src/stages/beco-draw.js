// Beco do Pacto: o que depende da física. Atrás da luta: lampiões, neblina, fenda, poças com reflexo e mãos de sombra.
// Na frente: véu de neblina que se abre nos lutadores, papéis, chuva fina e a luz vermelha vinda de baixo.
'use strict';

const BECO_LAMP_RGB = '255,190,108';
const BECO_REFLECT = 0.15;         // achatamento do reflexo: o corpo inteiro cabe na poça rasa
const BECO_HAND_INK = 'rgba(12,3,8,0.92)', BECO_HAND_FAR = 'rgba(74,30,34,0.74)';
const BECO_WAVE_BEND = 7;           // quanto a onda pode dobrar o reflexo
const BECO_LAMP_CULL = 280;
const BECO_HALO_R = 150;
const BECO_RAIN_N = 96;
const BECO_HALO_FROM = 130, BECO_HALO_SPAN = 170;  // altura do quadril em que a neblina clara acompanha o boneco
const BECO_LIMBS = [['hip', 'neck'], ['sh', 'eF', 'hF'], ['sh', 'eB', 'hB'], ['hip', 'kF', 'fF'], ['hip', 'kB', 'fB']];

function becoFlicker(i, time) { return 0.9 + 0.1 * Math.sin(time * 13 + i * 3) * Math.sin(time * 7.3 + i); }

// ---------- lampiões, fios e sombra ----------
function becoDrawCable(ctx) {
  ctx.strokeStyle = 'rgba(14,11,16,0.85)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  ctx.beginPath();
  const L = Beco.lamps, wall = typeof WALL_FACE !== 'undefined' ? WALL_FACE : 986;
  ctx.moveTo(-wall, BECO_CABLE_Y - 46);
  for (let i = 0; i <= L.length; i++) {
    const x = i < L.length ? L[i].ax : wall, y = i < L.length ? L[i].ay : BECO_CABLE_Y - 46, px = i ? L[i - 1].ax : -wall;
    ctx.quadraticCurveTo((x + px) / 2, y + 26, x, y);
  }
  ctx.stroke();
}

// feixe no ar (vai no fundo macio): acompanha o balanço, sem borda dura, e some antes de chegar ao chão
function becoLampGroundX(L) { return L.x + (L.x - L.ax) * 1.5; }

function becoDrawCone(ctx, L, time) {
  const a = (1 - L.dim) * becoFlicker(L.i, time), gx = becoLampGroundX(L);
  if (a < 0.03) return;
  const cone = ctx.createLinearGradient(0, L.y, 0, -30);
  cone.addColorStop(0, `rgba(${BECO_LAMP_RGB},${0.15 * a})`);
  cone.addColorStop(1, `rgba(${BECO_LAMP_RGB},0)`);
  ctx.fillStyle = cone;
  for (const spread of [70, 150]) {
    ctx.beginPath(); ctx.moveTo(L.x - 8, L.y); ctx.lineTo(L.x + 8, L.y); ctx.lineTo(gx + spread, -30); ctx.lineTo(gx - spread, -30); ctx.closePath(); ctx.fill();
  }
}

// poça de luz na rua: é aqui que o balanço aparece no chão
function becoDrawPool(ctx, L, time) {
  const a = (1 - L.dim) * becoFlicker(L.i, time);
  if (a < 0.03) return;
  ctx.save();
  ctx.translate(becoLampGroundX(L), 26); ctx.scale(1, 0.13);
  const pool = ctx.createRadialGradient(0, 0, 10, 0, 0, 230);
  pool.addColorStop(0, `rgba(${BECO_LAMP_RGB},${0.55 * a})`);
  pool.addColorStop(1, `rgba(${BECO_LAMP_RGB},0)`);
  ctx.fillStyle = pool;
  ctx.beginPath(); ctx.arc(0, 0, 230, 0, TAU); ctx.fill();
  ctx.restore();
}

// tudo que é luz e névoa no ar, pintado dentro do fundo macio
function becoDrawAirLight(ctx, time, cam, V) {
  Beco.ready();
  becoDrawFogBack(ctx);
  const reach = V.w / 2 / cam.s + BECO_LAMP_CULL;
  for (const L of Beco.lamps) if (Math.abs(L.x - cam.x) < reach) becoDrawCone(ctx, L, time);
  becoDrawBeams(ctx, time, cam, V);
}

function becoDrawLamp(ctx, L, time) {
  const a = (1 - L.dim) * becoFlicker(L.i, time), P = L.rope.pts;
  ctx.strokeStyle = '#120e14'; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.moveTo(P[0][0], P[0][1]);
  for (let i = 1; i < P.length; i++) ctx.lineTo(P[i][0], P[i][1]);
  ctx.stroke();
  const halo = ctx.createRadialGradient(L.x, L.y + 28, 4, L.x, L.y + 28, BECO_HALO_R);
  halo.addColorStop(0, `rgba(255,214,146,${0.75 * a})`);
  halo.addColorStop(0.3, `rgba(${BECO_LAMP_RGB},${0.32 * a})`);
  halo.addColorStop(1, `rgba(${BECO_LAMP_RGB},0)`);
  ctx.fillStyle = halo;
  ctx.beginPath(); ctx.arc(L.x, L.y + 28, BECO_HALO_R, 0, TAU); ctx.fill();
  ctx.save();
  ctx.translate(L.x, L.y); ctx.rotate(-L.ang);
  // vidro afunilado, chama e armação de ferro
  ctx.fillStyle = a > 0.2 ? `rgba(248,196,112,${0.45 + 0.5 * a})` : '#4a3c34';
  ctx.beginPath(); ctx.moveTo(-14, 8); ctx.lineTo(14, 8); ctx.lineTo(19, 50); ctx.lineTo(-19, 50); ctx.closePath(); ctx.fill();
  ctx.fillStyle = `rgba(255,244,214,${a})`;
  ctx.beginPath(); ctx.ellipse(0, 34, 4.5, 10 + Math.sin(time * 19 + L.i) * 2, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#120e14'; ctx.lineWidth = 3; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(-14, 8); ctx.lineTo(14, 8); ctx.lineTo(19, 50); ctx.lineTo(-19, 50); ctx.closePath();
  ctx.moveTo(0, 8); ctx.lineTo(0, 50); ctx.stroke();
  ctx.fillStyle = '#120e14';
  ctx.beginPath(); ctx.moveTo(-5, -4); ctx.lineTo(5, -4); ctx.lineTo(20, 10); ctx.lineTo(-20, 10); ctx.closePath(); ctx.fill();
  ctx.fillRect(-22, 49, 44, 5);
  ctx.beginPath(); ctx.moveTo(-5, 54); ctx.lineTo(5, 54); ctx.lineTo(0, 64); ctx.closePath(); ctx.fill();
  ctx.restore();
}

// sombra comprida na rua, oposta ao lampião mais próximo: acompanha o balanço
function becoDrawLongShadows(ctx, G) {
  for (const f of G.M.fighters) {
    const L = Beco.lamps.reduce((a, b) => (Math.abs(b.x - f.x) < Math.abs(a.x - f.x) ? b : a));
    const dx = f.x - becoLampGroundX(L), lift = clamp(1 + f.y / 260, 0, 1), a = (1 - L.dim) * lift;
    if (a < 0.05) continue;
    const len = clamp(Math.abs(dx) * 0.7, 18, 300) * Math.sign(dx || 1);
    ctx.fillStyle = `rgba(16,12,16,${0.3 * a})`;
    ctx.beginPath(); ctx.moveTo(f.x - 26, 2); ctx.lineTo(f.x + 26, 2); ctx.lineTo(f.x + len + 34, 20); ctx.lineTo(f.x + len - 34, 20); ctx.closePath(); ctx.fill();
  }
}

// ---------- neblina: uma única textura radial, levada pela transformação ----------
function becoFogTexture(ctx, rgb) {
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
  g.addColorStop(0, rgbStr(rgb, 1));
  g.addColorStop(0.55, rgbStr(rgb, 0.62));
  g.addColorStop(1, rgbStr(rgb, 0));
  return g;
}

function becoDrawPuff(ctx, q, tex, a) {
  ctx.save();
  ctx.translate(q.x, q.y + q.dy);
  ctx.scale(q.r, q.r * q.flat);
  ctx.globalAlpha = a;
  ctx.fillStyle = tex;
  ctx.beginPath(); ctx.arc(0, 0, 1, 0, TAU); ctx.fill();
  ctx.restore();
}

function becoDrawFogBack(ctx) {
  const pale = becoFogTexture(ctx, [222, 218, 214]), dim = becoFogTexture(ctx, [150, 146, 150]);
  for (const q of Beco.fog) if (!q.front) becoDrawPuff(ctx, q, q.dark ? dim : pale, q.a);
  ctx.globalAlpha = 1;
}

// mesmo no alto do pulo o boneco preto tem neblina clara atrás de si
function becoDrawHalos(ctx, G) {
  for (const view of G.views) {
    const S = view.S;
    if (!S || !S.hip) continue;
    const up = clamp((-S.hip[1] - BECO_HALO_FROM) / BECO_HALO_SPAN, 0, 1);
    if (up <= 0) continue;
    const y = S.hip[1] - 40, g = ctx.createRadialGradient(S.hip[0], y, 30, S.hip[0], y, 260);
    g.addColorStop(0, `rgba(226,220,214,${0.8 * up})`);
    g.addColorStop(0.55, `rgba(216,210,204,${0.36 * up})`);
    g.addColorStop(1, 'rgba(210,204,200,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(S.hip[0], y, 260, 0, TAU); ctx.fill();
  }
}

// ---------- fenda ----------
function becoRiftWidth(x, base) {
  const near = clamp(1 - Math.abs(x - Beco.openX) / 620, 0, 1);
  return base + Beco.open * near * near * 26;
}

// um braço da fenda até a fração revelada; devolve os pontos visíveis
function becoArmPts(arm, reach) {
  const n = Math.max(1, Math.floor(reach * (arm.length - 1)));
  return arm.slice(0, n + 1);
}

function becoDrawRiftBody(ctx, pts, time) {
  const pulse = 0.72 + 0.28 * Math.sin(time * 3.1), heat = clamp(Beco.crack * 0.9 + Beco.open, 0, 1);
  // boca da fenda: polígono que abre, com o miolo em brasa
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) { const k = 1 - i / pts.length; ctx.lineTo(pts[i][0], pts[i][1] - becoRiftWidth(pts[i][0], 0.6 + k * 2.6)); }
  for (let i = pts.length - 1; i >= 1; i--) { const k = 1 - i / pts.length; ctx.lineTo(pts[i][0], pts[i][1] + becoRiftWidth(pts[i][0], 0.6 + k * 2.6) * 0.7); }
  ctx.closePath();
  ctx.strokeStyle = `rgba(210,40,24,${(0.2 + 0.32 * pulse) * heat})`; ctx.lineWidth = 11; ctx.lineJoin = 'round';
  ctx.stroke();
  ctx.fillStyle = heat > 0.12 ? `rgb(${(170 + 85 * Math.max(pulse * heat, Beco.open)) | 0},${(34 + 110 * Beco.open) | 0},24)` : '#16111a';
  ctx.fill();
  ctx.strokeStyle = '#120c12'; ctx.lineWidth = 2.2;
  ctx.stroke();
}

function becoDrawBranches(ctx, reach) {
  const limit = reach * BECO_RIFT_NODES;
  ctx.strokeStyle = '#150e14'; ctx.lineWidth = 2; ctx.lineCap = 'round';
  ctx.beginPath();
  for (const b of Beco.rift.branches) {
    if (b.at > limit) continue;
    ctx.moveTo(b.pts[0][0], b.pts[0][1]);
    for (let i = 1; i < b.pts.length; i++) ctx.lineTo(b.pts[i][0], b.pts[i][1]);
  }
  ctx.stroke();
}

function becoDrawRift(ctx, time) {
  const reach = becoRiftReach();
  if (reach <= 0.01) return;
  becoDrawBranches(ctx, reach);
  for (const arm of Beco.rift.arms) {
    const pts = becoArmPts(arm, reach);
    if (pts.length > 1) becoDrawRiftBody(ctx, pts, time);
  }
}

// luz vermelha de baixo para cima, atrás dos lutadores, no instante em que a fenda abre
function becoDrawBeams(ctx, time, cam, V) {
  // quanto mais rachada a rua, mais vermelha a neblina junto do chão
  const heat = Beco.crack * (0.8 + 0.2 * Math.sin(time * 2.2));
  if (heat > 0.03) {
    const low = ctx.createLinearGradient(0, -190, 0, 4);
    low.addColorStop(0, 'rgba(190,40,26,0)');
    low.addColorStop(1, `rgba(196,40,26,${0.3 * heat})`);
    ctx.fillStyle = low;
    const half = V.w / 2 / cam.s + 40;
    ctx.fillRect(cam.x - half, -190, half * 2, 194);
  }
  const o = Beco.open;
  if (o < 0.02) return;
  const x = Beco.openX, H = 980 * o + 160;
  // o céu e a neblina escurecem para vinho; a luz vem só de baixo
  const dark = ctx.createLinearGradient(0, -760, 0, 10);
  const k = Math.min(1, o * 1.4);
  dark.addColorStop(0, `rgba(20,4,10,${0.94 * k})`);
  dark.addColorStop(0.62, `rgba(92,12,16,${0.9 * k})`);
  dark.addColorStop(1, `rgba(236,60,24,${0.95 * k})`);
  ctx.fillStyle = dark;
  ctx.fillRect(cam.x - V.w / cam.s, -2000, 2 * V.w / cam.s, 2010);
  const wash = ctx.createLinearGradient(0, -H, 0, 20);
  wash.addColorStop(0, 'rgba(150,14,16,0)');
  wash.addColorStop(0.62, `rgba(176,22,20,${0.22 * o})`);
  wash.addColorStop(1, `rgba(244,70,30,${0.66 * o})`);
  ctx.fillStyle = wash;
  const rr = rng(66);
  for (let i = 0; i < 7; i++) {
    const bx = x + (rr() * 2 - 1) * 520, w = 22 + rr() * 90, tilt = (rr() - 0.5) * 300 + Math.sin(time * 4 + i) * 22;
    ctx.beginPath(); ctx.moveTo(bx - w * 0.3, 20); ctx.lineTo(bx + w * 0.3, 20); ctx.lineTo(bx + tilt + w, -H); ctx.lineTo(bx + tilt - w, -H); ctx.closePath(); ctx.fill();
  }
}

function becoDrawEmbers(ctx) {
  for (const q of Beco.embers) {
    const k = 1 - q.age / q.life, s = q.size * (0.45 + k * 0.55);
    ctx.fillStyle = k > 0.5 ? '#ff8a2c' : '#c22e1c';
    ctx.fillRect(q.x - s / 2, q.y - s / 2, s, s);
    ctx.fillStyle = 'rgba(20,10,12,0.8)';
    ctx.fillRect(q.x - s / 2, q.y + s / 2, s, 1.2);
  }
}

// mão de sombra: sobe depressa, crispa os dedos e some puxada para baixo
function becoHandPose(H) {
  const t = H.age / H.life, up = t < 0.42 ? becoEaseOut(t / 0.42) : 1 - Math.pow((t - 0.42) / 0.58, 2.2);
  return { up, claw: clamp((t - 0.25) / 0.3, 0, 1) };
}
function becoEaseOut(k) { return 1 - Math.pow(1 - k, 3); }

function becoDrawHand(ctx, H, time) {
  const { up, claw } = becoHandPose(H), reach = H.reach * up;
  if (reach < 6) return;
  const tipX = H.x + Math.sin(H.lean) * reach + Math.sin(time * 9 + H.ph) * 4, tipY = H.y - Math.cos(H.lean) * reach;
  const midX = (H.x + tipX) / 2 + Math.sin(H.ph) * 26, midY = (H.y + tipY) / 2;
  // no meio da luta ela é de fundo: mais clara e menor que qualquer lutador, para não disputar a leitura
  const ink = H.tall ? BECO_HAND_INK : BECO_HAND_FAR;
  ctx.strokeStyle = ink; ctx.fillStyle = ink; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.lineWidth = 12 * H.w;
  ctx.beginPath(); ctx.moveTo(H.x, H.y); ctx.quadraticCurveTo(midX, midY, tipX, tipY); ctx.stroke();
  const a0 = Math.atan2(tipY - midY, tipX - midX), palm = 13 * H.w;
  ctx.beginPath(); ctx.arc(tipX, tipY, palm, 0, TAU); ctx.fill();
  ctx.lineWidth = 4 * H.w;
  ctx.beginPath();
  for (let f = 0; f < 5; f++) {
    const fan = ((f - 2) / 2) * H.spread * (1 - claw * 0.3), a = a0 + fan, L = (f === 0 || f === 4 ? 24 : 34) * H.w;
    const jx = tipX + Math.cos(a) * L, jy = tipY + Math.sin(a) * L, bend = a + (f < 2 ? 1 : -1) * claw * 1.1;
    ctx.moveTo(tipX + Math.cos(a) * palm * 0.7, tipY + Math.sin(a) * palm * 0.7);
    ctx.lineTo(jx, jy);
    ctx.lineTo(jx + Math.cos(bend) * L * 0.6, jy + Math.sin(bend) * L * 0.6);
  }
  ctx.stroke();
}

// ---------- poças ----------
function becoPuddlePath(ctx) {
  ctx.beginPath();
  for (const P of Beco.puddles) { ctx.moveTo(P.x + P.rx, P.y); ctx.ellipse(P.x, P.y, P.rx, P.ry, 0, 0, TAU); }
}

function becoWaveAt(x) {
  for (const P of Beco.puddles) {
    if (Math.abs(x - P.x) > P.rx) continue;
    const u = ((x - P.x) / P.rx + 1) * 0.5 * (BECO_WAVE_COLS - 1), i = Math.min(BECO_WAVE_COLS - 2, u | 0);
    return lerp(P.h[i], P.h[i + 1], u - i);
  }
  return 0;
}

// membro espelhado na água: subdividido para a onda dobrar a linha
function becoReflectLimb(ctx, a, b, first) {
  for (let k = first ? 0 : 1; k <= 3; k++) {
    const u = k / 3, x = lerp(a[0], b[0], u), y = lerp(a[1], b[1], u), w = clamp(becoWaveAt(x), -BECO_WAVE_BEND, BECO_WAVE_BEND);
    const rx = x + w * 1.2, ry = 3 - y * BECO_REFLECT + w * 0.5;
    if (first && k === 0) ctx.moveTo(rx, ry); else ctx.lineTo(rx, ry);
  }
}

function becoReflectFighters(ctx, G) {
  ctx.strokeStyle = 'rgba(14,11,16,0.8)'; ctx.fillStyle = 'rgba(14,11,16,0.8)'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const view of G.views) {
    const S = view.S;
    if (!S || !S.hip) continue;
    ctx.lineWidth = (S.R ? S.R.lw : 11) * 0.7;
    ctx.beginPath();
    for (const limb of BECO_LIMBS) for (let i = 1; i < limb.length; i++) if (S[limb[i - 1]] && S[limb[i]]) becoReflectLimb(ctx, S[limb[i - 1]], S[limb[i]], i === 1);
    ctx.stroke();
    if (S.head) { ctx.beginPath(); ctx.ellipse(S.head[0] + clamp(becoWaveAt(S.head[0]), -BECO_WAVE_BEND, BECO_WAVE_BEND) * 1.2, 3 - S.head[1] * BECO_REFLECT, 14, 5, 0, 0, TAU); ctx.fill(); }
  }
}

function becoReflectLamps(ctx, time) {
  for (const L of Beco.lamps) {
    const a = (1 - L.dim) * becoFlicker(L.i, time);
    if (a < 0.05) continue;
    const w = becoWaveAt(L.x) * 3;
    ctx.fillStyle = `rgba(255,206,130,${0.34 * a})`;
    ctx.beginPath(); ctx.ellipse(L.x + w, 22, 16 + Math.abs(w), 26, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = `rgba(255,232,180,${0.6 * a})`;
    ctx.beginPath(); ctx.ellipse(L.x + w * 1.4, 22, 3 + Math.abs(w) * 0.5, 26, 0, 0, TAU); ctx.fill();
  }
}

function becoDrawRipples(ctx) {
  ctx.lineWidth = 1.4;
  for (const P of Beco.puddles) {
    for (const R of P.rings) {
      const k = R.age / R.life, r = 6 + k * (40 + R.amp * 90);
      ctx.strokeStyle = `rgba(246,244,240,${(1 - k) * (0.35 + R.amp * 0.55)})`;
      ctx.beginPath(); ctx.ellipse(R.x, P.y, r, r * (P.ry / P.rx) * 1.4, 0, 0, TAU); ctx.stroke();
      if (R.amp > 0.3) {
        ctx.beginPath(); ctx.ellipse(R.x, P.y, r * 0.6, r * 0.6 * (P.ry / P.rx) * 1.4, 0, 0, TAU); ctx.stroke();
      }
    }
    // cristas da onda: traços claros onde a água está alta
    ctx.strokeStyle = 'rgba(244,240,236,0.5)';
    ctx.beginPath();
    for (let i = 1; i < BECO_WAVE_COLS - 1; i++) {
      if (Math.abs(P.h[i]) < 1.1) continue;
      const x = P.x + (i / (BECO_WAVE_COLS - 1) * 2 - 1) * P.rx, s = Math.sqrt(Math.max(0, 1 - Math.pow((x - P.x) / P.rx, 2)));
      ctx.moveTo(x - 4, P.y + P.h[i] * 0.5 * s); ctx.lineTo(x + 4, P.y + P.h[i] * 0.5 * s);
    }
    ctx.stroke();
  }
}

function becoDrawPuddles(ctx, G, time) {
  const open = Beco.open;
  const g = ctx.createLinearGradient(0, 0, 0, 48);
  g.addColorStop(0, `rgb(${196 + 40 * open | 0},${192 - 90 * open | 0},${190 - 100 * open | 0})`);
  g.addColorStop(1, `rgb(${112 + 90 * open | 0},${104 - 60 * open | 0},${112 - 70 * open | 0})`);
  ctx.save();
  becoPuddlePath(ctx);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.clip();
  becoReflectLamps(ctx, time);
  if (G && G.views) becoReflectFighters(ctx, G);
  becoDrawRipples(ctx);
  ctx.restore();
  ctx.strokeStyle = 'rgba(18,14,18,0.5)'; ctx.lineWidth = 1.6;
  becoPuddlePath(ctx);
  ctx.stroke();
}

function becoFloor(ctx, time, cam, V) {
  Beco.ready();
  const G = Beco.G, reach = V.w / 2 / cam.s + BECO_LAMP_CULL, onView = L => Math.abs(L.x - cam.x) < reach;
  if (G && G.views) becoDrawHalos(ctx, G);
  becoDrawCable(ctx);
  for (const L of Beco.lamps) if (onView(L)) { becoDrawPool(ctx, L, time); becoDrawLamp(ctx, L, time); }
  becoDrawPuddles(ctx, G, time);
  if (G && G.M) becoDrawLongShadows(ctx, G);
  becoDrawRift(ctx, time);
  becoDrawEmbers(ctx);
  for (const H of Beco.hands) becoDrawHand(ctx, H, time);
}

// ---------- primeiro plano ----------
function becoDrawFogFront(ctx, env) {
  const tex = becoFogTexture(ctx, [226, 222, 218]), F = env && env.M ? env.M.fighters : null;
  for (const q of Beco.fog) {
    if (!q.front) continue;
    let a = q.a;
    if (F) for (const f of F) a *= clamp((Math.hypot(q.x - f.x, (q.y + q.dy - (f.y - 80)) * 0.7) - 70) / 190, 0, 1);
    if (a > 0.01) becoDrawPuff(ctx, q, tex, a);
  }
  ctx.globalAlpha = 1;
}

function becoDrawPaper(ctx, p, cam) {
  const x = cam.x + (p.x - cam.x) * p.z, y = cam.y + (p.y - cam.y) * p.z, s = p.s * p.z;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(p.a);
  ctx.scale(s, s * (0.35 + 0.65 * Math.abs(Math.cos(p.a * 1.7 + p.ph))));
  if (p.leaf) {
    ctx.fillStyle = p.tone < 0.5 ? '#2a1c18' : '#4a2a1c';
    ctx.beginPath(); ctx.moveTo(-11, 0); ctx.quadraticCurveTo(0, -8, 11, 0); ctx.quadraticCurveTo(0, 8, -11, 0); ctx.fill();
  } else {
    ctx.fillStyle = p.tone < 0.5 ? '#ccc3ad' : '#b6ac95';
    ctx.beginPath(); ctx.moveTo(-13, -16); ctx.lineTo(13, -15); ctx.lineTo(12, 9); ctx.lineTo(6, 16); ctx.lineTo(0, 11); ctx.lineTo(-6, 17); ctx.lineTo(-13, 12); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(20,16,18,0.75)'; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.fillStyle = 'rgba(30,24,26,0.7)';
    ctx.fillRect(-9, -11, 18, 3); ctx.fillRect(-9, -5, 12, 1.5); ctx.fillRect(-9, -1, 15, 1.5);
  }
  ctx.restore();
}

// chuva fina em tela: clara contra o escuro do alto, escura contra a neblina
function becoDrawRain(ctx, cam, V, time) {
  const K = V.h / 1080, rr = rng(913);
  const g = ctx.createLinearGradient(0, V.y, 0, V.y + V.h);
  g.addColorStop(0, 'rgba(222,226,238,0.42)');
  g.addColorStop(0.45, 'rgba(120,124,142,0.34)');
  g.addColorStop(1, 'rgba(46,48,62,0.4)');
  ctx.strokeStyle = g; ctx.lineWidth = 1.25 * K;
  ctx.beginPath();
  for (let i = 0; i < BECO_RAIN_N; i++) {
    const sx = rr(), sy = rr(), sp = (1100 + rr() * 500) * K, len = (14 + rr() * 16) * K;
    const x = ((sx * V.w - time * 210 * K - cam.x * cam.s * 0.3) % V.w + V.w) % V.w;
    const y = V.y + (((sy * V.h + time * sp) % V.h) + V.h) % V.h;
    ctx.moveTo(V.x + x, y); ctx.lineTo(V.x + x - len * 0.2, y + len);
  }
  ctx.stroke();
}

// moldura: escurece as laterais e sobe o vermelho quando a fenda abre
function becoDrawFrame(ctx, cam, V) {
  for (const s of [0, 1]) {
    const x0 = s ? V.x + V.w : V.x, x1 = s ? V.x + V.w * 0.92 : V.x + V.w * 0.08;
    const side = ctx.createLinearGradient(x0, 0, x1, 0);
    side.addColorStop(0, 'rgba(10,6,12,0.22)');
    side.addColorStop(1, 'rgba(10,6,12,0)');
    ctx.fillStyle = side;
    ctx.fillRect(Math.min(x0, x1), V.y, V.w * 0.08, V.h);
  }
  const o = Beco.open;
  if (o > 0.02) {
    const fy = V.y + V.h / 2 + cam.oy + (0 - cam.y) * cam.s;
    const red = ctx.createLinearGradient(0, fy + 40 * cam.s, 0, fy - V.h * 0.75);
    red.addColorStop(0, `rgba(235,44,24,${0.4 * o})`);
    red.addColorStop(0.4, `rgba(170,20,20,${0.1 * o})`);
    red.addColorStop(1, 'rgba(120,10,16,0)');
    ctx.fillStyle = red;
    ctx.fillRect(V.x, V.y, V.w, V.h);
  }
}

function becoFront(ctx, time, cam, V, env) {
  Beco.ready();
  becoDrawFogFront(ctx, env);
  for (const p of Beco.papers) becoDrawPaper(ctx, p, cam);
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  becoDrawRain(ctx, cam, V, time);
  becoDrawFrame(ctx, cam, V);
  ctx.restore();
}
