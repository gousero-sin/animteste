// Ikra: o supremo, Galeria do Infinito Solar-Lunar (só apresentação). A ponta do pé toca o chão e o palco vira um LAGO DE
// ESPELHO NEGRO sob um céu de estrelas (a lua do lado dela, o sol do lado da irmã); dois ESPELHOS em arco sobem do lago e
// cercam o rival, cada um com a galeria infinita dentro (molduras que se repetem até o ponto de fuga, alternando prata e
// ouro porque um espelho reflete o outro). No da esquerda brilha a própria Ikra em prata; no da direita acende a gêmea
// FLUX, a Deusa do Sol: a lutadora real, com a vista do motor dela e as animações dela (o molde do Puppet da seleção e
// o parágrafo "Como desenhar" de docs/multigods/gemeas-folha-comum.md), sem cópia à mão. As duas cortam de
// espelho em espelho em ziguezague (prata e ouro); no fim Ikra fecha a mão, os espelhos trincam e desabam em estilhaços
// de luz lunar e solar sobre o rival.
'use strict';

const ikrXOn = M => !!(M && M.cine && M.cine.id === 'ikrGaleria');
const ikrXF = env => env.M.cine.f + (env.alpha || 0);
const IKR_X_W = 170, IKR_X_H = 360, IKR_X_DEPTH = 7;
const IKR_X_GOLD_RGB = '255,206,110', IKR_X_SUN_RGB = '255,170,70';
let ikrXLast = null;

// ---------- o céu e o lago ----------
const IKR_X_STARS = (() => {
  const rr = rng(40417), out = [];
  for (let i = 0; i < 170; i++) { const v = rr(); out.push({ x: (rr() - 0.5) * 3000, y: -30 - v * 700, r: 1.4 + rr() * 2.6, ph: rr() * TAU, big: rr() < 0.12 }); }
  return out;
})();
function ikrXSky(ctx, e, a, t) {
  const cx = e.cx, sd = e.side;
  ctx.save(); ctx.globalAlpha *= a;
  const g = ctx.createLinearGradient(0, -760, 0, 0);
  g.addColorStop(0, '#010208'); g.addColorStop(0.5, '#050a1d'); g.addColorStop(0.85, '#0d1838'); g.addColorStop(1, '#1d2d58');
  ctx.fillStyle = g; ctx.fillRect(cx - 2600, -1600, 5200, 1600);
  // os dois lados do céu: o azul da lua (dela) e o ouro do sol (da irmã)
  const moon = [cx - sd * 660, -300], sun = [cx + sd * 570, -280];
  ikrDGlow(ctx, sun, 520, 0.38, IKR_X_SUN_RGB);
  ikrDGlow(ctx, moon, 460, 0.32, IKR_MOON_RGB);
  for (const st of IKR_X_STARS) {
    const tw = 0.4 + 0.6 * Math.sin(t * 0.06 + st.ph);
    if (st.big) ikrDGlow(ctx, [cx + st.x, st.y], 14, 0.4 * tw, IKR_LIGHT_RGB);
    ikrDStar(ctx, cx + st.x, st.y, st.r * (st.big ? 2.6 : 1.2), (0.35 + 0.6 * tw) * (st.big ? 1 : 0.8));
  }
  // a lua crescente ao longe e o sol velado
  ctx.save(); ctx.globalAlpha *= 0.75;
  ikrDCrescentPath(ctx, moon[0], moon[1], 52, sd > 0 ? 0.3 : Math.PI - 0.3, 0.86, 0.36);
  ctx.fillStyle = 'rgba(214,232,250,0.85)'; ctx.fill();
  ctx.restore();
  const sg = ctx.createRadialGradient(sun[0], sun[1], 8, sun[0], sun[1], 52);
  sg.addColorStop(0, 'rgba(255,244,184,0.8)'); sg.addColorStop(0.6, 'rgba(255,157,46,0.45)'); sg.addColorStop(1, 'rgba(217,72,20,0)');
  ctx.fillStyle = sg; circle(ctx, sun[0], sun[1], 52); ctx.fill();
  ctx.restore();
}
function ikrXLakeBase(ctx, e, a, t) {
  const cx = e.cx;
  ctx.save(); ctx.globalAlpha *= a;
  const g = ctx.createLinearGradient(0, 0, 0, 700);
  g.addColorStop(0, '#0d1834'); g.addColorStop(0.12, '#060a18'); g.addColorStop(1, '#010206');
  ctx.fillStyle = g; ctx.fillRect(cx - 2600, 0, 5200, 1200);
  // as estrelas refletidas tremem na horizontal
  for (const st of IKR_X_STARS) {
    if (st.y < -700) continue;
    const tw = 0.4 + 0.6 * Math.sin(t * 0.06 + st.ph), y = -st.y * 0.55;
    ikrDStar(ctx, cx + st.x + Math.sin(t * 0.08 + y * 0.05) * 3, y, st.r * 0.9, (0.15 + 0.35 * tw) * (1 - y / 700));
  }
  // a linha do horizonte: o fio de prata da superfície
  ctx.globalCompositeOperation = 'lighter';
  const hg = ctx.createLinearGradient(cx - 1400, 0, cx + 1400, 0);
  hg.addColorStop(0, 'rgba(143,208,255,0)'); hg.addColorStop(0.5, 'rgba(216,240,255,0.6)'); hg.addColorStop(1, 'rgba(255,206,110,0)');
  ctx.fillStyle = hg; ctx.fillRect(cx - 1400, -1.5, 2800, 3);
  ctx.restore();
}

// ---------- os espelhos ----------
function ikrXArch(ctx, m, H, W) {
  const L = m - W / 2, R = m + W / 2, ys = -H + W * 0.55;
  ctx.beginPath(); ctx.moveTo(L, 0); ctx.lineTo(L, ys);
  ctx.quadraticCurveTo(L, -H + W * 0.1, m, -H); ctx.quadraticCurveTo(R, -H + W * 0.1, R, ys);
  ctx.lineTo(R, 0); ctx.closePath();
}
function ikrXMetal(ctx, m, H, gold) {
  const g = ctx.createLinearGradient(m, -H, m, 0);
  if (gold) { g.addColorStop(0, '#ffe9a6'); g.addColorStop(0.45, '#d8a33a'); g.addColorStop(1, '#7a4f16'); }
  else { g.addColorStop(0, '#f4f8ff'); g.addColorStop(0.45, '#b4c4dc'); g.addColorStop(1, '#5d7193'); }
  return g;
}
// o vidro e a galeria infinita dentro dele (as molduras alternam: o espelho da frente reflete o outro)
function ikrXGlass(ctx, m, gold, glow, ck, t) {
  const H = IKR_X_H, W = IKR_X_W, vp = [m, -H * 0.47];
  const g = ctx.createLinearGradient(m, -H, m, 0);
  if (gold) { g.addColorStop(0, '#3b2614'); g.addColorStop(1, '#0d0805'); } else { g.addColorStop(0, '#182642'); g.addColorStop(1, '#060a15'); }
  ikrXArch(ctx, m, H, W); ctx.fillStyle = g; ctx.fill();
  ikrDGlow(ctx, vp, 150, 0.35 + glow * 0.5, gold ? IKR_X_GOLD_RGB : IKR_MOON_RGB);
  for (let i = 1; i <= IKR_X_DEPTH; i++) {
    const q = Math.pow(0.76, i) * (1 - 0.45 * ck), alt = (i % 2 === 1) !== gold;
    ctx.save(); ctx.translate(vp[0], vp[1]); ctx.scale(q, q); ctx.translate(-vp[0], -vp[1]);
    ikrXArch(ctx, m, H, W);
    ctx.fillStyle = 'rgba(0,0,0,0.13)'; ctx.fill();
    ctx.globalAlpha *= 0.85 * Math.pow(0.8, i);
    ctx.strokeStyle = IKR_INK; ctx.lineWidth = 9; ctx.stroke();
    ctx.strokeStyle = ikrXMetal(ctx, m, H, alt); ctx.lineWidth = 5; ctx.stroke();
    ctx.restore();
  }
  // o brilho que corre no vidro
  const run = ((t * 0.004) % 1.6) - 0.3;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const sx = m - W / 2 + W * run;
  ikrDFill(ctx, [[sx, -H], [sx + 34, -H], [sx - 60, 0], [sx - 94, 0]], 'rgba(255,255,255,0.06)', null);
  ctx.restore();
}
// as trincas (Ikra fecha a mão): do centro para as bordas
function ikrXCracks(ctx, m, ck, seed) {
  if (ck <= 0) return;
  const rr = rng(seed), c = [m + (rr() - 0.5) * 30, -IKR_X_H * 0.5];
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (let i = 0; i < 11; i++) {
    const a0 = i / 11 * TAU + rr() * 0.4, L = (120 + rr() * 140) * Ease.o(ck), pts = [c];
    let x = c[0], y = c[1], a = a0;
    for (let j = 1; j <= 4; j++) { a += (rr() - 0.5) * 0.7; x += Math.cos(a) * L / 4; y += Math.sin(a) * L / 4; pts.push([x, y]); }
    ctx.strokeStyle = 'rgba(8,10,20,0.8)'; ctx.lineWidth = 2.6; poly(ctx, pts); ctx.stroke();
    ctx.strokeStyle = 'rgba(244,250,255,0.95)'; ctx.lineWidth = 1.2; poly(ctx, pts); ctx.stroke();
  }
  ctx.restore();
}
// um espelho inteiro: sobe do lago (k), vidro com a galeria, a figura dentro, a moldura e as trincas
function ikrXMirror(ctx, m, gold, k, o, figure) {
  if (k <= 0.001) return;
  const H = IKR_X_H, W = IKR_X_W;
  ctx.save();
  ctx.beginPath(); ctx.rect(m - W, -H - 60, W * 2, H + 60); ctx.clip();
  ctx.translate(0, (1 - Ease.o(k)) * (H + 20));
  ctx.save();
  ikrXArch(ctx, m, H, W); ctx.clip();
  ikrXGlass(ctx, m, gold, o.glow, o.ck, o.t);
  if (figure) figure(ctx);
  ctx.restore();
  // a moldura: tinta larga, metal e o fio de luz
  ikrXArch(ctx, m, H, W);
  ctx.strokeStyle = IKR_INK; ctx.lineWidth = 15; ctx.lineJoin = 'round'; ctx.stroke();
  ctx.strokeStyle = ikrXMetal(ctx, m, H, gold); ctx.lineWidth = 9; ctx.stroke();
  ctx.strokeStyle = gold ? 'rgba(255,244,200,0.9)' : 'rgba(240,250,255,0.9)'; ctx.lineWidth = 1.6;
  ikrXArch(ctx, m, H - 6, W - 14); ctx.stroke();
  // o ornamento do topo: a meia-lua (dela) ou o disco solar (da irmã)
  const top = [m, -H - 16];
  if (gold) {
    ikrDGlow(ctx, top, 40, 0.5 + o.glow * 0.4, IKR_X_GOLD_RGB);
    ctx.fillStyle = '#f3c45a'; circle(ctx, top[0], top[1], 10); ctx.fill();
    ctx.strokeStyle = IKR_INK; ctx.lineWidth = 2.4; ctx.stroke();
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + o.t * 0.02; ctx.strokeStyle = '#d8a33a'; ctx.lineWidth = 2.4; poly(ctx, [[top[0] + Math.cos(a) * 13, top[1] + Math.sin(a) * 13], [top[0] + Math.cos(a) * 19, top[1] + Math.sin(a) * 19]]); ctx.stroke(); }
  } else {
    ikrDGlow(ctx, top, 40, 0.5 + o.glow * 0.4);
    ikrDCrescentPath(ctx, top[0], top[1], 13, -Math.PI / 2, 0.8, 0.4);
    ctx.fillStyle = '#e8f2ff'; ctx.fill(); ctx.strokeStyle = IKR_INK; ctx.lineWidth = 2.4; ctx.stroke();
  }
  ctx.save(); ikrXArch(ctx, m, H, W); ctx.clip(); ikrXCracks(ctx, m, o.ck, o.seed); ctx.restore();
  ctx.restore();
}

// ---------- a Flux (a gêmea dourada): a vista real dela, no molde do Puppet da seleção ----------
// Nada de cópia à mão: um F de enfeite com char 'flux', a vista do motor dela (makeFighterView) e as animações reais dela
// tocadas no compasso da cena, então a irmã do espelho é a mesma lutadora da seleção, com o corpo inteiro se mexendo. Se a
// Flux não estiver no elenco, a cinemática segue sem ela. Só desenho: a simulação não sabe que ela existe.
// [quadro da cena, animação]: ela acende com o halo, golpeia nos cortes dela (100, 132, 164, 196: o ativo cai no corte),
// converge no X com a Ikra (216), ergue a coroa enquanto a irmã fecha a mão (252) e fica de pé na vitória
const IKR_X_SISTER_PLAN = [[58, 'fid.flxHalo'], [90, 'mv.SF'], [119, 'mv.HF'], [151, 'mv.H'], [186, 'mv.SU'], [208, 'mv.SB'], [234, 'fid.flxCrown'], [270, 'victory']];
const IKR_X_SISTER_CAP = 400;
const ikrXSisterOk = () => typeof CHARS !== 'undefined' && !!CHARS.flux && typeof makeFighterView === 'function';
function ikrXSisterMake(x, face, slot) {
  const F = { char: 'flux', slot, x, y: 0, vx: 0, vy: 0, face, st: 'idle', anim: 'idle', af: 0, aseq: 0, armorT: 0, hp: 1 };
  return { F, view: makeFighterView(F, slot), f: 0 };
}
function ikrXSisterPlay(F, anim) {
  if (!CHARS.flux.anims[anim]) return;
  F.anim = anim; F.af = 0; F.aseq++;
}
// um quadro da cena = um passo da vista (o mesmo passo do Puppet), em qualquer ritmo de desenho
function ikrXSisterStep(P) {
  const F = P.F, hit = IKR_X_SISTER_PLAN.find(k => k[0] === P.f);
  if (hit) ikrXSisterPlay(F, hit[1]);
  if (F.anim !== 'idle') {
    F.af++;
    const A = CHARS.flux.anims[F.anim];
    if (!A || (!A.loop && F.af >= A.len + 40)) { F.anim = 'idle'; F.af = 0; F.aseq++; }
  }
  P.view.step(F, false);
  P.f++;
}
// a irmã é enfeite: se a vista da Flux lançar erro (ao nascer, no passo ou no desenho), ela fica ausente até o fim da
// cena (e.sister = false) e a cinemática segue sem ela
function ikrXSisterLost(e, err) {
  e.sister = false;
  if (typeof console !== 'undefined' && console.warn) console.warn('Supremo da Ikra: a Flux do espelho saiu da cena', err);
}
function ikrXSisterSync(e, st) {
  if (e.sister === false || !ikrXSisterOk()) return null;
  try {
    if (!e.sister) e.sister = ikrXSisterMake(e.mR, -e.side, st.A.slot ? 0 : 1);
    const P = e.sister, to = Math.min(Math.floor(st.f), IKR_X_SISTER_CAP);
    while (P.f <= to) ikrXSisterStep(P);
    return P;
  } catch (err) { ikrXSisterLost(e, err); return null; }
}
// a Flux inteira no espelho de ouro (a luz da cena dá o alcance: some e acende)
function ikrXSisterDraw(ctx, P, env, a) {
  const S = P && P.view && P.view.S;
  if (!S || a < 0.02) return;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(0, -4);
  drawFighter(ctx, P.view, S, { time: env.time, frame: P.view.t, alpha: 1, M: null });
  ctx.restore();
  ikrDGlow(ctx, ikrDMix(S.hip, S.neck, 0.6), 120 * (S.R ? S.R.s : 1), 0.22 * a, IKR_X_GOLD_RGB);
}
// desenha com a pilha do canvas vigiada: conta os save() abertos durante draw e, se ele lançar no meio, fecha os que
// ficaram abertos (senão o recorte do espelho e a câmera vazariam para o resto do quadro); devolve o erro ou null
function ikrXGuarded(ctx, draw) {
  const keys = ['save', 'restore'], own = keys.map(k => (Object.prototype.hasOwnProperty.call(ctx, k) ? ctx[k] : null));
  const save = ctx.save, restore = ctx.restore;
  let depth = 0;
  ctx.save = function () { depth++; return save.apply(this, arguments); };
  ctx.restore = function () { if (depth > 0) depth--; return restore.apply(this, arguments); };
  try { draw(); return null; } catch (err) {
    for (; depth > 0; depth--) restore.call(ctx);
    return err;
  } finally {
    keys.forEach((k, i) => { if (own[i]) ctx[k] = own[i]; else delete ctx[k]; });
  }
}
function ikrXSisterPaint(ctx, e, P, env, a) {
  if (e.sister === false) return;
  const err = ikrXGuarded(ctx, () => ikrXSisterDraw(ctx, P, env, a));
  if (err) ikrXSisterLost(e, err);
}
// a Ikra de luz dentro do espelho dela: a vista dela mesma, deslocada para o espelho, fria e translúcida
function ikrXIkraLight(ctx, view, env, dx, a) {
  const S = view && view.S, look = view && view.C && view.C.look;
  if (!S || !look || a < 0.02) return;
  ikrDGlow(ctx, [S.hip[0] + dx, S.hip[1] - 50], 150, 0.4 * a);
  for (const pass of [0, 1]) {
    ctx.save(); ctx.translate(dx, 0);
    ctx.globalAlpha *= pass ? a * 0.3 : a * 0.8;
    if (pass) ctx.globalCompositeOperation = 'lighter';
    look.drawBack(ctx, S, view, env); look.drawBody(ctx, S, view, env); look.drawFront(ctx, S, view, env);
    ctx.restore();
  }
}

// ---------- a cena ----------
function ikrXState(e, env) {
  const f = ikrXF(env), M = env.M;
  const a = f < 2 ? 0 : f < 18 ? Ease.o((f - 2) / 16) : f < 264 ? 1 : Math.max(0, 1 - (f - 264) / 26);
  const rise = f >= IKR_X_FINAL ? 0 : Ease.o(clamp((f - 14) / 20, 0, 1));
  const li = f < 36 ? 0.2 * rise : 0.2 + 0.6 * Ease.o(clamp((f - 36) / 10, 0, 1));
  const lf = f < 58 ? 0 : Ease.o(clamp((f - 58) / 12, 0, 1));
  const ck = clamp((f - (IKR_X_FINAL - 12)) / 12, 0, 1);
  const flareI = f >= 36 && f < 52 ? 1 - (f - 36) / 16 : 0, flareF = f >= 58 && f < 76 ? 1 - (f - 58) / 18 : 0;
  return { f, M, a, rise, li, lf, ck, flareI, flareF, A: M.fighters[M.cine.a] };
}
function ikrXMirrors(ctx, e, env, st, lake) {
  const av = e.G ? e.G.views[st.A.slot] : null, t = env.frame;
  ikrXMirror(ctx, e.mL, false, st.rise, { glow: st.li + st.flareI, ck: st.ck, t, seed: 811 },
    c => ikrXIkraLight(c, av, env, e.mL - st.A.x, st.li * (lake ? 0.6 : 1)));
  const sis = ikrXSisterSync(e, st);
  ikrXMirror(ctx, e.mR, true, st.rise, { glow: st.lf + st.flareF, ck: st.ck, t, seed: 977 },
    sis ? c => ikrXSisterPaint(c, e, sis, env, st.lf) : null);
  if (!lake) for (const [m, fl, rgb] of [[e.mL, st.flareI, IKR_LIGHT_RGB], [e.mR, st.flareF, IKR_X_GOLD_RGB]]) if (fl > 0) ikrDGlow(ctx, [m, -IKR_X_H * 0.5], 260, fl, rgb);
}
FXD.ikrXScene = {
  layer: 'back', life: 7,
  draw(ctx, e, age, env) {
    const M = env.M;
    if (!ikrXOn(M)) { e.life = age; return; }
    const st = ikrXState(e, env), t = env.frame;
    if (st.a <= 0) return;
    ikrXSky(ctx, e, st.a, t);
    ikrXLakeBase(ctx, e, st.a, t);
    // o lago reflete os espelhos e a Ikra
    ctx.save(); ctx.globalAlpha *= st.a * 0.3; ctx.scale(1, -1);
    ikrXMirrors(ctx, e, env, st, true);
    ctx.restore();
    const av = e.G ? e.G.views[st.A.slot] : null;
    if (av && av.S && av.C.look) {
      ctx.save(); ctx.scale(1, -1); ctx.globalAlpha *= st.a * 0.22;
      av.C.look.drawBack(ctx, av.S, av, env); av.C.look.drawBody(ctx, av.S, av, env); av.C.look.drawFront(ctx, av.S, av, env);
      ctx.restore();
    }
    ctx.save(); ctx.globalAlpha *= st.a;
    ikrXMirrors(ctx, e, env, st, false);
    ctx.restore();
  },
};

// ---------- os cortes de espelho em espelho ----------
// a lâmina viaja do espelho de origem ao outro passando pelo rival no quadro do corte; o risco fica e some devagar,
// então os cortes seguidos desenham o ziguezague de prata e ouro
FXD.ikrXCut = {
  layer: 'front', life: 1.6,
  draw(ctx, e, age) {
    const fr = age * 60, u = clamp(fr / e.T, 0, 1), x = lerp(e.x0, e.x1, u), y = lerp(e.y0, e.y1, u);
    const fade = 1 - clamp((fr - e.T) / 70, 0, 1), core = e.gold ? '255,244,200' : '240,250,255', edge = e.gold ? IKR_X_SUN_RGB : IKR_MOON_RGB;
    if (fade <= 0) return;
    const dx = e.x1 - e.x0, dy = e.y1 - e.y0, L = Math.hypot(dx, dy) || 1, ang = Math.atan2(dy, dx);
    ctx.save(); ctx.lineCap = 'round'; ctx.globalCompositeOperation = 'lighter';
    // o risco que fica
    ctx.strokeStyle = `rgba(${edge},${0.5 * fade})`; ctx.lineWidth = 8 * fade + 2; poly(ctx, [[e.x0, e.y0], [x, y]]); ctx.stroke();
    ctx.strokeStyle = `rgba(${core},${0.9 * fade})`; ctx.lineWidth = 2.2; poly(ctx, [[e.x0, e.y0], [x, y]]); ctx.stroke();
    // a cabeça: a meia-lua de luz (prata dela, ouro da irmã) com o rastro quente
    if (u < 1) {
      const tail = Math.max(0, u - 120 / L);
      ctx.strokeStyle = `rgba(${core},0.95)`; ctx.lineWidth = 7; poly(ctx, [[lerp(e.x0, e.x1, tail), lerp(e.y0, e.y1, tail)], [x, y]]); ctx.stroke();
      ikrDGlow(ctx, [x, y], 70, 0.9, edge);
      ctx.globalCompositeOperation = 'source-over';
      ikrDCrescentPath(ctx, x, y, 26, ang, 0.8, 0.38);
      ctx.fillStyle = e.gold ? '#ffe39a' : '#eef6ff'; ctx.fill('evenodd');
      ctx.strokeStyle = IKR_INK; ctx.lineWidth = 2; ctx.stroke();
    }
    ctx.restore();
  },
};
// as inclinações dos oito cortes (alternam: o leque de prata e ouro que cruza o rival)
const IKR_X_SLOPES = [0.36, -0.3, 0.22, -0.42, 0.3, -0.22, 0.44, -0.34];
function ikrXCutSpawn(e, D, who, slope) {
  const src = who ? e.mR : e.mL, dst = who ? e.mL : e.mR, yv = D.y - 105, xv = D.x, dir = Math.sign(dst - src) || 1;
  const yAt = x => clamp(yv + slope * (x - xv), -IKR_X_H + 40, -40);
  const x0 = src + dir * IKR_X_W * 0.3, x1 = dst - dir * IKR_X_W * 0.3, L = Math.abs(x1 - x0), uv = clamp(Math.abs(xv - x0) / L, 0.2, 0.9);
  Effects.spawn('ikrXCut', { x0, y0: yAt(x0), x1, y1: yAt(x1), T: 5 / uv, gold: !!who, life: 1.6 });
  Effects.spawn('ring', { p: [x0, yAt(x0)], r0: 10, r1: 90, w: 4, squash: 1.6, color: who ? IKR_X_GOLD_RGB : IKR_LIGHT_RGB, life: 0.22 });
}
// o recolher: a luz da galeria corre para o rival quando ela fecha a mão
FXD.ikrXGather = {
  layer: 'front', life: 0.3,
  draw(ctx, e, age, env) {
    const k = Ease.i2(Math.min(1, age / e.life)), [tx, ty] = fxPos(e, env), rr = rng(e.seed);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
    for (let i = 0; i < 36; i++) {
      const m = i % 2 ? e.mR : e.mL, sx = m + (rr() - 0.5) * IKR_X_W, sy = -40 - rr() * (IKR_X_H - 60), u = clamp(k * (1 + rr() * 0.4), 0, 1);
      const x = lerp(sx, tx, u), y = lerp(sy, ty, u), bx = lerp(sx, tx, Math.max(0, u - 0.18)), by = lerp(sy, ty, Math.max(0, u - 0.18));
      ctx.strokeStyle = i % 2 ? 'rgba(255,214,130,0.85)' : 'rgba(220,240,255,0.85)'; ctx.lineWidth = 2.2; poly(ctx, [[bx, by], [x, y]]); ctx.stroke();
    }
    ctx.restore();
  },
};
// o desabamento: mil estilhaços de luz lunar e solar caem sobre o rival e afundam no lago
FXD.ikrXShards = {
  layer: 'front', life: 1.8,
  draw(ctx, e, age) {
    const rr = rng(e.seed);
    for (let i = 0; i < 90; i++) {
      const gold = i % 2 === 1, m = gold ? e.mR : e.mL;
      const sx = m + (rr() - 0.5) * IKR_X_W, sy = -30 - rr() * (IKR_X_H - 40), d0 = rr() * 0.12, sz = 5 + rr() * 9, sp = rr();
      const tt = age - d0;
      if (tt <= 0) continue;
      const vx = (e.tx - sx) / 0.34 + (rr() - 0.5) * 520, vy = (e.ty - sy) / 0.34 - 200 - rr() * 260;
      const x = sx + vx * tt, y = sy + vy * tt + 900 * tt * tt;
      if (y > -2) continue;
      const fade = clamp(1 - (tt - 1) / 0.6, 0, 1), rot = sp * TAU + tt * (sp - 0.5) * 30, glint = Math.max(0, Math.sin(rot * 2 + i));
      ctx.save(); ctx.globalAlpha *= fade; ctx.translate(x, y); ctx.rotate(rot);
      const fill = gold ? (glint > 0.8 ? '#fff4c8' : '#f0c25a') : (glint > 0.8 ? '#f4faff' : '#b4d4f0');
      ikrDFill(ctx, [[-sz, -sz * 0.28], [sz * 1.2, 0], [-sz * 0.5, sz * 0.4]], fill, IKR_INK, 1.2);
      if (glint > 0.85) { ctx.globalCompositeOperation = 'lighter'; ikrDStar(ctx, sz * 0.4, 0, 7, (glint - 0.85) * 6, gold ? '255,236,170' : '238,246,255'); }
      ctx.restore();
    }
  },
};

// ---------- impactos do supremo ----------
function ikrSunCore(x, y, dir, dmg, s, big) {
  Effects.spawn('impact', { p: [x, y], size: (26 + dmg * 0.16) * s, color: IKR_X_SUN_RGB, spikeColor: '255,244,200', spikes: 9, dir: dir > 0 ? 0 : 180, spread: 140 });
  Effects.spawn('ikrStars', { p: [x, y], n: Math.round(5 + dmg / 12), dir: dir > 0 ? -20 : -160, speed: 280 + dmg * 2, size: 6 + s * 2, spread: 170, gold: true, life: 0.6 });
  Particles.burst(PT.SPARK, x, y, 6 + big * 3, { dir: dir > 0 ? 0 : 180, spread: 120, speed: 460, size: 2.4, life: 0.36, drag: 4, grav: 260, rgb: [255, 196, 96] });
}
Object.assign(FXP.hitTypes, {
  ikrSun: (x, y, dir, big, dmg) => {
    ikrSunCore(x, y, dir, dmg, 1.2 + big * 0.2, big);
    Effects.spawn('ikrArc', { p: [x - dir * 40, y + 20], r: 82, face: dir, a0: -120, a1: 30, w: 20 + dmg * 0.06, life: 0.26, gold: true });
    Camera.shake(3 + big * 2, 0.14);
    if (ikrK4()) Kairos.light(x, y, [255, 190, 90], 240, 0.22, 0.6);
  },
  ikrXFinal: (x, y, dir, big, dmg) => {
    ikrSunCore(x, y, dir, dmg, 2.2, 2);
    ikrHitCore(x, y, -dir, dmg, 2.2, 2);
    ScreenFX.doFlash(0.45, '246,244,236');
    Effects.spawn('ring', { p: [x, y], r0: 30, r1: 440, w: 12, color: IKR_LIGHT_RGB, life: 0.45 });
    Effects.spawn('ring', { p: [x, y], r0: 20, r1: 340, w: 9, color: IKR_X_GOLD_RGB, life: 0.4 });
    const L = ikrXLast;
    if (L) Effects.spawn('ikrXShards', { mL: L.mL, mR: L.mR, tx: x, ty: y, life: 1.8 });
    if (ikrK4()) {
      Kairos.bloom(0.8, 0.6); Kairos.light(x, y, [240, 248, 255], 520, 0.5, 0.9);
      Kairos.debris('ikrShard', x, y, 14, { speed: 900, size: 9, spread: 300, colors: [0xdff1ff, 0xffd27a], life: 1.6 });
    }
    Camera.shake(18, 0.5);
  },
});

// ---------- o golpe que chama o supremo ----------
Object.assign(FXP.moves, {
  // a ponta do pé toca o chão: a primeira onda no espelho do chão
  ikrXCall(F, view) {
    const toe = view && view.S ? view.S.fF : [F.x + F.face * 20, -2];
    Effects.spawn('ikrRipple', { x: toe[0], r: 60, life: 0.5 });
    ikrStarsAt(toe[0], toe[1] - 10, 6, -90, 160, 6, 120);
  },
  ikrXRipple(F) { Effects.spawn('ikrRipple', { x: F.x + F.face * 40, r: 300, life: 0.8 }); Camera.shake(6, 0.2); },
});
Object.assign(FXP.events, {
  // a cena nasce aqui
  ikrXSetup(e, G) {
    ikrXLast = { mL: e.mL, mR: e.mR, cx: e.cx, side: e.side };
    Effects.spawn('ikrXScene', { life: 7, cx: e.cx, side: e.side, ax: e.ax, mL: e.mL, mR: e.mR, G });
  },
});
Object.assign(Supreme.extra, {
  // o lago de espelho negro se abre
  ikrXLake(e, G, A) {
    if (typeof Music !== 'undefined') Music.duck(0.3, 0.8);
    Sound.sfx('ikrLake', 1);
    Effects.spawn('ikrRipple', { x: A.x, r: 420, life: 1.1 });
    if (ikrK4()) { Kairos.grade({ sat: 0.88, tint: [0.92, 0.98, 1.1], contrast: 1.12 }, 4.6, 0.8); Kairos.wave(A.x, 0, { amp: 18, r: 600, life: 0.7 }); }
  },
  // os dois espelhos sobem do lago
  ikrXMirrors(e) {
    Sound.sfx('ikrGlass', 1); Sound.sfx('ikrAxis', 0.7);
    const L = ikrXLast;
    if (L) for (const m of [L.mL, L.mR]) Effects.spawn('ikrRipple', { x: m, r: 160, life: 0.8 });
    Camera.shake(4, 0.3);
  },
  // no espelho dela, a Ikra de luz
  ikrXIkraLight(e) { Sound.sfx('ikrChime', 0.9, { pitch: 0.8 }); Sound.sfx('ikrGlass', 0.5); const L = ikrXLast; if (L && ikrK4()) Kairos.light(L.mL, -180, IKR_MOON_ARR, 360, 0.5, 0.7); },
  // no outro, a gêmea dourada acende
  ikrXFluxLight(e) {
    Sound.sfx('ikrSun', 1);
    const L = ikrXLast;
    if (L) {
      Effects.spawn('ikrStars', { p: [L.mR, -IKR_X_H * 0.5], n: 18, dir: -90, speed: 320, size: 8, spread: 360, gold: true, life: 0.9 });
      if (ikrK4()) Kairos.light(L.mR, -180, [255, 190, 90], 420, 0.6, 0.8);
    }
    ScreenFX.doFlash(0.14, '255,226,160');
  },
  // um corte de espelho em espelho
  ikrXCutGo(e, G, A, D) {
    const L = ikrXLast, o = e.o || {};
    if (!L) return;
    ikrXCutSpawn(L, D, o.who, IKR_X_SLOPES[(o.k || 0) % IKR_X_SLOPES.length] * L.side);
    Sound.sfx('ikrWhoosh', 0.8, { pitch: o.who ? 0.9 : 1.1 });
  },
  // as duas juntas: o X de prata e ouro
  ikrXCross(e, G, A, D) {
    const L = ikrXLast;
    if (!L) return;
    ikrXCutSpawn(L, D, 0, 0.5); ikrXCutSpawn(L, D, 1, -0.5);
    Sound.sfx('ikrWhoosh', 1); Sound.sfx('ikrSun', 0.6);
  },
  // Ikra fecha a mão: os espelhos trincam e a luz corre para o rival
  ikrXClose(e, G, A, D) {
    const L = ikrXLast;
    Sound.sfx('ikrCrack', 1); Sound.sfx('ikrCall', 0.8);
    if (L) Effects.spawn('ikrXGather', { follow: () => [D.x, D.y - 100], mL: L.mL, mR: L.mR, life: 0.2 });
    Camera.shake(6, 0.25);
  },
  // a galeria some e a música volta
  ikrXSettle() {
    if (typeof Music !== 'undefined') Music.duck(1, 1.2);
    if (ikrK4()) Kairos.grade({ sat: 1, tint: [1, 1, 1], contrast: 1 }, 1, 0.8);
    Sound.sfx('ikrCacoTink', 0.5); Sound.sfx('ikrCacoTink', 0.4, { pitch: 1.3 });
  },
});
