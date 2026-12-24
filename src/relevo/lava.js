// Relevo da Arena de Lava: um rio de lava de verdade corre atrás da arena, com crosta escura rachando e se partindo
// sobre o fogo; pedras de basalto boiam, afundam e voltam, bolhas incham e estouram; colunas de basalto hexagonais
// nas margens pegam a luz alaranjada de baixo; dois braseiros pendurados em correntes entram pelo alto, entre a luta
// e a câmera, e balançam, rangem e cospem brasa quando o golpe é forte.
'use strict';

(() => {
  const BASALT = [74, 50, 52], BASALT_LT = [104, 70, 64], IRON = [58, 48, 50], HOT = [255, 140, 56];
  const RIVER_Z0 = -330, RIVER_Z1 = -1050, RIVER_X = 3200;   // faixa do rio (atrás da arena) e meia largura
  const FLOW = 26;                                             // velocidade da correnteza (+x), unidades/s
  const BUBBLE_N = 14;

  // ---------- ajudantes locais ----------
  function merge(T, parts) {
    const pos = [], nrm = [], col = [];
    const m = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), s = new T.Vector3(), p = new T.Vector3();
    for (const [g0, o] of parts) {
      const g = g0.index ? g0.toNonIndexed() : g0.clone();
      e.set(...(o.rot || [0, 0, 0])); q.setFromEuler(e);
      if (Array.isArray(o.scale)) s.set(...o.scale); else s.setScalar(o.scale || 1);
      p.set(...(o.at || [0, 0, 0]));
      g.applyMatrix4(m.compose(p, q, s));
      const P = g.attributes.position, N = g.attributes.normal, c = o.color || [255, 255, 255];
      for (let i = 0; i < P.count; i++) {
        pos.push(P.getX(i), P.getY(i), P.getZ(i));
        nrm.push(N.getX(i), N.getY(i), N.getZ(i));
        col.push(c[0] / 255, c[1] / 255, c[2] / 255);
      }
    }
    const out = new T.BufferGeometry();
    out.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    out.setAttribute('normal', new T.Float32BufferAttribute(nrm, 3));
    out.setAttribute('color', new T.Float32BufferAttribute(col, 3));
    return out;
  }
  const vcMat = (R, o = {}) => new R.T.MeshToonMaterial({ vertexColors: true, gradientMap: R.toon(0xffffff).gradientMap, ...o });
  const tmp = {};
  function setInst(R, g, i, at, rot, scale) {
    const d = tmp.o || (tmp.o = new R.T.Object3D());
    d.position.set(at[0], at[1], at[2]);
    d.rotation.set(rot[0], rot[1], rot[2]);
    if (Array.isArray(scale)) d.scale.set(scale[0], scale[1], scale[2]); else d.scale.setScalar(scale);
    d.updateMatrix();
    g.userData.mesh.setMatrixAt(i, d.matrix);
    if (g.userData.hull) g.userData.hull.setMatrixAt(i, d.matrix);
  }
  function dirty(g) {
    g.userData.mesh.instanceMatrix.needsUpdate = true;
    if (g.userData.hull) g.userData.hull.instanceMatrix.needsUpdate = true;
  }
  function dynamic(g) {
    g.userData.mesh.frustumCulled = false;
    if (g.userData.hull) g.userData.hull.frustumCulled = false;
    return g;
  }

  // superfície da lava: crosta escura em placas que derivam com a correnteza, fogo nas fendas, veios claros que
  // pulsam; o golpe forte acende o rio inteiro por um instante (uHeat)
  function lavaMat(R) {
    const T = R.T;
    const u = { uTime: { value: 0 }, uHeat: { value: 0 } };
    const m = new T.ShaderMaterial({
      fog: true,
      uniforms: T.UniformsUtils.merge([T.UniformsLib.fog, u]),
      vertexShader: `
        varying vec2 vW;
        #include <common>
        #include <fog_pars_vertex>
        void main(){
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vW = wp.xz;
          vec4 mvPosition = viewMatrix * wp;
          gl_Position = projectionMatrix * mvPosition;
          #include <fog_vertex>
        }`,
      fragmentShader: `
        uniform float uTime; uniform float uHeat;
        varying vec2 vW;
        #include <common>
        #include <fog_pars_fragment>
        vec2 h2(vec2 p){ p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3))); return fract(sin(p) * 43758.5453); }
        // distância às bordas das células (Voronoi): placas de crosta com fendas entre elas
        vec2 cells(vec2 p){
          vec2 ip = floor(p), fp = fract(p); float d1 = 8.0, d2 = 8.0;
          for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
            vec2 g = vec2(float(i), float(j));
            vec2 o = h2(ip + g); o = 0.5 + 0.42 * sin(uTime * 0.35 + 6.2831 * o);
            float d = length(g + o - fp);
            if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d;
          }
          return vec2(d1, d2 - d1);
        }
        void main(){
          vec2 p = vec2((vW.x - uTime * ${FLOW.toFixed(1)}) * 0.0046, vW.y * 0.0105);
          vec2 c = cells(p);
          vec2 c2 = cells(p * 2.3 + 7.1);
          float crack = 1.0 - smoothstep(0.02, 0.1, c.y);
          float crack2 = 1.0 - smoothstep(0.015, 0.05, c2.y);
          float pulse = 0.5 + 0.5 * sin(uTime * 1.7 + vW.x * 0.004 + vW.y * 0.01);
          vec3 crust = mix(vec3(0.20, 0.10, 0.10), vec3(0.34, 0.16, 0.12), c.x);
          vec3 fire = mix(vec3(1.0, 0.42, 0.12), vec3(1.0, 0.78, 0.38), pulse * 0.6 + uHeat * 0.5);
          float open = clamp(crack + crack2 * 0.3 * (1.0 - c.x) + uHeat * 0.3 + smoothstep(0.55, 0.9, c.x) * 0.5, 0.0, 1.0);
          vec3 col = mix(crust, fire, open);
          col += vec3(1.0, 0.85, 0.55) * crack * crack * (0.25 + 0.35 * pulse);
          gl_FragColor = vec4(col, 1.0);
          #include <fog_fragment>
        }`,
    });
    m.userData.u = m.uniforms;
    return m;
  }

  // coluna de basalto: prisma hexagonal com o topo levemente inclinado
  const columnGeo = T => new T.CylinderGeometry(1, 1, 1, 6).translate(0, 0.5, 0);

  // braseiro pendurado: corrente de elos, aro, três hastes e a bacia de ferro (pivô no alto da corrente)
  function brazierGeo(T, len) {
    const parts = [];
    for (let y = 0; y < len; y += 15) {
      parts.push([new T.TorusGeometry(5, 1.6, 4, 8), { color: IRON, at: [0, -y - 7, 0], rot: [0, (y / 15) % 2 ? Math.PI / 2 : 0, 0] }]);
    }
    const b = -len;
    for (let k = 0; k < 3; k++) {
      const a = k * TAU / 3;
      parts.push([new T.CylinderGeometry(1.2, 1.2, 64, 4), { color: IRON, at: [Math.cos(a) * 18, b - 30, Math.sin(a) * 18], rot: [Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5] }]);
    }
    parts.push([new T.CylinderGeometry(38, 22, 26, 10, 1, true), { color: IRON, at: [0, b - 72, 0] }]);
    parts.push([new T.CylinderGeometry(22, 22, 4, 10), { color: IRON, at: [0, b - 85, 0] }]);
    parts.push([new T.TorusGeometry(38, 3, 4, 14), { color: [92, 70, 60], at: [0, b - 59, 0], rot: [Math.PI / 2, 0, 0] }]);
    return merge(T, parts);
  }

  Relevo.define('lava', {
    fog: [206, 128, 92], fogNear: 0, fogFar: 3400,
    light: { amb: [214, 150, 140], ambI: 1.15, sun: [255, 190, 150], sunI: 1.4, dir: [0.3, 0.7, 0.8] },
    hitLight: [255, 196, 130],
    air: [
      { kind: 'ember', n: 170, size: 4, fall: -60, sway: 46, front: 0, zMin: -2200, zMax: 420, color: [255, 150, 70] },
    ],

    build(R) {
      const T = R.T, rnd = R.rng(4211), st = { heat: 0 };

      // o rio: um plano só com o shader; a margem de cá e a de lá são pedras baixas de basalto
      st.lava = lavaMat(R);
      const river = new T.Mesh(new T.PlaneGeometry(RIVER_X * 2, RIVER_Z0 - RIVER_Z1, 1, 1), st.lava);
      river.rotation.x = -Math.PI / 2;
      river.position.set(0, 1, (RIVER_Z0 + RIVER_Z1) / 2);
      R.place(river, {});
      // brilho que sobe do rio (halos largos e baixos)
      const haze = R.glow(HOT, 1, { opacity: 0 }); haze.parent.remove(haze);
      const hmat = new T.MeshBasicMaterial({ map: haze.material.map, color: 0xff7a30, blending: T.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0.32 });
      hmat.fog = false;
      const hz = [];
      for (let x = -2800; x <= 2800; x += 520) hz.push({ at: [x + rnd() * 120, 40, RIVER_Z0 - 120], scale: [900, 170, 1] });
      R.many(new T.PlaneGeometry(1, 1), HOT, hz, { mat: hmat, ink: false });

      const banks = [];
      for (let x = -RIVER_X; x < RIVER_X; x += 80 + rnd() * 90) {
        banks.push({ at: [x, -3, RIVER_Z0 + 4 + rnd() * 14], rot: [0, rnd() * TAU, 0], scale: [16 + rnd() * 20, 7 + rnd() * 6, 14 + rnd() * 10] });
        if (rnd() < 0.7) banks.push({ at: [x + rnd() * 40, -4, RIVER_Z1 - 10 - rnd() * 30], rot: [0, rnd() * TAU, 0], scale: [40 + rnd() * 50, 16 + rnd() * 18, 30 + rnd() * 20] });
      }
      R.many(new T.DodecahedronGeometry(1, 0), BASALT_LT, banks, { ink: 1, inkColor: [52, 30, 30] });

      // pedras boiando: derivam com a correnteza, sobem e descem, às vezes afundam e voltam
      st.rocks = [];
      for (let i = 0; i < 16; i++) {
        st.rocks.push({ x: -2400 + i * 300 + rnd() * 160, z: RIVER_Z0 - 80 - rnd() * (RIVER_Z0 - RIVER_Z1 - 160), s: 18 + rnd() * 26, ph: rnd() * TAU, spin: (rnd() - 0.5) * 0.3, ry: rnd() * TAU, sink: 0, bob: 0, vb: 0 });
      }
      st.rockG = dynamic(R.many(new T.DodecahedronGeometry(1, 0), BASALT_LT, st.rocks.map(() => ({ scale: 0 })), { ink: 1.4, inkColor: [36, 20, 22] }));
      // brilho de lava na linha d'água de cada pedra
      st.rimG = dynamic(R.many(new T.TorusGeometry(1, 0.16, 4, 12), HOT, st.rocks.map(() => ({ scale: 0 })), { mat: R.flat([255, 170, 80]), ink: false }));

      // bolhas que incham e estouram
      st.bubbles = [];
      for (let i = 0; i < BUBBLE_N; i++) st.bubbles.push({ x: 0, z: 0, age: rnd() * 2, life: 1.5, s: 10 });
      st.bubG = dynamic(R.many(new T.SphereGeometry(1, 10, 6, 0, TAU, 0, Math.PI / 2), HOT, st.bubbles.map(() => ({ scale: 0 })), { mat: R.flat([255, 150, 64]), ink: false }));

      // colunas de basalto nas margens, em grupos, mais altas nas laterais (o meio fica livre atrás da luta)
      const cols = [];
      const cluster = (cx, cz, n, hMax) => {
        for (let i = 0; i < n; i++) {
          const r = 22 + rnd() * 14, a = rnd() * TAU, d = rnd() * 90;
          const x = cx + Math.cos(a) * d, z = cz + Math.sin(a) * d * 0.6;
          cols.push({ at: [x, -10, z], rot: [(rnd() - 0.5) * 0.08, rnd() * TAU, (rnd() - 0.5) * 0.08], scale: [r, hMax * (0.35 + rnd() * 0.65), r], color: rnd() < 0.5 ? BASALT : BASALT_LT });
        }
      };
      cluster(-1180, -250, 9, 300); cluster(1260, -280, 10, 340); cluster(-1350, -1350, 8, 420); cluster(1400, -1250, 9, 440);
      cluster(-2100, -1100, 9, 520); cluster(2200, -900, 9, 460); cluster(-2600, -600, 7, 380); cluster(2700, -1600, 8, 560);
      R.many(columnGeo(T), BASALT, cols, { ink: 1.6, inkColor: [34, 18, 22] });
      // a borda de cima de cada coluna acesa pelo calor
      R.many(new T.CylinderGeometry(1, 1, 1, 6), HOT, cols.map(c => ({ at: [c.at[0], c.at[1] + c.scale[1] - 2, c.at[2]], rot: c.rot, scale: [c.scale[0] * 0.86, 3, c.scale[2] * 0.86] })), { mat: R.flat([214, 96, 50]), ink: false });

      // luz do rio que pinta as colunas e as pedras por baixo (duas fixas)
      R.light(HOT, 26000, 1100, { at: [-800, 60, -620] });
      R.light(HOT, 26000, 1100, { at: [900, 60, -640] });

      // braseiros pendurados nas bordas de cima, perto da câmera
      st.braziers = [];
      for (const [x, z, len] of [[-500, 210, 170], [560, 240, 210]]) {
        const top = 520 + len;
        const pv = R.group({ at: [x, top, z], layer: 'back' });
        R.solid(brazierGeo(T, len), IRON, { parent: pv, mat: vcMat(R), ink: 1.2, inkColor: [20, 12, 14], layer: 'back' });
        const bowlY = -len - 62;
        R.solid(new T.SphereGeometry(30, 10, 4, 0, TAU, 0, Math.PI / 2.6), [255, 120, 40], { parent: pv, at: [0, bowlY - 4, 0], mat: R.flat([255, 128, 44]), ink: false, layer: 'back' });
        const fire = R.solid(new T.ConeGeometry(22, 60, 7, 1, true), [255, 190, 90], { parent: pv, at: [0, bowlY + 24, 0], mat: R.flat([255, 176, 80], { add: true, opacity: 0.85 }), ink: false, layer: 'back' });
        R.glow([255, 150, 70], 190, { parent: pv, at: [0, bowlY + 20, 0], opacity: 0.55, layer: 'back' });
        const s = R.swing(pv, { mass: 2.2, damp: 0.7, stiff: 4.5, wind: 0.04, onKick: k => {
          R.sfx('chainRattle', Math.min(0.7, 0.2 + k * 0.3), x);
          if (k > 0.9) R.sfx('metalClank', Math.min(0.5, 0.15 + k * 0.15), x);
        } });
        // o pêndulo do núcleo mede a distância pelo pivô (alto da corrente): aponta para a bacia
        s.wy = top + bowlY;
        st.braziers.push({ pv, fire, x, z, bowl: [x, top + bowlY, z], len, s });
      }
      // fagulhas que o braseiro cospe quando apanha (piscina na camada da frente)
      st.sparks = [];
      for (let i = 0; i < 24; i++) st.sparks.push({ on: false, x: 0, y: 0, z: 0, vx: 0, vy: 0, life: 0 });
      st.sparkG = dynamic(R.many(new T.OctahedronGeometry(1, 0), HOT, st.sparks.map(() => ({ scale: 0 })), { mat: R.flat([255, 190, 100], { add: true }), ink: false, layer: 'back' }));
      return st;
    },

    reset(R, st) {
      st.heat = 0;
      for (const r of st.rocks) { r.sink = 0; r.vb = 0; r.bob = 0; }
      for (const s of st.sparks) s.on = false;
    },

    step(R, st, dt, t) {
      st.heat = Math.max(0, st.heat - dt * 1.4);
      st.lava.uniforms.uTime.value = t;
      st.lava.uniforms.uHeat.value = st.heat;
      // pedras boiando
      st.rocks.forEach((r, i) => {
        r.x += FLOW * dt;
        if (r.x > RIVER_X - 200) r.x -= (RIVER_X - 200) * 2;
        r.vb += (-18 * r.bob - 2.5 * r.vb) * dt; r.bob += r.vb * dt;
        // afunda devagar de tempos em tempos e volta
        const cyc = (t * 0.07 + r.ph / TAU) % 1;
        r.sink = cyc > 0.82 ? Math.sin((cyc - 0.82) / 0.18 * Math.PI) : 0;
        const y = r.s * (0.12 - r.sink * 0.9) + Math.sin(t * 1.4 + r.ph) * 3 + r.bob;
        const rot = [Math.sin(t * 0.8 + r.ph) * 0.12, r.ry + t * r.spin, Math.cos(t * 0.7 + r.ph) * 0.1];
        setInst(R, st.rockG, i, [r.x, y, r.z], rot, [r.s, r.s * 0.7, r.s * 0.9]);
        setInst(R, st.rimG, i, [r.x, 2, r.z], [Math.PI / 2, 0, 0], r.s * (0.9 - r.sink * 0.3));
      });
      dirty(st.rockG); dirty(st.rimG);
      // bolhas
      st.bubbles.forEach((b, i) => {
        b.age += dt;
        if (b.age >= b.life) {
          b.age = 0; b.life = 0.8 + Math.random() * 1.4; b.s = 6 + Math.random() * 14 + st.heat * 10;
          b.x = (R.cam ? R.cam.x : 0) + (Math.random() - 0.5) * 2600;
          b.z = RIVER_Z0 - 40 - Math.random() * (RIVER_Z0 - RIVER_Z1 - 80);
        }
        const k = b.age / b.life, s = b.s * Math.sin(Math.min(1, k * 1.1) * Math.PI * 0.5) * (k > 0.92 ? 0 : 1);
        setInst(R, st.bubG, i, [b.x, 0, b.z], [0, 0, 0], [s, s * 0.8, s]);
      });
      dirty(st.bubG);
      // fogo dos braseiros tremendo
      st.braziers.forEach((B, i) => {
        const f = 1 + 0.18 * Math.sin(t * 13 + i * 2) + 0.1 * Math.sin(t * 29 + i);
        B.fire.scale.set(1 - (f - 1) * 0.5, f + Math.abs(B.s.w) * 0.12, 1 - (f - 1) * 0.5);
        B.fire.rotation.z = -B.s.a * 0.9;
      });
      // fagulhas
      st.sparks.forEach((s, i) => {
        if (s.on) {
          s.life -= dt; s.vy -= 520 * dt; s.x += s.vx * dt; s.y += s.vy * dt;
          if (s.life <= 0) s.on = false;
        }
        setInst(R, st.sparkG, i, s.on ? [s.x, s.y, s.z] : [0, -400, 0], [t * 6, t * 4, 0], s.on ? 2.2 + s.life * 2 : 0);
      });
      dirty(st.sparkG);
    },

    onEvent(R, st, e) {
      let x, power;
      if (e.type === 'hit' && e.px !== undefined) { x = e.px; power = e.ko ? 3 : 0.5 + (e.big || 0); }
      else if (e.type === 'wallBounce') { x = e.side * 986; power = 2.2; }
      else if (e.type === 'groundBounce' || e.type === 'hardKnockdown') { x = e.x || 0; power = 1.6; }
      else if (e.type === 'guardBreak' && e.px !== undefined) { x = e.px; power = 2; }
      else if (e.type === 'superFlash' || e.type === 'cineFinal') { x = e.px !== undefined ? e.px : (R.cam ? R.cam.x : 0); power = 3; }
      else return;
      if (power >= 1.4) st.heat = Math.min(1, st.heat + power * 0.22);
      // o tremor faz as pedras perto mergulharem e voltarem
      for (const r of st.rocks) {
        const d = Math.abs(r.x - x);
        if (d < 900) r.vb -= (1 - d / 900) * power * 26;
      }
      if (power >= 2.5) R.sfx('stoneGrind', 0.35, x);
      // braseiro perto cospe fagulhas
      for (const B of st.braziers) {
        const d = Math.abs(B.x - x);
        if (d > 800 || power < 1.4) continue;
        const n = Math.round((1 - d / 800) * power * 5);
        for (let i = 0; i < n; i++) {
          const s = st.sparks.find(q => !q.on);
          if (!s) break;
          const by = B.bowl[1] + 20;
          s.on = true; s.x = B.x + Math.sin(B.s.a) * (B.len + 60) + (Math.random() - 0.5) * 30; s.y = by; s.z = B.z + (Math.random() - 0.5) * 30;
          s.vx = (Math.random() - 0.5) * 260; s.vy = 120 + Math.random() * 220; s.life = 0.7 + Math.random() * 0.6;
        }
      }
    },
  });
})();
