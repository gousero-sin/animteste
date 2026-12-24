// Emiscero: o que fica fora do corpo. O HUD é uma espiral de tinta que se enche em cinco voltas, uma por nível, com o olho
// no meio: ele fica aberto enquanto há furacão, pisca quando o furacão está com fome e fecha quando não há nenhum. Ao lado
// ficam as pedras em órbita e, embaixo, o fio da fome (300 quadros sem acertar e ele perde um nível). Quando o furacão sai
// da tela, uma seta na borda diz para que lado ele está. E o enquadramento da câmera. Só leitura de estado.
'use strict';

const EMS_HUD_TURNS = 5;
// a espiral de fora para dentro no raio r; k = quanto enche (0 a 5 voltas)
function emsHudSpiral(ctx, x, y, r, k, w, color, side = 1) {
  const n = Math.ceil(k * 26);
  if (n < 2) return;
  ctx.beginPath();
  for (let i = 0; i <= n; i++) { const u = i / 26, a = u * TAU * side - Math.PI / 2, q = r * (0.3 + 0.7 * u / EMS_HUD_TURNS); ctx[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * q, y + Math.sin(a) * q); }
  ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = ctx.lineJoin = 'round'; ctx.stroke();
}
function emsHudEye(ctx, x, y, r, open, K) {
  ctx.fillStyle = '#0b1016'; ctx.beginPath(); ctx.moveTo(x - r * 1.35, y); ctx.quadraticCurveTo(x, y - r * 1.9 * open - 1.5 * K, x + r * 1.35, y); ctx.quadraticCurveTo(x, y + r * 1.9 * open + 1.5 * K, x - r * 1.35, y); ctx.fill();
  if (open < 0.2) { ctx.strokeStyle = '#8fa6bd'; ctx.lineWidth = 1.5 * K; ctx.beginPath(); ctx.moveTo(x - r, y); ctx.quadraticCurveTo(x, y + r * 0.5, x + r, y); ctx.stroke(); return; }
  ctx.fillStyle = '#eaf7fb'; ctx.beginPath(); ctx.moveTo(x - r, y); ctx.quadraticCurveTo(x, y - r * 1.5 * open, x + r, y); ctx.quadraticCurveTo(x, y + r * 1.5 * open, x - r, y); ctx.fill();
  ctx.fillStyle = '#2f9fd0'; circle(ctx, x, y, r * 0.44); ctx.fill(); ctx.fillStyle = '#0b1016'; circle(ctx, x, y, r * 0.2); ctx.fill();
}
// posição do furacão na tela, em pixels (null = sem câmera, como nos testes)
function emsHudScreenX(E) {
  if (typeof Camera === 'undefined' || typeof Display === 'undefined' || !Camera.s || !Display.view) return null;
  return Display.view.x + Display.view.w / 2 + (E.x - Camera.x) * Camera.s;
}
function emsHudArrow(ctx, E, K, t) {
  const sx = emsHudScreenX(E), V = typeof Display !== 'undefined' ? Display.view : null;
  if (sx === null) return;
  const m = E.R * Camera.s * 0.5, d = sx < V.x - m ? -1 : sx > V.x + V.w + m ? 1 : 0;
  if (!d) return;
  const x = d < 0 ? V.x + 34 * K : V.x + V.w - 34 * K, y = V.y + V.h * 0.56, p = Math.sin(t * 0.16) * 4 * K;
  ctx.save(); ctx.translate(x + p * d - d * 14 * K, y); ctx.scale(1.5, 1.5); ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(d * 26 * K, 0); ctx.lineTo(d * 6 * K, -17 * K); ctx.lineTo(d * 6 * K, 17 * K); ctx.closePath(); ctx.strokeStyle = '#0b1016'; ctx.lineWidth = 7 * K; ctx.stroke(); ctx.fillStyle = '#ffe9a8'; ctx.fill();
  ctx.fillStyle = '#0b1016'; circle(ctx, -d * 8 * K, 0, 17 * K); ctx.fill(); emsHudSpiral(ctx, -d * 8 * K, 0, 14 * K, E.lvl, 2.6 * K, '#dce9f2'); ctx.restore();
}

Object.assign(EMS_DEF.look, {
  hudLabel(M, F) {
    const E = M ? emsTor(M, F.slot) : null;
    if (!E) return { text: 'SEM FURACÃO', color: '#8fa6bd' };
    if (E.lap) return { text: 'VOLTA', color: '#ffe9a8' };
    if (E.tight) return { text: `PRESSÃO ${E.lvl}`, color: '#7fd4ff' };
    return { text: E.lvl === 5 ? 'FURACÃO CHEIO' : `FURACÃO ${E.lvl}`, color: E.lvl === 5 ? '#ffe9a8' : '#dce9f2' };
  },
  hudDraw(ctx, M, F, B) {
    const K = B.K, left = B.side === 0, s = left ? 1 : -1, r = 29 * K, x = left ? B.x + r : B.x + B.w - r, y = B.y - 12 * K - r, E = M ? emsTor(M, F.slot) : null, t = M ? M.frame : 0;
    const lvl = E ? E.lvl : 0, hungry = E ? clamp(E.hungry / EMS_HUNGER, 0, 1) : 0, danger = hungry > 0.7;
    ctx.save();
    ctx.fillStyle = '#0b1016'; circle(ctx, x, y, r + 5 * K); ctx.fill(); ctx.fillStyle = '#1d2634'; circle(ctx, x, y, r + 2.4 * K); ctx.fill();
    emsHudSpiral(ctx, x, y, r, EMS_HUD_TURNS, 2.2 * K, '#3a4a63', s);
    if (lvl) emsHudSpiral(ctx, x, y, r, lvl, 3.6 * K, danger && t % 16 < 8 ? '#8fa6bd' : lvl === 5 ? '#ffe9a8' : '#dce9f2', s);
    emsHudEye(ctx, x, y, 8.5 * K, E ? (danger && t % 30 < 5 ? 0.1 : 1) : 0, K);
    // as pedras que ele tem para soltar, cinco vagas
    for (let i = 0; i < 5; i++) {
      const px = x + s * (r + (17 + i * 17) * K), py = y + 6 * K, on = i < lvl; ctx.beginPath();
      for (let j = 0; j < 6; j++) { const a = j / 6 * TAU + i, q = (on ? 6.6 : 4) * K * (0.8 + 0.25 * ((i * 3 + j * 5) % 4) / 3); ctx[j ? 'lineTo' : 'moveTo'](px + Math.cos(a) * q, py + Math.sin(a) * q); }
      ctx.closePath(); ctx.lineJoin = 'round'; ctx.strokeStyle = '#0b1016'; ctx.lineWidth = 4 * K; ctx.stroke(); ctx.fillStyle = on ? (i === 1 ? '#b0704c' : '#8fa1ae') : '#33415a'; ctx.fill();
    }
    // o fio da fome
    if (E) { const w = 78 * K, bx = x + s * (r + 10 * K), by = y + 17 * K, q = w * (1 - hungry); ctx.fillStyle = '#0b1016'; ctx.fillRect(left ? bx - 1.5 * K : bx - w - 1.5 * K, by - 1.5 * K, w + 3 * K, 6 * K); ctx.fillStyle = danger ? '#ffb27a' : '#7fd4ff'; ctx.fillRect(left ? bx : bx - q, by, q, 3 * K); emsHudArrow(ctx, E, K, t); }
    ctx.restore();
  },
});
// a câmera inclui o furacão enquanto ele está perto da briga
EMS_DEF.cameraPoints = F => {
  const M = typeof G !== 'undefined' && G ? G.M : null, E = M && M.fighters ? emsTor(M, F.slot) : null;
  return E ? [[E.x, -40 - E.lvl * 26]] : null;
};
