// Flux: o supremo ECLIPSE DAS IRMÃS (CINE.flxEclipse), só desenho: o céu vira cosmos, Ikra sai de um espelho lunar, o
// Grande Sol e a Lua prendem o rival, a Lua cobre o Sol e tudo explode. A Ikra é a vista dela de verdade (molde do Puppet
// da seleção); sem CHARS.ikra a cena segue sem ela. O quadro vem de M.cine.f: replay e câmera lenta batem.
'use strict';
const FLX_X_SUN_R = 58, FLX_X_MOON_R = 56, FLX_X_SKY_Y = -334, FLX_X_OUT = 95, FLX_X_ECL_R = 70;
// o estado de apresentação da cena (de flxXSetup): onde estão as irmãs e o rival
const FLX_XS = { on: false, slot: 0, target: 1, cx: 0, side: 1, ax: 0, ix: 0, ikra: null };

// o quadro da cinemática (com a fração do quadro), ou −1 fora dela
function flxXFrame(env) {
  const M = env && env.M;
  if (!M || !M.cine || M.cine.id !== 'flxEclipse') return -1;
  return M.cine.f - 1 + (env.alpha === undefined ? 1 : env.alpha);
}
const flxXk = (f, a, b) => clamp((f - a) / (b - a), 0, 1);
// os astros: o Grande Sol acima da Flux, a Lua acima da Ikra; de 190 a FLX_X_FINAL − 12 correm para o ponto do eclipse
function flxXEclipsePt() { return [FLX_XS.cx, -330]; }
function flxXSunAt(f) {
  const s = [FLX_XS.ax + FLX_XS.side * FLX_X_OUT, FLX_X_SKY_Y], E = flxXEclipsePt(), u = Ease.io(flxXk(f, 190, FLX_X_FINAL - 12));
  return [lerp(s[0], E[0], u), lerp(s[1], E[1], u) - Math.sin(Math.PI * u) * 40];
}
function flxXMoonAt(f) {
  const s = [FLX_XS.ix - FLX_XS.side * FLX_X_OUT, FLX_X_SKY_Y], E = flxXEclipsePt(), u = Ease.io(flxXk(f, 190, FLX_X_FINAL - 12));
  return [lerp(s[0], E[0], u), lerp(s[1], E[1], u) - Math.sin(Math.PI * u) * 40];
}

// ---------- o cosmos ----------
const FLX_X_STARS = (() => { const rr = rng(7121), out = []; for (let i = 0; i < 140; i++) out.push([rr() * 2 - 1, rr(), 0.5 + rr() * 1.6, rr() * TAU]); return out; })();
function flxXCosmos(ctx, env, k, f) {
  const cam = env.cam, V = env.V;
  if (!cam || !V) return;
  const hw = V.w / 2 / cam.s + 60, hh = V.h / 2 / cam.s + 60, x0 = cam.x - hw, y0 = cam.y - hh, W = hw * 2, H = hh * 2;
  ctx.save(); ctx.globalAlpha = k;
  const g = ctx.createLinearGradient(0, y0, 0, y0 + H);
  g.addColorStop(0, '#05040c'); g.addColorStop(0.55, '#120c24'); g.addColorStop(1, '#2a1626');
  ctx.fillStyle = g; ctx.fillRect(x0, y0, W, H);
  // as nebulosas: ouro do lado da Flux, azul do lado da Ikra
  ctx.globalCompositeOperation = 'lighter';
  for (const [x, rgb] of [[FLX_XS.ax, '160,90,40'], [FLX_XS.ix, '50,80,170'], [FLX_XS.cx, '110,50,120']]) {
    const n = ctx.createRadialGradient(x, -260, 0, x, -260, 420);
    n.addColorStop(0, `rgba(${rgb},0.32)`); n.addColorStop(1, `rgba(${rgb},0)`);
    ctx.fillStyle = n; ctx.fillRect(x - 420, -680, 840, 840);
  }
  // as estrelas (presas ao céu: andam devagar com a câmera)
  for (const [u, v, s, ph] of FLX_X_STARS) {
    const x = cam.x * 0.85 + u * hw * 1.1, y = y0 + v * H * 0.9, tw = 0.45 + 0.55 * Math.sin(f * 0.11 + ph);
    ctx.fillStyle = `rgba(255,250,235,${0.75 * tw})`; ctx.fillRect(x - s / 2, y - s / 2, s, s);
    if (s > 1.7) { ctx.fillStyle = `rgba(255,250,235,${0.3 * tw})`; ctx.fillRect(x - s * 2, y - 0.4, s * 4, 0.8); ctx.fillRect(x - 0.4, y - s * 2, 0.8, s * 4); }
  }
  ctx.restore();
}

// ---------- o espelho lunar ----------
function flxXMirror(ctx, f, t) {
  const open = Ease.o(flxXk(f, 24, 40)) * (1 - Ease.i(flxXk(f, 262, 288)));
  if (open <= 0.01) return;
  const x = FLX_XS.ix, y = -150, H = 150, W = 78 * open;
  ctx.save();
  // a luz fria que vaza da fenda
  ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(x, y, 0, x, y, H * 1.4);
  g.addColorStop(0, `rgba(180,215,255,${0.45 * open})`); g.addColorStop(1, 'rgba(120,160,240,0)');
  ctx.fillStyle = g; circle(ctx, x, y, H * 1.4); ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
  // o vidro: um oval alto, o céu noturno lá dentro, o reflexo em diagonal
  ctx.beginPath(); ctx.ellipse(x, y, W, H, 0, 0, TAU);
  const gl = ctx.createLinearGradient(x - W, y - H, x + W, y + H);
  gl.addColorStop(0, 'rgba(40,60,110,0.9)'); gl.addColorStop(0.5, 'rgba(120,160,220,0.75)'); gl.addColorStop(1, 'rgba(30,40,80,0.9)');
  ctx.fillStyle = gl; ctx.fill();
  ctx.save(); ctx.clip();
  ctx.globalCompositeOperation = 'lighter';
  ctx.strokeStyle = 'rgba(235,245,255,0.55)'; ctx.lineWidth = 10;
  const sh = (t * 30) % (H * 3) - H * 1.5;
  ctx.beginPath(); ctx.moveTo(x - W, y + sh); ctx.lineTo(x + W, y + sh - W * 1.4); ctx.stroke();
  ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x - W, y + sh + 18); ctx.lineTo(x + W, y + sh + 18 - W * 1.4); ctx.stroke();
  ctx.restore();
  // a moldura: tinta, prata e os fios de safira; as pontas rasgadas em cima e embaixo
  ctx.beginPath(); ctx.ellipse(x, y, W, H, 0, 0, TAU);
  ctx.strokeStyle = '#0e1320'; ctx.lineWidth = 8; ctx.stroke();
  ctx.strokeStyle = '#d6e2f0'; ctx.lineWidth = 4; ctx.stroke();
  ctx.strokeStyle = 'rgba(45,95,168,0.9)'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.ellipse(x, y, W - 5, H - 5, 0, 0, TAU); ctx.stroke();
  for (const d of [-1, 1]) {
    const L = 26 + 10 * Math.sin(t * 3 + d);
    ctx.fillStyle = '#d6e2f0'; ctx.strokeStyle = '#0e1320'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x - 7, y + d * (H - 2)); ctx.lineTo(x, y + d * (H + L)); ctx.lineTo(x + 7, y + d * (H - 2)); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  ctx.restore();
}

// ---------- a Ikra ----------
// o roteiro: [quadro da cena, o que tocar, quadro de entrada]. '#ID' é golpe dela (CHARS.ikra.moves[ID].animId, como na
// lista de golpes) e o quadro é o do acerto; vale o primeiro nome que existir, e sem nenhum ela fica parada. Sai do espelho,
// olha a palma, golpeia nas batidas de prata (112, 144, 170), sobe no Eclipse Ascendente até o eclipse, para e salta de volta
const FLX_X_ISEQ = [[0, 'intro', 8], [50, 'fid.ikrGaze'], [112, '#HU #SF victory'], [144, '#HF #H victory'], [170, '#SF #SN fid.ikrSpin'], [198, '#KCU #LCD fid.ikrCloak'], [262, 'backdash']];
function flxXIkraAnim(C, s) {
  for (const w of s.split(' ')) {
    const mv = w[0] === '#' ? C.moves && C.moves[w.slice(1)] : null, a = mv ? mv.animId || mv.anim : w;
    if (typeof a === 'string' && C.anims[a]) return [a, mv && mv.s || 0];
  }
  return ['idle', 0];
}
// onde ela está: um passo para fora do espelho enquanto aparece, flutuando acima do chão, e de volta a ele no fim
function flxXIkraPos(f) {
  const y = f < 14 ? lerp(0, -16, Ease.o(f / 14)) : f < 80 ? lerp(-16, -54, Ease.sine(flxXk(f, 14, 80))) : f < FLX_X_FINAL + 8 ? -54 : lerp(-54, 0, Ease.sine(flxXk(f, FLX_X_FINAL + 8, 278)));
  const step = (1 - Ease.o(flxXk(f, 28, 48))) * 34 + Ease.i(flxXk(f, 262, 284)) * 34;
  return [FLX_XS.ix + FLX_XS.side * step, y];
}
// o boneco dela (no molde do Puppet da seleção): anda um passo da vista por quadro da cena
function flxXIkra(f, M) {
  if (typeof CHARS === 'undefined' || !CHARS.ikra || typeof makeFighterView === 'undefined') return null;
  let I = FLX_XS.ikra;
  if (!I) {
    const p = flxXIkraPos(f), seq = FLX_X_ISEQ.map(([g, s, a0]) => { const r = flxXIkraAnim(CHARS.ikra, s); return [g - r[1], r[0], a0 || 0]; });
    const F = { char: 'ikra', slot: FLX_XS.slot, x: p[0], y: p[1], vx: 0, vy: 0, face: -FLX_XS.side, st: 'idle', anim: 'idle', af: 0, aseq: 0, armorT: 0, hp: 1 };
    I = FLX_XS.ikra = { F, seq, view: makeFighterView(F, FLX_XS.slot), last: -1, seg: -1 };
    I.view.foe = M && M.fighters ? M.fighters[FLX_XS.target] : null;
  }
  const fi = Math.floor(f);
  if (fi === I.last) return I;
  // quadros pulados (captura, replay): anda até 12 deles para a mistura da vista assentar; voltando no tempo, só o atual
  const n = fi < I.last ? 1 : Math.min(fi - I.last, 12);
  for (let i = n - 1; i >= 0; i--) flxXIkraTick(I, fi - i);
  I.last = fi;
  return I;
}
function flxXIkraTick(I, f) {
  const F = I.F, Q = I.seq;
  let k = Q.length - 1;
  while (k > 0 && f < Q[k][0]) k--;
  // terminada a animação, volta ao parado (a vista mistura a troca)
  const [f0, name, a0] = Q[k], A = CHARS.ikra.anims[name], af = a0 + f - f0;
  const anim = A && (A.loop || af < A.len) ? name : 'idle';
  if (anim !== F.anim || k !== I.seg) { F.aseq++; I.seg = k; }
  F.anim = anim; F.af = anim === 'idle' ? 0 : af;
  const p = flxXIkraPos(f);
  F.vx = (p[0] - F.x) / DT; F.vy = (p[1] - F.y) / DT; F.x = p[0]; F.y = p[1];
  F.face = -FLX_XS.side;
  I.view.step(F, false);
}
// a meia-lua de safira sobre a palma da frente
function flxXHandMoon(ctx, S, t, k) {
  if (k < 0.05) return;
  const s = S.R.s, c = [S.hF[0], S.hF[1] - 16 * s - Math.sin(t * 2) * 2], R = 7 * s * k;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(c[0], c[1], 0, c[0], c[1], R * 3.5);
  g.addColorStop(0, 'rgba(143,208,255,0.6)'); g.addColorStop(1, 'rgba(143,208,255,0)');
  ctx.fillStyle = g; circle(ctx, c[0], c[1], R * 3.5); ctx.fill(); ctx.restore();
  ctx.beginPath(); ctx.arc(c[0], c[1], R, 0, TAU); ctx.arc(c[0] + R * 0.45 * -FLX_XS.side, c[1] - R * 0.2, R * 0.8, 0, TAU, true);
  ctx.fillStyle = '#8fd0ff'; ctx.fill('evenodd'); ctx.strokeStyle = '#0e1320'; ctx.lineWidth = 1.2 * s; ctx.stroke();
}
// se a vista dela lançar erro, a irmã fica ausente até o fim da cena (FLX_XS.ikra = false) e o quadro segue sem ela
function flxXIkraPaint(ctx, f, env, t) {
  if (f < 20 || f > 290 || FLX_XS.ikra === false) return;
  try { flxXIkraDraw(ctx, f, env, t); } catch (err) {
    FLX_XS.ikra = false; FLX_X_CANVAS = null;
    console.warn('Eclipse das Irmãs: a Ikra saiu da cena', err);
  }
}
function flxXIkraDraw(ctx, f, env, t) {
  const I = flxXIkra(f, env.M), a = Ease.o(flxXk(f, 30, 46)) * (1 - flxXk(f, 262, 282));
  if (!I || a <= 0.01 || !I.view.S) return;
  const S = I.view.S;
  const draw = c => {
    drawFighter(c, I.view, S, { time: t, frame: I.view.t, alpha: 1, M: null });
    flxXHandMoon(c, S, t, Ease.o(flxXk(f, 60, 76)) * (1 - flxXk(f, 110, 126)));
  };
  // pinta numa tela à parte e põe com transparência: aparecendo ou indo embora as peças não se veem umas pelas outras, e um
  // erro no meio do desenho dela não deixa estado preso na tela do jogo
  if (typeof document !== 'undefined' && ctx.getTransform) {
    const cv = flxXLayer(ctx), c2 = cv.getContext('2d');
    c2.setTransform(1, 0, 0, 1, 0, 0); c2.clearRect(0, 0, cv.width, cv.height);
    c2.setTransform(ctx.getTransform());
    draw(c2);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = a; ctx.drawImage(cv, 0, 0); ctx.restore();
  } else draw(ctx);
  // a luz de prata do espelho sobre ela enquanto sai
  const glow = (1 - flxXk(f, 40, 60)) * a;
  if (glow > 0.02) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const c = [S.hip[0], S.hip[1] - 40], g = ctx.createRadialGradient(c[0], c[1], 0, c[0], c[1], 150);
    g.addColorStop(0, `rgba(200,225,255,${0.5 * glow})`); g.addColorStop(1, 'rgba(200,225,255,0)');
    ctx.fillStyle = g; circle(ctx, c[0], c[1], 150); ctx.fill(); ctx.restore();
  }
}
let FLX_X_CANVAS = null;
function flxXLayer(ctx) {
  const W = ctx.canvas.width, H = ctx.canvas.height;
  if (!FLX_X_CANVAS) FLX_X_CANVAS = document.createElement('canvas');
  if (FLX_X_CANVAS.width !== W || FLX_X_CANVAS.height !== H) { FLX_X_CANVAS.width = W; FLX_X_CANVAS.height = H; }
  return FLX_X_CANVAS;
}

// ---------- o Grande Sol e a Lua ----------
function flxXDrawMoon(ctx, x, y, R, k) {
  if (!(R > 3)) return;
  ctx.save(); ctx.globalAlpha = k;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(x, y, R * 0.4, x, y, R * 2.4);
  g.addColorStop(0, 'rgba(170,210,255,0.45)'); g.addColorStop(1, 'rgba(170,210,255,0)');
  ctx.fillStyle = g; circle(ctx, x, y, R * 2.4); ctx.fill(); ctx.restore();
  // a lua inteira, apagada, e o crescente aceso por cima (a parte escura voltada para o Sol)
  const d = -FLX_XS.side;
  ctx.fillStyle = '#0e1320'; circle(ctx, x, y, R + 2.4); ctx.fill();
  const g0 = ctx.createRadialGradient(x, y, 0, x, y, R);
  g0.addColorStop(0, '#2a3550'); g0.addColorStop(1, '#141b2e');
  ctx.fillStyle = g0; circle(ctx, x, y, R); ctx.fill();
  ctx.beginPath(); ctx.arc(x, y, R, 0, TAU); ctx.arc(x - d * R * 0.42, y - R * 0.08, R * 0.9, 0, TAU, true);
  const g1 = ctx.createLinearGradient(x - R, y - R, x + R, y + R);
  g1.addColorStop(0, '#f2f6fc'); g1.addColorStop(0.5, '#d6e2f0'); g1.addColorStop(1, '#7d92b3');
  ctx.fillStyle = g1; ctx.fill('evenodd');
  // os frisos de safira dentro do crescente
  ctx.save(); ctx.clip('evenodd');
  ctx.strokeStyle = 'rgba(45,95,168,0.75)'; ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(x - d * R * (0.18 + i * 0.08), y, R * (0.86 - i * 0.12), 0, TAU); ctx.stroke(); }
  ctx.restore();
  ctx.strokeStyle = '#0e1320'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.arc(x, y, R, 0, TAU); ctx.stroke();
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(235,245,255,0.8)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(x, y, R - 2, d > 0 ? -0.9 : Math.PI - 0.6, d > 0 ? 0.6 : Math.PI + 0.9); ctx.stroke(); ctx.restore();
  ctx.restore();
}
// o eclipse: o disco negro, a coroa branca de serpentinas e o anel de diamante
function flxXDrawEclipse(ctx, x, y, R, f, t) {
  const k = Ease.o(flxXk(f, FLX_X_FINAL - 12, FLX_X_FINAL - 6)), rr = rng(4447);
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  // a coroa larga e as serpentinas de luz branca
  const g = ctx.createRadialGradient(x, y, R * 0.9, x, y, R * 3.2);
  g.addColorStop(0, `rgba(255,252,240,${k})`); g.addColorStop(0.18, `rgba(235,242,255,${0.6 * k})`); g.addColorStop(0.5, `rgba(200,215,255,${0.22 * k})`); g.addColorStop(1, 'rgba(180,200,255,0)');
  ctx.fillStyle = g; circle(ctx, x, y, R * 3.2); ctx.fill();
  for (let i = 0; i < 26; i++) {
    const a = i / 26 * TAU + rr() * 0.22, L = R * (0.7 + rr() * 1.9) * k * (1 + 0.12 * Math.sin(t * 4 + i)), w = R * (0.05 + rr() * 0.05);
    const c = Math.cos(a), s = Math.sin(a), bx = x + c * R * 0.96, by = y + s * R * 0.96, bend = (rr() - 0.5) * 0.5;
    const tx = bx + Math.cos(a + bend) * L, ty = by + Math.sin(a + bend) * L;
    ctx.fillStyle = `rgba(255,252,242,${0.5 * k})`;
    ctx.beginPath(); ctx.moveTo(bx - s * w, by + c * w); ctx.quadraticCurveTo(bx + c * L * 0.5, by + s * L * 0.5, tx, ty); ctx.quadraticCurveTo(bx + c * L * 0.5, by + s * L * 0.5, bx + s * w, by - c * w); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  // o disco negro e o fio de luz da borda
  ctx.fillStyle = '#040308'; circle(ctx, x, y, R); ctx.fill();
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  ctx.strokeStyle = `rgba(255,250,235,${k})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, R, 0, TAU); ctx.stroke();
  ctx.strokeStyle = `rgba(255,210,140,${0.5 * k})`; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(x, y, R + 3, 0, TAU); ctx.stroke();
  ctx.restore();
  // o anel de diamante: o último ponto de Sol que escapa antes da explosão
  const dk = flxXk(f, FLX_X_FINAL - 7, FLX_X_FINAL - 1);
  if (dk > 0) {
    const a = -Math.PI / 2 - 0.55 * FLX_XS.side, p = [x + Math.cos(a) * R, y + Math.sin(a) * R];
    ctx.save(); FXD.flxStar.draw(ctx, { p, r: 22 + 40 * dk, rot: 0.2, life: 1, rgb: '255,250,235' }, 0.25, null); ctx.restore();
  }
}

// ---------- a cena ----------
// o fundo (atrás de todos): o cosmos e o espelho
FXD.flxXSky = {
  layer: 'back', life: 6,
  draw(ctx, e, age, env) {
    const f = flxXFrame(env);
    if (f < 0) { e.life = age; return; }
    const t = env.time || 0, k = Ease.o(flxXk(f, 2, 22)) * (1 - Ease.sine(flxXk(f, 258, 290)));
    flxXCosmos(ctx, env, k, f);
    flxXAstros(ctx, f, t);
    flxXMirror(ctx, f, t);
    flxXIkraPaint(ctx, f, env, t);
  },
};
// o Grande Sol e a Lua ficam no céu, atrás de todos: no eclipse o rival aparece recortado contra a coroa
function flxXAstros(ctx, f, t) {
  if (f >= FLX_X_FINAL) return;
  const sp = flxXSunAt(f), mp = flxXMoonAt(f);
  if (f >= FLX_X_FINAL - 12) { const E = flxXEclipsePt(); flxXDrawEclipse(ctx, E[0], E[1], FLX_X_ECL_R, f, t); return; }
  const sunK = Ease.back(flxXk(f, 50, 80)), moonK = Ease.back(flxXk(f, 64, 94)), grow = 1 + 0.2 * Ease.io(flxXk(f, 190, FLX_X_FINAL - 12));
  if (sunK > 0) flxDrawSun(ctx, sp[0], sp[1], { r: FLX_X_SUN_R * sunK * grow, kind: FLX_K_SEED, t: t * 0.7, rot: t * 0.3, vx: 0, vy: 0, heat: 0.6, seed: 991 });
  if (moonK > 0) flxXDrawMoon(ctx, mp[0], mp[1], FLX_X_MOON_R * moonK * grow, Math.min(1, moonK));
}
// a frente: os fios de moldar, as órbitas e os feixes
FXD.flxXFore = {
  layer: 'front', life: 6,
  draw(ctx, e, age, env) {
    const f = flxXFrame(env);
    if (f < 0) { e.life = age; return; }
    const t = env.time || 0, M = env.M, D = M.fighters[1 - M.cine.a];
    const G0 = typeof G !== 'undefined' ? G : null, av = G0 && G0.views ? G0.views[M.cine.a] : null;
    const vc = [D.x, D.y - 110];
    const sp = flxXSunAt(f), mp = flxXMoonAt(f);
    // as órbitas em volta do rival preso
    const ok = flxXk(f, 80, 96) * (1 - flxXk(f, FLX_X_FINAL - 4, FLX_X_FINAL));
    if (ok > 0) flxXOrbits(ctx, vc, t, ok);
    // os fios de moldar: das mãos dela ao Sol nascendo, e da Ikra à Lua
    if (av && av.S && f >= 50 && f < 96) flxThreadTo(ctx, sp[0], sp[1], av.S.hF, t, '255,214,120');
    if (av && av.S && f >= 50 && f < 96) flxThreadTo(ctx, sp[0], sp[1], av.S.hB, t + 1, '255,214,120');
    const iv = FLX_XS.ikra && FLX_XS.ikra.view;
    if (iv && iv.S && f >= 64 && f < 110) flxThreadTo(ctx, mp[0], mp[1], iv.S.hF, t, '190,220,255');
    // os feixes das batidas
    for (let k = 0; k < FLX_X_BEAMS.length; k++) {
      const fb = FLX_X_BEAMS[k][0], u = (f - (fb - 4)) / 14;
      if (u < 0 || u > 1) continue;
      flxXBeamDraw(ctx, k % 2 ? mp : sp, vc, u, k % 2 === 1);
    }
  },
};
function flxXOrbits(ctx, c, t, k) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
  for (const [rx, ry, rot, rgb, sp] of [[120, 40, 0.25, '255,206,110', 1.6], [110, 36, -0.3, '190,220,255', -1.9]]) {
    ctx.strokeStyle = `rgba(${rgb},${0.7 * k})`; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.ellipse(c[0], c[1], rx, ry, rot, 0, TAU); ctx.stroke();
    // a conta que gira na órbita
    const a = t * sp, px = c[0] + Math.cos(a) * rx * Math.cos(rot) - Math.sin(a) * ry * Math.sin(rot), py = c[1] + Math.cos(a) * rx * Math.sin(rot) + Math.sin(a) * ry * Math.cos(rot);
    ctx.fillStyle = `rgba(${rgb},${k})`; circle(ctx, px, py, 5); ctx.fill();
    ctx.fillStyle = `rgba(255,255,255,${k})`; circle(ctx, px, py, 2.2); ctx.fill();
  }
  ctx.restore();
}
// um feixe de batida: cresce do astro até o rival em 4 quadros, segura e afina
function flxXBeamDraw(ctx, a, b, u, silver) {
  const grow = Ease.o(Math.min(1, u * 3.5)), w = 26 * (u < 0.3 ? 1 : 1 - (u - 0.3) / 0.7);
  if (w <= 0.5) return;
  const x = lerp(a[0], b[0], grow), y = lerp(a[1], b[1], grow);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
  for (const [m, col] of [[2, silver ? 'rgba(120,170,255,0.3)' : 'rgba(255,140,50,0.3)'], [1, silver ? 'rgba(200,225,255,0.8)' : 'rgba(255,206,110,0.85)'], [0.36, 'rgba(255,255,250,0.95)']]) {
    ctx.strokeStyle = col; ctx.lineWidth = w * m; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(x, y); ctx.stroke();
  }
  ctx.restore();
}

// ---------- os eventos da cena ----------
Object.assign(FXP.events, {
  flxXSetup(e) {
    Object.assign(FLX_XS, { on: true, slot: e.slot, target: e.target, cx: e.cx, side: e.side, ax: e.ax, ix: e.ix });
    FLX_XS.ikra = null;
  },
});
Object.assign(MVFX_SFX, { flxXCallFx: ['flxCall', 0.7], flxXBeamFx: ['flxPlasma', 0.6] });
Object.assign(FXP.moves, {
  // o chamado: as duas mãos sobem e a luz se junta acima delas
  flxXCallFx(F, view) {
    const S = view.S, c = [(S.hF[0] + S.hB[0]) / 2, Math.min(S.hF[1], S.hB[1]) - 30];
    Effects.spawn('flxHeat', { p: c, r0: 140, r1: 10, life: 0.4 });
    Effects.spawn('flxFan', { p: c, face: 1, n: 14, r: 160, spread: 360, life: 0.35 });
    if (view.extra) view.extra.cape.flare(0.2);
  },
  // o feixe de abertura (o que prende o rival e começa a cena)
  flxXBeamFx(F, view) {
    const h = view.S.hF;
    Effects.spawn('flxBeam', { p: h.slice(), dir: F.face, L: 320, w: 22, life: 0.26 });
    Effects.spawn('flxStar', { p: h.slice(), r: 40, life: 0.22 });
  },
});
Object.assign(Supreme.extra, {
  // o céu escurece num cosmos (a cena inteira mora nos dois efeitos)
  flxXDark() {
    Effects.spawn('flxXSky', { life: 6 });
    Effects.spawn('flxXFore', { life: 6 });
    ScreenFX.darkTarget = 0.2;
    Sound.sfx('flxConverge', 0.7);
  },
  // o espelho se rasga
  flxXMirror() {
    const p = [FLX_XS.ix, -150];
    Effects.spawn('flxStar', { p, r: 70, rgb: '200,225,255', life: 0.3 });
    Particles.burst(PT.SHARD, p[0], p[1], 14, { dir: -90, spread: 360, speed: 420, size: 6, life: 0.7, drag: 1.4, grav: 600, spin: 16, rgb: [210, 230, 255] });
    Sound.sfx('flxMirror', 0.9);
  },
  // Flux molda o Grande Sol
  flxXSun() {
    const p = flxXSunAt(50);
    Effects.spawn('flxHeat', { p, r0: 160, r1: 20, life: 0.5 });
    Sound.sfx('flxSunBorn', 1); Sound.sfx('flxChoir', 0.6);
    Camera.shake(4, 0.3);
  },
  // Ikra ergue a Lua
  flxXMoon() {
    const p = flxXMoonAt(64);
    Effects.spawn('flxHeat', { p, r0: 150, r1: 20, rgb: '200,225,255', life: 0.5 });
    Sound.sfx('flxMoonHit', 0.6);
  },
  // um feixe (ouro nas batidas pares, prata nas ímpares): o clarão de partida no astro
  flxXBeam(e) {
    const k = e.o ? e.o.k : 0, p = k % 2 ? flxXMoonAt(FLX_X_BEAMS[k][0]) : flxXSunAt(FLX_X_BEAMS[k][0]);
    Effects.spawn('flxStar', { p, r: 46, rgb: k % 2 ? '200,225,255' : '255,206,110', life: 0.2 });
    Sound.sfx(k % 2 ? 'flxRing' : 'flxPlasma', 0.45);
  },
  // os astros correm um para o outro
  flxXCollide() {
    Sound.sfx('flxConverge', 1);
    Camera.shake(6, 0.6);
  },
  // o Eclipse Total
  flxXEclipse() {
    ScreenFX.darkTarget = 0.6;
    Sound.sfx('flxEclipse', 1);
    if (typeof Music !== 'undefined' && Music.duck) Music.duck(0.15, 0.4);
  },
  // a explosão do eclipse (o golpe final é o acerto flxXFinal, com o som dele)
  flxXBurst() {
    const p = flxXEclipsePt();
    Effects.spawn('flxNovaBurst', { x: p[0], y: p[1], r: 210, hyper: true, life: 1.3 });
    Effects.spawn('flxNovaSmoke', { x: p[0], y: p[1], r: 220, life: 1.6 });
    Effects.spawn('flxHeat', { p, r0: 40, r1: 620, life: 0.7, rgb: '255,250,235' });
    Effects.spawn('flxHeat', { p, r0: 30, r1: 520, life: 0.6, rgb: '190,220,255' });
    Particles.burst(PT.EMBER, p[0], p[1], 40, { dir: -90, spread: 360, speed: 900, size: 4, life: 1.1, drag: 1.4, grav: -30, alpha: 1, rgb: [255, 236, 190] });
    Particles.burst(PT.SHARD, p[0], p[1], 18, { dir: -90, spread: 360, speed: 800, size: 6, life: 0.9, drag: 1.2, grav: 700, spin: 18, rgb: [210, 230, 255] });
    ScreenFX.darkTarget = 0.2;
    ScreenFX.doFlash(0.8, '255,250,235');
    flxTag(p[0], p[1] - 200, 'ECLIPSE TOTAL', '#fff4d6', 34);
    if (typeof Kairos !== 'undefined') { Kairos.light(p[0], p[1], [255, 248, 230], 900, 0.8, 1); if (Kairos.wave) Kairos.wave(p[0], p[1], { amp: 48, r: 900, life: 0.9 }); }
  },
  // o cosmos se desfaz e Ikra volta para o espelho
  flxXFade() {
    ScreenFX.darkTarget = 0.3;
    Sound.sfx('flxMirror', 0.4);
  },
  // o fim: a poeira de ouro e prata que cai
  flxXSettle() {
    for (const [x, rgb] of [[FLX_XS.ax, '255,206,110'], [FLX_XS.ix, '200,225,255']]) flxMotesAt(x, -260, 14, 90, 120, rgb, 300);
    FLX_XS.on = false;
  },
});
