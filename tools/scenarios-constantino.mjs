// Capturas do Constantino (refeito, motor 4.5; rival das capturas: tide, koi ou kane; casa: beco):
// node tools/shot.mjs trqVitrine / trqCordas / trqMov:<andar|correr|freada|ko|virar>:<passo> / trqPulo:<passo> / trqParado /
// trqGolpe:<id>:<passo>:<dist> / trqFluido:<combo>:<passo> / trqX / trqFrases / trqFrase:<id>:<passo> / trqMec / trqHud /
// trqCenas / trqSilhueta / trqSelecao / trqReacao / trqLutas. O genérico motor45:constantino:tide também serve.
const base = `
  const C = CHARS.constantino.moves;
  // xa e xb: posições pedidas, postas ANTES dos 14 quadros de assentar (mover depois esticava o pano)
  const reset = (dist, b = 'tide', st = 'beco', xa, xb) => { GAME.reset('constantino', b, st); const [A, B] = GAME.G.M.fighters; A.x = xa !== undefined ? xa : -dist / 2; B.x = xb !== undefined ? xb : dist / 2; A.face = 1; B.face = -1; GAME.run(1); for (const v of GAME.G.views) for (const cl of v.cloths || []) cl.ready = false; GAME.run(40); HUD.ann.length = 0; return [A, B]; };
  const perto = (A, z = 2.0, n = 1, bits = 0, dx = 40, dy = 130) => { for (let i = 0; i < n; i++) { Camera.over = { x: A.x + A.face * dx, y: A.y - dy, z, w: 1 }; GAME.run(1, typeof bits === 'function' ? bits(i) : bits); } };
  const meio = (A, B, z = 1.25, n = 1, a = 0, b = 0) => { for (let i = 0; i < n; i++) { Camera.over = { x: (A.x + B.x) / 2, y: Math.min(A.y, B.y) * 0.7 - 130, z, w: 1 }; GAME.run(1, typeof a === 'function' ? a(i) : a, typeof b === 'function' ? b(i) : b); } };
  const rotulo = A => { const l = CHARS.constantino.look.hudLabel(GAME.G.M, A, GAME.G.M.fighters[1]); return l ? l.text : ''; };
  const livre = A => ['idle', 'walk'].includes(A.st);
  // diz uma matéria (no ar, pula antes) e espera ele ficar livre
  const MAT = { IGNIS: IN.SPECIAL, SAL: IN.SPECIAL | IN.DOWN, FUMUS: IN.SPECIAL, AQUA: IN.SPECIAL | IN.DOWN };
  const ORD = { VADE: IN.SPECIAL | IN.RIGHT, SURGE: IN.SPECIAL | IN.UP, RETRO: IN.SPECIAL | IN.LEFT };
  const materia = (A, B, w, z = 1.15) => { if (w === 'FUMUS' || w === 'AQUA') { meio(A, B, z, 1, IN.UP); meio(A, B, z, 8); } meio(A, B, z, 1, MAT[w]); let k = 0; while (!livre(A) && k++ < 120) meio(A, B, z, 1); };
`;
const INP = `{ L1: IN.LIGHT, L2: IN.LIGHT, H: IN.HEAVY, HF: IN.HEAVY | IN.RIGHT, HU: IN.HEAVY | IN.UP, HB: IN.HEAVY | IN.LEFT, HD: IN.HEAVY | IN.DOWN, K: IN.KICK, KF: IN.KICK | IN.RIGHT, KU: IN.KICK | IN.UP, KD: IN.KICK | IN.DOWN, KB: IN.KICK | IN.LEFT, SN: IN.SPECIAL, SF: IN.SPECIAL | IN.RIGHT, SD: IN.SPECIAL | IN.DOWN, SU: IN.SPECIAL | IN.UP, SB: IN.SPECIAL | IN.LEFT, X: IN.SUPER, LF: IN.LIGHT | IN.RIGHT, LU: IN.LIGHT | IN.UP, LD: IN.LIGHT | IN.DOWN, LB: IN.LIGHT | IN.LEFT }`;
const FIRST = `{ LC: ['L1', IN.LIGHT, 0], LCF: ['LF', IN.LIGHT, IN.RIGHT], LCD: ['LD', IN.LIGHT, IN.DOWN], LCU: ['LU', IN.LIGHT, IN.UP], LCB: ['LB', IN.LIGHT, IN.LEFT], KC: ['K', IN.KICK, 0], KCF: ['KF', IN.KICK, IN.RIGHT], KCD: ['KD', IN.KICK, IN.DOWN], KCU: ['KU', IN.KICK, IN.UP], KCB: ['KB', IN.KICK, IN.LEFT] }`;
// frase: [matéria, ordem, distância]
const FRASES = `{ SIV: ['IGNIS', 'VADE', 420], SIS: ['IGNIS', 'SURGE', 380], SIR: ['IGNIS', 'RETRO', 300], SSV: ['SAL', 'VADE', 420], SSS: ['SAL', 'SURGE', 380], SSR: ['SAL', 'RETRO', 300],
  SFV: ['FUMUS', 'VADE', 460], SFS: ['FUMUS', 'SURGE', 460], SFR: ['FUMUS', 'RETRO', 420], SAV: ['AQUA', 'VADE', 480], SAS: ['AQUA', 'SURGE', 460], SAR: ['AQUA', 'RETRO', 420], SVR: ['VADE', 'RETRO', 110] }`;

export default {
  // a vitrine: o corpo inteiro de perto, andando, a palavra no ar com as setinhas e os golpes que mostram as peças
  trqVitrine: (foe = 'koi') => base + `
    let [A, B] = reset(700, '${foe}'); perto(A, 1.7, 50, 0, 30, 140); shot('guarda: sobretudo, gravata torta, cigarro, tufo loiro');
    [A, B] = reset(900, '${foe}', 'beco', -380, 520); perto(A, 1.7, 40, IN.RIGHT, 30, 140); shot('andando: preguiçoso (' + A.st + ')');
    [A, B] = reset(420, '${foe}'); perto(A, 1.5, 1, IN.SPECIAL); perto(A, 1.5, 9, 0, 40, 150); shot(C.SN.name + ': IGNIS (a tampa estala)');
    perto(A, 1.5, 30, 0, 40, 150); shot('a palavra no ar: ' + rotulo(A) + ' e as três setas');
    [A, B] = reset(200, '${foe}'); perto(A, 1.6, 1, IN.LIGHT); perto(A, 1.6, 5); shot(C.L1.name);
    [A, B] = reset(200, '${foe}'); perto(A, 1.5, 1, IN.HEAVY); perto(A, 1.5, 14); shot(C.H.name + ' (o isqueiro de latão)');
    [A, B] = reset(240, '${foe}'); perto(A, 1.5, 1, IN.SPECIAL | IN.UP); perto(A, 1.5, 11, 0, 40, 160); shot(C.SU.name);
    [A, B] = reset(500, '${foe}'); perto(A, 1.6, 1, IN.HEAVY | IN.DOWN); perto(A, 1.6, 30); shot(C.HD.name + ': as mãos em concha');
    [A, B] = reset(420, '${foe}'); A.trqLast = 'SAL'; perto(A, 1.1, 1, IN.HEAVY | IN.LEFT); perto(A, 1.1, 15, 0, 160, 140); shot(C.HB.name + ': os três fantasmas atravessam o rival');
  `,
  // as dez sequências contra a Iara (etapa 2 e três momentos do combo fluido)
  trqCordas: (foe = 'tide') => base + `
    const SETA = { F: '→', D: '↓', U: '↑', B: '←' };
    for (const first of ['L1', 'LF', 'LD', 'LU', 'LB', 'K', 'KF', 'KD', 'KU', 'KB']) {
      GAME.reset('constantino', '${foe}', 'beco');
      const [A, B] = GAME.G.M.fighters; A.x = -55; B.x = 55; A.face = 1; B.face = -1; GAME.run(2); HUD.ann.length = 0;
      const bit = first[0] === 'L' ? IN.LIGHT : IN.KICK, d = first.length > 1 && first !== 'L1' ? first[1] : '';
      const label = (d ? SETA[d] + ' ' : '') + (first[0] === 'L' ? 'leve' : 'chute');
      let shots = 0, last = null, t0 = 0;
      for (let i = 0; i < 220 && shots < 4; i++) {
        const fwd = B.x >= A.x ? IN.RIGHT : IN.LEFT, back = fwd === IN.RIGHT ? IN.LEFT : IN.RIGHT;
        const dir = d === 'F' ? fwd : d === 'B' ? back : d === 'U' ? IN.UP : d === 'D' ? IN.DOWN : 0;
        Camera.over = { x: (A.x + B.x) / 2, y: Math.min(-130, (A.y + B.y) / 2 - 120), z: 1.15, w: 1 };
        GAME.run(1, dir | (i % 3 === 0 && i < 150 ? bit : 0));
        if (A.mv !== last) { last = A.mv; t0 = i; }
        const k = i - t0, mv = A.mv && C[A.mv];
        if (!mv) continue;
        if (A.mv === STRING_NEXT[first] && k === 5) { shot(label + ' ×2: ' + mv.name); shots++; }
        if (A.mv === STRING_FIN[first] && [5, Math.round(mv.total * 0.45), Math.round(mv.total * 0.62)].includes(k)) { shot(label + ' ×3: ' + mv.name + ' (' + k + ')'); shots++; }
      }
      if (!shots) shot(label + ': sequência não saiu');
    }
  `,
  // filmes de movimento contra a Iara: trqMov:andar:2, :correr, :freada, :ko, :virar
  trqMov: (what = 'andar', every = '2', z = '1.5') => base + `
    const [A, B] = reset(900, 'tide', 'beco', ${what === 'ko' ? -60 : -380}, ${what === 'ko' ? 60 : 560});
    const E = ${Number(every)};
    const roll = (n, f, label) => { for (let i = 0; i < n; i++) { Camera.over = { x: A.x + 20, y: Math.min(-120, A.y * 0.6 - 120), z: ${Number(z)}, w: 1 }; GAME.run(1, f(i), 0); if (i % E === 0) shot(label + ' ' + i + ' [' + (A.anim || A.st) + ']'); } };
    if ('${what}' === 'andar') roll(48, () => IN.RIGHT, 'andar');
    if ('${what}' === 'correr') { GAME.run(1, IN.RIGHT); GAME.run(2); GAME.run(1, IN.RIGHT); roll(36, () => IN.RIGHT, 'correr'); }
    if ('${what}' === 'freada') { GAME.run(1, IN.RIGHT); GAME.run(2); GAME.run(1, IN.RIGHT); GAME.run(22, IN.RIGHT); roll(24, () => 0, 'freada'); }
    if ('${what}' === 'ko') { A.hp = 20; for (let i = 0; i < 72; i++) { Camera.over = { x: A.x - 40, y: Math.min(A.y, 0) * 0.6 - 130, z: 1.2, w: 1 }; GAME.run(1, 0, i === 0 ? IN.HEAVY | IN.LEFT : 0); if (i % E === 0) shot('ko ' + i + ' [' + A.st + ']'); } }
    if ('${what}' === 'virar') roll(40, i => (i < 20 ? IN.LEFT : IN.RIGHT), 'troca de lado');
  `,
  // o pulo até o pouso: um pulo simples inteiro e um pulo duplo inteiro, com a câmera seguindo
  trqPulo: (every = '4') => base + `
    const [A, B] = reset(900, 'tide', 'beco', -100, 560);
    const E = ${Number(every)};
    let k = 0;
    const roll = (n, f, label) => { for (let i = 0; i < n; i++, k++) { Camera.over = { x: A.x + 30, y: Math.min(A.y, 0) * 0.85 - 150, z: 1.0, w: 1 }; GAME.run(1, f(i)); if (k % E === 0) shot(label + ' ' + i + ' [' + A.anim + ' y' + Math.round(A.y) + ']'); } };
    roll(56, i => (i === 0 ? IN.UP : 0), 'pulo');
    roll(84, i => (i === 0 || i === 16 ? IN.UP : 0), 'duplo');
  `,
  // parado: 120 quadros (respiração, troca de apoio, um gesto)
  trqParado: base + `
    const [A] = reset(900, 'tide', 'beco', -300, 560);
    const v = GAME.G.views[0]; if (v.m45Idle) v.m45Idle.wait = 30;
    for (let i = 1; i <= 120; i++) { Camera.over = { x: A.x + 40, y: -140, z: 1.6, w: 1 }; GAME.run(1); if (i % 6 === 0) { const fid = v.m45Idle && v.m45Idle.fid; shot('parado q' + i + (fid ? ' [' + fid.f.anim + ']' : '')); } }
  `,
  // um golpe quadro a quadro: trqGolpe:H:3:200
  trqGolpe: (id = 'H', passo = '3', dist = '200', z = '1.3', n = '42') => base + `
    const [A, B] = reset(${Number(dist)});
    const INP = ${INP};
    A.meter = 100;
    const fr = bits => { Camera.over = { x: (A.x + B.x) / 2, y: Math.min(-130, A.y - 110), z: ${Number(z)}, w: 1 }; GAME.run(1, bits); };
    if (INP['${id}'] !== undefined) fr(INP['${id}']); else { if ('${id}'[0] === 'J') { A.y = -260; A.vy = -200; A.st = 'air'; A.jumps = 1; A.anim = 'fall'; A.aseq++; } startMove(GAME.G.M, A, '${id}', 0); }
    for (let i = 1; i <= ${Number(n)}; i++) { fr(0); if (i % ${Number(passo)} === 0) shot('${id} q' + i + ' [' + (A.mv || A.st) + ' ' + A.mf + ']'); }
  `,
  // um combo fluido inteiro: trqFluido:KCU:4
  trqFluido: (want = 'LC', passo = '4', foe = 'tide') => base + `
    const FIRST = ${FIRST};
    const [first, bit, dir] = FIRST['${want}'];
    const [A, B] = reset(110, '${foe}');
    let seen = 0;
    for (let i = 0; i < 280; i++) {
      Camera.over = { x: (A.x + B.x) / 2, y: Math.min(-130, (A.y + B.y) / 2 - 120), z: 1.05, w: 1 };
      const fwd = B.x >= A.x ? IN.RIGHT : IN.LEFT, back = fwd === IN.RIGHT ? IN.LEFT : IN.RIGHT;
      const d = dir === IN.RIGHT ? fwd : dir === IN.LEFT ? back : dir;
      GAME.run(1, A.mv === '${want}' ? 0 : d | (i % 3 === 0 ? bit : 0));
      if (A.mv === '${want}') { if (A.mf % ${Number(passo)} === 0) shot('${want} q' + A.mf + ' · ' + C['${want}'].name); seen = 1; }
      else if (seen && A.st !== 'attack') { GAME.run(8); shot('depois: a palavra no ar (' + rotulo(A) + ')'); break; }
    }
    if (!seen) shot('${want}: não saiu');
  `,
  // as 13 frases, cada uma num quadro que mostra a forma
  trqFrases: (foe = 'tide') => base + `
    const FR = ${FRASES};
    for (const id in FR) {
      const [m, o, dist] = FR[id];
      let [A, B] = reset(dist, '${foe}'); B.hp = B.hpMax = 5000;
      if (id === 'SSR') { B.x = A.x + 200; }
      if (m === 'VADE') { meio(A, B, 1.1, 1, ORD.VADE); let k = 0; while (!livre(A) && k++ < 80) meio(A, B, 1.1, 1); }
      else materia(A, B, m, 1.0);
      meio(A, B, 1.0, 1, ORD[o]);
      const mv = C[id], at = id === 'SVR' ? 30 : id === 'SSR' ? 34 : mv.s + (PROJ[(mv.proj || [[0, '']])[0][1]] && PROJ[mv.proj[0][1]].warn ? PROJ[mv.proj[0][1]].warn + 4 : 10);
      let k = 0;
      while (k++ < at) meio(A, B, 1.0, 1, 0, id === 'SSR' && k > 14 ? IN.RIGHT : 0);
      shot(m + ' › ' + o + ': ' + mv.name + (A.mv === id || k ? '' : ' (não saiu)'));
    }
  `,
  // uma frase quadro a quadro: trqFrase:SIS:4
  trqFrase: (id = 'SIS', passo = '4', foe = 'tide') => base + `
    const FR = ${FRASES};
    const [m, o, dist] = FR['${id}'];
    let [A, B] = reset(dist, '${foe}'); B.hp = B.hpMax = 5000;
    if (m === 'VADE') { meio(A, B, 1.1, 1, ORD.VADE); let k = 0; while (!livre(A) && k++ < 80) meio(A, B, 1.1, 1); } else materia(A, B, m, 1.0);
    meio(A, B, 1.0, 1, ORD[o]);
    for (let i = 1; i <= 56; i++) { meio(A, B, 1.0, 1, 0, '${id}' === 'SSR' && i > 14 ? IN.RIGHT : 0); if (i % ${Number(passo)} === 0) shot('${id} q' + i + ' [' + (A.mv || A.st) + ']'); }
  `,
  // supremo: Recibo Trocado
  trqX: (foe = 'tide') => base + `
    let [A, B] = reset(200, '${foe}'); A.meter = 100; A.trqGrim = 0b101101; GAME.run(10);
    GAME.run(1, IN.SUPER); GAME.run(9); shot('o aperto de mão');
    for (let i = 0; i < 60; i++) { GAME.run(1); if (GAME.G.M.cine) break; }
    const G = GAME.G;
    const to = (f, nome) => { let k = 0; while (G.M.cine && G.M.cine.f < f && k++ < 400) { Supreme.camera(G); GAME.run(1); } Supreme.camera(G); shot(nome + ' ' + (G.M.cine ? G.M.cine.f : 'fim')); };
    to(14, 'a palma do rival brilha'); to(32, 'a brasa risca três círculos'); to(60, 'os três sobem e apontam'); to(78, 'o caderninho: quem assinou foi o rival');
    to(92, 'a garra do Cão'); to(112, 'o livro do Agiota'); to(132, 'as três bocas'); to(152, 'a cinza da Viúva'); to(184, 'ele acende outro');
    to(202, 'os três agarram o rival'); to(246, 'para dentro dos círculos'); to(254, 'o chão fecha'); to(284, 'a página queima'); to(300, 'fim');
    GAME.run(30); shot('depois: ' + rotulo(A) + ' · vida ' + B.hp);
  `,
  // a mecânica: a marca e a volta, Cadê o Fogo?, Outro Cigarro, a linha de sal e a frase que acerta
  trqMec: (foe = 'kane') => base + `
    let [A, B] = reset(150, '${foe}'); meio(A, B, 1.2, 1, IN.SPECIAL | IN.LEFT); meio(A, B, 1.2, 12); shot('RETRO: a marca no peito (' + rotulo(A) + ')');
    meio(A, B, 1.2, 14); meio(A, B, 1.2, 1, 0, IN.HEAVY); let k = 0; while (k++ < 40 && !GAME.G.M.events.some(e => e.type === 'trqVolta')) meio(A, B, 1.2, 1); meio(A, B, 1.2, 2); shot('quem bate, leva: o golpe voltou');
    [A, B] = reset(300, '${foe}'); A.trqCig = 4; meio(A, B, 1.3, 1, IN.SPECIAL); meio(A, B, 1.3, 14); shot('Cadê o Fogo? (cigarro ' + A.trqCig + ')');
    [A, B] = reset(500, '${foe}'); A.trqCig = 10; meio(A, B, 1.2, 1, IN.HEAVY | IN.DOWN); meio(A, B, 1.2, 10); shot('Outro Cigarro: a bituca voa');
    meio(A, B, 1.2, 26); shot('acendeu: ' + rotulo(A));
    [A, B] = reset(600, '${foe}'); materia(A, B, 'SAL', 0.9); meio(A, B, 0.9, 1, ORD.VADE); meio(A, B, 0.9, 30); shot('Risco de Sal: a linha (tiro do rival morre)');
    [A, B] = reset(360, '${foe}'); materia(A, B, 'IGNIS', 1.0); meio(A, B, 1.0, 1, ORD.SURGE); meio(A, B, 1.0, 30); shot('Fogo por Baixo: ' + rotulo(A));
  `,
  // o HUD de perto: cigarro cheio, a palavra no ar, a frase no caderninho, a bituca e apagado
  trqHud: base + `
    const zoom = () => { Camera.over = null; };
    let [A, B] = reset(400); zoom(); GAME.run(20); shot('HUD: ' + rotulo(A));
    A.trqWord = 'IGNIS'; A.trqWordT = 50; A.trqWordAt = GAME.G.M.frame; GAME.run(2); shot('HUD: a palavra no ar com o pavio');
    A.trqLabel = 'FOGO POR BAIXO'; A.trqLabelT = 40; GAME.run(2); shot('HUD: o caderninho (a frase que acertou)');
    A.trqWord = ''; A.trqWordT = 0; A.trqCig = 12; GAME.run(2); shot('HUD: bituca');
    A.trqLit = 0; A.trqCig = 0; GAME.run(30); shot('HUD: apagado (a mão vai para o bolso)');
  `,
  // apanhando, defendendo, lançado e caído
  trqReacao: (foe = 'tide') => base + `
    let A, B;
    const leva = (bitsB, n, nome, dist = 130, pre) => { [A, B] = reset(dist, '${foe}'); if (pre) pre(A, B); for (let i = 0; i < n; i++) { Camera.over = { x: A.x + 20, y: Math.min(A.y, 0) - 130, z: 1.5, w: 1 }; GAME.run(1, pre ? IN.BLOCK : 0, i === 0 ? bitsB : 0); } shot(nome); };
    leva(IN.HEAVY, 16, 'apanhando (pesado)');
    leva(IN.KICK | IN.DOWN, 12, 'apanhando (baixo)');
    leva(IN.LIGHT, 8, 'defendendo', 130, () => {});
    leva(IN.HEAVY | IN.UP, 14, 'lançado');
    leva(IN.KICK | IN.DOWN, 40, 'caído');
  `,
  // entrada e vitória
  trqCenas: base + `
    let [A, B] = reset(520); go(A, 'intro'); for (const f of [8, 30, 54, 60, 74, 96, 120]) { while (A.af < f) perto(A, 1.5, 1, 0, 0, 140); shot('entrada ' + f); }
    [A, B] = reset(520); go(A, 'victory'); for (const f of [18, 36, 60, 80, 100, 128]) { while (A.af < f) perto(A, 1.5, 1, 0, 30, 140); shot('vitória ' + f); }
  `,
  // silhueta a 30%: no beco e na lava, ao lado do Samael
  trqSilhueta: base + `
    for (const st of ['beco', 'lava']) {
      let [A, B] = reset(260, st === 'lava' ? 'tide' : 'tide', st); perto(A, 1.4, 40, 0, 60); shot(st + ': guarda');
      Camera.over = { x: A.x + 100, y: -110, z: 0.42, w: 1 }; GAME.run(10); shot(st + ': de longe (30%)');
    }
    GAME.reset('constantino', 'samael', 'lava'); const [A, B] = GAME.G.M.fighters; A.x = -110; B.x = 110; GAME.run(30); HUD.ann.length = 0;
    Camera.over = { x: 0, y: -110, z: 0.42, w: 1 }; GAME.run(4); shot('ao lado do Samael (30%)');
    Camera.over = { x: 0, y: -130, z: 1.0, w: 1 }; GAME.run(2); shot('ao lado do Samael');
  `,
  trqSelecao: `
    GAME.screen('select', { mode: 'cpu' }); GAME.frames(60);
    SelectScreen.cursor[0] = ROSTER_ORDER.indexOf('constantino'); GAME.frames(150);
    shot('seleção: ' + CHARS.constantino.name + ' · motor ' + CHARS.constantino.engine);
    GAME.frames(240); shot('seleção: o boneco parado');
  `,
  trqLutas: `
    for (const [b, st] of [['tide', 'beco'], ['koi', 'beco'], ['kane', 'lava']]) {
      GAME.start({ p1: 'constantino', p2: b, stage: st, cpu: ['aggressive', 'chaotic'], skipIntro: true, seed: b.length * 7 + 3 });
      for (let k = 0; k < 3; k++) { GAME.frames(260); const A = GAME.G.M.fighters[0]; shot('constantino x ' + b + ' t' + (k + 1) + ' · ' + (CHARS.constantino.look.hudLabel(GAME.G.M, A, GAME.G.M.fighters[1]) || {}).text); }
    }
  `,
};
