// Capturas de conjunto da leva Fenômenos (docs/fenomenos/plano.md): a seleção real na aba nova.
// uso: node tools/shot.mjs fenSelecao out/fenomenos/selecao.png --cols 2 --scale 1   (também com --portrait)
export default {
  fenSelecao: () => `
    GAME.screen('select', { mode: 'cpu' }); GAME.frames(60);
    for (const id of ['lentera', 'micelia', 'filo', 'sibila', 'samra']) {
      if (!ROSTER_ORDER.includes(id)) continue;
      SelectScreen.tab = 'fenomenos'; SelectScreen.cursor[0] = ROSTER_ORDER.indexOf(id); GAME.frames(110);
      shot('seleção: ' + CHARS[id].short);
    }
    SelectScreen.tab = 'all'; SelectScreen.cursor[0] = ROSTER_ORDER.indexOf('filo'); GAME.frames(90);
    shot('todos');
  `,
};
