// Monge Exorcista — supremo O SELO DOS SEIS CAMINHOS. A ponteira no peito prende o rival; quatro papéis saem da fieira e
// colam nos pulsos e tornozelos dele (de pé, braços abertos); as seis argolas saem do bastão uma a uma, crescem e fecham
// nele como aros, do tornozelo ao pescoço; o cesto acende e ESTOURA O PALCO EM CLARO, em cor cheia (sem dessaturar e sem
// nanquim); a mão entra no peito e puxa a alma, os papéis dos pulsos e tornozelos voam para ela e a embrulham com os seis
// aros por fora como cinta de pacote; ele crava o vajra e bate no embrulho um talismã do tamanho de uma porta, e o 封 se
// escreve traço a traço e lacra. Sem círculo mágico e sem sino. Só apresentação: o roteiro de posições e danos está em
// moves/exorcist-special.js (CINE.xrcSeis).
'use strict';

const xrcCineOn = M => M && M.cine && M.cine.id === 'xrcSeis';
const xrcCineF = env => env.M.cine.f + (env.alpha || 0);
const XRC_X_LIMBS = ['hF', 'hB', 'fF', 'fB'];
const XRC_X_HOOPS = [0.06, 0.24, 0.42, 0.58, 0.74, 0.9];   // alturas dos aros no corpo (do tornozelo ao pescoço)

// a cena inteira segue o quadro da cinemática (os aros, o embrulho, a porta, a luz do palco)
FXD.xrcXScene = {
  layer: 'front', life: 6,
  draw(ctx, e, age, env) {
    const M = env.M;
    if (!xrcCineOn(M)) { e.life = age; return; }
    const f = xrcCineF(env), A = M.fighters[M.cine.a], D = M.fighters[1 - M.cine.a];
    const av = e.av, dv = e.dv;
    if (!av || !av.S || !dv || !dv.S) return;
    const S = dv.S, top = S.head[1] - 30, bot = Math.max(S.fF[1], S.fB[1]), cx = S.hip[0];
    // o palco em claro (170 a 250): luz morna em cor cheia, mais forte no rival
    const lit = clamp((f - 170) / 8, 0, 1) * (1 - clamp((f - 250) / 30, 0, 1));
    if (lit > 0.01) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createRadialGradient(cx, -140, 20, cx, -140, 900);
      g.addColorStop(0, `rgba(255,236,190,${0.55 * lit})`); g.addColorStop(0.5, `rgba(255,214,140,${0.25 * lit})`); g.addColorStop(1, 'rgba(255,214,140,0)');
      ctx.fillStyle = g; ctx.fillRect(cx - 1400, -1200, 2800, 1300); ctx.restore();
    }
    // os quatro papéis nos pulsos e tornozelos (20 a 190), depois voando para a alma
    const soul = f >= 186 ? xrcXSoulAt(f, av, dv) : null;
    for (let i = 0; i < 4; i++) {
      const j = S[XRC_X_LIMBS[i]], k = clamp((f - 20 - i * 4) / 12, 0, 1);
      if (k <= 0) continue;
      const from = av.S.hip, to = soul ? xrcMix(j, soul, clamp((f - 198) / 10, 0, 1)) : j;
      const p = xrcMix(from, to, Ease.o(k));
      if (f < 230) xrcFxPaper(ctx, p[0], p[1], 12, 26, soul ? (f - 198) * 0.3 + i : i * 0.7 - 1, { edge: XRC_GOLD });
    }
    // as seis argolas: saem da ponta do bastão, crescem e fecham no corpo, do tornozelo ao pescoço
    for (let i = 0; i < 6; i++) {
      const f0 = XRC_X_RINGS_AT[i] - 6, k = clamp((f - f0) / 8, 0, 1);
      if (k <= 0) continue;
      const tip = av.S.tip || av.S.hF, yy = lerp(bot, top, XRC_X_HOOPS[i]), hoop = [cx, yy];
      const target = soul && f >= 204 ? [soul[0], soul[1] + (i - 2.5) * 9] : hoop;
      const p = xrcMix(tip, target, Ease.io(k)), r = lerp(8, soul && f >= 204 ? 30 : 54, Ease.o(k));
      ctx.save(); ctx.globalAlpha = 1 - clamp((f - 258) / 14, 0, 1);
      ctx.strokeStyle = XRC_INK; ctx.lineWidth = 7; ctx.beginPath(); ctx.ellipse(p[0], p[1], r, r * (k >= 1 ? 0.24 : 1 - 0.76 * k), 0, 0, TAU); ctx.stroke();
      ctx.strokeStyle = XRC_GOLD; ctx.lineWidth = 4; ctx.stroke();
      ctx.strokeStyle = XRC_GOLD_HI; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.ellipse(p[0], p[1], r, r * (k >= 1 ? 0.24 : 1 - 0.76 * k), 0, Math.PI * 1.1, Math.PI * 1.7); ctx.stroke();
      ctx.restore();
    }
    // a alma puxada (186 em diante): a veste vazia na mão dele, depois o embrulho
    if (soul && f < 262) {
      const wrap = clamp((f - 204) / 18, 0, 1);
      xrcFxSoul(ctx, soul[0], soul[1], 0.9 * (1 - wrap * 0.3), { t: f, accent: CHARS[D.char].look.accent, alpha: 1 - wrap * 0.6 });
      if (wrap > 0) {
        ctx.save(); ctx.globalAlpha = wrap;
        xrcFill(ctx, catmullPts([[soul[0] - 26, soul[1] - 40], [soul[0] + 26, soul[1] - 40], [soul[0] + 30, soul[1] + 36], [soul[0] - 30, soul[1] + 36], [soul[0] - 26, soul[1] - 40]], 2), XRC_PAPER, XRC_INK, 2);
        for (let k = 0; k < 4; k++) { ctx.strokeStyle = XRC_VERMILION; ctx.lineWidth = 1.6; poly(ctx, [[soul[0] - 24, soul[1] - 30 + k * 20], [soul[0] + 24, soul[1] - 26 + k * 20]]); ctx.stroke(); }
        ctx.restore();
      }
    }
    // a porta (232 em diante): o talismã do tamanho de uma porta, e o 封 escrito traço a traço
    if (f >= 228 && f < 276) {
      const k = clamp((f - 228) / 6, 0, 1), p = soul || [cx, -130], H = 250 * Ease.o(k), W = 110 * Ease.o(k);
      ctx.save(); ctx.globalAlpha = 1 - clamp((f - 262) / 14, 0, 1);
      xrcFxPaper(ctx, p[0], p[1], W, H, 0, { edge: XRC_GOLD });
      ctx.restore();
      const w = clamp((f - 234) / 6, 0, 1);
      if (w > 0) { ctx.save(); ctx.beginPath(); ctx.rect(p[0] - 70, p[1] - 90, 140, 180 * w); ctx.clip(); xrcGlyph(ctx, p[0], p[1], 62, 0, XRC_VERMILION, 9); ctx.restore(); }
    }
  },
};
// onde fica a alma puxada: na mão de trás dele, a meio caminho do peito do rival
function xrcXSoulAt(f, av, dv) {
  const h = av.S.hB, c = [lerp(dv.S.hip[0], dv.S.neck[0], 0.6), lerp(dv.S.hip[1], dv.S.neck[1], 0.6)];
  const k = clamp((f - 186) / 12, 0, 1);
  return xrcMix(c, [lerp(h[0], c[0], 0.45), h[1] - 10], Ease.o(k));
}

Object.assign(FXP.hitTypes, {
  // o selo: o 封 vermelhão no papel do tamanho de uma porta estala e manda o rival embora
  xrcXSeloHit: (x, y, dir, big, dmg) => {
    xrcHitCore(x, y, dir, dmg, 1.6, 2);
    Effects.spawn('xrcGlyphFx', { p: [x, y - 20], r: 90, w: 12, life: 0.9 });
    Effects.spawn('ring', { p: [x, y], r0: 30, r1: 320, w: 9, color: XRC_GOLD_RGB, life: 0.45 });
    xrcScraps(x, y, 18, { spread: 360, speed: 620, size: 13, burn: 1 });
  },
});

const XRC_NUM_PT = ['', 'UMA', 'DUAS', 'TRÊS', 'QUATRO', 'CINCO', 'SEIS'];
Object.assign(FXP.events, {
  xrcXSetup(e, G) {
    Effects.spawn('xrcXScene', { av: G.views[e.slot], dv: G.views[e.target], life: 6 });
    if (typeof Music !== 'undefined') Music.duck(0.3, 0.6);
  },
  xrcXBonus(e) {
    xrcTag(e.px, e.py - 90, '+' + e.dmg + ' · ' + (XRC_NUM_PT[e.rings] || e.rings) + (e.rings === 1 ? ' ARGOLA' : ' ARGOLAS'), XRC_GOLD_HI, 26);
    xrcGoldSparks(e.px, e.py, 10, 380);
    Sound.sfx('xrcRingBig', 0.8, { pitch: 1.3 });
  },
});

Object.assign(Supreme.extra, {
  // a fieira solta os papéis
  xrcXFolha(e, G, A, D, av) { if (av && av.extra) av.extra.dropPaper(4); Sound.sfx('xrcFolha', 0.9); },
  xrcXPapel(e, G, A, D, av, dv) {
    Sound.sfx('xrcXPapel', 1);
    if (dv && dv.S) for (const j of XRC_X_LIMBS) xrcScraps(dv.S[j][0], dv.S[j][1], 2, { speed: 120 });
  },
  // uma argola sai do bastão e fecha no rival
  xrcXArgola(e, G, A, D, av) {
    const i = e.o.i || 0, p = av && av.S && av.S.tip ? av.S.tip : [A.x, A.y - 200];
    Sound.sfx('xrcXArgola', 1, { pitch: 0.9 + i * 0.08 });
    xrcGoldSparks(p[0], p[1], 6, 260);
    if (av && av.extra && av.extra.rings[i]) av.extra.rings[i].lit = 0;
    if (typeof Kairos !== 'undefined') Kairos.shot('tap', { dir: A.face });
  },
  // o cesto acende e o palco estoura em claro (cor cheia)
  xrcXLuz(e, G, A) {
    Sound.sfx('xrcXLuz', 1);
    ScreenFX.doFlash(0.55, '255,236,190');
    Effects.spawn('xrcBeam', { p: [A.x, 0], w: 160, life: 1.2 });
    if (typeof Kairos !== 'undefined') { Kairos.light(A.x, A.y - 180, [255, 230, 170], 900, 1.2, 1); Kairos.grade({ sat: 1.18, tint: [1.08, 1.02, 0.9], contrast: 1.06 }, 2.4, 0.8); }
    Camera.shake(10, 0.4);
  },
  // a mão entra no peito e puxa a alma
  xrcXPuxar(e, G, A, D, av, dv) {
    Sound.sfx('xrcArranco', 1); Sound.sfx('xrcXPuxar', 1);
    if (dv) dv.flash = 1;
    if (typeof Kairos !== 'undefined') Kairos.light(D.x, D.y - 120, [232, 240, 255], 420, 0.6, 0.8);
  },
  xrcXEmbrulha() { Sound.sfx('xrcAtar', 0.8); Sound.sfx('xrcFolha', 0.8); },
  // crava o vajra
  xrcXCrava(e, G, A) { Sound.sfx('xrcPilao', 1); Decals.crack(A.x + A.face * 30, 60, 7, 3); Camera.shake(8, 0.3); },
  // bate o talismã-porta e o 封 se escreve
  xrcXSelo() { Sound.sfx('xrcSlap', 1, { pitch: 0.6 }); Sound.sfx('xrcXEscreve', 1); },
  xrcXFim() {
    if (typeof Music !== 'undefined') Music.duck(1, 1.2);
    if (typeof Kairos !== 'undefined') Kairos.grade({ sat: 1, tint: [1, 1, 1], contrast: 1 }, 1, 0.8);
    Sound.sfx('xrcRing6', 0.6);
  },
});
