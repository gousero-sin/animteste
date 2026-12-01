// Mestre da Ginga — peças dos combos fluidos: a RODA de mãos de giz em volta dos dois, que bate palma no Cinco Pernas (e no
// supremo), o pé que pisa o pé do rival no Passo a Dois e a mão apoiada nas costas dele no Pula-Carniça.
'use strict';

// a roda: pares de mãos de giz (só mãos e antebraços, sem corpos, para não parecer clone) EM VOLTA dos dois, na altura do
// peito de quem está de pé na roda. A roda é um círculo no chão visto de lado: os pares de trás ficam um pouco mais altos,
// menores e apagados (atrás dos lutadores), os dos lados na altura do peito, e um par perto de cada ponta, na frente (outro
// efeito, por cima). e.clapAt = instante (Effects.time) da última palma; e.quiet 0..1 = as mãos baixam e param (o silêncio
// do supremo). e.n = pares atrás e dos lados; e.w = raio da roda; o fundo do círculo sobe e.w * GNG_RODA_FUNDO
const GNG_RODA_PEITO = -110, GNG_RODA_FUNDO = 0.1, GNG_RODA_FRENTE = 0.42;
function gngRodaPares(e, front) {
  const n = e.n || 5, W = e.w || 240, out = [];
  if (front) for (const sd of [-1, 1]) out.push({ th: sd < 0 ? Math.PI - GNG_RODA_FRENTE : TAU + GNG_RODA_FRENTE, i: sd < 0 ? n : n + 1 });
  else for (let i = 0; i < n; i++) out.push({ th: Math.PI + Math.PI * (n > 1 ? i / (n - 1) : 0.5), i });
  for (const q of out) {
    const fundo = -Math.sin(q.th);           // 1 = do outro lado da roda; negativo = do lado de cá
    q.x = Math.cos(q.th) * W; q.y = GNG_RODA_PEITO - fundo * W * GNG_RODA_FUNDO; q.k = 1 - 0.2 * Math.max(0, fundo) + 0.12 * Math.max(0, -fundo);
    q.a = 1 - 0.35 * Math.max(0, fundo); q.tilt = -Math.cos(q.th) * 0.3;
  }
  return out;
}
function gngRodaDraw(ctx, e, age, env, front) {
  const [cx] = e.follow ? e.follow(env) : e.p, k = age / e.life, rise = e.rise || 0;
  const inA = Math.min(1, age / 0.18), outA = e.hold ? 1 : clamp((1 - k) / 0.2, 0, 1), quiet = e.quiet || 0;
  const since = Effects.time - (e.clapAt || -9), clap = since < 0.07 ? since / 0.07 : since < 0.2 ? 1 : Math.max(0, 1 - (since - 0.2) / 0.16);
  for (const q of gngRodaPares(e, front)) {
    // cada par balança no tempo, um tiquinho depois do vizinho; no silêncio as mãos descem
    const sway = Math.sin(Effects.time * 5 + q.i * 1.3) * 3 * (1 - quiet);
    gngGizMaos(ctx, cx + q.x, q.y + rise + sway + quiet * 24, (e.s || 0.95) * q.k, clap * (1 - quiet), inA * outA * q.a * (0.9 - quiet * 0.5) * (front ? 0.85 : 1), q.tilt);
  }
}
FXD.gngRodaMaos = { layer: 'back', life: 1.3, draw(ctx, e, age, env) { gngRodaDraw(ctx, e, age, env, false); } };
FXD.gngRodaFrente = { layer: 'front', life: 1.3, draw(ctx, e, age, env) { gngRodaDraw(ctx, e, age, env, true); } };
let GNG_RODA_FX = [];
function gngRodaClap() { for (const e of GNG_RODA_FX) e.clapAt = Effects.time; }

Object.assign(FXP.moves, {
  // Cinco Pernas: a roda aparece em volta dos dois e bate palma a cada chute que acerta
  gngMaos(F) {
    const O = typeof G !== 'undefined' && G.M ? G.M.fighters[1 - F.slot] : null;
    const o = { follow: () => [(F.x + (O ? O.x : F.x + F.face * 90)) / 2, 0], n: 5, w: 240, life: 1.2 };
    GNG_RODA_FX = [Effects.spawn('gngRodaMaos', Object.assign({}, o)), Effects.spawn('gngRodaFrente', Object.assign({}, o))];
  },
  gngPalmaRoda(F, view) { gngRodaClap(); const p = view && view.S ? view.S.fF : [F.x, 0]; gngPo(p[0], -3, 3, { spread: 150, speed: 120, size: 7 }); },
  // Passo a Dois: o pé dele pisa o pé do rival e o prende (um grampo de giz no chão e a terra que salta)
  gngPisaFx(F, view) {
    const p = view && view.S ? view.S.fF.slice() : [F.x + F.face * 66, 0];
    gngPo(p[0], -3, 7, { spread: 170, speed: 170, size: 9 });
    Effects.spawn('gngNoFx', { p: [p[0], -6], on: true });
    Effects.spawn('ring', { p: [p[0], -4], r0: 4, r1: 46, w: 4, color: GNG_GIZ, life: 0.22 });
    Camera.shake(4, 0.14);
  },
  // Pula-Carniça: a mão bate nas costas dele para passar por cima
  gngCarnicaFx(F, view) {
    const h = view && view.S ? view.S.hF.slice() : [F.x, -120];
    Effects.spawn('ring', { p: h, r0: 4, r1: 44, w: 3, color: GNG_GIZ, life: 0.2 });
    gngPo(h[0], h[1], 4, { dir: 90, spread: 120, speed: 120, size: 7, rise: 0 });
  },
});
