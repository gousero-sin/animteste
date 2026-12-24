// Sibila, o Oráculo dos Hábitos: A CARTA PREVISTA sobre a cabeça do rival, a peça que os dois jogadores leem. É papel com
// um pictograma grande de tinta (o que ele costuma fazer agora) e um a três losangos de confiança. O tamanho é constante
// na TELA, não no mundo: com a câmera longe ou no celular ela continua legível. Fica acima da cabeça, presa por um fio
// tracejado; se o rival sobe até o alto da tela, escorrega para o lado de fora em vez de tapar o rosto.
// Estados: vira no ar quando o hábito muda; selada, quatro cantoneiras de latão fecham e a moldura magenta esvazia com o
// tempo do selo; ausente quando o Caderno não tem hábito. Rasgar, cair e acertar são efeitos soltos (fx/sibila.js).
// Só leitura: a regra está em moves/sibila.js.
'use strict';

const SBL_OV_H = 0.128, SBL_OV_ASPECT = 0.78;      // altura da carta como fração do lado menor da tela
const SBL_OV_TOP = 0.135;                          // faixa do alto reservada às barras de vida

// a altura da carta em unidades do mundo, para a câmera de agora
function sblOverSize(env) {
  const V = env.V, cam = env.cam;
  if (!V || !cam || !(cam.s > 0)) return 74;
  return SBL_OV_H * Math.min(V.h, V.w * 1.05) / cam.s;
}
// onde a carta fica para uma cabeça em (hx, hy) de raio hr: { x, y, side } (side ≠ 0 = escorregou para o lado)
function sblOverPlace(env, hx, hy, hr, H, away) {
  const V = env.V, cam = env.cam;
  let x = hx, y = hy - hr - H * 0.5 - H * 0.3, side = 0;
  if (V && cam && cam.s > 0) {
    const top = cam.y - V.h / 2 / cam.s + SBL_OV_TOP * V.h / cam.s + H * 0.5, half = V.w / 2 / cam.s - H * 0.55;
    if (y < top) {
      side = clamp((top - y) / (H * 0.5), 0, 1);
      y = top; x += away * side * (hr + H * 0.62);
    }
    x = clamp(x, cam.x - half, cam.x + half);
  }
  return { x, y, side };
}
// a carta grande, centrada na origem. o: { sym, H, dir, marks, seal (0–1 do tempo que resta, ou −1), close (0–1 das
// cantoneiras), sx (largura da virada), t }
function sblOverCard(ctx, o) {
  const H = o.H, W = H * SBL_OV_ASPECT, sx = Math.max(0.06, Math.abs(o.sx)), k = H / 74;
  ctx.save(); ctx.scale(sx, 1);
  ctx.save(); ctx.translate(2.5 * k, 3.5 * k); sblCardPath(ctx, W, H, 9 * k); ctx.fillStyle = 'rgba(11,20,23,0.35)'; ctx.fill(); ctx.restore();
  sblCardPath(ctx, W, H, 9 * k); ctx.lineJoin = 'round'; ctx.strokeStyle = SBL_INK; ctx.lineWidth = 7 * k; ctx.stroke();
  if (o.sx < 0) {
    ctx.fillStyle = SBL_C.coat; ctx.fill(); ctx.strokeStyle = SBL_C.copper; ctx.lineWidth = 2 * k; sblCardPath(ctx, W * 0.82, H * 0.86, 6 * k); ctx.stroke();
    circle(ctx, 0, 0, W * 0.24); ctx.stroke(); circle(ctx, 0, 0, W * 0.1); ctx.fillStyle = SBL_C.magenta; ctx.fill();
    ctx.restore(); return;
  }
  ctx.fillStyle = '#f7f0de'; ctx.fill();
  // a dobra de luz do papel e a faixa da categoria
  ctx.save(); sblCardPath(ctx, W, H, 9 * k); ctx.clip();
  sblDFill(ctx, [[W * 0.5, -H * 0.5], [W * 0.5, H * 0.5], [W * 0.2, H * 0.5]], SBL_C.paper, null);
  ctx.fillStyle = SBL_SYM_COL[o.sym]; ctx.fillRect(-W / 2, H * 0.25, W, H * 0.25);
  ctx.restore();
  ctx.save(); ctx.translate(0, -H * 0.12); sblGlyph(ctx, o.sym, W * 0.37, o.dir, SBL_INK, '#f7f0de'); ctx.restore();
  // os losangos de confiança, claros sobre a faixa
  for (let i = 0; i < 3; i++) {
    const cx = (i - 1) * W * 0.27, r = 6 * k;
    sblDFill(ctx, [[cx, H * 0.375 - r], [cx + r, H * 0.375], [cx, H * 0.375 + r], [cx - r, H * 0.375]], i < o.marks ? '#fff6e0' : 'rgba(11,20,23,0.42)', SBL_INK, 1.6 * k);
  }
  if (o.seal >= 0) {
    // a moldura magenta que esvazia
    const L = 2 * (W + H);
    ctx.setLineDash([L * o.seal, L]); ctx.strokeStyle = o.seal < 0.28 && Math.sin(o.t * 0.7) > 0 ? '#ffd7ea' : SBL_C.magenta; ctx.lineWidth = 6 * k; sblCardPath(ctx, W * 0.96, H * 0.965, 8 * k); ctx.stroke(); ctx.setLineDash([]);
    // as quatro cantoneiras de latão: entram de fora
    const d = (1 - o.close) * 26 * k, q = 13 * k;
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      const x = a * (W / 2 + 3 * k + d), y = b * (H / 2 + 3 * k + d);
      sblDFill(ctx, [[x, y], [x - a * q * 1.35, y], [x - a * q, y - b * q * 0.5], [x - a * q * 0.5, y - b * q * 0.5], [x - a * q * 0.5, y - b * q], [x, y - b * q * 1.35]], SBL_C.copperHi, SBL_INK, 2 * k);
    }
  }
  ctx.restore();
}

// o estado da carta anda no passo da simulação; o desenho só lê
function sblOverStep(e, env) {
  const ex = e.ex, F = ex.F, M = env.M, O = M && M.fighters ? M.fighters[1 - F.slot] : null;
  const c = e.c || (e.c = { sym: -1, next: -1, fl: 0, show: 0, close: 0, x: null, y: 0, hold: 0, t: 0 });
  c.t++;
  const view = typeof G !== 'undefined' && G.views ? G.views[1 - F.slot] : null;
  const on = !!O && !M.cine && !O.koed && !F.koed && F.sblP !== undefined && M.phase === 'fight';
  if (e.hide > 0) e.hide--;
  const sealed = on && F.sblSealT > 0, want = !on || e.hide > 0 ? -1 : sealed ? F.sblSealS : F.sblP;
  c.close += ((sealed ? 1 : 0) - c.close) * 0.32;
  if (want < 0) { c.show = Math.max(0, c.show - 0.16); if (c.show === 0) { c.sym = -1; c.fl = 0; } }
  else {
    if (c.sym < 0) { c.sym = want; c.show = 0; c.fl = Math.PI; }
    else if (want !== c.sym && c.fl <= 0) c.fl = Math.PI * 2;
    c.show = Math.min(1, c.show + 0.12);
  }
  // a virada: de 2π a π vai ao verso com o símbolo velho; de π a 0 volta com o novo
  if (c.fl > 0) { const f0 = c.fl; c.fl = Math.max(0, c.fl - 0.42); if (f0 > Math.PI && c.fl <= Math.PI && want >= 0) c.sym = want; }
  if (!view || !view.S) return;
  const h = view.S.head, hr = view.S.R.hr;
  c.px = c.x === null ? h[0] : c.x; c.py = c.x === null ? h[1] : c.y;
  // segue a cabeça com um atraso curto (o balanço de um golpe não sacode a carta)
  if (c.x === null || Math.hypot(h[0] - c.x, h[1] - c.y) > 240) { c.x = c.px = h[0]; c.y = c.py = h[1]; }
  else { c.x += (h[0] - c.x) * 0.3; c.y += (h[1] - c.y) * 0.22; }
  c.hr = hr; c.hx = h[0]; c.hy = h[1];
}
FXD.sblOver = {
  layer: 'front', life: 1e9,
  step(e, age, env) {
    const ex = e.ex, F = ex && ex.F, M = env && env.M;
    if (!F || !M || !M.fighters || M.fighters[F.slot] !== F || Effects.time - ex.aliveT > 0.3) { e.life = age; return; }
    sblOverStep(e, env);
  },
  draw(ctx, e, age, env) {
    const c = e.c, ex = e.ex, F = ex && ex.F;
    if (!c || !F || c.x === null || c.show <= 0 || c.sym < 0 || !env.M) return;
    const O = env.M.fighters[1 - F.slot];
    if (!O) return;
    const a = env.alpha === undefined ? 1 : env.alpha, x = lerp(c.px, c.x, a), y = lerp(c.py, c.y, a);
    const H = sblOverSize(env), away = sgn(O.x - F.x) || 1, P = sblOverPlace(env, x, y, c.hr, H, away), k = H / 74;
    const bob = Math.sin(c.t * 0.055) * 2.4 * k, pop = Ease.o(c.show), sealed = F.sblSealT > 0;
    c.at = [P.x, P.y + bob]; c.H = H;
    ctx.globalAlpha *= pop;
    // o fio: liga a carta à cabeça de quem ela descreve
    const hy = y - c.hr - 4 * k, by = P.y + bob + H * 0.5 + 4 * k;
    if (P.side < 0.5 && hy > by) {
      sblDFill(ctx, [[P.x - 7 * k, by - 2 * k], [P.x + 7 * k, by - 2 * k], [lerp(P.x, x, 0.6), Math.min(hy, by + 11 * k)]], sealed ? SBL_C.magenta : SBL_C.paper, SBL_INK, 2.4 * k);
    }
    ctx.translate(P.x, P.y + bob + (1 - pop) * 14 * k);
    ctx.rotate(Math.sin(c.t * 0.037) * 0.03 * (1 - c.close)); ctx.scale(0.7 + 0.3 * pop, 0.7 + 0.3 * pop);
    sblOverCard(ctx, { sym: c.sym, H, dir: O.face, marks: sealed ? 3 : sblMarks(F.sblQ), seal: sealed ? clamp(F.sblSealT / SBL_SEAL_LIFE, 0, 1) : -1, close: c.close, sx: Math.cos(c.fl), t: c.t });
  },
};
// onde a carta está agora (para os efeitos soltos nascerem dela)
function sblOverAt(slot, G) {
  const v = G.views && G.views[slot], ex = v && v.extra, c = ex && ex.over && ex.over.c;
  if (c && c.at) return { p: c.at.slice(), H: c.H };
  const O = G.views && G.views[1 - slot];
  return { p: O && O.S ? [O.S.head[0], O.S.head[1] - 80] : [0, -260], H: 74 };
}
