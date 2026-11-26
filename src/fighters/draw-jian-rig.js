// Aparelho da Cultivadora das Espadas Voadoras: tudo o que tem física própria pendurado no corpo, e o desenho da jian.
// - As cinco espadas (FeiSwarm): cada uma é a espada `i` da simulação. Em órbita elas giram em volta do peito, de ponta para
//   cima, com a borla vermelha em corda (PhysRope); no Círculo fecham uma roda rápida e deitada; ao preparar um envio, abrem em
//   leque atrás do ombro, apontadas para a frente; na entrada e na vitória fazem um halo atrás da cabeça. A espada que sai (voando,
//   cravada, voltando) some da órbita e o efeito do projétil a desenha; quando volta, renasce de onde estava.
// - A espada na mão (`aux` 2) e a espada sob os pés (`cl` 1) são espadas da órbita: saem dela enquanto estão em uso. Sem nenhuma
//   em órbita, a da mão e a dos pés são de qi (lâmina clara, translúcida, com contorno).
// - Pano e fios: o pibo (faixa celeste que flutua em arco atrás dos ombros e cai dos cotovelos), as mangas largas (o fundo de cada
//   manga é uma corda presa no punho e no cotovelo, que pende), o cabelo longo, as fitas do coque, a borla do grampo, o pingente
//   de jade e as pontas da faixa da cintura.
// Só apresentação: nada aqui volta para a simulação, e tudo aguenta o boneco da seleção (sem estado de luta).
'use strict';

const FEI_SW_L = 98;                  // comprimento da jian, do pomo à ponta (unidades do mundo, escala 1)
const FEI_ORBIT_R = 92, FEI_ORBIT_FLAT = 0.3;
const FEI_INK = '#14202e';
const FEI_LAUNCH_MV = new Set(['SN', 'SF', 'SD', 'JS']);

// referencial do corpo: u (do quadril ao pescoço), n (para a frente do rosto), f = lado, fa = achatamento no giro
function feiFrame(S) {
  const f = Math.sign(S.face) || 1, fa = Math.abs(S.face);
  let ux = S.neck[0] - S.hip[0], uy = S.neck[1] - S.hip[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  return { f, fa, ux, uy, nx: -uy * f, ny: ux * f };
}
const feiBodyAt = (S, Fr, a, b) => [S.hip[0] + Fr.ux * a + Fr.nx * b, S.hip[1] + Fr.uy * a + Fr.ny * b];
function feiHeadFrame(S) {
  const f = Math.sign(S.face) || 1, fa = Math.abs(S.face);
  let ux = S.head[0] - S.neck[0], uy = S.head[1] - S.neck[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  return { f, fa, ux, uy, nx: -uy * f, ny: ux * f };
}
// ponto da cabeça: lx para a frente do rosto, ly para cima, em raios de cabeça
function feiHeadPt(S, H, lx, ly) {
  const hr = S.R.hr, k = Math.max(0.5, H.fa);
  return [S.head[0] + H.nx * lx * hr * k + H.ux * ly * hr, S.head[1] + H.ny * lx * hr * k + H.uy * ly * hr];
}
// lado de baixo (o da gravidade) de um segmento: a normal com y positivo
function feiDownNormal(a, b) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
  let nx = -dy / L, ny = dx / L;
  if (ny < 0) { nx = -nx; ny = -ny; }
  return [nx, ny];
}

// ---------- a jian ----------
// desenhada num quadro local de 100 unidades: pomo em 0, ponta em 100. (px, py) = pomo; a = direção da ponta
// o: { qi: lâmina de qi (sem espada física), glow: 0..1 (fio de qi no gume), alpha }
function feiSword(ctx, px, py, a, L, B, o = {}) {
  const k = L / 100, lw = 1 / k;
  ctx.save();
  ctx.translate(px, py); ctx.rotate(a); ctx.scale(k, k);
  if (o.alpha !== undefined) ctx.globalAlpha *= o.alpha;
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const blade = [[23, -3], [86, -2.7], [100, 0], [86, 2.7], [23, 3]];
  if (o.qi) {
    // espada de qi: a forma inteira em luz celeste, com contorno escuro (lê em palco claro)
    poly(ctx, blade); ctx.closePath();
    ctx.fillStyle = 'rgba(168,226,255,0.62)'; ctx.fill();
    ctx.strokeStyle = 'rgba(30,70,120,0.9)'; ctx.lineWidth = 1.5 * lw; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 1.1 * lw;
    poly(ctx, [[25, 0], [94, 0]]); ctx.stroke();
    poly(ctx, [[2, 0], [20, 0]]); ctx.strokeStyle = 'rgba(30,70,120,0.8)'; ctx.lineWidth = 4 * lw; ctx.stroke();
    ctx.restore();
    return;
  }
  // gume aceso
  if (o.glow > 0.05) {
    ctx.save(); ctx.globalAlpha *= clamp(o.glow, 0, 1) * 0.9;
    poly(ctx, [[23, -6.4], [88, -5.6], [104, 0], [88, 5.6], [23, 6.4]]); ctx.closePath();
    ctx.fillStyle = B.qi; ctx.fill();
    ctx.restore();
  }
  // lâmina: contorno, aço, sombra de um lado, nervura no meio e o brilho do fio
  poly(ctx, blade); ctx.closePath();
  ctx.fillStyle = B.steel; ctx.fill();
  ctx.fillStyle = B.edge;
  poly(ctx, [[23, 0.2], [86, 0.2], [100, 0], [86, 2.7], [23, 3]]); ctx.closePath(); ctx.fill();
  poly(ctx, blade); ctx.closePath();
  ctx.strokeStyle = B.ink; ctx.lineWidth = 1.5 * lw; ctx.stroke();
  ctx.strokeStyle = B.ridge; ctx.lineWidth = 0.9 * lw;
  poly(ctx, [[25, -0.2], [93, -0.1]]); ctx.stroke();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 0.8 * lw;
  poly(ctx, [[30, -2.1], [84, -1.9]]); ctx.stroke();
  // guarda em forma de nuvem
  const guard = [[17.5, -4], [19, -8.6], [22.4, -7.4], [23.6, -3.4], [23.6, 3.4], [22.4, 7.4], [19, 8.6], [17.5, 4], [18.6, 0]];
  poly(ctx, catmullPts(guard.concat([guard[0]]), 2)); ctx.closePath();
  ctx.fillStyle = B.guard; ctx.fill(); ctx.strokeStyle = B.ink; ctx.lineWidth = 1.3 * lw; ctx.stroke();
  ctx.fillStyle = B.guardDark; circle(ctx, 20.6, 0, 1.6); ctx.fill();
  // cabo enrolado e o pomo
  ctx.fillStyle = B.grip; ctx.fillRect(3.5, -2.5, 14.2, 5);
  ctx.strokeStyle = B.ink; ctx.lineWidth = 1.2 * lw; ctx.strokeRect(3.5, -2.5, 14.2, 5);
  ctx.strokeStyle = B.gripHi; ctx.lineWidth = 0.8 * lw;
  for (let x = 5; x < 17; x += 2.6) { poly(ctx, [[x, -2.4], [x + 1.6, 2.4]]); ctx.stroke(); }
  ctx.fillStyle = B.guard; circle(ctx, 1.6, 0, 3.1); ctx.fill(); ctx.strokeStyle = B.ink; ctx.lineWidth = 1.2 * lw; ctx.stroke();
  ctx.fillStyle = B.guardDark; circle(ctx, 1.6, 0, 1.2); ctx.fill();
  ctx.restore();
}
// a borla vermelha: cordão do pomo e o tufo, sempre pendurado pela física
function feiTassel(ctx, pts, B, s = 1, a = 1) {
  if (!pts || pts.length < 2) return;
  ctx.save(); ctx.globalAlpha *= a;
  ctx.lineCap = 'round';
  const P = catmullPts(pts.map(p => [p[0], p[1]]), 2);
  ctx.strokeStyle = B.ink; ctx.lineWidth = 3.4 * s; poly(ctx, P); ctx.stroke();
  ctx.strokeStyle = B.tassel; ctx.lineWidth = 1.8 * s; poly(ctx, P); ctx.stroke();
  const q = pts[pts.length - 1], r = pts[pts.length - 2], ang = Math.atan2(q[1] - r[1], q[0] - r[0]);
  // nó e tufo: o tufo abre na ponta
  ctx.save(); ctx.translate(q[0], q[1]); ctx.rotate(ang - Math.PI / 2); ctx.scale(s, s);
  ctx.fillStyle = B.tasselDark; ctx.strokeStyle = B.ink; ctx.lineWidth = 1.1;
  circle(ctx, 0, -1, 2.6); ctx.fill(); ctx.stroke();
  poly(ctx, [[-2.4, 0], [-4.4, 13], [-1.2, 14.2], [1.2, 14.2], [4.4, 13], [2.4, 0]]); ctx.closePath();
  ctx.fillStyle = B.tassel; ctx.fill(); ctx.stroke();
  ctx.strokeStyle = B.tasselDark; ctx.lineWidth = 0.8;
  for (const x of [-2, 0, 2]) { poly(ctx, [[x * 0.5, 2], [x, 13]]); ctx.stroke(); }
  ctx.restore();
  ctx.restore();
}
// fita chata: afina até a ponta, com contorno de tinta e um fio claro
function feiRibbon(ctx, pts, w0, w1, fill, edge = FEI_INK, hi = null) {
  ctx.fillStyle = edge; taper(ctx, pts, w0 + 2.4, w1 + 2); ctx.fill();
  ctx.fillStyle = fill; taper(ctx, pts, w0, w1); ctx.fill();
  if (!hi) return;
  ctx.fillStyle = hi; taper(ctx, pts.slice(0, Math.max(2, Math.floor(pts.length * 0.7))), w0 * 0.3, w1 * 0.3); ctx.fill();
}

// ---------- as cinco espadas ----------
class FeiSwarm {
  constructor(n) {
    this.items = Array.from({ length: n }, (_, i) => ({
      i, x: 0, y: 0, vx: 0, vy: 0, a: -Math.PI / 2, va: 0, depth: 1, vis: 1, on: true, use: '',
      tassel: new PhysRope(4, 24, { grav: 1300, damp: 0.93 }),
    }));
    this.ready = false; this.spin = 0;
  }
}
// alvo de cada espada conforme o modo; devolve [x, y, ângulo, profundidade]
function feiSwordTarget(mode, k, n, S, Fr, t, s, spin) {
  const f = Fr.f, cx = lerp(S.hip[0], S.neck[0], 0.58), cy = lerp(S.hip[1], S.neck[1], 0.58);
  if (mode === 'ring') {
    const th = spin + k / Math.max(1, n) * TAU, R = 76 * s;
    const x = cx + Math.cos(th) * R, y = cy + 6 + Math.sin(th) * R * 0.3;
    return [x, y, Math.atan2(Math.cos(th) * 0.3, -Math.sin(th)) + (f > 0 ? 0 : 0), Math.sin(th)];
  }
  if (mode === 'fan') {
    // leque atrás do ombro, as pontas para a frente: pronto para partir
    const u = n > 1 ? k / (n - 1) - 0.5 : 0, phi = u * 1.5;
    const ox = S.sh[0] - f * 30 * s, oy = S.sh[1] - 24 * s;
    const x = ox - f * Math.cos(phi) * 34 * s, y = oy + Math.sin(phi) * 70 * s;
    return [x, y, f > 0 ? phi * 0.35 - 0.12 : Math.PI - phi * 0.35 + 0.12, -1];
  }
  if (mode === 'halo') {
    // halo atrás da cabeça: leque aberto, pontas para fora
    const u = n > 1 ? k / (n - 1) - 0.5 : 0, phi = -Math.PI / 2 - f * 0.25 + u * 2.4;
    const ox = S.neck[0] - f * 16 * s, oy = S.neck[1] + 4;
    const R = 70 * s + Math.sin(t * 2 + k) * 2;
    return [ox + Math.cos(phi) * R, oy + Math.sin(phi) * R, phi, -1];
  }
  // órbita: giram em volta do peito, de ponta para cima, subindo e descendo devagar
  const th = t * 0.85 + k / Math.max(1, n) * TAU;
  const R = FEI_ORBIT_R * s;
  const x = cx + Math.cos(th) * R, y = cy - 8 + Math.sin(th) * R * FEI_ORBIT_FLAT + Math.sin(t * 1.7 + k * 1.3) * 5;
  return [x, y, -Math.PI / 2 + Math.cos(th) * 0.22 * f, Math.sin(th)];
}

// o modo de formação lido do estado (vale também para o boneco da seleção, que não tem estado de luta)
function feiMode(F) {
  if (F.feiRing) return 'ring';
  if (F.st === 'cine') return 'halo';
  if (F.anim === 'intro' && F.af > 70) return 'halo';
  if (F.anim === 'victory') return 'halo';
  if (F.st === 'attack' && FEI_LAUNCH_MV.has(F.mv)) return 'fan';
  return 'orbit';
}

function feiAttach(view) {
  const ex = {
    F: null, t: 0, heat: 0, mode: 'orbit', handQi: false, rideQi: false, handIdx: -1, rideIdx: -1, pulse: 0,
    swarm: new FeiSwarm(5),
    hair: [104, 116, 96, 86].map((len, i) => new PhysRope(7, len, { grav: 1500 + i * 80, damp: 0.93 })),
    ribbons: [112, 92].map(len => new PhysRope(7, len, { grav: 760, damp: 0.94 })),
    pin: new PhysRope(3, 20, { grav: 1300, damp: 0.93 }),
    piboF: new PhysRope(7, 90, { grav: 860, damp: 0.94 }),
    piboB: new PhysRope(7, 96, { grav: 860, damp: 0.94 }),
    piboLoop: new PhysRope(9, 150, { grav: 760, damp: 0.94 }),
    sleeveF: new PhysRope(6, 72, { grav: 1500, damp: 0.93 }),
    sleeveB: new PhysRope(6, 72, { grav: 1500, damp: 0.93 }),
    jade: new PhysRope(4, 40, { grav: 1500, damp: 0.95 }),
    sashA: new PhysRope(5, 62, { grav: 1300, damp: 0.96 }),
    sashB: new PhysRope(5, 48, { grav: 1300, damp: 0.96 }),
  };
  ex.step = (F, T, S, live) => {
    ex.F = F; ex.S = S;
    const Fr = feiFrame(S), H = feiHeadFrame(S), s = S.R.s, f = Fr.f;
    if (live) ex.t++;
    // teleporte (round novo, reposicionamento, cena): tudo o que tem física recomeça no lugar, sem chicotear
    // a descida da entrada (e o pulo dela quando a entrada é cortada) também: as cordas recomeçam penduradas
    const descending = F.anim === 'intro' && F.af < 66, cut = ex.lastAnim === 'intro' && F.anim !== 'intro';
    ex.lastAnim = F.anim;
    const lag = F.x !== undefined && Math.abs(S.hip[0] - F.x) > 80 && F.st !== 'cine' && F.st !== 'cineVictim';
    if (descending || cut || lag || (ex.lastHip && Math.hypot(S.hip[0] - ex.lastHip[0], S.hip[1] - ex.lastHip[1]) > 64)) {
      for (const r of [...ex.hair, ...ex.ribbons, ex.pin, ex.piboF, ex.piboB, ex.piboLoop, ex.sleeveF, ex.sleeveB, ex.jade, ex.sashA, ex.sashB]) r.ready = false;
      for (const q of ex.swarm.items) q.tassel.ready = false;
      ex.swarm.ready = false;
    }
    ex.lastHip = [S.hip[0], S.hip[1]];
    const tm = ex.t / 60, spd = clamp(-F.vx * f / 900, -1, 1);
    ex.heat += (clamp(S.P[PX.glow], 0, 1) - ex.heat) * 0.2;
    ex.pulse *= 0.9;
    // ---- as espadas ----
    const sim = F.feiSw, aux = Math.round(S.P[PX.aux]), ride = S.P[PX.cl] >= 0.5;
    const on = i => (sim ? sim[i].st === 'orbit' : true);
    // a espada da mão e a dos pés saem da órbita enquanto estão em uso (as de índice mais alto)
    let handIdx = -1, rideIdx = -1;
    if (aux === 2) for (let i = 4; i >= 0; i--) if (on(i)) { handIdx = i; break; }
    if (ride) for (let i = 4; i >= 0; i--) if (on(i) && i !== handIdx) { rideIdx = i; break; }
    ex.handQi = aux === 2 && handIdx < 0; ex.rideQi = ride && rideIdx < 0;
    const mode = feiMode(F), sw = ex.swarm;
    ex.mode = mode;
    if (live) sw.spin += (mode === 'ring' ? 7.2 : 0.9) * DT;
    const free = [];
    for (let i = 0; i < 5; i++) if (on(i) && i !== handIdx && i !== rideIdx) free.push(i);
    const w = TAU * (mode === 'ring' ? 4.2 : 2.6), z = 0.7;
    for (const q of sw.items) {
      const was = q.on, use = q.i === handIdx ? 'hand' : q.i === rideIdx ? 'ride' : '';
      q.on = on(q.i) && !use;
      if (!sw.ready || (!was && q.on)) {
        // renasce de onde estava: da espada da simulação (voltando), da mão ou dos pés
        const from = !sw.ready ? null : q.use === 'hand' && S.sigil ? S.sigil : q.use === 'ride' ? [(S.fF[0] + S.fB[0]) / 2, Math.max(S.fF[1], S.fB[1]) + 4] : sim ? [sim[q.i].x, sim[q.i].y] : null;
        if (from) { q.x = from[0]; q.y = from[1]; q.vx = 0; q.vy = 0; }
        if (!sw.ready) { const T0 = feiSwordTarget(mode, free.indexOf(q.i), free.length, S, Fr, tm, s, sw.spin); q.x = T0[0]; q.y = T0[1]; q.a = T0[2]; }
      }
      q.use = use;
      if (!q.on) {
        if (sim && !use) { q.x = sim[q.i].x; q.y = sim[q.i].y; }
        q.vis = Math.max(0, q.vis - 0.34);
        continue;
      }
      q.vis = Math.min(1, q.vis + 0.25);
      const k = free.indexOf(q.i), [tx, ty, ta, dp] = feiSwordTarget(mode, k, free.length, S, Fr, tm, s, sw.spin);
      q.depth = dp;
      if (live) {
        q.vx += (w * w * (tx - q.x) - 2 * z * w * q.vx) * DT;
        q.vy += (w * w * (ty - q.y) - 2 * z * w * q.vy) * DT;
        q.x += q.vx * DT; q.y += q.vy * DT;
        let da = ta - q.a; while (da > Math.PI) da -= TAU; while (da < -Math.PI) da += TAU;
        q.va += (w * w * 0.6 * da - 2 * z * w * q.va) * DT;
        q.a += q.va * DT;
      }
      const pom = [q.x - Math.cos(q.a) * FEI_SW_L * 0.5 * s, q.y - Math.sin(q.a) * FEI_SW_L * 0.5 * s];
      q.tassel.step(pom, null, live);
    }
    sw.ready = true;
    // ---- cabelo: da nuca, longo, cai pelas costas e balança com o corpo ----
    ex.hair.forEach((r, i) => {
      const root = feiHeadPt(S, H, -0.62 - i * 0.07, -0.1 - i * 0.12);
      r.step(root, null, live);
      if (!live) return;
      const P = r.pts;
      for (let j = 2; j < P.length; j++) P[j][0] += (-f * (0.03 + spd * 0.1) + Math.sin(tm * 1.3 + j * 0.5 + i) * 0.025) * (j / P.length);
    });
    // fitas do coque: leves, flutuam para trás e ondulam
    const bun = feiHeadPt(S, H, -0.42, 1.18);
    ex.ribbons.forEach((r, i) => {
      r.step([bun[0] - f * 4, bun[1] + 2 + i * 3], null, live);
      if (!live) return;
      const P = r.pts;
      for (let j = 2; j < P.length; j++) {
        const v = j / P.length;
        P[j][0] += (-f * (0.07 + spd * 0.12) + Math.sin(tm * 2.1 + j * 0.6 + i * 1.7) * 0.07) * v;
        P[j][1] += Math.cos(tm * 1.7 + j * 0.5 + i) * 0.05 * v;
      }
    });
    ex.pin.step(feiHeadPt(S, H, -1.12, 1.12), null, live);
    // ---- pibo: o arco atrás dos ombros flutua; as pontas caem dos cotovelos e esvoaçam ----
    ex.piboLoop.step(S.eF, S.eB, live);
    ex.piboF.step(S.eF, null, live);
    ex.piboB.step(S.eB, null, live);
    if (live) {
      for (const [r, ph] of [[ex.piboF, 0], [ex.piboB, 2.1]]) {
        const P = r.pts;
        for (let j = 2; j < P.length; j++) {
          const v = j / P.length;
          P[j][0] += (-f * (0.05 + spd * 0.12) + Math.sin(tm * 1.6 + j * 0.45 + ph) * 0.07) * v;
          P[j][1] += (Math.cos(tm * 1.2 + j * 0.4 + ph) * 0.05 - 0.04) * v;
        }
      }
      const L = ex.piboLoop.pts;
      for (let j = 1; j < L.length - 1; j++) L[j][0] += (-f * 0.06 + Math.sin(tm * 1.4 + j * 0.7) * 0.03) * Math.sin(j / (L.length - 1) * Math.PI);
    }
    // ---- mangas: o fundo da manga é uma corda do punho ao cotovelo, que pende ----
    for (const [r, e, h] of [[ex.sleeveF, S.eF, S.hF], [ex.sleeveB, S.eB, S.hB]]) {
      const n = feiDownNormal(e, h), wr = [lerp(e[0], h[0], 0.86), lerp(e[1], h[1], 0.86)];
      r.step([wr[0] + n[0] * 7 * s, wr[1] + n[1] * 7 * s], [e[0] + n[0] * 9 * s, e[1] + n[1] * 9 * s], live);
    }
    // ---- cintura: pingente de jade e as pontas da faixa ----
    const belt = feiBodyAt(S, Fr, 8 * s, S.R.tw * 0.5 * Math.max(0.5, Fr.fa));
    ex.jade.step(belt, null, live);
    const knot = feiBodyAt(S, Fr, 9 * s, -S.R.tw * 0.3 * Math.max(0.5, Fr.fa));
    ex.sashA.step(knot, null, live); ex.sashB.step([knot[0], knot[1] + 2], null, live);
    if (live) for (const r of [ex.sashA, ex.sashB]) for (let j = 2; j < r.pts.length; j++) r.pts[j][0] += -f * (0.05 + spd * 0.2) * (j / r.pts.length);
    // o pano faz curva, não quina: alisa sem somar velocidade
    for (const r of [ex.piboF, ex.piboB, ex.piboLoop, ...ex.ribbons]) {
      const P = r.pts, O = r.old;
      for (let j = 2; j < P.length - 1; j++) {
        const dx = ((P[j - 1][0] + P[j + 1][0]) / 2 - P[j][0]) * 0.3, dy = ((P[j - 1][1] + P[j + 1][1]) / 2 - P[j][1]) * 0.3;
        P[j][0] += dx; P[j][1] += dy; O[j][0] += dx; O[j][1] += dy;
      }
    }
    // nenhum ponto de pano corre mais que 34 por quadro: o golpe chicoteia, mas não explode
    for (const r of ex.ropes()) for (let j = 1; j < r.pts.length; j++) {
      const p = r.pts[j], o = r.old[j], dx = p[0] - o[0], dy = p[1] - o[1], d = Math.hypot(dx, dy);
      if (d > 34) { o[0] = p[0] - dx / d * 34; o[1] = p[1] - dy / d * 34; }
    }
  };
  ex.ropes = () => [...ex.hair, ...ex.ribbons, ex.pin, ex.piboF, ex.piboB, ex.piboLoop, ex.sleeveF, ex.sleeveB, ex.jade, ex.sashA, ex.sashB];
  ex.hit = (e, dmg) => {
    const m = 300 + Math.min(dmg, 140) * 6, d = e.dir || 1;
    for (const r of ex.hair) r.kick(e.px, e.py, d * m, -m * 0.4, 220);
    for (const r of ex.ribbons) r.kick(e.px, e.py, d * m, -m * 0.6, 260);
    for (const r of [ex.piboF, ex.piboB, ex.piboLoop]) r.kick(e.px, e.py, d * m, -m * 0.5, 240);
    for (const r of [ex.sleeveF, ex.sleeveB, ex.jade, ex.sashA, ex.sashB, ex.pin]) r.kick(e.px, e.py, d * m, -m * 0.3, 160);
    for (const q of ex.swarm.items) { const dx = q.x - e.px, dy = q.y - e.py, L = Math.hypot(dx, dy) || 1; q.vx += dx / L * m * 0.5; q.vy += dy / L * m * 0.5; q.va += (d > 0 ? 6 : -6); }
  };
  ex.recoil = () => { ex.pulse = 1; };
  return ex;
}

// as espadas da órbita: as de trás (profundidade negativa) antes do corpo, as da frente depois
function feiDrawSwarm(ctx, ex, look, s, front) {
  const B = look.blade, ring = ex.mode === 'ring';
  const list = ex.swarm.items.filter(q => q.vis > 0.02 && ((q.depth >= 0) === front)).sort((a, b) => a.depth - b.depth);
  for (const q of list) {
    const L = FEI_SW_L * s * (front ? 0.8 : 0.72) * (ring ? 0.9 : 1);
    const pom = [q.x - Math.cos(q.a) * L * 0.5, q.y - Math.sin(q.a) * L * 0.5];
    ctx.save(); ctx.globalAlpha *= q.vis * (front ? 1 : 0.94);
    feiTassel(ctx, q.tassel.ready ? q.tassel.pts : null, B, s * (front ? 1 : 0.86));
    feiSword(ctx, pom[0], pom[1], q.a, L, B, { glow: ring ? 0.8 : ex.heat * 0.6 });
    ctx.restore();
  }
}
