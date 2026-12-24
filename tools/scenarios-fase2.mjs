// Capturas da fase 2 (cordas, tirolesa e pêndulos: src/engine/cordas.js, modelos em tools/relevo/pecas/cordas.py):
// cada cenário com as Regras de palco, Iara contra o monge ou a Destiny; a corda agarrada e o peso golpeado à mão.
// node tools/shot.mjs fase2:conves out/fase2/conves.png --cols 3
const prelude = (stage, p2) => `
  GAME.start({ p1: 'tide', p2: '${p2}', stage: '${stage}', cpu: [null, null], skipIntro: true, seed: 7, fixtures: true });
  const M = GAME.G.M, [A, B] = M.fighters;
  GAME.run(30); HUD.ann.length = 0;
  M.propNextT = 1e9;
  A.hp = B.hp = 600;
  const el = (t, i = 0) => M.crdS.list.filter(e => e.type === t)[i];
  const until = (type, max = 240, a = 0) => { for (let i = 0; i < max; i++) { GAME.run(1, a); if (M.events.some(e => e.type === type)) return true; } return false; };
  const put = (ax, bx) => { A.x = ax; B.x = bx; A.y = B.y = 0; A.st = B.st = 'idle'; A.vx = B.vx = 0; GAME.run(24); };
  // pula até a corda: no ar com as mãos nela, segurando ↑
  const hang = (e, d) => { A.x = e.ax; A.y = e.ay + d + crdHand(A); A.st = 'air'; A.anim = 'fall'; A.vx = A.vy = 0; GAME.run(1, IN.UP); };
  const swing = n => GAME.run(n, () => (M.crdS.list.find(e => e.holder === 0).w >= 0 ? IN.RIGHT : IN.LEFT));
  const throwAt = (x, y, vx = 300) => { M.props.push(Object.assign(prpSpawnOne(M, x, 0), { thrownBy: 0, y, vx, vy: 0 })); };
  const strike = (p, dir = 1) => { const [bx, by] = crdBob(p); throwAt(bx - dir * 30, by, dir * 300); };
`;
const rope = label => `
    const c = el('corda'); put(c.ax - 260, c.ax + 300);
    shot('${label} parado');
    hang(c, c.L - 60); GAME.run(8); shot('agarrou: pendurado');
    swing(70); shot('balançando (←/→)');
    for (let i = 0; i < 120 && !(c.w > 1 && Math.abs(c.th) < 0.25); i++) swing(1);
    GAME.run(1, IN.UP); GAME.run(9); shot('soltou com impulso');
`;
const pend = (label, dir = 1) => `
    const p = el('pendulo'), [bx] = crdBob(p);
    put(bx - ${dir} * 300, bx + ${dir} * 170); shot('${label} parado');
    strike(p, ${dir}); until('crdStrike', 10); GAME.run(6); shot('golpe no peso');
    until('crdSwingHit', 120); GAME.run(2); shot('o peso acerta quem está no arco');
`;
const zip = label => `
    const z = el('tirolesa'), [cx, cy] = crdCable(z, 0.12);
    put(cx - z.dir * 40, cx + z.dir * 760);
    shot('${label}');
    A.x = cx; A.y = cy + CRD_TIROLESA.grip + crdHand(A); A.st = 'air'; A.anim = 'fall'; A.vx = A.vy = 0; GAME.run(1, IN.UP);
    GAME.run(10); shot('na tirolesa');
    GAME.run(28); shot('descendo');
    B.x = A.x + z.dir * 150; GAME.run(2); GAME.run(1, IN.KICK); GAME.run(10); shot('chute na descida: empurrão dobrado');
`;
const byStage = {
  conves: rope('cordame') + pend('âncora'),
  bambuzal: rope('cipó'),
  fundicao: rope('corrente do guindaste') + pend('gancho', -1),
  temple: pend('sino'),
  abismo: `
    const c = el('corda'); put(c.ax - 260, c.ax + 300);
    hang(c, c.L - 60); GAME.run(8); shot('corda do abismo');
    swing(80); shot('balançando');
    until('crdSnap', 200, () => (c.w >= 0 ? IN.RIGHT : IN.LEFT)); GAME.run(6); shot('a corda rompe');
  `,
  mercado: zip('varal-tirolesa'),
  telhados: zip('cabo entre os beirais'),
};
const RIVAL = { conves: 'destiny', temple: 'destiny', abismo: 'destiny' };
export default {
  fase2: (stage = 'conves') => prelude(stage, RIVAL[stage] || 'monk') + (byStage[stage] || ''),
};
