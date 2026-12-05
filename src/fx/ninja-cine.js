// Ninja da Sombra (motor 4.5) — supremo: NOITE FECHADA. O selo de duas mãos e o breu sai dos pés dele e cobre o piso de
// parede a parede (a cor some: só o jade fica). O rival afunda até a cintura e ele afunda inteiro, o cachecol por último;
// no chão abrem oito pares de olhos. Seis lâminas planas sobem de seis pontos e, a cada corte, um par de olhos fecha.
// Silêncio: a câmera para e o último par de olhos está na sombra do próprio rival. Ele sobe dela, de costas, e corta uma
// vez só sem virar o rosto. A luz volta e a sombra do rival chega atrasada e cai em cima do dono.
// Só apresentação: posições e danos estão em moves/ninja-special.js (CINE.kgeNoite).
'use strict';

const kgeCineOn = M => M && M.cine && M.cine.id === 'kgeNoite';
const kgeCineF = env => env.M.cine.f + (env.alpha || 0);
const KGE_XC_OLHOS = 8, KGE_XC_PASSO = 150;
// os seis pontos de onde as lâminas sobem (em volta do rival) e o par de olhos que fecha em cada um
const KGE_XC_PONTOS = [-120, 96, -60, 150, -170, 40];

// o piso de breu entre esq e dir (o mesmo desenho atrás, de parede a parede, e na frente, em volta do rival afundado).
// A superfície do breu fica um palmo acima do chão (KGE_XC_NIVEL): as pernas do rival, que a vista não deixa passar do
// chão e ficam deitadas nele, ficam abaixo dela
const KGE_XC_NIVEL = -12;
function kgeXPiso(ctx, f, cobre, esq, dir) {
  const n = KGE_XC_NIVEL;
  ctx.fillStyle = `rgba(5,9,8,${0.95 * cobre})`; ctx.fillRect(esq, n - 2, dir - esq, 90 - n);
  ctx.fillStyle = `rgba(7,16,14,${cobre})`; ctx.fillRect(esq, n, dir - esq, 70 - n);
  ctx.strokeStyle = `rgba(22,199,154,${0.85 * cobre})`; ctx.lineWidth = 2; poly(ctx, [[esq, n], [dir, n]]); ctx.stroke();
  // ondas lentas no breu (presas ao mundo: o pedaço da frente continua as de trás sem emenda)
  const x0 = Math.floor(esq / 40) * 40;
  for (let i = 0; i < 4; i++) {
    const y = 12 + i * 14, ph = f * 0.04 + i;
    ctx.strokeStyle = `rgba(22,199,154,${0.18 * cobre})`; ctx.lineWidth = 1;
    ctx.beginPath(); for (let x = x0; x <= dir + 40; x += 40) ctx.lineTo(x, y + Math.sin(x * 0.01 + ph) * 3); ctx.stroke();
  }
}
// os oito pares de olhos no piso, só os que estão entre xmin e xmax
function kgeXOlhos(ctx, f, px, xmin, xmax) {
  if (f < 24 || f >= 252) return;
  for (let i = 0; i < KGE_XC_OLHOS; i++) {
    const corte = i < 6 ? 60 + i * 15 : i === 6 ? 150 : 9999;
    const ox = i < 6 ? px + KGE_XC_PONTOS[i] * 1.6 : i === 6 ? px - 300 : px + 26;
    if (ox < xmin || ox > xmax) continue;
    const abre = clamp((f - 24 - i * 3) / 8, 0, 1), fecha = clamp((f - corte) / 6, 0, 1);
    // o último par: na sombra do próprio rival, aos pés dele (depois do silêncio, só ele)
    if (i === 7) kgeOlhosEm(ctx, ox, 14, 1.3, f >= KGE_XC_PASSO ? 1 : abre, f >= 200 ? clamp((f - 200) / 6, 0, 1) : 0);
    else if (abre > 0) kgeOlhosEm(ctx, ox, 18 + (i % 3) * 8, 1.1, abre, fecha);
  }
}
const kgeXCobre = f => clamp(f / 22, 0, 1) * (1 - clamp((f - 252) / 34, 0, 1));
// o piso de breu de parede a parede, com os oito pares de olhos
FXD.kgeXChao = {
  layer: 'back', life: 7,
  draw(ctx, e, age, env) {
    const M = env.M;
    if (!kgeCineOn(M)) { e.life = age; return; }
    const f = kgeCineF(env), px = e.px, lim = ARENA.half + 60;
    // o breu corre dos pés dele até as paredes (0 a 24) e recua quando a luz volta (250 a 290)
    const cobre = kgeXCobre(f);
    if (cobre <= 0.01) return;
    const x0 = e.x0, esq = lerp(x0, -lim, Ease.o(cobre)), dir = lerp(x0, lim, Ease.o(cobre));
    ctx.save();
    kgeXPiso(ctx, f, cobre, esq, dir);
    // os oito pares de olhos (abrem no 24; um fecha a cada corte; o último vai para a sombra do rival)
    kgeXOlhos(ctx, f, px, -Infinity, Infinity);
    ctx.restore();
  },
};
// na frente: o breu até a cintura do rival e, no fim, a sombra dele que chega atrasada e cai em cima do dono
FXD.kgeXFrente = {
  layer: 'front', life: 7,
  draw(ctx, e, age, env) {
    const M = env.M;
    if (!kgeCineOn(M)) { e.life = age; return; }
    const f = kgeCineF(env), D = M.fighters[e.target], x = D.x;
    // afundado até a cintura (24 a 230): o quadril dele fica rente ao piso e as pernas descem por baixo; aqui, na frente
    // dele, o mesmo piso de breu de trás as cobre (sem emenda) e um anel chato de jade marca onde o corpo entra no breu.
    // Nada sobe acima do piso (o monte de antes lia como casco)
    const afunda = clamp((f - 22) / 8, 0, 1) * (1 - clamp((f - 228) / 4, 0, 1));
    if (afunda > 0.01) {
      const cobre = kgeXCobre(f), w = 110, n = KGE_XC_NIVEL;
      kgeXPiso(ctx, f, cobre, x - w, x + w);
      kgeXOlhos(ctx, f, e.px, x - w - 12, x + w + 12);
      const r = 46 * afunda, onda = 1 + Math.sin(f * 0.15) * 0.06;
      ctx.strokeStyle = `rgba(22,199,154,${0.85 * afunda})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x, n, r * onda, 6, 0, 0, TAU); ctx.stroke();
      ctx.strokeStyle = `rgba(22,199,154,${0.3 * afunda})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(x, n, r * 1.5 * onda, 9, 0, 0, TAU); ctx.stroke();
    }
    // a sombra do rival: fica para trás quando ele é arremessado, chega atrasada e cai em cima dele (250 a 290)
    if (f >= 236 && f <= 292) {
      const k = clamp((f - 236) / 30, 0, 1), cai = clamp((f - 266) / 14, 0, 1), sx = lerp(e.px, D.x, Ease.i2(k));
      const sy = D.y < -10 ? lerp(4, D.y - 60, cai) : 4;
      kgeMancha(ctx, sx, 56 * (1 - cai * 0.3), 1 - clamp((f - 284) / 8, 0, 1), sy);
    }
  },
};

Object.assign(FXP.events, {
  // a cena nasce aqui: o piso de breu e a boca até a cintura
  kgeXSetup(e) {
    Effects.spawn('kgeXChao', { life: 7, px: e.px, x0: e.x0 });
    Effects.spawn('kgeXFrente', { life: 7, px: e.px, target: e.target });
  },
  // o Breu que ele tinha entra no golpe final
  kgeXBreu(e) { kgeTag(e.px, e.py - 80, '+' + e.dmg, KGE_JADE_HI, 30); },
});

Object.assign(Supreme.extra, {
  // o selo de duas mãos: o breu sai dos pés e a cor some
  kgeXSelo(e, G, A) {
    Effects.spawn('kgeRipple', { x: A.x, w: 2 });
    if (typeof Music !== 'undefined') Music.duck(0.4, 0.8);
    Sound.sfx('kgeXSelo', 1);
    if (kgeK4()) { Kairos.grade({ sat: 0.25, tint: [0.72, 0.92, 0.86], contrast: 1.18 }, 4.6, 0.9); Kairos.light(A.x, -120, [22, 199, 154], 420, 0.6, 0.6); }
  },
  // o rival afunda até a cintura e ele afunda inteiro, o cachecol por último
  kgeXAfunda(e, G, A, D) {
    Effects.spawn('kgeRipple', { x: D.x, w: 1.8 }); Effects.spawn('kgeRipple', { x: A.x, w: 1.4 });
    kgeTiras(D.x, -20, 10); kgeFiapos(D.x, -10, 10);
    Sound.sfx('kgeXAfunda', 1);
    if (kgeK4()) Kairos.shot('bump', { dir: 1 });
  },
  // uma lâmina plana sobe de um ponto; um par de olhos fecha
  kgeXCorte(e, G, A, D) {
    const n = e.o && e.o.n ? e.o.n : 0, x = D.x + KGE_XC_PONTOS[n % 6] * 0.3;
    Effects.spawn('kgeFang', { x, dir: Math.sign(D.x - x) || 1, k: 1.3, life: 8 / 60 });
    Effects.spawn('kgeRipple', { x, w: 1.1 });
    kgeTiras(D.x, D.y - 60, 4);
    Sound.sfx('kgeXCorte', 0.9);
    if (kgeK4()) Kairos.chroma(0.1 + n * 0.03, 0.1);
    Camera.shake(4 + n, 0.16);
  },
  // silêncio: a câmera para; o último par de olhos está na sombra do rival
  kgeXSilencio() {
    if (typeof Music !== 'undefined') Music.duck(1, 1.6);
    Sound.sfx('kgeXSilencio', 1);
    if (kgeK4()) Kairos.ramp(0.6, 0.6);
  },
  // ele sobe dela, de costas para o rival
  kgeXSobe(e, G, A) { Effects.spawn('kgeRipple', { x: A.x, w: 1.6 }); kgeTiras(A.x, -10, 8); Sound.sfx('kgeSai', 1); },
  // um corte só, sem virar o rosto
  kgeXFio(e, G, A, D) {
    Effects.spawn('kgeXis', { p: [D.x, D.y - 100] });
    Effects.spawn('kgeRisco', { a: [A.x + A.face * 60, D.y - 160], b: [D.x - A.face * 200, D.y - 40], w: 3, life: 0.3 });
    StageFX.flash = 0.6; ScreenFX.doFlash(0.25, '157,255,224');
    Sound.sfx('kgeXFio', 1);
    if (kgeK4()) { Kairos.shot('final', { dir: -A.face }); Kairos.wave(D.x, D.y - 100, { amp: 36, r: 560, life: 0.45 }); Kairos.debris('kgeTira', D.x, D.y - 100, 14, { speed: 760, size: 10, spread: 200, color: 0x07100e, life: 1.2 }); }
    Camera.shake(18, 0.45);
  },
  // a luz volta
  kgeXVolta() {
    Sound.sfx('kgeXVolta', 0.9);
    if (kgeK4()) Kairos.grade({ sat: 1, tint: [1, 1, 1], contrast: 1 }, 0.9, 0.6);
  },
});
