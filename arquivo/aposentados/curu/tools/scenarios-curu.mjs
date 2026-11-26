// Cenários de captura do Curupira, o Guardião da Mata (node tools/shot.mjs <nome> out/x.png):
// curu (visual e golpes de base), curu2 (especiais e aéreos), curuMata (as plantas: semente, estágios, pisoteio, assobio,
// chicotada, enraizado, perdido), curuCipo (o balanço quadro a quadro), curuX (o supremo em vários momentos),
// curuFilme:<golpe>:<passo>[:dist:zoom]; também vitrine:curu e cordas:curu.
// Cada seção abaixo tem um dono; acrescente cenários novos no fim da seção certa.
const base = `
  const C = CHARS.curu.moves;
  const reset = (dist, b = 'storm', st = 'temple') => { GAME.reset('curu', b, st); const [A, B] = GAME.G.M.fighters; A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1; GAME.run(14); HUD.ann.length = 0; return [A, B]; };
  const plant = (A, B, x, g = 100) => spawnProjectile(GAME.G.M, A, B, 'curPlant', { x, g });
`;
const INP = `{ L1: IN.LIGHT, L2: IN.LIGHT, H: IN.HEAVY, HF: IN.HEAVY | IN.RIGHT, HU: IN.HEAVY | IN.UP, HB: IN.HEAVY | IN.LEFT, HD: IN.HEAVY | IN.DOWN, K: IN.KICK, KF: IN.KICK | IN.RIGHT, KU: IN.KICK | IN.UP, KD: IN.KICK | IN.DOWN, KB: IN.KICK | IN.LEFT, SN: IN.SPECIAL, SF: IN.SPECIAL | IN.RIGHT, SD: IN.SPECIAL | IN.DOWN, SU: IN.SPECIAL | IN.UP, SB: IN.SPECIAL | IN.LEFT, X: IN.SUPER, LF: IN.LIGHT | IN.RIGHT, LU: IN.LIGHT | IN.UP, LD: IN.LIGHT | IN.DOWN, LB: IN.LIGHT | IN.LEFT }`;

export default {
  // ---------- visual e golpes de base ----------
  curu: base + `
    let [A, B] = reset(380);
    GAME.run(40); shot('guarda: o guardião da mata');
    GAME.run(14, IN.RIGHT); shot('andando');
    GAME.run(14, IN.LEFT); shot('recuando (mais rápido)');
    GAME.run(2, IN.RIGHT); GAME.run(2); GAME.run(2, IN.RIGHT); GAME.run(18, IN.RIGHT); shot('correndo');
    [A, B] = reset(340); GAME.run(1, IN.UP); GAME.run(10); shot('pulo');
    GAME.run(4); GAME.run(1, IN.UP); GAME.run(5); shot('pulo duplo');
    const golpe = (bits, n, nome, dist = 170) => { [A, B] = reset(dist); GAME.run(1, bits); GAME.run(n); shot(nome); };
    golpe(IN.LIGHT, 6, 'leve: ' + C.L1.name);
    [A, B] = reset(170); GAME.run(1, IN.LIGHT); GAME.run(8); GAME.run(1, IN.LIGHT); GAME.run(7); shot('leve › leve: ' + C.L2.name);
    GAME.run(4); GAME.run(1, IN.LIGHT); GAME.run(9); shot('› ' + C.L3.name);
    golpe(IN.HEAVY, 11, 'pesado: o cipó desenrola', 260);
    golpe(IN.HEAVY, 15, 'pesado: ' + C.H.name, 260);
    golpe(IN.HEAVY | IN.RIGHT, 15, '→ pesado: ' + C.HF.name, 300);
    golpe(IN.HEAVY | IN.UP, 12, '↑ pesado: ' + C.HU.name);
    golpe(IN.KICK, 9, 'chute: ' + C.K.name);
    golpe(IN.KICK | IN.DOWN, 10, '↓ chute: ' + C.KD.name);
    [A, B] = reset(130); GAME.run(1, 0, IN.HEAVY); GAME.run(18); shot('apanhando');
    [A, B] = reset(130); A.hp = 30; GAME.run(1, 0, IN.HEAVY | IN.RIGHT); GAME.run(40); shot('nocaute');
    GAME.run(60); shot('caído');
  `,
  // ---------- especiais e aéreos ----------
  curu2: base + `
    let A, B;
    const esp = (bits, n, nome, dist = 420) => { [A, B] = reset(dist); GAME.run(1, bits); GAME.run(n); shot(nome); };
    esp(IN.SPECIAL, 14, C.SN.name + ': saem do cabelo');
    GAME.run(26); shot(C.SN.name + ': o bando persegue');
    GAME.run(30); shot(C.SN.name + ': chegando');
    esp(IN.SPECIAL | IN.RIGHT, 7, C.SF.name + ': vira as costas', 200);
    GAME.run(5); shot(C.SF.name + ': atravessando');
    GAME.run(12); shot(C.SF.name + ': do outro lado, ele perdido');
    esp(IN.SPECIAL | IN.DOWN, 13, C.SD.name + ': joga', 520);
    GAME.run(20); shot(C.SD.name + ': em arco');
    GAME.run(40); shot(C.SD.name + ': brotou');
    esp(IN.SPECIAL | IN.LEFT, 9, C.SB.name + ': enche o peito', 150);
    GAME.run(5); shot(C.SB.name + ': o sopro');
    GAME.run(30); shot('perdido: não se vira');
    const aereo = (bits, n, nome) => { [A, B] = reset(220); GAME.run(1, IN.UP | IN.RIGHT); GAME.run(10); GAME.run(1, bits); GAME.run(n); shot(nome); };
    aereo(IN.LIGHT, 5, 'no ar: ' + C.JL.name);
    aereo(IN.KICK, 7, 'no ar: ' + C.JK.name);
    aereo(IN.HEAVY, 10, 'no ar: ' + C.JH.name);
    aereo(IN.SPECIAL, 14, 'no ar: ' + C.JS.name);
    aereo(IN.HEAVY | IN.DOWN, 12, 'no ar ↓: ' + C.JHD.name);
    GAME.run(8); shot(C.JHD.name + ': o pouso');
    aereo(IN.KICK | IN.DOWN, 9, 'no ar ↓: ' + C.JKD.name);
    aereo(IN.SPECIAL | IN.DOWN, 10, 'no ar ↓: ' + C.JSD.name);
  `,
  // ---------- a mata viva ----------
  curuMata: base + `
    let [A, B] = reset(700);
    plant(A, B, -120, 4); plant(A, B, 60, 60); plant(A, B, 240, 100); GAME.run(30); shot('os três estágios: broto, cipoal, florida');
    [A, B] = reset(520); plant(A, B, B.x - 110, 100); plant(A, B, B.x + 160, 70); GAME.run(20);
    GAME.run(1, IN.SPECIAL | IN.LEFT); GAME.run(14); shot('assobio: a mata responde');
    GAME.run(5); shot('as chicotadas saem das plantas');
    GAME.run(4); shot('a florida enraíza');
    GAME.run(20); shot('enraizado');
    [A, B] = reset(160); const P = plant(A, B, B.x - 60, 70); GAME.run(10);
    GAME.run(1, 0, IN.KICK | IN.DOWN); GAME.run(12); shot('pisoteada pelo golpe dele');
    [A, B] = reset(600); for (let i = 0; i < 400; i++) { if (i === 5) GAME.run(1, IN.SPECIAL | IN.DOWN); else GAME.run(1); if (i === 80 || i === 200 || i === 399) shot('crescendo sozinha: quadro ' + i); }
  `,
  // ---------- o cipó: o balanço quadro a quadro ----------
  curuCipo: base + `
    let [A, B] = reset(240);
    GAME.run(1, IN.SPECIAL | IN.UP);
    for (let i = 0; i < 12; i++) { GAME.run(4); shot('cipó +' + (1 + (i + 1) * 4)); }
  `,
  // ---------- o supremo ----------
  curuX: base + `
    let [A, B] = reset(260);
    plant(A, B, -300, 100); plant(A, B, 320, 70);
    A.meter = 100; GAME.run(1, IN.SUPER);
    GAME.run(20); shot('super flash');
    GAME.run(28);
    for (const f of [6, 24, 48, 72, 90, 104, 120, 132, 146, 152, 172, 192, 206, 214, 224, 240, 252, 262, 266, 272, 290, 320]) { while (GAME.G.M.cine && GAME.G.M.cine.f < f) GAME.run(1); shot('cinemática ' + f); }
    GAME.run(60); shot('depois');
  `,
  // um golpe quadro a quadro: curuFilme:SU:3:240:1.4
  curuFilme: (mv = 'H', step = '2', dist = '200', zoom = '1') => base + `
    const INP = ${INP};
    let [A, B] = reset(${dist});
    if (${zoom} !== 1 && typeof CAM !== 'undefined') CAM.zoomK = ${zoom};
    A.meter = 100;
    const air = !!C['${mv}'].air;
    if (air) { GAME.run(1, IN.UP | IN.RIGHT); GAME.run(10); }
    const id = '${mv}';
    if (INP[id] !== undefined || air) GAME.run(1, air ? ({ JL: IN.LIGHT, JK: IN.KICK, JH: IN.HEAVY, JS: IN.SPECIAL, JLD: IN.LIGHT | IN.DOWN, JKD: IN.KICK | IN.DOWN, JHD: IN.HEAVY | IN.DOWN, JSD: IN.SPECIAL | IN.DOWN })[id] : INP[id]);
    else startMove(GAME.G.M, A, id, 0);
    const total = C[id].total;
    for (let f = 0; f < total; f += ${step}) { shot(id + ' ' + f); GAME.run(${step}); }
  `,
};
