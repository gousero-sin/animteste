// Telhados da Cidade Proibida (瓦): luta de wuxia em cima da cumeeira de um salão imperial ao entardecer, no Bastidor.
// O sol desce a cada round (relógio do Alvorada), o gongo do pórtico toca quando alguém apanha perto dele, a bandeira
// imperial bate ao vento e as telhas soltas escorregam pela água do telhado. Folhas em telhados-art.js, física da vista
// em telhados-vivo.js, props em telhados-props.js, catálogo e zonas em src/palco/telhados.js. Só apresentação.
// Ficha: docs/cenarios-update/fichas/telhados.md.
'use strict';

// sem `layers`: o céu do crepúsculo, o sol e as nuvens vêm ANTES da primeira folha, e a lista do Bastidor cola as
// folhas antes de `art`. Então `art` cola todas, na ordem, entre as partes vivas.
const TEL_SHEETS = {
  serra: { p: 0.05, box: [-2700, -760, 5400, 800], paint: telPaintHills, o: { soft: 1, haze: [238, 170, 150, 0.18] } },
  cidade: { p: 0.12, box: [-2600, -560, 5200, 600], paint: telPaintCity, o: { soft: 0.7 } },
  patios: { p: 0.24, box: [-2500, -560, 5000, 600], paint: telPaintCourts, o: { soft: 0.4, haze: [250, 196, 150, 0.1] } },
  salao: { p: 0.45, box: [-1800, -880, 1500, 920], paint: telPaintHall, o: { soft: 0.1 } },
  pavilhao: { p: 0.45, box: [850, -600, 600, 640], paint: telPaintPavilion, o: { soft: 0.1 } },
  telhado: { p: 1, box: [-1270, -12, 2540, 452], paint: telPaintRoofTop, o: {} },
};
const TEL_SUN = { x: 260, y0: -560, y1: -330, r: 64 };       // p = 0; y1 já meio escondido atrás da serra
const TEL_CLOUDS = [
  { x: -1400, y: -880, k: 1.3, v: 6 }, { x: -200, y: -760, k: 0.9, v: 9 }, { x: 900, y: -940, k: 1.6, v: 4 },
  { x: 1900, y: -700, k: 0.8, v: 11 }, { x: 400, y: -620, k: 0.7, v: 14 },
];
const TEL_CLOUD_SPAN = 2800;
// lanternas sob o beiral do salão vizinho (unidades da camada p 0.45): acendem com o entardecer
const TEL_HALL_LAMPS = [-1430, -1270, -1110, -950, -790, -650].map(x => [x, -352]);
const TEL_DUSK_MUL = [[0, [92, 76, 150]], [0.45, [206, 128, 146]], [0.75, [190, 120, 130]], [1, [150, 110, 136]]];

function telSheet(ctx, cam, V, name) {
  const S = TEL_SHEETS[name];
  Biombo.layer(ctx, cam, V, S.p, `telhados:${name}`, S.box, S.paint, S.o);
}

function telFrame(ctx, cam, V, p) {
  const f = Biombo.frameOf(cam, V, p);
  ctx.setTransform(f.sc, 0, 0, f.sc, f.gx, f.gy);
  return f;
}

// ---------- céu: sol, nuvens e andorinhas ----------
function telDrawSun(ctx, cam, V, k) {
  telFrame(ctx, cam, V, 0);
  const S = TEL_SUN, y = lerp(S.y0, S.y1, k), fl = Tel.flare;
  Biombo.glow(ctx, S.x, y, 520 + fl * 600, [255, 170, 96], 0.55 + fl * 0.4, 'lighter');
  Biombo.glow(ctx, S.x, y, 180 + fl * 200, [255, 226, 170], 0.7, 'lighter');
  const g = ctx.createRadialGradient(S.x - 12, y - 12, 4, S.x, y, S.r);
  g.addColorStop(0, 'rgb(255,250,226)'); g.addColorStop(0.7, 'rgb(255,226,160)'); g.addColorStop(1, `rgb(255,${(200 - k * 60) | 0},${(120 - k * 50) | 0})`);
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(S.x, y, S.r, 0, TAU); ctx.fill();
  // fiapos de nuvem atravessando o disco
  ctx.fillStyle = 'rgba(214,120,110,0.45)';
  ctx.fillRect(S.x - 110, y + 14, 220, 5); ctx.fillRect(S.x - 70, y + 30, 160, 4);
}

function telPaintCloud(c, seed) {
  const rr = rng(seed);
  for (let i = 0; i < 7; i++) {
    const x = -300 + i * 95 + rr() * 40, w = 120 + rr() * 140, h = 18 + rr() * 22, y = (rr() - 0.5) * 24;
    const g = c.createLinearGradient(0, y - h, 0, y + h);
    g.addColorStop(0, 'rgba(186,120,160,0.75)'); g.addColorStop(0.6, 'rgba(250,180,140,0.85)'); g.addColorStop(1, 'rgba(255,226,160,0.95)');
    c.fillStyle = g;
    c.beginPath(); c.ellipse(x, y, w, h, 0, 0, TAU); c.fill();
  }
}

function telDrawClouds(ctx, cam, V, time) {
  const f = telFrame(ctx, cam, V, 0.02);
  TEL_CLOUDS.forEach((C, i) => {
    const x = ((C.x + time * C.v + TEL_CLOUD_SPAN) % (TEL_CLOUD_SPAN * 2)) - TEL_CLOUD_SPAN;
    Biombo.sprite(ctx, `telhados:nuvem${i % 3}`, [-460, -70, 920, 140], f.sc, c => telPaintCloud(c, 300 + (i % 3)), x, C.y, C.k, { soft: 0.6 });
  });
}

function telDrawBirds(ctx, cam, V) {
  telFrame(ctx, cam, V, TEL_BIRD_P);
  ctx.strokeStyle = 'rgba(58,32,40,0.9)'; ctx.lineWidth = 3.2; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath();
  for (const b of Tel.birds) {
    const up = Math.sin(b.flap) * 9, s = 1 + (b.i % 3) * 0.2;
    ctx.moveTo(b.x - 16 * s, b.y - up * s);
    ctx.quadraticCurveTo(b.x - 7 * s, b.y - 6 * s - up * 0.4, b.x, b.y);
    ctx.quadraticCurveTo(b.x + 7 * s, b.y - 6 * s - up * 0.4, b.x + 16 * s, b.y - up * s);
    ctx.moveTo(b.x, b.y); ctx.lineTo(b.x - 4 * s, b.y + 7 * s); ctx.moveTo(b.x, b.y); ctx.lineTo(b.x + 4 * s, b.y + 7 * s);
  }
  ctx.stroke();
}

function telhadosArt(ctx, cam, V, time) {
  Tel.ready();
  const k = Tel.dusk(cam);
  telDrawSun(ctx, cam, V, k);
  telDrawClouds(ctx, cam, V, time);
  telSheet(ctx, cam, V, 'serra');
  telSheet(ctx, cam, V, 'cidade');
  telSheet(ctx, cam, V, 'patios');
  telDrawBirds(ctx, cam, V);
  telSheet(ctx, cam, V, 'salao');
  telSheet(ctx, cam, V, 'pavilhao');
  telSheet(ctx, cam, V, 'telhado');
}

// ---------- plano da luta: chiwen, gongo, mastro, lascas ----------
function telDrawChiwens(ctx, cam) {
  const W = typeof WALL_FACE !== 'undefined' ? WALL_FACE : 986;
  for (const s of [-1, 1]) {
    ctx.save();
    ctx.translate(s * (W + 24), 0); ctx.scale(-s * 1.15, 1.15);
    Biombo.sprite(ctx, 'telhados:chiwen', [-96, -196, 160, 212], cam.s * 1.15, telPaintChiwen);
    ctx.restore();
  }
}

function telDrawGong(ctx, time) {
  const G = TEL_GONG, g = Tel.gong, [pl, pr] = G.posts;
  // pórtico de madeira laqueada sobre dois blocos de pedra
  for (const x of [pl, pr]) {
    ctx.fillStyle = '#8c8070'; ctx.fillRect(x - 22, -26, 44, 26); telStroke(ctx, 2.4); ctx.strokeRect(x - 22, -26, 44, 26);
    ctx.fillStyle = '#a8322a'; ctx.fillRect(x - 10, G.beam, 20, -G.beam - 26); telStroke(ctx, 2.6); ctx.strokeRect(x - 10, G.beam, 20, -G.beam - 26);
  }
  ctx.fillStyle = '#7a2a22'; ctx.fillRect(pl - 40, G.beam - 18, pr - pl + 80, 22);
  telStroke(ctx, 2.8); ctx.strokeRect(pl - 40, G.beam - 18, pr - pl + 80, 22);
  ctx.fillStyle = '#d8a83c'; ctx.fillRect(pl - 30, G.beam - 12, pr - pl + 60, 4);
  // pontas do travessão em cabeça de dragão estilizada
  for (const s of [-1, 1]) {
    const x = s < 0 ? pl - 40 : pr + 40;
    ctx.fillStyle = '#d8a83c';
    ctx.beginPath(); ctx.moveTo(x, G.beam - 18); ctx.quadraticCurveTo(x + s * 30, G.beam - 34, x + s * 26, G.beam - 6); ctx.lineTo(x, G.beam + 4); ctx.closePath(); ctx.fill();
    telStroke(ctx, 2.2); ctx.stroke();
  }
  // o disco balança nas cordas e treme com o toque
  const ring = g.ring, shake = ring * 3 * Math.sin(time * 70), ax = G.x, ay = G.beam + 4;
  const cx = ax + Math.sin(g.th) * TEL_GONG_LEN + shake, cy = ay + Math.cos(g.th) * TEL_GONG_LEN;
  telStroke(ctx, 2.2, '#3a2418');
  ctx.beginPath(); ctx.moveTo(ax - 34, ay); ctx.lineTo(cx - 30, cy - G.r * 0.86); ctx.moveTo(ax + 34, ay); ctx.lineTo(cx + 30, cy - G.r * 0.86); ctx.stroke();
  if (ring > 0.02) Biombo.glow(ctx, cx, cy, G.r * (2.4 + ring), [255, 196, 96], 0.35 * ring, 'lighter');
  const bg = ctx.createRadialGradient(cx - 18, cy - 20, 6, cx, cy, G.r);
  bg.addColorStop(0, '#f4d27c'); bg.addColorStop(0.5, '#c08a34'); bg.addColorStop(0.85, '#8a5a22'); bg.addColorStop(1, '#5a3614');
  ctx.fillStyle = bg;
  ctx.beginPath(); ctx.arc(cx, cy, G.r, 0, TAU); ctx.fill();
  telStroke(ctx, 3); ctx.stroke();
  telStroke(ctx, 2, 'rgba(90,50,14,0.75)');
  ctx.beginPath(); ctx.arc(cx, cy, G.r * 0.72, 0, TAU); ctx.moveTo(cx + G.r * 0.26, cy); ctx.arc(cx, cy, G.r * 0.26, 0, TAU); ctx.stroke();
  ctx.fillStyle = `rgba(255,240,190,${0.35 + ring * 0.5})`;
  ctx.beginPath(); ctx.ellipse(cx - 20, cy - 24, 16, 7, -0.6, 0, TAU); ctx.fill();
  ctx.font = `${G.r * 0.5}px "Kaiti SC", "STKaiti", "KaiTi", "Songti SC", serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(80,40,10,0.8)'; ctx.fillText('鐘', cx, cy + 2);
}

// anéis de som dourados que saem do gongo (por cima do crepúsculo: brilham)
function telDrawGongRings(ctx) {
  const g = Tel.gong, cx = TEL_GONG.x + Math.sin(g.th) * TEL_GONG_LEN, cy = TEL_GONG.beam + 4 + Math.cos(g.th) * TEL_GONG_LEN;
  for (const R of Tel.rings) {
    const u = R.age / R.life, r = TEL_GONG.r + u * (180 + R.power * 160);
    ctx.strokeStyle = `rgba(255,220,140,${0.7 * (1 - u) * Math.min(1, R.power)})`;
    ctx.lineWidth = 5 * (1 - u) + 1;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.stroke();
  }
}

function telDrawFlag(ctx) {
  const M = TEL_MAST, F = Tel.flag, cols = 12, amp = 10 + F.gust * 16;
  // mastro vermelho com remate de lança dourada
  ctx.fillStyle = '#a8322a'; ctx.fillRect(M.x - 6, M.top, 12, -M.top);
  telStroke(ctx, 2.4); ctx.strokeRect(M.x - 6, M.top, 12, -M.top);
  ctx.fillStyle = '#e0b04a';
  ctx.beginPath(); ctx.moveTo(M.x, M.top - 34); ctx.lineTo(M.x + 8, M.top - 8); ctx.lineTo(M.x - 8, M.top - 8); ctx.closePath(); ctx.fill(); telStroke(ctx, 2); ctx.stroke();
  ctx.fillRect(M.x - 10, M.top - 6, 20, 8); ctx.strokeRect(M.x - 10, M.top - 6, 20, 8);
  ctx.fillStyle = '#c8282a'; ctx.fillRect(M.x - 3, M.top + 2, 6, 20);
  // tecido: tiras verticais que ondulam; a sombra de cada tira vem da inclinação da onda
  const top = M.flagTop, h = M.flagH, w = M.flagW * (1 - F.gust * 0.04), pts = [];
  for (let i = 0; i <= cols; i++) {
    const u = i / cols, wave = Math.sin(F.ph * 3 - u * 5.5) * amp * u, dx = Math.cos(F.ph * 3 - u * 5.5) * amp * u * 0.25;
    pts.push([M.x + 6 + TEL_WIND * u * w - dx, top + wave, top + h * (1 - u * 0.08) + wave * 1.1]);
  }
  for (let i = 0; i < cols; i++) {
    const [x0, a0, b0] = pts[i], [x1, a1, b1] = pts[i + 1], shade = clamp(0.5 + (a1 - a0) * 0.05, 0.2, 0.8);
    ctx.fillStyle = `rgb(${(244 - shade * 60) | 0},${(196 - shade * 70) | 0},${(56 - shade * 30) | 0})`;
    ctx.beginPath(); ctx.moveTo(x0, a0); ctx.lineTo(x1, a1); ctx.lineTo(x1, b1); ctx.lineTo(x0, b0); ctx.closePath(); ctx.fill();
  }
  // borda vermelha em dentes de chama nas beiradas soltas
  ctx.fillStyle = '#c8282a';
  ctx.beginPath();
  for (let i = 0; i < cols; i++) {
    const [x0, , b0] = pts[i], [x1, , b1] = pts[i + 1];
    ctx.moveTo(x0, b0 - 4); ctx.lineTo((x0 + x1) / 2, (b0 + b1) / 2 + 12); ctx.lineTo(x1, b1 - 4); ctx.closePath();
  }
  const [xe, ae, be] = pts[cols];
  for (let k = 0; k < 5; k++) { const y0 = lerp(ae, be, k / 5), y1 = lerp(ae, be, (k + 1) / 5); ctx.moveTo(xe - 4, y0); ctx.lineTo(xe + 14, (y0 + y1) / 2); ctx.lineTo(xe - 4, y1); ctx.closePath(); }
  ctx.fill();
  telStroke(ctx, 2.2);
  ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
  for (const p of pts) ctx.lineTo(p[0], p[1]);
  for (let i = cols; i >= 0; i--) ctx.lineTo(pts[i][0], pts[i][2]);
  ctx.closePath(); ctx.stroke();
  // dragão azul do estandarte, em pinceladas que seguem a onda do meio do pano
  const mid = pts[Math.round(cols * 0.45)];
  ctx.font = `${h * 0.5}px "Kaiti SC", "STKaiti", "KaiTi", "Songti SC", serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(40,70,140,0.85)'; ctx.fillText('龍', mid[0], (mid[1] + mid[2]) / 2);
}

function telDrawChips(ctx) {
  for (const c of Tel.chips) {
    const a = c.slide ? clamp(1 - (c.y - 40) / (TEL_SLOPE_END - 40), 0, 1) : 1, s = c.s * (c.slide ? 1 + c.y / 300 : 1);
    if (a <= 0.02) continue;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.translate(c.x, c.y); ctx.rotate(c.rot); ctx.scale(s, s);
    ctx.fillStyle = '#e8a828';
    ctx.beginPath(); ctx.arc(0, 4, 11, Math.PI * 1.1, Math.PI * 1.9); ctx.arc(0, 4, 6, Math.PI * 1.9, Math.PI * 1.1, true); ctx.closePath(); ctx.fill();
    telStroke(ctx, 1.6); ctx.stroke();
    ctx.restore();
  }
}

function telDrawDust(ctx) {
  ctx.fillStyle = 'rgba(200,160,110,0.8)';
  for (const d of Tel.dust) { ctx.globalAlpha = 1 - d.age / d.life; ctx.fillRect(d.x, d.y, d.s, d.s); }
  ctx.globalAlpha = 1;
}

// entardecer: multiplica o fundo, as paredes e o cenário do plano da luta (os lutadores vêm depois, intactos)
function telDrawDusk(ctx, cam, V, time) {
  const k = Tel.dusk(cam);
  Biombo.wash(ctx, V, 'telhados:crepusculo', TEL_DUSK_MUL, k * 0.85, 'multiply');
  if (Tel.dark > 0.01) Biombo.wash(ctx, V, 'telhados:sombra', [[0, [30, 14, 40], 0.7], [1, [60, 20, 30], 0.4]], Tel.dark * 0.8);
  // lanternas do salão vizinho e o clarão do sol (por cima do crepúsculo: acendem)
  const f = telFrame(ctx, cam, V, 0.45);
  if (k > 0.05) {
    TEL_HALL_LAMPS.forEach(([x, y], i) => {
      if (f.gx + x * f.sc < V.x - 60 || f.gx + x * f.sc > V.x + V.w + 60) return;
      Biombo.glow(ctx, x, y + 26, 90, [255, 150, 70], k * (0.5 + 0.08 * Math.sin(time * 3 + i)), 'lighter');
      ctx.fillStyle = `rgb(${(150 + k * 100) | 0},${(40 + k * 50) | 0},30)`;
      ctx.beginPath(); ctx.ellipse(x, y + 26, 14, 18, 0, 0, TAU); ctx.fill();
    });
  }
  if (Tel.flare > 0.02) {
    telFrame(ctx, cam, V, 0);
    Biombo.glow(ctx, TEL_SUN.x, lerp(TEL_SUN.y0, TEL_SUN.y1, k), 900 * Tel.flare + 200, [255, 214, 150], Tel.flare * 0.6, 'lighter');
  }
}

function telhadosFloor(ctx, time, cam, V) {
  Tel.ready();
  telDrawChiwens(ctx, cam);
  telDrawGong(ctx, time);
  telDrawFlag(ctx);
  telDrawChips(ctx);
  telDrawDust(ctx);
  ctx.save();
  telDrawDusk(ctx, cam, V, time);
  ctx.restore();
  telDrawGongRings(ctx);
}

// poeira dourada contra o sol, por cima dos lutadores
function telhadosFront(ctx, time, cam) {
  Tel.ready();
  const k = Tel.dusk(cam), a = 0.65 * (1 - k * 0.6);
  if (a <= 0.02) return;
  const prev = ctx.globalCompositeOperation;
  ctx.globalCompositeOperation = 'lighter';
  for (const m of Tel.motes) {
    const tw = 0.6 + 0.4 * Math.sin(time * 2.2 + m.ph * 3);
    ctx.fillStyle = `rgba(255,214,140,${a * tw})`;
    ctx.beginPath(); ctx.arc(m.x, m.y, m.s, 0, TAU); ctx.fill();
  }
  ctx.globalCompositeOperation = prev;
}

// ---------- sons próprios (sintetizados; o áudio gravado da ficha vem depois) ----------
const TEL_GONG_PARTIALS = [[1, 1], [1.52, 0.7], [2.03, 0.5], [2.61, 0.42], [3.19, 0.3], [4.07, 0.22], [5.23, 0.14]];

if (typeof SFX !== 'undefined') {
  Object.assign(SFX, {
    // gongo de bronze: parciais inarmônicos de cauda longa, batida surda de maço e o chiado que cresce depois
    telGongo(X, t, g, o) {
      const f0 = o && o.deep ? 62 : 92;
      aTone(X, t, { f: f0 * 0.7, f1: f0 * 0.5, ft: 0.3, d: 0.4, peak: 0.5 * g, a: 0.002 }, X.sfx);
      TEL_GONG_PARTIALS.forEach(([m, k], i) => aTone(X, t, { f: f0 * m, f1: f0 * m * 1.004, ft: 3, a: 0.004, d: (o && o.deep ? 5.5 : 3.8) / (1 + i * 0.35), peak: 0.16 * g * k, pan: -0.35 + i * 0.04 }, X.sfx));
      aNoise(X, t + 0.15, 2.4, { type: 'bandpass', f: 1400, f1: 700, ft: 2, q: 0.9, a: 0.5, peak: 0.07 * g, d: 1.8, pan: -0.3 }, X.sfx);
    },
    // lasca de telha vitrificada quicando e escorregando
    telTelha(X, t, g) {
      aTone(X, t, { f: 1900, f1: 1500, ft: 0.06, d: 0.08, peak: 0.16 * g, a: 0.0006, type: 'triangle' }, X.sfx);
      aNoise(X, t, 0.06, { type: 'highpass', f: 2600, a: 0.0006, peak: 0.22 * g, d: 0.05 }, X.sfx);
      aNoise(X, t + 0.08, 0.5, { type: 'bandpass', f: 3000, f1: 1800, ft: 0.45, q: 1.2, a: 0.02, peak: 0.08 * g, d: 0.45 }, X.sfx);
    },
    // bando de andorinhas levantando: bater de asas em rajada e piados curtos
    telRevoada(X, t, g) {
      for (let k = 0; k < 8; k++) aNoise(X, t + k * 0.045, 0.05, { type: 'bandpass', f: 900 + X.R() * 500, q: 1.4, a: 0.004, peak: 0.12 * g, d: 0.04, pan: (X.R() - 0.5) * 1.2 }, X.sfx);
      for (let k = 0; k < 3; k++) aTone(X, t + 0.1 + k * 0.13, { f: 3400 + X.R() * 600, f1: 2600, ft: 0.06, d: 0.07, peak: 0.05 * g, a: 0.004, pan: (X.R() - 0.5) * 1.2 }, X.sfx);
    },
  });
}

// ---------- música de reserva: ré maior pentatônico, erhu e dizi sobre taiko, gongo a cada quatro compassos ----------
// Toca até o áudio gravado da ficha (tools/audio/fichas/telhados.json) entrar com o bloco `audio`.
const TEL_BPM = 140;

function telSongStep(X, t, i, bar, I, d) {
  const S = SONGS.telhados, hot = I >= 2, beat = 60 / TEL_BPM;
  if (i === 0 && bar % 4 === 0) Music.drone(t, beat * 16, [NOTE.D2, NOTE.A2], hot ? 0.12 : 0.08);
  if (S.don.includes(i)) don(X, t, (i === 0 ? 0.85 : 0.5) * (hot ? 1.1 : 1), i === 0 && bar % 2 === 0, d);
  if (S.ka.includes(i) || (hot && S.kaHot.includes(i))) ka(X, t, hot ? 0.55 : 0.4, d);
  if (i === 0 && bar % 4 === 0 && typeof SFX !== 'undefined') SFX.telGongo(X, t, hot ? 0.45 : 0.3, { deep: true });
  for (const [s, f] of S.bass) if (s === i) pluck(X, t, f, 0.18, { dur: 1.2, bright: 0.35, dest: d });
  if (I >= 1 && i % 2 === 0) {
    const f = S.melody[bar % S.melody.length][i / 2];
    // erhu: arco com subida curta de afinação no ataque
    aTone(X, t, { f: f * 0.985, f1: f, ft: 0.08, type: 'sawtooth', lp: 1800, lq: 1.5, a: 0.04, d: beat * 0.95, peak: 0.05 * (hot ? 1.2 : 1), pan: -0.2 }, d);
    // dizi uma oitava acima nas cabeças de tempo, com sopro
    if (hot && i % 4 === 0) {
      aTone(X, t, { f: f * 2, a: 0.03, d: beat * 0.8, peak: 0.035, pan: 0.3 }, d);
      aNoise(X, t, beat * 0.6, { type: 'bandpass', f: f * 2, q: 6, a: 0.02, peak: 0.02, d: beat * 0.5, pan: 0.3 }, d);
    }
  }
}

if (typeof SONGS !== 'undefined') {
  SONGS.telhados = {
    bpm: TEL_BPM, root: NOTE.D2,
    drone: [NOTE.D2, NOTE.A2],
    bass: [[0, NOTE.D3], [6, NOTE.A2 * 2], [8, NOTE.D3], [14, NOTE.E3]],
    don: [0, 6, 8, 11], ka: [4, 12], kaHot: [2, 10, 14],
    melody: [
      [NOTE.A4, NOTE.B4, NOTE.D5, NOTE.E5, NOTE.Fs5, NOTE.E5, NOTE.D5, NOTE.B4],
      [NOTE.A4, NOTE.Fs4, NOTE.E4, NOTE.Fs4, NOTE.A4, NOTE.B4, NOTE.A4, NOTE.A4],
      [NOTE.D5, NOTE.E5, NOTE.Fs5, NOTE.A5, NOTE.Fs5, NOTE.E5, NOTE.D5, NOTE.E5],
      [NOTE.B4, NOTE.A4, NOTE.Fs4, NOTE.E4, NOTE.D4, NOTE.E4, NOTE.Fs4, NOTE.D4],
    ],
    voice: telSongStep,
  };
}

defineStage2({
  id: 'telhados', name: 'Telhados da Cidade Proibida', glyph: '瓦',
  // céu da hora dourada; o crepúsculo multiplica por cima conforme a luta avança
  sky: [[58, 52, 104], [255, 214, 150]],
  skyStops: [[0, [58, 52, 104]], [0.3, [150, 92, 126]], [0.5, [214, 120, 110]], [0.66, [248, 160, 96]], [0.78, [255, 206, 140]], [1, [255, 222, 168]]],
  ink: [150, 96, 48],     // barro dourado: cor das pedras do Kairos
  weather: null,
  wind: 22,
  art: telhadosArt,
  // material desejado: 'tile' (fim da cumeeira: empena de telhas vitrificadas sobre parede vermelha; o chiwen já é
  // desenhado pelo cenário por cima da placa). Até a biblioteca de materiais chegar, a placa lisa no tom do cenário.
  walls: { mat: 'tile' }, // telha vidrada amarela da Cidade Proibida
  floor: telhadosFloor,
  front: telhadosFront,
  step: telStep,
  onEvent: telOnEvent,
  reset() { Tel.reset(); },
});
