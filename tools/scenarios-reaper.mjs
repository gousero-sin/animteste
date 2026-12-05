// Capturas do Ceifador de Sangue (motor 4.5; rival das capturas: tide, koi ou kane; casa: lava):
// node tools/shot.mjs cefVitrine / cefRetrato / cefGolpes / cefEsp / cefMec / cefReacao / cefX / cefLutas / cefClaro /
// cefSelecao / cefAndar:<passo> / cefCorre:<passo> / cefPulo:<passo> / cefKo:<passo> / cefParado120 / cefCenas /
// cefFilme:<golpe>:<passo>:<dist>:<zoom>:<gume> / cefFluido:<combo>:<passo>:<gume>
const base = `
  const C = CHARS.reaper.moves;
  // xa e xb: posições pedidas, postas ANTES dos 14 quadros de assentar (mover o lutador depois esticava o pano)
  const reset = (dist, b = 'tide', st = 'lava', xa, xb) => { GAME.reset('reaper', b, st); const [A, B] = GAME.G.M.fighters; A.x = xa !== undefined ? xa : -dist / 2; B.x = xb !== undefined ? xb : dist / 2; A.face = 1; B.face = -1; GAME.run(14); HUD.ann.length = 0; return [A, B]; };
  // lupa: depois de cada quadro desenhado, amplia um recorte da tela (em pixels da tela) para a tela inteira
  const lupa = (sx, sy, sw, sh) => {
    const r0 = GAME.render, cv = document.getElementById('game'), tmp = document.createElement('canvas');
    GAME.render = (...a) => {
      r0.apply(GAME, a);
      const X = sx * cv.width / 1280, Y = sy * cv.height / 720, Wd = sw * cv.width / 1280, Hd = sh * cv.height / 720;
      tmp.width = Math.max(1, Math.round(Wd)); tmp.height = Math.max(1, Math.round(Hd));
      tmp.getContext('2d').drawImage(cv, X, Y, Wd, Hd, 0, 0, tmp.width, tmp.height);
      const c = cv.getContext('2d'); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.imageSmoothingEnabled = true;
      c.fillStyle = '#000'; c.fillRect(0, 0, cv.width, cv.height);
      const k = Math.min(cv.width / tmp.width, cv.height / tmp.height);
      c.drawImage(tmp, (cv.width - tmp.width * k) / 2, (cv.height - tmp.height * k) / 2, tmp.width * k, tmp.height * k); c.restore();
    };
    return () => { GAME.render = r0; };
  };
  // põe o Gume num valor (o alcance e os fios acompanham)
  const gume = (A, v) => { A.cefGume = v; A.cefGumeQ = v; A.cefSecoT = 0; };
  const perto = (A, z = 2.0, n = 1, bits = 0, dx = 40, dy = 130) => { for (let i = 0; i < n; i++) { Camera.over = { x: A.x + A.face * dx, y: A.y - dy, z, w: 1 }; GAME.run(1, typeof bits === 'function' ? bits(i) : bits); } };
  const meio = (A, B, z = 1.25, n = 1, a = 0, b = 0) => { for (let i = 0; i < n; i++) { Camera.over = { x: (A.x + B.x) / 2, y: Math.min(A.y, B.y) * 0.7 - 130, z, w: 1 }; GAME.run(1, typeof a === 'function' ? a(i) : a, typeof b === 'function' ? b(i) : b); } };
`;
const INP = `{ L1: IN.LIGHT, L2: IN.LIGHT, H: IN.HEAVY, HF: IN.HEAVY | IN.RIGHT, HU: IN.HEAVY | IN.UP, HB: IN.HEAVY | IN.LEFT, HD: IN.HEAVY | IN.DOWN, K: IN.KICK, KF: IN.KICK | IN.RIGHT, KU: IN.KICK | IN.UP, KD: IN.KICK | IN.DOWN, KB: IN.KICK | IN.LEFT, SN: IN.SPECIAL, SF: IN.SPECIAL | IN.RIGHT, SD: IN.SPECIAL | IN.DOWN, SU: IN.SPECIAL | IN.UP, SB: IN.SPECIAL | IN.LEFT, X: IN.SUPER, LF: IN.LIGHT | IN.RIGHT, LU: IN.LIGHT | IN.UP, LD: IN.LIGHT | IN.DOWN, LB: IN.LIGHT | IN.LEFT }`;
const FIRST = `{ LC: ['L1', IN.LIGHT, 0], LCF: ['LF', IN.LIGHT, IN.RIGHT], LCD: ['LD', IN.LIGHT, IN.DOWN], LCU: ['LU', IN.LIGHT, IN.UP], LCB: ['LB', IN.LIGHT, IN.LEFT], KC: ['K', IN.KICK, 0], KCF: ['KF', IN.KICK, IN.RIGHT], KCD: ['KD', IN.KICK, IN.DOWN], KCU: ['KU', IN.KICK, IN.UP], KCB: ['KB', IN.KICK, IN.LEFT] }`;

export default {
  // a vitrine: o corpo inteiro com a lâmina sobre a cabeça, nos três Gumes, andando, correndo, freando e os golpes que
  // mostram a foice
  cefVitrine: (foe = 'tide') => base + `
    let [A, B] = reset(620, '${foe}'); perto(A, 1.55, 50, 0, 30, 140); shot('guarda: a lâmina sobre a cabeça (gume seco)');
    gume(A, 40); perto(A, 1.55, 40, 0, 50, 140); shot('Gume 40: a lâmina de sangue (+20) e os fios');
    gume(A, 120); perto(A, 1.55, 40, 0, 60, 140); shot('Gume 120: +60, ele murcha');
    [A, B] = reset(900, '${foe}', 'lava', -380, 520); perto(A, 1.55, 50, IN.RIGHT, 30, 130); shot('andando: desliza, boia um palmo (' + A.st + ')');
    // corrida estável (o mixer já saiu da transição) e a freada no meio, com a foice jogada para trás
    [A, B] = reset(900, '${foe}', 'lava', -560, 560); perto(A, 1.4, 1, IN.RIGHT, 0); perto(A, 1.4, 2, 0, 0); perto(A, 1.4, 1, IN.RIGHT, 0); perto(A, 1.4, 44, IN.RIGHT, -20); shot('correndo: a foice deitada atrás (' + A.st + ')');
    perto(A, 1.4, 5, 0, 0); shot('freada: o peso da foice o segura (' + A.st + ' ' + A.af + ')');
    [A, B] = reset(250, '${foe}'); gume(A, 40); perto(A, 1.4, 1, IN.LIGHT, 90); perto(A, 1.4, 5, 0, 90); shot(C.L1.name + ' (Gume 40)');
    [A, B] = reset(320, '${foe}'); perto(A, 1.3, 1, IN.HEAVY, 60); perto(A, 1.3, 10, 0, 60, 150); shot(C.H.name + ': a foice sobe');
    perto(A, 1.3, 5, 0, 90); shot(C.H.name + ': o arco');
    [A, B] = reset(520, '${foe}'); A.hp = 900; perto(A, 1.6, 1, IN.SPECIAL | IN.DOWN, 40); perto(A, 1.6, 8, 0, 40); shot(C.SD.name + ' (quadro 8: paga 40)');
    perto(A, 1.6, 14, 0, 50); shot('a lâmina cresceu');
    [A, B] = reset(240, '${foe}'); perto(A, 1.5, 1, IN.KICK, 40); perto(A, 1.5, 8, 0, 40); shot(C.K.name);
  `,
  // retrato: o capuz, a máscara e a foice de bem perto (use --scale 1), e o HUD ampliado nos três Gumes
  cefRetrato: (q = '40') => base + `
    let [A, B] = reset(620, 'koi'); gume(A, ${Number(q)}); perto(A, 3.2, 50, 0, 10, 160); shot('capuz e máscara (cabeça baixa)');
    perto(A, 3.0, 40, 0, 60, 220); shot('a lâmina e os fios');
    [A, B] = reset(260, 'koi'); perto(A, 3.0, 50, 0, 10, 160); shot('alerta: a cabeça ergue, os pontos rubros');
    Camera.over = null; GAME.run(30);
    const fim = lupa(0, 600, 330, 120);
    for (const v of [0, 30, 90]) { gume(A, v); GAME.run(20); shot('HUD: Gume ' + v); }
    A.hp = 180; GAME.run(10); shot('HUD: EXANGUE');
    fim();
  `,
  // golpes de base e por direção, um retrato no quadro ativo
  cefGolpes: (foe = 'tide') => base + `
    const INP = ${INP};
    for (const [id, d, n] of [['L1', 190, 6], ['L2', 170, 7], ['H', 240, 16], ['HF', 300, 13], ['HU', 170, 10], ['K', 150, 8], ['KD', 170, 10], ['LF', 260, 8], ['LU', 170, 8], ['LD', 210, 7], ['LB', 200, 7], ['KF', 220, 9], ['KU', 120, 9], ['KB', 150, 10]]) {
      let [A, B] = reset(d, '${foe}'); meio(A, B, 1.15, 1, INP[id]); meio(A, B, 1.15, n - 1); shot(id + ': ' + C[id].name);
    }
  `,
  // especiais, ↓ e ← pesado, aéreos
  cefEsp: (foe = 'tide') => base + `
    const INP = ${INP};
    for (const [id, d, n, g] of [['SN', 420, 15, 60], ['SF', 340, 20, 0], ['SU', 130, 12, 0], ['SB', 260, 16, 60], ['HD', 220, 18, 0], ['HB', 180, 14, 0]]) {
      let [A, B] = reset(d, '${foe}'); gume(A, g); meio(A, B, 1.0, 1, INP[id]); meio(A, B, 1.0, n - 1); shot(id + ': ' + C[id].name + (g ? ' (Gume ' + g + ')' : ''));
    }
    const aereo = (bits, n, nome, g = 0) => { let [A, B] = reset(190, '${foe}'); gume(A, g); meio(A, B, 1.0, 1, IN.UP); meio(A, B, 1.0, 9); meio(A, B, 1.0, 1, bits); meio(A, B, 1.0, n); shot(nome); };
    aereo(IN.LIGHT, 6, 'no ar: ' + C.JL.name); aereo(IN.HEAVY, 10, 'no ar: ' + C.JH.name); aereo(IN.SPECIAL, 10, 'no ar: ' + C.JS.name + ' (Gume 60)', 60);
    aereo(IN.SPECIAL | IN.DOWN, 12, 'no ar ↓: ' + C.JSD.name); aereo(IN.HEAVY | IN.DOWN, 10, 'no ar ↓: ' + C.JHD.name);
  `,
  // a mecânica à vista: pagar, alcance, beber, derramar, colher, coalho
  cefMec: (foe = 'tide') => base + `
    let [A, B] = reset(520, '${foe}'); A.hp = 800; meio(A, B, 1.1, 30); shot('gume seco: vida 800');
    meio(A, B, 1.1, 1, IN.SPECIAL | IN.DOWN); meio(A, B, 1.1, 22); shot('abriu a veia: vida ' + A.hp + ', Gume ' + Math.round(A.cefGume));
    [A, B] = reset(240, '${foe}'); gume(A, 80); meio(A, B, 1.2, 20); meio(A, B, 1.2, 1, IN.LIGHT); meio(A, B, 1.2, 5); shot('Gume 80 (+40): a pega curta alcança a 240');
    meio(A, B, 1.2, 20); shot('bebeu: Gume ' + Math.round(A.cefGume));
    [A, B] = reset(150, '${foe}'); gume(A, 80); meio(A, B, 1.2, 20); meio(A, B, 1.2, 1, 0, IN.HEAVY); meio(A, B, 1.2, 10, 0, 0); shot('apanhou: derramou (Gume ' + Math.round(A.cefGume) + ')');
    [A, B] = reset(230, '${foe}'); gume(A, 70); A.hp = 600; meio(A, B, 1.1, 20); meio(A, B, 1.1, 1, IN.SPECIAL | IN.LEFT); meio(A, B, 1.1, 16); shot(C.SB.name + ': a lâmina traz');
    meio(A, B, 1.1, 14); shot('colheu: vida ' + A.hp + ', Gume ' + Math.round(A.cefGume));
    [A, B] = reset(520, '${foe}'); gume(A, 60); A.cefSecoT = 300; meio(A, B, 1.1, 40); shot('COALHANDO: Gume ' + Math.round(A.cefGume));
  `,
  // apanhando na cabeça, na barriga e na perna, bloqueando, lançado e caído
  cefReacao: (foe = 'tide') => base + `
    let A, B;
    const leva = (bitsB, n, nome, dist = 130, pre) => { [A, B] = reset(dist, '${foe}'); if (pre) pre(A, B); for (let i = 0; i < n; i++) { Camera.over = { x: A.x + 20, y: Math.min(A.y, 0) - 130, z: 1.5, w: 1 }; GAME.run(1, 0, i === 0 ? bitsB : 0); } shot(nome); };
    leva(IN.HEAVY, 16, 'apanhando (pesado)');
    leva(IN.KICK | IN.DOWN, 12, 'apanhando (baixo)');
    leva(IN.LIGHT, 8, 'defendendo (o cabo atravessado)', 130, A => { A.cefGume = 0; GAME.run(1, IN.BLOCK); });
    leva(IN.HEAVY | IN.UP, 14, 'lançado');
    leva(IN.KICK | IN.DOWN, 40, 'caído');
  `,
  // supremo: Safra Rubra
  cefX: (foe = 'tide', st = 'lava', q = '60') => base + `
    let [A, B] = reset(260, '${foe}', '${st}'); A.meter = 100; gume(A, ${Number(q)}); A.hp = 700; GAME.run(20);
    GAME.run(1, IN.SUPER); GAME.run(14); shot('a lâmina por trás');
    for (let i = 0; i < 60; i++) { GAME.run(1); if (GAME.G.M.cine) break; }
    const G = GAME.G;
    const to = (f, nome) => { let k = 0; while (G.M.cine && G.M.cine.f < f && k++ < 400) { Supreme.camera(G); GAME.run(1); } Supreme.camera(G); shot(nome + ' ' + (G.M.cine ? G.M.cine.f : 'fim')); };
    to(10, 'preso'); to(34, 'as duas palmas no gume'); to(72, 'a seara nasce'); to(96, 'primeira passada'); to(101, 'eito 1'); to(119, 'eito 2');
    to(137, 'eito 3'); to(155, 'eito 4'); to(173, 'eito 5'); to(204, 'o feixe'); to(236, 'de costas, a foice no ombro'); to(251, 'O PUXÃO'); to(262, 'depois'); to(296, 'fim');
    GAME.run(30); shot('depois: vida ' + A.hp + ' · Gume ' + Math.round(A.cefGume));
  `,
  cefLutas: `
    for (const [b, st] of [['tide', 'lava'], ['koi', 'temple'], ['kane', 'lava']]) {
      GAME.start({ p1: 'reaper', p2: b, stage: st, cpu: ['aggressive', 'chaotic'], skipIntro: true, seed: b.length * 7 + 3 });
      for (let k = 0; k < 3; k++) { GAME.frames(260); const A = GAME.G.M.fighters[0]; shot('ceifador x ' + b + ' t' + (k + 1) + ' · Gume ' + Math.round(A.cefGume || 0)); }
    }
  `,
  // silhueta em palco claro (templo) e escuro (lava), parado e num golpe; e a 30%
  cefClaro: base + `
    for (const st of ['temple', 'lava']) {
      let [A, B] = reset(420, 'koi', st); gume(A, 40); perto(A, 1.4, 40, 0, 80); shot(st + ': guarda');
      perto(A, 1.4, 1, IN.HEAVY, 80); perto(A, 1.4, 15, 0, 80); shot(st + ': Ceifada');
      Camera.over = { x: A.x + 100, y: -110, z: 0.42, w: 1 }; GAME.run(10); shot(st + ': de longe (30%)');
    }
  `,
  cefSelecao: `
    GAME.screen('select', { mode: 'cpu' }); GAME.frames(60);
    SelectScreen.cursor[0] = ROSTER_ORDER.indexOf('reaper'); GAME.frames(150);
    shot('seleção: ' + CHARS.reaper.name + ' · motor ' + CHARS.reaper.engine);
    GAME.frames(240); shot('seleção: o boneco parado');
  `,
  // entrada e vitória
  cefCenas: base + `
    let [A, B] = reset(520, 'tide'); go(A, 'intro'); for (const f of [12, 40, 66, 86, 100, 116, 140]) { while (A.af < f) perto(A, 1.5, 1, 0, 0, 140); shot('entrada ' + f); }
    [A, B] = reset(520, 'tide'); go(A, 'victory'); for (const f of [14, 22, 50, 90, 130]) { while (A.af < f) perto(A, 1.5, 1, 0, 30, 140); shot('vitória ' + f); }
  `,
  // filmes de movimento (rival tide): andar, correr, pulo, nocaute e parado
  cefAndar: (every = '2') => base + `
    const [A, B] = reset(900, 'tide', 'lava', -300, 520);
    for (let i = 0; i < 48; i++) { Camera.over = { x: A.x + 60, y: -120, z: 1.5, w: 1 }; GAME.run(1, IN.RIGHT); if (i % ${Number(every)} === 0) shot('andar ' + i); }
  `,
  cefCorre: (every = '3') => base + `
    const [A, B] = reset(900, 'tide', 'lava', -500, 560);
    GAME.run(1, IN.RIGHT); GAME.run(2); GAME.run(1, IN.RIGHT);
    for (let i = 0; i < 48; i++) { Camera.over = { x: A.x + 40, y: -120, z: 1.4, w: 1 }; GAME.run(1, i < 36 ? IN.RIGHT : 0); if (i % ${Number(every)} === 0) shot('correr ' + i + ' [' + A.st + ']'); }
  `,
  cefPulo: (every = '2') => base + `
    const [A, B] = reset(900, 'tide', 'lava', -100, 520);
    for (let i = 0; i < 84; i++) { Camera.over = { x: A.x + 30, y: Math.min(A.y, 0) * 0.85 - 150, z: 0.95, w: 1 }; GAME.run(1, i === 0 || i === 18 ? IN.UP : 0); if (i % ${Number(every)} === 0) shot('pulo ' + i + ' [' + A.anim + ']'); }
  `,
  cefKo: (every = '2') => base + `
    const [A, B] = reset(120); A.hp = 20;
    for (let i = 0; i < 72; i++) { Camera.over = { x: A.x - 40, y: Math.min(A.y, 0) * 0.6 - 130, z: 1.2, w: 1 }; GAME.run(1, 0, i === 0 ? IN.HEAVY | IN.LEFT : 0); if (i % ${Number(every)} === 0) shot('ko ' + i); }
  `,
  cefParado120: base + `
    const [A] = reset(700);
    const v = GAME.G.views[0]; if (v.m45Idle) v.m45Idle.wait = 30;
    for (let i = 1; i <= 120; i++) { Camera.over = { x: A.x + 40, y: -140, z: 1.6, w: 1 }; GAME.run(1); if (i % 6 === 0) { const fid = v.m45Idle && v.m45Idle.fid; shot('parado q' + i + (fid ? ' [' + fid.f.anim + ']' : '')); } }
  `,
  // um golpe quadro a quadro: cefFilme:H:3 (com distância, zoom e Gume: cefFilme:HD:3:300:1.2:80)
  cefFilme: (id = 'H', passo = '3', dist = '220', z = '1.2', q = '0', n = '40') => base + `
    const [A, B] = reset(${Number(dist)});
    gume(A, ${Number(q)});
    const INP = ${INP};
    A.meter = 100; A.hp = 900;
    const fr = (bits) => { Camera.over = { x: (A.x + B.x) / 2, y: Math.min(-130, A.y - 110), z: ${Number(z)}, w: 1 }; GAME.run(1, bits); };
    if (INP['${id}'] !== undefined) fr(INP['${id}']); else { if ('${id}'[0] === 'J') { A.y = -260; A.vy = -200; A.st = 'air'; A.jumps = 1; A.anim = 'fall'; A.aseq++; } startMove(GAME.G.M, A, '${id}', 0); }
    for (let i = 1; i <= ${Number(n)}; i++) { fr(0); if (i % ${Number(passo)} === 0) shot('${id} q' + i + ' [' + (A.mv || A.st) + ' ' + A.mf + ']'); }
  `,
  // um combo fluido inteiro: cefFluido:KCU:4 (cefFluido:LC:4:80 com Gume 80)
  cefFluido: (want = 'LC', passo = '4', q = '0', foe = 'tide') => base + `
    const FIRST = ${FIRST};
    const [first, bit, dir] = FIRST['${want}'];
    const [A, B] = reset(110, '${foe}');
    gume(A, ${Number(q)});
    let seen = 0;
    for (let i = 0; i < 260; i++) {
      Camera.over = { x: (A.x + B.x) / 2, y: Math.min(-130, (A.y + B.y) / 2 - 120), z: 1.05, w: 1 };
      const fwd = B.x >= A.x ? IN.RIGHT : IN.LEFT, back = fwd === IN.RIGHT ? IN.LEFT : IN.RIGHT;
      const d = dir === IN.RIGHT ? fwd : dir === IN.LEFT ? back : dir;
      GAME.run(1, A.mv === '${want}' ? 0 : d | (i % 3 === 0 ? bit : 0));
      if (A.mv === '${want}') { if (A.mf % ${Number(passo)} === 0) shot('${want} q' + A.mf + ' · ' + C['${want}'].name); seen = 1; }
      else if (seen && A.st !== 'attack') break;
    }
    if (!seen) shot('${want}: não saiu');
  `,
};
