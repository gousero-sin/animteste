// Cenários de captura do Carcereiro do Inferno: node tools/shot.mjs infFilme:LC:3 (quadro a quadro), infGrilhao, infX.
const base = `
  const reset = (dist, foe = 'storm') => { GAME.reset('infernal', foe, 'lava'); const [A, B] = GAME.G.M.fighters; A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1; GAME.run(14); HUD.ann.length = 0; return [A, B]; };
`;
export default {
  // um golpe quadro a quadro: infFilme:<golpe>:<passo>:<dist>:<quadros>. Os combos fluidos saem direto (sem a sequência)
  infFilme: (id = 'LC', passo = '4', dist = '110', n = '56', foe = 'storm') => base + `
    const [A, B] = reset(${Number(dist)}, '${foe}');
    const air = /^(LCU|KCU)$/.test('${id}');
    if (air) { A.y = -120; B.y = -220; B.vy = 0; A.vy = -200; setState(A, 'air'); setState(B, 'juggle'); B.stunT = 60; }
    startMove(GAME.G.M, A, '${id}', 0);
    const fr = () => { Camera.over = { x: (A.x + B.x) / 2, y: Math.min(A.y, B.y) * 0.8 - 110, z: 1.15, w: 1 }; GAME.run(1); };
    for (let i = 1; i <= ${Number(n)}; i++) { fr(); if (i % ${Number(passo)} === 0) shot('${id} q' + i + ' [' + (A.mv || A.st) + ' ' + A.mf + '] ' + B.st); }
  `,
  // o grilhão: preso, elos, corrente frouxa e esticada, ricochete, puxão, voo e âncora
  infGrilhao: base + `
    let [A, B] = reset(320);
    const away = () => (B.x > A.x ? IN.RIGHT : IN.LEFT);
    GAME.run(1, IN.SPECIAL); GAME.run(13); shot('gancho voando');
    GAME.run(8); shot('fisgou: PRESO');
    GAME.run(40); shot('preso, corrente frouxa no chão');
    GAME.run(40, 0, away()); shot('foge: corrente esticada, tensão subindo');
    GAME.run(30, 0, away()); shot('tensão alta');
    GAME.run(1, IN.SPECIAL | IN.LEFT); GAME.run(9); shot('puxão em brasa');
    GAME.run(14); shot('o puxão trouxe');
    const prison = (dist, n, st = 0) => { const r = reset(dist); r[1].boundT = 200; r[1].boundBy = 0; r[1].boundLen = 300 - 40 * n; r[1].ifLinks = n; r[0].ifStrain = st; FXP.events.bind({ slot: 1, by: 0, t: 200 }, GAME.G); GAME.run(2); return r; };
    [A, B] = prison(200, 4); GAME.run(20); shot('SENTENÇA: 4 elos, 4 aros');
    [A, B] = prison(110, 1); startMove(GAME.G.M, A, 'HF', 0); GAME.run(16); shot('chicote arremessa o preso'); let k = 0; while (B.vx > 0 && B.st !== 'down' && k++ < 60) GAME.run(1); shot('fim da corrente: ricochete ' + Math.round(B.x - A.x)); GAME.run(5); shot('tranco e faíscas'); GAME.run(12); shot('volta');
    [A, B] = prison(280, 2); GAME.run(1, IN.SPECIAL | IN.RIGHT); GAME.run(7); shot('voo pela corrente: arranca'); GAME.run(5); shot('voo: chega'); GAME.run(8); shot('voo: depois');
    [A, B] = prison(240, 3); GAME.run(1, IN.SPECIAL | IN.DOWN); GAME.run(11); shot('âncora: prepara'); GAME.run(5); shot('âncora: lança quem está no chão'); GAME.run(14); shot('âncora: depois');
    [A, B] = prison(240, 3); B.y = -180; B.vy = -200; GAME.run(1, IN.SPECIAL | IN.DOWN); GAME.run(15); shot('âncora: crava quem está no ar'); GAME.run(12); shot('âncora: quique');
  `,
  // o ricochete de verdade: o fecho do oito prende e o preso volta do fim da corrente
  infRico: base + `
    const [A, B] = reset(110);
    startMove(GAME.G.M, A, 'LC', 0);
    let k = 0; while (A.mf < 35 && k++ < 80) GAME.run(1);
    for (let i = 0; i < 16; i++) { GAME.run(3); shot('q' + A.mf + ' d' + Math.round(Math.abs(B.x - A.x)) + ' ' + B.st); }
  `,
  // a tira da HUD: tensão, elos e o rótulo
  infHud: base + `
    let [A, B] = reset(240); B.boundT = 200; B.boundBy = 0; B.boundLen = 180; B.ifLinks = 3; A.ifStrain = 55; FXP.events.bind({ slot: 1, by: 0, t: 200 }, GAME.G); GAME.run(50); shot('3 elos');
    GAME.G.M.fighters[1].ifLinks = 4; GAME.run(6); shot('sentença');
    GAME.reset('storm', 'infernal', 'lava'); const [C, D] = GAME.G.M.fighters; C.x = 120; D.x = -120; C.boundT = 200; C.boundBy = 1; C.boundLen = 220; C.ifLinks = 2; D.ifStrain = 80; GAME.run(30); HUD.ann.length = 0; shot('carcereiro do outro lado');
  `,
  // o supremo do começo ao fim
  infX: base + `
    const [A, B] = reset(260); A.meter = 100;
    GAME.run(1, IN.SUPER); GAME.run(30); shot('preparo');
    let k = 0; while (!GAME.G.M.cine && k++ < 120) GAME.run(1);
    for (const f of [6, 14, 30, 46, 66, 78, 96, 104, 116, 124, 134, 148, 153, 158, 170]) { while (GAME.G.M.cine && GAME.G.M.cine.f < f) GAME.run(1); shot('cine ' + f); }
    GAME.run(16); shot('depois');
  `,
};
