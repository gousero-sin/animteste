// Capturas da Chapeuzinho Verde, versão final (node tools/shot.mjs hood / hood2 / hoodMec / hoodX / hoodPerto /
// hoodClaro / hoodFilme:<golpe>:<passo> / hoodFluido:<combo>:<passo>).
const base = `
  const C = CHARS.hood.moves;
  const reset = (dist, b = 'storm', st = 'temple') => { GAME.reset('hood', b, st); const [A, B] = GAME.G.M.fighters; A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1; GAME.run(14); calma(); HUD.ann.length = 0; return [A, B]; };
  // depois do salto de lugar da captura, o pano e as cordas renascem pendurados
  function calma() { for (const v of GAME.G.views) { for (const c of v.cloths || []) c.ready = false; const x = v.extra; if (x && x.curls) for (const r of [...x.curls, x.braid, x.medal, ...x.vials]) r.ready = false; } GAME.run(1); }
  const perto = (A, z = 2.2, n = 1, bits = 0) => { for (let i = 0; i < n; i++) { Camera.over = { x: A.x + A.face * 10, y: A.y - 110, z, w: 1 }; GAME.run(1, typeof bits === 'function' ? bits(i) : bits); } };
  const meio = (A, B, z = 1.25) => { Camera.over = { x: (A.x + B.x) / 2, y: Math.min(-120, Math.min(A.y, B.y) - 100), z, w: 1 }; };
  // um eco já nascido (a mesma regra da simulação: proteção bem-sucedida)
  const eco = (A) => { A.chvEchoT = 0; return chvTryEcho(GAME.G.M, A, 'block'); };
`;
const INP = `{ L1: IN.LIGHT, L2: IN.LIGHT, H: IN.HEAVY, HF: IN.HEAVY | IN.RIGHT, HU: IN.HEAVY | IN.UP, HB: IN.HEAVY | IN.LEFT, HD: IN.HEAVY | IN.DOWN, K: IN.KICK, KF: IN.KICK | IN.RIGHT, KU: IN.KICK | IN.UP, KD: IN.KICK | IN.DOWN, KB: IN.KICK | IN.LEFT, SN: IN.SPECIAL, SF: IN.SPECIAL | IN.RIGHT, SD: IN.SPECIAL | IN.DOWN, SU: IN.SPECIAL | IN.UP, SB: IN.SPECIAL | IN.LEFT, X: IN.SUPER, LF: IN.LIGHT | IN.RIGHT, LU: IN.LIGHT | IN.UP, LD: IN.LIGHT | IN.DOWN, LB: IN.LIGHT | IN.LEFT }`;
const FIRST = `{ LC: ['L1', IN.LIGHT, 0], LCF: ['LF', IN.LIGHT, IN.RIGHT], LCD: ['LD', IN.LIGHT, IN.DOWN], LCU: ['LU', IN.LIGHT, IN.UP], LCB: ['LB', IN.LIGHT, IN.LEFT], KC: ['K', IN.KICK, 0], KCF: ['KF', IN.KICK, IN.RIGHT], KCD: ['KD', IN.KICK, IN.DOWN], KCU: ['KU', IN.KICK, IN.UP], KCB: ['KB', IN.KICK, IN.LEFT] }`;

export default {
  // de perto: o desenho, as peças físicas e a magia na palma
  hoodPerto: base + `
    let [A, B] = reset(420); perto(A, 2.3, 50); shot('parada: palmas abertas, Amora sentada');
    perto(A, 2.3, 12, IN.RIGHT); shot('andando');
    [A, B] = reset(420); perto(A, 2.3, 10, IN.LEFT); shot('andando para trás');
    [A, B] = reset(240); perto(A, 2.3, 30); shot('alerta: palma de folha e a mão no medalhão');
    [A, B] = reset(420); perto(A, 2.3, 1, IN.UP); perto(A, 2.3, 5); shot('subindo');
    perto(A, 2.3, 12); shot('no alto');
    [A, B] = reset(160); perto(A, 2.3, 1, IN.LIGHT); perto(A, 2.3, 5); shot('leve: ' + C.L1.name);
    [A, B] = reset(160); perto(A, 2.0, 1, IN.HEAVY); perto(A, 2.0, 13); shot('pesado: ' + C.H.name);
    [A, B] = reset(160); perto(A, 2.0, 1, IN.KICK); perto(A, 2.0, 8); shot('chute: ' + C.K.name);
    [A, B] = reset(130); perto(A, 2.2, 1, 0); GAME.run(1, 0, IN.HEAVY); perto(A, 2.2, 14); shot('apanhando: capuz para trás');
    [A, B] = reset(420); A.chvFrag = 5; perto(A, 2.3, 40); shot('cinco fragmentos: lírio no medalhão');
    [A, B] = reset(420); A.chvHeir = 400; perto(A, 2.0, 40); shot('Herdeira do Eclipse');
  `,
  // corpo inteiro, golpes de base
  hood: base + `
    let [A, B] = reset(380);
    GAME.run(40); shot('guarda');
    GAME.run(14, IN.RIGHT); shot('andando');
    [A, B] = reset(560); GAME.run(1, IN.RIGHT); GAME.run(2); GAME.run(1, IN.RIGHT); GAME.run(16, IN.RIGHT); shot('correndo: ' + A.st);
    [A, B] = reset(380); GAME.run(1, IN.UP); GAME.run(8); shot('pulo');
    GAME.run(6); GAME.run(1, IN.UP); GAME.run(5); shot('pulo duplo: a folha no ar');
    const golpe = (bits, n, nome, dist = 170) => { [A, B] = reset(dist); GAME.run(1, bits); GAME.run(n); shot(nome); };
    golpe(IN.LIGHT, 5, 'leve: ' + C.L1.name);
    [A, B] = reset(170); GAME.run(1, IN.LIGHT); GAME.run(8); GAME.run(1, IN.LIGHT); GAME.run(6); shot('leve › leve: ' + C.L2.name);
    golpe(IN.HEAVY, 13, 'pesado: ' + C.H.name);
    golpe(IN.HEAVY | IN.RIGHT, 14, '→ pesado: ' + C.HF.name, 260);
    golpe(IN.HEAVY | IN.UP, 11, '↑ pesado: ' + C.HU.name);
    golpe(IN.HEAVY | IN.LEFT, 12, '← pesado: ' + C.HB.name);
    golpe(IN.KICK, 8, 'chute: ' + C.K.name);
    golpe(IN.KICK | IN.DOWN, 9, '↓ chute: ' + C.KD.name);
    golpe(IN.KICK | IN.UP, 9, '↑ chute: ' + C.KU.name);
    golpe(IN.LIGHT | IN.RIGHT, 8, '→ leve: ' + C.LF.name);
    golpe(IN.LIGHT | IN.UP, 8, '↑ leve: ' + C.LU.name);
    golpe(IN.LIGHT | IN.DOWN, 8, '↓ leve: ' + C.LD.name);
  `,
  // especiais e aéreos
  hood2: base + `
    const golpe = (bits, n, nome, dist = 200) => { const [A, B] = reset(dist); GAME.run(1, bits); GAME.run(n); shot(nome); return [A, B]; };
    let [A, B] = golpe(IN.SPECIAL, 12, 'especial: ' + C.SN.name, 460);
    GAME.run(6); shot('a crescente em arco');
    golpe(IN.SPECIAL | IN.DOWN, 22, '↓ especial: ' + C.SD.name, 380);
    golpe(IN.SPECIAL | IN.UP, 9, '↑ especial: ' + C.SU.name, 160);
    [A, B] = golpe(IN.SPECIAL | IN.LEFT, 24, '← especial: ' + C.SB.name, 300);
    GAME.run(1, 0, IN.LIGHT); GAME.run(6); shot('a cúpula absorve');
    [A, B] = reset(260); eco(A); GAME.run(20); GAME.run(1, IN.SPECIAL | IN.RIGHT); GAME.run(8); shot('→ especial: ' + C.SF.name + ' (vai ao eco)');
    [A, B] = reset(520); A.hp = 400; GAME.run(1, IN.HEAVY | IN.DOWN); GAME.run(20); shot('↓ pesado: ' + C.HD.name);
    const aereo = (bits, n, nome) => { [A, B] = reset(180); GAME.run(1, IN.UP); GAME.run(9); GAME.run(1, bits); GAME.run(n); shot(nome); };
    aereo(IN.LIGHT, 6, 'no ar: ' + C.JL.name);
    aereo(IN.KICK, 7, 'no ar: ' + C.JK.name);
    aereo(IN.HEAVY, 9, 'no ar: ' + C.JH.name);
    aereo(IN.SPECIAL, 9, 'no ar: ' + C.JS.name);
    aereo(IN.SPECIAL | IN.DOWN, 14, 'no ar ↓: ' + C.JSD.name);
    aereo(IN.HEAVY | IN.DOWN, 10, 'no ar ↓: ' + C.JHD.name);
  `,
  // a mecânica: ecos, fragmentos, Floração, Oferenda, Herdeira, medalhão
  hoodMec: base + `
    let [A, B] = reset(300); GAME.run(20);
    GAME.run(1, IN.LEFT, IN.HEAVY | IN.LEFT); GAME.run(12, IN.LEFT); meio(A, B); GAME.run(1); shot('bloqueou: nasce um eco atrás dela');
    [A, B] = reset(300); eco(A); GAME.run(40); meio(A, B); GAME.run(1); shot('a Amora guarda o eco e arrepia');
    [A, B] = reset(300); eco(A); GAME.run(150); meio(A, B); GAME.run(1); shot('firmou: fragmento ' + A.chvFrag);
    [A, B] = reset(260); eco(A); GAME.run(10); B.x = A.x - 120; B.face = 1; GAME.run(1, 0, IN.KICK); GAME.run(8); meio(A, B); GAME.run(1); shot('despedaçado pelo rival');
    [A, B] = reset(300); A.chvFrag = 5; GAME.run(30); shot('cinco fragmentos');
    GAME.run(1, IN.HEAVY | IN.DOWN); GAME.run(20); shot('a Oferenda à Árvore');
    GAME.run(30); shot('Herdeira do Eclipse (lua negra ' + A.chvLost + ')');
    B.x = A.x + 160; GAME.run(40); shot('o rival lento perto dela');
    [A, B] = reset(300); A.chvHeir = 30; A.chvMarks = 3; A.chvMarkT = 300; GAME.run(30); shot('a explosão final');
    GAME.run(20); shot('medalhão instável');
    [A, B] = reset(120, 'kane'); A.hp = 5; GAME.run(1, 0, IN.HEAVY); GAME.run(20); shot('o medalhão recusa o golpe');
    GAME.run(30); shot('a voz da avó');
  `,
  // supremo
  hoodX: base + `
    let [A, B] = reset(240); A.meter = 100; A.chvFrag = 3; A.chvMarks = 2; A.chvMarkT = 300; GAME.run(10);
    GAME.run(1, IN.SUPER); GAME.run(10); shot('ergue o medalhão');
    for (let i = 0; i < 60; i++) { GAME.run(1); if (GAME.G.M.cine) break; }
    const G = GAME.G;
    const to = (f, nome) => { let k = 0; while (G.M.cine && G.M.cine.f < f && k++ < 400) { Supreme.camera(G); GAME.run(1); } Supreme.camera(G); shot(nome + ' ' + (G.M.cine ? G.M.cine.f : 'fim')); };
    to(8, 'o medalhão'); to(28, 'a ampulheta de Néria'); to(56, 'as treze luas'); to(76, 'a décima quarta'); to(96, 'plantas impossíveis');
    to(130, 'os espíritos de guarda'); to(150, 'as arqueiras'); to(176, 'a segunda íris'); to(196, 'a Primeira Bruxa');
    to(220, 'o anel desce'); to(240, 'aperta'); to(256, 'explosão lunar'); to(280, 'fim');
    GAME.run(40); shot('depois: Herdeira ' + A.chvHeir + ', luas negras ' + A.chvLost);
  `,
  // leitura em palco claro e escuro, de longe (30%)
  hoodClaro: base + `
    for (const st of ['temple', 'lava', 'storm']) {
      let [A, B] = reset(380, 'storm', st); GAME.run(40); shot('parada em ' + st);
      [A, B] = reset(380, 'storm', st); A.chvHeir = 300; GAME.run(30); shot('Herdeira em ' + st);
    }
  `,
  // um golpe quadro a quadro: hoodFilme:H:3
  hoodFilme: (id = 'H', passo = '3', dist = '200', z = '1.35') => base + `
    const [A, B] = reset(${Number(dist)});
    const INP = ${INP};
    A.meter = 100;
    const fr = (bits) => { Camera.over = { x: (A.x + B.x) / 2, y: Math.min(-120, A.y - 100), z: ${Number(z)}, w: 1 }; GAME.run(1, bits); };
    fr(INP['${id}']);
    for (let i = 1; i <= 40; i++) { fr(0); if (i % ${Number(passo)} === 0) shot('${id} q' + i + ' [' + A.mv + ' ' + A.mf + ']'); }
  `,
  // um combo fluido inteiro: hoodFluido:LCB:4
  hoodFluido: (want = 'LC', passo = '4') => base + `
    const FIRST = ${FIRST};
    const [first, bit, dir] = FIRST['${want}'];
    const [A, B] = reset(100);
    let seen = 0;
    for (let i = 0; i < 260; i++) {
      Camera.over = { x: (A.x + B.x) / 2, y: Math.min(-110, (A.y + B.y) / 2 - 110), z: 1.15, w: 1 };
      const fwd = B.x >= A.x ? IN.RIGHT : IN.LEFT, back = fwd === IN.RIGHT ? IN.LEFT : IN.RIGHT;
      const d = dir === IN.RIGHT ? fwd : dir === IN.LEFT ? back : dir;
      GAME.run(1, A.mv === '${want}' ? 0 : d | (i % 3 === 0 ? bit : 0));
      if (A.mv === '${want}' && A.mf % ${Number(passo)} === 0 && A.mf !== seen) { seen = A.mf; shot('${want} ' + A.mf); }
      if (seen && A.mv !== '${want}') break;
    }
    GAME.run(8); shot('${want} depois');
  `,
};
