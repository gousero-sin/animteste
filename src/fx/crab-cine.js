// The Ocean Dawn — Chama-Maré: a cena do supremo "Casa Grande". O aceno chama a maré: atrás da luta sobe uma onda que
// traz uma casca (um búzio do tamanho do palco); ela cai sobre os dois com um baque e tudo fica escuro: só se veem os olhos
// dele nas hastes e os do rival, piscando. Três beliscões que o rival não vê vir, cada um num clarão laranja. A casca
// levanta, e de dentro dela sai a garra, agora do tamanho da casca: pega o rival, sacode duas vezes e arremessa. A casca
// encolhe e volta para as costas dele, cheia; ele acena. Tudo dirigido pelo quadro da cinemática (M.cine.f); roteiro e
// dano em CINE.crbHouse (moves/crab-special.js).
'use strict';

const CRB_XC_FINAL = 270, CRB_XC_INK = [29, 15, 8], CRB_XC_PAPER = [255, 236, 214];
const CRB_XC_PINCH = [84, 116, 148];
const crbXK = () => typeof Kairos !== 'undefined';
const crbXF = env => { const c = env.M && env.M.cine; return c && c.id === 'crbHouse' ? c.f : -1; };
const crbXPair = env => { const c = env.M.cine; return [env.M.fighters[c.a], env.M.fighters[1 - c.a]]; };
const crbXDuck = (level, secs) => { if (typeof Music !== 'undefined' && Music.duck) Music.duck(level, secs); };
const crbXViews = env => { const c = env.M.cine; return typeof G !== 'undefined' && G && G.views ? [G.views[c.a], G.views[1 - c.a]] : [null, null]; };

// a altura da onda que o aceno chama (sobe até o quadro 36 e baixa até o 70)
const crbXWaveH = f => 430 * (f < 36 ? Ease.o(clamp(f / 36, 0, 1)) : 1 - Ease.i2(clamp((f - 36) / 34, 0, 1)));
// o búzio na onda: só aparece quando a onda já passou da cabeça deles (quadro 14), rolando na face dela, e cresce
// enquanto a crista o traz para a frente; no quadro 32 a onda o solta
const CRB_X_CREST0 = 14, CRB_X_DROP = 32, CRB_X_HOP = 40, CRB_X_LAND = 56;
function crbXCrest(f, A, D) {
  if (f < CRB_X_CREST0 || f >= CRB_X_DROP) return null;
  const mid = (A.x + D.x) / 2, u = (f - CRB_X_CREST0) / (CRB_X_DROP - CRB_X_CREST0), h = crbXWaveH(f);
  return { x: mid - A.face * lerp(400, 190, Ease.o(u)), y: -h * 0.64, sc: lerp(1.2, 3.0, u), roll: f * 0.22, a: clamp(u * 4, 0, 1) };
}
// onde a casca grande fica (centro entre os dois) e a escala dela a cada quadro: salta da crista, cai sobre os dois,
// cobre, levanta, encolhe nas costas
function crbXHouse(f, A, D) {
  const mid = (A.x + D.x) / 2, big = 5.2;
  if (f < CRB_X_DROP) return null;
  if (f < CRB_X_HOP) {
    // a onda solta a casca lá no alto: ela ainda sobe um pouco, girando para ficar de boca para baixo
    const u = Ease.o((f - CRB_X_DROP) / (CRB_X_HOP - CRB_X_DROP)), y0 = -crbXWaveH(CRB_X_DROP) * 0.64;
    return { x: lerp(mid - A.face * 190, mid, u), y: lerp(y0, -260, u), sc: lerp(3.0, 4.4, u), tilt: lerp(0.9, -0.25, u), a: 1 };
  }
  if (f < CRB_X_LAND) { const u = Ease.i2((f - CRB_X_HOP) / (CRB_X_LAND - CRB_X_HOP)); return { x: mid, y: lerp(-260, 0, u), sc: lerp(4.4, big, u), tilt: lerp(-0.25, 0, u), a: 1 }; }
  if (f < 170) return { x: mid, y: 0, sc: big, tilt: Math.sin(f * 0.5) * (f % 32 < 6 ? 0.03 : 0.005), a: 1 };
  if (f < 192) { const u = Ease.o((f - 170) / 22); return { x: mid + A.face * 40 * u, y: lerp(0, -260, u), sc: big, tilt: -A.face * 0.5 * u, a: 1 }; }
  if (f < CRB_XC_FINAL + 8) return { x: A.x - A.face * 60, y: -300, sc: big * 0.9, tilt: -A.face * 0.55, a: 1 };
  if (f < 296) { const u = Ease.io((f - CRB_XC_FINAL - 8) / 18); return { x: lerp(A.x - A.face * 60, A.x - A.face * 30, u), y: lerp(-300, -120, u), sc: lerp(big * 0.9, 1, u), tilt: lerp(-A.face * 0.55, 0, u), a: 1 - u * 0.95 }; }
  return null;
}
function crbXDrawHouse(ctx, H, L, t, face) {
  const sc = H.sc, ca = Math.cos(H.tilt), sa = Math.sin(H.tilt);
  // a raiz é a borda de baixo da volta grande; centraliza a volta grande no meio dos dois
  const rx = H.x - 22 * sc * face, ry = H.y - 14 * sc;
  crbShellDraw(ctx, 1, rx, ry, sc, sa, -ca, ca * face, sa * face, L, 1, t, H.a);
}

// ---------- a onda que traz a casa (atrás da luta) ----------
FXD.crbXWaveFx = {
  layer: 'back', life: 6,
  draw(ctx, e, age, env) {
    const f = crbXF(env);
    if (f < 0 || f > 70) { if (f > 70 || f < 0) e.life = Math.min(e.life, age); return; }
    const [A, D] = crbXPair(env), mid = (A.x + D.x) / 2;
    const h = crbXWaveH(f), w = 1300, t = env.time;
    ctx.save();
    ctx.fillStyle = 'rgba(29,15,8,0.9)';
    ctx.beginPath(); ctx.moveTo(mid - w, 0);
    for (let i = 0; i <= 24; i++) { const u = i / 24, x = mid - w + u * w * 2, y = -h * Math.sin(u * Math.PI) * (0.85 + 0.15 * Math.sin(u * 9 + t * 3)); ctx.lineTo(x, y - 8); }
    ctx.lineTo(mid + w, 0); ctx.closePath(); ctx.fill();
    const g = ctx.createLinearGradient(0, -h, 0, 0);
    g.addColorStop(0, 'rgba(200,236,245,0.98)'); g.addColorStop(0.3, 'rgba(90,170,200,0.96)'); g.addColorStop(1, 'rgba(30,90,120,0.96)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(mid - w, 0);
    for (let i = 0; i <= 24; i++) { const u = i / 24, x = mid - w + u * w * 2, y = -h * Math.sin(u * Math.PI) * (0.85 + 0.15 * Math.sin(u * 9 + t * 3)); ctx.lineTo(x, y); }
    ctx.lineTo(mid + w, 0); ctx.closePath(); ctx.fill();
    // espuma na crista
    ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 10; ctx.lineCap = 'round';
    ctx.beginPath();
    for (let i = 6; i <= 18; i++) { const u = i / 24, x = mid - w + u * w * 2, y = -h * Math.sin(u * Math.PI) * (0.85 + 0.15 * Math.sin(u * 9 + t * 3)); if (i === 6) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
    ctx.stroke();
    // a casca grande rolando na face da onda, acima das cabeças, antes de a onda soltá-la
    const C = crbXCrest(f, A, D);
    if (C) {
      const sa = Math.sin(C.roll), ca = Math.cos(C.roll);
      crbShellDraw(ctx, 1, C.x - 24 * C.sc * ca, C.y, C.sc, sa, -ca, ca, sa, crbLook(), 1, t, C.a);
    }
    ctx.restore();
  },
};
// ---------- a casa, o escuro com os olhos, os clarões e a garra gigante (por cima da luta) ----------
FXD.crbXScene = {
  layer: 'front', life: 7,
  draw(ctx, e, age, env) {
    const f = crbXF(env);
    if (f < 0 || f > 300) { e.life = Math.min(e.life, age); return; }
    const [A, D] = crbXPair(env), [av, dv] = crbXViews(env), L = crbLook(), t = env.time, V = env.V;
    const H = crbXHouse(f, A, D);
    // o escuro: só os olhos (dele nas hastes, os do rival) e os clarões
    const dark = f < 56 ? 0 : f < 60 ? (f - 56) / 4 : f < 170 ? 1 : f < 182 ? 1 - (f - 170) / 12 : 0;
    if (H && dark < 1) crbXDrawHouse(ctx, H, L, t, A.face);
    if (dark > 0) {
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = `rgba(6,4,3,${0.97 * dark})`; ctx.fillRect(V.x, V.y, V.w, V.h);
      ctx.restore();
      crbXFlashes(ctx, f, A, D, L, t);
      crbXEyes(ctx, f, A, D, av, dv, dark);
    }
    if (f >= 186 && f <= CRB_XC_FINAL + 4) crbXClaw(ctx, f, A, D, H, L, t);
    if (H && f >= CRB_XC_FINAL + 8) crbXDrawHouse(ctx, H, L, t, A.face);
  },
};
function crbXFlashes(ctx, f, A, D, L, t) {
  for (const f0 of CRB_XC_PINCH) {
    const k = f - (f0 - 2);
    if (k < 0 || k > 10) continue;
    const a = 1 - k / 10, x = D.x, y = D.y - 110;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(x, y, 0, x, y, 300);
    g.addColorStop(0, `rgba(255,236,200,${0.9 * a})`); g.addColorStop(0.35, `rgba(255,150,60,${0.6 * a})`); g.addColorStop(1, 'rgba(255,120,40,0)');
    ctx.fillStyle = g; circle(ctx, x, y, 300); ctx.fill();
    ctx.restore();
    // a garra no clarão: uma silhueta que fecha
    ctx.save(); ctx.globalAlpha = a;
    crbClawDraw(ctx, [x - A.face * 150, y + 30 - (f0 % 3) * 20], [x - A.face * 10, y - 10], k < 3 ? 1 : 0, A.face, L, false, t);
    ctx.restore();
  }
}
function crbXEyes(ctx, f, A, D, av, dv, dark) {
  ctx.save(); ctx.globalAlpha = dark;
  // os dele: nas hastes (do aparelho), piscando devagar
  const ex = av && av.extra, blink = (f % 40) < 3;
  const pts = ex && ex.stalks[0].ready ? ex.stalks.map(s => s.pts[s.pts.length - 1]) : [[A.x - 10, A.y - 200], [A.x + 14, A.y - 206]];
  for (const p of pts) {
    ctx.fillStyle = 'rgba(255,240,200,0.18)'; circle(ctx, p[0], p[1], 22); ctx.fill();
    ctx.fillStyle = '#ffe9a8'; ctx.beginPath(); ctx.ellipse(p[0], p[1], 8, blink ? 1.5 : 8, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#1d0f08'; circle(ctx, p[0] + A.face * 2.5, p[1], blink ? 1 : 4); ctx.fill();
  }
  // os do rival: dois pontos brancos arregalados, olhando para todo lado
  const h = dv && dv.S ? dv.S.head : [D.x, D.y - 170], look = Math.sin(f * 0.37) * 3;
  for (const s of [-1, 1]) {
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.ellipse(h[0] + s * 7 - D.face * 4, h[1] - 2, 5, 6.5, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#1d0f08'; circle(ctx, h[0] + s * 7 - D.face * 4 + look, h[1] - 2, 2.2); ctx.fill();
  }
  ctx.restore();
}
// a garra do tamanho da casca: sai da boca da casca levantada e segura o rival
function crbXClaw(ctx, f, A, D, H, L, t) {
  if (!H) return;
  const k = Ease.o(clamp((f - 186) / 8, 0, 1)), fc = A.face;
  // sai da boca da casca levantada, desce e segura o rival pela cintura (ele fica entre os dedos)
  const root = [H.x + fc * 10, H.y + 30], base = [lerp(root[0], A.x + fc * 60, 0.6), lerp(root[1], D.y - 170, 0.6)];
  const aim = [D.x + fc * 70, D.y - 100], dx = aim[0] - base[0], dy = aim[1] - base[1], d = Math.hypot(dx, dy) || 1;
  const len = Math.min(d + 50, 230) * k;
  const open = f < 190 ? 1 : f >= CRB_XC_FINAL ? 1 : f >= 258 ? 0.3 : 0.14;
  ctx.save();
  crbSeg(ctx, root, base, 26, 22, L.shell.base, L.shell.hi, L.ink);
  crbSpines(ctx, root, base, 4, 12, -1, L.ink);
  crbJoint(ctx, base, 14, L);
  if (len > 8) crbClawDraw(ctx, base, [base[0] + dx / d * len, base[1] + dy / d * len], open, fc, L, false, t);
  ctx.restore();
}

// ---------- o golpe final ----------
function crbXHit(x, y, dir, dmg) {
  Effects.spawn('crbSnap', { p: [x - dir * 30, y], face: dir, r: 120, w: 22, life: 0.32 });
  Effects.spawn('ring', { p: [x, y], r0: 30, r1: 340, w: 10, color: '240,138,60', life: 0.45 });
  Effects.spawn('ring', { p: [x, y], r0: 20, r1: 230, w: 4, color: '120,190,215', life: 0.36 });
  bloodSpray(x, y, Math.max(2, Math.round(dmg / 30)), dir);
  Particles.burst(PT.DUST, x, y, 22, { spread: 360, speed: 700, size: 12, life: 0.7, alpha: 0.6, grow: 1.4, drag: 2.4, rgb: [236, 246, 250] });
  Particles.burst(PT.DEBRIS, x, y, 18, { spread: 360, speed: 800, size: 3.4, life: 0.8, drag: 1, grav: 1500, alpha: 1, rgb: [214, 190, 140] });
  if (crbXK()) Kairos.wave(x, y, { amp: 40, r: 760, life: 0.7 });
  Camera.shake(20, 0.6);
}
Object.assign(FXP.hitTypes, { crbXHit: (x, y, dir, big, dmg) => { crbXHit(x, y, dir, dmg); } });

// ---------- começo: os desenhos da cena entram ----------
Object.assign(FXP.events, {
  crbXStart(e) {
    Effects.spawn('crbXWaveFx', { life: 6 });
    Effects.spawn('crbXScene', { life: 7 });
    void e;
  },
});

Object.assign(Supreme.extra, {
  // a pinça segura o rival
  crbXCinch(e, G, A, D, av) {
    if (av && av.extra) av.extra.clawK = 1;
    Sound.sfx('crbPinch', 1); Camera.shake(4, 0.12);
  },
  // o aceno chama a maré: a onda sobe atrás
  crbXWave(e, G, A) {
    Sound.sfx('crbXWave', 1);
    crbXDuck(0.4, 0.6);
    if (crbXK()) Kairos.grade({ sat: 1.1, tint: [0.92, 1.02, 1.12], contrast: 1.08 }, 1.2, 0.6);
    Camera.shake(5, 0.8);
    void A;
  },
  // a casca cai
  crbXFall(e, G, A, D) {
    Sound.sfx('crbShellOn', 1, { pitch: 0.5 });
    Effects.spawn('speedlines', { dir: 1, life: 0.3, n: 16, alpha: 0.35 });
    void A; void D;
  },
  // o baque, e tudo fica escuro
  crbXDark(e, G, A, D) {
    const x = (A.x + D.x) / 2;
    Sound.sfx('crbXDark', 1); Sound.sfx('crbShellHit', 1, { pitch: 0.4 });
    Particles.burst(PT.DUST, x, -4, 24, { dir: -90, spread: 170, speed: 620, size: 18, flat: 0.3, rise: 6, life: 0.9, alpha: 0.45, grow: 1.6, drag: 2.6, rgb: [214, 190, 140] });
    Camera.shake(16, 0.5);
    crbXDuck(0.05, 0.3);
    if (crbXK()) { Kairos.wave(x, -60, { amp: 30, r: 600, life: 0.5 }); Kairos.impactFrame(2, { ink: CRB_XC_INK, paper: CRB_XC_PAPER }); }
  },
  // antes de cada beliscão: os olhos dele somem (ele se mexe no escuro)
  crbXEyes(e, G, A, D, av) {
    if (av && av.extra) av.extra.blink = 1;
    Sound.sfx('crbClick', 0.4, { pitch: 0.7 });
  },
  // a casca levanta: a luz volta
  crbXLift(e, G) {
    Sound.sfx('crbXWave', 0.6); crbXDuck(0.6, 0.5);
    if (crbXK()) Kairos.bloom(0.6, 0.5);
    void G;
  },
  // a garra gigante sai e pega
  crbXGrab(e, G, A, D) {
    Sound.sfx('crbXGrab', 1); Camera.shake(10, 0.3);
    if (crbXK()) Kairos.blur(D.x, D.y - 120, 0.5, 0.3);
  },
  // o preparo do arremesso
  crbXWind(e, G, A) { Sound.sfx('crbClick', 0.8); if (crbXK()) Kairos.blur(A.x, A.y - 100, 0.3, 0.2); },
  // o arremesso
  crbXThrow(e, G, A, D) {
    crbXDuck(1, 0.8);
    Sound.sfx('crbXThrow', 1);
    ScreenFX.doFlash(0.45);
    if (crbXK()) { Kairos.impactFrame(3, { ink: CRB_XC_INK, paper: CRB_XC_PAPER }); Kairos.grade({ sat: 1.2, tint: [1.08, 1, 0.9], contrast: 1.14 }, 0.8, 0.7); Kairos.blur(D.x, D.y - 100, 0.9, 0.5); }
    void A;
  },
  // a casca volta para as costas, cheia
  crbXReturn(e, G, A) {
    Sound.sfx('crbShellOn', 0.9);
    Effects.spawn('ring', { p: [A.x, A.y - 120], r0: 10, r1: 100, w: 5, color: '240,217,168', life: 0.3 });
  },
  // o aceno de quem chamou a maré
  crbXWaveEnd(e, G, A) {
    Effects.spawn('crbTag', { p: [A.x, A.y - 280], text: 'CASA CHEIA', color: '#ffe0a0', size: 26, life: 1 });
    Sound.sfx('crbClick', 0.7);
  },
});
