// Fundição a Vapor: o que se desenha a cada quadro. Vivos das camadas de fundo (luar, engrenagens, jorro do forno,
// válvulas, lâmpadas), e no plano da luta o trilho, as correntes, o cadinho, os jatos das grades, faíscas, o metal
// derramado, o vapor e, na frente, o cano grosso que chia, as brasas e a moldura quente.
'use strict';

const FND_PUFF_BOX = [-1, -1, 2, 2];
const FND_GEAR_TOOTH = r => Math.max(10, r * 0.11);

function fndPuffSprite(ctx, x, y, sx, sy, a) {
  if (a <= 0.01) return;
  ctx.save();
  ctx.globalAlpha *= a;
  ctx.translate(x, y);
  ctx.scale(sx, sy);
  Biombo.sprite(ctx, 'fnd:puff', FND_PUFF_BOX, 0, fndPuffPaint, 0, 0, 1, { fixed: 64 });
  ctx.restore();
}

// ---------- vivos das camadas ----------
function fndLiveHall(ctx, f, time) {
  const breathe = 0.8 + 0.2 * Math.sin(time * 0.37);
  for (let i = 0; i < FND_WINDOWS.length; i++) {
    const x = FND_WINDOWS[i];
    ctx.save();
    ctx.globalAlpha *= 0.13 * breathe * (0.85 + 0.15 * Math.sin(time * 0.6 + i));
    ctx.globalCompositeOperation = 'lighter';
    ctx.translate(x, -1150);
    ctx.scale(620, 1150);
    Biombo.sprite(ctx, 'fnd:feixe', [-0.3, 0, 1.3, 1], 0, fndBeamPaint, 0, 0, 1, { fixed: 200 });
    ctx.restore();
  }
}

function fndGearAngle(G, i) {
  const a = Fnd.gear;
  if (i === 0) return a;
  if (i === 1) return -a * 1.45;
  if (i === 2) return a * 1.45 * (FND_GEARS[1].r / FND_GEARS[2].r) + Math.PI / FND_GEARS[2].teeth;
  return -a * 0.9;
}

function fndLiveMachines(ctx, f, time) {
  FND_GEARS.forEach((G, i) => {
    const R = G.r + FND_GEAR_TOOTH(G.r) + 4;
    ctx.save();
    ctx.translate(G.x, G.y);
    ctx.rotate(fndGearAngle(G, i));
    Biombo.sprite(ctx, `fnd:${G.key}`, [-R, -R, R * 2, R * 2], 0, fndGearPaint(G.r, G.teeth, G.spokes, G.rgb), 0, 0, 1, { fixed: 0.9 });
    ctx.restore();
  });
  // apito: vapor branco subindo do domo da caldeira
  const w = Fnd.whistle;
  for (let k = 0; k < 6 && w > 0.02; k++) {
    const u = (time * 1.6 + k / 6) % 1;
    fndPuffSprite(ctx, FND_WHISTLE[0] + Math.sin(u * 5 + k) * 20, FND_WHISTLE[1] - 40 - u * 380, 50 + u * 120, 40 + u * 90, w * (1 - u) * 0.9);
  }
  // válvulas das caldeiras: plumas curtas e regulares
  for (let i = 0; i < FND_BOILERS.length; i++) {
    const B = FND_BOILERS[i], on = ((time + i * 2.7) % 6.5) < 1.2;
    if (!on) continue;
    for (let k = 0; k < 4; k++) { const u = (time * 2 + k / 4) % 1; fndPuffSprite(ctx, B.x + B.w + u * 60, -B.h - 120 - u * 160, 30 + u * 70, 24 + u * 50, (1 - u) * 0.6); }
  }
}

// o forno respira: luz e brilho pulsam juntos; supremo e KO esquentam
function fndFurnaceGlow(time) { return clamp(0.6 + 0.22 * Math.sin(time * 1.7) + 0.12 * Math.sin(time * 4.3 + 1) + Fnd.heat * 0.6, 0, 1.4); }

function fndLiveFurnace(ctx, f, time) {
  const { mouth, lip, chan } = FND_FURNACE, k = fndFurnaceGlow(time);
  Biombo.glow(ctx, mouth[0], mouth[1] + 40, 460, FND_HOT, 0.5 * k, 'lighter');
  Biombo.glow(ctx, mouth[0], mouth[1] + 40, 120, [255, 230, 170], 0.6 * k, 'lighter');
  Biombo.glow(ctx, lip[0] + 20, chan, 320, [255, 170, 80], 0.4 * k, 'lighter');
  // jorro de ferro da bica para a canaleta: fio grosso que ondula, núcleo quase branco
  const wob = Math.sin(time * 11) * 3, x0 = lip[0] + 6, y0 = lip[1] + 2, x1 = lip[0] + 22, y1 = chan - 4;
  ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(255,140,50,0.95)'; ctx.lineWidth = 24;
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(x0 + 16 + wob, (y0 + y1) / 2, x1, y1); ctx.stroke();
  ctx.strokeStyle = 'rgb(255,240,190)'; ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(x0 + 16 + wob, (y0 + y1) / 2, x1, y1); ctx.stroke();
  // respingo onde o jorro bate na canaleta
  ctx.fillStyle = 'rgb(255,226,150)';
  ctx.beginPath(); ctx.ellipse(x1, y1 + 2, 26 + Math.sin(time * 17) * 4, 7, 0, 0, TAU); ctx.fill();
  // faíscas do jorro: posição tirada do relógio (sem estado), parábolas curtas
  ctx.strokeStyle = 'rgba(255,220,140,0.95)'; ctx.lineWidth = 3;
  ctx.beginPath();
  for (let i = 0; i < 18; i++) {
    const u = (time * 0.9 + i / 18) % 1, ang = -0.5 - (i * 0.37 % 2.1), sp = 300 + (i * 53 % 260);
    const vx = Math.cos(ang) * sp, vy = Math.sin(ang) * sp, x = x1 + vx * u, y = y1 - 6 + vy * u + 900 * u * u;
    if (y > chan + 2) continue;
    ctx.moveTo(x, y); ctx.lineTo(x - vx * 0.03, y - (vy + 1800 * u) * 0.03);
  }
  ctx.stroke();
}

function fndLiveWalk(ctx, f, time) {
  for (let i = 0; i < FND_VALVES.length; i++) {
    const [vx, vy] = FND_VALVES[i], on = ((time + i * 2.3) % 7.5) < 1.0;
    if (!on) continue;
    for (let k = 0; k < 5; k++) { const u = (time * 2.4 + k / 5) % 1; fndPuffSprite(ctx, vx + 30 + u * 140, vy - 10 - u * 60, 26 + u * 60, 18 + u * 40, (1 - u) * 0.7); }
  }
}

function fndLiveColumns(ctx, f, time) {
  for (let i = 0; i < FND_LAMPS.length; i++) {
    const k = 0.85 + 0.1 * Math.sin(time * 7 + i * 2) + 0.05 * Math.sin(time * 19 + i);
    Biombo.glow(ctx, FND_LAMPS[i], FND_LAMP_Y + 6, 240, [255, 214, 150], 0.4 * k, 'lighter');
    Biombo.glow(ctx, FND_LAMPS[i], FND_LAMP_Y + 6, 46, [255, 240, 210], 0.8 * k, 'lighter');
  }
  // vapor rasteiro do fundo: duas faixas que correm devagar
  for (let b = 0; b < 2; b++) {
    const span = 3600, off = ((time * (14 + b * 9)) % span + span) % span - span / 2;
    for (let i = -1; i <= 1; i++) fndPuffSprite(ctx, off + i * 1200, b ? -90 : -260, 900, b ? 110 : 160, b ? 0.26 : 0.16);
  }
}

// ---------- plano da luta ----------
function fndDrawRail(ctx, cam, V) {
  const half = V.w / 2 / cam.s + 60;
  ctx.fillStyle = 'rgb(26,24,28)'; ctx.fillRect(cam.x - half, FND_RAIL_Y - 46, half * 2, 30);
  ctx.fillStyle = 'rgb(40,36,42)'; ctx.fillRect(cam.x - half, FND_RAIL_Y - 18, half * 2, 12);
  ctx.fillStyle = 'rgba(200,160,60,0.6)';
  for (let x = Math.floor((cam.x - half) / 90) * 90; x < cam.x + half; x += 90) ctx.fillRect(x, FND_RAIL_Y - 44, 40, 6);
  // carrinhos de onde pendem as correntes
  ctx.fillStyle = 'rgb(20,18,22)';
  for (const C of FND_CHAINS) ctx.fillRect(C.x - 26, FND_RAIL_Y - 24, 52, 30);
  ctx.fillRect(FND_CRUCIBLE.x - 30, FND_RAIL_Y - 24, 60, 30);
}

function fndDrawChainLine(ctx, P) {
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = 'rgb(28,26,30)'; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(P[0][0], P[0][1]); for (let i = 1; i < P.length; i++) ctx.lineTo(P[i][0], P[i][1]); ctx.stroke();
  // elos: tracejado claro por cima (cada traço é um elo de lado)
  ctx.strokeStyle = 'rgba(150,140,140,0.75)'; ctx.lineWidth = 3;
  ctx.setLineDash([9, 7]);
  ctx.beginPath(); ctx.moveTo(P[0][0], P[0][1]); for (let i = 1; i < P.length; i++) ctx.lineTo(P[i][0], P[i][1]); ctx.stroke();
  ctx.setLineDash([]);
}

function fndDrawHook(ctx, P) {
  const n = P.length, tip = P[n - 1], prev = P[n - 2], a = Math.atan2(tip[0] - prev[0], tip[1] - prev[1]);
  ctx.save();
  ctx.translate(tip[0], tip[1]);
  ctx.rotate(-a);
  ctx.fillStyle = 'rgb(44,40,46)'; ctx.fillRect(-9, -4, 18, 22);
  ctx.strokeStyle = 'rgb(30,28,32)'; ctx.lineWidth = 10; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, 16); ctx.lineTo(0, 34); ctx.arc(14, 34, 14, Math.PI, Math.PI * 0.15, true); ctx.stroke();
  ctx.strokeStyle = 'rgba(190,176,170,0.6)'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(-3, 18); ctx.lineTo(-3, 34); ctx.arc(14, 34, 17, Math.PI, Math.PI * 0.6, true); ctx.stroke();
  ctx.restore();
}

function fndDrawCrucible(ctx, time) {
  const cu = Fnd.cru, [x, y] = fndCruciblePos();
  fndDrawChainLine(ctx, [[FND_CRUCIBLE.x, FND_RAIL_Y], [lerp(FND_CRUCIBLE.x, x, 0.5), lerp(FND_RAIL_Y, y, 0.5) + 6], [x, y - 40]]);
  ctx.save();
  ctx.translate(x, y - 40);
  ctx.rotate(cu.th);
  // alça
  ctx.strokeStyle = 'rgb(30,28,32)'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.arc(0, 52, 66, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
  ctx.translate(0, 60);
  ctx.rotate(cu.tip);
  // corpo: balde de ferro grosso, aro rebitado, metal em brasa na boca
  ctx.fillStyle = 'rgb(48,42,46)';
  ctx.beginPath(); ctx.moveTo(-56, -34); ctx.lineTo(56, -34); ctx.lineTo(42, 58); ctx.lineTo(-42, 58); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgb(20,18,22)'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = 'rgba(255,120,40,0.35)'; ctx.fillRect(-40, 20, 80, 30);
  ctx.fillStyle = 'rgb(30,28,32)'; ctx.fillRect(-62, -40, 124, 14);
  ctx.fillStyle = 'rgb(130,120,120)';
  for (const k of [-48, -24, 0, 24, 48]) { ctx.beginPath(); ctx.arc(k, -33, 3, 0, TAU); ctx.fill(); }
  const heat = 0.8 + 0.2 * Math.sin(time * 5);
  if (cu.tip > -1.2) {
    // ferro em brasa na boca; depois de derramar, só a crosta escura com veios quentes
    ctx.fillStyle = cu.spent ? 'rgb(58,34,28)' : `rgb(255,${190 + 40 * heat | 0},110)`;
    ctx.beginPath(); ctx.ellipse(0, -40, 52, 7, 0, 0, TAU); ctx.fill();
    if (cu.spent) { ctx.strokeStyle = `rgba(255,120,40,${0.5 * heat})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-30, -40); ctx.lineTo(-6, -42); ctx.lineTo(10, -38); ctx.lineTo(34, -41); ctx.stroke(); }
  }
  ctx.restore();
  Biombo.glow(ctx, x, y - 50, 170, FND_HOT, (cu.spent ? 0.08 : 0.32) * heat, 'lighter');
  // derrame: fio de metal da boca até o chão
  if (cu.pour > 0 && cu.tip < -1.1) {
    const [lx, ly] = fndCrucibleLip(), wob = Math.sin(time * 13) * 5;
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(255,130,40,0.95)'; ctx.lineWidth = 20;
    ctx.beginPath(); ctx.moveTo(lx, ly); ctx.quadraticCurveTo(lx - 20 + wob, (ly + 4) / 2, lx - 10, 4); ctx.stroke();
    ctx.strokeStyle = 'rgb(255,240,190)'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(lx, ly); ctx.quadraticCurveTo(lx - 20 + wob, (ly + 4) / 2, lx - 10, 4); ctx.stroke();
  }
}

function fndDrawSpill(ctx, time) {
  const S = Fnd.spill;
  if (!S) return;
  const h = S.heat, r = S.r;
  ctx.fillStyle = `rgb(${lerp(70, 255, h) | 0},${lerp(30, 150 + 60 * Math.sin(time * 6), h * h) | 0},${lerp(24, 60, h) | 0})`;
  ctx.beginPath(); ctx.ellipse(S.x, 18, r, r * 0.13, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = `rgba(255,236,170,${0.8 * h * h})`;
  ctx.beginPath(); ctx.ellipse(S.x, 17, r * 0.55, r * 0.06, 0, 0, TAU); ctx.fill();
  Biombo.glow(ctx, S.x, 0, r * 2.2, FND_HOT, 0.55 * h, 'lighter');
}

function fndDrawJets(ctx, G, time) {
  if (!Fnd.jets || !G || !G.M) return;
  for (const J of Fnd.jets) {
    const { ph, k } = fndJetPhase(J.Z, G.M.frame, G.M), cx = (J.Z.x0 + J.Z.x1) / 2, w = J.Z.x1 - J.Z.x0;
    if (ph === 1) {
      // aviso: a grade esquenta e chia (brilho branco baixo tremendo)
      Biombo.glow(ctx, cx, 20, w * 0.9, [255, 230, 200], (0.15 + 0.25 * k) * (0.7 + 0.3 * Math.sin(time * 40)), 'lighter');
      fndPuffSprite(ctx, cx, -10 - k * 20, w * 0.5, 20 + k * 20, 0.35 + 0.3 * k);
    } else if (ph === 2) {
      const grow = Math.min(1, k * 4), fade = k > 0.7 ? 1 - (k - 0.7) / 0.3 : 1;
      fndPuffSprite(ctx, cx, -230 * grow, w * 0.55, 260 * grow + 20, 0.85 * fade);
      fndPuffSprite(ctx, cx, -40, w * 0.7, 60, 0.9 * fade);
    }
  }
}

function fndDrawPuffs(ctx, front) {
  for (const q of Fnd.puffs) {
    if (q.front !== front) continue;
    const u = q.age / q.life, r = q.r + q.grow * u;
    fndPuffSprite(ctx, q.x, q.y, r, r * 0.8, q.a * (1 - u) * Math.min(1, u * 8));
  }
}

function fndDrawHaze(ctx, front, F) {
  for (const q of Fnd.haze) {
    if (q.front !== front) continue;
    let a = q.a;
    if (front && F) for (const f of F) a *= clamp((Math.hypot(q.x - f.x, (q.y + q.dy - (f.y - 80)) * 0.7) - 60) / 180, 0, 1);
    fndPuffSprite(ctx, q.x, q.y + q.dy, q.w, q.h, a);
  }
}

function fndDrawSparks(ctx) {
  ctx.lineCap = 'round';
  for (const hot of [true, false]) {
    ctx.strokeStyle = hot ? 'rgb(255,236,170)' : 'rgb(255,140,50)';
    ctx.lineWidth = hot ? 2.6 : 2;
    ctx.beginPath();
    for (const s of Fnd.sparks) {
      if ((s.age / s.life < 0.45) !== hot) continue;
      ctx.moveTo(s.x, s.y); ctx.lineTo(s.x - s.vx * 0.022, s.y - s.vy * 0.022);
    }
    ctx.stroke();
  }
}

function fndDrawEmbers(ctx, cam) {
  ctx.fillStyle = 'rgb(255,170,80)';
  for (const e of Fnd.embers) {
    const k = 1 - e.age / e.life, s = (1.5 + 2.5 * k) * e.z;
    const x = cam.x + (e.x - cam.x) * e.z, y = cam.y + (e.y - cam.y) * e.z;
    ctx.globalAlpha = Math.min(1, k * 2) * 0.9;
    ctx.fillRect(x - s / 2, y - s / 2, s, s);
  }
  ctx.globalAlpha = 1;
}

// cano de primeiro plano no alto, preso à tela, e o jato do flange quando chia
function fndDrawFrontPipe(ctx, cam, V, time) {
  const K = V.h / 1080, par = -cam.x * cam.s * 0.04;
  ctx.setTransform(K, 0, 0, K, V.x - 30 * K + par, V.y + 64 * K);
  Biombo.sprite(ctx, 'fnd:cano', [-60, -110, 1180, 330], 0, fndFrontPipePaint, 0, 0, 1, { fixed: 1 });
  const h = Fnd.pipeHiss;
  if (h > 0.02) {
    for (let k = 0; k < 7; k++) {
      const u = (time * 2.2 + k / 7) % 1;
      fndPuffSprite(ctx, 540 + u * 260, 70 + u * 220, 30 + u * 130, 20 + u * 90, Math.min(1, h) * (1 - u) * 0.85);
    }
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
}

// ---------- ganchos do cenário ----------
function fndFloor(ctx, time, cam, V) {
  Fnd.ready();
  const G = Fnd.G;
  fndDrawHaze(ctx, false, null);
  fndDrawRail(ctx, cam, V);
  for (const C of Fnd.chains) { fndDrawChainLine(ctx, C.rope.pts); fndDrawHook(ctx, C.rope.pts); }
  fndDrawCrucible(ctx, time);
  fndDrawSpill(ctx, time);
  fndDrawJets(ctx, G, time);
  fndDrawPuffs(ctx, false);
  fndDrawSparks(ctx);
}

function fndFront(ctx, time, cam, V, env) {
  Fnd.ready();
  const F = env && env.M ? env.M.fighters : null;
  fndDrawHaze(ctx, true, F);
  fndDrawPuffs(ctx, true);
  fndDrawEmbers(ctx, cam);
  ctx.save();
  fndDrawFrontPipe(ctx, cam, V, time);
  const k = fndFurnaceGlow(time);
  Biombo.wash(ctx, V, 'fnd:calor', [[0, [255, 120, 40], 0], [0.6, [255, 120, 40], 0], [1, [255, 120, 40], 0.22]], 0.6 + 0.4 * k, 'lighter');
  Biombo.vignette(ctx, V, 0.42, [16, 10, 10]);
  ctx.restore();
}

// depois das camadas: vapor quente na faixa da luta (os lutadores leem contra o claro) e o teto escuro
function fndArt(ctx, cam, V, time) {
  Biombo.wash(ctx, V, 'fnd:teto', [[0, [10, 8, 12], 0.6], [0.25, [10, 8, 12], 0.2], [0.45, [10, 8, 12], 0], [1, [10, 8, 12], 0]]);
  Biombo.wash(ctx, V, 'fnd:vapor', [[0, FND_STEAM, 0], [0.42, FND_STEAM, 0], [0.66, FND_STEAM, 0.16], [0.79, FND_STEAM, 0.24], [1, FND_STEAM, 0.08]], 0.9 + Fnd.heat * 0.1);
  Biombo.vignette(ctx, V, 0.25, [20, 12, 12]);
  void cam; void time;
}
