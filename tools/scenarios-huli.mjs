// Cenários de captura da Raposa de Nove Caudas (node tools/shot.mjs huli / huli2 / huliCaudas / huli3 / huliX / huliPerto /
// huliCena / huliLutas / huliSelecao / huliFilme:<golpe>:<passo> / huliFluido:<combo>:<passo>; de perto também vitrine:huli).
const base = `
  const C = CHARS.huli.moves;
  const reset = (dist, b = 'storm', st = 'temple') => { GAME.reset('huli', b, st); const [A, B] = GAME.G.M.fighters; A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1; GAME.run(14); HUD.ann.length = 0; return [A, B]; };
`;
const INP = `{ L1: IN.LIGHT, L2: IN.LIGHT, H: IN.HEAVY, HF: IN.HEAVY | IN.RIGHT, HU: IN.HEAVY | IN.UP, HB: IN.HEAVY | IN.LEFT, HD: IN.HEAVY | IN.DOWN, K: IN.KICK, KF: IN.KICK | IN.RIGHT, KU: IN.KICK | IN.UP, KD: IN.KICK | IN.DOWN, KB: IN.KICK | IN.LEFT, SN: IN.SPECIAL, SF: IN.SPECIAL | IN.RIGHT, SD: IN.SPECIAL | IN.DOWN, SU: IN.SPECIAL | IN.UP, SB: IN.SPECIAL | IN.LEFT, X: IN.SUPER, LF: IN.LIGHT | IN.RIGHT, LU: IN.LIGHT | IN.UP, LD: IN.LIGHT | IN.DOWN, LB: IN.LIGHT | IN.LEFT }`;

export default {
  // visual e golpes de base
  huli: base + `
    let [A, B] = reset(380);
    GAME.run(40); shot('guarda: as nove caudas');
    GAME.run(14, IN.RIGHT); shot('andando');
    GAME.run(2, IN.RIGHT); GAME.run(2); GAME.run(2, IN.RIGHT); GAME.run(18, IN.RIGHT); shot('correndo: as caudas vão atrás');
    [A, B] = reset(340); GAME.run(1, IN.UP); GAME.run(10); shot('pulo');
    GAME.run(4); GAME.run(1, IN.UP); GAME.run(5); shot('pulo duplo');
    const golpe = (bits, n, nome, dist = 170) => { [A, B] = reset(dist); GAME.run(1, bits); GAME.run(n); shot(nome); };
    golpe(IN.LIGHT, 5, 'leve: ' + C.L1.name);
    [A, B] = reset(170); GAME.run(1, IN.LIGHT); GAME.run(8); GAME.run(1, IN.LIGHT); GAME.run(6); shot('leve › leve: ' + C.L2.name);
    GAME.run(4); GAME.run(1, IN.LIGHT); GAME.run(8); shot('› ' + C.L3.name);
    golpe(IN.HEAVY, 11, 'pesado: as garras sobem');
    golpe(IN.HEAVY, 15, 'pesado: ' + C.H.name);
    golpe(IN.HEAVY | IN.RIGHT, 14, '→ pesado: ' + C.HF.name, 300);
    golpe(IN.HEAVY | IN.UP, 11, '↑ pesado: ' + C.HU.name);
    golpe(IN.HEAVY | IN.DOWN, 15, '↓ pesado: ' + C.HD.name, 220);
    golpe(IN.HEAVY | IN.LEFT, 16, '← pesado: ' + C.HB.name, 220);
    golpe(IN.KICK, 8, 'chute: ' + C.K.name);
    golpe(IN.KICK | IN.DOWN, 10, '↓ chute: ' + C.KD.name);
    golpe(IN.KICK | IN.UP, 9, '↑ chute: ' + C.KU.name);
    [A, B] = reset(130); GAME.run(1, 0, IN.HEAVY); GAME.run(18); shot('apanhando');
    [A, B] = reset(130); A.hp = 30; GAME.run(1, 0, IN.HEAVY | IN.RIGHT); GAME.run(40); shot('nocaute');
    GAME.run(60); shot('caída');
  `,
  // especiais e aéreos
  huli2: base + `
    let A, B;
    const feitico = (bits, n, nome, dist = 420) => { [A, B] = reset(dist); GAME.run(1, bits); GAME.run(n); shot(nome); };
    feitico(IN.SPECIAL, 13, C.SN.name + ': o eco sai');
    GAME.run(30); shot(C.SN.name + ': o eco fica de isca');
    feitico(IN.SPECIAL | IN.RIGHT, 14, C.SF.name + ': em órbita');
    GAME.run(40); shot(C.SF.name + ': caçando');
    GAME.run(16); shot(C.SF.name + ': mordem');
    feitico(IN.SPECIAL | IN.DOWN, 14, C.SD.name + ': o selo', 300);
    GAME.run(16); shot(C.SD.name + ': encantado');
    GAME.run(20); shot(C.SD.name + ': tonto');
    [A, B] = reset(160); B.y = -160; B.vy = -200; GAME.run(1, IN.SPECIAL | IN.UP); GAME.run(8); shot(C.SU.name + ' (anti-aéreo)');
    GAME.run(6); shot(C.SU.name + ' no alto');
    [A, B] = reset(380); GAME.run(1, IN.SPECIAL | IN.LEFT); GAME.run(9); shot(C.SB.name + ' sem eco: larga a pele');
    GAME.run(16); shot(C.SB.name + ' sem eco: depois');
    const aereo = (bits, n, nome) => { [A, B] = reset(200); GAME.run(1, IN.UP | IN.RIGHT); GAME.run(10); GAME.run(1, bits); GAME.run(n); shot(nome); };
    aereo(IN.LIGHT, 5, 'no ar: ' + C.JL.name);
    aereo(IN.HEAVY, 10, 'no ar: ' + C.JH.name);
    aereo(IN.SPECIAL, 12, 'no ar: ' + C.JS.name);
    aereo(IN.HEAVY | IN.DOWN, 12, 'no ar ↓: ' + C.JHD.name);
    aereo(IN.SPECIAL | IN.DOWN, 12, 'no ar ↓: ' + C.JSD.name);
    GAME.run(14); shot(C.JSD.name + ': o pouso');
  `,
  // a mecânica das caudas: gastar, murchar, crescer, o eco que repete, a troca, a isca que estoura
  huliCaudas: base + `
    let [A, B] = reset(420);
    GAME.run(20); shot('nove caudas');
    A.hulTails = 6; GAME.run(30); shot('seis: três murcharam');
    A.hulTails = 3; A.hulGrow = 0.6; GAME.run(30); shot('três, e a quarta crescendo');
    A.hulTails = 0; A.hulGrow = 0; GAME.run(30); shot('nenhuma: tufos apagados');
    GAME.run(1, IN.SPECIAL); GAME.run(10); shot('recusa: SEM CAUDAS');
    [A, B] = reset(300); GAME.run(1, IN.SPECIAL); GAME.run(24); shot('o eco na frente');
    GAME.run(1, IN.RIGHT); GAME.run(6, IN.RIGHT); GAME.run(1, IN.LIGHT); GAME.run(6); shot('ela arranha');
    GAME.run(10); shot('o eco repete o arranhão');
    [A, B] = reset(360); GAME.run(1, IN.SPECIAL); GAME.run(30);
    { const E = GAME.G.M.projectiles.find(P => P.type === 'hulEcho'); B.x = E.x + 90; B.face = -1; }
    GAME.run(1, 0, IN.LIGHT); GAME.run(5); shot('isca: o oponente bate na ilusão');
    GAME.run(3); shot('a ilusão estoura e queima');
    [A, B] = reset(420); GAME.run(1, IN.SPECIAL); GAME.run(30); B.x = A.x + 260; GAME.run(2);
    GAME.run(1, IN.SPECIAL | IN.LEFT); GAME.run(8); shot('troca: some');
    GAME.run(3); shot('troca: aparece no lugar do eco');
    GAME.run(16); shot('troca: o eco ficou atrás');
    [A, B] = reset(380); A.meter = 100; A.hulTails = 7; GAME.run(1, IN.SUPER); GAME.run(10); shot('supremo recusado: faltam caudas');
  `,
  // combos fluidos: três momentos de cada
  huli3: base + `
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
  huliX: base + `
    let [A, B] = reset(240); A.meter = 100; GAME.run(30);
    GAME.run(1, IN.SUPER); GAME.run(24); shot('as caudas acendem');
    for (let i = 0; i < 40; i++) { GAME.run(1); if (GAME.G.M.cine) break; }
    const G = GAME.G;
    const to = (f, nome) => { let k = 0; while (G.M.cine && G.M.cine.f < f && k++ < 400) { Supreme.camera(G); GAME.run(1); } Supreme.camera(G); shot(nome + ' ' + (G.M.cine ? G.M.cine.f : 'fim')); };
    to(20, 'acendendo'); to(40, 'as nove acesas'); to(66, 'a raposa sobe'); to(90, 'enorme'); to(104, 'os olhos'); to(116, 'o uivo');
    to(136, 'o salto'); to(150, 'morde'); to(172, 'morde de novo'); to(200, 'segura'); to(222, 'a última'); to(240, 'as caudas enrolam'); to(258, 'a espiral');
    to(271, 'estala os dedos'); to(282, 'estoura'); to(296, 'os fogos voltam'); to(325, 'pousa');
    GAME.run(20); shot('volta pequena: duas caudas');
  `,
  // de perto
  huliPerto: base + `
    const near = (A, z = 2.2, n = 1, bits = 0) => { for (let i = 0; i < n; i++) { Camera.over = { x: A.x - A.face * 30, y: A.y - 120, z, w: 1 }; GAME.run(1, typeof bits === 'function' ? bits(i) : bits); } };
    let [A] = reset(380);
    near(A, 2.5, 50); shot('guarda');
    near(A, 2.3, 14, IN.RIGHT); shot('andando');
    [A] = reset(200); near(A, 2.2, 1, IN.LIGHT); near(A, 2.2, 5); shot('arranhão');
    [A] = reset(200); near(A, 2.0, 1, IN.HEAVY); near(A, 2.0, 11); shot('garras no alto');
    [A] = reset(200); near(A, 2.0, 1, IN.HEAVY); near(A, 2.0, 15); shot('garra dupla');
    [A] = reset(200); near(A, 2.0, 1, IN.HEAVY | IN.LEFT); near(A, 2.0, 16); shot('chicote de nove caudas');
    [A] = reset(200); near(A, 2.0, 1, IN.KICK); near(A, 2.0, 8); shot('chute');
    [A] = reset(380); A.hulTails = 4; near(A, 2.4, 60); shot('quatro caudas');
  `,
  // bem de perto: o rosto e as caudas (detalhe do desenho)
  huliRosto: base + `
    let [A] = reset(420);
    const at = (dx, dy, z, n = 1, bits = 0) => { for (let i = 0; i < n; i++) { Camera.over = { x: A.x + dx, y: A.y + dy, z, w: 1 }; GAME.run(1, bits); } };
    at(0, -190, 5, 50); shot('rosto');
    at(-90, -150, 2.8, 10); shot('as caudas');
    at(-20, -120, 3.2, 10); shot('o corpo');
    A.hulTails = 5; A.hulGrow = 0.5; at(-90, -150, 2.8, 40); shot('cinco caudas e uma crescendo');
    A.hulTails = 1; A.hulGrow = 0; at(-90, -150, 2.8, 60); shot('uma cauda só');
    at(-170, -190, 6, 2); shot('a ponta da cauda');
  `,
  // entrada e vitória, de perto
  huliCena: `
    GAME.reset('huli', 'storm', 'temple');
    const [A, B] = GAME.G.M.fighters; A.x = -180; B.x = 180; A.face = 1; B.face = -1;
    playAnim(A, 'intro'); setState(A, 'intro');
    for (let i = 1; i <= 146; i++) { Camera.over = { x: A.x - 30, y: -120, z: 1.8, w: 1 }; GAME.run(1); if ([14, 40, 62, 86, 114, 140].includes(i)) shot('entrada ' + i); }
    playAnim(A, 'victory'); setState(A, 'victory');
    for (let i = 1; i <= 130; i++) { Camera.over = { x: A.x - 30, y: -120, z: 1.8, w: 1 }; GAME.run(1); if ([16, 50, 84, 112].includes(i)) shot('vitória ' + i); }
  `,
  // luta de verdade com a IA
  huliLutas: `
    for (const b of ['tide', 'ronin', 'hood', 'ninja']) {
      GAME.start({ p1: 'huli', p2: b, stage: 'temple', cpu: ['aggressive', 'chaotic'], skipIntro: true, seed: b.length * 7 + 3 });
      GAME.G.M.fighters[0].meter = 100;
      for (let k = 0; k < 2; k++) { GAME.frames(300); shot('raposa x ' + b + ' t' + (k + 1)); }
    }
  `,
  // a tela de seleção real, com o cartão e o boneco dela (o Puppet não tem F.ib nem estado de luta)
  huliSelecao: `
    GAME.screen('select', { mode: 'cpu' }); GAME.frames(90);
    SelectScreen.cursor[0] = ROSTER_ORDER.indexOf('huli'); GAME.frames(150); shot('seleção: ' + CHARS.huli.name);
    GAME.frames(200); shot('seleção: a prévia dos golpes');
    SelectScreen.cursor[0] = ROSTER_ORDER.indexOf('tide'); GAME.frames(100); shot('seleção: Iara, para comparar');
  `,
  // um golpe quadro a quadro, de perto: node tools/shot.mjs huliFilme:H (o número é o passo entre as capturas)
  huliFilme: (id = 'H', passo = '3', dist = '200', z = '1.35') => base + `
    const [A, B] = reset(${Number(dist)});
    const INP = ${INP};
    A.meter = 100;
    const fr = (bits) => { Camera.over = { x: (A.x + B.x) / 2, y: -120, z: ${Number(z)}, w: 1 }; GAME.run(1, bits); };
    fr(INP['${id}']);
    for (let i = 1; i <= 36; i++) { fr(0); if (i % ${Number(passo)} === 0) shot('${id} q' + i + ' [' + A.mv + ' ' + A.mf + ']'); }
  `,
  // um combo fluido inteiro, quadro a quadro: huliFluido:LCF:4
  huliFluido: (want = 'LC', passo = '4') => base + `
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
