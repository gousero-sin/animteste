// Capturas do Yǒng, o Soldado de Terracota (motor 5.0, docs/terracota/ficha-yong.md). Cenário de casa: necrópole.
// uso: node tools/shot.mjs yongPerto out/terracota/yong/perto.png --cols 3 --scale 1
//      node tools/shot.mjs yongPecas:tide out/terracota/yong/pecas.png --cols 4 --scale 0.5
const RESET = (foe = 'tide', stage = 'necropole') => `
  const reset = (dist, b = '${foe}') => { GAME.reset('yong', b, '${stage}'); const [A, B] = GAME.G.M.fighters; A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1; GAME.run(14); HUD.ann.length = 0; return [A, B]; };
  const near = (A, z = 2.3, n = 1, bits = 0, dy = 105) => { for (let i = 0; i < n; i++) { Camera.over = { x: A.x + A.face * 40, y: A.y - dy, z, w: 1 }; GAME.run(1, typeof bits === 'function' ? bits(i) : bits); } };
  const free = () => { Camera.over = null; };
`;
// o golpe de id começa já (sem depender da entrada), e roda n quadros
const MOVE = `
  const go = (A, id) => { const M = GAME.G.M; startMove(M, A, id, 0); };
`;

export default {
  // de muito perto: o corpo, a roupa, a saia e as peças (guarda, de lado, de costas, sem braço, sem cabeça)
  yongPerto: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(420); near(A, 2.6, 40, 0, 110); shot('guarda');
    near(A, 2.6, 8, IN.RIGHT, 110); shot('andando');
    [A, B] = reset(420); A.yngCrack = [2, 3, 3]; A.hp = 300; near(A, 2.6, 30, 0, 110); shot('rachado (vida 30%)');
    [A, B] = reset(420); near(A, 2.4, 1); startMove(GAME.G.M, A, 'SN', 0); near(A, 2.4, 40, 0, 100); shot('sem o braço da frente');
    [A, B] = reset(420); near(A, 2.4, 1); startMove(GAME.G.M, A, 'SD', 0); near(A, 2.4, 50, 0, 100); shot('sem a cabeça');
    [A, B] = reset(420); A.face = -1; near(A, 2.6, 30, 0, 110); shot('virado');
  `,
  // o HUD da Integridade (as três plaquinhas) com peças fora e rachadas, nos dois lados
  yongHud: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(300); A.yngCrack = [1, 3, 2]; GAME.run(1, IN.SPECIAL); GAME.run(30); HUD.ann.length = 0; shot('braço fora, rachaduras 1/3/2');
    GAME.reset('${foe}', 'yong', 'necropole'); const [P, Q] = GAME.G.M.fighters; P.x = -150; Q.x = 150; GAME.run(14); Q.yngCrack = [3, 0, 1]; GAME.run(1, 0, IN.SPECIAL | IN.DOWN); GAME.run(30); HUD.ann.length = 0; shot('lado direito: sem a cabeça');
  `,
  // a vitrine no cenário de casa
  yongVitrine: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(380); near(A, 2.3, 40); shot('guarda');
    near(A, 2.3, 10, IN.RIGHT); shot('andando');
    [A, B] = reset(200); near(A, 2.3, 1, IN.LIGHT); near(A, 2.3, 6); shot(CHARS.yong.moves.L1.name);
    [A, B] = reset(200); near(A, 2.0, 1, IN.HEAVY); near(A, 2.0, 15); shot(CHARS.yong.moves.H.name);
    [A, B] = reset(240); near(A, 2.0, 1, IN.SPECIAL | IN.RIGHT); near(A, 2.0, 12); shot(CHARS.yong.moves.SF.name);
    [A, B] = reset(200); near(A, 2.0, 1, IN.KICK); near(A, 2.0, 9); shot(CHARS.yong.moves.K.name);
  `,
  // as peças: lançar, no chão, chutada pelo rival, a volta pelas costas do rival
  yongPecas: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(360); GAME.run(1, IN.SPECIAL); GAME.run(13); shot('lança o punho');
    GAME.run(8); shot('acertou e quica');
    GAME.run(40); shot('no chão');
    [A, B] = reset(300); GAME.run(1, IN.SPECIAL | IN.UP); GAME.run(34); shot('morteiro caindo');
    [A, B] = reset(320); GAME.run(1, IN.SPECIAL | IN.DOWN); GAME.run(18); shot('cabeça rolante');
    GAME.run(40); shot('cabeça no chão');
    // o rival chuta a peça caída
    [A, B] = reset(260); B.x = 260; GAME.run(1, IN.SPECIAL); GAME.run(60);
    { const W = MoveGoWorld.adopt(A.yngW, 7, 4); B.x = W.bget(1, 0) + 50; B.face = -1; }
    GAME.run(2); GAME.run(1, 0, IN.KICK | IN.LEFT); GAME.run(5, 0, 0); shot('o rival chuta o braço'); GAME.run(10); shot('braço chutado voando');
    // o braço atrás do rival e o Chamado pelas costas
    [A, B] = reset(240); A.x = -300; B.x = -120; GAME.run(1, IN.SPECIAL | IN.UP); GAME.run(60); B.x = -60; B.face = -1; A.x = -300; GAME.run(4);
    GAME.run(1, IN.SPECIAL | IN.LEFT); GAME.run(10); shot('Chamado: volta pelas costas'); GAME.run(4); shot('acerta e puxa'); GAME.run(10); shot('encaixou');
  `,
  // parado (120 quadros)
  yongParado: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(460);
    for (let i = 0; i < 120; i++) { near(A, 2.2, 1); if (i % 10 === 0) shot('parado ' + i); }
  `,
  // motor 5.0: apanhando e defendendo
  yongMotor5: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(140); free(); GAME.run(1, 0, IN.HEAVY); GAME.run(18); shot('apanhando (pesado)');
    GAME.run(8); shot('apanhando (depois)');
    [A, B] = reset(140); GAME.run(1, IN.BLOCK, IN.HEAVY); for (let i = 0; i < 16; i++) GAME.run(1, IN.BLOCK, 0); shot('defendendo');
    [A, B] = reset(140); GAME.run(1, 0, IN.HEAVY | IN.DOWN); let k = 0; while (A.st !== 'down' && k++ < 60) GAME.run(1); GAME.run(3); shot('derrubado: desmonta');
    GAME.run(14); shot('caído: as peças rolam'); while (A.st !== 'getup' && k++ < 120) GAME.run(1); GAME.run(8); shot('levantando: remonta'); GAME.run(20); shot('inteiro de novo');
  `,
  // o supremo
  yongSupremo: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(220); A.meter = 100;
    GAME.run(1, IN.SUPER); GAME.run(24); shot('supremo: o pé abre a cova');
    let k = 0; while (!GAME.G.M.cine && k++ < 120) GAME.run(1);
    for (const f of [26, 54, 84, 112, 150, 186, 212, 240, 262, 284]) { while (GAME.G.M.cine && GAME.G.M.cine.f < f) GAME.run(1); shot('cinemática ' + f); }
  `,
  // nocaute: o corpo se desmonta e a brasa apaga
  yongKo: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(140); A.hp = 20; A.x = 200; B.x = 340;
    GAME.run(1, 0, IN.HEAVY);
    for (let i = 0; i < 150; i++) {
      Camera.over = { x: A.x, y: -90, z: 1.5, w: 1 }; GAME.run(1); HUD.ann.length = 0;
      if (i % 12 === 0 && i >= 12) shot('nocaute ' + i + (A.st === 'koDown' ? ' (desmontado)' : ''));
    }
  `,
  // três combos fluidos (as peças): Vanguarda, Morteiro no Toco, Cabeça e Salto
  yongCombos: (foe = 'tide', which = 'LCF,LCU,KCB') => `${RESET(foe)}
    const FIRST = { LC: [IN.LIGHT, 0], LCF: [IN.LIGHT, 'F'], LCD: [IN.LIGHT, IN.DOWN], LCU: [IN.LIGHT, IN.UP], LCB: [IN.LIGHT, 'B'], KC: [IN.KICK, 0], KCF: [IN.KICK, 'F'], KCD: [IN.KICK, IN.DOWN], KCU: [IN.KICK, IN.UP], KCB: [IN.KICK, 'B'] };
    for (const fin of '${which}'.split(',')) {
      let [A, B] = reset(100); free();
      const [bit, d] = FIRST[fin], C = CHARS.yong.moves;
      let t0 = -1;
      for (let i = 0; i < 220; i++) {
        const fwd = B.x >= A.x ? IN.RIGHT : IN.LEFT, back = fwd === IN.RIGHT ? IN.LEFT : IN.RIGHT;
        const dir = d === 'F' ? fwd : d === 'B' ? back : d;
        GAME.run(1, A.mv === fin ? 0 : dir | (i % 3 === 0 ? bit : 0));
        if (A.mv === fin && t0 < 0) t0 = i;
        if (t0 >= 0) { const k = i - t0; if ([4, 14, 26, 34, 44].includes(k)) shot(C[fin].name + ' ' + k); if (k > 46) break; }
      }
    }
  `,
};
