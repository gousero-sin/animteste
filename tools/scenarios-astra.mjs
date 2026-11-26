// Cenários de captura da Astra, a Cartógrafa do Céu (node tools/shot.mjs astra / astra2 / astraMec / astraX / astraPerto /
// astraParado / astraReacao / astraLutas / astraFilme:<golpe>:<passo> / astraFluido:<combo>:<passo>).
const base = `
  const C = CHARS.astra.moves;
  const reset = (dist, b = 'storm', st = 'temple') => { GAME.reset('astra', b, st); const [A, B] = GAME.G.M.fighters; A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1; GAME.run(14); HUD.ann.length = 0; return [A, B]; };
`;
const INP = `{ L1: IN.LIGHT, L2: IN.LIGHT, H: IN.HEAVY, HF: IN.HEAVY | IN.RIGHT, HU: IN.HEAVY | IN.UP, HB: IN.HEAVY | IN.LEFT, HD: IN.HEAVY | IN.DOWN, K: IN.KICK, KF: IN.KICK | IN.RIGHT, KU: IN.KICK | IN.UP, KD: IN.KICK | IN.DOWN, KB: IN.KICK | IN.LEFT, SN: IN.SPECIAL, SF: IN.SPECIAL | IN.RIGHT, SD: IN.SPECIAL | IN.DOWN, SU: IN.SPECIAL | IN.UP, SB: IN.SPECIAL | IN.LEFT, X: IN.SUPER, LF: IN.LIGHT | IN.RIGHT, LU: IN.LIGHT | IN.UP, LD: IN.LIGHT | IN.DOWN, LB: IN.LIGHT | IN.LEFT }`;

export default {
  // visual e golpes de base
  astra: base + `
    let [A, B] = reset(380);
    GAME.run(40); shot('guarda: foco médio');
    GAME.run(14, IN.RIGHT); shot('andando');
    [A, B] = reset(380); A.astFocus = 0; GAME.run(30); shot('foco perto: encolhida');
    [A, B] = reset(380); A.astFocus = 2; GAME.run(30); shot('foco longe: na ponta do pé');
    [A, B] = reset(340); GAME.run(1, IN.UP); GAME.run(5); shot('pulo: subida');
    GAME.run(6); shot('pulo: ápice');
    GAME.run(4); GAME.run(1, IN.UP); GAME.run(5); shot('pulo duplo');
    const golpe = (bits, n, nome, dist = 170) => { [A, B] = reset(dist); GAME.run(1, bits); GAME.run(n); shot(nome); };
    golpe(IN.LIGHT, 5, 'leve: ' + C.L1.name);
    [A, B] = reset(170); GAME.run(1, IN.LIGHT); GAME.run(8); GAME.run(1, IN.LIGHT); GAME.run(6); shot('leve › leve: ' + C.L2.name);
    golpe(IN.HEAVY, 6, 'pesado: a mira');
    golpe(IN.HEAVY, C.H.s + 1, 'pesado: ' + C.H.name, 240);
    golpe(IN.HEAVY | IN.RIGHT, C.HF.s + 1, '→ pesado: ' + C.HF.name, 300);
    golpe(IN.HEAVY | IN.UP, C.HU.s + 1, '↑ pesado: ' + C.HU.name);
    golpe(IN.HEAVY | IN.DOWN, C.HD.s + 1, '↓ pesado: ' + C.HD.name, 160);
    golpe(IN.HEAVY | IN.LEFT, C.HB.s + 1, '← pesado: ' + C.HB.name, 260);
    golpe(IN.KICK, C.K.s + 1, 'chute: ' + C.K.name);
    golpe(IN.KICK | IN.DOWN, C.KD.s + 1, '↓ chute: ' + C.KD.name);
    golpe(IN.KICK | IN.UP, C.KU.s + 1, '↑ chute: ' + C.KU.name);
    [A, B] = reset(130); GAME.run(1, 0, IN.HEAVY); GAME.run(18); shot('apanhando');
  `,
  // especiais
  astra2: base + `
    let A, B;
    const esp = (bits, n, nome, dist = 300) => { [A, B] = reset(dist); GAME.run(1, bits); GAME.run(n); shot(nome); };
    esp(IN.SPECIAL, 14, C.SN.name + ': sai');
    esp(IN.SPECIAL, 24, C.SN.name + ': nítido', 300);
    esp(IN.SPECIAL | IN.RIGHT, C.SF.s + 1, C.SF.name + ': os gomos abrem');
    esp(IN.SPECIAL | IN.DOWN, 10, C.SD.name);
    [A, B] = reset(160); B.y = -160; B.vy = -200; GAME.run(1, IN.SPECIAL | IN.UP); GAME.run(C.SU.s + 1); shot(C.SU.name);
    esp(IN.SPECIAL | IN.LEFT, 16, C.SB.name + ': Estrela Solta (sem Exposição)');
    [A, B] = reset(300); A.astExpo = 1; GAME.run(1, IN.SPECIAL | IN.LEFT); GAME.run(28); shot('Cruzeiro do Sul');
    [A, B] = reset(300); A.astExpo = 2; GAME.run(1, IN.SPECIAL | IN.LEFT); GAME.run(30); shot('Escorpião');
    [A, B] = reset(420); A.astExpo = 3; GAME.run(1, IN.SPECIAL | IN.LEFT); GAME.run(22); shot('Órion: as três estrelas');
    GAME.run(14); shot('Órion: a flecha');
    [A, B] = reset(240); GAME.run(1, IN.UP | IN.RIGHT); GAME.run(12); GAME.run(1, IN.SPECIAL); GAME.run(12); shot('no ar: ' + C.JS.name);
    [A, B] = reset(160); GAME.run(1, IN.UP); GAME.run(14); GAME.run(1, IN.SPECIAL | IN.DOWN); GAME.run(10); shot('no ar ↓: ' + C.JSD.name);
  `,
  // a mecânica passo a passo, com o HUD: troca de foco, nítido, borrado, Exposição, constelação
  astraMec: base + `
    let [A, B] = reset(300);
    GAME.run(20); shot('foco médio a 300: a faixa acesa');
    GAME.run(1, IN.SPECIAL); GAME.run(20); shot('Estrela Guia: NÍTIDO, Exposição 1');
    [A, B] = reset(460); GAME.run(1, IN.SPECIAL); GAME.run(26); shot('a 460: borrado');
    [A, B] = reset(460); GAME.run(1, IN.SPECIAL | IN.DOWN | IN.RIGHT); GAME.run(14); shot('↓ especial + →: foco longe');
    GAME.run(8); GAME.run(1, IN.SPECIAL | IN.DOWN); GAME.run(14); shot('↓ especial: volta a perto');
    [A, B] = reset(300); A.astExpo = 2; GAME.run(1, IN.SPECIAL); GAME.run(20); shot('Exposição 3: ÓRION PRONTO');
    GAME.run(1, IN.SPECIAL | IN.LEFT); GAME.run(30); shot('gastou: Órion');
  `,
  // o supremo
  astraX: base + `
    let [A, B] = reset(260); A.meter = 100; GAME.run(20);
    GAME.run(1, IN.SUPER); GAME.run(30); shot('crava a luneta');
    for (let i = 0; i < 40; i++) { GAME.run(1); if (GAME.G.M.cine) break; }
    const G = GAME.G;
    const to = (f, nome) => { let k = 0; while (G.M.cine && G.M.cine.f < f && k++ < 400) { Supreme.camera(G); GAME.run(1); } Supreme.camera(G); shot(nome + ' ' + (G.M.cine ? G.M.cine.f : 'fim')); };
    to(10, 'tripé'); to(30, 'abre a capa'); to(60, 'o céu escurece'); to(112, 'primeira estrela'); to(152, 'terceira');
    to(192, 'quinta'); to(212, 'as linhas ligam'); to(232, 'a onça'); to(252, 'a onça salta'); to(264, 'ATRAVESSA');
    to(290, 'apaga'); to(318, 'o chapéu');
    GAME.run(30); shot('fim: Exposição cheia');
  `,
  // de perto
  astraPerto: base + `
    const near = (A, z = 2.2, n = 1, bits = 0) => { for (let i = 0; i < n; i++) { Camera.over = { x: A.x + A.face * 30, y: A.y - 110, z, w: 1 }; GAME.run(1, typeof bits === 'function' ? bits(i) : bits); } };
    let [A] = reset(380);
    near(A, 2.6, 50); shot('guarda');
    near(A, 2.4, 14, IN.RIGHT); shot('andando');
    [A] = reset(300); near(A, 2.2, 1, IN.HEAVY); near(A, 2.2, 5); shot('a mira');
    [A] = reset(300); near(A, 2.0, 1, IN.SPECIAL | IN.RIGHT); near(A, 2.0, C.SF.s + 2); shot('gomos abertos');
    [A] = reset(200); near(A, 2.0, 1, IN.KICK | IN.LEFT); near(A, 2.0, C.KB.s + 1); shot('calcanhar de capa');
    [A] = reset(200); near(A, 2.0, 1, IN.HEAVY | IN.LEFT); near(A, 2.0, C.HB.s); shot('sextante');
    [A] = reset(380); A.astExpo = 3; A.meter = 100; near(A, 2.2, 40); shot('Exposição cheia, barra cheia');
  `,
  // 20 segundos parada, um quadro por segundo: respiração, apoio, olhar para o céu e os gestos soltos
  astraParado: base + `
    const [A] = reset(520);
    for (let s = 1; s <= 20; s++) { for (let i = 0; i < 60; i++) { Camera.over = { x: A.x + A.face * 20, y: -115, z: 2.2, w: 1 }; GAME.run(1); } shot('parada ' + s + 's'); }
  `,
  // reações: apanhando na cabeça, na barriga e na perna, bloqueando, quicando no chão e na parede
  astraReacao: base + `
    const near = (A, n = 1, a = 0, b = 0) => { for (let i = 0; i < n; i++) { Camera.over = { x: A.x + A.face * 30, y: A.y - 100, z: 1.9, w: 1 }; GAME.run(1, typeof a === 'function' ? a(i) : a, b); } };
    const S = CHARS.storm.moves;
    let [A, B] = reset(130); near(A, 1, 0, IN.HEAVY); near(A, S.H.s + 3); shot('na cabeça');
    [A, B] = reset(130); near(A, 1, 0, IN.LIGHT); near(A, S.L1.s + 3); shot('na barriga');
    [A, B] = reset(130); near(A, 1, 0, IN.KICK | IN.DOWN); near(A, S.KD.s + 3); shot('na perna');
    [A, B] = reset(130); near(A, 1, IN.LEFT, IN.HEAVY); near(A, S.H.s + 3, IN.LEFT); shot('bloqueando');
    [A, B] = reset(130); near(A, 1, 0, IN.HEAVY | IN.UP); near(A, 30); shot('lançada');
    near(A, 20); shot('quique no chão');
    [A, B] = reset(130); A.x = -ARENA.half + 120; B.x = A.x + 120; near(A, 1, 0, IN.SPECIAL | IN.RIGHT); near(A, 30); shot('na parede');
  `,
  // luta de verdade com a IA
  astraLutas: `
    for (const b of ['tide', 'monk', 'destiny', 'storm']) {
      GAME.start({ p1: 'astra', p2: b, stage: 'temple', cpu: ['aggressive', 'chaotic'], skipIntro: true, seed: b.length * 7 + 3 });
      GAME.G.M.fighters[0].meter = 100;
      for (let k = 0; k < 2; k++) { GAME.frames(300); shot('astra x ' + b + ' t' + (k + 1)); }
    }
  `,
  // um golpe quadro a quadro: astraFilme:SF:3
  astraFilme: (id = 'H', passo = '3', dist = '220', z = '1.35') => base + `
    const [A, B] = reset(${Number(dist)});
    const INP = ${INP};
    A.meter = 100;
    const fr = (bits) => { Camera.over = { x: (A.x + B.x) / 2, y: -120, z: ${Number(z)}, w: 1 }; GAME.run(1, bits); };
    fr(INP['${id}']);
    for (let i = 1; i <= 36; i++) { fr(0); if (i % ${Number(passo)} === 0) shot('${id} q' + i + ' [' + A.mv + ' ' + A.mf + ']'); }
  `,
  // um combo fluido inteiro: astraFluido:LCB:4
  astraFluido: (want = 'LC', passo = '4') => base + `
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
