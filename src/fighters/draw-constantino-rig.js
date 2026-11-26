// Aparelho do Constantino: tudo o que tem física própria pendurada no corpo e as peças pequenas das mãos. Gravata frouxa,
// as duas pontas do cinto, a fita de fumaça do cigarro, o sangue pingando da palma (gotas 3D que viram mancha no chão) e o
// desenho das mãos e do que elas seguram: punho, sinal de dois dedos, palma cortada, garrafa, isqueiro, cartas, gargalo.
// As mãos também desenham o braço de sombra (ctnShadowHand), usado por todos os feitiços. Só apresentação.
'use strict';

const CTN_TIE_LEN = 54, CTN_TIE_N = 6;
const CTN_BELT_LEN = 50, CTN_BELT_N = 6;
const CTN_SMOKE_LEN = 170, CTN_SMOKE_N = 12;
const CTN_DRIP_EVERY = 6;     // quadros entre as gotas da palma aberta
const CTN_DEBT_DRIP_EVERY = 26; // com a dívida alta, o sobretudo pinga
const CTN_SMOKE_LIFT = -760;  // a fumaça "cai" para cima
const CTN_BLOOD_HEX = 0x8f0f1e;

// referencial do corpo: u (do quadril ao pescoço), n (para a frente do rosto), f = lado, fa = achatamento no giro
function ctnFrame(S) {
  const f = Math.sign(S.face) || 1, fa = Math.abs(S.face);
  let ux = S.neck[0] - S.hip[0], uy = S.neck[1] - S.hip[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  return { f, fa, ux, uy, nx: -uy * f, ny: ux * f };
}
const ctnWaistAt = (S, Fr, a, b) => [S.hip[0] + Fr.ux * a + Fr.nx * b, S.hip[1] + Fr.uy * a + Fr.ny * b];
// referencial da cabeça: pescoço → centro da cabeça é o "para cima" dela
function ctnHeadFrame(S) {
  const f = Math.sign(S.face) || 1, fa = Math.abs(S.face);
  let ux = S.head[0] - S.neck[0], uy = S.head[1] - S.neck[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  return { f, fa, ux, uy, nx: -uy * f, ny: ux * f };
}
// onde fica a boca e a ponta acesa do cigarro (em coordenadas da cabeça: x à frente, y para baixo)
const CTN_MOUTH = [0.62, 0.5], CTN_EMBER = [1.5, 0.74];
function ctnHeadPt(S, H, lx, ly) {
  const hr = S.R.hr, k = Math.max(0.5, H.fa);
  return [S.head[0] + H.nx * lx * hr * k - H.ux * ly * hr, S.head[1] + H.ny * lx * hr * k - H.uy * ly * hr];
}

// fuma: uma gota de sangue 3D cai e, ao tocar o chão, grava a mancha
function ctnDropBlood(x, y, vx = 0, speed = 90) {
  if (typeof Kairos !== 'undefined' && Kairos.gl) {
    Kairos.debris('drop', x, y, 1, {
      dir: 90, spread: 50, speed, size: 4.5 + Math.random() * 3, life: 2.4, color: CTN_BLOOD_HEX, z: 0, vz: 0, grav: 1500,
      onLand: lx => { Decals.blood(lx, 2.4 + Math.random() * 2.4, vx, 340, 150); },
    });
  } else Particles.spawn(PT.BLOOD, x, y, vx, 60, { life: 2, size: 3.4, drag: 0.3, grav: 1550, rgb: bloodRGB() });
}

function ctnAttach(view) {
  const ex = {
    F: null, tie: new PhysRope(CTN_TIE_N, CTN_TIE_LEN, { grav: 1500, damp: 0.965 }),
    beltA: new PhysRope(CTN_BELT_N, CTN_BELT_LEN, { grav: 1500, damp: 0.97 }), beltB: new PhysRope(CTN_BELT_N, CTN_BELT_LEN * 0.8, { grav: 1500, damp: 0.97 }),
    smoke: new PhysRope(CTN_SMOKE_N, CTN_SMOKE_LEN, { grav: CTN_SMOKE_LIFT, damp: 0.86, floor: 0 }),
    ember: [0, 0], cigOff: 0, t: 0, pulse: 0,
  };
  ex.step = (F, T, S, live) => {
    ex.F = F;
    const Fr = ctnFrame(S), H = ctnHeadFrame(S), s = S.R.s, tw = S.R.tw;
    ex.t++;
    ex.ember = ctnHeadPt(S, H, CTN_EMBER[0], CTN_EMBER[1]);
    if (live && ex.cigOff > 0) ex.cigOff--;
    // gravata: da gola, frouxa, para a frente do peito
    const knot = ctnWaistAt(S, Fr, S.R.torso * 0.84, tw * 0.42 * Math.max(0.5, Fr.fa));
    ex.tie.step(knot, null, live);
    // cinto solto: duas pontas saem das costas do sobretudo
    const belt = ctnWaistAt(S, Fr, 12 * s, -tw * 0.7 * Math.max(0.5, Fr.fa));
    ex.beltA.step(belt, null, live); ex.beltB.step([belt[0], belt[1] + 2], null, live);
    // fumaça: a corda sobe e ondula, chacoalhada pelo corpo
    if (ex.cigOff <= 0) {
      ex.smoke.step(ex.ember, null, live);
      if (live) {
        const P = ex.smoke.pts, n = P.length;
        for (let i = 2; i < n; i++) {
          const u = i / n;
          P[i][0] += Math.sin(ex.t * 0.07 + i * 0.75) * 1.2 * u - F.vx * DT * 0.35 * u;
        }
      }
    }
    if (!live || typeof Particles === 'undefined') return;
    // sangue: quem segura o botão para pagar corta a palma; depois de pagar, ela continua pingando
    const paying = F.st === 'attack' && F.chargeT > 0 && !F.chargeDone;
    const bleeding = paying || F.ctnBleedT > 0;
    if (bleeding && ex.t % (paying ? 3 : CTN_DRIP_EVERY) === 0) {
      const h = Math.round(S.P[PX.aux]) === 3 ? S.hF : S.hB;
      ctnDropBlood(h[0], h[1] + 6 * s, F.vx * 0.3);
    }
    // dívida alta: o sobretudo pinga pela barra
    if (F.ctnDebt >= CTN_TIERS[1] && ex.t % CTN_DEBT_DRIP_EVERY === 0) ctnDropBlood(S.hip[0] - Fr.f * 16 * s, S.hip[1] + 42 * s, F.vx * 0.3, 40);
    // tragada parado: depois que a mão desce, a fumaça sai pela boca
    if (F.st === 'idle' && ex.t % 60 === 0) {
      const u = ((view.t / 60) % CTN_DRAG_PERIOD) / CTN_DRAG_LEN;
      if (u >= 1 && u < 2) ctnExhale(S, H, Fr.f, 6);
    }
    if (F.anim === 'intro' && F.af === 104) ctnExhale(S, H, Fr.f, 16);
    if (F.anim === 'victory' && F.af === 80) ctnExhale(S, H, Fr.f, 14);
    if (F.anim === 'victory' && F.af === 110) { ex.cigOff = 90; ctnThrowButt(S, H, Fr.f); }
  };
  ex.hit = (e, dmg) => {
    const m = 240 + Math.min(dmg, 140) * 5;
    const d = e.dir || 1;
    ex.tie.kick(e.px, e.py, d * m, -m * 0.5, 160);
    ex.beltA.kick(e.px, e.py, d * m, -m * 0.5, 200);
    ex.beltB.kick(e.px, e.py, d * m * 0.8, -m * 0.3, 200);
    ex.smoke.kick(e.px, e.py, d * m * 1.6, 0, 200);
  };
  ex.recoil = () => { ex.pulse = 1; };
  return ex;
}
function ctnExhale(S, H, f, n) {
  const p = ctnHeadPt(S, H, CTN_MOUTH[0] + 0.3, CTN_MOUTH[1]);
  Particles.burst(PT.SMOKE, p[0], p[1], n, { dir: f > 0 ? -18 : 198, spread: 50, speed: 130, size: 11, life: 1.2, alpha: 0.32, grow: 2.2, drag: 2.2, grav: -60, rgb: [122, 122, 128] });
}
function ctnThrowButt(S, H, f) {
  const p = ctnHeadPt(S, H, 1.2, 0.6);
  if (typeof Kairos !== 'undefined') Kairos.debris('ctnButt', p[0], p[1], 1, { dir: f > 0 ? -35 : 215, spread: 10, speed: 500, size: 7, life: 1.4, color: 0xe8dfca, z: 10, vz: 40 });
}

// ---------- as mãos ----------
// mão desenhada no referencial do antebraço: +x segue os dedos. `flip` mantém o polegar do mesmo lado do rosto
function ctnHandXf(ctx, e, h, s, f) {
  const a = Math.atan2(h[1] - e[1], h[0] - e[0]);
  ctx.translate(h[0], h[1]);
  ctx.rotate(a);
  ctx.scale(s, s * (Math.cos(a) * f >= 0 ? 1 : -1) * 1);
  return a;
}
function ctnFinger(ctx, x0, y0, x1, y1, w, col, ink) {
  ctx.lineCap = 'round';
  ctx.strokeStyle = ink; ctx.lineWidth = w + 2;
  poly(ctx, [[x0, y0], [x1, y1]]); ctx.stroke();
  ctx.strokeStyle = col; ctx.lineWidth = w;
  poly(ctx, [[x0, y0], [x1, y1]]); ctx.stroke();
}
function ctnPalm(ctx, skin) {
  ctx.fillStyle = skin.base; ctx.strokeStyle = skin.line; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.roundRect(-3, -7, 14, 14, 4.5); ctx.fill(); ctx.stroke();
}
function ctnFist(ctx, skin) {
  ctx.fillStyle = skin.base; ctx.strokeStyle = skin.line; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.roundRect(-3, -8, 16, 16, 5.5); ctx.fill(); ctx.stroke();
  ctx.lineWidth = 1.1;
  for (let i = 0; i < 3; i++) { poly(ctx, [[7, -3.8 + i * 4], [13, -3.8 + i * 4]]); ctx.stroke(); }
  ctx.fillStyle = skin.shade;
  ctx.beginPath(); ctx.roundRect(1, 2.5, 9, 5, 2.2); ctx.fill(); ctx.stroke();
}
function ctnBottle(ctx, broken) {
  const glass = '#34502c', dark = '#1b2c17', hi = 'rgba(214,240,190,0.7)';
  ctx.lineJoin = 'round';
  if (broken) {
    ctx.fillStyle = glass; ctx.strokeStyle = dark; ctx.lineWidth = 1.5;
    poly(ctx, [[8, -4], [28, -4], [33, -8], [31, -2], [36, 1], [30, 3], [32, 8], [26, 4], [8, 4]]); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = hi; ctx.lineWidth = 1.2; poly(ctx, [[12, -2], [26, -2]]); ctx.stroke();
    return;
  }
  // gargalo na mão, corpo à frente: a garrafa inteira vira um porrete
  ctx.fillStyle = glass; ctx.strokeStyle = dark; ctx.lineWidth = 1.6;
  poly(ctx, [[6, -3.5], [22, -3.5], [30, -9.5], [64, -9.5], [68, -6], [68, 6], [64, 9.5], [30, 9.5], [22, 3.5], [6, 3.5]]); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#b08a3e'; ctx.fillRect(32, -6, 26, 12);          // o líquido, visto por baixo do rótulo
  ctx.fillStyle = '#e4d9bb'; ctx.fillRect(36, -9.5, 18, 19);        // rótulo
  ctx.strokeStyle = '#6b1320'; ctx.lineWidth = 1.4; poly(ctx, [[39, -5], [51, -5]]); ctx.stroke(); poly(ctx, [[39, 0], [47, 0]]); ctx.stroke();
  ctx.strokeStyle = hi; ctx.lineWidth = 1.5; poly(ctx, [[24, -2.8], [31, -7.6], [62, -7.6]]); ctx.stroke();
}
// isqueiro em coordenadas da tela (a chama sobe sempre, não importa o ângulo da mão)
function ctnLighter(ctx, t) {
  ctx.fillStyle = '#b9bcc4'; ctx.strokeStyle = '#1b1c22'; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.roundRect(6, -11, 9, 13, 1.5); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#7b7f8a'; poly(ctx, [[6, -6], [15, -6]]); ctx.stroke();
  const w = 0.7 + Math.sin(t * 0.8) * 0.1, x = 11;
  ctx.fillStyle = '#ff9a22'; ctx.strokeStyle = '#3a1604'; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(x - 5 * w, -12); ctx.quadraticCurveTo(x - 6, -22, x + 2, -33 * w); ctx.quadraticCurveTo(x + 7, -21, x + 5 * w, -12); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffe78a';
  ctx.beginPath(); ctx.moveTo(x - 2.4, -12); ctx.quadraticCurveTo(x - 3, -18, x + 1, -24 * w); ctx.quadraticCurveTo(x + 3.5, -17, x + 2.4, -12); ctx.closePath(); ctx.fill();
}
function ctnCards(ctx) {
  ctx.lineJoin = 'round';
  for (let i = -1; i <= 1; i++) {
    ctx.save();
    ctx.translate(8, 0); ctx.rotate(i * 0.42);
    ctx.fillStyle = '#efe9da'; ctx.strokeStyle = '#1a1208'; ctx.lineWidth = 1.3;
    ctx.fillRect(0, -7, 26, 14); ctx.strokeRect(0, -7, 26, 14);
    ctx.strokeStyle = '#8f1020'; ctx.lineWidth = 1.2; ctx.strokeRect(3, -4.5, 20, 9);
    ctx.fillStyle = '#8f1020';
    poly(ctx, [[13, -3], [16, 0], [13, 3], [10, 0]]); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
}
// forma: 0 solta, 1 punho, 2 sinal, 3 palma cortada, 4 garrafa, 5 isqueiro, 6 cartas, 7 gargalo. heat acende o sinal
function ctnHand(ctx, e, h, shape, s, f, look, heat, t) {
  const skin = look.skin, ink = skin.line;
  ctx.save();
  ctnHandXf(ctx, e, h, s, f);
  switch (shape) {
    case 1: ctnFist(ctx, skin); break;
    case 2: {
      ctnFist(ctx, skin);
      // indicador e mínimo esticados, os outros fechados
      ctnFinger(ctx, 11, -5.5, 26, -9, 3.6, skin.base, ink);
      ctnFinger(ctx, 11, 5.5, 24, 9, 3.2, skin.base, ink);
      if (heat > 0.05) {
        ctx.fillStyle = `rgba(190,20,36,${heat})`;
        circle(ctx, 27, -9.4, 3 + heat * 2); ctx.fill();
        circle(ctx, 25, 9.4, 2.5 + heat * 2); ctx.fill();
      }
      break;
    }
    case 3: {
      ctnPalm(ctx, skin);
      ctnFinger(ctx, 9, -5.4, 23, -9, 3.2, skin.base, ink);
      ctnFinger(ctx, 10, -1.8, 26, -2.6, 3.2, skin.base, ink);
      ctnFinger(ctx, 10, 1.8, 25, 3.4, 3.2, skin.base, ink);
      ctnFinger(ctx, 9, 5.2, 21, 9.4, 3, skin.base, ink);
      ctnFinger(ctx, 2, -7, 8, -15, 3.4, skin.base, ink);
      // o corte atravessando a palma, com o sangue escorrendo
      ctx.strokeStyle = '#8c0c1c'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
      poly(ctx, [[0, 5], [5, 0], [10, -4]]); ctx.stroke();
      ctx.strokeStyle = '#d3283c'; ctx.lineWidth = 1;
      poly(ctx, [[1, 4], [5, 0], [9, -3]]); ctx.stroke();
      break;
    }
    case 4: ctnBottle(ctx, false); ctnFist(ctx, skin); break;
    case 5: ctnFist(ctx, skin); break;
    case 6: ctnCards(ctx); ctnFist(ctx, skin); break;
    case 7: ctnBottle(ctx, true); ctnFist(ctx, skin); break;
    default: {
      ctnPalm(ctx, skin);
      ctnFinger(ctx, 9, -4, 17, -3, 3, skin.base, ink);
      ctnFinger(ctx, 9, 0, 18, 2, 3, skin.base, ink);
      ctnFinger(ctx, 9, 4, 16, 6, 2.8, skin.base, ink);
    }
  }
  ctx.restore();
  if (shape === 5) {
    ctx.save();
    ctx.translate(h[0], h[1] - 4 * s); ctx.scale(f * s, s);
    ctnLighter(ctx, t);
    ctx.restore();
  }
}

// ---------- o braço de sombra ----------
// sobe do chão em (x, y0): dedos longos com nós, unhas, contorno de sangue. rise de 0 a 1, close de 0 (aberta) a 1 (fechada)
function ctnShadowHand(ctx, x, y0, H, w, rise, close, seed, sway = 0, alpha = 1) {
  if (rise <= 0.01) return;
  const rr = rng(seed), lean = (rr() - 0.5) * 0.3 + sway, h = H * rise;
  const tx = x + Math.sin(lean) * h, ty = y0 - Math.cos(lean) * h;
  const ink = '#0a0608', rim = '#7c0d1b';
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // braço: fita que afina até o pulso e sobe do chão com um quebrado no meio
  const midX = lerp(x, tx, 0.55) + (rr() - 0.5) * w * 2.2, midY = lerp(y0, ty, 0.55);
  const arm = catmullPts([[x, y0 + 2], [midX, midY], [tx, ty]], 4);
  ctx.fillStyle = rim;
  taper(ctx, arm, w * 1.5, w * 0.62); ctx.fill();
  ctx.fillStyle = ink;
  taper(ctx, arm, w * 1.3, w * 0.5); ctx.fill();
  // palma e dedos: abrem no alto e fecham para dentro
  const a0 = -Math.PI / 2 + lean, pw = w * 0.86, fl = w * 2.3;
  ctx.fillStyle = ink; ctx.strokeStyle = rim; ctx.lineWidth = 1.6;
  circle(ctx, tx, ty - pw * 0.25, pw * 0.92); ctx.fill(); ctx.stroke();
  for (let i = 0; i < 5; i++) {
    const u = i / 4 - 0.5, spread = lerp(1.65, 0.7, close);
    const a = a0 + u * spread + (rr() - 0.5) * 0.12;
    const bx = tx + Math.cos(a) * pw * 0.72, by = ty - pw * 0.25 + Math.sin(a) * pw * 0.72;
    const L = fl * (i === 0 ? 0.62 : 0.92 + rr() * 0.28);
    // duas falanges: a segunda dobra para dentro conforme a mão fecha
    const bend = (u === 0 ? 0.02 : -Math.sign(u)) * lerp(0.15, 1.5, close);
    const kx = bx + Math.cos(a) * L * 0.55, ky = by + Math.sin(a) * L * 0.55;
    const ex = kx + Math.cos(a + bend) * L * 0.55, ey = ky + Math.sin(a + bend) * L * 0.55;
    const nx = ex + Math.cos(a + bend * 1.5) * L * 0.2, ny = ey + Math.sin(a + bend * 1.5) * L * 0.2;
    ctx.strokeStyle = rim; ctx.lineWidth = w * 0.36 + 2.2;
    poly(ctx, [[bx, by], [kx, ky], [ex, ey]]); ctx.stroke();
    ctx.strokeStyle = ink; ctx.lineWidth = w * 0.36;
    poly(ctx, [[bx, by], [kx, ky], [ex, ey]]); ctx.stroke();
    ctx.strokeStyle = '#d8cdb8'; ctx.lineWidth = Math.max(1.6, w * 0.17);
    poly(ctx, [[ex, ey], [nx, ny]]); ctx.stroke();
  }
  ctx.restore();
}
