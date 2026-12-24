// Capturas dos itens do cenário na mão (src/engine/itens.js, src/fx/props.js): pegar e cada uso do cenário.
// node tools/shot.mjs itens:temple out/itens/temple-motor3.png --motor 3 --cols 4
// node tools/shot.mjs itensToque:storm out/itens/toque.png --portrait --cols 2
// O cenário escolhe, para cada uso que o cenário tem (golpe, arremesso, escudo, armadilha), o prop desse uso e o põe no
// pé do jogador 1. O jogador 1 pega com ↓ + Defesa e usa com Pesado; o jogador 2 apanha, defende ou pisa na armadilha.
const prelude = (stage, p1, p2) => `
  GAME.start({ p1: '${p1}', p2: '${p2}', stage: '${stage}', cpu: [null, null], skipIntro: true, seed: 7, items: true });
  const M = GAME.G.M, [A, B] = M.fighters;
  GAME.run(30); HUD.ann.length = 0;
  M.propNextT = 1e9;
  const list = STAGE_PROPS['${stage}'];
  // põe o prop do uso pedido no chão, colado no pé do jogador 1, e afasta o rival
  const spawn = use => {
    const idx = list.findIndex(p => p.use === use);
    if (idx < 0) return null;
    M.props = []; M.projectiles = [];
    A.hp = B.hp = Math.max(A.hp, B.hp, 600);
    A.x = -300; B.x = 160; A.vx = B.vx = 0;
    const pr = prpSpawnOne(M, -270, idx);
    pr.age = 40;
    GAME.run(24); HUD.ann.length = 0;
    return pr;
  };
  // roda até sair um evento (ou max quadros); devolve se saiu
  const until = (type, a, b, max = 60) => {
    for (let i = 0; i < max; i++) {
      GAME.run(1, typeof a === 'function' ? a(i) : a, typeof b === 'function' ? b(i) : b);
      if (M.events.some(e => e.type === type)) return true;
    }
    return false;
  };
  const pick = (pr, label) => {
    shot(label + ': ' + pr.kind + ' no chão (' + pr.itmUse + ')');
    GAME.run(1, IN.DOWN | IN.BLOCK); GAME.run(6);
    shot('pegando (↓ + Defesa)');
    GAME.run(16); HUD.ann.length = 0;
  };
`;

const uses = `
  let pr;
  if ((pr = spawn('swing'))) {
    pick(pr, 'golpe');
    shot('na mão: ' + pr.kind);
    B.x = A.x + 200;
    until('itmSwing', i => (i === 0 ? IN.HEAVY : 0), 0, 20); GAME.run(2);
    shot('Pesado: golpe com rastro, ' + pr.itmUses + ' usos restantes');
    GAME.run(40); HUD.ann.length = 0; B.x = A.x + 200;
    until('itmSwing', i => (i === 0 ? IN.HEAVY | IN.UP : 0), 0, 24); GAME.run(1);
    shot('↑ + Pesado: golpe forte');
    GAME.run(40); B.x = A.x + 200;
    for (let k = 0; k < 5 && !pr.dead; k++) { GAME.run(1, IN.HEAVY); GAME.run(34); B.x = A.x + 200; }
    GAME.run(2);
    shot('golpes acabaram: o item quebrou');
  }
  if ((pr = spawn('throw'))) {
    pick(pr, 'arremesso');
    B.x = A.x + 430;
    GAME.run(1, IN.HEAVY); GAME.run(9);
    shot('arremesso: soltando');
    GAME.run(6);
    shot('no ar');
    until('prpBreak', 0, 0, 40); GAME.run(2);
    shot('acertou e quebrou');
  }
  if ((pr = spawn('shield'))) {
    pick(pr, 'escudo');
    GAME.run(4, IN.BLOCK);
    shot('escudo erguido (Defesa)');
    B.x = A.x + 110;
    until('itmGuard', IN.BLOCK, i => (i === 0 ? IN.HEAVY : 0), 40); GAME.run(1, IN.BLOCK);
    shot('defesa com escudo: sem raspão');
    GAME.run(40, IN.BLOCK);
  }
  if ((pr = spawn('trap'))) {
    pick(pr, 'armadilha');
    B.x = A.x + 430;
    GAME.run(1, IN.HEAVY); GAME.run(16);
    shot('armadilha armada no chão (' + pr.itmTrap + ')');
    A.x = pr.x - 220; B.x = pr.x + 70; GAME.run(20);
    shot('o rival em cima da armadilha');
    until('itmBoom', 0, i => (i === 0 ? IN.LIGHT : 0), 30); GAME.run(3);
    shot(pr.itmTrap === 'fire' ? 'pegou fogo' : 'explodiu');
    GAME.run(24);
    shot(pr.itmTrap === 'fire' ? 'chão queimando' : 'depois da explosão');
  }
`;

export default {
  // pegar e cada uso do cenário (motor de vista com --motor)
  itens: (stage = 'temple', p1 = 'monk', p2 = 'tide') => prelude(stage, p1, p2) + uses,
  // retrato com toque: o botão de contexto PEGAR com prop no pé e SOLTAR com item na mão
  itensToque: (stage = 'storm', p1 = 'monk', p2 = 'tide') => prelude(stage, p1, p2) + `
    const pr = spawn('swing') || spawn('throw');
    Touch.update();
    shot('toque: botão PEGAR com prop no pé');
    GAME.run(1, IN.DOWN | IN.BLOCK); GAME.run(24);
    Touch.update();
    shot('toque: SOLTAR com ' + pr.kind + ' na mão');
  `,
};
