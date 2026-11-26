// The Cosmos Upgrade — Pulsara, a Estrela Giratória: aparelho físico (look.attach). Só apresentação.
// As DUAS FITAS DE LUZ saem da cabeça em lados opostos (PhysRope de 10 nós, leves: grav 300). Um sopro fraco puxa cada uma
// ao longo do eixo do farol (F.plsAng, o mesmo ângulo da simulação), então em repouso elas marcam para onde o feixe aponta.
// Na pirueta (o canal `turn` andando) elas enrolam em volta dela; quando a volta para, a inércia faz as pontas chicotearem.
// O saiote em anel (o pano `waist`) abre como prato com a velocidade do giro e fecha quando ela para.
'use strict';

const PLS_RIB_N = 10, PLS_RIB_LEN = 100;
const PLS_INK = '#101622', PLS_WHITE = '#dff4ff', PLS_CYAN = '#39c8ff', PLS_MAG = '#d94bd0';
const PLS_CYAN_RGB = '57,200,255', PLS_MAG_RGB = '217,75,208', PLS_GLOW_RGB = '120,210,255';

// o ângulo do farol que a vista mostra: o da simulação; fora da luta (seleção, vitrine) uma volta lenta e constante
function plsViewAng(F, t) {
  if (F && F.plsAng !== undefined) return F.plsAng;
  return 90 + t * 360 / 150;
}
// direção no mundo de um ângulo do farol (no referencial dela: 0 = para a frente, 90 = para cima)
function plsDirOf(a, f) { const r = a * DEG; return [f * Math.cos(r), -Math.sin(r)]; }
// o centro do farol desenhado: o peito (a simulação usa F.y − 100; a vista segue o corpo)
function plsCore(S) { return [lerp(S.hip[0], S.neck[0], 0.62), lerp(S.hip[1], S.neck[1], 0.62)]; }

function plsAttach(view) {
  const ex = {
    F: null, S: null, t: 0, ang: 90, spin: 0, lastTurn: 0, flare: 0, heat: 0, glitch: 0, mag: 0, pass: 0,
    rib: [new PhysRope(PLS_RIB_N, PLS_RIB_LEN, { grav: 300, damp: 0.95 }), new PhysRope(PLS_RIB_N, PLS_RIB_LEN, { grav: 300, damp: 0.95 })],
  };
  // cada vista com o próprio pano (o saiote muda o `flare` com o giro; no espelho as duas não podem dividir o mesmo)
  for (const cl of view.cloths || []) cl.cfg = Object.assign({}, cl.cfg);
  const skirt = (view.cloths || []).find(cl => cl.cfg.type === 'waist');
  const base = skirt ? { flare: skirt.cfg.flare, grav: skirt.cfg.grav } : null;
  ex.step = (F, T, S, live) => {
    ex.F = F; ex.S = S;
    if (live) ex.t++;
    const f = Math.sign(S.face) || 1, s = S.R.s, M = typeof G !== 'undefined' && G ? G.M : null;
    ex.ang = plsViewAng(F, ex.t);
    ex.heat += (clamp(S.P[PX.glow], 0, 1) - ex.heat) * 0.2;
    ex.glitch = M && F.plsGlitchEnd >= M.frame ? 1 : ex.glitch * 0.8;
    ex.mag = F.plsMagEnd >= 0 ? Math.min(1, ex.mag + 0.15) : ex.mag * 0.85;
    ex.pass *= 0.86;
    // velocidade da pirueta: quanto o canal `turn` andou neste quadro
    const turn = S.P[PX.turn] || 0;
    if (live) { ex.spin = lerp(ex.spin, clamp(Math.abs(turn - ex.lastTurn) * 6, 0, 1.6), 0.35); ex.lastTurn = turn; }
    ex.flare = lerp(ex.flare, clamp(ex.spin, 0, 1), live ? 0.2 : 0);
    if (skirt && base) { skirt.cfg.flare = base.flare + ex.flare * 1.6; skirt.cfg.grav = base.grav * (1 - ex.flare * 0.8); }
    // as fitas: presas dos dois lados da cabeça, no eixo do farol
    const d = plsDirOf(ex.ang, f), hr = S.R.hr;
    for (let k = 0; k < 2; k++) {
      const sg = k ? -1 : 1, R = ex.rib[k];
      const a = [S.head[0] + d[0] * hr * 0.7 * sg, S.head[1] - hr * 0.35 + d[1] * hr * 0.7 * sg];
      R.step(a, null, live);
      if (!live) continue;
      const P = R.pts, n = P.length - 1, pull = (0.55 + ex.heat * 0.9 + ex.mag * 1.2) * s;
      for (let i = 1; i <= n; i++) {
        const w = (i / n) * (i / n);
        P[i][0] += d[0] * sg * pull * w; P[i][1] += d[1] * sg * pull * w;
        // na pirueta, a fita enrola em volta do corpo (puxão tangente ao eixo vertical)
        if (ex.spin > 0.05) { P[i][0] += Math.sin(ex.t * 0.6 + k * Math.PI) * ex.spin * 5 * w; P[i][1] += ex.spin * 1.2 * w; }
      }
    }
  };
  ex.hit = (e, dmg) => {
    const m = 240 + Math.min(dmg, 140) * 5, dir = e.dir || 1;
    for (const R of ex.rib) R.kick(e.px, e.py - 40, dir * m, -m * 0.5, 220);
  };
  ex.recoil = () => { ex.heat = Math.max(ex.heat, 0.6); };
  ex.land = (v) => { for (const R of ex.rib) if (R.ready) R.kick(R.pts[0][0], R.pts[0][1], 0, v * 0.25, 200); };
  return ex;
}
