// Capturas da fase 3: obstáculos sólidos e paredes com efeito (src/engine/obstaculos.js, modelos em
// tools/relevo/pecas/obstaculos.py). Cada cenário com as Regras de palco, Iara contra o monge ou a Destiny, o estado
// disparado pelas funções da própria simulação (obsStrike, obsColumnWear) ou pelo quique de verdade na parede.
// node tools/shot.mjs fase3:beco out/fase3/beco.png --cols 3
const prelude = (stage, p2) => `
  GAME.start({ p1: 'tide', p2: '${p2}', stage: '${stage}', cpu: [null, null], skipIntro: true, seed: 7, fixtures: true });
  const M = GAME.G.M, [A, B] = M.fighters;
  GAME.run(30); HUD.ann.length = 0;
  M.propNextT = 1e9;
  A.hp = B.hp = 600;
  const ob = (t, i = 0) => M.obsS.list.filter(f => f.type === t)[i];
  const put = (ax, bx) => { A.x = ax; B.x = bx; A.y = B.y = 0; A.st = B.st = 'idle'; A.vx = B.vx = 0; A.mv = B.mv = null; GAME.run(24); };
  const strike = (f, n = 1) => { for (let i = 0; i < n; i++) { obsStrike(M, f, 0, 'golpe'); GAME.run(8); } };
  // arremessa F contra a parede do lado s (quique de verdade da simulação)
  const fling = (F, s, v = 1100) => {
    // os dois já perto da parede antes (a câmera chega lá), depois o arremesso
    const O = M.fighters[1 - F.slot]; O.x = s * 560; O.y = 0; O.vx = 0; O.st = 'idle';
    F.x = s * 800; F.y = 0; F.vx = 0; F.st = 'idle'; GAME.run(45);
    F.x = s * 880; F.y = -200; F.st = 'juggle'; F.vx = s * v; F.vy = -60; F.wb = true; F.wbUsed = false; F.stunT = 80; F.mv = null;
    for (let i = 0; i < 12; i++) { GAME.run(1); if (M.events.some(e => e.type === 'wallBounce' && e.slot === F.slot)) break; }
  };
  const fall = (f, dir) => { f.hits = f.need - 1; f.st = 1; f.t = 0; f.dir = dir; f.n++; };
`;
const barricade = `
    const b = ob('barricada'); put(b.cx - 240, b.cx + 200); shot('barricada inteira');
    strike(b, 1); GAME.run(4); shot('rachada (1 golpe)');
    strike(b, 2); GAME.run(10); shot('quebrada: destroços e o item');
`;
const column = `
    const c = ob('coluna'); put(c.cx - 260, c.cx + 200); shot('coluna de pé');
    c.hits = c.crack; GAME.run(2); shot('rachada');
    fall(c, 1); GAME.run(22); shot('tombando');
    GAME.run(40); shot('caída');
`;
const byStage = {
  beco: barricade + `
    put(400 - 500, 0); fling(B, 1); GAME.run(2); shot('cerca elétrica: choque');
  `,
  mercado: barricade + `
    put(-200, 200); M.obsS.wall[1].bounces = 2; M.obsS.wall[1].st = 1; fling(B, 1); GAME.run(3); shot('biombo de papel rasgando');
    M.obsS.wall[1].bounces = 4; M.obsS.wall[1].st = 2; fling(B, 1); GAME.run(8); shot('rasgado: não devolve');
  `,
  quebramar: barricade + `
    M.obsS.list.length = 0; put(-200, 300); M.obsS.wall[0].rail = 0; GAME.run(2); shot('parapeito vencido');
    fling(A, -1); GAME.run(4); shot('ring out: o mar leva');
    GAME.run(40); shot('volta caindo no cais');
  `,
  necropole: column,
  santuario: column,
  temple: column + `
    const w = ob('muro'); put(w.cx - 200, w.cx + 180); shot('mureta no lago congelado');
  `,
  recife: `
    const w = ob('muro'); put(w.cx - 220, w.cx + 200); shot('rocha baixa do recife');
  `,
  bambuzal: `
    put(-200, 200); fling(B, 1); GAME.run(3); shot('cerca de bambu elástica: quique forte');
    GAME.run(14); shot('volta alto');
  `,
  lava: `
    put(-200, 200); fling(B, 1); GAME.run(3); shot('parede em brasa: queima');
  `,
  storm: `
    put(-200, 200); fling(B, 1); GAME.run(3); shot('cerca elétrica da tempestade');
  `,
  telhados: `
    put(-200, 200); fling(A, -1); GAME.run(4); shot('biombo do pavilhão');
    M.obsS.wall[1].rail = 0; fling(B, 1); GAME.run(5); shot('beiral vencido: cai do telhado');
    GAME.run(30); shot('volta pela beirada');
  `,
};
const RIVAL = { storm: 'destiny', temple: 'destiny', santuario: 'destiny', lava: 'destiny' };
export default {
  // fase3:<id>-2d: a reserva 2D (o Relevo 3D desligado)
  fase3: (id = 'beco') => {
    const flat = id.endsWith('-2d'), stage = flat ? id.slice(0, -3) : id;
    return (flat ? 'if (typeof Settings !== "undefined") Settings.data.relevo = false;\n' : '') + prelude(stage, RIVAL[stage] || 'monk') + (byStage[stage] || '');
  },
};
