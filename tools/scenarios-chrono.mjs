// Cenários de captura do Mestre das Horas (node tools/shot.mjs chrono / chrono2 / chrono3 / chronoX).
const base = `
  const C = CHARS.chrono.moves;
  const reset = (dist, b = 'storm', st = 'temple') => { GAME.reset('chrono', b, st); const [A, B] = GAME.G.M.fighters; A.x = -dist / 2; B.x = dist / 2; GAME.run(14); HUD.ann.length = 0; return [A, B]; };
  const near = (A, z = 2.1) => { Camera.over = { x: A.x + A.face * 40, y: A.y - 105, z, w: 1 }; };
  const free = () => { Camera.over = null; };
`;
export default {
  // visual, locomoção e golpes de base
  chrono: base + `
    let [A, B] = reset(420); near(A, 2.3); GAME.run(30); shot('guarda: mostrador, ampulheta, ponteiro');
    GAME.run(90, IN.LEFT); near(A, 1.5); GAME.run(40, IN.RIGHT); shot('andando: o eco fica para trás');
    [A, B] = reset(420); GAME.run(2, IN.RIGHT); GAME.run(2); GAME.run(2, IN.RIGHT); GAME.run(18, IN.RIGHT); shot('correndo');
    [A, B] = reset(420); near(A, 1.6); GAME.run(1, IN.UP); GAME.run(10); shot('pulo');
    GAME.run(4); GAME.run(1, IN.UP); GAME.run(5); shot('pulo duplo');
    GAME.reset('chrono', 'storm', 'temple'); free();
    [A, B] = GAME.G.M.fighters; go(A, 'intro'); near(A); GAME.run(30); shot('entrada: o relógio de bolso'); GAME.run(52); shot('entrada: gira o ponteiro'); GAME.run(20); shot('entrada: finca o ponteiro');
    [A, B] = reset(420); go(A, 'victory'); near(A, 1.9); GAME.run(20); shot('vitória: gira o ponteiro'); GAME.run(70); shot('vitória: confere a hora'); GAME.run(50); shot('vitória: a reverência');
    const golpe = (bits, n, nome, dist = 170, z = 1.7) => { [A, B] = reset(dist); near(A, z); GAME.run(1, bits); GAME.run(n); shot(nome); };
    golpe(IN.LIGHT, 5, 'leve: ' + C.L1.name);
    [A, B] = reset(170); near(A, 1.7); GAME.run(1, IN.LIGHT); GAME.run(8); GAME.run(1, IN.LIGHT); GAME.run(6); shot('leve › leve: ' + C.L2.name);
    golpe(IN.HEAVY, 11, 'pesado (armando): ' + C.H.name);
    golpe(IN.HEAVY, 16, 'pesado: ' + C.H.name);
    golpe(IN.HEAVY | IN.RIGHT, 15, '→ pesado: ' + C.HF.name, 300, 1.4);
    golpe(IN.HEAVY | IN.UP, 11, '↑ pesado: ' + C.HU.name);
    golpe(IN.KICK, 8, 'chute: ' + C.K.name);
    golpe(IN.KICK | IN.DOWN, 10, '↓ chute: ' + C.KD.name);
    golpe(IN.LIGHT | IN.RIGHT, 7, '→ leve: ' + C.LF.name);
    golpe(IN.LIGHT | IN.UP, 7, '↑ leve: ' + C.LU.name);
    golpe(IN.LIGHT | IN.DOWN, 7, '↓ leve: ' + C.LD.name);
    golpe(IN.HEAVY | IN.DOWN, 15, '↓ pesado: ' + C.HD.name);
    golpe(IN.HEAVY | IN.LEFT, 12, '← pesado (giro): ' + C.HB.name);
    golpe(IN.KICK | IN.RIGHT, 8, '→ chute: ' + C.KF.name);
    golpe(IN.KICK | IN.LEFT, 10, '← chute: ' + C.KB.name);
  `,
  // a mecânica: eco, Retrocesso, Rebobina, Areia e os especiais
  chrono2: base + `
    let [A, B] = reset(500);
    GAME.run(40, IN.RIGHT); GAME.run(30); shot('o eco: onde ele estava há 1,2 s');
    [A, B] = reset(600, 'storm');
    GAME.run(90, IN.RIGHT); GAME.run(1, IN.SPECIAL); GAME.run(4); shot('Retrocesso: início, marcha à ré');
    GAME.run(4); shot('Retrocesso: no caminho'); GAME.run(5); shot('Retrocesso: chegou ao passado'); GAME.run(20); shot('recarga: a areia desce, o ponteiro longo anda');
    const esp = (bits, n, nome, dist = 300, z = 1.4) => { [A, B] = reset(dist); near(A, z); GAME.run(1, bits); GAME.run(n); shot(nome); };
    esp(IN.SPECIAL | IN.RIGHT, 7, '→ especial: ' + C.SF.name);
    esp(IN.SPECIAL | IN.UP, 10, '↑ especial: ' + C.SU.name, 150);
    esp(IN.SPECIAL | IN.DOWN, 16, '↓ especial: areia correndo', 420, 1.1);
    [A, B] = reset(380); GAME.run(1, IN.SPECIAL | IN.DOWN); GAME.run(36); shot('areia nos pés do alvo');
    GAME.run(40, 0, IN.LEFT); shot('andando com a areia');
    [A, B] = reset(620);
    GAME.run(40, 0, IN.LEFT); GAME.run(1, IN.SPECIAL | IN.LEFT); GAME.run(20, 0, IN.LEFT); shot('← especial: o mostrador voando');
    let hit = 0; for (let i = 0; i < 60 && !hit; i++) { GAME.run(1, 0, IN.LEFT); if (B.st === 'hitstun') hit = 1; }
    GAME.run(3); shot('Rebobina: o alvo arrastado'); GAME.run(5); shot('Rebobina: no caminho'); GAME.run(6); shot('Rebobina: de volta ao passado');
    const ar = (bits, n, nome) => { [A, B] = reset(240); free(); GAME.run(1, IN.UP); GAME.run(12); GAME.run(1, bits); GAME.run(n); shot(nome); };
    ar(IN.SPECIAL, 7, 'no ar, especial: ' + C.JS.name);
    ar(IN.SPECIAL | IN.DOWN, 9, 'no ar, ↓ especial: ' + C.JSD.name);
    [A, B] = reset(240); GAME.run(1, IN.UP); GAME.run(12); GAME.run(1, IN.SPECIAL | IN.DOWN); GAME.run(18); shot('Queda Cronometrada: o pouso');
    ar(IN.HEAVY, 10, 'no ar, pesado: ' + C.JH.name);
  `,
  // os combos fluidos: três momentos de cada
  chrono3: base + `
    const FIN = [['L1', IN.LIGHT, 0], ['LF', IN.LIGHT, IN.RIGHT], ['LD', IN.LIGHT, IN.DOWN], ['LU', IN.LIGHT, IN.UP], ['LB', IN.LIGHT, IN.LEFT], ['K', IN.KICK, 0], ['KF', IN.KICK, IN.RIGHT], ['KD', IN.KICK, IN.DOWN], ['KU', IN.KICK, IN.UP], ['KB', IN.KICK, IN.LEFT]];
    const ID = { L1: 'LC', LF: 'LCF', LD: 'LCD', LU: 'LCU', LB: 'LCB', K: 'KC', KF: 'KCF', KD: 'KCD', KU: 'KCU', KB: 'KCB' };
    for (const [first, bit, dir] of FIN) {
      const [A, B] = reset(110); const want = ID[first];
      let f = 0; const seen = {};
      for (let i = 0; i < 200; i++) {
        const fwd = B.x >= A.x ? IN.RIGHT : IN.LEFT, back = fwd === IN.RIGHT ? IN.LEFT : IN.RIGHT;
        const d = dir === IN.RIGHT ? fwd : dir === IN.LEFT ? back : dir;
        GAME.run(1, d | (i % 3 === 0 && !seen.a ? bit : 0));
        if (A.mv === want) {
          seen.a = 1; f = A.mf;
          for (const q of [9, 20, 29]) if (f === q && !seen[q]) { seen[q] = 1; shot(CHARS.chrono.moves[want].name + ' f' + q); }
          if (seen[29]) break;
        }
      }
    }
  `,
  // a Hora Final
  chronoX: base + `
    const [A, B] = reset(500);
    A.meter = 100;
    GAME.run(1, IN.SUPER); GAME.run(14); shot('Hora Final: o mundo para');
    GAME.run(30); shot('atravessa o tempo parado'); GAME.run(36); shot('chegando');
    GAME.run(16); shot('o ponteiro desce');
    for (const n of [12, 18, 14, 14, 14, 14, 14, 14, 14, 14, 12, 8, 6, 6, 8, 12]) { GAME.run(n); shot('cinemática ' + (GAME.G.M.cine ? GAME.G.M.cine.f : 'fim')); }
    GAME.run(30); shot('depois');
  `,
};
