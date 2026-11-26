// Capturas de BlackHoly, o Santo do Vazio (node tools/shot.mjs holy / holy2 / holyMec / holyX / holyPerto / holyParado /
// holyAr / holyReacao / holyLutas / holyFilme:<golpe>:<passo> / holyFluido:<combo>:<passo>).
const base = `
  const C = CHARS.holy.moves;
  const reset = (dist, b = 'storm', st = 'temple') => { GAME.reset('holy', b, st); const [A, B] = GAME.G.M.fighters; A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1; GAME.run(14); HUD.ann.length = 0; return [A, B]; };
`;
const INP = `{ L1: IN.LIGHT, L2: IN.LIGHT, H: IN.HEAVY, HF: IN.HEAVY | IN.RIGHT, HU: IN.HEAVY | IN.UP, HB: IN.HEAVY | IN.LEFT, HD: IN.HEAVY | IN.DOWN, K: IN.KICK, KF: IN.KICK | IN.RIGHT, KU: IN.KICK | IN.UP, KD: IN.KICK | IN.DOWN, KB: IN.KICK | IN.LEFT, SN: IN.SPECIAL, SF: IN.SPECIAL | IN.RIGHT, SD: IN.SPECIAL | IN.DOWN, SU: IN.SPECIAL | IN.UP, SB: IN.SPECIAL | IN.LEFT, X: IN.SUPER, LF: IN.LIGHT | IN.RIGHT, LU: IN.LIGHT | IN.UP, LD: IN.LIGHT | IN.DOWN, LB: IN.LIGHT | IN.LEFT }`;
const FIRST = `{ LC: ['L1', IN.LIGHT, 0], LCF: ['LF', IN.LIGHT, IN.RIGHT], LCD: ['LD', IN.LIGHT, IN.DOWN], LCU: ['LU', IN.LIGHT, IN.UP], LCB: ['LB', IN.LIGHT, IN.LEFT], KC: ['K', IN.KICK, 0], KCF: ['KF', IN.KICK, IN.RIGHT], KCD: ['KD', IN.KICK, IN.DOWN], KCU: ['KU', IN.KICK, IN.UP], KCB: ['KB', IN.KICK, IN.LEFT] }`;

export default {
  // visual e golpes de base
  holy: base + `
    let [A, B] = reset(380);
    GAME.run(40); shot('guarda: Massa 30');
    GAME.run(14, IN.RIGHT); shot('andando');
    [A, B] = reset(380); A.bhMass = 100; GAME.run(30); shot('Massa cheia: a auréola vira anel');
    [A, B] = reset(380); A.bhMass = 0; GAME.run(30); shot('sem Massa');
    [A, B] = reset(340); GAME.run(1, IN.UP); GAME.run(10); shot('pulo: subindo');
    GAME.run(10); shot('pulo: ápice');
    const golpe = (bits, n, nome, dist = 170) => { [A, B] = reset(dist); GAME.run(1, bits); GAME.run(n); shot(nome); };
    golpe(IN.LIGHT, 5, 'leve: ' + C.L1.name);
    [A, B] = reset(170); GAME.run(1, IN.LIGHT); GAME.run(8); GAME.run(1, IN.LIGHT); GAME.run(6); shot('leve › leve: ' + C.L2.name);
    golpe(IN.HEAVY, 10, 'pesado: a dobra');
    golpe(IN.HEAVY, 16, 'pesado: ' + C.H.name);
    golpe(IN.HEAVY | IN.RIGHT, 15, '→ pesado: ' + C.HF.name, 260);
    golpe(IN.HEAVY | IN.UP, 11, '↑ pesado: ' + C.HU.name);
    golpe(IN.KICK, 9, 'chute: ' + C.K.name);
    golpe(IN.KICK | IN.DOWN, 10, '↓ chute: ' + C.KD.name);
    [A, B] = reset(260); GAME.run(1, IN.UP | IN.RIGHT); GAME.run(10); GAME.run(1, IN.HEAVY); GAME.run(10); shot('no ar: ' + C.JH.name);
    [A, B] = reset(130); GAME.run(1, 0, IN.HEAVY); GAME.run(18); shot('apanhando');
  `,
  // especiais e o plus
  holy2: base + `
    let A, B;
    const feitico = (bits, n, nome, dist = 420, mass = 60) => { [A, B] = reset(dist); A.bhMass = mass; GAME.run(1, bits); GAME.run(n); shot(nome); };
    feitico(IN.SPECIAL, 8, C.SN.name + ': o polo abre');
    feitico(IN.SPECIAL, 13, C.SN.name + ': o feixe');
    feitico(IN.SPECIAL | IN.RIGHT, 14, C.SF.name + ': tomba', 300);
    GAME.run(10); shot(C.SF.name + ': deitado');
    feitico(IN.SPECIAL | IN.DOWN, 30, C.SD.name + ': o pó espirala', 500, 20);
    [A, B] = reset(160); B.y = -160; B.vy = -200; A.bhMass = 60; GAME.run(1, IN.SPECIAL | IN.UP); GAME.run(10); shot(C.SU.name);
    feitico(IN.SPECIAL | IN.LEFT, 10, C.SB.name + ': fecha', 160, 90);
    GAME.run(6); shot(C.SB.name + ': estoura');
    feitico(IN.HEAVY | IN.DOWN, 12, C.HD.name + ': a maré', 180, 80);
    GAME.run(8); shot(C.HD.name + ': esticado');
    feitico(IN.HEAVY | IN.LEFT, 14, C.HB.name, 170);
    [A, B] = reset(240); A.bhMass = 60; GAME.run(1, IN.UP | IN.RIGHT); GAME.run(12); GAME.run(1, IN.SPECIAL); GAME.run(8); shot('no ar: ' + C.JS.name);
    [A, B] = reset(200); A.bhMass = 80; GAME.run(1, IN.UP); GAME.run(14); GAME.run(1, IN.SPECIAL | IN.DOWN); GAME.run(14); shot('no ar ↓: ' + C.JSD.name);
    GAME.run(8); shot('cratera');
    [A, B] = reset(380); A.bhMass = 4; GAME.run(1, IN.SPECIAL); GAME.run(8); shot('recusa: SEM MASSA');
  `,
  // a mecânica passo a passo, com o HUD
  holyMec: base + `
    let [A, B] = reset(520);
    GAME.run(20); shot('Massa 30: o Horizonte apagado');
    for (let i = 0; i < 40; i++) GAME.run(1, 0, IN.LEFT);
    shot('entrou no Horizonte: a borda acende');
    for (let i = 0; i < 30; i++) GAME.run(1, 0, IN.RIGHT);
    shot('tentando sair: o Horizonte segura');
    [A, B] = reset(160); for (let i = 0; i < 3; i++) { GAME.run(1, IN.LIGHT); GAME.run(8); GAME.run(1, IN.LIGHT); GAME.run(20); }
    shot('acertando: Massa ' + Math.floor(A.bhMass));
    [A, B] = reset(520); A.bhMass = 20; for (let i = 0; i < 30; i++) GAME.run(1, IN.SPECIAL | IN.DOWN); shot('Acreção: Massa ' + Math.floor(A.bhMass));
    [A, B] = reset(520); A.bhMass = 80; GAME.run(200); shot('sem acertar: evaporando, Massa ' + Math.floor(A.bhMass));
    [A, B] = reset(380); A.bhMass = 4; GAME.run(1, IN.SPECIAL); GAME.run(6); shot('recusa');
  `,
  // o supremo
  holyX: base + `
    let [A, B] = reset(240); A.meter = 100; A.bhMass = 80; GAME.run(20);
    GAME.run(1, IN.SUPER); GAME.run(20); shot('chama');
    for (let i = 0; i < 40; i++) { GAME.run(1); if (GAME.G.M.cine) break; }
    const G = GAME.G;
    const to = (f, nome) => { let k = 0; while (G.M.cine && G.M.cine.f < f && k++ < 400) { Supreme.camera(G); GAME.run(1); } Supreme.camera(G); shot(nome + ' ' + (G.M.cine ? G.M.cine.f : 'fim')); };
    to(10, 'a auréola abre'); to(40, 'o disco cresce'); to(64, 'a luz entorta'); to(90, 'erguido');
    to(106, 'primeira volta'); to(142, 'segunda'); to(178, 'terceira'); to(214, 'quarta');
    to(230, 'cruzou o anel'); to(244, 'silêncio'); to(254, 'abre'); to(258, 'CUSPE');
    to(276, 'longe'); to(300, 'assenta'); to(318, 'fim');
    GAME.run(30); shot('depois: Massa ' + Math.floor(A.bhMass));
  `,
  // de perto
  holyPerto: base + `
    const near = (A, z = 2.2, n = 1, bits = 0) => { for (let i = 0; i < n; i++) { Camera.over = { x: A.x + A.face * 10, y: A.y - 110, z, w: 1 }; GAME.run(1, typeof bits === 'function' ? bits(i) : bits); } };
    let [A] = reset(380);
    near(A, 2.6, 50); shot('guarda');
    near(A, 2.4, 14, IN.RIGHT); shot('andando');
    [A] = reset(200); near(A, 2.2, 1, IN.LIGHT); near(A, 2.2, 5); shot('dedo');
    [A] = reset(200); near(A, 2.0, 1, IN.HEAVY); near(A, 2.0, 9); shot('a dobra do colapso');
    [A] = reset(200); near(A, 2.0, 1, IN.HEAVY); near(A, 2.0, 16); shot('colapso');
    [A] = reset(420); A.bhMass = 60; near(A, 2.0, 1, IN.SPECIAL); near(A, 2.0, 12); shot('o polo');
    [A] = reset(200); A.bhMass = 90; near(A, 2.0, 1, IN.SPECIAL | IN.LEFT); near(A, 2.0, 10); shot('fechado no núcleo');
    [A] = reset(380); A.bhMass = 100; A.meter = 100; near(A, 2.2, 40); shot('cheio, barra cheia');
  `,
  // vinte segundos parado, um quadro por segundo: respiração, apoio e os gestos soltos
  holyParado: base + `
    const [A] = reset(560);
    for (let s = 1; s <= 20; s++) { for (let i = 0; i < 60; i++) { Camera.over = { x: A.x, y: -120, z: 2.2, w: 1 }; GAME.run(1); } shot('parado ' + s + 's [' + (A.anim || A.st) + ']'); }
  `,
  // um pulo simples, de 3 em 3 quadros: subida, ápice parado sobre o núcleo e a queda com os braços arrastados
  // (compare com --motor 4: no 4.0 as poses de ar não existem)
  holyAr: base + `
    const [A] = reset(560);
    GAME.run(1, IN.UP);
    for (let i = 1; i <= 54; i++) { Camera.over = { x: A.x, y: A.y - 120, z: 1.6, w: 1 }; GAME.run(1); if (i % 3 === 0) shot('pulo q' + i + ' vy ' + Math.round(A.vy)); if (i > 6 && A.y >= 0) break; }
  `,
  // apanhando na cabeça, na barriga e na perna, bloqueando, quicando e na parede
  holyReacao: base + `
    let A, B;
    const leva = (bitsB, n, nome, dist = 150, pre) => { [A, B] = reset(dist); if (pre) pre(A, B); for (let i = 0; i < n; i++) { Camera.over = { x: A.x, y: -120, z: 1.6, w: 1 }; GAME.run(1, 0, i === 0 ? bitsB : 0); } shot(nome); };
    leva(IN.HEAVY | IN.UP, 14, 'na cabeça');
    leva(IN.HEAVY, 16, 'na barriga');
    leva(IN.KICK | IN.DOWN, 12, 'na perna');
    [A, B] = reset(150); for (let i = 0; i < 18; i++) { Camera.over = { x: A.x, y: -120, z: 1.6, w: 1 }; GAME.run(1, IN.BLOCK, i === 12 ? IN.HEAVY : 0); } shot('bloqueando');
    leva(IN.HEAVY | IN.DOWN, 34, 'quicando', 150);
    leva(IN.HEAVY | IN.LEFT, 26, 'na parede', 150, (A, B) => { const lim = ARENA.half - ARENA.wallPad; A.x = -lim + 40; B.x = A.x + 150; });
  `,
  // luta de verdade com a IA
  holyLutas: `
    for (const b of ['tide', 'monk', 'destiny', 'storm']) {
      GAME.start({ p1: 'holy', p2: b, stage: 'temple', cpu: ['aggressive', 'chaotic'], skipIntro: true, seed: b.length * 7 + 3 });
      GAME.G.M.fighters[0].meter = 100;
      for (let k = 0; k < 2; k++) { GAME.frames(300); shot('holy x ' + b + ' t' + (k + 1)); }
    }
  `,
  // um golpe quadro a quadro: holyFilme:H:3
  holyFilme: (id = 'H', passo = '3', dist = '200', z = '1.35') => base + `
    const [A, B] = reset(${Number(dist)});
    const INP = ${INP};
    A.meter = 100; A.bhMass = 80;
    const fr = (bits) => { Camera.over = { x: (A.x + B.x) / 2, y: -120, z: ${Number(z)}, w: 1 }; GAME.run(1, bits); };
    fr(INP['${id}']);
    for (let i = 1; i <= 40; i++) { fr(0); if (i % ${Number(passo)} === 0) shot('${id} q' + i + ' [' + A.mv + ' ' + A.mf + ']'); }
  `,
  // um combo fluido inteiro: holyFluido:LCB:4
  holyFluido: (want = 'LC', passo = '4') => base + `
    const FIRST = ${FIRST};
    const [first, bit, dir] = FIRST['${want}'];
    const [A, B] = reset(100);
    let seen = 0;
    for (let i = 0; i < 260; i++) {
      Camera.over = { x: (A.x + B.x) / 2, y: Math.min(-110, (A.y + B.y) / 2 - 110), z: 1.25, w: 1 };
      const fwd = B.x >= A.x ? IN.RIGHT : IN.LEFT, back = fwd === IN.RIGHT ? IN.LEFT : IN.RIGHT;
      const d = dir === IN.RIGHT ? fwd : dir === IN.LEFT ? back : dir;
      GAME.run(1, A.mv === '${want}' ? 0 : d | (i % 3 === 0 ? bit : 0));
      if (A.mv === '${want}' && A.mf % ${Number(passo)} === 0 && A.mf !== seen) { seen = A.mf; shot('${want} ' + A.mf); }
      if (seen && A.mv !== '${want}') break;
    }
  `,
};
