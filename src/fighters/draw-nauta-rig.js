// Aparelho da Nauta: tudo o que tem física própria em volta do corpo. O CABO é uma corda de 14 nós (PhysRope) que sai da
// base da mochila: à deriva vai até a âncora cravada no chão e se recolhe sozinho no carretel (fica só um pouco frouxo, e
// sempre chega depois do corpo: é o arrasto dela); esticado, vira uma reta que vibra. Travada, ele volta enrolado ao cinto.
// A ANTENA da mochila é uma mola que atrasa no passo e chicoteia no golpe. Os JATOS (costas e botas) acendem por evento e
// apagam sozinhos. O PASSO travado tem três tempos: a bota descola, voa e ESTALA no chão (o corpo amassa no estalo).
// À deriva, o corpo gira para o lado contrário do braço que vai (ação e reação), boia girando devagar e se corrige com
// sopros; apanhando, gira em volta do próprio centro. Só apresentação.
'use strict';

const NAUD_CABLE_N = 14;
const NAUD_SLACK = 140;           // folga do cabo à deriva antes do carretel recolher
const NAUD_INK = '#14161c';

// referencial do corpo: u (do quadril ao pescoço), n (para a frente), f = lado, fa = achatamento no giro
function nauFrame(S) {
  const f = Math.sign(S.face) || 1, fa = Math.abs(S.face);
  let ux = S.neck[0] - S.hip[0], uy = S.neck[1] - S.hip[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  return { f, fa, ux, uy, nx: -uy * f, ny: ux * f };
}
// ponto no corpo: a ao longo do tronco, b para a frente (negativo: costas)
const nauBodyAt = (S, Fr, a, b) => [S.hip[0] + Fr.ux * a + Fr.nx * b * Math.max(0.45, Fr.fa), S.hip[1] + Fr.uy * a + Fr.ny * b * Math.max(0.45, Fr.fa)];
function nauHeadFrame(S) {
  const f = Math.sign(S.face) || 1, fa = Math.abs(S.face);
  let ux = S.head[0] - S.neck[0], uy = S.head[1] - S.neck[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  return { f, fa, ux, uy, nx: -uy * f, ny: ux * f };
}
// a mochila: centro, metade da largura (profundidade nas costas) e metade da altura, no referencial do tronco
function nauPackBox(S, Fr) {
  const R = S.R;
  return { c: nauBodyAt(S, Fr, R.torso * 0.66, -R.tw * 1.25), hw: R.tw * 0.62, hh: R.torso * 0.44 };
}
// de onde sai o cabo (base da mochila) e onde fica o carretel do cinto
const nauPackOut = (S, Fr) => nauBodyAt(S, Fr, S.R.torso * 0.26, -S.R.tw * 1.3);
const nauBeltPt = (S, Fr) => nauBodyAt(S, Fr, S.R.torso * 0.08, -S.R.tw * 0.7);

// estado mostrado na seleção (sem luta): travada e de tanque cheio
const nauShownFuel = F => (F && F.nauFuel !== undefined ? F.nauFuel : 100);
const nauShownDrift = F => !!(F && F.nauDrift);

function nauSpring(a = 0) { return { a, v: 0 }; }
function nauSpringStep(sp, target, stiff, damp, lim) {
  sp.v += (target - sp.a) * stiff; sp.v *= damp; sp.a += sp.v;
  if (lim) sp.a = clamp(sp.a, -lim, lim);
}

function nauAttach(view) {
  const ex = {
    F: null, S: null, t: 0, live: false,
    cable: new PhysRope(NAUD_CABLE_N, NAU_CABLE, { grav: 380, damp: 0.965, floor: -2 }),
    out: 0, len: 40, taut: 0, twang: 0, anchorX: 0, anchorK: 0,
    ant: nauSpring(), prevPack: null, prevPackV: [0, 0],
    jetBack: 0, jetBoot: 0, jetDir: [0, 1], puff: 0, puffDir: [0, -1],
    fuel: 100, mag: 1, glint: 0, fog: 0, light: 0,
    twist: nauSpring(), spin: nauSpring(), float: nauSpring(), floatT: 90, gate: 1,
    prevHF: 0, prevFF: 0, swing: [false, false], clunkK: 0,
  };
  ex.step = (F, T, S, live) => {
    ex.F = F; ex.S = S; ex.live = live;
    if (live) ex.t++;
    const Fr = nauFrame(S), drift = nauShownDrift(F);
    // painel: combustível e ímã escorregam até o valor da simulação
    ex.fuel += (nauShownFuel(F) - ex.fuel) * 0.2;
    ex.mag += ((drift ? 0 : 1) - ex.mag) * 0.15;
    if (live) {
      ex.jetBack *= 0.84; ex.jetBoot *= 0.84; ex.puff *= 0.8; ex.twang *= 0.86; ex.fog *= 0.985; ex.clunkK *= 0.8;
      ex.glint = (ex.glint + 0.004 + Math.abs(F.vx || 0) * 0.000004) % 1;
    }
    // cabo: à deriva sai até a âncora; travado volta para o cinto
    const pack = nauPackOut(S, Fr), belt = nauBeltPt(S, Fr);
    if (drift && F.nauAnchor !== undefined) ex.anchorX = F.nauAnchor;
    ex.out += ((drift ? 1 : 0) - ex.out) * (drift ? 0.22 : 0.12);
    if (ex.out > 0.03) {
      const anchor = [ex.anchorX, -2], d = Math.hypot(anchor[0] - pack[0], anchor[1] - pack[1]);
      // a ponta voa da cintura até a âncora (ou volta dela)
      const k = Ease.o(clamp(ex.out, 0, 1)), tipPt = [lerp(belt[0], anchor[0], k), lerp(belt[1], anchor[1], k)];
      const want = clamp(d * k + NAUD_SLACK * k, 30, NAU_CABLE + 20);
      ex.len += (want - ex.len) * 0.25;
      ex.taut += ((F && F.nauTaut ? 1 : 0) - ex.taut) * 0.4;
      ex.cable.seg = Math.max(ex.len, d * k) / (NAUD_CABLE_N - 1);
      ex.cable.step(pack, tipPt, live);
      if (live && ex.twang > 0.05) {
        // corda esticada vibra: onda que corre do meio para as pontas
        const P = ex.cable.pts, n = P.length, dx = tipPt[0] - pack[0], dy = tipPt[1] - pack[1], L = Math.hypot(dx, dy) || 1;
        for (let i = 1; i < n - 1; i++) {
          const w = Math.sin(i / (n - 1) * Math.PI) * Math.sin(ex.t * 1.7 + i * 0.6) * ex.twang * 9;
          P[i][0] += -dy / L * w; P[i][1] += dx / L * w;
        }
      }
    } else {
      ex.len = 40; ex.taut = 0;
      ex.cable.seg = 40 / (NAUD_CABLE_N - 1);
      ex.cable.step(pack, belt, live);
    }
    // antena: mola pela aceleração da mochila (atrasa no passo, chicoteia no golpe)
    const box = nauPackBox(S, Fr), top = [box.c[0] - Fr.ux * 0, box.c[1]];
    if (live) {
      if (ex.prevPack) {
        const vx = top[0] - ex.prevPack[0], vy = top[1] - ex.prevPack[1];
        const ax = clamp(vx - ex.prevPackV[0], -30, 30), ay = clamp(vy - ex.prevPackV[1], -30, 30);
        ex.ant.v += (-ax * Fr.f * 0.022 + ay * 0.006);
        ex.prevPackV = [vx, vy];
      }
      ex.prevPack = top;
      nauSpringStep(ex.ant, 0, 0.16, 0.84, 1.1);
    }
    // lâmpada do capacete: pisca devagar travada, depressa sem combustível
    ex.light = ex.fuel < 12 ? (Math.sin(ex.t * 0.5) > 0 ? 1 : 0.15) : 0.5 + 0.5 * Math.sin(ex.t * 0.07);
    // passo em três tempos: o pé que sai ganha altura e demora mais; no pouso, estalo
    const pl = view.planter;
    if (live && pl && pl.on && !drift) {
      for (let i = 0; i < 2; i++) {
        const sw = pl.feet[i].sw;
        if (sw && !sw.nau) { sw.nau = 1; sw.h = Math.max(sw.h, 6) * 1.7; sw.dur *= 1.3; }
        const was = ex.swing[i];
        ex.swing[i] = !!sw;
        if (was && !sw && Math.abs(F.vx || 0) > 40) ex.clunk(i, pl.feet[i].x);
      }
    } else ex.swing[0] = ex.swing[1] = false;
  };
  // a bota estalou no chão: o corpo amassa, a luz do ímã pisca e o som do metal
  ex.clunk = (i, x) => {
    ex.clunkK = 1;
    if (view.m45Sq) view.m45Sq.kick(-0.55 * (view.m45Base ? view.m45Base.squash : 0.7), 0, -1);
    if (typeof Sound !== 'undefined' && Sound.sfx) Sound.sfx('nauClunk', 0.16);
    if (typeof Particles !== 'undefined') Particles.burst(PT.DUST, x, -3, 2, { dir: -90, spread: 150, speed: 90, size: 7, flat: 0.3, life: 0.35, alpha: 0.2, grow: 1.3, drag: 3, rgb: typeof DUST_RGB !== 'undefined' ? DUST_RGB : [180, 180, 180] });
    void i;
  };
  ex.hit = (e, dmg) => {
    const m = 240 + Math.min(dmg, 140) * 5, d = e.dir || 1;
    ex.cable.kick(e.px, e.py + 60, d * m, -m * 0.4, 260);
    ex.ant.v += d * 0.25 * (Math.sign(ex.S ? ex.S.face : 1) || 1);
    ex.fog = Math.min(1, ex.fog + 0.3 + dmg / 200);
    // à deriva o golpe a faz girar em volta do centro (o gancho react do perfil soma a direção)
  };
  // o próprio golpe acertou: a antena treme e o visor embaça de esforço
  ex.recoil = () => { ex.ant.v -= 0.2; ex.fog = Math.min(1, ex.fog + 0.08); };
  ex.land = (v) => { ex.ant.v += v * 0.0004; ex.clunkK = 1; };
  // jatos: 'back' (mochila), 'boot' (solas), 'puff' (sopro curto); dir = para onde o gás sai (mundo)
  ex.jet = (kind, k = 1, dir) => {
    if (kind === 'boot') ex.jetBoot = Math.max(ex.jetBoot, k);
    else if (kind === 'puff') { ex.puff = Math.max(ex.puff, k); if (dir) ex.puffDir = dir; }
    else { ex.jetBack = Math.max(ex.jetBack, k); if (dir) ex.jetDir = dir; }
  };
  ex.pluck = (k = 1) => { ex.twang = Math.max(ex.twang, k); };
  return ex;
}
