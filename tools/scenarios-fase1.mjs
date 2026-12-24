// Capturas da fase 1 dos elementos fixos novos (src/engine/fixos-novos.js, modelos em tools/relevo/pecas/fixos.py):
// cada cenário com as Regras de palco, Iara contra o monge ou a Destiny, o elemento disparado à mão.
// node tools/shot.mjs fase1:storm out/fase1/storm.png --cols 3
const prelude = (stage, p2) => `
  GAME.start({ p1: 'tide', p2: '${p2}', stage: '${stage}', cpu: [null, null], skipIntro: true, seed: 7, fixtures: true });
  const M = GAME.G.M, [A, B] = M.fighters;
  GAME.run(30); HUD.ann.length = 0;
  M.propNextT = 1e9;
  A.hp = B.hp = 600;
  const fx = (t, i = 0) => M.fixS.list.filter(f => f.type === t)[i];
  const throwAt = (x, y) => { M.props.push(Object.assign(prpSpawnOne(M, x, 0), { thrownBy: 0, y, vx: 0, vy: 0 })); };
  const until = (type, max = 240) => { for (let i = 0; i < max; i++) { GAME.run(1); if (M.events.some(e => e.type === type)) return true; } return false; };
  const put = (ax, bx) => { A.x = ax; B.x = bx; A.y = B.y = 0; A.st = B.st = 'idle'; A.vx = B.vx = 0; GAME.run(24); };
`;
const byStage = {
  storm: `
    const r = fx('raio'); put(r.cx - 320, r.cx + 40);
    shot('para-raios parado');
    r.next = r.t + r.warn + 30; until('fixBoltWarn'); GAME.run(70); shot('aviso: anel e brilho na ponta');
    until('fixBolt'); GAME.run(1); shot('raio cai');
    const v = fx('vento'); put(v.at - 500, v.at - 260);
    v.next = v.t + v.warn + 4; until('fixGust'); GAME.run(40); shot('rajada: a biruta enche');
  `,
  conves: `
    const c = fx('canhao'); put(c.cx - 560, c.cx - 260);
    shot('canhão parado');
    throwAt(c.cx, -90); until('fixCannonLit', 30); GAME.run(20); shot('pavio aceso');
    until('fixCannonFire', 80); GAME.run(5); shot('tiro: recuo e bala');
  `,
  abismo: `
    const p = fx('portal'); put(p.cx + 120, p.cx + 380); shot('fenda do portal');
    const e = fx('espelho'); put(e.cx - 260, e.cx + 160); shot('cristal refletor');
  `,
  acrecao: `
    const p = fx('portal'); put(p.cx + 120, p.cx + 380); shot('anel do portal');
    const g = fx('gravidade'); put(g.x0 - 120, (g.x0 + g.x1) / 2); B.st = 'air'; B.y = -2; B.vy = -1100; GAME.run(30); shot('gravidade baixa: pulo alto');
  `,
  lunar: `
    const g = fx('gravidade'); put(g.x0 - 160, (g.x0 + g.x1) / 2); shot('pilares de gravidade');
    B.st = 'air'; B.y = -2; B.vy = -1100; GAME.run(34); shot('flutuando');
  `,
  lux: `
    const e = fx('espelho'); put(e.cx - 240, e.cx + 200); shot('espelho de pé');
    const l = fx('alavanca'); put(l.cx - 300, l.cx - 120); shot('alavanca');
    throwAt(l.cx, -80); until('fixLever', 30); GAME.run(12); shot('alavanca puxada: o lustre cai');
  `,
  santuario: `
    const e = fx('espelho'); put(e.cx - 260, e.cx - 80); shot('espelho do santuário');
    e.cracks = 2; GAME.run(2); shot('espelho rachado');
  `,
  necropole: `
    const s = fx('areia'); put(s.x0 - 200, s.cx); shot('areia movediça');
    GAME.run(90); shot('afundando');
  `,
  temple: `
    const g = fx('gelo'); put(g.x0 + 40, g.x1 - 60); shot('lago congelado');
  `,
  fundicao: `
    const b = fx('esteira'); put(b.cx - 60, b.cx + 260); shot('esteira e motor');
    const l = fx('alavanca'); put(l.cx - 260, l.cx + 160); shot('alavanca do vapor');
  `,
  quebramar: `
    const c = fx('comporta'), l = fx('alavanca'); put(c.cx - 200, c.cx + 40); shot('comporta');
    throwAt(l.cx, -80); until('fixLever', 30); GAME.run(30); shot('aviso: bolhas');
    until('fixGateBlast', 60); GAME.run(6); shot('jato');
  `,
};
const RIVAL = { storm: 'destiny', lux: 'destiny', temple: 'destiny', abismo: 'destiny' };
export default {
  fase1: (stage = 'storm') => prelude(stage, RIVAL[stage] || 'monk') + (byStage[stage] || ''),
};
