// Cenários de captura do Telecinético (node tools/shot.mjs telekinetic / telekinetic2 / telekinetic3).
export default {
  // visual, locomoção, golpes de base
  telekinetic: `
    const C = CHARS.telekinetic.moves;
    const reset = (dist, b = 'storm') => { GAME.reset('telekinetic', b, 'temple'); const [A, B] = GAME.G.M.fighters; A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1; return [A, B]; };
    let [A, B] = reset(380);
    go(A, 'intro'); GAME.run(20); shot('entrada: desce meditando'); GAME.run(70); shot('entrada: de pé, mão aberta');
    [A, B] = reset(380); go(A, 'victory'); GAME.run(32); shot('vitória');
    [A, B] = reset(380); GAME.run(40); shot('guarda');
    GAME.run(14, IN.RIGHT); shot('andando');
    GAME.run(2, IN.RIGHT); GAME.run(2); GAME.run(2, IN.RIGHT); GAME.run(14, IN.RIGHT); shot('correndo');
    [A, B] = reset(380); GAME.run(1, IN.UP); GAME.run(10); shot('pulo');
    GAME.run(4); GAME.run(1, IN.UP); GAME.run(4); shot('pulo duplo: a mão empurra o chão');
    [A, B] = reset(380); GAME.run(10, IN.BLOCK); shot('bloqueio');
    const golpe = (bits, n, nome, dist = 200) => { [A, B] = reset(dist); GAME.run(1, bits); GAME.run(n); shot(nome); };
    golpe(IN.LIGHT, 6, 'leve: ' + C.L1.name);
    [A, B] = reset(200); GAME.run(1, IN.LIGHT); GAME.run(9); GAME.run(1, IN.LIGHT); GAME.run(7); shot('leve › ' + C.L2.name);
    golpe(IN.HEAVY, 8, 'pesado (sobe): ' + C.H.name);
    golpe(IN.HEAVY, 16, 'pesado (desce): ' + C.H.name);
    golpe(IN.HEAVY | IN.RIGHT, 17, '→ pesado: ' + C.HF.name, 320);
    golpe(IN.HEAVY | IN.UP, 12, '↑ pesado: ' + C.HU.name);
    golpe(IN.HEAVY | IN.DOWN, 15, '↓ pesado: ' + C.HD.name);
    golpe(IN.HEAVY | IN.LEFT, 12, '← pesado: ' + C.HB.name);
    golpe(IN.KICK, 9, 'chute: ' + C.K.name, 150);
    golpe(IN.KICK | IN.DOWN, 10, '↓ chute: ' + C.KD.name, 150);
    golpe(IN.KICK | IN.RIGHT, 10, '→ chute: ' + C.KF.name, 220);
    golpe(IN.KICK | IN.UP, 10, '↑ chute: ' + C.KU.name, 150);
    golpe(IN.LIGHT | IN.RIGHT, 8, '→ leve: ' + C.LF.name);
    golpe(IN.LIGHT | IN.UP, 8, '↑ leve: ' + C.LU.name);
    golpe(IN.LIGHT | IN.DOWN, 7, '↓ leve: ' + C.LD.name);
    golpe(IN.LIGHT | IN.LEFT, 8, '← leve: ' + C.LB.name);
    [A, B] = reset(130); GAME.run(1, 0, IN.HEAVY); GAME.run(18); shot('apanhando');
    [A, B] = reset(120); A.hp = 20; GAME.run(1, 0, IN.HEAVY | IN.RIGHT); GAME.run(40); shot('nocaute');
  `,
  // especiais e mecânica: pinça com kunai, devolução, desarme, peso, fantasma, queda
  telekinetic2: `
    const C = CHARS.telekinetic.moves;
    const reset = (dist, b = 'storm') => { GAME.reset('telekinetic', b, 'temple'); const [A, B] = GAME.G.M.fighters; A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1; return [A, B]; };
    let [A, B] = reset(430, 'ninja');
    // o ninja lança a kunai e a pinça pega
    spawnProjectile(GAME.G.M, B, A, 'kunai', {}); GAME.run(1, IN.SPECIAL); GAME.run(5); shot('pinça: a mão vai pegar');
    GAME.run(8); shot('pinça: o projétil preso');
    GAME.run(18); shot('preso: a mão segura o kunai');
    GAME.run(1, IN.LIGHT); GAME.run(4); shot('devolução: o peteleco');
    GAME.run(6); shot('devolução: voando');
    [A, B] = reset(200); GAME.run(1, IN.SPECIAL); GAME.run(11); shot('pinça sem projétil: agarra');
    [A, B] = reset(240); GAME.run(1, IN.SPECIAL | IN.RIGHT); GAME.run(9); shot('→ esp: palmada 1');
    GAME.run(11); shot('→ esp: palmada que arremessa');
    [A, B] = reset(260); GAME.run(1, IN.SPECIAL | IN.DOWN); GAME.run(13); shot('↓ esp: a mão sobre o alvo');
    GAME.run(6); shot('↓ esp: caindo');
    GAME.run(8); shot('↓ esp: cravou');
    [A, B] = reset(170); GAME.run(1, IN.SPECIAL | IN.UP); GAME.run(10); shot('↑ esp: pegou');
    GAME.run(14); shot('↑ esp: subiu com ele');
    [A, B] = reset(250, 'ronin'); GAME.run(1, IN.SPECIAL | IN.LEFT); GAME.run(10); shot('← esp: a mão vai à arma (rōnin)');
    GAME.run(10); shot('← esp: arrancou');
    GAME.run(18); shot('arma flutuando, rōnin desarmado');
    GAME.run(1, IN.HEAVY); GAME.run(6); shot('arma arremessada');
    [A, B] = reset(250, 'capoeira'); GAME.run(1, IN.SPECIAL | IN.LEFT); GAME.run(24); shot('← esp sem arma: braço preso');
    [A, B] = reset(330); GAME.run(1, IN.UP | IN.RIGHT); GAME.run(13); GAME.run(1, IN.SPECIAL); GAME.run(8); shot('no ar: Mão Fantasma');
    GAME.run(6); shot('Mão Fantasma: chegando');
    [A, B] = reset(220); GAME.run(1, IN.UP | IN.RIGHT); GAME.run(13); GAME.run(1, IN.SPECIAL | IN.DOWN); GAME.run(11); shot('no ar ↓: Queda Telecinética');
  `,
  // a cinemática de perto
  telekinetic4: `
    const reset = (dist, b = 'storm') => { GAME.reset('telekinetic', b, 'temple'); const [A, B] = GAME.G.M.fighters; A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1; return [A, B]; };
    let [A, B] = reset(240); A.meter = 100;
    GAME.run(1, IN.SUPER); GAME.run(40); shot('chamada');
    for (let i = 0; i < 40; i++) { GAME.run(1); if (GAME.G.M.cine) break; }
    for (const [n, nome] of [[8, 'pega'], [14, 'aperto 1'], [18, 'aperto 2'], [30, 'torção'], [24, 'sobe'], [24, 'lá no alto'], [22, 'desce'], [6, 'cravou'], [16, 'cratera'], [30, 'fim']]) { GAME.run(n); shot(nome); }
  `,
  // combos fluidos (três momentos de cada) e supremo
  telekinetic3: `
    const C = CHARS.telekinetic.moves;
    const reset = (dist, b = 'storm') => { GAME.reset('telekinetic', b, 'temple'); const [A, B] = GAME.G.M.fighters; A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1; return [A, B]; };
    const combo = (btn, dir, fin, mom) => {
      let [A, B] = reset(110);
      for (let i = 0; i < 160; i++) {
        const press = i % 3 === 0;
        const back = B.x >= A.x ? IN.LEFT : IN.RIGHT, fwd = B.x >= A.x ? IN.RIGHT : IN.LEFT;
        const d = dir === 'F' ? fwd : dir === 'B' ? back : dir === 'U' ? IN.UP : dir === 'D' ? IN.DOWN : 0;
        GAME.run(1, d | (press ? btn : 0));
        if (A.mv === fin && mom.length && A.mf >= mom[0]) { const m = mom.shift(); shot(C[fin].name + ' @' + m); }
        if (!mom.length) break;
      }
    };
    combo(IN.LIGHT, '', 'LC', [8, 20, 35]);
    combo(IN.LIGHT, 'F', 'LCF', [12, 26, 36]);
    combo(IN.LIGHT, 'D', 'LCD', [9, 15, 45]);
    combo(IN.LIGHT, 'U', 'LCU', [14, 26, 38]);
    combo(IN.LIGHT, 'B', 'LCB', [14, 24, 38]);
    combo(IN.KICK, '', 'KC', [12, 23, 38]);
    combo(IN.KICK, 'F', 'KCF', [13, 23, 38]);
    combo(IN.KICK, 'D', 'KCD', [14, 24, 41]);
    combo(IN.KICK, 'U', 'KCU', [14, 24, 39]);
    combo(IN.KICK, 'B', 'KCB', [14, 26, 41]);
    let [A, B] = reset(240); A.meter = 100;
    GAME.run(1, IN.SUPER); GAME.run(20); shot('Três Mãos: chamada');
    GAME.run(32); shot('Três Mãos: o golpe');
    GAME.run(16); shot('cinemática: as três mãos');
    GAME.run(30); shot('cinemática: a torção');
    GAME.run(55); shot('cinemática: subindo');
    GAME.run(35); shot('cinemática: descendo');
    GAME.run(10); shot('cinemática: a cratera');
    GAME.run(24); shot('cinemática: depois');
  `,
};
