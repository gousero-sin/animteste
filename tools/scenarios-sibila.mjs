// Capturas de Sibila, o Oráculo dos Hábitos (motor 5.0, docs/fenomenos/ficha-sibila.md). Cenário de casa: santuario.
// uso: node tools/shot.mjs sblPerto out/fenomenos/sibila/perto.png --cols 3
//      node tools/shot.mjs sblCarta:ronin out/fenomenos/sibila/carta.png --cols 3 --scale 0.7
const RESET = (foe = 'tide', stage = 'santuario') => `
  const reset = (dist, b = '${foe}', st = '${stage}') => { GAME.reset('sibila', b, st); const [A, B] = GAME.G.M.fighters; A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1; GAME.run(14); HUD.ann.length = 0; return [A, B]; };
  const near = (A, z = 2.3, n = 1, bits = 0, dy = 115) => { for (let i = 0; i < n; i++) { Camera.over = { x: A.x + A.face * 40, y: A.y - dy, z, w: 1 }; GAME.run(1, typeof bits === 'function' ? bits(i) : bits); } };
  const free = () => { Camera.over = null; };
  // ensina o Caderno: o rival faz a mesma coisa várias vezes, de longe
  const teach = (bit, n = 5, gap = 44) => { for (let i = 0; i < n; i++) { GAME.run(1, 0, bit); GAME.run(gap); } HUD.ann.length = 0; };
  // põe um hábito pronto (sem jogar), para ver cada carta
  const habit = (A, sym, w = 6, reads = 2) => { A.sblN.fill(0); A.sblK.fill(0); const r = [0, sblRow2(A), sblRow3(A)].filter(q => q >= 0); for (const q of r) { A.sblN[q * 8 + sym] = w; A.sblK[q] = 6; } A.sblReads = reads; sblPredict(A); };
`;

export default {
  // de muito perto: máscara, casaco, cartas (guarda, andando, recuando, virada, selando)
  sblPerto: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(460); near(A, 2.3, 40, 0, 100); shot('guarda');
    near(A, 2.3, 12, IN.RIGHT, 100); shot('andando');
    near(A, 2.3, 12, IN.LEFT, 100); shot('recuando');
    [A, B] = reset(460); A.x = 100; B.x = -300; near(A, 2.3, 30, 0, 100); shot('virada');
    [A, B] = reset(460); near(A, 2.2, 1, IN.SPECIAL | IN.LEFT); near(A, 2.2, 7, 0, 105); shot('riscar');
    [A, B] = reset(460); near(A, 2.2, 1, IN.SPECIAL | IN.DOWN); near(A, 2.2, 8, 0, 105); shot('selar');
  `,
  // a cabeça bem de perto, dos dois lados e apanhando
  sblCabeca: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(460); near(A, 5, 40, 0, 178); shot('cabeça');
    [A, B] = reset(120); GAME.run(1, 0, IN.HEAVY); near(A, 4, 20, 0, 160); shot('apanhando');
    GAME.reset('${foe}', 'sibila', 'santuario'); const [P, Q] = GAME.G.M.fighters; P.x = -230; Q.x = 230; GAME.run(30);
    for (let i = 0; i < 10; i++) { Camera.over = { x: Q.x - 40, y: -178, z: 5, w: 1 }; GAME.run(1); } shot('virada para a esquerda');
  `,
  // a vitrine no cenário de casa: guarda, andar e os golpes de base
  sblVitrine: (foe = 'tide') => `${RESET(foe)}
    const C = CHARS.sibila.moves;
    let [A, B] = reset(380); near(A, 2.0, 40); shot('guarda');
    for (const [id, bits, d] of [['L1', IN.LIGHT, 150], ['L2', IN.LIGHT | IN.RIGHT, 170], ['H', IN.HEAVY, 190], ['HF', IN.HEAVY | IN.RIGHT, 230], ['HU', IN.HEAVY | IN.UP, 170], ['K', IN.KICK, 170], ['KF', IN.KICK | IN.RIGHT, 220], ['KD', IN.KICK | IN.DOWN, 190], ['HD', IN.HEAVY | IN.DOWN, 220], ['SN', IN.SPECIAL, 320], ['SF', IN.SPECIAL | IN.RIGHT, 260], ['SU', IN.SPECIAL | IN.UP, 200]]) {
      [A, B] = reset(d); near(A, 1.8, 1, bits, 100); const f = C[A.mv] && C[A.mv].hits && C[A.mv].hits[0] ? C[A.mv].hits[0].f : 14;
      let k = 0; while (A.st === 'attack' && A.mf < f && k++ < 60) near(A, 1.8, 1, 0, 100); near(A, 1.8, 1, 0, 100); shot(id + ' ' + (C[A.mv] ? C[A.mv].name : '-'));
    }
  `,
  // a carta prevista: aprende, mostra, sela, acerta, rasga, risca
  sblCarta: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(420); free(); GAME.run(20); shot('sem hábito: nada em cima do rival');
    teach(IN.LIGHT, 5); shot('aprendeu o leve');
    A.sblReads = 1; GAME.run(1, IN.SPECIAL | IN.DOWN); GAME.run(12); shot('selada');
    GAME.run(30, 0, 0); GAME.run(1, 0, IN.LIGHT); GAME.run(3); shot('Previsto'); GAME.run(8); shot('Previsto +8'); GAME.run(14); shot('Previsto +22');
    [A, B] = reset(420); teach(IN.LIGHT, 5); GAME.run(1, IN.SPECIAL | IN.DOWN); GAME.run(40); GAME.run(1, 0, IN.KICK); GAME.run(5); shot('Contradição: a carta rasga'); GAME.run(12); shot('Contradição +12');
    [A, B] = reset(420); teach(IN.LIGHT, 5); GAME.run(1, IN.SPECIAL | IN.LEFT); GAME.run(12); shot('Riscar do Caderno');
  `,
  // as oito cartas, uma por uma, em cima do rival
  sblOito: (foe = 'tide', stage = 'santuario') => `${RESET(foe, stage)}
    for (let s = 0; s < 8; s++) { let [A, B] = reset(360); free(); habit(A, s, 2 + s * 2, s % 4); GAME.run(26); HUD.ann.length = 0; shot(['leve', 'pesado', 'chute', 'especial', 'pulo', 'guarda', 'avanço', 'recuo'][s]); }
  `,
  // o HUD nos dois lados
  sblHud: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(300); GAME.run(20); HUD.ann.length = 0; shot('vazio');
    habit(A, 0, 6, 2); GAME.run(20); HUD.ann.length = 0; shot('2 Leituras e um leve');
    habit(A, 0, 6, 3); GAME.run(1, IN.SPECIAL | IN.DOWN); GAME.run(20); HUD.ann.length = 0; shot('selada');
    GAME.reset('${foe}', 'sibila', 'santuario'); const [P, Q] = GAME.G.M.fighters; P.x = -150; Q.x = 150; GAME.run(14); habit(Q, 4, 6, 3); GAME.run(20); HUD.ann.length = 0; shot('lado direito');
  `,
  sblPulo: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(460); free(); GAME.run(1, IN.UP | IN.RIGHT); GAME.run(6); shot('sobe'); GAME.run(12); shot('ápice'); GAME.run(12); shot('desce'); GAME.run(8); shot('pousa');
    [A, B] = reset(240); GAME.run(1, IN.UP | IN.RIGHT); GAME.run(16); GAME.run(1, IN.HEAVY); GAME.run(9); shot('aéreo pesado');
    [A, B] = reset(240); GAME.run(1, IN.UP | IN.RIGHT); GAME.run(16); GAME.run(1, IN.SPECIAL); GAME.run(9); shot('aéreo especial');
  `,
  sblParado: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(460);
    for (let i = 0; i < 240; i++) { near(A, 2.2, 1); if (i % 20 === 0) shot('parada ' + i); }
  `,
  sblMotor5: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(140); free(); GAME.run(1, 0, IN.HEAVY); GAME.run(18); shot('apanhando (pesado)');
    GAME.run(8); shot('apanhando (depois)');
    [A, B] = reset(140); GAME.run(1, IN.BLOCK, IN.HEAVY); for (let i = 0; i < 16; i++) GAME.run(1, IN.BLOCK, 0); shot('defendendo');
    [A, B] = reset(140); GAME.run(1, 0, IN.HEAVY | IN.DOWN); let k = 0; while (A.st !== 'down' && k++ < 60) GAME.run(1); GAME.run(3); shot('derrubada');
    GAME.run(14); shot('caída'); while (A.st !== 'getup' && k++ < 120) GAME.run(1); GAME.run(8); shot('levantando');
  `,
  sblSupremo: (foe = 'tide', a = '6,20,34,46,54,61,68,75,81,88,96,108,115,122,136,146,156,166,176,181,186,196,210') => `${RESET(foe)}
    let [A, B] = reset(220); for (let i = 0; i < 8; i++) A.sblTally[i] = [9, 5, 7, 4, 6, 3, 2, 1][i]; A.meter = 100;
    GAME.run(1, IN.SUPER); GAME.run(10); shot('chama');
    let k = 0; while (!GAME.G.M.cine && k++ < 120) GAME.run(1);
    for (const f of [${'${a}'}]) { while (GAME.G.M.cine && GAME.G.M.cine.f < f) GAME.run(1); shot('cena ' + f); }
    GAME.run(24); shot('depois');
  `.replace('${a}', a),
  sblKo: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(140); A.hp = 20; A.x = 200; B.x = 340; GAME.run(1, 0, IN.HEAVY);
    for (let i = 0; i < 110; i++) { Camera.over = { x: A.x, y: -90, z: 1.5, w: 1 }; GAME.run(1); HUD.ann.length = 0; if (i % 12 === 0 && i >= 12) shot('nocaute ' + i); }
  `,
  sblMini: (foe = 'tide') => `${RESET(foe)}
    for (const st of ['santuario', 'temple', 'necropole', 'lava']) { let [A, B] = reset(300, '${foe}', st); free(); habit(A, 0, 6, 2); GAME.run(30); shot(st); GAME.run(1, IN.HEAVY | IN.RIGHT); GAME.run(13); shot(st + ' golpe'); }
  `,
  sblCombos: (foe = 'tide', which = 'LC,LCB,KCF') => `${RESET(foe)}
    const FIRST = { LC: [IN.LIGHT, 0], LCF: [IN.LIGHT, 'F'], LCD: [IN.LIGHT, IN.DOWN], LCU: [IN.LIGHT, IN.UP], LCB: [IN.LIGHT, 'B'], KC: [IN.KICK, 0], KCF: [IN.KICK, 'F'], KCD: [IN.KICK, IN.DOWN], KCU: [IN.KICK, IN.UP], KCB: [IN.KICK, 'B'] };
    for (const fin of '${which}'.split(',')) {
      let [A, B] = reset(110); free();
      const [bit, d] = FIRST[fin], C = CHARS.sibila.moves;
      let t0 = -1;
      for (let i = 0; i < 220; i++) {
        const fwd = B.x >= A.x ? IN.RIGHT : IN.LEFT, back = fwd === IN.RIGHT ? IN.LEFT : IN.RIGHT, dir = d === 'F' ? fwd : d === 'B' ? back : d;
        GAME.run(1, A.mv === fin ? 0 : dir | (i % 3 === 0 ? bit : 0));
        if (A.mv === fin && t0 < 0) t0 = i;
        if (t0 >= 0) { const k = i - t0; if ([4, 12, 20, 28, 38].includes(k)) shot(C[fin].name + ' ' + k); if (k > 40) break; }
      }
    }
  `,
};
