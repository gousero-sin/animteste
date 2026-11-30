// Capturas do Carcereiro do Inferno (porte 4.5). Rival das capturas: tide, koi ou kane.
// node tools/shot.mjs crcVitrine / crc / crc2 / crcMec / crcX / crcParado / crcClaro / crcLutas / crcSelecao /
// crcFilme:<andar|correr|pulo|ko|parado|virar>:<passo> / crcGolpe:<golpe>:<passo>:<dist>:<zoom>:<preso> / crcFluido:<combo>:<passo>
const base = `
  const C = CHARS.infernal.moves;
  const reset = (dist, b = 'tide', st = 'lava') => { GAME.reset('infernal', b, st); const [A, B] = GAME.G.M.fighters; A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1; GAME.run(14); HUD.ann.length = 0; return [A, B]; };
  // prende o rival pela mesma função da simulação (o acerto do gancho), com a Pena pedida
  const prende = (A, B, pena = 1) => { A.crcPena = Math.max(0, pena - 1); A.crcAct = 0; B.boundT = 600; B.boundBy = A.slot; B.boundLen = 300; crcArrest(GAME.G.M, A, B); GAME.run(2); };
  const perto = (A, z = 2.2, n = 1, bits = 0, bitsB = 0) => { for (let i = 0; i < n; i++) { Camera.over = { x: A.x + A.face * 20, y: A.y - 125, z, w: 1 }; GAME.run(1, typeof bits === 'function' ? bits(i) : bits, typeof bitsB === 'function' ? bitsB(i) : bitsB); } };
`;
const INP = `{ L1: IN.LIGHT, L2: IN.LIGHT, H: IN.HEAVY, HF: IN.HEAVY | IN.RIGHT, HU: IN.HEAVY | IN.UP, HB: IN.HEAVY | IN.LEFT, HD: IN.HEAVY | IN.DOWN, K: IN.KICK, KF: IN.KICK | IN.RIGHT, KU: IN.KICK | IN.UP, KD: IN.KICK | IN.DOWN, KB: IN.KICK | IN.LEFT, SN: IN.SPECIAL, SF: IN.SPECIAL | IN.RIGHT, SD: IN.SPECIAL | IN.DOWN, SU: IN.SPECIAL | IN.UP, SB: IN.SPECIAL | IN.LEFT, X: IN.SUPER, LF: IN.LIGHT | IN.RIGHT, LU: IN.LIGHT | IN.UP, LD: IN.LIGHT | IN.DOWN, LB: IN.LIGHT | IN.LEFT }`;
const FIRST = `{ LC: ['L1', IN.LIGHT, 0], LCF: ['LF', IN.LIGHT, IN.RIGHT], LCD: ['LD', IN.LIGHT, IN.DOWN], LCU: ['LU', IN.LIGHT, IN.UP], LCB: ['LB', IN.LIGHT, IN.LEFT], KC: ['K', IN.KICK, 0], KCF: ['KF', IN.KICK, IN.RIGHT], KCD: ['KD', IN.KICK, IN.DOWN], KCU: ['KU', IN.KICK, IN.UP], KCB: ['KB', IN.KICK, IN.LEFT] }`;

export default {
  // de perto: o corpo, a gaiola, a lanterna, o molho e a bola
  crcVitrine: base + `
    let [A, B] = reset(420); for (let i = 0; i < 50; i++) { Camera.over = { x: A.x - 20, y: -118, z: 1.85, w: 1 }; GAME.run(1); } shot('guarda');
    for (let i = 0; i < 22; i++) { Camera.over = { x: A.x - 20, y: -118, z: 1.85, w: 1 }; GAME.run(1, IN.RIGHT); } shot('andando');
    [A, B] = reset(420); A.face = 1; perto(A, 3.4, 40); Camera.over = { x: A.x - 4, y: A.y - 170, z: 3.6, w: 1 }; GAME.run(1); shot('gaiola e lanterna');
    [A, B] = reset(420); perto(A, 3.2, 40); Camera.over = { x: A.x + 4, y: A.y - 60, z: 3.4, w: 1 }; GAME.run(1); shot('molho, avental e botas');
    [A, B] = reset(200); perto(A, 2.2, 1, IN.LIGHT); perto(A, 2.2, 6); shot(C.L1 ? C.L1.name : 'leve');
    [A, B] = reset(260); perto(A, 2.0, 1, IN.HEAVY); perto(A, 2.0, 14); shot(C.H ? C.H.name : 'pesado');
    [A, B] = reset(200); perto(A, 2.0, 1, IN.KICK); perto(A, 2.0, 9); shot(C.K ? C.K.name : 'chute');
    [A, B] = reset(300); perto(A, 1.5, 30); prende(A, B, 2); Camera.over = { x: (A.x + B.x) / 2, y: -130, z: 1.7, w: 1 }; GAME.run(30); shot('grilhão: preso (Pena 2)');
    [A, B] = reset(200, 'tide', 'temple'); perto(A, 2.3, 40); shot('fundo claro');
  `,
  // lupa: crcZoom:<x>:<y>:<z>:<fundo> (um ponto do corpo em relação aos pés, parado)
  crcZoom: (dx = '0', dy = '-130', z = '4', st = 'temple') => base + `
    const [A, B] = reset(520, 'tide', '${st}');
    for (let i = 0; i < 50; i++) { Camera.over = { x: A.x + ${Number(dx)}, y: ${Number(dy)}, z: ${Number(z)}, w: 1 }; GAME.run(1); }
    shot('lupa');
  `,
  // locomoção e golpes de base
  crc: base + `
    let [A, B] = reset(420);
    GAME.run(40); shot('guarda de ronda');
    GAME.run(16, IN.RIGHT); shot('andando');
    [A, B] = reset(700); GAME.run(1, IN.RIGHT); GAME.run(2); GAME.run(1, IN.RIGHT); GAME.run(20, IN.RIGHT); shot('marcha forçada: ' + A.st);
    GAME.run(5); shot('freada: ' + A.st);
    [A, B] = reset(380); GAME.run(1, IN.UP); GAME.run(9); shot('pulo: subindo');
    GAME.run(10); shot('pulo: ápice'); GAME.run(12); shot('pulo: a bola desce primeiro');
    [A, B] = reset(380); GAME.run(1, IN.UP); GAME.run(16); GAME.run(1, IN.UP); GAME.run(6); shot('pulo duplo: levado pela bola');
    const golpe = (bits, n, nome, dist = 170) => { [A, B] = reset(dist); GAME.run(1, bits); GAME.run(n); shot(nome); };
    golpe(IN.LIGHT, 6, 'leve: ' + C.L1.name);
    [A, B] = reset(170); GAME.run(1, IN.LIGHT); GAME.run(8); GAME.run(1, IN.LIGHT); GAME.run(6); shot('leve › leve: ' + C.L2.name);
    golpe(IN.HEAVY, 10, 'pesado: a bola recua', 250);
    golpe(IN.HEAVY, 14, 'pesado: ' + C.H.name, 250);
    golpe(IN.HEAVY | IN.RIGHT, 15, '→ pesado: ' + C.HF.name, 330);
    golpe(IN.HEAVY | IN.UP, 12, '↑ pesado: ' + C.HU.name, 200);
    golpe(IN.KICK, 9, 'chute: ' + C.K.name);
    golpe(IN.KICK | IN.DOWN, 10, '↓ chute: ' + C.KD.name, 220);
    [A, B] = reset(260); GAME.run(1, IN.UP | IN.RIGHT); GAME.run(12); GAME.run(1, IN.HEAVY); GAME.run(11); shot('no ar: ' + C.JH.name);
    [A, B] = reset(130); GAME.run(1, 0, IN.HEAVY); GAME.run(18); shot('apanhando');
  `,
  // especiais, variantes com preso, Trancar e Bafo
  crc2: base + `
    let A, B;
    const esp = (bits, n, nome, dist = 300, pena = 0) => { [A, B] = reset(dist); if (pena) prende(A, B, pena); GAME.run(1, bits); GAME.run(n); shot(nome); };
    esp(IN.SPECIAL, 20, C.SN.name, 420);
    esp(IN.SPECIAL, 34, C.SN.name + ': fisgou e trouxe', 420);
    esp(IN.SPECIAL, 14, C.SNR.name + ' (com preso)', 300, 2);
    esp(IN.SPECIAL | IN.RIGHT, 18, C.SF.name, 220);
    esp(IN.SPECIAL | IN.RIGHT, 16, C.SFR.name + ' (com preso)', 280, 2);
    esp(IN.SPECIAL | IN.DOWN, 16, C.SD.name, 300);
    esp(IN.SPECIAL | IN.DOWN, 18, C.SDR.name + ' (com preso)', 260, 2);
    esp(IN.SPECIAL | IN.UP, 11, C.SU.name, 170);
    esp(IN.SPECIAL | IN.UP, 30, C.SUR.name + ' (com preso)', 240, 3);
    esp(IN.SPECIAL | IN.LEFT, 12, C.SB.name, 170);
    esp(IN.SPECIAL | IN.LEFT, 16, C.SBR.name + ' (com preso)', 290, 2);
    esp(IN.HEAVY | IN.DOWN, 13, C.HD.name + ' (Trancar)', 240, 2);
    esp(IN.HEAVY | IN.DOWN, 22, C.HD.name + ': a bola cai', 190);
    esp(IN.HEAVY | IN.LEFT, 22, C.HB.name, 150);
    [A, B] = reset(300); GAME.run(1, IN.UP | IN.RIGHT); GAME.run(12); GAME.run(1, IN.SPECIAL); GAME.run(12); shot('no ar: ' + C.JS.name);
    [A, B] = reset(160); GAME.run(1, IN.UP); GAME.run(12); GAME.run(1, IN.SPECIAL | IN.DOWN); GAME.run(12); shot('no ar ↓: ' + C.JSD.name);
  `,
  // a mecânica passo a passo, com o HUD
  crcMec: base + `
    let [A, B] = reset(420);
    GAME.run(1, IN.SPECIAL); GAME.run(40); shot('gancho fisgou: PENA ' + A.crcPena + ', corrente ' + Math.round(B.boundLen));
    GAME.run(60); shot('cumprindo: prazo ' + A.crcPrazo);
    // o preso anda para longe até a corrente esticar: o quadro sai com a tensão já alta e o PUXOU aceso
    const away = () => (B.x >= A.x ? IN.RIGHT : IN.LEFT);
    for (let i = 0; i < 90 && !(A.crcTens > 55 && A.crcPuxouT > 0); i++) GAME.run(1, 0, away());
    const cam = () => { Camera.over = { x: (A.x + B.x) / 2, y: -140, z: 1.45, w: 1 }; };
    cam(); GAME.run(1, 0, away()); shot('o preso puxa: tensão ' + Math.round(A.crcTens) + ' · PUXOU ' + A.crcPuxouT);
    const hp0 = B.hp;
    for (let i = 0; i < 60 && B.hp === hp0; i++) { cam(); GAME.run(1, 0, away()); }
    cam(); GAME.run(2); shot('TRANCO (' + Math.round(hp0 - B.hp) + ' de dano)');
    [A, B] = reset(300); prende(A, B, 3);
    for (let i = 0; i < 40 && !(A.crcPuxouT > 0 && A.crcTens > 8); i++) GAME.run(1, 0, away());
    GAME.run(1, IN.SPECIAL | IN.LEFT, away());
    for (let i = 0; i < 30 && !(A.mv === 'SBR' && A.connected); i++) { cam(); GAME.run(1, 0, away()); }
    cam(); GAME.run(3); shot('puxou e levou o Puxão sem defesa: PENA ' + A.crcPena);
    [A, B] = reset(260); prende(A, B, 2); GAME.run(1, IN.HEAVY | IN.DOWN); GAME.run(16); shot('TRANCADO: chaves ' + A.crcKeys + ', prazo ' + A.crcPrazo);
    GAME.run(40); GAME.run(1, 0, IN.SPECIAL); GAME.run(30); shot('apanhou trancado: chaves ' + A.crcKeys + ' (chave no chão)');
    GAME.run(60, IN.RIGHT); shot('recolheu? chaves ' + A.crcKeys);
    [A, B] = reset(300); prende(A, B, 5); GAME.run(40); shot('PERPÉTUA: corrente ' + Math.round(B.boundLen));
    [A, B] = reset(200); prende(A, B, 2); A.crcPrazo = 6; GAME.run(30); shot('pena cumprida: PENA ' + A.crcPena);
    [A, B] = reset(240); prende(A, B, 3); GAME.run(1, IN.SPECIAL | IN.UP); GAME.run(40); shot('içado: ' + A.crcHang);
  `,
  // o supremo
  crcX: base + `
    let [A, B] = reset(420); A.meter = 100; prende(A, B, 3); GAME.run(10);
    GAME.run(1, IN.SUPER); GAME.run(18); shot('o gancho gira');
    for (let i = 0; i < 60; i++) { GAME.run(1); if (GAME.G.M.cine) break; }
    const G = GAME.G;
    const to = (f, nome) => { let k = 0; while (G.M.cine && G.M.cine.f < f && k++ < 400) { Supreme.camera(G); GAME.run(1); } Supreme.camera(G); shot(nome + ' ' + (G.M.cine ? G.M.cine.f : 'fim')); };
    to(8, 'fisgou'); to(30, 'mão sobre mão'); to(56, 'de bruços'); to(84, 'a grade sobe'); to(96, 'batido na grade'); to(134, 'abre a portinhola');
    to(152, 'sugado'); to(176, 'primeiro palito'); to(200, 'terceiro'); to(224, 'quinto'); to(246, 'gira a chave'); to(252, 'CUSPIDO'); to(270, 'depois'); to(298, 'fim');
    GAME.run(30); shot('depois: PENA ' + A.crcPena + ', chaves ' + A.crcKeys + ', dano ' + Math.round(B.hpMax - B.hp));
  `,
  // a comparação 4.0 × 4.5 de tools/scenarios-motor45.mjs, com a câmera presa no carcereiro em todos os quadros (no
  // "apanhando" e no "defendendo" a câmera do impacto o deixava fora do quadro): crcMotor45:<rival>
  crcMotor45: (foe = 'tide') => `
    const H = CHARS.infernal.moves.H, FH = CHARS['${foe}'].moves.H;
    const reset = (eng, dist) => {
      GAME.reset('infernal', '${foe}', 'temple');
      const [A, B] = GAME.G.M.fighters; A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1;
      GAME.G.views[0] = eng === 45 ? new FighterViewV45(A, 0) : new FighterViewV4(A, 0);
      GAME.run(14); HUD.ann.length = 0;
      return [A, B];
    };
    const near = (A, n = 1, a = 0, b = 0, z = 2.1) => {
      for (let i = 0; i < n; i++) {
        Camera.over = { x: A.x + A.face * 10, y: A.y - 105, z, w: 1 };
        GAME.run(1, typeof a === 'function' ? a(i) : a, b);
        Camera.x = Camera.px = A.x + A.face * 10; Camera.y = Camera.py = A.y - 105;
      }
    };
    for (const eng of [4, 45]) {
      const tag = eng === 45 ? '4.5' : '4.0';
      let [A, B] = reset(eng, 380); near(A, 52); shot(tag + ' parado');
      near(A, 11, IN.RIGHT); shot(tag + ' andando');
      [A, B] = reset(eng, 380); near(A, 1, IN.HEAVY); near(A, H.s + H.a + 1); shot(tag + ' pesado: passagem do ponto');
      [A, B] = reset(eng, 380); near(A, 1, IN.UP); near(A, 5); shot(tag + ' pulo: subida');
      // o splash do pesado da Iara cobre tudo no quadro do impacto: a reação é fotografada uns quadros depois, ainda nela
      [A, B] = reset(eng, 130); near(A, 1, 0, IN.HEAVY, 1.7); near(A, FH.s + 10, 0, 0, 1.7); shot(tag + ' apanhando [' + A.st + ']');
      [A, B] = reset(eng, 130); near(A, 1, IN.BLOCK, IN.HEAVY, 1.7); near(A, FH.s + 6, IN.BLOCK, 0, 1.7); shot(tag + ' defendendo [' + A.st + ']');
    }
  `,
  // vinte segundos parado, um quadro por segundo: a respiração, o apoio e os gestos soltos
  crcParado: base + `
    const [A] = reset(600);
    for (let s = 1; s <= 20; s++) { for (let i = 0; i < 60; i++) { Camera.over = { x: A.x, y: -130, z: 2.2, w: 1 }; GAME.run(1); } shot('parado ' + s + 's [' + (A.anim || A.st) + ']'); }
  `,
  // silhueta em fundo claro
  crcClaro: base + `
    let [A, B] = reset(320, 'tide', 'temple');
    GAME.run(40); shot('guarda');
    [A, B] = reset(320, 'tide', 'temple'); prende(A, B, 3); GAME.run(40); shot('preso');
    [A, B] = reset(240, 'tide', 'temple'); GAME.run(1, IN.HEAVY); GAME.run(14); shot('bola na costela');
  `,
  // luta de verdade com a IA
  crcLutas: `
    for (const b of ['tide', 'koi', 'kane']) {
      GAME.start({ p1: 'infernal', p2: b, stage: 'lava', cpu: ['aggressive', 'chaotic'], skipIntro: true, seed: b.length * 7 + 3 });
      for (let k = 0; k < 3; k++) { GAME.frames(280); const A = GAME.G.M.fighters[0]; shot('infernal x ' + b + ' t' + (k + 1) + ' · PENA ' + (A.crcPena || 0) + ' · pano ' + GAME.G.views[0].extra.clothResets); }
    }
  `,
  // a entrada e a vitória
  crcCenas: `
    GAME.start({ p1: 'infernal', p2: 'tide', stage: 'lava', cpu: ['aggressive', 'chaotic'], seed: 5 });
    for (const n of [30, 20, 20, 24, 20, 20]) { GAME.frames(n); shot('entrada ' + GAME.G.M.phaseT); }
    GAME.reset('infernal', 'tide', 'lava'); const [A, B] = GAME.G.M.fighters; A.x = -80; B.x = 80; GAME.run(14); B.hp = 10; GAME.run(1, IN.HEAVY); 
    for (const n of [120, 20, 20, 24, 30]) { GAME.run(n); shot('vitória ' + A.anim + ' ' + A.af); }
  `,
  // a tela de seleção de verdade com o cartão dele
  crcSelecao: `
    GAME.screen('select', { mode: 'cpu' }); GAME.frames(90);
    SelectScreen.cursor[0] = ROSTER_ORDER.indexOf('infernal'); GAME.frames(150);
    shot('seleção: ' + CHARS.infernal.name + ' · motor ' + CHARS.infernal.engine);
    GAME.frames(240); shot('seleção: o boneco parado');
  `,
  // filme de movimento (rival: tide): crcFilme:andar:2
  crcFilme: (what = 'andar', every = '3') => `
    GAME.reset('infernal', 'tide', 'temple');
    const [A, B] = GAME.G.M.fighters; A.x = -60; B.x = ${what === 'andar' || what === 'correr' || what === 'parado' ? 520 : 60}; GAME.run(20); HUD.ann.length = 0;
    const E = ${Number(every)};
    // no pulo a câmera segue o lutador (no alto também), como no filme do Kane
    const roll = (n, f, label, g) => { for (let i = 0; i < n; i++) { Camera.over = '${what}' === 'pulo' ? { x: A.x + 10, y: A.y - 125, z: 1.5, w: 1 } : { x: A.x + 10, y: -125, z: 1.7, w: 1 }; GAME.run(1, f(i), g ? g(i) : 0); if ('${what}' === 'pulo') { Camera.x = Camera.px = A.x + 10; Camera.y = Camera.py = A.y - 125; } if (i % E === 0) shot(label + ' ' + i + ('${what}' === 'pulo' ? ' [' + A.st + ' ' + (A.anim || '') + ' y' + Math.round(A.y) + ']' : '')); } };
    if ('${what}' === 'andar') roll(48, () => IN.RIGHT, 'andar');
    if ('${what}' === 'correr') { GAME.run(2, IN.RIGHT); GAME.run(2); roll(44, i => (i < 34 ? IN.RIGHT : 0), 'correr'); }
    if ('${what}' === 'pulo') roll(78, i => (i === 0 || i === 24 ? IN.UP : 0), 'pulos');
    if ('${what}' === 'ko') { A.hp = 20; roll(72, () => 0, 'ko', i => (i === 0 ? IN.HEAVY : 0)); }
    if ('${what}' === 'virar') roll(40, i => (i < 20 ? IN.LEFT : IN.RIGHT), 'troca de lado');
    if ('${what}' === 'parado') roll(120, () => 0, 'parado');
  `,
  // um golpe quadro a quadro: crcGolpe:H:3:240:1.4 (com preso: crcGolpe:SB:3:290:1.2:2)
  crcGolpe: (id = 'H', passo = '3', dist = '220', z = '1.35', pena = '0') => base + `
    const [A, B] = reset(${Number(dist)});
    if (${Number(pena)}) prende(A, B, ${Number(pena)});
    const INP = ${INP};
    A.meter = 100;
    const fr = (bits) => { Camera.over = { x: (A.x + B.x) / 2, y: Math.min(-125, A.y - 105), z: ${Number(z)}, w: 1 }; GAME.run(1, bits); };
    fr(INP['${id}']);
    for (let i = 1; i <= 44; i++) { fr(0); if (i % ${Number(passo)} === 0) shot('${id} q' + i + ' [' + A.mv + ' ' + A.mf + ']'); }
  `,
  // um combo fluido inteiro: crcFluido:LCB:4
  crcFluido: (want = 'LC', passo = '4') => base + `
    const FIRST = ${FIRST};
    const [first, bit, dir] = FIRST['${want}'];
    const [A, B] = reset(100);
    let seen = 0;
    for (let i = 0; i < 300; i++) {
      Camera.over = { x: (A.x + B.x) / 2, y: Math.min(-120, (A.y + B.y) / 2 - 115), z: 1.15, w: 1 };
      const fwd = B.x >= A.x ? IN.RIGHT : IN.LEFT, back = fwd === IN.RIGHT ? IN.LEFT : IN.RIGHT;
      const d = dir === IN.RIGHT ? fwd : dir === IN.LEFT ? back : dir;
      GAME.run(1, A.mv === '${want}' ? 0 : d | (i % 3 === 0 ? bit : 0));
      if (A.mv === '${want}' && A.mf % ${Number(passo)} === 0 && A.mf !== seen) { seen = A.mf; shot('${want} ' + A.mf); }
      if (seen && A.mv !== '${want}') break;
    }
    GAME.run(8); shot('${want} depois · PENA ' + A.crcPena);
  `,
};
