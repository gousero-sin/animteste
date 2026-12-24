// Capturas do Emiscero, o Olho do Furacão (motor 5.0 + 3DMatrix, docs/3dmatrix/ficha-emiscero.md). Casa: storm.
// uso: node tools/shot.mjs emsPerto out/3dmatrix/emiscero/tmp/perto.png --cols 3 --scale 1 --motor 5
//      node tools/shot.mjs emsFuracao:tide:necropole out/3dmatrix/emiscero/tmp/furacao.png --cols 3 --scale 0.6 --motor 5
const RESET = (foe = 'tide', stage = 'storm') => `
  const reset = (dist, b = '${foe}', st = '${stage}') => { GAME.reset('emiscero', b, st); const [A, B] = GAME.G.M.fighters; A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1; GAME.run(14); HUD.ann.length = 0; return [A, B]; };
  const near = (A, z = 2.1, n = 1, bits = 0, dy = 116, foeBits = 0) => { for (let i = 0; i < n; i++) { Camera.over = { x: A.x + A.face * 16, y: A.y - dy, z, w: 1 }; GAME.run(1, bits, foeBits); HUD.ann.length = 0; } };
  const wide = (x, y, z, n = 1, bits = 0, foeBits = 0) => { for (let i = 0; i < n; i++) { Camera.over = { x: typeof x === 'function' ? x() : x, y, z, w: 1 }; GAME.run(1, bits, foeBits); HUD.ann.length = 0; } };
  const free = () => { Camera.over = null; };
  const mv = (F, id) => startMove(GAME.G.M, F, id, 0);
  const plant = (A, B, x, lvl) => { const E = emsPlant(GAME.G.M, A, B, x, lvl); E.hungry = 0; return E; };
  const film = (n, every, label, A, view) => { for (let i = 0; i < n; i++) { view(); if (i % every === 0) shot(label + ' ' + i + ' ' + (A.mv ? A.mv + ' ' + A.mf : A.st)); } };
`;
const FIRST = `const FIRST = { LC: [IN.LIGHT, 0], LCF: [IN.LIGHT, 'F'], LCD: [IN.LIGHT, IN.DOWN], LCU: [IN.LIGHT, IN.UP], LCB: [IN.LIGHT, 'B'], KC: [IN.KICK, 0], KCF: [IN.KICK, 'F'], KCD: [IN.KICK, IN.DOWN], KCU: [IN.KICK, IN.UP], KCB: [IN.KICK, 'B'] };`;

export default {
  // de muito perto: rosto, espiral, olho do peito, mãos, saiote, manto
  emsPerto: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(700); near(A, 2.5, 40); shot('parado');
    near(A, 3.9, 20, 0, 178); shot('a cabeça');
    [A, B] = reset(700); near(A, 2.5, 14, IN.RIGHT); shot('andando');
    [A, B] = reset(700); B.x = A.x - 300; near(A, 2.5, 30); shot('virado');
    [A, B] = reset(700); near(A, 2.5, 2); mv(A, 'L2'); near(A, 2.4, 9); shot('palma');
    [A, B] = reset(700); near(A, 2.5, 2); mv(A, 'KF'); near(A, 2.4, 11); shot('sola');
  `,
  emsParado: (foe = 'tide') => `${RESET(foe)} let [A, B] = reset(700); film(120, 10, 'parado', A, () => near(A, 2));`,
  // o furacão nível a nível, com o rival ao lado e dentro
  emsFuracao: (foe = 'tide', stage = 'storm') => `${RESET(foe, stage)}
    for (const lvl of [1, 2, 3, 4, 5]) { const [A, B] = reset(620); plant(A, B, 60, lvl); B.x = 330; wide(30, -190, 0.92, 70); const E = emsTor(GAME.G.M, A.slot); if (E) shot('nível ' + E.lvl); }
    const [A, B] = reset(620); const E = plant(A, B, 60, 5); for (let i = 0; i < 50; i++) { B.x = E.x + 6; wide(30, -190, 0.92); } shot('rival no olho, nível 5');
  `,
  emsFuracaoPerto: (foe = 'ronin', stage = 'temple', lvl = '3') => `${RESET(foe, stage)}
    const [A, B] = reset(560); const E = plant(A, B, 40, ${lvl}); film(60, 10, 'giro', A, () => { B.x = E.x + 10; wide(20, -140, 1.35); });
  `,
  // levar em volta, quadro a quadro
  emsVolta: (foe = 'tide', stage = 'storm', lvl = '4') => `${RESET(foe, stage)}
    const [A, B] = reset(170); plant(A, B, B.x + 60, ${lvl}); wide(80, -190, 1, 30); mv(A, 'HB'); wide(80, -190, 1, 18);
    film(66, 5, 'volta z=', A, () => wide(80, -190, 1, 1, IN.RIGHT));
  `,
  emsEspeciais: (foe = 'tide', stage = 'storm') => `${RESET(foe, stage)}
    let A, B; const go = (dist, lvl, ex, id, n, label, z = 1.15, y = -170) => { [A, B] = reset(dist); if (lvl) plant(A, B, ex, lvl); wide(() => (A.x + B.x) / 2, y, z, 26); mv(A, id); wide(() => (A.x + B.x) / 2, y, z, n); shot(label); };
    go(420, 0, 0, 'SN', 26, 'SN Semente do Vento'); go(300, 3, 0, 'SF', 24, 'SF Atravessar'); go(200, 4, 110, 'SD', 24, 'SD Apertar'); go(330, 3, -40, 'SU', 17, 'SU Tromba', 1, -210); go(300, 3, 330, 'SB', 16, 'SB Chamar de Volta');
    go(260, 5, -60, 'HD', 24, 'HD Soltar', 1); go(170, 4, 150, 'HB', 44, 'HB Arrancar do Chão', 1);
    [A, B] = reset(340); plant(A, B, 60, 4); A.y = -150; A.vy = 0; wide(40, -190, 1, 8); mv(A, 'JS'); wide(40, -190, 1, 24); shot('JS Montar o Vento');
    [A, B] = reset(200); plant(A, B, -200, 3); A.x = B.x - 40; A.y = -300; mv(A, 'JSD'); wide(60, -170, 1.1, 17); shot('JSD Pressão Zero');
  `,
  emsKit: (foe = 'tide', ids = 'L1,L2,LF,LF2,LD,LD2,LU,LU2,LB,LB2,K,K2,KF,KF2,KD,KD2,KU,KU2,KB,KB2,H,HF,HU') => `${RESET(foe)}
    for (const id of '${ids}'.split(',')) { let [A, B] = reset(150); const m = CHARS.emiscero.moves[id]; mv(A, id); wide((A.x + B.x) / 2, -120, 1.6, (m.hits[0] ? m.hits[0].f : m.s) + 2); shot(id + ' ' + m.name); }
  `,
  emsAereos: (foe = 'tide', ids = 'JL,JK,JH,JLD,JHD,JKD,JLU,JKF') => `${RESET(foe)}
    for (const id of '${ids}'.split(',').filter(i => CHARS.emiscero.moves[i])) { let [A, B] = reset(150); GAME.run(1, IN.UP); GAME.run(13); const m = CHARS.emiscero.moves[id]; mv(A, id); wide((A.x + B.x) / 2, -190, 1.35, m.hits[0].f + 1); shot(id + ' ' + m.name); }
  `,
  emsCombos: (foe = 'tide', which = 'LCU,LCB,KCF,KCB', lvl = '3') => `${RESET(foe)} ${FIRST}
    for (const fin of '${which}'.split(',')) {
      let [A, B] = reset(110); if (${lvl}) plant(A, B, 130, ${lvl}); GAME.run(20); const [bit, d] = FIRST[fin], C = CHARS.emiscero.moves; let t0 = -1;
      for (let i = 0; i < 240; i++) {
        const fwd = B.x >= A.x ? IN.RIGHT : IN.LEFT, back = fwd === IN.RIGHT ? IN.LEFT : IN.RIGHT, dir = d === 'F' ? fwd : d === 'B' ? back : d;
        wide(() => (A.x + B.x) / 2, -150, 1.25, 1, A.mv === fin ? 0 : dir | (i % 3 === 0 ? bit : 0));
        if (A.mv === fin && t0 < 0) t0 = A.mf;
        if (t0 >= 0) { if (A.mv !== fin) break; if ([5, 10, 16, 22, 28, 34, 40, 46].includes(A.mf) && !GAME.G.M.hitstop) shot(C[fin].name + ' ' + A.mf); }
      }
    }
  `,
  emsHud: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(520); free(); GAME.run(20); HUD.ann.length = 0; shot('sem furacão'); let E = plant(A, B, 60, 2); GAME.run(40); shot('nível 2'); emsSetLevel(GAME.G.M, A, B, E, 5); GAME.run(40); HUD.ann.length = 0; shot('cheio');
    E.x = 780; A.x = -300; B.x = -160; GAME.run(30); shot('fora da tela');
    GAME.reset('${foe}', 'emiscero', 'storm'); const [P, Q] = GAME.G.M.fighters; P.x = -260; Q.x = 260; GAME.run(14); plant(Q, P, 0, 3); GAME.run(40); HUD.ann.length = 0; shot('lado direito');
  `,
  emsSupremo: (foe = 'tide', canto = '0', stage = 'storm', gl = '1') => `${RESET(foe, stage)}
    let [A, B] = reset(200); const c = ${canto}; if (c) { B.x = c * (ARENA.half - 90); A.x = B.x - c * 150; A.face = c; B.face = -c; GAME.run(2); }
    const g0 = MatrixView.gl; if (!${gl}) MatrixView.gl = false;
    if (${gl}) plant(A, B, -60, 3);
    A.meter = 100; const step = (n, b = 0) => { for (let i = 0; i < n; i++) { GAME.run(1, b); Present.camera(GAME.G, 1 / 60); Camera.update(Display.view, GAME.G.M); HUD.ann.length = 0; } };
    free(); step(1, IN.SUPER); step(16); shot('supremo: chama');
    let k = 0; while (!GAME.G.M.cine && k++ < 120) step(1);
    for (const f of [14, 26, 38, 50, 62, 76, 90, 116, 141, 146, 156, 170, 184, 194, 212, 226, 240]) { while (GAME.G.M.cine && GAME.G.M.cine.f < f) step(1); shot('cinemática ' + f); }
    step(40); shot('depois'); MatrixView.gl = g0;
  `,
  // o mesmo jogo sem WebGL: tudo tem de continuar legível em traço
  emsSemWebgl: (foe = 'tide') => `${RESET(foe)}
    const g0 = MatrixView.gl; MatrixView.gl = false; let [A, B] = reset(520); plant(A, B, 60, 3); wide(20, -170, 1, 30); shot('furacão nível 3');
    [A, B] = reset(170); plant(A, B, 150, 5); wide(80, -180, 1, 20); mv(A, 'HB'); wide(80, -180, 1, 40); shot('volta');
    [A, B] = reset(260); plant(A, B, -40, 4); wide(0, -170, 1, 20); mv(A, 'HD'); wide(0, -170, 1, 26); shot('soltar'); [A, B] = reset(330); plant(A, B, -40, 3); wide(0, -180, 1, 20); mv(A, 'SU'); wide(0, -180, 1, 18); shot('tromba'); MatrixView.gl = g0;
  `,
  emsSelecao: () => `GAME.screen('select', { mode: 'cpu' }); GAME.frames(60); SelectScreen.cursor[0] = ROSTER_ORDER.indexOf('emiscero'); GAME.frames(170); shot('seleção: ' + CHARS.emiscero.name);`,
  // silhueta: ao lado de vizinhos do elenco, longe
  emsSilhueta: () => `
    for (const f of ['tide', 'ronin', 'destiny']) { GAME.reset('emiscero', f, 'storm'); const [A, B] = GAME.G.M.fighters; A.x = -110; B.x = 110; GAME.run(30); HUD.ann.length = 0; Camera.over = { x: 0, y: -110, z: 0.42, w: 1 }; GAME.run(4); shot('com ' + f + ' (30%)'); }`,
  // custo do 3D na placa de verdade: média de ms por quadro e chamadas de desenho
  emsCusto: (foe = 'tide') => `${RESET(foe)}
    const out = []; const run = (label, prep, n = 90) => { prep(); let ms = 0, calls = 0; for (let i = 0; i < n; i++) { GAME.run(1); GAME.render(1); ms += MatrixView.costT || 0; calls = Math.max(calls, MatrixView.renderer ? MatrixView.renderer.info.render.calls : 0); } out.push(label + ' ' + (ms / n).toFixed(2) + ' ms, ' + calls + ' chamadas por passada'); };
    run('nível 5', () => { const [A, B] = reset(400); plant(A, B, 60, 5); });
    run('volta', () => { const [A, B] = reset(170); plant(A, B, 150, 5); GAME.run(20); mv(A, 'HB'); }, 70);
    run('espelho', () => { GAME.reset('emiscero', 'emiscero', 'storm'); const [A, B] = GAME.G.M.fighters; GAME.run(14); plant(A, B, -80, 5); plant(B, A, 120, 5); });
    run('supremo', () => { const [A, B] = reset(200); A.meter = 100; GAME.run(1, IN.SUPER); let k = 0; while (!GAME.G.M.cine && k++ < 90) GAME.run(1); }, 200);
    console.error('CUSTO ' + out.join(' | ')); shot('custo');
  `,
};
