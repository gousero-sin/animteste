// Capturas da Ann, a Deusa do Gelo Verdadeiro (motor 5.0, docs/multigods/ficha-ann.md). Cenário de casa: abismo.
// uso: node tools/shot.mjs annPerto out/multigods/ann/perto.png --cols 3 --scale 1
//      node tools/shot.mjs annMecanica:tide out/multigods/ann/mecanica.png --cols 4 --scale 0.5
const RESET = (foe = 'tide', stage = 'abismo') => `
  const reset = (dist, b = '${foe}', st = '${stage}') => { GAME.reset('ann', b, st); const [A, B] = GAME.G.M.fighters; A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1; GAME.run(14); HUD.ann.length = 0; return [A, B]; };
  const near = (A, z = 2.3, n = 1, bits = 0, dy = 105) => { for (let i = 0; i < n; i++) { Camera.over = { x: A.x + A.face * 40, y: A.y - dy, z, w: 1 }; GAME.run(1, typeof bits === 'function' ? bits(i) : bits); } };
  const at = (x, y, z, n = 1, a = 0, b = 0) => { for (let i = 0; i < n; i++) { Camera.over = { x, y, z, w: 1 }; GAME.run(1, a, b); } };
  const free = () => { Camera.over = null; };
  const frag = (A, x, y = -40, vx = 0, vy = 0) => anvFragSpawn(GAME.G.M, A, x, y, vx, vy, 0, 'cena');
`;

export default {
  // de muito perto: o elmo, a trança, as mangas, a saia fendida e a coroa de espinhos aos pés
  annPerto: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(460); near(A, 2.6, 40, 0, 110); shot('guarda');
    near(A, 2.6, 8, IN.RIGHT, 110); shot('andando');
    near(A, 2.6, 10, IN.LEFT, 110); shot('recuando');
    [A, B] = reset(460); B.x = A.x - 420; near(A, 2.6, 30, 0, 110); shot('virada');
    [A, B] = reset(460); near(A, 2.4, 1); startMove(GAME.G.M, A, 'HD', 0); near(A, 2.2, 20, 0, 120); shot('Mausoléu (dentro do monólito)');
    near(A, 2.2, 16, 0, 120); shot('Mausoléu estoura');
  `,
  // parado (120 quadros): respiração, o gelo que nasce e quebra em volta dos pés, os gestos soltos
  annParado: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(480);
    for (let i = 0; i < 120; i++) { near(A, 2.2, 1); if (i % 10 === 0) shot('parado ' + i); }
  `,
  // o HUD: a Garra acesa enquanto viaja, os três cristais dos Fragmentos e o selo do Mausoléu em recarga, nos dois lados
  annHud: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(600); frag(A, A.x + 120); frag(A, A.x + 200); GAME.run(20); GAME.run(1, IN.SPECIAL | IN.RIGHT); GAME.run(20); HUD.ann.length = 0; shot('Garra viajando, dois Fragmentos');
    [A, B] = reset(300); frag(A, A.x - 80); frag(A, A.x - 140); frag(A, A.x - 200); GAME.run(1, IN.HEAVY | IN.DOWN); GAME.run(60); HUD.ann.length = 0; shot('Mausoléu em recarga, Fragmentos detonados');
    GAME.reset('${foe}', 'ann', 'abismo'); const [P, Q] = GAME.G.M.fighters; P.x = -200; Q.x = 200; GAME.run(14); anvFragSpawn(GAME.G.M, Q, 100, -40, 0, 0, 0, 'cena'); GAME.run(1, 0, IN.SPECIAL | IN.LEFT); GAME.run(20); HUD.ann.length = 0; shot('lado direito');
  `,
  // o rosto de perto (mesmo zoom da revisão), lado a lado com a Iara e o Rōnin; a Ann no lado direito; o corpo inteiro
  annRosto: () => `${RESET()}
    const put = (id, st = 'temple') => { GAME.reset(id, 'koi', st); const [A, B] = GAME.G.M.fighters; A.x = -250; B.x = 250; A.face = 1; B.face = -1; GAME.run(14); HUD.ann.length = 0; return [A, B]; };
    for (const id of ['ann', 'tide', 'ronin']) { const [A] = put(id); at(A.x + 14, -178, 5, 40); shot(id + ' rosto'); }
    { GAME.reset('koi', 'ann', 'temple'); const [P, Q] = GAME.G.M.fighters; P.x = -250; Q.x = 250; P.face = 1; Q.face = -1; at(Q.x - 14, -178, 5, 50); HUD.ann.length = 0; shot('ann lado direito'); }
    { const [A] = put('ann'); at(A.x + 14, -178, 5, 30); A.hp -= 1; GAME.G.M.fighters[1].x = A.x + 120; GAME.run(1, 0, IN.LIGHT); at(A.x + 14, -178, 5, 9); shot('ann apanhando'); }
    for (const id of ['ann', 'tide', 'ronin']) { const [A] = put(id); at(A.x + 10, -85, 2.3, 40); shot(id + ' corpo'); }
  `,
  // de perfil e de costas: a virada (o rival passa para trás) quadro a quadro, de perto, e a guarda virada
  annCostas: () => `${RESET()}
    let [A, B] = reset(460, 'koi', 'temple'); at(A.x + 10, -150, 3.6, 30);
    B.x = A.x - 300; B.face = 1;
    for (let i = 0; i < 16; i++) { at(A.x, -150, 3.6, 1); if (i % 2 === 1) shot('virando ' + i + ' turn ' + (GAME.G.M.fighters[0].face)); }
    at(A.x, -110, 2.4, 20); shot('virada');
    [A, B] = reset(300, 'koi', 'temple'); startMove(GAME.G.M, A, 'K', 0); for (let i = 0; i < 12; i++) { at(A.x + 20, -120, 2.6, 1); if (i % 3 === 2) shot('Varrida ' + i); }
    // de costas: o elenco da Ann não tem pose de costas; força o giro (PX.turn = 1) só no desenho desta captura
    const L = CHARS.ann.look, b0 = L.drawBack, b1 = L.drawBody;
    L.drawBack = (c, S, v) => { S.P[PX.turn] = 1; b0.call(L, c, S, v); };
    L.drawBody = (c, S, v) => { S.P[PX.turn] = 1; b1.call(L, c, S, v); };
    [A, B] = reset(460, 'koi', 'temple'); at(A.x + 10, -150, 3.6, 20); shot('de costas (giro forçado) perto');
    at(A.x + 10, -100, 2.2, 1); shot('de costas (giro forçado) corpo');
    L.drawBack = b0; L.drawBody = b1;
  `,
  // a vitrine no cenário de casa
  annVitrine: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(380); near(A, 2.3, 40); shot('guarda');
    near(A, 2.3, 10, IN.RIGHT); shot('andando');
    [A, B] = reset(200); near(A, 2.3, 1, IN.LIGHT); near(A, 2.3, 6); shot(CHARS.ann.moves.L1.name);
    [A, B] = reset(200); near(A, 2.0, 1, IN.HEAVY); near(A, 2.0, 14); shot(CHARS.ann.moves.H.name);
    [A, B] = reset(260); near(A, 2.0, 1, IN.SPECIAL | IN.RIGHT); near(A, 2.0, 14); shot(CHARS.ann.moves.SF.name);
    [A, B] = reset(200); near(A, 2.0, 1, IN.KICK); near(A, 2.0, 9); shot(CHARS.ann.moves.K.name);
  `,
  // a mecânica: a Garra que rasga, o Emergir, o Grilhão, os Fragmentos, a Agulha que mergulha e estoura em cone, o aríete
  annMecanica: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(320); free(); GAME.run(1, IN.SPECIAL | IN.RIGHT); GAME.run(16); shot('Garra Errante rasga o chão');
    let k = 0; while (B.st !== 'hitstun' && B.st !== 'juggle' && k++ < 60) GAME.run(1); GAME.run(3); shot('a Garra atravessa o rival');
    GAME.run(1, IN.SPECIAL | IN.RIGHT); GAME.run(2); shot('Emergir: a Ann vira estilhaços'); GAME.run(4); shot('emerge na Garra');
    k = 0; while (A.st === 'attack' && k++ < 40) GAME.run(1);
    GAME.run(1, IN.SPECIAL | IN.DOWN); GAME.run(15); shot('Grilhão de Geada'); GAME.run(20); shot('preso, e o Fragmento no chão');
    [A, B] = reset(600); free(); frag(A, A.x + 130, -120, 260, -400); frag(A, A.x + 260, -60); GAME.run(60); shot('dois Fragmentos assentados');
    GAME.run(1, IN.SPECIAL); GAME.run(14); shot('a Agulha mergulha no Fragmento'); GAME.run(3); shot('estoura em cone'); GAME.run(6); shot('o cone acerta');
    [A, B] = reset(560); free(); frag(A, A.x + 110); GAME.run(40); GAME.run(1, IN.KICK | IN.RIGHT); GAME.run(10); shot('aríete: o chute arma a lápide'); GAME.run(8); shot('o aríete acerta');
    [A, B] = reset(300); free(); GAME.run(1, IN.SPECIAL | IN.LEFT); GAME.run(14); shot('Vigia Gélida'); B.x = A.x + 260; GAME.run(30, 0, IN.LEFT); shot('a Vigia estoura no rival');
    [A, B] = reset(340); free(); GAME.run(1, IN.UP); GAME.run(14); GAME.run(1, IN.SPECIAL); GAME.run(10); shot('Lança Abissal');
  `,
  // motor 5.0: apanhando, defendendo, caída e levantando
  annMotor5: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(140); free(); GAME.run(1, 0, IN.HEAVY); GAME.run(18); shot('apanhando (pesado)');
    GAME.run(8); shot('apanhando (depois)');
    [A, B] = reset(140); GAME.run(1, IN.BLOCK, IN.HEAVY); for (let i = 0; i < 16; i++) GAME.run(1, IN.BLOCK, 0); shot('defendendo');
    [A, B] = reset(140); GAME.run(1, 0, IN.HEAVY | IN.DOWN); let k = 0; while (A.st !== 'down' && k++ < 60) GAME.run(1); GAME.run(3); shot('derrubada');
    while (A.st !== 'getup' && k++ < 120) GAME.run(1); GAME.run(6); shot('levantando'); GAME.run(20); shot('de pé');
  `,
  // o supremo
  annSupremo: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(220); A.meter = 100;
    GAME.run(1, IN.SUPER); GAME.run(12); shot('supremo: o sussurro ao abismo');
    let k = 0; while (!GAME.G.M.cine && k++ < 120) GAME.run(1);
    for (const f of [14, 40, 56, 72, 96, 122, 150, 190, 226, 250, 259, 272, 292]) { while (GAME.G.M.cine && GAME.G.M.cine.f < f) GAME.run(1); shot('cinemática ' + f); }
  `,
  // a trança parada em guarda (a cada 6 quadros: não açoita nem deita no braço de trás), andando e no golpe recebido
  annTranca: (foe = 'koi') => `${RESET(foe, 'temple')}
    let [A, B] = reset(500);
    for (let i = 0; i < 6; i++) { near(A, 2.3, 6, 0, 85); shot('guarda +' + (i * 6)); }
    near(A, 2.3, 18, IN.RIGHT, 85); shot('andando');
    near(A, 2.3, 12, IN.LEFT, 85); shot('recuando');
    [A, B] = reset(160); near(A, 2.3, 20, 0, 85); startMove(GAME.G.M, B, 'H', 0); near(A, 2.3, 14, 0, 85); shot('apanhando');
    near(A, 2.3, 12, 0, 85); shot('depois do golpe');
  `,
  // as quatro rainhas veladas da nave, de câmera aberta, apagadas e com os fios do véu acendendo
  annRainhas: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(220); A.meter = 100;
    GAME.run(1, IN.SUPER); let k = 0; while (!GAME.G.M.cine && k++ < 140) GAME.run(1);
    const cx = (A.x + B.x) / 2;
    for (const f of [108, 118, 124, 132, 200, 250]) { while (GAME.G.M.cine && GAME.G.M.cine.f < f) at(cx, -330, 0.5); at(cx, -330, 0.5); shot('rainhas ' + f); }
  `,
  // três combos fluidos: a Trilha da Garra, o Grilhão Selado e a Meia-Volta Glacial (mina)
  annCombos: (foe = 'tide', which = 'LCF,LCD,KCB') => `${RESET(foe)}
    const FIRST = { LC: [IN.LIGHT, 0], LCF: [IN.LIGHT, 'F'], LCD: [IN.LIGHT, IN.DOWN], LCU: [IN.LIGHT, IN.UP], LCB: [IN.LIGHT, 'B'], KC: [IN.KICK, 0], KCF: [IN.KICK, 'F'], KCD: [IN.KICK, IN.DOWN], KCU: [IN.KICK, IN.UP], KCB: [IN.KICK, 'B'] };
    for (const fin of '${which}'.split(',')) {
      let [A, B] = reset(100); free();
      const [bit, d] = FIRST[fin], C = CHARS.ann.moves;
      let t0 = -1;
      for (let i = 0; i < 220; i++) {
        const fwd = B.x >= A.x ? IN.RIGHT : IN.LEFT, back = fwd === IN.RIGHT ? IN.LEFT : IN.RIGHT;
        const dir = d === 'F' ? fwd : d === 'B' ? back : d;
        GAME.run(1, A.mv === fin ? 0 : dir | (i % 3 === 0 ? bit : 0));
        if (A.mv === fin && t0 < 0) t0 = i;
        if (t0 >= 0) { const k = i - t0; if ([6, 14, 22, 30, 38, 46].includes(k)) shot(C[fin].name + ' ' + k); if (k > 48) break; }
      }
    }
  `,
  // nocaute
  annKo: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(140); A.hp = 20; A.x = 200; B.x = 340;
    GAME.run(1, 0, IN.HEAVY);
    for (let i = 0; i < 150; i++) { Camera.over = { x: A.x, y: -90, z: 1.5, w: 1 }; GAME.run(1); HUD.ann.length = 0; if (i % 15 === 0 && i >= 15) shot('nocaute ' + i); }
  `,
  // a 30%: a silhueta num palco claro e num escuro
  annPalcos: (foe = 'tide') => `${RESET(foe)}
    for (const st of ['necropole', 'lux', 'abismo', 'lava']) {
      let [A, B] = reset(300, '${foe}', st); free(); GAME.run(30); shot(st + ' guarda');
      GAME.run(1, IN.SPECIAL | IN.RIGHT); GAME.run(16); shot(st + ' Garra');
    }
  `,
};
