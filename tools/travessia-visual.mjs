// Revisão independente em Chromium. Rodar na raiz: node tools/travessia-visual.mjs [refs|bianlian|weiqi]
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { playwrightPath } from './pw-path.mjs';

const { chromium } = createRequire(import.meta.url)(playwrightPath());
const root = fileURLToPath(new URL('..', import.meta.url));
const index = new URL('../index.html', import.meta.url);
const evidence = path.join(root, 'out', 'travessia');
const cast = {
  bianlian: { stage: 'telhados', category: 'marciais' },
  weiqi: { stage: 'temple', category: 'arcanos' },
};
const refs = ['tide', 'wind', 'destiny', 'ronin', 'puppeteer', 'yong', 'flux', 'ikra', 'ann', 'roux', 'emiscero'];

async function open(browser, portrait = false, coverage = false) {
  const options = portrait
    ? { viewport: { width: 390, height: 844 }, hasTouch: true, deviceScaleFactor: 2 }
    : { viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 };
  const page = await browser.newPage(options);
  const errors = [];
  if (coverage) await page.coverage.startJSCoverage({ resetOnNavigation: false });
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  await page.goto(index.href + (portrait ? '?manual=1&touch=1' : '?manual=1'));
  await page.waitForFunction(() => window.GAME, null, { timeout: 20000 }).catch(error => {
    throw new Error('Abertura do jogo falhou. ' + errors.join(' | '), { cause: error });
  });
  if (coverage) {
    await page.evaluate(() => {
      window.travessiaSfx = new Map();
      const play = Sound.sfx;
      Sound.sfx = function (name, gain, options) {
        window.travessiaSfx.set(name, (window.travessiaSfx.get(name) || 0) + 1);
        return play.call(this, name, gain, options);
      };
    });
  }
  return { page, errors };
}

async function save(dir, name, data) {
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, name + '.png'), Buffer.from(data.split(',')[1], 'base64'));
}

function capture({ id, stage, scenario, category }) {
  const frames = [];
  const canvas = document.getElementById('game');
  const portrait = Display.portrait;
  const scale = portrait ? 0.5 : scenario === 'silhueta' ? 0.3 : 0.6;
  const W = Math.round(canvas.width * scale), H = Math.round(canvas.height * scale);
  const shot = label => {
    GAME.render();
    const tile = document.createElement('canvas');
    tile.width = W; tile.height = H;
    const ctx = tile.getContext('2d');
    ctx.drawImage(canvas, 0, 0, W, H);
    ctx.fillStyle = '#19141deb';
    ctx.fillRect(0, H - 27, W, 27);
    ctx.font = 'bold 15px system-ui';
    ctx.fillStyle = '#ffe8b6';
    ctx.fillText(label, 8, H - 8, W - 16);
    frames.push(tile);
  };
  const match = () => GAME.G.M;
  const reset = (dist = 220, arena = stage) => {
    GAME.reset(id, 'tide', arena);
    const [A, B] = match().fighters;
    A.x = -dist / 2; B.x = dist / 2;
    Camera.over = null;
    GAME.run(24);
    return [A, B];
  };
  const upTo = (predicate, limit, button = 0) => {
    let count = 0;
    while (!predicate() && count < limit) { GAME.run(1, button); count++; }
    return Boolean(predicate());
  };
  const near = (F, n, buttons = 0) => {
    for (let f = 0; f < n; f++) {
      Camera.over = { x: F.x + 26 * F.face, y: F.y - 112, z: portrait ? 1.1 : 1.68, w: 1 };
      GAME.run(1, buttons);
    }
  };
  const strikes = ['L1', 'L2', 'H', 'HF', 'HU', 'K', 'KD', 'JL', 'JK', 'JH', 'JLD', 'JHD', 'JKD',
    'SN', 'SF', 'SD', 'SU', 'SB', 'HD', 'HB', 'JS', 'JSD', 'X', 'LF', 'LU', 'LD', 'LB', 'KF',
    'KU', 'KB', 'LC', 'LF2', 'LCF', 'LD2', 'LCD', 'LU2', 'LCU', 'LB2', 'LCB',
    'K2', 'KC', 'KF2', 'KCF', 'KD2', 'KCD', 'KU2', 'KCU', 'KB2', 'KCB'];
  const visible = () => Object.values(CHARS[id].moves).filter(move => !move.hidden).length;
  const shots = {};
  if (!CHARS[id]) throw Error('Lutador ausente do jogo: ' + id);

  if (scenario === 'vitrine') {
    const [A] = reset(670);
    near(A, 35); shot('Guarda e vestuário');
    near(A, 12, IN.RIGHT); shot('Passada');
    reset(170);
    const [F] = match().fighters;
    near(F, 1, IN.HEAVY);
    near(F, 12); shot('Pesado — ' + (F.mv || F.st));
    reset(160);
    const [K] = match().fighters;
    near(K, 1, IN.KICK);
    near(K, 8); shot('Chute — ' + (K.mv || K.st));
  }
  if (scenario === 'estados') {
    let [A] = reset(600);
    GAME.start({ p1: id, p2: 'tide', stage, cpu: [null, null] });
    GAME.run(50); shot('Introdução — ' + match().fighters[0].anim);
    [A] = reset(600);
    near(A, 8); shot('Repouso');
    near(A, 28); shot('Respiração');
    near(A, 12, IN.RIGHT); shot('Andando');
    GAME.run(3); GAME.run(2, IN.RIGHT); GAME.run(2);
    if (!upTo(() => A.st === 'run', 55, IN.RIGHT)) throw Error('Corrida ausente: ' + A.st);
    near(A, 3, IN.RIGHT); shot('Corrida — ' + A.st);
    near(A, 2); shot('Freada — ' + A.st);
    [A] = reset(530);
    GAME.run(9, IN.JUMP | IN.RIGHT);
    Camera.reset(Display.view, match()); shot('Subida');
    upTo(() => A.vy > 0, 50);
    Camera.reset(Display.view, match()); shot('Ápice');
    GAME.run(13);
    Camera.reset(Display.view, match()); shot('Queda');
    upTo(() => A.y >= -1, 60);
    Camera.reset(Display.view, match()); shot('Pouso — ' + A.st);
    [A] = reset(530);
    GAME.run(9, IN.JUMP | IN.RIGHT);
    GAME.run(9);
    GAME.run(7, IN.JUMP);
    Camera.reset(Display.view, match()); shot('Segundo salto — ' + A.anim);
    [A] = reset(115);
    GAME.run(1, IN.BLOCK, IN.HEAVY | IN.LEFT);
    GAME.run(19, IN.BLOCK); shot('Guarda contra pesado — ' + A.st);
    [A] = reset(115);
    GAME.run(1, 0, IN.HEAVY | IN.LEFT);
    GAME.run(19); shot('Reação ao pesado — ' + A.st);
    [A] = reset(102);
    A.hp = 1;
    GAME.run(1, 0, IN.HEAVY | IN.LEFT);
    shots.ko = upTo(() => A.hp <= 0, 60);
    GAME.run(8); shot('Nocaute — ' + A.st);
    GAME.run(24); shot('Corpo no chão — ' + A.st);
    const [F, B] = reset(102);
    B.hp = 1;
    GAME.run(1, IN.HEAVY | IN.RIGHT);
    shots.victory = upTo(() => F.st === 'victory', 180);
    shot('Vitória — ' + F.anim);
  }
  if (scenario.startsWith('golpes') || scenario.startsWith('poses')) {
    shots.active = 0;
    shots.maxDeviation = 0;
    const states = scenario.startsWith('poses') ? ['preparo', 'recuperação'] : ['ativo'];
    const section = Number(scenario.at(-1)) || 1;
    const batch = strikes.slice((section - 1) * 17, section * 17);
    for (const key of batch) {
      const [A] = reset(key === 'X' ? 215 : 350);
      if (/^J/.test(key)) {
        GAME.run(1, IN.JUMP);
        GAME.run(10);
      }
      A.meter = 100;
      startMove(match(), A, key, 0);
      const move = CHARS[id].moves[key];
      if (!move || A.mv !== key) throw Error('Não iniciou ' + key);
      for (let f = 0; f <= move.s + move.a + Math.min(5, move.r); f++) {
        near(A, 1);
        const body = GAME.G.views[0].body;
        if (body.mode === 'active' && body.lastT) {
          shots.active++;
          const d = body.rig.deviation(body.lastT) / body.R.s;
          shots.maxDeviation = Math.max(shots.maxDeviation, d);
        }
        if (states.includes('preparo') && f === Math.max(0, Math.floor(move.s * 0.6))) shot(key + ' · preparo');
        if (states.includes('ativo') && f === move.s) shot(key + ' · ' + move.name);
        if (states.includes('recuperação') && f === move.s + move.a + Math.min(4, move.r)) shot(key + ' · recup.');
      }
    }
    shots.visible = visible();
  }
  if (scenario === 'combos') {
    shots.routes = {};
    for (const first of ['L1', 'LF', 'LD', 'LU', 'LB', 'K', 'KF', 'KD', 'KU', 'KB']) {
      const [A, B] = reset(100);
      const bit = first[0] === 'L' ? IN.LIGHT : IN.KICK;
      const dir = { F: IN.RIGHT, B: IN.LEFT, D: IN.DOWN, U: IN.UP }[first[1]] || 0;
      const target = STRING_FIN[first];
      let prev = null, taken = 0;
      const hp = B.hp;
      for (let f = 0; f < 165; f++) {
        if (f === 0 || A.mv === first || A.mv === STRING_NEXT[first]) {
          GAME.run(1, dir | (f % 3 === 0 ? bit : 0));
        } else GAME.run(1);
        if (A.mv && A.mv !== prev) {
          prev = A.mv;
          if (A.mv === first || A.mv === STRING_NEXT[first] || A.mv === target) {
            shot(first + ' · ' + A.mv + ' · ' + CHARS[id].moves[A.mv].name);
            taken++;
          }
        }
        if (A.mv === target && A.mf >= CHARS[id].moves[target].s) {
          shot(target + ' · impacto');
          break;
        }
      }
      if (!taken) shot(first + ' · entrada sem animação');
      shots.routes[first] = { frames: taken, damage: hp - B.hp, finisher: A.lastMv === target };
    }
  }
  if (scenario === 'supremo') {
    const move = CHARS[id].moves.X;
    for (const dist of [180, 135, 105, 215, 80]) {
      const [A] = reset(dist);
      A.meter = 100;
      GAME.run(1, IN.SUPER);
      if (upTo(() => match().cine, 110)) { shots.dist = dist; break; }
    }
    if (!match().cine) throw Error('A abertura não confirmou: ' + move.name);
    const name = match().cine.id;
    const len = CINE[name]?.len || 175;
    const hpBefore = match().fighters[1].hpMax;
    for (const portion of [0.03, 0.16, 0.31, 0.49, 0.63, 0.77, 0.91, 0.98]) {
      const at = Math.round(len * portion);
      if (upTo(() => match().cine?.f >= at, len)) shot(move.name + ' · ' + match().cine.f);
    }
    upTo(() => !match().cine, len);
    shots.damage = hpBefore - match().fighters[1].hp;
    shot('Retorno à luta · ' + shots.damage + ' de dano');
  }
  if (scenario === 'silhueta') {
    for (const arena of ['lava', 'temple', stage]) {
      reset(300, arena);
      shot('Escala 30% · ' + arena);
    }
  }
  if (scenario === 'mecanica' && id === 'bianlian') {
    for (const delayed of [false, true]) {
      const [A, B] = reset(112);
      const hp = B.hp;
      for (let i = 0; i < 32; i++) {
        const input = i === 0 || (delayed && i === 5) ? IN.SPECIAL : 0;
        near(A, 1, input);
        if ([7, 10, 14, 23, 26, 31].includes(i)) shot((delayed ? 'Dois toques' : 'Um toque') + ' · q' + (i + 1) + ' ' + A.mv);
      }
      shots[delayed ? 'blue' : 'red'] = { damage: hp - B.hp, mask: A.blnMask };
    }
  }
  if (scenario === 'mecanica' && id === 'weiqi') {
    for (const contest of [false, true]) {
      const [A, B] = reset(240);
      A.x = 0; B.x = 240;
      GAME.run(2);
      const hp = B.hp;
      GAME.run(1, IN.SPECIAL); GAME.run(6); shot('Previsão da primeira pedra');
      GAME.run(30); shot('Primeira liberdade fechada');
      GAME.run(1, IN.SPECIAL | IN.RIGHT); GAME.run(44); shot('As duas pedras');
      if (contest) { B.x = 140; GAME.run(1, 0, IN.BLOCK); }
      GAME.run(1, IN.SPECIAL | IN.DOWN, contest ? IN.BLOCK : 0);
      GAME.run(5, 0, contest ? IN.BLOCK : 0); shot('Aviso do fechamento');
      if (contest) { GAME.run(8, 0, IN.BLOCK); shot('Disputa em guarda'); }
      GAME.run(contest ? 6 : 14, 0, contest ? IN.BLOCK : 0);
      shot(contest ? 'Rival retira a pedra' : 'Pulso de captura');
      shots[contest ? 'contest' : 'capture'] = { damage: hp - B.hp, stones: A.wqiStones };
    }
  }
  if (scenario === 'interface') {
    const selected = ROSTER_ORDER.indexOf(id);
    if (selected < 0) throw Error('Ausente da seleção: ' + id);
    GAME.screen('select', { mode: 'cpu' });
    SelectScreen.setTab(category);
    SelectScreen.cursor[0] = selected;
    GAME.frames(26); shot('Seleção · ' + category.toUpperCase() + ' · MoveGo 5.0');
    shots.seal = engineSeal(CHARS[id]);
    shots.home = HOME_STAGE[id];
    shots.category = SelectScreen.chapters().find(tab => tab.id === category).indices.includes(selected);
    GAME.screen('moves', { char: id });
    GAME.frames(28); shot('Grimório de golpes');
    shots.moveList = MoveListScreen.puppet?.F.char === id;
    reset(290);
    shot('HUD e arena de casa');
    const [A, B] = reset(106);
    match().wins[0] = 1;
    B.hp = 1;
    GAME.run(1, IN.HEAVY | IN.RIGHT);
    if (!upTo(() => B.hp <= 0, 80)) throw Error('Golpe final não confirmou');
    if (!upTo(() => match().phase === 'matchEnd', 290)) throw Error('Partida não encerrou');
    GAME.screen('results', { mode: 'cpu', p1: A.char, p2: B.char, stage });
    GAME.frames(46); shot('Resultado da luta');
    shots.result = ResultsScreen.sum.chars[0] === id && ResultsScreen.sum.winner === 0;
  }
  if (!frames.length) throw Error('Nenhuma imagem da cena ' + scenario);
  const cols = Math.min(portrait || scenario === 'vitrine' ? 2 : /^(golpes|poses)/.test(scenario) ? 5 : 3, frames.length);
  const sheet = document.createElement('canvas');
  sheet.width = W * cols;
  sheet.height = H * Math.ceil(frames.length / cols);
  const ctx = sheet.getContext('2d');
  frames.forEach((tile, i) => ctx.drawImage(tile, i % cols * W, Math.floor(i / cols) * H));
  return { data: sheet.toDataURL(), shots: { ...shots, frames: frames.length } };
}

async function sheets(page, dir, spec, names, suffix = '') {
  const metrics = {};
  for (const scenario of names) {
    const { data, shots } = await page.evaluate(capture, { ...spec, scenario });
    await save(dir, scenario + suffix, data);
    metrics[scenario] = shots;
    console.log(spec.id, scenario + suffix, JSON.stringify(shots));
  }
  return metrics;
}

function measure({ id, stage }) {
  const originalMatch = G.M;
  const bodyKeys = ['hip', 'neck', 'sh', 'head', 'eF', 'hF', 'eB', 'hB', 'kF', 'fF', 'kB', 'fB'];
  const create = (cpu = false) => {
    const match = createMatch({ p1: id, p2: 'tide', stage, seed: 312, skipIntro: true });
    G.M = match;
    const [a, b] = match.fighters;
    a.x = cpu ? -110 : -300;
    b.x = cpu ? 110 : 450;
    return { match, views: [makeFighterView(a, 0), makeFighterView(b, 1)] };
  };
  const metrics = { ropes: {}, cloth: {}, feet: {}, frames: 0, activeDeviation: 0, maxHipStep: 0 };
  const ropesIn = (node, key, result, seen = new Set(), depth = 0) => {
    if (!node || typeof node !== 'object' || seen.has(node) || depth > 4) return;
    seen.add(node);
    if (node instanceof PhysRope) { result.push([key, node]); return; }
    if (Array.isArray(node) || Object.getPrototypeOf(node) === Object.prototype) {
      for (const [k, part] of Object.entries(node)) if (k !== 'F') ropesIn(part, key + '.' + k, result, seen, depth + 1);
    }
  };
  const determinant = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  const crosses = (a, b, c, d) => determinant(a, b, c) * determinant(a, b, d) < -0.01
    && determinant(c, d, a) * determinant(c, d, b) < -0.01;
  const update = (match, views, input, ropes, f, probe) => {
    const round = match.round, prev = match.fighters[0].st;
    stepMatch(match, input);
    for (const [i, view] of views.entries()) {
      const F = match.fighters[i], hip = view.S?.hip;
      view.step(F, match.hitstop > 0);
      const S = view.S, body = view.body;
      if (bodyKeys.some(key => !S[key]?.every(Number.isFinite))) {
        throw Error('Esqueleto inválido · ' + F.char + ' · q' + f + ' · ' + F.st);
      }
      if (i !== 0) continue;
      if (body.mode === 'active' && body.lastT) {
        const d = body.rig.deviation(body.lastT) / body.R.s;
        if (d > metrics.activeDeviation) {
          metrics.activeDeviation = d;
          metrics.activeContext = { probe, f, move: F.mv, moveFrame: F.mf, frozen: match.hitstop > 0 };
        }
      }
      const moving = ['idle', 'walk', 'brake', 'run'];
      if (hip && match.round === round && moving.includes(F.st) && moving.includes(prev)) {
        const step = Math.hypot(S.hip[0] - hip[0], S.hip[1] - hip[1]);
        if (step > metrics.maxHipStep) {
          metrics.maxHipStep = step;
          metrics.hipContext = { probe, f, state: F.st, prev };
        }
      }
      for (const [name, rope] of ropes) {
        if (!rope.ready) continue;
        const row = metrics.ropes[name] ??= { maxStretch: 0, maxUp: 0, frames: 0 };
        let len = 0;
        for (let j = 1; j < rope.pts.length; j++) {
          const [x, y] = rope.pts[j], [px, py] = rope.pts[j - 1];
          if (![x, y, px, py].every(Number.isFinite)) throw Error('Corda inválida · ' + name + ' · q' + f);
          len += Math.hypot(x - px, y - py);
        }
        row.maxStretch = Math.max(row.maxStretch, len / (rope.seg * (rope.n - 1)));
        row.maxUp = Math.max(row.maxUp, rope.pts[0][1] - rope.pts.at(-1)[1]);
        row.frames++;
      }
      for (const [k, cloth] of view.cloths.entries()) {
        if (!cloth.ready) continue;
        const row = metrics.cloth[k] ??= { type: cloth.cfg.type, maxStretch: 0, crossFrames: 0, maxUp: 0, frames: 0 };
        const get = (r, j) => { const k = r * cloth.cols + j; return [cloth.x[k], cloth.y[k]]; };
        let crossed = false;
        for (let j = 0; j < cloth.cols; j++) {
          let len = 0;
          for (let r = 1; r < cloth.rows; r++) {
            const a = get(r - 1, j), b = get(r, j);
            if (![...a, ...b].every(Number.isFinite)) throw Error('Pano inválido · ' + k + ' · q' + f);
            len += Math.hypot(a[0] - b[0], a[1] - b[1]);
            if (j + 1 < cloth.cols) crossed ||= crosses(a, b, get(r - 1, j + 1), get(r, j + 1));
          }
          row.maxStretch = Math.max(row.maxStretch, len / (cloth.len * cloth.k));
          row.maxUp = Math.max(row.maxUp, get(0, j)[1] - get(cloth.rows - 1, j)[1]);
        }
        if (crossed) row.crossFrames++;
        row.frames++;
      }
    }
    metrics.frames++;
  };
  const probes = {
    parado: [160, () => 0, () => 0],
    frente: [200, f => f < 95 ? IN.RIGHT : 0, () => 0],
    tras: [175, f => f < 80 ? IN.LEFT : 0, () => 0],
    alerta: [160, () => 0, f => f % 32 === 0 ? IN.LIGHT : 0],
    aposGolpe: [110, f => f === 0 ? IN.LIGHT : 0, () => 0],
    roupas: [1500, f => {
      const t = f % 300;
      if (t < 85) return IN.RIGHT;
      if (t < 175) return IN.LEFT;
      if (t === 210) return IN.JUMP;
      if (t === 255) return IN.HEAVY;
      return 0;
    }, () => 0],
  };
  for (const [label, [len, a, b]] of Object.entries(probes)) {
    const { match, views } = create();
    const ropes = [];
    ropesIn(views[0].extra, 'extra', ropes);
    const planted = [null, null];
    const foot = metrics.feet[label] = { d: 0, frames: 0 };
    let prev = null;
    for (let f = -30; f < len; f++) {
      update(match, views, f < 0 ? [0, 0] : [a(f), b(f)], ropes, f, label);
      if (f < 0) continue;
      const F = match.fighters[0], { S, planter } = views[0];
      const cur = [S.fF, S.fB].map(([x], j) => ({ x, swing: planter.feet[j].sw }));
      for (let j = 0; j < cur.length; j++) {
        if (prev && !cur[j].swing && !prev[j].swing && F.y >= -1 && ['idle', 'walk', 'brake'].includes(F.st)) {
          planted[j] ??= prev[j].x;
          foot.d = Math.max(foot.d, Math.abs(cur[j].x - planted[j]));
          foot.frames++;
        } else planted[j] = null;
      }
      prev = cur;
    }
  }
  const { match, views } = create(true);
  const ropes = [];
  ropesIn(views[0].extra, 'extra', ropes);
  const ai = [createAI(0, 'aggressive', 313, 4), createAI(1, 'defensive', 314, 4)];
  let f = 0;
  while (match.phase !== 'matchEnd' && f < 20000) {
    update(match, views, ai.map(brain => aiInput(brain, match)), ropes, f++, 'partida');
  }
  metrics.match = { frames: f, phase: match.phase, wins: match.wins };
  G.M = originalMatch;
  const puppet = new Puppet(id, 0, 1);
  const context = document.createElement('canvas').getContext('2d');
  for (let f = 0; f < 120; f++) {
    puppet.step();
    puppet.draw(context, 130, 140, 0.4, f / 60);
  }
  return metrics;
}

async function verifyAudio(id) {
  const prefix = id === 'bianlian' ? 'bln' : 'wqi';
  const results = {};
  const names = Object.keys(SFX).filter(name => name.startsWith(prefix));
  for (const name of names) {
    const duration = 2, SR = 24000;
    const ac = new OfflineAudioContext(1, duration * SR, SR);
    const master = ac.createGain();
    master.connect(ac.destination);
    const R = rng(8145), nb = ac.createBuffer(1, SR * 4, SR), bb = ac.createBuffer(1, SR * 4, SR);
    let brown = 0;
    const n = nb.getChannelData(0), b = bb.getChannelData(0);
    for (let i = 0; i < n.length; i++) {
      n[i] = R() * 2 - 1;
      brown = (brown + 0.02 * n[i]) / 1.02;
      b[i] = brown * 3.5;
    }
    const X = { ac, SR, R, nb, bb, sfx: master, mus: master, musOut: master, ks: {} };
    SFX[name](X, 0.01, 0.75, {});
    const samples = (await ac.startRendering()).getChannelData(0);
    let peak = 0, energy = 0;
    for (const value of samples) {
      if (!Number.isFinite(value)) throw Error('Áudio não finito: ' + name);
      peak = Math.max(peak, Math.abs(value));
      energy += value * value;
    }
    results[name] = { peak, rms: Math.sqrt(energy / samples.length), calls: window.travessiaSfx.get(name) || 0 };
  }
  return results;
}

async function browserInput(page, id, stage, touch) {
  await page.evaluate(({ id, stage }) => {
    GAME.reset(id, 'tide', stage);
    const [A, B] = GAME.G.M.fighters;
    A.x = id === 'weiqi' ? 0 : -56;
    B.x = id === 'weiqi' ? 240 : 56;
    GAME.frames(28);
    GAME.render();
  }, { id, stage });
  const b = touch && await page.evaluate(() => {
    const rect = Display.canvas.getBoundingClientRect();
    const { x, y } = Touch.buttons.find(button => button.id === 'S');
    return { x: rect.left + x * rect.width / Display.W, y: rect.top + y * rect.height / Display.H };
  });
  const tap = async () => {
    if (touch) await page.touchscreen.tap(b.x, b.y);
    else await page.keyboard.press('KeyT');
  };
  const run = n => page.evaluate(n => GAME.frames(n), n);
  await tap();
  if (id === 'bianlian') {
    let age = -1;
    for (let i = 0; i < 24 && age < 4; i++) {
      await run(1);
      age = await page.evaluate(() => {
        const F = GAME.G.M.fighters[0];
        return F.mv === 'SN' ? F.mf : -1;
      });
    }
    assert.ok(age >= 4 && age <= 7, `A primeira entrada (${touch ? 'toque' : 'teclado'}) chegou ao quadro ${age}`);
    await tap();
  }
  await run(12);
  const state = await page.evaluate(() => {
    const [A] = GAME.G.M.fighters;
    return { ...GAME.state()[0], device: Input.lastDevice, mask: A.blnMask?.face, stones: A.wqiStones,
      screen: Object.keys(SCREENS).find(key => SCREENS[key] === Screens.top()), phase: GAME.G.M.phase };
  });
  assert.equal(state.device, touch ? 'touch' : 'keyboard');
  assert.ok(state.mv?.startsWith('SN'), JSON.stringify(state));
  if (id === 'bianlian') assert.equal(state.mask, 'blue', JSON.stringify(state));
  if (id === 'weiqi') assert.equal(state.stones?.length, 1, JSON.stringify(state));
  return state;
}

async function verifyMenu(page, id, category) {
  const inspect = () => page.evaluate(() => ({
    screen: Object.keys(SCREENS).find(key => SCREENS[key] === Screens.top()),
    tab: SelectScreen.tab,
    focus: ROSTER_ORDER[SelectScreen.cursor?.[SelectScreen.slot()]],
    p1: SelectScreen.pick?.[0],
    fighter: GAME.G.M?.fighters[0]?.char,
    stage: Screens.top() === StageScreen ? STAGE_ORDER[StageScreen.sel] : GAME.G.stage?.id,
  }));
  const key = async key => {
    await page.keyboard.press(key);
    await page.evaluate(() => GAME.frames(48));
  };
  await page.evaluate(() => GAME.screen('title'));
  await key('ArrowDown');
  await key('Enter');
  assert.equal((await inspect()).screen, 'select');
  for (let i = 0; i < 12 && (await inspect()).tab !== category; i++) await key('KeyE');
  assert.equal((await inspect()).tab, category);
  for (let i = 0; i < 15 && (await inspect()).focus !== id; i++) await key('ArrowRight');
  assert.equal((await inspect()).focus, id);
  await key('Enter');
  assert.equal((await inspect()).p1, id);
  await key('Enter');
  await key('Enter');
  assert.equal((await inspect()).screen, 'stage');
  if (cast[id]) assert.equal((await inspect()).stage, cast[id].stage);
  await key('Enter');
  const next = await inspect();
  if (next.screen === 'versus') await key('Enter');
  const fight = await inspect();
  assert.equal(fight.screen, 'fight');
  assert.equal(fight.fighter, id);
  if (cast[id]) assert.equal(fight.stage, cast[id].stage);
  return fight;
}

const requested = process.argv.slice(2);
const browser = await chromium.launch();
try {
  if (requested[0] === 'input-menu') {
    const desktop = await open(browser);
    const mobile = await open(browser, true);
    for (const [id, spec] of Object.entries(cast)) {
      const keyboard = await browserInput(desktop.page, id, spec.stage, false);
      const touch = await browserInput(mobile.page, id, spec.stage, true);
      const menu = await verifyMenu(desktop.page, id, spec.category);
      console.log(JSON.stringify({ id, keyboard, touch, menu }));
    }
    assert.deepEqual([...desktop.errors, ...mobile.errors], []);
  } else if (requested[0] === 'preview') {
    const id = requested[1];
    assert.ok(cast[id], 'Lutador desconhecido: ' + id);
    const { page, errors } = await open(browser);
    const dir = path.join(evidence, id, 'revisao', 'previa');
    await sheets(page, dir, { id, ...cast[id] }, requested.slice(2).length ? requested.slice(2) : ['vitrine']);
    assert.deepEqual(errors, []);
  } else if (requested[0] === 'probe-frames') {
    const { page, errors } = await open(browser);
    const id = requested[1] || 'yong';
    const dir = path.join(evidence, 'referencias', id);
    await sheets(page, dir, { id, stage: 'necropole', category: 'lendas' },
      ['estados', 'golpes-1', 'combos', 'supremo', 'interface', 'silhueta']);
    console.log(await verifyMenu(page, id, 'lendas'));
    console.log(await browserInput(page, id, 'necropole', false));
    const mobile = await open(browser, true);
    console.log(await browserInput(mobile.page, id, 'necropole', true));
    assert.deepEqual([...errors, ...mobile.errors], []);
  } else if (requested[0] === 'probe') {
    const { page } = await open(browser);
    console.log(JSON.stringify(await page.evaluate(measure, { id: requested[1] || 'yong', stage: cast[requested[1]]?.stage ?? 'temple' }), null, 2));
  } else if (requested[0] === 'refs') {
    const { page, errors } = await open(browser);
    for (const id of refs) await sheets(page, path.join(evidence, 'referencias'), { id, stage: 'lava' }, ['vitrine'], '-' + id);
    assert.deepEqual(errors, []);
    await page.context().close();
  } else {
    for (const id of requested.length ? requested : Object.keys(cast)) {
      assert.ok(cast[id], 'Lutador desconhecido: ' + id);
      const desktop = await open(browser, false, true);
      const mobile = await open(browser, true, true);
      const spec = { id, ...cast[id] };
      const dir = path.join(evidence, id, 'revisao');
      const landscape = await sheets(desktop.page, dir, spec, ['vitrine', 'estados', 'golpes-1', 'golpes-2', 'golpes-3', 'poses-1', 'poses-2', 'poses-3',
        'combos', 'silhueta', 'supremo', 'mecanica', 'interface']);
      const portrait = await sheets(mobile.page, dir, spec, ['supremo', 'mecanica', 'interface'], '-retrato');
      const keyboardInput = await browserInput(desktop.page, id, spec.stage, false);
      const touchInput = await browserInput(mobile.page, id, spec.stage, true);
      const menu = await verifyMenu(desktop.page, id, spec.category);
      const physics = await desktop.page.evaluate(measure, spec);
      const audio = await desktop.page.evaluate(verifyAudio, id);
      const errors = [...desktop.errors, ...mobile.errors];
      await writeFile(path.join(dir, 'chromium.json'), JSON.stringify({ landscape, portrait, keyboardInput, touchInput, menu, physics, audio, errors }, null, 2) + '\n');
      const coverage = (await Promise.all([desktop, mobile].map(({ page }) => page.coverage.stopJSCoverage())))
        .flat().filter(entry => entry.url.includes('/src/') && entry.url.includes(id));
      await writeFile(path.join(dir, 'cobertura-chromium.json'), JSON.stringify(coverage) + '\n');
      await Promise.all([desktop, mobile].map(({ page }) => page.context().close()));
      assert.deepEqual(errors, []);
      assert.equal(landscape['golpes-1'].visible, 49);
      assert.ok(landscape.supremo.damage >= 260);
      assert.ok(landscape.interface.category);
      assert.ok(landscape.interface.moveList);
      assert.ok(landscape.interface.result);
      assert.equal(physics.match.phase, 'matchEnd');
      for (const [probe, foot] of Object.entries(physics.feet)) {
        assert.ok(foot.frames > 0 && foot.d < 1.5, `Deriva do pé plantado em ${probe}: ${foot.d} u`);
      }
      assert.ok(physics.activeDeviation <= 14.0001);
      for (const [name, rope] of Object.entries(physics.ropes)) {
        assert.ok(rope.maxStretch <= 1.15, `Alongamento de ${name}: ${rope.maxStretch}×`);
      }
      assert.ok(Object.values(audio).some(sample => sample.calls && sample.peak), 'Sem áudio exclusivo nas capturas');
      assert.deepEqual(landscape.interface.seal, { color: '#ffb347', label: '5.0' });
      assert.equal(landscape.interface.home, spec.stage);
    }
  }
} finally {
  await browser.close();
}
