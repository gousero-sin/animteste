// Capturas de Geleira, o Monge Feiticeiro do Gelo (variante feiticeira do Monge do Gelo, motor 4.5):
// node tools/shot.mjs gel / gel2 / gelEspelhos / gelLente:<palco> / gelX / gelPerto / gelParado / gelReacao / gelLutas /
// gelFluido:<combo>:<passo>[:<rival>:<zoom>] / gelFilme:<golpe>:<passo>. Saída: out/magos/geleira/.
// Os genéricos também servem: vitrine:geleira:tide, cordas:geleira:tide, filme:andar:geleira:2, motor45:geleira:tide.
const base = `
  const C = CHARS.geleira.moves;
  const resetAt = (ax, bx, b = 'tide', st = 'temple') => { GAME.reset('geleira', b, st); const [A, B] = GAME.G.M.fighters; A.x = ax; B.x = bx; A.face = 1; B.face = -1; GAME.run(14); HUD.ann.length = 0; return [A, B]; };
  const reset = (dist, b = 'tide', st = 'temple') => resetAt(-dist / 2, dist / 2, b, st);
  const perto = (A, z = 2.2, n = 1, bits = 0) => { for (let i = 0; i < n; i++) { Camera.over = { x: A.x + A.face * 20, y: A.y - 110, z, w: 1 }; GAME.run(1, typeof bits === 'function' ? bits(i) : bits); } };
  const meio = (A, B, z = 1.2) => { Camera.over = { x: (A.x + B.x) / 2, y: Math.min(-120, (A.y + B.y) / 2 - 120), z, w: 1 }; };
  const roda = (A, B, n, a = 0, b = 0, z = 1.2) => { for (let i = 0; i < n; i++) { meio(A, B, z); GAME.run(1, typeof a === 'function' ? a(i) : a, typeof b === 'function' ? b(i) : b); } };
`;
const FIRST = `{ LC: ['L1', IN.LIGHT, 0], LCF: ['LF', IN.LIGHT, IN.RIGHT], LCD: ['LD', IN.LIGHT, IN.DOWN], LCU: ['LU', IN.LIGHT, IN.UP], LCB: ['LB', IN.LIGHT, IN.LEFT], KC: ['K', IN.KICK, 0], KCF: ['KF', IN.KICK, IN.RIGHT], KCD: ['KD', IN.KICK, IN.DOWN], KCU: ['KU', IN.KICK, IN.UP], KCB: ['KB', IN.KICK, IN.LEFT] }`;
const INP = `{ L1: IN.LIGHT, H: IN.HEAVY, HF: IN.HEAVY | IN.RIGHT, HU: IN.HEAVY | IN.UP, HB: IN.HEAVY | IN.LEFT, HD: IN.HEAVY | IN.DOWN, K: IN.KICK, KF: IN.KICK | IN.RIGHT, KU: IN.KICK | IN.UP, KD: IN.KICK | IN.DOWN, KB: IN.KICK | IN.LEFT, SN: IN.SPECIAL, SF: IN.SPECIAL | IN.RIGHT, SD: IN.SPECIAL | IN.DOWN, SU: IN.SPECIAL | IN.UP, SB: IN.SPECIAL | IN.LEFT, X: IN.SUPER, LF: IN.LIGHT | IN.RIGHT, LU: IN.LIGHT | IN.UP, LD: IN.LIGHT | IN.DOWN, LB: IN.LIGHT | IN.LEFT }`;

export default {
  // visual, locomoção e golpes de base
  gel: base + `
    let [A, B] = reset(380);
    GAME.run(40); shot('guarda: o espelho erguido, o mudra atrás');
    GAME.run(14, IN.RIGHT); shot('andando');
    [A, B] = reset(560); GAME.run(1, IN.RIGHT); GAME.run(2); GAME.run(1, IN.RIGHT); GAME.run(16, IN.RIGHT); shot('correndo: ' + A.st);
    [A, B] = reset(340); GAME.run(1, IN.UP); GAME.run(8); shot('pulo: subindo');
    GAME.run(10); shot('pulo: ápice'); GAME.run(10); shot('pulo: caindo');
    const golpe = (bits, n, nome, dist = 170) => { [A, B] = reset(dist); GAME.run(1, bits); roda(A, B, n, 0, 0, 1.3); shot(nome); };
    golpe(IN.LIGHT, 5, 'leve: ' + C.L1.name);
    [A, B] = reset(170); GAME.run(1, IN.LIGHT); GAME.run(8); GAME.run(1, IN.LIGHT); roda(A, B, 6, 0, 0, 1.3); shot('leve › leve: ' + C.L2.name);
    golpe(IN.HEAVY, 13, 'pesado: ' + C.H.name);
    golpe(IN.HEAVY | IN.RIGHT, 14, '→ pesado: ' + C.HF.name, 240);
    golpe(IN.HEAVY | IN.UP, 11, '↑ pesado: ' + C.HU.name);
    golpe(IN.KICK, 8, 'chute: ' + C.K.name);
    golpe(IN.KICK | IN.DOWN, 9, '↓ chute: ' + C.KD.name);
    golpe(IN.LIGHT | IN.LEFT, 7, '← leve: ' + C.LB.name);
    [A, B] = reset(260); GAME.run(1, IN.UP | IN.RIGHT); GAME.run(10); GAME.run(1, IN.HEAVY); roda(A, B, 9); shot('no ar: ' + C.JH.name);
    [A, B] = reset(130); GAME.run(1, 0, IN.HEAVY); GAME.run(18); shot('apanhando');
  `,
  // especiais, ↓ e ← pesado, aéreos
  gel2: base + `
    let A, B;
    const esp = (bits, n, nome, dist = 300, z = 1.1) => { [A, B] = reset(dist); GAME.run(1, bits); roda(A, B, n, 0, 0, z); shot(nome); };
    esp(IN.SPECIAL, 16, C.SN.name, 420, 0.95);
    esp(IN.SPECIAL | IN.RIGHT, 22, C.SF.name, 320);
    esp(IN.SPECIAL | IN.DOWN, 16, C.SD.name, 360, 0.95);
    esp(IN.SPECIAL | IN.UP, 8, C.SU.name, 160, 1.2);
    esp(IN.SPECIAL | IN.LEFT, 19, C.SB.name, 380, 0.95);
    esp(IN.HEAVY | IN.DOWN, 26, C.HD.name, 340, 0.9);
    esp(IN.HEAVY | IN.LEFT, 16, C.HB.name, 110, 1.2);
    const aereo = (bits, n, nome) => { [A, B] = reset(240); GAME.run(1, IN.UP); GAME.run(9); GAME.run(1, bits); roda(A, B, n, 0, 0, 1.05); shot(nome); };
    aereo(IN.SPECIAL, 14, 'no ar: ' + C.JS.name);
    aereo(IN.SPECIAL | IN.DOWN, 12, 'no ar ↓: ' + C.JSD.name);
  `,
  // a mecânica: espelho atrás do rival, o raio que volta de trás, a gaiola com o Espelho às Costas, o Frio 3 e o
  // cristal, o espelho que segura o tiro do rival e racha com o golpe dele
  gelEspelhos: base + `
    let [A, B] = reset(460);
    GAME.run(1, IN.SPECIAL | IN.DOWN); roda(A, B, 30, 0, 0, 0.85); shot('Espelho de Geada atrás do rival');
    GAME.run(1, IN.SPECIAL); roda(A, B, 15, 0, i => (i === 2 ? IN.UP : 0), 0.85); shot('o raio passa sob o pulo');
    for (let i = 0; i < 12; i++) { roda(A, B, 1, 0, 0, 0.85); if (GAME.G.M.events.some(e => e.type === 'glrReflexo')) break; } roda(A, B, 3, 0, 0, 0.85); shot('reflexo: volta com Frio 1');
    [A, B] = reset(520);
    GAME.run(1, IN.SPECIAL | IN.DOWN); roda(A, B, 34, 0, 0, 0.8);
    GAME.run(1, IN.SPECIAL | IN.LEFT); roda(A, B, 20, 0, 0, 0.8); shot('Espelho às Costas: a gaiola');
    let f2 = 0; for (let i = 0; i < 60 && !f2; i++) { roda(A, B, 1, 0, j => ((i % 20) === 4 ? IN.UP : 0), 0.8); if (GAME.G.M.events.some(e => e.type === 'glrReflexo' && e.frio >= 2)) f2 = 1; } roda(A, B, 2, 0, 0, 0.8); shot('Frio 2: o raio branco-azulado');
    [A, B] = reset(360); A.glrEsp = [];
    GAME.run(2); spawnProjectile(GAME.G.M, A, B, 'glrRaio', { frio: 3 }); roda(A, B, 12, 0, 0, 1.2); shot('Frio 3: CRISTAL');
    roda(A, B, 20, 0, 0, 1.2); shot('cristal: ' + B.st + ' ' + B.frozenT);
    roda(A, B, 1, IN.DASH | IN.RIGHT); roda(A, B, 10, IN.RIGHT, 0, 1.2); roda(A, B, 1, IN.HEAVY, 0, 1.2); roda(A, B, 13, 0, 0, 1.2); shot('o golpe quebra o cristal');
    [A, B] = reset(460); glrErgue(GAME.G.M, A, -20, 0, 1, 'cena'); GAME.run(16);
    let seg = 0; roda(A, B, 1, 0, IN.SPECIAL); for (let i = 0; i < 40 && !seg; i++) { roda(A, B, 1, 0, 0, 0.9); if (GAME.G.M.events.some(e => e.type === 'glrSegura')) seg = 1; }
    roda(A, B, 3, 0, 0, 0.9); shot('o espelho segura o tiro do rival (rachas ' + (A.glrEsp[0] ? A.glrEsp[0].r : '-') + ')');
    [A, B] = reset(560); A.glrEsp = [];
    const ate = (tipo, n, z) => { for (let i = 0; i < n; i++) { roda(A, B, 1, 0, 0, z); if (GAME.G.M.events.some(e => e.type === tipo)) return 1; } return 0; };
    GAME.run(1, IN.SPECIAL | IN.DOWN); roda(A, B, 32, i => (i < 12 ? IN.LEFT : 0), 0, 0.85); shot('segurar ← no Espelho de Geada: a LENTE diante do monge');
    GAME.run(1, IN.SPECIAL); ate('glrLente', 30, 0.85); roda(A, B, 4, 0, 0, 0.85); shot('o raio atravessa a lente: sai com Frio 1');
    ate('glrToca', 30, 0.85); roda(A, B, 2, 0, 0, 0.85); shot('Frio 1 acerta: Lento');
    [A, B] = reset(600); A.glrEsp = [];
    GAME.run(1, IN.SPECIAL | IN.DOWN); roda(A, B, 32, i => (i < 12 ? IN.LEFT : 0), 0, 0.85);
    GAME.run(1, IN.SPECIAL | IN.DOWN); roda(A, B, 32, i => (i < 12 ? IN.LEFT : 0), 0, 0.85); shot('duas lentes em fila (' + A.glrEsp.filter(m => m.lente).length + ')');
    GAME.run(1, IN.SPECIAL); ate('glrToca', 40, 0.85); roda(A, B, 2, 0, 0, 0.85); shot('duas lentes: o raio chega com Frio 2');
    [A, B] = reset(300); A.glrEsp = [];
    GAME.run(1, IN.SPECIAL | IN.DOWN); GAME.run(1); GAME.run(12, 0, 0); GAME.run(24);
    shot('HUD: os espelhos e o rótulo');
  `,
  // a lente (aro oco) e o espelho (lâmina) lado a lado, e o raio por eles: gelLente:<palco> (a 30%: --scale 0.3)
  gelLente: (st = 'temple') => base + `
    let [A, B] = reset(600, 'tide', '${st}'); A.glrEsp = [];
    glrErgue(GAME.G.M, A, A.x + 150, 0, 1, 'cena', 1); glrErgue(GAME.G.M, A, A.x + 330, 0, -1, 'cena');
    const ate = (t, n) => { for (let i = 0; i < n; i++) { roda(A, B, 1, 0, 0, 0.8); if (GAME.G.M.events.some(e => e.type === t)) return; } };
    roda(A, B, 30, 0, 0, 0.8); shot('${st}: a lente (aro) e o espelho (lâmina)');
    GAME.run(1, IN.SPECIAL); ate('glrLente', 40); roda(A, B, 3, 0, 0, 0.8); shot('${st}: o raio atravessa a lente');
    ate('glrReflexo', 30); roda(A, B, 4, 0, 0, 0.8); shot('${st}: e volta do espelho');
  `,
  // o supremo: Flor dos Mil Espelhos
  gelX: base + `
    let [A, B] = reset(240); A.meter = 100; GAME.run(10);
    GAME.run(1, IN.SUPER); GAME.run(14); shot('super flash: o espelho acende');
    for (let i = 0; i < 80; i++) { GAME.run(1); if (GAME.G.M.cine) break; }
    const G = GAME.G;
    const to = (f, nome) => { let k = 0; while (G.M.cine && G.M.cine.f < f && k++ < 400) { Supreme.camera(G); GAME.run(1); } Supreme.camera(G); shot(nome + ' ' + (G.M.cine ? G.M.cine.f : 'fim')); };
    to(30, 'os espelhos sobem'); to(56, 'o primeiro passe'); to(92, 'o hexagrama'); to(146, 'o sexto passe'); to(176, 'as pétalas fecham');
    to(194, 'a flor de gelo'); to(218, 'o bafo no espelho'); to(236, 'limpa na manga'); to(264, 'vira o reflexo'); to(271, 'ESTOURO'); to(284, 'o floco');
    GAME.run(30); shot('depois: ' + B.st + ' · dano ' + (B.comboDmg || 0));
  `,
  // o HUD (espelhos com rachas, o Frio do raio no ar) e o fim do supremo quadro a quadro
  gelHud: base + `
    let [A, B] = reset(460);
    glrErgue(GAME.G.M, A, -400, 0, 1, 'cena'); glrErgue(GAME.G.M, A, 440, 1, -1, 'cena'); A.glrEsp[1].r = 2;
    GAME.run(2); spawnProjectile(GAME.G.M, A, B, 'glrRaio', { frio: 2 }); GAME.run(3); shot('HUD: dois espelhos (um alto, com 2 rachas) e o raio de Frio 2');
    [A, B] = reset(240); A.meter = 100; GAME.run(1, IN.SUPER);
    for (let i = 0; i < 120; i++) { GAME.run(1); if (GAME.G.M.cine) break; }
    const G = GAME.G;
    while (G.M.cine && G.M.cine.f < 268) { Supreme.camera(G); GAME.run(1); }
    for (let k = 0; k < 8; k++) { for (let j = 0; j < 6; j++) { Camera.over = { x: A.x, y: -110, z: 1.6, w: 1 }; GAME.run(1); } shot('fim do supremo ' + (G.M.cine ? G.M.cine.f : 'fim') + ' · ' + A.st + '/' + A.anim + ' y' + Math.round(A.y)); }
  `,
  // de perto: o rosto, o gorro com os talismãs, o espelho e os cristais
  gelPerto: base + `
    let [A] = reset(380);
    perto(A, 2.8, 50); shot('guarda de perto: espelho, talismãs, cristais e o mudra');
    perto(A, 2.6, 14, IN.RIGHT); shot('andando');
    [A] = reset(380); perto(A, 2.6, 1, IN.SPECIAL); perto(A, 2.6, 13); shot('conjurando: runas e círculo de geada');
    [A] = reset(200); perto(A, 2.2, 1, IN.HEAVY); perto(A, 2.2, 12); shot('lâmina de geada');
  `,
  // vinte segundos parado, um quadro por segundo
  gelParado: base + `
    const [A] = reset(600);
    for (let s = 1; s <= 12; s++) { for (let i = 0; i < 60; i++) { Camera.over = { x: A.x, y: -110, z: 2.2, w: 1 }; GAME.run(1); } shot('parado ' + s + 's [' + (A.anim || A.st) + ']'); }
  `,
  // apanhando e defendendo
  gelReacao: base + `
    let A, B;
    const leva = (bitsB, n, nome, dist = 150) => { [A, B] = reset(dist); for (let i = 0; i < n; i++) { Camera.over = { x: A.x, y: -110, z: 1.6, w: 1 }; GAME.run(1, 0, i === 0 ? bitsB : 0); } shot(nome); };
    leva(IN.HEAVY | IN.UP, 14, 'na cabeça');
    leva(IN.HEAVY, 16, 'na barriga');
    leva(IN.KICK | IN.DOWN, 12, 'na perna');
    [A, B] = reset(150); for (let i = 0; i < 18; i++) { Camera.over = { x: A.x, y: -110, z: 1.6, w: 1 }; GAME.run(1, IN.BLOCK, i === 12 ? IN.HEAVY : 0); } shot('defendendo: o disco de escudo');
    leva(IN.KICK | IN.DOWN, 30, 'caído');
  `,
  // lutas de verdade com a IA
  gelLutas: `
    for (const b of ['tide', 'koi', 'kane']) {
      GAME.start({ p1: 'geleira', p2: b, stage: 'temple', cpu: ['aggressive', 'chaotic'], skipIntro: true, seed: b.length * 7 + 3 });
      for (let k = 0; k < 3; k++) { GAME.frames(280); const A = GAME.G.M.fighters[0]; shot('geleira x ' + b + ' t' + (k + 1) + ' · espelhos ' + (A.glrEsp ? A.glrEsp.length : 0)); }
    }
  `,
  // um combo fluido inteiro: gelFluido:LCB:4 (rival e zoom opcionais: gelFluido:KCU:4:koi:0.85)
  gelFluido: (want = 'LC', passo = '4', foe = 'tide', z = '1.15') => base + `
    const FIRST = ${FIRST};
    const [first, bit, dir] = FIRST['${want}'];
    const [A, B] = reset(100, '${foe}');
    let seen = 0;
    for (let i = 0; i < 260; i++) {
      Camera.over = { x: (A.x + B.x) / 2, y: Math.min(-110, (A.y + B.y) / 2 - 110), z: ${Number(z)}, w: 1 };
      const fwd = B.x >= A.x ? IN.RIGHT : IN.LEFT, back = fwd === IN.RIGHT ? IN.LEFT : IN.RIGHT;
      const d = dir === IN.RIGHT ? fwd : dir === IN.LEFT ? back : dir;
      GAME.run(1, A.mv === '${want}' ? 0 : d | (i % 3 === 0 ? bit : 0));
      if (A.mv === '${want}' && A.mf % ${Number(passo)} === 0 && A.mf !== seen) { seen = A.mf; shot(C['${want}'].name + ' · ' + A.mf); }
      if (seen && A.mv !== '${want}') break;
    }
    GAME.run(8); shot('${want} depois');
    void first;
  `,
  // um golpe quadro a quadro: gelFilme:SN:3
  gelFilme: (id = 'H', passo = '3', dist = '220', z = '1.2') => base + `
    const [A, B] = reset(${Number(dist)});
    const INP = ${INP};
    A.meter = 100;
    const fr = (bits) => { Camera.over = { x: (A.x + B.x) / 2, y: Math.min(-120, A.y - 100), z: ${Number(z)}, w: 1 }; GAME.run(1, bits); };
    fr(INP['${id}']);
    for (let i = 1; i <= 42; i++) { fr(0); if (i % ${Number(passo)} === 0) shot('${id} q' + i + ' [' + A.mv + ' ' + A.mf + ']'); }
  `,
};
