// Mei: o supremo MIL ROSTOS, UM APLAUSO. A palma confirmada abre o teatro: as cortinas vinho descem do alto, a plateia
// de lanternas de papel acende em semicírculo atrás do palco (uma a uma, da ponta para o meio) e a ribalta de chamas
// pequenas nasce rente ao chão. Cada gongo troca a máscara (azul, jade, marfim) e o plano da câmera. No silêncio as
// lanternas baixam, a manga cai, Mei sorri e o aplauso final derruba o papel inteiro do teatro; na vênia as lanternas
// se apagam em onda, da ponta para o centro, e a cortina fecha. Só apresentação: o roteiro está em
// moves/bianlian-special.js (CINE.blnAplauso).
'use strict';

const blnXOn = M => M && M.cine && M.cine.id === 'blnAplauso';
const blnXFr = env => env.M.cine.f + (env.alpha || 0);
const BLN_X_BARS = 0.11, BLN_X_BAR_ACT = 0.04;
const BLN_X_LANTERNS = 15, BLN_X_SILENCE = 128, BLN_X_OUT = 160, BLN_X_BOW = 183;

// a luz de uma lanterna (0 a 1): acende em escada na abertura, baixa no silêncio, apaga em onda depois do aplauso
function blnXLight(f, i) {
  const mid = (BLN_X_LANTERNS - 1) / 2, edge = Math.abs(i - mid) / mid;
  const on = clamp((f - 2 - (1 - edge) * 22) / 8, 0, 1);
  const hush = f >= BLN_X_SILENCE && f < BLN_STAGE_FINAL ? 0.55 : 1;
  const out = 1 - clamp((f - BLN_X_OUT - edge * 0 - (1 - edge) * 18) / 6, 0, 1);
  return on * hush * out;
}
// as cortinas: descem na abertura e voltam a fechar na vênia
function blnXCurtain(f) { return f < 18 ? Ease.o(f / 18) : f < BLN_X_BOW ? 1 : 1 + Ease.io(clamp((f - BLN_X_BOW) / 15, 0, 1)) * 0.8; }

function blnXLantern(ctx, x, y, r, light, sway) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(sway);
  if (light > 0.02) {
    const g = ctx.createRadialGradient(0, 0, r * 0.3, 0, 0, r * 3.2);
    g.addColorStop(0, `rgba(255,190,110,${0.55 * light})`); g.addColorStop(1, 'rgba(255,140,60,0)');
    ctx.fillStyle = g; circle(ctx, 0, 0, r * 3.2); ctx.fill();
  }
  // o fio, a tampa dourada, o corpo de papel com as costelas e a franja
  ctx.strokeStyle = '#130d1c'; ctx.lineWidth = 1.4; poly(ctx, [[0, -r * 1.9], [0, -r * 1.1]]); ctx.stroke();
  ctx.fillStyle = '#ab6b36'; ctx.fillRect(-r * 0.45, -r * 1.2, r * 0.9, r * 0.3);
  ctx.fillStyle = mixHex('#24090f', '#ff6a4a', light); ctx.beginPath(); ctx.ellipse(0, 0, r * 0.9, r, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#130d1c'; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.strokeStyle = `rgba(19,13,28,${0.5 + 0.3 * (1 - light)})`; ctx.lineWidth = 1;
  for (const k of [-0.45, 0, 0.45]) { ctx.beginPath(); ctx.ellipse(0, 0, r * 0.9 * Math.abs(k) + 0.5, r, 0, 0, TAU); ctx.stroke(); }
  ctx.fillStyle = '#ab6b36'; ctx.fillRect(-r * 0.45, r * 0.9, r * 0.9, r * 0.25);
  ctx.strokeStyle = mixHex('#751731', '#f4c35a', light); ctx.lineWidth = 1.2;
  for (const k of [-0.3, 0, 0.3]) { poly(ctx, [[k * r, r * 1.15], [k * r, r * 1.7]]); ctx.stroke(); }
  ctx.restore();
}
// o teatro atrás: o fundo escurece, as cortinas, a plateia de lanternas e a silhueta das cabeças
function blnXBack(ctx, e, f) {
  const cur = Math.min(1, blnXCurtain(f)), cx = e.cx;
  ctx.save();
  ctx.fillStyle = `rgba(19,13,28,${0.55 * cur})`; ctx.fillRect(cx - 1600, -900, 3200, 900);
  // a plateia: fileira de cabeças escuras abaixo das lanternas
  const rr = rng(91);
  ctx.fillStyle = `rgba(10,6,16,${0.8 * cur})`;
  for (let i = 0; i < 34; i++) { const x = cx - 760 + i * 46 + rr() * 10, y = -120 - Math.sin(i / 33 * Math.PI) * 60 + rr() * 8; ctx.beginPath(); ctx.ellipse(x, y, 15, 18, 0, 0, TAU); ctx.fill(); ctx.fillRect(x - 20, y + 10, 40, 30); }
  // as lanternas em semicírculo
  for (let i = 0; i < BLN_X_LANTERNS; i++) {
    const u = i / (BLN_X_LANTERNS - 1), a = Math.PI * (1.08 + 0.84 * u);
    const x = cx + Math.cos(a) * 560, y = -235 + Math.sin(a) * 60 * cur - (1 - cur) * 300;
    blnXLantern(ctx, x, y, 17, blnXLight(f, i), Math.sin(f * 0.05 + i) * 0.06);
  }
  ctx.restore();
}
// as cortinas vinho das bordas e o bambinelo do alto (por cima de tudo, desenhado atrás do HUD)
function blnXDrapes(ctx, e, f) {
  const k = blnXCurtain(f), cx = e.cx;
  if (k <= 0.01) return;
  ctx.save();
  // o bambinelo: festão em ondas descendo do alto
  const top = -760 + 200 * Math.min(1, k), sw = [];
  for (let i = 0; i <= 16; i++) { const x = cx - 1000 + i * 125; sw.push([x, top + (i % 2 ? 60 : 0)]); }
  poly(ctx, [[cx - 1000, -1000], ...sw, [cx + 1000, -1000]]); ctx.closePath();
  ctx.fillStyle = '#751731'; ctx.fill(); ctx.strokeStyle = '#130d1c'; ctx.lineWidth = 3; ctx.stroke();
  ctx.strokeStyle = '#f4c35a'; ctx.lineWidth = 2.4; poly(ctx, sw.map(([x, y]) => [x, y - 6])); ctx.stroke();
  // as duas cortinas laterais: abertas no ato, fecham na vênia
  const close = Math.max(0, k - 1);
  for (const s of [-1, 1]) {
    const edge = cx + s * (900 - close * 760), out = cx + s * 1400;
    const pts = [[out, -900], [edge, -900]];
    for (let i = 0; i <= 10; i++) pts.push([edge + s * Math.sin(i * 1.3 + f * 0.04) * 10, -900 + i * 90]);
    pts.push([out, 0]);
    poly(ctx, pts); ctx.closePath();
    ctx.fillStyle = '#5a1024'; ctx.fill(); ctx.strokeStyle = '#130d1c'; ctx.lineWidth = 3; ctx.stroke();
    ctx.strokeStyle = 'rgba(244,195,90,0.55)'; ctx.lineWidth = 1.4;
    for (let j = 1; j < 4; j++) { const x = edge + s * j * 90; poly(ctx, [[x, -880], [x + s * 6, -4]]); ctx.stroke(); }
  }
  ctx.restore();
}
// a ribalta: chamas pequenas rente ao chão, que baixam no silêncio e se apagam na vênia
function blnXFootlights(ctx, e, f) {
  const cur = Math.min(1, blnXCurtain(f)), out = 1 - clamp((f - BLN_X_BOW) / 10, 0, 1), hush = f >= BLN_X_SILENCE && f < BLN_STAGE_FINAL ? 0.5 : 1;
  const a = cur * out * hush;
  if (a <= 0.02) return;
  ctx.save();
  for (let i = 0; i < 22; i++) {
    const x = e.cx - 1050 + i * 100, fl = 6 + Math.sin(f * 0.4 + i * 1.7) * 2;
    const g = ctx.createRadialGradient(x, -6, 1, x, -6, 40);
    g.addColorStop(0, `rgba(255,214,140,${0.5 * a})`); g.addColorStop(1, 'rgba(255,160,80,0)');
    ctx.fillStyle = g; circle(ctx, x, -6, 40); ctx.fill();
    ctx.fillStyle = `rgba(255,236,190,${a})`; ctx.beginPath(); ctx.ellipse(x, -6 - fl * 0.5, 3, fl, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#ab6b36'; ctx.fillRect(x - 6, -3, 12, 4);
  }
  ctx.restore();
}

FXD.blnXScene = {
  layer: 'back', life: 6,
  draw(ctx, e, age, env) {
    if (!blnXOn(env.M)) { e.life = age; return; }
    blnXBack(ctx, e, blnXFr(env));
  },
};
FXD.blnXFront = {
  layer: 'front', life: 6,
  draw(ctx, e, age, env) {
    if (!blnXOn(env.M)) { e.life = age; return; }
    const f = blnXFr(env);
    blnXFootlights(ctx, e, f);
    blnXDrapes(ctx, e, f);
  },
};


// os cenários pintados de cada ato: a cada gongo uma tela nova desce do urdimento atrás da plateia (montanha e lua no
// rosto azul, bambuzal no jade, galho de ameixeira no marfim). A tela anterior sobe enquanto a nova desce.
const BLN_X_FLATS = ['blue', 'jade', 'ivory'];
function blnXFlatAct(f) { let a = -1; for (let i = 0; i < BLN_ACT_TURN.length; i++) if (f >= BLN_ACT_TURN[i]) a = i; return a; }
function blnXFlatPaint(ctx, kind, x, y, w, h) {
  ctx.save(); ctx.beginPath(); ctx.rect(x - w / 2, y, w, h); ctx.clip();
  ctx.fillStyle = '#e9dcc0'; ctx.fillRect(x - w / 2, y, w, h);
  if (kind === 'blue') {
    // a lua e as montanhas em azul de tinta aguada
    ctx.fillStyle = 'rgba(244,195,90,0.85)'; circle(ctx, x + w * 0.22, y + h * 0.3, h * 0.14); ctx.fill();
    for (const [dx, hh, a] of [[-0.3, 0.55, 0.5], [0.05, 0.7, 0.7], [0.32, 0.45, 0.4]]) {
      ctx.fillStyle = `rgba(40,124,194,${a})`;
      poly(ctx, [[x + (dx - 0.3) * w, y + h], [x + dx * w, y + h * (1 - hh)], [x + (dx + 0.3) * w, y + h]]); ctx.closePath(); ctx.fill();
    }
  } else if (kind === 'jade') {
    // os colmos de bambu com nós e as folhas em ponta
    for (let i = 0; i < 6; i++) {
      const bx = x - w * 0.42 + i * w * 0.17;
      ctx.strokeStyle = 'rgba(49,143,139,0.8)'; ctx.lineWidth = 6; poly(ctx, [[bx, y + h], [bx + 6, y]]); ctx.stroke();
      ctx.strokeStyle = 'rgba(19,13,28,0.5)'; ctx.lineWidth = 1.4;
      for (let k = 1; k < 4; k++) { const ny = y + h * k / 4; poly(ctx, [[bx - 4, ny], [bx + 8, ny - 1]]); ctx.stroke(); }
      ctx.fillStyle = 'rgba(49,143,139,0.7)';
      for (let k = 0; k < 2; k++) { const ly = y + h * (0.2 + k * 0.4); ctx.beginPath(); ctx.ellipse(bx + 18, ly, 16, 3.5, 0.5, 0, TAU); ctx.fill(); }
    }
  } else {
    // o galho de ameixeira em tinta preta com as flores vermelhas
    ctx.strokeStyle = 'rgba(19,13,28,0.85)'; ctx.lineWidth = 5;
    poly(ctx, [[x - w / 2, y + h * 0.8], [x - w * 0.15, y + h * 0.55], [x + w * 0.1, y + h * 0.6], [x + w * 0.4, y + h * 0.25]]); ctx.stroke();
    ctx.lineWidth = 2.5; poly(ctx, [[x - w * 0.15, y + h * 0.55], [x - w * 0.05, y + h * 0.2]]); ctx.stroke();
    ctx.fillStyle = 'rgba(207,52,63,0.9)';
    for (const [u, v] of [[-0.12, 0.5], [-0.05, 0.22], [0.12, 0.58], [0.3, 0.32], [0.38, 0.24], [-0.3, 0.68]]) {
      for (let p = 0; p < 5; p++) { const a = p / 5 * TAU; circle(ctx, x + u * w + Math.cos(a) * 4, y + v * h + Math.sin(a) * 4, 3); ctx.fill(); }
    }
  }
  ctx.restore();
  ctx.strokeStyle = '#130d1c'; ctx.lineWidth = 3; ctx.strokeRect(x - w / 2, y, w, h);
  ctx.fillStyle = '#ab6b36'; ctx.fillRect(x - w / 2 - 10, y - 6, w + 20, 8);
}
FXD.blnXFlats = {
  layer: 'back', life: 6,
  draw(ctx, e, age, env) {
    if (!blnXOn(env.M)) { e.life = age; return; }
    const f = blnXFr(env), act = blnXFlatAct(f);
    if (act < 0) return;
    const w = 460, h = 120, top = -340;
    for (const a of [act - 1, act]) {
      if (a < 0) continue;
      const t = clamp((f - BLN_ACT_TURN[act]) / 14, 0, 1), down = a === act ? Ease.o(t) : 1 - Ease.i(t);
      if (down <= 0.01) continue;
      ctx.save(); ctx.globalAlpha = f >= BLN_X_BOW ? 1 - clamp((f - BLN_X_BOW) / 10, 0, 1) : 1;
      blnXFlatPaint(ctx, BLN_X_FLATS[a], e.cx, top + 200 * down - 200, w, h);
      ctx.restore();
    }
  },
};
// o plano de câmera de cada ato sem o Kairos: as faixas de cinema fecham um pouco mais a cada gongo e o vinhete aperta
FXD.blnXFrame = {
  layer: 'screen', life: 6,
  draw(ctx, e, age, env) {
    if (!blnXOn(env.M)) { e.life = age; return; }
    const f = blnXFr(env), act = blnXFlatAct(f), V = (env && env.V) || Display.view;
    if (act < 0) return;
    // começa abaixo das barras genéricas do ScreenFX (11% da altura) e fecha mais 4% por ato: 15%, 19% e 23%
    const bar = V.h * (BLN_X_BARS + BLN_X_BAR_ACT * (act + 1)) * (f >= BLN_X_BOW ? 1 - clamp((f - BLN_X_BOW) / 12, 0, 1) : 1);
    if (bar <= 0.5) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#0b0710'; ctx.fillRect(V.x, V.y, V.w, bar); ctx.fillRect(V.x, V.y + V.h - bar, V.w, bar);
    ctx.strokeStyle = 'rgba(244,195,90,0.5)'; ctx.lineWidth = 1.5;
    poly(ctx, [[V.x, V.y + bar], [V.x + V.w, V.y + bar]]); ctx.stroke(); poly(ctx, [[V.x, V.y + V.h - bar], [V.x + V.w, V.y + V.h - bar]]); ctx.stroke();
  },
};

const blnXHead = (vA, A) => (vA && vA.S ? vA.S.head.slice() : [A.x, A.y - 170]);
const BLN_X_GONG_PITCH = { blue: 0.85, jade: 1, ivory: 1.2 };
Object.assign(Supreme.extra, {
  // o teatro abre: a música abaixa, a cor esquenta, o gongo grave
  blnActOpen(e, G, A, D) {
    const cx = (A.x + D.x) / 2;
    Effects.spawn('blnXFlats', { life: 6, cx });
    Effects.spawn('blnXScene', { life: 6, cx, side: A.face });
    Effects.spawn('blnXFront', { life: 6, cx, side: A.face });
    Effects.spawn('blnXFrame', { life: 6 });
    if (typeof Music !== 'undefined') Music.duck(0.35, 0.6);
    Sound.sfx('blnDrum', 0.9); Sound.sfx('blnGong', 0.9, { pitch: 0.6 }); Sound.sfx('blnLantern', 0.7);
    if (blnK4()) Kairos.grade({ sat: 1.1, tint: [1.08, 0.98, 0.9], contrast: 1.1 }, 5, 0.5);
  },
  // cada gongo: a máscara muda (o lampejo da face nova sobre a cabeça) e a câmera troca de plano
  blnActTurn(e, G, A, D, vA) {
    const face = (e.o && e.o.face) || 'blue', h = blnXHead(vA, A);
    Effects.spawn('blnFaceFlash', { p: h, face, life: 0.42 });
    Effects.spawn('blnGongRing', { p: h, r: 70, w: 5, rgb: face === 'jade' ? BLN_AQUA : face === 'blue' ? BLN_BLUE : BLN_SILK, life: 0.5 });
    Sound.sfx('blnGong', 1, { pitch: BLN_X_GONG_PITCH[face] || 1 }); Sound.sfx('blnCymbal', 0.6);
    if (vA && vA.extra) vA.extra.flick(1, false);
    if (blnK4()) Kairos.shot('bump', { dir: A.face });
    Camera.shake(4, 0.15);
  },
  // o silêncio: tudo baixa, a manga cai devagar
  blnActSilence(e, G, A, D, vA) {
    if (typeof Music !== 'undefined') Music.duck(0.12, 0.4);
    Sound.sfx('blnSilk', 0.5, { pitch: 0.7 }); Sound.sfx('blnBell', 0.6);
    if (vA && vA.extra) vA.extra.flick(0.4, true);
  },
  // o aplauso: o papel do teatro inteiro cai
  blnActFinal(e, G, A, D) {
    Sound.sfx('blnAplauso', 1);
    blnPaper(D.x, -620, 40, 90, 120, 260, 5, 0);
    blnPaper(D.x, -500, 30, 90, 160, 300, 4.4, 2);
    if (blnK4()) Kairos.bloom(0.5, 0.6);
  },
  // a vênia: as lanternas apagam em onda, a cor volta, a música volta
  blnActBow(e, G, A) {
    Sound.sfx('blnChord', 0.7, { pitch: 0.9 }); Sound.sfx('blnBow', 0.6);
    if (typeof Music !== 'undefined') Music.duck(1, 1.2);
    if (blnK4()) Kairos.grade({ sat: 1, tint: [1, 1, 1], contrast: 1 }, 1, 0.8);
    blnPaper(A.x, A.y - 200, 12, -90, 200, 200, 3.6);
  },
});
