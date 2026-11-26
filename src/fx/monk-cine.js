// Monge da Gravidade — o supremo: O MUNDO FORA DO PRUMO. Ele crava o Ferro do Templo no chão (o mala vira um fio de
// luz esticado) e gira o mala como manivela: o "baixo" do rival muda quatro vezes. A cena mostra para onde é o baixo:
// um campo de fios de prumo finos, todos caindo para o lado novo, e o fio grosso do rival, que sai do umbigo e aponta a
// parede de trás, depois a diagonal até a palma, depois a outra parede, e por fim volta ao chão, triplicado. A câmera
// gira (dutch) até 9° e volta a 0 no pisão final. Só apresentação: o roteiro está em moves/monk-special.js
// (CINE.grvWorld).
'use strict';

const grvCineOn = M => M && M.cine && M.cine.id === 'grvWorld';
const grvCineF = env => env.M.cine.f + (env.alpha || 0);
// a direção do baixo do rival, no quadro f da cena (ângulo em radianos, 0 = para a direita, π/2 = para baixo)
function grvXDown(M, f) {
  const fa = M.cine.face;
  const back = fa > 0 ? 0 : Math.PI, front = fa > 0 ? Math.PI : 0, diag = fa > 0 ? Math.PI * 0.82 : Math.PI * 0.18;
  if (f < 24) return Math.PI / 2;
  if (f < 70) return back;
  if (f < 110) return diag;
  if (f < 170) return front;
  return Math.PI / 2;
}
const grvXAng = (a, b, u) => { let d = b - a; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU; return a + d * u; };
// o baixo suaviza entre as fases (8 quadros)
function grvXDownSmooth(M, f) {
  const cuts = [24, 70, 110, 170];
  for (const c of cuts) if (f >= c && f < c + 8) return grvXAng(grvXDown(M, c - 1), grvXDown(M, c), Ease.io((f - c) / 8));
  return grvXDown(M, f);
}

// a cena: o tom de chumbo, o campo de fios de prumo caindo para o baixo novo e o fio grosso do ferro ao rival
FXD.grvXScene = {
  layer: 'back', life: 7,
  draw(ctx, e, age, env) {
    const M = env.M;
    if (!grvCineOn(M)) { e.life = age; return; }
    const f = grvCineF(env), on = clamp((f - 2) / 12, 0, 1) * (1 - clamp((f - 236) / 40, 0, 1));
    if (on < 0.01) return;
    const A = M.fighters[M.cine.a], D = M.fighters[1 - M.cine.a], cx = e.cx !== undefined ? e.cx : A.x;
    const down = grvXDownSmooth(M, Math.floor(f)), dx = Math.cos(down), dy = Math.sin(down);
    const triple = f >= 170 && f < 205 ? 3 : 1;
    ctx.save(); ctx.globalAlpha = on;
    // o véu de chumbo
    ctx.fillStyle = 'rgba(28,26,34,0.42)'; ctx.fillRect(cx - 1600, -1800, 3200, 1810);
    // o campo de fios: linhas finas paralelas que correm para o baixo novo, com um prumo-fantasma na ponta
    for (let i = 0; i < 26; i++) {
      const gx = cx - 1200 + (i % 13) * 190 + (i > 12 ? 95 : 0), gy = -820 + (i > 12 ? 360 : 0);
      const run = ((f * 9 * triple + i * 53) % 260), L = 120 + 40 * triple;
      const x0 = gx + dx * run, y0 = gy + dy * run;
      ctx.strokeStyle = `rgba(${GRV_AMA_RGB},${0.28 + 0.12 * triple})`; ctx.lineWidth = 1 + 0.6 * triple;
      poly(ctx, [[x0 - dx * L, y0 - dy * L], [x0, y0]]); ctx.stroke();
      ctx.fillStyle = `rgba(${GRV_AMA_RGB},0.5)`; ctx.beginPath(); ctx.moveTo(x0 + dx * 8, y0 + dy * 8); ctx.lineTo(x0 - dy * 4, y0 + dx * 4); ctx.lineTo(x0 + dy * 4, y0 - dx * 4); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
    // o fio de luz: do ferro cravado até o rival, esticado; e o fio de prumo do rival apontando o baixo
    ctx.save(); ctx.globalAlpha = on;
    const v = typeof G !== 'undefined' && G && G.views ? G.views[D.slot] : null, S = v && v.S && v.S.hip ? v.S : null;
    const nav = S ? [lerp(S.hip[0], S.neck[0], 0.25), lerp(S.hip[1], S.neck[1], 0.25)] : [D.x, D.y - 80];
    const iron = e.iron || [A.x + M.cine.face * 96, 0];
    ctx.strokeStyle = 'rgba(255,214,236,0.85)'; ctx.lineWidth = 2.4; ctx.shadowColor = `rgba(${GRV_GLOW_RGB},0.9)`; ctx.shadowBlur = 10;
    ctx.beginPath(); ctx.moveTo(iron[0], iron[1] - 20); ctx.quadraticCurveTo(lerp(iron[0], nav[0], 0.5), Math.min(iron[1], nav[1]) - 60, nav[0], nav[1]); ctx.stroke();
    ctx.shadowBlur = 0;
    const L = 110 * triple;
    ctx.strokeStyle = `rgba(${GRV_AMA_RGB},0.95)`; ctx.lineWidth = 2 + triple;
    poly(ctx, [nav, [nav[0] + dx * L, nav[1] + dy * L]]); ctx.stroke();
    ctx.save(); ctx.translate(nav[0] + dx * L, nav[1] + dy * L); ctx.rotate(down - Math.PI / 2);
    grvFill(ctx, [[0, -2], [8, 8], [0, 20], [-8, 8]], GRV_AMA, GRV_INK, 1.5);
    ctx.restore();
    ctx.restore();
  },
};
function grvXHitFx(x, y, dir, dmg) {
  Effects.spawn('impact', { p: [x, y], size: 90, color: GRV_GLOW_RGB, spikeColor: '242,236,224', spikes: 12 });
  Effects.spawn('grvShock', { x, r0: 30, r1: 360, w: 10, life: 0.5 });
  Effects.spawn('grvShock', { x, r0: 20, r1: 240, w: 5, rgb: '168,160,146', life: 0.6 });
  grvDust(x, 22, 420);
  bloodSpray(x, y, Math.max(2, Math.round(dmg / 25)), dir);
  Decals.crack(x, 120, 10, 4);
  Camera.shake(18, 0.5);
}
Object.assign(FXP.hitTypes, { grvXHit: (x, y, dir, big, dmg) => grvXHitFx(x, y, dir, dmg) });

Object.assign(FXP.moves, {
  // o chamado: o mala inteiro acende e as contas estalam
  grvXCall(F, view) {
    const S = view.S;
    for (let i = 0; i < 3; i++) Effects.spawn('ring', { p: [lerp(S.hip[0], S.neck[0], 0.5), lerp(S.hip[1], S.neck[1], 0.5)], r0: 130 - i * 30, r1: 10, w: 3, color: GRV_GLOW_RGB, life: 0.3 + i * 0.06 });
    Sound.sfx('grvBead', 0.9, { pitch: 0.8 });
    if (view.extra) view.extra.clack = 1;
  },
});

Object.assign(FXP.events, {
  grvXSetup(e, G) {
    const A = G.M.fighters[e.slot];
    Effects.spawn('grvXScene', { cx: e.cx, iron: [e.ax + e.side * 96, 0], life: 6 });
    // o ferro fica cravado no chão: a corda vai da mão até ele (aparelho em draw-monk-rig.js)
    const v = G.views[e.slot];
    if (v && v.extra) v.extra.plant = [e.ax + e.side * 96, -46];
    void A;
  },
  grvXBonus(e) { grvTag(e.px, e.py - 120, 'PRUMO COBRADO +' + e.dmg, '#ff8cc8', 24); },
});

Object.assign(Supreme.extra, {
  // crava o ferro: o clangor, o tom chumbo com amaranto e o zoom de entrada
  grvXNail(e, G, A) {
    if (typeof Music !== 'undefined') Music.duck(0.3, 0.8);
    Sound.sfx('grvXNail', 1);
    const x = A.x + A.face * 96;
    Effects.spawn('grvShock', { x, r0: 10, r1: 200, w: 6, life: 0.4 });
    grvDust(x, 12, 300); Decals.crack(x, 70, 7, 3);
    if (grvK4()) { Kairos.grade({ sat: 0.55, tint: [1.06, 0.9, 1.0], contrast: 1.16 }, 4.2, 0.8); Kairos.shot({ dur: 0.5, zoom: [[0, 0], [0.12, 0.08], [0.5, 0.04]] }); Kairos.light(x, -40, [255, 140, 200], 300, 0.6, 0.7); }
    Camera.shake(10, 0.3);
  },
  // a manivela: o baixo vira a parede de trás — a câmera gira até 9°
  grvXTurn(e, G, A) {
    Sound.sfx('grvXTurn', 1);
    if (grvK4()) Kairos.shot({ dur: 1.4, dutch: [[0, 0], [0.4, 9 * A.face], [1.2, 8 * A.face], [1.4, 6 * A.face]] });
  },
  // a diagonal: escorrega pela rampa invisível
  grvXDiag(e, G, A) {
    Sound.sfx('grvXDiag', 1);
    if (grvK4()) Kairos.shot({ dur: 0.9, dutch: [[0, 6 * A.face], [0.3, -5 * A.face], [0.9, -4 * A.face]] });
  },
  // a outra parede: cruza por cima dele
  grvXCross(e, G, A, D) {
    Sound.sfx('grvXCross', 1);
    Effects.spawn('speedlines', { dir: -A.face, life: 0.4, n: 12, alpha: 0.35 });
    if (grvK4()) { Kairos.shot({ dur: 1, dutch: [[0, -4 * A.face], [0.4, -9 * A.face], [1, -7 * A.face]] }); Kairos.blur(D.x, D.y - 100, 0.3, 0.3); }
  },
  // o baixo volta ao chão, triplicado: ele despenca; o dutch volta a 0
  grvXDrop(e, G, A, D) {
    Sound.sfx('grvXDrop', 1);
    Effects.spawn('speedlines', { dir: 0, vertical: true, life: 0.4, n: 14, alpha: 0.4 });
    if (grvK4()) { Kairos.shot({ dur: 0.5, dutch: [[0, -6 * A.face], [0.5, 0]] }); Kairos.ramp(0.5, 0.3); }
    void D;
  },
  // o pisão de zhenjiao no instante do impacto
  grvXCrash(e, G, A, D) {
    ScreenFX.doFlash(0.4, '255,214,236');
    if (grvK4()) { Kairos.impactFrame(3, { ink: [18, 12, 20], paper: [236, 226, 230] }); Kairos.shot('final', { dir: A.face }); Kairos.wave(D.x, -20, { amp: 45, r: 520, life: 0.5 }); Kairos.debris('grvLead', D.x, -20, 8, { speed: 520, size: 8, spread: 260, color: 0x3a3c44, life: 1.2 }); }
  },
  // o ferro volta à ponta do mala; a saia pesada balança e para
  grvXSettle(e, G, A) {
    if (typeof Music !== 'undefined') Music.duck(1, 1.2);
    if (grvK4()) Kairos.grade({ sat: 1, tint: [1, 1, 1], contrast: 1 }, 1, 0.8);
    Sound.sfx('grvXSettle', 1);
    grvDust(A.x, 6, 160);
  },
});
