// Aparelho da Raposa de Nove Caudas: tudo o que tem física própria pendurada no corpo. As NOVE CAUDAS são cordas (PhysRope)
// presas no cóccix e puxadas, ponto a ponto, para um leque que segue o tronco: abrem para cima e para trás, balançam com a
// respiração, ficam para trás na corrida e chicoteiam no golpe. Cauda gasta murcha (pende, curta e apagada) e volta a crescer
// pelo estado da simulação (F.hulTails, F.hulGrow). Também: cabelo branco-prateado em mechas, as duas mechas da frente, a
// borla vermelha do grampo, o pibo (a fita de seda que passa pelas costas, presa nos dois cotovelos), as mangas largas (pano)
// e os fogos-fátuos que acompanham a raposa. Só apresentação.
'use strict';

const HUL_TAIL_N = 9, HUL_TAIL_SEG = 9;
const HUL_TAIL_LEN = [112, 122, 130, 136, 140, 136, 130, 122, 112];
// ordem em que as caudas ficam: as do meio são as últimas a murchar (o leque perde as pontas primeiro)
const HUL_TAIL_ORDER = [4, 3, 5, 2, 6, 1, 7, 0, 8];
const HUL_HAIR_N = 7, HUL_HAIR_LEN = [126, 142, 152, 150, 142, 130, 114];
const HUL_WISP_AMB = 3;
const HUL_FIRE_INK = '#06302e', HUL_FIRE_DEEP = '#1f8f86', HUL_FIRE = '#7fe3d2', HUL_FIRE_PALE = '#c9fbf1', HUL_FIRE_CORE = '#ffffff';
const HUL_FIRE_RGB = [127, 227, 210];

// referencial do corpo: u (do quadril ao pescoço), n (para a frente do rosto), f = lado, fa = achatamento no giro
function hulFrame(S) {
  const f = Math.sign(S.face) || 1, fa = Math.abs(S.face);
  let ux = S.neck[0] - S.hip[0], uy = S.neck[1] - S.hip[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  return { f, fa, ux, uy, nx: -uy * f, ny: ux * f };
}
const hulBodyAt = (S, Fr, a, b) => [S.hip[0] + Fr.ux * a + Fr.nx * b, S.hip[1] + Fr.uy * a + Fr.ny * b];
function hulHeadFrame(S) {
  const f = Math.sign(S.face) || 1, fa = Math.abs(S.face);
  let ux = S.head[0] - S.neck[0], uy = S.head[1] - S.neck[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  return { f, fa, ux, uy, nx: -uy * f, ny: ux * f };
}
function hulHeadPt(S, H, lx, ly) {
  const hr = S.R.hr, k = Math.max(0.5, H.fa);
  return [S.head[0] + H.nx * lx * hr * k - H.ux * ly * hr, S.head[1] + H.ny * lx * hr * k - H.uy * ly * hr];
}

// quantas caudas, quanto a próxima cresceu, e quantas estavam há pouco (para o murchar não ser seco)
function hulTailState(F) {
  const n = F && F.hulTails !== undefined ? F.hulTails : HUL_TAIL_N;
  // na Raposa Celeste as nove ficam abertas e acesas até virarem a raposa grande (a simulação já as gastou)
  const M = typeof G !== 'undefined' && G ? G.M : null, c = M && M.cine;
  if (F && c && c.id === 'hulFox' && c.a === F.slot) return { n: c.f < 60 ? HUL_TAIL_N : 0, grow: 0 };
  return { n, grow: F && F.hulGrow ? F.hulGrow : 0 };
}
// fator de cada cauda: 1 aberta, 0 murcha, entre os dois a que está crescendo
function hulTailLife(n, grow, i) {
  const rank = HUL_TAIL_ORDER.indexOf(i);
  if (rank < n) return 1;
  if (rank === n) return clamp(grow, 0, 1);
  return 0;
}
// ângulo da cauda no leque, medido do "para cima" do tronco em direção às costas (rad)
const hulTailAngle = j => (2 + j * 13.5) * DEG;

// alvo de uma cauda: do cóccix em leque, abrindo mais na ponta, com a onda da respiração e o arrasto da corrida
function hulTailTarget(root, Fr, j, len, life, t, drag, whip, out) {
  const n = HUL_TAIL_SEG, seg = len / (n - 1), sway = Math.sin(t * 1.25 + j * 0.74) * 0.08 + Math.sin(t * 2.3 + j * 1.9) * 0.025;
  const open = lerp(2.35, hulTailAngle(j), life);   // murcha: pende para baixo e para trás
  let th = open + sway + drag * (0.26 + j * 0.02) + whip * Math.sin(t * 9 + j) * 0.14;
  // as de cima arqueiam para trás, as de baixo enrolam para cima; a ponta fecha um pouco mais
  const bend = lerp(0.62, -0.62, j / 8) * life;
  let x = root[0], y = root[1];
  out[0][0] = x; out[0][1] = y;
  for (let k = 1; k < n; k++) {
    const u = k / (n - 1);
    th += bend / (n - 1) * (u > 0.7 ? 1.9 : 0.75) + Math.sin(t * 1.7 + j + k * 0.5) * 0.02;
    const dx = Fr.ux * Math.cos(th) - Fr.nx * Math.sin(th), dy = Fr.uy * Math.cos(th) - Fr.ny * Math.sin(th);
    x += dx * seg; y += dy * seg;
    out[k][0] = x; out[k][1] = y;
  }
}
// gota de fogo-de-raposa que sobe e some (Kairos quando há WebGL, partícula quando não há)
function hulEmber(x, y, vx = 0, size = 3.4) {
  Particles.spawn(PT.SPARK, x, y, vx, -90 - Math.random() * 60, { life: 0.6 + Math.random() * 0.3, size, drag: 1.4, grav: -120, rgb: HUL_FIRE_RGB });
}

function hulAttach(view) {
  const ex = {
    F: null, t: 0, heat: 0, whip: 0, pulse: 0, last: 9, spentFx: 0,
    tails: HUL_TAIL_LEN.map(len => new PhysRope(HUL_TAIL_SEG, len, { grav: 260, damp: 0.93, floor: 6 })),
    tgt: Array.from({ length: HUL_TAIL_SEG }, () => [0, 0]),
    life: new Array(HUL_TAIL_N).fill(1),
    hair: HUL_HAIR_LEN.map((len, i) => new PhysRope(7, len, { grav: 2200 + i * 40, damp: 0.9 })),
    lockF: new PhysRope(4, 34, { grav: 1700, damp: 0.93 }), lockB: new PhysRope(4, 30, { grav: 1700, damp: 0.93 }),
    tassel: new PhysRope(5, 40, { grav: 1500, damp: 0.95 }),
    pibo: new PhysRope(12, 230, { grav: 900, damp: 0.96 }),
    sash: new PhysRope(5, 56, { grav: 1500, damp: 0.96 }), sashB: new PhysRope(5, 44, { grav: 1500, damp: 0.96 }),
    earF: { a: 0, v: 0 }, earB: { a: 0, v: 0 }, lastHead: null,
    wisps: new OrbitSwarm(HUL_WISP_AMB, { radius: 96, flat: 0.5, speed: 1.3, hz: 1.8, zeta: 0.6 }),
    sleeveF: null, sleeveB: null,
  };
  ex.wisps.items.forEach((q, i) => { q.seed = 5 + i * 7; });
  ex.step = (F, T, S, live) => {
    ex.F = F; ex.S = S;
    const Fr = hulFrame(S), H = hulHeadFrame(S), s = S.R.s, tw = S.R.tw, f = Fr.f;
    if (live) ex.t++;
    const tm = ex.t / 60, st = hulTailState(F);
    ex.heat += (clamp(S.P[PX.glow], 0, 1) - ex.heat) * 0.2;
    ex.pulse *= 0.9;
    // golpe: as caudas chicoteiam enquanto o corpo bate
    ex.whip = Math.max(ex.whip * 0.9, F.st === 'attack' ? 0.6 + ex.heat * 0.4 : 0);
    // cauda gasta: fumaça de fogo onde ela murchou
    if (live && st.n < ex.last) ex.spentFx = 1;
    ex.last = st.n;
    // ---- as nove caudas ----
    const root = hulBodyAt(S, Fr, 4 * s, -tw * 0.58 * Math.max(0.55, Fr.fa));
    const drag = clamp(F.vx * f / 900, -1, 1);
    for (let j = 0; j < HUL_TAIL_N; j++) {
      const r = ex.tails[j], want = hulTailLife(st.n, st.grow, j);
      ex.life[j] += (want - ex.life[j]) * (want > ex.life[j] ? 0.08 : 0.16);
      hulTailTarget(root, Fr, j, HUL_TAIL_LEN[j] * s, ex.life[j], tm, drag, ex.whip, ex.tgt);
      r.step(root, null, live);
      if (!live) continue;
      // puxa cada ponto para o leque: firme na raiz, solto na ponta (a ponta atrasa e chicoteia)
      const P = r.pts, O = r.old, life = ex.life[j];
      for (let k = 1; k < HUL_TAIL_SEG; k++) {
        const u = k / (HUL_TAIL_SEG - 1), kk = lerp(0.34, 0.07, u) * lerp(0.45, 1, life);
        const dx = (ex.tgt[k][0] - P[k][0]) * kk, dy = (ex.tgt[k][1] - P[k][1]) * kk;
        P[k][0] += dx; P[k][1] += dy; O[k][0] += dx * 0.62; O[k][1] += dy * 0.62;
      }
    }
    // ---- cabelo: das costas da cabeça até a cintura ----
    const spd = clamp(-F.vx * f / 900, -1, 1);
    ex.hair.forEach((r, i) => {
      const u = i / (HUL_HAIR_N - 1);
      r.step(hulHeadPt(S, H, -0.2 - u * 0.86, -0.7 + u * 1.1), null, live);
      if (!live) return;
      const P = r.pts;
      for (let k = 2; k < P.length; k++) P[k][0] += (-f * (0.05 + spd * 0.18) + Math.sin(tm * 1.4 + i + k * 0.4) * 0.05) * (k / P.length);
    });
    ex.lockF.step(hulHeadPt(S, H, -0.12, -0.44), null, live);
    ex.lockB.step(hulHeadPt(S, H, -0.32, -0.5), null, live);
    ex.tassel.step(hulHeadPt(S, H, -0.86, -1.3), null, live);
    // ---- o pibo: preso nos dois cotovelos, pende pelas costas e flutua ----
    ex.pibo.step(S.eF, S.eB, live);
    if (live) {
      const P = ex.pibo.pts;
      for (let k = 1; k < P.length - 1; k++) {
        const u = k / (P.length - 1), bow = Math.sin(u * Math.PI);
        P[k][0] += (-f * 0.55 * bow + Math.sin(tm * 1.6 + k * 0.6) * 0.18 * bow) + spd * 0.4 * bow;
        P[k][1] += Math.cos(tm * 1.2 + k * 0.5) * 0.12 * bow - 0.1 * bow;
      }
    }
    // faixa da cintura: as duas pontas do laço
    const knot = hulBodyAt(S, Fr, 14 * s, tw * 0.5 * Math.max(0.5, Fr.fa));
    ex.sash.step(knot, null, live); ex.sashB.step([knot[0] - f * 3, knot[1] + 1], null, live);
    // ---- orelhas: mola que atrasa no movimento da cabeça e treme às vezes ----
    if (live) {
      const hp = S.head, last = ex.lastHead || hp, ax = (hp[0] - last[0]) * f, ay = hp[1] - last[1];
      ex.lastHead = [hp[0], hp[1]];
      for (const [E, k] of [[ex.earF, 1], [ex.earB, 0.8]]) {
        const twitch = (ex.t + (k === 1 ? 0 : 23)) % 211 < 6 ? -0.35 : 0;
        E.v += (-(E.a - twitch) * 0.22 - ax * 0.012 * k + ay * 0.008) ; E.v *= 0.78; E.a = clamp(E.a + E.v, -0.6, 0.5);
      }
    }
    // ---- mangas largas: pano preso no antebraço ----
    if (!ex.sleeveF && typeof Cloth !== 'undefined') {
      ex.sleeveF = new Cloth({ type: 'strip', bone: ['eF', 'hF'], at: 0.42, cols: 3, rows: 5, w: 30, len: 46, color: '#7a1622', edge: '#d9a441', line: 'rgba(40,0,10,0.4)', sheen: 'rgba(255,214,150,0.28)', tatter: 0, wind: 60, lift: 0.1, flare: 0.5, grav: 1500, layer: 'front', seed: 3 }, S.R);
      ex.sleeveB = new Cloth({ type: 'strip', bone: ['eB', 'hB'], at: 0.42, cols: 3, rows: 5, w: 28, len: 42, color: '#55101a', edge: '#9a6a1e', line: 'rgba(30,0,8,0.4)', tatter: 0, wind: 60, lift: 0.1, flare: 0.5, grav: 1500, layer: 'front', seed: 9 }, S.R);
    }
    if (ex.sleeveF) { ex.sleeveF.step(S, F, live, ex.t / 60); ex.sleeveB.step(S, F, live, ex.t / 60); }
    // ---- fogos-fátuos em volta: mais e maiores com as caudas cheias ----
    const cx = root[0] - f * 40 * s, cy = root[1] - 70 * s;
    ex.wisps.radius = 80 + st.n * 3;
    ex.wisps.step(cx, cy, tm, live);
    if (!live) return;
    if (ex.spentFx > 0.98) {
      for (let j = 0; j < HUL_TAIL_N; j++) {
        if (HUL_TAIL_ORDER.indexOf(j) !== st.n) continue;
        const p = ex.tails[j].pts[HUL_TAIL_SEG - 2];
        for (let i = 0; i < 6; i++) hulEmber(p[0] + (Math.random() - 0.5) * 20, p[1] + (Math.random() - 0.5) * 20, F.vx * 0.1, 4.6);
      }
    }
    ex.spentFx *= 0.6;
    // faíscas soltas das pontas das caudas abertas (poucas: não é clarão)
    if (ex.t % 9 === 0 && st.n > 0) {
      const j = HUL_TAIL_ORDER[(ex.t / 9 | 0) % Math.max(1, st.n)], p = ex.tails[j].pts[HUL_TAIL_SEG - 1];
      if (p[1] < -10) hulEmber(p[0], p[1], F.vx * 0.15, 2.6 + (st.n >= 9 ? 1.4 : 0));
    }
  };
  ex.hit = (e, dmg) => {
    const m = 300 + Math.min(dmg, 140) * 6, d = e.dir || 1;
    for (const r of ex.tails) r.kick(e.px, e.py, d * m, -m * 0.4, 260);
    for (const r of ex.hair) r.kick(e.px, e.py, d * m, -m * 0.5, 220);
    ex.pibo.kick(e.px, e.py, d * m, -m * 0.4, 220);
    ex.tassel.kick(e.px, e.py, d * m, -m * 0.4, 140);
    ex.wisps.kick(e.px, e.py, m * 0.5);
    ex.earF.v -= 0.3; ex.earB.v -= 0.25;
  };
  ex.recoil = () => { ex.pulse = 1; };
  return ex;
}
