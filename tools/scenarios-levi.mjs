// Cenários de captura de Tiamara, a Mãe das Cinco Cabeças (id levi; motor 5.0 + 3DMatrix; docs/3dmatrix/ficha-levi.md).
// Casa: convés. uso: node tools/shot.mjs leviPerto out/3dmatrix/levi/perto.png --cols 3 --scale 1
const RESET = (foe = 'tide', stage = 'conves') => `
  const reset = (dist, b = '${foe}', st = '${stage}') => { GAME.reset('levi', b, st); const [A, B] = GAME.G.M.fighters; A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1; GAME.run(14); HUD.ann.length = 0; return [A, B]; };
  const near = (A, z = 2, n = 1, bits = 0, dy = 110, foeBits = 0, dx = 0) => { for (let i = 0; i < n; i++) { Camera.over = { x: A.x + A.face * dx, y: A.y - dy, z, w: 1 }; GAME.run(1, bits, foeBits); HUD.ann.length = 0; } };
  const both = (A, B, z = 1, n = 1, bits = 0, y = -170) => { for (let i = 0; i < n; i++) { Camera.over = { x: (A.x + B.x) / 2, y, z, w: 1 }; GAME.run(1, bits); HUD.ann.length = 0; } };
  const wake = (A, ...ks) => { for (const k of ks) lvtWake(GAME.G.M, A, k); };
  const mv = (A, id) => startMove(GAME.G.M, A, id, 0);
`;

export default {
  // de muito perto: rosto, corpo, mãos, pano
  leviPerto: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(800); near(A, 2.2, 40, 0, 104); shot('parada: todas dormem');
    near(A, 4.6, 6, 0, 150, 0, 6); shot('rosto');
    [A, B] = reset(800); A.face = -1; near(A, 2.2, 30, 0, 104); shot('virada');
    [A, B] = reset(800); near(A, 2.2, 1); mv(A, 'H'); near(A, 2.2, 11, 0, 104); shot('H');
    [A, B] = reset(800); near(A, 2.2, 14, IN.RIGHT, 104); shot('andando');
    [A, B] = reset(800); near(A, 2.2, 1); mv(A, 'KF'); near(A, 2.2, 11, 0, 104); shot('KF');
  `,
  // uma cabeça por quadro, bem grande
  leviCabecas: (foe = 'tide', z = '2.6') => `${RESET(foe, 'temple')}
    for (let k = 0; k < 5; k++) { const [A, B] = reset(520); wake(A, k); B.x = 380; const h = () => GAME.G.views[0].extra.hydra.H[k].p; near(A, 1, 60);
      for (let i = 0; i < 4; i++) { const p = h(); Camera.over = { x: p[0], y: p[1], z: ${z}, w: 1 }; GAME.run(1); HUD.ann.length = 0; } shot(LVT_HEADS[k].name + ' acordada');
      B.x = A.x + 200; near(A, 1, 4); const q = h(); Camera.over = { x: q[0], y: q[1], z: ${z}, w: 1 }; GAME.G.views[0].extra.hydra.hurt(60); for (let i = 0; i < 8; i++) { const r = h(); Camera.over = { x: r[0], y: r[1], z: ${z}, w: 1 }; GAME.run(1); } shot(LVT_HEADS[k].name + ' chiando'); }
  `,
  leviNinhada: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(520); wake(A, 0, 2, 4); both(A, B, 1, 60); shot('Sal, Veneno e Coral');
    [A, B] = reset(520); wake(A, 1, 3, 4); both(A, B, 1, 60); shot('Abismo, Trovão e Coral');
    [A, B] = reset(260); wake(A, 0, 1, 3); both(A, B, 1, 60); shot('Sal, Abismo e Trovão');
    [A, B] = reset(520); wake(A, 0, 2, 3); A.face = -1; B.x = A.x - 420; B.face = 1; both(A, B, 1, 60); shot('virada');
  `,
  // cada especial em quatro tempos
  leviEspeciais: (foe = 'tide', ids = 'SN,SD,SB,SU,SF,HD,HB,JS,X') => `${RESET(foe)}
    for (const id of '${ids}'.split(',')) {
      const d = { SF: 300, HB: 200, SU: 170, HD: 130, X: 150 }[id] || 300, [A, B] = reset(d); if (id === 'HD') wake(A, 0, 2, 4); if (id === 'HB') wake(A, 1);
      both(A, B, 1, 30); A.meter = 100; if (id === 'JS') { A.y = -190; A.vy = -100; A.st = 'air'; } mv(A, id);
      const name = CHARS.levi.moves[id].name; let last = 0; for (const f of ({ SU: [8, 14, 22, 34], SF: [10, 18, 26, 44], SB: [14, 28, 32, 44], HB: [8, 14, 22, 36] }[id] || [10, 20, 30, 46])) { both(A, B, 1, f - last); last = f; shot(name + ' ' + f); }
    }
  `,
  leviFilme: (id = 'SN', passo = '3', n = '24', dist = '300', z = '1') => `${RESET('tide')}
    const [A, B] = reset(${dist}); if (/HD|HB/.test('${id}')) wake(A, 0, 2, 4); both(A, B, ${z}, 40); A.meter = 100; mv(A, '${id}');
    for (let i = 0; i < ${n}; i++) { both(A, B, ${z}, ${passo}); shot('${id} ' + (i + 1) * ${passo} + ' ' + A.st + ' ' + (A.mv || '') + ' ' + A.mf); }
  `,
  leviCombo: (id = 'LC', passo = '6', n = '12', z = '1.1') => `${RESET('kane')}
    const [A, B] = reset(120); wake(A, 0, 3, 4); both(A, B, ${z}, 40); mv(A, '${id}');
    for (let i = 0; i < ${n}; i++) { both(A, B, ${z}, ${passo}); shot('${id} ' + (i + 1) * ${passo}); }
  `,
  leviCombos: () => `${RESET('kane')}
    for (const id of ['LC', 'LCF', 'LCD', 'LCU', 'LCB', 'KC', 'KCF', 'KCD', 'KCU', 'KCB']) { const [A, B] = reset(120); wake(A, ['LC', 'LCF', 'LCD', 'LCU', 'LCB', 'KC', 'KCF', 'KCD', 'KCU', 'KCB'].indexOf(id) % 5); both(A, B, 1.15, 40); const m = CHARS.levi.moves[id]; mv(A, id); both(A, B, 1.15, m.s + 4); shot(m.name); both(A, B, 1.15, 17); shot('o eco morde'); }
  `,
  leviSupremo: (foe = 'tide', canto = '0', marcas = '6,24,44,60,84,98,114,130,146,162,180,190,204,216,232,248') => `${RESET(foe)}
    let [A, B] = reset(200); const c = ${canto}; if (c) { B.x = c * (ARENA.half - 90); A.x = B.x - c * 150; A.face = c; B.face = -c; GAME.run(2); }
    A.meter = 100; const step = (n, b = 0) => { for (let i = 0; i < n; i++) { GAME.run(1, b); Present.camera(GAME.G, 1 / 60); Camera.update(Display.view, GAME.G.M); HUD.ann.length = 0; } };
    step(1, IN.SUPER); step(10); shot('o chamado'); let k = 0; while (!GAME.G.M.cine && k++ < 120) step(1);
    for (const f of [${marcas}]) { while (GAME.G.M.cine && GAME.G.M.cine.f < f) step(1); shot('cinemática ' + f); }
    step(40); shot('depois');
  `,
  leviReacao: (foe = 'kane') => `${RESET(foe)}
    let [A, B] = reset(130); wake(A, 0, 4); near(A, 1.5, 40, 0, 130); near(A, 1.5, 1, 0, 130, IN.HEAVY); for (let i = 0; i < 6; i++) { near(A, 1.5, 6, 0, 130); shot('apanha ' + i * 6); }
    [A, B] = reset(130); wake(A, 2, 3); near(A, 1.5, 40, IN.BLOCK, 130); near(A, 1.5, 14, IN.BLOCK, 130, IN.HEAVY); shot('defende');
    [A, B] = reset(130); wake(A, 1, 3); A.hp = 5; near(A, 1.5, 1, 0, 100, IN.HEAVY); near(A, 1.5, 50, 0, 80); shot('nocaute');
  `,
  leviIntro: () => `${RESET('tide')} GAME.reset('levi', 'tide', 'conves'); const [A, B] = GAME.G.M.fighters; setState(A, 'intro', 'intro'); for (let i = 0; i < 12; i++) { near(A, 1.3, 11, 0, 150); shot('entrada ' + A.st + ' ' + A.af); } setState(A, 'victory', 'victory'); for (let i = 0; i < 6; i++) { near(A, 1.3, 20, 0, 150); shot('vitória ' + A.af); }`,
  leviHud: () => `${RESET('levi')} const [A, B] = reset(560); wake(A, 0, 2, 3); wake(B, 4, 1); Camera.over = null; GAME.run(60); HUD.ann.length = 0; shot('espelho');`,
  leviSemWebgl: () => `${RESET('tide')} MatrixView.gl = false; let [A, B] = reset(420); wake(A, 0, 2, 4); both(A, B, 1, 60); shot('sem WebGL: a ninhada'); mv(A, 'SN'); both(A, B, 1, 20); shot('Sal: os cristais'); [A, B] = reset(420); wake(A, 1, 3); both(A, B, 1, 50); mv(A, 'SD'); both(A, B, 1, 40); shot('Abismo: a mordida'); [A, B] = reset(220); both(A, B, 1, 20); A.y = -190; A.vy = -100; A.ground = false; A.st = 'air'; mv(A, 'JSD'); both(A, B, 1, 26); shot('Parto'); [A, B] = reset(150); both(A, B, 1, 20); A.meter = 100; mv(A, 'X'); for (const f of [130, 60]) { GAME.run(f); shot('As Cinco Bocas'); }`,
  leviMenu: () => `GAME.screen('select', {}); SelectScreen.cursor[0] = ROSTER_ORDER.indexOf('levi'); for (let i = 0; i < 90; i++) { GAME.frames(1); GAME.render(); } shot('seleção');`,
};
