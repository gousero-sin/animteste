// Perseguida: o supremo Jardim ao Luar. A noite cai sobre os telhados (um véu índigo atrás dos lutadores), a lua cheia
// sobe, e três portões redondos de seda (月洞门, os portões de lua dos jardins) se abrem, um a cada arco, cada um com o
// seu jardim de peônias. A cada passagem, a nota de vidro. Ela fecha os pulsos: os três jardins se recolhem num único
// frasco de perfume, e o estalo da tampa devolve os dois ao palco. O frasco é só desenho (não vira item).
'use strict';

const psgXOn = M => M && M.cine && M.cine.id === 'psgJardim';
const psgXF = env => env.M.cine.f + (env.alpha || 0);
// o quanto a noite está aberta (sobe na abertura, fica, e se recolhe no frasco)
function psgXNight(f) {
  const fin = typeof PSG_X_FINAL !== 'undefined' ? PSG_X_FINAL : 214;
  return f < 4 ? 0 : f < 30 ? Ease.o((f - 4) / 26) : f < fin + 6 ? 1 : Math.max(0, 1 - (f - fin - 6) / 22);
}
// o recolher: os jardins encolhem para dentro do frasco entre o fecho dos pulsos e o final
function psgXGather(f) {
  const fin = typeof PSG_X_FINAL !== 'undefined' ? PSG_X_FINAL : 214;
  return clamp((f - (fin - 18)) / 18, 0, 1);
}
// onde ficam os portões (em relação ao rival, no sentido da face; o mesmo PSG_X_GATES da simulação) e o tamanho de cada um:
// portões de lua de verdade, redondos e de pé no telhado, para ela atravessar; baixos o bastante para caber no quadro
const PSG_X_GATE_X = typeof PSG_X_GATES !== 'undefined' ? PSG_X_GATES : [-250, 0, 250];
const PSG_X_GATE_R = [118, 140, 118];

// uma peônia (cinco pétalas grandes, o miolo âmbar), com contorno de tinta
function psgXPeony(ctx, x, y, r, a, col) {
  for (let i = 0; i < 6; i++) { const q = i * TAU / 6 + a; psgFxPetal(ctx, x + Math.cos(q) * r * 0.5, y + Math.sin(q) * r * 0.42, r * 0.58, q, col, PSG_INK); }
  ctx.fillStyle = '#ffb74a'; psgFxCircle(ctx, x, y, r * 0.24); ctx.fill(); ctx.strokeStyle = PSG_INK; ctx.lineWidth = 1; ctx.stroke();
}
// o portão de lua: o aro de seda que se abre (open 0 a 1), as peônias dentro e o jardim que encolhe para o frasco
function psgXGate(ctx, x, y, R, open, k, t) {
  if (open <= 0.01) return;
  const r = R * Ease.o(open);
  ctx.save();
  // o jardim visto pelo portão: um céu verde-água e as peônias
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.closePath();
  ctx.fillStyle = `rgba(24,52,58,${0.75 * open})`; ctx.fill();
  ctx.save(); ctx.clip();
  for (let i = 0; i < 5; i++) {
    const px = x + (i - 2) * r * 0.42, py = y + r * (0.62 - (i % 2) * 0.12);
    ctx.fillStyle = 'rgba(30,70,50,0.95)'; ctx.beginPath(); ctx.ellipse(px, py + r * 0.18, r * 0.3, r * 0.2, 0, 0, TAU); ctx.fill();
    psgXPeony(ctx, px, py, r * 0.16, t * 0.01 + i, i % 2 ? '#d77fa5' : '#f0b6cc');
  }
  ctx.restore();
  // o aro de seda (tinta, seda e o fio de luz)
  ctx.lineWidth = 12; ctx.strokeStyle = PSG_INK; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke();
  ctx.lineWidth = 8; ctx.strokeStyle = '#a94c76'; ctx.stroke();
  ctx.lineWidth = 1.6; ctx.strokeStyle = `rgba(${PSG_SCENT_RGB},0.9)`; ctx.beginPath(); ctx.arc(x, y, r + 3, -2.6, -0.5); ctx.stroke();
  ctx.restore();
  void k;
}
// o frasco: corpo de vidro facetado, o perfume verde dentro e a tampa de âmbar
function psgXBottle(ctx, x, y, s, fill, cap) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const body = [[-26, -10], [-30, 30], [-18, 50], [18, 50], [30, 30], [26, -10], [12, -18], [-12, -18]];
  psgFxPoly(ctx, body); ctx.closePath();
  ctx.fillStyle = 'rgba(220,250,240,0.35)'; ctx.fill();
  ctx.save(); ctx.clip();
  ctx.fillStyle = 'rgba(159,242,200,0.85)'; ctx.fillRect(-32, 50 - 62 * fill, 64, 62 * fill);
  ctx.restore();
  psgFxPoly(ctx, body); ctx.closePath(); ctx.strokeStyle = PSG_INK; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 1.6; psgFxPoly(ctx, [[-20, -4], [-23, 28]]); ctx.stroke();
  // o gargalo e a tampa (a tampa desce no fecho: cap 0 aberta, 1 fechada)
  ctx.fillStyle = 'rgba(220,250,240,0.6)'; ctx.fillRect(-8, -28, 16, 12); ctx.strokeStyle = PSG_INK; ctx.lineWidth = 2; ctx.strokeRect(-8, -28, 16, 12);
  const cy = -40 - (1 - cap) * 34;
  ctx.fillStyle = PSG_INK; psgFxCircle(ctx, 0, cy, 13); ctx.fill();
  ctx.fillStyle = '#ffb74a'; psgFxCircle(ctx, 0, cy, 10.5); ctx.fill();
  ctx.fillStyle = '#ffe1a0'; psgFxCircle(ctx, -3.5, cy - 3.5, 3); ctx.fill();
  ctx.restore();
}

FXD.psgXScene = {
  layer: 'back', life: 6,
  draw(ctx, e, age, env) {
    const M = env.M;
    if (!psgXOn(M)) { e.life = age; return; }
    const f = psgXF(env), night = psgXNight(f), gather = psgXGather(f), arcs = typeof PSG_X_ARCS !== 'undefined' ? PSG_X_ARCS : [[70], [112], [154]];
    // o véu da noite (índigo, mais denso no alto) atrás dos lutadores
    const g = ctx.createLinearGradient(0, -900, 0, 40);
    g.addColorStop(0, `rgba(14,12,40,${0.82 * night})`); g.addColorStop(1, `rgba(40,18,48,${0.45 * night})`);
    ctx.fillStyle = g; ctx.fillRect(e.cx - 1400, -1000, 2800, 1060);
    // a lua cheia com o halo
    const mx = e.cx - e.side * 120, my = -440 + (1 - night) * 140, mr = 70;
    const hg = ctx.createRadialGradient(mx, my, mr * 0.6, mx, my, mr * 2.4);
    hg.addColorStop(0, `rgba(255,246,220,${0.35 * night})`); hg.addColorStop(1, 'rgba(255,246,220,0)');
    ctx.fillStyle = hg; psgFxCircle(ctx, mx, my, mr * 2.4); ctx.fill();
    ctx.fillStyle = `rgba(250,240,214,${0.95 * night})`; psgFxCircle(ctx, mx, my, mr); ctx.fill();
    ctx.fillStyle = `rgba(214,200,170,${0.5 * night})`; psgFxCircle(ctx, mx + 24, my - 16, 18); ctx.fill(); psgFxCircle(ctx, mx - 30, my + 22, 12); ctx.fill();
    // os três portões de lua: cada um abre no seu arco e todos se recolhem para o frasco
    // (cada um abre um pouco antes de ela chegar a ele e fica aberto; o aro assenta no telhado)
    const bx = e.cx, by = -200;
    for (let k = 0; k < 3; k++) {
      const open = clamp((f - (arcs[k][0] - 30)) / 16, 0, 1) * (1 - gather), R = PSG_X_GATE_R[k];
      const gx = lerp(e.cx + e.side * PSG_X_GATE_X[k], bx, Ease.i ? Ease.i(gather) : gather * gather), gy = lerp(-R - 6, by, gather);
      psgXGate(ctx, gx, gy, R, open, k, f);
    }
    // o frasco aparece no fecho e a tampa cai no final
    if (gather > 0) {
      const fin = typeof PSG_X_FINAL !== 'undefined' ? PSG_X_FINAL : 214, cap = clamp((f - (fin - 6)) / 6, 0, 1);
      psgXBottle(ctx, bx, by + 20, 1.1 + gather * 0.7, gather, cap);
    }
  },
};
// por cima: as pétalas que giram em volta do rival e a seda das passagens
FXD.psgXFront = {
  layer: 'front', life: 6,
  draw(ctx, e, age, env) {
    const M = env.M;
    if (!psgXOn(M)) { e.life = age; return; }
    const f = psgXF(env), night = psgXNight(f), D = M.fighters[1 - M.cine.a], rr = rng(17);
    ctx.globalAlpha = night * (1 - psgXGather(f));
    for (let i = 0; i < 14; i++) {
      const a = rr() * TAU + f * (0.03 + rr() * 0.03), R = 70 + rr() * 70, x = D.x + Math.cos(a) * R, y = D.y - 110 + Math.sin(a) * R * 0.6;
      psgFxPetal(ctx, x, y, 5 + rr() * 3, a * 2, i % 2 ? '#d77fa5' : '#f0b6cc', PSG_INK);
    }
  },
};
Object.assign(FXP.events, {
  // a cena nasce aqui
  psgXSetup(e) {
    Effects.spawn('psgXScene', { life: 6, cx: e.cx, side: e.side, ax: e.ax });
    Effects.spawn('psgXFront', { life: 6, cx: e.cx, side: e.side, ax: e.ax });
  },
});
Object.assign(Supreme.extra, {
  // a noite cai: o véu abre e a música abaixa
  psgXGarden(e, G, A) {
    if (typeof Music !== 'undefined') Music.duck(0.35, 0.8);
    Sound.sfx('psgXOpen', 1);
    if (psgK4()) Kairos.grade({ sat: 0.85, tint: [0.9, 0.92, 1.1], contrast: 1.08 }, 4, 0.6);
    psgPetalsAt(A.x, A.y - 120, 14, -90, 320, 260, 5);
  },
  // a lua sobe: o acorde baixo
  psgXMoon(e) { Sound.sfx('psgChord', 0.5); void e; },
  // um portão abre (a nota de vidro sobe a cada arco)
  psgXArcFx(e, G, A, D) {
    const k = e.o && e.o.k ? e.o.k : 0;
    Sound.sfx('psgGlass', 0.8, { pitch: [1, 1.26, 1.5][clamp(k, 0, 2)] });
    if (D) Effects.spawn('psgTwinkle', { p: [D.x, D.y - 130], n: 4, r: 18, spread: 80, life: 0.35 });
    void A;
  },
  // ela fecha os pulsos: os jardins se recolhem
  psgXClose(e, G, A) { Sound.sfx('psgRise', 0.8); Sound.sfx('psgClasp', 0.7); const v = G.views[A.slot]; if (v && v.S) Effects.spawn('psgBloom', { p: v.S.hF.slice(), r: 40, n: 5, life: 0.4 }); },
  // a noite se desfaz e a música volta
  psgXFade(e, G, A) {
    if (typeof Music !== 'undefined') Music.duck(1, 1.2);
    if (psgK4()) Kairos.grade({ sat: 1, tint: [1, 1, 1], contrast: 1 }, 1, 0.8);
    psgPetalsAt(A.x, A.y - 140, 10, -90, 200, 200, 5);
  },
});
