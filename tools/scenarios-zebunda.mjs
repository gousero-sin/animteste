// Capturas do Zé Bunda, o Javali Lutador (motor 5.0, docs/travessia/ficha-zebunda.md). Cenário de casa: mercado.
// uso: node tools/shot.mjs zbnPerto out/travessia/zebunda/perto.png --cols 3 --scale 1 --motor 5
//      node tools/shot.mjs zbnMecanica:tide out/travessia/zebunda/mecanica.png --cols 4 --scale 0.5 --motor 5
const RESET = (foe = 'tide', stage = 'mercado') => `
  const reset = (dist, b = '${foe}', st = '${stage}') => { GAME.reset('zebunda', b, st); const [A, B] = GAME.G.M.fighters; A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1; GAME.run(14); HUD.ann.length = 0; return [A, B]; };
  const near = (A, z = 2.3, n = 1, bits = 0, dy = 105) => { for (let i = 0; i < n; i++) { Camera.over = { x: A.x + A.face * 40, y: A.y - dy, z, w: 1 }; GAME.run(1, typeof bits === 'function' ? bits(i) : bits); } };
  const free = () => { Camera.over = null; };
  const until = (cond, max = 200, a = 0, b = 0) => { let k = 0; while (!cond() && k++ < max) GAME.run(1, a, b); };
`;

export default {
  // de muito perto: o corpo, a roupa, a crina e as faixas (guarda, andando, de costas, eriçado na Disparada)
  zbnPerto: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(460); near(A, 2.6, 40, 0, 110); shot('guarda');
    near(A, 2.6, 10, IN.RIGHT, 110); shot('andando');
    near(A, 2.6, 12, IN.LEFT, 110); shot('andando para trás');
    [A, B] = reset(460); A.face = -1; A.noTurnT = 90; near(A, 2.6, 30, 0, 110); shot('virado (de costas para o rival)');
    [A, B] = reset(700); near(A, 2.2, 1, IN.SPECIAL | IN.RIGHT); near(A, 2.2, 6, 0, 90); shot('raspa o casco');
    near(A, 2.0, 14, 0, 90); shot('Disparada: FIRME');
  `,
  // a mecânica: curta e longa, armadura gasta, trombada na parede e a tontura de 36 quadros
  zbnMecanica: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(200); free(); GAME.run(1, IN.SPECIAL | IN.RIGHT); until(() => A.mf >= 13); shot('curta: o arranque');
    until(() => A.mf >= 22); shot('curta: o contato (48)');
    [A, B] = reset(380); free(); GAME.run(1, IN.SPECIAL | IN.RIGHT); until(() => A.zbnLong, 40); GAME.run(2); shot('longa: FIRME (cerdas em pé)');
    until(() => A.zbnHit, 30); GAME.run(3); shot('longa: o acerto derruba (72)');
    [A, B] = reset(420); free(); GAME.run(1, IN.SPECIAL | IN.RIGHT); until(() => A.zbnLong, 40); GAME.run(1, 0, IN.LIGHT); until(() => A.zbnArmorSpent, 20, 0, IN.LIGHT); GAME.run(3); shot('armadura gasta: AGUENTOU');
    [A, B] = reset(300); A.x = 520; B.x = 760; A.face = 1; B.face = -1; free();
    GAME.run(1, IN.SPECIAL | IN.RIGHT); GAME.run(4, 0, IN.UP); until(() => A.st === 'parried', 40); GAME.run(2); shot('trombada: TOIM!');
    GAME.run(14); shot('tonto (as estrelinhas)'); GAME.run(18); shot('tonto: fim');
  `,
  // a HUD das presas: aberta, fechando, FIRME, vazada e na tontura, dos dois lados
  zbnHud: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(600); free(); shot('HUD parada');
    GAME.run(1, IN.SPECIAL | IN.RIGHT); until(() => A.mf >= 14); shot('HUD fechando');
    until(() => A.zbnLong, 30); GAME.run(2); shot('HUD FIRME');
    GAME.reset('${foe}', 'zebunda', 'mercado'); const [P, Q] = GAME.G.M.fighters; P.x = -880; Q.x = -700; GAME.run(14); HUD.ann.length = 0;
    GAME.run(2, IN.UP, 0); GAME.run(1, IN.UP, IN.SPECIAL | IN.LEFT); for (let i = 0; i < 50 && Q.st !== 'parried'; i++) GAME.run(1); GAME.run(8); shot('lado direito: tonto na parede');
  `,
  // parado (120 quadros): respiração, fungada, orelhas
  zbnParado: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(460);
    for (let i = 0; i < 120; i++) { near(A, 2.2, 1); if (i % 10 === 0) shot('parado ' + i); }
  `,
  // motor 5.0: apanhando, defendendo, derrubado e levantando
  zbnMotor5: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(140); free(); GAME.run(1, 0, IN.HEAVY); GAME.run(18); shot('apanhando (pesado)');
    GAME.run(8); shot('apanhando (depois)');
    [A, B] = reset(140); GAME.run(1, IN.BLOCK, IN.HEAVY); for (let i = 0; i < 16; i++) GAME.run(1, IN.BLOCK, 0); shot('defendendo');
    [A, B] = reset(140); GAME.run(1, 0, IN.HEAVY | IN.DOWN); until(() => A.st === 'down', 60); GAME.run(6); shot('derrubado');
    until(() => A.st === 'getup', 120); GAME.run(8); shot('levantando'); GAME.run(20); shot('de pé de novo');
  `,
  // o supremo: o arranque, o corredor, as porteiras, a última em lascas de luz, a freada sentado e o assobio
  zbnSupremo: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(220); A.meter = 100;
    GAME.run(1, IN.SUPER); GAME.run(14); shot('supremo: raspa e bufa');
    until(() => GAME.G.M.cine, 120);
    for (const f of [14, 34, 40, 62, 92, 150, 186, 198, 204, 216, 228, 236, 254]) { until(() => !GAME.G.M.cine || GAME.G.M.cine.f >= f, 300); shot('cinemática ' + f); }
  `,
  // o supremo perto da parede: o arranque não recua, o corredor encurta (revisão I-1)
  zbnSupremoCanto: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(200); A.x = 700; B.x = 900; A.face = 1; B.face = -1; GAME.run(2); A.meter = 100;
    GAME.run(1, IN.SUPER); until(() => GAME.G.M.cine, 120);
    for (const f of [2, 6, 12, 40, 118, 196, 214, 250]) { until(() => !GAME.G.M.cine || GAME.G.M.cine.f >= f, 300); shot('canto: cinemática ' + f); }
  `,
  // o pulo duplo: subida, segundo pulo (cambalhota), ápice, queda e pouso
  zbnPulo2: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(500); free();
    GAME.run(1, IN.UP | IN.RIGHT); GAME.run(5, IN.RIGHT); shot('1º pulo: subida');
    GAME.run(5, IN.RIGHT); GAME.run(1, IN.UP | IN.RIGHT); GAME.run(1, IN.RIGHT); shot('2º pulo: esperneia');
    for (const n of [3, 4, 4, 5, 6]) { GAME.run(n, IN.RIGHT); shot('2º pulo +' + n); }
    until(() => A.y >= -1, 120); GAME.run(2); shot('pouso');
    [A, B] = reset(500); free(); GAME.run(1, IN.UP); GAME.run(10); GAME.run(1, IN.UP | IN.LEFT); GAME.run(7, IN.LEFT); shot('2º pulo para trás');
  `,
  // o Abraço de Urso (agarrão em cinemática)
  zbnAbraco: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(90); free(); startMove(GAME.G.M, A, 'HB', 0);
    until(() => GAME.G.M.cine, 30, 0, IN.BLOCK);
    for (const f of [6, 18, 30, 40, 50, 58, 70]) { until(() => !GAME.G.M.cine || GAME.G.M.cine.f >= f, 120); shot('abraço ' + f); }
  `,
  // nocaute: o boneco de pano do MoveGo, as orelhas caídas
  zbnKo: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(140); A.hp = 20; A.x = 200; B.x = 340;
    GAME.run(1, 0, IN.HEAVY);
    for (let i = 0; i < 150; i++) {
      Camera.over = { x: A.x, y: -90, z: 1.5, w: 1 }; GAME.run(1); HUD.ann.length = 0;
      if (i % 12 === 0 && i >= 12) shot('nocaute ' + i);
    }
  `,
  // os quatro golpes com passo para dentro (revisão 2, N-2): o preparo, o passo e o acerto na distância da ficha
  zbnAlcance: (foe = 'tide', which = 'KD,HU,KU,KB') => `${RESET(foe)}
    const BIT = { KD: IN.KICK | IN.DOWN, HU: IN.HEAVY | IN.UP, KU: IN.KICK | IN.UP, KB: IN.KICK | IN.LEFT };
    const GAP = { KD: 130, HU: 100, KU: 100, KB: 125 }, C = CHARS.zebunda.moves;
    for (const id of '${which}'.split(',')) {
      const [A, B] = reset(GAP[id] + 58); B.noTurnT = 90;
      GAME.run(1, BIT[id]); let k = 0;
      while (A.mv === id && k < 40) { if ([1, 5, C[id].s, C[id].s + 3].includes(k)) shot(C[id].name + ' ' + k); GAME.run(1); k++; }
    }
  `,
  // três combos fluidos (default: Fila da Feira, Troco Errado, Carrinho de Mão)
  zbnCombos: (foe = 'tide', which = 'LCF,LCB,KCF') => `${RESET(foe)}
    const FIRST = { LC: [IN.LIGHT, 0], LCF: [IN.LIGHT, 'F'], LCD: [IN.LIGHT, IN.DOWN], LCU: [IN.LIGHT, IN.UP], LCB: [IN.LIGHT, 'B'], KC: [IN.KICK, 0], KCF: [IN.KICK, 'F'], KCD: [IN.KICK, IN.DOWN], KCU: [IN.KICK, IN.UP], KCB: [IN.KICK, 'B'] };
    for (const fin of '${which}'.split(',')) {
      let [A, B] = reset(100); free();
      const [bit, d] = FIRST[fin], C = CHARS.zebunda.moves;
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
  // a silhueta a 30% num palco claro (deserto da necrópole) e num escuro (lava)
  zbnMini: (foe = 'tide') => `${RESET(foe)}
    for (const st of ['necropole', 'lava', 'mercado']) {
      let [A, B] = reset(300, '${foe}', st); free(); GAME.run(30); shot(st + ' parado');
      GAME.run(1, IN.SPECIAL | IN.RIGHT); GAME.run(20); shot(st + ' Disparada');
    }
  `,
};
