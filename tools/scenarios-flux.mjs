// Capturas da Flux, a Deusa do Sol (motor 5.0, docs/multigods/ficha-flux.md). Cenário de casa: acrecao.
// uso: node tools/shot.mjs fluxPerto out/multigods/flux/perto.png --cols 3 --scale 1 --motor 5
//      node tools/shot.mjs fluxSois out/multigods/flux/sois.png --cols 4 --scale 0.6 --motor 5
const RESET = (foe = 'tide', stage = 'acrecao') => `
  const reset = (dist, b = '${foe}', st = '${stage}') => { GAME.reset('flux', b, st); const [A, B] = GAME.G.M.fighters; A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1; GAME.run(14); HUD.ann.length = 0; return [A, B]; };
  const near = (A, z = 2.3, n = 1, bits = 0, dy = 105) => { for (let i = 0; i < n; i++) { Camera.over = { x: A.x + A.face * 40, y: A.y - dy, z, w: 1 }; GAME.run(1, typeof bits === 'function' ? bits(i) : bits); } };
  const at = (x, y, z, n = 1, bits = 0) => { for (let i = 0; i < n; i++) { Camera.over = { x, y, z, w: 1 }; GAME.run(1, bits); } };
  const free = () => { Camera.over = null; };
  const go = (A, id) => startMove(GAME.G.M, A, id, 0);
  const runTo = (A, n) => { for (let i = 0; i < n && A.st === 'attack'; i++) GAME.run(1); };
`;

export default {
  // de muito perto: o corpo, a roupa, o manto e a cabeça (guarda, andando, de costas, golpe aberto)
  fluxPerto: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(460); near(A, 2.1, 40, 0, 118); shot('guarda');
    near(A, 2.1, 10, IN.RIGHT, 118); shot('andando');
    [A, B] = reset(460); A.x = 230; B.x = -230; near(A, 2.1, 30, 0, 118); shot('virada para a esquerda');
    [A, B] = reset(460); near(A, 2.1, 1); go(A, 'SB'); near(A, 2.1, 14, 0, 118); shot('manto aberto');
    [A, B] = reset(460); near(A, 2.1, 1); go(A, 'K'); near(A, 2.1, 9, 0, 118); shot('chute');
    [A, B] = reset(460); near(A, 2.1, 1); go(A, 'H'); near(A, 2.1, 12, 0, 118); shot('pesado');
  `,
  // parada no palco inteiro, com o HUD (os Sóis na faixa)
  fluxParado: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(420); free(); GAME.run(40); shot('parada, sem Sóis');
    go(A, 'SN'); runTo(A, 40); GAME.run(6); go(A, 'SD'); runTo(A, 40); GAME.run(10); shot('dois Sóis no HUD');
  `,
  // os Sóis: cada tipo de voo, a Convergência, a Supernova e a tacada
  fluxSois: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(520); go(A, 'SN'); for (let i = 0; i < 20; i++) at(A.x + 160, -150, 1.6); shot('Semente Estelar (voo)');
    [A, B] = reset(520); go(A, 'SD'); for (let i = 0; i < 40; i++) at(A.x + 140, -120, 1.6); shot('Poço de Luz');
    [A, B] = reset(520); go(A, 'SU'); for (let i = 0; i < 46; i++) at(A.x + 60, -330, 1.0); shot('Zênite parado no alto');
    [A, B] = reset(520); go(A, 'SN'); runTo(A, 60); GAME.run(20); A.flxK = A.flxK.map((k, b) => A.flxOn[b] ? FLX_K_COLD : k); for (let i = 0; i < 14; i++) at(A.x + 260, -80, 1.6); shot('Sol frio (brasa)');
    [A, B] = reset(520); go(A, 'SN'); runTo(A, 60); A.flxK = A.flxK.map((k, b) => A.flxOn[b] ? FLX_K_REFL : k); for (let i = 0; i < 6; i++) at(A.x + 260, -110, 1.6); shot('Sol refletido (carmim)');
    [A, B] = reset(600); B.x = 420; go(A, 'SN'); runTo(A, 60); GAME.run(4); go(A, 'SD'); runTo(A, 60); for (let i = 0; i < 4; i++) at(A.x + 160, -150, 1.2); shot('dois Sóis antes da Convergência');
    go(A, 'SB'); for (let i = 0; i < 12; i++) at(A.x + 160, -150, 1.2); shot('Convergência');
    let k = 0; while (!GAME.G.M.projectiles.some(P => P.type === 'flxNova') && k++ < 80) at(A.x + 160, -150, 1.2);
    for (let i = 0; i < 4; i++) at(A.x + 160, -150, 1.2); shot('Supernova');
    for (let i = 0; i < 18; i++) at(A.x + 160, -150, 1.2); shot('Supernova (depois)');
  `,
  // a tacada: um Sol parado na frente dela, o Chute do Horizonte o rebate
  // a tacada (o efeito, com o Sol Branco já lançado na velocidade da tacada) e o voo dele até o rival
  fluxTacada: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(700); go(A, 'K'); while (A.mf < 7) GAME.run(1);
    const x = A.x + 90, y = -100;
    flxLaunch(GAME.G.M, A, FLX_K_WHITE, x, y, 1100, -120); FXP.events.flxBat({ px: x, py: y, dir: 1, kind: FLX_K_WHITE, slot: 0 }, GAME.G);
    for (let i = 0; i < 3; i++) at(A.x + 160, -120, 1.5); shot('tacada (o clique)');
    for (let i = 0; i < 6; i++) at(A.x + 300, -120, 1.1); shot('Sol Branco em voo');
    for (let i = 0; i < 8; i++) at(B.x - 60, -120, 1.1); shot('Sol Branco no rival');
  `,
  // o supremo: do chamado ao espelho fechado
  fluxSupremo: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(220); A.meter = 100; free();
    GAME.run(1, IN.SUPER); GAME.run(14); shot('supremo: o chamado');
    let k = 0; while (!GAME.G.M.cine && k++ < 120) GAME.run(1);
    // a câmera da cena (Present.camera só roda no laço de tempo real; aqui ela é chamada a cada quadro)
    for (const f of [20, 40, 70, 100, 128, 176, 214, 236, 246, 262, 296]) { while (GAME.G.M.cine && GAME.G.M.cine.f < f) { Supreme.camera(GAME.G); GAME.run(1); } shot('cinemática ' + f); }
  `,
  // de perto no supremo: a Ikra saindo do espelho, as gêmeas e o eclipse (a câmera da cena é trocada só aqui)
  fluxSupremoPerto: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(220); A.meter = 100; free();
    let cam = null;
    GAME.run(1, IN.SUPER); let k = 0; while (!GAME.G.M.cine && k++ < 120) GAME.run(1);
    const to = f => { while (GAME.G.M.cine && GAME.G.M.cine.f < f) { Camera.over = Object.assign({ w: 1 }, cam()); GAME.run(1); } };
    cam = () => ({ x: FLX_XS.ix, y: -170, z: 2.0 }); to(38); shot('Ikra saindo do espelho');
    to(70); shot('Ikra (prata)'); cam = () => ({ x: FLX_XS.ax, y: -180, z: 2.0 }); to(84); shot('Flux molda o Sol');
    cam = () => ({ x: FLX_XS.cx, y: -300, z: 1.6 }); to(120); shot('feixe sobre o rival'); to(238); shot('eclipse');
  `,
  // as mãos de perto: aberta (o Sol), lâmina (palma da aurora), punho (o revés), as duas em lâmina na defesa
  fluxMaos: (foe = 'tide') => `${RESET(foe)}
    const hand = (A, z, n, f, bits = 0) => { for (let i = 0; i < n; i++) { const S = GAME.G.views[0].skel(1), h = S[f]; Camera.over = { x: h[0], y: h[1], z, w: 1 }; GAME.run(1, bits); } };
    let [A, B] = reset(460); hand(A, 3.4, 40, 'hF'); shot('aberta (o Sol na palma)');
    [A, B] = reset(460); go(A, 'L1'); hand(A, 3.4, 7, 'hF'); shot('lâmina (palma da aurora)');
    [A, B] = reset(460); go(A, 'L2'); hand(A, 3.4, 8, 'hB'); shot('punho (aro dourado)');
    [A, B] = reset(460); go(A, 'LB'); hand(A, 3.4, 10, 'hB'); shot('punho (revés)');
    [A, B] = reset(460); go(A, 'H'); hand(A, 3.0, 12, 'hF'); shot('aberta (coroa de plasma)');
    [A, B] = reset(140); GAME.run(1, IN.BLOCK, IN.HEAVY); hand(A, 3.0, 12, 'hF', IN.BLOCK); shot('lâmina (defesa)');
    // as quatro formas de muito perto (a guarda com as formas trocadas só nesta captura)
    const K0 = Object.assign({}, FLX_HAND_K);
    for (const [o, r, lb] of [['F', 'B', 'punho na frente, lâmina atrás'], ['B', 'F', 'lâmina na frente, punho atrás'], ['R', 'O', 'solta na frente, aberta atrás']]) {
      FLX_HAND_K.O = K0[o]; FLX_HAND_K.R = K0[r]; [A, B] = reset(460); hand(A, 6, 30, 'hF'); shot(lb + ' (frente)'); hand(A, 6, 1, 'hB'); shot(lb + ' (trás)');
    }
    Object.assign(FLX_HAND_K, K0);
  `,
  // a irmã do supremo: a Ikra (a vista dela de verdade, com as animações dela) em cada trecho do roteiro
  fluxIrma: (foe = 'tide', z = '1.7') => `${RESET(foe)}
    let [A, B] = reset(220); A.meter = 100; free();
    GAME.run(1, IN.SUPER); let k = 0; while (!GAME.G.M.cine && k++ < 120) GAME.run(1);
    const to = f => { while (GAME.G.M.cine && GAME.G.M.cine.f < f) { Camera.over = { x: FLX_XS.ix, y: -150, z: ${z}, w: 1 }; GAME.run(1); } };
    for (const f of [34, 44, 60, 72, 100, 116, 150, 176, 200, 226, 246, 268]) { to(f); shot('Ikra no quadro ' + f); }
  `,
  // motor 5.0: apanhando, defendendo, derrubada
  // o dash de frente: desliza com a palma do Sol à frente e volta à guarda sem chicotear as mãos
  fluxDash: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(700); free(); GAME.run(1, IN.RIGHT); GAME.run(2); GAME.run(1, IN.RIGHT);
    for (let i = 1; i <= 26; i++) { GAME.run(1); if ([2, 6, 10, 14, 18, 26].includes(i)) shot('dash ' + i + ' (' + A.st + ')'); }
  `,
  fluxMotor5: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(140); free(); GAME.run(1, 0, IN.HEAVY); GAME.run(18); shot('apanhando (pesado)');
    GAME.run(8); shot('apanhando (depois)');
    [A, B] = reset(140); GAME.run(1, IN.BLOCK, IN.HEAVY); for (let i = 0; i < 16; i++) GAME.run(1, IN.BLOCK, 0); shot('defendendo');
    [A, B] = reset(140); GAME.run(1, 0, IN.HEAVY | IN.DOWN); let k = 0; while (A.st !== 'down' && k++ < 60) GAME.run(1); GAME.run(3); shot('derrubada');
    while (A.st !== 'getup' && k++ < 120) GAME.run(1); GAME.run(8); shot('levantando');
  `,
  // três combos fluidos: Órbita Rasante (Sol de bilhar), Poente em Brasa (machado), Supernova de Bolso
  fluxCombos: (foe = 'tide', which = 'LCF,KCD,KCB') => `${RESET(foe)}
    const FIRST = { LC: [IN.LIGHT, 0], LCF: [IN.LIGHT, 'F'], LCD: [IN.LIGHT, IN.DOWN], LCU: [IN.LIGHT, IN.UP], LCB: [IN.LIGHT, 'B'], KC: [IN.KICK, 0], KCF: [IN.KICK, 'F'], KCD: [IN.KICK, IN.DOWN], KCU: [IN.KICK, IN.UP], KCB: [IN.KICK, 'B'] };
    for (const fin of '${which}'.split(',')) {
      let [A, B] = reset(100); free();
      const [bit, d] = FIRST[fin], C = CHARS.flux.moves;
      let t0 = -1;
      for (let i = 0; i < 240; i++) {
        const fwd = B.x >= A.x ? IN.RIGHT : IN.LEFT, back = fwd === IN.RIGHT ? IN.LEFT : IN.RIGHT;
        const dir = d === 'F' ? fwd : d === 'B' ? back : d;
        GAME.run(1, A.mv === fin ? 0 : dir | (i % 3 === 0 ? bit : 0));
        if (A.mv === fin && t0 < 0) t0 = i;
        if (t0 >= 0) { const k = i - t0; if ([6, 18, 30, 40, 52].includes(k)) shot(C[fin].name + ' ' + k); if (k > 54) break; }
      }
    }
  `,
  // o HUD da mecânica: três Sóis (um rebatido em branco, um frio), o selo do Ofuscado e o rótulo; e do lado direito
  fluxHud: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(700); free(); const M = GAME.G.M;
    flxLaunch(M, A, FLX_K_COLD, A.x + 120, -260, 0, 0, { bat: 1 }); flxLaunch(M, A, FLX_K_WHITE, A.x + 260, -200, 0, 0, { bat: 1 }); flxLaunch(M, A, FLX_K_SEED, A.x + 380, -140, 0, 0, { bat: 1 });
    A.flxDazeT = 120; GAME.run(6); HUD.ann.length = 0; shot('três Sóis e o Ofuscado');
    GAME.reset('${foe}', 'flux', 'acrecao'); const [P, Q] = GAME.G.M.fighters; P.x = -150; Q.x = 150; GAME.run(14);
    flxLaunch(GAME.G.M, Q, FLX_K_SEED, Q.x - 120, -200, 0, 0, { bat: 1 }); GAME.run(6); HUD.ann.length = 0; shot('lado direito: um Sol');
  `,
  // a 30% do tamanho no palco inteiro (claro: necrópole; escuro: lava): guarda, Coroa de Plasma, Semente e apanhando
  fluxPalco: (stage = 'necropole', foe = 'tide') => `${RESET(foe, stage)}
    let [A, B] = reset(360); free(); GAME.run(30); shot('guarda');
    [A, B] = reset(200); go(A, 'H'); GAME.run(13); shot('Coroa de Plasma');
    [A, B] = reset(520); go(A, 'SN'); GAME.run(24); shot('Semente Estelar');
    [A, B] = reset(140); GAME.run(1, 0, IN.HEAVY); GAME.run(16); shot('apanhando');
  `,
  // nocaute: o halo apaga e a chama do cabelo baixa
  fluxKo: (foe = 'tide') => `${RESET(foe)}
    let [A, B] = reset(140); A.hp = 20; A.x = 200; B.x = 340;
    GAME.run(1, 0, IN.HEAVY);
    for (let i = 0; i < 150; i++) { Camera.over = { x: A.x, y: -90, z: 1.5, w: 1 }; GAME.run(1); HUD.ann.length = 0; if (i % 18 === 0 && i >= 18) shot('nocaute ' + i); }
  `,
};
