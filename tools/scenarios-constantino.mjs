// Cenários de captura do Constantino (node tools/shot.mjs constantino / constantino2 / constantino3 / constantinoX / constantinoPerto / constantinoDivida / constantinoFilme:<golpe>:<passo>).
const base = `
  const C = CHARS.constantino.moves;
  const reset = (dist, b = 'storm', st = 'storm') => { GAME.reset('constantino', b, st); const [A, B] = GAME.G.M.fighters; A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1; GAME.run(14); HUD.ann.length = 0; return [A, B]; };
  const hold = (bits, n) => { for (let i = 0; i < n; i++) GAME.run(1, bits); };
`;
const INP = `{ L1: IN.LIGHT, L2: IN.LIGHT, H: IN.HEAVY, HF: IN.HEAVY | IN.RIGHT, HU: IN.HEAVY | IN.UP, HB: IN.HEAVY | IN.LEFT, HD: IN.HEAVY | IN.DOWN, K: IN.KICK, KF: IN.KICK | IN.RIGHT, KU: IN.KICK | IN.UP, KD: IN.KICK | IN.DOWN, KB: IN.KICK | IN.LEFT, SN: IN.SPECIAL, SF: IN.SPECIAL | IN.RIGHT, SD: IN.SPECIAL | IN.DOWN, SU: IN.SPECIAL | IN.UP, SB: IN.SPECIAL | IN.LEFT, X: IN.SUPER, LF: IN.LIGHT | IN.RIGHT, LU: IN.LIGHT | IN.UP, LD: IN.LIGHT | IN.DOWN, LB: IN.LIGHT | IN.LEFT }`;

export default {
  // visual e golpes de base
  constantino: base + `
    let [A, B] = reset(380);
    GAME.run(40); shot('guarda');
    GAME.run(14, IN.RIGHT); shot('andando');
    GAME.run(2, IN.RIGHT); GAME.run(2); GAME.run(2, IN.RIGHT); GAME.run(18, IN.RIGHT); shot('correndo: o sobretudo abre');
    [A, B] = reset(340); GAME.run(1, IN.UP); GAME.run(10); shot('pulo');
    GAME.run(4); GAME.run(1, IN.UP); GAME.run(5); shot('pulo duplo');
    const golpe = (bits, n, nome, dist = 170) => { [A, B] = reset(dist); GAME.run(1, bits); GAME.run(n); shot(nome); };
    golpe(IN.LIGHT, 5, 'leve: ' + C.L1.name);
    [A, B] = reset(170); GAME.run(1, IN.LIGHT); GAME.run(8); GAME.run(1, IN.LIGHT); GAME.run(6); shot('leve › leve: ' + C.L2.name);
    GAME.run(4); GAME.run(1, IN.LIGHT); GAME.run(8); shot('› ' + C.L3.name);
    golpe(IN.HEAVY, 11, 'pesado: a garrafa sobe');
    golpe(IN.HEAVY, 16, 'pesado: ' + C.H.name);
    golpe(IN.HEAVY | IN.RIGHT, 15, '→ pesado: ' + C.HF.name, 300);
    golpe(IN.HEAVY | IN.UP, 11, '↑ pesado: ' + C.HU.name);
    golpe(IN.HEAVY | IN.DOWN, 16, '↓ pesado: ' + C.HD.name, 260);
    golpe(IN.HEAVY | IN.LEFT, 16, '← pesado: ' + C.HB.name);
    golpe(IN.KICK, 8, 'chute: ' + C.K.name);
    golpe(IN.KICK | IN.DOWN, 10, '↓ chute: ' + C.KD.name);
    golpe(IN.KICK | IN.UP, 9, '↑ chute: ' + C.KU.name);
    [A, B] = reset(130); GAME.run(1, 0, IN.HEAVY); GAME.run(18); shot('apanhando: gravata e sobretudo');
    [A, B] = reset(130); A.hp = 30; GAME.run(1, 0, IN.HEAVY | IN.RIGHT); GAME.run(40); shot('nocaute: boneco de pano');
    GAME.run(60); shot('caído');
  `,
  // feitiços, de graça e pagos
  constantino2: base + `
    let A, B;
    const feitico = (bits, n, nome, dist = 420) => { [A, B] = reset(dist); GAME.run(1, bits); GAME.run(n); shot(nome); };
    const pago = (bits, n, nome, dist = 420) => { [A, B] = reset(dist); hold(bits, 26); GAME.run(n); shot(nome + ' pago'); };
    feitico(IN.SPECIAL, 18, 'de graça: ' + C.SN.name);
    pago(IN.SPECIAL, 18, 'rosto de sombra:');
    pago(IN.SPECIAL, 34, 'rosto chega:');
    feitico(IN.SPECIAL | IN.RIGHT, 14, 'de graça: ' + C.SF.name, 240);
    pago(IN.SPECIAL | IN.RIGHT, 7, C.SF.name + ':', 240);
    feitico(IN.SPECIAL | IN.DOWN, 22, C.SD.name + ': riscando');
    [A, B] = reset(420); GAME.run(1, IN.SPECIAL | IN.DOWN); GAME.run(70); shot('sigilo armado');
    pago(IN.SPECIAL | IN.DOWN, 18, C.SD.name + ': sob o oponente');
    GAME.run(24); shot('sigilo pago pega');
    GAME.run(14); shot('preso pelas mãos');
    feitico(IN.SPECIAL | IN.UP, 12, C.SU.name, 240);
    [A, B] = reset(240); B.y = -200; B.vy = -200; hold(IN.SPECIAL | IN.UP, 22); GAME.run(14); shot('mão paga agarra no ar');
    GAME.run(18); shot('crava');
    [A, B] = reset(130); A.ctnDebt = 60; A.ctnClock = 500; GAME.run(1, IN.SPECIAL | IN.LEFT); GAME.run(10); shot('Pacto: o aperto de mão');
    GAME.run(8); shot('a dívida muda de dono');
    GAME.run(60); shot('oponente deve');
    [A, B] = reset(240); GAME.run(1, IN.UP | IN.RIGHT); GAME.run(12); hold(IN.SPECIAL, 14); GAME.run(5); shot('no ar: cartas pagas');
    [A, B] = reset(240); GAME.run(1, IN.UP | IN.RIGHT); GAME.run(12); GAME.run(1, IN.SPECIAL | IN.DOWN); GAME.run(18); shot('no ar ↓: Queda Selada');
  `,
  // a dívida: faixas, cobrança, escapar, o oponente na roda, a HUD
  constantinoDivida: base + `
    let [A, B] = reset(380);
    A.ctnDebt = 30; A.ctnClock = 400; GAME.run(30); shot('dívida 30');
    A.ctnDebt = 70; GAME.run(30); shot('dívida 70: mãos nos tornozelos');
    A.ctnDebt = 100; GAME.run(30); shot('dívida cheia: o vulto');
    A.ctnClock = 2; GAME.run(4); shot('o círculo nasce');
    GAME.run(24); shot('aviso');
    GAME.run(26); shot('as mãos saem: pegou');
    GAME.run(14); shot('depois');
    [A, B] = reset(380); A.ctnDebt = 70; A.ctnClock = 2; GAME.run(20); GAME.run(42, IN.LEFT); shot('escapou: mãos no vazio');
    [A, B] = reset(120); A.ctnDebt = 80; A.ctnClock = 2; GAME.run(60); shot('oponente na roda paga também');
    [A, B] = reset(300); B.ctnOwed = 70; A.ctnOwedClock = 2; GAME.run(30); shot('o credor cobra do oponente');
    GAME.run(28); shot('cobrou');
  `,
  // combos fluidos: três momentos de cada
  constantino3: base + `
    const TRIES = [['L1', IN.LIGHT, 0], ['LF', IN.LIGHT, IN.RIGHT], ['LD', IN.LIGHT, IN.DOWN], ['LU', IN.LIGHT, IN.UP], ['LB', IN.LIGHT, IN.LEFT], ['K', IN.KICK, 0], ['KF', IN.KICK, IN.RIGHT], ['KD', IN.KICK, IN.DOWN], ['KU', IN.KICK, IN.UP], ['KB', IN.KICK, IN.LEFT]];
    const FIN = { L1: 'LC', LF: 'LCF', LD: 'LCD', LU: 'LCU', LB: 'LCB', K: 'KC', KF: 'KCF', KD: 'KCD', KU: 'KCU', KB: 'KCB' };
    for (const [first, bit, dir] of TRIES) {
      const [A, B] = reset(100);
      const want = FIN[first], seen = {};
      for (let i = 0; i < 170; i++) {
        const fwd = B.x >= A.x ? IN.RIGHT : IN.LEFT, back = fwd === IN.RIGHT ? IN.LEFT : IN.RIGHT;
        const d = dir === IN.RIGHT ? fwd : dir === IN.LEFT ? back : dir;
        GAME.run(1, d | (i % 3 === 0 ? bit : 0));
        if (A.mv === want) for (const q of [10, 22, 34]) if (A.mf === q && !seen[q]) { seen[q] = 1; shot(C[want].name + ' f' + q); }
        if (A.mv === want && A.mf > 36) break;
      }
    }
  `,
  // o supremo
  constantinoX: base + `
    let [A, B] = reset(240); A.meter = 100; A.ctnDebt = 60; A.ctnClock = 900;
    GAME.run(1, IN.SUPER); GAME.run(30); shot('corta a palma');
    for (let i = 0; i < 40; i++) { GAME.run(1); if (GAME.G.M.cine) break; }
    const G = GAME.G;
    const to = (f, nome) => { let k = 0; while (G.M.cine && G.M.cine.f < f && k++ < 400) { Supreme.camera(G); GAME.run(1); } Supreme.camera(G); shot(nome + ' ' + (G.M.cine ? G.M.cine.f : 'fim')); };
    to(10, 'preso'); to(30, 'o círculo se risca'); to(50, 'só a brasa'); to(66, 'o chão racha'); to(92, 'aquilo sobe'); to(106, 'sobe'); to(120, 'os olhos'); to(134, 'agarra');
    to(152, 'aperta'); to(186, 'leva à boca'); to(200, 'a boca abre'); to(209, 'a mordida'); to(216, 'depois'); to(232, 'afunda'); to(258, 'outro cigarro'); to(285, 'acabou');
    GAME.run(20); shot('volta');
  `,
  // de perto
  constantinoPerto: base + `
    const near = (A, z = 2.2, n = 1, bits = 0) => { for (let i = 0; i < n; i++) { Camera.over = { x: A.x + A.face * 10, y: A.y - 105, z, w: 1 }; GAME.run(1, typeof bits === 'function' ? bits(i) : bits); } };
    let [A] = reset(380);
    near(A, 2.6, 50); shot('guarda');
    near(A, 2.4, 14, IN.RIGHT); shot('andando');
    [A] = reset(200); near(A, 2.2, 1, IN.LIGHT); near(A, 2.2, 5); shot('direto');
    [A] = reset(200); near(A, 2.0, 1, IN.HEAVY); near(A, 2.0, 11); shot('garrafa no alto');
    [A] = reset(200); near(A, 2.0, 1, IN.HEAVY); near(A, 2.0, 16); shot('garrafada');
    [A] = reset(380); near(A, 2.0, 18, IN.SPECIAL); shot('pagando: palma cortada');
    [A] = reset(200); near(A, 2.0, 1, IN.HEAVY | IN.RIGHT); near(A, 2.0, 16); shot('palma do sinal');
    [A] = reset(200); near(A, 2.0, 1, IN.KICK); near(A, 2.0, 8); shot('chute');
    [A] = reset(380); A.ctnDebt = 100; near(A, 1.5, 30); shot('dívida cheia');
  `,
  // entrada e vitória, de perto
  constantinoCena: `
    GAME.reset('constantino', 'storm', 'storm');
    const [A, B] = GAME.G.M.fighters; A.x = -180; B.x = 180; A.face = 1; B.face = -1;
    playAnim(A, 'intro'); setState(A, 'intro');
    for (let i = 1; i <= 140; i++) { Camera.over = { x: A.x, y: -115, z: 1.9, w: 1 }; GAME.run(1); if ([20, 44, 58, 80, 108, 130].includes(i)) shot('entrada ' + i); }
    playAnim(A, 'victory'); setState(A, 'victory');
    for (let i = 1; i <= 130; i++) { Camera.over = { x: A.x, y: -115, z: 1.9, w: 1 }; GAME.run(1); if ([16, 50, 84, 112, 126].includes(i)) shot('vitória ' + i); }
  `,
  // luta de verdade com a IA
  constantinoLutas: `
    for (const b of ['constantino', 'ronin', 'hood', 'ninja']) {
      GAME.start({ p1: 'constantino', p2: b, stage: 'storm', cpu: ['aggressive', 'chaotic'], skipIntro: true, seed: b.length * 7 + 3 });
      GAME.G.M.fighters[0].meter = 100;
      for (let k = 0; k < 2; k++) { GAME.frames(300); shot('constantino x ' + b + ' t' + (k + 1)); }
    }
  `,
  // um golpe quadro a quadro, de perto: node tools/shot.mjs constantinoFilme:H (o número é o passo entre as capturas)
  constantinoFilme: (id = 'H', passo = '3', dist = '200', z = '1.35') => base + `
    const [A, B] = reset(${Number(dist)});
    const INP = ${INP};
    A.meter = 100;
    const fr = (bits) => { Camera.over = { x: (A.x + B.x) / 2, y: -120, z: ${Number(z)}, w: 1 }; GAME.run(1, bits); };
    fr(INP['${id}']);
    for (let i = 1; i <= 36; i++) { fr(0); if (i % ${Number(passo)} === 0) shot('${id} q' + i + ' [' + A.mv + ' ' + A.mf + ']'); }
  `,
  // um combo fluido inteiro, quadro a quadro: constantinoFluido:LCF:4
  constantinoFluido: (want = 'LC', passo = '4') => base + `
    const FIRST = { LC: ['L1', IN.LIGHT, 0], LCF: ['LF', IN.LIGHT, IN.RIGHT], LCD: ['LD', IN.LIGHT, IN.DOWN], LCU: ['LU', IN.LIGHT, IN.UP], LCB: ['LB', IN.LIGHT, IN.LEFT], KC: ['K', IN.KICK, 0], KCF: ['KF', IN.KICK, IN.RIGHT], KCD: ['KD', IN.KICK, IN.DOWN], KCU: ['KU', IN.KICK, IN.UP], KCB: ['KB', IN.KICK, IN.LEFT] };
    const [first, bit, dir] = FIRST['${want}'];
    const [A, B] = reset(100);
    let seen = 0;
    for (let i = 0; i < 260; i++) {
      Camera.over = { x: (A.x + B.x) / 2, y: Math.min(-110, (A.y + B.y) / 2 - 110), z: 1.25, w: 1 };
      const fwd = B.x >= A.x ? IN.RIGHT : IN.LEFT, back = fwd === IN.RIGHT ? IN.LEFT : IN.RIGHT;
      const d = dir === IN.RIGHT ? fwd : dir === IN.LEFT ? back : dir;
      const on = A.mv === '${want}';
      GAME.run(1, on ? 0 : d | (i % 3 === 0 ? bit : 0));
      if (A.mv === '${want}' && A.mf % ${Number(passo)} === 0 && A.mf !== seen) { seen = A.mf; shot('${want} ' + A.mf); }
      if (seen && A.mv !== '${want}') break;
    }
  `,
};
