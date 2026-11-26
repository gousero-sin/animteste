// Cenários de captura do Smeu (node tools/shot.mjs smeu / smeu2 / smeuFome / smeuTamanhos / smeuEngolir / smeuOuro / smeu3 /
// smeuX / smeuPerto / smeuRosto / smeuCena / smeuLutas / smeuSelecao / smeuVitrine / smeuFilme:<golpe>:<passo>:<faixa> /
// smeuFluido:<combo>:<passo>:<faixa>; a vitrine genérica também serve: vitrine:smeu).
// Faixa: 0 faminto, 1 saciado, 2 cheio (a saciedade e o tamanho são postos direto, sem a transição).
const base = `
  const C = CHARS.smeu.moves;
  const BAND = [[12, 0.9], [50, 1], [92, 1.22]];
  const setBand = (A, b) => { A.smuFull = BAND[b][0]; A.smuBand = b; A.sizeK = BAND[b][1]; A.smuSizeV = 0; };
  const reset = (dist, b = 'storm', st = 'temple', band = 1) => { GAME.reset('smeu', b, st); const [A, B] = GAME.G.M.fighters; A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1; GAME.run(2); setBand(A, band); GAME.run(12); HUD.ann.length = 0; return [A, B]; };
  // caixas da simulação por cima do desenho (as do modo treino): azul = corpo, vermelho = golpe, tracejado = empurrão
  const boxes = (on = true) => { GAME.G.overlay = on ? (ctx) => { const k = 1 / GAME.G.cam.s; ctx.save(); ctx.lineWidth = 2 * k; for (const F of GAME.G.M.fighters) Training.drawBoxes(ctx, GAME.G.M, F, k); ctx.restore(); } : null; };
`;
const INP = `{ L1: IN.LIGHT, L2: IN.LIGHT, H: IN.HEAVY, HF: IN.HEAVY | IN.RIGHT, HU: IN.HEAVY | IN.UP, HB: IN.HEAVY | IN.LEFT, HD: IN.HEAVY | IN.DOWN, K: IN.KICK, KF: IN.KICK | IN.RIGHT, KU: IN.KICK | IN.UP, KD: IN.KICK | IN.DOWN, KB: IN.KICK | IN.LEFT, SN: IN.SPECIAL, SF: IN.SPECIAL | IN.RIGHT, SD: IN.SPECIAL | IN.DOWN, SU: IN.SPECIAL | IN.UP, SB: IN.SPECIAL | IN.LEFT, X: IN.SUPER, LF: IN.LIGHT | IN.RIGHT, LU: IN.LIGHT | IN.UP, LD: IN.LIGHT | IN.DOWN, LB: IN.LIGHT | IN.LEFT }`;
const FIRST = `{ LC: ['L1', IN.LIGHT, 0], LCF: ['LF', IN.LIGHT, IN.RIGHT], LCD: ['LD', IN.LIGHT, IN.DOWN], LCU: ['LU', IN.LIGHT, IN.UP], LCB: ['LB', IN.LIGHT, IN.LEFT], KC: ['K', IN.KICK, 0], KCF: ['KF', IN.KICK, IN.RIGHT], KCD: ['KD', IN.KICK, IN.DOWN], KCU: ['KU', IN.KICK, IN.UP], KCB: ['KB', IN.KICK, IN.LEFT] }`;

export default {
  // visual e golpes de base
  smeu: base + `
    let [A, B] = reset(380);
    GAME.run(40); shot('guarda: a lanterna acesa');
    GAME.run(14, IN.RIGHT); shot('andando: o véu arrasta');
    GAME.run(2, IN.RIGHT); GAME.run(2); GAME.run(2, IN.RIGHT); GAME.run(18, IN.RIGHT); shot('deslizando');
    [A, B] = reset(340); GAME.run(1, IN.UP); GAME.run(10); shot('pulo');
    const golpe = (bits, n, nome, dist = 170) => { [A, B] = reset(dist); GAME.run(1, bits); GAME.run(n); shot(nome); };
    golpe(IN.LIGHT, 5, 'leve: ' + C.L1.name);
    [A, B] = reset(170); GAME.run(1, IN.LIGHT); GAME.run(8); GAME.run(1, IN.LIGHT); GAME.run(6); shot('leve › leve: ' + C.L2.name);
    GAME.run(4); GAME.run(1, IN.LIGHT); GAME.run(8); shot('› ' + C.L3.name);
    golpe(IN.HEAVY, 15, 'pesado: ' + C.H.name);
    golpe(IN.HEAVY | IN.RIGHT, 14, '→ pesado: ' + C.HF.name, 260);
    golpe(IN.HEAVY | IN.UP, 10, '↑ pesado: ' + C.HU.name);
    golpe(IN.HEAVY | IN.DOWN, 14, '↓ pesado: ' + C.HD.name, 220);
    golpe(IN.HEAVY | IN.LEFT, 17, '← pesado: ' + C.HB.name, 260);
    golpe(IN.KICK, 8, 'chute: ' + C.K.name);
    golpe(IN.KICK | IN.DOWN, 10, '↓ chute: ' + C.KD.name);
    golpe(IN.KICK | IN.UP, 9, '↑ chute: ' + C.KU.name);
    [A, B] = reset(130); GAME.run(1, 0, IN.HEAVY); GAME.run(16); shot('apanhando: o papel-moeda escapa');
    [A, B] = reset(130); A.hp = 30; GAME.run(1, 0, IN.HEAVY | IN.RIGHT); GAME.run(40); shot('nocaute');
    GAME.run(60); shot('caído');
  `,
  // especiais e aéreos
  smeu2: base + `
    let A, B;
    const esp = (bits, n, nome, dist = 420, b = 'storm', band = 1) => { [A, B] = reset(dist, b, 'temple', band); GAME.run(1, bits); GAME.run(n); shot(nome); };
    esp(IN.SPECIAL, 14, C.SN.name + ': inspira (longe)');
    esp(IN.SPECIAL | IN.RIGHT, 12, C.SF.name + ': o lingote sai');
    GAME.run(30); shot(C.SF.name + ': a isca no chão');
    esp(IN.SPECIAL | IN.DOWN, 16, C.SD.name + ' (saciado)', 300);
    esp(IN.SPECIAL | IN.DOWN, 16, C.SD.name + ' (cheio)', 300, 'storm', 2);
    [A, B] = reset(160); B.y = -160; B.vy = -200; GAME.run(1, IN.SPECIAL | IN.UP); GAME.run(8); shot(C.SU.name + ' (anti-aéreo)');
    GAME.run(6); shot(C.SU.name + ' no alto');
    [A, B] = reset(260); GAME.run(1, IN.SPECIAL | IN.LEFT); GAME.run(8); shot(C.SB.name + ': some');
    GAME.run(10); shot(C.SB.name + ': atrás dele');
    const aereo = (bits, n, nome) => { [A, B] = reset(200); GAME.run(1, IN.UP | IN.RIGHT); GAME.run(10); GAME.run(1, bits); GAME.run(n); shot(nome); };
    aereo(IN.LIGHT, 5, 'no ar: ' + C.JL.name);
    aereo(IN.HEAVY, 10, 'no ar: ' + C.JH.name);
    aereo(IN.KICK, 8, 'no ar: ' + C.JK.name);
    aereo(IN.SPECIAL, 12, 'no ar: ' + C.JS.name);
    aereo(IN.HEAVY | IN.DOWN, 12, 'no ar ↓: ' + C.JHD.name);
    aereo(IN.SPECIAL | IN.DOWN, 12, 'no ar ↓: ' + C.JSD.name);
    GAME.run(16); shot(C.JSD.name + ': as lanternas do rio');
  `,
  // a fome: inchar e murchar, comer o projétil, o papel que escapa, a recusa, o expurgo que esvazia
  smeuFome: base + `
    let [A, B] = reset(420);
    A.smuFull = 72; GAME.run(1); GAME.run(10); shot('incha: CHEIO');
    GAME.run(40); shot('cheio');
    A.smuFull = 26; GAME.run(1); GAME.run(10); shot('murcha: FAMINTO');
    GAME.run(40); shot('faminto');
    [A, B] = reset(520, 'ice'); GAME.run(1, 0, IN.SPECIAL); GAME.run(12); GAME.run(1, IN.SPECIAL); GAME.run(10); shot('come a lança de gelo');
    GAME.run(14); shot('NHAC: +saciedade');
    [A, B] = reset(130, 'storm', 'temple', 2); GAME.run(1, 0, IN.HEAVY); GAME.run(10); shot('apanhando cheio: papel escapa');
    [A, B] = reset(300, 'storm', 'temple', 0); GAME.run(1, IN.SPECIAL | IN.DOWN); GAME.run(8); shot('recusa: faminto não vomita');
    [A, B] = reset(260, 'storm', 'temple', 2); GAME.run(1, IN.SPECIAL | IN.DOWN); GAME.run(10); shot(C.SD.name + ': junta');
    GAME.run(8); shot(C.SD.name + ': a torrente');
    GAME.run(24); shot('vazio: volta faminto');
  `,
  // as três faixas lado a lado, com as caixas da simulação: o desenho cresce junto com as caixas
  smeuTamanhos: base + `
    let A, B;
    const pose = (band, bits, n, nome, dist = 170) => { [A, B] = reset(dist, 'monk', 'temple', band); boxes(); for (let i = 0; i < 1 + n; i++) { Camera.over = { x: (A.x + B.x) / 2, y: -150, z: 1.15, w: 1 }; GAME.run(1, i === 0 ? bits : 0); } shot(nome); boxes(false); };
    for (const b of [0, 1, 2]) pose(b, 0, 30, ['faminto', 'saciado', 'cheio'][b] + ': guarda');
    for (const b of [0, 1, 2]) pose(b, IN.HEAVY, 14, ['faminto', 'saciado', 'cheio'][b] + ': ' + C.H.name);
    for (const b of [0, 1, 2]) pose(b, IN.KICK, 7, ['faminto', 'saciado', 'cheio'][b] + ': ' + C.K.name);
    for (const b of [0, 1, 2]) pose(b, IN.HEAVY | IN.LEFT, 16, ['faminto', 'saciado', 'cheio'][b] + ': ' + C.HB.name, 240);
  `,
  // engolir: a sucção, o agarrão no fim, escondido lá dentro com o volume no véu, as mastigadas e o cuspe
  smeuEngolir: base + `
    let [A, B] = reset(150, 'monk');
    const fr = (n, bits = 0) => { for (let i = 0; i < n; i++) { Camera.over = { x: (A.x + B.x) / 2, y: -140, z: 1.3, w: 1 }; GAME.run(1, bits); } };
    fr(1, IN.SPECIAL); fr(14); shot('inspira: puxa');
    fr(14); shot('a boca abre');
    for (let k = 0; k < 40 && A.mv !== 'SG'; k++) fr(1);
    shot('engole: ' + (A.mv || A.st));
    fr(10); shot('lá dentro: o volume no véu');
    fr(14); shot('mastiga');
    fr(14); shot('mastiga de novo');
    for (let k = 0; k < 60 && A.mv === 'SG' && A.mf < 46; k++) fr(1);
    shot('cospe');
    fr(10); shot('cuspido com moedas');
    fr(30); shot('depois: cheio');
  `,
  // o ouro: a oferenda em arco, a isca no chão, pisar nela e ficar ganancioso, o Devorar que alcança longe
  smeuOuro: base + `
    let [A, B] = reset(360, 'monk');
    const fr = (n, bits = 0, bb = 0) => { for (let i = 0; i < n; i++) { Camera.over = { x: (A.x + B.x) / 2, y: -140, z: 1.05, w: 1 }; GAME.run(1, bits, bb); } };
    const gold = () => GAME.G.M.projectiles.find(P => !P.dead && P.type === 'smuGold' && P.o.floor);
    fr(1, IN.SPECIAL | IN.RIGHT); fr(14); shot('a oferenda em arco');
    fr(56); shot('a isca no chão');   // o lingote voa uns 49 quadros antes de pousar
    { const g = gold(); if (g) B.x = g.x + 90; } fr(1); fr(24, 0, IN.LEFT); shot('pisou no ouro: GANANCIOSO');
    fr(20); shot('a ganância brilha');
    A.x = B.x - 520; A.face = 1; B.face = -1; fr(1, IN.SPECIAL); fr(18); shot('Devorar de longe');
    for (let k = 0; k < 40 && A.mv !== 'SG'; k++) fr(1);
    fr(6); shot('engoliu o ganancioso');
    [A, B] = reset(520, 'monk'); fr(1, IN.SPECIAL | IN.RIGHT); fr(60);
    { const g = gold(); if (g) A.x = g.x - 110; } fr(1); fr(30, IN.RIGHT); shot('ele mesmo come o ouro: +' + SMU_TUNE.gold);
  `,
  // combos fluidos: três momentos de cada
  smeu3: base + `
    const FIN = { L1: 'LC', LF: 'LCF', LD: 'LCD', LU: 'LCU', LB: 'LCB', K: 'KC', KF: 'KCF', KD: 'KCD', KU: 'KCU', KB: 'KCB' };
    const TRIES = [['L1', IN.LIGHT, 0], ['LF', IN.LIGHT, IN.RIGHT], ['LD', IN.LIGHT, IN.DOWN], ['LU', IN.LIGHT, IN.UP], ['LB', IN.LIGHT, IN.LEFT], ['K', IN.KICK, 0], ['KF', IN.KICK, IN.RIGHT], ['KD', IN.KICK, IN.DOWN], ['KU', IN.KICK, IN.UP], ['KB', IN.KICK, IN.LEFT]];
    for (const [first, bit, dir] of TRIES) {
      const [A, B] = reset(100);
      const want = FIN[first], seen = {};
      for (let i = 0; i < 170; i++) {
        Camera.over = { x: (A.x + B.x) / 2, y: Math.min(-120, (A.y + B.y) / 2 - 120), z: 1.15, w: 1 };
        const fwd = B.x >= A.x ? IN.RIGHT : IN.LEFT, back = fwd === IN.RIGHT ? IN.LEFT : IN.RIGHT;
        const d = dir === IN.RIGHT ? fwd : dir === IN.LEFT ? back : dir;
        GAME.run(1, A.mv === want ? 0 : d | (i % 3 === 0 ? bit : 0));
        if (A.mv === want) for (const q of [10, 22, 33]) if (A.mf === q && !seen[q]) { seen[q] = 1; shot(C[want].name + ' f' + q); }
        if (A.mv === want && A.mf > 36) break;
      }
    }
  `,
  // o supremo, momento a momento (faixa: a saciedade de partida, que vira dano extra)
  smeuX: (band = '2') => base + `
    let [A, B] = reset(240, 'monk', 'temple', ${Number(band)}); A.meter = 100; GAME.run(30);
    GAME.run(1, IN.SUPER); GAME.run(24); shot('inspira: o papel rasga');
    for (let i = 0; i < 40; i++) { GAME.run(1); if (GAME.G.M.cine) break; }
    const G = GAME.G;
    const to = (f, nome) => { let k = 0; while (G.M.cine && G.M.cine.f < f && k++ < 400) { Supreme.camera(G); GAME.run(1); } Supreme.camera(G); shot(nome + ' ' + (G.M.cine ? G.M.cine.f : 'fim')); };
    to(10, 'a luz acaba'); to(26, 'o rio aparece'); to(52, 'as lanternas acendem'); to(84, 'a balsa e as luzes ao longe'); to(106, 'ele cresce');
    to(130, 'do tamanho do céu'); to(146, 'a lanterna rasga'); to(166, 'inspira tudo'); to(184, 'para a boca'); to(194, 'engolido');
    to(206, 'lá dentro: mastiga'); to(228, 'o corredor de lanternas'); to(254, 'a última mordida'); to(268, 'sobe pela garganta');
    to(277, 'o gêiser'); to(290, 'moedas e pássaros'); to(306, 'encolhe'); to(324, 'o rio baixa');
    GAME.run(20); shot('volta faminto');
  `,
  // de perto
  smeuPerto: base + `
    const near = (A, z = 2.2, n = 1, bits = 0) => { for (let i = 0; i < n; i++) { Camera.over = { x: A.x + A.face * 20, y: A.y - 130 * (A.sizeK || 1), z, w: 1 }; GAME.run(1, typeof bits === 'function' ? bits(i) : bits); } };
    let [A] = reset(380); near(A, 2.4, 50); shot('guarda');
    near(A, 2.2, 14, IN.RIGHT); shot('andando');
    [A] = reset(200); near(A, 2.1, 1, IN.LIGHT); near(A, 2.1, 5); shot(C.L1.name);
    [A] = reset(200); near(A, 2.0, 1, IN.HEAVY); near(A, 2.0, 15); shot(C.H.name);
    [A] = reset(260); near(A, 2.0, 1, IN.SPECIAL); near(A, 2.0, 18); shot(C.SN.name);
    [A] = reset(260); near(A, 1.8, 1, IN.HEAVY | IN.LEFT); near(A, 1.8, 17); shot(C.HB.name);
    [A] = reset(200); near(A, 2.0, 1, IN.KICK); near(A, 2.0, 8); shot(C.K.name);
    [A] = reset(200); near(A, 2.0, 1, IN.HEAVY | IN.DOWN); near(A, 2.0, 14); shot(C.HD.name);
    [A] = reset(380, 'storm', 'temple', 2); near(A, 2.0, 60); shot('cheio, de perto');
  `,
  // bem de perto: a lanterna, o corpo e a barra do véu (detalhe do desenho)
  smeuRosto: base + `
    let [A] = reset(420);
    const at = (dx, dy, z, n = 1, bits = 0) => { for (let i = 0; i < n; i++) { Camera.over = { x: A.x + dx, y: A.y + dy, z, w: 1 }; GAME.run(1, bits); } };
    at(10, -190, 4.6, 50); shot('a lanterna');
    at(0, -120, 3, 10); shot('o corpo');
    at(0, -40, 3.4, 10); shot('o véu e os pés');
    A.smuFull = 10; A.smuBand = 0; at(10, -180, 4.2, 40); shot('faminto: luz fraca, ansioso');
    A.smuFull = 90; A.smuBand = 2; at(10, -200, 3.6, 60); shot('cheio: sorriso');
    GAME.run(1, 0, IN.LIGHT); at(10, -190, 4, 6); shot('dor');
  `,
  // de perto, nas três faixas: a silhueta, a lanterna, o manto e o véu
  smeuVitrine: base + `
    const near = (A, z = 2.3, n = 1, bits = 0) => { for (let i = 0; i < n; i++) { Camera.over = { x: A.x + A.face * 30, y: A.y - 130 * (A.sizeK || 1), z, w: 1 }; GAME.run(1, typeof bits === 'function' ? bits(i) : bits); } };
    let [A, B] = reset(420, 'storm', 'temple', 1); near(A, 2.2, 50); shot('guarda (saciado)');
    near(A, 2.2, 14, IN.RIGHT); shot('andando');
    [A, B] = reset(420, 'storm', 'temple', 0); near(A, 2.2, 50); shot('faminto');
    [A, B] = reset(420, 'storm', 'temple', 2); near(A, 2.0, 50); shot('cheio');
    [A, B] = reset(200); near(A, 2.2, 1, IN.LIGHT); near(A, 2.2, 6); shot('dedos longos');
    [A, B] = reset(200); near(A, 2.0, 1, IN.HEAVY); near(A, 2.0, 15); shot('abraço do manto');
    [A, B] = reset(260); near(A, 2.0, 1, IN.SPECIAL); near(A, 2.0, 18); shot('devorar');
    [A, B] = reset(260); near(A, 2.0, 1, IN.HEAVY | IN.LEFT); near(A, 2.0, 17); shot('pescoço de lanterna');
    [A, B] = reset(200); near(A, 2.0, 1, IN.KICK); near(A, 2.0, 9); shot('canela de fumaça');
  `,
  // entrada e vitória, de perto
  smeuCena: `
    GAME.reset('smeu', 'storm', 'temple');
    const [A, B] = GAME.G.M.fighters; A.x = -180; B.x = 180; A.face = 1; B.face = -1;
    playAnim(A, 'intro'); setState(A, 'intro');
    for (let i = 1; i <= 146; i++) { Camera.over = { x: A.x - 30, y: -130, z: 1.7, w: 1 }; GAME.run(1); if ([14, 40, 62, 86, 114, 140].includes(i)) shot('entrada ' + i); }
    playAnim(A, 'victory'); setState(A, 'victory');
    for (let i = 1; i <= 130; i++) { Camera.over = { x: A.x - 30, y: -130, z: 1.7, w: 1 }; GAME.run(1); if ([16, 50, 84, 112].includes(i)) shot('vitória ' + i); }
  `,
  // luta de verdade com a IA
  smeuLutas: `
    for (const b of ['tide', 'ice', 'huli', 'ronin']) {
      GAME.start({ p1: 'smeu', p2: b, stage: 'temple', cpu: ['aggressive', 'chaotic'], skipIntro: true, seed: b.length * 7 + 3 });
      GAME.G.M.fighters[0].meter = 100;
      for (let k = 0; k < 2; k++) { GAME.frames(300); shot('smeu x ' + b + ' t' + (k + 1)); }
    }
  `,
  // os dois lutadores novos de 8/11 um contra o outro (a fome contra os pilares de jade), na CPU
  smeuShen: `
    for (const [a, b, s] of [['smeu', 'shen', 11], ['shen', 'smeu', 17]]) {
      GAME.start({ p1: a, p2: b, stage: 'temple', cpu: ['aggressive', 'chaotic'], skipIntro: true, seed: s });
      GAME.G.M.fighters[0].meter = 100;
      for (let k = 0; k < 3; k++) { GAME.frames(300); shot(a + ' x ' + b + ' t' + (k + 1)); }
    }
  `,
  // a tela de seleção real, com o cartão e o boneco dele (o Puppet não tem F.ib nem estado de luta)
  smeuSelecao: `
    GAME.screen('select', { mode: 'cpu' }); GAME.frames(90);
    SelectScreen.cursor[0] = ROSTER_ORDER.indexOf('smeu'); GAME.frames(150); shot('seleção: ' + CHARS.smeu.name);
    GAME.frames(200); shot('seleção: a prévia dos golpes');
    SelectScreen.cursor[0] = ROSTER_ORDER.indexOf('huli'); GAME.frames(100); shot('seleção: a Raposa, para comparar');
  `,
  // um golpe quadro a quadro, de perto: node tools/shot.mjs smeuFilme:H:3:1 (passo entre capturas; faixa 0/1/2)
  smeuFilme: (id = 'H', passo = '3', band = '1', dist = '200', z = '1.3') => base + `
    const [A, B] = reset(${Number(dist)}, 'storm', 'temple', ${Number(band)});
    const INP = ${INP};
    A.meter = 100;
    const fr = (bits) => { Camera.over = { x: (A.x + B.x) / 2, y: Math.min(-130, (A.y + B.y) / 2 - 130), z: ${Number(z)}, w: 1 }; GAME.run(1, bits); };
    // aéreos: pula para a frente e solta o golpe no alto
    const AIR = { JL: 'L1', JH: 'H', JK: 'K', JS: 'SN', JLD: 'LD', JHD: 'HD', JKD: 'KD', JSD: 'SD' }, id = '${id}';
    if (AIR[id]) { fr(IN.UP | IN.RIGHT); for (let i = 0; i < 9; i++) fr(0); }
    fr(INP[AIR[id] || id]);
    for (let i = 1; i <= 40; i++) { fr(0); if (i % ${Number(passo)} === 0) shot(id + ' q' + i + ' [' + A.mv + ' ' + A.mf + ']'); }
  `,
  // um combo fluido inteiro, quadro a quadro: smeuFluido:LCF:4:2
  smeuFluido: (want = 'LC', passo = '4', band = '1') => base + `
    const FIRST = ${FIRST};
    const [first, bit, dir] = FIRST['${want}'];
    const [A, B] = reset(100, 'storm', 'temple', ${Number(band)});
    let seen = 0;
    for (let i = 0; i < 260; i++) {
      Camera.over = { x: (A.x + B.x) / 2, y: Math.min(-120, (A.y + B.y) / 2 - 120), z: 1.2, w: 1 };
      const fwd = B.x >= A.x ? IN.RIGHT : IN.LEFT, back = fwd === IN.RIGHT ? IN.LEFT : IN.RIGHT;
      const d = dir === IN.RIGHT ? fwd : dir === IN.LEFT ? back : dir;
      const on = A.mv === '${want}';
      GAME.run(1, on ? 0 : d | (i % 3 === 0 ? bit : 0));
      if (A.mv === '${want}' && A.mf % ${Number(passo)} === 0 && A.mf !== seen) { seen = A.mf; shot('${want} ' + A.mf); }
      if (seen && A.mv !== '${want}') break;
    }
  `,
};
