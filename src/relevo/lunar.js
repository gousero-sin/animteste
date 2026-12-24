// Relevo do Mar da Serenidade: o campo de rochas em profundidade de verdade (iluminados pelo sol
// baixo da esquerda, com o lado da direita no escuro como na pintura), uma sonda antiga abandonada à direita, além do módulo, com a
// antena parabólica ainda varrendo o céu e o farol piscando, e a poeira de regolito em 3D: cada golpe forte, quique ou
// parede levanta um leque de grãos que se espalha em profundidade (alguns passam perto da câmera) e cai em 1/6 da
// gravidade, sem ar para frear. O mastro da sonda balança quase sem amortecimento, como tudo na Lua.
'use strict';

const RLU_G = 3400 / 6;                 // gravidade da Lua na escala da luta (a mesma da poeira 2D)
const RLU_BACK_N = 150, RLU_FRONT_N = 36;
const RLU_REGOLITH = [200, 198, 192], RLU_ROCK_LIT = [214, 212, 206], RLU_DUST = [236, 234, 226];
const RLU_INK = [84, 84, 92];
const RLU_FOIL = [214, 168, 66];

function rluHash(a, b, c, s) {
  let n = (Math.imul(a, 73856093) ^ Math.imul(b, 19349663) ^ Math.imul(c, 83492791) ^ Math.imul(s, 2654435761)) >>> 0;
  n = Math.imul(n ^ (n >>> 13), 1274126177) >>> 0;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

// pedra facetada com a base achatada (enterrada no regolito)
function rluRough(geo, amt, seed) {
  const g = geo.index ? geo.toNonIndexed() : geo, p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const kx = Math.round(x * 100), ky = Math.round(y * 100), kz = Math.round(z * 100);
    const k = 1 + (rluHash(kx, ky, kz, seed) - 0.5) * amt;
    p.setXYZ(i, x * k, Math.max(-0.35, y * k * 0.78), z * k);
  }
  g.computeVertexNormals();
  return g;
}

// reserva de grãos (InstancedMesh): os mortos ficam com escala zero
function rluPool(R, n, layer) {
  const list = [];
  for (let i = 0; i < n; i++) list.push({ at: [0, -9999, 0], scale: 0.001 });
  const g = R.many(new R.T.OctahedronGeometry(1, 0), RLU_DUST, list, { ink: false, layer, mat: R.toon(RLU_DUST) });
  g.userData.mesh.frustumCulled = false;
  const P = [];
  for (let i = 0; i < n; i++) P.push({ live: false, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, s: 1, r: 0 });
  return { g, P, next: 0 };
}

Relevo.define('lunar', {
  fog: [190, 189, 184], fogNear: 1400, fogFar: 7000,
  light: { amb: [150, 154, 172], ambI: 0.75, sun: [255, 252, 244], sunI: 2.6, dir: [-0.85, 0.42, 0.62] },
  hitLight: [255, 250, 236],

  build(R) {
    const T = R.T, rnd = R.rng(7351);
    const st = { back: rluPool(R, RLU_BACK_N, 'back'), front: rluPool(R, RLU_FRONT_N, 'front'), d: new T.Object3D(), probe: null, rnd };

    // campo de rochas: nada grande perto do plano da luta no meio; as próximas ficam nas laterais
    const rocks = [];
    for (let i = 0; i < 34; i++) {
      const z = -320 - Math.pow(rnd(), 0.7) * 3600;
      let x = (rnd() * 2 - 1) * (900 + -z * 0.9);
      if (z > -1000 && Math.abs(x) < 560) x = Math.sign(x || 1) * (560 + rnd() * 320);
      const s = (z > -1000 ? 7 + rnd() * 13 : 10 + rnd() * (z < -2200 ? 46 : 28)) * (rnd() < 0.08 ? 1.7 : 1);
      rocks.push({ at: [x, s * 0.18, z], rot: [0, rnd() * TAU, (rnd() - 0.5) * 0.3], scale: [s * (0.9 + rnd() * 0.6), s * 0.8, s * (0.9 + rnd() * 0.4)], color: rnd() < 0.5 ? RLU_REGOLITH : RLU_ROCK_LIT });
    }
    R.many(rluRough(new T.IcosahedronGeometry(1, 1), 0.45, 4), RLU_REGOLITH, rocks, { ink: 1.8, inkColor: RLU_INK });

    // pedras grandes nas laterais, perto: dão a medida da profundidade sem ficar atrás da luta
    const side = [[-640, -420, 30], [700, -520, 38], [-1020, -720, 44], [1120, -800, 34], [-560, -980, 22]].map(([x, z, s]) => (
      { at: [x, s * 0.12, z], rot: [0, rnd() * TAU, (rnd() - 0.5) * 0.2], scale: [s * 1.5, s * 0.75, s * 1.2] }));
    R.many(rluRough(new T.DodecahedronGeometry(1, 1), 0.4, 8), RLU_ROCK_LIT, side, { ink: 2.2, inkColor: RLU_INK });

    // sonda abandonada: tripé, corpo de folha dourada, painel solar, mastro com a parabólica e o farol
    const probe = R.group({ at: [1220, 0, -1150], rot: [0, -0.7, 0] });
    for (let i = 0; i < 3; i++) {
      const a = i * TAU / 3;
      const leg = R.group({ parent: probe, at: [Math.cos(a) * 30, 64, Math.sin(a) * 30], rot: [Math.sin(a) * 0.55, 0, -Math.cos(a) * 0.55] });
      R.solid(new T.CylinderGeometry(2.6, 2.6, 80, 5), [150, 150, 156], { parent: leg, at: [0, -38, 0], ink: 1.6, inkColor: RLU_INK });
      R.solid(new T.CylinderGeometry(9, 11, 4, 8), [150, 150, 156], { parent: probe, at: [Math.cos(a) * 64, 2, Math.sin(a) * 64], ink: 1.6, inkColor: RLU_INK });
    }
    R.solid(new T.BoxGeometry(62, 34, 62), RLU_FOIL, { parent: probe, at: [0, 82, 0], rot: [0, 0.3, 0], emissive: [40, 26, 0], ink: 2.2, inkColor: RLU_INK });
    R.solid(new T.CylinderGeometry(26, 30, 12, 8), [206, 206, 210], { parent: probe, at: [0, 105, 0], ink: 2, inkColor: RLU_INK });
    const panel = R.group({ parent: probe, at: [34, 96, 0], rot: [0, 0, -0.35] });
    R.solid(new T.BoxGeometry(70, 3, 46), [52, 70, 120], { parent: panel, at: [46, 0, 0], ink: 1.8, inkColor: RLU_INK });
    R.solid(new T.CylinderGeometry(1.5, 1.5, 34, 4), [150, 150, 156], { parent: panel, at: [8, 0, 0], rot: [0, 0, Math.PI / 2], ink: false });
    const mast = R.group({ parent: probe, at: [-8, 110, 0] });
    R.solid(new T.CylinderGeometry(2.4, 3, 92, 5), [170, 170, 176], { parent: mast, at: [0, 46, 0], ink: 1.6, inkColor: RLU_INK });
    const dish = R.group({ parent: mast, at: [0, 92, 0] });
    R.solid(new T.SphereGeometry(30, 14, 5, 0, TAU, 0, 0.75), [234, 234, 230], { parent: dish, at: [0, -6, 14], rot: [-1.15, 0, 0], ink: 2, inkColor: RLU_INK, emissive: [20, 20, 20] });
    R.solid(new T.CylinderGeometry(1.2, 1.2, 26, 4), [150, 150, 156], { parent: dish, at: [0, 4, 26], rot: [-1.15, 0, 0], ink: false });
    const beacon = R.glow([255, 70, 60], 34, { parent: mast, at: [0, 96, 0], opacity: 0.9 });
    const sw = R.swing(mast, { mass: 0.9, damp: 0.35, stiff: 5.5, axis: 'z', onKick: k => R.sfx('metalClank', Math.min(0.55, 0.12 + k * 0.2), 1220) });
    st.probe = { g: probe, dish, beacon, sw };
    return st;
  },

  reset(R, st) {
    for (const pool of [st.back, st.front]) {
      for (const p of pool.P) p.live = false;
      pool.next = 0;
    }
  },

  step(R, st, dt, t) {
    // parabólica varre o céu devagar; o farol pisca duas vezes a cada 2,4 s
    const P = st.probe;
    P.dish.rotation.y = Math.sin(t * 0.22) * 1.2;
    const b = t % 2.4;
    P.beacon.material.opacity = (b < 0.12 || (b > 0.3 && b < 0.42)) ? 0.95 : 0.08;
    // grãos balísticos: só gravidade, sem arrasto (não há ar)
    const d = st.d;
    for (const pool of [st.back, st.front]) {
      const mesh = pool.g.userData.mesh;
      pool.P.forEach((p, i) => {
        if (!p.live) return;
        p.vy -= RLU_G * dt;
        p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
        p.r += dt * 3;
        if (p.y < 0) { p.live = false; d.scale.setScalar(0.001); d.position.set(0, -9999, 0); }
        else { d.position.set(p.x, p.y, p.z); d.rotation.set(p.r, p.r * 0.7, 0); d.scale.setScalar(p.s); }
        d.updateMatrix();
        mesh.setMatrixAt(i, d.matrix);
      });
      mesh.instanceMatrix.needsUpdate = true;
    }
  },

  onEvent(R, st, e) {
    // leque de regolito: todos os grãos de um leque saem para cima com velocidades parecidas e pousam juntos devagar
    const kick = (x, y, n, speed, spread) => {
      const rnd = st.rnd;
      for (let i = 0; i < n; i++) {
        const front = rnd() < 0.18;
        const pool = front ? st.front : st.back;
        const p = pool.P[pool.next];
        pool.next = (pool.next + 1) % pool.P.length;
        const a = (rnd() - 0.5) * spread;
        p.live = true;
        p.x = x + (rnd() - 0.5) * 40; p.y = Math.max(2, y); p.z = front ? 30 + rnd() * 60 : -20 - rnd() * 120;
        p.vx = Math.sin(a) * speed * (0.6 + rnd() * 0.5);
        p.vy = Math.cos(a) * speed * (0.75 + rnd() * 0.3);
        p.vz = front ? 60 + rnd() * 160 : -(40 + rnd() * 260);
        p.s = 2 + rnd() * 4.5; p.r = rnd() * TAU;
      }
    };
    switch (e.type) {
      case 'hit': {
        if (e.px === undefined) break;
        const big = e.ko ? 3 : (e.big || 0);
        if (big < 1) break;
        kick(e.px, 4, 10 + big * 8, 320 + big * 60, 1.6);
        if (big >= 2) R.sfx('debrisClick', 0.25 + big * 0.08, e.px);
        break;
      }
      case 'groundBounce': case 'hardKnockdown': case 'koLand': kick(e.x || 0, 4, 26, 380, 1.9); R.sfx('debrisClick', 0.35, e.x || 0); break;
      case 'wallBounce': {
        const x = e.side * 880;
        kick(x, Math.max(10, -(e.y || 0)), 22, 300, 2.2);
        if (e.side > 0) { st.probe.sw.w += 1.6; R.sfx('metalClank', 0.4, 1220); }
        break;
      }
      case 'land': if (e.x !== undefined) kick(e.x, 4, 5, 200, 2.4); break;
      case 'superFlash': case 'cineFinal': kick(e.px !== undefined ? e.px : (e.x || 0), 4, 40, 460, 2.4); st.probe.sw.w += 1; break;
      default: break;
    }
  },
});
