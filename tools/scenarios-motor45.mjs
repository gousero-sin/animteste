// Capturas do motor 4.5 "Kinesis" (docs/plano-cosmos.md §2): o mesmo lutador, nas mesmas situações, com a vista do
// 4.0 (primeira linha) e a do 4.5 (segunda linha). A troca é só da vista: a luta é a mesma, quadro a quadro.
// uso: node tools/shot.mjs motor45 out/cosmos/motor45/comparacao.png --cols 6   (ou motor45:<lutador>:<oponente>)
export default {
  motor45: (cls = 'monk', foe = 'storm') => `
    const C = CHARS['${cls}'].moves, H = C.H;
    const reset = (eng, dist) => {
      GAME.reset('${cls}', '${foe}', 'temple');
      const [A, B] = GAME.G.M.fighters; A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1;
      GAME.G.views[0] = eng === 45 ? new FighterViewV45(A, 0) : new FighterViewV4(A, 0);
      GAME.run(14); HUD.ann.length = 0;
      return [A, B];
    };
    const near = (A, n = 1, a = 0, b = 0) => {
      for (let i = 0; i < n; i++) { Camera.over = { x: A.x + A.face * 40, y: A.y - 100, z: 2.1, w: 1 }; GAME.run(1, typeof a === 'function' ? a(i) : a, b); }
    };
    for (const eng of [4, 45]) {
      const tag = eng === 45 ? '4.5' : '4.0';
      let [A, B] = reset(eng, 380); near(A, 52); shot(tag + ' parado');
      near(A, 11, IN.RIGHT); shot(tag + ' andando');
      [A, B] = reset(eng, 380); near(A, 1, IN.HEAVY); near(A, H.s + H.a + 1); shot(tag + ' pesado: passagem do ponto');
      [A, B] = reset(eng, 380); near(A, 1, IN.UP); near(A, 5); shot(tag + ' pulo: subida');
      [A, B] = reset(eng, 130); near(A, 1, 0, IN.HEAVY); near(A, CHARS['${foe}'].moves.H.s + 3); shot(tag + ' apanhando');
      [A, B] = reset(eng, 130); near(A, 1, IN.LEFT, IN.HEAVY); near(A, CHARS['${foe}'].moves.H.s + 3, IN.LEFT); shot(tag + ' defendendo');
    }
  `,
};
