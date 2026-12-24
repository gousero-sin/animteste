// Níveis da CPU (1 a 9): tabela, nomes antigos e, principalmente, se subir de nível joga melhor.
// Os padrões roteirizados abaixo são os que exploram uma CPU ingênua.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadSim, playMatch } from './harness.mjs';

const S = loadSim();
const IN = S.IN;
const PAIRS = [['ice', 'storm'], ['ronin', 'ninja'], ['crown', 'monk'], ['kane', 'hood'], ['reaper', 'capoeira'], ['destiny', 'lava'], ['constantino', 'ronin'], ['gate', 'ice']];
const STYLES = ['aggressive', 'defensive', 'chaotic'];
const MAX_FRAMES = 60 * 60 * 8;

const toward = (F, O) => (O.x > F.x ? IN.RIGHT : IN.LEFT);
const away = (F, O) => (O.x > F.x ? IN.LEFT : IN.RIGHT);

// quem só cutuca e dá uma aparada entre as sequências: venceu o Lendário em metade das lutas antes da guarda sob pressão
const pokeBot = (F, O, t) => {
  if (Math.abs(O.x - F.x) > 130) return toward(F, O);
  const p = t % 40;
  if (p < 2 || (p >= 10 && p < 12)) return IN.LIGHT;
  if (p >= 24 && p < 26) return IN.KICK;
  return p > 30 ? IN.BLOCK : 0;
};
const masherBot = (F, O, t) => {
  if (Math.abs(O.x - F.x) > 150) return toward(F, O);
  return t % 4 < 2 ? [IN.LIGHT, IN.HEAVY, IN.KICK][(t >> 2) % 3] : 0;
};
const turtleBot = () => IN.BLOCK;
const runnerBot = (F, O) => away(F, O);

function versusBot(bot, level, p1, p2, seed) {
  const M = S.createMatch({ p1, p2, seed });
  const ai = S.createAI(0, STYLES[seed % 3], seed * 3 + 1, level);
  let t = 0, frames = 0;
  while (M.phase !== 'matchEnd' && frames < MAX_FRAMES) {
    const b = M.phase === 'fight' ? bot(M.fighters[1], M.fighters[0], t++) : 0;
    S.stepMatch(M, [S.aiInput(ai, M), b]);
    frames++;
  }
  return { M, frames, ai };
}

function winsAgainstBot(bot, level) {
  let wins = 0;
  for (const [a, b] of PAIRS) if (versusBot(bot, level, a, b, 3).M.winner === 0) wins++;
  return wins / PAIRS.length;
}

function duel(hi, lo, n, base) {
  let wins = 0;
  const roster = Object.keys(S.CHARS);
  for (let k = 0; k < n; k++) {
    const p1 = roster[k % roster.length];
    const other = roster[(k * 7 + 3) % roster.length];
    const p2 = other === p1 ? roster[(k + 1) % roster.length] : other;
    const hiFirst = k % 2 === 0;
    const r = playMatch(S, { p1, p2, s1: STYLES[k % 3], s2: STYLES[(k + 1) % 3], l1: hiFirst ? hi : lo, l2: hiFirst ? lo : hi, seed: base + k * 13 });
    if (r.winner === (hiFirst ? 0 : 1)) wins++;
  }
  return wins / n;
}

test('existem 9 níveis, com nome, e nada piora ao subir', () => {
  assert.deepEqual([...S.AI_LEVEL_ORDER], [1, 2, 3, 4, 5, 6, 7, 8, 9]);
  for (let lv = 1; lv <= 9; lv++) {
    const L = S.AI_LEVELS[lv];
    assert.ok(L && L.name, `nível ${lv} sem nome`);
    if (lv === 1) continue;
    const P = S.AI_LEVELS[lv - 1];
    assert.ok(L.react <= P.react, `reação do nível ${lv}`);
    for (const k of ['def', 'confirm', 'punish', 'antiAir', 'combo', 'tech', 'mob', 'best', 'iq']) assert.ok(L[k] >= P[k], `${k} do nível ${lv}`);
  }
});

test('os nomes antigos caem nos níveis equivalentes; nome errado não quebra', () => {
  assert.equal(S.aiLevelKey('facil'), 2);
  assert.equal(S.aiLevelKey('normal'), 4);
  assert.equal(S.aiLevelKey('dificil'), 6);
  assert.equal(S.aiLevelKey('mestre'), 8);
  assert.equal(S.aiLevelKey('7'), 7);
  assert.equal(S.aiLevelKey(9), 9);
  assert.equal(S.aiLevelKey('inexistente'), 4);
  assert.equal(S.aiLevelKey(undefined, 5), 5);
  assert.equal(S.createAI(0, 'aggressive', 1, 'mestre').cfg.level, 8);
  assert.equal(S.createAI(0, 'aggressive', 1, 3).cfg.level, 3);
});

test('até o nível 4 o cérebro fica desligado; nem o Lendário reage antes do limite', () => {
  for (const lv of [1, 2, 3, 4]) assert.equal(S.createAI(0, 'aggressive', 1, lv).cfg.iq, 0);
  for (const st of STYLES) assert.ok(S.createAI(0, st, 1, 9).cfg.react >= 4);
  for (const st of STYLES) assert.ok(S.createAI(0, st, 1, 9).cfg.parry <= 0.5, 'o aparo tem teto: sempre sobra brecha');
});

test('subir de nível vence de verdade (escada)', () => {
  const lose = [];
  for (const [hi, lo, min] of [[2, 1, 0.65], [4, 2, 0.6], [6, 4, 0.65], [8, 5, 0.65], [9, 6, 0.6], [9, 1, 0.9]]) {
    const v = duel(hi, lo, 30, hi * 41 + lo);
    if (v < min) lose.push(`nível ${hi} contra ${lo}: ${Math.round(v * 100)}%`);
  }
  assert.deepEqual(lose, []);
});

test('o cérebro faz diferença: mesmo nível, com ele contra sem ele', () => {
  for (const lv of [6, 9]) {
    // 90 lutas: com 30, o sorteio dos pares mudava a cada lutador novo e a margem de erro passava de 15 pontos
    const v = duel(lv, Object.assign({}, S.AI_LEVELS[lv], { iq: 0 }), 90, lv * 7);
    assert.ok(v >= 0.65, `nível ${lv} com cérebro venceu só ${Math.round(v * 100)}%`);
  }
});

test('quem cutuca e apara não engana os níveis altos, mas ganha dos baixos', () => {
  const hi = winsAgainstBot(pokeBot, 9), mid = winsAgainstBot(pokeBot, 7), lo = winsAgainstBot(pokeBot, 1);
  assert.ok(hi >= 0.85, `Lendário venceu ${Math.round(hi * 100)}%`);
  assert.ok(mid >= 0.75, `Campeão venceu ${Math.round(mid * 100)}%`);
  assert.ok(lo <= 0.25, `Novato venceu ${Math.round(lo * 100)}%: deveria perder`);
});

test('apertar botão sem parar perde do Lendário e vence o Novato', () => {
  assert.ok(winsAgainstBot(masherBot, 9) >= 0.85);
  assert.ok(winsAgainstBot(masherBot, 1) <= 0.25);
});

test('quem só bloqueia e quem só foge perdem para os níveis altos sem empacar', () => {
  for (const bot of [turtleBot, runnerBot]) {
    const { M, frames } = versusBot(bot, 9, 'ronin', 'ninja', 7);
    assert.equal(M.winner, 0);
    assert.ok(frames < MAX_FRAMES, 'a luta não pode empacar');
  }
});

test('contra quem só bloqueia, a CPU alta quebra a guarda ou vai no que não se bloqueia', () => {
  const quick = level => PAIRS.reduce((t, [a, b]) => t + versusBot(turtleBot, level, a, b, 11).frames, 0);
  assert.ok(quick(9) < quick(4), 'o nível 9 deve vencer quem só bloqueia mais depressa que o 4');
});

test('aprende: o modelo do oponente registra pulos, guarda e golpe favorito, e sobrevive ao round', () => {
  const jumper = (F, O, t) => (t % 70 < 3 ? IN.UP | toward(F, O) : (t % 70 >= 18 && t % 70 < 20 ? IN.KICK : toward(F, O)));
  const { ai } = versusBot(jumper, 9, 'ice', 'storm', 5);
  assert.ok(ai.model.jump > 3, `pulos vistos: ${ai.model.jump}`);
  assert.ok(ai.model.atkN > 1, 'golpes vistos');
  const { ai: b } = versusBot(turtleBot, 9, 'ice', 'storm', 5);
  assert.ok(b.model.blocked > 3, `bloqueios vistos: ${b.model.blocked}`);
  assert.equal(b.model.mash, 0, 'quem só bloqueia não aperta botão ao sair do bloqueio');
});

test('determinismo: a mesma semente repete a mesma luta em todos os níveis', () => {
  for (const lv of [1, 5, 9]) {
    const a = playMatch(S, { p1: 'crown', p2: 'hood', l1: lv, l2: lv, seed: 77 });
    const b = playMatch(S, { p1: 'crown', p2: 'hood', l1: lv, l2: lv, seed: 77 });
    assert.equal(a.frames, b.frames);
    assert.deepEqual(a.wins, b.wins);
    assert.deepEqual(a.counts.moves, b.counts.moves);
  }
});

test('o elenco inteiro luta no nível 9 sem exceção e sem empacar', () => {
  const roster = Object.keys(S.CHARS);
  roster.forEach((p1, i) => {
    const p2 = roster[(i + 1) % roster.length];
    const r = playMatch(S, { p1, p2, l1: 9, l2: 9, s1: STYLES[i % 3], s2: STYLES[(i + 1) % 3], seed: 200 + i });
    assert.equal(r.M.phase, 'matchEnd', `${p1} x ${p2} empacou`);
  });
});
