// Cenários de captura de Qiu, o Mestre do Cerco (id weiqi; motor 5.0; docs/travessia/ficha-weiqi.md). Casa: temple.
// uso: node tools/shot.mjs weiqiPerto out/travessia/weiqi/perto.png --cols 3 --scale 1 --motor 5
//      node tools/shot.mjs weiqiCerco:tide out/travessia/weiqi/cerco.png --cols 4 --scale 0.5 --motor 5
const RESET = (foe = 'tide', stage = 'temple') => `
  const reset = (dist, b = '${foe}', st = '${stage}') => { GAME.reset('weiqi', b, st); const [A, B] = GAME.G.M.fighters; A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1; GAME.run(14); HUD.ann.length = 0; return [A, B]; };
  const near = (A, z = 2.3, n = 1, bits = 0, dy = 105) => { for (let i = 0; i < n; i++) { Camera.over = { x: A.x + A.face * 40, y: A.y - dy, z, w: 1 }; GAME.run(1, typeof bits === 'function' ? bits(i) : bits); } };
  const free = () => { Camera.over = null; };
  const wide = (A, B, z = 1.25) => { Camera.over = { x: (A.x + B.x) / 2, y: -110, z, w: 1 }; };
`;
const FIRST = `const FIRST = { LC: [IN.LIGHT, 0], LCF: [IN.LIGHT, 'F'], LCD: [IN.LIGHT, IN.DOWN], LCU: [IN.LIGHT, IN.UP], LCB: [IN.LIGHT, 'B'], KC: [IN.KICK, 0], KCF: [IN.KICK, 'F'], KCD: [IN.KICK, IN.DOWN], KCU: [IN.KICK, IN.UP], KCB: [IN.KICK, 'B'] };`;

export default {
  // de muito perto: corpo, túnica, manga larga, tigela, pedra nos dedos (guarda, andando, recuando, virado, segundo pulo)
  weiqiPerto: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(460); near(A, 2.7, 40, 0, 110); shot('guarda');
    near(A, 2.7, 8, IN.RIGHT, 110); shot('andando');
    near(A, 2.7, 10, IN.LEFT, 110); shot('recuando');
    [A, B] = reset(460); A.face = -1; near(A, 2.7, 30, 0, 110); shot('virado');
    [A, B] = reset(460); near(A, 2.2, 1, IN.UP); near(A, 2.2, 12, 0, 160); near(A, 2.2, 1, IN.UP | IN.RIGHT, 180); near(A, 2.2, 6, IN.RIGHT, 200); shot('segundo pulo: o passo no ponto');
    near(A, 2.2, 8, 0, 200); shot('segundo pulo: túnica');
    [A, B] = reset(300); near(A, 2.4, 1); startMove(GAME.G.M, A, 'H', 0); near(A, 2.4, 11, 0, 110); shot('Peso da Tigela');
  `,
  // parado (120 quadros): respiração, manga e tigela
  weiqiParado: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(460);
    for (let i = 0; i < 120; i++) { near(A, 2.2, 1); if (i % 10 === 0) shot('parado ' + i); }
  `,
  // a mecânica: primeira pedra, a distante, o rival entre as duas, a disputa, o aviso, o pulso e a captura; o erro
  weiqiCerco: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(240); wide(A, B);
    GAME.run(1, IN.SPECIAL); GAME.run(6); wide(A, B); shot('SN: a cruz de previsão');
    GAME.run(8); wide(A, B); shot('primeira pedra');
    GAME.run(24); GAME.run(1, IN.SPECIAL | IN.RIGHT); GAME.run(12); wide(A, B); shot('SF: a pedra em arco');
    GAME.run(10); wide(A, B); shot('par: o rival dentro do cerco');
    GAME.run(20); GAME.run(1, IN.SPECIAL | IN.DOWN); GAME.run(6); wide(A, B); shot('SD: o aviso corre');
    GAME.run(10); wide(A, B); shot('aviso no fim');
    GAME.run(2); wide(A, B); shot('o pulso');
    GAME.run(4); wide(A, B); shot('captura');
    GAME.run(20); wide(A, B); shot('depois');
    [A, B] = reset(240); wide(A, B);
    GAME.run(1, IN.SPECIAL); GAME.run(40); GAME.run(1, IN.SPECIAL | IN.RIGHT); GAME.run(30);
    const st = A.wqiStones; if (st.length) { B.x = st[st.length - 1].x; }
    for (let i = 0; i < 6; i++) { wide(A, B); GAME.run(1); } shot('o rival pisa a ponta (tiques)');
    GAME.run(8); wide(A, B); shot('ponta retirada: LIVRE');
    GAME.run(1, IN.SPECIAL | IN.DOWN); GAME.run(18); wide(A, B); shot('sem cerco: a palma local');
  `,
  // o HUD nos estados (vazio, uma, par fora, cerco, fechando) e o lado direito
  weiqiHud: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(240); free(); HUD.ann.length = 0; shot('vazio');
    GAME.run(1, IN.SPECIAL); GAME.run(30); HUD.ann.length = 0; shot('uma pedra');
    GAME.run(1, IN.SPECIAL | IN.RIGHT); GAME.run(40); HUD.ann.length = 0; shot('cerco');
    GAME.run(1, IN.SPECIAL | IN.DOWN); GAME.run(8); HUD.ann.length = 0; shot('fechando');
    GAME.reset('${foe}', 'weiqi', 'temple'); const [P, Q] = GAME.G.M.fighters; P.x = 120; Q.x = -120; P.face = -1; Q.face = 1; GAME.run(14);
    GAME.run(1, 0, IN.SPECIAL); GAME.run(36); GAME.run(1, 0, IN.SPECIAL | IN.RIGHT); GAME.run(40); HUD.ann.length = 0; shot('lado direito: cerco');
  `,
  // o supremo: a palma, os quatro passos no tabuleiro, o silêncio e a última pedra
  weiqiSupremo: (foe = 'tide', canto = '0') => `${RESET(foe)}
    let [A, B] = reset(120); const c = ${canto}; if (c) { B.x = c * (ARENA.half - 90); A.x = B.x - c * 120; A.face = c; B.face = -c; GAME.run(2); }
    A.meter = 100;
    const step = (n, b = 0) => { for (let i = 0; i < n; i++) { GAME.run(1, b); Present.camera(GAME.G, 1 / 60); Camera.update(Display.view, GAME.G.M); } };
    step(1, IN.SUPER); step(10); shot('supremo: a palma');
    let k = 0; while (!GAME.G.M.cine && k++ < 120) step(1);
    const len = GAME.G.M.cine ? (CINE[GAME.G.M.cine.id] || {}).len || 300 : 300;
    for (const p of [0.06, 0.16, 0.26, 0.36, 0.46, 0.56, 0.66, 0.76, 0.86, 0.96]) { const f = Math.floor(p * len); while (GAME.G.M.cine && GAME.G.M.cine.f < f) step(1); shot('cinemática ' + f); }
    k = 0; while (k++ < 40) step(1); shot('depois');
  `,
  // motor 5.0: apanhando, defendendo, derrubada e levantando
  weiqiMotor5: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(140); free(); GAME.run(1, 0, IN.HEAVY); GAME.run(18); shot('apanhando (pesado)');
    GAME.run(8); shot('apanhando (depois)');
    [A, B] = reset(140); GAME.run(1, IN.BLOCK, IN.HEAVY); for (let i = 0; i < 16; i++) GAME.run(1, IN.BLOCK, 0); shot('defendendo');
    [A, B] = reset(140); GAME.run(1, 0, IN.HEAVY | IN.DOWN); let k = 0; while (A.st !== 'down' && k++ < 60) GAME.run(1); GAME.run(3); shot('derrubada');
    while (A.st !== 'getup' && k++ < 160) GAME.run(1); GAME.run(8); shot('levantando'); GAME.run(20); shot('de pé');
  `,
  // nocaute
  weiqiKo: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(140); A.hp = 20; A.x = 200; B.x = 340;
    GAME.run(1, 0, IN.HEAVY);
    for (let i = 0; i < 150; i++) { Camera.over = { x: A.x, y: -90, z: 1.5, w: 1 }; GAME.run(1); HUD.ann.length = 0; if (i % 12 === 0 && i >= 12) shot('nocaute ' + i); }
  `,
  // nocaute com duas pedras no piso: a vista as afunda e apaga (a regra não muda) e a cruz de previsão na neve
  weiqiKoPedras: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(240); wide(A, B);
    GAME.run(1, IN.SPECIAL); GAME.run(4); wide(A, B); shot('cruz de previsão na neve');
    GAME.run(36); GAME.run(1, IN.SPECIAL | IN.RIGHT); GAME.run(40); wide(A, B); shot('duas pedras, luta');
    B.x = A.x + 70; A.hp = 1; GAME.run(1, 0, IN.HEAVY);
    for (let i = 0; i < 60; i++) { wide(A, B); GAME.run(1); HUD.ann.length = 0; if (i % 6 === 0 && i >= 6) shot('KO +' + i + ' ' + GAME.G.M.phase + ' t' + GAME.G.M.phaseT + ' pedras ' + A.wqiStones.length); }
  `,
  // três combos fluidos (ou os escolhidos): quadros-chave de cada um
  weiqiCombos: (foe = 'tide', which = 'LCU,KCF,LCB') => `${RESET(foe)}
    ${FIRST}
    for (const fin of '${which}'.split(',')) {
      let [A, B] = reset(100); free();
      const [bit, d] = FIRST[fin], C = CHARS.weiqi.moves;
      let t0 = -1;
      for (let i = 0; i < 220; i++) {
        const fwd = B.x >= A.x ? IN.RIGHT : IN.LEFT, back = fwd === IN.RIGHT ? IN.LEFT : IN.RIGHT;
        const dir = d === 'F' ? fwd : d === 'B' ? back : d;
        GAME.run(1, A.mv === fin ? 0 : dir | (i % 3 === 0 ? bit : 0));
        if (A.mv === fin && t0 < 0) t0 = i;
        if (t0 >= 0) { const k = i - t0; if ([4, 12, 20, 28, 36, 46].includes(k)) shot(C[fin].name + ' ' + k); if (k > 47) break; }
      }
    }
  `,
  // os especiais de chão e o resto do kit, um quadro de impacto de cada
  weiqiKit: (foe = 'tide', ids = 'SN,SF,SD,SU,SB,HD,HB,H,HF,HU,K,KD,LF,LU,LD,LB,KF,KU,KB') => `${RESET(foe)}
    for (const id of '${ids}'.split(',')) {
      let [A, B] = reset(id === 'SN' || id === 'SF' || id === 'HF' ? 300 : 170); free();
      const mv = CHARS.weiqi.moves[id]; startMove(GAME.G.M, A, id, 0);
      const f = (mv.hits && mv.hits[0] ? mv.hits[0].f : mv.s) + (id === 'SN' ? 14 : 1);
      Camera.over = { x: (A.x + B.x) / 2, y: -110, z: 1.8, w: 1 }; GAME.run(f); shot(id + ' ' + mv.name);
    }
  `,
  // os aéreos
  weiqiAereos: (foe = 'tide', ids = 'JL,JK,JH,JLD,JHD,JKD,JS,JSD') => `${RESET(foe)}
    for (const id of '${ids}'.split(',')) {
      let [A, B] = reset(160); free();
      GAME.run(1, IN.UP); GAME.run(14);
      const mv = CHARS.weiqi.moves[id]; startMove(GAME.G.M, A, id, 0);
      Camera.over = { x: (A.x + B.x) / 2, y: -170, z: 1.6, w: 1 }; GAME.run((mv.hits && mv.hits[0] ? mv.hits[0].f : mv.s) + 1); shot(id + ' ' + mv.name);
    }
  `,
  // vitória (a mão aberta oferece a primeira jogada) e a intro
  weiqiCena: (foe = 'tide') => `${RESET(foe)}
    GAME.reset('weiqi', '${foe}', 'temple'); let A = GAME.G.M.fighters[0];
    for (let i = 0; i < 100; i++) { GAME.run(1); if (i % 14 === 0) shot('intro ' + i); }
    let [P, Q] = reset(160); Q.hp = 1; GAME.run(1, IN.HEAVY);
    for (let i = 0; i < 260; i++) { const M = GAME.G.M; if (M.phase === 'roundEnd' || M.phase === 'matchEnd') { Camera.over = { x: P.x, y: -110, z: 2.2, w: 1 }; } GAME.run(1); HUD.ann.length = 0; if (i % 26 === 0 && i >= 52) shot('vitória ' + i); }
  `,
  // a silhueta pequena (use --scale 0.3) num palco claro e num escuro
  weiqiPequena: (foe = 'tide') => `${RESET(foe)}
    for (const st of ['lux', 'necropole', 'lava', 'abismo', 'temple']) {
      try { let [A, B] = reset(300, '${foe}', st); free(); GAME.run(30); shot(st); GAME.run(1, IN.SPECIAL); GAME.run(30); GAME.run(1, IN.SPECIAL | IN.RIGHT); GAME.run(36); shot(st + ' pedras'); } catch (e) {}
    }
  `,
};
