// Carcereiro do Inferno: o grilhão e o supremo na linguagem do Kairos. Elo forjado, ricochete no fim da corrente,
// puxão em brasa, âncora, os trancos dos combos fluidos e a Condenação Eterna (cor de sangue, tomadas, onda de
// choque, ferro voando). Só apresentação. Sem WebGL tudo isso vira nada: a leitura de jogo está no desenho e na HUD.
'use strict';

const IF_INK = [24, 8, 6], IF_PAPER = [255, 186, 110];   // o quadro de impacto em ferro e brasa
const IF_LIGHT = [255, 110, 50];

// peças próprias: o elo de ferro e o cravo da bola
if (typeof Kairos !== 'undefined') {
  Kairos.defineKind('ifLink', T => { const g = new T.TorusGeometry(0.62, 0.22, 6, 12); g.scale(1, 0.62, 1); return g; });
  Kairos.defineKind('ifSpike', T => { const g = new T.ConeGeometry(0.42, 1.3, 5); return g; });
}
const IF_IRON = { colors: [[70, 68, 74], [108, 106, 114], [255, 130, 60]] };

function ifIronBurst(x, y, n, dir = -90, speed = 720, spread = 150) {
  Kairos.debris('ifLink', x, y, n, Object.assign({ dir, spread, speed, size: 11, life: 1.5, z: 80, vz: 220 }, IF_IRON));
}

Object.assign(FXP.events, {
  // elo forjado: o ferro fecha com um estalo e o aro aparece no corpo
  ifLink(e, G) {
    const D = G.M.fighters[e.target], dv = G.views[e.target], S = dv.S, p = S ? ifWaist(S) : [D.x, D.y - 90];
    sparks(p[0], p[1], 10, [255, 225, 180], D.x > G.M.fighters[e.slot].x ? 1 : -1, 520, 180);
    Effects.spawn('popText', { p: [D.x, D.y - 250], text: e.full ? 'SENTENÇA!' : `ELO ${e.n}`, color: e.full ? '255,224,160' : '255,170,110', size: e.full ? 46 : 30, life: 0.8 });
    Sound.sfx('shackle', e.full ? 1 : 0.65);
    Kairos.light(p[0], p[1], IF_LIGHT, 180, 0.2, 0.6);
    if (e.full) { Kairos.grade('blood', 0.5, 0.7); Kairos.shot('tap'); Kairos.wave(p[0], p[1], { amp: 10, r: 200, life: 0.3 }); ifIronBurst(p[0], p[1], 5); }
  },
  // ricochete: a corrente estica de uma vez, estala e devolve o preso
  ifRicochet(e, G) {
    const av = G.views[e.slot], side = e.side;
    if (av.extra && av.extra.whip) av.extra.whip(-side, 640);
    sparks(e.px, e.py, 22, [255, 232, 190], -side, 900, 120);
    hellEmbers(e.px, e.py, 12, side > 0 ? 180 : 0, 90, 560);
    Effects.spawn('impact', { p: [e.px, e.py], size: 96, spikes: 13, color: '255,210,150', life: 0.2 });
    Effects.spawn('popText', { p: [e.px, e.py - 150], text: 'RICOCHETE!', color: '255,190,120', size: 38, life: 0.8 });
    Sound.sfx('chainHit', 1); Sound.sfx('shackle', 0.9);
    Camera.shake(10, 0.28);
    Kairos.wave(e.px, e.py, { amp: 22, r: 260, life: 0.34 });
    Kairos.chroma(0.5, 0.22);
    Kairos.shot('bump', { dir: side });
    ifIronBurst(e.px, e.py, 4, side > 0 ? 200 : -20, 620, 80);
  },
});

// puxão em brasa e âncora chegam pelo 'unbind' (a função de fx/infernal.js cuida do básico)
const ifBaseUnbind = FXP.events.unbind;
FXP.events.unbind = (e, G) => {
  ifBaseUnbind(e, G);
  if (!e.yank) return;
  const D = G.M.fighters[e.slot], A = G.M.fighters[e.by];
  if (e.anchor) {
    Effects.spawn('chainBurst', { p: [D.x, 0], n: 3 + (e.n || 0), h: 260 + (e.n || 0) * 26, life: 0.75 });
    Effects.spawn('hellGate', { p: [D.x, 0], r: 90 + (e.n || 0) * 14, life: 0.7, erupt: 99 });
    Kairos.wave(D.x, -20, { amp: 16 + (e.n || 0) * 5, r: 280, life: 0.36 });
    Kairos.shot('slam');
    Kairos.debris('rock', D.x, -6, 8 + (e.n || 0) * 2, { dir: -90, spread: 130, speed: 680, size: 13, life: 1.4 });
    Decals.crack(D.x, 80, 7, 3); Decals.scorch(D.x, 130);
    Sound.sfx('stomp', 1);
    return;
  }
  if (e.hot) {
    Kairos.impactFrame(2, { ink: IF_INK, paper: IF_PAPER });
    Kairos.wave(lerp(A.x, D.x, 0.5), D.y - 100, { amp: 26, r: 300, life: 0.36 });
    Kairos.grade('blood', 0.45, 0.8);
    Kairos.shot('bump', { dir: sgn(A.x - D.x) });
    ifIronBurst(D.x, D.y - 100, 4 + (e.n || 0), D.x > A.x ? 180 : 0, 700, 60);
    Sound.sfx('fireHit', 0.9);
  }
};

// fecho de combo fluido: o quadro em duas cores e o ferro voando
function ifClose(F, view, ball, heavy) {
  const S = view.S, p = (ball ? S.swTip : S.tip) || S.fF || S.hF;
  Kairos.impactFrame(heavy ? 3 : 2, { ink: IF_INK, paper: IF_PAPER });
  Kairos.wave(p[0], p[1], { amp: heavy ? 28 : 20, r: 240, life: 0.34 });
  Kairos.light(p[0], p[1], IF_LIGHT, 360, 0.4, 0.9);
  Kairos.shot(heavy ? 'slam' : 'bump', { dir: F.face });
  ifIronBurst(p[0], p[1], 4, -60, 640, 130);
  Kairos.gust(p[0], 900 * F.face, 420);
}

Object.assign(FXP.moves, {
  // voo pela corrente: as mãos puxam, e ele vai
  ifReel(F, view) {
    const S = view.S;
    sparks(S.hF[0], S.hF[1], 10, [255, 220, 170], F.face, 520, 120);
    Effects.spawn('speedlines', { dir: F.face, life: 0.25, alpha: 0.42 });
    Kairos.gust(F.x, 700 * F.face, 320);
    Kairos.shot('push', { dir: F.face });
    Sound.sfx('chain', 1); Sound.sfx('whoosh', 0.8, { pitch: 0.8 });
    hellEmbers(S.fF[0], S.fF[1], 8, F.face > 0 ? 200 : -20, 60, 300);
  },
  // o oponente arrancado ou trazido no gancho
  ifTug(F, view) {
    const S = view.S;
    sparks(S.hF[0], S.hF[1], 9, [255, 225, 180], -F.face, 560, 120);
    Sound.sfx('shackle', 0.7); Sound.sfx('chain', 0.8);
    Kairos.shot('tap');
  },
  // o pé pisa a corrente: o ferro estala e puxa o preso para baixo
  ifStomp(F, view) {
    const S = view.S, x = S.fF[0], y = Math.max(-4, S.fF[1]);
    Effects.spawn('ring', { p: [x, y], r0: 8, r1: 110, squash: 0.2, w: 5, color: HELL_RGB, life: 0.24 });
    sparks(x, y - 4, 12, [255, 225, 180], F.face, 480, 120);
    Particles.burst(PT.DUST, x, -4, 7, { dir: -90, spread: 160, speed: 260, size: 12, life: 0.5, alpha: 0.32, grow: 1.6, drag: 3, rgb: DUST_RGB });
    Decals.crack(x, 34, 4, 1);
    Sound.sfx('stomp', 0.7); Sound.sfx('chain', 0.7);
    Kairos.wave(x, -10, { amp: 8, r: 120, life: 0.22 });
  },
  // fecho de combo fluido, pela bota, pela bola e os dois que abrem o chão
  ifFinish(F, view) { ifClose(F, view, false, false); },
  ifFinishBall(F, view) { ifClose(F, view, true, false); },
  ifFinishSlam(F, view) { ifClose(F, view, true, true); },
  ifFinishAxe(F, view) { ifClose(F, view, false, true); },
  // quando a bola abre o chão: pedras de verdade
  ifQuake(F, view) {
    FXP.moves.ballQuake(F, view);
    const S = view.S, b = S.swTip || [F.x + F.face * 120, -4], x = b[1] > -80 ? b[0] : F.x + F.face * 120;
    Kairos.debris('rock', x, -6, 9, { dir: -90, spread: 120, speed: 640, size: 12, life: 1.3 });
    Kairos.wave(x, -10, { amp: 18, r: 220, life: 0.3 });
    Kairos.gust(x, 500 * F.face, 380);
  },
});
Object.assign(MVFX_SFX, { ifReel: ['chain', 0.2], ifTug: ['chain', 0.2], ifStomp: ['stomp', 0.2], ifQuake: ['stomp', 0.9] });

// ---------- Condenação Eterna ----------
const ifPrevSlam = Supreme.extra.ifSlam, ifPrevChains = Supreme.extra.ifChainsErupt, ifPrevGate = Supreme.extra.ifHellGate;
Object.assign(Supreme.extra, {
  // os elos forjados antes do supremo entram: um estouro de ferro por elo
  ifXLinks(e, G, A, D) {
    if (!e.o.n) return;
    Effects.spawn('popText', { p: [D.x, D.y - 240], text: `${e.o.n} ELOS`, color: '255,200,140', size: 42, life: 1 });
    ifIronBurst(D.x, D.y - 100, e.o.n * 3, -90, 760, 170);
  },
  ifChainsErupt(e, G, A, D, av, dv) {
    ifPrevChains(e, G, A, D, av, dv);
    Kairos.grade('blood', 2.8, 0.9);
    Kairos.shot({ dur: 0.7, zoom: [[0, 0], [0.12, 0.14], [0.7, 0.05]], dutch: [[0, 0], [0.12, -3], [0.7, 0]] });
    Kairos.wave(D.x, -40, { amp: 18, r: 240, life: 0.36 });
    Kairos.debris('rock', D.x, -6, 8, { dir: -90, spread: 110, speed: 560, size: 12, life: 1.2 });
    Kairos.gust(D.x, 700 * A.face, 500);
  },
  // girado por cima da cabeça, o oponente abre o chão a cada batida
  ifSlam(e, G, A, D) {
    ifPrevSlam(e, G, A, D);
    Kairos.wave(D.x, -6, { amp: 32, r: 300, life: 0.4 });
    Kairos.shot('slam');
    Kairos.chroma(0.6, 0.25);
    Kairos.debris('rock', D.x, -6, 12, { dir: -90, spread: 140, speed: 780, size: 15, life: 1.5 });
    ifIronBurst(D.x, -30, 4, -90, 700, 130);
    Kairos.gust(D.x, 800 * sgn(D.x - A.x), 500);
  },
  // o portão se abre: a cor escurece e a câmera aperta
  ifHellGate(e, G, A, D) {
    ifPrevGate(e, G, A, D);
    Kairos.grade('void', 0.8, 0.5);
    Kairos.shot({ dur: 0.6, zoom: [[0, 0], [0.3, 0.1], [0.6, 0.18]], dutch: [[0, 0], [0.6, 2.5]] });
    Kairos.light(D.x, -30, IF_LIGHT, 520, 1, 0.9);
  },
  ifGateRise(e, G, A, D) {
    Kairos.ramp(0.4, 0.28);
    Kairos.bloom(0.7, 0.4);
    Kairos.debris('ifSpike', D.x, -10, 6, { dir: -90, spread: 50, speed: 980, size: 12, life: 1, colors: [[255, 120, 50], [90, 86, 92]] });
  },
  // o golpe final: quadro em duas cores e o inferno inteiro
  ifGateBlast(e, G, A, D) {
    Kairos.impactFrame(4, { ink: IF_INK, paper: IF_PAPER });
    Kairos.wave(D.x, -120, { amp: 45, r: 460, life: 0.55 });
    Kairos.chroma(0.9, 0.4);
    Kairos.blur(D.x, -120, 0.7, 0.32);
    Kairos.shot('final', { dir: A.face });
    ifIronBurst(D.x, -100, 12, -90, 1000, 170);
    Kairos.debris('rock', D.x, -6, 16, { dir: -90, spread: 150, speed: 980, size: 17, life: 1.8 });
    Kairos.gust(D.x, 1400, 800);
    Kairos.grade('blood', 1.2, 1);
  },
});

// o gancho fica preso no pescoço do oponente por alguns quadros (a corrente vai até ele, mesmo com o corpo no ar)
function ifPinNeck(F, view, n) {
  const C = view.chains, dv = G.views[1 - F.slot], D = G.M.fighters[1 - F.slot];
  if (!C || !dv) return;
  let left = n;
  C.pinF = () => (left-- > 0 && D.st !== 'ko' && dv.S ? [lerp(dv.S.neck[0], dv.S.head[0], 0.2), lerp(dv.S.neck[1], dv.S.head[1], 0.2)] : null);
  sparks(dv.S ? dv.S.neck[0] : D.x, dv.S ? dv.S.neck[1] : D.y - 130, 10, [255, 225, 180], F.face, 460, 160);
  Sound.sfx('shackle', 0.7);
}
const IF_PIN_SHORT = 5, IF_PIN_MID = 9, IF_PIN_LONG = 15, IF_PIN_SWING = 21;
Object.assign(FXP.moves, {
  ifPinShort(F, view) { ifPinNeck(F, view, IF_PIN_SHORT); },
  ifPinMid(F, view) { ifPinNeck(F, view, IF_PIN_MID); },
  ifPinLong(F, view) { ifPinNeck(F, view, IF_PIN_LONG); },
  ifPinSwing(F, view) { ifPinNeck(F, view, IF_PIN_SWING); },
});
