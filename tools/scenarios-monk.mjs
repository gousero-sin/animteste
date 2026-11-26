// Cenários de captura do Monge da Gravidade (versão final, motor 4.5):
//   node tools/shot.mjs monk         guarda, andar, pulo, golpes de base
//   node tools/shot.mjs monk2        especiais, ↓/← pesado e os especiais no ar
//   node tools/shot.mjs monkMec      o Prumo passo a passo: Vacila, Fora do Prumo, pouso preso, Calço, Tombo dos dois lados
//   node tools/shot.mjs monkX        o supremo O Mundo Fora do Prumo, quadro a quadro
//   node tools/shot.mjs monkCombos   os dez combos fluidos, um quadro de cada
//   node tools/shot.mjs monkFluido:<combo>:<passo>   um combo fluido em filme (ex.: monkFluido:LCU:4)
//   node tools/shot.mjs monkFilme:<golpe>:<passo>:<dist>   um golpe em filme, de perto
//   node tools/shot.mjs monkPerto    de perto: mala, ferro, coque, selo
//   node tools/shot.mjs monkLutas    IA contra o elenco
const base = `
  const C = CHARS.monk.moves;
  const reset = (dist, b = 'storm', st = 'temple') => {
    GAME.reset('monk', b, st);
    const [A, B] = GAME.G.M.fighters;
    A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1;
    GAME.run(14); HUD.ann.length = 0;
    return [A, B];
  };
  const prumo = (B, v, hold = 999) => { const M = GAME.G.M; grvInit(M, B); grvSet(M, B, v, 'captura'); B.grvHold = hold; B.grvRest = 0; };
  const perto = (A, z = 2.05, n = 1, bits = 0) => {
    for (let i = 0; i < n; i++) {
      Camera.over = { x: A.x + A.face * 8, y: A.y - 104, z, w: 1 };
      GAME.run(1, typeof bits === 'function' ? bits(i) : bits);
    }
  };
`;
const DIRS = `{ '': 0, F: IN.RIGHT, B: IN.LEFT, U: IN.UP, D: IN.DOWN }`;

export default {
  monk: base + `
    let [A, B] = reset(380);
    GAME.run(40); shot('guarda: cavalo baixo, a bola nas palmas');
    GAME.run(18, IN.RIGHT); shot('andando de pés planos');
    [A, B] = reset(560); GAME.run(1, IN.RIGHT); GAME.run(2); GAME.run(1, IN.RIGHT); GAME.run(16, IN.RIGHT); shot('correndo');
    [A, B] = reset(340); GAME.run(1, IN.UP); GAME.run(8); shot('pulo: sobe encolhido');
    GAME.run(10); shot('pulo: ápice');
    GAME.run(12); shot('pulo: cai reto, o mala sobe');
    const golpe = (bits, n, nome, dist = 150) => { [A, B] = reset(dist); GAME.run(1, bits); GAME.run(n); shot(nome); };
    golpe(IN.LIGHT, 5, 'leve: ' + C.L1.name);
    golpe(IN.HEAVY, 12, 'pesado: ' + C.H.name);
    golpe(IN.HEAVY | IN.RIGHT, 13, '→ pesado: ' + C.HF.name, 210);
    golpe(IN.HEAVY | IN.UP, 11, '↑ pesado: ' + C.HU.name);
    golpe(IN.KICK, 7, 'chute: ' + C.K.name);
    golpe(IN.KICK | IN.DOWN, 9, '↓ chute: ' + C.KD.name);
  `,

  monk2: base + `
    let A, B;
    const esp = (bits, n, nome, dist = 240, p = 0) => { [A, B] = reset(dist); prumo(B, p); GAME.run(1, bits); GAME.run(n); shot(nome); };
    esp(IN.SPECIAL, 10, C.SN.name, 220);
    esp(IN.SPECIAL | IN.RIGHT, 19, C.SF.name, 250);
    esp(IN.SPECIAL | IN.DOWN, 10, C.SD.name, 150);
    esp(IN.SPECIAL | IN.LEFT, 10, C.SB.name, 230);
    esp(IN.HEAVY | IN.DOWN, 13, '↓ pesado: ' + C.HD.name, 220);
    esp(IN.HEAVY | IN.LEFT, 22, '← pesado: ' + C.HB.name, 90, 60);
    [A, B] = reset(160); GAME.run(1, 0, IN.UP); GAME.run(10); GAME.run(1, IN.SPECIAL | IN.UP); GAME.run(6); shot('antiaéreo: ' + C.SU.name);
    [A, B] = reset(260); GAME.run(1, IN.UP | IN.RIGHT); GAME.run(12); GAME.run(1, IN.SPECIAL); GAME.run(8); shot('no ar: ' + C.JS.name);
    [A, B] = reset(260); GAME.run(1, IN.UP); GAME.run(12); GAME.run(1, IN.SPECIAL | IN.DOWN); GAME.run(9); shot('no ar ↓: ' + C.JSD.name);
  `,

  monkMec: base + `
    let [A, B] = reset(260);
    GAME.run(20); shot('1. Prumo 0: o rival a prumo');
    prumo(B, 45); GAME.run(20); shot('2. VACILA (45): o fio do rival sai da base');
    prumo(B, 78); GAME.run(20); shot('3. FORA DO PRUMO (78): a base treme');
    [A, B] = reset(300); prumo(B, 70); GAME.run(1, 0, IN.UP); GAME.run(24); shot('4. descida de chumbo');
    for (let i = 0; i < 30 && B.st !== 'land'; i++) GAME.run(1);
    GAME.run(2); shot('5. pouso preso (landLag ' + B.landLag + ')');
    [A, B] = reset(110); prumo(B, 20); GAME.run(1, IN.SPECIAL | IN.DOWN); GAME.run(12); shot('6. Calço: o pé pesa (' + (B.noJump | 0) + ' quadros sem pular)');
    [A, B] = reset(100); prumo(B, 95); GAME.run(1, IN.LIGHT); GAME.run(5); shot('7. TOMBO! de costas (estava parado)');
    GAME.run(8); shot('8. de costas: os braços girando');
    GAME.run(18); shot('9. no chão');
    [A, B] = reset(175); prumo(B, 95); GAME.run(8, 0, IN.LEFT); GAME.run(1, IN.LIGHT, IN.LEFT); GAME.run(5, 0, IN.LEFT); shot('10. TOMBO! de cara (vinha andando para ele)');
    GAME.run(10); shot('11. de cara, aos pés dele');
    [A, B] = reset(100); prumo(B, 60); GAME.run(1, IN.HEAVY | IN.LEFT); GAME.run(20); shot('12. Quadril que Gira: cobra o Prumo');
  `,

  monkX: base + `
    let [A, B] = reset(220);
    B.hp = B.hpMax = 3000; A.meter = 100; prumo(B, 80); GAME.run(10);
    GAME.run(1, IN.SUPER); GAME.run(16); shot('crava o Ferro do Templo');
    for (let i = 0; i < 40; i++) { GAME.run(1); if (GAME.G.M.cine) break; }
    const G = GAME.G;
    // GAME.frames passa pelo laço de verdade (Present.camera): a câmera da cena aparece como no jogo
    const to = (f, nome) => {
      let k = 0;
      while (G.M.cine && G.M.cine.f < f && k++ < 400) GAME.frames(1);
      shot(nome + ' (f' + (G.M.cine ? G.M.cine.f : 'fim') + ')');
    };
    to(8, 'o fio de prumo aparece');
    to(40, 'gira a manivela: o baixo vira a parede de trás');
    to(52, 'bate na parede');
    to(86, 'a diagonal: escorrega pela rampa');
    to(97, 'encontra a palma');
    to(128, 'cruza por cima: o ferro de passagem');
    to(150, 'a outra parede');
    to(186, 'o baixo volta ao chão, triplicado');
    to(201, 'pisão de zhenjiao');
    to(250, 'assenta: a saia pesada balança e para');
    while (G.M.cine) GAME.frames(1);
    GAME.frames(16); shot('depois (dano ' + (3000 - B.hp) + ')');
  `,

  monkCombos: base + `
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
    roda('', IN.LIGHT, 'LC', 30, '1. LC');
    roda('F', IN.LIGHT, 'LCF', 26, '2. LCF');
    roda('D', IN.LIGHT, 'LCD', 22, '3. LCD');
    roda('U', IN.LIGHT, 'LCU', 30, '4. LCU');
    roda('B', IN.LIGHT, 'LCB', 16, '5. LCB');
    roda('', IN.KICK, 'KC', 24, '6. KC');
    roda('F', IN.KICK, 'KCF', 30, '7. KCF');
    roda('D', IN.KICK, 'KCD', 22, '8. KCD');
    roda('U', IN.KICK, 'KCU', 34, '9. KCU');
    roda('B', IN.KICK, 'KCB', 18, '10. KCB');
  `,

  monkFluido: (want = 'LC', passo = '4') => base + `
    const D = ${DIRS};
    const want = '${want}', dir = want.length > 2 ? want[2] : '', bit = want[0] === 'L' ? IN.LIGHT : IN.KICK;
    const [A, B] = reset(100);
    B.hp = B.hpMax = 3000;
    let fim = 0;
    for (let i = 0; i < 200 && A.mv !== want; i++) GAME.run(1, D[dir] | (i % 9 === 0 ? bit : 0));
    shot(want + ' f' + A.mf + ' · ' + C[want].name);
    for (let i = 0; i < 18 && fim < 2; i++) {
      GAME.run(${Number(passo) || 4});
      if (A.mv !== want) fim++;
      shot(want + ' f' + (A.mv === want ? A.mf : 'fim') + ' · Prumo ' + Math.round(B.grvPrumo || 0));
    }
  `,

  // um golpe em filme, quadro a quadro (ex.: monkFilme:SB:2:200); de perto
  monkFilme: (id = 'SB', passo = '2', dist = '200', z = '1.5') => base + `
    const [A, B] = reset(${Number(dist) || 200});
    B.hp = B.hpMax = 3000;
    if (C['${id}'].air) { A.y = -150; A.vy = 0; A.st = 'air'; }
    startMove(GAME.G.M, A, '${id}', 0);
    for (let i = 0; i < 16 && A.st === 'attack'; i++) {
      for (let k = 0; k < ${Number(passo) || 2}; k++) { Camera.over = { x: (A.x + B.x) / 2, y: -120, z: ${Number(z) || 1.5}, w: 1 }; GAME.run(1); }
      shot('${id} f' + A.mf + ' · ' + C['${id}'].name);
    }
  `,

  // de perto: a guarda (cavalo, a bola nas palmas) e o andar de pés planos, para ler os joelhos fora da saia
  monkLoco: base + `
    let [A] = reset(420);
    perto(A, 1.7, 40); shot('guarda: cavalo baixo, a bola nas palmas');
    perto(A, 1.7, 30); shot('guarda (respira)');
    for (let i = 0; i < 6; i++) { perto(A, 1.7, 5, IN.RIGHT); shot('andando ' + (i + 1)); }
    perto(A, 1.7, 1, IN.LEFT); perto(A, 1.7, 8, IN.LEFT); shot('recuando');
  `,

  // a silhueta da guarda: parada (a bola nas palmas), respirando, em alerta, defendendo e de longe (escala do jogo)
  monkGuarda: base + `
    let [A, B] = reset(420);
    perto(A, 2.1, 40); shot('guarda: a palma da frente por cima, a de trás por baixo');
    perto(A, 2.1, 70); shot('guarda (respira)');
    [A, B] = reset(200); perto(A, 2.1, 30); shot('alerta: afunda e abre as palmas');
    [A, B] = reset(170); GAME.run(1, IN.BLOCK, IN.HEAVY); for (let i = 0; i < 30 && A.st !== 'blockstun'; i++) perto(A, 1.9, 1, IN.BLOCK); perto(A, 1.9, 2, IN.BLOCK); shot('defendendo: ' + A.st);
    [A, B] = reset(420); perto(A, 1.0, 40); shot('guarda na escala do jogo');
    [A, B] = reset(420); perto(A, 0.6, 40); shot('guarda de longe');
  `,

  monkPerto: base + `
    let [A] = reset(380);
    perto(A, 2.25, 50); shot('guarda: mala de chumbo, Ferro do Templo, coque');
    [A] = reset(380); A.face = -1; perto(A, 2.25, 30); A.face = 1; shot('o selo 垂 nas costas');
    [A] = reset(380); perto(A, 2.1, 1, IN.SPECIAL); perto(A, 2.1, 10); shot('o ferro na ponta do mala');
    [A] = reset(220); perto(A, 1.95, 1, IN.HEAVY | IN.DOWN); perto(A, 1.95, 12); shot('Assentar: o pisão');
  `,

  monkLutas: `
    for (const b of ['tide', 'koi', 'kane', 'storm']) {
      GAME.start({ p1: 'monk', p2: b, stage: 'temple', cpu: ['aggressive', 'chaotic'], skipIntro: true, seed: b.length * 7 + 3 });
      GAME.G.M.fighters[0].meter = 100;
      for (let k = 0; k < 2; k++) {
        GAME.frames(300);
        const O = GAME.G.M.fighters[1];
        shot('monge x ' + b + ' t' + (k + 1) + ' · Prumo ' + Math.round(O.grvPrumo || 0));
      }
    }
  `,
};
