// Capturas do Monge Exorcista: visual, golpes quadro a quadro, a alma expulsa e o supremo.
const base = `
  const reset = (dist, foe = 'storm', stage = 'temple') => { GAME.reset('exorcist', foe, stage); const [A, B] = GAME.G.M.fighters; A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1; GAME.run(14); HUD.ann.length = 0; return [A, B]; };
`;
export default {
  // um golpe quadro a quadro, de perto (começa direto, como no fim de uma sequência): exFilme:LC:3
  exFilme: (id = 'LC', passo = '3', dist = '110', z = '1.7', foe = 'storm') => base + `
    const [A, B] = reset(${Number(dist)}, '${foe}');
    const mv = CHARS.exorcist.moves['${id}'];
    const fr = () => { Camera.over = { x: (A.x + B.x) / 2, y: -170, z: ${Number(z)}, w: 1 }; GAME.run(1); };
    startMove(GAME.G.M, A, '${id}', 0);
    let last = -1;
    for (let i = 1; i <= 240 && A.mv === '${id}'; i++) { fr(); if (A.mf !== last && A.mf % ${Number(passo)} === 0) { last = A.mf; shot('${id} q' + A.mf); } }
  `,
  // o rito inteiro: sela, expulsa, a alma solta, presa; depois a alma que volta para o dono
  exAlma: (foe = 'storm', z = '1.3') => base + `
    let [A, B] = reset(240, '${foe}');
    const fr = (n, a = 0, b = 0) => { for (let i = 0; i < n; i++) { Camera.over = { x: (A.x + B.x) / 2, y: -170, z: ${Number(z)}, w: 1 }; GAME.run(1, a, b); } };
    fr(1, IN.SPECIAL); fr(12); shot('talismã voa');
    fr(14); shot('selado');
    A.x = B.x - 110; fr(1);
    startMove(GAME.G.M, A, 'L3', 0); fr(11); shot('L3 expulsa');
    fr(6); shot('alma saindo'); fr(16); shot('alma solta'); fr(24); shot('alma solta 2');
    A.mv = null; A.st = 'idle'; fr(12);
    fr(1, IN.SPECIAL); fr(12); shot('talismã na alma'); fr(8); shot('presa'); fr(6); shot('presa 2'); fr(18); shot('argola acesa');
    [A, B] = reset(120, '${foe}');
    B.sealT = 200; startMove(GAME.G.M, A, 'SB', 0); fr(9); shot('círculo expulsa'); fr(40); shot('fora');
    fr(40, 0, IN.LEFT); shot('dono corre'); fr(30, 0, IN.LEFT); shot('volta');
    A.exRing = 3; [A, B] = [A, B]; fr(30); shot('três argolas');
    fr(1, IN.SPECIAL); fr(14); shot('três talismãs');
    fr(30); fr(1, IN.SPECIAL | IN.UP); fr(20); shot('segundo pilar');
  `,
  // de perto: guarda, andar, correr, pulo, entrada e vitória
  exPerto: (z = '2.6') => base + `
    let [A, B] = reset(420);
    const near = (n, bits = 0) => { for (let i = 0; i < n; i++) { Camera.over = { x: A.x + A.face * 20, y: A.y - 110, z: ${Number(z)}, w: 1 }; GAME.run(1, bits); } };
    near(40); shot('guarda');
    near(14, IN.RIGHT); shot('andando');
    near(2, IN.RIGHT); near(2); near(2, IN.RIGHT); near(14, IN.RIGHT); shot('correndo');
    [A, B] = reset(420); near(1, IN.UP); near(12); shot('pulo');
    [A, B] = reset(420); A.exRing = 3; near(30); shot('três argolas');
    [A, B] = reset(420); near(4, IN.BLOCK); near(8, IN.BLOCK); shot('bloqueio');
    A = GAME.G.M.fighters[0]; playAnim(A, 'victory'); setState(A, 'victory'); near(40); shot('vitória');
  `,
  // a lista de golpes do monge, lida na tela
  exLista: `
    GAME.reset('exorcist', 'storm', 'temple');
    Screens.trans = null; Screens.swap(MoveListScreen, { char: 'exorcist' });
    MoveListScreen.i = MoveListScreen.order.indexOf('exorcist'); MoveListScreen.load();
    GAME.render(1); shot('lista');
    for (let k = 0; k < 12; k++) MoveListScreen.move(1);
    GAME.render(1); shot('especiais');
    Screens.pop();
  `,
  // o supremo inteiro
  exX: (passo = '12', z = '1.2', anel = '2') => base + `
    const [A, B] = reset(260);
    A.meter = 100; A.exRing = ${Number(anel)};
    const fr = (bits) => { GAME.run(1, bits); };
    fr(IN.SUPER);
    let last = -1;
    for (let i = 0; i < 360; i++) {
      fr(0);
      const M = GAME.G.M, f = M.cine ? 200 + M.cine.f : (A.mf || 0);
      if (i % ${Number(passo)} === 0 && f !== last) { last = f; shot((M.cine ? 'cine ' + M.cine.f : 'pré ' + i)); }
    }
  `,
  // os dez combos fluidos: três momentos de cada um
  exCombos: base + `
    for (const id of ['LC', 'LCF', 'LCD', 'LCU', 'LCB', 'KC', 'KCF', 'KCD', 'KCU', 'KCB']) {
      const [A, B] = reset(110);
      const mv = CHARS.exorcist.moves[id];
      startMove(GAME.G.M, A, id, 0);
      const total = mv.total || (mv.s + mv.a + mv.r);
      const at = [Math.round(mv.s + mv.a * 0.25), Math.round(mv.s + mv.a * 0.6), mv.hits[mv.hits.length - 1].f + 1];
      for (let i = 1; i <= total && A.mv === id; i++) { GAME.run(1); if (at.includes(A.mf)) shot(id + ' q' + A.mf); }
    }
  `,
};
