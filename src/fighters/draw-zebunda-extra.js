// Zé Bunda: a HUD da Disparada de Cerdas (ficha §2). Em cima do medidor especial, uma plaquinha de madeira de feira com
// o focinho no meio e as DUAS PRESAS em volta: elas se fecham com o avanço da corrida, de 0 a 120 u. Em 120 u
// encostam uma na outra, o anel acende e aparece FIRME. Gasta a armadura, a presa de trás fica VAZADA (só o contorno).
// Na trombada as presas vibram e as orelhas caem. A régua de baixo mostra o avanço com o risco do limiar.
// Só apresentação: lê o estado da simulação (F.zbn*) e nunca escreve nele. Funciona sem partida (M null) e com o
// boneco da seleção (sem os campos da corrida).
'use strict';

const ZBN_HUD_CREAM = '#F3DFB6', ZBN_HUD_INK = '#170F12', ZBN_HUD_OCHRE = '#F5AC4B', ZBN_HUD_WOOD = '#3A2620';
const ZBN_HUD_LONG = 120;

// o estado que a HUD mostra, tirado do lutador (valores seguros sem partida)
function zbnHudState(F) {
  const inSF = !!F && F.st === 'attack' && F.mv === 'SF' && F.zbnAt !== undefined && F.zbnAt === F.mvAt;
  const tonto = !!F && F.st === 'parried' && F.anim === 'zbnTonto';
  const prog = inSF && F.zbnAct ? Math.max(0, (F.x - (F.zbnX0 || 0)) * (F.zbnDir || F.face || 1)) : 0;
  const long = inSF && (!!F.zbnLong || prog >= ZBN_HUD_LONG);
  const spent = inSF && !!F.zbnArmorSpent;
  return { inSF, tonto, prog, k: clamp(prog / ZBN_HUD_LONG, 0, 1), long, spent, hit: inSF && !!F.zbnHit };
}

// uma presa: o crescente creme com contorno de tinta; `hollow` deixa só o contorno (a armadura gasta)
function zbnHudTusk(ctx, x, y, R, side, ang, hollow, glow) {
  ctx.save(); ctx.translate(x, y); ctx.scale(side, 1); ctx.rotate(ang);
  ctx.beginPath(); ctx.moveTo(0, R * 0.32);
  ctx.quadraticCurveTo(R * 0.15, -R * 0.75, R * 0.95, -R * 0.95);
  ctx.quadraticCurveTo(R * 0.36, -R * 0.42, R * 0.32, R * 0.36);
  ctx.closePath();
  if (glow > 0.01) { ctx.shadowColor = `rgba(245,172,75,${0.85 * glow})`; ctx.shadowBlur = 10 * glow; }
  ctx.lineJoin = 'round';
  if (!hollow) { ctx.fillStyle = ZBN_HUD_CREAM; ctx.fill(); }
  ctx.shadowBlur = 0;
  ctx.strokeStyle = ZBN_HUD_INK; ctx.lineWidth = Math.max(1.4, R * 0.12); ctx.stroke();
  if (hollow) { ctx.setLineDash([R * 0.18, R * 0.14]); ctx.strokeStyle = ZBN_HUD_CREAM; ctx.lineWidth = Math.max(1, R * 0.06); ctx.stroke(); ctx.setLineDash([]); }
  else { ctx.strokeStyle = '#C9B08A'; ctx.lineWidth = Math.max(1, R * 0.06); ctx.beginPath(); ctx.moveTo(R * 0.12, R * 0.2); ctx.quadraticCurveTo(R * 0.24, -R * 0.5, R * 0.75, -R * 0.82); ctx.stroke(); }
  ctx.restore();
}
// o focinho no meio, com as orelhas (em pé, ou caídas na tontura)
function zbnHudSnout(ctx, x, y, R, droop, t) {
  ctx.save(); ctx.translate(x, y);
  for (const s of [-1, 1]) {
    const a = s * (0.55 + droop * 0.95) + (s > 0 ? 0 : -0.12);
    ctx.save(); ctx.translate(s * R * 0.62, -R * 0.55); ctx.rotate(a);
    ctx.beginPath(); ctx.moveTo(-R * 0.26, 0); ctx.lineTo(0, -R * (0.82 - droop * 0.15)); ctx.lineTo(R * 0.26, 0); ctx.closePath();
    ctx.fillStyle = '#59382F'; ctx.fill(); ctx.strokeStyle = ZBN_HUD_INK; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.restore();
  }
  ctx.beginPath(); ctx.ellipse(0, 0, R * 0.72, R * 0.6, 0, 0, TAU); ctx.fillStyle = '#59382F'; ctx.fill(); ctx.strokeStyle = ZBN_HUD_INK; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(0, R * 0.16, R * 0.42, R * 0.3, 0, 0, TAU); ctx.fillStyle = '#C77864'; ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#4A2230';
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(s * R * 0.15, R * 0.16, R * 0.07, R * 0.12, s * 0.2, 0, TAU); ctx.fill(); }
  // os olhos: pontinhos, ou espirais na tontura
  ctx.strokeStyle = ZBN_HUD_INK; ctx.fillStyle = ZBN_HUD_INK; ctx.lineWidth = 1.1;
  for (const s of [-1, 1]) {
    const ex = s * R * 0.32, ey = -R * 0.2;
    if (droop > 0.5) { ctx.beginPath(); for (let i = 0; i <= 10; i++) { const a = i * 0.9 + t * 0.3 * s, r = i * R * 0.012; ctx.lineTo(ex + Math.cos(a) * r, ey + Math.sin(a) * r); } ctx.stroke(); }
    else { ctx.beginPath(); ctx.arc(ex, ey, R * 0.07, 0, TAU); ctx.fill(); }
  }
  ctx.restore();
}
// a régua do avanço: 0 a 150 u, o risco ocre no limiar de 120
function zbnHudTrack(ctx, x, y, w, h, st, left) {
  ctx.fillStyle = 'rgba(23,15,18,0.85)'; ctx.fillRect(x, y, w, h);
  const span = 150, k = clamp(st.prog / span, 0, 1), fw = w * k;
  ctx.fillStyle = st.long ? (st.spent ? '#8A6A4E' : ZBN_HUD_OCHRE) : ZBN_HUD_CREAM;
  if (fw > 0) ctx.fillRect(left ? x : x + w - fw, y, fw, h);
  const tx = left ? x + w * ZBN_HUD_LONG / span : x + w - w * ZBN_HUD_LONG / span;
  ctx.fillStyle = ZBN_HUD_OCHRE; ctx.fillRect(tx - 1, y - 2, 2, h + 4);
}

Object.assign(ZBN_DEF.look, {
  // o rótulo da mecânica (acima da ponta de dentro do medidor)
  hudLabel(M, F) {
    const st = zbnHudState(F);
    if (st.tonto) return { text: 'TONTO!', color: '#FFD54A' };
    if (st.inSF && st.long && st.spent) return { text: 'AGUENTOU', color: '#D8B48A' };
    if (st.inSF && st.long) return { text: 'FIRME', color: ZBN_HUD_OCHRE };
    if (st.inSF && st.prog > 0) return { text: `EMBALO ${Math.min(ZBN_HUD_LONG, Math.floor(st.prog))}`, color: ZBN_HUD_CREAM };
    return { text: 'DISPARADA', color: ZBN_HUD_CREAM };
  },
  // a plaquinha: as duas presas em volta do focinho e a régua do avanço
  hudDraw(ctx, M, F, B) {
    if (!F || !B) return;
    const st = zbnHudState(F), K = B.K || 1, left = B.side === 0, t = M ? M.frame : 0;
    const w = clamp(B.w * 0.46, 130 * K, 190 * K), h = 50 * K, x0 = left ? B.x : B.x + B.w - w, y = B.y - 9 * K - h;
    const shake = st.tonto ? Math.sin(t * 2.1) * 2.2 * K : 0;
    // a placa de madeira com o friso ocre
    ctx.save();
    ctx.fillStyle = 'rgba(21,14,12,0.92)'; ctx.fillRect(x0 - 4 * K, y - 4 * K, w + 8 * K, h + 8 * K);
    ctx.fillStyle = ZBN_HUD_WOOD; ctx.fillRect(x0, y, w, h);
    ctx.strokeStyle = st.long && !st.spent ? ZBN_HUD_OCHRE : 'rgba(245,172,75,0.35)'; ctx.lineWidth = 1.5 * K; ctx.strokeRect(x0 + 1, y + 1, w - 2, h - 2);
    ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 1;
    for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(x0 + 3, y + h * i / 4); ctx.lineTo(x0 + w - 3, y + h * i / 4 + (i % 2 ? 1 : -1)); ctx.stroke(); }
    const cx = x0 + w / 2 + shake, cy = y + h * 0.46, R = 19 * K;
    // as presas: abertas (0) a fechadas (1) com o avanço; vibram na trombada
    const close = st.long ? 1 : st.k, open = (1 - close) * 0.95, buzz = st.tonto ? Math.sin(t * 3.7) * 0.18 : 0;
    const glow = st.long && !st.spent ? 0.6 + 0.4 * Math.sin(t * 0.4) : 0;
    const gap = R * (0.62 + 1.0 * (1 - close));
    // o focinho primeiro; as presas por cima, nascendo dos lados dele e se encontrando acima quando fecham
    zbnHudSnout(ctx, cx, cy + R * 0.3, R * 0.72, st.tonto ? 1 : 0, t);
    zbnHudTusk(ctx, cx - gap, cy + R * 0.55, R * 1.05, 1, -open - 0.1 + buzz, false, glow);
    zbnHudTusk(ctx, cx + gap, cy + R * 0.55, R * 1.05, -1, -open - 0.1 - buzz, st.spent, glow);
    if (st.long && !st.spent) {
      ctx.strokeStyle = `rgba(245,172,75,${0.5 + 0.4 * glow})`; ctx.lineWidth = 2 * K;
      ctx.beginPath(); ctx.arc(cx, cy, R * 1.45, 0, TAU); ctx.stroke();
    }
    zbnHudTrack(ctx, x0 + 4 * K, y + h - 5 * K, w - 8 * K, 2.6 * K, st, left);
    ctx.restore();
  },
});
