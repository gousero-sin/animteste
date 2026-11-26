// Cenários de captura da Iara das Marés (node tools/shot.mjs tide / tide2 / tideAgua / tide3 / tideX / tidePerto / tideCena / tideLutas / tideFilme:<golpe>:<passo> / tideFluido:<combo>:<passo>).
const base = `
  const C = CHARS.tide.moves;
  const reset = (dist, b = 'storm', st = 'storm') => { GAME.reset('tide', b, st); const [A, B] = GAME.G.M.fighters; A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1; GAME.run(14); HUD.ann.length = 0; return [A, B]; };
  const hold = (bits, n) => { for (let i = 0; i < n; i++) GAME.run(1, bits); };
  // põe água no chão sem passar por golpe, tirando do reservatório (a soma continua 100)
  const wet = (A, x, n) => { A.tdeHeld -= n; const c = Math.max(0, Math.min(47, Math.floor((x + 1000) / (2000 / 48)))); A.tdeFloor[c] += n * 0.5; A.tdeFloor[Math.max(0, c - 1)] += n * 0.25; A.tdeFloor[Math.min(47, c + 1)] += n * 0.25; };
`;
const INP = `{ L1: IN.LIGHT, L2: IN.LIGHT, H: IN.HEAVY, HF: IN.HEAVY | IN.RIGHT, HU: IN.HEAVY | IN.UP, HB: IN.HEAVY | IN.LEFT, HD: IN.HEAVY | IN.DOWN, K: IN.KICK, KF: IN.KICK | IN.RIGHT, KU: IN.KICK | IN.UP, KD: IN.KICK | IN.DOWN, KB: IN.KICK | IN.LEFT, SN: IN.SPECIAL, SF: IN.SPECIAL | IN.RIGHT, SD: IN.SPECIAL | IN.DOWN, SU: IN.SPECIAL | IN.UP, SB: IN.SPECIAL | IN.LEFT, X: IN.SUPER, LF: IN.LIGHT | IN.RIGHT, LU: IN.LIGHT | IN.UP, LD: IN.LIGHT | IN.DOWN, LB: IN.LIGHT | IN.LEFT }`;

export default {
  // visual e golpes de base
  tide: base + `
    let [A, B] = reset(380);
    GAME.run(40); shot('guarda');
    GAME.run(14, IN.RIGHT); shot('andando');
    GAME.run(2, IN.RIGHT); GAME.run(2); GAME.run(2, IN.RIGHT); GAME.run(18, IN.RIGHT); shot('correndo: o cabelo vai atrás');
    [A, B] = reset(340); GAME.run(1, IN.UP); GAME.run(10); shot('pulo');
    GAME.run(4); GAME.run(1, IN.UP); GAME.run(5); shot('pulo duplo');
    const golpe = (bits, n, nome, dist = 170) => { [A, B] = reset(dist); GAME.run(1, bits); GAME.run(n); shot(nome); };
    golpe(IN.LIGHT, 5, 'leve: ' + C.L1.name);
    [A, B] = reset(170); GAME.run(1, IN.LIGHT); GAME.run(8); GAME.run(1, IN.LIGHT); GAME.run(6); shot('leve › leve: ' + C.L2.name);
    GAME.run(4); GAME.run(1, IN.LIGHT); GAME.run(8); shot('› ' + C.L3.name);
    golpe(IN.HEAVY, 11, 'pesado: o globo sobe');
    golpe(IN.HEAVY, 16, 'pesado: ' + C.H.name);
    golpe(IN.HEAVY | IN.RIGHT, 15, '→ pesado: ' + C.HF.name, 300);
    golpe(IN.HEAVY | IN.UP, 11, '↑ pesado: ' + C.HU.name);
    golpe(IN.HEAVY | IN.DOWN, 16, '↓ pesado: ' + C.HD.name, 260);
    golpe(IN.HEAVY | IN.LEFT, 18, '← pesado: ' + C.HB.name);
    golpe(IN.KICK, 8, 'chute: ' + C.K.name);
    golpe(IN.KICK | IN.DOWN, 10, '↓ chute: ' + C.KD.name);
    golpe(IN.KICK | IN.UP, 9, '↑ chute: ' + C.KU.name);
    [A, B] = reset(130); GAME.run(1, 0, IN.HEAVY); GAME.run(18); shot('apanhando');
    [A, B] = reset(130); A.hp = 30; GAME.run(1, 0, IN.HEAVY | IN.RIGHT); GAME.run(40); shot('nocaute');
    GAME.run(60); shot('caída');
  `,
  // especiais
  tide2: base + `
    let A, B;
    const feitico = (bits, n, nome, dist = 420) => { [A, B] = reset(dist); GAME.run(1, bits); GAME.run(n); shot(nome); };
    feitico(IN.SPECIAL, 16, C.SN.name + ': sai');
    feitico(IN.SPECIAL, 40, C.SN.name + ': vira poça');
    [A, B] = reset(600); wet(A, A.x - 60, 12); GAME.run(40); GAME.run(1, IN.SPECIAL | IN.RIGHT); GAME.run(20); shot(C.SF.name + ' pouca água');
    [A, B] = reset(600); wet(A, A.x - 60, 50); GAME.run(6); GAME.run(1, IN.SPECIAL | IN.RIGHT); GAME.run(14); shot(C.SF.name + ' 50: saindo');
    GAME.run(14); shot(C.SF.name + ' 50: viajando');
    GAME.run(14); shot(C.SF.name + ' 50: chega');
    [A, B] = reset(420); GAME.run(1, IN.SPECIAL | IN.RIGHT); GAME.run(20); shot(C.SF.name + ' seca: borrifo');
    [A, B] = reset(420); wet(A, B.x, 24); GAME.run(20); GAME.run(1, IN.SPECIAL | IN.DOWN); GAME.run(18); shot(C.SD.name + ': a corcova');
    GAME.run(10); shot(C.SD.name + ': sobe');
    [A, B] = reset(420); GAME.run(1, IN.SPECIAL | IN.DOWN); GAME.run(26); shot(C.SD.name + ' sem água: colado nela');
    [A, B] = reset(160); wet(A, A.x, 16); GAME.run(10); B.y = -160; B.vy = -200; GAME.run(1, IN.SPECIAL | IN.UP); GAME.run(10); shot(C.SU.name);
    [A, B] = reset(460); for (const x of [-500, -200, 40, 300, 560]) wet(A, x, 10); wet(A, B.x, 10); GAME.run(40); shot('água espalhada');
    GAME.run(1, IN.SPECIAL | IN.LEFT); GAME.run(26); shot(C.SB.name + ': o fluxo volta');
    GAME.run(26); shot(C.SB.name + ': arrasta');
    GAME.run(40); shot(C.SB.name + ': chega');
    [A, B] = reset(300); GAME.run(1, IN.HEAVY | IN.LEFT); GAME.run(40); shot(C.HB.name);
    [A, B] = reset(240); GAME.run(1, IN.UP | IN.RIGHT); GAME.run(12); GAME.run(1, IN.SPECIAL); GAME.run(20); shot('no ar: ' + C.JS.name);
    GAME.run(24); shot('a chuva cai');
    [A, B] = reset(300); wet(A, A.x + 60, 24); GAME.run(8); GAME.run(1, IN.UP | IN.RIGHT); GAME.run(12); GAME.run(1, IN.SPECIAL | IN.DOWN); GAME.run(12); shot('no ar ↓: ' + C.JSD.name);
    GAME.run(14); shot('sumiu na poça');
    GAME.run(22); shot('reaparece');
  `,
  // a mecânica: poças, ondas, marcas, HUD
  tideAgua: base + `
    let [A, B] = reset(380);
    A.tdeHeld = 100; GAME.run(10); shot('cheia: seis globos');
    wet(A, -200, 60); GAME.run(2); shot('60 no chão: acabou de cair');
    GAME.run(20); shot('escorrendo');
    GAME.run(60); shot('poça aberta');
    A.tdeHeld = 8; A.tdeFloor[20] += 32; GAME.run(30); shot('quase seca: cabelo fino e a seta');
    GAME.run(1, IN.SPECIAL); GAME.run(12); shot('recusa: SEM ÁGUA');
    [A, B] = reset(380); A.tdeHeld = 0; A.tdeFloor.fill(100 / 48); GAME.run(30); shot('palco alagado');
    B.x = -60; GAME.run(30, 0, IN.RIGHT); shot('oponente atolado');
    GAME.run(14, IN.RIGHT); shot('ela desliza');
  `,
  // combos fluidos: três momentos de cada
  tide3: base + `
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
  tideX: base + `
    let [A, B] = reset(240); A.meter = 100; wet(A, -300, 30); wet(A, 200, 30); GAME.run(50);
    GAME.run(1, IN.SUPER); GAME.run(26); shot('chama a água');
    for (let i = 0; i < 40; i++) { GAME.run(1); if (GAME.G.M.cine) break; }
    const G = GAME.G;
    const to = (f, nome) => { let k = 0; while (G.M.cine && G.M.cine.f < f && k++ < 400) { Supreme.camera(G); GAME.run(1); } Supreme.camera(G); shot(nome + ' ' + (G.M.cine ? G.M.cine.f : 'fim')); };
    to(10, 'a água corre'); to(30, 'volta toda'); to(50, 'a onda nasce'); to(76, 'sobe'); to(96, 'enche a tela'); to(108, 'fecha'); to(114, 'engole'); to(124, 'embaixo');
    to(140, 'a esfera'); to(156, 'do escuro'); to(162, 'os olhos'); to(172, 'as mãos'); to(190, 'aperta'); to(228, 'aperta mais'); to(250, 'a pressão'); to(268, 'quase');
    to(271, 'implode'); to(280, 'desaba'); to(292, 'tsunami'); to(310, 'varre'); to(335, 'alagado');
    GAME.run(20); shot('volta'); GAME.run(50); shot('palco alagado');
  `,
  // de perto
  tidePerto: base + `
    const near = (A, z = 2.2, n = 1, bits = 0) => { for (let i = 0; i < n; i++) { Camera.over = { x: A.x + A.face * 10, y: A.y - 105, z, w: 1 }; GAME.run(1, typeof bits === 'function' ? bits(i) : bits); } };
    let [A] = reset(380);
    near(A, 2.6, 50); shot('guarda');
    near(A, 2.4, 14, IN.RIGHT); shot('andando');
    [A] = reset(200); near(A, 2.2, 1, IN.LIGHT); near(A, 2.2, 5); shot('tapa');
    [A] = reset(200); near(A, 2.0, 1, IN.HEAVY); near(A, 2.0, 11); shot('globo no alto');
    [A] = reset(200); near(A, 2.0, 1, IN.HEAVY); near(A, 2.0, 16); shot('globo esmagado');
    [A] = reset(200); near(A, 2.0, 1, IN.HEAVY | IN.RIGHT); near(A, 2.0, 16); shot('lança de jato');
    [A] = reset(200); near(A, 2.0, 1, IN.KICK); near(A, 2.0, 8); shot('chute');
    [A] = reset(380); A.tdeHeld = 6; near(A, 2.4, 60); shot('seca');
  `,
  // entrada e vitória, de perto
  tideCena: `
    GAME.reset('tide', 'storm', 'storm');
    const [A, B] = GAME.G.M.fighters; A.x = -180; B.x = 180; A.face = 1; B.face = -1;
    playAnim(A, 'intro'); setState(A, 'intro');
    for (let i = 1; i <= 140; i++) { Camera.over = { x: A.x, y: -115, z: 1.9, w: 1 }; GAME.run(1); if ([14, 40, 60, 84, 112, 134].includes(i)) shot('entrada ' + i); }
    playAnim(A, 'victory'); setState(A, 'victory');
    for (let i = 1; i <= 130; i++) { Camera.over = { x: A.x, y: -115, z: 1.9, w: 1 }; GAME.run(1); if ([16, 50, 84, 112].includes(i)) shot('vitória ' + i); }
  `,
  // luta de verdade com a IA
  tideLutas: `
    for (const b of ['tide', 'ronin', 'hood', 'ninja']) {
      GAME.start({ p1: 'tide', p2: b, stage: 'storm', cpu: ['aggressive', 'chaotic'], skipIntro: true, seed: b.length * 7 + 3 });
      GAME.G.M.fighters[0].meter = 100;
      for (let k = 0; k < 2; k++) { GAME.frames(300); shot('iara x ' + b + ' t' + (k + 1)); }
    }
  `,
  // um golpe quadro a quadro, de perto: node tools/shot.mjs tideFilme:H (o número é o passo entre as capturas)
  tideFilme: (id = 'H', passo = '3', dist = '200', z = '1.35') => base + `
    const [A, B] = reset(${Number(dist)});
    const INP = ${INP};
    A.meter = 100;
    const fr = (bits) => { Camera.over = { x: (A.x + B.x) / 2, y: -120, z: ${Number(z)}, w: 1 }; GAME.run(1, bits); };
    fr(INP['${id}']);
    for (let i = 1; i <= 36; i++) { fr(0); if (i % ${Number(passo)} === 0) shot('${id} q' + i + ' [' + A.mv + ' ' + A.mf + ']'); }
  `,
  // um combo fluido inteiro, quadro a quadro: tideFluido:LCF:4
  tideFluido: (want = 'LC', passo = '4') => base + `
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
