// Relevo do Quebra-Mar (regra Arrebentação): respingos de verdade em 3D. Cada ondulação que bate nos tetrápodes
// joga água para o alto atrás da mureta; a onda grande da regra estoura em coluna e chove gota até a frente da câmera,
// e a frente do lençol levanta borrifo pelo chão enquanto cruza o paredão; quique na parede do mar também espirra. No
// horizonte do mar aberto, um farol distante varre a noite com dois fachos (apagam com o dia). Névoa de sal no ar.
// Lê a onda do cenário 2D (QuebramarWorld) e o estado da regra (G.M.ruleS), sem escrever em nada.
'use strict';

(() => {
  const DROPS = 240, FRONT_DROPS = 40;
  const IMPACT_AT = 7;                         // quadros entre a quebra e o lábio bater (QBM_IMPACT do cenário)
  const TETRA = { x: -760, y: 140, z: -220 };  // onde o lábio bate (atrás da mureta, do lado do mar)
  const LIGHT_LAYER = { x: -1250, y: -452, p: 0.03 };  // o farol, em unidades da camada de longe da pintura
  const FAR_Z = -3200;
  const FOG_K = [[52, 66, 112], [204, 162, 158], [200, 220, 236]];
  const AMB_K = [[150, 166, 220], [214, 176, 180], [236, 236, 236]];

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

  // soma de luz que não mexe no alfa do canvas do Relevo: com o AdditiveBlending padrão o alfa acumula onde a cor já
  // sumiu, e na composição sobre o 2D isso escurece a pintura (o fim do facho virava um disco escuro no céu)
  function addLight(T, m) {
    m.blending = T.CustomBlending;
    m.blendEquation = T.AddEquation;
    m.blendSrc = T.SrcAlphaFactor; m.blendDst = T.OneFactor;
    m.blendSrcAlpha = T.ZeroFactor; m.blendDstAlpha = T.OneFactor;
    m.transparent = true; m.depthWrite = false;
    return m;
  }

  // facho: cone aberto com a ponta no farol, cor que some no comprimento (aditivo: preto = nada)
  function beamGeo(T, len, r) {
    const g = new T.ConeGeometry(r, len, 18, 6, true);
    g.translate(0, -len / 2, 0);
    g.rotateZ(Math.PI / 2);          // ponta na origem, abrindo para +x
    const p = g.attributes.position, col = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) {
      const u = Math.min(1, Math.max(0, p.getX(i) / len)), a = Math.pow(1 - u, 1.6) * Math.min(1, u * 12);
      col[i * 3] = a; col[i * 3 + 1] = a * 0.94; col[i * 3 + 2] = a * 0.8;
    }
    g.setAttribute('color', new T.BufferAttribute(col, 3));
    return g;
  }

  function dropPool(R, n, layer) {
    const T = R.T, list = [];
    for (let i = 0; i < n; i++) list.push({ at: [0, -900, 0], scale: 0.01 });
    const g = R.many(new T.IcosahedronGeometry(1, 0), [232, 244, 255], list, { ink: false, mat: R.flat([222, 238, 252], { opacity: 0.82 }), layer });
    const mesh = g.userData.mesh;
    mesh.frustumCulled = false;
    const P = [];
    for (let i = 0; i < n; i++) P.push({ x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, s: 0, life: 0 });
    return { mesh, P, i: 0, m4: new T.Matrix4() };
  }

  Relevo.define('quebramar', {
    fog: FOG_K[0], fogNear: 0, fogFar: 4200,
    light: { amb: AMB_K[0], ambI: 1.9, sun: [130, 150, 210], sunI: 1.4, dir: [-0.4, 0.8, 0.6] },
    hitLight: [220, 236, 255],
    air: [
      { kind: 'mote', n: 140, color: [210, 226, 246], size: 4, fall: 6, sway: 34, wind: 70, front: 0.12, zMin: -2200, zMax: 500, opacity: 0.35 },
    ],

    build(R) {
      const T = R.T;
      const st = { back: dropPool(R, DROPS, 'back'), front: dropPool(R, FRONT_DROPS, 'front'), prevWT: Infinity, swellT: 2, prevFront: null, splashT: 0 };

      // o farol do cabo: torre escura num ilhéu, lanterna e dois fachos que giram (tudo em unidades da camada de longe)
      const far = R.group({ at: [0, 0, FAR_Z] });
      const sil = new T.MeshBasicMaterial({ color: 0x1c2540, fog: false });
      const tower = R.solid(new T.CylinderGeometry(9, 13, 62, 8), [28, 37, 64], { parent: far, at: [0, 31, 0], mat: sil, ink: false });
      R.solid(new T.SphereGeometry(40, 10, 4, 0, TAU, 0, Math.PI / 2), [28, 37, 64], { parent: far, at: [0, 0, 0], scale: [1.6, 0.35, 0.6], mat: sil, ink: false });
      R.solid(new T.ConeGeometry(11, 10, 8), [28, 37, 64], { parent: far, at: [0, 74, 0], mat: sil, ink: false });
      const lamp = R.solid(new T.BoxGeometry(9, 8, 9), [255, 236, 180], { parent: far, at: [0, 66, 0], mat: new T.MeshBasicMaterial({ color: 0xfff0c0, fog: false }), ink: false });
      const glow = R.glow([255, 226, 160], 90, { parent: far, at: [0, 66, 0], opacity: 0.6 });
      const spin = R.group({ parent: far, at: [0, 66, 0] });
      const beamMat = addLight(T, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: T.DoubleSide, fog: false, opacity: 0.32 }));
      addLight(T, glow.material);
      const bg = beamGeo(T, 1500, 70);
      R.solid(bg, [255, 255, 255], { parent: spin, mat: beamMat, ink: false });
      R.solid(bg, [255, 255, 255], { parent: spin, rot: [0, Math.PI, 0], mat: beamMat, ink: false });
      Object.assign(st, { far, spin, glow, lamp, beamMat, sil });
      // a âncora na pintura depende da câmera do quadro: é feita na hora de desenhar (a torre é a primeira peça opaca
      // do grupo), e não no step, que roda antes de a câmera ser apontada
      far.traverse(o => { o.frustumCulled = false; });
      tower.children[0].onBeforeRender = (r, sc, camera) => anchorFar(st, camera);
      st.v = new T.Vector3();
      return st;
    },

    reset(R, st) {
      for (const pool of [st.back, st.front]) for (const p of pool.P) p.life = 0;
      st.prevWT = Infinity; st.swellT = 2; st.prevFront = null;
    },

    step(R, st, dt, t, G) {
      const k = dawnK(G);
      dawnLook(k);
      st.splashT = Math.max(0, st.splashT - dt);
      // a onda do cenário 2D: quando o lábio bate nos tetrápodes, a água sobe atrás da mureta
      const W = typeof QuebramarWorld !== 'undefined' ? QuebramarWorld : null;
      const S = G && G.M && G.M.ruleId === 'pvvBreak' ? G.M.ruleS : null;
      const wt = W ? W.waveT : Infinity;
      if (st.prevWT < IMPACT_AT && wt >= IMPACT_AT) impact(R, st, W && W.ruled ? 1.6 : 0.9);
      st.prevWT = wt;
      // entre as ondas grandes, a ondulação bate sozinha de tempos em tempos
      st.swellT -= dt;
      if (st.swellT <= 0) { st.swellT = 2.6 + Math.random() * 2.4; burst(st.back, TETRA.x - 200 + Math.random() * 300, TETRA.y - 40, TETRA.z - 80, 9, 0.55); }
      // a frente do lençol levanta borrifo do chão por onde passa
      const front = W ? W.front : S ? S.front : null;
      if (front !== null && front !== undefined) {
        const fx = front;
        burst(st.back, fx, 6, -50, 2, 0.35, 0.6);
        if (Math.random() < 0.6) burst(st.front, fx, 4, 40 + Math.random() * 60, 1, 0.32, 0.6);
        if (st.prevFront === null || Math.floor(fx / 500) !== Math.floor(st.prevFront / 500)) R.sfx('waterSplash', 0.25, fx);
      }
      st.prevFront = front === undefined ? null : front;
      dropsStep(st.back, dt);
      dropsStep(st.front, dt);
      farStep(R, st, dt, t, k);
    },

    onEvent(R, st, e, G) {
      const big = e.ko ? 3 : (e.big || 0);
      if (e.type === 'wallBounce' && e.side < 0) {
        const x = -(typeof WALL_FACE !== 'undefined' ? WALL_FACE : 986);
        burst(st.back, x + 30, 60, -60, 26, 1.1);
        burst(st.front, x + 80, 60, 60, 6, 0.8);
        R.sfx('waterSplash', 0.6, x);
      } else if ((e.type === 'hit' && big >= 3) || e.type === 'cineFinal') {
        // o nocaute chama a onda maior de todas (o cenário 2D sobe a parede d'água): a coluna antecipa
        impact(R, st, 2);
      } else if (e.type === 'pvvBreakHit' && G && G.M) {
        const F = G.M.fighters[e.slot];
        if (F) { burst(st.front, F.x, 20, 50, 5, 0.6); burst(st.back, F.x, 20, -30, 10, 0.7); }
      }
    },
  });

  // o lábio bate: coluna branca atrás da mureta, chuva de gotas que chega até a câmera do lado do mar
  function impact(R, st, power) {
    burst(st.back, TETRA.x, TETRA.y, TETRA.z, Math.round(40 * power), power);
    burst(st.back, TETRA.x + 340, TETRA.y - 40, TETRA.z + 60, Math.round(18 * power), power * 0.7);
    if (power > 1.2) burst(st.front, TETRA.x + 120, TETRA.y + 120, 120, Math.round(9 * power), power * 0.8, 1, true);
    if (st.splashT <= 0) { st.splashT = 0.3; R.sfx('waterSplash', Math.min(1, 0.4 + power * 0.25), TETRA.x); }
  }

  function burst(pool, x, y, z, n, power, size = 1, toward = false) {
    for (let i = 0; i < n; i++) {
      const p = pool.P[pool.i];
      pool.i = (pool.i + 1) % pool.P.length;
      p.x = x + (Math.random() - 0.5) * 120 * size; p.y = y + Math.random() * 30; p.z = z + (Math.random() - 0.5) * 80;
      const up = (500 + Math.random() * 700) * power;
      p.vx = (Math.random() * 2 - 0.6) * 260 * power; p.vy = up; p.vz = toward ? 180 + Math.random() * 260 : (Math.random() - 0.5) * 200;
      p.s = (2 + Math.random() * Math.random() * 7) * size * (0.7 + power * 0.3);
      p.life = 1.4 + Math.random() * 0.8;
    }
  }

  function dropsStep(pool, dt) {
    const m = pool.mesh, mat = pool.m4;
    pool.P.forEach((p, i) => {
      if (p.life > 0) {
        p.life -= dt;
        p.vy -= 1500 * dt;
        p.vx *= Math.exp(-0.6 * dt);
        p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
        if (p.y < -60) p.life = 0;
      }
      const on = p.life > 0, s = on ? p.s * Math.min(1, p.life * 3) : 0.001;
      // gota esticada na direção da queda
      const sp = Math.hypot(p.vx, p.vy) || 1, st = 1 + Math.min(2.2, sp / 600);
      const cx = p.vx / sp, cy = p.vy / sp;
      // base: eixo y ao longo da velocidade (escala st), x perpendicular
      mat.set(
        -cy * s, cx * s * st, 0, on ? p.x : 0,
        cx * s, cy * s * st, 0, on ? p.y : -900,
        0, 0, s, on ? p.z : 0,
        0, 0, 0, 1,
      );
      m.setMatrixAt(i, mat);
    });
    m.instanceMatrix.needsUpdate = true;
  }

  // o farol fica preso à pintura de longe: vai para onde a camada (p = 0,03) desenha o cabo, na mesma linha de visada
  function anchorFar(st, camera) {
    const cam = Relevo.lastCam;
    if (!cam) return;
    // onde o ponto da camada cai no plano da luta (z = 0): frameOf do Biombo dividido pela escala da câmera
    const q = 0.45 + 0.55 * LIGHT_LAYER.p;
    const xg = cam.x + q * (LIGHT_LAYER.x - cam.x * LIGHT_LAYER.p), yg = -LIGHT_LAYER.y * q;
    const D = cam.d - FAR_Z, K = D / cam.d;
    st.far.position.set(cam.x + (xg - cam.x) * K, cam.y + (yg - cam.y) * K, FAR_Z);
    st.far.scale.setScalar(q * K);
    st.far.updateMatrixWorld(true);
    void camera;
  }

  function farStep(R, st, dt, t, k) {
    const fade = Math.max(0, Math.min(1, 1 - (k - 0.18) / 0.3));
    st.far.visible = fade > 0.01;
    // dois fachos girando; quando um aponta para a câmera o clarão cresce
    const a = t * 0.9;
    st.spin.rotation.set(0, a, 0.12);
    const face = Math.pow(Math.max(0, Math.sin(a)), 12) + Math.pow(Math.max(0, -Math.sin(a)), 12);
    st.beamMat.opacity = 0.32 * fade;
    st.glow.material.opacity = (0.35 + face * 0.65) * fade;
    st.glow.scale.setScalar(90 + face * 160);
  }
})();
