// Relevo do Disco de Acreção: um cinturão de asteroides e destroços em órbita de verdade em volta da laje, num anel
// inclinado (a metade de perto passa alta, por cima da luta; a de longe cruza o disco claro, pequena e tingida de
// laranja), com um fio de poeira acesa correndo na mesma órbita e um pedaço de estação partida girando no meio das
// pedras. As velocidades seguem Kepler (quem está mais perto do centro corre mais). O golpe forte empurra a órbita: as
// pedras perto do impacto abrem para fora e voltam numa mola, e o anel inteiro acelera um pouco. No nocaute, no
// supremo e no final cinematográfico o buraco "engole" como no 2D: o cinturão acelera e encolhe por dois segundos.
'use strict';

const RAC_CENTER = [0, 130, -1850];     // centro do cinturão (y para cima, z para o fundo)
const RAC_R = 1800, RAC_BELT = 330;     // raio médio e meia largura do cinturão
const RAC_TILT = 0.15;                  // inclinação: a metade de perto sobe
const RAC_PERIOD = 70;                  // segundos para uma volta no raio médio
const RAC_SWALLOW_SECS = 2, RAC_SWALLOW_SPEED = 5, RAC_SWALLOW_PULL = 0.12;
const RAC_KICK_DECAY = 1.1;             // a aceleração do golpe some em ~1 s
const RAC_SPRING_HZ = 0.55, RAC_SPRING_ZETA = 0.3;
const RAC_ROCK = [150, 128, 136], RAC_ROCK_DARK = [118, 98, 110], RAC_ROCK_WARM = [196, 150, 128];
const RAC_INK = [34, 18, 26];

function racHash(a, b, c, s) {
  let n = (Math.imul(a, 73856093) ^ Math.imul(b, 19349663) ^ Math.imul(c, 83492791) ^ Math.imul(s, 2654435761)) >>> 0;
  n = Math.imul(n ^ (n >>> 13), 1274126177) >>> 0;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

// pedra facetada (vértices repetidos andam juntos: a casca de tinta não abre)
function racRough(geo, amt, seed) {
  const g = geo.index ? geo.toNonIndexed() : geo, p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const kx = Math.round(x * 100), ky = Math.round(y * 100), kz = Math.round(z * 100);
    const k = 1 + (racHash(kx, ky, kz, seed) - 0.5) * amt;
    p.setXYZ(i, x * k, y * k * (0.8 + racHash(ky, kz, kx, seed) * 0.3), z * k);
  }
  g.computeVertexNormals();
  return g;
}

// posição no anel inclinado: ângulo th, raio r, altura h fora do plano
function racOrbit(th, r, h, out) {
  const c = Math.cos(RAC_TILT), s = Math.sin(RAC_TILT), lx = Math.cos(th) * r, lz = Math.sin(th) * r;
  out[0] = RAC_CENTER[0] + lx;
  out[1] = RAC_CENTER[1] + h * c + lz * s;
  out[2] = RAC_CENTER[2] + lz * c - h * s;
  return out;
}

Relevo.define('acrecao', {
  fog: [214, 138, 104], fogNear: 900, fogFar: 5200,
  light: { amb: [112, 84, 120], ambI: 1.05, sun: [255, 196, 140], sunI: 2.3, dir: [0.35, -0.3, 0.7] },
  hitLight: [255, 196, 150],

  build(R) {
    const T = R.T, rnd = R.rng(6113);
    const st = { sets: [], dust: null, wreck: null, clock: 0, boost: 0, swallow: 0, clickT: 0, tmp: [0, 0, 0], d: new T.Object3D() };

    // três formas de pedra, cada uma num desenho só (InstancedMesh com casca de tinta)
    const shapes = [
      racRough(new T.DodecahedronGeometry(1, 0), 0.55, 3),
      racRough(new T.IcosahedronGeometry(1, 0), 0.6, 5),
      racRough(new T.OctahedronGeometry(1, 1), 0.5, 9),
    ];
    const colors = [RAC_ROCK, RAC_ROCK_DARK, RAC_ROCK_WARM];
    const counts = [34, 30, 20];
    shapes.forEach((geo, k) => {
      const rocks = [], list = [];
      for (let i = 0; i < counts[k]; i++) {
        // raios em faixas: o miolo do cinturão é mais cheio
        const u = (rnd() + rnd() + rnd()) / 3 - 0.5;
        const big = rnd() < 0.08;
        const rock = {
          th: rnd() * TAU, r: RAC_R + u * 2 * RAC_BELT, h: (rnd() - 0.5) * 110,
          s: big ? 46 + rnd() * 30 : 8 + Math.pow(rnd(), 2.2) * 34,
          rx: rnd() * TAU, ry: rnd() * TAU, wx: (rnd() - 0.5) * 1.2, wy: (rnd() - 0.5) * 1.2,
          dr: 0, vr: 0, dh: 0, vh: 0,
        };
        rock.w = TAU / (RAC_PERIOD * Math.pow(rock.r / RAC_R, 1.5));
        rocks.push(rock);
        list.push({ at: [0, -9999, 0], scale: 1 });
      }
      const g = R.many(geo, colors[k], list, { ink: 2.6, inkColor: RAC_INK });
      g.userData.mesh.frustumCulled = false;
      if (g.userData.hull) g.userData.hull.frustumCulled = false;
      st.sets.push({ g, rocks });
    });

    // poeira acesa na mesma órbita (aditiva, sem tinta): o "anel" que se vê de longe
    const dust = [], dl = [];
    for (let i = 0; i < 300; i++) {
      const u = (rnd() + rnd()) / 2 - 0.5;
      const p = { th: rnd() * TAU, r: RAC_R + u * 2.4 * RAC_BELT, h: (rnd() - 0.5) * 60, s: 3 + rnd() * 5 };
      p.w = 1.6 * TAU / (RAC_PERIOD * Math.pow(p.r / RAC_R, 1.5));
      dust.push(p); dl.push({ at: [0, -9999, 0] });
    }
    const dg = R.many(new T.OctahedronGeometry(1, 0), [255, 200, 150], dl, { ink: false, mat: R.flat([255, 214, 170], { add: true, opacity: 0.9 }) });
    dg.userData.mesh.frustumCulled = false;
    st.dust = { g: dg, P: dust };

    // pedaço de estação partida: arco de anel com janelas acesas e uma viga solta, girando devagar no cinturão
    const wreck = R.group({ at: [0, -9999, 0] });
    const arc = new T.TorusGeometry(120, 22, 6, 14, Math.PI * 0.7);
    R.solid(arc, [128, 118, 130], { parent: wreck, ink: 3, inkColor: RAC_INK });
    for (let i = 0; i < 6; i++) {
      const a = 0.12 + i * 0.36;
      R.solid(new T.BoxGeometry(10, 10, 6), [255, 210, 150], { parent: wreck, at: [Math.cos(a) * 120, Math.sin(a) * 120, 22], rot: [0, 0, a], mat: R.flat([255, 196, 128]), ink: false });
    }
    R.solid(new T.BoxGeometry(16, 150, 16), [104, 96, 110], { parent: wreck, at: [40, -40, 0], rot: [0.4, 0, 1.1], ink: 2.4, inkColor: RAC_INK });
    R.solid(new T.BoxGeometry(70, 6, 44), [70, 84, 120], { parent: wreck, at: [-60, 110, 10], rot: [0.3, 0.2, 0.5], ink: 2, inkColor: RAC_INK });
    st.wreck = { g: wreck, th: 1.75, r: RAC_R - 90, h: 40, spin: [0.11, 0.17, 0.07] };
    st.wreck.w = TAU / (RAC_PERIOD * Math.pow(st.wreck.r / RAC_R, 1.5));
    return st;
  },

  reset(R, st) {
    st.clock = 0; st.boost = 0; st.swallow = 0; st.clickT = 0;
    for (const S of st.sets) for (const k of S.rocks) { k.dr = 0; k.vr = 0; k.dh = 0; k.vh = 0; }
  },

  step(R, st, dt, t) {
    st.boost *= Math.exp(-RAC_KICK_DECAY * dt);
    st.clickT = Math.max(0, st.clickT - dt);
    // engolir: o relógio das órbitas corre mais e o raio encolhe, com subida e descida suaves
    let pull = 0, speed = 1 + st.boost;
    if (st.swallow > 0) {
      st.swallow = Math.max(0, st.swallow - dt);
      const u = 1 - st.swallow / RAC_SWALLOW_SECS, env = Math.sin(Math.PI * u);
      speed += RAC_SWALLOW_SPEED * env;
      pull = RAC_SWALLOW_PULL * env;
    }
    const sdt = dt * speed;
    const w = TAU * RAC_SPRING_HZ, kk = w * w, cc = 2 * RAC_SPRING_ZETA * w;
    const d = st.d, P = st.tmp;
    for (const S of st.sets) {
      const mesh = S.g.userData.mesh, hull = S.g.userData.hull;
      S.rocks.forEach((k, i) => {
        k.th += k.w * sdt;
        k.vr += (-kk * k.dr - cc * k.vr) * dt; k.dr += k.vr * dt;
        k.vh += (-kk * k.dh - cc * k.vh) * dt; k.dh += k.vh * dt;
        k.rx += k.wx * sdt; k.ry += k.wy * sdt;
        racOrbit(k.th, (k.r + k.dr) * (1 - pull), k.h + k.dh, P);
        d.position.set(P[0], P[1], P[2]);
        d.rotation.set(k.rx, k.ry, 0);
        d.scale.setScalar(k.s);
        d.updateMatrix();
        mesh.setMatrixAt(i, d.matrix);
        if (hull) hull.setMatrixAt(i, d.matrix);
      });
      mesh.instanceMatrix.needsUpdate = true;
      if (hull) hull.instanceMatrix.needsUpdate = true;
    }
    const dm = st.dust.g.userData.mesh;
    st.dust.P.forEach((p, i) => {
      p.th += p.w * sdt;
      racOrbit(p.th, p.r * (1 - pull), p.h, P);
      d.position.set(P[0], P[1], P[2]);
      // riscos alongados na direção da órbita quando o anel corre
      d.rotation.set(0, -p.th, 0);
      d.scale.set(p.s, p.s, p.s * (1 + (speed - 1) * 2.5));
      d.updateMatrix();
      dm.setMatrixAt(i, d.matrix);
    });
    dm.instanceMatrix.needsUpdate = true;
    const W = st.wreck;
    W.th += W.w * sdt;
    racOrbit(W.th, W.r * (1 - pull), W.h, P);
    W.g.position.set(P[0], P[1], P[2]);
    W.g.rotation.set(t * W.spin[0] * speed, t * W.spin[1], t * W.spin[2]);
  },

  onEvent(R, st, e) {
    // empurra as pedras do cinturão que estão perto do ponto (x, y) no plano da tela
    const shove = (x, y, power, radius) => {
      const P = st.tmp;
      let moved = 0;
      for (const S of st.sets) for (const k of S.rocks) {
        racOrbit(k.th, k.r, k.h, P);
        const dd = Math.hypot(P[0] - x, (P[1] - y) * 0.8) + Math.max(0, -P[2]) * 0.25;
        const f = Math.max(0, 1 - dd / radius);
        if (f <= 0) continue;
        k.vr += power * f * (0.8 + 1.2 / Math.max(0.6, k.s / 20));
        k.vh += power * f * 0.6 * Math.sign(P[1] - y || 1);
        moved += f;
      }
      st.boost = Math.min(1.6, st.boost + power / 1400);
      if (moved > 0.8 && st.clickT <= 0) { st.clickT = 0.12; R.sfx('debrisClick', Math.min(0.6, 0.15 + moved * 0.05), x); }
    };
    switch (e.type) {
      case 'hit': {
        if (e.px === undefined) break;
        const big = e.ko ? 3 : (e.big || 0);
        if (big < 1) break;
        shove(e.px, -e.py, 260 + big * 180, 1300 + big * 300);
        if (e.ko) { st.swallow = RAC_SWALLOW_SECS; R.sfx('stoneGrind', 0.5, e.px); }
        break;
      }
      case 'wallBounce': shove(e.side * 900, 200, 420, 1500); break;
      case 'groundBounce': case 'hardKnockdown': shove(e.x || 0, 60, 240, 1100); break;
      case 'guardBreak': shove(e.px || e.x || 0, 150, 380, 1500); break;
      case 'superFlash': st.boost = Math.min(1.6, st.boost + 0.8); R.sfx('stoneGrind', 0.35, e.x || 0); break;
      case 'cineFinal': case 'roundKO': st.swallow = RAC_SWALLOW_SECS; R.sfx('stoneGrind', 0.5, 0); break;
      case 'roundStart': st.swallow = 0; st.boost = 0; break;
      default: break;
    }
  },
});
