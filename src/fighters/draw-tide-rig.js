// Aparelho da Iara das Marés: tudo o que tem física própria pendurada no corpo e as peças de água das mãos. Cabelo de água de
// verdade (mechas em PhysRope que flutuam, ondulam e pingam), globos em órbita (OrbitSwarm, com bolhas que se juntam e se soltam;
// quantos e de que tamanho vem do reservatório), chicote em corda, colares e cordões de conchas, filamentos da mão aos globos.
// A água é sempre opaca: corpo azul-petróleo, contorno de tinta, brilho e espuma por cima, para ler em palco claro. Só apresentação.
'use strict';

const TDE_HAIR_N = 9, TDE_HAIR_SEG = 8;     // mechas e pontos por mecha
const TDE_HAIR_LEN = [176, 202, 214, 188, 150, 196, 128, 160, 120];
const TDE_ORBIT_N = 6;
const TDE_ORBIT_R = 104;
const TDE_WHIP_N = 11, TDE_WHIP_LEN = 136;
const TDE_DRIP_EVERY = 11;
const TDE_INK = '#052631', TDE_SHADE = '#0a5568', TDE_BASE = '#13869a', TDE_HI = '#39bfd0', TDE_FOAM = '#e6fbff', TDE_MID = '#0e6e82';
const TDE_DROP_RGB = [24, 134, 158];

// referencial do corpo: u (do quadril ao pescoço), n (para a frente do rosto), f = lado, fa = achatamento no giro
function tdeFrame(S) {
  const f = Math.sign(S.face) || 1, fa = Math.abs(S.face);
  let ux = S.neck[0] - S.hip[0], uy = S.neck[1] - S.hip[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  return { f, fa, ux, uy, nx: -uy * f, ny: ux * f };
}
const tdeBodyAt = (S, Fr, a, b) => [S.hip[0] + Fr.ux * a + Fr.nx * b, S.hip[1] + Fr.uy * a + Fr.ny * b];
function tdeHeadFrame(S) {
  const f = Math.sign(S.face) || 1, fa = Math.abs(S.face);
  let ux = S.head[0] - S.neck[0], uy = S.head[1] - S.neck[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  return { f, fa, ux, uy, nx: -uy * f, ny: ux * f };
}
function tdeHeadPt(S, H, lx, ly) {
  const hr = S.R.hr, k = Math.max(0.5, H.fa);
  return [S.head[0] + H.nx * lx * hr * k - H.ux * ly * hr, S.head[1] + H.ny * lx * hr * k - H.uy * ly * hr];
}

// gota opaca que cai: 3D quando há WebGL, partícula quando não há. Ao tocar o chão vira um respingo pequeno
function tdeDrop(x, y, vx = 0, speed = 70, size = 4.2) {
  if (typeof Kairos !== 'undefined' && Kairos.gl) {
    Kairos.debris('drop', x, y, 1, { dir: 90, spread: 40, speed, size, life: 1.6, color: 0x1a8ea6, z: 0, vz: 0, grav: 1500 });
  } else Particles.spawn(PT.BLOOD, x, y, vx, 50, { life: 1.4, size: size * 0.8, drag: 0.3, grav: 1500, rgb: TDE_DROP_RGB });
}

function tdeAttach(view) {
  const ex = {
    F: null, t: 0, lvl: 1, pulse: 0, gather: 0, lastHeld: 100,
    hair: TDE_HAIR_LEN.map((len, i) => new PhysRope(TDE_HAIR_SEG, len, { grav: i % 3 === 2 ? 620 : 460, damp: 0.95 })),
    orbit: new OrbitSwarm(TDE_ORBIT_N, { radius: TDE_ORBIT_R, flat: 0.4, speed: 1.15, hz: 2.1, zeta: 0.62 }),
    whip: new PhysRope(TDE_WHIP_N, TDE_WHIP_LEN, { grav: 520, damp: 0.93 }),
    shellA: new PhysRope(6, 58, { grav: 1400, damp: 0.96 }), shellB: new PhysRope(5, 38, { grav: 1400, damp: 0.96 }),
    tieA: new PhysRope(4, 44, { grav: 1500, damp: 0.965 }), tieB: new PhysRope(4, 32, { grav: 1500, damp: 0.965 }),
    earring: new PhysRope(3, 15, { grav: 1400, damp: 0.95 }),
    orbiters: [],
  };
  ex.orbit.items.forEach((q, i) => { q.seed = 13 + i * 11; });
  ex.step = (F, T, S, live) => {
    ex.F = F; ex.S = S;
    const Fr = tdeFrame(S), H = tdeHeadFrame(S), s = S.R.s, tw = S.R.tw, f = Fr.f;
    if (live) ex.t++;
    const held = F.tdeHeld === undefined ? 100 : tdeAvail(F);
    ex.lvl += (held / TDE_TOTAL - ex.lvl) * 0.08;
    ex.pulse *= 0.9;
    ex.gather = Math.max(0, ex.gather - 0.03);
    // cabelo: raízes do alto da cabeça até a nuca; a água flutua para trás e escorre devagar
    const tm = ex.t / 60, spd = clamp(-F.vx * f / 900, -1, 1);
    ex.hair.forEach((r, i) => {
      const u = i / (TDE_HAIR_N - 1);
      const root = tdeHeadPt(S, H, 0.4 - u * 1.36, -0.92 + u * 1.06);
      r.step(root, null, live);
      if (!live) return;
      const P = r.pts, n = P.length;
      for (let k = 2; k < n; k++) {
        const v = k / n, w = Math.sin(tm * (1.7 + i * 0.13) + k * 0.34 + i * 1.3);
        // ondula de lado e sobe na ponta: é o que faz parecer água, não pano
        P[k][0] += (-f * (0.085 + spd * 0.22) + w * 0.13) * v;
        P[k][1] += Math.cos(tm * 1.3 + k * 0.4 + i) * 0.06 * v;
      }
      // alisa a mecha: a água faz curva, não quina
      for (let k = 2; k < n - 1; k++) {
        const dx = ((P[k - 1][0] + P[k + 1][0]) / 2 - P[k][0]) * 0.22, dy = ((P[k - 1][1] + P[k + 1][1]) / 2 - P[k][1]) * 0.22;
        P[k][0] += dx; P[k][1] += dy; r.old[k][0] += dx; r.old[k][1] += dy;   // sem somar velocidade
      }
    });
    // os globos seguem o peito, com inércia; o que está mais baixo acompanha o nível do reservatório
    const cx = lerp(S.hip[0], S.neck[0], 0.45), cy = lerp(S.hip[1], S.neck[1], 0.45) - 8;
    ex.orbit.radius = TDE_ORBIT_R * (0.72 + 0.28 * Math.min(1, ex.lvl * 1.5)) * (1 - ex.gather * 0.44);
    ex.orbit.step(cx, cy, tm, live);
    // chicote: da mão à ponta da pose, com sobra; sem ponta, recolhe no pulso
    const shape = Math.round(S.P[PX.aux]);
    if (shape === 3 && S.sigil) ex.whip.step(S.hF, S.sigil, live);
    else ex.whip.step(S.hF, null, live);
    if (live) {
      const Pw = ex.whip.pts;
      for (let k = 2; k < TDE_WHIP_N - 1; k++) Pw[k][1] += Math.sin(ex.t * 0.5 + k) * 0.8;
    }
    // colares e cordões
    const nk = tdeBodyAt(S, Fr, S.R.torso * 0.96, tw * 0.3 * Math.max(0.5, Fr.fa));
    ex.shellA.step(nk, null, live);
    ex.shellB.step([nk[0] + f * 3, nk[1] + 2], null, live);
    const belt = tdeBodyAt(S, Fr, 6 * s, -tw * 0.5 * Math.max(0.5, Fr.fa));
    ex.tieA.step(belt, null, live); ex.tieB.step([belt[0], belt[1] + 2], null, live);
    ex.earring.step(tdeHeadPt(S, H, -0.3, 0.3), null, live);
    if (!live) return;
    // gotas caem das pontas do cabelo; com pouca água pingam menos
    if (ex.t % Math.round(TDE_DRIP_EVERY / Math.max(0.3, ex.lvl)) === 0) {
      const r = ex.hair[(ex.t >> 3) % TDE_HAIR_N], p = r.pts[r.pts.length - 1];
      if (p[1] < -8) tdeDrop(p[0], p[1], F.vx * 0.2);
    }
    if (ex.t % 19 === 0 && ex.lvl > 0.1) {
      const q = ex.orbit.items[(ex.t >> 2) % Math.max(1, tdeGlobeCount(ex.lvl))];
      tdeDrop(q.x, q.y + 8, F.vx * 0.1, 30, 3.2);
    }
  };
  ex.hit = (e, dmg) => {
    const m = 300 + Math.min(dmg, 140) * 6, d = e.dir || 1;
    for (const r of ex.hair) r.kick(e.px, e.py, d * m, -m * 0.5, 240);
    ex.shellA.kick(e.px, e.py, d * m, -m * 0.5, 160);
    ex.shellB.kick(e.px, e.py, d * m, -m * 0.5, 160);
    ex.whip.kick(e.px, e.py, d * m, -m * 0.4, 220);
    ex.orbit.kick(e.px, e.py, m * 0.6);
    ex.tieA.kick(e.px, e.py, d * m, -m * 0.3, 160); ex.tieB.kick(e.px, e.py, d * m, -m * 0.3, 160);
  };
  ex.recoil = () => { ex.pulse = 1; };
  return ex;
}

// quantos globos o reservatório sustenta: 6 cheia, nenhum vazia
const tdeGlobeCount = lvl => clamp(Math.ceil(lvl * TDE_ORBIT_N - 0.08), 0, TDE_ORBIT_N);
function tdeGlobeSize(lvl, i, n) {
  // os globos cheios são grandes; o último, que está se esgotando, encolhe
  const full = lvl * TDE_ORBIT_N, k = i < n - 1 ? 1 : clamp(full - (n - 1), 0.25, 1);
  return (8.5 + 5 * Math.min(1, lvl * 1.4)) * Math.sqrt(k);
}

// ---------- água com forma: contorno de tinta por baixo, corpo opaco, brilho e espuma por cima ----------
// blobs = [[x, y, r], ...] que se fundem. Desenhar o contorno de todos antes de encher é o que os une
function tdeBlobs(ctx, blobs, w = 2.4) {
  ctx.fillStyle = TDE_INK;
  for (const b of blobs) { circle(ctx, b[0], b[1], b[2] + w); ctx.fill(); }
  ctx.fillStyle = TDE_BASE;
  for (const b of blobs) { circle(ctx, b[0], b[1], b[2]); ctx.fill(); }
  // sombra embaixo e à direita, brilho em cima à esquerda (a luz do palco é fixa)
  ctx.fillStyle = TDE_MID;
  for (const b of blobs) { ctx.beginPath(); ctx.arc(b[0], b[1], b[2] * 0.96, 0.15, Math.PI * 0.95); ctx.quadraticCurveTo(b[0] + b[2] * 0.1, b[1] + b[2] * 0.3, b[0] + b[2] * 0.96, b[1] + b[2] * 0.14); ctx.fill(); }
  ctx.fillStyle = TDE_HI;
  for (const b of blobs) { ctx.beginPath(); ctx.ellipse(b[0] - b[2] * 0.2, b[1] - b[2] * 0.26, b[2] * 0.52, b[2] * 0.36, -0.5, 0, TAU); ctx.fill(); }
  ctx.fillStyle = TDE_FOAM;
  for (const b of blobs) { if (b[2] < 3.2) continue; ctx.beginPath(); ctx.ellipse(b[0] - b[2] * 0.36, b[1] - b[2] * 0.42, b[2] * 0.2, b[2] * 0.12, -0.6, 0, TAU); ctx.fill(); }
}
// globo com as bolhas que se juntam e se soltam dele
function tdeGlobe(ctx, x, y, r, t, seed) {
  const a = t * 1.3 + seed, b = t * 0.9 + seed * 2;
  const blobs = [[x, y, r], [x + Math.cos(a) * r * (0.92 + 0.3 * Math.sin(b)), y + Math.sin(a) * r * 0.92, r * (0.38 + 0.1 * Math.sin(a * 0.7))], [x + Math.cos(a * -0.8 + 2) * r * 1.24, y + Math.sin(a * -0.8 + 2) * r * 1.24, r * 0.2]];
  tdeBlobs(ctx, blobs);
}
// fita de água: afina até a ponta, com contorno e um fio claro no miolo
function tdeRibbon(ctx, pts, w0, w1, core = true) {
  ctx.fillStyle = TDE_INK; taper(ctx, pts, w0 + 2.6, w1 + 2.2); ctx.fill();
  ctx.fillStyle = TDE_BASE; taper(ctx, pts, w0, w1); ctx.fill();
  if (!core) return;
  ctx.fillStyle = TDE_HI; taper(ctx, pts, w0 * 0.42, w1 * 0.4); ctx.fill();
}
// uma mecha de cabelo d'água: fina se o reservatório está baixo
function tdeStrand(ctx, rope, w, lvl, i) {
  if (!rope.ready) return;
  const pts = catmullPts(rope.pts.map(p => [p[0], p[1]]), 2), k = 0.55 + 0.45 * Math.min(1, lvl * 1.5), ww = w * k;
  ctx.fillStyle = TDE_INK; taper(ctx, pts, ww + 2.4, 2); ctx.fill();
  ctx.fillStyle = i % 2 ? TDE_MID : TDE_BASE; taper(ctx, pts, ww, 0.8); ctx.fill();
  // o brilho corre pelo meio e pega só um trecho: dá a impressão de líquido escorrendo
  const n = pts.length, a = Math.floor(n * 0.1), b = Math.floor(n * 0.62);
  ctx.fillStyle = TDE_HI; taper(ctx, pts.slice(a, b), ww * 0.34, 0.6); ctx.fill();
  const q = pts[Math.floor(n * 0.35)];
  ctx.fillStyle = TDE_FOAM; circle(ctx, q[0], q[1], Math.max(0.8, ww * 0.12)); ctx.fill();
}
// os globos em órbita, separados pela profundidade: atrás ou na frente do corpo
function tdeDrawOrbit(ctx, ex, front, t) {
  const n = tdeGlobeCount(ex.lvl);
  for (let i = 0; i < n; i++) {
    const q = ex.orbit.items[i];
    if ((q.depth >= 0) !== front) continue;
    tdeGlobe(ctx, q.x, q.y, tdeGlobeSize(ex.lvl, i, n) * (front ? 1 : 0.88), t, q.seed);
  }
}
// filamentos que a mão puxa: do pulso até o globo mais perto, enquanto ela usa a água
function tdeFilaments(ctx, ex, S, heat, t) {
  const n = tdeGlobeCount(ex.lvl);
  if (!n || heat < 0.12) return;
  for (const h of [S.hF, S.hB]) {
    let best = null, bd = 1e9;
    for (let i = 0; i < n; i++) { const q = ex.orbit.items[i], d = Math.hypot(q.x - h[0], q.y - h[1]); if (d < bd) { bd = d; best = q; } }
    if (!best) continue;
    const mx = (h[0] + best.x) / 2 + Math.sin(t * 7 + h[0] * 0.05) * 10, my = (h[1] + best.y) / 2 + Math.cos(t * 6) * 12 + 10;
    const pts = catmullPts([[h[0], h[1]], [mx, my], [best.x, best.y]], 3);
    ctx.save(); ctx.globalAlpha *= clamp(heat * 1.4, 0, 1);
    ctx.fillStyle = TDE_INK; taper(ctx, pts, 4.4, 3.4); ctx.fill();
    ctx.fillStyle = TDE_HI; taper(ctx, pts, 2.4, 1.6); ctx.fill();
    ctx.restore();
  }
}

// ---------- as mãos ----------
function tdeFinger(ctx, x0, y0, x1, y1, w, col, ink) {
  ctx.lineCap = 'round';
  ctx.strokeStyle = ink; ctx.lineWidth = w + 2;
  poly(ctx, [[x0, y0], [x1, y1]]); ctx.stroke();
  ctx.strokeStyle = col; ctx.lineWidth = w;
  poly(ctx, [[x0, y0], [x1, y1]]); ctx.stroke();
}
function tdeHandSkin(ctx, skin, open) {
  ctx.fillStyle = skin.base; ctx.strokeStyle = skin.line; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.roundRect(-3, -6, 13, 12, 4); ctx.fill(); ctx.stroke();
  const L = open ? 1 : 0.7;
  tdeFinger(ctx, 8, -4.4, 8 + 13 * L, -7.4 * L, 2.8, skin.base, skin.line);
  tdeFinger(ctx, 9, -1.4, 9 + 15 * L, -2 * L, 2.8, skin.base, skin.line);
  tdeFinger(ctx, 9, 1.6, 9 + 14 * L, 2.8 * L, 2.8, skin.base, skin.line);
  tdeFinger(ctx, 8, 4.4, 8 + 11 * L, 7.6 * L, 2.6, skin.base, skin.line);
  tdeFinger(ctx, 2, -6, 7, -13 * L, 3, skin.base, skin.line);
}
// forma: 0 solta, 1 concha, 2 lâmina, 3 chicote (a corda é desenhada à parte), 4 globo grande, 5 leque, 6 fio de jato
function tdeHand(ctx, e, h, shape, s, f, look, heat, t, tip) {
  const a = Math.atan2(h[1] - e[1], h[0] - e[0]);
  // água atrás da mão: o leque, a lâmina e o fio saem do pulso
  if (shape === 5) {
    const flow = Math.sin(t * 16) * 0.05;
    for (let i = -2; i <= 2; i++) {
      const b = a + i * 0.26 + flow, L = (44 - Math.abs(i) * 7) * s * (0.8 + heat * 0.35);
      const pts = catmullPts([[h[0], h[1]], [h[0] + Math.cos(b) * L * 0.55, h[1] + Math.sin(b) * L * 0.55 - 3], [h[0] + Math.cos(b) * L, h[1] + Math.sin(b) * L + 3]], 2);
      tdeRibbon(ctx, pts, 6 * s, 1.4, i % 2 === 0);
    }
  } else if (shape === 2) {
    const to = tip || [h[0] + Math.cos(a) * 54 * s, h[1] + Math.sin(a) * 54 * s];
    const m = [lerp(h[0], to[0], 0.42) - Math.sin(a) * 5 * s, lerp(h[1], to[1], 0.42) + Math.cos(a) * 5 * s];
    tdeRibbon(ctx, catmullPts([h, m, to], 3), 11 * s, 1.6);
  } else if (shape === 6) {
    const to = tip || [h[0] + Math.cos(a) * 80 * s, h[1] + Math.sin(a) * 80 * s];
    tdeRibbon(ctx, [h, [lerp(h[0], to[0], 0.5), lerp(h[1], to[1], 0.5) + Math.sin(t * 40) * 1.2], to], 8 * s, 4 * s);
    tdeBlobs(ctx, [[to[0], to[1], 6 * s + Math.sin(t * 30) * 1.2]], 2);
  } else if (shape === 4) {
    const c = tip || [h[0], h[1] - 30 * s];
    tdeGlobe(ctx, c[0], c[1], (26 + heat * 12) * s, t, 4);
  }
  ctx.save();
  ctx.translate(h[0], h[1]); ctx.rotate(a);
  ctx.scale(s, s * (Math.cos(a) * f >= 0 ? 1 : -1));
  tdeHandSkin(ctx, look.skin, shape !== 1);
  ctx.restore();
  if (shape === 1) tdeGlobe(ctx, h[0] + Math.cos(a) * 11 * s, h[1] + Math.sin(a) * 11 * s - 2, 9.5 * s, t, 9);
}
// bracelete de contas e concha no pulso
function tdeBracelet(ctx, e, h, look, s) {
  const S0 = look.shell, a = Math.atan2(h[1] - e[1], h[0] - e[0]), x = lerp(e[0], h[0], 0.82), y = lerp(e[1], h[1], 0.82);
  ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(s, s);
  ctx.fillStyle = S0.gold; ctx.strokeStyle = S0.line; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.roundRect(-3.2, -7.4, 6.4, 14.8, 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = S0.base;
  for (let i = -1; i <= 1; i++) { circle(ctx, -6, i * 4.4, 1.9); ctx.fill(); ctx.stroke(); }
  ctx.restore();
}
// concha: leque com estrias; `r` em unidades do mundo
function tdeShell(ctx, x, y, r, a, look) {
  const C = look.shell;
  ctx.save(); ctx.translate(x, y); ctx.rotate(a);
  ctx.fillStyle = C.base; ctx.strokeStyle = C.line; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(0, -r * 0.9);
  ctx.quadraticCurveTo(r * 1.15, -r * 0.4, r * 0.84, r * 0.52);
  ctx.quadraticCurveTo(0, r * 1.1, -r * 0.84, r * 0.52);
  ctx.quadraticCurveTo(-r * 1.15, -r * 0.4, 0, -r * 0.9);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = C.shade; ctx.lineWidth = 0.9;
  for (let i = -2; i <= 2; i++) { poly(ctx, [[0, -r * 0.7], [i * r * 0.32, r * 0.72]]); ctx.stroke(); }
  ctx.restore();
}
