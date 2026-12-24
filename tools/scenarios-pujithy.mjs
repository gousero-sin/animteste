// Capturas de Pujithy, o Eremita (motor 5.0, docs/travessia/ficha-pujithy.md). Cenário de casa: bambuzal.
// uso: node tools/shot.mjs pjtPerto out/travessia/pujithy/perto.png --cols 3 --scale 1
//      node tools/shot.mjs pjtLuz:tide out/travessia/pujithy/luz.png --cols 3 --scale 0.6
const RESET = (foe = 'tide', stage = 'bambuzal') => `
  const reset = (dist, b = '${foe}', st = '${stage}') => { GAME.reset('pujithy', b, st); const [A, B] = GAME.G.M.fighters; A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1; GAME.run(14); HUD.ann.length = 0; return [A, B]; };
  const near = (A, z = 2.3, n = 1, bits = 0, dy = 115) => { for (let i = 0; i < n; i++) { Camera.over = { x: A.x + A.face * 40, y: A.y - dy, z, w: 1 }; GAME.run(1, typeof bits === 'function' ? bits(i) : bits); } };
  const free = () => { Camera.over = null; };
  const place = A => { GAME.run(1, IN.SPECIAL | IN.DOWN); GAME.run(30); };
`;

export default {
  // de muito perto: o capuz, a barba, o manto, o cajado com a corrente e a lanterna (guarda, andando, virado, de costas)
  pjtPerto: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(460); near(A, 2.3, 40, 0, 100); shot('guarda');
    near(A, 2.3, 10, IN.RIGHT, 100); shot('andando');
    near(A, 2.3, 12, IN.LEFT, 100); shot('recuando');
    [A, B] = reset(460); A.x = 100; B.x = -300; near(A, 2.3, 30, 0, 100); shot('virado');
    [A, B] = reset(460); place(A); near(A, 2.0, 20, 0, 90); shot('a lanterna no chão');
    [A, B] = reset(460); near(A, 2.4, 1, IN.SPECIAL | IN.LEFT); near(A, 2.4, 7, 0, 110); shot('Vigília');
  `,
  // a cabeça bem de perto: capuz, nariz, sobrancelha e a barba em mechas (de frente para a direita e para a esquerda)
  pjtCabeca: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(460); near(A, 5, 40, 0, 170); shot('cabeça');
    near(A, 5, 8, IN.RIGHT, 170); shot('andando');
    GAME.reset('${foe}', 'pujithy', 'bambuzal'); const [P, Q] = GAME.G.M.fighters; P.x = -230; Q.x = 230; GAME.run(30);
    for (let i = 0; i < 10; i++) { Camera.over = { x: Q.x - 40, y: -170, z: 5, w: 1 }; GAME.run(1); } shot('virado para a esquerda');
  `,
  // a vitrine no cenário de casa: guarda, andar e os golpes de base com o cajado
  pjtVitrine: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(380); near(A, 2.2, 40); shot('guarda');
    near(A, 2.2, 10, IN.RIGHT); shot('andando');
    [A, B] = reset(200); near(A, 2.0, 1, IN.LIGHT); near(A, 2.0, 5); shot(CHARS.pujithy.moves.L1.name);
    [A, B] = reset(240); near(A, 1.8, 1, IN.HEAVY); near(A, 1.8, 15); shot(CHARS.pujithy.moves.H.name);
    [A, B] = reset(280); near(A, 1.7, 1, IN.HEAVY | IN.RIGHT); near(A, 1.7, 14); shot(CHARS.pujithy.moves.HF.name);
    [A, B] = reset(200); near(A, 2.0, 1, IN.KICK); near(A, 2.0, 8); shot(CHARS.pujithy.moves.K.name);
    [A, B] = reset(200); near(A, 1.9, 1, IN.HEAVY | IN.UP); near(A, 1.9, 13); shot(CHARS.pujithy.moves.HU.name);
    [A, B] = reset(300); near(A, 1.7, 1, IN.SPECIAL); near(A, 1.7, 12); shot(CHARS.pujithy.moves.SN.name);
    [A, B] = reset(300); near(A, 1.7, 1, IN.HEAVY | IN.DOWN); near(A, 1.7, 16); shot(CHARS.pujithy.moves.HD.name);
  `,
  // a mecânica: pousar, a faixa com as duas extremidades, os dois dentro (a estrela abre), a Vigília longa, a resposta
  pjtLuz: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(520); free(); GAME.run(1, IN.SPECIAL | IN.DOWN); GAME.run(8); shot('tira a lanterna do gancho');
    GAME.run(6); shot('pousa (quadro 14)'); GAME.run(20); shot('a luz no chão: as duas extremidades');
    B.x = A.x + 150; GAME.run(10); shot('os dois na luz: a estrela abre');
    GAME.run(1, IN.SPECIAL | IN.LEFT); GAME.run(4); shot('Vigília longa');
    [A, B] = reset(120); place(A); B.x = A.x + 120; GAME.run(1, IN.SPECIAL | IN.LEFT, 0); GAME.run(5, 0, 0); GAME.run(1, 0, IN.LIGHT); GAME.run(6); shot('a resposta (varrida)'); GAME.run(10); shot('derrubou');
    [A, B] = reset(300); place(A); A.pjtAge = 205; GAME.run(10); shot('últimos 30 quadros'); GAME.run(30); shot('a luz voltou para a mão');
    [A, B] = reset(300); place(A); GAME.run(1, IN.LEFT); for (let i = 0; i < 40; i++) GAME.run(1, IN.LEFT); shot('fora da luz: anda a 88%');
  `,
  // o HUD da Vigília nos dois lados (mão e chão, com o arco)
  pjtHud: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(300); GAME.run(20); HUD.ann.length = 0; shot('MÃO');
    place(A); A.pjtAge = 120; GAME.run(2); HUD.ann.length = 0; shot('CHÃO com o arco');
    A.pjtAge = 215; GAME.run(2); HUD.ann.length = 0; shot('CHÃO, últimos 30');
    GAME.reset('${foe}', 'pujithy', 'bambuzal'); const [P, Q] = GAME.G.M.fighters; P.x = -150; Q.x = 150; GAME.run(14); GAME.run(1, 0, IN.SPECIAL | IN.DOWN); GAME.run(30); HUD.ann.length = 0; shot('lado direito: CHÃO');
  `,
  // o pulo duplo: subida, o segundo impulso (cajado atravessado, a lanterna fica para trás), queda e um aéreo
  pjtPulo: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(460); free(); GAME.run(1, IN.UP); GAME.run(10); shot('primeiro pulo');
    GAME.run(1, IN.UP | IN.RIGHT); GAME.run(2); shot('segundo pulo: encolhe'); GAME.run(4); shot('segundo pulo: a corrente fica para trás');
    GAME.run(6); shot('ápice'); GAME.run(1, IN.SPECIAL); GAME.run(8); shot('Lua no Bambu do segundo pulo');
    [A, B] = reset(460); free(); GAME.run(1, IN.UP | IN.LEFT); GAME.run(10); GAME.run(1, IN.UP | IN.LEFT); GAME.run(5); shot('segundo pulo para trás');
  `,
  // parado (120 quadros)
  pjtParado: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(460);
    for (let i = 0; i < 120; i++) { near(A, 2.2, 1); if (i % 10 === 0) shot('parado ' + i); }
  `,
  // motor 5.0: apanhando, defendendo, derrubado e levantando
  pjtMotor5: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(140); free(); GAME.run(1, 0, IN.HEAVY); GAME.run(18); shot('apanhando (pesado)');
    GAME.run(8); shot('apanhando (depois)');
    [A, B] = reset(140); GAME.run(1, IN.BLOCK, IN.HEAVY); for (let i = 0; i < 16; i++) GAME.run(1, IN.BLOCK, 0); shot('defendendo');
    [A, B] = reset(140); GAME.run(1, 0, IN.HEAVY | IN.DOWN); let k = 0; while (A.st !== 'down' && k++ < 60) GAME.run(1); GAME.run(3); shot('derrubado');
    GAME.run(14); shot('caído'); while (A.st !== 'getup' && k++ < 120) GAME.run(1); GAME.run(8); shot('levantando'); GAME.run(20); shot('de pé');
  `,
  // o supremo (com a lanterna no chão: a cena mostra a projeção)
  pjtSupremo: (foe = 'tide', fixed = '1') => `${RESET(foe)}
    let [A, B] = reset(220); if ('${fixed}' === '1') { place(A); B.x = A.x + 200; } A.meter = 100;
    GAME.run(1, IN.SUPER); GAME.run(14); shot('ergue o cajado');
    let k = 0; while (!GAME.G.M.cine && k++ < 120) GAME.run(1);
    for (const f of [8, 22, 34, 60, 100, 142, 158, 172, 180, 204, 226]) { while (GAME.G.M.cine && GAME.G.M.cine.f < f) GAME.run(1); shot('cinemática ' + f); }
    GAME.run(20); shot('depois: a luz no lugar');
  `,
  // nocaute
  pjtKo: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(140); A.hp = 20; A.x = 200; B.x = 340;
    GAME.run(1, 0, IN.HEAVY);
    for (let i = 0; i < 150; i++) {
      Camera.over = { x: A.x, y: -90, z: 1.5, w: 1 }; GAME.run(1); HUD.ann.length = 0;
      if (i % 12 === 0 && i >= 12) shot('nocaute ' + i);
    }
  `,
  // a silhueta a 30% num palco claro e num escuro
  pjtMini: (foe = 'tide') => `${RESET(foe)}
    for (const st of ['bambuzal', 'temple', 'necropole', 'lava']) { let [A, B] = reset(300, '${foe}', st); free(); GAME.run(30); shot(st); GAME.run(1, IN.HEAVY | IN.RIGHT); GAME.run(13); shot(st + ' golpe'); }
  `,
  // três combos fluidos
  pjtCombos: (foe = 'tide', which = 'LC,LCB,KCF') => `${RESET(foe)}
    const FIRST = { LC: [IN.LIGHT, 0], LCF: [IN.LIGHT, 'F'], LCD: [IN.LIGHT, IN.DOWN], LCU: [IN.LIGHT, IN.UP], LCB: [IN.LIGHT, 'B'], KC: [IN.KICK, 0], KCF: [IN.KICK, 'F'], KCD: [IN.KICK, IN.DOWN], KCU: [IN.KICK, IN.UP], KCB: [IN.KICK, 'B'] };
    for (const fin of '${which}'.split(',')) {
      let [A, B] = reset(110); free();
      const [bit, d] = FIRST[fin], C = CHARS.pujithy.moves;
      let t0 = -1;
      for (let i = 0; i < 220; i++) {
        const fwd = B.x >= A.x ? IN.RIGHT : IN.LEFT, back = fwd === IN.RIGHT ? IN.LEFT : IN.RIGHT;
        const dir = d === 'F' ? fwd : d === 'B' ? back : d;
        GAME.run(1, A.mv === fin ? 0 : dir | (i % 3 === 0 ? bit : 0));
        if (A.mv === fin && t0 < 0) t0 = i;
        if (t0 >= 0) { const k = i - t0; if ([4, 12, 20, 28, 38].includes(k)) shot(C[fin].name + ' ' + k); if (k > 40) break; }
      }
    }
  `,
};
