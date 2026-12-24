// Capturas da fase 4: usos novos dos itens, eventos de palco pelo relógio e clima (src/engine/itens-novos.js, modelos
// em tools/relevo/pecas/itens.py, sprites em assets/props/itens/). Cada cenário com itens + Regras de palco, Iara contra
// o monge ou a Destiny; o item vem da própria simulação (itnSpawnKind) e é pego e usado com os botões de verdade.
// node tools/shot.mjs fase4:mercado out/fase4/mercado.png --cols 3   (fase4:<id>:plano desliga o Relevo 3D)
const prelude = (stage, p2, flat) => `
  ${flat ? 'if (typeof Settings !== "undefined") Settings.data.relevo = false;' : ''}
  GAME.start({ p1: 'tide', p2: '${p2}', stage: '${stage}', cpu: [null, null], skipIntro: true, seed: 7, fixtures: true, items: true });
  const M = GAME.G.M, [A, B] = M.fighters, S = M.itnS;
  GAME.run(30); HUD.ann.length = 0;
  M.propNextT = 1e9;
  A.hp = B.hp = 700;
  const wait = ms => new Promise(r => setTimeout(r, ms));
  // sprites e modelos chegam por script: alguns quadros desenhados com espera entre eles
  const warm = async () => { for (let i = 0; i < 4; i++) { GAME.render(1); await wait(350); } };
  const put = (ax, bx) => { A.x = ax; B.x = bx; A.y = B.y = 0; A.st = B.st = 'idle'; A.vx = B.vx = 0; A.mv = B.mv = null; GAME.run(20); };
  const clear = () => { M.props = []; for (const k of [0, 1]) { M.itm.act[k] = null; M.itm.cd[k] = 0; } };
  // o item aparece aos pés da Iara e ela pega (↓ + defesa)
  const give = kind => { clear(); const pr = itnSpawnKind(M, A.x + 16, kind); pr.age = 40; GAME.run(4); GAME.run(2, IN.DOWN | IN.BLOCK); GAME.run(20); return pr; };
  const until = (type, max = 240, a = 0) => { for (let i = 0; i < max; i++) { GAME.run(1, a); if (M.events.some(e => e.type === type)) return true; } return false; };
  await warm();
`;
const hook = (kind, label) => `
    put(-420, -60); give('${kind}'); await warm();
    shot('${label} na mão');
    GAME.run(1, IN.HEAVY); GAME.run(ITN_HOOK.a0 + 2); shot('${label}: a corrente sai');
    until('itnHook', 20); GAME.run(5); shot('pegou: puxão até a frente');
    put(-420, 0); B.y = -260; B.st = 'air'; GAME.run(1, IN.HEAVY | IN.UP); GAME.run(ITN_HOOK.a0 + 3); shot('↑ + Pesado: alcance alto');
`;
const net = `
    put(-420, 40); give('itnNet'); await warm(); shot('rede enrolada na mão');
    GAME.run(1, IN.HEAVY); GAME.run(ITN_NET.rel + 4); shot('rede aberta voando');
    until('itnNetCatch', 60); GAME.run(10); shot('preso na rede (aperte para soltar)');
`;
const ball = (kind, label) => `
    put(-300, 420); give('${kind}'); await warm(); shot('${label} na mão');
    GAME.run(1, IN.HEAVY); GAME.run(ITN_BALL.rel + 6); shot('${label} arremessado');
    until('itnBallBounce', 90); GAME.run(3); shot('quica na parede/chão sem quebrar');
    until('itnBallHit', 120); GAME.run(2); shot('acerta quem está no caminho');
`;
const byStage = {
  mercado: `
    put(-300, 200); give('itnUmbrella'); await warm(); shot('guarda-chuva de papel');
    A.y = -130; A.vy = 0; A.st = 'air'; A.anim = 'fall'; GAME.run(24, IN.UP); shot('planando (segura ↑ no ar)');
    GAME.run(1, IN.HEAVY); GAME.run(6); shot('Pesado no ar: mergulho');
    put(-300, 300); give('itnBao'); await warm(); B.x = 300; A.hp = 500;
    GAME.run(1, IN.HEAVY); GAME.run(30); shot('comendo o bao (lento, punível) ');
    GAME.run(40); clear(); A.hp = 200; B.hp = 700; put(80, 480);
    S.ev.next = S.t + 2; const ok = until('itnVendorToss', 30); GAME.run(14); shot('vendedor joga o bao para quem perde ');
    GAME.run(40); shot('o bao assenta atrás dele ');
  `,
  bambuzal: `
    put(-300, 200); give('itnSteamer'); await warm(); shot('vaporeira de bolinhos');
    S.cl.at = S.t + 2; GAME.run(4); GAME.run(150); shot('chuva forte chegando');
    GAME.run(180, IN.RIGHT); GAME.run(6); shot('chão liso: escorrega ao parar');
  `,
  temple: `
    put(-300, 200); await warm(); shot('neve começando');
    for (let i = 0; i < S.cl.cells.length; i++) if (S.cl.cells[i] >= 0) S.cl.cells[i] = Math.min(1, S.cl.cells[i] + 0.9);
    GAME.run(4); shot('neve funda onde ninguém pisou');
    GAME.run(60, IN.RIGHT); shot('passo curto na neve funda');
  `,
  conves: hook('itnCroque', 'croque') + net + `
    clear(); put(-200, 300); S.ev.xs = '120'; S.ev.next = S.t + 1; until('itnCrateWarn', 10); GAME.run(40); shot('aviso: a caixa vai cair');
    until('itnCrateDrop', 80); GAME.run(44); shot('caixa caindo do mastro');
    until('itnCrateLand', 60); GAME.run(4); shot('caixa no convés: solta o item');
  `,
  fundicao: hook('itnHook', 'gancho'),
  quebramar: net,
  beco: `
    put(-200, 160); give('itnSmoke'); await warm(); shot('bomba de fumaça');
    GAME.run(1, IN.HEAVY); GAME.run(ITN_SMOKE.rel + 8); shot('nuvem: a Iara some');
    GAME.run(40, IN.LEFT); shot('escondida (a IA perde o alvo)');
    clear(); put(-60, 260); S.ev.next = S.t + ITN_JANELA.warn + 2; until('itnWindowOpen', 60); GAME.run(20); shot('janela abre');
    until('itnWindowToss', 60); GAME.run(10); shot('item jogado da janela');
    S.cl.st = 1; S.cl.t = 0; S.cl.n++; GAME.run(30); shot('lampião quebrado: escuro');
  `,
  abismo: `
    put(-400, 0); await warm(); shot('lampião aceso');
    S.cl.st = 1; S.cl.t = 0; S.cl.n++; GAME.run(30); shot('lampião quebrado: escuro');
  `,
  lunar: ball('itnPumice', 'pedra-pomes'),
  recife: ball('itnCoconut', 'coco'),
};
const RIVAL = { conves: 'destiny', temple: 'destiny', abismo: 'destiny', lunar: 'destiny' };
export default {
  fase4: (stage = 'mercado', plano) => prelude(stage, RIVAL[stage] || 'monk', plano === 'plano') + (byStage[stage] || ''),
};
