// The Ember Crucible — cenários de captura da integração: o Menu 4.5 com 49 mestres (aba CRISOL ativa), os cinco
// mestres novos na seleção e no Grimório 4.5, e os confrontos cruzados dos cinco lado a lado.
export default {
  crucibleSelecao: `
    GAME.screen('title'); GAME.frames(45);
    shot('Título 4.5 · The Ember Crucible (49 mestres)');
    GAME.screen('select', { mode: 'cpu' }); GAME.frames(40);
    for (const id of ['pirra', 'vitra', 'merc', 'kane', 'pavio']) {
      SelectScreen.cursor[0] = ROSTER_ORDER.indexOf(id);
      if (typeof SelectScreen.setTab === 'function') SelectScreen.setTab('crisol');
      GAME.frames(120);
      shot('Aba CRISOL · ' + CHARS[id].name + ' (' + CHARS[id].engine + ')');
    }
    if (typeof SelectScreen.setTab === 'function') SelectScreen.setTab('all');
    SelectScreen.cursor[0] = ROSTER_ORDER.length;
    GAME.frames(45);
    shot('Seleção · Aleatório (49 mestres)');
    GAME.screen('moves', { char: 'pirra' }); GAME.frames(35);
    shot('Grimório 4.5 · Pirra (Puppet vivo)');
  `,
  crucibleCinco: `
    const pares = [
      ['pirra', 'vitra', 'lava'],
      ['merc', 'kane', 'necropole'],
      ['pavio', 'pirra', 'beco'],
      ['vitra', 'merc', 'abismo'],
      ['kane', 'pavio', 'temple'],
      ['pirra', 'tide', 'recife'],
    ];
    for (const [a, b, st] of pares) {
      GAME.start({ p1: a, p2: b, stage: st, cpu: ['aggressive', 'chaotic'], level: 8, skipIntro: true, seed: a.length * 13 + b.length * 7 });
      GAME.frames(95);
      shot(CHARS[a].short + ' × ' + CHARS[b].short + ' (' + STAGES[st].name + ')');
      GAME.frames(140);
      shot(CHARS[a].short + ' × ' + CHARS[b].short + ' · ação');
    }
  `,
  crucibleV2: `
    const lista = [
      ['pirra', 'storm', 'lava', 'H', 'LCD', 190],
      ['vitra', 'storm', 'abismo', 'HF', 'LCB', 156],
      ['merc', 'storm', 'necropole', 'H', 'LCD', 168],
      ['kane', 'storm', 'temple', 'HF', 'LCF', 137],
      ['pavio', 'storm', 'beco', 'H', 'KC', 268],
    ];
    for (const [id, rival, st, chMv, cbMv, cineFrame] of lista) {
      GAME.reset(id, rival, st);
      let [A, B] = GAME.G.M.fighters;
      A.x = -70; B.x = 70; A.face = 1; B.face = -1;
      GAME.run(8); HUD.ann.length = 0;
      const bits = chMv === 'HF' ? (IN.HEAVY | IN.RIGHT) : IN.HEAVY;
      const mv = CHARS[id].moves[chMv];
      const holdN = mv.charge.at + mv.charge.max + 1;
      GAME.run(holdN, bits);
      GAME.run(Math.max(1, (mv.hits[0].f[0] - mv.charge.at)));
      shot(CHARS[id].short + ' · ' + chMv + ' Carregado Nv.2');

      GAME.reset(id, rival, st);
      [A, B] = GAME.G.M.fighters;
      A.x = -55; B.x = 55; A.face = 1; B.face = -1;
      GAME.run(8); HUD.ann.length = 0;
      startMove(GAME.G.M, A, cbMv, 0);
      GAME.run(18);
      shot(CHARS[id].short + ' · Combo ' + cbMv);

      GAME.reset(id, rival, st);
      [A, B] = GAME.G.M.fighters;
      A.x = -65; B.x = 65; A.face = 1; B.face = -1; A.meter = 100;
      GAME.run(4); HUD.ann.length = 0;
      GAME.run(1, IN.SUPER);
      GAME.run(cineFrame);
      shot(CHARS[id].short + ' · Supremo 3 Atos');
    }
  `,
};
