// Capturas do Ninja da Sombra (motor 4.5; rival das capturas: koi, tide ou kane):
// node tools/shot.mjs kgeVitrine / kgeMov / kgeGolpes / kgeEsp / kgeMec / kgeParado120 / kgeReacao / kgeX / kgeLutas /
// kgeClaro / kgeSelecao / kgeAndar:<passo> / kgePulo:<passo> / kgeKo:<passo> / kgeCorre:<passo> / kgeCenas /
// kgeFiltro:<golpe>:<passo>:<dist>:<zoom>:<breu> / kgeFluido:<combo>:<passo>:<breu> / kgePose:<golpe>:<quadros>:<zoom>:<ar>
const base = `
  const C = CHARS.ninja.moves;
  const reset = (dist, b = 'koi', st = 'storm', xa, xb) => { GAME.reset('ninja', b, st); const [A, B] = GAME.G.M.fighters; A.x = xa !== undefined ? xa : -dist / 2; B.x = xb !== undefined ? xb : dist / 2; A.face = 1; B.face = -1; GAME.run(14); HUD.ann.length = 0; return [A, B]; };
  const breu = (A, v) => { A.kgeBreu = v; };
  const perto = (A, z = 2.1, n = 1, bits = 0, dx = 60, dy = 100) => { for (let i = 0; i < n; i++) { Camera.over = { x: A.x + A.face * dx, y: A.y - dy, z, w: 1 }; GAME.run(1, typeof bits === 'function' ? bits(i) : bits); } };
  const meio = (A, B, z = 1.25, n = 1, a = 0, b = 0) => { for (let i = 0; i < n; i++) { Camera.over = { x: (A.x + B.x) / 2, y: Math.min(A.y, B.y) * 0.7 - 110, z, w: 1 }; GAME.run(1, typeof a === 'function' ? a(i) : a, typeof b === 'function' ? b(i) : b); } };
`;
const INP = `{ L1: IN.LIGHT, L2: IN.LIGHT, H: IN.HEAVY, HF: IN.HEAVY | IN.RIGHT, HU: IN.HEAVY | IN.UP, HB: IN.HEAVY | IN.LEFT, HD: IN.HEAVY | IN.DOWN, K: IN.KICK, KF: IN.KICK | IN.RIGHT, KU: IN.KICK | IN.UP, KD: IN.KICK | IN.DOWN, KB: IN.KICK | IN.LEFT, SN: IN.SPECIAL, SF: IN.SPECIAL | IN.RIGHT, SD: IN.SPECIAL | IN.DOWN, SU: IN.SPECIAL | IN.UP, SB: IN.SPECIAL | IN.LEFT, X: IN.SUPER, LF: IN.LIGHT | IN.RIGHT, LU: IN.LIGHT | IN.UP, LD: IN.LIGHT | IN.DOWN, LB: IN.LIGHT | IN.LEFT }`;
const FIRST = `{ LC: ['L1', IN.LIGHT, 0], LCF: ['LF', IN.LIGHT, IN.RIGHT], LCD: ['LD', IN.LIGHT, IN.DOWN], LCU: ['LU', IN.LIGHT, IN.UP], LCB: ['LB', IN.LIGHT, IN.LEFT], KC: ['K', IN.KICK, 0], KCF: ['KF', IN.KICK, IN.RIGHT], KCD: ['KD', IN.KICK, IN.DOWN], KCU: ['KU', IN.KICK, IN.UP], KCB: ['KB', IN.KICK, IN.LEFT] }`;

export default {
  // a vitrine: o personagem de perto (guarda, alerta, andar, correr, freada) e a sombra em três Breus
  kgeVitrine: (st = 'storm', foe = 'koi') => base + `
    let [A, B] = reset(560, '${foe}', '${st}'); perto(A, 2.3, 46, 0, 50); shot('guarda: kunai invertida no queixo, a sombra de Breu 50');
    [A, B] = reset(560, '${foe}', '${st}'); breu(A, 100); perto(A, 1.3, 40, 0, 140, 60); shot('Breu 100: a sombra de 200 u, cheia');
    [A, B] = reset(560, '${foe}', '${st}'); breu(A, 0); perto(A, 1.6, 40, 0, 60, 70); shot('Breu 0: a sombra curta');
    [A, B] = reset(560, '${foe}', '${st}'); perto(A, 2.2, 16, IN.RIGHT, 50); shot('passo de ladrão');
    [A, B] = reset(800, '${foe}', '${st}'); perto(A, 1.6, 1, IN.RIGHT, 0); perto(A, 1.6, 2, 0, 0); perto(A, 1.6, 1, IN.RIGHT, 0); perto(A, 1.6, 26, IN.RIGHT, 60); shot('correndo: tronco deitado, o cachecol reto atrás, a sombra na frente');
    perto(A, 1.6, 4, 0, 40); shot('freada: nas pontas dos pés');
    [A, B] = reset(240, '${foe}', '${st}'); for (let i = 0; i < 26; i++) { Camera.over = { x: A.x + 40, y: -100, z: 2.0, w: 1 }; GAME.run(1, 0, i === 0 ? IN.HEAVY : 0); } shot('alerta: a segunda kunai até a metade, a sombra abre os olhos');
    [A, B] = reset(260, '${foe}', '${st}'); perto(A, 1.8, 1, IN.LIGHT, 70); perto(A, 1.8, 4, 0, 70); shot(C.L1.name);
    [A, B] = reset(300, '${foe}', '${st}'); perto(A, 1.6, 1, IN.HEAVY, 70); perto(A, 1.6, 10, 0, 70); shot(C.H.name);
  `,
  // de muito perto: o rosto, o colete e a kunai (use --scale 1), e o HUD ampliado
  kgeRetrato: (st = 'storm') => base + `
    let [A, B] = reset(560, 'koi', '${st}'); perto(A, 4.2, 50, 0, 6, 120); shot('o zukin, o olho em risco jade');
    perto(A, 3.4, 40, 0, 20, 70); shot('colete, faixa e a segunda kunai');
    perto(A, 3.6, 40, 0, 40, 104); shot('a kunai invertida e a fita');
    perto(A, 3.0, 40, 0, -10, 20); shot('perneiras e tabi');
  `,
  // locomoção e ar
  kgeMov: base + `
    let [A, B] = reset(700); perto(A, 1.7, 1, IN.UP, 0, 150); perto(A, 1.7, 2, 0, 0, 150); shot('impulso');
    perto(A, 1.2, 8, 0, 60, 190); shot('subindo: em flecha; a sombra escorrega');
    perto(A, 1.0, 12, 0, 160, 220); shot('ápice: deitado, a cabeça para a sombra');
    perto(A, 1.1, 10, 0, 120, 180); shot('caindo: pés juntos em ponta');
    let k = 0; while (A.st !== 'land' && k++ < 60) perto(A, 1.6, 1, 0, 40, 110); perto(A, 1.6, 1, 0, 40, 110); shot('pouso na ponta dos pés');
    [A, B] = reset(700); perto(A, 1.2, 1, IN.UP, 60, 200); perto(A, 1.2, 14, 0, 60, 200); perto(A, 1.2, 1, IN.UP, 60, 240); perto(A, 1.2, 6, 0, 60, 260); shot('segundo pulo');
    perto(A, 1.0, 10, 0, 60, 280); perto(A, 1.0, 1, IN.UP, 60, 300); perto(A, 1.0, 6, 0, 60, 320); shot('terceiro pulo');
    [A, B] = reset(700); perto(A, 1.8, 1, IN.DASH | IN.RIGHT, 20); perto(A, 1.8, 5, 0, 20); shot('dash');
    [A, B] = reset(300); perto(A, 1.8, 20, IN.BLOCK, 20); shot('defesa');
  `,
  // golpes de base e por direção, em plano médio
  kgeGolpes: (foe = 'koi', st = 'storm') => base + `
    const golpe = (bits, n, nome, dist = 160) => { const [A, B] = reset(dist, '${foe}', '${st}'); meio(A, B, 1.35, 1, bits); meio(A, B, 1.35, n); shot(nome); };
    golpe(IN.LIGHT, 4, 'leve: ' + C.L1.name);
    { const [A, B] = reset(160, '${foe}', '${st}'); meio(A, B, 1.35, 1, IN.LIGHT); meio(A, B, 1.35, 7); meio(A, B, 1.35, 1, IN.LIGHT); meio(A, B, 1.35, 5); shot('leve › leve: ' + C.L2.name); }
    golpe(IN.HEAVY, 10, 'pesado: ' + C.H.name);
    golpe(IN.HEAVY | IN.RIGHT, 11, '→ pesado: ' + C.HF.name, 340);
    golpe(IN.HEAVY | IN.UP, 8, '↑ pesado: ' + C.HU.name, 110);
    golpe(IN.HEAVY | IN.LEFT, 14, '← pesado: ' + C.HB.name, 110);
    golpe(IN.KICK, 7, 'chute: ' + C.K.name);
    golpe(IN.KICK | IN.DOWN, 8, '↓ chute: ' + C.KD.name);
    golpe(IN.KICK | IN.RIGHT, 9, '→ chute: ' + C.KF.name, 200);
    golpe(IN.KICK | IN.UP, 8, '↑ chute: ' + C.KU.name, 110);
    golpe(IN.KICK | IN.LEFT, 9, '← chute: ' + C.KB.name, 140);
    golpe(IN.LIGHT | IN.RIGHT, 7, '→ leve: ' + C.LF.name, 190);
    golpe(IN.LIGHT | IN.UP, 6, '↑ leve: ' + C.LU.name, 120);
    golpe(IN.LIGHT | IN.DOWN, 6, '↓ leve: ' + C.LD.name, 150);
    golpe(IN.LIGHT | IN.LEFT, 7, '← leve: ' + C.LB.name, 140);
    const ar = (bits, n, nome) => { const [A, B] = reset(200, '${foe}', '${st}'); meio(A, B, 1.2, 1, IN.UP | IN.RIGHT); meio(A, B, 1.2, 11); meio(A, B, 1.2, 1, bits); meio(A, B, 1.2, n); shot(nome); };
    ar(IN.LIGHT, 5, 'no ar: ' + C.JL.name); ar(IN.KICK, 6, 'no ar: ' + C.JK.name); ar(IN.HEAVY, 10, 'no ar: ' + C.JH.name);
    ar(IN.HEAVY | IN.DOWN, 10, 'no ar ↓: ' + C.JHD.name);
  `,
  // especiais (e os golpes sem Breu)
  kgeEsp: (foe = 'koi', st = 'storm') => base + `
    const esp = (bits, n, nome, dist = 125, b = 50, z = 1.2) => { const [A, B] = reset(dist, '${foe}', '${st}'); breu(A, b); meio(A, B, z, 1, bits); meio(A, B, z, n); shot(nome); return [A, B]; };
    esp(IN.SPECIAL, 9, C.SN.name + ': o ponto ferve');
    esp(IN.SPECIAL, 12, C.SN.name + ': a lâmina sobe do piso');
    esp(IN.HEAVY | IN.DOWN, 16, C.HD.name + ': as mãos', 150);
    esp(IN.SPECIAL | IN.RIGHT, 9, C.SF.name + ': dentro, a costura', 200, 100, 1.0);
    esp(IN.SPECIAL | IN.RIGHT, 18, C.SF.name + ': sai do outro lado', 200, 100, 1.0);
    esp(IN.SPECIAL | IN.DOWN, 12, C.SD.name, 180);
    esp(IN.SPECIAL | IN.UP, 10, C.SU.name, 120);
    esp(IN.SPECIAL | IN.LEFT, 12, C.SB.name, 300, 50, 1.0);
    { const [A, B] = reset(300, '${foe}', '${st}'); meio(A, B, 1.0, 1, IN.SPECIAL | IN.LEFT); meio(A, B, 1.0, 20); shot('PREGADA: a mancha presa na kunai'); meio(A, B, 1.0, 1, IN.SPECIAL); meio(A, B, 1.0, 12); shot('o golpe sai do prego'); }
    { const [A, B] = reset(520, '${foe}', '${st}'); meio(A, B, 0.9, 1, IN.UP); meio(A, B, 0.9, 12); meio(A, B, 0.9, 1, IN.SPECIAL); meio(A, B, 0.9, 10); shot('no ar: ' + C.JS.name); }
    { const [A, B] = reset(560, '${foe}', '${st}'); meio(A, B, 0.9, 1, IN.UP); meio(A, B, 0.9, 16); meio(A, B, 0.9, 1, IN.SPECIAL | IN.DOWN); meio(A, B, 0.9, 8); shot('no ar ↓: ' + C.JSD.name); meio(A, B, 0.9, 6); shot(C.JSD.name + ': sai cortando'); }
    esp(IN.SPECIAL, 9, 'SEM BREU: ' + C.DSN.name, 200, 4);
    esp(IN.SPECIAL | IN.RIGHT, 10, 'SEM BREU: ' + C.DSF.name, 200, 4);
  `,
  // a mecânica passo a passo, com o HUD
  kgeMec: (foe = 'koi', st = 'storm') => base + `
    let [A, B] = reset(520, '${foe}', '${st}'); meio(A, B, 0.9, 10); shot('começo: Breu ' + Math.round(A.kgeBreu));
    meio(A, B, 0.9, 1, IN.UP); meio(A, B, 0.9, 16); shot('pular é mirar: SOLTA ' + Math.round(Math.abs(kgePoint(A) - A.x)));
    [A, B] = reset(360, '${foe}', '${st}'); meio(A, B, 0.9, 1, 0, IN.UP | IN.LEFT); meio(A, B, 0.9, 30, 0, IN.LEFT); shot('o rival pula em cima da sombra');
    meio(A, B, 0.9, 12); shot('PISADA: ' + Math.round(A.kgeBreu));
    [A, B] = reset(240, '${foe}', '${st}'); breu(A, 80); meio(A, B, 1.0, 1, IN.SPECIAL); meio(A, B, 1.0, 12); shot('Sombra Cheia: a lâmina com +12%');
    // Sumir: o soco do rival chega no meio do dentro (quadros 5–24) e passa por cima da caixa de 24 u; o tiro também
    [A, B] = reset(160, '${foe}', '${st}'); breu(A, 60);
    { const hf = CHARS['${foe}'].moves.HF, d0 = Math.max(1, 12 - hf.s); meio(A, B, 1.1, 1, IN.SPECIAL | IN.DOWN, 0); meio(A, B, 1.1, d0 - 1, 0, 0); meio(A, B, 1.1, 1, 0, IN.HEAVY | IN.LEFT); let k = 0; while (!(B.mv === 'HF' && B.mf >= hf.s + 1) && k++ < 30) meio(A, B, 1.1, 1); }
    shot('Sumir: o soco passa por cima (' + A.kgeSt + ', vida ' + A.hp + ')');
    [A, B] = reset(300, '${foe}', '${st}'); breu(A, 60);
    { let k = 0, foi = false; meio(A, B, 1.0, 1, 0, IN.SPECIAL); while (k++ < 80) { const P = GAME.G.M.projectiles.find(p => p.owner === 1); if (P && !foi && Math.abs(P.x - A.x) < 230) { meio(A, B, 1.0, 1, IN.SPECIAL | IN.DOWN, 0); foi = true; continue; } if (P && foi && Math.abs(P.x - A.x) < 16) break; meio(A, B, 1.0, 1); } }
    shot('Sumir: o tiro passa por cima (' + A.kgeSt + ', vida ' + A.hp + ')');
    [A, B] = reset(110, '${foe}', '${st}'); breu(A, 60); meio(A, B, 1.1, 1, IN.SPECIAL | IN.DOWN, 0); meio(A, B, 1.1, 8, 0, 0); meio(A, B, 1.1, 1, 0, IN.KICK); meio(A, B, 1.1, 9); shot('Sumir: o chute médio pega a caixa (' + A.kgeSt + ')');
    [A, B] = reset(150, '${foe}', '${st}'); breu(A, 60); meio(A, B, 1.0, 1, IN.SPECIAL | IN.DOWN, 0); meio(A, B, 1.0, 6, 0, 0); meio(A, B, 1.0, 1, 0, IN.KICK | IN.DOWN); meio(A, B, 1.0, 10); shot('arrancado: a rasteira pega');
  `,
  // parado, 120 quadros, um quadro a cada 6 (os gestos com espera curta)
  kgeParado120: base + `
    const [A] = reset(700);
    const v = GAME.G.views[0]; if (v.m45Idle) v.m45Idle.wait = 30;
    for (let i = 1; i <= 120; i++) { Camera.over = { x: A.x + 70, y: -80, z: 1.8, w: 1 }; GAME.run(1); if (i % 6 === 0) { const fid = v.m45Idle && v.m45Idle.fid; shot('parado q' + i + (fid ? ' [' + fid.f.anim + ']' : '')); } }
  `,
  // apanhando, bloqueando, lançado e caído
  kgeReacao: (foe = 'koi') => base + `
    let A, B;
    const leva = (bitsB, n, nome, dist = 130) => { [A, B] = reset(dist, '${foe}'); for (let i = 0; i < n; i++) { Camera.over = { x: A.x + 20, y: Math.min(A.y, 0) - 110, z: 1.6, w: 1 }; GAME.run(1, 0, i === 0 ? bitsB : 0); } shot(nome); };
    leva(IN.HEAVY, 16, 'apanhando (pesado)');
    leva(IN.LIGHT, 9, 'apanhando (leve)');
    leva(IN.KICK | IN.DOWN, 12, 'na perna');
    [A, B] = reset(130, '${foe}'); for (let i = 0; i < 20; i++) { Camera.over = { x: A.x + 20, y: -110, z: 1.6, w: 1 }; GAME.run(1, IN.BLOCK, i === 12 ? IN.HEAVY : 0); } shot('bloqueando');
    leva(IN.HEAVY | IN.UP, 22, 'lançado');
    leva(IN.KICK | IN.DOWN, 40, 'caído');
  `,
  // o supremo do começo ao fim (a cena pode começar de onde a sombra está)
  kgeX: (foe = 'koi', st = 'storm', b = '50') => base + `
    let [A, B] = reset(240, '${foe}', '${st}'); A.meter = 100; breu(A, ${Number(b)}); GAME.run(20);
    GAME.run(1, IN.SUPER); GAME.run(10); shot('o selo de duas mãos');
    for (let i = 0; i < 60; i++) { GAME.run(1); if (GAME.G.M.cine) break; }
    const G = GAME.G;
    const to = (f, nome) => { let k = 0; while (G.M.cine && G.M.cine.f < f && k++ < 400) { Supreme.camera(G); GAME.run(1); } Supreme.camera(G); shot(nome + ' ' + (G.M.cine ? G.M.cine.f : 'fim')); };
    to(6, 'o breu sai dos pés'); to(20, 'cobre o piso'); to(34, 'afundam'); to(50, 'oito pares de olhos'); to(62, 'primeira lâmina'); to(92, 'terceira');
    to(137, 'sexta'); to(156, 'silêncio: o último par na sombra do rival'); to(204, 'sobe de costas'); to(231, 'um corte só'); to(246, 'depois'); to(272, 'a sombra do rival chega atrasada'); to(292, 'fim');
    GAME.run(30); shot('depois: Breu ' + Math.round(A.kgeBreu));
  `,
  // lutas de verdade com a IA
  kgeLutas: `
    for (const [b, st] of [['koi', 'storm'], ['tide', 'temple'], ['kane', 'lava']]) {
      GAME.start({ p1: 'ninja', p2: b, stage: st, cpu: ['aggressive', 'chaotic'], skipIntro: true, seed: b.length * 7 + 3 });
      for (let k = 0; k < 3; k++) { GAME.frames(260); const A = GAME.G.M.fighters[0]; shot('sombra x ' + b + ' t' + (k + 1) + ' · Breu ' + Math.round(A.kgeBreu || 0) + ' ' + (A.kgeSt || '')); }
    }
  `,
  // a silhueta e a sombra em piso claro e escuro, a 100% e a 30% (ao lado de verdes: hood e alga)
  kgeClaro: (z = '1.0') => base + `
    for (const st of ['storm', 'temple', 'lava']) {
      for (const foe of ['hood', 'alga']) {
        const [A, B] = reset(330, foe, st); breu(A, 70); for (let i = 0; i < 30; i++) { Camera.over = { x: (A.x + B.x) / 2 + 40, y: -110, z: ${Number(z)}, w: 1 }; GAME.run(1); }
        shot(st + ' · ao lado de ' + foe);
      }
    }
  `,
  // a seleção real, com o cursor no ninja (a prévia usa o boneco sem estado de luta)
  kgeSelecao: `
    GAME.screen('select', { mode: 'cpu' }); GAME.frames(60);
    SelectScreen.cursor[0] = ROSTER_ORDER.indexOf('ninja'); GAME.frames(150);
    shot('seleção: ' + CHARS.ninja.name + ' · motor ' + CHARS.ninja.engine);
    GAME.frames(240); shot('seleção: o boneco parado');
  `,
  // a entrada e a vitória
  kgeCenas: `
    GAME.start({ p1: 'ninja', p2: 'koi', stage: 'storm', cpu: [null, null], seed: 5 });
    const A = GAME.G.M.fighters[0];
    for (const f of [10, 40, 60, 70, 90, 120, 150]) { while (A.af < f && GAME.G.M.phase === 'intro') { Camera.over = { x: A.x + 40, y: -100, z: 1.5, w: 1 }; GAME.run(1); } shot('entrada ' + f); }
    const B = GAME.G.M.fighters[1]; GAME.run(20); B.hp = 1; B.x = A.x + 120;
    GAME.run(1, IN.LIGHT); GAME.run(120);
    let k = 0; while (A.anim !== 'victory' && k++ < 300) GAME.run(1);
    for (const f of [14, 30, 60, 90, 120, 140]) { while (A.af < f && k++ < 800) { Camera.over = { x: A.x - 40, y: -110, z: 1.2, w: 1 }; GAME.run(1); } shot('vitória ' + f); }
  `,
  // filmes de movimento (rival koi): andar, pulo (até o pouso, câmera seguindo), correr e nocaute
  kgeAndar: (every = '2') => base + `
    const [A, B] = reset(900, 'koi', 'storm', -300, 520);
    for (let i = 0; i < 48; i++) { Camera.over = { x: A.x + 70, y: -95, z: 1.8, w: 1 }; GAME.run(1, IN.RIGHT); if (i % ${Number(every)} === 0) shot('andar ' + i); }
  `,
  kgePulo: (every = '2') => base + `
    const [A, B] = reset(900, 'koi', 'storm', -200, 560);
    for (let i = 0; i < 84; i++) { Camera.over = { x: A.x + 110, y: Math.min(A.y, 0) * 0.85 - 100, z: 0.95, w: 1 }; GAME.run(1, i === 0 || i === 20 ? IN.UP : 0); if (i % ${Number(every)} === 0) shot('pulo ' + i + ' [' + A.anim + ']'); }
  `,
  kgeCorre: (every = '3') => base + `
    const [A, B] = reset(900, 'koi', 'storm', -500, 560);
    GAME.run(1, IN.RIGHT); GAME.run(2); GAME.run(1, IN.RIGHT);
    for (let i = 0; i < 44; i++) { Camera.over = { x: A.x + 70, y: -100, z: 1.6, w: 1 }; GAME.run(1, i < 32 ? IN.RIGHT : 0); if (i % ${Number(every)} === 0 || (i >= 32 && i <= 40)) shot('correr ' + i + ' [' + A.st + ']'); }
  `,
  kgeKo: (every = '2') => base + `
    const [A, B] = reset(120); A.hp = 20;
    for (let i = 0; i < 72; i++) { Camera.over = { x: A.x - 40, y: Math.min(A.y, 0) * 0.6 - 110, z: 1.3, w: 1 }; GAME.run(1, 0, i === 0 ? IN.HEAVY | IN.LEFT : 0); if (i % ${Number(every)} === 0) shot('ko ' + i); }
  `,
  // um golpe quadro a quadro: kgeFiltro:SF:2:200:1.2:100
  kgeFiltro: (id = 'SN', passo = '2', dist = '125', z = '1.3', b = '50', n = '40') => base + `
    const [A, B] = reset(${Number(dist)}); breu(A, ${Number(b)});
    const INP = ${INP};
    A.meter = 100;
    const fr = (bits) => { Camera.over = { x: (A.x + B.x) / 2, y: Math.min(-110, A.y - 100), z: ${Number(z)}, w: 1 }; GAME.run(1, bits); };
    if (INP['${id}'] !== undefined) fr(INP['${id}']); else { if ('${id}'[0] === 'J') { A.y = -260; A.vy = -200; A.st = 'air'; A.jumps = 1; A.anim = 'fall'; A.aseq++; } startMove(GAME.G.M, A, '${id}', 0); }
    for (let i = 1; i <= ${Number(n)}; i++) { fr(0); if (i % ${Number(passo)} === 0) shot('${id} q' + i + ' [' + (A.mv || A.st) + ' ' + A.mf + '] ' + A.kgeSt); }
  `,
  // um combo fluido inteiro: kgeFluido:LC:4
  kgeFluido: (want = 'LC', passo = '4', b = '50', foe = 'koi') => base + `
    const FIRST = ${FIRST};
    const [first, bit, dir] = FIRST['${want}'];
    const [A, B] = reset(110, '${foe}'); breu(A, ${Number(b)});
    let seen = 0;
    for (let i = 0; i < 260; i++) {
      Camera.over = { x: (A.x + B.x) / 2, y: Math.min(-100, (A.y + B.y) / 2 - 100), z: 1.2, w: 1 };
      const fwd = B.x >= A.x ? IN.RIGHT : IN.LEFT, back = fwd === IN.RIGHT ? IN.LEFT : IN.RIGHT;
      const d = dir === IN.RIGHT ? fwd : dir === IN.LEFT ? back : dir;
      GAME.run(1, A.mv === '${want}' ? 0 : d | (i % 3 === 0 ? bit : 0));
      if (A.mv === '${want}' && A.mf % ${Number(passo)} === 0 && A.mf !== seen) { seen = A.mf; shot('${want} ' + A.mf); }
      if (seen && A.mv !== '${want}') break;
    }
    GAME.run(8); shot('${want} depois');
  `,
  // poses de perto, sem acertar ninguém: kgePose:<golpe>:<quadros separados por vírgula>:<zoom>:<ar>
  kgePose: (id = 'L1', frames = '0,2,4,6,10,14', z = '1.8', ar = '0') => base + `
    const [A, B] = reset(900); B.x = 1400;
    for (let i = 0; i < 30; i++) { Camera.over = { x: A.x + A.face * 70, y: Math.min(A.y, 0) - 110, z: ${Number(z)}, w: 1 }; GAME.run(1); }
    if (${Number(ar)}) { A.y = -260; A.vy = 0; A.st = 'air'; A.jumps = 1; A.anim = 'fall'; A.aseq++; }
    startMove(GAME.G.M, A, '${id}', 0);
    const want = [${frames}];
    let k = 0;
    for (let i = 0; i < 140 && k < want.length; i++) {
      Camera.over = { x: A.x + A.face * 70, y: Math.min(A.y, 0) - 110, z: ${Number(z)}, w: 1 };
      if (${Number(ar)} && A.mv && A.mf < want[want.length - 1]) { A.y = Math.min(A.y, -260); A.vy = Math.min(A.vy, 0); }
      if (A.mv === '${id}' && A.mf >= want[k]) { shot('${id} ' + A.mf); k++; continue; }
      GAME.run(1);
      if (A.mv !== '${id}' && k < want.length) { shot('${id} fim ' + A.st); k++; }
    }
  `,
};
