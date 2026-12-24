// Capturas dos elementos fixos nos cenários novos do Bastidor (src/engine/fixos.js): cada zona disparada à mão.
// node tools/shot.mjs fixosNovos:fundicao out/fixos/fundicao.png --cols 4
const prelude = stage => `
  GAME.start({ p1: 'tide', p2: 'monk', stage: '${stage}', cpu: [null, null], skipIntro: true, seed: 7, items: true, fixtures: true });
  const M = GAME.G.M, [A, B] = M.fighters;
  GAME.run(30); HUD.ann.length = 0;
  M.propNextT = 1e9;
  A.hp = B.hp = 600;
  const fx = t => M.fixS.list.find(f => f.type === t);
  const throwAt = (x, y) => { M.props.push(Object.assign(prpSpawnOne(M, x, 0), { thrownBy: 0, y, vx: 0, vy: 0 })); };
  const until = (type, max = 120) => { for (let i = 0; i < max; i++) { GAME.run(1); if (M.events.some(e => e.type === type)) return true; } return false; };
  shot('${stage}: parado');
`;
const byStage = {
  mercado: `
    const f = fx('brasa'); B.x = f.cx; A.x = f.cx + 260;
    B.st = 'juggle'; B.y = -120; B.vy = 700; B.vx = 0; B.stunT = 30; until('fixBurn', 60);
    GAME.run(4); shot('fogareiro: queda em cima queima');
    const l = fx('liso'); A.x = l.cx - 90; B.x = l.cx; GAME.run(20);
    GAME.run(1, IN.HEAVY); GAME.run(14); shot('óleo: o golpe empurra mais longe');
    const s = fx('fonte'); A.x = s.cx - 200; B.x = -200; throwAt(s.cx, -100); until('fixRelease', 30); GAME.run(20); shot('barraca: solta a vara de bambu');
  `,
  telhados: `
    const g = fx('gongo'); A.x = g.cx + 120; B.x = g.cx + 30; B.st = 'juggle'; B.y = -150; B.vx = -700;
    GAME.run(2); GAME.run(6); shot('gongo: corpo arremessado toca e empurra');
    const s = fx('fonte'); A.x = s.cx - 200; B.x = -300; throwAt(s.cx, -100); until('fixRelease', 30); GAME.run(20); shot('mastro: solta o mastro de bandeira');
  `,
  bambuzal: `
    const l = fx('liso'); A.x = l.cx - 90; B.x = l.cx; GAME.run(20);
    GAME.run(1, IN.HEAVY); GAME.run(14); shot('poça: o golpe escorrega e espirra');
    const s = fx('fonte'); A.x = s.cx - 200; B.x = s.cx - 600; throwAt(s.cx, -100); until('fixRelease', 30); GAME.run(24); shot('colmo: o golpe corta e o colmo cai');
  `,
  fundicao: `
    const c = fx('cadinho'); A.x = c.cx - 300; B.x = c.cx - 500;
    throwAt(c.cx, -300); until('fixRattle', 20); GAME.run(30);
    throwAt(c.cx, -300); until('fixSpill', 40); GAME.run(40); shot('cadinho: tombou e derramou');
    B.x = c.cx - 60; B.y = 0; B.st = 'idle'; until('fixScald', 30); GAME.run(6); shot('metal derramado queima e faz pular');
    const v = M.fixS.list.filter(f => f.type === 'geiser')[0]; A.x = v.cx; B.x = v.cx - 400;
    for (let i = 0; i < 500 && !M.events.some(e => e.type === 'fixErupt' && e.x === v.cx); i++) { A.x = v.cx; GAME.run(1); }
    GAME.run(8); shot('vapor da grade: sopro sincronizado com a vista');
  `,
};
export default {
  fixosNovos: (stage = 'fundicao') => prelude(stage) + (byStage[stage] || ''),
};
