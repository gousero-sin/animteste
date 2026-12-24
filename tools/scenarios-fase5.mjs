// Capturas da fase 5 (plataformas de mão única e beirada: src/engine/plataformas.js, modelos em
// tools/relevo/pecas/plataformas.py): o beiral alto dos Telhados com as Regras de palco, Iara contra o monge ou a
// Destiny. Subir com o pulo duplo, pousar, lutar em cima, descer (↓ + pulo), cair pela borda, agarrar a beirada e subir,
// supremo em cima e a IA de nível 8 subindo atrás do rival.
// node tools/shot.mjs fase5:telhados out/fase5/telhados.png --cols 3   (fase5:telhados-2d: a reserva 2D)
const prelude = (stage, p2, cpu) => `
  GAME.start({ p1: 'tide', p2: '${p2}', stage: '${stage}', cpu: ${cpu ? "['aggressive', null], level: 8" : '[null, null]'}, skipIntro: true, seed: 7, fixtures: true });
  const M = GAME.G.M, [A, B] = M.fighters;
  GAME.run(30); HUD.ann.length = 0;
  M.propNextT = 1e9;
  A.hp = B.hp = 600;
  const P = M.pltS.list[0], TOP = P.y;
  const put = (F, x, top) => { F.x = x; F.y = top ? TOP : 0; F.pltG = F.y; F.vx = F.vy = 0; F.st = 'idle'; F.mv = null; F.anim = 'idle'; };
  const both = (ax, at, bx, bt) => { put(A, ax, at); put(B, bx, bt); A.face = ax < bx ? 1 : -1; B.face = -A.face; GAME.run(20); };
  const until = (type, max = 120, a = 0) => { for (let i = 0; i < max; i++) { GAME.run(1, a); if (M.events.some(e => e.type === type && e.slot === 0)) return true; } return false; };
`;
const telhados = `
    both(P.x0 + 120, false, P.x1 + 200, false); shot('a plataforma (topo a ' + (-TOP) + ')');
    GAME.run(2, IN.UP); GAME.run(14); shot('pulo: passa por baixo do topo (mão única)');
    GAME.run(2, IN.UP); GAME.run(8); shot('pulo duplo: atravessa');
    until('pltLand', 60); GAME.run(6); shot('pousou no topo');
    both(P.x0 + 110, true, P.x0 + 200, true); GAME.run(1, IN.HEAVY); GAME.run(9); shot('luta em cima: golpe');
    GAME.run(1, 0); B.st = 'block'; GAME.run(30); both(P.x0 + 110, true, P.x0 + 190, true); GAME.run(2, IN.SPECIAL | IN.DOWN); GAME.run(16); shot('gêiser da Iara no topo');
    both(P.x0 + 150, true, P.x1 + 260, false); GAME.run(1, IN.DOWN | IN.JUMP); GAME.run(8, IN.DOWN); shot('↓ + pulo: desce pelo topo');
    both(P.x1 - 40, true, P.x1 + 300, false); until('pltEdge', 60, IN.RIGHT); GAME.run(6); shot('saiu pela borda: cai');
    put(A, P.x1 + 22, false); A.y = TOP - 70; A.st = 'air'; A.anim = 'fall'; A.vy = 60; until('pltLedge', 60); GAME.run(10); shot('agarrou a beirada');
    GAME.run(8, IN.LEFT); shot('subindo da beirada');
    GAME.run(16); shot('de pé no topo');
`;
const ai = `
    put(B, P.x0 + 150, true); put(A, P.x1 + 300, false); GAME.run(10); shot('IA nível 8 embaixo, rival no topo');
    for (let i = 0; i < 900 && M.pltS.on[0] < 0; i++) { GAME.run(1); if (B.y > -10) { B.x = P.x0 + 150; B.y = TOP; B.pltG = TOP; B.st = 'idle'; } }
    GAME.run(4); shot('a IA subiu atrás');
    GAME.run(60); shot('luta em cima');
`;
const RIVAL = { telhados: 'monk' };
export default {
  // fase5:<id>-2d: a reserva 2D (o Relevo 3D desligado); fase5:<id>-ia: a IA de nível 8
  fase5: (id = 'telhados') => {
    const flat = id.endsWith('-2d'), isAi = id.endsWith('-ia');
    const stage = flat ? id.slice(0, -3) : isAi ? id.slice(0, -3) : id;
    return (flat ? 'if (typeof Settings !== "undefined") Settings.data.relevo = false;\n' : '') +
      prelude(stage, RIVAL[stage] || 'destiny', isAi) + (isAi ? ai : telhados);
  },
};
