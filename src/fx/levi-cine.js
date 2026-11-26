// The Ocean Dawn — supremo de Tiamara: O LEVIATÃ INTEIRO. Ela ajoelha e canta; o mar atrás do palco sobe numa LOMBADA
// do tamanho da tela (a água recua dos pés de todo mundo); a CABEÇA rompe a lombada, do tamanho de meio palco, com os olhos
// de luz; o corpo vem atrás e dá uma VOLTA COMPLETA em volta da luta — passa por trás (mais alto), por cima e pela frente
// (mais baixo, por cima dos lutadores) — levando o rival no anel; a cada volta a onda passa (24, 26, 28, 30). O ANEL FECHA
// (40): o raio encolhe até apertar. Ela fecha a mão; a serpente MERGULHA com ele no chão e o CUSPE do alto (140, quica).
// Depois a serpente volta inteira, 200 atrás dela (a simulação cura a ferida no CINE.lvtWhole.step).
// O corpo gigante é uma curva calculada (sem física): a cabeça anda por um caminho que sai do mar, sobe e entra no anel;
// cada um dos 40 nós fica um passo atrás no mesmo caminho. Cada pedaço do corpo é desenhado na camada de trás ou na da
// frente pela profundidade dele no anel. Só apresentação: posições e danos estão em moves/levi-special.js.
'use strict';

const lvtXOn = M => M && M.cine && M.cine.id === 'lvtWhole';
const lvtXF = env => env.M.cine.f + (env.alpha || 0);
const LVT_X_N = 40, LVT_X_STEP = 46;
const LVT_X_RING = 430, LVT_X_CY = -280, LVT_X_TILT = 0.32;
// o centro do anel: onde a cena começou (o rival), guardado no evento lvtXSetup
function lvtXCenter(M) { const c = M.cine; return [c.lvtCx !== undefined ? c.lvtCx : M.fighters[1 - c.a].x, LVT_X_CY]; }
const lvtXSide = M => M.cine.lvtSide || 1;
// o raio do anel: aberto, e fechando do quadro 240 ao 250
const lvtXR = f => lerp(LVT_X_RING, 165, Ease.io(clamp((f - 240) / 10, 0, 1)));
// o caminho: s de 0 (a saída do mar, atrás) a 640 (a entrada no anel) e, depois, o anel
function lvtXPath(M, s, f) {
  const [cx, cy] = lvtXCenter(M), sd = lvtXSide(M), R = lvtXR(f);
  if (s < 640) {
    const u = s / 640, E = [cx + sd * 980, 160], C = [cx + sd * 1150, -980], Q = [cx + sd * R, cy];
    const x = (1 - u) * (1 - u) * E[0] + 2 * (1 - u) * u * C[0] + u * u * Q[0], y = (1 - u) * (1 - u) * E[1] + 2 * (1 - u) * u * C[1] + u * u * Q[1];
    return [x, y, -1];
  }
  // o anel: começa do lado dela (θ = 0 ou π), sobe por trás (z < 0, mais alto) e desce pela frente (z > 0, mais baixo)
  const th = (sd > 0 ? 0 : Math.PI) + sd * (s - 640) / R;
  const z = -Math.sin(th) * sd;
  return [cx + Math.cos(th) * R, cy - Math.sin(th) * sd * R * LVT_X_TILT, z];
}
// onde está a cabeça (em s) em cada quadro: sai do mar no 92, entra no anel no 118 e dá a volta até o 240
function lvtXHeadS(f) {
  if (f < 92) return -200;
  if (f < 118) return lerp(0, 640, Ease.o((f - 92) / 26));
  return 640 + (f - 118) * 26;
}
// os nós do corpo: [x, y, z, raio]; null para os que ainda estão no mar
function lvtXNodes(M, f) {
  const hs = lvtXHeadS(f), out = [];
  for (let i = 0; i < LVT_X_N; i++) {
    const s = hs - i * LVT_X_STEP;
    if (s < 0) { out.push(null); continue; }
    const p = lvtXPath(M, s, f), u = i / (LVT_X_N - 1);
    out.push([p[0], p[1], p[2], lerp(70, 14, Math.pow(u, 1.1)) * (u < 0.05 ? 1.1 : 1)]);
  }
  return out;
}
// um trecho contínuo do corpo gigante (os nós do mesmo lado do anel): contorno suavizado com a grossura de cada nó,
// costas escuras, barriga clara, escamas de luz que correm e a crista de espinhos
function lvtXRun(ctx, run, pal, k, time, i0) {
  if (run.length < 2) return;
  const SUB = 3, Q = catmullPts(run.map(p => [p[0], p[1]]), SUB), m = Q.length, L = [], Rr = [], B = [], D = [];
  for (let j = 0; j < m; j++) {
    const a = Math.min(run.length - 1, Math.floor(j / SUB)), b = Math.min(run.length - 1, a + 1), r = lerp(run[a][3], run[b][3], (j % SUB) / SUB);
    const nn = lvtSide(Q[Math.max(0, j - 1)], Q[Math.min(m - 1, j + 1)], r), u = nn[1] < 0 ? 1 : -1;
    L.push([Q[j][0] + nn[0], Q[j][1] + nn[1]]); Rr.push([Q[j][0] - nn[0], Q[j][1] - nn[1]]);
    B.push([Q[j][0] - nn[0] * 0.5 * u, Q[j][1] - nn[1] * 0.5 * u]); D.push([Q[j][0] + nn[0] * 0.5 * u, Q[j][1] + nn[1] * 0.5 * u]);
  }
  const out = L.concat(Rr.reverse());
  lvtFill(ctx, out, pal.base, null);
  ctx.strokeStyle = pal.belly; ctx.lineWidth = run[0][3] * 0.45; poly(ctx, B); ctx.stroke();
  ctx.strokeStyle = pal.deep; ctx.lineWidth = run[0][3] * 0.6; poly(ctx, D); ctx.stroke();
  ctx.strokeStyle = pal.ink; ctx.lineWidth = 5; poly(ctx, out); ctx.closePath(); ctx.stroke();
  // escamas (meias-luas) e as luzes que correm pelo corpo
  ctx.strokeStyle = 'rgba(13,43,45,0.4)'; ctx.lineWidth = 2.4;
  for (let j = SUB; j < m - 1; j += 2) {
    const r = lerp(run[0][3], run[run.length - 1][3], j / m) * 0.4, ang = Math.atan2(Q[j - 1][1] - Q[j][1], Q[j - 1][0] - Q[j][0]);
    ctx.beginPath(); ctx.arc(Q[j][0], Q[j][1], r, ang - 1.3, ang + 1.3); ctx.stroke();
  }
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < run.length; i++) {
    const g = Math.sin(time * 4 - (i0 + i) * 0.6);
    if (g <= 0) continue;
    ctx.fillStyle = `rgba(255,255,255,${0.5 * g * k})`; circle(ctx, D[i * SUB] ? D[Math.min(m - 1, i * SUB)][0] : run[i][0], D[Math.min(m - 1, i * SUB)][1], run[i][3] * 0.16); ctx.fill();
  }
  ctx.restore();
  // a crista: espinhos nas costas, a cada dois nós
  for (let i = 0; i < run.length - 1; i += 2) {
    const a = run[i], b = run[i + 1], r = a[3], nn = lvtSide(a, b, 1), u = nn[1] < 0 ? 1 : -1, t = [b[0] - a[0], b[1] - a[1]], tl = Math.hypot(t[0], t[1]) || 1;
    const base = [a[0] + nn[0] * r * 0.9 * u, a[1] + nn[1] * r * 0.9 * u], tip = [base[0] + nn[0] * r * 0.8 * u + t[0] / tl * r * 0.4, base[1] + nn[1] * r * 0.8 * u + t[1] / tl * r * 0.4];
    lvtFill(ctx, [[base[0] - t[0] / tl * r * 0.3, base[1] - t[1] / tl * r * 0.3], tip, [base[0] + t[0] / tl * r * 0.3, base[1] + t[1] / tl * r * 0.3]], pal.deep, pal.ink, 2.4);
  }
}
// a cabeça gigante (o desenho da cabeça normal, em escala)
function lvtXHeadDraw(ctx, M, f, pal, time, nodes) {
  const h = nodes[0], n1 = nodes[1] || [h[0] - 1, h[1], 0, 0], n2 = nodes[2] || n1;
  const fake = { pts: [h, n1, n2], mouth: f >= 92 && f < 104 ? 1 : f >= 228 && f < 252 ? 0.8 : 0.35, glow: 1 };
  ctx.save();
  ctx.beginPath(); ctx.rect(-1e5, -1e5, 2e5, 1e5 + 3); ctx.clip();
  lvtDrawHead(ctx, fake, pal, time, f < 118 ? 5.2 : 3.6);
  ctx.restore();
}
// a camada: z < 0 (atrás) ou z > 0 (na frente)
function lvtXDrawBody(ctx, M, f, time, front) {
  const nodes = lvtXNodes(M, f), A = M.fighters[M.cine.a], pal = lvtSerpPal(A, M);
  // a partir do mergulho, o anel se desfaz para dentro do chão
  const fade = 1 - clamp((f - 262) / 14, 0, 1);
  if (fade <= 0.01) return;
  ctx.save(); ctx.globalAlpha = fade; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.rect(-1e5, -1e5, 2e5, 1e5 + 3); ctx.clip();
  // trechos contínuos do mesmo lado (da cauda para a cabeça: a cabeça fica por cima)
  let run = [], i0 = 0;
  const flush = () => { if (run.length > 1) lvtXRun(ctx, run.slice().reverse(), pal, fade, time, i0); run = []; };
  for (let i = LVT_X_N - 1; i >= 0; i--) {
    const a = nodes[i];
    if (!a) { flush(); continue; }
    const side = a[2] > 0;
    if (side !== front) { if (run.length) { run.push(a); flush(); } continue; }
    if (!run.length && i < LVT_X_N - 1 && nodes[i + 1]) run.push(nodes[i + 1]);
    run.push(a); i0 = i;
  }
  flush();
  ctx.restore();
  if (nodes[0] && ((nodes[0][2] > 0) === front) && fade > 0.5) lvtXHeadDraw(ctx, M, f, pal, time, nodes);
}

// o mar atrás do palco: a lombada que sobe até a tela inteira e assenta; a espuma na crista
FXD.lvtXScene = {
  layer: 'back', life: 7,
  draw(ctx, e, age, env) {
    const M = env.M;
    if (!lvtXOn(M)) { e.life = age; return; }
    const f = lvtXF(env), [cx] = lvtXCenter(M), sd = lvtXSide(M);
    const H = 900 * Ease.o(clamp((f - 40) / 50, 0, 1)) * (1 - 0.65 * clamp((f - 104) / 60, 0, 1)) * (1 - clamp((f - 300) / 40, 0, 1));
    if (H > 4) {
      const mid = cx + sd * 620, pts = [];
      for (let i = 0; i <= 40; i++) { const x = cx - 2600 + i * 130, d = (x - mid) / 900; pts.push([x, -H * Math.exp(-d * d) - 30 + Math.sin(i * 0.9 + age * 3) * 6]); }
      ctx.save();
      const g = ctx.createLinearGradient(0, -H - 40, 0, 0);
      g.addColorStop(0, 'rgba(18,61,63,0.92)'); g.addColorStop(0.6, 'rgba(31,90,90,0.75)'); g.addColorStop(1, 'rgba(31,90,90,0.15)');
      ctx.fillStyle = g; poly(ctx, pts.concat([[cx + 2600, 0], [cx - 2600, 0]])); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 6; ctx.globalAlpha = 0.85; poly(ctx, pts); ctx.stroke();
      ctx.fillStyle = '#ffffff';
      for (let i = 2; i < 38; i += 3) { const p = pts[i]; circle(ctx, p[0], p[1] - 6 - Math.abs(Math.sin(i + age * 6)) * 10, 4); ctx.fill(); }
      ctx.restore();
    }
    if (f >= 92) lvtXDrawBody(ctx, M, f, age, false);
  },
};
// a frente do anel, a cabeça quando passa na frente, o mergulho e o cuspe
FXD.lvtXFront = {
  layer: 'front', life: 7,
  draw(ctx, e, age, env) {
    const M = env.M;
    if (!lvtXOn(M)) { e.life = age; return; }
    const f = lvtXF(env);
    if (f >= 92) lvtXDrawBody(ctx, M, f, age, true);
    // o cuspe: a cabeça sobe embaixo dele e abre a boca para baixo
    if (f >= 284 && f < 312) {
      const A = M.fighters[M.cine.a], D = M.fighters[1 - M.cine.a], pal = lvtSerpPal(A, M), u = clamp((f - 284) / 12, 0, 1), sd = lvtXSide(M);
      const hx = D.x + sd * 40, hy = lerp(40, D.y + 120, Ease.o(u)) + (f > 300 ? (f - 300) * 30 : 0);
      const pts = [[hx, hy], [hx - sd * 10, hy + 90], [hx - sd * 14, hy + 180]];
      const fake = { pts: [[hx, hy], [hx + sd * 6, hy + 60], [hx + sd * 10, hy + 120]], mouth: f > 294 ? 1 : 0.4, glow: 1 };
      ctx.save(); ctx.beginPath(); ctx.rect(-1e5, -1e5, 2e5, 1e5 + 3); ctx.clip();
      ctx.lineCap = 'round'; ctx.strokeStyle = pal.ink; ctx.lineWidth = 120; poly(ctx, [[hx, hy + 30], [hx - sd * 14, 200]]); ctx.stroke();
      ctx.strokeStyle = pal.base; ctx.lineWidth = 110; poly(ctx, [[hx, hy + 30], [hx - sd * 14, 200]]); ctx.stroke();
      ctx.strokeStyle = pal.belly; ctx.lineWidth = 30; poly(ctx, [[hx + sd * 30, hy + 30], [hx + sd * 16, 200]]); ctx.stroke();
      lvtDrawHead(ctx, fake, pal, age, 3.4);
      ctx.restore();
      void pts;
    }
  },
};
// o cuspe que derruba: tela em verde-mar e espuma, um jato que atravessa de cima para baixo
FXD.lvtXSpitFx = {
  layer: 'screen', life: 0.4,
  draw(ctx, e, age) {
    const k = age / e.life, W = ctx.canvas.width, H = ctx.canvas.height;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1 - k;
    const x = W * (e.u || 0.5), y = lerp(-H * 0.2, H * 1.1, Ease.o(k));
    const g = ctx.createLinearGradient(0, y - H * 0.8, 0, y);
    g.addColorStop(0, 'rgba(200,242,232,0)'); g.addColorStop(1, 'rgba(255,255,255,0.9)');
    ctx.fillStyle = g; ctx.fillRect(x - W * 0.05, y - H * 0.8, W * 0.1, H * 0.8);
    ctx.fillStyle = '#ffffff'; circle(ctx, x, y, W * 0.06); ctx.fill();
  },
};

// o golpe final (fx do acerto): o cuspe esmaga e a água estoura em coroa
function lvtXHit(x, y, dir, dmg) {
  lvtHitCore(x, y, dir, dmg, 2.2, 0);
  lvtBurst(x, 1.8, 460);
  Effects.spawn('ring', { p: [x, y], r0: 20, r1: 280, w: 9, color: LVT_WATER_RGB, life: 0.34 });
  if (lvtK4()) { Kairos.wave(x, y, { amp: 42, r: 600, life: 0.45 }); Kairos.debris('lvtScale', x, y, 10, { speed: 900, size: 14, spread: 360, color: 0xbfeee6, z: 80, vz: 300, life: 1.6 }); }
  Camera.shake(18, 0.45);
}
Object.assign(FXP.hitTypes, { lvtXHit: (x, y, dir, big, dmg) => lvtXHit(x, y, dir, dmg) });

Object.assign(FXP.moves, {
  // chama o supremo: o chocalho inteiro e a luz nas mãos
  lvtXCallFx(F, view) {
    if (view.extra) { view.extra.shake(2); view.extra.pulse = 1; }
    const h = lvtHandOf(view, F);
    Effects.spawn('ring', { p: h, r0: 160, r1: 10, w: 5, color: LVT_SCALE_RGB, life: 0.35 });
    lvtSparkle(h[0], h[1], 8);
  },
});

Object.assign(FXP.events, {
  // a cena nasce aqui: guarda o centro do anel e o lado
  lvtXSetup(e, G) {
    if (G.M.cine) { G.M.cine.lvtCx = e.cx; G.M.cine.lvtSide = e.side || 1; }
    Effects.spawn('lvtXScene', { life: 7 });
    Effects.spawn('lvtXFront', { life: 7 });
  },
  // a serpente volta inteira, atrás dela
  lvtXHome(e) { lvtBurst(e.px, 0.8, 240); Sound.sfx('lvtReturn', 0.8); },
});

Object.assign(Supreme.extra, {
  // ela canta: a música abaixa e o céu esfria para o verde-mar
  lvtXSing(e, G, A) {
    if (typeof Music !== 'undefined') Music.duck(0.3, 0.8);
    Sound.sfx('lvtXSing', 1);
    if (lvtK4()) Kairos.grade({ sat: 0.7, tint: [0.82, 1.06, 1.04], contrast: 1.08 }, 5.4, 0.85);
    lvtSparkle(A.x, -120, 10);
  },
  // o mar incha: a água recua dos pés de todo mundo
  lvtXSwell(e, G, A, D) {
    Sound.sfx('lvtXSwell', 1);
    for (const x of [A.x, D.x]) { lvtFoam(x, -3, 6, 300); Effects.spawn('lvtFoamRing', { x, r0: 20, r1: 180, w: 5, life: 0.8 }); }
    Camera.shake(4, 1.2);
  },
  // a cabeça rompe a lombada, com os olhos de luz
  lvtXHead(e, G) {
    Sound.sfx('lvtXHead', 1);
    const [cx] = lvtXCenter(G.M), sd = lvtXSide(G.M);
    if (lvtK4()) { Kairos.wave(cx + sd * 900, -500, { amp: 30, r: 700, life: 0.6 }); Kairos.light(cx + sd * 700, -700, [255, 242, 168], 420, 1.4, 0.7); Kairos.bloom(0.6, 1); }
    Camera.shake(14, 0.5);
  },
  lvtXCoil(e, G, A, D) { Sound.sfx('lvtWake', 0.8); lvtDrops(D.x, D.y - 100, 8, 500); },
  // cada volta: a onda passa pela frente
  lvtXRing(e, G, A, D) {
    Sound.sfx('lvtXRing', 0.9);
    Effects.spawn('ring', { p: [D.x, D.y - 90], r0: 260, r1: 120, w: 6, squash: 0.35, color: LVT_SCALE_RGB, life: 0.3 });
    lvtDrops(D.x, D.y - 60, 6, 420);
    if (lvtK4()) Kairos.chroma(0.2, 0.15);
  },
  // o anel fecha
  lvtXClose(e, G, A, D) {
    Sound.sfx('lvtXRing', 1.1);
    if (lvtK4()) { Kairos.shot('push', { dir: A.face }); Kairos.wave(D.x, D.y - 100, { amp: 22, r: 420, life: 0.35 }); }
    Camera.shake(10, 0.35);
  },
  // ela fecha a mão e a serpente mergulha com ele
  lvtXDive(e, G, A, D) {
    Sound.sfx('lvtXDive', 1);
    lvtBurst(D.x + lvtXSide(G.M) * 80, 1.6, 420);
    if (lvtK4()) Kairos.ramp(0.5, 0.5);
  },
  lvtXRise(e, G, A, D) { lvtBurst(D.x + lvtXSide(G.M) * 40, 1.4, 520); Sound.sfx('lvtBite', 1); },
  // o cuspe do alto
  lvtXSpit(e, G, A, D) {
    Sound.sfx('lvtXSpit', 1);
    Effects.spawn('lvtXSpitFx', { u: 0.5, life: 0.4 });
    ScreenFX.doFlash(0.4, '200,242,232');
    if (lvtK4()) { Kairos.impactFrame(3, { ink: [6, 30, 32], paper: [200, 242, 232] }); Kairos.shot('final', { dir: A.face }); Kairos.bloom(0.9, 0.5); }
    void D;
  },
  lvtXCalm(e, G, A) {
    if (typeof Music !== 'undefined') Music.duck(1, 1.2);
    if (lvtK4()) Kairos.grade({ sat: 1, tint: [1, 1, 1], contrast: 1 }, 1, 0.8);
    lvtFoam(A.x, -3, 6, 200);
  },
});
