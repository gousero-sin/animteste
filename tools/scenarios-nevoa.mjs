// Capturas do Monge da Névoa (versão final, motor 4.5):
//   node tools/shot.mjs nevoa       out/final45/nevoa/base.png --cols 4      visual, locomoção e golpes de base
//   node tools/shot.mjs nevoa2      out/final45/nevoa/especiais.png          especiais, Fogo Interior, Água Mole, aéreos
//   node tools/shot.mjs nevoaVapor  out/final45/nevoa/vapor.png              o Ciclo: Fervura, Vapor, trilha, condensar, chuva, Dissipado
//   node tools/shot.mjs nevoaX      out/final45/nevoa/supremo.png            Monção, quadro a quadro
//   node tools/shot.mjs nevoaXFinal out/final45/nevoa/acab-supremo-final.png   o golpe final, quadro a quadro
//   node tools/shot.mjs nevoaFluido:<combo> out/final45/nevoa/combo-<combo>.png
//   node tools/shot.mjs nevoaPerto  out/final45/nevoa/perto.png              de perto, no templo claro e num palco escuro
//   node tools/shot.mjs nevoaVitrine out/final45/nevoa/vitrine.png           vitrine no templo (a casa dele)
const base = `
  const C = CHARS.nevoa.moves;
  const reset = (dist, b = 'storm', st = 'temple') => { GAME.reset('nevoa', b, st); const [A, B] = GAME.G.M.fighters; A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1; GAME.run(14); HUD.ann.length = 0; return [A, B]; };
  const calor = (A, v) => nvoSetHeat(GAME.G.M, A, v, 'captura');
  const perto = (A, z = 2.2, n = 1, bits = 0, dy = 110) => { for (let i = 0; i < n; i++) { Camera.over = { x: A.x + A.face * 30, y: A.y - dy, z, w: 1 }; GAME.run(1, typeof bits === 'function' ? bits(i) : bits); } };
`;
const FIRST = `{ LC: ['L1', IN.LIGHT, 0], LCF: ['LF', IN.LIGHT, IN.RIGHT], LCD: ['LD', IN.LIGHT, IN.DOWN], LCU: ['LU', IN.LIGHT, IN.UP], LCB: ['LB', IN.LIGHT, IN.LEFT], KC: ['K', IN.KICK, 0], KCF: ['KF', IN.KICK, IN.RIGHT], KCD: ['KD', IN.KICK, IN.DOWN], KCU: ['KU', IN.KICK, IN.UP], KCB: ['KB', IN.KICK, IN.LEFT] }`;

export default {
  nevoa: base + `
    let [A, B] = reset(380);
    GAME.run(40); shot('guarda: o S, a sombrinha no ombro');
    GAME.run(14, IN.RIGHT); shot('andando');
    [A, B] = reset(600); GAME.run(1, IN.RIGHT); GAME.run(2); GAME.run(1, IN.RIGHT); GAME.run(16, IN.RIGHT); shot('correndo: ' + A.st);
    [A, B] = reset(340); GAME.run(1, IN.UP); GAME.run(7); shot('pulo: subindo');
    GAME.run(9); shot('pulo: ápice');
    GAME.run(9); shot('pulo: caindo (gota)');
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
  nevoa2: base + `
    let A, B;
    const esp = (bits, n, nome, dist = 220, heat = 60) => { [A, B] = reset(dist); calor(A, heat); GAME.run(1, bits); GAME.run(n); shot(nome); };
    esp(IN.SPECIAL, 10, C.SN.name, 300);
    esp(IN.SPECIAL, 18, C.SN.name + ': as gotas', 300);
    esp(IN.SPECIAL | IN.RIGHT, 6, C.SF.name + ' (bruma)', 260);
    esp(IN.SPECIAL | IN.RIGHT, 14, C.SF.name + ' (a haste sai)', 260);
    esp(IN.SPECIAL | IN.DOWN, 8, C.SD.name + ': o estouro', 160);
    esp(IN.SPECIAL | IN.DOWN, 8, 'Bafo Frio (corpo frio)', 160, 20);
    esp(IN.SPECIAL | IN.UP, 9, C.SU.name, 140);
    esp(IN.SPECIAL | IN.LEFT, 10, C.SB.name + ' (copa de escudo)', 260);
    [A, B] = reset(150); GAME.run(1, IN.SPECIAL | IN.LEFT); GAME.run(5); GAME.run(1, 0, IN.HEAVY); GAME.run(12); shot('segurou: ' + C.NSB.name);
    esp(IN.HEAVY | IN.DOWN, 20, C.HD.name + ' (sentado)', 300, 20);
    esp(IN.HEAVY | IN.DOWN, 35, C.HD.name + ' (palma de vapor)', 160, 20);
    esp(IN.HEAVY | IN.LEFT, 21, C.HB.name + ' (o terceiro pingo)', 160);
    [A, B] = reset(240); GAME.run(1, IN.UP | IN.RIGHT); GAME.run(9); GAME.run(1, IN.SPECIAL); GAME.run(9); shot('no ar: ' + C.JS.name);
    [A, B] = reset(240); GAME.run(1, IN.UP | IN.RIGHT); GAME.run(9); GAME.run(1, IN.HEAVY); GAME.run(9); shot('no ar: ' + C.JH.name);
    [A, B] = reset(200); GAME.run(1, IN.UP); GAME.run(10); GAME.run(1, IN.HEAVY | IN.DOWN); GAME.run(11); shot('no ar ↓: ' + C.JHD.name);
    [A, B] = reset(300); calor(A, 70); GAME.run(50); shot('Fervura: o vapor e a chaleira');
  `,
  // o Ciclo da Névoa passo a passo, com o HUD
  nevoaVapor: base + `
    let [A, B] = reset(520);
    calor(A, 80); GAME.run(1, IN.SPECIAL | IN.DOWN); GAME.run(8); shot('Ferver: o estouro (' + Math.round(A.nvoHeat) + ')');
    GAME.run(8); shot('Vapor: a nuvem sobe (' + Math.round(A.nvoHeat) + ')');
    GAME.run(30, IN.RIGHT); shot('Vapor pilotado: a trilha');
    GAME.run(30, IN.RIGHT | IN.UP); shot('trilha de ' + A.nvoTrail.length + ' gotas');
    GAME.run(1, IN.HEAVY); GAME.run(4); shot('condensa: Bica do Telhado (segura)');
    GAME.run(6); shot('desce cravando; a trilha chove');
    GAME.run(10); shot('a chuva da trilha');
    [A, B] = reset(520); calor(A, 80); GAME.run(1, IN.SPECIAL | IN.DOWN); GAME.run(14); GAME.run(26, IN.RIGHT); GAME.run(1, IN.SPECIAL); GAME.run(5); shot('Garoa: desce reto');
    GAME.run(14); shot('Garoa: pousa e abre a copa de lado');
    [A, B] = reset(520); calor(A, 80); GAME.run(1, IN.SPECIAL | IN.DOWN); GAME.run(14); GAME.run(26, IN.RIGHT); GAME.run(1, IN.LIGHT); GAME.run(5); shot('Pingo Grosso');
    [A, B] = reset(520); calor(A, 37); GAME.run(1, IN.SPECIAL | IN.DOWN); GAME.run(60); shot('Dissipado: ajoelhado, sem calor');
    [A, B] = reset(300, 'tide'); calor(A, 90); GAME.run(1, IN.SPECIAL | IN.DOWN); GAME.run(20); GAME.run(1, 0, IN.SPECIAL); GAME.run(14, IN.RIGHT); shot('a nuvem absorve: ' + Math.round(A.nvoHeat));
    [A, B] = reset(300); calor(A, 20); GAME.run(30); shot('Corpo Frio (20)');
  `,
  nevoaX: base + `
    let [A, B] = reset(220); A.meter = 100; calor(A, 80);
    GAME.run(1, IN.SUPER); GAME.run(18); shot('supremo: ' + C.X.name + ' (a estocada)');
    let k = 0; while (!GAME.G.M.cine && k++ < 120) GAME.run(1);
    for (const f of [18, 34, 70, 104, 128, 172, 200, 230, 250, 262, 290]) { while (GAME.G.M.cine && GAME.G.M.cine.f < f) GAME.run(1); shot('Monção ' + f); }
  `,
  // o golpe final da Monção quadro a quadro, de perto (as pedras do Kairos viram gotas)
  nevoaXFinal: base + `
    let [A, B] = reset(220); A.meter = 100; calor(A, 80);
    GAME.run(1, IN.SUPER); GAME.run(18);
    let k = 0; while (!GAME.G.M.cine && k++ < 120) GAME.run(1);
    for (const f of [246, 249, 250, 251, 252, 254, 257, 262, 270]) {
      while (GAME.G.M.cine && GAME.G.M.cine.f < f) GAME.run(1);
      const D = Debris && Debris.kinds ? Debris.kinds : {}, n = q => (D[q] ? D[q].items.length : 0);
      shot('Monção ' + f + ' · pedras ' + n('rock') + ' · gotas ' + n('nvoGota'));
    }
  `,
  // um combo fluido, do primeiro golpe ao fim
  nevoaFluido: (id = 'LC') => base + `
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
  // de perto: no templo claro e no palco escuro, 100% e 30%
  nevoaPerto: base + `
    let [A, B] = reset(420);
    perto(A, 2.6, 40); shot('templo: de perto');
    perto(A, 2.6, 1, IN.SPECIAL | IN.LEFT); perto(A, 2.6, 9); shot('a copa aberta (anil translúcido)');
    [A, B] = reset(420); calor(A, 80); perto(A, 2.6, 40); shot('Fervura: brasa no peito, contas âmbar');
    [A, B] = reset(420, 'storm', 'lava'); perto(A, 2.6, 40); shot('palco escuro');
    [A, B] = reset(420, 'storm', 'lava'); calor(A, 80); GAME.run(1, IN.SPECIAL | IN.DOWN); GAME.run(30); Camera.over = { x: A.x, y: A.y - 130, z: 2.2, w: 1 }; GAME.run(1); shot('a nuvem: o tamanho da caixa');
    [A, B] = reset(420); Camera.over = { x: 0, y: -110, z: 0.6, w: 1 }; GAME.run(30); shot('30%: a silhueta em S');
  `,
  // vitrine na casa dele (o templo), como a da Iara e do Koi
  nevoaVitrine: base + `
    let [A, B] = reset(380);
    perto(A, 2.3, 40, 0, 105); shot('guarda');
    perto(A, 2.3, 10, IN.RIGHT, 105); shot('andando');
    [A, B] = reset(200); perto(A, 2.3, 1, IN.LIGHT, 105); perto(A, 2.3, 4, 0, 105); shot(C.L1.name);
    [A, B] = reset(200); perto(A, 2.0, 1, IN.HEAVY, 105); perto(A, 2.0, 11, 0, 105); shot(C.H.name);
    [A, B] = reset(260); perto(A, 2.0, 1, IN.SPECIAL, 105); perto(A, 2.0, 11, 0, 105); shot(C.SN.name);
    [A, B] = reset(200); perto(A, 2.0, 1, IN.KICK, 105); perto(A, 2.0, 7, 0, 105); shot(C.K.name);
  `,
};
