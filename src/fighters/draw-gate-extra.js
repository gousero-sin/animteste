// Arcanos — Mestre dos Portais: as camadas do desenho (atrás, sobre e na frente do corpo) e o HUD.
// HUD: as duas plaquinhas (Dia e Noite) — apagada sem porta, a fechadura acesa enquanto aquece, as folhas abertas com o
// céu dentro quando o par abre, um filete com a vida da porta e um cadeado quando tranca — e o VELOCÍMETRO do Momento do
// rival (arco, marca dos 700 e o bônus da próxima Rebatida). Rótulo: SEM PORTAS / PORTA SEM PAR / PAR ABERTO /
// MOMENTO 0.9k (sobe com o Momento) / REBATIDA (pronta ou acontecendo) / TRANCADA. A placa fica acima do rótulo.
'use strict';

// uma plaquinha de porta no HUD
function prtHudDoor(ctx, x, y, K, kind, d) {
  const w = 11 * K, h = 16 * K, sky = kind ? PRT_NIGHT : PRT_DAY, rgb = kind ? PRT_NIGHT_RGB : PRT_DAY_RGB;
  const open = d && prtOpen(d), warm = d && d.warm > 0, locked = d && d.lockT > 0;
  ctx.save(); ctx.translate(x, y);
  // o batente
  ctx.fillStyle = d ? '#3a2a22' : 'rgba(58,42,34,0.45)'; ctx.fillRect(-w / 2 - 2 * K, -h / 2 - 2 * K, w + 4 * K, h + 4 * K);
  if (open) {
    // o céu do outro lado e as folhas abertas para os lados
    ctx.fillStyle = sky; ctx.fillRect(-w / 2, -h / 2, w, h);
    ctx.fillStyle = kind ? '#fff' : 'rgba(255,255,255,0.8)';
    if (kind) for (const [sx, sy] of [[-2, -4], [2.5, -1], [-1, 3]]) { ctx.fillRect(sx * K, sy * K, 1.1 * K, 1.1 * K); }
    else { ctx.beginPath(); ctx.ellipse(-1 * K, 2 * K, 3.5 * K, 1.6 * K, 0, 0, TAU); ctx.fill(); }
    ctx.fillStyle = '#5c4636';
    ctx.beginPath(); ctx.moveTo(-w / 2, -h / 2); ctx.lineTo(-w / 2 - 3 * K, -h / 2 + 2 * K); ctx.lineTo(-w / 2 - 3 * K, h / 2 - 2 * K); ctx.lineTo(-w / 2, h / 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(w / 2, -h / 2); ctx.lineTo(w / 2 + 3 * K, -h / 2 + 2 * K); ctx.lineTo(w / 2 + 3 * K, h / 2 - 2 * K); ctx.lineTo(w / 2, h / 2); ctx.fill();
  } else {
    ctx.fillStyle = d ? '#5c4636' : 'rgba(92,70,54,0.4)'; ctx.fillRect(-w / 2, -h / 2, w, h);
    ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, -h / 2); ctx.lineTo(0, h / 2); ctx.stroke();
    // a fechadura: acesa enquanto aquece (pisca), apagada sem porta
    ctx.fillStyle = d ? (warm && Math.floor(d.warm / 3) % 2 ? '#fff6d0' : sky) : 'rgba(0,0,0,0.6)';
    ctx.beginPath(); ctx.arc(0, -1 * K, 1.8 * K, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-0.9 * K, -0.5 * K); ctx.lineTo(0.9 * K, -0.5 * K); ctx.lineTo(1.5 * K, 3 * K); ctx.lineTo(-1.5 * K, 3 * K); ctx.fill();
  }
  ctx.strokeStyle = '#0d0f16'; ctx.lineWidth = 1.4; ctx.strokeRect(-w / 2 - 2 * K, -h / 2 - 2 * K, w + 4 * K, h + 4 * K);
  if (open) { ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(${rgb},0.25)`; ctx.fillRect(-w, -h, w * 2, h * 2); ctx.globalCompositeOperation = 'source-over'; }
  // o cadeado: trancada
  if (locked) {
    ctx.fillStyle = '#ff7a4a'; ctx.fillRect(-3 * K, 0, 6 * K, 5 * K);
    ctx.strokeStyle = '#ff7a4a'; ctx.lineWidth = 1.4 * K; ctx.beginPath(); ctx.arc(0, 0, 2.2 * K, Math.PI, 0); ctx.stroke();
  }
  // o filete da vida
  if (d) { ctx.fillStyle = `rgba(${rgb},0.9)`; ctx.fillRect(-w / 2 - 2 * K, h / 2 + 4 * K, (w + 4 * K) * clamp(d.life / PRT_LIFE, 0, 1), 1.6 * K); }
  ctx.restore();
}
// o velocímetro do Momento do rival
function prtHudGauge(ctx, x, y, K, v) {
  const R = 11 * K, a0 = Math.PI, a1 = TAU, at = u => lerp(a0, a1, clamp(u, 0, 1));
  ctx.save(); ctx.lineCap = 'butt';
  ctx.strokeStyle = 'rgba(241,207,122,0.18)'; ctx.lineWidth = 4 * K; ctx.beginPath(); ctx.arc(x, y, R, a0, a1); ctx.stroke();
  const u = v / PRT_V_MAX, hot = v > PRT_BAT;
  ctx.strokeStyle = hot ? PRT_AMBER : PRT_BRASS; ctx.beginPath(); ctx.arc(x, y, R, a0, at(u)); ctx.stroke();
  // a marca dos 700 (a partir dela a Rebatida paga)
  const m = at(PRT_BAT / PRT_V_MAX);
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(x + Math.cos(m) * (R - 4 * K), y + Math.sin(m) * (R - 4 * K)); ctx.lineTo(x + Math.cos(m) * (R + 4 * K), y + Math.sin(m) * (R + 4 * K)); ctx.stroke();
  // o ponteiro
  const p = at(u);
  ctx.strokeStyle = hot ? '#fff3c8' : PRT_BRASS_HI; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(p) * R * 0.9, y + Math.sin(p) * R * 0.9); ctx.stroke();
  ctx.fillStyle = PRT_BRASS; circle(ctx, x, y, 1.8 * K); ctx.fill();
  if (hot) {
    const bonus = Math.min(110, Math.round((v - PRT_BAT) * 0.045));
    ctx.font = `700 ${Math.round(9 * K)}px "Bebas Neue", Impact, sans-serif`; ctx.textAlign = 'center';
    ctx.fillStyle = PRT_AMBER; ctx.fillText('+' + bonus, x, y + 9 * K);
  }
  ctx.restore();
}

// o rótulo: MOMENTO enquanto o Momento do rival sobe; REBATIDA quando ela está pronta (Momento acima de 700 com o
// Porteiro na Rebatida, de chão ou do ar) ou logo depois de uma (o evento prtRebatida anota em prtHudBat, só apresentação)
const prtHudBat = [null, null];
function prtHudLabel(M, F, O) {
  if (!F.prtDoor) return null;
  const v = O ? O.prtV || 0 : 0, bat = (F.mv === 'HU' || F.mv === 'JH') && F.st === 'attack';
  const last = prtHudBat[F.slot], age = last && M ? M.frame - last.f : -1;
  if (last && last.M === M && age >= 0 && age < 70) return { text: 'REBATIDA +' + last.bonus, color: PRT_AMBER };
  if (v > PRT_BAT && bat) return { text: 'REBATIDA ' + (v / 1000).toFixed(1) + 'k', color: PRT_AMBER };
  if (v > 0) return { text: 'MOMENTO ' + (v / 1000).toFixed(1) + 'k', color: v > PRT_BAT ? PRT_AMBER : PRT_BRASS_HI };
  if (F.prtDoor.some(d => d.lockT > 0)) return { text: 'TRANCADA', color: '#ff8a5c' };
  if (prtPair(F)) return { text: 'PAR ABERTO', color: PRT_DAY };
  if (F.prtDoor.length) return { text: 'PORTA SEM PAR', color: '#d8c9a8' };
  return { text: 'SEM PORTAS', color: '#9a9488' };
}
// a placa da mecânica fica ACIMA da linha do rótulo (ESPECIAL / MOMENTO), no lado de dentro da barra: nunca sai
// pela borda de baixo da tela (paisagem 1280x720 e retrato)
function prtHudDraw(ctx, M, F, B) {
  if (!F.prtDoor) return;
  const K = B.K, left = B.side === 0, O = M && M.fighters ? M.fighters[1 - F.slot] : null;
  const iy = B.y - 52 * K, w = 86 * K, h = 30 * K, x0 = left ? B.x - 4 * K : B.x + B.w + 4 * K - w;
  ctx.save();
  ctx.fillStyle = 'rgba(10,11,16,0.8)'; ctx.fillRect(x0, iy - h / 2, w, h);
  ctx.strokeStyle = 'rgba(201,154,62,0.6)'; ctx.lineWidth = 1; ctx.strokeRect(x0, iy - h / 2, w, h);
  const xs = left ? [x0 + 14 * K, x0 + 35 * K, x0 + 64 * K] : [x0 + w - 14 * K, x0 + w - 35 * K, x0 + w - 64 * K];
  for (const kind of [0, 1]) prtHudDoor(ctx, xs[kind], iy - 3 * K, K, kind, F.prtDoor.find(d => d.kind === kind));
  prtHudGauge(ctx, xs[2], iy + 3 * K, K, O ? O.prtV || 0 : 0);
  ctx.restore();
}

Object.assign(PRT_DEF.look, {
  drawSpear: prtDrawSpear,
  hudLabel: prtHudLabel,
  hudDraw: prtHudDraw,
  // atrás do corpo: a cauda de trás do fraque, a aba da libré e o molho de chaves
  drawBack(ctx, S, view) {
    const vis = S.P[PX.vis];
    if (vis <= 0.01) return;
    const ex = view.extra, s = S.R.s, K = prtPal(view);
    prtTail(ctx, view, ex, 0, s, vis, K);
    prtFlap(ctx, view, prtCloth(view, 'flap'), vis, K);
    prtDrawRing(ctx, ex, s, K, vis);
  },
  // o corpo: braço de trás, pernas, a libré e a cabeça com o quepe
  drawBody(ctx, S, view) {
    const vis = S.P[PX.vis];
    if (vis <= 0.01) return;
    const ex = view.extra, s = S.R.s, K = prtPal(view), fr = prtFrame(S), hold = !!S.tip && S.P[PX.sbw] > 0.5;
    ctx.save(); ctx.globalAlpha = vis; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    prtArm(ctx, S.sh, S.eB, S.hB, s, true, K, hold);
    prtLeg(ctx, S, S.kB, S.fB, s, true, K);
    // a cauda de perto passa por cima da perna de trás e por baixo da da frente
    prtTail(ctx, view, ex, 1, s, 1, K);
    prtLeg(ctx, S, S.kF, S.fF, s, false, K);
    prtTorso(ctx, S, fr, K, ex);
    prtHead(ctx, S, ex, K);
    ctx.restore();
  },
  // na frente (depois da chave): o braço da frente com a luva que segura a chave e o brilho da fechadura
  drawFront(ctx, S, view) {
    const vis = S.P[PX.vis];
    if (vis <= 0.01) return;
    const ex = view.extra, s = S.R.s, K = prtPal(view), heat = clamp(S.P[PX.glow], 0, 1);
    ctx.save(); ctx.globalAlpha = vis; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    prtArm(ctx, S.sh, S.eF, S.hF, s, false, K, !!S.tip);
    if (heat > 0.3) prtGlow(ctx, S.hF, 18 + heat * 14, heat * 0.5);
    if (ex && ex.exitT > 0) prtGlow(ctx, S.hip, 80 * s, ex.exitT / 4 * 0.6, PRT_NIGHT_RGB);
    ctx.restore();
  },
});
