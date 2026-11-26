// Aparelho do Chama-Maré: tudo o que tem física própria em volta do corpo. As HASTES DOS OLHOS são duas cordas curtas e
// duras (PhysRope de 4 nós, que bóiam para cima e voltam para o ângulo de descanso como mola): cada uma olha para um lado,
// balançam no passo e chicoteiam no golpe. A CASCA é um corpo rígido preso às costas por uma mola (atrasa no passo, bate
// no corpo, gira no golpe levado); vestir uma nova a faz "pular" no lugar. Da casca pendem FIAPOS DE ALGA (duas cordas) e
// uma LINHA DE PESCA com boia (corda de 7 nós). Perto da boca, um enxame pequeno de BOLHAS (OrbitSwarm). As PATAS de
// enfeite (três pares a mais) andam por fase, do passo de banda. Só apresentação.
'use strict';

const CRBD_INK = '#1d0f08';
const CRBD_STALK_N = 4, CRBD_STALK_LEN = 34;
const CRBD_WEED_N = 5, CRBD_LINE_N = 7;

// referencial do corpo: u (do quadril ao pescoço), n (para a frente), f = lado, fa = achatamento no giro
function crbFrame(S) {
  const f = Math.sign(S.face) || 1, fa = Math.abs(S.face);
  let ux = S.neck[0] - S.hip[0], uy = S.neck[1] - S.hip[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  return { f, fa, ux, uy, nx: -uy * f, ny: ux * f };
}
// ponto no corpo: a ao longo do tronco, b para a frente (negativo: costas)
const crbBodyAt = (S, Fr, a, b) => [S.hip[0] + Fr.ux * a + Fr.nx * b * Math.max(0.5, Fr.fa), S.hip[1] + Fr.uy * a + Fr.ny * b * Math.max(0.5, Fr.fa)];
// onde a casca encosta nas costas
const crbShellRoot = (S, Fr) => crbBodyAt(S, Fr, S.R.torso * 0.6, -S.R.tw * 1.55);
// as raízes das hastes, no alto da cabeça (uma para trás, outra para a frente)
function crbStalkRoots(S) {
  const hr = S.R.hr, f = Math.sign(S.face) || 1, h = S.head;
  return [[h[0] - f * hr * 0.42, h[1] - hr * 0.72], [h[0] + f * hr * 0.38, h[1] - hr * 0.78]];
}

// estado mostrado na seleção (sem luta): de búzio, sem casca no chão
const crbShownShell = F => (F && F.crbShell !== undefined ? F.crbShell : 1);
const crbShownHp = F => (F && F.crbShellHp !== undefined ? F.crbShellHp : CRB_SHELLS[1].hp);

function crbSpring(a = 0) { return { a, v: 0 }; }
function crbSpringStep(sp, target, stiff, damp, lim) {
  sp.v += (target - sp.a) * stiff; sp.v *= damp; sp.a += sp.v;
  if (lim) sp.a = clamp(sp.a, -lim, lim);
}

function crbAttach(view) {
  const ex = {
    F: null, S: null, t: 0, live: false,
    stalks: [0, 1].map(() => new PhysRope(CRBD_STALK_N, CRBD_STALK_LEN, { grav: -900, damp: 0.86, floor: 40 })),
    look: [0.4, -0.6], lookV: [0, 0], lookT: [0, 0], blink: 0, spinEye: 0,
    shell: { x: 0, y: 0, vx: 0, vy: 0, a: 0, va: 0, pop: 0, kind: 1, hpK: 1 },
    prevRoot: null, prevRootV: [0, 0],
    weeds: [0, 1].map(() => new PhysRope(CRBD_WEED_N, 36, { grav: 900, damp: 0.95, floor: 0 })),
    line: new PhysRope(CRBD_LINE_N, 76, { grav: 1100, damp: 0.975, floor: -3 }),
    bubbles: new OrbitSwarm(5, { radius: 14, flat: 0.7, speed: 1.9, hz: 2.6, zeta: 0.5 }),
    walkPh: 0, clawK: 0, nervous: 0, wetK: 0, glint: 0, sandK: 0,
  };
  ex.step = (F, T, S, live) => {
    ex.F = F; ex.S = S; ex.live = live;
    if (live) ex.t++;
    const Fr = crbFrame(S), kind = crbShownShell(F), naked = kind === 0;
    // a casca mostrada segue a da simulação; vestir uma nova a faz pular
    if (kind !== ex.shell.kind) { if (kind) ex.shell.pop = 1; ex.shell.kind = kind; }
    ex.shell.hpK = kind ? clamp(crbShownHp(F) / CRB_SHELLS[kind].hp, 0, 1) : 0;
    ex.nervous += ((naked ? 1 : 0) - ex.nervous) * 0.08;
    if (live) {
      ex.shell.pop *= 0.86; ex.glint = (ex.glint + 0.006) % 1; ex.sandK *= 0.96; ex.wetK *= 0.995;
      ex.walkPh += Math.abs(F.vx || 0) * DT * (naked ? 0.07 : 0.05);
    }
    crbStepShell(ex, S, Fr, live);
    crbStepStalks(ex, S, live, naked);
    crbStepHangers(ex, S, Fr, live);
    // bolhas: rodam devagar perto da boca
    const H = S.head, f = Fr.f;
    ex.bubbles.step(H[0] + f * S.R.hr * 0.9, H[1] + S.R.hr * 0.55, ex.t * DT, live);
  };
  // um golpe levado: as hastes chicoteiam, a casca gira, a linha pula
  ex.hit = (e, dmg) => {
    const m = 200 + Math.min(dmg, 140) * 5, d = e.dir || 1;
    for (const st of ex.stalks) st.kick(e.px, e.py - 40, d * m * 1.4, -m * 0.5, 260);
    ex.shell.va += d * (0.05 + dmg * 0.0012) * (Math.sign(ex.S ? ex.S.face : 1) || 1);
    ex.shell.vx += d * Math.min(9, 2 + dmg * 0.06);
    ex.line.kick(e.px, e.py, d * m, -m * 0.6, 300);
    for (const w of ex.weeds) w.kick(e.px, e.py, d * m * 0.6, -m * 0.3, 260);
    ex.bubbles.kick(e.px, e.py, 260);
    ex.blink = 1;
  };
  // o próprio golpe acertou: a casca bate nas costas e os olhos tremem
  ex.recoil = () => { ex.shell.vx -= 2; ex.clawK = 1; for (const st of ex.stalks) st.kick(st.pts[3][0], st.pts[3][1], 0, -240, 40); };
  ex.land = (v) => { ex.shell.vy += Math.min(10, v * 0.004); ex.line.kick(ex.S ? ex.S.hip[0] : 0, -60, 0, v * 0.3, 400); };
  ex.splash = (k = 1) => { ex.wetK = Math.min(1, ex.wetK + k); };
  ex.sand = (k = 1) => { ex.sandK = Math.min(1, ex.sandK + k); };
  return ex;
}

// a casca: mola presa às costas, atrasa pela aceleração da raiz e gira de leve
function crbStepShell(ex, S, Fr, live) {
  const root = crbShellRoot(S, Fr), sh = ex.shell;
  if (!live) return;
  if (ex.prevRoot) {
    const vx = root[0] - ex.prevRoot[0], vy = root[1] - ex.prevRoot[1];
    const ax = clamp(vx - ex.prevRootV[0], -24, 24), ay = clamp(vy - ex.prevRootV[1], -24, 24);
    sh.vx -= ax * 0.55; sh.vy -= ay * 0.45; sh.va += -ax * 0.006 * Fr.f;
    ex.prevRootV = [vx, vy];
  }
  ex.prevRoot = root;
  // pesada (capacete) assenta devagar; leve (concha) balança mais
  const k = sh.kind === 2 ? 0.14 : sh.kind === 3 ? 0.2 : 0.17, damp = sh.kind === 2 ? 0.72 : 0.8;
  sh.vx += -sh.x * k; sh.vy += -sh.y * k; sh.va += -sh.a * 0.12;
  sh.vx *= damp; sh.vy *= damp; sh.va *= 0.82;
  sh.x = clamp(sh.x + sh.vx, -14, 14); sh.y = clamp(sh.y + sh.vy, -12, 12); sh.a = clamp(sh.a + sh.va, -0.5, 0.5);
}
// hastes: bóiam para cima (gravidade negativa) e uma mola as puxa para o ângulo de descanso de cada uma
function crbStepStalks(ex, S, live, naked) {
  const roots = crbStalkRoots(S), f = Math.sign(S.face) || 1, len = CRBD_STALK_LEN * S.R.s, seg = len / (CRBD_STALK_N - 1);
  const lean = S.P ? (S.P[PX.ln] + S.P[PX.hd]) * DEG : 0;
  for (let i = 0; i < 2; i++) {
    const st = ex.stalks[i];
    st.seg = seg;
    st.step(roots[i], null, live);
    // descanso: a de trás inclina para trás, a da frente para a frente; o corpo inclinado leva junto
    const base = -Math.PI / 2 + (i ? 0.28 : -0.34) * f + lean * 0.6;
    const wob = naked ? Math.sin(ex.t * 0.5 + i * 2) * 0.35 : Math.sin(ex.t * 0.05 + i * 1.7) * 0.08;
    const a = base + wob * f;
    for (let j = 1; j < CRBD_STALK_N; j++) {
      const want = [roots[i][0] + Math.cos(a) * seg * j, roots[i][1] + Math.sin(a) * seg * j];
      const P = st.pts[j];
      P[0] = lerp(P[0], want[0], 0.32); P[1] = lerp(P[1], want[1], 0.32);
    }
  }
  if (!live) return;
  // os olhos olham cada um para um lado e trocam de alvo de vez em quando; sem casca, giram de medo
  for (let i = 0; i < 2; i++) {
    if ((ex.t + i * 37) % (naked ? 23 : 97) === 0) ex.lookT[i] = Math.sin(ex.t * 12.9898 + i * 78.233) * Math.PI;
    if (naked) ex.lookT[i] += 0.25 * (i ? 1 : -1);
    let d = ex.lookT[i] - ex.look[i];
    d = Math.atan2(Math.sin(d), Math.cos(d));
    ex.lookV[i] = (ex.lookV[i] + d * 0.2) * 0.6;
    ex.look[i] += ex.lookV[i];
  }
  ex.blink = Math.max(0, ex.blink - 0.12);
  if (ex.t % 211 === 0) ex.blink = 1;
}
// alga e linha de pesca penduradas na casca (somem sem casca)
function crbStepHangers(ex, S, Fr, live) {
  const root = crbShellRoot(S, Fr), sh = ex.shell, s = S.R.s;
  const back = [-Fr.nx, -Fr.ny], up = [Fr.ux, Fr.uy];
  const c = [root[0] + sh.x + back[0] * 16 * s, root[1] + sh.y + back[1] * 16 * s];
  const at = (a, b) => [c[0] + up[0] * a * s + back[0] * b * s, c[1] + up[1] * a * s + back[1] * b * s];
  ex.weeds[0].step(at(-14, 18), null, live);
  ex.weeds[1].step(at(-4, 24), null, live);
  ex.line.step(at(34, 4), null, live);
}
