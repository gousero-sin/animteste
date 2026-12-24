// Capturas da Ikra, a Deusa dos Reflexos (motor 5.0, docs/multigods/ficha-ikra.md). Cenário de casa: lunar.
// uso: node tools/shot.mjs ikraPerto out/multigods/ikra/perto.png --cols 3 --scale 1 --motor 5
//      node tools/shot.mjs ikraEspelho:tide out/multigods/ikra/espelho.png --cols 4 --scale 0.5 --motor 5
const RESET = (foe = 'tide', stage = 'lunar') => `
  const reset = (dist, b = '${foe}', st = '${stage}') => { GAME.reset('ikra', b, st); const [A, B] = GAME.G.M.fighters; A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1; GAME.run(14); HUD.ann.length = 0; return [A, B]; };
  const near = (A, z = 2.3, n = 1, bits = 0, dy = 110) => { for (let i = 0; i < n; i++) { Camera.over = { x: A.x + A.face * 40, y: A.y - dy, z, w: 1 }; GAME.run(1, typeof bits === 'function' ? bits(i) : bits); } };
  const free = () => { Camera.over = null; };
  const fwd = (A, B) => (B.x >= A.x ? IN.RIGHT : IN.LEFT);
`;

export default {
  // de muito perto: o corpo, a máscara, o crescente, o manto e a saia (guarda, andando, de costas, golpe, espelho oval)
  ikraPerto: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(440); near(A, 2.6, 40, 0, 115); shot('guarda');
    near(A, 2.6, 10, IN.RIGHT, 115); shot('andando');
    near(A, 2.6, 6, IN.LEFT, 115); shot('recuando');
    [A, B] = reset(440); A.face = -1; near(A, 2.6, 30, 0, 115); shot('virada');
    [A, B] = reset(200); near(A, 2.2, 1, IN.HEAVY); near(A, 2.2, 12, 0, 110); shot(CHARS.ikra.moves.H.name);
    [A, B] = reset(260); near(A, 2.2, 1, IN.SPECIAL | IN.LEFT); near(A, 2.2, 10, 0, 110); shot(CHARS.ikra.moves.SB.name + ' (sem eixo)');
  `,
  // o rosto bem de perto, no zoom da revisão: Ikra (templo, lunar, slot 1, no golpe), Iara e Rōnin no mesmo zoom, e a Flux
  // do supremo (a vista real dela) no mesmo zoom relativo
  ikraRosto: () => `
    const put = (a, b, st, dist = 300) => { GAME.reset(a, b, st); const [A, B] = GAME.G.M.fighters; A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1; GAME.run(14); HUD.ann.length = 0; return [A, B]; };
    const cam = (x, y, z) => { Camera.over = { x, y, z, w: 1 }; };
    for (const id of ['ikra', 'tide', 'ronin']) { const [A] = put(id, 'koi', 'temple', 500); for (let i = 0; i < 40; i++) { cam(A.x + 14, -178, 5); GAME.run(1); } shot(id + ' rosto (templo)'); }
    { const [A] = put('ikra', 'koi', 'lunar', 500); for (let i = 0; i < 40; i++) { cam(A.x + 14, -178, 5); GAME.run(1); } shot('ikra rosto (lunar, casa)'); }
    { const [A] = put('ikra', 'koi', 'temple', 500); for (let i = 0; i < 40; i++) { cam(A.x + 6, -196, 3.4); GAME.run(1); } shot('ikra cabeça inteira (templo)'); }
    { GAME.reset('koi', 'ikra', 'temple'); const [P, Q] = GAME.G.M.fighters; P.x = -250; Q.x = 250; P.face = 1; Q.face = -1; for (let i = 0; i < 50; i++) { cam(Q.x - 14, -178, 5); GAME.run(1); } shot('ikra slot 1 rosto'); }
    { const [A, B] = put('ikra', 'tide', 'temple', 190); startMove(GAME.G.M, A, 'H', 0); for (let i = 0; i < 15; i++) { cam(A.x + 30, -170, 4); GAME.run(1); } shot('ikra rosto no golpe H'); }
    if (ikrXSisterOk()) {
      const cv = document.getElementById('game'), c = cv.getContext('2d'), R0 = GAME.render, P = ikrXSisterMake(0, 1, 1);
      const env = { time: 0, frame: 0, cam: null, alpha: 1, M: GAME.G.M, V: null };
      while (P.f <= 40) ikrXSisterStep(P);
      GAME.render = () => { c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#0a1228'; c.fillRect(0, 0, cv.width, cv.height); const k = cv.height / 720; c.setTransform(5 * k, 0, 0, 5 * k, cv.width / 2 - 14 * 5 * k, cv.height / 2 + 178 * 5 * k); ikrXSisterDraw(c, P, env, 1); };
      shot('flux (supremo) rosto'); GAME.render = R0;
    }
  `,
  // a lua da cabeça ao lado do sol da Flux: as duas de perto (templo claro, lava escura), a cabeça de frente, de perfil
  // (KC no meio do giro), de costas (KB2) e no palco de casa
  ikraLua: () => `
    const put = (a, b, st, dist = 300) => { GAME.reset(a, b, st); const [A, B] = GAME.G.M.fighters; A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1; GAME.run(14); HUD.ann.length = 0; return [A, B]; };
    const cam = (x, y, z) => { Camera.over = { x, y, z, w: 1 }; };
    for (const st of ['temple', 'lava']) { put('ikra', CHARS.flux ? 'flux' : 'tide', st, 250); for (let i = 0; i < 40; i++) { cam(0, -165, 2.1); GAME.run(1); } shot('ikra e flux (' + st + ')'); }
    for (const st of ['temple', 'lunar']) { const [A] = put('ikra', 'koi', st, 500); for (let i = 0; i < 40; i++) { cam(A.x + 6, -196, 3.2); GAME.run(1); } shot('cabeça de frente (' + st + ')'); }
    for (const [id, k, t] of [['KC', 6, 'de perfil (KC)'], ['KB2', 5, 'de costas (KB2)']]) {
      const [A] = put('ikra', 'tide', 'temple', 260); startMove(GAME.G.M, A, id, 0);
      for (let i = 0; i < k; i++) { cam(A.x + 6, -180, 3.2); GAME.run(1); }
      shot(t);
    }
  `,
  // o corpo inteiro de perto (membros, mãos, roupa), lado a lado com Iara, Rōnin e Marionetista, e a Ikra andando e golpeando
  ikraCorpo: () => `
    const put = (a, b, st, dist = 300) => { GAME.reset(a, b, st); const [A, B] = GAME.G.M.fighters; A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1; GAME.run(14); HUD.ann.length = 0; return [A, B]; };
    const cam = (x, y, z) => { Camera.over = { x, y, z, w: 1 }; };
    for (const id of ['ikra', 'tide', 'ronin', 'puppeteer']) { const [A] = put(id, 'koi', 'temple', 520); for (let i = 0; i < 40; i++) { cam(A.x + 10, -88, 2.4); GAME.run(1); } shot(id + ' corpo'); }
    { const [A] = put('ikra', 'koi', 'temple', 520); for (let i = 0; i < 18; i++) { cam(A.x + 10, -88, 2.4); GAME.run(1, IN.RIGHT); } shot('ikra andando'); }
    { const [A, B] = put('ikra', 'tide', 'temple', 190); startMove(GAME.G.M, A, 'K', 0); for (let i = 0; i < 10; i++) { cam(A.x + 40, -88, 2.4); GAME.run(1); } shot('ikra chute K ativo'); }
    { const [A, B] = put('ikra', 'tide', 'temple', 190); startMove(GAME.G.M, A, 'HF', 0); for (let i = 0; i < 14; i++) { cam(A.x + 40, -88, 2.4); GAME.run(1); } shot('ikra HF ativo'); }
  `,
  // as mãos: aberta no preparo, punho no Martelo (HD), lâmina na Foice (SF), abertas no JSD, e o fecho do supremo
  ikraMaos: () => `
    const put = (a, b, st, dist = 300) => { GAME.reset(a, b, st); const [A, B] = GAME.G.M.fighters; A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1; GAME.run(14); HUD.ann.length = 0; return [A, B]; };
    const cam = (x, y, z) => { Camera.over = { x, y, z, w: 1 }; };
    const C = CHARS.ikra.moves;
    for (const [id, air] of [['HD', 0], ['SF', 0], ['JSD', 1]]) {
      const mv = C[id];
      for (const k of [Math.max(1, mv.s - 3), mv.s + 1]) {
        const [A, B] = put('ikra', 'tide', 'temple', 200);
        if (air) { A.y = -150; A.vy = 0; A.st = 'jump'; A.anim = 'jump'; }
        startMove(GAME.G.M, A, id, 0);
        for (let i = 0; i < k; i++) { cam(A.x + 36, A.y - 110, 3.2); GAME.run(1); }
        shot(mv.name + ' (' + id + ') ' + (k < mv.s ? 'preparo' : 'golpe'));
      }
    }
    { let [A, B] = put('ikra', 'tide', 'temple', 220); A.meter = 100; GAME.run(1, IN.SUPER); let k = 0; while (!GAME.G.M.cine && k++ < 120) GAME.run(1);
      for (const f of [60, IKR_X_FINAL - 10, IKR_X_FINAL + 4]) { while (GAME.G.M.cine && GAME.G.M.cine.f < f) GAME.run(1); cam(A.x + 30, A.y - 110, 2.6); GAME.render(1); shot('supremo ' + f); }
      Camera.over = null; }
  `,
  // de perfil (no meio do giro) e de costas: o crânio, a nuca, as lâminas, o manto e a saia
  ikraCostas: () => `
    const put = (a, b, st, dist = 300) => { GAME.reset(a, b, st); const [A, B] = GAME.G.M.fighters; A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1; GAME.run(14); HUD.ann.length = 0; return [A, B]; };
    const cam = (x, y, z) => { Camera.over = { x, y, z, w: 1 }; };
    for (const [id, k, z, y, t] of [['KC', 6, 2.4, -100, 'perfil (KC, meio giro)'], ['KB2', 5, 2.4, -100, 'de costas (KB2)'], ['KB2', 5, 4.2, -170, 'de costas, a cabeça'], ['KC', 13, 2.4, -100, 'perfil (KC, volta)']]) {
      const [A, B] = put('ikra', 'tide', 'temple', 260); startMove(GAME.G.M, A, id, 0);
      for (let i = 0; i < k; i++) { cam(A.x + 10, y, z); GAME.run(1); }
      shot(t);
    }
  `,
  // parado (120 quadros)
  ikraParado: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(460);
    for (let i = 0; i < 120; i++) { near(A, 2.2, 1); if (i % 10 === 0) shot('parado ' + i); }
  `,
  // o HUD: Eixo aceso, trincado, cacos no chão, nos dois lados
  ikraHud: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(360); GAME.run(1, IN.SPECIAL | IN.DOWN); GAME.run(40); HUD.ann.length = 0; shot('Eixo no palco');
    A.ikrAxHits = 1; GAME.run(2); HUD.ann.length = 0; shot('Eixo trincado');
    [A, B] = reset(200); GAME.run(1, IN.SPECIAL | IN.DOWN); GAME.run(30); GAME.run(1, IN.HEAVY | IN.DOWN); GAME.run(70); HUD.ann.length = 0; shot('cacos no chão');
    GAME.reset('${foe}', 'ikra', 'lunar'); const [P, Q] = GAME.G.M.fighters; P.x = -150; Q.x = 150; GAME.run(14); GAME.run(1, 0, IN.SPECIAL | IN.DOWN); GAME.run(40); HUD.ann.length = 0; shot('lado direito');
  `,
  // a mecânica: traçar o Eixo, o Reflexo repetindo, a Pinça, a Travessia, Estilhaçar e o chamado dos Cacos
  ikraEspelho: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(300); free(); GAME.run(1, IN.SPECIAL | IN.DOWN); GAME.run(8); shot('Traçar o Espelho'); GAME.run(24); shot('o Eixo e o Reflexo');
    B.x = A.x + 120; GAME.run(2); GAME.run(1, IN.HEAVY); GAME.run(12); shot('o Reflexo repete: Pinça'); GAME.run(6); shot('Pinça de Prata');
    [A, B] = reset(300); free(); GAME.run(1, IN.SPECIAL | IN.DOWN); GAME.run(36); GAME.run(1, IN.SPECIAL | IN.LEFT); GAME.run(5); shot('Travessia pelo Vidro'); GAME.run(8); shot('do outro lado');
    [A, B] = reset(220); free(); GAME.run(1, IN.SPECIAL | IN.DOWN); GAME.run(30); GAME.run(1, IN.HEAVY | IN.DOWN); GAME.run(15); shot('Estilhaçar'); GAME.run(10); shot('os Cacos cortam'); GAME.run(40); shot('os Cacos no chão');
    B.x = A.x + 160; GAME.run(2); GAME.run(1, IN.SPECIAL | IN.UP); GAME.run(10); shot('o chamado'); GAME.run(8); shot('voltam cortando');
    [A, B] = reset(260); free(); GAME.run(1, IN.SPECIAL); GAME.run(10); shot(CHARS.ikra.moves.SN.name); GAME.run(8); shot('acerta');
  `,
  // motor 5.0: apanhando, defendendo, derrubada e levantando
  ikraMotor5: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(140); free(); GAME.run(1, 0, IN.HEAVY); GAME.run(18); shot('apanhando (pesado)');
    GAME.run(8); shot('apanhando (depois)');
    [A, B] = reset(140); GAME.run(1, IN.BLOCK, IN.HEAVY); for (let i = 0; i < 16; i++) GAME.run(1, IN.BLOCK, 0); shot('defendendo');
    [A, B] = reset(140); GAME.run(1, 0, IN.HEAVY | IN.DOWN); let k = 0; while (A.st !== 'down' && k++ < 60) GAME.run(1); GAME.run(3); shot('derrubada');
    while (A.st !== 'getup' && k++ < 120) GAME.run(1); GAME.run(8); shot('levantando'); GAME.run(20); shot('de pé');
  `,
  // o supremo
  ikraSupremo: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(220); A.meter = 100;
    GAME.run(1, IN.SUPER); GAME.run(16); shot('supremo: a ponta do pé');
    let k = 0; while (!GAME.G.M.cine && k++ < 120) GAME.run(1);
    for (const f of [10, 26, 44, 70, 100, 118, 150, 196, 216, 246, 254, 262, 282]) { while (GAME.G.M.cine && GAME.G.M.cine.f < f) GAME.run(1); shot('cinemática ' + f); }
  `,
  // a gêmea de perto (a câmera fecha no espelho dourado)
  ikraFlux: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(220); A.meter = 100;
    GAME.run(1, IN.SUPER); let k = 0; while (!GAME.G.M.cine && k++ < 120) GAME.run(1);
    for (const f of [72, 96, 100, 104, 140, 246]) {
      while (GAME.G.M.cine && GAME.G.M.cine.f < f) GAME.run(1);
      const sc = Effects.list.find(e => e.type === 'ikrXScene');
      Camera.over = { x: sc ? sc.mR : 0, y: -190, z: 2.1, w: 1 }; GAME.render(1); shot('Flux ' + f);
      Camera.over = { x: sc ? sc.mL : 0, y: -190, z: 2.1, w: 1 }; GAME.render(1); shot('Ikra de luz ' + f);
      Camera.over = null;
    }
  `,
  // as gêmeas lado a lado, de perto: a Ikra de verdade (a vista dela) e a Flux do supremo (a vista real dela no espelho dourado)
  ikraGemeas: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(460); GAME.run(40);
    const cv = document.getElementById('game'), c = cv.getContext('2d'), R0 = GAME.render, v = GAME.G.views[0];
    const env = { time: 0, frame: 0, cam: null, alpha: 1, M: GAME.G.M, V: null };
    const P = ikrXSisterOk() ? ikrXSisterMake(0, -1, 1) : null;
    const paint = (f, z, fluxOnly) => {
      c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#0a1228'; c.fillRect(0, 0, cv.width, cv.height);
      const k = cv.height / 720; c.setTransform(z * k, 0, 0, z * k, cv.width / 2, cv.height * 0.95);
      if (!fluxOnly) { c.save(); c.translate(-110 - v.S.hip[0], 0); v.C.look.drawBack(c, v.S, v, env); v.C.look.drawBody(c, v.S, v, env); v.C.look.drawFront(c, v.S, v, env); c.restore(); }
      if (P) while (P.f <= f) ikrXSisterStep(P);
      c.save(); c.translate(fluxOnly ? 0 : 110, 0);
      ikrXMirror(c, 0, true, 1, { glow: 0.6, ck: f >= 240 ? Math.min(1, (f - 240) / 12) : 0, t: f, seed: 977 }, P ? cc => ikrXSisterDraw(cc, P, env, 1) : null);
      c.restore();
    };
    for (const [f, z, only] of [[60, 2.4, false], [80, 3.4, true], [96, 3.4, true], [100, 3.4, true], [216, 3.4, true], [252, 3.4, true]]) { GAME.render = () => paint(f, z, only); shot('gêmeas ' + f); }
    GAME.render = R0;
  `,
  // os combos fluidos
  ikraCombos: (foe = 'tide', which = 'LCF,KCF,LCB,KCB') => `${RESET(foe)}
    const FIRST = { LC: [IN.LIGHT, 0], LCF: [IN.LIGHT, 'F'], LCD: [IN.LIGHT, IN.DOWN], LCU: [IN.LIGHT, IN.UP], LCB: [IN.LIGHT, 'B'], KC: [IN.KICK, 0], KCF: [IN.KICK, 'F'], KCD: [IN.KICK, IN.DOWN], KCU: [IN.KICK, IN.UP], KCB: [IN.KICK, 'B'] };
    for (const fin of '${which}'.split(',')) {
      let [A, B] = reset(100); free();
      const [bit, d] = FIRST[fin], C = CHARS.ikra.moves;
      let t0 = -1;
      for (let i = 0; i < 240; i++) {
        const f = fwd(A, B), back = f === IN.RIGHT ? IN.LEFT : IN.RIGHT;
        const dir = d === 'F' ? f : d === 'B' ? back : d;
        GAME.run(1, A.mv === fin ? 0 : dir | (i % 3 === 0 ? bit : 0));
        if (A.mv === fin && t0 < 0) t0 = i;
        if (t0 >= 0) { const k = i - t0; if ([4, 12, 20, 28, 36].includes(k)) shot(C[fin].name + ' ' + k); if (k > 38) break; }
      }
    }
  `,
  // a 30%: num palco claro (neve do templo), em dois escuros (lava, necrópole) e no de casa (lunar)
  ikraEscala: (foe = 'tide') => `${RESET(foe)}
    for (const st of ['temple', 'lava', 'necropole', 'lunar']) {
      let [A, B] = reset(300, '${foe}', st); free(); GAME.run(30); shot('guarda: ' + st);
      GAME.run(1, IN.SPECIAL | IN.DOWN); GAME.run(30); shot('Eixo: ' + st);
    }
  `,
  // golpes soltos de perto, quadro a quadro (ikraGolpes:tide:LU,JH): partida, ativo e volta
  ikraGolpes: (foe = 'tide', which = 'LU,JH') => `${RESET(foe)}
    const C = CHARS.ikra.moves;
    for (const id of '${which}'.split(',')) {
      let [A, B] = reset(110);
      if (C[id].air) { GAME.run(1, IN.UP); GAME.run(12); }
      startMove(GAME.G.M, A, id, 0);
      for (let k = 0; k <= 20; k++) { near(A, 2.0, 1, 0, 100); if ([2, 5, 7, 10, 14, 20].includes(k)) shot(C[id].name + ' ' + (k + 1)); }
    }
  `,
};
