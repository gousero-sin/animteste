// Capturas do Mestre das Marionetes, motor 4.5 (node tools/shot.mjs mrnVitrine / mrnBase / mrnEsp / mrnMec / mrnX /
// mrnParado / mrnClaro / mrnLutas / mrnSelecao / mrnFilme:<o quê>:<passo> / mrnGolpe:<id>:<passo>:<dist>:<palco> /
// mrnFluido:<combo>:<passo>:<palco>). Rival: tide, koi ou kane (os outros clássicos estão em obra).
const base = `
  const C = CHARS.puppeteer.moves;
  const reset = (dist, b = 'tide', st = 'temple') => { GAME.reset('puppeteer', b, st); const [A, B] = GAME.G.M.fighters; A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1; GAME.run(14); HUD.ann.length = 0; return [A, B]; };
  // põe o Lasca de pé no palco a dx do rival (negativo: do lado do mestre)
  const palco = (A, B, dx = -60) => { const P = mrnSpawn(GAME.G.M, A, B, B.x + dx, 0, 'stand'); GAME.run(2); return P; };
  const perto = (A, z = 2.2, n = 1, bits = 0, ox = 40) => { for (let i = 0; i < n; i++) { Camera.over = { x: A.x + A.face * ox, y: A.y - 120, z, w: 1 }; GAME.run(1, typeof bits === 'function' ? bits(i) : bits); } };
  const meio = (A, B, z = 1.2, n = 1, bits = 0) => { for (let i = 0; i < n; i++) { Camera.over = { x: (A.x + B.x) / 2, y: -130, z, w: 1 }; GAME.run(1, typeof bits === 'function' ? bits(i) : bits); } };
  const nota = A => { const l = CHARS.puppeteer.look.hudLabel(GAME.G.M, A, GAME.G.M.fighters[1]); return l ? l.text : ''; };
`;
const INP = `{ L1: IN.LIGHT, L2: IN.LIGHT, H: IN.HEAVY, HF: IN.HEAVY | IN.RIGHT, HU: IN.HEAVY | IN.UP, HB: IN.HEAVY | IN.LEFT, HD: IN.HEAVY | IN.DOWN, K: IN.KICK, KF: IN.KICK | IN.RIGHT, KU: IN.KICK | IN.UP, KD: IN.KICK | IN.DOWN, KB: IN.KICK | IN.LEFT, SN: IN.SPECIAL, SF: IN.SPECIAL | IN.RIGHT, SD: IN.SPECIAL | IN.DOWN, SU: IN.SPECIAL | IN.UP, SB: IN.SPECIAL | IN.LEFT, X: IN.SUPER, LF: IN.LIGHT | IN.RIGHT, LU: IN.LIGHT | IN.UP, LD: IN.LIGHT | IN.DOWN, LB: IN.LIGHT | IN.LEFT }`;
const FIRST = `{ LC: ['L1', IN.LIGHT, 0], LCF: ['LF', IN.LIGHT, IN.RIGHT], LCD: ['LD', IN.LIGHT, IN.DOWN], LCU: ['LU', IN.LIGHT, IN.UP], LCB: ['LB', IN.LIGHT, IN.LEFT], KC: ['K', IN.KICK, 0], KCF: ['KF', IN.KICK, IN.RIGHT], KCD: ['KD', IN.KICK, IN.DOWN], KCU: ['KU', IN.KICK, IN.UP], KCB: ['KB', IN.KICK, IN.LEFT] }`;

export default {
  // de perto: o mestre, o Lasca na mão e no palco, as três posturas do fio
  mrnVitrine: base + `
    let [A, B] = reset(420);
    perto(A, 2.3, 50); shot('guarda: cartola, máscara, fraque, caixa-teatro, o Lasca na mão');
    perto(A, 2.3, 12, IN.RIGHT); shot('andando: quadril plano, o boneco pedala');
    [A, B] = reset(200); perto(A, 2.1, 1, IN.LIGHT); perto(A, 2.1, 6); shot('Toc (na mão)');
    [A, B] = reset(200); perto(A, 2.0, 1, IN.KICK); perto(A, 2.0, 8); shot('Ponta de Sapato');
    [A, B] = reset(600); palco(A, B, -330); for (let i = 0; i < 40; i++) { Camera.over = { x: A.x + 150, y: -120, z: 1.9, w: 1 }; GAME.run(1); } shot('no palco, Afinado (' + nota(A) + '): rege');
    [A, B] = reset(700); const P = palco(A, B, -300); for (let i = 0; i < 40; i++) { Camera.over = { x: P.x - 60, y: -110, z: 2.4, w: 1 }; GAME.run(1); } shot('o Lasca de perto, Agudo (' + nota(A) + ')');
  `,
  // locomoção e golpes de base
  mrnBase: base + `
    let [A, B] = reset(380);
    GAME.run(40); shot('guarda');
    GAME.run(14, IN.RIGHT); shot('andando');
    [A, B] = reset(560); GAME.run(1, IN.RIGHT); GAME.run(2); GAME.run(1, IN.RIGHT); GAME.run(16, IN.RIGHT); shot('correndo: o boneco de pipa (' + A.st + ')');
    GAME.run(6); shot('freada');
    [A, B] = reset(340); GAME.run(1, IN.UP); GAME.run(8); shot('pulo: subindo');
    GAME.run(10); shot('pulo: ápice'); GAME.run(10); shot('pulo: caindo');
    const golpe = (bits, n, nome, dist = 170) => { [A, B] = reset(dist); GAME.run(1, bits); GAME.run(n); shot(nome); };
    golpe(IN.LIGHT, 5, 'leve: ' + C.L1.name);
    [A, B] = reset(170); GAME.run(1, IN.LIGHT); GAME.run(8); GAME.run(1, IN.LIGHT); GAME.run(6); shot('leve › leve: ' + C.L2.name);
    golpe(IN.HEAVY, 10, 'pesado: a cruzeta sobe');
    golpe(IN.HEAVY, 15, 'pesado: ' + C.H.name);
    golpe(IN.HEAVY | IN.RIGHT, 13, '→ pesado: ' + C.HF.name, 260);
    golpe(IN.HEAVY | IN.UP, 10, '↑ pesado: ' + C.HU.name);
    golpe(IN.KICK, 8, 'chute: ' + C.K.name);
    golpe(IN.KICK | IN.DOWN, 10, '↓ chute: ' + C.KD.name);
    golpe(IN.KICK | IN.RIGHT, 12, '→ chute: ' + C.KF.name, 220);
    golpe(IN.KICK | IN.LEFT, 12, '← chute: ' + C.KB.name);
    [A, B] = reset(130); GAME.run(1, 0, IN.HEAVY); GAME.run(18); shot('apanhando');
  `,
  // especiais, na mão e no palco
  mrnEsp: base + `
    let A, B;
    const mao = (bits, n, nome, dist = 300) => { [A, B] = reset(dist); GAME.run(1, bits); meio(A, B, 1.15, n); shot(nome + ' (na mão)'); };
    const pal = (bits, n, nome, dist = 520, dx = -60) => { [A, B] = reset(dist); palco(A, B, dx); GAME.run(1, bits); meio(A, B, 1.0, n); shot(nome + ' (no palco, ' + nota(A) + ')'); };
    mao(IN.SPECIAL, 17, C.SN.name, 420); meio(A, B, 1.15, 16); shot('…o voo acabou: ele fica');
    pal(IN.SPECIAL, 12, 'Cabeçada', 520, -150);
    mao(IN.SPECIAL | IN.RIGHT, 12, C.SF.name, 260); meio(A, B, 1.15, 8); shot('…trocaram');
    pal(IN.SPECIAL | IN.RIGHT, 8, 'Estilingue', 520, 60);
    mao(IN.SPECIAL | IN.DOWN, 9, C.SD.name, 200);
    pal(IN.SPECIAL | IN.DOWN, 12, 'Dedilhar'); meio(A, B, 1.0, 8); shot('…a nota chegou');
    mao(IN.SPECIAL | IN.UP, 10, C.SU.name, 150);
    pal(IN.SPECIAL | IN.UP, 12, 'Alçar', 520, -30); meio(A, B, 1.0, 18); shot('…pende'); meio(A, B, 1.0, 8); shot('…cai de tamancos');
    mao(IN.SPECIAL | IN.LEFT, 10, 'Fisgada', 260);
    pal(IN.SPECIAL | IN.LEFT, 14, C.SB.name, 520, 70);
    mao(IN.HEAVY | IN.DOWN, 13, C.HD.name, 150);
    pal(IN.HEAVY | IN.LEFT, 23, C.HB.name + ' em Pinça: Chamada', 300, 150);
    [A, B] = reset(300); GAME.run(1, IN.UP | IN.RIGHT); GAME.run(10); GAME.run(1, IN.SPECIAL); meio(A, B, 1.1, 12); shot('no ar: ' + C.JS.name);
    [A, B] = reset(520); palco(A, B, -80); GAME.run(1, IN.UP); GAME.run(12); GAME.run(1, IN.SPECIAL); meio(A, B, 1.0, 16); shot('no ar: Travessia');
    [A, B] = reset(520); palco(A, B, -50); GAME.run(1, IN.UP); GAME.run(12); GAME.run(1, IN.SPECIAL | IN.DOWN); meio(A, B, 1.0, 12); shot('no ar ↓: ' + C.JSD.name);
  `,
  // a mecânica passo a passo, com o HUD
  mrnMec: base + `
    let [A, B] = reset(300), P;
    GAME.run(20); shot('na mão (' + nota(A) + ')');
    [A, B] = reset(360); P = palco(A, B, -200); meio(A, B, 1.15, 50); shot('boneco perto: ' + nota(A) + ' (boceja)');
    [A, B] = reset(560); P = palco(A, B, -260); meio(A, B, 1.0, 40); shot(nota(A) + ': guarda alta');
    [A, B] = reset(760); P = palco(A, B, -340); meio(A, B, 0.9, 40); shot(nota(A) + ': pendurado reto, a conta junto dele');
    // o rival no meio e o boneco 40 além dele: d = 370, Agudo
    [A, B] = reset(330); P = palco(A, B, 40); meio(A, B, 1.0, 20); shot('rival no meio: ' + nota(A));
    GAME.run(1, IN.HEAVY); meio(A, B, 1.0, 12); shot('Descarga em Pinça (Tamancada)'); meio(A, B, 1.0, 30); shot('depois: ' + nota(A));
    [A, B] = reset(420); P = palco(A, B, -210); GAME.run(1, IN.HEAVY | IN.DOWN); meio(A, B, 1.1, 20); shot('Afinar o Fio: ' + nota(A));
    [A, B] = reset(700); P = palco(A, B, -200); meio(A, B, 0.95, 30, IN.LEFT); shot('fim do fio: o boneco é arrastado (' + P.mode + ')');
    [A, B] = reset(360); P = palco(A, B, -70); GAME.run(1, 0, IN.LIGHT); meio(A, B, 1.2, 12); shot('o boneco apanha em ' + nota(A) + ': empurrado');
    [A, B] = reset(520); P = palco(A, B, -70); meio(A, B, 0.9, 1); const notaAntes = nota(A); GAME.run(1, 0, IN.LIGHT); meio(A, B, 0.9, 14); shot('o boneco apanha em ' + notaAntes + ': ' + nota(A));
    meio(A, B, 0.9, 40); shot('cortado: o mestre órfão');
    GAME.run(1, IN.SPECIAL | IN.DOWN); meio(A, B, 0.9, 20); shot('Reatar (exposto)'); meio(A, B, 0.9, 20); shot('reatado: ' + nota(A));
  `,
  // o supremo
  mrnX: base + `
    let [A, B] = reset(240); A.meter = 100; GAME.run(20);
    GAME.run(1, IN.SUPER); GAME.run(18); shot('o fio é lançado');
    for (let i = 0; i < 40; i++) { GAME.run(1); if (GAME.G.M.cine) break; }
    const G = GAME.G;
    const to = (f, nome) => { let k = 0; while (G.M.cine && G.M.cine.f < f && k++ < 400) { Supreme.camera(G); GAME.run(1); } Supreme.camera(G); shot(nome + ' ' + (G.M.cine ? G.M.cine.f : 'fim')); };
    to(26, 'a cortina fecha'); to(40, 'reabre no proscênio'); to(58, 'os fios atam'); to(84, 'reverência'); to(102, 'pirueta'); to(120, 'soco na própria cara');
    to(138, 'espacate'); to(158, 'marcha contra a coluna'); to(186, 'o Lasca no ombro'); to(196, 'primeiro puxão'); to(214, 'segundo puxão');
    to(246, 'a tesoura'); to(258, 'fio a fio'); to(264, 'DESABA'); to(284, 'reverência'); to(299, 'fim');
    GAME.run(30); shot('depois: ' + nota(A));
  `,
  // vinte segundos parado (um quadro por segundo): o mestre quase imóvel, os gestos soltos e o boneco na mão
  mrnParado: base + `
    const [A] = reset(560);
    for (let s = 1; s <= 12; s++) { for (let i = 0; i < 60; i++) { Camera.over = { x: A.x + 30, y: -120, z: 2.2, w: 1 }; GAME.run(1); } shot('parado ' + s + 's [' + (A.anim || A.st) + ']'); }
  `,
  // silhueta: fundo claro (templo) e escuro (tempestade), os dois corpos; rode com --scale 0.3 para a leitura a 30%
  mrnClaro: base + `
    for (const st of ['temple', 'storm']) {
      let [A, B] = reset(520, 'koi', st); GAME.run(30); shot(st + ': na mão');
      [A, B] = reset(640, 'koi', st); palco(A, B, -300); GAME.run(40); shot(st + ': no palco, o fio pelo alto (' + nota(A) + ')');
      [A, B] = reset(330, 'koi', st); palco(A, B, 40); GAME.run(40); shot(st + ': Pinça (' + nota(A) + ')');
    }
  `,
  // luta de verdade com a IA
  mrnLutas: `
    for (const b of ['tide', 'koi', 'kane']) {
      GAME.start({ p1: 'puppeteer', p2: b, stage: 'temple', cpu: ['aggressive', 'chaotic'], skipIntro: true, seed: b.length * 7 + 3 });
      for (let k = 0; k < 3; k++) { GAME.frames(260); const A = GAME.G.M.fighters[0], l = CHARS.puppeteer.look.hudLabel(GAME.G.M, A, GAME.G.M.fighters[1]); shot('marionetes x ' + b + ' t' + (k + 1) + ' · ' + (l ? l.text : '')); }
    }
  `,
  // a tela de seleção de verdade com o cartão dele
  mrnSelecao: `
    GAME.screen('select', { mode: 'cpu' }); GAME.frames(90);
    SelectScreen.cursor[0] = ROSTER_ORDER.indexOf('puppeteer'); GAME.frames(150);
    shot('seleção: ' + CHARS.puppeteer.name + ' · motor ' + CHARS.puppeteer.engine);
    GAME.frames(240); shot('seleção: o boneco parado');
  `,
  // filmes de movimento contra a tide: mrnFilme:andar:2 · correr · pulo · ko · parado · entrada · vitoria · palco
  mrnFilme: (what = 'andar', every = '3') => base + `
    const far = ${what === 'andar' || what === 'correr' || what === 'parado'};
    const [A, B] = reset(far ? 900 : 120); A.x = -60; B.x = far ? 520 : 60; GAME.run(6); HUD.ann.length = 0;
    const E = ${Number(every)}, Z = ${what === 'parado' || what === 'entrada' || what === 'vitoria' ? 2.0 : 1.5};
    const roll = (n, f, label, cam) => { for (let i = 0; i < n; i++) { Camera.over = { x: cam ? cam() : A.x + 30, y: Math.min(-120, A.y - 110), z: Z, w: 1 }; GAME.run(1, f(i)); if (i % E === 0) shot(label + ' ' + i); } };
    if ('${what}' === 'andar') roll(48, () => IN.RIGHT, 'andar');
    if ('${what}' === 'correr') { GAME.run(2, IN.RIGHT); GAME.run(2); roll(42, i => (i < 34 ? IN.RIGHT : 0), 'correr'); }
    if ('${what}' === 'pulo') roll(84, i => (i === 0 || i === 18 ? IN.UP : 0), 'pulos');
    if ('${what}' === 'ko') { A.hp = 20; GAME.run(1, 0, IN.HEAVY); roll(72, () => 0, 'ko'); }
    if ('${what}' === 'parado') roll(120, () => 0, 'parado');
    if ('${what}' === 'entrada') { go(A, 'intro'); roll(144, () => 0, 'entrada'); }
    if ('${what}' === 'vitoria') { go(A, 'victory'); roll(110, () => 0, 'vitória'); }
    if ('${what}' === 'palco') { B.x = 700; const P = mrnSpawn(GAME.G.M, A, B, 240, 0, 'stand'); roll(120, i => (i < 40 ? 0 : i < 80 ? IN.LEFT : IN.RIGHT), 'palco', () => (A.x + P.x) / 2); }
  `,
  // um golpe quadro a quadro: mrnGolpe:H:3:200 (na mão) · mrnGolpe:H:2:560:-60 (no palco, boneco a −60 do rival)
  mrnGolpe: (id = 'H', passo = '3', dist = '200', dx = '') => base + `
    const [A, B] = reset(${Number(dist)});
    ${dx !== '' ? `palco(A, B, ${Number(dx)});` : ''}
    const INP = ${INP};
    A.meter = 100;
    const air = !!C['${id}'].air;
    if (air) { GAME.run(1, IN.UP); GAME.run(11); }
    const fr = (bits) => { Camera.over = { x: (A.x + B.x) / 2, y: Math.min(-120, A.y - 100), z: ${dx !== '' ? 1.05 : 1.4}, w: 1 }; GAME.run(1, bits); };
    fr(air ? (${JSON.stringify(id)}.endsWith('D') ? IN.DOWN : 0) | ({ L: IN.LIGHT, K: IN.KICK, H: IN.HEAVY, S: IN.SPECIAL })['${id}'[1]] : INP['${id}']);
    for (let i = 1; i <= 42; i++) { fr(0); if (i % ${Number(passo)} === 0) shot('${id} q' + i + ' [' + (A.mv || A.st) + ' ' + A.mf + '] ' + nota(A)); }
  `,
  // um combo fluido inteiro: mrnFluido:LCB:4 (na mão) · mrnFluido:LC:4:1 (com o boneco no palco)
  mrnFluido: (want = 'LC', passo = '4', stage = '') => base + `
    const FIRST = ${FIRST};
    const [first, bit, dir] = FIRST['${want}'];
    const [A, B] = reset(${stage && want[0] === 'L' ? 460 : 100});
    ${stage ? `palco(A, B, ${want[0] === 'L' ? -50 : 140});` : ''}
    let seen = 0;
    for (let i = 0; i < 260; i++) {
      Camera.over = { x: (A.x + B.x) / 2, y: Math.min(-120, (A.y + B.y) / 2 - 120), z: ${stage && want[0] === 'L' ? 1.0 : 1.2}, w: 1 };
      const fwd = B.x >= A.x ? IN.RIGHT : IN.LEFT, back = fwd === IN.RIGHT ? IN.LEFT : IN.RIGHT;
      const d = dir === IN.RIGHT ? fwd : dir === IN.LEFT ? back : dir;
      GAME.run(1, A.mv === '${want}' ? 0 : d | (i % 3 === 0 ? bit : 0));
      if (A.mv === '${want}' && A.mf % ${Number(passo)} === 0 && A.mf !== seen) { seen = A.mf; shot('${want} ' + A.mf); }
      if (seen && A.mv !== '${want}') break;
    }
    GAME.run(10); shot('${want} depois: ' + nota(A));
  `,
};
