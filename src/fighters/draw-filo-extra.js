// Filó: os FIOS do palco (a corda desenhada É a corda da simulação: os dez nós de F.filW) e o HUD da renda. Cada fio lê sem
// cor: linho de trança dupla no slot 0, anil de ponto cheio no slot 1; vibrando, ganha um segundo contorno e nós
// que saltam; perto de arrebentar, desfia. As pontas são alfinetes com bilro; a ponta do Ponto Alto prende numa roseta.
'use strict';

const FIL_THREAD = [
  { core: '#fff6e0', twist: '#b89a62', glow: '255,246,224', dash: [5, 5] },
  { core: '#8db2ff', twist: '#1a3270', glow: '150,186,255', dash: [2, 6] },
];

function filThreadPts(F, i) { const o = []; for (let k = 0; k < FIL_N; k++) o.push([filNodeX(F, i, k), filNodeY(F, i, k)]); return o; }
// a corda: contorno de tinta, miolo e a torção
function filStroke(ctx, pts, st, k) {
  const c = catmullPts(pts, 4);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  poly(ctx, c); ctx.strokeStyle = FIL_C.ink; ctx.lineWidth = 6.4 * k; ctx.stroke();
  ctx.strokeStyle = st.core; ctx.lineWidth = 3.6 * k; ctx.stroke();
  ctx.setLineDash(st.dash); ctx.strokeStyle = st.twist; ctx.lineWidth = 1.7 * k; ctx.stroke(); ctx.setLineDash([]);
  return c;
}
function filRosette(ctx, x, y, r, st) {
  ctx.strokeStyle = FIL_C.ink; ctx.lineWidth = 4.6; ctx.lineCap = 'round';
  const star = () => { ctx.beginPath(); for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + 0.26; ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } ctx.stroke(); circle(ctx, x, y, r * 0.62); ctx.stroke(); };
  star(); ctx.strokeStyle = st.core; ctx.lineWidth = 2; star();
}
function filDrawPin(ctx, x, y, high, st, dir) {
  if (high) { filRosette(ctx, x, y, 17, st); filBobbin(ctx, [x, y + 2], [x + dir * 4, y + 34], 1.05, false); return; }
  // alfinete de cabeça de bilro fincado no chão
  if (y < -8) { filPinTip(ctx, [x + dir * 3, Math.min(-8, y + 8)], [x, 0], false); filBobbin(ctx, [x + dir * 2, y + 10], [x + dir * 8, y - 24], 1.1, false); return; }
  filPinTip(ctx, [x - dir * 3, y - 17], [x, y], false); ctx.fillStyle = FIL_C.brass; circle(ctx, x - dir * 3.4, y - 20, 4.6); ctx.fill(); ctx.strokeStyle = FIL_C.ink; ctx.lineWidth = 1.8; ctx.stroke();
}
function filDrawThreads(ctx, F, env, view) {
  if (!F.filW) return;
  const st = FIL_THREAD[F.slot] || FIL_THREAD[0], t = view.t || 0;
  ctx.save();
  for (let i = 0; i < FIL_ROPES; i++) {
    if (!filLive(F, i)) continue;
    const o = i * FIL_STRIDE, W = F.filW, pts = filThreadPts(F, i), vib = W[o + FIL_VIB] / FIL_TENSE, worn = W[o + FIL_WORN] / FIL_WEAR, old = i < FIL_MAX ? W[o + FIL_AGE] / FIL_LIFE : 0;
    if (vib > 0) { ctx.strokeStyle = `rgba(${st.glow},${0.22 + 0.3 * vib})`; ctx.lineWidth = 15; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; poly(ctx, catmullPts(pts, 4)); ctx.stroke(); }
    if (old > 0.86 && t % 14 < 5) ctx.globalAlpha = 0.45;
    const c = filStroke(ctx, pts, st, i >= FIL_MAX ? 0.85 : 1);
    // desfia: fiapos que crescem com o desgaste
    if (worn > 0) for (let k = 3; k < c.length - 2; k += 3) { const s = k % 2 ? 1 : -1, l = 3 + worn * 8; filLine(ctx, [c[k], [c[k][0] + s * 2.4, c[k][1] - s * l]], st.core, 1.3); }
    if (vib > 0) for (let k = 1; k < FIL_N - 1; k++) { ctx.fillStyle = st.core; circle(ctx, pts[k][0], pts[k][1], 2 + 2.2 * vib); ctx.fill(); ctx.strokeStyle = FIL_C.ink; ctx.lineWidth = 1; ctx.stroke(); }
    ctx.globalAlpha = 1;
    if (i < FIL_MAX) { const q = filPins(F, i), d = q[2] >= q[0] ? 1 : -1; filDrawPin(ctx, q[0], q[1], false, st, d); if (!W[o + FIL_FLY]) filDrawPin(ctx, q[2], q[3], W[o + FIL_KIND] > 0, st, d); else filBobbin(ctx, [W[o + FIL_BX] - d * 8, W[o + FIL_BY]], [W[o + FIL_BX] + d * 26, W[o + FIL_BY] + 3], 1.1, false); }
    // a laçada: volta e nó em torno do corpo dele
    if (i === FIL_LEASH) { const p = pts[0]; ctx.strokeStyle = FIL_C.ink; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(p[0], p[1], 25, 8, 0.12, 0, TAU); ctx.stroke(); ctx.strokeStyle = st.core; ctx.lineWidth = 3; ctx.stroke(); }
  }
  ctx.restore();
  void env;
}

// ---------- HUD ----------
const FIL_HUD_TEXT = { zero: 'SEM FIO', um: '1 FIO', dois: '2 FIOS', tres: '3 FIOS · FECHE A RENDA', tenso: 'FIO TENSO · CORRA', lace: 'RIVAL LAÇADO' };
function filHudState(F) {
  if (!F.filW) return 'zero';
  if (F.filTense > 0) return 'tenso';
  if (F.filLeash > 0) return 'lace';
  return ['zero', 'um', 'dois', 'tres'][filCount(F)];
}
Object.assign(FIL_DEF.look, {
  hudLabel(M, F) { const s = filHudState(F); return { text: FIL_HUD_TEXT[s], color: s === 'tenso' ? '#ffe3a0' : s === 'tres' ? '#fff6e0' : '#d9cdb2', state: s }; },
  // três carretéis: cheio = fio vivo, e o enrolado mostra a vida que falta; a barra embaixo é o Fio Tenso
  hudDraw(ctx, M, F, { x, y, w, h, K, side }) {
    const left = side !== 1 && side !== 'right', st = FIL_THREAD[F.slot] || FIL_THREAD[0], r = 15 * K, gap = r * 2.7;
    // os carretéis ficam ACIMA do medidor, na ponta de fora (o rótulo ocupa a de dentro); a barra do Fio Tenso, embaixo dele
    const cy = y - 28 * K;
    ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    for (let i = 0; i < FIL_MAX; i++) {
      const cx = left ? x + r + 4 * K + i * gap : x + w - r - 4 * K - i * gap, on = filLive(F, i), vib = on && F.filW[i * FIL_STRIDE + FIL_VIB] > 0;
      const life = on ? 1 - filAge(F, i) / FIL_LIFE : 0, jx = vib ? Math.sin((M.frame || 0) * 1.7) * 2 * K : 0;
      ctx.fillStyle = on ? FIL_C.wood : 'rgba(40,30,24,0.7)'; ctx.strokeStyle = '#000'; ctx.lineWidth = 2 * K;
      for (const s of [-1, 1]) { ctx.beginPath(); ctx.rect(cx + jx - r, cy + s * r * 0.8 - r * 0.2, r * 2, r * 0.4); ctx.fill(); ctx.stroke(); }
      if (!on) { ctx.beginPath(); ctx.moveTo(cx, cy - r * 0.6); ctx.lineTo(cx, cy + r * 0.6); ctx.strokeStyle = 'rgba(160,140,110,0.8)'; ctx.stroke(); continue; }
      const ww = r * (0.35 + 0.55 * life);
      ctx.fillStyle = st.core; ctx.beginPath(); ctx.rect(cx + jx - ww, cy - r * 0.6, ww * 2, r * 1.2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = st.twist; ctx.lineWidth = 1.3 * K;
      for (let k = -1; k <= 1; k++) { ctx.beginPath(); ctx.moveTo(cx + jx - ww, cy + k * r * 0.36 + r * 0.12); ctx.lineTo(cx + jx + ww, cy + k * r * 0.36 - r * 0.12); ctx.stroke(); }
    }
    const bw = w, bx = x, by = y + h + 9 * K, k = clamp((F.filTense || 0) / FIL_TENSE, 0, 1);
    if (k > 0) { ctx.fillStyle = 'rgba(0,0,0,0.75)'; ctx.fillRect(bx - 2 * K, by - 2 * K, bw + 4 * K, 10 * K); }
    ctx.fillStyle = FIL_C.brassHi; ctx.fillRect(left ? bx : bx + bw * (1 - k), by, bw * k, 6 * K);
    ctx.restore();
  },
});
