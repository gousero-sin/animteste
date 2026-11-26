// Arcanos — Mestre dos Portais: AS PORTAS (só apresentação; lê F.prtDoor e F.prtPocket da simulação). Nada é redondo:
//  - DE PÉ e NA PAREDE (vistas de frente): batente retangular de madeira escura, ferragem de latão, duas folhas com
//    DOBRADIÇA DE MOLA (o ângulo é uma mola amortecida que passa do ponto ao abrir e ao bater). Dentro, o céu do outro
//    lado: PORTA DO DIA (céu claro com nuvens) e PORTA DA NOITE (violeta com estrelas); o par é sempre um de cada.
//  - ALÇAPÃO (no chão, vista lateral): trapézio em perspectiva na faixa do chão (124 em cima, 150 embaixo, 18 de fundo),
//    contorno de tinta grosso, as duas folhas abrindo para baixo da linha do chão dentro do recorte, o céu do par lá
//    dentro e a COLUNA DE LUZ fina subindo da fresta. A ESCOTILHA é o mesmo desenho invertido na linha do teto.
//  - FORA DO QUADRO: a porta vira uma seta de latão na borda da tela com a fechadura acesa; a escotilha acima do
//    enquadramento ganha uma fechadura na borda de cima.
// Um efeito persistente por Porteiro (FXD.prtDoors, camada de trás, recriado no 'frame.gate'), com as molas das folhas
// no passo da simulação; porta que fecha vira FXD.prtShut (as folhas batem e o batente some).
'use strict';

const PRT_DOOR_W = 84, PRT_DOOR_H = 204, PRT_TRAP_TOP = 62, PRT_TRAP_BOT = 75, PRT_TRAP_D = 18;
const PRT_WOOD = '#3a2a22', PRT_WOOD_HI = '#5c4636', PRT_WOOD_LO = '#241914';
const prtSkyRGB = kind => (kind ? PRT_NIGHT_RGB : PRT_DAY_RGB);

// o céu do outro lado, num retângulo (x, y, w, h) já recortado: Dia (nuvens) ou Noite (estrelas)
function prtSky(ctx, x, y, w, h, kind, t, seed) {
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  if (kind) { g.addColorStop(0, '#120c33'); g.addColorStop(0.6, '#3b2a8a'); g.addColorStop(1, PRT_NIGHT); }
  else { g.addColorStop(0, '#7cc0ff'); g.addColorStop(0.65, '#cfe8ff'); g.addColorStop(1, PRT_DAY); }
  ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  const rr = rng(seed || 7);
  if (kind) {
    for (let i = 0; i < 16; i++) {
      const sx = x + rr() * w, sy = y + rr() * h * 0.8, tw = 0.5 + 0.5 * Math.sin(t * 3 + i * 1.7);
      ctx.fillStyle = `rgba(255,255,255,${0.4 + 0.6 * tw})`; ctx.fillRect(sx, sy, 1.6 + (i % 3 === 0 ? 1 : 0), 1.6 + (i % 3 === 0 ? 1 : 0));
    }
    ctx.fillStyle = 'rgba(255,250,230,0.95)'; circle(ctx, x + w * 0.7, y + h * 0.22, Math.min(w, h) * 0.09); ctx.fill();
    ctx.fillStyle = g; circle(ctx, x + w * 0.74, y + h * 0.2, Math.min(w, h) * 0.08); ctx.fill();
  } else {
    for (let i = 0; i < 4; i++) {
      const cx = x + ((rr() * w + t * 12 * (1 + i * 0.3)) % (w + 60)) - 30, cy = y + h * (0.2 + rr() * 0.5), r = 10 + rr() * 12;
      ctx.fillStyle = 'rgba(255,255,255,0.88)';
      ctx.beginPath(); ctx.ellipse(cx, cy, r * 1.6, r * 0.6, 0, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.ellipse(cx + r * 0.5, cy - r * 0.4, r * 0.8, r * 0.6, 0, 0, TAU); ctx.fill();
    }
  }
}
// a fechadura: placa de latão com o buraco aceso (aquecendo: pisca; trancada: faísca vermelha)
function prtLockPlate(ctx, x, y, r, kind, warm, locked, t, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  prtFill(ctx, [[-r * 0.7, -r], [r * 0.7, -r], [r * 0.7, r], [-r * 0.7, r]], PRT_BRASS, PRT_INK, 1.4);
  const lit = warm > 0 ? (Math.floor(t * 10) % 2 ? 1 : 0.5) : 0.85;
  ctx.fillStyle = locked ? '#ff6a3a' : `rgba(${prtSkyRGB(kind)},${lit})`;
  ctx.beginPath(); ctx.arc(0, -r * 0.25, r * 0.28, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-r * 0.14, -r * 0.15); ctx.lineTo(r * 0.14, -r * 0.15); ctx.lineTo(r * 0.24, r * 0.55); ctx.lineTo(-r * 0.24, r * 0.55); ctx.closePath(); ctx.fill();
  ctx.restore();
  if (locked) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(255,140,80,0.9)'; ctx.lineWidth = 1.4;
    for (let i = 0; i < 5; i++) { const a = t * 9 + i * 1.3, L = r * (1.2 + (i % 2)); poly(ctx, [[x + Math.cos(a) * r * 0.6, y + Math.sin(a) * r * 0.6], [x + Math.cos(a) * L, y + Math.sin(a) * L]]); ctx.stroke(); }
    ctx.restore();
  } else prtGlow(ctx, [x, y], r * 2.4, warm > 0 ? 0.5 : 0.35, prtSkyRGB(kind));
}

// ---------- porta de pé / na parede, vista de frente ----------
// x = centro, n = para onde a boca aponta, a = abertura das folhas (mola: passa de 1 e volta), kind = Dia/Noite
function prtDrawUpright(ctx, o) {
  const { x, n, a, kind, t, slot, warm, locked, ghost } = o, W = PRT_DOOR_W, H = PRT_DOOR_H, top = -H;
  const half = W / 2, fw = 10, open = clamp(a, -0.15, 1.15);
  ctx.save(); ctx.globalAlpha *= ghost ? 0.82 : 1; ctx.lineJoin = 'round';
  // a luz do outro lado derramando no chão, para o lado da boca
  if (open > 0.05) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const rgb = prtSkyRGB(kind), sp = clamp(open, 0, 1);
    const g = ctx.createLinearGradient(x, 0, x + n * 160, 0);
    g.addColorStop(0, `rgba(${rgb},${0.38 * sp})`); g.addColorStop(1, `rgba(${rgb},0)`);
    ctx.fillStyle = g; poly(ctx, [[x - half, 0], [x + half, 0], [x + half + n * 150, 22], [x - half + n * 150, 22]]); ctx.closePath(); ctx.fill();
    prtGlow(ctx, [x, -H * 0.5], H * 0.75, 0.45 * sp, rgb);
    ctx.restore();
  }
  // o vão: o céu do outro lado
  ctx.save(); ctx.beginPath(); ctx.rect(x - half, top, W, H); ctx.clip();
  prtSky(ctx, x - half, top, W, H, kind, t, slot * 31 + kind * 7 + 3);
  ctx.restore();
  // as duas folhas: dobradiça nos lados, a borda livre vem para a frente (mais alta, perspectiva) e abre para a boca
  const lean = n * 10 * Math.sin(Math.PI * clamp(open, 0, 1) * 0.5);
  for (const side of [-1, 1]) {
    const hx = x + side * half, vis = half * Math.cos(clamp(open, -0.15, 1) * Math.PI * 0.46), grow = 1 + 0.1 * Math.sin(clamp(open, 0, 1) * Math.PI * 0.5);
    const fx = hx - side * vis + lean * (side === n ? 0.4 : 1);
    const leaf = [[hx, top], [fx, top - (grow - 1) * H * 0.3], [fx, (grow - 1) * 6], [hx, 0]];
    prtFill(ctx, leaf, side < 0 ? PRT_WOOD_HI : PRT_WOOD, PRT_INK, 2);
    // almofadas da folha e a ferragem
    const pw = Math.abs(fx - hx);
    if (pw > 10) {
      ctx.strokeStyle = 'rgba(0,0,0,0.45)'; ctx.lineWidth = 1.3;
      for (const [y0, y1] of [[top + 14, top + 86], [top + 104, -14]]) {
        const ix0 = lerp(hx, fx, 0.2), ix1 = lerp(hx, fx, 0.8);
        poly(ctx, [[ix0, y0], [ix1, y0], [ix1, y1], [ix0, y1]]); ctx.closePath(); ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(255,220,170,0.18)'; ctx.lineWidth = 1; poly(ctx, [[lerp(hx, fx, 0.2) + 1, top + 15], [lerp(hx, fx, 0.8) - 1, top + 15]]); ctx.stroke();
    }
    // a placa da fechadura na borda livre (só com a folha fechada ou quase)
    if (open < 0.5) prtLockPlate(ctx, fx + side * 6 * (1 - open), -H * 0.48, 7, kind, warm, locked, t);
  }
  // o batente: madeira escura, a soleira, a verga com a plaquinha I / II e o sol ou a lua
  const fr = [[x - half - fw, 2], [x - half - fw, top - fw - 4], [x + half + fw, top - fw - 4], [x + half + fw, 2], [x + half, 2], [x + half, top], [x - half, top], [x - half, 2]];
  prtFill(ctx, fr, PRT_WOOD_LO, PRT_INK, 3);
  ctx.strokeStyle = `rgba(${PRT_AMBER_RGB},0.6)`; ctx.lineWidth = 1.2; poly(ctx, [[x - half - fw + 2, 0], [x - half - fw + 2, top - fw - 2], [x + half + fw - 2, top - fw - 2]]); ctx.stroke();
  for (const side of [-1, 1]) for (const y of [top + 22, -24]) { ctx.fillStyle = PRT_BRASS; ctx.fillRect(x + side * (half + 2) - 3, y - 6, 6, 12); ctx.strokeStyle = PRT_INK; ctx.lineWidth = 1; ctx.strokeRect(x + side * (half + 2) - 3, y - 6, 6, 12); }
  const py = top - fw - 4;
  prtFill(ctx, [[x - 16, py - 13], [x + 16, py - 13], [x + 16, py + 1], [x - 16, py + 1]], PRT_BRASS, PRT_INK, 1.4);
  ctx.fillStyle = PRT_INK; ctx.font = '700 11px "Bebas Neue", Impact, sans-serif'; ctx.textAlign = 'center'; ctx.fillText(slot ? 'II' : 'I', x - 6, py - 2);
  ctx.fillStyle = kind ? PRT_NIGHT : '#ff9d2e'; circle(ctx, x + 8, py - 6, 3.4); ctx.fill();
  if (kind) { ctx.fillStyle = PRT_BRASS; circle(ctx, x + 9.6, py - 7, 2.8); ctx.fill(); }
  // a seta na soleira: para que lado a boca aponta
  ctx.fillStyle = `rgba(${prtSkyRGB(kind)},0.85)`; poly(ctx, [[x + n * 10, 8], [x + n * 22, 12], [x + n * 10, 16]]); ctx.closePath(); ctx.fill();
  ctx.restore();
}

// ---------- alçapão (no chão) e escotilha (no teto) ----------
// up = +1 no alçapão (a luz sobe), -1 na escotilha (a luz desce); y0 = a linha do chão ou do teto
function prtDrawTrap(ctx, o) {
  const { x, y0, up, a, kind, t, slot, warm, locked, ghost } = o, T = PRT_TRAP_TOP, B = PRT_TRAP_BOT, D = PRT_TRAP_D * up;
  const open = clamp(a, -0.15, 1.15), rgb = prtSkyRGB(kind);
  ctx.save(); ctx.globalAlpha *= ghost ? 0.82 : 1; ctx.lineJoin = 'round';
  // a escotilha precisa de teto: uma viga escura de madeira na linha
  if (up < 0) {
    prtFill(ctx, [[x - B - 40, y0 - 30], [x + B + 40, y0 - 30], [x + B + 30, y0 - 22], [x - B - 30, y0 - 22]], PRT_WOOD_LO, PRT_INK, 2);
  }
  const trap = up > 0 ? [[x - T, y0], [x + T, y0], [x + B, y0 + D], [x - B, y0 + D]] : [[x - B, y0 + D], [x + B, y0 + D], [x + T, y0], [x - T, y0]];
  // o recorte: o céu do outro lado e as folhas abrindo para dentro (para baixo do chão / para cima do teto)
  ctx.save(); poly(ctx, trap); ctx.closePath(); ctx.clip();
  prtSky(ctx, x - B, Math.min(y0, y0 + D), B * 2, Math.abs(D) + 1, kind, t, slot * 17 + kind * 5 + 1);
  const gap = clamp(open, 0, 1.15);
  for (const side of [-1, 1]) {
    const vis = lerp(1, 0.08, clamp(gap, 0, 1)) + Math.max(0, -open) * 0.1;
    const hx0 = x + side * T, hx1 = x + side * B, fx0 = hx0 - side * T * vis, fx1 = hx1 - side * B * vis;
    const leaf = up > 0 ? [[hx0, y0], [fx0, y0], [fx1, y0 + D], [hx1, y0 + D]] : [[hx1, y0 + D], [fx1, y0 + D], [fx0, y0], [hx0, y0]];
    prtFill(ctx, leaf, side < 0 ? PRT_WOOD_HI : PRT_WOOD, PRT_INK, 1.6);
    // as tábuas e a cinta de ferro
    ctx.strokeStyle = 'rgba(0,0,0,0.45)'; ctx.lineWidth = 1;
    for (const u of [0.33, 0.66]) { const a0 = lerp(hx0, fx0, u), a1 = lerp(hx1, fx1, u); poly(ctx, [[a0, y0], [a1, y0 + D]]); ctx.stroke(); }
    ctx.strokeStyle = '#2a2c33'; ctx.lineWidth = 2.6; poly(ctx, [[lerp(hx0, fx0, 0.15), y0 + D * 0.5], [lerp(hx0, fx0, 0.85), y0 + D * 0.5]]); ctx.stroke();
  }
  ctx.restore();
  // o contorno de tinta grosso (lê a 30%) e a borda de latão da boca
  prtFill(ctx, trap, null, PRT_INK, 3);
  ctx.strokeStyle = PRT_BRASS; ctx.lineWidth = 1.6; poly(ctx, [[x - T, y0], [x + T, y0]]); ctx.stroke();
  if (open < 0.5) prtLockPlate(ctx, x, y0 + D * 0.5, 6, kind, warm, locked, t, Math.PI / 2);
  // a coluna de luz fina saindo da fresta (sobe do alçapão, desce da escotilha): fina, na cor do céu, com o fio branco
  // no meio — por cima (não aditiva) para ler também no fundo claro do Templo Nevado
  if (open > 0.04) {
    const k = clamp(open, 0, 1), w = T * 0.9 * k, y1 = y0 - up * 60 * (0.6 + 0.4 * k);
    const g = ctx.createLinearGradient(0, y0, 0, y1);
    g.addColorStop(0, `rgba(${rgb},${0.75 * k})`); g.addColorStop(1, `rgba(${rgb},0)`);
    ctx.fillStyle = g; ctx.fillRect(x - w / 2, Math.min(y0, y1), w, Math.abs(y1 - y0));
    const g2 = ctx.createLinearGradient(0, y0, 0, y1);
    g2.addColorStop(0, `rgba(255,255,255,${0.8 * k})`); g2.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g2; ctx.fillRect(x - w * 0.1, Math.min(y0, y1), w * 0.2, Math.abs(y1 - y0));
    // as bordas da coluna, finas e escuras, para ela não virar mancha branca
    ctx.strokeStyle = `rgba(13,15,22,${0.35 * k})`; ctx.lineWidth = 1;
    for (const sx of [-1, 1]) { poly(ctx, [[x + sx * w / 2, y0], [x + sx * w / 2, lerp(y0, y1, 0.7)]]); ctx.stroke(); }
    // partículas de luz subindo
    for (let i = 0; i < 5; i++) {
      const u = (t * 0.8 + i * 0.21) % 1, px = x + Math.sin(i * 2.3 + t) * w * 0.35, py = y0 - up * 60 * u;
      ctx.fillStyle = `rgba(${rgb},${0.9 * (1 - u)})`; ctx.fillRect(px - 1.2, py - 1.2, 2.4, 2.4);
    }
  }
  ctx.restore();
}

// ---------- uma porta qualquer (decide o desenho pela superfície) ----------
function prtDrawDoor(ctx, d, a, t, slot, ghost) {
  const warm = d.warm || 0, locked = d.lockT > 0;
  const o = { a, kind: d.kind, t, slot, warm, locked, ghost: !!ghost, n: d.n };
  if (d.surf === 'floor') prtDrawTrap(ctx, Object.assign(o, { x: d.x, y0: 0, up: 1 }));
  else if (d.surf === 'ceil') prtDrawTrap(ctx, Object.assign(o, { x: d.x, y0: PRT_CEIL, up: -1 }));
  else prtDrawUpright(ctx, Object.assign(o, { x: d.surf === 'wall' ? d.x + d.n * (PRT_DOOR_W / 2 + 12) : d.x }));
}
// o centro de desenho de uma porta (para a seta fora do quadro)
function prtDoorDrawCenter(d) {
  if (d.surf === 'floor') return [d.x, 0];
  if (d.surf === 'ceil') return [d.x, PRT_CEIL];
  return [d.surf === 'wall' ? d.x + d.n * (PRT_DOOR_W / 2 + 12) : d.x, -PRT_DOOR_H / 2];
}
// fora do quadro: seta de latão na borda com a fechadura acesa
function prtOffscreen(ctx, d, env) {
  const c = env && env.cam, V = env && env.V;
  if (!c || !V || !(c.s > 0)) return;
  const hw = V.w / 2 / c.s, hh = V.h / 2 / c.s, p = prtDoorDrawCenter(d), pad = 26 / c.s;
  const x0 = c.x - hw + pad, x1 = c.x + hw - pad, y0 = c.y - hh + 78 / c.s, y1 = c.y + hh - pad;
  // (em cima, abaixo da faixa das barras de vida: a escotilha atrás do HUD também ganha a fechadura)
  if (p[0] >= x0 && p[0] <= x1 && p[1] >= y0 && p[1] <= y1) return;
  const qx = clamp(p[0], x0, x1), qy = clamp(p[1], y0, y1), ang = Math.atan2(p[1] - qy, p[0] - qx), k = 1 / c.s;
  ctx.save(); ctx.translate(qx, qy); ctx.scale(k, k);
  ctx.rotate(ang);
  prtFill(ctx, [[14, 0], [-4, -11], [-4, 11]], PRT_BRASS, PRT_INK, 2);
  ctx.rotate(-ang);
  prtLockPlate(ctx, 0, 0, 7, d.kind, d.warm || 0, d.lockT > 0, Effects.time);
  ctx.restore();
}

// a mola das folhas: passa do ponto ao abrir e ao bater
function prtLeafSpring(L, open) {
  const k = 420, c = 13;
  L.v += (k * ((open ? 1 : 0) - L.a) - c * L.v) * DT;
  L.a += L.v * DT;
  if (!Number.isFinite(L.a)) { L.a = open ? 1 : 0; L.v = 0; }
}
FXD.prtDoors = {
  layer: 'back', life: 1e7,
  step(e, age, env) {
    const M = env && env.M, F = M && M.fighters ? M.fighters[e.slot] : null;
    if (!F || F.char !== 'gate') { e.life = 0; return; }
    if (!e.leaves) e.leaves = {};
    const keep = {};
    for (const d of (F.prtDoor || []).concat(F.prtPocket || [])) {
      const L = e.leaves[d.id] || { a: 0, v: 0 };
      prtLeafSpring(L, d.pocket ? d.lockT <= 0 : prtOpen(d) && F.prtDoor.length === 2);
      keep[d.id] = L;
    }
    e.leaves = keep;
  },
  draw(ctx, e, age, env) {
    const M = env && env.M, F = M && M.fighters ? M.fighters[e.slot] : null;
    if (!F || F.char !== 'gate') return;
    const t = Effects.time, L = e.leaves || {};
    for (const d of F.prtDoor || []) prtDrawDoor(ctx, d, L[d.id] ? L[d.id].a : 0, t, e.slot, false);
    // as de bolso somem nos últimos 8 quadros da vida (não saem do quadro de repente)
    for (const d of F.prtPocket || []) { ctx.save(); ctx.globalAlpha *= clamp(d.life / 8, 0, 1); prtDrawDoor(ctx, d, L[d.id] ? L[d.id].a : 0, t, e.slot, true); ctx.restore(); }
    for (const d of F.prtDoor || []) prtOffscreen(ctx, d, env);
  },
};
// porta que fechou: as folhas batem (mola de 1 para 0, passando do ponto) e o batente some
FXD.prtShut = {
  layer: 'back', life: 0.45,
  step(e) {
    if (!e.L) e.L = { a: e.a0 !== undefined ? e.a0 : 1, v: 0 };
    prtLeafSpring(e.L, false);
  },
  draw(ctx, e, age) {
    const k = age / e.life, d = e.d;
    ctx.save(); ctx.globalAlpha = 1 - k * k;
    prtDrawDoor(ctx, d, e.L ? e.L.a : 0, Effects.time, e.slot, d.pocket);
    ctx.restore();
  },
};
