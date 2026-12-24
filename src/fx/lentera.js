// Lentera: a luz 2D (só apresentação). Uma camada persistente atrás dos lutadores desenha, por lutador `lentera`:
//  1. O POLÍGONO DE VISIBILIDADE: as cápsulas dos dois esqueletos (e o boneco) tapam os raios da lamparina. Três amostras
//     da chama dão a penumbra. Tudo cai num canvas próprio pequeno (1/4 do mundo), reutilizado, e vai para a tela numa
//     única cópia ampliada e macia: o brilho quente onde a luz chega, tinta fraca onde ela não chega.
//  2. A SOMBRA QUE BATE: a silhueta do que bateu (boneco, mão ou pé), encaixada exatamente em ltrShadowBox, a mesma caixa
//     que acerta. No preparo é um contorno tracejado; depois de lançada ela enche de tinta até o quadro do golpe.
//  3. A LAMPARINA, pendurada no ar, num balanço de pêndulo.
// Tinta cheia com borda de luz dos dois lados: lê na neve (a tinta) e no escuro (a borda).
'use strict';

const LTR_LIGHT_R = 640, LTR_LIGHT_Q = 0.25, LTR_LIGHT_PX = 320;
const LTR_WARM = '255,190,96', LTR_COLD = '150,200,255', LTR_INK_RGB = '10,10,22';
const LTR_FLAME_SPOTS = [[-9, 3], [0, -7], [9, 3]];          // as amostras da chama (a fonte tem tamanho: penumbra)
const ltrRgb = pale => (pale ? LTR_COLD : LTR_WARM);

// ---------- a camada pequena ----------
let ltrLayer = null;
function ltrLightLayer() {
  if (ltrLayer) return ltrLayer;
  if (typeof document === 'undefined' || !document.createElement) return null;
  const cv = document.createElement('canvas');
  cv.width = LTR_LIGHT_PX; cv.height = LTR_LIGHT_PX;
  const g = cv.getContext && cv.getContext('2d');
  return g ? (ltrLayer = { cv, g }) : null;
}
// as cápsulas que tapam a luz num esqueleto: [ax, ay, bx, by, raio]
function ltrCapsules(S, out) {
  const s = S.R.s * (S.sizeK || 1), add = (a, b, r) => out.push([a[0], a[1], b[0], b[1], r * s]);
  add(S.head, S.head, S.R.hr / S.R.s * 1.02); add(S.neck, S.hip, 12);
  add(S.sh, S.eF, 6.5); add(S.eF, S.hF, 5.5); add(S.sh, S.eB, 6.5); add(S.eB, S.hB, 5.5);
  add(S.hip, S.kF, 9); add(S.kF, S.fF, 6.5); add(S.hip, S.kB, 9); add(S.kB, S.fB, 6.5);
  return out;
}
// a cunha de sombra de uma cápsula, vista de (x, y): as tangentes dos dois círculos, até o fim do alcance
function ltrWedge(ctx, x, y, c, R) {
  const dax = c[0] - x, day = c[1] - y, dbx = c[2] - x, dby = c[3] - y, da = Math.hypot(dax, day), db = Math.hypot(dbx, dby), r = c[4];
  if (da < r + 1 || db < r + 1 || Math.min(da, db) > R) return;
  const ta = Math.atan2(day, dax), wa = Math.asin(r / da), wb = Math.asin(r / db);
  let d = Math.atan2(dby, dbx) - ta;
  if (d > Math.PI) d -= TAU; else if (d < -Math.PI) d += TAU;
  const lo = ta + Math.min(-wa, d - wb), hi = ta + Math.max(wa, d + wb), far = R * 1.5;
  if (hi - lo > 2.8) return;
  const near = Math.min(da, db), mid = (lo + hi) / 2;
  ctx.moveTo(x + Math.cos(lo) * near, y + Math.sin(lo) * near);
  ctx.lineTo(x + Math.cos(lo) * far, y + Math.sin(lo) * far);
  ctx.lineTo(x + Math.cos(mid) * far * 1.2, y + Math.sin(mid) * far * 1.2);
  ctx.lineTo(x + Math.cos(hi) * far, y + Math.sin(hi) * far);
  ctx.lineTo(x + Math.cos(hi) * near, y + Math.sin(hi) * near);
  ctx.closePath();
}
// pinta a luz e as sombras em g, no sistema do mundo com a chama em (x, y)
function ltrPaintLight(g, x, y, caps, pale, k) {
  const rgb = ltrRgb(pale), R = LTR_LIGHT_R, light = g.createRadialGradient(x, y, 4, x, y, R), dark = g.createRadialGradient(x, y, 40, x, y, R);
  light.addColorStop(0, `rgba(${rgb},${0.62 * k})`); light.addColorStop(0.12, `rgba(${rgb},${0.4 * k})`); light.addColorStop(0.45, `rgba(${rgb},${0.18 * k})`); light.addColorStop(1, `rgba(${rgb},0)`);
  g.globalCompositeOperation = 'source-over'; g.fillStyle = light; g.fillRect(x - R, y - R, R * 2, R * 2);
  const wedges = i => { g.beginPath(); for (const c of caps) ltrWedge(g, x + LTR_FLAME_SPOTS[i][0], y + LTR_FLAME_SPOTS[i][1], c, R); };
  g.globalCompositeOperation = 'destination-out'; g.fillStyle = 'rgba(0,0,0,0.5)';
  for (let i = 0; i < 3; i++) { wedges(i); g.fill(); }
  dark.addColorStop(0, `rgba(${LTR_INK_RGB},${0.1 * k})`); dark.addColorStop(0.6, `rgba(${LTR_INK_RGB},${0.07 * k})`); dark.addColorStop(1, `rgba(${LTR_INK_RGB},0)`);
  g.globalCompositeOperation = 'source-over'; g.fillStyle = dark;
  for (let i = 0; i < 3; i++) { wedges(i); g.fill(); }
}
const LTR_CAPS = [];
function ltrDrawLight(ctx, L, views, k) {
  LTR_CAPS.length = 0;
  for (const v of views) if (v && v.S && v.S.P[PX.vis] > 0.3) {
    ltrCapsules(v.S, LTR_CAPS);
    if (v.extra && v.extra.pup && v.extra.arms) { const Q = ltrPupAt(v.extra, v.S), a = Q.at(-22, 0), b = Q.at(32, 0); LTR_CAPS.push([a[0], a[1], b[0], b[1], 10 * Q.k]); }
  }
  const lay = ltrLightLayer();
  if (!lay) { ctx.save(); ltrPaintLight(ctx, L.x, L.y, LTR_CAPS, L.pale, k); ctx.restore(); return; }
  const g = lay.g, R = LTR_LIGHT_R;
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, LTR_LIGHT_PX, LTR_LIGHT_PX);
  g.setTransform(LTR_LIGHT_Q, 0, 0, LTR_LIGHT_Q, (R - L.x) * LTR_LIGHT_Q, (R - L.y) * LTR_LIGHT_Q);
  ltrPaintLight(g, L.x, L.y, LTR_CAPS, L.pale, k);
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(lay.cv, L.x - R, L.y - R, R * 2, R * 2);
}

// ---------- as silhuetas ----------
// cada uma num quadrado [−1..1] (para onde a sombra bate) × [0..1] (do chão para cima); o ajuste à caixa é exato
function ltrNorm(polys) {
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  for (const p of polys) for (const q of p) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
  // todos os recortes no mesmo sentido: assim a união enche inteira onde eles se cobrem
  const area = p => p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0);
  return polys.map(p => (area(p) < 0 ? [...p].reverse() : p).map(q => [(q[0] - x0) / (x1 - x0) * 2 - 1, (q[1] - y0) / (y1 - y0)]));
}
// corta os cantos: a carne é redonda, o couro recortado não
function ltrRound(pts, n = 2) {
  let p = pts;
  for (let k = 0; k < n; k++) p = p.flatMap((a, i) => { const b = p[(i + 1) % p.length]; return [[a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25], [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]]; });
  return p;
}
const ltrFlip = set => set.map(([up, fw]) => [fw, up]);
const LTR_SHAPES = {
  // o boneco de pé, com o braço da frente esticado no soco e o de trás recolhido
  puppet: ltrNorm([ltrFlip(LTR_PUP_BODY), ltrFlip(LTR_PUP_HEAD), [[6, 13], [22, 17], [37, 15], [44, 18], [45, 14], [43, 11], [36, 11], [22, 11], [8, 7]], [[-6, 13], [-18, 6], [-28, 14], [-31, 11], [-19, 0], [-6, 6]]]),
  // a mão aberta de lado, com os cinco dedos
  hand: ltrNorm([ltrRound([[-12, 0], [-13, 20], [-20, 28], [-31, 38], [-28, 44], [-14, 37], [-12, 62], [-6, 64], [-3, 44], [1, 72], [8, 72], [8, 44], [14, 66], [20, 64], [18, 40], [27, 54], [32, 50], [23, 30], [16, 14], [14, 0]])]),
  // o punho fechado com o antebraço
  // (os nós dos dedos em quatro degraus e o polegar por cima)
  fist: ltrNorm([ltrRound([[-44, 2], [-46, 25], [-14, 27], [-10, 42], [4, 48], [16, 46], [19, 43], [30, 42], [33, 34], [38, 31], [37, 22], [38, 18], [33, 11], [30, 6], [14, 2], [-4, 5], [-20, 3]], 1)]),
  // o pé com a canela, a ponta para onde ele corre
  foot: ltrNorm([ltrRound([[-20, 0], [-25, 7], [-22, 17], [-17, 26], [-19, 44], [-16, 62], [5, 62], [7, 44], [6, 31], [14, 23], [28, 15], [38, 11], [41, 5], [37, 0], [22, 2], [8, 6], [-6, 1]])]),
};
const LTR_SHAPE_OF = { H: 'hand', HF: 'fist', HD: 'foot', KC: 'foot', KCF: 'foot' };
// a sombra redonda do pano que cai: um lombo baixo com franjas
LTR_SHAPES.cloth = ltrNorm([ltrRound([[-40, 0], [-36, 12], [-24, 22], [-8, 28], [8, 28], [24, 22], [36, 12], [40, 0]])]);
function ltrShapePts(sh, box, dir) {
  const set = LTR_SHAPES[sh.rnd ? 'cloth' : LTR_SHAPE_OF[sh.id] || 'puppet'], [x, y, w, h] = box;
  if (sh.wall) return set.map(p => p.map(([a, b]) => [sh.wall > 0 ? x + w - b * w : x + b * w, y + h / 2 + a * h / 2]));
  return set.map(p => p.map(([a, b]) => [x + w / 2 + a * dir * w / 2, y + h - b * h]));
}
function ltrTrace(ctx, polys) { ctx.beginPath(); for (const p of polys) { ctx.moveTo(p[0][0], p[0][1]); for (let i = 1; i < p.length; i++) ctx.lineTo(p[i][0], p[i][1]); ctx.closePath(); } }

// o raio que passa rente ao que bateu e chega na sombra: mostra de onde ela vem
function ltrRay(ctx, L, px, py, x, y, a, rgb) {
  const g = ctx.createLinearGradient(L.x, L.y, x, y);
  g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},${a * 0.25})`);
  ctx.strokeStyle = g; ctx.lineWidth = 2; ctx.setLineDash([10, 9]); ctx.lineCap = 'butt';
  ctx.beginPath(); ctx.moveTo(L.x, L.y); ctx.lineTo(px, -py); ctx.lineTo(x, y); ctx.stroke(); ctx.setLineDash([]);
}
// a sombra que bate. fill 0 a 1 = quanto já encheu; hot = brilho do quadro do golpe; fade = sumindo
function ltrDrawStrike(ctx, sh, dir, o) {
  const box = ltrShadowBox(sh), polys = ltrShapePts(sh, box, dir), rgb = ltrRgb(o.pale), big = clamp(sh.m, 1, 4), [bx, by, bw, bh] = box;
  ctx.save();
  ctx.globalAlpha *= o.fade;
  // a poça de contato no chão (ou a faixa na parede) prende a sombra ao palco
  if (!sh.wall) { ctx.fillStyle = `rgba(${LTR_INK_RGB},${0.5 * o.fill})`; ctx.beginPath(); ctx.ellipse(bx + bw / 2, 3, bw * 0.56, 7 + big * 2, 0, 0, TAU); ctx.fill(); }
  // o halo de luz por fora: é o que se lê no palco escuro
  ltrTrace(ctx, polys);
  ctx.lineJoin = 'round'; ctx.strokeStyle = `rgba(${rgb},${0.28 + 0.5 * o.hot})`; ctx.lineWidth = 9 + 8 * o.hot; ctx.stroke();
  // o aviso já tem corpo: tinta rala por dentro do tracejado
  if (o.fill <= 0) { ctx.fillStyle = `rgba(${LTR_INK_RGB},0.34)`; ctx.fill('nonzero'); }
  if (o.fill > 0) {
    ctx.save(); ctx.beginPath();
    if (sh.wall) ctx.rect(sh.wall > 0 ? bx + bw * (1 - o.fill) - 6 : bx - 6, by - 6, bw * o.fill + 12, bh + 12);
    else ctx.rect(bx - 6, by + bh * (1 - o.fill) - 4, bw + 12, bh * o.fill + 10);
    ctx.clip(); ltrTrace(ctx, polys); ctx.fillStyle = `rgba(${LTR_INK_RGB},0.93)`; ctx.fill('nonzero'); ctx.restore();
  }
  ltrTrace(ctx, polys);
  ctx.setLineDash(o.fill >= 1 || o.fill > 0 ? [] : [11, 5]); ctx.lineDashOffset = -o.t * 0.8;
  ctx.strokeStyle = `rgba(${LTR_INK_RGB},0.95)`; ctx.lineWidth = 5.5; ctx.stroke();
  ctx.strokeStyle = o.pale ? LTR_C.pale : LTR_C.flame; ctx.lineWidth = 2.4 + 2 * o.hot; ctx.stroke(); ctx.setLineDash([]);
  if (o.hot > 0.05 && !sh.rnd) ltrShadowCuts(ctx, sh, box, dir, o);
  ctx.restore();
}
// no quadro do golpe os recortes do couro acendem dentro da sombra
function ltrShadowCuts(ctx, sh, box, dir, o) {
  if (LTR_SHAPE_OF[sh.id] || sh.wall) return;
  const [x, y, w, h] = box, at = (a, b) => [x + w / 2 + a * dir * w / 2, y + h - b * h];
  ctx.fillStyle = `rgba(${ltrRgb(o.pale)},${o.hot})`;
  for (const [a, b, r] of [[0.02, 0.84, 0.035], [-0.22, 0.42, 0.03], [-0.05, 0.2, 0.045], [-0.32, 0.2, 0.045], [0.18, 0.2, 0.04]]) { const p = at(a, b); ctx.beginPath(); ctx.ellipse(p[0], p[1], w * r, h * r * 1.5, 0, 0, TAU); ctx.fill(); }
}

// ---------- a camada persistente ----------
const ltrSwing = new WeakMap();
// o pêndulo da lamparina: a velocidade dela empurra a cuia para trás
function ltrSwingStep(F) {
  let w = ltrSwing.get(F);
  if (!w) ltrSwing.set(F, w = { a: 0.05, v: 0, x: F.ltrLx, lit: F.ltrLit });
  const vx = clamp(F.ltrLx - w.x, -30, 30);
  w.v += vx * 0.006 - w.a * 0.035 - w.v * 0.045; w.a = clamp(w.a + w.v, -0.7, 0.7); w.x = F.ltrLx;
  w.lit += (F.ltrLit - w.lit) * 0.25;
  return w;
}
const ltrCastDir = (sh, F) => ((sh.x0 - sh.lx) * (sh.sw ? -1 : 1) || F.face) > 0 ? 1 : -1;
FXD.ltrScene = {
  layer: 'back', life: 1e9,
  draw(ctx, e, age, env) {
    const G = typeof GAME !== 'undefined' && GAME.G, M = env.M;
    // some com a partida: outra luta (ou round) cria a sua
    if (!G || !G.M || G.M !== e.M || M !== e.M) { e.life = age; return; }
    const F = M.fighters[e.slot], w = ltrSwing.get(F);
    if (!F.ltrSh || !w || (M.cine && M.cine.id === 'ltrCena')) return;
    const pale = ltrPale(F), L = { x: F.ltrLx, y: -F.ltrLy, pale }, t = M.frame, rgb = ltrRgb(pale);
    const flick = 1 + 0.05 * Math.sin(t * 0.61) + 0.04 * Math.sin(t * 1.37);
    if (w.lit > 0.03) ltrDrawLight(ctx, L, G.views, w.lit * flick);
    if (F.ltrLeaf) ltrDrawLeafBand(ctx, F.ltrLeaf, t, pale);
    for (const sh of F.ltrSh) {
      const fill = clamp((sh.t + 1) / sh.at, 0.08, 1), hot = sh.t >= sh.at ? clamp(1 - (sh.t - sh.at) / 6, 0, 1) : 0, fade = sh.done ? clamp(1 - (sh.t - sh.done) / LTR_SH_FADE, 0, 1) : 1;
      if (!sh.sw && !sh.rnd && sh.t < sh.at + 6) ltrDrawCone(ctx, sh, clamp(fill * 1.3, 0, 1) * (hot || sh.t < sh.at ? 1 : 0.4) * fade, rgb);
      if (!sh.done && !sh.sw && !sh.rnd) ltrRay(ctx, L, sh.px, sh.py, sh.x, sh.wall ? -sh.y : -20, 0.5 * (1 - fill * 0.5), rgb);
      ltrDrawStrike(ctx, sh, ltrCastDir(sh, F), { fill, hot, fade, pale, t });
    }
    // o aviso: no preparo, o contorno já aparece onde a sombra vai cair
    const mv = F.st === 'attack' && F.mv ? moveOf(F) : null;
    if (mv && mv.ltrShadow && !mv.ltrGuard && F.mf > 0 && F.mf < mv.s) {
      const a = ltrAim(F, F.mv, true);
      if (a) {
        const k = clamp(F.mf / mv.s, 0, 1), sh = { ...a, id: F.mv, x0: a.x, lx: F.ltrLx, rnd: 0 };
        ltrRay(ctx, L, a.px, a.py, a.x, a.wall ? -a.y : -20, 0.22 + 0.3 * k, rgb);
        ltrDrawStrike(ctx, sh, ltrCastDir(sh, F), { fill: 0, hot: 0, fade: 0.35 + 0.6 * k, pale, t });
      }
    }
    ltrDrawFlameHalo(ctx, L, w, t, rgb);
    ltrDLamp(ctx, L.x, L.y, { t, sway: w.a, lit: w.lit, pale });
  },
};
// a coroa macia em volta da chama: ancora o olho no ponto que decide a luta
function ltrDrawFlameHalo(ctx, L, w, t, rgb) {
  if (w.lit < 0.05) return;
  const R = 74 + 5 * Math.sin(t * 0.4), g = ctx.createRadialGradient(L.x, L.y, 3, L.x, L.y, R);
  g.addColorStop(0, `rgba(255,244,214,${0.7 * w.lit})`); g.addColorStop(0.28, `rgba(${rgb},${0.38 * w.lit})`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g; circle(ctx, L.x, L.y, R); ctx.fill();
}
// a faixa de sombra da Folha: a mesma conta de ltrInLeaf (da largura da folha à largura da sombra dela)
function ltrDrawLeafBand(ctx, lf, t, pale) {
  const [ux, uy] = ltrVUnit([lf.px, -lf.py], [lf.x, -lf.y]), a = clamp(lf.t / 8, 0, 1) * clamp((LTR_LEAF_T - lf.t + 2) / 5, 0, 1), w0 = LTR_LEAF_W, w1 = LTR_SH_W * lf.m;
  const A = [lf.px, -lf.py], B = [lf.x, -lf.y], side = (p, w) => [p[0] - uy * w, p[1] + ux * w], q = [side(A, w0), side(B, w1), side(B, -w1), side(A, -w0)];
  const g = ctx.createLinearGradient(A[0], A[1], B[0], B[1]);
  g.addColorStop(0, `rgba(${LTR_INK_RGB},${0.72 * a})`); g.addColorStop(1, `rgba(${LTR_INK_RGB},${0.42 * a})`);
  ltrDFill(ctx, q, g, null);
  ltrDLine(ctx, [q[0], q[1]], `rgba(${ltrRgb(pale)},${0.9 * a})`, 2.6); ltrDLine(ctx, [q[2], q[3]], `rgba(${ltrRgb(pale)},${0.9 * a})`, 2.6);
  // a árvore recortada atravessa a faixa em luz e anda devagar com a chama
  const L = Math.hypot(B[0] - A[0], B[1] - A[1]);
  for (let i = 1; i <= 6; i++) {
    const k = (i + (t % 20) / 20 - 0.5) / 6.5, p = ltrVMix(A, B, clamp(k, 0, 1)), w = lerp(w0, w1, k) * 0.72, b = L / 13;
    for (const d of [-1, 1]) ltrDCurve(ctx, p, [p[0] + ux * b * 0.3 - uy * d * w * 0.6, p[1] + uy * b * 0.3 + ux * d * w * 0.6], [p[0] + ux * b - uy * d * w, p[1] + uy * b + ux * d * w], `rgba(${ltrRgb(pale)},${0.55 * a})`, 3.4);
  }
  ltrDLine(ctx, [A, B], `rgba(${ltrRgb(pale)},${0.6 * a})`, 3);
}
// uma camada por lutador e por partida
function ltrEnsureScene(F) {
  const M = GAME.G && GAME.G.M;
  if (!M) return;
  ltrMirror = M.fighters[0].char === 'lentera' && M.fighters[1].char === 'lentera';
  if (!Effects.list.some(e => e.type === 'ltrScene' && e.slot === F.slot && e.M === M)) Effects.spawn('ltrScene', { M, slot: F.slot, life: 1e9 });
}
