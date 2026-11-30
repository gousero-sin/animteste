// Carcereiro do Inferno — supremo: PRISÃO PERPÉTUA. O gancho cruza a arena e fisga; ele recolhe MÃO SOBRE MÃO (quatro
// puxadas, o rival vem pelo chão); uma GRADE sobe atrás do rival e ele é batido nela; o carcereiro abre a portinhola da
// LANTERNA: o palco continua em cor cheia e só escurece em vinheta em volta do vidro, a câmera entra nela e o rival é
// sugado, pequeno. Dentro da cela, CINCO PALITOS se riscam na parede, cada um um golpe; ele gira a chave, a portinhola
// bate e o rival é cuspido do outro lado. Só apresentação: posições e danos em moves/infernal-special.js.
'use strict';

const crcCineOn = M => M && M.cine && M.cine.id === 'crcPerpetua';
const crcCineF = env => env.M.cine.f + (env.alpha || 0);
const CRC_X_WIN = [124, 112];                         // a janela da cela (o vidro da lanterna visto de dentro), em unidades do mundo
const CRC_X_WIN_DY = 14;                              // abaixo do vidro: cobre a gaiola da cabeça e cabe na câmera da cena

// o rival dentro da cela: um vulto de tinta com a borda na cor dele, as mãos nas barras, que treme a cada palito
function crcXPrisoner(ctx, x, y, s, shake, t, rim) {
  const dx = Math.sin(t * 2.3) * 2.4 * shake, lean = Math.sin(t * 0.21) * 0.08 - shake * 0.3;
  ctx.save(); ctx.translate(x + dx, y); ctx.rotate(lean); ctx.scale(s, s);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const [col, w] of [[rim, 6.4], [CRC_INK, 3.8]]) {
    ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = w;
    poly(ctx, [[0, -20], [0, -8]]); ctx.stroke();
    poly(ctx, [[-5, 0], [0, -8], [5, 0]]); ctx.stroke();
    // as mãos nas barras
    poly(ctx, [[-8, -25], [-4, -17], [0, -18], [4, -17], [8, -25]]); ctx.stroke();
    circle(ctx, 0, -25, 4.6 + (w - 3.8) / 2); ctx.fill();
  }
  ctx.restore();
}
// a cela por dentro da LANTERNA (não da gaiola da cabeça): parede de pedra na luz âmbar da chama, moldura de latão com
// o telhado da lanterna, vidro fumê com reflexo, três barras finas; os palitos riscados e o preso, grandes
function crcXCell(ctx, cx, cy, f, on, D) {
  const W = CRC_X_WIN[0], H = CRC_X_WIN[1], x0 = cx - W / 2, y0 = cy - H / 2;
  let n = 0, last = -99;
  for (const [tf] of CRC_X_TALLY) if (f >= tf) { n++; last = tf; }
  const hit = clamp(1 - (f - last) / 9, 0, 1), rim = D && CHARS[D.char] && CHARS[D.char].look.accent ? CHARS[D.char].look.accent : CRC_COLD;
  ctx.save(); ctx.globalAlpha = on; ctx.lineJoin = 'round';
  // o telhado da lanterna, por cima da moldura
  crcFill(ctx, [[x0 - 4, y0 + 2], [x0 + W * 0.22, y0 - 20], [x0 + W * 0.78, y0 - 20], [x0 + W + 4, y0 + 2]], CRC_IRON, CRC_INK, 3);
  ctx.strokeStyle = CRC_RIM; ctx.lineWidth = 1.6; poly(ctx, [[x0 + 2, y0 - 2], [x0 + W * 0.24, y0 - 17], [x0 + W * 0.7, y0 - 17]]); ctx.stroke();
  // a parede: pedra morna na luz da chama, mais clara embaixo
  const g = ctx.createLinearGradient(x0, y0, x0, y0 + H);
  g.addColorStop(0, '#4a3a22'); g.addColorStop(0.55, '#86703f'); g.addColorStop(1, '#a3874a');
  ctx.fillStyle = g; ctx.fillRect(x0, y0, W, H);
  ctx.strokeStyle = 'rgba(11,10,12,0.3)'; ctx.lineWidth = 1;
  for (let r = 0; r < Math.floor((H - 10) / 17); r++) { const yy = y0 + 10 + r * 17; poly(ctx, [[x0, yy], [x0 + W, yy]]); ctx.stroke(); for (let c = 0; c < 6; c++) { const xx = x0 + ((r % 2) * 11) + c * 22; poly(ctx, [[xx, yy], [xx, yy + 17]]); ctx.stroke(); } }
  ctx.fillStyle = 'rgba(11,10,12,0.5)'; ctx.fillRect(x0, y0 + H - 14, W, 14);
  // a chama embaixo (é a luz da cela)
  crcGlow(ctx, [cx, y0 + H - 10], 70, 0.7 + 0.2 * Math.sin(f * 0.4), CRC_GLASS_RGB);
  // os palitos riscados na parede: o último acende em carvão e esfria
  crcTallyMarks(ctx, x0 + 16, y0 + 32, n, 2.5, 1, hit > 0.05 ? '#fff1d2' : '#f2e6c8', 'rgba(11,10,12,0.22)', 1.15);
  if (hit > 0.05) crcGlow(ctx, [x0 + 16 + (Math.min(n, 4) - 1) * 13.5, y0 + 32], 40, hit, CRC_EMBER_RGB);
  crcXPrisoner(ctx, cx + 30, y0 + H - 14, 2.1, hit, f, rim);
  // três barras finas e a travessa (de perto)
  for (const [col, w] of [[CRC_INK, 6], [CRC_IRON, 3.4], [CRC_RIM, 1]]) {
    ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'butt';
    for (let i = 1; i <= 3; i++) { const xx = x0 + i * W / 4 - (w < 2 ? 1.2 : 0); poly(ctx, [[xx, y0], [xx, y0 + H]]); ctx.stroke(); }
    poly(ctx, [[x0, y0 + H * 0.56 - (w < 2 ? 1.2 : 0)], [x0 + W, y0 + H * 0.56 - (w < 2 ? 1.2 : 0)]]); ctx.stroke();
  }
  // o vidro fumê: dois reflexos inclinados
  ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, W, H); ctx.clip();
  ctx.fillStyle = `rgba(${CRC_GLASS_RGB},0.16)`; ctx.beginPath(); ctx.moveTo(x0 + W * 0.08, y0); ctx.lineTo(x0 + W * 0.3, y0); ctx.lineTo(x0 + W * 0.02, y0 + H * 0.5); ctx.lineTo(x0 - W * 0.2, y0 + H * 0.5); ctx.fill();
  ctx.fillStyle = 'rgba(255,248,230,0.1)'; ctx.beginPath(); ctx.moveTo(x0 + W * 0.36, y0); ctx.lineTo(x0 + W * 0.42, y0); ctx.lineTo(x0 + W * 0.1, y0 + H * 0.62); ctx.lineTo(x0 + W * 0.04, y0 + H * 0.62); ctx.fill();
  ctx.restore();
  // a moldura de latão (a lanterna é de latão; a gaiola da cabeça é ferro preto)
  ctx.strokeStyle = CRC_INK; ctx.lineWidth = 11; ctx.strokeRect(x0, y0, W, H);
  ctx.strokeStyle = CRC_BRASS_DEEP; ctx.lineWidth = 8; ctx.strokeRect(x0, y0, W, H);
  ctx.strokeStyle = CRC_BRASS; ctx.lineWidth = 4.4; ctx.strokeRect(x0, y0, W, H);
  ctx.strokeStyle = CRC_BRASS_HI; ctx.lineWidth = 1.4; poly(ctx, [[x0 - 2, y0 + H - 4], [x0 - 2, y0 - 2], [x0 + W - 8, y0 - 2]]); ctx.stroke();
  for (const [rx, ry] of [[x0, y0], [x0 + W, y0], [x0, y0 + H], [x0 + W, y0 + H]]) { ctx.fillStyle = CRC_INK; circle(ctx, rx, ry, 4.6); ctx.fill(); ctx.fillStyle = CRC_BRASS_HI; circle(ctx, rx - 0.8, ry - 0.8, 2.2); ctx.fill(); }
  ctx.restore();
}
// a cena da frente: a vinheta em volta do vidro (o palco não apaga), o rival sugado e a cela por dentro
FXD.crcXFront = {
  layer: 'front', life: 7,
  draw(ctx, e, age, env) {
    const M = env.M;
    if (!crcCineOn(M)) { e.life = age; return; }
    const f = crcCineF(env), A = M.fighters[M.cine.a], D = M.fighters[1 - M.cine.a], av = e.view, sd = M.cine.face;
    const L = av && av.extra && av.extra.lampAt ? av.extra.lampAt : [A.x - sd * 36, -236];
    const vig = clamp((f - 132) / 22, 0, 1) * (1 - clamp((f - 250) / 14, 0, 1));
    if (vig > 0.01) {
      // vinheta: só as bordas escurecem, em volta do vidro; o meio fica em cor cheia
      const r0 = lerp(520, 120, Ease.io(clamp((f - 132) / 30, 0, 1))), g = ctx.createRadialGradient(L[0], L[1], r0, L[0], L[1], r0 * 2.6 + 300);
      g.addColorStop(0, 'rgba(8,6,10,0)'); g.addColorStop(0.5, `rgba(8,6,10,${0.5 * vig})`); g.addColorStop(1, `rgba(8,6,10,${0.9 * vig})`);
      ctx.fillStyle = g; ctx.fillRect(L[0] - 4000, L[1] - 3000, 8000, 6000);
      crcGlow(ctx, L, 150, 0.5 * vig);
    }
    // sugado: riscos de luz do rival até a portinhola e ele encolhendo no caminho
    if (f > 148 && f < CRC_X_HIDE[0] + 6) {
      const u = clamp((f - 148) / 12, 0, 1);
      ctx.save(); ctx.lineCap = 'round'; ctx.globalAlpha = Math.sin(Math.PI * u);
      for (let i = 0; i < 6; i++) {
        const o = (i - 2.5) * 14, a = [D.x, D.y - 100 + o], b = [L[0], L[1] + o * 0.2];
        ctx.strokeStyle = i % 2 ? `rgba(${CRC_GLASS_RGB},0.8)` : 'rgba(255,255,255,0.8)'; ctx.lineWidth = 2;
        poly(ctx, [[lerp(a[0], b[0], u * 0.5), lerp(a[1], b[1], u * 0.5)], [lerp(a[0], b[0], Math.min(1, u * 0.5 + 0.4)), lerp(a[1], b[1], Math.min(1, u * 0.5 + 0.4))]]); ctx.stroke();
      }
      ctx.restore();
    }
    const cell = clamp((f - CRC_X_HIDE[0]) / 6, 0, 1) * (1 - clamp((f - (CRC_X_FINAL - 3)) / 3, 0, 1));
    if (cell > 0.01) crcXCell(ctx, L[0], L[1] + CRC_X_WIN_DY, f, cell, D);
  },
};

function crcXHit(x, y, dir, dmg) {
  crcHitCore(x, y, dir, dmg, 2.2, 2);
  crcSparks(x, y, 22, { dir: dir > 0 ? 0 : 180, spread: 220, speed: 760, w: 3 });
  crcAshes(x, y, 24, { dir: dir > 0 ? -10 : -170, spread: 120, speed: 520, size: 5 });
  Effects.spawn('ring', { p: [x, y], r0: 16, r1: 260, w: 9, color: CRC_GLASS_RGB, life: 0.36 });
  if (crcK4()) { Kairos.wave(x, y, { amp: 40, r: 520, life: 0.45 }); Kairos.debris('crcLink', x, y, 8, { speed: 700, size: 8, spread: 200, color: 0x34353c, life: 1.4 }); Kairos.debris('crcAsh', x, y, 10, { speed: 420, size: 7, spread: 260, color: 0x8d8a86, life: 1.6, floats: true }); }
  Camera.shake(18, 0.45);
}
Object.assign(FXP.hitTypes, {
  crcXHit: (x, y, dir, big, dmg) => crcXHit(x, y, dir, dmg),
  // batido na grade: as barras entortam
  crcXBars: (x, y, dir, big, dmg) => {
    crcHitCore(x, y, dir, dmg, 1.6, 2);
    crcSparks(x + dir * 20, y, 18, { dir: dir > 0 ? 180 : 0, spread: 200, speed: 620, w: 2.6 });
    crcChips(x + dir * 20, y, 8, dir > 0 ? -150 : -30);
    Camera.shake(12, 0.3);
  },
  // um palito riscado na parede da cela
  crcXMark: (x, y, dir, big, dmg) => {
    crcSparks(x, y, 6, { spread: 360, speed: 220, w: 1.8 });
    crcAshes(x, y - 10, 5, { dir: -90, spread: 80, speed: 120, size: 3 });
    if (crcK4()) { Kairos.shot('tap', { dir }); Kairos.light(x, y, [226, 190, 110], 180, 0.16, 0.6); }
    Camera.shake(4 + dmg * 0.12, 0.14);
  },
});

Object.assign(FXP.events, {
  // a cena nasce aqui; o gancho fica preso ao rival enquanto ele é recolhido
  crcXSetup(e, G) {
    const M = G.M, av = G.views[e.slot], D = M.fighters[e.target];
    Effects.spawn('crcXFront', { life: 7, view: av });
    if (av && av.chains) av.chains.pinF = () => (crcCineOn(M) && M.cine.f < CRC_X_HAUL[3][0] + 6 ? [D.x, D.y - 60] : null);
  },
  // os anos entram na conta: um palito de luz por ano em cima do rival
  crcXPena(e, G) {
    if (!e.pena) return;
    crcTag(e.px, e.py - 120, '+' + e.dmg, CRC_BRASS_HI, { pena: e.pena, size: 30 });
    Sound.sfx('crcPena', 1);
  },
});

Object.assign(Supreme.extra, {
  crcXHooked(e, G, A, D) {
    if (typeof Music !== 'undefined') Music.duck(0.35, 0.8);
    Sound.sfx('crcBind', 1);
    crcSparks(D.x, D.y - 100, 14, { spread: 360, speed: 460 });
    if (crcK4()) Kairos.grade({ sat: 0.82, tint: [0.96, 0.98, 1.06], contrast: 1.1 }, 2, 0.7);
  },
  // cada puxada: mão sobre mão
  crcXHaul(e, G, A, D) {
    Sound.sfx('crcXHaul', 1);
    crcDust(D.x, 5, 260); crcSparks(D.x - A.face * 30, -8, 5, { dir: -90, spread: 150, speed: 260, w: 1.8 });
    Effects.spawn('crcDragMark', { x: D.x - A.face * 10, len: A.face * 60 });
    if (crcK4()) Kairos.shot('bump', { dir: -A.face });
  },
  // a grade sobe do chão atrás do rival
  crcXGate(e, G, A, D) {
    Effects.spawn('crcBarsFx', { x: D.x + A.face * 124, w: 30, h: 330, n: 3, rise: 0.16, hold: 0.62, life: 0.9, bent: 0, dir: A.face });
    Effects.spawn('crcBarsFx', { x: D.x + A.face * 124, w: 190, h: 330, n: 7, rise: 0.16, hold: 0.62, life: 0.9, alpha: 0.9 });
    Sound.sfx('crcGate', 1); crcDust(D.x + A.face * 124, 8, 320); Camera.shake(6, 0.25);
  },
  // abre a portinhola: a luz sai e o palco continua aceso
  crcXLamp(e, G, A) {
    const av = G.views[A.slot], p = crcLampOf(av, A);
    Sound.sfx('crcXLamp', 1);
    crcAshes(p[0], p[1], 16, { spread: 360, speed: 220 });
    if (crcK4()) { Kairos.bloom(0.5, 1.6); Kairos.light(p[0], p[1], [226, 190, 110], 520, 2, 0.8); Kairos.grade('gold', 1.8, 0.35); }
  },
  crcXSuck(e, G, A, D) {
    Sound.sfx('crcXSuck', 1);
    if (crcK4()) Kairos.blur(D.x, D.y - 100, 0.35, 0.3);
  },
  // um palito: o risco na parede
  crcXTally(e, G, A) {
    const av = G.views[A.slot], p = crcLampOf(av, A);
    crcSparks(p[0] - 12, p[1] - 10, 3, { spread: 360, speed: 160, w: 1.6 });
  },
  // gira a chave: a portinhola bate
  crcXLock(e, G, A) {
    Sound.sfx('crcLock', 1);
    const av = G.views[A.slot], p = crcLampOf(av, A);
    Particles.burst(PT.STREAK, p[0], p[1], 8, { spread: 360, speed: 320, size: 2, life: 0.3, drag: 2, alpha: 0.9, rgb: CRC_BRASS_ARR });
  },
  crcXSpit(e, G, A, D) {
    ScreenFX.doFlash(0.35, '226,190,110');
    if (crcK4()) { Kairos.impactFrame(3, { ink: [11, 10, 12], paper: [226, 190, 110] }); Kairos.shot('final', { dir: -A.face }); }
    Effects.spawn('speedlines', { dir: -A.face, life: 0.3, n: 14, alpha: 0.4 });
  },
  // a música volta; ele conta as chaves
  crcXSettle(e, G, A) {
    if (typeof Music !== 'undefined') Music.duck(1, 1.2);
    if (crcK4()) Kairos.grade({ sat: 1, tint: [1, 1, 1], contrast: 1 }, 1, 0.8);
    Sound.sfx('crcKeys', 0.8);
  },
});
