// The Ember Crucible — Capturas completas do Menu 4.5 (Edição Crisol), em paisagem e retrato:
//   node tools/shot.mjs menusCrisol1 out/crucible/menus/1-titulo-selecao.png --cols 2 --scale 0.75
//   node tools/shot.mjs menusCrisol2 out/crucible/menus/2-cenarios-grimorio-opcoes.png --cols 2 --scale 0.75
//   node tools/shot.mjs menusCrisol3 out/crucible/menus/3-pausa-resultados.png --cols 2 --scale 0.75
//   (e as equivalentes com --portrait --scale 0.65)
export default {
  menusCrisol1: `
    GAME.screen('title'); GAME.frames(90);
    shot('1. Título · Luta Rápida + Luta Ao Vivo');
    TitleScreen.menu.sel = 3; GAME.frames(25);
    shot('2. Título · Cursor em Modo Treino');

    GAME.screen('select', { mode: 'cpu' }); GAME.frames(90);
    shot('3. Seleção · Topo (Aba TODOS, J1)');

    SelectScreen.cursor[0] = ROSTER_ORDER.indexOf('koi'); GAME.frames(90);
    shot('4. Seleção · Rolagem no fim (Koi 4.5)');

    SelectScreen.setTab('ocean'); GAME.frames(60);
    shot('5. Seleção · Aba OCEAN DAWN filtrada');

    SelectScreen.setTab('all');
    SelectScreen.cursor[0] = ROSTER_ORDER.length; GAME.frames(45);
    shot('6. Seleção · Cartão Aleatório');

    SelectScreen.cursor[0] = ROSTER_ORDER.indexOf('levi');
    SelectScreen.confirm(); GAME.frames(60);
    shot('7. Seleção · Passo 2 (J1 travado + CPU)');

    SelectScreen.confirm(); GAME.frames(25);
    SelectScreen.aiMenu.sel = 7; GAME.frames(15);
    shot('8. Painel CPU · Estilo e Nível 8');
  `,

  menusCrisol2: `
    Settings.data.stageRules = true;
    GAME.screen('stage', { mode: 'cpu', pick: ['koi', 'holy'], ai: 'aggressive' });
    StageScreen.sel = STAGE_ORDER.indexOf('conves'); GAME.frames(45);
    shot('1. Cenários · Palco Vivo ligado (Convés)');

    StageScreen.toggleRules(); GAME.frames(15);
    shot('2. Cenários · Palco Vivo desligado');
    Settings.data.stageRules = true; Settings.save();

    GAME.screen('moves', { char: 'koi' }); GAME.frames(30);
    shot('3. Grimório 4.5 · Boneco vivo (Topo)');

    MoveListScreen.applyTab('especiais'); MoveListScreen.move(1); GAME.frames(25);
    shot('4. Grimório 4.5 · Aba Especiais');

    MoveListScreen.applyTab('all');
    for (let i = 0; i < 36; i++) MoveListScreen.move(1);
    GAME.frames(25);
    shot('5. Grimório 4.5 · Combos Fluidos & Supremo');

    GAME.screen('options'); OptionsScreen.menu.sel = 1; GAME.frames(25);
    shot('6. Opções · Barras segmentadas & Pílulas');

    GAME.screen('controls'); GAME.frames(20);
    shot('7. Controles · Keycaps & Gamepads');

    Screens.go(TitleScreen, {});
    Screens.frame(16.67, 0.16, true);
    shot('8. Transição · Corte incandescente');
  `,

  menusCrisol3: `
    GAME.start({ p1: 'koi', p2: 'levi', stage: 'quebramar', cpu: [null, 'aggressive'], mode: 'cpu', skipIntro: true, seed: 7 });
    GAME.run(50); HUD.ann.length = 0;
    Screens.push(PauseScreen, { training: false }); GAME.frames(20);
    shot('1. Pausa · Partida Normal');

    GAME.screen('fight', { p1: 'monk', p2: 'storm', stage: 'temple', training: true, skipIntro: true, mode: 'training', labels: ['J1', 'BONECO'], cpu: [null, null] });
    GAME.frames(40); HUD.ann.length = 0;
    Screens.push(PauseScreen, { training: true }); PauseScreen.menu.sel = 2; GAME.frames(20);
    shot('2. Pausa · Dojo de Treino (9 itens)');

    GAME.start({ p1: 'koi', p2: 'storm', stage: 'lava', cpu: ['aggressive', 'chaotic'], mode: 'cpu', labels: ['J1', 'CPU 6 PERITO'], skipIntro: true, seed: 19 });
    let guard = 0;
    while (Screens.top() !== ResultsScreen && guard++ < 18000) GAME.frames(1);
    GAME.frames(45);
    shot('3. Resultados · Replay em câmera lenta');

    let guard2 = 0;
    while (ResultsScreen.phase === 'replay' && guard2++ < 2000) GAME.frames(1);
    GAME.frames(70);
    shot('4. Resultados · Painel de Vitória & Barras');
  `,
};
