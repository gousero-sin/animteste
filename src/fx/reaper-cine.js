// Ceifador de Sangue (motor 4.5) — supremo: SAFRA RUBRA. A lâmina por trás prende o rival; ele passa as duas palmas no
// gume e a lâmina triplica em sangue; do piso nasce uma seara de hastes rubras até o peito do rival e o palco tinge de
// palha quente, EM COR CHEIA (dessaturar é de outros); cinco passadas de ceifa abrem eitos e atravessam o rival; as
// hastes cortadas se fecham num feixe amarrado em volta dele; de costas, a foice no ombro, um puxão só abre o feixe ao
// meio. Sem lua, corrente, relâmpago nem fogo. Só apresentação: posições e danos em moves/reaper-special.js.
'use strict';

const cefCineOn = M => M && M.cine && M.cine.id === 'cefSafra';
const cefCineF = env => env.M.cine.f + (env.alpha || 0);
const CEF_XF = { veia: 20, seara: 60, eitos: [100, 118, 136, 154, 172], feixe: 200, corte: 250, len: 300 };
const CEF_X_HASTES = 64;

// a seara: hastes rubras que nascem do piso até o peito do rival; cada passada corta uma leva
FXD.cefSeara = {
  layer: 'back', life: 6,
  draw(ctx, e, age, env) {
    const M = env.M;
    if (!cefCineOn(M)) { e.life = age; return; }
    const f = cefCineF(env), cresce = Ease.o(clamp((f - CEF_XF.seara) / 30, 0, 1)), some = clamp((f - CEF_XF.corte - 10) / 24, 0, 1);
    if (cresce <= 0.01 || some >= 1) return;
    const rr = rng(97), cortadas = CEF_XF.eitos.filter(x => f >= x).length, feixe = f >= CEF_XF.feixe;
    ctx.save(); ctx.globalAlpha = 1 - some; ctx.lineCap = 'round';
    for (let i = 0; i < CEF_X_HASTES; i++) {
      const x = e.px + (i / (CEF_X_HASTES - 1) - 0.5) * 900 + (rr() - 0.5) * 12, alto = (110 + rr() * 40) * cresce, lev = i % 5;
      const cortada = lev < cortadas, perto = Math.abs(x - e.px) < 70;
      // no feixe, as cortadas de perto do rival foram para o feixe
      if (feixe && cortada && perto) continue;
      const h = cortada ? alto * 0.28 : alto, sw = Math.sin(f * 0.08 + i * 0.7) * (cortada ? 1 : 4);
      ctx.strokeStyle = '#1c0105'; ctx.lineWidth = 5; poly(ctx, [[x, 2], [x + sw, -h]]); ctx.stroke();
      ctx.strokeStyle = cortada ? '#5a0612' : '#8e0717'; ctx.lineWidth = 2.6; poly(ctx, [[x, 2], [x + sw, -h]]); ctx.stroke();
      if (!cortada) {
        // a espiga rubra
        ctx.fillStyle = '#e8283e'; ctx.strokeStyle = '#1c0105'; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.ellipse(x + sw, -h - 8, 3.4, 10, sw * 0.05, 0, TAU); ctx.fill(); ctx.stroke();
      } else {
        // o toco cortado em bisel, com o fio de luz
        ctx.strokeStyle = '#e8283e'; ctx.lineWidth = 1.6; poly(ctx, [[x - 2, -h + 2], [x + 3, -h - 2]]); ctx.stroke();
      }
    }
    ctx.restore();
  },
};
// o feixe amarrado em volta do rival (do quadro 200 ao corte) e as duas metades que se abrem
FXD.cefFeixe = {
  layer: 'front', life: 3,
  draw(ctx, e, age, env) {
    const M = env.M;
    if (!cefCineOn(M)) { e.life = age; return; }
    const f = cefCineF(env), D = M.fighters[e.target];
    if (f < CEF_XF.feixe) return;
    const fecha = Ease.o(clamp((f - CEF_XF.feixe) / 10, 0, 1)), abre = clamp((f - CEF_XF.corte) / 18, 0, 1);
    if (abre >= 1) return;
    const x = D.x, rr = rng(13);
    ctx.save(); ctx.globalAlpha = 1 - abre; ctx.lineCap = 'round';
    for (let i = 0; i < 22; i++) {
      const lado = i % 2 ? 1 : -1, ang = (rr() - 0.5) * 0.5, dx = lado * (16 + rr() * 22) * (1 - fecha * 0.6) + lado * abre * 120, h = 130 + rr() * 50;
      const a = [x + dx + Math.sin(ang) * 60, -6 - abre * 40], b = [x + dx - Math.sin(ang) * 30, -h - abre * 60];
      ctx.strokeStyle = '#1c0105'; ctx.lineWidth = 5.4; poly(ctx, [a, b]); ctx.stroke();
      ctx.strokeStyle = i % 3 ? '#8e0717' : '#c9a45a'; ctx.lineWidth = 3; poly(ctx, [a, b]); ctx.stroke();
    }
    // a amarra de palha no meio
    if (abre < 0.2) {
      ctx.strokeStyle = '#5a4520'; ctx.lineWidth = 7; poly(ctx, [[x - 34, -96], [x + 34, -90]]); ctx.stroke();
      ctx.strokeStyle = '#c9a45a'; ctx.lineWidth = 4; poly(ctx, [[x - 34, -96], [x + 34, -90]]); ctx.stroke();
    }
    ctx.restore();
  },
};

Object.assign(FXP.events, {
  cefXSetup(e) {
    Effects.spawn('cefSeara', { px: e.px, life: 6 });
    Effects.spawn('cefFeixe', { target: e.target, life: 6 });
    if (cefK4()) Kairos.grade('blood', 0.4, 0.5);
  },
  // o bônus do gume (antes do golpe final)
  cefXBonus(e) { cefTag(e.px, e.py - 90, '+' + e.dmg, '#ff8a96', 26); },
});

Object.assign(Supreme.extra, {
  // as duas palmas no gume: a lâmina triplica em sangue
  cefXVeia(e, G, A, D, av) {
    const p = cefPontaFx(A, av);
    Effects.spawn('ring', { p, r0: 20, r1: 160, w: 7, color: CEF_FX_VIVO_RGB, life: 0.4 });
    cefGotasEm(av.S.hB[0], av.S.hB[1], 10, { dir: A.face, ang: 70, spread: 60, v: 220, r: 3 });
    if (cefK4()) { Kairos.light(p[0], p[1], [255, 46, 72], 380, 0.6, 0.8); Kairos.bloom(0.3, 0.4); }
    Sound.sfx('cefXVeia', 1);
  },
  // a seara nasce e o palco tinge de palha quente, em cor cheia
  cefXSeara(e, G, A, D) {
    for (let i = -4; i <= 4; i++) Particles.burst(PT.DEBRIS, D.x + i * 90, -4, 3, { dir: -90, spread: 60, speed: 300, size: 3, life: 0.5, drag: 1, grav: 900, spin: 10, rgb: [142, 7, 23] });
    if (cefK4()) { Kairos.grade({ sat: 1.22, tint: [1.14, 0.98, 0.76], contrast: 1.1 }, 3.4, 0.85); Kairos.wave(D.x, -20, { amp: 10, r: 420, life: 0.5 }); }
    Camera.shake(6, 0.4);
    Sound.sfx('cefXSeara', 1);
  },
  // cada passada: o arco largo atravessa o rival e a palha voa
  cefXEito(e, G, A, D) {
    const n = e.o && e.o.n !== undefined ? e.o.n : 0, dir = n % 2 ? -A.face : A.face;
    Effects.spawn('cefArco', { p: [D.x - dir * 120, D.y - 90], r: 150, face: dir, a0: -60, a1: 60, w: 30, sangue: 1, life: 0.22 });
    for (let i = 0; i < 3; i++) Particles.burst(PT.DEBRIS, D.x + (i - 1) * 60, -50, 5, { dir: -90, spread: 150, speed: 420, size: 3, life: 0.5, drag: 1, grav: 900, spin: 18, rgb: [142, 7, 23] });
    if (cefK4()) Kairos.gust(D.x, dir * 500, 300);
  },
  // o feixe se fecha
  cefXFeixe(e, G, A, D) {
    Particles.burst(PT.DEBRIS, D.x, -100, 14, { dir: -90, spread: 300, speed: 200, size: 3, life: 0.5, drag: 1.5, grav: 600, spin: 10, rgb: [201, 164, 90] });
    Camera.shake(5, 0.2);
  },
  // o puxão: o feixe se abre ao meio
  cefXCorte(e, G, A, D, av) {
    Effects.spawn('cefArco', { follow: () => av.S.sh, r: 210, face: -A.face, a0: -40, a1: 120, w: 34, sangue: 1, life: 0.3 });
    for (let i = 0; i < 4; i++) Particles.burst(PT.DEBRIS, D.x, -60 - i * 30, 8, { dir: i % 2 ? 0 : 180, spread: 70, speed: 700, size: 3.4, life: 0.5, drag: 0.8, grav: 900, spin: 20, rgb: i % 2 ? [201, 164, 90] : [142, 7, 23] });
    if (cefK4()) Kairos.wave(D.x, D.y - 100, { amp: 30, r: 420, life: 0.45 });
    Camera.shake(14, 0.45);
  },
});
