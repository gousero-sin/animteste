// Monges feiticeiros (docs/plano-monges-feiticeiros.md): a seleção real com a aba MONGES, cada variante ao lado do
// original, e a vitrine de cada par (original e variante) contra a Iara.
const PARES = [['wind', 'vendaval'], ['monk', 'monolito'], ['ice', 'geleira'], ['nevoa', 'cerracao']];

export default {
  magosSelecao: `
    GAME.screen('select', { mode: 'cpu' }); GAME.frames(40);
    for (const [orig, mago] of ${JSON.stringify(PARES)}) {
      for (const id of [orig, mago]) {
        if (!CHARS[id] || ROSTER_ORDER.indexOf(id) < 0) continue;
        SelectScreen.cursor[0] = ROSTER_ORDER.indexOf(id);
        SelectScreen.setTab('monges');
        GAME.frames(90);
        shot('MONGES · ' + CHARS[id].name + ' (' + CHARS[id].short + ')');
      }
    }
  `,
  magosPares: `
    const reset = (id, dist) => { GAME.reset(id, 'tide', 'temple'); const [A, B] = GAME.G.M.fighters; A.x = -dist / 2; B.x = dist / 2; GAME.run(14); HUD.ann.length = 0; return [A, B]; };
    const near = (A, z, n, bits = 0) => { for (let i = 0; i < n; i++) { Camera.over = { x: A.x + A.face * 40, y: A.y - 110, z, w: 1 }; GAME.run(1, bits); } };
    for (const [orig, mago] of ${JSON.stringify(PARES)}) {
      for (const id of [orig, mago]) {
        if (!CHARS[id] || ROSTER_ORDER.indexOf(id) < 0) continue;
        let [A] = reset(id, 380); near(A, 1.8, 40); shot(CHARS[id].name + ' · guarda');
        [A] = reset(id, 260); near(A, 1.4, 1, IN.SPECIAL); near(A, 1.4, 18); shot(CHARS[id].name + ' · ' + CHARS[id].moves.SN.name);
      }
    }
  `,
};
