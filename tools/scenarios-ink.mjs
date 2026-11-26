// Cenários de captura do Mestre do Traço (node tools/shot.mjs ink / ink2 / inkCompendio / inkX / inkPerto / inkCena / inkLutas / inkMancha / inkFilme:<golpe>:<passo> / inkFluido:<combo>:<passo>).
const base = `
  const C = CHARS.ink.moves;
  const reset = (dist, b = 'storm', st = 'temple') => { GAME.reset('ink', b, st); const [A, B] = GAME.G.M.fighters; A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1; GAME.run(14); HUD.ann.length = 0; return [A, B]; };
  const hold = (bits, n) => { for (let i = 0; i < n; i++) GAME.run(1, bits); };
  const K = { H: IN.LIGHT | IN.RIGHT, V: IN.LIGHT | IN.UP, D: IN.LIGHT | IN.LEFT, P: IN.LIGHT | IN.DOWN };
  const write = (seq, gap = 34) => { for (const c of seq) { GAME.run(1, K[c]); GAME.run(gap); } };
`;
const INP = `{ L1: IN.LIGHT, L2: IN.LIGHT, H: IN.HEAVY, HF: IN.HEAVY | IN.RIGHT, HU: IN.HEAVY | IN.UP, HB: IN.HEAVY | IN.LEFT, HD: IN.HEAVY | IN.DOWN, K: IN.KICK, KF: IN.KICK | IN.RIGHT, KU: IN.KICK | IN.UP, KD: IN.KICK | IN.DOWN, KB: IN.KICK | IN.LEFT, SN: IN.SPECIAL, SF: IN.SPECIAL | IN.RIGHT, SD: IN.SPECIAL | IN.DOWN, SU: IN.SPECIAL | IN.UP, SB: IN.SPECIAL | IN.LEFT, X: IN.SUPER, LF: IN.LIGHT | IN.RIGHT, LU: IN.LIGHT | IN.UP, LD: IN.LIGHT | IN.DOWN, LB: IN.LIGHT | IN.LEFT }`;

export default {
  // visual e golpes de base
  ink: base + `
    let [A, B] = reset(380);
    GAME.run(40); shot('guarda');
    GAME.run(14, IN.RIGHT); shot('andando');
    GAME.run(2, IN.RIGHT); GAME.run(2); GAME.run(2, IN.RIGHT); GAME.run(18, IN.RIGHT); shot('correndo: as mangas abrem');
    [A, B] = reset(340); GAME.run(1, IN.UP); GAME.run(10); shot('pulo');
    GAME.run(4); GAME.run(1, IN.UP); GAME.run(5); shot('pulo duplo');
    const golpe = (bits, n, nome, dist = 170) => { [A, B] = reset(dist); GAME.run(1, bits); GAME.run(n); shot(nome); };
    golpe(IN.LIGHT, 5, 'leve: ' + C.L1.name);
    [A, B] = reset(170); GAME.run(1, IN.LIGHT); GAME.run(8); GAME.run(1, IN.LIGHT); GAME.run(6); shot('leve › leve: ' + C.L2.name);
    GAME.run(4); GAME.run(1, IN.LIGHT); GAME.run(8); shot('› ' + C.L3.name);
    golpe(IN.HEAVY, 12, 'pesado: o pincel sobe');
    golpe(IN.HEAVY, 17, 'pesado: ' + C.H.name);
    golpe(IN.HEAVY | IN.RIGHT, 17, '→ pesado: ' + C.HF.name, 300);
    golpe(IN.HEAVY | IN.UP, 12, '↑ pesado: ' + C.HU.name);
    golpe(IN.HEAVY | IN.DOWN, 16, '↓ pesado: ' + C.HD.name, 260);
    golpe(IN.HEAVY | IN.LEFT, 17, '← pesado: ' + C.HB.name);
    golpe(IN.KICK, 8, 'chute: ' + C.K.name);
    golpe(IN.KICK | IN.DOWN, 10, '↓ chute: ' + C.KD.name);
    golpe(IN.KICK | IN.UP, 9, '↑ chute: ' + C.KU.name);
    [A, B] = reset(130); GAME.run(1, 0, IN.HEAVY); GAME.run(18); shot('apanhando');
    [A, B] = reset(130); A.hp = 30; GAME.run(1, 0, IN.HEAVY | IN.RIGHT); GAME.run(40); shot('nocaute');
    GAME.run(60); shot('caído');
  `,
  // especiais, plataforma e pincel seco
  ink2: base + `
    let [A, B] = reset(440);
    const especial = (bits, n, nome, dist = 420) => { [A, B] = reset(dist); GAME.run(1, bits); GAME.run(n); shot(nome); };
    [A, B] = reset(440); A.trcInk = 30; hold(IN.SPECIAL, 26); shot(C.SN.name + ': segurando');
    especial(IN.SPECIAL | IN.RIGHT, 14, C.SF.name);
    especial(IN.SPECIAL | IN.RIGHT, 34, C.SF.name + ': rastro');
    especial(IN.SPECIAL | IN.UP, 12, C.SU.name, 200);
    [A, B] = reset(440); GAME.run(1, IN.LIGHT | IN.RIGHT); GAME.run(40); GAME.run(1, IN.SPECIAL | IN.LEFT); GAME.run(8); shot(C.SB.name + ': afunda');
    GAME.run(9); shot('sai do traço');
    [A, B] = reset(440); GAME.run(1, IN.UP); GAME.run(13); GAME.run(1, IN.SPECIAL); GAME.run(14); shot(C.JS.name);
    let k = 0; while (A.st !== 'air' && k++ < 40) GAME.run(1);
    k = 0; while (!A.trcPerch && A.y < -4 && k++ < 90) GAME.run(1);
    GAME.run(16); shot('de pé no próprio traço: ' + (A.trcPerch ? 'sim' : 'não'));
    [A, B] = reset(420); GAME.run(1, IN.UP | IN.RIGHT); GAME.run(12); GAME.run(1, IN.SPECIAL | IN.DOWN); GAME.run(13); shot('no ar ↓: ' + C.JSD.name);
    [A, B] = reset(420); A.trcInk = 8; GAME.run(1, IN.HEAVY | IN.RIGHT); GAME.run(26); shot('pincel seco: traço falhado');
    [A, B] = reset(420); A.trcInk = 8; GAME.run(1, IN.LIGHT | IN.UP); GAME.run(24); shot('corpo seco');
    [A, B] = reset(420); GAME.run(1, IN.SPECIAL | IN.DOWN); GAME.run(15); shot('selo sem fórmula: borrão');
  `,
  // os oito ideogramas: cada um escrito de verdade, com os golpes
  inkCompendio: base + `
    const LIST = [['fire', 'PDP'], ['mount', 'VHV'], ['water', 'VDP'], ['wood', 'HVD'], ['thunder', 'HPP'], ['moon', 'DHH'], ['gate', 'VVH'], ['ghost', 'DPD']];
    for (const [key, seq] of LIST) {
      const [A, B] = reset(420);
      A.x = -260; B.x = 240; GAME.run(2);
      write(seq);
      shot(key + ': escrito (' + seq + ')');
      B.x = A.x + (key === 'gate' ? 520 : 300);
      GAME.run(1, IN.SPECIAL | IN.DOWN);
      for (const n of [14, 12, 18]) { GAME.run(n); shot(key + ' +' + n); }
    }
  `,
  // terreno: encostar e ficar manchado, a marca no corpo e a HUD
  inkMancha: base + `
    let [A, B] = reset(260);
    write('H', 30); B.x = A.x + 160; GAME.run(8); shot('manchado: a marca no corpo');
    GAME.run(10, 0, IN.LEFT); shot('andando manchado');
    [A, B] = reset(420, 'storm', 'abismo'); write('HVD'); shot('palco escuro: halo de papel');
    [A, B] = reset(420, 'storm', 'beco'); write('DPD'); shot('beco');
    [A, B] = reset(420, 'storm', 'lava'); write('VHV'); shot('lava');
    [A, B] = reset(420, 'storm', 'necropole'); write('HPP'); shot('necrópole');
  `,
  // combos fluidos: três momentos de cada
  ink3: base + `
    const TRIES = [['L1', IN.LIGHT, 0], ['LF', IN.LIGHT, IN.RIGHT], ['LD', IN.LIGHT, IN.DOWN], ['LU', IN.LIGHT, IN.UP], ['LB', IN.LIGHT, IN.LEFT], ['K', IN.KICK, 0], ['KF', IN.KICK, IN.RIGHT], ['KD', IN.KICK, IN.DOWN], ['KU', IN.KICK, IN.UP], ['KB', IN.KICK, IN.LEFT]];
    const FIN = { L1: 'LC', LF: 'LCF', LD: 'LCD', LU: 'LCU', LB: 'LCB', K: 'KC', KF: 'KCF', KD: 'KCD', KU: 'KCU', KB: 'KCB' };
    for (const [first, bit, dir] of TRIES) {
      const [A, B] = reset(100);
      const want = FIN[first], seen = {};
      for (let i = 0; i < 190; i++) {
        const fwd = B.x >= A.x ? IN.RIGHT : IN.LEFT, back = fwd === IN.RIGHT ? IN.LEFT : IN.RIGHT;
        const d = dir === IN.RIGHT ? fwd : dir === IN.LEFT ? back : dir;
        GAME.run(1, d | (i % 3 === 0 ? bit : 0));
        if (A.mv === want) for (const q of [10, 24, 36, 48]) if (A.mf === q && !seen[q]) { seen[q] = 1; shot(C[want].name + ' f' + q); }
        if (A.mv === want && A.mf > 48) break;
      }
    }
  `,
  // o supremo
  inkX: base + `
    let [A, B] = reset(240); A.meter = 100;
    GAME.run(1, IN.SUPER); GAME.run(30); shot('junta as mãos');
    for (let i = 0; i < 40; i++) { GAME.run(1); if (GAME.G.M.cine) break; }
    const G = GAME.G;
    const to = (f, nome) => { let k = 0; while (G.M.cine && G.M.cine.f < f && k++ < 500) { Supreme.camera(G); GAME.run(1); } Supreme.camera(G); shot(nome + ' ' + (G.M.cine ? G.M.cine.f : 'fim')); };
    to(8, 'o papel entra'); to(18, 'folha em branco'); to(44, '1º traço'); to(64, 'corpo'); to(90, 'barriga'); to(120, 'cabeça'); to(144, 'garras');
    to(164, 'silêncio'); to(172, 'o olho'); to(184, 'descola'); to(193, '1ª passada'); to(211, '2ª'); to(245, '4ª'); to(261, '5ª'); to(284, 'o carimbo desce');
    to(293, 'bateu'); to(312, 'a marca'); to(340, 'fim da obra');
    GAME.run(24); shot('volta');
  `,
  // a HUD, ampliada: a fila e o compêndio
  inkHud: base + `
    const [A, B] = reset(420);
    write('H'); shot('um traço: o que começa com 一 acende');
    write('V'); shot('dois');
    write('D'); shot('木 pronto');
    GAME.run(1, IN.SPECIAL | IN.DOWN); GAME.run(40);
    A.trcInk = 10; shot('pincel seco');
    B.x = A.x + 200; B.y = 0; write('H'); write('H');
  `,
  inkParado: base + `
    const near = (A, z, n = 1, bits = 0) => { for (let i = 0; i < n; i++) { Camera.over = { x: A.x + A.face * 16, y: A.y - 100, z, w: 1 }; GAME.run(1, bits); } };
    let [A] = reset(380); near(A, 3.2, 50); shot('guarda 3x'); near(A, 2.0, 2); shot('guarda');
    near(A, 2.0, 16, IN.RIGHT); shot('andando');
    near(A, 2.0, 14, IN.LEFT); shot('recuando');
    [A] = reset(380); near(A, 1.0, 50); shot('de longe');
  `,
  // de perto
  inkPerto: base + `
    const near = (A, z = 2.2, n = 1, bits = 0) => { for (let i = 0; i < n; i++) { Camera.over = { x: A.x + A.face * 16, y: A.y - 110, z, w: 1 }; GAME.run(1, typeof bits === 'function' ? bits(i) : bits); } };
    let [A] = reset(380);
    near(A, 2.6, 50); shot('guarda');
    near(A, 2.4, 14, IN.RIGHT); shot('andando');
    [A] = reset(200); near(A, 2.2, 1, IN.LIGHT); near(A, 2.2, 5); shot('cabo');
    [A] = reset(200); near(A, 1.8, 1, IN.HEAVY); near(A, 1.8, 11); shot('pincel no alto');
    [A] = reset(200); near(A, 1.8, 1, IN.HEAVY); near(A, 1.8, 16); shot('risco do céu');
    [A] = reset(380); near(A, 2.0, 24, IN.SPECIAL); shot('molhando');
    [A] = reset(200); near(A, 1.6, 1, IN.HEAVY | IN.RIGHT); near(A, 1.6, 17); shot('horizontal');
    [A] = reset(200); near(A, 2.0, 1, IN.KICK); near(A, 2.0, 8); shot('chute');
    [A] = reset(380); A.trcInk = 4; near(A, 2.4, 40); shot('seco: corpo falhado');
  `,
  // entrada e vitória, de perto
  inkCena: `
    GAME.reset('ink', 'storm', 'temple');
    const [A, B] = GAME.G.M.fighters; A.x = -180; B.x = 180; A.face = 1; B.face = -1;
    playAnim(A, 'intro'); setState(A, 'intro');
    for (let i = 1; i <= 150; i++) { Camera.over = { x: A.x, y: -115, z: 1.9, w: 1 }; GAME.run(1); if ([14, 42, 74, 100, 112, 124, 140].includes(i)) shot('entrada ' + i); }
    playAnim(A, 'victory'); setState(A, 'victory');
    for (let i = 1; i <= 130; i++) { Camera.over = { x: A.x, y: -115, z: 1.9, w: 1 }; GAME.run(1); if ([16, 50, 90, 126].includes(i)) shot('vitória ' + i); }
  `,
  // luta de verdade com a IA
  inkLutas: `
    for (const b of ['ink', 'ronin', 'hood', 'ninja']) {
      GAME.start({ p1: 'ink', p2: b, stage: 'temple', cpu: ['aggressive', 'chaotic'], skipIntro: true, seed: b.length * 7 + 3 });
      for (let k = 0; k < 3; k++) { GAME.frames(280); shot('ink x ' + b + ' t' + (k + 1)); }
    }
  `,
  // um golpe quadro a quadro, de perto: node tools/shot.mjs inkFilme:H (o número é o passo entre as capturas)
  inkFilme: (id = 'H', passo = '3', dist = '200', z = '1.2') => base + `
    const [A, B] = reset(${Number(dist)});
    const INP = ${INP};
    A.meter = 100;
    const fr = (bits) => { Camera.over = { x: (A.x + B.x) / 2 + 30, y: -130, z: ${Number(z)}, w: 1 }; GAME.run(1, bits); };
    fr(INP['${id}']);
    for (let i = 1; i <= 36; i++) { fr(0); if (i % ${Number(passo)} === 0) shot('${id} q' + i + ' [' + A.mv + ' ' + A.mf + ']'); }
  `,
  // um combo fluido inteiro, quadro a quadro: inkFluido:LCF:4
  inkFluido: (want = 'LC', passo = '4') => base + `
    const FIRST = { LC: ['L1', IN.LIGHT, 0], LCF: ['LF', IN.LIGHT, IN.RIGHT], LCD: ['LD', IN.LIGHT, IN.DOWN], LCU: ['LU', IN.LIGHT, IN.UP], LCB: ['LB', IN.LIGHT, IN.LEFT], KC: ['K', IN.KICK, 0], KCF: ['KF', IN.KICK, IN.RIGHT], KCD: ['KD', IN.KICK, IN.DOWN], KCU: ['KU', IN.KICK, IN.UP], KCB: ['KB', IN.KICK, IN.LEFT] };
    const [first, bit, dir] = FIRST['${want}'];
    const [A, B] = reset(100);
    let seen = 0;
    for (let i = 0; i < 260; i++) {
      Camera.over = { x: (A.x + B.x) / 2, y: Math.min(-110, (A.y + B.y) / 2 - 110), z: 1.2, w: 1 };
      const fwd = B.x >= A.x ? IN.RIGHT : IN.LEFT, back = fwd === IN.RIGHT ? IN.LEFT : IN.RIGHT;
      const d = dir === IN.RIGHT ? fwd : dir === IN.LEFT ? back : dir;
      const on = A.mv === '${want}';
      GAME.run(1, on ? 0 : d | (i % 3 === 0 ? bit : 0));
      if (A.mv === '${want}' && A.mf % ${Number(passo)} === 0 && A.mf !== seen) { seen = A.mf; shot('${want} ' + A.mf); }
      if (seen && A.mv !== '${want}') { shot('${want} depois'); GAME.run(40); shot('peça na folha'); break; }
    }
  `,
};
