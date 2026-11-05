// Cenários de captura do Rōnin da Lâmina Longa (node tools/shot.mjs ronin / ronin2).
export default {
  // visual, locomoção, golpes de base, o iai e apanhando
  ronin: `
    const C = CHARS.ronin.moves;
    const reset = (dist, b = 'storm') => { GAME.reset('ronin', b, 'storm'); const [A, B] = GAME.G.M.fighters; A.x = -dist / 2; B.x = dist / 2; GAME.run(14); HUD.ann.length = 0; return [A, B]; };
    let [A, B] = reset(340);
    GAME.run(40); shot('guarda: a mão no cabo, a ōdachi pendurada nas costas');
    GAME.run(12, IN.RIGHT); shot('andando: o haori esvoaça');
    GAME.run(2, IN.RIGHT); GAME.run(2); GAME.run(2, IN.RIGHT); GAME.run(14, IN.RIGHT); shot('correndo');
    [A, B] = reset(340); GAME.run(1, IN.UP); GAME.run(10); shot('pulo');
    GAME.run(4); GAME.run(1, IN.UP); GAME.run(5); shot('pulo duplo (mortal)');
    const golpe = (bits, n, nome, dist = 170) => { [A, B] = reset(dist); GAME.run(1, bits); GAME.run(n); shot(nome); };
    golpe(IN.LIGHT, 5, 'leve: ' + C.L1.name);
    [A, B] = reset(170); GAME.run(1, IN.LIGHT); GAME.run(8); GAME.run(1, IN.LIGHT); GAME.run(6); shot('leve › leve: ' + C.L2.name);
    GAME.run(4); GAME.run(1, IN.LIGHT); GAME.run(8); shot('› ' + C.L3.name);
    golpe(IN.HEAVY, 17, 'pesado: ' + C.H.name);
    golpe(IN.HEAVY | IN.RIGHT, 15, '→ pesado: ' + C.HF.name, 300);
    golpe(IN.HEAVY | IN.UP, 11, '↑ pesado: ' + C.HU.name);
    golpe(IN.KICK, 8, 'chute: ' + C.K.name);
    golpe(IN.KICK | IN.DOWN, 10, '↓ chute: ' + C.KD.name);
    golpe(IN.SPECIAL, 13, 'especial: ' + C.SN.name, 260);
    GAME.run(8); shot('a lâmina de ar corre à frente');
    [A, B] = reset(130); GAME.run(1, 0, IN.HEAVY); GAME.run(18); shot('apanhando: corpo amolece, haori chicoteia');
    [A, B] = reset(130); A.hp = 30; GAME.run(1, 0, IN.HEAVY | IN.RIGHT); GAME.run(40); shot('nocaute: boneco de pano');
    GAME.run(60); shot('caído');
  `,
  // de perto: guarda, entrada, vitória e os desembainhes quadro a quadro (detalhes do desenho)
  roninZoom: `
    const reset = (dist) => { GAME.reset('ronin', 'storm', 'storm'); const [A, B] = GAME.G.M.fighters; A.x = -dist / 2; B.x = dist / 2; GAME.run(14); HUD.ann.length = 0; return [A, B]; };
    const near = (A, z = 2.6, n = 1, bits = 0) => { for (let i = 0; i < n; i++) { Camera.over = { x: A.x + A.face * 30, y: A.y - 100, z, w: 1 }; GAME.run(1, bits); } };
    let [A, B] = reset(400); near(A, 2.6, 10); shot('guarda +10'); near(A, 2.6, 50); shot('guarda +60');
    near(A, 2.6, 12, IN.RIGHT); shot('andando'); near(A, 2.6, 2, IN.RIGHT); near(A, 2.6, 2); near(A, 2.6, 2, IN.RIGHT); near(A, 2.6, 10, IN.RIGHT); shot('correndo');
    [A, B] = reset(400); go(A, 'intro'); for (const f of [10, 50, 70, 96, 120, 140]) { while (A.af < f) near(A, 2.2); shot('entrada ' + f); }
    [A, B] = reset(400); go(A, 'victory'); for (const f of [12, 30, 60, 78, 110]) { while (A.af < f) near(A, 2.2); shot('vitória ' + f); }
    const golpe = (id, frames, dist = 200) => { [A, B] = reset(dist); startMove(GAME.G.M, A, id, 0); let t = 0; for (const f of frames) { near(A, 2.2, f - t); t = f; shot(id + ' f' + f); } };
    golpe('L1', [5]); golpe('L2', [3, 6]); golpe('L3', [4, 7, 12]); golpe('H', [8, 16, 20]); golpe('HF', [12, 14, 18], 260); golpe('SN', [10, 12, 14], 240);
    golpe('SB', [8, 28]); golpe('SU', [5, 7, 10]); golpe('SF', [8, 12, 17, 20, 24], 220);
    golpe('SD', [10, 13, 20, 30], 220); golpe('LF', [6, 10]); golpe('LF2', [6]); golpe('HD', [10, 14, 18]); golpe('HB', [12, 15, 18]); golpe('HU', [6, 10, 14]);
  `,
  // lutas IA x IA do rōnin contra cada classe (procura erros de desenho e efeitos em luta de verdade)
  roninLutas: `
    for (const b of ['ice', 'storm', 'reaper', 'lava', 'ninja', 'monk', 'wind', 'exorcist', 'infernal']) {
      GAME.start({ p1: 'ronin', p2: b, stage: 'storm', cpu: ['aggressive', 'chaotic'], skipIntro: true, seed: b.length * 7 + 3 });
      GAME.G.M.fighters[0].meter = 100;
      for (let k = 0; k < 2; k++) { GAME.frames(240); shot('rōnin x ' + b + ' t' + (k + 1)); }
    }
  `,
  // especiais, aéreos, contra-golpe e supremo
  ronin2: `
    const C = CHARS.ronin.moves;
    const reset = (dist, b = 'storm') => { GAME.reset('ronin', b, 'storm'); const [A, B] = GAME.G.M.fighters; A.x = -dist / 2; B.x = dist / 2; GAME.run(14); HUD.ann.length = 0; return [A, B]; };
    const golpe = (bits, n, nome, dist = 170) => { reset(dist); GAME.run(1, bits); GAME.run(n); shot(nome); };
    let [A, B] = reset(200); GAME.run(1, IN.SPECIAL | IN.RIGHT); GAME.run(12); shot('→ especial: ' + C.SF.name + ' (atravessa)');
    GAME.run(9); shot('... o corte entra do outro lado');
    golpe(IN.SPECIAL | IN.UP, 9, '↑ especial: ' + C.SU.name, 150);
    golpe(IN.SPECIAL | IN.DOWN, 16, '↓ especial: ' + C.SD.name, 220);
    golpe(IN.SPECIAL | IN.LEFT, 10, '← especial: ' + C.SB.name + ' (postura)');
    [A, B] = reset(150); GAME.run(1, IN.SPECIAL | IN.LEFT); GAME.run(2); GAME.run(1, 0, IN.LIGHT); GAME.run(9); shot('contra-golpe: ' + C.SB2.name);
    const aereo = (bits, n, nome) => { reset(160); GAME.run(1, IN.UP); GAME.run(9); GAME.run(1, bits); GAME.run(n); shot(nome); };
    aereo(IN.LIGHT, 6, 'no ar: ' + C.JL.name);
    aereo(IN.HEAVY, 10, 'no ar: ' + C.JH.name);
    aereo(IN.SPECIAL, 8, 'no ar: ' + C.JS.name);
    aereo(IN.HEAVY | IN.DOWN, 12, 'no ar ↓: ' + C.JHD.name);
    aereo(IN.SPECIAL | IN.DOWN, 9, 'no ar ↓: ' + C.JSD.name);
    [A, B] = reset(260); A.meter = 100;
    GAME.run(1, IN.SUPER); GAME.run(30); shot('supremo: ' + C.X.name + ' (embainha)');
    let k = 0; while (!GAME.G.M.cine && k++ < 160) GAME.run(1);
    for (const f of [20, 60, 100, 118, 150, 167]) { while (GAME.G.M.cine && GAME.G.M.cine.f < f) GAME.run(1); shot('supremo: cinemática ' + f); }
  `,
};
