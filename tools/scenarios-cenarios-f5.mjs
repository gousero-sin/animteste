// Capturas dos cenários novos da F5 (docs/cenarios-update/plano.md §6): Mercado Noturno e Telhados da Cidade Proibida.
// node tools/shot.mjs mercado out/mercado/folha.png --cols 3     (idem telhados; refCenarios compara com os antigos)
// Cada um tira: parado, luta no meio, golpe forte, KO, supremo e a seleção de cenário.

// roteiro comum: o cenário entra pelo id; `extra` roda depois de cada fase (para ler o estado da vista no rótulo)
const f5Roteiro = (stage, p1 = 'ronin', p2 = 'monk') => `
  GAME.start({ p1: '${p1}', p2: '${p2}', stage: '${stage}', cpu: [null, null], skipIntro: true, seed: 7 });
  const st = GAME.G.stage, M = GAME.G.M, [A, B] = M.fighters;
  GAME.run(60); HUD.ann.length = 0;
  shot('parado');
  A.x = -760; B.x = 760; GAME.run(50); HUD.ann.length = 0; shot('plano aberto');
  // luta no meio: golpes de verdade
  A.x = -70; B.x = 70; B.hp = B.hpMax = 9000; GAME.run(20);
  const combo = [IN.HEAVY, IN.KICK, IN.HEAVY | IN.RIGHT, IN.KICK | IN.DOWN];
  for (let r = 0; r < 2; r++) for (const b of combo) { GAME.run(1, b); GAME.run(20); B.x = A.x + 90; }
  HUD.ann.length = 0; shot('luta no meio');
  // golpe forte: o evento de um golpe grande no meio da arena, como a simulação manda
  A.x = -120; B.x = 40; GAME.run(10);
  st.onEvent({ type: 'hit', big: 2, px: 30, py: -120, x: A.x, y: 0, dir: 1 }, GAME.G);
  st.onEvent({ type: 'groundBounce', x: 60, y: 0, v: 1500 }, GAME.G);
  GAME.run(5); HUD.ann.length = 0; shot('golpe forte +5');
  GAME.run(18); shot('golpe forte +23');
  // supremo: barra cheia e o botão
  GAME.run(40); A.x = -200; B.x = 100; A.meter = 100; GAME.run(20); HUD.ann.length = 0;
  GAME.run(1, IN.SUPER); GAME.run(14); shot('supremo +14');
  let n = 0; while (M.cine && n++ < 400) GAME.run(1);
  GAME.run(6); HUD.ann.length = 0; shot('fim do supremo +6');
  GAME.run(40); shot('fim do supremo +46');
  // nocaute de verdade
  GAME.run(80); A.x = -70; B.x = 70; GAME.run(10);
  B.hp = 1; GAME.run(1, IN.HEAVY);
  n = 0; while (B.hp > 0 && n++ < 40) GAME.run(1);
  GAME.run(4); shot('KO +4');
  GAME.run(20); shot('KO +24');
  GAME.run(50); shot('KO +74');
  ${stage === 'telhados' ? "Alvorada.fixed = 0.95; GAME.run(3); shot('crepúsculo (k 0,95)'); Alvorada.fixed = null;" : ''}
  GAME.screen('stage', { mode: 'cpu', pick: ['ronin', 'monk'] }); GAME.frames(2);
  while (STAGE_ORDER[StageScreen.sel] !== '${stage}') { StageScreen.sel = (StageScreen.sel + 1) % STAGE_ORDER.length; GAME.frames(1); }
  GAME.frames(6); shot('seleção de cenário');
`;

// dois quadros grandes para olhar detalhe: plano aberto e colado no meio (node tools/shot.mjs f5Perto:mercado x.png --cols 1 --scale 1)
const f5Perto = (stage, abre = '760') => `
  GAME.start({ p1: 'ronin', p2: 'monk', stage: '${stage}', cpu: [null, null], skipIntro: true, seed: 7 });
  const st = GAME.G.stage, [A, B] = GAME.G.M.fighters;
  A.x = -${abre}; B.x = ${abre}; GAME.run(90); HUD.ann.length = 0; shot('plano aberto');
  A.x = -150; B.x = 150; GAME.run(60); HUD.ann.length = 0; shot('perto');
  if (typeof Alvorada !== 'undefined' && '${stage}' === 'telhados') {
    A.x = -560; B.x = 300; GAME.run(30); st.onEvent({ type: 'hit', big: 2, px: -560, py: -180, x: A.x, y: 0, dir: -1 }, GAME.G);
    Alvorada.fixed = 0.55; GAME.run(8); HUD.ann.length = 0; shot('meio do entardecer, gongo tocando');
    Alvorada.fixed = 1; A.x = -150; B.x = 150; GAME.run(30); HUD.ann.length = 0; shot('crepúsculo (k 1)'); Alvorada.fixed = null;
  }
`;

export default {
  f5Perto: (stage, abre) => f5Perto(stage, abre),
  refCenarios: `
    for (const st of ['beco', 'temple', 'conves', 'necropole']) {
      GAME.start({ p1: 'ronin', p2: 'monk', stage: st, cpu: [null, null], skipIntro: true, seed: 7 });
      GAME.run(60); HUD.ann.length = 0; shot(st);
    }
  `,
  mercado: (p1, p2) => f5Roteiro('mercado', p1, p2),
  telhados: (p1, p2) => f5Roteiro('telhados', p1, p2),
};
