// Lina: os efeitos dos golpes (mvfx) e o som que sai junto de cada um. Cada golpe tem o seu desenho de papel e vento:
// o empurrão do pé de apoio solta pó, a palma solta um sopro curto, a vareta risca o ar, a bolsa gira com as cartas, o
// vinco da Dobradura atravessa a tela, o selo carimba o chão. A mão e o pé que batem vêm do esqueleto da vista
// (o que estiver mais à frente, ou mais longe do quadril no chute de costas).
'use strict';

Object.assign(MVFX_SFX, {
  lnaPalmFx: ['lnaWhoosh', 0.18], lnaRodDrawFx: ['lnaClose', 0.3], lnaRodFx: ['lnaWhoosh', 0.3], lnaRushFx: ['lnaStep', 0.4], lnaBagFx: ['lnaRustle', 0.3],
  lnaPushFx: ['lnaStep', 0.18], lnaElbowFx: ['lnaWhoosh', 0.25], lnaKickFx: ['lnaWhoosh', 0.3], lnaSweepFx: ['lnaWhoosh', 0.3], lnaDiveFx: ['lnaWind', 0.4],
  lnaStampFx: ['lnaWhoosh', 0.35], lnaEdgeFx: ['lnaThrow', 0.3], lnaCrescFx: ['lnaWhoosh', 0.4], lnaHeelFx: ['lnaWhoosh', 0.35], lnaBagOpenFx: ['lnaEnvelope', 0.5],
  lnaThrowFx: ['lnaThrow', 0.6], lnaExpressFx: ['lnaRustle', 0.5], lnaFoldFx: ['lnaUnfold', 0.4], lnaRodLowFx: ['lnaWhoosh', 0.3], lnaWindUpFx: ['lnaWind', 0.4],
  lnaWindFx: ['lnaWind', 0.6], lnaHopFx: ['lnaFlap', 0.35], lnaKneeUpFx: ['lnaWhoosh', 0.3], lnaSealGroundFx: ['lnaSeal', 0.6], lnaBagSpinFx: ['lnaRustle', 0.5],
  lnaCreaseFx: ['lnaPaper', 0.4], lnaLetterBlastFx: ['lnaThrow', 0.7], lnaTailSpinFx: ['lnaWind', 0.4], lnaFlyKickFx: ['lnaWind', 0.5], lnaVaultFx: ['lnaFlap', 0.45],
});

// a mão da frente (a que está mais adiante no sentido do golpe) e o pé que chuta (o mais longe do quadril)
function lnaLeadHand(F, S) { return (S.hF[0] - S.hB[0]) * F.face >= 0 ? S.hF : S.hB; }
function lnaLeadFoot(S) {
  const dF = Math.hypot(S.fF[0] - S.hip[0], S.fF[1] - S.hip[1]), dB = Math.hypot(S.fB[0] - S.hip[0], S.fB[1] - S.hip[1]);
  return dF >= dB ? S.fF : S.fB;
}
// o pé de apoio (o que está no chão), para o pó do empurrão
function lnaPlantFoot(S) { return S.fF[1] >= S.fB[1] ? S.fF : S.fB; }
const lnaPuff = (p, dir, n = 3, speed = 160, size = 8) => Particles.burst(PT.DUST, p[0], p[1], n, { dir: dir > 0 ? 0 : 180, spread: 60, speed, size, life: 0.3, alpha: 0.3, grow: 1.4, drag: 4, rgb: [255, 243, 204] });

Object.assign(FXP.moves, {
  // ---- mãos ----
  lnaPalmFx(F, view) { const h = lnaLeadHand(F, view.S); lnaPuff(h, F.face, 3, 180); lnaArcAt(h[0] - F.face * 30, h[1], F.face, 30, -30, 20, 6, 0.14); },
  lnaElbowFx(F, view) { const e = view.S.eF; lnaArcAt(e[0] - F.face * 10, e[1] + 30, F.face, 44, 90, -70, 9, 0.2); },
  lnaEdgeFx(F, view) {
    const h = lnaLeadHand(F, view.S);
    Effects.spawn('lnaCrease', { p: [h[0] + F.face * 20, h[1]], len: 40, rot: F.face > 0 ? -0.2 : Math.PI + 0.2, life: 0.16 });
  },
  // ---- a vareta ----
  lnaRodDrawFx(F, view) { if (view.extra) view.extra.ribV += 0.4; const h = view.S.hF; Effects.spawn('lnaRibs', { p: h.slice(), n: 2, r: 18, rot: -Math.PI / 2, life: 0.18 }); },
  lnaRodFx(F, view) { const h = view.S.hF; lnaArcAt(h[0] - F.face * 40, h[1] + 10, F.face, 62, -70, 30, 9, 0.2); },
  lnaRodLowFx(F, view) { const h = view.S.hF; lnaArcAt(h[0] - F.face * 40, h[1] - 16, F.face, 58, 60, -10, 9, 0.2); lnaDustAt(h[0], 4, F.face); },
  // ---- o corpo ----
  lnaRushFx(F, view) { lnaDustAt(lnaPlantFoot(view.S)[0], 5, -F.face); Effects.spawn('speedlines', { dir: F.face, life: 0.12, n: 4, alpha: 0.16 }); },
  lnaPushFx(F, view) { lnaDustAt(lnaPlantFoot(view.S)[0], 3, -F.face); },
  lnaHopFx(F, view) { lnaDustAt(F.x, 5, 0); if (view.extra) view.extra.ribV += 0.6; },
  lnaKneeUpFx(F, view) { const k = view.S.kF; lnaArcAt(k[0], k[1] + 20, F.face, 36, 100, -60, 8, 0.18); },
  // ---- pernas ----
  lnaKickFx(F, view) { const p = lnaLeadFoot(view.S); lnaPuff(p, F.face, 3, 200); },
  lnaSweepFx(F, view) { const p = lnaLeadFoot(view.S); lnaArcAt(F.x, -14, (p[0] - F.x) * F.face >= 0 ? F.face : -F.face, 74, 175, 10, 10, 0.24); lnaDustAt(p[0], 6, F.face); },
  lnaCrescFx(F, view) { const p = lnaLeadFoot(view.S); lnaArcAt(view.S.hip[0], view.S.hip[1], F.face, 90, 60, -120, 12, 0.26); lnaPuff(p, F.face, 2); },
  lnaHeelFx(F, view) { const p = lnaLeadFoot(view.S); lnaPuff(p, (p[0] - F.x) >= 0 ? 1 : -1, 4, 220, 10); },
  lnaFlyKickFx(F, view) { const p = lnaLeadFoot(view.S); Effects.spawn('speedlines', { dir: F.face, life: 0.16, n: 6, alpha: 0.22 }); lnaPuff(p, F.face, 4, 260, 10); },
  lnaTailSpinFx(F, view) {
    const ex = view.extra;
    if (ex && ex.tail.ready) ex.tail.kick(ex.tail.pts[0][0], ex.tail.pts[0][1], -F.face * 900, -300, 200);
    lnaArcAt(F.x, -24, -F.face, 80, 170, -10, 10, 0.28);
  },
  // ---- no ar ----
  lnaDiveFx(F, view) { const S = view.S; Particles.burst(PT.DUST, S.hip[0], S.hip[1] - 40, 4, { dir: -90, spread: 50, speed: 200, size: 9, life: 0.35, alpha: 0.3, grow: 1.5, drag: 4, rgb: [255, 243, 204] }); },
  lnaStampFx(F, view) { const p = lnaLeadFoot(view.S); lnaArcAt(p[0], p[1] - 40, F.face, 46, -110, 70, 10, 0.2); },
  // ---- especiais ----
  // a bolsa abre: as cartas aparecem pela aba
  lnaBagOpenFx(F, view) { if (view.extra) view.extra.bagV += F.face * 0.3; lnaScraps(view.S.hip[0] - F.face * 10, view.S.hip[1] - 10, 3, -90, 160, 3, 60); },
  lnaThrowFx(F, view) { const h = lnaLeadHand(F, view.S); lnaPuff(h, F.face, 4, 240); },
  // Expresso: o corpo inteiro avança atrás da bolsa
  lnaExpressFx(F, view) { lnaDustAt(F.x - F.face * 20, 7, -F.face); Effects.spawn('speedlines', { dir: F.face, life: 0.16, n: 6, alpha: 0.22 }); if (view.extra) view.extra.bagV -= F.face * 0.4; },
  // Dobra Baixa: a pipa fechada desce como uma régua
  lnaFoldFx(F, view) { if (view.extra) view.extra.ribV -= 0.6; Effects.spawn('lnaRibs', { p: view.S.hF.slice(), n: 3, r: 24, rot: Math.PI / 2, life: 0.18 }); },
  lnaWindUpFx(F, view) { lnaDustAt(F.x, 6, 0); if (view.extra) view.extra.ribV += 0.5; },
  lnaWindFx(F, view) { lnaArcAt(F.x + F.face * 30, -60, F.face, 60, 110, -100, 12, 0.3); lnaScraps(F.x + F.face * 40, -20, 8, -90, 560, 4, 50); },
  lnaSealGroundFx(F, view) {
    const p = lnaLeadFoot(view.S);
    Effects.spawn('lnaStampMark', { p: [p[0], -2], r: 26, ground: true, life: 0.8, layer: 'back' });
    lnaDustAt(p[0], 8, 0); Camera.shake(4, 0.14);
  },
  // Mala Cheia: a bolsa gira pelas costas e as cartas escapam pelo caminho
  lnaBagSpinFx(F, view) { const S = view.S; lnaArcAt(S.hip[0], S.hip[1] - 20, -F.face, 70, -160, 20, 12, 0.3); lnaScraps(S.hip[0] - F.face * 40, S.hip[1] - 20, 4, -90, 260, 4); },
  lnaBagFx(F, view) { if (view.extra) view.extra.bagV += F.face * 0.5; const h = lnaLeadHand(F, view.S); lnaPuff(h, F.face, 3, 180, 10); },
  // ---- combos ----
  // Dobradura: o cotovelo marca o vinco, uma dobra que atravessa o rival
  lnaCreaseFx(F, view) { const e = view.S.eF; Effects.spawn('lnaCrease', { p: [e[0] + F.face * 50, e[1]], len: 120, rot: F.face > 0 ? -0.4 : Math.PI + 0.4, life: 0.32 }); },
  // Entrega Rápida: a carta lançada à queima-roupa
  lnaLetterBlastFx(F, view) {
    const h = lnaLeadHand(F, view.S);
    Effects.spawn('lnaLetterFly', { p: h.slice(), vx: F.face * 900, vy: -60, spin: 2, big: 1, life: 0.25 });
    lnaScraps(h[0], h[1], 8, F.face > 0 ? 0 : 180, 520, 5, 50);
  },
  // Endereço Errado e Volta do Correio: o salto por cima do rival (a pipa abre um instante e a rabiola acompanha)
  lnaVaultFx(F, view) {
    const ex = view.extra;
    if (ex) { ex.ribV += 0.8; if (ex.tail.ready) ex.tail.kick(ex.tail.pts[0][0], ex.tail.pts[0][1], -F.face * 400, -500, 200); }
    lnaDustAt(F.x, 6, 0);
  },
});
