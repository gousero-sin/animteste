// Cenários de captura de Perseguida, a Feiticeira do Perfume (id perseguida, motor 5.0, docs/travessia/ficha-perseguida.md).
// Cenário de casa: telhados. Saídas em out/travessia/perseguida/.
// uso: node tools/shot.mjs psgPerto out/travessia/perseguida/perto.png --cols 3 --scale 1
//      node tools/shot.mjs psgMecanica:storm out/travessia/perseguida/mecanica.png --cols 3 --scale 0.5
const RESET = (foe = 'tide', stage = 'telhados') => `
  const reset = (dist, b = '${foe}', st = '${stage}') => { GAME.reset('perseguida', b, st); const [A, B] = GAME.G.M.fighters; A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1; GAME.run(14); HUD.ann.length = 0; return [A, B]; };
  const near = (A, z = 2.3, n = 1, bits = 0, dy = 105) => { for (let i = 0; i < n; i++) { Camera.over = { x: A.x + A.face * 40, y: A.y - dy, z, w: 1 }; GAME.run(1, typeof bits === 'function' ? bits(i) : bits); } };
  const free = () => { Camera.over = null; };
  const go = (A, id) => startMove(GAME.G.M, A, id, 0);
`;

export default {
  // de muito perto: o corpo, o vestido, o véu, as contas (guarda, andando, de costas, golpe de véu, chute pela fenda)
  psgPerto: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(460); near(A, 2.7, 40, 0, 105); shot('guarda');
    near(A, 2.7, 9, IN.RIGHT, 105); shot('andando');
    [A, B] = reset(460); near(A, 2.7, 1); go(A, 'HB'); near(A, 2.7, 7, 0, 105); shot('Fecho de Âmbar: meia-volta');
    [A, B] = reset(460); near(A, 2.5, 1); go(A, 'KF'); near(A, 2.5, 9, 0, 100); shot('chute pela fenda');
    [A, B] = reset(460); near(A, 1.9, 1); go(A, 'SF'); for (let i = 0; i < 14; i++) { Camera.over = { x: A.x + 110, y: A.y - 110, z: 1.9, w: 1 }; GAME.run(1); } shot('Fio de Seda: o véu reto');
    [A, B] = reset(460); A.x = 230; B.x = -230; A.face = -1; B.face = 1; near(A, 2.7, 30, 0, 105); shot('virada para a esquerda');
  `,
  // parado (120 quadros): a respiração, o peso trocando de pé, as contas e o véu assentando
  psgParado: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(520);
    for (let i = 0; i < 120; i++) { near(A, 2.2, 1); if (i % 20 === 0) shot('parado ' + i); }
  `,
  // a vitrine no cenário de casa
  psgVitrine: (foe = 'tide') => `${RESET(foe)}
    const C = CHARS.perseguida.moves;
    let [A, B] = reset(380); near(A, 2.3, 40); shot('guarda');
    near(A, 2.3, 10, IN.RIGHT); shot('andando');
    [A, B] = reset(200); near(A, 2.3, 1, IN.LIGHT); near(A, 2.3, 6); shot(C.L1.name);
    [A, B] = reset(200); near(A, 2.0, 1, IN.HEAVY); near(A, 2.0, 15); shot(C.H.name);
    [A, B] = reset(300); near(A, 2.0, 1, IN.SPECIAL); near(A, 2.0, 22); shot(C.SN.name);
    [A, B] = reset(200); near(A, 2.0, 1, IN.KICK); near(A, 2.0, 9); shot(C.K.name);
  `,
  // a mecânica: as três pétalas no ombro, o Convite pago (a seta e o aro no preparo), o puxão e a chegada a 110 u
  psgMecanica: (foe = 'storm') => `${RESET(foe)}
    let [A, B] = reset(240); free();
    A.psgN = 1; A.psgT = 240; A.psgTgt = 1; GAME.run(2); shot('1 pétala no ombro do rival');
    A.psgN = 2; GAME.run(2); shot('2 pétalas');
    A.psgN = 3; GAME.run(2); shot('3 pétalas: CONVITE PRONTO');
    [A, B] = reset(300); A.psgN = 3; A.psgT = 240; A.psgTgt = 1; free(); GAME.run(1, IN.SPECIAL | IN.DOWN); GAME.run(5); shot('preparo: a seta e o aro de 360');
    GAME.run(8); shot('preparo: a inspiração');
    let k = 0; while (B.st !== 'hitstun' && k++ < 20) GAME.run(1); GAME.run(2); shot('o pulso: o rival vem');
    GAME.run(10); shot('chegou perto dela');
    [A, B] = reset(300); A.psgN = 3; A.psgT = 240; A.psgTgt = 1; free(); GAME.run(1, IN.SPECIAL | IN.DOWN); GAME.run(2); GAME.run(8, 0, IN.UP); shot('o rival saltou: a seta apaga');
  `,
  // o HUD das Três Notas nos dois lados (0, 2 com aro baixo, 3)
  psgHud: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(300); free(); A.psgN = 2; A.psgT = 200; A.psgTgt = 1; GAME.run(2); HUD.ann.length = 0; shot('duas notas');
    A.psgT = 40; GAME.run(2); shot('o perfume se desfaz');
    A.psgN = 3; A.psgT = 240; GAME.run(2); shot('convite pronto');
    GAME.reset('${foe}', 'perseguida', 'telhados'); const [P, Q] = GAME.G.M.fighters; P.x = -150; Q.x = 150; GAME.run(14); Q.psgN = 2; Q.psgT = 160; Q.psgTgt = 0; GAME.run(2); HUD.ann.length = 0; shot('lado direito: duas notas');
  `,
  // motor 5.0: apanhando e defendendo
  psgMotor5: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(140); free(); GAME.run(1, 0, IN.HEAVY); GAME.run(18); shot('apanhando (pesado)');
    GAME.run(8); shot('apanhando (depois)');
    [A, B] = reset(140); GAME.run(1, IN.BLOCK, IN.HEAVY); for (let i = 0; i < 16; i++) GAME.run(1, IN.BLOCK, 0); shot('defendendo');
    [A, B] = reset(140); GAME.run(1, 0, IN.HEAVY | IN.DOWN); let k = 0; while (A.st !== 'down' && k++ < 60) GAME.run(1); GAME.run(3); shot('derrubada');
    while (A.st !== 'getup' && k++ < 140) GAME.run(1); GAME.run(8); shot('levantando');
  `,
  // o supremo
  psgSupremo: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(220); A.meter = 100;
    GAME.run(1, IN.SUPER); GAME.run(10); shot('supremo: o giro do véu');
    let k = 0; while (!GAME.G.M.cine && k++ < 120) GAME.run(1);
    for (const f of [10, 36, 66, 90, 116, 150, 186, 204, 216, 236]) { while (GAME.G.M.cine && GAME.G.M.cine.f < f) GAME.run(1); shot('cinemática ' + f); }
  `,
  // nocaute
  psgKo: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(140); A.hp = 20; A.x = 200; B.x = 340;
    GAME.run(1, 0, IN.HEAVY);
    for (let i = 0; i < 132; i++) { Camera.over = { x: A.x, y: -90, z: 1.5, w: 1 }; GAME.run(1); HUD.ann.length = 0; if (i % 22 === 0 && i >= 22) shot('nocaute ' + i); }
  `,
  // o pulo duplo: o primeiro pulo e a pirueta do segundo (o véu abre em roda, as contas giram), de perto
  psgPulo: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(520); free();
    const run = (bits, n, at, label) => { for (let i = 0; i < n; i++) { Camera.over = { x: A.x, y: A.y - 130, z: 1.4, w: 1 }; Camera.x = A.x; Camera.y = A.y - 130; GAME.run(1, bits); if (at.includes(i)) shot(label + ' ' + i); } };
    run(IN.UP | IN.RIGHT, 3, [], ''); run(IN.RIGHT, 9, [4, 8], 'primeiro pulo');
    run(IN.UP | IN.RIGHT, 3, [1], 'segundo pulo'); run(IN.RIGHT, 26, [1, 4, 7, 10, 15, 22], 'segundo pulo +3');
  `,
  // os finais de perto, quadro a quadro do golpe (psgFinais:tide:LCF,LCB): poses próprias de cada coreografia
  psgFinais: (foe = 'tide', which = 'LCF,LCU,LCB,KC,KCD,KCB', at = '3,15,22,30,40') => `${RESET(foe)}
    for (const fin of '${which}'.split(',')) {
      let [A, B] = reset(100); free(); go(A, fin);
      for (const f of [${at}]) {
        let k = 0; while (A.mv === fin && A.mf < f && k++ < 200) { Camera.over = { x: (A.x + B.x) / 2, y: -120, z: 1.7, w: 1 }; GAME.run(1); }
        shot(CHARS.perseguida.moves[fin].name + ' ' + f);
      }
    }
  `,
  // três combos fluidos (ou os dez: psgCombos:tide:LC,LCF,...)
  psgCombos: (foe = 'tide', which = 'LCF,KCU,KCB') => `${RESET(foe)}
    const FIRST = { LC: [IN.LIGHT, 0], LCF: [IN.LIGHT, 'F'], LCD: [IN.LIGHT, IN.DOWN], LCU: [IN.LIGHT, IN.UP], LCB: [IN.LIGHT, 'B'], KC: [IN.KICK, 0], KCF: [IN.KICK, 'F'], KCD: [IN.KICK, IN.DOWN], KCU: [IN.KICK, IN.UP], KCB: [IN.KICK, 'B'] };
    for (const fin of '${which}'.split(',')) {
      let [A, B] = reset(100); free();
      const [bit, d] = FIRST[fin], C = CHARS.perseguida.moves;
      let t0 = -1;
      for (let i = 0; i < 220; i++) {
        const fwd = B.x >= A.x ? IN.RIGHT : IN.LEFT, back = fwd === IN.RIGHT ? IN.LEFT : IN.RIGHT;
        const dir = d === 'F' ? fwd : d === 'B' ? back : d;
        GAME.run(1, A.mv === fin ? 0 : dir | (i % 3 === 0 ? bit : 0));
        if (A.mv === fin && t0 < 0) t0 = i;
        if (t0 >= 0) { const k = i - t0; if ([4, 14, 26, 36].includes(k)) shot(C[fin].name + ' ' + k); if (k > 38) break; }
      }
    }
  `,
  // a 30%: num palco claro e num escuro (a silhueta e o contorno)
  psgMini: (foe = 'tide') => `${RESET(foe)}
    for (const st of ['neve', 'lava', 'telhados', 'necropole']) {
      let [A, B] = reset(260, '${foe}', st); free(); GAME.run(30); shot('30% ' + st);
      GAME.run(1, IN.KICK); GAME.run(8); shot('30% chute ' + st);
    }
  `,
  // o espelho: duas feiticeiras com cargas diferentes (cada flor com o contorno da dona)
  psgEspelho: () => `${RESET('perseguida')}
    let [A, B] = reset(260); free(); A.psgN = 2; A.psgT = 200; A.psgTgt = 1; B.psgN = 1; B.psgT = 120; B.psgTgt = 0; GAME.run(2); HUD.ann.length = 0; shot('espelho: 2 e 1 pétalas');
    A.psgN = 3; GAME.run(1, IN.SPECIAL | IN.DOWN); GAME.run(6); shot('espelho: o Convite da esquerda');
  `,
};
