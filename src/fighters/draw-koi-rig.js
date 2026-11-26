// The Ocean Dawn — Koi, a Carpa que Sobe a Cachoeira: aparelho físico (só apresentação).
//  - RABO DE CABELO: corda de 9 nós presa no alto da cabeça, dura perto da raiz (sobe e cai em arco, como a cauda) e
//    solta na ponta, que termina numa nadadeira de duas pontas (desenho em draw-koi.js).
//  - AS DUAS CARPAS D'ÁGUA (uma clara, uma escura): OrbitSwarm de dois corpos em volta do peito, com rastro. SEM hitbox:
//    elas só obedecem ao que o corpo faz. No Cardume vão na frente; no Duas Cores e na Volta das Duas Carpas fecham o
//    círculo em volta do rival; no gesto de afagar, a clara passa pela mão.
//  - CORPO DE DRAGÃO (KoiTail): corrente de 16 nós feita de água, presa na cintura, que segue o caminho que ele fez com
//    atraso (amostras do quadril de quadros atrás) e assenta como mola. Só aparece na forma Dragão.
//  - As mangas e a faixa (look.cloth) abrem em leque quando a pose pede (aux) e chicoteiam quando ele apanha.
'use strict';

const KOI_HAIR_N = 9, KOI_HAIR_LEN = 74, KOI_CARP_N = 2, KOI_TAIL_N = 16, KOI_TAIL_LAG = 3;
const KOI_INK = '#141416', KOI_WHITE = '#f4f1ea', KOI_RED = '#d8402c', KOI_RED_DEEP = '#9e2618', KOI_WATER_C = '#5fb6d9';
const KOI_WATER_HI = '#d6f1fb', KOI_WATER_DEEP = '#2a6f93', KOI_GOLD_C = '#f2b63c', KOI_GOLD_HI = '#ffe39a';
const KOI_WATER_RGB = '95,182,217', KOI_WHITE_RGB = '244,241,234', KOI_RED_RGB = '216,64,44', KOI_GOLD_RGB = '242,182,60', KOI_DEEP_RGB = '42,111,147';
const KOI_HIST = KOI_TAIL_N * KOI_TAIL_LAG + 4;
// combos em que as carpas mudam de lugar
const KOI_CARP_FRONT = new Set(['LCF', 'HB', 'SB']);
const KOI_CARP_RING = new Set(['LCB', 'KCB']);

// onde está o oponente (na luta, G.M; na vitrine, view.foe); null fora disso
function koiFoeOf(view, F) {
  if (view && view.foe) return view.foe;
  const M = typeof G !== 'undefined' && G ? G.M : null;
  if (!M || !M.fighters || !F || F.slot === undefined) return null;
  const O = M.fighters[1 - F.slot];
  return O && O !== F ? O : null;
}
// referencial do tronco: u (do quadril ao pescoço), n (para a frente do rosto)
function koiFrame(S) {
  const f = Math.sign(S.face) || 1, fa = Math.max(0.35, Math.abs(S.face));
  let ux = S.neck[0] - S.hip[0], uy = S.neck[1] - S.hip[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  return { f, fa, ux, uy, nx: -uy * f, ny: ux * f, T: d };
}
// a raiz do rabo de cabelo: no alto da cabeça, um pouco para trás
function koiCrown(S) {
  const f = Math.sign(S.face) || 1, hr = S.R.hr;
  let ux = S.head[0] - S.neck[0], uy = S.head[1] - S.neck[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  const nx = -uy * f, ny = ux * f;
  return { p: [S.head[0] + ux * hr * 0.9 - nx * hr * 0.35, S.head[1] + uy * hr * 0.9 - ny * hr * 0.35], ux, uy, nx, ny };
}
const koiChest = S => [lerp(S.hip[0], S.neck[0], 0.62), lerp(S.hip[1], S.neck[1], 0.62)];

function koiAttach(view) {
  const ex = {
    F: null, S: null, t: 0, heat: 0, pulse: 0, jolt: 0, fan: 0, drW: 0, goldW: 0, form: 0, formT: 0, formDir: 0,
    hair: new PhysRope(KOI_HAIR_N, KOI_HAIR_LEN, { grav: 1100, damp: 0.92, floor: 0 }),
    carps: new OrbitSwarm(KOI_CARP_N, { radius: 64, flat: 0.42, speed: 1.7, hz: 2.6, zeta: 0.5 }),
    trails: [[], []], hist: [], tail: [], vx: 0, vy: 0, clothResets: 0,
  };
  ex.carps.items.forEach((q, i) => { q.light = i === 0; q.dir = 1; q.px = 0; q.py = 0; });
  for (let i = 0; i < KOI_TAIL_N; i++) ex.tail.push([0, 0]);
  ex.step = (F, T, S, live) => {
    ex.F = F; ex.S = S;
    const s = S.R.s, fr = koiFrame(S), form = F.koiForm || 0;
    if (live) { ex.t++; ex.pulse *= 0.9; ex.jolt *= 0.9; }
    ex.heat += (clamp(S.P[PX.glow], 0, 1) - ex.heat) * 0.2;
    ex.fan += (clamp(S.P[PX.aux], 0, 1) - ex.fan) * 0.3;
    // a forma: o Dragão e o ouro entram e saem em ~12 quadros (o gesto de troca é do perfil de movimento)
    if (live) {
      if (form !== ex.form) { ex.formDir = form > ex.form ? 1 : -1; ex.formT = 12; ex.form = form; ex.pulse = 1; }
      if (ex.formT > 0) ex.formT--;
      ex.drW += ((form === 2 ? 1 : 0) - ex.drW) * 0.09;
      ex.goldW += ((form >= 1 ? 1 : 0) - ex.goldW) * 0.09;
    }
    ex.vx += ((F.vx || 0) - ex.vx) * 0.25; ex.vy += ((F.vy || 0) - ex.vy) * 0.25;
    koiStepHair(ex, S, s, fr, live);
    koiStepCarps(view, ex, F, S, s, fr, live);
    koiStepTail(ex, S, s, fr, live);
    if (live) koiFanCloth(view, ex, S, fr);
    // rede de segurança: pano que perdeu a forma (valor não finito ou longe demais do corpo) volta ao lugar
    for (const cl of view.cloths || []) if (cl.ready && !koiClothSane(cl)) { cl.ready = false; ex.clothResets++; }
  };
  // apanhou: o rabo de cabelo e as mangas chicoteiam, as carpas espalham
  ex.hit = (e, dmg) => {
    const m = 260 + Math.min(dmg, 140) * 6, d = e.dir || 1;
    const c = ex.S ? koiCrown(ex.S).p : [0, -160];
    ex.hair.kick(c[0], c[1], d * m, -m * 0.6, 200);
    ex.carps.kick(ex.S ? koiChest(ex.S)[0] : 0, ex.S ? koiChest(ex.S)[1] : 0, m * 0.6);
    for (const cl of view.cloths || []) if (cl.ready) clothGust(cl, d * m * 0.9, -m * 0.4);
    ex.jolt = Math.min(1.4, ex.jolt + 0.4 + dmg / 90);
  };
  ex.recoil = () => { ex.pulse = 1; };
  ex.land = (v) => {
    const c = ex.S ? koiCrown(ex.S).p : [0, -160];
    ex.hair.kick(c[0], c[1], 0, v * 0.35, 200);
    ex.carps.kick(ex.S ? ex.S.hip[0] : 0, ex.S ? ex.S.hip[1] : 0, v * 0.1);
  };
  return ex;
}

// o rabo de cabelo: a raiz é dura (sobe para trás em arco), a ponta é solta e balança com o vento do movimento
function koiStepHair(ex, S, s, fr, live) {
  const C = koiCrown(S);
  ex.crown = C.p;
  ex.hair.step(C.p, null, live);
  if (!live) return;
  const P = ex.hair.pts, seg = KOI_HAIR_LEN * s / (KOI_HAIR_N - 1), sp = Math.hypot(ex.vx, ex.vy);
  // a direção da raiz: para cima e para trás da cabeça; com velocidade, deita contra o movimento
  let dx = C.ux * 0.85 - C.nx * 0.6, dy = C.uy * 0.85 - C.ny * 0.6;
  if (sp > 60) { dx -= ex.vx / sp * Math.min(1, sp / 700) * 0.9; dy -= ex.vy / sp * Math.min(1, sp / 700) * 0.6; }
  const dl = Math.hypot(dx, dy) || 1; dx /= dl; dy /= dl;
  for (let i = 1; i < KOI_HAIR_N; i++) {
    const k = i / (KOI_HAIR_N - 1), stiff = 0.42 * Math.pow(1 - k, 1.6), wob = Math.sin(ex.t * 0.14 + i * 0.8) * 3 * k;
    // o arco: sobe da raiz e cai na ponta (gravidade só no fim)
    const tx = C.p[0] + dx * seg * i - dy * wob, ty = C.p[1] + dy * seg * i + dx * wob + 40 * s * k * k;
    P[i][0] += (tx - P[i][0]) * stiff; P[i][1] += (Math.min(-2, ty) - P[i][1]) * stiff;
  }
}

// as carpas: em volta do peito; na frente no Cardume; em círculo no rival no Duas Cores; a clara na mão no afago
function koiStepCarps(view, ex, F, S, s, fr, live) {
  const sw = ex.carps, chest = koiChest(S), O = koiFoeOf(view, F), mv = F.st === 'attack' ? F.mv : null;
  let cx = chest[0] - fr.f * 6, cy = chest[1] - 6;
  let radius = (58 + ex.goldW * 10 + ex.drW * 16) * s, speed = 1.7 + ex.goldW * 0.5 + ex.drW * 0.8 + ex.heat * 1.2;
  sw.flat = 0.42;
  if (mv && KOI_CARP_FRONT.has(mv)) { cx = chest[0] + fr.f * 92 * s; cy = chest[1] + 10; radius = 34 * s; speed = 4.2; }
  else if (mv && KOI_CARP_RING.has(mv) && O) { cx = O.x; cy = O.y - 110; radius = 96 * s; speed = 5.2; sw.flat = 0.55; }
  else if (F.st === 'cine' || (F.anim === 'victory')) { radius = 90 * s; speed = 3; }
  sw.radius = radius; sw.speed = speed;
  sw.step(cx, cy, ex.t / 60, live);
  // afagar a carpa clara: ela passa pela mão da frente
  if (F.anim === 'fid.koiCarp' && S.hF) {
    const q = sw.items[0], k = clamp(Math.sin(Math.PI * clamp(F.af / 42, 0, 1)), 0, 1) * 0.35;
    q.x += (S.hF[0] + fr.f * 10 - q.x) * k; q.y += (S.hF[1] - 6 - q.y) * k;
  }
  if (!live) return;
  for (let i = 0; i < sw.items.length; i++) {
    const q = sw.items[i], tr = ex.trails[i];
    const dx = q.x - (q.px || q.x);
    if (Math.abs(dx) > 0.3) q.dir = dx > 0 ? 1 : -1;
    q.px = q.x; q.py = q.y;
    tr.push([q.x, q.y]);
    if (tr.length > 10) tr.shift();
  }
}

// o corpo de dragão: as amostras do quadril de quadros atrás puxam cada nó; a água ondula e assenta como mola
function koiStepTail(ex, S, s, fr, live) {
  const waist = [S.hip[0] - fr.nx * 8 * s, S.hip[1] - fr.ny * 8 * s - 10 * s];
  if (live) {
    ex.hist.unshift([waist[0], waist[1]]);
    if (ex.hist.length > KOI_HIST) ex.hist.length = KOI_HIST;
  }
  if (ex.hist.length < 2) { for (const p of ex.tail) { p[0] = waist[0]; p[1] = waist[1]; } return; }
  const H = ex.hist, n = KOI_TAIL_N;
  for (let i = 0; i < n; i++) {
    const k = i / (n - 1), h = H[Math.min(H.length - 1, i * KOI_TAIL_LAG)];
    // atrás e um pouco acima; a ponta sobe e ondula (a cauda d'água nunca encosta no chão)
    const wave = Math.sin(ex.t * 0.12 - i * 0.55) * (4 + 22 * k) * s;
    const tx = h[0] - fr.f * (10 + 120 * k) * s, ty = Math.min(-14, h[1] - (30 + 150 * k * k) * s + wave);
    if (i === 0) { ex.tail[0][0] = waist[0]; ex.tail[0][1] = waist[1]; continue; }
    if (live) { ex.tail[i][0] += (tx - ex.tail[i][0]) * 0.32; ex.tail[i][1] += (ty - ex.tail[i][1]) * 0.32; }
  }
}

// mangas e faixa em leque: a pose (aux) abre as colunas do pano, como nadadeira que se abre no golpe
function koiFanCloth(view, ex, S, fr) {
  if (ex.fan < 0.05) return;
  for (const cl of view.cloths || []) {
    if (!cl.ready || cl.cols < 2) continue;
    const mid = (cl.cols - 1) / 2, k0 = cl.cfg.koi === 'sash' ? 0.5 : 1;
    for (let r = 1; r < cl.rows; r++) {
      const kr = r / (cl.rows - 1);
      for (let c = 0; c < cl.cols; c++) {
        const i = cl.idx(c, r), side = c - mid;
        // abre para os lados da tira e um pouco para trás do movimento
        // desloca a posição e a anterior juntas: o leque dá forma ao pano sem injetar velocidade (com a postura do
        // Dragão o leque fica aberto o tempo todo, e velocidade somada a cada quadro fazia o pano disparar)
        const dx = side * fr.ux * 2.2 * ex.fan * kr * k0 - fr.nx * 0.8 * ex.fan * kr;
        const dy = side * fr.uy * 2.2 * ex.fan * kr * k0 - fr.ny * 0.8 * ex.fan * kr;
        cl.x[i] += dx; cl.y[i] += dy; cl.px[i] += dx; cl.py[i] += dy;
      }
    }
  }
}
// medido em relação à fixação do próprio pano (cl.ax/ay): no quadro de um teletransporte (round novo) o corpo já mudou
// de lugar e o pano só se recoloca no passo dele
function koiClothSane(cl) {
  const lim = (cl.len + cl.w) * 3 + 200;
  for (let i = 0; i < cl.x.length; i++) {
    const x = cl.x[i], y = cl.y[i];
    if (!Number.isFinite(x) || !Number.isFinite(y) || Math.abs(x - cl.ax) > lim || Math.abs(y - cl.ay) > lim) return false;
  }
  return true;
}
