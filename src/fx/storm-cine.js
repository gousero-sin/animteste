// Lança da Tempestade (motor 4.5) — supremo: O PONTO MAIS ALTO. A estocada prende; a asa da guarda fisga o cinto; ele
// faz alavanca, crava o conto e deixa a lança DE PÉ com o rival pendurado lá em cima, o ponto mais alto do palco; recua
// dois passos; as nuvens giram em volta do eixo da lança e três raios, cada um mais grosso, descem pelo rival, pela
// haste e saem pelo conto em anéis no chão (a regra 2 na tela); ele arranca a lança, o rival cai; a linha inteira do
// corpo o atravessa e o quarto raio cai NA PONTA no instante do contato. Só apresentação: posições e danos estão em
// moves/storm-special.js (CINE.lncAlto). A lança de pé é desenhada aqui (ela sai da mão dele do quadro 46 ao 196).
'use strict';

const lncCineOn = M => M && M.cine && M.cine.id === 'lncAlto';
const lncCineF = env => env.M.cine.f + (env.alpha || 0);
const LNC_X_PE = [46, 196];       // quadros em que a lança está de pé, fora da mão
const LNC_X_ALT = 208;            // altura da ponta com o conto cravado

// o céu que fecha e gira em volta do eixo da lança, e a lança de pé com a carga subindo por ela
FXD.lncXCena = {
  layer: 'back', life: 7,
  draw(ctx, e, age, env) {
    const M = env.M;
    if (!lncCineOn(M)) { e.life = age; return; }
    const f = lncCineF(env), px = e.px, topo = lncTopo(env);
    // as nuvens: faixas escuras em elipse girando em volta do eixo (do quadro 60 ao fim)
    const ceu = clamp((f - 56) / 24, 0, 1) * (1 - clamp((f - 262) / 30, 0, 1));
    if (ceu > 0.01) {
      ctx.save();
      const g = ctx.createLinearGradient(0, topo, 0, -260);
      g.addColorStop(0, `rgba(20,12,42,${0.86 * ceu})`); g.addColorStop(1, 'rgba(20,12,42,0)');
      ctx.fillStyle = g; ctx.fillRect(px - 1600, topo, 3200, -260 - topo);
      ctx.lineCap = 'round';
      for (let i = 0; i < 7; i++) {
        const y = topo + 70 + i * 38, rx = 520 - i * 54, a0 = f * (0.05 + i * 0.008) + i * 1.3;
        ctx.strokeStyle = `rgba(${i % 2 ? '70,56,120' : '40,30,74'},${0.8 * ceu})`; ctx.lineWidth = 46 - i * 4;
        ctx.beginPath(); ctx.ellipse(px, y, rx, 30 + i * 3, 0, a0, a0 + 2.4); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(px, y, rx, 30 + i * 3, 0, a0 + Math.PI, a0 + Math.PI + 2.1); ctx.stroke();
      }
      // o olho da tempestade, em cima da ponta
      lncHalo(ctx, px, topo + 60, 260, 0.5 * ceu * (0.7 + 0.3 * Math.sin(f * 0.4)));
      ctx.restore();
    }
    // a lança de pé (o conto cravado, a ponta para o céu) com a crina e a carga cheia
    if (f >= LNC_X_PE[0] && f < LNC_X_PE[1] && typeof lncLancaSolta === 'function') {
      const treme = Math.sin(f * 1.7) * (f > 96 ? 1.6 : 0.4);
      lncLancaSolta(ctx, [px, 3], [px + treme, -LNC_X_ALT], { q: 100, viva: f > 60 ? 1 : 0, zap: 1, t: Math.floor(f), bend: Math.sin(f * 0.5) * (f < 60 ? 5 : 2) });
    }
  },
};
// na frente: as fagulhas que sobem do chão para o rival pendurado e o fio de luz entre o céu e a ponta
FXD.lncXFrente = {
  layer: 'front', life: 7,
  draw(ctx, e, age, env) {
    const M = env.M;
    if (!lncCineOn(M)) { e.life = age; return; }
    const f = lncCineF(env), px = e.px;
    if (f < 60 || f > LNC_X_PE[1]) return;
    const k = clamp((f - 60) / 30, 0, 1), rr = rng(Math.floor(f / 2) * 7 + 3);
    // estalos curtos entre o rival e a haste, cada vez mais (o ar carregando)
    for (let i = 0; i < 1 + Math.floor(k * 3); i++) {
      const y = -LNC_X_ALT + 20 + rr() * 150, d = (rr() < 0.5 ? -1 : 1) * (20 + rr() * 50);
      lncRaioForma(ctx, boltPath([px, y], [px + d, y - 20 - rr() * 30], rr, 8, 2), 2.6, 0.8, 0.8 * k);
    }
    // o fio que desce do céu até a ponta (o caminho que ele ofereceu)
    ctx.globalAlpha = 0.25 + 0.2 * Math.sin(f * 0.6);
    ctx.strokeStyle = 'rgba(255,244,190,0.9)'; ctx.lineWidth = 1.6; poly(ctx, [[px, lncTopo(env)], [px, -LNC_X_ALT - 60]]); ctx.stroke();
  },
};

// o golpe final: o quarto raio na ponta — oito línguas saem do contato
Object.assign(FXP.hitTypes, {
  lncXHit: (x, y, dir, big, dmg) => {
    lncImpacto(x, y, dir, dmg, 2.4, 2);
    lncRaioEm([x, y], { w: 1.9, garfos: 6, life: 0.5 });
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + 0.2; Effects.spawn('lncRastro', { a: [x, y], b: [x + Math.cos(a) * 240, y + Math.sin(a) * 200], w: 2.2, life: 0.3, layer: 'front' }); }
    Effects.spawn('ring', { p: [x, y], r0: 20, r1: 320, w: 9, color: LNC_OURO_RGB, life: 0.4 });
    lncFaiscas(x, y, 30, dir > 0 ? 0 : 180, 200, 980); lncPedrisco(x, 10, 620);
    lncMarca(x, 150, { queima: 1.3, n: 8, life: 1 });
    if (lncK4()) { Kairos.wave(x, y, { amp: 42, r: 620, life: 0.5 }); Kairos.debris('shard', x, y, 10, { speed: 860, size: 12, spread: 200, dir: dir > 0 ? -20 : -160, color: 0xf5d45a, life: 1.4 }); Kairos.bloom(0.8, 0.5); }
    Camera.shake(20, 0.5);
  },
});

Object.assign(FXP.events, {
  // a cena nasce aqui: o céu e a lança de pé
  lncXSetup(e) {
    Effects.spawn('lncXCena', { life: 7, px: e.px });
    Effects.spawn('lncXFrente', { life: 7, px: e.px });
  },
  // a Carga que ele tinha entra no golpe final
  lncXCarga(e) { lncTag(e.px, e.py - 80, '+' + e.dmg, LNC_OURO_HI, 30); },
});

Object.assign(Supreme.extra, {
  // a asa da guarda fisga o cinto
  lncXFisga(e, G, A, D) {
    lncFaiscas(D.x, D.y - 96, 12, A.face > 0 ? 160 : 20, 120, 520);
    Effects.spawn('ring', { p: [D.x, D.y - 96], r0: 36, r1: 6, w: 3, color: LNC_OURO_RGB, life: 0.16 });
    Sound.sfx('lncXFisga', 1); Camera.shake(6, 0.2);
  },
  // a alavanca: o conto crava e a lança sobe com ele
  lncXErgue(e, G, A, D, av) {
    if (av && av.extra && av.extra.lnc) av.extra.bendV += 420;
    lncPo(A.x + A.face * 40, -3, 8); lncFaiscas(A.x + A.face * 40, -3, 10, -90, 150, 460);
    Sound.sfx('lncXErgue', 1);
    if (lncK4()) Kairos.shot('bump', { dir: 1 });
  },
  // o céu fecha
  lncXCeu() {
    if (typeof Music !== 'undefined') Music.duck(0.3, 0.8);
    Sound.sfx('lncXCeu', 1);
    if (lncK4()) Kairos.grade({ sat: 0.7, tint: [0.8, 0.74, 1.12], contrast: 1.14 }, 3.6, 0.85);
  },
  // cada raio desce pelo rival, pela haste, e sai pelo conto em anéis no chão
  lncXRaio(e, G, A, D) {
    const n = e.o && e.o.n ? e.o.n : 0, w = 1.1 + n * 0.4, px = D.x;
    lncRaioEm([px, D.y - 120], { w, garfos: 3 + n, life: 0.4, reto: true, tail: () => [[px, -LNC_X_ALT], [px, 0]] });
    for (let i = 0; i <= n + 1; i++) Effects.spawn('ring', { p: [px, -3], r0: 10, r1: 150 + i * 90 + n * 40, squash: 0.2, w: 7 - i, color: i % 2 ? LNC_ROXO_RGB : LNC_OURO_RGB, life: 0.3 + i * 0.08 });
    lncFaiscas(px, -4, 14 + n * 6, -90, 170, 700); lncPedrisco(px, 4 + n * 2, 460);
    lncMarca(px, 70 + n * 30, { queima: 1, life: 0.9 });
    StageFX.flash = 0.7; ScreenFX.doFlash(0.06 + n * 0.04, '255,250,220');
    if (lncK4()) { Kairos.wave(px, -6, { amp: 12 + n * 6, r: 360, life: 0.34 }); Kairos.chroma(0.15 + n * 0.08, 0.14); }
    Camera.shake(10 + n * 4, 0.34);
  },
  // arranca a lança: o rival cai
  lncXSolta(e, G, A, D, av) {
    if (av && av.extra && av.extra.lnc) av.extra.bendV -= 360;
    lncFaiscas(D.x, -4, 12, -90, 160, 520); lncPedrisco(D.x, 6, 420); lncMarca(D.x, 30, { n: 4 });
    Sound.sfx('lncXSolta', 1);
  },
  // a linha inteira do corpo
  lncXLinha(e, G, A, D, av) {
    const p = av && av.S ? lncPontaDe(A, av) : [D.x, D.y - 110];
    Effects.spawn('lncRastro', { a: [A.x - A.face * 60, -100], b: [p[0] + A.face * 120, p[1]], w: 2.4, life: 0.24, layer: 'front' });
    Effects.spawn('speedlines', { dir: A.face, life: 0.3, n: 14, alpha: 0.45 });
    Sound.sfx('lncXLinha', 1);
    if (lncK4()) { Kairos.ramp(0.4, 0.26); Kairos.blur(D.x, D.y - 110, 0.5, 0.3); }
  },
  // o quarto raio cai na ponta no instante do contato
  lncXFim(e, G, A, D, av) {
    const p = av && av.S ? lncPontaDe(A, av) : [D.x, D.y - 110];
    lncRaioEm(p, { w: 2.1, garfos: 6, life: 0.5, reto: true });
    StageFX.flash = 1; ScreenFX.doFlash(0.5, '255,248,210');
    if (typeof Music !== 'undefined') Music.duck(1, 1.4);
    if (lncK4()) { Kairos.shot('final', { dir: A.face }); Kairos.grade({ sat: 1, tint: [1, 1, 1], contrast: 1 }, 0.8, 0.6); }
  },
});
