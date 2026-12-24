// Geleira, o Monge Feiticeiro do Gelo: o supremo FLOR DOS MIL ESPELHOS. O raio pega; o tempo para e a cor vira azul de
// geada. Seis espelhos sobem em anel em volta do rival (que fica suspenso no meio). O velho dispara um raio só, que
// ricocheteia de espelho em espelho num hexagrama: seis passes pelo rival, cada um mais frio (ciano, azul, violeta,
// branco). Os espelhos fecham como pétalas e o rival fica dentro de uma FLOR DE GELO. Silêncio: ele bafeja no espelho de
// mão, limpa na manga, olha o reflexo, vira o disco e o feixe de luz toca a flor, que estilhaça num floco de espelhos.
// Só apresentação: o roteiro (posições, danos, câmera) está em moves/geleira-special.js (CINE.glrFlor).
'use strict';

const GLR_X = { cx: 0, cy: -150, side: 1 };
const GLR_X_FX = [];
const glrXOn = M => M && M.cine && M.cine.id === 'glrFlor';
const glrXF = env => env.M.cine.f + (env.alpha || 0);
const GLR_X_SOBE = 22, GLR_X_RAIO0 = 44, GLR_X_PASSE = 18, GLR_X_FECHA = 160, GLR_X_FLOR_F = 190, GLR_X_ESTOURO = 270;
const GLR_X_RX = 220, GLR_X_RY = 118;
// o caminho do raio pelos espelhos (cada número é um espelho do anel; cada trecho par passa pelo meio)
const GLR_X_CAMINHO = [0, 3, 1, 4, 2, 5, 0];

// onde fica o espelho i do anel no quadro f (sobe do chão, fecha em pétala no fim)
function glrXEsp(i, f) {
  const a = i / 6 * TAU - Math.PI / 2, up = Ease.o(clamp((f - GLR_X_SOBE - i * 2) / 14, 0, 1));
  const fecha = Ease.io ? Ease.io(clamp((f - GLR_X_FECHA) / (GLR_X_FLOR_F - GLR_X_FECHA), 0, 1)) : clamp((f - GLR_X_FECHA) / 30, 0, 1);
  const r = lerp(1, 0.28, fecha);
  const x = GLR_X.cx + Math.cos(a) * GLR_X_RX * r, y = lerp(-10, GLR_X.cy + Math.sin(a) * GLR_X_RY * r, up);
  return { x, y, a, up, fecha };
}
// a lâmina flutuante do anel: virada para o centro, ela vira pétala ao fechar
function glrXPane(ctx, p, lit) {
  ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a + Math.PI / 2 + p.fecha * 0.0);
  const h = lerp(110, 150, p.fecha) * p.up, w = lerp(16, 26, p.fecha);
  const pts = [[-w, h * 0.5], [-w * 0.8, -h * 0.3], [0, -h * 0.5], [w * 0.8, -h * 0.3], [w, h * 0.5], [0, h * 0.62]];
  const g = ctx.createLinearGradient(-w, 0, w, 0);
  g.addColorStop(0, 'rgba(140,195,230,0.6)'); g.addColorStop(0.6, 'rgba(225,248,255,0.85)'); g.addColorStop(1, 'rgba(255,255,255,0.95)');
  glrFill(ctx, pts, g, GLR_INK, 2.4);
  ctx.strokeStyle = `rgba(255,255,255,${0.6 + lit * 0.4})`; ctx.lineWidth = 1.6; poly(ctx, pts.slice(2, 5)); ctx.stroke();
  if (lit > 0.02) { ctx.globalCompositeOperation = 'lighter'; glrFill(ctx, pts, `rgba(${GLR_GLOW_RGB},${0.6 * lit})`, null); }
  ctx.restore();
}
// o anel de espelhos e o hexagrama de luz (camada de trás: o rival fica por cima)
FXD.glrXCena = {
  layer: 'back', life: 7,
  draw(ctx, e, age, env) {
    const M = env.M;
    if (!glrXOn(M)) { e.life = age; return; }
    const f = glrXF(env);
    if (f > GLR_X_ESTOURO + 2) return;
    // o círculo de geada no chão, embaixo do anel
    const on = clamp((f - GLR_X_SOBE) / 12, 0, 1);
    ctx.save(); ctx.translate(GLR_X.cx, -2); ctx.scale(1, 0.16); ctx.globalAlpha = on;
    ctx.strokeStyle = `rgba(${GLR_ICE_RGB},0.85)`; ctx.lineWidth = 6; circle(ctx, 0, 0, GLR_X_RX * 1.1); ctx.stroke();
    ctx.lineWidth = 3; circle(ctx, 0, 0, GLR_X_RX * 0.8); ctx.stroke();
    ctx.restore();
    // os trechos do raio já percorridos ficam acesos (o hexagrama se desenha)
    const n = clamp((f - GLR_X_RAIO0) / GLR_X_PASSE, 0, 6);
    if (n > 0 && f < GLR_X_FLOR_F) {
      ctx.save(); ctx.lineCap = 'round'; ctx.globalCompositeOperation = 'lighter';
      for (let j = 0; j < Math.ceil(n); j++) {
        const a = glrXEsp(GLR_X_CAMINHO[j], f), b = glrXEsp(GLR_X_CAMINHO[j + 1], f), u = Math.min(1, n - j), col = GLR_FRIO_RGB[Math.min(3, j >> 1)];
        const tip = [lerp(a.x, b.x, u), lerp(a.y, b.y, u)];
        ctx.strokeStyle = `rgba(${col},0.35)`; ctx.lineWidth = 22; poly(ctx, [[a.x, a.y], tip]); ctx.stroke();
        ctx.strokeStyle = `rgba(${col},0.9)`; ctx.lineWidth = 7; poly(ctx, [[a.x, a.y], tip]); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 2.4; poly(ctx, [[a.x, a.y], tip]); ctx.stroke();
      }
      ctx.restore();
    }
    // as seis lâminas (antes de virar flor)
    if (f < GLR_X_FLOR_F) for (let i = 0; i < 6; i++) {
      const lit = clamp(1 - Math.abs(n - GLR_X_CAMINHO.indexOf(i)) * 1.5, 0, 1);
      glrXPane(ctx, glrXEsp(i, f), lit);
    }
  },
};
// a flor de gelo: pétalas de espelho fechadas em volta do rival (por cima dele) até o estouro
FXD.glrXFlorFX = {
  life: 7,
  draw(ctx, e, age, env) {
    const M = env.M;
    if (!glrXOn(M)) { e.life = age; return; }
    const f = glrXF(env);
    if (f < GLR_X_FLOR_F - 4 || f >= GLR_X_ESTOURO) return;
    const D = M.fighters[e.target], x = D.x, y = D.y - 110, k = Ease.o(clamp((f - GLR_X_FLOR_F + 4) / 8, 0, 1)), lit = clamp((f - 256) / 14, 0, 1);
    ctx.save(); ctx.translate(x, y);
    for (let i = 0; i < 9; i++) {
      const a = -Math.PI / 2 + (i - 4) * 0.36, L = (150 + (i % 2) * 30) * k, w = 30 + (i % 2) * 6;
      ctx.save(); ctx.rotate(a + Math.PI / 2);
      const pts = [[0, 70], [-w, 10], [-w * 0.6, -L * 0.55], [0, -L * 0.72], [w * 0.6, -L * 0.55], [w, 10]];
      const g = ctx.createLinearGradient(-w, 0, w, 0);
      g.addColorStop(0, 'rgba(150,200,235,0.55)'); g.addColorStop(0.5, 'rgba(235,250,255,0.85)'); g.addColorStop(1, 'rgba(160,210,240,0.6)');
      glrFill(ctx, pts, g, GLR_INK, 2.4);
      ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 1.4; poly(ctx, [[0, 60], [0, -L * 0.7]]); ctx.stroke();
      ctx.restore();
    }
    if (lit > 0) { ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 220); g.addColorStop(0, `rgba(255,255,255,${0.7 * lit})`); g.addColorStop(1, 'rgba(140,215,255,0)'); ctx.fillStyle = g; circle(ctx, 0, 0, 220); ctx.fill(); }
    ctx.restore();
  },
};
// o feixe de luz que o espelho de mão devolve para a flor
FXD.glrXFeixe = {
  layer: 'front', life: 0.4,
  draw(ctx, e, age, env) {
    const M = env.M, G0 = typeof G !== 'undefined' ? G : null;
    if (!M || !G0 || !G0.views) return;
    const av = G0.views[e.slot], D = M.fighters[e.target], c = glrDiscoOf(av), k = age / e.life;
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 1 - k;
    const tip = [D.x, D.y - 110], w = 16 * (1 - k * 0.5);
    ctx.fillStyle = 'rgba(255,250,235,0.85)';
    ctx.beginPath(); ctx.moveTo(c[0], c[1] - 4); ctx.lineTo(tip[0], tip[1] - w); ctx.lineTo(tip[0], tip[1] + w); ctx.lineTo(c[0], c[1] + 4); ctx.closePath(); ctx.fill();
  },
};
// o floco de espelhos do estouro: seis braços de lascas
FXD.glrXFloco = {
  layer: 'front', life: 1.2,
  draw(ctx, e, age) {
    const k = age / e.life, R = 280 * Ease.o(Math.min(1, k * 2.6));
    ctx.save(); ctx.translate(e.x, e.y); ctx.rotate(k * 0.5);
    ctx.globalAlpha = 1 - k * k; ctx.lineCap = 'round';
    for (const [w, col] of [[16, GLR_INK], [10, '#bff4ff'], [4, '#ffffff']]) {
      ctx.strokeStyle = col; ctx.lineWidth = w * (1 - k * 0.4);
      for (let i = 0; i < 6; i++) {
        const a = i / 6 * TAU, c = Math.cos(a), s = Math.sin(a);
        poly(ctx, [[0, 0], [c * R, s * R]]); ctx.stroke();
        for (const u of [0.42, 0.7]) {
          const bx = c * R * u, by = s * R * u, L = R * (0.95 - u) * 0.6;
          for (const d of [-0.6, 0.6]) poly(ctx, [[bx, by], [bx + Math.cos(a + d) * L, by + Math.sin(a + d) * L]]), ctx.stroke();
        }
      }
    }
    ctx.restore();
  },
};

// o final: a flor estoura no meio do anel
function glrXHit(x, y, dir, dmg) {
  glrHitCore(x, y, dir, dmg, 2.2, 2);
  Effects.spawn('glrXFloco', { x, y: y - 10, life: 1.2 });
  glrLascas(x, y, 36, { spread: 360, speed: 980, size: 1.6, life: 1.4 });
  Effects.spawn('glrHexAnel', { p: [x, -4], r0: 30, r1: 460, w: 8, squash: 0.24, life: 0.6 });
  glrFlocos(x, y, 40, { spread: 360, speed: 900, size: 5, life: 1.4 });
  if (glrK4()) {
    Kairos.debris('glrCaco', x, y, 20, { speed: 960, size: 11, spread: 360, color: 0xe6f8ff, life: 1.6 });
    Kairos.impactFrame(4, { ink: [18, 14, 11], paper: [232, 246, 255] }); Kairos.wave(x, y, { amp: 42, r: 540, life: 0.5 }); Kairos.bloom(0.7, 0.8);
    Kairos.light(x, y, [200, 235, 255], 620, 0.9, 1);
  }
  ScreenFX.doFlash(0.5, '234,246,255'); Camera.shake(24, 0.6);
}
Object.assign(FXP.hitTypes, { glrXHit: (x, y, dir, big, dmg) => glrXHit(x, y, dir, dmg) });

Object.assign(FXP.events, {
  // o roteiro diz onde fica o centro do anel; as camadas da cena nascem aqui
  glrXSetup(e, G) {
    Object.assign(GLR_X, { cx: e.cx, cy: e.cy, side: e.side });
    GLR_X_FX.length = 0;
    GLR_X_FX.push(Effects.spawn('glrXCena', { life: 7 }), Effects.spawn('glrXFlorFX', { target: e.target, layer: 'mid' + e.target, life: 7 }));
    void G;
  },
});

Object.assign(Supreme.extra, {
  // 2: o tempo para e a cor vira geada
  glrXGela(e, G, A, D) {
    if (glrK4()) Kairos.grade({ sat: 0.72, tint: [0.86, 0.97, 1.16], contrast: 1.08 }, 5, 0.8);
    if (typeof Music !== 'undefined') Music.duck(0.3, 4);
    glrFlocos(D.x, D.y - 100, 20, { spread: 360, speed: 380, size: 4 });
    Sound.sfx('glrCristal', 0.7, { pitch: 0.7 });
  },
  // 22: os seis espelhos sobem do chão
  glrXErgue(e, G, A, D) {
    for (let i = 0; i < 6; i++) Effects.spawn('glrPicos', { x: GLR_X.cx + Math.cos(i / 6 * TAU - Math.PI / 2) * GLR_X_RX, h: 70, n: 3, gap: 12, face: 1, delay: i * 0.03, life: 0.4, layer: 'back' });
    Effects.spawn('ring', { p: [GLR_X.cx, -2], r0: 20, r1: 300, w: 6, squash: 0.2, color: '234,248,255', life: 0.5 });
    Sound.sfx('glrXSobe', 1);
    void D;
  },
  // 44: o raio sai do disco
  glrXDispara(e, G, A, D, av) {
    const c = glrDiscoOf(av);
    glrEstrela(c[0], c[1], 90);
    if (av && av.extra) { av.extra.flash = 1; av.extra.heat = 1; }
    Sound.sfx('glrRaio', 1, { pitch: 0.8 });
    if (glrK4()) Kairos.shot('push', { dir: A.face });
  },
  // cada passe: o espelho de onde ele sai relampeja (o tom sobe a cada um)
  glrXPasse(e, G, A, D) {
    const i = (e.o && e.o.i) || 0, p = glrXEsp(GLR_X_CAMINHO[i], e.f);
    glrEstrela(p.x, p.y, 60 + i * 10, { rgb: GLR_FRIO_RGB[Math.min(3, i >> 1)] });
    Sound.sfx('glrReflexo', 0.9, { pitch: 1 + i * 0.12 });
    if (glrK4()) { Kairos.light(D.x, D.y - 100, [190, 225, 255], 260, 0.15, 0.6); if (i === 5) Kairos.chroma(0.25, 0.2); }
  },
  // 160 a 190: as lâminas fecham em pétala
  glrXFecha(e) { void e; Sound.sfx('glrXFlor', 0.8); },
  glrXFlor(e, G, A, D) {
    Effects.spawn('glrHexAnel', { p: [D.x, D.y - 110], r0: 220, r1: 40, w: 7, life: 0.3 });
    if (glrK4()) { Kairos.light(D.x, D.y - 110, [210, 240, 255], 360, 0.5, 0.8); Kairos.shot('bump', { dir: A.face }); }
    Sound.sfx('glrCristal', 1);
  },
  // 204: silêncio
  glrXSilencio(e) {
    void e;
    if (typeof Music !== 'undefined') Music.duck(0.05, 2);
    if (glrK4()) Kairos.grade({ sat: 0.45, tint: [0.92, 0.98, 1.08], contrast: 1.12 }, 1.4, 0.9);
  },
  // 214: o bafo no espelho
  glrXBafo(e, G, A, D, av) {
    const h = av && av.S ? av.S.head : [A.x, A.y - 150];
    Effects.spawn('glrFlocos', { x: h[0] + A.face * 16, y: h[1] + 10, n: 8, speed: 50, size: 3, life: 1, grav: 0 });
    Sound.sfx('glrBreath', 0.7);
    void D;
  },
  // 250: o reflexo limpo brilha
  glrXReflexo(e, G, A, D, av) { const c = glrDiscoOf(av); glrEstrela(c[0], c[1], 50); Sound.sfx('glrTilin', 0.7, { pitch: 1.4 }); void D; },
  // 262: vira o disco: o feixe de luz toca a flor
  glrXVira(e, G, A, D, av) {
    Effects.spawn('glrXFeixe', { slot: A.slot, target: D.slot, life: 0.4 });
    if (av && av.extra) av.extra.flash = 1;
    Sound.sfx('glrXSino', 1);
    if (glrK4()) Kairos.shot({ dur: 0.4, zoom: [[0, 0], [0.1, 0.08], [0.4, 0.06]] });
  },
  // 270: a flor estoura (o golpe final é o glrXHit)
  glrXEstouro(e, G, A, D) {
    if (glrK4()) { Kairos.light(D.x, -10, [210, 240, 255], 700, 1.2, 1); Kairos.chroma(0.4, 0.3); }
    StageFX.flash = 1;
  },
});
