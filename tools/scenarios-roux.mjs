// Capturas do Roux, o Colecionador de Deuses (motor 5.0 + 3DMatrix, docs/3dmatrix/ficha-roux.md).
// uso: node tools/shot.mjs ruxPerto out/3dmatrix/roux/perto.png --cols 3 --scale 1
const RESET = (foe = 'tide', stage = 'lux') => `
  const reset = (dist, b = '${foe || 'tide'}') => { GAME.reset('roux', b, '${stage}'); const [A, B] = GAME.G.M.fighters; A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1; GAME.run(30); A.x = -dist / 2; B.x = dist / 2; HUD.ann.length = 0; return [A, B]; };
  const near = (A, z = 2.3, n = 1, bits = 0, dy = 105, b2 = 0, dx = 40) => { for (let i = 0; i < n; i++) { Camera.over = { x: A.x + A.face * dx, y: A.y - dy, z, w: 1 }; GAME.run(1, bits, b2); } };
  const wide = (A, B, z, n, dy = 120) => { for (let i = 0; i < n; i++) { Camera.over = { x: (A.x + B.x) / 2, y: -dy, z, w: 1 }; GAME.run(1); } };
  const give = (A, list) => { A.ruxM = list.map((q, i) => ({ c: q[0], mv: ruxPick(q[0], q[1] || 'SN'), n: 2, id: 90 + i })); };
  const go = (A, id) => startMove(GAME.G.M, A, id, 0);
`;
const LIST = arg => (arg || 'tide,ronin,destiny').split(',').map(q => q.split('.')).map(q => [q[0], q[1] || 'SN']);

export default {
  ruxPerto: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(520); near(A, 1.85, 30); shot('guarda'); near(A, 1.85, 26); shot('guarda, meio segundo depois');
    near(A, 1.85, 9, IN.RIGHT); shot('andando');
    [A, B] = reset(520); near(A, 1.85, 1, IN.UP, 120); near(A, 1.85, 12, 0, 120); shot('no pulo');
    [A, B] = reset(520); A.face = -1; B.x = -600; near(A, 1.85, 24); shot('virado');
  `,
  // o rosto e as máscaras de muito perto
  ruxRosto: (arg = '') => `${RESET()}
    let [A, B] = reset(520); give(A, ${JSON.stringify(LIST(arg))}); near(A, 5, 40, 0, 178, 0, 6); shot('rosto'); near(A, 3.4, 30, 0, 165, 0, 0); shot('com as máscaras');
  `,
  // o elenco em porcelana: doze máscaras por folha (ruxElenco:0, ruxElenco:12…)
  ruxElenco: (from = '0') => `${RESET()}
    const ids = ROSTER_ORDER.filter(id => CHARS[id] && id !== 'roux').slice(${+from}, ${+from} + 15); let [A, B] = reset(1100); A.ruxM = [];
    ids.forEach((id, i) => { mxFx('ruxVer' + i, { life: 99, build(K) { return { m: ruxMask3D(K, id, { framed: true }) }; }, step(st) { st.m.scale.setScalar(34); st.m.rotation.y = -0.4; } }); MatrixView.fx('ruxVer' + i, { x: -330 + (i % 5) * 165, y: -400 + Math.floor(i / 5) * 145, z: 0 }); });
    for (let i = 0; i < 4; i++) { Camera.over = { x: 0, y: -250, z: 1.12, w: 1 }; GAME.run(1); } shot(ids.join(' '));
  `,
  ruxBase: () => `${RESET()}
    const C = CHARS.roux.moves; let A, B;
    for (const [id, n] of [['L1', 1], ['L2', 1], ['H', 1], ['K', 1], ['HF', 1], ['HU', 1], ['LD', 1], ['KD', 1], ['KF', 1], ['LF', 1], ['KU', 1], ['HD', 1]]) { if (!C[id] || C[id].special) continue; [A, B] = reset(170); go(A, id); near(A, 1.9, (C[id].s || 6) + 2 + n); shot(id + ' ' + C[id].name); }
  `,
  // a mecânica: roubar, vestir, fundir, Panteão
  ruxMecanica: (arg = '') => `${RESET('tide')}
    let [A, B] = reset(150); A.ruxM = []; B.ruxLast = null; near(A, 1.7, 2); go(A, 'SF'); near(A, 1.7, CHARS.roux.moves.SF.s + 4); shot('Beijo do Colecionador'); near(A, 1.7, 9); shot('a máscara sai do rosto dela'); near(A, 1.7, 26); shot('em órbita');
    [A, B] = reset(300); give(A, ${JSON.stringify(LIST(arg))}); near(A, 1.6, 20); go(A, 'SN'); near(A, 1.6, 3); shot('vestir +3'); near(A, 1.6, 3); shot('vestir +6'); near(A, 1.6, 8); shot('vestir +14'); near(A, 1.6, 12); shot('vestir +26'); near(A, 1.6, 26); shot('+52');
    [A, B] = reset(300); give(A, ${JSON.stringify(LIST(arg))}); near(A, 1.6, 20); go(A, 'SD'); near(A, 1.5, 8, 0, 140); shot('fusão: choque'); near(A, 1.5, 6, 0, 140); shot('fusão'); near(A, 1.5, 14, 0, 140); shot('fusão: primeiro golpe'); near(A, 1.5, 24, 0, 140); shot('emenda');
    [A, B] = reset(420); give(A, ${JSON.stringify(LIST(arg))}); near(A, 1.6, 20); go(A, 'HD'); near(A, 1.6, CHARS.roux.moves.HD.s + 4); shot('Panteão'); near(A, 1.6, 30); shot('as três em volta da cabeça');
  `,
  // vestir um dono e golpe: ruxVeste:tide.SN
  ruxVeste: (arg = 'tide.SN') => `${RESET('monk')}
    let [A, B] = reset(330); give(A, ${JSON.stringify(LIST(arg))}); near(A, 1.5, 12); go(A, 'SN'); for (let i = 0; i < 9; i++) { near(A, 1.5, 6, 0, 120); shot('+' + (i + 1) * 6); }
  `,
  ruxEspeciais: () => `${RESET('monk')}
    let A, B; const show = (id, d, frames, z = 1.5, up = 0, empty = true) => { [A, B] = reset(d); if (empty) A.ruxM = []; near(A, z, 4); if (up) { A.y = -up; A.vy = 0; A.st = 'air'; A.ground = false; } go(A, id); let last = 0; for (const f of frames) { wide(A, B, z, f - last, 125); last = f; shot(id + ' +' + f); } };
    show('SN', 330, [11, 20]); show('SU', 200, [9, 16]); show('SF', 150, [12, 22]); show('SD', 330, [12, 20]); show('SB', 200, [12, 20]); show('HB', 330, [9, 15]); show('HD', 300, [12, 26, 32]); show('JS', 260, [10, 18], 1.4, 150); show('JSD', 130, [8, 18], 1.4, 190);
  `,
  ruxCombos: (from = '0') => `${RESET('koi')}
    const C = CHARS.roux.moves, ids = ['LC', 'LCF', 'LCD', 'LCU', 'LCB', 'KC', 'KCF', 'KCD', 'KCU', 'KCB'].slice(${+from}, ${+from} + 5); let A, B;
    for (const id of ids) { const h = C[id].hits, at = [h[0].f + 2, h[Math.floor(h.length / 2)].f + 2, h[h.length - 1].f + 2]; [A, B] = reset(120); go(A, id); let n = 0, last = -1; for (const f of at) { while (A.mv === id && A.mf < f && n++ < 200) wide(A, B, 1.6, 1, 125); if (f !== last) shot(id + ' ' + C[id].name + ' +' + f); last = f; } }
  `,
  ruxSupremo: (arg = '', foe = 'monk') => `${RESET(foe)}
    let [A, B] = reset(240); give(A, ${JSON.stringify(LIST(arg))}); A.meter = 100; A.meter = 300; go(A, 'X'); let seen = false; const at = [10, 20, 34, 50, 60, 64, 74, 92, 102, 106, 116, 134, 144, 148, 158, 180, 202, 214, 222, 227, 236, 250, 262, 276]; let i = 0;
    for (let n = 0; n < 520 && i < at.length; n++) { GAME.run(1); const c = GAME.G.M.cine; if (c && c.f >= at[i]) { shot('f' + c.f); i++; } }
  `,
  ruxSelecao: () => `
    GAME.screen('select', { mode: 'cpu' }); GAME.frames(60); SelectScreen.cursor[0] = ROSTER_ORDER.indexOf('roux'); GAME.frames(120); shot('seleção');
  `,
  ruxSemGL: () => `${RESET('monk')}
    MatrixView.gl = false; let [A, B] = reset(300); give(A, [['tide', 'SN'], ['ronin', 'SN'], ['destiny', 'SN']]); near(A, 1.6, 20); shot("sem WebGL: guarda"); go(A, "SN"); near(A, 1.5, 14); shot('vestido'); [A, B] = reset(330); A.ruxM = []; go(A, 'SD'); wide(A, B, 1.4, 12); shot('corrente em traço');
    [A, B] = reset(240); give(A, [['tide', 'SN'], ['ronin', 'SN'], ['destiny', 'SN']]); A.meter = 300; go(A, 'X'); let done = 0; for (let n = 0; n < 300 && done < 3; n++) { GAME.run(1); const c = GAME.G.M.cine; if (c && c.f >= [34, 64, 146][done]) { shot('a Galeria f' + c.f); done++; } }
  `,
};
