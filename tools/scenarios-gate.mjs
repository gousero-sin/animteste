// Capturas do Mestre dos Portais (versão final): node tools/shot.mjs gate / gateEsp / gateX / gatePerto / gateClaro /
// gateQueda / gateLutas / gateFluido:<combo>:<passo> (de perto também vitrine:gate, cordas:gate, motor45:gate:storm).
const base = `
  const C = CHARS.gate.moves;
  const reset = (dist, b = 'storm', st = 'temple') => { GAME.reset('gate', b, st); const [A, B] = GAME.G.M.fighters; A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1; GAME.run(14); HUD.ann.length = 0; return [A, B]; };
  // abre uma porta já quente onde a captura quer
  const porta = (A, surf, x, n = 0) => prtOpenDoor(GAME.G.M, A, surf, x, n, { warm: 0, force: true });
  // joga um corpo no ar, atordoado, com a velocidade dada
  const voa = (B, x, y, vx, vy) => { B.st = 'juggle'; B.sf = 0; B.anim = 'airHit'; B.stunT = 300; B.mv = null; B.juggle = 0; B.grav = 1; B.x = x; B.y = y; B.vx = vx; B.vy = vy; B.prtCD = 0; B.prtLoops = 0; };
  const perto = (x, y, z, n = 1, bits = 0) => { for (let i = 0; i < n; i++) { Camera.over = { x, y, z, w: 1 }; GAME.run(1, bits); } };
`;
const FIRST = `{ LC: ['L1', IN.LIGHT, 0], LCF: ['LF', IN.LIGHT, IN.RIGHT], LCD: ['LD', IN.LIGHT, IN.DOWN], LCU: ['LU', IN.LIGHT, IN.UP], LCB: ['LB', IN.LIGHT, IN.LEFT], KC: ['K', IN.KICK, 0], KCF: ['KF', IN.KICK, IN.RIGHT], KCD: ['KD', IN.KICK, IN.DOWN], KCU: ['KU', IN.KICK, IN.UP], KCB: ['KB', IN.KICK, IN.LEFT] }`;

export default {
  // a mecânica: as portas, a travessia, a queda sem fim, o Momento e a Rebatida
  gate: base + `
    let [A, B] = reset(360);
    GAME.run(30); shot('guarda: a Chave-Mestra no ombro');
    GAME.run(1, IN.SPECIAL); GAME.run(9); shot('Chave Lançada');
    GAME.run(16); shot('cravou: porta sem par');
    [A, B] = reset(300); GAME.run(1, IN.SPECIAL | IN.DOWN); GAME.run(14); shot('Alçapão (↓ especial)');
    GAME.run(1, IN.SPECIAL | IN.LEFT); GAME.run(20); shot('Porta de Pé: o par abre (Dia e Noite)');
    [A, B] = reset(300); porta(A, 'floor', B.x); porta(A, 'ceil', B.x); GAME.run(6); voa(B, B.x, -200, 0, 600);
    perto((A.x + B.x) / 2, -190, 0.8, 8); shot('queda sem fim: alçapão e escotilha');
    perto((A.x + B.x) / 2, -190, 0.8, 12); shot('de novo (Momento ' + Math.round(B.prtV) + ')');
    perto((A.x + B.x) / 2, -190, 0.8, 14); shot('mais rápido (Momento ' + Math.round(B.prtV) + ')');
    // o canhão: espera a travessia (prtLoops) e mostra o rival saindo pela parede
    // (perto da parede: a saída fica dentro da distância da câmera, senão a porta tranca)
    [A, B] = reset(300); A.x = prtWallX() - 480; B.x = prtWallX() - 260; GAME.run(2); porta(A, 'floor', B.x); porta(A, 'wall', 1); GAME.run(6); voa(B, B.x, -120, 0, 900);
    for (let i = 0; i < 60 && !(B.prtLoops >= 1); i++) GAME.run(1);
    GAME.run(3); shot('canhão: saiu pela parede (' + Math.round(B.vx) + ', Momento ' + Math.round(B.prtV) + ')');
    // a Rebatida por evento: depois da primeira travessia com Momento acima de 1200, o HU sai quando o rival desce
    // abaixo de um limiar; o limiar varre até a pancada cobrar o Momento (a simulação é determinística)
    let reb = 0;
    for (let t = 0; t < 30 && !reb; t++) {
      [A, B] = reset(260); porta(A, 'floor', B.x); porta(A, 'ceil', B.x); A.x = B.x - 110; GAME.run(6); voa(B, B.x, -220, 0, 400);
      let pressed = 0, hp0 = B.hp, mom = 0;
      for (let i = 0; i < 200 && !reb; i++) {
        const go = !pressed && B.prtLoops >= 1 && B.prtV > 1200 && B.vy > 0 && B.y > -470 + t * 12;
        if (!pressed) mom = B.prtV;
        GAME.run(1, go ? IN.HEAVY | IN.UP : 0); if (go) pressed = 1;
        if (pressed && B.hp < hp0) {
          if (B.prtV === 0 && mom > 700) { reb = 1; GAME.run(1); shot('Rebatida: Momento ' + Math.round(mom) + ' cobrado (+' + (prtHudBat[0] ? prtHudBat[0].bonus : '?') + ')'); }
          break;
        }
        if (pressed && A.mv !== 'HU') break;
      }
    }
    if (!reb) shot('Rebatida: não conectou');
    GAME.run(8); shot('Rebatida: o rival vai na parede (' + Math.round(B.vx) + ')');
    [A, B] = reset(300); porta(A, 'floor', B.x); GAME.run(50); shot('rival parado em cima: tranca');
    [A, B] = reset(300); porta(A, 'stand', 40, -1); porta(A, 'floor', -200); GAME.run(20); B.x = 80; GAME.run(1, 0, IN.LIGHT); GAME.run(5); shot('arrombar: golpe na fechadura');
  `,
  // especiais, aéreos e as saídas de porta
  gateEsp: base + `
    let A, B;
    const esp = (bits, n, nome, dist = 300) => { [A, B] = reset(dist); GAME.run(1, bits); GAME.run(n); shot(nome); };
    esp(IN.SPECIAL, 11, C.SN.name);
    esp(IN.SPECIAL | IN.RIGHT, 12, C.SF.name + ' (sem porta: aríete)', 260);
    esp(IN.SPECIAL | IN.DOWN, 11, C.SD.name, 200);
    esp(IN.SPECIAL | IN.UP, 8, C.SU.name, 140);
    esp(IN.SPECIAL | IN.LEFT, 10, C.SB.name, 200);
    esp(IN.HEAVY | IN.DOWN, 12, C.HD.name, 150);
    esp(IN.HEAVY | IN.LEFT, 14, C.HB.name, 150);
    [A, B] = reset(260); GAME.run(1, IN.UP | IN.RIGHT); GAME.run(10); GAME.run(1, IN.SPECIAL); GAME.run(10); shot('no ar: ' + C.JS.name);
    [A, B] = reset(420); porta(A, 'floor', A.x + 140); porta(A, 'stand', B.x - 120, 1); GAME.run(4); GAME.run(1, IN.SPECIAL | IN.RIGHT);
    for (let i = 0; i < 40 && A.mv !== 'SF_out'; i++) GAME.run(1);
    GAME.run(4); shot('Mergulho na Porta: a saída vista (' + A.mv + ' ' + A.mf + ')');
    GAME.run(8); shot('saída: a pancada');
    [A, B] = reset(360); porta(A, 'floor', A.x + 60); porta(A, 'ceil', B.x - 60); GAME.run(4); GAME.run(1, IN.UP | IN.RIGHT); GAME.run(8); GAME.run(1, IN.SPECIAL | IN.DOWN);
    for (let i = 0; i < 40 && A.mv !== 'JSD_out'; i++) GAME.run(1);
    GAME.run(5); shot('Pisar no Alçapão: sai da escotilha (' + A.mv + ')');
  `,
  // o supremo (gateX:<rival> troca o rival; padrão storm)
  gateX: (rival = 'storm') => base + `
    let [A, B] = reset(220, CHARS['${rival}'] ? '${rival}' : 'storm'); A.meter = 100; GAME.run(20);
    GAME.run(1, IN.SUPER); GAME.run(14); shot('chama');
    for (let i = 0; i < 40; i++) { GAME.run(1); if (GAME.G.M.cine) break; }
    const G = GAME.G;
    const to = (f, nome) => { let k = 0; while (G.M.cine && G.M.cine.f < f && k++ < 400) { Supreme.camera(G); GAME.run(1); } Supreme.camera(G); shot(nome + ' ' + (G.M.cine ? G.M.cine.f : 'fim')); };
    to(8, 'a fechadura se fecha'); to(24, 'a fechadura'); to(40, 'o corredor e o primeiro alçapão'); to(75, 'o Porteiro sai da porta seguinte'); to(86, 'primeira rebatida');
    to(116, 'segunda (Noite)'); to(146, 'terceira'); to(176, 'quarta'); to(206, 'quinta'); to(228, 'as portas batem em cascata');
    to(250, 'sai da última escotilha'); to(261, 'CLAC'); to(280, 'a porta fechada com luz por baixo'); to(298, 'fim');
    GAME.run(30); shot('depois: ' + B.hp + ' de vida');
  `,
  // de perto: o quepe, a máscara, a libré, as caudas e a chave
  gatePerto: base + `
    let [A] = reset(380);
    perto(A.x, -165, 2.1, 50); shot('guarda: quepe, máscara e a fechadura acesa');
    perto(A.x + 20, -150, 1.9, 14, IN.RIGHT); shot('andando: passo de porteiro');
    [A] = reset(200); perto(A.x + 40, -110, 2.0, 1, IN.HEAVY); perto(A.x + 40, -110, 2.0, 12); shot('Arrombo');
    [A] = reset(200); perto(A.x + 30, -140, 1.8, 1, IN.HEAVY | IN.UP); perto(A.x + 30, -140, 1.8, 11); shot('Rebatida');
    [A] = reset(380); perto(A.x, -230, 1.4, 1, IN.UP); perto(A.x, -360, 1.4, 22); shot('no topo do pulo: o fraque abre em tesoura');
    [A] = reset(300); porta(A, 'stand', -60, 1); porta(A, 'floor', 120); perto(30, -110, 1.6, 30); shot('as portas de perto: Dia e Noite');
  `,
  // a vitrine genérica (vitrine:gate) mira em y - 105 com zoom 2.3: mostra de -218 a +8 e o HUD cobre até ~-193, e o
  // quepe dele chega a ~-218 (cabeça em -170, como a Destiny e o Samael). Aqui o mesmo plano, com folga para o quepe.
  gateVitrine: base + `
    const near = (A, z = 1.85, n = 1, bits = 0) => { for (let i = 0; i < n; i++) { Camera.over = { x: A.x + A.face * 50, y: A.y - 112, z, w: 1 }; GAME.run(1, bits); } };
    let [A] = reset(380, 'storm', 'lava'); near(A, 1.85, 40); shot('guarda: o quepe inteiro');
    near(A, 1.85, 10, IN.RIGHT); shot('andando');
    [A] = reset(200, 'storm', 'lava'); near(A, 1.85, 1, IN.LIGHT); near(A, 1.85, 6); shot(C.L1.name);
    [A] = reset(200, 'storm', 'lava'); near(A, 1.85, 1, IN.HEAVY); near(A, 1.85, 15); shot(C.H.name);
  `,
  // o fraque de perto: as duas caudas paradas, andando, correndo, subindo, no topo, caindo e na tesoura (JK)
  gateCauda: base + `
    let [A] = reset(500);
    perto(A.x - 20, -100, 2.2, 40); shot('guarda: as caudas por fora das pernas');
    perto(A.x - 20, -100, 2.0, 16, IN.RIGHT); shot('andando');
    [A] = reset(500); GAME.run(1, IN.RIGHT); GAME.run(3); GAME.run(1, IN.RIGHT); for (let i = 0; i < 14; i++) perto(A.x - 30, -100, 1.8, 1, IN.RIGHT); shot('correndo');
    [A] = reset(500); perto(A.x, -150, 1.6, 1, IN.UP); for (let i = 0; i < 8; i++) perto(A.x - 10, A.y - 100, 1.8, 1); shot('subindo ' + Math.round(A.vy));
    for (let i = 0; i < 12; i++) perto(A.x - 10, A.y - 100, 1.8, 1); shot('topo ' + Math.round(A.vy));
    for (let i = 0; i < 14; i++) perto(A.x - 10, A.y - 100, 1.8, 1); shot('caindo ' + Math.round(A.vy));
    [A] = reset(500); perto(A.x, -150, 1.6, 1, IN.UP); for (let i = 0; i < 10; i++) perto(A.x - 10, A.y - 100, 1.8, 1); perto(A.x, A.y - 100, 1.8, 1, IN.KICK);
    for (let i = 0; i < 8; i++) perto(A.x - 10, A.y - 100, 1.8, 1); shot('tesoura: ' + A.mv + ' ' + A.mf);
    [A] = reset(500); perto(A.x, -150, 1.6, 1, IN.UP); for (let i = 0; i < 12; i++) perto(A.x - 10, A.y - 100, 1.8, 1); perto(A.x, A.y - 100, 1.8, 1, IN.UP);
    for (let i = 0; i < 6; i++) perto(A.x - 10, A.y - 100, 1.8, 1); shot('pulo duplo: o fraque abre');
    [A] = reset(500); perto(A.x - 20, -100, 1.0, 40); shot('guarda a 50%');
  `,
  // fundo claro e pequeno (30%): o quepe, as caudas e o alçapão têm de ler
  gateClaro: base + `
    let [A, B] = reset(300, 'kane', 'temple');
    GAME.run(30); shot('guarda (templo)');
    porta(A, 'floor', 100); porta(A, 'stand', -260, 1); perto(0, -120, 0.42, 30); shot('30%: o alçapão e a porta de pé');
    [A, B] = reset(300, 'kane', 'necropole'); porta(A, 'floor', 100); porta(A, 'ceil', -40); GAME.run(30); shot('fundo escuro: alçapão e escotilha');
    // a 30%, lado a lado com o Constantino (sobretudo): o Porteiro lê pelo quepe alto e pelas duas caudas
    if (CHARS.constantino) { [A, B] = reset(240, 'constantino', 'temple'); perto(0, -110, 0.42, 30); shot('30%: ao lado do Constantino'); perto(0, -110, 0.42, 16, IN.RIGHT); shot('30%: andando'); }
  `,
  // a queda sem fim contra quem tem pano e corda (nenhum pano cruza a tela)
  gateQueda: base + `
    for (const b of ['tide', 'destiny', 'huli', 'alga', 'koi', 'kane']) {
      if (!CHARS[b]) continue;
      let [A, B] = reset(260, b); porta(A, 'floor', B.x); porta(A, 'ceil', B.x); GAME.run(4); voa(B, B.x, -200, 0, 700);
      for (let i = 0; i < 26; i++) perto(B.x, -190, 0.85, 1);
      shot('queda sem fim: ' + CHARS[b].name);
    }
  `,
  // luta de verdade com a IA
  gateLutas: `
    for (const b of ['tide', 'storm', 'kane', 'reaper']) {
      GAME.start({ p1: 'gate', p2: b, stage: 'temple', cpu: ['aggressive', 'chaotic'], skipIntro: true, seed: b.length * 7 + 3 });
      GAME.G.M.fighters[0].meter = 100;
      for (let k = 0; k < 2; k++) { GAME.frames(300); const A = GAME.G.M.fighters[0]; shot('gate x ' + b + ' t' + (k + 1) + ' · portas ' + A.prtDoor.length); }
    }
  `,
  // um combo fluido inteiro: gateFluido:LCF:4
  gateFluido: (want = 'LC', passo = '4') => base + `
    const FIRST = ${FIRST};
    const [first, bit, dir] = FIRST['${want}'];
    const [A, B] = reset(100);
    let seen = 0;
    for (let i = 0; i < 260; i++) {
      Camera.over = { x: (A.x + B.x) / 2, y: Math.min(-120, (A.y + B.y) / 2 - 120), z: 1.0, w: 1 };
      const fwd = B.x >= A.x ? IN.RIGHT : IN.LEFT, back = fwd === IN.RIGHT ? IN.LEFT : IN.RIGHT;
      const d = dir === IN.RIGHT ? fwd : dir === IN.LEFT ? back : dir;
      GAME.run(1, A.mv === '${want}' ? 0 : d | (i % 3 === 0 ? bit : 0));
      if (A.mv === '${want}' && A.mf % ${Number(passo)} === 0 && A.mf !== seen) { seen = A.mf; shot('${want} ' + A.mf + ' · ' + C['${want}'].name); }
      if (seen && A.mv !== '${want}') break;
    }
    GAME.run(8); shot('${want} depois');
  `,
};
