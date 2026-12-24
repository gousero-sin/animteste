// Visual dos itens novos e dos eventos/clima da fase 4 (só apresentação; a simulação está em src/engine/itens-novos.js).
// Os itens (na mão, voando, no chão) usam os sprites pré-renderizados de assets/props/itens/ (mesma geometria das peças
// 3D de tools/relevo/pecas/itens.py) e caem no nanquim de PRP_ART enquanto o sprite não carregou. Aqui ficam:
//  - o guarda-chuva aberto na planagem, a corrente do gancho, a rede aberta voando e presa em quem ela pegou;
//  - a nuvem da bomba de fumaça e o lutador escondido nela (quase invisível, a sombra some junto);
//  - o aviso da caixa de carga do Convés (e a caixa em 2D quando o Relevo 3D está desligado), a janela do Beco;
//  - chuva forte do Bambuzal (riscos e poças), neve juntando no Templo, escuro do lampião quebrado (Abismo e Beco);
//  - as partículas, tremores e sons de todos os eventos itn*.
'use strict';

const ITN_FX_INK = '#141418';
const ITN_FX_OPEN_K = 0.86;     // escala do guarda-chuva aberto na mão
const ITN_FX_NET_FLY = 0.62;    // escala da rede aberta voando
const ITN_FX_HIDE_MIN = 0.14;   // quanto do lutador ainda aparece dentro da fumaça
const ITN_FX_DARK = 0.8;        // escuridão máxima com o lampião quebrado
const ITN_FX_LIGHT_R = 190;
const ITN_FX_SNOW_H = 34;       // altura do monte de neve cheio (1,0)     // raio da claridade em volta de cada lutador no escuro

const ItnView = { M: null, hide: [0, 0] };

function itnFx3D() { return typeof Relevo !== 'undefined' && typeof Relevo.active === 'function' && Relevo.active(); }
function itnFxRand(seed) { let s = (seed * 2654435761) >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
function itnFxStroke(ctx, lw = 2.2) { ctx.strokeStyle = ITN_FX_INK; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke(); }

// ---------- nanquim dos itens novos (enquanto o sprite não chega) ----------
Object.assign(PRP_ART, {
  itnUmbrella(ctx) {
    prpPoly(ctx, [[0, -104], [6, -86], [7, -40], [0, -30], [-7, -40], [-6, -86]], '#c8432e');
    prpRect(ctx, -7, -66, 14, 4, '#2c3a5c', 1.4);
    ctx.beginPath(); ctx.moveTo(0, -30); ctx.lineTo(0, -10); ctx.arc(-5, -10, 5, 0, Math.PI); itnFxStroke(ctx, 3);
  },
  itnUmbrellaOpen(ctx) {
    prpPoly(ctx, [[-62, -80], [-40, -100], [0, -113], [40, -100], [62, -80], [30, -84], [0, -82], [-30, -84]], '#d4503a');
    ctx.strokeStyle = '#f2c24a'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-60, -81); ctx.quadraticCurveTo(0, -88, 60, -81); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -112); ctx.lineTo(0, -10); ctx.arc(-5, -10, 5, 0, Math.PI); itnFxStroke(ctx, 3);
  },
  itnBao(ctx) {
    prpRect(ctx, -21, -13, 42, 13, '#c8a466');
    for (const x of [-10, 0, 10]) { ctx.fillStyle = '#f4ecdc'; ctx.beginPath(); ctx.arc(x, -16, 8, Math.PI, 0); ctx.fill(); itnFxStroke(ctx, 1.6); }
  },
  itnSteamer(ctx) {
    prpRect(ctx, -23, -22, 46, 22, '#c09a5c');
    ctx.strokeStyle = '#946c3a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-23, -11); ctx.lineTo(23, -11); ctx.stroke();
    prpPoly(ctx, [[-23, -22], [-14, -32], [14, -32], [23, -22]], '#d0aa6a');
  },
  itnHook(ctx) {
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.ellipse(0, -66 + i * 10, 4, 6, 0, 0, TAU); itnFxStroke(ctx, 2.6); }
    ctx.beginPath(); ctx.moveTo(0, -28); ctx.lineTo(0, -14); ctx.arc(8, -14, 8, Math.PI, Math.PI * 2.2, true); itnFxStroke(ctx, 4);
  },
  itnCroque(ctx) {
    prpRect(ctx, -2.5, -82, 5, 82, '#9a6a3a', 1.6);
    ctx.beginPath(); ctx.moveTo(0, -82); ctx.lineTo(0, -96); ctx.moveTo(0, -86); ctx.quadraticCurveTo(10, -92, 8, -98); itnFxStroke(ctx, 3);
  },
  itnSmoke(ctx) {
    ctx.fillStyle = '#3e3c42'; ctx.beginPath(); ctx.arc(0, -15, 14, 0, TAU); ctx.fill(); itnFxStroke(ctx);
    prpRect(ctx, -4, -24, 8, 8, '#c8322a', 1.4);
    ctx.beginPath(); ctx.moveTo(0, -29); ctx.quadraticCurveTo(4, -34, 2, -36); itnFxStroke(ctx, 2);
  },
  itnNet(ctx) {
    prpRect(ctx, -22, -26, 44, 24, '#6a8a62');
    ctx.strokeStyle = '#c9a46a'; ctx.lineWidth = 2.4;
    ctx.beginPath(); for (const x of [-12, 4, 16]) { ctx.moveTo(x, -27); ctx.lineTo(x - 2, -1); } ctx.stroke();
  },
  itnNetOpen(ctx) {
    ctx.strokeStyle = ITN_FX_INK; ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i <= 6; i++) { const x = -62 + i * 124 / 6; ctx.moveTo(x, -98); ctx.quadraticCurveTo(x + 3, -50, x, -4); }
    for (let j = 0; j <= 5; j++) { const y = -98 + j * 94 / 5; ctx.moveTo(-62, y); ctx.quadraticCurveTo(0, y + 6, 62, y); }
    ctx.stroke();
    ctx.fillStyle = '#e8c890';
    for (let i = 0; i <= 6; i++) { ctx.beginPath(); ctx.arc(-62 + i * 124 / 6, -98, 3.5, 0, TAU); ctx.fill(); }
  },
  itnPumice(ctx) {
    ctx.fillStyle = '#d6d2c8'; ctx.beginPath(); ctx.arc(0, -17, 16, 0, TAU); ctx.fill(); itnFxStroke(ctx);
    ctx.fillStyle = '#6a6660';
    for (const [x, y] of [[-6, -22], [5, -12], [7, -24], [-4, -9]]) { ctx.beginPath(); ctx.arc(x, y, 2.2, 0, TAU); ctx.fill(); }
  },
  itnCoconut(ctx) {
    ctx.fillStyle = '#7a4e2c'; ctx.beginPath(); ctx.ellipse(0, -16, 15, 16, 0, 0, TAU); ctx.fill(); itnFxStroke(ctx);
    ctx.fillStyle = '#3a2414'; ctx.beginPath(); ctx.arc(-3, -28, 3, 0, TAU); ctx.fill();
  },
});

// rede voando: aberta (o kind do chão é a rede enrolada)
{
  const itnBaseArt = drawPropArt;
  drawPropArt = function (ctx, kind, t, opts) {
    const pr = opts && opts.pr;
    if (pr && pr.itnFly === 'net' && pr.itmBy < 0) {
      ctx.save();
      ctx.rotate(-pr.rot * 0.8);           // quase de pé: abre no ar em vez de girar como pedra
      ctx.scale(ITN_FX_NET_FLY, ITN_FX_NET_FLY * (0.8 + 0.2 * Math.sin(t * 9)));
      ctx.translate(0, 30);
      itnBaseArt(ctx, 'itnNetOpen', t, Object.assign({}, opts, { rot: 0 }));
      ctx.restore();
      return;
    }
    itnBaseArt(ctx, kind, t, opts);
  };
}

// ---------- na mão: guarda-chuva aberto planando, corrente do gancho, o escondido some ----------
function itnFxActOf(M, s) { return M.itm && M.itm.act ? M.itm.act[s] : null; }

function itnFxOpenUmbrella(ctx, G, env, pr, F) {
  const g = itmFxGrip(env, G.M, pr), sway = Math.sin(G.time * 5 + pr.id) * 0.05;
  ctx.save();
  ctx.translate(g.x, g.y);
  ctx.rotate(sway - F.face * 0.08);
  ctx.scale(F.face * ITN_FX_OPEN_K, ITN_FX_OPEN_K);
  ctx.translate(0, 14);
  drawPropArt(ctx, 'itnUmbrellaOpen', G.time, { pr, held: true });
  ctx.restore();
}

// ponta do gancho: sai no a0, vai até o alcance e volta; presa no puxado enquanto o puxão dura
function itnFxHookTip(M, F, act, g) {
  const N = M.itn, D = M.fighters[1 - F.slot];
  if (N && N.pullT[D.slot] > 0 && N.pullBy[D.slot] === F.slot) return [D.x - F.face * 10, D.y - 110];
  if (F.st !== 'itmUse' || !act || act.use !== 'hook' || F.sf < act.a0 - 1) return null;
  const out = act.a1 - act.a0 + 2, back = 8;
  const f = F.sf - act.a0 + 1;
  let k = f <= out ? f / out : 1 - (f - out) / back;
  if (k <= 0) return null;
  k = 1 - (1 - Math.min(1, k)) ** 2;
  const reach = (act.hit ? Math.min(act.reach, Math.abs(D.x - F.x)) : act.reach) * k;
  const lift = act.heavy ? -Math.sin(Math.PI * Math.min(1, k)) * 120 - 40 * k : -10 * k;
  return [g.x + F.face * reach, g.y + lift];
}

function itnFxChain(ctx, a, b, t) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy);
  if (L < 6) return;
  const n = Math.max(2, Math.round(L / 11)), ang = Math.atan2(dy, dx);
  ctx.save();
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n, sag = Math.sin(Math.PI * u) * Math.min(26, L * 0.06);
    ctx.save();
    ctx.translate(a[0] + dx * u, a[1] + dy * u + sag);
    ctx.rotate(ang);
    ctx.beginPath();
    if (i % 2) ctx.ellipse(0, 0, 6.5, 1.6, 0, 0, TAU); else ctx.ellipse(0, 0, 6.5, 3.6, 0, 0, TAU);
    ctx.strokeStyle = ITN_FX_INK; ctx.lineWidth = 3.4; ctx.stroke();
    ctx.strokeStyle = '#8a8690'; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

function itnFxHook(ctx, G, env, pr, F) {
  const M = G.M, act = itnFxActOf(M, F.slot);
  const g = itmFxGrip(env, M, pr);
  const tip = itnFxHookTip(M, F, act, g);
  if (!tip) return false;
  itnFxChain(ctx, [g.x, g.y], tip, G.time);
  ctx.save();
  ctx.translate(tip[0], tip[1]);
  ctx.rotate(F.face * 0.4);
  ctx.scale(F.face * 0.75, 0.75);
  ctx.translate(0, 18);
  // na ponta só o gancho (o croque vira o gancho de ferro voando: o cabo fica na mão)
  drawPropArt(ctx, 'itnHook', G.time, { pr, held: true });
  ctx.restore();
  return true;
}

{
  const itnBaseHeld = itmFxHeld;
  itmFxHeld = function (ctx, G, env, pr) {
    const M = G.M, N = M.itn, F = M.fighters[pr.itmBy];
    if (!F || !N) { itnBaseHeld(ctx, G, env, pr); return; }
    const hid = ItnView.hide[F.slot];
    ctx.save();
    if (hid > 0) ctx.globalAlpha *= 1 - hid * (1 - ITN_FX_HIDE_MIN);
    if (pr.itmUse === 'glide' && N.glide[F.slot]) itnFxOpenUmbrella(ctx, G, env, pr, F);
    else if (pr.itmUse === 'hook' && itnFxHook(ctx, G, env, pr, F)) {
      if (pr.kind === 'itnCroque') itnBaseHeld(ctx, G, env, pr);
    } else itnBaseHeld(ctx, G, env, pr);
    ctx.restore();
  };
}

// escondido na fumaça: quanto some vem direto da simulação (entra em 8 quadros, volta de uma vez com o puff do itnReveal)
function itnFxHideOf(M, s) {
  const N = M && M.itn;
  if (!N || !(N.hide[s] > 0)) return 0;
  return Math.min(1, (ITN_SMOKE.hide - N.hide[s] + 1) / 8);
}

// a sombra some junto (S.hideK, lido em drawShadow)
if (typeof FighterView !== 'undefined') {
  const itnBaseSkel = FighterView.prototype.skel;
  FighterView.prototype.skel = function (alpha) {
    const S = itnBaseSkel.call(this, alpha);
    const k = ItnView.hide[this.slot] || 0;
    if (k <= 0.01 || !S) return S;
    return Object.assign({}, S, { hideK: Math.max(S.hideK || 0, k * 0.95) });
  };
}

// o corpo inteiro (pano, cabelo, enfeites) vai para uma camada à parte e volta quase transparente: cada motor de vista
// desenha os enfeites com a própria opacidade, então baixar só o PX.vis deixava cabelo e orbes à mostra
const ItnLayer = { cv: null, dark: null };
if (typeof drawFighter === 'function' && typeof document !== 'undefined') {
  const itnBaseFighter = drawFighter;
  drawFighter = function (ctx, view, S, env) {
    const k = ItnView.hide[view.slot] || 0;
    if (k <= 0.01 || !ctx.getTransform) { itnBaseFighter(ctx, view, S, env); return; }
    const W = ctx.canvas.width, H = ctx.canvas.height;
    const cv = ItnLayer.cv || (ItnLayer.cv = document.createElement('canvas'));
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    const o = cv.getContext('2d');
    o.setTransform(1, 0, 0, 1, 0, 0);
    o.clearRect(0, 0, W, H);
    o.setTransform(ctx.getTransform());
    itnBaseFighter(o, view, S, env);
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1 - k * (1 - ITN_FX_HIDE_MIN);
    ctx.drawImage(cv, 0, 0);
    ctx.restore();
  };
}

function itnFxHideStep(M) {
  for (let s = 0; s < 2; s++) ItnView.hide[s] = itnFxHideOf(M, s);
}

// ---------- fumaça, rede presa ----------
function itnFxSmoke(ctx, M, time) {
  const N = M.itn;
  if (!N || !N.smoke.length) return;
  ctx.save();
  for (let ci = 0; ci < N.smoke.length; ci++) {
    const c = N.smoke[ci];
    const grow = Math.min(1, c.k / 14), fade = Math.min(1, c.t / 40);
    const r = ITN_SMOKE.r * (0.45 + 0.55 * grow), rnd = itnFxRand(c.owner * 977 + Math.round(c.x));
    for (let i = 0; i < 16; i++) {
      const a = rnd() * TAU, d = rnd() * r * 0.75;
      const x = c.x + Math.cos(a) * d + Math.sin(time * 0.7 + i) * 10, y = -60 - Math.abs(Math.sin(a)) * d * 0.9 - c.k * 0.25 * rnd();
      const pr = r * (0.32 + rnd() * 0.3);
      const g = ctx.createRadialGradient(x, y, pr * 0.1, x, y, pr);
      const tone = 150 + Math.round(rnd() * 40);
      g.addColorStop(0, `rgba(${tone},${tone},${tone + 8},${0.72 * fade})`);
      g.addColorStop(1, `rgba(${tone},${tone},${tone + 8},0)`);
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(x, y, pr, 0, TAU); ctx.fill();
    }
  }
  ctx.restore();
}

// rede jogada por cima de quem ela pegou: um sino de malha do alto da cabeça até o chão, com boias de cortiça na barra;
// treme a cada botão apertado (netK)
function itnFxNetDrape(ctx, cx, top, foot, wob, t) {
  const R = 6, C = 10, pts = [];
  for (let j = 0; j <= R; j++) {
    const v = j / R, y = top + (foot - top) * v, half = 16 + 70 * Math.sqrt(v);
    const row = [];
    for (let i = 0; i <= C; i++) {
      const u = i / C * 2 - 1;
      row.push([cx + u * half + Math.sin(t * 7 + i * 1.3 + j) * 2 * v + wob * 6 * v, y + Math.abs(u) * 6 * v + Math.sin(u * Math.PI) * wob * 3]);
    }
    pts.push(row);
  }
  const lines = (w, col) => {
    ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.beginPath();
    for (const row of pts) { ctx.moveTo(row[0][0], row[0][1]); for (const p of row) ctx.lineTo(p[0], p[1]); }
    for (let i = 0; i <= C; i++) { ctx.moveTo(pts[0][i][0], pts[0][i][1]); for (const row of pts) ctx.lineTo(row[i][0], row[i][1]); }
    ctx.stroke();
  };
  ctx.save();
  lines(3.4, 'rgba(20,20,24,0.75)');
  lines(1.6, '#c9a66a');
  ctx.fillStyle = '#e2b77a';
  for (const p of pts[R]) { ctx.beginPath(); ctx.ellipse(p[0], p[1] - 2, 5, 3.4, 0, 0, TAU); ctx.fill(); itnFxStroke(ctx, 1.6); }
  ctx.restore();
}

function itnFxNetted(ctx, G, env) {
  const M = G.M, N = M.itn;
  if (!N) return;
  for (const F of M.fighters) {
    if (F.st !== 'itnNet') continue;
    const S = env.skels && env.skels[F.slot];
    const head = S && S.head ? S.head : null;
    const cx = head ? head[0] : F.x, top = head ? head[1] - 34 : F.y - 200;
    const wob = Math.sin(G.time * 30) * Math.min(1, N.netK[F.slot] * 0.15);
    itnFxNetDrape(ctx, cx, top, F.y + 2, wob, G.time);
  }
}

{
  const itnBaseStageProps = drawStageProps;
  drawStageProps = function (ctx, G, env, layer) {
    const M = G && G.M;
    if (layer === 'back' && M) itnFxHideStep(M);
    itnBaseStageProps(ctx, G, env, layer);
    if (!M || !M.itn || layer !== 'front') return;
    itnFxNetted(ctx, G, env);
    itnFxSmoke(ctx, M, G.time);
  };
}

// ---------- eventos e clima do palco (M.itnS) ----------
function itnFxCrate(ctx, e, time, in3D) {
  if (e.st === 0) return;
  // aviso: sombra crescendo no chão e a corda balançando lá em cima
  const k = e.st === 1 ? clamp(e.t / ITN_CAIXA.warn, 0, 1) : clamp(1 + e.y / -ITN_CAIXA.y0, 0, 1);
  const blink = e.st === 1 ? 0.5 + 0.5 * Math.sin(time * 18) : 1;
  ctx.save();
  ctx.fillStyle = `rgba(10,10,16,${0.18 + 0.32 * k})`;
  ctx.beginPath(); ctx.ellipse(e.x, 3, ITN_CAIXA.w * (0.4 + 0.45 * k), 9 + 4 * k, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = `rgba(255,190,80,${0.35 + 0.45 * blink})`; ctx.lineWidth = 3; ctx.setLineDash([10, 8]);
  ctx.beginPath(); ctx.ellipse(e.x, 3, ITN_CAIXA.w * 0.85, 14, 0, 0, TAU); ctx.stroke();
  ctx.setLineDash([]);
  if (!in3D && e.st === 2) {
    const w = ITN_CAIXA.w, h = ITN_CAIXA.h;
    ctx.translate(e.x, e.y);
    prpRect(ctx, -w / 2, -h, w, h, '#8a6038', 2.6);
    ctx.strokeStyle = '#5a3c20'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-w / 2 + 4, -h + 4); ctx.lineTo(w / 2 - 4, -4); ctx.moveTo(w / 2 - 4, -h + 4); ctx.lineTo(-w / 2 + 4, -4); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-w / 2 + 8, -h); ctx.lineTo(0, -h - 26); ctx.lineTo(w / 2 - 8, -h); ctx.strokeStyle = '#c9a46a'; ctx.lineWidth = 2.4; ctx.stroke();
  }
  ctx.restore();
}

function itnFxWindow(ctx, e, time) {
  if (e.st !== 1) return;
  const wins = e.wins.split(',').map(s => s.split(':').map(Number));
  const [x, y] = wins[e.n % wins.length];
  const fl = 0.8 + 0.2 * Math.sin(time * 11);
  ctx.save();
  const g = ctx.createRadialGradient(x, y, 6, x, y, 120);
  g.addColorStop(0, `rgba(255,214,140,${0.55 * fl})`); g.addColorStop(1, 'rgba(255,190,110,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 120, 0, TAU); ctx.fill();
  prpRect(ctx, x - 24, y - 30, 48, 56, `rgba(255,220,150,${0.85 * fl})`, 2.4);
  // venezianas abertas
  prpPoly(ctx, [[x - 24, y - 30], [x - 42, y - 34], [x - 42, y + 30], [x - 24, y + 26]], '#5a3a2a', 2);
  prpPoly(ctx, [[x + 24, y - 30], [x + 42, y - 34], [x + 42, y + 30], [x + 24, y + 26]], '#5a3a2a', 2);
  ctx.restore();
}

function itnFxRain(ctx, c, time, layer) {
  const k = c.k, base = 0.25 + 0.75 * k;
  if (layer === 'back') {
    if (k <= 0.01) return;
    // poças: brilho comprido no chão
    ctx.save();
    const rnd = itnFxRand(31);
    for (let i = 0; i < 14; i++) {
      const x = -1100 + rnd() * 2200, w = 40 + rnd() * 120;
      ctx.fillStyle = `rgba(170,200,225,${0.16 * k})`;
      ctx.beginPath(); ctx.ellipse(x, 4 + rnd() * 6, w, 3 + rnd() * 2, 0, 0, TAU); ctx.fill();
      const ring = (time * 1.6 + rnd()) % 1;
      ctx.strokeStyle = `rgba(220,236,250,${0.35 * k * (1 - ring)})`; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.ellipse(x + (rnd() - 0.5) * w, 5, 4 + ring * 16, 1 + ring * 3, 0, 0, TAU); ctx.stroke();
    }
    ctx.restore();
    return;
  }
  ctx.save();
  ctx.strokeStyle = `rgba(200,220,240,${0.22 + 0.2 * k})`; ctx.lineWidth = 1.4;
  ctx.beginPath();
  const n = Math.round(40 + 110 * base), rnd = itnFxRand(7);
  for (let i = 0; i < n; i++) {
    const x0 = -1300 + rnd() * 2600, sp = 0.8 + rnd() * 0.5, len = 28 + 26 * k;
    const y = -1100 + ((rnd() * 1300 + time * 1500 * sp) % 1300);
    const x = x0 - (y + 1100) * 0.18;
    ctx.moveTo(x, y); ctx.lineTo(x - len * 0.18, y + len);
  }
  ctx.stroke();
  ctx.restore();
}

function itnFxSnow(ctx, c, time, layer) {
  if (layer === 'back') {
    ctx.save();
    ctx.beginPath();
    let open = false;
    const C = c.cells;
    for (let i = 0; i < C.length; i++) {
      const x0 = ITN_NEVE.x0 + i * ITN_NEVE.cw, h = C[i] < 0 ? 0 : C[i] * ITN_FX_SNOW_H;
      if (!open) { ctx.moveTo(x0, 2); open = true; }
      const prev = i > 0 && C[i - 1] > 0 ? C[i - 1] * ITN_FX_SNOW_H : 0;
      ctx.quadraticCurveTo(x0, 2 - (prev + h) / 2, x0 + ITN_NEVE.cw / 2, 2 - h);
    }
    ctx.lineTo(ITN_NEVE.x0 + C.length * ITN_NEVE.cw, 2);
    ctx.closePath();
    const g = ctx.createLinearGradient(0, -ITN_FX_SNOW_H, 0, 4);
    g.addColorStop(0, '#ffffff'); g.addColorStop(0.6, '#e6eef9'); g.addColorStop(1, '#b8c8de');
    ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = '#6f88ad'; ctx.lineWidth = 2.4; ctx.lineJoin = 'round'; ctx.stroke();
    ctx.restore();
    return;
  }
  ctx.save();
  ctx.fillStyle = 'rgba(250,252,255,0.85)';
  const rnd = itnFxRand(13);
  for (let i = 0; i < 70; i++) {
    const x0 = -1300 + rnd() * 2600, sp = 0.5 + rnd() * 0.6, r = 1.4 + rnd() * 2.4;
    const y = -1100 + ((rnd() * 1200 + time * 120 * sp) % 1200);
    ctx.beginPath(); ctx.arc(x0 + Math.sin(time * sp * 2 + i) * 22, y, r, 0, TAU); ctx.fill();
  }
  ctx.restore();
}

function itnFxLamp(ctx, c, time) {
  const lit = c.st === 0;
  ctx.save();
  ctx.translate(c.x, c.y);
  ctx.beginPath(); ctx.moveTo(0, -160); ctx.lineTo(0, 0); itnFxStroke(ctx, 3);
  prpPoly(ctx, [[-c.w / 2, 8], [-c.w / 2 + 6, c.h - 10], [c.w / 2 - 6, c.h - 10], [c.w / 2, 8]], lit ? `rgba(255,214,130,${0.85 + 0.1 * Math.sin(time * 9)})` : '#2a2a30', 2.4);
  prpPoly(ctx, [[-c.w / 2 - 4, 10], [0, -4], [c.w / 2 + 4, 10]], '#3a3438', 2.2);
  prpRect(ctx, -c.w / 2 + 2, c.h - 12, c.w - 4, 8, '#3a3438', 2);
  ctx.restore();
}

// claridade do lampião e escuro quando ele quebra: anel escuro em volta da luz de cada lutador
function itnFxDarkness(ctx, G, c, env) {
  // entra em 10 quadros e sai nos 30 antes de acender (direto do relógio da simulação)
  const k = c.st === 1 ? Math.min(1, c.t / 10, (c.dark - c.t) / 30) * ITN_FX_DARK : 0;
  if (k <= 0.01) return;
  if (typeof document === 'undefined' || !ctx.getTransform) return;
  // camada à parte: escuro por cima de tudo e uma claridade macia apagada em volta de cada lutador
  const W = ctx.canvas.width, H = ctx.canvas.height;
  const cv = ItnLayer.dark || (ItnLayer.dark = document.createElement('canvas'));
  if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
  const o = cv.getContext('2d');
  o.setTransform(1, 0, 0, 1, 0, 0);
  o.globalCompositeOperation = 'source-over';
  o.clearRect(0, 0, W, H);
  o.fillStyle = `rgba(6,6,16,${k})`;
  o.fillRect(0, 0, W, H);
  o.setTransform(ctx.getTransform());
  o.globalCompositeOperation = 'destination-out';
  for (const F of G.M.fighters) {
    const y = F.y - 90, g = o.createRadialGradient(F.x, y, ITN_FX_LIGHT_R * 0.25, F.x, y, ITN_FX_LIGHT_R * 1.5);
    g.addColorStop(0, 'rgba(0,0,0,0.85)'); g.addColorStop(0.55, 'rgba(0,0,0,0.5)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    o.fillStyle = g;
    o.beginPath(); o.arc(F.x, y, ITN_FX_LIGHT_R * 1.5, 0, TAU); o.fill();
  }
  o.globalCompositeOperation = 'source-over';
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.drawImage(cv, 0, 0);
  ctx.restore();
}

{
  const itnBaseFix = typeof drawFixtures === 'function' ? drawFixtures : null;
  drawFixtures = function (ctx, G, env, layer) {
    if (itnBaseFix) itnBaseFix(ctx, G, env, layer);
    const S = G && G.M && G.M.itnS;
    if (ItnView.M !== (G && G.M)) { ItnView.M = G && G.M; ItnView.hide = [0, 0]; }
    if (!S) return;
    const time = G.time, in3D = itnFx3D(), e = S.ev, c = S.cl;
    if (e && e.type === 'caixa') { if (layer === 'front') itnFxCrate(ctx, e, time, in3D); }
    else if (e && e.type === 'janela' && layer === 'back') itnFxWindow(ctx, e, time);
    if (!c) return;
    if (c.type === 'chuva') itnFxRain(ctx, c, time, layer);
    else if (c.type === 'neve') itnFxSnow(ctx, c, time, layer);
    else if (layer === 'back') { if (!in3D) itnFxLamp(ctx, c, time); }
    else itnFxDarkness(ctx, G, c, env);
  };
}

// ---------- eventos da simulação → partículas, tremor e som ----------
const ITN_FX_FOOD = [246, 236, 214];
Object.assign(FXP.events, {
  itnHookCast(e) { Sound.sfx('itnChain', e.heavy ? 0.8 : 0.6); },
  itnHook(e) {
    Particles.burst(PT.SPARK, e.px, e.py, e.block ? 10 : 7, { dir: -90, spread: 200, speed: 320, size: 3, life: 0.3, drag: 3, grav: 800, rgb: [230, 220, 200] });
    Sound.sfx(e.block ? 'clang' : 'itnHookBite', 0.7);
    Camera.shake(e.block ? 2 : 3.5, 0.12);
  },
  itnGlide(e) {
    Particles.burst(PT.DUST, e.x, e.y - 170, 5, { dir: 90, spread: 140, speed: 90, size: 14, life: 0.4, alpha: 0.25, grow: 1.6, drag: 3, rgb: [240, 230, 210] });
    Sound.sfx('itnUmbrella', 0.6);
  },
  itnDive(e) { Sound.sfx('whoosh', 0.8); },
  itnDiveLand(e) {
    Particles.burst(PT.DUST, e.x, -4, 10, { dir: -90, spread: 170, speed: 260, size: 16, life: 0.5, alpha: 0.35, grow: 1.6, drag: 3, rgb: [190, 176, 160] });
    Sound.sfx('land', 0.7);
    Camera.shake(3, 0.12);
  },
  itnEat(e) {
    Particles.burst(PT.GLOW, e.px, e.py, 8, { dir: -90, spread: 90, speed: 120, size: 12, life: 0.6, alpha: 0.6, drag: 2, grav: -120, rgb: [140, 236, 150] });
    Particles.burst(PT.DUST, e.px, e.py, 6, { dir: -90, spread: 80, speed: 80, size: 10, life: 0.8, alpha: 0.3, grow: 2, drag: 1.4, grav: -160, rgb: ITN_FX_FOOD });
    Sound.sfx('itnEat', 0.8);
  },
  itnEatLost(e) {
    Particles.burst(PT.DEBRIS, e.x, e.y - 120, 6, { dir: -90, spread: 160, speed: 280, size: 4, life: 0.5, drag: 1.5, grav: 1200, rgb: ITN_FX_FOOD });
    Sound.sfx('prpHit', 0.4);
  },
  itnSmoke(e) {
    Particles.burst(PT.SMOKE, e.px, -60, 18, { dir: -90, spread: 360, speed: 260, size: 44, life: 1.2, alpha: 0.5, grow: 2.2, drag: 2.4, grav: -40, rgb: [170, 168, 176] });
    Particles.burst(PT.SPARK, e.px, -30, 8, { dir: -90, spread: 200, speed: 260, size: 2.6, life: 0.3, drag: 3, grav: 600, rgb: [255, 140, 90] });
    Sound.sfx('itnSmoke', 0.85);
  },
  itnReveal(e) { Particles.burst(PT.SMOKE, e.x, e.y - 90, 6, { dir: -90, spread: 360, speed: 140, size: 30, life: 0.7, alpha: 0.35, grow: 1.8, drag: 2.4, rgb: [170, 168, 176] }); },
  itnNetCatch(e) {
    Particles.burst(PT.DEBRIS, e.px, e.py, 8, { dir: -90, spread: 200, speed: 220, size: 3, life: 0.45, drag: 2, grav: 900, rgb: [200, 170, 110] });
    Sound.sfx('itnNet', 0.85);
    Camera.shake(2.5, 0.1);
  },
  itnNetFree(e) { Particles.burst(PT.DEBRIS, e.x, e.y - 100, 10, { dir: -90, spread: 240, speed: 340, size: 3, life: 0.5, drag: 2, grav: 1000, rgb: [200, 170, 110] }); Sound.sfx('itnNetTear', 0.7); },
  itnNetTear(e) { Particles.burst(PT.DEBRIS, e.x, e.y - 100, 8, { dir: -90, spread: 240, speed: 300, size: 3, life: 0.5, drag: 2, grav: 1000, rgb: [200, 170, 110] }); Sound.sfx('itnNetTear', 0.6); },
  itnBallBounce(e) {
    Particles.burst(PT.DUST, e.x, e.y, 4, { dir: e.wall ? (e.wall > 0 ? 180 : 0) : -90, spread: 90, speed: 140, size: 10, life: 0.3, alpha: 0.3, grow: 1.4, drag: 3, rgb: [210, 204, 190] });
    Sound.sfx('itnBounce', Math.min(0.8, 0.25 + e.v / 1600));
  },
  itnBallHit(e) { Sound.sfx('itnBounce', 0.8); Camera.shake(2.5, 0.1); },
  itnBallSelf(e) { Sound.sfx('itnBounce', 0.7); Camera.shake(2, 0.1); },
  itnBallRest() {},
  itnCrateWarn(e) { Sound.sfx('itnCrateCreak', 0.7); },
  itnCrateDrop(e) { Sound.sfx('itnCrateFall', 0.7); },
  itnCrateHit(e) { Particles.burst(PT.SPARK, e.x, e.y - 120, 8, { dir: -90, spread: 200, speed: 320, size: 3, life: 0.3, drag: 3, grav: 800, rgb: [255, 220, 170] }); },
  itnCrateLand(e) {
    Particles.burst(PT.DEBRIS, e.x, -10, 14, { dir: -90, spread: 170, speed: 420, size: 5, life: 0.6, drag: 1.4, grav: 1400, spin: 14, rgb: [150, 104, 60] });
    Particles.burst(PT.DUST, e.x, -6, 8, { dir: -90, spread: 170, speed: 220, size: 22, life: 0.6, alpha: 0.35, grow: 1.6, drag: 3, rgb: [190, 170, 140] });
    Sound.sfx('itnCrateLand', 1);
    Camera.shake(7, 0.25);
  },
  itnWindowOpen(e) { Sound.sfx('itnShutter', 0.55); },
  itnWindowToss(e) { Sound.sfx('whoosh', 0.45); },
  itnVendorToss(e) {
    Particles.burst(PT.DUST, e.x, e.y, 5, { dir: -60, spread: 60, speed: 120, size: 10, life: 0.5, alpha: 0.3, grow: 1.6, drag: 2, grav: -60, rgb: ITN_FX_FOOD });
    Sound.sfx('itnVendor', 0.6);
  },
  itnRainHeavy() { Sound.sfx('itnRain', 0.8); Camera.shake(1.5, 0.3); },
  itnSnowStep(e) {
    Particles.burst(PT.DUST, e.x, -2, 3, { dir: -90, spread: 120, speed: 90, size: 8, life: 0.35, alpha: 0.5, grow: 1.2, drag: 3, rgb: [246, 250, 255] });
    Sound.sfx('itnSnowStep', 0.25 + 0.3 * e.d);
  },
  itnSnowDeep(e) { Particles.burst(PT.DUST, e.x, -4, 6, { dir: -90, spread: 140, speed: 140, size: 12, life: 0.45, alpha: 0.55, grow: 1.4, drag: 3, rgb: [246, 250, 255] }); Sound.sfx('itnSnowStep', 0.5); },
  itnLampBreak(e) {
    Particles.burst(PT.SHARD, e.x, e.y, 14, { dir: 90, spread: 200, speed: 320, size: 4.5, life: 0.7, drag: 1.2, grav: 1400, spin: 16, rgb: [255, 230, 170] });
    Particles.burst(PT.GLOW, e.x, e.y, 6, { spread: 360, speed: 160, size: 24, life: 0.3, alpha: 0.8, drag: 4, rgb: [255, 200, 120] });
    Sound.sfx('itnLampBreak', 0.9);
    Camera.shake(2, 0.1);
  },
  itnLampLit(e) {
    Particles.burst(PT.GLOW, e.x, e.y + 30, 4, { spread: 360, speed: 60, size: 30, life: 0.5, alpha: 0.6, drag: 4, rgb: [255, 210, 140] });
    Sound.sfx('itnLampLit', 0.5);
  },
});
