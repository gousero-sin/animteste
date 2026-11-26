// Capturas do cenário Disco de Acreção (com lutadores antigos: tide e monk): reações, enquadramentos e o engolir do KO.
export default {
  // sequência quadro a quadro: um golpe forte (lascas em espiral) e, em plano aberto, o buraco engolindo
  acrecaoFilme: `
    GAME.start({ p1: 'tide', p2: 'monk', stage: 'acrecao', cpu: [null, null], skipIntro: true, seed: 7 });
    const G = GAME.G, [A, B] = G.M.fighters;
    GAME.run(120); HUD.ann.length = 0; shot('antes');
    Kairos.onEvent({ type: 'hit', px: B.x, py: -120, big: 2, dir: 1 }, G);
    let t = 0; for (const f of [3, 8, 14, 22, 34, 60]) { GAME.run(f - t); t = f; shot('golpe +' + f); }
    A.x = -480; B.x = 480; GAME.run(200); HUD.ann.length = 0; shot('plano aberto, antes');
    Kairos.onEvent({ type: 'cineFinal', target: 1, ko: false, px: B.x, py: B.y - 110, dir: 1 }, G);
    t = 0; for (const f of [4, 20, 45, 70, 95, 120, 160, 220]) { GAME.run(f - t); t = f; shot('engolir +' + f); }
  `,
  // de perto: enquadramento de sempre, plano aberto, encostado na parede e o cartão do cenário
  acrecaoVista: `
    GAME.start({ p1: 'tide', p2: 'monk', stage: 'acrecao', cpu: [null, null], skipIntro: true, seed: 7 });
    const [A, B] = GAME.G.M.fighters;
    GAME.run(120); HUD.ann.length = 0; shot('enquadramento de sempre');
    A.x = -480; B.x = 480; GAME.run(60); HUD.ann.length = 0; shot('plano aberto');
    A.x = -760; B.x = -940; GAME.run(60); HUD.ann.length = 0; shot('na parede');
    GAME.screen('stage', { mode: 'cpu', pick: ['tide', 'monk'] });
    for (let i = 0; i < STAGE_ORDER.length; i++) { if (STAGE_ORDER[StageScreen.sel] === 'acrecao') break; StageScreen.sel = (StageScreen.sel + 1) % STAGE_ORDER.length; }
    GAME.frames(30); shot('cartão do cenário');
  `,
  acrecao: (p1 = 'tide', p2 = 'monk') => `
    GAME.start({ p1: '${p1}', p2: '${p2}', stage: 'acrecao', cpu: [null, null], skipIntro: true, seed: 7 });
    const G = GAME.G, [A, B] = G.M.fighters;
    GAME.run(90); HUD.ann.length = 0; shot('inicial');
    A.x = -480; B.x = 480; GAME.run(50); HUD.ann.length = 0; shot('plano aberto');
    const ev = o => Kairos.onEvent(o, G);
    A.x = -160; B.x = 160; GAME.run(30);
    ev({ type: 'hit', px: 160, py: -120, big: 2, dir: 1 }); GAME.run(8); shot('golpe forte +8: lascas e disco aceso');
    GAME.run(22); shot('+30: lascas subindo');
    A.x = 700; B.x = 900; GAME.run(30);
    ev({ type: 'wallBounce', side: 1, x: 950, y: -160 }); GAME.run(5); shot('parede direita +5: pilar racha');
    GAME.run(40); shot('+45: pedras em órbita');
    A.x = -700; B.x = -900; GAME.run(30);
    ev({ type: 'wallBounce', side: -1, x: -950, y: -220 }); GAME.run(8); shot('parede esquerda +8');
    A.x = -130; B.x = 130; GAME.run(30);
    ev({ type: 'groundBounce', x: 130, y: 0 }); GAME.run(20); shot('quique +20: poeira sobe');
    GAME.run(60); HUD.ann.length = 0; shot('calma de novo');
    B.hp = 1; A.x = B.x - 120; A.face = 1; B.face = -1; GAME.run(1, IN.HEAVY);
    let n = 0; while (G.M.phase === 'fight' && n++ < 80) GAME.run(1);
    GAME.run(2); shot('KO +2');
    for (const k of [20, 40, 60, 120]) { GAME.run(k); shot('KO depois de mais ' + k); }
  `,
};
