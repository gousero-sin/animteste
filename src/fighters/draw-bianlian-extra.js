// Mei: o HUD da troca de máscara. Um leque de papel sobre a barra de vida: ABERTO (quatro gomos, a máscara pintada no
// meio) quando a troca está pronta; FECHADO no instante em que ela gasta; durante a recarga os gomos abrem um a um, em
// quatro partes iguais de 150 quadros vivos. No preparo azul o papel do leque fica azul e o rótulo avisa. O rótulo
// (look.hudLabel) sai acima da ponta interna do medidor.
'use strict';

const BLN_HUD_BG = 'rgba(19,13,28,0.88)';
const BLN_HUD_SPAN = 2.1;          // a abertura total do leque (rad)
const BLN_HUD_PAPER = { red: '#f7e2c8', blue: '#bfd9f2', jade: '#c6ece3', ivory: '#fff6ea', gold: '#fbe7b0' };

// o preparo azul em curso (a escolha feita nesta ação)
function blnHudBlue(F, M) {
  const m = blnMaskOf(F, M);
  return F.st === 'attack' && (F.mv === 'SN' || F.mv === BLN_BLUE_ID) && m.action === F.mvAt && m.choice === 'blue';
}
// um gomo do leque, do ângulo a0 ao a1, raio interno ri e externo ro
function blnHudPart(ctx, a0, a1, ri, ro, fill, K) {
  const pts = [];
  for (let k = 0; k <= 6; k++) { const a = lerp(a0, a1, k / 6); pts.push([Math.cos(a) * ro, Math.sin(a) * ro]); }
  for (let k = 6; k >= 0; k--) { const a = lerp(a0, a1, k / 6); pts.push([Math.cos(a) * ri, Math.sin(a) * ri]); }
  poly(ctx, pts); ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
  ctx.strokeStyle = BLN_INK; ctx.lineWidth = 1.2 * K; ctx.stroke();
}
function blnHudFan(ctx, open, face, blue, K, t, inward) {
  const R = 30 * K, ri = 7 * K, mid = -Math.PI / 2, half = BLN_HUD_SPAN / 2, per = BLN_HUD_SPAN / BLN_FAN_PARTS;
  const paper = blue ? BLN_HUD_PAPER.blue : BLN_HUD_PAPER[face] || BLN_HUD_PAPER.red;
  // os gomos fechados ficam dobrados junto da vareta de fora (lado de dentro da tela)
  const closedAt = mid + inward * half;
  for (let i = 0; i < BLN_FAN_PARTS; i++) {
    const shut = i >= open, a0 = shut ? closedAt - inward * 0.06 : mid - half + per * i, a1 = shut ? closedAt : a0 + per;
    blnHudPart(ctx, Math.min(a0, a1), Math.max(a0, a1), ri, R, shut ? '#4a2549' : paper, K);
    if (!shut) for (const k of [0.33, 0.66]) { const a = lerp(a0, a1, k); ctx.strokeStyle = 'rgba(135,92,122,0.5)'; ctx.lineWidth = 0.8 * K; poly(ctx, [[Math.cos(a) * ri, Math.sin(a) * ri], [Math.cos(a) * R, Math.sin(a) * R]]); ctx.stroke(); }
  }
  // a borda dourada do papel aberto e as varetas de fora
  if (open > 0) {
    ctx.strokeStyle = BLN_COLORS.gold; ctx.lineWidth = 2 * K; ctx.beginPath(); ctx.arc(0, 0, R - 2 * K, mid - half, mid - half + per * open); ctx.stroke();
  }
  ctx.strokeStyle = BLN_COLORS.bronze; ctx.lineWidth = 2.4 * K;
  for (const a of [mid - half, open > 0 ? mid - half + per * open : closedAt]) { poly(ctx, [[0, 0], [Math.cos(a) * (R + 2 * K), Math.sin(a) * (R + 2 * K)]]); ctx.stroke(); }
  // a máscara pintada no meio do leque aberto: a face atual (pulsa quando a troca está pronta)
  if (open >= BLN_FAN_PARTS) {
    const M = BLN_MASKS[blue ? 'blue' : face] || BLN_MASKS.red, pulse = 1 + 0.06 * Math.sin(t * 0.12);
    ctx.fillStyle = M.base; ctx.beginPath(); ctx.ellipse(0, -R * 0.62, 6.5 * K * pulse, 8 * K * pulse, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = BLN_INK; ctx.lineWidth = 1.2 * K; ctx.stroke();
    ctx.fillStyle = M.paint; for (const s of [-1, 1]) { circle(ctx, s * 2.6 * K, -R * 0.66, 1.3 * K); ctx.fill(); }
    ctx.strokeStyle = M.line; ctx.lineWidth = 1 * K; ctx.beginPath(); ctx.arc(0, -R * 0.58, 2.6 * K, 0.2, Math.PI - 0.2); ctx.stroke();
  }
  // o pino do leque
  ctx.fillStyle = BLN_COLORS.gold; circle(ctx, 0, 0, 3 * K); ctx.fill(); ctx.strokeStyle = BLN_INK; ctx.lineWidth = 1 * K; ctx.stroke();
}

// o leque também se mexe: fecha num golpe seco (14 quadros, os gomos dobram um a um sobre a vareta) no instante em que a
// troca é gasta, e solta um brilho de ouro nos 24 quadros depois de abrir por inteiro. A vista guarda, por lutador,
// o quadro em que viu a troca voltar (a simulação não guarda isso: é só apresentação)
const BLN_HUD_SNAP = 14, BLN_HUD_GLOW = 24;
const blnHudSeen = new WeakMap();
function blnHudOpen(m) {
  const spent = BLN_RECHARGE - m.ready;
  if (m.ready > 0 && spent < BLN_HUD_SNAP) return Math.ceil(BLN_FAN_PARTS * (1 - spent / BLN_HUD_SNAP));
  return blnFanOpen(m);
}
function blnHudGlow(F, m, frame) {
  const seen = blnHudSeen.get(F) || { ready: m.ready, at: -BLN_HUD_GLOW };
  if (seen.ready > 0 && m.ready === 0) seen.at = frame;
  seen.ready = m.ready;
  blnHudSeen.set(F, seen);
  const k = (frame - seen.at) / BLN_HUD_GLOW;
  return k >= 0 && k < 1 ? 1 - k : 0;
}
function blnHudBurst(ctx, glow, K) {
  if (glow <= 0) return;
  const R = 30 * K * (1 + (1 - glow) * 0.8);
  ctx.strokeStyle = `rgba(244,195,90,${glow})`; ctx.lineWidth = 3 * K * glow;
  ctx.beginPath(); ctx.arc(0, 0, R, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
  for (let i = 0; i < 6; i++) {
    const a = Math.PI * (1.1 + i * 0.16), r0 = R + 3 * K, r1 = R + (8 + 6 * glow) * K;
    ctx.beginPath(); ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1); ctx.stroke();
  }
}

Object.assign(BLN_DEF.look, {
  hudLabel(M, F) {
    if (!F) return null;
    const m = blnMaskOf(F, M);
    if (blnHudBlue(F, M)) return { text: 'ROSTO AZUL · PALMA ATRASADA', color: '#70decd' };
    if (m.ready > 0) {
      const open = blnFanOpen(m);
      return { text: open > 0 ? `LEQUE ${open}/4` : 'LEQUE FECHADO', color: '#d6a8a8' };
    }
    return { text: 'LEQUE ABERTO · TROCA PRONTA', color: '#f4c35a' };
  },
  hudDraw(ctx, M, F, B) {
    if (!F) return;
    const K = B.K, left = B.side === 0, m = blnMaskOf(F, M), open = blnHudOpen(m), blue = blnHudBlue(F, M);
    const cx = left ? B.x + 40 * K : B.x + B.w - 40 * K, cy = B.y - 6 * K, t = M ? M.frame : 0;
    ctx.save();
    ctx.fillStyle = BLN_HUD_BG; ctx.beginPath(); ctx.ellipse(cx, cy - 14 * K, 40 * K, 24 * K, 0, Math.PI, TAU); ctx.closePath(); ctx.fill();
    ctx.translate(cx, cy);
    blnHudFan(ctx, open, m.face, blue, K, t, left ? 1 : -1);
    blnHudBurst(ctx, blnHudGlow(F, m, t), K);
    ctx.restore();
    // a barra fina de recarga ao lado do leque (o resto da parte atual)
    if (m.ready > 0) {
      const w = 54 * K, x = left ? cx + 40 * K : cx - 40 * K - w, y = cy - 6 * K, k = 1 - m.ready / BLN_RECHARGE;
      ctx.fillStyle = BLN_HUD_BG; ctx.fillRect(x - 1 * K, y - 1 * K, w + 2 * K, 6 * K);
      ctx.fillStyle = '#d6a8a8'; ctx.fillRect(left ? x : x + w * (1 - k), y, w * k, 4 * K);
      ctx.strokeStyle = 'rgba(244,195,90,0.7)'; ctx.lineWidth = 1 * K;
      for (let i = 1; i < BLN_FAN_PARTS; i++) { const xi = x + w * i / BLN_FAN_PARTS; ctx.beginPath(); ctx.moveTo(xi, y - 1 * K); ctx.lineTo(xi, y + 5 * K); ctx.stroke(); }
    }
  },
});
