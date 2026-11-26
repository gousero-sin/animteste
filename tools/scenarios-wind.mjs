// Capturas do Monge do Vento (versão final, motor 4.5): node tools/shot.mjs wind / wind2 / windMec / windX / windPerto /
// windClaro / windFilme:<combo>:<passo>[:alvo:zoom:dist].
const base = `
  const C = CHARS.wind.moves;
  const reset = (dist, b = 'storm', st = 'temple') => { GAME.reset('wind', b, st); const [A, B] = GAME.G.M.fighters; A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1; GAME.run(14); HUD.ann.length = 0; return [A, B]; };
  // põe Força e rumo (a faixa sai pelo mesmo caminho da simulação)
  const vento = (A, f, rumo) => { if (rumo) A.vntRumo = rumo; A.vntIdleT = 0; vntSetForca(GAME.G.M, A, f, 'captura'); };
  const perto = (A, z = 2.0, n = 1, bits = 0) => { for (let i = 0; i < n; i++) { Camera.over = { x: A.x + A.face * 10, y: A.y - 130, z, w: 1 }; GAME.run(1, typeof bits === 'function' ? bits(i) : bits); } };
`;
const FIRST = { LC: 'L1', LCF: 'LF', LCD: 'LD', LCU: 'LU', LCB: 'LB', KC: 'K', KCF: 'KF', KCD: 'KD', KCU: 'KU', KCB: 'KB' };

export default {
  // o visual e os golpes de base
  wind: base + `
    let [A, B] = reset(380);
    GAME.run(40); shot('guarda (Força 3, vento para o rival)');
    vento(A, 12, 1); GAME.run(40); shot('FURACÃO: o cordão sai para o lado do rumo');
    vento(A, 6, -1); GAME.run(40); shot('VENTANIA: rumo às costas, inclina para trás');
    vento(A, 0); GAME.run(40); shot('CALMARIA: reto, o cordão pende');
    [A, B] = reset(560); GAME.run(1, IN.RIGHT); GAME.run(2); GAME.run(1, IN.RIGHT); GAME.run(16, IN.RIGHT); shot('correndo: ' + A.st);
    [A, B] = reset(340); GAME.run(1, IN.UP); GAME.run(8); shot('pulo: subindo');
    GAME.run(14); shot('pulo: ápice (lótus)');
    GAME.run(14); shot('pulo: caindo, tessen aberto');
    const golpe = (bits, n, nome, dist = 160) => { [A, B] = reset(dist); GAME.run(1, bits); GAME.run(n); shot(nome); };
    golpe(IN.LIGHT, 5, 'leve: ' + C.L1.name);
    golpe(IN.HEAVY, 12, 'pesado: ' + C.H.name);
    golpe(IN.HEAVY | IN.RIGHT, 13, '→ pesado: ' + C.HF.name, 240);
    golpe(IN.HEAVY | IN.UP, 10, '↑ pesado: ' + C.HU.name);
    golpe(IN.KICK, 7, 'chute: ' + C.K.name);
    golpe(IN.KICK | IN.DOWN, 8, '↓ chute: ' + C.KD.name);
    [A, B] = reset(260); GAME.run(1, IN.UP | IN.RIGHT); GAME.run(10); GAME.run(1, IN.HEAVY); GAME.run(8); shot('no ar: ' + C.JH.name);
    [A, B] = reset(130); GAME.run(1, 0, IN.HEAVY); GAME.run(16); shot('apanhando');
  `,
  // especiais
  wind2: base + `
    let A, B;
    const esp = (bits, n, nome, dist = 300, f = 3, rumo = 1) => { [A, B] = reset(dist); vento(A, f, rumo); GAME.run(1, bits); GAME.run(n); shot(nome); };
    esp(IN.SPECIAL, 18, C.SN.name + ' (a favor)', 520, 9);
    esp(IN.SPECIAL, 18, C.SN.name + ' (contra: emperra)', 520, 9, -1);
    esp(IN.SPECIAL | IN.RIGHT, 12, C.SF.name, 240);
    esp(IN.SPECIAL | IN.DOWN, 10, C.SD.name, 170);
    esp(IN.SPECIAL | IN.DOWN, 23, C.SD.name + ': o tessen sai do chão', 170);
    esp(IN.SPECIAL | IN.UP, 6, C.SU.name + ' (início)', 150);
    esp(IN.SPECIAL | IN.UP, 11, C.SU.name + ' (o arco)', 150);
    esp(IN.SPECIAL | IN.LEFT, 8, C.SB.name, 260);
    esp(IN.HEAVY | IN.DOWN, 17, C.HD.name, 150);
    esp(IN.HEAVY | IN.LEFT, 13, C.HB.name, 150);
    [A, B] = reset(300); GAME.run(1, IN.UP | IN.RIGHT); GAME.run(10); GAME.run(1, IN.SPECIAL); GAME.run(10); shot('no ar: ' + C.JS.name);
    [A, B] = reset(200); vento(A, 6, 1); GAME.run(1, IN.UP); GAME.run(12); GAME.run(1, IN.SPECIAL | IN.DOWN); GAME.run(10); shot('no ar ↓: ' + C.JSD.name);
    let k = 0; while (A.st === 'attack' && k++ < 40) GAME.run(1); GAME.run(2); shot(C.JSD.name + ': a rajada só no rumo');
  `,
  // a mecânica: a favor, a virada, o Vento Cruzado, a Vela e o Contravento, com a HUD
  windMec: base + `
    let [A, B] = reset(160);
    vento(A, 4, 1); GAME.run(1, IN.LIGHT); GAME.run(20); shot('a favor: Força ' + A.vntForca);
    [A, B] = reset(160); vento(A, 8, -1); GAME.run(1, IN.LIGHT); GAME.run(6); shot('VENTO CRUZADO');
    GAME.run(6); shot('o rival rodopia (' + B.anim + ')');
    GAME.run(20); shot('virou: Força ' + A.vntForca + ' rumo ' + A.vntRumo);
    [A, B] = reset(700); vento(A, 12, 1); GAME.run(1, IN.RIGHT); GAME.run(1); GAME.run(1, IN.RIGHT); GAME.run(6); shot('a Vela: dash a favor (esteira)');
    [A, B] = reset(800, 'exorcist'); vento(A, 10, 1); GAME.run(1, 0, IN.SPECIAL); GAME.run(30); shot('Contravento: o ofuda do rival emperra');
    [A, B] = reset(160); vento(A, 4, 1); GAME.run(1, IN.SPECIAL | IN.DOWN); GAME.run(3); GAME.run(1, 0, IN.LIGHT); GAME.run(10); shot('Ancorar segurou: ' + A.vntForca);
  `,
  // o supremo
  windX: base + `
    let [A, B] = reset(240); A.meter = 100; vento(A, 6, 1); GAME.run(20);
    GAME.run(1, IN.SUPER); GAME.run(18); shot('chama');
    for (let i = 0; i < 40; i++) { GAME.run(1); if (GAME.G.M.cine) break; }
    const G = GAME.G;
    const to = (f, nome) => { let k = 0; while (G.M.cine && G.M.cine.f < f && k++ < 400) { Supreme.camera(G); GAME.run(1); } Supreme.camera(G); shot(nome + ' ' + (G.M.cine ? G.M.cine.f : 'fim')); };
    to(10, 'crava o tessen'); to(30, 'cinco cordões, céu de altitude'); to(56, 'Leste (azul)'); to(66, 'o pano azul');
    to(98, 'Sul (vermelha)'); to(130, 'Oeste (branca)'); to(162, 'Norte (verde)'); to(186, 'o cavalo se forma');
    to(212, 'o cavalo vem'); to(231, 'PASSA'); to(240, 'depois'); to(290, 'fim');
    GAME.run(30); shot('depois: Força ' + A.vntForca);
  `,
  // de perto: peças, rosto, mastro, cordão, sino e tessen
  windPerto: base + `
    let [A, B] = reset(420); vento(A, 6, 1); perto(A, 2.2, 30); shot('de perto (Força 6)');
    perto(A, 2.2, 1, IN.LIGHT); perto(A, 2.2, 5); shot('tessen fechado: ' + C.L1.name);
    [A, B] = reset(420); perto(A, 2.2, 1, IN.HEAVY); perto(A, 2.2, 13); shot('tessen aberto: ' + C.H.name);
    [A, B] = reset(420); A.x = 210; B.x = -210; vento(A, 9, 1); perto(A, 2.2, 30); shot('olhando para a esquerda (rival à esquerda), vento à direita: ' + A.face);
    // o Monge no slot 1 (espelhado): o rival à direita dele no p1, ele olha para a esquerda
    GAME.reset('storm', 'wind', 'temple'); { const [P, W] = GAME.G.M.fighters; P.x = -210; W.x = 210; GAME.run(14); HUD.ann.length = 0; vento(W, 6, -1); perto(W, 2.2, 30); shot('slot 1, espelhado: rumo para o rival (' + W.face + ')'); }
    [A, B] = reset(420); GAME.run(1, IN.UP); perto(A, 1.6, 22); shot('ápice: lótus');
  `,
  // fundo claro liso, a 100% e de longe (30%)
  windClaro: base + `
    document.body.style.background = '#f4f1ea';
    let [A, B] = reset(420, 'storm', 'dojo'); vento(A, 9, 1); GAME.run(40); shot('fundo claro, Força 9');
    Camera.over = { x: A.x, y: -300, z: 0.45, w: 1 }; GAME.run(2); shot('a 30%: o cordão sai para o rumo');
  `,
  // um combo fluido quadro a quadro: node tools/shot.mjs windFilme:LCF:3
  windFilme: (fin = 'LC', passo = '3', alvo = 'storm', z = '1.1', dist = '110') => {
    const first = FIRST[fin];
    return base + `
      const fin = '${fin}', first = '${first}';
      const [A, B] = reset(${Number(dist)}, '${alvo}');
      const bit = first[0] === 'L' ? IN.LIGHT : IN.KICK, d = first.length > 1 && first !== 'L1' ? first[1] : '';
      let inFin = false, k = 0;
      for (let i = 0; i < 240; i++) {
        Camera.over = { x: (A.x + B.x) / 2, y: Math.min(-90, (A.y + B.y) / 2 - 100), z: ${Number(z)}, w: 1 };
        const fwd = B.x >= A.x ? IN.RIGHT : IN.LEFT, back = fwd === IN.RIGHT ? IN.LEFT : IN.RIGHT;
        const dir = d === 'F' ? fwd : d === 'B' ? back : d === 'U' ? IN.UP : d === 'D' ? IN.DOWN : 0;
        GAME.run(1, dir | (!inFin && i % 3 === 0 ? bit : 0));
        if (A.mv === fin) inFin = true;
        if (inFin && A.mv !== fin) break;
        if (inFin) { if (k % ${Number(passo)} === 0) shot(fin + ' mf' + A.mf + ' ' + B.st); k++; }
      }
    `;
  },
  // pulo duplo com a câmera de verdade (sem Camera.over): a etiqueta traz a altura na tela (px) do topo do mastro e do
  // ponto mais alto do cordão; negativo = cortado. node tools/shot.mjs windPulo[:storm]
  windPulo: (alvo = 'storm') => base + `
    const [A, B] = reset(340, '${alvo}'); GAME.run(20);
    const ex = GAME.G.views[0].extra, V = Display.view;
    const alto = () => {
      const c = Camera.snap(V, 1), m = ex.mast;
      const ys = [m.top, m.ya, m.yb].map(p => Camera.toScreen(V, c, p[0], p[1])[1] - V.y);
      const rope = Math.min(...ex.rope.pts.map(p => Camera.toScreen(V, c, p[0], p[1])[1] - V.y));
      return 'mastro ' + Math.round(Math.min(...ys)) + ' · cordão ' + Math.round(rope);
    };
    let pior = 1e9;
    const roll = (n, bits, cada, nome) => { for (let i = 0; i < n; i++) { GAME.run(1, bits(i)); const c = Camera.snap(V, 1), m = ex.mast; pior = Math.min(pior, Camera.toScreen(V, c, m.top[0], m.top[1])[1] - V.y, Camera.toScreen(V, c, m.ya[0], m.ya[1])[1] - V.y); if (i % cada === 0) shot(nome + ' +' + i + ' ' + A.st + ' · ' + alto()); } };
    roll(52, i => (i === 0 || i === 14 ? IN.UP : 0), 4, 'pulo duplo');
    shot('pior topo do mastro na tela: ' + Math.round(pior) + ' px');
  `,
};
