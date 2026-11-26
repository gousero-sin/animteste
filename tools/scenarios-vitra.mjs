// Capturas de Vitra, a Sopradora de Vidro:
// node tools/shot.mjs vitra / vitra2 / vitraMec / vitraCarga / vitraCombos10 / vitraX / vitraPerto / vitraSelecao
const base = `
  const C = CHARS.vitra.moves;
  const reset = (dist, b = 'storm', st = 'abismo') => {
    GAME.reset('vitra', b, st);
    const [A, B] = GAME.G.M.fighters;
    A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1;
    GAME.run(14); HUD.ann.length = 0;
    return [A, B];
  };
  const sopra = (A, n = 1) => { for (let i = 0; i < n; i++) vtrBlow(GAME.G.M, A, 'captura'); };
  const perto = (A, z = 2.2, n = 1, bits = 0) => {
    for (let i = 0; i < n; i++) {
      Camera.over = { x: A.x + A.face * 12, y: A.y - 120, z, w: 1 };
      GAME.run(1, typeof bits === 'function' ? bits(i) : bits);
    }
  };
`;
const INP = `{ L1: IN.LIGHT, L2: IN.LIGHT, H: IN.HEAVY, HF: IN.HEAVY | IN.RIGHT, HU: IN.HEAVY | IN.UP, HB: IN.HEAVY | IN.LEFT, HD: IN.HEAVY | IN.DOWN, K: IN.KICK, KF: IN.KICK | IN.RIGHT, KU: IN.KICK | IN.UP, KD: IN.KICK | IN.DOWN, KB: IN.KICK | IN.LEFT, SN: IN.SPECIAL, SF: IN.SPECIAL | IN.RIGHT, SD: IN.SPECIAL | IN.DOWN, SU: IN.SPECIAL | IN.UP, SB: IN.SPECIAL | IN.LEFT, X: IN.SUPER, LF: IN.LIGHT | IN.RIGHT, LU: IN.LIGHT | IN.UP, LD: IN.LIGHT | IN.DOWN, LB: IN.LIGHT | IN.LEFT }`;
const FIRST = `{ LC: ['L1', IN.LIGHT, 0], LCF: ['LF', IN.LIGHT, IN.RIGHT], LCD: ['LD', IN.LIGHT, IN.DOWN], LCU: ['LU', IN.LIGHT, IN.UP], LCB: ['LB', IN.LIGHT, IN.LEFT], KC: ['K', IN.KICK, 0], KCF: ['KF', IN.KICK, IN.RIGHT], KCD: ['KD', IN.KICK, IN.DOWN], KCU: ['KU', IN.KICK, IN.UP], KCB: ['KB', IN.KICK, IN.LEFT] }`;

export default {
  vitra: base + `
    let [A, B] = reset(360, 'storm', 'temple');
    GAME.run(30); shot('guarda ( fundo claro )');
    [A, B] = reset(360, 'storm', 'abismo');
    sopra(A, 3); GAME.run(30); shot('Vitral Completo ( fundo escuro )');
    GAME.run(14, IN.RIGHT); shot('andando');
    [A, B] = reset(540); GAME.run(1, IN.RIGHT); GAME.run(2); GAME.run(1, IN.RIGHT); GAME.run(16, IN.RIGHT); shot('correndo');
    const golpe = (bits, n, nome, dist = 170) => { [A, B] = reset(dist); sopra(A, 2); GAME.run(1, bits); GAME.run(n); shot(nome); };
    golpe(IN.LIGHT, 5, 'leve: ' + C.L1.name);
    golpe(IN.HEAVY, 12, 'pesado: ' + C.H.name);
    golpe(IN.HEAVY | IN.RIGHT, 13, '→ pesado: ' + C.HF.name, 240);
    golpe(IN.HEAVY | IN.UP, 11, '↑ pesado: ' + C.HU.name);
    golpe(IN.KICK, 8, 'chute: ' + C.K.name);
    golpe(IN.KICK | IN.DOWN, 9, '↓ chute: ' + C.KD.name);
  `,
  vitra2: base + `
    let A, B;
    const esp = (bits, n, nome, dist = 280, amps = 1) => { [A, B] = reset(dist); if (amps) sopra(A, amps); GAME.run(1, bits); GAME.run(n); shot(nome); };
    esp(IN.SPECIAL, 18, C.SN.name, 340, 0);
    esp(IN.SPECIAL | IN.DOWN, 11, C.SD.name + ' (Forno de Murano)', 200, 0);
    esp(IN.SPECIAL | IN.RIGHT, 11, C.SF.name + ' (Lança Rubi)', 230, 1);
    esp(IN.SPECIAL | IN.UP, 10, C.SU.name + ' (Lustre Cobalto)', 150, 2);
    esp(IN.SPECIAL | IN.LEFT, 9, C.SB.name + ' (Rosácea 12 Pétalas)', 170, 3);
    esp(IN.HEAVY | IN.DOWN, 12, C.HD.name, 160, 1);
    esp(IN.HEAVY | IN.LEFT, 15, C.HB.name, 200, 0);
    [A, B] = reset(260); sopra(A, 1); GAME.run(1, IN.UP | IN.RIGHT); GAME.run(10); GAME.run(1, IN.SPECIAL); GAME.run(9); shot('no ar: ' + C.JS.name);
    [A, B] = reset(200); GAME.run(1, IN.UP); GAME.run(12); GAME.run(1, IN.SPECIAL | IN.DOWN); GAME.run(10); shot('no ar ↓: ' + C.JSD.name);
  `,
  vitraCarga: base + `
    let [A, B] = reset(230, 'storm', 'abismo');
    perto(A, 1.85, 36, () => IN.HEAVY | IN.RIGHT);
    shot('HF carregando: vidro incandescente infla + anéis refrativos');
    perto(A, 1.55, 15, () => IN.HEAVY | IN.RIGHT);
    GAME.run(1); shot('HF chargeLv 2: Lança de Vitral Gótico Gigante!');
    [A, B] = reset(155, 'storm', 'temple');
    GAME.run(50, IN.HEAVY); GAME.run(1); shot('H chargeLv 2: Sino de Vitral Gótico + Ampola');
    [A, B] = reset(145, 'storm', 'abismo');
    GAME.run(49, IN.HEAVY | IN.DOWN); GAME.run(2); shot('HD chargeLv 2: Sino cravando no chão (gb + Ampola)');
    [A, B] = reset(340, 'storm', 'abismo');
    GAME.run(44, IN.SPECIAL); GAME.run(10); shot('SN chargeLv 2: Orbe Real de Murano Gigante (2 acertos)');
    for (let i = 0; i < 45; i++) {
      GAME.run(1);
      if (Effects.list && Effects.list.some(e => e.kind === 'vtrCrownBurst')) break;
    }
    shot('Orbe Real: 64 dano + explosão em Coroa de Vitral!');
  `,
  vitraCombos10: base + `
    const FIRST = ${FIRST};
    const snapCombo = (want, targetF, st = 'abismo') => {
      const [, bit, dir] = FIRST[want];
      const [A, B] = reset(100, 'storm', st);
      let snapped = false;
      for (let i = 0; i < 240 && !snapped; i++) {
        Camera.over = { x: (A.x + B.x) / 2, y: Math.min(-115, (A.y + B.y) / 2 - 115), z: 1.18, w: 1 };
        const fwd = B.x >= A.x ? IN.RIGHT : IN.LEFT, back = fwd === IN.RIGHT ? IN.LEFT : IN.RIGHT;
        const d = dir === IN.RIGHT ? fwd : dir === IN.LEFT ? back : dir;
        GAME.run(1, A.mv === want ? 0 : d | (i % 3 === 0 ? bit : 0));
        if (A.mv === want && A.mf >= targetF) { shot(want + ': ' + C[want].name + ' (q' + A.mf + ')'); snapped = true; }
      }
    };
    snapCombo('LC', 18, 'abismo');
    snapCombo('LCF', 21, 'temple');
    snapCombo('LCD', 20, 'abismo');
    snapCombo('LCU', 15, 'abismo');
    snapCombo('LCB', 15, 'temple');
    snapCombo('KC', 20, 'abismo');
    snapCombo('KCF', 14, 'temple');
    snapCombo('KCD', 18, 'abismo');
    snapCombo('KCU', 21, 'abismo');
    snapCombo('KCB', 21, 'temple');
  `,
  vitraMec: base + `
    let [A, B] = reset(320, 'storm', 'abismo');
    GAME.run(12); shot('0 ampolas: SEM VIDRO');
    GAME.run(1, IN.SPECIAL | IN.DOWN); GAME.run(12); shot('1ª ampola soprada: Rubi (' + A.vtrAmp.join(',') + ')');
    A.cd.SD = 0; GAME.run(16); GAME.run(1, IN.SPECIAL | IN.DOWN); GAME.run(14); shot('2ª ampola soprada: Cobalto (' + A.vtrAmp.join(',') + ')');
    A.cd.SD = 0; GAME.run(16); GAME.run(1, IN.SPECIAL | IN.DOWN); GAME.run(14); shot('3ª ampola: VITRAL COMPLETO (' + A.vtrAmp.join(',') + ')');
    [A, B] = reset(210, 'storm', 'temple'); sopra(A, 1); GAME.run(6);
    GAME.run(1, IN.SPECIAL | IN.RIGHT); GAME.run(10); shot('Quebra-Vitral com Rubi (+16 dano)');
    [A, B] = reset(210, 'storm', 'temple'); sopra(A, 2); A.vtrAmp.shift(); GAME.run(6);
    GAME.run(1, IN.SPECIAL | IN.RIGHT); GAME.run(10); shot('Quebra-Vitral com Cobalto (+stun)');
    [A, B] = reset(260, 'storm', 'temple'); sopra(A, 3); A.vtrAmp.splice(0, 2); GAME.run(6);
    GAME.run(1, IN.SPECIAL | IN.RIGHT); GAME.run(12); shot('Quebra-Vitral com Âmbar (+14 barra + estilhaço)');
    [A, B] = reset(140, 'storm', 'abismo'); sopra(A, 2); GAME.run(6);
    GAME.run(1, 0, IN.HEAVY); GAME.run(18); shot('Defesa Frágil: ampola quebra e devolve 18%');
    [A, B] = reset(170, 'storm', 'abismo'); sopra(A, 3); GAME.run(6);
    GAME.run(1, IN.SPECIAL | IN.LEFT); GAME.run(9); shot('Rosa de Catedral: Rosácea de 12 pétalas (78 dano)');
  `,
  vitraX: base + `
    let [A, B] = reset(210, 'storm', 'abismo');
    sopra(A, 3); A.meter = 100; GAME.run(16);
    GAME.run(1, IN.SUPER); GAME.run(18); shot('super flash: Vitral da Catedral');
    for (let i = 0; i < 40; i++) { GAME.run(1); if (GAME.G.M.cine) break; }
    const G = GAME.G;
    const to = (f, nome) => {
      let k = 0;
      while (G.M.cine && G.M.cine.f < f && k++ < 400) { Supreme.camera(G); GAME.run(1); }
      Supreme.camera(G);
      shot(nome + ' (q' + (G.M.cine ? G.M.cine.f : 'fim') + ')');
    };
    to(24, 'Ato 1: Nave Gótica + fios de vidro na Rosácea');
    to(60, 'Ato 2: 1º vitral Rubi + feixe sagrado');
    to(92, 'Ato 2: 2º vitral Cobalto + feixe sagrado');
    to(124, 'Ato 2: 3º vitral Âmbar + feixe sagrado');
    to(156, 'Ato 2: Rosácea Central em plenitude');
    to(210, 'Ato 3: Toque da cana — trincas pela tela inteira');
    to(219, 'Ato 3: GRANDE ESTILHAÇO DA CATEDRAL');
    to(268, 'reverência de vidreira');
  `,
  vitraPerto: base + `
    let [A] = reset(380, 'storm', 'temple');
    sopra(A, 3);
    perto(A, 2.5, 40); shot('de perto (claro): óculos, colete, cana e capa-vitral');
    [A] = reset(380, 'storm', 'abismo');
    sopra(A, 3);
    perto(A, 2.5, 40); shot('de perto (escuro): gota acesa e as 3 ampolas');
  `,
  vitraSelecao: `
    if (!ROSTER_ORDER.includes('vitra')) ROSTER_ORDER[ROSTER_ORDER.length - 1] = 'vitra';
    GAME.screen('select', { mode: 'cpu' }); GAME.frames(90);
    SelectScreen.cursor[0] = ROSTER_ORDER.indexOf('vitra'); GAME.frames(140);
    shot('seleção: ' + CHARS.vitra.name + ' · motor ' + CHARS.vitra.engine);
  `,
  vitraFilme: (id = 'H', passo = '3', dist = '200', z = '1.35') => base + `
    const [A, B] = reset(${Number(dist)});
    sopra(A, 2);
    const INP = ${INP};
    A.meter = 100;
    const fr = (bits) => { Camera.over = { x: (A.x + B.x) / 2, y: Math.min(-120, A.y - 100), z: ${Number(z)}, w: 1 }; GAME.run(1, bits); };
    fr(INP['${id}']);
    for (let i = 1; i <= 40; i++) { fr(0); if (i % ${Number(passo)} === 0) shot('${id} q' + i + ' [' + A.mv + ' ' + A.mf + ']'); }
  `,
  vitraFluido: (want = 'LC', passo = '4') => base + `
    const FIRST = ${FIRST};
    const [, bit, dir] = FIRST['${want}'];
    const [A, B] = reset(100);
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
