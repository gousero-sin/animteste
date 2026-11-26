// Cenários de captura de Hanabi, a Artífice da Pólvora (node tools/shot.mjs pavio / pavio2 / pavioMec / pavioX /
// pavioPerto / pavioSelecao / pavioPalco / pavioFilme:<id>:<passo> / pavioFluido:<combo>:<passo>).
const base = `
  const C = CHARS.pavio.moves;
  const reset = (dist, b = 'storm', st = 'beco') => {
    const palco = typeof STAGES !== 'undefined' && STAGES[st] ? st : 'temple';
    GAME.reset('pavio', b, palco);
    const [A, B] = GAME.G.M.fighters;
    A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1;
    GAME.run(14); HUD.ann.length = 0;
    return [A, B];
  };
  const perto = (A, z = 2.25, n = 1, bits = 0) => {
    for (let i = 0; i < n; i++) {
      Camera.over = { x: A.x + A.face * 18, y: A.y - 110, z, w: 1 };
      GAME.run(1, typeof bits === 'function' ? bits(i) : bits);
    }
  };
`;

const INP = `{ L1: IN.LIGHT, L2: IN.LIGHT, H: IN.HEAVY, HF: IN.HEAVY | IN.RIGHT, HU: IN.HEAVY | IN.UP, HB: IN.HEAVY | IN.LEFT, HD: IN.HEAVY | IN.DOWN, K: IN.KICK, KF: IN.KICK | IN.RIGHT, KU: IN.KICK | IN.UP, KD: IN.KICK | IN.DOWN, KB: IN.KICK | IN.LEFT, SN: IN.SPECIAL, SF: IN.SPECIAL | IN.RIGHT, SD: IN.SPECIAL | IN.DOWN, SU: IN.SPECIAL | IN.UP, SB: IN.SPECIAL | IN.LEFT, X: IN.SUPER, LF: IN.LIGHT | IN.RIGHT, LU: IN.LIGHT | IN.UP, LD: IN.LIGHT | IN.DOWN, LB: IN.LIGHT | IN.LEFT }`;
const FIRST = `{ LC: ['L1', IN.LIGHT, 0], LCF: ['LF', IN.LIGHT, IN.RIGHT], LCD: ['LD', IN.LIGHT, IN.DOWN], LCU: ['LU', IN.LIGHT, IN.UP], LCB: ['LB', IN.LIGHT, IN.LEFT], KC: ['K', IN.KICK, 0], KCF: ['KF', IN.KICK, IN.RIGHT], KCD: ['KD', IN.KICK, IN.DOWN], KCU: ['KU', IN.KICK, IN.UP], KCB: ['KB', IN.KICK, IN.LEFT] }`;

export default {
  pavio: base + `
    let [A, B] = reset(360);
    GAME.run(36); shot('guarda: happi, morteiro e corda de pavio');
    GAME.run(14, IN.RIGHT); shot('andando para a frente');
    [A, B] = reset(540); GAME.run(1, IN.RIGHT); GAME.run(2); GAME.run(1, IN.RIGHT); GAME.run(16, IN.RIGHT); shot('correndo');
    [A, B] = reset(340); GAME.run(1, IN.UP); GAME.run(8); shot('pulo: subindo');
    GAME.run(9); shot('pulo: ápice');
    GAME.run(9); shot('pulo: caindo');
    const golpe = (bits, n, nome, dist = 160) => { [A, B] = reset(dist); GAME.run(1, bits); GAME.run(n); shot(nome); };
    golpe(IN.LIGHT, 5, 'leve: ' + C.L1.name);
    golpe(IN.HEAVY, 11, 'pesado: ' + C.H.name);
    golpe(IN.HEAVY | IN.RIGHT, 13, '→ pesado: ' + C.HF.name, 230);
    golpe(IN.HEAVY | IN.UP, 10, '↑ pesado: ' + C.HU.name);
    golpe(IN.KICK, 8, 'chute: ' + C.K.name);
    golpe(IN.KICK | IN.DOWN, 9, '↓ chute: ' + C.KD.name);
  `,

  pavio2: base + `
    let A, B;
    const esp = (bits, n, nome, dist = 280, salt = 0) => {
      [A, B] = reset(dist); A.pavSalt = salt; GAME.run(1, bits); GAME.run(n); shot(nome);
    };
    esp(IN.SPECIAL, 14, C.SN.name + ' (Estrôncio)', 360, 0);
    esp(IN.SPECIAL, 14, C.SN.name + ' (Cobre)', 360, 1);
    esp(IN.SPECIAL, 14, C.SN.name + ' (Potássio)', 360, 2);
    esp(IN.SPECIAL | IN.RIGHT, 12, C.SF.name, 260);
    esp(IN.SPECIAL | IN.DOWN, 9, C.SD.name, 190);
    esp(IN.SPECIAL | IN.UP, 9, C.SU.name, 140);
    esp(IN.SPECIAL | IN.LEFT, 9, C.SB.name + ' (trocar Sal)', 240);
    esp(IN.HEAVY | IN.DOWN, 12, C.HD.name, 160);
    esp(IN.HEAVY | IN.LEFT, 15, C.HB.name, 210);
    [A, B] = reset(250); GAME.run(1, IN.UP | IN.RIGHT); GAME.run(10); GAME.run(1, IN.SPECIAL); GAME.run(10); shot('no ar: ' + C.JS.name);
    [A, B] = reset(190); GAME.run(1, IN.UP); GAME.run(11); GAME.run(1, IN.SPECIAL | IN.DOWN); GAME.run(11); shot('no ar ↓: ' + C.JSD.name);
  `,

  // O Pavio Aceso passo a passo: a brasa caminhando nos 12 nós da corda + as 3 cores do Crisântemo Real + Falha + Cortar
  pavioMec: base + `
    let [A, B] = reset(260, 'monk', 'temple');
    GAME.run(16); shot('apagado · Sal: Estrôncio');
    GAME.run(1, IN.SPECIAL | IN.DOWN);
    perto(A, 2.3, 18); shot('SD acendeu! brasa na ponta (pavFuse=' + A.pavFuse + ')');
    perto(A, 2.3, 55); shot('brasa no meio da corda (pavFuse=' + A.pavFuse + ')');
    perto(A, 2.3, 55); shot('brasa quase no cinto (pavFuse=' + A.pavFuse + ')');
    Camera.over = null;
    while (A.pavLit === 1) GAME.run(1);
    GAME.run(4); shot('Crisântemo Real · Estrôncio (Rubro)!');

    [A, B] = reset(220, 'monk', 'temple');
    A.pavSalt = 1; A.pavLit = 1; A.pavFuse = 6;
    GAME.run(9); shot('Crisântemo Real · Cobre (Esmeralda)!');

    [A, B] = reset(220, 'monk', 'temple');
    A.pavSalt = 2; A.pavLit = 1; A.pavFuse = 6;
    GAME.run(10); shot('Crisântemo Real · Potássio (Violeta)!');

    [A, B] = reset(220, 'storm', 'temple');
    A.pavLit = 1; A.pavFuse = 90; A.meter = 20;
    GAME.run(1, IN.SPECIAL | IN.LEFT); GAME.run(10);
    shot('SB aceso: Cortar o Pavio (+15 barra = ' + Math.round(A.meter) + ')');

    [A, B] = reset(90, 'monk', 'temple');
    A.pavLit = 1; A.pavFuse = 10;
    GAME.run(1, 0, IN.LIGHT);
    while (A.pavLit === 1) GAME.run(1);
    GAME.run(3); shot('Falha de Pólvora em hitstun (-10 HP = ' + A.hp + ')');
  `,

  // Supremo Cinematográfico em 3 Atos: Grande Festival de Verão
  pavioX: base + `
    let [A, B] = reset(210, 'storm', 'beco');
    A.meter = 100; GAME.run(16);
    GAME.run(1, IN.SUPER); GAME.run(18); shot('super flash: 焔');
    for (let i = 0; i < 40; i++) { GAME.run(1); if (GAME.G.M.cine) break; }
    const G = GAME.G;
    const to = (f, nome) => {
      let k = 0;
      while (G.M.cine && G.M.cine.f < f && k++ < 420) { Supreme.camera(G); GAME.run(1); }
      Supreme.camera(G);
      shot(nome + ' (f=' + (G.M.cine ? G.M.cine.f : 'fim') + ')');
    };
    to(22, 'Ato 1: close na pederneira');
    to(54, 'Ato 1: Rojão-Dragão + coluna de fumaça');
    to(96, 'Ato 2: Peônia Dupla Rubra');
    to(144, 'Ato 2: Saturno de Anel Cruzado');
    to(196, 'Ato 2: Crossette Violeta');
    to(228, 'Ato 3: Hanabi contra a lua cheia');
    to(247, 'Ato 3: Coroa Imperial (Impact Frame)');
    to(268, 'Ato 3: Abóbada Kamuro 100% da tela!');
  `,

  // Golpes Carregados (H, HF, HD, SN) + Pressão do Morteiro + Boca de Dragão-Canhão + Shakudama Tripla
  pavioCarga: base + `
    let [A, B] = reset(155, 'monk', 'temple');
    GAME.run(1, IN.HEAVY);
    perto(A, 2.1, 34, IN.HEAVY);
    shot('H carregando: pressão nos aros + selo girando (chargeT=' + A.chargeT + ')');
    Camera.over = null;
    GAME.run(14, IN.HEAVY);
    shot('H carga máxima: Boca de Dragão-Canhão + acende pavio!');

    [A, B] = reset(230, 'storm', 'temple');
    A.pavLit = 1; A.pavFuse = 120;
    GAME.run(50, IN.HEAVY | IN.RIGHT);
    shot('HF carga máxima (wb + adianta pavio em -30q)');

    [A, B] = reset(145, 'monk', 'temple');
    GAME.run(50, IN.HEAVY | IN.DOWN);
    shot('HD carga máxima: Roda Catarina gigante + gb!');

    [A, B] = reset(540, 'storm', 'temple');
    GAME.run(46, IN.SPECIAL);
    shot('SN carga máxima: Bomba Shakudama Tripla em voo!');
    while (GAME.G.M.projectiles.some(p => p.type === 'pavGrandStar' && !p.dead)) GAME.run(1);
    GAME.run(4);
    shot('Shakudama Tripla: Crisântemo Duplo!');
  `,

  // Os 10 Combos Fluidos Únicos (1 peça FXD exclusiva com contorno de tinta por combo!)
  pavioCombos10: base + `
    const FIRST = ${FIRST};
    const COMBOS = [
      ['LC', 13, 'LC: Cavalete Tezutsu de 3 Tubos'],
      ['LCF', 14, 'LCF: Dragão de Papel e Fogo'],
      ['LCD', 14, 'LCD: Fita de 18 Bombinhas Panchão'],
      ['LCU', 16, 'LCU: Rojões Gêmeos + Hélice'],
      ['LCB', 11, 'LCB: Roda Catarina Gigante de 6 Tubos'],
      ['KC', 18, 'KC: Dossel de Chuva de Ouro (Kamuro)'],
      ['KCF', 23, 'KCF: Tripé de Artilharia Imperial'],
      ['KCD', 21, 'KCD: Mina Estelar (Leque Vulcânico)'],
      ['KCU', 20, 'KCU: Escada Celeste de Fogo'],
      ['KCB', 16, 'KCB: Lanternas Chōchin + Cortina'],
    ];
    for (const [want, targetMf, label] of COMBOS) {
      const [, bit, dir] = FIRST[want];
      const [A, B] = reset(100, 'monk', 'temple');
      let snapped = false;
      for (let i = 0; i < 240 && !snapped; i++) {
        Camera.over = { x: (A.x + B.x) / 2, y: Math.min(-115, (A.y + B.y) / 2 - 115), z: 1.25, w: 1 };
        const fwd = B.x >= A.x ? IN.RIGHT : IN.LEFT, back = fwd === IN.RIGHT ? IN.LEFT : IN.RIGHT;
        const d = dir === IN.RIGHT ? fwd : dir === IN.LEFT ? back : dir;
        GAME.run(1, A.mv === want ? 0 : d | (i % 3 === 0 ? bit : 0));
        if (A.mv === want && A.mf >= targetMf) { shot(label); snapped = true; }
      }
      Camera.over = null;
    }
  `,

  pavioPerto: base + `
    let [A] = reset(380, 'monk', 'temple');
    perto(A, 2.5, 40); shot('perto: morteiro, happi, polainas e hachimaki');
    A.pavLit = 1; A.pavFuse = 125; A.pavSalt = 0;
    perto(A, 2.5, 16); shot('pavio aceso (Estrôncio)');
    A.pavSalt = 1; A.pavFuse = 75;
    perto(A, 2.5, 12); shot('pavio no meio (Cobre)');
    A.pavSalt = 2; A.pavFuse = 28;
    perto(A, 2.5, 12); shot('pavio perto do zero (Potássio)');
  `,

  pavioSelecao: `
    if (!ROSTER_ORDER.includes('pavio')) ROSTER_ORDER[ROSTER_ORDER.length - 1] = 'pavio';
    GAME.screen('select', { mode: 'cpu' }); GAME.frames(90);
    SelectScreen.cursor[0] = ROSTER_ORDER.indexOf('pavio'); GAME.frames(140);
    shot('seleção: ' + CHARS.pavio.name + ' · brasa suave na ponta');
  `,

  pavioPalco: `
    for (const [st, regra] of [['conves', 'pvvList'], ['recife', 'pvvTide'], ['quebramar', 'pvvBreak']]) {
      const palco = typeof STAGES !== 'undefined' && STAGES[st] ? st : 'temple';
      GAME.start({ p1: 'pavio', p2: 'monk', stage: palco, cpu: ['aggressive', 'aggressive'], skipIntro: true, seed: st.length * 13 });
      if (!GAME.G.M.ruleId) { GAME.G.M.ruleId = regra; GAME.G.M.ruleS = STAGE_RULES[regra].init(GAME.G.M); }
      GAME.frames(360);
      shot(st + ' · ' + regra);
    }
  `,

  pavioFilme: (id = 'H', passo = '3', dist = '200', z = '1.4') => base + `
    const [A, B] = reset(${Number(dist)});
    const INP = ${INP};
    A.meter = 100;
    const fr = (bits) => { Camera.over = { x: (A.x + B.x) / 2, y: Math.min(-115, A.y - 100), z: ${Number(z)}, w: 1 }; GAME.run(1, bits); };
    fr(INP['${id}']);
    for (let i = 1; i <= 40; i++) { fr(0); if (i % ${Number(passo)} === 0) shot('${id} q' + i + ' [' + A.mv + ' ' + A.mf + ']'); }
  `,

  pavioFluido: (want = 'LC', passo = '4') => base + `
    const FIRST = ${FIRST};
    const [first, bit, dir] = FIRST['${want}'];
    const [A, B] = reset(100);
    let seen = 0;
    for (let i = 0; i < 260; i++) {
      Camera.over = { x: (A.x + B.x) / 2, y: Math.min(-110, (A.y + B.y) / 2 - 110), z: 1.15, w: 1 };
      const fwd = B.x >= A.x ? IN.RIGHT : IN.LEFT, back = fwd === IN.RIGHT ? IN.LEFT : IN.RIGHT;
      const d = dir === IN.RIGHT ? fwd : dir === IN.LEFT ? back : dir;
      GAME.run(1, A.mv === '${want}' ? 0 : d | (i % 3 === 0 ? bit : 0));
      if (A.mv === '${want}' && A.mf % ${Number(passo)} === 0 && A.mf !== seen) { seen = A.mf; shot('${want} ' + A.mf); }
      if (seen && A.mv !== '${want}') break;
    }
    GAME.run(8); shot('${want} depois');
  `,
};
