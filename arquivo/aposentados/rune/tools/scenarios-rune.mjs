// Vitrine do Lutador Rúnico, incluindo as inscrições e o supremo.
export default {
  rune: `
    const reset = (dist = 240) => {
      GAME.reset('rune', 'storm', 'temple');
      const [A, B] = GAME.G.M.fighters;
      A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1;
      GAME.run(15); HUD.ann.length = 0;
      return [A, B];
    };
    const one = (bits, dist, frames, label) => {
      reset(dist); GAME.run(1, bits); GAME.run(frames); shot(label);
    };
    let [A, B] = reset(300);
    GAME.run(24); shot('Lutador Runico: guarda');
    one(IN.SPECIAL, 440, 16, 'Runa de arremesso');
    one(IN.SPECIAL | IN.RIGHT, 220, 13, 'Avanco da inscricao');
    one(IN.SPECIAL | IN.UP, 120, 10, 'Coluna ancestral');
    one(IN.SPECIAL | IN.LEFT, 230, 10, 'Guarda do guardiao');
    [A, B] = reset(340);
    for (let i = 0; i < 3; i++) {
      A.x = -170; B.x = 170; A.face = 1; B.face = -1;
      GAME.run(1, IN.SPECIAL); GAME.run(100);
    }
    shot('Tres marcas runicas');
    A.x = -150; B.x = 150; A.face = 1; B.face = -1;
    GAME.run(1, IN.SPECIAL | IN.DOWN); GAME.run(40);
    shot('Selo do abismo: detonacao');
    [A, B] = reset(220); A.meter = 100;
    GAME.run(1, IN.SUPER); GAME.run(30); shot('Julgamento das runas: preparacao');
    let wait = 0;
    while (!GAME.G.M.cine && wait++ < 100) GAME.run(1);
    for (const f of [20, 55, 85, 105]) {
      while (GAME.G.M.cine && GAME.G.M.cine.f < f) GAME.run(1);
      shot('Julgamento das runas: ' + f);
    }
  `,
};
