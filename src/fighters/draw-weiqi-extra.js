// Qiu: HUD das Duas Liberdades, na margem de fora do medidor especial. Lê sem cor:
//  - dois encaixes de pedra (a mais velha à esquerda, com o entalhe); cada encaixe ocupado mostra a pedra do slot e
//    um arco que se fecha conforme o tempo de vida acaba (300 quadros); vazio, só o círculo tracejado;
//  - abaixo, as duas setas das saídas do rival: aberta (contorno) ou fechada (cheia e cruzada por uma barra);
//  - com as duas saídas fechadas, o selo "CERCO" acende; no aviso do SD~C, ele pisca em cobre.
// O rótulo de texto repete o estado (o teste confere que ele segue wqiLiberties).
'use strict';

const WQI_HUD_TEXT = {
  vazio: 'TABULEIRO VAZIO',
  uma: 'UMA PEDRA · FALTA A OUTRA SAÍDA',
  par: 'DUAS PEDRAS · RIVAL FORA DO CERCO',
  cerco: 'CERCO · AS DUAS SAÍDAS FECHADAS',
  pulso: 'FECHANDO O CERCO',
};
const WQI_HUD_COLOR = { vazio: '#c9bfae', uma: '#f3e3c4', par: '#f3e3c4', cerco: '#d59053', pulso: '#f9d297' };

// o estado da HUD: as mesmas pedras e a mesma regra de saídas da simulação
function wqiHudState(F, O) {
  const stones = F.wqiStones || [];
  if (F.mv === 'SD~C') return 'pulso';
  if (stones.length === 2 && O && wqiLiberties(F, O.x).closed) return 'cerco';
  return ['vazio', 'uma', 'par'][Math.min(2, stones.length)];
}

function wqiHudSlot(ctx, x, y, r, stone, slot, old, K) {
  ctx.fillStyle = 'rgba(0,0,0,0.78)'; ctx.beginPath(); ctx.arc(x, y, r * 1.5, 0, TAU); ctx.fill();
  if (!stone) {
    ctx.strokeStyle = 'rgba(243,227,196,0.55)'; ctx.lineWidth = 1.5 * K; ctx.setLineDash([3 * K, 3 * K]);
    ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
    return;
  }
  wqiStone(ctx, x, y, r, slot, 1);
  // o tempo de vida: o arco que sobra
  const k = clamp(stone.life / WQI_LIFE, 0, 1);
  ctx.strokeStyle = k < 0.2 ? '#b94c3f' : '#d59053'; ctx.lineWidth = 2.4 * K; ctx.lineCap = 'butt';
  ctx.beginPath(); ctx.arc(x, y, r * 1.32, -Math.PI / 2, -Math.PI / 2 + k * TAU); ctx.stroke();
  // a disputa do rival: tiques vermelhos por cima do arco
  if (stone.contest) {
    ctx.fillStyle = '#b94c3f';
    for (let i = 0; i < stone.contest; i++) { const a = -Math.PI / 2 + i / WQI_CONTEST * TAU; circle(ctx, x + Math.cos(a) * r * 1.32, y + Math.sin(a) * r * 1.32, 1.5 * K); ctx.fill(); }
  }
  if (old) { ctx.fillStyle = '#b94c3f'; ctx.beginPath(); ctx.moveTo(x - 3 * K, y - r * 1.5); ctx.lineTo(x + 3 * K, y - r * 1.5); ctx.lineTo(x, y - r * 1.05); ctx.closePath(); ctx.fill(); }
}
// uma seta de saída: d = -1 (esquerda) ou 1 (direita); fechada = cheia e barrada
function wqiHudArrow(ctx, x, y, s, d, closed, K) {
  ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(x + d * s, y); ctx.lineTo(x - d * s * 0.2, y - s * 0.7); ctx.lineTo(x - d * s * 0.2, y + s * 0.7); ctx.closePath();
  if (closed) { ctx.fillStyle = '#d59053'; ctx.fill(); }
  ctx.strokeStyle = closed ? '#111923' : 'rgba(243,227,196,0.85)'; ctx.lineWidth = 1.6 * K; ctx.stroke();
  if (closed) { ctx.strokeStyle = '#111923'; ctx.lineWidth = 2.2 * K; ctx.beginPath(); ctx.moveTo(x + d * s * 1.15, y - s * 0.9); ctx.lineTo(x + d * s * 1.15, y + s * 0.9); ctx.stroke(); }
}

// a faixa do tabuleiro: a arena inteira em miniatura, como uma linha de go. Mostra as duas pedras com o tempo
// restante, o trecho que o pulso cobriria (cobre quando o rival está dentro) e onde estão os dois lutadores.
function wqiHudStrip(ctx, M, F, O, x, y, w, K, st) {
  const half = typeof ARENA !== 'undefined' ? ARENA.half : 1000, toX = wx => x + ((wx + half) / (2 * half)) * w;
  const stones = F.wqiStones || [];
  ctx.save();
  ctx.fillStyle = 'rgba(14,19,33,0.72)'; ctx.fillRect(x - 3 * K, y - 6 * K, w + 6 * K, 12 * K);
  // a linha e as marcas de interseção a cada 120 u (a distância mínima entre as duas pedras)
  ctx.strokeStyle = 'rgba(243,227,196,0.55)'; ctx.lineWidth = Math.max(1, K);
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w, y); ctx.stroke();
  for (let wx = -half; wx <= half; wx += WQI_PLACEMENT.SN) {
    const px = toX(wx);
    ctx.beginPath(); ctx.moveTo(px, y - 2.5 * K); ctx.lineTo(px, y + 2.5 * K); ctx.stroke();
  }
  // o trecho do cerco
  if (stones.length === 2) {
    const a = toX(Math.min(stones[0].x, stones[1].x)), b = toX(Math.max(stones[0].x, stones[1].x));
    ctx.fillStyle = st === 'cerco' || st === 'pulso' ? 'rgba(213,144,83,0.75)' : 'rgba(213,144,83,0.28)';
    ctx.fillRect(a, y - 3 * K, b - a, 6 * K);
  }
  // os lutadores: um tique de cada cor por cima da linha
  for (const P of [F, O]) {
    ctx.fillStyle = P === F ? '#f3e3c4' : '#b94c3f';
    const px = toX(clamp(P.x, -half, half)), lift = P.y < 0 ? Math.min(4, -P.y / 40) * K : 0;
    ctx.beginPath(); ctx.moveTo(px, y - 4 * K - lift); ctx.lineTo(px - 3 * K, y - 9 * K - lift); ctx.lineTo(px + 3 * K, y - 9 * K - lift); ctx.closePath(); ctx.fill();
  }
  // as pedras, encolhendo conforme o tempo acaba
  for (const stone of stones) {
    const k = clamp(stone.life / WQI_LIFE, 0, 1);
    wqiStone(ctx, toX(stone.x), y, (2.2 + 1.8 * k) * K, F.slot, 1, 0.55 + 0.45 * k);
  }
  ctx.restore();
}

Object.assign(WQI_DEF.look, {
  hudLabel(M, F, O) {
    const st = wqiHudState(F, O || (M && M.fighters[1 - F.slot]));
    return { text: WQI_HUD_TEXT[st], color: WQI_HUD_COLOR[st], state: st };
  },
  // Tudo dentro da tela: a margem de fora do medidor (34 u da borda) recebe os dois encaixes empilhados; a faixa do
  // tabuleiro fica no vão de 24 u abaixo da barra, com as setas das saídas nas pontas dela. O texto do estado é o
  // rótulo comum (hudLabel), acima da ponta interna do medidor.
  hudDraw(ctx, M, F, B) {
    const K = B.K, left = B.side === 0, O = M ? M.fighters[1 - F.slot] : null, st = wqiHudState(F, O);
    const stones = F.wqiStones || [], r = 5 * K, xs = left ? B.x - 19 * K : B.x + B.w + 19 * K;
    ctx.save();
    for (let i = 0; i < 2; i++) wqiHudSlot(ctx, xs, B.y + (i ? B.h + 3 * K : -1 * K), r, stones[i], F.slot, stones.length === 2 && i === 0, K);
    if (M && O) {
      const sw = B.w * 0.62, sx = left ? B.x + 10 * K : B.x + B.w - sw - 10 * K, sy = B.y + B.h + 13 * K;
      wqiHudStrip(ctx, M, F, O, sx, sy, sw, K, st);
      const lib = stones.length ? wqiLiberties(F, O.x) : { left: false, right: false };
      wqiHudArrow(ctx, sx - 7 * K, sy, 4.5 * K, -1, lib.left, K);
      wqiHudArrow(ctx, sx + sw + 7 * K, sy, 4.5 * K, 1, lib.right, K);
      if (st === 'pulso') {
        ctx.globalAlpha = 0.35 + 0.35 * Math.sin(M.frame * 0.8);
        ctx.strokeStyle = '#f9d297'; ctx.lineWidth = 2 * K; ctx.strokeRect(sx - 3 * K, sy - 6 * K, sw + 6 * K, 12 * K);
        ctx.globalAlpha = 1;
      }
    }
    ctx.restore();
  },
});
