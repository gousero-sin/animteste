// Cenários de captura de Lina, a Mensageira das Pipas (id lina; motor 5.0; docs/travessia/ficha-lina.md). Casa: storm.
// uso: node tools/shot.mjs linaPerto out/travessia/lina/perto.png --cols 3 --scale 1 --motor 5
//      node tools/shot.mjs linaRasante:tide out/travessia/lina/rasante.png --cols 4 --scale 0.5 --motor 5
const RESET = (foe = 'tide', stage = 'storm') => `
  const reset = (dist, b = '${foe}', st = '${stage}') => { GAME.reset('lina', b, st); const [A, B] = GAME.G.M.fighters; A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1; GAME.run(14); HUD.ann.length = 0; return [A, B]; };
  const near = (A, z = 2.3, n = 1, bits = 0, dy = 105) => { for (let i = 0; i < n; i++) { Camera.over = { x: A.x + A.face * 40, y: A.y - dy, z, w: 1 }; GAME.run(1, typeof bits === 'function' ? bits(i) : bits); } };
  const free = () => { Camera.over = null; };
  // salta (só se estiver no chão: no ar, UP seria o segundo pulo) e cai até perder 'drop' u desde o ápice
  // (ou até começar a cair, com drop 0)
  const fallTo = (A, drop, dir = 0, cam = 0) => {
    GAME.run(1, A.st === 'air' ? dir : IN.UP | dir); let k = 0;
    while (k++ < 120 && !(A.st === 'air' && A.vy > 0 && A.lnaApex + A.y >= drop)) { if (cam) Camera.over = { x: A.x + 60, y: A.y - 60, z: cam, w: 1 }; GAME.run(1, dir); }
  };
`;
const FIRST = `const FIRST = { LC: [IN.LIGHT, 0], LCF: [IN.LIGHT, 'F'], LCD: [IN.LIGHT, IN.DOWN], LCU: [IN.LIGHT, IN.UP], LCB: [IN.LIGHT, 'B'], KC: [IN.KICK, 0], KCF: [IN.KICK, 'F'], KCD: [IN.KICK, IN.DOWN], KCU: [IN.KICK, IN.UP], KCB: [IN.KICK, 'B'] };`;

export default {
  // o pulo de perto: subida, ápice e queda de um salto simples; depois o segundo pulo no ápice e a rasante longa
  linaPulo: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(520);
    const cam = () => { Camera.over = { x: A.x + 30, y: Math.min(-120, A.y - 130), z: 1.7, w: 1 }; };
    const fase = () => (A.st !== 'air' ? A.st : A.vy < -320 ? 'subida' : A.vy > 320 ? 'queda' : 'ápice');
    cam(); GAME.run(1, IN.UP);
    for (let i = 0; i < 52 && !(i > 6 && A.st === 'idle'); i++) { cam(); GAME.run(1); if (i % 4 === 2) shot('pulo ' + i + ' ' + fase()); }
    [A, B] = reset(620);
    cam(); GAME.run(1, IN.UP | IN.RIGHT); let k = 0;
    while (k++ < 60 && A.vy < 0) { cam(); GAME.run(1, IN.RIGHT); }
    cam(); GAME.run(1, IN.UP | IN.RIGHT); shot('2º pulo');
    for (let i = 0; i < 70 && A.st !== 'idle'; i++) { cam(); GAME.run(1, lnaTier(A) === 2 && A.mv !== 'JS~L' ? IN.SPECIAL : IN.RIGHT); if (i % 6 === 3) shot('2º pulo ' + i + ' ' + fase() + ' faixa ' + lnaTier(A)); }
  `,
  // de muito perto: corpo, roupa, pipa dobrada, rabiola, tranças e bolsa (guarda, andando, virada, pipa aberta)
  linaPerto: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(460); near(A, 2.7, 40, 0, 110); shot('guarda');
    near(A, 2.7, 8, IN.RIGHT, 110); shot('andando');
    near(A, 2.7, 10, IN.LEFT, 110); shot('recuando');
    [A, B] = reset(460); A.face = -1; near(A, 2.7, 30, 0, 110); shot('virada');
    [A, B] = reset(300); near(A, 2.4, 1); startMove(GAME.G.M, A, 'SU', 0); near(A, 2.4, 9, 0, 120); shot('pipa aberta (Vento de Partida)');
    [A, B] = reset(460); near(A, 2.2, 1); startMove(GAME.G.M, A, 'HB', 0); near(A, 2.2, 13, 0, 110); shot('Mala Cheia');
  `,
  // parado (120 quadros): respiração, rabiola ao vento, tranças
  linaParado: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(460);
    for (let i = 0; i < 120; i++) { near(A, 2.2, 1); if (i % 10 === 0) shot('parado ' + i); }
  `,
  // a mecânica: salto, ápice, os dois estalos, a abertura e a passagem curta e longa; o erro e o pouso punível
  linaRasante: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(420); free();
    GAME.run(1, IN.UP); GAME.run(10); shot('subida (fechada)');
    fallTo(A, 0); shot('ápice');
    fallTo(A, 50); GAME.run(1); shot('caiu 48: meio aberto');
    while (A.lnaApex + A.y < 114) GAME.run(1); shot('caiu 112: aberto');
    GAME.run(1, IN.SPECIAL); GAME.run(2); shot('rasante longa: abertura');
    GAME.run(5); shot('passagem'); GAME.run(5); shot('passagem (contato)');
    GAME.run(14); shot('depois');
    [A, B] = reset(360); free(); fallTo(A, 60); GAME.run(1, IN.SPECIAL); GAME.run(6); shot('rasante curta');
    GAME.run(6); shot('curta: fim');
    [A, B] = reset(620); free(); fallTo(A, 130); GAME.run(1, IN.SPECIAL); let k = 0; while (A.y < 0 && k++ < 80) GAME.run(1); GAME.run(2); shot('errou: pouso punível (papel amassado)');
    [A, B] = reset(300); free(); fallTo(A, 20); GAME.run(1, IN.SPECIAL | IN.DOWN); GAME.run(8); shot('Entrega em Mãos');
  `,
  // o HUD nos três estados e no envelope riscado, nos dois lados
  linaHud: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(600); free();
    GAME.run(1, IN.UP); GAME.run(6); HUD.ann.length = 0; shot('subindo: fechado');
    fallTo(A, 60); HUD.ann.length = 0; shot('meio aberto');
    while (A.lnaApex + A.y < 116) GAME.run(1); HUD.ann.length = 0; shot('aberto');
    GAME.run(1, IN.SPECIAL); GAME.run(10); HUD.ann.length = 0; shot('gasto: envelope riscado');
    GAME.reset('${foe}', 'lina', 'storm'); const [P, Q] = GAME.G.M.fighters; P.x = -300; Q.x = 300; GAME.run(14);
    GAME.run(1, 0, IN.UP); let k = 0; while (k++ < 120 && !(Q.vy > 0 && Q.lnaApex + Q.y >= 116)) GAME.run(1); HUD.ann.length = 0; shot('lado direito: aberto');
  `,
  // o supremo: a joelhada, a travessia entre as três pipas e o carimbo
  linaSupremo: (foe = 'tide', canto = '0') => `${RESET(foe)}
    let [A, B] = reset(200); const c = ${canto}; if (c) { B.x = c * (ARENA.half - 90); A.x = B.x - c * 150; A.face = c; B.face = -c; GAME.run(2); }
    A.meter = 100;
    // a câmera do supremo (Present.camera) só roda no laço real: aqui ela anda a cada quadro, como no jogo
    const step = (n, b = 0) => { for (let i = 0; i < n; i++) { GAME.run(1, b); Present.camera(GAME.G, 1 / 60); Camera.update(Display.view, GAME.G.M); } };
    step(1, IN.SUPER); step(10); shot('supremo: a joelhada');
    let k = 0; while (!GAME.G.M.cine && k++ < 120) step(1);
    const len = GAME.G.M.cine ? (CINE[GAME.G.M.cine.id] || {}).len || 300 : 300;
    for (const p of [0.06, 0.16, 0.26, 0.36, 0.46, 0.56, 0.66, 0.76, 0.86, 0.96]) { const f = Math.floor(p * len); while (GAME.G.M.cine && GAME.G.M.cine.f < f) step(1); shot('cinemática ' + f); }
    k = 0; while (k++ < 40) step(1); shot('depois');
  `,
  // motor 5.0: apanhando, defendendo, derrubada e levantando
  linaMotor5: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(140); free(); GAME.run(1, 0, IN.HEAVY); GAME.run(18); shot('apanhando (pesado)');
    GAME.run(8); shot('apanhando (depois)');
    [A, B] = reset(140); GAME.run(1, IN.BLOCK, IN.HEAVY); for (let i = 0; i < 16; i++) GAME.run(1, IN.BLOCK, 0); shot('defendendo');
    [A, B] = reset(140); GAME.run(1, 0, IN.HEAVY | IN.DOWN); let k = 0; while (A.st !== 'down' && k++ < 60) GAME.run(1); GAME.run(3); shot('derrubada');
    while (A.st !== 'getup' && k++ < 160) GAME.run(1); GAME.run(8); shot('levantando'); GAME.run(20); shot('de pé');
  `,
  // nocaute
  linaKo: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(140); A.hp = 20; A.x = 200; B.x = 340;
    GAME.run(1, 0, IN.HEAVY);
    for (let i = 0; i < 150; i++) { Camera.over = { x: A.x, y: -90, z: 1.5, w: 1 }; GAME.run(1); HUD.ann.length = 0; if (i % 12 === 0 && i >= 12) shot('nocaute ' + i); }
  `,
  // três combos fluidos (ou os escolhidos): quadros-chave de cada um
  linaCombos: (foe = 'tide', which = 'LCU,KCF,LCB') => `${RESET(foe)}
    ${FIRST}
    for (const fin of '${which}'.split(',')) {
      let [A, B] = reset(100); free();
      const [bit, d] = FIRST[fin], C = CHARS.lina.moves;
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
  linaKit: (foe = 'tide', ids = 'SN,SF,SD,SU,SB,HD,HB,H,HF,HU,K,KD,LF,LU,LD,LB,KF,KU,KB') => `${RESET(foe)}
    for (const id of '${ids}'.split(',')) {
      let [A, B] = reset(id === 'SN' || id === 'SF' || id === 'HF' ? 300 : 170); free();
      const mv = CHARS.lina.moves[id]; startMove(GAME.G.M, A, id, 0);
      const f = (mv.hits && mv.hits[0] ? mv.hits[0].f : mv.s) + (id === 'SN' ? 14 : 1);
      Camera.over = { x: (A.x + B.x) / 2, y: -110, z: 1.8, w: 1 }; GAME.run(f); shot(id + ' ' + mv.name);
    }
  `,
  // os aéreos
  linaAereos: (foe = 'tide', ids = 'JL,JK,JH,JLD,JHD,JKD,JS,JSD') => `${RESET(foe)}
    for (const id of '${ids}'.split(',')) {
      let [A, B] = reset(160); free();
      GAME.run(1, IN.UP); GAME.run(14);
      const mv = CHARS.lina.moves[id]; startMove(GAME.G.M, A, id, 0);
      Camera.over = { x: (A.x + B.x) / 2, y: -170, z: 1.6, w: 1 }; GAME.run((mv.hits && mv.hits[0] ? mv.hits[0].f : mv.s) + 1); shot(id + ' ' + mv.name);
    }
  `,
  // vitória (a carta escapa e ela agarra) e a intro
  linaCena: (foe = 'tide') => `${RESET(foe)}
    GAME.reset('lina', '${foe}', 'storm'); let A = GAME.G.M.fighters[0];
    for (let i = 0; i < 100; i++) { GAME.run(1); if (i % 14 === 0) shot('intro ' + i); }
    let [P, Q] = reset(160); Q.hp = 1; GAME.run(1, IN.HEAVY);
    for (let i = 0; i < 260; i++) { const M = GAME.G.M; if (M.phase === 'roundEnd' || M.phase === 'matchEnd') { Camera.over = { x: P.x, y: -110, z: 2.2, w: 1 }; } GAME.run(1); HUD.ann.length = 0; if (i % 26 === 0 && i >= 52) shot('vitória ' + i); }
  `,
  // a silhueta pequena (use --scale 0.3) num palco claro e num escuro
  linaPequena: (foe = 'tide') => `${RESET(foe)}
    for (const st of ['lux', 'necropole', 'lava', 'abismo', 'storm']) {
      try { let [A, B] = reset(300, '${foe}', st); free(); GAME.run(30); shot(st); GAME.run(1, IN.UP); GAME.run(26); GAME.run(1, IN.SPECIAL); GAME.run(8); shot(st + ' rasante'); } catch (e) {}
    }
  `,
};
