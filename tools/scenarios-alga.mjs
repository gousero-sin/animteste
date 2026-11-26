// Capturas de Sargaça, a Floresta que Anda (node tools/shot.mjs alga / alga2 / algaMec / algaX / algaPerto / algaParado /
// algaReacao / algaLutas / algaFilme:<golpe>:<passo> / algaFluido:<combo>:<passo> / algaClaro / algaSelecao / algaRelogio /
// algaRegras).
const base = `
  const C = CHARS.alga.moves;
  const reset = (dist, b = 'storm', st = 'temple') => { GAME.reset('alga', b, st); const [A, B] = GAME.G.M.fighters; A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1; GAME.run(14); HUD.ann.length = 0; return [A, B]; };
  // põe voltas no rival direto no estado (para mostrar o efeito sem gastar a captura enrolando)
  const enrola = (A, l, a, t) => { const M = GAME.G.M, B = M.fighters[1]; for (let r = 0; r < 3; r++) for (let i = 0; i < 3; i++) A.algT[r * 3 + i] = i < [l, a, t][r] ? 540 - i * 60 : 0; algSync(M, A, B); };
`;
const INP = `{ L1: IN.LIGHT, L2: IN.LIGHT, H: IN.HEAVY, HF: IN.HEAVY | IN.RIGHT, HU: IN.HEAVY | IN.UP, HB: IN.HEAVY | IN.LEFT, HD: IN.HEAVY | IN.DOWN, K: IN.KICK, KF: IN.KICK | IN.RIGHT, KU: IN.KICK | IN.UP, KD: IN.KICK | IN.DOWN, KB: IN.KICK | IN.LEFT, SN: IN.SPECIAL, SF: IN.SPECIAL | IN.RIGHT, SD: IN.SPECIAL | IN.DOWN, SU: IN.SPECIAL | IN.UP, SB: IN.SPECIAL | IN.LEFT, X: IN.SUPER, LF: IN.LIGHT | IN.RIGHT, LU: IN.LIGHT | IN.UP, LD: IN.LIGHT | IN.DOWN, LB: IN.LIGHT | IN.LEFT }`;
const FIRST = `{ LC: ['L1', IN.LIGHT, 0], LCF: ['LF', IN.LIGHT, IN.RIGHT], LCD: ['LD', IN.LIGHT, IN.DOWN], LCU: ['LU', IN.LIGHT, IN.UP], LCB: ['LB', IN.LIGHT, IN.LEFT], KC: ['K', IN.KICK, 0], KCF: ['KF', IN.KICK, IN.RIGHT], KCD: ['KD', IN.KICK, IN.DOWN], KCU: ['KU', IN.KICK, IN.UP], KCB: ['KB', IN.KICK, IN.LEFT] }`;

export default {
  // visual e golpes de base
  alga: base + `
    let [A, B] = reset(380);
    GAME.run(40); shot('guarda: a cabeleira sobe pelo empuxo');
    GAME.run(14, IN.RIGHT); shot('andando');
    [A, B] = reset(560); GAME.run(1, IN.RIGHT); GAME.run(2); GAME.run(1, IN.RIGHT); GAME.run(16, IN.RIGHT); shot('correndo: ' + A.st);
    [A, B] = reset(340); GAME.run(1, IN.UP); GAME.run(8); shot('pulo: subindo');
    GAME.run(10); shot('pulo: ápice');
    GAME.run(10); shot('pulo: caindo');
    const golpe = (bits, n, nome, dist = 160) => { [A, B] = reset(dist); GAME.run(1, bits); GAME.run(n); shot(nome); };
    golpe(IN.LIGHT, 5, 'leve: ' + C.L1.name);
    [A, B] = reset(160); GAME.run(1, IN.LIGHT); GAME.run(8); GAME.run(1, IN.LIGHT); GAME.run(6); shot('leve › leve: ' + C.L2.name);
    golpe(IN.HEAVY, 10, 'pesado: a haste enverga para trás');
    golpe(IN.HEAVY, 14, 'pesado: ' + C.H.name);
    golpe(IN.HEAVY | IN.RIGHT, 14, '→ pesado: ' + C.HF.name, 240);
    golpe(IN.HEAVY | IN.UP, 11, '↑ pesado: ' + C.HU.name);
    golpe(IN.KICK, 8, 'chute: ' + C.K.name);
    golpe(IN.KICK | IN.DOWN, 9, '↓ chute: ' + C.KD.name);
    [A, B] = reset(260); GAME.run(1, IN.UP | IN.RIGHT); GAME.run(10); GAME.run(1, IN.HEAVY); GAME.run(9); shot('no ar: ' + C.JH.name);
    [A, B] = reset(130); GAME.run(1, 0, IN.HEAVY); GAME.run(18); shot('apanhando: bolsas estouram');
  `,
  // especiais e o plus
  alga2: base + `
    let A, B;
    const esp = (bits, n, nome, dist = 300) => { [A, B] = reset(dist); GAME.run(1, bits); GAME.run(n); shot(nome); };
    esp(IN.SPECIAL, 8, C.SN.name + ': recolhe');
    esp(IN.SPECIAL, 12, C.SN.name + ': a fita reta');
    esp(IN.SPECIAL | IN.RIGHT, 10, C.SF.name + ': rente ao chão', 200);
    esp(IN.SPECIAL | IN.DOWN, 14, C.SD.name + ': sai o tapete', 420);
    GAME.run(30); shot(C.SD.name + ': deslizando');
    esp(IN.SPECIAL | IN.UP, 8, C.SU.name + ': subindo', 200);
    esp(IN.HEAVY | IN.DOWN, 15, C.HD.name, 160);
    esp(IN.HEAVY | IN.LEFT, 16, C.HB.name, 200);
    [A, B] = reset(240); GAME.run(1, IN.UP | IN.RIGHT); GAME.run(12); GAME.run(1, IN.SPECIAL); GAME.run(14); shot('no ar: ' + C.JS.name);
    [A, B] = reset(180); GAME.run(1, IN.UP); GAME.run(12); GAME.run(1, IN.SPECIAL | IN.DOWN); GAME.run(10); shot('no ar ↓: ' + C.JSD.name);
    [A, B] = reset(160); enrola(A, 2, 2, 1); GAME.run(1, IN.SPECIAL | IN.LEFT); GAME.run(14); shot(C.SB.name + ': as voltas voltam');
  `,
  // o Enrosco passo a passo, com o HUD
  algaMec: base + `
    let [A, B] = reset(150);
    GAME.run(10); shot('sem voltas');
    GAME.run(1, IN.LIGHT | IN.DOWN); GAME.run(16); shot('toque no tornozelo: PERNAS 1');
    GAME.run(20); GAME.run(1, IN.LIGHT); GAME.run(16); shot('fita curta: BRAÇOS 1');
    GAME.run(20); GAME.run(1, IN.KICK); GAME.run(16); shot('joelho: TRONCO 1 — EMARANHADO');
    GAME.run(16);
    [A, B] = reset(230); enrola(A, 3, 3, 3); GAME.run(20); shot('três de cada: o rival todo preso');
    GAME.run(1, IN.SPECIAL); GAME.run(13); shot('fita longa: COLHEITA');
    GAME.run(20); shot('depois da colheita: sem voltas');
    [A, B] = reset(200); enrola(A, 3, 0, 0); for (let i = 0; i < 30; i++) GAME.run(1, 0, IN.RIGHT); shot('pernas presas: ele anda devagar');
    GAME.run(1, 0, IN.DASH | IN.RIGHT); GAME.run(10); shot('dash: arranca uma das pernas');
    [A, B] = reset(200); enrola(A, 0, 0, 3); GAME.run(1, 0, IN.UP); GAME.run(18); shot('tronco preso: o pulo sai baixo');
    [A, B] = reset(160); GAME.run(1, IN.SPECIAL | IN.LEFT); GAME.run(10); shot('recolher sem voltas: recusa');
  `,
  // o supremo
  algaX: base + `
    let [A, B] = reset(220); A.meter = 100; enrola(A, 2, 1, 2); GAME.run(20);
    GAME.run(1, IN.SUPER); GAME.run(20); shot('chama');
    for (let i = 0; i < 40; i++) { GAME.run(1); if (GAME.G.M.cine) break; }
    const G = GAME.G;
    const to = (f, nome) => { let k = 0; while (G.M.cine && G.M.cine.f < f && k++ < 400) { Supreme.camera(G); GAME.run(1); } Supreme.camera(G); shot(nome + ' ' + (G.M.cine ? G.M.cine.f : 'fim')); };
    to(10, 'a fita acerta'); to(30, 'as hastes brotam'); to(56, 'a floresta sobe'); to(70, 'o topo fecha: luz verde');
    to(90, 'as cinco fitas'); to(113, 'primeiro aperto'); to(141, 'segundo'); to(169, 'terceiro');
    to(197, 'quarto'); to(226, 'a onda de fundo'); to(246, 'volta chicoteando'); to(253, 'CHICOTE');
    to(270, 'a floresta recolhe'); to(296, 'a luz volta');
    GAME.run(30); shot('depois: sem voltas ' + A.algWrap.join('/'));
  `,
  // de perto
  algaPerto: base + `
    const near = (A, z = 2.2, n = 1, bits = 0) => { for (let i = 0; i < n; i++) { Camera.over = { x: A.x + A.face * 10, y: A.y - 130, z, w: 1 }; GAME.run(1, typeof bits === 'function' ? bits(i) : bits); } };
    let [A] = reset(380);
    near(A, 2.6, 50); shot('guarda: o nó de hastes e a cabeleira');
    near(A, 2.4, 14, IN.RIGHT); shot('andando: os pés de raiz');
    [A] = reset(200); near(A, 2.2, 1, IN.LIGHT); near(A, 2.2, 5); shot('fita curta');
    [A] = reset(200); near(A, 2.0, 1, IN.HEAVY); near(A, 2.0, 10); shot('a haste enverga');
    [A] = reset(200); near(A, 2.0, 1, IN.HEAVY); near(A, 2.0, 14); shot('haste pesada');
    { const [P, Q] = reset(200); enrola(P, 3, 2, 1); for (let i = 0; i < 40; i++) { Camera.over = { x: Q.x, y: -110, z: 2.4, w: 1 }; GAME.run(1); } shot('as voltas no corpo dele'); }
    [A] = reset(380); A.meter = 100; near(A, 2.2, 40); shot('barra cheia');
  `,
  // vinte segundos parada, um quadro por segundo: balanço, troca de apoio e os gestos soltos
  algaParado: base + `
    const [A] = reset(560);
    for (let s = 1; s <= 20; s++) { for (let i = 0; i < 60; i++) { Camera.over = { x: A.x, y: -130, z: 2.2, w: 1 }; GAME.run(1); } shot('parada ' + s + 's [' + (A.anim || A.st) + ']'); }
  `,
  // apanhando na cabeça, na barriga e na perna, bloqueando, quicando e na parede
  algaReacao: base + `
    let A, B;
    const leva = (bitsB, n, nome, dist = 150, pre) => { [A, B] = reset(dist); if (pre) pre(A, B); for (let i = 0; i < n; i++) { Camera.over = { x: A.x, y: -130, z: 1.6, w: 1 }; GAME.run(1, 0, i === 0 ? bitsB : 0); } shot(nome); };
    leva(IN.HEAVY | IN.UP, 14, 'na cabeça');
    leva(IN.HEAVY, 16, 'na barriga: dobra como haste');
    leva(IN.KICK | IN.DOWN, 12, 'na perna');
    [A, B] = reset(150); for (let i = 0; i < 18; i++) { Camera.over = { x: A.x, y: -130, z: 1.6, w: 1 }; GAME.run(1, IN.BLOCK, i === 12 ? IN.HEAVY : 0); } shot('bloqueando');
    leva(IN.KICK | IN.DOWN, 30, 'quicando', 150, (A, B) => { void A; B.meter = 0; });
    leva(IN.HEAVY | IN.RIGHT, 26, 'na parede', 150, (A, B) => { const lim = ARENA.half - ARENA.wallPad; A.x = lim - 40; B.x = A.x - 150; A.face = -1; B.face = 1; });
  `,
  // luta de verdade com a IA
  algaLutas: `
    for (const b of ['tide', 'monk', 'destiny', 'storm']) {
      GAME.start({ p1: 'alga', p2: b, stage: 'temple', cpu: ['aggressive', 'chaotic'], skipIntro: true, seed: b.length * 7 + 3 });
      GAME.G.M.fighters[0].meter = 100;
      for (let k = 0; k < 2; k++) { GAME.frames(300); shot('sargaça x ' + b + ' t' + (k + 1)); }
    }
  `,
  // silhueta em fundo claro e pequena (30%)
  algaClaro: base + `
    let [A, B] = reset(300, 'monk', 'temple');
    GAME.run(30); shot('guarda');
    [A, B] = reset(240, 'monk', 'temple'); GAME.run(1, IN.SPECIAL); GAME.run(12); shot('fita longa');
    [A, B] = reset(160, 'monk', 'temple'); GAME.run(1, IN.HEAVY | IN.RIGHT); GAME.run(14); shot('lança de kelp');
  `,
  // a tela de seleção de verdade com o cartão dela (ela entra no elenco só na integração: aqui troca o último cartão)
  algaSelecao: `
    const last = ROSTER_ORDER.length - 1, keep = ROSTER_ORDER[last];
    if (!ROSTER_ORDER.includes('alga')) ROSTER_ORDER[last] = 'alga';
    GAME.screen('select', { mode: 'cpu' }); GAME.frames(90);
    SelectScreen.cursor[0] = ROSTER_ORDER.indexOf('alga'); GAME.frames(150);
    shot('seleção: ' + CHARS.alga.name + ' · motor ' + CHARS.alga.engine);
    GAME.frames(120); shot('seleção: a prévia dos golpes');
    ROSTER_ORDER[last] = keep;
  `,
  // nos três momentos do Relógio da Alvorada (noite, aurora, dia), no cenário de casa dela quando ele existir
  algaRelogio: `
    // sem o recife pronto, três cenários antigos fazem as vezes de noite (Beco do Pacto: noite, neblina e chuva, o mais
    // escuro do elenco; o Mar da Serenidade tem chão claro e não testa o escuro), aurora (Necrópole Dourada) e dia (Templo
    // Nevado): o que se confere é a silhueta dela no escuro, na luz quente e no claro. Com o recife pronto, refazer
    const real = typeof STAGES !== 'undefined' && STAGES.recife && STAGES.recife.art;
    const proxy = { noite: 'beco', aurora: 'necropole', dia: 'temple' };
    for (const [round, timer, nome] of [[1, ROUND_TIME, 'noite'], [2, ROUND_TIME * 0.5, 'aurora'], [3, 600, 'dia']]) {
      const st = real ? 'recife' : proxy[nome];
      GAME.start({ p1: 'alga', p2: 'tide', stage: st, cpu: [null, null], skipIntro: true, seed: 3 });
      const M = GAME.G.M, [A, B] = M.fighters; A.x = -150; B.x = 150; M.round = round; M.timer = timer;
      // a luz da hora, enquanto o recife não pinta a sua: a cor do Relógio (Alvorada.tint) por cima do cenário antigo, e a
      // noite escurecida (luz de lua: 0,45 a 0,8 do claro), para a silhueta ser conferida no escuro de verdade
      if (!real && typeof Kairos !== 'undefined' && typeof Alvorada !== 'undefined') {
        const kk = { noite: 0, aurora: 0.5, dia: 1 }[nome], t = Alvorada.tint(kk), dim = nome === 'noite' ? 0.62 : 1;
        Kairos.grade({ sat: nome === 'noite' ? 0.7 : 1, tint: t.map(v => (v / 255) * dim / Math.max(...t.map(u => u / 255))), contrast: 1.05 }, 60, 1);
      }
      GAME.run(40); if (typeof HUD !== 'undefined' && HUD.ann) HUD.ann.length = 0; GAME.run(2); shot(st + ' · ' + nome);
      GAME.run(1, IN.SPECIAL); GAME.run(12); shot(st + ' · ' + nome + ': fita longa');
    }
  `,
  // uma partida em cada cenário novo com a regra ligada (os cenários são de outros agentes; sem eles, o templo com a regra)
  algaRegras: `
    for (const [st, rule] of [['conves', 'pvvList'], ['recife', 'pvvTide'], ['quebramar', 'pvvBreak']]) {
      const ok = typeof STAGES !== 'undefined' && STAGES[st] && STAGES[st].art;
      GAME.start({ p1: 'alga', p2: 'monk', stage: ok ? st : 'temple', cpu: ['aggressive', 'chaotic'], skipIntro: true, seed: 11 });
      const M = GAME.G.M;
      if (!M.ruleId) { M.ruleId = rule; M.ruleS = STAGE_RULES[rule].init(M); }
      GAME.frames(900); shot((ok ? st : 'temple') + ' + ' + rule + ' ' + JSON.stringify(M.fighters[0].algWrap));
    }
  `,
  // um golpe quadro a quadro: algaFilme:H:3
  algaFilme: (id = 'H', passo = '3', dist = '200', z = '1.35') => base + `
    const [A, B] = reset(${Number(dist)});
    const INP = ${INP};
    A.meter = 100;
    const fr = (bits) => { Camera.over = { x: (A.x + B.x) / 2, y: Math.min(-130, A.y - 110), z: ${Number(z)}, w: 1 }; GAME.run(1, bits); };
    fr(INP['${id}']);
    for (let i = 1; i <= 40; i++) { fr(0); if (i % ${Number(passo)} === 0) shot('${id} q' + i + ' [' + A.mv + ' ' + A.mf + ']'); }
  `,
  // um combo fluido inteiro: algaFluido:LCB:4
  algaFluido: (want = 'LC', passo = '4') => base + `
    const FIRST = ${FIRST};
    const [first, bit, dir] = FIRST['${want}'];
    const [A, B] = reset(100);
    let seen = 0;
    for (let i = 0; i < 260; i++) {
      Camera.over = { x: (A.x + B.x) / 2, y: Math.min(-120, (A.y + B.y) / 2 - 120), z: 1.1, w: 1 };
      const fwd = B.x >= A.x ? IN.RIGHT : IN.LEFT, back = fwd === IN.RIGHT ? IN.LEFT : IN.RIGHT;
      const d = dir === IN.RIGHT ? fwd : dir === IN.LEFT ? back : dir;
      GAME.run(1, A.mv === '${want}' ? 0 : d | (i % 3 === 0 ? bit : 0));
      if (A.mv === '${want}' && A.mf % ${Number(passo)} === 0 && A.mf !== seen) { seen = A.mf; shot('${want} ' + A.mf); }
      if (seen && A.mv !== '${want}') break;
    }
  `,
};
