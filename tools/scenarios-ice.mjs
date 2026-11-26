// Capturas do Monge do Gelo (versão final, motor 4.5): node tools/shot.mjs gelo / gelo2 / geloBloco / geloX / geloPerto /
// geloParado / geloReacao / geloLutas / geloIABloco / geloSelecao / geloFilme:<golpe>:<passo> / geloFluido:<combo>:<passo>.
// Saída combinada da versão final: out/final45/ice/.
const base = `
  const C = CHARS.ice.moves;
  // posições absolutas antes de a vista nascer (mudar x depois arrasta pano e fitas do rival como teletransporte)
  const resetAt = (ax, bx, b = 'storm', st = 'temple') => { GAME.reset('ice', b, st); const [A, B] = GAME.G.M.fighters; A.x = ax; B.x = bx; A.face = 1; B.face = -1; GAME.run(14); HUD.ann.length = 0; return [A, B]; };
  const reset = (dist, b = 'storm', st = 'temple') => { GAME.reset('ice', b, st); const [A, B] = GAME.G.M.fighters; A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1; GAME.run(14); HUD.ann.length = 0; return [A, B]; };
  // põe a neve num valor (o mesmo caminho da simulação: mglAddNeve)
  const neve = (A, v) => { A.mglNeve = 0; mglAddNeve(GAME.G.M, A, v, 'captura'); };
  const perto = (A, z = 2.2, n = 1, bits = 0) => { for (let i = 0; i < n; i++) { Camera.over = { x: A.x + A.face * 20, y: A.y - 110, z, w: 1 }; GAME.run(1, typeof bits === 'function' ? bits(i) : bits); } };
  const meio = (A, B, z = 1.3) => { Camera.over = { x: (A.x + B.x) / 2, y: Math.min(-110, (A.y + B.y) / 2 - 110), z, w: 1 }; };
`;
const INP = `{ L1: IN.LIGHT, L2: IN.LIGHT, H: IN.HEAVY, HF: IN.HEAVY | IN.RIGHT, HU: IN.HEAVY | IN.UP, HB: IN.HEAVY | IN.LEFT, HD: IN.HEAVY | IN.DOWN, K: IN.KICK, KF: IN.KICK | IN.RIGHT, KU: IN.KICK | IN.UP, KD: IN.KICK | IN.DOWN, KB: IN.KICK | IN.LEFT, SN: IN.SPECIAL, SF: IN.SPECIAL | IN.RIGHT, SD: IN.SPECIAL | IN.DOWN, SU: IN.SPECIAL | IN.UP, SB: IN.SPECIAL | IN.LEFT, X: IN.SUPER, LF: IN.LIGHT | IN.RIGHT, LU: IN.LIGHT | IN.UP, LD: IN.LIGHT | IN.DOWN, LB: IN.LIGHT | IN.LEFT }`;
const FIRST = `{ LC: ['L1', IN.LIGHT, 0], LCF: ['LF', IN.LIGHT, IN.RIGHT], LCD: ['LD', IN.LIGHT, IN.DOWN], LCU: ['LU', IN.LIGHT, IN.UP], LCB: ['LB', IN.LIGHT, IN.LEFT], KC: ['K', IN.KICK, 0], KCF: ['KF', IN.KICK, IN.RIGHT], KCD: ['KD', IN.KICK, IN.DOWN], KCU: ['KU', IN.KICK, IN.UP], KCB: ['KB', IN.KICK, IN.LEFT] }`;

export default {
  // visual, locomoção e golpes de base
  gelo: base + `
    let [A, B] = reset(380);
    neve(A, 60); GAME.run(40); shot('guarda (dois punhados na pá)');
    GAME.run(14, IN.RIGHT); shot('andando: a lâmina arrasta atrás');
    [A, B] = reset(560); GAME.run(1, IN.RIGHT); GAME.run(2); GAME.run(1, IN.RIGHT); GAME.run(16, IN.RIGHT); shot('correndo: ' + A.st);
    [A, B] = reset(340); GAME.run(1, IN.UP); GAME.run(8); shot('pulo: subindo');
    GAME.run(10); shot('pulo: ápice');
    GAME.run(10); shot('pulo: caindo');
    const golpe = (bits, n, nome, dist = 170) => { [A, B] = reset(dist); neve(A, 60); GAME.run(1, bits); GAME.run(n); shot(nome); };
    golpe(IN.LIGHT, 5, 'leve: ' + C.L1.name);
    [A, B] = reset(170); GAME.run(1, IN.LIGHT); GAME.run(8); GAME.run(1, IN.LIGHT); GAME.run(6); shot('leve › leve: ' + C.L2.name);
    golpe(IN.HEAVY, 13, 'pesado: ' + C.H.name);
    golpe(IN.HEAVY | IN.RIGHT, 14, '→ pesado: ' + C.HF.name, 240);
    golpe(IN.HEAVY | IN.UP, 11, '↑ pesado: ' + C.HU.name);
    golpe(IN.KICK, 8, 'chute: ' + C.K.name);
    golpe(IN.KICK | IN.DOWN, 9, '↓ chute: ' + C.KD.name);
    golpe(IN.KICK | IN.LEFT, 11, '← chute: ' + C.KB.name);
    [A, B] = reset(260); GAME.run(1, IN.UP | IN.RIGHT); GAME.run(10); GAME.run(1, IN.HEAVY); GAME.run(9); shot('no ar: ' + C.JH.name);
    [A, B] = reset(130); GAME.run(1, 0, IN.HEAVY); GAME.run(18); shot('apanhando: escora na lâmina');
  `,
  // especiais, ↓ e ← pesado, aéreos
  gelo2: base + `
    let A, B;
    const esp = (bits, n, nome, dist = 300, v = 60) => { [A, B] = reset(dist); neve(A, v); GAME.run(1, bits); GAME.run(n); meio(A, B, 1.25); GAME.run(1); shot(nome); };
    esp(IN.SPECIAL, 14, C.SN.name, 260);
    esp(IN.SPECIAL | IN.RIGHT, 12, C.SF.name + ' (socando o punhado)', 360);
    esp(IN.SPECIAL | IN.RIGHT, 26, C.SF.name + ' (a pedra desliza)', 420);
    esp(IN.SPECIAL | IN.RIGHT, 22, C.SF.name + ' (sem neve: o pó)', 260, 0);
    esp(IN.SPECIAL | IN.DOWN, 14, C.SD.name + ' (1ª pazada)', 170, 0);
    esp(IN.SPECIAL | IN.DOWN, 30, C.SD.name + ' (2ª pazada)', 170, 0);
    esp(IN.SPECIAL | IN.UP, 8, C.SU.name, 160);
    esp(IN.SPECIAL | IN.LEFT, 15, C.SB.name, 200);
    esp(IN.HEAVY | IN.DOWN, 16, C.HD.name, 170);
    esp(IN.HEAVY | IN.LEFT, 14, C.HB.name, 110);
    const aereo = (bits, n, nome) => { [A, B] = reset(170); neve(A, 60); GAME.run(1, IN.UP); GAME.run(9); GAME.run(1, bits); GAME.run(n); meio(A, B, 1.25); GAME.run(1); shot(nome); };
    aereo(IN.SPECIAL, 9, 'no ar: ' + C.JS.name);
    aereo(IN.SPECIAL | IN.DOWN, 12, 'no ar ↓: ' + C.JSD.name);
  `,
  // a mecânica passo a passo: a Pedra, o Bloco, a tacada, raspar à frente, a parede, o estilhaço, o degelo, o Vira-Pedra
  geloBloco: base + `
    let [A, B] = reset(380); neve(A, 90);
    GAME.run(1, IN.SPECIAL | IN.RIGHT); let k = 0; while (!B.mglBloco && k++ < 80) GAME.run(1);
    GAME.run(6); meio(A, B, 1.2); GAME.run(1); shot('a Pedra acerta: BLOCO (' + B.frozenT + ')');
    // a tacada (o monge chega por trás do Bloco) e raspar à frente
    A.x = B.x - 120; GAME.run(2);
    GAME.run(1, IN.HEAVY); GAME.run(13); meio(A, B, 1.0); GAME.run(1); shot('tacada: racha ' + B.mglRachas + ', ' + Math.round(B.mglVel) + ' u/s');
    for (let i = 0; i < 14; i++) { meio(A, B, 1.0); GAME.run(1, IN.RIGHT); } shot('raspando à frente (' + Math.round(B.mglVel) + ' u/s, sem perder)');
    // perto da parede: a Tacada de Pá (1100) leva o Bloco na parede, que devolve; a terceira racha estilhaça
    const W0 = ARENA.half - ARENA.wallPad;
    [A, B] = resetAt(W0 - 420, W0 - 310); mglComecaBloco(GAME.G.M, A, B, 160); GAME.run(2);
    GAME.run(1, IN.HEAVY | IN.DOWN); for (let i = 0; i < 70 && B.mglRachas < 2; i++) { meio(A, B, 0.9); GAME.run(1); }
    meio(A, B, 0.9); GAME.run(2); shot('a parede devolve: racha ' + B.mglRachas + ' (' + Math.round(B.mglVel) + ' u/s de volta)');
    for (let i = 0; i < 70 && B.mglBloco && B.mglRachas < 3; i++) { meio(A, B, 1.0); const d = Math.abs(B.x - A.x); GAME.run(1, A.st === 'attack' ? 0 : d < 150 ? IN.HEAVY : IN.RIGHT); }
    for (let i = 0; i < 3; i++) { meio(A, B, 1.0); GAME.run(1); } shot('ESTILHAÇO: o rival sobe solto · ' + B.st);
    // o degelo
    [A, B] = reset(260); mglComecaBloco(GAME.G.M, A, B, 80); GAME.run(40); meio(A, B, 1.4); GAME.run(1); shot('Bloco parado: o relógio (' + B.frozenT + ')');
    for (let i = 0; i < 46; i++) { meio(A, B, 1.4); GAME.run(1); } shot('degelo: ' + B.st);
    // o Vira-Pedra com punhado
    [A, B] = reset(110); neve(A, 60); GAME.run(1, IN.HEAVY | IN.LEFT); GAME.run(12); meio(A, B, 1.3); GAME.run(1); shot('Vira-Pedra: por cima do ombro');
    for (let i = 0; i < 40 && !B.mglBloco; i++) { meio(A, B, 1.3); GAME.run(1); } meio(A, B, 1.3); GAME.run(4); shot('caiu em Bloco do outro lado');
    // HUD com o Bloco
    [A, B] = reset(260); neve(A, 50); mglComecaBloco(GAME.G.M, A, B, 80); B.mglRachas = 2; GAME.run(10); shot('HUD: NEVE e o cubinho com 2 rachas');
  `,
  // o supremo: Inverno no Pátio
  geloX: base + `
    let [A, B] = reset(240); A.meter = 100; GAME.run(10);
    GAME.run(1, IN.SUPER); GAME.run(14); shot('super flash: o cabo no chão');
    for (let i = 0; i < 80; i++) { GAME.run(1); if (GAME.G.M.cine) break; }
    const G = GAME.G;
    const to = (f, nome) => { let k = 0; while (G.M.cine && G.M.cine.f < f && k++ < 400) { Supreme.camera(G); GAME.run(1); } Supreme.camera(G); shot(nome + ' ' + (G.M.cine ? G.M.cine.f : 'fim')); };
    to(14, 'o sino'); to(34, 'a pedra com alça'); to(58, 'o primeiro empurrão'); to(76, 'raspando o caminho'); to(101, 'a parede');
    to(123, 'a tacada'); to(165, 'raspada 1'); to(206, 'raspada 3'); to(244, 'parou no centro'); to(266, 'o gorro');
    to(289, 'o canto da lâmina'); to(294, 'ESTOURO'); to(300, 'o floco'); to(318, 'fim');
    GAME.run(30); shot('depois: ' + B.st + ' · degelo ' + (B.mglDegeloT || 0) + ' · dano ' + (B.comboDmg || 0));
  `,
  // de perto: o rosto, o gorro, a pá cheia
  geloPerto: base + `
    let [A] = reset(380); neve(A, 90);
    perto(A, 2.8, 50); shot('guarda de perto: o gorro, os pingentes, a mala e a pá cheia');
    perto(A, 2.6, 14, IN.RIGHT); shot('andando');
    [A] = reset(380); neve(A, 30); perto(A, 2.4, 300); shot('parado: apoiado na pá fincada');
    [A] = reset(200); neve(A, 90); perto(A, 2.2, 1, IN.HEAVY); perto(A, 2.2, 13); shot('pazada');
    [A] = reset(380); A.meter = 100; perto(A, 2.2, 40); shot('barra cheia');
  `,
  // vinte segundos parado, um quadro por segundo: a respiração, o apoio na pá, os gestos e o hálito
  geloParado: base + `
    const [A] = reset(560); neve(A, 30);
    for (let s = 1; s <= 12; s++) { for (let i = 0; i < 60; i++) { Camera.over = { x: A.x, y: -110, z: 2.2, w: 1 }; GAME.run(1); } shot('parado ' + s + 's [' + (A.anim || A.st) + ']'); }
  `,
  // apanhando: cabeça, barriga, perna, bloqueando, quicando e na parede
  geloReacao: base + `
    let A, B;
    const leva = (bitsB, n, nome, dist = 150, pre) => { [A, B] = reset(dist); neve(A, 60); if (pre) pre(A, B); for (let i = 0; i < n; i++) { Camera.over = { x: A.x, y: -110, z: 1.6, w: 1 }; GAME.run(1, 0, i === 0 ? bitsB : 0); } shot(nome); };
    leva(IN.HEAVY | IN.UP, 14, 'na cabeça');
    leva(IN.HEAVY, 16, 'na barriga');
    leva(IN.KICK | IN.DOWN, 12, 'na perna');
    [A, B] = reset(150); for (let i = 0; i < 18; i++) { Camera.over = { x: A.x, y: -110, z: 1.6, w: 1 }; GAME.run(1, IN.BLOCK, i === 12 ? IN.HEAVY : 0); } shot('bloqueando: a lâmina de escudo');
    leva(IN.KICK | IN.DOWN, 30, 'quicando');
    leva(IN.HEAVY | IN.RIGHT, 26, 'na parede', 150, (A, B) => { const lim = ARENA.half - ARENA.wallPad; A.x = lim - 40; B.x = A.x - 150; A.face = -1; B.face = 1; });
  `,
  // lutas de verdade com a IA
  geloLutas: `
    for (const b of ['tide', 'storm', 'koi', 'kane']) {
      GAME.start({ p1: 'ice', p2: b, stage: 'temple', cpu: ['aggressive', 'chaotic'], skipIntro: true, seed: b.length * 7 + 3 });
      GAME.G.M.fighters[0].meter = 100;
      for (let k = 0; k < 2; k++) { GAME.frames(300); const A = GAME.G.M.fighters[0], O = GAME.G.M.fighters[1]; shot('gelo x ' + b + ' t' + (k + 1) + ' · neve ' + (A.mglNeve || 0) + (O.mglBloco ? ' · BLOCO' : '')); }
    }
  `,
  // a IA no nível normal usando a Pedra e Pá: luta até o primeiro Bloco e segue o Bloco quadro a quadro (pá, pedra,
  // tacada, parede, rachas, estilhaço ou degelo)
  geloIABloco: `
    let fotos = 0;
    for (const b of ['tide', 'storm', 'koi', 'kane']) {
      if (fotos >= 15) break;
      GAME.start({ p1: 'ice', p2: b, stage: 'temple', cpu: ['aggressive', 'defensive'], level: 'normal', skipIntro: true, seed: b.length * 11 + 5 });
      let cheia = false;
      for (let f = 0; f < 60 * 50 && fotos < 15; f++) {
        GAME.frames(1);
        const M = GAME.G.M, A = M.fighters[0], O = M.fighters[1];
        if (M.phase === 'matchEnd') break;
        if (!cheia && A.mglNeve >= 30 && fotos < 3) { cheia = true; shot('gelo x ' + b + ' · pá com punhado (neve ' + A.mglNeve + ')'); fotos++; }
        if (O.mglBloco && O.st === 'frozen') {
          for (let i = 0; i < 9 && fotos < 15; i++) {
            shot('gelo x ' + b + ' · Bloco +' + i * 12 + ' · rachas ' + (O.mglRachas || 0) + ' · ' + Math.round(O.mglVel || 0) + ' u/s · ' + (A.mv || A.st));
            fotos++;
            GAME.frames(12);
            if (!O.mglBloco) { shot('gelo x ' + b + ' · fim do Bloco: ' + O.st); fotos++; break; }
          }
          cheia = false;
        }
      }
    }
  `,
  // o boneco da seleção e do grimório (sem M, sem F.ib)
  geloSelecao: `
    GAME.screen('select', { mode: 'cpu' }); GAME.frames(40);
    SelectScreen.cursor[0] = ROSTER_ORDER.indexOf('ice');
    if (SelectScreen.setTab) SelectScreen.setTab('monges');
    GAME.frames(90); shot('seleção: Monge do Gelo');
    GAME.frames(200); shot('seleção: depois de um tempo');
  `,
  // um golpe quadro a quadro: geloFilme:H:3 (neve opcional: geloFilme:SF:3:300:1.3:90)
  geloFilme: (id = 'H', passo = '3', dist = '200', z = '1.35', v = '60') => base + `
    const [A, B] = reset(${Number(dist)});
    neve(A, ${Number(v)});
    const INP = ${INP};
    A.meter = 100;
    const fr = (bits) => { Camera.over = { x: (A.x + B.x) / 2, y: Math.min(-120, A.y - 100), z: ${Number(z)}, w: 1 }; GAME.run(1, bits); };
    fr(INP['${id}']);
    for (let i = 1; i <= 42; i++) { fr(0); if (i % ${Number(passo)} === 0) shot('${id} q' + i + ' [' + A.mv + ' ' + A.mf + ']'); }
  `,
  // um combo fluido inteiro: geloFluido:LCB:4 (oponente e zoom opcionais: geloFluido:KCU:4:storm:0.85)
  geloFluido: (want = 'LC', passo = '4', foe = 'storm', z = '1.15') => base + `
    const FIRST = ${FIRST};
    const [first, bit, dir] = FIRST['${want}'];
    const [A, B] = reset(100, '${foe}');
    neve(A, 30);
    let seen = 0;
    for (let i = 0; i < 260; i++) {
      Camera.over = { x: (A.x + B.x) / 2, y: Math.min(-110, (A.y + B.y) / 2 - 110), z: ${Number(z)}, w: 1 };
      const fwd = B.x >= A.x ? IN.RIGHT : IN.LEFT, back = fwd === IN.RIGHT ? IN.LEFT : IN.RIGHT;
      const d = dir === IN.RIGHT ? fwd : dir === IN.LEFT ? back : dir;
      GAME.run(1, A.mv === '${want}' ? 0 : d | (i % 3 === 0 ? bit : 0));
      if (A.mv === '${want}' && A.mf % ${Number(passo)} === 0 && A.mf !== seen) { seen = A.mf; shot(C['${want}'].name + ' · ' + A.mf); }
      if (seen && A.mv !== '${want}') break;
    }
    GAME.run(8); shot('${want} depois');
    void first;
  `,
};
