// Visual do Chama-Maré: o impacto é um ESTALO DE PINÇA (dois arcos que se fecham sobre o ponto, com um "tec" de tinta) e
// areia molhada voando; a garra gigante abre um corte em meia-lua grossa; as bolhas estouram em gotas e anéis; a casca
// bate oca e solta lascas de madrepérola. Projéteis: a bolha lenta, as bolhas em fila, a casca chutada, o tremor da casca
// e a onda curta de areia. Eventos da mecânica (vestir, absorver, quebrar, devolver projétil, capacete firme, a casca nova
// que a maré traz, o rival chutando a casca, a recusa sem casca). A casca no chão é desenhada por crbDrawDrop
// (draw-crab.js) num efeito que vive enquanto ela existe. Golpes e combos em fx/crab-combo.js; supremo em fx/crab-cine.js.
'use strict';

const CRB_ORANGE = '240,138,60', CRB_CREAM = '240,217,168', CRB_SEA = '120,190,215', CRB_INK_RGB = '29,15,8';
const CRB_SAND_RGB = [214, 190, 140], CRB_FOAM_RGB = [236, 246, 250];
const crbK = () => typeof Kairos !== 'undefined';
const crbView = (G, slot) => (G && G.views ? G.views[slot] : null);
const crbEx = (G, slot) => { const v = crbView(G, slot); return v && v.extra ? v.extra : null; };
const crbLook = () => CHARS.crab.look;
const crbDropFxOn = [null, null];

if (crbK()) {
  // lasca de casca: um triângulo curvo achatado
  Kairos.defineKind('crbShard', T => {
    const s = new T.Shape(); s.moveTo(0, 0); s.quadraticCurveTo(0.7, 0.2, 1.1, 0.9); s.lineTo(0.2, 0.7); s.lineTo(0, 0);
    return new T.ExtrudeGeometry(s, { depth: 0.12, bevelEnabled: false });
  });
}

Object.assign(PROJ_SFX, { crbBubble: 'crbBubble', crbBubbleS: 'crbBubble', crbShellShot: 'crbKickShell', crbSandWave: 'crbBurrow', crbQuake: 'crbShellHit' });
Object.assign(ELEMENT_SFX, { crbHuge: 'crbPinch', crbClawBig: 'crbClick' });

// ---------- peças ----------
// o estalo da pinça: dois arcos grossos que se fecham no ponto
FXD.crbSnap = {
  life: 0.2,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), R = (e.r || 34) * (1 - 0.35 * Ease.o(Math.min(1, k * 2))), f = e.face || 1;
    const close = Ease.o(Math.min(1, k * 3)), gap = lerp(0.9, 0.08, close);
    ctx.save(); ctx.translate(x, y); ctx.scale(f, 1); ctx.lineCap = 'round';
    for (const s of [-1, 1]) {
      ctx.strokeStyle = `rgba(${CRB_INK_RGB},${1 - k})`; ctx.lineWidth = (e.w || 9) + 4;
      ctx.beginPath(); ctx.arc(-R * 0.4, 0, R, s * gap, s * (gap + 1.1), s < 0); ctx.stroke();
      ctx.strokeStyle = `rgba(${e.color || CRB_CREAM},${1 - k})`; ctx.lineWidth = e.w || 9; ctx.stroke();
    }
    // o "tec": três risquinhos no ponto em que fecha
    ctx.strokeStyle = `rgba(${CRB_INK_RGB},${1 - k})`; ctx.lineWidth = 3;
    for (let i = -1; i <= 1; i++) { const a = i * 0.6; poly(ctx, [[R * 0.7 + Math.cos(a) * 6, Math.sin(a) * 6], [R * 0.7 + Math.cos(a) * (16 + k * 10), Math.sin(a) * (16 + k * 10)]]); ctx.stroke(); }
    ctx.restore();
  },
};
// texto no mundo (CASCA QUEBROU, DEVOLVEU, SEM CASCA...)
FXD.crbTag = {
  life: 0.8,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env);
    ctx.globalAlpha = k > 0.65 ? (1 - k) / 0.35 : 1;
    ctx.font = `700 ${e.size || 22}px "Bebas Neue", Impact, sans-serif`;
    ctx.textAlign = 'center'; ctx.lineJoin = 'round';
    const yy = y - Ease.o(Math.min(1, k * 2)) * 18;
    ctx.lineWidth = 5; ctx.strokeStyle = '#1d0f08'; ctx.strokeText(e.text, x, yy);
    ctx.fillStyle = e.color || '#ffffff'; ctx.fillText(e.text, x, yy);
  },
};
// gotas e anel de bolha estourando
FXD.crbBurst = {
  life: 0.3,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), R = (e.r || 30) * (0.6 + Ease.o(k) * 0.9), n = e.n || 10;
    ctx.strokeStyle = `rgba(${CRB_INK_RGB},${0.6 * (1 - k)})`; ctx.lineWidth = 4; circle(ctx, x, y, R); ctx.stroke();
    ctx.strokeStyle = `rgba(230,246,255,${1 - k})`; ctx.lineWidth = 2.2; circle(ctx, x, y, R); ctx.stroke();
    for (let i = 0; i < n; i++) {
      const a = i / n * TAU + (e.seed || 0), d = R * (1.1 + k * 0.6);
      ctx.fillStyle = `rgba(210,238,250,${1 - k})`; circle(ctx, x + Math.cos(a) * d, y + Math.sin(a) * d + k * k * 30, 3.2 * (1 - k * 0.5)); ctx.fill();
    }
  },
};
// a casca no chão (com a onda que a traz): vive enquanto o estado da simulação tiver F.crbDrop
FXD.crbDropFx = {
  layer: 'back', life: 9999,
  draw(ctx, e, age, env) {
    const F = env.M && env.M.fighters[e.slot];
    if (!F || F.char !== 'crab' || !F.crbDrop) { e.life = Math.min(e.life, age); crbDropFxOn[e.slot] = null; return; }
    crbDrawDrop(ctx, F.crbDrop, crbLook(), env.time, 1);
  },
};
// o monte de areia andando com ele enterrado (Enterrar e a Toca): as hastes de fora, olhando
FXD.crbMound = {
  layer: 'back', life: 3,
  draw(ctx, e, age, env) {
    const F = env.M && env.M.fighters[e.slot];
    if (!F || !crbBuried(F)) { e.life = Math.min(e.life, age); return; }
    const x = F.x, t = env.time, L = crbLook(), w = 46 + Math.sin(t * 9) * 3;
    ctx.fillStyle = 'rgba(29,15,8,0.85)'; ctx.beginPath(); ctx.ellipse(x, 2, w + 3, 20, 0, Math.PI, TAU); ctx.fill();
    ctx.fillStyle = 'rgb(206,180,128)'; ctx.beginPath(); ctx.ellipse(x, 2, w, 17, 0, Math.PI, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(160,130,90,0.8)'; for (let i = 0; i < 5; i++) { circle(ctx, x - w * 0.6 + i * w * 0.3, -6 - Math.sin(i * 2 + t * 6) * 3, 3); ctx.fill(); }
    // as duas hastes saindo da areia, cada olho para um lado
    for (const s of [-1, 1]) {
      const bx = x + s * 10, sway = Math.sin(t * 5 + s) * 4, top = [bx + sway, -48];
      ctx.strokeStyle = L.ink; ctx.lineWidth = 7; ctx.lineCap = 'round'; poly(ctx, [[bx, -8], top]); ctx.stroke();
      ctx.strokeStyle = L.claw.base; ctx.lineWidth = 4; poly(ctx, [[bx, -8], top]); ctx.stroke();
      ctx.fillStyle = L.ink; circle(ctx, top[0], top[1], 8); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.9)'; circle(ctx, top[0] + s * 2.5 + Math.sin(t * 3) * 1.5, top[1] - 2, 2.4); ctx.fill();
    }
  },
};
// areia em volta das pernas de quem afundou (por cima dele: cobre as pernas)
FXD.crbSinkPile = {
  layer: 'front', life: 2,
  draw(ctx, e, age, env) {
    const D = env.M && env.M.fighters[e.slot];
    if (!D || (D.anim !== 'crbSunk' && age > 0.2)) { e.life = Math.min(e.life, age); return; }
    const x = D.x, k = Ease.o(Math.min(1, age / 0.15)), h = 56 * k, w = 64;
    ctx.fillStyle = 'rgba(29,15,8,0.85)'; ctx.beginPath(); ctx.moveTo(x - w - 4, 2); ctx.quadraticCurveTo(x - w * 0.6, -h - 6, x, -h - 4); ctx.quadraticCurveTo(x + w * 0.6, -h - 6, x + w + 4, 2); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgb(214,190,140)'; ctx.beginPath(); ctx.moveTo(x - w, 2); ctx.quadraticCurveTo(x - w * 0.6, -h, x, -h + 2); ctx.quadraticCurveTo(x + w * 0.6, -h, x + w, 2); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(170,140,96,0.85)'; for (let i = 0; i < 7; i++) { circle(ctx, x - w * 0.7 + i * w * 0.23, -h * (0.3 + 0.4 * Math.abs(Math.sin(i * 1.7))), 2.6); ctx.fill(); }
  },
};
// a casca chutada para fora (pelo rival) ou largada: rodando e caindo, some
FXD.crbShellFly = {
  layer: 'front', life: 0.9,
  draw(ctx, e, age) {
    const k = age / e.life, x = e.x + e.vx * age, y = e.y + e.vy * age + 1400 * age * age, a = age * (e.spin || 9);
    crbShellDraw(ctx, e.kind, x, y, 0.8, Math.sin(a), -Math.cos(a), Math.cos(a), Math.sin(a), crbLook(), 1, age, 1 - k * k);
  },
};
const crbBuried = F => (F.st === 'attack' && ((F.mv === 'SD' && F.mf >= CRB_DIG_IN && F.mf < CRB_DIG_OUT) || (F.mv === 'LCD' && F.mf >= 2 && F.mf < 24)));

function crbSand(x, y, n, speed = 260, dir = -90, spread = 150) {
  Particles.burst(PT.DEBRIS, x, y, n, { dir, spread, speed, size: 3.2, life: 0.6, drag: 1.2, grav: 1600, alpha: 0.95, rgb: CRB_SAND_RGB });
  Particles.burst(PT.DUST, x, y, Math.ceil(n / 2), { dir, spread: spread * 1.2, speed: speed * 0.6, size: 12, life: 0.55, alpha: 0.32, grow: 1.5, drag: 3, rgb: CRB_SAND_RGB });
}
function crbFoam(x, y, n, speed = 240) {
  Particles.burst(PT.DUST, x, y, n, { dir: -90, spread: 200, speed, size: 9, life: 0.5, alpha: 0.6, grow: 1.4, drag: 3, rgb: CRB_FOAM_RGB });
}
function crbChips(x, y, n, rgb, speed = 420) {
  Particles.burst(PT.SHARD, x, y, n, { spread: 300, dir: -90, speed, size: 6, life: 0.8, drag: 0.6, grav: 1500, spin: 16, rgb });
}
const crbShellRgb = kind => (kind === 2 ? [168, 96, 52] : kind === 3 ? [242, 200, 192] : [239, 226, 198]);

// ---------- impactos ----------
function crbHitCore(x, y, dir, dmg, s) {
  Effects.spawn('impact', { p: [x, y], size: 34 * s, spikes: 8, color: CRB_ORANGE, life: 0.18 });
  bloodSpray(x, y, Math.max(1, Math.round(dmg / 22)), dir);
}
Object.assign(FXP.hitTypes, {
  // a pequena: estalo curto
  crbPinch: (x, y, dir, big, dmg) => { crbHitCore(x, y, dir, dmg, 0.8); Effects.spawn('crbSnap', { p: [x - dir * 10, y], face: dir, r: 26, w: 7, life: 0.16 }); },
  // a gigante: estalo largo e o corte em meia-lua
  crbClaw: (x, y, dir, big, dmg) => {
    crbHitCore(x, y, dir, dmg, 1.1 + big * 0.2);
    Effects.spawn('crbSnap', { p: [x - dir * 16, y], face: dir, r: 44, w: 11, life: 0.2 });
    Effects.spawn('slash', { p: [x, y], r: 64, face: dir, a0: -60, a1: 50, color: CRB_ORANGE, life: 0.12 });
    Camera.shake(4 + big * 2, 0.16);
  },
  crbClawBig: (x, y, dir, big, dmg) => {
    crbHitCore(x, y, dir, dmg, 1.5);
    Effects.spawn('crbSnap', { p: [x - dir * 20, y], face: dir, r: 60, w: 14, life: 0.24 });
    Effects.spawn('ring', { p: [x, y], r0: 10, r1: 110, w: 5, color: CRB_ORANGE, life: 0.24 });
    crbSand(x, y + 20, 6, 320);
    Camera.shake(7 + big * 2, 0.22);
  },
  // patas: espeto e areia
  crbLeg: (x, y, dir, big, dmg) => { crbHitCore(x, y, dir, dmg, 0.95 + big * 0.2); crbSand(x, y, 5, 260, dir > 0 ? -30 : -150, 90); },
  // areia na cara: nuvem de grãos
  crbSand: (x, y, dir, big, dmg) => { crbHitCore(x, y, dir, dmg, 0.9); crbSand(x, Math.min(-4, y + 30), 12, 420); Effects.spawn('ring', { p: [x, -2], r0: 8, r1: 80, w: 4, squash: 0.25, color: '214,190,140', life: 0.28 }); },
  // bolha estourando
  crbPop: (x, y, dir, big, dmg) => { Effects.spawn('crbBurst', { p: [x, y], r: 26 + big * 10, n: 10, life: 0.3 }); crbFoam(x, y, 5, 200); bloodSpray(x, y, Math.max(1, Math.round(dmg / 30)), dir); },
  // a casca bate: oco, com lascas
  crbShell: (x, y, dir, big, dmg) => {
    crbHitCore(x, y, dir, dmg, 1.2);
    Effects.spawn('ring', { p: [x, y], r0: 10, r1: 90, w: 6, color: CRB_CREAM, life: 0.22 });
    crbChips(x, y, 5, [239, 226, 198]);
    Camera.shake(6, 0.2);
  },
  // grande (fim de combo): tudo junto, com onda
  crbHuge: (x, y, dir, big, dmg) => {
    crbHitCore(x, y, dir, dmg, 1.9);
    Effects.spawn('crbSnap', { p: [x - dir * 24, y], face: dir, r: 72, w: 16, life: 0.26 });
    Effects.spawn('ring', { p: [x, y], r0: 16, r1: 190, w: 7, color: CRB_ORANGE, life: 0.3 });
    Effects.spawn('ring', { p: [x, y], r0: 10, r1: 130, w: 3, color: CRB_SEA, life: 0.26 });
    Effects.spawn('speedlines', { dir, life: 0.2, n: 12, alpha: 0.4 });
    crbFoam(x, y, 8, 360);
    if (crbK()) Kairos.wave(x, y, { amp: 16, r: 320, life: 0.35 });
    Camera.shake(11, 0.3);
  },
});

// ---------- projéteis ----------
function crbBubbleShape(ctx, x, y, r, t, wob = 1) {
  const sx = 1 + Math.sin(t * 7) * 0.06 * wob, sy = 1 - Math.sin(t * 7) * 0.06 * wob;
  ctx.save(); ctx.translate(x, y); ctx.scale(sx, sy);
  ctx.strokeStyle = 'rgba(29,15,8,0.85)'; ctx.lineWidth = 3.6; circle(ctx, 0, 0, r + 1); ctx.stroke();
  const g = ctx.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, 0, r);
  g.addColorStop(0, 'rgba(255,255,255,0.35)'); g.addColorStop(0.7, 'rgba(160,215,235,0.28)'); g.addColorStop(1, 'rgba(120,190,215,0.65)');
  ctx.fillStyle = g; circle(ctx, 0, 0, r); ctx.fill();
  ctx.strokeStyle = 'rgba(255,200,230,0.6)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, r * 0.82, 0.3, 1.4); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.95)'; ctx.beginPath(); ctx.ellipse(-r * 0.38, -r * 0.42, r * 0.22, r * 0.12, -0.7, 0, TAU); ctx.fill();
  ctx.restore();
}
PROJ.crbBubble.draw = (ctx, P, x, y) => crbBubbleShape(ctx, x, y, 26, P.t * DT);
PROJ.crbBubbleS.draw = (ctx, P, x, y) => crbBubbleShape(ctx, x, y, 14, P.t * DT, 0.5);
// a casca chutada: rodando, com rastro de areia
PROJ.crbShellShot.draw = (ctx, P, x, y) => {
  const a = P.t * 0.35 * (sgn(P.vx) || 1);
  ctx.strokeStyle = 'rgba(214,190,140,0.5)'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  for (let i = 1; i <= 3; i++) poly(ctx, [[x - sgn(P.vx) * (30 + i * 16), y + i * 6], [x - sgn(P.vx) * (52 + i * 16), y + i * 6]]), ctx.stroke();
  crbShellDraw(ctx, P.kind || 1, x - 10, y + 16, 0.82, Math.sin(a), -Math.cos(a), Math.cos(a), Math.sin(a), crbLook(), 1, P.t * DT);
};
// o tremor da casca: arcos rentes que correm para os lados
PROJ.crbQuake.draw = (ctx, P) => {
  const r = (P.r0 || 100) + P.t * 10, k = clamp(P.t / 10, 0, 1);
  ctx.save(); ctx.translate(P.x, 0); ctx.scale(1, 0.22);
  ctx.strokeStyle = `rgba(29,15,8,${0.7 * (1 - k)})`; ctx.lineWidth = 14; circle(ctx, 0, 0, r); ctx.stroke();
  ctx.strokeStyle = `rgba(214,190,140,${1 - k})`; ctx.lineWidth = 6; circle(ctx, 0, 0, r); ctx.stroke();
  ctx.restore();
};
// a onda curta de areia: uma crista baixa que corre e desmancha
PROJ.crbSandWave.draw = (ctx, P, x) => {
  const k = clamp(P.t / 22, 0, 1), d = sgn(P.vx) || 1, h = 50 * (1 - k * 0.6);
  ctx.fillStyle = 'rgba(29,15,8,0.8)'; ctx.beginPath(); ctx.moveTo(x - d * 50, 2); ctx.quadraticCurveTo(x - d * 10, -h - 6, x + d * 26, -h * 0.4); ctx.lineTo(x + d * 40, 2); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgb(214,190,140)'; ctx.beginPath(); ctx.moveTo(x - d * 46, 2); ctx.quadraticCurveTo(x - d * 10, -h, x + d * 22, -h * 0.4); ctx.lineTo(x + d * 36, 2); ctx.closePath(); ctx.fill();
  if (P.t % 3 === 0) crbSand(x + d * 20, -h * 0.5, 2, 200, -90 + d * -40, 60);
};

// ---------- eventos da mecânica ----------
Object.assign(FXP.events, {
  // vestiu: pula a casca nova, faísca de madrepérola; a velha cai rodando
  crbShellOn(e, G) {
    const F = G.M.fighters[e.slot], ex = crbEx(G, e.slot);
    if (ex) { ex.shell.pop = 1; ex.shell.vy -= 6; }
    Effects.spawn('ring', { p: [F.x, F.y - 110], r0: 10, r1: 90, w: 4, color: CRB_CREAM, life: 0.3 });
    Particles.burst(PT.SPARK, F.x, F.y - 120, 10, { spread: 360, speed: 360, size: 2.4, life: 0.4, drag: 2, alpha: 1, rgb: [255, 236, 220] });
    if (e.old) Effects.spawn('crbShellFly', { x: F.x - F.face * 30, y: F.y - 120, vx: -F.face * 220, vy: -420, kind: e.old, life: 0.8 });
    if (e.why === 'pick') Effects.spawn('crbTag', { p: [F.x, F.y - 260], text: CRB_SHELLS[e.kind].name + '!', color: '#ffe0a0', size: 24, life: 0.9 });
    Sound.sfx('crbShellOn', 0.9);
  },
  // quebrou: lascas 3D e de tinta, a casca some
  crbBreak(e, G) {
    const F = G.M.fighters[e.slot], ex = crbEx(G, e.slot), rgb = crbShellRgb(e.kind);
    const p = ex && ex.S ? crbShellRoot(ex.S, crbFrame(ex.S)) : [F.x - F.face * 30, F.y - 120];
    crbChips(p[0], p[1], 16, rgb, 620);
    if (crbK()) Kairos.debris('crbShard', p[0], p[1], 10, { dir: -90, spread: 170, speed: 700, size: 12, life: 1.4, color: `rgb(${rgb.join(',')})` });
    Effects.spawn('ring', { p, r0: 14, r1: 140, w: 6, color: '255,240,220', life: 0.32 });
    Effects.spawn('crbTag', { p: [F.x, F.y - 260], text: 'CASCA QUEBROU', color: '#ff9a6a', size: 26, life: 1 });
    Camera.shake(9, 0.3);
    Sound.sfx('crbBreak', 1);
  },
  // a casca segurou parte do golpe: lasquinha e um "toc" oco
  crbShellHit(e, G) {
    const ex = crbEx(G, e.slot), F = G.M.fighters[e.slot];
    if (ex) ex.shell.va += 0.08 * (F.face || 1);
    const p = ex && ex.S ? crbShellRoot(ex.S, crbFrame(ex.S)) : [F.x, F.y - 120];
    crbChips(p[0], p[1], 2 + Math.min(4, e.abs >> 3), crbShellRgb(e.kind), 300);
    Sound.sfx('crbShellHit', clamp(0.4 + e.abs / 40, 0.4, 0.9));
  },
  // búzio: o projétil volta
  crbReflect(e, G) {
    Effects.spawn('ring', { p: [e.px, e.py], r0: 10, r1: 100, w: 6, color: CRB_CREAM, life: 0.3 });
    Effects.spawn('crbTag', { p: [e.px, e.py - 60], text: 'DEVOLVEU!', color: '#ffe0a0', size: 24, life: 0.8 });
    Particles.burst(PT.SPARK, e.px, e.py, 14, { spread: 360, speed: 520, size: 2.6, life: 0.4, drag: 2, alpha: 1, rgb: [255, 240, 210] });
    Sound.sfx('crbReflect', 1);
    void G;
  },
  // capacete: o golpe pesado não o tira do lugar
  crbHelmet(e, G) {
    const F = G.M.fighters[e.slot];
    Effects.spawn('ring', { p: [F.x - F.face * 30, F.y - 130], r0: 20, r1: 110, w: 6, color: '200,130,80', life: 0.28 });
    Effects.spawn('crbTag', { p: [F.x, F.y - 260], text: 'FIRME', color: '#e0a070', size: 24, life: 0.7 });
    Sound.sfx('crbShellHit', 1, { pitch: 0.6 });
  },
  // sem casca: o golpe dói mais (respingo vermelho curto)
  crbNakedHit(e, G) {
    const F = G.M.fighters[e.slot];
    Particles.burst(PT.SPARK, F.x, F.y - 110, 4, { spread: 360, speed: 260, size: 2, life: 0.3, drag: 2, alpha: 0.9, rgb: [255, 110, 90] });
  },
  // a maré traz a casca: aviso (o desenho vive enquanto ela existir)
  crbDropWarn(e, G) {
    crbEnsureDrop(e.slot);
    Sound.sfx('crbDropWarn', 0.9);
    void G;
  },
  // chegou na areia: respingo e espuma
  crbDropLand(e, G) {
    crbEnsureDrop(e.slot);
    crbFoam(e.dx, -6, 10, 320);
    Effects.spawn('ring', { p: [e.dx, -2], r0: 10, r1: 110, w: 4, squash: 0.25, color: CRB_SEA, life: 0.4 });
    Sound.sfx('crbSplash', 0.8);
    void G;
  },
  // não pegou a tempo: a água leva de volta
  crbDropGone(e, G) {
    crbFoam(e.dx, -4, 6, 200);
    Effects.spawn('crbShellFly', { x: e.dx, y: -20, vx: (Math.sign(e.dx) || 1) * 380, vy: -160, kind: e.kind, life: 0.6, spin: 4 });
    Sound.sfx('crbSplash', 0.5);
    void G;
  },
  // o rival chutou a casca para fora
  crbKick(e, G) {
    const O = G.M.fighters[e.by];
    Effects.spawn('crbShellFly', { x: e.dx, y: -30, vx: e.dir * 900, vy: -520, kind: e.kind, life: 0.9, spin: 14 });
    Effects.spawn('crbTag', { p: [O.x, O.y - 250], text: 'CHUTOU A CASCA', color: '#ff9a6a', size: 22, life: 0.9 });
    crbSand(e.dx, -6, 8, 360);
    Sound.sfx('crbKickShell', 0.9);
  },
  // ← + especial sem casca: a recusa
  crbNoShell(e, G) {
    const F = G.M.fighters[e.slot], ex = crbEx(G, e.slot);
    if (ex) ex.blink = 1;
    Effects.spawn('crbTag', { p: [F.x, F.y - 250], text: 'SEM CASCA', color: '#ff8a6a', size: 22, life: 0.7 });
    Sound.sfx('crbNo', 0.8);
  },
  // largou a casa: a casca sai das costas
  crbKickShell(e, G) {
    const F = G.M.fighters[e.slot];
    Effects.spawn('crbTag', { p: [F.x, F.y - 260], text: 'LÁ VAI A CASA', color: '#ffe0a0', size: 22, life: 0.8 });
    crbSand(F.x - F.face * 40, -6, 6, 280);
    Sound.sfx('crbKickShell', 1);
  },
  // saiu antes da areia (Enterrar com um botão)
  crbDigOut(e, G) { crbSand(e.x, -6, 10, 420); Sound.sfx('crbEmerge', 0.7); void G; },
  // passo de banda: a poeira atrás
  crbSidestep(e, G) { crbSand(e.x0, -4, 6, 260); Sound.sfx('crbScuttle', 0.8); void G; },
});
// garante o desenho da casca no chão para aquele slot
function crbEnsureDrop(slot) {
  const e = crbDropFxOn[slot];
  if (e && Effects.list.includes(e)) return;
  crbDropFxOn[slot] = Effects.spawn('crbDropFx', { slot, life: 9999 });
}

// ---------- ganchos de locomoção ----------
Object.assign(FXP.moves, {
  'frame.crab'(F, view) {
    if (!view || !view.S) return;
    const ex = view.extra;
    if (F.crbDrop) crbEnsureDrop(F.slot);
    // andando de lado: o passo cruzado levanta areia e faz o tique-taque das patas
    if (ex && (F.st === 'walk' || F.st === 'run') && Math.abs(F.vx) > 60) {
      const ph = Math.floor(ex.walkPh / Math.PI);
      if (ph !== ex.lastStep) { ex.lastStep = ph; Sound.sfx('crbStep', F.st === 'run' ? 0.3 : 0.18); if (F.st === 'run') crbSand(F.x - F.face * 20, -3, 2, 160); }
    }
    if (crbBuried(F) && F.mf === (F.mv === 'SD' ? CRB_DIG_IN : 3)) Effects.spawn('crbMound', { slot: F.slot, life: 3 });
    if (F.anim === 'intro') {
      if (F.af === 22) { crbSand(F.x, -6, 12, 380); Sound.sfx('crbEmerge', 0.8); }
      if (F.af === 74 || F.af === 86) { crbSand(F.x - F.face * 30, -100, 5, 260, -90, 220); Sound.sfx('crbScuttle', 0.5); }
      if (F.af === 108 || F.af === 118) Sound.sfx('crbClick', 0.9);
      if (F.af === 132) Sound.sfx('crbBubble', 0.5);
    }
    if (F.anim === 'victory' && (F.af === 26 || F.af === 54 || F.af === 82)) Sound.sfx('crbClick', 0.6);
    if (F.anim === 'victory' && F.af === 106) Sound.sfx('crbPinch', 0.8);
  },
  'land.crab'(F, view, e) {
    const v = e && e.v ? e.v : 600;
    if (view && view.extra && view.extra.land) view.extra.land(v);
    crbSand(F.x, -3, v > 900 ? 6 : 3, 200);
    Sound.sfx('crbStep', clamp(v / 1800, 0.25, 0.7));
  },
  'jump.crab'(F, view, e) {
    if (e && e.n > 1) Sound.sfx('crbBubble', 0.5);
    else { crbSand(F.x, -3, 3, 160); Sound.sfx('crbScuttle', 0.4); }
  },
  'dash.crab'(F) { crbSand(F.x - F.face * 20, -3, 5, 260); Sound.sfx('crbScuttle', 0.6); },
});
