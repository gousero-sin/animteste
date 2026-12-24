// Capturas da Mei, a Atriz das Cem Faces (motor 5.0, docs/travessia/ficha-bianlian.md). Cenário de casa: telhados.
// uso: node tools/shot.mjs meiPerto out/travessia/bianlian/perto.png --cols 3 --scale 1
//      node tools/shot.mjs meiMascara:tide out/travessia/bianlian/mascara.png --cols 4 --scale 0.6
const RESET = (foe = 'tide', stage = 'telhados') => `
  const reset = (dist, b = '${foe}', st = '${stage}') => { GAME.reset('bianlian', b, st); const [A, B] = GAME.G.M.fighters; A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1; GAME.run(14); HUD.ann.length = 0; return [A, B]; };
  const near = (A, z = 2.3, n = 1, bits = 0, dy = 110) => { for (let i = 0; i < n; i++) { Camera.over = { x: A.x + A.face * 40, y: A.y - dy, z, w: 1 }; GAME.run(1, typeof bits === 'function' ? bits(i) : bits); } };
  const free = () => { Camera.over = null; };
`;

export default {
  // de muito perto: máscara, toucado e plumas, gola de nuvem, mangas-d'água e botas, de frente, andando, pulando e virada
  meiPerto: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(420); near(A, 2.6, 40); shot('guarda (sorriso)');
    near(A, 2.6, 10, IN.RIGHT); shot('andando');
    [A, B] = reset(420); near(A, 2.4, 1, IN.UP); near(A, 2.2, 12, 0, 170); shot('pulando');
    [A, B] = reset(420); A.face = -1; near(A, 2.6, 30); shot('virada');
    [A, B] = reset(420); near(A, 2.6, 30, IN.RIGHT | IN.DASH); near(A, 2.2, 6, IN.RIGHT); shot('correndo');
    [A, B] = reset(420); near(A, 2.6, 20, IN.BLOCK); shot('guarda cruzada');
  `,
  // o pulo duplo: a pirueta de mangas abertas no segundo pulo (a câmera segue a altura dela)
  meiPulo: (foe = 'tide', back = 0) => `${RESET(foe)}
    let [A, B] = reset(460); near(A, 1.8, 4);
    near(A, 1.8, 2, ${back} ? IN.UP | IN.LEFT : IN.UP); near(A, 1.8, 9, ${back} ? IN.LEFT : 0, 170);
    near(A, 1.8, 1, ${back} ? IN.UP | IN.LEFT : IN.UP, 170);
    for (let i = 0; i < 33; i++) { near(A, 1.6, 1, 0, 95); if (i % 3 === 0) shot('2º pulo ' + i + ' · ' + A.anim); }
  `,
  // o pulo duplo com a câmera do jogo (sem zoom de captura): ela não pode perder a Mei no alto
  meiPuloLivre: (foe = 'tide') => `${RESET(foe)}
    for (const dist of [200, 560]) {
      let [A, B] = reset(dist); free(); GAME.run(4);
      GAME.run(2, IN.UP); GAME.run(9); GAME.run(1, IN.UP);
      for (let i = 0; i < 36; i++) { GAME.run(1); if (i % 6 === 0) shot(dist + ' · 2º pulo ' + i + ' · y ' + Math.round(A.y)); }
    }
  `,
  // a mecânica: o preparo (o véu), o sorriso no 9 e a palma no 14; a face azul no 9 e a palma no 24
  meiMascara: (foe = 'tide') => `${RESET(foe)}
    for (const edge of [0, 4]) {
      let [A, B] = reset(110); near(A, 2, 6);
      near(A, 2, 1, IN.SPECIAL);
      for (let f = 1; f <= 26; f++) { near(A, 2, 1, f === edge ? IN.SPECIAL : 0); if ([3, 7, 9, 12, 14, 18, 24, 26].includes(f)) shot((edge ? 'azul' : 'sorriso') + ' · quadro ' + A.mf); }
    }
  `,
  // o HUD do leque nos dois lados: aberto, fechado e abrindo em partes
  meiHud: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(300); free(); GAME.run(20); HUD.ann.length = 0; shot('LEQUE ABERTO');
    GAME.run(1, IN.SPECIAL); GAME.run(1); GAME.run(1); GAME.run(1, IN.SPECIAL); GAME.run(3); HUD.ann.length = 0; shot('ROSTO AZUL (leque fechado)');
    GAME.run(50); HUD.ann.length = 0; shot('LEQUE 1/4');
    GAME.run(50); HUD.ann.length = 0; shot('LEQUE 2/4');
    GAME.reset('${foe}', 'bianlian', 'telhados'); const [P, Q] = GAME.G.M.fighters; P.x = -150; Q.x = 150; GAME.run(14); GAME.run(1, 0, IN.SPECIAL); GAME.run(2); GAME.run(1, 0, IN.SPECIAL); GAME.run(80); HUD.ann.length = 0; shot('lado direito: leque abrindo');
  `,
  // parada (120 quadros): respiração, plumas e mangas vivas
  meiParado: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(460);
    for (let i = 0; i < 120; i++) { near(A, 2.2, 1); if (i % 10 === 0) shot('parada ' + i); }
  `,
  // motor 5.0: apanhando, defendendo, derrubada e levantando
  meiMotor5: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(140); free(); GAME.run(1, 0, IN.HEAVY); GAME.run(16); shot('apanhando (pesado)');
    GAME.run(8); shot('apanhando (depois)');
    [A, B] = reset(140); GAME.run(1, IN.BLOCK, IN.HEAVY); for (let i = 0; i < 16; i++) GAME.run(1, IN.BLOCK, 0); shot('defendendo');
    [A, B] = reset(140); GAME.run(1, 0, IN.HEAVY | IN.DOWN); let k = 0; while (A.st !== 'down' && k++ < 60) GAME.run(1); GAME.run(3); shot('derrubada');
    while (A.st !== 'getup' && k++ < 160) GAME.run(1); GAME.run(8); shot('levantando');
  `,
  // o supremo: a palma e o teatro de lanternas
  meiSupremo: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(150); A.meter = 100;
    GAME.run(1, IN.SUPER); GAME.run(11); shot('a palma do supremo');
    let k = 0; while (!GAME.G.M.cine && k++ < 120) GAME.run(1);
    for (const f of [6, 20, 36, 47, 70, 95, 120, 132, 142, 155, 162, 168, 176, 186, 196, 230]) { while (GAME.G.M.cine && GAME.G.M.cine.f < f) GAME.run(1); shot('teatro ' + f); }
  `,
  // as peças 3D do supremo por tipo (a do motor é 'rock'; a da Mei é 'feather', o papel)
  meiPecas: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(150); A.meter = 100;
    GAME.run(1, IN.SUPER); let k = 0; while (!GAME.G.M.cine && k++ < 120) GAME.run(1);
    const count = () => Object.entries(Debris.kinds).filter(([n, K]) => K.items.length).map(([n, K]) => n + ' ' + K.items.length).join(' · ') || 'nenhuma';
    for (const f of [150, 160, 168, 186, 200]) { while (GAME.G.M.cine && GAME.G.M.cine.f < f) GAME.run(1); shot('teatro ' + f + ' · ' + count()); }
    GAME.run(60); shot('depois · ' + count());
  `,
  // nocaute: a pluma toca o chão
  meiKo: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(140); A.hp = 20; A.x = 200; B.x = 340;
    GAME.run(1, 0, IN.HEAVY);
    for (let i = 0; i < 150; i++) {
      Camera.over = { x: A.x, y: -90, z: 1.5, w: 1 }; GAME.run(1); HUD.ann.length = 0;
      if (i % 12 === 0 && i >= 12) shot('nocaute ' + i);
    }
  `,
  // vitória (a cada subida da cabeça uma máscara nova) e entrada
  meiCena: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(300); free();
    A.st = 'victory'; A.anim = 'victory'; A.af = 0; A.aseq++;
    for (let i = 0; i < 200; i++) { near(A, 2, 1); if (i % 20 === 5) shot('vitória ' + i); }
  `,
  // combos fluidos: o final de cada sequência quadro a quadro
  meiCombos: (foe = 'tide', which = 'LC,LCF,LCD,LCU,LCB,KC,KCF,KCD,KCU,KCB') => `${RESET(foe)}
    const FIRST = { LC: [IN.LIGHT, 0], LCF: [IN.LIGHT, 'F'], LCD: [IN.LIGHT, IN.DOWN], LCU: [IN.LIGHT, IN.UP], LCB: [IN.LIGHT, 'B'], KC: [IN.KICK, 0], KCF: [IN.KICK, 'F'], KCD: [IN.KICK, IN.DOWN], KCU: [IN.KICK, IN.UP], KCB: [IN.KICK, 'B'] };
    for (const fin of '${which}'.split(',')) {
      let [A, B] = reset(100); free();
      const [bit, d] = FIRST[fin], C = CHARS.bianlian.moves;
      let t0 = -1;
      for (let i = 0; i < 220; i++) {
        const fwd = B.x >= A.x ? IN.RIGHT : IN.LEFT, back = fwd === IN.RIGHT ? IN.LEFT : IN.RIGHT;
        const dir = d === 'F' ? fwd : d === 'B' ? back : d;
        GAME.run(1, A.mv === fin ? 0 : dir | (i % 3 === 0 ? bit : 0));
        if (A.mv === fin && t0 < 0) t0 = i;
        if (t0 >= 0) { const k = i - t0; if ([3, C[fin].s, C[fin].s + 3, C[fin].s + 12].includes(k)) shot(C[fin].name + ' ' + k); if (k > C[fin].s + 14) break; }
      }
    }
  `,
  // os 49 golpes, um quadro no primeiro ativo de cada (a folha de contato)
  meiGolpes: (foe = 'tide', from = 0, count = 49) => `${RESET(foe)}
    const ids = Object.keys(CHARS.bianlian.moves).filter(k => !CHARS.bianlian.moves[k].hidden && k !== 'X').slice(${from}, ${from} + ${count});
    const AIR = /^J/;
    for (const id of ids) {
      let [A, B] = reset(600); const mv = CHARS.bianlian.moves[id];
      if (AIR.test(id)) { GAME.run(1, IN.UP); GAME.run(8); }
      startMove(GAME.G.M, A, id, 0);
      for (let i = 0; i < mv.s; i++) near(A, 1.7, 1, 0, AIR.test(id) ? 200 : 110);
      shot(id + ' · ' + mv.name);
    }
  `,
  // a 30% (de longe), no claro e no escuro: as duas expressões ainda leem sem som
  meiLonge: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(240); free(); GAME.run(10); shot('sorriso a 30%');
    GAME.run(1, IN.SPECIAL); GAME.run(3); GAME.run(1, IN.SPECIAL); GAME.run(10); shot('azul a 30%');
  `,
};
