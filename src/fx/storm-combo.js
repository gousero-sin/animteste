// Lança da Tempestade (motor 4.5): efeitos dos combos fluidos. A imagem de cada um vem da cena: os cinco riscos da
// Costura que se ligam num raio só; o passo deslizado e a linha inteira do Corredor; o sulco do Arado e a haste que
// faz alavanca; o rival girando como prato no alto da vara; a haste que rola pela nuca na Troca de Ponta (e a borla
// que chicoteia); o mastro que verga e arremessa (Chutes na Vara, Salto com Vara); o tremor do conto ao lado da cabeça
// (Rasteira e Conto); os degraus da Escada; a ponta parada na garganta e o piparote (Meia-Volta). Peças em fx/storm.js.
'use strict';

Object.assign(MVFX_SFX, {
  lncPontoFx: ['lncEstoca', 0.25], lncCosturaFx: ['lncSalto', 0.7], lncLinhaFx: ['lncXLinha', 0.6], lncAradoFx: ['lncArrasta', 0.7], lncVergaFx: ['lncVara', 0.5],
  lncAlavancaFx: ['lncVara', 0.8], lncGiraFx: ['lncVara', 0.5], lncDespejaFx: ['lncHaste', 0.7], lncGanchoFx: ['lncConto', 0.5], lncTrocaFx: ['lncHaste', 0.4],
  lncBorlaFx: ['lncErica', 0.5], lncArremessoFx: ['lncVara', 0.9], lncTremorFx: ['lncCrava', 0.9], lncDegrauFx: ['lncSola', 0.4], lncGargantaFx: ['lncConto', 0.5], lncPiparoteFx: ['lncEstoca', 0.5],
});

const lncRivalDe = F => (typeof G !== 'undefined' && G.M ? G.M.fighters[1 - F.slot] : null);
const lncRivalPos = F => { const O = lncRivalDe(F); return O ? [O.x, O.y - 100] : [F.x + F.face * 150, F.y - 100]; };
const lncBend = (view, v) => { if (view && view.extra && view.extra.lnc) view.extra.bendV += v; };

// Costura: os pontos no corpo do rival (ombro, quadril do outro lado, joelho, quadril, peito), em relação a ele
const LNC_PONTOS = [[14, -150], [-16, -96], [10, -52], [16, -98], [0, -126]];
const LNC_COSTURA = [null, null];
// cada estocada deixa um risco curto no ar (10 quadros); na quinta os cinco se ligam num zigue-zague só e acendem
FXD.lncCostura = {
  life: 1.1, layer: 'front',
  draw(ctx, e, age, env) {
    const M = env.M, O = M ? M.fighters[e.target] : null;
    if (!O) return;
    const P = LNC_PONTOS.map(([dx, dy]) => [O.x + dx * e.face, O.y + dy]);
    for (let i = 0; i < e.n; i++) {
      const a = e.fim !== undefined ? 1 : 1 - clamp((age - e.at[i]) / (10 / 60), 0, 1);
      if (a <= 0.02) continue;
      ctx.lineCap = 'round';
      ctx.strokeStyle = `rgba(20,12,42,${0.8 * a})`; ctx.lineWidth = 6; poly(ctx, [[P[i][0] - e.face * 26, P[i][1]], [P[i][0] + e.face * 22, P[i][1]]]); ctx.stroke();
      ctx.strokeStyle = `rgba(${LNC_OURO_RGB},${a})`; ctx.lineWidth = 3; ctx.stroke();
      ctx.strokeStyle = `rgba(255,255,255,${a})`; ctx.lineWidth = 1.1; ctx.stroke();
    }
    if (e.fim === undefined) return;
    // a costura fecha: um raio só, de ponto em ponto
    const k = clamp((age - e.fim) / 0.3, 0, 1), rr = rng(e.seed + Math.floor(env.frame / 2) * 3);
    if (k >= 1) { e.life = age; return; }
    let zig = [];
    for (let i = 0; i < 4; i++) zig = zig.concat(boltPath(P[i], P[i + 1], rr, 8, 2).slice(i ? 1 : 0));
    lncHalo(ctx, P[4][0], P[4][1], 110, 1 - k);
    lncRaioForma(ctx, zig, 7, 5, 1 - k * k);
    for (const p of P) lncEstrela(ctx, p[0], p[1], 9 * (1 - k * 0.5), 1 - k, rr() * 3);
  },
};
// o prato: dois arcos de vento girando em volta da ponta da vara, lá em cima
FXD.lncPrato = {
  life: 0.5, layer: 'front',
  draw(ctx, e, age, env) {
    const [x, y] = fxPos(e, env), k = age / e.life, rot = age * 26;
    ctx.globalAlpha = Math.sin(Math.PI * Math.min(1, k * 1.05)) * 0.85; ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const a = rot + i / 3 * TAU;
      ctx.strokeStyle = 'rgba(20,12,42,0.5)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(x, y, 92, 26, 0, a, a + 1.5); ctx.stroke();
      ctx.strokeStyle = i ? 'rgba(214,196,255,0.9)' : 'rgba(255,255,255,0.95)'; ctx.lineWidth = 3; ctx.stroke();
    }
  },
};

// o fim da Costura: o impacto do quinto ponto, com o raio que liga os cinco
Object.assign(FXP.hitTypes, {
  lncCosturaHit: (x, y, dir, big, dmg) => {
    lncImpacto(x, y, dir, dmg, 1.4, Math.max(2, big));
    lncFaiscas(x, y, 16, dir > 0 ? 0 : 180, 120, 760);
    Effects.spawn('lncRastro', { a: [x - dir * 120, y], b: [x + dir * 160, y], w: 1.8, life: 0.18, layer: 'front' });
  },
});

Object.assign(FXP.moves, {
  // costura: cada estocada marca um ponto no corpo do rival
  lncPontoFx(F, view) {
    const O = lncRivalDe(F);
    if (!O) return;
    let e = LNC_COSTURA[F.slot];
    if (!e || e.mvAt !== F.mvAt || Effects.list.indexOf(e) < 0) { e = Effects.spawn('lncCostura', { target: O.slot, face: F.face, n: 0, at: [], mvAt: F.mvAt }); LNC_COSTURA[F.slot] = e; }
    if (!e || e.n >= 4) return;
    e.at[e.n] = Effects.time - e.t0; e.n++;
  },
  // ...e na quinta os cinco riscos se ligam
  lncCosturaFx(F, view) {
    const e = LNC_COSTURA[F.slot];
    if (e && e.mvAt === F.mvAt) { e.at[e.n] = Effects.time - e.t0; e.n = 5; e.fim = Effects.time - e.t0; }
    if (lncK4()) Kairos.light(lncRivalPos(F)[0], lncRivalPos(F)[1], [255, 225, 110], 300, 0.3, 0.8);
  },
  // corredor: a linha inteira do corpo, do pé de trás até além da ponta
  lncLinhaFx(F, view) {
    const S = view.S, p = lncPontaDe(F, view);
    Effects.spawn('lncRastro', { a: S.fB.slice(), b: [p[0] + F.face * 80, p[1]], w: 2, life: 0.2, layer: 'front' });
    Effects.spawn('speedlines', { dir: F.face, life: 0.24, n: 12, alpha: 0.4 });
    lncFaiscas(S.fB[0], -3, 8, F.face > 0 ? 180 : 0, 60, 480);
    if (lncK4()) Kairos.shot('push', { dir: F.face });
  },
  // arado: a ponta desce ao chão e rasga o piso até os pés do rival
  lncAradoFx(F, view) {
    const p = lncPontaDe(F, view), O = lncRivalDe(F), x1 = O ? O.x - F.face * 20 : p[0] + F.face * 60;
    lncSulco(p[0] - F.face * 90, x1);
    for (let i = 0; i < 3; i++) lncFaiscas(lerp(p[0], x1, i / 2), -3, 5, F.face > 0 ? -150 : -30, 60, 460);
    lncPedrisco(p[0], 5, 380);
  },
  // a haste verga (o peso dele em cima dela)
  lncVergaFx(F, view) { lncBend(view, 320); const b = lncContoDe(F, view); lncFaiscas(b[0], -3, 4, -90, 120, 280); },
  // a alavanca: a haste devolve e o rival vira no ar
  lncAlavancaFx(F, view) {
    lncBend(view, -520);
    const p = lncRivalPos(F);
    Effects.spawn('lncVarrida', { p: [p[0] - F.face * 60, -20], r: 120, face: F.face, a0: 60, a1: -100, w: 18, life: 0.2 });
    lncFaiscas(p[0], -6, 10, -90, 100, 620); lncPedrisco(p[0], 4, 420);
  },
  // prato na vara: o rival gira lá em cima
  lncGiraFx(F) { Effects.spawn('lncPrato', { p: [F.x + F.face * 62, F.y - 250], life: 0.5 }); },
  // com Carga, um raio fino cai nele no alto (só desenho: o ponto mais alto do palco é ele)
  lncPratoRaio(F) {
    Effects.spawn('lncPrato', { p: [F.x + F.face * 62, F.y - 250], life: 0.4 });
    if (!(F.lncQ >= 25)) return;
    lncRaioEm([F.x + F.face * 62, F.y - 270], { w: 0.55, garfos: 2, life: 0.24 });
    Sound.sfx('lncSalto', 0.5, { pitch: 1.3 });
  },
  lncDespejaFx(F, view) {
    lncBend(view, -380);
    // a lança tomba para trás: o arco vai da asa da guarda, por cima da cabeça dele, até atrás
    Effects.spawn('lncVarrida', { p: [F.x + F.face * 10, F.y - 120], r: 140, face: F.face, a0: -64, a1: -205, w: 20, life: 0.26 });
  },
  // gancho da asa (e o gancho de calcanhar): o puxão
  lncGanchoFx(F, view) {
    const p = lncRivalPos(F);
    Effects.spawn('lncRastro', { a: [p[0] + F.face * 40, p[1]], b: [p[0] - F.face * 70, p[1] + 6], w: 1.4, life: 0.18, layer: 'front' });
    Effects.spawn('ring', { p: [p[0], p[1]], r0: 40, r1: 8, w: 3, color: LNC_OURO_RGB, life: 0.14 });
  },
  // troca de ponta: a haste rola pela nuca dele
  lncTrocaFx(F) { const p = lncRivalPos(F); Effects.spawn('lncDisco', { p: [p[0], p[1] - 50], r: 60, life: 0.3 }); },
  // a borla chicoteia na frente do rosto do rival
  lncBorlaFx(F, view) {
    const ex = view.extra, p = lncRivalPos(F);
    if (ex && ex.lnc) for (const r of ex.borla) if (r.ready) r.kick(r.pts[0][0], r.pts[0][1], F.face * 900, -300, 300);
    Effects.spawn('lncVarrida', { p: [p[0] - F.face * 30, p[1] - 50], r: 44, face: F.face, a0: -140, a1: 60, w: 8, cor: 'rgba(106,90,208,0.8)', life: 0.18 });
  },
  // o mastro devolve e arremessa o corpo dele (Chutes na Vara, Salto com Vara)
  lncArremessoFx(F, view) {
    lncBend(view, -560);
    Effects.spawn('lncVarrida', { p: view.S.hip.slice(), r: 130, face: F.face, a0: 120, a1: -60, w: 22, life: 0.22 });
    Effects.spawn('speedlines', { dir: F.face, life: 0.22, n: 10, alpha: 0.35 });
    if (lncK4()) Kairos.gust(F.x, F.face * 600, 260);
  },
  // o conto desce de pé ao lado da cabeça dele
  lncTremorFx(F, view) { const b = lncContoDe(F, view); lncPo(b[0], -3, 8); lncFaiscas(b[0], -3, 8, -90, 170, 420); Camera.shake(9, 0.26); },
  // escada: cada chute é um degrau na vara
  lncDegrauFx(F, view) { const f = view.S.fF; Effects.spawn('ring', { p: f.slice(), r0: 6, r1: 50, w: 3, color: '255,255,255', life: 0.14 }); lncBend(view, 160); },
  // a ponta para a um dedo da garganta (pausa viva)
  lncGargantaFx(F, view) {
    const p = lncPontaDe(F, view);
    Effects.spawn('ring', { p, r0: 30, r1: 5, w: 2.4, color: '255,255,255', life: 0.18 });
    lncEstrelaFx(p);
    if (lncK4()) Kairos.ramp(0.55, 0.14);
  },
  // o piparote de pulso
  lncPiparoteFx(F, view) { const p = lncPontaDe(F, view); Effects.spawn('lncVarrida', { p: [p[0] - F.face * 30, p[1]], r: 34, face: F.face, a0: -70, a1: 80, w: 9, life: 0.14 }); lncFaiscas(p[0], p[1], 6, F.face > 0 ? 20 : 160, 60, 500); },
});
// um brilho curto na ponta (a folha parada pega a luz)
function lncEstrelaFx(p) { Particles.burst(PT.GLOW, p[0], p[1], 1, { speed: 0, size: 16, life: 0.2, alpha: 0.9, rgb: [255, 244, 190] }); }
