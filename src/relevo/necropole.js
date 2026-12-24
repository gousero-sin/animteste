// Relevo da Necrópole Dourada: uma avenida de chacais de basalto deitados em pedestais de arenito, que some na direção
// da esfinge pintada; dois braseiros de bronze na entrada da avenida, com fogo que treme no vento e se levanta com o
// golpe; um obelisco tombado meio enterrado na areia; areia que escorre das juntas dos pedestais quando a luta bate
// perto, e poeira dourada em profundidade. Tudo só apresentação: nada aqui é lido pela simulação.
'use strict';

(() => {
  const GOLD = [226, 180, 96];
  const BRONZE = [120, 84, 52], FIRE_OUT = [255, 132, 40], FIRE_IN = [255, 226, 140];
  const ROWS_Z = [-760, -1220, -1680, -2140, -2600];
  const ROW_X = 720;
  const TORCH_X = 700, TORCH_Z = -990, TORCH_H = 300, TORCH_LIGHT = 9000;
  const GRAINS = 110;            // grãos de areia no ar ao mesmo tempo
  const POUR_NEAR = 620;         // alcance (em x) do baque que faz um pedestal verter areia

  // chama de desenho animado: gota de fogo laranja, miolo claro e três línguas que sobem, encolhem e renascem
  function dropGeo(T) {
    const pts = [];
    for (let i = 0; i <= 10; i++) {
      const u = i / 10, y = u * 1.7;
      pts.push(new T.Vector2(Math.max(0.001, Math.sin(Math.min(1, u * 2.6) * Math.PI / 2) * Math.pow(1 - u, 1.4) * 1.25), y));
    }
    return new T.LatheGeometry(pts, 8);
  }
  function fire(R, parent, at, size) {
    const T = R.T, g = R.group({ parent, at }), drop = dropGeo(T);
    const outer = R.solid(drop, FIRE_OUT, { parent: g, scale: 20 * size, mat: R.flat(FIRE_OUT), ink: 1.6, inkColor: 0x8a2a10 });
    const inner = R.solid(drop, FIRE_IN, { parent: g, at: [0, 1, 6 * size], scale: 11 * size, mat: R.flat(FIRE_IN), ink: false });
    const tongues = [];
    for (let i = 0; i < 3; i++) tongues.push({ m: R.solid(drop, FIRE_OUT, { parent: g, scale: 7 * size, mat: R.flat([255, 170, 60]), ink: false }), ph: i / 3 });
    const halo = R.glow([255, 150, 60], 220 * size, { parent: g, at: [0, 22 * size, 0], opacity: 0.45 });
    return { g, outer, inner, tongues, halo, flare: 0, size, ph: Math.random() * 10 };
  }

  function fireStep(f, t, wind, dt) {
    const n = Math.sin(t * 17 + f.ph) * 0.5 + Math.sin(t * 29.3 + f.ph * 2) * 0.3 + Math.sin(t * 7.1 + f.ph) * 0.2;
    const k = 1 + f.flare * 0.8, s = f.size;
    f.outer.scale.set(20 * s * (1 - n * 0.06), 20 * s * (1 + n * 0.16) * k, 20 * s * (1 - n * 0.06));
    f.inner.scale.set(11 * s, 11 * s * (1 + n * 0.22) * (1 + f.flare * 0.4), 11 * s);
    f.g.rotation.z = -wind * (0.25 + 0.06 * n) * (1 + f.flare * 0.3);
    for (const q of f.tongues) {
      q.ph = (q.ph + dt * (1.6 + f.flare)) % 1;
      const u = q.ph, sc = 7 * s * Math.sin(u * Math.PI) * (1 + f.flare * 0.5);
      q.m.position.set(Math.sin(u * 9 + f.ph) * 6 * s, (14 + u * 34 * k) * s, 2);
      q.m.scale.setScalar(Math.max(0.01, sc));
    }
    f.halo.material.opacity = 0.38 + n * 0.08 + f.flare * 0.35;
    return n;
  }

  Relevo.define('necropole', {
    fog: [246, 196, 142], fogNear: 0, fogFar: 3500,
    light: { amb: [255, 220, 196], ambI: 1.5, sun: [255, 224, 180], sunI: 1.6, dir: [-0.35, 0.7, 0.8] },
    hitLight: [220, 150, 80],
    air: [
      { kind: 'mote', n: 170, color: [255, 214, 140], size: 4, fall: 5, sway: 22, wind: 90, front: 0.14, zMin: -2400, zMax: 600, opacity: 0.55 },
    ],

    build(R) {
      const T = R.T, rnd = R.rng(83);
      const st = { torches: [], pedestals: [], grains: [], gi: 0, trickle: 0, wind: 0.35 };

      // avenida dos chacais: duas fileiras viradas para o meio, sumindo na direção da esfinge
      // chacal modelado no Blender (tools/relevo/pecas/mar.py, chacalSentado): olha para +x; JK = escala no cenário
      const JK = 1.3, list = [];
      for (const side of [-1, 1]) {
        ROWS_Z.forEach((z, i) => {
          const x = side * (ROW_X + i * 30) + (rnd() - 0.5) * 30;
          const s = JK * (1 + (rnd() - 0.5) * 0.08);
          list.push({ at: [x, 0, z], rot: [0, side < 0 ? 0 : Math.PI, 0], scale: s });
          st.pedestals.push({ x, z, top: 34 * s });
        });
      }
      R.models('chacalSentado', list, { ink: 2.4, inkColor: 0x2a1a14 });
      // olhos de ouro dos chacais: apagados, acendem com o golpe forte, o supremo e o nocaute
      st.eyeMat = new T.MeshBasicMaterial({ color: 0x000000, blending: T.AdditiveBlending, transparent: true, depthWrite: false });
      st.eyeGlow = 0;
      R.many(new T.BoxGeometry(5, 4, 23), [255, 255, 255], list.map(it => {
        const s = it.scale, flip = it.rot[1] ? -1 : 1;
        return { at: [it.at[0] + flip * 60 * s, 133 * s, it.at[2]], rot: it.rot, scale: s };
      }), { mat: st.eyeMat, ink: false });

      // obelisco tombado em diagonal, meio enterrado: o pedaço de cima (piramidião de ouro e hieróglifos) com a quebra
      // lascada no pé; o toco ficou de pé no pedestal mais atrás. Modelos do Blender (tools/relevo/pecas/mar.py),
      // feitos de pé: o tombado deita com rot z = -π/2 (o topo aponta para +x) dentro do grupo da diagonal
      const OB = 1.45, OB_LEN = 384;
      const fallen = R.group({ at: [-900, -14, -760], rot: [0.06, -0.62, 0.03] });
      R.model('obeliscoTombado', { parent: fallen, at: [-OB_LEN * OB / 2, 0, 0], rot: [0, 0, -Math.PI / 2], scale: OB, ink: 2.4, inkColor: 0x3a2416 });
      R.model('obeliscoToco', { at: [-470, 0, -1500], rot: [0, 0.35, 0], scale: 1.25, ink: 2.4, inkColor: 0x3a2416 });
      // areia acumulada contra o obelisco
      R.many(new T.SphereGeometry(1, 10, 5, 0, TAU, 0, Math.PI / 2), [238, 200, 146],
        [{ at: [-1000, -4, -640], scale: [170, 30, 70] }, { at: [-760, -4, -900], scale: [140, 26, 80] }, { at: [-470, -4, -1480], scale: [90, 18, 70] }],
        { ink: false });

      // dunas baixas e pedras soltas pelo caminho (dão chão à avenida)
      const rocks = [];
      for (let i = 0; i < 22; i++) {
        const z = -200 - rnd() * 2400, x = (rnd() * 2 - 1) * (500 + -z * 0.7);
        if (Math.abs(x) < 260 && z > -900) continue;
        rocks.push({ at: [x, 3, z], rot: [rnd(), rnd() * TAU, rnd()], scale: [12 + rnd() * 20, 8 + rnd() * 12, 12 + rnd() * 20] });
      }
      R.many(new T.DodecahedronGeometry(1, 0), [200, 150, 100], rocks, { ink: 1.6, inkColor: 0x4a2c1a });
      const dunes = [];
      for (let i = 0; i < 9; i++) dunes.push({ at: [(rnd() * 2 - 1) * 1800, -6, -900 - rnd() * 2000], scale: [260 + rnd() * 340, 30 + rnd() * 40, 120 + rnd() * 120] });
      R.many(new T.SphereGeometry(1, 14, 6, 0, TAU, 0, Math.PI / 2), [240, 190, 126], dunes, { ink: false });

      // braseiros de bronze na entrada da avenida: tripé, haste e bacia com fogo
      for (const side of [-1, 1]) {
        const g = R.group({ at: [side * TORCH_X, 0, TORCH_Z] });
        for (let i = 0; i < 3; i++) {
          const a = i * TAU / 3 + 0.4;
          R.solid(new T.CylinderGeometry(2.5, 3.5, 62, 4), BRONZE, { parent: g, at: [Math.cos(a) * 18, 28, Math.sin(a) * 18], rot: [Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5], ink: 1.4 });
        }
        R.solid(new T.CylinderGeometry(5, 7, TORCH_H - 40, 6), BRONZE, { parent: g, at: [0, (TORCH_H - 40) / 2 + 20, 0], ink: 1.6 });
        R.solid(new T.SphereGeometry(10, 8, 6), GOLD, { parent: g, at: [0, TORCH_H * 0.55, 0], ink: 1.4 });
        R.solid(new T.CylinderGeometry(40, 16, 26, 10, 1, true), BRONZE, { parent: g, at: [0, TORCH_H, 0], emissive: [70, 30, 10], ink: 1.8 });
        R.solid(new T.CylinderGeometry(36, 36, 4, 10), [255, 170, 80], { parent: g, at: [0, TORCH_H + 10, 0], mat: R.flat([255, 168, 70]), ink: false });
        const f = fire(R, g, [0, TORCH_H + 10, 0], 1.15);
        const lamp = R.light([255, 150, 70], TORCH_LIGHT, 900, { at: [side * TORCH_X, TORCH_H + 50, TORCH_Z] });
        st.torches.push(Object.assign(f, { x: side * TORCH_X, lamp }));
      }

      // grãos de areia que escorrem dos pedestais (um só desenho, sem contorno)
      const grainList = [];
      for (let i = 0; i < GRAINS; i++) grainList.push({ at: [0, -500, 0], scale: 0.01 });
      const gm = R.many(new T.TetrahedronGeometry(1, 0), [238, 196, 130], grainList, { ink: false, mat: R.flat([240, 198, 132]) });
      st.grainMesh = gm.userData.mesh;
      st.grainMesh.frustumCulled = false;
      for (let i = 0; i < GRAINS; i++) st.grains.push({ x: 0, y: -500, z: 0, vx: 0, vy: 0, life: 0, s: 2 + Math.random() * 2.5 });
      st.dummy = new T.Object3D();
      return st;
    },

    reset(R, st) {
      st.eyeGlow = 0;
      for (const g of st.grains) g.life = 0;
      for (const f of st.torches) f.flare = 0;
      st.trickle = 0;
    },

    step(R, st, dt, t) {
      // vento em rajadas (o mesmo lado do vento da areia pintada)
      st.wind = 0.35 + 0.2 * Math.sin(t * 0.7) + 0.1 * Math.sin(t * 2.3);
      for (const f of st.torches) {
        f.flare = Math.max(0, f.flare - dt * 1.6);
        const n = fireStep(f, t, st.wind, dt);
        f.lamp.intensity = TORCH_LIGHT * (1 + n * 0.15 + f.flare * 1.4);
      }
      // um fio de areia que nunca para, no pedestal mais perto da câmera de cada lado
      st.trickle += dt;
      if (st.trickle > 0.09) {
        st.trickle = 0;
        const p = st.pedestals[(Math.random() < 0.5 ? 0 : 5)];
        emitGrain(st, p, 1, 0.5);
      }
      grainsStep(st, dt);
      st.eyeGlow = Math.max(0, st.eyeGlow - dt * 0.7);
      const eg = Math.min(1, st.eyeGlow) * (0.85 + 0.15 * Math.sin(t * 9));
      st.eyeMat.color.setRGB(1 * eg, 0.72 * eg, 0.25 * eg);
    },

    onEvent(R, st, e) {
      const big = e.ko ? 3 : (e.big || 0);
      if (e.type === 'hit' && big >= 1 && e.px !== undefined) {
        for (const f of st.torches) if (Math.abs(f.x - e.px) < 700) f.flare = Math.min(1.4, f.flare + 0.35 * big);
        if (big >= 2) { pour(R, st, e.px, 10 + big * 6); st.eyeGlow = Math.max(st.eyeGlow, big >= 3 ? 1.6 : 0.8); }
      } else if (e.type === 'wallBounce') {
        const x = e.side * (typeof WALL_FACE !== 'undefined' ? WALL_FACE : 900);
        pour(R, st, x, 26);
        R.sfx('stoneGrind', 0.35, x);
      } else if (e.type === 'groundBounce' || e.type === 'hardKnockdown') {
        pour(R, st, e.x || 0, 12);
      } else if (e.type === 'superFlash' || e.type === 'cineFinal') {
        for (const f of st.torches) f.flare = 1.6;
        st.eyeGlow = 2;
      }
    },
  });

  // pedestais perto do baque vertem areia pelas juntas
  function pour(R, st, x, n) {
    let hit = 0;
    for (const p of st.pedestals) {
      if (Math.abs(p.x - x) > POUR_NEAR || p.z < -1800) continue;
      emitGrain(st, p, n, 1);
      hit++;
    }
    if (hit) R.sfx('debrisClick', 0.25, x);
  }

  function emitGrain(st, p, n, k) {
    for (let i = 0; i < n; i++) {
      const g = st.grains[st.gi];
      st.gi = (st.gi + 1) % st.grains.length;
      const side = p.x < 0 ? 1 : -1;
      g.x = p.x + side * (60 + Math.random() * 50) * (Math.random() < 0.5 ? 1 : -1);
      g.y = p.top + Math.random() * 6;
      g.z = p.z + 40 + Math.random() * 10;
      g.vx = (Math.random() - 0.5) * 30 * k; g.vy = Math.random() * 40 * k;
      g.life = 1.2 + Math.random() * 0.8;
    }
  }

  function grainsStep(st, dt) {
    const d = st.dummy, m = st.grainMesh;
    st.grains.forEach((g, i) => {
      if (g.life > 0) {
        g.life -= dt;
        g.vy -= 520 * dt;
        g.vx += st.wind * 80 * dt;
        g.x += g.vx * dt; g.y += g.vy * dt;
        if (g.y < 0) { g.y = 0; g.life = Math.min(g.life, 0.15); g.vy = 0; g.vx *= 0.3; }
      }
      const on = g.life > 0;
      d.position.set(g.x, on ? g.y : -800, g.z);
      d.rotation.set(g.x * 0.1, g.y * 0.1, 0);
      d.scale.setScalar(on ? g.s : 0.001);
      d.updateMatrix();
      m.setMatrixAt(i, d.matrix);
    });
    m.instanceMatrix.needsUpdate = true;
  }
})();
