// The Ember Crucible — Vitra, a Sopradora de Vidro: aparelho físico de apresentação.
//  - CORDÃO DE PÊNDULO DE CRISTAL: PhysRope de 7 nós preso ao cinto de latão, terminando num prumo facetado.
//  - 3 AMPOLAS DE VIDRO SOPRADO: OrbitSwarm de 3 esferas-gota em órbita sobre os ombros, acendendo em Rubi (1),
//    Cobalto (2) e Âmbar (3) conforme F.vtrAmp (e suavemente acesas como vitrine no Puppet da seleção quando env.M === null).
//  - CAPA DE VITRAL: três tiras strip em look.cloth (Rubi, Cobalto, Âmbar) abertas por `aux` sem injetar velocidade,
//    com checagem de sanidade em cada quadro.
'use strict';

const VTR_CORD_N = 7, VTR_CORD_LEN = 54, VTR_AMP_N = 3;
const VTR_COL_HEX = ['#eef8ff', '#e63b60', '#3a88f5', '#ffad33'];
const VTR_COL_HI = ['#ffffff', '#ff9db0', '#9ecaff', '#ffe599'];
const VTR_COL_RGB = ['220,240,255', '230,59,96', '58,136,245', '255,173,51'];
const VTR_RING_MVS = new Set(['LCB', 'KCB']);

function vtrFoeOf(view, F) {
  if (view && view.foe) return view.foe;
  const M = typeof G !== 'undefined' && G ? G.M : null;
  if (!M || !M.fighters || !F || F.slot === undefined) return null;
  const O = M.fighters[1 - F.slot];
  return O && O !== F ? O : null;
}

// Devolve as ampolas visíveis: na partida, F.vtrAmp; no Puppet da seleção/grimório (env.M === null), [1, 2, 3] como vitrine
function vtrAmpsOf(F, env) {
  if (env && env.M === null) return { list: [1, 2, 3], showcase: true };
  if (F && Array.isArray(F.vtrAmp)) return { list: F.vtrAmp, showcase: false };
  const inMatch = typeof G !== 'undefined' && G && G.M && F && G.M.fighters && G.M.fighters[F.slot] === F;
  if (!inMatch) return { list: [1, 2, 3], showcase: true };
  return { list: [], showcase: false };
}

function vtrNextColor(F) {
  if (F && F.vtrUsed > 0 && F.st === 'attack') return F.vtrUsed;
  const seq = F && typeof F.vtrSeq === 'number' ? F.vtrSeq : 0;
  return (seq % 3) + 1;
}

function vtrFrame(S) {
  const f = Math.sign(S.face) || 1, fa = Math.max(0.38, Math.abs(S.face));
  let ux = S.neck[0] - S.hip[0], uy = S.neck[1] - S.hip[1];
  const d = Math.hypot(ux, uy) || 1;
  ux /= d; uy /= d;
  return { f, fa, ux, uy, nx: -uy * f, ny: ux * f, T: d };
}

function vtrBeltAnchor(S, fr) {
  const s = S.R.s;
  return [S.hip[0] + fr.nx * 7 * s * fr.fa + fr.ux * 3 * s, S.hip[1] + fr.ny * 7 * s * fr.fa + fr.uy * 3 * s];
}

function vtrShoulderCenter(S, fr) {
  const s = S.R.s;
  return [S.neck[0] - fr.nx * 6 * s, S.neck[1] - 10 * s];
}

function vtrClothSane(cl) {
  const lim = Math.min(420, (cl.len + cl.w) * 3 + 180);
  for (let i = 0; i < cl.x.length; i++) {
    const x = cl.x[i], y = cl.y[i];
    if (!Number.isFinite(x) || !Number.isFinite(y) || Math.abs(x - cl.ax) > lim || Math.abs(y - cl.ay) > lim) return false;
  }
  return true;
}

function vtrFanCloth(view, ex, fr) {
  if (ex.fan < 0.04) return;
  for (const cl of view.cloths || []) {
    if (!cl.ready || cl.cols < 2) continue;
    const lift = cl.cfg.vtr === 'amber' ? 1.5 : cl.cfg.vtr === 'cobalt' ? 0.4 : -0.8;
    for (let r = 1; r < cl.rows; r++) {
      const kr = r / (cl.rows - 1);
      for (let c = 0; c < cl.cols; c++) {
        const i = cl.idx(c, r);
        // Abre as três tiras para trás das costas em leque escalonado, sem torcer colunas e sem injetar velocidade
        const dx = (-fr.nx * 1.8 + fr.ux * lift) * ex.fan * kr;
        const dy = (-fr.ny * 1.8 + fr.uy * lift) * ex.fan * kr;
        cl.x[i] += dx; cl.y[i] += dy;
        cl.px[i] += dx; cl.py[i] += dy;
      }
    }
  }
}

function vtrAttach(view) {
  const ex = {
    F: null, S: null, t: 0, heat: 0, fan: 0, pulse: 0, jolt: 0, fullW: 0, clothResets: 0,
    cord: new PhysRope(VTR_CORD_N, VTR_CORD_LEN, { grav: 1550, damp: 0.92, floor: -2 }),
    amps: new OrbitSwarm(VTR_AMP_N, { radius: 56, flat: 0.36, speed: 1.55, hz: 2.8, zeta: 0.58 }),
    trails: [[], [], []],
  };
  ex.step = (F, T, S, live) => {
    ex.F = F; ex.S = S;
    const s = S.R.s, fr = vtrFrame(S);
    const { list } = vtrAmpsOf(F, null);
    if (live) {
      ex.t++;
      ex.pulse *= 0.9;
      ex.jolt *= 0.88;
      ex.fullW += ((list.length >= 3 ? 1 : 0) - ex.fullW) * 0.12;
    }
    ex.heat += (clamp(S.P[PX.glow], 0, 1) - ex.heat) * 0.22;
    ex.fan += (clamp(S.P[PX.aux], 0, 1) - ex.fan) * 0.28;

    // Cordão de pêndulo de cristal no cinto
    const belt = vtrBeltAnchor(S, fr);
    ex.cord.step(belt, null, live);

    // As 3 Ampolas de Vidro Soprado em órbita
    const shC = vtrShoulderCenter(S, fr), O = vtrFoeOf(view, F), mv = F && F.st === 'attack' ? F.mv : null;
    let cx = shC[0], cy = shC[1] - 8 * s;
    let radius = (52 + list.length * 4 + ex.heat * 8) * s;
    let speed = 1.45 + list.length * 0.22 + ex.heat * 0.9;
    ex.amps.flat = 0.36;
    if (mv === 'SB') {
      radius = 112 * s;
      speed = 5.4;
      ex.amps.flat = 0.65;
    } else if (mv && VTR_RING_MVS.has(mv) && O) {
      cx = O.x; cy = O.y - 108;
      radius = 96 * s;
      speed = 4.8;
      ex.amps.flat = 0.52;
    } else if (F && (F.st === 'cine' || F.anim === 'victory')) {
      radius = 82 * s;
      speed = 2.8;
    }
    ex.amps.radius = radius;
    ex.amps.speed = speed;
    ex.amps.step(cx, cy, ex.t / 60, live);

    if (live) {
      for (let i = 0; i < VTR_AMP_N; i++) {
        const q = ex.amps.items[i], tr = ex.trails[i];
        tr.push([q.x, q.y]);
        if (tr.length > 8) tr.shift();
      }
      vtrFanCloth(view, ex, fr);
    }

    // Sanidade de cada malha da capa-vitral
    for (const cl of view.cloths || []) {
      if (cl.ready && !vtrClothSane(cl)) {
        cl.ready = false;
        ex.clothResets++;
      }
    }
    void T;
  };
  ex.hit = (e, dmg) => {
    const m = 240 + Math.min(dmg, 140) * 5.5, d = (e && e.dir) || 1;
    const p = ex.S ? ex.S.hip : [0, -80];
    ex.cord.kick(p[0], p[1], d * m * 0.8, -m * 0.5, 200);
    ex.amps.kick(ex.S ? ex.S.neck[0] : 0, ex.S ? ex.S.neck[1] : -130, m * 0.55);
    for (const cl of view.cloths || []) if (cl.ready) clothGust(cl, d * m * 0.85, -m * 0.35);
    ex.jolt = Math.min(1.4, ex.jolt + 0.38 + dmg / 95);
  };
  ex.recoil = () => { ex.pulse = 1; };
  ex.land = (v) => {
    const p = ex.S ? ex.S.hip : [0, -80];
    ex.cord.kick(p[0], p[1], 0, v * 0.3, 180);
    ex.amps.kick(p[0], p[1] - 50, v * 0.09);
  };
  return ex;
}
