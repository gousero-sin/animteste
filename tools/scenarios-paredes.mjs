// Paredes vivas (F2 do update de cenários): capturas das paredes por material, nos três estados, e dos 13 cenários.
// uso: node tools/shot.mjs paredesTour out/paredes/depois.png --cols 4
//      node tools/shot.mjs paredesMat out/paredes/materiais.png --cols 3
//      node tools/shot.mjs paredesLuta:temple out/paredes/luta-templo.png --cols 3
// câmera de perto que mostra ~190 unidades da face (a luta mostra ~85): metade da vista em unidades do mundo
const PAREDE_X = `const paredeX = (s, z) => s * (WALL_FACE + 190 - Display.W / (Display.H / 520 * z) / 2);`;
const IDS = ['temple', 'storm', 'lava', 'necropole', 'abismo', 'beco', 'acrecao', 'lunar', 'conves', 'recife', 'quebramar', 'santuario', 'lux'];

export default {
  // cada cenário colado na parede direita (lutadores perto dela); com estado > 0 a parede avança antes da captura.
  // antes = 1: cada cenário sai duas vezes, com a parede de antes (a guardada pelo Bastidor) e com a nova
  paredesTour: (estado = '0', lista = IDS.join(','), antes = '0') => `
    const off = id => {
      const st = STAGES[id];
      if (!st.basWall0) return false;
      WALL_ART[id] = st.wall = st.basWall0.wall; st.wallEdge = st.basWall0.edge; st.wallMat = null; basLive(st, null);
      return true;
    };
    for (const id of '${lista}'.split(',')) for (const pass of ('${antes}' === '1' ? ['antes', 'depois'] : ['depois'])) {
      if (pass === 'antes' && !off(id)) continue;
      if (pass === 'depois' && '${antes}' === '1' && PAREDES_PALCO[id]) extendStage(id, { walls: PAREDES_PALCO[id] });
      GAME.start({ p1: 'ronin', p2: 'monk', stage: id, cpu: [null, null], skipIntro: true, seed: 7 });
      HUD.ann.length = 0;
      const [A, B] = GAME.G.M.fighters;
      A.x = 700; B.x = 930; GAME.run(120); HUD.ann.length = 0;
      const n = Number('${estado}');
      if (n > 0 && typeof Paredes !== 'undefined') { Paredes.setState(1, n); Paredes.setState(-1, n); }
      GAME.run(4); HUD.ann.length = 0;
      shot(STAGES[id].name + (pass === 'antes' ? ' · antes' : STAGES[id].wallMat ? ' · ' + STAGES[id].wallMat + ' ' + Paredes.stateOf(1) : ' · sem parede viva'));
    }
  `,
  // as duas paredes de perto: lutadores colados em cada uma (lado = -1 esquerda, 1 direita)
  paredesPerto: (lista = IDS.join(','), estado = '0') => `
    for (const id of '${lista}'.split(',')) for (const s of [-1, 1]) {
      GAME.start({ p1: 'ronin', p2: 'monk', stage: id, cpu: [null, null], skipIntro: true, seed: 7 });
      const [A, B] = GAME.G.M.fighters;
      A.x = s * 700; B.x = s * 940; GAME.run(50);
      const n = Number('${estado}');
      if (n > 0 && typeof Paredes !== 'undefined') { Paredes.setState(1, n); Paredes.setState(-1, n); }
      GAME.run(4); HUD.ann.length = 0;
      shot(STAGES[id].name + (s < 0 ? ' · esquerda' : ' · direita'));
    }
  `,
  // cada material da biblioteca nos três estados, de perto (câmera presa na parede direita), num cenário de tinta fria
  paredesMat: (lista = 'stone,rock,wood,metal,glass,paper,brick,bamboo,tile', stage = 'temple', z = '1.15') => `${PAREDE_X}
    for (const mat of '${lista}'.split(',')) {
      GAME.start({ p1: 'ronin', p2: 'monk', stage: '${stage}', cpu: [null, null], skipIntro: true, seed: 7 });
      Paredes.preview('${stage}', mat);
      const [A, B] = GAME.G.M.fighters;
      A.x = 420; B.x = 820; GAME.run(20);
      Camera.over = { x: paredeX(1, Number('${z}')), y: -160, z: Number('${z}'), w: 1 };
      GAME.run(60);
      for (let n = 0; n < 3; n++) { Paredes.setState(1, n); Paredes.setState(-1, n); GAME.run(2); HUD.ann.length = 0; shot(mat + ' · estado ' + n); }
    }
    Paredes.preview(null);
  `,
  // a parede de cada cenário de perto (câmera presa nela), nos estados pedidos (ex.: 0,2), dos dois lados
  paredesZoom: (lista = IDS.join(','), estados = '0,2', z = '1.3', lados = '-1,1') => `${PAREDE_X}
    for (const id of '${lista}'.split(',')) for (const s of '${lados}'.split(',').map(Number)) {
      GAME.start({ p1: 'ronin', p2: 'monk', stage: id, cpu: [null, null], skipIntro: true, seed: 7 });
      const [A, B] = GAME.G.M.fighters;
      A.x = s * 380; B.x = s * 700; GAME.run(20);
      Camera.over = { x: paredeX(s, Number('${z}')), y: -200, z: Number('${z}'), w: 1 };
      GAME.run(60);
      for (const n of '${estados}'.split(',').map(Number)) { Paredes.setState(s, n); GAME.run(2); HUD.ann.length = 0; shot(STAGES[id].name + ' · ' + (s < 0 ? 'esq' : 'dir') + ' · ' + (STAGES[id].wallMat || '-') + ' ' + n); }
    }
  `,
  // luta de verdade: arremessos contra a parede direita até rachar tudo, e as partículas no meio do impacto
  paredesLuta: (stage = 'temple', p1 = 'ronin', p2 = 'monk') => `
    GAME.start({ p1: '${p1}', p2: '${p2}', stage: '${stage}', cpu: [null, null], skipIntro: true, seed: 7 });
    const M = GAME.G.M, [A, B] = M.fighters;
    A.x = 620; B.x = 860; GAME.run(30); HUD.ann.length = 0;
    shot('inteira');
    const bater = () => {
      B.x = 900; B.y = -120; B.vx = 1500; B.vy = -200; B.wb = true; B.wbUsed = false; B.st = 'juggle'; B.stunT = 40;
      GAME.run(1);
    };
    bater(); GAME.run(3); shot('impacto +4 (' + Paredes.stateOf(1) + ')');
    GAME.run(10); shot('impacto +14');
    for (let i = 0; i < 6; i++) { GAME.run(60); B.hp = B.hpMax; bater(); }
    GAME.run(5); shot('depois de 7 quiques (' + Paredes.stateOf(1) + ')');
    GAME.run(40); A.x = 640; B.x = 900; A.vx = B.vx = 0; GAME.run(60); HUD.ann.length = 0; shot('assentou (' + Paredes.stateOf(1) + ')');
    Paredes.onEvent({ type: 'superFlash', slot: 0, x: A.x, y: 0 }, GAME.G, '${stage}'); GAME.run(5); shot('supremo: tremor e brilho');
    GAME.run(25); shot('supremo: pó caindo');
    GAME.run(40); HUD.ann.length = 0; shot('depois');
  `,
};
