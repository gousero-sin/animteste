// Ceifador de Sangue (motor 4.5): impactos, o crescente que voa e os eventos de Sangue no Gume.
// Linguagem: o SANGUE É TINTA — miolo escuro (#8e0717), borda viva (#e8283e), contorno (#1c0105); nada de brilho chapado
// nem de ferida no rival. O AÇO é frio e largo: o leque do corte é um crescente opaco com fio branco; a madeira e a
// terra são surdas (poeira de terra, cal, palha). As gotas deste arquivo são próprias (não as do motor): caem e somem a
// 12 do piso. Nada fica no palco por mais de 30 quadros. Combos fluidos em fx/reaper-combo.js; supremo em
// fx/reaper-cine.js.
'use strict';

const cefK4 = () => typeof Kairos !== 'undefined';
const CEF_FX_INK = '#1c0105', CEF_FX_SANGUE = '#8e0717', CEF_FX_VIVO = '#e8283e', CEF_FX_VIVO_RGB = '232,40,62', CEF_FX_SANGUE_RGB = '142,7,23';
const CEF_FX_PALHA = [201, 164, 90], CEF_FX_TERRA = [92, 70, 54], CEF_FX_CAL = [236, 232, 220];
const CEF_FX_PISO = -12;                  // as gotas somem a 12 do piso

Object.assign(PROJ_SFX, { cefCrescente: 'cefCrescente' });
Object.assign(MVFX_SFX, {
  cefFioFx: ['cefSilvo', 0.35], cefArcoFx: ['cefSilvo', 0.6], cefErgueFx: ['cefPano', 0.5], cefContoFx: ['cefConto', 0.25], cefPisaFx: ['cefPisa', 0.6],
  cefTerraFx: ['cefTerra', 0.3], cefPoeiraFx: ['cefPisa', 0.3], cefRestolhoFx: ['cefPalha', 0.5], cefRodaFx: ['cefSilvo', 0.8], cefVeiaFx: ['cefPano', 0.4],
  cefZeniteFx: ['cefSilvo', 0.9], cefCovaFx: ['cefTerra', 0.6], cefXChama: ['cefVeia', 0.8],
});
Object.assign(ELEMENT_SFX, { cefColhe: 'cefColhe', cefGotas: 'cefDerrama', cefCal: 'cefCal', cefXHit: 'cefXCorte' });

// ---------- peças ----------
// gotas próprias: caem, achatam e somem antes do piso (FXD.cefGotas guarda as suas)
FXD.cefGotas = {
  life: 0.5,
  draw(ctx, e, age) {
    if (!e.d) {
      const rr = rng(e.seed || 7), n = e.n || 8, d = e.dir || 1;
      e.d = [];
      for (let i = 0; i < n; i++) {
        const a = ((e.ang !== undefined ? e.ang : -60) + (rr() - 0.5) * (e.spread || 90)) * DEG, v = (e.v || 420) * (0.5 + rr() * 0.7);
        e.d.push({ x: e.p[0], y: e.p[1], vx: Math.cos(a) * v * d, vy: Math.sin(a) * v, r: (e.r || 3) * (0.6 + rr() * 0.7) });
      }
      e.t0 = age;
    }
    const dt = Math.max(0, age - (e.tl || 0)); e.tl = age;
    for (const g of e.d) {
      g.vy += 1900 * dt; g.x += g.vx * dt; g.y += g.vy * dt;
      if (g.y >= CEF_FX_PISO) continue;
      const k = 1 - age / e.life, st = clamp(Math.hypot(g.vx, g.vy) / 900, 0, 1), ang = Math.atan2(g.vy, g.vx);
      ctx.globalAlpha = Math.min(1, k * 2.4);
      ctx.fillStyle = CEF_FX_INK; ctx.beginPath(); ctx.ellipse(g.x, g.y, g.r * (1 + st) + 1, g.r + 1, ang, 0, TAU); ctx.fill();
      ctx.fillStyle = e.cor || CEF_FX_SANGUE; ctx.beginPath(); ctx.ellipse(g.x, g.y, g.r * (1 + st), g.r, ang, 0, TAU); ctx.fill();
    }
    ctx.globalAlpha = 1;
  },
};
const cefGotasEm = (x, y, n, o = {}) => Effects.spawn('cefGotas', Object.assign({ p: [x, y], n, seed: (Math.abs(x * 13 + y * 7) | 0) + n }, o));
// o leque do corte: o caminho da lâmina entre dois quadros vira um crescente opaco (aço frio, fio branco)
FXD.cefRastro = {
  life: 0.14, layer: 'back',
  draw(ctx, e, age) {
    const k = age / e.life, a = (1 - k) * (e.alpha || 1);
    ctx.globalAlpha = a;
    poly(ctx, [e.a0, e.a1, e.b1, e.b0]); ctx.closePath();
    ctx.fillStyle = e.sangue ? `rgba(${CEF_FX_SANGUE_RGB},0.75)` : 'rgba(214,218,228,0.55)'; ctx.fill();
    ctx.strokeStyle = e.sangue ? CEF_FX_VIVO : 'rgba(255,255,255,0.95)'; ctx.lineWidth = 2; ctx.lineCap = 'round'; poly(ctx, [e.a0, e.b0]); ctx.stroke();
    ctx.globalAlpha = 1;
  },
};
// o arco grande dos cortes pesados: meia-lua larga com contorno de tinta
FXD.cefArco = {
  life: 0.2, layer: 'front',
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), R = e.r || 150, f = e.face || 1, u = Ease.o(Math.min(1, k * 2.6));
    const a0 = (e.a0 !== undefined ? e.a0 : -120) * DEG, a1 = (e.a1 !== undefined ? e.a1 : 40) * DEG, end = lerp(a0, a1, u), start = lerp(a0, a1, Math.max(0, u - 0.6 - k * 0.3));
    const W = (e.w || 26) * (1 - k * 0.4), inner = [], outer = [];
    for (let i = 0; i <= 14; i++) {
      const v = i / 14, a = lerp(start, end, v), w = W * Math.sin(Math.PI * Math.min(1, v * 1.1));
      inner.push([x + Math.cos(a) * (R - w / 2) * f, y + Math.sin(a) * (R - w / 2)]); outer.push([x + Math.cos(a) * (R + w / 2) * f, y + Math.sin(a) * (R + w / 2)]);
    }
    ctx.globalAlpha = 1 - k * k;
    poly(ctx, inner.concat(outer.slice().reverse())); ctx.closePath();
    ctx.fillStyle = e.sangue ? `rgba(${CEF_FX_SANGUE_RGB},0.85)` : 'rgba(201,204,212,0.72)'; ctx.fill(); ctx.strokeStyle = 'rgba(20,21,27,0.7)'; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.strokeStyle = e.sangue ? CEF_FX_VIVO : 'rgba(255,255,255,0.95)'; ctx.lineWidth = 2.2; ctx.lineCap = 'round'; poly(ctx, outer.slice(4)); ctx.stroke();
    ctx.globalAlpha = 1;
  },
};
// texto no mundo (+40, DERRAMOU −12, COLHEU +38, EXANGUE)
FXD.cefTag = {
  life: 0.75,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env);
    ctx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : Math.min(1, k * 8);
    ctx.font = `700 ${e.size || 22}px "Bebas Neue", Impact, sans-serif`;
    ctx.textAlign = 'center'; ctx.lineJoin = 'round';
    ctx.lineWidth = 5; ctx.strokeStyle = CEF_FX_INK; ctx.strokeText(e.text, x, y - k * 26);
    ctx.fillStyle = e.color || CEF_FX_VIVO; ctx.fillText(e.text, x, y - k * 26);
    ctx.globalAlpha = 1;
  },
};
// os fios que sobem pelo cabo até o braço (colher)
FXD.cefSobe = {
  life: 0.42, layer: 'front',
  draw(ctx, e, age, env) {
    const k = age / e.life, a = e.de(), b = e.ate();
    if (!a || !b) return;
    ctx.lineCap = 'round';
    for (let i = 0; i < 4; i++) {
      const u0 = clamp(k * 1.6 - i * 0.12, 0, 1), u1 = clamp(u0 - 0.25, 0, 1), w = Math.sin(i * 1.7 + age * 20) * 6;
      const p0 = [lerp(a[0], b[0], u1) + w, lerp(a[1], b[1], u1)], p1 = [lerp(a[0], b[0], u0) - w, lerp(a[1], b[1], u0)];
      ctx.strokeStyle = CEF_FX_INK; ctx.lineWidth = 5; poly(ctx, [p0, p1]); ctx.stroke();
      ctx.strokeStyle = i % 2 ? CEF_FX_SANGUE : CEF_FX_VIVO; ctx.lineWidth = 2.6; poly(ctx, [p0, p1]); ctx.stroke();
    }
  },
};
// coalho: o sangue escurece no gume (pó grosso que cai)
const cefPo = (x, y, n = 4, rgb = CEF_FX_TERRA, dir = -90) => Particles.burst(PT.DUST, x, y, n, { dir, spread: 120, speed: 200, size: 12, flat: 0.3, life: 0.45, alpha: 0.34, grow: 1.5, drag: 3.4, rgb });
const cefTerraSobe = (x, n = 5, speed = 360) => Particles.burst(PT.DEBRIS, x, -4, n, { dir: -90, spread: 100, speed, size: 4, life: 0.5, drag: 0.6, grav: 1500, spin: 12, rgb: CEF_FX_TERRA });
const cefPalhaSobe = (x, y, n = 6, speed = 340) => Particles.burst(PT.DEBRIS, x, y, n, { dir: -90, spread: 140, speed, size: 3, life: 0.5, drag: 1, grav: 900, spin: 18, rgb: CEF_FX_PALHA });
const cefTag = (x, y, text, color, size = 24) => Effects.spawn('cefTag', { p: [x, y], text, color, size });
const cefExFx = view => (view && view.extra && view.extra.cef ? view.extra : null);
// a ponta da lâmina desenhada (ou um ponto à frente dele, sem vista)
function cefPontaFx(F, view) {
  const ex = cefExFx(view);
  if (ex && ex.geo) return ex.geo.sangue ? ex.geo.sangue.ponta.slice() : ex.geo.ponta.slice();
  return view && view.S && view.S.tip ? view.S.tip.slice() : [F.x + F.face * 150, F.y - 120];
}

// ---------- impactos ----------
function cefImpacto(x, y, dir, dmg, s, big = 0, sangue = 1) {
  Effects.spawn('impact', { p: [x, y], size: 34 * s, color: '232,226,230', spikeColor: '255,255,255', spikes: 7 });
  if (sangue) cefGotasEm(x, y, Math.round(4 + dmg / 10), { dir, ang: -30, spread: 80, v: 480, r: 3 });
  // fim de combo fluido: dois quadros em tinta e papel de palha
  if (big >= 2) {
    if (cefK4()) { Kairos.impactFrame(2, { ink: [28, 1, 6], paper: [242, 214, 150] }); Kairos.shot('slam', { dir }); Kairos.wave(x, y, { amp: 16, r: 280, life: 0.28 }); }
    Camera.shake(11, 0.3);
  }
}
Object.assign(FXP.hitTypes, {
  // o corte: um risco largo de aço que atravessa e as gotas do rival
  cefCorte: (x, y, dir, big, dmg) => {
    cefImpacto(x, y, dir, dmg, 0.85 + big * 0.25, big);
    Effects.spawn('cefArco', { p: [x - dir * 60, y], r: 70, face: dir, a0: -70, a1: 50, w: 12, life: 0.14 });
  },
  cefCorteGrande: (x, y, dir, big, dmg) => {
    cefImpacto(x, y, dir, dmg, 1.2 + big * 0.25, big);
    Effects.spawn('cefArco', { p: [x - dir * 90, y + 10], r: 120, face: dir, a0: -100, a1: 50, w: 22, life: 0.2 });
    if (big) Camera.shake(5 + big * 3, 0.22);
  },
  // o conto e o dorso: madeira e ferro que batem
  cefConto: (x, y, dir, big, dmg) => {
    cefImpacto(x, y, dir, dmg, 0.9 + big * 0.3, big, 0);
    Effects.spawn('ring', { p: [x, y], r0: 8, r1: 64 + big * 24, w: 4, color: '230,220,210', life: 0.18 });
    Particles.burst(PT.DEBRIS, x, y, 3 + big * 2, { dir: dir > 0 ? -40 : -140, spread: 100, speed: 360, size: 3.2, life: 0.5, drag: 0.8, grav: 1400, spin: 16, rgb: [70, 40, 30] });
  },
  // as botas: poeira de terra seca
  cefSola: (x, y, dir, big, dmg) => {
    cefImpacto(x, y, dir, dmg, 0.9 + big * 0.3, big, 0);
    cefPo(x, y, 4 + big * 2, CEF_FX_TERRA, dir > 0 ? 0 : 180);
  },
  // o leque de gotas da veia aberta
  cefGotas: (x, y, dir, big, dmg) => { cefGotasEm(x, y, 12, { dir, ang: -20, spread: 70, v: 560, r: 3.6 }); Effects.spawn('impact', { p: [x, y], size: 26, color: CEF_FX_VIVO_RGB, spikes: 9 }); void big; void dmg; },
  // colher: o corte que traz e o sangue que sobe pelo cabo (o evento cefColheu faz o resto)
  cefColhe: (x, y, dir, big, dmg) => { cefImpacto(x, y, dir, dmg, 1.1, big); Effects.spawn('cefArco', { p: [x + dir * 50, y], r: 110, face: -dir, a0: -60, a1: 70, w: 18, sangue: 1 }); },
  cefPoda: (x, y, dir, big, dmg) => { cefImpacto(x, y, dir, dmg, 1, big); Effects.spawn('cefArco', { p: [x, y - 70], r: 80, face: -dir, a0: 40, a1: 160, w: 14 }); },
  cefTerra: (x, y, dir, big, dmg) => { cefImpacto(x, y, dir, dmg, 1.1, big); cefTerraSobe(x, 8, 520); cefPo(x, -4, 6); Camera.shake(6, 0.2); },
  cefCal: (x, y, dir, big, dmg) => { cefImpacto(x, y, dir, dmg, 1, big, 0); cefPo(x, y, 10, CEF_FX_CAL); },
  cefPa: (x, y, dir, big, dmg) => { cefImpacto(x, y, dir, dmg, 1.1 + big * 0.2, big, 0); Effects.spawn('ring', { p: [x, y], r0: 10, r1: 90, w: 6, color: '201,204,212', life: 0.2, squash: 0.4 }); },
  cefRisco: (x, y, dir) => { Particles.burst(PT.SPARK, x, -4, 5, { dir: -90, spread: 120, speed: 300, size: 2, life: 0.25, drag: 4, grav: 900, rgb: [255, 230, 210] }); cefPo(x, -4, 2, CEF_FX_TERRA, dir > 0 ? 0 : 180); },
  cefPalha: (x, y, dir, big, dmg) => { cefImpacto(x, y, dir, dmg, 1.1, big, 0); cefPalhaSobe(x, y, 14, 520); },
  cefCrescenteHit: (x, y, dir, big, dmg) => { cefImpacto(x, y, dir, dmg, 1.1, big); cefGotasEm(x, y, 10, { dir, ang: -40, spread: 110, v: 520, r: 3.4 }); },
  cefXHit: (x, y, dir, big, dmg) => { cefImpacto(x, y, dir, dmg, 1.6, 2); cefPalhaSobe(x, y, 30, 760); if (cefK4()) Kairos.grade({ sat: 1.15, tint: [1.08, 0.96, 0.8], contrast: 1.12 }, 0.5, 0.7); },
});

// ---------- o Crescente que voa (o sangue que se soltou da lâmina) ----------
PROJ.cefCrescente.draw = (ctx, P, x, y) => {
  const d = Math.sign(P.vx) || P.face || 1, ang = Math.atan2(P.vy, Math.abs(P.vx)) * d, k = clamp(P.t / 6, 0, 1), R = 46 * (0.7 + 0.3 * k);
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(d, 1);
  const out = [], inn = [];
  for (let i = 0; i <= 12; i++) {
    const a = lerp(-1.35, 1.35, i / 12);
    out.push([Math.cos(a) * R, Math.sin(a) * R * 1.05]);
    inn.push([Math.cos(a) * R * 0.62 - 10, Math.sin(a) * R * 0.86]);
  }
  poly(ctx, out.concat(inn.reverse())); ctx.closePath();
  ctx.fillStyle = CEF_FX_SANGUE; ctx.fill(); ctx.strokeStyle = CEF_FX_INK; ctx.lineWidth = 3.2; ctx.stroke();
  ctx.strokeStyle = CEF_FX_VIVO; ctx.lineWidth = 2; ctx.lineCap = 'round'; poly(ctx, out.slice(1, 12)); ctx.stroke();
  // o rabo que pinga para trás
  ctx.strokeStyle = `rgba(${CEF_FX_SANGUE_RGB},0.6)`; ctx.lineWidth = 6; poly(ctx, [[-R * 0.4, 0], [-R * 1.4, Math.sin(P.t * 0.6) * 5]]); ctx.stroke();
  ctx.restore();
  if (P.t % 4 === 0) cefGotasEm(x - d * 30, y, 2, { dir: -d, ang: 20, spread: 40, v: 120, r: 2.4 });
};

// ---------- movimento base e golpes ----------
Object.assign(FXP.moves, {
  // a cada quadro: o leque do corte (o caminho da lâmina), o pano andando e o coalho
  'frame.reaper'(F, view) {
    if (!view || !view.S) return;
    const ex = cefExFx(view), t = view.t || 0;
    if (ex && ex.geo && (F.st === 'attack' || F.st === 'cine')) {
      const G = ex.geo, a = [G.ponta[0], G.ponta[1]], b = [G.fio[3][0], G.fio[3][1]];
      if (ex.rA) {
        const d = Math.hypot(a[0] - ex.rA[0], a[1] - ex.rA[1]);
        if (d > 14 && d < 260) Effects.spawn('cefRastro', { a0: ex.rA, a1: ex.rB, b0: a, b1: b, sangue: G.sangue ? 1 : 0, alpha: clamp(d / 60, 0.3, 1) });
      }
      ex.rA = a; ex.rB = b;
    } else if (ex) ex.rA = null;
    // andando: só o pano (não há passo)
    if (F.st === 'walk' && t % 26 === 0) Sound.sfx('cefPano', 0.25);
    if (F.st === 'run' && t % 14 === 0) Sound.sfx('cefPano', 0.4, { pitch: 1.3 });
    // o coalho: o gume escurece e solta pó grosso
    if (F.cefSecoT > 300 && F.cefGume > 0 && t % 40 === 0 && ex && ex.geo) { cefPo(ex.geo.ponta[0], ex.geo.ponta[1], 2, [60, 8, 14], 90); if (t % 120 === 0) Sound.sfx('cefCoalha', 0.4); }
    // gestos soltos com som (a pedra no gume, o estalo do pescoço, a espiga que vira pó)
    const fid = view.m45Idle && view.m45Idle.fid, ft = view.m45Idle ? view.m45Idle.fidT : 0;
    if (fid && fid.f && view.m45Live) {
      if (fid.f.anim === 'fid.cefAmolar' && (ft === 18 || ft === 30 || ft === 42)) { const p = ex && ex.geo ? ex.geo.fio[4] : view.S.hB; Particles.burst(PT.SPARK, p[0], p[1], 5, { dir: -60, spread: 90, speed: 320, size: 2, life: 0.3, drag: 3, grav: 800, rgb: [255, 240, 220] }); Sound.sfx('cefAmolar', 0.5); }
      if (fid.f.anim === 'fid.cefPescoco' && ft === 29) Sound.sfx('cefEstala', 0.6);
      if (fid.f.anim === 'fid.cefEspiga' && ft === 30) { cefPalhaSobe(view.S.hB[0], view.S.hB[1], 8, 160); cefPo(view.S.hB[0], view.S.hB[1], 3, CEF_FX_PALHA); Sound.sfx('cefPalha', 0.4); }
    }
    // entrada: a seara seca em volta do espantalho; vira pó quando ele se desprende
    if (F.anim === 'intro') {
      if (F.af === 1) Effects.spawn('cefSearaSeca', { x: F.x, life: 1.6 });
      if (F.af === 88) { for (let i = -3; i <= 3; i++) cefPalhaSobe(F.x + i * 40, -20, 4, 300); cefPo(F.x, -6, 10, CEF_FX_PALHA); Sound.sfx('cefPalha', 0.8); }
      if (F.af === 100) Sound.sfx('cefCrava', 0.6);
    }
    // vitória: a gota sobe do gume para a palma aberta
    if (F.anim === 'victory' && F.af === 20) Sound.sfx('cefCorte', 0.6, { pitch: 0.8 });
    if (F.anim === 'victory' && F.af === 90 && ex && ex.geo) Effects.spawn('cefSobe', { de: () => (ex.geo ? ex.geo.fio[5] : null), ate: () => view.S.hB, life: 0.5 });
  },
  // pouso: ele pisa um instante; a pedra de amolar bate na coxa
  'land.reaper'(F, view, e) {
    const v = e && e.v ? e.v : 600, ex = cefExFx(view);
    if (ex && ex.land) ex.land(v);
    if (v > 700) Sound.sfx('cefPedra', 0.5);
    cefPo(F.x, -3, 3);
  },
  'jump.reaper'(F, view, e) { Sound.sfx('cefPano', 0.5, { pitch: e && e.n === 2 ? 1.4 : 1 }); if (e && e.n === 2) Effects.spawn('cefArco', { follow: () => view.S.hF, r: 90, face: F.face, a0: -90, a1: 250, w: 16, life: 0.24 }); },
  'dash.reaper'(F) { Sound.sfx('cefPano', 0.5, { pitch: 1.2 }); cefPo(F.x - F.face * 30, -4, 4, CEF_FX_TERRA, F.face > 0 ? 180 : 0); },

  // o fio que corta: um risco curto de aço no caminho da lâmina
  cefFioFx(F, view) { const p = cefPontaFx(F, view); Effects.spawn('cefArco', { p: [p[0] - F.face * 70, p[1] + 10], r: 80, face: F.face, a0: -80, a1: 40, w: 10, life: 0.12, sangue: F.cefGume >= 1 ? 1 : 0 }); },
  cefArcoFx(F, view) { Effects.spawn('cefArco', { follow: () => view.S.sh, r: 170, face: F.face, a0: -140, a1: 50, w: 26, sangue: F.cefGume >= 20 ? 1 : 0 }); if (cefK4()) Kairos.gust(F.x, F.face * 240, 220); },
  cefErgueFx(F, view) { const p = cefPontaFx(F, view); Effects.spawn('ring', { p, r0: 30, r1: 6, w: 3, color: '255,255,255', life: 0.14 }); },
  cefContoFx(F, view) { const b = view.S.butt || view.S.hF; cefPo(b[0], Math.min(-3, b[1]), 3, CEF_FX_TERRA); },
  cefPisaFx(F) { cefPo(F.x, -3, 4, CEF_FX_TERRA, F.face > 0 ? 180 : 0); },
  cefTerraFx(F) { cefTerraSobe(F.x + F.face * 110, 4, 300); },
  cefPoeiraFx(F) { cefPo(F.x + F.face * 40, -3, 3); },
  cefRestolhoFx(F) { cefPalhaSobe(F.x + F.face * 130, -6, 8, 380); cefPo(F.x + F.face * 120, -4, 4, CEF_FX_PALHA, F.face > 0 ? 0 : 180); },
  cefRodaFx(F, view) { Effects.spawn('cefArco', { follow: () => view.S.hF, r: 110, face: F.face, a0: -90, a1: 270, w: 20, life: 0.4, sangue: F.cefGume >= 20 ? 1 : 0 }); },
  cefVeiaFx(F, view) { Effects.spawn('charge', { follow: () => view.S.hB, life: 0.2, r: 70, n: 10, color: CEF_FX_VIVO_RGB }); },
  cefZeniteFx(F, view) { Effects.spawn('cefArco', { follow: () => view.S.hF, r: 120, face: F.face, a0: -200, a1: 40, w: 22, life: 0.3, sangue: F.cefGume >= 20 ? 1 : 0 }); cefPo(F.x, -3, 5); },
  cefCovaFx(F) { const x = F.x + F.face * 140; cefTerraSobe(x, 10, 560); cefPo(x, -4, 8); Camera.shake(6, 0.2); },
  cefXChama(F, view) { Effects.spawn('charge', { follow: () => cefPontaFx(F, view), life: 0.3, r: 170, n: 22, color: CEF_FX_VIVO_RGB }); if (cefK4()) Kairos.grade({ sat: 1.1, tint: [1.08, 0.97, 0.82], contrast: 1.08 }, 0.4, 0.5); },
});

// ---------- eventos da mecânica ----------
Object.assign(FXP.events, {
  // abrir a veia: a palma corre o gume, o sangue sobe na lâmina e o número da vida paga
  cefPaga(e, G) {
    const F = G.M.fighters[e.slot], v = G.views[e.slot], p = cefPontaFx(F, v);
    cefTag(F.x, F.y - 250, '−' + e.n, '#ffb0b8', 24);
    cefGotasEm(v.S.hB[0], v.S.hB[1], 6, { dir: F.face, ang: 60, spread: 60, v: 200, r: 2.6 });
    Effects.spawn('ring', { p, r0: 10, r1: 80, w: 5, color: CEF_FX_VIVO_RGB, life: 0.24 });
    if (cefK4()) { Kairos.grade('blood', 0.3, 0.5); Kairos.light(p[0], p[1], [255, 46, 72], 240, 0.35, 0.6); }
    Sound.sfx('cefVeia', 0.9);
  },
  // Punho Cerrado: o gesto sai sem sangue (EXANGUE ou gume cheio)
  cefPunho(e, G) {
    const F = G.M.fighters[e.slot];
    cefTag(F.x, F.y - 250, e.exangue ? 'EXANGUE' : 'GUME CHEIO', '#b89aa0', 22);
    Sound.sfx(e.exangue ? 'cefExangue' : 'cefPunho', 0.7);
  },
  // beber: o sangue do corte corre para a lâmina
  cefBebe(e, G) {
    const F = G.M.fighters[e.slot], v = G.views[e.slot];
    Effects.spawn('cefSobe', { de: () => [e.px, e.py], ate: () => cefPontaFx(F, v), life: 0.3 });
    if (e.fim) cefTag(e.px, e.py - 60, '+' + Math.round(e.n), '#ff8a96', 22);
    Sound.sfx('cefBebe', 0.35 + (e.fim ? 0.3 : 0));
  },
  // derramar: as gotas saem no rumo do golpe levado (o hooks.react do perfil já sacode a lâmina)
  cefDerrama(e, G) {
    const F = G.M.fighters[e.slot], v = G.views[e.slot], p = e.tombo ? [F.x, F.y - 30] : cefPontaFx(F, v);
    cefGotasEm(p[0], p[1], Math.min(16, 4 + Math.round(e.n / 2)), { dir: e.dir || -F.face, ang: -35, spread: 80, v: 520, r: 3.4 });
    if (e.n >= 3) cefTag(F.x, F.y - 240, '−' + e.n, CEF_FX_VIVO, 22);
    Sound.sfx('cefDerrama', clamp(0.3 + e.n / 40, 0.3, 1));
  },
  // corte na guarda: o sangue espirra no escudo dele
  cefEspirra(e) { cefGotasEm(e.px, e.py, 5, { dir: 1, ang: -90, spread: 160, v: 300, r: 2.6 }); Sound.sfx('cefDerrama', 0.3); },
  // colher: os fios sobem pelo cabo até o braço e a vida volta
  cefColheu(e, G) {
    const F = G.M.fighters[e.slot], v = G.views[e.slot], ex = cefExFx(v);
    Effects.spawn('cefSobe', { de: () => cefPontaFx(F, v), ate: () => v.S.sh, life: 0.42 });
    cefTag(F.x, F.y - 260, '+' + e.n, '#ffd0a0', 28);
    if (ex) ex.colhe = 1;
    if (cefK4()) Kairos.light(F.x, F.y - 120, [255, 120, 110], 260, 0.4, 0.6);
    Sound.sfx('cefColhe', 0.6);
  },
  // o crescente se soltou
  cefSolta(e, G) {
    const F = G.M.fighters[e.slot], v = G.views[e.slot], p = cefPontaFx(F, v);
    cefGotasEm(p[0], p[1], 8, { dir: F.face, ang: -20, spread: 90, v: 420, r: 3 });
    Sound.sfx('cefCrescente', 0.9);
  },
  cefTroca() { Sound.sfx('cefSilvo', 0.6, { pitch: 0.8 }); },
});

// a seara seca da entrada: hastes de palha em volta do espantalho, balançando; viram pó no quadro 88
FXD.cefSearaSeca = {
  life: 1.6, layer: 'back',
  draw(ctx, e, age) {
    const k = age / e.life, some = age > 88 / 60 ? clamp((age - 88 / 60) / 0.2, 0, 1) : 0;
    if (some >= 1) return;
    ctx.globalAlpha = Math.min(1, age * 3) * (1 - some);
    ctx.lineCap = 'round';
    const rr = rng(311);
    for (let i = 0; i < 26; i++) {
      const x = e.x + (rr() - 0.5) * 420, h = 70 + rr() * 70, sw = Math.sin(age * 2 + i) * 4;
      ctx.strokeStyle = '#5a4520'; ctx.lineWidth = 4; poly(ctx, [[x, 0], [x + sw, -h]]); ctx.stroke();
      ctx.strokeStyle = '#c9a45a'; ctx.lineWidth = 2; poly(ctx, [[x, 0], [x + sw, -h]]); ctx.stroke();
      ctx.fillStyle = '#c9a45a'; ctx.strokeStyle = '#5a4520'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.ellipse(x + sw, -h - 7, 3, 9, sw * 0.04, 0, TAU); ctx.fill(); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    void k;
  },
};

// ---------- LEGADO EM USO por fx/present.js:215 e fx/supreme.js:256 (o roubo de vida da Destiny, inclusive no supremo
// dela): gotas de sangue que voam de um ponto até outro. Corpo do kit antigo (HEAD:src/fx/reaper.js, linhas 110–137),
// sem mudar nada além do nome da cor de tinta ----------
const CEF_LEGADO_INK = '28,1,6';
FXD.lifeSteal = {
  layer: 'front', life: 0.7,
  draw(ctx, e, age) {
    const to = e.to();
    const n = e.n || 6;
    const rr = rng(e.seed || 7);
    ctx.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      const delay = rr() * 0.22, dur = 0.32 + rr() * 0.12;
      const u = (age - delay) / dur;
      if (u < 0 || u > 1) continue;
      const w = Ease.i2(u);
      const cx = (e.from[0] + to[0]) / 2 + (rr() - 0.5) * 120, cy = Math.min(e.from[1], to[1]) - 60 - rr() * 80;
      const v = 1 - w;
      const x = v * v * e.from[0] + 2 * v * w * cx + w * w * to[0];
      const y = v * v * e.from[1] + 2 * v * w * cy + w * w * to[1];
      const s = 3.5 + rr() * 3;
      ctx.fillStyle = `rgb(${CEF_LEGADO_INK})`; circle(ctx, x, y, s + 1.4); ctx.fill();
      ctx.fillStyle = 'rgb(210,16,40)'; circle(ctx, x, y, s); ctx.fill();
      ctx.fillStyle = 'rgba(255,170,180,0.8)'; circle(ctx, x - 1, y - 1, s * 0.4); ctx.fill();
    }
    if (age > 0.3 && !e.glowed) {
      e.glowed = true;
      Particles.burst(PT.GLOW, to[0], to[1], 4, { spread: 360, speed: 60, size: 22, life: 0.35, drag: 4, alpha: 0.7, rgb: [255, 60, 90] });
    }
  },
};
