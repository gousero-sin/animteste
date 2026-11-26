// The Ocean Dawn — Sargaça, a Floresta que Anda: aparelho físico (só apresentação).
// A CABELEIRA são onze fitas de kelp (PhysRope de 8 a 12 nós) presas em volta do nó de hastes da cabeça. Elas têm EMPUXO:
// as bolsas de ar puxam as pontas para cima (gravidade negativa), então o cabelo sobe e ondula em vez de cair; a corrente
// as leva para trás de quem ela olha, cada fita numa fase, e o movimento dela as arrasta. A FITA da mão da frente é a arma:
// solta (pl 0) ela flutua e ondula; esticada (pl > 0) ela vai da mão até a ponta da pose (a junta `sigil`) com uma folga
// que verga para cima. As BOLSAS DE AR são nove flutuadores âmbar (OrbitSwarm de 9) presos por fios curtos nas costas e nos
// ombros: giram devagar, abrem no golpe que ela leva e ESTOURAM (somem e voltam a crescer). O manto é o pano da vista
// (`look.cloth`): aqui ele só ganha o balanço da corrente e o peso da água.
'use strict';

const ALG_HAIR_N = 11, ALG_RIB_N = 14, ALG_RIB_LEN = 150, ALG_BUD_N = 9;
const ALG_INK = '#0f1a12', ALG_OLIVE = '#3d5a2a', ALG_BOTTLE = '#1f3b2c', ALG_HI = '#6f8f3f', ALG_VEIN = '#a9c76a';
const ALG_AMBER = '#d9a441', ALG_AMBER_HI = '#f3d48a', ALG_AMBER_DEEP = '#8a5a1c', ALG_FOAM = '#e8f2d8';
const ALG_GLOW_RGB = '190,230,140', ALG_AMBER_RGB = '217,164,65', ALG_FOAM_RGB = '232,242,216', ALG_OLIVE_RGB = '61,90,42';
// as onze fitas: ângulo em volta da cabeça (0 = nuca, π = testa, passando pelo alto), comprimento, nós e fase
const ALG_HAIR = (() => {
  const rr = rng(83), out = [];
  for (let i = 0; i < ALG_HAIR_N; i++) {
    const u = i / (ALG_HAIR_N - 1);
    out.push({ th: lerp(-0.25, 2.55, u) + (rr() - 0.5) * 0.18, len: 80 + rr() * 60 + Math.sin(u * Math.PI) * 34, n: 8 + Math.floor(rr() * 5), ph: rr() * TAU, w: 6.4 + rr() * 3.4, front: i >= ALG_HAIR_N - 3 });
  }
  return out;
})();

// referencial da cabeça: up (do pescoço para o alto da cabeça) e fwd (para onde ela olha)
function algHeadFrame(S) {
  const f = Math.sign(S.face) || 1;
  let ux = S.head[0] - S.neck[0], uy = S.head[1] - S.neck[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  return { f, ux, uy, nx: -uy * f, ny: ux * f };
}
// ponto de fixação de uma fita: no contorno do nó, da nuca (θ 0) pelo alto até a testa (θ π)
function algHairRoot(S, th, k = 0.86) {
  const H = algHeadFrame(S), r = S.R.hr * k, c = Math.cos(th), s = Math.sin(th);
  return [S.head[0] + (-H.nx * c + H.ux * s) * r, S.head[1] + (-H.ny * c + H.uy * s) * r];
}
// referencial do tronco (para os fios das bolsas)
function algTrunkAt(S, a, b) {
  const f = Math.sign(S.face) || 1;
  let ux = S.neck[0] - S.hip[0], uy = S.neck[1] - S.hip[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  return [S.hip[0] + ux * d * a - uy * f * b * -1, S.hip[1] + uy * d * a + ux * f * b * -1];
}

function algAttach(view) {
  const ex = {
    F: null, S: null, t: 0, heat: 0, jolt: 0, pulse: 0, vx: 0, vy: 0, drip: [], bub: [], tense: 0, popT: new Array(ALG_BUD_N).fill(0),
    hair: ALG_HAIR.map(h => new PhysRope(h.n, h.len, { grav: -240, damp: 0.93, floor: 0 })),
    rib: new PhysRope(ALG_RIB_N, ALG_RIB_LEN, { grav: -140, damp: 0.94, floor: 0 }),
    buds: new OrbitSwarm(ALG_BUD_N, { radius: 24, flat: 0.42, speed: 0.55, hz: 1.8, zeta: 0.42 }),
  };
  ex.buds.items.forEach((q, i) => { q.seed = 11 + i * 17; q.size = 3.2 + ((i * 5) % 4) * 0.7; });
  ex.ribSeg0 = ex.rib.seg;
  ex.step = (F, T, S, live) => {
    ex.F = F; ex.S = S;
    const s = S.R.s, f = Math.sign(S.face) || 1;
    if (live) { ex.t++; ex.jolt *= 0.9; ex.pulse *= 0.9; for (let i = 0; i < ALG_BUD_N; i++) if (ex.popT[i] > 0) ex.popT[i]--; }
    ex.heat += (clamp(S.P[PX.glow], 0, 1) - ex.heat) * 0.2;
    ex.vx += ((F.vx || 0) - ex.vx) * 0.2; ex.vy += ((F.vy || 0) - ex.vy) * 0.2;
    algStepHair(ex, S, s, f, live);
    algStepRibbon(ex, S, s, f, live);
    // as bolsas: um anel lento nas costas, atrás dos ombros
    const c = algTrunkAt(S, 0.9, 12 * s);
    ex.buds.radius = (24 + ex.heat * 8) * s * (1 + ex.pulse * 0.35);
    ex.buds.step(c[0], c[1], ex.t / 60, live);
    ex.budC = c;
    // o pano do manto: a corrente o balança devagar (fora de fase com o corpo)
    if (live && ex.t % 4 === 0) {
      const g = Math.sin(ex.t * 0.031) * 240 - f * 120;
      for (const cl of view.cloths || []) if (cl.ready) clothGust(cl, g * 0.25, -60);
    }
    // gotas pingando das pontas do manto e da cabeleira
    if (live && ex.t % 9 === 0) algDripSpawn(ex, view);
    if (live) algDripStep(ex);
    // bolhas: sobem do nó da cabeça e das bolsas (ela respira debaixo d'água mesmo fora dela)
    if (live && ex.t % 26 === 0) algBubbleSpawn(ex, S.head[0], S.head[1] - S.R.hr * 0.8, 1, s);
    if (live) algBubbleStep(ex);
  };
  // apanhou: as fitas chicoteiam, o manto bate e as bolsas estouram (de uma a três, conforme o golpe)
  ex.hit = (e, dmg) => {
    const m = 240 + Math.min(dmg, 140) * 6, d = e.dir || 1, px = e.px !== undefined ? e.px : (ex.S ? ex.S.head[0] : 0), py = e.py !== undefined ? e.py : (ex.S ? ex.S.head[1] : 0);
    for (const h of ex.hair) h.kick(px, py, d * m, -m * 0.4, 220);
    ex.rib.kick(px, py, d * m * 0.8, -m * 0.3, 200);
    if (ex.S) ex.buds.kick(ex.S.neck[0], ex.S.neck[1], m * 0.45);
    for (const cl of view.cloths || []) if (cl.ready) clothGust(cl, d * m * 0.8, -m * 0.3);
    ex.jolt = Math.min(1.4, ex.jolt + 0.4 + dmg / 90);
    const n = dmg > 60 ? 3 : dmg > 30 ? 2 : 1;
    let popped = 0;
    for (let k = 0; k < ALG_BUD_N && popped < n; k++) {
      const i = (ex.t * 7 + k * 5) % ALG_BUD_N;
      if (ex.popT[i] > 0) continue;
      ex.popT[i] = 150; popped++;
      const q = ex.buds.items[i];
      if (typeof Particles !== 'undefined') Particles.burst(PT.STREAK, q.x, q.y, 5, { spread: 360, speed: 260, size: 2, life: 0.25, drag: 2.4, alpha: 0.9, rgb: [243, 212, 138] });
    }
    if (ex.S) algBubbleSpawn(ex, ex.S.neck[0], ex.S.neck[1], 2 + popped * 2, ex.S.R.s);
    if (popped && typeof Sound !== 'undefined') Sound.sfx('algFloat', 0.35, { pitch: 1.4 });
  };
  ex.recoil = () => { ex.pulse = 1; };
  ex.land = (v) => { for (const h of ex.hair) if (ex.S) h.kick(ex.S.head[0], ex.S.head[1], 0, v * 0.35, 200); };
  return ex;
}

// cabeleira: presa no contorno do nó; empuxo para cima, corrente para trás, cada fita ondulando numa fase
function algStepHair(ex, S, s, f, live) {
  const sp = Math.min(1.4, Math.hypot(ex.vx, ex.vy) / 600), tt = ex.t / 60;
  for (let j = 0; j < ALG_HAIR_N; j++) {
    const H = ALG_HAIR[j], R = ex.hair[j], root = algHairRoot(S, H.th);
    if (R.ready && Math.hypot(R.pts[0][0] - root[0], R.pts[0][1] - root[1]) > 260) R.ready = false;
    // no boneco da seleção (sem estado de luta) a cabeleira sobe menos, para o nó e as pontas não baterem no selo do cartão
    R.seg = H.len * s * (ex.F && ex.F.hp === undefined ? 0.5 : 1) / (H.n - 1);
    R.step(root, null, live);
    if (!live) continue;
    const P = R.pts, n = R.n;
    for (let i = 1; i < n; i++) {
      const k = i / (n - 1), w = Math.sin(tt * 1.7 - i * 0.55 + H.ph) * (0.55 + ex.jolt * 0.8) * k;
      // a corrente: para trás de quem ela olha e para cima; correndo, a velocidade deita as fitas
      P[i][0] += -f * (0.28 + sp * 0.5) * k + w - (ex.vx / 600) * 0.45 * k;
      P[i][1] += -0.12 * k + Math.cos(tt * 1.3 - i * 0.4 + H.ph) * 0.32 * k - (ex.vy / 600) * 0.3 * k;
    }
  }
}
// a fita: solta, flutua e ondula; esticada, vai da mão à ponta da pose com folga que verga para cima
function algStepRibbon(ex, S, s, f, live) {
  const R = ex.rib, a = S.hF;
  if (R.ready && Math.hypot(R.pts[0][0] - a[0], R.pts[0][1] - a[1]) > 260) R.ready = false;
  const tip = S.sigil;
  let target = ex.ribSeg0 * s;
  if (tip) {
    const d = Math.hypot(tip[0] - a[0], tip[1] - a[1]);
    target = Math.max(d * 1.04 / (R.n - 1), ex.ribSeg0 * s * 0.5);
  }
  // o comprimento muda devagar (a fita estica e recolhe, não pula)
  R.seg += (target - R.seg) * (tip ? 0.55 : 0.18);
  ex.tense += ((tip ? 1 : 0) - ex.tense) * 0.3;
  R.step(a, tip && ex.tense > 0.6 ? tip : null, live);
  if (!live) return;
  const P = R.pts, tt = ex.t / 60;
  for (let i = 1; i < R.n; i++) {
    const k = i / (R.n - 1), w = Math.sin(tt * 2.1 - i * 0.6) * (1 - ex.tense * 0.8) * k;
    P[i][0] += -f * 0.22 * k * (1 - ex.tense) + w * 0.9;
    P[i][1] += -0.1 * k * (1 - ex.tense) + Math.cos(tt * 1.5 - i * 0.5) * 0.3 * k * (1 - ex.tense);
  }
}
// gotas: das pontas do manto e de uma fita do cabelo; caem e somem no chão
function algDripSpawn(ex, view) {
  if (ex.drip.length > 14) return;
  const pick = (ex.t / 9) % 3;
  let p = null;
  if (pick === 0) { const cl = (view.cloths || [])[0]; if (cl && cl.ready) { const c = (ex.t * 3) % cl.cols, i = cl.idx(c, cl.rows - 1); p = [cl.x[i], cl.y[i]]; } }
  else if (pick === 1) { const h = ex.hair[(ex.t * 5) % ALG_HAIR_N]; if (h.ready) p = h.pts[h.n - 1].slice(); }
  else if (ex.rib.ready) p = ex.rib.pts[ex.rib.n - 1].slice();
  if (p && p[1] < -6) ex.drip.push({ x: p[0], y: p[1], vy: 0, life: 50 });
}
function algDripStep(ex) {
  for (const d of ex.drip) { d.vy += 1600 * DT; d.y += d.vy * DT; d.life--; if (d.y >= 0) { d.y = 0; d.life = Math.min(d.life, 6); } }
  ex.drip = ex.drip.filter(d => d.life > 0);
}
// bolhas: nascem num ponto, sobem balançando e estouram no alto (teto 14)
function algBubbleSpawn(ex, x, y, n, s) {
  for (let i = 0; i < n && ex.bub.length < 14; i++) {
    const k = (ex.t * 13 + i * 29) % 97 / 97;
    ex.bub.push({ x: x + (k - 0.5) * 18 * s, y, r: (1.6 + k * 2.6) * s, vy: -(70 + k * 60), ph: k * TAU, life: 70 + Math.floor(k * 40) });
  }
}
function algBubbleStep(ex) {
  for (const b of ex.bub) { b.y += b.vy * DT; b.x += Math.sin(ex.t * 0.12 + b.ph) * 0.5; b.life--; }
  ex.bub = ex.bub.filter(b => b.life > 0);
}
