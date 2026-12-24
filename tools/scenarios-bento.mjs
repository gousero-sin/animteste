// Capturas do Bento, o Barqueiro das Duas Margens (motor 5.0, docs/travessia/ficha-bento.md). Cenário de casa: conves.
// uso: node tools/shot.mjs bentoPerto out/travessia/bento/perto.png --cols 3 --scale 1
//      node tools/shot.mjs bentoPegada:tide out/travessia/bento/pegada.png --cols 4 --scale 0.6
const RESET = (foe = 'tide', stage = 'conves') => `
  const reset = (dist, b = '${foe}', st = '${stage}') => { GAME.reset('bento', b, st); const [A, B] = GAME.G.M.fighters; A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1; GAME.run(14); HUD.ann.length = 0; return [A, B]; };
  const near = (A, z = 2.3, n = 1, bits = 0, dy = 105) => { for (let i = 0; i < n; i++) { Camera.over = { x: A.x + A.face * 40, y: A.y - dy, z, w: 1 }; GAME.run(1, typeof bits === 'function' ? bits(i) : bits); } };
  const free = () => { Camera.over = null; };
  const BITS = { SN: IN.SPECIAL, SF: IN.SPECIAL | IN.RIGHT, SD: IN.SPECIAL | IN.DOWN, HD: IN.HEAVY | IN.DOWN, HB: IN.HEAVY | IN.LEFT };
`;

export default {
  // de muito perto: chapéu, casaco, corda das cabaças e o remo nas duas pegadas, de frente e virado
  bentoPerto: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(420); near(A, 2.6, 40, 0, 110); shot('guarda em Pá');
    near(A, 2.6, 8, IN.RIGHT, 110); shot('andando');
    [A, B] = reset(420); A.bntTip = 1; near(A, 2.6, 30, 0, 110); shot('guarda em Cabo');
    [A, B] = reset(420); near(A, 2.6, 1, IN.UP); near(A, 2.4, 12, 0, 150); shot('pulando');
    // virado de verdade: o Bento à direita do rival (o jogo vira quem está de costas, então não basta A.face = -1)
    [A, B] = reset(420); A.x = 210; B.x = -210; near(A, 2.6, 30, 0, 110); shot('à direita (virado)');
    A.bntTip = 1; near(A, 2.6, 20, 0, 110); shot('à direita, em Cabo');
    [A, B] = reset(420); near(A, 2.4, 1, IN.SPECIAL | IN.DOWN); near(A, 2.4, 9, 0, 110); shot('Troca de Mão (o remo por cima)');
  `,
  // a mecânica: as duas versões de cada remada e a passagem das mãos pelo cabo
  bentoPegada: (foe = 'tide') => `${RESET(foe)}
    for (const id of ['SN', 'SF', 'HD', 'HB']) for (const g of [0, 1]) {
      let [A, B] = reset(g ? 110 : 190); A.bntTip = g; near(A, 1.8, 6);
      const mv = CHARS.bento.moves[g ? id + '~C' : id];
      // conta o quadro do golpe (A.mf), não o da tela: a pausa do impacto congela o golpe e atrasaria o rótulo
      const upTo = n => { let k = 0; while (A.st === 'attack' && A.mf < n && k++ < 90) near(A, 1.8, 1); };
      near(A, 1.8, 1, BITS[id]); upTo(mv.s); shot(mv.name + ' · 1º ativo (quadro ' + A.mf + ')');
      if (id === 'SN') { upTo(mv.bntFlip[0]); shot(mv.name + ' · a passagem (quadro ' + A.mf + ')'); upTo(mv.bntFlip[1]); shot(mv.name + ' · as mãos deslizam (quadro ' + A.mf + ')'); }
    }
  `,
  // o HUD da pegada nos dois lados (com a próxima ponta vazada numa remada)
  bentoHud: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(300); free(); GAME.run(20); HUD.ann.length = 0; shot('PÁ');
    GAME.run(1, IN.SPECIAL); GAME.run(5); HUD.ann.length = 0; shot('PÁ › CABO (a remada no preparo)');
    GAME.run(40); HUD.ann.length = 0; shot('CABO');
    GAME.reset('${foe}', 'bento', 'conves'); const [P, Q] = GAME.G.M.fighters; P.x = -150; Q.x = 150; GAME.run(14); Q.bntTip = 1; GAME.run(1, 0, IN.SPECIAL | IN.DOWN); GAME.run(4); HUD.ann.length = 0; shot('lado direito: CABO › PÁ');
  `,
  // o pulo duplo: o primeiro pulo, a remada no ar (para a frente e para trás, nas duas pegadas) e um aéreo depois dele
  bentoPulo2: (foe = 'tide') => `${RESET(foe)}
    const up = (A, bits) => { let k = 0; while (A.st !== 'air' && k++ < 12) near(A, 1.6, 1, bits, 150); };
    for (const [g, back] of [[0, 0], [1, 0], [0, 1]]) {
      let [A, B] = reset(420); A.bntTip = g;
      const side = back ? IN.LEFT : IN.RIGHT;
      near(A, 1.6, 1, IN.UP | side, 150); up(A, side); near(A, 1.6, 12, side, 150);
      near(A, 1.6, 1, side, 150); near(A, 1.6, 1, IN.UP | side, 150);
      for (const k of [3, 8, 12]) { while (A.af < k && A.st === 'air') near(A, 1.6, 1, side, 150); shot((back ? 'pulo duplo para trás' : 'pulo duplo') + (g ? ' em Cabo' : ' em Pá') + ' · ' + k); }
    }
    let [A, B] = reset(180); near(A, 1.6, 1, IN.UP | IN.RIGHT, 150); up(A, IN.RIGHT); near(A, 1.6, 12, 0, 150); near(A, 1.6, 1, 0, 150); near(A, 1.6, 1, IN.UP, 150); near(A, 1.6, 6, 0, 150);
    near(A, 1.6, 1, IN.KICK, 150); near(A, 1.6, 6, 0, 150); shot('chute no ar depois do pulo duplo (' + A.mv + ')');
  `,
  // parado (120 quadros), o balanço de quem fica de pé no barco
  bentoParado: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(460);
    for (let i = 0; i < 120; i++) { near(A, 2.2, 1); if (i % 10 === 0) shot('parado ' + i); }
  `,
  // motor 5.0: apanhando, defendendo, derrubado e levantando
  bentoMotor5: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(140); free(); GAME.run(1, 0, IN.HEAVY); GAME.run(16); shot('apanhando (pesado)');
    GAME.run(8); shot('apanhando (depois)');
    [A, B] = reset(140); GAME.run(1, IN.BLOCK, IN.HEAVY); for (let i = 0; i < 16; i++) GAME.run(1, IN.BLOCK, 0); shot('defendendo');
    [A, B] = reset(140); A.bntTip = 1; GAME.run(1, 0, IN.HEAVY | IN.DOWN); let k = 0; while (A.st !== 'down' && k++ < 60) GAME.run(1); GAME.run(3); shot('derrubado (em Cabo)');
    while (A.st !== 'getup' && k++ < 160) GAME.run(1); GAME.run(8); shot('levantando'); GAME.run(20); shot('de pé, ainda em Cabo');
  `,
  // o supremo: o toque de proa e a travessia
  bentoSupremo: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(150); A.meter = 100;
    GAME.run(1, IN.SUPER); GAME.run(13); shot('toque de proa');
    let k = 0; while (!GAME.G.M.cine && k++ < 120) GAME.run(1);
    for (const f of [6, 22, 40, 72, 104, 128, 150, 166, 178, 200, 214, 230, 262]) { while (GAME.G.M.cine && GAME.G.M.cine.f < f) GAME.run(1); shot('travessia ' + f); }
  `,
  // nocaute
  bentoKo: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(140); A.hp = 20; A.x = 200; B.x = 340;
    GAME.run(1, 0, IN.HEAVY);
    for (let i = 0; i < 150; i++) {
      Camera.over = { x: A.x, y: -90, z: 1.5, w: 1 }; GAME.run(1); HUD.ann.length = 0;
      if (i % 12 === 0 && i >= 12) shot('nocaute ' + i);
    }
  `,
  // combos fluidos: o final de cada sequência quadro a quadro
  bentoCombos: (foe = 'tide', which = 'LCF,LCU,KCF') => `${RESET(foe)}
    const FIRST = { LC: [IN.LIGHT, 0], LCF: [IN.LIGHT, 'F'], LCD: [IN.LIGHT, IN.DOWN], LCU: [IN.LIGHT, IN.UP], LCB: [IN.LIGHT, 'B'], KC: [IN.KICK, 0], KCF: [IN.KICK, 'F'], KCD: [IN.KICK, IN.DOWN], KCU: [IN.KICK, IN.UP], KCB: [IN.KICK, 'B'] };
    for (const fin of '${which}'.split(',')) {
      let [A, B] = reset(100); free();
      const [bit, d] = FIRST[fin], C = CHARS.bento.moves;
      let t0 = -1;
      for (let i = 0; i < 220; i++) {
        const fwd = B.x >= A.x ? IN.RIGHT : IN.LEFT, back = fwd === IN.RIGHT ? IN.LEFT : IN.RIGHT;
        const dir = d === 'F' ? fwd : d === 'B' ? back : d;
        GAME.run(1, A.mv && A.mv.split('~')[0] === fin ? 0 : dir | (i % 3 === 0 ? bit : 0));
        if (A.mv && A.mv.split('~')[0] === fin && t0 < 0) t0 = i;
        if (t0 >= 0) { const k = i - t0; if ([4, 12, 20, 28, 36].includes(k)) shot(C[fin].name + ' ' + k); if (k > 40) break; }
      }
    }
  `,
  // a 30%: no deserto da necrópole (claro) e na lava (escuro)
  bentoMini: (foe = 'tide') => `${RESET(foe)}
    for (const st of ['necropole', 'lava', 'conves']) for (const g of [0, 1]) {
      let [A, B] = reset(300, '${foe}', st); A.bntTip = g; free(); GAME.run(30); HUD.ann.length = 0; shot(st + (g ? ' · Cabo' : ' · Pá'));
    }
  `,
};
