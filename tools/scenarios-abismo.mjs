// Captura do cenário Abismo Violeta: estado inicial, depois de vários impactos e o momento do KO, com um golpe real.
export default {
  // sequência quadro a quadro: um golpe forte e, em plano aberto, a falha de gravidade do começo ao fim
  abismoFilme: `
    GAME.start({ p1: 'ronin', p2: 'monk', stage: 'abismo', cpu: [null, null], skipIntro: true, seed: 7 });
    const G = GAME.G, [A, B] = G.M.fighters;
    GAME.run(120); HUD.ann.length = 0; shot('antes');
    Kairos.onEvent({ type: 'hit', px: B.x, py: -120, big: 2, dir: 1 }, G);
    let t = 0; for (const f of [2, 5, 9, 16, 30, 60, 100]) { GAME.run(f - t); t = f; shot('golpe +' + f); }
    A.x = -480; B.x = 480; GAME.run(240); HUD.ann.length = 0; shot('plano aberto, antes');
    Kairos.onEvent({ type: 'hit', px: B.x, py: -120, big: 2, dir: 1, ko: true }, G);
    t = 0; for (const f of [6, 20, 45, 80, 120, 170, 240, 340]) { GAME.run(f - t); t = f; shot('falha +' + f); }
  `,
  // de perto: enquadramento de sempre, plano aberto, encostado na parede e o cartão do cenário
  abismoVista: `
    GAME.start({ p1: 'ronin', p2: 'monk', stage: 'abismo', cpu: [null, null], skipIntro: true, seed: 7 });
    const [A, B] = GAME.G.M.fighters;
    GAME.run(120); HUD.ann.length = 0; shot('enquadramento de sempre');
    A.x = -480; B.x = 480; GAME.run(60); HUD.ann.length = 0; shot('plano aberto');
    A.x = -760; B.x = -940; GAME.run(60); HUD.ann.length = 0; shot('na parede');
    GAME.screen('stage', { mode: 'cpu', pick: ['ronin', 'monk'] });
    for (let i = 0; i < STAGE_ORDER.indexOf('abismo') + 2; i++) { if (STAGE_ORDER[StageScreen.sel] === 'abismo') break; StageScreen.sel = (StageScreen.sel + 1) % STAGE_ORDER.length; }
    GAME.frames(30); shot('cartão do cenário');
  `,
  abismo: (p1 = 'ronin', p2 = 'monk') => `
    GAME.start({ p1: '${p1}', p2: '${p2}', stage: 'abismo', cpu: [null, null], skipIntro: true, seed: 7 });
    const G = GAME.G, [A, B] = G.M.fighters, W = AbismoWorld;
    GAME.run(90); HUD.ann.length = 0; shot('inicial');
    A.x = -480; B.x = 480; GAME.run(50); HUD.ann.length = 0; shot('plano aberto');
    const ev = o => Kairos.onEvent(o, G);
    A.x = -160; B.x = 160; GAME.run(30);
    ev({ type: 'hit', px: 160, py: -120, big: 2, dir: 1 }); GAME.run(6); shot('golpe forte +6: cacos no clarão');
    GAME.run(24); shot('+30: corvos e rochas');
    A.x = 700; B.x = 900; GAME.run(30);
    ev({ type: 'wallBounce', side: 1, x: 950, y: -160 }); GAME.run(5); shot('parede +5: pilar e lascas');
    GAME.run(14); ev({ type: 'wallBounce', side: 1, x: 950, y: -60 }); GAME.run(14); shot('segundo baque');
    for (let i = 0; i < 5; i++) { ev({ type: 'wallBounce', side: 1, x: 950, y: -100 }); ev({ type: 'groundBounce', x: 820 - i * 60, y: 0 }); GAME.run(6); }
    GAME.run(30); shot('borda esfarelada');
    A.x = -130; B.x = 0; A.face = 1; B.face = -1; GAME.run(150); HUD.ann.length = 0; shot('calma de novo');
    B.hp = 1; A.x = B.x - 120; GAME.run(1, IN.HEAVY);
    let n = 0; while (G.M.phase === 'fight' && n++ < 80) GAME.run(1);
    GAME.run(2); shot('KO +2');
    for (const k of [12, 30, 40, 60, 80, 100, 200]) { GAME.run(k); shot('KO depois de mais ' + k); }
  `,
};
