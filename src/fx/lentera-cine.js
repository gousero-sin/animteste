// Lentera: o supremo A ÚLTIMA CENA. A lamparina cresce até ser a única luz do mundo: o palco vira uma tela de pano
// iluminada por trás, com a moldura de folhas recortadas e as fileiras de figuras em sombra, e os dois lutadores viram
// silhuetas (o desenho inteiro deles, passado num canvas próprio e pintado de tinta: vale para qualquer rival). O boneco
// luta em quatro sombras, cada uma maior que a anterior. Ele sopra a chama: um segundo de escuro, só a brasa. A luz volta
// junto com o golpe. O roteiro está em moves/lentera-special.js (CINE.ltrCena).
'use strict';

const ltrXOn = M => !!M && !!M.cine && M.cine.id === 'ltrCena';
const ltrXFr = env => env.M.cine.f + (env.alpha || 0);
// a altura das quatro sombras e a do golpe final
const LTR_X_TALL = [150, 230, 340, 500], LTR_X_LASTH = 640;
// a tela acesa: abre em 14 quadros, some no sopro, volta no golpe e se dissolve na vênia
function ltrXLight(f) {
  if (f < LTR_X_BLOW) return Ease.o(clamp(f / 14, 0, 1));
  if (f < LTR_X_FINAL) return 1 - clamp((f - LTR_X_BLOW - 3) / 7, 0, 1);
  return 1 - Ease.io(clamp((f - LTR_X_FINAL - 16) / 20, 0, 1));
}

// ---------- a tela ----------
function ltrXScreen(ctx, e, f, a) {
  const cx = e.cx, y = -230, fl = 1 + 0.02 * Math.sin(f * 0.7);
  const g = ctx.createRadialGradient(cx, y, 30, cx, y, 980 * fl);
  g.addColorStop(0, '#fff3cf'); g.addColorStop(0.2, '#ffd98a'); g.addColorStop(0.5, '#e8963c'); g.addColorStop(0.78, '#8a3f16'); g.addColorStop(1, '#1c0d12');
  ctx.globalAlpha = a; ctx.fillStyle = g; ctx.fillRect(cx - 1700, -1300, 3400, 1700);
  // a trama do pano e as ondas de quem o toca
  ctx.strokeStyle = 'rgba(110,50,16,0.13)'; ctx.lineWidth = 1.4;
  ctx.beginPath(); for (let i = -30; i <= 30; i++) { ctx.moveTo(cx + i * 44, -1000); ctx.lineTo(cx + i * 44 + Math.sin(f * 0.06 + i) * 5, 0); } ctx.stroke();
  // o tronco de bananeira onde as figuras ficam espetadas: o chão da tela
  ctx.fillStyle = '#2a1410'; ctx.fillRect(cx - 1700, 0, 3400, 500); ctx.fillStyle = '#5a2c14'; ctx.fillRect(cx - 1700, 0, 3400, 9);
}
// as fileiras de figuras dos dois lados e as duas folhas da moldura
function ltrXCast(ctx, e, f, a) {
  ctx.globalAlpha = a;
  for (const s of [-1, 1]) {
    for (let i = 0; i < 9; i++) {
      const h = 150 + i * 26, x = e.cx + s * (430 + i * 62), w = h * 0.62, sway = Math.sin(f * 0.05 + i * 0.9) * 0.025;
      ctx.save(); ctx.translate(x, 4); ctx.rotate(sway * s); ltrTrace(ctx, ltrShapePts({ id: 'SN', wall: 0 }, [-w / 2, -h, w, h], -s));
      ctx.fillStyle = `rgba(28,13,16,${0.5 + i * 0.055})`; ctx.fill('nonzero'); ctx.restore();
    }
    const base = [e.cx + s * 372, 12], tilt = s * 0.05 + Math.sin(f * 0.04) * 0.008;
    ctx.save(); ltrXLeaf(ctx, base, Math.sin(tilt), -Math.cos(tilt), 4.1); ctx.restore();
  }
}
// a folha da moldura em sombra, com a árvore vazada mostrando a luz
function ltrXLeaf(ctx, base, ux, uy, k) {
  const at = (p, q) => [base[0] + (ux * p - uy * q) * k, base[1] + (uy * p + ux * q) * k];
  ltrDSoft(ctx, LTR_LEAF_SHAPE.map(p => at(p[0], p[1])), '#1c0d10', null);
  ltrDFill(ctx, [at(10, -1.6), at(10, 1.6), at(58, 0.5), at(58, -0.5)], '#f0a94e', null);
  for (const [p, b, up] of [[18, 15, 7], [27, 18, 8], [36, 16, 8], [45, 12, 8], [54, 7, 7]]) for (const d of [-1, 1]) ltrDCurve(ctx, at(p, d), at(p + 1, d * b * 0.7), at(p + up, d * b), '#f0a94e', 1.7 * k);
}

// ---------- as sombras que lutam ----------
// a sombra i: nasce no boneco, recua, cresce e se atira sobre o rival no quadro do golpe
function ltrXGiant(ctx, A, D, tip, i, f, a) {
  const hitF = i < 4 ? LTR_X_HITS[i] : LTR_X_FINAL, from = i < 4 ? hitF - 16 : hitF - 2, to = hitF + (i < 4 ? 15 : 24);
  if (f < from || f > to) return;
  const H = i < 4 ? LTR_X_TALL[i] : LTR_X_LASTH, dir = A.face, up = clamp((f - from) / (hitF - from), 0, 1), out = clamp((to - f) / 9, 0, 1);
  const grow = 0.45 + 0.55 * Ease.o(up), lunge = f < hitF ? -Math.sin(up * Math.PI) * 60 : Ease.o(clamp((f - hitF) / 4, 0, 1)) * 34;
  const h = H * grow, w = h * 0.86, x = lerp(tip[0], D.x - dir * w * 0.36, Ease.io(up)) + dir * lunge, lean = dir * (f < hitF ? -0.16 * Math.sin(up * Math.PI) : 0.16 * out);
  ctx.save();
  ctx.globalAlpha = a * out; ctx.translate(x, 6); ctx.rotate(lean);
  const polys = ltrShapePts({ id: i === 2 ? 'H' : 'SN', wall: 0 }, [-w / 2, -h, w, h], dir);
  // a penumbra: duas cópias maiores e mais fracas, depois a tinta
  ctx.lineJoin = 'round'; ltrTrace(ctx, polys);
  for (const [lw, al] of [[34, 0.12], [18, 0.2]]) { ctx.strokeStyle = `rgba(28,13,16,${al})`; ctx.lineWidth = lw * (H / 340); ctx.stroke(); }
  ctx.fillStyle = '#140a10'; ctx.fill('nonzero'); ctx.strokeStyle = '#140a10'; ctx.lineWidth = H * 0.035; ctx.stroke();
  if (i !== 2) ltrShadowCuts(ctx, { id: 'SN', wall: 0 }, [-w / 2, -h, w, h], dir, { hot: 0.95, pale: false });
  ctx.restore();
}

// ---------- as silhuetas dos dois ----------
const LTR_X_CV = 720, LTR_X_SPAN = 720;
let ltrXPad = null;
function ltrXPadOf() {
  if (ltrXPad) return ltrXPad;
  if (typeof document === 'undefined' || !document.createElement) return null;
  const cv = document.createElement('canvas'); cv.width = LTR_X_CV; cv.height = LTR_X_CV;
  const g = cv.getContext && cv.getContext('2d');
  return g ? (ltrXPad = { cv, g }) : null;
}
function ltrXSilhouettes(ctx, env, cx, a) {
  const pad = ltrXPadOf(), G = GAME.G;
  if (!pad || !env.skels || a < 0.02) return;
  const g = pad.g, k = LTR_X_CV / LTR_X_SPAN, x0 = cx - LTR_X_SPAN / 2, y0 = -LTR_X_SPAN + 60;
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, LTR_X_CV, LTR_X_CV);
  g.setTransform(k, 0, 0, k, -x0 * k, -y0 * k);
  for (let i = 0; i < 2; i++) { g.save(); drawFighter(g, G.views[i], env.skels[i], env); g.restore(); }
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-in'; g.fillStyle = '#170b10'; g.fillRect(0, 0, LTR_X_CV, LTR_X_CV);
  ctx.globalAlpha = a; ctx.drawImage(pad.cv, x0, y0, LTR_X_SPAN, LTR_X_SPAN); ctx.globalAlpha = 1;
}

FXD.ltrXScene = {
  layer: 'back', life: 6,
  draw(ctx, e, age, env) {
    if (!ltrXOn(env.M)) { e.life = age; return; }
    const f = ltrXFr(env), a = ltrXLight(f), A = env.M.fighters[e.slot], D = env.M.fighters[1 - e.slot], v = GAME.G.views[e.slot];
    if (a > 0.01) { ltrXScreen(ctx, e, f, a); ltrXCast(ctx, e, f, a); }
    const tip = v && v.S ? ltrVTip(v.S).tip : [A.x, A.y - 200];
    for (let i = 0; i < 5; i++) ltrXGiant(ctx, A, D, tip, i, f, Math.max(a, i === 4 ? 0.9 : 0));
    // a lamparina, enorme, atrás da tela
    if (a > 0.01) { ctx.globalAlpha = a; ctx.translate(e.cx, -330); ctx.scale(1.9, 1.9); ltrDLamp(ctx, 0, 0, { t: f, sway: Math.sin(f * 0.05) * 0.05, lit: a, pale: false }); }
  },
};
FXD.ltrXFront = {
  layer: 'front', life: 6,
  draw(ctx, e, age, env) {
    if (!ltrXOn(env.M)) { e.life = age; return; }
    const f = ltrXFr(env), a = ltrXLight(f), dark = f > LTR_X_BLOW && f < LTR_X_FINAL ? clamp((f - LTR_X_BLOW - 3) / 7, 0, 1) : 0;
    ltrXSilhouettes(ctx, env, e.cx, f < LTR_X_FINAL ? Math.max(a, dark) : a);
    if (dark <= 0) return;
    // um segundo de escuro: só a brasa do pavio, o fio de fumaça e o contorno frio dos dois
    ctx.fillStyle = `rgba(7,6,14,${0.965 * dark})`; ctx.fillRect(e.cx - 1900, -1500, 3800, 2100);
    const x = e.cx, y = -322, beat = 0.7 + 0.3 * Math.sin(f * 0.5), late = clamp((f - LTR_X_FINAL + 12) / 12, 0, 1);
    const g = ctx.createRadialGradient(x, y, 1, x, y, 46 + 60 * late);
    g.addColorStop(0, `rgba(255,170,80,${0.95 * dark})`); g.addColorStop(0.2, `rgba(240,90,30,${0.55 * beat * dark})`); g.addColorStop(1, 'rgba(160,30,10,0)');
    ctx.fillStyle = g; circle(ctx, x, y, 46 + 60 * late); ctx.fill();
    ctx.strokeStyle = `rgba(150,150,175,${0.35 * dark})`; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x, y - 8);
    for (let i = 1; i < 12; i++) ctx.lineTo(x + Math.sin(f * 0.09 + i * 0.7) * i * 3, y - 8 - i * 17);
    ctx.stroke();
    // os olhos do contador e do boneco pegam a brasa
    const v = GAME.G.views[e.slot];
    if (!v || !v.S) return;
    const H = ltrVHead(v.S), p = H.at(0.06 * v.S.R.hr, 0.68 * v.S.R.hr), Q = v.extra && v.extra.pup ? ltrPupAt(v.extra, v.S).at(28, 6) : p;
    ctx.fillStyle = `rgba(255,190,100,${dark * (0.55 + 0.45 * late)})`; for (const q of [p, Q]) { circle(ctx, q[0], q[1], 2.6); ctx.fill(); }
  },
};

Object.assign(Supreme.extra, {
  ltrCenaAbre(e, G, A, D) {
    const cx = (A.x + D.x) / 2;
    Effects.spawn('ltrXScene', { cx, slot: A.slot }); Effects.spawn('ltrXFront', { cx, slot: A.slot });
    if (typeof Music !== 'undefined') Music.duck(0.3, 0.6);
    Sound.sfx('ltrFlameUp', 1, { pitch: 0.6 }); Sound.sfx('ltrMotif', 1); Sound.sfx('ltrSticks', 0.8);
    if (ltrK4()) Kairos.grade({ sat: 1.08, tint: [1.08, 1, 0.88], contrast: 1.08 }, 3.4, 0.4);
  },
  // o sopro: a chama morre e a música some
  ltrCenaSopro(e, G, A) {
    if (typeof Music !== 'undefined') Music.duck(0.04, 0.9);
    Sound.sfx('ltrBreath', 1); Sound.sfx('ltrSnuff', 0.9);
    Effects.spawn('ltrSnuff', { x: A.x + A.face * 50, y: -150 });
  },
  ltrCenaFim() { Sound.sfx('ltrFlameUp', 1, { pitch: 0.8 }); if (ltrK4()) Kairos.bloom(0.6, 0.6); },
  ltrCenaVenia() { if (typeof Music !== 'undefined') Music.duck(1, 0.8); Sound.sfx('ltrMotif', 0.7, { pitch: 0.75 }); },
});
