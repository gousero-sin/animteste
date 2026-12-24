// Capturas do Vendaval (variante feiticeira do Monge do Vento, motor 4.5): node tools/shot.mjs vendaval / vendaval2 /
// vendavalMec / vendavalX / vendavalPerto / vendavalParado / vendavalFilme:<combo>:<passo>[:alvo:zoom:dist].
const base = `
  const C = CHARS.vendaval.moves;
  const reset = (dist, b = 'tide', st = 'temple') => { GAME.reset('vendaval', b, st); const [A, B] = GAME.G.M.fighters; A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1; GAME.run(14); HUD.ann.length = 0; return [A, B]; };
  const perto = (A, z = 2.0, n = 1, bits = 0) => { for (let i = 0; i < n; i++) { Camera.over = { x: A.x + A.face * 10, y: A.y - 130, z, w: 1 }; GAME.run(1, typeof bits === 'function' ? bits(i) : bits); } };
  const largo = (x, y, z, n = 1, bits = 0, bits2 = 0) => { for (let i = 0; i < n; i++) { Camera.over = { x, y, z, w: 1 }; GAME.run(1, typeof bits === 'function' ? bits(i) : bits, bits2); } };
  const golpe = (bits, n, nome, dist = 170) => { const [A, B] = reset(dist); GAME.run(1, bits); GAME.run(n); shot(nome); return [A, B]; };
`;
const FIRST = { LC: 'L1', LCF: 'LF', LCD: 'LD', LCU: 'LU', LCB: 'LB', KC: 'K', KCF: 'KF', KCD: 'KD', KCU: 'KU', KCB: 'KB' };

export default {
  // o visual e os golpes de base
  vendaval: base + `
    let [A, B] = reset(380);
    GAME.run(40); shot('guarda (três talismãs)');
    [A, B] = reset(560); GAME.run(1, IN.RIGHT); GAME.run(2); GAME.run(1, IN.RIGHT); GAME.run(16, IN.RIGHT); shot('correndo: ' + A.st);
    [A, B] = reset(340); GAME.run(1, IN.UP); GAME.run(8); shot('pulo: subindo');
    GAME.run(20); shot('pulo: ápice (lótus)');
    GAME.run(14); shot('pulo: caindo');
    golpe(IN.LIGHT, 5, 'leve: ' + C.L1.name);
    golpe(IN.HEAVY, 13, 'pesado: ' + C.H.name);
    golpe(IN.HEAVY | IN.RIGHT, 14, '→ pesado: ' + C.HF.name, 260);
    golpe(IN.HEAVY | IN.UP, 11, '↑ pesado: ' + C.HU.name);
    golpe(IN.KICK, 7, 'chute: ' + C.K.name);
    golpe(IN.KICK | IN.DOWN, 9, '↓ chute: ' + C.KD.name);
    [A, B] = reset(260); GAME.run(1, IN.UP | IN.RIGHT); GAME.run(10); GAME.run(1, IN.HEAVY); GAME.run(9); shot('no ar: ' + C.JH.name);
    [A, B] = reset(130); GAME.run(1, 0, IN.HEAVY); GAME.run(16); shot('apanhando');
  `,
  // especiais (câmera larga: as correntes ficam no palco)
  vendaval2: base + `
    let A, B;
    const esp = (bits, n, nome, dist = 300, z = 0.62) => { [A, B] = reset(dist); for (let i = 0; i < n + 1; i++) largo(A.x + 200, -230, z, 1, i === 0 ? bits : 0); shot(nome); };
    esp(IN.SPECIAL, 20, C.SN.name, 600);
    esp(IN.SPECIAL | IN.RIGHT, 22, C.SF.name + ' (a faixa fica)', 260);
    esp(IN.SPECIAL | IN.DOWN, 20, C.SD.name + ' (a coluna fica)', 180);
    esp(IN.SPECIAL | IN.LEFT, 20, C.SB.name + ' (a faixa de volta)', 380);
    [A, B] = reset(200); B.y = -200; GAME.run(1, IN.SPECIAL | IN.UP); for (let i = 0; i < 12; i++) largo(A.x + 160, -240, 0.62); shot(C.SU.name + ' (anti-aéreo)');
    esp(IN.HEAVY | IN.DOWN, 30, C.HD.name, 420);
    esp(IN.HEAVY | IN.LEFT, 13, C.HB.name, 220, 0.9);
    [A, B] = reset(320); GAME.run(1, IN.UP | IN.RIGHT); GAME.run(10); GAME.run(1, IN.SPECIAL); for (let i = 0; i < 12; i++) largo(A.x + 160, -260, 0.7); shot('no ar: ' + C.JS.name);
    [A, B] = reset(200); GAME.run(1, IN.UP); GAME.run(12); GAME.run(1, IN.SPECIAL | IN.DOWN); GAME.run(10); shot('no ar ↓: ' + C.JSD.name);
    let k = 0; while (A.st === 'attack' && k++ < 40) GAME.run(1); GAME.run(2); shot(C.JSD.name + ': a rajada dos dois lados');
  `,
  // a mecânica: as três correntes, o redemoinho que prende, a corrente que devolve o tiro, a coluna que leva no ar
  vendavalMec: base + `
    let [A, B] = reset(240);
    const press = (bits, n) => { let k = 0; while (A.st === 'attack' && k++ < 60) largo(A.x + 220, -250, 0.6); GAME.run(1, bits); for (let i = 0; i < n; i++) largo(A.x + 220, -250, 0.6); };
    press(IN.SPECIAL | IN.LEFT, 24); shot('Vácuo: a faixa de volta traz o rival (' + Math.round(B.x - A.x) + ')');
    press(IN.SPECIAL | IN.DOWN, 24); shot('Coluna que Sobe');
    press(IN.SPECIAL | IN.UP, 7); shot('Rajada que Desce: o redemoinho se fecha');
    for (let i = 0; i < 10; i++) largo(A.x + 220, -250, 0.6); shot('PRESO NO OLHO (' + B.st + ' ' + B.vdvTrapT + ')');
    for (let i = 0; i < 6; i++) largo(A.x + 160, -200, 0.8, 1, i === 0 ? IN.LIGHT : i === 3 ? IN.LIGHT : 0); shot('bate no rival preso');
    [A, B] = reset(800, 'kane'); GAME.run(1, IN.SPECIAL | IN.RIGHT); GAME.run(30); GAME.run(1, 0, IN.SPECIAL); for (let i = 0; i < 40; i++) largo(0, -220, 0.55); shot('a faixa e o tiro do rival');
    for (let i = 0; i < 20; i++) largo(0, -220, 0.55); shot('DEVOLVEU?');
    [A, B] = reset(240); GAME.run(1, IN.SPECIAL | IN.DOWN); GAME.run(36); GAME.run(1, IN.UP | IN.RIGHT); for (let i = 0; i < 26; i++) largo(A.x + 100, -330, 0.6); shot('surfa a coluna: ' + Math.round(-A.y));
    [A, B] = reset(240); GAME.run(1, IN.SPECIAL | IN.RIGHT); GAME.run(34); for (let i = 0; i < 20; i++) largo(A.x + 200, -200, 0.6, 1, IN.RIGHT); shot('surfa a faixa');
  `,
  // o supremo
  vendavalX: base + `
    let [A, B] = reset(240); A.meter = 100;
    GAME.run(1, IN.SPECIAL | IN.RIGHT); let w = 0; while (A.st === 'attack' && w++ < 60) GAME.run(1); A.x -= 200; GAME.run(1, IN.SPECIAL | IN.DOWN); w = 0; while (A.st === 'attack' && w++ < 60) GAME.run(1); B.x = A.x + 240; GAME.run(4);
    GAME.run(1, IN.SUPER); GAME.run(18); shot('chama (' + A.vdvN + ' correntes)');
    for (let i = 0; i < 40; i++) { GAME.run(1); if (GAME.G.M.cine) break; }
    const G = GAME.G;
    const to = (f, nome) => { let k = 0; while (G.M.cine && G.M.cine.f < f && k++ < 400) { Supreme.camera(G); GAME.run(1); } Supreme.camera(G); shot(nome + ' ' + (G.M.cine ? G.M.cine.f : 'fim')); };
    to(12, 'crava o bambu'); to(34, 'toca: o bambuzal'); to(60, 'o tornado'); to(74, 'folha 1'); to(118, 'folha 3');
    to(160, 'folha 5'); to(196, 'salto com vara'); to(222, 'o alto'); to(236, 'CAI DO OLHO'); to(256, 'depois'); to(290, 'fim');
    GAME.run(30); shot('depois: ' + A.vdvN + ' correntes');
  `,
  // de perto: rosto, bambu (gomos, furos, bisel, cordão), talismãs, braços
  vendavalPerto: base + `
    let [A, B] = reset(420); perto(A, 2.4, 30); shot('de perto: o bambu e os talismãs');
    perto(A, 2.4, 1, IN.HEAVY); perto(A, 2.4, 12); shot('o bocal na boca: ' + C.H.name);
    [A, B] = reset(420); perto(A, 2.2, 1, IN.SPECIAL | IN.DOWN); perto(A, 2.2, 13); shot('conjurando: as marcas acendem');
    [A, B] = reset(420); A.x = 210; B.x = -210; perto(A, 2.2, 30); shot('olhando para a esquerda');
    GAME.reset('tide', 'vendaval', 'temple'); { const [P, W] = GAME.G.M.fighters; P.x = -210; W.x = 210; GAME.run(14); HUD.ann.length = 0; perto(W, 2.2, 30); shot('slot 1, espelhado'); }
    [A, B] = reset(420); GAME.run(1, IN.UP); perto(A, 1.6, 29); shot('ápice: lótus com o bambu');
    [A, B] = reset(1300); GAME.run(1, IN.SPECIAL | IN.RIGHT); GAME.run(40); A.x = 200; GAME.run(1, IN.SPECIAL | IN.DOWN); GAME.run(44); perto(A, 1.8, 30); shot('correntes no palco: ' + A.vdvN + ' (talismãs ' + (3 - A.vdvN) + ')');
  `,
  // parado: 120 quadros em folha (a respiração, o oito do bambu, os gestos)
  vendavalParado: base + `
    let [A, B] = reset(420);
    for (let i = 0; i < 120; i++) { perto(A, 1.6, 1); if (i % 10 === 0) shot('parado ' + i); }
  `,
  // os golpes de direção que viraram feitiço (correção da revisão) e o ápice depois do pulo duplo
  vendavalFeiticos: base + `
    let A, B;
    const quadros = (prep, bits, nome, ns, dist = 200) => { [A, B] = reset(dist); prep(); GAME.run(1, bits); let t = 0; for (const n of ns) { for (; t < n; t++) largo(A.x + 120, -200, 0.9); shot(nome + ' +' + n); } };
    quadros(() => {}, IN.LIGHT | IN.RIGHT, C.LF.name + ': a faixa curta', [3, 6, 10], 260);
    quadros(() => {}, IN.KICK | IN.UP, C.KU.name + ': a coluna pequena', [6, 9, 14], 150);
    quadros(() => { GAME.run(1, IN.UP | IN.RIGHT); GAME.run(9); }, IN.LIGHT | IN.DOWN, C.JLD.name + ': a rajada que desce', [3, 6, 9], 200);
    [A, B] = reset(380); GAME.run(1, IN.UP); GAME.run(12); GAME.run(1, IN.UP); for (const n of [12, 6, 6]) { for (let i = 0; i < n; i++) largo(A.x, A.y - 120, 1.1); shot('pulo duplo: ápice (lótus, bambu acima da cabeça)'); }
  `,
  // um combo fluido quadro a quadro: node tools/shot.mjs vendavalFilme:LCF:3
  vendavalFilme: (fin = 'LC', passo = '3', alvo = 'tide', z = '1.0', dist = '110') => {
    const first = FIRST[fin];
    return base + `
      const fin = '${fin}', first = '${first}';
      const [A, B] = reset(${Number(dist)}, '${alvo}');
      const bit = first[0] === 'L' ? IN.LIGHT : IN.KICK, d = first.length > 1 && first !== 'L1' ? first[1] : '';
      let inFin = false, k = 0;
      for (let i = 0; i < 240; i++) {
        Camera.over = { x: (A.x + B.x) / 2, y: Math.min(-90, (A.y + B.y) / 2 - 100), z: ${Number(z)}, w: 1 };
        const fwd = B.x >= A.x ? IN.RIGHT : IN.LEFT, back = fwd === IN.RIGHT ? IN.LEFT : IN.RIGHT;
        const dir = d === 'F' ? fwd : d === 'B' ? back : d === 'U' ? IN.UP : d === 'D' ? IN.DOWN : 0;
        GAME.run(1, dir | (!inFin && i % 3 === 0 ? bit : 0));
        if (A.mv === fin) inFin = true;
        if (inFin && A.mv !== fin) break;
        if (inFin) { if (k % ${Number(passo)} === 0) shot(fin + ' mf' + A.mf + ' ' + B.st); k++; }
      }
    `;
  },
};
