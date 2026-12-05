// Capturas de Sanctum, o Mago Supremo dos Portais (motor 4.5; rival das capturas: tide; casa: santuario).
// node tools/shot.mjs sncVitrine / sncPortais / sncManto / sncX / sncXF / sncLuta /
// sncFilme:<golpe>:<quadros a-b-c>:<dist>:<zoom>:<darkhold 0|1> / sncFluido:<combo>:<quadros a-b-c>:<darkhold 0|1>
// O Darkhold de captura é só o estado (sncDarkT): os quadros de espera deixam o grimório abrir e a paleta virar.
const base = `
  const C = CHARS.sanctum.moves;
  const reset = (dist, b = 'tide', st = 'santuario') => { GAME.reset('sanctum', b, st); const [A, B] = GAME.G.M.fighters; A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1; GAME.run(14); HUD.ann.length = 0; return [A, B]; };
  const dark = (A) => { A.sncDarkT = 700; A.sncPriceT = 0; };
  const perto = (A, z = 1.8, n = 1, bits = 0, dx = 60, dy = 120) => { for (let i = 0; i < n; i++) { Camera.over = { x: A.x + A.face * dx, y: A.y - dy, z, w: 1 }; GAME.run(1, typeof bits === 'function' ? bits(i) : bits); } };
  const meio = (A, B, z = 1.3, n = 1, a = 0, b = 0) => { for (let i = 0; i < n; i++) { Camera.over = { x: (A.x + B.x) / 2, y: Math.min(A.y, B.y) * 0.6 - 130, z, w: 1 }; GAME.run(1, typeof a === 'function' ? a(i) : a, b); } };
  // anda quadro a quadro até o golpe chegar em cada quadro pedido (ou o tempo acabar)
  const filme = (A, B, id, quadros, z, nome) => {
    const want = quadros.slice(), seen = {};
    for (let i = 0; i < 240 && want.length; i++) {
      meio(A, B, z, 1);
      if (A.mv === id && want.includes(A.mf) && !seen[A.mf]) { seen[A.mf] = 1; want.splice(want.indexOf(A.mf), 1); shot((nome || id) + ' f' + A.mf); }
      if (A.mv !== id && i > 4 && !want.length) break;
    }
  };
`;
const INP = `{ L1: IN.LIGHT, L2: IN.LIGHT, H: IN.HEAVY, HF: IN.HEAVY | IN.RIGHT, HU: IN.HEAVY | IN.UP, HB: IN.HEAVY | IN.LEFT, HD: IN.HEAVY | IN.DOWN, K: IN.KICK, KF: IN.KICK | IN.RIGHT, KU: IN.KICK | IN.UP, KD: IN.KICK | IN.DOWN, KB: IN.KICK | IN.LEFT, SN: IN.SPECIAL, SF: IN.SPECIAL | IN.RIGHT, SD: IN.SPECIAL | IN.DOWN, SU: IN.SPECIAL | IN.UP, SB: IN.SPECIAL | IN.LEFT, X: IN.SUPER, LF: IN.LIGHT | IN.RIGHT, LU: IN.LIGHT | IN.UP, LD: IN.LIGHT | IN.DOWN, LB: IN.LIGHT | IN.LEFT }`;
const FIRST = `{ LC: ['L1', IN.LIGHT, 0], LCF: ['LF', IN.LIGHT, IN.RIGHT], LCD: ['LD', IN.LIGHT, IN.DOWN], LCU: ['LU', IN.LIGHT, IN.UP], LCB: ['LB', IN.LIGHT, IN.LEFT], KC: ['K', IN.KICK, 0], KCF: ['KF', IN.KICK, IN.RIGHT], KCD: ['KD', IN.KICK, IN.DOWN], KCU: ['KU', IN.KICK, IN.UP], KCB: ['KB', IN.KICK, IN.LEFT] }`;
const lista = (s, d) => JSON.stringify(String(s || d).split('-').map(Number));

export default {
  // a vitrine: a mandala na palma, as runas, o Darkhold aberto, a levitação e as cinco formas do sigilo
  sncVitrine: base + `
    let [A, B] = reset(520); perto(A, 2.0, 50); shot('guarda: mandala na palma e runas');
    perto(A, 2.0, 12, IN.RIGHT); shot('andando');
    [A, B] = reset(520); dark(A); perto(A, 2.0, 60); shot('Darkhold: grimório, runas e manto');
    A.meter = 80; perto(A, 2.0, 30); shot('Darkhold: marca de 65% pronta');
    [A, B] = reset(520); perto(A, 1.7, 1, IN.UP); perto(A, 1.7, 10, IN.UP); perto(A, 1.7, 16, IN.UP); shot('levitando (' + A.st + ')');
    [A, B] = reset(240); perto(A, 1.8, 1, IN.LIGHT); perto(A, 1.8, 5); shot('L1: palma de mandala');
    [A, B] = reset(260); perto(A, 1.8, 1, IN.LIGHT); perto(A, 1.8, 7); perto(A, 1.8, 1, IN.LIGHT); perto(A, 1.8, 6); shot('L2: leque de sigilo');
    [A, B] = reset(320); perto(A, 1.6, 1, IN.HEAVY, 90); perto(A, 1.6, 11, 0, 90); shot('H: chicote eldritch');
    [A, B] = reset(380); perto(A, 1.5, 1, IN.HEAVY | IN.RIGHT, 110); perto(A, 1.5, 12, 0, 110); shot('HF: lança astral (vórtice)');
  `,
  // de bem perto (use --scale 1): a mandala da palma em ouro e no Darkhold, o leque, o chicote, o escudo e o feixe
  sncPerto: base + `
    const mao = (A, z, n, bits = 0) => { for (let i = 0; i < n; i++) { const p = GAME.G.views[0].S && GAME.G.views[0].S.sigil; Camera.over = { x: p ? p[0] : A.x + 60, y: p ? p[1] : A.y - 120, z, w: 1 }; GAME.run(1, typeof bits === 'function' ? bits(i) : bits); } };
    let [A, B] = reset(520); mao(A, 4, 50); shot('palma: ouro');
    [A, B] = reset(520); dark(A); mao(A, 4, 50); shot('palma: Darkhold');
    [A, B] = reset(260); startMove(GAME.G.M, A, 'L2', 0); mao(A, 3.2, 6); shot('leque (L2 f6)');
    [A, B] = reset(320); mao(A, 2.4, 1, IN.HEAVY); mao(A, 2.4, 11); shot('chicote');
    [A, B] = reset(240); mao(A, 3, 1, IN.SPECIAL | IN.LEFT); mao(A, 3, 4); shot('escudo (SB f5)');
    [A, B] = reset(380); dark(A); mao(A, 2.2, 34); mao(A, 2.2, 1, IN.HEAVY | IN.RIGHT); mao(A, 2.2, 12); shot('feixe no Darkhold');
  `,
  // de bem perto (use --scale 1): o portal em ouro e no Darkhold, a centelha em voo, o Manto rebatendo e a aura do Darkhold
  sncPerto2: base + `
    const alvo = (x, y, z, n, a = 0) => { for (let i = 0; i < n; i++) { Camera.over = { x, y, z, w: 1 }; GAME.run(1, a); } };
    let [A, B] = reset(460); alvo(A.x + 100, -110, 1.2, 1, IN.SPECIAL | IN.DOWN); alvo(A.x + 100, -110, 1.2, 13);
    let p = A.sncPortals[0]; A.x -= 240; alvo(p.x, p.y, 3.2, 3); shot('portal abrindo (+3)'); alvo(p.x, p.y, 3.2, 6); shot('portal aberto');
    [A, B] = reset(460); dark(A); alvo(A.x, -110, 1.2, 34); alvo(A.x + 100, -110, 1.2, 1, IN.SPECIAL | IN.DOWN); alvo(A.x + 100, -110, 1.2, 20);
    p = A.sncPortals[0]; A.x -= 240; alvo(p.x, p.y, 3.2, 4); shot('portal no Darkhold');
    [A, B] = reset(700); alvo(A.x + 120, -110, 1.2, 1, IN.SPECIAL); alvo(A.x + 120, -110, 1.2, 13);
    const P = GAME.G.M.projectiles.find(q => q.type === 'sncBolt'); if (P) { alvo(P.x + 40, P.y, 3, 4); shot('centelha em voo'); }
    [A, B] = reset(300); const M = GAME.G.M; startMove(M, A, 'SB', 0); alvo(A.x + 60, -110, 2.2, 1); spawnProjectile(M, B, A, 'sncBolt', {});
    for (let i = 0; i < 10; i++) { alvo(A.x + 60, -110, 2.2, 1); if (Effects.list.some(fx => fx.type === 'sncWard')) break; }
    alvo(A.x + 60, -110, 2.2, 2); shot('Manto rebate (ward)'); alvo(A.x + 60, -110, 2.2, 4); shot('ward +4');
    [A, B] = reset(520); dark(A); alvo(A.x, -100, 2.4, 60); shot('aura do Darkhold');
    [A, B] = reset(800); Effects.spawn('sncWard', { x: A.x + 200, y: -120, dir: -1, life: 0.36 }); alvo(A.x + 200, -120, 2.6, 3); shot('ward sozinho +3'); alvo(A.x + 200, -120, 2.6, 6); shot('ward sozinho +9');
  `,
  // um golpe em filme, nos quadros pedidos: sncFilme:SN:4-9-11-13-17-24:380:1.3:0
  sncFilme: (id = 'SN', q = '4-8-11-14-18-24', dist = '300', z = '1.3', escuro = '0') => base + `
    const [A, B] = reset(${Number(dist)});
    A.meter = 100;
    if (${Number(escuro)}) { dark(A); meio(A, B, ${Number(z)}, 34); }
    const INPS = ${INP};
    if ('${id}'.startsWith('J')) { meio(A, B, ${Number(z)}, 2, IN.UP); meio(A, B, ${Number(z)}, 9); }
    meio(A, B, ${Number(z)}, 1, INPS['${id}'] !== undefined ? INPS['${id}'] : 0);
    if (A.mv !== '${id}') startMove(GAME.G.M, A, '${id}', 0);
    filme(A, B, '${id}', ${lista(q)}, ${Number(z)});
  `,
  // os portais em uso: o par do SD, a centelha que entra num portal e sai do outro e o golpe físico que atravessa
  sncPortais: (escuro = '0') => base + `
    let [A, B] = reset(460);
    if (${Number(escuro)}) { dark(A); meio(A, B, 1.1, 34); }
    meio(A, B, 1.1, 1, IN.SPECIAL | IN.DOWN); meio(A, B, 1.1, 13); shot('SD: o par abre');
    meio(A, B, 1.1, 16); shot('SD: o raio do portal B');
    meio(A, B, 1.1, 40); shot('o par aberto');
    meio(A, B, 1.1, 1, IN.SPECIAL); meio(A, B, 1.1, 13); shot('SN: a centelha sai');
    for (let i = 0; i < 30; i++) { meio(A, B, 1.1, 1); if (GAME.G.M.projectiles.some(P => P.type === 'sncBolt' && P.warped)) break; }
    shot('a centelha atravessou'); meio(A, B, 1.1, 3); shot('+3');
    meio(A, B, 1.1, 40);
    const p0 = A.sncPortals[0]; A.x = p0.x - 130; B.x = A.x + 320; A.face = 1; B.face = -1; meio(A, B, 1.1, 6);
    meio(A, B, 1.1, 1, IN.HEAVY); meio(A, B, 1.1, 11); shot('H atravessa o portal');
    meio(A, B, 1.1, 4); shot('+4');
    for (let i = 0; i < 4; i++) { meio(A, B, 1.1, 60); }
    meio(A, B, 1.1, 120); shot('fim da vida dos portais');
    let k = 0; while (A.sncPortals.length && k++ < 400) meio(A, B, 1.1, 1);
    shot('fecharam');
  `,
  // o Manto Protetor rebatendo uma centelha (disparada pelo rival)
  sncManto: (escuro = '0') => base + `
    let [A, B] = reset(300);
    if (${Number(escuro)}) { dark(A); meio(A, B, 1.5, 34); }
    const M = GAME.G.M;
    startMove(M, A, 'SB', 0);
    meio(A, B, 1.5, 1);
    spawnProjectile(M, B, A, 'sncBolt', {});
    for (let i = 0; i < 14; i++) { meio(A, B, 1.5, 1); if (i >= 1 && i % 2 === 1) shot('SB f' + A.mf + (M.projectiles.some(P => P.owner === 0) ? ' rebatida' : '')); }
    meio(A, B, 1.5, 6); shot('a centelha volta');
  `,
  // um combo fluido inteiro: sncFluido:LC:4-12-22-30
  sncFluido: (id = 'LC', q = '6-12-22-30', escuro = '0') => base + `
    const [first, bit, dir] = (${FIRST})['${id}'];
    const [A, B] = reset(110);
    if (${Number(escuro)}) { dark(A); meio(A, B, 1.25, 34); }
    const want = ${lista(q)}, seen = {};
    for (let i = 0; i < 200; i++) {
      meio(A, B, 1.25, 1, dir | (A.mv !== '${id}' && i % 3 === 0 ? bit : 0));
      if (A.mv === '${id}' && want.includes(A.mf) && !seen[A.mf]) { seen[A.mf] = 1; shot('${id} ' + C['${id}'].name + ' f' + A.mf); }
      if (A.mv === '${id}' && A.mf > Math.max(...want)) break;
    }
  `,
  // O Darkhold (X): a chamada, a abertura, a explosão e o modo aceso
  sncX: base + `
    let [A, B] = reset(260); A.meter = 100;
    const at = [2, 8, 18, 30, 37, 39, 41, 46, 58];
    const seen = {};
    meio(A, B, 1.4, 1, IN.SUPER);
    for (let i = 0; i < 160; i++) { meio(A, B, 1.4, 1); if (A.mv === 'X' && at.includes(A.mf) && !seen[A.mf]) { seen[A.mf] = 1; shot('X f' + A.mf); } if (A.mv !== 'X' && i > 70) break; }
    meio(A, B, 1.4, 20); shot('Darkhold aceso');
  `,
  // a seleção (o Puppet, sem M e sem F.ib) e o grimório: os dois desenham o Sanctum sem luta em volta
  sncSelecao: `
    GAME.screen('select', { mode: 'cpu' }); GAME.frames(30);
    SelectScreen.setTab('mergies'); SelectScreen.cursor[0] = ROSTER_ORDER.indexOf('sanctum'); GAME.frames(150); shot('seleção: Sanctum');
    GAME.frames(90); shot('seleção: Sanctum, depois');
    GAME.screen('moves', { char: 'sanctum' }); GAME.frames(40); shot('grimório');
    for (let i = 0; i < 6; i++) MoveListScreen.move(1);
    GAME.frames(60); shot('grimório: rolado');
    for (let i = 0; i < 14; i++) MoveListScreen.move(1);
    GAME.frames(60); shot('grimório: mais');
  `,
  // a Ruptura do Darkhold (XF): o selo e a cinemática em três atos
  sncXF: (q = '12-30-38-50-60-90-110-150-180-200-212-215-218-232-250') => base + `
    let [A, B] = reset(260); dark(A); meio(A, B, 1.2, 30); A.meter = 100; B.hp = B.hpMax = 3000;
    meio(A, B, 1.2, 1, IN.SUPER); meio(A, B, 1.2, 30); shot('XF: a chamada (f' + A.mf + ')');
    let k = 0; while (!GAME.G.M.cine && k++ < 120) GAME.run(1);
    Camera.over = null;
    const at = ${lista(q)}; let last = -1;
    for (let i = 0; i < 400; i++) { const c = GAME.G.M.cine; GAME.run(1); const c2 = GAME.G.M.cine; if (c2 && at.includes(c2.f) && c2.f !== last) { last = c2.f; shot('Ruptura ' + c2.f); } if (c && !c2) break; }
    GAME.run(20); shot('depois');
  `,
  // uma luta de verdade com a IA (a barra cheia leva ao Darkhold e à Ruptura)
  sncLuta: (seed = '7') => `
    GAME.start({ p1: 'sanctum', p2: 'tide', stage: 'santuario', cpu: ['aggressive', 'aggressive'], level: 8, skipIntro: true, seed: ${Number(seed)} });
    GAME.G.M.fighters[0].meter = 100;
    for (let k = 0; k < 6; k++) { GAME.frames(240); shot('luta t' + (k + 1)); }
  `,
};
