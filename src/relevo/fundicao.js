// Relevo da Fundição a Vapor: o trem de engrenagens da máquina a vapor no alto do galpão, em profundidade, girando
// engatado (o golpe forte dá um tranco que acelera tudo e solta vapor do cilindro); a ponte rolante que passeia lá atrás
// com um feixe de vigas pendurado no gancho, que balança e range; correntes com gancho em três profundidades entre a
// luta e a parede; fagulhas do forno subindo e a luz do ferro derretido vinda de baixo.
'use strict';

(() => {
  const IRON = [96, 88, 92], IRON_DK = [66, 60, 68], RUST = [120, 70, 50];
  const GEAR_Z = -1100;
  // trem de engrenagens: dois pares (engrenagem de 24 dentes + pinhão de 12, modelos do Blender em
  // tools/relevo/pecas/mar.py com o mesmo passo de dente). Na mesma escala os dois engatam: raio primitivo 118 × 59,
  // o pinhão gira o dobro e para o outro lado. big = centro e raio primitivo da grande; ang = para onde fica o pinhão
  const GEAR_PITCH = 118, PINION_PITCH = 59, GEAR_DEPTH = 0.7;   // GEAR_DEPTH: achata a espessura (a vista é frontal)
  const PAIRS = [
    { x: -1000, y: 800, r: 300, ang: Math.atan2(-193, 413) },
    { x: 1050, y: 820, r: 276, ang: Math.atan2(-172, -370) },
  ];
  // centros e fases: a grande tem um dente apontado para o pinhão e o pinhão, um vão apontado para a grande
  const GEARS = [];
  for (const P of PAIRS) {
    const s = P.r / GEAR_PITCH, d = (GEAR_PITCH + PINION_PITCH) * s;
    GEARS.push({ model: 'engrenagem', x: P.x, y: P.y, s, ratio: 1, off: P.ang - Math.PI / 24 });
    GEARS.push({ model: 'pinhao', x: P.x + Math.cos(P.ang) * d, y: P.y + Math.sin(P.ang) * d, s, ratio: -GEAR_PITCH / PINION_PITCH, off: P.ang + Math.PI });
  }

  const CRANE = { z: -820, y: 1020, x0: -1100, x1: 1100, period: 26, cable: 290 };
  const CHAINS = [{ x: -430, z: -380, low: 340 }, { x: 250, z: -620, low: 400 }, { x: 640, z: -460, low: 360 }];
  const PUFFS = 30;
  const BASE_SPIN = 0.16;         // rad/s da engrenagem grande

  Relevo.define('fundicao', {
    fog: [62, 46, 46], fogNear: 0, fogFar: 3600,
    light: { amb: [160, 140, 150], ambI: 1.5, sun: [176, 196, 255], sunI: 1.2, dir: [0.35, 0.8, 0.45] },
    hitLight: [255, 170, 90],
    air: [
      { kind: 'ember', n: 90, color: [255, 150, 60], size: 4, fall: -60, sway: 36, wind: 20, front: 0.12, zMin: -1600, zMax: 500 },
    ],

    build(R) {
      const T = R.T;
      const st = { gears: [], chains: [], puffs: [], pi: 0, spin: 0, jolt: 0, ang: 0, chuff: 0, craneT: 0 };

      // trem de engrenagens (modelos do Blender): o sentido alterna entre vizinhas e a velocidade é inversa ao raio
      GEARS.forEach((G, i) => {
        const pivot = R.group({ at: [G.x, G.y, GEAR_Z + (i % 2) * 40] });
        R.model(G.model, { parent: pivot, scale: [G.s, G.s, G.s * GEAR_DEPTH], ink: 2.2, inkColor: 0x0a0808 });
        st.gears.push({ pivot, ratio: G.ratio, off: G.off });
      });
      // eixo e mancal da engrenagem grande, preso à parede
      for (const G of [GEARS[0], GEARS[2]]) R.solid(new T.BoxGeometry(60, G.y, 50), IRON_DK, { at: [G.x, G.y / 2, GEAR_Z - 80], ink: 2.4, inkColor: 0x0a0808 });
      // cilindro da máquina que solta vapor no ritmo da engrenagem
      st.cyl = { x: GEARS[0].x - 60, y: GEARS[0].y - 380, z: GEAR_Z + 70 };
      // (modelo cilindroVapor: tampas aparafusadas, válvula com volante, manômetro e o cano de escape por onde o vapor sai)
      R.model('cilindroVapor', { at: [st.cyl.x, st.cyl.y, st.cyl.z], ink: 2.2, inkColor: 0x0a0808 });
      st.vent = { x: st.cyl.x + 118, y: st.cyl.y + 144, z: st.cyl.z - 10 };

      // ponte rolante: viga treliçada no alto, carro que anda e o moitão com o feixe de vigas no gancho
      const beamY = CRANE.y;
      R.solid(new T.BoxGeometry(CRANE.x1 - CRANE.x0 + 1600, 46, 40), IRON_DK, { at: [0, beamY, CRANE.z], ink: 2.2, inkColor: 0x0a0808 });
      R.solid(new T.BoxGeometry(CRANE.x1 - CRANE.x0 + 1600, 12, 60), IRON, { at: [0, beamY - 28, CRANE.z], ink: false });
      const trolley = R.group({ at: [0, beamY - 34, CRANE.z] });
      R.solid(new T.BoxGeometry(120, 40, 90), [150, 110, 40], { parent: trolley, at: [0, -20, 0], ink: 2 });
      for (const sx of [-40, 40]) R.solid(new T.CylinderGeometry(14, 14, 100, 10), IRON_DK, { parent: trolley, at: [sx, 2, 0], rot: [Math.PI / 2, 0, 0], ink: 1.4 });
      const hang = R.group({ parent: trolley, at: [0, -40, 0] });
      const cable = CRANE.cable;
      for (const sx of [-10, 10]) R.solid(new T.CylinderGeometry(2, 2, cable, 4), [40, 36, 38], { parent: hang, at: [sx, -cable / 2, 0], ink: false });
      // moitão com polia e gancho (modelo ganchoGuindaste: topo em y = 0, pendura para baixo)
      R.model('ganchoGuindaste', { parent: hang, at: [0, -cable, 0], scale: 1.2, ink: 2, inkColor: 0x0a0808 });
      // eslinga (do fundo do gancho às pontas da carga) e feixe de vigas (três perfis I)
      for (const sx of [-1, 1]) R.solid(new T.CylinderGeometry(1.6, 1.6, 125, 4), [40, 36, 38], { parent: hang, at: [sx * 60, -cable - 168, 0], rot: [0, 0, sx * 1.28], ink: false });
      const load = [];
      for (let i = 0; i < 3; i++) load.push({ at: [0, -cable - 196 - (i % 2) * 22, (i - 1) * 22], scale: 1 });
      R.many(new T.BoxGeometry(320, 20, 18), RUST, load, { parent: hang, ink: 2 });
      st.trolley = trolley;
      st.hang = R.swing(hang, { mass: 8, damp: 0.6, stiff: 2.2, axis: 'z', onKick: k => { if (k > 0.5) R.sfx('chainRattle', Math.min(0.6, 0.2 + k * 0.2), trolley.position.x); } });
      st.hang.wy = beamY - cable - 200;

      // correntes com gancho em profundidade (elos de toro alternados num só desenho cada)
      const linkGeo = new T.TorusGeometry(9, 2.6, 4, 10);
      for (const C of CHAINS) {
        const top = 1500, pivot = R.group({ at: [C.x, top, C.z] }), len = top - C.low, links = [];
        const n = Math.floor(len / 15);
        for (let i = 0; i < n; i++) links.push({ at: [0, -i * 15 - 9, 0], rot: [0, i % 2 ? Math.PI / 2 : 0, Math.PI / 2], scale: 1 });
        R.many(linkGeo, IRON, links, { parent: pivot, ink: 1.2, inkColor: 0x0a0808 });
        R.model('ganchoGuindaste', { parent: pivot, at: [0, -len + 4, 0], scale: 0.75, ink: 1.8, inkColor: 0x0a0808 });
        st.chains.push(R.swing(pivot, { mass: 7, damp: 0.8, stiff: 2.2, axis: 'z', wind: 0.02, onKick: k => {
          if (st.rattleT > 0) return;
          st.rattleT = 0.3;
          R.sfx('chainRattle', Math.min(0.7, 0.15 + k * 0.25), C.x);
        } }));
        st.chains[st.chains.length - 1].wy = C.low + 40;
      }

      // vapor do cilindro (bolotas que sobem e se abrem)
      const list = [];
      for (let i = 0; i < PUFFS; i++) list.push({ at: [0, -900, 0], scale: 0.01 });
      const pm = R.many(new T.IcosahedronGeometry(1, 1), [200, 196, 204], list, { ink: false, mat: R.flat([188, 180, 186], { opacity: 0.3 }) });
      st.puffMesh = pm.userData.mesh; st.puffMesh.frustumCulled = false;
      for (let i = 0; i < PUFFS; i++) st.puffs.push({ x: 0, y: 0, z: 0, vx: 0, vy: 0, s: 0, life: 0, max: 1 });

      // o ferro derretido acende o fundo por baixo (luz quente que respira)
      st.melt = R.light([255, 130, 50], 30000, 1500, { at: [-60, 140, -260] });
      st.dummy = new T.Object3D();
      st.rattleT = 0;
      return st;
    },

    reset(R, st) {
      st.jolt = 0; st.spin = 0; st.ang = 0; st.chuff = 0;
      for (const p of st.puffs) p.life = 0;
    },

    step(R, st, dt, t) {
      st.rattleT = Math.max(0, st.rattleT - dt);
      // tranco do golpe: acelera e volta devagar ao ritmo da máquina
      st.jolt *= Math.exp(-dt * 1.2);
      const w = BASE_SPIN * (1 + st.jolt * 4);
      st.ang += w * dt;
      for (const g of st.gears) g.pivot.rotation.z = g.off + st.ang * g.ratio;
      // a cada meia volta da engrenagem pequena o cilindro bufa
      st.chuff += w * dt;
      if (st.chuff > Math.PI / 3) { st.chuff = 0; puff(st, st.vent.x, st.vent.y, st.vent.z, 3, 0.8); }
      // a ponte rolante vai e volta devagar, com parada nas pontas
      const u = 0.5 - 0.5 * Math.cos(t * TAU / CRANE.period);
      const x = CRANE.x0 + (CRANE.x1 - CRANE.x0) * (u < 0.5 ? 2 * u * u : 1 - 2 * (1 - u) * (1 - u));
      const vx = x - st.trolley.position.x;
      st.trolley.position.x = x;
      st.hang.wx = x;
      st.hang.w -= vx * 0.002;   // a carga fica para trás quando o carro arranca
      st.melt.intensity = 30000 * (0.85 + 0.1 * Math.sin(t * 3.1) + 0.05 * Math.sin(t * 11.7) + st.jolt * 0.4);
      puffsStep(st, dt, t);
    },

    onEvent(R, st, e) {
      const big = e.ko ? 3 : (e.big || 0);
      if ((e.type === 'hit' && big >= 2) || e.type === 'guardBreak') {
        st.jolt = Math.min(2, st.jolt + 0.5 + big * 0.2);
        puff(st, st.vent.x, st.vent.y, st.vent.z, 8 + big * 2, 2);
        R.sfx('metalClank', 0.35 + big * 0.1, GEARS[0].x);
        R.sfx('steamHiss', 0.4, st.cyl.x);
      } else if (e.type === 'wallBounce') {
        st.jolt = Math.min(2, st.jolt + 0.6);
        R.sfx('metalClank', 0.5, e.side * 900);
      } else if (e.type === 'superFlash' || e.type === 'cineFinal') {
        st.jolt = 2;
        puff(st, st.vent.x, st.vent.y, st.vent.z, 14, 2.6);
        R.sfx('steamHiss', 0.6, st.cyl.x);
      }
    },
  });

  function puff(st, x, y, z, n, power) {
    for (let i = 0; i < n; i++) {
      const p = st.puffs[st.pi];
      st.pi = (st.pi + 1) % st.puffs.length;
      p.x = x + Math.random() * 20; p.y = y + (Math.random() - 0.5) * 20; p.z = z + 20;
      p.vx = (60 + Math.random() * 80) * power; p.vy = (30 + Math.random() * 60) * power;
      p.max = 1.6 + Math.random() * 1.2; p.life = p.max; p.s = 16 + Math.random() * 10 * power;
    }
  }

  function puffsStep(st, dt, t) {
    const d = st.dummy, m = st.puffMesh;
    st.puffs.forEach((p, i) => {
      if (p.life > 0) {
        p.life -= dt;
        p.vx *= Math.exp(-1.4 * dt); p.vy = p.vy * Math.exp(-0.8 * dt) + 30 * dt;
        p.x += p.vx * dt; p.y += p.vy * dt;
      }
      const u = 1 - Math.max(0, p.life) / p.max, on = p.life > 0;
      const s = on ? p.s * (1 + u * 2.4) * Math.min(1, (1 - u) * 2.5) : 0.001;
      d.position.set(p.x, on ? p.y : -900, p.z);
      d.rotation.set(0, 0, u * 2 + i);
      d.scale.set(s, s * 0.85, s);
      d.updateMatrix();
      m.setMatrixAt(i, d.matrix);
    });
    m.instanceMatrix.needsUpdate = true;
  }
})();
