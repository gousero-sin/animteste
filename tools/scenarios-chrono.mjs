// Capturas do Mestre das Horas, porte 4.5 (node tools/shot.mjs chrono / chrono2 / chronoMec / chronoX / chronoPerto / chronoPulo /
// chronoParado / chronoReacao / chronoTeto / chronoVizinhos / chronoFilme:<golpe>:<passo>:<dist>:<zoom>:<corda> /
// chronoFluido:<combo>:<passo>). Rival das capturas: tide, koi ou kane.
const base = `
  const C = CHARS.chrono.moves;
  const reset = (dist, b = 'tide', st = 'temple') => { GAME.reset('chrono', b, st); const [A, B] = GAME.G.M.fighters; A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1; GAME.run(14); HUD.ann.length = 0; return [A, B]; };
  const perto = (A, z = 2.2, n = 1, bits = 0) => { for (let i = 0; i < n; i++) { Camera.over = { x: A.x + A.face * 10, y: A.y - 120, z, w: 1 }; GAME.run(1, typeof bits === 'function' ? bits(i) : bits); } };
  const meio = (A, B, z = 1.2, n = 1, bits = 0, b2 = 0) => { for (let i = 0; i < n; i++) { Camera.over = { x: (A.x + B.x) / 2, y: Math.min(-120, (A.y + B.y) / 2 - 110), z, w: 1 }; GAME.run(1, bits, b2); } };
`;
const INP = `{ L1: IN.LIGHT, L2: IN.LIGHT, H: IN.HEAVY, HF: IN.HEAVY | IN.RIGHT, HU: IN.HEAVY | IN.UP, HB: IN.HEAVY | IN.LEFT, HD: IN.HEAVY | IN.DOWN, K: IN.KICK, KF: IN.KICK | IN.RIGHT, KU: IN.KICK | IN.UP, KD: IN.KICK | IN.DOWN, KB: IN.KICK | IN.LEFT, SN: IN.SPECIAL, SF: IN.SPECIAL | IN.RIGHT, SD: IN.SPECIAL | IN.DOWN, SU: IN.SPECIAL | IN.UP, SB: IN.SPECIAL | IN.LEFT, X: IN.SUPER, LF: IN.LIGHT | IN.RIGHT, LU: IN.LIGHT | IN.UP, LD: IN.LIGHT | IN.DOWN, LB: IN.LIGHT | IN.LEFT }`;
const FIRST = `{ LC: ['L1', IN.LIGHT, 0], LCF: ['LF', IN.LIGHT, IN.RIGHT], LCD: ['LD', IN.LIGHT, IN.DOWN], LCU: ['LU', IN.LIGHT, IN.UP], LCB: ['LB', IN.LIGHT, IN.LEFT], KC: ['K', IN.KICK, 0], KCF: ['KF', IN.KICK, IN.RIGHT], KCD: ['KD', IN.KICK, IN.DOWN], KCU: ['KU', IN.KICK, IN.UP], KCB: ['KB', IN.KICK, IN.LEFT] }`;

export default {
  // visual, locomoção e golpes de base
  chrono: base + `
    let [A, B] = reset(380);
    GAME.run(90); shot('guarda: o ponteiro às onze e o Atrasado');
    GAME.run(14, IN.RIGHT); shot('andando');
    [A, B] = reset(560); GAME.run(1, IN.RIGHT); GAME.run(2); GAME.run(1, IN.RIGHT); GAME.run(16, IN.RIGHT); shot('correndo: ' + A.st);
    GAME.run(3); shot('freada: ' + A.st);
    [A, B] = reset(340); GAME.run(1, IN.UP); GAME.run(8); shot('pulo: subida (meio-dia)');
    GAME.run(11); shot('pulo: ápice (três)');
    GAME.run(12); shot('pulo: queda (seis)');
    const golpe = (bits, n, nome, dist = 170) => { [A, B] = reset(dist); GAME.run(1, bits); GAME.run(n); shot(nome); };
    golpe(IN.LIGHT, 4, 'leve: ' + C.L1.name);
    [A, B] = reset(170); GAME.run(1, IN.LIGHT); GAME.run(8); GAME.run(1, IN.LIGHT); GAME.run(5); shot('leve › leve: ' + C.L2.name);
    golpe(IN.HEAVY, 10, 'pesado: dá corda (arma ao contrário)');
    golpe(IN.HEAVY, 14, 'pesado: ' + C.H.name);
    golpe(IN.HEAVY | IN.RIGHT, 13, '→ pesado: ' + C.HF.name, 300);
    golpe(IN.HEAVY | IN.UP, 10, '↑ pesado: ' + C.HU.name);
    golpe(IN.KICK, 7, 'chute: ' + C.K.name);
    golpe(IN.KICK | IN.DOWN, 9, '↓ chute: ' + C.KD.name);
    [A, B] = reset(260); GAME.run(1, IN.UP | IN.RIGHT); GAME.run(10); GAME.run(1, IN.HEAVY); GAME.run(10); shot('no ar: ' + C.JH.name);
    [A, B] = reset(130); GAME.run(1, 0, IN.HEAVY); GAME.run(20); shot('apanhando');
    [A, B] = reset(130); GAME.run(30, IN.BLOCK, IN.LIGHT); shot('bloqueando');
  `,
  // especiais e o plus, com e sem corda
  chrono2: base + `
    let A, B;
    const esp = (bits, n, nome, dist = 300, corda = 12) => { [A, B] = reset(dist); GAME.run(80); A.hrsCorda = corda; GAME.run(1, bits); GAME.run(n); shot(nome + ' [corda ' + A.hrsCorda + ']'); };
    [A, B] = reset(520); GAME.run(90, IN.RIGHT); A.hp -= 60; GAME.run(6); GAME.run(1, IN.SPECIAL); GAME.run(6); shot(C.SN.name + ': de ré no próprio caminho');
    GAME.run(8); shot(C.SN.name + ': chegou (vida ' + A.hp + ', fora de hora ' + A.hrsOffT + ')');
    esp(IN.SPECIAL, 14, 'sem corda: Recuo do Relojoeiro', 150, 0);
    esp(IN.SPECIAL | IN.RIGHT, 8, C.SF.name, 240);
    esp(IN.SPECIAL | IN.DOWN, 8, C.SD.name + ': a tampa aberta', 170);
    esp(IN.SPECIAL | IN.DOWN, 16, C.SD.name + ': o estalo e o Suspenso', 170);
    esp(IN.SPECIAL | IN.DOWN, 34, C.SD.name + ': o mostrador no chão', 170);
    esp(IN.SPECIAL | IN.DOWN, 16, 'sem corda: só o estalo', 170, 0);
    esp(IN.SPECIAL | IN.UP, 13, C.SU.name, 150);
    esp(IN.SPECIAL | IN.LEFT, 22, C.SB.name + ': o mostrador em voo', 520);
    [A, B] = reset(360); GAME.run(70, 0, IN.RIGHT); A.hrsCorda = 12; GAME.run(1, IN.SPECIAL | IN.LEFT); GAME.run(24); shot(C.SB.name + ': o rival volta pelo passado dele');
    esp(IN.SPECIAL | IN.LEFT, 22, 'sem corda: mostrador rachado', 520, 0);
    esp(IN.HEAVY | IN.DOWN, 22, C.HD.name + ': a segunda volta', 130, 0);
    esp(IN.HEAVY | IN.LEFT, 17, C.HB.name, 200);
    [A, B] = reset(260); GAME.run(1, IN.UP | IN.RIGHT); GAME.run(10); GAME.run(1, IN.SPECIAL); GAME.run(8); shot('no ar: ' + C.JS.name);
    [A, B] = reset(180); GAME.run(1, IN.UP); GAME.run(12); GAME.run(1, IN.SPECIAL | IN.DOWN); GAME.run(12); shot('no ar ↓: ' + C.JSD.name);
    GAME.run(8); shot('o anel de choque no pouso');
  `,
  // a mecânica passo a passo, com o HUD (Corda, Guardado, Fora de Hora, Meia-Noite)
  chronoMec: base + `
    let [A, B] = reset(300);
    GAME.run(90); shot('começo: Corda ' + A.hrsCorda + ', o Atrasado atrás');
    GAME.run(80, IN.RIGHT); shot('andou: o Atrasado ficou para trás');
    A.hp -= 70; GAME.run(4); shot('apanhou 70: Guardado ' + A.hrsSaved + ' (trecho sépia na vida)');
    GAME.run(40); shot('40 quadros depois: Guardado ' + A.hrsSaved);
    GAME.run(40); shot('envelheceu: Guardado ' + A.hrsSaved);
    [A, B] = reset(140); GAME.run(60); A.hrsCorda = 2; GAME.run(1, IN.HEAVY | IN.DOWN); GAME.run(34); shot('Chave de Corda: Corda ' + A.hrsCorda);
    [A, B] = reset(140); GAME.run(100); GAME.run(1, IN.SPECIAL); GAME.run(13); A.inv = 0; GAME.run(1, 0, IN.LIGHT); GAME.run(10); shot('Fora de Hora: apanhou ao chegar (Corda ' + A.hrsCorda + ', relógio parado ' + A.hrsDeadT + ')');
    [A, B] = reset(300); GAME.run(60); A.hrsCorda = 12; GAME.run(30); shot('Meia-Noite: Corda 12');
    [A, B] = reset(300); GAME.run(60); A.hrsCorda = 0; GAME.run(30); shot('Sem Corda');
  `,
  // o supremo, do chamado ao fim
  chronoX: (corda = '12') => base + `
    let [A, B] = reset(260); A.meter = 100; GAME.run(80); A.hrsCorda = ${Number(corda)};
    GAME.run(1, IN.SUPER); GAME.run(14); shot('chama');
    for (let i = 0; i < 60; i++) { GAME.run(1); if (GAME.G.M.cine) break; }
    const G = GAME.G;
    const to = (f, nome) => { let k = 0; while (G.M.cine && G.M.cine.f < f && k++ < 400) { Supreme.camera(G); GAME.run(1); } Supreme.camera(G); shot(nome + ' ' + (G.M.cine ? G.M.cine.f : 'fim')); };
    to(4, 'o ponteiro desce'); to(18, 'pára o mundo (sépia)'); to(34, 'abre a tampa'); to(48, 'o mostrador cresce'); to(52, 'onze horas'); to(70, 'dez'); to(100, 'oito');
    to(132, 'seis'); to(164, 'quatro'); to(196, 'duas'); to(228, 'meia-noite chegando'); to(246, 'MEIA-NOITE'); to(254, 'o Ponteiro cai'); to(259, 'O GOLPE');
    to(270, 'o vidro racha'); to(290, 'confere a hora'); to(299, 'fim');
    GAME.run(30); shot('depois: Corda ' + A.hrsCorda + ', rival ' + B.hp);
  `,
  // quadros escolhidos da cena, em tamanho maior: chronoXq:12:70:132:246 (use --cols 2 --scale 0.75)
  chronoXq: (corda = '12', ...fs) => base + `
    let [A, B] = reset(260); A.meter = 100; GAME.run(80); A.hrsCorda = ${Number(corda)};
    GAME.run(1, IN.SUPER);
    for (let i = 0; i < 80; i++) { GAME.run(1); if (GAME.G.M.cine) break; }
    const G = GAME.G;
    for (const f of [${fs.map(Number).join(', ')}]) { let k = 0; while (G.M.cine && G.M.cine.f < f && k++ < 400) { Supreme.camera(G); GAME.run(1); } Supreme.camera(G); shot('quadro ' + (G.M.cine ? G.M.cine.f : 'fim')); }
  `,
  // de perto
  chronoPerto: base + `
    let [A] = reset(380);
    perto(A, 2.8, 90); shot('guarda: lupa tripla, guarda-pó, avental, relógio na mão de trás');
    perto(A, 2.6, 14, IN.RIGHT); shot('andando');
    [A] = reset(200); perto(A, 2.2, 1, IN.LIGHT); perto(A, 2.2, 4); shot('três horas');
    [A] = reset(200); perto(A, 2.0, 1, IN.HEAVY); perto(A, 2.0, 14); shot('meio-dia de chapa');
    [A] = reset(380); GAME.run(60); A.hrsCorda = 12; perto(A, 2.4, 40); shot('Corda 12: quatro engrenagens');
    [A] = reset(380); GAME.run(60); A.hrsCorda = 0; perto(A, 2.4, 40); shot('sem Corda: nenhuma engrenagem');
    [A] = reset(380); perto(A, 2.2, 1, IN.SPECIAL | IN.DOWN); perto(A, 2.2, 8); shot('a tampa aberta');
  `,
  // vinte segundos parado, um quadro por segundo: o tique da cabeça, a respiração e os gestos soltos
  chronoParado: base + `
    const [A] = reset(560);
    for (let s = 1; s <= 20; s++) { for (let i = 0; i < 60; i++) { Camera.over = { x: A.x, y: -120, z: 2.2, w: 1 }; GAME.run(1); } shot('parado ' + s + 's [' + (A.anim || A.st) + ']'); }
  `,
  // apanhando alto, médio e baixo, bloqueando, caindo e o alerta
  chronoReacao: base + `
    let [A, B] = reset(120);
    const apanha = (bits, n, nome) => { [A, B] = reset(120); GAME.run(40); GAME.run(1, 0, bits); for (let i = 0; i < n; i++) { Camera.over = { x: A.x, y: -120, z: 1.9, w: 1 }; GAME.run(1); } shot(nome + ' [' + A.anim + ']'); };
    apanha(IN.HEAVY, 16, 'apanhando do pesado'); apanha(IN.LIGHT, 8, 'apanhando do leve'); apanha(IN.KICK | IN.DOWN, 12, 'apanhando baixo'); apanha(IN.HEAVY | IN.UP, 22, 'lançado');
    [A, B] = reset(150); GAME.run(40); for (let i = 0; i < 9; i++) { Camera.over = { x: A.x, y: -120, z: 1.9, w: 1 }; GAME.run(1, 0, IN.HEAVY); } shot('alerta: o ponteiro às duas, a tampa aberta');
  `,
  // teto de objetos: tudo armado ao mesmo tempo (mostrador da Hora Parada, mostrador do Rebobinar, o Atrasado)
  chronoTeto: (foe = 'kane') => base + `
    const [A, B] = reset(520, '${foe}'); GAME.run(80, IN.RIGHT); A.hrsCorda = 12;
    GAME.run(1, IN.SPECIAL | IN.DOWN); GAME.run(34); GAME.run(1, IN.SPECIAL | IN.LEFT); GAME.run(16); shot('tudo armado contra ${foe}');
    GAME.run(10); shot('dez quadros depois');
  `,
  // ao lado dos vizinhos de silhueta (um por vez, na guarda)
  chronoVizinhos: base + `
    for (const b of ['kane', 'puppeteer', 'exorcist', 'tide']) { if (!CHARS[b]) continue; const [A, B] = reset(240, b); GAME.run(80); Camera.over = { x: 0, y: -120, z: 1.7, w: 1 }; GAME.run(1); shot('ao lado de ' + b); }
  `,
  // um golpe quadro a quadro: chronoFilme:SN:2:300:1.3:12
  chronoFilme: (id = 'H', passo = '3', dist = '200', z = '1.35', corda = '12') => base + `
    const [A, B] = reset(${Number(dist)});
    GAME.run(80, ${id === 'SN' ? 'IN.RIGHT' : '0'}); A.hrsCorda = ${Number(corda)}; ${id === 'SN' ? 'A.hp -= 60; GAME.run(4);' : ''}
    const INP = ${INP};
    A.meter = 100;
    const fr = (bits) => { Camera.over = { x: (A.x + B.x) / 2, y: Math.min(-120, A.y - 100), z: ${Number(z)}, w: 1 }; GAME.run(1, bits); };
    fr(INP['${id}']);
    for (let i = 1; i <= 48; i++) { fr(0); if (i % ${Number(passo)} === 0) shot('${id} q' + i + ' [' + A.mv + ' ' + A.mf + ']'); }
  `,
  // um combo fluido inteiro: chronoFluido:LCB:4
  chronoFluido: (want = 'LC', passo = '4') => base + `
    const FIRST = ${FIRST};
    const [first, bit, dir] = FIRST['${want}'];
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
  // filmes de movimento contra a Iara (o `filme:` genérico usa um rival em obra): chronoMov:andar:2, :correr, :pulo, :ko, :virar, :parado, :freada
  chronoMov: (what = 'andar', every = '2', z = '1.5') => `
    GAME.reset('chrono', 'tide', 'temple');
    const [A, B] = GAME.G.M.fighters; A.x = -60; B.x = ${what === 'andar' || what === 'correr' || what === 'freada' ? 520 : what === 'parado' ? 420 : 60}; GAME.run(20); HUD.ann.length = 0;
    const E = ${Number(every)};
    const roll = (n, f, label) => { for (let i = 0; i < n; i++) { Camera.over = { x: A.x + 20, y: Math.min(-120, A.y - 110), z: ${Number(z)}, w: 1 }; GAME.run(1, f(i)); if (i % E === 0) shot(label + ' ' + i + ' [' + (A.anim || A.st) + ']'); } };
    if ('${what}' === 'andar') roll(48, () => IN.RIGHT, 'andar');
    if ('${what}' === 'correr') { GAME.run(2, IN.RIGHT); GAME.run(2); roll(36, () => IN.RIGHT, 'correr'); }
    if ('${what}' === 'freada') { GAME.run(2, IN.RIGHT); GAME.run(2); GAME.run(22, IN.RIGHT); roll(24, () => 0, 'freada'); }
    if ('${what}' === 'pulo') roll(60, i => (i === 0 || i === 18 || i === 34 ? IN.UP : 0), 'pulos');
    if ('${what}' === 'ko') { A.hp = 20; GAME.run(1, 0, IN.HEAVY | IN.LEFT); roll(72, () => 0, 'ko'); }
    if ('${what}' === 'virar') roll(40, i => (i < 20 ? IN.LEFT : IN.RIGHT), 'troca de lado');
    if ('${what}' === 'parado') roll(120, () => 0, 'parado');
  `,
  // o filme do pulo até o pouso (o chronoMov:pulo acaba no ápice do pulo duplo): um pulo simples inteiro (subida,
  // ápice, queda, pouso com as lentes batendo) e um pulo duplo inteiro, um quadro a cada `every`
  // uso: node tools/shot.mjs chronoPulo:4 out/porte45/chrono/pulo.png --cols 8 --scale 0.25
  chronoPulo: (every = '4', z = '1.5') => `
    GAME.reset('chrono', 'tide', 'temple');
    const [A, B] = GAME.G.M.fighters; A.x = -60; B.x = 520; GAME.run(20); HUD.ann.length = 0;
    const E = ${Number(every)};
    let k = 0;
    const roll = (n, f, label) => {
      for (let i = 0; i < n; i++, k++) {
        Camera.over = { x: A.x + 20, y: Math.min(-120, A.y - 110), z: ${Number(z)}, w: 1 }; GAME.run(1, f(i));
        if (k % E === 0) shot(label + ' ' + i + ' [' + (A.anim || A.st) + ' y' + Math.round(A.y) + ']');
      }
    };
    roll(60, i => (i === 0 ? IN.UP : 0), 'pulo');
    roll(96, i => (i === 0 || i === 16 ? IN.UP : 0), 'duplo');
  `,
  // o HUD de perto: o relógio da Corda ao lado do medidor e o Guardado na barra de vida (um quadro só; use --cols 1 --scale 1)
  chronoHud: (corda = '7') => base + `
    const [A, B] = reset(420); GAME.run(40); GAME.run(70, IN.RIGHT); A.hrsCorda = ${Number(corda)}; A.hp -= 70; GAME.run(4); shot('Corda ' + A.hrsCorda + ', Guardado ' + A.hrsSaved);
  `,
  // a entrada inteira (o Atrasado chega primeiro) e a vitória
  chronoEntrada: (every = '10') => base + `
    GAME.reset('chrono', 'tide', 'temple'); const G = GAME.G, A = G.M.fighters[0];
    if (G.M.phase !== 'intro') { G.M.skipIntro = false; }
    for (let i = 0; i <= 160; i++) { Camera.over = { x: A.x - 60, y: -120, z: 1.6, w: 1 }; GAME.run(1); if (i % ${Number(every)} === 0) shot('entrada ' + i + ' [' + A.anim + ' ' + A.af + ']'); }
  `,
};
