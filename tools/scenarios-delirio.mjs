// Capturas de Delírio, o Sonho Febril (motor 5.0, docs/multigods/ficha-delirio.md). Cenário de casa: lunar.
// uso: node tools/shot.mjs dlrPerto out/multigods/delirio/perto.png --cols 4 --scale 0.6 --motor 5
//      node tools/shot.mjs dlrFormas:tide out/multigods/delirio/formas.png --cols 4 --scale 0.5 --motor 5
const RESET = (foe = 'tide', stage = 'lunar') => `
  const reset = (dist, b = '${foe}', st = '${stage}') => { GAME.reset('delirio', b, st); const [A, B] = GAME.G.M.fighters; A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1; GAME.run(14); HUD.ann.length = 0; return [A, B]; };
  const near = (A, z = 2.3, n = 1, bits = 0, dy = 105) => { for (let i = 0; i < n; i++) { Camera.over = { x: A.x + A.face * 40, y: A.y - dy, z, w: 1 }; GAME.run(1, typeof bits === 'function' ? bits(i) : bits); } };
  const free = () => { Camera.over = null; };
  const form = (A, f) => dlrSetForm(GAME.G.M, A, f, 'teste');
  const go = (A, id) => startMove(GAME.G.M, A, id, 0);
`;

export default {
  // de muito perto: o corpo, a camisola, o rosto, as quatro formas, o Delírio, de costas
  dlrPerto: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(460); near(A, 2.6, 40, 0, 110); shot('guarda');
    near(A, 2.6, 10, IN.RIGHT, 110); shot('andando');
    [A, B] = reset(460); form(A, DLR_TENT); near(A, 2.4, 40, 0, 100); shot('tentáculo');
    [A, B] = reset(460); form(A, DLR_PINCA); near(A, 2.4, 40, 0, 100); shot('pinça');
    [A, B] = reset(460); form(A, DLR_ASAS); near(A, 2.2, 40, 0, 120); shot('asas');
    [A, B] = reset(460); form(A, DLR_CAUDA); near(A, 2.2, 40, 0, 90); shot('cauda');
    [A, B] = reset(460); dlrFever(GAME.G.M, A, 1000); near(A, 2.0, 40, 0, 110); shot('delirando (as duas formas)');
    [A, B] = reset(160); go(A, 'KB'); near(A, 2.2, 10, 0, 100); shot('coice (de costas)');
  `,
  // o rosto e o peito bem de perto: guarda, gargalhada, apanhando, delirando; as asas abertas
  dlrRosto: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(460); near(A, 4.2, 40, 0, 140); shot('rosto');
    [A, B] = reset(460); A.anim = 'intro'; A.af = 96; near(A, 4.2, 10, 0, 140); shot('gargalhada');
    [A, B] = reset(140); GAME.run(1, 0, IN.HEAVY); near(A, 3.6, 12, 0, 130); shot('apanhando');
    [A, B] = reset(460); dlrFever(GAME.G.M, A, 1000); near(A, 4.2, 30, 0, 140); shot('delirando');
    [A, B] = reset(460); form(A, DLR_ASAS); near(A, 2.6, 6, 0, 120); near(A, 2.6, 1, IN.JUMP, 140); near(A, 2.6, 16, IN.UP, 240); shot('asas abertas (planando)');
    [A, B] = reset(460); form(A, DLR_TENT); near(A, 3.4, 40, 0, 100); shot('tentáculo de perto');
  `,
  // a mecânica: a Febre Alta faz a forma nascer (a carne borbulha) e o golpe da forma nova
  dlrFormas: (foe = 'tide') => `${RESET(foe)}
    const seq = (dist, q, id, at, label) => {
      let [A, B] = reset(dist); A.dlrQ.splice(0, A.dlrQ.length, q, 1, 2, 3, 4, 1, 2);
      near(A, 2.0, 1, IN.SPECIAL | IN.DOWN, 100);
      for (let k = 1; k <= 22; k++) { near(A, 2.0, 1, 0, 100); if (k === 4 || k === 9 || k === 14) shot(label + ' nasce ' + k); }
      near(A, 2.0, 10, 0, 100);
      if (id) { go(A, id); for (let k = 0; k <= 30; k++) { near(A, 1.8, 1, 0, 100); if (at.includes(k)) shot(label + ': ' + (CHARS.delirio.moves[A.mv] || {}).name + ' ' + k); } }
    };
    seq(240, DLR_TENT, 'L1', [8, 13], 'tentáculo');
    seq(200, DLR_PINCA, 'H', [10, 16], 'pinça');
    seq(240, DLR_CAUDA, 'KD', [9, 14], 'cauda');
    let [A, B] = reset(260); form(A, DLR_ASAS); near(A, 2.0, 6, 0, 110); near(A, 2.0, 1, IN.JUMP, 110); near(A, 2.0, 14, IN.UP, 140); shot('asas: planar');
    near(A, 1.8, 1, IN.SPECIAL, 160); near(A, 1.8, 10, 0, 140); shot('asas: mergulho em espiral');
  `,
  // o Delírio: a entrada, o eco violeta, o Despertar tonto
  dlrDelirio: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(180); free();
    dlrFever(GAME.G.M, A, 1000); GAME.run(2); shot('Febre 100: delira');
    GAME.run(1, IN.LIGHT); GAME.run(10); shot('golpe com eco'); GAME.run(4); shot('o eco');
    A.dlrDel = 2; GAME.run(4); shot('Despertar'); let k = 0; while (A.anim !== 'dlrDizzy' && k++ < 120) GAME.run(1); GAME.run(8); shot('tonto');
  `,
  // as pernas: guarda, passo, Febre alta e três chutes
  dlrPernas: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(460); near(A, 3, 40, 0, 60); shot('guarda');
    near(A, 3, 12, IN.RIGHT, 60); shot('andando');
    [A, B] = reset(460); dlrFever(GAME.G.M, A, 800); near(A, 3, 40, 0, 60); shot('Febre 80');
    for (const id of ['K', 'KU', 'KF']) { [A, B] = reset(200); go(A, id); near(A, 2.4, 9, 0, 90); shot(id); }
  `,
  // parado (120 quadros)
  dlrParado: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(460);
    for (let i = 0; i < 120; i++) { near(A, 2.2, 1); if (i % 10 === 0) shot('parado ' + i); }
  `,
  // o HUD: termômetro, os dois lugares e a Roda, nos dois lados, com Febre e no Delírio
  dlrHud: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(300); form(A, DLR_TENT); form(A, DLR_CAUDA); A.dlrArmT = 200; GAME.run(30); HUD.ann.length = 0; shot('tentáculo e cauda, Febre 50');
    dlrFever(GAME.G.M, A, 1000); GAME.run(20); HUD.ann.length = 0; shot('delirando');
    GAME.reset('${foe}', 'delirio', 'lunar'); const [P, Q] = GAME.G.M.fighters; P.x = -150; Q.x = 150; GAME.run(14); dlrSetForm(GAME.G.M, Q, DLR_PINCA, 'teste'); GAME.run(30); HUD.ann.length = 0; shot('lado direito: pinça');
  `,
  // motor 5.0: apanhando e defendendo, derrubado e levantando
  dlrMotor5: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(140); free(); GAME.run(1, 0, IN.HEAVY); GAME.run(18); shot('apanhando (pesado)');
    GAME.run(8); shot('apanhando (depois)');
    [A, B] = reset(140); GAME.run(1, IN.BLOCK, IN.HEAVY); for (let i = 0; i < 16; i++) GAME.run(1, IN.BLOCK, 0); shot('defendendo');
    [A, B] = reset(140); GAME.run(1, 0, IN.HEAVY | IN.DOWN); let k = 0; while (A.st !== 'down' && k++ < 60) GAME.run(1); GAME.run(3); shot('derrubado');
    while (A.st !== 'getup' && k++ < 120) GAME.run(1); GAME.run(8); shot('levantando'); GAME.run(20); shot('de pé');
  `,
  // o supremo
  dlrSupremo: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(220); A.meter = 100;
    GAME.run(1, IN.SUPER); GAME.run(12); shot('supremo: o estalo');
    let k = 0; while (!GAME.G.M.cine && k++ < 120) GAME.run(1);
    for (const f of [8, 30, 48, 76, 100, 134, 160, 190, 214, 236, 252, 260, 268, 276, 292]) { while (GAME.G.M.cine && GAME.G.M.cine.f < f) GAME.run(1); shot('cinemática ' + f); }
  `,
  // nocaute
  dlrKo: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(140); A.hp = 20; A.x = 200; B.x = 340;
    GAME.run(1, 0, IN.HEAVY);
    for (let i = 0; i < 150; i++) {
      Camera.over = { x: A.x, y: -90, z: 1.5, w: 1 }; GAME.run(1); HUD.ann.length = 0;
      if (i % 12 === 0 && i >= 12) shot('nocaute ' + i);
    }
  `,
  // combos fluidos (quatro mudam de forma no meio: Mil Dedos, Sonho de Voar, Pinça Sonâmbula, Cauda de Pesadelo)
  dlrCombos: (foe = 'tide', which = 'LC,LCU,KCF,KCD') => `${RESET(foe)}
    const FIRST = { LC: [IN.LIGHT, 0], LCF: [IN.LIGHT, 'F'], LCD: [IN.LIGHT, IN.DOWN], LCU: [IN.LIGHT, IN.UP], LCB: [IN.LIGHT, 'B'], KC: [IN.KICK, 0], KCF: [IN.KICK, 'F'], KCD: [IN.KICK, IN.DOWN], KCU: [IN.KICK, IN.UP], KCB: [IN.KICK, 'B'] };
    for (const fin of '${which}'.split(',')) {
      let [A, B] = reset(100); free();
      const [bit, d] = FIRST[fin], C = CHARS.delirio.moves;
      let t0 = -1;
      for (let i = 0; i < 220; i++) {
        const fwd = B.x >= A.x ? IN.RIGHT : IN.LEFT, back = fwd === IN.RIGHT ? IN.LEFT : IN.RIGHT;
        const dir = d === 'F' ? fwd : d === 'B' ? back : d;
        GAME.run(1, A.mv === fin ? 0 : dir | (i % 3 === 0 ? bit : 0));
        if (A.mv === fin && t0 < 0) t0 = i;
        if (t0 >= 0) { const k = i - t0; if ([6, 16, 26, 36, 46].includes(k)) shot(C[fin].name + ' ' + k); if (k > 48) break; }
      }
    }
  `,
  // os efeitos com forma, um por casa, em três idades (a casa de cima de cada um nasce primeiro)
  dlrEfeitos: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(900); A.x = -2000; B.x = 2000; GAME.run(2);
    const L = [['dlrStar', {}], ['dlrPuff', {}], ['dlrArc', { dir: 1, r: 60, w: 12, deco: 'suck' }], ['dlrClaws', { dir: 1 }], ['dlrClack', { dir: 1, r: 50 }],
      ['dlrGlitter', {}], ['dlrMoths', {}], ['dlrShards', {}], ['dlrWobble', {}], ['dlrHeat', {}], ['dlrGhost', { S: dlrGhostAt(0, 0) }], ['dlrPool', { w: 80, grow: 1 }]];
    for (const t of [0.04, 0.1, 0.2]) {
      L.forEach(([n, o], i) => { const x = -480 + (i % 4) * 320, y = -360 + Math.floor(i / 4) * 130; Effects.spawn(n, Object.assign({ p: [x, y], x, life: 0.4 }, o, o.S ? { S: dlrGhostAt(x, y + 120) } : {})); });
      for (let i = 0; i < Math.round(t * 60); i++) { Camera.over = { x: 0, y: -230, z: 1, w: 1 }; GAME.run(1); } shot('efeitos ' + t); Effects.clear();
    }
  `,
  // a 30%: o palco claro e o escuro (use --scale 0.3)
  dlrEscala: (foe = 'tide') => `${RESET(foe)}
    for (const st of ['lunar', 'necropole', 'lux', 'abismo']) {
      GAME.reset('delirio', '${foe}', st); const [A, B] = GAME.G.M.fighters; A.x = -120; B.x = 120; GAME.run(14); dlrSetForm(GAME.G.M, A, DLR_TENT, 'teste'); GAME.run(40); HUD.ann.length = 0; free(); shot(st);
    }
  `,
};
