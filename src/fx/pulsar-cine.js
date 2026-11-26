// The Cosmos Upgrade — supremo de Pulsara: RAJADA DE MILISSEGUNDO (CINE.plsBurst, roteiro em moves/pulsar-special.js).
// Ela fecha os braços e a volta cai de 60 quadros para 4: os dois feixes viram um disco que pisca; o palco pisca com ela
// (luz e brilho, sem flash forte); doze varridas em seis acertos; o corpo dela some num ponto branco; um último feixe,
// largo, atravessa a tela inteira (impactFrame branco e ciano). Termina na reverência. Só apresentação.
'use strict';

// quantas voltas o disco já deu no quadro f da cena (a velocidade sobe de 1 volta a cada 60 quadros para 1 a cada 4)
function plsXTurns(f) {
  const r0 = 1 / 60, r1 = 1 / 4, k = clamp((f - 14) / 80, 0, 1);
  return f * r0 + Math.max(0, f - 14) * (r1 - r0) * k * 0.5;
}
// a cena: os feixes que viram disco, atrás dos dois lutadores
FXD.plsBurstScene = {
  layer: 'back', life: 6,
  draw(ctx, e, age, env) {
    const M = env.M, c = M && M.cine;
    if (!c || c.id !== 'plsBurst') { e.life = age; return; }
    const f = c.f + (env.alpha || 0), A = M.fighters[c.a], cx = A.x, cy = A.y - 100;
    if (f >= PLS_X_FINAL) return;
    const turns = plsXTurns(f), disc = clamp((f - 50) / 40, 0, 1) * (1 - clamp((f - 226) / 6, 0, 1));
    ctx.save();
    ctx.lineCap = 'round';
    // os feixes (quantos rastros cabem na volta: com o giro rápido o olho vê vários ao mesmo tempo)
    const ghosts = 1 + Math.round(disc * 7);
    for (let g = 0; g < ghosts; g++) {
      const a = (turns - g * 0.012) * TAU, al = (1 - g / (ghosts + 1)) * (0.75 - disc * 0.35);
      for (let k = 0; k < 2; k++) {
        const r = a + k * Math.PI, dx = Math.cos(r) * 1800, dy = -Math.sin(r) * 1800;
        ctx.strokeStyle = `rgba(${PLS_GLOW_RGB},${al * 0.4})`; ctx.lineWidth = 12; poly(ctx, [[cx, cy], [cx + dx, cy + dy]]); ctx.stroke();
        ctx.strokeStyle = `rgba(255,255,255,${al})`; ctx.lineWidth = 2; poly(ctx, [[cx, cy], [cx + dx, cy + dy]]); ctx.stroke();
      }
    }
    // o disco: piscando, um pouco achatado (o eixo dela inclinado)
    if (disc > 0.01) {
      const blink = 0.55 + 0.45 * Math.sign(Math.sin(f * 1.7));
      ctx.globalCompositeOperation = 'lighter';
      ctx.translate(cx, cy); ctx.scale(1, 0.34);
      const R = 520 * disc, g = ctx.createRadialGradient(0, 0, 20, 0, 0, R);
      g.addColorStop(0, `rgba(255,255,255,${0.5 * disc * blink})`); g.addColorStop(0.35, `rgba(${PLS_CYAN_RGB},${0.3 * disc * blink})`);
      g.addColorStop(0.8, `rgba(${PLS_MAG_RGB},${0.16 * disc * blink})`); g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g; circle(ctx, 0, 0, R); ctx.fill();
      ctx.strokeStyle = `rgba(255,255,255,${0.6 * disc})`; ctx.lineWidth = 3; circle(ctx, 0, 0, R * 0.62); ctx.stroke();
    }
    ctx.restore();
  },
};
// o ponto branco: o corpo dela some na luz (na frente de tudo)
FXD.plsBurstCore = {
  layer: 'front', life: 6,
  draw(ctx, e, age, env) {
    const M = env.M, c = M && M.cine;
    if (!c || c.id !== 'plsBurst') { e.life = age; return; }
    const f = c.f + (env.alpha || 0), A = M.fighters[c.a];
    const k = clamp((f - 200) / 30, 0, 1) * (1 - clamp((f - PLS_X_FINAL - 4) / 14, 0, 1));
    if (k <= 0.01) return;
    const x = A.x, y = A.y - 100, R = lerp(160, 26, clamp((f - 226) / 20, 0, 1));
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(x, y, 0, x, y, R * 2);
    g.addColorStop(0, `rgba(255,255,255,${k})`); g.addColorStop(0.3, `rgba(255,255,255,${0.85 * k})`); g.addColorStop(1, `rgba(${PLS_CYAN_RGB},0)`);
    ctx.fillStyle = g; circle(ctx, x, y, R * 2); ctx.fill();
    ctx.restore();
    ctx.fillStyle = `rgba(255,255,255,${k})`; circle(ctx, x, y, R * 0.35); ctx.fill();
  },
};
// o último feixe, largo, atravessando a tela
FXD.plsWideBeam = {
  layer: 'front', life: 0.7,
  draw(ctx, e, age) {
    const k = age / e.life, w = (e.w || 160) * (k < 0.15 ? Ease.o(k / 0.15) : 1 - Ease.i2((k - 0.15) / 0.85)), f = e.face || 1;
    const x0 = e.x, x1 = e.x + f * 2600, y = e.y;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = `rgba(${PLS_CYAN_RGB},${0.5 * (1 - k)})`; ctx.fillRect(Math.min(x0, x1), y - w, Math.abs(x1 - x0), w * 2);
    ctx.fillStyle = `rgba(${PLS_MAG_RGB},${0.35 * (1 - k)})`; ctx.fillRect(Math.min(x0, x1), y - w * 0.7, Math.abs(x1 - x0), w * 1.4);
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = `rgba(255,255,255,${1 - k * 0.6})`; ctx.fillRect(Math.min(x0, x1), y - w * 0.35, Math.abs(x1 - x0), w * 0.7);
    ctx.restore();
  },
};

Object.assign(FXP.events, {
  plsBurstOn(e) {
    Effects.spawn('plsBurstScene', { life: 6, slot: e.slot });
    Effects.spawn('plsBurstCore', { life: 6, slot: e.slot });
  },
});

Object.assign(Supreme.extra, {
  // fecha os braços: a música abaixa e o tique começa a correr
  plsXWind(e, G, A, D, av) {
    if (typeof Music !== 'undefined') Music.duck(0.2, 0.5);
    Sound.sfx('plsXWind', 1);
    if (av && av.extra) av.extra.heat = 1;
    if (plsK()) Kairos.grade({ sat: 0.7, tint: [0.9, 1.0, 1.15], contrast: 1.1 }, 2, 0.8);
    void D;
  },
  plsXSpin(e, G, A) {
    Sound.sfx('plsSpinUp', 1);
    for (let i = 0; i < 3; i++) Effects.spawn('ring', { p: [A.x, A.y - 100], r0: 200 - i * 50, r1: 10, w: 3, color: PLS_GLOW_RGB, life: 0.3 + i * 0.05 });
    if (plsK()) Kairos.shot({ dur: 1, zoom: [[0, 0], [1, 0.08]] }, { dir: A.face });
  },
  plsXDisc(e, G, A) {
    Sound.sfx('plsMagnetar', 0.8);
    if (plsK()) { Kairos.bloom(0.6, 0.6); Kairos.light(A.x, A.y - 100, [120, 210, 255], 700, 2.6, 0.6); }
  },
  // cada varrida: o palco pisca com ela (luz curta, sem flash de tela cheia)
  plsXStrobe(e, G, A, D) {
    Sound.sfx('plsXStrobe', 0.8);
    Effects.spawn('plsStreak', { p: [D.x, D.y - 100], a: (e.f || 0) * 0.7, len: 420, w: 16, life: 0.16 });
    if (plsK()) { Kairos.bloom(0.35, 0.14); Kairos.light(D.x, D.y - 100, [255, 255, 255], 360, 0.14, 0.7); }
    ScreenFX.doFlash(0.1, '200,240,255');
  },
  // o corpo vira um ponto branco: o som some
  plsXPoint(e, G, A) {
    if (typeof Music !== 'undefined') Music.duck(0.02, 0.2);
    Sound.sfx('plsXPoint', 1);
    if (plsK()) Kairos.ramp(0.6, 0.35);
    void A;
  },
  plsXCharge(e, G, A) {
    for (let i = 0; i < 4; i++) Effects.spawn('ring', { p: [A.x, A.y - 100], r0: 260 - i * 50, r1: 6, w: 4, color: i % 2 ? PLS_MAG_RGB : PLS_CYAN_RGB, life: 0.2 + i * 0.03 });
    Sound.sfx('plsSpinUp', 0.8);
  },
  // o último feixe: largo, a tela inteira
  plsXBeam(e, G, A, D) {
    Sound.sfx('plsXBeam', 1); Sound.sfx('boom', 0.6);
    Effects.spawn('plsWideBeam', { x: A.x, y: A.y - 100, face: Math.sign(D.x - A.x) || A.face, w: 150 });
    if (plsK()) { Kairos.impactFrame(2, { ink: [16, 22, 34], paper: [200, 240, 255] }); Kairos.chroma(0.8, 0.5); Kairos.shot('final', { dir: A.face }); }
    Camera.shake(24, 0.6);
  },
  plsXSettle(e, G, A) {
    if (typeof Music !== 'undefined') Music.duck(1, 1.2);
    if (plsK()) Kairos.grade({ sat: 1, tint: [1, 1, 1], contrast: 1 }, 1, 0.8);
    Sound.sfx('plsBell', 0.6);
    plsDust(A.x, 4, 160);
  },
});
