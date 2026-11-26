// Capturas do Beco do Pacto: estado inicial, depois de vários impactos e o momento do KO.
// node tools/shot.mjs beco out/beco.png --cols 3
export default {
  // um quadro grande: lutador correndo pela poça, com a fenda já rachada (node tools/shot.mjs becoPerto out/x.png --cols 1 --scale 1)
  becoPerto: (p1 = 'ronin', p2 = 'monk') => `
    GAME.start({ p1: '${p1}', p2: '${p2}', stage: 'beco', cpu: [null, null], skipIntro: true, seed: 7 });
    const st = GAME.G.stage, [A, B] = GAME.G.M.fighters;
    GAME.run(40);
    for (let i = 0; i < 12; i++) { st.onEvent({ type: 'groundBounce', x: A.x, y: 0, v: 1400 }, GAME.G); GAME.run(2); }
    GAME.run(160); HUD.ann.length = 0;
    A.x = -320; B.x = 300; GAME.run(30);
    st.onEvent({ type: 'knockdown', x: -180, y: 0, v: 1600 }, GAME.G); st.onEvent({ type: 'knockdown', x: 130, y: 0, v: 1000 }, GAME.G);
    GAME.run(6, IN.RIGHT); shot('poças, reflexo e fenda');
    A.x = -185; B.x = 385; GAME.run(24); shot('reflexo: em cima das poças');
    GAME.screen('stage', { mode: 'cpu', pick: ['ronin', 'monk'] }); GAME.frames(2);
    while (STAGE_ORDER[StageScreen.sel] !== 'beco') { StageScreen.sel = (StageScreen.sel + 1) % STAGE_ORDER.length; GAME.frames(1); }
    GAME.frames(4); shot('seleção de cenário');
  `,
  beco: (p1 = 'ronin', p2 = 'monk') => `
    GAME.start({ p1: '${p1}', p2: '${p2}', stage: 'beco', cpu: [null, null], skipIntro: true, seed: 7 });
    HUD.ann.length = 0;
    const M = GAME.G.M, st = GAME.G.stage, [A, B] = M.fighters;
    GAME.run(60); HUD.ann.length = 0;
    shot('inicial');
    // plano aberto: rua inteira, igreja e lua; depois colado na parede, com os cartazes
    A.x = -640; B.x = 640; GAME.run(50); shot('plano aberto');
    A.x = -900; B.x = -640; GAME.run(50); shot('parede esquerda');
    A.x = 640; B.x = 900; st.onEvent({ type: 'wallBounce', side: 1, y: -30 }, GAME.G); GAME.run(50); shot('parede direita, depois do baque');
    A.x = -120; B.x = 120; GAME.run(30);
    GAME.run(1, IN.UP); GAME.run(22); shot('pulo: contraste no alto');
    GAME.run(30); A.x = -230; B.x = 230; HUD.ann.length = 0;
    GAME.run(40, IN.RIGHT, IN.LEFT); shot('andando: a neblina abre');
    // golpes de verdade, até a fenda rachar
    A.x = -70; B.x = 70; B.hp = B.hpMax = 9000;
    const combo = [IN.HEAVY, IN.HEAVY | IN.UP, IN.KICK, IN.HEAVY | IN.RIGHT, IN.KICK | IN.DOWN, IN.HEAVY];
    for (let r = 0; r < 4; r++) for (const b of combo) { GAME.run(1, b); GAME.run(26); B.x = A.x + 90; }
    shot('depois dos golpes: fenda ' + st.debug().crack.toFixed(2));
    // baques no chão: lampiões balançam, poças ondulam
    for (let i = 0; i < 4; i++) { st.onEvent({ type: 'groundBounce', x: B.x, y: 0, v: 1500 }, GAME.G); st.onEvent({ type: 'hit', big: 2, px: B.x, py: -110, x: B.x, y: 0, dir: 1 }, GAME.G); GAME.run(8); }
    shot('baques: lampiões e poças ' + st.debug().crack.toFixed(2));
    GAME.run(20); shot('balanço +20');
    GAME.run(30); shot('balanço +50');
    // nocaute real: o último golpe abre a fenda
    A.x = -70; B.x = 70; GAME.run(10);
    B.hp = 1; GAME.run(1, IN.HEAVY);
    let n = 0; while (!st.debug().open && n++ < 60) GAME.run(1);
    shot('KO +0 (abre: ' + st.debug().open.toFixed(2) + ')');
    GAME.run(6); shot('KO +6');
    GAME.run(10); shot('KO +16');
    GAME.run(20); shot('KO +36');
    GAME.run(40); shot('KO +76');
    GAME.run(60); shot('KO +136');
  `,
};
