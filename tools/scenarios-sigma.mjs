// Capturas de Sigma, a Própria Singularidade (motor 5.0 MoveGo, docs/singularidade/ficha-sigma.md). Casa: acrecao.
// uso: node tools/shot.mjs sgmPerto out/singularidade/sigma/perto.png --cols 3 --scale 1
//      node tools/shot.mjs sgmMecanica out/singularidade/sigma/mecanica.png --cols 3 --scale 0.5
const RESET = (foe = 'tide', stage = 'acrecao') => `
  const reset = (dist, b = '${foe}', st = '${stage}') => { GAME.reset('sigma', b, st); const [A, B] = GAME.G.M.fighters; A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1; GAME.run(14); HUD.ann.length = 0; return [A, B]; };
  const near = (A, z = 2.3, n = 1, bits = 0, dy = 110) => { for (let i = 0; i < n; i++) { Camera.over = { x: A.x + A.face * 36, y: A.y - dy, z, w: 1 }; GAME.run(1, typeof bits === 'function' ? bits(i) : bits); } };
  const free = () => { Camera.over = null; };
`;

export default {
  sgmPerto: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(440); near(A, 2.5, 40, 0, 114); shot('guarda');
    near(A, 2.5, 9, IN.RIGHT, 114); shot('andando');
    [A, B] = reset(440); near(A, 2.4, 1); startMove(GAME.G.M, A, 'SN', 0); near(A, 2.4, 12, 0, 110); shot('Micro-Singularidade');
    [A, B] = reset(440); near(A, 2.1, 1); startMove(GAME.G.M, A, 'HD', 0); near(A, 2.1, 14, 0, 110); shot('Dilatação Temporal');
    [A, B] = reset(340); near(A, 2.0, 1); startMove(GAME.G.M, A, 'SB', 0); near(A, 2.0, 13, 0, 110); Camera.x = A.x + A.face * 36; near(A, 2.0, 2, 0, 110); shot('Buraco Branco');
    [A, B] = reset(440); A.face = -1; near(A, 2.5, 25, 0, 114); shot('virado');
  `,
  sgmHud: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(360); startMove(GAME.G.M, A, 'SN', 0); GAME.run(34); startMove(GAME.G.M, A, 'SD', 0); GAME.run(16); startMove(GAME.G.M, A, 'HD', 0); GAME.run(16); HUD.ann.length = 0; shot('lado esquerdo: 2/2 + Domo');
    GAME.reset('${foe}', 'sigma', 'acrecao'); const [P, Q] = GAME.G.M.fighters; P.x = -180; Q.x = 180; GAME.run(14); startMove(GAME.G.M, Q, 'SN', 0); GAME.run(46); startMove(GAME.G.M, Q, 'SB', 0); GAME.run(15); HUD.ann.length = 0; shot('lado direito: Buraco Branco');
  `,
  sgmVitrine: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(380); near(A, 2.3, 40); shot('guarda');
    near(A, 2.3, 10, IN.RIGHT); shot('andando');
    [A, B] = reset(200); near(A, 2.3, 1, IN.LIGHT); near(A, 2.3, 5); shot(CHARS.sigma.moves.L1.name);
    [A, B] = reset(200); near(A, 2.0, 1, IN.HEAVY); near(A, 2.0, 14); shot(CHARS.sigma.moves.H.name);
    [A, B] = reset(240); near(A, 2.0, 1, IN.HEAVY | IN.RIGHT); near(A, 2.0, 14); shot(CHARS.sigma.moves.HF.name);
    [A, B] = reset(200); near(A, 2.0, 1, IN.KICK); near(A, 2.0, 8); shot(CHARS.sigma.moves.K.name);
  `,
  sgmMecanica: (foe = 'tide') => `${RESET(foe)}
    // 1) Micro-Singularidade + Lente Relativística na Lança de Fótons
    let [A, B] = reset(460); free();
    sgmSpawnOrb(GAME.G.M, A, 0, -112, 0, 0, 2, 1); GAME.run(8);
    startMove(GAME.G.M, A, 'SF', 0); GAME.run(22); shot('Lança congelada na singularidade');
    GAME.run(11); shot('Disparo em Lente Relativística');
    // 2) Domo Temporal congelando projétil rival + Inversão Causal
    GAME.reset('sigma', 'sigma', 'acrecao'); [A, B] = GAME.G.M.fighters; A.x = -210; B.x = 210; A.face = 1; B.face = -1; GAME.run(10); HUD.ann.length = 0;
    startMove(GAME.G.M, A, 'HD', 0); GAME.run(14);
    startMove(GAME.G.M, B, 'SF', 0); GAME.run(26); shot('Projétil rival dilatado no Domo');
    startMove(GAME.G.M, A, 'HB', 0); GAME.run(12); shot('Inversão Causal: devolvido!');
    // 3) Buraco Branco sobre Micro-Singularidade
    [A, B] = reset(360); sgmSpawnOrb(GAME.G.M, A, B.x - 20, -102, 0, 0, 2, 1); GAME.run(6);
    startMove(GAME.G.M, A, 'SB', 0); GAME.run(14); shot('Teleporte em Buraco Branco');
    // 4) Colapso Binário (duas singularidades fundindo)
    [A, B] = reset(260); sgmSpawnOrb(GAME.G.M, A, 40, -108, 120, 0, 2, 1); sgmSpawnOrb(GAME.G.M, A, 130, -108, -120, 0, 2, 1);
    GAME.run(20); shot('Colapso Binário!');
  `,
  sgmParado: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(460);
    for (let i = 0; i < 120; i++) { near(A, 2.2, 1); if (i % 10 === 0) shot('parado ' + i); }
  `,
  sgmMotor5: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(140); free(); GAME.run(1, 0, IN.HEAVY); GAME.run(16); shot('apanhando (pesado)');
    GAME.run(8); shot('apanhando (depois)');
    [A, B] = reset(140); GAME.run(1, IN.BLOCK, IN.HEAVY); for (let i = 0; i < 15; i++) GAME.run(1, IN.BLOCK, 0); shot('defendendo');
    [A, B] = reset(140); GAME.run(1, 0, IN.HEAVY | IN.DOWN); let k = 0; while (A.st !== 'down' && k++ < 60) GAME.run(1); GAME.run(3); shot('derrubado (fratura 5.0)');
    GAME.run(14); shot('caído'); while (A.st !== 'getup' && k++ < 120) GAME.run(1); GAME.run(8); shot('levantando (reencaixe)');
  `,
  sgmSupremo: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(200); A.meter = 100;
    GAME.run(1, IN.SUPER); GAME.run(22); shot('abertura Big Crunch');
    let k = 0; while (!GAME.G.M.cine && k++ < 120) GAME.run(1);
    for (const f of [32, 78, 108, 126, 176, 194, 212, 244, 258, 276]) {
      while (GAME.G.M.cine && GAME.G.M.cine.f < f) GAME.run(1);
      shot('cinemática ' + f);
    }
  `,
  sgmCombos: (foe = 'tide', which = 'LCF,LCU,LCB') => `${RESET(foe)}
    const FIRST = { LC: [IN.LIGHT, 0], LCF: [IN.LIGHT, 'F'], LCD: [IN.LIGHT, IN.DOWN], LCU: [IN.LIGHT, IN.UP], LCB: [IN.LIGHT, 'B'], KC: [IN.KICK, 0], KCF: [IN.KICK, 'F'], KCD: [IN.KICK, IN.DOWN], KCU: [IN.KICK, IN.UP], KCB: [IN.KICK, 'B'] };
    for (const fin of '${which}'.split(',')) {
      let [A, B] = reset(100); free();
      const [bit, d] = FIRST[fin], C = CHARS.sigma.moves;
      let t0 = -1;
      for (let i = 0; i < 220; i++) {
        const fwd = B.x >= A.x ? IN.RIGHT : IN.LEFT, back = fwd === IN.RIGHT ? IN.LEFT : IN.RIGHT;
        const dir = d === 'F' ? fwd : d === 'B' ? back : d;
        GAME.run(1, A.mv === fin ? 0 : dir | (i % 3 === 0 ? bit : 0));
        if (A.mv === fin && t0 < 0) t0 = i;
        if (t0 >= 0) { const k = i - t0; if ([4, 14, 24, 30].includes(k)) shot(C[fin].name + ' ' + k); if (k > 34) break; }
      }
    }
  `,
  // silhueta em palco claro (temple/neve) e escuro (lava e acrecao)
  sgmSilhueta: () => `${RESET('tide', 'temple')}
    let [A, B] = reset(320, 'tide', 'temple'); free(); GAME.run(24); shot('palco claro: neve (temple)');
    [A, B] = reset(320, 'tide', 'lava'); free(); GAME.run(24); shot('palco escuro: lava');
    [A, B] = reset(320, 'tide', 'acrecao'); free(); GAME.run(24); shot('casa: disco de acreção');
  `,
  // KO com fratura de fase 5.0 (sem barras pretas) e reencaixe instantâneo no Round 2
  sgmKo: (foe = 'kane') => `${RESET(foe, 'acrecao')}
    let [A, B] = reset(140, '${foe}', 'acrecao'); free(); A.hp = 10;
    startMove(GAME.G.M, B, 'H', 0);
    let k = 0; while (A.st !== 'koDown' && k++ < 60) GAME.run(1);
    GAME.run(4); shot('KO fratura 5.0 (q4)');
    GAME.run(14); shot('KO no chão (q18)');
    GAME.run(22); shot('KO assentado (q40)');
    k = 0; while (GAME.G.M.round < 2 && k++ < 260) GAME.run(1);
    shot('Round 2 quadro 0 (reencaixado)');
  `,
  // seleção real: aba COSMOS (com selo 5.0 âmbar #ffb347) e aba TODOS com Sigma em destaque
  sgmSelecao: () => `
    GAME.screen('select', { mode: 'cpu' }); GAME.frames(60);
    SelectScreen.tab = 'cosmos'; SelectScreen.cursor[0] = ROSTER_ORDER.indexOf('sigma'); GAME.frames(110);
    shot('aba COSMOS · Sigma (selo 5.0)');
    SelectScreen.tab = 'all'; SelectScreen.cursor[0] = ROSTER_ORDER.indexOf('sigma'); GAME.frames(90);
    shot('aba TODOS · Sigma em destaque');
  `,
};
