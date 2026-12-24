// Cenários de captura do MoveGo (motor 5.0). Rodar com e sem o motor para comparar:
//   node tools/shot.mjs movego out/movego/m5.png --motor 5
//   node tools/shot.mjs movego out/movego/m45.png --motor 45
// movego:<lutador>:<rival> troca a dupla (padrão: monk contra tide).
const base = (a, b) => `
  const reset = (dist, st = 'temple') => { GAME.reset('${a}', '${b}', st); const [A, B] = GAME.G.M.fighters; A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1; GAME.run(14); HUD.ann.length = 0; return [A, B]; };
  const until = (fn, max = 200) => { let k = 0; while (!fn() && k++ < max) GAME.run(1); };
`;

export default {
  movego: (a = 'monk', b = 'tide') => base(a, b) + `
    let [A, B] = reset(360);
    GAME.run(40); shot('guarda');
    GAME.run(16, IN.RIGHT); shot('andando');
    [A, B] = reset(170); GAME.run(1, IN.LIGHT); GAME.run(5); shot('leve (ativo)');
    [A, B] = reset(170); GAME.run(1, IN.HEAVY); GAME.run(12); shot('pesado');
    [A, B] = reset(150); GAME.run(1, IN.HEAVY | IN.RIGHT); GAME.run(16); shot('rival atingido');
    GAME.run(8); shot('reação +8');
    [A, B] = reset(120); GAME.run(1, IN.HEAVY | IN.UP); GAME.run(20); shot('lançado');
    GAME.run(14); shot('no ar +14');
    [A, B] = reset(120); B.hp = 15; GAME.run(1, IN.HEAVY | IN.RIGHT); GAME.run(30); shot('nocaute +30');
    GAME.run(40); shot('nocaute +70');
    GAME.run(90); shot('caído');
  `,
  // pernas e pés: corrida, freada e pulo (onde o corpo físico mais aparece)
  movegoPassos: (a = 'tide', b = 'monk') => base(a, b) + `
    let [A, B] = reset(700);
    GAME.run(2, IN.RIGHT); GAME.run(2); GAME.run(2, IN.RIGHT); GAME.run(14, IN.RIGHT); shot('correndo');
    GAME.run(6); shot('freada');
    [A, B] = reset(500); GAME.run(1, IN.UP); GAME.run(8); shot('pulo');
    until(() => A.st === 'land'); GAME.run(1); shot('pouso');
    GAME.run(10); shot('assentando');
  `,
};
