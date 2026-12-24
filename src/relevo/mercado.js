// Relevo do Mercado Noturno: duas cordas de lanternas de papel (chōchin do Blender, papel pintado por cópia) que entram
// na rua em profundidade, do alto perto da câmera até o meio da feira, balançando e acendendo com cada golpe; o carrinho do vendedor de cata-ventos de papel,
// que giram com a brisa e disparam quando a luta passa; e o estandarte de pano de uma casa de chá pendurado na frente,
// na borda de cima, que ondula e estala com o golpe. As lanternas vermelhas do 福, o vapor e as bombinhas já são do 2D.
'use strict';

(() => {
  const PAPER = [[255, 226, 170], [255, 198, 150], [250, 214, 120], [255, 176, 160], [240, 232, 200], [255, 96, 70], [255, 110, 80]];
  // chōchin do Blender (tools/relevo/pecas/oriente.py, chochinClaro): pé do papel em 0, argola no alto em ~64; pendurada
  // por um cordão de CORD unidades, o pivô do balanço é o nó na corda
  const LAN_K = 0.82, LAN_TOP = 64, CORD = 18, LAN_MID = 26;
  const LAN_OFF = -(CORD / LAN_K + LAN_TOP), GLOW_D = CORD + (LAN_TOP - LAN_MID) * LAN_K;
  const ROPE = [60, 40, 36], WOOD = [120, 80, 56], WOOD_DK = [86, 56, 44];
  const PINWHEEL = [[236, 72, 70], [250, 196, 70], [70, 160, 200], [120, 200, 120], [240, 140, 200], [255, 240, 220]];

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
  // igual ao setInst, mas desce a peça LAN_OFF (em unidades do modelo) abaixo do pivô antes de girar
  function setInstHung(R, g, i, at, rot, scale) {
    setInst(R, g, i, at, rot, scale);
    const T = R.T, d = tmp.o, m = tmp.off || (tmp.off = new T.Matrix4().makeTranslation(0, LAN_OFF, 0));
    d.matrix.multiply(m);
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
  function glowMany(R, list, o = {}) {
    const T = R.T, probe = R.glow(0xffffff, 1, { opacity: 0 });
    probe.parent.remove(probe);
    const mat = new T.MeshBasicMaterial({ map: probe.material.map, color: 0xffffff, blending: T.AdditiveBlending, transparent: true, depthWrite: false, opacity: o.opacity || 0.6 });
    mat.fog = false;
    return R.many(new T.PlaneGeometry(1, 1), 0xffffff, list, { mat, ink: false, layer: o.layer });
  }

  // cata-vento de papel: quatro pás dobradas (cores por pá) em volta do pino
  function pinwheelGeo(T, a, b) {
    const parts = [];
    for (let k = 0; k < 4; k++) {
      const s = new T.Shape();
      s.moveTo(0, 0); s.lineTo(17, 3); s.lineTo(17, 17); s.closePath();
      parts.push([new T.ShapeGeometry(s), { color: k % 2 ? a : b, rot: [0.25, 0, k * Math.PI / 2] }]);
    }
    parts.push([new T.SphereGeometry(2.6, 6, 4), { color: [250, 220, 120] }]);
    return merge(T, parts);
  }

  // estandarte de pano (幌子): borda dourada, o caractere 茶 num círculo claro (textura feita uma vez no canvas)
  function bannerTex(T) {
    if (typeof document === 'undefined') return null;
    const c = document.createElement('canvas');
    c.width = 128; c.height = 384;
    const x = c.getContext('2d');
    x.fillStyle = '#b8322a'; x.fillRect(0, 0, 128, 384);
    x.fillStyle = '#e0a83c'; x.fillRect(0, 0, 128, 10); x.fillRect(0, 0, 8, 384); x.fillRect(120, 0, 8, 384);
    x.fillStyle = '#7a1e1c'; x.fillRect(12, 16, 104, 4);
    x.fillStyle = '#f2e2c0'; x.beginPath(); x.arc(64, 140, 48, 0, TAU); x.fill();
    x.fillStyle = '#2a1414'; x.font = 'bold 66px serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText('茶', 64, 144);
    x.fillStyle = '#f2e2c0'; x.font = 'bold 40px serif';
    x.fillText('香', 64, 250); x.fillText('館', 64, 300);
    // franja recortada embaixo
    x.fillStyle = '#e0a83c';
    for (let i = 0; i < 8; i++) { x.beginPath(); x.moveTo(i * 16, 352); x.lineTo(i * 16 + 8, 384); x.lineTo(i * 16 + 16, 352); x.fill(); }
    x.clearRect(0, 372, 128, 12);
    const t = new T.CanvasTexture(c);
    t.colorSpace = T.NoColorSpace;
    return t;
  }

  // o pano ondula a partir do varão (onda que desce e cresce para baixo); uKick abre a onda depois do golpe
  function clothMat(R, map) {
    const T = R.T;
    const m = new T.MeshToonMaterial({ color: map ? 0xffffff : 0xb8322a, map, gradientMap: R.toon(0xffffff).gradientMap, side: T.DoubleSide, alphaTest: 0.5, transparent: false });
    const u = { uTime: { value: 0 }, uKick: { value: 0 }, uDir: { value: 1 } };
    m.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, u);
      sh.vertexShader = 'uniform float uTime; uniform float uKick; uniform float uDir;\n' + sh.vertexShader.replace('#include <begin_vertex>', `
        vec3 transformed = vec3(position);
        float k = clamp(-position.y / 216.0, 0.0, 1.0);
        float w = sin(uTime * 3.1 - k * 5.0) * (6.0 + uKick * 24.0) + sin(uTime * 7.3 - k * 9.0 + position.x * 0.05) * (2.0 + uKick * 8.0);
        transformed.z += w * k;
        transformed.x += (sin(uTime * 2.2 - k * 3.0) * 4.0 + uDir * uKick * 40.0) * k * k;
        transformed.y += abs(uKick) * 10.0 * k * k;
      `);
    };
    m.customProgramCacheKey = () => 'rlv-mercado-pano';
    m.userData.u = u;
    return m;
  }

  Relevo.define('mercado', {
    fog: [150, 84, 96], fogNear: 200, fogFar: 3000,
    light: { amb: [190, 140, 170], ambI: 1.3, sun: [255, 180, 120], sunI: 1.6, dir: [0.2, -0.2, 1] },
    hitLight: [255, 200, 140],
    air: [],

    build(R) {
      const T = R.T, rnd = R.rng(2024), st = { lanterns: [], heat: 0 };

      // duas cordas que entram na rua: da borda de cima perto da câmera até o meio da feira, por cima das barracas
      const lanterns = [];
      const ropes = [[[-1150, 600, 250], [-330, 540, -400]], [[1150, 610, 260], [360, 550, -380]]];
      for (const [a, b] of ropes) {
        const n = 7, pts = [];
        for (let i = 0; i <= 24; i++) {
          const u = i / 24, sag = Math.sin(u * Math.PI) * 70;
          pts.push(new T.Vector3(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - sag, a[2] + (b[2] - a[2]) * u));
        }
        R.solid(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 24, 1.6, 4), ROPE, { ink: false, layer: 'back' });
        for (let i = 1; i <= n; i++) {
          const u = i / (n + 1), sag = Math.sin(u * Math.PI) * 70;
          const at = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - sag, a[2] + (b[2] - a[2]) * u];
          lanterns.push({ at, a: 0, w: 0, b: 0, wb: 0, s: 1.15 + rnd() * 0.3, col: PAPER[(rnd() * PAPER.length) | 0], heat: 0, ph: rnd() * TAU, ry: rnd() * TAU });
        }
      }
      st.lanterns = lanterns;
      // cordão do nó até a argola (o pivô é o nó na corda)
      st.cord = dynamic(R.many(new T.CylinderGeometry(0.6, 0.6, CORD, 3).translate(0, -CORD / 2, 0), ROPE, lanterns.map(L => ({ at: L.at, scale: L.s })), { ink: false, layer: 'back' }));
      // costelas, tampas e borla (corpo toon com tinta) e o papel aceso (parte de luz própria, chapada), com a cor por
      // cópia que sobe com o golpe
      const lan = R.models('chochinClaro', lanterns.map(L => ({ at: L.at, scale: L.s * LAN_K })), { ink: 1.2, inkColor: [60, 30, 30], layer: 'back' });
      st.lanG = dynamic(lan.children[0]);
      st.lanLit = dynamic(lan.children[1]);
      const c0 = new T.Color();
      lanterns.forEach((L, i) => st.lanLit.userData.mesh.setColorAt(i, c0.setRGB(L.col[0] / 255, L.col[1] / 255, L.col[2] / 255)));
      st.lanGlow = dynamic(glowMany(R, lanterns.map(L => ({ at: [L.at[0], L.at[1] - GLOW_D * L.s, L.at[2] + 4], scale: 110 * L.s, color: L.col })), { opacity: 0.45 }));

      // carrinho do vendedor de cata-ventos, à direita e um pouco atrás
      const cart = R.group({ at: [700, 0, -420], rot: [0, -0.25, 0], scale: 0.85 });
      R.solid(merge(T, [
        [new T.BoxGeometry(150, 34, 70), { color: WOOD, at: [0, 62, 0] }],
        [new T.BoxGeometry(160, 6, 76), { color: WOOD_DK, at: [0, 80, 0] }],
        [new T.CylinderGeometry(30, 30, 8, 14), { color: WOOD_DK, at: [-46, 30, 40], rot: [Math.PI / 2, 0, 0] }],
        [new T.CylinderGeometry(30, 30, 8, 14), { color: WOOD_DK, at: [-46, 30, -40], rot: [Math.PI / 2, 0, 0] }],
        [new T.CylinderGeometry(3, 3, 120, 5), { color: WOOD_DK, at: [100, 60, 0], rot: [0, 0, 1.2] }],
        [new T.CylinderGeometry(4, 5, 200, 6), { color: WOOD_DK, at: [20, 180, 0] }],
        [new T.SphereGeometry(30, 10, 8), { color: [214, 190, 140], at: [20, 288, 0], scale: [1, 0.8, 1] }],
      ]), WOOD, { parent: cart, mat: vcMat(R), ink: 1.4, inkColor: [40, 24, 22] });
      // cata-ventos espetados no feixe de palha (no alto do mastro) e na beira do carrinho
      st.wheels = [];
      const wl = [];
      const spots = [];
      for (let k = 0; k < 9; k++) { const a = k / 9 * TAU; spots.push([20 + Math.cos(a) * 34, 288 + Math.sin(a) * 26 + (k % 2) * 6, Math.sin(a * 2) * 14]); }
      for (let k = 0; k < 4; k++) spots.push([-60 + k * 38, 104 + (k % 2) * 12, 30]);
      spots.forEach(([x, y, z], i) => {
        st.wheels.push({ i, rot: rnd() * TAU, spd: 1 + rnd() * 1.5, at: [x, y, z + 8] });
        wl.push({ at: [x, y, z + 8] });
      });
      st.wheelGeo = [pinwheelGeo(T, PINWHEEL[0], PINWHEEL[1]), pinwheelGeo(T, PINWHEEL[2], PINWHEEL[3]), pinwheelGeo(T, PINWHEEL[4], PINWHEEL[5])];
      st.wheelG = st.wheelGeo.map((g, v) => {
        const list = st.wheels.filter(w => w.i % 3 === v);
        list.forEach((w, k) => { w.v = v; w.k = k; });
        return dynamic(R.many(g, 0xffffff, list.map(w => ({ at: w.at })), { parent: cart, mat: new T.MeshToonMaterial({ vertexColors: true, gradientMap: R.toon(0xffffff).gradientMap, side: T.DoubleSide }), ink: false }));
      });
      // varetas dos cata-ventos
      R.many(new T.CylinderGeometry(0.9, 0.9, 30, 3).translate(0, -15, 0), WOOD_DK, st.wheels.map(w => ({ at: [w.at[0], w.at[1], w.at[2] - 6] })), { parent: cart, ink: false });
      st.cartX = 700; st.wind = 0;

      // estandarte da casa de chá: varão saindo da borda direita, pano pendurado na frente
      const pole = R.group({ at: [600, 560, 190], layer: 'back' });
      R.solid(new T.CylinderGeometry(3.5, 3.5, 330, 6), WOOD_DK, { parent: pole, at: [80, 0, 0], rot: [0, 0, Math.PI / 2], ink: 1.2, inkColor: [30, 18, 16], layer: 'back' });
      R.solid(new T.SphereGeometry(7, 8, 6), [220, 170, 70], { parent: pole, at: [-86, 0, 0], ink: 1.2, inkColor: [30, 18, 16], layer: 'back' });
      const hang = R.group({ parent: pole, at: [-30, -4, 0], layer: 'back' });
      st.cloth = clothMat(R, bannerTex(T));
      R.solid(new T.PlaneGeometry(72, 216, 4, 12).translate(0, -108, 0), 0xffffff, { parent: hang, mat: st.cloth, ink: false, layer: 'back' });
      st.banner = R.swing(hang, { mass: 1.4, damp: 1.4, stiff: 6, wind: 0.05, onKick: k => R.sfx('clothFlap', Math.min(0.6, 0.18 + k * 0.25), 570) });
      st.banner.wy = 560 - 110;
      st.bannerX = 570;
      return st;
    },

    reset(R, st) {
      st.heat = 0; st.wind = 0;
      for (const L of st.lanterns) { L.a = L.w = L.b = L.wb = 0; L.heat = 0; }
    },

    step(R, st, dt, t) {
      // lanternas: pêndulo duplo (de lado e para a frente), papel que acende com o golpe e respira com a vela
      const c = new R.T.Color();
      st.lanterns.forEach((L, i) => {
        L.w += (-9 * L.a - 1.3 * L.w + Math.sin(t * 0.9 + L.ph) * 0.06) * dt; L.a += L.w * dt;
        L.wb += (-9 * L.b - 1.3 * L.wb) * dt; L.b += L.wb * dt;
        L.heat = Math.max(0, L.heat - dt * 0.7);
        const rot = [L.b, L.ry, L.a];
        setInst(R, st.cord, i, L.at, rot, L.s);
        setInstHung(R, st.lanG, i, L.at, rot, L.s * LAN_K);
        setInstHung(R, st.lanLit, i, L.at, rot, L.s * LAN_K);
        const k = 0.86 + 0.06 * Math.sin(t * 6 + L.ph) + L.heat * 0.2;
        c.setRGB(Math.min(1, L.col[0] / 255 * k + L.heat * 0.1), Math.min(1, L.col[1] / 255 * k + L.heat * 0.15), Math.min(1, L.col[2] / 255 * k + L.heat * 0.2));
        st.lanLit.userData.mesh.setColorAt(i, c);
        // o halo segue o globo (o fio é o pivô)
        const gd = GLOW_D * L.s, gx = L.at[0] + Math.sin(L.a) * gd, gy = L.at[1] - Math.cos(L.a) * gd;
        setInst(R, st.lanGlow, i, [gx, gy, L.at[2] - Math.sin(L.b) * gd + 4], [0, 0, 0], 110 * L.s * (0.85 + L.heat * 0.6));
        const g = 0.7 + L.heat * 0.8;
        c.setRGB(L.col[0] / 255 * g, L.col[1] / 255 * g, L.col[2] / 255 * g);
        st.lanGlow.userData.mesh.setColorAt(i, c);
      });
      dirty(st.cord); dirty(st.lanG); dirty(st.lanLit); dirty(st.lanGlow);
      st.lanLit.userData.mesh.instanceColor.needsUpdate = true;
      st.lanGlow.userData.mesh.instanceColor.needsUpdate = true;
      // cata-ventos: brisa da feira + rajada do golpe que vai morrendo
      st.wind = Math.max(0, st.wind - dt * 0.9);
      const breeze = 2.2 + Math.sin(t * 0.5) * 1.2;
      for (const w of st.wheels) {
        w.rot += (breeze * w.spd + st.wind * 22) * dt;
        setInst(R, st.wheelG[w.v], w.k, w.at, [0, 0, -w.rot], 1);
      }
      for (const g of st.wheelG) dirty(g);
      // pano
      const u = st.cloth.userData.u;
      u.uTime.value = t;
      u.uKick.value = Math.max(0, u.uKick.value - dt * 0.8);
    },

    onEvent(R, st, e) {
      let x, power;
      if (e.type === 'hit' && e.px !== undefined) { x = e.px; power = e.ko ? 3 : 0.5 + (e.big || 0); }
      else if (e.type === 'wallBounce') { x = e.side * 986; power = 2.2; }
      else if (e.type === 'groundBounce' || e.type === 'hardKnockdown') { x = e.x || 0; power = 1.4; }
      else if (e.type === 'guardBreak' && e.px !== undefined) { x = e.px; power = 2; }
      else if (e.type === 'superFlash' || e.type === 'cineFinal') { x = e.px !== undefined ? e.px : (R.cam ? R.cam.x : 0); power = 3; }
      else return;
      // lanternas perto balançam e acendem; a mais perto chacoalha
      let near = null, nd = 1e9;
      for (const L of st.lanterns) {
        const d = Math.abs(L.at[0] - x) + Math.abs(L.at[2]) * 0.6;
        if (d > 1100) continue;
        const k = (1 - d / 1100) * power;
        L.w += Math.sign(L.at[0] - x || 1) * k * 0.7 * (0.7 + Math.random() * 0.6);
        L.wb += (Math.random() - 0.5) * k * 0.6;
        L.heat = Math.min(1, L.heat + k * 0.45);
        if (d < nd) { nd = d; near = L; }
      }
      if (near && power >= 1.4) R.sfx('lanternRattle', Math.min(0.5, 0.12 + power * 0.1), near.at[0]);
      // cata-ventos disparam
      const dc = Math.abs(st.cartX - x);
      if (dc < 1200) st.wind = Math.min(3, st.wind + (1 - dc / 1200) * power);
      // o pano estala
      const db = Math.abs(st.bannerX - x);
      if (db < 1100) {
        const u = st.cloth.userData.u;
        u.uKick.value = Math.min(1.4, u.uKick.value + (1 - db / 1100) * power * 0.45);
        u.uDir.value = Math.sign(st.bannerX - x || 1);
      }
    },
  });
})();
