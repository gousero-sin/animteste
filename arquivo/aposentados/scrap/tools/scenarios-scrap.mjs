// Cenários de captura da Sucateira (node tools/shot.mjs scrap / scrap2 / scrap3 / scrapX).
const base = `
  const C = CHARS.scrap.moves;
  const reset = (dist, b = 'storm', st = 'storm') => { GAME.reset('scrap', b, st); const [A, B] = GAME.G.M.fighters; A.x = -dist / 2; B.x = dist / 2; GAME.run(14); HUD.ann.length = 0; return [A, B]; };
  const near = (A, z = 1.7, n = 1, bits = 0) => { for (let i = 0; i < n; i++) { Camera.over = { x: A.x + A.face * 60, y: A.y - 105, z, w: 1 }; GAME.run(1, typeof bits === 'function' ? bits(i) : bits); } };
  const pc = (M, A, B, x, st = 'ground') => spawnProjectile(M, A, B, 'scrapPiece', { x, y: -9, st });
`;
export default {
  // visual, locomoção e golpes de base
  scrap: base + `
    let [A, B] = reset(380);
    near(A, 1.9, 30); shot('guarda: o ímã no ombro, mochila e cabo');
    near(A, 1.9, 12, IN.RIGHT); shot('andando');
    near(A, 1.6, 2, IN.RIGHT); near(A, 1.6, 2); near(A, 1.6, 2, IN.RIGHT); near(A, 1.6, 14, IN.RIGHT); shot('correndo: arrasta o ímã');
    [A, B] = reset(380); near(A, 1.5, 1, IN.UP); near(A, 1.5, 12); shot('pulo');
    [A, B] = reset(380); near(A, 1.9, 12, IN.BLOCK); shot('bloqueio');
    const golpe = (bits, n, nome, dist = 200, z = 1.6) => { [A, B] = reset(dist); near(A, z, 1, bits); near(A, z, n); shot(nome); };
    golpe(IN.LIGHT, 5, 'leve: ' + C.L1.name);
    [A, B] = reset(170); near(A, 1.6, 1, IN.LIGHT); near(A, 1.6, 8); near(A, 1.6, 1, IN.LIGHT); near(A, 1.6, 6); shot('leve › leve: ' + C.L2.name);
    golpe(IN.HEAVY, 13, 'pesado (armando): ' + C.H.name);
    golpe(IN.HEAVY, 18, 'pesado: ' + C.H.name);
    golpe(IN.HEAVY | IN.RIGHT, 16, '→ pesado: ' + C.HF.name, 300, 1.4);
    golpe(IN.HEAVY | IN.UP, 12, '↑ pesado: ' + C.HU.name);
    golpe(IN.HEAVY | IN.DOWN, 15, '↓ pesado: ' + C.HD.name);
    golpe(IN.HEAVY | IN.LEFT, 11, '← pesado: ' + C.HB.name);
    golpe(IN.KICK, 8, 'chute: ' + C.K.name);
    golpe(IN.KICK | IN.DOWN, 10, '↓ chute: ' + C.KD.name);
    golpe(IN.KICK | IN.RIGHT, 10, '→ chute: ' + C.KF.name, 220);
    golpe(IN.KICK | IN.UP, 9, '↑ chute: ' + C.KU.name);
    golpe(IN.KICK | IN.LEFT, 10, '← chute: ' + C.KB.name);
    golpe(IN.LIGHT | IN.RIGHT, 8, '→ leve: ' + C.LF.name);
    golpe(IN.LIGHT | IN.UP, 8, '↑ leve: ' + C.LU.name);
    golpe(IN.LIGHT | IN.DOWN, 7, '↓ leve: ' + C.LD.name);
    golpe(IN.LIGHT | IN.LEFT, 8, '← leve: ' + C.LB.name);
  `,
  // a mecânica: carga, campo, inversão, sucata, órbita e trilho
  scrap2: base + `
    let [A, B] = reset(360);
    let M = GAME.G.M;
    B.scMag = 3; B.scMagT = 300; GAME.run(24); shot('campo em ATRAI: três cargas, limalha e linhas');
    A.scPol = -1; GAME.run(20); shot('campo em REPELE: as linhas abrem');
    [A, B] = reset(420); A.scPol = -1; B.scMag = 3; B.scMagT = 300; GAME.run(4);
    GAME.run(1, IN.SPECIAL); GAME.run(3); shot('inverter: PUXÃO');
    GAME.run(10); shot('o puxão traz o oponente');
    [A, B] = reset(170); B.scMag = 3; B.scMagT = 300; GAME.run(2);
    GAME.run(1, IN.SPECIAL); GAME.run(3); shot('inverter: REPELÃO');
    GAME.run(14); shot('o repelão arremessa');
    [A, B] = reset(640); GAME.run(1, IN.SPECIAL | IN.DOWN); GAME.run(15); shot('Chuva de Sucata: varre');
    GAME.run(16); shot('as peças voando em arco');
    GAME.run(40); shot('sucata no palco');
    M = GAME.G.M; A.scPol = -1; GAME.run(1, IN.SPECIAL); GAME.run(10); shot('ATRAI sem carga: as peças voltam');
    GAME.run(40); shot('órbita: três peças');
    GAME.run(1, IN.SPECIAL | IN.RIGHT); GAME.run(10); shot('Trilho: armando');
    GAME.run(3); shot('Trilho: o tiro');
    GAME.run(3); shot('Trilho: atravessa');
    [A, B] = reset(460); M = GAME.G.M; pc(M, A, B, B.x + 120); pc(M, A, B, B.x + 260); pc(M, A, B, A.x + 120);
    A.scPol = -1; B.scMag = 2; B.scMagT = 300; GAME.run(3); GAME.run(1, IN.SPECIAL); GAME.run(13); shot('ATRAI com carga: a sucata vem pelas costas');
    GAME.run(8); shot('a sucata acerta');
    [A, B] = reset(460); M = GAME.G.M; pc(M, A, B, B.x); pc(M, A, B, B.x - 60); pc(M, A, B, B.x + 50); GAME.run(1, IN.SPECIAL); GAME.run(8); shot('REPELE: o chão pula como mina');
    [A, B] = reset(120); A.scPol = 1; B.y = -200; B.vy = -100; B.st = 'air'; GAME.run(1, IN.SPECIAL | IN.UP); GAME.run(9); shot('Ponte de Ferro em ATRAI');
    [A, B] = reset(120); A.scPol = -1; GAME.run(1, IN.SPECIAL | IN.UP); GAME.run(5); shot('Ponte de Ferro em REPELE: foguete');
    GAME.run(14); shot('foguete: no alto');
    [A, B] = reset(240); GAME.run(1, IN.SPECIAL | IN.LEFT); GAME.run(7); shot('Escudo de Polo');
    [A, B] = reset(130); A.y = -280; A.st = 'air'; GAME.run(1, IN.SPECIAL | IN.DOWN); GAME.run(14); shot('Queda de Bigorna');
    [A, B] = reset(300); A.y = -300; A.st = 'air'; GAME.run(1, IN.SPECIAL); GAME.run(12); shot('Placa/Parafuso');
  `,
  // os dez combos fluidos: três momentos de cada
  scrap3: base + `
    const seq = (first, dirBit, btn, nome, fr) => {
      const want = { L1: 'LC', LF: 'LCF', LD: 'LCD', LU: 'LCU', LB: 'LCB', K: 'KC', KF: 'KCF', KD: 'KCD', KU: 'KCU', KB: 'KCB' }[first];
      const [A, B] = reset(110, 'storm', 'storm');
      const seen = {};
      for (let i = 0; i < 170; i++) {
        const b = i % 3 === 0 ? btn : 0;
        GAME.run(1, dirBit | b);
        if (A.mv === want) for (const q of fr) if (A.mf >= q && !seen[q]) { seen[q] = 1; shot(CHARS.scrap.moves[want].name + ' f' + q); }
      }
    };
    const L = IN.LIGHT, K = IN.KICK, R = IN.RIGHT, Le = IN.LEFT, U = IN.UP, D = IN.DOWN;
    seq('L1', 0, L, 'LC', [8, 18, 41]);
    seq('LF', R, L, 'LCF', [8, 22, 35]);
    seq('LD', D, L, 'LCD', [8, 15, 46]);
    seq('LU', U, L, 'LCU', [12, 27, 40]);
    seq('LB', Le, L, 'LCB', [14, 25, 40]);
    seq('K', 0, K, 'KC', [10, 24, 41]);
    seq('KF', R, K, 'KCF', [8, 22, 38]);
    seq('KD', D, K, 'KCD', [10, 24, 42]);
    seq('KU', U, K, 'KCU', [13, 23, 39]);
    seq('KB', Le, K, 'KCB', [10, 26, 42]);
  `,
  // partida de verdade, IA × IA (procura erro de página), e o desarme do Telecinético
  scrapIA: base + `
    GAME.reset('scrap', 'ronin', 'storm');
    const G = GAME.G, ai = createAI(0, 'aggressive', 5, 'dificil'), bi = createAI(1, 'aggressive', 9, 'normal');
    let n = 0;
    for (let i = 0; i < 2600 && G.M.phase !== 'matchEnd'; i++) {
      const bits = aiInput(ai, G.M), foe = aiInput(bi, G.M);
      GAME.run(1, bits, foe);
      const F = G.M.fighters[0], O = G.M.fighters[1];
      const hasPieces = G.M.projectiles.some(P => P.type === 'scrapPiece');
      if (i % 200 === 199 && n < 8 && (hasPieces || O.scMag)) { n++; shot('IA f' + i + (F.scPol > 0 ? ' ATRAI' : ' REPELE') + ' cargas ' + (O.scMag || 0)); }
    }
    GAME.reset('telekinetic', 'scrap', 'storm');
    const [T, S2] = GAME.G.M.fighters; T.x = -130; S2.x = 130; GAME.run(14);
    GAME.run(1, IN.SPECIAL | IN.LEFT); GAME.run(26); shot('o Telecinético arranca o ímã');
    GAME.screen('select', { mode: 'cpu' }); GAME.frames(40);
    SelectScreen.cursor[0] = ROSTER_ORDER.indexOf('scrap'); GAME.frames(140); shot('seleção: Sucateira');
  `,
  // o supremo
  scrapX: base + `
    let [A, B] = reset(220); const M = GAME.G.M;
    pc(M, A, B, -300); pc(M, A, B, -100); pc(M, A, B, 300); pc(M, A, B, 500);
    A.meter = 100;
    GAME.run(1, IN.SUPER);
    let last = 0;
    for (const n of [20, 26, 12, 26, 20, 30, 20, 26, 22, 18, 6, 4, 8, 18, 40]) {
      GAME.run(n); last += n; shot('Ferro-Velho +' + last + (M.cine ? ' cine f' + M.cine.f : ''));
    }
  `,
};
