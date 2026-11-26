// O Credor: o supremo do Constantino. A tela apaga, só a brasa do cigarro fica acesa; o círculo se risca sozinho no chão; o
// chão racha, mãos e rostos saem; e aquilo sobe, enorme, contra um disco de sangue: silhueta preta opaca com chifres, costelas
// à mostra, olhos que abrem depois de um silêncio, correntes e baba com física, o braço de cordas que agarra e aperta. No fim,
// a boca. Tudo é apresentação; o roteiro e o dano estão em CINE.ctnCredor (moves/constantino-special.js).
'use strict';

const CTN_DEMON_H = 620;       // altura do Credor, de pé
const CTN_DEMON_BACK = 150;    // distância atrás da vítima
const CTN_DEMON_RISE_K = 26;   // mola da subida
const CTN_DEMON_RISE_Z = 7.5;
const CTN_DEMON_SPRING = 40, CTN_DEMON_DAMP = 7;  // mola da cabeça (atrasa, chicoteia)
const CTN_ARM_LEN = 470, CTN_ARM_N = 8;
const CTN_ROPE_N = 7;

Kairos.defineKind('ctnTooth', T => { const g = new T.ConeGeometry(0.42, 1.5, 5); return g; });

// ---------- apagão e o disco de sangue ----------
FXD.ctnXBlackout = {
  layer: 'back', life: 8,
  draw(ctx, e, age, env) {
    const c = env.M.cine;
    if (!c || c.id !== 'ctnCredor') { e.life = Math.min(e.life, age + 0.4); e.out = (e.out || 0) + 0.04; }
    const f = c ? c.f : CTN_X_LEN;
    const a = clamp(f / 6, 0, 1) * (f > 262 ? clamp((CTN_X_LEN - f) / 28, 0, 1) : 1) * (e.out ? Math.max(0, 1 - e.out * 3) : 1) * 0.93;
    const V = env.V;
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = `rgba(4,2,4,${a})`;
    ctx.fillRect(V.x, V.y, V.w, V.h);
    ctx.restore();
  },
};
// a luz da brasa no rosto dele: a única coisa acesa
FXD.ctnXEmberLight = {
  layer: 'back', life: 8,
  draw(ctx, e, age, env) {
    const c = env.M.cine, v = typeof G !== 'undefined' ? G.views[e.slot] : null;
    if (!c || !v || !v.S || !v.extra || c.f > e.until) { e.life = Math.min(e.life, age); return; }
    const p = v.extra.ember, k = 0.75 + Math.sin(env.time * 9) * 0.12;
    const g = ctx.createRadialGradient(p[0], p[1], 0, p[0], p[1], 120 * k);
    g.addColorStop(0, 'rgba(255,150,70,0.5)');
    g.addColorStop(0.4, 'rgba(160,50,24,0.24)');
    g.addColorStop(1, 'rgba(60,10,8,0)');
    ctx.fillStyle = g; circle(ctx, p[0], p[1], 120 * k); ctx.fill();
  },
};

// ---------- o Credor ----------
class CtnCredor {
  constructor(x, f) {
    this.x = x; this.f = f;           // f = lado para onde ele olha
    this.rise = 0; this.riseV = 0; this.riseT = 0;
    this.hx = 0; this.hy = 0; this.hvx = 0; this.hvy = 0; // desvio da cabeça (mola)
    this.lean = 0; this.leanT = 0; this.jaw = 0; this.jawT = 0.1; this.eyes = 0; this.eyesT = 0; this.breath = 0;
    this.arm = new PhysRope(CTN_ARM_N, CTN_ARM_LEN, { grav: 900, damp: 0.96, floor: 0 });
    this.arm2 = new PhysRope(CTN_ARM_N, CTN_ARM_LEN * 0.82, { grav: 900, damp: 0.96, floor: 0 });
    this.chainA = new PhysRope(CTN_ROPE_N + 3, 150, { grav: 1700, damp: 0.985, floor: 0 });
    this.chainB = new PhysRope(CTN_ROPE_N + 3, 130, { grav: 1700, damp: 0.985, floor: 0 });
    this.droolA = new PhysRope(CTN_ROPE_N, 64, { grav: 1400, damp: 0.97, floor: 0 });
    this.droolB = new PhysRope(CTN_ROPE_N, 42, { grav: 1400, damp: 0.97, floor: 0 });
    this.grip = 0; this.gripT = 0; this.hand = null; this.squeeze = 0;
    this.t = 0;
  }
  // pontos do corpo, em mundo
  yOff() { return (1 - this.rise) * CTN_DEMON_H * 1.08; }
  pt(lx, ly) { return [this.x + this.f * lx, ly + this.yOff()]; }
  step(D, live) {
    if (!live) return;
    this.t++;
    const k = CTN_DEMON_RISE_K, z = CTN_DEMON_RISE_Z;
    this.riseV += (k * (this.riseT - this.rise) - z * this.riseV) * DT;
    this.rise += this.riseV * DT;
    this.lean += (this.leanT - this.lean) * 0.08;
    this.jaw += (this.jawT - this.jaw) * 0.3;
    this.eyes += (this.eyesT - this.eyes) * 0.5;
    this.grip += (this.gripT - this.grip) * 0.22;
    this.squeeze *= 0.84;
    this.breath = Math.sin(this.t * 0.05);
    // a cabeça é mola: atrasa quando o corpo sobe, chicoteia quando ele se inclina
    const tx = this.lean * 170, ty = this.lean * 90 + this.breath * 5;
    this.hvx += (CTN_DEMON_SPRING * (tx - this.hx) - CTN_DEMON_DAMP * this.hvx) * DT;
    this.hvy += (CTN_DEMON_SPRING * (ty - this.hy) - CTN_DEMON_DAMP * this.hvy) * DT;
    this.hx += this.hvx * DT * 60 * DT * 60 / 60; this.hy += this.hvy * DT * 60 * DT * 60 / 60;
    // braço de cordas: do ombro até a mão; pega na vítima ou fica caído no chão
    const sh = this.pt(52 + this.lean * 40, -430), sh2 = this.pt(-54 + this.lean * 40, -412);
    const rest = this.pt(330, -6);
    const dpos = D ? [D.x - this.f * 4, D.y - 112] : rest;
    this.hand = this.grip > 0.5 ? dpos : [lerp(rest[0], dpos[0], Math.max(0, this.grip * 2)), lerp(rest[1], dpos[1], Math.max(0, this.grip * 2))];
    this.arm.step(sh, this.hand, live);
    const rest2 = this.pt(-300, -6);
    this.arm2.step(sh2, rest2, live);
    // correntes e baba: só gravidade
    const wrist = this.arm.pts[CTN_ARM_N - 2];
    this.chainA.step(wrist, null, live);
    this.chainB.step(this.arm2.pts[CTN_ARM_N - 2], null, live);
    const head = this.headPos();
    this.droolA.step([head[0] + this.f * 46, head[1] + 66 + this.jaw * 40], null, live);
    this.droolB.step([head[0] + this.f * 18, head[1] + 62 + this.jaw * 42], null, live);
  }
  headPos() { const p = this.pt(84 + this.hx, -520 + this.hy); return p; }
  draw(ctx, env) {
    const f = this.f, rr = rng(9), rim = '#8d0f1f', ink = '#070406';
    ctx.save();
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.rect(-1e5, -1e5, 2e5, 1e5 + 3); ctx.clip();
    // braço de trás, com a mão cravada no chão
    this.drawArm(ctx, this.arm2, 52, 26, ink, rim, false);
    this.drawChain(ctx, this.chainB);
    // massa do corpo: quadril escondido no chão, ombros enormes, pescoço para a frente
    const P = (x, y) => this.pt(x + this.lean * (y / -520) * 60, y);
    const body = [P(-150, 24), P(-168, -130), P(-132, -280), P(-178, -380), P(-138, -448), P(-46, -476), P(26, -468), P(74, -448), P(150, -430), P(176, -372), P(128, -292), P(150, -150), P(136, 24)];
    ctnFill(ctx, catmullPts(body, 3), ink, rim, 4);
    // costelas e espinha, cor de osso velho
    ctx.strokeStyle = '#d8cbb2'; ctx.lineCap = 'round';
    for (let i = 0; i < 6; i++) {
      const y = -360 + i * 44 + this.breath * 3, w = 112 - i * 6;
      ctx.lineWidth = 6.5 - i * 0.5;
      ctx.beginPath();
      const a = P(8, y - 18), b = P(w, y + 2), c = P(w * 0.72, y + 26);
      ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(b[0], b[1], c[0], c[1]); ctx.stroke();
      const d = P(-w * 0.84, y + 6), e = P(-w * 0.62, y + 30);
      ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(d[0], d[1], e[0], e[1]); ctx.stroke();
    }
    ctx.lineWidth = 7;
    poly(ctx, [P(6, -390), P(10, -260), P(6, -110)]); ctx.stroke();
    // espinhos nas costas
    for (let i = 0; i < 7; i++) {
      const y = -420 + i * 46, a = P(-138 + i * 2, y), b = P(-208 - rr() * 24, y - 18), c = P(-136 + i * 2, y + 24);
      ctnFill(ctx, [a, b, c], ink, rim, 2.4);
    }
    // gola de carne e cicatrizes vermelhas
    ctx.strokeStyle = rim; ctx.lineWidth = 3.2;
    for (let i = 0; i < 5; i++) { const y = -130 + i * 26; poly(ctx, [P(-120 + rr() * 30, y), P(-30 + rr() * 30, y + 12), P(70 + rr() * 30, y - 6)]); ctx.stroke(); }
    this.drawChain(ctx, this.chainA);
    // pescoço e cabeça
    const H = this.headPos();
    const neck = catmullPts([this.pt(10 + this.lean * 30, -448), this.pt(40 + this.lean * 60 + this.hx * 0.4, -486 + this.hy * 0.4), [H[0], H[1] + 20]], 3);
    ctx.fillStyle = rim; taper(ctx, neck, 96, 66); ctx.fill();
    ctx.fillStyle = ink; taper(ctx, neck, 88, 58); ctx.fill();
    this.drawHead(ctx, H, env);
    // braço da frente por cima do corpo
    this.drawArm(ctx, this.arm, 64, 30, ink, rim, true);
    ctx.restore();
  }
  drawArm(ctx, rope, w0, w1, ink, rim, front) {
    if (!rope.ready) return;
    const pts = catmullPts(rope.pts.map(p => [p[0], p[1]]), 3);
    ctx.fillStyle = rim; taper(ctx, pts, w0 + 6, w1 + 6); ctx.fill();
    ctx.fillStyle = ink; taper(ctx, pts, w0, w1); ctx.fill();
    // tendões e o espinho do cotovelo
    const mid = rope.pts[Math.floor(CTN_ARM_N * 0.55)], nx = rope.pts[Math.floor(CTN_ARM_N * 0.55) + 1];
    const d = Math.atan2(nx[1] - mid[1], nx[0] - mid[0]) - Math.PI / 2;
    ctnFill(ctx, [[mid[0] - Math.sin(d) * 14, mid[1] + Math.cos(d) * 14], [mid[0] + Math.cos(d) * 56, mid[1] + Math.sin(d) * 56], [mid[0] + Math.sin(d) * 14, mid[1] - Math.cos(d) * 14]], ink, rim, 2.6);
    ctx.strokeStyle = 'rgba(141,15,31,0.8)'; ctx.lineWidth = 3;
    poly(ctx, pts.slice(1, -2).map((p, i) => [p[0] + Math.sin(i * 0.8) * w1 * 0.3, p[1] + Math.cos(i * 0.8) * w1 * 0.3])); ctx.stroke();
    // grilhão no pulso
    const w = rope.pts[CTN_ARM_N - 2];
    ctx.fillStyle = '#1c1c22'; ctx.strokeStyle = '#6e6e78'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.ellipse(w[0], w[1], w1 * 0.76, w1 * 0.5, 0.4, 0, TAU); ctx.fill(); ctx.stroke();
    if (front) return;
    // a mão cravada no chão
    const h = rope.pts[CTN_ARM_N - 1];
    for (let i = 0; i < 4; i++) {
      const u = i / 3 - 0.5, tip = [h[0] + u * 90, 2];
      ctx.strokeStyle = rim; ctx.lineWidth = 15; poly(ctx, [[h[0] + u * 26, h[1] - 12], tip]); ctx.stroke();
      ctx.strokeStyle = ink; ctx.lineWidth = 11; poly(ctx, [[h[0] + u * 26, h[1] - 12], tip]); ctx.stroke();
    }
  }
  drawChain(ctx, rope) {
    if (!rope.ready) return;
    ctx.lineCap = 'butt';
    for (let i = 1; i < rope.pts.length; i++) {
      const a = rope.pts[i - 1], b = rope.pts[i], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      ctx.strokeStyle = '#000'; ctx.lineWidth = 7; poly(ctx, [a, b]); ctx.stroke();
      ctx.strokeStyle = i % 2 ? '#74747e' : '#44444c'; ctx.lineWidth = 4; poly(ctx, [a, m]); ctx.stroke();
    }
    ctx.lineCap = 'round';
  }
  drawHead(ctx, H, env) {
    const f = this.f, ink = '#070406', rim = '#a11223', bone = '#d8cbb2', S = 1.36;
    ctx.save();
    ctx.translate(H[0], H[1]);
    ctx.rotate(f * (0.1 + this.lean * 0.3));
    ctx.scale(f * S, S);
    // chifres: base larga, curvando para trás e para cima
    const horn = (bx, by, c1x, c1y, tx, ty, w) => {
      ctx.fillStyle = ink; ctx.strokeStyle = rim; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(bx - w, by); ctx.quadraticCurveTo(c1x - w * 0.5, c1y, tx, ty); ctx.quadraticCurveTo(c1x + w * 0.8, c1y + w, bx + w, by); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = bone; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
      poly(ctx, [[lerp(c1x, tx, 0.62), lerp(c1y, ty, 0.62)], [tx, ty]]); ctx.stroke();
    };
    horn(-40, -58, -96, -110, -60, -218, 26);
    horn(14, -68, 40, -128, 86, -196, 22);
    // crânio alongado
    ctnFill(ctx, [[-72, -40], [-54, -74], [-4, -86], [50, -74], [78, -30], [84, 10], [70, 40], [24, 52], [-30, 44], [-68, 14]], ink, rim, 3);
    // máscara de osso sobre o rosto
    ctnFill(ctx, [[-10, -66], [44, -62], [70, -28], [78, 8], [60, 34], [24, 40], [4, 16], [-4, -24]], '#1a1214', '#3d2a2c', 2);
    // boca: o maxilar de cima parado, o de baixo cai com a mola
    const j = 10 + this.jaw * 112;
    ctnFill(ctx, [[-22, 30], [70, 26], [78, 32 + j * 0.2], [66, 44 + j], [14, 54 + j], [-36, 34 + j * 0.54]], ink, rim, 3);
    ctx.fillStyle = '#5a0710';
    poly(ctx, [[-10, 34], [66, 30], [58, 30 + j], [6, 38 + j], [-24, 32 + j * 0.4]]); ctx.closePath(); ctx.fill();
    ctx.fillStyle = bone;
    for (let i = 0; i < 7; i++) {
      const x = -14 + i * 12;
      poly(ctx, [[x, 30], [x + 5.5, 46 + (i % 2) * 12], [x + 11, 30]]); ctx.closePath(); ctx.fill();
      const yb = lerp(38 + j * 0.3, 30 + j, i / 6);
      poly(ctx, [[x, yb + 6], [x + 5.5, yb - 14 - (i % 2) * 10], [x + 11, yb + 6]]); ctx.closePath(); ctx.fill();
    }
    // olhos: fendas que abrem de vez
    const open = this.eyes;
    if (open > 0.02) {
      const glow = 0.8 + Math.sin(env.time * 12) * 0.2;
      for (const [x, y, sc] of [[14, -24, 1], [54, -22, 0.82]]) {
        ctx.fillStyle = '#100406';
        ctx.beginPath(); ctx.ellipse(x, y, 16 * sc, 16 * open * sc, 0.22, 0, TAU); ctx.fill();
        ctx.fillStyle = `rgb(255,${(200 + glow * 45) | 0},${(120 + glow * 60) | 0})`;
        ctx.strokeStyle = '#ff3a1c'; ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.ellipse(x, y, 13 * sc, 10 * open * sc, 0.22, 0, TAU); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#100406';
        ctx.beginPath(); ctx.ellipse(x + 2, y, 2.2 * sc, 9 * open * sc, 0, 0, TAU); ctx.fill();
      }
    }
    ctx.restore();
    // baba: corda com peso
    ctx.save();
    for (const r of [this.droolA, this.droolB]) {
      if (!r.ready) continue;
      const pts = catmullPts(r.pts.map(p => [p[0], p[1]]), 2);
      ctx.fillStyle = '#000'; taper(ctx, pts, 8, 4); ctx.fill();
      ctx.fillStyle = '#8a1421'; taper(ctx, pts, 5, 2.2); ctx.fill();
    }
    ctx.restore();
  }
}

// o Credor no palco
FXD.ctnCredor = {
  layer: 'back', life: 8,
  step(e, age, env) {
    const c = env.M.cine;
    if (!e.C) e.C = new CtnCredor(e.x, e.f);
    const C = e.C;
    const D = env.M.fighters[e.target];
    if (c && c.id === 'ctnCredor') {
      const f = c.f;
      if (f >= 84) C.riseT = f >= 222 ? -0.12 : 1;
      C.eyesT = f >= 118 ? 1 : 0;
      C.gripT = f >= 118 && f < CTN_X_BITE ? 1 : 0;
      C.leanT = f >= 188 ? clamp((f - 188) / 16, 0, 1) * (f >= CTN_X_BITE + 10 ? 0.2 : 1) : f >= 150 ? 0.18 : 0;
      C.jawT = f >= CTN_X_BITE ? 0.16 : f >= 186 ? 1 : f >= 118 ? 0.32 : 0.1;
      // a cabeça vai até a vítima, na hora da mordida
      if (f >= 196 && f < CTN_X_BITE + 4) { const H = C.headPos(); C.hvx += ((D.x - H[0]) * e.f * 0.3 - 0) * 0.7; C.hvy += (D.y - 150 - H[1]) * 0.2; }
      C.step(D, true);
    } else {
      C.riseT = -0.12; C.gripT = 0; C.eyesT = 0;
      C.step(D, true);
      if (C.rise < 0.02 && !e.ended) { e.ended = true; e.life = Math.min(e.life, age + 0.1); }
    }
  },
  draw(ctx, e, age, env) {
    if (e.C) {
      const C = e.C;
      // disco de sangue atrás dele
      const k = clamp(C.rise * 1.2, 0, 1), cx = C.x, cy = -360;
      if (k > 0.01) {
        ctx.save();
        const R = 470 * Ease.o(k);
        const g = ctx.createRadialGradient(cx, cy, R * 0.1, cx, cy, R);
        g.addColorStop(0, '#d8352a'); g.addColorStop(0.45, '#a31220'); g.addColorStop(0.8, '#5a0912'); g.addColorStop(1, '#2a0509');
        ctx.fillStyle = g;
        circle(ctx, cx, cy, R); ctx.fill();
        ctx.strokeStyle = '#120205'; ctx.lineWidth = 6; ctx.stroke();
        ctx.restore();
      }
      C.draw(ctx, env);
    }
  },
};
// os dedos do Credor sobre quem está preso (por cima dos lutadores)
FXD.ctnCredorClaw = {
  layer: 'front', life: 8,
  draw(ctx, e, age, env) {
    const C = e.owner && e.owner.C, c = env.M.cine;
    if (!C || !c || c.f >= CTN_X_BITE) { e.life = Math.min(e.life, age); return; }
    if (C.grip < 0.5) return;
    const D = env.M.fighters[e.target], x = D.x, y = D.y - 112, f = C.f, sq = C.squeeze;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.translate(x, y); ctx.scale(-f, 1);
    const wrap = 0.62 + sq * 0.3;
    // palma atrás, cinco dedos enormes por cima do corpo
    for (let i = 0; i < 5; i++) {
      const u = i / 4 - 0.5, y0 = u * 90, L = 96 * wrap * (i === 0 ? 0.7 : 1);
      const pts = [[-52, y0 * 0.8], [-6, y0 * 1.05 - 8], [L * 0.8, y0 * 0.82 - 4 * Math.sin(i)]];
      const curve = catmullPts(pts, 3);
      ctx.fillStyle = '#8d0f1f'; taper(ctx, curve, 30, 18); ctx.fill();
      ctx.fillStyle = '#070406'; taper(ctx, curve, 26, 14); ctx.fill();
      const tip = pts[2];
      ctx.strokeStyle = '#d8cbb2'; ctx.lineWidth = 7;
      poly(ctx, [tip, [tip[0] + 22, tip[1] + 8]]); ctx.stroke();
    }
    ctx.restore();
  },
};
// mãos e rostos em volta de quem está preso
FXD.ctnXHandRing = {
  layer: 'back', life: 3,
  draw(ctx, e, age, env) {
    const up = Math.min(1, age / 0.25), x = e.x;
    for (let i = 0; i < 9; i++) {
      const a = i / 9, px = x + (a - 0.5) * 620;
      ctnShadowHand(ctx, px, 2, 120 + (i * 37) % 120, 14, up * clamp((age - a * 0.3) * 6, 0, 1), 0.2 + Math.sin(env.time * 6 + i) * 0.2, 30 + i * 3, Math.sin(env.time * 3 + i) * 0.14);
    }
  },
};

const ctnBlood3D = (x, y, n, o = {}) => {
  // mancha pequena: dezenas de gotas juntas viram um rio, e o chão ainda tem de durar a luta inteira
  Kairos.debris('drop', x, y, n, Object.assign({
    spread: 200, speed: 620, size: 8, life: 2.1, colors: CTN_BLOOD_COLORS, z: 80, vz: 260,
    onLand: lx => { if (Math.random() < 0.55) Decals.blood(lx, 2 + Math.random() * 2.6, (Math.random() - 0.5) * 240, 520, 150); },
  }, o));
};

Object.assign(FXP.moves, {
  // supremo: a lâmina na palma, devagar. Um único fio de sangue
  ctnXBlade(F, view) {
    const p = view.S.hF;
    Effects.spawn('ctnStar', { p: p.slice(), size: 14, spikes: 5, color: '#c1182c', core: '#5e0813', life: 0.16 });
    ctnDropBlood(p[0], p[1]);
    ScreenFX.darkTarget = 0.95;
  },
  ctnXDrip(F, view) {
    const p = view.S.hF;
    for (let i = 0; i < 3; i++) ctnDropBlood(p[0], p[1] + i * 4);
    Sound.sfx('ctnWhisper', 0.6);
  },
  // a palma no chão: é isso que chama
  ctnXPressFx(F) {
    const x = F.x + F.face * 40;
    Decals.crack(x, 80, 9, 3);
    Decals.pool(x, 42);
    Kairos.wave(x, -6, { amp: 26, r: 420, life: 0.5 });
    Kairos.debris('rock', x, -4, 12, { speed: 640, size: 12, color: 0x2b2024, spread: 110, z: 50 });
    Effects.spawn('ctnHandsUp', { x: x + F.face * 170, n: 4, H: 200, spread: 160, w: 17, life: 0.8 });
    Camera.shake(10, 0.3);
  },
});

Object.assign(FXP.events, {
  ctnCredorDebt(e, G) {
    if (e.n <= 0) return;
    const D = G.M.fighters[e.target];
    Effects.spawn('ctnTag', { p: [D.x, D.y - 260], text: `A CONTA: ${e.n}`, color: '#ffd27a', size: 34, life: 1.6 });
  },
});

Object.assign(Supreme.extra, {
  // a luz acaba, só a brasa fica
  ctnXBlack(e, G, A) {
    Effects.spawn('ctnXBlackout', { life: 8 });
    Effects.spawn('ctnXEmberLight', { slot: A.slot, until: 80, life: 8 });
    ScreenFX.darkTarget = 0.3; ScreenFX.barsTarget = 1;
    if (typeof Music !== 'undefined') Music.duck(0.08, 0.4);
    Sound.sfx('ctnDread', 1);
    Kairos.grade({ sat: 0.5, tint: [1.04, 0.9, 0.88], contrast: 1.14 }, 4.2, 0.9);
  },
  ctnXWhisper() { Sound.sfx('ctnWhisper', 1); Kairos.shot({ dur: 1.2, zoom: [[0, 0], [1.2, 0.05]], dutch: [[0, 0], [1.2, 0.8]] }); },
  // o círculo risca-se sozinho, enorme, sob os dois
  ctnXCircle(e, G, A, D) {
    const x = (A.x + D.x) / 2;
    Effects.spawn('ctnFloorSigil', { cine: true, f0: 20, until: 224, x, r: 250, arm: 32, paid: true, life: 8 });
    Sound.sfx('ctnScratch', 1); Sound.sfx('ctnScratch', 0.8, { pitch: 0.7 });
  },
  ctnXCrack(e, G, A, D) {
    const x = D.x + A.face * CTN_DEMON_BACK * 0.5;
    for (let i = 0; i < 5; i++) Decals.crack(x + (i - 2) * 130, 110, 9, 4);
    Kairos.wave(x, -8, { amp: 28, r: 620, life: 0.7 });
    Kairos.debris('rock', x, -4, 24, { speed: 820, size: 16, color: 0x2b2024, spread: 130, z: 80, vz: 300 });
    Particles.burst(PT.DUST, x, -4, 22, { dir: -90, spread: 170, speed: 420, size: 22, life: 1.0, alpha: 0.36, grow: 2, drag: 2.4, rgb: [40, 26, 30] });
    Camera.shake(16, 0.7);
    Sound.sfx('stomp', 1); Sound.sfx('ctnClaim', 1);
  },
  ctnXHands(e, G, A, D) {
    Effects.spawn('ctnXHandRing', { x: D.x, life: 2.8 });
    Sound.sfx('ctnClaim', 0.9);
  },
  // aquilo sobe
  ctnXRise(e, G, A, D) {
    const x = D.x + A.face * CTN_DEMON_BACK;
    const owner = Effects.spawn('ctnCredor', { x, f: -A.face, target: D.slot, life: 8 });
    owner.C = new CtnCredor(x, -A.face);
    Effects.spawn('ctnCredorClaw', { owner, target: D.slot, life: 8 });
    // a câmera sobe junto e fica lá em cima até a mão trazer a vítima para o quadro
    Kairos.shot({ dur: 2.0, zoom: [[0, 0], [0.9, -0.03], [2.0, 0]], dutch: [[0, 0], [1, -3], [2.0, 0]], panY: [[0, 0], [0.7, -130], [1.5, -140], [2.0, -60]] }, { dir: A.face });
    Kairos.wave(x, -40, { amp: 40, r: 860, life: 1.2 });
    Kairos.debris('rock', x, -4, 30, { speed: 900, size: 18, color: 0x2b2024, spread: 110, z: 120, vz: 500, life: 1.8 });
    Particles.burst(PT.SMOKE, x, -80, 26, { dir: -90, spread: 150, speed: 280, size: 46, life: 1.5, alpha: 0.55, grow: 1.8, drag: 1.6, rgb: [20, 10, 12], w: 260 });
    Camera.shake(20, 1.5);
    Sound.sfx('ctnRise', 1);
  },
  // rostos saindo do escuro
  ctnXFaces() { Effects.spawn('ctnDread', { a: 0, faces: 8, life: 1.2 }); Sound.sfx('ctnScream', 0.5); Sound.sfx('ctnWhisper', 1); },
  // os olhos: silêncio, e depois um estalo
  ctnXEyes(e, G) {
    Kairos.impactFrame(2, { ink: [10, 1, 4], paper: [235, 60, 40] });
    Kairos.chroma(0.9, 0.5); Kairos.bloom(1, 0.6);
    Sound.sfx('ctnEyes', 1);
    Camera.shake(8, 0.3);
    void G;
  },
  ctnXGrab(e, G, A, D) {
    Sound.sfx('ctnBone', 0.8); Sound.sfx('ctnRoar', 0.8);
    Kairos.wave(D.x, D.y - 110, { amp: 26, r: 340, life: 0.4 });
    Kairos.shot('slam', { dir: A.face });
    ctnBlood3D(D.x, D.y - 110, 10);
  },
  // aperto: a mão fecha, sangue e osso
  ctnXSqueeze(e, G, A, D) {
    const Q = Effects.list.find(q => q.type === 'ctnCredor');
    if (Q && Q.C) Q.C.squeeze = 1;
    ctnBlood3D(D.x, D.y - 110, 12);
    Kairos.debris('ctnBone', D.x, D.y - 110, 3, { speed: 520, size: 12, spread: 300, color: 0xd8cbb2, z: 60, vz: 200, life: 1.5 });
    Kairos.wave(D.x, D.y - 110, { amp: 16, r: 240, life: 0.3 });
    Kairos.shot('bump', { dir: A.face });
    Camera.shake(10, 0.26);
  },
  ctnXJaw(e, G, A) {
    Sound.sfx('ctnRoar', 1);
    Kairos.shot({ dur: 0.34, zoom: [[0, 0], [0.34, 0.1]], dutch: [[0, 0], [0.34, -1.6]] }, { dir: A.face });
    Kairos.grade('blood', 0.9, 1);
    Camera.shake(12, 0.34);
  },
  // a mordida
  ctnXBite(e, G, A, D) {
    const x = D.x, y = D.y - 110;
    Kairos.impactFrame(4, { ink: [14, 2, 6], paper: [228, 40, 36] });
    Kairos.grade('blood', 1.4, 1);
    Kairos.wave(x, y, { amp: 45, r: 900, life: 0.9 });
    Kairos.blur(x, y, 1, 0.55);
    Kairos.chroma(1, 0.7);
    ctnBlood3D(x, y, 44, { speed: 980, spread: 300, size: 10, life: 2.4 });
    Kairos.debris('ctnTooth', x, y, 10, { speed: 800, size: 12, spread: 280, color: 0xd8cbb2, z: 100, vz: 340, life: 1.8 });
    Kairos.debris('ctnBone', x, y, 8, { speed: 760, size: 14, spread: 300, color: 0xd8cbb2, z: 100, vz: 300, life: 1.8 });
    Kairos.shot({ dur: 1.3, zoom: [[0, 0], [0.05, 0.14], [0.5, 0.06], [1.3, 0]], dutch: [[0, 0], [0.05, 4], [0.5, 1.4], [1.3, 0]] }, { dir: A.face });
    Kairos.ramp(0.34, 0.5);
    bloodSpray(x, y, 26, A.face, 880, 200);
    Camera.shake(30, 0.8);
    Sound.sfx('ctnBite', 1);
  },
  ctnXSink() {
    Sound.sfx('ctnRise', 0.5, { pitch: 0.7 });
    Camera.shake(8, 0.8);
  },
  // nem olha: o isqueiro acende outro cigarro
  ctnXLighter(e, G, A) {
    Sound.sfx('ctnLighter', 1);
    const v = G.views[A.slot];
    if (v && v.extra) v.extra.cigOff = 0;
  },
  ctnXFade() {
    Sound.sfx('ctnDrag', 0.8);
    if (typeof Music !== 'undefined') Music.duck(1, 1.2);
  },
});
