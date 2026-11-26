// Capturas de Kane, o Fundidor de Sinos (kane / kane2 / kaneCarga / kaneCombos10 / kaneMec / kaneX / kanePerto / kaneSelecao / kaneLutas).
const base = `
  const C = CHARS.kane.moves;
  const reset = (dist, b = 'storm', st = 'temple') => {
    GAME.reset('kane', b, st);
    const [A, B] = GAME.G.M.fighters;
    A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1;
    GAME.run(14); HUD.ann.length = 0;
    return [A, B];
  };
  const poeVib = (A, v) => { knbInit(GAME.G.M, A); knbSetVib(GAME.G.M, A, v, 'captura'); A.knbIdleT = 0; };
  const perto = (A, z = 2.05, n = 1, bits = 0) => {
    for (let i = 0; i < n; i++) {
      Camera.over = { x: A.x + A.face * 8, y: A.y - 118, z, w: 1 };
      GAME.run(1, typeof bits === 'function' ? bits(i) : bits);
    }
  };
`;

export default {
  kane: base + `
    let [A, B] = reset(360);
    GAME.run(36); shot('guarda: Silêncio');
    GAME.run(16, IN.RIGHT); shot('andando com o sino');
    [A, B] = reset(540); GAME.run(1, IN.RIGHT); GAME.run(2); GAME.run(1, IN.RIGHT); GAME.run(16, IN.RIGHT); shot('correndo');
    [A, B] = reset(340); GAME.run(1, IN.UP); GAME.run(8); shot('pulo: subindo');
    GAME.run(10); shot('pulo: ápice');
    const golpe = (bits, n, nome, dist = 165) => { [A, B] = reset(dist); GAME.run(1, bits); GAME.run(n); shot(nome); };
    golpe(IN.LIGHT, 5, 'leve: ' + C.L1.name);
    golpe(IN.HEAVY, 12, 'pesado: ' + C.H.name);
    golpe(IN.HEAVY | IN.RIGHT, 14, '→ pesado: ' + C.HF.name, 230);
    golpe(IN.HEAVY | IN.UP, 10, '↑ pesado: ' + C.HU.name);
    golpe(IN.HEAVY | IN.DOWN, 13, '↓ pesado: ' + C.HD.name);
    golpe(IN.HEAVY | IN.LEFT, 15, '← pesado: ' + C.HB.name, 200);
  `,

  kane2: base + `
    let A, B;
    const esp = (bits, n, nome, dist = 280, v = 0) => { [A, B] = reset(dist); poeVib(A, v); GAME.run(1, bits); GAME.run(n); shot(nome); };
    esp(IN.SPECIAL, 15, C.SN.name);
    esp(IN.SPECIAL, 21, C.SN.name + ' (Sino Dobrado)', 340, 80);
    esp(IN.SPECIAL | IN.RIGHT, 14, C.SF.name, 250);
    esp(IN.SPECIAL | IN.DOWN, 9, C.SD.name, 170);
    esp(IN.SPECIAL | IN.UP, 9, C.SU.name, 140);
    esp(IN.SPECIAL | IN.LEFT, 9, C.SB.name, 190, 60);
    [A, B] = reset(250); GAME.run(1, IN.UP | IN.RIGHT); GAME.run(10); GAME.run(1, IN.SPECIAL); GAME.run(10); shot('no ar: ' + C.JS.name);
    [A, B] = reset(190); GAME.run(1, IN.UP); GAME.run(12); GAME.run(1, IN.SPECIAL | IN.DOWN); GAME.run(11); shot('no ar ↓: ' + C.JSD.name);
  `,

  // Golpes carregados (H, HF, HD, SN) + esculturas de especiais (SF, SU, SB, JSD)
  kaneCarga: base + `
    let [A, B] = reset(175);
    GAME.run(44, IN.HEAVY); shot('1. Carga de H: Sino Fantasma + Mandalas');
    GAME.run(8, IN.HEAVY); GAME.run(3); shot('2. H Carregado (lv 2): Impact Frame + Shumoku');
    [A, B] = reset(215); GAME.run(54, IN.HEAVY | IN.RIGHT); GAME.run(6); shot('3. HF Carregado (lv 2): Tora Shumoku + +14 Vib');
    [A, B] = reset(170); GAME.run(53, IN.HEAVY | IN.DOWN); GAME.run(6); shot('4. HD Carregado (lv 2): Terremoto (gb)');
    [A, B] = reset(310); GAME.run(44, IN.SPECIAL); GAME.run(9); shot('5. SN Carregado: Mandala Acústica Real (2x)');
    [A, B] = reset(245); GAME.run(1, IN.SPECIAL | IN.RIGHT); GAME.run(14); shot('6. SF: Cabeça de Dragão-Aríete + Placas');
    [A, B] = reset(155); GAME.run(1, IN.SPECIAL | IN.UP); GAME.run(8); shot('7. SU: Pilar Acústico de Campanário');
    [A, B] = reset(195); GAME.run(1, IN.UP); GAME.run(12); GAME.run(1, IN.SPECIAL | IN.DOWN); GAME.run(10); shot('8. JSD: Campânula Gigante na Queda');
  `,

  // As 10 esculturas sólidas únicas dos 10 combos fluidos
  kaneCombos10: base + `
    const rodaCombo = (dir, bit, fCombo, rotulo, dist = 105) => {
      const [A, B] = reset(dist, 'monk');
      B.hp = B.hpMax = 3000;
      let visto = false, q = 0;
      for (let i = 0; i < 160; i++) {
        const d = dir === 'F' ? IN.RIGHT : dir === 'B' ? IN.LEFT : dir === 'U' ? IN.UP : dir === 'D' ? IN.DOWN : 0;
        GAME.run(1, d | (!visto && i % 3 === 0 ? bit : 0));
        if (A.mv && /^(LC|KC)/.test(A.mv)) { visto = true; q++; if (q >= fCombo) break; }
      }
      shot(rotulo);
    };
    rodaCombo('',  IN.LIGHT, 16, '1. LC Três Badaladas: Tora Shumoku + 鐘');
    rodaCombo('F', IN.LIGHT, 16, '2. LCF Aríete do Templo: Portão Duplo');
    rodaCombo('D', IN.LIGHT, 17, '3. LCD Molde de Barro: Fôrma Incandescente');
    rodaCombo('U', IN.LIGHT, 19, '4. LCU Torre Sineira: Campanário e Sino');
    rodaCombo('B', IN.LIGHT, 15, '5. LCB Volta do Jugo: Pêndulo em Corrente');
    rodaCombo('',  IN.KICK,  24, '6. KC Passos de Bronze: 5 Polígonos Cimáticos');
    rodaCombo('F', IN.KICK,  15, '7. KCF Quebra-Portão: Rolo de Bronze');
    rodaCombo('D', IN.KICK,  16, '8. KCD Fundação: Campânula Invertida');
    rodaCombo('U', IN.KICK,  18, '9. KCU Contrapeso: Roldana da Fundição');
    rodaCombo('B', IN.KICK,  17, '10. KCB Pêndulo Largo: Carrilhão de 6 Sinos');
  `,

  // A mecânica Vibração do Bronze passo a passo + HUD
  kaneMec: base + `
    let [A, B] = reset(240);
    GAME.run(12); shot('1. Silêncio (Vibração ' + Math.round(A.knbVib) + ')');
    GAME.run(1, IN.SPECIAL | IN.DOWN); GAME.run(10); shot('2. Tocar o Bronze (+28 → ' + Math.round(A.knbVib) + ')');
    [A, B] = reset(145); GAME.run(10, IN.BLOCK, 0); GAME.run(1, IN.BLOCK, IN.HEAVY); GAME.run(15, IN.BLOCK, 0); shot('3. Bloqueio no bronze (+12 → ' + Math.round(A.knbVib) + ')');
    [A, B] = reset(220); poeVib(A, 42); GAME.run(24); shot('4. Ressonância (' + Math.round(A.knbVib) + '): ondas estacionárias');
    [A, B] = reset(155); poeVib(A, 42); GAME.run(1, IN.HEAVY); GAME.run(13); shot('5. Pesado em Ressonância (+11 dano, transfere 12 → ' + Math.round(A.knbVib) + ')');
    [A, B] = reset(340); poeVib(A, 80); GAME.run(20); shot('6. Sino Dobrado (' + Math.round(A.knbVib) + '): harmônico duplo');
    GAME.run(1, IN.SPECIAL); GAME.run(20); shot('7. Onda de Badalo + 2º Harmônico (' + Math.round(A.knbVib) + ')');
    [A, B] = reset(200); A.hp = A.hpMax - 80; A.knbHp = A.hp; poeVib(A, 70); GAME.run(1, IN.SPECIAL | IN.LEFT); GAME.run(10); shot('8. Mão no Bronze: Palma Dourada (+35 HP)');
  `,

  // O supremo Meia-Noite na Fundição em 3 atos quadro a quadro
  kaneX: base + `
    let [A, B] = reset(210);
    B.hp = B.hpMax = 3000; A.meter = 100; poeVib(A, 75); GAME.run(16);
    GAME.run(1, IN.SUPER); GAME.run(19); shot('chama o supremo');
    for (let i = 0; i < 40; i++) { GAME.run(1); if (GAME.G.M.cine) break; }
    const G = GAME.G;
    const to = (f, nome) => {
      let k = 0;
      while (G.M.cine && G.M.cine.f < f && k++ < 400) { Supreme.camera(G); GAME.run(1); }
      Supreme.camera(G);
      shot(nome + ' (f' + (G.M.cine ? G.M.cine.f : 'fim') + ')');
    };
    to(28, 'Ato 1: correntes e sino descem');
    to(42, 'Ato 1: raio-X do rival preso');
    to(85, 'Ato 2: 1º Shumoku + mandala');
    to(137, 'Ato 2: 2º Shumoku (outro lado)');
    to(216, 'Ato 3: salto acima das nuvens');
    to(237, 'Ato 3: 108ª badalada no ryūzu');
    to(245, 'explosão em placas de bronze');
    to(290, 'saudação');
    while (G.M.cine) GAME.run(1);
    GAME.run(20); shot('depois (dano ' + (3000 - B.hp) + ')');
  `,

  kanePerto: base + `
    let [A] = reset(380);
    perto(A, 2.25, 45); shot('guarda: sino rachado, jugo, cordas e trave');
    [A] = reset(380); poeVib(A, 45); perto(A, 2.25, 40); shot('Ressonância: ondas no sino');
    [A] = reset(380); poeVib(A, 85); perto(A, 2.2, 40); shot('Sino Dobrado: ouro vivo na fenda');
    [A] = reset(220); perto(A, 1.95, 1, IN.HEAVY); perto(A, 1.95, 12); shot('Badalada Direta');
  `,

  kaneSelecao: `
    if (!ROSTER_ORDER.includes('kane')) ROSTER_ORDER[ROSTER_ORDER.length - 1] = 'kane';
    GAME.screen('select', { mode: 'cpu' }); GAME.frames(90);
    SelectScreen.cursor[0] = ROSTER_ORDER.indexOf('kane'); GAME.frames(150);
    shot('seleção: ' + CHARS.kane.name + ' · motor ' + CHARS.kane.engine);
    GAME.frames(180); shot('seleção: prévia viva');
  `,

  kaneLutas: `
    for (const b of ['tide', 'monk', 'destiny', 'storm']) {
      GAME.start({ p1: 'kane', p2: b, stage: 'temple', cpu: ['aggressive', 'chaotic'], skipIntro: true, seed: b.length * 9 + 5 });
      GAME.G.M.fighters[0].meter = 100;
      for (let k = 0; k < 2; k++) {
        GAME.frames(300);
        const A = GAME.G.M.fighters[0];
        shot('kane x ' + b + ' t' + (k + 1) + ' · vib ' + Math.round(A.knbVib || 0));
      }
    }
  `,
};
