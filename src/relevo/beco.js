// Relevo do Beco do Pacto: varais atravessando a rua em três profundidades, com lençóis e camisas que panejam no vento
// e chicoteiam quando a luta bate; a placa de ferro de uma taverna pendurada no canto de cima, que range e balança;
// vapor subindo das sarjetas atrás da luta (golfa com o baque) e a chuva fina em profundidade. No prédio da direita,
// um lance de escada de incêndio de ferro (modelo do Blender, tools/relevo/pecas/mar.py) preso no alto da parede, que
// treme e range quando a luta bate na parede daquele lado.
'use strict';

(() => {
  const LINE_COLOR = [44, 36, 40];
  const CLOTH = [[226, 220, 206], [176, 70, 58], [198, 170, 112], [112, 128, 150], [214, 206, 188], [140, 96, 120], [92, 104, 84]];
  // varais: altura nas pontas, flecha no meio, profundidade e quantas peças
  const LINES = [
    { z: -420, y: 560, sag: 60, x0: -1500, x1: 1500, n: 7 },
    { z: -1000, y: 700, sag: 70, x0: -1900, x1: 1900, n: 8 },
    { z: -1750, y: 860, sag: 80, x0: -2400, x1: 2400, n: 7 },
  ];
  const KINDS = ['sheet', 'shirt', 'shirt', 'pants', 'dress'];
  const VENTS = [-560, 620];      // sarjetas que soltam vapor (x)
  const PUFFS = 36;
  const SIGN = { x: -420, y: 400, z: 240, chain: 700 };
  // escada de incêndio: patamar no alto e o lance que desce para a esquerda e termina no ar (como as de verdade)
  const ESCAPE = { x: 960, y: 280, z: -640, scale: 1.25 };

  // ponto do varal em x (catenária aproximada por parábola)
  function lineY(L, x) {
    const u = (x - L.x0) / (L.x1 - L.x0) * 2 - 1;
    return L.y - L.sag * (1 - u * u);
  }

  // junta caixas finas numa só geometria (sem índice), já no lugar: o panejamento mexe em todos os vértices juntos
  function joinBoxes(T, boxes) {
    const arrs = [], nrms = [];
    for (const [w, h, x, y, rz] of boxes) {
      const g = new T.BoxGeometry(w, h, 2, Math.max(1, Math.round(w / 26)), Math.max(1, Math.round(h / 22)), 1).toNonIndexed();
      g.translate(0, -h / 2, 0);
      if (rz) g.rotateZ(rz);
      g.translate(x, y, 0);
      arrs.push(g.attributes.position.array); nrms.push(g.attributes.normal.array);
    }
    const cat = list => { const out = new Float32Array(list.reduce((a, l) => a + l.length, 0)); let o = 0; for (const l of list) { out.set(l, o); o += l.length; } return out; };
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.BufferAttribute(cat(arrs), 3));
    geo.setAttribute('normal', new T.BufferAttribute(cat(nrms), 3));
    return geo;
  }

  // silhuetas de roupa: lençol, camisa (corpo e mangas caídas), calça (duas pernas) e vestido (alarga embaixo)
  function garmentShape(T, kind, w, h) {
    if (kind === 'shirt') return joinBoxes(T, [[w * 0.62, h, 0, 0], [w * 0.3, h * 0.42, -w * 0.36, -2, -0.5], [w * 0.3, h * 0.42, w * 0.36, -2, 0.5]]);
    if (kind === 'pants') return joinBoxes(T, [[w, h * 0.16, 0, 0], [w * 0.44, h * 0.86, -w * 0.27, -h * 0.14, 0.05], [w * 0.44, h * 0.86, w * 0.27, -h * 0.14, -0.05]]);
    if (kind === 'dress') return joinBoxes(T, [[w * 0.5, h * 0.4, 0, 0], [w * 0.8, h * 0.62, 0, -h * 0.38]]);
    return joinBoxes(T, [[w, h, 0, 0]]);
  }

  function garment(R, parent, kind, color, w, h) {
    const T = R.T;
    const geo = garmentShape(T, kind, w, h);
    const m = R.solid(geo, color, { parent, ink: 1.6, inkColor: 0x1c1418 });
    const base = Float32Array.from(geo.attributes.position.array);
    // pregadores
    const pw = kind === 'shirt' ? w * 0.24 : kind === 'dress' ? w * 0.18 : w * 0.4;
    R.many(new T.BoxGeometry(3, 9, 4), [120, 92, 70], [{ at: [-pw, -2, 1] }, { at: [pw, -2, 1] }], { parent, ink: false });
    return { m, geo, base, w, h, kind };
  }

  // panejamento: ondas que correm do pregador para a barra, mais fortes embaixo
  function flap(gm, t, ph, gust) {
    const p = gm.geo.attributes.position, b = gm.base;
    for (let i = 0; i < p.count; i++) {
      const x = b[i * 3], y = b[i * 3 + 1], v = -y / gm.h;
      const wave = Math.sin(t * (3.2 + gust) + x * 0.05 + v * 3 + ph) * (4 + gust * 10) * v * v;
      p.setZ(i, b[i * 3 + 2] + wave);
      p.setX(i, x + Math.sin(t * 2.1 + ph + v * 2) * 3 * v * (1 + gust));
    }
    p.needsUpdate = true;
  }

  Relevo.define('beco', {
    fog: [186, 180, 182], fogNear: 0, fogFar: 3000,
    light: { amb: [206, 200, 214], ambI: 1.7, sun: [255, 214, 196], sunI: 1.3, dir: [0.4, 0.8, 0.7] },
    hitLight: [235, 140, 110],
    air: [
      { kind: 'rain', n: 240, size: 30, fall: 1300, wind: -120, front: 0.1, zMin: -2200, zMax: 600, opacity: 0.32, color: [130, 136, 156] },
    ],

    build(R) {
      const T = R.T, rnd = R.rng(17);
      const st = { cloths: [], puffs: [], pi: 0, ventT: 0, gust: 0 };

      // varais (fio caído + roupas penduradas que balançam no próprio pregador)
      LINES.forEach((L, li) => {
        const pts = [];
        for (let i = 0; i <= 16; i++) { const x = L.x0 + (L.x1 - L.x0) * i / 16; pts.push(new T.Vector3(x, lineY(L, x), L.z)); }
        R.solid(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 32, 1.8 + li * 0.4, 4), LINE_COLOR, { ink: false });
        // suportes de ferro nas pontas (os prédios dos dois lados)
        for (const s of [-1, 1]) R.solid(new T.BoxGeometry(70, 8, 8), [60, 50, 52], { at: [s === -1 ? L.x0 + 30 : L.x1 - 30, L.y + 2, L.z], ink: 1.2 });
        for (let i = 0; i < L.n; i++) {
          const x = L.x0 + (L.x1 - L.x0) * (i + 0.5 + (rnd() - 0.5) * 0.4) / L.n;
          const kind = KINDS[(rnd() * KINDS.length) | 0], sheet = kind === 'sheet';
          const w = sheet ? 110 + rnd() * 50 : 60 + rnd() * 22, h = sheet ? 120 + rnd() * 50 : kind === 'shirt' ? 66 + rnd() * 16 : 84 + rnd() * 24;
          const pivot = R.group({ at: [x, lineY(L, x), L.z] });
          const gm = garment(R, pivot, kind, CLOTH[(rnd() * CLOTH.length) | 0], w, h);
          gm.ph = rnd() * TAU;
          gm.sw = R.swing(pivot, { mass: sheet ? 0.9 : 0.5, damp: 1.8, stiff: 7, axis: 'x', wind: 0.25, onKick: k => {
            if (st.flapT > 0) return;
            st.flapT = 0.25;
            R.sfx('clothFlap', Math.min(0.7, 0.2 + k * 0.2), x);
          } });
          st.cloths.push(gm);
        }
      });

      // placa de taverna pendurada do alto por duas correntes compridas (o pivô fica acima da vista): tábua com a
      // chave dourada do Pacto. Balança e range com o baque; o golpe forte faz as correntes chacoalharem
      const sign = R.group({ at: [SIGN.x, SIGN.y + SIGN.chain, SIGN.z], layer: 'front' });
      const chainGeo = new T.CylinderGeometry(1.6, 1.6, SIGN.chain, 4);
      for (const sx of [-44, 44]) R.solid(chainGeo, [40, 34, 38], { parent: sign, at: [sx, -SIGN.chain / 2, 0], ink: false, layer: 'front' });
      R.solid(new T.BoxGeometry(110, 10, 10), [34, 30, 34], { parent: sign, at: [0, -SIGN.chain, 0], ink: 1.6, layer: 'front' });
      R.solid(new T.BoxGeometry(120, 84, 8), [96, 60, 40], { parent: sign, at: [0, -SIGN.chain - 48, 0], ink: 2.6, layer: 'front' });
      R.solid(new T.BoxGeometry(104, 68, 2), [58, 36, 30], { parent: sign, at: [0, -SIGN.chain - 48, 4.5], ink: false, layer: 'front' });
      const key = R.group({ parent: sign, at: [0, -SIGN.chain - 48, 7], rot: [0, 0, -0.5], layer: 'front' });
      R.solid(new T.TorusGeometry(11, 3.5, 6, 14), [214, 168, 72], { parent: key, at: [-26, 0, 0], ink: false, layer: 'front' });
      R.solid(new T.BoxGeometry(52, 5, 3), [214, 168, 72], { parent: key, at: [10, 0, 0], ink: false, layer: 'front' });
      R.solid(new T.BoxGeometry(5, 14, 3), [214, 168, 72], { parent: key, at: [30, -7, 0], ink: false, layer: 'front' });
      st.sign = R.swing(sign, { mass: 9, damp: 0.7, stiff: 1.6, axis: 'z', wind: 0.004, onKick: k => {
        R.sfx('woodCreak', Math.min(0.8, 0.2 + k * 0.3), SIGN.x);
        if (k > 0.5) R.sfx('chainRattle', Math.min(0.6, k * 0.3), SIGN.x);
      } });
      // o pivô está alto: o empurrão do golpe precisa ser medido na tábua, não no gancho
      st.sign.wy = SIGN.y;

      // escada de incêndio: um modelo só (2 desenhos), com um tremor próprio quando a parede da direita apanha
      st.escape = R.model('escadaIncendio', { at: [ESCAPE.x, ESCAPE.y, ESCAPE.z], scale: ESCAPE.scale, ink: 1.6, inkColor: 0x1c1418 });
      st.shake = 0;

      // vapor das sarjetas: bolotas claras que sobem, crescem e somem (um só desenho)
      const list = [];
      for (let i = 0; i < PUFFS; i++) list.push({ at: [0, -900, 0], scale: 0.01 });
      const pm = R.many(new T.IcosahedronGeometry(1, 1), [236, 232, 230], list, { ink: false, mat: R.flat([226, 226, 232], { opacity: 0.4 }) });
      st.puffMesh = pm.userData.mesh;
      st.puffMesh.frustumCulled = false;
      for (let i = 0; i < PUFFS; i++) st.puffs.push({ x: 0, y: 0, z: 0, vx: 0, vy: 0, s: 0, life: 0, max: 1 });
      st.dummy = new T.Object3D();
      st.flapT = 0;
      return st;
    },

    reset(R, st) {
      for (const p of st.puffs) p.life = 0;
      st.gust = 0; st.shake = 0;
    },

    step(R, st, dt, t) {
      st.flapT = Math.max(0, st.flapT - dt);
      st.gust = Math.max(0, st.gust - dt * 0.8);
      const g = 0.4 + 0.3 * Math.sin(t * 0.43) + st.gust;
      for (const c of st.cloths) flap(c, t, c.ph, g);
      // a escada sacode e volta (mola rápida, sem sair do lugar)
      st.shake = Math.max(0, st.shake - dt * 2.2);
      st.escape.position.x = ESCAPE.x + Math.sin(t * 47) * st.shake * 3;
      st.escape.rotation.z = Math.sin(t * 31 + 1) * st.shake * 0.012;
      // as sarjetas respiram sempre um pouco
      st.ventT -= dt;
      if (st.ventT <= 0) {
        st.ventT = 0.16;
        for (const x of VENTS) puff(st, x, 1, 0.6);
      }
      puffsStep(st, dt, t);
    },

    onEvent(R, st, e) {
      const big = e.ko ? 3 : (e.big || 0);
      if (e.type === 'hit' && e.px !== undefined) {
        st.gust = Math.min(1.5, st.gust + 0.15 + big * 0.2);
        if (big >= 2) for (const x of VENTS) if (Math.abs(x - e.px) < 600) { puff(st, x, 6 + big * 2, 1.6); R.sfx('steamHiss', 0.3 + big * 0.1, x); }
      } else if (e.type === 'groundBounce' || e.type === 'hardKnockdown') {
        const x0 = e.x || 0;
        for (const x of VENTS) if (Math.abs(x - x0) < 700) { puff(st, x, 10, 2); R.sfx('steamHiss', 0.45, x); }
      } else if (e.type === 'wallBounce') {
        st.gust = 1.2;
        if (e.side > 0) { st.shake = 1; R.sfx('metalClank', 0.4, ESCAPE.x); }
      } else if (e.type === 'superFlash' || e.type === 'cineFinal') {
        st.gust = 1.5; st.shake = Math.max(st.shake, 0.6);
        for (const x of VENTS) puff(st, x, 12, 2.4);
      }
    },
  });

  function puff(st, x, n, power) {
    for (let i = 0; i < n; i++) {
      const p = st.puffs[st.pi];
      st.pi = (st.pi + 1) % st.puffs.length;
      p.x = x + (Math.random() - 0.5) * 40; p.y = 4; p.z = -70 - Math.random() * 30;
      p.vx = (Math.random() - 0.5) * 30 * power; p.vy = 50 + Math.random() * 50 * power;
      p.max = 1.8 + Math.random() * 1.2; p.life = p.max; p.s = 10 + Math.random() * 8 * power;
    }
  }

  function puffsStep(st, dt, t) {
    const d = st.dummy, m = st.puffMesh;
    st.puffs.forEach((p, i) => {
      if (p.life > 0) {
        p.life -= dt;
        p.vx += (-22 + Math.sin(t + i) * 10) * dt;   // o vento da rua leva o vapor para a esquerda
        p.vy *= Math.exp(-0.5 * dt);
        p.x += p.vx * dt; p.y += p.vy * dt;
      }
      const u = 1 - Math.max(0, p.life) / p.max, on = p.life > 0;
      const s = on ? p.s * (1 + u * 3.2) * Math.min(1, (1 - u) * 3) : 0.001;
      d.position.set(p.x, on ? p.y : -900, p.z);
      d.rotation.set(0, 0, u * 2 + i);
      d.scale.set(s, s * 0.8, s);
      d.updateMatrix();
      m.setMatrixAt(i, d.matrix);
    });
    m.instanceMatrix.needsUpdate = true;
  }
})();
