// Cenários de captura do Mestre das Marionetes (node tools/shot.mjs puppeteer / puppeteer2 / puppeteerUnico).
export default {
  // visual, locomoção, golpes de base e a marionete lançada
  puppeteer: `
    const C = CHARS.puppeteer.moves;
    const reset = (dist, b = 'storm') => { GAME.reset('puppeteer', b, 'temple'); const [A, B] = GAME.G.M.fighters; A.x = -dist / 2; B.x = dist / 2; GAME.run(14); HUD.ann.length = 0; return [A, B]; };
    let [A, B] = reset(340);
    go(A, 'intro'); GAME.run(18); shot('entrada: a reverência'); GAME.run(30); shot('entrada: saúda a plateia'); GAME.run(26); shot('entrada: o boneco acorda');
    [A, B] = reset(340);
    go(A, 'victory'); GAME.run(20); shot('vitória: a estrela'); GAME.run(50); shot('vitória: a reverência final');
    [A, B] = reset(340);
    GAME.run(40); shot('guarda: a marionete pendurada na cruz');
    GAME.run(12, IN.RIGHT); shot('andando: o boneco balança nos fios');
    GAME.run(2, IN.RIGHT); GAME.run(2); GAME.run(2, IN.RIGHT); GAME.run(14, IN.RIGHT); shot('correndo: a cruz à frente, o boneco balança');
    [A, B] = reset(340); GAME.run(1, IN.UP); GAME.run(10); shot('pulo');
    GAME.run(4); GAME.run(1, IN.UP); GAME.run(5); shot('pulo duplo');
    const golpe = (bits, n, nome, dist = 170) => { [A, B] = reset(dist); GAME.run(1, bits); GAME.run(n); shot(nome); };
    golpe(IN.LIGHT, 6, 'leve: ' + C.L1.name);
    [A, B] = reset(170); GAME.run(1, IN.LIGHT); GAME.run(9); GAME.run(1, IN.LIGHT); GAME.run(7); shot('leve › leve: ' + C.L2.name);
    GAME.run(4); GAME.run(1, IN.LIGHT); GAME.run(9); shot('› ' + C.L3.name);
    golpe(IN.HEAVY, 15, 'pesado: ' + C.H.name);
    golpe(IN.HEAVY | IN.RIGHT, 14, '→ pesado: ' + C.HF.name, 300);
    golpe(IN.HEAVY | IN.UP, 11, '↑ pesado: ' + C.HU.name);
    golpe(IN.KICK, 9, 'chute: ' + C.K.name);
    golpe(IN.KICK | IN.DOWN, 11, '↓ chute: ' + C.KD.name);
    golpe(IN.SPECIAL, 16, 'especial: ' + C.SN.name + ' (voando)', 420);
    GAME.run(10); shot('acertou: o boneco volta pelos fios');
    [A, B] = reset(130); GAME.run(1, 0, IN.HEAVY); GAME.run(18); shot('apanhando: o boneco sacode');
    [A, B] = reset(120); A.hp = 20; GAME.run(1, 0, IN.HEAVY | IN.RIGHT); GAME.run(40); shot('nocaute: boneco de pano');
    GAME.run(60); shot('caído');
  `,
  // especiais, aéreos, o oponente preso nos fios e o supremo
  puppeteer2: `
    const C = CHARS.puppeteer.moves;
    const reset = (dist) => { GAME.reset('puppeteer', 'storm', 'temple'); const [A, B] = GAME.G.M.fighters; A.x = -dist / 2; B.x = dist / 2; GAME.run(14); HUD.ann.length = 0; return [A, B]; };
    const golpe = (bits, n, nome, dist = 170) => { reset(dist); GAME.run(1, bits); GAME.run(n); shot(nome); };
    golpe(IN.SPECIAL | IN.RIGHT, 16, '→ especial: ' + C.SF.name, 220);
    golpe(IN.SPECIAL | IN.UP, 14, '↑ especial: ' + C.SU.name);
    golpe(IN.SPECIAL | IN.DOWN, 26, '↓ especial: ' + C.SD.name, 360);
    golpe(IN.SPECIAL | IN.LEFT, 9, '← especial: ' + C.SB.name, 260);
    GAME.run(14); shot('fisgou: puxado e preso nos fios');
    let [A, B] = reset(300); B.boundT = 120; B.boundBy = 0; B.boundLen = 300; GAME.run(1, IN.SPECIAL | IN.LEFT); GAME.run(12); shot('← especial com o oponente preso: puxão');
    const aereo = (bits, n, nome) => { reset(160); GAME.run(1, IN.UP); GAME.run(9); GAME.run(1, bits); GAME.run(n); shot(nome); };
    aereo(IN.LIGHT, 6, 'no ar: ' + C.JL.name);
    aereo(IN.HEAVY, 9, 'no ar: ' + C.JH.name);
    aereo(IN.SPECIAL, 10, 'no ar: ' + C.JS.name);
    aereo(IN.HEAVY | IN.DOWN, 12, 'no ar ↓: ' + C.JHD.name);
    aereo(IN.SPECIAL | IN.DOWN, 10, 'no ar ↓: ' + C.JSD.name);
    // o supremo com a câmera cinematográfica de verdade (GAME.run sozinho não a aciona)
    const run1 = (bits = 0) => { Present.camera(GAME.G, 1 / 60); GAME.run(1, bits); };
    [A, B] = reset(260); A.meter = 100;
    run1(IN.SUPER); for (let i = 0; i < 30; i++) run1(); shot('supremo: ' + C.X.name + ' (chamando os fios)');
    let k = 0; while (!GAME.G.M.cine && k++ < 120) run1();
    for (const f of [14, 44, 90, 100, 126, 150, 170]) { while (GAME.G.M.cine && GAME.G.M.cine.f < f) run1(); shot('supremo: cinemática ' + f); }
    for (let i = 0; i < 40; i++) run1(); shot('depois do corte dos fios');
  `,
  // DOIS CORPOS: a mecânica (o boneco deixado no palco, a sentinela, a troca de lugar), cada especial
  // (com o boneco na mão e com o boneco no palco) e três momentos de cada um dos 10 combos fluidos
  puppeteerUnico: `
    const C = CHARS.puppeteer.moves;
    const reset = (dist, b = 'storm') => { GAME.reset('puppeteer', b, 'temple'); const [A, B] = GAME.G.M.fighters; A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1; GAME.run(14); HUD.ann.length = 0; return [A, B]; };
    const doll = () => GAME.G.M.projectiles.find(P => P.type === 'ppDoll' && !P.dead);
    // planta o boneco a dist do titereiro (o especial cadente do chão: a marionete lançada que erra)
    const plant = (dist, foe = 'storm') => { const [A, B] = reset(dist, foe); GAME.run(1, IN.SPECIAL); for (let i = 0; i < 40 && !doll(); i++) GAME.run(1); GAME.run(10); return [A, B]; };
    // ---- a mecânica ----
    let [A, B] = plant(640);
    shot('DOIS CORPOS: a marionete lançada errou e ficou no palco');
    for (let i = 0; i < 70 && !(doll() && doll().strike > 3); i++) GAME.run(1, 0, IN.LEFT);
    shot('sentinela: quem chega perto do boneco...');
    GAME.run(6, 0, IN.LEFT); shot('... apanha (pelas costas não se bloqueia)');
    [A, B] = plant(600); B.x = A.x + 380; GAME.run(1, IN.SPECIAL | IN.RIGHT); GAME.run(13); shot('troca de lugar: o titereiro vai até o boneco');
    GAME.run(5); shot('... e o boneco bate de onde ele estava (pinça)');
    // ---- especiais ----
    const golpe = (bits, n, nome, dist = 170, pre) => { [A, B] = pre ? pre() : reset(dist); GAME.run(1, bits); GAME.run(n); shot(nome); };
    golpe(IN.SPECIAL, 12, 'especial: ' + C.SN.name + ' (acerta e volta)', 320);
    golpe(IN.SPECIAL, 12, 'especial com o boneco no palco: ele se arremessa de lá', 0, () => { const r = plant(560); r[1].x = r[0].x + 260; return r; });
    golpe(IN.SPECIAL | IN.RIGHT, 9, '→ especial: ' + C.SF.name + ' (o boneco voa para trás)', 170);
    GAME.run(6); shot('→ especial: troca de lugar pelos fios'); GAME.run(5); shot('→ especial: a cruz arremessa do outro lado');
    golpe(IN.SPECIAL | IN.UP, 12, '↑ especial: ' + C.SU.name, 150);
    golpe(IN.SPECIAL | IN.UP, 11, '↑ especial com o boneco no palco: salta de lá', 0, () => { const r = plant(560); r[1].x = doll().x + 40; r[1].y = -200; r[1].vy = -300; return r; });
    golpe(IN.SPECIAL | IN.DOWN, 9, '↓ especial: ' + C.SD.name + ' (recua e larga o boneco)', 110);
    GAME.run(8); shot('↓ especial: o fio entre os dois corpos derruba');
    golpe(IN.SPECIAL | IN.DOWN, 17, '↓ especial com o boneco no palco: o fio longo', 0, () => { const r = plant(600); r[1].x = r[0].x + 220; return r; });
    golpe(IN.SPECIAL | IN.LEFT, 10, '← especial: ' + C.SB.name + ' (prende e puxa)', 260);
    golpe(IN.SPECIAL | IN.LEFT, 8, '← especial com o boneco no palco: ele volta arrastando', 0, () => { const r = plant(600); r[1].x = doll().x - 60; return r; });
    const aereo = (bits, n, nome) => { [A, B] = reset(220); GAME.run(1, IN.UP); GAME.run(9); GAME.run(1, bits); GAME.run(n); shot(nome); };
    aereo(IN.SPECIAL, 9, 'no ar: ' + C.JS.name);
    aereo(IN.SPECIAL | IN.DOWN, 12, 'no ar ↓: ' + C.JSD.name);
    // ---- os 10 combos fluidos: três momentos de cada ----
    const SETA = { F: '→', D: '↓', U: '↑', B: '←' };
    for (const first of ['L1', 'LF', 'LD', 'LU', 'LB', 'K', 'KF', 'KD', 'KU', 'KB']) {
      GAME.reset('puppeteer', 'monk', 'temple');
      [A, B] = GAME.G.M.fighters; A.x = -55; B.x = 55; A.face = 1; B.face = -1; GAME.run(2); HUD.ann.length = 0;
      const bit = first[0] === 'L' ? IN.LIGHT : IN.KICK, d = first.length > 1 && first !== 'L1' ? first[1] : '';
      const label = (d ? SETA[d] + ' ' : '') + (first[0] === 'L' ? 'leve' : 'chute');
      const fin = STRING_FIN[first], mv = C[fin], at = [6, Math.round(mv.total * 0.42), Math.round(mv.total * 0.66)];
      let shots = 0;
      for (let i = 0; i < 220 && shots < 3; i++) {
        const fwd = B.x >= A.x ? IN.RIGHT : IN.LEFT, back = fwd === IN.RIGHT ? IN.LEFT : IN.RIGHT;
        const dir = d === 'F' ? fwd : d === 'B' ? back : d === 'U' ? IN.UP : d === 'D' ? IN.DOWN : 0;
        GAME.run(1, A.mv === fin ? 0 : dir | (i % 3 === 0 && i < 150 ? bit : 0));
        if (A.mv === fin && A.mf === at[shots]) { shot(label + ' ×3: ' + mv.name + ' (' + A.mf + ')'); shots++; }
      }
      if (!shots) shot(label + ': o combo fluido não saiu');
    }
  `,
};
