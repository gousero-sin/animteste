// Capturas do Ipupiara, o Afogador da Costa (node tools/shot.mjs ipu / ipu2 / ipuMec / ipuX / ipuPerto / ipuParado /
// ipuReacao / ipuLutas / ipuRelogio / ipuRegra / ipuSelecao / ipuFilme:<golpe>:<passo> / ipuFluido:<combo>:<passo>).
const base = `
  const C = CHARS.ipu.moves;
  const reset = (dist, b = 'storm', st = 'temple') => { GAME.reset('ipu', b, st); const [A, B] = GAME.G.M.fighters; A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1; GAME.run(14); HUD.ann.length = 0; return [A, B]; };
`;
const INP = `{ L1: IN.LIGHT, L2: IN.LIGHT, H: IN.HEAVY, HF: IN.HEAVY | IN.RIGHT, HU: IN.HEAVY | IN.UP, HB: IN.HEAVY | IN.LEFT, HD: IN.HEAVY | IN.DOWN, K: IN.KICK, KF: IN.KICK | IN.RIGHT, KU: IN.KICK | IN.UP, KD: IN.KICK | IN.DOWN, KB: IN.KICK | IN.LEFT, SN: IN.SPECIAL, SF: IN.SPECIAL | IN.RIGHT, SD: IN.SPECIAL | IN.DOWN, SU: IN.SPECIAL | IN.UP, SB: IN.SPECIAL | IN.LEFT, X: IN.SUPER, LF: IN.LIGHT | IN.RIGHT, LU: IN.LIGHT | IN.UP, LD: IN.LIGHT | IN.DOWN, LB: IN.LIGHT | IN.LEFT }`;
const FIRST = `{ LC: ['L1', IN.LIGHT, 0], LCF: ['LF', IN.LIGHT, IN.RIGHT], LCD: ['LD', IN.LIGHT, IN.DOWN], LCU: ['LU', IN.LIGHT, IN.UP], LCB: ['LB', IN.LIGHT, IN.LEFT], KC: ['K', IN.KICK, 0], KCF: ['KF', IN.KICK, IN.RIGHT], KCD: ['KD', IN.KICK, IN.DOWN], KCU: ['KU', IN.KICK, IN.UP], KCB: ['KB', IN.KICK, IN.LEFT] }`;

export default {
  // visual e golpes de base
  ipu: base + `
    let [A, B] = reset(380);
    GAME.run(40); shot('guarda: o barril, as mãos enormes, a crina de água');
    GAME.run(14, IN.RIGHT); shot('andando: o bamboleio');
    [A, B] = reset(560); GAME.run(1, IN.RIGHT); GAME.run(2); GAME.run(1, IN.RIGHT); GAME.run(16, IN.RIGHT); shot('correndo: ' + A.st);
    [A, B] = reset(340); GAME.run(1, IN.UP); GAME.run(8); shot('pulo: subindo');
    GAME.run(10); shot('pulo: ápice');
    GAME.run(10); shot('pulo: caindo');
    const golpe = (bits, n, nome, dist = 160) => { [A, B] = reset(dist); GAME.run(1, bits); GAME.run(n); shot(nome); };
    golpe(IN.LIGHT, 6, 'leve: ' + C.L1.name);
    [A, B] = reset(160); GAME.run(1, IN.LIGHT); GAME.run(8); GAME.run(1, IN.LIGHT); GAME.run(6); shot('leve › leve: ' + C.L2.name);
    golpe(IN.HEAVY, 10, 'pesado: o braço vai longe para trás');
    golpe(IN.HEAVY, 15, 'pesado: ' + C.H.name);
    golpe(IN.HEAVY | IN.RIGHT, 15, '→ pesado: ' + C.HF.name, 240);
    golpe(IN.HEAVY | IN.UP, 12, '↑ pesado: ' + C.HU.name);
    golpe(IN.KICK, 9, 'chute: ' + C.K.name);
    golpe(IN.KICK | IN.DOWN, 10, '↓ chute: ' + C.KD.name);
    [A, B] = reset(260); GAME.run(1, IN.UP | IN.RIGHT); GAME.run(10); GAME.run(1, IN.HEAVY); GAME.run(10); shot('no ar: ' + C.JH.name);
    [A, B] = reset(130); GAME.run(1, 0, IN.HEAVY); GAME.run(18); shot('apanhando');
  `,
  // especiais, agarrões e o plus
  ipu2: base + `
    let A, B;
    const esp = (bits, n, nome, dist = 300, hold = 0) => { [A, B] = reset(dist); GAME.run(1, bits); for (let i = 0; i < n; i++) GAME.run(1, hold); shot(nome); };
    esp(IN.SPECIAL, 12, C.SN.name + ': enche o papo');
    esp(IN.SPECIAL, 30, C.SN.name + ': o globo', 420);
    esp(IN.SPECIAL | IN.RIGHT, 10, C.SF.name + ': os braços abertos (o aviso)', 200);
    esp(IN.SPECIAL | IN.RIGHT, 40, C.SF.name + ': o aperto', 200);
    esp(IN.SPECIAL | IN.DOWN, 30, C.SD.name + ': derrubado pelos tornozelos', 150);
    [A, B] = reset(240); GAME.run(1, 0, IN.UP | IN.LEFT); for (let i = 0; i < 60 && !(B.y < -60 && B.vy > -150 && Math.abs(B.x - A.x) < 170); i++) GAME.run(1, 0, IN.LEFT); GAME.run(1, IN.SPECIAL | IN.UP); GAME.run(9); shot(C.SU.name + ': arrancou do ar');
    GAME.run(13); shot(C.SU.name + ': no chão');
    esp(IN.SPECIAL | IN.LEFT, 40, C.SB.name + ': inspira', 400);
    esp(IN.HEAVY | IN.DOWN, 16, C.HD.name, 160);
    esp(IN.HEAVY | IN.LEFT, 26, C.HB.name + ': o giro pela nuca', 120);
    [A, B] = reset(260); GAME.run(1, IN.UP | IN.RIGHT); GAME.run(10); GAME.run(1, IN.SPECIAL); GAME.run(10); shot('no ar: ' + C.JS.name);
    [A, B] = reset(160); GAME.run(1, IN.UP); GAME.run(14); GAME.run(1, IN.SPECIAL | IN.DOWN); GAME.run(14); shot('no ar ↓: ' + C.JSD.name);
  `,
  // o Abraço de perto, contra três corpos diferentes: o pega, os apertos e o rival depois (ipuAbraco ou ipuAbraco:monk)
  ipuAbraco: (foes = 'monk,storm,tide') => base + `
    for (const foe of '${String(foes).replace(/[^a-z,]/g, '')}'.split(',')) {
      const [A, B] = reset(200, foe);
      GAME.run(1, IN.SPECIAL | IN.RIGHT);
      for (let i = 1; i <= 140; i++) {
        Camera.over = { x: A.x + A.face * 40, y: -120, z: 2.4, w: 1 }; GAME.run(1);
        const c = GAME.G.M.cine;
        if (c && [12, 24, 34, 46, 56].includes(c.f) && !GAME.G.M.hitstop) shot(foe + ' q' + c.f + ' [' + B.anim + ']');
      }
      shot(foe + ' depois: bolha ' + (A.ipuBubT | 0));
    }
  `,
  // a mecânica passo a passo, com o HUD (a barra de Ar do rival debaixo da vida dele)
  ipuMec: base + `
    let [A, B] = reset(220);
    GAME.run(10); shot('Ar cheio: a barra do rival');
    [A, B] = reset(200); GAME.run(1, IN.SPECIAL | IN.RIGHT); GAME.run(80); shot('abraço: a bolha de 240 (' + Math.round(A.ipuAir) + ')');
    GAME.run(120); shot('o Ar descendo: ' + Math.round(A.ipuAir));
    A.ipuAir = 38; GAME.run(4); shot('FALTA DE AR');
    A.ipuAir = 2; GAME.run(30); shot('AFOGADO: tonto (' + B.st + ')');
    GAME.run(1, IN.SPECIAL | IN.RIGHT); GAME.run(50); shot('o abraço entra de graça');
    [A, B] = reset(380); GAME.run(1, IN.SPECIAL | IN.LEFT); GAME.run(56); shot('Fôlego Fundo completo');
    GAME.run(14); GAME.run(1, IN.SPECIAL); GAME.run(24); shot('Golfada: o globo vai');
    for (let i = 0; i < 60 && !(A.ipuBubT > 0); i++) GAME.run(1);
    GAME.run(20); shot('a bolha drena em dobro: Ar ' + Math.round(A.ipuAir) + (A.ipuBubDeep ? ' (×2)' : ''));
    // o rival se levanta com a bolha, chega perto e bate nele: a bolha estoura no quadro do acerto
    [A, B] = reset(200); GAME.run(1, IN.SPECIAL | IN.RIGHT);
    for (let i = 0; i < 300 && (GAME.G.M.cine || !(A.ipuBubT > 0) || B.st !== 'idle'); i++) GAME.run(1);
    B.x = A.x + A.face * 120; B.face = -A.face;
    let popped = 0;
    for (let i = 0; i < 40 && !popped; i++) { GAME.run(1, 0, i % 8 === 0 ? IN.LIGHT : 0); popped = GAME.G.M.events.some(e => e.type === 'ipuBubblePop'); }
    GAME.run(2); shot('o rival bateu nele: a bolha estoura (' + (popped ? 'estourou' : 'não') + ', bolha ' + (A.ipuBubT | 0) + ')');
  `,
  // o supremo
  ipuX: base + `
    let [A, B] = reset(220); A.meter = 100; A.ipuAir = 40; GAME.run(20);
    GAME.run(1, IN.SUPER); GAME.run(24); shot('chama');
    for (let i = 0; i < 40; i++) { GAME.run(1); if (GAME.G.M.cine) break; }
    const G = GAME.G;
    const to = (f, nome) => { let k = 0; while (G.M.cine && G.M.cine.f < f && k++ < 400) { Supreme.camera(G); GAME.run(1); } Supreme.camera(G); shot(nome + ' ' + (G.M.cine ? G.M.cine.f : 'fim')); };
    to(10, 'o abraço'); to(36, 'a noite fecha'); to(70, 'afundam: a lua lá em cima'); to(86, 'primeira golfada');
    to(120, 'segunda'); to(154, 'terceira'); to(188, 'quarta'); to(214, 'o escuro: só os olhos');
    to(236, 'o silêncio'); to(262, 'ele solta'); to(290, 'o rival sobe sozinho'); to(300, 'rompe a superfície');
    to(316, 'cai no palco'); to(336, 'fim');
    GAME.run(30); shot('depois');
  `,
  // de perto
  ipuPerto: base + `
    const near = (A, z = 2.2, n = 1, bits = 0) => { for (let i = 0; i < n; i++) { Camera.over = { x: A.x + A.face * 10, y: A.y - 130, z, w: 1 }; GAME.run(1, typeof bits === 'function' ? bits(i) : bits); } };
    let [A] = reset(380);
    near(A, 2.6, 50); shot('guarda: a cabeça de foca, os bigodes, as cracas');
    near(A, 2.4, 14, IN.RIGHT); shot('andando');
    [A] = reset(200); near(A, 2.2, 1, IN.LIGHT); near(A, 2.2, 6); shot('mão espalmada');
    [A] = reset(200); near(A, 2.0, 1, IN.HEAVY | IN.DOWN); near(A, 2.0, 16); shot('caldo');
    [A] = reset(200); near(A, 2.0, 1, IN.SPECIAL | IN.RIGHT); near(A, 2.0, 40); shot('o abraço');
    [A] = reset(380); A.meter = 100; near(A, 2.2, 40); shot('barra cheia');
  `,
  // vinte segundos parado, um quadro por segundo: respiração, apoio e os gestos soltos
  ipuParado: base + `
    const [A] = reset(560);
    for (let s = 1; s <= 20; s++) { for (let i = 0; i < 60; i++) { Camera.over = { x: A.x, y: -130, z: 2.2, w: 1 }; GAME.run(1); } shot('parado ' + s + 's [' + (A.anim || A.st) + ']'); }
  `,
  // apanhando na cabeça, na barriga e na perna, bloqueando, quicando e na parede
  ipuReacao: base + `
    let A, B;
    const leva = (bitsB, n, nome, dist = 150, pre) => { [A, B] = reset(dist); if (pre) pre(A, B); for (let i = 0; i < n; i++) { Camera.over = { x: A.x, y: -130, z: 1.6, w: 1 }; GAME.run(1, 0, i === 0 ? bitsB : 0); } shot(nome); };
    leva(IN.HEAVY | IN.UP, 14, 'na cabeça');
    leva(IN.HEAVY, 16, 'na barriga');
    leva(IN.KICK | IN.DOWN, 12, 'na perna');
    [A, B] = reset(150); for (let i = 0; i < 18; i++) { Camera.over = { x: A.x, y: -130, z: 1.6, w: 1 }; GAME.run(1, IN.BLOCK, i === 12 ? IN.HEAVY : 0); } shot('bloqueando');
    leva(IN.KICK | IN.DOWN, 30, 'quicando');
    leva(IN.HEAVY | IN.RIGHT, 26, 'na parede', 150, (A, B) => { const lim = ARENA.half - ARENA.wallPad; A.x = lim - 40; B.x = A.x - 150; A.face = -1; B.face = 1; });
  `,
  // luta de verdade com a IA
  ipuLutas: `
    for (const b of ['tide', 'monk', 'destiny', 'storm']) {
      GAME.start({ p1: 'ipu', p2: b, stage: 'temple', cpu: ['aggressive', 'chaotic'], skipIntro: true, seed: b.length * 7 + 3 });
      GAME.G.M.fighters[0].meter = 100;
      for (let k = 0; k < 2; k++) { GAME.frames(300); shot('ipu x ' + b + ' t' + (k + 1)); }
    }
  `,
  // silhueta em fundo claro e pequena (30%)
  ipuClaro: base + `
    let [A, B] = reset(300, 'monk', 'temple');
    GAME.run(30); shot('guarda');
    [A, B] = reset(200, 'monk', 'temple'); GAME.run(1, IN.SPECIAL | IN.RIGHT); GAME.run(40); shot('abraço');
    [A, B] = reset(160, 'monk', 'temple'); GAME.run(1, IN.HEAVY | IN.RIGHT); GAME.run(15); shot('empurrão de peito');
  `,
  // a tela de seleção de verdade com o cartão dele (ele entra no elenco só na integração: aqui troca o último cartão)
  ipuSelecao: `
    const last = ROSTER_ORDER.length - 1, keep = ROSTER_ORDER[last];
    if (!ROSTER_ORDER.includes('ipu')) ROSTER_ORDER[last] = 'ipu';
    GAME.screen('select', { mode: 'cpu' }); GAME.frames(90);
    SelectScreen.cursor[0] = ROSTER_ORDER.indexOf('ipu'); GAME.frames(150);
    shot('seleção: ' + CHARS.ipu.name + ' · motor ' + CHARS.ipu.engine);
    GAME.frames(120); shot('seleção: a prévia dos golpes');
    ROSTER_ORDER[last] = keep;
  `,
  // nos três momentos do Relógio da Alvorada (noite, aurora, dia), no cenário de casa (quebramar) quando ele existir.
  // Sem ele, um PROXY de praia pintado aqui mesmo com o Relógio de verdade (Alvorada.sky, Alvorada.tint, Alvorada.shade):
  // o céu, o mar no horizonte e a areia molhada mudam de cor com k como mudarão nos cenários novos. Não é o cenário real:
  // a legibilidade final fica para quando conves, recife e quebramar existirem.
  ipuRelogio: `
    const real = typeof STAGES !== 'undefined' && STAGES.quebramar && STAGES.quebramar.art;
    const k0 = { noite: 0, aurora: 0.5, dia: 1 };
    STAGE_ART.ipuAlvProxy = (ctx, cam, V) => {
      const k = Alvorada.k(GAME.G), L = Alvorada.tint(k), I = Alvorada.light(k);
      Alvorada.sky(ctx, V, k);
      Camera.apply(ctx, V, cam);
      const sea = Alvorada.shade([40, 78, 104], k, 0.9), foam = Alvorada.shade([226, 240, 244], k, 0.6), sand = Alvorada.shade([150, 132, 104], k, 0.85);
      ctx.fillStyle = Alvorada.rgba(sea, 1); ctx.fillRect(-2400, -170, 4800, 170);
      ctx.strokeStyle = Alvorada.rgba(foam, 0.7); ctx.lineWidth = 3;
      for (let i = 0; i < 3; i++) { ctx.beginPath(); for (let x = -2400; x <= 2400; x += 60) { const y = -14 - i * 22 + Math.sin(x * 0.01 + i) * 4; if (x === -2400) ctx.moveTo(x, y); else ctx.lineTo(x, y); } ctx.stroke(); }
      // a lua (de noite) e o sol (da aurora em diante) no horizonte
      if (k < 0.5) { ctx.fillStyle = Alvorada.rgba([236, 240, 250], 1 - k * 2); ctx.beginPath(); ctx.arc(-520, -460, 40, 0, Math.PI * 2); ctx.fill(); }
      Alvorada.drawSun(ctx, 420, -170, 70, k, { rise: 300 });
      // lampiões do cais: a luz quente que segura a noite
      for (const x of [-700, 700]) { ctx.fillStyle = '#20262c'; ctx.fillRect(x - 4, -260, 8, 260); const a = 1 - k; const g = ctx.createRadialGradient(x, -270, 4, x, -270, 160); g.addColorStop(0, 'rgba(255,214,150,' + (0.85 * a) + ')'); g.addColorStop(1, 'rgba(255,214,150,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, -270, 160, 0, Math.PI * 2); ctx.fill(); }
      void L; void I;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = 'rgba(0,0,0,0)'; void sand;
    };
    const proxyFloor = (ctx) => { const k = Alvorada.k(GAME.G); ctx.fillStyle = Alvorada.rgba(Alvorada.shade([150, 132, 104], k, 0.85), 1); ctx.fillRect(-2400, 0, 4800, 600); ctx.fillStyle = Alvorada.rgba(Alvorada.shade([226, 240, 244], k, 0.6), 0.35); ctx.fillRect(-2400, 0, 4800, 6); };
    for (const nome of ['noite', 'aurora', 'dia']) {
      GAME.start({ p1: 'ipu', p2: 'tide', stage: real ? 'quebramar' : 'temple', cpu: [null, null], skipIntro: true, seed: 3 });
      if (!real) GAME.G.stage = Object.assign({}, GAME.G.stage, { id: 'ipuAlvProxy', ownSky: true, floor: proxyFloor, weather: null });
      Alvorada.fixed = k0[nome];
      const M = GAME.G.M, [A, B] = M.fighters; A.x = -100; B.x = 100;
      GAME.run(40); HUD.ann.length = 0; GAME.run(1); shot((real ? 'quebramar' : 'proxy de praia (Relógio real)') + ' · ' + nome);
      GAME.run(1, IN.SPECIAL | IN.RIGHT); GAME.run(40); shot(nome + ': o abraço');
    }
    Alvorada.fixed = null;
  `,
  // uma partida em cada cenário novo com a regra ligada (os cenários são de outros agentes; sem eles, o templo com a regra)
  ipuRegras: `
    for (const [st, rule] of [['conves', 'pvvList'], ['recife', 'pvvTide'], ['quebramar', 'pvvBreak']]) {
      const ok = typeof STAGES !== 'undefined' && STAGES[st] && STAGES[st].art;
      GAME.start({ p1: 'ipu', p2: 'monk', stage: ok ? st : 'temple', cpu: ['aggressive', 'chaotic'], skipIntro: true, seed: 11 });
      const M = GAME.G.M;
      if (!M.ruleId) { M.ruleId = rule; M.ruleS = STAGE_RULES[rule].init(M); }
      GAME.frames(900); shot((ok ? st : 'temple') + ' + ' + rule + ' · Ar do rival ' + Math.round(M.fighters[0].ipuAir));
    }
  `,
  // um golpe quadro a quadro: ipuFilme:H:3
  ipuFilme: (id = 'H', passo = '3', dist = '200', z = '1.35') => base + `
    const [A, B] = reset(${Number(dist)});
    const INP = ${INP};
    A.meter = 100;
    const fr = (bits) => { Camera.over = { x: (A.x + B.x) / 2, y: Math.min(-130, A.y - 110), z: ${Number(z)}, w: 1 }; GAME.run(1, bits); };
    fr(INP['${id}']);
    for (let i = 1; i <= 44; i++) { fr(0); if (i % ${Number(passo)} === 0) shot('${id} q' + i + ' [' + A.mv + ' ' + A.mf + ']'); }
  `,
  // um combo fluido inteiro: ipuFluido:LCB:4
  ipuFluido: (want = 'LC', passo = '4') => base + `
    const FIRST = ${FIRST};
    const [first, bit, dir] = FIRST['${want}'];
    const [A, B] = reset(100);
    let seen = 0;
    for (let i = 0; i < 260; i++) {
      Camera.over = { x: (A.x + B.x) / 2, y: Math.min(-120, (A.y + B.y) / 2 - 120), z: 1.15, w: 1 };
      const fwd = B.x >= A.x ? IN.RIGHT : IN.LEFT, back = fwd === IN.RIGHT ? IN.LEFT : IN.RIGHT;
      const d = dir === IN.RIGHT ? fwd : dir === IN.LEFT ? back : dir;
      GAME.run(1, A.mv === '${want}' ? 0 : d | (i % 3 === 0 ? bit : 0));
      if (A.mv === '${want}' && A.mf % ${Number(passo)} === 0 && A.mf !== seen) { seen = A.mf; shot('${want} ' + A.mf); }
      if (seen && A.mv !== '${want}') break;
    }
  `,
};
