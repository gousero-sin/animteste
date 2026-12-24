// Sibila, o Oráculo dos Hábitos: impactos, golpes, cartas que voam e os eventos do Caderno. Linguagem: PAPEL E TINTA.
// O corte é um crescente de papel com o fio magenta (o canto da carta); a régua é uma barra reta com as marcas de medida;
// o carimbo deixa um selo redondo com o olho; a lente é um cone de luz com anéis de foco; o lápis risca; as páginas viram
// inteiras no ar. Todo acerto solta aparas de papel. Combos em fx/sibila-combo.js, o supremo em fx/sibila-cine.js e a
// carta sobre o rival em fx/sibila-extra.js.
'use strict';

const sblK4 = () => typeof Kairos !== 'undefined';
const SBL_FX_PAPER = '247,240,222', SBL_FX_MAG = '196,62,123', SBL_FX_COPPER = '243,177,120', SBL_FX_TEAL = '43,113,120';
const SBL_FX_DUST = [214, 199, 164];

// ---------- peças ----------
// o corte da carta: crescente de papel que corre de a0 a a1 (graus, 0 = frente, negativo = cima) em volta de um centro
FXD.sblCutArc = {
  layer: 'front', life: 0.2,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), R = e.r || 80, f = e.face || 1, a0 = e.a0 * DEG, a1 = e.a1 * DEG;
    const u = Ease.o(Math.min(1, k * 2.8)), end = lerp(a0, a1, u), start = lerp(a0, a1, Math.max(0, u - 0.6 - k * 0.4)), W = (e.w || 16) * (1 - k * 0.7), inn = [], out = [];
    const sq = e.sq || 1;
    for (let i = 0; i <= 14; i++) {
      const v = i / 14, a = lerp(start, end, v), w = W * v * (1.6 - v * 0.6);
      inn.push([x + Math.cos(a) * (R - w * 0.7) * f, y + Math.sin(a) * (R - w * 0.7) * sq]); out.push([x + Math.cos(a) * (R + w * 0.3) * f, y + Math.sin(a) * (R + w * 0.3) * sq]);
    }
    ctx.globalAlpha = 1 - k * k;
    sblDFill(ctx, inn.concat(out.slice().reverse()), `rgba(${SBL_FX_PAPER},0.95)`, SBL_INK, 2);
    sblDLine(ctx, out.slice(3), `rgba(${e.color || SBL_FX_MAG},1)`, 2.6);
  },
};
// a barra da régua: reta, com as marcas de medida; `n` marcas
FXD.sblRuleBar = {
  layer: 'front', life: 0.24,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), L = (e.len || 170) * Ease.o(Math.min(1, k * 4)), h = (e.h || 20) * (1 - k * 0.5), f = e.face || 1;
    ctx.globalAlpha = 1 - k * k; ctx.translate(x, y); ctx.scale(f, 1); ctx.rotate((e.ang || 0) * DEG);
    sblDFill(ctx, [[0, -h / 2], [L, -h / 2], [L + h * 0.5, 0], [L, h / 2], [0, h / 2]], `rgba(${SBL_FX_PAPER},0.95)`, SBL_INK, 2.2);
    ctx.strokeStyle = SBL_INK; ctx.lineWidth = 1.4;
    for (let i = 1; i * 12 < L; i++) { ctx.beginPath(); ctx.moveTo(i * 12, h / 2); ctx.lineTo(i * 12, h / 2 - h * (i % 4 === 0 ? 0.62 : 0.3)); ctx.stroke(); }
    ctx.fillStyle = `rgba(${SBL_FX_MAG},1)`; ctx.fillRect(0, -h / 2, L, h * 0.2);
  },
};
// aparas: pedacinhos de papel que saltam e caem planando
FXD.sblScraps = {
  layer: 'front', life: 0.9,
  draw(ctx, e, age) {
    const k = age / e.life, rr = rng(e.seed), n = e.n || 7;
    ctx.globalAlpha = Math.min(1, (1 - k) * 2.2);
    for (let i = 0; i < n; i++) {
      const a = ((e.dir !== undefined ? e.dir : -90) + (rr() - 0.5) * (e.spread || 150)) * DEG, sp = (e.speed || 380) * (0.35 + rr() * 0.65), dr = 1 - Math.exp(-age * 5);
      const x = e.x + Math.cos(a) * sp * dr * 0.3 + Math.sin(age * 7 + i * 2) * 8 * age, y = Math.min(-2, e.y + Math.sin(a) * sp * dr * 0.3 + 150 * age * age);
      const L = (e.size || 7) * (0.6 + rr() * 0.8), fl = Math.cos(age * (6 + rr() * 9) + i);
      ctx.save(); ctx.translate(x, y); ctx.rotate(rr() * TAU + age * (rr() - 0.5) * 9); ctx.scale(1, Math.max(0.15, Math.abs(fl)));
      sblDFill(ctx, [[-L, -L * 0.5], [L * 0.8, -L * 0.7], [L, L * 0.5], [-L * 0.6, L * 0.6]], i % 4 === 3 ? SBL_C.magenta : fl > 0 ? '#f7f0de' : SBL_C.paperDeep, SBL_INK, 1.2);
      ctx.restore();
    }
  },
};
// o carimbo: um selo redondo de tinta magenta com o olho no meio; entra grande e assenta
FXD.sblSealMark = {
  layer: 'front', life: 0.42,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), inn = Ease.o(Math.min(1, k * 6)), R = (e.r || 40) * lerp(1.7, 1, inn);
    ctx.globalAlpha = k > 0.55 ? (1 - k) / 0.45 : inn; ctx.translate(x, y); ctx.rotate((e.rot === undefined ? -0.2 : e.rot)); ctx.scale(1, e.flat || 1);
    const col = e.dark ? SBL_INK : `rgba(${SBL_FX_MAG},1)`;
    ctx.strokeStyle = SBL_INK; ctx.lineWidth = R * 0.26; circle(ctx, 0, 0, R); ctx.stroke();
    ctx.strokeStyle = col; ctx.lineWidth = R * 0.15; ctx.stroke(); ctx.lineWidth = R * 0.06; circle(ctx, 0, 0, R * 0.76); ctx.stroke();
    ctx.fillStyle = col;
    for (let i = 0; i < 12; i++) { const a = i * TAU / 12; circle(ctx, Math.cos(a) * R * 0.88, Math.sin(a) * R * 0.88, R * 0.035); ctx.fill(); }
    ctx.lineWidth = R * 0.11; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-R * 0.5, 0); ctx.quadraticCurveTo(0, -R * 0.52, R * 0.5, 0); ctx.quadraticCurveTo(0, R * 0.52, -R * 0.5, 0); ctx.stroke();
    circle(ctx, 0, 0, R * 0.16); ctx.fill();
  },
};
// uma página inteira que vira no ar: a folha gira em volta da lombada
FXD.sblLeaf = {
  layer: 'front', life: 0.34,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), W = e.w || 90, H = e.h || 130, f = e.face || 1, c = Math.cos(lerp(e.a0 === undefined ? 150 : e.a0, e.a1 === undefined ? 10 : e.a1, Ease.io(Math.min(1, k * 1.3))) * DEG) * f, sk = (1 - Math.abs(c)) * -26;
    ctx.globalAlpha = (k > 0.65 ? (1 - k) / 0.35 : Math.min(1, k * 8)) * (e.alpha || 0.94); ctx.translate(x, y);
    const p = [[0, -H / 2], [c * W * 0.5, -H / 2 + sk * 0.7], [c * W, -H / 2 + sk], [c * W, H / 2 + sk * 0.6], [c * W * 0.5, H / 2 + sk * 0.4], [0, H / 2]];
    sblDFill(ctx, p, c * f > 0 ? '#f7f0de' : SBL_C.paperDeep, SBL_INK, 2.4);
    ctx.strokeStyle = 'rgba(52,44,36,0.6)'; ctx.lineWidth = 1.6;
    for (let i = 1; i < 7; i++) { const yy = -H / 2 + i * H / 7, l = SBL_D_SCRIBE[(i + (e.seed | 0)) % 8]; ctx.beginPath(); ctx.moveTo(c * W * 0.1, yy + sk * 0.2); ctx.lineTo(c * W * (0.1 + 0.78 * l), yy + sk * 0.8); ctx.stroke(); }
    sblDLine(ctx, [[c * W, -H / 2 + sk], [c * W, H / 2 + sk * 0.6]], `rgba(${SBL_FX_MAG},0.9)`, 2.4);
  },
};
// o foco das lentes: três anéis que convergem e o cone de luz do olho até o ponto
FXD.sblFocus = {
  layer: 'front', life: 0.3,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), from = e.from ? e.from() : null, R = e.r || 60, a = 1 - k;
    if (from) {
      const d = sblDSide(from, [x, y], R * 0.55), g = ctx.createLinearGradient(from[0], from[1], x, y);
      g.addColorStop(0, `rgba(${SBL_FX_COPPER},${0.7 * a})`); g.addColorStop(1, `rgba(${SBL_FX_PAPER},${0.35 * a})`);
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; poly(ctx, [from, [x + d[0], y + d[1]], [x - d[0], y - d[1]]]); ctx.closePath(); ctx.fill(); ctx.restore();
    }
    for (let i = 0; i < 3; i++) {
      const r = R * lerp(1.5 - i * 0.12, 0.42 + i * 0.26, Ease.o(Math.min(1, k * 2.2 + i * 0.1)));
      ctx.globalAlpha = a; ctx.strokeStyle = SBL_INK; ctx.lineWidth = 6 - i; circle(ctx, x, y, r); ctx.stroke();
      ctx.strokeStyle = i === 1 ? `rgba(${SBL_FX_MAG},1)` : `rgba(${SBL_FX_COPPER},1)`; ctx.lineWidth = 3.2 - i * 0.6; ctx.stroke();
      // os dentes do anel
      for (let j = 0; j < 8; j++) { const q = j * TAU / 8 + (i % 2 ? -1 : 1) * age * 6; sblDLine(ctx, [[x + Math.cos(q) * r, y + Math.sin(q) * r], [x + Math.cos(q) * (r + 7), y + Math.sin(q) * (r + 7)]], SBL_INK, 2); }
    }
  },
};
// o risco de lápis: um ziguezague à mão que se desenha da ponta ao fim
FXD.sblScratch = {
  layer: 'front', life: 0.32,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), rr = rng(e.seed), n = e.n || 5, W = e.w || 90, H = e.h || 70, f = e.face || 1, pts = [];
    for (let i = 0; i <= n * 2; i++) { const v = i / (n * 2); pts.push([x + f * (v - 0.5) * W + (rr() - 0.5) * 6, y + (i % 2 ? -1 : 1) * H / 2 * (0.75 + rr() * 0.3)]); }
    const m = Math.max(2, Math.ceil(pts.length * Ease.o(Math.min(1, k * 3)))), show = pts.slice(0, m);
    ctx.globalAlpha = k > 0.5 ? (1 - k) * 2 : 1;
    sblDLine(ctx, show, `rgba(${SBL_FX_PAPER},0.95)`, (e.lw || 6) + 4); sblDLine(ctx, show, e.color || SBL_INK, e.lw || 6);
  },
};
// um sinal de pontuação de tinta (o nome dos chutes): entra com um tranco e some
FXD.sblSign = {
  layer: 'front', life: 0.36,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), inn = Ease.o(Math.min(1, k * 5)), s = (e.size || 90);
    ctx.globalAlpha = k > 0.5 ? (1 - k) * 2 : 1; ctx.translate(x + (e.dx || 0) * inn, y + (e.dy || 0) * inn); ctx.rotate(e.rot || 0); ctx.scale(lerp(1.5, 1, inn) * (e.face || 1), lerp(1.5, 1, inn));
    ctx.font = `900 ${s}px Georgia, "Times New Roman", serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    ctx.strokeStyle = SBL_INK; ctx.lineWidth = s * 0.16; ctx.strokeText(e.ch, 0, 0); ctx.strokeStyle = '#f7f0de'; ctx.lineWidth = s * 0.07; ctx.strokeText(e.ch, 0, 0);
    ctx.fillStyle = e.color || SBL_C.magenta; ctx.fillText(e.ch, 0, 0);
  },
};
// uma carta solta: voa de `a` a `b` em arco, girando; mostra o símbolo
FXD.sblCardFly = {
  layer: 'front', life: 0.4,
  draw(ctx, e, age, env) {
    const k = age / e.life, u = (e.ease ? Ease[e.ease] : Ease.io)(k), b = e.to ? e.to(env) : e.b, a = e.a;
    const x = lerp(a[0], b[0], u), y = lerp(a[1], b[1], u) - Math.sin(Math.PI * u) * (e.arc === undefined ? 50 : e.arc);
    ctx.globalAlpha = e.fade && k > 0.7 ? (1 - k) / 0.3 : 1;
    sblCard(ctx, x, y, (e.rot || 0) * (1 - u) + (e.spin || 0) * age, lerp(e.k0 || 2.6, e.k1 || 1, u), e.sym === undefined ? -1 : e.sym, e.flip ? age * e.flip : 0, e.dir || 1, { edge: 3 });
  },
};
// a carta rasgada: as duas metades caem para lados opostos, com a borda serrilhada
FXD.sblTear = {
  layer: 'front', life: 0.85,
  draw(ctx, e, age) {
    const k = age / e.life, H = e.H || 74, W = H * SBL_OV_ASPECT, pop = Math.min(1, age * 12);
    ctx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : 1;
    for (const q of [-1, 1]) {
      ctx.save(); ctx.translate(e.x + q * (6 * pop + 90 * age), e.y - 60 * age + 460 * age * age); ctx.rotate(q * (0.12 * pop + age * 1.9));
      const jag = [[0, -H * 0.62]]; for (let i = 0; i <= 8; i++) jag.push([(i % 2 ? 1 : -1) * W * 0.07, -H / 2 + i * H / 8]); jag.push([0, H * 0.62]);
      ctx.beginPath(); jag.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.lineTo(q * W, H * 0.62); ctx.lineTo(q * W, -H * 0.62); ctx.closePath(); ctx.clip();
      sblOverCard(ctx, { sym: e.sym, H, dir: e.dir || 1, marks: 0, seal: -1, close: 0, sx: 1, t: 0 });
      sblDLine(ctx, jag.slice(1, -1), '#ffffff', 5); sblDLine(ctx, jag.slice(1, -1), SBL_INK, 1.6);
      ctx.restore();
    }
  },
};
// a carta que cai sem ninguém mexer: plana de um lado para o outro e apaga
FXD.sblDrop = {
  layer: 'front', life: 0.9,
  draw(ctx, e, age) {
    const k = age / e.life; ctx.globalAlpha = k > 0.6 ? (1 - k) / 0.4 : 1;
    ctx.translate(e.x + Math.sin(age * 6) * 22, e.y + 130 * age * age + 40 * age); ctx.rotate(Math.sin(age * 6 + 1) * 0.5);
    sblOverCard(ctx, { sym: e.sym, H: e.H * (1 - k * 0.25), dir: e.dir || 1, marks: 0, seal: -1, close: 0, sx: 1, t: 0 });
  },
};

// ---------- atalhos ----------
const sblScraps = (x, y, n, dir = -90, speed = 380, size = 7, spread = 160) => Effects.spawn('sblScraps', { x, y, n, dir, speed, size, spread });
const sblCutAt = (x, y, face, r, a0, a1, w = 16, life = 0.2, o) => Effects.spawn('sblCutArc', Object.assign({ p: [x, y], face, r, a0, a1, w, life }, o));
const sblSignAt = (x, y, ch, o) => Effects.spawn('sblSign', Object.assign({ p: [x, y], ch }, o));
const sblDustAt = (x, n = 5, dir = 0) => Particles.burst(PT.DUST, x, -4, n, { dir: dir > 0 ? 0 : dir < 0 ? 180 : -90, spread: dir ? 40 : 170, speed: 190, size: 11, flat: 0.4, life: 0.45, alpha: 0.3, grow: 1.5, drag: 3.6, rgb: SBL_FX_DUST });
const sblShoulder = view => [lerp(view.S.sh[0], view.S.hip[0], 0.15), lerp(view.S.sh[1], view.S.hip[1], 0.15)];

// o núcleo de um acerto: o clarão curto na cor do papel, as aparas e o tranco
function sblHitCore(x, y, dir, dmg, s, big, color = SBL_FX_MAG) {
  Effects.spawn('impact', { p: [x, y], size: (20 + dmg * 0.16) * s, color, spikeColor: SBL_FX_PAPER, spikes: 7, dir: dir > 0 ? 0 : 180, spread: 150 });
  sblScraps(x, y, 4 + Math.round(dmg / 12) + big * 2, dir > 0 ? -30 : -150, 360 + dmg * 3, 6 + big * 1.4);
  Camera.shake(2.5 + dmg * 0.05 + big * 2, 0.12 + big * 0.05);
  if (big && sblK4()) Kairos.light(x, y, [255, 214, 232], 200 + big * 40, 0.18, 0.4);
  if (big >= 2) {
    if (sblK4()) { Kairos.impactFrame(2, { ink: [11, 20, 23], paper: [247, 240, 222] }); Kairos.wave(x, y, { amp: 16, r: 280, life: 0.28 }); }
    Effects.spawn('ring', { p: [x, y], r0: 10, r1: 160, w: 6, color: SBL_FX_PAPER, life: 0.26 }); Camera.shake(9, 0.28);
  }
}
Object.assign(FXP.hitTypes, {
  sblCut: (x, y, dir, big, dmg) => { sblHitCore(x, y, dir, dmg, 0.95, big || 0); sblCutAt(x - dir * 30, y, dir, 42, -70, 60, 12, 0.18); },
  sblCardHit: (x, y, dir, big, dmg) => { sblHitCore(x, y, dir, dmg, 1.05, big || 0); Effects.spawn('sblRuleBar', { p: [x - dir * 60, y], face: dir, len: 130, h: 7, life: 0.16 }); },
  sblStampHit: (x, y, dir, big, dmg) => { sblHitCore(x, y, dir, dmg, 1.25, big || 0); Effects.spawn('sblSealMark', { p: [x, y], r: 34, rot: -0.2 * dir }); },
  sblStampBig: (x, y, dir, big, dmg) => { sblHitCore(x, y, dir, dmg, 1.4, 2); Effects.spawn('sblSealMark', { p: [x, y], r: 78, rot: -0.16 * dir, life: 0.55, layer: 'back' }); },
  sblRuler: (x, y, dir, big, dmg) => { sblHitCore(x, y, dir, dmg, 1.15, big || 0, SBL_FX_COPPER); sblCutAt(x - dir * 26, y, dir, 46, -60, 60, 14, 0.18, { color: SBL_FX_COPPER }); },
  sblRulerLow: (x, y, dir, big, dmg) => { sblHitCore(x, y, dir, dmg, 1.05, big || 0, SBL_FX_COPPER); sblDustAt(x, 6, dir); },
  sblRulerBig: (x, y, dir, big, dmg) => { sblHitCore(x, y, dir, dmg, 1.4, 2, SBL_FX_COPPER); Effects.spawn('sblRuleBar', { p: [x - dir * 120, y], face: dir, len: 260, h: 24, life: 0.3 }); },
  sblUp: (x, y, dir, big, dmg) => { sblHitCore(x, y, dir, dmg, 1.15, big || 0); sblScraps(x, y, 6, -90, 520, 7, 60); },
  sblUpBig: (x, y, dir, big, dmg) => { sblHitCore(x, y, dir, dmg, 1.35, 2); sblScraps(x, y, 10, -90, 640, 8, 70); },
  sblHeel: (x, y, dir, big, dmg) => { sblHitCore(x, y, dir, dmg, 1.05, big || 0, SBL_FX_COPPER); },
  sblHeelBig: (x, y, dir, big, dmg) => { sblHitCore(x, y, dir, dmg, 1.35, 2, SBL_FX_COPPER); sblDustAt(x, 6, dir); },
  sblLow: (x, y, dir, big, dmg) => { sblHitCore(x, y, dir, dmg, 0.95, big || 0); sblDustAt(x, 5, dir); },
  sblPage: (x, y, dir, big, dmg) => { sblHitCore(x, y, dir, dmg, 1.25, big || 0, SBL_FX_TEAL); Effects.spawn('sblLeaf', { p: [x - dir * 10, y], face: dir, w: 70, h: 96, a0: 100, a1: 0, life: 0.28 }); },
  sblLens: (x, y, dir, big, dmg) => { sblHitCore(x, y, dir, dmg, 1.2, big || 0, SBL_FX_COPPER); Effects.spawn('sblFocus', { p: [x, y], r: 40, life: 0.22 }); },
  sblCover: (x, y, dir, big, dmg) => { sblHitCore(x, y, dir, dmg, 1.3, big || 0, SBL_FX_TEAL); for (const s of [-1, 1]) Effects.spawn('sblLeaf', { p: [x + dir * 14, y], face: dir * s, w: 58, h: 130, a0: 96, a1: 40, life: 0.24 }); },
  sblScratch: (x, y, dir, big, dmg) => { sblHitCore(x, y, dir, dmg, 1.15, big || 0); Effects.spawn('sblScratch', { p: [x, y], face: dir, w: 90, h: 60 }); },
  sblCastle: (x, y, dir, big, dmg) => { sblHitCore(x, y, dir, dmg, 1.4, 2); for (let i = 0; i < 8; i++) Effects.spawn('sblCardFly', { a: [x, y], b: [x + dir * (40 + i * 26), -8], arc: 60 + (i * 37) % 80, sym: i, k0: 1.1, k1: 0.9, spin: 6 + i, life: 0.55 + (i % 3) * 0.08, fade: 1 }); },
  sblSwap: (x, y, dir, big, dmg) => { sblHitCore(x, y, dir, dmg, 1.35, 2, SBL_FX_TEAL); Effects.spawn('sblLeaf', { p: [x - dir * 20, y], face: dir, w: 96, h: 120, life: 0.24, alpha: 0.8 }); },
  sblClasp: (x, y, dir, big, dmg) => { sblHitCore(x, y, dir, dmg, 1.4, 2, SBL_FX_COPPER); Effects.spawn('sblFocus', { p: [x, y], r: 52, life: 0.28 }); },
  sblXTouch: (x, y, dir, big, dmg) => { sblHitCore(x, y, dir, dmg, 1.2, 2); Effects.spawn('sblFocus', { p: [x, y], r: 70, life: 0.35 }); },
  sblXMark: (x, y, dir, big, dmg) => { sblHitCore(x, y, dir, dmg, 0.8, 0); Effects.spawn('sblSealMark', { p: [x, y], r: 26, life: 0.5 }); },
  sblXFinal: (x, y, dir, big, dmg) => { sblHitCore(x, y, dir, dmg, 1.8, 2); sblScraps(x, y, 22, dir > 0 ? -20 : -160, 900, 10, 120); Effects.spawn('sblSealMark', { p: [x, y], r: 96, life: 0.8, rot: -0.14 * dir, layer: 'back' }); },
});

// ---------- os golpes de base e os especiais ----------
Object.assign(MVFX_SFX, {
  sblStepFx: ['sblStep', 0.14], sblCutFx: ['sblSwish', 0.3], sblCutBFx: ['sblSwish', 0.34], sblCoatFx: ['sblCloth', 0.4], sblStampFx: ['sblSwish', 0.4], sblAlignFx: ['sblShuffle', 0.4],
  sblRulerFx: ['sblSwish', 0.5], sblUpFx: ['sblSwish', 0.4], sblFootFx: ['sblSwish', 0.24], sblFootBFx: ['sblSwish', 0.28], sblMarginFx: ['sblSwish', 0.3], sblTableFx: ['sblCloth', 0.4],
  sblFlickW: ['sblShuffle', 0.2], sblFlickFx: ['sblFlick', 0.7], sblReadFx: ['sblRead', 0.6], sblPageFx: ['sblTurn', 0.5], sblElbowFx: ['sblSwish', 0.4], sblGearFx: ['sblGear', 0.5],
  sblLensFx: ['sblGlass', 0.6], sblSealFx: ['sblSealClose', 0.9], sblHopFx: ['sblCloth', 0.3], sblEraseFx: ['sblPencilUp', 0.4], sblScratchFx: ['sblPencil', 0.7], sblFootnoteFx: ['sblSwish', 0.45],
  sblOpenFx: ['sblTurn', 0.55], sblCoverFx: ['sblCloth', 0.6], sblFanFx: ['sblShuffle', 0.6], sblDiveFx: ['sblSwish', 0.45], sblDotFx: ['sblHeelBig', 0.4], sblStampLandFx: ['sblStamp', 0.5],
  sblSupremeCallFx: ['sblGear', 0.8], sblSupremeTouchFx: ['sblSwish', 0.5],
});
Object.assign(FXP.moves, {
  sblStepFx(F) { if (F.y > -4) sblDustAt(F.x + F.face * 20, 2, -F.face); },
  sblCutFx(F, view) { const p = sblShoulder(view); sblCutAt(p[0], p[1], F.face, 78, -46, 24, 12, 0.17); },
  sblCutBFx(F, view) { const p = sblShoulder(view); sblCutAt(p[0], p[1], F.face, 84, 46, -30, 14, 0.18); },
  sblCoatFx(F, view) { if (view.extra) view.extra.back.kick(-F.face * 220, -320); },
  sblStampFx(F, view) { const p = sblShoulder(view); sblCutAt(p[0], p[1], F.face, 92, -120, 0, 22, 0.24); },
  sblAlignFx(F, view) { if (view.extra) view.extra.flip(0.22); },
  sblRulerFx(F, view) { Effects.spawn('sblRuleBar', { follow: () => view.S.hF, face: F.face, len: 140, h: 34, life: 0.24, layer: 'back' }); },
  sblUpFx(F, view) { const p = sblShoulder(view); sblCutAt(p[0], p[1] + 20, F.face, 96, 40, -100, 20, 0.24); },
  sblFootFx(F, view) { sblCutAt(view.S.hip[0], view.S.hip[1], F.face, 82, 60, -8, 13, 0.18, { color: SBL_FX_COPPER }); },
  sblFootBFx(F, view) { sblCutAt(view.S.hip[0], view.S.hip[1], F.face, 86, -30, 40, 14, 0.19, { color: SBL_FX_COPPER }); },
  sblMarginFx(F, view) { sblCutAt(F.x, F.y - 14, F.face, 96, 50, -10, 13, 0.2, { sq: 0.35, color: SBL_FX_COPPER }); sblDustAt(F.x + F.face * 60, 4, F.face); },
  sblTableFx(F, view) { sblCutAt(view.S.hip[0], view.S.hip[1], F.face, 100, -130, 70, 20, 0.26); },
  sblFlickW(F, view) { if (view.extra) view.extra.flip(0.12); },
  sblFlickFx(F) { const p = [F.x + F.face * 62, F.y - 122]; Effects.spawn('sblRuleBar', { p, face: F.face, len: 110, h: 6, life: 0.16 }); Particles.burst(PT.DUST, p[0], p[1], 3, { dir: F.face > 0 ? 180 : 0, spread: 60, speed: 120, size: 8, life: 0.3, alpha: 0.3, grow: 1.2, drag: 4, rgb: SBL_FX_DUST }); },
  // gastou uma Leitura: a carta magenta queima na mão e o olho dela brilha
  sblReadFx(F, view) {
    Effects.spawn('sblSealMark', { follow: () => view.S.head, r: 30, life: 0.3, rot: 0 });
    if (view.extra) { view.extra.glow = 1; view.extra.flip(0.3); }
    if (sblK4()) Kairos.light(F.x, F.y - 130, [240, 127, 176], 220, 0.25, 0.5);
  },
  sblPageFx(F, view) { Effects.spawn('sblLeaf', { follow: () => [view.S.hip[0], view.S.hip[1] - 26], face: -F.face, w: 74, h: 128, a0: 0, a1: 178, life: 0.3, layer: 'back' }); },
  sblElbowFx(F, view) { const p = sblShoulder(view); sblCutAt(p[0], p[1], F.face, 74, -70, 30, 20, 0.2, { color: SBL_FX_TEAL }); },
  sblGearFx(F, view) { if (view.extra) view.extra.gear = (view.extra.gear || 0) + 1; },
  sblLensFx(F, view) { Effects.spawn('sblFocus', { p: [F.x + F.face * 42, F.y - 236], from: () => view.S.head, r: 78, life: 0.32 }); if (sblK4()) Kairos.light(F.x + F.face * 40, F.y - 230, [255, 226, 190], 260, 0.25, 0.5); },
  sblSealFx(F, view) { if (view.extra) view.extra.flip(0.3); },
  sblHopFx(F) { sblDustAt(F.x, 4, F.face); },
  sblEraseFx(F, view) { Effects.spawn('sblScratch', { follow: () => view.S.hF, face: F.face, w: 34, h: 24, n: 3, lw: 4, life: 0.2 }); },
  sblScratchFx(F, view) { Effects.spawn('sblScratch', { p: [F.x + F.face * 96, F.y - 122], face: F.face, w: 150, h: 84, n: 6, lw: 8, life: 0.34 }); },
  sblFootnoteFx(F, view) { Effects.spawn('sblRuleBar', { follow: () => view.S.hF, face: F.face, len: 140, h: 32, ang: 14, life: 0.26, layer: 'back' }); sblCutAt(F.x, F.y - 16, F.face, 150, 40, -14, 16, 0.22, { sq: 0.3, color: SBL_FX_COPPER }); sblDustAt(F.x + F.face * 90, 6, F.face); },
  sblOpenFx(F, view) { for (const s of [-1, 1]) Effects.spawn('sblLeaf', { follow: () => [view.S.hip[0], view.S.hip[1] - 34], face: F.face * s, w: 84, h: 128, a0: 90, a1: 14, life: 0.26, layer: 'back' }); },
  sblCoverFx(F, view) { for (const d of [0, 0.03]) Effects.spawn('sblLeaf', { p: [F.x + F.face * 24, F.y - 100], face: F.face, w: 104, h: 146, a0: 120, a1: 6 + d * 600, life: 0.24 + d }); if (view.extra) view.extra.back.flare(0.12); },
  sblFanFx(F, view) { const p = sblShoulder(view); sblCutAt(p[0], p[1], F.face, 80, -90, 70, 24, 0.24); if (view.extra) view.extra.flip(0.5); },
  sblDiveFx(F, view) { Effects.spawn('sblRuleBar', { follow: () => [view.S.fF[0], view.S.fF[1] - 150], face: 1, len: 120, h: 9, ang: 90, life: 0.24 }); },
  sblDotFx(F) { Effects.spawn('sblSealMark', { p: [F.x + F.face * 10, F.y - 3], r: 74, flat: 0.24, dark: 1, rot: 0, life: 0.5, layer: 'back' }); sblSignAt(F.x + F.face * 14, F.y - 8, '●', { size: 40, color: SBL_INK, life: 0.25 }); sblDustAt(F.x, 10); Camera.shake(6, 0.2); },
  sblStampLandFx(F) { Effects.spawn('sblSealMark', { p: [F.x + F.face * 40, F.y - 3], r: 62, flat: 0.26, rot: 0, life: 0.55, layer: 'back' }); sblDustAt(F.x + F.face * 40, 8); Camera.shake(6, 0.2); },
  sblSupremeCallFx(F, view) { if (view.extra) { view.extra.gear = (view.extra.gear || 0) + 2; view.extra.flip(0.7); view.extra.orbV += 0.2; } Effects.spawn('sblFocus', { follow: () => view.S.head, r: 90, life: 0.45 }); if (sblK4()) Kairos.light(F.x, F.y - 170, [240, 127, 176], 340, 0.5, 0.7); },
  sblSupremeTouchFx(F) { Effects.spawn('sblRuleBar', { p: [F.x + F.face * 78, F.y - 146], face: F.face, len: 200, h: 10, life: 0.26 }); },
});

// ---------- as cartas que voam ----------
PROJ_SFX.sblCarta = 'sblFlick'; PROJ_SFX.sblCartaVolta = 'sblFlick'; PROJ_SFX.sblLeque = 'sblCard';
// o voo: a carta deitada girando, com o rastro reto de papel (e magenta na versão da Leitura)
function sblDFlying(ctx, P, x, y, k, sym, trail, color) {
  const sp = Math.hypot(P.vx, P.vy) || 1, ux = P.vx / sp, uy = P.vy / sp, L = Math.min(trail, P.t * sp / 60 * 0.8 + 6) * Math.min(1, sp / 600);
  const w = 9 * k, a = [x - ux * L, y - uy * L];
  if (L > 8) { const g = ctx.createLinearGradient(a[0], a[1], x, y); g.addColorStop(0, `rgba(${color},0)`); g.addColorStop(1, `rgba(${color},0.9)`); sblDFill(ctx, [a, [x - uy * w, y + ux * w], [x + uy * w, y - ux * w]], g, null); }
  ctx.save(); ctx.translate(x, y); ctx.rotate(Math.atan2(uy, ux)); ctx.scale(1, 0.62); sblCard(ctx, 0, 0, P.t * 0.62 * (P.vx < 0 ? -1 : 1), k * 1.5, sym, 0, 1, { edge: 3.6 }); ctx.restore();
}
PROJ.sblCarta.draw = (ctx, P, x, y) => sblDFlying(ctx, P, x, y, 1.05, 0, 120, SBL_FX_PAPER);
PROJ.sblCartaVolta.draw = (ctx, P, x, y) => { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(${SBL_FX_MAG},0.3)`; circle(ctx, x, y, 34); ctx.fill(); ctx.restore(); sblDFlying(ctx, P, x, y, 1.25, 3, 150, SBL_FX_MAG); };
PROJ.sblLeque.draw = (ctx, P, x, y) => sblDFlying(ctx, P, x, y, 1, [0, 2, 6][P.o.k] || 0, 90, SBL_FX_PAPER);

// ---------- os eventos do Caderno ----------
const sblEvHide = (e, G, n) => { const v = G.views[e.slot], ex = v && v.extra; if (ex && ex.over) ex.over.hide = n; };
const sblEvEx = (e, G) => { const v = G.views[e.slot]; return (v && v.extra) || {}; };
Object.assign(FXP.events, {
  // cada ação anotada: o tambor dá um dente, uma carta vira e o lápis risca baixinho
  sblNote(e, G) { const ex = sblEvEx(e, G); if (ex.cards) { ex.cards[e.sym].flV += 0.45; ex.lensV += 0.35; } sfxAt('sblTick', 0.22, e.x); },
  // o selo fecha
  sblSeal(e, G) {
    const at = sblOverAt(e.slot, G);
    Effects.spawn('sblFocus', { p: at.p, r: at.H * 0.95, life: 0.32 });
    sfxAt('sblSealClose', 0.9, at.p[0]);
  },
  // não havia carta: o dedo fecha no vazio
  sblBlank(e, G) { const ex = sblEvEx(e, G); if (ex.S) sblSignAt(ex.S.hF[0], ex.S.hF[1] - 26, '?', { size: 40, color: SBL_C.paperShade, life: 0.4 }); sfxAt('sblEmpty', 0.6, e.x); },
  // acertou a previsão: a carta é carimbada e voa para a mão dela; o acorde resolve
  sblPrev(e, G) {
    const at = sblOverAt(e.slot, G), ex = sblEvEx(e, G), v = G.views[e.slot];
    sblEvHide(e, G, 26);
    Effects.spawn('sblSealMark', { p: at.p, r: at.H * 0.46, life: 0.42 });
    Effects.spawn('sblCardFly', { a: at.p, to: () => (v && v.S ? v.S.hF : at.p), sym: e.sym, k0: at.H / SBL_CARD_H, k1: 1, arc: 46, life: 0.36, t0: Effects.time + 0.1 });
    if (ex.cards) { ex.flip(0.4); ex.glow = 1; }
    if (sblK4()) Kairos.light(at.p[0], at.p[1], [240, 127, 176], 240, 0.3, 0.6);
    sfxAt('sblResolve', 0.95, at.p[0]);
  },
  // errou: a carta rasga ao meio e o acorde fica suspenso
  sblContra(e, G) {
    const at = sblOverAt(e.slot, G), O = G.M && G.M.fighters[e.target];
    sblEvHide(e, G, 34);
    Effects.spawn('sblTear', { x: at.p[0], y: at.p[1], H: at.H, sym: e.sym, dir: O ? O.face : 1 }); sblScraps(at.p[0], at.p[1], 9, -90, 420, 7, 320);
    sfxAt('sblSuspend', 0.95, at.p[0]); Camera.shake(3, 0.12);
  },
  // ninguém fez nada: as cantoneiras soltam e a carta cai
  sblFall(e, G) { const at = sblOverAt(e.slot, G), O = G.M && G.M.fighters[e.target]; sblEvHide(e, G, 30); Effects.spawn('sblDrop', { x: at.p[0], y: at.p[1], H: at.H, sym: e.sym, dir: O ? O.face : 1 }); sfxAt('sblEmpty', 0.7, at.p[0]); },
  sblSpend(e, G) { const ex = sblEvEx(e, G); ex.glow = 1; },
  // a Leitura gasta logo depois do acerto: a assinatura, o olho grande atrás dela
  sblSign(e, G) { const v = G.views[e.slot]; if (v && v.S) Effects.spawn('sblSealMark', { follow: () => v.S.neck, r: 78, life: 0.5, rot: 0, layer: 'back' }); sfxAt('sblRead', 0.8, e.x); },
  // a guarda automática: uma página se põe na frente do golpe
  sblAuto(e, G) { const v = G.views[e.slot]; if (v && v.S) { const f = Math.sign(v.S.face) || 1; Effects.spawn('sblLeaf', { follow: () => [v.S.sh[0] + f * 38, v.S.sh[1] + 10], face: f, w: 54, h: 130, a0: 90, a1: 50, life: 0.4 }); } sfxAt('sblTurn', 0.7, e.x); },
  // o dano extra da Contradição: aparas magenta saem dela
  sblTornHit(e, G) { const v = G.views[e.slot]; if (v && v.S) { sblScraps(v.S.head[0], v.S.head[1], 8, -90, 460, 6, 240); Effects.spawn('sblScratch', { p: [v.S.neck[0], v.S.neck[1] + 20], w: 70, h: 40, n: 4, lw: 5, color: SBL_C.magenta, life: 0.26 }); } sfxAt('sblPageHit', 0.5, e.x); },
  // Riscar do Caderno: a carta em cima dele é riscada
  sblErased(e, G) {
    const at = sblOverAt(e.slot, G), O = G.M && G.M.fighters[e.target];
    sblEvHide(e, G, 22);
    Effects.spawn('sblDrop', { x: at.p[0], y: at.p[1], H: at.H, sym: e.sym, dir: O ? O.face : 1, life: 0.6 }); Effects.spawn('sblScratch', { p: at.p, w: at.H * 1.1, h: at.H * 0.8, n: 5, lw: 7, color: SBL_C.magenta, life: 0.4 });
    sfxAt('sblPencil', 0.8, at.p[0]);
  },
  sblCatch(e, G) { const ex = sblEvEx(e, G); if (ex.cards) ex.flip(0.25); sfxAt('sblCard', 0.35, e.px); },
});
