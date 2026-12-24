// Cenários de captura de Micélia, a Rainha do Micélio (id micelia; motor 5.0; docs/fenomenos/ficha-micelia.md).
// uso: node tools/shot.mjs miceliaPerto out/fenomenos/micelia/perto.png --cols 3 --scale 1 --motor 5
const RESET = (foe = 'tide', stage = 'ocean') => `
  const reset = (dist, b = '${foe}', st = '${stage}') => { GAME.reset('micelia', b, st); const [A, B] = GAME.G.M.fighters; A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1; GAME.run(14); HUD.ann.length = 0; return [A, B]; };
  const near = (A, z = 2.3, n = 1, bits = 0, dy = 105, dx = 40) => { for (let i = 0; i < n; i++) { Camera.over = { x: A.x + A.face * dx, y: A.y - dy, z, w: 1 }; GAME.run(1, typeof bits === 'function' ? bits(i) : bits); } };
  const free = () => { Camera.over = null; };
  const colony = (F, xs, n = 220) => { for (const x of xs) mclPlant(GAME.G.M, F, x, 5, 'teste'); for (let i = 0; i < n; i++) GAME.run(1); };
`;
const FIRST = `const FIRST = { LC: [IN.LIGHT, 0], LCF: [IN.LIGHT, 'F'], LCD: [IN.LIGHT, IN.DOWN], LCU: [IN.LIGHT, IN.UP], LCB: [IN.LIGHT, 'B'], KC: [IN.KICK, 0], KCF: [IN.KICK, 'F'], KCD: [IN.KICK, IN.DOWN], KCU: [IN.KICK, IN.UP], KCB: [IN.KICK, 'B'] };`;

export default {
  // de muito perto: rosto, chapéu, véu, vestido, pés
  miceliaPerto: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(460); near(A, 2.15, 40, 0, 88, 10); shot('guarda');
    near(A, 2.15, 9, IN.RIGHT, 88, 10); shot('andando');
    near(A, 2.15, 10, IN.LEFT, 88, 10); shot('recuando');
    [A, B] = reset(460); A.face = -1; near(A, 2.15, 30, 0, 88, 10); shot('virada');
    [A, B] = reset(300); startMove(GAME.G.M, A, 'H', 0); near(A, 2.1, 12, 0, 88); shot('Orelha-de-Pau');
    [A, B] = reset(300); startMove(GAME.G.M, A, 'HB', 0); near(A, 2.1, 14, 0, 88); shot('Chapéu Aberto');
  `,
  // o tapete em cinco idades e o Estouro: focos, foco marcado, aviso, explosão, Marcas
  miceliaTapete: (foe = 'tide', stage = 'ocean') => `${RESET(foe, stage)}
    let [A, B] = reset(520);
    const wide = (n = 1, bits = 0) => { for (let i = 0; i < n; i++) { Camera.over = { x: 40, y: -130, z: 1.35, w: 1 }; GAME.run(1, bits); } };
    mclPlant(GAME.G.M, A, -60, 5, 'teste'); mclPlant(GAME.G.M, A, 250, 5, 'teste'); wide(20); shot('recém-plantado');
    wide(200); shot('220 quadros'); wide(260); shot('480 quadros');
    startMove(GAME.G.M, A, 'SB', 0); wide(40); shot('Alimentar');
    wide(60); A.mclMk = [500, 400, 300]; startMove(GAME.G.M, A, 'SD', 0); wide(14); shot('aviso 6'); wide(12); shot('aviso 18');
    wide(5); shot('Estouro'); wide(6); shot('Estouro +6'); wide(30); shot('depois');
  `,
  // os golpes da mecânica no quadro que conta
  miceliaEspeciais: (foe = 'tide') => `${RESET(foe)}
    const run = (mv, n, label, dist = 260, z = 1.7) => { const [A, B] = reset(dist); if (mv === 'SU~C') colony(A, [A.x + 58], 200); startMove(GAME.G.M, A, mv, 0); for (let i = 0; i < n; i++) { Camera.over = { x: A.x + 110, y: -120, z, w: 1 }; GAME.run(1); } shot(label); };
    run('SN', 11, 'Semear'); run('SF', 24, 'Fio (correndo)', 380, 1.4); run('SF', 31, 'Fio (broto)', 380, 1.4); run('SU', 12, 'Estipe'); run('SU~C', 12, 'Estipe alta', 260, 1.3);
    run('SB', 14, 'Alimentar'); run('HD', 14, 'Rede de Hifas'); run('HB', 13, 'Chapéu Aberto');
    for (const [mv, n] of [['JS', 22], ['JSD', 10]]) { const [A, B] = reset(320); GAME.run(1, IN.UP | IN.RIGHT); GAME.run(18, 0); startMove(GAME.G.M, A, mv, 0); for (let i = 0; i < n; i++) { Camera.over = { x: A.x + 60, y: A.y - 90, z: 1.6, w: 1 }; GAME.run(1); } shot(mv); }
  `,
  // o supremo em doze quadros (câmera da cena)
  miceliaSupremo: (foe = 'tide', stage = 'ocean') => `${RESET(foe, stage)}
    const [A, B] = reset(240); free(); A.meter = 100; startMove(GAME.G.M, A, 'X', 0);
    const M = GAME.G.M; let k = 0; while (!M.cine && k++ < 90) GAME.run(1);
    const at = f => { let q = 0; while (M.cine && M.cine.f < f && q++ < 400) GAME.run(1); shot('supremo ' + f); };
    [14, 24, 44, 62, 78, 92, 106, 126, 162, 184, 194, 212].forEach(at);
  `,
  // um combo quadro a quadro: miceliaCombo:LC
  miceliaCombo: (id = 'LC', foe = 'tide') => `${RESET(foe)}${FIRST}
    const [A, B] = reset(150); const mv = MOVES.micelia['${id}'], n = mv.s + mv.a + mv.r, step = Math.max(3, Math.floor(n / 8)); startMove(GAME.G.M, A, '${id}', 0);
    for (let i = 0; i < n && i < step * 8; i++) { Camera.over = { x: (A.x + B.x) / 2, y: -110, z: 1.7, w: 1 }; GAME.run(1); if (i % step === step - 1) shot('${id} ' + (i + 1)); }
  `,
  // parada 120 quadros: respiração, lamelas, véu
  miceliaParada: (foe = 'tide') => `${RESET(foe)}
    const [A] = reset(520); for (let i = 0; i < 4; i++) { near(A, 2, 30, 0, 92, 10); shot('parada ' + (i + 1) * 30); }
  `,
  // o HUD de perto, dos dois lados (Micélia contra Micélia: chapéus e corais)
  miceliaEspelho: () => `${RESET('micelia')}
    const [A, B] = reset(480); colony(A, [-120, 200], 1); colony(B, [120, -330], 260); A.mclMk = [500, 400, 0]; B.mclMk = [300, 0, 0];
    Camera.over = { x: 0, y: -170, z: 1.15, w: 1 }; GAME.run(2); shot('dois campos');
  `,
  // silhueta a 30% em palco claro e escuro
  miceliaSilhueta: (foe = 'tide') => `${RESET(foe)}
    for (const st of ['temple', 'caldeira', 'bambuzal', 'necropole']) { const [A] = reset(360, '${foe}', st); colony(A, [-40, 160], 240); GAME.run(20); shot(st); }
  `,
  // a entrada e a vitória
  miceliaCenas: (foe = 'tide') => `${RESET(foe)}
    const [A, B] = reset(420); const cam = () => { Camera.over = { x: A.x + 20, y: -100, z: 1.9, w: 1 }; };
    for (const an of ['intro', 'victory']) { A.st = 'idle'; playAnim(A, an); for (let i = 0; i < 130; i++) { cam(); A.anim = an; A.af = i; GAME.run(1); if ([20, 50, 84, 124].includes(i)) shot(an + ' ' + i); } }
  `,
  // um golpe quadro a quadro: miceliaGolpe:SF:4 (id e quadros entre capturas); q = altura do quadril, m = da mão da frente
  miceliaGolpe: (id = 'SF', cada = '4', dist = '240') => `${RESET('tide')}
    const [A, B] = reset(${Number(dist)}), S = () => GAME.G.views[0].S; startMove(GAME.G.M, A, '${id}', 0);
    for (let i = 1; i <= ${Number(cada)} * 8; i++) { Camera.over = { x: A.x + 70, y: -100, z: 1.9, w: 1 }; GAME.run(1); if (i % ${Number(cada)} === 0) shot('${id} ' + i + ' mf' + A.mf + ' ' + A.anim + ' q' + Math.round(S().hip[1]) + ' m' + Math.round(S().hF[1])); }
  `,
  // o mergulho quadro a quadro, do ar ao pouso
  miceliaMergulho: (foe = 'tide') => `${RESET(foe)}
    const [A] = reset(420); GAME.run(1, IN.UP | IN.RIGHT); GAME.run(20, 0); startMove(GAME.G.M, A, 'JSD', 0);
    for (let i = 1; i <= 32; i++) { Camera.over = { x: A.x + 40, y: Math.min(-90, A.y - 70), z: 1.9, w: 1 }; GAME.run(1); if (i % 4 === 0) shot('JSD ' + i + ' ' + A.st); }
  `,
};
