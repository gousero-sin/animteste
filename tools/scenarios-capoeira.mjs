// Capturas do Mestre da Ginga (motor 4.5). Rival das capturas: só tide, koi ou kane.
//   node tools/shot.mjs capoeira | capoeira2 | gngLeitura | gngX | gngVizinhos | gngVitoria
//   node tools/shot.mjs gngFilme:<parado|andar|tras|correr|pulo|ko|dash|bdash|freada|bloqueio>:<passo>[:zoom]
//   node tools/shot.mjs gngGolpe:<id>:<passo>[:dist:zoom]     (um golpe quadro a quadro)
//   node tools/shot.mjs gngFluido:<combo>:<passo>             (um combo fluido quadro a quadro)
const base = `
  const C = CHARS.capoeira.moves;
  const reset = (dist, b = 'koi', st = 'temple') => { GAME.reset('capoeira', b, st); const [A, B] = GAME.G.M.fighters; A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1; GAME.run(14); HUD.ann.length = 0; return [A, B]; };
  const perto = (A, z = 2, n = 1, a = 0, b = 0, dy = 100) => { for (let i = 0; i < n; i++) { Camera.over = { x: A.x + A.face * 10, y: A.y - dy, z, w: 1 }; GAME.run(1, typeof a === 'function' ? a(i) : a, typeof b === 'function' ? b(i) : b); } };
`;
const INP = `{ L1: IN.LIGHT, H: IN.HEAVY, HF: IN.HEAVY | IN.RIGHT, HU: IN.HEAVY | IN.UP, HB: IN.HEAVY | IN.LEFT, HD: IN.HEAVY | IN.DOWN, K: IN.KICK, KF: IN.KICK | IN.RIGHT, KU: IN.KICK | IN.UP, KD: IN.KICK | IN.DOWN, KB: IN.KICK | IN.LEFT,
  LF: IN.LIGHT | IN.RIGHT, LU: IN.LIGHT | IN.UP, LD: IN.LIGHT | IN.DOWN, LB: IN.LIGHT | IN.LEFT, SN: IN.SPECIAL, SF: IN.SPECIAL | IN.RIGHT, SD: IN.SPECIAL | IN.DOWN, SU: IN.SPECIAL | IN.UP, SB: IN.SPECIAL | IN.LEFT, X: IN.SUPER }`;
const FIRST = `{ LC: ['L1', IN.LIGHT, 0], LCF: ['LF', IN.LIGHT, IN.RIGHT], LCD: ['LD', IN.LIGHT, IN.DOWN], LCU: ['LU', IN.LIGHT, IN.UP], LCB: ['LB', IN.LIGHT, IN.LEFT], KC: ['K', IN.KICK, 0], KCF: ['KF', IN.KICK, IN.RIGHT], KCD: ['KD', IN.KICK, IN.DOWN], KCU: ['KU', IN.KICK, IN.UP], KCB: ['KB', IN.KICK, IN.LEFT] }`;

export default {
  // visual, locomoção e golpes de base
  capoeira: base + `
    let [A, B] = reset(380);
    GAME.run(8); shot('ginga: base A');
    GAME.run(18); shot('ginga: o meio do passo');
    GAME.run(14); shot('ginga: base B');
    GAME.run(14, IN.RIGHT); shot('andando');
    [A, B] = reset(560); GAME.run(1, IN.RIGHT); GAME.run(2); GAME.run(1, IN.RIGHT); GAME.run(6, IN.RIGHT); shot('dash: aú');
    GAME.run(16, IN.RIGHT); shot('correndo');
    [A, B] = reset(340); GAME.run(1, IN.UP); GAME.run(8); shot('pulo: subida');
    GAME.run(12); shot('pulo: ápice');
    GAME.run(14); shot('pulo: queda');
    const golpe = (bits, n, nome, dist = 150) => { [A, B] = reset(dist); GAME.run(1, bits); GAME.run(n); shot(nome); };
    golpe(IN.LIGHT, 6, 'leve: ' + C.L1.name);
    [A, B] = reset(150); GAME.run(1, IN.LIGHT); GAME.run(8); GAME.run(1, IN.LIGHT); GAME.run(7); shot('leve › leve: ' + C.L2.name);
    golpe(IN.HEAVY, 9, 'pesado: as mãos no chão', 170);
    golpe(IN.HEAVY, 14, 'pesado: ' + C.H.name, 170);
    golpe(IN.HEAVY | IN.RIGHT, 12, '→ pesado: ' + C.HF.name, 240);
    golpe(IN.HEAVY | IN.UP, 11, '↑ pesado: ' + C.HU.name);
    golpe(IN.KICK, 7, 'chute: ' + C.K.name);
    golpe(IN.KICK | IN.DOWN, 9, '↓ chute: ' + C.KD.name);
    [A, B] = reset(130); GAME.run(1, 0, IN.HEAVY); GAME.run(18); shot('apanhando');
    [A, B] = reset(160); GAME.run(30, IN.BLOCK); shot('bloqueio: a ginga para');
  `,
  // especiais, direcionais e aéreos
  capoeira2: base + `
    let A, B;
    const esp = (bits, n, nome, dist = 170, b = 0) => { [A, B] = reset(dist); GAME.run(1, bits, b); GAME.run(n, 0, b); shot(nome); };
    esp(IN.SPECIAL, 9, C.SN.name + ': a ameaça');
    esp(IN.SPECIAL, 18, C.SN.name + ': livre, a queixada');
    esp(IN.SPECIAL | IN.RIGHT, 10, C.SF.name + ': a ameaça', 300);
    esp(IN.SPECIAL | IN.RIGHT, 17, C.SF.name + ': livre, o aú batido', 300);
    esp(IN.SPECIAL | IN.DOWN, 8, C.SD.name, 150);
    esp(IN.SPECIAL | IN.DOWN, 19, C.SD.name + ': a rasteira', 150);
    esp(IN.SPECIAL | IN.UP, 8, C.SU.name + ': a primeira perna', 110);
    esp(IN.SPECIAL | IN.UP, 12, C.SU.name + ': a hélice', 110);
    esp(IN.SPECIAL | IN.LEFT, 9, C.SB.name, 300);
    esp(IN.HEAVY | IN.DOWN, 30, C.HD.name, 260);
    esp(IN.HEAVY | IN.LEFT, 12, C.HB.name + ': a ameaça', 170);
    esp(IN.HEAVY | IN.LEFT, 21, C.HB.name + ': livre', 170);
    esp(IN.LIGHT | IN.RIGHT, 9, C.LF.name); esp(IN.LIGHT | IN.UP, 8, C.LU.name, 130); esp(IN.LIGHT | IN.DOWN, 7, C.LD.name, 130); esp(IN.LIGHT | IN.LEFT, 6, C.LB.name, 130);
    esp(IN.KICK | IN.RIGHT, 10, C.KF.name, 200); esp(IN.KICK | IN.UP, 9, C.KU.name, 150); esp(IN.KICK | IN.LEFT, 11, C.KB.name, 170);
    const ar = (bits, t, n, nome) => { [A, B] = reset(140); GAME.run(1, IN.UP); GAME.run(t); GAME.run(1, bits); GAME.run(n); shot('no ar: ' + nome); };
    ar(IN.LIGHT, 30, 6, C.JL.name); ar(IN.KICK, 30, 7, C.JK.name); ar(IN.HEAVY, 26, 10, C.JH.name); ar(IN.SPECIAL, 24, 14, C.JS.name);
    ar(IN.LIGHT | IN.DOWN, 24, 8, C.JLD.name); ar(IN.KICK | IN.DOWN, 20, 10, C.JKD.name); ar(IN.HEAVY | IN.DOWN, 20, 11, C.JHD.name); ar(IN.SPECIAL | IN.DOWN, 18, 10, C.JSD.name);
  `,
  // as quatro leituras de cada pergunta, com o HUD
  gngLeitura: base + `
    let A, B;
    const le = (id, bits, dist, nome, b, n) => { [A, B] = reset(dist); GAME.run(1, bits, typeof b === 'function' ? b(0) : b); for (let i = 1; i <= n; i++) GAME.run(1, 0, typeof b === 'function' ? b(i) : b); shot(C[id].name + ' · ' + nome + ' → ' + (A.mv ? C[A.mv].name : '—') + ' (' + Math.round(A.gngMal) + ')'); };
    for (const [id, bits, dist] of [['SN', IN.SPECIAL, 110], ['SF', IN.SPECIAL | IN.RIGHT, 250], ['HB', IN.HEAVY | IN.LEFT, 110]]) {
      const ask = C[id].gngAsk;
      le(id, bits, dist, 'guarda fechada', IN.BLOCK, ask + 9);
      le(id, bits, dist, 'golpe solto', i => (i === 3 ? IN.HEAVY : 0), ask + 6);
      le(id, bits, dist, 'golpe solto: o contragolpe', i => (i === 3 ? IN.HEAVY : 0), ask + 13);
      le(id, bits, dist, 'livre', 0, C[id].s + 1);
    }
    [A, B] = reset(120); A.gngMal = 95; GAME.run(1, IN.SPECIAL, IN.BLOCK); GAME.run(20, 0, IN.BLOCK); shot('Mandinga (95): ' + (A.mv ? C[A.mv].name : '—') + ' (' + Math.round(A.gngMal) + ')');
    [A, B] = reset(120); GAME.run(1, IN.SPECIAL | IN.DOWN, IN.HEAVY); let q = 0; while (A.gngEsqAt !== A.mvAt && q++ < 16) GAME.run(1); GAME.run(2); shot('Negativa: esquivou (' + Math.round(A.gngMal) + ')');
  `,
  // supremo: a cabeçada e a cena
  gngX: base + `
    let [A, B] = reset(150); A.meter = 100; A.gngMal = 70;
    GAME.run(1, IN.SUPER); GAME.run(13); shot('supremo: a cabeçada');
    let k = 0; while (!GAME.G.M.cine && k++ < 120) GAME.run(1);
    for (const f of [6, 24, 34, 48, 61, 77, 98, 118, 139, 165, 190, 218, 227, 236, 270, 296]) { while (GAME.G.M.cine && GAME.G.M.cine.f < f) GAME.run(1); shot('roda ' + f + ' · rival ' + Math.round(B.hp)); }
  `,
  // um movimento quadro a quadro (parado: 120 quadros)
  gngFilme: (what = 'parado', every = '4', zoom = '1.7') => base + `
    const E = ${Number(every)}, Z = ${Number(zoom)};
    const [A, B] = reset(${what === 'ko' || what === 'bloqueio' ? 110 : 620}, 'koi');
    if ('${what}' !== 'ko') { B.x = A.x + ${what === 'bloqueio' ? 110 : 620}; }
    const roll = (n, a, b, label) => { for (let i = 0; i < n; i++) { perto(A, Z, 1, typeof a === 'function' ? a(i) : a, typeof b === 'function' ? b(i) : b, 96); if (i % E === 0) shot(label + ' ' + i); } };
    if ('${what}' === 'parado') roll(120, 0, 0, 'parado');
    if ('${what}' === 'andar') roll(48, IN.RIGHT, 0, 'andar');
    if ('${what}' === 'tras') roll(48, IN.LEFT, 0, 'para trás');
    if ('${what}' === 'correr') { perto(A, Z, 1, IN.RIGHT); perto(A, Z, 2); perto(A, Z, 1, IN.RIGHT); roll(48, IN.RIGHT, 0, 'correr'); }
    if ('${what}' === 'freada') { perto(A, Z, 1, IN.RIGHT); perto(A, Z, 2); perto(A, Z, 1, IN.RIGHT); perto(A, Z, 26, IN.RIGHT); roll(24, 0, 0, 'freada'); }
    if ('${what}' === 'dash') { perto(A, Z, 1, IN.RIGHT); perto(A, Z, 2); roll(24, i => (i === 0 ? IN.RIGHT : 0), 0, 'aú'); }
    if ('${what}' === 'bdash') { perto(A, Z, 1, IN.LEFT); perto(A, Z, 2); roll(24, i => (i === 0 ? IN.LEFT : 0), 0, 'macaco'); }
    if ('${what}' === 'pulo') roll(96, i => (i === 0 || i === 20 ? IN.UP : 0), 0, 'pulo');
    if ('${what}' === 'ko') { A.hp = 20; roll(72, 0, i => (i === 0 ? IN.HEAVY : 0), 'ko'); }
    if ('${what}' === 'bloqueio') roll(40, IN.BLOCK, i => (i === 6 ? IN.LIGHT : 0), 'bloqueio');
  `,
  gngGolpe: (id = 'H', every = '2', dist = '150', zoom = '1.7') => base + `
    const INP = ${INP};
    const [A, B] = reset(${Number(dist)});
    const mv = C['${id}'], E = ${Number(every)};
    if (mv.air) { perto(A, ${Number(zoom)}, 1, IN.UP, 0, 150); perto(A, ${Number(zoom)}, 22, 0, 0, 150); }
    const bits = mv.air ? (('${id}'.endsWith('D') ? IN.DOWN : 0) | ({ L: IN.LIGHT, K: IN.KICK, H: IN.HEAVY, S: IN.SPECIAL })['${id}'[1]]) : INP['${id}'];
    for (let i = 0; i <= mv.total + 6; i++) { perto(A, ${Number(zoom)}, 1, i === 0 ? bits : 0, 0, mv.air ? 150 : 96); if (i % E === 0) shot('${id} ' + (A.mv || '-') + ' ' + A.mf); }
  `,
  gngFluido: (id = 'LC', every = '4', zoom = '1.25') => base + `
    const FIRST = ${FIRST};
    const [first, bit, dir] = FIRST['${id}'];
    const [A, B] = reset(100, 'koi'); B.hp = B.hpMax = 4000;
    let seen = -1, shots = 0;
    for (let i = 0; i < 260 && shots < 24; i++) {
      const fwd = B.x >= A.x ? IN.RIGHT : IN.LEFT, back = fwd === IN.RIGHT ? IN.LEFT : IN.RIGHT;
      const d = dir === IN.RIGHT ? fwd : dir === IN.LEFT ? back : dir;
      Camera.over = { x: (A.x + B.x) / 2, y: -140, z: ${Number(zoom)}, w: 1 };
      GAME.run(1, d | (i % 3 === 0 && seen < 0 ? bit : 0));
      if (A.mv === '${id}' && seen < 0) seen = i;
      if (seen >= 0 && (i - seen) % ${Number(every)} === 0 && (A.mv === '${id}' || i - seen < C['${id}'].total + 8)) { shot('${id} ' + (i - seen) + ' · ' + Math.round(4000 - B.hp)); shots++; }
    }
    if (seen < 0) shot('${id}: não saiu');
  `,
  // a vitrine a 30% ao lado dos vizinhos (silhueta): Velho do Jarro, Koi, Ninja
  gngVizinhos: `
    for (const id of ['capoeira', 'zui', 'koi', 'ninja']) {
      if (!CHARS[id]) continue;
      GAME.reset(id, 'tide', 'temple'); const [A, B] = GAME.G.M.fighters; A.x = -150; B.x = 520; GAME.run(60); HUD.ann.length = 0;
      Camera.over = { x: A.x + 60, y: -110, z: 1.0, w: 1 }; GAME.run(1); shot(CHARS[id].name + ' · parado');
      GAME.run(14, IN.RIGHT); Camera.over = { x: A.x + 60, y: -110, z: 1.0, w: 1 }; GAME.run(1, IN.RIGHT); shot(CHARS[id].name + ' · andando');
    }
  `,
  // de muito perto, parado: a câmera numa altura (dy acima do chão) e num zoom; um quadro a cada `every` (detalhe dos pés,
  // da calça e do cordão)
  gngDetalhe: (dy = '30', zoom = '4', every = '16', n = '64', cls = 'capoeira') => base + `
    GAME.reset('${cls}', '${cls === 'koi' ? 'tide' : 'koi'}', 'temple');
    const [A, B] = GAME.G.M.fighters; A.x = -310; B.x = 310; A.face = 1; B.face = -1; GAME.run(14); HUD.ann.length = 0;
    for (let i = 0; i < ${Number(n)}; i++) { Camera.over = { x: A.x + A.face * 6, y: A.y - ${Number(dy)}, z: ${Number(zoom)}, w: 1 }; GAME.run(1); if (i % ${Number(every)} === 0) shot('detalhe ' + i + ' · ' + A.anim + ' ' + A.af); }
  `,
  gngVitoria: base + `
    const [A, B] = reset(160); B.hp = 10;
    GAME.run(1, IN.HEAVY | IN.RIGHT); let k = 0; while (GAME.G.M.phase === 'fight' && k++ < 200) GAME.run(1);
    for (const n of [90, 20, 14, 14, 14, 16, 16, 20]) { perto(A, 1.7, n); shot('vitória ' + A.anim + ' ' + A.af); }
  `,
};
