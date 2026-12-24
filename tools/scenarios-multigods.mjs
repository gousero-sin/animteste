// Cenários da aba MULTIGODS (Flux, Ikra, Ann, Roux, Emiscero, Vívia e Delírio juntos na seleção real).
export default {
  mgSelecao: () => `
    GAME.screen('select', { mode: 'cpu' }); GAME.frames(60);
    for (const id of ['flux', 'ikra', 'ann', 'roux', 'emiscero', 'vivia', 'delirio']) {
      SelectScreen.tab = 'multigods'; SelectScreen.cursor[0] = ROSTER_ORDER.indexOf(id); GAME.frames(110);
      shot('aba MULTIGODS · ' + id + ' (selo 5.0)');
    }
    SelectScreen.tab = 'all'; SelectScreen.cursor[0] = ROSTER_ORDER.indexOf('flux'); GAME.frames(90);
    shot('aba TODOS · Flux em destaque');
  `,
};
