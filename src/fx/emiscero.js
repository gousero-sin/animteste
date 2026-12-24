// Emiscero: O FURACÃO, a peça 3D principal (3DMatrix). Desenho a tinta, não fumaça: a casca do funil é feita de FITAS que
// sobem torcidas, cada uma com cor chapada, sombra e contorno preto; a silhueta tem a linha grossa do resto do jogo. A
// metade de trás é cheia e escura; a da frente tem fitas finas com vãos largos, então quem está dentro continua à vista.
// Em volta: as pedras de verdade (emsPedra, uma por nível, contorno grosso: rocha, telha, galho), o entulho miúdo, as
// pinceladas de vento, a saia de poeira e, do nível 3 em diante, os raios. Aqui y é PARA CIMA.
// As mesmas fitas desenham a coluna da Tromba, o rodopio do Atravessar e, no supremo, a parede vista de dentro
// (fx/emiscero-cine.js). Eventos e golpes em 2D: fx/emiscero-combo.js e fx/emiscero-extra.js.
'use strict';

const EMS_TALL = [40, 96, 190, 320, 500, 760];                 // altura do funil por nível: do joelho até passar da tela
const EMS_FX_INK = 0x0b1016, EMS_FX_ROCK = [0x6f7f8c, 0x8f5a3c, 0x5c6b78, 0x7a5a3a, 0x7d8b93];

// a fita: s = altura em fitas menos o giro. Devolve cor e alfa; `u` é a volta (0 a 1), `g` a altura em fitas
const EMS_STRAND_GLSL = `
  uniform vec3 pale, mid, deep, ink; uniform float arms, wide, seed;
  ${typeof MX_NOISE === 'string' ? MX_NOISE : ''}
  // o fio k dá a volta e continua no de cima: a largura corre AO LONGO dele e não quebra na emenda da volta
  vec4 emsStrand(float u, float g, float thin, float inkW) {
    float s = g - u * arms, i = floor(s), t = s - i - 0.5, k = mod(i, arms), run = u + (i - k) / arms;
    float aa = max(fwidth(g) + fwidth(u) * arms, 0.004); aa = min(aa, 0.25);
    float n = mxN(vec2(run * 4.6 + k * 13.7 + seed, k * 3.1)), m = mxN(vec2(run * 1.9 + 31.0 + seed, k * 7.7));
    float w = mix(0.1, 0.44, smoothstep(0.2, 0.85, n)) * smoothstep(0.24, 0.46, m) * wide * thin;
    float on = step(0.02, w), d = abs(t);
    float body = (1.0 - smoothstep(w - aa, w + aa, d)) * on, line = (1.0 - smoothstep(w + inkW - aa, w + inkW + aa, d)) * on;
    float tone = mod(k + floor(run * 1.0), 3.0);
    vec3 c = tone < 0.5 ? pale : tone < 1.5 ? mid : mix(mid, pale, 0.55);
    c = mix(c, tone < 0.5 ? mix(pale, mid, 0.55) : deep, step(w * 0.22, -t));     // a sombra chapada na barriga da fita
    return vec4(mix(ink, c, body), line);
  }`;
const EMS_STORM_VERT = `
  uniform float time, R, height, rot, sway, foot, flare;
  varying vec2 vUv; varying float vFace; varying float vZ; varying float vY;
  void main() {
    float h = uv.y, a = uv.x * 6.2831853 + rot, y = h * height;
    float r = R * (foot + (0.92 - foot) * smoothstep(0.0, 1.0, min(y / 150.0, 1.0)) + flare * pow(h, 1.7));
    r *= 1.0 + 0.035 * sin(uv.x * 18.849556 + time * 5.0 + h * 7.0);
    vec3 p = vec3(cos(a) * r, y, sin(a) * r);
    p.x += sin(time * 1.5 + h * 3.6) * sway * h; p.z += cos(time * 1.2 + h * 2.8) * sway * 0.6 * h;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vec3 n = normalize(normalMatrix * vec3(cos(a), 0.0, sin(a)));
    vFace = dot(n, normalize(-mv.xyz)); vZ = sin(a); vUv = uv; vY = y;
    gl_Position = projectionMatrix * mv;
  }`;
const EMS_STORM_FRAG = `
  uniform float rowsPer, opacity, flash, front, back, solid, rim, see;
  varying vec2 vUv; varying float vFace; varying float vZ; varying float vY;
  ${EMS_STRAND_GLSL}
  void main() {
    float f = smoothstep(-0.04, 0.22, vZ), body = mix(1.0, mix(0.4, 1.0, smoothstep(175.0, 270.0, vY)), step(0.2, rim)), top = 1.0 - smoothstep(0.7, 0.99, vUv.y);
    vec4 q = emsStrand(vUv.x, vY / rowsPer, mix(mix(1.0, 0.5 * body + 0.2, see), front * body, f) * mix(0.35, 1.0, top), 3.4 / rowsPer);
    // atrás das fitas de trás, um fundo escuro chapado: o lutador lá dentro salta para a frente
    float hole = max(solid, back * (1.0 - 0.72 * see) * (1.0 - f) * top * smoothstep(0.0, 0.02, vUv.y));
    vec3 c = mix(deep * 0.8, q.rgb, q.a); float a = max(hole, q.a);
    // a silhueta: a linha de tinta onde a casca vira de lado, falhada como pincel seco
    float e = abs(vFace), dry = step(0.3, mxN(vec2(vY * 0.03 + seed, vUv.x * 9.0)));
    float edge = (1.0 - smoothstep(0.13, 0.2, e)) * dry * top * rim; c = mix(c, ink, edge); a = max(a, edge);
    c = mix(c, vec3(1.0, 0.93, 0.68), flash * (1.0 - edge) * q.a * step(0.3, dot(q.rgb, vec3(0.33))));
    if (a < 0.02) discard;
    gl_FragColor = vec4(c, a * opacity);
  }`;
// uma casca de fitas. o: { R, height, foot, flare, arms, rowsPer, front, back, wide, sway, seed, opacity }
function emsShell(K, o = {}) {
  const T = K.T, c = h => ({ value: K.col(h) }), v = (k, d) => ({ value: o[k] !== undefined ? o[k] : d });
  const u = {
    time: { value: 0 }, R: v('R', 60), height: v('height', 100), rot: { value: 0 }, sway: v('sway', 10), foot: v('foot', 0.4), flare: v('flare', 0.42),
    rowsPer: v('rowsPer', 46), opacity: v('opacity', 1), flash: { value: 0 }, front: v('front', 0.42), back: v('back', 0.5), solid: v('solid', 0), rim: v('rim', 1), see: { value: 0 },
    pale: c(o.pale || 0xdce9f2), mid: c(o.mid || 0x66799a), deep: c(o.deep || 0x26303f), ink: c(EMS_FX_INK), arms: v('arms', 3), wide: v('wide', 1), seed: v('seed', 0),
  };
  const mat = new T.ShaderMaterial({ uniforms: u, vertexShader: EMS_STORM_VERT, fragmentShader: EMS_STORM_FRAG, transparent: true, depthWrite: false, fog: false, side: T.DoubleSide });
  MatrixView.clocked.add(mat);
  const m = K.place(new T.Mesh(K.geo('emsShell', () => new T.PlaneGeometry(1, 1, 64, 28)), mat), { parent: o.parent, at: o.at });
  m.frustumCulled = false; m.renderOrder = o.order || 0;
  return { obj: m, u };
}

// ---------- as pedras ----------
function emsRockGeo(K, i) {
  return K.geo('emsRock' + i, T => {
    const g = new T.IcosahedronGeometry(1, i % 2 ? 0 : 1), P = g.attributes.position, seen = new Map(), rr = rng(4100 + i * 37);
    for (let k = 0; k < P.count; k++) {
      const key = [P.getX(k), P.getY(k), P.getZ(k)].map(v => v.toFixed(3)).join();
      if (!seen.has(key)) seen.set(key, 0.78 + rr() * 0.42);
      const s = seen.get(key); P.setXYZ(k, P.getX(k) * s * 1.1, P.getY(k) * s * 0.92, P.getZ(k) * s);
    }
    g.computeVertexNormals();
    return g;
  });
}
const emsTileGeo = K => K.geo('emsTile', T => {
  const s = new T.Shape(); s.absarc(0, 0, 1, 0.25, Math.PI - 0.25, false); s.absarc(0, 0, 0.72, Math.PI - 0.25, 0.25, true); s.closePath();
  const g = new T.ExtrudeGeometry(s, { depth: 1.9, bevelEnabled: false, curveSegments: 7 }); g.translate(0, -0.7, -0.95); return g;
});
const emsStickGeo = K => K.geo('emsStick', T => new T.CylinderGeometry(0.16, 0.26, 2.9, 5));
// a peça i: 0, 2 e 4 são rochas; 1 é telha; 3 é galho com dois tocos. Sempre com contorno grosso
function emsPiece(K, i, size, parent) {
  const g = K.group({ parent }), ink = 3.2 / 1;
  if (i === 1) K.solid(emsTileGeo(K), EMS_FX_ROCK[1], { ink, inkColor: EMS_FX_INK, parent: g, scale: size * 0.98 });
  else if (i === 3) {
    K.solid(emsStickGeo(K), EMS_FX_ROCK[3], { ink, inkColor: EMS_FX_INK, parent: g, scale: size });
    K.solid(emsStickGeo(K), EMS_FX_ROCK[3], { ink, inkColor: EMS_FX_INK, parent: g, scale: size * 0.44, at: [size * 0.42, size * 0.35, 0], rot: [0, 0, -0.9] });
  } else K.solid(emsRockGeo(K, i), EMS_FX_ROCK[i], { ink, inkColor: EMS_FX_INK, parent: g, scale: size });
  return g;
}
// o entulho miúdo em volta, numa chamada só
function emsLitter(K, n, r0, r1, y0, y1, size, seed, o = {}) {
  const rr = rng(seed), list = [];
  for (let i = 0; i < n; i++) {
    const a = (i + rr() * 0.7) / n * TAU, r = lerp(r0, r1, rr());
    list.push({ at: [Math.cos(a) * r, lerp(y0, y1, rr()), Math.sin(a) * r], rot: [rr() * 6, rr() * 6, rr() * 6], scale: size * (0.6 + rr() * 0.8), color: EMS_FX_ROCK[(rr() * 5) | 0] });
  }
  return K.many(emsRockGeo(K, 1), 0xffffff, list, Object.assign({ ink: 2, inkColor: EMS_FX_INK }, o));
}
// a pincelada de vento: fita clara com tinta por trás. pts em 3D
function emsBrush(K, n, parent) {
  const a = K.ribbon(n, 0x0b1016, { core: 0x0b1016, add: false, parent }), b = K.ribbon(n, 0xdce9f2, { core: 0xffffff, add: false, parent });
  const w = Array.from({ length: n + 1 }, (_, i) => Math.sin(Math.PI * Math.pow(i / n, 0.7)));
  return { set(P, W, A) { a.set(P, w.map(v => v * W + 2.2 * (v > 0.02 ? 1 : 0)), A * 0.9); b.set(P, w.map(v => v * W), A); }, on(v) { a.obj.visible = b.obj.visible = v; } };
}

// sem WebGL não há contorno claro: o motor marca de amarelo a pedra que está no plano da luta
const emsFlatMark = () => (typeof MatrixView !== 'undefined' && MatrixView.active() ? null : '255,233,168');
// a pedra que corta o plano da luta ganha um segundo contorno, claro e grosso: é a hora em que ela fere
function emsHotRim(K, g) {
  const src = []; g.traverse(o => { if (o.isMesh && o.material.side !== K.T.BackSide) src.push(o); });
  return src.map(o => { const m = new K.T.Mesh(o.geometry, K.inkMat(0xffe9a8, 7.5)); m.visible = false; o.parent.add(m); return m; });
}
function emsHot(st, E, c) { const def = MXK[E.kind], M = c.M, on = !E.dead && !!M && (!def.active || def.active(E, M)) && def.slice(E, M.fighters[E.slot], M).length > 0; for (const m of st.hot) m.visible = on; }
// durante uma cinemática o mundo 3DMatrix não anda e a entidade morta continua na lista: quem morreu some aqui mesmo
const emsGone = (st, E) => { st.gone = E.dead ? Math.min(1, (st.gone || 0) + 0.07) : st.gone || 0; return 1 - st.gone; };

if (typeof mxActor === 'function') {
  mxActor('emsFuracao', {
    end: 0.5,
    build(K, E) {
      const g = K.group(), st = { g, h: 20, R: 20, rot: 0, t: 0, flash: 0, bolt: 0, inS: 0 };
      st.out = emsShell(K, { parent: g, order: 1 });
      st.inn = emsShell(K, { parent: g, order: 0, arms: 2, seed: 5.3, front: 0.1, back: 0, rim: 0.25, foot: 0.24, flare: 0.3, wide: 0.8, rowsPer: 62 });
      st.litter = K.group({ parent: g }); st.lit = [0, 1, 2].map(i => emsLitter(K, 7 + i * 3, 0.72, 1.16, 0.25 + i * 0.7, 0.9 + i * 0.75, 0.055, 900 + i * 31, { parent: st.litter }));
      // a saia de poeira: bolas chatas com contorno, no pé do funil
      const rr = rng(77), D = []; for (let i = 0; i < 20; i++) { const a = i / 20 * TAU, big = i % 2, q = big ? 1 : 1.32; D.push({ at: [Math.cos(a) * q, 0, Math.sin(a) * q], scale: big ? [0.2 + rr() * 0.1, 0.13 + rr() * 0.05, 0.18 + rr() * 0.08] : [0.1 + rr() * 0.07, 0.05 + rr() * 0.03, 0.1 + rr() * 0.05], color: big ? 0xb4c1c9 : 0x8d9ba6 }); }
      st.dust = K.many(K.ball(1, 10, 7), 0xffffff, D, { ink: 2.4, inkColor: EMS_FX_INK, parent: g });
      st.brush = [0, 1, 2].map(() => emsBrush(K, 18, g));
      st.zap = K.ribbon(12, 0xffe9a8, { core: 0xffffff, add: false, parent: g });
      if (E.dir < 0) g.scale.x = -1;
      return st;
    },
    step(st, E, c) {
      st.t++; emsGone(st, E);
      const lv = E.lvl;
      st.h += (EMS_TALL[lv] - st.h) * 0.09; st.R += (E.R - st.R) * 0.3; st.tight = E.tight > 0 ? 1 : 0;
      st.rot += TAU / EMS_TURN[lv] * (st.tight ? 2 : 1) * 1.25; st.flash *= 0.8;
      // alguém carregado ou surfando por trás: a casca abre para ele continuar à vista
      st.see = lerp(st.see || 0, c.M && c.M.fighters.some(Q => (Q.mxZ || 0) < -14 && Math.abs(Q.x - E.x) < E.R + 60) ? 1 : 0, 0.3);
      st.lit.forEach((m, i) => { m.visible = lv >= [1, 3, 4][i]; });
      if (lv >= 3 && st.t % (76 - lv * 9) === 0) { st.bolt = 7; st.flash = 0.8; st.seed = st.t; MatrixView.flash(E.x, -st.h * 0.4, 20, [255, 233, 168], 0.7, 0.2); if (typeof Sound !== 'undefined') Sound.sfx('emsCrackle', 0.16 + lv * 0.04, { x: E.x }); }
      if (st.bolt > 0) {
        const P = [], y1 = Math.min(st.h * 0.9, 420), r = rng(st.seed + (st.bolt >> 1)); for (let i = 0; i <= 12; i++) P.push([(r() - 0.5) * st.R * 0.9 * (i % 12 ? 1 : 0.4), y1 * (1 - i / 12), -st.R * 0.35]);
        st.zap.set(P, 1.5 + lv * 0.7, st.bolt / 7); st.bolt--; st.zap.obj.visible = true;
      } else st.zap.obj.visible = false;
    },
    pose(st, E, c) { const k = 1 - (st.gone || 0); st.g.visible = k > 0.02; if (st.g.visible) emsPoseStorm(st, E.lvl || 1, k, c.alpha || 0); },
    fade(st, k) { st.h *= 1.012; st.gone = Math.max(st.gone || 0, 1 - k); st.dust.visible = false; },
    wire(E) {
      const L = [], H = EMS_TALL[E.lvl], n = 2 + E.lvl;
      for (let j = 0; j < n; j++) { const P = []; for (let i = 0; i <= 22; i++) { const u = i / 22, a = E.dir * (E.ph * 1.2 + (u * 0.86 + j * 0.37) * TAU), h = (j + u * 0.8) / n, r = E.R * (0.45 + 0.8 * h); P.push([E.x + Math.cos(a) * r, -h * H - 4, Math.sin(a) * r]); } L.push(P); }
      return L;
    },
  });
  mxActor('emsPedra', {
    get mark() { return emsFlatMark(); }, shadow: 15, end: 0.16,
    build(K, E) { const g = emsPiece(K, E.idx, E.sz); return { g, hot: emsHotRim(K, g), t: 0 }; },
    step(st, E, c) { st.t++; emsGone(st, E); emsHot(st, E, c); },
    pose(st) { const k = Math.min(1, st.t / 10); st.g.scale.setScalar(Math.max(1e-3, k * (2 - k) * (1 - (st.gone || 0)))); },
    wire: E => emsWireRock(E),
  });
  mxActor('emsSolta', {
    get mark() { return emsFlatMark(); }, shadow: 15, end: 0.12,
    build(K, E) { const g = emsPiece(K, E.idx, E.sz * 1.12); return { g, hot: emsHotRim(K, g) }; },
    step(st, E, c) { emsHot(st, E, c); st.g.visible = emsGone(st, E) > 0.5; },
    wire: E => emsWireRock(E),
  });
  mxActor('emsTromba', {
    end: 0.3,
    build(K) { return { s: emsShell(K, { R: 44, height: 20, foot: 0.62, flare: 0.5, front: 0.5, back: 0.55, rowsPer: 40, sway: 6 }), d: emsLitter(K, 9, 34, 62, 10, 240, 6, 55), t: 0 }; },
    step(st, E) { st.t++; st.s.u.rot.value += 0.42; st.s.u.height.value = Math.max(20, E.top * 1.1); st.s.u.R.value = 30 + 16 * Math.min(1, st.t / 12); st.d.rotation.y += 0.4; st.d.scale.y = Math.max(0.05, E.top / 300); st.d.visible = E.top > 10; },
    fade(st, k) { st.s.u.rot.value += 0.42; st.s.u.R.value = 46 + 40 * (1 - k); st.s.u.opacity.value = k; st.d.visible = false; },
    wire(E) { const P = []; for (let i = 0; i <= 30; i++) { const a = i * 0.8 + E.t * 0.4; P.push([E.x + Math.cos(a) * 34, -E.top * i / 30, Math.sin(a) * 34]); } return [P]; },
  });
  mxActor('emsRodopio', {
    mark: '220,233,242', end: 0.18,
    build(K, E) {
      const g = K.group(), n = 5; g.rotation.x = 0;
      for (let i = 0; i < n; i++) { const a = i / n * TAU, p = emsPiece(K, i, 15, g); p.position.set(Math.cos(a) * 84, Math.sin(a) * 84, 0); p.rotation.set(a, a * 2, 0); }
      const b = [0, 1].map(() => emsBrush(K, 20, g)); void E;
      b.forEach((q, j) => { const P = []; for (let i = 0; i <= 20; i++) { const a = j * Math.PI + i / 20 * 2.4; P.push([Math.cos(a) * (84 + j * 8), Math.sin(a) * (84 + j * 8), 0]); } q.set(P, 7, 1); });
      return { g };
    },
    wire(E) { const P = []; for (let i = 0; i <= 24; i++) { const a = i / 24 * TAU; P.push([E.x + Math.cos(a) * 84, E.y + Math.sin(a) * 18, Math.sin(a) * 84]); } return [P]; },
  });
  // levar em volta: a pincelada que fica no caminho 3D
  mxActor('emsLeva', {
    free: true, end: 0.3,
    build(K) { return { b: [emsBrush(K, 22), emsBrush(K, 22)], h: [] }; },
    step(st, E) { st.h.unshift([E.x, -E.y, E.z]); if (st.h.length > 16) st.h.pop(); emsLevaDraw(st, 1); },
    fade(st, k) { st.h.pop(); emsLevaDraw(st, k); },
    wire: () => [],
  });
}
const emsWireRock = E => { const L = []; for (const q of [0, 1.05, 2.1]) { const P = []; for (let i = 0; i <= 6; i++) { const a = i / 6 * TAU + E.rx; P.push([E.x + Math.cos(a) * E.sz * Math.cos(q), E.y + Math.sin(a) * E.sz, E.z + Math.cos(a) * E.sz * Math.sin(q)]); } L.push(P); } return L; };
function emsLevaDraw(st, k) {
  if (st.h.length < 3) { st.b.forEach(b => b.on(false)); return; }
  st.b.forEach((b, i) => { b.on(true); b.set(st.h.map(p => [p[0], p[1] + (i ? -46 : 34), p[2]]), i ? 6 : 9, k); });
}
function emsPoseStorm(st, lvl, k, al) {
  const rot = st.rot + al * TAU / EMS_TURN[Math.max(1, lvl)] * 1.25, R = st.R * (2 - k);
  for (const [s, m] of [[st.out, 1], [st.inn, 0.7]]) {
    s.u.R.value = R * m; s.u.height.value = st.h * (m < 1 ? 0.86 : 1); s.u.rot.value = rot * (m < 1 ? 1.35 : 1); s.u.opacity.value = k; s.u.flash.value = st.flash; s.u.see.value = st.see || 0;
    s.u.rowsPer.value = lerp(24, 58, clamp(st.h / 420, 0, 1)) * (m < 1 ? 1.3 : 1); s.u.sway.value = st.h * 0.085;
  }
  st.litter.rotation.y = -rot * 0.9; st.litter.scale.setScalar(R);
  st.dust.rotation.y = -rot * 0.6; st.dust.scale.set(R * 0.62, R * 0.32 + 16, R * 0.62);
  // três pinceladas soltas, mais largas que o funil
  st.brush.forEach((b, j) => {
    const P = [], a0 = rot * (1.1 + j * 0.13) + j * 2.2, y0 = 26 + st.h * (0.16 + j * 0.24), r = R * (1.02 + j * 0.13);
    for (let i = 0; i <= 18; i++) { const a = a0 + i / 18 * 1.9; P.push([Math.cos(a) * r, y0 + i * st.h * 0.006, Math.sin(a) * r]); }
    b.set(P, 3 + lvl * 0.9, 0.95 * k);
  });
}
