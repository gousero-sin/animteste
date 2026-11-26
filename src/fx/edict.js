// Visual da Magistrada dos Éditos: madeira seca, tinta preta, papel, ouro e cinábrio; nada brilha por magia. As PLACAS DA LEI
// (uma por édito em vigor) descem do alto presas em correntes e ficam penduradas acima do palco; a multa é uma tala que sai da
// placa e acerta o infrator; o édito revogado racha e despenca; o que expira sobe. Impactos de vara (lascas), de tala (estalo
// fino e tira vermelha), de bloco (anel seco) e o veredito. Os combos fluidos ficam em fx/edict-combo.js e o supremo em
// fx/edict-cine.js. Só apresentação: nada aqui volta para a simulação.
'use strict';

const EDT_RGB_RED = '194,53,43', EDT_RGB_GOLD = '201,162,74', EDT_RGB_PAPER = '239,233,218', EDT_RGB_INK = '23,22,26';
const EDT_WOOD_RGB = [122, 74, 44];
const EDT_CJK = '"Songti SC", "STSong", "Noto Serif CJK SC", "Noto Serif SC", serif';
const EDT_LAT = '"Bebas Neue", Impact, sans-serif';
const EDT_BOARD_Y = -350, EDT_BOARD_W = 60, EDT_BOARD_H = 136;
const EDT_GLYPH = { PULO: '躍', DASH: '奔', GUARDA: '守', LEVE: '輕', CHUTE: '踢', PESADO: '重', ESPECIAL: '術' };
const edtK = () => typeof Kairos !== 'undefined';

Object.assign(PROJ_SFX, { edtSlip: 'edtSlipThrow', edtPlank: 'edtSlipThrow', edtShock: 'edtBlockHit' });
Object.assign(MVFX_SFX, {
  edtSlipFlick: ['edtTap', 0.5], edtStaffTrail: ['edtStaffL', 0.6], edtFireArc: ['edtStaffH', 0.8], edtStepDust: ['edtTap', 0.25],
  edtThrustFx: ['edtStaffH', 0.7], edtRiseArc: ['edtStaffH', 0.7], edtSoleFx: ['edtSleeve', 0.5], edtHemSweep: ['edtSleeve', 0.6],
  edtSlipDraw: ['edtSlipThrow', 0.4], edtSlipThrowFx: ['edtSlipThrow', 0.8], edtDecreeRaise: ['edtSleeve', 0.5], edtDecreeSlam: ['edtGong', 0.7],
  edtBlockClap: ['edtBlockHit', 0.8], edtBoardCall: ['edtSlipThrow', 0.6], edtSentRaise: ['edtSleeve', 0.6], edtSentSlam: ['edtBlockHit', 1],
  edtHookFx: ['edtStaffL', 0.7], edtXCall: ['edtGong', 0.7], edtXPointFx: ['edtSlipThrow', 0.8], edtWingFlick: ['edtSleeve', 0.5],
  edtSleeveFx: ['edtSleeve', 0.8], edtSilenceA: ['edtBlockHit', 0.5], edtSilenceB: ['edtBlockHit', 0.6], edtSilenceC: ['edtBlockHit', 1],
  edtHardLand: ['edtBlockHit', 0.9], edtCortege: ['edtChant', 0.7], edtKneelFx: ['edtStaffL', 0.6], edtGavelFloor: ['edtBlockHit', 1],
  edtSlipStairs: ['edtSlipThrow', 0.8], edtScreenOpen: ['edtScreen', 0.7], edtScreenRip: ['edtScreen', 1], edtWingDance: ['edtSleeve', 0.7],
  edtCorridor: ['edtChant', 0.8], edtCangueFx: ['edtCangue', 0.9], edtCangueStomp: ['edtBlockHit', 0.9], edtBeastHorn: ['edtHorn', 0.9],
  edtHeelDrop: ['edtStaffH', 0.7], edtGateClose: ['edtGate', 0.8], edtGateSlam: ['edtGate', 1],
});
Object.assign(ELEMENT_SFX, { edtVerdict: 'edtVerdict' });

// ---------- peças de desenho ----------
function edtInk(ctx, pts, fill, w = 3) {
  poly(ctx, pts); ctx.closePath();
  ctx.lineJoin = 'round'; ctx.strokeStyle = EDT_LINE; ctx.lineWidth = w; ctx.stroke();
  ctx.fillStyle = fill; ctx.fill();
}
// placa de tribunal: madeira escura, moldura de ouro, ideogramas de cinábrio (ou de ouro); `sub` em letra latina embaixo
function edtPlaque(ctx, x, y, w, h, glyphs, sub, o = {}) {
  ctx.save();
  ctx.translate(x, y); ctx.rotate(o.rot || 0);
  const x0 = -w / 2, y0 = -h / 2;
  edtInk(ctx, [[x0, y0], [x0 + w, y0], [x0 + w, y0 + h], [x0, y0 + h]], o.wood || '#3a1f14', 4);
  ctx.strokeStyle = EDT_GOLD; ctx.lineWidth = 2.4; ctx.strokeRect(x0 + 5, y0 + 5, w - 10, h - 10);
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(x0 + 7, y0 + h * 0.62, w - 14, h * 0.3);
  const vert = h > w, n = glyphs.length, cs = vert ? Math.min(w * 0.62, (h * (sub ? 0.66 : 0.84)) / n) : Math.min(h * 0.6, (w * 0.84) / n);
  ctx.font = `900 ${Math.round(cs)}px ${EDT_CJK}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = o.gold ? EDT_GOLD : EDT_RED;
  for (let i = 0; i < n; i++) {
    const gx = vert ? 0 : x0 + w * 0.08 + cs * (i + 0.5) + (w * 0.84 - cs * n) / 2, gy = vert ? y0 + h * 0.08 + cs * (i + 0.55) : (sub ? -h * 0.1 : 0);
    ctx.fillText(glyphs[i], gx, gy);
  }
  if (sub) {
    ctx.font = `700 ${Math.round(Math.min(15, w * 0.24))}px ${EDT_LAT}`; ctx.fillStyle = EDT_PAPER;
    ctx.fillText(sub, 0, y0 + h - 14);
  }
  if (o.timer !== undefined) { ctx.fillStyle = EDT_RED; ctx.fillRect(x0 + 6, y0 + h - 5, (w - 12) * o.timer, 3); }
  ctx.restore();
}
// corrente vertical de elos
function edtChain(ctx, x, y0, y1) {
  ctx.strokeStyle = EDT_LINE; ctx.lineWidth = 3.2;
  for (let y = y0; y < y1 - 6; y += 12) { ctx.beginPath(); ctx.ellipse(x, y + 6, 3, 6, 0, 0, TAU); ctx.stroke(); }
  ctx.strokeStyle = '#8c7a52'; ctx.lineWidth = 1.4;
  for (let y = y0; y < y1 - 6; y += 12) { ctx.beginPath(); ctx.ellipse(x, y + 6, 3, 6, 0, 0, TAU); ctx.stroke(); }
}
function edtDust(x, n = 6, speed = 260) {
  Particles.burst(PT.DUST, x, -3, n, { dir: -90, spread: 160, speed, size: 13, flat: 0.3, rise: 8, life: 0.55, alpha: 0.3, grow: 1.5, drag: 3.6, rgb: DUST_RGB });
}
function edtSplinters(x, y, n = 8, speed = 520, dir = -90) {
  Particles.burst(PT.DEBRIS, x, y, n, { dir, spread: 140, speed, size: 4, life: 0.8, drag: 0.6, grav: 1600, spin: 16, rgb: EDT_WOOD_RGB });
  if (edtK()) Kairos.debris('plank', x, y, Math.max(1, n >> 2), { dir, spread: 140, speed: speed * 0.8, size: 7, life: 1.1, color: 0x6b4423, grav: 1500 });
}
function edtPaperBits(x, y, n = 6, speed = 300) {
  Particles.burst(PT.DEBRIS, x, y, n, { dir: -90, spread: 170, speed, size: 4, life: 1.2, drag: 2.4, grav: 400, spin: 8, rgb: [239, 233, 218] });
}

// texto no mundo: ideograma grande em cima, palavra latina embaixo
FXD.edtTag = {
  life: 1,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), pop = Math.min(1, age / 0.08);
    ctx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : 1;
    ctx.textAlign = 'center'; ctx.lineJoin = 'round';
    const yy = y - k * 18;
    if (e.glyph) {
      ctx.font = `900 ${Math.round((e.gsize || 40) * (1.4 - 0.4 * pop))}px ${EDT_CJK}`;
      ctx.lineWidth = 6; ctx.strokeStyle = EDT_INK; ctx.strokeText(e.glyph, x, yy - (e.size || 22));
      ctx.fillStyle = e.gcolor || EDT_RED; ctx.fillText(e.glyph, x, yy - (e.size || 22));
    }
    ctx.font = `700 ${e.size || 22}px ${EDT_LAT}`;
    ctx.lineWidth = 5; ctx.strokeStyle = EDT_INK; ctx.strokeText(e.text, x, yy);
    ctx.fillStyle = e.color || EDT_PAPER; ctx.fillText(e.text, x, yy);
  },
};
// estrela de impacto em tinta: preta com miolo de ouro ou cinábrio
FXD.edtStar = {
  life: 0.18,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), rr = rng(e.seed), n = e.spikes || 7;
    const R = e.size * (0.6 + 0.5 * Ease.o(Math.min(1, k * 3))) * (k > 0.6 ? 1 - (k - 0.6) * 1.8 : 1), pts = [];
    for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * TAU + rr() * 0.2, d = i % 2 ? R * 0.34 : R * (0.7 + rr() * 0.45); pts.push([x + Math.cos(a) * d, y + Math.sin(a) * d]); }
    poly(ctx, pts); ctx.closePath(); ctx.fillStyle = EDT_INK; ctx.fill();
    poly(ctx, pts.map(p => [lerp(x, p[0], 0.7), lerp(y, p[1], 0.7)])); ctx.closePath(); ctx.fillStyle = `rgb(${e.red ? EDT_RGB_RED : EDT_RGB_GOLD})`; ctx.fill();
    ctx.fillStyle = EDT_PAPER; circle(ctx, x, y, R * 0.16); ctx.fill();
  },
};
// tala em voo de um ponto a outro (a multa sai da placa e acerta quem pagou; os Autos entram no bloco)
FXD.edtFlySlip = {
  life: 0.3,
  draw(ctx, e, age) {
    const k = Math.min(1, age / e.life), u = Ease.i2 ? Ease.i2(k) : k * k;
    const x = lerp(e.p0[0], e.p1[0], u), y = lerp(e.p0[1], e.p1[1], u) - Math.sin(k * Math.PI) * (e.arc || 60);
    const ang = Math.atan2(e.p1[1] - e.p0[1], e.p1[0] - e.p0[0]) + (e.spin || 0) * k;
    ctx.strokeStyle = `rgba(${EDT_RGB_RED},${0.5 * (1 - k)})`; ctx.lineWidth = 2;
    poly(ctx, [[lerp(e.p0[0], x, 0.6), lerp(e.p0[1], y, 0.6)], [x, y]]); ctx.stroke();
    edtSlipDraw(ctx, x - Math.cos(ang) * 22, y - Math.sin(ang) * 22, ang, 40, 6.4);
  },
};

// ---------- as placas da lei (uma por édito em vigor, por magistrada) ----------
FXD.edtBoards = {
  layer: 'back', life: 1e9,
  draw(ctx, e, age, env) {
    const M = env.M, F = M && M.fighters[e.slot];
    if (!F || F.char !== 'edict' || !F.edtLaws) return;
    e.pos = e.pos || {};
    const live = new Set();
    F.edtLaws.forEach((law, i) => {
      live.add(law.cat);
      let b = e.pos[law.cat];
      if (!b) {
        // nasce atrás dela, longe da outra placa
        let x = clamp(F.x - F.face * (90 + i * 30), -ARENA.half + 60, ARENA.half - 60);
        for (const k in e.pos) if (Math.abs(e.pos[k].x - x) < 80) x += (x > 0 ? -1 : 1) * 86;
        b = e.pos[law.cat] = { x, a0: age, at: law.at };
      }
      if (b.at !== law.at) { b.at = law.at; b.a0 = age; }
      const t = age - b.a0, drop = t < 0.22 ? Ease.i2(t / 0.22) : 1, jolt = t >= 0.22 ? Math.exp(-(t - 0.22) * 9) * Math.sin((t - 0.22) * 40) * 10 : 0;
      const y = lerp(-900, EDT_BOARD_Y, drop) + jolt, left = edtLeft(M, law), blink = left < 90 && Math.sin(age * 18) > 0 ? 0.55 : 1;
      b.y = y;
      ctx.save();
      ctx.globalAlpha *= blink;
      edtChain(ctx, b.x - EDT_BOARD_W * 0.32, -1100, y - EDT_BOARD_H / 2);
      edtChain(ctx, b.x + EDT_BOARD_W * 0.32, -1100, y - EDT_BOARD_H / 2);
      edtPlaque(ctx, b.x, y, EDT_BOARD_W, EDT_BOARD_H, '禁' + (EDT_GLYPH[law.cat] || ''), law.cat, { timer: clamp(left / EDT_TIME, 0, 1), rot: Math.sin(age * 1.3 + b.x) * 0.015 });
      // autoridade: rachaduras aparecem conforme ela leva dano
      const crack = 1 - clamp(law.auth / EDT_AUTH, 0, 1);
      if (crack > 0.15) {
        ctx.strokeStyle = EDT_LINE; ctx.lineWidth = 1.8;
        const rr = rng(7 + i);
        let px = b.x - EDT_BOARD_W / 2, py = y - 10;
        ctx.beginPath(); ctx.moveTo(px, py);
        for (let s = 0; s < 5 * crack; s++) { px += 10 + rr() * 6; py += (rr() - 0.5) * 18; ctx.lineTo(px, py); }
        ctx.stroke();
      }
      ctx.restore();
    });
    for (const k in e.pos) if (!live.has(k)) { e.gone = e.gone || {}; e.gone[k] = e.pos[k]; delete e.pos[k]; }
  },
};
function edtEnsureBoards(F, view) {
  if (view.edtBoards && Effects.list.includes(view.edtBoards)) return view.edtBoards;
  view.edtBoards = Effects.spawn('edtBoards', { slot: F.slot, layer: 'back' });
  return view.edtBoards;
}
// onde está (ou estava) a placa desta categoria
function edtBoardAt(G, slot, cat) {
  const v = G.views && G.views[slot], E = v && v.edtBoards, F = G.M.fighters[slot];
  const b = E && ((E.pos && E.pos[cat]) || (E.gone && E.gone[cat]));
  return b ? [b.x, b.y === undefined ? EDT_BOARD_Y : b.y] : [F.x - F.face * 90, EDT_BOARD_Y];
}
// a placa que sai de cena: rachada em duas que despencam, ou inteira subindo
FXD.edtBoardGone = {
  life: 0.9,
  draw(ctx, e, age) {
    const k = age / e.life, [x, y] = e.p;
    ctx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : 1;
    if (e.rise) {
      const yy = y - Ease.i2(k) * 700;
      edtChain(ctx, x - EDT_BOARD_W * 0.32, -1100, yy - EDT_BOARD_H / 2); edtChain(ctx, x + EDT_BOARD_W * 0.32, -1100, yy - EDT_BOARD_H / 2);
      edtPlaque(ctx, x, yy, EDT_BOARD_W, EDT_BOARD_H, '禁' + (EDT_GLYPH[e.cat] || ''), e.cat);
      return;
    }
    // racha: as metades caem girando para fora
    for (const sgn of [-1, 1]) {
      ctx.save();
      const t = age, dx = sgn * (20 + t * 160), dy = t * t * 1600;
      ctx.translate(x + dx, y + dy); ctx.rotate(sgn * t * 3);
      ctx.beginPath(); ctx.rect(sgn < 0 ? -EDT_BOARD_W / 2 - 4 : 0, -EDT_BOARD_H / 2 - 4, EDT_BOARD_W / 2 + 4, EDT_BOARD_H + 8); ctx.clip();
      edtPlaque(ctx, 0, 0, EDT_BOARD_W, EDT_BOARD_H, '禁' + (EDT_GLYPH[e.cat] || ''), e.cat, { wood: '#2a160e' });
      ctx.restore();
    }
  },
};

// ---------- impactos ----------
Object.assign(FXP.hitTypes, {
  // vara: lascas e pó, a estrela de ouro
  edtWood: (x, y, dir, big, dmg) => {
    Effects.spawn('edtStar', { p: [x, y], size: 34 + big * 10, spikes: 7 });
    edtSplinters(x, y, 6 + big * 4, 480 + big * 120, dir > 0 ? -30 : -150);
    bloodSpray(x, y, Math.max(1, Math.round(dmg / 18)), dir);
    if (big) Camera.shake(6, 0.18);
  },
  // tala: estalo fino e a tira de cinábrio que corta o ar
  edtSlipHit: (x, y, dir, big, dmg) => {
    Effects.spawn('edtStar', { p: [x, y], size: 26, spikes: 5, red: true, life: 0.14 });
    Effects.spawn('slash', { p: [x, y], r: 40, face: dir, a0: -12, a1: 12, color: EDT_RGB_RED, life: 0.12 });
    Particles.burst(PT.STREAK, x, y, 5, { dir: dir > 0 ? 0 : 180, spread: 26, speed: 640, size: 1.8, life: 0.18, drag: 1, alpha: 0.9, rgb: [194, 53, 43] });
    bloodSpray(x, y, Math.max(1, Math.round(dmg / 20)), dir);
  },
  // bloco: anel seco e a poeira em letras
  edtBlock: (x, y, dir, big, dmg) => {
    Effects.spawn('edtStar', { p: [x, y], size: 40 + big * 12, spikes: 9 });
    Effects.spawn('ring', { p: [x, y], r0: 8, r1: 70 + big * 30, w: 4, color: EDT_RGB_PAPER, life: 0.2, alpha: 0.85 });
    Effects.spawn('edtTag', { p: [x + dir * 20, y - 30], text: '', glyph: '肅', gsize: 34, gcolor: EDT_PAPER, life: 0.45 });
    bloodSpray(x, y, Math.max(1, Math.round(dmg / 16)), dir);
    Camera.shake(5 + big * 3, 0.16);
  },
  // o veredito: tinta e ouro, a tela inteira para
  edtVerdict: (x, y, dir, big, dmg) => {
    Effects.spawn('edtStar', { p: [x, y], size: 90, spikes: 12, life: 0.3 });
    Effects.spawn('ring', { p: [x, y], r0: 20, r1: 320, w: 9, color: EDT_RGB_GOLD, life: 0.4 });
    Effects.spawn('edtTag', { p: [x, y - 140], text: 'VEREDITO', glyph: '判', gsize: 70, size: 34, color: '#e9cd8c', life: 1.4 });
    edtSplinters(x, y, 18, 900, dir > 0 ? -20 : -160);
    bloodSpray(x, y, Math.max(2, Math.round(dmg / 12)), dir);
    if (edtK()) { Kairos.impactFrame(3, { ink: [14, 12, 16], paper: [233, 205, 140] }); Kairos.wave(x, y, { amp: 26, r: 700, life: 0.5 }); }
    Camera.shake(18, 0.5);
  },
});

// ---------- projéteis ----------
PROJ.edtSlip.draw = (ctx, P, x, y) => {
  const ang = P.stuck ? (P.face > 0 ? 0.25 : Math.PI - 0.25) + Math.PI / 2 * (P.y > -10 ? 1 : 0) * (P.face > 0 ? 1 : -1) : Math.atan2(P.vy, P.vx);
  if (!P.stuck) {
    ctx.strokeStyle = `rgba(${EDT_RGB_RED},0.45)`; ctx.lineWidth = 2.4;
    poly(ctx, [[x - Math.cos(ang) * 70, y - Math.sin(ang) * 70], [x - Math.cos(ang) * 20, y - Math.sin(ang) * 20]]); ctx.stroke();
  }
  const a = P.stuck && P.stuck < 20 ? P.stuck / 20 : 1;
  edtSlipDraw(ctx, x - Math.cos(ang) * 24, y - Math.sin(ang) * 24, ang, 46, 7, a);
};
PROJ.edtPlank.draw = (ctx, P, x, y) => {
  ctx.strokeStyle = `rgba(${EDT_RGB_PAPER},0.35)`; ctx.lineWidth = 2;
  for (let i = -2; i <= 2; i++) { poly(ctx, [[x + i * 22, y - 90], [x + i * 22, y - 40]]); ctx.stroke(); }
  edtPlaque(ctx, x, y - 10, 112, 40, '迴避', null, { wood: '#5a1810', gold: true });
};
PROJ.edtShock.draw = (ctx, P, x) => {
  const r = 60 + P.t * 8, k = P.t / P.life;
  ctx.globalAlpha = 1 - k;
  ctx.strokeStyle = EDT_LINE; ctx.lineWidth = 7; ctx.beginPath(); ctx.ellipse(x, 0, r, r * 0.15, 0, 0, TAU); ctx.stroke();
  ctx.strokeStyle = EDT_GOLD; ctx.lineWidth = 3.4; ctx.beginPath(); ctx.ellipse(x, 0, r, r * 0.15, 0, 0, TAU); ctx.stroke();
  ctx.globalAlpha = 1;
};

// ---------- golpes ----------
const edtPt = (view, k) => (view && view.S && view.S[k] ? view.S[k].slice() : [0, -100]);
// rastro da vara nas duas cores: a metade preta por fora, a vermelha por dentro
function edtStaffArc(F, view, a0, a1, r, life = 0.14) {
  const p = edtPt(view, 'sh');
  Effects.spawn('slash', { p, r: r + 14, face: F.face, a0, a1, color: EDT_RGB_INK, life, alpha: 0.8 });
  Effects.spawn('slash', { p, r, face: F.face, a0, a1, color: EDT_RGB_RED, life });
}
Object.assign(FXP.moves, {
  'frame.edict'(F, view) {
    if (!view) return;
    edtEnsureBoards(F, view);
    if (F.anim === 'intro') {
      if (F.af === 1) Sound.sfx('edtChant', 0.5);
      if (F.af === 96) { Sound.sfx('edtBlockHit', 1); Sound.sfx('edtGong', 0.6); Effects.spawn('ring', { p: edtPt(view, 'hB'), r0: 10, r1: 160, w: 5, color: EDT_RGB_GOLD, life: 0.35 }); Camera.shake(6, 0.2); }
    }
    if (F.anim === 'victory' && F.af === 34) { Sound.sfx('edtBlockHit', 0.9); Effects.spawn('ring', { p: edtPt(view, 'hB'), r0: 10, r1: 120, w: 4, color: EDT_RGB_GOLD, life: 0.3 }); }
  },
  'land.edict'(F, view, e) {
    const v = e && e.v ? e.v : 600;
    if (view && view.extra && view.extra.land) view.extra.land(v);
    if (v > 1000) edtDust(F.x, 4, 200);
  },
  'jump.edict'(F) { edtDust(F.x, 3, 160); },
  'dash.edict'(F) { edtDust(F.x - F.face * 20, 4, 220); },

  edtSlipFlick(F, view) { Effects.spawn('slash', { p: edtPt(view, 'hF'), r: 46, face: F.face, a0: -30, a1: 20, color: EDT_RGB_PAPER, life: 0.1 }); },
  edtStaffTrail(F, view) { edtStaffArc(F, view, 60, -40, 150); },
  edtFireArc(F, view) { edtStaffArc(F, view, -130, 40, 170, 0.18); },
  edtStepDust(F) { edtDust(F.x - F.face * 10, 3, 180); Decals.skid(F.x, 40, F.face); },
  edtThrustFx(F, view) {
    const p = edtPt(view, 'tip');
    Effects.spawn('ring', { p, r0: 6, r1: 50, w: 3, color: EDT_RGB_RED, life: 0.14 });
    Effects.spawn('speedlines', { dir: F.face, life: 0.16, n: 9, alpha: 0.35 });
  },
  edtRiseArc(F, view) { edtStaffArc(F, view, 80, -100, 160, 0.16); },
  edtSoleFx(F, view) { const p = edtPt(view, 'fF'); Effects.spawn('ring', { p, r0: 8, r1: 54, w: 3, color: EDT_RGB_PAPER, life: 0.14, alpha: 0.7 }); },
  edtHemSweep(F) { const x = F.x + F.face * 70; edtDust(x, 6, 280); Effects.spawn('slash', { p: [F.x, -14], r: 96, face: F.face, a0: 30, a1: -10, color: EDT_RGB_INK, life: 0.14, alpha: 0.6 }); },
  edtSlipDraw(F, view) { const p = edtPt(view, 'hB'); Effects.spawn('edtStar', { p, size: 14, spikes: 5, red: true, life: 0.1 }); },
  edtSlipThrowFx(F, view) { const p = edtPt(view, 'hB'); Effects.spawn('slash', { p, r: 60, face: F.face, a0: -40, a1: 30, color: EDT_RGB_RED, life: 0.12 }); },
  // proclamar: a vara sobe, crava de pé e o chão responde
  edtDecreeRaise(F, view) { const p = edtPt(view, 'tip'); Effects.spawn('edtStar', { p, size: 18, spikes: 5, life: 0.12 }); },
  edtDecreeSlam(F, view) {
    const x = view && view.S && view.S.butt ? view.S.butt[0] : F.x + F.face * 30;
    edtDust(x, 6, 260); Decals.crack(x, 30, 4, 2);
    Effects.spawn('ring', { p: [x, -4], r0: 8, r1: 120, w: 4, color: EDT_RGB_GOLD, life: 0.3 });
    Camera.shake(5, 0.16);
  },
  edtBlockClap(F, view) { const p = edtPt(view, 'hB'); Effects.spawn('ring', { p, r0: 10, r1: 90, w: 4, color: EDT_RGB_PAPER, life: 0.2 }); Effects.spawn('edtStar', { p, size: 30, spikes: 8 }); },
  edtBoardCall(F, view) { const p = edtPt(view, 'hB'); Effects.spawn('ring', { p, r0: 60, r1: 8, w: 3, color: EDT_RGB_GOLD, life: 0.18 }); },
  edtSentRaise(F, view) { const p = edtPt(view, 'hB'); Effects.spawn('ring', { p, r0: 70, r1: 6, w: 3, color: EDT_RGB_RED, life: 0.22 }); if (view && view.extra) view.extra.pulse = 1; },
  edtSentSlam(F, view) {
    const p = edtPt(view, 'hB');
    Effects.spawn('ring', { p, r0: 10, r1: 130, w: 5, color: EDT_RGB_GOLD, life: 0.24 });
    edtDust(F.x + F.face * 60, 5, 240);
  },
  edtHookFx(F, view) { const p = edtPt(view, 'tip'); Effects.spawn('ring', { p, r0: 50, r1: 6, w: 3, color: EDT_RGB_RED, life: 0.18 }); Effects.spawn('speedlines', { dir: -F.face, life: 0.16, n: 8, alpha: 0.3 }); },
  edtXCall(F, view) { const p = edtPt(view, 'hB'); Effects.spawn('ring', { p, r0: 10, r1: 200, w: 6, color: EDT_RGB_GOLD, life: 0.4 }); if (view && view.extra) view.extra.pulse = 1; },
  edtXPointFx(F, view) { const p = edtPt(view, 'hB'); Effects.spawn('edtStar', { p, size: 40, spikes: 8, red: true }); Effects.spawn('speedlines', { dir: F.face, life: 0.2, n: 12, alpha: 0.4 }); },
  edtWingFlick(F, view) { const p = edtPt(view, 'head'); Effects.spawn('slash', { p, r: 54, face: F.face, a0: 60, a1: -80, color: EDT_RGB_INK, life: 0.14, alpha: 0.7 }); },
  edtSleeveFx(F, view) { const p = edtPt(view, 'sh'); Effects.spawn('slash', { p, r: 110, face: F.face, a0: -160, a1: 10, color: EDT_RGB_INK, life: 0.18, alpha: 0.75 }); Effects.spawn('slash', { p, r: 96, face: F.face, a0: -150, a1: 0, color: EDT_RGB_PAPER, life: 0.14, alpha: 0.5 }); },
  edtHardLand(F) { edtDust(F.x, 8, 360); Decals.crack(F.x, 60, 6, 3); Effects.spawn('ring', { p: [F.x, -4], r0: 10, r1: 180, w: 5, color: EDT_RGB_GOLD, life: 0.3 }); Camera.shake(8, 0.22); },
});

// ---------- eventos da mecânica ----------
Object.assign(FXP.events, {
  // a lei entra: a placa cai do alto (a placa permanente faz a queda) e o nome da lei aparece sobre ela
  edtProclaim(e, G) {
    const F = G.M.fighters[e.slot], v = G.views && G.views[e.slot];
    if (v) edtEnsureBoards(F, v);
    Sound.sfx('edtProclaim', 1);
    Effects.spawn('edtTag', { p: [F.x, F.y - 250], text: e.renew ? `RENOVADO: ${e.cat}` : `PROIBIDO ${e.cat}`, glyph: '禁', gsize: 46, size: 26, color: '#e9cd8c', life: 1.1 });
    if (edtK()) Kairos.grade({ sat: 0.85, tint: [1.06, 1.0, 0.9], contrast: 1.08 }, 0.4, 0.6);
  },
  edtRevoke(e, G) {
    const p = edtBoardAt(G, e.slot, e.cat);
    Effects.spawn('edtBoardGone', { p, cat: e.cat, life: 0.9 });
    edtSplinters(p[0], p[1], 10, 360, 90);
    Sound.sfx('edtRevoke', 0.9);
    if (e.why !== 'substituida') Effects.spawn('edtTag', { p: [p[0], p[1] + 110], text: e.why === 'desacato' ? 'DESACATO: CAIU' : 'REVOGADO', color: '#ff7a5c', size: 22, life: 0.9 });
  },
  edtExpire(e, G) { const p = edtBoardAt(G, e.slot, e.cat); Effects.spawn('edtBoardGone', { p, cat: e.cat, rise: true, life: 0.8 }); Sound.sfx('edtExpire', 0.6); },
  // a multa: uma tala sai da placa e acerta quem desobedeceu
  edtFine(e, G) {
    const X = G.M.fighters[e.target], p0 = edtBoardAt(G, e.slot, e.cat), p1 = [X.x, X.y - 110];
    Effects.spawn('edtFlySlip', { p0: [p0[0], p0[1] + 60], p1, life: 0.22, arc: 30 });
    Effects.spawn('edtStar', { p: p1, size: 34, spikes: 7, red: true, life: 0.2 });
    Effects.spawn('edtTag', { p: [e.px, e.py], text: e.self ? `INFRAÇÃO PRÓPRIA −${e.paid}` : `MULTA −${e.paid}`, glyph: '罰', gsize: 40, size: 24, color: e.self ? '#ff7a5c' : '#e9cd8c', life: 1 });
    Sound.sfx('edtFine', 1);
  },
  edtNoAct(e, G) { const F = G.M.fighters[e.slot]; Effects.spawn('edtTag', { p: [F.x, F.y - 240], text: 'SEM FLAGRANTE', color: '#bdb6a6', size: 24, life: 0.9 }); Sound.sfx('edtNoAct', 0.7); },
  // um Auto: a tala crava atrás de quem pagou (o desenho permanente fica em draw-edict.js)
  edtAuto(e, G) {
    const X = G.M.fighters[e.target], F = G.M.fighters[e.slot], d = Math.sign(X.x - F.x) || 1, x = X.x + d * (34 + (e.n - 1) * 16);
    edtDust(x, 3, 140);
    Effects.spawn('edtTag', { p: [x, -90], text: `AUTO ${e.n}/${EDT_AUTOS_MAX}`, color: '#ff9d7a', size: 20, life: 0.8 });
    Sound.sfx('edtAuto', 0.8);
    if (e.n >= EDT_AUTOS_MAX) { Effects.spawn('edtTag', { p: [X.x, X.y - 280], text: 'PENA MÁXIMA', glyph: '極', gsize: 44, size: 26, color: '#ff7a5c', life: 1.2 }); Sound.sfx('edtMax', 0.9); }
  },
  // a Sentença: os Autos saem do chão e entram no bloco
  edtSentence(e, G) {
    const F = G.M.fighters[e.slot], X = G.M.fighters[e.target], d = Math.sign(X.x - F.x) || 1, v = G.views && G.views[e.slot];
    const hand = v && v.S && v.S.hB ? v.S.hB.slice() : [F.x, F.y - 120];
    for (let i = 0; i < e.n; i++) Effects.spawn('edtFlySlip', { p0: [X.x + d * (34 + i * 16), -30], p1: hand, life: 0.2 + i * 0.05, arc: 80, spin: 6 });
    Effects.spawn('edtTag', { p: [e.px, e.py - 120], text: e.max ? 'PENA MÁXIMA' : `SENTENÇA ×${e.n}`, glyph: '判', gsize: 52, size: 28, color: e.max ? '#ff7a5c' : '#e9cd8c', life: 1.2 });
    Sound.sfx(e.max ? 'edtMax' : 'edtSentence', 1);
  },
  edtSlipLand(e) { if (e.wall) edtPaperBits(e.px, e.py, 3, 160); else edtDust(e.px, 2, 120); Sound.sfx('edtSlipStick', 0.5); },
  edtPlankLand(e) { edtSplinters(e.px, -10, 14, 620); edtDust(e.px, 8, 320); Decals.crack(e.px, 50, 5, 2); Camera.shake(6, 0.18); Sound.sfx('edtRevoke', 0.7); },
});
