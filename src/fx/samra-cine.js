// Samra: o supremo O Deserto Muda de Lugar. O dia vira poente; três camadas de dunas sobem no horizonte com o grão correndo
// na crista. Quando ela abaixa a mão, a parede desaba em QUATRO ondas — e a cada onda o horizonte fica mais baixo, porque a
// areia que caiu era dele. Depois, silêncio e vento: um monte enterra o rival até o peito, um fio de areia escorre, e o
// pedido de licença faz a duna inteira cuspir.
'use strict';

const smrXOn = M => M && M.cine && M.cine.id === 'smrDeserto';
const smrXF = env => env.M.cine.f + (env.alpha || 0);
const smrXWaves = () => SMR_X_WAVES.map(w => w[0]);
// quanto do horizonte ainda está de pé (sobe na abertura; cada onda leva um quarto)
function smrXWall(f) {
  let w = f < 4 ? 0 : Ease.o(Math.min(1, (f - 4) / 52));
  for (const g of smrXWaves()) w -= 0.225 * clamp((f - g + 16) / 26, 0, 1);
  return Math.max(0, w) * (f > SMR_X_FINAL + 30 ? Math.max(0, 1 - (f - SMR_X_FINAL - 30) / 26) : 1);
}
const smrXDusk = f => clamp((f - 2) / 24, 0, 1) * clamp((SMR_X_LEN - f) / 34, 0, 1);

// uma camada: crista de senos, face de sombra em S e a areia que corre na linha de luz
function smrXLayer(ctx, cx, q, H, t, C) {
  if (H < 6) return;
  const X0 = -1300, X1 = 1300, y = x => -H * (0.6 + 0.27 * Math.sin(x * C.k + C.p) + 0.13 * Math.sin(x * C.k * 2.3 + C.p * 1.7)) - 4, pts = [];
  for (let x = X0; x <= X1; x += 26) pts.push([cx + x, y(x)]);
  poly(ctx, [[cx + X0, 8]].concat(pts, [[cx + X1, 8]])); ctx.closePath();
  const g = ctx.createLinearGradient(0, -H, 0, 6); g.addColorStop(0, C.hi); g.addColorStop(0.5, C.mid); g.addColorStop(1, C.lo); ctx.fillStyle = g; ctx.fill();
  // sombras próprias: em cada crista, o lado de sotavento escurece
  ctx.fillStyle = C.sh;
  for (let x = X0 + 40; x < X1 - 40; x += 13) {
    if (!(y(x) < y(x - 13) && y(x) <= y(x + 13))) continue;
    const top = y(x), w = 0.55 / C.k; ctx.beginPath(); ctx.moveTo(cx + x, top);
    for (let s = 0; s <= w; s += 26) ctx.lineTo(cx + x + s, y(x + s));
    ctx.quadraticCurveTo(cx + x + w * 0.5, top * 0.3, cx + x - w * 0.35, 4); ctx.bezierCurveTo(cx + x - w * 0.1, top * 0.35, cx + x + w * 0.4, top * 0.62, cx + x, top); ctx.fill();
  }
  ctx.strokeStyle = C.line; ctx.lineWidth = 3; poly(ctx, pts); ctx.stroke();
  ctx.strokeStyle = C.rim; ctx.lineWidth = 2.4; poly(ctx, pts.map(p => [p[0], p[1] + 3])); ctx.stroke();
  // os grãos correndo na crista e o fio que o vento arranca
  const r = rng(31 + q * 7); ctx.fillStyle = C.rim;
  for (let i = 0; i < 80; i++) { const x = X0 + ((r() * 2600 + t * (3 + r() * 4)) % 2600), o = r(), s = 1.6 + r() * 2.2; ctx.fillRect(cx + x, y(x) - o * o * 20 + (i % 3 ? 0 : 7), s * 1.8, s); }
}
const SMR_XL = [
  { k: 0.0042, p: 0.6, hi: '#b8705a', mid: '#8a4a48', lo: '#5a2c38', sh: 'rgba(58,24,44,0.5)', rim: '#ffcf94', line: '#401c2a' },
  { k: 0.0058, p: 2.3, hi: '#d99a5e', mid: '#ae6440', lo: '#6e3830', sh: 'rgba(74,30,34,0.5)', rim: '#ffe0a4', line: '#40201e' },
  { k: 0.0075, p: 4.4, hi: '#efc582', mid: '#c98648', lo: '#7e4628', sh: 'rgba(92,44,24,0.52)', rim: '#fff3cf', line: '#3a1c12' },
];
// a onda de areia: uma parede com crista que tomba e lábio, no sentido side
function smrXWaveShape(ctx, x, side, H, t, front) {
  const q = (a, b) => [x + side * a * H, -b * H], out = catmullPts([q(-2.6, 0), q(-1.6, 0.28), q(-0.8, 0.74), q(-0.15, 1), q(0.3, 0.96), q(0.56, 0.7), q(0.36, 0.72), q(0.16, 0.5), q(0.22, 0.2), q(0.5, 0)], 4);
  ctx.save(); poly(ctx, out.concat([q(0.5, -0.03), q(-2.6, -0.03)])); ctx.closePath();
  const g = ctx.createLinearGradient(0, -H, 0, 4); g.addColorStop(0, '#fbe9bd'); g.addColorStop(0.45, '#dfae6a'); g.addColorStop(1, '#94562a');
  ctx.globalAlpha = front ? 0.9 : 1; ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = '#3a1c12'; ctx.lineWidth = 4; poly(ctx, out); ctx.stroke();
  ctx.strokeStyle = 'rgba(110,60,26,0.55)'; ctx.lineWidth = 2.6; for (let i = 1; i < 6; i++) { const b = i / 6; poly(ctx, catmullPts([q(-2.2 + b * 0.4, b * 0.12), q(-0.9, b * 0.6), q(-0.05, b * 0.92), q(0.14, b * 0.62)], 4)); ctx.stroke(); }
  const r = rng((t * 7) | 0); for (let i = 0; i < 46; i++) { const p = q(-0.4 + r() * 1.5, r() * 1.2), s = 2 + r() * 4; ctx.fillStyle = i % 3 ? '#fbe9bd' : '#a8743a'; ctx.fillRect(p[0], p[1], s, s); }
  ctx.restore();
}
// onde a onda k está agora (−1 a 1 em volta do rival; null fora do tempo)
const smrXWaveAt = (f, g) => (f < g - 16 || f > g + 15 ? null : (f - g) / 16);

FXD.smrXScene = {
  layer: 'back', life: 7,
  draw(ctx, e, age, env) {
    if (!smrXOn(env.M)) { e.life = age; return; }
    const f = smrXF(env), d = smrXDusk(f), w = smrXWall(f), s = e.side;
    const g = ctx.createLinearGradient(0, -900, 0, 20); g.addColorStop(0, `rgba(38,20,48,${0.94 * d})`); g.addColorStop(0.55, `rgba(150,68,62,${0.92 * d})`); g.addColorStop(1, `rgba(244,176,106,${0.92 * d})`);
    ctx.fillStyle = g; ctx.fillRect(e.cx - 1700, -1200, 3400, 1206);
    // o sol baixo, que a parede encobre
    const sx = e.cx - s * 210, sy = -250 - (1 - d) * 60; ctx.globalAlpha = d;
    const h = ctx.createRadialGradient(sx, sy, 40, sx, sy, 260); h.addColorStop(0, 'rgba(255,226,160,0.75)'); h.addColorStop(1, 'rgba(255,190,110,0)'); ctx.fillStyle = h; circle(ctx, sx, sy, 260); ctx.fill();
    ctx.fillStyle = '#ffe9b8'; circle(ctx, sx, sy, 62); ctx.fill();
    ctx.globalAlpha = Math.min(1, d * 1.2);
    SMR_XL.forEach((C, q) => smrXLayer(ctx, e.cx, q, [520, 385, 240][q] * Math.max(q ? 0 : 0.14, w), f, C));
    ctx.globalAlpha = 1;
    // as ondas pares passam por trás do rival; as ímpares, por diante
    smrXWaves().forEach((q, k) => { const u = smrXWaveAt(f, q); if (u !== null && k % 2 === 0) smrXWaveShape(ctx, e.cx + s * u * 900, s, (190 + k * 26) * Math.min(1, (1.1 - Math.abs(u)) * 3), f, false); });
  },
};
// o monte que enterra o rival até o peito
function smrXMound(ctx, cx, f) {
  const up = Ease.o(clamp((f - 150) / 16, 0, 1)), gone = clamp((f - SMR_X_FINAL) / 5, 0, 1), H = 92 * up * (1 - gone);
  if (H < 2) return;
  const tr = f > 240 ? Math.sin(f * 2.4) * Math.min(3, (f - 240) * 0.16) : 0, y = u => -H * Math.pow(Math.cos(clamp(u, -1, 1) * Math.PI / 2), 1.35), pts = [];
  for (let i = -16; i <= 16; i++) pts.push([cx + tr + i / 16 * 152, y(i / 16) + (Math.abs(i) < 3 ? 5 - Math.abs(i) : 0)]);
  poly(ctx, [[cx - 160, 5]].concat(pts, [[cx + 160, 5]])); ctx.closePath();
  const g = ctx.createLinearGradient(0, -H, 0, 4); g.addColorStop(0, '#fbe9bd'); g.addColorStop(0.45, '#e2b26e'); g.addColorStop(1, '#94562a'); ctx.fillStyle = g; ctx.fill();
  ctx.save(); ctx.clip();
  ctx.fillStyle = 'rgba(110,58,30,0.5)'; ctx.beginPath(); ctx.moveTo(cx + 12, -H - 6); ctx.bezierCurveTo(cx + 60, -H * 0.6, cx - 10, -H * 0.4, cx - 40, 6); ctx.lineTo(cx + 210, 6); ctx.lineTo(cx + 210, -H); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(120,70,30,0.45)'; ctx.lineWidth = 1.8; for (let q = 1; q < 6; q++) { const l = pts.map((p, i) => [p[0], p[1] * (1 - q * 0.16) + Math.sin(i * 1.1 + q * 2) * 2]); poly(ctx, l); ctx.stroke(); }
  // os fios que escorrem (o único movimento do silêncio)
  const r = rng(5); ctx.fillStyle = '#fff3cf'; for (let i = 0; i < 44; i++) { const side = i % 2 ? 1 : -1, u = (r() + f * (0.006 + r() * 0.008)) % 1; ctx.fillRect(cx + side * u * 146, y(u) - 1 + r() * 5, 2.8, 2.4); }
  ctx.restore();
  ctx.strokeStyle = '#3a1c12'; ctx.lineWidth = 3.4; poly(ctx, pts); ctx.stroke(); ctx.strokeStyle = '#fff3cf'; ctx.lineWidth = 2; poly(ctx, pts.slice(2, 15).map(p => [p[0], p[1] + 3.4])); ctx.stroke();
}
FXD.smrXFront = {
  layer: 'front', life: 7,
  draw(ctx, e, age, env) {
    if (!smrXOn(env.M)) { e.life = age; return; }
    const f = smrXF(env), s = e.side, d = smrXDusk(f);
    smrXWaves().forEach((q, k) => { const u = smrXWaveAt(f, q); if (u !== null && k % 2) smrXWaveShape(ctx, e.cx + s * u * 900, s, (170 + k * 26) * Math.min(1, (1.1 - Math.abs(u)) * 3), f, true); });
    smrXMound(ctx, e.cx, f);
    // o vento: riscos longos e baixos, só no silêncio
    if (f > 164 && f < SMR_X_FINAL) { const r = rng(77); ctx.strokeStyle = '#fbe9bd'; ctx.lineCap = 'round'; for (let i = 0; i < 16; i++) { const x = e.cx - 800 + ((r() * 1600 + f * (7 + r() * 6)) % 1600), y = -8 - r() * 250; ctx.globalAlpha = 0.34 * d; ctx.lineWidth = 1.4 + r() * 1.6; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 40, y - 5, x + 90 + r() * 60, y + 2); ctx.stroke(); } }
  },
};

Object.assign(FXP.hitTypes, {
  smrXFinal: (x, y, dir, big, dmg) => {
  smrHitCore(x, y, dir, dmg, 2, 2);
  Effects.spawn('smrColumn', { x, h: 420, w: 92, life: 0.8 }); for (const k of [-1, 1]) Effects.spawn('smrColumn', { x: x + k * 110, h: 210, w: 44, life: 0.6 });
  smrGrit(x, -20, 60, -90, { spread: 150, speed: 1300, size: 6, life: 1.4 }); smrPuff(x, 18, 0, { size: 34, reach: 380, life: 1.2 });
  Camera.shake(20, 0.6); ScreenFX.doFlash(0.45, '255,236,196');
  if (smrK4()) { Kairos.shot('final', { dir }); Kairos.debris('smrClod', x, -30, 16, { speed: 1100, size: 12, spread: 170, color: 0xd9ac68, life: 1.8 }); }
  },
});
Object.assign(FXP.events, {
  smrXSetup(e) { for (const type of ['smrXScene', 'smrXFront']) Effects.spawn(type, { life: 7, cx: e.cx, side: e.side, ax: e.ax }); },
});
Object.assign(Supreme.extra, {
  smrXRise(e, G, A) { if (typeof Music !== 'undefined' && Music.duck) Music.duck(0.25, 5); Sound.sfx('smrXRise', 1); smrPuff(A.x, 14, 0, { size: 24, reach: 260, life: 1 }); Camera.shake(6, 0.9); },
  smrXHush(e) { void e; Sound.sfx('smrSong', 0.7, { pitch: 0.7 }); },
  smrXDrop(e, G, A) { const v = G.views && G.views[A.slot], h = smrHand(v); smrArcAt(h[0] - A.face * 50, h[1] - 30, A.face, 78, -90, 40, 20, { life: 0.3 }); Sound.sfx('smrFall', 1, { pitch: 0.75 }); if (smrK4()) Kairos.shot('bump', { dir: A.face }); },
  smrXWave(e) { const k = (e.o && e.o.k) || e.k || 0; Sound.sfx('smrFall', 0.75, { pitch: 1.05 - k * 0.09 }); Camera.shake(8 + k * 3, 0.35); },
  smrXBury(e, G, A, D) { if (D) { smrPuff(D.x, 14, 0, { size: 24, reach: 220, life: 1 }); smrGrit(D.x, -60, 20, -90, { spread: 160, speed: 420 }); } Sound.sfx('smrSink', 1); Sound.sfx('smrWind', 0.9); },
  smrXStep(e, G, A) { Effects.spawn('smrPrint', { x: A.x, face: A.face, life: 1.4 }); Sound.sfx('smrStep', 0.9, { pitch: 0.8 }); },
  smrXAsk(e, G, A) { Sound.sfx('smrSift', 0.7); void A; },
  smrXBlast(e, G, A) { smrPuff(A.x, 8, -A.face, { size: 18, reach: 160 }); },
  smrXSettle(e, G, A) { if (typeof Music !== 'undefined' && Music.duck) Music.duck(1, 1.2); smrGrit(A.x + A.face * 90, -300, 26, 90, { spread: 120, speed: 160, size: 3, life: 0.7 }); Sound.sfx('smrSift', 0.6); },
});
