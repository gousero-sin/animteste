// Capturas de Tiamara, a Voz do Leviatã (node tools/shot.mjs levi / levi2 / leviMec / leviX / leviPerto / leviParado /
// leviReacao / leviLutas / leviFilme:<golpe>:<passo> / leviFluido:<combo>:<passo> / leviClaro / leviRelogio / leviCenarios).
const base = `
  const C = CHARS.levi.moves;
  const HUD_LVT = () => { const L = CHARS.levi.look.hudLabel(GAME.G.M, GAME.G.M.fighters[0], GAME.G.M.fighters[1]); return L ? L.text : '-'; };
  const reset = (dist, b = 'storm', st = 'temple') => { GAME.reset('levi', b, st); const [A, B] = GAME.G.M.fighters; A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1; GAME.run(14); HUD.ann.length = 0; return [A, B]; };
  // põe a serpente num ponto, indo para um lado
  const serp = (A, x, dir = 1, v = 120) => { A.lvtX = x; A.lvtDir = dir; A.lvtV = v; };
  const cam = (x, y = -160, z = 1) => { Camera.over = { x, y, z, w: 1 }; };
`;
const INP = `{ L1: IN.LIGHT, L2: IN.LIGHT, H: IN.HEAVY, HF: IN.HEAVY | IN.RIGHT, HU: IN.HEAVY | IN.UP, HB: IN.HEAVY | IN.LEFT, HD: IN.HEAVY | IN.DOWN, K: IN.KICK, KF: IN.KICK | IN.RIGHT, KU: IN.KICK | IN.UP, KD: IN.KICK | IN.DOWN, KB: IN.KICK | IN.LEFT, SN: IN.SPECIAL, SF: IN.SPECIAL | IN.RIGHT, SD: IN.SPECIAL | IN.DOWN, SU: IN.SPECIAL | IN.UP, SB: IN.SPECIAL | IN.LEFT, X: IN.SUPER, LF: IN.LIGHT | IN.RIGHT, LU: IN.LIGHT | IN.UP, LD: IN.LIGHT | IN.DOWN, LB: IN.LIGHT | IN.LEFT }`;
const FIRST = `{ LC: ['L1', IN.LIGHT, 0], LCF: ['LF', IN.LIGHT, IN.RIGHT], LCD: ['LD', IN.LIGHT, IN.DOWN], LCU: ['LU', IN.LIGHT, IN.UP], LCB: ['LB', IN.LIGHT, IN.LEFT], KC: ['K', IN.KICK, 0], KCF: ['KF', IN.KICK, IN.RIGHT], KCD: ['KD', IN.KICK, IN.DOWN], KCU: ['KU', IN.KICK, IN.UP], KCB: ['KB', IN.KICK, IN.LEFT] }`;

// o templo com o céu do Relógio da Alvorada (como o Espelho demonstra), para ver a silhueta nos três momentos
const relogio = `
  const T = STAGES.temple, ART0 = STAGE_ART.temple;
  T.ownSky = true;
  STAGE_ART.temple = (ctx, cam, V, time, st) => {
    const k = Alvorada.smooth(GAME.G);
    Alvorada.sky(ctx, V, k, { time });
    const f = Biombo.frameOf(cam, V, 0.04);
    ctx.setTransform(f.sc, 0, 0, f.sc, f.gx, f.gy);
    Alvorada.drawMoon(ctx, 700, -760, 34, k);
    Alvorada.drawSun(ctx, -620, -330, 46, k, { rise: 300 });
    ART0(ctx, cam, V, time, st);
    const L = Alvorada.tint(k), I = Alvorada.light(k);
    Biombo.wash(ctx, V, 'lvt:luz:' + Math.round(k * 16), [[0, L.map(v => v * I)], [1, L.map(v => v * I)]], 0.55 * (1 - k), 'multiply');
    Alvorada.horizon(ctx, V, V.y + V.h * 0.62, k, 260);
  };
`;

export default {
  // visual e golpes de base
  levi: base + `
    let [A, B] = reset(380);
    serp(A, -560, 1, 300); GAME.run(40); shot('guarda: a serpente nada atrás dela');
    GAME.run(14, IN.RIGHT); shot('andando');
    [A, B] = reset(560); GAME.run(1, IN.RIGHT); GAME.run(2); GAME.run(1, IN.RIGHT); GAME.run(16, IN.RIGHT); shot('correndo: ' + A.st);
    [A, B] = reset(340); GAME.run(1, IN.UP); GAME.run(8); shot('pulo: subindo');
    GAME.run(10); shot('pulo: ápice');
    GAME.run(10); shot('pulo: caindo');
    const golpe = (bits, n, nome, dist = 160) => { [A, B] = reset(dist); serp(A, -700); GAME.run(1, bits); GAME.run(n); shot(nome); };
    golpe(IN.LIGHT, 5, 'leve: ' + C.L1.name);
    [A, B] = reset(160); serp(A, -700); GAME.run(1, IN.LIGHT); GAME.run(8); GAME.run(1, IN.LIGHT); GAME.run(6); shot('leve › leve: ' + C.L2.name);
    golpe(IN.HEAVY, 8, 'pesado: as duas mãos lá em cima');
    golpe(IN.HEAVY, 13, 'pesado: ' + C.H.name);
    golpe(IN.HEAVY | IN.RIGHT, 14, '→ pesado: ' + C.HF.name, 240);
    golpe(IN.HEAVY | IN.UP, 11, '↑ pesado: ' + C.HU.name);
    golpe(IN.KICK, 8, 'chute: ' + C.K.name);
    golpe(IN.KICK | IN.DOWN, 9, '↓ chute: ' + C.KD.name);
    [A, B] = reset(260); serp(A, -700); GAME.run(1, IN.UP | IN.RIGHT); GAME.run(10); GAME.run(1, IN.HEAVY); GAME.run(9); shot('no ar: ' + C.JH.name);
    [A, B] = reset(130); serp(A, -700); GAME.run(1, 0, IN.HEAVY); GAME.run(18); shot('apanhando');
  `,
  // os especiais: a serpente que sobe
  levi2: base + `
    let A, B;
    const esp = (bits, n, nome, dist = 300, sx = null, dir = 1) => { [A, B] = reset(dist); serp(A, sx === null ? B.x - 16 : sx, dir); GAME.run(1, bits); for (let i = 0; i < n; i++) { cam((A.x + B.x) / 2, -200, 0.85); GAME.run(1); } shot(nome); };
    esp(IN.SPECIAL, 12, C.SN.name + ': a esteira ferve (aviso)');
    esp(IN.SPECIAL, 24, C.SN.name + ': a coluna sobe');
    esp(IN.SPECIAL, 34, C.SN.name + ': exposta');
    esp(IN.SPECIAL | IN.RIGHT, 16, C.SF.name + ': o salto', 320, 420, -1);
    esp(IN.SPECIAL | IN.RIGHT, 24, C.SF.name + ': chega nela', 320, 420, -1);
    esp(IN.SPECIAL | IN.RIGHT, 44, C.SF.name + ': volta por baixo para onde estava', 320, 420, -1);
    esp(IN.SPECIAL | IN.UP, 14, C.SU.name + ': sobe na cabeça dela', 300, -150);
    esp(IN.SPECIAL | IN.LEFT, 14, C.SB.name + ': mergulha', 300, 500);
    esp(IN.HEAVY | IN.DOWN, 20, C.HD.name, 400, 120);
    esp(IN.HEAVY | IN.LEFT, 16, C.HB.name, 200, -700);
    [A, B] = reset(300); serp(A, B.x); GAME.run(1, IN.UP); GAME.run(7); GAME.run(1, IN.SPECIAL); for (let i = 0; i < 12; i++) { cam(B.x, -260, 0.8); GAME.run(1); } shot('no ar: ' + C.JS.name);
    [A, B] = reset(300); serp(A, -150); GAME.run(1, IN.UP); GAME.run(10); A.lvtX = A.x; GAME.run(1, IN.SPECIAL | IN.DOWN); for (let i = 0; i < 14; i++) { cam(A.x, -200, 0.9); GAME.run(1); } shot('no ar ↓: ' + C.JSD.name + ' (quica)');
  `,
  // a mecânica passo a passo, com a HUD
  leviMec: base + `
    let [A, B] = reset(360);
    serp(A, -500, 1, 300); GAME.run(20); shot('a serpente nada: sombra, esteira, barbatana e a régua');
    GAME.run(60); shot('chegando nele');
    for (let i = 0; i < 80 && Math.abs(A.lvtX - B.x) > 50; i++) GAME.run(1);
    shot('EMBAIXO DELE');
    [A, B] = reset(360); serp(A, -300, 1, 300); GAME.run(1, IN.SPECIAL | IN.DOWN | IN.RIGHT); GAME.run(10, IN.RIGHT); shot('Rédea →: depressa');
    [A, B] = reset(360); serp(A, -300, 1, 300); GAME.run(1, IN.SPECIAL | IN.DOWN | IN.LEFT); GAME.run(10, IN.LEFT); shot('Rédea ←: devagar');
    [A, B] = reset(360); serp(A, 100, 1, 300); GAME.run(1, IN.SPECIAL | IN.DOWN); GAME.run(12); shot('Rédea: volta');
    // o rival bate na serpente exposta: a coluna sobe a 140 dele (não o pega) e o pesado de costas dele acerta o corpo
    [A, B] = reset(480); serp(A, B.x - 140, 1, 120);
    const camW = () => cam((A.x + B.x) / 2 + 60, -190, 0.95);
    GAME.run(1, IN.SPECIAL);
    for (let i = 0; i < 60 && !(A.lvtHurtT > 0); i++) { camW(); GAME.run(1, 0, i === 12 ? IN.HEAVY | IN.RIGHT : 0); }
    camW(); GAME.run(1); shot('ele acerta a serpente fora d\\'água [lvtHurtT ' + A.lvtHurtT + ']');
    const camA = () => { Camera.over = { x: A.x + 40, y: -120, z: 1.9, w: 1 }; };
    for (let i = 0; i < 60; i++) { camA(); GAME.run(1); }
    shot('SOZINHA: postura encolhida [' + GAME.G.views[0].lvtAloneK.toFixed(2) + ', ' + HUD_LVT() + ']');
    camA(); GAME.run(1, IN.SPECIAL); for (let i = 0; i < 6; i++) { camA(); GAME.run(1); } shot('recusa: SOZINHA [' + A.st + ']');
    A.lvtHurtT = 2; GAME.run(12); shot('a serpente volta por trás dela');
    // Chamar para Perto: ela recua andando; o anel de espuma segue 260 atrás dela até a serpente reaparecer ali
    [A, B] = reset(300); serp(A, 650, 1);
    const camC = (n, bits = 0) => { for (let i = 0; i < n; i++) { cam(A.x - 110, -150, 1.15); GAME.run(1, bits); } };
    camC(1, IN.SPECIAL | IN.LEFT); camC(12); camC(18, IN.LEFT); shot('Chamar para Perto: ela recua e o anel segue 260 atrás');
    camC(18, IN.LEFT); camC(14); shot('reaparece 260 atrás');
  `,
  // o supremo
  leviX: base + `
    let [A, B] = reset(260); A.meter = 100; GAME.run(20);
    GAME.run(1, IN.SUPER); GAME.run(20); shot('chama');
    for (let i = 0; i < 40; i++) { GAME.run(1); if (GAME.G.M.cine) break; }
    const G = GAME.G;
    const to = (f, nome) => { let k = 0; while (G.M.cine && G.M.cine.f < f && k++ < 400) { Supreme.camera(G); GAME.run(1); } Supreme.camera(G); shot(nome + ' ' + (G.M.cine ? G.M.cine.f : 'fim')); };
    to(10, 'a cabeça rompe embaixo dele'); to(30, 'ela ajoelha e canta'); to(66, 'o mar incha atrás'); to(90, 'a lombada do tamanho da tela');
    to(100, 'a CABEÇA rompe'); to(116, 'olhos de luz'); to(140, 'o corpo passa por trás'); to(170, 'por cima');
    to(196, 'pela frente: o anel'); to(226, 'a volta completa'); to(250, 'O ANEL FECHA'); to(268, 'mergulha com ele');
    to(290, 'a cabeça sobe embaixo dele'); to(300, 'CUSPE'); to(320, 'quica'); to(346, 'fim');
    GAME.run(30); shot('depois: a serpente volta inteira');
  `,
  // de perto
  leviPerto: base + `
    const near = (A, z = 2.2, n = 1, bits = 0) => { for (let i = 0; i < n; i++) { Camera.over = { x: A.x + A.face * 10, y: A.y - 110, z, w: 1 }; GAME.run(1, typeof bits === 'function' ? bits(i) : bits); } };
    let [A] = reset(380); serp(A, -700, -1);
    near(A, 2.6, 50); shot('guarda: o coque, o colar, as conchas');
    near(A, 2.4, 14, IN.RIGHT); shot('andando');
    [A] = reset(200); serp(A, -700, -1); near(A, 2.2, 1, IN.LIGHT); near(A, 2.2, 5); shot('toque de cajado');
    [A] = reset(200); serp(A, -700, -1); near(A, 2.0, 1, IN.SPECIAL); near(A, 2.0, 9); shot('chamar: o cajado no chão');
    [A] = reset(200); serp(A, -700, -1); near(A, 2.0, 1, IN.HEAVY); near(A, 2.0, 13); shot('cajado de duas mãos');
    { const [P, Q] = reset(300); serp(P, Q.x - 10); GAME.run(1, IN.SPECIAL); for (let i = 0; i < 26; i++) { Camera.over = { x: Q.x, y: -260, z: 1.3, w: 1 }; GAME.run(1); } shot('a cabeça do Leviatã'); }
    [A] = reset(380); A.meter = 100; serp(A, -700, -1); near(A, 2.2, 40); shot('barra cheia');
  `,
  // o rosto e o chocalho de perto: parada, defendendo, sozinha (a serpente ferida), correndo
  leviRosto: base + `
    let [A, B] = reset(560); serp(A, -800, -1, 120);
    const near = (z = 2.6, n = 1, bits = 0, bitsB = 0) => { for (let i = 0; i < n; i++) { Camera.over = { x: A.x + A.face * 14, y: A.y - 120, z, w: 1 }; GAME.run(1, bits, bitsB); } };
    near(2.6, 60); shot('parada');
    near(2.6, 50); shot('parada +50');
    [A, B] = reset(160); serp(A, -800, -1, 120); near(2.6, 10, IN.BLOCK); near(2.6, 8, IN.BLOCK, IN.HEAVY); shot('defendendo [' + A.st + ']');
    [A, B] = reset(560); serp(A, -800, -1, 120); A.lvtHurtT = 280; near(2.6, 70); shot('sozinha: olhando o chão [' + GAME.G.views[0].lvtAloneK.toFixed(2) + ']');
    [A, B] = reset(700); GAME.run(1, IN.RIGHT); GAME.run(2); GAME.run(1, IN.RIGHT); for (let i = 1; i <= 24; i++) { near(2.0, 1, IN.RIGHT); if (i % 4 === 0) shot('correndo ' + i + ' [' + A.st + ']'); }
  `,
  // vinte segundos parada, um quadro por segundo: respiração, apoio e os gestos soltos
  leviParado: base + `
    const [A] = reset(560); serp(A, -800, -1, 120);
    for (let s = 1; s <= 20; s++) { for (let i = 0; i < 60; i++) { Camera.over = { x: A.x, y: -110, z: 2.2, w: 1 }; GAME.run(1); } shot('parada ' + s + 's [' + (A.anim || A.st) + ']'); }
  `,
  // apanhando na cabeça, na barriga e na perna, bloqueando, quicando e na parede
  leviReacao: base + `
    let A, B;
    const leva = (bitsB, n, nome, dist = 150, pre) => { [A, B] = reset(dist); serp(A, -800, -1); if (pre) pre(A, B); for (let i = 0; i < n; i++) { Camera.over = { x: A.x, y: -110, z: 1.6, w: 1 }; GAME.run(1, 0, i === 0 ? bitsB : 0); } shot(nome); };
    leva(IN.HEAVY | IN.UP, 14, 'na cabeça');
    leva(IN.HEAVY, 16, 'na barriga');
    leva(IN.KICK | IN.DOWN, 12, 'na perna');
    [A, B] = reset(150); serp(A, -800, -1); for (let i = 0; i < 18; i++) { Camera.over = { x: A.x, y: -110, z: 1.6, w: 1 }; GAME.run(1, IN.BLOCK, i === 12 ? IN.HEAVY : 0); } shot('bloqueando');
    leva(IN.KICK | IN.DOWN, 30, 'quicando', 150, (A, B) => { void A; B.meter = 0; });
    leva(IN.HEAVY | IN.RIGHT, 26, 'na parede', 150, (A, B) => { const lim = ARENA.half - ARENA.wallPad; A.x = lim - 40; B.x = A.x - 150; A.face = -1; B.face = 1; });
  `,
  // luta de verdade com a IA
  leviLutas: `
    for (const b of ['tide', 'monk', 'destiny', 'storm']) {
      GAME.start({ p1: 'levi', p2: b, stage: 'temple', cpu: ['aggressive', 'chaotic'], skipIntro: true, seed: b.length * 7 + 3 });
      GAME.G.M.fighters[0].meter = 100;
      for (let k = 0; k < 2; k++) { GAME.frames(300); shot('levi x ' + b + ' t' + (k + 1)); }
    }
  `,
  // silhueta em fundo claro e pequena (30%)
  leviClaro: base + `
    let [A, B] = reset(300, 'monk', 'temple'); serp(A, -600, 1, 300);
    GAME.run(30); shot('guarda');
    [A, B] = reset(300, 'monk', 'temple'); serp(A, B.x - 10); GAME.run(1, IN.SPECIAL); GAME.run(24); shot('a mordida');
    [A, B] = reset(160, 'monk', 'temple'); serp(A, -700); GAME.run(1, IN.HEAVY | IN.RIGHT); GAME.run(14); shot('estocada de conchas');
  `,
  // os três momentos do Relógio da Alvorada (noite, aurora, dia), com a serpente fora d'água
  leviRelogio: base + relogio + `
    for (const [k, nome] of [[0, 'noite (k 0)'], [0.5, 'aurora (k 0,5)'], [1, 'dia (k 1)']]) {
      Alvorada.fixed = k;
      let [A, B] = reset(320, 'monk', 'temple'); serp(A, B.x - 12); GAME.run(20); shot(nome + ': guarda');
      [A, B] = reset(320, 'monk', 'temple'); serp(A, B.x - 12); GAME.run(1, IN.SPECIAL); GAME.run(26); shot(nome + ': a mordida');
    }
    Alvorada.fixed = null;
  `,
  // a tela de seleção de verdade com ela. O elenco só ganha a Tiamara na integração (ROSTER_ORDER, src/ui/menus.js); aqui,
  // só nesta página, ela ocupa o último cartão (o tamanho da grade e o cartão "aleatório" são fixados no carregamento)
  leviSelecao: `
    if (!ROSTER_ORDER.includes('levi')) ROSTER_ORDER[ROSTER_ORDER.length - 1] = 'levi';
    GAME.screen('select', { mode: 'cpu' }); GAME.frames(90);
    SelectScreen.cursor[0] = ROSTER_ORDER.indexOf('levi'); GAME.frames(120); shot('seleção: ' + CHARS.levi.name);
    GAME.frames(200); shot('seleção: parada');
  `,
  // um golpe quadro a quadro: leviFilme:H:3
  leviFilme: (id = 'H', passo = '3', dist = '200', z = '1.35') => base + `
    const [A, B] = reset(${Number(dist)});
    serp(A, B.x - 10);
    const INP = ${INP};
    A.meter = 100;
    const fr = (bits) => { Camera.over = { x: (A.x + B.x) / 2, y: Math.min(-120, A.y - 100), z: ${Number(z)}, w: 1 }; GAME.run(1, bits); };
    fr(INP['${id}']);
    for (let i = 1; i <= 40; i++) { fr(0); if (i % ${Number(passo)} === 0) shot('${id} q' + i + ' [' + A.mv + ' ' + A.mf + ']'); }
  `,
  // um combo fluido inteiro: leviFluido:LCB:4
  leviFluido: (want = 'LC', passo = '4') => base + `
    const FIRST = ${FIRST};
    const [first, bit, dir] = FIRST['${want}'];
    const [A, B] = reset(100);
    serp(A, -700, -1);
    let seen = 0;
    for (let i = 0; i < 260; i++) {
      Camera.over = { x: (A.x + B.x) / 2, y: Math.min(-130, (A.y + B.y) / 2 - 130), z: 1.0, w: 1 };
      const fwd = B.x >= A.x ? IN.RIGHT : IN.LEFT, back = fwd === IN.RIGHT ? IN.LEFT : IN.RIGHT;
      const d = dir === IN.RIGHT ? fwd : dir === IN.LEFT ? back : dir;
      GAME.run(1, A.mv === '${want}' ? 0 : d | (i % 3 === 0 ? bit : 0));
      if (A.mv === '${want}' && A.mf % ${Number(passo)} === 0 && A.mf !== seen) { seen = A.mf; shot('${want} ' + A.mf); }
      if (seen && A.mv !== '${want}') break;
    }
  `,
};
