// Visual dos golpes supremos: dragão chinês de gelo (corpo de serpente que segue a cabeça),
// lança do trovão em voo e empalada, super flash com glifo gigante e câmera cinematográfica.
'use strict';

// ---------- dragão de gelo ----------
function drawDragonHead(ctx, x, y, a, W, age, jaw) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(a);
  const flip = Math.cos(a) < 0 ? -1 : 1;
  ctx.scale(W / 24, (W / 24) * flip);
  const ja = jaw * 0.5;
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#2b86b8'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  const horn = [[-8, -16], [-34, -34], [-52, -38]];
  poly(ctx, horn); ctx.stroke();
  poly(ctx, [[-30, -31], [-36, -46]]); ctx.stroke();
  ctx.strokeStyle = '#e6fbff'; ctx.lineWidth = 3.5;
  poly(ctx, horn); ctx.stroke();
  poly(ctx, [[-30, -31], [-36, -46]]); ctx.stroke();
  ctx.fillStyle = '#bfefff'; ctx.strokeStyle = '#2b86b8'; ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    const bx = -10 - i * 9;
    poly(ctx, [[bx, -12 + i * 2], [bx - 22 - i * 4, -26 + i * 9 + Math.sin(age * 9 + i) * 3], [bx - 8, -2 + i * 2]]);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  ctx.fillStyle = '#f2fdff';
  ctx.save(); ctx.rotate(-ja);
  poly(ctx, [[-16, -16], [12, -16], [40, -8], [50, -2], [42, 2], [-14, 4]]); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffffff';
  for (let i = 0; i < 4; i++) { poly(ctx, [[14 + i * 8, 2], [18 + i * 8, 10], [22 + i * 8, 2]]); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  ctx.restore();
  ctx.save(); ctx.rotate(ja);
  ctx.fillStyle = '#d4f5ff';
  poly(ctx, [[-14, 2], [36, 6], [44, 10], [10, 16], [-12, 12]]); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffffff';
  for (let i = 0; i < 3; i++) { poly(ctx, [[16 + i * 8, 6], [20 + i * 8, -1], [24 + i * 8, 7]]); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  ctx.restore();
  ctx.fillStyle = '#0d3d5c';
  ctx.beginPath(); ctx.ellipse(4, -9 - ja * 10, 4.5, 2.6, -0.2, 0, TAU); ctx.fill();
  ctx.fillStyle = '#ffffff';
  circle(ctx, 5.5, -10 - ja * 10, 1.2); ctx.fill();
  ctx.restore();
}

FXD.dragonSnake = {
  layer: 'front', life: 8,
  // a cabeça anda no passo da simulação; o corpo segue o rastro dela como uma serpente
  step(e, age, env) {
    e.hist = e.hist || [];
    let head = e.head(env);
    if (head) { e.born = e.born === undefined ? age : e.born; e.exitT = null; }
    else if (e.born === undefined) {
      // a cabeça (projétil) ainda não nasceu: espera um pouco
      if (age > 1.5) e.life = Math.min(e.life, age);
      return;
    } else {
      if (e.exitT == null) e.exitT = age;
      const k = age - e.exitT;
      const d = e.lastDir || [0, -1];
      head = [e.last[0] + d[0] * k * 700, e.last[1] + d[1] * k * 700 - k * k * 900];
      if (k > 0.8) e.life = Math.min(e.life, age);
    }
    const H = e.hist;
    if (!H.length || Math.hypot(head[0] - H[0][0], head[1] - H[0][1]) > 2.5) {
      if (H.length) { const dx = head[0] - H[0][0], dy = head[1] - H[0][1], L = Math.hypot(dx, dy) || 1; e.lastDir = [dx / L, dy / L]; }
      H.unshift(head.slice());
      if (H.length > 500) H.pop();
    }
    e.last = head;
  },
  draw(ctx, e, age, env) {
    const H = e.hist;
    if (!H || H.length < 2) return;
    e.fade = e.exitT != null ? Math.max(0, 1 - (age - e.exitT) / 0.8) : Math.min(1, (age - (e.born || 0)) / 0.12);
    if (e.fade <= 0) return;
    const len = e.len || 640, W = e.w || 30, N = 64;
    // espinha: amostra o histórico da cabeça por comprimento de arco
    const arc = [0];
    for (let i = 1; i < H.length; i++) arc.push(arc[i - 1] + Math.hypot(H[i][0] - H[i - 1][0], H[i][1] - H[i - 1][1]));
    const total = Math.min(len, arc[arc.length - 1]);
    if (total < 20) return;
    const spine = [];
    let j = 0;
    for (let i = 0; i <= N; i++) {
      const s = (i / N) * total;
      while (j < arc.length - 2 && arc[j + 1] < s) j++;
      const a = H[j], b = H[Math.min(H.length - 1, j + 1)];
      const seg = (arc[j + 1] - arc[j]) || 1;
      const u = clamp((s - arc[j]) / seg, 0, 1);
      const x = lerp(a[0], b[0], u), y = lerp(a[1], b[1], u);
      spine.push({ x, y, u: i / N });
    }
    for (let i = 0; i < spine.length; i++) {
      const p = spine[i], q = spine[Math.min(spine.length - 1, i + 1)], o = spine[Math.max(0, i - 1)];
      const ang = Math.atan2(o.y - q.y, o.x - q.x);
      const wv = Math.sin(p.u * 9 - age * 9) * W * 0.35 * Math.min(1, p.u * 4);
      p.x -= Math.sin(ang) * wv; p.y += Math.cos(ang) * wv;
    }
    const width = u => W * (u < 0.08 ? lerp(0.7, 1, u / 0.08) : lerp(1, 0.12, Math.pow((u - 0.08) / 0.92, 1.2))) * (total / len * 0.4 + 0.6);
    const Lp = [], Rp = [];
    for (let i = 0; i < spine.length; i++) {
      const p = spine[i], q = spine[Math.min(spine.length - 1, i + 1)], o = spine[Math.max(0, i - 1)];
      const a = Math.atan2(o.y - q.y, o.x - q.x);
      const w = width(p.u);
      Lp.push([p.x - Math.sin(a) * w, p.y + Math.cos(a) * w]);
      Rp.push([p.x + Math.sin(a) * w, p.y - Math.cos(a) * w]);
      p.dir = a;
    }
    ctx.globalAlpha = e.fade;
    // brilho frio por baixo
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = 'rgba(120,210,255,0.22)';
    ctx.lineWidth = W * 2.6; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    poly(ctx, spine.map(p => [p.x, p.y])); ctx.stroke();
    ctx.restore();
    // espinhos dorsais
    ctx.fillStyle = '#d6f6ff'; ctx.strokeStyle = '#2b86b8'; ctx.lineWidth = 1.8;
    for (let i = 3; i < spine.length - 2; i += 3) {
      const p = spine[i], w = width(p.u), a = p.dir;
      const bx = p.x + Math.sin(a) * w * 0.9, by = p.y - Math.cos(a) * w * 0.9;
      const hs = w * 0.9 + 4;
      const tx = bx + Math.sin(a) * hs + Math.cos(a) * hs * 0.6, ty = by - Math.cos(a) * hs + Math.sin(a) * hs * 0.6;
      poly(ctx, [[bx - Math.cos(a) * w * 0.5, by - Math.sin(a) * w * 0.5], [tx, ty], [bx + Math.cos(a) * w * 0.4, by + Math.sin(a) * w * 0.4]]);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    // patas
    for (const lu of [0.2, 0.5]) {
      const p = spine[Math.round(lu * N)];
      if (!p) continue;
      const a = p.dir, w = width(p.u);
      for (const side of [-1, 1]) {
        const sw = Math.sin(age * 10 + lu * 7 + side) * 0.5;
        const bx = p.x - Math.sin(a) * w * 0.7, by = p.y + Math.cos(a) * w * 0.7;
        const la = a + Math.PI / 2 + side * 0.5 + sw;
        const kx = bx + Math.cos(la) * W * 1.1, ky = by + Math.sin(la) * W * 1.1;
        const fx = kx + Math.cos(la - 0.9) * W * 0.9, fy = ky + Math.sin(la - 0.9) * W * 0.9;
        ctx.strokeStyle = '#2b86b8'; ctx.lineWidth = 7; ctx.lineCap = 'round';
        poly(ctx, [[bx, by], [kx, ky], [fx, fy]]); ctx.stroke();
        ctx.strokeStyle = '#c9f2ff'; ctx.lineWidth = 4;
        poly(ctx, [[bx, by], [kx, ky], [fx, fy]]); ctx.stroke();
      }
    }
    // corpo
    const hx = spine[0].x, hy = spine[0].y, tx = spine[spine.length - 1].x, ty = spine[spine.length - 1].y;
    const gr = ctx.createLinearGradient(hx, hy, tx, ty);
    gr.addColorStop(0, '#f2fdff'); gr.addColorStop(0.5, '#bdeeff'); gr.addColorStop(1, '#7fd2f5');
    ctx.fillStyle = gr;
    ctx.beginPath();
    ctx.moveTo(Lp[0][0], Lp[0][1]);
    for (let i = 1; i < Lp.length; i++) ctx.lineTo(Lp[i][0], Lp[i][1]);
    for (let i = Rp.length - 1; i >= 0; i--) ctx.lineTo(Rp[i][0], Rp[i][1]);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#2b86b8'; ctx.lineWidth = 2.4; ctx.stroke();
    // escamas e linha da barriga
    ctx.strokeStyle = 'rgba(43,134,184,0.75)'; ctx.lineWidth = 1.6;
    for (let i = 2; i < spine.length - 1; i += 2) {
      const p = spine[i], a = p.dir, w = width(p.u) * 0.75, c = Math.cos(a), s = Math.sin(a);
      poly(ctx, [[p.x - s * w + c * w * 0.5, p.y + c * w + s * w * 0.5], [p.x - c * w * 0.3, p.y - s * w * 0.3], [p.x + s * w + c * w * 0.5, p.y - c * w + s * w * 0.5]]);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 2;
    poly(ctx, spine.map((p, i) => [lerp(p.x, Lp[i][0], 0.5), lerp(p.y, Lp[i][1], 0.5)])); ctx.stroke();
    // cabeça e bigodes
    const h = spine[0];
    drawDragonHead(ctx, h.x, h.y, h.dir + Math.PI, W, age, e.jaw ? e.jaw(env, age) : 0.5);
    for (const side of [-1, 1]) {
      const wp = [];
      for (let i = 0; i < 9; i++) {
        const p = spine[Math.min(spine.length - 1, i * 2)], a = p.dir;
        const off = side * (W * 0.9 + i * 2.5) + Math.sin(age * 8 + i * 0.8 + side) * i * 1.8;
        wp.push([p.x - Math.sin(a) * off + Math.cos(a) * W * 1.3, p.y + Math.cos(a) * off + Math.sin(a) * W * 1.3]);
      }
      ctx.strokeStyle = 'rgba(230,250,255,0.95)'; ctx.lineWidth = 2.5;
      poly(ctx, wp); ctx.stroke();
    }
    const rr = rng(e.seed + Math.floor(env.frame / 3));
    ctx.fillStyle = 'rgba(255,255,255,0.95)';
    for (let i = 0; i < 14; i++) {
      const p = spine[Math.floor(rr() * spine.length)];
      const px = p.x + (rr() - 0.5) * W * 2.4, py = p.y + (rr() - 0.5) * W * 2.4, s = 1.5 + rr() * 2.5;
      poly(ctx, [[px, py - s * 2], [px + s * 0.5, py], [px, py + s * 2], [px - s * 0.5, py]]); ctx.closePath(); ctx.fill();
    }
    ctx.globalAlpha = 1;
  },
};

// posição da cabeça do dragão: segue o projétil, depois espirala em volta da vítima e a esmaga
function dragonHeadPos(slot) {
  return (env) => {
    const M = env.M;
    const P = M.projectiles.find(q => q.type === 'iceDragonHead' && q.owner === slot);
    if (P) return [P.x - P.vx * DT * (1 - env.alpha), P.y];
    const c = M.cine;
    if (c && c.id === 'iceDragon' && c.a === slot) {
      const D = M.fighters[1 - slot], f = c.f + env.alpha, face = c.face;
      if (f < 18) return [D.x - face * 10, D.y - 120];
      if (f < 104) { const th = (f - 18) * 0.17; const R = 120 + Math.sin(f * 0.05) * 20; return [D.x + Math.cos(th) * R * face, D.y - 110 + Math.sin(th) * R * 0.75]; }
      if (f < 118) return [D.x + face * 30, D.y - 50];
      return null;
    }
    return null;
  };
}

// ---------- lança do trovão ----------
const FREE_SPEAR_P = new Float32Array(NP);
function drawFreeSpear(ctx, butt, tip, zap, frame) {
  FREE_SPEAR_P[PX.zap] = zap;
  drawSpear(ctx, { butt, tip, P: FREE_SPEAR_P, R: CHARS.storm.R }, { t: frame, tassel: null, C: CHARS.storm });
}

PROJ.thunderSpear.draw = (ctx, P, x, y, G) => {
  const dir = sgn(P.vx);
  const tip = [x + dir * 120, y], butt = [x - dir * 90, y];
  ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(x, y, 0, x, y, 150);
  g.addColorStop(0, 'rgba(255,245,190,0.5)');
  g.addColorStop(1, 'rgba(150,110,255,0)');
  ctx.fillStyle = g; circle(ctx, x, y, 150); ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
  drawFreeSpear(ctx, butt, tip, 1, G.frame);
  const rr = rng(G.frame >> 1);
  for (let i = 0; i < 3; i++) drawElectric(ctx, jagged([x - dir * (200 + rr() * 120), y + (rr() - 0.5) * 40], [x - dir * 40, y], rr, 6, 16), 0.9, 1);
};
PROJ.iceDragonHead.draw = () => {};

FXD.impaledSpear = {
  layer: 'front', life: 4,
  draw(ctx, e, age, env) {
    if (e.alive && !e.alive()) { e.life = age; return; }
    const S = e.view.S;
    const c = [lerp(S.hip[0], S.neck[0], 0.55), lerp(S.hip[1], S.neck[1], 0.55)];
    const a = (e.dir > 0 ? 0 : Math.PI) + e.dir * 0.12;
    const ux = Math.cos(a), uy = Math.sin(a);
    drawFreeSpear(ctx, [c[0] - ux * 130, c[1] - uy * 130], [c[0] + ux * 80, c[1] + uy * 80], 0.9, env.frame);
  },
};

// ---------- apresentação do supremo ----------
// zoom máximo do plano conjunto: a tela mostra 520/z unidades de altura e as faixas de cinema
// cobrem 22% dela; 370/altura-da-cena deixa os dois corpos inteiros com folga
const CINE_FIT = 370;
const CINE_LEAD = 6; // quadros de antecipação da trajetória roteirizada

const Supreme = {
  onFlash(e, G) {
    const F = G.M.fighters[e.slot], v = G.views[e.slot], C = CHARS[F.char];
    G.superUser = e.slot;
    ScreenFX.darkTarget = 0.9; ScreenFX.barsTarget = 1;
    ScreenFX.doFlash(0.35, '255,255,255');
    Effects.spawn('glyph', { follow: () => [v.S.hip[0] - F.face * 20, v.S.hip[1] - 120], ch: C.glyph, color: C.look.glowRGB || '255,255,255', size: 560, life: 1.9, alpha: 0.6, layer: 'back' });
    Effects.spawn('ring', { p: [F.x, F.y - 110], r0: 20, r1: 420, w: 8, life: 0.5, color: '255,255,255' });
    if (F.char === 'ice') Effects.spawn('seal', { p: [F.x, 0], r: 190, life: 2.2, spin: 1.2 });
    Sound.sfx('superFlash', 1);
    if (typeof Music !== 'undefined') Music.duck(0.35, 1.2);
  },

  onCineStart(e, G) {
    const ch = G.M.fighters[e.slot].char;
    ScreenFX.darkTarget = ch === 'ninja' ? 0.82 : 0.45; ScreenFX.barsTarget = 1;
  },

  onCineEnd(e, G) {
    ScreenFX.darkTarget = 0; ScreenFX.barsTarget = 0;
    G.superUser = -1;
    if (!G.koCam) Camera.over = null;
    if (typeof Music !== 'undefined') Music.duck(1, 0.8);
  },

  onCineHit(e, G) {
    const dv = G.views[e.target];
    FXP.hit(e.fx, e.px, e.py, e.dir, e.big, e.dmg);
    if (e.ls) Effects.spawn('lifeSteal', { from: [e.px, e.py], to: () => { const S = G.views[e.slot].S; return [lerp(S.hip[0], S.neck[0], 0.6), lerp(S.hip[1], S.neck[1], 0.6)]; }, n: 8, life: 0.7 });
    Sound.sfx(e.sfx || 'K', 0.9);
    dv.flash = 1;
    Camera.shake(6 + e.big * 5, 0.25);
    HUD.onEvent({ type: 'hit', slot: e.slot, combo: e.combo, dmg: e.dmg, counter: false, px: e.px, py: e.py }, G.M);
  },

  onFinal(e, G) {
    ScreenFX.doFlash(0.6);
    Camera.shake(26, 0.6); Camera.kick(0.14);
    Effects.spawn('ring', { p: [e.px, e.py], r0: 20, r1: 340, w: 10, life: 0.55 });
    Effects.spawn('speedlines', { dir: G.M.fighters[e.slot].face, life: 0.6, n: 34, alpha: 0.6 });
    Sound.sfx('boom', 1);
    if (!e.ko) Present.slow(G, 0.3, 0.7);
  },

  fx(e, G) {
    const M = G.M, A = M.fighters[e.slot], D = M.fighters[e.target], av = G.views[e.slot], dv = G.views[e.target];
    switch (e.name) {
      case 'roar': Sound.sfx('roar', 1); Camera.shake(10, 0.6); break;
      case 'slam':
        Decals.crack(D.x, 90, 9, 5); Decals.frost(D.x, 160);
        Effects.spawn('ring', { p: [D.x, 0], r0: 20, r1: 260, squash: 0.18, w: 8, life: 0.5, color: '200,245,255' });
        Particles.burst(PT.DEBRIS, D.x, -4, 14, { dir: -90, spread: 140, speed: 620, size: 7, life: 1.4, drag: 0.4, grav: 1500, spin: 14, rgb: [96, 96, 100] });
        shards(D.x, -10, 16, -90, 600, 160, 9);
        Camera.shake(18, 0.45); Sound.sfx('stomp', 1); Sound.sfx('shatter', 0.7);
        break;
      case 'encase':
        Effects.spawn('encase', { follow: () => [D.x, D.y], alive: () => !!(M.cine && M.cine.f < 150), life: 3, h: 200, w: 96, layer: 'mid' + e.target });
        Sound.sfx('freeze', 1);
        break;
      case 'focus':
        Effects.spawn('charge', { follow: () => av.S.hF, life: 0.25, r: 120, n: 22, color: '200,245,255' });
        break;
      case 'pin':
        Effects.spawn('impaledSpear', { view: dv, dir: e.face, alive: () => !!(M.cine && M.cine.f < 102), life: 3, layer: 'mid' + e.target });
        bloodSpray(D.x, D.y - 110, 16, e.face, 520);
        Sound.sfx('stab', 1); Camera.shake(12, 0.35);
        break;
      case 'skybolt':
        Effects.spawn('skybolt', { p: [D.x, D.y - 80], life: 0.36, w: 2.2 });
        StageFX.flash = 1; ScreenFX.doFlash(0.28, '255,250,220');
        Decals.scorch(D.x, 120);
        Sound.sfx('thunder', 0.9); Camera.shake(14, 0.4);
        break;
      case 'charge':
        Effects.spawn('charge', { follow: () => av.S.hF, life: 0.4, r: 160, n: 28, color: '255,235,140' });
        Sound.sfx('charge', 0.8);
        break;
      case 'dashStorm':
        Effects.spawn('speedlines', { dir: e.face, life: 0.35, alpha: 0.55 });
        Effects.spawn('bolt', { a: [A.x, A.y - 110], b: [D.x, D.y - 110], life: 0.28, w: 1.3, branches: 4, grow: 0.06 });
        Sound.sfx('dash', 1); Sound.sfx('zap', 0.8);
        break;
      case 'ripSpear': {
        const x = D.x, y = D.y - 110;
        Effects.spawn('impact', { p: [x, y], size: 140, spikes: 18, life: 0.35, color: STORM_RGB });
        for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; Effects.spawn('bolt', { a: [x, y], b: [x + Math.cos(a) * 220, y + Math.sin(a) * 220], life: 0.3, w: 0.9, branches: 2 }); }
        Sound.sfx('zapHit', 1);
        break;
      }
      default:
        if (Supreme.extra[e.name]) Supreme.extra[e.name](e, G, A, D, av, dv);
        break;
    }
  },
  extra: {}, // efeitos de cinemática registrados pelos personagens

  // movimentos de câmera do super flash e da cinemática
  camera(G) {
    const M = G.M;
    if (M.freeze) {
      const F = M.fighters[M.freeze.slot];
      const k = M.freeze.t / M.freeze.dur;
      Camera.over = { x: F.x + F.face * 40, y: F.y - 115, z: 1.45 + k * 0.15, w: Math.min(1, M.freeze.t / 6) };
      return true;
    }
    const c = M.cine;
    if (c && CINE[c.id].cam) {
      const S = CINE[c.id], keys = S.cam, A = M.fighters[c.a], D = M.fighters[1 - c.a];
      let i = 0;
      while (i < keys.length - 1 && keys[i + 1][0] <= c.f) i++;
      const k0 = keys[i], k1 = keys[Math.min(keys.length - 1, i + 1)];
      const u = k1[0] > k0[0] ? clamp((c.f - k0[0]) / (k1[0] - k0[0]), 0, 1) : 0;
      // mira onde o roteiro vai estar daqui a alguns quadros (a câmera suavizada não perde quedas rápidas)
      const pa = trackAt(c.tracks.a, c.f + CINE_LEAD);
      const pv = c.f < S.final.f ? trackAt(c.tracks.v, Math.min(c.f + CINE_LEAD, S.final.f - 1)) : [D.x + D.vx * 0.1, D.y + D.vy * 0.1];
      const ax = pa[0], ay = Math.min(0, pa[1]), dx = pv[0], dy = Math.min(0, pv[1]);
      // plano conjunto: corpo inteiro dos dois entre as faixas de cinema (afasta o zoom se um estiver no alto)
      const top = Math.min(ay, dy) - 200, bot = Math.max(ay, dy);
      const pt = t => (t === 'victim' ? [dx, dy - 120] : t === 'attacker' ? [ax, ay - 110] : [(ax + dx) / 2, (top + bot) / 2]);
      const zoom = key => (key[1] === 'mid' ? Math.min(key[2], CINE_FIT / (bot - top)) : key[2]);
      const p0 = pt(k0[1]), p1 = pt(k1[1]);
      const w = Ease.sine(u);
      Camera.over = { x: lerp(p0[0], p1[0], w), y: lerp(p0[1], p1[1], w), z: lerp(zoom(k0), zoom(k1), w), w: 1 };
      return true;
    }
    // supremo que não conectou: devolve a câmera e a tela
    if (G.superUser >= 0) {
      const F = M.fighters[G.superUser];
      if (F.st !== 'attack' || F.mv !== 'X') { ScreenFX.darkTarget = 0; ScreenFX.barsTarget = 0; G.superUser = -1; if (!G.koCam) Camera.over = null; if (typeof Music !== 'undefined') Music.duck(1, 0.8); }
      else if (Camera.over) { Camera.over.w = Math.max(0, Camera.over.w - 0.08); ScreenFX.darkTarget = 0.35; }
    }
    return false;
  },
};
