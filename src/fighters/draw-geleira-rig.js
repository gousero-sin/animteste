// Geleira, o Monge Feiticeiro do Gelo (motor 4.5): aparelho físico (só apresentação; a simulação nunca lê nada daqui).
// O corpo é o do Monge do Gelo (copiado e adaptado de draw-ice-rig.js, com o prefixo glr): orelheiras em pano com
// CORDÕES (PhysRope de 6 nós) e borlas, quatro PINGENTES duros na aba do gorro (tilintam), a MALA em duas cordas de
// contas presas no pescoço, o GORRO com mola própria e o HÁLITO com semente. Peças novas de feiticeiro:
//  - TALISMÃS: dois papéis de arroz pendurados atrás do gorro (PhysRope de 5 nós, um pouco duros: papel).
//  - BORLA do espelho: um cordão cobalto de 5 nós no pomo do cabo, que chicoteia nos giros do disco.
//  - AURA: seis cristais de geada em órbita (OrbitSwarm) em volta do tronco; ao conjurar (canal glow) aceleram, abrem e
//    brilham; ao apanhar se espalham.
//  - MUDRA: o canal aux leva a mão de trás aos dois dedos erguidos (desenho em draw-geleira.js).
'use strict';

const GLR_CORDAO_N = 6, GLR_CORDAO_LEN = 30, GLR_PINGENTE_N = 3, GLR_PINGENTE_LEN = 11, GLR_MALA_N = 7, GLR_MALA_LEN = 44;
const GLR_MALA_GAP = 14, GLR_GORRO_MAX = 16, GLR_TINKLE_GAP = 20, GLR_PUFF_MAX = 7;
const GLR_PINGENTES = [[-1.08, 1], [-0.84, 0.85], [-0.6, 0.72], [-0.36, 0.6]];
// tinta, gelo, neve e o brilho do feitiço (a paleta inteira fica em CHAR_DEFS.geleira.look.glr)
const GLR_INK = '#120e0b', GLR_ICE_RGB = '159,230,255', GLR_SNOW_RGB = '242,248,252', GLR_GLOW_RGB = '120,225,255';
// talismãs: onde pendem na borda do gorro (b, de trás) e o comprimento; a borla do pomo; os cristais da aura
const GLR_TALISMA_N = 5, GLR_TALISMAS = [[-1.0, 36], [-0.7, 28]];
const GLR_BORLA_N = 5, GLR_BORLA_LEN = 22, GLR_CRISTAIS = 6, GLR_AURA_R = 80;

// referencial da cabeça: u (do pescoço para o alto da cabeça), n (para a frente do rosto); at(a, b) em raios
function glrHeadFrame(S) {
  const f = Math.sign(S.face) || 1, hr = S.R.hr, c = S.head;
  let ux = c[0] - S.neck[0], uy = c[1] - S.neck[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  const nx = -uy * f, ny = ux * f;
  return { f, hr, c, ux, uy, nx, ny, at: (a, b) => [c[0] + ux * a * hr + nx * b * hr, c[1] + uy * a * hr + ny * b * hr] };
}
// referencial do tronco (do quadril ao pescoço)
function glrTorsoFrame(S) {
  const f = Math.sign(S.face) || 1;
  let ux = S.neck[0] - S.hip[0], uy = S.neck[1] - S.hip[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  return { f, fa: Math.max(0.35, Math.abs(S.face)), ux, uy, nx: -uy * f, ny: ux * f, T: d };
}

// o espelho: eixo do cabo (do pomo para o disco), o centro do disco e os dois raios da elipse em 3/4 (ao longo do cabo
// e na largura, achatado)
function glrMirrorFrame(S) {
  if (!S.tip || !S.butt) return null;
  const s = S.R.s, dx = S.tip[0] - S.butt[0], dy = S.tip[1] - S.butt[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
  const rU = L * 0.32, rN = rU * 0.78;
  return { s, L, ux, uy, nx: -uy, ny: ux, rU, rN, c: [S.tip[0] - ux * rU, S.tip[1] - uy * rU], neck: [S.tip[0] - ux * rU * 2, S.tip[1] - uy * rU * 2], f: Math.sign(S.face) || 1 };
}

function glrAttach(view) {
  const ex = {
    F: null, S: null, t: 0, heat: 0, mudra: 0, flash: 0, spin: 0, jolt: 0, tinkleT: 0, effort: 0, vx: 0, vy: 0, clothResets: 0,
    cordF: new PhysRope(GLR_CORDAO_N, GLR_CORDAO_LEN, { grav: 1700, damp: 0.93, floor: -1 }),
    cordB: new PhysRope(GLR_CORDAO_N, GLR_CORDAO_LEN, { grav: 1700, damp: 0.93, floor: -1 }),
    pingentes: GLR_PINGENTES.map(p => new PhysRope(GLR_PINGENTE_N, GLR_PINGENTE_LEN * p[1], { grav: 2400, damp: 0.86, floor: -1 })),
    malaA: new PhysRope(GLR_MALA_N, GLR_MALA_LEN, { grav: 2000, damp: 0.9, floor: -1 }),
    malaB: new PhysRope(GLR_MALA_N, GLR_MALA_LEN * 0.86, { grav: 2000, damp: 0.9, floor: -1 }),
    talismas: GLR_TALISMAS.map(t => new PhysRope(GLR_TALISMA_N, t[1], { grav: 1500, damp: 0.92, floor: -1 })),
    borla: new PhysRope(GLR_BORLA_N, GLR_BORLA_LEN, { grav: 1900, damp: 0.9, floor: -1 }),
    aura: new OrbitSwarm(GLR_CRISTAIS, { radius: GLR_AURA_R, flat: 0.32, speed: 1, hz: 2.2, zeta: 0.5 }),
    gorro: { x: 0, y: 0, vx: 0, vy: 0, tilt: 0 }, guru: [0, 0], puffs: [], ears: null, lastHead: null,
  };
  ex.step = (F, T, S, live) => glrRigStep(view, ex, F, S, live);
  // o pano não estica: depois do passo do motor, cada coluna volta ao comprimento (a faixa e as orelheiras esticavam no
  // salto das Raízes de Gelo e do Pilar de Gelo)
  for (const cl of view.cloths || []) { const st = cl.step; cl.step = function (S, F, live, t) { st.call(this, S, F, live, t); glrPanoFirme(this); }; }
  // apanhou: o gorro pula, cordões, pingentes e talismãs chicoteiam, a aura se espalha e o pano sopra
  ex.hit = (e, dmg) => {
    const m = 240 + Math.min(dmg, 140) * 6, d = e.dir || 1, S = ex.S;
    const c = S ? S.head : [0, -150];
    ex.gorro.vx += d * (120 + dmg * 4); ex.gorro.vy -= 90 + dmg * 3;
    for (const r of [ex.cordF, ex.cordB, ...ex.pingentes, ...ex.talismas]) r.kick(c[0], c[1], d * m, -m * 0.5, 170);
    for (const r of [ex.malaA, ex.malaB]) r.kick(c[0], c[1] + 40, d * m * 0.6, -m * 0.3, 180);
    if (S) { ex.borla.kick(S.hF[0], S.hF[1], d * m * 0.7, -m * 0.4, 120); ex.aura.kick(S.hip[0], S.hip[1] - 40, 260 + dmg * 6); }
    for (const cl of view.cloths || []) if (cl.ready) clothGust(cl, d * m * 0.7, -m * 0.3);
    ex.jolt = Math.min(1.4, ex.jolt + 0.4 + dmg / 90);
    glrTinkle(ex, 0.5 + Math.min(0.4, dmg / 150));
  };
  // acertou: o disco relampeja e o calor do feitiço sobe
  ex.recoil = () => { ex.heat = Math.max(ex.heat, 0.6); ex.flash = 1; };
  ex.land = v => {
    ex.gorro.vy += Math.min(420, v * 0.22);
    const c = ex.S ? ex.S.head : [0, -150];
    for (const r of ex.pingentes) r.kick(c[0], c[1], 0, v * 0.5, 120);
    for (const r of [ex.cordF, ex.cordB, ...ex.talismas]) r.kick(c[0], c[1], 0, v * 0.3, 160);
    if (v > 700) glrTinkle(ex, 0.35);
  };
  return ex;
}
// os pingentes tilintam (no máximo um a cada 20 quadros; o boneco da seleção fica quieto)
function glrTinkle(ex, g) {
  if (ex.tinkleT > 0 || typeof Sound === 'undefined' || !ex.F || ex.F.slot === undefined) return;
  ex.tinkleT = GLR_TINKLE_GAP;
  Sound.sfx('glrTinkle', g);
}

function glrRigStep(view, ex, F, S, live) {
  ex.F = F; ex.S = S;
  const s = S.R.s;
  if (live) {
    ex.t++; ex.jolt *= 0.9; ex.flash *= 0.86;
    if (ex.tinkleT > 0) ex.tinkleT--;
    const work = F.st === 'attack' || F.st === 'run' ? 1 : 0;
    ex.effort = clamp(ex.effort + (work ? 0.012 : -0.004), 0, 1);
    ex.spin += DT * (0.7 + ex.heat * 3.4);
  }
  ex.heat += (clamp(S.P[PX.glow], 0, 1) - ex.heat) * 0.2;
  ex.mudra += (clamp(S.P[PX.aux], 0, 1) - ex.mudra) * 0.35;
  ex.vx += ((F.vx || 0) - ex.vx) * 0.25; ex.vy += ((F.vy || 0) - ex.vy) * 0.25;
  // passou pelo espelho (Passo pelo Espelho, Espelho Partido): o corpo some de um lado e sai do outro; pano, cordas e
  // cristais renascem no lugar novo em vez de esticar atrás dele
  if (ex.lastHipX !== undefined && Math.abs(S.hip[0] - ex.lastHipX) > 70) {
    for (const cl of view.cloths || []) cl.ready = false;
    for (const r of [ex.cordF, ex.cordB, ex.malaA, ex.malaB, ex.borla, ...ex.pingentes, ...ex.talismas]) r.ready = false;
    ex.aura.ready = false; ex.lastHead = null;
  }
  ex.lastHipX = S.hip[0];
  const H = glrHeadFrame(S);
  glrStepGorro(ex, H, s, live);
  glrStepEars(view, ex, H, s, live);
  glrStepPingentes(ex, H, s, live);
  glrStepTalismas(ex, H, s, live);
  glrStepMala(ex, S, H, s, live);
  glrStepBorla(ex, S, s, live);
  glrStepAura(ex, S, s, live);
  glrStepBreath(ex, F, H, s, live);
  // rede de segurança: pano e corda que perderam a forma (valor não finito ou longe demais) voltam ao lugar
  for (const cl of view.cloths || []) if (cl.ready && !glrClothSane(cl)) { cl.ready = false; ex.clothResets++; }
  for (const r of [ex.cordF, ex.cordB, ex.malaA, ex.malaB, ex.borla, ...ex.pingentes, ...ex.talismas]) if (r.ready && !glrRopeSane(r, S)) r.ready = false;
  // as cordas não viram vareta: o comprimento é refeito DEPOIS do vento e dos puxões; a raiz que salta arrasta a corda
  for (const r of [ex.cordF, ex.cordB, ex.borla, ex.malaA, ex.malaB, ...ex.pingentes, ...ex.talismas]) glrCordaFirme(r);
  if (ex.aura.ready && ex.aura.items.some(q => !Number.isFinite(q.x) || !Number.isFinite(q.y) || Math.abs(q.x - S.hip[0]) > 600)) ex.aura.ready = false;
}

// o gorro: mola de 2 eixos no topo do cilindro; a cabeça que acelera deixa o topo para trás
function glrStepGorro(ex, H, s, live) {
  const g = ex.gorro, c = H.c;
  if (!live) return;
  if (ex.lastHead) {
    const hvx = (c[0] - ex.lastHead[0]) / DT, hvy = (c[1] - ex.lastHead[1]) / DT;
    if (Math.abs(hvx) < 4000 && Math.abs(hvy) < 4000) { g.vx -= hvx * 0.06; g.vy -= hvy * 0.04; }
  }
  ex.lastHead = [c[0], c[1]];
  const w = TAU * 3.4, z = 0.3;
  g.vx += (-w * w * g.x - 2 * z * w * g.vx) * DT; g.vy += (-w * w * g.y - 2 * z * w * g.vy) * DT;
  g.x += g.vx * DT; g.y += g.vy * DT;
  const m = GLR_GORRO_MAX * s, d = Math.hypot(g.x, g.y);
  if (d > m) { g.x *= m / d; g.y *= m / d; }
  if (!Number.isFinite(g.x) || !Number.isFinite(g.y)) { g.x = g.y = g.vx = g.vy = 0; }
}
// as orelheiras são o pano (cloth); o desenho as leva para a altura da orelha. Os cordões pendem da ponta de cada uma
function glrEarPoint(H, back) { return H.at(0.05, back ? -0.7 : -0.45); }
function glrStepEars(view, ex, H, s, live) {
  const tipOf = (kind, back) => {
    const cl = (view.cloths || []).find(c => c.cfg.glr === kind), ear = glrEarPoint(H, back);
    if (!cl || !cl.ready) return [ear[0], ear[1] + 26 * s];
    const i0 = cl.idx(0, 0), iL = cl.idx(0, cl.rows - 1);
    return [cl.x[iL] - cl.x[i0] + ear[0], Math.min(-2, cl.y[iL] - cl.y[i0] + ear[1])];
  };
  const tf = tipOf('orelhaF', false), tb = tipOf('orelhaB', true);
  ex.ears = { tf, tb };
  ex.cordF.step(tf, null, live);
  ex.cordB.step(tb, null, live);
  if (!live) return;
  // o vento do movimento deita os cordões para trás
  for (const r of [ex.cordF, ex.cordB]) for (let i = 2; i < r.n; i++) r.pts[i][0] -= ex.vx * DT * 0.08 * (i / r.n);
}
// pingentes de gelo: curtos e duros; a raiz segue a borda de pele do gorro
function glrPingenteRoot(H, ex, i) {
  const b = GLR_PINGENTES[i][0], p = H.at(0.62, b);
  return [p[0] + ex.gorro.x * 0.15, p[1] + ex.gorro.y * 0.15];
}
function glrStepPingentes(ex, H, s, live) {
  for (let i = 0; i < ex.pingentes.length; i++) {
    const r = ex.pingentes[i], root = glrPingenteRoot(H, ex, i);
    r.step(root, null, live);
    if (!live) continue;
    // duros: puxa cada nó para a vertical abaixo da raiz (a mola é o próprio gelo)
    for (let k = 1; k < r.n; k++) {
      const tx = root[0] - H.ux * r.seg * k * 0.3, ty = root[1] + r.seg * k;
      r.pts[k][0] += (tx - r.pts[k][0]) * 0.18; r.pts[k][1] += (ty - r.pts[k][1]) * 0.18;
    }
  }
}
// a mala: as duas cordas de contas presas no pescoço, as pontas juntas no guru (no máximo 14 u de distância)
function glrStepMala(ex, S, H, s, live) {
  const T = glrTorsoFrame(S);
  const back = [S.neck[0] - T.nx * 5 * s - T.ux * 4 * s, S.neck[1] - T.ny * 5 * s - T.uy * 4 * s];
  const front = [S.neck[0] + T.nx * 6 * s - T.ux * 6 * s, S.neck[1] + T.ny * 6 * s - T.uy * 6 * s];
  ex.malaA.step(back, null, live);
  ex.malaB.step(front, null, live);
  const a = ex.malaA.pts[GLR_MALA_N - 1], b = ex.malaB.pts[GLR_MALA_N - 1];
  const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy), gap = GLR_MALA_GAP * s;
  if (d > gap) {
    const k = (d - gap) / d * 0.5;
    a[0] += dx * k; a[1] += dy * k; b[0] -= dx * k; b[1] -= dy * k;
  }
  // o fio não entra no peito: as contas da frente ficam na frente do tronco
  for (const p of ex.malaB.pts) {
    const rx = p[0] - S.neck[0], ry = p[1] - S.neck[1], side = rx * T.nx + ry * T.ny;
    if (side < 3 * s) { p[0] += T.nx * (3 * s - side) * 0.5; p[1] += T.ny * (3 * s - side) * 0.5; }
  }
  ex.guru = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 3 * s];
}

// os talismãs: a raiz na borda de trás do gorro (segue a mola dele); o papel é meio duro, pende reto e balança
function glrTalismaRoot(H, ex, i) {
  const p = H.at(0.7, GLR_TALISMAS[i][0]);
  return [p[0] + ex.gorro.x * 0.3, p[1] + ex.gorro.y * 0.3];
}
function glrStepTalismas(ex, H, s, live) {
  for (let i = 0; i < ex.talismas.length; i++) {
    const r = ex.talismas[i], root = glrTalismaRoot(H, ex, i);
    r.step(root, null, live);
    if (!live) continue;
    for (let k = 2; k < r.n; k++) r.pts[k][0] -= ex.vx * DT * 0.05 * (k / r.n);
    for (let k = 1; k < r.n; k++) {
      const tx = root[0] - H.ux * r.seg * k * 0.2, ty = root[1] + r.seg * k;
      r.pts[k][0] += (tx - r.pts[k][0]) * 0.05; r.pts[k][1] += (ty - r.pts[k][1]) * 0.05;
    }
  }
}
// a borla do espelho: pende do pomo do cabo
function glrStepBorla(ex, S, s, live) {
  const root = S.butt || S.hF;
  ex.borla.step([root[0], root[1]], null, live);
  if (live) for (let k = 2; k < ex.borla.n; k++) ex.borla.pts[k][0] -= ex.vx * DT * 0.06 * (k / ex.borla.n);
}
// a aura: os cristais giram em volta do meio do tronco; ao conjurar, o anel abre e acelera
function glrStepAura(ex, S, s, live) {
  const cx = lerp(S.hip[0], S.neck[0], 0.45), cy = lerp(S.hip[1], S.neck[1], 0.45);
  ex.aura.radius = GLR_AURA_R * s * (1 + ex.heat * 0.35);
  ex.aura.step(cx, cy, ex.spin, live);
}

// o hálito: baforadas de vapor, com semente (slot e relógio da vista); depois do esforço saem mais e maiores
function glrStepBreath(ex, F, H, s, live) {
  if (!live) return;
  const per = ex.effort > 0.4 ? 54 : 96, off = ((F.slot || 0) * 37 + 11) % per;
  if ((ex.t + off) % per === 0 && ex.puffs.length < GLR_PUFF_MAX && F.st !== 'ko' && F.st !== 'koDown') {
    const m = H.at(-0.38, 1.02), seed = (ex.t * 7 + (F.slot || 0) * 13) % 97;
    ex.puffs.push({ x: m[0], y: m[1], vx: H.f * (34 + seed % 20) + ex.vx * 0.5, vy: -14 - (seed % 9), age: 0, life: 1.3 + (seed % 5) * 0.1, r: (5 + ex.effort * 4) * s, seed });
    if (ex.effort > 0.5 && typeof Sound !== 'undefined' && F.slot !== undefined && ex.t % (per * 3) === 0) Sound.sfx('glrBreath', 0.25);
  }
  for (const p of ex.puffs) { p.age += DT; p.x += p.vx * DT; p.y += p.vy * DT; p.vx *= 0.97; p.vy -= 6 * DT; }
  ex.puffs = ex.puffs.filter(p => p.age < p.life);
}
// pano são: nada não finito e nada longe demais da fixação (round novo e teletransporte se recolocam sozinhos)
function glrClothSane(cl) {
  const lim = (cl.len + cl.w) * 3 + 200;
  for (let i = 0; i < cl.x.length; i++) {
    const x = cl.x[i], y = cl.y[i];
    if (!Number.isFinite(x) || !Number.isFinite(y) || Math.abs(x - cl.ax) > lim || Math.abs(y - cl.ay) > lim) return false;
  }
  return true;
}
function glrRopeSane(r, S) {
  for (const p of r.pts) if (!Number.isFinite(p[0]) || !Number.isFinite(p[1]) || Math.abs(p[0] - S.hip[0]) > 600 || Math.abs(p[1] - S.hip[1]) > 600) return false;
  return true;
}
// corda inextensível a partir da raiz (o nó que passou de 1,04× o segmento volta, junto com a velocidade); se a raiz
// saltou mais de 40 u num quadro (rolamento, passo pelo espelho), a corda é arrastada sem chicotear
function glrCordaFirme(r) {
  if (!r.ready) return;
  const P = r.pts, O = r.old, L = r.seg * 1.04, R0 = r.glrRaiz, salto = R0 && Math.hypot(P[0][0] - R0[0], P[0][1] - R0[1]) > 40;
  for (let i = 1; i < r.n; i++) {
    const dx = P[i][0] - P[i - 1][0], dy = P[i][1] - P[i - 1][1], d = Math.hypot(dx, dy);
    if (d > L) { const k = L / d, nx = P[i - 1][0] + dx * k, ny = P[i - 1][1] + dy * k; O[i][0] += nx - P[i][0]; O[i][1] += ny - P[i][1]; P[i][0] = nx; P[i][1] = ny; }
    if (salto) { O[i][0] = P[i][0]; O[i][1] = P[i][1]; }
  }
  r.glrRaiz = [P[0][0], P[0][1]];
}
// o mesmo para o pano: cada coluna, de cima para baixo, no comprimento do segmento
function glrPanoFirme(cl) {
  if (!cl.ready) return;
  // na pausa do impacto o motor só move a fileira de cima: a fixação acompanha (não fica para trás)
  cl.ax = cl.x[0]; cl.ay = cl.y[0];
  const L = cl.segH * (cl.k || 1) * 1.05;
  for (let c = 0; c < cl.cols; c++) for (let r = 1; r < cl.rows; r++) {
    const a = cl.idx(c, r - 1), b = cl.idx(c, r), dx = cl.x[b] - cl.x[a], dy = cl.y[b] - cl.y[a], d = Math.hypot(dx, dy);
    if (d <= L) continue;
    const k = L / d, nx = cl.x[a] + dx * k, ny = cl.y[a] + dy * k;
    cl.px[b] += nx - cl.x[b]; cl.py[b] += ny - cl.y[b]; cl.x[b] = nx; cl.y[b] = ny;
  }
}
