// Cenários de captura de Pulsara, a Estrela Giratória (node tools/shot.mjs pulsar / pulsar2 / pulsar3 / pulsarMec / pulsarX /
// pulsarPerto / pulsarParado / pulsarReacao / pulsarCena / pulsarLutas / pulsarFilme:<golpe>:<passo> / pulsarFluido:<combo>:<passo>).
const base = `
  const C = CHARS.pulsar.moves;
  const reset = (dist, b = 'storm', st = 'temple') => { GAME.reset('pulsar', b, st); const [A, B] = GAME.G.M.fighters; A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1; GAME.run(14); HUD.ann.length = 0; return [A, B]; };
  // o feixe vai estar em ang daqui a df quadros (a âncora é estado da simulação)
  const aim = (A, ang, df = 0) => { A.plsSeg = { f0: GAME.G.M.frame + df, a0: ang, rate: 360 / (150 - 18 * A.plsGiro) }; };
`;
const INP = `{ L1: IN.LIGHT, L2: IN.LIGHT, H: IN.HEAVY, HF: IN.HEAVY | IN.RIGHT, HU: IN.HEAVY | IN.UP, HB: IN.HEAVY | IN.LEFT, HD: IN.HEAVY | IN.DOWN, K: IN.KICK, KF: IN.KICK | IN.RIGHT, KU: IN.KICK | IN.UP, KD: IN.KICK | IN.DOWN, KB: IN.KICK | IN.LEFT, SN: IN.SPECIAL, SF: IN.SPECIAL | IN.RIGHT, SD: IN.SPECIAL | IN.DOWN, SU: IN.SPECIAL | IN.UP, SB: IN.SPECIAL | IN.LEFT, X: IN.SUPER, LF: IN.LIGHT | IN.RIGHT, LU: IN.LIGHT | IN.UP, LD: IN.LIGHT | IN.DOWN, LB: IN.LIGHT | IN.LEFT }`;

export default {
  // visual e golpes de base
  pulsar: base + `
    let [A, B] = reset(380);
    GAME.run(40); shot('guarda: quinta posição na meia-ponta');
    GAME.run(14, IN.RIGHT); shot('andando');
    GAME.run(16, IN.LEFT); shot('recuando');
    [A, B] = reset(380); GAME.run(1, IN.RIGHT); GAME.run(2); GAME.run(1, IN.RIGHT); GAME.run(8, IN.RIGHT); shot('correndo');
    [A, B] = reset(340); GAME.run(1, IN.UP); GAME.run(4); shot('pulo: plié e subida');
    GAME.run(8); shot('pulo: ápice');
    GAME.run(2); GAME.run(1, IN.UP); GAME.run(6); shot('pulo duplo: pirueta');
    const golpe = (bits, n, nome, dist = 170) => { [A, B] = reset(dist); GAME.run(1, bits); GAME.run(n); shot(nome); };
    golpe(IN.LIGHT, 5, 'leve: ' + C.L1.name);
    [A, B] = reset(170); GAME.run(1, IN.LIGHT); GAME.run(8); GAME.run(1, IN.LIGHT); GAME.run(6); shot('leve › leve: ' + C.L2.name);
    golpe(IN.LIGHT | IN.RIGHT, 7, '→ leve: ' + C.LF.name);
    golpe(IN.HEAVY, 8, 'pesado: a perna sobe');
    golpe(IN.HEAVY, 13, 'pesado: ' + C.H.name);
    golpe(IN.HEAVY | IN.RIGHT, 14, '→ pesado: ' + C.HF.name, 300);
    golpe(IN.HEAVY | IN.UP, 11, '↑ pesado: ' + C.HU.name);
    golpe(IN.HEAVY | IN.LEFT, 16, '← pesado: ' + C.HB.name);
    golpe(IN.KICK, 8, 'chute: ' + C.K.name);
    golpe(IN.KICK | IN.RIGHT, 10, '→ chute: ' + C.KF.name);
    golpe(IN.KICK | IN.DOWN, 10, '↓ chute: ' + C.KD.name);
    golpe(IN.KICK | IN.UP, 9, '↑ chute: ' + C.KU.name);
    [A, B] = reset(240); GAME.run(1, IN.UP | IN.RIGHT); GAME.run(10); GAME.run(1, IN.KICK); GAME.run(6); shot('no ar: ' + C.JK.name);
    [A, B] = reset(240); GAME.run(1, IN.UP | IN.RIGHT); GAME.run(8); GAME.run(1, IN.HEAVY); GAME.run(11); shot('no ar: ' + C.JH.name);
    [A, B] = reset(130); GAME.run(1, 0, IN.HEAVY); GAME.run(18); shot('apanhando');
  `,
  // especiais
  pulsar2: base + `
    let A, B;
    const feitico = (bits, n, nome, dist = 420, ang) => { [A, B] = reset(dist); if (ang !== undefined) aim(A, ang, 8); GAME.run(1, bits); GAME.run(n); shot(nome); };
    feitico(IN.SPECIAL, 10, C.SN.name + ': reto', 520, 0);
    feitico(IN.SPECIAL, 12, C.SN.name + ': para cima', 520, 55);
    feitico(IN.SPECIAL, 16, C.SN.name + ': para baixo, ricochete', 520, -32);
    feitico(IN.SPECIAL | IN.RIGHT, 9, C.SF.name + ': gira', 260);
    GAME.run(12); shot(C.SF.name + ': abre');
    [A, B] = reset(480); A.plsGiro = 3; GAME.run(1, IN.SPECIAL | IN.LEFT); GAME.run(3); shot(C.SB.name + ': o feixe salta');
    GAME.run(4); GAME.run(1, IN.SPECIAL); GAME.run(10); shot(C.SB.name + ' › ' + C.SN.name);
    feitico(IN.SPECIAL | IN.DOWN, 10, C.SD.name + ': fecha', 520);
    for (let i = 0; i < 30; i++) GAME.run(1, IN.SPECIAL | IN.DOWN); shot(C.SD.name + ': a volta dobra');
    [A, B] = reset(90); GAME.run(1, 0, IN.UP); GAME.run(6); GAME.run(1, IN.SPECIAL | IN.UP); GAME.run(8); shot(C.SU.name);
    [A, B] = reset(280); A.plsGiro = 5; GAME.run(1, IN.HEAVY | IN.DOWN); GAME.run(12); shot(C.HD.name + ': abre');
    GAME.run(30); shot(C.HD.name + ': os feixes cortam');
    [A, B] = reset(420); GAME.run(1, IN.UP); GAME.run(8); aim(A, -24, 7); GAME.run(1, IN.SPECIAL); GAME.run(10); shot('no ar: ' + C.JS.name);
    [A, B] = reset(90); GAME.run(1, IN.UP); GAME.run(10); GAME.run(1, IN.SPECIAL | IN.DOWN); GAME.run(9); shot('no ar ↓: ' + C.JSD.name);
  `,
  // combos fluidos: três momentos de cada
  pulsar3: base + `
    const TRIES = [['L1', IN.LIGHT, 0], ['LF', IN.LIGHT, IN.RIGHT], ['LD', IN.LIGHT, IN.DOWN], ['LU', IN.LIGHT, IN.UP], ['LB', IN.LIGHT, IN.LEFT], ['K', IN.KICK, 0], ['KF', IN.KICK, IN.RIGHT], ['KD', IN.KICK, IN.DOWN], ['KU', IN.KICK, IN.UP], ['KB', IN.KICK, IN.LEFT]];
    const FIN = { L1: 'LC', LF: 'LCF', LD: 'LCD', LU: 'LCU', LB: 'LCB', K: 'KC', KF: 'KCF', KD: 'KCD', KU: 'KCU', KB: 'KCB' };
    for (const [first, bit, dir] of TRIES) {
      const [A, B] = reset(100);
      const want = FIN[first], seen = {};
      for (let i = 0; i < 170; i++) {
        const fwd = B.x >= A.x ? IN.RIGHT : IN.LEFT, back = fwd === IN.RIGHT ? IN.LEFT : IN.RIGHT;
        const d = dir === IN.RIGHT ? fwd : dir === IN.LEFT ? back : dir;
        GAME.run(1, d | (A.mv === want ? 0 : (i % 3 === 0 ? bit : 0)));
        if (A.mv === want) for (const q of [10, 22, 34]) if (A.mf === q && !seen[q]) { seen[q] = 1; shot(C[want].name + ' f' + q); }
        if (A.mv === want && A.mf > 36) break;
      }
    }
  `,
  // a mecânica passo a passo, com o HUD
  pulsarMec: base + `
    let [A, B] = reset(460);
    GAME.run(10); shot('Giro 1: a volta leva 132 quadros');
    GAME.run(30); shot('+30 quadros: o feixe girou 82°');
    A.plsGiro = 5; GAME.run(30); shot('Giro 5: 60 quadros por volta');
    [A, B] = reset(460); aim(A, -8, 4); GAME.run(4); shot('NA MIRA: o feixe da frente cruza o oponente');
    aim(A, -8, 8); GAME.run(1, IN.SPECIAL); GAME.run(14); shot('o Pulso acerta: Giro sobe');
    [A, B] = reset(460); aim(A, 70, 8); GAME.run(1, IN.SPECIAL); GAME.run(10); shot('feixe para cima: o tiro sobe');
    [A, B] = reset(460); aim(A, -34, 8); GAME.run(1, IN.SPECIAL); GAME.run(16); shot('feixe para baixo: ricochete');
    [A, B] = reset(460); A.plsGiro = 1; GAME.run(1, IN.SPECIAL | IN.LEFT); GAME.run(6); shot('SEM GIRO: o Glitch recusa');
    [A, B] = reset(460); A.plsGiro = 4; GAME.run(1, IN.SPECIAL | IN.LEFT); GAME.run(1, 0, IN.UP); GAME.run(12); shot('Glitch: o feixe segue o oponente no ar');
    [A, B] = reset(300); A.plsGiro = 5; GAME.run(20); shot('Giro 5: MAGNETAR pronto');
    GAME.run(1, IN.HEAVY | IN.DOWN); GAME.run(40); shot('MAGNETAR: os feixes acertam');
    GAME.run(110); shot('fim da volta: Giro 1');
  `,
  // o supremo
  pulsarX: base + `
    let [A, B] = reset(240); A.meter = 100; A.plsGiro = 2; GAME.run(20);
    GAME.run(1, IN.SUPER); GAME.run(14); shot('fecha os braços');
    for (let i = 0; i < 40; i++) { GAME.run(1); if (GAME.G.M.cine) break; }
    const G = GAME.G;
    const to = (f, nome) => { let k = 0; while (G.M.cine && G.M.cine.f < f && k++ < 400) { Supreme.camera(G); GAME.run(1); } Supreme.camera(G); shot(nome + ' ' + (G.M.cine ? G.M.cine.f : 'fim')); };
    to(8, 'o feixe pega'); to(24, 'pião'); to(44, 'acelera'); to(70, 'o disco'); to(94, 'primeira varrida'); to(122, 'estrobo');
    to(150, 'estrobo'); to(196, 'sexta varrida'); to(226, 'enrola'); to(236, 'o ponto branco'); to(246, 'carrega'); to(252, 'O FEIXE');
    to(262, 'atravessa'); to(282, 'reverência'); to(298, 'assenta');
    GAME.run(30); shot('fim: Giro 3');
  `,
  // de perto
  pulsarPerto: base + `
    const near = (A, z = 2.2, n = 1, bits = 0) => { for (let i = 0; i < n; i++) { Camera.over = { x: A.x + A.face * 10, y: A.y - 105, z, w: 1 }; GAME.run(1, typeof bits === 'function' ? bits(i) : bits); } };
    let [A] = reset(380);
    near(A, 2.6, 50); shot('guarda');
    near(A, 2.4, 14, IN.RIGHT); shot('andando');
    [A] = reset(200); near(A, 2.2, 1, IN.LIGHT); near(A, 2.2, 5); shot('ponta de dedo');
    [A] = reset(200); near(A, 2.0, 1, IN.HEAVY); near(A, 2.0, 12); shot('grand battement');
    [A] = reset(200); near(A, 2.0, 1, IN.SPECIAL | IN.RIGHT); near(A, 2.0, 12); shot('pirueta');
    [A] = reset(420); near(A, 2.0, 1, IN.SPECIAL); near(A, 2.0, 9); shot('pulso: mão em leque');
    [A] = reset(200); near(A, 2.0, 1, IN.KICK); near(A, 2.0, 8); shot('chute');
    [A] = reset(380); A.plsGiro = 5; A.meter = 100; near(A, 2.2, 40); shot('Giro 5, barra cheia');
  `,
  // 20 segundos parada, um quadro por segundo: respiração, apoio e os gestos soltos
  pulsarParado: base + `
    const [A] = reset(460);
    for (let s = 1; s <= 20; s++) { for (let i = 0; i < 60; i++) { Camera.over = { x: A.x + 10, y: -110, z: 2.0, w: 1 }; GAME.run(1); } shot('parada ' + s + 's'); }
  `,
  // apanhando na cabeça, na barriga e na perna, bloqueando, quicando e na parede
  pulsarReacao: base + `
    let [A, B] = reset(120);
    const look = () => { Camera.over = { x: (A.x + B.x) / 2, y: Math.min(-110, A.y - 110), z: 1.6, w: 1 }; };
    const hit = (bits, n, nome, dist = 120, mine = 0) => { [A, B] = reset(dist); for (let i = 0; i < n; i++) { look(); GAME.run(1, mine, i === 0 ? bits : 0); } shot(nome); };
    hit(IN.LIGHT, 10, 'na cabeça');
    hit(IN.HEAVY, 22, 'na barriga', 140);
    hit(IN.KICK | IN.DOWN, 16, 'na perna');
    [A, B] = reset(120); for (let i = 0; i < 14; i++) { look(); GAME.run(1, IN.LEFT, i === 2 ? IN.HEAVY : 0); } shot('bloqueando');
    hit(IN.HEAVY | IN.DOWN, 30, 'derrubada', 140);
    [A, B] = reset(120); A.x = -(ARENA.half - ARENA.wallPad - 30); B.x = A.x + 110; for (let i = 0; i < 26; i++) { look(); GAME.run(1, 0, i === 0 ? IN.HEAVY | IN.LEFT : 0); } shot('na parede');
    [A, B] = reset(120, 'pulsar'); for (let i = 0; i < 30; i++) { look(); GAME.run(1, 0, i === 0 ? IN.SPECIAL | IN.LEFT : 0); } shot('rodando como pião (espelho)');
  `,
  // entrada e vitória, de perto
  pulsarCena: `
    GAME.reset('pulsar', 'storm', 'temple');
    const [A, B] = GAME.G.M.fighters; A.x = -180; B.x = 180; A.face = 1; B.face = -1;
    playAnim(A, 'intro'); setState(A, 'intro');
    for (let i = 1; i <= 150; i++) { Camera.over = { x: A.x, y: -140, z: 1.6, w: 1 }; GAME.run(1); if ([8, 24, 44, 58, 72, 96, 120, 145].includes(i)) shot('entrada ' + i); }
    playAnim(A, 'victory'); setState(A, 'victory');
    for (let i = 1; i <= 150; i++) { Camera.over = { x: A.x, y: -125, z: 1.8, w: 1 }; GAME.run(1); if ([12, 24, 40, 70, 110, 145].includes(i)) shot('vitória ' + i); }
  `,
  // luta de verdade com a IA
  pulsarLutas: `
    for (const b of ['tide', 'monk', 'destiny', 'storm']) {
      GAME.start({ p1: 'pulsar', p2: b, stage: 'temple', cpu: ['aggressive', 'chaotic'], skipIntro: true, seed: b.length * 7 + 3 });
      GAME.G.M.fighters[0].meter = 100;
      for (let k = 0; k < 2; k++) { GAME.frames(300); shot('pulsara x ' + b + ' t' + (k + 1)); }
    }
  `,
  // um golpe quadro a quadro: pulsarFilme:H:3
  pulsarFilme: (id = 'H', passo = '3', dist = '200', z = '1.35') => base + `
    const [A, B] = reset(${Number(dist)});
    const INP = ${INP};
    A.meter = 100; A.plsGiro = '${id}' === 'HD' ? 5 : '${id}' === 'SB' ? 3 : A.plsGiro;
    const fr = (bits) => { Camera.over = { x: (A.x + B.x) / 2, y: -120, z: ${Number(z)}, w: 1 }; GAME.run(1, bits); };
    fr(INP['${id}']);
    for (let i = 1; i <= 36; i++) { fr(0); if (i % ${Number(passo)} === 0) shot('${id} q' + i + ' [' + A.mv + ' ' + A.mf + ']'); }
  `,
  // um combo fluido inteiro: pulsarFluido:LCB:4
  pulsarFluido: (want = 'LC', passo = '4') => base + `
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
