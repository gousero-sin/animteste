// Capturas do Rōnin da Lâmina Guiada (versão final, motor 4.5).
// node tools/shot.mjs ronin / ronin2 / roninPerto / roninImpeto / roninX / roninFluido:<combo> / roninSeq:<combo> / roninHaori:<combo> / roninLutas
// (e os genéricos: vitrine:ronin, cordas:ronin:storm, filme:andar:ronin:2, filme:pulo:ronin:2, filme:ko:ronin:2,
// motor45:ronin:storm).
const base = `
  const C = CHARS.ronin.moves;
  const reset = (dist, b = 'storm', st = 'temple') => { GAME.reset('ronin', b, st); const [A, B] = GAME.G.M.fighters; A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1; GAME.run(14); HUD.ann.length = 0; return [A, B]; };
  // põe o Ímpeto num valor (como se a lâmina acabasse de cortar)
  const imp = (A, x, y) => { rlnSetI(A, x, y); A.rlnQuiet = 0; };
  const perto = (A, z = 2.2, n = 1, bits = 0) => { for (let i = 0; i < n; i++) { Camera.over = { x: A.x + A.face * 30, y: A.y - 120, z, w: 1 }; GAME.run(1, typeof bits === 'function' ? bits(i) : bits); } };
`;

export default {
  // visual, locomoção e golpes de base
  ronin: base + `
    let [A, B] = reset(380);
    GAME.run(40); shot('guarda: Silêncio (mãos nas mangas, a bainha em diagonal)');
    GAME.run(14, IN.RIGHT); shot('andando: suriashi');
    [A, B] = reset(620); GAME.run(1, IN.RIGHT); GAME.run(2); GAME.run(1, IN.RIGHT); GAME.run(16, IN.RIGHT); shot('correndo: ' + A.st);
    [A, B] = reset(340); GAME.run(1, IN.UP); GAME.run(8); shot('pulo: subindo');
    GAME.run(10); shot('pulo: ápice');
    GAME.run(10); shot('pulo: caindo');
    const golpe = (bits, n, nome, dist = 170) => { [A, B] = reset(dist); GAME.run(1, bits); GAME.run(n); shot(nome); };
    golpe(IN.LIGHT, 5, 'leve: ' + C.L1.name + ' (iai)');
    [A, B] = reset(170); GAME.run(1, IN.LIGHT); GAME.run(8); GAME.run(1, IN.LIGHT); GAME.run(6); shot('leve › leve: ' + C.L2.name);
    golpe(IN.HEAVY, 15, 'pesado: ' + C.H.name, 200);
    golpe(IN.HEAVY | IN.RIGHT, 16, '→ pesado: ' + C.HF.name, 220);
    golpe(IN.HEAVY | IN.UP, 10, '↑ pesado: ' + C.HU.name, 150);
    golpe(IN.KICK, 7, 'chute: ' + C.K.name, 130);
    golpe(IN.KICK | IN.RIGHT, 13, '→ chute: ' + C.KF.name, 150);
    golpe(IN.KICK | IN.LEFT, 12, '← chute: ' + C.KB.name, 130);
    [A, B] = reset(260); GAME.run(1, IN.UP | IN.RIGHT); GAME.run(10); GAME.run(1, IN.HEAVY); GAME.run(11); shot('no ar: ' + C.JH.name);
    [A, B] = reset(130); GAME.run(1, 0, IN.HEAVY); GAME.run(18); shot('apanhando');
  `,
  // especiais, golpes por direção e aéreos
  ronin2: base + `
    let A, B;
    const esp = (bits, n, nome, dist = 300, I0) => { [A, B] = reset(dist); if (I0) imp(A, I0[0], I0[1]); GAME.run(1, bits); GAME.run(n); shot(nome); };
    esp(IN.SPECIAL, 18, C.SN.name + ' (Silêncio: reto)', 520);
    esp(IN.SPECIAL, 18, C.SN.name + ' (Ímpeto para cima: antiaéreo)', 420, [0.3, -0.9]);
    esp(IN.SPECIAL | IN.RIGHT, 12, C.SF.name, 300);
    esp(IN.SPECIAL | IN.DOWN, 6, C.SD.name + ' (o clique)', 140, [0.6, 0]);
    esp(IN.SPECIAL | IN.UP, 8, C.SU.name, 160);
    esp(IN.SPECIAL | IN.LEFT, 16, C.SB.name, 400);
    esp(IN.LIGHT | IN.RIGHT, 10, '→ leve: ' + C.LF.name, 210);
    esp(IN.LIGHT | IN.DOWN, 9, '↓ leve: ' + C.LD.name, 190);
    esp(IN.LIGHT | IN.LEFT, 11, '← leve: ' + C.LB.name, 180);
    esp(IN.HEAVY | IN.DOWN, 19, '↓ pesado: ' + C.HD.name, 200);
    esp(IN.HEAVY | IN.LEFT, 17, '← pesado: ' + C.HB.name, 230);
    [A, B] = reset(300); GAME.run(1, IN.UP | IN.RIGHT); GAME.run(10); GAME.run(1, IN.SPECIAL); GAME.run(12); shot('no ar: ' + C.JS.name);
    [A, B] = reset(200); GAME.run(1, IN.UP); GAME.run(12); GAME.run(1, IN.SPECIAL | IN.DOWN); GAME.run(12); shot('no ar ↓: ' + C.JSD.name);
    [A, B] = reset(200); GAME.run(1, IN.UP); GAME.run(10); GAME.run(1, IN.HEAVY | IN.DOWN); GAME.run(14); shot('no ar ↓: ' + C.JHD.name);
  `,
  // de perto: o rosto, o hachigane, a bainha, o sageo, a lâmina e o fio da mente
  roninPerto: base + `
    let [A, B] = reset(420);
    perto(A, 2.6, 40); shot('perto: guarda');
    imp(A, 0.9, 0); perto(A, 2.6, 30); shot('perto: Ímpeto para a frente (a bainha aponta)');
    [A, B] = reset(420); GAME.run(1, IN.SPECIAL | IN.LEFT); perto(A, 2.2, 14, IN.UP); shot('perto: Mudra (dois dedos, o fio até a tsuba)');
    [A, B] = reset(200); GAME.run(1, IN.HEAVY); perto(A, 1.8, 15); shot('perto: Corte do Pensamento');
    [A, B] = reset(420); GAME.run(1, IN.SPECIAL); perto(A, 1.8, 15); shot('perto: a lâmina voando');
    [A, B] = reset(160); GAME.run(1, IN.KICK | IN.RIGHT); perto(A, 2, 12); shot('perto: a bainha como aríete');
  `,
  // o Ímpeto lido no corpo: Silêncio, para cima, para a frente, para trás, e o HUD
  roninImpeto: base + `
    let [A, B] = reset(380);
    const pose = (x, y, nome) => { [A, B] = reset(380); imp(A, x, y); GAME.run(36); imp(A, x, y); GAME.run(1); shot(nome); };
    pose(0, 0, 'SILÊNCIO');
    pose(0.25, -0.95, 'ÍMPETO ↑');
    pose(0.95, 0, 'ÍMPETO → (Fluxo)');
    pose(-0.9, 0.1, 'ÍMPETO ← (traz)');
    pose(0.3, 0.9, 'ÍMPETO ↓');
    [A, B] = reset(120); imp(A, 0.8, 0); GAME.run(1, IN.LIGHT | IN.LEFT); GAME.run(10); shot('FREIO: corte contrário');
    [A, B] = reset(180); imp(A, 0.8, 0); GAME.run(1, IN.LIGHT | IN.RIGHT); GAME.run(7); shot('FLUXO: corte alinhado');
  `,
  // o supremo, quadro a quadro
  roninX: base + `
    let [A, B] = reset(240); imp(A, 0.85, -0.2); A.meter = 100;
    GAME.run(1, IN.SUPER); GAME.run(24); shot('supremo: ' + C.X.name + ' (abertura)');
    let k = 0; while (!GAME.G.M.cine && k++ < 120) GAME.run(1);
    for (const f of [12, 40, 66, 96, 140, 168, 196, 222, 233, 250]) { while (GAME.G.M.cine && GAME.G.M.cine.f < f) GAME.run(1); shot('supremo: ' + f); }
  `,
  // um combo fluido em quatro momentos (começa direto a 120)
  roninFluido: (id = 'LC') => base + `
    let [A, B] = reset(120);
    const mv = C['${id}'];
    startMove(GAME.G.M, A, '${id}', 0);
    const fs = [Math.round(mv.total * 0.12), Math.round(mv.total * 0.36), Math.round(mv.total * 0.58), Math.round(mv.total * 0.8)];
    let f = 0;
    for (const t of fs) { while (f < t) { GAME.run(1); f++; } shot(mv.name + ' · ' + t + '/' + mv.total); }
  `,
  // um combo fluido quadro a quadro (a cada 4 quadros), com a câmera solta: o sageo, a cabeleira e o rastro nas trocas de lado
  roninSeq: (id = 'LCB') => base + `
    let [A, B] = reset(120);
    const mv = C['${id}'];
    startMove(GAME.G.M, A, '${id}', 0);
    for (let f = 2; f <= mv.total; f += 4) { GAME.run(4); shot(mv.name + ' · ' + f + '/' + mv.total + ' · A.x ' + Math.round(A.x)); }
  `,
  // o haori no Cordão (KCB), de perto, a cada 3 quadros: o pano recebe o tranco de cada tempo do combo
  // (roninHaori:KCB:sem desliga o tranco do pano, para comparar com o antes)
  roninHaori: (id = 'KCB', sem = '') => base + `
    ${sem ? 'rlnStepHaoriSway = () => {};' : ''}
    let [A, B] = reset(120);
    const mv = C['${id}'];
    startMove(GAME.G.M, A, '${id}', 0);
    for (let f = 2; f <= 35; f += 3) { perto(A, 2.2, 3); shot(mv.name + ' · ' + f + '/' + mv.total + '${sem ? ' (sem o tranco)' : ''}'); }
  `,
  // lutas IA x IA (fotos de momentos)
  roninLutas: `
    for (const b of ['tide', 'koi', 'kane', 'storm']) {
      GAME.start({ p1: 'ronin', p2: b, stage: 'temple', cpu: ['aggressive', 'chaotic'], skipIntro: true, seed: b.length * 7 + 3 });
      GAME.G.M.fighters[0].meter = 100;
      for (let k = 0; k < 2; k++) { GAME.frames(300); const A = GAME.G.M.fighters[0], ex = GAME.G.views[0].extra; shot('ronin x ' + b + ' t' + (k + 1) + ' · |I| ' + Math.hypot(A.rlnI.x, A.rlnI.y).toFixed(2) + ' · pano ' + ex.clothResets); }
    }
  `,
};
