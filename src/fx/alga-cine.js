// The Ocean Dawn — supremo de Sargaça: FLORESTA SUBMERSA. A fita acerta e as hastes brotam do chão por toda a largura do
// palco, subindo até fechar o topo da tela; a luz vira verde filtrada, com raios descendo e partículas em suspensão (o
// palco "afunda"). Cinco fitas erguem o rival pelos pulsos, tornozelos e cintura; quatro apertos, cada um com as fitas
// ficando âmbar; a floresta inteira dobra para um lado como numa onda de fundo e volta chicoteando (quadro de impacto
// verde-garrafa e espuma). Depois, as hastes recolhem para o chão e a luz volta. Só apresentação: o roteiro de posições e
// danos está em moves/alga-special.js (CINE.algForest).
'use strict';

const algCineOn = M => M && M.cine && M.cine.id === 'algForest';
const algCineF = env => env.M.cine.f + (env.alpha || 0);
const ALG_X_STALKS = (() => { const rr = rng(57), out = []; for (let i = 0; i < 28; i++) out.push({ u: i / 27, h: 0.75 + rr() * 0.45, w: 18 + rr() * 16, ph: rr() * TAU, d: rr() }); return out; })();
// o quanto a floresta está de pé (0 no chão, 1 fechada) e o quanto ela dobra (−1 a 1, a onda de fundo)
function algXGrow(f) { return clamp((f - 2) / 56, 0, 1) * (1 - clamp((f - 262) / 30, 0, 1)); }
function algXBend(f) {
  if (f < 206) return Math.sin(f * 0.05) * 0.06;
  if (f < 240) return -Ease.io((f - 206) / 34) * 0.9;
  if (f < ALG_X_FINAL + 2) return lerp(-0.9, 0.7, Ease.i2((f - 240) / (ALG_X_FINAL + 2 - 240)));
  return 0.7 * (1 - clamp((f - ALG_X_FINAL - 2) / 20, 0, 1));
}
function algXCenter(M) { const c = M.cine, D = M.fighters[1 - c.a], A = M.fighters[c.a]; return [(A.x + D.x) / 2, 0]; }

// as hastes: atrás dos lutadores, por toda a largura, crescendo até o alto; a onda as dobra todas juntas
FXD.algXForest = {
  layer: 'back', life: 7,
  draw(ctx, e, age, env) {
    const M = env.M;
    if (!algCineOn(M)) { e.life = age; return; }
    const f = algCineF(env), grow = algXGrow(f), bend = algXBend(f) * (M.cine.algSide || 1), c = algXCenter(M);
    if (grow <= 0.01) return;
    // a água verde: um véu do chão ao topo, mais escuro em cima (a copa)
    const g = ctx.createLinearGradient(0, -1500, 0, 0);
    g.addColorStop(0, `rgba(12,40,24,${0.86 * grow})`); g.addColorStop(0.35, `rgba(30,70,40,${0.5 * grow})`); g.addColorStop(1, `rgba(60,110,70,${0.22 * grow})`);
    ctx.fillStyle = g; ctx.fillRect(c[0] - 2600, -1600, 5200, 1600);
    for (const st of ALG_X_STALKS) {
      const x = c[0] + (st.u - 0.5) * 2600, H = 1300 * st.h * Ease.o(grow), back = st.d < 0.5;
      const pts = [];
      for (let i = 0; i <= 12; i++) {
        const u = i / 12, sway = Math.sin(age * 1.6 + st.ph + u * 4.2) * 46 * u + Math.sin(st.ph * 3 + u * 9) * 10;
        pts.push([x + sway + bend * u * u * 460, -H * u + Math.abs(bend) * u * u * 120]);
      }
      algBlade(ctx, pts, { w: st.w * (back ? 0.75 : 1), base: 0.35, peak: 0.55, twist: 5, ph: st.ph, top: back ? '#28401f' : ALG_OLIVE, under: back ? '#132619' : ALG_BOTTLE, vein: back ? null : 'rgba(169,199,106,0.45)', ruffle: 0.3, lw: 1.4 });
      // os flutuadores das hastes
      if (!back) for (let i = 3; i < 12; i += 3) { const p = pts[i]; ctx.fillStyle = ALG_AMBER; ctx.strokeStyle = ALG_INK; ctx.lineWidth = 1; circle(ctx, p[0] + 6, p[1], 4); ctx.fill(); ctx.stroke(); }
    }
  },
};
// as cinco fitas que seguram o rival: saem DELA (as duas mãos, os dois pés-raiz e o nó da cabeça) e vão aos pulsos, aos
// tornozelos e à cintura dele; largas, com fio de espuma e garra âmbar na ponta, para lerem por cima da floresta. Nos
// apertos ficam âmbar
// (as fitas passam ATRÁS dos dois, por cima da floresta, para o corpo dela ler na frente; as garras nos membros dele vão
// na frente, em FXD.algXKnots)
function algXRibbonPairs(M) {
  if (!algCineOn(M) || typeof G === 'undefined' || !G.views) return null;
  const VD = G.views[1 - M.cine.a], VA = G.views[M.cine.a];
  if (!VD || !VD.S || !VD.S.kF || !VA || !VA.S) return null;
  const S = VD.S, Q = VA.S, waist = [lerp(S.hip[0], S.neck[0], 0.2), lerp(S.hip[1], S.neck[1], 0.2)];
  return { s: S.R.s, pairs: [[Q.hF, S.hF], [Q.hB, S.hB], [Q.fF, S.fF], [Q.fB, S.fB], [Q.head, waist]] };
}
const algXHot = (M, f) => { const sq = M.cine.algSq || 0; return sq ? clamp(1 - Math.abs(f - sq) / 12, 0, 1) : 0; };
FXD.algXRibbons = {
  layer: 'back', life: 7,
  draw(ctx, e, age, env) {
    const M = env.M;
    if (!algCineOn(M) || typeof G === 'undefined' || !G.views) { if (!algCineOn(M)) e.life = age; return; }
    const f = algCineF(env);
    if (f < 66 || f > ALG_X_FINAL) return;
    const R = algXRibbonPairs(M);
    if (!R) return;
    const { s, pairs } = R, show = clamp((f - 66) / 10, 0, 1), hot = algXHot(M, f);
    ctx.save();
    ctx.globalAlpha = show;
    pairs.forEach(([a, p], i) => {
      // a curva: cada uma num arco próprio (as das mãos por cima, as dos pés por baixo, a da cabeça bem alta), ondulando
      const lift = [-120, -40, 110, 40, -230][i];
      const m = [lerp(a[0], p[0], 0.5) + Math.sin(age * 3 + i) * 22, lerp(a[1], p[1], 0.5) + lift + Math.cos(age * 2.4 + i) * 14];
      const pts = [];
      for (let j = 0; j <= 14; j++) { const u = j / 14; pts.push([(1 - u) * (1 - u) * a[0] + 2 * u * (1 - u) * m[0] + u * u * p[0], (1 - u) * (1 - u) * a[1] + 2 * u * (1 - u) * m[1] + u * u * p[1]]); }
      const amber = hot > 0.3;
      algBlade(ctx, pts, { w: 11 * s, base: 0.8, peak: 0.45, twist: 3, ph: i + age * 2, top: amber ? ALG_AMBER : '#5c8a34', under: amber ? ALG_AMBER_DEEP : ALG_OLIVE, vein: amber ? ALG_AMBER_HI : ALG_VEIN, lw: 2.2, rim: `rgba(${ALG_FOAM_RGB},${0.55 + hot * 0.4})` });
    });
    ctx.restore();
  },
};
// as garras das cinco fitas nos pulsos, tornozelos e cintura dele, na frente do corpo; âmbar nos apertos
FXD.algXKnots = {
  layer: 'front', life: 7,
  draw(ctx, e, age, env) {
    const M = env.M;
    if (!algCineOn(M)) { e.life = age; return; }
    const f = algCineF(env);
    if (f < 66 || f > ALG_X_FINAL) return;
    const R = algXRibbonPairs(M);
    if (!R) return;
    const hot = algXHot(M, f) > 0.3;
    ctx.save(); ctx.globalAlpha = clamp((f - 66) / 10, 0, 1);
    R.pairs.forEach(([, p], i) => algRing(ctx, p, [0, 1], 11 * R.s, 0, hot || i === 4, R.s));
    ctx.restore();
  },
};
// a luz verde filtrada: raios descendo e partículas em suspensão, por cima de tudo, bem leve
FXD.algXLight = {
  layer: 'screen', life: 7,
  draw(ctx, e, age, env) {
    const M = env.M;
    if (!algCineOn(M)) { e.life = age; return; }
    const f = algCineF(env), k = clamp((f - 50) / 20, 0, 1) * (1 - clamp((f - 266) / 26, 0, 1));
    if (k < 0.01) return;
    const W = ctx.canvas.width, H = ctx.canvas.height;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = `rgba(40,110,60,${0.16 * k})`; ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 6; i++) {
      const x = W * (0.1 + i * 0.16) + Math.sin(age * 0.6 + i) * W * 0.03, w = W * 0.05;
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, `rgba(190,230,140,${0.18 * k})`); g.addColorStop(1, 'rgba(190,230,140,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + w, 0); ctx.lineTo(x + w * 2.4 - W * 0.06, H); ctx.lineTo(x + w * 0.6 - W * 0.06, H); ctx.closePath(); ctx.fill();
    }
    // partículas em suspensão (sorteio fixo, derivando devagar)
    for (let i = 0; i < 40; i++) {
      const px = ((i * 0.6180339 + age * 0.012 * (1 + (i % 3))) % 1) * W, py = ((i * 0.3819 + Math.sin(age * 0.4 + i) * 0.02 + age * 0.008) % 1) * H;
      ctx.fillStyle = `rgba(232,242,216,${0.35 * k})`; circle(ctx, px, py, 1.2 + (i % 3)); ctx.fill();
    }
  },
};

// o golpe final do supremo: a floresta chicoteia — folhas, espuma e o quadro verde
function algXHit(x, y, dir, dmg) {
  algHitCore(x, y, dir, dmg, 2.4, 2);
  Effects.spawn('ring', { p: [x, y], r0: 20, r1: 260, w: 9, color: ALG_FOAM_RGB, life: 0.32 });
  Effects.spawn('ring', { p: [x, y], r0: 10, r1: 170, w: 5, color: ALG_AMBER_RGB, life: 0.26 });
  algLeaves(x, y, 14, 820, dir > 0 ? 0 : 180);
  algDroplets(x, y, 24, 900, dir > 0 ? -20 : -160, 140);
  if (algK4()) { Kairos.wave(x, y, { amp: 40, r: 560, life: 0.45 }); Kairos.debris('algLeaf', x, y, 12, { speed: 900, size: 14, spread: 360, color: 0x3d5a2a, z: 80, vz: 300, life: 1.8, floats: true }); }
  Camera.shake(18, 0.45);
}
Object.assign(FXP.hitTypes, { algXHit: (x, y, dir, big, dmg) => algXHit(x, y, dir, dmg) });

Object.assign(FXP.moves, {
  // chama a floresta: as bolsas acendem e a fita estica
  algXCall(F, view) {
    const h = algHeadOf(F, view);
    Effects.spawn('ring', { p: h, r0: 170, r1: 10, w: 5, color: ALG_AMBER_RGB, life: 0.3 });
    if (view.extra) { view.extra.pulse = 1; view.extra.buds.kick(h[0], h[1], 420); }
    algBubblesUp(h[0], h[1], 6);
  },
});

Object.assign(FXP.events, {
  // a cena nasce aqui
  algXSetup(e, G) {
    if (G.M.cine) { G.M.cine.algSide = e.side || 1; G.M.cine.algSq = 0; }
    Effects.spawn('algXForest', { life: 7 });
    Effects.spawn('algXRibbons', { life: 7 });
    Effects.spawn('algXKnots', { life: 7 });
    Effects.spawn('algXLight', { life: 7 });
    if (e.n > 0) algTag(G.M.fighters[e.target].x, -320, `ENROSCO ×${e.n}`, ALG_AMBER, 24);
  },
});

Object.assign(Supreme.extra, {
  // as hastes brotam por todo o palco
  algXRise(e, G, A, D) {
    if (typeof Music !== 'undefined') Music.duck(0.3, 0.8);
    Sound.sfx('algXRise', 1);
    for (let i = 0; i < 9; i++) algMudPuff(D.x + (i - 4) * 220, 4, 260);
    Camera.shake(6, 0.6);
  },
  // sobem: a luz começa a esverdear
  algXGrow() { if (algK4()) Kairos.grade({ sat: 0.85, tint: [0.78, 1.12, 0.84], contrast: 1.06 }, 3.6, 0.85); },
  // fecham o topo da tela: tudo abafado; um sopro de desfoque do alto (curto: na regência os dois têm de estar nítidos)
  algXClose(e, G, A, D) { Sound.sfx('algXClose', 1); if (algK4()) { Kairos.blur((A.x + D.x) / 2, -900, 0.12, 0.9); Kairos.bloom(0.35, 2.5); } },
  // as cinco fitas o pegam
  algXBind(e, G, A, D) {
    Sound.sfx('algWrap', 1, { pitch: 0.8 });
    Effects.spawn('ring', { p: [D.x, D.y - 100], r0: 160, r1: 30, w: 5, color: ALG_GLOW_RGB, life: 0.3 });
    algBubblesUp(D.x, D.y - 40, 6);
  },
  // um aperto: as fitas ficam âmbar
  algXSqueeze(e, G, A, D) {
    if (G.M.cine) G.M.cine.algSq = G.M.cine.f + 4;
    Sound.sfx('algXSqueeze', 1);
    Effects.spawn('ring', { p: [D.x, D.y - 100], r0: 110, r1: 20, w: 5, color: ALG_AMBER_RGB, life: 0.22 });
    if (algK4()) Kairos.chroma(0.2, 0.15);
    Camera.shake(5, 0.15);
  },
  // a onda de fundo: a floresta inteira dobra para um lado
  algXWave(e, G, A, D) {
    Sound.sfx('algXWave', 1);
    if (algK4()) { Kairos.gust(D.x, -(G.M.cine ? G.M.cine.algSide : 1) * 900, 1400); Kairos.shot({ dur: 0.8, zoom: [[0, 0], [0.5, -0.08], [0.8, 0]], dutch: [[0, 0], [0.5, -3], [0.8, 0]] }); }
    algDroplets(D.x, D.y - 120, 16, 600);
  },
  // e volta chicoteando
  algXSnap(e, G, A, D) {
    Effects.spawn('speedlines', { dir: Math.sign(D.x - A.x) || 1, life: 0.3, n: 16, alpha: 0.4 });
    if (algK4()) { Kairos.ramp(0.35, 0.3); Kairos.blur(D.x, D.y - 120, 0.6, 0.35); }
  },
  algXImpact(e, G, A, D) {
    Sound.sfx('boom', 0.9);
    ScreenFX.doFlash(0.4, '232,242,216');
    if (algK4()) { Kairos.impactFrame(3, { ink: [10, 30, 18], paper: [232, 242, 216] }); Kairos.shot('final', { dir: A.face }); Kairos.bloom(0.8, 0.5); }
    Effects.spawn('algGroundRing', { x: D.x, r1: 520, w: 12, life: 0.7 });
  },
  // as hastes recolhem para o chão e a luz volta
  algXOpen(e, G, A, D) {
    Sound.sfx('algMat', 0.8);
    for (let i = 0; i < 6; i++) algLeaves(D.x + (i - 2.5) * 260, -700, 3, 220, 90);
  },
  algXSettle(e, G, A) {
    if (typeof Music !== 'undefined') Music.duck(1, 1.2);
    if (algK4()) Kairos.grade({ sat: 1, tint: [1, 1, 1], contrast: 1 }, 1, 0.8);
    algBubblesUp(A.x, -120, 5);
  },
});
