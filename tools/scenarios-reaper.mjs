// Cenários de captura do Ceifador de Sangue (node tools/shot.mjs ceifador / ceifadorPerto / ceifadorEspeciais /
// ceifadorSupremo / ceifadorLutas). Use também cordas:reaper, golpes:reaper e vitrine:reaper.
export default {
  // a mecânica à vista: cortes abrem sangria, a colheita puxa o sangue e o Cálice cresce na lâmina (três níveis)
  ceifador: `
    const C = CHARS.reaper.moves;
    const reset = (dist, b = 'storm') => { GAME.reset('reaper', b, 'lava'); const [A, B] = GAME.G.M.fighters; A.x = -dist / 2; B.x = dist / 2; GAME.run(14); HUD.ann.length = 0; return [A, B]; };
    let [A, B] = reset(340);
    GAME.run(30); shot('guarda: Cálice vazio');
    A.cfBlood = 40; GAME.run(20); shot('Cálice no 1º nível: a lâmina de sangue cresce');
    A.cfBlood = 100; GAME.run(20); shot('foice saciada: gotas em órbita');
    [A, B] = reset(150); GAME.run(1, IN.LIGHT); GAME.run(8); GAME.run(1, IN.LIGHT); GAME.run(8); shot('leve › leve: sangria aberta (' + Math.round(B.cfBleed) + ')');
    GAME.run(4); GAME.run(1, IN.SPECIAL | IN.DOWN); GAME.run(18); shot('↓ especial: ' + C.SD.name + ' — a colheita');
    GAME.run(10); shot('o sangue volta à lâmina');
    [A, B] = reset(520); B.cfBleed = 60; B.cfBleedT = 0; GAME.run(1, IN.SPECIAL | IN.DOWN); GAME.run(26); shot('Colheita de longe: os espinhos brotam da ferida');
    [A, B] = reset(600); A.cfBlood = 70; GAME.run(60, IN.HEAVY); GAME.run(6); shot('Ceifada carregada: o Crescente de Sangue');
    GAME.run(10); shot('o Crescente corre');
  `,
  // de perto: guarda, entrada, vitória, a foice e o traje
  ceifadorPerto: `
    const reset = (dist) => { GAME.reset('reaper', 'storm', 'lava'); const [A, B] = GAME.G.M.fighters; A.x = -dist / 2; B.x = dist / 2; GAME.run(14); HUD.ann.length = 0; return [A, B]; };
    const near = (A, z = 2.4, n = 1, bits = 0) => { for (let i = 0; i < n; i++) { Camera.over = { x: A.x + A.face * 30, y: A.y - 100, z, w: 1 }; GAME.run(1, bits); } };
    let [A, B] = reset(420); near(A, 2.4, 40); shot('guarda');
    A.cfBlood = 100; near(A, 2.4, 30); shot('Cálice cheio');
    [A, B] = reset(420); go(A, 'intro'); for (const f of [20, 50, 84, 120]) { while (A.af < f) near(A, 2.2); shot('entrada ' + f); }
    [A, B] = reset(420); go(A, 'victory'); for (const f of [20, 70, 130]) { while (A.af < f) near(A, 2.2); shot('vitória ' + f); }
  `,
  // especiais e aéreos
  ceifadorEspeciais: `
    const C = CHARS.reaper.moves;
    const reset = (dist, b = 'storm') => { GAME.reset('reaper', b, 'lava'); const [A, B] = GAME.G.M.fighters; A.x = -dist / 2; B.x = dist / 2; GAME.run(14); HUD.ann.length = 0; return [A, B]; };
    const golpe = (bits, n, nome, dist = 170) => { reset(dist); GAME.run(1, bits); GAME.run(n); shot(nome); };
    golpe(IN.SPECIAL, 18, 'especial: ' + C.SN.name, 420);
    golpe(IN.SPECIAL | IN.RIGHT, 16, '→ especial: ' + C.SF.name, 220);
    golpe(IN.SPECIAL | IN.UP, 10, '↑ especial: ' + C.SU.name, 130);
    golpe(IN.SPECIAL | IN.LEFT, 9, '← especial: ' + C.SB.name + ' (névoa)', 220);
    golpe(IN.SPECIAL | IN.LEFT, 15, '← especial: reaparece atrás', 220);
    const aereo = (bits, n, nome) => { reset(180); GAME.run(1, IN.UP); GAME.run(9); GAME.run(1, bits); GAME.run(n); shot(nome); };
    aereo(IN.SPECIAL, 14, 'no ar: ' + C.JS.name);
    aereo(IN.SPECIAL | IN.DOWN, 14, 'no ar ↓: ' + C.JSD.name);
    aereo(IN.HEAVY | IN.DOWN, 12, 'no ar ↓: ' + C.JHD.name);
    aereo(IN.HEAVY, 11, 'no ar: ' + C.JH.name);
  `,
  // o supremo quadro a quadro: a corrente fisga, pendurado na lâmina, os cortes, o gole e a ceifada final
  ceifadorSupremo: `
    GAME.reset('reaper', 'storm', 'lava');
    const [A, B] = GAME.G.M.fighters; A.x = -190; B.x = 190;
    GAME.run(14); HUD.ann.length = 0; A.meter = 100; A.cfBlood = 80; B.cfBleed = 40; B.cfBleedT = 0;
    GAME.run(1, IN.SUPER);
    for (const n of [20, 40, 6]) { GAME.run(n); shot('supremo +' + n); }
    for (const f of [10, 31, 52, 81, 98, 104, 126, 140]) { while (GAME.G.M.cine && GAME.G.M.cine.f < f) GAME.run(1); shot('cinemática ' + f); }
  `,
  // lutas IA x IA do ceifador (procura erros de desenho e efeitos em luta de verdade)
  ceifadorLutas: `
    for (const b of ['ronin', 'storm', 'puppeteer', 'huli', 'ice', 'monk']) {
      GAME.start({ p1: 'reaper', p2: b, stage: 'lava', cpu: ['aggressive', 'chaotic'], skipIntro: true, seed: b.length * 7 + 3 });
      GAME.G.M.fighters[0].meter = 100;
      for (let k = 0; k < 2; k++) { GAME.frames(240); shot('ceifador x ' + b + ' t' + (k + 1)); }
    }
  `,
};
