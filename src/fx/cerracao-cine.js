// Monge Feiticeiro da Névoa — supremo CERRAÇÃO TOTAL. O turíbulo em roda pega o rival; ele ergue o turíbulo e a névoa
// inunda o palco inteiro (a luz esfria: Kairos.grade), um mar baixo de névoa com o selo enorme no chão. Da névoa saem
// três mãos que agarram e erguem o rival, duas serpentes que se enrolam e apertam, cinco garças que mergulham através
// dele; ele se desfaz e reaparece nas costas do rival, e a névoa inteira se condensa numa serpente de incenso que desaba
// do alto. Só apresentação: o roteiro, as posições e os danos estão em moves/cerracao-special.js (CINE.crrShroud); aqui
// o quadro da cena vem de M.cine.f.
'use strict';

const crrCineOn = M => M && M.cine && M.cine.id === 'crrShroud';
const crrCineF = (env, age) => (env && crrCineOn(env.M) ? env.M.cine.f + (env.alpha || 0) : age * 60);
const crrCineVictim = env => (env && crrCineOn(env.M) ? env.M.fighters[1 - env.M.cine.a] : null);
const crrCineCaster = env => (env && crrCineOn(env.M) ? env.M.fighters[env.M.cine.a] : null);
const CRR_XHAND_F = [70, 84, 98], CRR_XSNAKE_F = [124, 150], CRR_XHERON_F = [178, 184, 190, 196, 202];

// o mar de névoa: de 20 a 50 sobe até 170 de altura; fica até 280 e some até 296. Desenhado em faixas kasumi, como os
// bancos (a mesma névoa, no palco inteiro)
function crrXFloodK(f) { return clamp((f - 20) / 30, 0, 1) * (1 - clamp((f - 280) / 16, 0, 1)); }
function crrXFloodBands(ctx, cx, f, k, front) {
  const rows = front ? [[-10, 12, 0.6]] : [[-26, 30, 1], [-78, 26, 0.95], [-124, 22, 0.9], [-164, 18, 0.8]];
  rows.forEach(([y, hh, a], j) => {
    const up = Ease.o(clamp(k * 1.3 - j * 0.12, 0, 1));
    if (up <= 0) return;
    for (let i = -4; i <= 4; i++) {
      const w = 210 - j * 18, x = cx + i * (w * 2 + 30) + ((j % 2) ? w : 0) + Math.sin(f * 0.012 + i * 1.3 + j) * 30;
      crrKasumi(ctx, x, y * up, w, hh, f, i * 3.1 + j * 7, a * k * (front ? 0.7 : 1), front);
    }
  });
}
FXD.crrXScene = {
  layer: 'back', life: 5.4,
  draw(ctx, e, age, env) {
    const f = crrCineF(env, age), done = env && env.M && !crrCineOn(env.M) && age > 0.3;
    if (done) return;
    const k = crrXFloodK(f), cx = e.cx;
    if (k <= 0) return;
    // o céu fecha: um véu frio de cima para baixo
    ctx.save();
    const g = ctx.createLinearGradient(0, -900, 0, 0);
    g.addColorStop(0, `rgba(36,44,64,${0.7 * k})`); g.addColorStop(1, `rgba(70,82,110,${0.3 * k})`);
    ctx.fillStyle = g; ctx.fillRect(cx - 1600, -1100, 3200, 1110);
    // o selo enorme no chão
    ctx.save(); ctx.translate(cx, 2); ctx.scale(1, 0.14); ctx.globalAlpha = k;
    ctx.lineWidth = 12; ctx.strokeStyle = 'rgba(13,16,19,0.75)'; circle(ctx, 0, 0, 520); ctx.stroke();
    ctx.lineWidth = 5; ctx.strokeStyle = `rgba(${CRR_MARK_RGB},0.9)`; circle(ctx, 0, 0, 520); ctx.stroke();
    ctx.lineWidth = 3; circle(ctx, 0, 0, 380); ctx.stroke();
    ctx.restore();
    // o mar de névoa
    ctx.globalAlpha = 1;
    crrXFloodBands(ctx, cx, f, k, false);
    ctx.restore();
  },
};
FXD.crrXFront = {
  layer: 'front', life: 5.4,
  draw(ctx, e, age, env) {
    const f = crrCineF(env, age), D = crrCineVictim(env), A = crrCineCaster(env);
    if (env && env.M && !crrCineOn(env.M) && age > 0.3) return;
    const vx = D ? D.x : e.cx, vy = D ? D.y : -100, t = f;
    // a névoa baixa na frente das canelas
    const k = crrXFloodK(f);
    if (k > 0) crrXFloodBands(ctx, e.cx, f, k, true);
    // as três mãos: sobem da névoa em volta dele e o erguem; seguram até as serpentes
    CRR_XHAND_F.forEach((hf, i) => {
      const a = f - (hf - 8);
      if (a < 0 || f > 126) return;
      const off = [-70, 70, 0][i], up = Ease.o(clamp(a / 6, 0, 1)), fade = 1 - clamp((f - 116) / 10, 0, 1);
      const reach = Math.max(40, -vy + 40 + (i === 2 ? 90 : 30));
      crrDrawHand(ctx, vx + off * (1 - up * 0.45), 0, reach * up, a < 6 ? 1 : 0, off ? -Math.sign(off) : (e.side || 1), fade, t + i * 11, 1.3);
    });
    // as duas serpentes: se enrolam em volta dele, a segunda por cima da primeira
    CRR_XSNAKE_F.forEach((sf, i) => {
      const a = f - (sf - 10);
      if (a < 0 || f > 172) return;
      const kk = clamp(a / 8, 0, 1) * (1 - clamp((f - 164) / 8, 0, 1));
      const H = crrHelix(vx, vy + 20, vy - 200 - i * 40, 60 - i * 8, 2.2, t * 0.16 + i * Math.PI, 26);
      crrCoilDraw(ctx, H, 22 - i * 3, kk, t);
    });
    // as cinco garças: mergulham através dele, alternando o lado
    CRR_XHERON_F.forEach((hf, i) => {
      const u = (f - (hf - 10)) / 16;
      if (u < 0 || u > 1) return;
      const side = i % 2 ? -1 : 1, x = vx + side * lerp(360, -260, u), y = lerp(-520, vy - 20, Math.min(1, u * 1.3)) + Math.max(0, u - 0.75) * 300;
      crrDrawHeron(ctx, x, y, Math.atan2(lerp(560, 120, u), -side * 620), 130, 0.5 + 0.5 * Math.sin(t * 0.9 + i), Math.sin(Math.PI * u), t + i * 13);
    });
    // a serpente de incenso: a névoa inteira se condensa numa serpente que dá uma volta no alto, sobre o rival, e desaba
    // das costas dele (o lado de onde o monge reaparece)
    if (f >= 222 && f <= 272) {
      const side = A ? Math.sign(A.x - vx) || 1 : 1, appear = clamp((f - 222) / 10, 0, 1), fade = 1 - clamp((f - 258) / 14, 0, 1);
      const at = g => {
        const loop = (g - 222) * 0.13, dive = Ease.i2(clamp((g - 238) / 12, 0, 1));
        const hx = vx + side * 170 * Math.cos(loop), hy = -250 + 50 * Math.sin(loop);
        return [lerp(hx, vx + side * 12, dive), lerp(hy, vy - 50, dive)];
      };
      const pts = [];
      for (let i = 14; i >= 0; i--) pts.push(at(Math.max(222, f - i * 2.2)));
      const k2 = appear * fade, head = pts[pts.length - 1];
      crrGlow(ctx, head, 140, 0.55 * k2, CRR_MARK_RGB);
      crrDrawSerpent(ctx, pts, 52, k2, t, undefined, 0.35 + 0.5 * clamp((f - 238) / 10, 0, 1));
    }
  },
};

// o golpe final: a serpente de incenso desaba
function crrXHit(x, y, dir, dmg) {
  crrHitCore(x, y, dir, dmg, 2.2, 2);
  crrMistFx(x, y, 110, { n: 10, alpha: 0.6, life: 0.9, rise: 60 });
  crrSmokeFx(x, -4, { n: 12, h: 360, w: 240, life: 1.2, lw: 14 });
  Effects.spawn('crrRipple', { x, r1: 520, w: 10, rings: 4, life: 0.8 });
  crrEmberFx(x, y, 24, { speed: 620, spread: 300, size: 3.4 });
  if (crrK4()) { Kairos.wave(x, y, { amp: 40, r: 600, life: 0.5 }); Kairos.bloom(0.6, 0.5); }
  Camera.shake(16, 0.45);
}
Object.assign(FXP.hitTypes, { crrXHit: (x, y, dir, big, dmg) => crrXHit(x, y, dir, dmg) });

Object.assign(FXP.moves, {
  // chama o supremo: as marcas acendem e o turíbulo solta um anel de fumaça
  crrXCall(F, view) {
    const p = crrCenserOf(view);
    Effects.spawn('ring', { p: p.slice(), r0: 10, r1: 120, w: 6, color: CRR_MARK_RGB, life: 0.35 });
    crrSmokeFx(p[0], p[1], { n: 5, h: 140, w: 40, life: 0.9 });
  },
});
Object.assign(FXP.events, {
  crrXSetup(e) {
    Effects.spawn('crrXScene', { life: 5.4, cx: e.cx, side: e.side });
    Effects.spawn('crrXFront', { life: 5.4, cx: e.cx, side: e.side });
  },
  crrXFogBonus(e) { crrTagFx(e.px, e.py - 80, '+' + e.dmg, '#d6defa', 26); },
});

// o registro das falas do supremo: protegido contra o Supreme que ainda não existe (TDZ quando supreme.js falha ao
// carregar; `typeof` de const em TDZ também lança erro)
function crrSupremeExtra() {
  try { return Supreme && Supreme.extra ? Supreme.extra : null; } catch (err) { console.error('cerracao-cine: Supreme indisponível', err && err.message); return null; }
}
const CRR_SUPREME_EXTRA = crrSupremeExtra();
if (CRR_SUPREME_EXTRA) Object.assign(CRR_SUPREME_EXTRA, {
  // a névoa inunda o palco
  crrXFlood(e, G, A) {
    if (typeof Music !== 'undefined') Music.duck(0.3, 0.8);
    Sound.sfx('crrXFlood', 1);
    crrSmokeFx(A.x, A.y - 120, { n: 10, h: 300, w: 120, life: 1.4, lw: 14 });
  },
  crrXGrade() { if (crrK4()) Kairos.grade({ sat: 0.65, tint: [0.88, 0.94, 1.08], contrast: 1.05 }, 4.2, 0.8); },
  crrXHand(e, G, A, D) { Sound.sfx('crrGrasp', 0.9); Effects.spawn('crrRipple', { x: D.x, r1: 140, w: 6, rings: 2 }); },
  crrXSnake(e, G, A, D) { Sound.sfx('crrHiss', 1); crrMistFx(D.x, D.y - 100, 80, { alpha: 0.7 }); if (crrK4()) Kairos.shot('bump', { dir: 1 }); },
  crrXHerons(e, G, A, D) { Sound.sfx('crrWing', 1); Effects.spawn('crrFeathers', { x: D.x, y: D.y - 160, n: 14, speed: 320, seed: 9 }); },
  crrXVanish(e, G, A) { Sound.sfx('crrVanish', 1); crrMistFx(A.x, A.y - 90, 90, { n: 10, alpha: 0.9, life: 0.8 }); },
  crrXDragon(e, G, A, D) { Sound.sfx('crrXDragon', 1); if (crrK4()) Kairos.shot('slam', { dir: A.face }); void D; },
  crrXCrash(e, G, A) {
    Sound.sfx('crrXCrash', 1);
    ScreenFX.doFlash(0.4, '214,222,242');
    if (crrK4()) { Kairos.impactFrame(3, { ink: [13, 16, 19], paper: [212, 220, 240] }); Kairos.shot('final', { dir: A.face }); }
  },
  crrXClear() {
    if (typeof Music !== 'undefined') Music.duck(1, 1.2);
    if (crrK4()) Kairos.grade({ sat: 1, tint: [1, 1, 1], contrast: 1 }, 1, 0.8);
  },
});
