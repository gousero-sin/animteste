// Monge da Névoa — supremo MONÇÃO. Ele crava a sombrinha aberta de lado no chão e ferve inteiro, o cabelo primeiro; as
// nuvens fecham o topo da tela e a luz cai (grade cinza-azulada: a copa anil é o único ponto de cor); cinco cortinas de
// chuva diagonal varrem o rival; a chuva vira uma coluna d'água sobre ele; ele condensa dentro da coluna e a palma no
// peito solta todo o vapor. Sem relâmpago (é da Lança). Só apresentação: o roteiro, as posições e os danos estão em
// moves/nevoa-special.js (CINE.nvoMonsoon); aqui o quadro da cena vem de M.cine.f.
'use strict';

const nvoCineOn = M => M && M.cine && M.cine.id === 'nvoMonsoon';
const nvoCineF = (env, age) => (env && nvoCineOn(env.M) ? env.M.cine.f + (env.alpha || 0) : age * 60);
const nvoCineVictim = env => (env && nvoCineOn(env.M) ? env.M.fighters[1 - env.M.cine.a] : null);
const NVO_XRAIN_F = [100, 118, 136, 154, 172];
const NVO_XSELF_PUFFS = [[0, 0, 0.42], [-0.42, 0.12, 0.3], [0.42, 0.12, 0.3], [-0.2, -0.24, 0.3], [0.22, -0.22, 0.28], [-0.62, -0.02, 0.2], [0.62, 0, 0.2]];

// a nuvem dele no supremo: aparece quando o corpo some (52), paira sobre a copa, vai para o alto da coluna (180 a 200),
// desce dentro dela e condensa (240 a 246). As contas âmbar dizem que é ele
function nvoXSelfCloud(ctx, env, f, e) {
  const k = clamp((f - 46) / 10, 0, 1) * (1 - clamp((f - 240) / 6, 0, 1));
  if (k < 0.02 || !e) return;
  const M = env && env.M, A = M && nvoCineOn(M) ? M.fighters[M.cine.a] : null, D = nvoCineVictim(env);
  const heat = A ? nvoHeatOf(A) : 60, home = e.ux, vx = D ? D.x : e.cx + (e.side || 1) * 150;
  const go = Ease.io(clamp((f - 180) / 20, 0, 1)), sink = Ease.i2(clamp((f - 212) / 28, 0, 1));
  const x = lerp(home, vx, go) + Math.sin(f * 0.05) * 8, y = lerp(lerp(-200, -300, go), -110, sink) + Math.sin(f * 0.07) * 5;
  const W = 120 * (1 - sink * 0.4), H = 74 * (1 - sink * 0.4);
  ctx.save(); ctx.globalAlpha = k;
  const pf = NVO_XSELF_PUFFS.map(([u, v, r], i) => [x + u * W + Math.sin(f * 0.06 + i) * 2.5, y + v * H + Math.cos(f * 0.05 + i * 1.7) * 2, r * W * 0.9]);
  ctx.fillStyle = NVO_INK; for (const p of pf) { circle(ctx, p[0], p[1], p[2] + 2); ctx.fill(); }
  for (let pass = 0; pass < 2; pass++) {
    ctx.fillStyle = pass ? 'rgba(143,162,230,0.85)' : 'rgb(104,122,186)';
    for (const p of pf) { circle(ctx, p[0], p[1], p[2] - pass * 2.5); ctx.fill(); }
  }
  ctx.fillStyle = 'rgba(232,238,252,0.55)'; for (const p of pf.slice(3, 5)) { circle(ctx, p[0] - p[2] * 0.2, p[1] - p[2] * 0.3, p[2] * 0.45); ctx.fill(); }
  // as contas: a mala dele, girando dentro da nuvem; o calor acende em âmbar
  const lit = Math.round(clamp(heat / 100, 0, 1) * NVO_MALA_N);
  for (let i = 0; i < NVO_MALA_N; i++) {
    const a = f * 0.04 + i / NVO_MALA_N * TAU, bx = x + Math.cos(a) * W * 0.26, by = y + Math.sin(a) * H * 0.3;
    ctx.fillStyle = i < lit ? `rgba(${NVO_AMBER_RGB},0.95)` : 'rgba(93,106,150,0.85)';
    circle(ctx, bx, by, 3.2); ctx.fill(); ctx.strokeStyle = NVO_INK; ctx.lineWidth = 1; ctx.stroke();
  }
  nvoGlow(ctx, [x, y], W * 0.6, 0.35, NVO_AMBER_RGB);
  // a garoa dele: um fio de gotas da nuvem para a copa (antes da coluna)
  if (go < 0.5) {
    ctx.strokeStyle = `rgba(${NVO_ANIL_RGB},0.7)`; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
    for (let j = 0; j < 7; j++) {
      const ox = (j - 3) * 14, yy = y + H * 0.4 + ((f * 9 + j * 23) % 120);
      poly(ctx, [[x + ox, yy], [x + ox - 3, yy + 12]]); ctx.stroke();
    }
  }
  ctx.restore();
}

// a sombrinha cravada no chão, aberta de lado (o único ponto de cor da cena)
function nvoXPlanted(ctx, x, face, k) {
  if (k < 0.02) return;
  const s = 1, A = { bx: x, by: -6, ux: face * 0.5, uy: -0.866, nx: 0.866, ny: face * 0.5, L: 110, at(u) { return [this.bx + this.ux * this.L * u, this.by + this.uy * this.L * u]; } };
  ctx.save(); ctx.globalAlpha *= k;
  ctx.strokeStyle = NVO_INK; ctx.lineWidth = 7; poly(ctx, [[A.bx, A.by], A.at(1)]); ctx.stroke();
  ctx.strokeStyle = '#15181b'; ctx.lineWidth = 4.6; poly(ctx, [[A.bx, A.by], A.at(1)]); ctx.stroke();
  nvoUmbCanopy(ctx, A, null, NVO_DEF.look.nvo, s, 1, A.at(0.9));
  nvoGlow(ctx, A.at(0.8), 110, 0.9, '120,150,240');
  ctx.restore();
}

FXD.nvoXScene = {
  layer: 'back', life: 5.2,
  draw(ctx, e, age, env) {
    const f = nvoCineF(env, age), cx = e.cx, done = env && env.M && !nvoCineOn(env.M) && age > 0.3;
    const fade = done ? 0 : Math.min(1, f / 10);
    if (fade <= 0) return;
    ctx.save(); ctx.globalAlpha = fade;
    // o céu fecha: um véu cinza-azulado de cima para baixo
    const dark = clamp((f - 60) / 30, 0, 1) * (1 - clamp((f - 270) / 25, 0, 1));
    if (dark > 0) {
      const g = ctx.createLinearGradient(0, -900, 0, 0);
      g.addColorStop(0, `rgba(40,48,66,${0.85 * dark})`); g.addColorStop(1, `rgba(60,70,92,${0.35 * dark})`);
      ctx.fillStyle = g; ctx.fillRect(cx - 1600, -1100, 3200, 1110);
    }
    // a cortina de chuva de fundo, fina, sempre diagonal
    if (dark > 0.1) {
      const rr = rng(13); ctx.lineCap = 'round';
      for (let i = 0; i < 90; i++) {
        const ox = (rr() - 0.5) * 2400, sp = 1300 + rr() * 500, ph = rr(), y = -900 + ((f / 60 * sp + ph * 900) % 900);
        ctx.strokeStyle = `rgba(170,182,214,${0.35 * dark})`; ctx.lineWidth = 1.2;
        poly(ctx, [[cx + ox, y], [cx + ox - 10, y + 30]]); ctx.stroke();
      }
    }
    // a sombrinha cravada (de 16 até a palma)
    nvoXPlanted(ctx, e.ux, e.side, clamp((f - 14) / 4, 0, 1) * (1 - clamp((f - 284) / 12, 0, 1)));
    ctx.restore();
  },
};
FXD.nvoXFront = {
  layer: 'front', life: 5.2,
  draw(ctx, e, age, env) {
    const f = nvoCineF(env, age), cx = e.cx, D = nvoCineVictim(env), vx = D ? D.x : cx;
    if (env && env.M && !nvoCineOn(env.M) && age > 0.3) return;
    // depois da palma o rival quica na parede: as pedras dela também viram água
    if (f >= NVO_X_FINAL && D) nvoRocksToWater(D.x);
    ctx.save();
    // as nuvens que fecham o topo: bolhas cinza-azuladas (luz em cima, barriga escura embaixo) com contorno de tinta fino
    const cl = clamp((f - 56) / 24, 0, 1) * (1 - clamp((f - 272) / 22, 0, 1));
    if (cl > 0) {
      const y0 = lerp(-900, -440, Ease.o(cl)), puffs = [];
      for (let pass = 0; pass < 2; pass++) {
        const rr = rng(21 + pass * 7);
        for (let i = 0; i < 20; i++) {
          const r = (pass ? 70 : 96) + rr() * 50;
          puffs.push([cx + (i - 10) * 128 + (rr() - 0.5) * 70 + Math.sin(f * 0.01 + i) * 6, y0 + (pass ? 70 : 0) + rr() * 60, r, pass]);
        }
      }
      ctx.globalAlpha = cl * 0.95;
      ctx.fillStyle = NVO_INK; for (const p of puffs) { circle(ctx, p[0], p[1], p[2] + 2); ctx.fill(); }
      for (const p of puffs) {
        const g = ctx.createLinearGradient(0, p[1] - p[2], 0, p[1] + p[2]);
        g.addColorStop(0, p[3] ? 'rgb(170,182,210)' : 'rgb(150,162,192)'); g.addColorStop(0.6, p[3] ? 'rgb(124,136,168)' : 'rgb(112,124,156)'); g.addColorStop(1, 'rgb(86,98,128)');
        ctx.fillStyle = g; circle(ctx, p[0], p[1], p[2]); ctx.fill();
      }
      // a borda de baixo, mais clara onde a chuva sai
      ctx.globalAlpha = cl * 0.5; ctx.fillStyle = 'rgba(214,222,242,0.6)';
      for (const p of puffs) if (p[3]) { circle(ctx, p[0] - p[2] * 0.25, p[1] - p[2] * 0.35, p[2] * 0.35); ctx.fill(); }
      ctx.globalAlpha = 1;
    }
    // ele: a nuvem dele paira sobre a copa enquanto o corpo está fervido (contas de calor girando dentro)
    nvoXSelfCloud(ctx, env, f, e);
    // as cinco cortinas de chuva diagonal: cada uma varre o rival de um lado ao outro
    for (let i = 0; i < NVO_XRAIN_F.length; i++) {
      const f0 = NVO_XRAIN_F[i] - 12, u = (f - f0) / 22;
      if (u < 0 || u > 1) continue;
      const dir = i % 2 ? -1 : 1, front = vx + dir * lerp(-260, 260, Ease.io(u)), w = 120 + i * 20, rr = rng(31 + i);
      ctx.globalAlpha = Math.sin(Math.PI * u); ctx.lineCap = 'round';
      for (let j = 0; j < 46; j++) {
        const ox = (rr() - 0.5) * w, y = -620 + ((f * 34 + rr() * 620) % 620);
        ctx.strokeStyle = j % 4 ? `rgba(${NVO_ANIL_RGB},0.8)` : 'rgba(240,244,255,0.9)'; ctx.lineWidth = j % 4 ? 2.4 : 1.4;
        poly(ctx, [[front + ox, y], [front + ox - dir * 18, y + 46]]); ctx.stroke();
      }
    }
    // a coluna d'água sobre ele (196 a 250)
    const col = clamp((f - 192) / 8, 0, 1) * (1 - clamp((f - 252) / 8, 0, 1));
    if (col > 0) {
      const top = -900, h = lerp(0, 900, Ease.i2(clamp((f - 192) / 8, 0, 1))), W = 120;
      ctx.globalAlpha = col;
      const g = ctx.createLinearGradient(vx - W, 0, vx + W, 0);
      g.addColorStop(0, 'rgba(74,104,176,0.25)'); g.addColorStop(0.5, 'rgba(160,180,240,0.85)'); g.addColorStop(1, 'rgba(74,104,176,0.25)');
      ctx.fillStyle = g; ctx.fillRect(vx - W, top, W * 2, h);
      ctx.strokeStyle = NVO_INK; ctx.lineWidth = 3; poly(ctx, [[vx - W, top], [vx - W, top + h]]); ctx.stroke(); poly(ctx, [[vx + W, top], [vx + W, top + h]]); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 2;
      for (let j = 0; j < 6; j++) { const x = vx - W + 20 + j * 40, y = top + ((f * 40 + j * 130) % Math.max(1, h)); poly(ctx, [[x, y], [x, y + 60]]); ctx.stroke(); }
    }
    ctx.restore();
  },
};

// o quadro final de todo supremo solta pedras 3D (Kairos, cineFinal); na Monção a palma não quebra pedra: o que voa é
// água. As pedras recém-nascidas perto do golpe viram gotas anil e brancas em forma de pingo (mesma física, outra
// forma). As malhas são refeitas na hora: sem isso o quadro já pronto do Kairos ainda mostrava a pedra cinza no meio do
// quadro de impacto (250) até o passo seguinte, e na câmera lenta o passo seguinte demora
if (typeof Kairos !== 'undefined') {
  Kairos.defineKind('nvoGota', T => {
    const pts = [];
    for (let i = 0; i <= 12; i++) { const a = Math.PI * (1 - i / 12); pts.push(new T.Vector2(0.62 * Math.sin(a) * Math.sin(a / 2), Math.cos(a) * 0.62)); }
    return new T.LatheGeometry(pts, 9);
  });
}
const NVO_GOTA_RGB = [[0.56, 0.64, 0.92], [0.86, 0.9, 1], [0.42, 0.52, 0.86]];
function nvoRocksToWater(x) {
  if (typeof Debris === 'undefined' || !Debris.kinds) return;
  const rock = Debris.kinds.rock, drop = Debris.kinds.nvoGota || Debris.kinds.drop;
  if (!rock || !drop || !Array.isArray(rock.items)) return;
  const keep = [];
  let moved = 0;
  for (const it of rock.items) {
    if (it.age < 0.25 && Math.abs(it.x - x) < 420) {
      const c = NVO_GOTA_RGB[moved++ % NVO_GOTA_RGB.length];
      if (drop.items.length >= (typeof K4_DEBRIS_CAP !== 'undefined' ? K4_DEBRIS_CAP : 140)) drop.items.shift();
      drop.items.push(Object.assign(it, { r: c[0], g: c[1], b: c[2], size: it.size * 0.75 }));
      continue;
    }
    keep.push(it);
  }
  if (!moved) return;
  rock.items.length = 0; rock.items.push(...keep);
  if (typeof Debris.sync === 'function') { Debris.sync(rock); Debris.sync(drop); }
}
// o golpe final: a palma solta todo o vapor
function nvoXHit(x, y, dir, dmg) {
  nvoRocksToWater(x);
  nvoHitCore(x, y, dir, dmg, 2.2, 2);
  Effects.spawn('nvoSteam', { p: [x, y + 60], n: 12, h: 360, w: 200, hot: true, life: 1.2, seed: 41 });
  nvoMistFx(x, y, 180, { alpha: 0.85, life: 1.1, rise: 40 });
  Effects.spawn('nvoCrown', { p: [x, -8], r: 220, n: 17, spread: 175 });
  Effects.spawn('nvoRingW', { x, r1: 480, w: 10, rings: 4, life: 0.8 });
  if (nvoK4()) { Kairos.wave(x, y, { amp: 40, r: 600, life: 0.5 }); Kairos.bloom(0.7, 0.5); }
  Camera.shake(16, 0.45);
}
Object.assign(FXP.hitTypes, { nvoXHit: (x, y, dir, big, dmg) => nvoXHit(x, y, dir, dmg) });

Object.assign(FXP.moves, {
  // chama o supremo: a copa abre num estalo e as gotas da borda sobem
  nvoXCall(F, view) {
    const ex = view.extra;
    if (ex && ex.ribs) for (let i = 0; i < NVO_RIB_N; i++) ex.ribs.kick(i, 200);
    nvoMistFx(view.S.neck[0], view.S.neck[1], 70, { alpha: 0.6 });
  },
});
Object.assign(FXP.events, {
  nvoXSetup(e) {
    Effects.spawn('nvoXScene', { life: 5.2, cx: e.cx, ux: e.ux, side: e.side });
    Effects.spawn('nvoXFront', { life: 5.2, cx: e.cx, ux: e.ux, side: e.side });
  },
  nvoXHeat(e) { nvoTagFx(e.px, e.py - 80, '+' + e.dmg, '#ffb877', 26); },
});

// o registro das falas do supremo: protegido contra o Supreme que ainda não existe (TDZ quando supreme.js falha ao
// carregar; `typeof` de const em TDZ também lança erro)
function nvoSupremeExtra() {
  try { return Supreme && Supreme.extra ? Supreme.extra : null; } catch (err) { console.error('nevoa-cine: Supreme indisponível', err && err.message); return null; }
}
const NVO_SUPREME_EXTRA = nvoSupremeExtra();
if (NVO_SUPREME_EXTRA) Object.assign(NVO_SUPREME_EXTRA, {
  // o corpo ferve inteiro, o cabelo primeiro
  nvoXBoil(e, G, A) {
    if (typeof Music !== 'undefined') Music.duck(0.3, 0.8);
    Sound.sfx('nvoXBoil', 1);
    Effects.spawn('nvoSteam', { p: [A.x, A.y - 20], n: 12, h: 340, w: 90, hot: true, life: 1.2, seed: 17 });
    nvoMistFx(A.x, A.y - 160, 90, { alpha: 0.8, life: 1, rise: 120 });
  },
  // as nuvens fecham o topo da tela; a luz cai; a copa anil é o único ponto de cor
  nvoXCloud(e, G, A) {
    Sound.sfx('nvoXCloud', 1);
    if (nvoK4()) Kairos.grade({ sat: 0.7, tint: [0.86, 0.92, 1.08], contrast: 1.05 }, 4, 0.8);
    void A;
  },
  nvoXRain(e, G, A, D) {
    Sound.sfx('nvoXRain', 0.9);
    nvoDropsFx(D.x, D.y - 120, 14, { spread: 200, speed: 420, size: 4 });
    if (nvoK4()) Kairos.shot('bump', { dir: (e.f / 18) % 2 ? -1 : 1 });
  },
  nvoXFall(e, G, A, D) {
    Sound.sfx('nvoXFall', 1);
    Effects.spawn('nvoCrown', { p: [D.x, -8], r: 160, n: 15, spread: 170 });
    if (nvoK4()) { Kairos.shot('slam', { dir: 1 }); Kairos.wave(D.x, -100, { amp: 28, r: 420, life: 0.4 }); }
    Camera.shake(12, 0.4);
  },
  // condensa dentro da coluna
  nvoXCondense(e, G, A) { Sound.sfx('nvoCondense', 1); nvoMistFx(A.x, A.y - 100, 70, { alpha: 0.9, life: 0.4, rise: -30 }); },
  nvoXPalm(e, G, A) {
    Sound.sfx('nvoXPalm', 1);
    if (G && G.M && G.M.fighters) nvoRocksToWater(G.M.fighters[1 - G.M.cine.a].x);
    ScreenFX.doFlash(0.45, '232,236,246');
    if (nvoK4()) { Kairos.impactFrame(3, { ink: [13, 16, 19], paper: [214, 222, 246] }); Kairos.shot('final', { dir: A.face }); }
  },
  // a chuva para, a luz volta
  nvoXClear(e, G) {
    void e; void G;
    if (typeof Music !== 'undefined') Music.duck(1, 1.2);
    if (nvoK4()) Kairos.grade({ sat: 1, tint: [1, 1, 1], contrast: 1 }, 1, 0.8);
  },
});
