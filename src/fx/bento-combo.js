// Bento: as peças visuais dos dez combos fluidos e dos golpes de remo deitado. Cada final de sequência deixa um RASTRO
// DE ÁGUA no membro ou na ponta que conduz a coreografia (o punho no Bater no Cais, a pá na Proa Alta e na Água Rasa,
// o anel na Rede Erguida, o cotovelo no Nó de Volta, o pé ou o calcanhar nos chutes) e o nome do combo aparece no mundo
// no último acerto. Os golpes de cabo deitado empurram uma faixa de água reta; os que erguem o remo chovem gotas; os
// que plantam a ponta abrem anéis nas tábuas.
'use strict';

// o membro (junta do esqueleto) que cada final conduz
const BNT_COMBO_LEAD = { LC: 'hF', LCF: 'tip', LCD: 'tip', LCU: 'butt', LCB: 'eB', KC: 'fF', KCF: 'fF', KCD: 'fF', KCU: 'fB', KCB: 'fB' };

// um pedaço do rastro: faixa de água de a até b que afina e some
FXD.bntStreak = {
  layer: 'front', life: 0.2,
  draw(ctx, e, age) {
    const k = age / e.life, w = (e.w || 9) * (1 - k);
    if (w <= 0.2) return;
    ctx.lineCap = 'round';
    ctx.globalAlpha = 1 - k;
    ctx.strokeStyle = 'rgba(16,22,26,0.7)'; ctx.lineWidth = w + 2.4; poly(ctx, [e.a, e.b]); ctx.stroke();
    ctx.strokeStyle = e.iron ? `rgba(${BNT_IRON},0.9)` : `rgba(${BNT_WATER},0.9)`; ctx.lineWidth = w; ctx.stroke();
    ctx.strokeStyle = `rgba(${BNT_FOAM},0.95)`; ctx.lineWidth = Math.max(0.8, w * 0.3); ctx.stroke();
  },
};
// a faixa reta de água que o cabo deitado empurra (Empurrão de Través, Remo Deitado, os finais com o remo empurrado)
FXD.bntPushWave = {
  layer: 'front', life: 0.26,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), f = e.face || 1, u = Ease.o(Math.min(1, k * 2.4)), H = (e.h || 70) * (1 - k * 0.3), d = 20 + 50 * u;
    ctx.globalAlpha = 1 - k * k;
    const pts = [[x + f * d, y - H / 2], [x + f * (d + 16), y - H * 0.2], [x + f * (d + 20), y], [x + f * (d + 16), y + H * 0.2], [x + f * d, y + H / 2],
      [x + f * (d - 10), y + H * 0.2], [x + f * (d - 12), y - H * 0.2]];
    poly(ctx, pts); ctx.closePath();
    ctx.fillStyle = `rgba(${BNT_WATER},0.7)`; ctx.fill();
    ctx.strokeStyle = 'rgba(16,22,26,0.85)'; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.strokeStyle = `rgba(${BNT_FOAM},0.95)`; ctx.lineWidth = 2; poly(ctx, pts.slice(0, 5)); ctx.stroke();
  },
};

// por quadro, durante os finais: o rastro do membro que conduz e o nome no último acerto
function bntComboFrame(F, view) {
  const V = view.bntCombo || (view.bntCombo = { prev: null, seq: -1 });
  const id = F.st === 'attack' && F.mv ? bntBaseId(F.mv) : null, lead = id && BNT_COMBO_LEAD[id];
  if (!lead || F.aseq !== V.seq) { V.prev = null; V.seq = F.aseq; }
  if (!lead) return;
  const mv = moveOf(F), S = view.S, p = S && S[lead];
  if (!mv || !p) return;
  const on = mv.hits.some(h => F.mf >= h.f - 3 && F.mf <= h.f + h.n);
  if (on && V.prev && Math.hypot(p[0] - V.prev[0], p[1] - V.prev[1]) > 3) Effects.spawn('bntStreak', { a: V.prev, b: p.slice(), w: lead === 'tip' ? 12 : 9, iron: lead === 'butt', life: 0.2 });
  V.prev = on ? p.slice() : null;
  const last = mv.hits[mv.hits.length - 1];
  if (last && F.mf === last.f && view.extra && view.extra.t !== V.tagAt) { V.tagAt = view.extra.t; bntTag(F.x + F.face * 60, F.y - 230, mv.name.replace(/ \(Cabo\)$/, '').toUpperCase(), '#eaf7fb', 22); }
}

Object.assign(FXP.moves, {
  // o cabo empurrado com as duas mãos: a faixa de água reta e o toc nas mãos
  bntPushFx(F, view) {
    const p = bntHandsAt(view);
    if (!p) return;
    Effects.spawn('bntPushWave', { p, face: F.face, h: 76, life: 0.26 });
    bntSpray(p[0] + F.face * 30, p[1], 4, F.face > 0 ? -10 : -170, 300, 50, 2.8);
  },
  // a corda das cabaças sacode (giro do quadril, o remo erguido, o recuo da amarra)
  bntRopeFx(F, view) {
    const ex = view.extra;
    if (ex && ex.rope) ex.rope.kick(ex.knot[0], ex.knot[1] + 24, -F.face * 420, -260, 120);
    Sound.sfx('bntGourd', 0.35);
  },
  // o remo sobe acima da cabeça: o arco que sobe e as gotas que chovem dele
  bntHoistFx(F, view) {
    const S = view.S, c = S.sh;
    bntArcAt(c[0], c[1], F.face, 74 * S.R.s, 40, -110, 20, 0.26);
    const p = bntFrontEnd(F, view);
    bntSpray(p[0], p[1], 8, -90, 260, 160, 3.4);
  },
  // a ponta plantada nas tábuas: os anéis e a coluna curta de água
  bntPlantFx(F, view) {
    const S = view.S, e = S.tip && S.butt ? (S.tip[1] > S.butt[1] ? S.tip : S.butt) : [F.x + F.face * 60, -2];
    bntSpray(e[0], -4, 8, -90, 340, 70, 3.6);
    bntRipple(e[0], 54, 3, 0.8);
  },
});
