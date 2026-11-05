// Cenários de captura do Mestre da Ginga (node tools/shot.mjs capoeira / capoeira2).
export default {
  // visual, locomoção (ginga, aú, macaco), golpes de base e apanhando
  capoeira: `
    const C = CHARS.capoeira.moves;
    const reset = (dist, b = 'storm') => { GAME.reset('capoeira', b, 'temple'); const [A, B] = GAME.G.M.fighters; A.x = -dist / 2; B.x = dist / 2; GAME.run(14); HUD.ann.length = 0; return [A, B]; };
    let [A, B] = reset(340);
    GAME.run(40); shot('ginga: a guarda que balança');
    GAME.run(18); shot('ginga (outro lado)');
    GAME.run(12, IN.RIGHT); shot('andando gingando');
    GAME.run(2, IN.RIGHT); GAME.run(2); GAME.run(2, IN.RIGHT); GAME.run(14, IN.RIGHT); shot('correndo');
    [A, B] = reset(340); GAME.run(2, IN.RIGHT); GAME.run(2); GAME.run(2, IN.RIGHT); GAME.run(6); shot('dash: aú (estrela) +6');
    GAME.run(4); shot('aú +10');
    [A, B] = reset(340); GAME.run(1, IN.UP); GAME.run(10); shot('pulo');
    GAME.run(4); GAME.run(1, IN.UP); GAME.run(6); shot('pulo duplo: macaco +6');
    GAME.run(5); shot('macaco +11');
    const golpe = (bits, n, nome, dist = 150) => { [A, B] = reset(dist); GAME.run(1, bits); GAME.run(n); shot(nome); };
    golpe(IN.LIGHT, 5, 'leve: ' + C.L1.name);
    [A, B] = reset(150); GAME.run(1, IN.LIGHT); GAME.run(8); GAME.run(1, IN.LIGHT); GAME.run(6); shot('leve › leve: ' + C.L2.name);
    GAME.run(4); GAME.run(1, IN.LIGHT); GAME.run(8); shot('› ' + C.L3.name);
    golpe(IN.HEAVY, 9, 'pesado: ' + C.H.name + ' (mãos no chão)', 170);
    golpe(IN.HEAVY, 14, 'pesado: ' + C.H.name + ' (impacto)', 170);
    golpe(IN.HEAVY | IN.RIGHT, 12, '→ pesado: ' + C.HF.name, 260);
    golpe(IN.HEAVY | IN.UP, 11, '↑ pesado: ' + C.HU.name);
    golpe(IN.KICK, 8, 'chute: ' + C.K.name);
    golpe(IN.KICK | IN.DOWN, 9, '↓ chute: ' + C.KD.name);
    golpe(IN.SPECIAL, 4, 'especial: ' + C.SN.name + ' (esquiva)', 170);
    golpe(IN.SPECIAL, 11, 'especial: ' + C.SN.name, 170);
    [A, B] = reset(130); GAME.run(1, 0, IN.HEAVY); GAME.run(18); shot('apanhando: o corpo amolece');
  `,
  // especiais, aéreos, supremo e nocaute
  capoeira2: `
    const C = CHARS.capoeira.moves;
    const reset = (dist, b = 'storm') => { GAME.reset('capoeira', b, 'temple'); const [A, B] = GAME.G.M.fighters; A.x = -dist / 2; B.x = dist / 2; GAME.run(14); HUD.ann.length = 0; return [A, B]; };
    const golpe = (bits, n, nome, dist = 170) => { reset(dist); GAME.run(1, bits); GAME.run(n); shot(nome); };
    golpe(IN.SPECIAL | IN.RIGHT, 9, '→ especial: ' + C.SF.name + ' (estrela)', 260);
    golpe(IN.SPECIAL | IN.RIGHT, 14, '→ especial: ' + C.SF.name + ' (chute de cima)', 260);
    golpe(IN.SPECIAL | IN.UP, 7, '↑ especial: ' + C.SU.name, 120);
    golpe(IN.SPECIAL | IN.UP, 13, '↑ especial: ' + C.SU.name + ' (2º chute)', 120);
    golpe(IN.SPECIAL | IN.DOWN, 7, '↓ especial: ' + C.SD.name + ' (negativa)');
    golpe(IN.SPECIAL | IN.DOWN, 14, '↓ especial: ' + C.SD.name + ' (varre)');
    golpe(IN.SPECIAL | IN.LEFT, 6, '← especial: ' + C.SB.name + ' (esquiva)', 130);
    golpe(IN.SPECIAL | IN.LEFT, 13, '← especial: ' + C.SB.name + ' (por trás)', 130);
    const aereo = (bits, n, nome) => { reset(150); GAME.run(1, IN.UP); GAME.run(9); GAME.run(1, bits); GAME.run(n); shot(nome); };
    aereo(IN.LIGHT, 6, 'no ar: ' + C.JL.name);
    aereo(IN.KICK, 7, 'no ar: ' + C.JK.name);
    aereo(IN.HEAVY, 9, 'no ar: ' + C.JH.name);
    aereo(IN.SPECIAL, 8, 'no ar: ' + C.JS.name);
    aereo(IN.HEAVY | IN.DOWN, 11, 'no ar ↓: ' + C.JHD.name);
    aereo(IN.KICK | IN.DOWN, 8, 'no ar ↓: ' + C.JKD.name);
    aereo(IN.SPECIAL | IN.DOWN, 10, 'no ar ↓: ' + C.JSD.name);
    let [A, B] = reset(260); A.meter = 100;
    GAME.run(1, IN.SUPER); GAME.run(24); shot('supremo: ' + C.X.name + ' (chamada)');
    let k = 0; while (!GAME.G.M.cine && k++ < 160) GAME.run(1);
    for (const f of [12, 34, 54, 76, 100, 112, 140, 162, 180]) { while (GAME.G.M.cine && GAME.G.M.cine.f < f) GAME.run(1); shot('supremo: cinemática ' + f); }
    [A, B] = reset(130); B.hp = 20; GAME.run(1, IN.HEAVY | IN.RIGHT); GAME.run(40); shot('nocaute: boneco de pano');
    GAME.run(70); shot('caído');
  `,
};
