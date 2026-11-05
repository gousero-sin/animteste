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
  // a malícia: contas, fintas que leem a guarda, esquiva que conta, malícia cheia; cada especial e três
  // momentos de cada combo fluido (node tools/shot.mjs capoeiraUnico out/capoeira-unico.png --cols 5 --scale 0.4)
  capoeiraUnico: `
    const C = CHARS.capoeira.moves;
    const reset = (dist, b = 'storm') => { GAME.reset('capoeira', b, 'temple'); const [A, B] = GAME.G.M.fighters; A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1; GAME.run(14); HUD.ann.length = 0; return [A, B]; };
    const fill = (A, n) => { A.cpMal = n; A.cpMalR = GAME.G.M.round; };
    // especial com o oponente guardando: a finta lê a guarda
    const guarded = (bits, dist, shots, pre) => {
      const [A, B] = reset(dist); if (pre) pre(A, B);
      GAME.run(1, bits, IN.BLOCK);
      let f = 1;
      for (const [n, label] of shots) { while (f < n) { GAME.run(1, 0, IN.BLOCK); f++; } shot(label); }
    };
    let [A, B] = reset(200); fill(A, 1); GAME.run(20); shot('malícia: 1 conta acima da cabeça');
    fill(A, 3); GAME.run(24); shot('malícia cheia: 3 contas + o duplo da ginga');
    guarded(IN.SPECIAL, 170, [[9, 'finta: o fantasma faz o martelo (guarda lida)'], [12, 'a perna desce, o corpo esquiva'], [17, C.SN.name + ': queixada maliciosa (sem bloqueio)']]);
    [A, B] = reset(170); GAME.run(1, IN.SPECIAL); GAME.run(15); shot(C.SN.name + ' sem guarda: queixada comum');
    guarded(IN.SPECIAL | IN.RIGHT, 270, [[6, C.SF.name + ': aú invulnerável'], [11, 'finta: o fantasma segue por cima'], [15, 'para na frente: o batido crava']]);
    [A, B] = reset(120); GAME.run(1, IN.SPECIAL | IN.UP); GAME.run(8); shot(C.SU.name + ': as pernas fecham');
    GAME.run(6); shot('o mortal com ele preso');
    GAME.run(6); shot('crava do outro lado');
    [A, B] = reset(110); GAME.run(1, IN.SPECIAL | IN.DOWN, IN.LIGHT); GAME.run(5); shot(C.SD.name + ': o golpe passa (esquiva conta)');
    GAME.run(9); shot('a rasteira puxa as pernas');
    [A, B] = reset(130); GAME.run(1, IN.SPECIAL | IN.LEFT, IN.KICK); GAME.run(6); shot(C.SB.name + ': esquiva o chute');
    GAME.run(7); shot('derruba pelas costas (maliciosa)');
    // no ar, contra quem espera guardando embaixo
    [A, B] = reset(70); GAME.run(1, IN.UP, IN.BLOCK); GAME.run(36, 0, IN.BLOCK); GAME.run(1, IN.SPECIAL, IN.BLOCK); GAME.run(5, 0, IN.BLOCK); shot('no ar: ' + C.JS.name + ' (finta do martelo)');
    GAME.run(4, 0, IN.BLOCK); shot(C.JS.name + ': os pés cravam (guarda lida)');
    GAME.run(14, 0, IN.BLOCK); shot('a folha seca cai devagar');
    [A, B] = reset(90); GAME.run(1, IN.UP, IN.BLOCK); GAME.run(11, 0, IN.BLOCK); GAME.run(1, IN.SPECIAL | IN.DOWN, IN.BLOCK); GAME.run(5, 0, IN.BLOCK); shot('no ar ↓: ' + C.JSD.name + ' (finta do mergulho)');
    GAME.run(4, 0, IN.BLOCK); shot(C.JSD.name + ': o calcanhar crava (malicioso)');
    [A, B] = reset(170); fill(A, 3); GAME.run(1, IN.SPECIAL); GAME.run(3); shot('malícia cheia: o especial gasta as 3');
    GAME.run(13); shot('queixada maliciosa');
    // três (ou quatro) momentos de cada combo fluido, pelo quadro do golpe
    const SETA = { F: '→', D: '↓', U: '↑', B: '←' };
    const MOM = { L1: [19, 24, 32], LF: [13, 24, 34], LD: [13, 17, 26], LU: [9, 15, 22], LB: [7, 12, 27], K: [9, 14, 31, 44], KF: [14, 19, 27], KD: [9, 16, 26], KU: [13, 24, 30], KB: [9, 17, 32] };
    for (const first of ['L1', 'LF', 'LD', 'LU', 'LB', 'K', 'KF', 'KD', 'KU', 'KB']) {
      GAME.reset('capoeira', 'monk', 'temple');
      const [A, B] = GAME.G.M.fighters; A.x = -55; B.x = 55; A.face = 1; B.face = -1; GAME.run(2); HUD.ann.length = 0;
      const bit = first[0] === 'L' ? IN.LIGHT : IN.KICK, d = first.length > 1 && first !== 'L1' ? first[1] : '';
      const label = (d ? SETA[d] + ' ' : '') + (first[0] === 'L' ? 'leve' : 'chute');
      const fin = STRING_FIN[first], want = MOM[first].slice();
      for (let i = 0; i < 260 && want.length; i++) {
        const fwd = B.x >= A.x ? IN.RIGHT : IN.LEFT, back = fwd === IN.RIGHT ? IN.LEFT : IN.RIGHT;
        const dir = d === 'F' ? fwd : d === 'B' ? back : d === 'U' ? IN.UP : d === 'D' ? IN.DOWN : 0;
        GAME.run(1, dir | (i % 3 === 0 && i < 150 ? bit : 0));
        if (A.mv === fin && A.mf >= want[0]) { shot(label + ' ×3: ' + C[fin].name + ' (' + A.mf + ')'); want.shift(); }
      }
      if (want.length) shot(label + ': combo não saiu');
    }
  `,
};
