// Vista 2D dos elementos fixos novos (simulação em src/engine/fixos-novos.js). Duas partes:
//  - avisos e efeitos que valem com ou sem o 3D: anel do para-raios no aviso, o raio, o pavio do canhão, a areia na
//    canela de quem afunda, as bolhas da comporta no aviso;
//  - o corpo de cada elemento só quando o Relevo 3D não está desenhando (sem WebGL, 3D desligado nas opções): aí um
//    traço simples no estilo do resto (src/fx/fixos.js) mostra onde está cada coisa.
// Os eventos da simulação viram partículas, tremor e som (src/audio/sfx-fixos-novos.js). Nada daqui volta para a luta.
'use strict';

const FXN_INK = '#141418';
const FXN_BOLT_TOP = -1400;       // de onde o raio desce (y da tela: negativo é para cima)
const FXN_BOLT_LIFE = 0.32;       // segundos de raio visível
const FXN_LOOK2D = {
  'portal-fenda': [170, 90, 255], 'portal-anel': [255, 150, 70],
  'gravidade-pilar': [150, 232, 255], 'gravidade-rocha': [255, 186, 120],
};

const FxnView = {
  bolt: [],         // { x, t, seed }
  M: null,
  reset() { this.bolt.length = 0; },
};

function fxnRelevo3D() { return typeof Relevo !== 'undefined' && typeof Relevo.active === 'function' && Relevo.active(); }

function fxnStroke(ctx, lw = 3) { ctx.strokeStyle = FXN_INK; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke(); }

function fxnRand(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }

// ---------- avisos (sempre) ----------
function fxnDrawWarn(ctx, f, time) {
  if (f.type === 'raio') {
    const wait = f.next - f.t;
    if (wait > f.warn) return;
    const k = 1 - wait / f.warn, blink = 0.55 + 0.45 * Math.sin(time * (14 + k * 26));
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = rgbStr([160, 205, 255], 0.55 * blink);
    ctx.lineWidth = 3 + k * 3;
    ctx.setLineDash([18, 12]);
    ctx.beginPath(); ctx.ellipse(f.cx, -2, f.r, 16, 0, 0, TAU); ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  } else if (f.type === 'comporta' && f.st === 1) {
    const blink = 0.5 + 0.5 * Math.sin(time * 26);
    ctx.fillStyle = rgbStr([190, 230, 255], 0.25 + 0.3 * blink);
    ctx.fillRect(f.x0, -8, f.x1 - f.x0, 8);
  } else if (f.type === 'canhao' && f.st === 1) {
    const x = f.cx - f.dir * 52;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = rgbStr([255, 200, 90], 0.6 + 0.4 * Math.sin(time * 40));
    ctx.beginPath(); ctx.arc(x, -84, 7 + Math.random() * 4, 0, TAU); ctx.fill();
    ctx.restore();
  }
}

// areia na canela de quem afunda (o corpo afunda na simulação; a areia esconde os pés)
function fxnDrawSand(ctx, f, M) {
  if (f.type !== 'areia') return;
  for (const F of M.fighters) {
    const s = f.sink[F.slot];
    if (!(s > 0.02)) continue;
    const h = 8 + s * 34, w = 38 + s * 14;
    ctx.fillStyle = '#b48a52';
    ctx.beginPath(); ctx.ellipse(F.x, -h * 0.35, w, h * 0.6, 0, Math.PI, TAU); ctx.ellipse(F.x, 0, w, 8, 0, 0, Math.PI); ctx.fill();
    ctx.strokeStyle = 'rgba(20,20,24,0.55)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(F.x, -h * 0.35, w, h * 0.6, 0, Math.PI, TAU); ctx.stroke();
  }
}

function fxnDrawBolts(ctx, time) {
  for (let i = FxnView.bolt.length - 1; i >= 0; i--) {
    const b = FxnView.bolt[i], age = time - b.t;
    if (age > FXN_BOLT_LIFE || age < 0) { FxnView.bolt.splice(i, 1); continue; }
    const rnd = fxnRand(b.seed + Math.floor(age * 30));
    const a = 1 - age / FXN_BOLT_LIFE;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const [w, c] of [[16, [120, 160, 255, 0.35]], [6, [225, 236, 255, 0.95]]]) {
      ctx.strokeStyle = rgbStr(c, c[3] * a); ctx.lineWidth = w; ctx.lineJoin = 'miter';
      ctx.beginPath(); ctx.moveTo(b.x + (rnd() - 0.5) * 160, FXN_BOLT_TOP);
      const n = 12;
      for (let k = 1; k <= n; k++) ctx.lineTo(k === n ? b.x : b.x + (rnd() - 0.5) * 110 * (1 - k / n), FXN_BOLT_TOP + (-12 - FXN_BOLT_TOP) * k / n);
      ctx.stroke();
    }
    ctx.restore();
  }
}

// ---------- corpos (só sem o 3D) ----------
function fxnDrawBody(ctx, f, time) {
  ctx.save();
  if (f.type === 'raio') {
    ctx.beginPath(); ctx.rect(f.cx - 5, -430, 10, 430); ctx.fillStyle = '#3c3e46'; ctx.fill(); fxnStroke(ctx, 2.5);
    ctx.beginPath(); ctx.arc(f.cx, -395, 16, 0, TAU); ctx.fillStyle = '#4a86c8'; ctx.fill(); fxnStroke(ctx, 2.5);
    ctx.beginPath(); ctx.moveTo(f.cx, -500); ctx.lineTo(f.cx - 5, -430); ctx.lineTo(f.cx + 5, -430); ctx.closePath(); ctx.fillStyle = '#b8703e'; ctx.fill(); fxnStroke(ctx, 2);
  } else if (f.type === 'vento') {
    const lift = f.st === 1 ? f.k : 0, d = f.st === 1 ? f.cur : -1, ang = d > 0 ? -1.2 * (1 - lift) : Math.PI + 1.2 * (1 - lift);
    ctx.beginPath(); ctx.moveTo(f.at, 0); ctx.lineTo(f.at, -300); fxnStroke(ctx, 5);
    ctx.translate(f.at, -300); ctx.rotate(ang);
    ctx.beginPath(); ctx.moveTo(0, -13); ctx.lineTo(150, -6); ctx.lineTo(150, 6); ctx.lineTo(0, 13); ctx.closePath();
    ctx.fillStyle = '#c23a2a'; ctx.fill(); fxnStroke(ctx, 2.5);
  } else if (f.type === 'canhao') {
    const x = f.cx;
    ctx.beginPath(); ctx.rect(x - 60, -76, 120, 60); ctx.fillStyle = '#6a4428'; ctx.fill(); fxnStroke(ctx);
    ctx.beginPath(); ctx.rect(f.dir > 0 ? x - 40 : x - 80, -86, 120, 28); ctx.fillStyle = '#9a6a34'; ctx.fill(); fxnStroke(ctx);
    for (const dx of [-40, 40]) { ctx.beginPath(); ctx.arc(x + dx, -18, 18, 0, TAU); ctx.fillStyle = '#5a3820'; ctx.fill(); fxnStroke(ctx); }
    if (f.st === 2) { ctx.beginPath(); ctx.arc(f.bx, -70, 18, 0, TAU); ctx.fillStyle = '#2a2a30'; ctx.fill(); fxnStroke(ctx); }
  } else if (f.type === 'portal') {
    const c = FXN_LOOK2D[f.look] || FXN_LOOK2D['portal-fenda'];
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = rgbStr(c, 0.35 + 0.1 * Math.sin(time * 3));
    ctx.beginPath(); ctx.ellipse(f.cx, -120, 50, 115, 0, 0, TAU); ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
    ctx.beginPath(); ctx.ellipse(f.cx, -120, 50, 115, 0, 0, TAU); fxnStroke(ctx, 4);
  } else if (f.type === 'espelho') {
    if (f.st !== 1) {
      ctx.beginPath(); ctx.rect(f.cx - 40, -f.h + 20, 80, f.h - 30); ctx.fillStyle = f.look === 'cristal' ? '#b8a0ff' : '#c8d6e6'; ctx.fill(); fxnStroke(ctx, 4);
      ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 1.5;
      for (let i = 0; i < f.cracks; i++) { ctx.beginPath(); ctx.moveTo(f.cx - 20 + i * 18, -f.h + 60); ctx.lineTo(f.cx + 10 - i * 8, -90 + i * 20); ctx.stroke(); }
    }
  } else if (f.type === 'areia') {
    ctx.fillStyle = 'rgba(200,162,104,0.85)';
    ctx.beginPath(); ctx.ellipse(f.cx, -2, (f.x1 - f.x0) / 2, 12, 0, 0, TAU); ctx.fill();
  } else if (f.type === 'gelo') {
    ctx.fillStyle = 'rgba(200,232,246,0.8)'; ctx.fillRect(f.x0, -6, f.x1 - f.x0, 6);
    ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(f.x0 + 20, -4); ctx.lineTo(f.x0 + 90, -4); ctx.stroke();
  } else if (f.type === 'gravidade') {
    const c = FXN_LOOK2D[f.look] || FXN_LOOK2D['gravidade-pilar'];
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 14; i++) {
      const x = f.x0 + ((i * 97.3) % (f.x1 - f.x0)), y = -((time * 30 + i * 61) % 420);
      ctx.fillStyle = rgbStr(c, 0.6); ctx.beginPath(); ctx.arc(x, y, 3, 0, TAU); ctx.fill();
    }
  } else if (f.type === 'esteira') {
    ctx.beginPath(); ctx.rect(f.x0, -10, f.x1 - f.x0, 12); ctx.fillStyle = '#2c2826'; ctx.fill(); fxnStroke(ctx, 2.5);
    ctx.strokeStyle = '#5a5048'; ctx.lineWidth = 3;
    const off = ((time * 120 * f.dir) % 24 + 24) % 24;
    for (let x = f.x0 + off; x < f.x1; x += 24) { ctx.beginPath(); ctx.moveTo(x, -9); ctx.lineTo(x, 0); ctx.stroke(); }
    ctx.beginPath(); ctx.rect(f.mx - 30, -130, 60, 130); ctx.fillStyle = '#3e4046'; ctx.fill(); fxnStroke(ctx);
  } else if (f.type === 'alavanca') {
    ctx.beginPath(); ctx.rect(f.cx - 24, -40, 48, 40); ctx.fillStyle = '#43444c'; ctx.fill(); fxnStroke(ctx);
    ctx.translate(f.cx, -40); ctx.rotate(f.on ? 0.6 : -0.6);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -100); fxnStroke(ctx, 7);
    ctx.beginPath(); ctx.arc(0, -108, 9, 0, TAU); ctx.fillStyle = '#a8302a'; ctx.fill(); fxnStroke(ctx, 2.5);
  } else if (f.type === 'comporta') {
    ctx.beginPath(); ctx.rect(f.x0, -6, f.x1 - f.x0, 6); ctx.fillStyle = '#383a40'; ctx.fill(); fxnStroke(ctx, 2);
  }
  ctx.restore();
}

// jato da comporta: coluna d'água (com ou sem 3D o 2D desenha o jato fino por cima, que é o golpe)
function fxnDrawJet(ctx, f, time) {
  if (f.type !== 'comporta' || f.st !== 2) return;
  const k = 1 - f.t / 36, h = 300 * (0.7 + 0.3 * k) + Math.sin(time * 40) * 14, w = (f.x1 - f.x0) * 0.5;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createLinearGradient(0, 0, 0, -h);
  g.addColorStop(0, 'rgba(200,236,255,0.75)'); g.addColorStop(1, 'rgba(200,236,255,0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.moveTo(f.cx - w * 0.6, 0); ctx.lineTo(f.cx - w * 0.4, -h); ctx.lineTo(f.cx + w * 0.4, -h); ctx.lineTo(f.cx + w * 0.6, 0); ctx.fill();
  ctx.restore();
}

// embrulha o desenho dos elementos fixos antigos: mesma assinatura, chamado pelo render.js nas duas camadas
{
  const fxnBaseDraw = typeof drawFixtures === 'function' ? drawFixtures : null;
  drawFixtures = function (ctx, G, env, layer) {
    if (fxnBaseDraw) fxnBaseDraw(ctx, G, env, layer);
    const S = G && G.M && G.M.fixS;
    if (!S) return;
    const time = G.time;
    if (FxnView.M !== G.M) { FxnView.reset(); FxnView.M = G.M; }
    const in3D = fxnRelevo3D();
    for (const f of S.list) {
      if (!FXN_TYPES.has(f.type)) continue;
      if (layer === 'back') {
        if (!in3D) fxnDrawBody(ctx, f, time);
        ctx.save(); fxnDrawWarn(ctx, f, time); ctx.restore();
      } else {
        ctx.save(); fxnDrawSand(ctx, f, G.M); fxnDrawJet(ctx, f, time); ctx.restore();
      }
    }
    if (layer === 'front' && !in3D) fxnDrawBolts(ctx, time);
  };
}

// ---------- eventos da simulação → partículas, tremor e som ----------
function fxnGustStreaks(x, dir) {
  for (let i = 0; i < 3; i++) {
    Particles.burst(PT.DUST, x - dir * 500 + (i - 1) * 300, -40 - i * 70, 6, { dir: dir > 0 ? 0 : 180, spread: 8, speed: 900, size: 10, life: 0.7, alpha: 0.22, grow: 2.2, drag: 0.6, rgb: [210, 214, 222] });
  }
}

Object.assign(FXP.events, {
  fixBoltWarn(e) { Sound.sfx('fixZap', 0.35); },
  fixBolt(e) {
    FxnView.bolt.push({ x: e.x, t: typeof G !== 'undefined' && G ? G.time : 0, seed: (e.x * 7 + 13) | 0 });
    Particles.burst(PT.GLOW, e.x, -30, 1, { speed: 0, size: 260, life: 0.3, alpha: 0.9, grow: 1.4, rgb: [190, 214, 255] });
    Particles.burst(PT.SPARK, e.x, -10, 26, { dir: -90, spread: 170, speed: 640, size: 3, life: 0.45, grav: 900, rgb: [210, 230, 255] });
    Particles.burst(PT.DUST, e.x, -10, 10, { dir: -90, spread: 170, speed: 280, size: 22, life: 0.7, alpha: 0.3, grow: 1.6, drag: 2, rgb: [150, 140, 130] });
    Camera.shake(12, 0.4);
    Sound.sfx('fixThunder', 1);
  },
  fixShock(e) {
    Particles.burst(PT.SPARK, e.x, e.y - 100, 14, { dir: -90, spread: 360, speed: 380, size: 2.6, life: 0.35, grav: 200, rgb: [190, 220, 255] });
    Sound.sfx('fixZap', e.metal ? 0.8 : 0.55);
  },
  fixGustWarn(e) { Sound.sfx('fixWind', 0.35); },
  fixGust(e) { fxnGustStreaks(typeof Camera !== 'undefined' && Camera.x !== undefined ? Camera.x : 0, e.dir || 1); Sound.sfx('fixWind', 0.75); },
  fixGustEnd() {},
  fixCannonLit(e) { Sound.sfx('fixFuse', 0.6); },
  fixCannonFire(e) {
    const d = e.dir || 1;
    Particles.burst(PT.GLOW, e.x, e.y, 1, { speed: 0, size: 150, life: 0.22, alpha: 0.9, grow: 1.3, rgb: [255, 200, 130] });
    Particles.burst(PT.SMOKE, e.x, e.y, 14, { dir: d > 0 ? 0 : 180, spread: 40, speed: 420, size: 34, life: 1.1, alpha: 0.5, grow: 1.9, drag: 2.4, rgb: [190, 184, 176] });
    Particles.burst(PT.EMBER, e.x, e.y, 14, { dir: d > 0 ? 0 : 180, spread: 30, speed: 700, size: 3, life: 0.35, grav: 300, rgb: [255, 170, 70] });
    Camera.shake(10, 0.35);
    Sound.sfx('fixCannon', 1);
  },
  fixCannonHit(e) {
    Particles.burst(PT.DEBRIS, e.x, e.y, 10, { dir: -90, spread: 160, speed: 420, size: 6, life: 0.7, grav: 1400, spin: 12, rgb: [70, 70, 76] });
    Sound.sfx('fixMetalCrash', e.block ? 0.5 : 0.8);
  },
  fixCannonSplash(e) {
    Particles.burst(PT.SHARD, e.x, -10, 22, { dir: -90, spread: 50, speed: 720, size: 4, life: 0.8, grav: 1500, rgb: [200, 230, 250] });
    Sound.sfx('fixGush', 0.5);
  },
  fixCannonReady() {},
  fixPortal(e) {
    const c = FXN_LOOK2D[e.look] || FXN_LOOK2D['portal-fenda'];
    for (const x of [e.x, e.tx]) Particles.burst(PT.GLOW, x, (e.y || 0) - 100, 1, { speed: 0, size: 180, life: 0.3, alpha: 0.7, grow: 1.4, rgb: c });
    Particles.burst(PT.SPARK, e.tx, (e.y || 0) - 100, 14, { dir: (e.dir || 1) > 0 ? 0 : 180, spread: 70, speed: 380, size: 3, life: 0.4, rgb: c });
    Sound.sfx('fixWhoosh', 0.7);
  },
  fixMirror(e) {
    Particles.burst(PT.SPARK, e.x, (e.y || -130), 12, { dir: -90, spread: 300, speed: 300, size: 2.6, life: 0.3, rgb: [235, 245, 255] });
    Sound.sfx('fixPing', 0.7);
  },
  fixMirrorBreak(e) {
    Particles.burst(PT.SHARD, e.x, -130, 26, { dir: -90, spread: 200, speed: 520, size: 6, life: 0.9, grav: 1500, spin: 18, rgb: e.look === 'cristal' ? [190, 160, 255] : [210, 230, 245] });
    Camera.shake(6, 0.3);
    Sound.sfx('fixGlassCrash', 0.85);
  },
  fixMirrorMend(e) { Sound.sfx('fixPing', 0.35); },
  fixSandSink(e) {
    Particles.burst(PT.DUST, e.x, -6, 8, { dir: -90, spread: 150, speed: 140, size: 16, life: 0.8, alpha: 0.35, grow: 1.4, drag: 2, rgb: [200, 160, 100] });
    Sound.sfx('fixSand', 0.5);
  },
  fixSandOut(e) { Particles.burst(PT.DUST, e.x, -10, 10, { dir: -90, spread: 90, speed: 260, size: 14, life: 0.6, alpha: 0.35, grow: 1.4, drag: 2, rgb: [200, 160, 100] }); },
  fixFloat(e) {
    const c = FXN_LOOK2D[e.look] || FXN_LOOK2D['gravidade-pilar'];
    Particles.burst(PT.SPARK, e.x, (e.y || 0) - 20, 10, { dir: -90, spread: 60, speed: 120, size: 2.4, life: 0.9, grav: -120, rgb: c });
    Sound.sfx('fixHum', 0.3);
  },
  fixBeltFlip(e) {
    Particles.burst(PT.SPARK, e.x, -80, 12, { dir: -90, spread: 160, speed: 300, size: 2.6, life: 0.35, grav: 700, rgb: [255, 220, 150] });
    Camera.shake(4, 0.2);
    Sound.sfx('fixClank', 0.8);
  },
  fixLever(e) { Sound.sfx('fixLeverClunk', 0.8); },
  fixGateWarn(e) {
    Particles.burst(PT.SHARD, e.x, -6, 10, { dir: -90, spread: 40, speed: 160, size: 3, life: 0.5, grav: 600, rgb: [200, 230, 250] });
    Sound.sfx('fixRumble', 0.45);
  },
  fixGateBlast(e) {
    Particles.burst(PT.SHARD, e.x, -10, 34, { dir: -90, spread: 30, speed: 1000, size: 4, life: 0.9, grav: 1300, rgb: [200, 236, 255] });
    Particles.burst(PT.SMOKE, e.x, -40, 8, { dir: -90, spread: 50, speed: 320, size: 34, life: 1, alpha: 0.3, grow: 1.7, drag: 2, rgb: [220, 236, 245] });
    Camera.shake(6, 0.4);
    Sound.sfx('fixGush', 0.95);
  },
  fixGateHit() {},
  fixGateShut() {},
});
