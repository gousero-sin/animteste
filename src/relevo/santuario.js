// Relevo do Santuário Arcano: dois carrosséis de runas flutuando no salão, um de cada lado (lápides de pedra com glifos
// dourados acesos girando em volta de um cristal violeta que levita e gira), e grupos de velas no chão em profundidade,
// com chamas que tremulam, se deitam com o sopro dos golpes e acendem o salão com duas luzes quentes. O golpe forte
// acelera os carrosséis e faz os glifos brilharem; o supremo abre os anéis para fora, acende os cristais de uma vez e
// faz tudo voltar devagar, como a Janela dos Mundos no 2D.
'use strict';

const RSA_STONE = [76, 58, 92], RSA_STONE_EDGE = [104, 82, 120];
const RSA_GOLD = [255, 206, 120], RSA_CRYSTAL = [176, 128, 255];
const RSA_INK = [20, 12, 26];
const RSA_SPIN = 0.32;                    // giro de repouso dos carrosséis (rad/s)
const RSA_SPIN_DECAY = 1.6, RSA_GLOW_DECAY = 1.8, RSA_OPEN_DECAY = 1.1;
const RSA_TINK_GAP = 0.1;
const RSA_RUNES = 8;                      // glifos na folha de runas

// folha de runas douradas (só no navegador; no Node os glifos ficam como placas acesas lisas)
function rsaRuneSheet(T) {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = 64 * RSA_RUNES; c.height = 96;
  const x = c.getContext('2d');
  x.strokeStyle = '#ffffff'; x.lineCap = 'round'; x.lineJoin = 'round';
  // traços de cada runa num quadro de 64 x 96 (inventadas, no espírito das inscrições do salão)
  const R = [
    [[32, 14, 32, 82], [32, 30, 50, 18], [32, 48, 50, 36]],
    [[22, 14, 22, 82], [22, 14, 44, 34], [44, 34, 22, 52], [22, 52, 46, 82]],
    [[32, 12, 32, 84], [14, 30, 50, 66], [50, 30, 14, 66]],
    [[18, 82, 32, 14], [32, 14, 46, 82], [22, 56, 42, 56]],
    [[16, 20, 48, 20], [32, 20, 32, 84], [16, 84, 48, 84], [20, 52, 44, 52]],
    [[20, 14, 20, 84], [44, 14, 44, 84], [20, 34, 44, 62]],
    [[32, 14, 14, 48], [14, 48, 32, 82], [32, 82, 50, 48], [50, 48, 32, 14]],
    [[32, 84, 32, 40], [32, 40, 14, 16], [32, 40, 50, 16], [20, 64, 44, 64]],
  ];
  R.forEach((strokes, i) => {
    x.save();
    x.translate(i * 64, 0);
    for (const [lw, a] of [[11, 0.25], [5, 1]]) {
      x.lineWidth = lw; x.globalAlpha = a;
      x.beginPath();
      for (const [x0, y0, x1, y1] of strokes) { x.moveTo(x0, y0); x.lineTo(x1, y1); }
      x.stroke();
    }
    x.restore();
  });
  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.NoColorSpace;
  return tex;
}

// placa do glifo i: plano com a UV apontando para a célula certa da folha
function rsaGlyphGeo(T, i, w, h) {
  const g = new T.PlaneGeometry(w, h);
  const uv = g.attributes.uv;
  for (let k = 0; k < uv.count; k++) uv.setX(k, (i + uv.getX(k)) / RSA_RUNES);
  return g;
}

Relevo.define('santuario', {
  fog: [40, 26, 54], fogNear: 700, fogFar: 4600,
  light: { amb: [150, 120, 190], ambI: 0.95, sun: [255, 214, 160], sunI: 1.5, dir: [0.1, 0.6, 1] },
  hitLight: [236, 190, 255],
  air: [
    { kind: 'mote', n: 110, color: [255, 220, 150], size: 3.5, fall: 7, sway: 12, front: 0.1, zMin: -2200, zMax: 450, opacity: 0.6 },
  ],

  build(R) {
    const T = R.T, rnd = R.rng(7309), sheet = rsaRuneSheet(T);
    const st = { rings: [], flames: null, lights: [], lean: 0, leanV: 0, tinkT: 0, d: new T.Object3D() };

    // carrossel: cristal no meio, lápides com runas em volta; cada um com material próprio para acender sozinho
    const carousel = (x, y, z, r, n, seed) => {
      const g = R.group({ at: [x, y, z] });
      const spin = R.group({ parent: g });
      const glyphMat = new T.MeshBasicMaterial({ color: 0xffce78, map: sheet, transparent: true, opacity: 0.85, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide });
      const crystalMat = R.toon(RSA_CRYSTAL, { emissive: [110, 50, 200] }).clone();
      crystalMat.emissiveIntensity = 0.5;
      const core = R.group({ parent: g });
      R.solid(new T.OctahedronGeometry(1, 0), RSA_CRYSTAL, { parent: core, mat: crystalMat, scale: [r * 0.17, r * 0.42, r * 0.17], ink: 2.4, inkColor: RSA_INK });
      R.solid(new T.OctahedronGeometry(1, 0), RSA_CRYSTAL, { parent: core, mat: crystalMat, at: [0, -r * 0.34, 0], scale: [r * 0.08, r * 0.16, r * 0.08], ink: 2, inkColor: RSA_INK });
      const glow = R.glow([200, 150, 255], r * 1.4, { parent: g, opacity: 0.3 });
      // anel de latão fino em volta, inclinado
      R.solid(new T.TorusGeometry(r * 1.04, 2.2, 5, 40), [190, 150, 80], { parent: spin, rot: [Math.PI / 2, 0, 0], ink: 1.2, inkColor: RSA_INK });
      const tabs = [];
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU;
        const tab = R.group({ parent: spin, at: [Math.sin(a) * r, 0, Math.cos(a) * r], rot: [0, a, 0] });
        R.solid(new T.BoxGeometry(r * 0.3, r * 0.42, r * 0.06), RSA_STONE, { parent: tab, ink: 2, inkColor: RSA_INK });
        R.solid(new T.BoxGeometry(r * 0.34, r * 0.05, r * 0.08), RSA_STONE_EDGE, { parent: tab, at: [0, r * 0.23, 0], ink: false });
        const gl = new T.Mesh(rsaGlyphGeo(T, (seed + i * 3) % RSA_RUNES, r * 0.2, r * 0.3), glyphMat);
        gl.position.set(0, -r * 0.01, r * 0.032);
        R.place(gl, { parent: tab });
        tabs.push({ g: tab, a, ph: rnd() * TAU });
      }
      const it = { g, spin, core, glow, glyphMat, crystalMat, tabs, r, base: [x, y, z], ang: rnd() * TAU, speed: 1, flare: 0, open: 0, ph: rnd() * TAU, dir: seed % 2 ? 1 : -1 };
      st.rings.push(it);
      return it;
    };
    carousel(-640, 350, -720, 130, 7, 1);
    carousel(720, 330, -560, 105, 6, 4);

    // velas no chão em profundidade, em três grupos: corpos num desenho só, chamas noutro, halos por grupo
    const bodies = [], flames = [], fl = [];
    const groups = [[-860, -420, 7], [930, -760, 6], [-1180, -1250, 8], [560, -1500, 5]];
    for (const [gx, gz, n] of groups) {
      for (let i = 0; i < n; i++) {
        const a = rnd() * TAU, d = rnd() * 70;
        const h = 18 + rnd() * 46, w = 5 + rnd() * 4;
        const x = gx + Math.cos(a) * d, z = gz + Math.sin(a) * d * 0.7;
        bodies.push({ at: [x, h / 2, z], scale: [w, h, w], color: rnd() < 0.3 ? [190, 168, 132] : [214, 196, 160] });
        fl.push({ x, y: h + 7, z, s: 4 + w * 0.35, ph: rnd() * TAU });
        flames.push({ at: [x, h + 7, z] });
      }
      R.glow([255, 170, 80], 220, { at: [gx, 50, gz], opacity: 0.24 });
    }
    R.many(new T.CylinderGeometry(1, 1, 1, 7), [236, 222, 190], bodies, { ink: 1.4, inkColor: RSA_INK });
    const fg = R.many(new T.ConeGeometry(0.5, 2.2, 6), [255, 200, 110], flames, { ink: false, mat: R.flat([255, 196, 100]) });
    fg.userData.mesh.frustumCulled = false;
    st.flames = { g: fg, P: fl };
    // duas luzes quentes que tremulam junto com as velas (acendem as lápides e os cristais por perto)
    st.lights.push(R.light([255, 168, 90], 36000, 1100, { at: [-860, 120, -380] }));
    st.lights.push(R.light([255, 168, 90], 30000, 1000, { at: [930, 120, -700] }));
    return st;
  },

  reset(R, st) {
    st.lean = 0; st.leanV = 0; st.tinkT = 0;
    for (const it of st.rings) { it.speed = 1; it.flare = 0; it.open = 0; }
  },

  step(R, st, dt, t) {
    st.tinkT = Math.max(0, st.tinkT - dt);
    // sopro das chamas: mola leve
    st.leanV += (-14 * st.lean - 3 * st.leanV) * dt;
    st.lean += st.leanV * dt;
    for (const it of st.rings) {
      it.speed += (1 - it.speed) * Math.min(1, RSA_SPIN_DECAY * dt);
      it.flare = Math.max(0, it.flare - RSA_GLOW_DECAY * dt * Math.max(0.3, it.flare));
      it.open = Math.max(0, it.open - RSA_OPEN_DECAY * dt * Math.max(0.25, it.open));
      it.ang += it.dir * RSA_SPIN * it.speed * dt;
      it.spin.rotation.set(0.38 + Math.sin(t * 0.4 + it.ph) * 0.1, it.ang, Math.cos(t * 0.33 + it.ph) * 0.1);
      it.g.position.y = it.base[1] + Math.sin(t * 0.7 + it.ph) * 10;
      it.core.rotation.y = -it.ang * 1.7;
      it.core.position.y = Math.sin(t * 1.3 + it.ph) * 6;
      const r = it.r * (1 + it.open * 0.9);
      for (const tb of it.tabs) {
        tb.g.position.set(Math.sin(tb.a) * r, Math.sin(t * 1.1 + tb.ph) * 7 + it.open * Math.sin(tb.a * 2) * 30, Math.cos(tb.a) * r);
        tb.g.rotation.z = Math.sin(t * 0.8 + tb.ph) * 0.06 + it.open * 0.4;
      }
      it.glyphMat.opacity = Math.min(1, 0.7 + 0.15 * Math.sin(t * 2 + it.ph) + it.flare * 0.5);
      it.glyphMat.color.setRGB(1, 0.81 + it.flare * 0.15, 0.47 + it.flare * 0.4);
      it.crystalMat.emissiveIntensity = 0.5 + it.flare * 2.2;
      it.glow.material.opacity = 0.26 + it.flare * 0.6;
      const gs = it.r * (1.4 + it.flare * 1.6);
      it.glow.scale.set(gs, gs, 1);
    }
    // chamas: tremulam, se deitam com o sopro e encolhem um pouco quando o sopro é forte
    const d = st.d, mesh = st.flames.g.userData.mesh;
    const lean = Math.max(-1, Math.min(1, st.lean));
    st.flames.P.forEach((f, i) => {
      const fl = 0.85 + 0.18 * Math.sin(t * 11 + f.ph) + 0.08 * Math.sin(t * 23 + f.ph * 2);
      const k = f.s * fl * (1 - Math.abs(lean) * 0.35);
      d.position.set(f.x + lean * f.s * 1.2, f.y, f.z);
      d.rotation.set(0, 0, -lean * 0.9 + Math.sin(t * 7 + f.ph) * 0.08);
      d.scale.set(k, k, k);
      d.updateMatrix();
      mesh.setMatrixAt(i, d.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
    const flick = 0.85 + 0.1 * Math.sin(t * 9.3) + 0.06 * Math.sin(t * 17.1);
    st.lights[0].intensity = 36000 * flick * (1 - Math.abs(lean) * 0.4);
    st.lights[1].intensity = 30000 * (0.85 + 0.1 * Math.sin(t * 8.1 + 1) + 0.06 * Math.sin(t * 15.7)) * (1 - Math.abs(lean) * 0.4);
  },

  onEvent(R, st, e) {
    const stir = (x, power) => {
      st.leanV += Math.sign(0 - x || 1) * -power * 0.012;
      for (const it of st.rings) {
        const f = Math.max(0.25, 1 - Math.abs(it.base[0] - x) / 1400);
        it.speed = Math.min(7, it.speed + power * 0.008 * f);
        it.flare = Math.min(1.3, it.flare + power * 0.0022 * f);
      }
      if (st.tinkT <= 0 && power > 300) { st.tinkT = RSA_TINK_GAP; R.sfx('glassTink', Math.min(0.6, power / 1200), x); }
    };
    switch (e.type) {
      case 'hit': {
        if (e.px === undefined) break;
        const big = e.ko ? 3 : (e.big || 0);
        if (big < 1 && !(e.dmg >= 55)) break;
        stir(e.px, 220 + big * 160);
        st.leanV += (e.dir || 1) * (2 + big * 1.5);
        break;
      }
      case 'wallBounce': stir(e.side * 900, 360); st.leanV -= e.side * 3; break;
      case 'groundBounce': case 'hardKnockdown': stir(e.x || 0, 260); break;
      case 'guardBreak': stir(e.px || e.x || 0, 420); break;
      case 'superFlash': case 'cineFinal': case 'roundKO': {
        for (const it of st.rings) { it.open = 1; it.flare = 1.4; it.speed = 7.5; }
        st.leanV += 5;
        R.sfx('glassTink', 0.7, e.x || 0);
        R.sfx('chime', 0.5, e.x || 0);
        break;
      }
      default: break;
    }
  },
});
