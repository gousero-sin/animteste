// Supremo da Magistrada dos Éditos: TRIBUNAL DO CHIFRE ÚNICO. O gongo escurece as bordas do palco; as placas 肅靜 e 迴避 descem
// nas hastes dos dois lados; duas filas de varas de água e fogo batem o chão em cadência; o réu é posto de joelhos; as talas
// cravam em volta dele; no silêncio os Autos sobem do chão; atrás dela o xiezhi abre os olhos e, quando o bloco bate, a fera
// atravessa a tela e chifra. Só apresentação: o roteiro de posições e danos está em moves/edict-special.js (CINE.edtTrial).
'use strict';

const EDT_XS_SLIPS = 6;

if (typeof Kairos !== 'undefined' && Kairos.defineKind) {
  Kairos.defineKind('edtSlipBit', T => new T.BoxGeometry(0.22, 1, 0.06));
}

// quadro da cinemática (com a fração entre quadros) ou null se não for a dela
function edtCineF(env) {
  const M = env.M, c = M && M.cine;
  return c && c.id === 'edtTrial' ? c.f + (env.alpha || 0) : null;
}

// a sala do tribunal: placas nas hastes, as filas de varas, as talas cravadas, os Autos no ar e a fera
FXD.edtTrialScene = {
  layer: 'back', life: 7,
  draw(ctx, e, age, env) {
    const f = edtCineF(env);
    if (f === null) { e.life = age; return; }
    const M = env.M, c = M.cine, A = M.fighters[c.a], D = M.fighters[1 - c.a], face = A.face || 1;
    const cx = lerp(A.x, D.x, 0.5), settle = clamp((f - 300) / 24, 0, 1);
    // placas nas hastes, dos dois lados
    const down = clamp((f - 24) / 18, 0, 1) * (1 - settle);
    if (down > 0) {
      for (const [sgn, gl] of [[-1, '肅靜'], [1, '迴避']]) {
        for (let j = 0; j < 2; j++) {
          const x = cx + sgn * (300 + j * 70), y = lerp(-900, -300 + j * 20, Ease.o(down));
          ctx.strokeStyle = EDT_LINE; ctx.lineWidth = 8; poly(ctx, [[x, 0], [x, y]]); ctx.stroke();
          ctx.strokeStyle = EDT_RED; ctx.lineWidth = 4.6; poly(ctx, [[x, 0], [x, y]]); ctx.stroke();
          edtPlaque(ctx, x, y - 60, 56, 136, gl, null, { gold: j === 1 });
        }
      }
    }
    // as filas de varas: batem o chão em cadência (uma batida a cada 16 quadros)
    const run = clamp((f - 50) / 10, 0, 1) * (1 - settle);
    if (run > 0) {
      ctx.globalAlpha = run;
      const beat = ((f - 50) % 16) / 16;
      for (const sgn of [-1, 1]) for (let i = 0; i < 5; i++) {
        const x = cx + sgn * (230 + i * 30), lift = beat < 0.3 ? 1 - beat / 0.3 : (beat - 0.3) / 0.7;
        const tilt = sgn * (0.18 + lift * 0.25), top = [x + Math.sin(tilt) * 220, -Math.cos(tilt) * 220 - 4 - lift * 30];
        ctx.lineCap = 'round';
        ctx.strokeStyle = EDT_LINE; ctx.lineWidth = 10; poly(ctx, [[x, -4 - lift * 30], top]); ctx.stroke();
        ctx.strokeStyle = '#1d1b20'; ctx.lineWidth = 6; poly(ctx, [[x, -4 - lift * 30], [lerp(x, top[0], 0.5), lerp(-4 - lift * 30, top[1], 0.5)]]); ctx.stroke();
        ctx.strokeStyle = EDT_RED; poly(ctx, [[lerp(x, top[0], 0.5), lerp(-4 - lift * 30, top[1], 0.5)], top]); ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
    // as talas cravadas em volta do réu (duas por arremesso)
    for (let i = 0; i < EDT_XS_SLIPS; i++) {
      const at = 124 + (i >> 1) * 12;
      if (f < at) continue;
      const fade = f > 300 ? clamp(1 - (f - 300) / 20, 0, 1) : 1, sgn = i % 2 ? 1 : -1;
      edtSlipDraw(ctx, D.x + sgn * (40 + (i >> 1) * 26), 2, -Math.PI / 2 + sgn * (0.2 + (i >> 1) * 0.08), 56, 8, fade);
    }
    // a leitura: os Autos sobem do chão e ficam no ar acima do réu
    const n = e.n || 0, read = clamp((f - 176) / 16, 0, 1) * (f < 262 ? 1 : clamp(1 - (f - 262) / 6, 0, 1));
    for (let i = 0; i < n && read > 0; i++) {
      const x = D.x + (i - (n - 1) / 2) * 34, y = lerp(0, -260 - Math.sin(age * 3 + i) * 8, Ease.o(read));
      edtSlipDraw(ctx, x, y + 30, -Math.PI / 2, 60, 9);
    }
    // o xiezhi: atrás dela de olhos fechados, abre os olhos e atravessa a tela
    const beast = clamp((f - 206) / 14, 0, 1);
    if (beast > 0 && f < 290) {
      const charge = clamp((f - 246) / 14, 0, 1), eyes = clamp((f - 214) / 12, 0, 1);
      const x = lerp(A.x - face * 180, D.x + face * 420, Ease.i2(charge)), y = -charge * (1 - charge) * 160;
      ctx.globalAlpha = beast * (f > 270 ? clamp(1 - (f - 270) / 20, 0, 1) : 1);
      edtBeastDraw(ctx, x, y, 1.25 + charge * 0.3, face, { eyes, t: age });
      ctx.globalAlpha = 1;
    }
  },
};
// as bordas escuras do gongo (desenho próprio, sem depender do Kairos) e o quadro preto e ouro da chifrada
FXD.edtTrialDark = {
  layer: 'screen', life: 7,
  draw(ctx, e, age, env) {
    const f = edtCineF(env);
    if (f === null) { e.life = age; return; }
    const W = ctx.canvas.width, H = ctx.canvas.height, k = clamp(f / 20, 0, 1) * (1 - clamp((f - 300) / 30, 0, 1));
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const g = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.32, W / 2, H / 2, Math.max(W, H) * 0.7);
    g.addColorStop(0, 'rgba(10,8,12,0)'); g.addColorStop(1, `rgba(10,8,12,${0.82 * k})`);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // o silêncio da leitura: faixas de cinema
    const bars = clamp((f - 176) / 8, 0, 1) * (1 - clamp((f - 246) / 4, 0, 1));
    if (bars > 0) { ctx.fillStyle = '#0a080c'; ctx.fillRect(0, 0, W, H * 0.09 * bars); ctx.fillRect(0, H - H * 0.09 * bars, W, H * 0.09 * bars); }
    // a chifrada: um quadro de tinta e ouro
    if (f >= 256 && f < 264) {
      ctx.fillStyle = f < 260 ? 'rgba(233,205,140,0.9)' : 'rgba(14,12,16,0.85)'; ctx.fillRect(0, 0, W, H);
      ctx.font = `900 ${Math.round(H * 0.36)}px ${EDT_CJK}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = f < 260 ? EDT_INK : EDT_GOLD; ctx.fillText('判', W / 2, H / 2);
    }
  },
};

Object.assign(FXP.events, {
  // a cinemática abriu: a sala inteira entra em cena
  edtTrialOpen(e) {
    Effects.spawn('edtTrialScene', { n: e.n || 0, life: 7 });
    Effects.spawn('edtTrialDark', { life: 7, layer: 'screen' });
  },
});

Object.assign(Supreme.extra, {
  edtXGong(e, G, A) {
    Sound.sfx('edtGong', 1);
    if (typeof Music !== 'undefined') Music.duck(0.2, 0.5);
    if (edtK()) { Kairos.grade({ sat: 0.55, tint: [1.08, 0.98, 0.84], contrast: 1.18 }, 5.4, 0.9); Kairos.shot({ dur: 0.6, zoom: [[0, 0], [0.6, 0.06]] }, { dir: A.face }); }
    Effects.spawn('ring', { p: [A.x, A.y - 120], r0: 20, r1: 420, w: 8, color: EDT_RGB_GOLD, life: 0.6 });
  },
  edtXBoards(e, G, A, D) { Sound.sfx('edtProclaim', 1); edtDust(lerp(A.x, D.x, 0.5) - 400, 5); edtDust(lerp(A.x, D.x, 0.5) + 400, 5); },
  edtXRunners(e, G, A) { Sound.sfx('edtChant', 1); Camera.shake(4, 0.6); void A; },
  edtXKneel(e, G, A, D) {
    Sound.sfx('edtStaffH', 1); edtDust(D.x, 8, 300); Decals.crack(D.x, 40, 4, 2);
    Effects.spawn('edtTag', { p: [D.x, D.y - 260], text: 'DE JOELHOS', glyph: '跪', gsize: 54, size: 26, life: 1.1 });
  },
  edtXSlips(e, G, A) {
    Sound.sfx('edtSlipThrow', 1);
    if (edtK()) Kairos.debris('edtSlipBit', A.x, A.y - 110, 6, { dir: -60, spread: 60, speed: 700, size: 12, life: 1.2, color: 0xefe9da, grav: 1600 });
  },
  edtXRead(e, G, A, D) {
    if (typeof Music !== 'undefined') Music.duck(0.02, 0.3);
    Sound.sfx('edtAuto', 0.6);
    const n = edtAutosOf(D);
    Effects.spawn('edtTag', { p: [D.x, D.y - 330], text: n ? `AUTOS: ${n}  (+${n * EDT_X_K})` : 'SEM AUTOS', glyph: '錄', gsize: 50, size: 28, color: '#e9cd8c', life: 1.4 });
    if (edtK()) Kairos.ramp(0.6, 0.5);
  },
  edtXBeast(e, G, A) {
    Sound.sfx('edtXBeast', 1); Sound.sfx('edtHorn', 0.8);
    if (edtK()) Kairos.shot({ dur: 0.7, zoom: [[0, 0], [0.7, 0.1]], panY: [[0, 0], [0.7, -40]] }, { dir: A.face });
  },
  edtXGore(e, G, A, D) {
    Sound.sfx('edtXGore', 1); Sound.sfx('edtBlockHit', 1);
    if (edtK()) {
      Kairos.impactFrame(3, { ink: [14, 12, 16], paper: [233, 205, 140] });
      Kairos.wave(D.x, D.y - 110, { amp: 30, r: 900, life: 0.6 });
      Kairos.shot('final', { dir: A.face });
      Kairos.debris('plank', D.x, -10, 8, { dir: -90, spread: 120, speed: 900, size: 12, life: 1.4, color: 0x6b4423, grav: 1500 });
      Kairos.debris('edtSlipBit', D.x, -40, 10, { dir: -90, spread: 150, speed: 800, size: 10, life: 1.4, color: 0xc2352b, grav: 1500 });
    }
    edtSplinters(D.x, -40, 20, 900);
    Camera.shake(20, 0.6);
  },
  edtXSettle(e, G, A) {
    if (typeof Music !== 'undefined') Music.duck(1, 1.2);
    if (edtK()) Kairos.grade({ sat: 1, tint: [1, 1, 1], contrast: 1 }, 1, 0.8);
    Sound.sfx('edtExpire', 0.7); edtDust(A.x, 4, 180);
  },
});
