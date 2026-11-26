// Cenários de captura do Velho do Jarro (node tools/shot.mjs zui / zui2 / zuiBebida / zui3 / zuiX / zuiPerto / zuiCena / zuiLutas /
// zuiSelecao / zuiFilme:<golpe>:<passo>:<distância>:<zoom>:<embriaguez> / zuiFluido:<combo>:<passo>:<embriaguez>).
const base = `
  const C = CHARS.zui.moves;
  const reset = (dist, b = 'storm', st = 'temple', drunk) => {
    GAME.reset('zui', b, st); const [A, B] = GAME.G.M.fighters; A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1; GAME.run(14); HUD.ann.length = 0;
    if (drunk !== undefined) { A.jarDrunk = drunk; A.jarBand = jarBandOf(drunk); }
    return [A, B];
  };
  const hold = (bits, n) => { for (let i = 0; i < n; i++) GAME.run(1, bits); };
`;
const INP = `{ L1: IN.LIGHT, L2: IN.LIGHT, H: IN.HEAVY, HF: IN.HEAVY | IN.RIGHT, HU: IN.HEAVY | IN.UP, HB: IN.HEAVY | IN.LEFT, HD: IN.HEAVY | IN.DOWN, K: IN.KICK, KF: IN.KICK | IN.RIGHT, KU: IN.KICK | IN.UP, KD: IN.KICK | IN.DOWN, KB: IN.KICK | IN.LEFT, SN: IN.SPECIAL, SF: IN.SPECIAL | IN.RIGHT, SD: IN.SPECIAL | IN.DOWN, SU: IN.SPECIAL | IN.UP, SB: IN.SPECIAL | IN.LEFT, X: IN.SUPER, LF: IN.LIGHT | IN.RIGHT, LU: IN.LIGHT | IN.UP, LD: IN.LIGHT | IN.DOWN, LB: IN.LIGHT | IN.LEFT }`;

export default {
  // visual e golpes de base
  zui: base + `
    let [A, B] = reset(380);
    GAME.run(40); shot('guarda');
    GAME.run(14, IN.RIGHT); shot('andando');
    GAME.run(2, IN.RIGHT); GAME.run(2); GAME.run(2, IN.RIGHT); GAME.run(18, IN.RIGHT); shot('correndo');
    [A, B] = reset(340); GAME.run(1, IN.UP); GAME.run(10); shot('pulo');
    GAME.run(4); GAME.run(1, IN.UP); GAME.run(6); shot('pulo duplo: cambalhota torta');
    const golpe = (bits, n, nome, dist = 170) => { [A, B] = reset(dist); GAME.run(1, bits); GAME.run(n); shot(nome); };
    golpe(IN.LIGHT, 5, 'leve: ' + C.L1.name);
    [A, B] = reset(170); GAME.run(1, IN.LIGHT); GAME.run(8); GAME.run(1, IN.LIGHT); GAME.run(6); shot('leve › leve: ' + C.L2.name);
    GAME.run(4); GAME.run(1, IN.LIGHT); GAME.run(8); shot('› ' + C.L3.name);
    golpe(IN.HEAVY, 10, 'pesado: a cabaça sobe');
    golpe(IN.HEAVY, 15, 'pesado: ' + C.H.name, 200);
    golpe(IN.HEAVY | IN.RIGHT, 14, '→ pesado: ' + C.HF.name, 260);
    golpe(IN.HEAVY | IN.UP, 11, '↑ pesado: ' + C.HU.name);
    golpe(IN.HEAVY | IN.DOWN, 16, '↓ pesado: ' + C.HD.name, 200);
    golpe(IN.HEAVY | IN.LEFT, 14, '← pesado: ' + C.HB.name + ' (1ª volta)', 200);
    golpe(IN.HEAVY | IN.LEFT, 27, '← pesado: ' + C.HB.name + ' (2ª volta)', 200);
    golpe(IN.KICK, 8, 'chute: ' + C.K.name);
    golpe(IN.KICK | IN.DOWN, 10, '↓ chute: ' + C.KD.name);
    golpe(IN.KICK | IN.UP, 9, '↑ chute: ' + C.KU.name);
    golpe(IN.KICK | IN.LEFT, 10, '← chute: ' + C.KB.name);
    [A, B] = reset(130); GAME.run(1, 0, IN.HEAVY); GAME.run(18); shot('apanhando');
    [A, B] = reset(130); A.hp = 30; GAME.run(1, 0, IN.HEAVY | IN.RIGHT); GAME.run(40); shot('nocaute');
    GAME.run(60); shot('caído');
  `,
  // especiais e aéreos
  zui2: base + `
    let A, B;
    const esp = (bits, n, nome, dist = 300, drunk) => { [A, B] = reset(dist, 'storm', 'temple', drunk); GAME.run(1, bits); GAME.run(n); shot(nome); };
    esp(IN.SPECIAL, 9, C.SN.name + ': bochechas cheias');
    esp(IN.SPECIAL, 20, C.SN.name + ': a névoa');
    esp(IN.SPECIAL, 24, C.SN.name + ' bêbado: a ponta acende', 300, 70);
    esp(IN.SPECIAL, 20, C.SN.name + ' sóbrio: só bafo', 300, 4);
    esp(IN.SPECIAL | IN.RIGHT, 8, C.SF.name + ': gira atrás', 400);
    esp(IN.SPECIAL | IN.RIGHT, 20, C.SF.name + ': voa', 400);
    esp(IN.SPECIAL | IN.RIGHT, 30, C.SF.name + ': volta puxando', 400);
    esp(IN.SPECIAL | IN.RIGHT, 22, C.SF.name + ' bêbada: mais longe e torta', 460, 75);
    esp(IN.SPECIAL | IN.DOWN, 6, C.SD.name + ': a rolha', 420);
    esp(IN.SPECIAL | IN.DOWN, 18, C.SD.name + ': o gole', 420);
    esp(IN.SPECIAL | IN.DOWN, 32, C.SD.name + ': o arroto', 420);
    [A, B] = reset(160); B.y = -160; B.vy = -200; GAME.run(1, IN.SPECIAL | IN.UP); GAME.run(9); shot(C.SU.name);
    [A, B] = reset(120); GAME.run(1, IN.SPECIAL | IN.LEFT); GAME.run(10); shot(C.SB.name + ': cambaleando');
    [A, B] = reset(110); GAME.run(1, IN.SPECIAL | IN.LEFT); GAME.run(6); GAME.run(1, 0, IN.HEAVY); for (let i = 0; i < 40 && A.mv !== 'SBX'; i++) GAME.run(1); GAME.run(8); shot('o golpe chega: cai por baixo');
    GAME.run(6); shot('e chuta do chão');
    const aereo = (bits, n, nome) => { [A, B] = reset(200); GAME.run(1, IN.UP | IN.RIGHT); GAME.run(10); GAME.run(1, bits); GAME.run(n); shot('no ar: ' + nome); };
    aereo(IN.LIGHT, 5, C.JL.name);
    aereo(IN.KICK, 7, C.JK.name);
    aereo(IN.HEAVY, 10, C.JH.name);
    aereo(IN.SPECIAL, 14, C.JS.name);
    aereo(IN.HEAVY | IN.DOWN, 10, C.JHD.name);
    aereo(IN.SPECIAL | IN.DOWN, 10, C.JSD.name);
    GAME.run(14); shot('o pouso da barriga');
  `,
  // a mecânica: as quatro faixas, o cambaleio, o tropeço, a HUD, o gole interrompido
  zuiBebida: base + `
    let [A, B] = reset(380);
    for (const [d, nome] of [[8, 'sóbrio'], [40, 'alegre'], [72, 'bêbado'], [96, 'passou do ponto']]) {
      [A, B] = reset(380, 'storm', 'temple', d); GAME.run(30); shot(nome + ' (' + d + ')');
    }
    // cambaleio: um golpe alto na janela do ciclo passa por cima
    [A, B] = reset(130, 'storm', 'temple', 70);
    for (let i = 0; i < 120; i++) { const M = GAME.G.M, ph = jarSwayPhase(M.frame + 5, 0); if (ph === 0) break; GAME.run(1); }
    GAME.run(1, 0, IN.LIGHT); let seen = false;
    for (let i = 0; i < 12; i++) { GAME.run(1); if (GAME.G.M.events.some(e => e.type === 'jarSway')) { seen = true; break; } }
    GAME.run(2); shot('cambaleio: o golpe alto passa ' + (seen ? '(esquivou)' : '(acertou)'));
    // passou do ponto: o terceiro pesado tropeça
    [A, B] = reset(160, 'storm', 'temple', 97); A.jarTripN = 2;
    GAME.run(1, IN.HEAVY); GAME.run(6); shot('passou do ponto: tropeçou');
    GAME.run(8); shot('a queda acerta');
    GAME.run(16); shot('no chão, aberto');
    // o gole interrompido entorna
    [A, B] = reset(120, 'storm', 'temple', 30); GAME.run(1, IN.SPECIAL | IN.DOWN); GAME.run(12); GAME.run(1, 0, IN.LIGHT); GAME.run(12); shot('pego bebendo: entornou');
    // bêbado: o fim do combo emenda no tombo
    [A, B] = reset(100, 'storm', 'temple', 75);
    for (let i = 0; i < 150; i++) { GAME.run(1, i % 3 === 0 ? IN.LIGHT : 0); A.jarDrunk = 75; if (A.mv === 'TB' && A.mf >= 8) break; }
    shot('bêbado: ' + (A.mv === 'TB' ? C.TB.name : 'sem tombo (' + A.mv + ')'));
  `,
  // combos fluidos: três momentos de cada
  zui3: base + `
    const TRIES = [['L1', IN.LIGHT, 0], ['LF', IN.LIGHT, IN.RIGHT], ['LD', IN.LIGHT, IN.DOWN], ['LU', IN.LIGHT, IN.UP], ['LB', IN.LIGHT, IN.LEFT], ['K', IN.KICK, 0], ['KF', IN.KICK, IN.RIGHT], ['KD', IN.KICK, IN.DOWN], ['KU', IN.KICK, IN.UP], ['KB', IN.KICK, IN.LEFT]];
    const FIN = { L1: 'LC', LF: 'LCF', LD: 'LCD', LU: 'LCU', LB: 'LCB', K: 'KC', KF: 'KCF', KD: 'KCD', KU: 'KCU', KB: 'KCB' };
    for (const [first, bit, dir] of TRIES) {
      const [A, B] = reset(100);
      const want = FIN[first], seen = {};
      for (let i = 0; i < 170; i++) {
        const fwd = B.x >= A.x ? IN.RIGHT : IN.LEFT, back = fwd === IN.RIGHT ? IN.LEFT : IN.RIGHT;
        const d = dir === IN.RIGHT ? fwd : dir === IN.LEFT ? back : dir;
        GAME.run(1, d | (i % 3 === 0 && A.mv !== want ? bit : 0));
        if (A.mv === want) for (const q of [10, 22, 34]) if (A.mf === q && !seen[q]) { seen[q] = 1; shot(C[want].name + ' f' + q); }
        if (A.mv === want && A.mf > 36) break;
      }
    }
  `,
  // o supremo
  zuiX: base + `
    let [A, B] = reset(260, 'storm', 'temple', 64); A.meter = 100; GAME.run(30);
    GAME.run(1, IN.SUPER); GAME.run(20); shot('bebe a cabaça inteira');
    for (let i = 0; i < 40; i++) { GAME.run(1); if (GAME.G.M.cine) break; }
    const G = GAME.G;
    const to = (f, nome) => { let k = 0; while (G.M.cine && G.M.cine.f < f && k++ < 400) { Supreme.camera(G); GAME.run(1); } Supreme.camera(G); shot(nome + ' ' + (G.M.cine ? G.M.cine.f : 'fim')); };
    to(8, 'cospe'); to(30, 'a névoa fica'); to(56, 'a pintura'); to(80, 'os oito aparecem'); to(104, 'Lü Dongbin'); to(124, 'He Xiangu'); to(144, 'Li Tieguai'); to(164, 'Zhang Guolao');
    to(184, 'Han Zhongli'); to(204, 'Cao Guojiu'); to(224, 'Han Xiangzi'); to(244, 'Lan Caihe'); to(254, 'gān bēi'); to(270, 'a cabaça gira'); to(285, 'desce'); to(300, 'o estrondo');
    to(326, 'dorme sentado');
    GAME.run(20); shot('volta');
  `,
  // de perto
  zuiPerto: base + `
    const near = (A, z = 2.2, n = 1, bits = 0) => { for (let i = 0; i < n; i++) { Camera.over = { x: A.x + A.face * 10, y: A.y - 100, z, w: 1 }; GAME.run(1, typeof bits === 'function' ? bits(i) : bits); } };
    let [A] = reset(380, 'storm', 'temple', 40);
    near(A, 2.8, 50); shot('guarda (alegre)');
    [A] = reset(380, 'storm', 'temple', 8); near(A, 2.8, 40); shot('sóbrio');
    [A] = reset(380, 'storm', 'temple', 75); near(A, 2.8, 40); shot('bêbado');
    [A] = reset(380, 'storm', 'temple', 97); near(A, 2.8, 40); shot('passou do ponto');
    [A] = reset(380, 'storm', 'temple', 40); near(A, 2.4, 14, IN.RIGHT); shot('andando');
    [A] = reset(200); near(A, 2.2, 1, IN.LIGHT); near(A, 2.2, 5); shot('a taça');
    [A] = reset(200); near(A, 2.0, 1, IN.HEAVY); near(A, 2.0, 15); shot('a cabaça no cordão');
    [A] = reset(200); near(A, 2.2, 1, IN.SPECIAL | IN.DOWN); near(A, 2.2, 16); shot('bebendo');
    [A] = reset(200); near(A, 2.2, 1, IN.KICK); near(A, 2.2, 8); shot('a sandália');
  `,
  // o rosto bem de perto, nas quatro faixas e apanhando
  zuiRosto: base + `
    const near = (A, z = 4.5, n = 1, bits = 0) => { for (let i = 0; i < n; i++) { const S = GAME.G.views[0].S; Camera.over = { x: S ? S.head[0] : A.x, y: S ? S.head[1] + 20 : -150, z, w: 1 }; GAME.run(1, bits); } };
    for (const [d, nome] of [[8, 'sóbrio'], [40, 'alegre'], [72, 'bêbado'], [96, 'passou do ponto']]) { const [A] = reset(380, 'storm', 'temple', d); near(A, 4.5, 40); shot(nome); }
    let [A] = reset(380); near(A, 4.5, 1, IN.SPECIAL); near(A, 4.5, 10); shot('bochechas cheias');
    [A] = reset(380); near(A, 3.5, 1, IN.SPECIAL | IN.DOWN); near(A, 3.5, 16); shot('bebendo');
  `,
  // entrada e vitória, de perto
  zuiCena: `
    GAME.reset('zui', 'storm', 'temple');
    const [A, B] = GAME.G.M.fighters; A.x = -180; B.x = 180; A.face = 1; B.face = -1;
    playAnim(A, 'intro'); setState(A, 'intro');
    for (let i = 1; i <= 164; i++) { Camera.over = { x: A.x, y: -100, z: 1.9, w: 1 }; GAME.run(1); if ([14, 48, 80, 106, 124, 146].includes(i)) shot('entrada ' + i); }
    playAnim(A, 'victory'); setState(A, 'victory');
    for (let i = 1; i <= 150; i++) { Camera.over = { x: A.x, y: -100, z: 1.9, w: 1 }; GAME.run(1); if ([20, 56, 76, 104, 140].includes(i)) shot('vitória ' + i); }
  `,
  // luta de verdade com a IA
  zuiLutas: `
    for (const b of ['tide', 'ronin', 'ink', 'storm']) {
      GAME.start({ p1: 'zui', p2: b, stage: 'temple', cpu: ['aggressive', 'chaotic'], skipIntro: true, seed: b.length * 7 + 3 });
      GAME.G.M.fighters[0].meter = 100;
      for (let k = 0; k < 2; k++) { GAME.frames(300); shot('velho x ' + b + ' t' + (k + 1)); }
    }
  `,
  // a tela de seleção de verdade, com o cursor nele, e o confronto
  zuiSelecao: `
    GAME.screen('select', { mode: 'cpu' }); GAME.frames(90);
    SelectScreen.cursor[0] = ROSTER_ORDER.indexOf('zui'); GAME.frames(140); shot('seleção: ' + CHARS.zui.name);
    SelectScreen.cursor[0] = ROSTER_ORDER.indexOf('tide'); GAME.frames(60); shot('seleção: a Iara ao lado');
    SelectScreen.cursor[0] = ROSTER_ORDER.indexOf('zui'); GAME.frames(40); shot('seleção: de volta');
  `,
  // um golpe quadro a quadro, de perto: zuiFilme:H:3:200:1.35:40
  zuiFilme: (id = 'H', passo = '3', dist = '200', z = '1.35', drunk = '40') => base + `
    const [A, B] = reset(${Number(dist)}, 'storm', 'temple', ${Number(drunk)});
    const INP = ${INP};
    A.meter = 100;
    const fr = (bits) => { Camera.over = { x: (A.x + B.x) / 2, y: -120, z: ${Number(z)}, w: 1 }; GAME.run(1, bits); A.jarDrunk = ${Number(drunk)}; };
    fr(INP['${id}']);
    for (let i = 1; i <= 40; i++) { fr(0); if (i % ${Number(passo)} === 0) shot('${id} q' + i + ' [' + A.mv + ' ' + A.mf + ']'); }
  `,
  // um combo fluido inteiro, quadro a quadro: zuiFluido:LCF:4:40
  zuiFluido: (want = 'LC', passo = '4', drunk = '40') => base + `
    const FIRST = { LC: ['L1', IN.LIGHT, 0], LCF: ['LF', IN.LIGHT, IN.RIGHT], LCD: ['LD', IN.LIGHT, IN.DOWN], LCU: ['LU', IN.LIGHT, IN.UP], LCB: ['LB', IN.LIGHT, IN.LEFT], KC: ['K', IN.KICK, 0], KCF: ['KF', IN.KICK, IN.RIGHT], KCD: ['KD', IN.KICK, IN.DOWN], KCU: ['KU', IN.KICK, IN.UP], KCB: ['KB', IN.KICK, IN.LEFT] };
    const [first, bit, dir] = FIRST['${want}'];
    const [A, B] = reset(100, 'storm', 'temple', ${Number(drunk)});
    let seen = 0;
    for (let i = 0; i < 260; i++) {
      Camera.over = { x: (A.x + B.x) / 2, y: Math.min(-110, (A.y + B.y) / 2 - 110), z: 1.25, w: 1 };
      const fwd = B.x >= A.x ? IN.RIGHT : IN.LEFT, back = fwd === IN.RIGHT ? IN.LEFT : IN.RIGHT;
      const d = dir === IN.RIGHT ? fwd : dir === IN.LEFT ? back : dir;
      const on = A.mv === '${want}';
      GAME.run(1, on ? 0 : d | (i % 3 === 0 ? bit : 0));
      A.jarDrunk = ${Number(drunk)};
      if (A.mv === '${want}' && A.mf % ${Number(passo)} === 0 && A.mf !== seen) { seen = A.mf; shot('${want} ' + A.mf); }
      if (seen && A.mv !== '${want}') break;
    }
  `,
};
