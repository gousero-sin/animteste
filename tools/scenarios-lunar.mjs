// Capturas do cenário Mar da Serenidade (com lutadores antigos: tide e monk): reações, enquadramentos, pegadas, poeira
// em 1/6 da gravidade, a bandeira que não para e a chuva de micrometeoritos do KO.
export default {
  // sequência quadro a quadro: o pouso de um pulo (o leque de poeira inteiro cai junto) e, em plano aberto, o KO
  lunarFilme: `
    GAME.start({ p1: 'tide', p2: 'monk', stage: 'lunar', cpu: [null, null], skipIntro: true, seed: 7 });
    const G = GAME.G, [A, B] = G.M.fighters;
    GAME.run(120); HUD.ann.length = 0; shot('antes');
    Kairos.onEvent({ type: 'groundBounce', slot: 1, x: B.x, y: 0, v: 1400 }, G);
    let t = 0; for (const f of [4, 14, 28, 44, 60, 76]) { GAME.run(f - t); t = f; shot('quique +' + f); }
    A.x = -480; B.x = 480; GAME.run(200); HUD.ann.length = 0; shot('plano aberto, antes');
    Kairos.onEvent({ type: 'cineFinal', target: 1, ko: false, px: B.x, py: B.y - 110, dir: 1 }, G);
    t = 0; for (const f of [20, 40, 55, 70, 90, 110, 140, 200, 300]) { GAME.run(f - t); t = f; shot('chuva +' + f); }
  `,
  // de perto: enquadramento de sempre, plano aberto, encostado na parede e o cartão do cenário
  lunarVista: `
    GAME.start({ p1: 'tide', p2: 'monk', stage: 'lunar', cpu: [null, null], skipIntro: true, seed: 7 });
    const [A, B] = GAME.G.M.fighters;
    GAME.run(120); HUD.ann.length = 0; shot('enquadramento de sempre');
    A.x = -480; B.x = 480; GAME.run(60); HUD.ann.length = 0; shot('plano aberto');
    A.x = -760; B.x = -940; GAME.run(60); HUD.ann.length = 0; shot('na parede esquerda');
    A.x = 760; B.x = 940; GAME.run(60); HUD.ann.length = 0; shot('na parede direita');
    GAME.screen('stage', { mode: 'cpu', pick: ['tide', 'monk'] });
    for (let i = 0; i < STAGE_ORDER.length; i++) { if (STAGE_ORDER[StageScreen.sel] === 'lunar') break; StageScreen.sel = (StageScreen.sel + 1) % STAGE_ORDER.length; }
    GAME.frames(30); shot('cartão do cenário');
  `,
  lunar: (p1 = 'tide', p2 = 'monk') => `
    GAME.start({ p1: '${p1}', p2: '${p2}', stage: 'lunar', cpu: [null, null], skipIntro: true, seed: 7 });
    const G = GAME.G, [A, B] = G.M.fighters, W = LunarWorld;
    GAME.run(90); HUD.ann.length = 0; shot('inicial');
    GAME.run(70, IN.RIGHT); GAME.run(20); HUD.ann.length = 0; shot('andou: pegadas e poeira');
    GAME.run(1, IN.UP); GAME.run(40); shot('pulo'); GAME.run(14); shot('pouso: leque de poeira');
    const ev = o => Kairos.onEvent(o, G);
    A.x = -160; B.x = 160; GAME.run(30);
    ev({ type: 'hit', px: 160, py: -120, big: 2, dir: 1 }); GAME.run(20); shot('golpe forte +20: pedras e bandeira');
    GAME.run(40); shot('+60: pedras quicando');
    A.x = 700; B.x = 900; GAME.run(30);
    ev({ type: 'wallBounce', side: 1, x: 950, y: -160 }); GAME.run(8); shot('parede direita +8: folha dourada');
    GAME.run(40); shot('+48: antena balançando');
    A.x = -700; B.x = -900; GAME.run(30);
    ev({ type: 'wallBounce', side: -1, x: -950, y: -220 }); GAME.run(10); shot('parede esquerda +10');
    A.x = -130; B.x = 130; A.face = 1; B.face = -1; GAME.run(240); HUD.ann.length = 0; shot('4 s depois: a bandeira ainda balança');
    B.hp = 1; A.x = B.x - 120; GAME.run(1, IN.HEAVY);
    let n = 0; while (G.M.phase === 'fight' && n++ < 80) GAME.run(1);
    GAME.run(2); shot('KO +2');
    for (const k of [30, 40, 40, 60, 120]) { GAME.run(k); shot('KO depois de mais ' + k); }
  `,
};
