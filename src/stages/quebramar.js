// The Ocean Dawn · cenário Quebra-Mar (id quebramar, prefixo qbm, regra pvvBreak em src/rules/arrebentacao.js).
// O topo de um paredão de pedra que protege um porto pequeno: de um lado o mar aberto batendo, do outro a água parada
// do porto. A cada 14 s a água recua, uma parede d'água sobe atrás dos tetrápodes (subir), dobra e quebra (quebrar) e
// um lençol de espuma cruza o chão na posição da frente da regra e escorre para o porto (lençol). A física fica em
// quebramar-world.js e a pintura parada em quebramar-art.js; aqui ficam o desenho vivo da onda e da faixa da luta,
// os sons, a música e o registro. Plano: docs/plano-ocean-dawn.md §5.3.
'use strict';

// lasca de granito do paredão: chata, de quinas vivas
if (typeof Kairos !== 'undefined') {
  Kairos.defineKind(QBM_STONE, T => {
    const s = new T.Shape();
    s.moveTo(-1, -0.2); s.lineTo(-0.45, -0.7); s.lineTo(0.3, -0.62); s.lineTo(0.95, -0.15);
    s.lineTo(0.7, 0.45); s.lineTo(-0.1, 0.6); s.lineTo(-0.8, 0.35);
    s.closePath();
    return new T.ExtrudeGeometry(s, { depth: 0.38, bevelEnabled: false });
  });
}

// ---------- a onda (desenho vivo, camada QBM_P.wave) ----------
const QBM_FOAM = [246, 250, 255];

// pontos da onda: crista C, ponta do lábio T e o pé da face. O lábio cresce para a frente e cai (c) até virar tubo
function qbmWavePts(S) {
  const { H, xc, c } = S, L = H * (0.22 + 0.26 * c);
  return { cx: xc, cy: -H, tx: xc + L, ty: -H + H * 0.86 * c, foot: xc + H * (0.42 + 0.1 * c), L };
}

// corpo: rampa de trás até a crista e a face côncava descendo até o pé
function qbmBodyPath(ctx, S, P, x0, base) {
  ctx.beginPath();
  ctx.moveTo(x0, base); ctx.lineTo(x0, -S.H * 0.1);
  ctx.bezierCurveTo(S.xc - 900, -S.H * 0.18, S.xc - 260, -S.H * 0.92, P.cx, P.cy);
  ctx.quadraticCurveTo(P.cx + P.L * 0.25, -S.H * 0.55, P.foot, base);
  ctx.closePath();
}

// lábio: língua d'água que sai da crista, curva para a frente e cai
function qbmLipPath(ctx, S, P) {
  ctx.beginPath();
  ctx.moveTo(P.cx - P.L * 0.3, P.cy + S.H * 0.04);
  ctx.quadraticCurveTo(P.cx + P.L * 0.9, P.cy - S.H * 0.12, P.tx, P.ty);
  ctx.quadraticCurveTo(P.cx + P.L * 0.55, P.cy + S.H * 0.12 + (P.ty - P.cy) * 0.35, P.cx + P.L * 0.1, P.cy + S.H * 0.2);
  ctx.closePath();
}

// O corpo e o lábio são opacos até o fim do desmanche: um caminho grande que muda a cada quadro, pintado translúcido,
// custava 0,2 a 0,3 ms a mais na GPU que o mesmo opaco (segunda checagem, 17/11; câmera parada no lado do mar). Por
// isso a onda que desmancha não fica transparente: ela afunda (H cai com f) e vira água branca (as cores vão para a
// espuma até f 0,6); só no fim, já baixa e pequena, apaga (alpha de 1 a 0 entre f 0,6 e 1)

// cores da água da onda no momento k, com a mistura m para a espuma (o desmanche)
function qbmWaveCols(k, m) {
  const foam = qbmLerpC(QBM_FOAM, qbmCol('salt', k), 0.5);
  return { deep: qbmLerpC(qbmCol('wDeep', k), qbmShade(foam, 0.7), m * 0.6), body: qbmLerpC(qbmCol('wBody', k), foam, m * 0.8), lit: qbmLerpC(qbmCol('wLit', k), foam, m) };
}

// Preenche o caminho atual com um degradê vertical de y0 a y1 (stops [[pos, rgb]]). Medido na terceira checagem
// (17/11, Metal, quadro congelado da quebra, lado do mar): um gradiente novo a cada quadro num caminho do tamanho do
// corpo da onda custava ~0,2 ms a mais que o mesmo caminho liso; o recorte pelo caminho com a cópia esticada de uma
// folha de 4 × 256 com o mesmo degradê custa ~0,14 ms menos e dá o mesmo desenho. A folha é guardada por chave (k em
// degraus de 1/16 e a mistura em degraus de 1/32: as outras cores da onda continuam exatas). Sem DOM (testes), o
// gradiente de antes
function qbmFillGrad(ctx, key, stops, x0, y0, x1, y1) {
  const e = Biombo.hasDom ? Biombo.want(key, [0, 0, 4, 256], 1, c => {
    const g = c.createLinearGradient(0, 0, 0, 256);
    for (const [p, rgb] of stops) g.addColorStop(p, qbmRgb(rgb));
    c.fillStyle = g; c.fillRect(0, 0, 4, 256);
  }, {}) : null;
  if (!e || !e.cv) {
    const g = ctx.createLinearGradient(0, y0, 0, y1);
    for (const [p, rgb] of stops) g.addColorStop(p, qbmRgb(rgb));
    ctx.fillStyle = g; ctx.fill();
    return;
  }
  ctx.save(); ctx.clip();
  ctx.drawImage(e.cv, x0, y0, x1 - x0, y1 - y0);
  ctx.restore();
}

function qbmWaveBody(ctx, W, S, k, x0, base) {
  const m = 0.55 * clamp(S.f / 0.6, 0, 1), { deep, body, lit } = qbmWaveCols(k, m);
  const a = 1 - S.f, ab = clamp((1 - S.f) / 0.4, 0, 1), P = qbmWavePts(S), ink = qbmCol('ink', k);
  const ga = ctx.globalAlpha;
  const kq = Math.round(k * 16) / 16, mq = Math.round(m * 32) / 32, Q = qbmWaveCols(kq, mq);
  ctx.globalAlpha = ga * ab;
  qbmBodyPath(ctx, S, P, x0, base);
  qbmFillGrad(ctx, `qbm:ondaCorpo:${kq}:${mq}`, [[0, Q.lit], [0.35, Q.body], [1, Q.deep]], x0, -S.H, P.foot, base);
  ctx.strokeStyle = qbmRgb(ink, 0.55); ctx.lineWidth = 3; ctx.lineJoin = 'round';
  ctx.stroke();
  ctx.globalAlpha = ga;
  // a face por dentro do tubo, mais escura, e a luz atravessando a água perto da crista
  if (S.c > 0.05) {
    ctx.fillStyle = qbmRgb(qbmShade(deep, 0.7), 0.6 * S.c * a);
    ctx.beginPath(); ctx.moveTo(P.cx + P.L * 0.1, P.cy + S.H * 0.2);
    ctx.quadraticCurveTo(P.cx + P.L * 0.25, -S.H * 0.5, P.foot, base); ctx.lineTo(P.tx, base); ctx.lineTo(P.tx, P.ty); ctx.closePath(); ctx.fill();
  }
  ctx.strokeStyle = qbmRgb(qbmLerpC(lit, Alvorada.tint(Math.round(k * 16) / 16), 0.4), 0.4 * a);
  ctx.lineWidth = S.H * 0.1; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(S.xc - 320, -S.H * 0.68); ctx.quadraticCurveTo(S.xc - 140, -S.H * 0.97, S.xc - 10, -S.H * 0.9); ctx.stroke();
  const lg = ctx.createLinearGradient(0, P.cy - S.H * 0.1, 0, Math.max(P.ty, P.cy + S.H * 0.25));
  lg.addColorStop(0, qbmRgb(lit)); lg.addColorStop(1, qbmRgb(body));
  ctx.globalAlpha = ga * ab;
  ctx.fillStyle = lg; ctx.strokeStyle = qbmRgb(ink, 0.55); ctx.lineWidth = 2.6;
  qbmLipPath(ctx, S, P); ctx.fill(); ctx.stroke();
  ctx.globalAlpha = ga;
  return [P.tx, P.ty];
}

function qbmWaveFoam(ctx, W, S, tip, k) {
  const foam = qbmLerpC(QBM_FOAM, qbmCol('salt', k), 0.5), a = 1 - S.f, P = qbmWavePts(S);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // crista de espuma: da rampa até a ponta do lábio, grossa onde ela quebra
  ctx.strokeStyle = qbmRgb(foam, (0.6 + 0.4 * S.c) * a); ctx.lineWidth = 4 + 9 * S.r;
  ctx.beginPath(); ctx.moveTo(P.cx - 180, P.cy + S.H * 0.06); ctx.quadraticCurveTo(P.cx - 60, P.cy - S.H * 0.03, P.cx, P.cy - S.H * 0.04);
  ctx.quadraticCurveTo(P.cx + P.L * 0.9, P.cy - S.H * 0.12, P.tx, P.ty); ctx.stroke();
  ctx.fillStyle = qbmRgb(foam, a);
  ctx.beginPath();
  for (let i = 0; i < 7; i++) {
    const u = i / 6, x = lerp(P.cx - 120, P.tx, u), y = lerp(P.cy, P.ty, u * u) - S.H * 0.06 * Math.sin(u * Math.PI);
    const r = (5 + 9 * S.r) * (0.6 + 0.5 * qbmFrac(i * 0.37 + W.t * 2));
    ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, TAU);
  }
  ctx.fill();
  // riscos de espuma descendo a face
  ctx.strokeStyle = qbmRgb(foam, 0.34 * a); ctx.lineWidth = 2.2;
  ctx.beginPath();
  for (let j = 0; j < 8; j++) {
    const x = P.cx - 40 + j * 16 + Math.sin(W.t * 3 + j) * 5, y = -S.H * (0.84 - j * 0.03);
    ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 12, y + S.H * 0.3, x + j * 5, y + S.H * (0.6 + j * 0.02));
  }
  ctx.stroke();
  // borrifo que o vento arranca da crista para trás
  // (em três tons pela idade da gota: um caminho por tom)
  ctx.fillStyle = qbmRgb(foam, 1);
  for (let b = 0; b < 3; b++) {
    ctx.globalAlpha = 0.8 * (1 - (b + 0.5) / 3) * S.r * a;
    ctx.beginPath();
    for (let i = 0; i < 26; i++) {
      const s = qbmFrac(W.t * 1.3 + i * 0.137), h = qbmFrac(Math.sin(i * 78.233) * 43758.5);
      if (Math.min(2, Math.floor(s * 3)) !== b) continue;
      const x = P.cx - s * (220 + h * 140), y = P.cy - 10 - s * (50 + h * 40) + s * s * 90, r = 2 + h * 3;
      ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, TAU);
    }
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  void tip;
}

function qbmDrawWave(ctx, cam, V, W, k) {
  const S = qbmWaveShape(W);
  if (!S) return;
  const f = Biombo.frameOf(cam, V, QBM_P.wave);
  ctx.setTransform(f.sc, 0, 0, f.sc, f.gx, f.gy);
  const tip = qbmWaveBody(ctx, W, S, k, -2700, -40);
  qbmWaveFoam(ctx, W, S, tip, k);
  W.tip = tip;
}

// a explosão branca do lábio batendo nos tetrápodes (na frente deles) e a névoa que sobe
function qbmDrawCrash(ctx, cam, V, W, k) {
  const S = qbmWaveShape(W), B = qbmBigShape(W);
  ctx.lineCap = 'round';
  if (S && S.since >= QBM_IMPACT - 2 && W.tip) {
    const f = Biombo.frameOf(cam, V, QBM_P.wave);
    ctx.setTransform(f.sc, 0, 0, f.sc, f.gx, f.gy);
    qbmBurst(ctx, W.tip[0], -70, clamp((S.since - QBM_IMPACT + 2) / 70, 0, 1), W.ruled ? 1 : 0.6, k);
  }
  if (B && B.c > 0) {
    const f = Biombo.frameOf(cam, V, QBM_P.big);
    ctx.setTransform(f.sc, 0, 0, f.sc, f.gx, f.gy);
    for (let i = 0; i < 4; i++) qbmBurst(ctx, B.xc - 420 + i * 300, -90, B.f, 1.3, k, i);
  }
}

// estouro: jatos brancos subindo, couve-flor de espuma em dois tons e o véu de névoa
function qbmBurst(ctx, x, y, f, size, k, seed = 0) {
  const a = 1 - f, foam = qbmLerpC(QBM_FOAM, qbmCol('salt', k), 0.4), shade = qbmLerpC(foam, qbmCol('wBody', k), 0.4);
  if (a <= 0.01) return;
  const rise = Math.sqrt(f);
  if (seed % 2 === 0) Biombo.glow(ctx, x, y - 160 * size * rise, 300 * Math.min(size, 1.1) * (0.6 + f), [240, 248, 255], 0.5 * a);   // na onda do KO, um halo a cada dois estouros
  // jatos: dois caminhos (grossos e finos)
  ctx.strokeStyle = qbmRgb(foam, (0.85 * a).toFixed(3));
  for (let thick = 0; thick < 2; thick++) {
    ctx.lineWidth = (thick ? 10 : 6.5) * size * (1 - 0.6 * f);
    ctx.beginPath();
    for (let i = 0; i < 9; i++) {
      const h = qbmFrac(Math.sin((i + seed * 7) * 61.3) * 9817.1);
      if ((h < 0.5 ? 1 : 0) !== thick) continue;
      const ang = -Math.PI / 2 + (h - 0.5) * 1.4, len = (120 + 260 * h) * size * rise;
      ctx.moveTo(x + (h - 0.5) * 60 * size, y); ctx.quadraticCurveTo(x + Math.cos(ang) * len * 0.5, y + Math.sin(ang) * len * 0.6, x + Math.cos(ang) * len, y + Math.sin(ang) * len + f * f * 120 * size);
    }
    ctx.stroke();
  }
  // couve-flor de espuma: a sombra num caminho e a luz noutro (27 bolas em duas chamadas)
  for (let lit = 0; lit < 2; lit++) {
    ctx.fillStyle = lit ? qbmRgb(foam, (0.95 * a).toFixed(3)) : qbmRgb(shade, (0.75 * a).toFixed(3));
    ctx.beginPath();
    for (let i = 0; i < 9; i++) {
      const h = qbmFrac(Math.sin((i + seed * 13) * 91.7) * 43758.5), ang = -Math.PI / 2 + (h - 0.5) * 1.8;
      const R = (16 + 46 * rise * (0.5 + h)) * size, d = (20 + 170 * rise * (0.6 + h)) * size;
      const px = x + Math.cos(ang) * d * 0.8, py = y + Math.sin(ang) * d + f * f * 60 * size;
      for (let j = 0; j < 3; j++) {
        const ox = (j - 1) * R * 0.55, oy = j === 1 ? -R * 0.35 : 0, r = R * (j === 1 ? 0.75 : 0.6);
        const cx = lit ? px + ox - r * 0.05 : px + ox + r * 0.12, cy = lit ? py + oy - r * 0.08 : py + oy + r * 0.18, rr = lit ? r * 0.88 : r;
        ctx.moveTo(cx + rr, cy); ctx.arc(cx, cy, rr, 0, TAU);
      }
    }
    ctx.fill();
  }
}

// a onda do KO: uma parede larga, mais alta que o farol, atrás de tudo
function qbmDrawBigWave(ctx, cam, V, W, k) {
  const S = qbmBigShape(W);
  if (!S) return;
  const f = Biombo.frameOf(cam, V, QBM_P.big);
  ctx.setTransform(f.sc, 0, 0, f.sc, f.gx, f.gy);
  const tip = qbmWaveBody(ctx, W, S, k, -3000, -20);
  qbmWaveFoam(ctx, W, S, tip, k);
}

// respingos, névoa, lascas e reboco de uma camada (p) no transform dela
function qbmDrawParts(ctx, cam, V, W, k, p) {
  const f = p === 1 ? null : Biombo.frameOf(cam, V, p);
  if (f) ctx.setTransform(f.sc, 0, 0, f.sc, f.gx, f.gy);
  const foam = qbmLerpC(QBM_FOAM, qbmCol('salt', k), 0.4), stone = qbmCol('stoneDk', k), plaster = qbmLerpC(qbmCol('white', k), qbmCol('rust', k), 0.25);
  // gotas: em quatro tons pela vida e duas espessuras, um caminho por grupo (até 120 gotas em 8 traços)
  ctx.lineCap = 'round';
  for (let b = 0; b < 8; b++) {
    const tone = b >> 1, thick = b & 1;
    let any = false;
    for (const q of W.parts) {
      if (q.p !== p || q.kind !== 0) continue;
      const life = 1 - q.age / q.life;
      if (Math.min(3, Math.floor(life * 4)) !== tone || (q.s > 4 ? 1 : 0) !== thick) continue;
      if (!any) { any = true; ctx.beginPath(); }
      ctx.moveTo(q.x, q.y); ctx.lineTo(q.x - q.vx * 0.02, q.y - q.vy * 0.02);
    }
    if (!any) continue;
    ctx.strokeStyle = qbmRgb(foam, (0.85 * (tone + 0.5) / 4).toFixed(3)); ctx.lineWidth = thick ? 5 : 3;
    ctx.stroke();
  }
  for (const q of W.parts) {
    if (q.p !== p || q.kind === 0) continue;
    const life = 1 - q.age / q.life;
    if (q.kind === 1) { Biombo.glow(ctx, q.x, q.y, q.s, [236, 244, 255], 0.3 * life); continue; }
    ctx.save(); ctx.translate(q.x, q.y - q.s * 0.5); ctx.rotate(q.rot);
    ctx.fillStyle = qbmRgb(q.kind === 2 ? stone : plaster); ctx.strokeStyle = qbmRgb(qbmCol('ink', k), 0.7); ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(-q.s, -q.s * 0.4); ctx.lineTo(q.s * 0.3, -q.s * 0.7); ctx.lineTo(q.s, q.s * 0.3); ctx.lineTo(-q.s * 0.4, q.s * 0.6); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
}

// ---------- chão da luta (antes dos lutadores) ----------
function qbmDrawFloor(ctx, cam, V, time, k) {
  const W = QuebramarWorld;
  qbmDrawFloorSheet(ctx, cam, k);
  qbmDrawLampPools(ctx, k);
  qbmDrawPuddles(ctx, W, k);
  // com o lençol no chão o reflexo da pedra molhada (film) sai: a água do lençol desenha o reflexo dela, e os dois
  // juntos eram o mesmo esqueleto traçado duas vezes. Quando o lençol escoa, o reflexo volta em 0,6 s
  if (W.agua) {
    if (qbmSheetWet(W)) W.dryT = W.t;
    W.agua.film = QBM_FILM * clamp((W.t - W.dryT) / 0.6, 0, 1);
    W.agua.drawBack(ctx, cam, V, time);
  }
  W.drawnFront = qbmDrawSheet(ctx, W, k);
  if (W.ruled && qbmThreat(W) > 0) qbmDrawEbb(ctx, W, k, (V.x - Biombo.frameOf(cam, V, 1).gx) / Biombo.frameOf(cam, V, 1).sc);
  if (W.ruled) qbmDrawCascade(ctx, W, k);
  qbmDrawSpill(ctx, W, k);
  qbmDrawBigCover(ctx, W, k);
  qbmDrawVeils(ctx, W, k);
  qbmDrawParts(ctx, cam, V, W, k, 1);
}

function qbmDrawLampPools(ctx, k) {
  const a = clamp(1 - k / 0.45, 0, 1), q = 0.45 + 0.55 * QBM_P.parapet;
  if (a <= 0.01) return;
  for (const L of QBM_LAMPS) {
    ctx.save(); ctx.translate((L.x + 34) * q, 18); ctx.scale(1, 0.2);
    Biombo.glow(ctx, 0, 0, 420, [255, 196, 128], 0.42 * a, 'screen');
    ctx.restore();
  }
}

const qbmSheetWet = W => { for (let i = 0; i < W.sheet.length; i++) if (W.sheet[i] > 0.03) return true; return false; };

// poças: céu refletido, encolhem quando a água recua e tremem com as batidas. Todas num caminho por tom (as bordas
// molhadas, o céu claro, a metade de cima mais escura) e as ondinhas num caminho por poça: 9 traços em vez de 25
function qbmDrawPuddles(ctx, W, k) {
  const sky = qbmLerpC(qbmCol('seaH', k), [255, 255, 255], 0.2), edge = qbmCol('wet', k);
  const shape = QBM_PUDDLES.map(([x, r, y], i) => { const rx = r * clamp(W.pud[i].fill, 0.2, 1.3); return { x, y, r, rx, ry: rx * 0.15 * (1 + y / 200) }; });
  ctx.fillStyle = qbmRgb(edge, 0.7);
  ctx.beginPath();
  for (const p of shape) { const ey = p.r * 0.17 * (1 + p.y / 200); ctx.moveTo(p.x + p.r * 1.08, p.y); ctx.ellipse(p.x, p.y, p.r * 1.08, ey, 0, 0, TAU); }
  ctx.fill();
  ctx.fillStyle = qbmRgb(sky, 0.95);
  ctx.beginPath();
  for (const p of shape) { ctx.moveTo(p.x + p.rx, p.y); ctx.ellipse(p.x, p.y, p.rx, p.ry, 0, 0, TAU); }
  ctx.fill();
  // o céu refletido escurece para cima (o gradiente de antes, em dois tons)
  ctx.fillStyle = qbmRgb(qbmShade(sky, 0.85), 0.6);
  ctx.beginPath();
  for (const p of shape) { ctx.moveTo(p.x + p.rx * 0.94, p.y - p.ry * 0.38); ctx.ellipse(p.x, p.y - p.ry * 0.38, p.rx * 0.94, p.ry * 0.62, 0, 0, TAU); }
  ctx.fill();
  ctx.lineWidth = 1.2;
  shape.forEach((p, i) => {
    const rip = W.pud[i].rip;
    if (rip <= 0.02) return;
    ctx.strokeStyle = qbmRgb([255, 255, 255], (0.6 * rip).toFixed(3));
    ctx.beginPath();
    for (let j = 0; j < 3; j++) {
      const u = qbmFrac(W.t * 1.6 + j / 3), cx = p.x + (j - 1) * p.rx * 0.3, rx = p.rx * 0.15 + p.rx * 0.7 * u;
      ctx.moveTo(cx + rx, p.y); ctx.ellipse(cx, p.y, rx, p.ry * (0.15 + 0.7 * u), 0, 0, TAU);
    }
    ctx.stroke();
  });
}

// o lençol: renda de espuma onde há água, mais densa onde é fundo, e a borda da frente na posição da regra
function qbmDrawSheet(ctx, W, k) {
  const h = W.sheet, n = QBM_SHEET_N, dx = (QBM_SHEET_X1 - QBM_SHEET_X0) / (n - 1);
  let any = false, hi = 0;
  for (let i = 0; i < n; i++) if (h[i] > 0.03) { any = true; hi = Math.max(hi, h[i]); }
  const fronts = qbmFronts(W);
  if (!any && !fronts.length) return null;
  const foam = qbmLerpC(QBM_FOAM, qbmCol('salt', k), 0.4);
  if (any) qbmDrawLace(ctx, W, h, n, dx, clamp(hi / QBM_SHEET.fill, 0, 1) * 0.6);
  for (const front of fronts) qbmDrawFrontEdge(ctx, W, front, foam, k);
  return fronts.length ? fronts[0] : null;   // a da regra primeiro (os testes comparam com ela)
}

// a renda do lençol: a folha da renda (400 de largura, andando para o porto) recortada em fatias de uma célula, cada
// uma com a altura da água ali. Antes era um recorte (clip) pelo contorno do lençol, refeito a cada quadro: uma máscara
// nova por quadro na GPU. As fatias são cópias da mesma folha com o mesmo alpha (a GPU junta todas numa só)
function qbmDrawLace(ctx, W, h, n, dx, alpha) {
  const box = [0, 0, 400, 240], o = { alpha };
  const e = Biombo.hasDom ? Biombo.want('qbm:renda', box, 1, qbmPaintLace, o) : null;
  const drift = (W.t * 160) % 400, org = QBM_SHEET_X0 - 400 + drift;
  if (!e || !e.cv) {
    // sem DOM (testes): o desenho direto, recortado pelo contorno
    ctx.save();
    ctx.beginPath(); ctx.moveTo(QBM_SHEET_X0, -4);
    for (let i = 0; i < n; i++) ctx.lineTo(QBM_SHEET_X0 + i * dx, -4);
    for (let i = n - 1; i >= 0; i--) ctx.lineTo(QBM_SHEET_X0 + i * dx, -4 + 240 * clamp(h[i] / 0.3, 0, 1));
    ctx.closePath(); ctx.clip();
    for (let x = org; x < QBM_SHEET_X1; x += 400) Biombo.sprite(ctx, 'qbm:renda', box, 1, qbmPaintLace, x, -4, 1, o);
    ctx.restore();
    return;
  }
  const r = e.res, prev = ctx.globalAlpha;
  ctx.globalAlpha = prev * alpha;
  for (let i = 0; i < n - 1; i++) {
    const hh = 240 * clamp(Math.max(h[i], h[i + 1]) / 0.3, 0, 1);
    if (hh < 2) continue;
    let x = QBM_SHEET_X0 + i * dx;
    const x1 = x + dx;
    while (x < x1 - 0.01) {
      const u = ((x - org) % 400 + 400) % 400, w = Math.min(x1 - x, 400 - u);
      ctx.drawImage(e.cv, u * r, 0, Math.max(1, w * r), hh * r, x, -4, w, hh);
      x += w;
    }
  }
  ctx.globalAlpha = prev;
}

// borda da frente: rolo de espuma atravessando o chão de trás para a frente da tela
function qbmDrawFrontEdge(ctx, W, front, foam, k) {
  const fg = ctx.createLinearGradient(0, -12, 0, 240);
  fg.addColorStop(0, qbmRgb(foam, 0.95)); fg.addColorStop(0.6, qbmRgb(foam, 0.8)); fg.addColorStop(1, qbmRgb(foam, 0.25));
  ctx.fillStyle = fg; ctx.strokeStyle = qbmRgb(qbmCol('wBody', k), 0.45); ctx.lineWidth = 2;
  ctx.beginPath();
  for (let j = 0; j <= 12; j++) { const y = -10 + j * 20, x = front + j * 4 + Math.sin(j * 1.9 + W.t * 22) * 6; if (j) ctx.lineTo(x + 10, y); else ctx.moveTo(x + 10, y); }
  for (let j = 12; j >= 0; j--) { const y = -10 + j * 20, x = front + j * 4 - 34 - j * 3; ctx.lineTo(x, y); }
  ctx.closePath(); ctx.fill(); ctx.stroke();
  // as bolhas do rolo, num caminho só por tom (dois tons: de trás, mais forte; da frente da tela, mais leve)
  for (let half = 0; half < 2; half++) {
    ctx.fillStyle = qbmRgb(foam, half ? 0.62 : 0.86);
    ctx.beginPath();
    for (let j = half * 8; j < half * 8 + 8; j++) {
      const hsh = qbmFrac(Math.sin(j * 51.3 + W.n) * 9631.7), y = -6 + j * 15, x = front + j * 3.2 + hsh * 10, r = (5 + hsh * 6) * (1 + j / 20);
      ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, TAU);
    }
    ctx.fill();
  }
}

function qbmPaintLace(c) {
  const rr = rng(QBM_SEED + 91);
  c.strokeStyle = 'rgba(255,255,255,0.9)'; c.lineCap = 'round';
  for (let i = 0; i < 90; i++) {
    const x = rr() * 400, y = Math.pow(rr(), 1.3) * 240, r = (6 + rr() * 16) * (1 + y / 160);
    c.lineWidth = 1 + y / 80;
    c.beginPath(); c.ellipse(x, y, r, r * 0.3, 0, rr() * TAU, rr() * TAU + 4); c.stroke();
  }
  c.fillStyle = 'rgba(255,255,255,0.7)';
  for (let i = 0; i < 140; i++) { const y = rr() * 240; c.beginPath(); c.arc(rr() * 400, y, 1 + y / 90, 0, TAU); c.fill(); }
}

// o perigo que o aviso mostra: sobe nos dois segundos do aviso e fica cheio enquanto a frente cruza o chão (do lado do
// porto a frente só entra na tela uns 30 quadros depois da quebra: o aviso não pode sumir nesse meio)
const qbmThreat = W => (W.front !== null ? 1 : qbmRise(W));

// o aviso no chão (só com a regra), igual em qualquer ponto do paredão (a parede d'água fica à esquerda e sai da tela
// quando a luta está do lado do porto): o chão inteiro escurece de molhado e a água corre de volta para o mar em
// riscos largos, escuros por baixo e brancos por cima. Chega ao máximo meio segundo depois do aviso (1,5 s antes da
// onda) e fica até ela quebrar; perto dos tetrápodes a espuma chia
// viewL = borda esquerda da tela no plano da luta: os riscos (o aviso de que a onda vem) somem enquanto a frente entra
// na tela, porque daí em diante quem avisa é a própria frente; a pedra escura de molhada fica até ela passar
function qbmDrawEbb(ctx, W, k, viewL = -1e9) {
  const r = qbmThreat(W), wa = r < 0.25 ? r / 0.25 : 1, deep = qbmShade(qbmCol('wBody', k), 0.8);
  const foam = qbmLerpC(QBM_FOAM, qbmCol('salt', k), 0.4);
  W.warnDrawn++;
  // com a frente cruzando, o aviso fica só à frente dela (atrás já é o lençol)
  const cut = W.front !== null ? W.front + 20 : -1400;
  ctx.save(); ctx.beginPath(); ctx.rect(cut, -40, 1420 - cut, 300); ctx.clip();
  // a pedra molhando: faixa escura do pé da mureta até a borda, mais forte atrás (onde a água escorre). O gradiente
  // fica numa folha de 2 px por degrau de k (esticar a cópia custa menos que rasterizar o gradiente translúcido)
  const q = Math.round(k * 16) / 16, wq = qbmCol('seaN', q);
  ctx.save(); ctx.translate(-1360, -6); ctx.scale(1360, 109);
  Biombo.sprite(ctx, `qbm:molhaChao:${q}`, [0, 0, 2, 2], 1, c => {
    const g = c.createLinearGradient(0, 0, 0, 2);
    g.addColorStop(0, qbmRgb(wq, 0.34)); g.addColorStop(0.5, qbmRgb(wq, 0.22)); g.addColorStop(1, qbmRgb(wq, 0.1));
    c.fillStyle = g; c.fillRect(0, 0, 2, 2);
  }, 0, 0, 1, { fixed: 64, alpha: wa });
  ctx.restore();
  // riscos d'água correndo para o mar: três fileiras (fundo, meio, perto), dois traços por fileira
  const sa = wa * (W.front === null ? 1 : clamp((viewL - W.front) / 240, 0, 1));
  ctx.lineCap = 'round';
  for (let row = 0; row < 3 && sa > 0.01; row++) {
    for (let pass = 0; pass < 2; pass++) {
      ctx.strokeStyle = pass ? qbmRgb(foam, 0.95 * sa) : qbmRgb(deep, 0.75 * sa);
      ctx.lineWidth = pass ? 2.5 + row * 1.5 : 7 + row * 4;
      ctx.beginPath();
      for (let i = row; i < 42; i += 3) {
        const h1 = qbmFrac(Math.sin(i * 12.9898) * 43758.5), h2 = qbmFrac(Math.sin(i * 78.233) * 12345.6);
        const x = ((h1 * 2700 - W.t * 900 * (0.7 + h2)) % 2700 + 2700) % 2700 - 1350, y = 6 + row * 62 + h2 * 40, len = (110 + 160 * h1) * (1 + row * 0.35);
        if (pass) { ctx.moveTo(x - 8, y - 3 - row); ctx.lineTo(x + len * 0.45, y - 3 - row); }
        else { ctx.moveTo(x, y); ctx.quadraticCurveTo(x + len * 0.5, y + 3, x + len, y); }
      }
      ctx.stroke();
    }
  }
  ctx.restore();
  if (W.front !== null) return;
  const face = -(typeof WALL_FACE !== 'undefined' ? WALL_FACE : 986);
  ctx.fillStyle = qbmRgb(foam, 0.85 * wa);
  ctx.beginPath();
  for (let j = 0; j < 12; j++) { const u = qbmFrac(W.t * 2 + j * 0.37), x = face + 20 + j * 9, y = 8 + j * 16, rad = 6 + 10 * u * r; ctx.moveTo(x + rad, y); ctx.arc(x, y, rad, 0, TAU); }
  ctx.fill();
}

// a água jogada por cima do bloco de tetrápodes quando a onda quebra: a cortina (gradiente translúcido, que custava
// caro pintado num caminho novo a cada quadro) é uma folha pintada uma vez por degrau de k, esticada para a altura e o
// pé do momento
function qbmPaintCascade(c, foam) {
  const g = c.createLinearGradient(0, 0, 0, 300);
  g.addColorStop(0, qbmRgb(foam, 0)); g.addColorStop(0.3, qbmRgb(foam, 0.85)); g.addColorStop(1, qbmRgb(foam, 0.6));
  c.fillStyle = g;
  c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(160, 300 * 40 / 560, 265, 300); c.lineTo(60, 300); c.closePath(); c.fill();
}
function qbmDrawCascade(ctx, W, k) {
  const s = W.waveT - QBM_IMPACT + 4;
  if (!(s >= 0 && s < 50)) return;
  const face = -(typeof WALL_FACE !== 'undefined' ? WALL_FACE : 986), a = 1 - s / 50, top = -560 + s * 4;
  const q = Math.round(k * 16) / 16, foam = qbmLerpC(QBM_FOAM, qbmCol('salt', q), 0.4);
  // o pé anda de 70 a 220 enquanto a água escorre: a folha (o alto em face − 120, o pé em 145) é esticada em x pela
  // mesma conta
  const sx = (190 + 3 * s) / 265;
  ctx.save(); ctx.translate(face - 120, top); ctx.scale(sx, -top / 300);
  Biombo.sprite(ctx, `qbm:cascata:${q}`, [-10, 0, 290, 300], 1, c => qbmPaintCascade(c, foam), 0, 0, 1, { fixed: 0.6, alpha: a });
  ctx.restore();
}

// a água que escorre pela borda da frente do paredão, onde o lençol ainda está fundo
function qbmDrawSpill(ctx, W, k) {
  const h = W.sheet, dx = (QBM_SHEET_X1 - QBM_SHEET_X0) / (QBM_SHEET_N - 1), foam = qbmLerpC(QBM_FOAM, qbmCol('salt', k), 0.4);
  ctx.lineCap = 'round';
  for (let i = 2; i < QBM_SHEET_N; i += 5) {
    if (h[i] < 0.06) continue;
    const x = QBM_SHEET_X0 + i * dx, a = clamp(h[i] / 0.4, 0, 1);
    ctx.strokeStyle = qbmRgb(foam, 0.7 * a); ctx.lineWidth = 4 + 8 * a;
    ctx.beginPath(); ctx.moveTo(x, 210); ctx.quadraticCurveTo(x + 8, 230, x + 4, 300); ctx.stroke();
  }
}

// o véu branco atrás de quem levou a onda
function qbmDrawVeils(ctx, W, k) {
  const foam = qbmLerpC(QBM_FOAM, qbmCol('salt', k), 0.4);
  for (const v of W.veils) {
    const u = v.age / 0.9, a = (1 - u) * (v.block ? 0.5 : 0.8);
    ctx.fillStyle = qbmRgb(foam, a.toFixed(3));
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const h = qbmFrac(Math.sin(i * 33.1 + v.x) * 4321.7), x = v.x - 30 + i * 14 + u * 60, y = -40 - i * 26 - u * 70 * (0.5 + h), r = 16 + 26 * u + h * 10;
      ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, TAU);
    }
    ctx.fill();
  }
}

// ---------- primeiro plano (por cima da luta, nunca acima do peito): só água e névoa ----------
function qbmDrawFront(ctx, cam, V, time, env, k) {
  const W = QuebramarWorld;
  if (W.agua) W.agua.drawFront(ctx, cam, V, time, env && env.alpha);
  qbmDrawEdgeSpray(ctx, W, k);
  if (typeof Molhado !== 'undefined') Molhado.draw(ctx);
  const f1 = cam && V ? Biombo.frameOf(cam, V, 1) : null;
  qbmDrawLowMist(ctx, W, k, f1 ? [(V.x - f1.gx) / f1.sc, (V.x + V.w - f1.gx) / f1.sc] : undefined);
}

// a crista baixa da borda do lençol, na frente dos pés (abaixo do joelho)
function qbmDrawEdgeSpray(ctx, W, k) {
  const fronts = qbmFronts(W);
  if (!fronts.length) return;
  const foam = qbmLerpC(QBM_FOAM, qbmCol('salt', k), 0.4);
  ctx.fillStyle = qbmRgb(foam, 0.9);
  ctx.beginPath();
  for (const front of fronts) {
    for (let j = 0; j < 9; j++) {
      const h = qbmFrac(Math.sin(j * 17.7 + W.t * 3) * 999.1), x = front - j * 7, y = -8 - h * 26, r = 4 + h * 5;
      ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, TAU);
    }
  }
  ctx.fill();
}

// névoa rasteira, sempre perto do chão: quatro manchas numa faixa de 2800 pintada uma vez no Biombo, que anda devagar
// e dá a volta (duas cópias em vez de quatro brilhos)
function qbmPaintLowMist(c) {
  for (let i = 0; i < 4; i++) {
    c.save(); c.translate(350 + i * 700, 0); c.scale(1, 0.18);
    const g = c.createRadialGradient(0, 0, 0, 0, 0, 380);
    g.addColorStop(0, 'rgba(236,242,252,1)'); g.addColorStop(0.35, 'rgba(236,242,252,0.42)'); g.addColorStop(1, 'rgba(236,242,252,0)');
    c.fillStyle = g; c.fillRect(-380, -380, 760, 760);
    c.restore();
  }
}
// (view = [esquerda, direita] da tela no plano da luta: a cópia que está toda fora dela não é colada)
function qbmDrawLowMist(ctx, W, k, view = [-1e9, 1e9]) {
  const a = 0.1 + 0.08 * (1 - k), x = -1400 + ((W.t * 22) % 2800);
  for (const dx of [-2800, 0]) {
    if (x + dx > view[1] + 200 || x + dx + 2800 < view[0] - 200) continue;
    Biombo.sprite(ctx, 'qbm:nevoaBaixa', [0, -70, 2800, 140], 1, qbmPaintLowMist, x + dx, -24, 1, { alpha: a, fixed: 0.3 });
  }
}

// a onda do KO por cima do farol (no plano da luta, depois das paredes e antes dos lutadores): a água passa por cima da
// torre, desce como uma cortina pela base do farol até o chão e escorre; por cima, o estouro e a névoa
function qbmDrawBigCover(ctx, W, k) {
  const B = W.big;
  if (!B || B.t < QBM_BIG_RISE - 0.1) return;
  const u = B.t - QBM_BIG_RISE + 0.1, x0 = typeof WALL_FACE !== 'undefined' ? WALL_FACE : 986;
  const drop = clamp(u / 0.5, 0, 1), a = 1 - clamp((u - 0.9) / 1.4, 0, 1);
  if (a <= 0.01) return;
  const foam = qbmLerpC(QBM_FOAM, qbmCol('salt', k), 0.4), body = qbmCol('wBody', k), lit = qbmCol('wLit', k);
  const top = -1100, bot = lerp(top, 30, drop * drop * (3 - 2 * drop)), left = x0 - 60 - 40 * drop;
  // a cortina: verde por dentro, branca na borda e nos riscos que descem
  const g = ctx.createLinearGradient(0, top, 0, Math.max(bot, top + 1));
  g.addColorStop(0, qbmRgb(qbmLerpC(body, lit, 0.4), 0.92 * a)); g.addColorStop(0.75, qbmRgb(qbmLerpC(lit, foam, 0.5), 0.9 * a)); g.addColorStop(1, qbmRgb(foam, 0.95 * a));
  ctx.fillStyle = g; ctx.strokeStyle = qbmRgb(qbmCol('ink', k), 0.45 * a); ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(x0 + 900, top);
  for (let j = 0; j <= 10; j++) { const y = lerp(top, bot, j / 10), x = left + Math.sin(j * 1.7 + W.t * 9) * 14 - j * 3; ctx.lineTo(x, y); }
  ctx.lineTo(x0 + 900, bot); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = qbmRgb(foam, 0.7 * a); ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath();
  for (let i = 0; i < 9; i++) {
    const h = qbmFrac(Math.sin(i * 23.7) * 5432.1), x = left + 30 + i * 34 + h * 12, y = top + qbmFrac(h + W.t * 1.4) * (bot - top);
    ctx.moveTo(x, Math.min(y, bot)); ctx.lineTo(x - 2, Math.min(y + 80 + h * 90, bot));
  }
  ctx.stroke();
  // onde a cortina bate no chão: o rolo de espuma e o estouro (baixo, atrás dos lutadores)
  if (drop > 0.6) {
    const s = clamp((u - 0.3) / 1.2, 0, 1);
    ctx.fillStyle = qbmRgb(foam, (0.92 * a).toFixed(3));
    ctx.beginPath();
    for (let j = 0; j < 10; j++) {
      const h = qbmFrac(Math.sin(j * 31.3) * 777.7), x = left + 20 - j * (14 + 40 * s) , y = -10 - h * 40 * (1 - s), r = 14 + h * 16 + 20 * s;
      ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, TAU);
    }
    ctx.fill();
    Biombo.glow(ctx, left, -120, 320, [240, 246, 255], 0.5 * a * (1 - s));
  }
  // a névoa que fica por cima da torre
  for (let i = 0; i < 2; i++) Biombo.glow(ctx, x0 + 100 + i * 220, -540 + i * 60 - 120 * drop, 300, [240, 246, 255], 0.45 * a);
}

// ---------- sons ----------
Object.assign(SFX, {
  // a água recua: ronco grave que afunda e o cascalho sendo puxado
  qbmEbb(X, t, g) {
    aNoise(X, t, 1.6, { type: 'lowpass', f: 900, f1: 180, ft: 1.5, q: 0.8, a: 0.25, hold: 0.4, peak: 0.3 * g, d: 1, brown: true }, X.sfx);
    aTone(X, t, { f: 58, f1: 38, ft: 1.4, a: 0.3, hold: 0.5, d: 0.9, peak: 0.26 * g, lp: 200 }, X.sfx);
    for (let i = 0; i < 9; i++) aNoise(X, t + 0.2 + i * 0.11, 0.04, { type: 'bandpass', f: 2600 - i * 140, q: 2, a: 0.001, peak: 0.05 * g, d: 0.03, pan: -0.5 }, X.sfx);
  },
  // a parede d'água subindo
  qbmRise(X, t, g) {
    aNoise(X, t, 1.1, { type: 'lowpass', f: 220, f1: 1200, ft: 1, q: 0.9, a: 0.8, hold: 0.1, peak: 0.34 * g, d: 0.3, brown: true, pan: -0.4 }, X.sfx);
    aTone(X, t, { f: 36, f1: 64, ft: 1, a: 0.7, hold: 0.2, d: 0.3, peak: 0.24 * g, lp: 180 }, X.sfx);
  },
  // o lábio batendo: estouro largo, baque e chiado longo
  qbmBreak(X, t, g) {
    aNoise(X, t, 0.5, { type: 'lowpass', f: 4200, f1: 700, ft: 0.4, q: 0.6, a: 0.004, peak: 0.6 * g, d: 0.45 }, X.sfx);
    aTone(X, t, { f: 70, f1: 30, ft: 0.5, d: 0.7, peak: 0.5 * g, a: 0.004, lp: 260 }, X.sfx);
    aNoise(X, t + 0.15, 2, { type: 'bandpass', f: 2400, f1: 900, ft: 1.8, q: 0.6, a: 0.2, hold: 0.3, peak: 0.16 * g, d: 1.4 }, X.sfx);
  },
  // o lençol de espuma passando pelo chão, do mar para a terra
  qbmSheet(X, t, g) {
    [-0.8, -0.3, 0.2, 0.7].forEach((pan, i) => aNoise(X, t + i * 0.18, 0.5, { type: 'bandpass', f: 4200 - i * 300, q: 0.7, a: 0.06, hold: 0.1, peak: 0.13 * g, d: 0.35, pan }, X.sfx));
    aNoise(X, t + 0.6, 1.2, { type: 'highpass', f: 2600, q: 0.7, a: 0.1, peak: 0.06 * g, d: 1.1, pan: 0.8 }, X.sfx);
  },
  // a onda acertando um corpo
  qbmHit(X, t, g) {
    aNoise(X, t, 0.22, { type: 'bandpass', f: 1300, f1: 600, ft: 0.2, q: 0.9, a: 0.002, peak: 0.48 * g, d: 0.2 }, X.sfx);
    aTone(X, t, { f: 110, f1: 52, ft: 0.18, d: 0.22, peak: 0.3 * g, a: 0.002 }, X.sfx);
    aNoise(X, t + 0.05, 0.6, { type: 'highpass', f: 3000, q: 0.7, a: 0.03, peak: 0.1 * g, d: 0.5 }, X.sfx);
  },
  qbmSpray(X, t, g) {
    aNoise(X, t, 0.45, { type: 'bandpass', f: 2600, f1: 1400, ft: 0.4, q: 0.8, a: 0.02, peak: 0.2 * g, d: 0.4, pan: -0.5 }, X.sfx);
    aTone(X, t, { f: 64, f1: 44, ft: 0.3, d: 0.3, peak: 0.12 * g, a: 0.01, lp: 160 }, X.sfx);
  },
  qbmStone(X, t, g) {
    aNoise(X, t, 0.07, { type: 'lowpass', f: 3000, f1: 600, ft: 0.06, q: 0.8, a: 0.001, peak: 0.42 * g, d: 0.06 }, X.sfx);
    aTone(X, t, { f: 130, f1: 60, ft: 0.15, d: 0.2, peak: 0.24 * g, a: 0.002 }, X.sfx);
    for (let i = 1; i < 5; i++) aNoise(X, t + i * 0.09, 0.03, { type: 'bandpass', f: 2200 - i * 220, q: 1.6, a: 0.001, peak: 0.1 * g / i, d: 0.025 }, X.sfx);
  },
  // tetrápode de concreto escorregando: baque surdo e o raspar
  qbmTetra(X, t, g) {
    aTone(X, t, { f: 74, f1: 34, ft: 0.35, d: 0.5, peak: 0.42 * g, a: 0.003, lp: 220 }, X.sfx);
    aNoise(X, t + 0.04, 0.55, { type: 'bandpass', f: 380, f1: 200, ft: 0.5, q: 1.4, a: 0.03, peak: 0.2 * g, d: 0.5, brown: true, pan: -0.6 }, X.sfx);
  },
  // apito de neblina do porto: o "bééé-ô" grave, longo, com a queda no fim
  qbmHorn(X, t, g) {
    for (const det of [-6, 5]) aTone(X, t, { type: 'sawtooth', f: 110, detune: det, a: 0.18, hold: 1.4, d: 0.5, peak: 0.07 * g, lp: 520, pan: 0.45 }, X.sfx);
    aTone(X, t + 1.5, { type: 'sawtooth', f: 98, f1: 82, ft: 0.5, a: 0.04, d: 0.6, peak: 0.07 * g, lp: 420, pan: 0.45 }, X.sfx);
    aTone(X, t, { f: 55, a: 0.2, hold: 1.4, d: 0.6, peak: 0.08 * g, pan: 0.45 }, X.sfx);
  },
  // a onda maior de todas: o ronco que cresce, o estouro e o mar descendo por cima de tudo
  qbmBig(X, t, g) {
    aNoise(X, t, 1.2, { type: 'lowpass', f: 160, f1: 1400, ft: 1.1, q: 0.9, a: 1, hold: 0.1, peak: 0.4 * g, d: 0.2, brown: true }, X.sfx);
    aTone(X, t, { f: 30, f1: 60, ft: 1.1, a: 1, hold: 0.1, d: 0.3, peak: 0.3 * g, lp: 160 }, X.sfx);
    aNoise(X, t + 1.15, 0.8, { type: 'lowpass', f: 5000, f1: 500, ft: 0.7, q: 0.6, a: 0.004, peak: 0.7 * g, d: 0.7 }, X.sfx);
    aTone(X, t + 1.15, { f: 60, f1: 24, ft: 0.9, d: 1.2, peak: 0.55 * g, a: 0.004, lp: 200 }, X.sfx);
    aNoise(X, t + 1.4, 2.4, { type: 'bandpass', f: 2000, f1: 700, ft: 2.2, q: 0.6, a: 0.3, hold: 0.6, peak: 0.18 * g, d: 1.5 }, X.sfx);
  },
});

// ---------- música ----------
// 132 bpm, lá menor. Tambores graves em compasso de 7 (2 + 2 + 3 colcheias = 14 semicolcheias, contadas por cima das
// barras de 16: o tempo forte anda e a onda nunca cai onde se espera), baixo de sintetizador e, com a vida baixa, pratos
const QBM_SEVEN = 14;
const QBM_DRUM = { 0: 1, 4: 0.7, 8: 0.85 }, QBM_GHOST = [2, 6, 11, 12];
const QBM_BASS = [[55, 55, 65.41, 49], [55, 73.42, 65.41, 82.41], [43.65, 43.65, 65.41, 55], [49, 49, 61.74, 73.42]];
const QBM_BASS_AT = [0, 6, 8, 11];

function qbmDrum(X, t, g, f, d) {
  aTone(X, t, { f, f1: f * 0.45, ft: 0.22, d: 0.42, peak: g, a: 0.003, lp: 400 }, d);
  aNoise(X, t, 0.06, { type: 'lowpass', f: 600, q: 0.7, a: 0.001, peak: g * 0.25, d: 0.05, brown: true }, d);
}

function qbmBass(X, t, f, beat, g, d) {
  for (const det of [-7, 6]) aTone(X, t, { type: 'sawtooth', f, detune: det, a: 0.006, hold: beat * 0.35, d: beat * 0.5, peak: g, lp: 380, lq: 4 }, d);
  aTone(X, t, { f: f / 2, a: 0.004, hold: beat * 0.3, d: beat * 0.5, peak: g * 1.4 }, d);
}

function qbmCymbal(X, t, g, d) {
  aNoise(X, t, 1.4, { type: 'highpass', f: 5200, q: 0.7, a: 0.002, peak: g, d: 1.3, pan: 0.3 }, d);
  aNoise(X, t, 0.4, { type: 'bandpass', f: 3200, q: 2, a: 0.002, peak: g * 0.5, d: 0.35, pan: -0.3 }, d);
}

SONGS.quebramar = {
  bpm: 132, root: 55,
  drone: [55, 82.41],
  bass: [], don: [], ka: [], kaHot: [],
  melody: [
    [440, 523.25, 659.25, 587.33],
    [523.25, 493.88, 440, 329.63],
    [349.23, 440, 523.25, 493.88],
    [329.63, 392, 493.88, 440],
  ],
  voice(X, t, i, bar, I, d, music) {
    const S = SONGS.quebramar, beat = 60 / S.bpm, hot = I >= 2, m = (bar * 16 + i) % QBM_SEVEN, cyc = Math.floor((bar * 16 + i) / QBM_SEVEN);
    if (i === 0 && bar % 4 === 0) music.drone(t, beat * 16, S.drone, hot ? 0.09 : 0.06);
    if (QBM_DRUM[m] !== undefined) qbmDrum(X, t, (I ? 0.62 : 0.4) * QBM_DRUM[m], m === 0 ? 62 : m === 4 ? 82 : 72, d);
    else if (I >= 1 && QBM_GHOST.includes(m)) qbmDrum(X, t, 0.14, 120, d);
    if (I === 0) return;
    const at = QBM_BASS_AT.indexOf(m);
    if (at >= 0) qbmBass(X, t, QBM_BASS[cyc % QBM_BASS.length][at], beat, 0.05, d);
    if (hot && m === 0 && cyc % 2 === 0) qbmCymbal(X, t, 0.06, d);
    if (hot && m === 8) qbmCymbal(X, t, 0.025, d);
    // uma frase de quatro notas, solta, uma vez a cada quatro barras (como um chamado do farol)
    if (bar % 4 === 2 && i % 4 === 0) {
      const f = S.melody[(bar >> 2) % S.melody.length][i >> 2];
      aTone(X, t, { type: 'triangle', f, a: 0.01, hold: beat * 0.3, d: beat * 1.2, peak: 0.035, pan: 0.3 }, d);
      aTone(X, t + beat * 0.75, { type: 'triangle', f, a: 0.01, d: beat, peak: 0.012, pan: -0.3 }, d);
    }
  },
};

// ---------- registro ----------
// k do Relógio: na luta o do quadro, sem salto; fora dela (carrossel e testes) o forçado ou a aurora
function qbmK(inFight) {
  if (typeof Alvorada === 'undefined') return 0.5;
  return inFight && typeof G !== 'undefined' && G && G.M ? Alvorada.smooth(G) : Alvorada.k(null);
}

defineStage({
  id: 'quebramar', name: 'Quebra-Mar', glyph: '浪',
  sky: [[30, 44, 86], [246, 226, 206]],
  ink: [200, 194, 182],  // o Kairos escurece esta cor nas lascas: granito claro, mais claro que as silhuetas
  weather: null, wind: 0, wallEdge: false, ownSky: true,
  rule: 'pvvBreak',

  art(ctx, cam, V) {
    // fora da luta (carrossel de cenários) ninguém anda com o mundo: a própria arte dá o passo e mostra o paredão
    const inFight = typeof G !== 'undefined' && G && G.cam === cam;
    if (!inFight) qbmWorldStep(DT, null);
    const k = qbmK(inFight);
    qbmDrawBack(ctx, cam, V, QuebramarWorld, k, inFight);
    if (!inFight) parallaxLayer(ctx, cam, V, 1, () => qbmDrawFloor(ctx, cam, V, QuebramarWorld.t, k));
  },
  wall(ctx, s, x0) { qbmDrawWall(ctx, s, x0, qbmK(true)); },
  floor(ctx, time, cam, V) { qbmDrawFloor(ctx, cam, V, time, qbmK(true)); },
  front(ctx, time, cam, V, env) { qbmDrawFront(ctx, cam, V, time, env, qbmK(true)); },
  step(dt, G) { qbmWorldStep(dt, G); },
  onEvent(e, G) { qbmWorldEvent(e, G); },
  reset() { qbmWorldReset(); },
});
