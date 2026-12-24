// Relevo da Planície da Tempestade: capim alto de verdade em profundidade, deitado pelo vento e aberto em onda por cada
// golpe forte; um espantalho de palha com casaco rasgado que estala, range e bate o pano quando a luta chega perto, com
// um corvo no braço que levanta voo no golpe forte e volta depois; poças com anéis de chuva; chuva volumétrica
// inclinada e o relâmpago do clima 2D acendendo o 3D (e o topo do capim) junto com o céu.
'use strict';

(() => {
  const GRASS = [[122, 134, 110], [138, 142, 110], [110, 124, 106], [156, 150, 112], [126, 136, 122]];
  const WOOD = [92, 74, 62], STRAW = [178, 152, 98], BURLAP = [160, 140, 108], COAT = [104, 96, 108], RAG = [112, 96, 84];
  const RIPPLE_N = 36;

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
  const vcMat = R => new R.T.MeshToonMaterial({ vertexColors: true, gradientMap: R.toon(0xffffff).gradientMap });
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

  // folha de capim: lâmina afinando em 4 gomos, altura 1 (a curvatura do vento vem do shader)
  function bladeGeo(T) {
    const pos = [], idx = [], segs = 4;
    for (let i = 0; i <= segs; i++) {
      const v = i / segs, w = 0.07 * (1 - v * 0.94);
      pos.push(-w, v, 0, w, v, 0);
    }
    for (let i = 0; i < segs; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  }

  // capim: toon com cor por cópia; o vertex shader deita a lâmina com o vento, ondula em rajadas, abre em anel a partir
  // de cada golpe (até 3 ondas vivas) e o relâmpago acende as pontas
  function grassMat(R) {
    const T = R.T;
    const m = new T.MeshToonMaterial({ color: 0xffffff, gradientMap: R.toon(0xffffff).gradientMap, side: T.DoubleSide });
    const u = { uTime: { value: 0 }, uWind: { value: -0.45 }, uFlash: { value: 0 }, uWave: { value: [new T.Vector4(0, 0, -99, 0), new T.Vector4(0, 0, -99, 0), new T.Vector4(0, 0, -99, 0)] } };
    m.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, u);
      sh.vertexShader = 'uniform float uTime; uniform float uWind; uniform float uFlash; uniform vec4 uWave[3]; varying float vTip;\n' +
        sh.vertexShader.replace('#include <begin_vertex>', `
          vec3 transformed = vec3(position);
          #ifdef USE_INSTANCING
            vec3 ip = instanceMatrix[3].xyz;
          #else
            vec3 ip = vec3(0.0);
          #endif
          float h = position.y;
          float gust = sin(uTime * 1.3 + ip.x * 0.0021 - ip.z * 0.0013) * 0.5 + 0.5;
          gust = gust * gust;
          float flick = sin(uTime * 5.1 + ip.x * 0.05 + ip.z * 0.03) * 0.06;
          float bend = uWind * (0.55 + gust * 0.7) + flick;
          for (int i = 0; i < 3; i++) {
            vec4 W = uWave[i];
            float age = uTime - W.z;
            if (age < 0.0 || age > 2.5) continue;
            float d = length(vec2(ip.x - W.x, ip.z * 0.8));
            float ring = exp(-pow((d - age * 820.0) / 170.0, 2.0)) * W.w * exp(-age * 1.6);
            bend += sign(ip.x - W.x + 0.01) * ring;
          }
          bend = clamp(bend, -1.25, 1.25);
          transformed.x += bend * h * h * 0.75;
          transformed.y -= abs(bend) * h * h * 0.28;
          vTip = h;
        `);
      sh.fragmentShader = 'uniform float uFlash; varying float vTip;\n' +
        sh.fragmentShader.replace('#include <opaque_fragment>', `
          outgoingLight += vec3(0.62, 0.68, 0.82) * uFlash * (0.25 + vTip * 0.75);
          #include <opaque_fragment>
        `);
    };
    m.customProgramCacheKey = () => 'rlv-storm-grass';
    m.userData.u = u;
    return m;
  }

  // espantalho: poste, travessa, casaco rasgado, cabeça de saco e chapéu de palha (o pivô é o pé do poste)
  function scarecrowGeo(T) {
    return merge(T, [
      [new T.CylinderGeometry(4, 6, 250, 6), { color: WOOD, at: [0, 125, 0], rot: [0, 0, 0.04] }],
      [new T.CylinderGeometry(3.5, 3.5, 190, 6), { color: WOOD, at: [4, 186, 0], rot: [0, 0, Math.PI / 2 - 0.08] }],
      [new T.CylinderGeometry(22, 30, 82, 7), { color: COAT, at: [3, 150, 0] }],
      [new T.CylinderGeometry(9, 13, 66, 6), { color: COAT, at: [-46, 182, 0], rot: [0, 0, Math.PI / 2 - 0.15] }],
      [new T.CylinderGeometry(9, 13, 66, 6), { color: COAT, at: [52, 190, 0], rot: [0, 0, -Math.PI / 2 - 0.02] }],
      [new T.ConeGeometry(9, 22, 6), { color: STRAW, at: [-86, 176, 0], rot: [0, 0, Math.PI / 2 + 0.3] }],
      [new T.ConeGeometry(9, 22, 6), { color: STRAW, at: [94, 192, 0], rot: [0, 0, -Math.PI / 2 - 0.4] }],
      [new T.SphereGeometry(19, 9, 7), { color: BURLAP, at: [6, 222, 0], scale: [1, 1.12, 0.95] }],
      [new T.CylinderGeometry(4, 4, 12, 6), { color: [120, 98, 70], at: [6, 202, 0] }],
      [new T.ConeGeometry(46, 26, 12), { color: STRAW, at: [8, 248, 0], rot: [0, 0, -0.16] }],
      [new T.ConeGeometry(12, 8, 8), { color: [140, 110, 70], at: [10, 262, 0], rot: [0, 0, -0.16] }],
    ]);
  }

  // corvo: corpo, cabeça, bico e cauda (as asas batem à parte)
  function crowGeo(T) {
    const ink = [30, 30, 38];
    return merge(T, [
      [new T.SphereGeometry(9, 8, 6), { color: ink, scale: [1.5, 0.95, 0.9] }],
      [new T.SphereGeometry(6, 8, 6), { color: ink, at: [11, 6, 0] }],
      [new T.ConeGeometry(2.6, 9, 5), { color: [70, 66, 60], at: [19, 5, 0], rot: [0, 0, -Math.PI / 2] }],
      [new T.ConeGeometry(5, 14, 4), { color: ink, at: [-15, 1, 0], rot: [0, 0, Math.PI / 2 + 0.2], scale: [1, 1, 0.4] }],
    ]);
  }
  function wingGeo(T) {
    const s = new T.Shape();
    s.moveTo(0, 0); s.lineTo(-6, 0); s.lineTo(-18, 26); s.lineTo(-4, 22); s.lineTo(4, 4); s.closePath();
    return new T.ShapeGeometry(s);
  }

  Relevo.define('storm', {
    fog: [148, 158, 160], fogNear: 0, fogFar: 3000,
    light: { amb: [170, 182, 196], ambI: 1.35, sun: [206, 214, 226], sunI: 1.5, dir: [-0.4, 1, 0.5] },
    hitLight: [220, 230, 255],
    air: [
      { kind: 'rain', n: 520, size: 40, fall: 1500, wind: -260, front: 0, zMin: -2400, zMax: 520, opacity: 0.3, color: [214, 222, 240] },
    ],

    build(R) {
      const T = R.T, rnd = R.rng(907), st = { waves: [0, 0, 0], waveI: 0, lastBolt: null };

      // capim alto: denso perto, ralo no fundo; os tufos da frente ficam só fora das paredes (bordas da tela)
      const blades = [];
      const tuft = (cx, cz, n, hMin, hMax, spread) => {
        for (let i = 0; i < n; i++) {
          const x = cx + (rnd() - 0.5) * spread, z = cz + (rnd() - 0.5) * spread * 0.4;
          blades.push({ at: [x, -2, z], rot: [(rnd() - 0.5) * 0.25, rnd() * TAU, (rnd() - 0.5) * 0.3], scale: hMin + rnd() * (hMax - hMin), color: GRASS[(rnd() * GRASS.length) | 0] });
        }
      };
      for (let i = 0; i < 230; i++) {
        const z = -70 - Math.pow(rnd(), 1.5) * 1800, x = (rnd() * 2 - 1) * (1300 + -z * 1.1);
        const near = z > -300;
        tuft(x, z, near ? 8 : 14, near ? 24 : 46, near ? 60 : 118, near ? 80 : 150);
      }
      st.grassMat = grassMat(R);
      R.many(bladeGeo(T), 0xffffff, blades, { mat: st.grassMat, ink: false });
      // nada na camada da frente: a chuva 2D já passa na frente dos lutadores, e uma camada a menos poupa um passe inteiro

      // poças rasas e os anéis da chuva
      const puddles = [[-260, -150, 120], [420, -240, 150], [-820, -380, 170], [120, -620, 210], [900, -560, 160], [-480, -900, 230]];
      st.puddles = puddles;
      R.many(new T.CircleGeometry(1, 20), [118, 130, 140], puddles.map(([x, z, r]) => ({ at: [x, 0.6, z], rot: [-Math.PI / 2, 0, 0], scale: [r, r * 0.55, 1] })), { mat: R.toon([126, 140, 152]), ink: 0.8, inkColor: [74, 84, 96] });
      st.rip = [];
      for (let i = 0; i < RIPPLE_N; i++) st.rip.push({ x: 0, z: 0, age: rnd() * 0.9, life: 0.9, s: 1 });
      st.ripG = dynamic(R.many(new T.RingGeometry(0.82, 1, 20), [220, 228, 240], st.rip.map(() => ({ scale: 0 })), { mat: R.flat([214, 224, 238], { opacity: 0.55, side: 2 }), ink: false }));

      // espantalho à esquerda, um pouco atrás; balança inteiro em volta do pé do poste
      const sc = R.group({ at: [-820, 0, -700], rot: [0, 0.35, 0], scale: 1.15 });
      const body = R.group({ parent: sc });
      R.solid(scarecrowGeo(T), COAT, { parent: body, mat: vcMat(R), ink: 1.6, inkColor: [26, 28, 36] });
      // tiras de pano rasgado penduradas do casaco e das mangas (cada uma bate sozinha)
      st.rags = [];
      for (const [x, y, len, z] of [[-30, 118, 46, 14], [-6, 112, 58, 16], [18, 116, 40, 15], [36, 122, 34, 10], [-72, 170, 30, 6], [70, 178, 34, 6], [-52, 166, 24, 8]]) {
        const pv = R.group({ parent: body, at: [x, y, z] });
        R.solid(new T.PlaneGeometry(13, len).translate(0, -len / 2, 0), RAG, { parent: pv, mat: R.toon(RAG, { side: 2 }), ink: false });
        st.rags.push({ pv, ph: rnd() * TAU, f: 6 + rnd() * 5, kick: 0 });
      }
      st.scare = R.swing(body, { mass: 3.2, damp: 1.3, stiff: 7, wind: 0.05, onKick: k => R.sfx('woodCreak', Math.min(0.7, 0.2 + k * 0.3), -820) });
      st.scareX = -820;

      // corvo pousado no braço direito do espantalho
      const crow = R.group({ parent: body, at: [78, 196, 6] });
      R.solid(crowGeo(T), [30, 30, 38], { parent: crow, mat: vcMat(R), ink: 1, inkColor: [14, 14, 20] });
      st.wings = [-1, 1].map(s => {
        const w = R.group({ parent: crow, at: [-2, 6, s * 4] });
        R.solid(wingGeo(T), [36, 36, 44], { parent: w, mat: R.toon([36, 36, 44], { side: 2 }), ink: false, rot: [Math.PI / 2 * s, 0, 0] });
        return { w, s };
      });
      st.crow = { g: crow, home: [78, 196, 6], state: 'perched', t: 0, x: 0, y: 0, z: 0, vx: 0, vy: 0, flap: 0 };
      return st;
    },

    reset(R, st) {
      st.waves = [0, 0, 0];
      const u = st.grassMat.userData.u;
      for (const W of u.uWave.value) W.set(0, 0, -99, 0);
      const c = st.crow;
      c.state = 'perched'; c.t = 0;
      c.g.position.set(...c.home); c.g.rotation.set(0, 0, 0);
    },

    step(R, st, dt, t) {
      const u = st.grassMat.userData.u;
      u.uTime.value = t;
      const flash = typeof StageFX !== 'undefined' ? StageFX.flash || 0 : 0;
      u.uFlash.value = flash * 0.6;
      // relâmpago novo do clima 2D: luz fria do alto acende o 3D
      const bolt = typeof Weather !== 'undefined' ? Weather.bolt : null;
      if (bolt && bolt !== st.lastBolt) {
        const cam = R.cam;
        const bx = cam ? cam.x + (bolt.x * 1.4 - 0.7) * cam.halfW : 0;
        R.flash(bx, 900, [200, 214, 255], 9, 0.45);
        R.push(bx, 200, 600, 260);
      }
      st.lastBolt = bolt;

      // anéis de chuva nas poças
      st.rip.forEach((r, i) => {
        r.age += dt;
        if (r.age >= r.life) {
          const P = st.puddles[(Math.random() * st.puddles.length) | 0];
          const a = Math.random() * TAU, rr = Math.sqrt(Math.random()) * 0.8;
          r.x = P[0] + Math.cos(a) * P[2] * rr; r.z = P[1] + Math.sin(a) * P[2] * 0.55 * rr;
          r.age = 0; r.life = 0.5 + Math.random() * 0.5; r.s = 8 + Math.random() * 14;
        }
        const k = r.age / r.life;
        setInst(R, st.ripG, i, [r.x, 1.2, r.z], [-Math.PI / 2, 0, 0], [r.s * (0.2 + k), r.s * (0.2 + k) * 0.55, 1].map(v => v * (1 - k * k * 0.2)));
      });
      dirty(st.ripG);

      // pano do espantalho batendo ao vento (mais forte logo depois do golpe)
      for (const g of st.rags) {
        g.kick = Math.max(0, g.kick - dt * 1.2);
        const amp = 0.28 + g.kick * 0.8;
        g.pv.rotation.z = -0.55 + Math.sin(t * g.f + g.ph) * amp * 0.5;
        g.pv.rotation.x = Math.sin(t * g.f * 0.7 + g.ph * 2) * amp * 0.6;
      }
      crowStep(R, st, dt, t);
    },

    onEvent(R, st, e) {
      let x, y, power;
      if (e.type === 'hit' && e.px !== undefined) { x = e.px; y = -e.py; power = e.ko ? 3 : 0.5 + (e.big || 0); }
      else if (e.type === 'wallBounce') { x = e.side * 986; y = 120; power = 2.2; }
      else if (e.type === 'groundBounce' || e.type === 'hardKnockdown') { x = e.x || 0; y = 10; power = 1.6; }
      else if (e.type === 'guardBreak' && e.px !== undefined) { x = e.px; y = -e.py; power = 2; }
      else if (e.type === 'superFlash' || e.type === 'cineFinal') { x = e.px !== undefined ? e.px : (R.cam ? R.cam.x : 0); y = 100; power = 3; }
      else return;
      // onda no capim
      if (power >= 1.2) {
        const W = st.grassMat.userData.u.uWave.value[st.waveI];
        W.set(x, 0, R.time, Math.min(1.1, 0.35 + power * 0.22));
        st.waveI = (st.waveI + 1) % 3;
      }
      // espantalho: pano bate e o corvo voa
      const d = Math.abs(x - st.scareX);
      if (d < 900) {
        const k = (1 - d / 900) * power;
        for (const g of st.rags) g.kick = Math.min(1.5, g.kick + k * 0.6);
        if (k > 0.8) R.sfx('clothFlap', Math.min(0.6, 0.15 + k * 0.15), st.scareX);
        if (k > 0.9 && st.crow.state === 'perched') crowFly(R, st, x);
      }
      // queda perto de uma poça espirra água
      if (e.type === 'groundBounce' || e.type === 'hardKnockdown') {
        if (st.puddles.some(P => Math.abs(P[0] - x) < P[2] && P[1] > -300)) R.sfx('waterSplash', 0.5, x);
      }
    },
  });

  // ---------- corvo ----------
  function crowFly(R, st, fromX) {
    const c = st.crow;
    c.state = 'fly'; c.t = 0;
    c.vx = (st.scareX - fromX >= 0 ? 1 : -1) * 120; c.vy = 260;
  }

  function crowStep(R, st, dt, t) {
    const c = st.crow, g = c.g;
    c.t += dt;
    let flap = 0;
    if (c.state === 'perched') {
      // ajeita as penas de vez em quando
      flap = Math.max(0, Math.sin(t * 0.9) - 0.94) * 6;
      g.rotation.z = Math.sin(t * 0.7) * 0.05;
    } else if (c.state === 'fly') {
      // sobe batendo as asas, contra o vento, e some no alto
      c.vy -= 60 * dt; c.vx += -30 * dt;
      g.position.x += c.vx * dt; g.position.y += c.vy * dt; g.position.z -= 90 * dt;
      g.rotation.z = Math.atan2(c.vy, Math.abs(c.vx) + 1) * 0.4;
      g.rotation.y = c.vx < 0 ? Math.PI : 0;
      flap = 1;
      if (c.t > 5) { c.state = 'back'; c.t = 0; g.position.set(c.home[0] - 600, c.home[1] + 380, c.home[2] - 400); }
    } else if (c.state === 'back') {
      // plana de volta e pousa no braço
      const k = Math.min(1, c.t / 3), e = k * k * (3 - 2 * k);
      g.position.set(c.home[0] - 600 * (1 - e), c.home[1] + 380 * (1 - e) * (1 - e), c.home[2] - 400 * (1 - e));
      g.rotation.y = 0; g.rotation.z = -0.3 * (1 - e);
      flap = k < 0.8 ? 0.35 : 1;
      if (k >= 1) { c.state = 'perched'; g.position.set(...c.home); g.rotation.set(0, 0, 0); }
    }
    const a = flap > 0 ? Math.sin(t * 22) * 0.9 * Math.min(1, flap) : 0;
    for (const w of st.wings) w.w.rotation.x = w.s * (flap > 0 ? -0.2 + a : -1.35);
  }
})();
