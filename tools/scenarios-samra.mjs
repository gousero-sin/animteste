// Cenários de captura de Samra, a Senhora das Dunas (id samra; motor 5.0; docs/fenomenos/ficha-samra.md). Casa: necrópole.
// uso: node tools/shot.mjs samraPerto out/fenomenos/samra/perto.png --cols 3 --scale 1
//      node tools/shot.mjs samraDuna:tide:necropole out/fenomenos/samra/duna.png --cols 4 --scale 0.5
const RESET = (foe = 'tide', stage = 'necropole') => `
  const reset = (dist, b = '${foe}', st = '${stage}') => { GAME.reset('samra', b, st); const [A, B] = GAME.G.M.fighters; A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1; GAME.run(14); HUD.ann.length = 0; return [A, B]; };
  const near = (A, z = 2.3, n = 1, bits = 0, dy = 105, dx = 40) => { for (let i = 0; i < n; i++) { Camera.over = { x: A.x + A.face * dx, y: A.y - dy, z, w: 1 }; GAME.run(1, typeof bits === 'function' ? bits(i) : bits); } };
  const free = () => { Camera.over = null; };
  const go = (A, id) => startMove(GAME.G.M, A, id, 0);
  // põe uma duna pronta (a conta sai do odre)
  const dune = (A, o) => { const S = A.smrS; S.h.fill(0); let n = 0; for (const [c, v] of o) { S.h[c] = v; n += v; } S.sk = 240 - n; S.dirty = 1; };
  const hill = (c, top, slope = 3) => { const o = [[c, top]]; for (let k = 1; top - slope * k > 0; k++) o.push([c - k, top - slope * k], [c + k, top - slope * k]); return o; };
`;
const FIRST = `const FIRST = { LC: [IN.LIGHT, 0], LCF: [IN.LIGHT, 'F'], LCD: [IN.LIGHT, IN.DOWN], LCU: [IN.LIGHT, IN.UP], LCB: [IN.LIGHT, 'B'], KC: [IN.KICK, 0], KCF: [IN.KICK, 'F'], KCD: [IN.KICK, IN.DOWN], KCU: [IN.KICK, IN.UP], KCB: [IN.KICK, 'B'] };`;

export default {
  // de muito perto: corpo, rosto, mãos, manto, odre cheio e vazio, de costas, apanhando, gritando
  samraPerto: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(460); near(A, 2.8, 40, 0, 112, 10); shot('guarda');
    near(A, 2.8, 9, IN.RIGHT, 112, 10); shot('andando');
    [A, B] = reset(460); A.smrS.sk = 20; dune(A, []); A.smrS.sk = 12; near(A, 2.8, 40, 0, 112, 10); shot('odre quase vazio');
    [A, B] = reset(460); near(A, 2.6, 1); go(A, 'H'); near(A, 2.6, 16, 0, 100, 30); shot('Fardo no Ombro');
    [A, B] = reset(460); near(A, 2.6, 1); go(A, 'HF'); near(A, 2.6, 16, 0, 100, 30); shot('Ombro de Camelo');
    [A, B] = reset(460); A.face = -1; near(A, 2.8, 30, 0, 112, 10); shot('virada');
  `,
  // o rosto, muito de perto, em seis estados
  samraRosto: (foe = 'tide') => `${RESET(foe)}
    const face = (A, n = 1, bits = 0) => { for (let i = 0; i < n; i++) { const V = GAME.G.views[0], h = V.S ? V.S.head : [A.x, -150]; Camera.over = { x: h[0], y: h[1] + 4, z: 7, w: 1 }; GAME.run(1, bits); } };
    let [A, B] = reset(460); face(A, 30); shot('calma'); go(A, 'H'); face(A, 9); shot('esforço'); face(A, 6); shot('grito');
    [A, B] = reset(130); GAME.run(1, 0, IN.HEAVY); face(A, 19); shot('dor');
  `,
  // parada por 120 quadros: respiração, peso, véu
  samraParado: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(460); for (let i = 0; i < 120; i++) { near(A, 2.2, 1); if (i % 10 === 0) shot('parado ' + i); }
  `,
  // a mecânica: três punhados, a pisada, o canto, a queda e o golpe
  samraDuna: (foe = 'tide', stage = 'necropole') => `${RESET(foe, stage)}
    let [A, B] = reset(560); free(); GAME.run(1, IN.SPECIAL); GAME.run(15); shot('Punhado do Deserto');
    GAME.run(40); shot('a duna nasce'); go(A, 'SN'); GAME.run(50); go(A, 'SN'); GAME.run(20); shot('terceiro punhado');
    GAME.run(60); B.x = 120; GAME.run(2); go(A, 'SD'); GAME.run(14); shot('Pisar a Crista');
    let k = 0; while (!(A.smrS.sing > 0) && k++ < 90) GAME.run(1); GAME.run(4); shot('a duna canta (4)'); GAME.run(8); shot('a duna canta (12)');
    k = 0; while (!A.smrS.fell && k++ < 60) GAME.run(1); GAME.run(5); shot('a onda'); GAME.run(5); shot('a onda acerta'); GAME.run(14); shot('depois'); GAME.run(50); shot('a duna assentada');
  `,
  // a duna de perto: em pé, armada, cantando e caindo
  samraDunaPerto: (foe = 'tide', stage = 'necropole') => `${RESET(foe, stage)}
    let [A, B] = reset(500, '${foe}', '${stage}'); const at = (n = 1) => { for (let i = 0; i < n; i++) { Camera.over = { x: 20, y: -70, z: 2.6, w: 1 }; GAME.run(1); } };
    dune(A, hill(40, 20, 4)); at(40); shot('em pé'); dune(A, [[37, 6], [38, 13], [39, 19], [40, 25], [41, 20], [42, 15], [43, 10], [44, 6], [45, 2]]); at(40); shot('armada');
    A.x = -40; at(2); go(A, 'SD'); let k = 0; while (!(A.smrS.sing > 0) && k++ < 40) at(); at(8); shot('cantando'); k = 0; while (A.smrS.sing > 0 && k++ < 40) at(); at(9); shot('a onda');
  `,
  // a duna alta com os dois dentro dela: pés, mãos e golpes têm de aparecer
  samraDentro: (foe = 'ronin', stage = 'necropole') => `${RESET(foe, stage)}
    let [A, B] = reset(120); free(); dune(A, hill(40, 27, 4)); GAME.run(30); shot('os dois na duna'); go(A, 'K'); GAME.run(9); shot('chute sobre a duna'); GAME.run(30);
    GAME.run(1, 0, IN.HEAVY); GAME.run(16); shot('o pesado do rival na duna'); GAME.run(10); shot('a resposta'); GAME.run(20); shot('para o lado dela');
    [A, B] = reset(100); dune(A, hill(41, 22, 4)); GAME.run(4); go(A, 'HD'); GAME.run(16); shot('Areia Movediça funda'); GAME.run(16); shot('arranca');
  `,
  // HUD: a régua da duna, o odre e a seta, dos dois lados
  samraHud: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(300); dune(A, hill(43, 24, 4)); GAME.run(20); HUD.ann.length = 0; shot('duna em pé');
    dune(A, [[38, 6], [39, 14], [40, 32], [41, 26], [42, 20], [43, 14], [44, 8], [45, 2]]); let k = 0; while (!(A.smrS.sing > 0) && k++ < 20) GAME.run(1); GAME.run(5); shot('cantando');
    GAME.reset('${foe}', 'samra', 'necropole'); const [P, Q] = GAME.G.M.fighters; P.x = -150; Q.x = 150; GAME.run(14); dune(Q, hill(37, 26, 4)); GAME.run(20); HUD.ann.length = 0; shot('lado direito');
  `,
  // motor 5.0: apanhando, defendendo, derrubada
  samraMotor5: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(130); free(); GAME.run(1, 0, IN.HEAVY); GAME.run(18); shot('apanhando (pesado)'); GAME.run(8); shot('apanhando (depois)');
    [A, B] = reset(130); GAME.run(1, IN.BLOCK, IN.HEAVY); for (let i = 0; i < 16; i++) GAME.run(1, IN.BLOCK, 0); shot('defendendo');
    [A, B] = reset(130); GAME.run(1, 0, IN.KICK | IN.DOWN); let k = 0; while (A.st !== 'down' && k++ < 80) GAME.run(1); GAME.run(3); shot('derrubada'); while (A.st !== 'getup' && k++ < 160) GAME.run(1); GAME.run(8); shot('levantando'); GAME.run(26); shot('de pé');
  `,
  samraSupremo: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(220); free(); A.meter = 100; GAME.run(1, IN.SUPER); GAME.run(26); shot('supremo: chama o deserto');
    let k = 0; while (!GAME.G.M.cine && k++ < 120) GAME.run(1);
    for (const f of [20, 50, 70, 82, 104, 126, 152, 186, 236, 266, 290]) { while (GAME.G.M.cine && GAME.G.M.cine.f < f) GAME.run(1); shot('cinemática ' + f); }
  `,
  // combos fluidos, tocados pela entrada de verdade
  samraCombos: (foe = 'tide', which = 'LCF,LCU,KCB') => `${RESET(foe)} ${FIRST}
    for (const fin of '${which}'.split(',')) {
      let [A, B] = reset(100); free();
      const [bit, d] = FIRST[fin], C = CHARS.samra.moves; let t0 = -1;
      for (let i = 0; i < 220; i++) {
        const fwd = B.x >= A.x ? IN.RIGHT : IN.LEFT, back = fwd === IN.RIGHT ? IN.LEFT : IN.RIGHT, dir = d === 'F' ? fwd : d === 'B' ? back : d;
        GAME.run(1, A.mv === fin ? 0 : dir | (i % 3 === 0 ? bit : 0));
        if (A.mv === fin && t0 < 0) t0 = i;
        if (t0 >= 0) { const k = i - t0; if ([5, 13, 21, 29, 37].includes(k)) shot(C[fin].name + ' ' + k); if (k > 38) break; }
      }
    }
  `,
  // os especiais, um quadro no auge de cada
  samraEspeciais: (foe = 'tide') => `${RESET(foe)}
    for (const [id, f, d] of [['SN', 14, 200], ['SF', 19, 200], ['SD', 15, 200], ['SU', 16, 130], ['SB', 16, 330], ['HB', 14, 160], ['HU', 13, 130], ['KD', 11, 130]]) { let [A, B] = reset(d); free(); dune(A, hill(39, 12, 4)); GAME.run(4); go(A, id); GAME.run(f); shot(CHARS.samra.moves[id].name); }
  `,
  // a silhueta a 30% em palco escuro e claro
  samraMini: (foe = 'ronin') => `${RESET(foe)}
    for (const st of ['necropole', 'temple', 'lava', 'recife']) { if (typeof STAGES !== 'undefined' && !STAGES[st]) continue; let [A, B] = reset(300, '${foe}', st); free(); dune(A, hill(42, 20, 4)); GAME.run(20); HUD.ann.length = 0; shot(st); go(A, 'HF'); GAME.run(16); shot(st + ' HF'); }
  `,
};
