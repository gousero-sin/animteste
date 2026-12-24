// Capturas do Monge Feiticeiro da Névoa (cerracao, variante feiticeira do Monge da Névoa, motor 4.5):
//   node tools/shot.mjs crrVitrine   out/magos/cerracao/vitrine.png --cols 3     vitrine no templo (a casa dele)
//   node tools/shot.mjs crrBase      out/magos/cerracao/base.png --cols 4        locomoção e golpes de base
//   node tools/shot.mjs crrEspeciais out/magos/cerracao/especiais.png --cols 4   especiais, Incensar, a Mão que Puxa, aéreos
//   node tools/shot.mjs crrNevoa     out/magos/cerracao/nevoa.png --cols 4       o Banco de Névoa: bancos, Perdido, Desfazer
//   node tools/shot.mjs crrX         out/magos/cerracao/supremo.png --cols 4     Cerração Total, quadro a quadro
//   node tools/shot.mjs crrFluido:<combo> out/magos/cerracao/combo-<combo>.png   um combo fluido, do primeiro golpe ao fim
//   node tools/shot.mjs crrParado    out/magos/cerracao/parado.png --cols 4      120 quadros parado (a cada 10)
//   node tools/shot.mjs crrPerto     out/magos/cerracao/perto.png --cols 3       de perto: templo claro, palco escuro, 30%
const base = `
  const C = CHARS.cerracao.moves;
  const reset = (dist, b = 'tide', st = 'temple') => { GAME.reset('cerracao', b, st); const [A, B] = GAME.G.M.fighters; A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1; GAME.run(14); HUD.ann.length = 0; return [A, B]; };
  const nevoa = (A, x, d = 70, w = 140) => crrAddFog(GAME.G.M, A, x, d, w, 'captura');
  const perto = (A, z = 2.2, n = 1, bits = 0, dy = 110) => { for (let i = 0; i < n; i++) { Camera.over = { x: A.x + A.face * 30, y: A.y - dy, z, w: 1 }; GAME.run(1, typeof bits === 'function' ? bits(i) : bits); } };
`;
const FIRST = `{ LC: ['L1', IN.LIGHT, 0], LCF: ['LF', IN.LIGHT, IN.RIGHT], LCD: ['LD', IN.LIGHT, IN.DOWN], LCU: ['LU', IN.LIGHT, IN.UP], LCB: ['LB', IN.LIGHT, IN.LEFT], KC: ['K', IN.KICK, 0], KCF: ['KF', IN.KICK, IN.RIGHT], KCD: ['KD', IN.KICK, IN.DOWN], KCU: ['KU', IN.KICK, IN.UP], KCB: ['KB', IN.KICK, IN.LEFT] }`;

export default {
  // vitrine na casa dele (o templo), como a da Iara e do Koi
  crrVitrine: base + `
    let [A, B] = reset(380);
    perto(A, 2.3, 40, 0, 105); shot('guarda: o turíbulo fumegando');
    perto(A, 2.3, 10, IN.RIGHT, 105); shot('andando');
    [A, B] = reset(200); perto(A, 2.3, 1, IN.LIGHT, 105); perto(A, 2.3, 4, 0, 105); shot(C.L1.name);
    [A, B] = reset(220); perto(A, 2.0, 1, IN.HEAVY, 105); perto(A, 2.0, 11, 0, 105); shot(C.H.name);
    [A, B] = reset(260); nevoa(A, 130, 80, 150); perto(A, 1.6, 1, IN.SPECIAL, 105); perto(A, 1.6, 30, 0, 105); shot(C.SN.name + ' (do banco)');
    [A, B] = reset(200); perto(A, 2.0, 1, IN.KICK, 105); perto(A, 2.0, 7, 0, 105); shot(C.K.name);
  `,
  crrBase: base + `
    let [A, B] = reset(380);
    GAME.run(40); shot('guarda: o S, o turíbulo na corrente');
    GAME.run(14, IN.RIGHT); shot('andando');
    [A, B] = reset(600); GAME.run(1, IN.RIGHT); GAME.run(2); GAME.run(1, IN.RIGHT); GAME.run(16, IN.RIGHT); shot('correndo: ' + A.st);
    [A, B] = reset(340); GAME.run(1, IN.UP); GAME.run(7); shot('pulo: subindo');
    GAME.run(9); shot('pulo: ápice');
    GAME.run(9); shot('pulo: caindo');
    const golpe = (bits, n, nome, dist = 170) => { [A, B] = reset(dist); GAME.run(1, bits); GAME.run(n); shot(nome); };
    golpe(IN.LIGHT, 4, 'leve: ' + C.L1.name);
    [A, B] = reset(170); GAME.run(1, IN.LIGHT); GAME.run(7); GAME.run(1, IN.LIGHT); GAME.run(5); shot('leve › leve: ' + C.L2.name);
    golpe(IN.HEAVY, 11, 'pesado: ' + C.H.name);
    golpe(IN.HEAVY | IN.RIGHT, 12, '→ pesado: ' + C.HF.name, 260);
    golpe(IN.HEAVY | IN.UP, 9, '↑ pesado: ' + C.HU.name);
    golpe(IN.KICK, 7, 'chute: ' + C.K.name);
    golpe(IN.KICK | IN.DOWN, 8, '↓ chute: ' + C.KD.name);
    golpe(IN.LIGHT | IN.RIGHT, 7, '→ leve: ' + C.LF.name);
    golpe(IN.KICK | IN.LEFT, 10, '← chute: ' + C.KB.name);
    [A, B] = reset(130); GAME.run(1, 0, IN.HEAVY); GAME.run(16); shot('apanhando');
  `,
  crrEspeciais: base + `
    let A, B;
    const esp = (bits, n, nome, dist = 240, fog) => { [A, B] = reset(dist); if (fog) nevoa(A, fog[0], fog[1], fog[2]); GAME.run(1, bits); GAME.run(n); shot(nome); };
    esp(IN.SPECIAL, 12, C.SN.name + ': o selo (sem névoa)', 300);
    esp(IN.SPECIAL, 28, C.SN.name + ': do turíbulo', 300);
    esp(IN.SPECIAL, 28, C.SN.name + ': do banco, nas costas', 300, [150, 80, 140]);
    esp(IN.SPECIAL | IN.RIGHT, 22, C.SF.name, 420, [40, 70, 120]);
    esp(IN.SPECIAL | IN.DOWN, 13, C.SD.name, 420);
    esp(IN.SPECIAL | IN.DOWN, 40, C.SD.name + ': o banco', 420);
    esp(IN.SPECIAL | IN.UP, 9, C.SU.name, 140, [70, 60, 100]);
    [A, B] = reset(300); nevoa(A, -150, 70, 120); nevoa(A, 150, 70, 120); GAME.run(20); GAME.run(1, IN.SPECIAL | IN.LEFT); GAME.run(6); shot(C.SB.name + ': desfeito');
    GAME.run(10); shot(C.SB.name + ': nas costas');
    esp(IN.HEAVY | IN.DOWN, 14, C.HD.name + ' (o turíbulo roda)', 300);
    esp(IN.HEAVY | IN.DOWN, 21, C.HD.name + ' (o estouro)', 160);
    esp(IN.HEAVY | IN.LEFT, 11, C.HB.name + ' (a mão)', 240, [120, 70, 120]);
    [A, B] = reset(240); GAME.run(1, IN.UP | IN.RIGHT); GAME.run(9); GAME.run(1, IN.SPECIAL); GAME.run(12); shot('no ar: ' + C.JS.name);
    [A, B] = reset(240); GAME.run(1, IN.UP); GAME.run(10); GAME.run(1, IN.SPECIAL | IN.DOWN); GAME.run(8); shot('no ar ↓: ' + C.JSD.name);
    [A, B] = reset(200); GAME.run(1, IN.UP); GAME.run(10); GAME.run(1, IN.HEAVY | IN.DOWN); GAME.run(11); shot('no ar ↓: ' + C.JHD.name);
  `,
  // o Banco de Névoa passo a passo, com o HUD
  crrNevoa: base + `
    let [A, B] = reset(420);
    GAME.run(1, IN.SPECIAL | IN.DOWN); GAME.run(13); shot('Exalar: a névoa rola');
    GAME.run(30); shot('o banco no palco (' + A.crrBanks.length + ')');
    GAME.run(1, IN.HEAVY | IN.DOWN); GAME.run(30); shot('Incensar: o segundo banco');
    [A, B] = reset(300); nevoa(A, B.x, 90, 160); GAME.run(20); shot('rival no banco: PERDIDO = ' + (A.crrFoeLost > 0));
    nevoa(A, A.x, 70, 120); GAME.run(4); GAME.run(1, IN.SPECIAL | IN.LEFT); GAME.run(15); shot('Desfazer: nas costas do perdido');
    GAME.run(1, IN.HEAVY); GAME.run(11); shot('pelas costas: sem defesa');
    [A, B] = reset(300); nevoa(A, 60, 90, 200); GAME.run(10); GAME.run(1, 0, IN.SPECIAL); GAME.run(20); shot('vento e fogo dispersam (tide atira): ' + Math.round(A.crrBanks.length ? A.crrBanks[0].d : 0));
    [A, B] = reset(520, 'kane'); nevoa(A, -260, 80, 120); nevoa(A, 0, 60, 120); nevoa(A, 260, 90, 120); GAME.run(30); shot('três bancos (HUD)');
    [A, B] = reset(300, 'koi', 'lava'); nevoa(A, 150, 90, 180); GAME.run(30); shot('palco escuro: o banco e o perdido');
  `,
  crrX: base + `
    let [A, B] = reset(220); A.meter = 100; nevoa(A, -200, 80, 120); nevoa(A, 200, 80, 120);
    GAME.run(1, IN.SUPER); GAME.run(16); shot('supremo: ' + C.X.name + ' (o turíbulo em roda)');
    let k = 0; while (!GAME.G.M.cine && k++ < 120) GAME.run(1);
    for (const f of [24, 50, 76, 100, 132, 160, 186, 200, 226, 236, 244, 250, 262, 290]) { while (GAME.G.M.cine && GAME.G.M.cine.f < f) GAME.run(1); shot('Cerração Total ' + f); }
  `,
  crrFluido: (id = 'LC') => base + `
    const FIRST = ${FIRST};
    const [first, bit, dir] = FIRST['${id}'];
    let [A, B] = reset(100);
    let n = 0, i = 0;
    while (i < 200 && n < 8) {
      const fwd = B.x >= A.x ? IN.RIGHT : IN.LEFT, back = fwd === IN.RIGHT ? IN.LEFT : IN.RIGHT;
      const d = dir === IN.RIGHT ? fwd : dir === IN.LEFT ? back : dir;
      Camera.over = { x: (A.x + B.x) / 2, y: Math.min(A.y, B.y) - 110, z: 1.7, w: 1 };
      GAME.run(1, (i % 9 === 0 && i < 40 ? bit : 0) | (i < 40 ? d : 0));
      i++;
      if (A.mv === '${id}' && A.mf % 6 === 2) { shot(C['${id}'].name + ' ' + A.mf); n++; }
    }
  `,
  crrParado: base + `
    let [A, B] = reset(420);
    for (let i = 0; i < 120; i++) { Camera.over = { x: A.x + 30, y: -110, z: 2.2, w: 1 }; GAME.run(1); if (i % 10 === 0) shot('parado ' + i); }
  `,
  crrPerto: base + `
    let [A, B] = reset(420);
    perto(A, 2.6, 40); shot('templo: de perto');
    [A, B] = reset(420); perto(A, 2.6, 1, IN.SPECIAL | IN.DOWN); perto(A, 2.6, 10); shot('as marcas acesas (conjurando)');
    [A, B] = reset(420, 'tide', 'lava'); perto(A, 2.6, 40); shot('palco escuro');
    [A, B] = reset(420, 'tide', 'lava'); nevoa(A, A.x, 90, 160); perto(A, 1.6, 30); shot('palco escuro: dentro do banco');
    [A, B] = reset(420); nevoa(A, A.x, 90, 160); perto(A, 1.6, 30); shot('templo: dentro do banco');
    [A, B] = reset(420); Camera.over = { x: 0, y: -110, z: 0.6, w: 1 }; GAME.run(30); shot('30%: a silhueta');
  `,
  // as criaturas de névoa de perto (a mão, a serpente, a garça), sem o rival na frente
  crrBichos: base + `
    const cam = (x, y, z) => { Camera.over = { x, y, z, w: 1 }; };
    let [A, B] = reset(360, 'kane'); nevoa(A, B.x, 80, 140);
    GAME.run(1, IN.SPECIAL); for (let i = 0; i < 27; i++) { cam(B.x, -110, 1.8); GAME.run(1); } shot('a mão sobe nas costas');
    GAME.run(3); cam(B.x, -110, 1.8); GAME.run(1); shot('a mão agarra');
    [A, B] = reset(360, 'kane'); GAME.run(1, IN.SPECIAL); for (let i = 0; i < 20; i++) { cam(B.x, -110, 1.8); GAME.run(1); } shot('a mão do turíbulo (sem névoa)');
    [A, B] = reset(700, 'kane'); nevoa(A, 0, 70, 160);
    const snake = () => GAME.G.M.projectiles.find(P => P.type === 'crrSerpent');
    GAME.run(1, IN.SPECIAL | IN.RIGHT); for (let i = 0; i < 16; i++) { const P = snake(); cam(P ? P.x : A.x + 200, -60, 1.8); GAME.run(1); } shot('a serpente sai da névoa');
    for (let i = 0; i < 6; i++) { const P = snake(); cam(P ? P.x : A.x + 200, -60, 1.8); GAME.run(1); } shot('a serpente corre');
    [A, B] = reset(420, 'kane'); GAME.run(1, IN.UP | IN.RIGHT); GAME.run(9); GAME.run(1, IN.SPECIAL); for (let i = 0; i < 12; i++) { cam(A.x + 100, -170, 1.8); GAME.run(1); } shot('a garça mergulha');
    [A, B] = reset(160, 'kane'); nevoa(A, B.x, 80, 140); GAME.run(1, IN.SPECIAL | IN.UP); for (let i = 0; i < 12; i++) { cam(B.x, -200, 1.4); GAME.run(1); } shot('a garça sobe do banco');
  `,
  // filmes de movimento (como o filme: do tools/scenarios.mjs, mas com o rival da regra: kane)
  crrFilme: (what = 'andar', every = '4') => `
    GAME.reset('cerracao', 'kane', 'temple');
    const [A, B] = GAME.G.M.fighters; A.x = -60; B.x = ${what === 'andar' ? 420 : 60}; GAME.run(20); HUD.ann.length = 0;
    const E = ${Number(every)};
    const roll = (n, f, label) => { for (let i = 0; i < n; i++) { GAME.run(1, f(i)); if (i % E === 0) shot(label + ' ' + i); } };
    if ('${what}' === 'andar') roll(48, () => IN.RIGHT, 'andar');
    if ('${what}' === 'pulo') roll(64, i => (i === 0 || i === 18 ? IN.UP : 0), 'pulo e pulo duplo');
    if ('${what}' === 'ko') { A.hp = 20; GAME.run(1, 0, IN.HEAVY | IN.LEFT); roll(72, () => 0, 'ko'); }
  `,
  // as reações do rival às criaturas (agarrado, apertado, tornozelos presos), paradas para olhar a pose
  crrReacoes: base + `
    for (const foe of ['tide', 'kane']) for (const an of ['crrSeized', 'crrCoiled', 'crrAnkles', 'hitMid']) {
      let [A, B] = reset(260, foe);
      for (let i = 0; i < 12; i++) { B.st = 'hitstun'; B.stunT = 99; B.sf = 1; if (B.anim !== an) { B.anim = an; B.af = 0; } Camera.over = { x: B.x, y: -110, z: 2, w: 1 }; GAME.run(1); }
      shot(foe + ' ' + an);
    }
  `,
};
