// Capturas da Feiticeira do Caos (versão final): node tools/shot.mjs hex / hexMesa / hexLance / hexX / hexPerto /
// hexClaro / hexCombo:<LC|LCF|...> / hexEspecial. A mesa (dados e fichas) é posta pela mesma regra da simulação.
const base = `
  const C = CHARS.hex.moves;
  const reset = (dist, b = 'storm', st = 'temple') => { GAME.reset('hex', b, st); const [A, B] = GAME.G.M.fighters; A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1; GAME.run(14); HUD.ann.length = 0; return [A, B]; };
  const mesa = (A, r, n, bet = 0) => { A.fcxDie = [r, n]; A.fcxBet = bet; };
  const perto = (A, z = 2.2, n = 1, bits = 0) => { for (let i = 0; i < n; i++) { Camera.over = { x: A.x + A.face * 20, y: A.y - 110, z, w: 1 }; GAME.run(1, typeof bits === 'function' ? bits(i) : bits); } };
`;
const FIRST = { LC: ['IN.LIGHT', '0'], LCF: ['IN.LIGHT', 'IN.RIGHT'], LCD: ['IN.LIGHT', 'IN.DOWN'], LCU: ['IN.LIGHT', 'IN.UP'], LCB: ['IN.LIGHT', 'IN.LEFT'],
  KC: ['IN.KICK', '0'], KCF: ['IN.KICK', 'IN.RIGHT'], KCD: ['IN.KICK', 'IN.DOWN'], KCU: ['IN.KICK', 'IN.UP'], KCB: ['IN.KICK', 'IN.LEFT'] };

export default {
  // visual e golpes de base
  hex: base + `
    let [A, B] = reset(380);
    perto(A, 1.6, 40); shot('guarda: venda, saia-roleta e os dois dados');
    perto(A, 1.6, 14, IN.RIGHT); shot('andando: passarela');
    [A, B] = reset(560); GAME.run(1, IN.RIGHT); GAME.run(2); GAME.run(1, IN.RIGHT); GAME.run(16, IN.RIGHT); shot('correndo: ' + A.st);
    [A, B] = reset(340); GAME.run(1, IN.UP); GAME.run(8); shot('pulo: subindo');
    GAME.run(10); shot('pulo: ápice');
    GAME.run(10); shot('pulo: caindo');
    const golpe = (bits, n, nome, dist = 160) => { [A, B] = reset(dist); GAME.run(1, bits); GAME.run(n); shot(nome); };
    golpe(IN.LIGHT, 5, 'leve: ' + C.L1.name);
    [A, B] = reset(160); GAME.run(1, IN.LIGHT); GAME.run(8); GAME.run(1, IN.LIGHT); GAME.run(6); shot('leve › leve: ' + C.L2.name);
    golpe(IN.HEAVY, 9, 'pesado: o maço sobe');
    golpe(IN.HEAVY, 13, 'pesado: ' + C.H.name);
    golpe(IN.HEAVY | IN.RIGHT, 14, '→ pesado: ' + C.HF.name, 240);
    golpe(IN.HEAVY | IN.UP, 11, '↑ pesado: ' + C.HU.name);
    golpe(IN.KICK, 8, 'chute: ' + C.K.name);
    golpe(IN.KICK | IN.DOWN, 9, '↓ chute: ' + C.KD.name);
    golpe(IN.KICK | IN.LEFT, 10, '← chute: ' + C.KB.name);
    [A, B] = reset(130); GAME.run(1, 0, IN.HEAVY); GAME.run(14); shot('apanhando: a venda chicoteia, cartas caem');
  `,
  // especiais
  hexEspecial: base + `
    let A, B;
    const esp = (bits, n, nome, dist = 300, pre) => { [A, B] = reset(dist); if (pre) pre(A); GAME.run(1, bits); GAME.run(n); shot(nome); };
    esp(IN.SPECIAL, 16, C.SN.name, 420);
    esp(IN.SPECIAL | IN.RIGHT, 16, C.SF.name, 200);
    esp(IN.SPECIAL | IN.DOWN, 13, C.SD.name + ': o arremesso por baixo');
    esp(IN.SPECIAL | IN.UP, 14, C.SU.name + ': a saia vira disco', 120);
    esp(IN.SPECIAL | IN.LEFT, 9, C.SB.name + ' (1·6 → 6·1)', 300, A => mesa(A, 1, 6));
    esp(IN.HEAVY | IN.DOWN, 22, C.HD.name, 190);
    esp(IN.HEAVY | IN.LEFT, 14, C.HB.name, 230);
    [A, B] = reset(380); GAME.run(5, IN.UP | IN.RIGHT); GAME.run(12); GAME.run(1, IN.SPECIAL); GAME.run(14); shot('no ar: ' + C.JS.name);
    [A, B] = reset(300); GAME.run(5, IN.UP | IN.RIGHT); GAME.run(14); GAME.run(1, IN.SPECIAL | IN.DOWN); GAME.run(10); shot('no ar ↓: ' + C.JSD.name);
    [A, B] = reset(160); A.meter = 100; GAME.run(1, IN.SUPER); GAME.run(19); shot('supremo: o estalo de dedos');
  `,
  // a mesa: os dados nos ombros, a HUD e os rótulos
  hexMesa: base + `
    let [A, B] = reset(100);
    perto(A, 1.5, 30); shot('[1, 4] no começo: DUPLA EM 3 · QUADRAS');
    for (let i = 0; i < 40; i++) perto(A, 1.5, 1, i % 3 === 0 ? IN.LIGHT : 0); perto(A, 1.5, 3); shot('três acertos: a face tomba e o número sobe');
    perto(A, 1.5, 50); shot('[4, 4] quente: DUPLA NA MESA (ela sabe)');
    [A, B] = reset(300); mesa(A, 2, 2, 1); perto(A, 1.5, 30); shot('dupla fria');
    [A, B] = reset(300); mesa(A, 3, 4); perto(A, 1.5, 30); shot('SETE');
    [A, B] = reset(300); A.fcxJinx = 300; mesa(A, 2, 5); perto(A, 1.5, 30); shot('AZAR');
    [A, B] = reset(300); mesa(A, 1, 6); GAME.run(1, IN.SPECIAL | IN.LEFT); perto(A, 1.5, 12); shot('Avesso: os dois dados viram');
    [A, B] = reset(300); mesa(A, 4, 4, 2); GAME.run(1, IN.SPECIAL | IN.DOWN); GAME.run(40); shot('dados na mesa: fora da mão');
  `,
  // os oito resultados do lance
  hexLance: base + `
    let A, B;
    const lance = (r, n, bet, nome, wait) => { [A, B] = reset(330); mesa(A, r, n, bet); GAME.run(1, IN.SPECIAL | IN.DOWN); GAME.run(wait); shot(nome); };
    lance(1, 5, 0, 'Lance Simples (12 + 28)', 30);
    lance(3, 4, 0, 'Sete da Sorte', 46);
    lance(1, 1, 2, 'Olho de Cobra (+Azar)', 44);
    lance(2, 2, 2, 'Par de Duques', 52);
    lance(3, 3, 2, 'Par de Ternos: a gaiola', 52);
    lance(4, 4, 2, 'Par de Quadras', 56);
    lance(5, 5, 2, 'Par de Quinas', 52);
    lance(6, 6, 2, 'Par de Senas', 54);
  `,
  // o supremo
  hexX: base + `
    let [A, B] = reset(160); A.meter = 100; mesa(A, 4, 4, 2); GAME.run(20);
    GAME.run(1, IN.SUPER); GAME.run(18); shot('o estalo');
    for (let i = 0; i < 40; i++) { GAME.run(1); if (GAME.G.M.cine) break; }
    const G = GAME.G;
    const to = (f, nome) => { let k = 0; while (G.M.cine && G.M.cine.f < f && k++ < 400) { Supreme.camera(G); GAME.run(1); } Supreme.camera(G); shot(nome + ' ' + (G.M.cine ? G.M.cine.f : 'fim')); };
    to(30, 'levanta a venda'); to(50, 'a roleta no chão'); to(62, 'ele é a bola'); to(96, 'terceira batida'); to(150, 'sexta batida');
    to(196, 'a espiral'); to(230, 'a casa da soma (8, dupla)'); to(240, 'a coluna carmesim'); to(285, 'a venda volta'); to(300, 'fim');
  `,
  // um combo fluido em seis quadros (hexCombo:LCF)
  hexCombo: (id = 'LC') => base + `
    const [bit, dir] = [${(FIRST[id] || FIRST.LC)[0]}, ${(FIRST[id] || FIRST.LC)[1]}];
    let [A, B] = reset(100);
    let seen = -1, i = 0;
    const marks = [2, 8, 14, 22, 28, 36];
    for (; i < 160; i++) {
      Camera.over = { x: (A.x + B.x) / 2, y: Math.min(A.y, B.y) - 120, z: 1.25, w: 1 };
      GAME.run(1, dir | (seen < 0 && i % 3 === 0 ? bit : 0));
      if (seen < 0 && A.mv === '${id}') seen = A.mf;
      if (seen >= 0 && A.mv === '${id}' && marks.includes(A.mf)) shot(C['${id}'].name + ' f' + A.mf);
      if (seen >= 0 && A.mv !== '${id}') break;
    }
    GAME.run(6); shot('depois: ' + (A.mv || A.st));
  `,
  // ↑ leve › Carta ao Alto › Castelo de Cartas contra rivais baixos e pesados (monk, ice) e a storm de referência:
  // o corte do LU2 e o primeiro andar do castelo
  hexCartaAlto: base + `
    for (const foe of ['monk', 'ice', 'storm']) {
      let [A, B] = reset(110, foe);
      let lu2 = 0, lcu = 0;
      for (let i = 0; i < 90; i++) {
        Camera.over = { x: (A.x + B.x) / 2, y: Math.min(A.y, B.y) - 110, z: 1.5, w: 1 };
        GAME.run(1, IN.UP | (i % 3 === 0 ? IN.LIGHT : 0));
        if (!lu2 && A.mv === 'LU2' && A.mf === 7) { lu2 = 1; shot(foe + ': ' + C.LU2.name + ' (corte, y ' + Math.round(A.y) + ')'); }
        if (!lcu && A.mv === 'LCU' && A.mf === 10) { lcu = 1; shot(foe + ': ' + C.LCU.name + ' f10'); break; }
      }
      if (!lcu) shot(foe + ': o castelo não saiu (' + (A.mv || A.st) + ')');
    }
  `,
  // a mesa nova [1, 4] e o Avesso que a IA usa nela: [6, 3], Ternos em vez de Quadras (dois caminhos de três acertos)
  hexMesaNova: base + `
    let [A, B] = reset(300);
    perto(A, 1.5, 30); shot('mesa nova [1, 4]: ' + A.fcxDie.join('·'));
    GAME.run(1, IN.SPECIAL | IN.LEFT); perto(A, 1.5, 30); shot('Avesso na mesa nova: ' + A.fcxDie.join('·'));
  `,
  // de perto: o rosto, a venda, os dados e a saia
  hexPerto: base + `
    let [A] = reset(380);
    perto(A, 2.8, 50); shot('rosto e venda');
    perto(A, 2.4, 20); shot('dados nos ombros');
    [A] = reset(380); GAME.run(1, IN.UP); perto(A, 2.0, 16); shot('ápice: saia em prato');
    [A] = reset(200); perto(A, 2.4, 1, IN.LIGHT); perto(A, 2.4, 5); shot('a carta-lâmina');
    [A] = reset(380); A.meter = 100; perto(A, 2.2, 40); shot('barra cheia');
  `,
  // leitura em fundo claro e escuro, de longe (30%)
  hexClaro: base + `
    let [A] = reset(300, 'storm', 'temple'); mesa(A, 3, 5); GAME.run(40); shot('fundo claro (templo)');
    [A] = reset(300, 'reaper', 'lava'); mesa(A, 3, 5); GAME.run(40); shot('fundo escuro (lava) ao lado do Ceifador');
    [A] = reset(300, 'constantino', 'temple'); GAME.run(40); shot('ao lado do Constantino');
  `,
};
