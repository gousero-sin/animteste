// Capturas de Lentera, o Mestre das Sombras (motor 5.0, docs/fenomenos/ficha-lentera.md). Cenário de casa: telhados.
// uso: node tools/shot.mjs ltrPerto out/fenomenos/lentera/perto.png --cols 3 --scale 1 --motor 5
//      node tools/shot.mjs ltrSombra:tide:temple out/fenomenos/lentera/sombra-temple.png --cols 3 --scale 0.6
const RESET = (foe = 'tide', stage = 'telhados') => `
  const reset = (dist, b = '${foe}', st = '${stage}') => { GAME.reset('lentera', b, st); const [A, B] = GAME.G.M.fighters; A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1; GAME.run(3); lamp(A, 150, 1); GAME.run(11); HUD.ann.length = 0; return [A, B]; };
  const lamp = (A, back, lv) => { A.ltrLx = A.x - A.face * back; A.ltrLv = lv; A.ltrLy = LTR_LEVELS[lv]; A.ltrLit = 1; A.ltrOff = 0; };
  const near = (A, z = 1.9, n = 1, bits = 0, dy = 138) => { for (let i = 0; i < n; i++) { Camera.over = { x: A.x + A.face * 10, y: A.y - dy, z, w: 1 }; GAME.run(1, typeof bits === 'function' ? bits(i) : bits); } };
  const wide = (x, z, n = 1, bits = 0, y = -190) => { for (let i = 0; i < n; i++) { Camera.over = { x, y, z, w: 1 }; GAME.run(1, bits); HUD.ann.length = 0; } };
  const free = () => { Camera.over = null; };
`;

export default {
  // de muito perto: rosto, turbante, casaco, sarongue, mãos e o boneco
  ltrPerto: (foe = 'tide', stage = 'telhados') => `${RESET(foe, stage)}
    let [A, B] = reset(420); near(A, 1.9, 40); shot('guarda');
    near(A, 1.9, 10, IN.RIGHT); shot('andando');
    [A, B] = reset(420); near(A, 1.9, 1, IN.UP); near(A, 1.9, 12, 0, 170); shot('pulando');
    [A, B] = reset(420); A.face = -1; near(A, 1.9, 30); shot('virado');
    [A, B] = reset(420); near(A, 1.9, 30, IN.RIGHT | IN.DASH); near(A, 1.9, 6, IN.RIGHT); shot('correndo');
    [A, B] = reset(420); near(A, 1.9, 20, IN.BLOCK); shot('guarda alta');
  `,
  // a mecânica nas três alturas: o aviso, a sombra enchendo e o golpe
  ltrSombra: (foe = 'tide', stage = 'telhados', id = 'SN') => `${RESET(foe, stage)}
    for (const lv of [2, 1, 0]) {
      let [A, B] = reset(700); lamp(A, 150, lv); wide(60, 0.86, 2);
      startMove(GAME.G.M, A, '${id}', 0);
      const s = moveOf(A).s; wide(60, 0.86, s - 2); shot('altura ' + lv + ' · aviso');
      wide(60, 0.86, 3); const sh = A.ltrSh[0]; if (sh) B.x = clamp(sh.x, -960, 960);
      wide(60, 0.86, 5); shot('altura ' + lv + ' · enchendo');
      let k = 0; while (A.ltrSh[0] && !A.ltrSh[0].done && k++ < 40) wide(60, 0.86, 1); wide(60, 0.86, 1); shot('altura ' + lv + ' · golpe');
    }
  `,
  // um golpe de cada vez, no quadro ativo
  ltrGolpes: (foe = 'tide', stage = 'telhados', ids = 'L1,L2,H,HF,HU,K,KD,LF,LU,LD,LB,KF,KU,KB') => `${RESET(foe, stage)}
    for (const id of '${ids}'.split(',')) {
      const [A, B] = reset(230), air = id[0] === 'J';
      if (air) { A.y = -170; A.vy = -200; A.st = 'jump'; }
      startMove(GAME.G.M, A, id, 0); const m = moveOf(A);
      near(A, 1.35, m.s + 1, 0, air ? 40 : 150); shot(id + ' · ' + m.name);
    }
  `,
  // o supremo quadro a quadro
  ltrSupremo: (foe = 'tide', stage = 'telhados') => `${RESET(foe, stage)}
    const [A, B] = reset(170); A.meter = A.meterMax || 300; Camera.over = null;
    startMove(GAME.G.M, A, 'X', 0); let g = 0; while (!GAME.G.M.cine && g++ < 90) GAME.run(1);
    if (!GAME.G.M.cine) { shot('NÃO ENTROU'); return; }
    for (const f of [6, 30, 52, 56, 84, 114, 144, 160, 190, 212, 217, 240]) { let k = 0; while (GAME.G.M.cine && GAME.G.M.cine.f < f && k++ < 400) GAME.run(1); shot('f' + f); }
  `,
  // a leitura da sombra nos palcos claros e escuros, com o rival ao lado dela
  ltrPalcos: (foe = 'tide', id = 'SN', lv = '1', z = '0.86') => `${RESET(foe)}
    for (const st of ['temple', 'necropole', 'abismo', 'lava']) {
      const [A, B] = reset(860, '${foe}', st); lamp(A, 150, ${lv}); wide(0, ${z}, 2);
      startMove(GAME.G.M, A, '${id}', 0); const s = moveOf(A).s;
      wide(0, ${z}, s - 1); shot(st + ' · aviso');
      let k = 0; while (!A.ltrSh[0] && k++ < 20) wide(0, ${z}, 1);
      while (A.ltrSh[0] && A.ltrSh[0].t < A.ltrSh[0].at && k++ < 60) wide(0, ${z}, 1); shot(st + ' · golpe');
    }
  `,
  // parado: a respiração, o boneco e os panos ao longo de dois segundos
  ltrParado: (foe = 'tide', stage = 'telhados') => `${RESET(foe, stage)}
    const [A] = reset(460); for (let i = 0; i < 120; i++) { near(A, 1.9); if (i % 20 === 0) shot('parado ' + i); }
  `,
  // o HUD da lamparina nos dois lados e o espelho (duas chamas)
  ltrHud: (foe = 'tide', stage = 'telhados') => `${RESET(foe, stage)}
    let [A, B] = reset(360); free(); GAME.run(20); HUD.ann.length = 0; shot('acesa, altura do meio');
    lamp(A, 150, 2); GAME.run(8); HUD.ann.length = 0; shot('chama alta');
    A.ltrLit = 0; A.ltrOff = 30; GAME.run(8); HUD.ann.length = 0; shot('apagada');
    GAME.reset('lentera', 'lentera', '${stage}'); const [P, Q] = GAME.G.M.fighters; P.x = -230; Q.x = 230; GAME.run(20); HUD.ann.length = 0; shot('espelho');
    startMove(GAME.G.M, P, 'SN', 0); startMove(GAME.G.M, Q, 'HF', 0); GAME.run(22); HUD.ann.length = 0; shot('espelho · duas sombras');
    GAME.run(8); HUD.ann.length = 0; shot('espelho · golpes');
  `,
  // motor 5.0: apanhando, defendendo, derrubado e levantando
  ltrMotor5: (foe = 'tide', stage = 'telhados') => `${RESET(foe, stage)}
    let [A, B] = reset(140); free(); GAME.run(1, 0, IN.HEAVY); GAME.run(16); shot('apanhando (pesado)'); GAME.run(8); shot('apanhando (depois)');
    [A, B] = reset(140); GAME.run(1, IN.BLOCK, IN.HEAVY); for (let i = 0; i < 16; i++) GAME.run(1, IN.BLOCK, 0); shot('defendendo');
    [A, B] = reset(140); GAME.run(1, 0, IN.HEAVY | IN.DOWN); let k = 0; while (A.st !== 'down' && k++ < 60) GAME.run(1); GAME.run(3); shot('derrubado');
    while (A.st !== 'getup' && k++ < 160) GAME.run(1); GAME.run(8); shot('levantando'); GAME.run(20); shot('de pé');
  `,
  // três combos de perto, cada um no acerto dos três golpes
  ltrCombos: (foe = 'tide', stage = 'telhados', which = 'LCF,KCU,LCB') => `${RESET(foe, stage)}
    const FIRST = { LC: [IN.LIGHT, 0], LCF: [IN.LIGHT, 'F'], LCD: [IN.LIGHT, IN.DOWN], LCU: [IN.LIGHT, IN.UP], LCB: [IN.LIGHT, 'B'], KC: [IN.KICK, 0], KCF: [IN.KICK, 'F'], KCD: [IN.KICK, IN.DOWN], KCU: [IN.KICK, IN.UP], KCB: [IN.KICK, 'B'] };
    for (const fin of '${which}'.split(',')) {
      const [A, B] = reset(100), [bit, d] = FIRST[fin], seen = {};
      for (let i = 0; i < 220; i++) {
        const dir = d === 'F' ? IN.RIGHT : d === 'B' ? IN.LEFT : d;
        near(A, 1.45, 1, A.mv === fin ? 0 : dir | (i % 3 === 0 ? bit : 0), 145);
        const m = A.mv && CHARS.lentera.moves[A.mv];
        if (m && A.mf >= m.s && !seen[A.mv]) { seen[A.mv] = 1; shot(m.name); }
        if (seen[fin]) break;
      }
    }
  `,
  // de longe, no claro e no escuro: silhueta dele e sombra (capturar com --scale 0.3)
  ltrLonge: (foe = 'tide') => `${RESET(foe)}
    for (const st of ['temple', 'abismo']) {
      const [A, B] = reset(520, '${foe}', st); lamp(A, 150, 1); free(); GAME.run(12); HUD.ann.length = 0; shot(st);
      startMove(GAME.G.M, A, 'SN', 0); GAME.run(moveOf(A).s + 9); HUD.ann.length = 0; shot(st + ' · sombra');
    }
  `,
};
