// Cenários de captura do Chama-Maré, o Caranguejo de Casca Emprestada (node tools/shot.mjs crab / crab2 / crabMec / crabX /
// crabPerto / crabParado / crabReacao / crabLutas / crabFilme:<golpe>:<passo> / crabFluido:<combo>:<passo> / crabCascas /
// crabSelecao / crabRegras / crabFundo).
const base = `
  const C = CHARS.crab.moves;
  const reset = (dist, b = 'storm', st = 'temple') => { GAME.reset('crab', b, st); const [A, B] = GAME.G.M.fighters; A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1; GAME.run(14); HUD.ann.length = 0; return [A, B]; };
  // troca a casca dele na hora (para mostrar as três)
  const veste = (A, k) => { A.crbShell = k; A.crbShellHp = k ? CRB_SHELLS[k].hp : 0; };
`;
const INP = `{ L1: IN.LIGHT, L2: IN.LIGHT, H: IN.HEAVY, HF: IN.HEAVY | IN.RIGHT, HU: IN.HEAVY | IN.UP, HB: IN.HEAVY | IN.LEFT, HD: IN.HEAVY | IN.DOWN, K: IN.KICK, KF: IN.KICK | IN.RIGHT, KU: IN.KICK | IN.UP, KD: IN.KICK | IN.DOWN, KB: IN.KICK | IN.LEFT, SN: IN.SPECIAL, SF: IN.SPECIAL | IN.RIGHT, SD: IN.SPECIAL | IN.DOWN, SU: IN.SPECIAL | IN.UP, SB: IN.SPECIAL | IN.LEFT, X: IN.SUPER, LF: IN.LIGHT | IN.RIGHT, LU: IN.LIGHT | IN.UP, LD: IN.LIGHT | IN.DOWN, LB: IN.LIGHT | IN.LEFT }`;

// o Relógio da Alvorada no templo, montado como em tools/scenarios-espelho.mjs (os cenários novos ainda estão em obra)
const clockSetup = (o = {}) => `
  Alvorada.fixed = ${o.k === undefined ? 1 : o.k === null ? 'null' : o.k};
  const T = STAGES.temple, ART0 = STAGE_ART.temple;
  const agua = Espelho.make({ x0: -1400, x1: 1400, cells: 96, y: 0, tension: 0.03, damp: 0.985, level: ${o.level === undefined ? 0.45 : o.level}${o.mare ? ", depthAt: (x, L) => STAGE_RULES.pvvTide.depth(L, x)" : ''} });
  window.ESP_AGUA = agua;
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
    Biombo.wash(ctx, V, 'esp:luz:' + Math.round(k * 16), [[0, L.map(v => v * I)], [1, L.map(v => v * I)]], 0.55 * (1 - k), 'multiply');
    Alvorada.horizon(ctx, V, V.y + V.h * 0.62, k, 260);
  };
  T.floor = (ctx, time, cam, V) => agua.drawBack(ctx, cam, V, time);
  T.front = (ctx, time, cam, V) => { agua.drawFront(ctx, cam, V, time); Molhado.draw(ctx); };
  T.step = (dt, G) => { const k = Alvorada.smooth(G); agua.k = k; agua.light = Alvorada.tint(k); agua.sunX = G.cam ? G.cam.x - 300 : -300; agua.glint = Math.max(0, 1 - Math.abs(k - 0.55) * 2.2); agua.step(dt, G); Molhado.step(dt, G); };
  T.onEvent = (e, G) => agua.onEvent(e, G);
  T.reset = () => { agua.reset(); Molhado.reset(); };
  Molhado.surface = agua;
  GAME.start({ p1: '${o.p1 || 'tide'}', p2: '${o.p2 || 'monk'}', stage: 'temple', cpu: [null, null], skipIntro: true, seed: 5 });
  const G = GAME.G, [A, B] = G.M.fighters;
  const clean = () => { HUD.ann.length = 0; };
`;

export default {
  // visual e golpes de base
  crab: base + `
    let [A, B] = reset(380);
    GAME.run(40); shot('guarda: de búzio');
    GAME.run(14, IN.RIGHT); shot('andando de lado');
    GAME.run(10, IN.LEFT); shot('recuando na mesma velocidade');
    [A, B] = reset(340); GAME.run(1, IN.UP); GAME.run(5); shot('pulo: subida');
    GAME.run(8); shot('pulo: ápice');
    GAME.run(2); GAME.run(1, IN.UP); GAME.run(5); shot('pulo duplo: rola de banda');
    const golpe = (bits, n, nome, dist = 170) => { [A, B] = reset(dist); GAME.run(1, bits); GAME.run(n); shot(nome); };
    golpe(IN.LIGHT, C.L1.s + 1, 'leve: ' + C.L1.name);
    [A, B] = reset(170); GAME.run(1, IN.LIGHT); GAME.run(8); GAME.run(1, IN.LIGHT); GAME.run(C.L2.s + 4); shot('leve › leve: ' + C.L2.name);
    golpe(IN.HEAVY, 8, 'pesado: a garra abre');
    golpe(IN.HEAVY, C.H.s + 1, 'pesado: ' + C.H.name, 220);
    golpe(IN.HEAVY | IN.RIGHT, C.HF.s + 2, '→ pesado: ' + C.HF.name, 260);
    golpe(IN.HEAVY | IN.UP, C.HU.s + 1, '↑ pesado: ' + C.HU.name);
    golpe(IN.HEAVY | IN.DOWN, C.HD.s + 1, '↓ pesado: ' + C.HD.name, 220);
    golpe(IN.HEAVY | IN.LEFT, 8, '← pesado: ' + C.HB.name + ' (passando)', 160);
    golpe(IN.KICK, C.K.s + 1, 'chute: ' + C.K.name);
    golpe(IN.KICK | IN.DOWN, C.KD.s + 1, '↓ chute: ' + C.KD.name);
    golpe(IN.KICK | IN.UP, C.KU.s + 1, '↑ chute: ' + C.KU.name);
    golpe(IN.KICK | IN.LEFT, C.KB.s + 1, '← chute: ' + C.KB.name, 200);
    [A, B] = reset(130); GAME.run(1, 0, IN.HEAVY); GAME.run(18); shot('apanhando');
  `,
  // especiais
  crab2: base + `
    let A, B;
    const esp = (bits, n, nome, dist = 300) => { [A, B] = reset(dist); GAME.run(1, bits); GAME.run(n); shot(nome); };
    esp(IN.SPECIAL, C.SN.s + 14, C.SN.name, 360);
    [A, B] = reset(420); GAME.run(1, IN.SPECIAL); GAME.run(30); GAME.run(1, IN.SPECIAL); GAME.run(30); shot(C.SN.name + ': duas na tela');
    esp(IN.SPECIAL | IN.RIGHT, C.SF.s + 1, C.SF.name + ': aberta');
    esp(IN.SPECIAL | IN.RIGHT, 21, C.SF.name + ': fecha', 300);
    esp(IN.SPECIAL | IN.DOWN, 20, C.SD.name + ': na areia', 260);
    [A, B] = reset(260); GAME.run(1, IN.SPECIAL | IN.DOWN); for (let i = 0; i < 46; i++) GAME.run(1, IN.RIGHT); GAME.run(2); shot(C.SD.name + ': sai embaixo dele');
    [A, B] = reset(160); B.y = -160; B.vy = -200; GAME.run(1, IN.SPECIAL | IN.UP); GAME.run(C.SU.s + 1); shot(C.SU.name);
    esp(IN.SPECIAL | IN.LEFT, 12, C.SB.name, 340);
    esp(IN.SPECIAL | IN.LEFT, 26, C.SB.name + ': sem casca', 520);
    [A, B] = reset(160); GAME.run(1, IN.UP); GAME.run(10); GAME.run(1, IN.SPECIAL); GAME.run(10); shot('no ar: ' + C.JS.name);
    [A, B] = reset(160); GAME.run(1, IN.UP); GAME.run(12); GAME.run(1, IN.SPECIAL | IN.DOWN); GAME.run(8); shot('no ar ↓: ' + C.JSD.name);
    [A, B] = reset(160); veste(A, 2); GAME.run(1, IN.UP); GAME.run(12); GAME.run(1, IN.SPECIAL | IN.DOWN); GAME.run(20); shot(C.JSD.name + ' de capacete: o chão treme');
  `,
  // a mecânica: as três cascas, absorver, rachar, quebrar, a maré trazer outra, pegar, o rival chutar
  crabMec: base + `
    let [A, B] = reset(300);
    GAME.run(20); shot('búzio 90');
    veste(A, 2); GAME.run(20); shot('capacete 140');
    veste(A, 3); GAME.run(20); shot('concha 50');
    veste(A, 1); A.crbShellHp = 40; GAME.run(10); shot('búzio rachado');
    // a quebra: o chute do monge (sem o clarão grande do raio), visto alguns quadros depois do acerto, com os cacos no ar
    [A, B] = reset(130, 'monk'); A.crbShellHp = 14; GAME.run(1, 0, IN.KICK);
    for (let i = 0; i < 40 && A.crbShell; i++) GAME.run(1);
    GAME.run(5); shot('a casca quebra');
    GAME.run(30); shot('sem casca: nervoso');
    // a câmera vai até onde a maré deixa a casca (x = ±780)
    const dropCam = () => { Camera.over = { x: A.crbDrop ? A.crbDrop.x * 0.82 : 0, y: -120, z: 1.05, w: 1 }; };
    A.crbNext = 125; for (let i = 0; i < 70; i++) { dropCam(); GAME.run(1); } shot('a maré traz a próxima');
    for (let i = 0; i < 60; i++) { dropCam(); GAME.run(1); } shot('casca na areia'); Camera.over = null;
    const dx = A.crbDrop ? A.crbDrop.x : 0;
    for (let i = 0; i < 240 && A.crbDrop; i++) GAME.run(1, dx > A.x ? IN.RIGHT : IN.LEFT);
    GAME.run(8); shot('vestiu: ' + (A.crbShell ? CRB_SHELLS[A.crbShell].name : '-'));
    [A, B] = reset(300); A.crbShell = 0; A.crbShellHp = 0; A.crbNext = 121; GAME.run(130); B.x = A.crbDrop.x; GAME.run(30); shot('o rival em cima da casca');
    GAME.run(20); shot('chutou a casca');
    [A, B] = reset(420, 'ice'); GAME.run(1, 0, IN.SPECIAL); GAME.run(24); shot('a lança de gelo chega no búzio'); GAME.run(10); shot('o búzio devolve');
  `,
  // a HUD da casca (use --scale 1): ícone na margem da barra de especial, a vida da casca e a seta; nos dois lados
  crabHud: base + `
    let [A, B] = reset(300); GAME.run(10); shot('búzio cheio');
    veste(A, 2); A.crbShellHp = 70; GAME.run(4); shot('capacete pela metade');
    veste(A, 3); A.crbShellHp = 12; GAME.run(4); shot('concha quase quebrando');
    veste(A, 0); A.crbNext = 400; GAME.run(4); shot('sem casca, a próxima vindo');
    A.crbNext = 125; GAME.run(30); shot('casca à vista');
    GAME.reset('storm', 'crab', 'temple'); GAME.run(14); HUD.ann.length = 0;
    const F = GAME.G.M.fighters[1]; GAME.run(4); shot('do lado direito: búzio');
    veste(F, 0); F.crbNext = 125; GAME.run(30); shot('do lado direito: casca à vista');
  `,
  // o supremo
  crabX: base + `
    let [A, B] = reset(260); A.meter = 100; GAME.run(20);
    GAME.run(1, IN.SUPER); GAME.run(20); shot('o aceno');
    for (let i = 0; i < 40; i++) { GAME.run(1); if (GAME.G.M.cine) break; }
    const G = GAME.G;
    const to = (f, nome) => { let k = 0; while (G.M.cine && G.M.cine.f < f && k++ < 400) { Supreme.camera(G); GAME.run(1); } Supreme.camera(G); shot(nome + ' ' + (G.M.cine ? G.M.cine.f : 'fim')); };
    to(8, 'a pinça segura'); to(18, 'a casca vem na onda'); to(26, 'a maré sobe'); to(34, 'a onda solta a casca'); to(42, 'a casa no alto'); to(48, 'a casa cai'); to(53, 'cobre os dois'); to(64, 'escuro: só os olhos'); to(84, 'primeiro beliscão');
    to(116, 'segundo'); to(148, 'terceiro'); to(178, 'a casa levanta'); to(196, 'a garra gigante'); to(214, 'sacode');
    to(236, 'sacode'); to(262, 'prepara'); to(271, 'ARREMESSO'); to(290, 'a casa volta'); to(306, 'casa cheia');
    GAME.run(30); shot('fim');
  `,
  // de perto
  crabPerto: base + `
    const near = (A, z = 2.2, n = 1, bits = 0) => { for (let i = 0; i < n; i++) { Camera.over = { x: A.x + A.face * 20, y: A.y - 100, z, w: 1 }; GAME.run(1, typeof bits === 'function' ? bits(i) : bits); } };
    let [A] = reset(380);
    near(A, 2.6, 50); shot('guarda: garra, hastes, búzio');
    veste(A, 2); near(A, 2.6, 20); shot('de capacete');
    veste(A, 3); near(A, 2.6, 20); shot('de concha');
    veste(A, 0); near(A, 2.6, 30); shot('sem casca');
    [A] = reset(380); near(A, 2.4, 14, IN.RIGHT); shot('andando de lado');
    [A] = reset(300); near(A, 2.2, 1, IN.HEAVY); near(A, 2.2, 8); shot('a garra abre');
    [A] = reset(300); near(A, 2.2, 1, IN.HEAVY); near(A, 2.2, C.H.s + 1); shot('a garra fecha');
    [A] = reset(380); A.meter = 100; A.crbShellHp = 30; near(A, 2.2, 40); shot('casca rachada, barra cheia');
  `,
  // 20 segundos parado (10 de búzio, 10 sem casca), um quadro por segundo
  crabParado: base + `
    const [A] = reset(520);
    const cam = () => { Camera.over = { x: A.x + A.face * 20, y: A.y - 105, z: 2.2, w: 1 }; };
    for (let s = 1; s <= 10; s++) { for (let i = 0; i < 60; i++) { cam(); GAME.run(1); } shot('búzio ' + s + 's'); }
    veste(A, 0); A.crbNext = 9999;
    for (let s = 1; s <= 10; s++) { for (let i = 0; i < 60; i++) { cam(); GAME.run(1); } shot('sem casca ' + s + 's'); }
  `,
  // reações
  crabReacao: base + `
    const near = (A, n = 1, a = 0, b = 0) => { for (let i = 0; i < n; i++) { Camera.over = { x: A.x + A.face * 30, y: A.y - 100, z: 1.9, w: 1 }; GAME.run(1, typeof a === 'function' ? a(i) : a, b); } };
    const S = CHARS.storm.moves;
    let [A, B] = reset(130); near(A, 1, 0, IN.HEAVY); near(A, S.H.s + 3); shot('na cabeça (a casca segura)');
    [A, B] = reset(130); near(A, 1, 0, IN.LIGHT); near(A, S.L1.s + 3); shot('na barriga');
    [A, B] = reset(130); near(A, 1, 0, IN.KICK | IN.DOWN); near(A, S.KD.s + 3); shot('na perna');
    [A, B] = reset(130); near(A, 1, IN.LEFT, IN.HEAVY); near(A, S.H.s + 3, IN.LEFT); shot('defendendo: a garra de escudo');
    [A, B] = reset(130); veste(A, 2); near(A, 1, 0, IN.HEAVY); near(A, S.H.s + 3); shot('capacete: firme');
    [A, B] = reset(130); near(A, 1, 0, IN.HEAVY | IN.UP); near(A, 30); shot('lançado');
    near(A, 20); shot('quique no chão');
  `,
  // luta de verdade com a IA
  crabLutas: `
    for (const b of ['tide', 'monk', 'destiny', 'storm']) {
      GAME.start({ p1: 'crab', p2: b, stage: 'temple', cpu: ['aggressive', 'chaotic'], skipIntro: true, seed: b.length * 7 + 5 });
      GAME.G.M.fighters[0].meter = 100;
      for (let k = 0; k < 2; k++) { GAME.frames(420); shot('crab x ' + b + ' t' + (k + 1)); }
    }
  `,
  // as três cascas e sem casca, lado a lado, inteiro (silhueta)
  crabCascas: base + `
    for (const k of [1, 2, 3, 0]) { const [A] = reset(420); veste(A, k); A.crbNext = 9999; GAME.run(40); Camera.over = { x: A.x + 60, y: -110, z: 1.6, w: 1 }; GAME.run(1); shot(k ? CRB_SHELLS[k].name : 'SEM CASCA'); }
  `,
  // a tela de seleção de verdade (o ROSTER_ORDER de verdade é da integração)
  crabSelecao: `
    // o cartão aleatório é fixo no carregamento (RANDOM_CARD): o crab ocupa só nesta captura o lugar do último cartão
    if (!ROSTER_ORDER.includes('crab')) ROSTER_ORDER[ROSTER_ORDER.length - 1] = 'crab';
    GAME.screen('select', { mode: 'cpu' }); GAME.frames(90);
    SelectScreen.cursor[0] = ROSTER_ORDER.indexOf('crab'); GAME.frames(150); shot('seleção: ' + CHARS.crab.name + ' · motor ' + CHARS.crab.engine);
    GAME.frames(120); shot('seleção: parado');
    const wrap = UI.wrap; let n = -1;
    UI.wrap = function (ctx, str, maxW) { const L = wrap.call(this, ctx, str, maxW); if (str === CHARS.crab.desc) n = L.length; return L; };
    GAME.frames(2); GAME.render(1); UI.wrap = wrap;
    shot('descrição em ' + n + ' linhas' + (n > 3 ? ' (CORTADA)' : ' (inteira)'));
  `,
  // uma partida com a regra de palco forçada (rodar com --regra pvvList, pvvTide ou pvvBreak)
  crabRegra: `
    GAME.start({ p1: 'crab', p2: 'tide', stage: 'temple', cpu: ['aggressive', 'chaotic'], skipIntro: true, seed: 41 });
    for (let k = 0; k < 4; k++) { GAME.frames(600); const M = GAME.G.M; shot((M.ruleId || 'sem regra') + ' t' + (k + 1) + ' · ' + M.fighters.map(F => F.char + ' ' + Math.round(F.hp)).join(' / ')); }
  `,
  // fundo claro, a 30% (legibilidade) em três cenários antigos claros e um escuro
  crabFundo: base + `
    for (const st of ['temple', 'storm', 'lava']) { const [A] = reset(240, 'tide', st); GAME.run(30); shot(st); }
  `,
  // os três momentos do Relógio da Alvorada, com a água do Espelho (noite, aurora, dia), inteiro e a 30%
  crabRelogio: `
    ${clockSetup({ level: 0.25, k: 0, p1: 'crab', p2: 'tide' })}
    for (const [k, nome] of [[0, 'noite'], [0.5, 'aurora'], [1, 'dia']]) { Alvorada.fixed = k; A.x = -170; B.x = 170; GAME.run(50); clean(); shot(nome); }
    Alvorada.fixed = 0; A.x = -170; B.x = 170; GAME.run(1, IN.HEAVY); GAME.run(CHARS.crab.moves.H.s + 1); clean(); shot('noite: garra grande');
  `,
  // um golpe quadro a quadro: crabFilme:SF:3
  crabFilme: (id = 'H', passo = '3', dist = '220', z = '1.35') => base + `
    const [A, B] = reset(${Number(dist)});
    const INP = ${INP};
    A.meter = 100;
    const ID = '${id}';
    const fr = (bits) => { Camera.over = { x: (A.x + B.x) / 2, y: Math.min(-120, A.y - 110), z: ${Number(z)}, w: 1 }; GAME.run(1, bits); };
    fr(INP[ID]);
    for (let i = 1; i <= 48; i++) { fr(0); if (i % ${Number(passo)} === 0) shot(ID + ' q' + i + ' [' + A.mv + ' ' + A.mf + ']'); }
  `,
  // um combo fluido inteiro: crabFluido:LCB:4
  crabFluido: (want = 'LC', passo = '4') => base + `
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
