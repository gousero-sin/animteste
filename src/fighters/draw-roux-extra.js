// Roux: o HUD da Coleção. Três molduras de leilão acima do medidor: cada uma mostra o ROSTO da máscara (o mesmo desenho do
// gerador 3D, em 2D), o glifo do dono, o nome do golpe e as duas velas dos usos. A ordem é a dos botões: a de fora é a
// Primeira (Especial), depois a Segunda (↑), depois a Terceira. No Panteão as três brilham e a barra embaixo conta o tempo.
// ruxFace2D também serve à arte sem WebGL (máscaras em órbita desenhadas chapadas).
'use strict';

const ruxHex = c => { let h = String(c || '#888888').replace('#', ''); if (h.length === 3) h = h.replace(/./g, '$&$&'); return [parseInt(h.slice(0, 2), 16) || 0, parseInt(h.slice(2, 4), 16) || 0, parseInt(h.slice(4, 6), 16) || 0]; };
const ruxRgb = (a, k = 1) => `rgb(${a.map(v => Math.round(clamp(v * k, 0, 255))).join(',')})`;
const ruxBlend = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u);

// A receita da máscara de um dono: sai só do id e do `look` dele; é a mesma no 3D e no 2D. Tudo por contas do id, então cada
// lutador novo do jogo já ganha a sua, sem tabela.
const RUX_RECIPES = {};
function ruxRecipe(id) {
  if (RUX_RECIPES[id]) return RUX_RECIPES[id];
  const D = CHARS[id] || {}, L = D.look || {};
  let h = 2166136261; for (const ch of id) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); h ^= h >>> 15;
  const bit = (at, n) => ((h >>> at) & 1023) % n, acc = ruxHex(L.accent || L.tint || '#888888'), lum = (acc[0] * 0.3 + acc[1] * 0.59 + acc[2] * 0.11) / 255;
  // porcelana: clara nos donos escuros, tingida nos claros
  const base = ruxBlend([246, 240, 232], acc, lum > 0.62 ? 0.34 : 0.12);
  return (RUX_RECIPES[id] = {
    id, glyph: D.glyph || '?', acc, base, deep: acc.map(v => v * 0.45), hi: ruxBlend(acc, [255, 255, 255], 0.5),
    top: bit(0, 7),                                   // 0 chifres, 1 coroa, 2 crista, 3 halo, 4 orelhas, 5 penas, 6 topete de chamas
    eyes: bit(5, 5),                                  // 0 amêndoa, 1 redondos, 2 olho único, 3 fendas, 4 lua
    mouth: bit(10, 5),                                // 0 linha, 1 presas, 2 riso, 3 bico, 4 redonda
    paint: bit(15, 5),                                // 0 lágrima, 1 metade, 2 faixa, 3 testa, 4 bigodes
    long: 0.92 + bit(3, 9) * 0.035, wide: 0.9 + bit(8, 7) * 0.035, lean: bit(20, 2) ? 1 : -1,
  });
}
const ruxRecipeKey = r => [r.top, r.eyes, r.mouth, r.paint, ruxRgb(r.acc), r.glyph].join('|');

// a máscara de frente, centrada em (0, 0), com raio 1 na vertical
function ruxFace2D(ctx, r, lit = 1) {
  const W = 0.72 * r.wide, H = 0.98 * r.long, INK = '#130a10', lw = 0.09, base = ruxRgb(r.base, lit), acc = ruxRgb(r.acc, lit), deep = ruxRgb(r.deep, lit), hi = ruxRgb(r.hi, lit);
  ctx.lineJoin = ctx.lineCap = 'round';
  const both = f => { for (const s of [-1, 1]) f(s); };
  if (r.top === 0) both(s => ruxSoft(ctx, [[s * 0.22, -0.72], [s * 0.56, -0.62], [s * 0.86, -1.02], [s * 0.72, -1.5], [s * 0.6, -1.06]], acc, INK, lw));
  if (r.top === 1) ruxShape(ctx, [[-0.6, -0.62], [-0.72, -1.3], [-0.34, -0.98], [0, -1.48], [0.34, -0.98], [0.72, -1.3], [0.6, -0.62]], acc, INK, lw);
  if (r.top === 2) ruxSoft(ctx, [[-0.12, -0.7], [-0.3, -1.2], [0, -1.6], [0.4, -1.3], [0.16, -0.7]], acc, INK, lw);
  if (r.top === 3) { ctx.strokeStyle = INK; ctx.lineWidth = 0.26; circle(ctx, 0, -0.34, 0.98); ctx.stroke(); ctx.strokeStyle = acc; ctx.lineWidth = 0.13; ctx.stroke(); }
  if (r.top === 4) both(s => ruxShape(ctx, [[s * 0.2, -0.76], [s * 0.66, -1.42], [s * 0.72, -0.5]], acc, INK, lw));
  if (r.top === 5) for (const a of [-0.8, -0.4, 0, 0.4, 0.8]) { ctx.save(); ctx.translate(0, -0.5); ctx.rotate(a); ruxSoft(ctx, [[-0.12, -0.2], [-0.16, -0.7], [0, -1.05], [0.16, -0.7], [0.12, -0.2]], a ? acc : hi, INK, lw * 0.8); ctx.restore(); }
  if (r.top === 6) ruxSoft(ctx, [[-0.6, -0.5], [-0.66, -1.1], [-0.36, -0.86], [-0.14, -1.5], [0.12, -0.96], [0.46, -1.28], [0.6, -0.5]], acc, INK, lw);
  const face = [[0, -H * 0.94], [W * 0.8, -H * 0.8], [W * 1.12, -H * 0.2], [W * 0.92, H * 0.42], [W * 0.4, H * 0.98], [0, H * 1.08], [-W * 0.4, H * 0.98], [-W * 0.92, H * 0.42], [-W * 1.12, -H * 0.2], [-W * 0.8, -H * 0.8]];
  ruxSoft(ctx, face, base, null);
  ctx.save(); ruxSoft(ctx, face, null, null); ctx.clip();
  ruxShape(ctx, [[W * 0.5 * r.lean, -2], [2 * r.lean, -2], [2 * r.lean, 2], [W * 0.1 * r.lean, 2]], 'rgba(40,16,28,0.16)', null);
  if (r.paint === 0) ruxSoft(ctx, [[0.34 * r.lean, 0], [0.46 * r.lean, 0.5], [0.34 * r.lean, 0.7], [0.22 * r.lean, 0.5]], acc, null);
  if (r.paint === 1) { ctx.fillStyle = acc; ctx.fillRect(r.lean > 0 ? 0 : -2, -2, 2, 4); }
  if (r.paint === 2) { ctx.fillStyle = acc; ctx.fillRect(-2, -0.36, 4, 0.42); }
  if (r.paint === 3) ruxShape(ctx, [[-1, -2], [1, -2], [0.6, -0.42], [0, -0.1], [-0.6, -0.42]], acc, null);
  if (r.paint === 4) both(s => { for (const y of [0.2, 0.38, 0.56]) ruxLine(ctx, [[s * 0.34, y], [s * 0.9, y - 0.1]], acc, 0.09); });
  ctx.restore();
  ruxSoft(ctx, face, null, INK, lw * 1.2);
  // olhos vazados, sempre lendo de longe
  const ey = -0.14;
  if (r.eyes === 2) { ruxSoft(ctx, [[-0.42, ey], [0, ey - 0.32], [0.42, ey], [0, ey + 0.32]], INK, null); ctx.fillStyle = hi; circle(ctx, 0, ey, 0.15); ctx.fill(); } else both(s => {
    const x = s * 0.34;
    if (r.eyes === 0) ruxSoft(ctx, [[x - 0.22, ey + s * 0.06], [x, ey - 0.17], [x + 0.22, ey - s * 0.06], [x, ey + 0.16]], INK, null);
    if (r.eyes === 1) { ctx.fillStyle = INK; circle(ctx, x, ey, 0.17); ctx.fill(); }
    if (r.eyes === 3) ruxLine(ctx, [[x - s * 0.18, ey + 0.08], [x + s * 0.2, ey - 0.1]], INK, 0.13);
    if (r.eyes === 4) { ctx.strokeStyle = INK; ctx.lineWidth = 0.12; ctx.beginPath(); ctx.arc(x, ey + 0.08, 0.17, Math.PI, TAU); ctx.stroke(); }
    if (r.eyes < 2) { ctx.fillStyle = hi; circle(ctx, x, ey, 0.06); ctx.fill(); }
  });
  const my = 0.5;
  if (r.mouth === 0) ruxLine(ctx, [[-0.2, my], [0.2, my]], deep, 0.11);
  if (r.mouth === 1) { ruxLine(ctx, [[-0.32, my], [0.32, my]], INK, 0.1); both(s => ruxShape(ctx, [[s * 0.12, my], [s * 0.28, my], [s * 0.2, my + 0.26]], '#ffffff', INK, 0.05)); }
  if (r.mouth === 2) { ruxSoft(ctx, [[-0.4, my - 0.1], [0, my + 0.04], [0.4, my - 0.1], [0, my + 0.34]], INK, null); }
  if (r.mouth === 3) ruxShape(ctx, [[-0.16, my - 0.22], [0.16, my - 0.22], [0, my + 0.26]], acc, INK, 0.08);
  if (r.mouth === 4) { ctx.fillStyle = INK; circle(ctx, 0, my, 0.14); ctx.fill(); }
  // o glifo do dono na testa
  ctx.fillStyle = r.paint === 3 || r.paint === 1 ? '#ffffff' : deep; ctx.font = '700 0.42px "Hiragino Mincho ProN", serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.save(); ctx.translate(0, -0.56); ctx.scale(0.01, 0.01); ctx.font = '700 40px "Hiragino Mincho ProN", serif'; ctx.fillText(r.glyph, 0, 0); ctx.restore();
}

// ---------- HUD ----------
function ruxHudState(F) {
  if (!F.ruxM) return 'zero';
  if (F.ruxPan > 0) return 'panteao';
  return ['zero', 'uma', 'duas', 'tres'][Math.min(3, F.ruxM.length)];
}
const RUX_HUD_TEXT = { zero: 'VITRINE VAZIA · ROUBE', uma: 'VISTA A PRIMEIRA', duas: 'FUSÃO PRONTA', tres: 'PANTEÃO PRONTO', panteao: 'PANTEÃO' };
function ruxHudFrame(ctx, cx, cy, r, m, K, st) {
  const C = RUX_PAL, pan = st === 'panteao';
  ctx.fillStyle = m ? '#2a1420' : 'rgba(20,10,16,0.72)'; ctx.fillRect(cx - r, cy - r * 1.16, r * 2, r * 2.32);
  if (m) { ctx.save(); ctx.beginPath(); ctx.rect(cx - r, cy - r * 1.16, r * 2, r * 2.32); ctx.clip(); ctx.translate(cx, cy + r * 0.22); ctx.scale(r * 0.72, r * 0.72); ruxFace2D(ctx, ruxRecipe(m.c)); ctx.restore(); }
  for (const [c, w] of [['#000', 5 * K], [pan ? C.goldHi : m ? C.gold : C.goldDeep, 2.6 * K]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.strokeRect(cx - r, cy - r * 1.16, r * 2, r * 2.32); }
  if (!m) { ruxLine(ctx, [[cx - r * 0.4, cy], [cx + r * 0.4, cy]], C.goldDeep, 2 * K); return; }
  // as duas velas: um uso cada
  for (let i = 0; i < RUX_USES; i++) { const x = cx + (i ? 1 : -1) * r * 0.42, y = cy + r * 1.16 + 5 * K, on = pan || m.n > i; ctx.fillStyle = '#000'; circle(ctx, x, y, 4.4 * K); ctx.fill(); ctx.fillStyle = on ? C.goldHi : '#4a3340'; circle(ctx, x, y, 2.9 * K); ctx.fill(); }
}
Object.assign(RUX_DEF.look, {
  hudLabel(M, F) { const s = ruxHudState(F); return { text: RUX_HUD_TEXT[s], color: s === 'panteao' ? '#fff0b8' : s === 'tres' ? '#ffd9df' : '#e7b6bf', state: s }; },
  hudDraw(ctx, M, F, { x, y, w, h, K, side }) {
    const base = F.ruxM ? F : null, st = ruxHudState(F), left = side !== 1 && side !== 'right', r = 22 * K, gap = r * 2 + 9 * K, cy = y - 40 * K;
    ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    for (let i = 0; i < RUX_MAX; i++) ruxHudFrame(ctx, left ? x + r + 3 * K + i * gap : x + w - r - 3 * K - i * gap, cy, r, base && base.ruxM[i], K, st);
    // o nome do golpe da Primeira (é o que o Especial vai fazer)
    const m = base && base.ruxM[0];
    if (m && CHARS[m.c].moves[m.mv]) {
      ctx.font = `700 ${19 * K}px "Bebas Neue", Impact, sans-serif`; ctx.textAlign = left ? 'left' : 'right'; ctx.textBaseline = 'alphabetic';
      const tx = left ? x + 1 * K : x + w - 1 * K, ty = cy - r * 1.16 - 6 * K, s = `${CHARS[m.c].short || m.c}: ${CHARS[m.c].moves[m.mv].name || m.mv}`.slice(0, 34);
      ctx.lineWidth = 4.6 * K; ctx.strokeStyle = '#000'; ctx.strokeText(s, tx, ty); ctx.fillStyle = '#fff0e2'; ctx.fillText(s, tx, ty);
    }
    if (F.ruxPan > 0) { const k = clamp(F.ruxPan / RUX_PAN_T, 0, 1), by = y + h + 9 * K; ctx.fillStyle = 'rgba(0,0,0,0.75)'; ctx.fillRect(x - 2 * K, by - 2 * K, w + 4 * K, 10 * K); ctx.fillStyle = RUX_PAL.goldHi; ctx.fillRect(left ? x : x + w * (1 - k), by, w * k, 6 * K); }
    ctx.restore();
  },
});
