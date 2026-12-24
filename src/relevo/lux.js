// Relevo da Cobertura Lux: dentro do salão Art-Déco, entre as janelas e a luta. Uma torre de taças de champanhe numa
// mesa de mármore com friso dourado (vidro de verdade, com o contorno em ouro claro, e o champanhe aceso dentro) que
// treme e tilinta quando a luta passa perto; dois holofotes de palco de latão nos cantos do salão, com cones de luz
// volumétrica que varrem o teto devagar e viram carmim e miram a luta no supremo e no nocaute; e cordões de cristal
// do lustre pendurados nas bordas de cima, na frente da câmera, que balançam e tilintam.
'use strict';

const RLX_GOLD = [212, 170, 84], RLX_GOLD_LIGHT = [242, 212, 140];
const RLX_MARBLE = [30, 24, 38];
const RLX_GLASS = [226, 232, 246], RLX_WINE = [255, 190, 74];
const RLX_INK = [14, 10, 20];
const RLX_WOB_DECAY = 1.5;                 // a torre de taças para de tremer em ~2 s
const RLX_TINK_GAP = 0.08;
const RLX_BEAM_LEN = 1250;

// cone de luz: cilindro aberto com cor por vértice (claro na boca do holofote, preto na ponta: aditivo some sozinho)
function rlxBeamGeo(T, r0, r1, len) {
  const g = new T.CylinderGeometry(r1, r0, len, 18, 5, true);
  g.translate(0, len / 2, 0);
  const p = g.attributes.position, col = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const k = Math.pow(1 - p.getY(i) / len, 1.6);
    col[i * 3] = k; col[i * 3 + 1] = k; col[i * 3 + 2] = k;
  }
  g.setAttribute('color', new T.BufferAttribute(col, 3));
  return g;
}

Relevo.define('lux', {
  fog: [30, 20, 44], fogNear: 900, fogFar: 5200,
  light: { amb: [170, 140, 190], ambI: 1.0, sun: [255, 224, 170], sunI: 1.7, dir: [0.2, 0.8, 0.9] },
  hitLight: [255, 214, 160],
  air: [
    { kind: 'mote', n: 70, color: [255, 224, 150], size: 3, fall: 6, sway: 10, front: 0.08, zMin: -2000, zMax: 400, opacity: 0.55 },
  ],

  build(R) {
    const T = R.T;
    const st = { tower: null, beams: [], strands: [], wob: 0, crimson: 0, aim: 0, tinkT: 0, d: new T.Object3D() };

    // mesa redonda de mármore preto com friso de ouro e pé de coluna
    const table = R.group({ at: [640, 0, -440] });
    R.solid(new T.CylinderGeometry(96, 96, 10, 28), RLX_MARBLE, { parent: table, at: [0, 86, 0], ink: 2, inkColor: RLX_INK });
    R.solid(new T.TorusGeometry(96, 2.6, 5, 40), RLX_GOLD_LIGHT, { parent: table, at: [0, 86, 0], rot: [Math.PI / 2, 0, 0], ink: false, emissive: [80, 60, 20] });
    R.solid(new T.CylinderGeometry(12, 20, 80, 10), RLX_MARBLE, { parent: table, at: [0, 41, 0], ink: 2, inkColor: RLX_INK });
    R.solid(new T.CylinderGeometry(46, 52, 8, 20), RLX_GOLD, { parent: table, at: [0, 4, 0], ink: 2, inkColor: RLX_INK });

    // torre de taças: pirâmide 4-3-2-1 (30 taças), vidro e champanhe em dois desenhos instanciados
    const prof = [[0, 0], [10, 0], [10, 1.6], [2, 3.2], [1.4, 18], [2.4, 21], [11, 23], [16, 26.5], [17.5, 30]].map(([x, y]) => new T.Vector2(x, y));
    const cup = new T.LatheGeometry(prof, 16);
    const coupes = [];
    const S = 34, H = 30;
    for (let k = 0; k < 4; k++) {
      const n = 4 - k;
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
        coupes.push({ x: (i - (n - 1) / 2) * S, y: 91 + k * H, z: (j - (n - 1) / 2) * S, ph: (i * 7 + j * 3 + k * 11) * 0.37, k });
      }
    }
    const glass = R.many(cup, RLX_GLASS, coupes.map(c => ({ at: [c.x, c.y, c.z] })), { parent: table, mat: R.flat(RLX_GLASS, { opacity: 0.16, side: 2 }), ink: 1.2, inkColor: RLX_GOLD_LIGHT });
    const wine = R.many(new T.CylinderGeometry(14, 8, 4, 14), RLX_WINE, coupes.map(c => ({ at: [c.x, c.y + 25.5, c.z] })), { parent: table, mat: R.flat(RLX_WINE), ink: false });
    for (const g of [glass, wine]) { g.userData.mesh.frustumCulled = false; if (g.userData.hull) g.userData.hull.frustumCulled = false; }
    const halo = R.glow([255, 210, 130], 420, { parent: table, at: [0, 150, 0], opacity: 0.22 });
    st.tower = { glass, wine, coupes, halo, x: 640 };

    // holofotes de palco: base de latão, canhão que gira e cone de luz aditivo
    const beamGeo = rlxBeamGeo(T, 34, 230, RLX_BEAM_LEN);
    for (const [x, z, side] of [[-980, -900, -1], [1020, -1050, 1]]) {
      const base = R.group({ at: [x, 0, z] });
      R.solid(new T.CylinderGeometry(30, 38, 16, 14), RLX_GOLD, { parent: base, at: [0, 8, 0], ink: 2, inkColor: RLX_INK });
      R.solid(new T.BoxGeometry(8, 60, 8), RLX_GOLD, { parent: base, at: [-24, 44, 0], ink: 1.6, inkColor: RLX_INK });
      R.solid(new T.BoxGeometry(8, 60, 8), RLX_GOLD, { parent: base, at: [24, 44, 0], ink: 1.6, inkColor: RLX_INK });
      const head = R.group({ parent: base, at: [0, 66, 0] });
      R.solid(new T.CylinderGeometry(24, 30, 64, 14), [40, 32, 46], { parent: head, at: [0, 10, 0], ink: 2, inkColor: RLX_INK });
      R.solid(new T.CylinderGeometry(26, 26, 6, 14), RLX_GOLD_LIGHT, { parent: head, at: [0, 43, 0], ink: false, emissive: [255, 220, 150] });
      const mat = new T.MeshBasicMaterial({ color: 0xffd894, vertexColors: true, transparent: true, opacity: 0.3, blending: T.AdditiveBlending, depthWrite: false, side: T.FrontSide });
      const cone = R.place(new T.Mesh(beamGeo, mat), { parent: head, at: [0, 40, 0] });
      const lens = R.glow([255, 230, 170], 150, { parent: head, at: [0, 46, 0], opacity: 0.75 });
      st.beams.push({ head, mat, cone, lens, side, ph: side > 0 ? 1.7 : 0, x });
    }

    // cordões de cristal do lustre, na frente da câmera, só nas bordas de cima
    const bead = new T.OctahedronGeometry(1, 0);
    for (const [x, y, z, n] of [[-540, 700, 260, 3], [560, 720, 280, 3]]) {
      for (let s = 0; s < n; s++) {
        const piv = R.group({ at: [x + s * 46 - 46, y + (s % 2) * 30, z + s * 10], layer: 'front' });
        const beads = [], len = 8 + ((s * 5) % 4);
        for (let i = 0; i < len; i++) beads.push({ at: [0, -20 - i * 26, 0], rot: [0, i * 0.7, 0], scale: i === len - 1 ? [7, 15, 7] : [5, 8, 5] });
        R.solid(new T.CylinderGeometry(0.8, 0.8, len * 26, 4), RLX_GOLD, { parent: piv, at: [0, -len * 13, 0], ink: false, layer: 'front' });
        R.many(bead, RLX_GLASS, beads, { parent: piv, layer: 'front', mat: R.flat([236, 240, 255], { opacity: 0.8 }), ink: 1.4, inkColor: RLX_GOLD_LIGHT });
        st.strands.push(R.swing(piv, { mass: 0.5, damp: 1.1, stiff: 7, wind: 0.04, onKick: k => {
          if (st.tinkT > 0) return;
          st.tinkT = RLX_TINK_GAP;
          R.sfx('glassTink', Math.min(0.5, 0.12 + k * 0.12), x);
        } }));
      }
    }
    return st;
  },

  reset(R, st) {
    st.wob = 0; st.crimson = 0; st.aim = 0; st.tinkT = 0;
  },

  step(R, st, dt, t) {
    st.tinkT = Math.max(0, st.tinkT - dt);
    st.wob = Math.max(0, st.wob - RLX_WOB_DECAY * dt * Math.max(0.3, st.wob));
    st.crimson = Math.max(0, st.crimson - 0.45 * dt);
    st.aim = Math.max(0, st.aim - 0.5 * dt);
    // taças: cada uma treme na própria fase; as de cima mais (estão apoiadas nas de baixo)
    const tw = st.tower, d = st.d;
    const gm = tw.glass.userData.mesh, gh = tw.glass.userData.hull, wm = tw.wine.userData.mesh;
    tw.coupes.forEach((c, i) => {
      const a = st.wob * (0.5 + c.k * 0.5);
      const dx = Math.sin(t * 31 + c.ph) * 2.2 * a, rz = Math.sin(t * 27 + c.ph * 1.3) * 0.06 * a;
      d.position.set(c.x + dx, c.y + Math.abs(Math.sin(t * 40 + c.ph)) * 1.4 * a, c.z);
      d.rotation.set(0, 0, rz); d.scale.setScalar(1);
      d.updateMatrix();
      gm.setMatrixAt(i, d.matrix);
      if (gh) gh.setMatrixAt(i, d.matrix);
      d.position.y += 25.5;
      d.updateMatrix();
      wm.setMatrixAt(i, d.matrix);
    });
    gm.instanceMatrix.needsUpdate = true; wm.instanceMatrix.needsUpdate = true;
    if (gh) gh.instanceMatrix.needsUpdate = true;
    tw.halo.material.opacity = 0.2 + st.wob * 0.25;
    // holofotes: varrem o teto; no supremo/nocaute miram a luta e ficam carmim
    for (const b of st.beams) {
      const sweep = Math.sin(t * 0.33 + b.ph) * 0.42 + Math.sin(t * 0.13 + b.ph * 2) * 0.12;
      const rest = b.side * 0.32 + sweep;              // inclinação para dentro do salão
      const toFight = b.side * 0.95;                   // mira baixa, na direção da luta
      const k = Math.min(1, st.aim * 1.6);
      b.head.rotation.set(-0.12 - k * 0.25, 0, rest + (toFight - rest) * k);
      const c = st.crimson;
      b.mat.color.setRGB(1, 0.85 - c * 0.6, 0.58 - c * 0.3);
      b.mat.opacity = 0.28 + c * 0.18 + 0.04 * Math.sin(t * 5 + b.ph);
      b.lens.material.color.setRGB(1, 0.9 - c * 0.6, 0.67 - c * 0.35);
    }
  },

  onEvent(R, st, e) {
    // a torre treme conforme a distância do golpe; tilinta se a pancada for boa
    const shake = (x, power) => {
      const f = Math.max(0, 1 - Math.abs(x - st.tower.x) / 1100);
      if (f <= 0) return;
      st.wob = Math.min(1.5, st.wob + f * power / 420);
      if (f * power > 120 && st.tinkT <= 0) { st.tinkT = RLX_TINK_GAP; R.sfx('glassTink', Math.min(0.7, 0.15 + f * power / 900), st.tower.x); }
    };
    switch (e.type) {
      case 'hit': {
        if (e.px === undefined) break;
        const big = e.ko ? 3 : (e.big || 0);
        if (big < 1 && !(e.dmg >= 55)) break;
        shake(e.px, 200 + big * 160);
        if (e.ko) { st.crimson = 1; st.aim = 1.6; }
        break;
      }
      case 'wallBounce': shake(e.side * 900, 420); break;
      case 'groundBounce': case 'hardKnockdown': shake(e.x || 0, 300); break;
      case 'guardBreak': shake(e.px || e.x || 0, 380); break;
      case 'superFlash': case 'cineFinal': case 'roundKO':
        st.crimson = 1; st.aim = 1.6; shake(e.x || 0, 260);
        R.sfx('chime', 0.45, e.x || 0);
        break;
      default: break;
    }
  },
});
