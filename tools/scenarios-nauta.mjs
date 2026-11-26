// Cenários de captura da Nauta, a Astronauta à Deriva (node tools/shot.mjs nauta / nauta2 / nautaMec / nautaX / nautaPerto /
// nautaParado / nautaReacao / nautaLutas / nautaFilme:<golpe>:<passo> / nautaFluido:<combo>:<passo>).
const base = `
  const C = CHARS.nauta.moves;
  const reset = (dist, b = 'storm', st = 'temple') => { GAME.reset('nauta', b, st); const [A, B] = GAME.G.M.fighters; A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1; GAME.run(14); HUD.ann.length = 0; return [A, B]; };
  // solta as botas (↓ especial) e espera ela sair do chão
  const solta = (n = 26) => { GAME.run(1, IN.SPECIAL | IN.DOWN); GAME.run(n); };
`;
const INP = `{ L1: IN.LIGHT, L2: IN.LIGHT, H: IN.HEAVY, HF: IN.HEAVY | IN.RIGHT, HU: IN.HEAVY | IN.UP, HB: IN.HEAVY | IN.LEFT, HD: IN.HEAVY | IN.DOWN, K: IN.KICK, KF: IN.KICK | IN.RIGHT, KU: IN.KICK | IN.UP, KD: IN.KICK | IN.DOWN, KB: IN.KICK | IN.LEFT, SN: IN.SPECIAL, SF: IN.SPECIAL | IN.RIGHT, SD: IN.SPECIAL | IN.DOWN, SU: IN.SPECIAL | IN.UP, SB: IN.SPECIAL | IN.LEFT, X: IN.SUPER, LF: IN.LIGHT | IN.RIGHT, LU: IN.LIGHT | IN.UP, LD: IN.LIGHT | IN.DOWN, LB: IN.LIGHT | IN.LEFT }`;

export default {
  // visual e golpes de base, com as botas travadas
  nauta: base + `
    let [A, B] = reset(380);
    GAME.run(40); shot('guarda: botas travadas');
    GAME.run(14, IN.RIGHT); shot('andando: passo em três tempos');
    GAME.run(10, IN.RIGHT); shot('andando: a bota estala');
    [A, B] = reset(340); GAME.run(1, IN.UP); GAME.run(5); shot('pulo: subida');
    GAME.run(8); shot('pulo: ápice');
    GAME.run(2); GAME.run(1, IN.UP); GAME.run(5); shot('pulo duplo: sopro');
    const golpe = (bits, n, nome, dist = 170) => { [A, B] = reset(dist); GAME.run(1, bits); GAME.run(n); shot(nome); };
    golpe(IN.LIGHT, C.L1.s + 1, 'leve: ' + C.L1.name);
    [A, B] = reset(170); GAME.run(1, IN.LIGHT); GAME.run(8); GAME.run(1, IN.LIGHT); GAME.run(C.L2.s); shot('leve › leve: ' + C.L2.name);
    golpe(IN.HEAVY, 8, 'pesado: o traje range');
    golpe(IN.HEAVY, C.H.s + 1, 'pesado: ' + C.H.name, 220);
    golpe(IN.HEAVY | IN.RIGHT, C.HF.s + 1, '→ pesado: ' + C.HF.name, 260);
    golpe(IN.HEAVY | IN.UP, C.HU.s + 1, '↑ pesado: ' + C.HU.name);
    golpe(IN.HEAVY | IN.DOWN, C.HD.s + 1, '↓ pesado: ' + C.HD.name, 190);
    golpe(IN.HEAVY | IN.LEFT, C.HB.s + 1, '← pesado: ' + C.HB.name, 200);
    golpe(IN.KICK, C.K.s + 1, 'chute: ' + C.K.name);
    golpe(IN.KICK | IN.DOWN, C.KD.s + 1, '↓ chute: ' + C.KD.name);
    golpe(IN.KICK | IN.UP, C.KU.s + 1, '↑ chute: ' + C.KU.name);
    golpe(IN.KICK | IN.LEFT, C.KB.s + 1, '← chute: ' + C.KB.name, 200);
    [A, B] = reset(130); GAME.run(1, 0, IN.HEAVY); GAME.run(18); shot('apanhando');
  `,
  // especiais, travada e à deriva
  nauta2: base + `
    let A, B;
    const esp = (bits, n, nome, dist = 300) => { [A, B] = reset(dist); GAME.run(1, bits); GAME.run(n); shot(nome); };
    esp(IN.SPECIAL, C.SN.s + 1, C.SN.name + ': o cone', 200);
    esp(IN.SPECIAL | IN.RIGHT, C.SF.s + 1, C.SF.name);
    esp(IN.SPECIAL | IN.RIGHT, C.SF.s + 8, C.SF.name + ': chegando');
    esp(IN.SPECIAL | IN.DOWN, 8, C.SD.name + ': a bota bate');
    esp(IN.SPECIAL | IN.DOWN, 26, C.SD.name + ': à deriva');
    [A, B] = reset(160); B.y = -160; B.vy = -200; GAME.run(1, IN.SPECIAL | IN.UP); GAME.run(C.SU.s + 1); shot(C.SU.name);
    esp(IN.SPECIAL | IN.LEFT, 12, C.SB.name + ': o gancho sai', 340);
    [A, B] = reset(160); GAME.run(1, IN.UP); GAME.run(12); GAME.run(1, IN.SPECIAL | IN.DOWN); GAME.run(8); shot('no ar ↓: ' + C.JSD.name);
    [A, B] = reset(300); solta(); GAME.run(1, IN.SPECIAL | IN.RIGHT); GAME.run(5); shot('à deriva: o gás vai à frente, ela vai para trás');
    [A, B] = reset(300); solta(); GAME.run(1, IN.SPECIAL | IN.UP); GAME.run(5); shot('à deriva: jato para cima');
    [A, B] = reset(160); solta(); GAME.run(1, IN.HEAVY); GAME.run(10); shot('à deriva: soco e recuo');
  `,
  // a mecânica: soltar, recuo, cabo esticado, sem combustível, recolher, travar
  nautaMec: base + `
    let [A, B] = reset(300);
    GAME.run(20); shot('travada: tanque cheio');
    solta(4); shot('soltou: a âncora crava');
    GAME.run(24); shot('à deriva: boiando');
    GAME.run(1, IN.SPECIAL | IN.RIGHT); GAME.run(12); shot('à deriva: jato');
    for (let i = 0; i < 4; i++) { GAME.run(1, IN.SPECIAL | IN.RIGHT); GAME.run(10); }
    shot('à deriva: longe da âncora');
    for (let i = 0; i < 6; i++) { GAME.run(1, IN.SPECIAL | IN.RIGHT); GAME.run(10); }
    shot('CABO NO FIM');
    [A, B] = reset(120); solta(); GAME.run(1, IN.LIGHT); GAME.run(6); shot('recuo do soco');
    GAME.run(14); shot('recuo: ela vai para trás');
    [A, B] = reset(300); A.nauFuel = 4; solta(); GAME.run(1, IN.SPECIAL | IN.RIGHT); GAME.run(6); shot('SEM COMBUSTÍVEL');
    [A, B] = reset(300); solta(); GAME.run(1, IN.SPECIAL | IN.RIGHT); GAME.run(20); GAME.run(1, IN.SPECIAL | IN.LEFT); GAME.run(10); shot('recolhendo o cabo');
    GAME.run(30); shot('recolheu');
    [A, B] = reset(300); solta(); GAME.run(1, IN.SPECIAL | IN.DOWN); GAME.run(12); shot('botas primeiro: travando');
    GAME.run(20); shot('travou');
  `,
  // o supremo
  nautaX: base + `
    let [A, B] = reset(260); A.meter = 100; GAME.run(20);
    GAME.run(1, IN.SUPER); GAME.run(20); shot('o laço');
    for (let i = 0; i < 40; i++) { GAME.run(1); if (GAME.G.M.cine) break; }
    const G = GAME.G;
    const to = (f, nome) => { let k = 0; while (G.M.cine && G.M.cine.f < f && k++ < 400) { Supreme.camera(G); GAME.run(1); } Supreme.camera(G); shot(nome + ' ' + (G.M.cine ? G.M.cine.f : 'fim')); };
    to(8, 'o laço aperta'); to(30, 'ignição'); to(44, 'decolagem'); to(76, 'o céu escurece'); to(100, 'a curva do planeta');
    to(118, 'primeiro soco'); to(142, 'segundo'); to(166, 'terceiro'); to(186, 'aponta para baixo'); to(210, 'reentrada');
    to(240, 'plasma'); to(263, 'CRATERA'); to(284, 'fumaça'); to(300, 'a poeira do visor'); to(320, 'polegar para cima');
    GAME.run(30); shot('fim: travada e de tanque cheio');
  `,
  // de perto
  nautaPerto: base + `
    const near = (A, z = 2.2, n = 1, bits = 0) => { for (let i = 0; i < n; i++) { Camera.over = { x: A.x + A.face * 30, y: A.y - 110, z, w: 1 }; GAME.run(1, typeof bits === 'function' ? bits(i) : bits); } };
    let [A] = reset(380);
    near(A, 2.6, 50); shot('guarda: capacete, painel, mochila');
    near(A, 2.4, 14, IN.RIGHT); shot('andando');
    [A] = reset(300); near(A, 2.2, 1, IN.HEAVY); near(A, 2.2, 8); shot('o traje range');
    [A] = reset(300); near(A, 2.2, 1, IN.SPECIAL | IN.DOWN); near(A, 2.2, 30); shot('à deriva: o cabo');
    near(A, 2.2, 40); shot('à deriva: boiando');
    [A] = reset(300); near(A, 2.2, 1, IN.SPECIAL); near(A, 2.2, C.SN.s + 1); shot('jato de manobra');
    [A] = reset(200); near(A, 2.0, 1, IN.HEAVY | IN.LEFT); near(A, 2.0, C.HB.s + 1); shot('cotovelo de mochila');
    [A] = reset(380); A.nauFuel = 10; A.meter = 100; near(A, 2.2, 40); shot('reserva, barra cheia');
  `,
  // 20 segundos parada (10 travada, 10 à deriva), um quadro por segundo
  nautaParado: base + `
    const [A] = reset(520);
    const cam = () => { Camera.over = { x: A.x + A.face * 20, y: A.y - 115, z: 2.2, w: 1 }; };
    for (let s = 1; s <= 10; s++) { for (let i = 0; i < 60; i++) { cam(); GAME.run(1); } shot('travada ' + s + 's'); }
    cam(); GAME.run(1, IN.SPECIAL | IN.DOWN);
    for (let s = 1; s <= 10; s++) { for (let i = 0; i < 60; i++) { cam(); GAME.run(1); } shot('boiando ' + s + 's'); }
  `,
  // reações: travada (o corpo dobra mas os pés ficam) e à deriva (gira em volta do centro)
  nautaReacao: base + `
    const near = (A, n = 1, a = 0, b = 0) => { for (let i = 0; i < n; i++) { Camera.over = { x: A.x + A.face * 30, y: A.y - 100, z: 1.9, w: 1 }; GAME.run(1, typeof a === 'function' ? a(i) : a, b); } };
    const S = CHARS.storm.moves;
    let [A, B] = reset(130); near(A, 1, 0, IN.HEAVY); near(A, S.H.s + 3); shot('travada: na cabeça');
    [A, B] = reset(130); near(A, 1, 0, IN.LIGHT); near(A, S.L1.s + 3); shot('travada: na barriga');
    [A, B] = reset(130); near(A, 1, 0, IN.KICK | IN.DOWN); near(A, S.KD.s + 3); shot('travada: na perna');
    [A, B] = reset(130); near(A, 1, IN.LEFT, IN.HEAVY); near(A, S.H.s + 3, IN.LEFT); shot('bloqueando');
    [A, B] = reset(130); near(A, 1, 0, IN.HEAVY | IN.UP); near(A, 30); shot('lançada');
    near(A, 20); shot('quique no chão');
    [A, B] = reset(130); near(A, 1, IN.SPECIAL | IN.DOWN); near(A, 26); B.x = A.x + 110; near(A, 1, 0, IN.HEAVY); near(A, S.H.s + 4); shot('à deriva: apanha e gira');
    near(A, 10); shot('à deriva: girando');
    near(A, 20); shot('à deriva: dois sopros endireitam');
  `,
  // luta de verdade com a IA
  nautaLutas: `
    for (const b of ['tide', 'monk', 'destiny', 'storm']) {
      GAME.start({ p1: 'nauta', p2: b, stage: 'temple', cpu: ['aggressive', 'chaotic'], skipIntro: true, seed: b.length * 7 + 5 });
      GAME.G.M.fighters[0].meter = 100;
      for (let k = 0; k < 2; k++) { GAME.frames(300); shot('nauta x ' + b + ' t' + (k + 1)); }
    }
  `,
  // um golpe quadro a quadro: nautaFilme:SF:3 (prefixo d = à deriva: nautaFilme:dH:3)
  nautaFilme: (id = 'H', passo = '3', dist = '220', z = '1.35') => base + `
    const [A, B] = reset(${Number(dist)});
    const INP = ${INP};
    A.meter = 100;
    const ID = '${id}', drift = ID[0] === 'd', key = drift ? ID.slice(1) : ID;
    if (drift) { solta(); A.x = -${Number(dist)} / 2; }
    const fr = (bits) => { Camera.over = { x: (A.x + B.x) / 2, y: Math.min(-120, A.y - 110), z: ${Number(z)}, w: 1 }; GAME.run(1, bits); };
    fr(INP[key]);
    for (let i = 1; i <= 40; i++) { fr(0); if (i % ${Number(passo)} === 0) shot(ID + ' q' + i + ' [' + A.mv + ' ' + A.mf + ']'); }
  `,
  // um combo fluido inteiro: nautaFluido:LCB:4
  nautaFluido: (want = 'LC', passo = '4') => base + `
    const FIRST = { LC: ['L1', IN.LIGHT, 0], LCF: ['LF', IN.LIGHT, IN.RIGHT], LCD: ['LD', IN.LIGHT, IN.DOWN], LCU: ['LU', IN.LIGHT, IN.UP], LCB: ['LB', IN.LIGHT, IN.LEFT], KC: ['K', IN.KICK, 0], KCF: ['KF', IN.KICK, IN.RIGHT], KCD: ['KD', IN.KICK, IN.DOWN], KCU: ['KU', IN.KICK, IN.UP], KCB: ['KB', IN.KICK, IN.LEFT] };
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
