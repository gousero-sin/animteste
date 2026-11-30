// Carcereiro do Inferno — aparelho físico (só apresentação). O corpo fica quieto; o ferro é que atrasa.
//  - GRILHÃO: PhysRope de 28 nós, da argola do cinturão dele ao pulso do preso. O comprimento é o da prisão (o elo é
//    regravado a cada quadro: rope.seg = O.boundLen / 27). Só quando é o preso quem puxa os elos tremem (crcPuxouT).
//    Nunca enrola no corpo do rival e nada corre por ela.
//  - CORRENTE DO GANCHO e DA BOLA: são as do motor (look.chains → S.chainF e S.chainB). Aqui fica o SULCO que a bola
//    risca no chão quando é arrastada (some em 40 quadros).
//  - MOLHO DE CHAVES: PhysRope de 3 nós do quadril da frente até o aro; cada chave é um pêndulo com mola.
//  - GARGALHEIRA: PhysRope de 8 nós do pescoço ao cinturão; quatro TOCOS de 3 nós nos pulsos e tornozelos.
//  - LANTERNA DE RONDA: pende de um pescoço de ganso na ombreira de trás (PhysRope de 4 nós); a chama é uma mola que
//    se deita para o lado do rival; a portinhola abre com o canal `aux` da pose (0 a 1).
//  - MARIPOSAS DE CINZA: OrbitSwarm de 5 em volta da lanterna. SEM hitbox. Com alguém preso, pousam no cadeado do rival.
//  - A GAIOLA da cabeça atrasa nas viradas (mola de ângulo).
'use strict';

const CRC_CHAIN_N = 28, CRC_KEYRING_N = 3, CRC_COLLAR_N = 8, CRC_STUB_N = 3, CRC_LAMP_N = 4, CRC_MOTH_N = 5;
const CRC_GROOVE_LIFE = 40, CRC_GROOVE_MAX = 26;
const CRC_INK = '#0b0a0c', CRC_IRON = '#1b1c20', CRC_IRON_HI = '#6c6a74', CRC_IRON_MID = '#34353c', CRC_RUST = '#7a3b1e';
const CRC_LEATHER = '#3a1c12', CRC_LEATHER_HI = '#5a2f1f', CRC_LEATHER_DEEP = '#24100a', CRC_SKIN = '#6f6a66', CRC_SKIN_DEEP = '#4b4744';
const CRC_BRASS = '#c79a3a', CRC_BRASS_HI = '#f0d488', CRC_BRASS_DEEP = '#7d5a17', CRC_GLASS = '#d9c08a', CRC_EMBER = '#d8432c', CRC_COLD = '#dfe6ee';
// luz de borda (pedido da revisão: o corpo sumia no palco de lava): mais clara e mais larga que o fio de luz da ficha
const CRC_FAN_RGB = '156,150,146';                  // o leque da bola: o cinza de ferro do rastro (smearRGB), mais claro
const CRC_RIM = '#aeabb9', CRC_RIM_RGB = '174,171,185', CRC_LEATHER_RIM = '#9a7462', CRC_LEATHER_RIM_RGB = '154,116,98';
const CRC_BRASS_RGB = '199,154,58', CRC_GLASS_RGB = '217,192,138', CRC_EMBER_RGB = '216,67,44', CRC_COLD_RGB = '223,230,238', CRC_ASH_RGB = '141,138,134', CRC_IRONHI_RGB = '108,106,116';

// o rival (na luta, G.M; na vitrine e nos testes, view.foe) e a vista dele, quando existe
function crcFoeOf(view, F) {
  if (view && view.foe) return view.foe;
  const M = typeof G !== 'undefined' && G ? G.M : null;
  if (!M || !M.fighters || !F || F.slot === undefined) return null;
  const O = M.fighters[1 - F.slot];
  return O && O !== F ? O : null;
}
function crcFoeView(F) {
  const V = typeof G !== 'undefined' && G && G.views && F && F.slot !== undefined ? G.views[1 - F.slot] : null;
  return V && V.S ? V : null;
}
// o pulso do rival onde a manilha fecha (a mão de trás dele; sem vista, um ponto na altura do peito)
function crcFoeWrist(F, O) {
  const V = crcFoeView(F), S = V ? V.S : null;
  if (S && S.hB && Number.isFinite(S.hB[0]) && Number.isFinite(S.hB[1])) return [S.hB[0], Math.min(-4, S.hB[1])];
  return [O.x, Math.min(-4, O.y - 104)];
}
// referencial do tronco: u (do quadril ao pescoço), n (para a frente do rosto)
function crcFrame(S) {
  const f = Math.sign(S.face) || 1, fa = Math.max(0.35, Math.abs(S.face));
  let ux = S.neck[0] - S.hip[0], uy = S.neck[1] - S.hip[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  return { f, fa, ux, uy, nx: -uy * f, ny: ux * f, T: d };
}
// a argola do cinturão (de onde sai o grilhão) e o gancho do molho (quadril da frente)
function crcBeltRing(S, fr) {
  const s = S.R.s;
  return [S.hip[0] + fr.ux * 9 * s + fr.nx * 13 * s * fr.fa, S.hip[1] + fr.uy * 9 * s + fr.ny * 13 * s * fr.fa];
}
function crcKeyHook(S, fr) {
  const s = S.R.s;
  return [S.hip[0] + fr.ux * 3 * s + fr.nx * 6 * s * fr.fa, S.hip[1] + fr.uy * 3 * s + fr.ny * 6 * s * fr.fa + 4 * s];
}
// a ombreira-dobradiça do ombro de trás (mais alto) e a ponta do pescoço de ganso
function crcPadAt(S, fr) {
  const s = S.R.s;
  return [S.sh[0] + fr.ux * 9 * s - fr.nx * 9 * s * fr.fa, S.sh[1] + fr.uy * 9 * s - fr.ny * 9 * s * fr.fa];
}
function crcGooseTip(S, fr) {
  const s = S.R.s, p = crcPadAt(S, fr);
  // sobe quase a prumo (o tronco curvado não derruba a lanterna) e dobra para trás da cabeça
  return [p[0] - fr.f * 20 * s * fr.fa + fr.ux * 8 * s, p[1] - 46 * s + fr.uy * 8 * s];
}
// pêndulo de ângulo com mola (as chaves, a gaiola): leve o bastante para alocar um por peça
function crcSwing(q, target, hz, zeta, kick) {
  const w = TAU * hz;
  q.v += (w * w * (target - q.a) - 2 * zeta * w * q.v) * DT + kick;
  q.a += q.v * DT;
  if (!Number.isFinite(q.a) || !Number.isFinite(q.v)) { q.a = target; q.v = 0; }
  q.a = clamp(q.a, -2.2, 2.2);
}

function crcAttach(view) {
  const ex = {
    F: null, S: null, t: 0, pulse: 0, jolt: 0, keysOut: 0, door: 0, bound: 0, pull: 0, clothResets: 0, vx: 0, vy: 0,
    chain: new PhysRope(CRC_CHAIN_N, 300, { grav: 1900, damp: 0.94, floor: -2 }),
    keyring: new PhysRope(CRC_KEYRING_N, 13, { grav: 2200, damp: 0.93, floor: -2 }),
    collar: new PhysRope(CRC_COLLAR_N, 64, { grav: 1900, damp: 0.94, floor: -2 }),
    lamp: new PhysRope(CRC_LAMP_N, 17, { grav: 2400, damp: 0.95, floor: -30 }),
    stubs: [0, 1, 2, 3].map(() => new PhysRope(CRC_STUB_N, 13, { grav: 2100, damp: 0.93, floor: -1 })),
    moths: new OrbitSwarm(CRC_MOTH_N, { radius: 30, flat: 0.72, speed: 2.1, hz: 2.2, zeta: 0.42 }),
    keys: [{ a: 0.25, v: 0 }, { a: 0, v: 0 }, { a: -0.25, v: 0 }], cage: { a: 0, v: 0 }, flame: { a: 0, v: 0 },
    groove: [], ballX: null, wrist: null, ring: null, lampAt: null, gooseTip: null, prevHipX: null, prevFace: 1, fan: null,
  };
  ex.step = (F, T, S, live) => {
    ex.F = F; ex.S = S;
    const s = S.R.s, fr = crcFrame(S), O = crcFoeOf(view, F);
    if (live) { ex.t++; ex.pulse *= 0.9; ex.jolt *= 0.88; if (ex.keysOut > 0) ex.keysOut--; }
    ex.door += (clamp(S.P[PX.aux], 0, 1) - ex.door) * 0.3;
    ex.vx += ((F.vx || 0) - ex.vx) * 0.3; ex.vy += ((F.vy || 0) - ex.vy) * 0.3;
    const ax = ex.prevHipX === null ? 0 : clamp((S.hip[0] - ex.prevHipX) * 0.02, -0.5, 0.5);
    ex.prevHipX = S.hip[0];
    crcStepChain(ex, F, O, S, fr, live);
    crcStepKeys(ex, S, s, fr, ax, live);
    crcStepIron(ex, S, s, fr, live);
    crcStepLamp(view, ex, F, O, S, s, fr, ax, live);
    crcStepBall(view, ex, F, S, s, fr, live);
    crcStepGroove(ex, S, live);
    crcStepFan(view, ex, F, S);
    // a gaiola atrasa nas viradas: a mola leva um chute quando ele troca de lado
    if (live) {
      const turned = fr.f !== ex.prevFace ? fr.f * 5 : 0;
      ex.prevFace = fr.f;
      crcSwing(ex.cage, 0, 3.4, 0.45, turned - ax * 2.4);
    }
    // rede de segurança: pano que perdeu a forma (valor não finito ou longe demais do corpo) volta ao lugar
    for (const cl of view.cloths || []) if (cl.ready && !crcClothSane(cl)) { cl.ready = false; ex.clothResets++; }
  };
  // apanhou: tudo que é ferro chacoalha, as mariposas espalham
  ex.hit = (e, dmg) => {
    const m = 240 + Math.min(dmg, 140) * 5, d = e.dir || 1, S = ex.S;
    if (!S) return;
    for (const r of [ex.keyring, ex.collar, ex.lamp, ...ex.stubs]) if (r.ready) r.kick(S.neck[0], S.neck[1] + 40, d * m, -m * 0.5, 260);
    for (const q of ex.keys) q.v += d * (5 + dmg * 0.05);
    ex.cage.v += d * (4 + dmg * 0.04);
    ex.moths.kick(S.neck[0], S.neck[1], m * 0.8);
    for (const cl of view.cloths || []) if (cl.ready) clothGust(cl, d * m * 0.7, -m * 0.3);
    ex.jolt = Math.min(1.4, ex.jolt + 0.4 + dmg / 90);
  };
  ex.recoil = () => { ex.pulse = 1; for (const q of ex.keys) q.v += 2.5; };
  ex.land = v => {
    const S = ex.S;
    if (!S) return;
    for (const r of [ex.keyring, ex.collar, ex.lamp]) if (r.ready) r.kick(S.hip[0], S.hip[1], 0, v * 0.3, 300);
    for (const q of ex.keys) q.v += (q.a >= 0 ? 1 : -1) * Math.min(8, v * 0.004);
    ex.jolt = Math.min(1.2, ex.jolt + v / 2400);
  };
  return ex;
}

// o grilhão: só existe com alguém preso por ELE; o elo é do tamanho da prisão
function crcStepChain(ex, F, O, S, fr, live) {
  const on = !!(O && F.crcAct && O.boundT > 0 && O.boundBy === F.slot);
  ex.bound += ((on ? 1 : 0) - ex.bound) * 0.3;
  ex.pull += ((on && F.crcPuxouT > 0 ? 1 : 0) - ex.pull) * 0.35;
  ex.ring = crcBeltRing(S, fr);
  if (!on) { ex.chain.ready = false; ex.wrist = null; return; }
  const w = crcFoeWrist(F, O);
  ex.wrist = w;
  const dist = Math.hypot(w[0] - ex.ring[0], w[1] - ex.ring[1]), len = Math.max(O.boundLen || 300, dist * 1.01);
  ex.chain.seg = len / (CRC_CHAIN_N - 1);
  if (!ex.chain.ready || !Number.isFinite(ex.chain.pts[1][0])) {
    ex.chain.ready = true;
    for (let i = 0; i < CRC_CHAIN_N; i++) {
      const u = i / (CRC_CHAIN_N - 1), q = ex.chain.pts[i], o = ex.chain.old[i];
      q[0] = o[0] = lerp(ex.ring[0], w[0], u); q[1] = o[1] = Math.min(-2, lerp(ex.ring[1], w[1], u));
    }
  }
  ex.chain.step(ex.ring, w, live);
}

// o molho: o aro pende do quadril; as três chaves são pêndulos com fases diferentes
function crcStepKeys(ex, S, s, fr, ax, live) {
  ex.keyring.seg = 6.5 * s;
  ex.keyring.step(crcKeyHook(S, fr), null, live);
  if (!live) return;
  const sp = clamp(ex.vx * 0.0011 * fr.f, -0.7, 0.7);
  for (let i = 0; i < 3; i++) crcSwing(ex.keys[i], (i - 1) * -0.26 - sp * (0.6 + i * 0.2), 2.3 + i * 0.35, 0.16, -ax * (3.5 + i));
}

// gargalheira e tocos de corrente
function crcStepIron(ex, S, s, fr, live) {
  const neck = [lerp(S.neck[0], S.head[0], 0.1) + fr.nx * 8 * s * fr.fa, lerp(S.neck[1], S.head[1], 0.1) + fr.ny * 8 * s * fr.fa];
  ex.collar.seg = 64 * s / (CRC_COLLAR_N - 1);
  ex.collar.step(neck, crcBeltRing(S, fr), live);
  const at = [S.hF, S.hB, [lerp(S.kF[0], S.fF[0], 0.84), lerp(S.kF[1], S.fF[1], 0.84)], [lerp(S.kB[0], S.fB[0], 0.84), lerp(S.kB[1], S.fB[1], 0.84)]];
  for (let i = 0; i < 4; i++) { ex.stubs[i].seg = 6.5 * s; ex.stubs[i].step([at[i][0], Math.min(-2, at[i][1])], null, live); }
}

// a lanterna, a chama e as mariposas
function crcStepLamp(view, ex, F, O, S, s, fr, ax, live) {
  const tip = crcGooseTip(S, fr);
  ex.gooseTip = tip;
  ex.lamp.seg = 5.6 * s;
  ex.lamp.step(tip, null, live);
  const end = ex.lamp.pts[CRC_LAMP_N - 1];
  ex.lampAt = [end[0], end[1] + 15 * s];
  if (live) {
    // a chama se deita para o lado do rival (e para trás do movimento)
    const to = O ? clamp((O.x - S.hip[0]) / 420, -1, 1) * 0.5 : fr.f * 0.2;
    crcSwing(ex.flame, to - clamp(ex.vx * 0.0006, -0.4, 0.4), 2.6, 0.5, 0);
  }
  // as mariposas: em volta da lanterna; com alguém preso, pousam no cadeado do rival
  const sw = ex.moths, held = ex.bound > 0.5 && ex.wrist;
  sw.radius = (held ? 12 : 30 + ex.door * 26) * s; sw.speed = held ? 0.9 : 2.1 + ex.door * 2.4; sw.flat = held ? 0.5 : 0.72;
  const c = held ? ex.wrist : ex.lampAt;
  sw.step(c[0], c[1] - (held ? 4 : 0), ex.t / 60, live);
}

// a bola em repouso assenta ATRÁS dele (é a silhueta): com a corrente solta e a bola no chão, ela é levada devagar para
// trás da mão de trás, sem ganhar velocidade (posição e posição anterior andam juntas). Andando, quem manda é a física
function crcStepBall(view, ex, F, S, s, fr, live) {
  const hc = view.chains && view.chains.ball;
  if (!live || !hc || !hc.ready || S.P[PX.bl] > 12 || F.st === 'attack' || F.st === 'cine') return;
  const last = hc.n - 1;
  if (!(hc.y[last] > -9) || !Number.isFinite(hc.x[last])) return;
  const dx = clamp((S.hB[0] - fr.f * 52 * s - hc.x[last]) * 0.06, -3, 3);
  hc.x[last] += dx; hc.px[last] += dx;
}

// os golpes de bola desenham o próprio leque curvo em volta da mão de trás. O rastro genérico do motor liga os pontos de
// um quadro para o outro e, num giro de um quadro só, saía reto como uma lâmina branca: nesses quadros ele fica baixo.
// Ângulos no referencial do rosto (0 = à frente, π/2 = para baixo, −π/2 = para cima); s0 é o quadro em que a bola parte
const CRC_FANS = {
  H: { s0: 11, n: 2, life: 7, a0: 2.75, a1: 0.06 },     // de trás, por baixo, até a costela
  SF: { s0: 14, n: 2, life: 7, a0: 2.95, a1: 0.0 },     // o portão: de trás, por baixo, até a frente
  HU: { s0: 9, n: 3, life: 7, a0: 1.25, a1: -1.36 },    // da frente, embaixo, até por cima da cabeça
  JH: { s0: 9, n: 2, life: 7, a0: -2.13, a1: 0.9 },     // por cima, de trás para a frente e para baixo
  // Trancar: a bola sobe por trás e depois cai à frente
  HD: [{ s0: 5, n: 2, life: 5, a0: 2.6, a1: 4.28 }, { s0: 17, n: 2, life: 7, a0: -1.9, a1: 1.08 }],
};
function crcStepFan(view, ex, F, S) {
  const list = F.st === 'attack' && F.mv ? CRC_FANS[F.mv] : null, f = F.mf;
  const d = !list ? null : Array.isArray(list) ? list.find(q => f >= q.s0 - 1 && f <= q.s0 + q.n + q.life) : list;
  if (!d || f < d.s0 - 1 || f > d.s0 + d.n + d.life || !S.hB) { ex.fan = null; return; }
  if (view.trailK !== undefined) view.trailK = 0;
  const lead = clamp((f - d.s0 + 1) / d.n, 0, 1), tail = clamp((f - d.s0 - d.n) / d.life, 0, 1);
  const b = S.chainB && S.chainB.length ? S.chainB[S.chainB.length - 1] : null;
  const r = b ? clamp(Math.hypot(b[0] - S.hB[0], b[1] - S.hB[1]), 70 * S.R.s, 120 * S.R.s) : 96 * S.R.s;
  ex.fan = lead > 0 && tail < 1 ? { c: S.hB.slice(), r, a0: lerp(d.a0, d.a1, tail), a1: lerp(d.a0, d.a1, lead), k: 1 - tail, f: Math.sign(S.face) || 1 } : null;
}

// o sulco: a bola no chão, andando, risca um traço que some em 40 quadros
function crcStepGroove(ex, S, live) {
  if (!live) return;
  for (const g of ex.groove) g.t++;
  while (ex.groove.length && (ex.groove[0].t > CRC_GROOVE_LIFE || ex.groove.length > CRC_GROOVE_MAX)) ex.groove.shift();
  const pts = S.chainB, b = pts && pts.length ? pts[pts.length - 1] : null;
  if (!b || !Number.isFinite(b[0]) || b[1] < -10 * S.R.s) { ex.ballX = null; return; }
  if (ex.ballX !== null && Math.abs(b[0] - ex.ballX) > 2.5 && Math.abs(b[0] - ex.ballX) < 90) ex.groove.push({ a: ex.ballX, b: b[0], t: 0 });
  ex.ballX = b[0];
}

// medido em relação à fixação do próprio pano (cl.ax/ay): no quadro de um teletransporte o corpo já mudou de lugar
function crcClothSane(cl) {
  const lim = (cl.len + cl.w) * 3 + 200;
  for (let i = 0; i < cl.x.length; i++) {
    const x = cl.x[i], y = cl.y[i];
    if (!Number.isFinite(x) || !Number.isFinite(y) || Math.abs(x - cl.ax) > lim || Math.abs(y - cl.ay) > lim) return false;
  }
  return true;
}
