// Cenários de captura da Lança da Tempestade (motor 4.0): node tools/shot.mjs stormPerto / stormGolpes / stormSelecao /
// stormLutas / stormX / stormFilme:<golpe>:<passo>. A vitrine genérica também serve: vitrine:storm.
const base = `
  const reset = (dist, foe = 'monk', st = 'storm') => { GAME.reset('storm', foe, st); const [A, B] = GAME.G.M.fighters; A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1; GAME.run(14); HUD.ann.length = 0; return [A, B]; };
  const near = (A, z = 2.1, n = 1, bits = 0) => { for (let i = 0; i < n; i++) { Camera.over = { x: A.x + A.face * 60, y: A.y - 110, z, w: 1 }; GAME.run(1, typeof bits === 'function' ? bits(i) : bits); } };
`;

export default {
  // o personagem de perto: guarda, andar, correr, salto com a vara, hélice, e os golpes que mostram a lança
  stormPerto: (st = 'storm') => base + `
    let [A, B] = reset(420, 'monk', '${st}'); near(A, 2.2, 40); shot('guarda');
    near(A, 2.2, 14, IN.RIGHT); shot('andando');
    near(A, 1.8, 30, IN.RIGHT); shot('correndo');
    [A, B] = reset(420, 'monk', '${st}'); near(A, 1.6, 1, IN.UP); near(A, 1.6, 3); shot('crava a vara');
    near(A, 1.4, 9); shot('salto com a vara');
    near(A, 1.4, 1, IN.UP); near(A, 1.4, 8); shot('hélice (pulo duplo)');
    [A, B] = reset(240, 'monk', '${st}'); near(A, 2.0, 1, IN.LIGHT); near(A, 2.0, 6); shot('estocada');
    [A, B] = reset(240, 'monk', '${st}'); near(A, 2.0, 1, IN.HEAVY); near(A, 2.0, 9, IN.HEAVY); shot('golpe do trovão: carregando');
    near(A, 2.0, 30, IN.HEAVY); shot('carga cheia');
    [A, B] = reset(300, 'monk', '${st}'); near(A, 1.8, 1, IN.SPECIAL); near(A, 1.8, 12); shot('giro defensivo');
    [A, B] = reset(420, 'monk', '${st}'); near(A, 1.8, 1, IN.SPECIAL | IN.DOWN); near(A, 1.8, 16); shot('raio do céu: chamando');
  `,
  // golpes de base e especiais em plano médio, contra o monge (golpe em quem está de pé)
  stormGolpes: (foe = 'monk', st = 'storm') => base + `
    const C = CHARS.storm.moves;
    const golpe = (bits, n, nome, dist = 180) => { const [A, B] = reset(dist, '${foe}', '${st}'); Camera.over = { x: (A.x + B.x) / 2, y: -120, z: 1.25, w: 1 }; GAME.run(1, bits); for (let i = 0; i < n; i++) { Camera.over = { x: (A.x + B.x) / 2, y: Math.min(A.y, B.y) - 120, z: 1.25, w: 1 }; GAME.run(1); } shot(nome); };
    golpe(IN.LIGHT, 7, 'leve: ' + C.L1.name);
    golpe(IN.HEAVY, 15, 'pesado: ' + C.H.name);
    golpe(IN.HEAVY | IN.RIGHT, 14, '→ pesado: ' + C.HF.name, 300);
    golpe(IN.HEAVY | IN.DOWN, 15, '↓ pesado: ' + C.HD.name);
    golpe(IN.KICK | IN.RIGHT, 11, '→ chute: ' + C.KF.name);
    golpe(IN.SPECIAL, 14, 'especial: ' + C.SN.name);
    golpe(IN.SPECIAL | IN.RIGHT, 11, '→ especial: ' + C.SF.name, 420);
    golpe(IN.SPECIAL | IN.UP, 24, '↑ especial: ' + C.SU.name, 300);
    golpe(IN.SPECIAL | IN.DOWN, 27, '↓ especial: ' + C.SD.name, 420);
    golpe(IN.SPECIAL | IN.LEFT, 12, '← especial: ' + C.SB.name);
  `,
  // tela de seleção real, com o cursor na lança (a prévia usa o boneco sem estado de luta)
  stormSelecao: `
    GAME.screen('select', { mode: 'cpu', pick: ['storm', null] }); GAME.frames(40); shot('seleção: lança');
    GAME.frames(90); shot('seleção: prévia dos golpes');
    GAME.frames(90); shot('seleção: mais tarde');
  `,
  // lutas de verdade (IA contra IA), em cenário claro e escuro
  stormLutas: `
    const lutas = [['monk', 'temple'], ['ice', 'storm'], ['reaper', 'lava']];
    for (const [b, st] of lutas) {
      GAME.start({ p1: 'storm', p2: b, stage: st, cpu: ['aggressive', 'chaotic'], skipIntro: true, seed: b.length * 7 + 3 });
      GAME.run(150); shot('luta: lança × ' + b + ' (' + st + ')');
      GAME.run(160); shot('luta: lança × ' + b + ' mais tarde');
    }
  `,
  // o supremo do começo ao fim
  stormX: (st = 'storm') => base + `
    const [A, B] = reset(260, 'monk', '${st}'); A.meter = 100;
    GAME.run(1, IN.SUPER); GAME.run(20); shot('supremo: o céu desce na lança');
    GAME.run(34); shot('supremo: arremesso');
    let k = 0; while (!GAME.G.M.cine && k++ < 120) GAME.run(1);
    for (const f of [18, 33, 51, 86, 96, 104, 108, 124]) { while (GAME.G.M.cine && GAME.G.M.cine.f < f) GAME.run(1); shot('cinemática ' + f); }
  `,
  // poses de perto, sem acertar ninguém (oponente longe): stormPose:<golpe>:<quadros separados por vírgula>:<zoom>
  // o quadro é o do golpe (A.mf); ar = 1 começa no alto, para os golpes aéreos
  stormPose: (id = 'L1', frames = '0,4,7,10,15,22', z = '2', ar = '0') => base + `
    const [A, B] = reset(900, 'monk');
    B.x = 1400;
    for (let i = 0; i < 40; i++) { Camera.over = { x: A.x + A.face * 70, y: Math.min(A.y, 0) - 110, z: ${Number(z)}, w: 1 }; GAME.run(1); }
    if (${Number(ar)}) { A.y = -260; A.vy = 0; A.st = 'air'; A.jumps = 1; A.anim = 'fall'; A.aseq++; }
    startMove(GAME.G.M, A, '${id}', 0);
    const want = [${frames}];
    let k = 0;
    for (let i = 0; i < 120 && k < want.length; i++) {
      Camera.over = { x: A.x + A.face * 70, y: Math.min(A.y, 0) - 110, z: ${Number(z)}, w: 1 };
      if (${Number(ar)} && A.mv && A.mf < want[want.length - 1]) { A.y = Math.min(A.y, -260); A.vy = Math.min(A.vy, 0); }
      if (A.mv === '${id}' && A.mf >= want[k]) { shot('${id} ' + A.mf); k++; continue; }
      GAME.run(1);
      if (A.mv !== '${id}' && k < want.length) { shot('${id} fim ' + A.st); k++; }
    }
  `,
  // um golpe quadro a quadro: stormFilme:<golpe>:<passo>:<dist>:<quadros>
  stormFilme: (id = 'L1', passo = '3', dist = '160', n = '36', foe = 'monk') => base + `
    const [A, B] = reset(${Number(dist)}, '${foe}');
    startMove(GAME.G.M, A, '${id}', 0);
    const fr = () => { Camera.over = { x: (A.x + B.x) / 2, y: Math.min(A.y, B.y) * 0.8 - 110, z: 1.5, w: 1 }; GAME.run(1); };
    for (let i = 1; i <= ${Number(n)}; i++) { fr(); if (i % ${Number(passo)} === 0) shot('${id} q' + i + ' [' + (A.mv || A.st) + ' ' + A.mf + ']'); }
  `,
};
