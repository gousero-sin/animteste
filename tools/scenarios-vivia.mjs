// Capturas de Vívia, a Gênese (motor 5.0, docs/multigods/ficha-vivia.md). Cenário de casa: santuário.
// uso: node tools/shot.mjs viviaPerto out/multigods/vivia/perto.png --cols 3 --scale 1
//      node tools/shot.mjs viviaVitrine:tide out/multigods/vivia/vitrine.png --cols 3 --scale 0.5
// Enquanto o CHAR_DEFS.vivia não existe (fase de arte), o cenário cadastra na página (só no navegador).
const RESET = (foe = 'tide', stage = 'santuario') => `
  if (!CHARS.vivia && typeof VIV_DEF !== 'undefined') { CHAR_DEFS.vivia = VIV_DEF; buildRoster(); }
  const reset = (dist, b = '${foe}') => { GAME.reset('vivia', b, '${stage}'); const [A, B] = GAME.G.M.fighters; A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1; GAME.run(14); HUD.ann.length = 0; return [A, B]; };
  const near = (A, z = 2.3, n = 1, bits = 0, dy = 105) => { for (let i = 0; i < n; i++) { Camera.over = { x: A.x + A.face * 40, y: A.y - dy, z, w: 1 }; GAME.run(1, typeof bits === 'function' ? bits(i) : bits); } };
  const free = () => { Camera.over = null; };
  const go = (A, id) => { if (CHARS.vivia.moves[id]) startMove(GAME.G.M, A, id, 0); };
  const nm = id => (CHARS.vivia.moves[id] ? CHARS.vivia.moves[id].name : id);
`;

export default {
  // de muito perto: o corpo, a roupa e o rosto (guarda, andando, virada, de costas no pulo)
  viviaPerto: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(420); near(A, 2.6, 40, 0, 110); shot('guarda');
    near(A, 2.6, 8, IN.RIGHT, 110); shot('andando');
    [A, B] = reset(420); near(A, 4.2, 30, 0, 150); shot('rosto');
    [A, B] = reset(420); A.face = -1; near(A, 2.6, 30, 0, 110); shot('virada');
    [A, B] = reset(420); near(A, 2.2, 1, IN.UP); near(A, 2.2, 14, 0, 160); shot('pulo');
    [A, B] = reset(420); near(A, 2.6, 30, 0, 110); go(A, 'L1'); near(A, 2.6, 6, 0, 110); shot(nm('L1'));
  `,
  // depuração: o estado do pano e das sementes de mundo no rótulo
  viviaDebug: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(420); near(A, 2.6, 40, 0, 110);
    const ex = GAME.G.views[0].extra, d = ex.dress.map(f => f.ready + ':' + (f.pts ? f.pts.length : '-'));
    shot('dress ' + d.join(' ') + ' S ' + JSON.stringify(Object.keys(ex)).slice(0, 160));
  `,
  // parado (120 quadros)
  viviaParado: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(460);
    for (let i = 0; i < 120; i++) { near(A, 2.2, 1); if (i % 10 === 0) shot('parado ' + i); }
  `,
  // a mecânica: semear, a semente corre, os estágios, os espinhos, o chicote, o laço e a copa
  viviaJardim: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(360); free(); const M = GAME.G.M;
    GAME.run(1, IN.SPECIAL | IN.DOWN); GAME.run(16); shot('Semear: a semente corre');
    GAME.run(30); shot('plantada');
    [A, B] = reset(300); free(); vivInit(M, A);
    const age = (x, st) => { const p = vivPlant(GAME.G.M, A, x); p.age = VIV_AGE[st] + 20; return p; };
    age(-420, 1); age(-260, 2); age(-90, 3); B.x = 300; GAME.run(30); shot('broto, muda e árvore');
    [A, B] = reset(300); free(); vivInit(GAME.G.M, A); { const p = vivPlant(GAME.G.M, A, 120); p.age = VIV_AGE[1] + 10; } B.x = 220; GAME.run(4); B.x = 150; GAME.run(1, 0, IN.RIGHT); GAME.run(3); shot('espinhos');
    [A, B] = reset(300); free(); vivInit(GAME.G.M, A); { const p = vivPlant(GAME.G.M, A, 60); p.age = VIV_AGE[2] + 10; } B.x = 170; let k = 0;
    while (!A.vivVm.some(m => m === 1) && k++ < 200) GAME.run(1); GAME.run(5); shot('chicote da muda'); GAME.run(5); shot('chicote (acerto)');
    [A, B] = reset(300); free(); vivInit(GAME.G.M, A); { const p = vivPlant(GAME.G.M, A, -40); p.age = VIV_AGE[3] + 10; } B.x = 150; GAME.run(60);
    const back = A.x < B.x ? IN.LEFT : IN.RIGHT; GAME.run(1, IN.HEAVY | back); GAME.run(14); shot('Laço: a vinha sai');
    k = 0; while (A.vivBs < 0 && k++ < 40) GAME.run(1); GAME.run(6); shot('enlaçado');
    GAME.run(1, IN.LIGHT); GAME.run(10); shot('bate no enlaçado');
  `,
  // o HUD do jardim (três vasos e o rótulo)
  viviaHud: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(360); free(); vivInit(GAME.G.M, A);
    const a = vivPlant(GAME.G.M, A, -360), b = vivPlant(GAME.G.M, A, -200), c = vivPlant(GAME.G.M, A, 300); a.age = VIV_AGE[3] + 5; b.age = VIV_AGE[2] - 40; c.age = 30;
    GAME.run(40); shot('HUD: árvore, muda e semente');
  `,
  // o supremo
  viviaSupremo: (foe = 'tide', trees = 0) => `${RESET(foe)}
    let [A, B] = reset(220); free(); A.meter = 100; vivInit(GAME.G.M, A);
    for (let i = 0; i < ${trees}; i++) { const p = vivPlant(GAME.G.M, A, -420 + i * 90); p.age = VIV_AGE[3] + 5; }
    GAME.run(1, IN.SUPER); GAME.run(14); shot('supremo: a palma');
    let k = 0; while (!GAME.G.M.cine && k++ < 120) GAME.run(1);
    for (const f of [12, 30, 50, 80, 118, 160, 192, 214, 226, 246]) { while (GAME.G.M.cine && GAME.G.M.cine.f < f) GAME.run(1); shot('cinemática ' + f); }
    GAME.run(30); shot('depois: ' + B.hp + ' de vida');
  `,
  // a silhueta num palco claro e num escuro (rodar com --scale 0.3): guarda com o jardim, golpe e pulo
  viviaPalco: (foe = 'tide', stage = 'lava') => `${RESET(foe, stage)}
    let [A, B] = reset(360); free(); vivInit(GAME.G.M, A);
    const p = vivPlant(GAME.G.M, A, -330); p.age = VIV_AGE[3] + 5; const q = vivPlant(GAME.G.M, A, 60); q.age = VIV_AGE[2] + 5;
    GAME.run(40); shot('${stage}: guarda e jardim');
    go(A, 'H'); GAME.run(10); shot('${stage}: ' + nm('H'));
    GAME.run(30); GAME.run(1, IN.UP); GAME.run(12); shot('${stage}: pulo');
  `,
  // motor 5.0: apanhando e defendendo
  viviaMotor5: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(140); free(); GAME.run(1, 0, IN.HEAVY); GAME.run(18); shot('apanhando (pesado)');
    GAME.run(8); shot('apanhando (depois)');
    [A, B] = reset(140); GAME.run(1, IN.BLOCK, IN.HEAVY); for (let i = 0; i < 16; i++) GAME.run(1, IN.BLOCK, 0); shot('defendendo');
    [A, B] = reset(140); GAME.run(1, 0, IN.HEAVY | IN.DOWN); let k = 0; while (A.st !== 'down' && k++ < 60) GAME.run(1); GAME.run(3); shot('derrubada');
    while (A.st !== 'getup' && k++ < 160) GAME.run(1); GAME.run(8); shot('levantando');
  `,
  // os combos de direção (quadros a partir do início do final)
  // o rosto ao longo de um golpe, de perto (a cabeça no centro): quadros q0..q1 de 2 em 2
  // (sem: nomes de funções de desenho a calar, separados por vírgula, para achar quem cobre o rosto)
  viviaRostoGolpe: (id = 'H', q0 = 8, q1 = 24, step = 2, sem = '') => `${RESET('tide')}
    for (const fn of '${sem}'.split(',').filter(Boolean)) window[fn] = () => {};
    const [A] = reset(190); go(A, '${id}');
    for (let f = 1; f <= ${q1}; f++) { const S = GAME.G.views[0].S; if (S) Camera.over = { x: S.head[0], y: S.head[1] + 10, z: 4.2, w: 1 }; GAME.run(1); if (f >= ${q0} && (f - ${q0}) % ${step} === 0) shot('${id} q' + f + ' ' + A.st); }
  `,
  viviaCombos: (foe = 'tide', which = 'LCF,LCU,KC') => `${RESET(foe)}
    const FIRST = { LC: [IN.LIGHT, 0], LCF: [IN.LIGHT, 'F'], LCD: [IN.LIGHT, IN.DOWN], LCU: [IN.LIGHT, IN.UP], LCB: [IN.LIGHT, 'B'], KC: [IN.KICK, 0], KCF: [IN.KICK, 'F'], KCD: [IN.KICK, IN.DOWN], KCU: [IN.KICK, IN.UP], KCB: [IN.KICK, 'B'] };
    for (const fin of '${which}'.split(',')) {
      let [A, B] = reset(100); free();
      const [bit, d] = FIRST[fin], C = CHARS.vivia.moves;
      let t0 = -1;
      for (let i = 0; i < 240; i++) {
        const fwd = B.x >= A.x ? IN.RIGHT : IN.LEFT, back = fwd === IN.RIGHT ? IN.LEFT : IN.RIGHT;
        const dir = d === 'F' ? fwd : d === 'B' ? back : d;
        GAME.run(1, A.mv === fin ? 0 : dir | (i % 3 === 0 ? bit : 0));
        if (A.mv === fin && t0 < 0) t0 = i;
        if (t0 >= 0) { const k = i - t0; if ([6, 16, 26, 36, 46].includes(k)) shot(C[fin].name + ' ' + k); if (k > 48) break; }
      }
    }
  `,
};
