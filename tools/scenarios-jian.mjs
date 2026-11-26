// Cenários de captura da Cultivadora das Espadas Voadoras (node tools/shot.mjs jian / jian2 / jianFormacao / jian3 / jianX /
// jianPerto / jianCena / jianLutas / jianSelecao / jianFilme:<golpe>:<passo> / jianFluido:<combo>:<passo>; de perto: vitrine:jian).
const base = `
  const C = CHARS.jian.moves;
  const reset = (dist, b = 'storm', st = 'temple') => { GAME.reset('jian', b, st); const [A, B] = GAME.G.M.fighters; A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1; GAME.run(14); HUD.ann.length = 0; return [A, B]; };
  const hold = (bits, n) => { for (let i = 0; i < n; i++) GAME.run(1, bits); };
`;
const INP = `{ L1: IN.LIGHT, L2: IN.LIGHT, H: IN.HEAVY, HF: IN.HEAVY | IN.RIGHT, HU: IN.HEAVY | IN.UP, HB: IN.HEAVY | IN.LEFT, HD: IN.HEAVY | IN.DOWN, K: IN.KICK, KF: IN.KICK | IN.RIGHT, KU: IN.KICK | IN.UP, KD: IN.KICK | IN.DOWN, KB: IN.KICK | IN.LEFT, SN: IN.SPECIAL, SF: IN.SPECIAL | IN.RIGHT, SD: IN.SPECIAL | IN.DOWN, SU: IN.SPECIAL | IN.UP, SB: IN.SPECIAL | IN.LEFT, X: IN.SUPER, LF: IN.LIGHT | IN.RIGHT, LU: IN.LIGHT | IN.UP, LD: IN.LIGHT | IN.DOWN, LB: IN.LIGHT | IN.LEFT }`;

export default {
  // visual, locomoção e golpes de base
  jian: base + `
    let [A, B] = reset(380);
    GAME.run(40); shot('guarda: as cinco espadas em órbita');
    GAME.run(14, IN.RIGHT); shot('andando');
    GAME.run(2, IN.RIGHT); GAME.run(2); GAME.run(2, IN.RIGHT); GAME.run(18, IN.RIGHT); shot('correndo: pibo e mangas vão atrás');
    [A, B] = reset(340); GAME.run(1, IN.UP); GAME.run(10); shot('pulo');
    GAME.run(4); GAME.run(1, IN.UP); GAME.run(5); shot('pulo duplo');
    GAME.run(8); hold(IN.UP, 16); shot('planando numa espada');
    const golpe = (bits, n, nome, dist = 170) => { [A, B] = reset(dist); GAME.run(1, bits); GAME.run(n); shot(nome); };
    golpe(IN.LIGHT, 5, 'leve: ' + C.L1.name);
    [A, B] = reset(170); GAME.run(1, IN.LIGHT); GAME.run(8); GAME.run(1, IN.LIGHT); GAME.run(6); shot('leve › leve: ' + C.L2.name);
    GAME.run(4); GAME.run(1, IN.LIGHT); GAME.run(8); shot('› ' + C.L3.name);
    golpe(IN.HEAVY, 11, 'pesado: a espada sobe');
    golpe(IN.HEAVY, 16, 'pesado: ' + C.H.name);
    golpe(IN.HEAVY | IN.RIGHT, 15, '→ pesado: ' + C.HF.name, 300);
    golpe(IN.HEAVY | IN.UP, 11, '↑ pesado: ' + C.HU.name);
    golpe(IN.HEAVY | IN.LEFT, 16, '← pesado: ' + C.HB.name);
    golpe(IN.KICK, 8, 'chute: ' + C.K.name);
    golpe(IN.KICK | IN.DOWN, 10, '↓ chute: ' + C.KD.name);
    golpe(IN.KICK | IN.UP, 9, '↑ chute: ' + C.KU.name);
    [A, B] = reset(130); GAME.run(1, 0, IN.HEAVY); GAME.run(18); shot('apanhando');
    [A, B] = reset(130); A.hp = 30; GAME.run(1, 0, IN.HEAVY | IN.RIGHT); GAME.run(40); shot('nocaute');
  `,
  // especiais e aéreos
  jian2: base + `
    let A, B;
    const feitico = (bits, n, nome, dist = 520) => { [A, B] = reset(dist); GAME.run(1, bits); GAME.run(n); shot(nome); };
    feitico(IN.SPECIAL, 9, C.SN.name + ': o leque atrás do ombro');
    feitico(IN.SPECIAL, 18, C.SN.name + ': voando');
    feitico(IN.SPECIAL, 70, C.SN.name + ': cravada');
    feitico(IN.SPECIAL | IN.RIGHT, 20, C.SF.name + ': três');
    feitico(IN.SPECIAL | IN.RIGHT, 50, C.SF.name + ': cravadas');
    feitico(IN.SPECIAL | IN.DOWN, 24, C.SD.name + ': a fila rente', 700);
    feitico(IN.SPECIAL | IN.DOWN, 70, C.SD.name + ': na parede', 700);
    [A, B] = reset(160); GAME.run(10); B.y = -160; B.vy = -200; GAME.run(1, IN.SPECIAL | IN.UP); GAME.run(10); shot(C.SU.name);
    [A, B] = reset(420); GAME.run(1, IN.SPECIAL | IN.LEFT); GAME.run(14); shot(C.SB.name);
    GAME.run(1, 0, IN.SPECIAL); GAME.run(20); shot(C.SB.name + ': rebate');
    [A, B] = reset(240); GAME.run(1, IN.UP | IN.RIGHT); GAME.run(12); GAME.run(1, IN.SPECIAL); GAME.run(14); shot('no ar: ' + C.JS.name);
    [A, B] = reset(300); GAME.run(1, IN.UP | IN.RIGHT); GAME.run(12); GAME.run(1, IN.SPECIAL | IN.DOWN); GAME.run(10); shot('no ar ↓: ' + C.JSD.name);
    GAME.run(16); shot('a espada fica cravada');
    [A, B] = reset(240); GAME.run(1, IN.UP | IN.RIGHT); GAME.run(10); GAME.run(1, IN.HEAVY); GAME.run(10); shot('no ar: ' + C.JH.name);
  `,
  // a mecânica: enviar, cravar, voltar sozinha, chamar de volta, a volta acertando, sem espadas, leque completo, HUD
  jianFormacao: base + `
    let [A, B] = reset(600);
    GAME.run(1, IN.SPECIAL | IN.RIGHT); GAME.run(18); shot('leque completo: cinco');
    GAME.run(30); shot('cravadas: a órbita vazia');
    GAME.run(1, IN.SPECIAL); GAME.run(12); shot('recusa: SEM ESPADAS');
    B.x = 120; GAME.run(4); GAME.run(1, IN.HEAVY | IN.DOWN); GAME.run(14); shot('chamado: voltam cortando');
    GAME.run(10); shot('a volta passa por ele');
    GAME.run(40); shot('de volta à órbita');
    [A, B] = reset(500); GAME.run(1, IN.SPECIAL); GAME.run(60); shot('cravada: o relógio na HUD');
    GAME.run(250); shot('tremendo: vai voltar');
    GAME.run(20); shot('voltou sozinha');
  `,
  // combos fluidos: três momentos de cada
  jian3: base + `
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
  jianX: base + `
    let [A, B] = reset(240); A.meter = 100; GAME.run(30);
    GAME.run(1, IN.SUPER); GAME.run(26); shot('chama as cinco');
    for (let i = 0; i < 40; i++) { GAME.run(1); if (GAME.G.M.cine) break; }
    const G = GAME.G;
    const to = (f, nome) => { let k = 0; while (G.M.cine && G.M.cine.f < f && k++ < 400) { Supreme.camera(G); GAME.run(1); } Supreme.camera(G); shot(nome + ' ' + (G.M.cine ? G.M.cine.f : 'fim')); };
    to(12, 'o céu muda'); to(30, 'as espadas sobem'); to(56, 'pisa numa e sobe'); to(84, 'cinco viram mil'); to(110, 'o lótus abre'); to(136, 'floresce');
    to(160, 'rege'); to(168, 'fecha'); to(188, 'fecha de novo'); to(228, 'quarto corte'); to(240, 'o botão'); to(252, 'mãos ao céu'); to(264, 'a espada do céu desce');
    to(273, 'golpe'); to(284, 'pétalas'); to(300, 'cai'); to(330, 'voltam');
    GAME.run(30); shot('depois');
  `,
  // de perto
  jianPerto: base + `
    const near = (A, z = 2.2, n = 1, bits = 0) => { for (let i = 0; i < n; i++) { Camera.over = { x: A.x + A.face * 10, y: A.y - 105, z, w: 1 }; GAME.run(1, typeof bits === 'function' ? bits(i) : bits); } };
    let [A] = reset(380);
    near(A, 2.6, 50); shot('guarda');
    near(A, 2.4, 14, IN.RIGHT); shot('andando');
    [A] = reset(200); near(A, 2.2, 1, IN.LIGHT); near(A, 2.2, 5); shot('dedo-espada');
    [A] = reset(200); near(A, 2.0, 1, IN.HEAVY); near(A, 2.0, 11); shot('a espada na mão');
    [A] = reset(200); near(A, 2.0, 1, IN.HEAVY); near(A, 2.0, 16); shot('corte do céu partido');
    [A] = reset(200); near(A, 2.0, 1, IN.HEAVY | IN.RIGHT); near(A, 2.0, 16); shot('estocada');
    [A] = reset(200); near(A, 2.0, 1, IN.KICK); near(A, 2.0, 8); shot('chute');
    [A] = reset(380); near(A, 2.2, 1, IN.SPECIAL | IN.LEFT); near(A, 2.2, 16); shot('círculo');
  `,
  // entrada e vitória, de perto
  jianCena: `
    GAME.reset('jian', 'storm', 'temple');
    const [A, B] = GAME.G.M.fighters; A.x = -180; B.x = 180; A.face = 1; B.face = -1;
    playAnim(A, 'intro'); setState(A, 'intro');
    for (let i = 1; i <= 140; i++) { Camera.over = { x: A.x, y: -130, z: 1.7, w: 1 }; GAME.run(1); if ([10, 36, 60, 76, 100, 134].includes(i)) shot('entrada ' + i); }
    playAnim(A, 'victory'); setState(A, 'victory');
    for (let i = 1; i <= 130; i++) { Camera.over = { x: A.x, y: -115, z: 1.9, w: 1 }; GAME.run(1); if ([16, 50, 90, 124].includes(i)) shot('vitória ' + i); }
  `,
  // luta de verdade com a IA
  jianLutas: `
    for (const b of ['tide', 'ronin', 'hood', 'ninja']) {
      GAME.start({ p1: 'jian', p2: b, stage: 'temple', cpu: ['aggressive', 'chaotic'], skipIntro: true, seed: b.length * 7 + 3 });
      GAME.G.M.fighters[0].meter = 100;
      for (let k = 0; k < 2; k++) { GAME.frames(300); shot('cultivadora x ' + b + ' t' + (k + 1)); }
    }
  `,
  // a tela de seleção de verdade, com o cartão dela, e a luta contra a Iara
  jianSelecao: `
    GAME.screen('select', { mode: 'cpu' }); GAME.frames(90);
    for (const id of ['jian', 'tide']) { SelectScreen.cursor[0] = ROSTER_ORDER.indexOf(id); GAME.frames(140); shot('seleção: ' + CHARS[id].name); }
    GAME.start({ p1: 'jian', p2: 'tide', stage: 'temple', cpu: ['aggressive', 'chaotic'], level: 9, skipIntro: true, seed: 29 });
    GAME.frames(60);
    for (let k = 0; k < 3; k++) { GAME.frames(280); shot('jian x tide t' + (k + 1)); }
  `,
  // um golpe quadro a quadro, de perto: node tools/shot.mjs jianFilme:H (o número é o passo entre as capturas)
  jianFilme: (id = 'H', passo = '3', dist = '200', z = '1.35') => base + `
    const [A, B] = reset(${Number(dist)});
    const INP = ${INP};
    A.meter = 100;
    const fr = (bits) => { Camera.over = { x: (A.x + B.x) / 2, y: -120, z: ${Number(z)}, w: 1 }; GAME.run(1, bits); };
    fr(INP['${id}']);
    for (let i = 1; i <= 36; i++) { fr(0); if (i % ${Number(passo)} === 0) shot('${id} q' + i + ' [' + A.mv + ' ' + A.mf + ']'); }
  `,
  // um combo fluido inteiro, quadro a quadro: jianFluido:LCF:4
  jianFluido: (want = 'LC', passo = '4') => base + `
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
