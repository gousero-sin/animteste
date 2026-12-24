// Relevo 3D dos elementos fixos novos (só apresentação; a simulação está em src/engine/fixos-novos.js). Para cada
// cenário com zona nova, embrulha a ficha do Relevo dele (src/relevo/<id>.js) sem mexer nela: o build monta os modelos
// do Blender (tools/relevo/pecas/fixos.py) nas posições das zonas, e o step segue o estado da simulação lido em
// G.M.fixS (o para-raios acende no aviso, a biruta vira e infla na rajada, o cano do canhão recua no tiro, a esteira
// anda no sentido dela, a alavanca vira, o espelho racha). Nada daqui volta para a simulação.
// Carrega depois de todas as fichas de src/relevo/ (o embrulho precisa da ficha pronta).
'use strict';

(() => {
  if (typeof Relevo === 'undefined' || typeof fxnExtraZones !== 'function') return;

  const Z_LANE = -50;              // profundidade das peças na faixa da luta (atrás dos lutadores, no mesmo plano)
  const BOLT_TOP = 1500;           // de onde o raio desce
  const BALL_Y = typeof FXN_CANHAO === 'object' ? -FXN_CANHAO.y : 70;   // altura da bala (y da simulação é negativo para cima)
  const LOOKS = {
    // cores do véu do portal e das runas, por cenário
    'portal-fenda': { dark: [34, 10, 60], veil: [170, 90, 255], core: [236, 210, 255], tint: null, light: null },
    'portal-anel': { dark: [64, 20, 8], veil: [255, 150, 70], core: [255, 232, 200], tint: [214, 196, 186], light: [255, 170, 100] },
    'gravidade-pilar': { motes: [150, 232, 255], tint: null, light: null },
    'gravidade-rocha': { motes: [255, 186, 120], tint: [226, 200, 186], light: [255, 180, 110] },
  };

  const fixOf = (G, f0) => {
    const S = G && G.M && G.M.fixS;
    if (!S) return null;
    return S.list.find(f => f.type === f0.type && f.x0 === f0.x0) || null;
  };
  const ease = (a, b, k) => a + (b - a) * k;

  // ---------- montagem por tipo ----------
  function buildRaio(R, z) {
    const cx = (z.x0 + z.x1) / 2, at = [cx, 0, Z_LANE - 30];
    const g = R.model('para-raios', { at, scale: 1 });
    const glow = R.glow([170, 210, 255], 120, { at: [cx, 492, at[2]], opacity: 0 });
    const ring = R.solid(new R.T.RingGeometry(0.86, 1, 40), [170, 210, 255], { at: [cx, 2, at[2] + 30], rot: [-Math.PI / 2, 0, 0], mat: R.flat([150, 200, 255], { add: true, opacity: 0.0001, side: 2 }), ink: false });
    ring.children[0].material = ring.children[0].material.clone();
    ring.children[0].material.opacity = 0;
    const bolt = boltMesh(R);
    return { type: 'raio', z, g, glow, ring, bolt, boltT: 0, r: 150 };
  }

  // raio: tira zigue-zague de quads chapados (aditivo), refeita a cada descarga
  function boltMesh(R) {
    const T = R.T, n = 14;
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 6 * 3), 3));
    const mat = new T.MeshBasicMaterial({ color: 0xdfe8ff, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide });
    const mesh = new T.Mesh(geo, mat);
    mesh.frustumCulled = false;
    const grp = R.group({ at: [0, 0, 0] });
    grp.add(mesh);
    return { mesh, n };
  }

  function shapeBolt(b, x, yTop, yBot, z) {
    const P = b.mesh.geometry.attributes.position, n = b.n;
    let px = x + (Math.random() - 0.5) * 200, py = yTop;
    for (let i = 0; i < n; i++) {
      const k = (i + 1) / n;
      const nx = i === n - 1 ? x : x + (Math.random() - 0.5) * 120 * (1 - k * 0.7), ny = yTop + (yBot - yTop) * k;
      const w = 9 * (1 - k * 0.5);
      const q = [[px - w, py], [px + w, py], [nx + w, ny], [px - w, py], [nx + w, ny], [nx - w, ny]];
      q.forEach(([qx, qy], j) => P.setXYZ(i * 6 + j, qx, qy, z));
      px = nx; py = ny;
    }
    P.needsUpdate = true;
  }

  function buildVento(R, z, st) {
    const x = typeof z.at === 'number' ? z.at : 700, at = [x, 0, -320];
    const mast = R.model('biruta-mastro', { at });
    const piv = R.group({ at: [x, 300, at[2]] });
    const sock = R.model('biruta-manga', { parent: piv });
    return { type: 'vento', z, mast, piv, sock, yaw: Math.PI, lift: 0, grass: st && st.grassMat ? st.grassMat.userData.u : null };
  }

  function buildCanhao(R, z) {
    const cx = (z.x0 + z.x1) / 2, dir = z.dir === 1 ? 1 : -1;
    const root = R.group({ at: [cx, 0, Z_LANE + 10], rot: [0, dir < 0 ? Math.PI : 0, 0] });
    R.model('canhao-carreta', { parent: root });
    const barrel = R.group({ parent: root, at: [0, 68, 0] });
    R.model('canhao-cano', { parent: barrel });
    const fuse = R.glow([255, 190, 90], 46, { parent: root, at: [-52, 82, 0], opacity: 0 });
    const ball = R.solid(new R.T.SphereGeometry(20, 14, 10), [40, 40, 46], { at: [cx, BALL_Y, Z_LANE + 10], ink: 1.2 });
    ball.visible = false;
    return { type: 'canhao', z, root, barrel, fuse, ball, dir, recoil: 0, lastN: 0 };
  }

  function buildPortal(R, z) {
    const cx = (z.x0 + z.x1) / 2, L = LOOKS[z.look] || LOOKS['portal-fenda'];
    const at = [cx, 0, Z_LANE - 10];
    const g = R.model('portal-arco', { at, scale: 0.92, tint: L.tint || undefined, lightTint: L.light || undefined });
    const T = R.T;
    // véu: fundo escuro (a fenda), a cor do portal e o miolo claro, um dentro do outro, ondulando de leve
    const SIZES = [[56, 122], [46, 108], [26, 80]], OPA = [0.82, 0.55, 0.4];
    const veils = [L.dark, L.veil, L.core].map((c, i) => {
      const m = new T.MeshBasicMaterial({ color: (c[0] << 16) | (c[1] << 8) | c[2], transparent: true, opacity: OPA[i], depthWrite: false, side: T.DoubleSide });
      if (i) m.blending = T.AdditiveBlending;
      const mesh = new T.Mesh(new T.CircleGeometry(1, 40), m);
      const grp = R.group({ at: [cx, 120, at[2] + 2 + i * 1.5] });
      grp.add(mesh);
      mesh.scale.set(SIZES[i][0], SIZES[i][1], 1);
      return { mesh, grp, base: SIZES[i], opa: OPA[i], ph: i * 1.7 };
    });
    const glow = R.glow(L.veil, 220, { at: [cx, 130, at[2] + 8], opacity: 0.35 });
    return { type: 'portal', z, g, veils, glow, pulse: 0 };
  }

  function buildEspelho(R, z) {
    const cx = (z.x0 + z.x1) / 2, T = R.T, at = [cx, 0, Z_LANE - 20];
    if (z.look === 'cristal') {
      const g = R.model('cristal-refletor', { at, scale: 0.95 });
      const glow = R.glow([200, 160, 255], 160, { at: [cx, 150, at[2] + 6], opacity: 0.25 });
      const cracks = crackLines(R, cx, 30, 250, at[2] + 14, 30);
      return { type: 'espelho', z, g, glass: null, glow, cracks };
    }
    const g = R.model('espelho-moldura', { at, scale: 0.95 });
    const gm = new T.MeshToonMaterial({ color: 0xc8d6e6, gradientMap: R.toon(0xffffff).gradientMap, transparent: true, opacity: 0.9 });
    const glass = R.solid(new T.PlaneGeometry(92, 196), [200, 214, 230], { at: [cx, 40 * 0.95 + 98 * 0.95, at[2] + 1], scale: 0.95, mat: gm, ink: false });
    const cracks = crackLines(R, cx, 50, 220, at[2] + 3, 44);
    return { type: 'espelho', z, g, glass, cracks };
  }

  // rachaduras: três conjuntos de linhas (um por golpe), aparecendo um de cada vez
  function crackLines(R, cx, y0, y1, z, w) {
    const T = R.T, sets = [];
    let seed = Math.round(cx) * 13 + 7;
    const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    for (let s = 0; s < 3; s++) {
      const pts = [];
      const ox = cx + (rnd() - 0.5) * w, oy = y0 + (y1 - y0) * (0.3 + rnd() * 0.4);
      for (let k = 0; k < 6 + s * 2; k++) {
        const a = rnd() * Math.PI * 2;
        let x = ox, y = oy;
        for (let j = 0; j < 3; j++) {
          const L = 14 + rnd() * 26;
          const nx = clampN(x + Math.cos(a + (rnd() - 0.5) * 0.8) * L, cx - w, cx + w), ny = clampN(y + Math.sin(a + (rnd() - 0.5) * 0.8) * L, y0, y1);
          pts.push(x, y, z, nx, ny, z);
          x = nx; y = ny;
        }
      }
      const geo = new T.BufferGeometry();
      geo.setAttribute('position', new T.Float32BufferAttribute(pts, 3));
      const line = new T.LineSegments(geo, new T.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9 }));
      const grp = R.group({ at: [0, 0, 0] });
      grp.add(line);
      line.visible = false;
      sets.push(line);
    }
    return sets;
  }
  function clampN(v, a, b) { return v < a ? a : v > b ? b : v; }

  function buildAreia(R, z) {
    const cx = (z.x0 + z.x1) / 2, w = z.x1 - z.x0, T = R.T, at = [cx, 0, Z_LANE + 10];
    const g = R.model('areia-borda', { at, scale: [w / 300, 1, 1] });
    const disc = R.solid(new T.CircleGeometry(1, 40), [200, 162, 104], { at: [cx, 1, at[2]], rot: [-Math.PI / 2, 0, 0], scale: [w * 0.5, 66, 1], ink: false });
    // espiral escura que gira mais rápido quando alguém afunda
    const sp = new T.BufferGeometry(), pts = [];
    for (let a = 0; a < 3; a++) for (let i = 0; i < 40; i++) {
      const t0 = i / 40, t1 = (i + 1) / 40;
      const p = t => { const r = 1 - t, q = a * 2.094 + t * 7; return [Math.cos(q) * r, Math.sin(q) * r]; };
      const [x0, y0] = p(t0), [x1, y1] = p(t1);
      pts.push(x0, y0, 0, x1, y1, 0);
    }
    sp.setAttribute('position', new T.Float32BufferAttribute(pts, 3));
    const swirl = new T.LineSegments(sp, new T.LineBasicMaterial({ color: 0x7a5a32, transparent: true, opacity: 0.8 }));
    const sg = R.group({ at: [cx, 2, at[2]], rot: [-Math.PI / 2, 0, 0] });
    sg.add(swirl);
    swirl.scale.set(w * 0.46, 60, 1);
    return { type: 'areia', z, g, disc, swirl, spin: 0 };
  }

  function buildGravidade(R, z) {
    const L = LOOKS[z.look] || LOOKS['gravidade-pilar'], T = R.T;
    const pyl = [z.x0, z.x1].map(x => R.model('gravidade-pilar', { at: [x, 0, Z_LANE - 40], scale: 0.85, tint: L.tint || undefined, lightTint: L.light || undefined }));
    const motes = [];
    for (let i = 0; i < 36; i++) motes.push({ x: z.x0 + Math.random() * (z.x1 - z.x0), y: Math.random() * 420, zz: Z_LANE - 60 + Math.random() * 40, v: 14 + Math.random() * 22, s: 2 + Math.random() * 3 });
    const many = R.many(new T.SphereGeometry(1, 6, 4), L.motes, motes.map(m => ({ at: [m.x, m.y, m.zz], scale: m.s })), { mat: R.flat(L.motes, { add: true, opacity: 0.7 }), ink: false });
    const mesh = many.children.find(o => o.isInstancedMesh);
    if (mesh) mesh.frustumCulled = false;
    return { type: 'gravidade', z, pyl, motes, mesh };
  }

  function buildGelo(R, z) {
    const cx = (z.x0 + z.x1) / 2, w = z.x1 - z.x0;
    const g = R.model('gelo-placa', { at: [cx, 0, Z_LANE + 20], scale: [w / 344, 1, 0.9] });
    const glint = R.glow([230, 246, 255], 70, { at: [cx - w * 0.3, 8, Z_LANE + 30], opacity: 0.5 });
    return { type: 'gelo', z, g, glint };
  }

  function buildEsteira(R, z) {
    const cx = (z.x0 + z.x1) / 2, w = z.x1 - z.x0, T = R.T, zz = Z_LANE + 6, y0 = -36;
    const body = R.model('esteira-corpo', { at: [cx, y0, zz], scale: [w / 300, 1, 1] });
    const dir = z.dir === 1 ? 1 : -1;
    const mx = typeof z.motor === 'number' ? z.motor : (dir < 0 ? z.x1 + 30 : z.x0 - 30);
    const motor = R.group({ at: [mx, 0, zz] });
    R.model('esteira-motor', { parent: motor });
    // lona e taliscas: a lona é um plano escuro; as taliscas andam (uma só chamada)
    R.solid(new T.BoxGeometry(w - 6, 3, 60), [44, 40, 38], { at: [cx, y0 + 41, zz], ink: 1 });
    const n = 22, slats = [];
    for (let i = 0; i < n; i++) slats.push({ u: i / n });
    const many = R.many(new T.BoxGeometry(5, 2.5, 58), [70, 64, 58], slats.map(() => ({ at: [cx, y0 + 44, zz] })), { ink: false });
    const mesh = many.children.find(o => o.isInstancedMesh);
    if (mesh) mesh.frustumCulled = false;
    return { type: 'esteira', z, body, motor, mesh, slats, w, cx, y: y0 + 44, zz, shake: 0, wheel: 0 };
  }

  function buildAlavanca(R, z) {
    const cx = (z.x0 + z.x1) / 2, at = [cx, 0, Z_LANE + 4];
    R.model('alavanca-base', { at });
    const arm = R.group({ at: [cx, 40, at[2]] });
    R.model('alavanca-braco', { parent: arm });
    arm.rotation.z = 0.6;
    return { type: 'alavanca', z, arm, a: 0.6 };
  }

  function buildComporta(R, z) {
    const cx = (z.x0 + z.x1) / 2, T = R.T, at = [cx, 0, Z_LANE + 20];
    R.model('comporta', { at, scale: [(z.x1 - z.x0) / 150, 1, 1] });
    const jm = new T.MeshBasicMaterial({ color: 0xd8f0ff, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false });
    const jet = new T.Mesh(new T.CylinderGeometry(0.8, 1, 1, 16, 1, true), jm);
    const jg = R.group({ at: [cx, 0, at[2]] });
    jg.add(jet);
    jet.frustumCulled = false;
    const glow = R.glow([170, 220, 255], 160, { at: [cx, 10, at[2] + 8], opacity: 0 });
    return { type: 'comporta', z, jet, glow, w: z.x1 - z.x0 };
  }

  const BUILD = { raio: buildRaio, vento: buildVento, canhao: buildCanhao, portal: buildPortal, espelho: buildEspelho, areia: buildAreia,
    gravidade: buildGravidade, gelo: buildGelo, esteira: buildEsteira, alavanca: buildAlavanca, comporta: buildComporta };

  // ---------- passo: segue a simulação ----------
  function stepPiece(R, p, f, dt, t) {
    if (p.type === 'raio') {
      const wait = f ? f.next - f.t : 999;
      const warn = f && wait <= f.warn ? 1 - wait / f.warn : 0;
      const flick = warn > 0 ? 0.6 + 0.4 * Math.sin(t * (12 + warn * 30)) : 0;
      p.glow.material.opacity = warn * 0.9 * flick;
      p.glow.scale.setScalar(80 + warn * 160);
      const rm = p.ring.children[0].material;
      rm.opacity = warn * 0.45 * flick;
      p.ring.scale.set(p.r, p.r * 0.35, 1);
      if (p.boltT > 0) {
        p.boltT -= dt;
        p.bolt.mesh.material.opacity = Math.max(0, p.boltT / 0.3) * (Math.sin(t * 80) > -0.3 ? 1 : 0.3);
      } else p.bolt.mesh.material.opacity = 0;
      return;
    }
    if (p.type === 'vento') {
      const st = f ? f.st : 0, dir = f ? (f.cur || f.dir) : -1;
      const wait = f ? f.next - f.t : 999;
      const warn = f && st === 0 && wait <= f.warn ? 1 - wait / f.warn : 0;
      const k = st === 1 ? f.k : warn * 0.35;
      const yaw = dir > 0 ? 0 : Math.PI;
      p.yaw = ease(p.yaw, yaw, Math.min(1, dt * 3));
      p.lift = ease(p.lift, k, Math.min(1, dt * 4));
      p.piv.rotation.set(0, p.yaw + Math.sin(t * 7) * 0.08 * p.lift, -1.25 * (1 - p.lift) + Math.sin(t * 11) * 0.05 * p.lift);
      p.sock.scale.set(0.75 + p.lift * 0.25, 0.8 + p.lift * 0.2, 0.8 + p.lift * 0.2);
      if (p.grass) p.grass.uWind.value = ease(p.grass.uWind.value, st === 1 ? dir * 1.15 * f.k : -0.45, Math.min(1, dt * 3));
      return;
    }
    if (p.type === 'canhao') {
      if (f && f.n !== p.lastN) { p.lastN = f.n; p.recoil = 1; }
      p.recoil = Math.max(0, p.recoil - dt * 1.4);
      const r = p.recoil;
      p.barrel.position.x = -26 * Math.sin(Math.min(1, r * 1.6) * Math.PI / 2) * (r > 0.6 ? 1 : r / 0.6);
      p.barrel.rotation.z = 0.06 * r;
      const lit = f && f.st === 1;
      p.fuse.material.opacity = lit ? 0.6 + 0.4 * Math.sin(t * 40) : 0;
      p.fuse.scale.setScalar(lit ? 30 + 20 * Math.random() : 1);
      p.ball.visible = !!(f && f.st === 2);
      if (p.ball.visible) { p.ball.position.x = f.bx; p.ball.rotation.z -= dt * 12 * p.dir; }
      return;
    }
    if (p.type === 'portal') {
      p.pulse = Math.max(0, p.pulse - dt * 2.5);
      for (const v of p.veils) {
        v.grp.rotation.z = Math.sin(t * 1.3 + v.ph) * 0.05;
        const k = 1 + Math.sin(t * 2.3 + v.ph) * 0.035 + p.pulse * 0.2;
        v.mesh.scale.set(v.base[0] * k, v.base[1] * (2 - k), 1);
        v.mesh.material.opacity = Math.min(1, v.opa + p.pulse * 0.35);
      }
      p.glow.material.opacity = 0.3 + p.pulse * 0.5 + Math.sin(t * 3) * 0.05;
      return;
    }
    if (p.type === 'espelho') {
      const cracks = f ? (f.st === 1 ? 3 : f.cracks) : 0, broke = f && f.st === 1;
      p.cracks.forEach((L, i) => { L.visible = !broke && i < cracks; });
      if (p.glass) p.glass.visible = !broke;
      if (p.glow) p.glow.material.opacity = broke ? 0 : 0.22 + Math.sin(t * 2) * 0.06;
      if (!p.glass) p.g.scale.y = ease(p.g.scale.y, broke ? 0.4 : 0.95, Math.min(1, dt * 6));
      return;
    }
    if (p.type === 'areia') {
      const sink = f ? Math.max(f.sink[0], f.sink[1]) : 0;
      p.spin += dt * (0.4 + sink * 2.6);
      p.swirl.parent.rotation.z = p.spin;
      return;
    }
    if (p.type === 'gravidade') {
      p.motes.forEach((m, i) => {
        m.y += m.v * dt; if (m.y > 440) m.y = 0;
        const d = p.mesh;
        if (!d) return;
        const o = tmpObj(R);
        o.position.set(m.x + Math.sin(t * 0.7 + i) * 6, m.y, m.zz); o.scale.setScalar(m.s); o.updateMatrix();
        d.setMatrixAt(i, o.matrix);
      });
      if (p.mesh) p.mesh.instanceMatrix.needsUpdate = true;
      return;
    }
    if (p.type === 'esteira') {
      const dir = f ? f.dir : (p.z.dir === 1 ? 1 : -1);
      p.shake = Math.max(0, p.shake - dt * 3);
      const span = p.w - 10, speed = 120 / span;
      p.slats.forEach((s, i) => {
        s.u = (s.u + dir * speed * dt + 1) % 1;
        const o = tmpObj(R);
        o.position.set(p.cx - span / 2 + s.u * span, p.y, p.zz); o.rotation.set(0, 0, 0); o.scale.setScalar(1); o.updateMatrix();
        p.mesh && p.mesh.setMatrixAt(i, o.matrix);
      });
      if (p.mesh) p.mesh.instanceMatrix.needsUpdate = true;
      p.motor.position.y = Math.sin(t * 50) * (0.6 + p.shake * 3);
      return;
    }
    if (p.type === 'alavanca') {
      const want = f && f.on ? -0.6 : 0.6;
      p.a = ease(p.a, want, Math.min(1, dt * 14));
      p.arm.rotation.z = p.a;
      return;
    }
    if (p.type === 'comporta') {
      const st = f ? f.st : 0;
      const warn = st === 1 ? Math.min(1, f.t / 54) : 0;
      const on = st === 2 ? 1 - f.t / 36 * 0.4 : 0;
      p.glow.material.opacity = warn * (0.5 + 0.5 * Math.sin(t * 30)) * 0.8 + on * 0.6;
      p.jet.material.opacity = on * 0.75;
      const h = on ? 300 + Math.sin(t * 40) * 20 : 1;
      p.jet.scale.set(p.w * 0.42, h, 22);
      p.jet.position.y = h / 2;
    }
  }

  let TMP = null;
  function tmpObj(R) { return TMP || (TMP = new R.T.Object3D()); }

  // ---------- eventos da simulação ----------
  function onFix(R, S, e, G) {
    for (const p of S.pieces) {
      const z = p.z;
      if (p.type === 'raio' && e.type === 'fixBolt' && e.x === (z.x0 + z.x1) / 2) {
        shapeBolt(p.bolt, e.x, BOLT_TOP, 500, Z_LANE - 30);
        p.boltT = 0.32;
        R.flash(e.x, 520, [190, 214, 255], 14, 0.45);
        R.push(e.x, 80, 520, 700);
      }
      if (p.type === 'raio' && e.type === 'fixShock' && e.metal) R.flash(e.x, 150, [190, 214, 255], 6, 0.3);
      if (p.type === 'portal' && e.type === 'fixPortal') {
        const cx = (z.x0 + z.x1) / 2;
        if (Math.abs(e.x - cx) < 120 || Math.abs(e.tx - cx) < 120) { p.pulse = 1; R.flash(cx, 130, (LOOKS[z.look] || LOOKS['portal-fenda']).veil, 4, 0.35); }
      }
      if (p.type === 'canhao' && e.type === 'fixCannonFire') { R.flash(e.x, 80, [255, 200, 130], 10, 0.3); R.push(e.x, 80, 500, 800); }
      if (p.type === 'canhao' && e.type === 'fixCannonHit' && !e.block) R.push(e.x, 80, 300, 600);
      if (p.type === 'esteira' && e.type === 'fixBeltFlip') p.shake = 1;
      if (p.type === 'gravidade' && e.type === 'fixFloat') R.flash(e.x, 160 - (e.y || 0), (LOOKS[z.look] || LOOKS['gravidade-pilar']).motes, 2, 0.4);
      if (p.type === 'comporta' && e.type === 'fixGateBlast') { R.push((z.x0 + z.x1) / 2, 100, 400, 700); R.flash((z.x0 + z.x1) / 2, 120, [190, 230, 255], 4, 0.4); }
      if (p.type === 'espelho' && (e.type === 'fixMirror' || e.type === 'fixMirrorBreak')) R.flash((z.x0 + z.x1) / 2, 150, [230, 240, 255], e.type === 'fixMirrorBreak' ? 6 : 3, 0.3);
    }
    void G;
  }

  function wrap(id) {
    const base = Relevo.defs[id];
    const zones = fxnExtraZones(id);
    if (!base || base.fxnWrapped || !zones.length) return;
    Relevo.defs[id] = Object.assign({}, base, {
      fxnWrapped: true,
      build(R) {
        const st = (base.build ? base.build(R) : null) || {};
        st.fxnPieces = { pieces: zones.map(z => (BUILD[z.type] ? BUILD[z.type](R, z, st) : null)).filter(Boolean) };
        return st;
      },
      reset(R, st) {
        if (base.reset) base.reset(R, st);
        for (const p of st.fxnPieces.pieces) {
          if (p.type === 'raio') p.boltT = 0;
          if (p.type === 'canhao') { p.recoil = 0; p.lastN = 0; }
          if (p.type === 'portal') p.pulse = 0;
        }
      },
      step(R, st, dt, t, G) {
        if (base.step) base.step(R, st, dt, t, G);
        for (const p of st.fxnPieces.pieces) stepPiece(R, p, fixOf(G, p.z), dt, t);
      },
      onEvent(R, st, e, G) {
        if (base.onEvent) base.onEvent(R, st, e, G);
        if (e && typeof e.type === 'string' && e.type.startsWith('fix')) onFix(R, st.fxnPieces, e, G);
      },
    });
  }

  for (const id of Object.keys(Relevo.defs)) wrap(id);
})();
