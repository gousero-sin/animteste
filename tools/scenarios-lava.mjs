// Cenários de captura dos Punhos de Lava no motor 4.0 (node tools/shot.mjs lavaPerto / lavaGolpes / lavaX /
// lavaChao / lavaFilme:LC:3). A vitrine genérica também serve: vitrine:lava.
const base = `
  const C = CHARS.lava.moves;
  const reset = (dist, b = 'storm', st = 'lava') => { GAME.reset('lava', b, st); const [A, B] = GAME.G.M.fighters; A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1; GAME.run(14); HUD.ann.length = 0; return [A, B]; };
  const zoom = (A, z = 1.8, dy = 105) => { Camera.over = { x: A.x + A.face * 40, y: A.y - dy, z, w: 1 }; };
  const run = (A, n, bits = 0, z = 1.8) => { for (let i = 0; i < n; i++) { zoom(A, z); GAME.run(1, typeof bits === 'function' ? bits(i) : bits); } };
`;
const FIRST = { LC: 'L1', LCF: 'LF', LCD: 'LD', LCU: 'LU', LCB: 'LB', KC: 'K', KCF: 'KF', KCD: 'KD', KCU: 'KU', KCB: 'KB' };

export default {
  // de perto: guarda, andando, correndo, carregando o soco, armadura e o soco carregado, em palco claro e escuro
  lavaPerto: (st = 'lava') => base + `
    let [A, B] = reset(420, 'storm', '${st}'); run(A, 40); shot('guarda');
    run(A, 14, IN.RIGHT); shot('andando');
    run(A, 26, IN.RIGHT); shot('correndo');
    [A, B] = reset(420, 'storm', '${st}'); run(A, 1, IN.HEAVY); run(A, 22, IN.HEAVY); shot('carregando o soco (armadura)');
    run(A, 14, IN.HEAVY); shot('carga cheia');
    run(A, 3); shot('soltou');
    [A, B] = reset(160, 'storm', '${st}'); run(A, 1, IN.LIGHT); run(A, 5); shot('jab');
    [A, B] = reset(420, 'storm', '${st}'); run(A, 1, IN.UP); run(A, 12); shot('pulo foguete');
  `,
  // golpes de base, especiais e aéreos
  lavaGolpes: base + `
    const golpe = (bits, n, nome, dist = 170) => { const [A] = reset(dist); run(A, 1, bits, 1.6); run(A, n, 0, 1.6); shot(nome); };
    golpe(IN.HEAVY, 16, 'pesado: ' + C.H.name);
    golpe(IN.HEAVY | IN.RIGHT, 15, '→ pesado: ' + C.HF.name, 300);
    golpe(IN.HEAVY | IN.UP, 12, '↑ pesado: ' + C.HU.name);
    golpe(IN.KICK | IN.DOWN, 15, '↓ chute: ' + C.KD.name);
    golpe(IN.SPECIAL | IN.DOWN, 18, '↓ especial: ' + C.SD.name, 360);
    golpe(IN.SPECIAL | IN.UP, 9, '↑ especial: ' + C.SU.name);
    golpe(IN.SPECIAL | IN.LEFT, 12, '← especial: ' + C.SB.name);
    golpe(IN.SPECIAL, 9, 'especial: ' + C.SN.name, 120);
    const [A] = reset(170); run(A, 1, IN.UP, 1.4); run(A, 9, 0, 1.4); run(A, 1, IN.HEAVY, 1.4); run(A, 13, 0, 1.4); shot('no ar: ' + C.JH.name);
  `,
  // o chão em brasa: pisão sísmico e as erupções deixando brasas
  lavaChao: (st = 'lava') => base + `
    let [A, B] = reset(380, 'storm', '${st}');
    GAME.run(1, IN.KICK | IN.DOWN); GAME.run(20); shot('pisão: brasa no chão');
    GAME.run(40); shot('brasa queimando');
    [A, B] = reset(520, 'storm', '${st}'); GAME.run(1, IN.SPECIAL | IN.DOWN); GAME.run(22); shot('erupções');
    GAME.run(30); shot('brasas que ficaram');
  `,
  // o supremo (Erupção) e os agarrões
  lavaX: base + `
    let [A, B] = reset(260); A.meter = 100;
    GAME.run(1, IN.SUPER); GAME.run(30); shot('supremo: preparo');
    let k = 0; while (!GAME.G.M.cine && k++ < 120) GAME.run(1);
    for (const f of [12, 34, 60, 72, 100, 108, 130, 160]) { while (GAME.G.M.cine && GAME.G.M.cine.f < f) GAME.run(1); shot('supremo: cinemática ' + f); }
    [A, B] = reset(120); GAME.run(1, IN.SPECIAL); k = 0; while (!GAME.G.M.cine && k++ < 40) GAME.run(1);
    for (const f of [20, 40, 64]) { while (GAME.G.M.cine && GAME.G.M.cine.f < f) GAME.run(1); shot('agarrão: ' + f); }
  `,
  // um combo fluido quadro a quadro: node tools/shot.mjs lavaFilme:LC:3
  lavaFilme: (fin = 'LC', passo = '3', alvo = 'storm', z = '1.3', dist = '110') => {
    const first = FIRST[fin];
    return base + `
      const fin = '${fin}', first = '${first}';
      const [A, B] = reset(${Number(dist)}, '${alvo}');
      const bit = first[0] === 'L' ? IN.LIGHT : IN.KICK, d = first.length > 1 && first !== 'L1' ? first[1] : '';
      let inFin = false, k = 0;
      for (let i = 0; i < 260; i++) {
        Camera.over = { x: (A.x + B.x) / 2, y: Math.min(-90, (A.y + B.y) / 2 - 100), z: ${Number(z)}, w: 1 };
        const fwd = B.x >= A.x ? IN.RIGHT : IN.LEFT, back = fwd === IN.RIGHT ? IN.LEFT : IN.RIGHT;
        const dir = d === 'F' ? fwd : d === 'B' ? back : d === 'U' ? IN.UP : d === 'D' ? IN.DOWN : 0;
        GAME.run(1, dir | (!inFin && i % 3 === 0 ? bit : 0));
        if (A.mv === fin) inFin = true;
        if (inFin && A.mv !== fin) break;
        if (inFin) { if (k % ${Number(passo)} === 0) shot(fin + ' mf' + A.mf + ' ' + B.st); k++; }
      }
    `;
  },
  // poses de um golpe quadro a quadro, sem oponente por perto (sem clarão de acerto por cima da silhueta):
  // node tools/shot.mjs lavaPose:H,HF:2  (ids separados por vírgula; o número é o passo entre as capturas)
  lavaPose: (ids = 'L1', passo = '2', z = '1.7') => base + `
    for (const id of '${ids}'.split(',')) {
      const mv = CHARS.lava.moves[id];
      const [A, B] = reset(900);
      B.x = 700; GAME.run(2);
      run(A, 10, 0, ${Number(z)});
      if (mv.air) { run(A, 1, IN.UP, ${Number(z)}); run(A, 12, 0, ${Number(z)}); }
      startMove(GAME.G.M, A, id, 0);
      for (let f = 0; f < mv.total + 4 && A.mv === id; f++) {
        if (f % ${Number(passo)} === 0) { zoom(A, ${Number(z)}, 95 - A.y * 0.6); GAME.render(1); shot(id + ' mf' + A.mf + (A.armorT ? ' arm' : '')); }
        zoom(A, ${Number(z)}, 95 - A.y * 0.6); GAME.run(1);
      }
    }
  `,
  // locomoção e reações: guarda, bloqueio, andar, correr, dash, pulo e pouso, golpe recebido no alto/meio/baixo
  lavaCorpo: base + `
    let [A, B] = reset(520); B.x = 700; run(A, 40, 0, 1.7); shot('guarda (parado)');
    run(A, 6, IN.RIGHT, 1.7); shot('andando 6'); run(A, 8, IN.RIGHT, 1.7); shot('andando 14'); run(A, 8, IN.RIGHT, 1.7); shot('andando 22');
    [A, B] = reset(700); B.x = 700; run(A, 2, IN.RIGHT, 1.5); run(A, 2, 0, 1.5); run(A, 1, IN.RIGHT, 1.5); run(A, 20, IN.RIGHT, 1.5); shot('correndo (' + A.st + ')');
    run(A, 6, IN.RIGHT, 1.5); shot('correndo +6');
    [A, B] = reset(520); B.x = 700; run(A, 10, IN.LEFT, 1.7); shot('recuando');
    [A, B] = reset(160); run(A, 4, IN.LEFT, 1.7); startMove(GAME.G.M, B, 'H', 0); run(A, 14, IN.LEFT, 1.7); shot('bloqueio');
    run(A, 4, IN.LEFT, 1.7); shot('bloqueio +4');
    [A, B] = reset(700); B.x = 700; run(A, 1, IN.UP, 1.5); run(A, 3, 0, 1.5); shot('pulo 4'); run(A, 6, 0, 1.5); shot('pulo 10');
    run(A, 1, IN.UP, 1.5); run(A, 4, 0, 1.5); shot('pulo duplo'); run(A, 14, 0, 1.5); shot('caindo');
    let k = 0; while (A.y < -1 && k++ < 80) run(A, 1, 0, 1.5); run(A, 2, 0, 1.5); shot('pouso +2'); run(A, 8, 0, 1.5); shot('pouso +10');
    for (const [mv, n, nome] of [['L1', 8, 'apanhou no alto'], ['K', 9, 'apanhou no meio'], ['KD', 8, 'apanhou embaixo'], ['HU', 14, 'lançado']]) {
      [A, B] = reset(130); startMove(GAME.G.M, B, mv, 0); run(A, n, 0, 1.5); shot(nome);
    }
  `,
  // lutas de verdade, IA contra IA, em palcos diferentes
  lavaLuta: `
    for (const [b, st] of [['storm', 'lava'], ['wind', 'temple'], ['ronin', 'storm']]) {
      GAME.start({ p1: 'lava', p2: b, stage: st, cpu: ['aggressive', 'chaotic'], skipIntro: true, seed: b.length * 7 + 3 });
      for (const n of [150, 200, 250]) { GAME.run(n); shot('luta x ' + b + ' +' + n); }
    }
  `,
  // a tela de seleção real com o cursor nos Punhos de Lava
  lavaSelecao: `
    GAME.screen('select', { mode: 'cpu' }); GAME.frames(90);
    const press = (code, n = 2) => { dispatchEvent(new KeyboardEvent('keydown', { code })); GAME.frames(1); dispatchEvent(new KeyboardEvent('keyup', { code })); GAME.frames(n); };
    for (let k = 0; k < 40 && ROSTER_ORDER[SelectScreen.curIndex()] !== 'lava'; k++) press('ArrowRight');
    GAME.frames(150); shot('seleção: ' + CHARS[ROSTER_ORDER[SelectScreen.curIndex()]].name);
    GAME.frames(420); shot('seleção: a prévia mostra os golpes');
  `,
};
