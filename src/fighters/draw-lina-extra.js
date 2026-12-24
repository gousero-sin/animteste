// Lina: HUD da Linha Esticada. Abaixo do medidor de vida, um losango de pipa em quatro formas que leem sem cor:
//  - fechado: losango estreito, só a vareta do meio (corte comum);
//  - meio aberto: losango largo com a travessa e UMA asa (rasante curta, 98 u);
//  - aberto: losango largo, travessa e as DUAS asas (rasante longa, 168 u);
//  - gasto: um envelope riscado por um X até o pouso.
// Ao lado, a régua da queda medida desde o ápice da viagem, com os entalhes de 48 e 112 u; quando falta altura (menos
// de 40 u do chão) a régua fica tracejada. O rótulo de texto repete o estado (o teste confere que ele segue lnaTier).
'use strict';

const LNA_HUD_TEXT = {
  pronta: 'PIPA DOBRADA',
  fechado: 'LINHA FECHADA · CORTE',
  meio: 'LINHA MEIA · RASANTE CURTA',
  aberto: 'LINHA ESTICADA · RASANTE LONGA',
  gasto: 'ENVELOPE GASTO · ATÉ O POUSO',
};
const LNA_HUD_COLOR = { pronta: '#e8d7b0', fechado: '#ffe9a6', meio: '#FFDA53', aberto: '#FA6046', gasto: '#c9b9a0' };

// o estado da HUD: o mesmo lnaTier que a simulação usa para escolher a variante
function lnaHudState(F) {
  if (F.lnaTrip === 2) return 'gasto';
  if (F.lnaTrip !== 1) return 'pronta';
  return ['fechado', 'meio', 'aberto'][lnaTier(F)];
}
// a queda desde o ápice e se ainda há altura para a rasante
function lnaHudDrop(F) {
  if (F.lnaTrip !== 1) return { drop: 0, low: false };
  const h = -F.y;
  return { drop: Math.max(0, Math.max(F.lnaApex || 0, h) - h), low: h < LNA_H_MIN };
}

// o ícone: centro (x, y), raio r
function lnaHudIcon(ctx, st, x, y, r, K, t) {
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  if (st === 'gasto') {
    const w = r * 1.25, h = r * 0.82;
    ctx.fillStyle = '#efe4cc'; ctx.strokeStyle = '#000'; ctx.lineWidth = 2 * K;
    ctx.fillRect(x - w, y - h, w * 2, h * 2); ctx.strokeRect(x - w, y - h, w * 2, h * 2);
    ctx.beginPath(); ctx.moveTo(x - w, y - h); ctx.lineTo(x, y + h * 0.1); ctx.lineTo(x + w, y - h); ctx.stroke();
    // o X que risca o envelope
    ctx.strokeStyle = '#1c1510'; ctx.lineWidth = 2.6 * K;
    ctx.beginPath(); ctx.moveTo(x - w * 0.9, y - h * 1.2); ctx.lineTo(x + w * 0.9, y + h * 1.2); ctx.moveTo(x + w * 0.9, y - h * 1.2); ctx.lineTo(x - w * 0.9, y + h * 1.2); ctx.stroke();
    return;
  }
  const open = st === 'meio' || st === 'aberto', wide = open ? r * 0.78 : r * 0.34;
  const pts = [[x, y - r], [x + wide, y - r * 0.12], [x, y + r], [x - wide, y - r * 0.12]];
  // asas: uma (meio) ou duas (aberto), acima dos ombros do losango
  const wings = st === 'aberto' ? [-1, 1] : st === 'meio' ? [1] : [];
  for (const s of wings) {
    ctx.fillStyle = '#FFF3CC'; ctx.strokeStyle = '#000'; ctx.lineWidth = 1.6 * K;
    ctx.beginPath(); ctx.moveTo(x, y - r); ctx.lineTo(x + s * wide * 1.9, y - r * 0.9 + Math.sin(t) * 1.2 * K); ctx.lineTo(x + s * wide, y - r * 0.12); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  ctx.fillStyle = st === 'pronta' ? '#c9a640' : '#FFDA53'; ctx.strokeStyle = '#000'; ctx.lineWidth = 2 * K;
  ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); ctx.lineTo(pts[1][0], pts[1][1]); ctx.lineTo(x, y - r * 0.12); ctx.closePath(); ctx.fill();
  // varetas: a do meio sempre; a travessa só aberta
  ctx.strokeStyle = '#5a3a14'; ctx.lineWidth = 1.6 * K;
  ctx.beginPath(); ctx.moveTo(x, y - r); ctx.lineTo(x, y + r);
  if (open) { ctx.moveTo(x - wide, y - r * 0.12); ctx.lineTo(x + wide, y - r * 0.12); }
  ctx.stroke();
  // a ponta da rabiola
  ctx.strokeStyle = '#000'; ctx.lineWidth = 1.2 * K;
  ctx.beginPath(); ctx.moveTo(x, y + r); ctx.quadraticCurveTo(x + r * 0.5, y + r * 1.3, x + r * 0.2, y + r * 1.6); ctx.stroke();
}

// a régua da queda: 0 a 112 u (e um pouco além), entalhes em 48 e 112
function lnaHudGauge(ctx, F, x, y, w, h, K, left) {
  const { drop, low } = lnaHudDrop(F), span = LNA_DROP_L * 1.2, k = clamp(drop / span, 0, 1);
  ctx.fillStyle = 'rgba(0,0,0,0.75)'; ctx.fillRect(x - 2 * K, y - 2 * K, w + 4 * K, h + 4 * K);
  ctx.fillStyle = 'rgba(255,218,83,0.16)'; ctx.fillRect(x, y, w, h);
  const fw = w * k;
  ctx.fillStyle = drop >= LNA_DROP_L ? '#FA6046' : drop >= LNA_DROP_C ? '#FFDA53' : '#e8d7b0';
  if (left) ctx.fillRect(x, y, fw, h); else ctx.fillRect(x + w - fw, y, fw, h);
  if (low && F.lnaTrip === 1) {
    // sem altura: tracejado por cima (a rasante não sai, só o corte)
    ctx.strokeStyle = '#000'; ctx.lineWidth = 1.4 * K;
    for (let i = 0; i < w; i += 6 * K) { ctx.beginPath(); ctx.moveTo(x + i, y + h); ctx.lineTo(x + i + 4 * K, y); ctx.stroke(); }
  }
  for (const d of [LNA_DROP_C, LNA_DROP_L]) {
    const mx = left ? x + w * d / span : x + w - w * d / span;
    ctx.fillStyle = '#000'; ctx.fillRect(mx - 1.2 * K, y - 2 * K, 2.4 * K, h + 4 * K);
    ctx.fillStyle = '#FFF3CC'; ctx.fillRect(mx - 0.5 * K, y, 1 * K, h);
  }
}

Object.assign(LNA_DEF.look, {
  hudLabel(M, F) {
    const st = lnaHudState(F);
    return { text: LNA_HUD_TEXT[st], color: LNA_HUD_COLOR[st], state: st };
  },
  hudDraw(ctx, M, F, B) {
    const K = B.K, left = B.side === 0, st = lnaHudState(F), t = (M ? M.frame : 0) * 0.12;
    // o losango fica na margem de fora do medidor (centrado na barra) e a régua da queda logo abaixo dele: nada sai da tela
    const r = 9 * K, y = B.y + B.h / 2, ix = left ? B.x - 21 * K : B.x + B.w + 21 * K;
    ctx.save();
    // o fundo do ícone (lê em qualquer cenário)
    ctx.fillStyle = 'rgba(0,0,0,0.78)';
    ctx.beginPath(); ctx.arc(ix, y, r * 1.55, 0, TAU); ctx.fill();
    if (st === 'meio' || st === 'aberto') {
      // o estalo de cada limiar: um anel que pisca rápido
      ctx.strokeStyle = st === 'aberto' ? '#FA6046' : '#FFDA53'; ctx.lineWidth = 2 * K;
      ctx.globalAlpha = 0.6 + 0.4 * Math.sin(t * 3);
      ctx.beginPath(); ctx.arc(ix, y, r * 1.55, 0, TAU); ctx.stroke();
      ctx.globalAlpha = 1;
    }
    lnaHudIcon(ctx, st, ix, y, r, K, t);
    const gw = B.w * 0.42, gh = 6 * K, gx = left ? B.x : B.x + B.w - gw;
    lnaHudGauge(ctx, F, gx, B.y + B.h + 6 * K, gw, gh, K, left);
    ctx.restore();
  },
});
