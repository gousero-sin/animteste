// Capturas de Koi, a Carpa que Sobe a Cachoeira (node tools/shot.mjs koi / koi2 / koiEsguicho / koiMec / koiX / koiPerto / koiParado /
// koiReacao / koiLutas / koiPano / koiFormas / koiClaro / koiRelogio / koiPalco / koiSelecao / koiFilme:<golpe>:<passo> /
// koiFluido:<combo>:<passo>).
const base = `
  const C = CHARS.koi.moves;
  const reset = (dist, b = 'storm', st = 'temple') => { GAME.reset('koi', b, st); const [A, B] = GAME.G.M.fighters; A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1; GAME.run(14); HUD.ann.length = 0; return [A, B]; };
  // põe a Subida num valor (a forma acompanha, com a mesma regra da simulação)
  const sobe = (A, v) => { A.koiRise = 0; A.koiForm = 0; koiSetRise(GAME.G.M, A, v, 'captura'); if (v >= 100) koiSetRise(GAME.G.M, A, 100, 'captura'); };
  const perto = (A, z = 2.2, n = 1, bits = 0) => { for (let i = 0; i < n; i++) { Camera.over = { x: A.x + A.face * 10, y: A.y - 120, z, w: 1 }; GAME.run(1, typeof bits === 'function' ? bits(i) : bits); } };
`;
const INP = `{ L1: IN.LIGHT, L2: IN.LIGHT, H: IN.HEAVY, HF: IN.HEAVY | IN.RIGHT, HU: IN.HEAVY | IN.UP, HB: IN.HEAVY | IN.LEFT, HD: IN.HEAVY | IN.DOWN, K: IN.KICK, KF: IN.KICK | IN.RIGHT, KU: IN.KICK | IN.UP, KD: IN.KICK | IN.DOWN, KB: IN.KICK | IN.LEFT, SN: IN.SPECIAL, SF: IN.SPECIAL | IN.RIGHT, SD: IN.SPECIAL | IN.DOWN, SU: IN.SPECIAL | IN.UP, SB: IN.SPECIAL | IN.LEFT, X: IN.SUPER, LF: IN.LIGHT | IN.RIGHT, LU: IN.LIGHT | IN.UP, LD: IN.LIGHT | IN.DOWN, LB: IN.LIGHT | IN.LEFT }`;
const FIRST = `{ LC: ['L1', IN.LIGHT, 0], LCF: ['LF', IN.LIGHT, IN.RIGHT], LCD: ['LD', IN.LIGHT, IN.DOWN], LCU: ['LU', IN.LIGHT, IN.UP], LCB: ['LB', IN.LIGHT, IN.LEFT], KC: ['K', IN.KICK, 0], KCF: ['KF', IN.KICK, IN.RIGHT], KCD: ['KD', IN.KICK, IN.DOWN], KCU: ['KU', IN.KICK, IN.UP], KCB: ['KB', IN.KICK, IN.LEFT] }`;
// os cenários da atualização, se já existirem; senão, o templo
const OCEAN = `const oceano = id => (typeof STAGES !== 'undefined' && STAGES[id] && STAGES[id].art ? id : 'temple');`;

export default {
  // visual e golpes de base
  koi: base + `
    let [A, B] = reset(380);
    GAME.run(40); shot('guarda: Carpa');
    GAME.run(14, IN.RIGHT); shot('andando para a frente');
    [A, B] = reset(380); GAME.run(14, IN.LEFT); shot('andando para trás: encolhido (' + Math.round(A.koiRise) + ')');
    [A, B] = reset(560); GAME.run(1, IN.RIGHT); GAME.run(2); GAME.run(1, IN.RIGHT); GAME.run(16, IN.RIGHT); shot('correndo: ' + A.st);
    [A, B] = reset(340); GAME.run(1, IN.UP); GAME.run(8); shot('pulo: subindo');
    GAME.run(10); shot('pulo: ápice');
    GAME.run(10); shot('pulo: caindo');
    const golpe = (bits, n, nome, dist = 160) => { [A, B] = reset(dist); GAME.run(1, bits); GAME.run(n); shot(nome); };
    golpe(IN.LIGHT, 5, 'leve: ' + C.L1.name);
    [A, B] = reset(160); GAME.run(1, IN.LIGHT); GAME.run(8); GAME.run(1, IN.LIGHT); GAME.run(6); shot('leve › leve: ' + C.L2.name);
    golpe(IN.HEAVY, 9, 'pesado: o ombro recua');
    golpe(IN.HEAVY, 13, 'pesado: ' + C.H.name);
    golpe(IN.HEAVY | IN.RIGHT, 14, '→ pesado: ' + C.HF.name, 240);
    golpe(IN.HEAVY | IN.UP, 11, '↑ pesado: ' + C.HU.name);
    golpe(IN.KICK, 8, 'chute: ' + C.K.name);
    golpe(IN.KICK | IN.DOWN, 9, '↓ chute: ' + C.KD.name);
    [A, B] = reset(260); GAME.run(1, IN.UP | IN.RIGHT); GAME.run(10); GAME.run(1, IN.HEAVY); GAME.run(9); shot('no ar: ' + C.JH.name);
    [A, B] = reset(130); GAME.run(1, 0, IN.HEAVY); GAME.run(18); shot('apanhando');
  `,
  // especiais e o plus, nas três formas quando muda alguma coisa
  koi2: base + `
    let A, B;
    const esp = (bits, n, nome, dist = 300, v = 0) => { [A, B] = reset(dist); sobe(A, v); GAME.run(1, bits); GAME.run(n); shot(nome); };
    esp(IN.SPECIAL, 14, C.SN.name + ' (Carpa, 380)');
    esp(IN.SPECIAL, 20, C.SN.name + ' (Dourada, 560)', 520, 60);
    esp(IN.SPECIAL, 14, C.SN.name + ' (Dragão: jato)', 380, 100);
    esp(IN.SPECIAL | IN.RIGHT, 12, C.SF.name, 260);
    esp(IN.SPECIAL | IN.RIGHT, 22, C.SF.name + ' (Dragão: o corpo d\\'água atrás)', 200, 100);
    esp(IN.SPECIAL | IN.DOWN, 11, C.SD.name, 170);
    esp(IN.SPECIAL | IN.DOWN, 11, C.SD.name + ' (Dragão: os dois lados)', 170, 100);
    esp(IN.SPECIAL | IN.UP, 12, C.SU.name, 160);
    esp(IN.SPECIAL | IN.UP, 22, C.SU.name + ' (Dragão: a espiral)', 160, 100);
    esp(IN.SPECIAL | IN.LEFT, 12, C.SB.name, 300);
    esp(IN.HEAVY | IN.DOWN, 13, C.HD.name, 150);
    esp(IN.HEAVY | IN.LEFT, 16, C.HB.name, 200);
    [A, B] = reset(260); GAME.run(1, IN.UP | IN.RIGHT); GAME.run(10); GAME.run(1, IN.SPECIAL); GAME.run(14); shot('no ar: ' + C.JS.name);
    [A, B] = reset(180); GAME.run(1, IN.UP); GAME.run(12); GAME.run(1, IN.SPECIAL | IN.DOWN); GAME.run(12); shot('no ar ↓: ' + C.JSD.name);
  `,
  // o Esguicho de perto, em voo: o arco d'água (Carpa e Dourada), quadro a quadro
  koiEsguicho: base + `
    let A, B;
    for (const [v, dist, nome] of [[0, 380, 'Carpa'], [60, 560, 'Dourada']]) {
      [A, B] = reset(dist); sobe(A, v); GAME.run(1, IN.SPECIAL);
      for (const n of [10, 3, 3, 3]) { GAME.run(n); let P = GAME.G.M.projectiles.find(p => p.type === "koiSquirt"); Camera.over = { x: P ? P.x - 40 : A.x + 200, y: -120, z: 2.2, w: 1 }; GAME.run(1); P = GAME.G.M.projectiles.find(p => p.type === "koiSquirt"); shot(nome + ' a ' + dist + ': ' + (P ? 'voando ' + Math.round(Math.abs(P.x - P.x0)) : 'acabou')); }
    }
  `,
  // a mecânica passo a passo, com o HUD
  koiMec: base + `
    let [A, B] = reset(300);
    GAME.run(10); shot('Carpa: Subida ' + Math.round(A.koiRise));
    GAME.run(90, IN.RIGHT); shot('avançou perto: Subida ' + Math.round(A.koiRise));
    [A, B] = reset(200); for (let k = 0; k < 3; k++) { for (let i = 0; i < 40; i++) GAME.run(1, i % 3 === 0 ? IN.LIGHT : 0); GAME.run(30); } shot('três sequências: ' + Math.round(A.koiRise) + ' ' + ['CARPA', 'DOURADA', 'DRAGÃO'][A.koiForm]);
    [A, B] = reset(200); sobe(A, 60); GAME.run(30); shot('Carpa Dourada (60)');
    GAME.run(1, IN.LIGHT | IN.RIGHT); GAME.run(11); shot('Dourada: o salto d\\'água na Braçada');
    [A, B] = reset(200); sobe(A, 100); GAME.run(30); shot('Dragão: o corpo d\\'água');
    GAME.run(120); shot('Dragão queimando: ' + Math.round(A.koiRise));
    [A, B] = reset(200); sobe(A, 60); GAME.run(40, IN.LEFT); shot('andou para trás: ' + Math.round(A.koiRise) + ' (RECUOU)');
    [A, B] = reset(200); sobe(A, 100); GAME.run(2); GAME.run(1, 0, IN.KICK | IN.DOWN); GAME.run(40); shot('derrubado: desce uma forma (' + Math.round(A.koiRise) + ')');
    [A, B] = reset(180); sobe(A, 30); GAME.run(1, IN.SPECIAL | IN.LEFT); GAME.run(4); GAME.run(1, 0, IN.HEAVY); GAME.run(14); shot('Firmar as Nadadeiras aguentou: ' + Math.round(A.koiRise));
    [A, B] = reset(500, 'tide'); sobe(A, 60); GAME.run(1, 0, IN.SPECIAL); GAME.run(10); GAME.run(1, IN.RIGHT); GAME.run(2); GAME.run(1, IN.RIGHT); GAME.run(8); shot('Dourada: atravessa o projétil no dash');
  `,
  // as três formas lado a lado (parado e com o mesmo golpe)
  koiFormas: base + `
    for (const v of [0, 60, 100]) {
      let [A, B] = reset(420); sobe(A, v); perto(A, 1.9, 60); shot('forma ' + ['Carpa', 'Carpa Dourada', 'Dragão'][A.koiForm]);
      [A, B] = reset(160); sobe(A, v); GAME.run(1, IN.HEAVY | IN.RIGHT); perto(A, 1.5, 15); shot(C.HF.name + ' · ' + ['Carpa', 'Dourada', 'Dragão'][A.koiForm]);
    }
  `,
  // o supremo
  koiX: base + `
    let [A, B] = reset(220); A.meter = 100; GAME.run(20);
    GAME.run(1, IN.SUPER); GAME.run(20); shot('chama');
    for (let i = 0; i < 40; i++) { GAME.run(1); if (GAME.G.M.cine) break; }
    const G = GAME.G;
    const to = (f, nome) => { let k = 0; while (G.M.cine && G.M.cine.f < f && k++ < 400) { Supreme.camera(G); GAME.run(1); } Supreme.camera(G); shot(nome + ' ' + (G.M.cine ? G.M.cine.f : 'fim')); };
    to(10, 'o mergulho'); to(26, 'entra na base'); to(50, 'a cachoeira'); to(60, 'primeiro tranco'); to(84, 'segundo');
    to(108, 'terceiro'); to(128, 'o arco de pedra'); to(141, 'BRANCO'); to(156, 'o dragão desce'); to(172, 'primeira volta');
    to(196, 'segunda volta'); to(226, 'o mergulho'); to(238, 'NO CHÃO'); to(256, 'sai do chão'); to(310, 'dourado'); to(328, 'fim');
    GAME.run(30); shot('depois: ' + ['Carpa', 'Carpa Dourada', 'Dragão'][A.koiForm] + ' ' + Math.round(A.koiRise));
  `,
  // de perto
  koiPerto: base + `
    let [A] = reset(380);
    perto(A, 2.6, 50); shot('guarda: a pintura kohaku e o tancho');
    perto(A, 2.4, 14, IN.RIGHT); shot('andando');
    [A] = reset(200); perto(A, 2.2, 1, IN.LIGHT); perto(A, 2.2, 5); shot('tapa de nadadeira: a manga abre');
    [A] = reset(200); perto(A, 2.0, 1, IN.HEAVY); perto(A, 2.0, 12); shot('ombro de carpa');
    [A] = reset(380); sobe(A, 60); perto(A, 2.2, 50); shot('Carpa Dourada');
    [A] = reset(380); sobe(A, 100); perto(A, 1.6, 60); shot('Dragão: chifres, bigodes e o corpo d\\'água');
    [A] = reset(380); A.meter = 100; perto(A, 2.2, 40); shot('barra cheia');
  `,
  // vinte segundos parado, um quadro por segundo: a ondulação, o apoio e os gestos soltos
  koiParado: base + `
    const [A] = reset(560);
    for (let s = 1; s <= 20; s++) { for (let i = 0; i < 60; i++) { Camera.over = { x: A.x, y: -120, z: 2.2, w: 1 }; GAME.run(1); } shot('parado ' + s + 's [' + (A.anim || A.st) + ']'); }
  `,
  // apanhando na cabeça, na barriga e na perna, bloqueando, quicando e na parede
  koiReacao: base + `
    let A, B;
    const leva = (bitsB, n, nome, dist = 150, pre) => { [A, B] = reset(dist); if (pre) pre(A, B); for (let i = 0; i < n; i++) { Camera.over = { x: A.x, y: -120, z: 1.6, w: 1 }; GAME.run(1, 0, i === 0 ? bitsB : 0); } shot(nome); };
    leva(IN.HEAVY | IN.UP, 14, 'na cabeça');
    leva(IN.HEAVY, 16, 'na barriga');
    leva(IN.KICK | IN.DOWN, 12, 'na perna');
    [A, B] = reset(150); for (let i = 0; i < 18; i++) { Camera.over = { x: A.x, y: -120, z: 1.6, w: 1 }; GAME.run(1, IN.BLOCK, i === 12 ? IN.HEAVY : 0); } shot('bloqueando');
    leva(IN.KICK | IN.DOWN, 30, 'quicando', 150, (A, B) => { void A; B.meter = 0; });
    leva(IN.HEAVY | IN.RIGHT, 26, 'na parede', 150, (A, B) => { const lim = ARENA.half - ARENA.wallPad; A.x = lim - 40; B.x = A.x - 150; A.face = -1; B.face = 1; });
  `,
  // luta de verdade com a IA
  koiLutas: `
    for (const b of ['tide', 'monk', 'destiny', 'storm']) {
      GAME.start({ p1: 'koi', p2: b, stage: 'temple', cpu: ['aggressive', 'chaotic'], skipIntro: true, seed: b.length * 7 + 3 });
      GAME.G.M.fighters[0].meter = 100;
      for (let k = 0; k < 2; k++) { GAME.frames(300); const A = GAME.G.M.fighters[0]; shot('koi x ' + b + ' t' + (k + 1) + ' · ' + ['Carpa', 'Dourada', 'Dragão'][A.koiForm || 0]); }
    }
  `,
  // as mesmas lutas, contando quantas vezes a rede de segurança do pano (mangas e faixa) precisou agir
  koiPano: `
    for (const b of ['tide', 'monk', 'destiny', 'storm']) {
      GAME.start({ p1: 'koi', p2: b, stage: 'temple', cpu: ['aggressive', 'chaotic'], skipIntro: true, seed: b.length * 7 + 3 });
      GAME.G.M.fighters[0].meter = 100;
      for (let k = 0; k < 2; k++) { GAME.frames(300); const ex = GAME.G.views[0].extra; shot('koi x ' + b + ' t' + (k + 1) + ' · pano recolocado ' + ex.clothResets + 'x'); }
    }
  `,
  // silhueta em fundo claro e pequena (30%)
  koiClaro: base + `
    let [A, B] = reset(300, 'monk', 'temple');
    GAME.run(30); shot('guarda');
    [A, B] = reset(300, 'monk', 'temple'); sobe(A, 100); GAME.run(30); shot('Dragão');
    [A, B] = reset(160, 'monk', 'temple'); GAME.run(1, IN.HEAVY | IN.RIGHT); GAME.run(14); shot('cabeçada de corrente');
  `,
  // os três momentos do Relógio da Alvorada (noite, aurora, dia) nos cenários novos, quando existirem
  koiRelogio: base + OCEAN + `
    // sem o cenário novo, um cenário antigo com a mesma luz faz as vezes: noite (Necrópole), aurora (Disco de Acreção), dia (Templo)
    const sub = { noite: 'necropole', aurora: 'acrecao', dia: 'temple' };
    for (const [st, nome] of [['conves', 'Convés'], ['recife', 'Recife'], ['quebramar', 'Quebra-Mar']]) {
      for (const [round, frac, hora] of [[1, 0, 'noite'], [2, 0.6, 'aurora'], [3, 0.95, 'dia']]) {
        const real = oceano(st) === st, palco = real ? st : sub[hora];
        let [A, B] = reset(260, 'tide', palco);
        const M = GAME.G.M; M.round = round; M.timer = ROUND_TIME * (1 - frac);
        GAME.run(2); sobe(A, round === 3 ? 100 : round === 2 ? 60 : 0);
        GAME.run(40); shot(nome + ' · ' + hora + (real ? '' : ' (cenário ainda não existe: ' + palco + ')'));
      }
      if (oceano(st) !== st) break;
    }
  `,
  // uma partida em cada cenário novo com a regra ligada (IA × IA, alguns quadros)
  koiPalco: OCEAN + `
    for (const [st, regra] of [['conves', 'pvvList'], ['recife', 'pvvTide'], ['quebramar', 'pvvBreak']]) {
      GAME.start({ p1: 'koi', p2: 'monk', stage: oceano(st), cpu: ['aggressive', 'aggressive'], skipIntro: true, seed: st.length * 11 });
      // a regra vem do cenário; se ele ainda não existe, liga à força (como o ?regra=<id> do main.js)
      if (!GAME.G.M.ruleId) { GAME.G.M.ruleId = regra; GAME.G.M.ruleS = STAGE_RULES[regra].init(GAME.G.M); }
      for (let k = 0; k < 2; k++) { GAME.frames(420); shot(st + ' · regra ' + regra + ' · ' + (GAME.G.M.ruleId || 'sem regra') + ' t' + (k + 1)); }
    }
  `,
  // a tela de seleção de verdade com o cartão do Koi (o elenco oficial só entra na integração: aqui ele é posto à mão)
  koiSelecao: `
    // a quantidade de cartões é fixa no carregamento (RANDOM_CARD): o Koi entra no lugar do último cartão, só nesta captura
    if (!ROSTER_ORDER.includes('koi')) ROSTER_ORDER[ROSTER_ORDER.length - 1] = 'koi';
    GAME.screen('select', { mode: 'cpu' }); GAME.frames(90);
    SelectScreen.cursor[0] = ROSTER_ORDER.indexOf('koi'); GAME.frames(150);
    shot('seleção: ' + CHARS.koi.name + ' · motor ' + CHARS.koi.engine);
    GAME.frames(240); shot('seleção: o boneco parado');
  `,
  // um golpe quadro a quadro: koiFilme:H:3 (com Subida opcional: koiFilme:SU:3:200:1.35:100)
  koiFilme: (id = 'H', passo = '3', dist = '200', z = '1.35', sub = '0') => base + `
    const [A, B] = reset(${Number(dist)});
    sobe(A, ${Number(sub)});
    const INP = ${INP};
    A.meter = 100;
    const fr = (bits) => { Camera.over = { x: (A.x + B.x) / 2, y: Math.min(-120, A.y - 100), z: ${Number(z)}, w: 1 }; GAME.run(1, bits); };
    fr(INP['${id}']);
    for (let i = 1; i <= 40; i++) { fr(0); if (i % ${Number(passo)} === 0) shot('${id} q' + i + ' [' + A.mv + ' ' + A.mf + ']'); }
  `,
  // um combo fluido inteiro: koiFluido:LCB:4 (koiFluido:LCB:4:100 no Dragão)
  koiFluido: (want = 'LC', passo = '4', sub = '0') => base + `
    const FIRST = ${FIRST};
    const [first, bit, dir] = FIRST['${want}'];
    const [A, B] = reset(100);
    sobe(A, ${Number(sub)});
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
