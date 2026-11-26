// Cenários de captura de ShenHuan, o Guerreiro de Jade (node tools/shot.mjs <nome> out/x.png):
// shen (visual e golpes de base), shen2 (especiais e aéreos), shenPilar (a muralha: erupção, barreira, quique, rachaduras,
// estilhaço, ressonância), shen3 (combos fluidos, três momentos de cada), shenParede (os combos de parede com e sem pilar),
// shenX (o supremo em vários momentos), shenPerto e shenRosto (de perto), shenCena (entrada e vitória), shenLutas (lutas com
// a IA), shenSelecao (a tela de seleção real), shenFilme:<golpe>:<passo>, shenFluido:<combo>:<passo>[:pilar]; vitrine:shen.
const base = `
  const C = CHARS.shen.moves;
  const reset = (dist, b = 'storm', st = 'temple') => { GAME.reset('shen', b, st); const [A, B] = GAME.G.M.fighters; A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1; GAME.run(14); HUD.ann.length = 0; return [A, B]; };
  const pillar = (A, B, x, t = 40) => { const P = spawnProjectile(GAME.G.M, A, B, 'shnPillar', { x, warn: 0 }); P.t = t; return P; };
`;
const INP = `{ L1: IN.LIGHT, L2: IN.LIGHT, H: IN.HEAVY, HF: IN.HEAVY | IN.RIGHT, HU: IN.HEAVY | IN.UP, HB: IN.HEAVY | IN.LEFT, HD: IN.HEAVY | IN.DOWN, K: IN.KICK, KF: IN.KICK | IN.RIGHT, KU: IN.KICK | IN.UP, KD: IN.KICK | IN.DOWN, KB: IN.KICK | IN.LEFT, SN: IN.SPECIAL, SF: IN.SPECIAL | IN.RIGHT, SD: IN.SPECIAL | IN.DOWN, SU: IN.SPECIAL | IN.UP, SB: IN.SPECIAL | IN.LEFT, X: IN.SUPER, LF: IN.LIGHT | IN.RIGHT, LU: IN.LIGHT | IN.UP, LD: IN.LIGHT | IN.DOWN, LB: IN.LIGHT | IN.LEFT }`;
const FIRST = `{ LC: ['L1', IN.LIGHT, 0], LCF: ['LF', IN.LIGHT, IN.RIGHT], LCD: ['LD', IN.LIGHT, IN.DOWN], LCU: ['LU', IN.LIGHT, IN.UP], LCB: ['LB', IN.LIGHT, IN.LEFT], KC: ['K', IN.KICK, 0], KCF: ['KF', IN.KICK, IN.RIGHT], KCD: ['KD', IN.KICK, IN.DOWN], KCU: ['KU', IN.KICK, IN.UP], KCB: ['KB', IN.KICK, IN.LEFT] }`;

export default {
  // visual e golpes de base
  shen: base + `
    let [A, B] = reset(380);
    GAME.run(40); shot('guarda: o general de jade');
    GAME.run(14, IN.RIGHT); shot('andando');
    GAME.run(2, IN.RIGHT); GAME.run(2); GAME.run(2, IN.RIGHT); GAME.run(18, IN.RIGHT); shot('correndo');
    [A, B] = reset(340); GAME.run(1, IN.UP); GAME.run(10); shot('pulo');
    GAME.run(4); GAME.run(1, IN.UP); GAME.run(5); shot('pulo duplo: a haste dá a volta');
    const golpe = (bits, n, nome, dist = 190) => { [A, B] = reset(dist); GAME.run(1, bits); GAME.run(n); shot(nome); };
    golpe(IN.LIGHT, 6, 'leve: ' + C.L1.name);
    [A, B] = reset(190); GAME.run(1, IN.LIGHT); GAME.run(8); GAME.run(1, IN.LIGHT); GAME.run(7); shot('leve › leve: ' + C.L2.name);
    GAME.run(4); GAME.run(1, IN.LIGHT); GAME.run(8); shot('› ' + C.L3.name);
    golpe(IN.HEAVY, 11, 'pesado: o guandao sobe');
    golpe(IN.HEAVY, 16, 'pesado: ' + C.H.name);
    golpe(IN.HEAVY | IN.RIGHT, 15, '→ pesado: ' + C.HF.name, 320);
    golpe(IN.HEAVY | IN.UP, 12, '↑ pesado: ' + C.HU.name);
    golpe(IN.HEAVY | IN.DOWN, 18, '↓ pesado: ' + C.HD.name, 260);
    golpe(IN.HEAVY | IN.LEFT, 17, '← pesado: ' + C.HB.name, 220);
    golpe(IN.KICK, 9, 'chute: ' + C.K.name);
    golpe(IN.KICK | IN.DOWN, 10, '↓ chute: ' + C.KD.name);
    golpe(IN.KICK | IN.UP, 9, '↑ chute: ' + C.KU.name);
    [A, B] = reset(130); GAME.run(1, 0, IN.HEAVY); GAME.run(18); shot('apanhando');
    [A, B] = reset(130); A.hp = 30; GAME.run(1, 0, IN.HEAVY | IN.RIGHT); GAME.run(40); shot('nocaute');
    GAME.run(60); shot('caído');
  `,
  // especiais e aéreos
  shen2: base + `
    let A, B;
    const feitico = (bits, n, nome, dist = 460) => { [A, B] = reset(dist); A.shnJade = 100; GAME.run(1, bits); GAME.run(n); shot(nome); };
    feitico(IN.SPECIAL, 14, C.SN.name + ': a meia-lua sai');
    GAME.run(12); shot(C.SN.name + ': cruzando');
    feitico(IN.SPECIAL | IN.RIGHT, 13, C.SF.name + ': o disco sai', 560);
    GAME.run(22); shot(C.SF.name + ': na ida');
    GAME.run(30); shot(C.SF.name + ': na volta');
    feitico(IN.SPECIAL | IN.DOWN, 22, C.SD.name + ': a rachadura de aviso', 300);
    GAME.run(5); shot(C.SD.name + ': a erupção');
    GAME.run(24); shot(C.SD.name + ': de pé');
    [A, B] = reset(170); B.y = -170; B.vy = -200; GAME.run(1, IN.SPECIAL | IN.UP); GAME.run(8); shot(C.SU.name + ' (anti-aéreo)');
    GAME.run(6); shot(C.SU.name + ' no alto');
    [A, B] = reset(260); A.shnJade = 100; GAME.run(1, IN.SPECIAL | IN.LEFT); GAME.run(14); shot(C.SB.name + ' sem pilar: espinhos');
    const aereo = (bits, n, nome) => { [A, B] = reset(220); A.shnJade = 100; GAME.run(1, IN.UP | IN.RIGHT); GAME.run(10); GAME.run(1, bits); GAME.run(n); shot(nome); };
    aereo(IN.LIGHT, 5, 'no ar: ' + C.JL.name);
    aereo(IN.HEAVY, 10, 'no ar: ' + C.JH.name);
    aereo(IN.SPECIAL, 14, 'no ar: ' + C.JS.name);
    aereo(IN.HEAVY | IN.DOWN, 12, 'no ar ↓: ' + C.JHD.name);
    aereo(IN.SPECIAL | IN.DOWN, 12, 'no ar ↓: ' + C.JSD.name);
    GAME.run(12); shot(C.JSD.name + ': o pouso');
    [A, B] = reset(380); A.shnJade = 4; GAME.run(1, IN.SPECIAL | IN.DOWN); GAME.run(10); shot('recusa: falta jade');
  `,
  // a muralha de jade: o pilar na luta
  shenPilar: base + `
    let [A, B] = reset(300);
    A.shnJade = 100; GAME.run(1, IN.SPECIAL | IN.DOWN); GAME.run(24); shot('o pilar nasce embaixo dele: aviso');
    GAME.run(4); shot('a erupção lança e leva no topo');
    GAME.run(40); shot('caiu do lado de longe');
    [A, B] = reset(520); A.shnJade = 100; GAME.run(1, IN.SPECIAL | IN.DOWN); GAME.run(60); shot('longe: o pilar sobe à frente');
    GAME.run(30, 0, IN.LEFT); shot('barreira: ele não passa andando');
    [A, B] = reset(260); let P = pillar(A, B, B.x + 140); GAME.run(2);
    GAME.run(1, IN.HEAVY | IN.RIGHT); GAME.run(15); shot('arremessado contra o pilar');
    GAME.run(5); shot('o quique no pilar (racha)');
    GAME.run(14); shot('volta para o combo');
    [A, B] = reset(240); P = pillar(A, B, A.x + 120); GAME.run(2); A.x = P.x - 4; GAME.run(6); shot('ShenHuan atravessa o próprio pilar');
    [A, B] = reset(600, 'ice'); P = pillar(A, B, 0); GAME.run(2); GAME.run(1, 0, IN.SPECIAL); GAME.run(30); shot('o projétil dele se desfaz no pilar');
    [A, B] = reset(240); P = pillar(A, B, B.x - 40); B.x = P.x + 70; GAME.run(2); GAME.run(1, 0, IN.LIGHT); GAME.run(8); GAME.run(20, 0, 0); P.hp = 1; shot('rachado: falta um golpe');
    [A, B] = reset(380); P = pillar(A, B, A.x + 160); A.shnJade = 100; GAME.run(2);
    GAME.run(1, IN.SPECIAL | IN.RIGHT); GAME.run(13); shot('o disco atravessa o pilar...');
    GAME.run(4); shot('...e ressoa');
    GAME.run(16); shot('o disco ressoado');
    [A, B] = reset(380); P = pillar(A, B, A.x + 210); GAME.run(2); B.x = P.x + 70;
    GAME.run(1, IN.SPECIAL | IN.LEFT); GAME.run(12); shot('estilhaçar: o pilar explode');
    GAME.run(5); shot('o leque de lascas');
    [A, B] = reset(300); pillar(A, B, -200); pillar(A, B, 150); A.shnJade = 100; GAME.run(2); GAME.run(1, IN.SPECIAL | IN.DOWN); GAME.run(40); shot('o terceiro desfaz o mais velho');
  `,
  // combos fluidos: três momentos de cada
  shen3: base + `
    const TRIES = [['L1', IN.LIGHT, 0], ['LF', IN.LIGHT, IN.RIGHT], ['LD', IN.LIGHT, IN.DOWN], ['LU', IN.LIGHT, IN.UP], ['LB', IN.LIGHT, IN.LEFT], ['K', IN.KICK, 0], ['KF', IN.KICK, IN.RIGHT], ['KD', IN.KICK, IN.DOWN], ['KU', IN.KICK, IN.UP], ['KB', IN.KICK, IN.LEFT]];
    const FIN = { L1: 'LC', LF: 'LCF', LD: 'LCD', LU: 'LCU', LB: 'LCB', K: 'KC', KF: 'KCF', KD: 'KCD', KU: 'KCU', KB: 'KCB' };
    for (const [first, bit, dir] of TRIES) {
      const [A, B] = reset(100);
      const want = FIN[first], seen = {};
      for (let i = 0; i < 170; i++) {
        Camera.over = { x: (A.x + B.x) / 2, y: Math.min(-110, (A.y + B.y) / 2 - 110), z: 1.25, w: 1 };
        const fwd = B.x >= A.x ? IN.RIGHT : IN.LEFT, back = fwd === IN.RIGHT ? IN.LEFT : IN.RIGHT;
        const d = dir === IN.RIGHT ? fwd : dir === IN.LEFT ? back : dir;
        GAME.run(1, A.mv === want ? 0 : d | (i % 3 === 0 ? bit : 0));
        if (A.mv === want) for (const q of [10, 22, 34]) if (A.mf === q && !seen[q]) { seen[q] = 1; shot(C[want].name + ' f' + q); }
        if (A.mv === want && A.mf > 36) break;
      }
    }
  `,
  // os combos de parede com um pilar atrás do oponente (o oponente quica e volta para o combo) e sem pilar
  shenParede: base + `
    const FIRSTS = ${FIRST};
    for (const want of ['LCF', 'KCF']) for (const comPilar of [true, false]) {
      const [A, B] = reset(100);
      if (comPilar) pillar(A, B, B.x + 190);
      const [first, bit, dir] = FIRSTS[want];
      let shots = 0;
      for (let i = 0; i < 200 && shots < 4; i++) {
        Camera.over = { x: (A.x + B.x) / 2 + 40, y: -120, z: 1.15, w: 1 };
        const fwd = B.x >= A.x ? IN.RIGHT : IN.LEFT;
        const d = dir === IN.RIGHT ? fwd : dir;
        GAME.run(1, A.mv === want ? 0 : d | (i % 3 === 0 ? bit : 0));
        if (A.mv === want && [16, 21, 27, 36].includes(A.mf)) { shot(C[want].name + (comPilar ? ' com pilar ' : ' sem pilar ') + A.mf); shots++; GAME.run(1); }
      }
    }
  `,
  // o supremo em vários momentos
  shenX: base + `
    let [A, B] = reset(260); A.meter = 100; GAME.run(30);
    pillar(A, B, A.x - 160);
    GAME.run(1, IN.SUPER); GAME.run(24); shot('o jade acende (1 pilar de pé)');
    for (let i = 0; i < 40; i++) { GAME.run(1); if (GAME.G.M.cine) break; }
    const G = GAME.G;
    const to = (f, nome) => { let k = 0; while (G.M.cine && G.M.cine.f < f && k++ < 400) { Supreme.camera(G); GAME.run(1); } Supreme.camera(G); shot(nome + ' ' + (G.M.cine ? G.M.cine.f : 'fim')); };
    to(16, 'o céu de jade'); to(40, 'a gaiola sobe'); to(62, 'a gaiola'); to(90, 'os veios'); to(104, 'o dragão sai da terra'); to(120, 'dá a volta');
    to(150, 'aperta'); to(186, 'sobe pela cabeça'); to(214, 'o salto'); to(240, 'o corte'); to(250, 'o corte desce');
    to(266, 'o selo imperial'); to(282, 'carimba'); to(290, '玉碎'); to(300, 'estilhaça'); to(326, 'de pé');
    GAME.run(30); shot('depois');
  `,
  // de perto: guarda, passo, corrida, pulo, defesa e as reações
  shenPerto: base + `
    const near = (A, z = 2.2, n = 1, bits = 0, dx = 30, dy = -120) => { for (let i = 0; i < n; i++) { Camera.over = { x: A.x + A.face * dx, y: A.y + dy, z, w: 1 }; GAME.run(1, typeof bits === 'function' ? bits(i) : bits); } };
    let [A, B] = reset(420);
    near(A, 2.4, 50); shot('guarda');
    near(A, 2.2, 16, IN.RIGHT); shot('andando');
    [A, B] = reset(600); near(A, 1.8, 2, IN.RIGHT); near(A, 1.8, 2); near(A, 1.8, 2, IN.RIGHT); near(A, 1.8, 16, IN.RIGHT); shot('correndo');
    // no ar a câmera de captura segue o corpo (A.y já é a altura dele) com um zoom menor: a câmera suaviza e atrasa
    // alguns quadros num pulo rápido, e o enquadramento apertado cortava o corpo (era o cenário, não a câmera do jogo)
    [A, B] = reset(420); near(A, 1.3, 1, IN.UP); near(A, 1.3, 10, 0, 30, -150); shot('pulo');
    near(A, 1.3, 4, 0, 30, -150); near(A, 1.3, 1, IN.UP, 30, -150); near(A, 1.3, 6, 0, 30, -150); shot('pulo duplo');
    [A, B] = reset(420); near(A, 2.2, 20, IN.BLOCK); shot('defesa');
    [A, B] = reset(200); near(A, 2.0, 1, IN.LIGHT); near(A, 2.0, 6); shot('corte do crescente');
    [A, B] = reset(200); near(A, 1.8, 1, IN.HEAVY); near(A, 1.8, 11); shot('o guandao no alto');
    [A, B] = reset(200); near(A, 1.8, 1, IN.HEAVY); near(A, 1.8, 16); shot('corte da lua cheia');
    [A, B] = reset(130); near(A, 2.0, 1, 0, 30, -120); GAME.run(1, 0, IN.HEAVY); near(A, 2.0, 16); shot('apanhando');
  `,
  // bem de perto: o rosto, a coroa, o disco bi, a lâmina e as placas
  shenRosto: base + `
    let [A] = reset(440);
    const at = (dx, dy, z, n = 1, bits = 0) => { for (let i = 0; i < n; i++) { Camera.over = { x: A.x + dx, y: A.y + dy, z, w: 1 }; GAME.run(1, bits); } };
    at(4, -170, 5, 50); shot('rosto e coroa');
    at(-4, -110, 4, 10); shot('peito: o disco bi');
    A.shnJade = 100; at(-4, -110, 4, 60); shot('jade cheio: as placas acesas');
    A.shnJade = 0; at(-4, -110, 4, 60); shot('sem jade');
    A.shnJade = 50; at(80, -170, 4.2, 30); shot('a lâmina e a boca de dragão');
    at(0, -40, 4, 10); shot('saia de placas e botas');
    A.hp = A.hpMax * 0.2; at(-4, -110, 3.2, 30); shot('vida baixa: placas trincadas');
    at(-30, -150, 1.6, 10); shot('vida baixa: corpo inteiro');
    at(60, -140, 1.0, 10); shot('vida baixa: na distância da luta');
  `,
  // entrada e vitória, de perto
  shenCena: `
    GAME.reset('shen', 'storm', 'temple');
    const [A, B] = GAME.G.M.fighters; A.x = -180; B.x = 180; A.face = 1; B.face = -1;
    playAnim(A, 'intro'); setState(A, 'intro');
    for (let i = 1; i <= 150; i++) { Camera.over = { x: A.x + 10, y: -150, z: 1.25, w: 1 }; GAME.run(1); if ([6, 24, 34, 39, 58, 76, 95, 126].includes(i)) shot('entrada ' + i); }
    playAnim(A, 'victory'); setState(A, 'victory');
    for (let i = 1; i <= 140; i++) { Camera.over = { x: A.x - 30, y: -150, z: 1.25, w: 1 }; GAME.run(1); if ([18, 40, 62, 68, 84, 130].includes(i)) shot('vitória ' + i); }
  `,
  // luta de verdade com a IA
  shenLutas: `
    for (const b of ['huli', 'storm', 'tide', 'ninja']) {
      GAME.start({ p1: 'shen', p2: b, stage: 'temple', cpu: ['aggressive', 'chaotic'], skipIntro: true, seed: b.length * 7 + 5 });
      GAME.G.M.fighters[0].meter = 100;
      for (let k = 0; k < 3; k++) { GAME.frames(260); shot('shenhuan x ' + b + ' t' + (k + 1)); }
    }
  `,
  // a tela de seleção real, com o cartão e o boneco dele (o Puppet não tem F.ib nem estado de luta)
  shenSelecao: `
    GAME.screen('select', { mode: 'cpu' }); GAME.frames(90);
    SelectScreen.cursor[0] = ROSTER_ORDER.indexOf('shen'); GAME.frames(150); shot('seleção: ' + CHARS.shen.name);
    GAME.frames(200); shot('seleção: a prévia dos golpes');
    GAME.frames(240); shot('seleção: a prévia, mais adiante');
    SelectScreen.cursor[0] = ROSTER_ORDER.indexOf('huli'); GAME.frames(100); shot('seleção: Raposa, para comparar');
  `,
  // um golpe quadro a quadro, de perto: node tools/shot.mjs shenFilme:H:3
  shenFilme: (id = 'H', passo = '3', dist = '220', z = '1.3') => base + `
    const [A, B] = reset(${Number(dist)});
    const INP = ${INP};
    A.meter = 100; A.shnJade = 100;
    const air = '${id}'.startsWith('J');
    const fr = (bits) => { Camera.over = { x: (A.x + B.x) / 2, y: air ? -200 : -120, z: ${Number(z)}, w: 1 }; GAME.run(1, bits); };
    if (air) { fr(IN.UP | IN.RIGHT); for (let i = 0; i < 10; i++) fr(0); }
    const k = air ? '${id}'.slice(1) : '${id}';
    fr(air ? ({ L: IN.LIGHT, K: IN.KICK, H: IN.HEAVY, S: IN.SPECIAL, LD: IN.LIGHT | IN.DOWN, KD: IN.KICK | IN.DOWN, HD: IN.HEAVY | IN.DOWN, SD: IN.SPECIAL | IN.DOWN })[k] : INP['${id}']);
    for (let i = 1; i <= 40; i++) { fr(0); if (i % ${Number(passo)} === 0) shot('${id} q' + i + ' [' + A.mv + ' ' + A.mf + ']'); }
  `,
  // um combo fluido inteiro, quadro a quadro: shenFluido:LCF:4 (ou shenFluido:LCF:4:pilar, com um pilar atrás dele)
  shenFluido: (want = 'LC', passo = '4', comPilar = '') => base + `
    const FIRST = ${FIRST};
    const [first, bit, dir] = FIRST['${want}'];
    const [A, B] = reset(100);
    if ('${comPilar}' === 'pilar') pillar(A, B, B.x + 190);
    let seen = 0;
    for (let i = 0; i < 260; i++) {
      Camera.over = { x: (A.x + B.x) / 2, y: Math.min(-110, (A.y + B.y) / 2 - 110), z: 1.2, w: 1 };
      const fwd = B.x >= A.x ? IN.RIGHT : IN.LEFT, back = fwd === IN.RIGHT ? IN.LEFT : IN.RIGHT;
      const d = dir === IN.RIGHT ? fwd : dir === IN.LEFT ? back : dir;
      GAME.run(1, A.mv === '${want}' ? 0 : d | (i % 3 === 0 ? bit : 0));
      if (A.mv === '${want}' && A.mf % ${Number(passo)} === 0 && A.mf !== seen) { seen = A.mf; shot('${want} ' + A.mf); }
      if (seen && A.mv !== '${want}') break;
    }
  `,
};
