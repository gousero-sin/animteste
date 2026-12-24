import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { loadSim, playMatch, simFiles } from './harness.mjs';

const S = loadSim();
const comandos = 'L1 L2 H HF HU K KD JL JK JH JLD JHD JKD SN SF SD SU SB HD HB JS JSD X LF LU LD LB KF KU KB LC LF2 LCF LD2 LCD LU2 LCU LB2 LCB K2 KC KF2 KCF KD2 KCD KU2 KCU KB2 KCB'.split(' ');

test('Vésper é um lutador 5.0 com os 49 golpes em português', () => {
  const C = S.CHARS.vesper;
  assert.ok(C, 'Vésper precisa entrar no elenco');
  assert.equal(C.engine, 5);
  assert.equal(C.name, 'Vésper, o Alfaiate do Abismo');
  assert.deepEqual(Object.keys(C.moves).filter(k => !C.moves[k].hidden).sort(), comandos.slice().sort());
  for (const id of comandos) assert.ok(C.moves[id].name?.length >= 3, id);
  for (const id of ['SN', 'SF', 'SD', 'SU', 'SB', 'JS', 'JSD', 'HD', 'HB', 'X']) {
    assert.ok(C.moves[id].desc?.length > 40, id);
  }
});

function luta(rival = 'tide', distancia = 100, slot = 0) {
  const M = S.createMatch({
    p1: slot === 0 ? 'vesper' : rival, p2: slot === 0 ? rival : 'vesper',
    skipIntro: true, seed: 19,
  });
  const A = M.fighters[slot], D = M.fighters[1 - slot];
  A.x = slot === 0 ? -distancia / 2 : distancia / 2;
  D.x = -A.x;
  S.stepMatch(M, [0, 0]);
  return { M, A, D };
}

function avanca(M, quadros, entrada = [0, 0]) {
  const eventos = [];
  for (let f = 0; f < quadros; f++) {
    S.stepMatch(M, typeof entrada === 'function' ? entrada(f) : entrada);
    eventos.push(...M.events);
  }
  return eventos;
}

test('Ponto Suspenso arma mesmo sem atingir e o nó expira em passos vivos', () => {
  assert.ok(S.CHARS.vesper, 'Vésper precisa entrar no elenco');
  const { M, A } = luta('tide', 600);
  S.startMoveForTest(M, A, 'SD');
  const eventos = avanca(M, 20);
  assert.ok(eventos.some(e => e.type === 'vspKnotArm' && e.mode === 'up'));
  assert.equal(A.vspKnot?.mode, 'up');
  const antes = A.vspKnot.left;
  M.hitstop = 10;
  avanca(M, 10);
  assert.equal(A.vspKnot.left, antes);
  avanca(M, 160);
  assert.ok(!A.vspKnot?.mode);
});

function arma({ M, A, D }, id, distancia = 100) {
  S.startMoveForTest(M, A, id);
  avanca(M, 58);
  A.x = -A.face * distancia / 2;
  D.x = -A.x;
}

function ataque(M, A, id, ate = 110) {
  S.startMoveForTest(M, A, id);
  return avanca(M, ate);
}

test('Subida altera a trajetória, preserva o dano do pesado e gasta um único nó', () => {
  const base = luta();
  const normal = ataque(base.M, base.A, 'H', 22).find(e => e.type === 'hit');
  assert.ok(normal);
  assert.equal(base.D.st, 'hitstun');

  const costura = luta('tide', 470);
  const { M, A, D } = costura;
  arma(costura, 'SD');
  const eventos = ataque(M, A, 'H', 22);
  assert.equal(eventos.find(e => e.type === 'hit')?.dmg, normal.dmg);
  assert.equal(eventos.filter(e => e.type === 'vspKnotHit' && e.mode === 'up').length, 1);
  assert.equal(D.st, 'juggle');
  assert.ok(D.vy < -400);
  assert.ok(!A.vspKnot.mode);
});

test('o nó é conservado na guarda e os dois especiais compartilham a recarga', () => {
  const costura = luta('tide', 470);
  const { M, A } = costura;
  const I = S.IN;
  arma(costura, 'SD');
  avanca(M, 8, [0, I.BLOCK]);
  S.startMoveForTest(M, A, 'H');
  const eventos = avanca(M, 35, [0, I.BLOCK]);
  assert.ok(eventos.some(e => e.type === 'block'));
  assert.equal(A.vspKnot.mode, 'up');
  assert.ok(!eventos.some(e => e.type === 'vspKnotHit'));

  const outro = luta('tide', 600);
  S.startMoveForTest(outro.M, outro.A, 'SD');
  avanca(outro.M, 37);
  S.startMoveForTest(outro.M, outro.A, 'SB');
  assert.ok(!avanca(outro.M, 21).some(e => e.type === 'vspKnotArm'));
  assert.equal(outro.A.vspKnot.mode, 'up');
  avanca(outro.M, 50);
  const seguintes = ataque(outro.M, outro.A, 'SB', 22);
  assert.ok(seguintes.some(e => e.type === 'vspKnotArm' && e.mode === 'down'));
  assert.equal(outro.A.vspKnot.mode, 'down');
});

test('Queda acelera um alvo aéreo em direção ao chão', () => {
  const costura = luta('tide', 470);
  const { M, A, D } = costura;
  arma(costura, 'SB', 90);
  S.startMoveForTest(M, A, 'H');
  avanca(M, 9);
  D.y = -38;
  D.vy = 0;
  D.st = 'air';
  D.gb = true;
  D.wb = true;
  const eventos = avanca(M, 13);
  assert.ok(eventos.some(e => e.type === 'vspKnotHit' && e.mode === 'down'));
  assert.equal(D.st, 'juggle');
  assert.ok(D.vy > 500);
  assert.equal(D.gb, false, 'Queda substitui o quique de chão pendente');
  assert.equal(D.wb, false, 'Queda substitui o quique de parede pendente');
  assert.ok(!avanca(M, 45).some(e => e.type === 'groundBounce'));
});

test('um pesado com Subida confirma superpulo e leve aéreo pelos controles', () => {
  const I = S.IN;
  for (const rival of ['tide', 'koi', 'kane']) for (const slot of [0, 1]) {
    const { M, A } = luta(rival, 96, slot);
    const toque = bits => avanca(M, 1, slot === 0 ? [bits, 0] : [0, bits]);
    assert.ok([...toque(I.DOWN | I.SPECIAL), ...avanca(M, 58)].some(e => e.type === 'vspKnotArm'));
    toque(I.HEAVY);
    let contato;
    for (let f = 0; f < 24 && !contato; f++) contato = avanca(M, 1).find(e => e.type === 'vspKnotHit');
    assert.ok(contato, `${rival}, slot ${slot}: pesado costurado`);
    avanca(M, M.hitstop);
    toque(I.UP);
    for (let f = 0; f < 10 && A.st !== 'air'; f++) avanca(M, 1);
    assert.equal(A.st, 'air');
    toque(I.LIGHT);
    const leve = avanca(M, 14).find(e => e.type === 'hit' && e.slot === slot && e.mv === 'JL');
    assert.ok(leve && leve.combo >= 2, `${rival}, slot ${slot}: continuação aérea`);
  }
});

test('a Costura reproduz o mesmo replay e espelha o contato nos dois slots', () => {
  for (const rival of ['tide', 'koi', 'kane', 'vesper']) {
    const esq = luta(rival, 580, 0);
    const dir = luta(rival, 580, 1);
    arma(esq, 'SD');
    arma(dir, 'SD');
    const replay = structuredClone(esq.M);
    const eh = ataque(esq.M, esq.A, 'H', 22).find(e => e.type === 'vspKnotHit');
    const ed = ataque(dir.M, dir.A, 'H', 22).find(e => e.type === 'vspKnotHit');
    const er = ataque(replay, replay.fighters[0], 'H', 22).find(e => e.type === 'vspKnotHit');
    assert.ok(eh && ed && er, rival);
    assert.equal(eh.mode, ed.mode, rival);
    assert.ok(Math.abs(esq.D.vx + dir.D.vx) < 1e-7, rival);
    assert.ok(Math.abs(esq.D.vy - dir.D.vy) < 1e-7, rival);
    assert.equal(esq.D.hp, dir.D.hp, rival);
    assert.deepEqual(JSON.parse(JSON.stringify(replay)), JSON.parse(JSON.stringify(esq.M)), rival);
  }
});

test('dois Vésper gastam seus próprios nós numa troca simultânea de pesados', () => {
  const { M, A, D } = luta('vesper', 600);
  S.startMoveForTest(M, A, 'SD');
  S.startMoveForTest(M, D, 'SB');
  avanca(M, 56);
  assert.equal(A.vspKnot.mode, 'up');
  assert.equal(D.vspKnot.mode, 'down');
  A.x = -49; D.x = 49;
  S.startMoveForTest(M, A, 'H');
  S.startMoveForTest(M, D, 'H');
  const contatos = avanca(M, 20).filter(e => e.type === 'vspKnotHit');
  assert.deepEqual(contatos.map(e => [e.slot, e.target, e.mode]), [[0, 1, 'up'], [1, 0, 'down']]);
  assert.ok(!A.vspKnot.mode && !D.vspKnot.mode);
});

test('dez rotas completas encadeiam pelos controles, nos dois slots', () => {
  const I = S.IN;
  const rotas = [
    ['L1', 'L2', 'LC'], ['LF', 'LF2', 'LCF'], ['LD', 'LD2', 'LCD'], ['LU', 'LU2', 'LCU'], ['LB', 'LB2', 'LCB'],
    ['K', 'K2', 'KC'], ['KF', 'KF2', 'KCF'], ['KD', 'KD2', 'KCD'], ['KU', 'KU2', 'KCU'], ['KB', 'KB2', 'KCB'],
  ];
  for (const rival of ['tide', 'koi', 'kane']) for (const slot of [0, 1]) for (const [inicio, segundo, fim] of rotas) {
    const { M, A } = luta(rival, 106, slot);
    const tecla = inicio.startsWith('L') ? I.LIGHT : I.KICK;
    const entradas = avanca(M, 175, f => {
      const botoes = [0, 0];
      const frente = A.face > 0 ? I.RIGHT : I.LEFT;
      const tras = A.face > 0 ? I.LEFT : I.RIGHT;
      const direcao = { F: frente, B: tras, D: I.DOWN, U: I.UP }[inicio[1]] ?? 0;
      botoes[slot] = direcao | (f < 100 && f % 3 === 0 ? tecla : 0);
      return botoes;
    });
    const golpes = entradas.filter(e => e.slot === slot && e.type === 'hit');
    let marco = 0;
    for (const id of [inicio, segundo, fim]) {
      marco = golpes.findIndex((e, i) => i >= marco && e.mv === id) + 1;
      assert.ok(marco > 0, `${rival}, slot ${slot}, ${id}: ${golpes.map(e => e.mv).join(' › ')}`);
    }
  }
});

test('O Mundo pelo Avesso dá ao menos 260 de dano isolado nos três rivais', () => {
  for (const rival of ['tide', 'koi', 'kane']) {
    const { M, A, D } = luta(rival, 112);
    const vida = D.hp;
    A.meter = 100;
    const eventos = ataque(M, A, 'X', 410);
    assert.ok(eventos.some(e => e.type === 'cineHit'), rival);
    assert.equal(vida - D.hp, 284, rival);
  }
});

test('cada golpe conecta em um alvo parado em pelo menos uma distância de uso', () => {
  const I = S.IN;
  const aereos = {
    JL: I.LIGHT, JK: I.KICK, JH: I.HEAVY,
    JLD: I.LIGHT | I.DOWN, JHD: I.HEAVY | I.DOWN, JKD: I.KICK | I.DOWN,
    JS: I.SPECIAL, JSD: I.SPECIAL | I.DOWN,
  };
  const faltaram = [];
  for (const id of comandos) {
    if (id === 'X') continue;
    let acertou = false;
    for (const distancia of [72, 96, 125, 170, 240, 310, 420, 510]) {
      if (acertou) break;
      for (const espera of aereos[id] ? [6, 10, 16, 23, 30, 36, 40] : [0]) {
        const { M, A } = luta('kane', distancia);
        if (aereos[id]) {
          avanca(M, 1, [I.UP, 0]);
          avanca(M, espera);
          avanca(M, 1, [aereos[id], 0]);
        } else S.startMoveForTest(M, A, id);
        if (avanca(M, 120).some(e => e.slot === 0 && e.type === 'hit')) {
          acertou = true;
          break;
        }
      }
    }
    if (!acertou) faltaram.push(id);
  }
  assert.deepEqual(faltaram, []);
});

test('a onda de Selo de Piso só acerta após o pouso', () => {
  const { M, A, D } = luta('tide', 140);
  const s = S.spawnProjectile(M, A, D, 'vspSeal', {});
  s.x = D.x - 18;
  s.y = -115;
  assert.equal(S.PROJ.vspSeal.active(s), false);
  const vida = D.hp;
  while (!s.vspGround && !s.dead && s.t < 120) {
    assert.equal(D.hp, vida, 'a esfera em queda ainda é inofensiva ao lutador');
    S.stepMatch(M, [0, 0]);
  }
  assert.ok(s.vspGround, 'a esfera precisa chegar ao chão');
  assert.equal(S.PROJ.vspSeal.active(s), true);
  assert.equal(vida - D.hp, 54);
});

test('a IA usa a costura na maioria da amostra e termina as lutas nos níveis de referência', () => {
  const amostra = ['tide', 'koi', 'kane', 'storm', 'monk', 'wind', 'ronin', 'hex'];
  for (const nivel of [4, 8]) {
    let usos = 0;
    for (const [i, rival] of amostra.entries()) {
      const slot = i % 2;
      let armou = false;
      const r = playMatch(S, {
        p1: slot ? rival : 'vesper', p2: slot ? 'vesper' : rival,
        l1: nivel, l2: nivel, seed: 300 + 17 * i + slot * 3,
        onFrame(M) { armou ||= M.events.some(e => e.slot === slot && e.type === 'vspKnotArm'); },
      });
      assert.equal(r.M.phase, 'matchEnd', `nível ${nivel}, rival ${rival}`);
      if (armou) usos++;
    }
    assert.ok(usos > amostra.length / 2, `nível ${nivel}: ${usos}/${amostra.length} lutas com nó`);
  }
});

const fonte = arquivo => readFileSync(new URL('../' + arquivo, import.meta.url), 'utf8');

test('o grimório indica o dano de Chão ao Meio e do supremo completo', () => {
  const badge = vm.runInNewContext(fonte('src/ui/movelist.js') + '\nmoveBadge;', { SCREENS: {} });
  assert.equal(badge(S.CHARS.vesper.moves.HD).text, 'DANO 77');
  assert.equal(badge(S.CHARS.vesper.moves.X).text, 'SUPREMO · 284');
});

test('Vésper entra na aba Sombras com casa no Abismo Violeta', () => {
  const menu = fonte('src/ui/menus.js');
  const selecao = fonte('src/ui/select.js');
  const roster = vm.runInNewContext(menu.match(/const ROSTER_ORDER = (\[[^\n]*\])/)[1]);
  const abas = vm.runInNewContext(selecao.match(/const CHAPTER_SPEC = (\[[\s\S]*?\]);/)[1]);
  const casas = vm.runInNewContext('(' + selecao.match(/const HOME_STAGE = (\{[^\n]*\})/)[1] + ')');
  assert.equal(roster.filter(id => id === 'vesper').length, 1);
  assert.equal(abas.filter(aba => aba.ids?.includes('vesper')).map(aba => aba.id).join(','), 'sombras');
  assert.equal(casas.vesper, 'abismo');
});

function carregaVista() {
  const arquivos = [...fonte('index.html').matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]);
  const vista = arquivos.filter(f =>
    /src\/(v2|v3|v4|v5)\/(?!kairos|debris)|fighters\/(ragdoll|view|draw[a-z0-9-]*)\.js/.test(f));
  const ctx = vm.createContext({
    console, location: { search: '' }, Particles: { spawn() {}, burst() {} }, PT: {},
    Decals: new Proxy({}, { get: () => () => {} }),
  });
  const codigo = [...simFiles(), ...vista].map(fonte).join('\n;\n');
  return vm.runInContext(`${codigo}
    const SCREENS = {}, ROSTER_ORDER = ['vesper'];
    ${fonte('src/ui/select.js')}
    buildRoster();
    ({ CHARS, Puppet, FighterViewV5, MG_DEV_MAX, createMatch, stepMatch, createAI, aiInput, makeFighterView });
  `, ctx, { filename: 'vista-vesper.js' });
}

function canvasFinito() {
  const gradiente = { addColorStop() {} };
  const alvo = {
    canvas: { width: 1280, height: 720 },
    getTransform: () => ({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 }),
    measureText: () => ({ width: 12 }),
    createLinearGradient: () => gradiente,
    createRadialGradient: () => gradiente,
    createPattern: () => null,
    getLineDash: () => [],
  };
  const desenha = (...args) => args.forEach(arg => {
    if (typeof arg === 'number') assert.ok(Number.isFinite(arg), `coordenada Canvas inválida: ${arg}`);
  });
  return new Proxy(alvo, { get: (obj, k) => obj[k] ?? desenha });
}

test('MoveGo mantém juntas finitas e o Puppet renderiza sem estado de partida', () => {
  const K = carregaVista();
  assert.equal(typeof K.CHARS.vesper.look.attach, 'function');
  const M = K.createMatch({ p1: 'vesper', p2: 'tide', seed: 9, skipIntro: true });
  const A = M.fighters[0];
  const vista = K.makeFighterView(A, 0);
  assert.ok(vista instanceof K.FighterViewV5);
  const ia = [K.createAI(0, 'aggressive', 32, 4), K.createAI(1, 'defensive', 48, 4)];
  const juntas = ['hip', 'neck', 'head', 'eF', 'hF', 'eB', 'hB', 'kF', 'fF', 'kB', 'fB'];
  let maiorDesvio = 0, ativos = 0;
  for (let f = 0; f < 15000 && M.phase !== 'matchEnd'; f++) {
    K.stepMatch(M, ia.map(ai => K.aiInput(ai, M)));
    for (const e of M.events) {
      if (e.type === 'hit' && e.target === 0) vista.impulse(e, e.dmg);
      if (e.type === 'block' && e.slot === 0) vista.onBlock(e);
      if (e.type === 'groundBounce' && e.slot === 0) vista.onBounce(e);
      if (e.type === 'wallBounce' && e.slot === 0) vista.onSplat(e);
    }
    vista.step(A, M.hitstop > 0);
    for (const j of juntas) assert.ok(vista.S[j].every(Number.isFinite), `quadro ${f}, junta ${j}`);
    const corpo = vista.body;
    if (corpo.mode === 'active' && corpo.lastT) {
      ativos++;
      maiorDesvio = Math.max(maiorDesvio, corpo.rig.deviation(corpo.lastT) / corpo.R.s);
    }
  }
  assert.equal(M.phase, 'matchEnd');
  assert.ok(ativos > 30);
  assert.ok(maiorDesvio <= K.MG_DEV_MAX + 1e-6, `desvio ativo ${maiorDesvio}`);

  const puppet = new K.Puppet('vesper', 0);
  const canvas = canvasFinito();
  for (let f = 0; f < 70; f++) {
    if (f === 20) puppet.play(K.CHARS.vesper.moves.H.animId);
    puppet.step();
    puppet.draw(canvas, 320, 340, 1, f / 60);
  }
});
