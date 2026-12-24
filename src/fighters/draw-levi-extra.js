// Tiamara: a vida da hidra (só apresentação) e o HUD.
//  - LvtHydra: onde está cada uma das cinco cabeças, para onde olha, quanto abre a boca e o que sente. DORMINDO: enrolada
//    pequena nas costas dela, de olhos fechados, respirando. ACORDADA: ergue-se no lugar dela, respira, segue o rival com
//    o olhar e reage: encolhe e chia quando a mãe apanha, comemora o acerto, abre o capuz com o rival perto, cutuca a irmã.
//    ATACANDO: vai exatamente onde a simulação diz (entidade `lvtBoca`).
//  - O 3D (src/fx/levi-extra.js) lê isto; sem WebGL, as mesmas cabeças saem em traço 2D (lvtHydra2D).
'use strict';

const LVT_DRAW_N = 26;
// temperamento: quanto demora a seguir (k), amplitude e pressa do balanço, tique nervoso
const LVT_MOOD = [
  { k: 0.07, amp: [5, 7, 8], w: 0.9, tic: 0, gaze: 0.09 },
  { k: 0.11, amp: [16, 9, 20], w: 0.7, tic: 0, gaze: 0.06 },
  { k: 0.12, amp: [17, 8, 12], w: 1.7, tic: 0, gaze: 0.2 },
  { k: 0.24, amp: [9, 9, 12], w: 2.6, tic: 1, gaze: 0.3 },
  { k: 0.14, amp: [6, 6, 8], w: 1.1, tic: 0, gaze: 0.14 },
];
// o ninho onde dormem: relativo à raiz do pescoço (atrás dela, y para cima negativo, z), e para onde o focinho cai
const LVT_BED = [[-34, -52, -16], [-52, -14, -34], [-46, 20, 26], [-50, -58, 20], [-66, -26, 16]];
// nos menus só três ficam de pé, perto dela, para caber no cartão
const LVT_MENU_SPOT = { 0: [-52, -226, -60], 2: [-104, -168, 70], 3: [34, -240, -80], 4: [-64, -104, 80] }, LVT_MENU_SC = 0.7;   // no cartão a ninhada cabe inteira

function lvtResample(N, n) { const out = []; for (let i = 0; i <= n; i++) out.push(mxSpline(N, i / n)); return out; }
const lvtNorm = v => { const d = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / d, v[1] / d, v[2] / d]; };

class LvtHydra {
  constructor() {
    this.H = [0, 1, 2, 3, 4].map(k => ({ k, s: 0, p: null, G: null, N: null, W: null, f: [1, 0, 0], fw: [1, 0, 0], sc: 0.4, scw: 0.4, jaw: 0, jw: 0, lid: 1, roll: 0, look: [0, 0], hood: 0.3, spark: 0, act: 0, seen: null }));
    this.t = 0; this.frame = -1; this.ready = false; this.flinch = 0; this.cheer = 0; this.hiss = 0; this.face = 1; this.hp = -1; this.key = null;
  }
  hurt(dmg) { this.flinch = Math.max(this.flinch, 10 + Math.min(14, dmg * 0.12)); this.hiss = 22; }

  // quem está de pé agora e onde (sim: x, y para baixo, z)
  goal(h, F, M, S, foe) {
    const k = h.k, f = F.face || 1;
    if (!M) { const s = LVT_MENU_SPOT[k]; return s && (k !== 2) ? { on: 1, at: [S.hip[0] + f * s[0], S.hip[1] + 84 + s[1], s[2]] } : { on: 0 }; }
    const c = M.cine;
    if (c && c.a === F.slot && c.id === 'lvtBocas') {
      if (c.f > 226 && k === LVT_CORAL) return { on: 1, at: [F.x - f * 78, -204, 34], pet: 1 };
      return { on: 0, gone: c.f > 30 };
    }
    if (F.st === 'intro' && F.af > 62 && F.af < 116) { const s = LVT_SPOT[k]; return { on: 1, at: [F.x + f * s[0], F.y + s[1], s[2]], yell: 1 }; }
    if (F.st === 'victory' && (k === LVT_CORAL || k === LVT_SAL || k === LVT_TROVAO)) {
      const s = k === LVT_CORAL ? [-74, -150, 40] : LVT_SPOT[k];
      return { on: 1, at: [F.x + f * s[0], F.y + s[1], s[2]], pet: k === LVT_CORAL };
    }
    void foe;
    return lvtIsAwake(F, k) ? { on: 1, at: lvtSpot(F, k) } : { on: 0 };
  }

  tick(F, M, view) {
    const S = view && view.S;
    if (!S || !S.hip) return;
    if (M) { if (this.frame === M.frame && this.key === M) return; this.frame = M.frame; }
    if (this.key !== M) { for (const h of this.H) { h.p = null; h.N = null; } this.key = M; }
    this.t += DT;
    const O = M ? M.fighters[1 - F.slot] : null, f = F.face || 1, t = this.t;
    const foe = O ? [O.x, O.y - 120, 0] : [S.hip[0] + f * 320, S.hip[1] - 70, 60];
    if (O && this.hp >= 0 && O.hp < this.hp - 12) this.cheer = 26;
    this.hp = O ? O.hp : -1;
    if (this.flinch > 0) this.flinch--; if (this.cheer > 0) this.cheer--; if (this.hiss > 0) this.hiss--;
    // a raiz e a cama giram com o tronco: no mortal e na queda a ninhada vai junto, agarrada às costas
    const ax = S.sh[0] - S.hip[0], ay = S.sh[1] - S.hip[1], al = Math.hypot(ax, ay) || 1, ty = -ay / al, tx = ax / al;
    const turn = (x, y) => (ty > 0.8 ? [x, y] : [x * ty - y * tx, x * tx + y * ty]), r0 = M ? lvtRoot(F) : [S.hip[0] + f * LVT_ROOT_X, S.hip[1] - 16, 0], rr = turn(r0[0] - S.hip[0], r0[1] - S.hip[1]);
    this.turn = turn;
    const root = [S.hip[0] + rr[0], Math.min(-12 + (M ? 0 : S.hip[1] + 84), S.hip[1] + rr[1]), 0], near = O ? Math.abs(O.x - F.x) < 230 : false;
    const live = M ? mxOf(M, F.slot, 'lvtBoca') : [];
    if (Math.abs((this.rx === undefined ? root[0] : this.rx) - root[0]) > 160) for (const h of this.H) { h.p = null; h.N = null; }
    this.rx = root[0];
    for (const h of this.H) this.head(h, F, M, S, root, foe, live.find(E => E.c === h.k) || null, near, f, t);
    this.face = f; this.ready = true;
  }

  head(h, F, M, S, root, foe, E, near, f, t) {
    const m = LVT_MOOD[h.k], g = E ? { on: 1, at: [E.x, E.y, E.z] } : this.goal(h, F, M, S, foe), bed = LVT_BED[h.k], ph = h.k * 1.9;
    h.W = h.N; h.fw = h.f; h.scw = h.sc; h.jw = h.jaw;
    h.s = clamp(h.s + (g.on ? (E ? 0.25 : 0.085) : -0.07), 0, 1);
    h.act = E ? 1 : Math.max(0, h.act - 0.12);
    const u = Ease.sine(h.s), over = g.on && h.s < 1 ? Math.sin(h.s * Math.PI) * 0.16 : 0;
    h.sc = g.gone ? Math.max(0, h.sc - 0.05) : Math.min(0.36 + ((M ? 1 : LVT_MENU_SC) - 0.36) * u + over, h.sc + 0.07);
    // a cama: respira devagar, com o focinho apoiado na irmã
    const br = Math.sin(t * 1.5 + ph) * 1.6, bd = this.turn(f * bed[0], bed[1] - br), sleep = [root[0] + bd[0], Math.min(-16 + (M ? 0 : S.hip[1] + 84), root[1] + bd[1]), bed[2]];
    let at = g.on ? g.at.slice() : sleep;
    if (g.on && !E) {
      const w = m.w * t + ph;
      at[0] += Math.sin(w) * m.amp[0]; at[1] += Math.sin(w * 1.31 + 1) * m.amp[1]; at[2] += Math.cos(w * 0.83) * m.amp[2];
      if (m.tic) { const q = Math.sin(t * 9.7 + ph) * Math.sin(t * 2.3); if (q > 0.55) { at[0] += Math.sin(t * 61) * 5; at[1] += Math.cos(t * 53) * 5; } }
      if (this.flinch > 0) { const q = this.flinch / 24; at[0] += (root[0] - at[0]) * 0.34 * q; at[1] += (root[1] - 40 - at[1]) * 0.3 * q; }
      if (this.cheer > 0) at[1] -= Math.abs(Math.sin(this.cheer * 0.36 + h.k)) * 24;
      at[1] = Math.min(at[1], -26 + (M ? 0 : S.hip[1] + 84));
    }
    if (E) h.p = at; else { if (!h.p) h.p = at.slice(); const k = this.flinch > 0 ? 0.4 : h.s < 1 ? 0.2 + 0.2 * h.s : m.k; for (let i = 0; i < 3; i++) h.p[i] += (at[i] - h.p[i]) * k; }
    // o pescoço em repouso: um S que sai para trás e chega na cabeça POR TRÁS (nunca passa na frente da própria cara);
    // atacando, a forma é a da simulação, e a passagem de uma para a outra leva quatro quadros
    const q = Math.max(60, mxDist3(root, h.p)), low = clamp((h.p[1] - root[1] + 90) / 90, 0, 1), up = h.k === LVT_VENENO ? 0.42 : 0.1;
    const G = [[root[0] - f * Math.min(84, q * 0.5), root[1] + 34 * low - q * 0.1 * (1 - low), lerp(root[2], h.p[2], 0.5)], [h.p[0] - h.f[0] * q * (0.5 - up * 0.5), h.p[1] - h.f[1] * q * 0.4 + q * up, h.p[2] - h.f[2] * q * 0.3]];
    h.G = h.G ? [mxLerp3(h.G[0], G[0], 0.3), mxLerp3(h.G[1], G[1], 0.3)] : G;
    // (na mordida comum, só do bote até soltar: armando e esperando a vez, ela mantém o S e a cara à mostra)
    const B = E && LVT_BITES[E.mode], bt = B ? E.t - E.delay : 0, own = E && (!B || (bt > B.T * 0.42 && bt < B.T + B.hold + 4));
    h.mix = clamp((h.mix || 0) + (own ? 0.25 : -0.16), 0, 1);
    let N = [];
    for (let i = 0; i <= LVT_DRAW_N; i++) N.push(lvtBez(root, h.G[0], h.G[1], h.p, i / LVT_DRAW_N));
    if (E) h.last = lvtResample(E.N, LVT_DRAW_N);
    if (h.mix > 0 && h.last) { const e = h.last[LVT_DRAW_N]; N = N.map((p, i) => { const w = i / LVT_DRAW_N, l = h.last[i]; return mxLerp3(p, [l[0] + (h.p[0] - e[0]) * w + (root[0] - h.last[0][0]) * (1 - w), l[1] + (h.p[1] - e[1]) * w + (root[1] - h.last[0][1]) * (1 - w), l[2] + (h.p[2] - e[2]) * w], h.mix); }); }
    if (u < 1) N = N.map((p, i) => mxLerp3(this.curl(root, sleep, i / LVT_DRAW_N, f, h.k), p, u));
    h.N = N;
    if (!h.W) h.W = N;
    // para onde o focinho aponta
    const e = N[LVT_DRAW_N], b = N[LVT_DRAW_N - 4], tan = lvtNorm([e[0] - b[0], e[1] - b[1], e[2] - b[2]]);
    let to = lvtNorm([foe[0] - e[0], foe[1] - e[1], (foe[2] - e[2]) * 0.8]);
    if (g.pet) to = lvtNorm([f, 0.12, 0.5]);
    else if (!E && Math.sin(t * 0.37 + h.k * 2.6) > 0.86) to = lvtNorm([to[0] * 0.5 - f * 0.1, to[1] - 0.4, -Math.sign(e[2]) * 0.9]);   // olha de lado para uma irmã
    let go = E && E.trail ? lvtNorm(mxLerp3(tan, to, 0.25)) : E && E.mode === 'carona' ? lvtNorm([f * 0.9, 0.7, 0.2]) : lvtNorm(mxLerp3(tan, to, E ? (E.on || E.near ? 0.55 : 0.94) : 0.8));   // de boca armada, a cara é para o rival
    if (E && E.mode === 'veneno' && E.t > 5 && E.t < 24) go = lvtNorm([E.dir, 0.55, -0.35]);
    if (E && E.mode === 'sal' && E.t > 8 && E.t < 28) go = lvtNorm([E.dir, 0.6, -E.z * 0.004]);
    const rq = this.turn(-f * 0.75, 0.42), rest = lvtNorm([rq[0], rq[1], h.k % 2 ? 0.5 : -0.35]);
    h.f = lvtNorm(mxLerp3(h.f, mxLerp3(rest, go, u), E ? 0.55 : 0.2));
    h.look[0] += (clamp((to[1] - h.f[1]) * 0.2, -0.3, 0.3) - h.look[0]) * m.gaze; h.look[1] = Math.sin(t * 0.8 + ph) * 0.12;
    // boca, pálpebra, capuz
    let jaw = 0.05 + Math.max(0, Math.sin(t * 1.5 + ph)) * 0.06;
    if (this.hiss > 0 || g.yell) jaw = 0.72 + Math.sin(t * 40 + ph) * 0.06;
    if (this.cheer > 0) jaw = 0.5 * Math.abs(Math.sin(this.cheer * 0.4 + h.k));
    if (!g.on) jaw = 0.03;
    if (E) jaw = E.delay && E.t <= E.delay ? 0.42 + Math.sin(t * 22 + ph) * 0.2 : E.jaw;   // na fila da comida, bate o queixo
    h.jaw += (jaw - h.jaw) * (E ? 0.75 : 0.35);
    const blink = Math.sin(t * 0.9 + ph * 3) > 0.985 ? 1 : 0, lazy = h.k === LVT_SAL ? 0.42 : h.k === LVT_VENENO ? 0.2 : h.k === LVT_TROVAO ? 0 : 0.12;
    h.lid += ((g.on ? (g.pet ? 0.86 : Math.max(blink, E ? 0 : lazy)) : 1) - h.lid) * 0.35;
    h.hood += ((E || near || this.hiss > 0 ? 1 : 0.42) - h.hood) * 0.14;
    h.roll += (((E ? 0 : Math.sin(t * m.w * 0.6 + ph) * 0.16) + (g.on ? 0 : 0.5 * (h.k % 2 ? 1 : -1))) - h.roll) * 0.2;
    h.spark = (this.hiss > 0 || E) ? 1 : 0;
  }

  // pescoço dormindo: uma volta curta, como cobra no cesto
  curl(root, bed, u, f, k) {
    const a = u * 4.4 + k, r = 15 * Math.sin(Math.PI * Math.min(1, u * 1.05));
    return [root[0] + (bed[0] - root[0]) * u - f * Math.abs(Math.sin(a)) * r * 0.7, root[1] + (bed[1] - root[1]) * u + Math.cos(a) * r, bed[2] * u + Math.sin(a * 1.3) * r * 0.5];
  }

  // tudo o que o desenho precisa, interpolado, em coordenadas da vista 3D (y para cima)
  at(h, alpha, S) {
    const P = [], n = LVT_DRAW_N, sc = lerp(h.scw, h.sc, alpha);
    for (let i = 0; i <= n; i++) { const a = h.W[i], b = h.N[i]; P.push([a[0] + (b[0] - a[0]) * alpha, -(a[1] + (b[1] - a[1]) * alpha), a[2] + (b[2] - a[2]) * alpha]); }
    const f = lvtNorm(mxLerp3(h.fw, h.f, alpha)), v = [f[0], -f[1], f[2]], e = P[n], head = e.slice();
    // o fim do pescoço entra por trás do crânio
    const bk = [e[0] - v[0] * 24 * sc, e[1] - v[1] * 24 * sc, e[2] - v[2] * 24 * sc];
    P[n] = bk; for (let i = 1; i <= 4; i++) { const w = (1 - i / 5) * (1 - i / 5), q = P[n - i], g = [bk[0] - v[0] * 9 * i * sc, bk[1] - v[1] * 9 * i * sc, bk[2] - v[2] * 9 * i * sc]; P[n - i] = mxLerp3(q, g, w * 0.8); }
    return { P, head, f: v, scale: sc, roll: h.roll, jaw: lerp(h.jw, h.jaw, alpha), lid: h.lid, face: this.face };
  }
}

// ---------- sem WebGL: a mesma hidra em traço ----------
const LVT_INK_2D = [['#E9EDE6', '#9FC3D6', '#5FB2DE'], ['#1D3868', '#4A73A8', '#4FF0F0'], ['#4F9A3A', '#D8E07A', '#B45CFF'], ['#EDBE33', '#2A2320', '#FFF27A'], ['#E4573D', '#FBE3BE', '#F2C24B']];
function lvtHead2D(ctx, k, p, f, s, jaw, lid) {
  const c = LVT_INK_2D[k], sx = f[0] < 0 ? -1 : 1, a = Math.atan2(-f[1], Math.abs(f[0]));
  ctx.save(); ctx.translate(p[0], -p[1]); ctx.scale(sx * s, s); ctx.rotate(a);
  const long = [74, 40, 56, 64, 64][k], tall = [17, 28, 16, 34, 26][k];
  lvtSoft(ctx, [[-26, 4], [-10, 6], [long * 0.9, 2 + jaw * 26], [long * 0.8, 12 + jaw * 34], [6, 20 + (k === 1 ? 12 : 0)], [-24, 16]], c[k === 3 ? 0 : 1], '#0b0b10', 3);
  if (k === 0) for (const x of [-14, 0, 14, 28]) lvtShape(ctx, [[x - 5, -tall + 4], [x - 12, -tall - 26 + x * 0.4], [x + 6, -tall + 6]], '#8FD3F2', '#0b0b10', 2.4);
  if (k === 2) lvtSoft(ctx, [[-14, -26], [-44, -8], [-40, 44], [-22, 66], [-8, 30], [-6, 0]], c[0], '#0b0b10', 3);
  if (k === 3) lvtShape(ctx, [[14, -tall], [4, -tall - 22], [-6, -tall - 4], [-16, -tall - 20], [-28, -14]], c[1], '#0b0b10', 2.6);
  if (k === 4) for (const q of [[[-8, -20], [-22, -46], [-28, -74]], [[-20, -42], [-4, -58]], [[-24, -58], [-42, -70]]]) { lvtLine(ctx, q, '#0b0b10', 10); lvtLine(ctx, q, '#FF7B5C', 6); }
  lvtSoft(ctx, [[-28, -10], [-12, -tall], [10, -tall * 0.92], [long * 0.6, -10], [long, -4], [long, 5], [20, 4], [-26, 10]], c[0], '#0b0b10', 3);
  for (let i = 0; i < 4; i++) { const x = long * (0.4 + i * 0.16); lvtShape(ctx, [[x - 3, 3], [x, 13 + (k === 1 ? 10 : 0)], [x + 3, 3]], '#fffbe6', '#0b0b10', 1.4); }
  if (k === 1) { lvtLine(ctx, [[0, -26], [24, -58], [52, -44]], '#0b0b10', 4); ctx.fillStyle = '#C8FFFF'; circle(ctx, 54, -42, 8); ctx.fill(); ctx.stroke(); }
  if (lid > 0.7) lvtLine(ctx, [[4, -8], [18, -7]], '#0b0b10', 3.4); else { ctx.fillStyle = '#fff8e0'; circle(ctx, 11, -9, 7.5); ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = '#0b0b10'; ctx.stroke(); ctx.fillStyle = c[2]; circle(ctx, 13, -9, 4.4); ctx.fill(); ctx.fillStyle = '#0b0b10'; ctx.fillRect(12.4, -13, 1.8, 8); }
  ctx.restore();
}
function lvtHydra2D(ctx, hy, S, alpha, front) {
  for (const h of hy.H.slice().sort((a, b) => a.N[LVT_DRAW_N][2] - b.N[LVT_DRAW_N][2])) {
    const Q = hy.at(h, alpha, S), z = Q.head[2];
    if ((z > 0) !== front || Q.scale < 0.03) continue;
    const c = LVT_INK_2D[h.k], pts = Q.P.filter((_, i) => i % 2 === 0).map(p => [p[0], -p[1]]);
    lvtLine(ctx, pts, '#0b0b10', 38 * Q.scale); lvtLine(ctx, pts, c[0], 31 * Q.scale); lvtLine(ctx, pts, c[1], 10 * Q.scale);
    lvtHead2D(ctx, h.k, Q.head, Q.f, Q.scale, Q.jaw, Q.lid);
  }
}
const lvtNo3D = () => typeof MatrixView === 'undefined' || !MatrixView.active();

// ---------- HUD: cinco cabecinhas na ordem da fila, com o tempo de cada uma ----------
const LVT_HUD_NAMES = ['SAL', 'ABISMO', 'VENENO', 'TROVÃO', 'CORAL'];
function lvtHudIcon(ctx, k, x, y, r, on, f) {
  ctx.save(); ctx.translate(x, y); ctx.scale(f * r / 40, r / 40); ctx.translate(-12, 4);
  if (!on) ctx.globalAlpha = 0.42;
  lvtHead2D(ctx, k, [0, 0, 0], [1, 0, 0], 0.72, on ? 0.35 : 0, on ? 0 : 1);
  ctx.restore();
}
Object.assign(LVT_DEF.look, {
  hudLabel(M, F) {
    const n = F.lvtQ ? F.lvtQ.length : 0;
    if (F.lvtArmor > 0) return { text: 'CASCA DE CORAL', color: '#ffb08e', state: 'casca' };
    if (n === LVT_MAX) return { text: 'NINHADA COMPLETA', color: '#fff0b0', state: 'cheia' };
    return n ? { text: `PRÓXIMA: ${LVT_HUD_NAMES[F.lvtQ[0].k]}`, color: LVT_INK_2D[F.lvtQ[0].k][0], state: 'fila' } : { text: 'TODAS DORMEM', color: '#9fb8b2', state: 'sono' };
  },
  hudDraw(ctx, M, F, { x, y, w, h, K, side }) {
    if (!F.lvtQ) return;
    const left = side !== 1 && side !== 'right', r = 20 * K, gap = r * 2.24, cy = y - 32 * K;
    const order = F.lvtQ.map(q => q.k).concat([0, 1, 2, 3, 4].filter(k => !lvtIsAwake(F, k)));
    ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    order.forEach((k, i) => {
      const q = F.lvtQ[i], on = !!q, cx = left ? x + r + 4 * K + i * gap : x + w - r - 4 * K - i * gap, R = on ? (i === 0 ? r * 1.12 : r) : r * 0.78;
      ctx.fillStyle = on ? '#0d2a30' : 'rgba(12,20,26,0.72)'; circle(ctx, cx, cy, R); ctx.fill(); ctx.strokeStyle = '#000'; ctx.lineWidth = 3 * K; ctx.stroke();
      if (on) {
        const u = q.t / LVT_LIFE;
        ctx.strokeStyle = u < 0.2 && ((M.frame || 0) >> 2) % 2 ? '#ffffff' : LVT_INK_2D[k][k === 1 ? 2 : 0]; ctx.lineWidth = 3.4 * K;
        ctx.beginPath(); ctx.arc(cx, cy, R, -Math.PI / 2, -Math.PI / 2 + TAU * u); ctx.stroke();
      }
      lvtHudIcon(ctx, k, cx, cy, R * 0.92, on, left ? 1 : -1);
      if (i === 0 && on) lvtShape(ctx, [[cx - 5 * K, cy - R - 9 * K], [cx + 5 * K, cy - R - 9 * K], [cx, cy - R - 2 * K]], '#fff0b0', '#000', 1.6 * K);
    });
    void h;
    ctx.restore();
  },
});
