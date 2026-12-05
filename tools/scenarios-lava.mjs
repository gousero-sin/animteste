// Capturas dos Punhos de Lava (motor 4.5; rival das capturas: koi, tide ou kane):
// node tools/shot.mjs brsVitrine / brsRetrato / brsMov / brsGolpes / brsEsp / brsMec / brsParado / brsAndar / brsPulo /
// brsKo / brsCordas / brsX / brsLutas / brsClaro / brsTrinta / brsFluido:<combo>:<passo>:<f>:<t> / brsPose:<golpe>:<quadros>
const base = `
  const C = CHARS.lava.moves;
  // xa e xb: posições pedidas, postas ANTES dos 14 quadros de assentar (mover o lutador depois esticava o pano)
  const reset = (dist, b = 'koi', st = 'lava', xa, xb) => { GAME.reset('lava', b, st); const [A, B] = GAME.G.M.fighters; A.x = xa !== undefined ? xa : -dist / 2; B.x = xb !== undefined ? xb : dist / 2; A.face = 1; B.face = -1; GAME.run(14); HUD.ann.length = 0; return [A, B]; };
  // põe a crosta dos dois braços (frente, trás) sem esperar esfriar
  const crosta = (A, f, t, trava = true) => { A.brsCr[0] = f; A.brsCr[1] = t; A.brsGrow[0] = A.brsGrow[1] = 0; if (trava) { A.brsWait[0] = A.brsWait[1] = 9999; } };
  const perto = (A, z = 2.1, n = 1, bits = 0, dx = 50, dy = 105) => { for (let i = 0; i < n; i++) { Camera.over = { x: A.x + A.face * dx, y: A.y - dy, z, w: 1 }; GAME.run(1, typeof bits === 'function' ? bits(i) : bits); } };
  const meio = (A, B, z = 1.25, n = 1, a = 0, b = 0) => { for (let i = 0; i < n; i++) { Camera.over = { x: (A.x + B.x) / 2, y: Math.min(A.y, B.y) * 0.7 - 120, z, w: 1 }; GAME.run(1, typeof a === 'function' ? a(i) : a, typeof b === 'function' ? b(i) : b); } };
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
`;
const FIRST = `{ LC: ['L1', IN.LIGHT, 0], LCF: ['LF', IN.LIGHT, 'F'], LCD: ['LD', IN.LIGHT, IN.DOWN], LCU: ['LU', IN.LIGHT, IN.UP], LCB: ['LB', IN.LIGHT, 'B'], KC: ['K', IN.KICK, 0], KCF: ['KF', IN.KICK, 'F'], KCD: ['KD', IN.KICK, IN.DOWN], KCU: ['KU', IN.KICK, IN.UP], KCB: ['KB', IN.KICK, 'B'] }`;

export default {
  // a vitrine: de perto, nas três crostas (brasa, uma camada, três), andando, correndo, freando e os golpes que mostram os braços
  brsVitrine: (st = 'lava', foe = 'koi') => base + `
    let [A, B] = reset(560, '${foe}', '${st}'); crosta(A, 1, 1); perto(A, 2.3, 50); shot('guarda de sumô: crosta [1, 1]');
    [A, B] = reset(560, '${foe}', '${st}'); crosta(A, 3, 3); perto(A, 2.3, 50); shot('crosta [3, 3]: os punhos descem');
    [A, B] = reset(560, '${foe}', '${st}'); crosta(A, 0, 0); perto(A, 2.3, 50); shot('em brasa: fino, laranja, pingando');
    [A, B] = reset(560, '${foe}', '${st}'); crosta(A, 3, 0); perto(A, 2.3, 50); shot('frente encrostada, trás em brasa');
    perto(A, 2.1, 20, IN.RIGHT); shot('andando');
    [A, B] = reset(760, '${foe}', '${st}'); crosta(A, 1, 1); perto(A, 1.8, 1, IN.RIGHT, 0); perto(A, 1.8, 2, 0, 0); perto(A, 1.8, 1, IN.RIGHT, 0); perto(A, 1.8, 26, IN.RIGHT, 0); shot('trote de touro');
    perto(A, 1.8, 4, 0, 0); shot('freada: o punho ara o chão');
    [A, B] = reset(240, '${foe}', '${st}'); crosta(A, 1, 1); perto(A, 1.9, 1, IN.LIGHT, 60); perto(A, 1.9, 6, 0, 60); shot(C.L1.name + ' (a crosta da frente quebra)');
    [A, B] = reset(300, '${foe}', '${st}'); crosta(A, 0, 3); perto(A, 1.6, 1, IN.HEAVY, 70); perto(A, 1.6, 14, 0, 70); shot(C.H.name + ': o preparo blindado');
    perto(A, 1.6, 5, 0, 70); shot(C.H.name + ': a crosta estoura');
    [A, B] = reset(600, '${foe}', '${st}'); crosta(A, 0, 0, false); perto(A, 2.0, 1, IN.SPECIAL | IN.DOWN, 20); perto(A, 2.0, 30, IN.SPECIAL | IN.DOWN, 20); shot(C.SD.name + ': o cascalho sobe');
    [A, B] = reset(110, '${foe}', '${st}'); crosta(A, 1, 2); perto(A, 1.7, 1, IN.SPECIAL, 40); perto(A, 1.7, 40, 0, 40, 130); shot(C.SN.name);
  `,
  // retrato: o rosto e os braços de bem perto (use --scale 1) e o HUD ampliado pela lupa
  brsRetrato: (st = 'lava') => base + `
    let [A, B] = reset(560, 'koi', '${st}'); crosta(A, 2, 1); perto(A, 3.6, 50, 0, 0, 160); shot('cabeça: a placa de crosta e a fresta no olho');
    perto(A, 3.2, 40, 0, 30, 100); shot('braços: placas e miolo');
    perto(A, 2.6, 40, 0, 0, 60); shot('tsuna, obsidianas, saiote e pés');
    Camera.over = null; GAME.run(30);
    const fim = lupa(0, 620, 220, 100);
    for (const [f, t] of [[0, 0], [1, 2], [3, 3]]) { crosta(A, f, t); GAME.run(20); shot('HUD: ' + f + ' · ' + t); }
    fim();
  `,
  // locomoção e ar
  brsMov: base + `
    let [A, B] = reset(600); crosta(A, 1, 1); perto(A, 1.7, 1, IN.UP, 0, 150); perto(A, 1.7, 4, 0, 0, 150); shot('impulso: os punhos saem por último');
    perto(A, 1.5, 7, 0, 0, 170); shot('subindo: os ombros puxam');
    perto(A, 1.5, 10, 0, 0, 180); shot('ápice: encolhido sobre os joelhos');
    perto(A, 1.5, 10, 0, 0, 150); shot('caindo: os punhos na frente');
    let k = 0; while (A.st !== 'land' && k++ < 60) perto(A, 1.7, 1, 0, 0, 120); perto(A, 1.7, 1); shot('pouso: só nos pés, joelhos fundos');
    [A, B] = reset(600); perto(A, 1.6, 1, IN.UP, 0, 170); perto(A, 1.6, 16, 0, 0, 170); perto(A, 1.6, 1, IN.UP, 0, 170); perto(A, 1.5, 5, 0, 0, 220); shot('segundo pulo: empurra o ar');
    [A, B] = reset(600); perto(A, 1.8, 1, IN.DASH | IN.RIGHT, 20); perto(A, 1.8, 6, 0, 20); shot('dash');
    [A, B] = reset(600); perto(A, 1.8, 1, IN.DASH | IN.LEFT, 0); perto(A, 1.8, 7, IN.LEFT, 0); shot('recuo');
    [A, B] = reset(300); perto(A, 1.8, 20, IN.BLOCK, 20); shot('defesa: os antebraços cruzados');
    [A, B] = reset(220); for (let i = 0; i < 24; i++) { Camera.over = { x: A.x + 40, y: -110, z: 1.8, w: 1 }; GAME.run(1, 0, i === 0 ? IN.HEAVY : 0); } shot('alerta: o antebraço de escudo');
  `,
  // parado: 120 quadros (respiração, troca de apoio e um gesto)
  brsParado: (n = '8') => base + `
    let [A, B] = reset(700); crosta(A, 2, 2);
    for (let i = 0; i < 120; i++) { perto(A, 1.9, 1, 0, 30, 100); if (i % ${Number(n)} === 0) shot('parado ' + i); }
  `,
  // filmes de movimento: andar (e parar), pulo até o pouso, nocaute
  brsAndar: (n = '3') => base + `
    let [A, B] = reset(900); crosta(A, 1, 1);
    for (let i = 0; i < 60; i++) { Camera.over = { x: A.x + 40, y: -105, z: 1.7, w: 1 }; GAME.run(1, i < 44 ? IN.RIGHT : 0); if (i % ${Number(n)} === 0) shot((i < 44 ? 'andar ' : 'parando ') + i); }
  `,
  brsPulo: (n = '3') => base + `
    let [A, B] = reset(900); crosta(A, 1, 1);
    for (let i = 0; i < 72; i++) { Camera.over = { x: A.x + 30, y: Math.min(-120, A.y - 110), z: 1.25, w: 1 }; GAME.run(1, i === 0 || i === 20 ? IN.UP : 0); if (i % ${Number(n)} === 0) shot('pulo ' + i + ' (' + A.st + ')'); }
  `,
  brsKo: (n = '4') => base + `
    let [A, B] = reset(140, 'kane'); A.hp = 20; GAME.run(1, 0, IN.HEAVY);
    for (let i = 0; i < 96; i++) { Camera.over = { x: A.x - 40, y: -110, z: 1.3, w: 1 }; GAME.run(1); if (i % ${Number(n)} === 0) shot('nocaute ' + i + ' (' + A.st + ')'); }
  `,
  // golpes de base e por direção, em plano médio
  brsGolpes: (foe = 'koi') => base + `
    const golpe = (bits, n, nome, dist = 170) => { const [A, B] = reset(dist, '${foe}'); crosta(A, 1, 1); meio(A, B, 1.3, 1, bits); meio(A, B, 1.3, n); shot(nome); };
    golpe(IN.LIGHT, 7, 'leve: ' + C.L1.name);
    { const [A, B] = reset(170, '${foe}'); meio(A, B, 1.3, 1, IN.LIGHT); meio(A, B, 1.3, 8); meio(A, B, 1.3, 1, IN.LIGHT); meio(A, B, 1.3, 9); shot('leve › leve: ' + C.L2.name); }
    golpe(IN.HEAVY | IN.RIGHT, 16, '→ pesado: ' + C.HF.name, 300);
    golpe(IN.HEAVY | IN.UP, 12, '↑ pesado: ' + C.HU.name, 110);
    golpe(IN.HEAVY | IN.DOWN, 17, '↓ pesado: ' + C.HD.name, 190);
    golpe(IN.HEAVY | IN.LEFT, 15, '← pesado: ' + C.HB.name, 130);
    golpe(IN.KICK, 8, 'chute: ' + C.K.name, 130);
    golpe(IN.KICK | IN.DOWN, 15, '↓ chute: ' + C.KD.name, 190);
    golpe(IN.KICK | IN.RIGHT, 11, '→ chute: ' + C.KF.name, 170);
    golpe(IN.KICK | IN.UP, 10, '↑ chute: ' + C.KU.name, 120);
    golpe(IN.KICK | IN.LEFT, 11, '← chute: ' + C.KB.name, 140);
    golpe(IN.LIGHT | IN.RIGHT, 9, '→ leve: ' + C.LF.name, 200);
    golpe(IN.LIGHT | IN.UP, 8, '↑ leve: ' + C.LU.name, 130);
    golpe(IN.LIGHT | IN.DOWN, 8, '↓ leve: ' + C.LD.name, 160);
    golpe(IN.LIGHT | IN.LEFT, 10, '← leve: ' + C.LB.name, 130);
    const ar = (bits, n, nome) => { const [A, B] = reset(200, '${foe}'); crosta(A, 1, 1); meio(A, B, 1.2, 1, IN.UP | IN.RIGHT); meio(A, B, 1.2, 11); meio(A, B, 1.2, 1, bits); meio(A, B, 1.2, n); shot(nome); };
    ar(IN.LIGHT, 7, 'no ar: ' + C.JL.name); ar(IN.HEAVY, 13, 'no ar: ' + C.JH.name); ar(IN.HEAVY | IN.DOWN, 12, 'no ar ↓: ' + C.JHD.name);
  `,
  // especiais e a mecânica
  brsEsp: (foe = 'koi') => base + `
    const esp = (bits, n, nome, dist = 200, f = 1, t = 1) => { const [A, B] = reset(dist, '${foe}'); crosta(A, f, t); meio(A, B, 1.2, 1, bits); meio(A, B, 1.2, n); shot(nome); return [A, B]; };
    esp(IN.SPECIAL | IN.RIGHT, 9, C.SF.name + ': corre de escudo', 420, 2, 1);
    { const [A, B] = reset(380, '${foe}'); meio(A, B, 1.1, 1, IN.SPECIAL | IN.RIGHT); let k = 0; while (!GAME.G.M.cine && k++ < 40) meio(A, B, 1.1, 1); meio(A, B, 1.1, 30); shot(C.SF.name + ': o rival anda para trás de pé'); }
    esp(IN.SPECIAL | IN.UP, 12, C.SU.name, 100, 0, 3);
    { const [A, B] = reset(500, '${foe}'); crosta(A, 3, 1); meio(A, B, 1.3, 1, IN.SPECIAL | IN.LEFT); meio(A, B, 1.3, 8); shot(C.SB.name + ': as placas passam'); }
    { const [A, B] = reset(300, '${foe}'); crosta(A, 2, 2); meio(A, B, 1.1, 1, IN.HEAVY | IN.DOWN); meio(A, B, 1.1, 22); shot(C.HD.name + ': abre a poça'); meio(A, B, 1.1, 30); shot('a poça'); }
    { const [A, B] = reset(240, '${foe}'); crosta(A, 2, 0); meio(A, B, 1.0, 1, IN.UP); meio(A, B, 1.0, 10); meio(A, B, 1.0, 1, IN.SPECIAL); meio(A, B, 1.0, 14); shot('no ar: ' + C.JS.name); meio(A, B, 1.0, 16); shot('a placa vira poça'); }
    { const [A, B] = reset(160, '${foe}'); crosta(A, 2, 2); meio(A, B, 1.0, 1, IN.UP); meio(A, B, 1.0, 12); meio(A, B, 1.0, 1, IN.SPECIAL | IN.DOWN); meio(A, B, 1.0, 10); shot('no ar ↓: ' + C.JSD.name); }
    { const [A, B] = reset(90, '${foe}'); crosta(A, 0, 0); meio(A, B, 1.3, 1, IN.SPECIAL); meio(A, B, 1.3, 50); shot(C.SN.name + ' em brasa: queima'); }
  `,
  // a mecânica: Quebra, armadura, poça, jorro, gruda, guarda mole
  brsMec: (foe = 'koi') => base + `
    let [A, B] = reset(160, '${foe}'); crosta(A, 3, 0); meio(A, B, 1.3, 1, IN.LIGHT); meio(A, B, 1.3, 7); shot('Quebra ×3: a pancada');
    meio(A, B, 1.3, 20); shot('a poça sob o rival');
    meio(A, B, 1.3, 1, IN.KICK | IN.DOWN); meio(A, B, 1.3, 20); shot('o pisão faz a poça jorrar');
    [A, B] = reset(130, '${foe}'); crosta(A, 0, 3); meio(A, B, 1.4, 1, IN.HEAVY); meio(A, B, 1.4, 6); meio(A, B, 1.4, 1, 0, IN.LIGHT); meio(A, B, 1.4, 7); shot('armadura de crosta: aguenta e lasca');
    [A, B] = reset(160, '${foe}'); crosta(A, 0, 0); meio(A, B, 1.3, 1, IN.LIGHT | IN.RIGHT); meio(A, B, 1.3, 10); shot('em brasa: gruda');
    [A, B] = reset(130, '${foe}'); crosta(A, 0, 1); meio(A, B, 1.4, 4, IN.BLOCK); meio(A, B, 1.4, 1, IN.BLOCK, IN.LIGHT); meio(A, B, 1.4, 8, IN.BLOCK); shot('guarda mole');
    [A, B] = reset(700, '${foe}'); crosta(A, 0, 3, false); meio(A, B, 0.9, 30); shot('o HUD: brasa · crosta 3');
  `,
  // sequências: etapa 2 e três momentos de cada combo fluido
  brsCordas: (alvo = 'koi') => base + `
    const SETA = { F: '→', D: '↓', U: '↑', B: '←' };
    for (const first of ['L1', 'LF', 'LD', 'LU', 'LB', 'K', 'KF', 'KD', 'KU', 'KB']) {
      GAME.reset('lava', '${alvo}', 'lava');
      const [A, B] = GAME.G.M.fighters; A.x = -50; B.x = 50; A.face = 1; B.face = -1; GAME.run(2); HUD.ann.length = 0; crosta(A, 2, 2);
      const bit = first[0] === 'L' ? IN.LIGHT : IN.KICK, d = first.length > 1 && first !== 'L1' ? first[1] : '';
      const label = (d ? SETA[d] + ' ' : '') + (first[0] === 'L' ? 'leve' : 'chute');
      let shots = 0, last = null, t0 = 0;
      for (let i = 0; i < 220 && shots < 4; i++) {
        const fwd = B.x >= A.x ? IN.RIGHT : IN.LEFT, back = fwd === IN.RIGHT ? IN.LEFT : IN.RIGHT;
        const dir = d === 'F' ? fwd : d === 'B' ? back : d === 'U' ? IN.UP : d === 'D' ? IN.DOWN : 0;
        Camera.over = { x: (A.x + B.x) / 2, y: Math.min(A.y, B.y) * 0.6 - 120, z: 1.15, w: 1 };
        GAME.run(1, dir | (i % 3 === 0 && i < 150 ? bit : 0));
        if (A.mv !== last) { last = A.mv; t0 = i; }
        const k = i - t0, mv = A.mv && C[A.mv];
        if (!mv) continue;
        if (A.mv === STRING_NEXT[first] && k === 5) { shot(label + ' ×2: ' + mv.name); shots++; }
        if (A.mv === STRING_FIN[first] && [5, Math.round(mv.total * 0.4), Math.round(mv.total * 0.7)].includes(k)) { shot(label + ' ×3: ' + mv.name + ' (' + k + ')'); shots++; }
      }
      if (!shots) shot(label + ': sequência não saiu');
    }
  `,
  // um combo fluido quadro a quadro: brsFluido:KCB:3:2:2
  brsFluido: (fin = 'LC', passo = '3', f = '2', t = '2', foe = 'koi') => base + `
    const FIRST = ${FIRST};
    const [first, bit, d] = FIRST['${fin}'];
    let [A, B] = reset(100, '${foe}'); crosta(A, ${Number(f)}, ${Number(t)});
    let seen = false, n = 0;
    for (let i = 0; i < 200; i++) {
      const fwd = B.x >= A.x ? IN.RIGHT : IN.LEFT, back = fwd === IN.RIGHT ? IN.LEFT : IN.RIGHT;
      const dir = d === 'F' ? fwd : d === 'B' ? back : d;
      Camera.over = { x: (A.x + B.x) / 2, y: Math.min(A.y, B.y) * 0.6 - 130, z: 1.2, w: 1 };
      GAME.run(1, A.mv === '${fin}' ? 0 : dir | (i % 3 === 0 ? bit : 0));
      if (A.mv === '${fin}') { seen = true; if (A.mf % ${Number(passo)} === 0) shot(C['${fin}'].name + ' ' + A.mf); }
      else if (seen) { if (n++ < 2) shot(C['${fin}'].name + ': fim'); else break; }
    }
    if (!seen) shot('${fin}: não saiu');
  `,
  // o supremo
  brsX: (foe = 'koi') => base + `
    let [A, B] = reset(240, '${foe}'); crosta(A, 2, 2); A.meter = 100;
    meio(A, B, 1.1, 1, IN.SUPER); meio(A, B, 1.1, 14); shot('Caldeira: o flash');
    let k = 0; while (!GAME.G.M.cine && k++ < 60) GAME.run(1);
    for (const f of [18, 40, 62, 86, 108, 126, 150, 176, 196, 210, 216, 236]) { while (GAME.G.M.cine && GAME.G.M.cine.f < f) GAME.run(1); shot('Caldeira ' + f); }
    k = 0; while (GAME.G.M.cine && k++ < 60) GAME.run(1); GAME.run(20); shot('depois: crosta [2, 2] e a poça da caldeira');
  `,
  // o lutador a 30% e as lutas contra a CPU (rivais koi, tide e kane), no palco de lava e no claro
  brsTrinta: base + `
    for (const [b, st] of [['koi', 'lava'], ['tide', 'temple'], ['kane', 'lava']]) { let [A, B] = reset(380, b, st); crosta(A, 2, 0); Camera.over = { x: 0, y: -260, z: 0.3 * 2.2, w: 1 }; GAME.run(30); shot('a 30%: ' + st); }
  `,
  brsLutas: base + `
    for (const [b, st, seed] of [['koi', 'lava', 3], ['tide', 'temple', 5], ['kane', 'lava', 7]]) {
      GAME.start({ p1: 'lava', p2: b, stage: st, cpu: ['aggressive', 'chaotic'], skipIntro: true, seed });
      for (const n of [200, 260, 330]) { GAME.run(n - (n === 200 ? 0 : n === 260 ? 200 : 260)); shot('luta contra ' + b + ' (' + n + ')'); }
    }
  `,
  // os braços de perto nas quatro crostas (0 a 3 camadas nos dois)
  brsBracos: base + `
    for (const n of [0, 1, 2, 3]) { let [A, B] = reset(560); crosta(A, n, n); perto(A, 3.0, 40, 0, 40, 80); shot('crosta ' + n + ' · ' + n); }
  `,
};
