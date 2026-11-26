// Cenários de captura da Crown (node tools/shot.mjs crown / crown2 / crownX / crownUnico / crownPerto / crownAve / crownLutas / crownFilme:<golpe>:<passo>).
const base = `
  const C = CHARS.crown.moves;
  const reset = (dist, b = 'storm', st = 'temple') => { GAME.reset('crown', b, st); const [A, B] = GAME.G.M.fighters; A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1; GAME.run(14); HUD.ann.length = 0; return [A, B]; };
`;

export default {
  // a personagem, a Contenção, a pegada, os destroços e a ave solta
  crown: base + `
    let [A, B] = reset(380);
    GAME.run(40); shot('guarda');
    GAME.run(16, IN.RIGHT); shot('andando');
    GAME.run(2, IN.RIGHT); GAME.run(2); GAME.run(2, IN.RIGHT); GAME.run(14, IN.RIGHT); shot('correndo: a capa inteira atrás');
    [A, B] = reset(340); GAME.run(1, IN.UP); GAME.run(10); shot('pulo');
    GAME.run(4); GAME.run(1, IN.UP); GAME.run(4); shot('pulo duplo: a capa bate');
    GAME.run(14, IN.UP); shot('levita: a capa segura o peso');
    [A, B] = reset(380); A.crwE = 40; GAME.run(30); shot('tensa: a capa começa a abrir');
    [A, B] = reset(380); A.crwE = 80; GAME.run(40); shot('à flor da pele: penas em órbita e os olhos abertos');
    [A, B] = reset(460); GAME.run(1, IN.SPECIAL); GAME.run(14); shot(C.SN.name + ': o tentáculo voa');
    GAME.run(10); shot('agarrou');
    GAME.run(18); shot('segura no ar, com os anéis');
    [A, B] = reset(460); GAME.run(1, IN.SPECIAL | IN.DOWN); GAME.run(16); shot(C.SD.name + ': sobe, os destroços vêm');
    GAME.run(24); shot('recolhida');
    GAME.run(30); shot('três destroços em órbita');
    GAME.run(1, IN.SPECIAL | IN.RIGHT); GAME.run(15); shot(C.SF.name + ': atira da órbita');
    GAME.run(8); shot('o destroço voa');
    [A, B] = reset(300); A.crwE = 99; GAME.run(1, 0, IN.LIGHT); GAME.run(11); A.crwE = 100; A.crwSoulT = 0; crwOverflow(GAME.G.M, A, B); GAME.run(5); shot('transbordou: a onda');
    GAME.run(30); shot('a ave solta');
    for (let i = 0; i < 4; i++) { GAME.run(14); shot('a ave caça ' + (i + 1)); }
  `,
  // pesados, chutes, direções e aéreos
  crown2: base + `
    let [A, B] = reset(180);
    const golpe = (bits, n, nome, dist = 180) => { [A, B] = reset(dist); GAME.run(1, bits); GAME.run(n); shot(nome); };
    golpe(IN.LIGHT, 5, 'leve: ' + C.L1.name);
    golpe(IN.HEAVY, 8, 'pesado (sobe): ' + C.H.name); golpe(IN.HEAVY, 17, 'pesado: ' + C.H.name);
    golpe(IN.HEAVY | IN.RIGHT, 15, '→ pesado: ' + C.HF.name, 340);
    golpe(IN.HEAVY | IN.UP, 11, '↑ pesado: ' + C.HU.name);
    golpe(IN.HEAVY | IN.DOWN, 15, '↓ pesado: ' + C.HD.name);
    golpe(IN.HEAVY | IN.LEFT, 15, '← pesado: ' + C.HB.name);
    golpe(IN.KICK, 8, 'chute: ' + C.K.name);
    golpe(IN.KICK | IN.DOWN, 10, '↓ chute: ' + C.KD.name);
    golpe(IN.KICK | IN.RIGHT, 10, '→ chute: ' + C.KF.name, 300);
    golpe(IN.KICK | IN.UP, 9, '↑ chute: ' + C.KU.name);
    golpe(IN.KICK | IN.LEFT, 10, '← chute: ' + C.KB.name);
    golpe(IN.LIGHT | IN.RIGHT, 8, '→ leve: ' + C.LF.name, 260);
    golpe(IN.LIGHT | IN.UP, 7, '↑ leve: ' + C.LU.name);
    golpe(IN.LIGHT | IN.DOWN, 7, '↓ leve: ' + C.LD.name);
    golpe(IN.LIGHT | IN.LEFT, 7, '← leve: ' + C.LB.name);
    golpe(IN.SPECIAL | IN.UP, 9, '↑ especial: ' + C.SU.name, 150);
    [A, B] = reset(240); GAME.run(1, IN.SPECIAL | IN.LEFT); GAME.run(10); shot(C.SB.name + ': afunda');
    GAME.run(13); shot('sai atrás');
    const aereo = (bits, n, nome) => { [A, B] = reset(170); GAME.run(1, IN.UP); GAME.run(9); GAME.run(1, bits); GAME.run(n); shot(nome); };
    aereo(IN.LIGHT, 6, 'no ar: ' + C.JL.name); aereo(IN.KICK, 7, 'no ar: ' + C.JK.name); aereo(IN.HEAVY, 10, 'no ar: ' + C.JH.name);
    aereo(IN.SPECIAL, 12, 'no ar: ' + C.JS.name); aereo(IN.HEAVY | IN.DOWN, 11, 'no ar ↓: ' + C.JHD.name); aereo(IN.SPECIAL | IN.DOWN, 10, 'no ar ↓: ' + C.JSD.name);
    [A, B] = reset(130); GAME.run(1, 0, IN.HEAVY); GAME.run(18); shot('apanhando: a capa chicoteia');
    [A, B] = reset(130); A.hp = 30; GAME.run(1, 0, IN.HEAVY | IN.RIGHT); GAME.run(40); shot('nocaute');
  `,
  // o supremo inteiro
  crownX: base + `
    let [A, B] = reset(260); A.meter = 100;
    GAME.run(1, IN.SUPER); GAME.run(20); shot('supremo: junta'); GAME.run(20); shot('a capa abre');
    let k = 0; while (!GAME.G.M.cine && k++ < 160) GAME.run(1);
    for (const f of [8, 24, 36, 46, 58, 72, 92, 100, 104, 112, 122, 130, 136, 150, 164, 180, 196, 204, 207, 210, 222, 244]) {
      while (GAME.G.M.cine && GAME.G.M.cine.f < f) GAME.run(1);
      shot('cine ' + f);
    }
    GAME.run(30); shot('fim');
  `,
  // três momentos de cada um dos dez combos fluidos
  crownUnico: base + `
    const SETA = { F: '→', D: '↓', U: '↑', B: '←' };
    const PLAN = { L1: [4, 13, 22, 33, 37], LF: [8, 14, 23, 35], LD: [4, 13, 30, 45], LU: [4, 14, 24, 37], LB: [4, 18, 28, 38], K: [4, 13, 23, 38], KF: [4, 14, 23, 38], KD: [4, 14, 24, 41], KU: [4, 14, 24, 39], KB: [4, 15, 29, 41] };
    for (const first in PLAN) {
      const [A, B] = reset(100, 'monk');
      const bit = first[0] === 'L' ? IN.LIGHT : IN.KICK, d = first.length > 1 && first !== 'L1' ? first[1] : '';
      const fin = STRING_FIN[first], label = (d ? SETA[d] + ' ' : '') + (first[0] === 'L' ? 'leve' : 'chute') + ' ×3: ' + C[fin].name;
      const want = PLAN[first].slice();
      let inFin = false;
      for (let i = 0; i < 260 && want.length; i++) {
        const fwd = B.x >= A.x ? IN.RIGHT : IN.LEFT, back = fwd === IN.RIGHT ? IN.LEFT : IN.RIGHT;
        const dir = d === 'F' ? fwd : d === 'B' ? back : d === 'U' ? IN.UP : d === 'D' ? IN.DOWN : 0;
        GAME.run(1, dir | (!inFin && i % 3 === 0 ? bit : 0));
        if (A.mv === fin) inFin = true;
        if (!inFin) continue;
        if (A.mv === fin && A.mf >= want[0]) { shot(label + ' (' + A.mf + ')'); want.shift(); }
      }
      if (want.length) shot(label + ': faltou ' + want.join(','));
    }
  `,
  // de perto: guarda, entrada, vitória, em dois palcos
  crownPerto: base + `
    const near = (A, z = 2.4, n = 1, bits = 0) => { for (let i = 0; i < n; i++) { Camera.over = { x: A.x - A.face * 10, y: A.y - 120, z, w: 1 }; GAME.run(1, bits); } };
    let [A, B] = reset(420); near(A, 2.4, 30); shot('guarda');
    A.face = -1; near(A, 2.4, 10); shot('virada'); A.face = 1;
    near(A, 2.2, 16, IN.RIGHT); shot('andando');
    [A, B] = reset(420, 'storm', 'storm'); A.crwE = 80; near(A, 2.4, 40); shot('à flor da pele, palco escuro');
    [A, B] = reset(420, 'storm', 'lava'); A.crwE = 40; near(A, 2.4, 40); shot('tensa, lava');
    [A, B] = reset(420); near(A, 2.2, 1, IN.SPECIAL | IN.UP); near(A, 1.8, 11); shot('a ave sai');
    GAME.reset('crown', 'storm', 'temple');
    let P = GAME.G.M.fighters[0]; P.x = -180; playAnim(P, 'intro'); setState(P, 'intro');
    for (let i = 1; i <= 140; i++) { Camera.over = { x: P.x, y: -130, z: 1.6, w: 1 }; GAME.run(1); if ([30, 80, 104, 124, 136].includes(i)) shot('entrada ' + i); }
    GAME.reset('crown', 'storm', 'temple');
    P = GAME.G.M.fighters[0]; P.x = -180; playAnim(P, 'victory'); setState(P, 'victory');
    for (let i = 1; i <= 130; i++) { Camera.over = { x: P.x, y: -130, z: 1.6, w: 1 }; GAME.run(1); if ([24, 60, 120].includes(i)) shot('vitória ' + i); }
  `,
  // um golpe quadro a quadro, de perto: node tools/shot.mjs crownFilme:H (o número é o passo entre as capturas)
  crownFilme: (id = 'H', passo = '3', dist = '200', z = '1.35') => base + `
    const [A, B] = reset(${Number(dist)});
    A.meter = 100;
    const fr = (bits) => { Camera.over = { x: (A.x + B.x) / 2, y: -120, z: ${Number(z)}, w: 1 }; GAME.run(1, bits); };
    fr(0); startMove(GAME.G.M, A, '${id}', 0);
    for (let i = 1; i <= 60; i++) { fr(0); if (i % ${Number(passo)} === 0) shot('${id} q' + i + ' [' + A.mv + ' ' + A.mf + ']'); if (!A.mv) break; }
  `,
  // a tira da Contenção na HUD, em cada estado
  crownHud: base + `
    const [A, B] = reset(420);
    A.crwE = 22; GAME.run(2); shot('calma');
    A.crwE = 50; A.crwOrbit = 2; GAME.run(2); shot('tensa com órbita');
    A.crwE = 88; GAME.run(2); shot('à flor da pele');
    crwOverflow(GAME.G.M, A, B); GAME.run(40); shot('vazia');
  `,
  // a ave de perto: bater de asa, mergulho e a ave grande
  crownAve: base + `
    const [A, B] = reset(420);
    A.crwSoulT = 400; A.crwVoidT = 400; S_soul(A, B);
    function S_soul(A, B) { spawnProjectile(GAME.G.M, A, B, 'crwSoul', {}); }
    const P = () => GAME.G.M.projectiles.find(q => q.type === 'crwSoul');
    for (let i = 0; i < 14; i++) { for (let k = 0; k < 4; k++) { const p = P(); Camera.over = { x: p ? p.x : 0, y: p ? p.y : -200, z: 2.2, w: 1 }; GAME.run(1); } shot('ave q' + (i * 4 + 4) + ' modo ' + (P() ? P().mode : '-')); }
    Effects.spawn('crwGiant', { owner: 0, target: 1, ax: A.x, ay: A.y - 200, mode: 'rise' });
    for (let i = 0; i < 6; i++) { Camera.over = { x: A.x, y: -240, z: 0.9, w: 1 }; GAME.run(10); shot('grande ' + i); }
  `,
  // lutas IA x IA contra o elenco (procura erro de desenho em luta de verdade)
  crownLutas: `
    for (const b of ['ice', 'storm', 'reaper', 'ronin', 'hood', 'puppeteer']) {
      GAME.start({ p1: 'crown', p2: b, stage: 'temple', cpu: ['aggressive', 'chaotic'], skipIntro: true, seed: b.length * 7 + 3 });
      GAME.G.M.fighters[0].meter = 100;
      for (let k = 0; k < 2; k++) { GAME.frames(300); shot('crown x ' + b + ' t' + (k + 1)); }
    }
  `,
};
