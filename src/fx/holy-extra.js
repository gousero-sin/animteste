// Holy: as TRÊS RODAS DE OLHOS em 3D (só apresentação: lê as entidades 'bhRoda' de src/moves/holy.js).
// Cada roda é um Ofanim: um aro chato de ouro com dois frisos, um segundo aro fino por dentro preso por raios, lâminas em
// volta e olhos engastados. O aro gira; os olhos andam com ele, mas ficam sempre virados para quem olha e seguem o rival.
// Dormindo: ouro pálido, pálpebras caídas, giro lento. Acordada: ouro vivo, as pálpebras se abrem numa onda em volta do aro e
// uma faixa de energia corre nele. A metade de trás sai antes dos lutadores e a da frente depois (a câmera corta em z = 0),
// então o aro passa de verdade por trás e pela frente do corpo.
// Também aqui: o vão do peito (buraco negro pequeno), a auréola partida, a pálpebra do céu no supremo e os menus.
'use strict';

const BH_EYES = [8, 10, 12], BH_SPIN = [0.42, -0.3, 0.2];
const BH_PALE = 0xcdbf9f, BH_GOLD3 = 0xe6ac3c, BH_IRIS3 = [0x3f7fd9, 0xd9493f], BH_EDGE = '255,176,84';

// junta geometrias numa só, com um tom por vértice (o material multiplica pela cor da roda)
function bhMerge(T, parts) {
  const pos = [], nor = [], col = [];
  for (const [geo, shade, m] of parts) {
    const g = geo.index ? geo.toNonIndexed() : geo;
    if (m) g.applyMatrix4(m);
    const P = g.attributes.position, N = g.attributes.normal;
    for (let i = 0; i < P.count; i++) {
      pos.push(P.getX(i), P.getY(i), P.getZ(i)); nor.push(N.getX(i), N.getY(i), N.getZ(i));
      const s = typeof shade === 'function' ? shade(P.getX(i), P.getY(i), P.getZ(i)) : shade;
      col.push(s, s * (0.86 + 0.14 * s), s * (0.7 + 0.3 * s));
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
  return g;
}
function bhWheelGeo(K, i) {
  return K.geo('bhRoda' + i, T => {
    const R = BH_R[i], g = BH_GR[i], w = g * 0.4, h = g * 0.26, parts = [];
    const V = (r, z) => new T.Vector2(r, z), prof = [V(R + w, -h), V(R + w, h), V(R + w * 0.62, h * 1.5), V(R + w * 0.42, h * 0.7), V(R - w * 0.42, h * 0.7), V(R - w * 0.62, h * 1.5), V(R - w, h), V(R - w, -h), V(R - w * 0.62, -h * 1.5), V(R - w * 0.42, -h * 0.7), V(R + w * 0.42, -h * 0.7), V(R + w * 0.62, -h * 1.5), V(R + w, -h)];
    const band = new T.LatheGeometry(prof, 88); band.rotateX(Math.PI / 2);
    parts.push([band, (x, y) => { const d = Math.abs(Math.hypot(x, y) - R) / w; return d < 0.5 ? 0.36 : d < 0.7 ? 1.12 : 0.8; }]);
    // o segundo aro, fino, e os raios que o prendem
    const r2 = R * 0.83, n = BH_EYES[i];
    parts.push([new T.TorusGeometry(r2, g * 0.15, 6, 72), 0.9]);
    const M = new T.Matrix4(), Q = new T.Quaternion(), Z = new T.Vector3(0, 0, 1);
    const radial = (geo, r, a, shade, sx = 1, sz = 1) => { M.compose(new T.Vector3(Math.cos(a) * r, Math.sin(a) * r, 0), Q.setFromAxisAngle(Z, a - Math.PI / 2), new T.Vector3(sx, 1, sz)); parts.push([geo, shade, M.clone()]); };
    for (let k = 0; k < n * 2; k++) { const a = (k + 0.5) / (n * 2) * Math.PI * 2; radial(new T.CylinderGeometry(g * 0.06, g * 0.06, R - w - r2, 5), (R - w + r2) / 2, a, 0.75); }
    // lâminas para fora: compridas entre os olhos, curtas ao lado; na grande, também para dentro
    for (let k = 0; k < n; k++) {
      const a = (k + 0.5) / n * Math.PI * 2, L = g * (i === 0 ? 1.3 : i === 1 ? 1.6 : 1.8);
      radial(new T.ConeGeometry(g * 0.4, L, 4), R + w + L * 0.46, a, 1.06, 1, 0.42);
      if (i === 0) for (const s of [-1, 1]) radial(new T.ConeGeometry(g * 0.25, L * 0.5, 4), R + w + L * 0.23, a + s * g * 1.05 / R, 0.72, 1, 0.42);
      if (i > 0) radial(new T.OctahedronGeometry(g * 0.42), r2, a, 1.05, 0.8, 0.8);
    }
    return bhMerge(T, parts);
  });
}
// uma roda completa. put(pose, giro, k acordada, alvo, piscadas)
function bhRig(K, i, slot, root) {
  const T = K.T, mat = new T.MeshToonMaterial({ color: BH_PALE, gradientMap: MatrixView.gradTex, vertexColors: true });
  mat.emissive = new T.Color(0x5a3206); mat.emissiveIntensity = 0;
  const wheel = K.solid(bhWheelGeo(K, i), 0xffffff, { mat, ink: 1.7, inkColor: 0x140d08, parent: root });
  const en = K.energy(0xffa23c, { core: 0xffb84a, bands: 18 + i * 8, flow: 1.6, power: 2.6, opacity: 0 }), glow = new T.Mesh(K.torus(BH_R[i], BH_GR[i] * 0.6, 72, 8), en);
  wheel.add(glow);
  const n = BH_EYES[i], er = BH_GR[i] * 0.76, list = [];
  for (let k = 0; k < n; k++) list.push({ at: [0, 0, 0], scale: er, lid: 0.8 });
  const shell = K.many(K.ball(1, 14, 10), 0x140d08, list.map(() => ({ at: [0, 0, 0], scale: er * 1.24 })), { mat: bhShellMat(K), ink: false, parent: root });
  const eyes = K.eyes(list, { iris: BH_IRIS3[slot] || BH_IRIS3[0], skin: 0xb98a3a, white: 0xfbf4e6, parent: root });
  shell.traverse(o => { o.frustumCulled = false; });
  // duas brasas, onde a roda acordada corta o plano da luta
  const ember = [0, 1].map(() => [K.glow(0xffa53c, 1, { opacity: 0.8, parent: root }), K.glow(0xfff2cc, 1, { opacity: 0.95, parent: root })]), nrm = new T.Vector3(), zed = new T.Vector3(0, 0, 1);
  const lids = list.map(() => 0.8), gold = K.col(BH_GOLD3), pale = K.col(BH_PALE), v = new T.Vector3(), dummy = new T.Object3D(), inst = shell.userData.mesh || shell.children[0];
  return {
    wheel, mat, eyes, shell, glow, n,
    embers(p, q, s, k, t) {
      nrm.set(0, 0, 1).applyQuaternion(q); const flat = Math.abs(nrm.z) > 0.93 || k < 0.5; nrm.cross(zed).normalize();
      ember.forEach((pair, j) => pair.forEach((g, m) => { g.visible = !flat; if (flat) return; const d = BH_R[i] * s * (j ? -1 : 1); g.position.set(p.x + nrm.x * d, p.y + nrm.y * d, 6 + m); g.scale.setScalar((m ? 26 : 74) * (0.9 + 0.16 * Math.sin(t * 17 + j * 2 + i)) * k); }));
    },
    show(on) { if (!on) for (const pair of ember) for (const g of pair) g.visible = false; wheel.visible = eyes.obj.visible = shell.visible = on; },
    put(p, q, s, spin, k, look, lidOf) {
      wheel.position.copy(p); wheel.quaternion.copy(q); wheel.rotateZ(spin); wheel.scale.setScalar(s);
      mat.color.copy(pale).lerp(gold, k); mat.emissiveIntensity = k * 0.3; en.uniforms.opacity.value = k * 0.2; glow.visible = k > 0.02;
      eyes.look(look[0], look[1]);
      wheel.updateMatrix();
      for (let j = 0; j < n; j++) {
        const a = j / n * Math.PI * 2, r = BH_R[i];
        v.set(Math.cos(a) * r, Math.sin(a) * r, 0).applyMatrix4(wheel.matrix);
        eyes.put(j, { at: [v.x, v.y, v.z], rot: [-look[1] * 0.35, look[0] * 0.45, 0], scale: er * s });
        dummy.position.copy(v); dummy.scale.setScalar(er * 1.24 * s); dummy.updateMatrix(); inst.setMatrixAt(j, dummy.matrix);
        const l = lidOf(j, a); if (Math.abs(l - lids[j]) > 0.01) { lids[j] = l; eyes.lid(j, l); }
      }
      inst.instanceMatrix.needsUpdate = true;
    },
  };
}
function bhShellMat(K) {
  const M = MatrixView.mats; if (!M.has('bhShell')) M.set('bhShell', new K.T.MeshBasicMaterial({ color: 0x140d08, side: K.T.BackSide }));
  return M.get('bhShell');
}
// pálpebra de cada olho: dorme quase fechado (um ou outro espia), acorda numa onda, pisca de vez em quando
function bhLid(st, i, j, a) {
  const w = st.w[i], n = BH_EYES[i], peek = (Math.sin(st.t * 0.37 + j * 2.4 + i) > 0.93 ? 0.45 : 0.84), wave = clamp(w.k * 1.7 - j / n * 0.7, 0, 1);
  const bl = (st.t * 0.6 + j * 0.37 + i * 1.3) % 5, blink = bl < 0.14 ? 1 - Math.abs(bl - 0.07) / 0.07 : 0;
  void a;
  return clamp(lerp(peek, 0.02, wave) + blink * wave, 0, 1);
}

// ---------- estado comum das três ----------
function bhRodasBuild(K, slot, root, only) {
  const w = [0, 1, 2].map(i => ({ k: 0, spin: i * 0.7, was: null, now: null, rig: only === undefined || only === i ? bhRig(K, i, slot, root) : null }));
  return { K, w, t: 0, look: [0.4, 0] };
}
// parado nos menus: as três na frente do peito, balançando devagar; uma acorda por vez
function bhMenuPose(S, i, t) {
  const f = Math.sign(S.face) || 1, n = S.neck, h = S.hip, th = [18, 62, -22][i] + Math.sin(t * 0.35 + i * 2) * 9;
  return { x: (n[0] + h[0]) / 2 + f * 2, y: lerp(h[1], n[1], 0.6), z: 0, rx: BH_FI[i] + Math.sin(t * 0.27 + i) * 0.1, ry: Math.sin(t * 0.22 + i * 1.7) * 0.1, rz: -th * DEG * f, s: 1 };
}

mxActor('bhRoda', {
  // com WebGL a brasa do corte é da própria roda (bhEmbers): o risco de luz padrão, com o aro inteiro no plano, tapava o corpo
  get mark() { return MatrixView.active() ? null : BH_EDGE; },
  free: true, end: 0.05,
  build(K, E, F) { return E.guest ? bhRodasBuild(K, F.slot, MatrixView.cur.root, E.i) : null; },
  step(st, E, c) { if (st && st.w) bhRodaStep(st, E.i, E, c.M.fighters[E.slot], c); },
  pose(st, E, c) { if (st && st.w) bhRodaPose(st, E.i, c.alpha); },
  // sem WebGL: os dois aros e um traço por olho aberto
  wire(E, M) {
    const c = [E.x, E.y, E.z], Q = mxEuler(E.rx, E.ry, E.rz), r = BH_R[E.i] * E.s, F = M.fighters[E.slot], on = F.bhW && (F.bhW[E.i].on > 0 || E.mode !== 'orbit'), out = [mxRingPts(c, Q, r, 40)];
    if (on) { const n = BH_EYES[E.i]; for (let k = 0; k < n; k++) { const a = k / n * MG_TAU + E.t * 0.03; out.push([0.92, 1.1].map(q => mxAt(c, Q, [mgCos(a) * r * q, mgSin(a) * r * q, 0]))); } }
    return out;
  },
});
function bhRodaStep(st, i, E, F, c) {
  const w = st.w[i], O = c.M && c.M.fighters[1 - F.slot], live = F.bhW && F.bhW[i], on = live && (live.on > 0 || (E.mode && E.mode !== 'orbit'));
  if (i === 0 || st.w.filter(q => q.rig).length === 1) st.t += c.dt;
  // dormindo não corta: quando alguém luta de perto ela recua inteira para trás do corpo e deixa ver os golpes
  const near = O && Math.abs(O.x - F.x) < 230, busy = F.st !== 'idle' && F.st !== 'walk' && F.st !== 'crouch' && F.st !== 'win';
  w.back = (w.back || 0) + ((near || busy ? 1 : 0) * (on ? 0 : 1) - (w.back || 0)) * (on ? 0.4 : 0.22);
  w.hot = on && MXK.bhRoda.active ? !!MXK.bhRoda.active(E, c.M) : on;
  w.k += ((on ? (live.on > 0 && live.on < 40 && live.on % 10 < 4 ? 0.45 : 1) : 0) - w.k) * (on ? 0.16 : 0.07);
  w.spin += BH_SPIN[i] * c.dt * (1 + w.k * 3.4 + (E.mode === 'script' || (E.mode && E.mode !== 'orbit') ? 9 : 0));
  const p = MatrixView.poseOf(E);
  w.was = w.now && w.now.p.distanceTo(p.p) < 400 ? w.now : p; w.now = p;
  if (O) { const dx = O.x - E.x, dy = -(O.y - 100 - E.y), d = Math.max(90, Math.hypot(dx, dy)); st.look[0] += (dx / d * 0.62 - st.look[0]) * 0.05; st.look[1] += (dy / d * 0.5 - st.look[1]) * 0.05; }
}
const bhTmp = { p: null, q: null };
function bhRodaPose(st, i, alpha, grow = 1) {
  const w = st.w[i]; if (!w.now || !w.rig) return;
  const T = st.K.T, p = bhTmp.p || (bhTmp.p = new T.Vector3()), q = bhTmp.q || (bhTmp.q = new T.Quaternion());
  p.lerpVectors(w.was.p, w.now.p, alpha); q.slerpQuaternions(w.was.q, w.now.q, alpha);
  const back = w.back || 0, s = lerp(w.was.s, w.now.s, alpha) * grow * (1 - 0.1 * back);
  p.z -= BH_R[i] * 1.02 * back;
  w.rig.show(true); w.rig.embers(p, q, s, w.hot ? w.k : 0, st.t);
  w.rig.put(p, q, s, w.spin, w.k, st.look, (j, a) => bhLid(st, i, j, a));
}

// ---------- auréola partida ----------
function bhHalo3D(K, root) {
  const g = K.group({ parent: root }), T = K.T, arc = (r, t, a0, a1) => { const m = K.solid(K.geo(`bhAro|${r}|${a0}`, () => new T.TorusGeometry(r, t, 8, 40, a1 - a0)), BH_GOLD3, { ink: 1.7, inkColor: 0x140d08, emissive: 0x5a3206, emissiveI: 0.5, parent: g }); m.rotation.z = a0; return m; };
  arc(23, 2.6, 0.5, 5.2);
  const bits = [arc(23, 2.6, 5.45, 5.75), arc(23, 2.6, 0.02, 0.2)];
  return { g, bits };
}

mxBody('holy', {
  build(K, F) {
    const root = MatrixView.cur.root, st = bhRodasBuild(K, F && F.slot === 1 ? 1 : 0, root);
    st.halo = bhHalo3D(K, root);
    st.hole = K.hole(46, 0xff8a3a, { hot: 0xfff0c8, tilt: 0.34, roll: -0.35, parent: root });
    st.menuT = Math.random() * 20; st.holeK = 1;
    if (typeof bhSkyBuild === 'function') st.sky = () => st.skyO || (st.skyO = bhSkyBuild(K, root));
    return st;
  },
  step(st, F, c) {
    const M = c.M;
    st.halo.t = (st.halo.t || 0) + c.dt;
    if (!M) {
      st.menuT += c.dt; st.t += c.dt; st.menu = true;
      for (let i = 0; i < 3; i++) { const w = st.w[i], on = Math.floor(st.menuT / 3.2) % 4 >= i + 1 ? 1 : 0; w.k += (on - w.k) * 0.08; w.spin += BH_SPIN[i] * c.dt * (1 + w.k * 2.4); }
      return;
    }
    st.menu = false;
    const cine = M.cine && M.cine.id === 'bhCeu' && M.cine.a === F.slot ? M.cine : null;
    st.cine = cine;
    for (const E of mxAll(M)) if (!E.dead && E.kind === 'bhRoda' && E.slot === F.slot && !E.guest) { if (!cine) bhRodaStep(st, E.i, E, F, c); }
    if (cine && typeof bhSkyStep === 'function') bhSkyStep(st, F, c, cine);
    else if (st.skyO) bhSkyOff(st);
  },
  pose(st, F, S, c) {
    const f = Math.sign(S.face) || 1, fr = bhFrameOf(S);
    if (st.menu) for (let i = 0; i < 3; i++) { const p = MatrixView.poseOf(bhMenuPose(S, i, st.menuT)); st.w[i].was = st.w[i].now = p; st.look[0] = 0.4 * f; st.look[1] = Math.sin(st.menuT * 0.5) * 0.15; bhRodaPose(st, i, 1, 0.84); } else for (let i = 0; i < 3; i++) if (st.w[i].now) bhRodaPose(st, i, c.alpha);
    // auréola: um palmo atrás do alto da cabeça, deitada, girando devagar
    let ux = S.head[0] - S.neck[0], uy = S.head[1] - S.neck[1]; const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
    const h = st.halo, t = h.t || 0;
    h.g.position.set(S.head[0] + ux * S.R.hr * 2 - f * 5, -(S.head[1] + uy * S.R.hr * 2) + Math.sin(t * 1.6) * 1.5, 0);
    h.g.rotation.set(-1.18, 0, 0); h.g.rotateZ(t * 0.35); h.g.rotation.y += Math.atan2(ux, -uy) * -0.6;
    h.bits.forEach((b, i) => { b.position.set(Math.cos(i ? 0.1 : 5.6) * 3 * (1 + Math.sin(t * 2 + i)), Math.sin(i ? 0.1 : 5.6) * 3, Math.sin(t * 1.4 + i * 2) * 2); });
    // o vão: apaga quando a mão ou o cotovelo passa na frente dele
    const c0 = bhHoleAt(S, fr), near = Math.min(Math.hypot(S.hF[0] - c0[0], S.hF[1] - c0[1]), Math.hypot(S.eF[0] - c0[0], S.eF[1] - c0[1]) + 6), g = S.P[PX.glow] || 0;
    st.holeK += (clamp((near - 13) / 8, 0, 1) - st.holeK) * 0.4;
    st.hole.obj.position.set(c0[0], -c0[1], 24); st.hole.obj.scale.setScalar(Math.max(0.01, 40 * (1 + g * 0.35) * st.holeK)); st.hole.u.opacity.value = 1;
    const gone = typeof bhGone === 'function' && st.menu !== true ? bhGone({ extra: { F } }) : 1;
    h.g.visible = gone > 0.5; st.hole.obj.visible = gone > 0.5 && !(F && /ko|down/i.test(F.st || '') && false);
    if (st.cine && typeof bhSkyPose === 'function') bhSkyPose(st, F, S, c);
  },
});

// ---------- peças 3D soltas ----------
// um aro de luz no plano da roda (i, th) que cresce e some
mxFx('bhPulse', {
  life: 0.34,
  build(K, o) {
    const T = K.T, en = K.energy(o.color || 0xffb84a, { core: 0xffe2a0, bands: 26, flow: 2.4, power: 1.8, opacity: 0.6, side: 2 }), m = new T.Mesh(K.geo('bhPulso', () => new T.TorusGeometry(1, 0.035, 8, 80)), en);
    MatrixView.cur.root.add(m); m.scale.setScalar(o.r || 90); m.rotation.copy(new T.Euler(0, 0, 0)); m.quaternion.copy(MatrixView.poseOf({ x: 0, y: 0, z: 0, rx: o.i !== undefined ? BH_FI[o.i] : 1.2, ry: 0, rz: -(o.th || 0) * DEG, s: 1 }).q);
    return { m, en };
  },
  step(st, u, c, o) { st.m.scale.setScalar((o.r || 90) * (1 + (o.grow || 0) * Ease.o(u))); st.en.uniforms.opacity.value = 0.32 * (1 - u * u); },
});
// a boca do vão: um buraco negro que abre e fecha
mxFx('bhMaw', {
  life: 0.4,
  build(K, o) { const h = K.hole(1, 0xff8a3a, { hot: 0xfff0c8, tilt: 0.36, roll: -0.3, parent: MatrixView.cur.root }); h.obj.scale.setScalar(0.01); void o; return h; },
  step(h, u, c, o) { const k = u < 0.3 ? Ease.o(u / 0.3) : 1 - Ease.i2((u - 0.3) / 0.7); h.obj.scale.setScalar(Math.max(0.01, (o.s || 230) * k)); h.u.roll.value = -0.3 + u * 1.6; },
});
