// 3DMatrix: caixa de peças do desenho 3D dos poderes. Herda tudo do kit do Relevo (toon, flat, solid, glow, many, group,
// place: src/v4/relevo.js, rlvKit) e soma o que poder precisa: tubo que se mexe, fita, energia, olho, buraco negro,
// tornado. Aqui y é PARA CIMA (o contrário da simulação): K.p([x, y, z]) converte um ponto da simulação.
'use strict';

function mxKit(V) {
  const T = V.T, K = rlvKit(V);
  const col = c => new T.Color(rlvHex(c));
  const shared = new Map();
  // material com relógio próprio: V.clocked recebe o tempo a cada quadro
  const shader = (o, uniforms) => {
    const m = new T.ShaderMaterial(Object.assign({ uniforms, transparent: true, depthWrite: false, fog: false }, o));
    if (uniforms.time) V.clocked.add(m);
    return m;
  };
  return Object.assign(K, {
    col,
    p: a => new T.Vector3(a[0], -a[1], a[2] || 0),
    // geometria guardada e dividida entre entidades (não é descartada quando a entidade some)
    geo(key, build) {
      let g = shared.get(key);
      if (!g) { g = build(T); g.userData.rlvShared = true; shared.set(key, g); }
      return g;
    },
    torus(R, r, seg = 64, rad = 10) { return K.geo(`torus|${R}|${r}|${seg}|${rad}`, () => new T.TorusGeometry(R, r, rad, seg)); },
    ball(r, w = 20, h = 14) { return K.geo(`ball|${r}|${w}`, () => new T.SphereGeometry(r, w, h)); },

    // tubo vivo: n + 1 anéis; set(pontos three [x, y, z] ou Vector3, raios) refaz a malha a cada quadro. o: { rad, ink,
    // emissive, cap: true, colors: (u, a) → [r, g, b] por vértice }
    tube(n, color, o = {}) {
      const rad = o.rad || 10, N = (n + 1) * (rad + 1) + 2;
      const g = new T.BufferGeometry(), pos = new Float32Array(N * 3), nrm = new Float32Array(N * 3), uv = new Float32Array(N * 2), idx = [];
      for (let i = 0; i < n; i++) for (let j = 0; j < rad; j++) {
        const a = i * (rad + 1) + j, b = a + rad + 1;
        idx.push(a, a + 1, b, b, a + 1, b + 1);
      }
      const c0 = N - 2, c1 = N - 1;
      for (let j = 0; j < rad; j++) { idx.push(c0, j + 1, j); idx.push(c1, n * (rad + 1) + j, n * (rad + 1) + j + 1); }
      for (let i = 0; i <= n; i++) for (let j = 0; j <= rad; j++) { const k = (i * (rad + 1) + j) * 2; uv[k] = i / n; uv[k + 1] = j / rad; }
      g.setIndex(idx);
      g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('normal', new T.BufferAttribute(nrm, 3));
      g.setAttribute('uv', new T.BufferAttribute(uv, 2)); g.setAttribute('inkN', g.attributes.normal);
      let mat = o.mat;
      if (o.colors) {
        const cl = new Float32Array(N * 3);
        for (let i = 0; i <= n; i++) for (let j = 0; j <= rad; j++) cl.set(o.colors(i / n, j / rad), (i * (rad + 1) + j) * 3);
        cl.set(o.colors(0, 0), c0 * 3); cl.set(o.colors(1, 0), c1 * 3);
        g.setAttribute('color', new T.BufferAttribute(cl, 3));
        mat = mat || K.toonVC();
      }
      const obj = K.solid(g, color, Object.assign({}, o, { mat: mat || K.toon(color, o) }));
      obj.traverse(q => { q.frustumCulled = false; });
      const t = new T.Vector3(), u = new T.Vector3(), v = new T.Vector3(), a = new T.Vector3(), b = new T.Vector3();
      const get = (P, i, out) => { const q = P[Math.max(0, Math.min(P.length - 1, i))]; return q.isVector3 ? out.copy(q) : out.set(q[0], q[1], q[2]); };
      return { obj, geo: g, set(P, R) {
        const at = i => i * (P.length - 1) / n;
        u.set(0, 0, 1);
        for (let i = 0; i <= n; i++) {
          const k = Math.round(at(i)), r = typeof R === 'number' ? R : R[Math.min(R.length - 1, Math.round(i * (R.length - 1) / n))];
          get(P, k - 1, a); get(P, k + 1, b); t.subVectors(b, a); if (t.lengthSq() < 1e-9) t.set(0, 1, 0); t.normalize();
          // referencial transportado: tira de u o que virou eixo (sem torcer de um anel para o outro)
          u.addScaledVector(t, -u.dot(t)); if (u.lengthSq() < 1e-6) { u.set(1, 0, 0); u.addScaledVector(t, -u.dot(t)); } u.normalize();
          v.crossVectors(t, u); get(P, k, a);
          for (let j = 0; j <= rad; j++) {
            const w = j / rad * TAU, cx = Math.cos(w), sx = Math.sin(w), q = (i * (rad + 1) + j) * 3;
            const nx = u.x * cx + v.x * sx, ny = u.y * cx + v.y * sx, nz = u.z * cx + v.z * sx;
            nrm[q] = nx; nrm[q + 1] = ny; nrm[q + 2] = nz;
            pos[q] = a.x + nx * r; pos[q + 1] = a.y + ny * r; pos[q + 2] = a.z + nz * r;
          }
          if (i === 0 || i === n) {
            const q = (i === 0 ? c0 : c1) * 3, s = i === 0 ? -1 : 1;
            pos[q] = a.x + t.x * r * 0.5 * s; pos[q + 1] = a.y + t.y * r * 0.5 * s; pos[q + 2] = a.z + t.z * r * 0.5 * s;
            nrm[q] = t.x * s; nrm[q + 1] = t.y * s; nrm[q + 2] = t.z * s;
          }
        }
        g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true;
      } };
    },

    // fita de luz em 3D (rastro, corte, fio): n + 1 pontos; set(pontos, larguras, transparências). Vira para a câmera
    ribbon(n, color, o = {}) {
      const g = new T.BufferGeometry(), pos = new Float32Array((n + 1) * 6), al = new Float32Array((n + 1) * 2), uv = new Float32Array((n + 1) * 4), idx = [];
      for (let i = 0; i <= n; i++) { uv.set([i / n, 0, i / n, 1], i * 4); if (i < n) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); }
      g.setIndex(idx); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('al', new T.BufferAttribute(al, 1)); g.setAttribute('uv', new T.BufferAttribute(uv, 2));
      const mat = shader({ vertexShader: MX_RIBBON_VERT, fragmentShader: MX_RIBBON_FRAG, side: T.DoubleSide, blending: o.add === false ? T.NormalBlending : T.AdditiveBlending },
        { color: { value: col(color) }, core: { value: col(o.core || 0xffffff) }, opacity: { value: o.opacity !== undefined ? o.opacity : 1 } });
      const obj = K.place(new T.Mesh(g, mat), o);
      obj.frustumCulled = false;
      const q = (P, i) => { const a = P[Math.max(0, Math.min(P.length - 1, i))]; return a.isVector3 ? [a.x, a.y, a.z] : a; };
      return { obj, mat, set(P, W, A = 1) {
        for (let i = 0; i <= n; i++) {
          const k = Math.round(i * (P.length - 1) / n), a = q(P, k - 1), b = q(P, k + 1), c = q(P, k);
          const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, w = typeof W === 'number' ? W : W[Math.round(i * (W.length - 1) / n)];
          const nx = d < 1e-3 ? 0 : -dy / d * w, ny = d < 1e-3 ? w : dx / d * w;
          pos.set([c[0] - nx, c[1] - ny, c[2], c[0] + nx, c[1] + ny, c[2]], i * 6);
          al[i * 2] = al[i * 2 + 1] = typeof A === 'number' ? A : A[Math.round(i * (A.length - 1) / n)];
        }
        g.attributes.position.needsUpdate = g.attributes.al.needsUpdate = true;
      } };
    },

    // material de energia (borda acesa e faixas correndo). o: { core, power, flow, bands, opacity, solid }
    energy(color, o = {}) {
      return shader({ vertexShader: MX_ENERGY_VERT, fragmentShader: MX_ENERGY_FRAG, side: o.side === 2 ? T.DoubleSide : T.FrontSide, blending: o.solid ? T.NormalBlending : T.AdditiveBlending },
        { color: { value: col(color) }, core: { value: col(o.core || 0xffffff) }, time: { value: 0 }, power: { value: o.power || 2 }, flow: { value: o.flow !== undefined ? o.flow : 1 }, bands: { value: o.bands || 6 }, opacity: { value: o.opacity !== undefined ? o.opacity : 1 } });
    },
    // buraco negro de `size` de lado, sempre de frente. uniforms: open (0..1), tilt, roll, opacity
    hole(size, color, o = {}) {
      const mat = shader({ vertexShader: MX_QUAD_VERT, fragmentShader: MX_HOLE_FRAG, premultipliedAlpha: true, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor },
        { color: { value: col(color) }, hot: { value: col(o.hot || 0xffffff) }, time: { value: 0 }, tilt: { value: o.tilt !== undefined ? o.tilt : 0.3 }, roll: { value: o.roll || 0 }, open: { value: o.open !== undefined ? o.open : 1 }, opacity: { value: 1 } });
      const obj = K.place(new T.Mesh(K.geo('quad', () => new T.PlaneGeometry(1, 1)), mat), Object.assign({}, o, { scale: size }));
      return { obj, u: mat.uniforms, mat };
    },
    // tornado: cascas dentro de cascas. o: { deep, hot, shells, height, rBase, rTop, sway, twist, spin, density }
    vortex(color, o = {}) {
      const obj = K.group(o), shells = o.shells || 3, us = [];
      for (let i = 0; i < shells; i++) {
        const u = {
          color: { value: col(color) }, deep: { value: col(o.deep || 0x101018) }, hot: { value: col(o.hot || 0xffffff) }, time: { value: 0 },
          rBase: { value: o.rBase || 24 }, rTop: { value: o.rTop || 150 }, height: { value: o.height || 420 }, sway: { value: o.sway !== undefined ? o.sway : 26 },
          twist: { value: (o.twist || 5) * (1 + i * 0.25) }, spin: { value: (o.spin || 2.4) * (1 - i * 0.18) }, shell: { value: 1 - i * 0.24 }, pinch: { value: 0 },
          density: { value: o.density || 0.62 }, opacity: { value: (o.opacity || 1) * (1 - i * 0.12) }, flash: { value: 0 },
        };
        const m = new T.Mesh(K.geo('vortex', () => new T.PlaneGeometry(1, 1, 56, 26)), shader({ vertexShader: MX_VORTEX_VERT, fragmentShader: MX_VORTEX_FRAG, side: T.DoubleSide }, u));
        m.frustumCulled = false; m.renderOrder = shells - i;
        obj.add(m); us.push(u);
      }
      return { obj, us, set(vals) { for (const u of us) for (const k in vals) if (k !== 'opacity') u[k].value = vals[k]; if (vals.opacity !== undefined) us.forEach((u, i) => { u.opacity.value = vals.opacity * (1 - i * 0.12); }); } };
    },
    // muitos olhos numa chamada: list = [{ at, rot, scale, lid }]. look(x, y) vira todos; lid(i, v) fecha um
    eyes(list, o = {}) {
      const g = new T.SphereGeometry(1, 16, 12), lids = new Float32Array(list.length);
      const mat = new T.ShaderMaterial({ vertexShader: MX_EYE_VERT, fragmentShader: MX_EYE_FRAG, uniforms: {
        white: { value: col(o.white || 0xf6efe2) }, iris: { value: col(o.iris || 0xd9a441) }, skin: { value: col(o.skin || 0x2a2230) }, pupil: { value: col(o.pupil || 0x0a0810) },
        look: { value: new T.Vector2() }, slit: { value: o.slit || 1 }, opacity: { value: 1 } } });
      list.forEach((e, i) => { lids[i] = e.lid || 0; });
      g.setAttribute('lid', new T.InstancedBufferAttribute(lids, 1));
      const m = new T.InstancedMesh(g, mat, list.length), d = new T.Object3D();
      m.frustumCulled = false;
      const put = (i, e) => { d.position.set(...e.at); d.rotation.set(...(e.rot || [0, 0, 0])); d.scale.setScalar(e.scale || 1); d.updateMatrix(); m.setMatrixAt(i, d.matrix); };
      list.forEach((e, i) => put(i, e));
      K.place(m, o);
      return { obj: m, mat, look(x, y) { mat.uniforms.look.value.set(x, y); }, lid(i, v) { lids[i] = v; g.attributes.lid.needsUpdate = true; }, put(i, e) { put(i, e); m.instanceMatrix.needsUpdate = true; } };
    },
  });
}
