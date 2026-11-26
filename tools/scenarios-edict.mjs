// Cenários de captura da Magistrada dos Éditos (node tools/shot.mjs edict / edict2 / edictLei / edictX / edictPerto / edictCena /
// edictLutas / edictFilme:<golpe>:<passo> / edictFluido:<combo>:<passo>).
const base = `
  const C = CHARS.edict.moves;
  const reset = (dist, b = 'storm', st = 'temple') => { GAME.reset('edict', b, st); const [A, B] = GAME.G.M.fighters; A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1; GAME.run(14); HUD.ann.length = 0; return [A, B]; };
  const lei = (F, cat) => { const M = GAME.G.M; F.edtLaws.push({ cat, at: M.frame, until: M.frame + 480, auth: 150 }); };
`;
const INP = `{ L1: IN.LIGHT, L2: IN.LIGHT, H: IN.HEAVY, HF: IN.HEAVY | IN.RIGHT, HU: IN.HEAVY | IN.UP, HB: IN.HEAVY | IN.LEFT, HD: IN.HEAVY | IN.DOWN, K: IN.KICK, KF: IN.KICK | IN.RIGHT, KU: IN.KICK | IN.UP, KD: IN.KICK | IN.DOWN, KB: IN.KICK | IN.LEFT, SN: IN.SPECIAL, SF: IN.SPECIAL | IN.RIGHT, SD: IN.SPECIAL | IN.DOWN, SU: IN.SPECIAL | IN.UP, SB: IN.SPECIAL | IN.LEFT, X: IN.SUPER, LF: IN.LIGHT | IN.RIGHT, LU: IN.LIGHT | IN.UP, LD: IN.LIGHT | IN.DOWN, LB: IN.LIGHT | IN.LEFT }`;

export default {
  // visual e golpes de base
  edict: base + `
    let [A, B] = reset(380);
    GAME.run(40); shot('parada');
    GAME.run(14, IN.RIGHT); shot('andando');
    [A, B] = reset(340); GAME.run(1, IN.UP); GAME.run(10); shot('pulo');
    GAME.run(4); GAME.run(1, IN.UP); GAME.run(5); shot('pulo duplo');
    const golpe = (bits, n, nome, dist = 170) => { [A, B] = reset(dist); GAME.run(1, bits); GAME.run(n); shot(nome); };
    golpe(IN.LIGHT, 5, 'leve: ' + C.L1.name);
    [A, B] = reset(170); GAME.run(1, IN.LIGHT); GAME.run(8); GAME.run(1, IN.LIGHT); GAME.run(6); shot('leve › leve: ' + C.L2.name);
    golpe(IN.HEAVY, 10, 'pesado: a vara sobe');
    golpe(IN.HEAVY, 15, 'pesado: ' + C.H.name);
    golpe(IN.HEAVY | IN.RIGHT, 15, '→ pesado: ' + C.HF.name, 260);
    golpe(IN.HEAVY | IN.UP, 10, '↑ pesado: ' + C.HU.name);
    golpe(IN.HEAVY | IN.LEFT, 13, '← pesado: ' + C.HB.name, 300);
    golpe(IN.KICK, 8, 'chute: ' + C.K.name);
    golpe(IN.KICK | IN.DOWN, 10, '↓ chute: ' + C.KD.name);
    golpe(IN.LIGHT | IN.LEFT, 8, '← leve: ' + C.LB.name);
    golpe(IN.KICK | IN.LEFT, 10, '← chute: ' + C.KB.name);
    [A, B] = reset(130); GAME.run(1, 0, IN.HEAVY); GAME.run(18); shot('apanhando');
  `,
  // especiais
  edict2: base + `
    let A, B;
    const feitico = (bits, n, nome, dist = 420) => { [A, B] = reset(dist); GAME.run(1, bits); GAME.run(n); shot(nome); };
    feitico(IN.SPECIAL, 16, C.SN.name);
    feitico(IN.SPECIAL | IN.RIGHT, 19, C.SF.name, 300);
    [A, B] = reset(420); GAME.run(1, 0, IN.UP); GAME.run(30); GAME.run(1, IN.SPECIAL | IN.DOWN); GAME.run(14); shot(C.SD.name + ': lavra o pulo');
    GAME.run(30); shot('a placa no alto');
    [A, B] = reset(420); GAME.run(1, IN.UP); GAME.run(40); GAME.run(1, IN.SPECIAL | IN.LEFT); GAME.run(20); shot(C.SB.name + ': de ofício');
    feitico(IN.SPECIAL | IN.DOWN, 18, C.SD.name + ': sem flagrante');
    [A, B] = reset(160); B.y = -160; B.vy = -200; GAME.run(1, IN.SPECIAL | IN.UP); GAME.run(8); shot(C.SU.name);
    [A, B] = reset(240); GAME.run(1, IN.UP | IN.RIGHT); GAME.run(12); GAME.run(1, IN.SPECIAL); GAME.run(14); shot('no ar: ' + C.JS.name);
    [A, B] = reset(160); GAME.run(1, IN.UP); GAME.run(12); GAME.run(1, IN.SPECIAL | IN.DOWN); GAME.run(12); shot('no ar ↓: ' + C.JSD.name);
    [A, B] = reset(120); B.edtAutos = 2; GAME.run(1, IN.HEAVY | IN.DOWN); GAME.run(14); shot(C.HD.name + ' com 2 Autos');
  `,
  // a lei em vigor: placas, multa, Autos e Pena Máxima
  edictLei: base + `
    let [A, B] = reset(360); lei(A, 'PULO'); lei(A, 'CHUTE'); GAME.run(40); shot('dois éditos em vigor');
    GAME.run(1, 0, IN.UP); GAME.run(6); shot('ele pula: multa');
    GAME.run(30); shot('o Auto cravado');
    [A, B] = reset(160); lei(A, 'LEVE'); B.edtAutos = 3; GAME.run(30); shot('pena máxima pronta');
    GAME.run(1, IN.HEAVY | IN.DOWN); GAME.run(15); shot('Pena Máxima');
    [A, B] = reset(260); lei(A, 'LEVE'); GAME.run(20); GAME.run(1, IN.LIGHT); GAME.run(6); shot('ela infringe: o édito cai');
    GAME.run(20); shot('a placa despenca');
  `,
  // o supremo
  edictX: base + `
    let [A, B] = reset(240); A.meter = 100; B.edtAutos = 2; GAME.run(20);
    GAME.run(1, IN.SUPER); GAME.run(30); shot('o chamado');
    for (let i = 0; i < 40; i++) { GAME.run(1); if (GAME.G.M.cine) break; }
    const G = GAME.G;
    const to = (f, nome) => { let k = 0; while (G.M.cine && G.M.cine.f < f && k++ < 400) { Supreme.camera(G); GAME.run(1); } Supreme.camera(G); shot(nome + ' ' + (G.M.cine ? G.M.cine.f : 'fim')); };
    to(10, 'gongo'); to(40, 'as placas'); to(66, 'os meirinhos'); to(96, 'de joelhos'); to(150, 'as talas');
    to(190, 'a leitura'); to(224, 'o xiezhi'); to(252, 'a chifrada'); to(258, 'quadro'); to(268, 'veredito');
    to(306, 'assenta');
    GAME.run(30); shot('fim');
  `,
  // de perto
  edictPerto: base + `
    const near = (A, z = 2.2, n = 1, bits = 0) => { for (let i = 0; i < n; i++) { Camera.over = { x: A.x + A.face * 10, y: A.y - 105, z, w: 1 }; GAME.run(1, typeof bits === 'function' ? bits(i) : bits); } };
    let [A] = reset(380);
    near(A, 2.6, 50); shot('guarda');
    near(A, 2.4, 14, IN.RIGHT); shot('andando');
    [A] = reset(200); near(A, 2.2, 1, IN.LIGHT); near(A, 2.2, 5); shot('palma');
    [A] = reset(200); near(A, 2.0, 1, IN.HEAVY); near(A, 2.0, 12); shot('montanha no alto');
    [A] = reset(200); near(A, 2.0, 1, IN.HEAVY | IN.LEFT); near(A, 2.0, 15); shot('rosário girado');
    [A] = reset(200); near(A, 2.0, 1, IN.SPECIAL | IN.LEFT); near(A, 2.0, 14); shot('poço na palma');
    [A] = reset(200); near(A, 2.0, 1, IN.KICK); near(A, 2.0, 8); shot('pisão');
    [A] = reset(380); A.meter = 100; near(A, 2.2, 40); shot('barra cheia');
  `,
  // entrada e vitória, de perto
  edictCena: `
    GAME.reset('edict', 'storm', 'temple');
    const [A, B] = GAME.G.M.fighters; A.x = -180; B.x = 180; A.face = 1; B.face = -1;
    playAnim(A, 'intro'); setState(A, 'intro');
    for (let i = 1; i <= 160; i++) { Camera.over = { x: A.x, y: -125, z: 1.8, w: 1 }; GAME.run(1); if ([20, 60, 80, 96, 128, 150].includes(i)) shot('entrada ' + i); }
    playAnim(A, 'victory'); setState(A, 'victory');
    for (let i = 1; i <= 150; i++) { Camera.over = { x: A.x, y: -125, z: 1.8, w: 1 }; GAME.run(1); if ([16, 50, 100, 140].includes(i)) shot('vitória ' + i); }
  `,
  // a tela de seleção real com o cursor no monge
  edictSelecao: `
    GAME.screen('select', { mode: 'cpu' }); GAME.frames(90);
    SelectScreen.cursor[0] = ROSTER_ORDER.indexOf('edict'); GAME.frames(120); shot('seleção: ' + CHARS.edict.name);
    GAME.frames(60); shot('seleção +60');
  `,
  // luta de verdade com a IA
  edictLutas: `
    for (const b of ['tide', 'ronin', 'hood', 'storm']) {
      GAME.start({ p1: 'edict', p2: b, stage: 'temple', cpu: ['aggressive', 'chaotic'], skipIntro: true, seed: b.length * 7 + 3 });
      GAME.G.M.fighters[0].meter = 100;
      for (let k = 0; k < 2; k++) { GAME.frames(300); shot('juíza x ' + b + ' t' + (k + 1)); }
    }
  `,
  // um golpe quadro a quadro: edictFilme:H:3
  edictFilme: (id = 'H', passo = '3', dist = '200', z = '1.35') => base + `
    const [A, B] = reset(${Number(dist)});
    const INP = ${INP};
    A.meter = 100;
    const fr = (bits) => { Camera.over = { x: (A.x + B.x) / 2, y: -120, z: ${Number(z)}, w: 1 }; GAME.run(1, bits); };
    fr(INP['${id}']);
    for (let i = 1; i <= 36; i++) { fr(0); if (i % ${Number(passo)} === 0) shot('${id} q' + i + ' [' + A.mv + ' ' + A.mf + ']'); }
  `,
  // um combo fluido inteiro: edictFluido:LCB:4
  edictFluido: (want = 'LC', passo = '4') => base + `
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
