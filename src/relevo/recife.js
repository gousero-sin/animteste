// Relevo do Recife na Maré Baixa (regra Maré): o mar raso atrás das mesas de arenito ganha vida em 3D. Águas-vivas
// luminescentes pulsam na água escura da noite (o brilho cede quando o dia chega) e vêm para mais perto à medida que a
// maré enche; cardumes de sardinha saltam em arco e voltam com respingo, mais vezes com a maré alta, num susto quando o
// golpe é forte e todos juntos a cada marca da maré. Lê RecifeWorld.level (o nível que a pintura mostra) e a regra,
// sem escrever em nada. Na beira das mesas, um jardim de corais e anêmonas (modelos do Blender, tools/relevo/pecas/mar.py):
// as anêmonas respiram devagar e se fecham com o baque forte e a cada marca da maré, abrindo de novo aos poucos.
'use strict';

(() => {
  const JELLIES = 13, FISH = 18;
  const SEA = { x: 1500, zFar: -1900, zNear: -1150, y0: 120, y1: 330 };
  const LEAP = { z0: -760, z1: -1250, y: 60, h: [110, 210] };
  const FOG_K = [[44, 58, 112], [206, 168, 158], [196, 220, 236]];
  const AMB_K = [[150, 168, 222], [216, 180, 180], [236, 236, 236]];
  const JELLY_C = [[150, 220, 255], [255, 170, 230], [170, 255, 220]];
  // jardim: cabeças de recife na água rasa atrás das mesas (longe o bastante para não brigar com a pintura nem com a
  // leitura da luta), cada coral com anêmonas em volta; no meio, só mais para o fundo
  const GARDEN = { corals: 10, perCoral: 2, zNear: -640, zFar: -1150, clearNear: 520, clearFar: 260 };
  const CORAL_TINT = [[255, 255, 255], [214, 178, 255], [255, 214, 150], [255, 190, 200]];
  const ANEM_TINT = [[255, 255, 255], [190, 255, 236], [255, 200, 240]];

  function mix3(P, k) {
    const t = Math.max(0, Math.min(1, k)), i = t <= 0.5 ? 0 : 1, u = t <= 0.5 ? t * 2 : t * 2 - 1;
    return [0, 1, 2].map(c => P[i][c] + (P[i + 1][c] - P[i][c]) * u);
  }
  function dawnK(G) { return typeof Alvorada !== 'undefined' ? Alvorada.smooth(G) : 0; }
  function dawnLook(k) {
    if (typeof Alvorada === 'undefined' || typeof Relevo === 'undefined' || !Relevo.amb) return;
    const L = Alvorada.tint(k), I = Alvorada.light(k);
    if (Relevo.scene && Relevo.scene.fog) Relevo.scene.fog.color.setRGB(...mix3(FOG_K, k).map(v => v / 255));
    Relevo.amb.color.setRGB(...mix3(AMB_K, k).map(v => v / 255));
    Relevo.amb.intensity = 1.9 + 0.4 * I;
    Relevo.sun.color.setRGB(L[0] / 255, L[1] / 255, L[2] / 255);
    Relevo.sun.intensity = 1.3 + 1.1 * I;
  }
  function tideLevel(G) {
    if (typeof RecifeWorld !== 'undefined' && Number.isFinite(RecifeWorld.level)) return RecifeWorld.level;
    const S = G && G.M && G.M.ruleId === 'pvvTide' ? G.M.ruleS : null;
    return S && Number.isFinite(S.level) ? S.level : 0.2;
  }

  // luz somada que não mexe no alfa do canvas do Relevo (com o aditivo padrão o alfa acumula e a pintura escurece)
  function lightMat(T) {
    const m = new T.MeshBasicMaterial({ color: 0xffffff, vertexColors: true, transparent: true, depthWrite: false, side: T.DoubleSide, fog: false });
    m.blending = T.CustomBlending; m.blendEquation = T.AddEquation;
    m.blendSrc = T.SrcAlphaFactor; m.blendDst = T.OneFactor;
    m.blendSrcAlpha = T.ZeroFactor; m.blendDstAlpha = T.OneFactor;
    return m;
  }

  // sino da água-viva: meia esfera com a borda mais acesa que o topo, e o miolo (as quatro gônadas) mais forte
  function bellGeo(T) {
    const g = new T.SphereGeometry(1, 16, 8, 0, Math.PI * 2, 0, Math.PI * 0.5);
    const p = g.attributes.position, col = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i), x = p.getX(i), z = p.getZ(i);
      const rim = Math.pow(1 - y, 2.2), core = Math.max(0, 1 - Math.hypot(x * 2.2, z * 2.2)) * Math.max(0, Math.cos(Math.atan2(z, x) * 4)) * 0.6;
      const a = 0.18 + rim * 0.62 + core;
      col[i * 3] = a; col[i * 3 + 1] = a; col[i * 3 + 2] = a;
    }
    g.setAttribute('color', new T.BufferAttribute(col, 3));
    return g;
  }
  // tentáculos: fitas finas penduradas na borda, apagando para baixo (o balanço vem da matriz de cada instância)
  function tentacleGeo(T) {
    const pos = [], col = [], N = 8, L = 3.2, SEG = 6;
    for (let k = 0; k < N; k++) {
      const a = (k / N) * Math.PI * 2, r = 0.82, x = Math.cos(a) * r, z = Math.sin(a) * r, w = 0.05;
      const len = L * (0.7 + 0.3 * ((k * 7) % 5) / 4);
      for (let s = 0; s < SEG; s++) {
        const y0 = -len * s / SEG, y1 = -len * (s + 1) / SEG;
        const c0 = 0.7 * (1 - s / SEG), c1 = 0.7 * (1 - (s + 1) / SEG);
        const wig0 = Math.sin(s * 1.3 + k) * 0.12, wig1 = Math.sin((s + 1) * 1.3 + k) * 0.12;
        const q = [[x - w + wig0, y0, z, c0], [x + w + wig0, y0, z, c0], [x + w + wig1, y1, z, c1], [x - w + wig1, y1, z, c1]];
        for (const i of [0, 1, 2, 0, 2, 3]) { pos.push(q[i][0], q[i][1], q[i][2]); col.push(q[i][3], q[i][3], q[i][3]); }
      }
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
    return g;
  }
  // sardinha olhando para +x: corpo em fuso (losango de seis faces) e cauda em forquilha
  function fishGeo(T) {
    const body = new T.SphereGeometry(1, 8, 5);
    body.scale(17, 4.4, 3.2);
    const tail = new T.BufferGeometry();
    tail.setAttribute('position', new T.Float32BufferAttribute([-15, 0, 0, -25, 7, 0, -22, 0, 0, -15, 0, 0, -22, 0, 0, -25, -7, 0], 3));
    tail.computeVertexNormals();
    const b = body.toNonIndexed();
    const pos = new Float32Array(b.attributes.position.array.length + 18);
    pos.set(b.attributes.position.array); pos.set(tail.attributes.position.array, b.attributes.position.array.length);
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(pos, 3));
    g.computeVertexNormals();
    return g;
  }

  Relevo.define('recife', {
    fog: FOG_K[0], fogNear: 0, fogFar: 4200,
    light: { amb: AMB_K[0], ambI: 1.9, sun: [140, 156, 214], sunI: 1.4, dir: [-0.3, 0.8, 0.6] },
    hitLight: [150, 220, 255],
    air: [
      // plâncton aceso boiando no ar úmido: pontinhos ciano, poucos
      { kind: 'mote', n: 70, color: [150, 236, 255], size: 3, fall: 3, sway: 26, wind: 30, front: 0.1, zMin: -2000, zMax: 400, opacity: 0.4 },
    ],

    build(R) {
      const T = R.T, rr = R.rng(41);
      const st = { m4: new T.Matrix4(), q: new T.Quaternion(), e: new T.Euler(), v: new T.Vector3(), s: new T.Vector3(), c: new T.Color() };

      // águas-vivas: sino e tentáculos instanciados, luz somada (no escuro brilham, de dia viram vidro)
      const jMat = lightMat(T), tMat = lightMat(T);
      const bell = new T.InstancedMesh(bellGeo(T), jMat, JELLIES), tent = new T.InstancedMesh(tentacleGeo(T), tMat, JELLIES);
      const halo = new T.InstancedMesh(new T.PlaneGeometry(1, 1), haloMat(T), JELLIES);
      for (const m of [halo, tent, bell]) { m.frustumCulled = false; R.place(m, { layer: 'back' }); }   // place marca a camada: filho posto depois não entraria
      st.jelly = [];
      for (let i = 0; i < JELLIES; i++) {
        const c = JELLY_C[i % 3 === 2 ? (rr() < 0.5 ? 1 : 2) : 0];
        st.c.setRGB(c[0] / 255, c[1] / 255, c[2] / 255);
        bell.setColorAt(i, st.c); tent.setColorAt(i, st.c); halo.setColorAt(i, st.c);
        st.jelly.push({
          x: -SEA.x + (2 * SEA.x) * (i + rr() * 0.8) / JELLIES, u: rr(), y: SEA.y0 + rr() * (SEA.y1 - SEA.y0),
          r: 22 + rr() * 18, ph: rr() * 6.28, rate: 0.55 + rr() * 0.35, vx: (rr() - 0.5) * 16, tilt: (rr() - 0.5) * 0.5,
          kick: 0, glow: 0, rise: 0,
        });
      }
      Object.assign(st, { bell, tent, halo, jMat, tMat });

      // cardume que salta: corpos prateados com contorno, respingos brancos
      const fl = []; for (let i = 0; i < FISH; i++) fl.push({ at: [0, -900, 0], scale: 0.01 });
      const fg = R.many(fishGeo(T), [236, 240, 244], fl, { ink: 1.4, inkColor: 0x0e1626 });
      st.fishMesh = fg.userData.mesh; st.fishHull = fg.userData.hull;
      st.fishMesh.frustumCulled = false; if (st.fishHull) st.fishHull.frustumCulled = false;
      st.fish = []; for (let i = 0; i < FISH; i++) st.fish.push({ t: 1, dur: 1, x: 0, z: 0, dx: 0, h: 0, spin: 0, wob: 0 });
      st.fi = 0;
      const dl = []; for (let i = 0; i < 90; i++) dl.push({ at: [0, -900, 0], scale: 0.01 });
      const dg = R.many(new T.IcosahedronGeometry(1, 0), [220, 238, 252], dl, { ink: false, mat: R.flat([214, 234, 250], { opacity: 0.8 }) });
      st.dropMesh = dg.userData.mesh; st.dropMesh.frustumCulled = false;
      st.drops = []; for (let i = 0; i < 90; i++) st.drops.push({ x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, s: 0, life: 0 });
      st.di = 0;
      st.leapT = 1.5; st.splashT = 0; st.level = 0.2; st.k = 0;
      buildGarden(R, st);
      return st;
    },

    reset(R, st) {
      for (const f of st.fish) f.t = f.dur;
      for (const d of st.drops) d.life = 0;
      for (const j of st.jelly) { j.kick = 0; j.glow = 0; j.rise = 0; }
      for (const a of st.anem) a.shut = 0;
      st.leapT = 1.5;
    },

    step(R, st, dt, t, G) {
      const k = dawnK(G);
      st.k = k;
      dawnLook(k);
      st.level = tideLevel(G);
      st.splashT = Math.max(0, st.splashT - dt);
      // saltos sozinhos: mais vezes com a maré cheia
      st.leapT -= dt;
      if (st.leapT <= 0) {
        st.leapT = (3.4 - st.level * 2) * (0.6 + Math.random() * 0.8);
        school(R, st, (Math.random() - 0.5) * 2400, 2 + Math.floor(Math.random() * (2 + st.level * 3)), 0.25);
      }
      jellyStep(st, dt, t);
      anemStep(st, dt, t);
      fishStep(R, st, dt);
      dropStep(st, dt);
    },

    onEvent(R, st, e) {
      const big = e.ko ? 3 : (e.big || 0);
      if ((e.type === 'hit' && big >= 2) || e.type === 'cineFinal' || e.type === 'superFlash') {
        // o baque assusta o mar: as águas-vivas se fecham e acendem, um cardume salta do lado da pancada
        const x = e.px || e.x || 0;
        for (const j of st.jelly) {
          const near = Math.max(0, 1 - Math.abs(j.x - x) / 1600);
          j.kick = Math.max(j.kick, (0.5 + big * 0.2) * (0.5 + near * 0.5));
          j.glow = Math.max(j.glow, 0.6 + big * 0.15);
        }
        school(R, st, x + (Math.random() - 0.5) * 600, 3 + big * 2, 0.5);
        shutNear(st, x, 0.5 + big * 0.2, 1400);
      } else if (e.type === 'pvvTideMark') {
        // cada marca da maré: o mar inteiro responde, dois cardumes e uma onda de luz nas águas-vivas
        school(R, st, -700, 6, 0.55);
        school(R, st, 700, 6, 0);
        st.jelly.forEach((j, i) => { j.glow = Math.max(j.glow, 1); j.kick = Math.max(j.kick, 0.3 + (i % 3) * 0.1); });
        // a onda da marca fecha as anêmonas de fora para dentro (as das pontas primeiro, como a água chega)
        for (const a of st.anem) { a.wait = Math.max(0, 1 - Math.abs(a.x) / 1500) * 0.8; a.queued = 0.9; }
      } else if (e.type === 'groundBounce' || e.type === 'koLand') {
        for (const j of st.jelly) j.kick = Math.max(j.kick, 0.25);
        shutNear(st, e.x || 0, 0.4, 900);
      }
    },
  });

  // corais (fixos, um só desenho para todos) e anêmonas (cada uma respira e se fecha sozinha: matrizes no step)
  function buildGarden(R, st) {
    const rnd = R.rng(733), heads = [];
    for (let tries = 0; heads.length < GARDEN.corals && tries < 400; tries++) {
      const u = rnd(), z = GARDEN.zNear + (GARDEN.zFar - GARDEN.zNear) * u, side = heads.length % 2 ? 1 : -1;
      const clear = GARDEN.clearNear + (GARDEN.clearFar - GARDEN.clearNear) * u;
      const x = side * (clear + rnd() * (1700 - clear));
      if (heads.some(p => Math.hypot(p.x - x, (p.z - z) * 1.5) < 260)) continue;
      heads.push({ x, z });
    }
    const corals = heads.map((p, i) => ({ at: [p.x, -6, p.z], rot: [0, rnd() * TAU, 0], scale: 0.45 + rnd() * 0.35, color: CORAL_TINT[i % CORAL_TINT.length] }));
    R.models('coralGalhos', corals, { ink: 1.3, inkColor: 0x1a1020, layer: 'back' });
    st.anem = [];
    heads.forEach((p, h) => {
      for (let k = 0; k < GARDEN.perCoral; k++) {
        const a = rnd() * TAU, r = 55 + rnd() * 70;
        st.anem.push({
          x: p.x + Math.cos(a) * r, z: p.z + Math.sin(a) * r * 0.6, s: 0.6 + rnd() * 0.45, ry: rnd() * TAU, ph: rnd() * TAU,
          rate: 0.35 + rnd() * 0.25, shut: 0, wait: 0, queued: 0, color: ANEM_TINT[(h + k) % ANEM_TINT.length],
        });
      }
    });
    const g = R.models('anemona', st.anem.map(a => ({ at: [a.x, 0, a.z], rot: [0, a.ry, 0], scale: a.s, color: a.color })), { ink: 1.1, inkColor: 0x0e1a24, layer: 'back' });
    st.anemMesh = g.children[0].userData;
  }

  // o baque perto fecha as anêmonas (mais as mais próximas do x da pancada)
  function shutNear(st, x, k, reach) {
    for (const a of st.anem) a.shut = Math.max(a.shut, k * Math.max(0.3, 1 - Math.abs(a.x - x) / reach));
  }

  // respira: a coroa sobe e desce um pouco e gira devagar; fechada, achata e estreita (tentáculos recolhidos)
  function anemStep(st, dt, t) {
    const { m4, q, e, v, s } = st, U = st.anemMesh;
    st.anem.forEach((a, i) => {
      if (a.queued > 0) { a.wait -= dt; if (a.wait <= 0) { a.shut = Math.max(a.shut, a.queued); a.queued = 0; } }
      a.shut = Math.max(0, a.shut - dt * 0.55);
      const c = Math.min(1, a.shut), br = Math.sin(t * a.rate * TAU + a.ph);
      const sy = a.s * (1 + br * 0.06) * (1 - c * 0.45), sxz = a.s * (1 - br * 0.03) * (1 - c * 0.3);
      e.set(Math.sin(t * 0.7 + a.ph) * 0.05, a.ry + Math.sin(t * 0.3 + i) * 0.15, Math.sin(t * 0.9 + a.ph * 2) * 0.05);
      q.setFromEuler(e);
      m4.compose(v.set(a.x, 0, a.z), q, s.set(sxz, sy, sxz));
      U.mesh.setMatrixAt(i, m4);
      if (U.hull) U.hull.setMatrixAt(i, m4);
    });
    U.mesh.instanceMatrix.needsUpdate = true;
    if (U.hull) U.hull.instanceMatrix.needsUpdate = true;
  }

  function haloMat(T) {
    // brilho redondo em volta do sino (degradê radial feito na mão, sem textura)
    const m = new T.ShaderMaterial({
      transparent: true, depthWrite: false, fog: false,
      vertexShader: 'varying vec2 vU; varying vec3 vC; void main(){ vU = uv; vC = vec3(1.0);\n#ifdef USE_INSTANCING_COLOR\nvC = instanceColor;\n#endif\ngl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0); }',
      fragmentShader: 'uniform float uA; varying vec2 vU; varying vec3 vC; void main(){ float d = length(vU - 0.5) * 2.0; float a = pow(max(0.0, 1.0 - d), 2.2) * uA; gl_FragColor = vec4(vC * a, a); }',
      uniforms: { uA: { value: 0.5 } },
    });
    m.blending = T.CustomBlending; m.blendEquation = T.AddEquation;
    m.blendSrc = T.OneFactor; m.blendDst = T.OneFactor;
    m.blendSrcAlpha = T.ZeroFactor; m.blendDstAlpha = T.OneFactor;
    return m;
  }

  // pulso: o sino fecha (estreita e alonga) e a água-viva sobe; abre devagar e afunda um pouco
  function jellyStep(st, dt, t) {
    const night = Math.max(0, Math.min(1, 1 - (st.k - 0.1) / 0.5));
    const zLine = SEA.zFar + (SEA.zNear - SEA.zFar) * Math.min(1, st.level * 1.2);
    const { m4, q, e, v, s } = st;
    st.jelly.forEach((j, i) => {
      j.kick = Math.max(0, j.kick - dt * 1.4);
      j.glow = Math.max(0, j.glow - dt * 0.9);
      j.ph += dt * (j.rate + j.kick * 2.2) * Math.PI * 2;
      const c = Math.pow(Math.max(0, Math.sin(j.ph)), 3) + j.kick * 0.5;    // contração
      j.rise += (c * 46 - 8) * dt;
      j.rise = Math.max(-40, Math.min(60, j.rise));
      j.x += j.vx * dt;
      if (j.x > SEA.x) j.x -= 2 * SEA.x; else if (j.x < -SEA.x) j.x += 2 * SEA.x;
      const z = zLine - j.u * 420, y = j.y + j.rise + Math.sin(t * 0.4 + i) * 12;
      const rx = j.r * (1 - c * 0.22), ry = j.r * (0.78 + c * 0.32);
      e.set(j.tilt * 0.4 + Math.sin(t * 0.7 + i) * 0.12, 0, j.tilt + Math.sin(t * 0.5 + i * 2) * 0.1);
      q.setFromEuler(e);
      m4.compose(v.set(j.x, y, z), q, s.set(rx, ry, rx));
      st.bell.setMatrixAt(i, m4);
      // os tentáculos se esticam quando o sino fecha e ondulam quando abre
      e.set(j.tilt * 0.4 + Math.sin(j.ph - 1) * 0.1, 0, j.tilt + Math.sin(j.ph - 1.2) * 0.12);
      q.setFromEuler(e);
      m4.compose(v.set(j.x, y + 2, z), q, s.set(rx * 0.9, j.r * (0.9 + c * 0.35), rx * 0.9));
      st.tent.setMatrixAt(i, m4);
      // o halo fica de frente para a câmera (plano XY já olha para +z; a câmera é quase frontal)
      const h = j.r * (3.2 + c * 0.8 + j.glow * 1.6);
      m4.compose(v.set(j.x, y - j.r * 0.4, z - 5), q.identity(), s.set(h, h, 1));
      st.halo.setMatrixAt(i, m4);
    });
    st.bell.instanceMatrix.needsUpdate = st.tent.instanceMatrix.needsUpdate = st.halo.instanceMatrix.needsUpdate = true;
    // de noite brilham; de dia ficam só um vidro claro
    const pulse = st.jelly.reduce((a, j) => Math.max(a, j.glow), 0);
    st.jMat.opacity = 0.45 + 0.4 * night + pulse * 0.15;
    st.tMat.opacity = 0.3 + 0.3 * night;
    st.halo.material.uniforms.uA.value = 0.08 + 0.42 * night + pulse * 0.2;
  }

  // um cardume: n sardinhas saltam juntas, em leque, para o mesmo lado
  function school(R, st, x, n, gain) {
    const dir = Math.random() < 0.5 ? -1 : 1, z = LEAP.z0 + (LEAP.z1 - LEAP.z0) * Math.random();
    for (let i = 0; i < n; i++) {
      const f = st.fish[st.fi];
      st.fi = (st.fi + 1) % st.fish.length;
      f.t = -i * (0.05 + Math.random() * 0.06);
      f.dur = 0.75 + Math.random() * 0.3;
      f.x = x + (Math.random() - 0.5) * 220 - dir * i * 14; f.z = z + (Math.random() - 0.5) * 160;
      f.dx = dir * (180 + Math.random() * 140); f.h = LEAP.h[0] + Math.random() * (LEAP.h[1] - LEAP.h[0]);
      f.spin = (Math.random() - 0.5) * 1.2; f.wob = Math.random() * 6; f.out = false; f.in = false;
    }
    if (gain > 0 && st.splashT <= 0) { st.splashT = 0.25; R.sfx('waterSplash', gain, x); }
  }

  function fishStep(R, st, dt) {
    const { m4, q, e, v, s } = st;
    st.fish.forEach((f, i) => {
      f.t += dt;
      const u = f.t / f.dur, on = u >= 0 && u <= 1;
      if (on && !f.out) { f.out = true; splash(st, f.x, f.z, 4, 0.7); }
      if (u > 1 && !f.in && f.out) { f.in = true; splash(st, f.x + f.dx, f.z, 5, 0.8); }
      if (!on) {
        m4.makeScale(0.001, 0.001, 0.001); m4.setPosition(0, -900, 0);
      } else {
        const x = f.x + f.dx * u, y = LEAP.y + 4 * f.h * u * (1 - u);
        const vy = 4 * f.h * (1 - 2 * u) / f.dur, vx = f.dx / f.dur;
        const pitch = Math.atan2(vy, Math.abs(vx));
        e.set(f.spin * u + Math.sin(f.wob + f.t * 30) * 0.25, vx < 0 ? Math.PI : 0, pitch, 'YXZ');
        q.setFromEuler(e);
        m4.compose(v.set(x, y, f.z), q, s.set(1.9, 1.9, 1.9));
      }
      st.fishMesh.setMatrixAt(i, m4);
      if (st.fishHull) st.fishHull.setMatrixAt(i, m4);
    });
    st.fishMesh.instanceMatrix.needsUpdate = true;
    if (st.fishHull) st.fishHull.instanceMatrix.needsUpdate = true;
  }

  function splash(st, x, z, n, p) {
    for (let i = 0; i < n; i++) {
      const d = st.drops[st.di];
      st.di = (st.di + 1) % st.drops.length;
      d.x = x + (Math.random() - 0.5) * 20; d.y = LEAP.y; d.z = z + (Math.random() - 0.5) * 20;
      d.vx = (Math.random() - 0.5) * 160 * p; d.vy = (180 + Math.random() * 260) * p; d.vz = (Math.random() - 0.5) * 80;
      d.s = 2.5 + Math.random() * 3; d.life = 0.9;
    }
  }

  function dropStep(st, dt) {
    const { m4 } = st;
    st.drops.forEach((d, i) => {
      if (d.life > 0) {
        d.life -= dt; d.vy -= 1100 * dt;
        d.x += d.vx * dt; d.y += d.vy * dt; d.z += d.vz * dt;
        if (d.y < LEAP.y - 10) d.life = 0;
      }
      const sc = d.life > 0 ? d.s : 0.001;
      m4.makeScale(sc, sc * (1 + Math.min(1.5, Math.abs(d.vy) / 400)), sc);
      m4.setPosition(d.life > 0 ? d.x : 0, d.life > 0 ? d.y : -900, d.z);
      st.dropMesh.setMatrixAt(i, m4);
    });
    st.dropMesh.instanceMatrix.needsUpdate = true;
  }
})();
