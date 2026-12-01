// Mestre da Ginga — a cena do supremo, RODA AO PÉ DO BERIMBAU (CINE.gngRoda), e o berimbau de cena (gngBerimbau: verga,
// arame que vibra, cabaça, baqueta e caxixi; nunca aparece na luta, só aqui e na entrada).
//   0 a 36    fim de tarde âmbar; o berimbau fincado atrás dele; três notas; nove pares de mãos de giz sobem em volta da
//             roda (sete atrás e dos lados, dois na frente) e batem palma
//   36 a 176  o jogo: rasteira, chapa de chão, meia-lua de frente, armada, aú batido, meia-lua de compasso (a roda bate
//             palma em cada acerto)
//   176 a 226 o SILÊNCIO: as palmas param, as mãos baixam; ele estende a mão, o rival tonto estende a dele
//   226       puxa a mão e a bênção entra; as palmas voltam de uma vez; termina ao pé do berimbau, a mão no chão e na testa
'use strict';

const gngCineOn = M => M && M.cine && M.cine.id === 'gngRoda';
const GNG_XS = { vib: 0, vibAt: -9 };   // o arame vibra a cada nota

// o berimbau fincado no chão em (x, 0): a verga curva, o arame, a cabaça, a baqueta e o caxixi pendurados
function gngBerimbau(ctx, x, s, face, vib, t, alpha = 1) {
  ctx.save(); ctx.translate(x, 0); ctx.scale(face * s, s); ctx.globalAlpha *= alpha;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const top = [10, -236], foot = [0, 0], belly = [-26, -120];
  // a verga: madeira escura com fio de luz
  const verga = () => { ctx.beginPath(); ctx.moveTo(foot[0], foot[1]); ctx.quadraticCurveTo(belly[0], belly[1], top[0], top[1]); };
  verga(); ctx.strokeStyle = '#14110d'; ctx.lineWidth = 9; ctx.stroke();
  verga(); ctx.strokeStyle = '#7a4a24'; ctx.lineWidth = 6; ctx.stroke();
  verga(); ctx.strokeStyle = 'rgba(232,186,120,0.75)'; ctx.lineWidth = 1.6; ctx.stroke();
  // o couro que protege a ponta e os anéis de corda
  ctx.fillStyle = '#c9a57a'; ctx.strokeStyle = '#14110d'; ctx.lineWidth = 1.4; circle(ctx, top[0], top[1], 5); ctx.fill(); ctx.stroke();
  // o arame: reto de ponta a ponta, tremendo quando soa
  const w = Math.sin(t * 2.6) * vib * 7;
  ctx.beginPath(); ctx.moveTo(top[0], top[1]); ctx.quadraticCurveTo(6 + w, -118, foot[0] + 3, foot[1] - 6);
  ctx.strokeStyle = '#14110d'; ctx.lineWidth = 2.6; ctx.stroke();
  ctx.strokeStyle = vib > 0.1 ? '#fff1c2' : '#d9d2c2'; ctx.lineWidth = 1.2; ctx.stroke();
  if (vib > 0.15) { ctx.globalAlpha *= vib * 0.5; ctx.beginPath(); ctx.moveTo(top[0], top[1]); ctx.quadraticCurveTo(6 - w, -118, foot[0] + 3, foot[1] - 6); ctx.stroke(); ctx.globalAlpha = alpha; }
  // a cabaça: amarrada na verga a um terço do pé, a boca virada para ele
  ctx.save(); ctx.translate(-12, -62);
  ctx.beginPath(); ctx.ellipse(-12, 0, 21, 19, 0, 0, TAU); ctx.fillStyle = '#b9772f'; ctx.fill(); ctx.strokeStyle = '#14110d'; ctx.lineWidth = 2; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(-28, 0, 6, 14, 0, 0, TAU); ctx.fillStyle = '#3a2210'; ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,226,170,0.7)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(-10, -2, 14, -2.2, -1.1); ctx.stroke();
  ctx.strokeStyle = '#f1ebdc'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(4, -6); ctx.lineTo(16, -2); ctx.moveTo(4, 6); ctx.lineTo(16, 2); ctx.stroke();
  ctx.restore();
  // a baqueta encostada e o caxixi pendurado
  ctx.strokeStyle = '#14110d'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(20, -4); ctx.lineTo(34, -92); ctx.stroke();
  ctx.strokeStyle = '#e8c48a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(20, -4); ctx.lineTo(34, -92); ctx.stroke();
  ctx.save(); ctx.translate(top[0] - 8, top[1] + 44); ctx.rotate(Math.sin(t * 0.9) * 0.12 + vib * 0.3);
  ctx.strokeStyle = '#c9a57a'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(0, -30); ctx.lineTo(0, 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-9, 18); ctx.lineTo(-6, 0); ctx.lineTo(6, 0); ctx.lineTo(9, 18); ctx.closePath(); ctx.fillStyle = '#d8b06a'; ctx.fill(); ctx.strokeStyle = '#14110d'; ctx.lineWidth = 1.4; ctx.stroke();
  ctx.strokeStyle = 'rgba(20,17,13,0.5)'; ctx.lineWidth = 1; for (const yy of [5, 10, 14]) { ctx.beginPath(); ctx.moveTo(-7, yy); ctx.lineTo(7, yy); ctx.stroke(); }
  ctx.restore();
  ctx.restore();
}

// o berimbau da entrada: aparece fincado onde ele está agachado e some quando o aú sai
FXD.gngBerimbauCena = {
  layer: 'back', life: 2.5,
  draw(ctx, e, age) {
    const k = age / e.life, a = Math.min(1, age / 0.2) * clamp((1 - k) / 0.25, 0, 1), vib = clamp(1 - (Effects.time - GNG_XS.vibAt) / 0.5, 0, 1);
    gngBerimbau(ctx, e.x, 1, e.face, vib, age * 60, a);
  },
};

// o relógio da cena para quem a desenha: o quadro da cinemática, o quanto ela já entrou (inA), o quanto ainda vale (k, que
// cai em meio segundo depois do fim) e o silêncio das palmas (quiet: 176 a 226, e voltam de uma vez)
function gngXEstado(e, age, env) {
  const M = env && env.M, on = gngCineOn(M), f = on ? M.cine.f + (env.alpha || 0) : 300;
  const k = on ? 1 : clamp(1 - (age - e.endAge) / 0.5, 0, 1);
  if (on) e.endAge = age; else if (e.endAge === undefined) e.endAge = age;
  const quiet = f >= 176 && f < 226 ? clamp((f - 176) / 10, 0, 1) : f >= 226 ? clamp(1 - (f - 226) / 4, 0, 1) : 0;
  return { f, k, inA: clamp(f / 14, 0, 1), quiet };
}
// as mãos da roda: sete pares atrás e dos lados, em pé em volta do círculo riscado no chão (raio 270), e um par na frente de
// cada ponta (gngXRodaFrente, por cima dos lutadores). Sobem na abertura, batem, param no silêncio e voltam de uma vez
const gngXRoda = (e, X, quiet) => ({ p: [e.cx - e.side * 40, 0], n: 7, w: GNG_X_RODA_R, s: 1.05, hold: true, quiet, clapAt: (e.cena || e).clapAt, rise: (1 - X.inA) * 60, life: 99 });
const GNG_X_RODA_R = 270;

// a cena: o chão de terra batida da roda, o berimbau e as mãos de trás (desenhada atrás dos lutadores, a cena inteira)
FXD.gngXCena = {
  layer: 'back', life: 5.6,
  draw(ctx, e, age, env) {
    const X = gngXEstado(e, age, env), k = X.k;
    if (k <= 0) return;
    const inA = X.inA, cx = e.cx, side = e.side, t = age * 60;
    // a luz de fim de tarde: um véu âmbar baixo e o círculo de terra riscado no chão
    ctx.save(); ctx.globalAlpha = 0.34 * inA * k;
    const g = ctx.createLinearGradient(0, -520, 0, 20);
    g.addColorStop(0, 'rgba(255,170,70,0)'); g.addColorStop(0.7, 'rgba(255,170,70,0.5)'); g.addColorStop(1, 'rgba(120,60,20,0.7)');
    ctx.fillStyle = g; ctx.fillRect(cx - 1400, -700, 2800, 760);
    ctx.restore();
    ctx.save(); ctx.globalAlpha = inA * k; ctx.translate(cx - side * 40, 2); ctx.scale(1, 0.16);
    ctx.setLineDash([26, 14]); ctx.lineWidth = 14; ctx.strokeStyle = 'rgba(244,238,222,0.75)'; circle(ctx, 0, 0, GNG_X_RODA_R * Ease.o(inA)); ctx.stroke();
    ctx.setLineDash([]); ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(20,17,13,0.45)'; circle(ctx, 0, 0, (GNG_X_RODA_R + 16) * Ease.o(inA)); ctx.stroke();
    ctx.restore();
    // o berimbau, fincado atrás dele
    const vib = clamp(1 - (Effects.time - GNG_XS.vibAt) / 0.5, 0, 1);
    ctx.save(); ctx.globalAlpha = k; gngBerimbau(ctx, e.pe - side * 34, 1, side, vib, t, inA); ctx.restore();
    ctx.globalAlpha = k; gngRodaDraw(ctx, gngXRoda(e, X, X.quiet), Math.min(age, 1), env, false);
  },
};
FXD.gngXRodaFrente = {
  layer: 'front', life: 5.6,
  draw(ctx, e, age, env) {
    const X = gngXEstado(e, age, env);
    if (X.k <= 0) return;
    ctx.globalAlpha = X.k; gngRodaDraw(ctx, gngXRoda(e, X, X.quiet), Math.min(age, 1), env, true);
  },
};
let GNG_X_FX = null;
function gngXClap() { if (GNG_X_FX) GNG_X_FX.clapAt = Effects.time; }

// o golpe final: a bênção depois do aperto de mão
function gngXFinalHit(x, y, dir, dmg) {
  Effects.spawn('impact', { p: [x, y], size: 110, spikes: 14, life: 0.32, color: GNG_PO_RGB, spikeColor: '255,244,214' });
  bloodSpray(x, y, Math.max(3, Math.round(dmg / 14)), dir);
  gngPo(x, y, 10, { dir: dir > 0 ? -10 : 190, spread: 110, speed: 420, size: 14, life: 0.6 });
  gngPo(x - dir * 80, -4, 9, { spread: 170, speed: 260, size: 12, life: 0.6 });
  if (gngK4()) { Kairos.impactFrame(3, { ink: [20, 17, 13], paper: [255, 215, 90] }); Kairos.wave(x, y, { amp: 30, r: 420, life: 0.4 }); Kairos.shot('final', { dir }); }
  Camera.shake(16, 0.45);
}
Object.assign(FXP.hitTypes, { gngXFinal: (x, y, dir, big, dmg) => gngXFinalHit(x, y, dir, dmg) });

Object.assign(FXP.events, {
  // a cena começa: guarda o centro da roda e o pé do berimbau
  gngXSetup(e) {
    GNG_X_FX = Effects.spawn('gngXCena', { cx: e.cx, pe: e.pe, side: e.side, clapAt: -9 });
    Effects.spawn('gngXRodaFrente', { cx: e.cx, side: e.side, cena: GNG_X_FX });
  },
  gngXBonus(e) { gngTag(e.px, e.py - 70, 'MALÍCIA +' + e.dmg, '#ffcf3d', 26); },
});

if (typeof Supreme !== 'undefined') Object.assign(Supreme.extra, {
  gngXToque(e, G, A) {
    if (gngK4()) Kairos.grade({ sat: 0.8, tint: [1.14, 0.98, 0.78], contrast: 1.05 }, 4.9, 0.8);
    gngPo(A.x, -3, 8, { spread: 170, speed: 180, size: 10 });
    Sound.sfx('gngAtabaque', 0.6);
  },
  // cada nota: o arame treme, a roda bate uma palma
  gngXNota(e) { GNG_XS.vibAt = Effects.time; Sound.sfx('gngBerimbau', 0.9, { pitch: e.f === 22 ? 1.12 : 1 }); gngXClap(); Sound.sfx('gngRoda', 0.4); },
  gngXAu(e, G, A) { gngPo(A.x, -3, 7, { dir: e.face > 0 ? 200 : -20, spread: 80, speed: 240, size: 10 }); Sound.sfx('gngPe', 0.8); },
  gngXPalma(e, G, A, D) { gngXClap(); Sound.sfx('gngRoda', 0.8); gngPo(D.x, -3, 4, { spread: 160, speed: 140, size: 8 }); },
  gngXCrava(e, G, A, D) { gngPo(D.x, -3, 12, { spread: 180, speed: 320, size: 13, life: 0.6 }); Camera.shake(11, 0.3); Sound.sfx('gngBanda', 1); if (gngK4()) Kairos.wave(D.x, -10, { amp: 14, r: 260, life: 0.3 }); },
  // o silêncio: as palmas param e a cor esfria um pouco
  gngXSilencio() { Sound.sfx('gngXSilencio', 0.9); if (gngK4()) Kairos.grade({ sat: 0.55, tint: [1.04, 1.0, 0.94], contrast: 1.0 }, 0.9, 0.7); },
  // as duas mãos se encontram
  gngXMao(e, G, A, D, av) {
    const h = av && av.S ? av.S.hF.slice() : [A.x + e.face * 70, -110];
    Effects.spawn('ring', { p: h, r0: 4, r1: 40, w: 3, color: GNG_GIZ, life: 0.5 });
    if (gngK4()) Kairos.light(h[0], h[1], [255, 226, 160], 200, 0.7, 0.6);
  },
  // puxa a mão: a roda inteira volta de uma vez
  gngXFim() { gngXClap(); Sound.sfx('gngXFim', 1); },
  gngXVolta(e, G, A) { gngXClap(); Sound.sfx('gngRoda', 0.7); gngPo(A.x, -3, 6, { spread: 170, speed: 160, size: 9 }); },
  gngXTesta(e, G, A, D, av) { const h = av && av.S ? av.S.hF.slice() : [A.x, 0]; gngPo(h[0], -3, 5, { spread: 160, speed: 110, size: 8 }); GNG_XS.vibAt = Effects.time; Sound.sfx('gngBerimbau', 0.7, { pitch: 0.75 }); },
});
