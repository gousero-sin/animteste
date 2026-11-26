// Capturas de Pirra, a Ferreira da Têmpera — v2 Masterpiece
// (node tools/shot.mjs pirra / pirra2 / pirraCarga / pirraCombos10 / pirraMec / pirraX / pirraPerto / pirraSelecao / pirraFilme:<golpe>:<passo> / pirraFluido:<combo>:<passo>).
const base = `
  const C = CHARS.pirra.moves;
  const reset = (dist, b = 'storm', st = 'lava') => {
    GAME.reset('pirra', b, st);
    const [A, B] = GAME.G.M.fighters;
    A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1;
    GAME.run(14); HUD.ann.length = 0;
    return [A, B];
  };
  const aquece = (A, v) => {
    pirInit(GAME.G.M, A);
    A.pirTemp = 0; A.pirSlag = 0; A.pirOverArmed = 0; A.pirIdleHeatT = 0;
    pirSetHeat(GAME.G.M, A, v, 'captura');
  };
  const perto = (A, z = 2.2, n = 1, bits = 0) => {
    for (let i = 0; i < n; i++) {
      Camera.over = { x: A.x + A.face * 16, y: A.y - 115, z, w: 1 };
      GAME.run(1, typeof bits === 'function' ? bits(i) : bits);
    }
  };
`;
const INP = `{ L1: IN.LIGHT, L2: IN.LIGHT, H: IN.HEAVY, HF: IN.HEAVY | IN.RIGHT, HU: IN.HEAVY | IN.UP, HB: IN.HEAVY | IN.LEFT, HD: IN.HEAVY | IN.DOWN, K: IN.KICK, KF: IN.KICK | IN.RIGHT, KU: IN.KICK | IN.UP, KD: IN.KICK | IN.DOWN, KB: IN.KICK | IN.LEFT, SN: IN.SPECIAL, SF: IN.SPECIAL | IN.RIGHT, SD: IN.SPECIAL | IN.DOWN, SU: IN.SPECIAL | IN.UP, SB: IN.SPECIAL | IN.LEFT, X: IN.SUPER, LF: IN.LIGHT | IN.RIGHT, LU: IN.LIGHT | IN.UP, LD: IN.LIGHT | IN.DOWN, LB: IN.LIGHT | IN.LEFT }`;
const FIRST = `{ LC: ['L1', IN.LIGHT, 0], LCF: ['LF', IN.LIGHT, IN.RIGHT], LCD: ['LD', IN.LIGHT, IN.DOWN], LCU: ['LU', IN.LIGHT, IN.UP], LCB: ['LB', IN.LIGHT, IN.LEFT], KC: ['K', IN.KICK, 0], KCF: ['KF', IN.KICK, IN.RIGHT], KCD: ['KD', IN.KICK, IN.DOWN], KCU: ['KU', IN.KICK, IN.UP], KCB: ['KB', IN.KICK, IN.LEFT] }`;

export default {
  pirra: base + `
    let [A, B] = reset(360, 'storm', 'temple');
    GAME.run(30); shot('guarda: Frio');
    GAME.run(14, IN.RIGHT); shot('andando');
    [A, B] = reset(540, 'storm', 'temple'); GAME.run(1, IN.RIGHT); GAME.run(2); GAME.run(1, IN.RIGHT); GAME.run(16, IN.RIGHT); shot('correndo');
    [A, B] = reset(340, 'storm', 'temple'); GAME.run(1, IN.UP); GAME.run(8); shot('pulo: subindo');
    GAME.run(10); shot('pulo: ápice');
    GAME.run(10); shot('pulo: caindo');
    const golpe = (bits, n, nome, dist = 150) => { [A, B] = reset(dist, 'storm', 'temple'); GAME.run(1, bits); GAME.run(n); shot(nome); };
    golpe(IN.LIGHT, 5, 'leve: ' + C.L1.name);
    golpe(IN.HEAVY, 12, 'pesado: ' + C.H.name);
    golpe(IN.HEAVY | IN.RIGHT, 14, '→ pesado: ' + C.HF.name, 220);
    golpe(IN.HEAVY | IN.UP, 11, '↑ pesado: ' + C.HU.name);
    golpe(IN.KICK, 8, 'chute: ' + C.K.name);
    golpe(IN.KICK | IN.DOWN, 9, '↓ chute: ' + C.KD.name);
  `,

  // Especiais sólidos com contorno #121014
  pirra2: base + `
    let A, B;
    const esp = (bits, n, nome, dist = 280, heat = 0, temp = false) => {
      [A, B] = reset(dist, 'storm', 'temple');
      aquece(A, heat);
      if (temp) { aquece(A, 80); startMove(GAME.G.M, A, 'SB', 0); GAME.run(30); }
      GAME.run(1, bits); GAME.run(n); shot(nome);
    };
    esp(IN.SPECIAL, 14, C.SN.name + ' (Lasca giratória)', 360, 55);
    esp(IN.SPECIAL, 14, C.SN.name + ' (Temperada)', 420, 0, true);
    esp(IN.SPECIAL | IN.RIGHT, 10, C.SF.name + ' (Tenaz Gigante)', 220, 50);
    esp(IN.SPECIAL | IN.RIGHT, 19, C.SF.name + ' (Rasgo em Branco)', 220, 90);
    esp(IN.SPECIAL | IN.DOWN, 10, C.SD.name + ' (Fole + Fornalha)', 220, 20);
    esp(IN.SPECIAL | IN.UP, 9, C.SU.name + ' (Pilar Espiral)', 150, 60);
    esp(IN.SPECIAL | IN.LEFT, 8, C.SB.name + ' (Barril + Gêiser Ciano)', 170, 80);
    esp(IN.HEAVY | IN.DOWN, 13, C.HD.name + ' (Veios de Magma)', 160, 60);
    esp(IN.HEAVY | IN.LEFT, 15, C.HB.name, 200, 60);
    [A, B] = reset(260, 'storm', 'temple'); GAME.run(1, IN.UP); GAME.run(11); GAME.run(1, IN.SPECIAL); GAME.run(10); shot('no ar: ' + C.JS.name);
    [A, B] = reset(190, 'storm', 'temple'); GAME.run(1, IN.UP); GAME.run(12); GAME.run(1, IN.SPECIAL | IN.DOWN); GAME.run(10); shot('no ar ↓: ' + C.JSD.name);
  `,

  // Golpes Carregados (H, HF, HD, SN): Fole & Crisol Runado + Bigorna Fantasma & Martelo Colossal + Lâmina-Cometa
  pirraCarga: base + `
    let [A, B] = reset(185, 'storm', 'temple');
    aquece(A, 45);
    GAME.run(32, IN.HEAVY); shot('1. H carregando: Fole & Crisol Runado + lingote incandescente');
    GAME.run(18, IN.HEAVY); GAME.run(2); shot('2. H carga nível 2: Bigorna Fantasma + Martelo Colossal (+12°)');
    [A, B] = reset(220, 'storm', 'temple'); aquece(A, 50);
    GAME.run(50, IN.HEAVY | IN.RIGHT); GAME.run(4); shot('3. HF carga nível 2: ImpactFrame de Quebra-Guarda + wb');
    [A, B] = reset(175, 'storm', 'temple'); aquece(A, 55);
    GAME.run(49, IN.HEAVY | IN.DOWN); GAME.run(17); shot('4. HD carga nível 2: Malho Colossal + Fissura de Magma (gb)');
    [A, B] = reset(340, 'storm', 'temple'); aquece(A, 50);
    GAME.run(32, IN.SPECIAL); shot('5. SN carregando: duas marteladas no lingote!');
    GAME.run(10, IN.SPECIAL); GAME.run(8); shot('6. SN carga nível 2: Lâmina-Cometa de Escória Viva (2 hits)');
    [A, B] = reset(340, 'storm', 'temple'); aquece(A, 85); startMove(GAME.G.M, A, 'SB', 0); GAME.run(30);
    GAME.run(42, IN.SPECIAL); GAME.run(8); shot('7. SN carga nível 2 em Aço Temperado: Cometa Ciano!');
  `,

  // As 10 peças FXD únicas dos 10 combos fluidos
  pirraCombos10: base + `
    const FIRST = ${FIRST};
    const snapCombo = (want, targetMf, extraRun, label) => {
      const [, bit, dir] = FIRST[want];
      const [A, B] = reset(102, 'monk', 'temple');
      aquece(A, 55);
      for (let i = 0; i < 240; i++) {
        const fwd = B.x >= A.x ? IN.RIGHT : IN.LEFT, back = fwd === IN.RIGHT ? IN.LEFT : IN.RIGHT;
        const d = dir === IN.RIGHT ? fwd : dir === IN.LEFT ? back : dir;
        GAME.run(1, A.mv === want ? 0 : d | (i % 3 === 0 ? bit : 0));
        if (A.mv === want && A.mf === targetMf) { if (extraRun) GAME.run(extraRun); shot(label); break; }
      }
    };
    snapCombo('LC', 12, 0, '1. LC Três Marteladas — Bigorna + Martelo Cruzado');
    snapCombo('LCF', 22, 0, '2. LCF Lingote em Brasa — Viga + Tesoura de Fundição');
    snapCombo('LCD', 19, 0, '3. LCD Ferro na Bigorna — Prensa de Estamparia');
    snapCombo('LCU', 14, 0, '4. LCU Chaminé Acesa — Alto-Forno de Tijolo e Ferro');
    snapCombo('LCB', 13, 0, '5. LCB Virar na Tenaz — Roda de Amolar Gigante');
    snapCombo('KC', 18, 0, '6. KC Fole Duplo — Dois Foles Sanfonados sob as Botas');
    snapCombo('KCF', 23, 14, '7. KCF Trilho Quente — Caçamba Entornando Ferro Derretido');
    snapCombo('KCD', 16, 0, '8. KCD Quebra-Escória — Molde de Fundição Dourado');
    snapCombo('KCU', 16, 0, '9. KCU Fagulha Alta — Talha e Correntes de Fundição');
    snapCombo('KCB', 13, 0, '10. KCB Meia-Volta na Forja — Mandíbulas Colossais 180°');
  `,

  pirraMec: base + `
    let [A, B] = reset(280, 'storm', 'temple');
    GAME.run(20); shot('1. FRIO (0°): óculos na testa, ferro escuro');
    GAME.run(1, IN.SPECIAL | IN.DOWN); GAME.run(10); shot('2. Sopro do Fole (+24°): ' + Math.round(A.pirHeat) + '°');
    [A, B] = reset(280, 'storm', 'temple'); aquece(A, 56); GAME.run(24); shot('3. RUBRO (56°): +8% dano na lâmina');
    [A, B] = reset(280, 'storm', 'temple'); aquece(A, 92); GAME.run(24); shot('4. BRANCO (92°): +16% dano e +2 bstun');
    [A, B] = reset(170, 'storm', 'temple'); aquece(A, 85); GAME.run(1, IN.SPECIAL | IN.LEFT); GAME.run(8); shot('5. Banho de Têmpera: barril e gêiser ciano!');
    GAME.run(28); perto(A, 2.2, 10); shot('6. TEMPERADA: óculos nos olhos e lâmina ciano cristalina!');
    Camera.over = null;
    [A, B] = reset(140, 'storm', 'temple'); aquece(A, 85); startMove(GAME.G.M, A, 'SB', 0); GAME.run(32); GAME.run(1, IN.HEAVY); GAME.run(13); shot('7. Acerto em Aço Temperado (+18% + pirChime)');
    [A, B] = reset(260, 'storm', 'temple'); aquece(A, 100); GAME.run(1, IN.HEAVY); GAME.run(46); shot('8. Superaquecimento → ESCÓRIA (−15% dano)');
  `,

  // Supremo Bigorna Primordial em 3 Atos (Catedral Subterrânea + Colosso + Espada de 400u)
  pirraX: base + `
    let [A, B] = reset(210, 'storm', 'lava');
    aquece(A, 90); A.meter = 100; GAME.run(18);
    GAME.run(1, IN.SUPER); GAME.run(17); shot('1. Pinça de abertura');
    for (let i = 0; i < 40; i++) { GAME.run(1); if (GAME.G.M.cine) break; }
    const G = GAME.G;
    const to = (f, nome) => {
      let k = 0;
      while (G.M.cine && G.M.cine.f < f && k++ < 400) { Supreme.camera(G); GAME.run(1); }
      Supreme.camera(G);
      shot(nome + ' (f' + (G.M.cine ? G.M.cine.f : 'fim') + ')');
    };
    to(18, '2. Ato 1: Catedral + Correntes e Tenazes');
    to(44, '3. Ato 2: Colosso Ferreiro Primordial');
    to(54, '4. 1ª Martelada Sincronizada (Rubro)');
    to(90, '5. 2ª Martelada Sincronizada (Ouro)');
    to(126, '6. 3ª Martelada Sincronizada (Branco)');
    to(158, '7. Ato 3: Comportas + Lua de Vapor Ciano');
    to(190, '8. Salto com a Grande Espada de 400u');
    to(202, '9. CLÍMAX: Bigorna e Tela Partidas ao Meio!');
    while (G.M.cine) GAME.run(1);
    GAME.run(24); shot('10. Depois: Aço Temperado (' + A.pirTemp + 'q)');
  `,

  pirraPerto: base + `
    let [A] = reset(380, 'monk', 'temple');
    perto(A, 2.5, 40); shot('guarda Frio: avental, faixas, óculos na testa e tenaz');
    [A] = reset(380, 'monk', 'temple'); aquece(A, 92); perto(A, 2.5, 40); shot('guarda Branco (92°): lingote incandescente');
    [A] = reset(380, 'monk', 'temple'); aquece(A, 85); startMove(GAME.G.M, A, 'SB', 0); perto(A, 2.5, 45); shot('guarda Temperada: óculos abaixados e fio ciano');
    [A] = reset(380, 'monk', 'temple'); aquece(A, 100); startMove(GAME.G.M, A, 'H', 0); perto(A, 2.5, 50); shot('guarda Escória: metal rachado e ombros pesados');
  `,

  pirraSelecao: `
    if (!ROSTER_ORDER.includes('pirra')) ROSTER_ORDER[ROSTER_ORDER.length - 1] = 'pirra';
    GAME.screen('select', { mode: 'cpu' }); GAME.frames(80);
    SelectScreen.cursor[0] = ROSTER_ORDER.indexOf('pirra'); GAME.frames(140);
    shot('seleção: ' + CHARS.pirra.name + ' · motor ' + CHARS.pirra.engine);
  `,

  pirraFilme: (id = 'H', passo = '3', dist = '200', z = '1.35', heat = '60') => base + `
    const [A, B] = reset(${Number(dist)}, 'storm', 'temple');
    aquece(A, ${Number(heat)});
    const INP = ${INP};
    A.meter = 100;
    const fr = (bits) => { Camera.over = { x: (A.x + B.x) / 2, y: Math.min(-120, A.y - 100), z: ${Number(z)}, w: 1 }; GAME.run(1, bits); };
    fr(INP['${id}']);
    for (let i = 1; i <= 40; i++) { fr(0); if (i % ${Number(passo)} === 0) shot('${id} q' + i + ' [' + A.mv + ' ' + A.mf + ']'); }
  `,

  pirraFluido: (want = 'LC', passo = '4', heat = '60') => base + `
    const FIRST = ${FIRST};
    const [first, bit, dir] = FIRST['${want}'];
    const [A, B] = reset(100, 'storm', 'temple');
    aquece(A, ${Number(heat)});
    let seen = 0;
    for (let i = 0; i < 260; i++) {
      Camera.over = { x: (A.x + B.x) / 2, y: Math.min(-110, (A.y + B.y) / 2 - 110), z: 1.15, w: 1 };
      const fwd = B.x >= A.x ? IN.RIGHT : IN.LEFT, back = fwd === IN.RIGHT ? IN.LEFT : IN.RIGHT;
      const d = dir === IN.RIGHT ? fwd : dir === IN.LEFT ? back : dir;
      GAME.run(1, A.mv === '${want}' ? 0 : d | (i % 3 === 0 ? bit : 0));
      if (A.mv === '${want}' && A.mf % ${Number(passo)} === 0 && A.mf !== seen) { seen = A.mf; shot('${want} ' + A.mf); }
      if (seen && A.mv !== '${want}') break;
    }
    GAME.run(8); shot('${want} depois');
  `,
};
