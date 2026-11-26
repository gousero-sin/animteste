// Cenários de captura do Senhor do Sono (node tools/shot.mjs dream / dream2 / dreamSono / dreamSonhar / dream3 / dreamX / dreamPerto / dreamCena / dreamLutas / dreamFilme:<golpe>:<passo> / dreamFluido:<combo>:<passo>).
const base = `
  const C = CHARS.dream.moves;
  const reset = (dist, b = 'storm', st = 'abismo') => { GAME.reset('dream', b, st); const [A, B] = GAME.G.M.fighters; A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1; GAME.run(14); HUD.ann.length = 0; return [A, B]; };
`;
const INP = `{ L1: IN.LIGHT, L2: IN.LIGHT, H: IN.HEAVY, HF: IN.HEAVY | IN.RIGHT, HU: IN.HEAVY | IN.UP, HB: IN.HEAVY | IN.LEFT, HD: IN.HEAVY | IN.DOWN, K: IN.KICK, KF: IN.KICK | IN.RIGHT, KU: IN.KICK | IN.UP, KD: IN.KICK | IN.DOWN, KB: IN.KICK | IN.LEFT, SN: IN.SPECIAL, SF: IN.SPECIAL | IN.RIGHT, SD: IN.SPECIAL | IN.DOWN, SU: IN.SPECIAL | IN.UP, SB: IN.SPECIAL | IN.LEFT, X: IN.SUPER, LF: IN.LIGHT | IN.RIGHT, LU: IN.LIGHT | IN.UP, LD: IN.LIGHT | IN.DOWN, LB: IN.LIGHT | IN.LEFT }`;

export default {
  // visual e golpes de base
  dream: base + `
    let [A, B] = reset(380);
    GAME.run(50); shot('guarda');
    GAME.run(14, IN.RIGHT); shot('andando');
    GAME.run(2, IN.RIGHT); GAME.run(2); GAME.run(2, IN.RIGHT); GAME.run(18, IN.RIGHT); shot('correndo: a capa abre');
    [A, B] = reset(340); GAME.run(1, IN.UP); GAME.run(12); shot('pulo');
    GAME.run(4); GAME.run(1, IN.UP); GAME.run(5); shot('pulo duplo');
    const golpe = (bits, n, nome, dist = 170) => { [A, B] = reset(dist); GAME.run(1, bits); GAME.run(n); shot(nome); };
    golpe(IN.LIGHT, 6, 'leve: ' + C.L1.name);
    [A, B] = reset(170); GAME.run(1, IN.LIGHT); GAME.run(8); GAME.run(1, IN.LIGHT); GAME.run(6); shot('leve › leve: ' + C.L2.name);
    GAME.run(4); GAME.run(1, IN.LIGHT); GAME.run(9); shot('› ' + C.L3.name);
    golpe(IN.HEAVY, 12, 'pesado: a areia sobe');
    golpe(IN.HEAVY, 17, 'pesado: ' + C.H.name, 220);
    golpe(IN.HEAVY | IN.RIGHT, 16, '→ pesado: ' + C.HF.name, 340);
    golpe(IN.HEAVY | IN.UP, 12, '↑ pesado: ' + C.HU.name);
    golpe(IN.HEAVY | IN.DOWN, 17, '↓ pesado: ' + C.HD.name, 260);
    golpe(IN.HEAVY | IN.LEFT, 16, '← pesado: ' + C.HB.name);
    golpe(IN.KICK, 8, 'chute: ' + C.K.name);
    golpe(IN.KICK | IN.DOWN, 10, '↓ chute: ' + C.KD.name);
    golpe(IN.KICK | IN.UP, 9, '↑ chute: ' + C.KU.name);
    [A, B] = reset(130); GAME.run(1, 0, IN.HEAVY); GAME.run(18); shot('apanhando');
    [A, B] = reset(130); A.hp = 30; GAME.run(1, 0, IN.HEAVY | IN.RIGHT); GAME.run(40); shot('nocaute');
    GAME.run(60); shot('caído');
  `,
  // a areia: de longe e no chão
  dream2: base + `
    let A, B;
    const feitico = (bits, n, nome, dist = 460) => { [A, B] = reset(dist); GAME.run(1, bits); GAME.run(n); shot(nome); };
    feitico(IN.SPECIAL, 18, C.SN.name + ': o sopro');
    feitico(IN.SPECIAL, 60, 'a nuvem fica');
    feitico(IN.SPECIAL | IN.RIGHT, 24, C.SF.name);
    feitico(IN.SPECIAL | IN.RIGHT, 70, 'a mariposa procura');
    feitico(IN.SPECIAL | IN.DOWN, 30, C.SD.name);
    [A, B] = reset(330); GAME.run(1, IN.SPECIAL | IN.DOWN); GAME.run(40); GAME.run(40, 0, IN.LEFT); shot('quem pisa afunda');
    feitico(IN.SPECIAL | IN.UP, 14, C.SU.name, 220);
    [A, B] = reset(220); B.y = -200; B.vy = -200; GAME.run(1, IN.SPECIAL | IN.UP); GAME.run(18); shot('pega no ar');
    [A, B] = reset(240); GAME.run(1, IN.SPECIAL | IN.LEFT); GAME.run(10); shot(C.SB.name + ': desfaz-se');
    GAME.run(16); shot('reaparece');
    [A, B] = reset(280); GAME.run(1, IN.UP | IN.RIGHT); GAME.run(12); GAME.run(1, IN.SPECIAL); GAME.run(10); shot('no ar: ' + C.JS.name);
    [A, B] = reset(280); GAME.run(1, IN.UP | IN.RIGHT); GAME.run(12); GAME.run(1, IN.SPECIAL | IN.DOWN); GAME.run(18); shot('no ar ↓: ' + C.JSD.name);
  `,
  // o Sono: as faixas, o olho, o cochilo, acordar
  dreamSono: base + `
    let [A, B] = reset(360);
    B.snoSleep = 20; GAME.run(20); shot('sono 20');
    B.snoSleep = 40; GAME.run(20); shot('sonolento: anda a 90%');
    B.snoSleep = 72; GAME.run(20); shot('pesado: comandos atrasados');
    B.snoSleep = 95; GAME.run(20); shot('quase');
    B.snoSleep = 100; B.snoNapPend = true; GAME.run(12); shot('adormeceu de pé');
    GAME.run(40); shot('dormindo');
    GAME.run(60); shot('acordou: sono 40');
    [A, B] = reset(150); B.snoSleep = 100; B.snoNapPend = true; GAME.run(6); GAME.run(1, IN.HEAVY); GAME.run(18); shot('o golpe em quem dorme: ×1,35');
  `,
  // O Sonhar: entrar, lutar, acordar, quebrar
  dreamSonhar: base + `
    let [A, B] = reset(300);
    B.snoSleep = 80; GAME.run(1, IN.HEAVY | IN.DOWN); GAME.run(15); shot('o portão');
    GAME.run(10); shot('entrando');
    GAME.run(40); shot('o Sonhar');
    GAME.run(1, IN.SPECIAL); GAME.run(40); shot('nuvem pesadelo');
    A.x = -100; B.x = 100; GAME.run(1, IN.SPECIAL | IN.RIGHT); GAME.run(30); shot('mariposa pesadelo');
    GAME.run(60); GAME.run(1, IN.SPECIAL | IN.DOWN); GAME.run(50); shot('a boca');
    GAME.run(30); A.x = -60; B.x = 60; GAME.run(1, IN.SPECIAL | IN.UP); GAME.run(18); shot('redemoinho pesadelo');
    GAME.run(40); A.x = -60; B.x = 60; GAME.run(1, IN.HEAVY); GAME.run(30); shot('reserva na barra');
    A.snoRealmT = 4; GAME.run(8); shot('acorda sozinho: paga tudo');
    GAME.run(40); shot('depois');
    [A, B] = reset(120); B.snoSleep = 80; GAME.run(1, IN.HEAVY | IN.DOWN); GAME.run(50); B.snoDreamDmg = 90; A.x = -60; B.x = 60; GAME.run(1, 0, IN.KICK); GAME.run(10); shot('o sonho quebra');
    GAME.run(14); shot('vidro de areia');
  `,
  // combos fluidos: três momentos de cada
  dream3: base + `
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
  dreamX: base + `
    let [A, B] = reset(240); A.meter = 100;
    GAME.run(1, IN.SUPER); GAME.run(30); shot('oferece o punhado');
    for (let i = 0; i < 40; i++) { GAME.run(1); if (GAME.G.M.cine) break; }
    const G = GAME.G;
    const to = (f, nome) => { let k = 0; while (G.M.cine && G.M.cine.f < f && k++ < 500) { Supreme.camera(G); GAME.run(1); } Supreme.camera(G); shot(nome + ' ' + (G.M.cine ? G.M.cine.f : 'fim')); };
    to(20, 'a areia sobe'); to(48, 'adormece'); to(66, 'o chão some'); to(86, 'cai'); to(106, 'porta'); to(140, 'porta'); to(170, 'porta'); to(196, 'silêncio: estrelas'); to(212, 'linhas');
    to(222, 'os olhos'); to(240, 'as mãos'); to(262, 'aperto'); to(280, 'a ampulheta vira'); to(292, 'virou'); to(300, 'racha'); to(306, 'o golpe seco'); to(312, 'voa'); to(322, 'de pé'); to(330, 'acabou');
    GAME.run(20); shot('volta');
  `,
  // de perto
  dreamPerto: base + `
    const near = (A, z = 2.2, n = 1, bits = 0, dy = 125) => { for (let i = 0; i < n; i++) { Camera.over = { x: A.x + A.face * 10, y: A.y - dy, z, w: 1 }; GAME.run(1, typeof bits === 'function' ? bits(i) : bits); } };
    let [A] = reset(380);
    near(A, 2.4, 50); shot('guarda');
    near(A, 4.2, 4, 0, 190); shot('o rosto e o elmo');
    near(A, 2.4, 14, IN.RIGHT); shot('andando');
    [A] = reset(200); near(A, 2.2, 1, IN.LIGHT); near(A, 2.2, 6); shot('dedo');
    [A] = reset(200); near(A, 1.8, 1, IN.HEAVY); near(A, 1.8, 13); shot('a mão sobe');
    [A] = reset(200); near(A, 1.8, 1, IN.HEAVY); near(A, 1.8, 17); shot('mão soberana');
    [A] = reset(200); near(A, 1.9, 1, IN.HEAVY | IN.RIGHT); near(A, 1.9, 16); shot('decreto');
    [A] = reset(200); near(A, 2.0, 1, IN.KICK); near(A, 2.0, 8); shot('chute');
  `,
  // entrada e vitória, de perto
  dreamCena: `
    GAME.reset('dream', 'storm', 'abismo');
    const [A, B] = GAME.G.M.fighters; A.x = -180; B.x = 180; A.face = 1; B.face = -1;
    playAnim(A, 'intro'); setState(A, 'intro');
    for (let i = 1; i <= 150; i++) { Camera.over = { x: A.x, y: -125, z: 1.8, w: 1 }; GAME.run(1); if ([20, 50, 70, 90, 108, 132, 146].includes(i)) shot('entrada ' + i); }
    playAnim(A, 'victory'); setState(A, 'victory');
    for (let i = 1; i <= 150; i++) { Camera.over = { x: A.x, y: -125, z: 1.8, w: 1 }; GAME.run(1); if ([18, 40, 90, 130, 148].includes(i)) shot('vitória ' + i); }
  `,
  // a seleção: o cartão e a prévia dele
  dreamSelecao: `
    const press = (code) => { window.dispatchEvent(new KeyboardEvent('keydown', { code, key: code })); GAME.frames(2); window.dispatchEvent(new KeyboardEvent('keyup', { code, key: code })); GAME.frames(2); };
    GAME.screen('select', { mode: 'cpu' }); GAME.frames(30);
    SelectScreen.cursor[0] = ROSTER_ORDER.indexOf('dream');
    GAME.frames(100); shot('seleção: ' + CHARS.dream.name);
    GAME.frames(160); shot('prévia');
  `,
  // luta de verdade com a IA
  dreamLutas: `
    for (const b of ['dream', 'ronin', 'hood', 'ninja']) {
      GAME.start({ p1: 'dream', p2: b, stage: 'abismo', cpu: ['aggressive', 'chaotic'], skipIntro: true, seed: b.length * 7 + 3 });
      GAME.G.M.fighters[0].meter = 100;
      for (let k = 0; k < 3; k++) { GAME.frames(300); shot('sono x ' + b + ' t' + (k + 1)); }
    }
  `,
  // um golpe quadro a quadro, de perto: node tools/shot.mjs dreamFilme:H (o número é o passo entre as capturas)
  dreamFilme: (id = 'H', passo = '3', dist = '200', z = '1.25') => base + `
    const [A, B] = reset(${Number(dist)});
    const INP = ${INP};
    A.meter = 100;
    const fr = (bits) => { Camera.over = { x: (A.x + B.x) / 2, y: -135, z: ${Number(z)}, w: 1 }; GAME.run(1, bits); };
    fr(INP['${id}']);
    for (let i = 1; i <= 36; i++) { fr(0); if (i % ${Number(passo)} === 0) shot('${id} q' + i + ' [' + A.mv + ' ' + A.mf + ']'); }
  `,
  // um combo fluido inteiro, quadro a quadro: dreamFluido:LCF:4
  dreamFluido: (want = 'LC', passo = '4') => base + `
    const FIRST = { LC: ['L1', IN.LIGHT, 0], LCF: ['LF', IN.LIGHT, IN.RIGHT], LCD: ['LD', IN.LIGHT, IN.DOWN], LCU: ['LU', IN.LIGHT, IN.UP], LCB: ['LB', IN.LIGHT, IN.LEFT], KC: ['K', IN.KICK, 0], KCF: ['KF', IN.KICK, IN.RIGHT], KCD: ['KD', IN.KICK, IN.DOWN], KCU: ['KU', IN.KICK, IN.UP], KCB: ['KB', IN.KICK, IN.LEFT] };
    const [first, bit, dir] = FIRST['${want}'];
    const [A, B] = reset(100);
    let seen = 0;
    for (let i = 0; i < 260; i++) {
      Camera.over = { x: (A.x + B.x) / 2, y: Math.min(-130, (A.y + B.y) / 2 - 130), z: 1.1, w: 1 };
      const fwd = B.x >= A.x ? IN.RIGHT : IN.LEFT, back = fwd === IN.RIGHT ? IN.LEFT : IN.RIGHT;
      const d = dir === IN.RIGHT ? fwd : dir === IN.LEFT ? back : dir;
      const on = A.mv === '${want}';
      GAME.run(1, on ? 0 : d | (i % 3 === 0 ? bit : 0));
      if (A.mv === '${want}' && A.mf % ${Number(passo)} === 0 && A.mf !== seen) { seen = A.mf; shot('${want} ' + A.mf); }
      if (seen && A.mv !== '${want}') break;
    }
  `,
};
