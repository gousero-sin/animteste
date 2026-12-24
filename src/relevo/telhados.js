// Relevo dos Telhados da Cidade Proibida: dois cantos de beiral de um telhado vizinho entram pelo alto, entre a luta e
// a câmera, como quem olha de baixo do pavilhão ao lado: telhas vitrificadas douradas com os discos das pontas, caibros
// pintados, a ponta revirada para o céu com um chiwen de cerâmica vidrada (peixe-dragão do Blender) mordendo a aresta,
// um sino de bronze (fēngduó, também do Blender) na ponta que bate com o golpe, e uma lanterna de palácio vermelha que balança e acende mais quando a luta chega perto.
// O gongo, a bandeira, os pássaros e as lascas de telha já vivem no 2D: o 3D não repete nenhum deles.
'use strict';

(() => {
  const GOLD = [236, 178, 58], GOLD_DK = [184, 120, 40], RED = [176, 44, 36], RED_DK = [120, 30, 30];
  const TEAL = [46, 128, 120], BLUE = [52, 84, 150], GREEN_GLAZE = [70, 140, 96];
  const LANTERN = [214, 46, 34];
  const CHIWEN_K = 0.42, CHIWEN_U = 0.93;          // chiwen do Blender: ~165 de altura → ~70, perto da ponta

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

  // curva do beiral: sobe devagar e revira na ponta (u = 0 na base fora da tela, 1 na ponta)
  const lift = u => 10 * u + 120 * Math.pow(u, 5);

  // canto de beiral: s = -1 (esquerda, a ponta aponta para +x) ou 1 (direita, aponta para -x). Coordenadas locais com a
  // ponta em x = 0, a base em x = s * L (fora da tela); o telhado sobe para trás (z negativo)
  function eaveGeo(T, s, L) {
    const parts = [], n = 9;
    const X = u => s * L * (1 - u);
    for (let i = 0; i < n; i++) {
      const u0 = i / n, u1 = (i + 1) / n;
      const x0 = X(u0), x1 = X(u1), y0 = lift(u0), y1 = lift(u1);
      const len = Math.hypot(x1 - x0, y1 - y0) + 2, ang = Math.atan2(y1 - y0, x1 - x0);
      const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
      // tábua da testeira (vermelha) com o filete dourado
      parts.push([new T.BoxGeometry(len, 16, 8), { color: RED, at: [cx, cy - 6, 6], rot: [0, 0, ang] }]);
      parts.push([new T.BoxGeometry(len, 3, 9), { color: GOLD_DK, at: [cx, cy + 3, 7], rot: [0, 0, ang] }]);
      // água do telhado subindo para trás (vista de baixo: o forro escuro entre os caibros)
      parts.push([new T.BoxGeometry(len, 8, 230), { color: [70, 40, 40], at: [cx, cy + 46, -112], rot: [-0.36, 0, ang] }]);
      // caibros redondos com a ponta pintada (azul e dourado), dois por gomo
      for (const k of [0.25, 0.75]) {
        const u = u0 + (u1 - u0) * k, x = X(u), y = lift(u);
        parts.push([new T.CylinderGeometry(4.5, 4.5, 90, 6), { color: [150, 52, 40], at: [x, y - 6 + 14, -36], rot: [Math.PI / 2 - 0.36, 0, 0] }]);
        parts.push([new T.CylinderGeometry(4.8, 4.8, 2, 8), { color: k < 0.5 ? BLUE : TEAL, at: [x, y - 20, 9], rot: [Math.PI / 2, 0, 0] }]);
      }
      // telhas por cima (só a borda aparece de baixo) e os discos dourados das pontas
      parts.push([new T.BoxGeometry(len, 10, 40), { color: GOLD, at: [cx, cy + 10, -10], rot: [-0.3, 0, ang] }]);
      for (const k of [0.17, 0.5, 0.83]) {
        const u = u0 + (u1 - u0) * k;
        parts.push([new T.CylinderGeometry(7.5, 7.5, 5, 10), { color: GOLD, at: [X(u), lift(u) + 16, 12], rot: [Math.PI / 2, 0, 0] }]);
      }
    }
    // aresta (espigão) que sobe da ponta para trás e para dentro, coberta de telha verde
    const tipY = lift(1);
    parts.push([new T.BoxGeometry(18, 22, 300), { color: GREEN_GLAZE, at: [s * 40, tipY + 64, -130], rot: [0.42, -s * 0.3, 0] }]);
    // suportes (dougong) vermelhos e verdes sob a testeira, perto da ponta
    for (const u of [0.55, 0.72, 0.88]) {
      parts.push([new T.BoxGeometry(26, 12, 26), { color: TEAL, at: [X(u), lift(u) - 22, -10] }]);
      parts.push([new T.BoxGeometry(14, 16, 14), { color: RED_DK, at: [X(u), lift(u) - 36, -10] }]);
    }
    return merge(T, parts);
  }

  // lanterna de palácio (gōngdēng): tampa e base douradas, corpo vermelho de seda, borla
  function lanternParts(T) {
    return {
      frame: merge(T, [
        [new T.CylinderGeometry(0.8, 0.8, 50, 4), { color: [40, 30, 26], at: [0, -25, 0] }],
        [new T.CylinderGeometry(15, 20, 9, 8), { color: GOLD_DK, at: [0, -54, 0] }],
        [new T.CylinderGeometry(20, 15, 9, 8), { color: GOLD_DK, at: [0, -114, 0] }],
        [new T.CylinderGeometry(2, 2, 22, 4), { color: GOLD, at: [0, -128, 0] }],
        [new T.ConeGeometry(7, 30, 6), { color: [230, 160, 40], at: [0, -152, 0], rot: [Math.PI, 0, 0] }],
      ]),
      body: new T.SphereGeometry(28, 12, 8).scale(1, 1.08, 1).translate(0, -84, 0),
    };
  }

  Relevo.define('telhados', {
    fog: [236, 170, 140], fogNear: 300, fogFar: 4200,
    light: { amb: [214, 170, 190], ambI: 1.4, sun: [255, 196, 140], sunI: 2.0, dir: [0.4, 0.35, 0.9] },
    hitLight: [255, 214, 160],
    air: [
      { kind: 'mote', n: 70, size: 4, fall: -6, sway: 22, front: 1, zMin: -1800, zMax: 400, color: [255, 220, 150], opacity: 0.55 },
    ],

    build(R) {
      const T = R.T, st = { lanterns: [], bells: [] };
      const lp = lanternParts(T);
      for (const [s, x, y, z, L] of [[-1, -470, 390, 240, 900], [1, 500, 410, 260, 900]]) {
        const g = R.group({ at: [x, y, z], layer: 'front' });
        R.solid(eaveGeo(T, s, L), GOLD, { parent: g, mat: vcMat(R), ink: 1.4, inkColor: [40, 18, 16], layer: 'front' });
        // chiwen (tools/relevo/pecas/oriente.py) na beira das telhas, antes da ponta (a ponta fica acima do quadro aberto e,
        // vista de baixo, a água do telhado esconde o que fica atrás da beira):
        // a boca morde a aresta virada para a base do beiral, a cauda enrolada por cima, de costas para o meio da tela
        const tipY = lift(1), cu = CHIWEN_U, slope = Math.atan2(10 + 600 * cu ** 4, L);
        R.model('chiwen', { parent: g, at: [s * L * (1 - cu), lift(cu) + 10, 16], rot: [0, s < 0 ? Math.PI : 0, -slope * 0.5], scale: CHIWEN_K, ink: 1.2, inkColor: [60, 30, 10], layer: 'front' });
        // sino de bronze na ponta do beiral (o modelo pende da argola: o pivô do balanço é o gancho)
        const bp = R.group({ parent: g, at: [s * 4, tipY - 6, 10], layer: 'front' });
        R.model('fengduo', { parent: bp, ink: 1.1, inkColor: [40, 26, 16], layer: 'front' });
        const bs = R.swing(bp, { mass: 0.7, damp: 1.0, stiff: 8, wind: 0.1, onKick: k => R.sfx('bellToll', Math.min(0.45, 0.12 + k * 0.18), x) });
        bs.wy = y + tipY - 40;
        st.bells.push(bs);
        // lanterna pendurada logo atrás da ponta, alta para não cobrir o pulo
        const lx = s * 110;
        const pv = R.group({ parent: g, at: [lx, lift(1 - 110 / L) + 40, -20], layer: 'front' });
        R.solid(lp.frame, GOLD, { parent: pv, mat: vcMat(R), ink: 1.2, inkColor: [40, 20, 14], layer: 'front' });
        const body = R.solid(lp.body, LANTERN, { parent: pv, mat: R.toon(LANTERN, { emissive: [150, 30, 16] }).clone(), ink: 1.4, inkColor: [70, 14, 12], layer: 'front' });
        // nervuras douradas da seda
        R.many(new T.TorusGeometry(28.4, 0.9, 3, 16, Math.PI).rotateZ(-Math.PI / 2).scale(1, 1.08, 1).translate(0, -84, 0), GOLD_DK, [0, 1, 2, 3].map(k => ({ rot: [0, k * Math.PI / 4, 0] })), { parent: pv, ink: false, layer: 'front' });
        R.solid(new T.CylinderGeometry(28.5, 28.5, 3, 12).translate(0, -84, 0), GOLD, { parent: pv, ink: false, layer: 'front' });
        const glow = R.glow([255, 130, 70], 170, { parent: pv, at: [0, -84, 6], opacity: 0.4, layer: 'front' });
        const ls = R.swing(pv, { mass: 1.2, damp: 1.1, stiff: 6, wind: 0.06, onKick: k => R.sfx('lanternRattle', Math.min(0.5, 0.15 + k * 0.2), x + lx) });
        ls.wy = y - 60;
        st.lanterns.push({ s: ls, mat: body.children[0].material, glow, x: x + lx, heat: 0, ph: s });
      }
      return st;
    },

    reset(R, st) {
      for (const L of st.lanterns) L.heat = 0;
    },

    step(R, st, dt, t) {
      // a seda acende mais quando a luta chega perto e respira com a chama
      for (const L of st.lanterns) {
        L.heat = Math.max(0, L.heat - dt * 0.8);
        const k = 0.86 + 0.06 * Math.sin(t * 5.3 + L.ph) + 0.04 * Math.sin(t * 13 + L.ph * 2) + L.heat * 0.5;
        L.mat.emissiveIntensity = k + L.heat * 0.9;
        L.glow.material.opacity = 0.32 + 0.08 * Math.sin(t * 5.3 + L.ph) + L.heat * 0.5;
      }
    },

    onEvent(R, st, e) {
      let x, power;
      if (e.type === 'hit' && e.px !== undefined) { x = e.px; power = e.ko ? 3 : 0.5 + (e.big || 0); }
      else if (e.type === 'wallBounce') { x = e.side * 986; power = 2.2; }
      else if (e.type === 'groundBounce' || e.type === 'hardKnockdown') { x = e.x || 0; power = 1.4; }
      else if (e.type === 'guardBreak' && e.px !== undefined) { x = e.px; power = 2; }
      else if (e.type === 'superFlash' || e.type === 'cineFinal') { x = e.px !== undefined ? e.px : (R.cam ? R.cam.x : 0); power = 3; }
      else return;
      for (const L of st.lanterns) {
        const d = Math.abs(L.x - x);
        if (d < 1000) L.heat = Math.min(1, L.heat + (1 - d / 1000) * power * 0.35);
      }
      // telhado inteiro estremece: as telhas soltas da beira batem
      if (power >= 2.5) R.sfx('tileClatter', 0.35, x < 0 ? -520 : 600);
    },
  });
})();
