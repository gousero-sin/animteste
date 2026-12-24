// Vívia, a Gênese: o HUD do JARDIM. Acima do medidor, três vasos (um por planta, da mais velha para a mais nova) com o
// desenho do estágio — semente, broto de espinhos, muda, árvore — e a barra de crescimento até o próximo estágio; a árvore
// pronta acende dourada. O rótulo da mecânica conta as árvores (cada uma soma no supremo) e avisa o laço.
'use strict';

const VIV_HUD_GREEN = '#c8ff7a', VIV_HUD_DIM = '#8fae86';
// o ícone do estágio dentro do vaso (cx: centro, by: boca do vaso, s: escala)
function vivHudIcon(ctx, cx, by, s, st, lit) {
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (st === VIV_SEED) {
    ctx.beginPath(); ctx.ellipse(cx, by - 3 * s, 4.8 * s, 3.4 * s, -0.3, 0, TAU);
    ctx.fillStyle = '#e8d2a0'; ctx.fill(); ctx.strokeStyle = VIV_INK; ctx.lineWidth = 1.2 * s; ctx.stroke();
    vivDLeaf(ctx, [cx + 1.5 * s, by - 5.5 * s], -1.2, 5 * s, 2.2 * s, '#b6ea8a', 0.6 * s, false);
    return;
  }
  const H = [0, 12, 20, 22][st] * s;
  vivDLine(ctx, [[cx, by], [cx, by - H]], (st === VIV_TREE ? 3.2 : 2) * s, st === VIV_TREE ? '#5a3f2a' : '#47693c');
  if (st === VIV_SPROUT) {
    vivDLeaf(ctx, [cx, by - H], -Math.PI / 2 - 0.9, 8 * s, 3.2 * s, '#7bc86c', 0.7 * s, false);
    vivDLeaf(ctx, [cx, by - H], -Math.PI / 2 + 0.9, 8 * s, 3.2 * s, '#b6ea8a', 0.7 * s, false);
    ctx.strokeStyle = VIV_INK; ctx.lineWidth = 1.2 * s;
    for (const k of [0.35, 0.65]) { poly(ctx, [[cx, by - H * k], [cx + (k < 0.5 ? 4 : -4) * s, by - H * k - 3 * s]]); ctx.stroke(); }
  } else if (st === VIV_SAPLING) {
    for (let i = 0; i < 5; i++) vivDLeaf(ctx, [cx, by - H], -Math.PI / 2 + (i - 2) * 0.55, 9 * s, 3.4 * s, i % 2 ? '#7bc86c' : '#b6ea8a', 0.7 * s, false);
  } else {
    if (lit) vivDGlow(ctx, [cx, by - H - 4 * s], 22 * s, 0.9, '255,236,170');
    ctx.fillStyle = VIV_INK;
    for (const [dx, dy, r] of [[0, -6, 9], [-7, -1, 6.5], [7, -1, 6.5]]) { circle(ctx, cx + dx * s, by - H + dy * s, r * s + 1.4 * s); ctx.fill(); }
    for (const [dx, dy, r] of [[0, -6, 9], [-7, -1, 6.5], [7, -1, 6.5]]) { ctx.fillStyle = dy < -3 ? '#7bc86c' : '#3f7a3a'; circle(ctx, cx + dx * s, by - H + dy * s, r * s); ctx.fill(); }
    ctx.fillStyle = '#f6c6d6'; circle(ctx, cx + 3 * s, by - H - 8 * s, 1.8 * s); ctx.fill(); circle(ctx, cx - 5 * s, by - H - 2 * s, 1.6 * s); ctx.fill();
  }
}
// um vaso de barro: a boca, o corpo afunilado e a barra de crescimento embaixo
function vivHudPot(ctx, x, y, w, h, K, p, t) {
  const cx = x + w / 2, s = K * Math.min(1, h / (42 * K)), by = y + h * 0.56, pw = Math.min(w * 0.7, 30 * K);
  const pot = [[cx - pw / 2, by], [cx + pw / 2, by], [cx + pw * 0.36, y + h * 0.86], [cx - pw * 0.36, y + h * 0.86]];
  vivDFill(ctx, pot, p ? '#a65a3a' : 'rgba(166,90,58,0.35)', VIV_INK, 1.4 * K);
  ctx.fillStyle = p ? '#c97a52' : 'rgba(201,122,82,0.3)'; ctx.fillRect(cx - pw / 2 - 2 * K, by - 3 * K, pw + 4 * K, 4 * K);
  if (!p) return;
  const run = vivTraveling(p), tree = !run && p.st === VIV_TREE, pulse = 0.5 + 0.5 * Math.sin(t * 0.12 + p.id);
  vivHudIcon(ctx, cx, by - 2 * K, s, run ? VIV_SEED : p.st, tree);
  if (run) { ctx.strokeStyle = `rgba(200,255,122,${0.5 + 0.4 * pulse})`; ctx.lineWidth = 1.6 * K; ctx.setLineDash([3 * K, 3 * K]); poly(ctx, [[cx - pw / 2, by + 4 * K], [cx + pw / 2, by + 4 * K]]); ctx.stroke(); ctx.setLineDash([]); }
  // a barra: o quanto falta para o próximo estágio (a árvore fica cheia e dourada)
  const a0 = VIV_AGE[p.st], a1 = p.st < VIV_TREE ? VIV_AGE[p.st + 1] : a0 + 1, g = run ? 0 : tree ? 1 : clamp((p.age - a0) / (a1 - a0), 0, 1);
  const bx = x + 4 * K, bw = w - 8 * K, bh = 4 * K, bY = y + h - bh - 1 * K;
  ctx.fillStyle = 'rgba(243,235,216,0.14)'; ctx.fillRect(bx, bY, bw, bh);
  ctx.fillStyle = tree ? `rgba(255,222,120,${0.75 + 0.25 * pulse})` : VIV_HUD_GREEN; ctx.fillRect(bx, bY, bw * g, bh);
  // a planta que apanhou: o vaso pisca vermelho com o pouco de vida que resta
  if (p.hp < VIV_PL_HP[p.st] * 0.5) { ctx.strokeStyle = `rgba(255,140,110,${0.5 + 0.5 * pulse})`; ctx.lineWidth = 1.6 * K; ctx.strokeRect(x + 1 * K, y + 1 * K, w - 2 * K, h - 2 * K); }
}
Object.assign(VIV_DEF.look, {
  hudLabel(M, F) {
    if (!F.vivPl || vivStale(F, M)) return null;
    if (F.vivBs >= 0) return { text: 'ENLAÇADO · BATA AGORA', color: VIV_HUD_GREEN };
    const n = vivTrees(F), k = F.vivPl.length;
    if (n) return { text: `JARDIM · ${n} ÁRVORE${n > 1 ? 'S' : ''} · MANHÃ +${Math.min(VIV_X_TREE_MAX, VIV_X_TREE * n)}`, color: VIV_HUD_GREEN };
    if (k) return { text: `JARDIM ${k}/${VIV_MAX_PL}`, color: VIV_HUD_DIM };
    return { text: '↓ + ESPECIAL: SEMEAR', color: VIV_HUD_DIM };
  },
  // acima do medidor: os três vasos (do lado de dentro do medidor, como o resto do HUD)
  hudDraw(ctx, M, F, B) {
    if (!F.vivPl || vivStale(F, M)) return;
    const K = B.K, left = B.side === 0, w = clamp(B.w - 140 * K, Math.min(B.w, 130 * K), 210 * K), x0 = left ? B.x : B.x + B.w - w;
    const h = 42 * K, y = B.y - 9 * K - h, t = M ? M.frame : 0, pots = F.vivPl.slice().sort((a, b) => a.id - b.id);
    ctx.save();
    ctx.fillStyle = 'rgba(14,20,12,0.9)'; ctx.fillRect(x0 - 4 * K, y - 4 * K, w + 8 * K, h + 8 * K);
    ctx.strokeStyle = 'rgba(200,255,122,0.32)'; ctx.lineWidth = 1 * K; ctx.strokeRect(x0 - 4 * K, y - 4 * K, w + 8 * K, h + 8 * K);
    const cw = w / VIV_MAX_PL;
    for (let i = 0; i < VIV_MAX_PL; i++) {
      const slot = left ? i : VIV_MAX_PL - 1 - i;
      vivHudPot(ctx, x0 + i * cw, y, cw, h, K, pots[slot] || null, t);
    }
    ctx.restore();
  },
});
