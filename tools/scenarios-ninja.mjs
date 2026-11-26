// Cenários de captura do Ninja da Sombra (motor 4.0): node tools/shot.mjs ninjaPerto (de perto: kunais, faixa,
// cachecol, ataduras), ninjaSombra (teleporte, clone, substituição, kunais voando), ninjaX (supremo),
// ninjaFilme:<golpe>:<passo> (quadro a quadro), ninjaSelecao (cursor no ninja) e ninjaLutas (IA x IA).
// Também vale o genérico vitrine:ninja.
const base = `
  const reset = (dist, foe = 'storm', st = 'storm') => { GAME.reset('ninja', foe, st); const [A, B] = GAME.G.M.fighters; A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1; GAME.run(14); HUD.ann.length = 0; return [A, B]; };
  const near = (A, z = 2.2, n = 1, bits = 0, dy = 105) => { for (let i = 0; i < n; i++) { Camera.over = { x: A.x + A.face * 40, y: A.y - dy, z, w: 1 }; GAME.run(1, typeof bits === 'function' ? bits(i) : bits); } };
`;

export default {
  // retrato bem de perto (use --scale 1 --cols 2): guarda, de costas, andando e o golpe com a kunai
  ninjaRetrato: base + `
    let [A, B] = reset(420); near(A, 3.6, 40, 0, 95); shot('guarda');
    near(A, 3.2, 12, IN.RIGHT, 95); shot('andando');
    [A, B] = reset(420); A.x = 200; B.x = -200; A.face = -1; B.face = 1; near(A, 3.6, 40, 0, 95); shot('virado para o outro lado');
    [A, B] = reset(160); near(A, 3.0, 1, IN.LIGHT, 95); near(A, 3.0, 4, 0, 95); shot('corte com a kunai');
  `,
  // o personagem de perto: guarda, andar, correr, pulo, mortal, dash no ar, golpes de lâmina e kunai na mão
  ninjaPerto: base + `
    let [A, B] = reset(420); near(A, 2.4, 40); shot('guarda');
    near(A, 2.4, 14, IN.RIGHT); shot('andando');
    [A, B] = reset(520); near(A, 1.8, 2, IN.RIGHT); near(A, 1.8, 2); near(A, 1.8, 2, IN.RIGHT); near(A, 1.8, 18, IN.RIGHT); shot('correndo');
    [A, B] = reset(420); near(A, 1.8, 1, IN.UP); near(A, 1.8, 10); shot('pulo');
    near(A, 1.8, 1, IN.UP); near(A, 1.8, 5); shot('segundo pulo: mortal e fumaça');
    near(A, 1.8, 2, IN.RIGHT); near(A, 1.8, 2); near(A, 1.8, 2, IN.RIGHT); near(A, 1.8, 3); shot('dash no ar');
    [A, B] = reset(160); near(A, 2.2, 1, IN.LIGHT); near(A, 2.2, 4); shot('corte ágil');
    [A, B] = reset(160); near(A, 2.0, 1, IN.HEAVY); near(A, 2.0, 9); shot('lâmina sombria (mortal)');
    [A, B] = reset(300); near(A, 2.0, 1, IN.HEAVY | IN.RIGHT); near(A, 2.0, 11); shot('passo fantasma');
    [A, B] = reset(160); near(A, 2.2, 1, IN.KICK); near(A, 2.2, 7); shot('chute rápido');
    [A, B] = reset(380); near(A, 2.2, 1, IN.SPECIAL); near(A, 2.2, 6); shot('kunais: a mão puxa do cinto');
    near(A, 2.0, 5); shot('kunais: arremesso');
    [A, B] = reset(380); near(A, 2.0, 40); B.hp -= 200; playAnim(A, 'victory'); setState(A, 'victory'); near(A, 2.2, 50); shot('vitória: embainha');
  `,
  // a sombra: teleporte, clone, substituição com o tronco, chuva de kunais e espinhos
  ninjaSombra: base + `
    let [A, B] = reset(360);
    const wide = (n, bits = 0, z = 1.25) => { for (let i = 0; i < n; i++) { Camera.over = { x: (A.x + B.x) / 2, y: -150, z, w: 1 }; GAME.run(1, i === 0 ? bits : 0); } };
    wide(1, IN.SPECIAL | IN.RIGHT); wide(5); shot('teleporte: some na fumaça');
    wide(6); shot('teleporte: reaparece atrás');
    wide(4); shot('teleporte: corte');
    [A, B] = reset(380); wide(1, IN.SPECIAL | IN.LEFT); wide(14); shot('clone de sombra corre');
    wide(10); shot('clone corta');
    [A, B] = reset(150); wide(1, IN.SPECIAL | IN.DOWN); wide(4); GAME.run(1, 0, IN.HEAVY); wide(8); shot('substituição: o tronco fica');
    wide(10); shot('substituição: corte reverso');
    [A, B] = reset(520); wide(1, IN.SPECIAL); wide(11); shot('kunais voando');
    [A, B] = reset(420); wide(1, IN.UP); wide(8); wide(1, IN.SPECIAL); wide(9); shot('chuva de kunais (no ar)');
    [A, B] = reset(420); wide(1, IN.HEAVY | IN.DOWN); wide(18); shot('espinhos de sombra');
    [A, B] = reset(200); wide(1, IN.LIGHT | IN.LEFT); wide(9); shot('kunai recuante');
  `,
  // o supremo, Mil Sombras: preparo, cinemática e golpe final
  ninjaX: base + `
    let [A, B] = reset(300); A.meter = 100;
    const run1 = (bits = 0) => { Present.camera(GAME.G, 1 / 60); GAME.run(1, bits); };
    run1(IN.SUPER); for (let i = 0; i < 30; i++) run1(); shot('selo: as sombras se juntam');
    for (let i = 0; i < 18; i++) run1(); shot('some e avança');
    let k = 0; while (!GAME.G.M.cine && k++ < 120) run1();
    for (const f of [6, 16, 30, 50, 70, 92, 101, 108, 113, 117, 122, 140]) { while (GAME.G.M.cine && GAME.G.M.cine.f < f) run1(); shot('supremo f' + f); }
  `,
  // um golpe quadro a quadro, de perto: ninjaFilme:<golpe>:<passo>:<dist>:<quadros>
  ninjaFilme: (id = 'L1', passo = '2', dist = '140', n = '30', foe = 'storm') => base + `
    const [A, B] = reset(${Number(dist)}, '${foe}');
    if ('${id}'.startsWith('J')) { GAME.run(1, IN.UP); GAME.run(8); }
    startMove(GAME.G.M, A, '${id}', 0);
    const fr = () => { Camera.over = { x: (A.x + B.x) / 2, y: Math.min(A.y, B.y) * 0.8 - 110, z: 1.5, w: 1 }; GAME.run(1); };
    for (let i = 1; i <= ${Number(n)}; i++) { fr(); if (i % ${Number(passo)} === 0) shot('${id} q' + i + ' [' + (A.mv || A.st) + ' ' + A.mf + ']'); }
  `,
  // um golpe quadro a quadro com a câmera presa no ninja (para julgar a pose): ninjaQuadro:<golpe>:<passo>:<quadros>:<dist>:<z>
  ninjaQuadro: (id = 'L1', passo = '2', n = '24', dist = '150', z = '2.1') => base + `
    const [A, B] = reset(${Number(dist)});
    if ('${id}'.startsWith('J')) { GAME.run(1, IN.UP); GAME.run(8); }
    startMove(GAME.G.M, A, '${id}', 0);
    const fr = () => { Camera.over = { x: A.x + A.face * 30, y: A.y - 105, z: ${Number(z)}, w: 1 }; GAME.run(1); };
    for (let i = 1; i <= ${Number(n)}; i++) { fr(); if (i % ${Number(passo)} === 0) shot('${id} q' + i + ' [' + (A.mv || A.st) + ' ' + A.mf + ']'); }
  `,
  // a base do personagem: guarda, bloqueio, andar, correr, pulo, mortal, queda, pouso, dashes e reações
  ninjaBase: base + `
    const cam = (A, n, bits = 0, bitsB = 0, z = 2.0) => { for (let i = 0; i < n; i++) { Camera.over = { x: A.x, y: A.y - 100, z, w: 1 }; GAME.run(1, bits, bitsB); } };
    let [A, B] = reset(460); cam(A, 30); shot('guarda (parado)');
    cam(A, 23); shot('guarda (respiração)');
    cam(A, 12, IN.LEFT); shot('defendendo / recuando');
    [A, B] = reset(460); cam(A, 9, IN.RIGHT); shot('andando 1'); cam(A, 7, IN.RIGHT); shot('andando 2');
    [A, B] = reset(900); cam(A, 2, IN.RIGHT); cam(A, 2); cam(A, 2, IN.RIGHT); cam(A, 10, IN.RIGHT, 0, 1.7); shot('correndo 1'); cam(A, 5, IN.RIGHT, 0, 1.7); shot('correndo 2');
    [A, B] = reset(460); cam(A, 1, IN.UP); cam(A, 1); shot('agachando para o pulo'); cam(A, 5, 0, 0, 1.7); shot('pulo: mortal'); cam(A, 8, 0, 0, 1.7); shot('pulo: no ar');
    cam(A, 14, 0, 0, 1.7); shot('caindo'); let k = 0; while (A.st !== 'land' && k++ < 60) cam(A, 1, 0, 0, 1.7); cam(A, 1, 0, 0, 1.7); shot('pouso');
    [A, B] = reset(460); cam(A, 1, IN.DASH | IN.RIGHT); cam(A, 5, 0, 0, 1.7); shot('dash');
    [A, B] = reset(460); cam(A, 1, IN.DASH | IN.LEFT); cam(A, 5, 0, 0, 1.7); shot('dash para trás');
    [A, B] = reset(130); B.face = -1; startMove(GAME.G.M, B, 'L1', 0); k = 0; while (A.st === 'idle' && k++ < 30) cam(A, 1); cam(A, 4); shot('apanhando (' + A.anim + ')');
    [A, B] = reset(130); startMove(GAME.G.M, B, 'KD', 0); k = 0; while (A.st === 'idle' && k++ < 30) cam(A, 1); cam(A, 4); shot('apanhando (' + A.anim + ')');
    [A, B] = reset(130); startMove(GAME.G.M, B, 'L1', 0); k = 0; while (A.st === 'idle' && k++ < 30) cam(A, 1, IN.LEFT, 0); cam(A, 3, IN.LEFT); shot('bloqueio (' + A.anim + ')');
    [A, B] = reset(130); startMove(GAME.G.M, B, 'H', 0); k = 0; while (A.st === 'idle' && k++ < 40) cam(A, 1); cam(A, 16, 0, 0, 1.6); shot('lançado (' + A.anim + ')');
  `,
  // reações e estados extras com as poses próprias: aparo, golpe aparado, tonto, recuperação no ar, derrota no tempo
  ninjaReacoes: base + `
    const cam = (A, n, z = 2.2) => { for (let i = 0; i < n; i++) { Camera.over = { x: A.x, y: A.y - 95, z, w: 1 }; GAME.run(1); } };
    let [A, B] = reset(460);
    go(A, 'parry'); cam(A, 2); shot('aparo q2'); cam(A, 2); shot('aparo q4');
    [A, B] = reset(460); A.stunT = 40; go(A, 'parried', 'stagger'); cam(A, 5); shot('golpe aparado q5'); cam(A, 12); shot('golpe aparado q17');
    [A, B] = reset(460); A.stunT = 300; go(A, 'gbreak', 'dizzy'); cam(A, 4); shot('tonto q4'); cam(A, 20); shot('tonto q24');
    [A, B] = reset(460); A.y = -240; A.vy = -300; go(A, 'airRecover'); cam(A, 5, 1.8); shot('recupera no ar q5'); cam(A, 8, 1.8); shot('recupera no ar q13');
    [A, B] = reset(460); B.hp = 1; go(A, 'timeLose'); cam(A, 30); shot('derrota no tempo');
  `,
  // a tela de seleção real com o cursor no ninja
  ninjaSelecao: `
    GAME.screen('select', { mode: 'cpu' }); GAME.frames(30);
    SelectScreen.cursor[0] = ROSTER_ORDER.indexOf('ninja');
    GAME.frames(100); shot('seleção: ' + CHARS.ninja.name);
    GAME.frames(160); shot('prévia');
  `,
  // lutas de verdade com a IA
  ninjaLutas: `
    for (const b of ['ninja', 'wind', 'ronin', 'storm']) {
      GAME.start({ p1: 'ninja', p2: b, stage: 'storm', cpu: ['aggressive', 'chaotic'], skipIntro: true, seed: b.length * 7 + 3 });
      GAME.G.M.fighters[0].meter = 100;
      for (let k = 0; k < 2; k++) { GAME.frames(300); shot('ninja x ' + b + ' t' + (k + 1)); }
    }
  `,
};
