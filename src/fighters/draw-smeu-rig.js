// Aparelho do Smeu: tudo o que tem física própria pendurada no corpo de sombra e o estado do desenho. A borla vermelha
// embaixo da lanterna e o colar de moedas de papel (PhysRope, o colar preso nos dois lados do pescoço), fiapos de fumaça que
// sobem das costas e dos braços (cordas de gravidade negativa), as lanterninhas de lótus em volta (OrbitSwarm: mais lanternas
// quanto mais cheio), a luz de dentro da lanterna (fraca e tremendo com fome, forte cheio), a expressão do rosto pintado
// (calmo, ansioso, sorriso largo de fome, dor) e o volume do engolido mexendo dentro do véu. Os três panos (véu de trás, véu
// da frente e o manto de papel-moeda) são os `look.cloth` da vista. Só apresentação: nada aqui volta para a simulação.
'use strict';

const SMU_LOTUS_N = 5;
const SMU_SMOKE_N = 4, SMU_SMOKE_SEG = 7;
const SMU_SMOKE_LEN = [56, 44, 50, 38];
const SMU_COIN_N = 9;
// expressões: pesos suavizados de calmo, ansioso, sorriso de fome e dor
const SMU_EXPR_CALM = 0, SMU_EXPR_ANX = 1, SMU_EXPR_GRIN = 2, SMU_EXPR_PAIN = 3;
const SMU_PAIN_ST = new Set(['hitstun', 'juggle', 'gbreak', 'parried', 'ko', 'koDown', 'down', 'cineVictim', 'frozen', 'thaw']);

// referencial do corpo: u (do quadril ao pescoço), n (para a frente), f = lado, fa = achatamento no giro
function smuFrame(S) {
  const f = Math.sign(S.face) || 1, fa = Math.abs(S.face);
  let ux = S.neck[0] - S.hip[0], uy = S.neck[1] - S.hip[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  return { f, fa, ux, uy, nx: -uy * f, ny: ux * f };
}
const smuBodyAt = (S, Fr, a, b) => [S.hip[0] + Fr.ux * a + Fr.nx * b, S.hip[1] + Fr.uy * a + Fr.ny * b];
// pescoço comprido (Pescoço de Lanterna): o alcance conta do quadril, que não balança, e não da cabeça. A cabeça leva o atraso
// de inércia da vista (lagHd/lagLn), que fica parado no hitstop justo no quadro do estalo; contado da cabeça, a lanterna
// mordia o ar 40 px antes da caixa. Do quadril, a lanterna fica no meio da caixa do golpe parado ou não.
const SMU_NECK_LONG0 = 40, SMU_NECK_LONG1 = 50;   // de cl 40 a 90 a âncora passa da cabeça para o quadril
const SMU_NECK_HIPX = 34, SMU_NECK_HIPY = 75;      // a cabeça, à frente e acima do quadril na pose do bote (escala do corpo)
// a lanterna: centro e eixo (do pescoço para cima da lanterna), com o pescoço de fumaça esticado (cl/ca da pose)
function smuLanternAt(S) {
  const f = Math.sign(S.face) || 1, s = S.R.s, cl = S.P[PX.cl] || 0, ca = (S.P[PX.ca] || 0) * DEG;
  let ux = S.head[0] - S.neck[0], uy = S.head[1] - S.neck[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  // o pescoço estica na direção da pose (ângulo no referencial do corpo, espelhado pelo lado)
  const ex = Math.cos(ca) * cl * s * f, ey = Math.sin(ca) * cl * s;
  const w = clamp((cl - SMU_NECK_LONG0) / SMU_NECK_LONG1, 0, 1);
  const hx = lerp(S.head[0], S.hip[0] + f * SMU_NECK_HIPX * s, w), hy = lerp(S.head[1], S.hip[1] - SMU_NECK_HIPY * s, w);
  const c = [hx + ex + ux * S.R.hr * 0.18, hy + ey + uy * S.R.hr * 0.18];
  return { c, ux, uy, nx: -uy * f, ny: ux * f, f, neck: S.neck, stretch: cl * s, ex, ey };
}
// ponto da lanterna: lx para a frente do rosto, ly para cima, em raios
function smuLanternPt(L, hr, lx, ly) { return [L.c[0] + L.nx * lx * hr + L.ux * ly * hr, L.c[1] + L.ny * lx * hr + L.uy * ly * hr]; }

// fiapo de fumaça que se solta (partícula opaca e fosca, para ler em palco claro)
function smuWispParticle(x, y, vx, vy, size, life = 0.9) {
  if (typeof Particles === 'undefined') return;
  Particles.spawn(PT.SMOKE, x, y, vx, vy, { life, size, drag: 1.6, grow: 1.9, alpha: 0.26, rgb: [52, 62, 102] });
}
function smuEmber(x, y, vx = 0) {
  if (typeof Particles === 'undefined') return;
  Particles.spawn(PT.SPARK, x, y, vx, -60 - Math.random() * 70, { life: 0.7 + Math.random() * 0.4, size: 2.4 + Math.random() * 1.6, drag: 1.2, grav: -140, rgb: [255, 176, 70] });
}

function smuAttach(view) {
  const ex = {
    F: null, S: null, t: 0, k: 1, light: 0.6, flick: 0, heat: 0, pulse: 0, gulp: 0, bulge: 0, bulgeV: 0, lastSt: '', hurtT: 0,
    expr: [1, 0, 0, 0], mouth: 0, greedy: 0, full: 50, band: 1, swell: 0,
    tassel: new PhysRope(5, 34, { grav: 1500, damp: 0.95 }),
    necklace: new PhysRope(SMU_COIN_N, 74, { grav: 1300, damp: 0.94 }),
    smoke: SMU_SMOKE_LEN.map(len => new PhysRope(SMU_SMOKE_SEG, len, { grav: -260, damp: 0.9, floor: 40 })),
    lotus: new OrbitSwarm(SMU_LOTUS_N, { radius: 110, flat: 0.34, speed: 0.55, hz: 1.5, zeta: 0.6 }),
    tears: [],
  };
  ex.lotus.items.forEach((q, i) => { q.seed = 3 + i * 9; q.bob = i * 1.7; });
  ex.ropes0 = { tassel: ex.tassel.seg, necklace: ex.necklace.seg, smoke: ex.smoke.map(r => r.seg) };
  ex.step = (F, T, S, live) => {
    ex.F = F; ex.S = S;
    const k = S.k || 1, s = S.R.s, Fr = smuFrame(S), f = Fr.f;
    ex.k = k;
    if (live) ex.t++;
    const tm = ex.t / 60;
    // o espírito não sangra: no lugar das feridas, o papel-moeda escapa e a lanterna rasga (fx/smeu.js)
    if (view.wounds && view.wounds.length) view.wounds.length = 0;
    // as cordas crescem com ele
    ex.tassel.seg = ex.ropes0.tassel * k; ex.necklace.seg = ex.ropes0.necklace * k;
    ex.smoke.forEach((r, i) => { r.seg = ex.ropes0.smoke[i] * k; });
    // fome: a luz de dentro (fraca e tremendo faminto, forte cheio)
    const full = F.smuFull === undefined ? 52 : F.smuFull, band = F.smuBand === undefined ? 1 : F.smuBand;
    ex.full += (full - ex.full) * 0.08; ex.band = band;
    const glow = clamp(S.P[PX.glow], 0, 1);
    ex.heat += (glow - ex.heat) * 0.2;
    ex.pulse *= 0.9; ex.swell *= 0.94;
    const hungry = clamp((34 - ex.full) / 34, 0, 1);
    if (live) ex.flick = hungry * (0.5 + 0.5 * Math.sin(tm * 23 + Math.sin(tm * 7) * 3)) * (Math.sin(tm * 3.1) > 0.3 ? 1 : 0.3);
    ex.light = clamp(0.28 + ex.full / 100 * 0.62 + ex.heat * 0.3 - ex.flick * 0.22 + ex.pulse * 0.3, 0.12, 1.2);
    // a boca rasgada vem da pose (bl); a expressão vem do estado
    ex.mouth = clamp(S.P[PX.bl] || 0, 0, 1);
    const pain = SMU_PAIN_ST.has(F.st) || ex.hurtT > 0;
    if (ex.hurtT > 0) ex.hurtT--;
    const O = typeof G !== 'undefined' && G && G.M && G.M.fighters ? G.M.fighters[1 - (F.slot || 0)] : null;
    ex.greedy += ((O && O.smuGreedT > 0 ? 1 : 0) - ex.greedy) * 0.1;
    const grin = F.st === 'attack' || F.st === 'cine' || ex.greedy > 0.5 || band === 2 || F.st === 'victory';
    const want = pain ? SMU_EXPR_PAIN : grin ? SMU_EXPR_GRIN : band === 0 ? SMU_EXPR_ANX : SMU_EXPR_CALM;
    for (let i = 0; i < 4; i++) ex.expr[i] += ((i === want ? 1 : 0) - ex.expr[i]) * (i === SMU_EXPR_PAIN ? 0.35 : 0.14);
    // o engolido mexendo dentro: o véu incha e o volume se mexe
    const eating = F.st === 'attack' && F.mv === 'SG';
    const target = eating ? (F.mf < 6 ? F.mf / 6 : F.mf > 54 ? Math.max(0, 1 - (F.mf - 54) / 6) : 1) : 0;
    ex.bulgeV += ((target - ex.bulge) * 0.18 - ex.bulgeV * 0.3);
    ex.bulge = clamp(ex.bulge + ex.bulgeV, 0, 1.3);
    if (eating && live && F.mf % 14 === 7) ex.gulp = 1;
    ex.gulp *= 0.86;
    // ---- a borla da lanterna ----
    const L = smuLanternAt(S), hr = S.R.hr;
    ex.tassel.step(smuLanternPt(L, hr, 0, -1.42), null, live);
    // ---- o colar de moedas: dos dois lados do pescoço, pende no peito ----
    const n0 = smuBodyAt(S, Fr, S.R.torso * 0.95, S.R.tw * 0.78 * Math.max(0.5, Fr.fa));
    const n1 = smuBodyAt(S, Fr, S.R.torso * 0.9, -S.R.tw * 0.86 * Math.max(0.5, Fr.fa));
    ex.necklace.step(n0, n1, live);
    // ---- fiapos de fumaça: das costas, dos ombros e do cotovelo de trás, sobem e ondulam ----
    const roots = [smuBodyAt(S, Fr, S.R.torso * 0.5, -S.R.tw * 0.7), smuBodyAt(S, Fr, S.R.torso * 0.85, -S.R.tw * 0.6), S.eB, smuBodyAt(S, Fr, S.R.torso * 0.2, -S.R.tw * 0.8)];
    ex.smoke.forEach((r, i) => {
      r.step(roots[i], null, live);
      if (!live) return;
      const P = r.pts;
      for (let j = 2; j < P.length; j++) P[j][0] += (-f * (0.25 + Math.abs(F.vx) / 900) + Math.sin(tm * 2.1 + i * 1.7 + j * 0.6) * 0.5) * (j / P.length);
    });
    // ---- as lanterninhas de lótus: 1 faminto, 3 saciado, 5 cheio ----
    const c = smuBodyAt(S, Fr, S.R.torso * 0.55, -12 * s);
    ex.lotus.radius = (78 + ex.full * 0.5) * k;
    ex.lotus.step(c[0], c[1], tm, live);
    if (!live) return;
    // brasas de papel queimado subindo por dentro e às vezes escapando
    if (ex.t % Math.max(4, Math.round(14 - ex.full * 0.08)) === 0) {
      const a = (ex.t * 0.37) % 1, b = (ex.t * 0.61) % 1;
      const p = smuBodyAt(S, Fr, S.R.torso * (0.15 + a * 0.75), (b - 0.5) * S.R.tw * 1.2);
      if (ex.t % 3 === 0) smuEmber(p[0], p[1], F.vx * 0.1);
    }
    // fumaça que se solta das bordas do véu (mais andando)
    const moving = Math.abs(F.vx) > 80;
    if (ex.t % (moving ? 5 : 11) === 0 && (S.P[PX.vis] > 0.4)) {
      const cl = view.cloths && view.cloths[0];
      if (cl && cl.ready) {
        const i = cl.idx((ex.t >> 2) % cl.cols, cl.rows - 1);
        smuWispParticle(cl.x[i], cl.y[i] - 4, -F.vx * 0.15 + (Math.random() - 0.5) * 30, -30 - Math.random() * 40, (12 + Math.random() * 10) * k);
      }
    }
  };
  ex.hit = (e, dmg) => {
    const m = 300 + Math.min(dmg, 140) * 6, d = e.dir || 1;
    ex.tassel.kick(e.px, e.py, d * m, -m * 0.5, 160);
    ex.necklace.kick(e.px, e.py, d * m, -m * 0.4, 180);
    for (const r of ex.smoke) r.kick(e.px, e.py, d * m * 1.4, -m * 0.6, 220);
    ex.lotus.kick(e.px, e.py, m * 0.5);
    ex.hurtT = 14;
    // a lanterna rasga um pouco a cada golpe forte (até seis rasgos, presos na lanterna)
    if (dmg >= 30 && ex.tears.length < 6) ex.tears.push({ a: (ex.t * 0.73 + dmg) % 1, b: ((ex.t * 0.29 + dmg * 0.17) % 1), r: 0.12 + Math.min(0.12, dmg / 900) });
  };
  ex.recoil = () => { ex.pulse = 1; };
  return ex;
}
