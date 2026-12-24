// Visual e efeitos dos props de cenário (desenho em nanquim próprio para cada objeto dos 11 cenários).
'use strict';

const PRP_INK = '#141418';
const PRP_MAT_RGB = {
  metal: [195, 206, 224],
  stone: [148, 142, 138],
  wood: [176, 122, 74],
  ceramic: [216, 186, 140],
  crystal: [178, 132, 255],
};
const PRP_MAT_SFX = {
  metal: 'prpBreakMetal',
  stone: 'prpBreakStone',
  wood: 'prpBreakWood',
  ceramic: 'prpBreakCeramic',
  crystal: 'prpBreakCrystal',
};

function prpPoly(ctx, pts, fill, lw = 2.2) {
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  ctx.strokeStyle = PRP_INK; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.stroke();
}

function prpRect(ctx, x, y, w, h, fill, lw = 2.2) {
  if (fill) { ctx.fillStyle = fill; ctx.fillRect(x, y, w, h); }
  ctx.strokeStyle = PRP_INK; ctx.lineWidth = lw; ctx.strokeRect(x, y, w, h);
}

const PRP_ART = {
  templeLantern(ctx, t) {
    prpRect(ctx, -14, -10, 28, 10, '#6e6a64');
    prpRect(ctx, -9, -40, 18, 30, '#848078');
    const glow = 0.72 + 0.25 * Math.sin(t * 5);
    ctx.fillStyle = `rgba(255,196,90,${glow})`; ctx.fillRect(-6, -34, 12, 16);
    prpPoly(ctx, [[-21, -40], [0, -60], [21, -40]], '#56524e');
    ctx.strokeStyle = '#d4a246'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, -61, 4, 0, TAU); ctx.stroke();
  },
  templeUrn(ctx) {
    prpPoly(ctx, [[-12, 0], [-18, -22], [-13, -42], [-15, -49], [15, -49], [13, -42], [18, -22], [12, 0]], '#d8c8ae');
    ctx.strokeStyle = '#3b6a94'; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(-15, -24); ctx.lineTo(15, -24); ctx.moveTo(-13, -36); ctx.lineTo(13, -36); ctx.stroke();
  },
  templeBrazier(ctx, t) {
    prpPoly(ctx, [[-18, 0], [-14, -14], [14, -14], [18, 0]], '#4f3c26');
    prpPoly(ctx, [[-22, -34], [-14, -14], [14, -14], [22, -34]], '#9c7838');
    ctx.fillStyle = `rgba(255,130,50,${0.75 + 0.2 * Math.sin(t * 7)})`;
    ctx.beginPath(); ctx.ellipse(0, -35, 14, 5, 0, 0, TAU); ctx.fill();
  },
  stormRod(ctx, t) {
    prpRect(ctx, -12, -10, 24, 10, '#444b58');
    prpRect(ctx, -4, -68, 8, 58, '#8a9bb0');
    ctx.strokeStyle = '#d9b060'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(0, -68, 7, 0, TAU); ctx.stroke();
    if (Math.sin(t * 14) > 0.4) {
      ctx.strokeStyle = '#b4ecff'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(-8, -68); ctx.lineTo(0, -76); ctx.lineTo(9, -64); ctx.stroke();
    }
  },
  stormCrate(ctx) {
    prpRect(ctx, -24, -46, 48, 46, '#7b5838');
    ctx.strokeStyle = '#3c434f'; ctx.lineWidth = 4;
    ctx.strokeRect(-22, -44, 44, 42);
    ctx.beginPath(); ctx.moveTo(-22, -44); ctx.lineTo(22, -2); ctx.stroke();
  },
  stormRock(ctx) {
    prpPoly(ctx, [[-22, 0], [-20, -24], [-6, -38], [14, -32], [22, -14], [18, 0]], '#59606e');
    ctx.strokeStyle = 'rgba(210,224,240,0.45)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(-6, -34); ctx.lineTo(10, -28); ctx.stroke();
  },
  lavaIngot(ctx, t) {
    prpPoly(ctx, [[-24, 0], [-18, -28], [18, -28], [24, 0]], '#42363a');
    ctx.fillStyle = `rgba(255,112,36,${0.65 + 0.3 * Math.sin(t * 6)})`;
    ctx.fillRect(-15, -24, 30, 8);
    ctx.strokeStyle = '#ffdf88'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(-12, -20); ctx.lineTo(12, -20); ctx.stroke();
  },
  lavaBasalt(ctx) {
    prpPoly(ctx, [[-22, 0], [-24, -26], [-8, -42], [12, -38], [23, -18], [19, 0]], '#342c30');
    ctx.strokeStyle = '#ff6a28'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-12, -10); ctx.lineTo(0, -24); ctx.lineTo(12, -16); ctx.stroke();
  },
  lavaChain(ctx) {
    ctx.strokeStyle = PRP_INK; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.ellipse(-7, -14, 12, 16, -0.3, 0, TAU); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(9, -32, 12, 16, 0.3, 0, TAU); ctx.stroke();
    ctx.strokeStyle = '#6c6268'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.ellipse(-7, -14, 12, 16, -0.3, 0, TAU); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(9, -32, 12, 16, 0.3, 0, TAU); ctx.stroke();
  },
  abismoCrystal(ctx, t) {
    prpPoly(ctx, [[-14, 0], [-18, -32], [-2, -62], [14, -36], [12, 0]], '#5e32a8');
    prpPoly(ctx, [[-6, 0], [-2, -56], [8, -28], [5, 0]], `rgba(196,142,255,${0.55 + 0.25 * Math.sin(t * 4)})`, 1.4);
  },
  abismoCenser(ctx, t) {
    prpPoly(ctx, [[-16, 0], [-12, -18], [12, -18], [16, 0]], '#3a2d4c');
    prpPoly(ctx, [[-18, -36], [-12, -18], [12, -18], [18, -36], [0, -50]], '#6a5880');
    ctx.fillStyle = `rgba(182,118,255,${0.6 + 0.3 * Math.sin(t * 5)})`;
    ctx.beginPath(); ctx.arc(0, -28, 6, 0, TAU); ctx.fill();
  },
  abismoPillar(ctx) {
    prpPoly(ctx, [[-20, 0], [-18, -50], [-4, -44], [10, -54], [20, -40], [20, 0]], '#423c4e');
    ctx.strokeStyle = 'rgba(170,150,210,0.35)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(-8, -42); ctx.lineTo(-8, -4); ctx.moveTo(6, -46); ctx.lineTo(6, -4); ctx.stroke();
  },
  becoTrash(ctx) {
    prpPoly(ctx, [[-18, 0], [-21, -48], [21, -48], [18, 0]], '#7f8996');
    prpRect(ctx, -23, -55, 46, 8, '#9aa4b2');
    ctx.strokeStyle = '#4e5662'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-9, -44); ctx.lineTo(-8, -4); ctx.moveTo(0, -44); ctx.lineTo(0, -4); ctx.moveTo(9, -44); ctx.lineTo(8, -4); ctx.stroke();
    ctx.strokeStyle = PRP_INK; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(-6, -55); ctx.lineTo(-4, -60); ctx.lineTo(4, -60); ctx.lineTo(6, -55); ctx.stroke();
  },
  becoHydrant(ctx) {
    prpRect(ctx, -18, -10, 36, 10, '#5a606c');
    prpRect(ctx, -12, -34, 24, 24, '#a63834');
    prpRect(ctx, -17, -28, 34, 8, '#8a2c29');
    ctx.fillStyle = '#c84a42'; ctx.beginPath(); ctx.arc(0, -34, 12, Math.PI, 0); ctx.fill();
    ctx.strokeStyle = PRP_INK; ctx.lineWidth = 2.2; ctx.stroke();
  },
  becoCrate(ctx) {
    prpRect(ctx, -24, -44, 48, 44, '#8d643c');
    ctx.strokeStyle = '#5c3e20'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-24, -22); ctx.lineTo(24, -22); ctx.moveTo(-22, -42); ctx.lineTo(22, -2); ctx.stroke();
  },
  necroUrn(ctx) {
    prpPoly(ctx, [[-11, 0], [-16, -24], [-11, -44], [11, -44], [16, -24], [11, 0]], '#dfd0a8');
    prpPoly(ctx, [[-12, -44], [-8, -56], [8, -56], [12, -44]], '#d8a632');
    ctx.strokeStyle = '#c49226'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(-14, -26); ctx.lineTo(14, -26); ctx.stroke();
  },
  necroScarab(ctx) {
    prpPoly(ctx, [[-20, -6], [-22, -30], [0, -48], [22, -30], [20, -6], [0, 0]], '#b4872c');
    ctx.strokeStyle = '#f6d67a'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, -24, 9, 0, TAU); ctx.stroke();
  },
  necroBlock(ctx) {
    prpRect(ctx, -23, -40, 46, 40, '#c8a872');
    ctx.strokeStyle = '#7e6032'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-12, -28); ctx.lineTo(12, -28); ctx.moveTo(0, -34); ctx.lineTo(0, -10); ctx.stroke();
  },
  acrecaoShard(ctx, t) {
    prpPoly(ctx, [[-20, 0], [-22, -26], [-4, -42], [18, -32], [22, -12], [14, 0]], '#4c4f66');
    ctx.strokeStyle = `rgba(255,196,110,${0.65 + 0.3 * Math.sin(t * 5)})`; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-12, -22); ctx.lineTo(4, -30); ctx.lineTo(14, -16); ctx.stroke();
  },
  acrecaoRing(ctx, t) {
    ctx.strokeStyle = PRP_INK; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.arc(0, -24, 18, 0, TAU); ctx.stroke();
    ctx.strokeStyle = '#9ea6c2'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(0, -24, 18, 0, TAU); ctx.stroke();
    ctx.fillStyle = `rgba(190,148,255,${0.65 + 0.3 * Math.sin(t * 6)})`;
    ctx.beginPath(); ctx.arc(0, -24, 6, 0, TAU); ctx.fill();
  },
  acrecaoCrystal(ctx) {
    prpPoly(ctx, [[-12, 0], [-16, -28], [0, -56], [16, -28], [12, 0]], '#865ce8');
    ctx.strokeStyle = '#efe0ff'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(0, -50); ctx.lineTo(0, -8); ctx.stroke();
  },
  lunarProbe(ctx) {
    prpPoly(ctx, [[-24, -6], [-18, -38], [18, -38], [24, -6]], '#d4a638');
    prpRect(ctx, -14, -32, 28, 18, '#385890');
    ctx.strokeStyle = '#dce4f0'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, -38); ctx.lineTo(8, -50); ctx.stroke();
  },
  lunarRock(ctx) {
    prpPoly(ctx, [[-21, 0], [-18, -24], [0, -36], [18, -26], [22, -8], [16, 0]], '#8b909a');
    ctx.fillStyle = '#686d78'; ctx.beginPath(); ctx.arc(-6, -16, 4, 0, TAU); ctx.arc(8, -12, 3, 0, TAU); ctx.fill();
  },
  lunarCanister(ctx) {
    prpRect(ctx, -13, -48, 26, 48, '#d4dce6');
    ctx.fillStyle = '#3b9be0'; ctx.fillRect(-12, -32, 24, 10);
    prpRect(ctx, -6, -55, 12, 7, '#647080');
  },
  recifeAnchor(ctx) {
    prpRect(ctx, -4, -50, 8, 46, '#5c6670');
    prpRect(ctx, -16, -42, 32, 6, '#5c6670');
    ctx.strokeStyle = '#5c6670'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(0, -18, 18, 0.25, Math.PI - 0.25); ctx.stroke();
    ctx.strokeStyle = PRP_INK; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.arc(0, -51, 5, 0, TAU); ctx.stroke();
  },
  recifeCoral(ctx) {
    prpPoly(ctx, [[-10, 0], [-18, -34], [-8, -46], [-2, -24], [6, -46], [18, -34], [10, 0]], '#df7466');
  },
  recifeAmphora(ctx) {
    prpPoly(ctx, [[-8, 0], [-16, -24], [-10, -48], [10, -48], [16, -24], [8, 0]], '#b48262');
    ctx.strokeStyle = '#5ca89a'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-13, -22); ctx.lineTo(13, -22); ctx.stroke();
  },
  quebraBollard(ctx) {
    prpRect(ctx, -20, -10, 40, 10, '#444b54');
    prpRect(ctx, -13, -44, 26, 34, '#5a6470');
    prpRect(ctx, -18, -52, 36, 9, '#727e8c');
  },
  quebraBarrel(ctx) {
    prpPoly(ctx, [[-17, 0], [-22, -28], [-17, -54], [17, -54], [22, -28], [17, 0]], '#865b38');
    ctx.strokeStyle = '#3a424e'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-20, -14); ctx.lineTo(20, -14); ctx.moveTo(-20, -40); ctx.lineTo(20, -40); ctx.stroke();
  },
  quebraBuoy(ctx) {
    ctx.fillStyle = '#e0483a'; ctx.beginPath(); ctx.arc(0, -22, 20, 0, TAU); ctx.fill();
    ctx.fillStyle = '#f2f0e8'; ctx.fillRect(-19, -27, 38, 10);
    ctx.strokeStyle = PRP_INK; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.arc(0, -22, 20, 0, TAU); ctx.stroke();
  },
  convesCannonball(ctx) {
    for (const [bx, by] of [[-11, -11], [11, -11], [0, -28]]) {
      ctx.fillStyle = '#3c404a'; ctx.beginPath(); ctx.arc(bx, by, 11, 0, TAU); ctx.fill();
      ctx.strokeStyle = PRP_INK; ctx.lineWidth = 2.2; ctx.stroke();
      ctx.fillStyle = 'rgba(210,220,235,0.45)'; ctx.beginPath(); ctx.arc(bx - 3, by - 3, 3, 0, TAU); ctx.fill();
    }
  },
  convesLantern(ctx, t) {
    prpRect(ctx, -13, -8, 26, 8, '#8a6b32');
    prpRect(ctx, -11, -38, 22, 30, `rgba(255,208,108,${0.72 + 0.24 * Math.sin(t * 6)})`);
    prpPoly(ctx, [[-15, -38], [0, -50], [15, -38]], '#a6823a');
  },
  convesBarrel(ctx) {
    PRP_ART.quebraBarrel(ctx);
  },
  sntCandelabra(ctx, t) {
    prpPoly(ctx, [[-14, 0], [-6, -10], [6, -10], [14, 0]], '#a88234');
    prpRect(ctx, -3, -52, 6, 42, '#c89e44');
    ctx.strokeStyle = '#c89e44'; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.moveTo(-16, -44); ctx.quadraticCurveTo(0, -34, 16, -44); ctx.stroke();
    for (const dx of [-15, 0, 15]) {
      prpRect(ctx, dx - 3, -58, 6, 12, '#f2e8cc', 1.4);
      ctx.fillStyle = `rgba(255,204,96,${0.75 + 0.22 * Math.sin(t * 8 + dx)})`;
      ctx.beginPath(); ctx.arc(dx, -62, 4, 0, TAU); ctx.fill();
    }
  },
  sntRelic(ctx, t) {
    prpPoly(ctx, [[-14, 0], [-8, -14], [8, -14], [14, 0]], '#8c6828');
    ctx.strokeStyle = PRP_INK; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(0, -32, 18, 0, TAU); ctx.stroke();
    ctx.strokeStyle = '#dbb156'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, -32, 18, 0, TAU); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, -32, 18, 7, t * 0.6, 0, TAU); ctx.stroke();
    ctx.fillStyle = `rgba(255,216,118,${0.7 + 0.25 * Math.sin(t * 5)})`;
    ctx.beginPath(); ctx.arc(0, -32, 5, 0, TAU); ctx.fill();
  },
  sntLectern(ctx) {
    prpPoly(ctx, [[-16, 0], [-8, -12], [8, -12], [16, 0]], '#482b24');
    prpRect(ctx, -5, -42, 10, 30, '#5a362c');
    prpPoly(ctx, [[-22, -48], [22, -42], [18, -36], [-22, -42]], '#683f32');
    prpPoly(ctx, [[-16, -53], [16, -48], [14, -42], [-18, -47]], '#7a1c2e', 1.6);
  },
  luxStand(ctx) {
    prpPoly(ctx, [[-14, 0], [-7, -8], [7, -8], [14, 0]], '#c89e44');
    prpRect(ctx, -3, -40, 6, 32, '#dfb85c');
    prpPoly(ctx, [[-14, -60], [-10, -38], [10, -38], [14, -60]], '#d8e0ea');
    prpRect(ctx, -4, -66, 8, 10, '#2e5838', 1.6);
  },
  luxStool(ctx) {
    ctx.strokeStyle = PRP_INK; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(-14, 0); ctx.lineTo(-9, -40); ctx.moveTo(14, 0); ctx.lineTo(9, -40); ctx.stroke();
    ctx.strokeStyle = '#d4aa52'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-14, 0); ctx.lineTo(-9, -40); ctx.moveTo(14, 0); ctx.lineTo(9, -40);
    ctx.moveTo(-11, -18); ctx.lineTo(11, -18); ctx.stroke();
    prpPoly(ctx, [[-19, -40], [-17, -54], [17, -54], [19, -40]], '#8c1a2e');
  },
  luxDecanter(ctx, t) {
    prpPoly(ctx, [[-15, 0], [-4, -8], [4, -8], [15, 0]], '#b8903c');
    prpRect(ctx, -3, -34, 6, 26, '#d4aa52');
    prpRect(ctx, -20, -38, 40, 5, '#e2be68');
    prpPoly(ctx, [[-9, -38], [-11, -50], [-4, -55], [4, -55], [11, -50], [9, -38]], `rgba(246,184,84,${0.78 + 0.15 * Math.sin(t * 4)})`, 1.8);
  },
};

// Desenho de um item (no chão, voando ou na mão): TODO desenho de prop passa por aqui. Primeiro o sprite renderizado
// (src/fx/prop-sprites.js, drawPropSprite; devolve false enquanto não carregou), senão o nanquim de PRP_ART.
// Origem no pé do item (base no centro), y para cima negativo; o contexto já vem girado e espelhado por quem chama.
// opts: { pr, rot (giro já aplicado), stage, glow, held, use } (tudo opcional).
function drawPropArt(ctx, kind, t, opts) {
  const o = opts || {};
  const sp = { rot: o.rot || 0, t, stage: o.stage || (o.pr && o.pr.stage), glow: o.glow || 0 };
  if (typeof drawPropSprite === 'function' && drawPropSprite(ctx, kind, sp)) return;
  const fn = PRP_ART[kind] || PRP_ART.becoCrate;
  fn(ctx, t, o.pr);
}

// ponto da mão no desenho do item (coordenadas do PRP_ART): o do sprite quando ele declara um, senão a conta do uso
function itmFxGripPoint(pr) {
  const meta = typeof PropSprites !== 'undefined' && PropSprites.meta ? PropSprites.meta(pr.kind) : null;
  if (meta && Array.isArray(meta.grip) && Number.isFinite(meta.grip[0]) && Number.isFinite(meta.grip[1])) return meta.grip;
  if (pr.itmUse === 'shield') return [0, -pr.h * 0.5];
  return [0, pr.itmUse === 'swing' ? -10 : -pr.h * 0.45];
}

// ---------- itens na mão (src/engine/itens.js): só apresentação ----------
const ITM_FX_FIRE_HALF = 95;     // o mesmo ITM_FIRE_HALF da simulação
const ITM_FX_FIRE_LIFE = 150;    // o mesmo ITM_FIRE_LIFE
const ITM_FX_HELD_K = 0.82;      // escala do item na mão
const ITM_FX_TRAIL_N = 7;        // quadros do rastro do golpe com item
const ITM_FX_TRAIL = [[], []];   // pontas do item por lutador (para o rastro)

// mão da frente do esqueleto (env.skels, de src/engine/render.js) e o ângulo do antebraço
function itmFxGrip(env, M, pr) {
  const S = env.skels && env.skels[pr.itmBy];
  if (S && S.hF && S.eF) {
    const dx = S.hF[0] - S.eF[0], dy = S.hF[1] - S.eF[1];
    return { x: S.hF[0], y: S.hF[1], ang: Math.atan2(dx, -dy) };
  }
  const F = M.fighters[pr.itmBy];
  return { x: F ? F.x + F.face * 34 : pr.x, y: F ? F.y - 96 : pr.y, ang: 0 };
}

function itmFxSwingAct(M, F) {
  const act = M.itm && M.itm.act ? M.itm.act[F.slot] : null;
  return F.st === 'itmUse' && act && act.use === 'swing' ? act : null;
}

function itmFxTrail(ctx, M, F, pts, act) {
  if (!act || pts.length < 2 || F.sf < act.a0 - 3 || F.sf > act.a1 + 6) return;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i], k = i / pts.length;
    ctx.fillStyle = `rgba(255,236,190,${0.42 * k})`;
    ctx.beginPath();
    ctx.moveTo(a.hx, a.hy); ctx.lineTo(a.tx, a.ty); ctx.lineTo(b.tx, b.ty); ctx.lineTo(b.hx, b.hy);
    ctx.closePath(); ctx.fill();
  }
  const last = pts[pts.length - 1];
  ctx.strokeStyle = 'rgba(255,250,235,0.85)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(pts[0].tx, pts[0].ty);
  for (const p of pts) ctx.lineTo(p.tx, p.ty);
  ctx.lineTo(last.tx, last.ty); ctx.stroke();
  ctx.restore();
}

// item preso na mão, girando com o antebraço; o escudo fica de pé na frente do corpo e brilha na defesa
function itmFxHeld(ctx, G, env, pr) {
  const M = G.M, F = M.fighters[pr.itmBy];
  if (!F) return;
  const g = itmFxGrip(env, M, pr), face = F.face, k = ITM_FX_HELD_K, t = G.time + pr.id * 0.7;
  const shield = pr.itmUse === 'shield', swing = pr.itmUse === 'swing';
  const ang = shield ? face * 0.14 : g.ang, grip = itmFxGripPoint(pr);
  // rastro do golpe: base (mão) e ponta do item a cada quadro da simulação
  if (swing) {
    const pts = ITM_FX_TRAIL[pr.itmBy];
    const len = Math.max(10, pr.h + grip[1]) * k;
    const tip = { f: M.frame, hx: g.x, hy: g.y, tx: g.x + Math.sin(ang) * len, ty: g.y - Math.cos(ang) * len };
    if (!pts.length || pts[pts.length - 1].f !== M.frame) pts.push(tip); else pts[pts.length - 1] = tip;
    while (pts.length > ITM_FX_TRAIL_N) pts.shift();
    itmFxTrail(ctx, M, F, pts, itmFxSwingAct(M, F));
  }
  ctx.save();
  if (shield && (F.st === 'block' || F.st === 'blockstun')) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const r = Math.max(pr.w, pr.h) * 0.9, gy = g.y;
    const grd = ctx.createRadialGradient(g.x + face * 10, gy, 4, g.x + face * 10, gy, r);
    grd.addColorStop(0, F.st === 'blockstun' ? 'rgba(255,240,200,0.55)' : 'rgba(255,226,160,0.3)');
    grd.addColorStop(1, 'rgba(255,200,120,0)');
    ctx.fillStyle = grd;
    ctx.beginPath(); ctx.arc(g.x + face * 10, gy, r, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(255,236,190,0.7)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(g.x, gy, r * 0.8, face > 0 ? -1.1 : Math.PI - 1.1, face > 0 ? 1.1 : Math.PI + 1.1); ctx.stroke();
    ctx.restore();
  }
  ctx.translate(g.x, g.y);
  ctx.rotate(ang);
  ctx.scale(face * k, k);
  ctx.translate(-grip[0], -grip[1]);
  drawPropArt(ctx, pr.kind, t, { pr, rot: ang, held: true, use: pr.itmUse, glow: shield && F.st === 'blockstun' ? 1 : 0 });
  ctx.restore();
}

// armadilha armada: anel piscando no chão (vermelho explode, laranja incendeia), mais rápido perto de apagar
function itmFxArmed(ctx, pr, x, time) {
  const fire = pr.itmTrap === 'fire', fast = pr.itmArmT < 120;
  const blink = 0.5 + 0.5 * Math.sin(time * (fast ? 22 : 9) + pr.id);
  const rgb = fire ? '255,140,40' : '235,60,50';
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.strokeStyle = `rgba(${rgb},${0.35 + 0.5 * blink})`; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(x, 2, pr.w * 0.9 + blink * 6, 9 + blink * 2, 0, 0, TAU); ctx.stroke();
  ctx.fillStyle = `rgba(${rgb},${0.12 + 0.2 * blink})`;
  ctx.beginPath(); ctx.ellipse(x, 2, pr.w * 0.9, 9, 0, 0, TAU); ctx.fill();
  // pavio/brasa acesa no topo
  ctx.fillStyle = `rgba(255,230,160,${0.5 + 0.5 * blink})`;
  ctx.beginPath(); ctx.arc(x + 4, -pr.h - 6, 3 + blink * 2.5, 0, TAU); ctx.fill();
  ctx.restore();
}

// fogo no chão das armadilhas de fogo (M.itm.fire)
function itmFxFire(ctx, M, time) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const z of M.itm.fire) {
    const life = clamp(z.t / ITM_FX_FIRE_LIFE, 0, 1), a = Math.min(1, life * 3);
    for (let i = 0; i < 9; i++) {
      const u = i / 8, x = z.x - ITM_FX_FIRE_HALF + u * ITM_FX_FIRE_HALF * 2;
      const fl = 0.6 + 0.4 * Math.sin(time * 13 + i * 2.1 + z.x * 0.01);
      const h = (26 + 34 * fl) * (1 - Math.abs(u - 0.5)) * (0.5 + 0.5 * life) + 8;
      ctx.fillStyle = `rgba(255,${110 + 60 * fl | 0},30,${0.5 * a})`;
      ctx.beginPath();
      ctx.moveTo(x - 13, 2); ctx.quadraticCurveTo(x - 8, -h * 0.5, x + Math.sin(time * 7 + i) * 5, -h);
      ctx.quadraticCurveTo(x + 8, -h * 0.5, x + 13, 2); ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = `rgba(255,190,90,${0.22 * a})`;
    ctx.beginPath(); ctx.ellipse(z.x, 2, ITM_FX_FIRE_HALF, 10, 0, 0, TAU); ctx.fill();
  }
  ctx.restore();
}

function drawStageProps(ctx, G, env, layer) {
  const M = G && G.M;
  if (!M || !M.props) return;
  if (layer === 'front' && M.itm && M.itm.fire && M.itm.fire.length) itmFxFire(ctx, M, G.time);
  if (!M.props.length) return;
  const a = env.alpha;
  for (const pr of M.props) {
    if (pr.dead) continue;
    if (pr.itmBy >= 0) { if (layer === 'front') itmFxHeld(ctx, G, env, pr); continue; }
    const active = pr.heldBy >= 0 || pr.thrownBy >= 0 || pr.y < -4;
    if ((layer === 'front') !== active) continue;
    const x = pr.x - pr.vx * DT * (1 - a);
    const y = pr.y - pr.vy * DT * (1 - a);
    const appear = clamp(pr.age / 16, 0, 1);

    ctx.save();
    // Sombra suave no chão
    const elev = clamp(-y / 260, 0, 1);
    ctx.fillStyle = `rgba(12,12,18,${(0.32 - elev * 0.2) * appear})`;
    ctx.beginPath();
    ctx.ellipse(x, 4, pr.w * 0.56 * (1 - elev * 0.25), 7 * (1 - elev * 0.25), 0, 0, TAU);
    ctx.fill();
    if (pr.itmArm >= 0) itmFxArmed(ctx, pr, x, G.time);

    // Aura magnética se controlado / impulsionado
    if (pr.heldBy >= 0 || pr.magBoost > 1) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const r = Math.max(pr.w, pr.h) * 0.85;
      const g = ctx.createRadialGradient(x, y - pr.h * 0.5, 4, x, y - pr.h * 0.5, r);
      g.addColorStop(0, pr.metal ? 'rgba(204,96,255,0.55)' : 'rgba(130,190,255,0.42)');
      g.addColorStop(1, 'rgba(180,60,255,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(x, y - pr.h * 0.5, r, 0, TAU); ctx.fill();
      ctx.restore();
    }

    ctx.globalAlpha = appear;
    ctx.translate(x, y - pr.h * 0.5);
    ctx.rotate(pr.rot);
    ctx.translate(0, pr.h * 0.5);
    // mesma ligação do sprite que o desenho dos props usa (sprite primeiro, nanquim enquanto não carregou)
    drawPropArt(ctx, pr.kind, G.time + pr.id * 0.7, { pr, rot: pr.rot, stage: pr.stage });
    ctx.restore();
  }
}

Object.assign(FXP.events, {
  prpKnock(e) {
    const rgb = PRP_MAT_RGB[e.mat] || PRP_MAT_RGB.stone;
    Particles.burst(PT.SPARK, e.px, e.py, e.strong ? 10 : 5, { dir: e.dir > 0 ? -25 : -155, spread: 90, speed: 340, size: 3.4, life: 0.35, drag: 3, grav: 1100, rgb });
    Sound.sfx(e.metal ? 'prpMetalHit' : 'prpHit', e.strong ? 0.65 : 0.4);
  },
  prpBreak(e) {
    const rgb = PRP_MAT_RGB[e.mat] || PRP_MAT_RGB.stone;
    Particles.burst(PT.SHARD, e.px, e.py, 14, { dir: -90, spread: 170, speed: 440, size: 6.5, life: 0.65, drag: 1.4, grav: 1450, spin: 16, rgb });
    Particles.burst(PT.DUST, e.px, e.py, 6, { dir: -90, spread: 160, speed: 180, size: 14, life: 0.45, alpha: 0.32, grow: 1.4, drag: 3, rgb });
    Sound.sfx(PRP_MAT_SFX[e.mat] || 'prpBreakStone', 0.75);
    Camera.shake(3.5, 0.14);
  },
  prpGrab(e) {
    Particles.burst(PT.SPARK, e.px, e.py, 8, { dir: -90, spread: 360, speed: 190, size: 2.8, life: 0.32, drag: 4, grav: 0, rgb: [210, 120, 255] });
    Sound.sfx('prpMagGrab', 0.5);
  },
  prpThrow(e) {
    // arremesso de item na mão (e.itm): sem a aura magnética
    Particles.burst(PT.SPARK, e.px, e.py, 10, { dir: e.vx >= 0 ? 0 : 180, spread: 70, speed: 360, size: 3.2, life: 0.32, drag: 3, grav: 200, rgb: e.itm ? [246, 232, 200] : [220, 110, 255] });
    Sound.sfx(e.itm ? 'whoosh' : e.metal ? 'prpMetalHit' : 'whoosh', 0.6);
  },
});

// eventos dos itens na mão (src/engine/itens.js)
Object.assign(FXP.events, {
  itmPick(e) {
    Particles.burst(PT.DUST, e.px, -6, 5, { dir: -90, spread: 120, speed: 110, size: 12, life: 0.4, alpha: 0.28, grow: 1.4, drag: 3, rgb: PRP_MAT_RGB[e.mat] || PRP_MAT_RGB.stone });
    Sound.sfx('prpHit', 0.3);
  },
  itmDrop(e) { Sound.sfx('land', e.why === 'hit' ? 0.5 : 0.3); },
  itmSwing(e) { Sound.sfx('whoosh', e.heavy ? 0.85 : 0.6); },
  itmArm(e) {
    Particles.burst(PT.SPARK, e.px, -10, 6, { dir: -90, spread: 120, speed: 160, size: 2.6, life: 0.3, drag: 4, grav: 300, rgb: e.trap === 'fire' ? [255, 150, 60] : [255, 90, 70] });
    Sound.sfx('charge', 0.35);
  },
  itmGuard(e) {
    Particles.burst(PT.SPARK, e.px, e.py, 9, { dir: e.face > 0 ? 180 : 0, spread: 110, speed: 380, size: 3.2, life: 0.3, drag: 3, grav: 500, rgb: [255, 232, 170] });
    Sound.sfx(e.metal ? 'clang' : 'block', 0.75);
    Camera.shake(2.5, 0.1);
  },
  itmBoom(e) {
    const fire = e.trap === 'fire';
    Particles.burst(PT.GLOW, e.px, e.py, fire ? 10 : 16, { spread: 360, speed: fire ? 220 : 420, size: fire ? 22 : 30, life: 0.45, drag: 3, alpha: 0.85, rgb: fire ? [255, 140, 50] : [255, 200, 120] });
    Particles.burst(PT.EMBER, e.px, e.py, fire ? 22 : 18, { dir: -90, spread: fire ? 120 : 200, speed: fire ? 380 : 560, size: 3.4, life: 0.7, drag: 1.6, grav: 700, alpha: 1, rgb: [255, 150, 60] });
    Particles.burst(PT.SMOKE, e.px, e.py - 20, fire ? 6 : 10, { dir: -90, spread: 120, speed: 120, size: 30, life: 1.1, alpha: 0.32, grow: 2, drag: 1.6, grav: -80, rgb: [70, 64, 60] });
    Sound.sfx(fire ? 'sizzle' : 'boom', fire ? 0.8 : 1);
    Camera.shake(fire ? 5 : 10, fire ? 0.2 : 0.32);
    if (!fire) Decals.crack(e.px, 60, 5, 3);
  },
  itmBurn(e) {
    Particles.burst(PT.EMBER, e.px, -40, 5, { dir: -90, spread: 70, speed: 220, size: 2.6, life: 0.45, drag: 2, grav: -200, alpha: 1, rgb: [255, 150, 60] });
    Sound.sfx('sizzle', 0.25);
  },
});
