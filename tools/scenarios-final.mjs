// Versão final (Edição 4.5): a seleção com as categorias novas (Monges, Marciais, Arcanos, Sombras, Lendas).
export default {
  finalSelecao: `
    GAME.screen('select', { mode: 'cpu' }); GAME.frames(40);
    for (const [tab, id] of [['monges', 'monk'], ['marciais', 'ronin'], ['arcanos', 'hood'], ['sombras', 'reaper'], ['lendas', 'tide']]) {
      if (!CHARS[id]) continue;
      SelectScreen.cursor[0] = ROSTER_ORDER.indexOf(id);
      SelectScreen.setTab(tab);
      GAME.frames(90);
      shot('Aba ' + tab.toUpperCase() + ' · ' + CHARS[id].name + ' (' + CHARS[id].engine + ')');
    }
    SelectScreen.setTab('all'); SelectScreen.cursor[0] = ROSTER_ORDER.length; GAME.frames(45);
    shot('Seleção · TODOS (' + ROSTER_ORDER.length + ' mestres)');
  `,
  // vitrine conjunta dos oito refeitos: guarda de perto, um golpe de base e o especial neutro, contra a Iara
  finalVitrine: `
    const ids = ['monk', 'ice', 'wind', 'nevoa', 'ronin', 'hex', 'gate', 'hood'];
    const reset = (id, dist) => { GAME.reset(id, 'tide', 'temple'); const [A, B] = GAME.G.M.fighters; A.x = -dist / 2; B.x = dist / 2; GAME.run(14); HUD.ann.length = 0; return [A, B]; };
    const near = (A, z, n, bits = 0, dy = 105) => { for (let i = 0; i < n; i++) { Camera.over = { x: A.x + A.face * 40, y: A.y - dy, z, w: 1 }; GAME.run(1, bits); } };
    for (const id of ids) {
      if (!CHARS[id]) continue;
      const C = CHARS[id];
      // versão final (verificação): guarda em y-112 e zoom 1.9, para o quepe do Porteiro (-218) não sumir sob o HUD
      let [A] = reset(id, 380); near(A, 1.9, 40, 0, 112); shot(C.name + ' · guarda');
      [A] = reset(id, 200); near(A, 1.6, 1, IN.HEAVY); near(A, 1.6, 14); shot(C.name + ' · ' + C.moves.H.name);
      [A] = reset(id, 260); near(A, 1.4, 1, IN.SPECIAL); near(A, 1.4, 16); shot(C.name + ' · ' + C.moves.SN.name);
    }
  `,
};
