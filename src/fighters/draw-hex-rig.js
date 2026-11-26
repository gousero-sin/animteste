// Feiticeira do Caos (versão final) — aparelho físico (só apresentação).
//  - OS DOIS DADOS (Rubro e Negro): OrbitSwarm de 2 corpos atrás do ombro de trás (raio 34, fora de fase, devagar). SEM
//    hitbox. Leem F.fcxDie (no Puppet, sem F.fcxDie: [1, 4]). Ao mudar de face o dado TOMBA 90° em 8 quadros e um
//    número grande sobe 30 quadros acima dele (a face nova). Fora da mão (F.fcxAway) eles somem do corpo; na volta
//    caem do alto e pousam nos ombros.
//  - AS PONTAS DA VENDA: duas PhysRope de 9 nós saindo da nuca, leves, com vento; chicoteiam quando ela apanha.
//  - A SAIA-ROLETA: o pano (look.cloth) é a física da barra; na pose de disco (canal cl, fcxWheel) o pano some e o
//    desenho pinta o disco; na saída o pano recomeça do repouso (ready = false), sem salto nem NaN.
//  - CARTAS QUE CAEM DO MAÇO quando ela apanha (duas, giram e somem no chão).
'use strict';

const FCX_BAND_N = 9, FCX_BAND_LEN = [74, 60], FCX_DIE_SIZE = 32, FCX_TUMBLE = 8, FCX_NUM_T = 30;
const FCX_INK = '#120a0e', FCX_CRIMSON = '#c8143f', FCX_CRIMSON_DEEP = '#7d0a26', FCX_OBSIDIAN = '#0d0b10', FCX_GOLD = '#b07a26';
const FCX_GOLD_HI = '#e8b55a', FCX_BONE = '#efe3cf', FCX_ROSE = '#ffc6cf';
const FCX_ROSE_RGB = '255,198,207', FCX_CRIMSON_RGB = '200,20,63', FCX_GOLD_RGB = '232,181,90', FCX_GLOW_RGB = '255,70,120';

// a mesa do lutador lida com guarda (no Puppet não há estado de luta)
function fcxFacesOf(F) { return F && F.fcxDie && F.fcxDie.length === 2 ? F.fcxDie : FCX_START_FACES; }
const FCX_START_FACES = [1, 4];
// referencial do tronco: u (do quadril ao pescoço), n (para a frente do rosto)
function fcxFrame(S) {
  const f = Math.sign(S.face) || 1, fa = Math.max(0.35, Math.abs(S.face));
  let ux = S.neck[0] - S.hip[0], uy = S.neck[1] - S.hip[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  return { f, fa, ux, uy, nx: -uy * f, ny: ux * f, T: d };
}
// a nuca: atrás da cabeça, na altura dos olhos (de onde saem as pontas da venda)
function fcxNape(S) {
  const f = Math.sign(S.face) || 1, hr = S.R.hr;
  let ux = S.head[0] - S.neck[0], uy = S.head[1] - S.neck[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  const nx = -uy * f, ny = ux * f;
  return { p: [S.head[0] + ux * hr * 0.12 - nx * hr * 0.92, S.head[1] + uy * hr * 0.12 - ny * hr * 0.92], ux, uy, nx, ny };
}
const fcxShoulders = S => [lerp(S.hip[0], S.neck[0], 0.96), lerp(S.hip[1], S.neck[1], 0.96)];

function fcxAttach(view) {
  const ex = {
    F: null, S: null, t: 0, heat: 0, wheel: 0, tuck: 0, lay: 1, shX: 0, f: 1, clear: 24, jolt: 0, away: 0, back: 0, clothResets: 0, inWheel: false,
    dice: new OrbitSwarm(2, { radius: 50, flat: 0.2, speed: 0.55, hz: 2.2, zeta: 0.6 }),
    band: [new PhysRope(FCX_BAND_N, FCX_BAND_LEN[0], { grav: 520, damp: 0.9, floor: 0 }), new PhysRope(FCX_BAND_N, FCX_BAND_LEN[1], { grav: 560, damp: 0.9, floor: 0 })],
    shown: [1, 4], prev: [1, 4], roll: [0, 0], from: [1, 4], nums: [], cards: [], vx: 0, vy: 0,
  };
  ex.step = (F, T, S, live) => {
    ex.F = F; ex.S = S;
    const fr = fcxFrame(S);
    if (live) { ex.t++; ex.jolt *= 0.9; }
    ex.heat += (clamp(S.P[PX.glow], 0, 1) - ex.heat) * 0.2;
    ex.wheel += ((S.P[PX.cl] > 0.5 ? 1 : 0) - ex.wheel) * 0.35;
    ex.vx += ((F.vx || 0) - ex.vx) * 0.25; ex.vy += ((F.vy || 0) - ex.vy) * 0.25;
    if (live) fcxStepFaces(ex, F);
    fcxStepDice(view, ex, F, S, fr, live);
    fcxStepBand(ex, S, live);
    if (live) fcxStepCards(ex);
    fcxStepSkirt(view, ex, S);
  };
  // apanhou: as pontas da venda chicoteiam, os dados se espalham e duas cartas caem do maço
  ex.hit = (e, dmg) => {
    const m = 300 + Math.min(dmg, 140) * 6, d = e.dir || 1;
    const c = ex.S ? fcxNape(ex.S).p : [0, -170];
    for (const r of ex.band) r.kick(c[0], c[1], d * m, -m * 0.7, 220);
    const sh = ex.S ? fcxShoulders(ex.S) : [0, -150];
    ex.dice.kick(sh[0], sh[1], m * 0.5);
    for (const cl of view.cloths || []) if (cl.ready) clothGust(cl, d * m * 0.5, -m * 0.3);
    ex.jolt = Math.min(1.4, ex.jolt + 0.4 + dmg / 90);
    if (ex.S && ex.cards.length < 6) for (let k = 0; k < 2; k++) {
      const h = ex.S.hF;
      ex.cards.push({ x: h[0], y: h[1], vx: d * (120 + k * 90), vy: -260 - k * 120, a: k * 0.8, va: (k ? -1 : 1) * 0.3 * d, t: 0, red: k === 0 });
    }
  };
  ex.recoil = () => { ex.jolt = Math.max(ex.jolt, 0.5); };
  ex.land = v => {
    const c = ex.S ? fcxNape(ex.S).p : [0, -170];
    for (const r of ex.band) r.kick(c[0], c[1], 0, v * 0.3, 200);
    const sh = ex.S ? fcxShoulders(ex.S) : [0, -150];
    ex.dice.kick(sh[0], sh[1], v * 0.08);
  };
  return ex;
}

// a face mostrada acompanha F.fcxDie; cada troca é um tombo de 8 quadros e o número que sobe
function fcxStepFaces(ex, F) {
  const faces = fcxFacesOf(F), away = F && F.fcxAway > 0 ? 1 : 0;
  // fora da mão: os dados somem do corpo; na volta caem do alto (ex.back conta a queda)
  if (away && !ex.away) ex.back = 0;
  if (!away && ex.away) { ex.back = 18; ex.prev[0] = ex.shown[0] = faces[0]; ex.prev[1] = ex.shown[1] = faces[1]; }
  ex.away = away;
  if (ex.back > 0) ex.back--;
  for (let i = 0; i < 2; i++) {
    if (ex.roll[i] > 0) { ex.roll[i]--; if (ex.roll[i] === 0) ex.shown[i] = ex.prev[i]; }
    if (!away && faces[i] !== ex.prev[i]) {
      ex.from[i] = ex.roll[i] > 0 ? ex.prev[i] : ex.shown[i];
      ex.prev[i] = faces[i]; ex.roll[i] = FCX_TUMBLE;
      ex.nums.push({ i, v: faces[i], t: 0 });
    }
  }
  for (const n of ex.nums) n.t++;
  while (ex.nums.length && ex.nums[0].t > FCX_NUM_T) ex.nums.shift();
}

// os dados: girando devagar atrás do ombro de trás, fora de fase. Nunca tapam o rosto nem o tronco: o centro da órbita
// fica atrás do ombro; no golpe, na cena, na vitória e no disco recuam para trás e para cima (ex.tuck) e vão para a
// camada de trás do corpo; entre os quadros 20 e 66 da roleta ficam parados atrás dos ombros (o rosto aparece)
const FCX_DICE_HOLD = [20, 66];
function fcxStepDice(view, ex, F, S, fr, live) {
  const sw = ex.dice, sh = fcxShoulders(S), s = S.R.s, cine = F.st === 'cine';
  const act = F.st === 'attack' || cine || F.anim === 'victory' || ex.wheel > 0.5;
  if (live) ex.tuck += ((act ? 1 : 0) - ex.tuck) * 0.25;
  const hold = cine && F.anim === 'cine.fcxRoulette' && F.af >= FCX_DICE_HOLD[0] && F.af <= FCX_DICE_HOLD[1];
  let cx = sh[0] - fr.f * (40 + 14 * ex.tuck) * s, cy = sh[1] - (4 + 30 * ex.tuck) * s;
  let radius = (34 - 8 * ex.tuck + ex.heat * 4) * s, speed = 0.55 + ex.heat * 0.6;
  sw.flat = 0.2;
  if (cine || F.anim === 'victory') speed = 0.9;
  if (ex.wheel > 0.5) { cy -= 14 * s; speed = 2.2; }
  // parados atrás dos ombros: um logo atrás da nuca, o outro mais atrás, os dois acima do ombro
  if (hold) { cx = sh[0] - fr.f * 52 * s; cy = sh[1] - 40 * s; radius = 24 * s; speed = 0; }
  // de volta à mão: caem do alto
  if (ex.back > 0) cy -= ex.back * ex.back * 1.2 * s;
  sw.radius = radius; sw.speed = speed;
  sw.step(cx, cy, hold ? 0 : ex.t / 60, live);
  // a camada: na frente só quando o dado está todo atrás do tronco (nunca sobre o peito, o braço da frente ou o rosto)
  ex.shX = sh[0]; ex.f = fr.f; ex.lay = ex.tuck > 0.4 ? 0 : 1; ex.clear = 24 * s;
  // o peteleco do gesto: o dado Rubro gira no lugar (sem mudar de face)
  if (F.anim === 'fid.fcxTap' && live) { const q = sw.items[0]; q.va += 0.06; }
  for (const q of sw.items) if (!Number.isFinite(q.x) || !Number.isFinite(q.y)) { q.x = cx; q.y = cy; q.vx = q.vy = 0; q.a = q.va = 0; }
}

// as pontas da venda: saem da nuca para trás e um pouco para baixo; o vento do movimento as deita
function fcxStepBand(ex, S, live) {
  const N = fcxNape(S), s = S.R.s;
  ex.nape = N.p;
  for (let k = 0; k < 2; k++) {
    const r = ex.band[k];
    r.step(N.p, null, live);
    if (!live) continue;
    const P = r.pts, seg = FCX_BAND_LEN[k] * s / (FCX_BAND_N - 1), sp = Math.hypot(ex.vx, ex.vy);
    let dx = -N.nx * 0.9 + N.ux * (k ? -0.1 : 0.15), dy = -N.ny * 0.9 + N.uy * (k ? -0.1 : 0.15);
    if (sp > 60) { dx -= ex.vx / sp * Math.min(1, sp / 700) * 0.8; dy -= ex.vy / sp * Math.min(1, sp / 700) * 0.5; }
    const dl = Math.hypot(dx, dy) || 1; dx /= dl; dy /= dl;
    for (let i = 1; i < FCX_BAND_N; i++) {
      const q = i / (FCX_BAND_N - 1), stiff = 0.16 * Math.pow(1 - q, 1.4);
      const wob = Math.sin(ex.t * 0.11 + i * 0.7 + k * 2) * (2 + 6 * q) * s;
      const tx = N.p[0] + dx * seg * i - dy * wob, ty = N.p[1] + dy * seg * i + dx * wob + 16 * s * q * q;
      P[i][0] += (tx - P[i][0]) * stiff; P[i][1] += (Math.min(-2, ty) - P[i][1]) * stiff;
    }
    for (const p of P) if (!Number.isFinite(p[0]) || !Number.isFinite(p[1])) { r.ready = false; break; }
  }
}

// cartas que caem do maço: giram e somem no chão
function fcxStepCards(ex) {
  for (const c of ex.cards) {
    c.t++; c.vy += 1500 * DT; c.vx *= 0.97; c.x += c.vx * DT; c.y += c.vy * DT; c.a += c.va;
    if (c.y > -3) { c.y = -3; c.vx *= 0.6; c.vy = 0; c.va *= 0.5; }
  }
  ex.cards = ex.cards.filter(c => c.t < 70);
}

// a saia: no disco o pano some; na saída recomeça do repouso. Rede de segurança contra pano que perdeu a forma
function fcxStepSkirt(view, ex, S) {
  const wheel = S.P[PX.cl] > 0.5;
  for (const cl of view.cloths || []) {
    if (cl.cfg.fcx !== 'skirt') continue;
    if (wheel) { ex.inWheel = true; continue; }
    if (ex.inWheel) { cl.ready = false; ex.inWheel = false; continue; }
    if (cl.ready && !fcxClothSane(cl)) { cl.ready = false; ex.clothResets++; }
  }
}
function fcxClothSane(cl) {
  const lim = (cl.len + cl.w) * 3 + 200;
  for (let i = 0; i < cl.x.length; i++) {
    const x = cl.x[i], y = cl.y[i];
    if (!Number.isFinite(x) || !Number.isFinite(y) || Math.abs(x - cl.ax) > lim || Math.abs(y - cl.ay) > lim) return false;
  }
  return true;
}
