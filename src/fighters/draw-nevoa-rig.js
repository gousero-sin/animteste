// Monge da Névoa — aparelho físico (só apresentação; nada aqui entra na simulação).
//  - CABELO prata: 7 mechas `PhysRope` de 10 nós (96 u) presas na nuca, arrasto alto; desenhadas em S, as 3 pontas
//    desfiam em névoa (draw-nevoa.js).
//  - MALA: `PhysRope` de 18 nós presa nos dois lados do pescoço, pendendo até o umbigo, com borla. As 18 contas são o
//    MEDIDOR DE CALOR: do azul-frio ao âmbar, uma a cada 100/18 de calor.
//  - FAIXAS do antebraço: duas `PhysRope` de 5 nós que chicoteiam no golpe.
//  - CHALEIRA: `PhysRope` de 4 nós da faixa à alça; a tetsubin pende atrás do quadril e bate nele no pouso.
//  - SOMBRINHA: a haste é o `bo` do rig (S.butt → S.tip); a copa abre pelo canal `aux` (suavizado aqui) e as 12 varetas
//    têm mola própria (`VecSpring`): a copa ondula ao girar e ao apanhar.
//  - GOTAS SUSPENSAS: `OrbitSwarm` de 6 gotas na borda da copa aberta (fechada, junto da mão da frente). Sem hitbox.
//    Esvaziam no Sacudir a Copa e nas Gotas Suspensas e voltam uma a cada 8 quadros; em Fervura viram fiapos de vapor.
'use strict';

const NVO_HAIR_N = 7, NVO_HAIR_NODES = 10, NVO_HAIR_LEN = 96, NVO_MALA_N = 18, NVO_MALA_LEN = 132, NVO_BAND_N = 5, NVO_BAND_LEN = 30;
const NVO_KETTLE_N = 4, NVO_KETTLE_LEN = 22, NVO_RIB_N = 12, NVO_DROP_N = 6, NVO_DROP_REGEN = 8, NVO_CANOPY_R = 58;
// a copa aberta: fundo do domo (do topo ao aro) e a inclinação do aro para o lado de quem olha (3/4: lê como domo)
const NVO_CANOPY_DEPTH = 26, NVO_CANOPY_PERSP = 0.42;
const NVO_INK = '#0d1013', NVO_ANIL = '#8fa2e6', NVO_ANIL_RGB = '143,162,230', NVO_PAPER_RGB = '74,104,176', NVO_AMBER = '#ff9548', NVO_AMBER_RGB = '255,149,72';
const NVO_COLD_RGB = '127,147,207', NVO_SILVER = '#cfd6da', NVO_SILVER_RGB = '207,214,218', NVO_MIST_RGB = '190,202,245';
// golpes que esvaziam as gotas da copa
const NVO_EMPTY_MOVES = new Set(['SN', 'LCD']);

// o oponente (na luta, o da partida; na vitrine, view.foe); nunca o de outra partida
function nvoFoeOf(view, F) {
  if (view && view.foe) return view.foe;
  const M = typeof G !== 'undefined' && G ? G.M : null;
  if (!M || !M.fighters || !F || F.slot === undefined || M.fighters[F.slot] !== F) return null;
  return M.fighters[1 - F.slot] || null;
}
// estado da mecânica com padrão para o boneco da seleção (sem simulação: calor 40, Água)
const nvoHeatOf = F => (F && Number.isFinite(F.nvoHeat) ? F.nvoHeat : 40);
const nvoFormOf = F => (F && typeof F.nvoForm === 'string' ? F.nvoForm : 'agua');
const nvoIsCloud = F => !!F && F.st === 'attack' && F.mv === 'NVV';
// referencial do tronco: u (do quadril ao pescoço), n (para a frente do rosto)
function nvoFrame(S) {
  const f = Math.sign(S.face) || 1, fa = Math.max(0.35, Math.abs(S.face));
  let ux = S.neck[0] - S.hip[0], uy = S.neck[1] - S.hip[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  return { f, fa, ux, uy, nx: -uy * f, ny: ux * f, T: d };
}
// referencial da cabeça
function nvoHeadFrame(S) {
  const f = Math.sign(S.face) || 1;
  let ux = S.head[0] - S.neck[0], uy = S.head[1] - S.neck[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  return { c: S.head, f, ux, uy, nx: -uy * f, ny: ux * f, r: S.R.hr };
}
const nvoHeadAt = (H, a, b) => [H.c[0] + H.ux * a * H.r + H.nx * b * H.r, H.c[1] + H.uy * a * H.r + H.ny * b * H.r];
const nvoTorsoAt = (S, fr, a, b) => [S.hip[0] + fr.ux * a + fr.nx * b * fr.fa, S.hip[1] + fr.uy * a + fr.ny * b * fr.fa];

// a sombrinha no mundo: da empunhadura (butt) à ponta (tip). Sem a arma na pose (boneco sem rig), fica no ombro
function nvoUmbAxis(S, ex) {
  const tip = S.tip || (ex && ex.dTip), butt = S.butt || (ex && ex.dButt);
  let bx, by, ux, uy, L;
  if (tip && butt) {
    bx = butt[0]; by = butt[1];
    const dx = tip[0] - bx, dy = tip[1] - by; L = Math.hypot(dx, dy) || 1; ux = dx / L; uy = dy / L;
  } else {
    const f = Math.sign(S.face) || 1, a = -118 * DEG;
    L = 110 * S.R.s; ux = Math.cos(a) * f; uy = Math.sin(a); bx = S.hF[0] - ux * 16; by = S.hF[1] - uy * 16;
  }
  return { bx, by, ux, uy, nx: -uy, ny: ux, L, at: k => [bx + ux * L * k, by + uy * L * k] };
}

function nvoAttach(view) {
  const ex = {
    F: null, S: null, t: 0, heat: 0.4, boil: 0, cold: 0, aux: 0, cloud: 0, mist: 0, jolt: 0, pulse: 0, form: 'agua',
    hair: Array.from({ length: NVO_HAIR_N }, (_, i) => new PhysRope(NVO_HAIR_NODES, NVO_HAIR_LEN * (0.82 + 0.06 * (i % 4)), { grav: 900, damp: 0.86 + 0.02 * (i % 3), floor: 0 })),
    mala: new PhysRope(NVO_MALA_N, NVO_MALA_LEN, { grav: 1400, damp: 0.9, floor: 0 }),
    bandF: new PhysRope(NVO_BAND_N, NVO_BAND_LEN, { grav: 700, damp: 0.93, floor: 0 }),
    bandB: new PhysRope(NVO_BAND_N, NVO_BAND_LEN, { grav: 700, damp: 0.93, floor: 0 }),
    kettle: new PhysRope(NVO_KETTLE_N, NVO_KETTLE_LEN, { grav: 1800, damp: 0.95, floor: 0 }),
    ribs: typeof VecSpring === 'function' ? new VecSpring(NVO_RIB_N, 5.5, 0.28) : null,
    drops: new OrbitSwarm(NVO_DROP_N, { radius: 40, flat: 0.25, speed: 1.1, hz: 3, zeta: 0.55 }),
    dropN: NVO_DROP_N, dropT: 0, hy: NaN, hairFan: 0, lastSa: null, beadLit: 0, beadT: 0, clothResets: 0, dTip: null, dButt: null, dPts: null,
  };
  ex.step = (F, T, S, live) => {
    ex.F = F; ex.S = S;
    const s = S.R.s, fr = nvoFrame(S), heat = nvoHeatOf(F) / 100, cloud = nvoIsCloud(F) ? 1 : 0;
    if (live) {
      ex.t++; ex.jolt *= 0.9; ex.pulse *= 0.9;
      ex.heat += (heat - ex.heat) * 0.15;
      ex.boil += ((F.nvoBoil ? 1 : 0) - ex.boil) * 0.12;
      ex.cold += ((nvoHeatOf(F) < 35 ? 1 : 0) - ex.cold) * 0.12;
      ex.cloud += (cloud - ex.cloud) * (cloud ? 0.5 : 0.3);
      ex.mist += ((F.st === 'attack' && F.mv === 'SF' && F.mf < 11 ? 1 : 0) - ex.mist) * 0.4;
      ex.aux += (clamp(S.P[PX.aux], 0, 1) - ex.aux) * 0.32;
      if (ex.beadT > 0 && --ex.beadT === 0) ex.beadLit = 0;
    }
    ex.form = nvoFormOf(F);
    nvoStepHair(ex, S, s, fr, live);
    nvoStepMala(ex, S, s, fr, live);
    nvoStepBands(ex, S, s, live);
    nvoStepKettle(ex, S, s, fr, live);
    nvoStepUmbrella(ex, F, S, s, live);
    nvoStepDrops(ex, F, S, s, live);
    // rede de segurança: pano que perdeu a forma (valor não finito ou longe do corpo) volta ao lugar
    for (const cl of view.cloths || []) if (cl.ready && !nvoClothSane(cl)) { cl.ready = false; ex.clothResets++; }
  };
  // apanhou: o cabelo, a mala e as faixas chicoteiam; a copa ondula
  ex.hit = (e, dmg) => {
    const m = 240 + Math.min(dmg, 140) * 6, d = e.dir || 1, S = ex.S;
    const c = S ? S.head : [0, -160];
    for (const h of ex.hair) h.kick(c[0], c[1], d * m, -m * 0.5, 220);
    if (S) { ex.mala.kick(S.neck[0], S.neck[1] + 40, d * m * 0.7, -m * 0.3, 140); ex.kettle.kick(S.hip[0], S.hip[1], d * m * 0.5, -m * 0.4, 80); }
    if (ex.ribs) for (let i = 0; i < NVO_RIB_N; i++) ex.ribs.kick(i, (i % 2 ? 1 : -1) * (40 + dmg));
    for (const cl of view.cloths || []) if (cl.ready) clothGust(cl, d * m * 0.8, -m * 0.4);
    ex.drops.kick(c[0], c[1] + 60, m * 0.5);
    ex.jolt = Math.min(1.4, ex.jolt + 0.4 + dmg / 90);
  };
  ex.recoil = () => { ex.pulse = 1; if (ex.ribs) for (let i = 0; i < NVO_RIB_N; i++) ex.ribs.kick(i, i % 3 ? 30 : -30); };
  // pouso: o cabelo cai, a chaleira bate no quadril
  ex.land = (v) => {
    const S = ex.S;
    if (!S) return;
    for (const h of ex.hair) h.kick(S.head[0], S.head[1], 0, v * 0.3, 220);
    ex.kettle.kick(S.hip[0], S.hip[1], 0, -v * 0.6, 90);
    ex.mala.kick(S.neck[0], S.neck[1] + 40, 0, v * 0.25, 120);
  };
  // uma conta acende (Pingo a Pingo, gesto das contas)
  ex.bead = () => { ex.beadLit = Math.min(NVO_MALA_N, ex.beadLit + 1); ex.beadT = 50; };
  return ex;
}

// cabelo: sete mechas presas na nuca; a raiz desce pelas costas (continua o S), a ponta solta e ondula
function nvoStepHair(ex, S, s, fr, live) {
  const H = nvoHeadFrame(S), seg = NVO_HAIR_LEN * s / (NVO_HAIR_NODES - 1);
  // quanto a cabeça sobe por quadro (pulo, subida): abre o leque do cabelo no desenho (ex.hairFan, suavizado)
  if (live) {
    const rise = Number.isFinite(ex.hy) ? ex.hy - S.head[1] : 0;
    ex.hairFan += (clamp(rise / 14, 0, 1) - ex.hairFan) * 0.25;
  }
  for (let k = 0; k < NVO_HAIR_N; k++) {
    const u = k / (NVO_HAIR_N - 1), root = nvoHeadAt(H, 0.55 - u * 0.9, -0.55 - 0.35 * Math.sin(Math.PI * u));
    const rope = ex.hair[k];
    rope.step(root, null, live);
    if (!live) continue;
    // a raiz é firme: desce pelas costas, um pouco para trás; o resto é solto
    const P = rope.pts, dx = -fr.nx * 0.35 - H.ux * 0.2, dy = 1;
    for (let i = 1; i < 4; i++) {
      const stiff = 0.3 * (1 - i / 4), tx = root[0] + dx * seg * i * 0.9 + Math.sin(ex.t * 0.05 + k) * 1.5, ty = root[1] + dy * seg * i;
      P[i][0] += (tx - P[i][0]) * stiff; P[i][1] += (Math.min(-2, ty) - P[i][1]) * stiff;
    }
    // a garoa no cabelo: ondula devagar na ponta
    for (let i = 5; i < NVO_HAIR_NODES; i++) P[i][0] += Math.sin(ex.t * 0.07 + k * 0.9 + i * 0.6) * 0.18 * (i - 4);
  }
  if (live) ex.hy = S.head[1];
}
// mala: presa dos dois lados do pescoço, pende em U até o umbigo e fica SOBRE a túnica: cada conta é mantida numa faixa
// rasa na frente do tronco (do peito ao umbigo), então nos golpes ela balança mas não vira rabo nem sai da silhueta.
// A correção leva junto a posição anterior (não injeta velocidade): na virada o "na frente" troca de lado de uma vez
const NVO_MALA_DEPTH = 12, NVO_MALA_PULL = 0.5;
function nvoStepMala(ex, S, s, fr, live) {
  const a = nvoTorsoAt(S, fr, fr.T * 0.96, 6 * s), b = nvoTorsoAt(S, fr, fr.T * 0.94, -6 * s);
  ex.mala.step(a, b, live);
  const P = ex.mala.pts, O = ex.mala.old, min = (S.R.tw * 0.32) * fr.fa, max = min + NVO_MALA_DEPTH * s * fr.fa;
  const lo = fr.T * 0.22, hi = fr.T * 1.0, n = P.length;
  for (let i = 1; i < n - 1; i++) {
    const p = P[i], rx = p[0] - S.hip[0], ry = p[1] - S.hip[1], along = rx * fr.ux + ry * fr.uy, side = rx * fr.nx + ry * fr.ny;
    if (!Number.isFinite(along) || !Number.isFinite(side)) continue;
    // as três primeiras contas de cada lado ficam presas no peito (quase rígidas); o resto, puxado com folga
    const edge = Math.min(i, n - 1 - i), k = edge <= 3 ? 0.9 : NVO_MALA_PULL;
    const da = (clamp(along, lo, hi) - along) * k, ds = (clamp(side, min, max) - side) * k;
    if (!da && !ds) continue;
    const dx = fr.ux * da + fr.nx * ds, dy = fr.uy * da + fr.ny * ds;
    p[0] += dx; p[1] += dy; O[i][0] += dx; O[i][1] += dy;
  }
}
// faixas do antebraço: presas logo abaixo do cotovelo
function nvoStepBands(ex, S, s, live) {
  ex.bandF.step([lerp(S.eF[0], S.hF[0], 0.45), lerp(S.eF[1], S.hF[1], 0.45)], null, live);
  ex.bandB.step([lerp(S.eB[0], S.hB[0], 0.45), lerp(S.eB[1], S.hB[1], 0.45)], null, live);
}
// chaleira: a corda sai da faixa, atrás do quadril
function nvoStepKettle(ex, S, s, fr, live) {
  const a = nvoTorsoAt(S, fr, 6 * s, -S.R.tw * 0.62);
  ex.kettle.step(a, null, live);
  // não atravessa a coxa de trás: fica atrás do quadril
  const P = ex.kettle.pts, O = ex.kettle.old, end = P[NVO_KETTLE_N - 1], old = O[NVO_KETTLE_N - 1];
  const side = (end[0] - S.hip[0]) * fr.nx + (end[1] - S.hip[1]) * fr.ny;
  if (side > -10 * s) {
    const d = Math.min(4 * s, (side + 10 * s) * 0.5), dx = fr.nx * d, dy = fr.ny * d;
    end[0] -= dx; end[1] -= dy; old[0] -= dx; old[1] -= dy;
  }
}
// a sombrinha: guarda o eixo desenhado (o motor esconde o bambu genérico) e as varetas ondulam quando a haste gira
function nvoStepUmbrella(ex, F, S, s, live) {
  const A = nvoUmbAxis(S, null), sa = Math.atan2(A.uy, A.ux);
  if (live && ex.ribs) {
    if (ex.lastSa !== null) {
      let d = sa - ex.lastSa; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU;
      if (Math.abs(d) > 0.06) for (let i = 0; i < NVO_RIB_N; i++) ex.ribs.kick(i, d * (i % 2 ? 260 : -200) * ex.aux);
    }
    ex.ribs.step(DT);
  }
  ex.lastSa = sa;
}
// as gotas suspensas: na borda da copa aberta, ou recolhidas na mão; esvaziam e voltam
function nvoStepDrops(ex, F, S, s, live) {
  if (live) {
    if (F.st === 'attack' && NVO_EMPTY_MOVES.has(F.mv) && F.mf >= 10 && F.mf <= 16) ex.dropN = 0;
    else if (ex.dropN < NVO_DROP_N && ++ex.dropT >= NVO_DROP_REGEN) { ex.dropT = 0; ex.dropN++; }
  }
  const A = nvoUmbAxis(S, null), k = ex.aux, hub = A.at(lerp(0.5, 0.82, k));
  const sw = ex.drops;
  sw.radius = lerp(12, NVO_CANOPY_R * s, k); sw.flat = lerp(0.6, 0.22, k); sw.speed = lerp(2.2, 0.9, k);
  const cx = lerp(S.hF[0], hub[0], k), cy = lerp(S.hF[1] + 8, hub[1], k);
  sw.step(cx, cy, ex.t / 60, live);
}
// medido em relação à fixação do próprio pano
function nvoClothSane(cl) {
  const lim = (cl.len + cl.w) * 3 + 200;
  for (let i = 0; i < cl.x.length; i++) {
    const x = cl.x[i], y = cl.y[i];
    if (!Number.isFinite(x) || !Number.isFinite(y) || Math.abs(x - cl.ax) > lim || Math.abs(y - cl.ay) > lim) return false;
  }
  return true;
}
