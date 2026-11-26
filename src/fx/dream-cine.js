// O Último Sonho: o supremo do Senhor do Sono. A areia sobe e o oponente adormece de pé; o chão some e ele cai através de tudo, no
// meio de um céu sem fim, passando por portas abertas. Depois, silêncio: as estrelas se juntam num rosto imenso, os olhos abrem, as
// mãos de areia o seguram e a ampulheta do céu vira. Ele acorda no palco real com um golpe seco de dois dedos. Tudo é apresentação;
// o roteiro e o dano estão em CINE.snoLastDream (moves/dream-special.js).
'use strict';

const SNO_FACE_N = 150;
const SNO_FACE = (() => {
  // os pontos do rosto, em coordenadas de -1 a 1: contorno longo, testa, maçãs, olhos fechados. Cada um entra em ordem
  const rr = rng(53), pts = [], lines = [];
  const add = (x, y) => { pts.push([x, y]); return pts.length - 1; };
  const chain = (list, close) => { const ids = list.map(p => add(p[0], p[1])); for (let i = 1; i < ids.length; i++) lines.push([ids[i - 1], ids[i]]); if (close) lines.push([ids[ids.length - 1], ids[0]]); return ids; };
  // o contorno: comprido, queixo fino
  const out = [];
  for (let i = 0; i < 26; i++) { const a = -Math.PI / 2 + i / 26 * TAU, q = Math.sin(a); out.push([Math.cos(a) * (0.62 - Math.max(0, q) * 0.22), q * (q > 0 ? 1 : 0.86)]); }
  chain(out, true);
  // a linha da testa, como a borda do elmo
  chain([[-0.56, -0.28], [-0.3, -0.42], [0, -0.48], [0.3, -0.42], [0.56, -0.28]]);
  // espinhas que saem da cabeça
  for (const [x, y, dx, dy] of [[-0.4, -0.72, -0.44, -0.3], [-0.14, -0.84, -0.14, -0.38], [0.14, -0.84, 0.14, -0.38], [0.4, -0.72, 0.44, -0.3]]) chain([[x, y], [x + dx * 0.6, y + dy * 0.6], [x + dx, y + dy]]);
  // maçãs e o traço do queixo
  chain([[-0.48, 0.1], [-0.3, 0.34], [-0.2, 0.62]]);
  chain([[0.48, 0.1], [0.3, 0.34], [0.2, 0.62]]);
  // estrelas soltas que dão volume
  while (pts.length < SNO_FACE_N) { const a = rr() * TAU, q = Math.sqrt(rr()); add(Math.cos(a) * q * 0.58, Math.sin(a) * q * 0.92); }
  return { pts, lines };
})();
const SNO_EYES = [[-0.28, -0.1], [0.28, -0.1]];

function snoCineF(env) { const c = env.M.cine; return c && c.id === 'snoLastDream' ? c.f + (env.alpha || 0) : null; }

// ---------- o céu sem fim ----------
// toma o palco inteiro; as estrelas sobem: é assim que se cai de costas
const SNO_FALL_STARS = (() => { const rr = rng(21), o = []; for (let i = 0; i < 170; i++) o.push({ x: rr(), y: rr(), z: 0.25 + rr() * 0.75, p: rr() * TAU }); return o; })();
FXD.snoXVoid = {
  layer: 'back', life: 8,
  draw(ctx, e, age, env) {
    const f = snoCineF(env);
    if (f === null || f >= SNO_X_FINAL) { e.life = 0; return; }
    const V = env.V, K = V.h / 1080, k = clamp((f - 58) / 14, 0, 1) * (f > 296 ? clamp((302 - f) / 6, 0, 1) : 1);
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = k;
    // a faixa onde ele cai fica no violeta claro: ele é preto, e o rosto de estrelas precisa de escuro em volta
    const g = ctx.createLinearGradient(0, V.y, 0, V.y + V.h);
    g.addColorStop(0, '#0c0d30'); g.addColorStop(0.42, '#2a2868'); g.addColorStop(0.72, '#7f6ab8'); g.addColorStop(1, '#d9b9cc');
    ctx.fillStyle = g; ctx.fillRect(V.x, V.y, V.w, V.h);
    // queda: rápida até o silêncio, quase parada no rosto
    const fall = f < 170 ? (f - 58) * 11 : (170 - 58) * 11 + (f - 170) * 0.6;
    const streak = f < 170 ? 1 : clamp(1 - (f - 170) / 16, 0, 1);
    for (const st of SNO_FALL_STARS) {
      const x = V.x + st.x * V.w, y = V.y + (((st.y * V.h - fall * st.z * K) % V.h) + V.h) % V.h, tw = 0.55 + 0.45 * Math.sin(env.time * 2 + st.p);
      ctx.globalAlpha = k * (0.4 + tw * 0.6) * clamp(1.1 - (y - V.y) / V.h * 0.9, 0.1, 1);
      const L = streak * st.z * 30 * K;
      ctx.fillStyle = SNO_C.star;
      ctx.fillRect(x, y, Math.max(1.4, 2.6 * st.z * K), Math.max(1.4, 2.6 * st.z * K) + L);
    }
    ctx.restore();
  },
};
// portas abertas: nascem pequenas lá embaixo, crescem e passam pela câmera
FXD.snoXDoorFly = {
  layer: 'back', life: 1,
  draw(ctx, e, age, env) {
    const f = snoCineF(env);
    if (f === null) { e.life = 0; return; }
    const D = env.M.fighters[e.target], u = clamp((f - e.f0) / 22, 0, 1), V = env.V, K = V.h / 1080;
    const z = 0.14 + u * u * 3.2, sx = Camera.toScreen(V, env.cam, D.x, D.y - 100);
    const cx = sx[0] + (e.side * (240 - u * 90)) * K, cy = sx[1] + (420 - u * 880) * K;
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = clamp(u * 5, 0, 1) * clamp((1 - u) * 6, 0, 1);
    snoDrawDoor(ctx, cx, cy + 230 * K * z, 460 * K * z, 0.2 + u * 0.8, e.side, 1);
    ctx.restore();
  },
};

// ---------- o rosto de estrelas ----------
FXD.snoXFace = {
  layer: 'back', life: 8,
  draw(ctx, e, age, env) {
    const f = snoCineF(env);
    if (f === null || f >= 298) { e.life = 0; return; }
    const V = env.V, K = V.h / 1080, cx = V.x + V.w / 2, cy = V.y + V.h * 0.5 + Math.sin(env.time * 0.5) * 6 * K, R = V.h * 0.4;
    const inK = clamp((f - 180) / 30, 0, 1), lines = clamp((f - 198) / 18, 0, 1), eyes = Ease.back(clamp((f - 216) / 7, 0, 1)), out = f > 284 ? clamp((298 - f) / 14, 0, 1) : 1;
    const P = q => [cx + q[0] * R, cy + q[1] * R];
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = out;
    // a máscara escura do rosto: o céu fica mais fundo onde ele está, e as estrelas leem melhor
    if (inK > 0) {
      ctx.globalAlpha = out * inK * 0.72;
      const mask = SNO_FACE.pts.slice(0, 26).map(P);
      poly(ctx, mask); ctx.closePath(); ctx.fillStyle = '#080a2c'; ctx.fill();
      ctx.globalAlpha = out;
    }
    // as linhas se ligam aos poucos, como quem desenha constelações
    const nL = Math.floor(lines * SNO_FACE.lines.length);
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(226,226,255,0.86)'; ctx.lineWidth = 2.8 * K;
    for (let i = 0; i < nL; i++) { const [a, b] = SNO_FACE.lines[i], p = P(SNO_FACE.pts[a]), q = P(SNO_FACE.pts[b]); ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke(); }
    const n = Math.floor(inK * SNO_FACE.pts.length);
    for (let i = 0; i < n; i++) {
      const p = P(SNO_FACE.pts[i]), big = i < 45, tw = 0.6 + 0.4 * Math.sin(env.time * 2.4 + i);
      if (big) snoSpark(ctx, p[0], p[1], (9 + tw * 4) * K, SNO_C.star);
      else { ctx.fillStyle = SNO_C.star; ctx.globalAlpha = out * tw; ctx.fillRect(p[0] - 1.6 * K, p[1] - 1.6 * K, 3.4 * K, 3.4 * K); ctx.globalAlpha = out; }
    }
    // os olhos são os dele: duas fendas fechadas que abrem de uma vez, e dentro de cada uma um ponto de estrela enorme
    for (const q of SNO_EYES) {
      const p = P(q), rx = 0.17 * R, ry = 0.075 * R * eyes;
      ctx.strokeStyle = 'rgba(226,226,255,0.9)'; ctx.lineWidth = 3.4 * K;
      if (f >= 196 && eyes <= 0.02) { ctx.beginPath(); ctx.moveTo(p[0] - rx, p[1]); ctx.quadraticCurveTo(p[0], p[1] + 0.04 * R, p[0] + rx, p[1]); ctx.stroke(); }
      if (eyes <= 0.02) continue;
      const almond = (kx, ky) => { ctx.beginPath(); ctx.moveTo(p[0] - rx * kx, p[1]); ctx.quadraticCurveTo(p[0], p[1] - ry * 2 * ky, p[0] + rx * kx, p[1]); ctx.quadraticCurveTo(p[0], p[1] + ry * 2 * ky, p[0] - rx * kx, p[1]); ctx.closePath(); };
      almond(1.12, 1.25); ctx.fillStyle = '#e2e2ff'; ctx.fill();
      almond(1, 1); ctx.fillStyle = '#05061e'; ctx.fill();
      const tw = 0.92 + Math.sin(env.time * 6 + q[0] * 9) * 0.08, Rs = 0.15 * R * eyes * tw;
      snoSpark(ctx, p[0], p[1], Rs * 1.7, '#8a7ad8');
      snoSpark(ctx, p[0], p[1], Rs * 1.25, SNO_C.star);
      ctx.fillStyle = '#ffffff'; circle(ctx, p[0], p[1], Rs * 0.2); ctx.fill();
    }
    ctx.restore();
  },
};

// ---------- as mãos de areia ----------
// atrás do corpo: os braços enormes que sobem curvos, e as palmas
function snoXHandPos(f, x, y, side) {
  const up = Ease.o(clamp((f - 232) / 14, 0, 1));
  return { up, wx: x + side * lerp(430, 54, up), wy: y + lerp(360, 40, up) };
}
FXD.snoXHandsBack = {
  layer: 'back', life: 8,
  draw(ctx, e, age, env) {
    const f = snoCineF(env), D = env.M.fighters[e.target];
    if (f === null || f >= 296) { e.life = 0; return; }
    const x = D.x, y = D.y - 104;
    for (const s of [-1, 1]) {
      const { wx, wy } = snoXHandPos(f, x, y, s), rr = rng(s + 5);
      const arm = catmullPts([[x + s * 620, y + 780], [x + s * 500, y + 430], [wx + s * 170, wy + 160], [wx + s * 30, wy + 40], [wx, wy]], 4);
      snoSandStroke(ctx, arm, 112, 50, rr, { dots: 46 });
      snoSandHand(ctx, wx, wy, s > 0 ? -Math.PI + 0.5 : -0.5, 62, 0.9, 40 + s, { dots: 30 });
    }
  },
};
// na frente: só os dedos, fechando por cima do corpo, com vão: ele continua à vista
FXD.snoXHands = {
  layer: 'front', life: 8,
  draw(ctx, e, age, env) {
    const f = snoCineF(env), D = env.M.fighters[e.target];
    if (f === null || f >= 296) { e.life = 0; return; }
    const x = D.x, y = D.y - 104, sq = e.sq || 0, grip = clamp((f - 240) / 8, 0, 1);
    for (const s of [-1, 1]) {
      const { wx, wy } = snoXHandPos(f, x, y, s), rr = rng(s + 9);
      for (let i = 0; i < 4; i++) {
        const v = i / 3 - 0.5, reach = lerp(10, 66 + (1 - Math.abs(v)) * 18 + sq * 10, grip);
        const y0 = wy - 26 + v * 96, pts = catmullPts([[wx + s * 18, y0 + 22], [wx - s * reach * 0.5, y0 - 18], [wx - s * reach, y0 + v * 10]], 3);
        snoSandStroke(ctx, pts, 25, 12, rr, { dots: 7 });
      }
    }
    if (e.sq) e.sq *= 0.9;
  },
};

// ---------- a ampulheta do céu ----------
FXD.snoXGlass = {
  layer: 'back', life: 8,
  draw(ctx, e, age, env) {
    const f = snoCineF(env);
    if (f === null || f >= 298) { e.life = 0; return; }
    const V = env.V, K = V.h / 1080, look = snoLook();
    const inK = Ease.back(clamp((f - 266) / 8, 0, 1)), turn = Ease.io ? Ease.io(clamp((f - 274) / 18, 0, 1)) : clamp((f - 274) / 18, 0, 1);
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    snoDrawHourglass(ctx, V.x + V.w * 0.5, V.y + V.h * 0.44, V.h * 0.31 * inK, turn * Math.PI, clamp((f - 266) / 24, 0, 1), env.time, look);
    void K;
    ctx.restore();
  },
};
// a areia sobe do chão em volta de quem vai dormir
FXD.snoXRise = {
  layer: 'back', life: 2,
  draw(ctx, e, age, env) {
    const D = env.M.fighters[e.target], t = env.time, k = clamp(age / 0.8, 0, 1), rr = rng(e.seed);
    for (let i = 0; i < 64; i++) {
      const a = rr() * TAU + t * (1 + rr()), r = 40 + rr() * 80, h = ((rr() * 400 + age * 220 * (0.5 + rr())) % 400) * k, gx = D.x + Math.cos(a) * r, gy = -h, q = 2.4 + rr() * 2.8;
      ctx.fillStyle = SNO_C.ink; ctx.fillRect(gx - q / 2 - 0.8, gy - q / 2 + 0.8, q + 1.6, q + 1.6);
      ctx.fillStyle = i % 3 ? SNO_C.sand : SNO_C.hi; ctx.fillRect(gx - q / 2, gy - q / 2, q, q);
    }
  },
};

Object.assign(Supreme.extra, {
  // o ar para: a música vai embora
  snoXHush() {
    if (typeof Music !== 'undefined') Music.duck(0.12, 0.5);
    Sound.sfx('snoDrone', 0.8);
    ScreenFX.barsTarget = 1;
    Kairos.grade({ sat: 0.6, tint: [0.92, 0.93, 1.12], contrast: 1.1 }, 1.4, 0.8);
  },
  snoXSandRise(e, G, A, D) { Effects.spawn('snoXRise', { target: D.slot, life: 1.6 }); Sound.sfx('snoHiss', 1); snoDust(D.x, -4, 10, { flat: 0.4, size: 18 }); },
  // a cabeça cai, o olho fecha
  snoXEyeShut(e, G, A, D) {
    Effects.spawn('snoTag', { p: [D.x, D.y - 250], text: 'DORMINDO', color: '#f8ecc2', size: 32, life: 1 });
    Sound.sfx('snoNap', 1);
    Kairos.ramp(0.6, 0.3);
  },
  // o chão some: não quebra, só deixa de estar lá
  snoXFloorGone(e, G, A, D) {
    Effects.spawn('snoXVoid', { life: 8 });
    Kairos.wave(D.x, 0, { amp: 40, r: 900, life: 0.9 });
    Kairos.shot({ dur: 1.3, zoom: [[0, 0], [0.7, -0.08], [1.3, -0.04]], dutch: [[0, 0], [1.3, -4]] }, { dir: A.face });
    Sound.sfx('snoRealm', 1);
    Camera.shake(8, 0.6);
  },
  snoXFallBegin() { Sound.sfx('snoFall', 1); },
  // uma porta nasce lá embaixo, cresce e passa
  snoXDoor(e, G, A, D) {
    Effects.spawn('snoXDoorFly', { f0: e.f, target: D.slot, side: e.o.i % 2 ? 1 : -1, life: 0.6 });
    Sound.sfx('snoDoorOpen', 0.9);
    Kairos.shot('bump', { dir: e.o.i % 2 ? 1 : -1 });
  },
  // silêncio: nada toca por mais de meio segundo
  snoXSilence() {
    if (typeof Music !== 'undefined') Music.duck(0, 0.3);
    Kairos.ramp(0.8, 0.4);
    Effects.spawn('snoXFace', { life: 8 });
  },
  snoXStars() { Sound.sfx('snoStars', 0.5); Kairos.shot({ dur: 1.6, zoom: [[0, 0], [1.6, -0.06]] }); },
  // os olhos
  snoXEyesOpen() {
    Kairos.impactFrame(2, { ink: SNO_INK_RGB, paper: [255, 248, 224] });
    Kairos.bloom(1, 0.7); Kairos.chroma(0.6, 0.5);
    Kairos.wave(0, -200, { amp: 22, r: 1200, life: 0.8 });
    Sound.sfx('snoEyes', 1);
    Camera.shake(6, 0.4);
  },
  snoXHands(e, G, A, D) { Effects.spawn('snoXHandsBack', { target: D.slot, life: 8 }); Effects.spawn('snoXHands', { target: D.slot, life: 8 }); Sound.sfx('snoGrip', 1); Sound.sfx('snoHiss', 1); },
  snoXSqueeze(e, G, A, D) {
    const q = Effects.list.find(k => k.type === 'snoXHands');
    if (q) q.sq = 1;
    snoSpray(D.x, D.y - 110, 24, { spread: 340, speed: 700 });
    Kairos.wave(D.x, D.y - 110, { amp: 18, r: 280, life: 0.3 });
    Kairos.shot('bump', { dir: A.face });
    Camera.shake(10, 0.26);
  },
  // a ampulheta do céu vira: o som é uma coisa pesada girando muito devagar
  snoXHourglass() {
    Effects.spawn('snoXGlass', { life: 8 });
    Sound.sfx('snoHourFlip', 1);
    Kairos.shot({ dur: 0.7, zoom: [[0, 0], [0.7, 0.05]], dutch: [[0, 0], [0.7, 3]] });
  },
  // tudo racha até a luz do palco real
  snoXCrack() {
    Effects.spawn('snoGlass', { life: 0.6 });
    Sound.sfx('snoShatter', 0.8);
    ScreenFX.doFlash(0.5, '248,236,194');
  },
  // o golpe seco
  snoXSnap(e, G, A, D) {
    const x = D.x, y = D.y - 110;
    Kairos.impactFrame(4, { ink: SNO_INK_RGB, paper: SNO_PAPER_RGB });
    Kairos.grade({ sat: 0.2, tint: [1.02, 1.0, 0.96], contrast: 1.3 }, 0.8, 1);
    Kairos.wave(x, y, { amp: 45, r: 900, life: 0.8 });
    Kairos.blur(x, y, 1, 0.45);
    Kairos.chroma(1, 0.5);
    Kairos.shot({ dur: 1.2, zoom: [[0, 0], [0.05, 0.16], [0.5, 0.06], [1.2, 0]], dutch: [[0, 0], [0.05, 3], [0.5, 1], [1.2, 0]] }, { dir: A.face });
    Kairos.ramp(0.3, 0.5);
    snoSpray(x, y, 40, { spread: 350, speed: 960, size: 3.6 });
    if (Kairos.gl) Kairos.debris('snoMothWing', x, y, 14, { spread: 360, speed: 420, size: 12, colors: [0xefe8d2, 0xb7ad90], life: 2, floats: true, z: 60, vz: 180 });
    Camera.shake(26, 0.7);
    if (typeof Music !== 'undefined') Music.duck(1, 2);
  },
  snoXEnd(e, G, A) {
    const v = G.views[A.slot];
    if (v && v.extra && v.S) v.extra.burst(v.S.hF[0], v.S.hF[1], 18, 120);
    Sound.sfx('snoHiss', 0.6);
    ScreenFX.barsTarget = 0;
  },
});
