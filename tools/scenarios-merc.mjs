// Capturas de Azougue, o Alquimista Líquido (node tools/shot.mjs merc / merc2 / mercCarga / mercCombos10 / mercMec / mercX / mercPerto / mercClaro / mercSelecao)
const base = `
  const C = CHARS.merc.moves;
  const reset = (dist, b = 'storm', st = 'temple') => {
    GAME.reset('merc', b, st);
    const [A, B] = GAME.G.M.fighters;
    A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1;
    GAME.run(14); HUD.ann.length = 0;
    return [A, B];
  };
  const perto = (A, z = 2.2, n = 1, bits = 0) => {
    for (let i = 0; i < n; i++) {
      Camera.over = { x: A.x + A.face * 10, y: A.y - 115, z, w: 1 };
      GAME.run(1, typeof bits === 'function' ? bits(i) : bits);
    }
  };
  const holdUntilCombo = (first, stopMf, dist = 105, st = 'temple', b = 'storm') => {
    const [A, B] = reset(dist, b, st);
    const fin = { L1: 'LC', LF: 'LCF', LD: 'LCD', LU: 'LCU', LB: 'LCB', K: 'KC', KF: 'KCF', KD: 'KCD', KU: 'KCU', KB: 'KCB' }[first];
    const bit = first[0] === 'L' ? IN.LIGHT : IN.KICK;
    const d = first.length > 1 && first !== 'L1' ? first[1] : '';
    for (let i = 0; i < 200; i++) {
      const fwd = B.x >= A.x ? IN.RIGHT : IN.LEFT, back = fwd === IN.RIGHT ? IN.LEFT : IN.RIGHT;
      const dir = d === 'F' ? fwd : d === 'B' ? back : d === 'U' ? IN.UP : d === 'D' ? IN.DOWN : 0;
      GAME.run(1, dir | (i % 3 === 0 && A.mv !== fin ? bit : 0));
      if (A.mv === fin && A.mf >= stopMf) break;
    }
    return [A, B];
  };
`;

export default {
  merc: base + `
    let [A, B] = reset(340, 'storm', 'temple');
    GAME.run(36); shot('guarda em fundo claro (Templo)');
    [A, B] = reset(340, 'monk', 'necropole');
    GAME.run(36); shot('guarda em fundo escuro (Necrópole)');
    GAME.run(14, IN.RIGHT); shot('andando');
    [A, B] = reset(540); GAME.run(1, IN.RIGHT); GAME.run(2); GAME.run(1, IN.RIGHT); GAME.run(16, IN.RIGHT); shot('correndo');
    const golpe = (bits, n, nome, dist = 165) => { [A, B] = reset(dist); GAME.run(1, bits); GAME.run(n); shot(nome); };
    golpe(IN.LIGHT, 6, 'L1: ' + C.L1.name + ' (lâmina)');
    golpe(IN.HEAVY, 12, 'H: ' + C.H.name + ' (maça)');
    golpe(IN.HEAVY | IN.RIGHT, 14, 'HF: ' + C.HF.name, 220);
    golpe(IN.HEAVY | IN.UP, 11, 'HU: ' + C.HU.name + ' (agulha)');
    golpe(IN.HEAVY | IN.DOWN, 13, 'HD: ' + C.HD.name, 160);
    golpe(IN.HEAVY | IN.LEFT, 15, 'HB: ' + C.HB.name, 200);
    golpe(IN.KICK, 8, 'K: ' + C.K.name);
    golpe(IN.KICK | IN.DOWN, 9, 'KD: ' + C.KD.name);
  `,
  merc2: base + `
    let A, B;
    const esp = (bits, n, nome, dist = 260) => { [A, B] = reset(dist); GAME.run(1, bits); GAME.run(n); shot(nome); };
    esp(IN.SPECIAL, 14, 'SN: ' + C.SN.name, 340);
    esp(IN.SPECIAL | IN.RIGHT, 11, 'SF: ' + C.SF.name, 240);
    esp(IN.SPECIAL | IN.DOWN, 11, 'SD: ' + C.SD.name, 185);
    esp(IN.SPECIAL | IN.UP, 8, 'SU: ' + C.SU.name, 145);
    esp(IN.SPECIAL | IN.LEFT, 8, 'SB: ' + C.SB.name, 180);
    [A, B] = reset(260); GAME.run(1, IN.UP | IN.RIGHT); GAME.run(10); GAME.run(1, IN.SPECIAL); GAME.run(9); shot('JS: ' + C.JS.name);
    [A, B] = reset(200); GAME.run(1, IN.UP); GAME.run(12); GAME.run(1, IN.SPECIAL | IN.DOWN); GAME.run(10); shot('JSD: ' + C.JSD.name);
  `,
  mercCarga: base + `
    let [A, B] = reset(175, 'storm', 'temple');
    GAME.run(34, IN.HEAVY);
    shot('1) H carregando: Círculo Hermético + Guilhotina');

    GAME.run(18, IN.HEAVY);
    shot('2) H chargeLv=2: Guilhotina Monumental desce!');

    [A, B] = reset(215, 'monk', 'necropole');
    GAME.run(36, IN.HEAVY | IN.RIGHT);
    shot('3) HF carregando: Aríete de Cinábrio em forja');

    GAME.run(18, IN.HEAVY | IN.RIGHT);
    shot('4) HF chargeLv=2: Aríete esmagando (wb)');

    [A, B] = reset(175, 'storm', 'temple');
    GAME.run(49, IN.HEAVY | IN.DOWN); GAME.run(6);
    shot('5) HD chargeLv=2: Foice-Onda Salina (gb)');

    [A, B] = reset(380, 'monk', 'necropole');
    GAME.run(43, IN.SPECIAL); GAME.run(12);
    shot('6) SN chargeLv=2: Esfera de Homúnculo (mrcGrandGlob)');

    [A, B] = reset(240, 'storm', 'temple');
    GAME.run(1, IN.SPECIAL | IN.RIGHT); GAME.run(10);
    shot('7) SF: Lança-Agulha Multi-Facetada 260u');

    [A, B] = reset(195, 'monk', 'necropole');
    GAME.run(1, IN.SPECIAL | IN.DOWN); GAME.run(10);
    shot('8) SD: Cristais Cúbicos Isométricos de Sal');

    [A, B] = reset(165, 'storm', 'temple');
    GAME.run(1, IN.SPECIAL | IN.UP); GAME.run(7);
    shot('9) SU: Gêiser Catedralício Espiralado');

    [A, B] = reset(175, 'monk', 'necropole');
    mrcAddReagent(GAME.G.M, A, 1, 'cap');
    GAME.run(1, IN.SPECIAL | IN.LEFT); GAME.run(8);
    shot('10) SB: Alambique Gigante 6 Válvulas 360°');
  `,
  mercCombos10: base + `
    holdUntilCombo('L1', 5, 105, 'temple', 'storm');
    shot('1a) LC (Três Formas 1/3): Foice de Prata');

    holdUntilCombo('L1', 12, 105, 'necropole', 'monk');
    shot('1b) LC (Três Formas 2/3): Malho de Amálgama');

    holdUntilCombo('L1', 22, 105, 'temple', 'storm');
    shot('1c) LC (Três Formas 3/3): Lança Helicoidal');

    holdUntilCombo('LF', 14, 105, 'necropole', 'monk');
    shot('2) LCF (Maré de Cromo): Onda Tsunami de Agulhas');

    holdUntilCombo('LD', 23, 105, 'temple', 'storm');
    shot('3) LCD (Poça Espelhada): Balança Gigante de Hermes');

    holdUntilCombo('LU', 20, 100, 'necropole', 'monk');
    shot('4) LCU (Termômetro Vivo): Tubo 100° Fervendo');

    holdUntilCombo('LB', 11, 105, 'temple', 'storm');
    shot('5) LCB (Passagem Líquida): Mergulho no Espelho Oval');

    holdUntilCombo('K', 15, 105, 'necropole', 'monk');
    shot('6) KC (Chutes de Amálgama): Serpente Ouroboros');

    holdUntilCombo('KF', 16, 105, 'temple', 'storm');
    shot('7) KCF (Mercúrio Lançado): Serpentina de Destilação');

    holdUntilCombo('KD', 14, 105, 'necropole', 'monk');
    shot('8) KCD (Bigorna de Chumbo): Sarcófago Dentado');

    holdUntilCombo('KU', 21, 100, 'temple', 'storm');
    shot('9) KCU (Sublimação): Caduceu Alado de Mercúrio');

    holdUntilCombo('KB', 13, 105, 'necropole', 'monk');
    shot('10) KCB (Inversão do Espelho): Fissão de Homúnculo');
  `,
  mercMec: base + `
    let [A, B] = reset(320, 'storm', 'temple');
    GAME.run(1, IN.SPECIAL); GAME.run(18);
    shot('1) Enxofre no frasco (SN) · Templo claro');

    GAME.run(24); GAME.run(1, IN.SPECIAL | IN.RIGHT); GAME.run(11);
    shot('2) Enxofre + Mercúrio -> Mercúrio Rubro!');

    [A, B] = reset(260, 'monk', 'necropole');
    mrcAddReagent(GAME.G.M, A, 1, 'cap'); mrcAddReagent(GAME.G.M, A, 1, 'cap');
    GAME.run(10);
    shot('3) Fogo de Cinábrio (1+1) · Obra 1/3');

    mrcAddReagent(GAME.G.M, A, 2, 'cap'); mrcAddReagent(GAME.G.M, A, 3, 'cap');
    GAME.run(10);
    shot('4) Espelho Líquido (2+3) · Obra 2/3');

    A.hp = 850; A.mrcHp = 850;
    mrcAddReagent(GAME.G.M, A, 3, 'cap'); mrcAddReagent(GAME.G.M, A, 3, 'cap');
    GAME.run(12);
    shot('5) RUBEDO DESPERTO! (+35 HP, ouro-rubi, 3/3)');

    [A, B] = reset(170, 'storm', 'temple');
    mrcAddReagent(GAME.G.M, A, 1, 'cap');
    GAME.run(6); GAME.run(1, IN.SPECIAL | IN.LEFT); GAME.run(8);
    shot('6) Purgar Alambique (SB): 6 válvulas + barra');

    [A] = reset(360, 'storm', 'temple');
    perto(A, 2.5, 36);
    shot('7) Detalhe: gola vidro/bronze, alambique e manto');

    [A] = reset(360, 'storm', 'necropole');
    mrcSetAlchemy(GAME.G.M, A, { rubedo: 420, mask: 7 });
    perto(A, 2.3, 36);
    shot('8) Detalhe no Rubedo: cromo dourado-rubi');
  `,
  mercX: base + `
    let [A, B] = reset(220, 'storm', 'necropole');
    A.meter = 100; GAME.run(16);
    GAME.run(1, IN.SUPER); GAME.run(18); shot('Opus Magnum: ativação');
    for (let i = 0; i < 40; i++) { GAME.run(1); if (GAME.G.M.cine) break; }
    const G = GAME.G;
    const to = (f, nome) => {
      let k = 0;
      while (G.M.cine && G.M.cine.f < f && k++ < 420) { Supreme.camera(G); GAME.run(1); }
      Supreme.camera(G);
      shot(nome + ' (q' + (G.M.cine ? G.M.cine.f : 'fim') + ')');
    };
    to(14, 'Planetário Hermético em Tela Cheia');
    to(56, 'Ato I · Nigredo (Corvos e Retorta de Cristal)');
    to(100, 'Ato I · Albedo (7 Agulhas Lunares)');
    to(146, 'Ato II · Colosso Rebis de 6 Asas!');
    to(168, 'Ato II · Citrinitas (Fusão Enxofre+Mercúrio+Sal)');
    to(218, 'Ato III · A Pedra Filosofal (Octaedro)');
    to(240, 'Ato III · Supernova do Rubedo!');
    to(290, 'Assentamento');
  `,
  mercPerto: base + `
    let [A] = reset(380, 'storm', 'temple');
    perto(A, 2.5, 45); shot('guarda de perto (claro)');
    [A] = reset(200, 'storm', 'temple'); perto(A, 2.1, 1, IN.LIGHT); perto(A, 2.1, 5); shot('lâmina cromada');
    [A] = reset(200, 'storm', 'temple'); perto(A, 2.0, 1, IN.HEAVY); perto(A, 2.0, 11); shot('maça de amálgama');
    [A] = reset(240, 'storm', 'temple'); perto(A, 1.9, 1, IN.SPECIAL | IN.RIGHT); perto(A, 1.9, 9); shot('lança-agulha multi-facetada');
  `,
  mercClaro: base + `
    let [A, B] = reset(300, 'monk', 'temple');
    GAME.run(30); shot('guarda 30% no claro');
    [A, B] = reset(300, 'monk', 'temple'); mrcSetAlchemy(GAME.G.M, A, { rubedo: 420, mask: 7 }); GAME.run(30); shot('Rubedo 30% no claro');
    [A, B] = reset(220, 'monk', 'temple'); GAME.run(1, IN.SPECIAL | IN.RIGHT); GAME.run(10); shot('Agulha de Azougue no claro');
  `,
  mercSelecao: `
    if (!ROSTER_ORDER.includes('merc')) ROSTER_ORDER[ROSTER_ORDER.length - 1] = 'merc';
    GAME.screen('select', { mode: 'cpu' }); GAME.frames(90);
    SelectScreen.cursor[0] = ROSTER_ORDER.indexOf('merc'); GAME.frames(150);
    shot('seleção: ' + CHARS.merc.name);
  `,
};
