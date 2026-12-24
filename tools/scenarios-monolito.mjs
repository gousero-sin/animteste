// Cenários de captura do Monge Feiticeiro da Gravidade (monolito, variante feiticeira do monk):
//   node tools/shot.mjs monolito         guarda, andar, corrida, pulo, golpes de base
//   node tools/shot.mjs monolito2        especiais, ↓/← pesado e os especiais no ar
//   node tools/shot.mjs monolitoMec      PESO E LEVEZA: LEVE, PESADO, a QUEDA, as lajes (sobe, paira, cai, chão) e o poço
//   node tools/shot.mjs monolitoX        o supremo O Monólito, quadro a quadro
//   node tools/shot.mjs monolitoCombos   os dez combos fluidos, um quadro de cada
//   node tools/shot.mjs monolitoFluido:<combo>:<passo>   um combo fluido em filme (ex.: monolitoFluido:LCU:4)
//   node tools/shot.mjs monolitoFilme:<golpe>:<passo>:<dist>   um golpe em filme, de perto
//   node tools/shot.mjs monolitoParado   120 quadros parado (respiração, pedra da palma, seixos, gestos)
//   node tools/shot.mjs monolitoLado     o original (monk) e a variante lado a lado
//   node tools/shot.mjs monolitoPerto    de perto: mala de pedra, contas-mestras, talismãs, sinete, selo
//   node tools/shot.mjs monolitoLutas    IA contra tide, koi e kane
const base = `
  const C = CHARS.monolito.moves;
  const reset = (dist, b = 'tide', st = 'temple') => {
    GAME.reset('monolito', b, st);
    const [A, B] = GAME.G.M.fighters;
    A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1;
    GAME.run(14); HUD.ann.length = 0;
    return [A, B];
  };
  const peso = (A, B, pol, t = 600) => { const M = GAME.G.M; mltMark(M, A, B, pol, t, 'captura'); };
  const perto = (A, z = 2.05, n = 1, bits = 0) => {
    for (let i = 0; i < n; i++) {
      Camera.over = { x: A.x + A.face * 8, y: A.y - 104, z, w: 1 };
      GAME.run(1, typeof bits === 'function' ? bits(i) : bits);
    }
  };
`;
const DIRS = `{ '': 0, F: IN.RIGHT, B: IN.LEFT, U: IN.UP, D: IN.DOWN }`;

export default {
  monolito: base + `
    let [A, B] = reset(380);
    GAME.run(40); shot('guarda: a pedra flutua sobre a palma, a outra mão em mudra');
    GAME.run(18, IN.RIGHT); shot('andando');
    [A, B] = reset(560); GAME.run(1, IN.RIGHT); GAME.run(2); GAME.run(1, IN.RIGHT); GAME.run(16, IN.RIGHT); shot('correndo');
    [A, B] = reset(340); GAME.run(1, IN.UP); GAME.run(8); shot('pulo: sobe com a palma no alto');
    GAME.run(10); shot('pulo: ápice');
    GAME.run(12); shot('pulo: cai');
    const golpe = (bits, n, nome, dist = 150) => { [A, B] = reset(dist); GAME.run(1, bits); GAME.run(n); shot(nome); };
    golpe(IN.LIGHT, 5, 'leve: ' + C.L1.name);
    golpe(IN.HEAVY, 12, 'pesado: ' + C.H.name);
    golpe(IN.HEAVY | IN.RIGHT, 14, '→ pesado: ' + C.HF.name, 220);
    golpe(IN.HEAVY | IN.UP, 11, '↑ pesado: ' + C.HU.name);
    golpe(IN.KICK, 7, 'chute: ' + C.K.name);
    golpe(IN.KICK | IN.DOWN, 9, '↓ chute: ' + C.KD.name);
  `,

  monolito2: base + `
    let A, B;
    const esp = (bits, n, nome, dist = 240) => { [A, B] = reset(dist); GAME.run(1, bits); GAME.run(n); shot(nome); };
    esp(IN.SPECIAL, 26, C.SN.name + ' (a laje sobe)', 340);
    [A, B] = reset(340); GAME.run(1, IN.SPECIAL); GAME.run(60); shot(C.SN.name + ' (a laje paira)');
    esp(IN.SPECIAL | IN.RIGHT, 70, C.SF.name, 420);
    esp(IN.SPECIAL | IN.DOWN, 18, C.SD.name + ' (o aviso)', 280);
    [A, B] = reset(280); GAME.run(1, IN.SPECIAL | IN.DOWN); GAME.run(25); shot(C.SD.name + ' (a coluna desce)');
    esp(IN.SPECIAL | IN.LEFT, 24, C.SB.name, 150);
    esp(IN.HEAVY | IN.DOWN, 24, '↓ pesado: ' + C.HD.name, 260);
    esp(IN.HEAVY | IN.LEFT, 26, '← pesado: ' + C.HB.name, 90);
    [A, B] = reset(170); GAME.run(1, 0, IN.UP); GAME.run(10); GAME.run(1, IN.SPECIAL | IN.UP); GAME.run(8); shot('antiaéreo: ' + C.SU.name);
    [A, B] = reset(300); GAME.run(1, IN.UP | IN.RIGHT); GAME.run(12); GAME.run(1, IN.SPECIAL); GAME.run(14); shot('no ar: ' + C.JS.name);
    [A, B] = reset(260); GAME.run(1, IN.UP); GAME.run(12); GAME.run(1, IN.SPECIAL | IN.DOWN); GAME.run(9); shot('no ar ↓: ' + C.JSD.name);
  `,

  monolitoMec: base + `
    let [A, B] = reset(280);
    GAME.run(20); shot('1. sem peso marcado');
    peso(A, B, -1); GAME.run(24); shot('2. LEVE: o anel claro descola do chão, a poeira sobe');
    GAME.run(1, 0, IN.UP); GAME.run(30); shot('3. LEVE: o pulo do rival vai alto e lento (y ' + Math.round(B.y) + ')');
    [A, B] = reset(280); peso(A, B, 1); GAME.run(24); shot('4. PESADO: os anéis descem, o chão racha, 重 pesa');
    GAME.run(1, 0, IN.UP); GAME.run(12); shot('5. PESADO: o pulo é baixo (y ' + Math.round(B.y) + ')');
    [A, B] = reset(120); GAME.run(1, IN.HEAVY | IN.UP); for (let i = 0; i < 16; i++) GAME.run(1); shot('6. Palmas que Erguem: LEVE, ele sobe');
    for (let i = 0; i < 6; i++) GAME.run(1); GAME.run(1, IN.SPECIAL | IN.DOWN); GAME.run(26); shot('7. Mão que Pesa: a QUEDA');
    GAME.run(10); shot('8. cravado');
    [A, B] = reset(340); GAME.run(1, IN.SPECIAL); GAME.run(8); shot('9. laje: arrancada, sobe');
    GAME.run(40); shot('10. laje: paira (a conta falta no mala)');
    GAME.run(1, IN.HEAVY | IN.DOWN); GAME.run(8); shot('11. feitiço PESADO: a laje cai');
    GAME.run(16); shot('12. laje no chão');
    [A, B] = reset(420); GAME.run(1, IN.SPECIAL | IN.RIGHT); GAME.run(80, 0, IN.LEFT); shot('13. poço: puxa o rival');
  `,

  monolitoX: base + `
    let [A, B] = reset(220);
    B.hp = B.hpMax = 3000; A.meter = 100; GAME.run(10);
    GAME.run(1, IN.SUPER); GAME.run(16); shot('as palmas');
    for (let i = 0; i < 40; i++) { GAME.run(1); if (GAME.G.M.cine) break; }
    const G = GAME.G;
    const to = (f, nome) => {
      let k = 0;
      while (G.M.cine && G.M.cine.f < f && k++ < 400) GAME.frames(1);
      shot(nome + ' (f' + (G.M.cine ? G.M.cine.f : 'fim') + ')');
    };
    to(14, 'o rival perde o peso');
    to(40, 'as contas giram em volta dele');
    to(72, 'as lajes da prensa');
    to(90, 'a terceira laje');
    to(112, 'as mãos no chão: o monólito nasce');
    to(128, 'o monólito de pé');
    to(150, 'o monólito voa');
    to(182, 'paira sobre o rival; a mão vira');
    to(200, 'cai');
    to(208, 'o monólito em cima');
    to(260, 'afunda; as contas voltam');
    while (G.M.cine) GAME.frames(1);
    GAME.frames(16); shot('depois (dano ' + (3000 - B.hp) + ')');
  `,

  monolitoCombos: base + `
    const D = ${DIRS};
    const roda = (dir, bit, want, quadro, rotulo, dist = 100) => {
      const [A, B] = reset(dist);
      B.hp = B.hpMax = 3000;
      let q = 0;
      for (let i = 0; i < 200; i++) {
        GAME.run(1, D[dir] | (A.mv !== want && i % 9 === 0 ? bit : 0));
        if (A.mv === want && ++q >= quadro) break;
      }
      shot(rotulo + ' (' + (C[want] ? C[want].name : want) + ')');
    };
    roda('', IN.LIGHT, 'LC', 26, '1. LC');
    roda('F', IN.LIGHT, 'LCF', 30, '2. LCF');
    roda('D', IN.LIGHT, 'LCD', 22, '3. LCD');
    roda('U', IN.LIGHT, 'LCU', 30, '4. LCU');
    roda('B', IN.LIGHT, 'LCB', 15, '5. LCB');
    roda('', IN.KICK, 'KC', 34, '6. KC');
    roda('F', IN.KICK, 'KCF', 20, '7. KCF');
    roda('D', IN.KICK, 'KCD', 22, '8. KCD');
    roda('U', IN.KICK, 'KCU', 24, '9. KCU');
    roda('B', IN.KICK, 'KCB', 18, '10. KCB');
  `,

  monolitoFluido: (want = 'LC', passo = '4', foe = 'tide') => base + `
    const D = ${DIRS};
    const want = '${want}', dir = want.length > 2 ? want[2] : '', bit = want[0] === 'L' ? IN.LIGHT : IN.KICK;
    const [A, B] = reset(100, '${foe}');
    B.hp = B.hpMax = 3000;
    let fim = 0;
    for (let i = 0; i < 200 && A.mv !== want; i++) GAME.run(1, D[dir] | (i % 9 === 0 ? bit : 0));
    shot(want + ' f' + A.mf + ' · ' + C[want].name);
    for (let i = 0; i < 18 && fim < 2; i++) {
      GAME.run(${Number(passo) || 4});
      if (A.mv !== want) fim++;
      shot(want + ' f' + (A.mv === want ? A.mf : 'fim') + ' · peso ' + (B.mltPeso || 0));
    }
  `,

  monolitoFilme: (id = 'SN', passo = '2', dist = '200', z = '1.3') => base + `
    const [A, B] = reset(${Number(dist) || 200});
    B.hp = B.hpMax = 3000;
    if (C['${id}'].air) { A.y = -150; A.vy = 0; A.st = 'air'; }
    startMove(GAME.G.M, A, '${id}', 0);
    for (let i = 0; i < 18; i++) {
      for (let k = 0; k < ${Number(passo) || 2}; k++) { Camera.over = { x: (A.x + B.x) / 2, y: -140, z: ${Number(z) || 1.3}, w: 1 }; GAME.run(1); }
      shot('${id} f' + (A.mv === '${id}' ? A.mf : '-') + ' · ' + C['${id}'].name);
    }
  `,

  // o filme de locomoção (como o filme genérico), com a Iara de rival: andar, pulo (com pulo duplo) e KO
  monolitoMov: (what = 'andar', every = '4') => `
    GAME.reset('monolito', 'tide', 'temple');
    const [A, B] = GAME.G.M.fighters; A.x = -60; B.x = ${what === 'andar' ? 420 : 60}; GAME.run(20); HUD.ann.length = 0;
    const E = ${Number(every)};
    const roll = (n, f, label) => { for (let i = 0; i < n; i++) { GAME.run(1, f(i)); if (i % E === 0) shot(label + ' ' + i); } };
    if ('${what}' === 'andar') roll(48, () => IN.RIGHT, 'andar');
    if ('${what}' === 'pulo') roll(64, i => (i === 0 || i === 18 || i === 34 ? IN.UP : 0), 'pulos');
    if ('${what}' === 'ko') { A.hp = 20; GAME.run(1, 0, IN.HEAVY | IN.LEFT); roll(72, () => 0, 'ko'); }
  `,

  monolitoParado: base + `
    let [A] = reset(420);
    for (let i = 0; i < 12; i++) { perto(A, 1.8, 10); shot('parado ' + (i + 1) * 10); }
  `,

  // o original e a variante lado a lado: o mesmo monge em outra disciplina
  monolitoLado: `
    GAME.reset('monk', 'monolito', 'temple');
    const [A, B] = GAME.G.M.fighters; A.x = -95; B.x = 95; A.face = 1; B.face = -1;
    GAME.run(40); HUD.ann.length = 0;
    for (let i = 0; i < 3; i++) { Camera.over = { x: 0, y: -110, z: 1.75, w: 1 }; GAME.run(1); }
    shot('Monge da Gravidade (esquerda) e Monge Feiticeiro da Gravidade (direita)');
    for (let i = 0; i < 3; i++) { Camera.over = { x: 0, y: -110, z: 1.0, w: 1 }; GAME.run(1); }
    shot('na escala do jogo');
  `,

  monolitoPerto: base + `
    let [A] = reset(380);
    perto(A, 2.3, 50); shot('guarda: mala de pedra, contas-mestras, talismãs, pedra da palma');
    [A] = reset(380); A.face = -1; perto(A, 2.3, 30); shot('o selo 垂 no anel, nas costas'); A.face = 1;
    [A] = reset(380); perto(A, 2.1, 1, IN.SPECIAL); perto(A, 2.1, 12); shot('a conta-mestra atirada');
    [A] = reset(380); perto(A, 2.0, 1, IN.SPECIAL); perto(A, 2.0, 60); shot('a laje no ar e a conta que falta');
  `,

  monolitoLutas: `
    for (const b of ['tide', 'koi', 'kane']) {
      GAME.start({ p1: 'monolito', p2: b, stage: 'temple', cpu: ['aggressive', 'chaotic'], skipIntro: true, seed: b.length * 7 + 3 });
      GAME.G.M.fighters[0].meter = 100;
      for (let k = 0; k < 2; k++) {
        GAME.frames(300);
        const O = GAME.G.M.fighters[1];
        shot('monólito x ' + b + ' t' + (k + 1) + ' · peso ' + (O.mltPeso || 0));
      }
    }
  `,
  // medida (sem captura útil): onde a câmera e o corpo do rival estão no Pêndulo, quadro a quadro (console.error)
  monolitoMedeKCB: base + `
    const [A, B] = reset(100, 'tide');
    B.hp = B.hpMax = 3000;
    for (let i = 0; i < 200 && A.mv !== 'KCB'; i++) GAME.run(1, IN.LEFT | (i % 9 === 0 ? IN.KICK : 0));
    const view = Display.view, v = GAME.G.views[1];
    for (let i = 0; i < 24 && A.mv === 'KCB'; i++) {
      const c = Camera.snap(view, 1), top = c.y - view.h / 2 / c.s, S = v.S;
      const sy = p => p ? ((p[1] - top) * c.s / view.h * 100).toFixed(1) + '%' : '-';
      const num = Object.entries(v).filter(([k, x]) => typeof x === 'number' && Math.abs(x) > 0.01).map(([k, x]) => k + '=' + x.toFixed(2)).join(' ');
      console.error('MEDE f' + A.mf + ' y ' + B.y.toFixed(0) + ' camTop ' + top.toFixed(0) + ' s ' + c.s.toFixed(2) + ' head ' + sy(S.head) + ' fF ' + sy(S.fF) + ' fB ' + sy(S.fB) + ' hip ' + sy(S.hip) + ' | ' + num);
      GAME.run(1);
    }
    shot('fim');
  `,
};
