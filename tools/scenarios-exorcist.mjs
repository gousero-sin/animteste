// Capturas do Monge Exorcista, motor 4.5 (node tools/shot.mjs xrcVitrine / xrcCordas / xrcMov:<o quê>:<passo> / xrcPulo /
// xrcGolpe:<id>:<passo>:<dist> / xrcFluido:<combo>:<passo> / xrcX:<passo> / xrcMec / xrcLuz / xrcHud / xrcEntrada / xrcMotor45 /
// xrcSilhueta / xrcTeto:<rival> / xrcEsp). Rival: tide, koi ou kane (os outros clássicos estão em obra).
const base = `
  const C = CHARS.exorcist.moves;
  const reset = (dist, b = 'tide', st = 'temple') => { GAME.reset('exorcist', b, st); const [A, B] = GAME.G.M.fighters; A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1; GAME.run(14); HUD.ann.length = 0; return [A, B]; };
  const perto = (A, z = 2.2, n = 1, bits = 0, ox = 40) => { for (let i = 0; i < n; i++) { Camera.over = { x: A.x + A.face * ox, y: A.y - 120, z, w: 1 }; GAME.run(1, typeof bits === 'function' ? bits(i) : bits); } };
  const meio = (A, B, z = 1.2, n = 1, bits = 0, b2 = 0) => { for (let i = 0; i < n; i++) { Camera.over = { x: (A.x + B.x) / 2, y: Math.min(-130, (A.y + B.y) / 2 - 130), z, w: 1 }; GAME.run(1, typeof bits === 'function' ? bits(i) : bits, b2); } };
  const rotulo = A => { const l = CHARS.exorcist.look.hudLabel(GAME.G.M, A, GAME.G.M.fighters[1]); return l ? l.text : ''; };
  const papel = (A, x) => { const P = xrcStick(GAME.G.M, A, x, 0, 'cena'); GAME.run(1); return P; };
`;
const INP = `{ L1: IN.LIGHT, L2: IN.LIGHT, H: IN.HEAVY, HF: IN.HEAVY | IN.RIGHT, HU: IN.HEAVY | IN.UP, HB: IN.HEAVY | IN.LEFT, HD: IN.HEAVY | IN.DOWN, K: IN.KICK, KF: IN.KICK | IN.RIGHT, KU: IN.KICK | IN.UP, KD: IN.KICK | IN.DOWN, KB: IN.KICK | IN.LEFT, SN: IN.SPECIAL, SF: IN.SPECIAL | IN.RIGHT, SD: IN.SPECIAL | IN.DOWN, SU: IN.SPECIAL | IN.UP, SB: IN.SPECIAL | IN.LEFT, X: IN.SUPER, LF: IN.LIGHT | IN.RIGHT, LU: IN.LIGHT | IN.UP, LD: IN.LIGHT | IN.DOWN, LB: IN.LIGHT | IN.LEFT }`;
const FIRST = `{ LC: ['L1', IN.LIGHT, 0], LCF: ['LF', IN.LIGHT, IN.RIGHT], LCD: ['LD', IN.LIGHT, IN.DOWN], LCU: ['LU', IN.LIGHT, IN.UP], LCB: ['LB', IN.LIGHT, IN.LEFT], KC: ['K', IN.KICK, 0], KCF: ['KF', IN.KICK, IN.RIGHT], KCD: ['KD', IN.KICK, IN.DOWN], KCU: ['KU', IN.KICK, IN.UP], KCB: ['KB', IN.KICK, IN.LEFT] }`;

export default {
  // de perto: o monge na guarda, andando, alguns golpes e o Corpo de Luz
  xrcVitrine: base + `
    let [A, B] = reset(420);
    perto(A, 2.3, 60); shot('guarda: tengai, shakujō de seis argolas, fieira de talismãs, mala, vajra');
    perto(A, 2.3, 12, IN.RIGHT); shot('andando: passo de procissão');
    [A, B] = reset(200); perto(A, 2.1, 1, IN.LIGHT); perto(A, 2.1, 5); shot(C.L1.name);
    [A, B] = reset(200); perto(A, 2.0, 1, IN.HEAVY); perto(A, 2.0, 14); shot(C.H.name);
    [A, B] = reset(200); perto(A, 2.0, 1, IN.KICK); perto(A, 2.0, 9); shot(C.K.name);
    [A, B] = reset(500); A.xrcRings = 5; perto(A, 2.0, 1, IN.HEAVY | IN.DOWN); perto(A, 2.0, 50); shot('Corpo de Luz: halo, lanterna, haste nua (' + rotulo(A) + ')');
  `,
  // as dez sequências contra a Iara (o cordas: genérico usa um rival em obra)
  xrcCordas: base + `
    const SETA = { F: '→', D: '↓', U: '↑', B: '←' };
    for (const first of ['L1', 'LF', 'LD', 'LU', 'LB', 'K', 'KF', 'KD', 'KU', 'KB']) {
      GAME.reset('exorcist', 'tide', 'temple');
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
        if (A.mv === STRING_FIN[first] && [5, Math.round(mv.total * 0.4), Math.round(mv.total * 0.7)].includes(k)) { shot(label + ' ×3: ' + mv.name + ' (' + k + ')'); shots++; }
      }
      if (!shots) shot(label + ': sequência não saiu');
    }
  `,
  // filmes de movimento contra a Iara: xrcMov:andar:2, :correr, :freada, :pulo, :ko, :virar, :parado
  xrcMov: (what = 'andar', every = '2', z = '1.5') => `
    GAME.reset('exorcist', 'tide', 'temple');
    const [A, B] = GAME.G.M.fighters; A.x = -60; B.x = ${what === 'andar' || what === 'correr' || what === 'freada' ? 520 : what === 'parado' ? 420 : 60}; GAME.run(20); HUD.ann.length = 0;
    const E = ${Number(every)};
    const roll = (n, f, label) => { for (let i = 0; i < n; i++) { Camera.over = { x: A.x + 20, y: Math.min(-120, A.y - 110), z: ${Number(z)}, w: 1 }; GAME.run(1, f(i)); if (i % E === 0) shot(label + ' ' + i + ' [' + (A.anim || A.st) + ']'); } };
    if ('${what}' === 'andar') roll(48, () => IN.RIGHT, 'andar');
    if ('${what}' === 'correr') { GAME.run(2, IN.RIGHT); GAME.run(2); roll(36, () => IN.RIGHT, 'correr'); }
    if ('${what}' === 'freada') { GAME.run(2, IN.RIGHT); GAME.run(2); GAME.run(22, IN.RIGHT); roll(24, () => 0, 'freada'); }
    if ('${what}' === 'pulo') roll(60, i => (i === 0 || i === 18 || i === 34 ? IN.UP : 0), 'pulos');
    if ('${what}' === 'ko') { A.hp = 20; GAME.run(1, 0, IN.HEAVY | IN.LEFT); roll(72, () => 0, 'ko'); }
    if ('${what}' === 'virar') roll(40, i => (i < 20 ? IN.LEFT : IN.RIGHT), 'troca de lado');
    if ('${what}' === 'parado') roll(120, () => 0, 'parado');
  `,
  // o pulo até o pouso: um pulo simples inteiro e um pulo duplo inteiro (com o papel que cola no ar)
  xrcPulo: (every = '4', z = '1.5') => `
    GAME.reset('exorcist', 'tide', 'temple');
    const [A, B] = GAME.G.M.fighters; A.x = -60; B.x = 520; GAME.run(20); HUD.ann.length = 0;
    const E = ${Number(every)};
    let k = 0;
    const roll = (n, f, label) => { for (let i = 0; i < n; i++, k++) { Camera.over = { x: A.x + 20, y: Math.min(-120, A.y - 110), z: ${Number(z)}, w: 1 }; GAME.run(1, f(i)); if (k % E === 0) shot(label + ' ' + i + ' [' + (A.anim || A.st) + ' y' + Math.round(A.y) + ']'); } };
    roll(60, i => (i === 0 ? IN.UP : 0), 'pulo');
    roll(96, i => (i === 0 || i === 16 ? IN.UP : 0), 'duplo');
  `,
  // um golpe quadro a quadro: xrcGolpe:H:3:200
  xrcGolpe: (id = 'H', passo = '3', dist = '200', z = '1.35') => base + `
    const [A, B] = reset(${Number(dist)});
    GAME.run(60); A.meter = 100; A.xrcRings = 4;
    const INP = ${INP};
    const fr = bits => { Camera.over = { x: (A.x + B.x) / 2, y: Math.min(-130, A.y - 100), z: ${Number(z)}, w: 1 }; GAME.run(1, bits); };
    fr(INP['${id}']);
    for (let i = 1; i <= 48; i++) { fr(0); if (i % ${Number(passo)} === 0) shot('${id} q' + i + ' [' + A.mv + ' ' + A.mf + ']'); }
  `,
  // um combo fluido inteiro: xrcFluido:KCU:4
  xrcFluido: (want = 'LC', passo = '4', z = '1.15') => base + `
    const FIRST = ${FIRST};
    const [first, bit, dir] = FIRST['${want}'];
    const [A, B] = reset(110);
    let seen = 0;
    for (let i = 0; i < 260; i++) {
      Camera.over = { x: (A.x + B.x) / 2, y: Math.min(-120, (A.y + B.y) / 2 - 120), z: ${Number(z)}, w: 1 };
      const fwd = B.x >= A.x ? IN.RIGHT : IN.LEFT, back = fwd === IN.RIGHT ? IN.LEFT : IN.RIGHT;
      const d = dir === IN.RIGHT ? fwd : dir === IN.LEFT ? back : dir;
      GAME.run(1, A.mv === '${want}' ? 0 : d | (i % 3 === 0 ? bit : 0));
      if (A.mv === '${want}' && A.mf % ${Number(passo)} === 0 && A.mf !== seen) { seen = A.mf; shot(C['${want}'].name + ' ' + A.mf); }
      if (seen && A.mv !== '${want}') break;
    }
    meio(A, B, ${Number(z)}, 10); shot(C['${want}'].name + ' depois (' + rotulo(A) + ')');
  `,
  // o supremo com seis argolas acesas, quadro a quadro
  xrcX: (passo = '20') => base + `
    const [A, B] = reset(170);
    GAME.run(30); A.meter = 100; A.xrcRings = 6; GAME.run(1, IN.SUPER);
    let k = 0; while (!GAME.G.M.cine && k++ < 80) meio(A, B, 1.1, 1);
    let last = -1;
    while (GAME.G.M.cine) { const f = GAME.G.M.cine.f; meio(A, B, 1.1, 1); if (f !== last && f % ${Number(passo)} === 0) { last = f; shot('supremo ' + f); } }
    meio(A, B, 1.0, 20); shot('depois: ' + rotulo(A) + ', selo ' + B.sealT);
  `,
  // a mecânica passo a passo: papel, selo, arrancar, alma pregada, toque, atar; reaver; solta
  xrcMec: base + `
    let [A, B] = reset(300);
    meio(A, B, 1.0, 1, IN.SPECIAL | IN.DOWN); meio(A, B, 1.0, 26); shot('Selo aos Pés: papel no chão (' + rotulo(A) + ')');
    A.x = -150; B.x = 260; meio(A, B, 1.0, 1, IN.SPECIAL); meio(A, B, 1.0, 14); shot('Talismã: selou (' + rotulo(A) + ')');
    B.x = A.x + 110; meio(A, B, 1.0, 20); meio(A, B, 1.0, 1, IN.HEAVY | IN.LEFT); meio(A, B, 1.0, 16); shot('Arrancar: a alma sai');
    meio(A, B, 1.0, 24); shot('alma no papel (' + rotulo(A) + ')');
    const S = GAME.G.M.projectiles.find(P => P.type === 'xrcAlma');
    if (S) { A.x = S.px - 120; A.face = 1; B.x = S.px + 520; B.face = -1; meio(A, B, 0.9, 6); meio(A, B, 0.9, 1, IN.HEAVY); meio(A, B, 0.9, 14); shot('toque com as argolas (' + A.xrcToll + ')'); }
    meio(A, B, 0.9, 30); meio(A, B, 0.9, 1, IN.SPECIAL); meio(A, B, 0.9, 10); shot('o Talismã ata a alma');
    meio(A, B, 0.9, 12); shot('atada (' + rotulo(A) + ')');
    [A, B] = reset(110); papel(A, A.x - 200); B.sealT = 300; meio(A, B, 1.0, 1, IN.HEAVY | IN.LEFT); meio(A, B, 1.0, 50);
    const S2 = GAME.G.M.projectiles.find(P => P.type === 'xrcAlma');
    shot('a alma atrás do monge: o rival tem de passar'); if (S2) { B.x = S2.px + 60; meio(A, B, 1.0, 4, 0, IN.LEFT); meio(A, B, 1.0, 10); shot('reaveu'); }
    [A, B] = reset(110); B.sealT = 300; meio(A, B, 1.0, 1, IN.HEAVY | IN.LEFT); meio(A, B, 1.0, 50); shot('sem papel: a alma solta atrás do rival');
  `,
  // o Corpo de Luz: abrir, a alma no halo, o Atar de Luz, o Bastão Nu
  xrcLuz: base + `
    let [A, B] = reset(260); A.xrcRings = 6;
    meio(A, B, 1.1, 1, IN.HEAVY | IN.DOWN); meio(A, B, 1.1, 10); shot('abrindo (q10)'); meio(A, B, 1.1, 8); shot('acendeu: ' + rotulo(A));
    meio(A, B, 1.1, 30); B.x = A.x + 110; meio(A, B, 1.1, 1, IN.HEAVY); meio(A, B, 1.1, 30); shot('arrancou: ' + rotulo(A));
    for (let k = 0; k < 4; k++) { meio(A, B, 1.1, 24); B.x = A.x + 100; B.st = 'idle'; meio(A, B, 1.1, 1, IN.KICK); meio(A, B, 1.1, 10); shot('toque ' + (k + 1) + ': ' + rotulo(A)); }
    [A, B] = reset(160); A.xrcRings = 2; meio(A, B, 1.1, 1, IN.HEAVY | IN.DOWN); meio(A, B, 1.1, 60); meio(A, B, 1.1, 1, 0, IN.HEAVY); meio(A, B, 1.1, 30); shot('golpe na luz: ' + rotulo(A));
    meio(A, B, 1.1, 30); shot('Bastão Nu: as argolas no chão'); meio(A, B, 1.1, 90); shot('voltando');
  `,
  // o HUD de perto (um quadro só; use --cols 1 --scale 1)
  xrcHud: base + `
    const [A, B] = reset(420); GAME.run(30); A.xrcRings = 4; papel(A, A.x - 100); B.sealT = 300; A.x = B.x - 110; GAME.run(2); GAME.run(1, IN.HEAVY | IN.LEFT); GAME.run(60); A.xrcToll = 2; shot('HUD: ' + rotulo(A));
  `,
  // a entrada inteira e a vitória
  xrcEntrada: (every = '10') => base + `
    GAME.start({ p1: 'exorcist', p2: 'tide', stage: 'temple', cpu: [null, null] }); const A = GAME.G.M.fighters[0];
    for (let i = 0; i <= 150; i++) { Camera.over = { x: A.x + 40, y: -120, z: 1.6, w: 1 }; GAME.run(1); if (i % ${Number(every)} === 0) shot('entrada ' + i + ' [' + A.anim + ' ' + A.af + ']'); }
  `,
  xrcVitoria: base + `
    const [A, B] = reset(160); B.hp = 1; GAME.run(1, IN.HEAVY); for (let i = 0; i < 300; i++) { Camera.over = { x: A.x + 40, y: -120, z: 1.6, w: 1 }; GAME.run(1); if (A.anim === 'victory' && A.af % 20 === 0) shot('vitória ' + A.af); }
  `,
  // a comparação 4.0 × 4.5 (como o motor45 genérico, com a Iara de rival)
  xrcMotor45: `
    const C = CHARS.exorcist.moves, H = C.H;
    const reset = (eng, dist) => { GAME.reset('exorcist', 'tide', 'temple'); const [A, B] = GAME.G.M.fighters; A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1; GAME.G.views[0] = eng === 45 ? new FighterViewV45(A, 0) : new FighterViewV4(A, 0); GAME.run(14); HUD.ann.length = 0; return [A, B]; };
    const near = (A, n = 1, a = 0, b = 0) => { for (let i = 0; i < n; i++) { Camera.over = { x: A.x + A.face * 40, y: A.y - 110, z: 2.0, w: 1 }; GAME.run(1, typeof a === 'function' ? a(i) : a, b); } };
    // apanhando e defendendo: a câmera fica entre os dois, para o monge caber inteiro quando recua
    const both = (A, B, n = 1, a = 0, b = 0) => { for (let i = 0; i < n; i++) { Camera.over = { x: (A.x + B.x) / 2, y: Math.min(A.y, B.y) - 120, z: 1.7, w: 1 }; GAME.run(1, a, b); } };
    for (const eng of [4, 45]) {
      const tag = eng === 45 ? '4.5' : '4.0';
      let [A, B] = reset(eng, 380); near(A, 52); shot(tag + ' parado');
      near(A, 11, IN.RIGHT); shot(tag + ' andando');
      [A, B] = reset(eng, 380); near(A, 1, IN.HEAVY); near(A, H.s + H.a + 1); shot(tag + ' pesado: passagem do ponto');
      [A, B] = reset(eng, 380); near(A, 1, IN.UP); near(A, 5); shot(tag + ' pulo: subida');
      // o leve da Iara: o jorro do pesado dela cobre o monge inteiro
      [A, B] = reset(eng, 130); both(A, B, 1, 0, IN.LIGHT); both(A, B, CHARS.tide.moves.L1.s + 4); shot(tag + ' apanhando');
      [A, B] = reset(eng, 130); both(A, B, 1, IN.LEFT, IN.LIGHT); both(A, B, CHARS.tide.moves.L1.s + 4, IN.LEFT); shot(tag + ' defendendo');
    }
  `,
  // silhueta a 30% e no palco de lava, ao lado das referências
  xrcSilhueta: base + `
    for (const st of ['temple', 'lava']) for (const b of ['tide', 'koi', 'kane']) { const [A, B] = reset(260, b, st); GAME.run(70); Camera.over = { x: 0, y: -120, z: 0.6, w: 1 }; GAME.run(1); shot('30%: exorcista × ' + b + ' (' + st + ')'); }
  `,
  // tudo armado ao mesmo tempo (dois papéis, a alma pregada, o selo, o mala): xrcTeto:kane
  xrcTeto: (foe = 'kane', z = '0.8') => base + `
    const [A, B] = reset(240, '${foe}');
    papel(A, A.x - 260); papel(A, A.x + 420); B.sealT = 300; A.x = B.x - 110; A.xrcRings = 5; GAME.run(2);
    GAME.run(1, IN.HEAVY | IN.LEFT); GAME.run(40); Camera.over = { x: 0, y: -130, z: ${Number(z)}, w: 1 }; GAME.run(1); shot('tudo armado contra ${foe} (' + rotulo(A) + ')');
    GAME.run(1, IN.SPECIAL | IN.RIGHT); GAME.run(14); shot('com o Laço do Mala');
  `,
  // os especiais e os aéreos, um quadro cada
  xrcEsp: base + `
    let A, B;
    const esp = (bits, n, nome, dist = 300) => { [A, B] = reset(dist); A.xrcRings = 3; GAME.run(1, bits); meio(A, B, 1.15, n); shot(nome); };
    esp(IN.SPECIAL, 16, C.SN.name, 420); esp(IN.SPECIAL | IN.RIGHT, 14, C.SF.name, 260); esp(IN.SPECIAL | IN.DOWN, 10, C.SD.name, 200);
    esp(IN.SPECIAL | IN.UP, 11, C.SU.name, 150); esp(IN.SPECIAL | IN.LEFT, 15, C.SB.name, 150); esp(IN.HEAVY | IN.LEFT, 15, C.HB.name, 130);
    esp(IN.HEAVY | IN.DOWN, 16, C.HD.name, 220); [A, B] = reset(200); A.xrcRings = 0; GAME.run(1, IN.HEAVY | IN.DOWN); meio(A, B, 1.15, 18); shot('sem argolas: ' + C.XBC.name);
    [A, B] = reset(300); GAME.run(1, IN.UP | IN.RIGHT); GAME.run(10); GAME.run(1, IN.SPECIAL); meio(A, B, 1.1, 10); shot('no ar: ' + C.JS.name);
    [A, B] = reset(200); GAME.run(1, IN.UP | IN.RIGHT); GAME.run(12); GAME.run(1, IN.SPECIAL | IN.DOWN); meio(A, B, 1.1, 12); shot('no ar ↓: ' + C.JSD.name);
    [A, B] = reset(160); GAME.run(1, IN.UP | IN.RIGHT); GAME.run(12); GAME.run(1, IN.HEAVY | IN.DOWN); meio(A, B, 1.1, 12); shot('no ar ↓: ' + C.JHD.name);
    [A, B] = reset(160); GAME.run(1, IN.UP | IN.RIGHT); GAME.run(10); GAME.run(1, IN.HEAVY); meio(A, B, 1.1, 16); shot('no ar: ' + C.JH.name);
  `,
};
