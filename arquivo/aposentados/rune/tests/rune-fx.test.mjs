import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const read = file => fs.readFileSync(new URL('../' + file, import.meta.url), 'utf8');
const runeUrl = new URL('../src/fx/rune.js', import.meta.url);
const source = [
  read('src/engine/math.js'),
  read('src/fx/effects.js'),
  read('src/fx/particles.js'),
  read('src/fx/presets.js'),
  `const PROJ = { runeBolt: {}, runeSeal: {}, runePillar: {}, runeSuper: {} };
   const Supreme = { extra: {} }, PROJ_SFX = {}, MVFX_SFX = {};
   const ScreenFX = { doFlash() {} }, Camera = { shake() {} };
   const Sound = { sfx() {} }, Decals = { crack() {} }, G = { M: { projectiles: [] } };
   const PX = { vis: 0 }, WALL_FACE = 1000;
   function runeMarks(M, attacker, target) {
     const mark = M.mockMarks && M.mockMarks[attacker + ':' + target];
     return mark && mark.round === M.round && M.frame < mark.until ? mark.count : 0;
   }`,
  fs.existsSync(runeUrl) ? fs.readFileSync(runeUrl, 'utf8') : '',
  `Particles.init(); ({ FXP, FXD, Effects, Particles, PROJ, Supreme, PROJ_SFX, MVFX_SFX, G })`,
].join('\n;\n');
const S = vm.runInNewContext(source, { console });

function makeCanvas() {
  const calls = [];
  const gradient = { addColorStop() {} };
  const ctx = new Proxy({}, {
    get(target, property) {
      if (property in target) return target[property];
      if (property === 'createRadialGradient' || property === 'createLinearGradient') {
        return (...args) => { calls.push([property, ...args]); return gradient; };
      }
      return (...args) => { calls.push([property, ...args]); };
    },
    set(target, property, value) { target[property] = value; return true; },
  });
  return { ctx, calls };
}

test('conjuração produz selo que acompanha a mão física', () => {
  S.Effects.clear();
  const F = { x: 10, y: 0, face: 1, slot: 0 };
  const view = { S: { hF: [47, -112], hip: [0, -70], R: { s: 1 } } };
  assert.equal(typeof S.FXP.moves.runeCast, 'function', 'conjuração deve ter efeito visual');
  S.FXP.moves.runeCast(F, view);
  const sigil = S.Effects.list.find(e => e.type === 'runeSigil');
  assert.ok(sigil && sigil.follow, 'selo deve permanecer ligado à mão');
  assert.deepEqual([...sigil.follow()], [47, -112]);
  view.S.hF = [90, -80];
  assert.deepEqual([...sigil.follow()], [90, -80]);
});

test('rastro de punho nasce na mão e não duplica no mesmo quadro', () => {
  S.Effects.clear();
  const F = { st: 'attack', mf: 6, anim: 'mv.L1', aseq: 1, slot: 0 };
  const view = { Sprev: { hip: [0, -70], hF: [20, -100] }, S: { hip: [2, -70], hF: [65, -100], R: { s: 1 } } };
  assert.equal(typeof S.FXP.moves['frame.rune'], 'function', 'golpes precisam de rastro');
  S.FXP.moves['frame.rune'](F, view);
  const sigil = S.Effects.list.find(e => e.type === 'runeSigil');
  assert.ok(sigil, 'movimento do punho deve produzir uma runa');
  assert.deepEqual([...sigil.p], [65, -100]);
  const count = S.Effects.list.length;
  S.FXP.moves['frame.rune'](F, view);
  assert.equal(S.Effects.list.length, count, 'um quadro simulado só emite uma vez');
});

test('deslocamento do corpo e teleporte não criam rastros de punho', () => {
  const F = { st: 'attack', mf: 6, anim: 'mv.L1', aseq: 1, slot: 0 };
  for (const S1 of [
    { hip: [30, -70], hF: [50, -100] },
    { hip: [2, -70], hF: [300, -100] },
  ]) {
    S.Effects.clear();
    const view = { Sprev: { hip: [0, -70], hF: [20, -100] }, S: S1 };
    assert.equal(typeof S.FXP.moves['frame.rune'], 'function');
    S.FXP.moves['frame.rune'](F, view);
    assert.equal(S.Effects.list.length, 0);
  }
});

test('impactos rúnicos geram efeitos em diferentes intensidades', () => {
  const counts = [];
  for (const name of ['runeHit', 'runeHitBig', 'runeHitHuge']) {
    S.Effects.clear();
    assert.equal(typeof S.FXP.hitTypes[name], 'function', `efeito ausente: ${name}`);
    S.FXP.hitTypes[name](20, -100, 1, 0, 40);
    const sigil = S.Effects.list.find(e => e.type === 'runeSigil');
    assert.ok(sigil, 'impacto rúnico deve inscrever um selo');
    assert.deepEqual([...sigil.p], [20, -100]);
    counts.push(sigil.r);
  }
  assert.ok(counts[0] < counts[1] && counts[1] < counts[2]);
});

for (const [mv, frame] of [['KC', 29], ['KCF', 27], ['KCD', 29], ['KCU', 27], ['KCB', 29]]) {
  test(`${mv}: descarga final acompanha o pé que acerta no quadro ${frame}`, () => {
    S.Effects.clear();
    const F = { st: 'attack', mv, mf: frame, lastMv: mv, face: 1 };
    const view = { S: { hF: [15, -130], fF: [95, -65], fB: [-20, -10] } };
    S.FXP.moves.runeFinish(F, view);
    for (const type of ['runeSigil', 'impact']) {
      const effect = S.Effects.list.find(e => e.type === type);
      assert.ok(effect, `${mv} deve produzir ${type}`);
      assert.deepEqual([...effect.p], [95, -65], `${type} deve acompanhar o pé dianteiro`);
    }
  });
}

test('descarga final de soco permanece ancorada à mão dianteira', () => {
  S.Effects.clear();
  const F = { st: 'attack', mv: 'H', mf: 14, lastMv: 'H', face: 1 };
  const view = { S: { hF: [15, -130], fF: [95, -65], fB: [-20, -10] } };
  S.FXP.moves.runeFinish(F, view);
  assert.deepEqual([...S.Effects.list.find(e => e.type === 'runeSigil').p], [15, -130]);
});

test('golpe aéreo encerrado no pouso conserva o membro do último ataque', () => {
  S.Effects.clear();
  const F = { st: 'land', mv: null, mf: 29, lastMv: 'KCD', face: 1 };
  const view = { S: { hF: [15, -130], fF: [95, -65], fB: [-20, -10] } };
  S.FXP.moves.runeFinish(F, view);
  assert.deepEqual([...S.Effects.list.find(e => e.type === 'runeSigil').p], [95, -65]);
});

test('impacto de pouso rúnico nasce no chão abaixo do lutador', () => {
  S.Effects.clear();
  const F = { st: 'land', x: 140, y: 0, face: -1, mv: null, lastMv: 'JHD' };
  const view = { S: { hF: [195, -80], fF: [160, -20] } };
  assert.equal(typeof S.FXP.moves.runeLand, 'function');
  S.FXP.moves.runeLand(F, view);
  const sigil = S.Effects.list.find(e => e.type === 'runeSigil');
  const impact = S.Effects.list.find(e => e.type === 'impact');
  assert.ok(sigil && impact, 'pouso deve produzir selo e impacto');
  assert.deepEqual([...sigil.p], [140, 0]);
  assert.deepEqual([...impact.p], [140, 0]);
  assert.ok(sigil.squash < 0.5, 'o selo deve acompanhar o plano do chão');
});

test('projéteis desenham a runa com coordenadas finitas sem efeitos duplicados', () => {
  for (const name of ['runeBolt', 'runeSeal', 'runePillar', 'runeSuper']) {
    const P = { id: 1, type: name, x: 50, y: -100, vx: 0, vy: 0, face: -1, t: 8, life: 45 };
    const snapshot = JSON.stringify(P);
    const { ctx, calls } = makeCanvas();
    S.Effects.clear();
    const n = S.Particles.n;
    assert.equal(typeof S.PROJ[name].draw, 'function', `desenho ausente: ${name}`);
    S.PROJ[name].draw(ctx, P, P.x, P.y, { frame: 8, time: 8 / 60 });
    S.PROJ[name].draw(ctx, P, P.x, P.y, { frame: 8, time: 8 / 60 });
    assert.ok(calls.some(call => call[0] === 'stroke'), `${name} deve desenhar contornos`);
    for (const call of calls) for (const arg of call.slice(1)) {
      if (typeof arg === 'number') assert.ok(Number.isFinite(arg), `${name} tem coordenada inválida`);
    }
    assert.equal(JSON.stringify(P), snapshot, 'desenhar não deve modificar projétil');
    assert.equal(S.Effects.list.length, 0, 'desenhar repetidamente não deve criar efeitos');
    assert.equal(S.Particles.n, n, 'desenhar repetidamente não deve criar partículas');
  }
});

test('rastro do projétil acompanha direção inclinada no ar', () => {
  const { ctx, calls } = makeCanvas();
  const P = { x: 100, y: -100, vx: 780, vy: 620, face: 1, t: 8, life: 62 };
  S.PROJ.runeBolt.draw(ctx, P, P.x, P.y);
  const tail = calls.find(call => call[0] === 'createLinearGradient');
  assert.ok(tail);
  assert.ok(tail[1] < 100 && tail[2] < -100, 'o rastro deve ficar atrás do projétil nas duas dimensões');
});

test('selo rúnico avisa no chão e mostra a explosão durante a janela ativa', () => {
  const drawAt = t => {
    const { ctx, calls } = makeCanvas();
    const P = { x: 80, y: 0, face: 1, t, life: 44 };
    S.PROJ.runeSeal.draw(ctx, P, P.x, P.y);
    return calls;
  };
  assert.ok(!drawAt(10).some(call => call[0] === 'fillRect' && call[2] < -100), 'antes da ativação há somente aviso');
  assert.ok(drawAt(25).some(call => call[0] === 'fillRect' && call[2] < -100), 'explosão mostra sua altura real');
});

test('coluna rúnica cobre a altura da sua área de contato', () => {
  const { ctx, calls } = makeCanvas();
  const P = { x: 50, y: 0, face: 1, t: 8, life: 16 };
  S.PROJ.runePillar.draw(ctx, P, P.x, P.y);
  assert.ok(calls.some(call => call[0] === 'fillRect' && call[2] <= -240), 'a coluna precisa alcançar o topo da área de contato');
});

test('coluna já cobre a área inteira no primeiro quadro ativo', () => {
  const { ctx, calls } = makeCanvas();
  const P = { x: 50, y: 0, face: 1, t: 2, life: 16 };
  S.PROJ.runePillar.draw(ctx, P, P.x, P.y);
  assert.ok(calls.some(call => call[0] === 'fillRect' && call[2] <= -240), 'o topo da coluna deve coincidir com o topo da área ativa');
});

test('coluna continua visível após contato, sem duplicar o projétil ativo', () => {
  S.Effects.clear();
  const projectile = { id: 3, type: 'runePillar', owner: 0, x: 64, y: -20, vx: 0, vy: 0, face: 1, t: 1, life: 16 };
  S.G.M.projectiles = [projectile];
  const fighter = { slot: 0, mv: 'SU', face: 1, x: 4, y: -25 };
  S.FXP.moves.runePillar(fighter);
  const echo = S.Effects.list.find(e => e.type === 'runePillarEcho');
  assert.ok(echo, 'deve existir um efeito independente da vida do projétil');
  assert.deepEqual([...echo.p], [64, -20], 'o efeito deve usar a posição do projétil');
  const { ctx, calls } = makeCanvas();
  S.FXD.runePillarEcho.draw(ctx, echo, 2 / 60, { M: S.G.M });
  assert.equal(calls.length, 0, 'o projétil ativo já desenha a coluna');
  S.G.M.projectiles = [];
  S.FXD.runePillarEcho.draw(ctx, echo, 2 / 60, { M: S.G.M });
  assert.ok(calls.some(call => call[0] === 'fillRect' && call[2] <= -260), 'após o contato, a coluna continua desenhada na posição original');
});

test('rastro de chute acompanha o pé físico, não a mão parada', () => {
  S.Effects.clear();
  S.G.M = { hitstop: 0, projectiles: [] };
  const F = { st: 'attack', mf: 8, anim: 'mv.K', aseq: 2, slot: 0, face: 1 };
  const view = {
    Sprev: { hip: [0, -70], hF: [20, -110], fF: [30, -30] },
    S: { hip: [2, -70], hF: [22, -110], fF: [80, -60], R: { s: 1 } },
  };
  S.FXP.moves['frame.rune'](F, view);
  const sigil = S.Effects.list.find(e => e.type === 'runeSigil');
  const trail = S.Effects.list.find(e => e.type === 'runeTrail');
  assert.ok(sigil && trail, 'chute rápido deve emitir selo e rastro');
  assert.deepEqual([...sigil.p], [80, -60]);
  assert.deepEqual([...trail.a], [30, -30]);
  assert.deepEqual([...trail.b], [80, -60]);
  const count = S.Effects.list.length;
  S.FXP.moves['frame.rune'](F, view);
  assert.equal(S.Effects.list.length, count, 'repetir o quadro não cria rastros extras');
});

test('hitstop não emite novos rastros até a simulação retomar', () => {
  S.Effects.clear();
  S.G.M = { hitstop: 5, projectiles: [] };
  const F = { st: 'attack', mf: 8, anim: 'mv.L1', aseq: 3, slot: 0, face: 1 };
  const view = { Sprev: { hip: [0, -70], hF: [20, -100] }, S: { hip: [2, -70], hF: [65, -100] } };
  for (let i = 0; i < 4; i++) S.FXP.moves['frame.rune'](F, view);
  assert.equal(S.Effects.list.length, 0);
  S.G.M.hitstop = 0;
  S.FXP.moves['frame.rune'](F, view);
  assert.ok(S.Effects.list.some(e => e.type === 'runeTrail'));
});

function markMatch() {
  const fighters = [{ slot: 0, char: 'rune', x: -120, y: 0 }, { slot: 1, char: 'rune', x: 150, y: 0 }];
  const M = { fighters, frame: 10, round: 1, projectiles: [], mockMarks: {} };
  S.G.M = M;
  S.G.views = [{ S: { head: [-120, -180], hip: [-120, -70] } }, { S: { head: [150, -180], hip: [150, -70] } }];
  S.Effects.clear();
  return M;
}

test('indicadores consultam as marcas reais, seguem o alvo e não duplicam no espelho', () => {
  const M = markMatch();
  M.mockMarks['0:1'] = { count: 2, round: 1, until: 100 };
  M.mockMarks['1:0'] = { count: 1, round: 1, until: 100 };
  for (const F of M.fighters) S.FXP.moves['frame.rune'](F, S.G.views[F.slot]);
  for (const F of M.fighters) S.FXP.moves['frame.rune'](F, S.G.views[F.slot]);
  const auras = S.Effects.list.filter(e => e.type === 'runeMarkAura');
  assert.equal(auras.length, 2, 'cada atacante mantém um único indicador');
  const onSecond = auras.find(e => e.owner === 0 && e.target === 1);
  const onFirst = auras.find(e => e.owner === 1 && e.target === 0);
  assert.ok(onSecond && onFirst, 'ambos os sentidos funcionam na luta espelhada');
  const one = makeCanvas(), two = makeCanvas();
  S.FXD.runeMarkAura.draw(one.ctx, onFirst, 0.2, { M });
  S.FXD.runeMarkAura.draw(two.ctx, onSecond, 0.2, { M });
  assert.ok(two.calls.filter(c => c[0] === 'closePath').length > one.calls.filter(c => c[0] === 'closePath').length, 'duas marcas devem produzir mais sinais que uma');
  S.G.views[1].S.head = [220, -220];
  const moved = makeCanvas();
  S.FXD.runeMarkAura.draw(moved.ctx, onSecond, 0.2, { M });
  assert.ok(moved.calls.some(c => c[0] === 'translate' && c[1] === 220 && c[2] === -248), 'o indicador acompanha a cabeça física do alvo');
});

test('indicador some no consumo, expiração, novo round e nova prévia', () => {
  const M = markMatch();
  M.mockMarks['0:1'] = { count: 2, round: 1, until: 20 };
  const show = () => S.FXP.moves['frame.rune'](M.fighters[0], S.G.views[0]);
  const step = match => S.Effects.step(1 / 60, { M: match });
  show();
  assert.equal(S.Effects.list.filter(e => e.type === 'runeMarkAura').length, 1);
  M.mockMarks['0:1'].count = 0;
  step(M);
  assert.equal(S.Effects.list.filter(e => e.type === 'runeMarkAura').length, 0, 'consumo remove o indicador');
  M.mockMarks['0:1'].count = 1; show();
  M.frame = 20; step(M);
  assert.equal(S.Effects.list.filter(e => e.type === 'runeMarkAura').length, 0, 'expiração remove o indicador');
  M.frame = 10; show(); M.round = 2; step(M);
  assert.equal(S.Effects.list.filter(e => e.type === 'runeMarkAura').length, 0, 'novo round remove o indicador');
  M.round = 1; show();
  const next = { ...M, fighters: M.fighters.map(F => ({ ...F })), mockMarks: {} };
  S.G.M = next;
  step(next);
  assert.equal(S.Effects.list.filter(e => e.type === 'runeMarkAura').length, 0, 'prévia recriada não herda indicador antigo');
  next.mockMarks['0:1'] = { count: 1, round: 1, until: 100 };
  S.FXP.moves['frame.rune'](next.fighters[0], S.G.views[0]);
  assert.equal(S.Effects.list.filter(e => e.type === 'runeMarkAura').length, 1);
  S.Effects.clear();
  S.FXP.moves['frame.rune'](next.fighters[0], S.G.views[0]);
  assert.equal(S.Effects.list.filter(e => e.type === 'runeMarkAura').length, 1, 'indicador volta a partir do estado real após limpar efeitos');
});

test('inscrição e detonação produzem efeitos distintos na posição do alvo', () => {
  const M = markMatch();
  M.mockMarks['0:1'] = { count: 1, round: 1, until: 100 };
  assert.equal(typeof S.FXP.moves.runeInscribe, 'function');
  S.FXP.moves.runeInscribe(M.fighters[0], S.G.views[0]);
  const inscription = S.Effects.list.find(e => e.type === 'runeInscribeFX');
  assert.ok(inscription);
  assert.deepEqual([...inscription.follow()], [150, -120]);
  S.Effects.clear();
  assert.equal(typeof S.FXP.moves.runeDetonate, 'function');
  S.FXP.moves.runeDetonate(M.fighters[0], S.G.views[0]);
  const detonation = S.Effects.list.find(e => e.type === 'runeDetonateFX');
  assert.ok(detonation);
  assert.deepEqual([...detonation.p], [150, -120]);
  assert.equal(S.MVFX_SFX.runeInscribe[0], 'runeInscribe');
  assert.equal(S.MVFX_SFX.runeDetonate[0], 'runeDetonate');
});

test('supremo cria vórtice e selos orbitais sem partículas por renderização', () => {
  const M = markMatch();
  S.Supreme.extra.runeCineMark({}, S.G, M.fighters[0], M.fighters[1]);
  const vortex = S.Effects.list.find(e => e.type === 'runeVortex');
  const orbit = S.Effects.list.find(e => e.type === 'runeOrbit');
  assert.ok(vortex && orbit, 'supremo deve criar vórtice e selos orbitais');
  assert.deepEqual([...vortex.follow()], [150, -100]);
  M.fighters[1].x = 240; M.fighters[1].y = -30;
  assert.deepEqual([...vortex.follow()], [240, -130], 'vórtice acompanha a vítima');
  const { ctx, calls } = makeCanvas(), particles = S.Particles.n, count = S.Effects.list.length;
  for (let i = 0; i < 2; i++) {
    S.FXD.runeVortex.draw(ctx, vortex, 0.5, { M });
    S.FXD.runeOrbit.draw(ctx, orbit, 0.5, { M });
  }
  assert.ok(calls.some(c => c[0] === 'stroke'));
  assert.equal(S.Particles.n, particles, 'render não deve emitir partículas');
  assert.equal(S.Effects.list.length, count, 'render não deve emitir efeitos');
});
