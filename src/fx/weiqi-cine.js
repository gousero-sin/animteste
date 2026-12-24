// Qiu: o supremo A ÚLTIMA INTERSEÇÃO (só apresentação; o roteiro está em moves/weiqi-special.js, CINE.wqiUltima).
// A palma confirma e o pátio vira tabuleiro: atrás dos dois, um tabuleiro de kaya gigante se ergue do piso, de pé
// como um biombo, com as 19 linhas de tinta e os nove pontos-estrela; no chão, a grade continua em perspectiva rasa.
// A cada um dos quatro passos Qiu bate e uma pedra enorme cai numa interseção em volta do rival (escura de aro
// claro ou clara de aro escuro, a cor do slot), e a linha entre as pedras acende em cobre, desenhando o cerco. Depois
// vem o silêncio: a cor some, só sobra a tinta. A última pedra cai do alto no ponto do rival, o tabuleiro inteiro
// ondula com a onda da captura e o rival voa. As pedras se apagam uma a uma e o biombo desce.
'use strict';

const WQI_X_FRAMES = { open: 2, grid: 15, silence: 110, drop: 129 };
const wqiXOn = M => M && M.cine && CINE[M.cine.id] === CINE.wqiUltima;
const wqiXF = env => (wqiXOn(env.M) ? env.M.cine.f + (env.alpha || 0) : 999);
// as interseções onde caem as quatro pedras do cerco, em volta do ponto final (unidades de grade a partir do centro)
const WQI_X_POINTS = [[-1, 0], [0, -1], [1, 0], [0, 1]];

// o biombo-tabuleiro de fundo e a grade do piso
// a partida em andamento no tabuleiro do fundo: uma abertura clássica (pontos de estrela, aproximações e um
// fechamento de canto) em pedras pequenas, mais as coordenadas da borda como num registro de jogo. Na hora do
// silêncio as pedras perdem a cor junto com a madeira.
const WQI_X_RECORD = [[3, 3, 0], [15, 15, 1], [15, 3, 0], [3, 15, 1], [5, 2, 0], [2, 5, 1], [16, 13, 0], [13, 16, 1],
  [9, 3, 0], [3, 9, 1], [15, 9, 0], [9, 15, 1], [6, 3, 1], [4, 6, 0], [12, 4, 1], [16, 6, 0], [10, 10, 0], [8, 8, 1]];
const WQI_X_LETTERS = 'ABCDEFGHJKLMNOPQRST';
function wqiXRecord(ctx, x0, top, cell, rows, k, mute, slot) {
  const n = Math.round(WQI_X_RECORD.length * k);
  for (let i = 0; i < n; i++) {
    const [c, r, who] = WQI_X_RECORD[i];
    if (r > rows) continue;
    const owner = who === 0 ? slot : 1 - slot;
    ctx.globalAlpha = 0.85 * (1 - mute * 0.6);
    wqiStone(ctx, x0 + c * cell, top + r * cell, cell * 0.44, owner, 1, 1);
  }
  ctx.globalAlpha = 0.7 * k * (1 - mute * 0.5);
  ctx.fillStyle = '#3b2a1c';
  ctx.font = `${Math.round(cell * 0.42)}px ${typeof FONT_DISPLAY !== 'undefined' ? FONT_DISPLAY : 'serif'}`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (let i = 0; i < 19; i++) ctx.fillText(WQI_X_LETTERS[i], x0 + i * cell, top - cell * 0.42);
  ctx.textAlign = 'right';
  for (let j = 0; j <= rows; j += 2) ctx.fillText(String(19 - j), x0 - cell * 0.32, top + j * cell);
}

FXD.wqiXBoard = {
  layer: 'back', life: 4,
  draw(ctx, e, age, env) {
    const f = wqiXF(env), up = f >= 999 ? Math.max(0, 1 - (age - 2.6) / 0.6) : Ease.o(clamp((f - WQI_X_FRAMES.open) / 18, 0, 1));
    if (up <= 0.01) return;
    const mute = f < 999 ? clamp((f - WQI_X_FRAMES.silence) / 10, 0, 1) * (1 - clamp((f - WQI_X_FRAMES.drop - 8) / 10, 0, 1)) : 0;
    const cx = e.cx + e.side * 300, W = 560, H = 380 * up, top = -H - 10, cell = W / 18;
    ctx.save();
    ctx.globalAlpha = 0.92 * up;
    // a madeira de kaya, com veios, e a borda escura
    const wood = mixHex('#d9a75f', '#9a9a9a', mute);
    ctx.fillStyle = wood; ctx.fillRect(cx - W / 2 - 24, top - 24, W + 48, H + 24);
    ctx.strokeStyle = `rgba(120,70,30,${0.25 * (1 - mute)})`; ctx.lineWidth = 2;
    for (let i = 0; i < 7; i++) { const y = top + (i + 0.5) * (H / 7); ctx.beginPath(); ctx.moveTo(cx - W / 2 - 20, y); ctx.bezierCurveTo(cx - 80, y + 8, cx + 80, y - 8, cx + W / 2 + 20, y + 3); ctx.stroke(); }
    ctx.strokeStyle = '#111923'; ctx.lineWidth = 4; ctx.strokeRect(cx - W / 2 - 24, top - 24, W + 48, H + 24);
    // as linhas aparecem do centro para fora (a grade se desenha depois do quadro 15)
    const g = f >= 999 ? 1 : clamp((f - WQI_X_FRAMES.grid) / 14, 0, 1);
    ctx.strokeStyle = 'rgba(17,25,35,0.85)'; ctx.lineWidth = 1.4;
    const rows = Math.max(0, Math.floor(H / cell));
    for (let i = 0; i <= 18; i++) {
      const d = Math.abs(i - 9) / 9;
      if (d > g) continue;
      const x = cx - W / 2 + i * cell;
      ctx.beginPath(); ctx.moveTo(x, top); ctx.lineTo(x, top + Math.min(H, rows * cell)); ctx.stroke();
    }
    for (let j = 0; j <= rows; j++) {
      const y = top + j * cell;
      ctx.beginPath(); ctx.moveTo(cx - W / 2 + (1 - g) * W / 2, y); ctx.lineTo(cx + W / 2 - (1 - g) * W / 2, y); ctx.stroke();
    }
    ctx.fillStyle = '#111923';
    for (const i of [3, 9, 15]) for (const j of [3, 9, 15]) if (j <= rows && g > 0.5) { circle(ctx, cx - W / 2 + i * cell, top + j * cell, 3.4); ctx.fill(); }
    if (g > 0.6) wqiXRecord(ctx, cx - W / 2, top, cell, rows, clamp((g - 0.6) / 0.4, 0, 1), mute, e.slot);
    ctx.restore();
    // a grade do piso: linhas rasas que saem do ponto final
    ctx.save(); ctx.globalAlpha = 0.7 * up * g;
    ctx.strokeStyle = 'rgba(17,25,35,0.7)'; ctx.lineWidth = 1.2;
    const fx = e.cx + e.side * 360;
    for (let i = -8; i <= 8; i++) { ctx.beginPath(); ctx.moveTo(fx + i * 46, -1); ctx.lineTo(fx + i * 60, 14); ctx.stroke(); }
    for (const y of [-1, 6, 14]) { ctx.beginPath(); ctx.moveTo(fx - 380, y); ctx.lineTo(fx + 380, y); ctx.stroke(); }
    ctx.restore();
  },
};
// as pedras grandes do cerco e a linha de cobre que as liga
FXD.wqiXStones = {
  layer: 'front', life: 4,
  draw(ctx, e, age, env) {
    const f = wqiXF(env), fade = f >= 999 ? clamp(1 - (age - 2.6) / 0.5, 0, 1) : 1;
    if (fade <= 0) return;
    const pts = e.stones;
    ctx.save(); ctx.globalAlpha = fade;
    // a linha do cerco: cobre entre as pedras já pousadas
    if (pts.length > 1) {
      ctx.strokeStyle = 'rgba(213,144,83,0.9)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
      poly(ctx, pts.map(p => [p.x, p.y])); if (pts.length === 4) ctx.closePath(); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,245,217,0.8)'; ctx.lineWidth = 1.2; ctx.stroke();
    }
    pts.forEach((p, n) => {
      const k = clamp((age - p.t) / 0.16, 0, 1), drop = (1 - Ease.o(k)) * -220;
      wqiStone(ctx, p.x, p.y + drop, 22, e.slot, 0.9);
      // o número do lance escrito na pedra, como no registro de uma partida
      ctx.fillStyle = e.slot === 1 ? '#111923' : '#f3e3c4';
      ctx.font = `bold 15px ${typeof FONT_DISPLAY !== 'undefined' ? FONT_DISPLAY : 'serif'}`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(n + 1), p.x, p.y + drop + 1);
      if (k < 1) { ctx.strokeStyle = `rgba(243,227,196,${1 - k})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(p.x, p.y, 30 + k * 40, (30 + k * 40) * 0.5, 0, 0, TAU); ctx.stroke(); }
    });
    // a pedra final que cai do alto
    if (e.drop !== undefined) {
      const k = clamp((age - e.drop) / 0.14, 0, 1);
      wqiStone(ctx, e.fx, lerp(-700, -60, Ease.i2(k)), 34, e.slot, 0.95);
    }
    ctx.restore();
  },
};
// a onda da captura: anéis rasos que varrem o piso e o biombo
FXD.wqiXWave = {
  layer: 'front', life: 0.7,
  draw(ctx, e, age) {
    const k = age / e.life;
    for (let i = 0; i < 3; i++) {
      const u = clamp(k * 1.4 - i * 0.18, 0, 1);
      if (u <= 0) continue;
      ctx.globalAlpha = (1 - u) * 0.85;
      ctx.strokeStyle = i === 1 ? 'rgba(213,144,83,1)' : 'rgba(243,227,196,1)'; ctx.lineWidth = 6 - i * 1.5;
      ctx.beginPath(); ctx.ellipse(e.x, -4, 40 + u * 620, (40 + u * 620) * 0.12, 0, 0, TAU); ctx.stroke();
    }
  },
};

const wqiXFind = type => (Effects.list || []).find(x => x.type === type);
Object.assign(FXP.events, {
  // a cena nasce no ponto que o roteiro escolheu (já limitado para caber nos dois cantos)
  wqiBoardAnchor(e) {
    Effects.spawn('wqiXBoard', { cx: e.px, side: e.side, slot: e.slot, life: 3.6 });
    Effects.spawn('wqiXStones', { cx: e.px, side: e.side, slot: e.slot, stones: [], fx: e.px + e.side * 360, life: 3.6 });
  },
});
Object.assign(Supreme.extra, {
  // o tabuleiro se ergue: a tampa gira, a música abaixa
  wqiBoardOpen() {
    if (typeof Music !== 'undefined') Music.duck(0.35, 0.8);
    Sound.sfx('wqiBoardOpen', 1);
    if (typeof Kairos !== 'undefined') Kairos.grade({ sat: 0.9, tint: [1.06, 1, 0.9], contrast: 1.06 }, 4, 0.5);
  },
  wqiBoardGrid() { Sound.sfx('wqiBoardGrid', 0.8); },
  // cada passo: uma pedra grande cai numa interseção em volta do rival
  wqiBoardPoint(e, G, A, D) {
    const st = wqiXFind('wqiXStones');
    const k = (e.o && e.o.k) || 0;
    if (st) {
      const [i, j] = WQI_X_POINTS[k % 4], base = st.fx;
      st.stones.push({ x: base + i * 86 * st.side, y: -30 + j * 16 - (j < 0 ? 40 : 0), t: Effects.time - st.t0 });
    }
    Sound.sfx('wqiPlace2', 1, { pitch: 0.9 + k * 0.08 });
    Camera.shake(4 + k, 0.14);
    void G; void A; void D;
  },
  // o silêncio: a cor some, a música cala, só a tinta fica
  wqiBoardSilence() {
    Sound.sfx('wqiBoardSilence', 0.9);
    if (typeof Music !== 'undefined') Music.duck(0.05, 1.2);
    if (typeof Kairos !== 'undefined') Kairos.grade({ sat: 0.15, tint: [1, 1, 1], contrast: 1.15 }, 3, 0.25);
  },
  // a última pedra cai do alto no ponto do rival
  wqiBoardDrop(e, G, A, D) {
    const st = wqiXFind('wqiXStones');
    if (st) { st.drop = Effects.time - st.t0; st.fx = D.x; }
    Sound.sfx('wqiLift', 1, { pitch: 0.6 });
    void G; void A;
  },
  // a onda da captura: o tabuleiro ondula, a cor volta, a música também
  wqiBoardWave(e, G, A, D) {
    Effects.spawn('wqiXWave', { x: D.x, life: 0.7 });
    if (typeof Kairos !== 'undefined') { Kairos.impactFrame(3, { ink: [17, 25, 35], paper: [243, 227, 196] }); Kairos.grade({ sat: 1, tint: [1, 1, 1], contrast: 1 }, 1, 0.8); }
    if (typeof Music !== 'undefined') Music.duck(1, 1.6);
    ScreenFX.doFlash(0.3, '243,227,196');
    Camera.shake(16, 0.45);
    void G; void A;
  },
});
