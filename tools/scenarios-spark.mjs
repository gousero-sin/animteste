// Cenários de captura da Faísca (node tools/shot.mjs spark / sparkPatins / sparkParede / sparkRastro / sparkZona / spark2 / spark3 /
// sparkX / sparkPerto / sparkCena / sparkLutas / sparkHud / sparkFilme:<golpe>:<passo> / sparkFluido:<combo>:<passo>).
const base = `
  const C = CHARS.spark.moves;
  const reset = (dist, b = 'storm', st = 'storm') => { GAME.reset('spark', b, st); const [A, B] = GAME.G.M.fighters; A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1; GAME.run(14); HUD.ann.length = 0; return [A, B]; };
  const hold = (bits, n) => { for (let i = 0; i < n; i++) GAME.run(1, bits); };
`;
const INP = `{ L1: IN.LIGHT, L2: IN.LIGHT, H: IN.HEAVY, HF: IN.HEAVY | IN.RIGHT, HU: IN.HEAVY | IN.UP, HB: IN.HEAVY | IN.LEFT, HD: IN.HEAVY | IN.DOWN, K: IN.KICK, KF: IN.KICK | IN.RIGHT, KU: IN.KICK | IN.UP, KD: IN.KICK | IN.DOWN, KB: IN.KICK | IN.LEFT, SN: IN.SPECIAL, SF: IN.SPECIAL | IN.RIGHT, SD: IN.SPECIAL | IN.DOWN, SU: IN.SPECIAL | IN.UP, SB: IN.SPECIAL | IN.LEFT, X: IN.SUPER, LF: IN.LIGHT | IN.RIGHT, LU: IN.LIGHT | IN.UP, LD: IN.LIGHT | IN.DOWN, LB: IN.LIGHT | IN.LEFT }`;

export default {
  // visual e golpes de base
  spark: base + `
    let [A, B] = reset(380);
    GAME.run(40); shot('a pose base: deslizando');
    hold(IN.RIGHT, 16); shot('remando');
    [A, B] = reset(380); A.x = -700; hold(IN.RIGHT, 50); shot('embalada: o lenço estica');
    [A, B] = reset(340); GAME.run(1, IN.UP); GAME.run(10); shot('pulo');
    GAME.run(4); GAME.run(1, IN.UP); GAME.run(5); shot('pulo duplo');
    const golpe = (bits, n, nome, dist = 170) => { [A, B] = reset(dist); GAME.run(1, bits); GAME.run(n); shot(nome); };
    golpe(IN.LIGHT, 5, 'leve: ' + C.L1.name);
    [A, B] = reset(170); GAME.run(1, IN.LIGHT); GAME.run(8); GAME.run(1, IN.LIGHT); GAME.run(6); shot('› ' + C.L2.name);
    GAME.run(4); GAME.run(1, IN.LIGHT); GAME.run(8); shot('› ' + C.L3.name);
    golpe(IN.HEAVY, 15, 'pesado: ' + C.H.name);
    golpe(IN.HEAVY | IN.RIGHT, 13, '→ pesado: ' + C.HF.name, 300);
    golpe(IN.HEAVY | IN.UP, 11, '↑ pesado: ' + C.HU.name);
    golpe(IN.HEAVY | IN.DOWN, 14, '↓ pesado: ' + C.HD.name, 260);
    golpe(IN.HEAVY | IN.LEFT, 15, '← pesado: ' + C.HB.name);
    golpe(IN.KICK, 8, 'chute: ' + C.K.name);
    golpe(IN.KICK | IN.DOWN, 9, '↓ chute: ' + C.KD.name);
    golpe(IN.KICK | IN.UP, 9, '↑ chute: ' + C.KU.name);
    [A, B] = reset(130); GAME.run(1, 0, IN.HEAVY); GAME.run(18); shot('apanhando');
    [A, B] = reset(130); A.hp = 30; GAME.run(1, 0, IN.HEAVY | IN.RIGHT); GAME.run(40); shot('nocaute: boneco de pano');
    GAME.run(60); shot('caída');
  `,
  // a inércia: arrancada, deslizar, derrapar, toe-stop, de costas, ollie levando velocidade
  sparkPatins: base + `
    let [A, B] = reset(900, 'storm');
    A.x = -880; B.x = 40;
    hold(IN.RIGHT, 8); shot('arranca: ' + Math.round(A.vx));
    hold(IN.RIGHT, 22); shot('rema: ' + Math.round(A.vx));
    hold(IN.RIGHT, 34); shot('quase no máximo: ' + Math.round(A.vx));
    GAME.run(18); shot('soltou: desliza ' + Math.round(A.vx));
    [A, B] = reset(900); A.x = -880; B.x = 40; hold(IN.RIGHT, 48); hold(IN.LEFT, 6); shot('derrapa: ' + Math.round(A.vx));
    hold(IN.LEFT, 8); shot('derrapa: ' + Math.round(A.vx));
    [A, B] = reset(900); A.x = -880; B.x = 40; hold(IN.RIGHT, 48); hold(IN.DOWN, 6); shot('toe-stop: ' + Math.round(A.vx));
    [A, B] = reset(600); hold(IN.LEFT, 24); shot('de costas: ' + Math.round(A.vx));
    [A, B] = reset(900); A.x = -880; B.x = 40; hold(IN.RIGHT, 46); GAME.run(1, IN.UP | IN.RIGHT); GAME.run(14, IN.RIGHT); shot('pulo leva a velocidade: ' + Math.round(A.vx));
    [A, B] = reset(900); A.x = -600; B.x = -240; hold(IN.RIGHT, 40); shot('batendo no oponente: ' + Math.round(A.vx));
  `,
  // meia-lua: subida, topo, volta e golpe na saída
  sparkParede: base + `
    let [A, B] = reset(800); A.x = 250; B.x = 40; A.face = 1;
    const go = () => { let k = 0; while (A.st !== 'fscPipe' && k++ < 120) GAME.run(1, IN.RIGHT); };
    Camera.over = { x: 760, y: -180, z: 1.2, w: 1 };
    go(); GAME.run(1); shot('entra na curva');
    for (const n of [5, 6, 8, 3, 6, 6, 5, 3]) { Camera.over = { x: 760, y: -180, z: 1.2, w: 1 }; GAME.run(n); shot(A.st + ' t' + (A.fscPipe ? A.fscPipe.t : '-') + ' y' + Math.round(A.y)); }
    Camera.over = { x: 700, y: -160, z: 1.1, w: 1 }; GAME.run(10); shot('voltou: ' + Math.round(A.vx));
    Camera.over = null;
    [A, B] = reset(800); A.x = 300; B.x = 500; A.face = 1; B.face = -1;
    B.x = 120; go(); Camera.over = { x: 700, y: -160, z: 1.0, w: 1 }; GAME.run(30); GAME.run(1, IN.KICK); GAME.run(14); shot('golpe na saída: ' + (A.mv || '-'));
  `,
  // o rastro no chão
  sparkRastro: base + `
    let [A, B] = reset(700, 'storm'); A.x = -880; B.x = -100; A.fscRoll = 72;
    hold(IN.RIGHT, 60); shot('embalo ' + Math.round(A.fscRoll) + ': riscando');
    hold(IN.LEFT, 10); shot('derrapa sobre o risco');
    GAME.run(40); shot('o chão riscado');
    [A, B] = reset(380); A.fscRoll = 90; A.fscLast = ['L1', 'K', 'SN', 'H', 'LF', 'KF']; A.fscTrail = []; for (let b = -8; b < 8; b++) A.fscTrail.push({ b, x: b * 50, t: GAME.G.M.frame + 300 }); B.x = 60; A.x = -300; GAME.run(40); shot('oponente em cima do risco: ' + B.hp);
  `,
  // a Zona, a HUD e os rótulos de manobra
  sparkZona: base + `
    let [A, B] = reset(240); A.fscRoll = 40;
    GAME.run(10); shot('embalo 40');
    [A, B] = reset(160); GAME.run(1, IN.LIGHT); GAME.run(6); shot('manobra'); GAME.run(2, IN.LIGHT); GAME.run(10); shot('manobra 2');
    [A, B] = reset(200); A.fscLast = ['L1']; GAME.run(1, IN.LIGHT); GAME.run(6); shot('repetiu');
    [A, B] = reset(380); A.fscRoll = 99.9; A.x = -500; hold(IN.RIGHT, 8); shot('na zona');
    hold(IN.RIGHT, 30); shot('na zona, rolando');
    GAME.run(40); shot('na zona');
    A.fscZoneT = 4; GAME.run(10); shot('acabou: embalo ' + Math.round(A.fscRoll));
  `,
  // especiais
  spark2: base + `
    let A, B;
    const esp = (bits, n, nome, dist = 420) => { [A, B] = reset(dist); GAME.run(1, bits); GAME.run(n); shot(nome); };
    esp(IN.SPECIAL, 12, C.SN.name + ': o chute');
    esp(IN.SPECIAL, 26, C.SN.name + ': corre');
    esp(IN.SPECIAL | IN.RIGHT, 6, C.SF.name + ': entra', 280);
    esp(IN.SPECIAL | IN.RIGHT, 12, C.SF.name, 280);
    esp(IN.SPECIAL | IN.DOWN, 12, C.SD.name, 340);
    esp(IN.SPECIAL | IN.DOWN, 22, C.SD.name + ': risca', 340);
    esp(IN.SPECIAL | IN.UP, 8, C.SU.name, 150);
    esp(IN.SPECIAL | IN.LEFT, 8, C.SB.name, 170);
    esp(IN.SPECIAL | IN.LEFT, 14, C.SB.name + ': do outro lado', 170);
    esp(IN.SPECIAL | IN.LEFT, 24, C.SB.name + ': sai embalada', 170);
    [A, B] = reset(240); GAME.run(1, IN.UP | IN.RIGHT); GAME.run(12); GAME.run(1, IN.SPECIAL); GAME.run(9); shot('no ar: ' + C.JS.name);
    [A, B] = reset(240); GAME.run(1, IN.UP | IN.RIGHT); GAME.run(12); GAME.run(1, IN.SPECIAL | IN.DOWN); GAME.run(12); shot('no ar ↓: ' + C.JSD.name);
    GAME.run(12); shot('o pouso');
    [A, B] = reset(240); GAME.run(1, IN.UP | IN.RIGHT); GAME.run(12); GAME.run(1, IN.HEAVY | IN.DOWN); GAME.run(10); shot('no ar ↓: ' + C.JHD.name);
  `,
  // combos fluidos: três momentos de cada
  spark3: base + `
    const TRIES = [['L1', IN.LIGHT, 0], ['LF', IN.LIGHT, IN.RIGHT], ['LD', IN.LIGHT, IN.DOWN], ['LU', IN.LIGHT, IN.UP], ['LB', IN.LIGHT, IN.LEFT], ['K', IN.KICK, 0], ['KF', IN.KICK, IN.RIGHT], ['KD', IN.KICK, IN.DOWN], ['KU', IN.KICK, IN.UP], ['KB', IN.KICK, IN.LEFT]];
    const FIN = { L1: 'LC', LF: 'LCF', LD: 'LCD', LU: 'LCU', LB: 'LCB', K: 'KC', KF: 'KCF', KD: 'KCD', KU: 'KCU', KB: 'KCB' };
    for (const [first, bit, dir] of TRIES) {
      const [A, B] = reset(100);
      const want = FIN[first], seen = {};
      for (let i = 0; i < 170; i++) {
        const fwd = B.x >= A.x ? IN.RIGHT : IN.LEFT, back = fwd === IN.RIGHT ? IN.LEFT : IN.RIGHT;
        const d = dir === IN.RIGHT ? fwd : dir === IN.LEFT ? back : dir;
        GAME.run(1, d | (i % 3 === 0 ? bit : 0));
        if (A.mv === want) for (const q of [8, 18, 29]) if (A.mf === q && !seen[q]) { seen[q] = 1; shot(C[want].name + ' f' + q); }
        if (A.mv === want && A.mf > 30) break;
      }
    }
  `,
  // o supremo
  sparkX: base + `
    let [A, B] = reset(260); A.meter = 100; A.fscRoll = 80;
    GAME.run(1, IN.SUPER); GAME.run(24); shot('o fone');
    for (let i = 0; i < 50; i++) { GAME.run(1); if (GAME.G.M.cine) break; }
    const G = GAME.G;
    const to = (f, nome) => { let k = 0; while (G.M.cine && G.M.cine.f < f && k++ < 400) { Supreme.camera(G); GAME.run(1); } Supreme.camera(G); shot(nome + ' ' + (G.M.cine ? G.M.cine.f : 'fim')); };
    to(8, 'o tempo para'); to(22, 'parede 1'); to(36, 'o céu'); to(49, 'parede 2'); to(63, 'atravessa'); to(84, 'volta 2'); to(103, 'atravessa'); to(118, 'volta 3'); to(133, 'atravessa');
    to(150, 'freia'); to(170, 'de costas'); to(198, 'o estalo'); to(205, 'o tempo volta'); to(209, 'bate tudo'); to(226, 'depois'); to(262, 'fim');
    GAME.run(20); shot('volta');
  `,
  // a HUD em tamanho natural: conta-giros, faixa vermelha, as oito manobras
  sparkHud: base + `
    let [A, B] = reset(300); A.fscRoll = 55; A.fscScore = 4210; A.fscLast = ['L1', 'L2', 'K', 'L1', 'SF', 'HF']; GAME.run(4); shot('embalo 55');
    [A, B] = reset(300); A.fscRoll = 80; A.fscScore = 9870; A.x = -400; hold(IN.RIGHT, 20); shot('riscando');
    [A, B] = reset(300); GAME.reset('storm', 'spark', 'storm'); const FF = GAME.G.M.fighters; FF[1].fscRoll = 99.9; GAME.run(30, 0, IN.LEFT); shot('do outro lado, na zona');
  `,
  // de perto
  sparkPerto: base + `
    const near = (A, z = 2.2, n = 1, bits = 0) => { for (let i = 0; i < n; i++) { Camera.over = { x: A.x + A.face * 10, y: A.y - 95, z, w: 1 }; GAME.run(1, typeof bits === 'function' ? bits(i) : bits); } };
    let [A] = reset(380);
    near(A, 2.8, 50); shot('pose base');
    near(A, 2.4, 14, IN.RIGHT); shot('remando');
    [A] = reset(600); A.x = -700; near(A, 2.0, 55, IN.RIGHT); shot('embalada');
    [A] = reset(600); A.x = -700; near(A, 2.0, 45, IN.RIGHT); near(A, 2.0, 7, IN.LEFT); shot('derrapando');
    [A] = reset(200); near(A, 2.2, 1, IN.LIGHT); near(A, 2.2, 5); shot('cotovelada');
    [A] = reset(200); near(A, 2.0, 1, IN.HEAVY); near(A, 2.0, 15); shot('capacete');
    [A] = reset(200); near(A, 2.0, 1, IN.KICK); near(A, 2.0, 8); shot('patada de roda');
    [A] = reset(240); near(A, 2.0, 1, IN.SPECIAL | IN.RIGHT); near(A, 2.0, 12); shot('powerslide');
  `,
  // entrada e vitória, de perto
  sparkCena: `
    GAME.reset('spark', 'storm', 'storm');
    const [A, B] = GAME.G.M.fighters; A.x = -180; B.x = 180; A.face = 1; B.face = -1;
    playAnim(A, 'intro'); setState(A, 'intro');
    for (let i = 1; i <= 140; i++) { Camera.over = { x: A.x, y: -105, z: 1.9, w: 1 }; GAME.run(1); if ([20, 44, 58, 80, 100, 130].includes(i)) shot('entrada ' + i); }
    playAnim(A, 'victory'); setState(A, 'victory');
    for (let i = 1; i <= 130; i++) { Camera.over = { x: A.x, y: -105, z: 1.9, w: 1 }; GAME.run(1); if ([16, 34, 60, 100, 126].includes(i)) shot('vitória ' + i); }
  `,
  // luta de verdade com a IA
  sparkLutas: `
    for (const b of ['spark', 'ronin', 'hood', 'ninja']) {
      GAME.start({ p1: 'spark', p2: b, stage: 'storm', cpu: ['aggressive', 'chaotic'], skipIntro: true, seed: b.length * 7 + 3 });
      GAME.G.M.fighters[0].meter = 100;
      for (let k = 0; k < 2; k++) { GAME.frames(300); shot('faísca x ' + b + ' t' + (k + 1)); }
    }
  `,
  // um golpe quadro a quadro, de perto: node tools/shot.mjs sparkFilme:H (o número é o passo entre as capturas)
  sparkFilme: (id = 'H', passo = '3', dist = '200', z = '1.35') => base + `
    const [A, B] = reset(${Number(dist)});
    const INP = ${INP};
    A.meter = 100;
    const fr = (bits) => { Camera.over = { x: (A.x + B.x) / 2, y: -120, z: ${Number(z)}, w: 1 }; GAME.run(1, bits); };
    fr(INP['${id}']);
    for (let i = 1; i <= 36; i++) { fr(0); if (i % ${Number(passo)} === 0) shot('${id} q' + i + ' [' + A.mv + ' ' + A.mf + ']'); }
  `,
  // um combo fluido inteiro, quadro a quadro: sparkFluido:LCF:4
  sparkFluido: (want = 'LC', passo = '4') => base + `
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
