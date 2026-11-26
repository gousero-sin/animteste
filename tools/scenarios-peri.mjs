// Capturas de Peri, o Cometa (node tools/shot.mjs peri / peri2 / periMec / periX / periPerto / periParado / periReacao /
// periLutas / periFilme:<golpe>:<passo> / periFluido:<combo>:<passo> / periClaro).
const base = `
  const C = CHARS.peri.moves;
  const reset = (dist, b = 'storm', st = 'temple') => { GAME.reset('peri', b, st); const [A, B] = GAME.G.M.fighters; A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1; GAME.run(14); HUD.ann.length = 0; return [A, B]; };
  // ↓ + especial e segura (em órbita, o especial segurado mantém a volta)
  const orbita = (n, extra = 0) => { for (let i = 0; i < n; i++) GAME.run(1, IN.SPECIAL | (i < 2 ? IN.DOWN : 0) | extra); };
`;
const INP = `{ L1: IN.LIGHT, L2: IN.LIGHT, H: IN.HEAVY, HF: IN.HEAVY | IN.RIGHT, HU: IN.HEAVY | IN.UP, HB: IN.HEAVY | IN.LEFT, HD: IN.HEAVY | IN.DOWN, K: IN.KICK, KF: IN.KICK | IN.RIGHT, KU: IN.KICK | IN.UP, KD: IN.KICK | IN.DOWN, KB: IN.KICK | IN.LEFT, SN: IN.SPECIAL, SF: IN.SPECIAL | IN.RIGHT, SD: IN.SPECIAL | IN.DOWN, SU: IN.SPECIAL | IN.UP, SB: IN.SPECIAL | IN.LEFT, X: IN.SUPER, LF: IN.LIGHT | IN.RIGHT, LU: IN.LIGHT | IN.UP, LD: IN.LIGHT | IN.DOWN, LB: IN.LIGHT | IN.LEFT }`;
const FIRST = `{ LC: ['L1', IN.LIGHT, 0], LCF: ['LF', IN.LIGHT, IN.RIGHT], LCD: ['LD', IN.LIGHT, IN.DOWN], LCU: ['LU', IN.LIGHT, IN.UP], LCB: ['LB', IN.LIGHT, IN.LEFT], KC: ['K', IN.KICK, 0], KCF: ['KF', IN.KICK, IN.RIGHT], KCD: ['KD', IN.KICK, IN.DOWN], KCU: ['KU', IN.KICK, IN.UP], KCB: ['KB', IN.KICK, IN.LEFT] }`;

export default {
  // visual e golpes de base
  peri: base + `
    let [A, B] = reset(380);
    GAME.run(40); shot('guarda: as caudas para longe do oponente');
    GAME.run(14, IN.RIGHT); shot('andando');
    [A, B] = reset(560); GAME.run(1, IN.RIGHT); GAME.run(2); GAME.run(1, IN.RIGHT); GAME.run(16, IN.RIGHT); shot('correndo: ' + A.st);
    [A, B] = reset(340); GAME.run(1, IN.UP); GAME.run(8); shot('pulo: subindo');
    GAME.run(10); shot('pulo: ápice');
    GAME.run(10); shot('pulo: caindo');
    const golpe = (bits, n, nome, dist = 160) => { [A, B] = reset(dist); GAME.run(1, bits); GAME.run(n); shot(nome); };
    golpe(IN.LIGHT, 5, 'leve: ' + C.L1.name);
    [A, B] = reset(160); GAME.run(1, IN.LIGHT); GAME.run(8); GAME.run(1, IN.LIGHT); GAME.run(6); shot('leve › leve: ' + C.L2.name);
    golpe(IN.HEAVY, 9, 'pesado: o núcleo vai longe para trás');
    golpe(IN.HEAVY, 14, 'pesado: ' + C.H.name);
    golpe(IN.HEAVY | IN.RIGHT, 14, '→ pesado: ' + C.HF.name, 240);
    golpe(IN.HEAVY | IN.UP, 11, '↑ pesado: ' + C.HU.name);
    golpe(IN.KICK, 8, 'chute: ' + C.K.name);
    golpe(IN.KICK | IN.DOWN, 9, '↓ chute: ' + C.KD.name);
    [A, B] = reset(260); GAME.run(1, IN.UP | IN.RIGHT); GAME.run(10); GAME.run(1, IN.HEAVY); GAME.run(9); shot('no ar: ' + C.JH.name);
    [A, B] = reset(130); GAME.run(1, 0, IN.HEAVY); GAME.run(18); shot('apanhando');
  `,
  // especiais e o plus
  peri2: base + `
    let A, B;
    const esp = (bits, n, nome, dist = 300) => { [A, B] = reset(dist); GAME.run(1, bits); GAME.run(n); shot(nome); };
    esp(IN.SPECIAL, 8, C.SN.name + ': tira a lasca');
    esp(IN.SPECIAL, 26, C.SN.name + ': a curva por cima');
    esp(IN.SPECIAL, 40, C.SN.name + ': desce atrás');
    esp(IN.SPECIAL | IN.RIGHT, 10, C.SF.name + ': rente ao chão', 170);
    GAME.run(8); shot(C.SF.name + ': do outro lado');
    esp(IN.SPECIAL | IN.UP, 14, C.SU.name + ': subindo', 200);
    GAME.run(10); shot(C.SU.name + ': quase parado no topo');
    esp(IN.SPECIAL | IN.LEFT, 13, C.SB.name, 330);
    esp(IN.HEAVY | IN.DOWN, 10, C.HD.name + ': no ar', 160);
    GAME.run(6); shot(C.HD.name + ': cratera');
    esp(IN.HEAVY | IN.LEFT, 16, C.HB.name, 200);
    [A, B] = reset(240); GAME.run(1, IN.UP | IN.RIGHT); GAME.run(12); GAME.run(1, IN.SPECIAL); GAME.run(12); shot('no ar: ' + C.JS.name);
    [A, B] = reset(180); GAME.run(1, IN.UP); GAME.run(12); GAME.run(1, IN.SPECIAL | IN.DOWN); GAME.run(10); shot('no ar ↓: ' + C.JSD.name);
  `,
  // a mecânica passo a passo, com o HUD
  periMec: base + `
    let [A, B] = reset(220);
    GAME.run(10); shot('fôlego cheio');
    orbita(8); shot('entrou em órbita: o caminho no palco');
    orbita(14); shot('subindo: ' + (A.cmtOrb ? 'EM ÓRBITA' : '-'));
    orbita(16); shot('afélio: quase parado no alto');
    orbita(26); shot('periélio do outro lado');
    orbita(14); shot('passagem rente ao chão');
    GAME.run(1); GAME.run(5); shot('Estilingue no periélio: rasante');
    [A, B] = reset(220); orbita(40); GAME.run(1); GAME.run(8); shot('Estilingue no afélio: mergulho');
    [A, B] = reset(220); orbita(150); shot('sem fôlego: cai');
    [A, B] = reset(220); A.cmtLap = 10; GAME.run(1, IN.SPECIAL | IN.DOWN); GAME.run(8); shot('recusa: SEM FÔLEGO');
    [A, B] = reset(500); GAME.run(1, IN.SPECIAL | IN.DOWN); GAME.run(8); shot('recusa: LONGE DEMAIS');
    { GAME.reset('peri', 'storm', 'temple'); const [P, Q] = GAME.G.M.fighters; const lim = ARENA.half - ARENA.wallPad; Q.x = lim - 170; P.x = Q.x - 200; P.face = 1; Q.face = -1; GAME.run(14); orbita(30); shot('perto da parede: o raio encolhe ' + Math.round(P.cmtRx)); }
    [A, B] = reset(220); orbita(30); for (let i = 0; i < 20; i++) GAME.run(1, IN.SPECIAL, i === 4 ? IN.KICK | IN.UP : 0); shot('pego no alto: a órbita quebra');
  `,
  // o supremo
  periX: base + `
    let [A, B] = reset(220); A.meter = 100; GAME.run(20);
    GAME.run(1, IN.SUPER); GAME.run(20); shot('chama');
    for (let i = 0; i < 40; i++) { GAME.run(1); if (GAME.G.M.cine) break; }
    const G = GAME.G;
    const to = (f, nome) => { let k = 0; while (G.M.cine && G.M.cine.f < f && k++ < 400) { Supreme.camera(G); GAME.run(1); } Supreme.camera(G); shot(nome + ' ' + (G.M.cine ? G.M.cine.f : 'fim')); };
    to(8, 'a rasante'); to(30, 'vai embora'); to(56, 'some na curva'); to(76, 'o céu esfria: o ponto de luz');
    to(100, 'a elipse inteira'); to(126, 'o ponto cresce'); to(140, 'as caudas abrem'); to(150, 'primeira passagem');
    to(180, 'segunda'); to(206, 'terceira'); to(228, 'o cometa vem'); to(236, 'ATRAVESSA');
    to(250, 'chuva de lascas'); to(276, 'derrapa'); to(306, 'sacode o gelo'); to(326, 'fim');
    GAME.run(30); shot('depois');
  `,
  // de perto
  periPerto: base + `
    const near = (A, z = 2.2, n = 1, bits = 0) => { for (let i = 0; i < n; i++) { Camera.over = { x: A.x + A.face * 10, y: A.y - 120, z, w: 1 }; GAME.run(1, typeof bits === 'function' ? bits(i) : bits); } };
    let [A] = reset(380);
    near(A, 2.6, 50); shot('guarda: o núcleo de gelo');
    near(A, 2.4, 14, IN.RIGHT); shot('andando');
    [A] = reset(200); near(A, 2.2, 1, IN.LIGHT); near(A, 2.2, 5); shot('lasca');
    [A] = reset(200); near(A, 2.0, 1, IN.HEAVY); near(A, 2.0, 10); shot('o núcleo recua');
    [A] = reset(200); near(A, 2.0, 1, IN.HEAVY); near(A, 2.0, 14); shot('cabeçada');
    [A] = reset(220); { const B = GAME.G.M.fighters[1]; for (let i = 0; i < 40; i++) { Camera.over = { x: B.x, y: -230, z: 1.05, w: 1 }; GAME.run(1, IN.SPECIAL | (i < 2 ? IN.DOWN : 0)); } } shot('em órbita: deitado na curva');
    [A] = reset(380); A.meter = 100; near(A, 2.2, 40); shot('barra cheia');
  `,
  // vinte segundos parado, um quadro por segundo: respiração, apoio e os gestos soltos
  periParado: base + `
    const [A] = reset(560);
    for (let s = 1; s <= 20; s++) { for (let i = 0; i < 60; i++) { Camera.over = { x: A.x, y: -120, z: 2.2, w: 1 }; GAME.run(1); } shot('parado ' + s + 's [' + (A.anim || A.st) + ']'); }
  `,
  // apanhando na cabeça, na barriga e na perna, bloqueando, quicando e na parede
  periReacao: base + `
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
  periLutas: `
    for (const b of ['tide', 'monk', 'destiny', 'storm']) {
      GAME.start({ p1: 'peri', p2: b, stage: 'temple', cpu: ['aggressive', 'chaotic'], skipIntro: true, seed: b.length * 7 + 3 });
      GAME.G.M.fighters[0].meter = 100;
      for (let k = 0; k < 2; k++) { GAME.frames(300); shot('peri x ' + b + ' t' + (k + 1)); }
    }
  `,
  // silhueta em fundo claro e pequena (30%)
  periClaro: base + `
    let [A, B] = reset(300, 'monk', 'temple');
    GAME.run(30); shot('guarda');
    orbita(30); shot('em órbita');
    [A, B] = reset(160, 'monk', 'temple'); GAME.run(1, IN.HEAVY | IN.RIGHT); GAME.run(14); shot('rasante de ombro');
  `,
  // um golpe quadro a quadro: periFilme:H:3
  periFilme: (id = 'H', passo = '3', dist = '200', z = '1.35') => base + `
    const [A, B] = reset(${Number(dist)});
    const INP = ${INP};
    A.meter = 100;
    const fr = (bits) => { Camera.over = { x: (A.x + B.x) / 2, y: Math.min(-120, A.y - 100), z: ${Number(z)}, w: 1 }; GAME.run(1, bits); };
    fr(INP['${id}']);
    for (let i = 1; i <= 40; i++) { fr('${id}' === 'SD' ? IN.SPECIAL : 0); if (i % ${Number(passo)} === 0) shot('${id} q' + i + ' [' + A.mv + ' ' + A.mf + ']'); }
  `,
  // um combo fluido inteiro: periFluido:LCB:4
  periFluido: (want = 'LC', passo = '4') => base + `
    const FIRST = ${FIRST};
    const [first, bit, dir] = FIRST['${want}'];
    const [A, B] = reset(100);
    let seen = 0;
    for (let i = 0; i < 260; i++) {
      Camera.over = { x: (A.x + B.x) / 2, y: Math.min(-110, (A.y + B.y) / 2 - 110), z: 1.15, w: 1 };
      const fwd = B.x >= A.x ? IN.RIGHT : IN.LEFT, back = fwd === IN.RIGHT ? IN.LEFT : IN.RIGHT;
      const d = dir === IN.RIGHT ? fwd : dir === IN.LEFT ? back : dir;
      GAME.run(1, A.mv === '${want}' ? 0 : d | (i % 3 === 0 ? bit : 0));
      if (A.mv === '${want}' && A.mf % ${Number(passo)} === 0 && A.mf !== seen) { seen = A.mf; shot('${want} ' + A.mf); }
      if (seen && A.mv !== '${want}') break;
    }
  `,
};
