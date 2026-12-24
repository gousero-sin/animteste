// Relevo do Abismo Violeta: três ilhas de rocha de verdade boiando na névoa lilás, cada uma com uma coroa de cristais
// violeta, que sobem e descem devagar e giram em volta do próprio eixo; cristais soltos mais perto da luta que acendem
// e tilintam quando o golpe passa perto; uma corrente partida pendurada sob a ilha grande e outra entrando pelo canto
// de cima, na frente da câmera, que balançam e chacoalham. No supremo, no nocaute e no final cinematográfico a
// gravidade falha como no 2D: as ilhas sobem, os cristais acendem todos e voltam a assentar devagar.
'use strict';

const RAB_ISLE_HZ = 0.32, RAB_ISLE_ZETA = 0.28;   // mola das ilhas (frequência e amortecimento)
const RAB_GEM_DECAY = 2.6;                        // o clarão dos cristais apaga em ~0,4 s
const RAB_TINK_GAP = 0.09;                        // intervalo mínimo entre dois tilintares (s)
const RAB_FAIL_LIFT = 150, RAB_FAIL_SECS = 2.6;   // falha de gravidade: quanto as ilhas sobem e por quanto tempo
const RAB_STONE = [132, 116, 170], RAB_STONE_TOP = [168, 154, 204], RAB_STONE_DARK = [96, 82, 132];
const RAB_GEM = [182, 146, 246], RAB_GEM_GLOW = [206, 160, 255];
const RAB_INK = [62, 48, 96];

// sorteio por posição: vértices repetidos (mesma posição) andam juntos e a casca de tinta continua fechada
function rabHash(a, b, c, s) {
  let n = (Math.imul(a, 73856093) ^ Math.imul(b, 19349663) ^ Math.imul(c, 83492791) ^ Math.imul(s, 2654435761)) >>> 0;
  n = Math.imul(n ^ (n >>> 13), 1274126177) >>> 0;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

// pedra facetada: geometria sem índice, cada vértice empurrado por um ruído preso à posição original
function rabRough(T, geo, amt, seed) {
  const g = geo.index ? geo.toNonIndexed() : geo, p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const kx = Math.round(x * 100), ky = Math.round(y * 100), kz = Math.round(z * 100);
    p.setXYZ(i, x + (rabHash(kx, ky, kz, seed) - 0.5) * amt, y + (rabHash(ky, kz, kx, seed + 1) - 0.5) * amt * 0.6, z + (rabHash(kz, kx, ky, seed + 2) - 0.5) * amt);
  }
  g.computeVertexNormals();
  return g;
}

Relevo.define('abismo', {
  fog: [204, 190, 234], fogNear: 300, fogFar: 3900,
  light: { amb: [196, 182, 240], ambI: 1.15, sun: [255, 242, 255], sunI: 1.9, dir: [-0.45, 0.85, 0.55] },
  hitLight: [214, 168, 255],
  air: [
    { kind: 'mote', n: 150, color: [236, 222, 255], size: 4, fall: 5, sway: 14, front: 0.1, zMin: -2600, zMax: 500, opacity: 0.55 },
  ],

  build(R) {
    const T = R.T, rnd = R.rng(4177);
    const st = { isles: [], gems: [], chains: [], fail: 0, tinkT: 0, gemMat: null, crownGlow: 0 };

    // material próprio dos cristais das ilhas (o clarão muda a emissão dele inteiro)
    st.gemMat = R.toon(RAB_GEM, { emissive: [96, 40, 170] }).clone();
    st.gemMat.emissiveIntensity = 0.45;

    // ilha: tampo achatado, base em cone invertido, coroa de cristais e um brilho baixo
    const isle = (x, y, z, r, seed, o = {}) => {
      const g = R.group({ at: [x, y, z], rot: [0, rnd() * TAU, (rnd() - 0.5) * 0.08] });
      const ink = o.ink || 5;
      const top = rabRough(T, new T.CylinderGeometry(r, r * 0.92, r * 0.28, 8, 1), r * 0.16, seed);
      R.solid(top, RAB_STONE_TOP, { parent: g, at: [0, 0, 0], ink, inkColor: RAB_INK });
      const under = rabRough(T, new T.ConeGeometry(r * 0.9, r * 1.35, 8, 3), r * 0.22, seed + 7);
      R.solid(under, RAB_STONE_DARK, { parent: g, at: [0, -r * 0.8, 0], rot: [Math.PI, 0, 0], ink, inkColor: RAB_INK });
      // cristais: tufos alongados nascendo do tampo, inclinados para fora
      const gems = [];
      const n = o.gems || 7;
      for (let i = 0; i < n; i++) {
        const a = rnd() * TAU, d = r * (0.15 + rnd() * 0.55), h = r * (0.35 + rnd() * 0.55);
        gems.push({ at: [Math.cos(a) * d, r * 0.1 + h * 0.4, Math.sin(a) * d], rot: [Math.sin(a) * 0.35, rnd() * TAU, -Math.cos(a) * 0.35], scale: [h * 0.24, h, h * 0.24] });
      }
      R.many(new T.OctahedronGeometry(1, 0), RAB_GEM, gems, { parent: g, mat: st.gemMat, ink: ink * 0.7, inkColor: RAB_INK });
      // uma ruína na ilha grande: dois blocos de coluna quebrada
      if (o.ruin) {
        const col = rabRough(T, new T.CylinderGeometry(r * 0.09, r * 0.1, r * 0.75, 7), r * 0.02, seed + 3);
        R.solid(col, RAB_STONE, { parent: g, at: [-r * 0.45, r * 0.5, r * 0.1], rot: [0, 0, 0.06], ink, inkColor: RAB_INK });
        R.solid(new T.BoxGeometry(r * 0.26, r * 0.08, r * 0.26), RAB_STONE, { parent: g, at: [-r * 0.45, r * 0.9, r * 0.1], rot: [0.1, 0.4, -0.12], ink, inkColor: RAB_INK });
      }
      const glow = R.glow(RAB_GEM_GLOW, r * 2.4, { parent: g, at: [0, r * 0.35, 0], opacity: 0.22 });
      const it = { g, glow, base: [x, y, z], r, ph: rnd() * TAU, amp: 14 + r * 0.06, spin: (rnd() < 0.5 ? -1 : 1) * (0.03 + rnd() * 0.04), dy: 0, vy: 0, tilt: 0, vt: 0, yaw: g.rotation.y };
      st.isles.push(it);
      return it;
    };
    const big = isle(-940, 680, -1550, 220, 11, { ruin: true, gems: 9 });
    isle(860, 840, -1450, 160, 23, { gems: 6 });
    isle(-120, 1300, -3100, 170, 37, { gems: 5, ink: 7 });

    // corrente partida pendurada sob a ilha grande (balança com o próprio peso da ilha)
    const chain = (parent, at, links, size, layer, sfxX) => {
      const piv = R.group({ parent, at, layer });
      const a = [], b = [];
      for (let i = 0; i < links; i++) {
        const it = { at: [0, -size * 0.75 * i - size * 0.5, 0], rot: [0, i % 2 ? Math.PI / 2 : 0, 0], scale: size };
        (i % 2 ? b : a).push(it);
      }
      const link = new T.TorusGeometry(0.42, 0.11, 5, 10);
      link.scale(1, 1.45, 1);
      R.many(link, [104, 92, 136], a, { parent: piv, layer, ink: 1.3, inkColor: [40, 30, 62] });
      R.many(link, [92, 80, 122], b, { parent: piv, layer, ink: 1.3, inkColor: [40, 30, 62] });
      return piv;
    };
    const hang = chain(big.g, [big.r * 0.25, -big.r * 1.6, 0], 5, 32, 'back');
    st.chains.push(R.swing(hang, { mass: 1.4, damp: 0.7, stiff: 3.2, wind: 0.04, onKick: k => R.sfx('chainRattle', Math.min(0.6, 0.15 + k * 0.2), -980) }));

    // primeiro plano: corrente partida descendo do alto à esquerda, só nas bordas da tela
    const front = chain(null, [-560, 930, 280], 16, 28, 'front');
    st.chains.push(R.swing(front, { mass: 1.2, damp: 0.8, stiff: 2.6, wind: 0.05, onKick: k => R.sfx('chainRattle', Math.min(0.7, 0.2 + k * 0.25), -560) }));

    // cristais soltos mais perto da luta: acendem um a um com o golpe
    const gemGeo = new T.OctahedronGeometry(1, 0);
    for (const [x, y, z, s] of [[-560, 520, -640, 46], [440, 500, -560, 50], [60, 700, -1050, 36], [-1150, 540, -900, 42], [1180, 600, -980, 40]]) {
      const g = R.group({ at: [x, y, z], rot: [rnd() * 0.6, rnd() * TAU, rnd() * 0.6] });
      const mat = R.toon(RAB_GEM, { emissive: [110, 50, 190] }).clone();
      mat.emissiveIntensity = 0.4;
      R.solid(gemGeo, RAB_GEM, { parent: g, mat, scale: [s * 0.42, s, s * 0.42], ink: 2.4, inkColor: RAB_INK });
      R.solid(gemGeo, RAB_GEM, { parent: g, mat, at: [s * 0.32, -s * 0.35, 0], rot: [0, 0, -0.6], scale: [s * 0.22, s * 0.55, s * 0.22], ink: 2.4, inkColor: RAB_INK });
      R.solid(gemGeo, RAB_GEM, { parent: g, mat, at: [-s * 0.28, -s * 0.45, s * 0.1], rot: [0.2, 0, 0.7], scale: [s * 0.16, s * 0.4, s * 0.16], ink: 2.2, inkColor: RAB_INK });
      const glow = R.glow(RAB_GEM_GLOW, s * 4.2, { parent: g, opacity: 0.2 });
      st.gems.push({ g, mat, glow, base: [x, y, z], s, flash: 0, ph: rnd() * TAU, spin: 0.25 + rnd() * 0.3, kick: 0 });
    }
    return st;
  },

  reset(R, st) {
    st.fail = 0; st.tinkT = 0; st.crownGlow = 0;
    for (const it of st.isles) { it.dy = 0; it.vy = 0; it.tilt = 0; it.vt = 0; }
    for (const g of st.gems) { g.flash = 0; g.kick = 0; }
  },

  step(R, st, dt, t) {
    const w = TAU * RAB_ISLE_HZ, k = w * w, c = 2 * RAB_ISLE_ZETA * w;
    st.fail = Math.max(0, st.fail - dt);
    st.tinkT = Math.max(0, st.tinkT - dt);
    // na falha de gravidade a mola afrouxa e o repouso sobe
    const lift = st.fail > 0 ? RAB_FAIL_LIFT * Math.min(1, (RAB_FAIL_SECS - st.fail) * 2.5) : 0;
    const soft = st.fail > 0 ? 0.35 : 1;
    for (const it of st.isles) {
      it.vy += (-k * soft * (it.dy - lift) - c * it.vy) * dt;
      it.dy += it.vy * dt;
      it.vt += (-k * it.tilt - c * it.vt) * dt;
      it.tilt += it.vt * dt;
      const bob = Math.sin(t * 0.45 + it.ph) * it.amp;
      it.g.position.set(it.base[0] + Math.sin(t * 0.21 + it.ph) * 10, it.base[1] + bob + it.dy, it.base[2]);
      it.yaw += it.spin * dt * (st.fail > 0 ? 4 : 1);
      it.g.rotation.set(Math.sin(t * 0.3 + it.ph) * 0.03 + it.tilt * 0.6, it.yaw, Math.cos(t * 0.27 + it.ph) * 0.04 + it.tilt);
    }
    st.crownGlow = Math.max(0, st.crownGlow - dt * RAB_GEM_DECAY * 0.5);
    st.gemMat.emissiveIntensity = 0.45 + st.crownGlow * 1.6;
    for (const it of st.isles) it.glow.material.opacity = 0.2 + st.crownGlow * 0.45;
    for (const g of st.gems) {
      g.flash = Math.max(0, g.flash - dt * RAB_GEM_DECAY * g.flash - dt * 0.15);
      g.kick *= Math.exp(-1.6 * dt);
      g.g.position.set(g.base[0], g.base[1] + Math.sin(t * 0.8 + g.ph) * 9 + (st.fail > 0 ? lift * 0.5 : 0), g.base[2]);
      g.g.rotation.y += (g.spin + g.kick) * dt;
      g.g.rotation.x = Math.sin(t * 0.5 + g.ph) * 0.25;
      g.mat.emissiveIntensity = 0.4 + g.flash * 2.4;
      g.glow.material.opacity = 0.18 + g.flash * 0.7;
      const gs = g.s * (4.2 + g.flash * 2.5);
      g.glow.scale.set(gs, gs, 1);
    }
  },

  onEvent(R, st, e) {
    const tink = (x, gain) => {
      if (st.tinkT > 0) return;
      st.tinkT = RAB_TINK_GAP;
      R.sfx('glassTink', gain, x);
    };
    // empurra as ilhas e acende os cristais perto do ponto (x, y)
    const wave = (x, y, power, radius) => {
      for (const it of st.isles) {
        const d = Math.abs(it.base[0] - x) + Math.abs(it.base[2]) * 0.3;
        const f = Math.max(0, 1 - d / (radius * 2.2));
        it.vy += power * 0.35 * f;
        it.vt += Math.sign(it.base[0] - x || 1) * power * 0.0006 * f;
      }
      let lit = 0;
      for (const g of st.gems) {
        const d = Math.hypot(g.base[0] - x, (g.base[1] - y) * 0.6) + Math.abs(g.base[2]) * 0.35;
        const f = Math.max(0, 1 - d / radius);
        if (f <= 0) continue;
        g.flash = Math.min(1.4, g.flash + f * power / 260);
        g.kick += f * power / 120;
        lit = Math.max(lit, f);
      }
      if (lit > 0.15) tink(x, Math.min(0.7, 0.2 + lit * power / 900));
    };
    switch (e.type) {
      case 'hit': {
        if (e.px === undefined) break;
        const big = e.ko ? 3 : (e.big || 0);
        if (big < 1 && !(e.dmg >= 55)) break;
        wave(e.px, -e.py, 220 + big * 160, 700 + big * 200);
        st.crownGlow = Math.min(1, st.crownGlow + 0.2 * big);
        if (e.ko) { st.fail = RAB_FAIL_SECS; R.sfx('stoneGrind', 0.5, 0); }
        break;
      }
      case 'wallBounce': wave(e.side * 900, 140, 380, 800); break;
      case 'groundBounce': case 'hardKnockdown': wave(e.x || 0, 40, 240, 650); break;
      case 'guardBreak': wave(e.px || e.x || 0, 150, 360, 900); break;
      case 'superFlash': case 'cineFinal': case 'roundKO': {
        st.fail = RAB_FAIL_SECS;
        st.crownGlow = 1;
        for (const g of st.gems) { g.flash = 1.2; g.kick += 2.5; }
        R.sfx('stoneGrind', 0.45, 0);
        tink(0, 0.6);
        break;
      }
      default: break;
    }
  },
});
