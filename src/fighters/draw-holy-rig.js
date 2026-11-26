// The Cosmos Upgrade — BlackHoly, o Santo do Vazio: aparelho físico (só apresentação).
// A AURÉOLA DE BRASA (OrbitSwarm de 14 grãos) gira inclinada atrás e na frente da cabeça; a velocidade vem da Massa
// (vazio, os grãos se arrastam; cheio, viram um anel contínuo) e o golpe que ele leva espalha os grãos, que voltam
// devagar. A ESTOLA (PhysRope de 8) pende dos dois lados do pescoço e cai em U sobre o peito, puxada para o núcleo. As
// pontas do MANTO (as últimas fileiras de cada pano) também caem para dentro do peito: tudo nele volta para o centro.
'use strict';

const BH_HALO_N = 14;
const BH_INK = '#07060a', BH_BODY = '#0d0b12', BH_RIM = '#ffe9c4', BH_EMBER = '#ff8a2a', BH_GOLD = '#ffd27a';
const BH_VIOLET = '#6c4bd8', BH_DEEP = '#2a1a5c';
const BH_EMBER_RGB = '255,138,42', BH_GOLD_RGB = '255,210,122', BH_RIM_RGB = '255,233,196', BH_VIOLET_RGB = '108,75,216';

// referencial do tronco: u (do quadril ao pescoço), n (para a frente), f = lado, fa = achatamento no giro
function bhFrame(S) {
  const f = Math.sign(S.face) || 1, fa = Math.abs(S.face);
  let ux = S.neck[0] - S.hip[0], uy = S.neck[1] - S.hip[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  return { f, fa, ux, uy, nx: -uy * f, ny: ux * f };
}
const bhAt = (S, Fr, a, b) => [S.hip[0] + Fr.ux * a + Fr.nx * b, S.hip[1] + Fr.uy * a + Fr.ny * b];
// o núcleo: no peito, um pouco à frente da linha do tronco
const bhCoreAt = (S, Fr) => bhAt(S, Fr, S.R.torso * 0.66, S.R.tw * 0.18 * Math.max(0.5, Fr.fa));
// o centro da auréola: atrás e acima da cabeça, na direção do pescoço para a cabeça
function bhHaloAt(S) {
  const f = Math.sign(S.face) || 1;
  let ux = S.head[0] - S.neck[0], uy = S.head[1] - S.neck[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  return [S.head[0] + ux * S.R.hr * 0.5 - f * S.R.hr * 0.25, S.head[1] + uy * S.R.hr * 0.5];
}

// Massa mostrada: a simulação manda; fora da luta (seleção, vitrine) ele aparece com a do começo do round
function bhShownMass(F) { return F && F.bhMass !== undefined ? F.bhMass : 30; }

function bhAttach(view) {
  const ex = {
    F: null, S: null, t: 0, heat: 0, pulse: 0, spin: 0, mass: 30, tilt: -0.32, scatter: 0, core: [0, 0], haloC: [0, 0],
    halo: new OrbitSwarm(BH_HALO_N, { radius: 40, flat: 0.3, speed: 1.2, hz: 2.6, zeta: 0.5 }),
    stole: new PhysRope(8, 112, { grav: 1800, damp: 0.93 }),
  };
  ex.halo.items.forEach((q, i) => { q.size = 2.4 + ((i * 5) % 4) * 0.7; q.hot = (i * 7) % 3; });
  ex.step = (F, T, S, live) => {
    ex.F = F; ex.S = S;
    const Fr = bhFrame(S), s = S.R.s;
    if (live) ex.t++;
    const tm = ex.t / 60, m = bhShownMass(F);
    ex.mass += (m - ex.mass) * (live ? 0.08 : 0);
    ex.heat += (clamp(S.P[PX.glow], 0, 1) - ex.heat) * 0.2;
    if (live) { ex.pulse *= 0.9; ex.scatter *= 0.94; }
    // a auréola gira mais rápido com a Massa e abre com o golpe dele
    const k = clamp(ex.mass / 100, 0, 1);
    ex.halo.speed = 0.7 + k * 2.6 + ex.heat * 1.2;
    ex.halo.radius = (S.R.hr * 1.7 + k * 8 + ex.heat * 6) * (1 + ex.pulse * 0.25);
    if (live) ex.spin += (0.02 + k * 0.05) * (1 + ex.heat);
    ex.haloC = bhHaloAt(S);
    ex.halo.step(ex.haloC[0], ex.haloC[1], tm, live);
    // a inclinação acompanha a cabeça
    ex.tilt = -0.32 * Fr.f + (S.head[0] - S.neck[0]) * 0.004;
    ex.core = bhCoreAt(S, Fr);
    // estola: presa nos dois lados do pescoço, cai em U; o meio é puxado para o núcleo
    const nl = bhAt(S, Fr, S.R.torso * 0.95, -S.R.tw * 0.55), nr = bhAt(S, Fr, S.R.torso * 0.95, S.R.tw * 0.6);
    ex.stole.step(nl, nr, live);
    if (live) {
      const P = ex.stole.pts, n = P.length;
      for (let i = 1; i < n - 1; i++) {
        const w = Math.sin(i / (n - 1) * Math.PI) * 0.05;
        P[i][0] += (ex.core[0] - P[i][0]) * w; P[i][1] += (ex.core[1] + 10 * s - P[i][1]) * w * 0.5;
      }
      // as pontas do manto: as duas últimas fileiras caem para dentro do peito
      for (const cl of view.cloths || []) {
        if (!cl.ready) continue;
        for (let r = cl.rows - 2; r < cl.rows; r++) {
          const w = (r === cl.rows - 1 ? 0.022 : 0.012) * (0.6 + k * 0.8);
          for (let c = 0; c < cl.cols; c++) {
            const i = cl.idx(c, r);
            cl.x[i] += (ex.core[0] - cl.x[i]) * w;
            cl.y[i] += (ex.core[1] - cl.y[i]) * w * 0.4;
          }
        }
      }
    }
  };
  // apanhou: os grãos espalham, a estola chicoteia e o núcleo pisca
  ex.hit = (e, dmg) => {
    const m = 220 + Math.min(dmg, 140) * 5, d = e.dir || 1;
    ex.halo.kick(e.px !== undefined ? e.px : ex.haloC[0], e.py !== undefined ? e.py : ex.haloC[1], m * 0.6);
    ex.stole.kick(e.px || ex.core[0], e.py || ex.core[1], d * m, -m * 0.4, 180);
    ex.scatter = Math.min(1, ex.scatter + dmg / 80);
  };
  ex.recoil = () => { ex.pulse = 1; };
  ex.land = (v) => { ex.stole.kick(ex.core[0], ex.core[1] - 30, 0, v * 0.35, 160); ex.halo.kick(ex.haloC[0], ex.haloC[1] - 40, v * 0.08); };
  return ex;
}
