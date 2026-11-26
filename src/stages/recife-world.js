// The Ocean Dawn · Recife na Maré Baixa, a física do cenário: o banco de areia entre piscinas de arenito, com a maré
// subindo. O nível do Espelho vem do estado da regra Maré (G.M.ruleS.level) e a fundura por posição segue a mesma
// curva d(x) dela: as pontas enchem antes do centro. Pegadas na areia molhada (a água apaga), cardumes que fogem dos pés
// e dos respingos, caranguejos que correm para a toca em golpe forte, cracas que caem do bloco de recife no quique de
// parede e, no KO, a água recua de uma vez e volta numa onda mansa. Um segundo antes de cada marca da maré, uma ondulação
// entra pelas pontas e a areia escurece onde a água vai chegar.
// Só apresentação: nada aqui entra na simulação, e o único sorteio é a semente própria do mundo. Com a regra desligada
// (G.M.ruleS nulo) o cenário roda o próprio relógio de enfeite: um fio d'água junto às paredes, e nada de aviso.
'use strict';

const RCF_SEED = 6151;
const RCF_SHELL = 'rcfShell';

// tetos da ficha (§5.2): 36 peixes, 40 pegadas, 80 respingos (os do Espelho)
const RCF_SCHOOLS = 3, RCF_SCHOOL_N = 12, RCF_MAX_FISH = RCF_SCHOOLS * RCF_SCHOOL_N;
const RCF_MAX_PRINTS = 40, RCF_MAX_GRAINS = 60, RCF_MAX_CHIPS = 24, RCF_MAX_SCARS = 10;
// cracas e pedra soltas no quique: tons das cracas pintadas na parede (creme com a boca escura) e do arenito molhado
const RCF_SHELL_TONES = [[214, 206, 190], [196, 186, 166], [168, 156, 136], [226, 218, 200]];
const RCF_STONE = [150, 128, 98];
const RCF_LIT = 0.9, RCF_CHIP_WET = 0.04;
const RCF_CRABS = [[-760, 62], [-430, 30], [-140, 80], [300, 44], [650, 72]]; // tocas: x e profundidade no chão

// profundidades: as três primeiras no enquadramento do céu (rcfSkyFrame), o resto no de sempre (Biombo.frameOf)
const RCF_P = { sky: 0, beach: 0.02, sea: 0.04, boat: [0.05, 0.075, 0.1], reef: 0.32 };
const RCF_SKY_SC = 0.66, RCF_ZREF = 2, RCF_ZRESP = 0.5;
const RCF_REF_V = { x: 0, y: 0, w: 1920, h: 1080 };
const RCF_REF_CAM = { x: 0, y: -162, s: 2, ox: 0, oy: 0 };
const RCF_HORIZON = -600;  // na camada do céu
const RCF_SUN = { x: 700, r: 40, rise: 330 };
const RCF_MOON = { x: -1180, y: -1000, r: 28 };

// maré: a curva da regra (cópia de reserva: a de verdade é STAGE_RULES.pvvTide.depth)
const RCF_TIDE_FULL = 4200, RCF_MARKS = 4;
const RCF_DECO = 0.05, RCF_DECO_AMP = 0.012;   // enfeite sem regra: um fio d'água só junto às paredes
const RCF_WARN = 60;                            // quadros de aviso antes de cada marca (um segundo)
const RCF_AHEAD = 1.5;                          // a areia escurece onde a água chega no próximo segundo e meio
const RCF_TRANS_RATE = 0.7;                     // troca de round: o nível visível anda até o novo (por segundo)
// KO e final de supremo: a água recua de uma vez (0,5 s), fica (1,1 s) e volta numa onda mansa (2 s)
const RCF_EBB = { out: 0.5, hold: 1.1, back: 2.0, low: 0.12 };

// pés, pegadas e sons
const RCF_FOOT_DOWN = -7, RCF_PRINT_GAP = 7, RCF_PRINT_DRY = 0.04;
const RCF_STEP_GAP = 0.14, RCF_WADE_GAP = 0.3;

// cardumes e caranguejos
const RCF_FISH_Y = [16, 132];
const RCF_FISH_SEE = 0.05;         // fundura mínima para um peixe aparecer
const RCF_FEAR_FOOT = 120, RCF_FEAR_SPLASH = 300, RCF_FISH_FLEE = 520, RCF_FISH_CRUISE = 70;
const RCF_CRAB_REACH = 820, RCF_CRAB_RUN = 360, RCF_CRAB_WALK = 34, RCF_CRAB_WET = 0.05;

const RecifeWorld = { shellKind: RCF_SHELL };

// ---------- enquadramento ----------
// céu, praia e mar: como o parallaxLayer, mas a escala segue o zoom só de leve (o horizonte fica acima das cabeças)
function rcfSkyFrame(cam, V, p) {
  const k = V.h / 1080, z = cam.s / k;
  const sky = k * RCF_SKY_SC * Math.pow(z / RCF_ZREF, RCF_ZRESP);
  const sc = sky + (cam.s - sky) * p;
  return { sc, gx: V.x + V.w / 2 + (cam.ox || 0) * p - cam.x * p * sc, gy: V.y + V.h / 2 + (cam.oy || 0) * p - cam.y * cam.s };
}

function rcfView(G) {
  const cam = G && typeof Camera !== 'undefined' && Camera.ready ? Camera : (G && G.cam) || RCF_REF_CAM;
  const V = typeof Display !== 'undefined' && Display.view ? Display.view : RCF_REF_V;
  return { cam, V };
}

// ---------- maré ----------
function rcfDepth(L, x) {
  if (typeof STAGE_RULES !== 'undefined' && STAGE_RULES.pvvTide && STAGE_RULES.pvvTide.depth) return STAGE_RULES.pvvTide.depth(L, x);
  return clamp(1.3 * L - 0.45 * (1 - Math.abs(x) / 1000), 0, 1);
}
const rcfTideConst = () => (typeof PVV_TIDE !== 'undefined' ? PVV_TIDE : { rise: 1.3, bank: 0.45, half: 1000, full: RCF_TIDE_FULL, marks: RCF_MARKS });

// |x| da beira da água para o nível L (a água cobre de |x| = beira até a parede); 0 = tudo coberto
function rcfEdge(L) {
  const T = rcfTideConst();
  return clamp(T.half * (1 - (T.rise * L) / T.bank), 0, T.half);
}

// estado da regra Maré, se é ela que está ligada; senão nulo (chave desligada ou outra regra forçada)
function rcfTide(G) {
  const M = G && G.M, S = M && M.ruleS;
  if (!S || typeof S.level !== 'number' || (M.ruleId && M.ruleId !== 'pvvTide')) return null;
  return S;
}

// a regra age neste quadro? (sim.js: só na fase de luta; nunca na apresentação, no KO ou no fim do round)
const rcfRuleActs = G => !!(G && G.M && G.M.phase === 'fight');

// quadros até a próxima marca (Infinity no treino ou na cheia)
function rcfWait(G, S) {
  if (!S || (G.M && G.M.training) || S.mark >= rcfTideConst().marks) return Infinity;
  const T = rcfTideConst(), at = (S.mark + 1) / T.marks;
  return Math.max(0, Math.ceil((at - S.level) * T.full));
}

// ---------- construção ----------
function rcfMakeWater() {
  if (typeof Espelho === 'undefined') return null;
  return Espelho.make({
    x0: -1400, x1: 1400, cells: 96, y: 0, tension: 0.03, damp: 0.985, deep: 30, near: 420, level: RCF_DECO,
    depthAt: (x, L) => rcfDepth(L, x), reflect: 1, caustics: 0.6, rays: 0.45, key: 'rcf:agua', seed: RCF_SEED + 3,
    palette: {
      day: { top: [150, 226, 206], mid: [84, 190, 178], deep: [30, 128, 140], refl: [18, 52, 60], line: [244, 255, 250], foam: [255, 255, 255], drop: [70, 160, 160] },
      night: { top: [92, 124, 156], mid: [52, 82, 118], deep: [18, 34, 66], refl: [8, 14, 28], line: [206, 222, 246], foam: [220, 232, 250], drop: [104, 136, 180] },
    },
    onSplash: (x, f, kind, slot) => rcfOnSplash(x, f, kind, slot),
  });
}

function rcfBuildFish(W, rr) {
  W.schools = []; W.fish = [];
  for (let s = 0; s < RCF_SCHOOLS; s++) {
    const side = s === 1 ? 1 : -1, cx = side * (1150 + rr() * 60);
    W.schools.push({ cx, cy: lerp(RCF_FISH_Y[0], RCF_FISH_Y[1], 0.3 + 0.4 * rr()), vx: 0, vy: 0, tx: cx, ty: 70, fear: 0, wander: rr() * 3, side, seen: 0 });
    for (let i = 0; i < RCF_SCHOOL_N; i++) {
      const a = (i / RCF_SCHOOL_N) * TAU, r = 10 + rr() * 26;
      W.fish.push({ s, ox: Math.cos(a) * r * 1.8, oy: Math.sin(a) * r * 0.55, x: cx, y: 70, vx: 0, vy: 0, ph: rr() * TAU, size: 6.5 + rr() * 3.5, face: 1 });
    }
  }
}

function rcfBuildCrabs(W, rr) {
  W.crabs = RCF_CRABS.map(([hx, hy], i) => ({ hx, hy, x: hx + (rr() - 0.5) * 40, y: hy, st: 'out', t: 1 + rr() * 2, dir: rr() < 0.5 ? -1 : 1, leg: rr() * TAU, size: 0.8 + rr() * 0.4, tint: i % 3 }));
}

// recomeça o mundo inteiro a partir da semente (começo de cada partida e carregamento do arquivo)
function rcfWorldReset() {
  const W = RecifeWorld, rr = rng(RCF_SEED);
  W.rr = rr; W.t = 0; W.G = null; W.M = null;
  W.level = RCF_DECO; W.target = RCF_DECO; W.trans = false; W.ebb = null; W.swell = null; W.warn = 0; W.flash = 0;
  W.mark = 0; W.ruled = false; W.ruleS = null; W.inkK = null; W.tame = null; W.edge = rcfEdge(RCF_DECO); W.sfxT = {}; W.drawn = { ruler: 0, preview: 0 };
  W.prints = []; W.feet = null; W.lastPrint = [null, null, null, null];
  W.grains = []; W.chips = []; W.scars = { '-1': [], 1: [] };
  rcfBuildFish(W, rr);
  rcfBuildCrabs(W, rr);
  if (!W.agua) W.agua = rcfMakeWater();
  if (W.agua) { W.agua.reset(); W.agua.level = W.level; }
  if (typeof Molhado !== 'undefined') { Molhado.reset(); if (W.agua) Molhado.surface = W.agua; }
}

// ---------- sons ----------
function rcfSfx(W, name, g, gap = 0.08) {
  if (typeof Sound === 'undefined') return;
  if ((W.sfxT[name] || 0) > 0) return;
  W.sfxT[name] = gap;
  Sound.sfx(name, clamp(g, 0.05, 1));
}

// o Espelho avisa cada respingo: o som certo para o tipo e os peixes fogem
function rcfOnSplash(x, f, kind) {
  const W = RecifeWorld;
  if (kind === 'step') rcfSfx(W, 'rcfWade', 0.14 + f * 0.6, 0.09);
  else rcfSfx(W, 'rcfSplash', kind === 'body' ? 0.45 + f * 0.5 : 0.18 + f * 0.6, 0.06);
  rcfScare(W, x, f >= 0.25 ? RCF_FEAR_SPLASH : RCF_FEAR_FOOT * 1.4);
}

// ---------- nível visível ----------
function rcfEbbFactor(E) {
  const t = E.t, { out, hold, back, low } = RCF_EBB;
  if (t < out) return lerp(1, low, Ease.sine ? Ease.sine(t / out) : t / out);
  if (t < out + hold) return low;
  const u = clamp((t - out - hold) / back, 0, 1);
  return lerp(low, 1, 1 - Math.pow(1 - u, 2));
}

function rcfStartEbb(W) {
  if (W.ebb) return;
  W.ebb = { t: 0, back: false };
  rcfSfx(W, 'rcfEbb', 0.8, 0.5);
  rcfScare(W, 0, 4000);
}

function rcfStepLevel(W, G, dt) {
  const S = rcfTide(G);
  W.ruled = !!S;
  // estado novo da regra = round novo (com o skipIntro não vem roundStart): o refluxo do KO anterior acaba aqui
  if (S && S !== W.ruleS) { if (W.ruleS) { W.ebb = null; W.swell = null; W.trans = true; } W.ruleS = S; }
  const target = S ? S.level : RCF_DECO + RCF_DECO_AMP * Math.sin(W.t * 0.4);
  if (Math.abs(target - W.target) > 0.05) W.trans = true;   // round novo, treino: anda até o novo nível
  W.target = target;
  // a transição é só enfeite de quando a regra está parada (apresentação do round, KO, fim de round); com a luta
  // correndo (o skipIntro do modo demonstração e do ?skip começa o round já em luta) a água desenhada é a da regra
  if (W.trans && rcfRuleActs(G)) { W.trans = false; W.level = target; }
  if (W.ebb) {
    const E = W.ebb;
    E.t += dt;
    if (!E.back && E.t >= RCF_EBB.out + RCF_EBB.hold) { E.back = true; rcfSfx(W, 'rcfSwell', 0.7, 0.5); }
    if (E.back && W.agua) rcfSwellKick(W, clamp((E.t - RCF_EBB.out - RCF_EBB.hold) / RCF_EBB.back, 0, 1), 0.9);
    W.level = target * rcfEbbFactor(E);
    if (E.t >= RCF_EBB.out + RCF_EBB.hold + RCF_EBB.back) { W.ebb = null; W.level = target; }
  } else if (W.trans) {
    W.level = approach(W.level, target, RCF_TRANS_RATE * dt);
    if (Math.abs(W.level - target) < 1e-4) { W.level = target; W.trans = false; }
  } else W.level = target;
  W.edge = rcfEdge(W.level);
  rcfStepWarn(W, G, S, dt);
}

// um segundo antes de cada marca: a ondulação entra pelas pontas e a régua pisca
function rcfStepWarn(W, G, S, dt) {
  W.warn = Math.max(0, W.warn - dt * 1.6);
  W.flash = Math.max(0, W.flash - dt * 0.9);
  if (!S) { W.swell = null; W.mark = 0; return; }
  W.mark = S.mark;
  const wait = rcfWait(G, S);
  if (wait <= RCF_WARN && wait > 0) {
    W.warn = 1;
    if (!W.swell || W.swell.mark !== S.mark + 1) { W.swell = { t: 0, mark: S.mark + 1 }; rcfSfx(W, 'rcfSwell', 0.5, 0.6); }
  }
  if (W.swell) {
    W.swell.t += dt;
    if (W.agua && W.swell.t < 1.2) rcfSwellKick(W, W.swell.t / 1.2, 0.55);
    if (W.swell.t > 2.4) W.swell = null;
  }
}

// a ondulação que entra pelas duas pontas e corre até a beira da água (u de 0 a 1)
function rcfSwellKick(W, u, amp) {
  const A = W.agua, wall = (typeof WALL_FACE !== 'undefined' ? WALL_FACE : 986);
  const x = lerp(wall + 120, Math.max(W.edge - 40, 0), u);
  for (const s of [-1, 1]) A.kick(s * x, amp * (1 - u * 0.6), 1.6);
}

// ---------- pegadas ----------
function rcfFootsteps(W, G) {
  if (!G || !G.views || !G.M || !G.M.fighters) return;
  const first = !W.feet;
  if (first) W.feet = [false, false, false, false];
  let k = 0;
  G.views.forEach((view, i) => {
    const F = G.M.fighters[i], S = view && view.S;
    for (const j of ['fF', 'fB']) {
      const foot = S && S[j], down = !!F && F.y > -4 && !!foot && foot[1] > RCF_FOOT_DOWN;
      if (down && !W.feet[k] && !first) rcfStep(W, F, foot[0], i, k);
      W.feet[k++] = down;
    }
  });
}

function rcfStep(W, F, x, slot, k) {
  const sp = Math.min(900, Math.abs(F.vx || 0));
  rcfScare(W, x, RCF_FEAR_FOOT);
  if (W.agua && W.agua.depth(x) > RCF_PRINT_DRY) return; // na água o Espelho cuida do passo
  if (sp > 110) rcfSfx(W, 'rcfStep', clamp(sp / 1500, 0.08, 0.3), RCF_STEP_GAP);
  const last = W.lastPrint[k];
  if (last && Math.abs(last.x - x) < RCF_PRINT_GAP && W.prints.includes(last)) return;
  const p = { x, slot, side: k % 2, face: F.face || (F.vx < 0 ? -1 : 1), age: 0, wash: 0 };
  W.prints.push(p);
  W.lastPrint[k] = p;
  while (W.prints.length > RCF_MAX_PRINTS) W.prints.shift();
}

// a água que chega apaga a pegada (meio segundo)
function rcfStepPrints(W, dt) {
  for (let i = W.prints.length - 1; i >= 0; i--) {
    const p = W.prints[i];
    p.age += dt;
    if (W.agua && W.agua.depth(p.x) > 0.02) p.wash += dt / 0.5;
    if (p.wash >= 1) W.prints.splice(i, 1);
  }
}

// ---------- cardumes ----------
function rcfScare(W, x, reach) {
  let any = false;
  for (const S of W.schools) {
    const d = S.cx - x;
    if (Math.abs(d) > reach || S.seen < 0.2) continue;
    S.fear = 1;
    S.vx = (d >= 0 ? 1 : -1) * RCF_FISH_FLEE * (0.8 + W.rr() * 0.4);
    S.vy = (W.rr() - 0.5) * 160;
    any = true;
  }
  if (any) rcfSfx(W, 'rcfFish', 0.35, 0.4);
}

// alvo do cardume: um ponto fundo do lado dele (a água começa nas pontas)
function rcfSchoolTarget(W, S) {
  const A = W.agua, wall = (typeof WALL_FACE !== 'undefined' ? WALL_FACE : 986) - 30;
  const edge = Math.min(W.edge + 90, wall - 40);
  const side = S.side, x0 = side * edge, x1 = side * wall;
  const u = W.rr(), x = lerp(x0, x1, u);
  if (A && A.depth(x) < 0.15 && W.edge < 120) return (W.rr() - 0.5) * 1600; // maré cheia: vale o palco todo
  return x;
}

function rcfStepSchools(W, G, dt) {
  const A = W.agua;
  for (const S of W.schools) {
    S.wander -= dt;
    if (S.wander <= 0) { S.tx = rcfSchoolTarget(W, S); S.ty = lerp(RCF_FISH_Y[0] + 10, RCF_FISH_Y[1] - 10, W.rr()); S.wander = 2 + W.rr() * 3; }
    const d = A ? A.depth(S.cx) : 0;
    if (d < RCF_FISH_SEE && S.fear < 0.5) S.tx = S.side * ((typeof WALL_FACE !== 'undefined' ? WALL_FACE : 986) + 160); // seca: vai para fora
    if (S.fear > 0) S.fear = Math.max(0, S.fear - dt * 1.2);
    else {
      const ax = clamp((S.tx - S.cx) * 1.4, -RCF_FISH_CRUISE * 4, RCF_FISH_CRUISE * 4), ay = (S.ty - S.cy) * 1.2;
      S.vx += (ax - S.vx) * Math.min(1, dt * 1.5);
      S.vy += (ay - S.vy) * Math.min(1, dt * 1.5);
    }
    S.vx *= 1 - dt * 0.8; S.vy *= 1 - dt * 1.2;
    S.cx = clamp(S.cx + S.vx * dt, -1350, 1350);
    S.cy = clamp(S.cy + S.vy * dt, RCF_FISH_Y[0], RCF_FISH_Y[1]);
    const want = A ? clamp((A.depth(S.cx) - RCF_FISH_SEE) / 0.08, 0, 1) : 0;
    S.seen += (want - S.seen) * Math.min(1, dt * 2.5);
  }
  for (const f of W.fish) rcfStepFish(W, f, dt);
}

// cada peixe segue o seu lugar no cardume; com medo, espalha (mais solto e mais rápido)
function rcfStepFish(W, f, dt) {
  const S = W.schools[f.s], loose = 1 + S.fear * 2.2;
  f.ph += dt * (6 + S.fear * 10);
  const tx = S.cx + f.ox * loose + Math.sin(f.ph * 0.3 + f.oy) * 8, ty = S.cy + f.oy * loose + Math.cos(f.ph * 0.23 + f.ox) * 4;
  const k = 3.2 + S.fear * 4;
  f.vx += ((tx - f.x) * k - f.vx) * Math.min(1, dt * 4);
  f.vy += ((ty - f.y) * k - f.vy) * Math.min(1, dt * 4);
  f.x += f.vx * dt; f.y = clamp(f.y + f.vy * dt, RCF_FISH_Y[0] - 6, RCF_FISH_Y[1] + 6);
  if (Math.abs(f.vx) > 12) f.face = f.vx > 0 ? 1 : -1;
}

// ---------- caranguejos ----------
function rcfStepCrabs(W, dt) {
  const A = W.agua;
  for (const c of W.crabs) {
    c.t -= dt;
    const wet = A && A.depth(c.hx) > RCF_CRAB_WET;
    if (c.st === 'out') {
      if (wet || (A && A.depth(c.x) > RCF_CRAB_WET)) { c.st = 'run'; continue; }
      if (c.t <= 0) { c.dir = W.rr() < 0.5 ? -1 : 1; c.t = 0.6 + W.rr() * 2.2; c.walk = W.rr() < 0.55; }
      if (c.walk) { c.x = clamp(c.x + c.dir * RCF_CRAB_WALK * dt, c.hx - 70, c.hx + 70); c.leg += dt * 14; }
    } else if (c.st === 'run') {
      const d = c.hx - c.x;
      c.dir = d >= 0 ? 1 : -1;
      c.x += c.dir * Math.min(Math.abs(d), RCF_CRAB_RUN * dt);
      c.leg += dt * 40;
      if (Math.abs(c.hx - c.x) < 1) { c.st = 'in'; c.t = 3.2 + W.rr() * 2.8; }
    } else if (c.t <= 0 && !wet) { c.st = 'out'; c.t = 0.8 + W.rr(); c.walk = false; }
  }
}

function rcfCrabsRun(W, x, reach) {
  for (const c of W.crabs) if (c.st === 'out' && Math.abs(c.x - x) < reach) { c.st = 'run'; }
}

// ---------- areia e cracas soltas ----------
function rcfSandPuff(W, x, n, power) {
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + (W.rr() - 0.5) * 1.9, sp = (180 + W.rr() * 380) * power;
    W.grains.push({ x: x + (W.rr() - 0.5) * 30, y: -2, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, z: 4 + W.rr() * 60, s: 1.6 + W.rr() * 2.4, life: 0 });
  }
  while (W.grains.length > RCF_MAX_GRAINS) W.grains.shift();
}

function rcfStepBits(W, dt) {
  for (let i = W.grains.length - 1; i >= 0; i--) {
    const g = W.grains[i];
    g.vy += 2400 * dt; g.x += g.vx * dt; g.y += g.vy * dt; g.life += dt;
    if ((g.y >= 0 && g.vy > 0) || g.life > 2) W.grains.splice(i, 1);
  }
  for (let i = W.chips.length - 1; i >= 0; i--) {
    const c = W.chips[i];
    if (c.rest) { c.rest += dt; if (c.rest > 3) W.chips.splice(i, 1); continue; }
    c.vy += 2000 * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.rot += c.w * dt;
    if (c.y < c.floor || c.vy < 0) continue;
    c.y = c.floor;
    if (W.agua && W.agua.depth(c.x) > RCF_CHIP_WET) { W.agua.splash(c.x, 0.06, { kind: 'chip' }); W.chips.splice(i, 1); continue; }
    c.rest = 0.001; c.vx = 0; c.vy = 0;
  }
}

// cor de uma peça que não passa pela luz do cenário (as do Kairos são iluminadas por uma luz branca fixa): já sai com a
// luz do momento, mais escura e azulada de noite
function rcfLit(rgb, k) {
  const c = typeof Alvorada !== 'undefined' && Alvorada.shade ? Alvorada.shade(rgb, k, RCF_LIT) : rgb;
  return c.map(v => Math.round(clamp(v, 0, 255)));
}

// pedra do recife para as lascas automáticas do Kairos no quique (Kairos.stoneOf lê stage.ink): arenito molhado com a
// luz do momento, em vez de um bege fixo que de noite brilhava como pipoca
function rcfStageInk(W, k) {
  const q = Math.round(k * 32) / 32;
  if (W.inkK === q || typeof STAGES === 'undefined' || !STAGES.recife) return;
  W.inkK = q;
  STAGES.recife.ink = rcfLit(RCF_STONE, q);
}

// craca que cai na água afunda (some com um respingo pequeno); na areia fica até a vida acabar
function rcfShellLand(x, q) {
  const A = RecifeWorld.agua;
  if (!A || A.depth(x) <= RCF_CHIP_WET) return;
  A.splash(x, 0.06, { kind: 'chip' });
  q.age = q.life;
}

// As pedras automáticas do Kairos (kairos.js, para todos os cenários: 9 'rock' de tamanho 12 no quique de parede,
// jogadas para a câmera; 8 no quique no chão; 16 no final de supremo) aqui viravam pedras do tamanho de um punho que
// passavam pela cara de quem estava na parede e boiavam na água na frente, até perto do HUD. O motor não tem gancho
// para o cenário trocar essa resposta (pedido para a integração); até lá o recife marca as pedras que já existiam no
// evento e, no passo seguinte (o Kairos põe as novas depois do onEvent do cenário), mexe só nas novas da faixa do
// evento: na parede viram lascas de arenito rentes ao plano da luta que afundam na água; no chão ou no supremo dentro
// d'água somem (o respingo do Espelho é a reação). Só apresentação; sem o Debris (testes sem WebGL) não faz nada.
const RCF_ROCK_TAME = { size: 0.42, speed: 0.55, z: 4, vz: 0.05, reach: 80 };
function rcfRocks() {
  return typeof Debris !== 'undefined' && Debris.kinds && Debris.kinds.rock ? Debris.kinds.rock.items : null;
}
// x0..x1: faixa onde o Kairos vai soltar as pedras deste evento; drown: somem (na água)
function rcfMarkRocks(W, x0, x1, drown) {
  const L = rcfRocks();
  if (!L) return;
  for (const q of L) q.rcf = 1;
  W.tame = { x0, x1, drown };
}
function rcfTameRocks(W) {
  const J = W.tame, L = J ? rcfRocks() : null;
  W.tame = null;
  if (!L) return;
  const T = RCF_ROCK_TAME;
  for (const q of L) {
    if (q.rcf) continue;
    q.rcf = 1;
    if (q.x < J.x0 || q.x > J.x1) continue;
    if (J.drown) { q.age = q.life; continue; }
    q.size *= T.size; q.vx *= T.speed; q.vy *= T.speed; q.vz *= T.vz; q.z = Math.min(q.z, T.z);
    q.onLand = rcfShellLand;
  }
}
// queda ou supremo: se for dentro d'água, as pedras do Kairos daquele ponto somem
function rcfMarkSplashRocks(W, x) {
  if (W.agua && W.agua.depth(x) > RCF_CHIP_WET) rcfMarkRocks(W, x - RCF_ROCK_TAME.reach, x + RCF_ROCK_TAME.reach, true);
}

// quique na parede: o bloco de recife solta cracas (peças 3D do Kairos e lascas no plano da luta) e fica a cicatriz.
// Cracas do tamanho das pintadas na parede, caindo rente ao bloco (para baixo e para fora, quase no plano da luta: não
// vêm para cima da câmera nem passam pela cara de quem está perto), com a luz do momento, e afundam na água.
function rcfWall(W, s, y, G) {
  const wall = typeof WALL_FACE !== 'undefined' ? WALL_FACE : 986, x = s * (wall - 8), yy = clamp(y || -140, -520, -30);
  const k = W.k !== undefined ? W.k : 1;
  for (let i = 0; i < 6; i++) {
    W.chips.push({ x: x - s * W.rr() * 14, y: yy + (W.rr() - 0.5) * 70, vx: -s * (50 + W.rr() * 120), vy: -(W.rr() * 160), rot: W.rr() * TAU, w: (W.rr() - 0.5) * 14, s: 2 + W.rr() * 2.6, floor: 6 + W.rr() * 40, rest: 0 });
  }
  while (W.chips.length > RCF_MAX_CHIPS) W.chips.shift();
  const L = W.scars[s];
  L.push({ y: yy + (W.rr() - 0.5) * 60, d: 6 + W.rr() * 30, r: 5 + W.rr() * 5, a: 1 });
  while (L.length > RCF_MAX_SCARS) L.shift();
  if (typeof Kairos !== 'undefined') {
    Kairos.debris(RCF_SHELL, x, yy, 5, { dir: s > 0 ? 160 : 20, spread: 50, speed: 170, size: 3.2, life: 1.6, colors: RCF_SHELL_TONES.map(c => rcfLit(c, k)), z: 4, vz: 16, onLand: rcfShellLand });
  }
  rcfMarkRocks(W, s > 0 ? 0 : -Infinity, s > 0 ? Infinity : 0, false);
  rcfCrabsRun(W, x, RCF_CRAB_REACH);
  rcfScare(W, x, RCF_FEAR_SPLASH * 1.6);
  rcfSfx(W, 'rcfShell', 0.8, 0.12);
}

function rcfBigHit(W, x, G) {
  rcfCrabsRun(W, x, RCF_CRAB_REACH);
  rcfScare(W, x, RCF_FEAR_SPLASH * 1.4);
  const A = W.agua;
  if (A && A.depth(x) > 0.04) A.splash(x, 0.45, { kind: 'splash', wide: 1.4 });
  else rcfSandPuff(W, x, 14, 1);
}

function rcfFall(W, e, G, power) {
  const A = W.agua, x = e.x || 0;
  rcfCrabsRun(W, x, RCF_CRAB_REACH * 0.8);
  rcfScare(W, x, RCF_FEAR_SPLASH);
  if (!A || A.depth(x) <= 0.04) { rcfSandPuff(W, x, 20, power); rcfSfx(W, 'rcfStep', 0.6 * power, 0.1); }
}

// ---------- passo ----------
function rcfLook(W, G) {
  const A = W.agua;
  if (!A) return;
  const k = typeof Alvorada !== 'undefined' ? Alvorada.smooth(G) : 1;
  W.k = k;
  rcfStageInk(W, k);
  A.level = W.level; A.k = k;
  A.light = typeof Alvorada !== 'undefined' ? Alvorada.tint(k) : [255, 246, 228];
  const { cam, V } = rcfView(G), f = rcfSkyFrame(cam, V, 0);
  A.sunX = cam.x + (RCF_SUN.x * f.sc) / (cam.s || 1);
  A.glint = clamp((k - 0.38) * 3, 0, 1) * 0.85;
}

function rcfWorldStep(dt, G) {
  const W = RecifeWorld;
  if (G && G.M !== W.M) { W.M = G ? G.M : null; }
  W.G = G || null;
  rcfTameRocks(W);
  for (const n in W.sfxT) W.sfxT[n] -= dt;
  if (W.agua) {
    if (typeof Molhado !== 'undefined') Molhado.surface = W.agua;
    rcfLook(W, G);
    W.agua.step(dt, G);
  }
  if (typeof Molhado !== 'undefined') Molhado.step(dt, G);
  if (G && G.M && G.M.hitstop > 0) return; // no hitstop o mundo congela junto com os lutadores
  W.t += dt;
  rcfStepLevel(W, G, dt);
  if (W.agua) W.agua.level = W.level;
  rcfFootsteps(W, G);
  rcfStepPrints(W, dt);
  rcfStepSchools(W, G, dt);
  rcfStepCrabs(W, dt);
  rcfStepBits(W, dt);
  rcfWading(W, G);
}

// quem anda com água pela canela faz barulho de água (o Espelho sabe quem está vadeando)
function rcfWading(W, G) {
  const T = W.agua && W.agua.trk;
  if (!T) return;
  for (let s = 0; s < 2; s++) if (T.wading[s] > 0.25) rcfSfx(W, 'rcfWade', 0.12 + 0.3 * T.wading[s] * (0.5 + W.level), RCF_WADE_GAP);
}

// ---------- reações ----------
function rcfTideMark(W, e) {
  W.flash = 1;
  W.swell = null;
  if (W.agua) {
    const x = Math.max(W.edge, 60);
    for (const s of [-1, 1]) { W.agua.kick(s * x, 3, 2.4); W.agua.splash(s * Math.max(x + 40, 300), 0.35, { kind: 'mark', wide: 2 }); }
  }
  rcfScare(W, 0, 3000);
  rcfSfx(W, 'rcfTideMark', 0.5 + 0.12 * (e.mark || 1), 0.5);
}

function rcfWorldEvent(e, G) {
  const W = RecifeWorld, A = W.agua;
  switch (e.type) {
    case 'hit':
      if (e.ko) { rcfBigHit(W, e.px || 0, G); rcfStartEbb(W); }
      else if ((e.big || 0) >= 2) rcfBigHit(W, e.px || 0, G);
      break;
    // supremo: o refluxo só no que nocauteia (a luta acaba ali); no que não mata a regra segue freando pela fundura
    // real, então a água desenhada fica no nível dela
    case 'cineFinal': rcfBigHit(W, e.px || 0, G); rcfMarkSplashRocks(W, e.px || 0); if (e.ko) rcfStartEbb(W); break;
    case 'wallBounce': rcfWall(W, e.side || 1, e.y, G); break;
    case 'groundBounce': rcfMarkSplashRocks(W, e.x || 0); if (A) A.onEvent(e, G); rcfFall(W, e, G, 1); break;
    case 'knockdown': if (A) A.onEvent(e, G); rcfFall(W, e, G, 1); break;
    case 'koLand': if (A) A.onEvent(e, G); rcfFall(W, e, G, 1.2); break;
    case 'land': case 'jump': case 'dash': case 'brake': if (A) A.onEvent(e, G); break;
    case 'guardBreak': case 'superFlash': rcfCrabsRun(W, e.px || e.x || 0, RCF_CRAB_REACH * 2); break;
    case 'pvvTideMark': rcfTideMark(W, e); break;
    case 'roundStart': W.ebb = null; W.swell = null; W.trans = true; break;
    default: break;
  }
}

// impressão digital do estado (testes: reset devolve o começo; hitstop não mexe em nada)
function rcfFingerprint() {
  const W = RecifeWorld, r = v => Math.round(v * 1e4) / 1e4, A = W.agua;
  return JSON.stringify({
    t: r(W.t), level: r(W.level), target: r(W.target), trans: W.trans, ebb: W.ebb && r(W.ebb.t), swell: W.swell && [W.swell.mark, r(W.swell.t)],
    warn: r(W.warn), flash: r(W.flash), feet: W.feet, prints: W.prints.map(p => [r(p.x), p.side, r(p.wash)]),
    schools: W.schools.map(s => [r(s.cx), r(s.cy), r(s.fear), r(s.seen)]), fish: W.fish.map(f => [r(f.x), r(f.y)]),
    crabs: W.crabs.map(c => [r(c.x), c.st, r(c.t)]), grains: W.grains.map(g => [r(g.x), r(g.y)]), chips: W.chips.map(c => [r(c.x), r(c.y)]),
    scars: [W.scars[-1].length, W.scars[1].length], agua: A ? [r(A.energy()), A.count(), r(A.t)] : null,
  });
}

rcfWorldReset();
