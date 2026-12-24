// Cenários de captura da Filó, a Rendeira de Oito Patas (id filo; motor 5.0; docs/fenomenos/ficha-filo.md). Casa: mercado.
// uso: node tools/shot.mjs filoPerto out/fenomenos/filo/perto.png --cols 3 --scale 1 --motor 5
const RESET = (foe = 'tide', stage = 'mercado') => `
  const reset = (dist, b = '${foe}', st = '${stage}') => { GAME.reset('filo', b, st); const [A, B] = GAME.G.M.fighters; A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1; GAME.run(14); HUD.ann.length = 0; return [A, B]; };
  const near = (A, z = 2.1, n = 1, bits = 0, dy = 104, foeBits = 0) => { for (let i = 0; i < n; i++) { Camera.over = { x: A.x + A.face * 10, y: A.y - dy, z, w: 1 }; GAME.run(1, typeof bits === 'function' ? bits(i) : bits, foeBits); HUD.ann.length = 0; } };
  const free = () => { Camera.over = null; };
  const film = (A, z, n, every, label, bits = 0, foeBits = 0, dy = 104) => { for (let i = 0; i < n; i++) { near(A, z, 1, bits, dy, foeBits); if (i % every === 0) shot(label + ' ' + i + ' ' + (A.mv ? A.mv + ' ' + A.mf : A.st)); } };
`;
const FIRST = `const FIRST = { LC: [IN.LIGHT, 0], LCF: [IN.LIGHT, 'F'], LCD: [IN.LIGHT, IN.DOWN], LCU: [IN.LIGHT, IN.UP], LCB: [IN.LIGHT, 'B'], KC: [IN.KICK, 0], KCF: [IN.KICK, 'F'], KCD: [IN.KICK, IN.DOWN], KCU: [IN.KICK, IN.UP], KCB: [IN.KICK, 'B'] };`;

export default {
  // de muito perto: corpo, roupa, patas, mãos, rosto
  filoPerto: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(700); near(A, 2.6, 40, 0, 118); shot('parada');
    near(A, 2.6, 12, IN.RIGHT, 118); shot('andando');
    [A, B] = reset(700); A.face = -1; near(A, 2.6, 30, 0, 118); shot('virada');
    [A, B] = reset(700); near(A, 2.6, 1); startMove(GAME.G.M, A, 'H', 0); near(A, 2.6, 11, 0, 118); shot('Agulhada Dupla');
    [A, B] = reset(700); near(A, 2.6, 1); startMove(GAME.G.M, A, 'KF', 0); near(A, 2.6, 11, 0, 118); shot('Balanço de Tamanco');
    [A, B] = reset(700); near(A, 2.6, 1); startMove(GAME.G.M, A, 'SU', 0); near(A, 2.2, 10, 0, 160); shot('Ponto Alto');
  `,
  filoParado: (foe = 'tide') => `${RESET(foe)} let [A, B] = reset(700); film(A, 2, 120, 10, 'parada');`,
  // o andar, quadro a quadro: para os dois lados, correndo e freando
  filoAndar: (foe = 'tide', modo = 'frente') => `${RESET(foe, 'lux')}
    let [A, B] = reset(900); A.x = '${modo}' === 'tras' ? 0 : -400; B.x = 800; near(A, 1.9, 40);
    if ('${modo}' === 'frente') film(A, 1.9, 40, 2, 'frente', IN.RIGHT);
    if ('${modo}' === 'tras') film(A, 1.9, 40, 2, 'trás', IN.LEFT);
    if ('${modo}' === 'corre') { A.x = -700; near(A, 1.9, 1, IN.RIGHT); near(A, 1.9, 2, 0); film(A, 1.9, 36, 2, 'corre', IN.RIGHT); film(A, 1.9, 24, 3, 'freia', 0); }
  `,
  filoPulo: (foe = 'tide') => `${RESET(foe)} let [A, B] = reset(800); near(A, 1.6, 1, IN.UP, 150); film(A, 1.6, 64, 4, 'pulo', 0, 0, 130);`,
  // a renda: fincar, vibrar, correr, fechar, laçar
  filoRenda: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(620); free(); const mv = id => startMove(GAME.G.M, A, id, 0), clean = () => { HUD.ann.length = 0; };
    mv('SN'); GAME.run(12); clean(); shot('Alfinete: o bilro voa'); GAME.run(40); clean(); shot('fio baixo');
    mv('SU'); GAME.run(10); clean(); shot('Ponto Alto'); GAME.run(40); clean();
    A.x -= 40; B.x = A.x + 210; GAME.run(3); clean(); shot('encostou: vibra e cede'); GAME.run(5); clean(); shot('a onda corre');
    mv('SF'); GAME.run(12); clean(); shot('sobe na linha'); GAME.run(5); clean(); shot('corre no fio'); GAME.run(5); clean(); shot('chegou');
    [A, B] = reset(700); for (const id of ['SN', 'SU', 'SN']) { mv(id); GAME.run(60); A.x += 24; } B.x = A.x + 170; GAME.run(2); mv('SD'); GAME.run(14); clean(); shot('fechar: aviso'); GAME.run(5); clean(); shot('a rede fecha'); GAME.run(12); clean(); shot('depois');
    [A, B] = reset(160); mv('HB'); GAME.run(18); clean(); shot('Laçada'); B.x = A.x + 420; GAME.run(12); clean(); shot('puxa de volta');
  `,
  filoCorrida: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(760); startMove(GAME.G.M, A, 'SU', 0); GAME.run(60); B.x = 500; startMove(GAME.G.M, A, 'SF', 0);
    for (let i = 0; i < 48; i++) { Camera.over = { x: A.x + 60, y: A.y - 80, z: 1.4, w: 1 }; GAME.run(1); HUD.ann.length = 0; if (i % 3 === 0) shot('corrida ' + i + ' ' + A.mv + ' ' + A.mf); }
  `,
  filoHud: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(700); free(); for (const id of ['SN', 'SU', 'SN']) { startMove(GAME.G.M, A, id, 0); GAME.run(60); HUD.ann.length = 0; shot('HUD ' + id); A.x += 20; }
    B.x = A.x + 150; GAME.run(3); HUD.ann.length = 0; shot('tenso');
    GAME.reset('filo', 'filo', 'mercado'); const [P, Q] = GAME.G.M.fighters; P.x = -330; Q.x = 330; GAME.run(14); startMove(GAME.G.M, P, 'SN', 0); startMove(GAME.G.M, Q, 'SU', 0); GAME.run(60); HUD.ann.length = 0; shot('espelho: linho e anil');
  `,
  filoSupremo: (foe = 'tide', canto = '0') => `${RESET(foe)}
    let [A, B] = reset(200); const c = ${canto}; if (c) { B.x = c * (ARENA.half - 90); A.x = B.x - c * 150; A.face = c; B.face = -c; GAME.run(2); }
    A.meter = 100; const step = (n, b = 0) => { for (let i = 0; i < n; i++) { GAME.run(1, b); Present.camera(GAME.G, 1 / 60); Camera.update(Display.view, GAME.G.M); } };
    step(1, IN.SUPER); step(18); shot('supremo: o arremesso');
    let k = 0; while (!GAME.G.M.cine && k++ < 120) step(1);
    for (const f of [16, 40, 62, 78, 84, 98, 104, 120, 126, 144, 156, 176, 184, 190, 206, 226]) { while (GAME.G.M.cine && GAME.G.M.cine.f < f) step(1); shot('cinemática ' + f); }
    step(40); shot('depois');
  `,
  filoMotor5: (foe = 'kane') => `${RESET(foe)}
    let [A, B] = reset(130); A.hp = 900; near(A, 1.5, 1, 0, 100, IN.HEAVY); film(A, 1.5, 40, 5, 'apanha', 0, 0, 100);
    [A, B] = reset(130); near(A, 1.5, 1, IN.BLOCK, 100, IN.HEAVY); film(A, 1.5, 24, 8, 'defende', IN.BLOCK, 0, 100);
    [A, B] = reset(120); near(A, 1.5, 1, 0, 100, IN.HEAVY | IN.UP); film(A, 1.2, 100, 10, 'lançada', 0, 0, 60);
  `,
  filoKo: (foe = 'kane') => `${RESET(foe)}
    let [A, B] = reset(130); A.hp = 8; A.x = 200; B.x = 330; GAME.run(1, 0, IN.HEAVY);
    for (let i = 0; i < 150; i++) { Camera.over = { x: A.x, y: -90, z: 1.4, w: 1 }; GAME.run(1); HUD.ann.length = 0; if (i % 10 === 0 && i >= 10) shot('nocaute ' + i + ' ' + A.st); }
  `,
  filoCombos: (foe = 'tide', which = 'LCU,KCF,LCB') => `${RESET(foe)} ${FIRST}
    for (const fin of '${which}'.split(',')) {
      let [A, B] = reset(100); free(); const [bit, d] = FIRST[fin], C = CHARS.filo.moves; let t0 = -1;
      for (let i = 0; i < 220; i++) {
        const fwd = B.x >= A.x ? IN.RIGHT : IN.LEFT, back = fwd === IN.RIGHT ? IN.LEFT : IN.RIGHT, dir = d === 'F' ? fwd : d === 'B' ? back : d;
        Camera.over = { x: (A.x + B.x) / 2, y: -130, z: 1.5, w: 1 };
        GAME.run(1, A.mv === fin ? 0 : dir | (i % 3 === 0 ? bit : 0)); HUD.ann.length = 0;
        if (A.mv === fin && t0 < 0) t0 = A.mf;
        if (t0 >= 0) { if (A.mv !== fin) break; if ([4, 8, 13, 18, 21, 26, 30, 34, 37, 42, 45, 50].includes(A.mf) && !GAME.G.M.hitstop) shot(C[fin].name + ' ' + A.mf); }
      }
    }
  `,
  filoKit: (foe = 'tide', ids = 'L1,L2,H,HF,HU,K,KD,SN,SF,SD,SU,SB,HD,HB,LF,LU,LD,LB,KF,KU,KB,LF2,LU2,LD2,LB2,K2,KF2,KU2,KD2,KB2') => `${RESET(foe)}
    for (const id of '${ids}'.split(',')) {
      let [A, B] = reset(id === 'SN' ? 300 : 170); const m = CHARS.filo.moves[id]; startMove(GAME.G.M, A, id, 0);
      Camera.over = { x: (A.x + B.x) / 2, y: -120, z: 1.7, w: 1 }; GAME.run((m.hits[0] ? m.hits[0].f : m.s) + 1); HUD.ann.length = 0; shot(id + ' ' + m.name);
    }
  `,
  filoAereos: (foe = 'tide', ids = 'JL,JK,JH,JLD,JHD,JKD,JS,JSD') => `${RESET(foe)}
    for (const id of '${ids}'.split(',')) {
      let [A, B] = reset(160); GAME.run(1, IN.UP); GAME.run(13); const m = CHARS.filo.moves[id]; startMove(GAME.G.M, A, id, 0);
      Camera.over = { x: (A.x + B.x) / 2, y: -190, z: 1.4, w: 1 };
      if (id === 'JS') { GAME.run(12); HUD.ann.length = 0; shot('JS pendurada'); GAME.run(11); } else GAME.run(m.hits[0].f + 1); HUD.ann.length = 0; shot(id + ' ' + m.name);
    }
  `,
  // virando de lado, quadro a quadro
  filoVira: (foe = 'tide') => `${RESET(foe)} let [A, B] = reset(300); near(A, 2.4, 20, 0, 118); B.x = A.x - 260; for (let i = 0; i < 12; i++) { near(A, 2.4, 1, i < 3 ? IN.LEFT : 0, 118); shot('vira ' + i + ' ' + (GAME.G.views[0].S.face || 0).toFixed(2)); }`,
  filoCena: (foe = 'tide') => `${RESET(foe)}
    GAME.reset('filo', '${foe}', 'mercado'); let A = GAME.G.M.fighters[0];
    for (let i = 0; i < 148; i++) { Camera.over = { x: A.x, y: Math.min(-120, A.y - 100), z: 1.5, w: 1 }; GAME.run(1); HUD.ann.length = 0; if (i % 18 === 0) shot('intro ' + i); }
    let [P, Q] = reset(130); Q.hp = 1; GAME.run(1, IN.HEAVY);
    for (let i = 0; i < 330; i++) { Camera.over = { x: P.x, y: -120, z: 1.6, w: 1 }; GAME.run(1); HUD.ann.length = 0; if (P.st === 'victory' && i % 16 === 0) shot('vitória ' + i); }
  `,
  filoPequena: (foe = 'tide') => `${RESET(foe)}
    for (const st of ['lux', 'necropole', 'lava', 'abismo', 'mercado']) {
      let [A, B] = reset(380, '${foe}', st); free(); startMove(GAME.G.M, A, 'SN', 0); GAME.run(50); HUD.ann.length = 0; shot(st); B.x = A.x + 180; GAME.run(3); HUD.ann.length = 0; shot(st + ' vibra');
    }
  `,
};
