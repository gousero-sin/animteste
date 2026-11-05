// Efeitos do supremo do Rōnin da Lâmina Longa (Mil Lâminas do Rōnin): o rōnin some num borrão, a
// tela escurece e dezenas de arcos brancos cruzam o oponente de todos os lados (cada um com sangue,
// pétalas e uma marca nova no corpo); ele reaparece do outro lado numa nuvem de poeira, embainha
// devagar e, no clique da bainha, todas as marcas florescem e o oponente explode em sangue e cortes.
'use strict';

// cruz de cortes: dois ou três arcos brancos atravessando um ponto, em ângulos diferentes
FXD.rnCross = {
  life: 0.28,
  draw(ctx, e, age) {
    const k = age / e.life, rr = rng(e.seed), n = e.n || 2;
    ctx.save();
    ctx.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      const a = e.ang + i * (Math.PI / n) + (rr() - 0.5) * 0.4, L = (e.r || 240) * (0.8 + rr() * 0.5);
      const g = Ease.o(Math.min(1, age / 0.06 + i * 0.1));
      const x0 = e.p[0] - Math.cos(a) * L, y0 = e.p[1] - Math.sin(a) * L * 0.7;
      const x1 = lerp(x0, e.p[0] + Math.cos(a) * L, g), y1 = lerp(y0, e.p[1] + Math.sin(a) * L * 0.7, g);
      ctx.strokeStyle = `rgba(${RN_RGB},${0.5 * (1 - k)})`; ctx.lineWidth = 10 * (1 - k) + 1;
      poly(ctx, [[x0, y0], [x1, y1]]); ctx.stroke();
      ctx.strokeStyle = `rgba(255,255,255,${1 - k})`; ctx.lineWidth = 3.5 * (1 - k) + 0.6;
      poly(ctx, [[x0, y0], [x1, y1]]); ctx.stroke();
    }
    ctx.restore();
  },
};

Object.assign(Supreme.extra, {
  // o rōnin some: um borrão de afterimages e a tela escurece de vez
  rnVanish(e, G, A, D, av) {
    const S = av.S;
    Effects.spawn('speedlines', { dir: A.face, life: 0.35, n: 26, alpha: 0.6 });
    for (let i = 0; i < 4; i++) Effects.spawn('rnLine', { a: [S.hip[0] - A.face * 40, S.hip[1] - 60 + i * 30], b: [S.hip[0] + A.face * 420, S.hip[1] - 80 + i * 28], life: 0.3, color: '255,255,255' });
    rnPetals(A.x, -100, 14, A.face > 0 ? 0 : 180, 80, 500);
    ScreenFX.darkTarget = 0.88;
    Sound.sfx('draw', 1); Sound.sfx('dash', 0.9);
    av.hist.length = 0;
  },
  // cada corte: a cruz branca atravessa o oponente, sangue, pétalas e o assobio do aço
  rnSlashX(e, G, A, D) {
    const ang = Math.random() * Math.PI, cx = D.x, cy = D.y - 110;
    // cada corte da cinemática também deixa uma marca (elas todas florescem no clique final)
    const W = rnWoundsOf(G.views[D.slot], G.M, A.slot, D.slot);
    rnLastCut = { x: cx + (Math.random() - 0.5) * 50, y: cy + (Math.random() - 0.5) * 90, t: Effects.time };
    if (W.marks.length < 16) rnWoundAdd(W, 1, Math.random);
    Effects.spawn('rnCross', { p: [cx + (Math.random() - 0.5) * 60, cy + (Math.random() - 0.5) * 80], ang, n: 2 + (Math.random() < 0.4 ? 1 : 0), r: 230, life: 0.28 });
    bloodSpray(cx, cy - 20 + Math.random() * 40, 5, Math.random() < 0.5 ? 1 : -1, 560, 160);
    rnPetals(cx, cy, 3, -90, 360, 300);
    Sound.sfx('iaiCut', 0.6 + Math.random() * 0.3);
    Camera.shake(3, 0.12);
  },
  // reaparece do outro lado: poeira, linhas e o baque do pouso
  rnAppear(e, G, A, D, av) {
    Particles.burst(PT.DUST, A.x, -4, 12, { dir: -90, spread: 170, speed: 300, size: 14, life: 0.6, alpha: 0.35, grow: 1.6, drag: 3, rgb: DUST_RGB });
    Effects.spawn('speedlines', { dir: -A.face, life: 0.3, n: 18, alpha: 0.5 });
    Effects.spawn('ring', { p: [A.x, -4], r0: 10, r1: 150, squash: 0.18, w: 5, color: '255,255,255', life: 0.35 });
    rnPetals(A.x, -40, 10, -90, 160, 360);
    ScreenFX.darkTarget = 0.6;
    Sound.sfx('land', 0.8); Sound.sfx('whoosh', 0.7, { pitch: 0.8 });
    av.hist.length = 0; av.Sprev = null;
  },
  // o noto: a lâmina deslizando devagar para dentro da bainha
  rnNoto() { Sound.sfx('sheath', 1); ScreenFX.darkTarget = 0.75; },
  // o clique da bainha: um instante de silêncio e a tela branca
  rnClick(e, G, A) {
    Sound.sfx('sheathClick', 1);
    ScreenFX.doFlash(0.3, '255,255,255');
    void A;
  },
  // o oponente explode em sangue e cortes
  rnBurst(e, G, A, D) {
    const x = D.x, y = D.y - 110;
    const W = Effects.list.find(w => w.type === 'rnWounds' && w.view === G.views[D.slot] && w.owner === A.slot);
    if (W && W.marks.length) FXP.events.rnBloomed({ slot: A.slot, target: D.slot, n: W.marks.length }, G);
    for (let i = 0; i < 6; i++) Effects.spawn('rnCross', { p: [x + (Math.random() - 0.5) * 80, y + (Math.random() - 0.5) * 120], ang: Math.random() * Math.PI, n: 2, r: 300, life: 0.4 });
    for (let i = 0; i < 4; i++) bloodSpray(x, y - 40 + i * 30, 12, i % 2 ? 1 : -1, 820, 180);
    rnPetals(x, y, 30, -90, 360, 520);
    Effects.spawn('ring', { p: [x, y], r0: 20, r1: 360, w: 10, color: RN_RGB, life: 0.5 });
    Decals.scorch(x, 150, '60,4,12', 0.7);
    ScreenFX.doInvert(3);
    Camera.shake(18, 0.5);
    Sound.sfx('cutBig', 1); Sound.sfx('bloodBurst', 1);
  },
});
