// Cenários de captura de Destiny (node tools/shot.mjs destiny / destiny2 / destiny3 / destinyForma / destinyX / destinyFuria / destinyFilme:H).
const base = `
  const C = CHARS.destiny.moves;
  const reset = (dist, b = 'storm', st = 'lava') => { GAME.reset('destiny', b, st); const [A, B] = GAME.G.M.fighters; A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1; GAME.run(14); HUD.ann.length = 0; return [A, B]; };
  const redNow = (A, stacks = 3) => { A.dtnRedT = 660; A.dtnStacks = stacks; };
`;

export default {
  // as duas formas lado a lado: ouro, sangue, com ankhs, stacks e a capa
  destinyForma: base + `
    const near = (A, z = 2.1, n = 1, bits = 0) => { for (let i = 0; i < n; i++) { Camera.over = { x: A.x - A.face * 10, y: A.y - 130, z, w: 1 }; GAME.run(1, bits); } };
    let [A, B] = reset(420); near(A, 2.1, 40); shot('ouro: parado');
    A.dtnAnkh = 6; near(A, 2.1, 40); shot('ouro: seis ankhs');
    near(A, 2.1, 12, IN.RIGHT); shot('ouro: andando');
    [A, B] = reset(620); redNow(A, 2); near(A, 2.1, 40); shot('sangue: parado');
    A.dtnStacks = 6; near(A, 2.1, 30); shot('sangue: stacks cheios');
    near(A, 2.1, 12, IN.RIGHT); shot('sangue: andando');
    [A, B] = reset(900); near(A, 1.6, 3, IN.RIGHT); near(A, 1.6, 2); near(A, 1.6, 3, IN.RIGHT); near(A, 1.6, 22, IN.RIGHT); shot('ouro: correndo');
    [A, B] = reset(900); redNow(A); near(A, 1.6, 3, IN.RIGHT); near(A, 1.6, 2); near(A, 1.6, 3, IN.RIGHT); near(A, 1.6, 22, IN.RIGHT); shot('sangue: correndo');
    [A, B] = reset(500); near(A, 1.6, 1, IN.UP); near(A, 1.6, 9, IN.UP); near(A, 1.6, 10, IN.UP); near(A, 1.6, 16, IN.UP); shot('planando');
    near(A, 1, 90); shot('a tela inteira, ouro');
    [A, B] = reset(460); redNow(A, 4); near(A, 1, 80); shot('a tela inteira, sangue');
  `,
  // os feitiços nas duas formas
  destiny: base + `
    let A, B;
    for (const red of [false, true]) {
      const tag = red ? 'sangue: ' : 'ouro: ';
      const go = (dist, bits, n, nome) => { [A, B] = reset(dist); if (red) redNow(A); GAME.run(1, bits); GAME.run(n); shot(tag + nome); };
      go(520, IN.SPECIAL, 18, C.SN.name);
      go(420, IN.SPECIAL | IN.RIGHT, 7, 'Travessia: vira areia'); GAME.run(5); shot(tag + 'Travessia: reaparece');
      go(420, IN.SPECIAL | IN.DOWN, 14, 'Coluna: o aviso'); GAME.run(20); shot(tag + 'Coluna: sobe e prende');
      GAME.run(30); shot(tag + 'preso');
      go(240, IN.SPECIAL | IN.UP, 16, C.SU.name);
      go(320, IN.SPECIAL | IN.LEFT, 22, C.SB.name);
      GAME.run(1, 0, IN.LIGHT); GAME.run(8);
      go(300, IN.HEAVY | IN.DOWN, 16, C.HD.name);
      GAME.run(30); shot(tag + 'olho na testa');
      go(260, IN.HEAVY | IN.LEFT, 24, C.HB.name);
    }
  `,
  // pesados, chutes e aéreos
  destiny2: base + `
    let A, B;
    const golpe = (bits, n, nome, dist = 220) => { [A, B] = reset(dist); GAME.run(1, bits); GAME.run(n); shot(nome); };
    golpe(IN.LIGHT, 5, 'leve: ' + C.L1.name, 180);
    golpe(IN.HEAVY, 15, 'pesado: ' + C.H.name);
    golpe(IN.HEAVY | IN.RIGHT, 16, '→ pesado: ' + C.HF.name, 320);
    golpe(IN.HEAVY | IN.UP, 11, '↑ pesado: ' + C.HU.name, 170);
    golpe(IN.KICK, 8, 'chute: ' + C.K.name, 120);
    golpe(IN.KICK | IN.RIGHT, 10, '→ chute: ' + C.KF.name, 180);
    golpe(IN.KICK | IN.UP, 9, '↑ chute: ' + C.KU.name, 130);
    golpe(IN.KICK | IN.DOWN, 10, '↓ chute: ' + C.KD.name, 130);
    golpe(IN.LIGHT | IN.DOWN, 7, '↓ leve: ' + C.LD.name, 170);
    golpe(IN.LIGHT | IN.LEFT, 7, '← leve: ' + C.LB.name, 170);
    [A, B] = reset(240); GAME.run(1, IN.UP | IN.RIGHT); GAME.run(13); GAME.run(1, IN.SPECIAL); GAME.run(10); shot('no ar: ' + C.JS.name);
    [A, B] = reset(240); GAME.run(1, IN.UP | IN.RIGHT); GAME.run(13); GAME.run(1, IN.SPECIAL | IN.DOWN); GAME.run(10); shot('no ar ↓: ' + C.JSD.name); GAME.run(12); shot('areia no pouso');
  `,
  // os mesmos pesados, chutes e aéreos no Lado Vermelho (o sangue tem peso: gotas, fios e brilho úmido)
  destinyRubro: base + `
    let A, B;
    const golpe = (bits, n, nome, dist = 220) => { [A, B] = reset(dist); redNow(A); GAME.run(1, bits); GAME.run(n); shot('sangue: ' + nome); };
    golpe(IN.LIGHT, 5, 'leve: ' + C.L1.name, 180);
    golpe(IN.HEAVY, 15, 'pesado: ' + C.H.name);
    golpe(IN.HEAVY | IN.RIGHT, 16, '→ pesado: ' + C.HF.name, 320);
    golpe(IN.HEAVY | IN.UP, 11, '↑ pesado: ' + C.HU.name, 170);
    golpe(IN.HEAVY | IN.DOWN, 16, '↓ pesado: ' + C.HD.name, 300);
    golpe(IN.HEAVY | IN.LEFT, 18, '← pesado: ' + C.HB.name, 260);
    golpe(IN.KICK, 8, 'chute: ' + C.K.name, 120);
    golpe(IN.KICK | IN.UP, 9, '↑ chute: ' + C.KU.name, 130);
    golpe(IN.LIGHT | IN.DOWN, 7, '↓ leve: ' + C.LD.name, 170);
    [A, B] = reset(240); redNow(A); GAME.run(1, IN.UP | IN.RIGHT); GAME.run(13); GAME.run(1, IN.SPECIAL); GAME.run(10); shot('sangue no ar: ' + C.JS.name);
    [A, B] = reset(240); redNow(A); GAME.run(1, IN.UP | IN.RIGHT); GAME.run(13); GAME.run(1, IN.SPECIAL | IN.DOWN); GAME.run(10); shot('sangue no ar ↓: ' + C.JSD.name); GAME.run(12); shot('sangue: areia no pouso');
  `,
  // a seleção (o boneco, sem simulação) e o grimório: os dois desenham o Destiny sem luta em volta
  destinySelecao: `
    GAME.screen('select', { mode: 'cpu' }); GAME.frames(30);
    SelectScreen.setTab('mergies'); SelectScreen.cursor[0] = ROSTER_ORDER.indexOf('destiny'); GAME.frames(150); shot('seleção: Destiny');
    GAME.frames(90); shot('seleção: Destiny, depois');
    GAME.screen('moves', { char: 'destiny' }); GAME.frames(40); shot('grimório');
    for (let i = 0; i < 6; i++) MoveListScreen.move(1);
    GAME.frames(60); shot('grimório: rolado');
    for (let i = 0; i < 14; i++) MoveListScreen.move(1);
    GAME.frames(60); shot('grimório: mais');
  `,
  // combos fluidos: três momentos de cada
  destiny3: base + `
    const TRIES = [['L1', IN.LIGHT, 0], ['LF', IN.LIGHT, IN.RIGHT], ['LD', IN.LIGHT, IN.DOWN], ['LU', IN.LIGHT, IN.UP], ['LB', IN.LIGHT, IN.LEFT], ['K', IN.KICK, 0], ['KF', IN.KICK, IN.RIGHT], ['KD', IN.KICK, IN.DOWN], ['KU', IN.KICK, IN.UP], ['KB', IN.KICK, IN.LEFT]];
    const FIN = { L1: 'LC', LF: 'LCF', LD: 'LCD', LU: 'LCU', LB: 'LCB', K: 'KC', KF: 'KCF', KD: 'KCD', KU: 'KCU', KB: 'KCB' };
    for (const [first, bit, dir] of TRIES) {
      const [A] = reset(100);
      const want = FIN[first], seen = {};
      for (let i = 0; i < 170; i++) {
        GAME.run(1, dir | (i % 3 === 0 ? bit : 0));
        if (A.mv === want) for (const q of [8, 24, 37]) if (A.mf === q && !seen[q]) { seen[q] = 1; shot(C[want].name + ' f' + q); }
        if (A.mv === want && A.mf > 39) break;
      }
    }
  `,
  // o primeiro supremo: a chamada, a pesagem, a virada e o rito
  destinyX: base + `
    let [A, B] = reset(240); A.meter = 100; A.dtnAnkh = 4;
    GAME.run(1, IN.SUPER);
    for (const [n, nome] of [[10, 'chamada'], [14, 'a balança sobe'], [12, 'o ouro racha'], [8, 'ANTES'], [2, 'VIRA'], [4, 'vermelho'], [14, 'a serpente']]) { GAME.run(n); shot(nome); }
    for (let i = 0; i < 40; i++) { GAME.run(1); if (GAME.G.M.cine) break; }
    for (const [n, nome] of [[10, 'o céu'], [8, 'primeira ankh'], [30, 'segunda'], [30, 'terceira'], [30, 'quarta'], [32, 'o coração'], [32, 'a balança'], [22, 'esmaga'], [6, 'cravou'], [30, 'fim']]) { GAME.run(n); shot(nome); }
    for (let i = 0; i < 100; i++) { GAME.run(1); if (!GAME.G.M.cine) break; }
    GAME.run(40); shot('Lado Vermelho');
    [A, B] = reset(800); A.meter = 100; GAME.run(1, IN.SUPER); GAME.run(46); shot('sem acerto: vira do mesmo jeito'); GAME.run(50); shot('sem acerto: depois');
    A.dtnRedT = 2; GAME.run(4); shot('o preço');
  `,
  // a Fúria dos Deuses inteira
  destinyFuria: base + `
    let [A, B] = reset(340); redNow(A, 6); B.hp = B.hpMax = 3000; GAME.run(2);
    GAME.run(1, IN.SUPER); GAME.run(24); shot('chamada'); GAME.run(40); shot('os braços ao céu');
    for (let i = 0; i < 40; i++) { GAME.run(1); if (GAME.G.M.cine) break; }
    const at = { 16: 'noite dourada', 50: 'Anúbis', 58: 'Anúbis golpeia', 92: 'Hórus', 102: 'Hórus golpeia', 140: 'Sekhmet', 146: 'Sekhmet golpeia', 184: 'Thoth', 190: 'Thoth golpeia', 226: 'Ísis', 234: 'Ísis golpeia', 270: 'Rá', 282: 'Rá golpeia', 310: 'o disco se solta', 340: 'o disco cai', 350: 'vira sangue', 366: 'quase', 372: 'IMPACTO', 374: 'estoura', 384: 'onda', 410: 'chuva', 440: 'fim' };
    let last = -1; for (let i = 0; i < 500; i++) { const c = GAME.G.M.cine; GAME.run(1); const c2 = GAME.G.M.cine; if (c2 && at[c2.f] && c2.f !== last) { last = c2.f; shot(at[c2.f]); } if (c && !c2) break; }
    GAME.run(30); shot('fim da forma: o preço');
  `,
  // lutas de verdade com a IA, usando as duas formas e o segundo supremo
  destinyLutas: `
    for (const b of ['ronin', 'hood', 'ninja', 'destiny']) {
      GAME.start({ p1: 'destiny', p2: b, stage: 'lava', cpu: ['aggressive', 'chaotic'], skipIntro: true, seed: b.length * 7 + 3 });
      GAME.G.M.fighters[0].meter = 100;
      for (let k = 0; k < 2; k++) { GAME.frames(300); shot('destiny x ' + b + ' t' + (k + 1)); }
    }
  `,
  // entrada e vitória
  destinyCena: `
    GAME.reset('destiny', 'storm', 'lava');
    const [A, B] = GAME.G.M.fighters; A.x = -180; B.x = 180; A.face = 1; B.face = -1;
    playAnim(A, 'intro'); setState(A, 'intro');
    for (let i = 1; i <= 140; i++) { Camera.over = { x: A.x, y: -110, z: 1.5, w: 1 }; GAME.run(1); if ([30, 76, 96, 118, 138].includes(i)) shot('entrada ' + i); }
  `,
  // um golpe quadro a quadro, de perto: node tools/shot.mjs destinyFilme:H (o número é o passo; vermelho = 1 usa a forma de sangue)
  destinyFilme: (id = 'H', passo = '3', dist = '200', z = '1.35', vermelho = '0') => base + `
    const [A, B] = reset(${Number(dist)});
    const INP = { L1: IN.LIGHT, L2: IN.LIGHT, H: IN.HEAVY, HF: IN.HEAVY | IN.RIGHT, HU: IN.HEAVY | IN.UP, HB: IN.HEAVY | IN.LEFT, HD: IN.HEAVY | IN.DOWN, K: IN.KICK, KF: IN.KICK | IN.RIGHT, KU: IN.KICK | IN.UP, KD: IN.KICK | IN.DOWN, KB: IN.KICK | IN.LEFT, SN: IN.SPECIAL, SF: IN.SPECIAL | IN.RIGHT, SD: IN.SPECIAL | IN.DOWN, SU: IN.SPECIAL | IN.UP, SB: IN.SPECIAL | IN.LEFT, X: IN.SUPER, LF: IN.LIGHT | IN.RIGHT, LU: IN.LIGHT | IN.UP, LD: IN.LIGHT | IN.DOWN, LB: IN.LIGHT | IN.LEFT };
    A.meter = 100;
    if (${Number(vermelho)}) redNow(A);
    const fr = (bits) => { Camera.over = { x: (A.x + B.x) / 2, y: -120, z: ${Number(z)}, w: 1 }; GAME.run(1, bits); };
    fr(INP['${id}']);
    for (let i = 1; i <= 36; i++) { fr(0); if (i % ${Number(passo)} === 0) shot('${id} q' + i + ' [' + A.mv + ' ' + A.mf + ']'); }
  `,
};
