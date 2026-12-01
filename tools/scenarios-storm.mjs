// Capturas da Lança da Tempestade (motor 4.5; rival das capturas: koi, tide ou kane):
// node tools/shot.mjs lncVitrine / lncMov / lncGolpes / lncEsp / lncMec / lncParado / lncReacao / lncX / lncLutas /
// lncClaro / lncSelecao / lncAndar:<passo> / lncCorre:<passo> / lncPulo:<passo> / lncKo:<passo> / lncParado120 / lncFilme:<golpe>:<passo>:<dist>:<zoom>:<carga> /
// lncFluido:<combo>:<passo>:<carga> / lncPose:<golpe>:<quadros>:<zoom>:<ar>
const base = `
  const C = CHARS.storm.moves;
  // xa e xb: posições pedidas, postas ANTES dos 14 quadros de assentar (mover o lutador depois esticava o pano)
  const reset = (dist, b = 'koi', st = 'storm', xa, xb) => { GAME.reset('storm', b, st); const [A, B] = GAME.G.M.fighters; A.x = xa !== undefined ? xa : -dist / 2; B.x = xb !== undefined ? xb : dist / 2; A.face = 1; B.face = -1; GAME.run(14); HUD.ann.length = 0; return [A, B]; };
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
  // põe a Carga num valor pela mesma função da simulação (a Ponta Viva acompanha, com a histerese)
  const carga = (A, v) => { A.lncQ = 0; A.lncViva = 0; lncSet(GAME.G.M, A, v, 'captura'); };
  const perto = (A, z = 2.1, n = 1, bits = 0, dx = 60, dy = 110) => { for (let i = 0; i < n; i++) { Camera.over = { x: A.x + A.face * dx, y: A.y - dy, z, w: 1 }; GAME.run(1, typeof bits === 'function' ? bits(i) : bits); } };
  const meio = (A, B, z = 1.25, n = 1, a = 0, b = 0) => { for (let i = 0; i < n; i++) { Camera.over = { x: (A.x + B.x) / 2, y: Math.min(A.y, B.y) * 0.7 - 120, z, w: 1 }; GAME.run(1, typeof a === 'function' ? a(i) : a, typeof b === 'function' ? b(i) : b); } };
`;
const INP = `{ L1: IN.LIGHT, L2: IN.LIGHT, H: IN.HEAVY, HF: IN.HEAVY | IN.RIGHT, HU: IN.HEAVY | IN.UP, HB: IN.HEAVY | IN.LEFT, HD: IN.HEAVY | IN.DOWN, K: IN.KICK, KF: IN.KICK | IN.RIGHT, KU: IN.KICK | IN.UP, KD: IN.KICK | IN.DOWN, KB: IN.KICK | IN.LEFT, SN: IN.SPECIAL, SF: IN.SPECIAL | IN.RIGHT, SD: IN.SPECIAL | IN.DOWN, SU: IN.SPECIAL | IN.UP, SB: IN.SPECIAL | IN.LEFT, X: IN.SUPER, LF: IN.LIGHT | IN.RIGHT, LU: IN.LIGHT | IN.UP, LD: IN.LIGHT | IN.DOWN, LB: IN.LIGHT | IN.LEFT }`;
const FIRST = `{ LC: ['L1', IN.LIGHT, 0], LCF: ['LF', IN.LIGHT, IN.RIGHT], LCD: ['LD', IN.LIGHT, IN.DOWN], LCU: ['LU', IN.LIGHT, IN.UP], LCB: ['LB', IN.LIGHT, IN.LEFT], KC: ['K', IN.KICK, 0], KCF: ['KF', IN.KICK, IN.RIGHT], KCD: ['KD', IN.KICK, IN.DOWN], KCU: ['KU', IN.KICK, IN.UP], KCB: ['KB', IN.KICK, IN.LEFT] }`;

export default {
  // a vitrine: o personagem de perto (guarda, andar, correr, freada, e os golpes que mostram a lança), nas três cargas
  lncVitrine: (st = 'storm', foe = 'koi') => base + `
    let [A, B] = reset(520, '${foe}', '${st}'); perto(A, 2.2, 46); shot('guarda baixa e longa (Carga 20)');
    perto(A, 2.2, 16, IN.RIGHT); shot('passo deslizado');
    [A, B] = reset(520, '${foe}', '${st}'); carga(A, 50); perto(A, 2.2, 46); shot('Carga 50: a borla em leque, duas voltas acesas');
    [A, B] = reset(520, '${foe}', '${st}'); carga(A, 90); perto(A, 2.2, 46); shot('Ponta Viva: a crina em pé');
    [A, B] = reset(700, '${foe}', '${st}'); perto(A, 1.7, 1, IN.RIGHT, 0); perto(A, 1.7, 2, 0, 0); perto(A, 1.7, 1, IN.RIGHT, 0); perto(A, 1.7, 30, IN.RIGHT, -20); shot('correndo: a ponta arrasta atrás');
    perto(A, 1.7, 5, 0, 0); shot('freada: a ponta risca o chão');
    [A, B] = reset(260, '${foe}', '${st}'); perto(A, 1.8, 1, IN.LIGHT, 90); perto(A, 1.8, 6, 0, 90); shot(C.L1.name);
    [A, B] = reset(300, '${foe}', '${st}'); perto(A, 1.6, 1, IN.HEAVY, 80); perto(A, 1.6, 11, 0, 80, 150); shot(C.H.name + ': a lança no alto');
    perto(A, 1.6, 6, 0, 80); shot(C.H.name + ': o malho');
    [A, B] = reset(420, '${foe}', '${st}'); perto(A, 1.5, 1, IN.SPECIAL | IN.DOWN, 20, 170); perto(A, 1.5, 17, 0, 20, 170); shot(C.SD.name);
    [A, B] = reset(300, '${foe}', '${st}'); perto(A, 1.8, 1, IN.SPECIAL, 40); perto(A, 1.8, 13, 0, 40); shot(C.SN.name);
    [A, B] = reset(240, '${foe}', '${st}'); perto(A, 1.8, 1, IN.KICK, 40); perto(A, 1.8, 9, 0, 40); shot(C.K.name);
  `,
  // retrato: o rosto, a couraça e a lança de bem perto (use --scale 1), e o HUD ampliado pela lupa nas três cargas.
  // A câmera persegue o alvo: cada enquadramento novo assenta 40 quadros antes do retrato
  lncRetrato: (st = 'storm', q = '20') => base + `
    let [A, B] = reset(520, 'koi', '${st}'); carga(A, ${Number(q)}); perto(A, 3.4, 50, 0, 10, 130); shot('rosto e couraça');
    perto(A, 3.2, 40, 0, 120, 40); shot('a lança: bobina, guarda, borla e folha');
    perto(A, 3.2, 40, 0, 175, 20); shot('a folha e a ponta');
    Camera.over = null; GAME.run(30);
    const fim = lupa(0, 626, 150, 94);
    for (const v of [20, 55, 90]) { carga(A, v); GAME.run(20); shot('HUD: Carga ' + v); }
    GAME.run(1, 0, IN.UP); GAME.run(14); shot('HUD: rival no alto, o triângulo aponta para ele');
    fim();
  `,
  // locomoção e ar
  lncMov: base + `
    let [A, B] = reset(600); perto(A, 1.7, 1, IN.UP, 0, 150); perto(A, 1.7, 3, 0, 0, 150); shot('impulso: o conto crava');
    perto(A, 1.5, 8, 0, 0, 170); shot('subindo: lança de pé');
    perto(A, 1.5, 12, 0, 0, 170); shot('ápice: lança sob os joelhos');
    perto(A, 1.5, 10, 0, 0, 150); shot('caindo: a ponta procura o chão');
    let k = 0; while (A.st !== 'land' && k++ < 60) perto(A, 1.7, 1, 0, 0, 120); perto(A, 1.7, 1); shot('pouso');
    [A, B] = reset(600); perto(A, 1.6, 1, IN.UP, 0, 170); perto(A, 1.6, 16, 0, 0, 170); perto(A, 1.6, 1, IN.UP, 0, 170); perto(A, 1.5, 7, 0, 0, 220); shot('segundo pulo: a hélice');
    [A, B] = reset(600); perto(A, 1.8, 1, IN.DASH | IN.RIGHT, 20); perto(A, 1.8, 6, 0, 20); shot('dash');
    [A, B] = reset(600); perto(A, 1.8, 1, IN.DASH | IN.LEFT, 0); perto(A, 1.8, 7, IN.LEFT, 0); shot('recuo');
    [A, B] = reset(300); perto(A, 1.8, 20, IN.BLOCK, 20); shot('defesa');
    [A, B] = reset(240); for (let i = 0; i < 26; i++) { Camera.over = { x: A.x + 40, y: -110, z: 1.8, w: 1 }; GAME.run(1, 0, i === 0 ? IN.HEAVY : 0); } shot('alerta: a ponta sobe para a garganta');
  `,
  // golpes de base e por direção, em plano médio
  lncGolpes: (foe = 'koi', st = 'storm') => base + `
    const golpe = (bits, n, nome, dist = 200) => { const [A, B] = reset(dist, '${foe}', '${st}'); meio(A, B, 1.3, 1, bits); meio(A, B, 1.3, n); shot(nome); };
    golpe(IN.LIGHT, 7, 'leve: ' + C.L1.name);
    { const [A, B] = reset(200, '${foe}', '${st}'); meio(A, B, 1.3, 1, IN.LIGHT); meio(A, B, 1.3, 8); meio(A, B, 1.3, 1, IN.LIGHT); meio(A, B, 1.3, 8); shot('leve › leve: ' + C.L2.name); }
    golpe(IN.HEAVY | IN.RIGHT, 14, '→ pesado: ' + C.HF.name, 280);
    golpe(IN.HEAVY | IN.UP, 11, '↑ pesado: ' + C.HU.name, 110);
    golpe(IN.HEAVY | IN.DOWN, 15, '↓ pesado: ' + C.HD.name, 190);
    golpe(IN.HEAVY | IN.LEFT, 15, '← pesado: ' + C.HB.name, 120);
    golpe(IN.KICK | IN.DOWN, 11, '↓ chute: ' + C.KD.name, 190);
    golpe(IN.KICK | IN.RIGHT, 12, '→ chute: ' + C.KF.name, 170);
    golpe(IN.KICK | IN.UP, 9, '↑ chute: ' + C.KU.name, 110);
    golpe(IN.KICK | IN.LEFT, 10, '← chute: ' + C.KB.name, 130);
    golpe(IN.LIGHT | IN.RIGHT, 8, '→ leve: ' + C.LF.name, 300);
    golpe(IN.LIGHT | IN.UP, 7, '↑ leve: ' + C.LU.name, 140);
    golpe(IN.LIGHT | IN.DOWN, 7, '↓ leve: ' + C.LD.name, 220);
    golpe(IN.LIGHT | IN.LEFT, 6, '← leve: ' + C.LB.name, 200);
    const ar = (bits, n, nome) => { const [A, B] = reset(200, '${foe}', '${st}'); meio(A, B, 1.2, 1, IN.UP | IN.RIGHT); meio(A, B, 1.2, 11); meio(A, B, 1.2, 1, bits); meio(A, B, 1.2, n); shot(nome); };
    ar(IN.LIGHT, 7, 'no ar: ' + C.JL.name); ar(IN.KICK, 7, 'no ar: ' + C.JK.name); ar(IN.HEAVY, 11, 'no ar: ' + C.JH.name);
    ar(IN.HEAVY | IN.DOWN, 12, 'no ar ↓: ' + C.JHD.name);
  `,
  // especiais
  lncEsp: (foe = 'koi', st = 'storm') => base + `
    const esp = (bits, n, nome, dist = 260, q = 20) => { const [A, B] = reset(dist, '${foe}', '${st}'); carga(A, q); meio(A, B, 1.2, 1, bits); meio(A, B, 1.2, n); shot(nome); return [A, B]; };
    esp(IN.SPECIAL, 14, C.SN.name, 170);
    esp(IN.SPECIAL | IN.RIGHT, 8, C.SF.name + ': a corrida', 520);
    esp(IN.SPECIAL | IN.RIGHT, 13, C.SF.name + ': para na ponta', 520);
    esp(IN.SPECIAL | IN.LEFT, 9, C.SB.name, 150);
    esp(IN.SPECIAL | IN.UP, 16, C.SU.name + ': sobe pela haste', 300);
    esp(IN.SPECIAL | IN.UP, 30, C.SU.name + ': desce de ponta', 300, 60);
    esp(IN.HEAVY | IN.DOWN, 17, C.HD.name + ' com Carga 80: a Terra corre para os dois lados', 420, 80);
    { const [A, B] = reset(240, '${foe}', '${st}'); meio(A, B, 1.0, 1, IN.UP); meio(A, B, 1.0, 12); meio(A, B, 1.0, 1, IN.SPECIAL); meio(A, B, 1.0, 13); shot('no ar: ' + C.JS.name); }
    { const [A, B] = reset(120, '${foe}', '${st}'); carga(A, 60); meio(A, B, 1.0, 1, IN.UP); meio(A, B, 1.0, 14); meio(A, B, 1.0, 1, IN.SPECIAL | IN.DOWN); meio(A, B, 1.0, 14); shot('no ar ↓: ' + C.JSD.name); meio(A, B, 1.1, 8); shot(C.JSD.name + ': o pouso aterra'); }
  `,
  // a mecânica passo a passo, com o HUD
  lncMec: (foe = 'koi', st = 'storm') => base + `
    let [A, B] = reset(520, '${foe}', '${st}'); meio(A, B, 1.0, 10); shot('começo: Carga ' + Math.round(A.lncQ) + ' (PONTA FRIA)');
    meio(A, B, 1.0, 80, IN.RIGHT); shot('passo deslizado: Carga ' + Math.round(A.lncQ));
    [A, B] = reset(520, '${foe}', '${st}'); meio(A, B, 0.9, 1, IN.SPECIAL | IN.DOWN); meio(A, B, 0.9, 12); shot('Para-raios: a coroa avisa quem é o ponto mais alto');
    meio(A, B, 0.9, 6); shot('rival no chão: o raio cai na lança');
    meio(A, B, 0.9, 20); shot('Carga ' + Math.round(A.lncQ));
    [A, B] = reset(360, '${foe}', '${st}'); meio(A, B, 0.8, 1, IN.SPECIAL | IN.DOWN, IN.UP); meio(A, B, 0.8, 14, 0, 0); shot('rival pulando: a coroa passa para ele');
    meio(A, B, 0.8, 5); shot('O CÉU É DELE: o raio cai no rival');
    meio(A, B, 0.8, 8); shot('ele quica (' + Math.round(A.lncQ) + ')');
    [A, B] = reset(220, '${foe}', '${st}'); carga(A, 40); meio(A, B, 1.3, 1, IN.LIGHT); meio(A, B, 1.3, 7); shot('Salto: a ponta descarrega pelo rival aterrado');
    [A, B] = reset(260, '${foe}', '${st}'); carga(A, 90); meio(A, B, 1.3, 1, IN.HEAVY | IN.RIGHT); meio(A, B, 1.3, 14); shot('Descarga Plena (Ponta Viva)');
    [A, B] = reset(380, '${foe}', '${st}'); carga(A, 80); meio(A, B, 1.0, 1, IN.HEAVY); meio(A, B, 1.0, 22); shot('Terra: o malho bate no chão e a onda corre');
    meio(A, B, 1.0, 5); shot('a Terra chega nos pés');
    [A, B] = reset(380, '${foe}', '${st}'); carga(A, 80); meio(A, B, 1.0, 1, IN.HEAVY, 0); meio(A, B, 1.0, 12, 0, 0); meio(A, B, 1.0, 1, 0, IN.UP); meio(A, B, 1.0, 14); shot('quem pula passa por cima da Terra');
    [A, B] = reset(700, '${foe}', '${st}'); carga(A, 60); meio(A, B, 1.0, 1, IN.RIGHT); meio(A, B, 1.0, 2); meio(A, B, 1.0, 1, IN.RIGHT); meio(A, B, 1.0, 40, IN.RIGHT); shot('correr arrasta a ponta: Carga ' + Math.round(A.lncQ));
    [A, B] = reset(150, '${foe}', '${st}'); carga(A, 90); meio(A, B, 1.3, 1, 0, IN.HEAVY); meio(A, B, 1.3, 18); shot('Fuga: golpe grande em Ponta Viva (' + Math.round(A.lncQ) + ')');
  `,
  // vinte segundos parado, um quadro por segundo: a ponta buscando, a troca de apoio e os gestos soltos
  lncParado: (q = '20') => base + `
    const [A] = reset(700); carga(A, ${Number(q)});
    for (let s = 1; s <= 20; s++) { for (let i = 0; i < 60; i++) { Camera.over = { x: A.x + 60, y: -115, z: 2.0, w: 1 }; GAME.run(1); } const fid = GAME.G.views[0].m45Idle && GAME.G.views[0].m45Idle.fid; shot('parado ' + s + 's' + (fid ? ' [' + fid.f.anim + ']' : '')); }
  `,
  // parado, 120 quadros, de dois em dois segundos de gesto: um quadro a cada 6
  lncParado120: base + `
    const [A] = reset(700);
    const v = GAME.G.views[0]; if (v.m45Idle) v.m45Idle.wait = 30;
    for (let i = 1; i <= 120; i++) { Camera.over = { x: A.x + 60, y: -115, z: 2.0, w: 1 }; GAME.run(1); if (i % 6 === 0) { const fid = v.m45Idle && v.m45Idle.fid; shot('parado q' + i + (fid ? ' [' + fid.f.anim + ']' : '')); } }
  `,
  // apanhando na cabeça, na barriga e na perna, bloqueando, lançado e caído
  lncReacao: (foe = 'koi') => base + `
    let A, B;
    const leva = (bitsB, n, nome, dist = 130, pre) => { [A, B] = reset(dist, '${foe}'); if (pre) pre(A, B); for (let i = 0; i < n; i++) { Camera.over = { x: A.x + 20, y: Math.min(A.y, 0) - 120, z: 1.6, w: 1 }; GAME.run(1, 0, i === 0 ? bitsB : 0); } shot(nome); };
    leva(IN.HEAVY, 16, 'apanhando (pesado)');
    leva(IN.LIGHT, 9, 'apanhando (leve)');
    leva(IN.KICK | IN.DOWN, 12, 'na perna');
    [A, B] = reset(130, '${foe}'); for (let i = 0; i < 20; i++) { Camera.over = { x: A.x + 20, y: -120, z: 1.6, w: 1 }; GAME.run(1, IN.BLOCK, i === 12 ? IN.HEAVY : 0); } shot('bloqueando: a haste treme');
    leva(IN.HEAVY | IN.UP, 22, 'lançado: a lança gira solta');
    leva(IN.KICK | IN.DOWN, 40, 'caído: a lança ao lado');
    leva(IN.KICK | IN.DOWN, 76, 'levantando apoiado na lança');
  `,
  // o supremo do começo ao fim
  lncX: (foe = 'koi', st = 'storm', q = '60') => base + `
    let [A, B] = reset(260, '${foe}', '${st}'); A.meter = 100; carga(A, ${Number(q)}); GAME.run(20);
    GAME.run(1, IN.SUPER); GAME.run(16); shot('chama');
    for (let i = 0; i < 60; i++) { GAME.run(1); if (GAME.G.M.cine) break; }
    const G = GAME.G;
    const to = (f, nome) => { let k = 0; while (G.M.cine && G.M.cine.f < f && k++ < 400) { Supreme.camera(G); GAME.run(1); } Supreme.camera(G); shot(nome + ' ' + (G.M.cine ? G.M.cine.f : 'fim')); };
    to(8, 'a estocada prende'); to(24, 'a asa fisga o cinto'); to(38, 'a alavanca'); to(48, 'a lança de pé'); to(66, 'recua'); to(90, 'o céu fecha');
    to(102, 'primeiro raio'); to(132, 'segundo'); to(163, 'terceiro'); to(200, 'arranca a lança'); to(222, 'recolhe'); to(232, 'a linha inteira');
    to(246, 'a ponta nele'); to(251, 'O QUARTO RAIO'); to(262, 'depois'); to(296, 'fim');
    GAME.run(30); shot('depois: Carga ' + Math.round(A.lncQ));
  `,
  // lutas de verdade com a IA
  lncLutas: `
    for (const [b, st] of [['koi', 'storm'], ['tide', 'temple'], ['kane', 'lava']]) {
      GAME.start({ p1: 'storm', p2: b, stage: st, cpu: ['aggressive', 'chaotic'], skipIntro: true, seed: b.length * 7 + 3 });
      for (let k = 0; k < 3; k++) { GAME.frames(260); const A = GAME.G.M.fighters[0]; shot('lança x ' + b + ' t' + (k + 1) + ' · Carga ' + Math.round(A.lncQ || 0)); }
    }
  `,
  // silhueta em palco claro (templo) e escuro (tempestade), parado e num golpe
  lncClaro: base + `
    for (const st of ['temple', 'storm']) {
      let [A, B] = reset(420, 'koi', st); perto(A, 1.5, 40, 0, 80); shot(st + ': guarda');
      [A, B] = reset(280, 'koi', st); carga(A, 90); meio(A, B, 1.0, 1, IN.HEAVY | IN.RIGHT); meio(A, B, 1.0, 14); shot(st + ': estocada longa em Ponta Viva');
      [A, B] = reset(420, 'koi', st); meio(A, B, 0.7, 1, IN.SPECIAL | IN.DOWN); meio(A, B, 0.7, 19); shot(st + ': o raio na lança');
    }
  `,
  // a entrada e a vitória
  lncCenas: `
    GAME.start({ p1: 'storm', p2: 'koi', stage: 'storm', cpu: [null, null], seed: 5 });
    const A = GAME.G.M.fighters[0];
    for (const f of [8, 30, 60, 82, 100, 130, 150]) { while (A.af < f && GAME.G.M.phase === 'intro') { Camera.over = { x: A.x - 20, y: -130, z: 1.5, w: 1 }; GAME.run(1); } shot('entrada ' + f); }
    const B = GAME.G.M.fighters[1]; GAME.run(20); B.hp = 1; B.x = A.x + 150;
    GAME.run(1, IN.LIGHT); GAME.run(120);
    let k = 0; while (A.anim !== 'victory' && k++ < 300) GAME.run(1);
    for (const f of [14, 22, 40, 50, 90]) { while (A.af < f && k++ < 800) { Camera.over = { x: A.x, y: -130, z: 1.5, w: 1 }; GAME.run(1); } shot('vitória ' + f); }
  `,
  // a vitória com a câmera do jogo (centrada entre os dois, o rival caído à frente): o último raio cai a 300 atrás dele.
  // lncVitoria:0 tira o ramo 'storm' de Present.onVictory só nesta página (prévia de quando a integração apagar o raio velho
  // de src/fx/present.js); lncVitoria:1 mostra o jogo como está
  lncVitoria: (legado = '1') => `
    if ('${legado}' === '0') { const ov = Present.onVictory; Present.onVictory = function (e, G) { if (G.M.fighters[e.slot].char === 'storm') { Sound.sfx('fight', 0.6); return; } return ov.call(this, e, G); }; }
    GAME.start({ p1: 'storm', p2: 'koi', stage: 'storm', cpu: [null, null], skipIntro: true, seed: 5 });
    const [A, B] = GAME.G.M.fighters; GAME.run(20); B.hp = 1; B.x = A.x + 150;
    GAME.run(1, IN.LIGHT);
    let k = 0; while (A.anim !== 'victory' && k++ < 400) GAME.run(1);
    for (const f of [6, 14, 24, 40, 46, 47, 48, 50, 54, 70]) { while (A.af < f && k++ < 900) GAME.run(1); shot('vitória ' + A.af + ('${legado}' === '0' ? ' (sem o raio velho)' : '')); }
  `,
  // a tela de seleção real, com o cursor na lança (a prévia usa o boneco sem estado de luta)
  lncSelecao: `
    GAME.screen('select', { mode: 'cpu' }); GAME.frames(60);
    SelectScreen.cursor[0] = ROSTER_ORDER.indexOf('storm'); GAME.frames(150);
    shot('seleção: ' + CHARS.storm.name + ' · motor ' + CHARS.storm.engine);
    GAME.frames(240); shot('seleção: o boneco parado');
  `,
  // filmes de movimento (rival koi): andar, pulo e nocaute
  lncAndar: (every = '2') => base + `
    const [A, B] = reset(900, 'koi', 'storm', -300, 520);
    for (let i = 0; i < 48; i++) { Camera.over = { x: A.x + 70, y: -110, z: 1.7, w: 1 }; GAME.run(1, IN.RIGHT); if (i % ${Number(every)} === 0) shot('andar ' + i); }
  `,
  lncPulo: (every = '2') => base + `
    const [A, B] = reset(900, 'koi', 'storm', -100, 520);
    for (let i = 0; i < 84; i++) { Camera.over = { x: A.x + 30, y: Math.min(A.y, 0) * 0.85 - 120, z: 1.0, w: 1 }; GAME.run(1, i === 0 || i === 18 ? IN.UP : 0); if (i % ${Number(every)} === 0) shot('pulo ' + i + ' [' + A.anim + ']'); }
  `,
  lncCorre: (every = '3') => base + `
    const [A, B] = reset(900, 'koi', 'storm', -500, 560);
    GAME.run(1, IN.RIGHT); GAME.run(2); GAME.run(1, IN.RIGHT);
    for (let i = 0; i < 48; i++) { Camera.over = { x: A.x + 40, y: -110, z: 1.6, w: 1 }; GAME.run(1, i < 36 ? IN.RIGHT : 0); if (i % ${Number(every)} === 0 || (i >= 12 && i <= 20) || (i >= 36 && i <= 44)) shot('correr ' + i + ' [' + A.st + ' ' + A.anim + ']'); }
  `,
  lncKo: (every = '2') => base + `
    const [A, B] = reset(120); A.hp = 20;
    for (let i = 0; i < 72; i++) { Camera.over = { x: A.x - 40, y: Math.min(A.y, 0) * 0.6 - 120, z: 1.3, w: 1 }; GAME.run(1, 0, i === 0 ? IN.HEAVY | IN.LEFT : 0); if (i % ${Number(every)} === 0) shot('ko ' + i); }
  `,
  // um golpe quadro a quadro: lncFilme:H:3 (com distância, zoom e Carga: lncFilme:HD:3:300:1.2:80)
  lncFilme: (id = 'H', passo = '3', dist = '220', z = '1.35', q = '20', n = '40') => base + `
    const [A, B] = reset(${Number(dist)});
    carga(A, ${Number(q)});
    const INP = ${INP};
    A.meter = 100;
    const fr = (bits) => { Camera.over = { x: (A.x + B.x) / 2, y: Math.min(-120, A.y - 100), z: ${Number(z)}, w: 1 }; GAME.run(1, bits); };
    if (INP['${id}'] !== undefined) fr(INP['${id}']); else { if ('${id}'[0] === 'J') { A.y = -260; A.vy = -200; A.st = 'air'; A.jumps = 1; A.anim = 'fall'; A.aseq++; } startMove(GAME.G.M, A, '${id}', 0); }
    for (let i = 1; i <= ${Number(n)}; i++) { fr(0); if (i % ${Number(passo)} === 0) shot('${id} q' + i + ' [' + (A.mv || A.st) + ' ' + A.mf + ']'); }
  `,
  // um combo fluido inteiro: lncFluido:LCB:4 (lncFluido:LC:4:90 em Ponta Viva)
  lncFluido: (want = 'LC', passo = '4', q = '20', foe = 'koi') => base + `
    const FIRST = ${FIRST};
    const [first, bit, dir] = FIRST['${want}'];
    const [A, B] = reset(140, '${foe}');
    carga(A, ${Number(q)});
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
  // poses de perto, sem acertar ninguém: lncPose:<golpe>:<quadros separados por vírgula>:<zoom>:<ar>
  lncPose: (id = 'L1', frames = '0,4,7,10,15,22', z = '1.8', ar = '0') => base + `
    const [A, B] = reset(900); B.x = 1400;
    for (let i = 0; i < 30; i++) { Camera.over = { x: A.x + A.face * 70, y: Math.min(A.y, 0) - 120, z: ${Number(z)}, w: 1 }; GAME.run(1); }
    if (${Number(ar)}) { A.y = -260; A.vy = 0; A.st = 'air'; A.jumps = 1; A.anim = 'fall'; A.aseq++; }
    startMove(GAME.G.M, A, '${id}', 0);
    const want = [${frames}];
    let k = 0;
    for (let i = 0; i < 140 && k < want.length; i++) {
      Camera.over = { x: A.x + A.face * 70, y: Math.min(A.y, 0) - 120, z: ${Number(z)}, w: 1 };
      if (${Number(ar)} && A.mv && A.mf < want[want.length - 1]) { A.y = Math.min(A.y, -260); A.vy = Math.min(A.vy, 0); }
      if (A.mv === '${id}' && A.mf >= want[k]) { shot('${id} ' + A.mf); k++; continue; }
      GAME.run(1);
      if (A.mv !== '${id}' && k < want.length) { shot('${id} fim ' + A.st); k++; }
    }
  `,
};
