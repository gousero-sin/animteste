// Relevo do Templo Nevado: um caminho de lajes cobertas de neve que sai do plano da luta e leva até o torii pintado,
// ladeado por lanternas de pedra Kasuga (tōrō, modelo do Blender) acesas; pinheiros nevados (matsu, modelo do Blender) em profundidade que balançam e soltam neve quando a
// luta chega perto; um quadro de tabuletas votivas (ema) com dois sininhos de vento (fūrin) que batem e tilintam; montes
// de neve baixos perto da luta e um galho de pinheiro entrando pelo alto, entre a luta e a câmera.
// O torii e o grande sino já estão pintados no fundo 2D: o 3D não repete nenhum dos dois.
'use strict';

(() => {
  const STONE = [176, 182, 194], SNOW = [246, 248, 253], SNOW_INK = [150, 160, 186];
  const NEEDLE = [58, 92, 92], BARK = [92, 70, 62], LAMP_GLOW = [255, 178, 110];
  const TORO_K = 0.82, TORO_FIRE_Y = 125 * TORO_K;      // Kasuga do Blender: 191 de altura, fogo em 112..138
  const PATH_X = 60;                                  // eixo do caminho: o torii pintado fica no meio do fundo
  const PUFF_N = 48, PUFF_FRONT = 12;                // flocos grossos que caem dos pinheiros e do galho (12 do galho, perto da câmera; tudo na camada de trás: um passe só)

  // ---------- ajudantes locais (montagem de geometria e instâncias) ----------
  // junta várias formas numa geometria só, com cor por vértice (uma chamada de desenho para a peça inteira)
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
  // material de dois tons que lê a cor dos vértices
  const vcMat = R => new R.T.MeshToonMaterial({ vertexColors: true, gradientMap: R.toon(0xffffff).gradientMap });
  // halos macios instanciados (um plano virado para a câmera por cópia, uma chamada de desenho para todos)
  function glowMany(R, color, list, o = {}) {
    const T = R.T, probe = R.glow(color, 1, { opacity: 0 });
    probe.parent.remove(probe);
    const mat = new T.MeshBasicMaterial({ map: probe.material.map, color: 0xffffff, blending: T.AdditiveBlending, transparent: true, depthWrite: false, opacity: o.opacity || 0.7 });
    mat.fog = false;
    return R.many(new T.PlaneGeometry(1, 1), color, list.map(it => ({ ...it, color })), { mat, ink: false, layer: o.layer });
  }
  const tmpO = T => tmpO.o || (tmpO.o = new T.Object3D());
  function setInst(R, g, i, at, rot, scale) {
    const d = tmpO(R.T);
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

  // ---------- peças ----------
  // quadro de tabuletas votivas: dois postes, travessa, telhadinho com neve; as tabuletas penduradas vão à parte
  function emaRackGeo(T) {
    const wood = { color: [120, 74, 56] };
    return merge(T, [
      [new T.BoxGeometry(9, 190, 9), { ...wood, at: [-110, 95, 0] }],
      [new T.BoxGeometry(9, 190, 9), { ...wood, at: [110, 95, 0] }],
      [new T.BoxGeometry(250, 8, 10), { ...wood, at: [0, 150, 0] }],
      [new T.BoxGeometry(250, 8, 10), { ...wood, at: [0, 96, 0] }],
      [new T.BoxGeometry(286, 8, 56), { color: [86, 64, 60], at: [0, 196, 0], rot: [0.0, 0, 0] }],
      [new T.BoxGeometry(150, 6, 40), { color: [86, 64, 60], at: [-74, 202, 0], rot: [0, 0, 0.16] }],
      [new T.BoxGeometry(150, 6, 40), { color: [86, 64, 60], at: [74, 202, 0], rot: [0, 0, -0.16] }],
      [new T.BoxGeometry(150, 7, 44), { color: SNOW, at: [-74, 208, 0], rot: [0, 0, 0.16] }],
      [new T.BoxGeometry(150, 7, 44), { color: SNOW, at: [74, 208, 0], rot: [0, 0, -0.16] }],
    ]);
  }

  // tabuleta (pentagonal, de madeira clara) com o fio vermelho: pivô no prego, a peça pendurada embaixo
  function emaGeo(T) {
    const s = new T.Shape();
    s.moveTo(-14, -26); s.lineTo(14, -26); s.lineTo(14, -6); s.lineTo(0, 2); s.lineTo(-14, -6); s.closePath();
    const plank = new T.ExtrudeGeometry(s, { depth: 2.5, bevelEnabled: false });
    return merge(T, [
      [plank, { color: [222, 186, 138], at: [0, -6, -1.2] }],
      [new T.BoxGeometry(1.2, 8, 1.2), { color: [200, 50, 46], at: [0, -2, 0] }],
      [new T.BoxGeometry(20, 3, 2.8), { color: [200, 50, 46], at: [0, -26, 0] }],
    ]);
  }

  // sininho de vento: cúpula de vidro, badalo e a tira de papel vermelho
  function furinGeo(T) {
    return merge(T, [
      [new T.CylinderGeometry(0.7, 0.7, 26, 4), { color: [60, 60, 70], at: [0, -13, 0] }],
      [new T.SphereGeometry(11, 10, 6, 0, TAU, 0, Math.PI / 1.7), { color: [196, 228, 236], at: [0, -34, 0] }],
      [new T.BoxGeometry(8, 22, 1), { color: [214, 66, 60], at: [0, -58, 0] }],
    ]);
  }

  // pêndulo leve para cópias instanciadas (as do núcleo pedem um objeto por peça)
  const swingStep = (s, dt, t, wind) => {
    const acc = -s.k * s.a - s.c * s.w + wind * Math.sin(t * s.f + s.ph);
    s.w += acc * dt; s.a = Math.max(-0.9, Math.min(0.9, s.a + s.w * dt));
  };

  Relevo.define('temple', {
    fog: [226, 230, 240], fogNear: 60, fogFar: 3300,
    light: { amb: [214, 222, 245], ambI: 1.3, sun: [255, 236, 218], sunI: 2.0, dir: [0.7, 0.8, 0.6] },
    hitLight: [255, 232, 205],
    air: [
      { kind: 'snow', n: 300, size: 6, fall: 70, sway: 24, front: 0, zMin: -2600, zMax: 600 },
    ],

    build(R) {
      const T = R.T, rnd = R.rng(31), st = { t: 0 };

      // caminho de lajes: duas fileiras alternadas, encolhendo para o fundo, quase todas meio enterradas na neve
      const slabs = [], drifts = [];
      for (let z = -150, i = 0; z > -1900; i++) {
        const w = 82 + rnd() * 26, d = 46 + rnd() * 14;
        for (const side of [-1, 1]) {
          const x = PATH_X + side * (52 + rnd() * 10) + (i % 2 ? 20 : -20);
          slabs.push({ at: [x, 0.5, z + (rnd() - 0.5) * 10], rot: [0, (rnd() - 0.5) * 0.22, 0], scale: [w, 3, d], color: rnd() < 0.3 ? [178, 186, 202] : [204, 210, 224] });
        }
        z -= d + 16 + i * 1.2;
      }
      R.many(new T.CylinderGeometry(0.5, 0.5, 1, 8), STONE, slabs, { ink: 0.7, inkColor: [140, 150, 176] });

      // montes de neve baixos: na beira do caminho e espalhados perto da luta (nada alto atrás dos lutadores)
      for (let i = 0; i < 34; i++) {
        const z = -110 - rnd() * 1700, side = rnd() < 0.5 ? -1 : 1;
        const x = i < 14 ? PATH_X + side * (150 + rnd() * 60) : (rnd() * 2 - 1) * (1000 + -z * 0.9);
        if (Math.abs(x - PATH_X) < 140) continue;
        const r = 40 + rnd() * 70;
        drifts.push({ at: [x, -2, z], rot: [0, rnd() * TAU, 0], scale: [r * 1.6, r * (0.22 + rnd() * 0.12), r] });
      }
      R.many(new T.SphereGeometry(1, 14, 6, 0, TAU, 0, Math.PI / 2), SNOW, drifts, { ink: 1.2, inkColor: SNOW_INK });
      // pedrinhas que furam a neve aqui e ali
      const pebbles = drifts.filter((_, i) => i % 3 === 0).map(d => ({ at: [d.at[0] + d.scale[0] * 0.3, d.scale[1] * 0.5, d.at[2]], rot: [rnd(), rnd() * TAU, rnd()], scale: [9 + rnd() * 6, 7 + rnd() * 4, 8 + rnd() * 6] }));
      R.many(new T.DodecahedronGeometry(1, 0), [120, 126, 140], pebbles, { ink: 1.2, inkColor: [70, 76, 96] });

      // tōrō aos pares ao longo do caminho, mais um par solto de cada lado da arena
      const toros = [];
      for (const [z, k] of [[-560, 1], [-960, 1.05], [-1360, 1.1], [-1760, 1.15]]) {
        for (const side of [-1, 1]) toros.push({ at: [PATH_X + side * (210 + (k - 1) * 120), 0, z], rot: [0, rnd() * 0.6, 0], scale: k });
      }
      toros.push({ at: [-860, 0, -380], rot: [0, 0.3, 0], scale: 1.1 }, { at: [980, 0, -440], rot: [0, -0.2, 0], scale: 1.15 });
      // lanterna Kasuga do Blender (tools/relevo/pecas/oriente.py): o fogo da caixa é a parte de luz própria do modelo,
      // que respira por cópia (cor da instância); o halo fica na altura da caixa de fogo
      const toroM = R.models('kasugaToro', toros.map(o => ({ at: o.at, rot: o.rot, scale: o.scale * TORO_K })), { ink: 1.6, inkColor: [64, 70, 92] });
      st.toroFire = toroM.children[1] && toroM.children[1].userData.mesh;
      if (st.toroFire) toros.forEach((o, i) => st.toroFire.setColorAt(i, new T.Color(0.9, 0.9, 0.9)));
      st.toros = toros;
      st.toroGlow = dynamic(glowMany(R, LAMP_GLOW, toros.map(o => ({ at: [o.at[0], TORO_FIRE_Y * o.scale, o.at[2] + 2], scale: 118 * o.scale })), { opacity: 0.38 }));

      // pinheiros nevados em profundidade (o caminho fica livre); os dois maiores emolduram as paredes
      const pines = [];
      const spots = [[-1260, -420, 1.45], [1320, -380, 1.5], [-640, -900, 1.1], [820, -1000, 1.2], [-1050, -1250, 1.25],
        [1180, -1500, 1.3], [-420, -1700, 1.2], [560, -1950, 1.35], [-1500, -1900, 1.4], [1700, -2200, 1.5], [-2100, -1400, 1.4], [2050, -900, 1.3]];
      for (const [x, z, s] of spots) pines.push({ x, z, s: s * (0.92 + rnd() * 0.16), ry: rnd() * TAU, a: 0, w: 0, k: 5, c: 1.4, f: 0.7 + rnd() * 0.4, ph: rnd() * TAU });
      st.pines = pines;
      // pinheiro (matsu) do Blender: o step mexe nas matrizes das cópias do corpo (o modelo não tem parte de luz)
      st.pineG = dynamic(R.models('pinheiroNeve', pines.map(p => ({ at: [p.x, 0, p.z], rot: [0, p.ry, 0], scale: p.s })), { ink: 1.8, inkColor: [30, 46, 56] }).children[0]);

      // quadro de tabuletas votivas à esquerda, com os fūrin pendurados no beiral do telhadinho
      const rack = R.group({ at: [-560, 0, -260], rot: [0, 0.22, 0] });
      R.solid(emaRackGeo(T), [120, 74, 56], { parent: rack, mat: vcMat(R), ink: 1.6, inkColor: [40, 30, 34] });
      const emas = [];
      for (let row = 0; row < 2; row++) {
        for (let i = 0; i < 6; i++) {
          const lx = -88 + i * 35 + (row ? 14 : 0), ly = row ? 92 : 146;
          if (row && i === 5) continue;
          emas.push({ lx, ly, a: 0, w: 0, k: 14, c: 2.2, f: 1.6 + rnd(), ph: rnd() * TAU, tilt: (rnd() - 0.5) * 0.25 });
        }
      }
      st.emas = emas; st.rack = rack;
      st.emaG = dynamic(R.many(emaGeo(T), [222, 186, 138], emas.map(e => ({ at: [e.lx, e.ly, 4], rot: [0, 0, e.tilt] })), { parent: rack, mat: vcMat(R), ink: 1.1, inkColor: [70, 44, 36] }));
      st.furins = [-140, 140].map(lx => ({ lx, ly: 196, a: 0, w: 0, k: 9, c: 1.2, f: 1.3, ph: lx, cool: 0 }));
      st.furinG = dynamic(R.many(furinGeo(T), [196, 228, 236], st.furins.map(f => ({ at: [f.lx, f.ly, 22] })), { parent: rack, mat: vcMat(R), ink: 1.1, inkColor: [50, 60, 80] }));
      rack.updateWorldMatrix(true, true);
      const rp = new T.Vector3();
      rack.getWorldPosition(rp);
      st.rackX = rp.x;

      // primeiro plano: galho de pinheiro nevado entrando pelo alto à esquerda, perto da câmera
      const branch = R.group({ at: [-640, 575, 280], layer: 'back', rot: [0, 0.15, -0.22] });
      const bparts = [[new T.CylinderGeometry(5, 11, 560, 6), { color: BARK, rot: [0, 0, Math.PI / 2] }]];
      for (let i = 0; i < 8; i++) {
        const x = -230 + i * 62, s = 1 - Math.abs(i - 4) * 0.08;
        bparts.push([new T.ConeGeometry(44 * s, 92 * s, 7), { color: NEEDLE, at: [x, -26, (i % 2 ? 10 : -10)], rot: [Math.PI, 0, 0.25] }]);
        bparts.push([new T.SphereGeometry(30 * s, 8, 5, 0, TAU, 0, Math.PI / 2), { color: SNOW, at: [x, 4, 0], scale: [1.25, 0.5, 1] }]);
      }
      R.solid(merge(T, bparts), NEEDLE, { parent: branch, mat: vcMat(R), ink: 2, inkColor: [24, 34, 42], layer: 'back' });
      st.branch = R.swing(branch, { mass: 3, damp: 1.1, stiff: 4, wind: 0.05 });
      st.branchAt = [-640, 555, 280];

      // flocos grossos que se soltam dos galhos (piscina fixa, escondida com escala zero)
      st.puffs = [];
      for (let i = 0; i < PUFF_N; i++) st.puffs.push({ on: false, x: 0, y: 0, z: 0, vx: 0, vy: 0, s: 0, life: 0, rx: rnd() * TAU });
      st.puffG = dynamic(R.many(new T.IcosahedronGeometry(1, 0), SNOW, st.puffs.slice(PUFF_FRONT).map(() => ({ scale: 0 })), { mat: R.flat(SNOW), ink: false }));
      st.puffFront = dynamic(R.many(new T.IcosahedronGeometry(1, 0), SNOW, st.puffs.slice(0, PUFF_FRONT).map(() => ({ scale: 0 })), { mat: R.flat(SNOW), ink: false, layer: 'back' }));
      return st;
    },

    reset(R, st) {
      for (const p of st.pines) { p.a = 0; p.w = 0; }
      for (const e of st.emas) { e.a = 0; e.w = 0; }
      for (const f of st.furins) { f.a = 0; f.w = 0; f.cool = 0; }
      for (const p of st.puffs) p.on = false;
    },

    step(R, st, dt, t) {
      // pinheiros: balanço lento em torno do pé
      st.pines.forEach((p, i) => {
        swingStep(p, dt, t, 0.012);
        setInst(R, st.pineG, i, [p.x, 0, p.z], [p.a * 0.35, p.ry, p.a], p.s);
      });
      dirty(st.pineG);
      // tabuletas e fūrin
      st.emas.forEach((e, i) => {
        swingStep(e, dt, t, 0.5);
        setInst(R, st.emaG, i, [e.lx, e.ly, 4], [e.a * 0.8, 0, e.tilt + e.a * 0.4], 1);
      });
      dirty(st.emaG);
      st.furins.forEach((f, i) => {
        const before = f.w;
        swingStep(f, dt, t, 0.9);
        f.cool = Math.max(0, f.cool - dt);
        if (Math.sign(before) !== Math.sign(f.w) && Math.abs(f.a) > 0.18 && f.cool <= 0) {
          f.cool = 0.35;
          R.sfx('chime', Math.min(0.6, 0.12 + Math.abs(f.a) * 0.5), st.rackX + f.lx);
        }
        setInst(R, st.furinG, i, [f.lx, f.ly, 22], [f.a * 0.5, 0, f.a], 1);
      });
      dirty(st.furinG);
      // lanternas: a chama respira, cada uma no seu ritmo
      const c = new R.T.Color();
      st.toros.forEach((o, i) => {
        const k = 0.82 + 0.12 * Math.sin(t * 3.3 + i * 1.9) + 0.06 * Math.sin(t * 11.7 + i * 3.1) + (st.flare || 0) * 0.6;
        c.setRGB(LAMP_GLOW[0] / 255 * k, LAMP_GLOW[1] / 255 * k, LAMP_GLOW[2] / 255 * k);
        st.toroGlow.userData.mesh.setColorAt(i, c);
        if (st.toroFire) { const f = Math.min(1, 0.78 + k * 0.2); c.setRGB(f, f, f); st.toroFire.setColorAt(i, c); }
      });
      st.toroGlow.userData.mesh.instanceColor.needsUpdate = true;
      if (st.toroFire) st.toroFire.instanceColor.needsUpdate = true;
      st.flare = Math.max(0, (st.flare || 0) - dt * 2.5);
      // flocos soltos: caem, abrem e somem (os 12 primeiros da piscina são os da frente)
      st.puffs.forEach((p, i) => {
        const g = i < PUFF_FRONT ? st.puffFront : st.puffG, idx = i < PUFF_FRONT ? i : i - PUFF_FRONT;
        if (p.on) {
          p.life -= dt;
          p.vy -= 260 * dt; p.vx *= Math.exp(-1.5 * dt);
          p.x += p.vx * dt; p.y += p.vy * dt; p.rx += dt * 3;
          if (p.life <= 0 || p.y < 0) p.on = false;
        }
        setInst(R, g, idx, p.on ? [p.x, p.y, p.z] : [0, -500, 0], [p.rx, p.rx * 0.7, 0], p.on ? p.s * Math.min(1, p.life * 2) : 0);
      });
      dirty(st.puffG); dirty(st.puffFront);
    },

    onEvent(R, st, e) {
      let x, y, power;
      if (e.type === 'hit' && e.px !== undefined) { x = e.px; y = -e.py; power = e.ko ? 3 : 0.6 + (e.big || 0); }
      else if (e.type === 'wallBounce') { x = e.side * 900; y = 120; power = 2.2; }
      else if (e.type === 'groundBounce' || e.type === 'hardKnockdown') { x = e.x || 0; y = 10; power = 1.4; }
      else if (e.type === 'guardBreak' && e.px !== undefined) { x = e.px; y = -e.py; power = 2; }
      else if (e.type === 'cineFinal' && e.px !== undefined) { x = e.px; y = -e.py; power = 4; }
      else return;
      st.flare = Math.min(1, (st.flare || 0) + power * 0.25);
      // pinheiros perto do golpe tremem e soltam a neve das saias
      for (const p of st.pines) {
        const d = Math.abs(p.x - x) + Math.abs(p.z) * 0.5;
        if (d > 1100) continue;
        const k = (1 - d / 1100) * power;
        p.w += Math.sign(p.x - x || 1) * k * 0.06;
        if (k > 0.5) snowFrom(st, p.x, 150 + Math.random() * 220 * p.s, p.z, Math.round(k * 4), 60 * p.s);
      }
      // tabuletas e sininhos
      const dr = Math.abs(st.rackX - x);
      if (dr < 900) {
        const k = (1 - dr / 900) * power;
        for (const em of st.emas) em.w += Math.sign(st.rackX - x || 1) * k * (0.8 + Math.random() * 0.8);
        for (const f of st.furins) f.w += Math.sign(st.rackX - x || 1) * k * 1.4;
        if (k > 0.6) R.sfx('bambooKnock', Math.min(0.5, 0.12 + k * 0.12), st.rackX);
      }
      // o galho do primeiro plano larga neve quando o golpe é forte
      if (power >= 2.5) snowFrom(st, st.branchAt[0] + (Math.random() - 0.5) * 300, st.branchAt[1] - 20, st.branchAt[2], 6, 140);
    },
  });

  function snowFrom(st, x, y, z, n, spread) {
    const front = z > 0;
    for (let i = 0; i < n; i++) {
      const p = st.puffs.find((q, j) => !q.on && (front ? j < PUFF_FRONT : j >= PUFF_FRONT));
      if (!p) return;
      p.on = true;
      p.x = x + (Math.random() - 0.5) * spread; p.y = y; p.z = z + (Math.random() - 0.5) * 40;
      p.vx = (Math.random() - 0.5) * 80; p.vy = 20 + Math.random() * 60;
      p.s = 5 + Math.random() * 8; p.life = 1.4 + Math.random() * 0.8;
    }
  }
})();
