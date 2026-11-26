// Cenários de captura do Mestre do Compasso (node tools/shot.mjs drum / drum2 / drum3 / drumX).
const base = `
  const C = CHARS.drum.moves;
  const reset = (dist, b = 'storm', st = 'temple') => { GAME.reset('drum', b, st); const [A, B] = GAME.G.M.fighters; A.x = -dist / 2; B.x = dist / 2; GAME.run(14); HUD.ann.length = 0; return [A, B]; };
  const near = (A, z = 2.1) => { Camera.over = { x: A.x + A.face * 40, y: A.y - 105, z, w: 1 }; };
  const free = () => { Camera.over = null; };
  const go = (F, st) => { F.st = st; F.anim = st; F.af = 0; F.sf = 0; F.aseq = (F.aseq || 0) + 1; };
  const toBeat = (A, to) => { for (let i = 0; i < 90 && (A.dcP - (A.dcT % A.dcP)) % A.dcP !== to; i++) GAME.run(1); };
`;
export default {
  // visual, locomoção e golpes de base
  drum: base + `
    let [A, B] = reset(420); near(A, 2.3); GAME.run(30); shot('guarda: o arco de tambores e as baquetas no alto');
    near(A, 2.3); A.dcLv = 2; GAME.run(20); shot('nível 2: dois tambores acesos');
    near(A, 2.3); A.dcLv = 4; A.dcMiss = -1000; GAME.run(32); shot('Transe: os seis acesos');
    [A, B] = reset(420); near(A, 1.5); GAME.run(14, IN.RIGHT); shot('andando');
    [A, B] = reset(420); GAME.run(2, IN.RIGHT); GAME.run(2); GAME.run(2, IN.RIGHT); GAME.run(18, IN.RIGHT); shot('correndo');
    [A, B] = reset(420); near(A, 1.6); GAME.run(1, IN.UP); GAME.run(10); shot('pulo');
    GAME.run(4); GAME.run(1, IN.UP); GAME.run(5); shot('pulo duplo');
    GAME.reset('drum', 'storm', 'temple'); free();
    [A, B] = GAME.G.M.fighters; go(A, 'intro'); near(A); GAME.run(30); shot('entrada: de joelho'); GAME.run(54); shot('entrada: primeira pancada'); GAME.run(24); shot('entrada: segunda pancada');
    [A, B] = reset(420); go(A, 'victory'); near(A, 1.9); GAME.run(30); shot('vitória: baquetas em X');
    const golpe = (bits, n, nome, dist = 150, z = 1.7) => { [A, B] = reset(dist); near(A, z); GAME.run(1, bits); GAME.run(n); shot(nome); };
    golpe(IN.LIGHT, 5, 'leve: ' + C.L1.name);
    [A, B] = reset(150); near(A, 1.7); GAME.run(1, IN.LIGHT); GAME.run(8); GAME.run(1, IN.LIGHT); GAME.run(6); shot('leve › leve: ' + C.L2.name);
    golpe(IN.HEAVY, 10, 'pesado (armando): ' + C.H.name);
    golpe(IN.HEAVY, 14, 'pesado: ' + C.H.name);
    golpe(IN.HEAVY | IN.RIGHT, 15, '→ pesado: ' + C.HF.name, 260, 1.4);
    golpe(IN.HEAVY | IN.UP, 11, '↑ pesado: ' + C.HU.name);
    golpe(IN.KICK, 8, 'chute: ' + C.K.name);
    golpe(IN.KICK | IN.DOWN, 10, '↓ chute: ' + C.KD.name);
    golpe(IN.LIGHT | IN.RIGHT, 7, '→ leve: ' + C.LF.name);
    golpe(IN.LIGHT | IN.UP, 7, '↑ leve: ' + C.LU.name);
    golpe(IN.LIGHT | IN.DOWN, 7, '↓ leve: ' + C.LD.name);
    golpe(IN.LIGHT | IN.LEFT, 8, '← leve: ' + C.LB.name);
    golpe(IN.HEAVY | IN.DOWN, 15, '↓ pesado: ' + C.HD.name);
    golpe(IN.HEAVY | IN.LEFT, 10, '← pesado (giro): ' + C.HB.name);
    golpe(IN.KICK | IN.RIGHT, 9, '→ chute: ' + C.KF.name);
    golpe(IN.KICK | IN.UP, 9, '↑ chute: ' + C.KU.name);
    golpe(IN.KICK | IN.LEFT, 10, '← chute: ' + C.KB.name);
  `,
  // a mecânica e os especiais
  drum2: base + `
    let [A, B] = reset(150);
    toBeat(A, C.L1.s); near(A, 1.6); GAME.run(1, IN.LIGHT); GAME.run(6); shot('frase NA BATIDA! (nível sobe)');
    [A, B] = reset(150); toBeat(A, (C.L1.s + 15) % 30); near(A, 1.6); GAME.run(1, IN.LIGHT); GAME.run(6); shot('FORA! (o golpe sai fraco)');
    [A, B] = reset(160); near(A, 1.7); GAME.run(1, IN.SPECIAL); GAME.run(16); shot('Rufar');
    GAME.run(16); shot('Rufar: a pancada final');
    [A, B] = reset(620); free(); GAME.run(1, IN.SPECIAL | IN.RIGHT); GAME.run(11); shot('Bumbo Viajante: bate no tambor do arco');
    for (let i = 0; i < 20; i++) GAME.run(1); shot('Bumbo Viajante: no chão, esperando a batida');
    for (let i = 0; i < 12; i++) { GAME.run(1); if (GAME.G.M.projectiles.some(P => P.type === 'dcBumbo' && P.jt === 3)) break; } shot('Bumbo Viajante: no meio do salto');
    for (let i = 0; i < 20; i++) { GAME.run(1); if (GAME.G.M.projectiles.some(P => P.type === 'dcBumbo' && P.land > 0)) break; } shot('Bumbo Viajante: o pouso');
    [A, B] = reset(170); near(A, 1.7); GAME.run(1, IN.SPECIAL | IN.DOWN); GAME.run(8); shot('Contratempo: a postura');
    GAME.run(1, 0, IN.LIGHT); GAME.run(5); shot('Contratempo: o troco sai');
    GAME.run(5); shot('Contratempo: acerta');
    [A, B] = reset(170); near(A, 1.6); GAME.run(1, IN.SPECIAL | IN.UP); GAME.run(11); shot('Prato ao Alto');
    [A, B] = reset(420); near(A, 1.7); A.dcLv = 2; GAME.run(1, IN.SPECIAL | IN.LEFT); GAME.run(5); shot('Virada: varre o arco');
    GAME.run(5); shot('Virada: fecha');
    [A, B] = reset(330); free(); A.y = -320; A.st = 'air'; A.anim = 'fall'; GAME.run(1, IN.SPECIAL); GAME.run(12); shot('Pulso no Ar');
    [A, B] = reset(240); free(); A.y = -320; A.st = 'air'; A.anim = 'fall'; GAME.run(1, IN.SPECIAL | IN.DOWN); GAME.run(9); shot('Bumbo Cadente');
    GAME.run(14); shot('Bumbo Cadente: as ondas');
    [A, B] = reset(330); free(); A.dcLv = 3; A.dcMiss = -1000; toBeat(A, C.HF.s); GAME.run(1, IN.HEAVY | IN.RIGHT); GAME.run(19); shot('nível 3: o ECO corre até quem foi empurrado');
    [A, B] = reset(150); free(); A.dcLv = 4; A.dcMiss = -1000; toBeat(A, 1); GAME.run(2); shot('Transe: o pulso');
  `,
  // os dez combos fluidos: três quadros de cada
  drum3: base + `
    const fins = [['LC', IN.LIGHT, 0], ['LCF', IN.LIGHT, IN.RIGHT], ['LCD', IN.LIGHT, IN.DOWN], ['LCU', IN.LIGHT, IN.UP], ['LCB', IN.LIGHT, IN.LEFT], ['KC', IN.KICK, 0], ['KCF', IN.KICK, IN.RIGHT], ['KCD', IN.KICK, IN.DOWN], ['KCU', IN.KICK, IN.UP], ['KCB', IN.KICK, IN.LEFT]];
    for (const [id, bit, d] of fins) {
      let [A, B] = reset(100); free();
      const seen = {};
      for (let i = 0; i < 150; i++) {
        const dir = d === IN.LEFT || d === IN.RIGHT ? (d === IN.RIGHT ? (B.x >= A.x ? IN.RIGHT : IN.LEFT) : (B.x >= A.x ? IN.LEFT : IN.RIGHT)) : d;
        GAME.run(1, dir | (i % 3 === 0 && i < 90 ? bit : 0));
        if (A.mv === id) {
          const f = A.mf;
          Camera.over = { x: (A.x + B.x) / 2, y: Math.min(A.y, B.y) - 110, z: 1.25, w: 1 };
          const last = C[id].hits[C[id].hits.length - 1].f;
          for (const q of [C[id].hits[0].f, C[id].hits[Math.floor(C[id].hits.length / 2)].f, last]) if (f === q && !seen[q]) { seen[q] = 1; shot(C[id].name + ' f' + q); }
        }
      }
    }
    free();
  `,
  // seleção, lutas IA x IA (também o espelho) e o desarme
  drum4: `
    const press = (code, n = 2) => { dispatchEvent(new KeyboardEvent('keydown', { code })); GAME.frames(1); dispatchEvent(new KeyboardEvent('keyup', { code })); GAME.frames(n); };
    GAME.screen('select', { mode: 'cpu' }); GAME.frames(90);
    for (let i = 0; i < ROSTER_ORDER.indexOf('drum'); i++) press('ArrowRight');
    GAME.frames(150); shot('seleção: ' + CHARS[ROSTER_ORDER[SelectScreen.curIndex()]].name);
    for (const [a, b, st] of [['drum', 'drum', 'temple'], ['drum', 'ronin', 'storm'], ['capoeira', 'drum', 'lava']]) {
      GAME.start({ p1: a, p2: b, stage: st, cpu: ['aggressive', 'chaotic'], skipIntro: true, seed: a.length * 7 + b.length });
      for (let k = 0; k < 3; k++) { GAME.frames(230); shot(CHARS[a].short + ' x ' + CHARS[b].short + ' t' + (k + 1)); }
    }
    GAME.reset('telekinetic', 'drum', 'temple'); let [A, B] = GAME.G.M.fighters; A.x = -125; B.x = 125; GAME.run(14);
    GAME.run(1, IN.SPECIAL | IN.LEFT); GAME.run(40); shot('desarme: as baquetas somem da mão');
  `,
  // o supremo
  drumX: base + `
    let [A, B] = reset(140); free();
    A.meter = 100; A.dcLv = 3; A.dcMiss = -1000;
    GAME.run(1, IN.SUPER);
    GAME.run(30); shot('chamada: o arco cresce');
    GAME.run(16); shot('o golpe sai');
    const M = GAME.G.M;
    for (let i = 0; i < 40 && !M.cine; i++) GAME.run(1);
    for (const [f, nome] of [[8, 'o arco gigante se abre'], [18, 'DON!'], [48, 'terceira pancada'], [93, 'sexta pancada'], [123, 'oitava pancada'], [150, 'segura as duas lá em cima'], [161, 'o estrondo'], [168, 'a parede de ar'], [190, 'a vítima longe']]) {
      for (let i = 0; i < 300 && M.cine && M.cine.f < f; i++) GAME.run(1);
      shot(nome);
    }
  `,
};
