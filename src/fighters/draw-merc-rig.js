// The Ember Crucible — Azougue, o Alquimista Líquido: aparelho físico de apresentação.
//  - DOIS TENTÁCULOS DE MERCÚRIO LÍQUIDO (PhysRope de 9 nós cada): saem das costas/omoplatas sob a gola de bronze e
//    ondulam em arcos sinuosos como azougue vivo, esticando em direção ao rival no Laço de Cromo (HB).
//  - CINCO ESFERAS DE CROMO (OrbitSwarm de 5 gotas espelhadas): orbitam o alambique do peito com rastro metálico curto;
//    nos combos de passagem (LCB, KCB) cercam o rival e, no Rubedo, reluzem em ouro-rubi filosofal.
//  - SANIDADE DO MANTO (look.cloth): verificada a cada quadro (qualquer não-finito ou afastamento > 420 reinicia a malha).
'use strict';

const MRC_TENT_N = 9, MRC_TENT_A_LEN = 82, MRC_TENT_B_LEN = 74, MRC_ORB_N = 5;
const MRC_INK = '#10131a', MRC_CHROME = '#e2e9f3', MRC_CHROME_HI = '#ffffff', MRC_SHADE = '#4e586b', MRC_DEEP = '#29303d';
const MRC_CINNABAR = '#e03428', MRC_SULFUR = '#f5c842', MRC_SALT = '#a8e6ff', MRC_GOLD = '#ffd24c', MRC_GOLD_HI = '#fff4ba', MRC_BRONZE = '#b88946';
const MRC_CHROME_RGB = '220,235,255', MRC_CINN_RGB = '224,52,40', MRC_SULF_RGB = '245,200,66';
const MRC_SALT_RGB = '168,230,255', MRC_GOLD_RGB = '255,210,76';
const MRC_ORB_RING = new Set(['LCB', 'KCB']);
const MRC_ORB_FRONT = new Set(['LCF', 'SN', 'SB']);

// cores associadas às 6 transmutações pares (1..6) e aos 3 reagentes (1..3)
const MRC_REAG_HEX = [MRC_CHROME, MRC_SULFUR, MRC_CHROME_HI, MRC_SALT];
const MRC_REAG_RGB = [MRC_CHROME_RGB, MRC_SULF_RGB, MRC_CHROME_RGB, MRC_SALT_RGB];
const MRC_TRANS_HEX = [MRC_CHROME, '#ff5436', '#ffffff', '#8fa6cc', '#e83848', '#ffad3b', '#8ce6ff'];
const MRC_TRANS_RGB = [MRC_CHROME_RGB, '255,84,54', '230,242,255', '143,166,204', '232,56,72', '255,173,59', '140,230,255'];
const MRC_TRANS_NAMES = ['', 'FOGO DE CINÁBRIO', 'PRATA VIVA', 'CHUMBO FILOSÓFICO', 'MERCÚRIO RUBRO', 'CALX ARDENTE', 'ESPELHO LÍQUIDO'];

function mrcFoeOf(view, F) {
  if (view && view.foe) return view.foe;
  const M = typeof G !== 'undefined' && G ? G.M : null;
  if (!M || !M.fighters || !F || F.slot === undefined) return null;
  const O = M.fighters[1 - F.slot];
  return O && O !== F ? O : null;
}

function mrcFrame(S) {
  const f = Math.sign(S.face) || 1, fa = Math.max(0.35, Math.abs(S.face));
  let ux = S.neck[0] - S.hip[0], uy = S.neck[1] - S.hip[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  return { f, fa, ux, uy, nx: -uy * f, ny: ux * f, T: d };
}

const mrcChest = S => [lerp(S.hip[0], S.neck[0], 0.62), lerp(S.hip[1], S.neck[1], 0.62)];

function mrcPopBits(m) {
  let c = 0, x = m | 0;
  while (x) { x &= x - 1; c++; }
  return c;
}

function mrcAttach(view) {
  const ex = {
    F: null, S: null, t: 0, heat: 0, morph: 0, pulse: 0, jolt: 0,
    rubW: 0, transW: 0, trans: 0, maskN: 0, vx: 0, vy: 0, clothResets: 0,
    tentA: new PhysRope(MRC_TENT_N, MRC_TENT_A_LEN, { grav: 760, damp: 0.91, floor: -3 }),
    tentB: new PhysRope(MRC_TENT_N, MRC_TENT_B_LEN, { grav: 840, damp: 0.91, floor: -3 }),
    orbs: new OrbitSwarm(MRC_ORB_N, { radius: 60, flat: 0.44, speed: 1.85, hz: 2.8, zeta: 0.52 }),
    trails: Array.from({ length: MRC_ORB_N }, () => []),
  };
  ex.orbs.items.forEach((q, i) => { q.px = 0; q.py = 0; q.idx = i; });

  ex.step = (F, T, S, live) => {
    ex.F = F; ex.S = S;
    const s = S.R.s, fr = mrcFrame(S);
    const rub = F && F.mrcRubedoT > 0 ? 1 : 0;
    const trId = F && F.mrcTransT > 0 ? (F.mrcTrans || 0) : 0;
    if (live) {
      ex.t++;
      ex.pulse *= 0.9;
      ex.jolt *= 0.88;
      if ((rub && ex.rubW < 0.05) || (trId && trId !== ex.trans)) ex.pulse = 1;
      ex.trans = trId;
      ex.rubW += (rub - ex.rubW) * 0.1;
      ex.transW += ((trId > 0 ? 1 : 0) - ex.transW) * 0.12;
      ex.maskN = F && F.mrcMask ? mrcPopBits(F.mrcMask) : 0;
    }
    ex.heat += (clamp(S.P[PX.glow], 0, 1) - ex.heat) * 0.22;
    ex.morph += (clamp(S.P[PX.aux], 0, 1) - ex.morph) * 0.28;
    ex.vx += (((F && F.vx) || 0) - ex.vx) * 0.25;
    ex.vy += (((F && F.vy) || 0) - ex.vy) * 0.25;

    mrcStepTentacles(view, ex, F, S, s, fr, live);
    mrcStepOrbs(view, ex, F, S, s, fr, live);

    for (const cl of view.cloths || []) {
      if (cl.ready && !mrcClothSane(cl)) { cl.ready = false; ex.clothResets++; }
    }
  };

  ex.hit = (e, dmg) => {
    const m = 240 + Math.min(dmg, 140) * 5.5, d = (e && e.dir) || 1;
    const c = ex.S ? mrcChest(ex.S) : [0, -120];
    ex.tentA.kick(c[0], c[1], d * m, -m * 0.55, 210);
    ex.tentB.kick(c[0], c[1], d * m * 0.85, -m * 0.4, 210);
    ex.orbs.kick(c[0], c[1], m * 0.65);
    for (const cl of view.cloths || []) if (cl.ready) clothGust(cl, d * m * 0.85, -m * 0.38);
    ex.jolt = Math.min(1.4, ex.jolt + 0.4 + dmg / 90);
  };
  ex.recoil = () => { ex.pulse = 1; };
  ex.land = (v) => {
    const c = ex.S ? mrcChest(ex.S) : [0, -120];
    ex.tentA.kick(c[0], c[1], 0, v * 0.3, 200);
    ex.tentB.kick(c[0], c[1], 0, v * 0.28, 200);
    ex.orbs.kick(ex.S ? ex.S.hip[0] : 0, ex.S ? ex.S.hip[1] : 0, v * 0.12);
  };
  return ex;
}

// dois tentáculos dorsais de mercúrio: curvam para trás e para cima como antenas/caudas líquidas vivas
function mrcStepTentacles(view, ex, F, S, s, fr, live) {
  const rA = [lerp(S.hip[0], S.neck[0], 0.82) - fr.nx * 7 * s, lerp(S.hip[1], S.neck[1], 0.82) - fr.ny * 7 * s];
  const rB = [lerp(S.hip[0], S.neck[0], 0.56) - fr.nx * 8 * s, lerp(S.hip[1], S.neck[1], 0.56) - fr.ny * 8 * s];
  ex.tentA.step(rA, null, live);
  ex.tentB.step(rB, null, live);
  if (!live) return;

  const sp = Math.hypot(ex.vx, ex.vy), O = mrcFoeOf(view, F);
  const whipHB = F && F.st === 'attack' && F.mv === 'HB' && F.mf >= 8 && F.mf <= 22;
  const shape = (rope, root, len, upBias, backBias, ph) => {
    const P = rope.pts, seg = len * s / (MRC_TENT_N - 1);
    let dx = fr.ux * upBias - fr.nx * backBias, dy = fr.uy * upBias - fr.ny * backBias;
    if (whipHB && O) {
      dx = fr.nx * 1.15 + fr.ux * 0.15;
      dy = fr.ny * 1.15 + fr.uy * 0.15;
    } else if (sp > 60) {
      dx -= ex.vx / sp * Math.min(1, sp / 700) * 0.85;
      dy -= ex.vy / sp * Math.min(1, sp / 700) * 0.5;
    }
    const dl = Math.hypot(dx, dy) || 1; dx /= dl; dy /= dl;
    for (let i = 1; i < MRC_TENT_N; i++) {
      const k = i / (MRC_TENT_N - 1), stiff = (whipHB ? 0.52 : 0.38) * Math.pow(1 - k * 0.65, 1.4);
      const wave = Math.sin(ex.t * 0.13 + i * 0.75 + ph) * (5 + 9 * k) * s;
      const tx = root[0] + dx * seg * i - dy * wave;
      const ty = root[1] + dy * seg * i + dx * wave + (whipHB ? -6 : 22 * k * k) * s;
      P[i][0] += (tx - P[i][0]) * stiff;
      P[i][1] += (Math.min(-4, ty) - P[i][1]) * stiff;
    }
  };
  shape(ex.tentA, rA, MRC_TENT_A_LEN, 0.72, 0.82, 0);
  shape(ex.tentB, rB, MRC_TENT_B_LEN, 0.18, 0.96, 2.2);
}

// cinco esferas cromadas em órbita: acompanham o peito, abrem no Rubedo/especiais e cercam o rival em LCB/KCB
function mrcStepOrbs(view, ex, F, S, s, fr, live) {
  const sw = ex.orbs, chest = mrcChest(S), O = mrcFoeOf(view, F);
  const mv = F && F.st === 'attack' ? F.mv : null;
  let cx = chest[0] - fr.f * 4 * s, cy = chest[1] - 8 * s;
  let radius = (56 + ex.transW * 8 + ex.rubW * 16) * s;
  let speed = 1.85 + ex.transW * 0.55 + ex.rubW * 0.95 + ex.heat * 0.9;
  sw.flat = 0.44;
  if (mv && MRC_ORB_FRONT.has(mv)) {
    cx = chest[0] + fr.f * 78 * s; cy = chest[1] - 4 * s; radius = 38 * s; speed = 4.0;
  } else if (mv && MRC_ORB_RING.has(mv) && O) {
    cx = O.x; cy = O.y - 106; radius = 92 * s; speed = 5.0; sw.flat = 0.52;
  } else if (F && (F.st === 'cine' || F.anim === 'victory')) {
    cy = chest[1] - 28 * s; radius = 84 * s; speed = 3.1;
  }
  sw.radius = radius; sw.speed = speed;
  sw.step(cx, cy, ex.t / 60, live);

  if (F && F.anim === 'fid.mrcSwirl' && S.hF) {
    const q = sw.items[0], k = clamp(Math.sin(Math.PI * clamp(F.af / 38, 0, 1)), 0, 1) * 0.4;
    q.x += (chest[0] + fr.f * 18 * s - q.x) * k;
    q.y += (chest[1] - 6 * s - q.y) * k;
  }
  if (!live) return;
  for (let i = 0; i < sw.items.length; i++) {
    const q = sw.items[i], tr = ex.trails[i];
    q.px = q.x; q.py = q.y;
    tr.push([q.x, q.y]);
    if (tr.length > 8) tr.shift();
  }
}

function mrcClothSane(cl) {
  for (let i = 0; i < cl.x.length; i++) {
    const x = cl.x[i], y = cl.y[i];
    if (!Number.isFinite(x) || !Number.isFinite(y) || Math.hypot(x - cl.ax, y - cl.ay) > 420) return false;
  }
  return true;
}
