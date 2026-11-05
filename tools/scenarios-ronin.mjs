// Cenários de captura do Rōnin da Lâmina Longa (node tools/shot.mjs ronin / ronin2 / roninUnico).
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
  // Cortes que Florescem: as marcas, cada especial (com o noto e a flor) e três momentos de cada um
  // dos dez combos fluidos
  roninUnico: `
    const C = CHARS.ronin.moves;
    const M = () => GAME.G.M;
    const reset = (dist, b = 'storm') => { GAME.reset('ronin', b, 'storm'); const [A, B] = M().fighters; A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1; GAME.run(14); HUD.ann.length = 0; return [A, B]; };
    const bloomed = () => M().events.some(e => e.type === 'rnBloomed');
    // roda até a flor entrar (ou até n quadros) e fotografa 2 quadros depois
    const untilBloom = (n, label, bits = 0) => { for (let i = 0; i < n; i++) { GAME.run(1, bits); if (bloomed()) { GAME.run(2); shot(label); return true; } } shot(label + ' (sem flor)'); return false; };
    let [A, B] = reset(110);
    // ---- a mecânica ----
    GAME.run(1, IN.LIGHT); GAME.run(8); GAME.run(1, IN.LIGHT); GAME.run(9); GAME.run(1, IN.HEAVY | IN.RIGHT); GAME.run(18); shot('marcas: cada corte deixa um risco no corpo');
    GAME.run(30); shot('as marcas pulsam esperando o clique');
    GAME.run(1, IN.SPECIAL | IN.DOWN); GAME.run(23); shot('chiburi: o noto incandesce as marcas');
    untilBloom(40, 'a flor: todas as marcas explodem juntas');
    // ---- especiais ----
    [A, B] = reset(520); GAME.run(1, IN.SPECIAL); GAME.run(24); shot(C.SN.name + ': a lâmina de ar marca de longe');
    untilBloom(40, '... e floresce no clique, do outro lado da tela');
    [A, B] = reset(200); GAME.run(1, IN.SPECIAL | IN.RIGHT); GAME.run(12); shot(C.SF.name + ': atravessa sem cortar');
    GAME.run(7); shot('de costas, embainha'); untilBloom(20, 'o clique: corte e flor juntos');
    [A, B] = reset(130); GAME.run(1, IN.SPECIAL | IN.UP); GAME.run(8); shot(C.SU.name + ': sobe cortando');
    untilBloom(30, 'embainha no alto: a flor abre no ar');
    [A, B] = reset(200); GAME.run(1, IN.SPECIAL | IN.DOWN); GAME.run(11); shot(C.SD.name + ': as gotas voam');
    untilBloom(30, 'chiburi: o clique floresce');
    [A, B] = reset(150); GAME.run(1, IN.SPECIAL | IN.LEFT); GAME.run(2); GAME.run(1, 0, IN.LIGHT); GAME.run(6); shot(C.SB.name + ' › ' + C.SB2.name);
    untilBloom(40, 'o contra-golpe embainha florescendo');
    [A, B] = reset(260); B.y = -160; B.vy = -900; GAME.run(1, IN.UP | IN.RIGHT); GAME.run(7, IN.RIGHT); GAME.run(1, IN.SPECIAL); GAME.run(7); shot('no ar: ' + C.JS.name + ' (duas marcas)');
    [A, B] = reset(260); GAME.run(1, IN.UP | IN.RIGHT); GAME.run(7, IN.RIGHT); GAME.run(1, IN.SPECIAL | IN.DOWN); GAME.run(9); shot('no ar ↓: ' + C.JSD.name);
    untilBloom(50, '... embainha no ar e floresce');
    [A, B] = reset(240); A.meter = 100; A.rnMk = 3; A.rnMkF = M().frame; A.rnMkR = M().round;
    GAME.run(1, IN.SUPER); GAME.run(13); shot(C.X.name + ': o clique do começo');
    let k = 0; while (!M().cine && k++ < 160) GAME.run(1);
    for (const f of [60, 104, 168]) { while (M().cine && M().cine.f < f) GAME.run(1); shot('supremo: ' + (f < 160 ? 'cada corte deixa uma marca' : 'no clique final tudo floresce')); }
    // ---- combos fluidos (três momentos de cada) ----
    const SETA = { F: '→', D: '↓', U: '↑', B: '←' };
    const PLAN = { L1: [9, 27, 'flor'], LF: [12, 23, 'flor'], LD: [9, 23, 'flor'], LU: [7, 21, 'flor'], LB: [5, 13, 22, 'flor'],
      K: [14, 20, 'flor'], KF: [11, 22, 'flor'], KD: [9, 22, 'flor'], KU: [7, 'flor', 23], KB: [6, 14, 28, 'flor'] };
    for (const first in PLAN) {
      [A, B] = reset(100, 'monk');
      const bit = first[0] === 'L' ? IN.LIGHT : IN.KICK, d = first.length > 1 && first !== 'L1' ? first[1] : '';
      const fin = STRING_FIN[first], label = (d ? SETA[d] + ' ' : '') + (first[0] === 'L' ? 'leve' : 'chute') + ' ×3: ' + C[fin].name;
      const want = PLAN[first].slice();
      let inFin = false;
      for (let i = 0; i < 260 && want.length; i++) {
        const fwd = B.x >= A.x ? IN.RIGHT : IN.LEFT, back = fwd === IN.RIGHT ? IN.LEFT : IN.RIGHT;
        const dir = d === 'F' ? fwd : d === 'B' ? back : d === 'U' ? IN.UP : d === 'D' ? IN.DOWN : 0;
        GAME.run(1, dir | (!inFin && i % 3 === 0 ? bit : 0));
        if (A.mv === fin) inFin = true;
        if (!inFin) continue;
        if (want[0] === 'flor') { if (bloomed()) { GAME.run(2); shot(label + ' — flor'); want.shift(); } continue; }
        if (A.mv === fin && A.mf === want[0] && M().hitstop === 0) { shot(label + ' (' + A.mf + ')'); want.shift(); }
        else if (A.mv !== fin && typeof want[0] === 'number') want.shift();
      }
      if (want.length) shot(label + ': faltou ' + want.join(','));
    }
  `,
  // de perto: as poses novas dos combos fluidos e dos especiais, quadro a quadro
  roninUnicoZoom: `
    const reset = (dist) => { GAME.reset('ronin', 'monk', 'storm'); const [A, B] = GAME.G.M.fighters; A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1; GAME.run(14); HUD.ann.length = 0; return [A, B]; };
    const near = (A, z = 2.0, n = 1) => { for (let i = 0; i < n; i++) { Camera.over = { x: A.x + A.face * 40, y: A.y - 100, z, w: 1 }; GAME.run(1); } };
    // fotografa no quadro f do golpe (o congelamento do impacto não conta)
    const golpe = (id, frames, dist = 110) => { const [A] = reset(dist); startMove(GAME.G.M, A, id, 0); for (const f of frames) { let k = 0; while ((A.mv === id && A.mf < f) && k++ < 200) near(A, 2.0); shot(id + ' f' + f); } };
    // sozinho (o oponente longe) para ver a silhueta do poste e do deslize
    golpe('KCD', [6, 9, 15, 19, 22, 27], 500);
    golpe('KCB', [4, 10, 14, 17, 20], 500);
    golpe('LC', [3, 9, 15, 22, 27, 40, 48, 54]);
    golpe('LCB', [4, 8, 12, 17, 21, 42]);
    golpe('KC', [9, 14, 17, 20, 25, 30]);
    golpe('KCD', [3, 6, 9, 15, 19, 22, 31, 40]);
    golpe('KCB', [4, 8, 14, 19, 22, 28]);
    golpe('KCF', [7, 11, 17, 22, 34]);
    golpe('LCD', [13, 18, 22, 28, 38]);
    golpe('SD', [9, 14, 19, 24]);
    golpe('SF', [8, 17, 20, 26], 200);
  `,
};
