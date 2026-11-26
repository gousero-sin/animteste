// The Ember Crucible — Kane, o Fundidor de Sinos: aparelho físico (apresentação pura).
//  - GRANDE SINO RACHADO + JUGO: pêndulo físico real com massa alta suspenso sobre os ombros (atrasa nas arrancadas,
//    passa do ponto nos pousos e vibra em alta frequência conforme F.knbVib).
//  - DUAS CORDAS TRANÇADAS DE FUNDIÇÃO (PhysRope): pendem do jugo com borlas vermelhas/douradas e chicoteiam na Laçada.
//  - ARGOLA DA TRAVE-BADALO: pequeno pêndulo de ferro articulado perto do cabeçote da trave.
//  - HARMÔNICOS (OrbitSwarm): 4 nós de ressonância dourada/verdigris orbitando o sino em Ressonância e Sino Dobrado.
'use strict';

const KNB_INK = '#141210';
const KNB_PATINA = '#3ca88e', KNB_PATINA_HI = '#7eead0', KNB_PATINA_LO = '#1f6152';
const KNB_BRONZE = '#b87a3d', KNB_BRONZE_HI = '#e6ae6e', KNB_BRONZE_LO = '#4f3319', KNB_BRONZE_DEEP = '#2e1c0d';
const KNB_CRACK = '#ff8c38', KNB_CRACK_HI = '#fff3c2', KNB_WAVE = '#ffe082';
const KNB_PATINA_RGB = '60,168,142', KNB_BRONZE_RGB = '184,122,61', KNB_WAVE_RGB = '255,224,130', KNB_CRACK_RGB = '255,140,56';

const KNB_ROPE_A_N = 8, KNB_ROPE_A_LEN = 74;
const KNB_ROPE_B_N = 7, KNB_ROPE_B_LEN = 60;
const KNB_MOTE_N = 4;

function knbFrame(S) {
  const f = Math.sign(S.face) || 1, fa = Math.max(0.34, Math.abs(S.face));
  let ux = S.neck[0] - S.hip[0], uy = S.neck[1] - S.hip[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  return { f, fa, ux, uy, nx: -uy * f, ny: ux * f, T: d };
}

function knbBodyAt(S, fr, along, side) {
  return [S.hip[0] + fr.ux * along + fr.nx * side, S.hip[1] + fr.uy * along + fr.ny * side];
}

// Ponto do jugo nos ombros e gancho onde pende o Grande Sino nas costas
function knbYokePts(S, fr, ex) {
  const s = S.R.s, ka = fr.fa, aux = ex ? ex.auxK : 0;
  const ox = ex ? ex.bx : 0, oy = ex ? ex.by : 0;
  const shMid = knbBodyAt(S, fr, fr.T * 0.94, -4 * s * ka);
  const center = [shMid[0] + ox, shMid[1] + oy];
  // Com aux > 0 (Tocar o Bronze / Mão no Bronze / Queda do Sino), o jugo roda trazendo o sino mais perto do eixo
  const backDist = lerp(33, 14, aux) * s * ka;
  const fwdDist = lerp(18, 22, aux) * s * ka;
  const backEnd = [center[0] - fr.nx * backDist + fr.ux * 4 * s, center[1] - fr.ny * backDist + fr.uy * 4 * s];
  const fwdEnd = [center[0] + fr.nx * fwdDist + fr.ux * 2 * s, center[1] + fr.ny * fwdDist + fr.uy * 2 * s];
  const hook = [center[0] - fr.nx * lerp(28, 12, aux) * s * ka + fr.ux * 2 * s, center[1] - fr.ny * lerp(28, 12, aux) * s * ka + fr.uy * 2 * s];
  return { center, backEnd, fwdEnd, hook };
}

function knbSpearAxis(S) {
  if (!S.tip || !S.butt) return null;
  const bx = S.butt[0], by = S.butt[1], dx = S.tip[0] - bx, dy = S.tip[1] - by;
  const L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
  return { bx, by, tx: S.tip[0], ty: S.tip[1], ux, uy, nx, ny, L, s: S.R.s, P: (t, o = 0) => [bx + ux * t + nx * o, by + uy * t + ny * o] };
}

function knbClothSane(cl) {
  const lim = Math.min(420, (cl.len + cl.w) * 2.6 + 180);
  for (let i = 0; i < cl.x.length; i++) {
    const x = cl.x[i], y = cl.y[i];
    if (!Number.isFinite(x) || !Number.isFinite(y) || Math.abs(x - cl.ax) > lim || Math.abs(y - cl.ay) > lim) return false;
  }
  return true;
}

function knbAttach(view) {
  const ex = {
    F: null, S: null, t: 0,
    vib: 0, vibK: 0, resK: 0, dblK: 0, muteK: 0, heat: 0, auxK: 0, pulse: 0, jolt: 0,
    bx: 0, by: 0, bvx: 0, bvy: 0,
    bellAng: 0, bellV: 0,
    ringAng: 0, ringV: 0,
    prevSh: null, prevVel: null, prevRing: null,
    ropeA: new PhysRope(KNB_ROPE_A_N, KNB_ROPE_A_LEN, { grav: 1380, damp: 0.92, floor: -3 }),
    ropeB: new PhysRope(KNB_ROPE_B_N, KNB_ROPE_B_LEN, { grav: 1440, damp: 0.92, floor: -3 }),
    motes: new OrbitSwarm(KNB_MOTE_N, { radius: 50, flat: 0.46, speed: 1.35, hz: 2.3, zeta: 0.55 }),
    clothResets: 0,
  };

  ex.step = (F, T, S, live) => {
    ex.F = F; ex.S = S;
    const s = S.R.s, fr = knbFrame(S);
    const rawVib = F && Number.isFinite(F.knbVib) ? clamp(F.knbVib, 0, 100) : 0;
    const rawMute = F && F.knbMuteT > 0 ? 1 : 0;
    if (live) {
      ex.t++;
      ex.pulse *= 0.88;
      ex.jolt *= 0.88;
      ex.vib += (rawVib - ex.vib) * 0.22;
      ex.vibK = clamp(ex.vib / 100, 0, 1);
      ex.resK += ((rawVib >= 30 ? 1 : 0) - ex.resK) * 0.16;
      ex.dblK += ((rawVib >= 65 ? 1 : 0) - ex.dblK) * 0.16;
      ex.muteK += (rawMute - ex.muteK) * 0.24;
    }
    ex.heat += (clamp(S.P[PX.glow], 0, 1) - ex.heat) * 0.22;
    ex.auxK += (clamp(S.P[PX.aux], 0, 1) - ex.auxK) * 0.25;

    // Pêndulo do jugo e do Grande Sino nas costas
    const sh = [S.neck[0], S.neck[1]];
    if (live) {
      if (ex.prevSh && Math.hypot(sh[0] - ex.prevSh[0], sh[1] - ex.prevSh[1]) < 160) {
        const vx = (sh[0] - ex.prevSh[0]) * 60, vy = (sh[1] - ex.prevSh[1]) * 60;
        const ax = ex.prevVel ? vx - ex.prevVel[0] : 0, ay = ex.prevVel ? vy - ex.prevVel[1] : 0;
        ex.prevVel = [vx, vy];
        ex.bvx += (-ex.bx * 170 - ex.bvx * 15 - ax * 0.75) * DT;
        ex.bvy += (-ex.by * 190 - ex.bvy * 16 - ay * 0.85) * DT;
        ex.bx = clamp(ex.bx + ex.bvx * DT, -18 * s, 18 * s);
        ex.by = clamp(ex.by + ex.bvy * DT, -18 * s, 20 * s);
        // Pêndulo pesado do sino: inclina para trás quando Kane avança e passa do ponto quando para
        const restAng = -fr.f * 0.08 + (Math.atan2(fr.uy, fr.ux) + Math.PI / 2) * 0.35;
        ex.bellV += (-(ex.bellAng - restAng) * 42 - ex.bellV * 5.8 - ax * 0.011) * DT;
        ex.bellAng = clamp(ex.bellAng + ex.bellV * DT, -0.62, 0.62);
      } else {
        ex.prevVel = [0, 0]; ex.bx = 0; ex.by = 0; ex.bvx = 0; ex.bvy = 0;
        ex.bellAng = -fr.f * 0.08; ex.bellV = 0;
        ex.ropeA.ready = false; ex.ropeB.ready = false;
      }
      ex.prevSh = sh;
    }

    // As duas cordas trançadas do jugo/sino
    const Y = knbYokePts(S, fr, ex);
    ex.ropeA.step(Y.backEnd, null, live);
    ex.ropeB.step(Y.fwdEnd, null, live);
    if (live) {
      // Na Laçada de Corda (HB), a corda dianteira chicoteia para a frente
      if (F && F.st === 'attack' && F.mv === 'HB' && F.mf >= 12 && F.mf <= 20) {
        ex.ropeB.kick(Y.fwdEnd[0], Y.fwdEnd[1], fr.f * 920, -120, 260);
      } else if (ex.vibK > 0.25) {
        const hum = Math.sin(ex.t * 0.9) * 28 * ex.vibK;
        ex.ropeA.kick(Y.backEnd[0], Y.backEnd[1], -fr.f * 14 + hum, 0, 180);
      }
    }

    // Pêndulo da argola de ferro na trave-badalo
    const A = knbSpearAxis(S);
    if (A && live) {
      const rp = A.P(A.L - 22 * s);
      if (ex.prevRing && Math.hypot(rp[0] - ex.prevRing[0], rp[1] - ex.prevRing[1]) < 180) {
        const rvx = (rp[0] - ex.prevRing[0]) * 60;
        ex.ringV += (-ex.ringAng * 68 - ex.ringV * 7.2 - rvx * 0.018) * DT;
        ex.ringAng = clamp(ex.ringAng + ex.ringV * DT, -1.1, 1.1);
      } else {
        ex.ringAng = 0; ex.ringV = 0;
      }
      ex.prevRing = rp;
    } else if (!A) {
      ex.prevRing = null;
    }

    // Harmônicos em órbita ao redor do sino nas costas
    const bellCenter = [Y.hook[0] + Math.sin(ex.bellAng) * 34 * s, Y.hook[1] + Math.cos(ex.bellAng) * 34 * s];
    ex.bellCenter = bellCenter;
    ex.motes.radius = (42 + ex.dblK * 14) * s;
    ex.motes.speed = 1.3 + ex.vibK * 1.6;
    ex.motes.step(bellCenter[0], bellCenter[1], ex.t / 60, live);

    // Rede de segurança dos panos (saiote e avental)
    for (const cl of view.cloths || []) {
      if (cl.ready && !knbClothSane(cl)) {
        cl.ready = false;
        ex.clothResets++;
      }
    }
    void T;
  };

  ex.hit = (e, dmg) => {
    const d = e.dir || 1, m = 220 + Math.min(dmg, 140) * 5;
    ex.bellV += d * (1.8 + dmg * 0.035);
    ex.bvy -= 60 + dmg * 0.8;
    ex.pulse = 1;
    ex.jolt = Math.min(1.4, ex.jolt + 0.45 + dmg / 85);
    if (ex.S) {
      const Y = knbYokePts(ex.S, knbFrame(ex.S), ex);
      ex.ropeA.kick(Y.backEnd[0], Y.backEnd[1], d * m, -m * 0.45, 220);
      ex.ropeB.kick(Y.fwdEnd[0], Y.fwdEnd[1], d * m * 0.8, -m * 0.4, 220);
    }
    for (const cl of view.cloths || []) if (cl.ready) clothGust(cl, d * m * 0.75, -m * 0.3);
  };

  ex.recoil = (e) => {
    const d = (e && e.dir) || 1;
    ex.bellV -= d * 1.4;
    ex.ringV -= d * 3.2;
    ex.pulse = Math.max(ex.pulse, 0.85);
  };

  ex.land = (v) => {
    ex.bvy += Math.min(260, v * 0.24);
    ex.bellV += (ex.S ? (Math.sign(ex.S.face) || 1) : 1) * Math.min(2.2, v * 0.0018);
    if (ex.S) {
      const Y = knbYokePts(ex.S, knbFrame(ex.S), ex);
      ex.ropeA.kick(Y.backEnd[0], Y.backEnd[1], 0, -v * 0.25, 200);
      ex.ropeB.kick(Y.fwdEnd[0], Y.fwdEnd[1], 0, -v * 0.22, 200);
    }
  };

  return ex;
}
