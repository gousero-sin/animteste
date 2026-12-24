// Cenários de captura do Holy, o Serafim do Vazio (id holy; motor 5.0 + 3DMatrix; docs/3dmatrix/ficha-holy.md). Casa: acrecao.
// uso: node tools/shot.mjs holyPerto out/3dmatrix/holy/perto.png --cols 3 --scale 1 --motor 5
const RESET = (foe = 'tide', stage = 'acrecao') => `
  const reset = (dist, b = '${foe}', st = '${stage}') => { GAME.reset('holy', b, st); const [A, B] = GAME.G.M.fighters; A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1; GAME.run(14); HUD.ann.length = 0; return [A, B]; };
  const near = (A, z = 2.1, n = 1, bits = 0, dy = 118, foeBits = 0) => { for (let i = 0; i < n; i++) { Camera.over = { x: A.x + A.face * 10, y: A.y - dy, z, w: 1 }; GAME.run(1, typeof bits === 'function' ? bits(i) : bits, foeBits); HUD.ann.length = 0; } };
  const free = () => { Camera.over = null; };
  const film = (A, z, n, every, label, bits = 0, foeBits = 0, dy = 118) => { for (let i = 0; i < n; i++) { near(A, z, 1, bits, dy, foeBits); if (i % every === 0) shot(label + ' ' + i + ' ' + (A.mv ? A.mv + ' ' + A.mf : A.st)); } };
  const wake = (A, list) => { for (const [i, d] of list) bhWake(GAME.G.M, A, i, d); };
  const start = (A, id) => startMove(GAME.G.M, A, id, 0);
`;
const FIRST = `const FIRST = { LC: [IN.LIGHT, 0], LCF: [IN.LIGHT, 'F'], LCD: [IN.LIGHT, IN.DOWN], LCU: [IN.LIGHT, IN.UP], LCB: [IN.LIGHT, 'B'], KC: [IN.KICK, 0], KCF: [IN.KICK, 'F'], KCD: [IN.KICK, IN.DOWN], KCU: [IN.KICK, IN.UP], KCB: [IN.KICK, 'B'] };`;

export default {
  // de muito perto: rosto, asas, vão, mãos, rodas dormindo e acordadas
  holyPerto: (foe = 'tide', st = 'temple') => `${RESET(foe, st)}
    let [A, B] = reset(760); near(A, 2.1, 60, 0, 128); shot('parado, dormindo');
    wake(A, [[0, 0], [1, 90], [2, -20]]); near(A, 1.7, 40, 0, 140); shot('as três acordadas');
    near(A, 2.1, 12, IN.RIGHT, 128); shot('andando');
    [A, B] = reset(760); near(A, 2.1, 1); start(A, 'H'); near(A, 2.1, 11, 0, 128); shot('Bofetada de Asa');
    [A, B] = reset(760); near(A, 2.1, 1); start(A, 'KF'); near(A, 2.1, 11, 0, 128); shot('Passo do Trono');
    [A, B] = reset(760); near(A, 2.1, 1); start(A, 'LU'); near(A, 2.1, 8, 0, 128); shot('Pena ao Alto');
  `,
  holyRosto: (foe = 'tide') => `${RESET(foe, 'temple')}
    let [A, B] = reset(760); near(A, 5, 60, 0, 190); shot('olhos cobertos');
    start(A, 'H'); near(A, 5, 12, 0, 176); Camera.over = { x: GAME.G.views[0].S.head[0], y: GAME.G.views[0].S.head[1], z: 5, w: 1 }; GAME.run(1); shot('golpe forte'); [A, B] = reset(760); near(A, 4, 40, 0, 120); shot('tronco'); near(A, 4, 1, 0, 40); shot('pernas');
  `,
  holyParado: (foe = 'tide') => `${RESET(foe)} let [A, B] = reset(700); wake(A, [[1, 45]]); film(A, 1.6, 120, 10, 'parado');`,
  holyAndar: (foe = 'tide', modo = 'frente') => `${RESET(foe, 'lux')}
    let [A, B] = reset(900); A.x = '${modo}' === 'tras' ? 0 : -400; B.x = 800; near(A, 1.9, 40);
    if ('${modo}' === 'frente') film(A, 1.7, 40, 2, 'frente', IN.RIGHT);
    if ('${modo}' === 'tras') film(A, 1.7, 40, 2, 'trás', IN.LEFT);
    if ('${modo}' === 'corre') { A.x = -700; near(A, 1.7, 1, IN.RIGHT); near(A, 1.7, 2, 0); film(A, 1.7, 36, 2, 'corre', IN.RIGHT); film(A, 1.7, 24, 3, 'freia', 0); }
  `,
  holyPulo: (foe = 'tide') => `${RESET(foe)} let [A, B] = reset(800); near(A, 1.5, 1, IN.UP, 150); film(A, 1.5, 64, 4, 'pulo', 0, 0, 130);`,
  // todos os golpes de base no quadro do acerto
  holyBase: (foe = 'tide', st = 'temple') => `${RESET(foe, st)}
    for (const id of 'L1 L2 LF LF2 LU LU2 LD LD2 LB LB2 H HF HU K K2 KF KF2 KU KU2 KD KD2 KB KB2'.split(' ')) { const [A, B] = reset(230); A.x = -50; B.x = 60; near(A, 1.7, 2); start(A, id); near(A, 1.7, CHARS.holy.moves[id].s + 1, 0, 118); shot(id + ' ' + CHARS.holy.moves[id].name); }
  `,
  holyAereos: (foe = 'tide') => `${RESET(foe, 'temple')}
    for (const id of 'JL JK JH JLD JHD JKD'.split(' ')) { const [A, B] = reset(230); A.x = -50; B.x = 60; A.y = -170; A.st = 'air'; GAME.run(1); start(A, id); near(A, 1.6, CHARS.holy.moves[id].s + 2, 0, 90); shot(id + ' ' + CHARS.holy.moves[id].name); }
  `,
  // um especial, quadro a quadro, com a câmera do jogo
  holyFilme: (id = 'SN', every = '6', foe = 'tide', dist = '340', n = '80') => `${RESET(foe)}
    const [A, B] = reset(+'${dist}'); if ('${id}'.startsWith('J')) { A.y = -230; A.st = 'air'; GAME.run(1); } if ('${id}' === 'HD') { wake(A, [[0, 0], [1, 90], [2, -20]]); GAME.run(30); } if ('${id}' === 'HB') { wake(A, [[1, 0]]); GAME.run(20); }
    start(A, '${id}'); for (let i = 0; i < ${n}; i++) { GAME.run(1); HUD.ann.length = 0; if (i % ${every} === 0) shot((A.mv || A.st) + ' ' + A.mf); }
  `,
  // os dez especiais no quadro que importa
  holyEspeciais: (foe = 'tide', st = 'acrecao') => `${RESET(foe, st)}
    const go = (id, dist, frames, pre) => { const [A, B] = reset(dist); if (pre) pre(A, B); start(A, id); let k = 0; for (const f of frames) { while (k < f) { GAME.run(1); k++; HUD.ann.length = 0; } shot(CHARS.holy.moves[id].name + ' ' + f); } };
    go('SN', 340, [18, 26, 34]); go('SF', 260, [14, 24, 36]); go('SD', 220, [12, 20, 30]); go('SU', 120, [10, 18, 26], (A, B) => { B.y = -130; B.st = 'air'; });
    { const [A, B] = reset(110); start(A, 'SB'); GAME.run(5); shot('Seis Asas Fechadas'); startMove(GAME.G.M, B, 'L1', 0); GAME.run(10); HUD.ann.length = 0; shot('abre'); GAME.run(5); shot('corta em volta'); }
    const all = A => { wake(A, [[0, 0], [1, 90], [2, -20]]); GAME.run(30); };
    go('HD', 250, [12, 24, 30], all); go('HB', 330, [10, 20, 34], A => { wake(A, [[1, 0]]); GAME.run(24); });
    go('JS', 230, [9, 16, 22], A => { A.y = -230; A.st = 'air'; GAME.run(1); }); go('JSD', 240, [9, 20, 32], A => { A.y = -230; A.st = 'air'; GAME.run(1); });
    { const [A, B] = reset(360); wake(A, [[2, -20]]); GAME.run(30); for (let i = 0; i < 16; i++) GAME.run(1, IN.SPECIAL | IN.UP); shot('reinclinar'); }
  `,
  holyCombos: (foe = 'tide', st = 'temple') => `${RESET(foe, st)} ${FIRST}
    for (const id in FIRST) { const [A, B] = reset(100), [b, d] = FIRST[id], bits = b | (d === 'F' ? IN.RIGHT : d === 'B' ? IN.LEFT : d); let k = 0; const h = CHARS.holy.moves[id].hits.map(q => q.f + 1); let n = 0; for (let i = 0; i < 150 && n < 3; i++) { GAME.run(1, i < 40 && i % 8 < 2 ? bits : 0); HUD.ann.length = 0; if (A.mv === id && A.mf >= h[n]) { shot(CHARS.holy.moves[id].name + ' ' + (n + 1)); n++; } } }
  `,
  holyCombo: (id = 'LC', every = '4', foe = 'tide') => `${RESET(foe, 'temple')} ${FIRST}
    const [A, B] = reset(100), [b, d] = FIRST['${id}'], bits = b | (d === 'F' ? IN.RIGHT : d === 'B' ? IN.LEFT : d); for (let i = 0; i < 130; i++) { GAME.run(1, i < 40 && i % 8 < 2 ? bits : 0); HUD.ann.length = 0; if (A.mv === '${id}' && A.mf % ${every} === 0) shot('${id} ' + A.mf); }
  `,
  holySupremo: (foe = 'tide', canto = '0') => `${RESET(foe)}
    let [A, B] = reset(200); const c = ${canto}; if (c) { B.x = c * (ARENA.half - 90); A.x = B.x - c * 150; A.face = c; B.face = -c; GAME.run(2); }
    A.meter = 100; const step = (n, b = 0) => { for (let i = 0; i < n; i++) { GAME.run(1, b); Present.camera(GAME.G, 1 / 60); Camera.update(Display.view, GAME.G.M); } };
    step(1, IN.SUPER); step(20); shot('supremo: o aviso');
    let k = 0; while (!GAME.G.M.cine && k++ < 120) step(1);
    for (const f of [12, 34, 48, 62, 78, 100, 110, 122, 140, 160, 176, 190, 200, 212, 222, 229, 234, 246, 270]) { while (GAME.G.M.cine && GAME.G.M.cine.f < f) step(1); shot('cinemática ' + f); }
    step(40); shot('depois');
  `,
  holyHud: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(520); shot('HUD dormindo'); wake(A, [[0, 0]]); GAME.run(20); HUD.ann.length = 0; shot('uma'); wake(A, [[1, 90], [2, -20]]); GAME.run(40); HUD.ann.length = 0; shot('três: Coro');
    GAME.reset('holy', 'holy', 'acrecao'); const [P, Q] = GAME.G.M.fighters; P.x = -300; Q.x = 300; GAME.run(14); wake(P, [[0, 0], [2, -20]]); wake(Q, [[1, 45]]); GAME.run(40); HUD.ann.length = 0; shot('espelho');
  `,
  holySemWebgl: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(420); MatrixView.gl = false; wake(A, [[0, 0], [1, 90], [2, -20]]); GAME.run(40); HUD.ann.length = 0; shot('sem WebGL: rodas em traço');
    start(A, 'SN'); GAME.run(20); HUD.ann.length = 0; shot('Roda dos Olhos em traço'); [A, B] = reset(210); wake(A, [[0, 0], [1, 90], [2, -20]]); GAME.run(20); start(A, 'HD'); GAME.run(28); HUD.ann.length = 0; shot('Coro em traço');
  `,
  // apanhar, defender, voar e cair
  holyDor: (foe = 'kane') => `${RESET(foe, 'temple')}
    let [A, B] = reset(130); near(A, 1.5, 1, 0, 110, IN.HEAVY); film(A, 1.5, 40, 6, 'apanha', 0, 0, 110);
    [A, B] = reset(130); near(A, 1.5, 1, IN.BLOCK, 110, IN.HEAVY); film(A, 1.5, 24, 8, 'defende', IN.BLOCK, 0, 110);
    [A, B] = reset(120); near(A, 1.5, 1, 0, 110, IN.HEAVY | IN.UP); film(A, 1.2, 100, 12, 'lançado', 0, 0, 70);
  `,
  // silhueta a 30%
  holySilhueta: () => `${RESET('tide', 'temple')} const [A] = reset(420); Camera.over = { x: 0, y: -170, z: 0.62, w: 1 }; wake(A, [[0, 0]]); GAME.run(40); HUD.ann.length = 0; shot('de longe');`,
  // a tela de seleção de verdade, o Grimório e o custo do 3D por quadro
  holySelecao: () => `
    GAME.screen('select', { mode: 'cpu' }); GAME.frames(60);
    SelectScreen.cursor[0] = ROSTER_ORDER.indexOf('holy'); GAME.frames(150); shot('seleção');
    GAME.screen('moves', { char: 'holy' }); GAME.frames(40); shot('grimório');
  `,
  holyCusto: () => `${RESET('tide')}
    const out = [], med = async (nome, prep, n = 90) => { const [A, B] = reset(420); prep(A, B); const v = []; const c0 = MatrixView.ms; for (let i = 0; i < n; i++) { MatrixView.ms = 0; GAME.run(1); GAME.render(1); if (MatrixView.ms > 0) v.push(MatrixView.ms * 10); } v.sort((a, b) => a - b); out.push(nome + ' n' + v.length + ' med ' + (v[v.length >> 1] || 0).toFixed(2) + ' p95 ' + (v[Math.floor(v.length * 0.95)] || 0).toFixed(2)); };
    med('dormindo', () => {}); med('três acordadas', A => wake(A, [[0, 0], [1, 90], [2, -20]])); med('Coro', A => { wake(A, [[0, 0], [1, 90], [2, -20]]); GAME.run(20); start(A, 'HD'); });
    med('supremo', (A, B) => { B.x = A.x + 200; A.meter = 100; GAME.run(1, IN.SUPER); }, 260);
    GAME.reset('holy', 'holy', 'acrecao'); GAME.run(20); const v = []; for (let i = 0; i < 90; i++) { MatrixView.ms = 0; GAME.run(1); GAME.render(1); v.push(MatrixView.ms * 10); } v.sort((a, b) => a - b); out.push('espelho med ' + v[45].toFixed(2) + ' p95 ' + v[85].toFixed(2));
    console.error('CUSTO ' + out.join(' | ')); shot(out.join(' | ').slice(0, 150)); window.__custo = out;
  `,
};
