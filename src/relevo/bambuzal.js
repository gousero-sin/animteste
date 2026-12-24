// Relevo do Bambuzal sob Chuva: um bosque de colmos 3D em profundidade de verdade, entre a fileira pintada logo atrás
// da luta e as fileiras do fundo. Cada colmo tem duas molas (a base pesada inclina o colmo inteiro; a ponta chicoteia,
// curvando no shader), balança com as rajadas, abre para longe de cada golpe e bate no vizinho (bambooKnock). A base
// some na névoa rasteira como a dos bambus pintados. Folhas caem em profundidade e a chuva atravessa o bosque.
'use strict';

(() => {
  const H = 1400;                                   // altura de referência do colmo (o shader curva por h/H)
  const BODY = [100, 136, 102], NODE = [64, 92, 70], NODE_LT = [168, 190, 150], LEAF = [74, 110, 76], LEAF_DK = [58, 90, 64];
  const MIST = [200, 210, 202];
  const K1 = 22, C1 = 2.2, K2 = 46, C2 = 3.2, MAX1 = 0.09, MAX2 = 0.26;

  // colmos: x, z, escala, variante (os x evitam os colmos pintados do plano da luta)
  const STALKS = [
    [-1500, -620, 1.05, 0], [-1270, -330, 0.95, 1], [-1210, -360, 1.0, 0], [-860, -540, 1.05, 1], [-560, -300, 0.92, 0],
    [-300, -700, 1.08, 1], [-250, -660, 0.98, 0], [-20, -420, 0.95, 1], [300, -560, 1.02, 0], [690, -330, 0.96, 1],
    [730, -360, 1.04, 0], [1000, -640, 1.06, 1], [1330, -420, 0.98, 0], [1640, -560, 1.05, 1],
  ];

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
  const tmp = {};
  function setInst(R, g, i, at, rot, scale) {
    const d = tmp.o || (tmp.o = new R.T.Object3D());
    d.position.set(at[0], at[1], at[2]);
    d.rotation.set(rot[0], rot[1], rot[2]);
    d.scale.setScalar(scale);
    d.updateMatrix();
    g.userData.mesh.setMatrixAt(i, d.matrix);
  }

  // folha de bambu: lança fina caída, dos dois lados
  function leafGeo(T, len, w) {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute([0, 0, 0, w, -len * 0.35, 0, 0, -len, 0, 0, 0, 0, 0, -len, 0, -w, -len * 0.35, 0], 3));
    g.computeVertexNormals();
    return g;
  }

  // um colmo inteiro: gomos que afinam, nós (anel escuro e fio claro), ramos com leques de folhas na metade de cima
  function stalkGeo(T, rnd) {
    const parts = [], n = 14, seg = H / n;
    for (let i = 0; i < n; i++) {
      const t = i / n, r0 = 11 * (1 - 0.32 * t), r1 = 11 * (1 - 0.32 * (t + 1 / n));
      parts.push([new T.CylinderGeometry(r1, r0, seg - 4, 8, 2, true), { color: BODY.map(v => v * (0.94 + rnd() * 0.12)), at: [0, i * seg + seg / 2, 0] }]);
      parts.push([new T.CylinderGeometry(r1 * 1.12, r1 * 1.12, 5, 8, 1, true), { color: NODE, at: [0, (i + 1) * seg - 2, 0] }]);
      parts.push([new T.CylinderGeometry(r1 * 1.05, r1 * 1.05, 2, 8, 1, true), { color: NODE_LT, at: [0, (i + 1) * seg + 2.5, 0] }]);
      if (t < 0.42 || rnd() > 0.72) continue;
      // ramo para um lado, folhas em leque caindo para fora
      const ang = rnd() * TAU, y = (i + 1) * seg, len = 60 + rnd() * 60;
      const bx = Math.cos(ang) * len, bz = Math.sin(ang) * len;
      parts.push([new T.CylinderGeometry(1.4, 1.8, len, 4), { color: NODE, at: [bx / 2, y + 14, bz / 2], rot: [Math.sin(ang) * 1.1, 0, -Math.cos(ang) * 1.1] }]);
      const k = 4 + ((rnd() * 4) | 0);
      for (let j = 0; j < k; j++) {
        const u = 0.45 + j / k * 0.55, a2 = ang + (rnd() - 0.5) * 1.6;
        parts.push([leafGeo(T, 46 + rnd() * 40, 5 + rnd() * 2.5), {
          color: rnd() < 0.5 ? LEAF : LEAF_DK, at: [bx * u, y + 14 + len * 0.4 * u, bz * u],
          rot: [Math.sin(a2) * (0.5 + rnd() * 0.8), -a2, -Math.cos(a2) * (0.5 + rnd() * 0.8)],
        }]);
      }
    }
    return merge(T, parts);
  }

  // toon com cor por vértice; o vertex shader curva a ponta (uBend por cópia) e o fragment apaga a base na névoa
  function stalkMat(R, count) {
    const T = R.T;
    const m = new T.MeshToonMaterial({ vertexColors: true, gradientMap: R.toon(0xffffff).gradientMap, side: T.DoubleSide });
    const bends = [];
    for (let i = 0; i < count; i++) bends.push(new T.Vector2());
    const u = { uBend: { value: bends }, uMist: { value: new T.Color(MIST[0] / 255, MIST[1] / 255, MIST[2] / 255) } };
    m.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, u);
      sh.vertexShader = `uniform vec2 uBend[${count}]; varying float vH;\n` + sh.vertexShader.replace('#include <project_vertex>', `
        vec4 mvPosition = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          mvPosition = instanceMatrix * mvPosition;
          vec2 b = uBend[gl_InstanceID];
        #else
          vec2 b = vec2(0.0);
        #endif
        float hh = clamp(position.y / ${H.toFixed(1)}, 0.0, 1.3);
        mvPosition.x += b.x * hh * hh * ${H.toFixed(1)};
        mvPosition.z += b.y * hh * hh * ${(H * 0.5).toFixed(1)};
        mvPosition.y -= (b.x * b.x + b.y * b.y) * hh * hh * hh * ${(H * 0.5).toFixed(1)};
        vH = hh;
        mvPosition = modelViewMatrix * mvPosition;
        gl_Position = projectionMatrix * mvPosition;
      `);
      sh.fragmentShader = 'uniform vec3 uMist; varying float vH;\n' + sh.fragmentShader.replace('#include <opaque_fragment>', `
        outgoingLight = mix(uMist, outgoingLight, 0.4 + 0.6 * smoothstep(0.02, 0.26, vH));
        #include <opaque_fragment>
      `);
    };
    m.customProgramCacheKey = () => `rlv-bambu-${count}`;
    m.userData.u = u;
    return m;
  }

  // sino de vento: cada tubo balança sozinho e bate no vizinho; o badalo segue o grupo atrasado
  function chimeStep(R, st, dt, t) {
    st.chimeCool = Math.max(0, st.chimeCool - dt);
    const sw = st.chime, g = st.tubeG;
    let clack = 0;
    st.tubes.forEach((tb, i) => {
      tb.w += (-30 * tb.a - 2.4 * tb.w - sw.w * 1.6 + Math.sin(t * 2.3 + tb.ph) * 0.4) * dt; tb.a += tb.w * dt;
      tb.wb += (-30 * tb.b - 2.4 * tb.wb + Math.cos(t * 1.9 + tb.ph) * 0.3) * dt; tb.b += tb.wb * dt;
      clack = Math.max(clack, Math.abs(tb.w));
      setInst(R, g, i, [tb.lx, -14, tb.lz], [tb.b * 0.6, 0, tb.a * 0.6], 1);
      const d = tmp.o;
      d.scale.set(1, tb.len / 100, 1); d.updateMatrix();
      g.userData.mesh.setMatrixAt(i, d.matrix); g.userData.hull.setMatrixAt(i, d.matrix);
    });
    g.userData.mesh.instanceMatrix.needsUpdate = true; g.userData.hull.instanceMatrix.needsUpdate = true;
    st.clap.rotation.z = -sw.a * 0.8 + Math.sin(t * 1.4) * 0.05;
    if (clack > 1.6 && st.chimeCool <= 0) { R.sfx('bambooKnock', Math.min(0.45, 0.1 + clack * 0.06), st.chimeX); st.chimeCool = 0.16 + Math.random() * 0.2; }
  }

  function knockChime(R, st, k) {
    for (const tb of st.tubes) { tb.w += (Math.random() - 0.5) * k * 6; tb.wb += (Math.random() - 0.5) * k * 4; }
    R.sfx('bambooKnock', Math.min(0.6, 0.18 + k * 0.25), st.chimeX);
  }

  Relevo.define('bambuzal', {
    fog: [196, 206, 198], fogNear: 0, fogFar: 2800,
    light: { amb: [196, 214, 200], ambI: 1.4, sun: [226, 236, 222], sunI: 1.6, dir: [-0.5, 1, 0.6] },
    hitLight: [214, 236, 220],
    air: [
      { kind: 'rain', n: 420, size: 36, fall: 1500, wind: -70, front: 0, zMin: -2200, zMax: 480, opacity: 0.26, color: [214, 226, 222] },
      { kind: 'leaf', n: 46, size: 14, fall: 70, sway: 70, front: 0, zMin: -1600, zMax: 420, color: [96, 130, 82] },
    ],

    build(R) {
      const T = R.T, rnd = R.rng(5150), st = { variants: [] };
      const geos = [stalkGeo(T, rnd), stalkGeo(T, rnd)];
      st.stalks = STALKS.map(([x, z, s, v], i) => ({ x, z, s, v, ry: rnd() * TAU, a1: 0, v1: 0, a2: 0, v2: 0, b2: 0, w2: 0, ph: rnd() * TAU, i, cool: 0 }));
      for (let v = 0; v < 2; v++) {
        const list = st.stalks.filter(S => S.v === v);
        list.forEach((S, k) => { S.k = k; });
        const mat = stalkMat(R, list.length);
        const g = R.many(geos[v], BODY, list.map(S => ({ at: [S.x, 0, S.z], rot: [0, S.ry, 0], scale: S.s })), { mat, ink: false });
        g.userData.mesh.frustumCulled = false;
        st.variants.push({ g, mat, list });
      }
      // pares que se encostam (mesma moita): batem um no outro quando a ponta cruza
      st.pairs = [];
      for (let i = 0; i < st.stalks.length; i++) {
        for (let j = i + 1; j < st.stalks.length; j++) {
          const A = st.stalks[i], B = st.stalks[j];
          if (Math.abs(A.x - B.x) < 80 && Math.abs(A.z - B.z) < 60) st.pairs.push([A, B, 0]);
        }
      }
      // sino de vento de tubos de bambu pendurado no alto, à esquerda, perto da câmera (só aparece com a câmera aberta);
      // fica na camada de trás para o pulo passar por cima dele e o cenário gastar um passe só
      const top = R.group({ at: [-400, 610, 230], layer: 'back' });
      R.solid(new T.CylinderGeometry(0.8, 0.8, 120, 4).translate(0, -60, 0), [60, 50, 40], { parent: top, ink: false, layer: 'back' });
      const disc = R.group({ parent: top, at: [0, -120, 0], layer: 'back' });
      R.solid(new T.CylinderGeometry(26, 26, 7, 12), [120, 84, 56], { parent: disc, ink: 1.4, inkColor: [30, 24, 20], layer: 'back' });
      st.tubes = [];
      const tubeList = [];
      for (let i = 0; i < 7; i++) {
        const a = i / 7 * TAU, len = 80 + ((i * 37) % 7) * 9;
        const tb = { lx: Math.cos(a) * 19, lz: Math.sin(a) * 19, len, a: 0, w: 0, b: 0, wb: 0, ph: a * 3 };
        st.tubes.push(tb);
        tubeList.push({ at: [tb.lx, -14, tb.lz], scale: [1, len / 100, 1] });
      }
      st.tubeG = R.many(new T.CylinderGeometry(5, 5, 100, 8).translate(0, -50, 0), [150, 160, 96], tubeList, { parent: disc, ink: 1.2, inkColor: [34, 40, 24], layer: 'back' });
      st.tubeG.userData.mesh.frustumCulled = false; st.tubeG.userData.hull.frustumCulled = false;
      // badalo e a tira de papel que pega o vento
      const clap = R.group({ parent: disc, at: [0, -10, 0], layer: 'back' });
      R.solid(new T.CylinderGeometry(0.6, 0.6, 70, 4).translate(0, -35, 0), [60, 50, 40], { parent: clap, ink: false, layer: 'back' });
      R.solid(new T.CylinderGeometry(9, 9, 5, 10), [120, 84, 56], { parent: clap, at: [0, -60, 0], ink: 1.2, inkColor: [30, 24, 20], layer: 'back' });
      R.solid(new T.PlaneGeometry(16, 46).translate(0, -23, 0), [226, 214, 176], { parent: clap, at: [0, -72, 0], mat: R.toon([226, 214, 176], { side: 2 }), ink: false, layer: 'back' });
      st.clap = clap;
      st.chime = R.swing(top, { mass: 0.9, damp: 0.9, stiff: 5, wind: 0.12, onKick: k => knockChime(R, st, k) });
      st.chime.wy = 610 - 160;
      st.chimeX = -400; st.chimeCool = 0;
      return st;
    },

    reset(R, st) {
      for (const S of st.stalks) { S.a1 = S.v1 = S.a2 = S.v2 = S.b2 = S.w2 = 0; S.cool = 0; }
      for (const tb of st.tubes) { tb.a = tb.w = tb.b = tb.wb = 0; }
    },

    step(R, st, dt, t) {
      // rajadas que correm pelo bosque da direita para a esquerda (o vento do cenário sopra para a esquerda)
      for (const S of st.stalks) {
        const gust = Math.max(0, Math.sin(t * 0.6 + S.x * 0.0016)) ** 3;
        const wind = -0.015 - gust * 0.05 + Math.sin(t * 1.7 + S.ph) * 0.006;
        S.v1 += (-K1 * (S.a1 - wind * 0.4) - C1 * S.v1) * dt;
        S.a1 = Math.max(-MAX1, Math.min(MAX1, S.a1 + S.v1 * dt));
        // a ponta chicoteia atrás da base
        S.v2 += (-K2 * (S.a2 - wind) - C2 * S.v2 - S.v1 * 6) * dt;
        S.a2 = Math.max(-MAX2, Math.min(MAX2, S.a2 + S.v2 * dt));
        S.w2 += (-K2 * S.b2 - C2 * S.w2) * dt; S.b2 += S.w2 * dt;
        S.cool = Math.max(0, S.cool - dt);
      }
      // colmos encostados batem quando as pontas se cruzam
      for (const P of st.pairs) {
        const [A, B] = P;
        const L = (A.x < B.x ? A : B), Rr = (L === A ? B : A);
        const gap = (Rr.x - L.x) + (Rr.a2 - L.a2) * H * 0.55 + (Rr.a1 - L.a1) * H * 0.6;
        if (gap < 10 && P[2] >= 10) {
          const vrel = Math.abs(Rr.v2 - L.v2) + Math.abs(Rr.v1 - L.v1);
          if (vrel > 0.08 && L.cool <= 0) {
            R.sfx('bambooKnock', Math.min(0.7, 0.15 + vrel * 0.9), (A.x + B.x) / 2);
            L.cool = Rr.cool = 0.25;
          }
          const m = (L.v2 + Rr.v2) / 2;
          L.v2 = m - Math.abs(L.v2 - m) * 0.6; Rr.v2 = m + Math.abs(Rr.v2 - m) * 0.6;
        }
        P[2] = gap;
      }
      for (const V of st.variants) {
        const bends = V.mat.userData.u.uBend.value;
        V.list.forEach((S, k) => {
          setInst(R, V.g, k, [S.x, 0, S.z], [S.b2 * 0.2, S.ry, -S.a1], S.s);
          bends[k].set(S.a2, S.b2);
        });
        V.g.userData.mesh.instanceMatrix.needsUpdate = true;
      }
      chimeStep(R, st, dt, t);
    },

    onEvent(R, st, e) {
      let x, power;
      if (e.type === 'hit' && e.px !== undefined) { x = e.px; power = e.ko ? 3 : 0.5 + (e.big || 0); }
      else if (e.type === 'wallBounce') { x = e.side * 986; power = 2.2; }
      else if (e.type === 'groundBounce' || e.type === 'hardKnockdown') { x = e.x || 0; power = 1.4; }
      else if (e.type === 'guardBreak' && e.px !== undefined) { x = e.px; power = 2; }
      else if (e.type === 'superFlash' || e.type === 'cineFinal') { x = e.px !== undefined ? e.px : (R.cam ? R.cam.x : 0); power = 3; }
      else return;
      // a onda do golpe empurra os colmos para longe: base devagar, ponta rápida; os de trás sentem menos
      for (const S of st.stalks) {
        const d = Math.abs(S.x - x) + Math.abs(S.z) * 0.7;
        if (d > 1100) continue;
        const k = (1 - d / 1100) ** 1.5 * power, dir = Math.sign(S.x - x || 1);
        S.v1 += dir * k * 0.09;
        S.v2 += dir * k * 0.8;
        S.w2 += (Math.random() - 0.5) * k * 0.4;
      }
    },
  });
})();
