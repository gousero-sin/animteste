// Cenário de captura da Necrópole Dourada (node tools/shot.mjs necropole out/x.png --cols 3).
export default {
  // estado inicial, luta aberta, baques em etapas, a ponta do obelisco caindo e o eclipse do nocaute
  necropole: (p1 = 'ronin', p2 = 'monk') => `
    GAME.start({ p1: '${p1}', p2: '${p2}', stage: 'necropole', cpu: [null, null], skipIntro: true, seed: 7 });
    const M = GAME.G.M, [A, B] = M.fighters, E = (e) => Kairos.onEvent(Object.assign({ x: 0, y: 0, slot: 0 }, e), GAME.G);
    HUD.ann.length = 0;
    GAME.run(90); HUD.ann.length = 0; shot('inicial: vento e areia correndo');
    A.x = -780; B.x = 780; GAME.run(40); HUD.ann.length = 0; shot('câmera aberta: o vale inteiro');
    A.x = -880; B.x = -640; GAME.run(50); shot('esquerda: colosso e colunas');
    A.x = 560; B.x = 820; GAME.run(50); shot('direita: obelisco e pilono');
    A.x = 180; B.x = 420; GAME.run(50); shot('perto do obelisco');
    E({ type: 'groundBounce', x: B.x, v: 1000 }); GAME.run(5); shot('baque +5: coroa de areia');
    GAME.run(10); shot('baque +15: frente de choque');
    GAME.run(20); shot('baque +35: nuvem levada pelo vento');
    E({ type: 'hit', px: 330, py: -140, big: 2, dir: 1, dmg: 40 }); GAME.run(8); shot('golpe forte: hieróglifos acendem');
    E({ type: 'groundBounce', x: 360, v: 1000 }); GAME.run(14); shot('etapa 1 de rachadura');
    E({ type: 'groundBounce', x: 360, v: 1000 }); E({ type: 'knockdown', x: 300, v: 900 }); GAME.run(14); shot('etapa 2');
    E({ type: 'koLand', x: 330, v: 1200 }); GAME.run(14); shot('etapa 3');
    E({ type: 'groundBounce', x: 340, v: 1200 }); E({ type: 'knockdown', x: 300, v: 1000 }); GAME.run(16); shot('etapa 4: a rachadura atravessa');
    A.x = 40; B.x = 760; GAME.run(30);
    E({ type: 'koLand', x: 340, v: 1200 }); E({ type: 'groundBounce', x: 340, v: 1200 }); GAME.run(10); shot('a ponta se solta');
    GAME.run(22); shot('a ponta tomba');
    GAME.run(20); shot('a ponta bate na areia');
    GAME.run(60); shot('a ponta deitada');
    A.x = 860; B.x = 960; GAME.run(30); E({ type: 'wallBounce', side: 1, y: 0 }); GAME.run(10); shot('parede: rachadura e areia vertendo');
    E({ type: 'hit', px: 930, py: -120, big: 2, dir: 1, dmg: 40 }); GAME.run(6); shot('parede: hieróglifos acesos');
    A.x = -130; B.x = 130; A.hp = 1000; GAME.run(30); B.hp = 1; A.face = 1;
    GAME.run(1, IN.HEAVY); let k = 0; while (B.hp > 0 && k++ < 60) GAME.run(1);
    shot('nocaute real: instante zero');
    GAME.run(12); shot('nocaute +12: a lua entra');
    GAME.run(16); shot('nocaute +28');
    GAME.run(20); shot('totalidade: a areia sobe');
    GAME.run(30); shot('totalidade +30');
    GAME.run(40); shot('anel de diamante');
    GAME.run(40); shot('o sol volta');
  `,
  // cartão na escolha de cenário e a luta real na IA: erro de página aqui é falha
  necropoleMenu: () => `
    GAME.screen('stage', { mode: 'cpu', pick: ['ronin', 'monk'] });
    StageScreen.sel = STAGE_ORDER.indexOf('necropole'); GAME.frames(3); shot('escolha de cenário');
    GAME.start({ p1: 'storm', p2: 'hood', stage: 'necropole', cpu: ['aggressive', 'chaotic'], skipIntro: true, seed: 11 });
    for (let k = 0; k < 5; k++) { GAME.frames(300); shot('IA x IA t' + (k + 1)); }
  `,
  // de perto, em resolução cheia e sem o letreiro: o céu, o primeiro plano e o eclipse
  necropoleZoom: () => `
    GAME.start({ p1: 'ronin', p2: 'monk', stage: 'necropole', cpu: [null, null], skipIntro: true, seed: 7 });
    const [A, B] = GAME.G.M.fighters, go = (n, bits) => { GAME.run(n, bits); HUD.ann.length = 0; };
    go(90); shot('inicial');
    Kairos.onEvent({ type: 'groundBounce', x: B.x, y: 0, v: 1000, slot: 1 }, GAME.G); go(6); shot('baque +6');
    Kairos.onEvent({ type: 'hit', px: B.x, py: -130, big: 2, dir: 1, dmg: 40, slot: 0 }, GAME.G); go(12); shot('golpe forte: empurra pano e corrente');
    go(30); A.x = -130; B.x = 130; go(30); B.hp = 1; A.face = 1;
    go(1, IN.HEAVY); let k = 0; while (B.hp > 0 && k++ < 60) go(1);
    go(30); shot('a lua entra');
    go(30); shot('totalidade');
    go(50); shot('totalidade, areia no alto');
    go(24); shot('a lua sai');
    go(12); shot('anel de diamante');
    go(18); shot('anel +18');
    go(40); shot('o sol volta');
  `,
};
