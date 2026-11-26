// Peças dos combos fluidos do Velho do Jarro, cada uma de um combo. Oito Taças: taças fantasmas de porcelana aparecem a cada
// soco e quebram, e no fim oito taças abrem em roda. Ladeira Abaixo: rastro de poeira inclinado e as estrelas girando na cabeça de
// quem levou a cabeçada. Poça de Vinho: a cabaça entorna uma poça de verdade no chão, ele escorrega nela, e a cabaça cravada levanta
// uma coroa de vinho. Brinde ao Céu: a lua cheia sobe atrás dos dois (o velho bebe com a lua). Abraço de Bêbado: duas taças tilintam
// no alto e o caminho da volta fica riscado a tinta. Pés de Palha: a sandália voa do pé, bate na cabeça e cai. Carroça
// Desgovernada: uma roda de carroça a tinta gira com ele. Tombo do Vaso: um vaso cai e quebra quando ele cai de costas. Cegonha Tonta:
// a garça a tinta abre as asas atrás dele. Jumento de Zhang: o jumento de papel recortado dá o coice junto. Só apresentação.
'use strict';

// ---------- taça de porcelana (branca, borda azul) ----------
function jarCupShape(ctx, x, y, r, a = 0, alpha = 1) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.globalAlpha *= alpha;
  jarInkFill(ctx, [[-r, -r * 0.5], [r, -r * 0.5], [r * 0.62, r * 0.42], [r * 0.3, r * 0.56], [-r * 0.3, r * 0.56], [-r * 0.62, r * 0.42]], '#f6f1e4', 2.2);
  ctx.strokeStyle = '#3f6aa8'; ctx.lineWidth = 1.6; poly(ctx, [[-r * 0.9, -r * 0.34], [r * 0.9, -r * 0.34]]); ctx.stroke();
  ctx.lineWidth = 1.1; ctx.beginPath(); ctx.arc(0, r * 0.05, r * 0.24, 0, TAU); ctx.stroke();
  ctx.fillStyle = JAR_AMBER; ctx.beginPath(); ctx.ellipse(0, -r * 0.5, r * 0.86, r * 0.16, 0, 0, TAU); ctx.fill();
  ctx.restore();
}
// a taça fantasma de cada soco das Oito Taças: aparece na mão, gira e estoura em cacos
FXD.jarCupGhost = {
  life: 0.34,
  draw(ctx, e, age) {
    const k = age / e.life, u = Ease.o(k);
    if (k > 0.7) return;
    jarCupShape(ctx, e.x + e.dir * u * 26, e.y - u * 22, 10 + u * 5, e.a + k * 3 * e.dir, k < 0.5 ? 1 : (0.7 - k) / 0.2);
  },
};
// oito taças em roda, que abrem e quebram com a cabaça
FXD.jarEightCups = {
  life: 0.7,
  draw(ctx, e, age) {
    const k = age / e.life, R = 40 + Ease.o(k) * 170;
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * TAU + k * 1.6, x = e.x + Math.cos(a) * R, y = e.y + Math.sin(a) * R * 0.6;
      jarCupShape(ctx, x, y, 12, a + Math.PI / 2, k < 0.6 ? 1 : (1 - k) / 0.4);
    }
    // o número do imortal no centro: 八 (oito)
    ctx.globalAlpha = k < 0.15 ? k / 0.15 : k > 0.6 ? (1 - k) / 0.4 : 1;
    ctx.font = `900 ${64 + k * 30}px "Noto Serif SC", "Songti SC", serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineWidth = 8; ctx.strokeStyle = JAR_INK_FX; ctx.strokeText('八', e.x, e.y);
    ctx.fillStyle = '#d0574a'; ctx.fillText('八', e.x, e.y);
  },
};
// estrelas que giram em volta da cabeça de quem levou a cabeçada
FXD.jarDizzyStars = {
  life: 1.2,
  draw(ctx, e, age, env) {
    const D = env.M && env.M.fighters[e.target];
    if (!D) return;
    const k = age / e.life, x = D.x, y = D.y - 200;
    ctx.globalAlpha = k > 0.75 ? (1 - k) / 0.25 : 1;
    for (let i = 0; i < 4; i++) {
      const a = env.time * 7 + i / 4 * TAU, sx = x + Math.cos(a) * 34, sy = y + Math.sin(a) * 9;
      const pts = [];
      for (let j = 0; j < 10; j++) { const b = j / 10 * TAU - Math.PI / 2, r = j % 2 ? 3.6 : 8.4; pts.push([sx + Math.cos(b) * r, sy + Math.sin(b) * r]); }
      jarInkFill(ctx, pts, '#ffd27a', 2);
    }
  },
};
// a poça de vinho no chão (fica um tempo, e ele escorrega nela)
FXD.jarPuddle = {
  layer: 'back', life: 3,
  draw(ctx, e, age, env) {
    const k = age / e.life, grow = Ease.o(Math.min(1, age / 0.35)), W = e.w * grow * (k > 0.7 ? 1 - (k - 0.7) / 0.3 * 0.6 : 1);
    ctx.globalAlpha = k > 0.75 ? (1 - k) / 0.25 : 1;
    ctx.save(); ctx.translate(e.x, 5); ctx.scale(1, 0.2);
    ctx.fillStyle = JAR_INK_FX; ctx.beginPath(); ctx.ellipse(0, 0, W + 4, W * 0.62 + 4, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#b8642a'; ctx.beginPath(); ctx.ellipse(0, 0, W, W * 0.62, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = JAR_AMBER; ctx.beginPath(); ctx.ellipse(-W * 0.1, -W * 0.1, W * 0.74, W * 0.4, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = JAR_AMBER_HI; ctx.lineWidth = 6;
    const r = (env.time * 60) % W;
    ctx.beginPath(); ctx.ellipse(0, 0, r, r * 0.62, 0, 0, TAU); ctx.stroke();
    ctx.restore();
  },
};
// a lua cheia que sobe atrás do brinde
FXD.jarMoon = {
  layer: 'back', life: 1.4,
  draw(ctx, e, age) {
    const k = age / e.life, up = Ease.o(Math.min(1, k * 2.4)), R = 120;
    ctx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : Math.min(1, k * 4);
    const x = e.x, y = -260 - up * 120;
    ctx.fillStyle = 'rgba(255,240,200,0.35)'; circle(ctx, x, y, R * 1.3); ctx.fill();
    jarInkFill(ctx, catmullPts(Array.from({ length: 14 }, (_, i) => { const a = i / 14 * TAU; return [x + Math.cos(a) * R, y + Math.sin(a) * R]; }).concat([[x + R, y]]), 1), '#fbefc8', 4);
    // manchas da lua, e a silhueta da cabaça cruzando
    ctx.fillStyle = 'rgba(200,170,110,0.45)';
    for (const [dx, dy, r] of [[-30, -20, 22], [26, 10, 16], [-6, 40, 12], [40, -38, 9]]) { circle(ctx, x + dx, y + dy, r); ctx.fill(); }
    ctx.save(); ctx.globalAlpha *= 0.85;
    ctx.fillStyle = JAR_INK_FX; ctx.translate(x - R * 0.2 + k * 60, y + 10); ctx.rotate(-0.4 + k);
    circle(ctx, 0, 16, 26); ctx.fill(); circle(ctx, 0, -18, 16); ctx.fill(); ctx.fillRect(-6, -42, 12, 14);
    ctx.restore();
  },
};
// duas taças que tilintam no alto (o abraço)
FXD.jarClinkCups = {
  life: 0.7,
  draw(ctx, e, age) {
    const k = age / e.life, u = Ease.o(Math.min(1, k * 3)), y = e.y - 40 - k * 30;
    ctx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : 1;
    jarCupShape(ctx, e.x - 28 + u * 18, y, 13, 0.4, 1);
    jarCupShape(ctx, e.x + 28 - u * 18, y, 13, -0.4, 1);
    if (k > 0.3 && k < 0.6) for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; ctx.strokeStyle = JAR_AMBER_HI; ctx.lineWidth = 2.4; poly(ctx, [[e.x + Math.cos(a) * 10, y - 16 + Math.sin(a) * 10], [e.x + Math.cos(a) * 22, y - 16 + Math.sin(a) * 22]]); ctx.stroke(); }
  },
};
// o caminho riscado a tinta da volta por trás
FXD.jarSwirl = {
  life: 0.6,
  draw(ctx, e, age) {
    const k = age / e.life, pts = [];
    for (let i = 0; i <= 20; i++) { const a = Math.PI + i / 20 * TAU * Ease.o(Math.min(1, k * 2)); pts.push([e.x + Math.cos(a) * 80 * e.dir, -60 + Math.sin(a) * 40]); }
    ctx.globalAlpha = k > 0.6 ? (1 - k) / 0.4 : 1;
    ctx.fillStyle = JAR_INK_FX; taper(ctx, pts, 3, 9); ctx.fill();
    ctx.fillStyle = '#d0574a'; taper(ctx, pts, 1.4, 5); ctx.fill();
  },
};
// a sandália que voa do pé, bate na cabeça e cai
FXD.jarSandalFlight = {
  life: 0.8,
  draw(ctx, e, age, env) {
    const D = env.M && env.M.fighters[e.target], k = age / e.life, look = CHARS.zui.look;
    const tx = D ? D.x : e.x + e.dir * 120, ty = D ? D.y - 170 : -170;
    let x, y, a;
    if (k < 0.35) { const u = k / 0.35; x = lerp(e.x, tx, u); y = lerp(e.y, ty, u) - Math.sin(u * Math.PI) * 70; a = u * 9 * e.dir; }
    else { const u = (k - 0.35) / 0.65; x = tx + e.dir * u * 90; y = ty - Math.sin(u * Math.PI) * 60 + u * u * 170; a = 9 * e.dir + u * 7 * e.dir; }
    ctx.save(); ctx.translate(x, y); ctx.rotate(a);
    jarFill(ctx, [[-14, -4], [-15, 3], [-9, 6], [16, 6], [19, 2], [16, -4]], look.straw.base, look.straw.line, 1.8);
    ctx.strokeStyle = look.straw.line; ctx.lineWidth = 0.8;
    for (let i = -10; i < 16; i += 4) { poly(ctx, [[i, -3], [i + 2, 5]]); ctx.stroke(); }
    ctx.strokeStyle = look.straw.cord; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.arc(2, -3, 7, Math.PI, TAU); ctx.stroke();
    ctx.restore();
    if (k > 0.33 && !e.tagged) { e.tagged = true; Effects.spawn('jarTag', { p: [tx, ty - 30], text: 'TOC!', color: '#ffd27a', size: 24, life: 0.6 }); }
  },
};
// a roda de carroça a tinta girando com ele
FXD.jarWheel = {
  life: 0.6,
  draw(ctx, e, age, env) {
    const v = e.follow(env), k = age / e.life, R = 76, a = -env.time * 14 * e.dir;
    ctx.globalAlpha = (k > 0.6 ? (1 - k) / 0.4 : 1) * 0.85;
    ctx.translate(v[0], v[1]);
    ctx.strokeStyle = JAR_INK_FX; ctx.lineWidth = 9; circle(ctx, 0, 0, R); ctx.stroke();
    ctx.strokeStyle = '#a8763a'; ctx.lineWidth = 5; circle(ctx, 0, 0, R); ctx.stroke();
    for (let i = 0; i < 8; i++) { const b = a + i / 8 * TAU; ctx.strokeStyle = JAR_INK_FX; ctx.lineWidth = 4; poly(ctx, [[Math.cos(b) * 10, Math.sin(b) * 10], [Math.cos(b) * R, Math.sin(b) * R]]); ctx.stroke(); }
    ctx.fillStyle = JAR_INK_FX; circle(ctx, 0, 0, 12); ctx.fill();
  },
};
// o vaso que cai e quebra no tombo
FXD.jarVase = {
  life: 0.45,
  draw(ctx, e, age) {
    const k = age / e.life;
    if (k > 0.55) return;
    const y = -150 + Ease.i2(k / 0.55) * 140, x = e.x;
    ctx.save(); ctx.translate(x, y); ctx.rotate(k * 3 * e.dir);
    jarInkFill(ctx, catmullPts([[-8, -30], [-10, -24], [-22, -6], [-20, 16], [-10, 28], [10, 28], [20, 16], [22, -6], [10, -24], [8, -30]], 2), '#eef0ea', 3);
    ctx.strokeStyle = '#3f6aa8'; ctx.lineWidth = 2;
    poly(ctx, [[-18, 0], [18, 0]]); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 12, 8, 0, TAU); ctx.stroke();
    ctx.restore();
  },
};
// a garça a tinta que abre as asas atrás dele
FXD.jarCrane = {
  layer: 'back', life: 0.9,
  draw(ctx, e, age, env) {
    const v = e.follow(env), k = age / e.life, f = e.dir, flap = Math.sin(k * Math.PI * 3) * 0.5;
    ctx.globalAlpha = (k < 0.15 ? k / 0.15 : k > 0.6 ? (1 - k) / 0.4 : 1) * 0.9;
    ctx.translate(v[0] - f * 20, v[1] - 30 - k * 60); ctx.scale(f, 1);
    // asas
    for (const s of [-1, 1]) {
      const wing = [[0, 0], [s * 40, -40 - flap * 30], [s * 110, -70 - flap * 50], [s * 150, -40 - flap * 40], [s * 90, -10], [s * 40, 10]];
      jarInkFill(ctx, catmullPts(wing.concat([[0, 0]]), 1), '#f8f4ea', 3);
      ctx.fillStyle = JAR_INK_FX; poly(ctx, [[s * 110, -70 - flap * 50], [s * 150, -40 - flap * 40], [s * 120, -40]]); ctx.closePath(); ctx.fill();
    }
    // corpo, pescoço comprido, cabeça com a coroa vermelha
    jarInkFill(ctx, [[-20, 0], [10, -6], [30, 4], [6, 18]], '#f8f4ea', 3);
    ctx.strokeStyle = JAR_INK_FX; ctx.lineWidth = 5; ctx.lineCap = 'round'; poly(ctx, catmullPts([[22, 0], [40, -30], [46, -60]], 2)); ctx.stroke();
    ctx.fillStyle = '#d42a3a'; circle(ctx, 46, -64, 5); ctx.fill();
    ctx.strokeStyle = JAR_INK_FX; ctx.lineWidth = 3; poly(ctx, [[48, -62], [64, -58]]); ctx.stroke();
  },
};
// o jumento de papel recortado: cabeça, orelhas compridas e as patas de trás no coice
FXD.jarDonkeyGhost = {
  layer: 'back', life: 0.6,
  draw(ctx, e, age) {
    const k = age / e.life, f = e.dir, kick = Ease.o(Math.min(1, k * 4));
    ctx.globalAlpha = (k > 0.55 ? (1 - k) / 0.45 : 1) * 0.92;
    ctx.translate(e.x, -10); ctx.scale(f, 1);
    const ink = JAR_INK_FX, body = '#c9b49a';
    // corpo e cabeça (para trás dele: o jumento olha para o lado contrário, como o imortal montado ao contrário)
    jarInkFill(ctx, catmullPts([[60, -120], [10, -130], [-40, -120], [-60, -96], [-40, -80], [40, -80], [70, -96]], 1), body, 3.4);
    jarInkFill(ctx, [[60, -118], [96, -150], [118, -140], [104, -112], [78, -104]], body, 3.4);
    jarInkFill(ctx, [[90, -148], [86, -186], [96, -184], [100, -150]], body, 3);
    jarInkFill(ctx, [[100, -146], [104, -182], [112, -178], [108, -144]], body, 3);
    ctx.fillStyle = ink; circle(ctx, 104, -134, 3); ctx.fill();
    // patas da frente no chão, as de trás no coice
    ctx.strokeStyle = ink; ctx.lineWidth = 9; ctx.lineCap = 'round';
    poly(ctx, [[46, -84], [50, 0]]); ctx.stroke(); poly(ctx, [[30, -84], [26, 0]]); ctx.stroke();
    const kx = -40 - kick * 90, ky = -86 - kick * 40;
    poly(ctx, [[-40, -88], [kx, ky]]); ctx.stroke(); poly(ctx, [[-30, -86], [kx + 10, ky + 18]]); ctx.stroke();
    ctx.strokeStyle = body; ctx.lineWidth = 5;
    poly(ctx, [[46, -84], [50, 0]]); ctx.stroke(); poly(ctx, [[30, -84], [26, 0]]); ctx.stroke();
    poly(ctx, [[-40, -88], [kx, ky]]); ctx.stroke(); poly(ctx, [[-30, -86], [kx + 10, ky + 18]]); ctx.stroke();
    // rabo
    ctx.strokeStyle = ink; ctx.lineWidth = 3; poly(ctx, catmullPts([[-58, -110], [-74, -96], [-70, -70]], 2)); ctx.stroke();
  },
};

Object.assign(MVFX_SFX, {
  jarCupSpark: ['jarClink', 0.6], jarLcSipFx: ['jarGlug', 0.6], jarSlopeFx: ['jarTrip', 0.6], jarHeadbuttFx: ['jarHeadbutt', 0.5], jarPourFx: ['jarSplash', 0.8], jarSlipFx: ['jarTrip', 0.8],
  jarSpinFx: ['whoosh', 0.6], jarGroundSmashFx: ['jarSplash', 1], jarMoonRise: ['jarFlute', 0.8], jarSkySmashFx: ['jarClink', 0.8], jarHugFx: ['jarLaugh', 0.7], jarHugSwap: ['whoosh', 0.7],
  jarShoveFx: ['jarThud', 0.6], jarSandalFly: ['whoosh', 0.8], jarDoubleKickFx: ['whoosh', 0.9], jarCartFx: ['jarTrip', 0.6], jarVaseFx: ['jarClink', 0.6], jarScissorFx: ['whoosh', 0.9],
  jarCraneFx: ['jarFlute', 0.6], jarAxeFx: ['jarThud', 0.6], jarDonkeyKickFx: ['jarDonkey', 0.8], jarTumbleFx: ['jarTrip', 1], jarLcSmash: ['jarGong', 0.5],
});

Object.assign(FXP.moves, {
  // Oito Taças
  jarCupSpark(F, view) {
    const S = view.S, h = (F.mf % 10 < 5 ? S.hB : S.hF);
    Effects.spawn('jarCupGhost', { x: h[0], y: h[1], dir: F.face, a: (F.mf % 3 - 1) * 0.6 });
    Kairos.debris('jarShard', h[0] + F.face * 20, h[1] - 10, 3, { speed: 320, spread: 140, size: 5, color: 0xf6f1e4, life: 0.9, z: 20, vz: 80 });
  },
  jarLcSipFx(F, view) {
    const S = view.S, p = jarHeadPt(S, jarHeadFrame(S), 1.1, -0.45);
    Effects.spawn('jarCupGhost', { x: p[0], y: p[1], dir: -F.face, a: -F.face * 1.2, life: 0.4 });
    Effects.spawn('jarTag', { p: [p[0], p[1] - 40], text: 'SAÚDE!', color: '#ffd27a', size: 20, life: 0.6 });
  },
  jarLcSmash(F, view) {
    const S = view.S, p = (S.sigil || S.hF).slice();
    Effects.spawn('jarEightCups', { x: p[0], y: p[1], life: 0.7 });
    Kairos.debris('jarShard', p[0], p[1], 16, { speed: 760, spread: 360, size: 7, color: 0xf6f1e4, life: 1.4, z: 40, vz: 200 });
  },
  // Ladeira Abaixo
  jarSlopeFx(F, view) {
    Effects.spawn('speedlines', { dir: F.face, life: 0.5, n: 10, alpha: 0.25 });
    for (let i = 0; i < 4; i++) jarFloorDust(F.x - F.face * i * 30, 3, 200, -F.face);
    void view;
  },
  jarHeadbuttFx(F, view) {
    const S = view.S;
    Effects.spawn('jarTag', { p: [S.head[0] + F.face * 50, S.head[1] - 40], text: 'BONK!', color: '#ffd27a', size: 34 });
    const D = G.M.fighters[1 - F.slot];
    Effects.spawn('jarDizzyStars', { target: D.slot, life: 1.2 });
  },
  // Poça de Vinho
  jarPourFx(F, view) {
    const ex = view.extra, x = F.x + F.face * 60;
    Effects.spawn('jarPuddle', { x, w: 110, life: 3 });
    if (ex) Particles.burst(PT.BLOOD, ex.g.x, ex.g.y, 16, { dir: 90 + F.face * 20, spread: 30, speed: 260, size: 4.6, life: 0.5, grav: 1500, rgb: JAR_AMBER_RGB });
  },
  jarSlipFx(F) {
    Particles.burst(PT.BLOOD, F.x + F.face * 40, -6, 14, { dir: -90, spread: 120, speed: 340, size: 4.4, life: 0.6, grav: 1500, rgb: JAR_AMBER_RGB });
    Effects.spawn('jarTag', { p: [F.x, F.y - 200], text: 'OPA!', color: '#ffd27a', size: 24, life: 0.6 });
  },
  jarSpinFx(F) {
    Effects.spawn('jarRing', { x: F.x, r1: 130, w: 6, color: '#e8a33c', life: 0.35 });
    Particles.burst(PT.BLOOD, F.x, -8, 10, { dir: -90, spread: 170, speed: 360, size: 4, life: 0.5, grav: 1500, rgb: JAR_AMBER_RGB });
  },
  jarGroundSmashFx(F, view) {
    const S = view.S, p = (S.sigil || S.hF).slice(), x = p[0];
    Effects.spawn('jarRing', { x, r1: 220, w: 9, color: '#e8a33c' });
    for (let i = 0; i < 9; i++) {
      const a = -Math.PI / 2 + (i - 4) * 0.22;
      Particles.burst(PT.BLOOD, x, -8, 3, { dir: a / DEG, spread: 10, speed: 600 + (i % 3) * 120, size: 5.4, life: 0.7, grav: 1600, rgb: JAR_AMBER_RGB });
    }
    Decals.crack(x, 70, 7, 3);
    Kairos.wave(x, -10, { amp: 18, r: 300, life: 0.36 });
    Camera.shake(12, 0.3);
  },
  // Brinde ao Céu
  jarMoonRise(F) { Effects.spawn('jarMoon', { x: F.x + F.face * 80, life: 1.4 }); },
  jarSkySmashFx(F, view) {
    const S = view.S, p = (S.sigil || S.hF).slice();
    Effects.spawn('jarCupGhost', { x: p[0] - F.face * 20, y: p[1] - 30, dir: F.face, a: 0.3 });
    Effects.spawn('jarCupGhost', { x: p[0] + F.face * 20, y: p[1] - 30, dir: -F.face, a: -0.3 });
    Effects.spawn('speedlines', { dir: F.face, life: 0.3, n: 14, alpha: 0.4 });
  },
  // Abraço de Bêbado
  jarHugFx(F, view) {
    const S = view.S;
    Effects.spawn('jarClinkCups', { x: S.head[0] + F.face * 50, y: S.head[1] - 40, life: 0.7 });
    Effects.spawn('jarTag', { p: [F.x + F.face * 60, F.y - 270], text: 'VELHO AMIGO!', color: '#ffd27a', size: 24 });
  },
  jarHugSwap(F) { Effects.spawn('jarSwirl', { x: F.x - F.face * 72, dir: -F.face, life: 0.6 }); jarFloorDust(F.x, 6, 220); },
  jarShoveFx(F, view) { const p = view.S.hF; Effects.spawn('ring', { p: p.slice(), r0: 10, r1: 110, w: 6, color: '232,163,60', life: 0.25 }); jarFloorDust(F.x, 8, 300, F.face); },
  // Pés de Palha
  jarSandalFly(F, view) {
    const p = view.S.fF;
    Effects.spawn('jarSandalFlight', { x: p[0], y: p[1], dir: F.face, target: 1 - F.slot, life: 0.8 });
  },
  jarDoubleKickFx(F, view) { Effects.spawn('jarArc', { follow: () => view.S.hip, r: 120, face: F.face, a0: 60, a1: -40, life: 0.2, fill: '#d9b46a' }); jarFloorDust(F.x, 10, 320); },
  // Carroça Desgovernada
  jarCartFx(F, view) { Effects.spawn('jarWheel', { follow: () => view.S.hip, dir: F.face, life: 0.5 }); },
  // Tombo do Vaso
  jarVaseFx(F) {
    const x = F.x - F.face * 30;
    Effects.spawn('jarVase', { x, dir: F.face, life: 0.45 });
    Kairos.debris('jarShard', x, -20, 12, { dir: -90, speed: 520, spread: 160, size: 8, color: 0xeef0ea, life: 1.4, z: 30, vz: 120 });
  },
  jarScissorFx(F, view) {
    const S = view.S;
    Effects.spawn('slash', { p: [S.fF[0], S.fF[1]], r: 90, face: F.face, a0: -80, a1: 60, color: '255,244,220', life: 0.16 });
    jarFloorDust(F.x + F.face * 60, 12, 360);
    Decals.crack(F.x + F.face * 70, 50, 5, 2);
  },
  // Cegonha Tonta
  jarCraneFx(F, view) {
    Effects.spawn('jarCrane', { follow: () => view.S.hip, dir: F.face, life: 0.9 });
    Kairos.debris('feather', F.x, F.y - 140, 8, { spread: 360, speed: 300, size: 10, color: 0xf8f4ea, life: 2, z: 30, vz: 60, floats: true });
  },
  jarAxeFx(F, view) { const p = view.S.fF; jarFloorDust(p[0], 10, 340); Effects.spawn('jarRing', { x: p[0], r1: 160, w: 7 }); Camera.shake(8, 0.24); },
  // Jumento de Zhang
  jarDonkeyKickFx(F) {
    Effects.spawn('jarDonkeyGhost', { x: F.x + F.face * 40, dir: F.face, life: 0.6 });
    jarFloorDust(F.x, 12, 340, -F.face);
  },
  // o tombo que continua (bêbado)
  jarTumbleFx(F) {
    Effects.spawn('jarTag', { p: [F.x, F.y - 250], text: 'AINDA NÃO ACABOU!', color: '#ff8a5c', size: 26 });
    jarFloorDust(F.x, 6, 260, F.face);
  },
});
