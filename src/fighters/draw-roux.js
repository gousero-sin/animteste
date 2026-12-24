// Roux: desenho do corpo, da casaca, do rosto e das mãos. Aristocrata de porcelana: rosto de giz, nariz reto, olho rubro de
// pálpebra pesada, boca cor de vinho com um canino à mostra; cabelo quase preto penteado para trás, com uma mecha branca e o
// rabo preso por fita dourada. DIADEMA de molduras quebradas na testa. Casaca carmesim de gola altíssima, debrum e botões de
// ouro, jabô de renda branca, luvas brancas com unhas de prata, calça carvão, bota de salto. Bengala de osso nas costas.
// Ordem: gola de trás e bengala (drawBack) → aba de lá com o forro de gavetas, braço de trás, pernas, aba de cá, tronco,
// cabeça (drawBody) → braço e mão da frente (drawFront). O pano vem de draw-roux-rig.js; o HUD, de draw-roux-extra.js.
'use strict';

const RUX_PAIN = new Set(['hitstun', 'juggle', 'gbreak', 'cineVictim', 'parried']);
function ruxFaceOf(view) {
  const F = view.extra && view.extra.F, st = F ? F.st : 'idle', mv = F && st === 'attack' && F.mv && !F.mxHost ? moveOf(F) : null, an = (F && F.anim) || '';
  if (st === 'ko' || st === 'koDown' || st === 'down') return 'out';
  if (RUX_PAIN.has(st)) return 'pain';
  if (/ruxYawn/.test(an)) return 'yawn';
  if (st === 'victory' || st === 'cine') return 'smile';
  if (mv && F.mf >= mv.s - 3 && F.mf <= mv.s + mv.a + 5) return mv.id === 'SF' || mv.id === 'LC' ? 'bite' : mv.tier === 1 ? 'keen' : 'fang';
  if (st === 'block' || st === 'blockstun') return 'keen';
  return 'calm';
}

// ---------- bengala de osso ----------
// de a (castão) a b (ponta): cabo de vértebras, castão em bico de corvo, ponteira de prata
function ruxDrawCane(ctx, a, b, k = 1) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
  ctx.save(); ctx.translate(a[0], a[1]); ctx.rotate(Math.atan2(dy, dx));
  const up = [], dn = [], n = 9;
  for (let i = 0; i <= n; i++) { const u = 0.1 + 0.8 * i / n, w = lerp(3.6, 2.5, u) * k; up.push([u * L, -w * (i % 2 ? 0.74 : 1.22)]); dn.push([u * L, w * (i % 2 ? 0.74 : 1.22)]); }
  ruxShape(ctx, up.concat(dn.reverse()), RUX_PAL.bone, RUX_PAL.ink, 2);
  ruxLine(ctx, [[0.16 * L, 1.3 * k], [0.84 * L, 0.8 * k]], RUX_PAL.boneDeep, 1.2 * k);
  ruxShape(ctx, [[0.88 * L, -2.6 * k], [L, -1 * k], [L, 1 * k], [0.88 * L, 2.6 * k]], RUX_PAL.silver, RUX_PAL.ink, 1.6);
  ruxSoft(ctx, [[0.12 * L, -4 * k], [0.05 * L, -5.4 * k], [-4 * k, -4.6 * k], [-10 * k, 1 * k], [-13 * k, 9 * k], [-6 * k, 5.4 * k], [0, 5 * k], [0.12 * L, 4 * k]], RUX_PAL.bone, RUX_PAL.ink, 2);
  ctx.fillStyle = RUX_PAL.eye; circle(ctx, -3.4 * k, -0.6 * k, 1.5 * k); ctx.fill();
  ruxShape(ctx, [[0.1 * L, -4.4 * k], [0.15 * L, -4.2 * k], [0.15 * L, 4.2 * k], [0.1 * L, 4.4 * k]], RUX_PAL.gold, RUX_PAL.ink, 1.4);
  ctx.restore();
}

// ---------- pernas ----------
function ruxDrawLeg(ctx, S, knee, foot, back) {
  const f = Math.sign(S.face) || 1, th = ruxMix(S.hip, knee, 0.5), calf = ruxMix(knee, foot, 0.36), ank = ruxMix(knee, foot, 0.93), C = RUX_PAL;
  const b = ruxBand([S.hip, th, knee, calf, ank], [19, 18, 12.5, 14, 9]);
  ruxShape(ctx, b.out, back ? '#1d1922' : C.pants, C.ink, 2.2);
  if (!back) { ruxLine(ctx, [ruxMix(b.R[0], b.L[0], 0.3), ruxMix(b.R[1], b.L[1], 0.24), ruxMix(b.R[2], b.L[2], 0.26)], C.pantsHi, 2.4); }
  // a bota até o meio da canela, com vira carmesim e fivela
  const top = ruxMix(knee, foot, 0.3), bt = ruxBand([top, ruxMix(knee, foot, 0.55), ank], [17, 14.5, 10.5]);
  ruxShape(ctx, bt.out, back ? '#0f0b10' : C.boot, C.ink, 2.2);
  const cuff = ruxBand([ruxMix(knee, foot, 0.25), ruxMix(knee, foot, 0.37)], [18.5, 17.4]);
  ruxShape(ctx, cuff.out, back ? C.redDeep : C.red, C.ink, 1.8);
  if (!back) { ruxLine(ctx, [ruxMix(bt.R[1], bt.L[1], 0.22), ruxMix(bt.R[2], bt.L[2], 0.24)], C.bootHi, 2.2); }
  const ang = Math.atan2(foot[1] - knee[1], foot[0] - knee[0]) - Math.PI / 2, tilt = clamp(ang * f, -1.9, 1.9) * f;
  ctx.save(); ctx.translate(foot[0], foot[1]); ctx.rotate(tilt); ctx.scale(f, 1);
  // salto alto e bico fino
  ruxShape(ctx, [[-9, -5], [-3.4, -4], [-4.6, 7], [-9, 7]], C.gold, C.ink, 1.6);
  ruxSoft(ctx, [[-10, -11], [-11, -2], [-6, 0], [2, 2], [8, 7], [22, 7.4], [28, 6], [20, 0], [10, -5], [6, -12]], back ? '#0f0b10' : C.boot, C.ink, 2);
  if (!back) { ruxLine(ctx, [[8, -3], [18, 2]], C.bootHi, 2); ruxShape(ctx, [[-1, -9], [5, -8.4], [4, -3.4], [-1.6, -4]], C.goldHi, C.ink, 1.2); }
  ctx.restore();
}

// ---------- a casaca ----------
function ruxDrawFlap(ctx, fl) {
  const C = RUX_COAT_C, R = RUX_COAT_R - 1, P = RUX_PAL, col = c => { const o = []; for (let r = 0; r <= R; r++) o.push(fl.at(r, c)); return catmullPts(o, 3); }, row = r => { const o = []; for (let c = 0; c < C; c++) o.push(fl.at(r, c)); return o; };
  const front = col(0), back = col(C - 1), hem = catmullPts(row(R), 4), out = row(0).concat(back.slice(1), hem.slice().reverse().slice(1), front.slice().reverse().slice(1, -1));
  ruxShape(ctx, out, fl.near ? P.red : P.lining, null);
  ctx.save(); poly(ctx, out); ctx.closePath(); ctx.clip();
  if (fl.near) {
    // sombra das pregas e luz corrida
    for (let c = 1; c < C; c++) { const a = col(c), m = col(c - 1).map((p, i) => ruxMix(p, a[i], 0.62)); ruxShape(ctx, a.concat(m.reverse()), 'rgba(58,4,16,0.5)', null); }
    ruxLine(ctx, front.map((p, i) => ruxMix(p, col(1)[i], 0.34)), P.redHi, 2.6);
  } else {
    // o forro: gavetinhas de vitrine com puxador de ouro, e os ganchos das máscaras
    for (let r = 1; r < R; r++) for (let c = 0; c < C - 1; c++) {
      const q = [fl.at(r, c), fl.at(r, c + 1), fl.at(r + 1, c + 1), fl.at(r + 1, c)], m = [(q[0][0] + q[2][0]) / 2, (q[0][1] + q[2][1]) / 2];
      ruxShape(ctx, q.map(p => ruxMix(m, p, 0.76)), P.liningHi, P.gold, 1.3); ctx.fillStyle = P.goldHi; circle(ctx, m[0], m[1] + 1.4, 1.5); ctx.fill();
    }
  }
  ctx.restore();
  ruxShape(ctx, out, null, P.ink, 2.4);
  // debrum de ouro na barra e na frente
  const inset = (a, b, u) => a.map((p, i) => ruxMix(p, b[Math.min(b.length - 1, i)], u));
  ruxLine(ctx, inset(hem, catmullPts(row(R - 1), 4), 0.2), fl.near ? P.gold : P.goldDeep, 2.4);
  if (fl.near) ruxLine(ctx, inset(front, col(1), 0.14), P.gold, 2);
}
function ruxDrawTorso(ctx, S, fr) {
  const T = fr.T, tw = S.R.tw, C = RUX_PAL, at = (a, b) => ruxPt(S, fr, a, b);
  const body = [at(T * 1.0, -tw * 0.4), at(T * 0.9, -tw * 0.84), at(T * 0.62, -tw * 0.76), at(T * 0.26, -tw * 0.54), at(-3, -tw * 0.7), at(-6, tw * 0.6), at(T * 0.24, tw * 0.5), at(T * 0.5, tw * 0.72), at(T * 0.7, tw * 0.84), at(T * 0.9, tw * 0.66), at(T * 1.0, tw * 0.3)];
  ruxSoft(ctx, body, C.red, C.ink, 2.6);
  ctx.save(); poly(ctx, body); ctx.closePath(); ctx.clip();
  ruxShape(ctx, [at(T * 1.1, -tw * 1.2), at(T * 1.1, -tw * 0.34), at(T * 0.5, -tw * 0.3), at(-8, -tw * 0.2), at(-8, -tw * 1.2)], C.redDeep, null);
  // o colete preto que aparece na abertura, e o jabô de renda
  ruxShape(ctx, [at(T * 1.06, tw * 0.14), at(T * 0.6, tw * 0.34), at(T * 0.2, tw * 0.2), at(-8, tw * 0.3), at(-8, tw * 1), at(T * 0.6, tw * 1.1), at(T * 1.06, tw * 0.8)], C.lining, null);
  ruxLine(ctx, [at(T * 1.0, tw * 0.1), at(T * 0.6, tw * 0.32), at(T * 0.2, tw * 0.18), at(-6, tw * 0.28)], C.gold, 2.4);
  ruxLine(ctx, [at(T * 0.86, -tw * 0.16), at(T * 0.6, -tw * 0.04), at(T * 0.3, -tw * 0.1)], C.redHi, 2.6);
  ctx.restore();
  ctx.fillStyle = C.goldHi; for (const u of [0.24, 0.4, 0.56]) { const p = at(T * u, tw * 0.06); circle(ctx, p[0], p[1], 2); ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 1; ctx.stroke(); }
  // três babados de renda, do pescoço ao peito, e o broche
  for (const [a, w] of [[0.64, 7.4], [0.76, 8.4], [0.88, 7.6]]) {
    const m = at(T * a, tw * 0.56), l = at(T * a, tw * 0.56 - w), r = at(T * a, tw * 0.56 + w * 0.8), d = at(T * (a - 0.14), tw * 0.6);
    ruxSoft(ctx, [l, ruxMix(l, m, 0.5), m, r, ruxMix(r, d, 0.7), d, ruxMix(l, d, 0.7)], C.lace, C.ink, 1.6);
  }
  const g = at(T * 0.93, tw * 0.5); ruxShape(ctx, [[g[0], g[1] - 5], [g[0] + 4.4, g[1]], [g[0], g[1] + 5], [g[0] - 4.4, g[1]]], C.eye, C.gold, 2);
  // a faixa da cintura
  ruxShape(ctx, [at(8, -tw * 0.66), at(8, tw * 0.56), at(0, tw * 0.62), at(0, -tw * 0.7)], C.lining, C.ink, 1.8);
  const bk = at(4, tw * 0.3); ruxShape(ctx, [[bk[0] - 4, bk[1] - 4], [bk[0] + 4, bk[1] - 4], [bk[0] + 4, bk[1] + 4], [bk[0] - 4, bk[1] + 4]], null, C.gold, 2.2);
}
// a gola: leque alto atrás da cabeça (por dentro, o forro) e a aba da frente
function ruxDrawCollarBack(ctx, S, fr) {
  const T = fr.T, tw = S.R.tw, C = RUX_PAL, at = (a, b) => ruxPt(S, fr, a, b), hr = S.R.hr;
  const pts = [at(T * 0.84, tw * 0.3), at(T * 0.98, -tw * 0.2), at(T + hr * 0.9, -hr * 0.9), at(T + hr * 2.1, -hr * 1.62), at(T + hr * 1.5, -hr * 1.9), at(T + hr * 0.5, -hr * 1.72), at(T * 0.9, -tw * 0.94), at(T * 0.76, -tw * 0.7)];
  ruxShape(ctx, pts, C.lining, C.ink, 2.6);
  ruxShape(ctx, [pts[3], pts[4], pts[5], pts[6], pts[7], at(T * 0.86, -tw * 0.62), at(T + hr * 0.5, -hr * 1.36), at(T + hr * 1.4, -hr * 1.6)], C.red, C.ink, 1.8);
  ruxLine(ctx, [pts[1], pts[2], pts[3]], C.gold, 2.6);
}
function ruxDrawCollarFront(ctx, S, fr) {
  const T = fr.T, tw = S.R.tw, C = RUX_PAL, at = (a, b) => ruxPt(S, fr, a, b), hr = S.R.hr;
  const pts = [at(T * 0.8, -tw * 0.76), at(T * 0.96, -tw * 0.86), at(T + hr * 0.62, -hr * 1.3), at(T + hr * 0.3, -hr * 0.5), at(T * 0.98, tw * 0.02), at(T * 0.82, tw * 0.16)];
  ruxShape(ctx, pts, C.red, C.ink, 2.2); ruxLine(ctx, [pts[2], pts[3], pts[4], pts[5]], C.gold, 2.4); ruxLine(ctx, [at(T * 0.9, -tw * 0.62), at(T + hr * 0.3, -hr * 0.98)], C.redHi, 2.2);
}

// ---------- braços e mãos ----------
// luva branca de cinco dedos com unhas de prata. kind: 0 mole, 1 garra, 2 segurando a bengala, 3 pinça ou palma
const RUX_FINGERS = [
  [[[4, -3.4], [10, -3.4], [14.6, 0]], [[5, -1], [11.6, 0], [15.6, 4]], [[5, 1.6], [10.6, 3.4], [13.4, 7.6]], [[4, 4], [8.4, 6.4], [9.6, 10.4]]],
  [[[4, -4], [11, -8], [16.4, -5.4]], [[5, -1.4], [13, -3], [18.6, 0.4]], [[5, 1.4], [12.6, 2.2], [17.4, 6]], [[4, 4], [10.4, 7], [13.4, 11.4]]],
  [[[4, -3.6], [10, -4.6], [10.6, 1]], [[5, -1], [11.4, -1.4], [11.4, 3.6]], [[5, 1.6], [11, 1.8], [9.8, 6.4]], [[4, 4], [8.8, 4.8], [7.2, 8.6]]],
  [[[4, -3.6], [10.6, -6.6], [15, -3.6]], [[5, -1], [12.6, -2.2], [17.4, -1]], [[5, 1.6], [12.4, 2], [16.8, 3.4]], [[4, 4], [10, 6], [13.6, 8.4]]],
];
const RUX_THUMB = [[[1, -4.4], [5, -7.6], [9, -7]], [[0, -5], [4, -10], [9, -12]], [[1, -4.6], [6, -7.4], [11, -4]], [[1, -4.6], [6.4, -8.6], [12.6, -7]]];
function ruxDrawHand(ctx, e, h, f, kind, back) {
  const C = RUX_PAL, glove = back ? C.gloveDeep : C.glove, ang = Math.atan2(h[1] - e[1], h[0] - e[0]), sg = Math.cos(ang) * f >= 0 ? f : -f, claw = kind === 1;
  ctx.save(); ctx.translate(h[0], h[1]); ctx.rotate(ang); ctx.scale(1, sg);
  const finger = pts => {
    const [p, q] = [pts[1], pts[2]], dx = q[0] - p[0], dy = q[1] - p[1], d = Math.hypot(dx, dy) || 1, l = claw ? 8.4 : 4, tip = [q[0] + dx / d * l, q[1] + dy / d * l], w = claw ? 1.9 : 1.5;
    ruxLine(ctx, pts, C.ink, 5.8);
    ruxShape(ctx, [[q[0] - dy / d * w, q[1] + dx / d * w], tip, [q[0] + dy / d * w, q[1] - dx / d * w]], back ? C.silverDeep : C.silver, C.ink, 1.3);
    ruxLine(ctx, pts, glove, 3.3);
  };
  for (const c of RUX_FINGERS[kind] || RUX_FINGERS[0]) finger(c);
  ruxSoft(ctx, [[-5, -5], [4, -6], [8, -3], [8, 4], [3, 6.6], [-5, 5]], glove, C.ink, 1.8);
  finger(RUX_THUMB[kind] || RUX_THUMB[0]);
  ctx.fillStyle = glove; circle(ctx, 2.6, 0.2, 3.8); ctx.fill();
  if (!back) { for (const y of [-2.2, 0.2, 2.6]) ruxLine(ctx, [[-1, y], [3.6, y - 0.4]], C.gloveDeep, 1); }
  ctx.restore();
}
function ruxDrawArm(ctx, S, e, h, kind, back) {
  const C = RUX_PAL, f = Math.sign(S.face) || 1, wr = ruxMix(e, h, 0.86);
  const b = ruxBand([ruxMix(S.sh, e, -0.06), ruxMix(S.sh, e, 0.45), e, ruxMix(e, h, 0.45), ruxMix(e, h, 0.72)], [17, 15.5, 13, 13.4, 16]);
  if (kind === 2 && !back) { const dx = h[0] - e[0], dy = h[1] - e[1], d = Math.hypot(dx, dy) || 1, c = Math.cos(-0.42 * f), s = Math.sin(-0.42 * f), ux = (dx * c - dy * s) / d, uy = (dx * s + dy * c) / d; ruxDrawCane(ctx, [h[0] - ux * 26, h[1] - uy * 26], [h[0] + ux * 74, h[1] + uy * 74], 1.12); }
  // a renda do punho sai por baixo da manga
  for (const y of [-6, -2, 2, 6]) { const dx = h[0] - e[0], dy = h[1] - e[1], d = Math.hypot(dx, dy) || 1, p = [wr[0] - dy / d * y, wr[1] + dx / d * y]; ctx.fillStyle = back ? C.gloveDeep : C.lace; circle(ctx, p[0], p[1], 3.6); ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 1.3; ctx.stroke(); }
  ruxDrawHand(ctx, e, h, f, kind, back);
  ruxShape(ctx, b.out, back ? C.redDeep : C.red, C.ink, 2.4);
  if (!back) { ruxLine(ctx, b.R.slice(0, 4).map((p, i) => ruxMix(p, b.L[i], 0.26)), C.redHi, 2.4); ruxLine(ctx, b.L.slice(0, 4).map((p, i) => ruxMix(p, b.R[i], 0.2)), C.redDeep, 2.6); }
  // canhão largo dobrado, com botão de ouro
  const cuff = ruxBand([ruxMix(e, h, 0.46), ruxMix(e, h, 0.75)], [15.4, 19]);
  ruxShape(ctx, cuff.out, back ? '#170b13' : C.lining, C.ink, 2); ruxLine(ctx, [cuff.L[1], cuff.R[1]], back ? C.goldDeep : C.gold, 2.6);
  if (!back) { const m = ruxMix(e, h, 0.6); ctx.fillStyle = C.goldHi; circle(ctx, m[0], m[1], 2); ctx.fill(); }
}

// ---------- a cabeça ----------
function ruxDrawTail(ctx, S, ex) {
  const p = ex.tail.p, C = RUX_PAL, b = ruxBand(p, [9, 11, 11, 9, 6, 1.5]);
  ruxSoft(ctx, b.out, C.hair, C.ink, 2.2); ruxLine(ctx, p.slice(1, 5).map(q => [q[0] + 1.4, q[1]]), C.hairHi, 1.8);
  const k = ruxMix(p[0], p[1], 0.7), f = Math.sign(S.face) || 1; // o laço
  for (const s of [-1, 1]) ruxSoft(ctx, [k, [k[0] - f * 7, k[1] - 6 + s * 5], [k[0] - f * 13, k[1] + s * 7], [k[0] - f * 7, k[1] + 2 + s * 4]], C.gold, C.ink, 1.6);
  ruxLine(ctx, [k, [p[2][0] - f * 9, p[2][1] + 3], [p[3][0] - f * 12, p[3][1] + 5]], C.ink, 4.4); ruxLine(ctx, [k, [p[2][0] - f * 9, p[2][1] + 3], [p[3][0] - f * 12, p[3][1] + 5]], C.gold, 2.4);
}
function ruxDrawEye(ctx, mood, blink, glow, lw) {
  const C = RUX_PAL, INK = C.ink;
  if (glow > 0.15 && mood !== 'out') { ctx.fillStyle = `rgba(255,47,78,${0.34 * glow})`; ctx.beginPath(); ctx.ellipse(0.52, -0.06, 0.46, 0.3, 0, 0, TAU); ctx.fill(); }
  // sombra do olho: maquiagem de teatro
  ctx.fillStyle = 'rgba(143,27,51,0.34)'; ctx.beginPath(); ctx.ellipse(0.5, -0.1, 0.32, 0.2, 0.1, 0, TAU); ctx.fill();
  if (mood === 'out') { ruxLine(ctx, [[0.34, -0.2], [0.66, 0.06]], INK, lw(2.2)); ruxLine(ctx, [[0.66, -0.2], [0.34, 0.06]], INK, lw(2.2)); return; }
  if (mood === 'pain') { ruxLine(ctx, [[0.32, -0.2], [0.62, -0.06], [0.34, 0.06]], INK, lw(2.4)); return; }
  if (blink || mood === 'yawn') { ruxLine(ctx, [[0.26, -0.04], [0.5, 0.05], [0.78, -0.06]], INK, lw(2.6)); ruxLine(ctx, [[0.26, -0.04], [0.14, -0.1]], INK, lw(1.8)); return; }
  const open = mood === 'fang' || mood === 'bite' ? 0.19 : mood === 'keen' ? 0.13 : 0.145;
  ctx.save(); ctx.beginPath(); ctx.ellipse(0.52, -0.06, 0.26, open, 0.04, 0, TAU);
  ctx.fillStyle = '#fff4f2'; ctx.fill(); ctx.clip();
  ctx.fillStyle = C.eye; circle(ctx, 0.6, -0.06, 0.135); ctx.fill(); ctx.fillStyle = '#40000f'; ctx.beginPath(); ctx.ellipse(0.61, -0.06, 0.04, 0.115, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#ffffff'; circle(ctx, 0.66, -0.12, 0.04); ctx.fill();
  // a pálpebra pesada de quem se entedia
  if (mood === 'calm' || mood === 'smile') { ctx.fillStyle = C.skinDeep; ctx.fillRect(0.2, -0.3, 0.7, 0.185); }
  ctx.restore();
  const lid = mood === 'calm' || mood === 'smile' ? -0.12 : -0.2;
  ruxLine(ctx, [[0.22, lid + 0.09], [0.4, lid], [0.64, lid - 0.02], [0.82, lid + 0.09]], INK, lw(3)); ruxLine(ctx, [[0.26, lid + 0.07], [0.1, lid - 0.02]], INK, lw(2.2));
  ruxLine(ctx, [[0.34, 0.08], [0.56, 0.12], [0.74, 0.06]], 'rgba(143,27,51,0.8)', lw(1.3));
}
function ruxDrawMouth(ctx, mood, lw) {
  const C = RUX_PAL, INK = C.ink, fang = (x, y, l) => ruxShape(ctx, [[x - 0.045, y], [x + 0.045, y], [x, y + l]], '#ffffff', INK, lw(0.9));
  if (mood === 'fang' || mood === 'bite' || mood === 'yawn') {
    const o = mood === 'yawn' ? 0.2 : mood === 'bite' ? 0.17 : 0.12;
    ruxSoft(ctx, [[0.9, 0.5], [0.66, 0.5], [0.46, 0.5], [0.54, 0.6 + o], [0.72, 0.66 + o], [0.88, 0.6 + o]], '#4a0716', INK, lw(1.8));
    ruxLine(ctx, [[0.9, 0.5], [0.68, 0.49], [0.46, 0.52]], C.lip, lw(2.4)); if (mood !== 'yawn') { fang(0.6, 0.52, 0.16); fang(0.8, 0.52, 0.14); }
    return;
  }
  if (mood === 'pain') { ruxSoft(ctx, [[0.88, 0.54], [0.62, 0.54], [0.58, 0.68], [0.84, 0.68]], '#4a0716', INK, lw(1.6)); return; }
  // o meio sorriso, com um canino para fora
  const up = mood === 'smile' ? 0.12 : 0.05;
  ruxLine(ctx, [[0.94, 0.56], [0.74, 0.6], [0.54, 0.56], [0.42, 0.56 - up]], INK, lw(2.2)); ruxLine(ctx, [[0.88, 0.62], [0.74, 0.65], [0.62, 0.62]], C.lip, lw(2.8)); fang(0.6, 0.575, 0.12);
}
function ruxDrawCrown(ctx, wob, lw) {
  // o diadema: aro de ouro na testa e três molduras quadradas quebradas, cada uma num ângulo
  const C = RUX_PAL, INK = C.ink;
  ctx.save(); ctx.rotate(wob);
  ruxLine(ctx, [[0.86, -0.5], [0.4, -0.66], [-0.2, -0.66], [-0.8, -0.44]], INK, lw(6)); ruxLine(ctx, [[0.86, -0.5], [0.4, -0.66], [-0.2, -0.66], [-0.8, -0.44]], C.gold, lw(3.2));
  for (const [x, y, a, s, gap] of [[0.62, -0.86, 0.3, 0.2, 2], [0.14, -1.06, -0.12, 0.29, 1], [-0.4, -0.94, -0.52, 0.22, 3]]) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(a);
    const q = [[-s, s * 1.2], [-s, -s * 1.2], [s, -s * 1.2], [s, s * 1.2]], seg = gap === 1 ? [[q[3], [s, -s * 0.2]], [[s * 0.4, -s * 1.2], q[1], q[0], q[3]]] : gap === 2 ? [[[s, -s * 0.1], q[3], q[0], q[1], [s * 0.3, -s * 1.2]]] : [[q[2], q[3], q[0], [-s, 0]], [[-s * 0.2, -s * 1.2], q[2]]];
    ctx.lineJoin = 'miter'; for (const [c, w] of [[INK, 6.4], [C.gold, 3.4], [C.goldHi, 1]]) for (const p of seg) { ctx.strokeStyle = c; ctx.lineWidth = lw(w); ctx.lineCap = 'butt'; poly(ctx, p); ctx.stroke(); }
    ctx.restore();
  }
  ruxShape(ctx, [[0.42, -0.82], [0.52, -0.66], [0.42, -0.5], [0.32, -0.66]], C.eye, INK, lw(1.4));
  ctx.restore();
}
function ruxDrawHead(ctx, S, view) {
  const q = ruxHeadFrame(S), hr = q.hr, ex = view.extra, t = view.t || 0, mood = ruxFaceOf(view), C = RUX_PAL, INK = C.ink, blink = mood === 'calm' && t % 230 < 7, lw = v => v / hr;
  const nk = ruxBand([ruxMix(S.neck, S.head, -0.2), ruxMix(S.neck, S.head, 0.6)], [12, 11]);
  ruxShape(ctx, nk.out, C.skinDeep, INK, 1.8);
  if (ex) ruxDrawTail(ctx, S, ex);
  ctx.fillStyle = C.hair; circle(ctx, S.head[0], S.head[1], hr); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.save(); ctx.transform(q.nx * q.fa * hr, q.ny * q.fa * hr, -q.ux * hr, -q.uy * hr, S.head[0], S.head[1]);
  // o rosto: testa alta, nariz reto e fino, lábio curto, queixo afilado, maxilar seco
  const jaw = mood === 'yawn' ? 0.16 : mood === 'bite' ? 0.13 : mood === 'fang' ? 0.08 : 0;
  ruxShape(ctx, catmullPts([[-0.36, -0.78], [0.3, -0.9], [0.74, -0.66], [0.88, -0.32], [0.9, -0.12], [1.04, 0.12], [1.16, 0.26], [1.0, 0.36], [0.96, 0.46], [1.0, 0.54], [0.95, 0.64 + jaw], [0.96, 0.74 + jaw], [0.88, 1.0 + jaw], [0.62, 1.08 + jaw], [0.14, 0.86 + jaw * 0.5], [-0.26, 0.5], [-0.42, 0], [-0.36, -0.78]], 3), C.skin, INK, lw(2.4));
  ruxShape(ctx, [[-0.28, 0.36], [0.1, 0.62], [0.5, 0.78 + jaw], [0.72, 0.98 + jaw], [0.58, 1.03 + jaw], [0.14, 0.8 + jaw * 0.5], [-0.24, 0.48]], C.skinDeep, null);
  ruxShape(ctx, [[0.26, 0.26], [0.52, 0.36], [0.3, 0.52], [0.04, 0.4]], 'rgba(188,170,176,0.55)', null);
  ruxLine(ctx, [[0.98, 0.3], [0.9, 0.27]], INK, lw(1.4)); ruxLine(ctx, [[0.9, -0.3], [0.94, -0.06], [1.02, 0.12]], C.skinHi, lw(1.8));
  ruxDrawEye(ctx, mood, blink, ex ? ex.eye : 0, lw);
  const brow = mood === 'fang' || mood === 'bite' || mood === 'keen' ? [[0.2, -0.44], [0.54, -0.42], [0.84, -0.24]] : mood === 'pain' ? [[0.2, -0.32], [0.5, -0.42], [0.8, -0.46]] : [[0.16, -0.36], [0.44, -0.52], [0.8, -0.42]];
  ruxLine(ctx, brow, INK, lw(3)); ruxDrawMouth(ctx, mood, lw);
  // o cabelo penteado para trás, com a mecha branca e a costeleta fina
  ruxShape(ctx, catmullPts([[0.72, -0.78], [0.4, -0.72], [0.1, -0.52], [0.06, -0.14], [0.1, 0.24], [-0.04, 0.44], [-0.16, 0.1], [-0.34, 0.34], [-0.72, 0.42], [-1.06, 0.1], [-1.08, -0.44], [-0.72, -0.96], [-0.1, -1.18], [0.46, -1.1], [0.72, -0.78]], 3), C.hair, INK, lw(2.4));
  ruxShape(ctx, catmullPts([[0.62, -0.84], [0.1, -0.86], [-0.46, -0.62], [-0.98, -0.16], [-0.62, -0.72], [-0.02, -1.04], [0.62, -0.84]], 3), C.streak, null);
  for (const c of [[[0.3, -0.64], [-0.24, -0.48], [-0.86, 0.02]], [[0.06, -0.36], [-0.3, -0.2], [-0.74, 0.22]]]) ruxLine(ctx, c, C.hairHi, lw(1.8));
  ruxSoft(ctx, [[-0.02, -0.14], [-0.2, -0.3], [-0.34, -0.24], [-0.24, 0.06], [-0.12, 0.26], [0.02, 0.16]], C.skin, INK, lw(1.6)); // orelha pontuda
  ctx.fillStyle = C.goldHi; circle(ctx, -0.1, 0.3, 0.07); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = lw(1); ctx.stroke();
  ruxDrawCrown(ctx, ex ? ex.crown : 0, lw);
  ctx.restore();
}

Object.assign(RUX_DEF.look, {
  attach: ruxLookAttach,
  drawBack(ctx, S, view) {
    const fr = ruxFrame(S);
    ctx.save();
    if (S.P[PX.aux] < 1.5 || S.P[PX.aux] > 2.5) ruxDrawCane(ctx, ruxPt(S, fr, fr.T * 1.16, -26), ruxPt(S, fr, -16, 13), 1.06);
    ruxDrawCollarBack(ctx, S, fr);
    ctx.restore();
    if (typeof ruxOrbit2D === 'function') ruxOrbit2D(ctx, S, view);
  },
  drawBody(ctx, S, view) {
    const ex = view.extra, fr = ruxFrame(S), aux = Math.round(S.P[PX.aux]);
    ctx.save();
    if (ex) ruxDrawFlap(ctx, ex.far);
    ruxDrawArm(ctx, S, S.eB, S.hB, aux === 2 ? 0 : clamp(aux, 0, 3), true);
    ruxDrawLeg(ctx, S, S.kB, S.fB, true); ruxDrawLeg(ctx, S, S.kF, S.fF, false);
    if (ex) ruxDrawFlap(ctx, ex.near);
    ruxDrawTorso(ctx, S, fr);
    ruxDrawHead(ctx, S, view);
    ruxDrawCollarFront(ctx, S, fr);
    ctx.restore();
  },
  drawFront(ctx, S) { ctx.save(); ruxDrawArm(ctx, S, S.eF, S.hF, clamp(Math.round(S.P[PX.aux]), 0, 3), false); ctx.restore(); },
});
