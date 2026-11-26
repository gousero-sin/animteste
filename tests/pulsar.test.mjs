// Testes da Pulsara, a Estrela Giratória: o Farol (a volta de 150 − 18 × Giro quadros, o ângulo por âncora que não
// depende de quantas vezes o passo roda, o tiro que sai para onde o feixe aponta e ricocheteia), o Giro (sobe com
// especial e combo, cai com golpe pesado, derrubada e tempo sem acertar), Recolher os Braços, o Glitch, o Magnetar,
// a recusa, cada especial, os dez combos fluidos, o supremo Rajada de Milissegundo, round novo, espelho,
// determinismo nos dois lados, IA, os nomes de som/efeito/evento que ninguém confere e a vista 4.5.
// Rodar: node --test tests/pulsar.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadCosmos, cosmosFiles, COSMOS_IDS } from './cosmos-harness.mjs';
import { playMatch } from './harness.mjs';

const S = loadCosmos('pulsar');
const I = S.IN;
const C = S.CHARS.pulsar;
const period = g => 150 - 18 * g;
const front = a => { const x = ((a % 360) + 360) % 360; return x <= 90 ? x : x < 270 ? x - 180 : x - 360; };

function match(p2 = 'storm', dist = 110, p1 = 'pulsar') {
  const M = S.createMatch({ p1, p2, seed: 3, skipIntro: true });
  const [A, B] = M.fighters;
  A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1;
  S.stepMatch(M, [0, 0]);
  return M;
}
function steps(M, n, a = 0, b = 0) {
  const ev = [];
  for (let i = 0; i < n; i++) {
    S.stepMatch(M, [typeof a === 'function' ? a(i) : a, typeof b === 'function' ? b(i) : b]);
    ev.push(...M.events.map(e => Object.assign({}, e)));
  }
  return ev;
}
const hits = (ev, slot = 0) => ev.filter(e => e.type === 'hit' && e.slot === slot);
const near = (a, b, eps = 0.01) => Math.abs(a - b) <= eps;
// o feixe vai estar em `ang` daqui a `df` quadros (a âncora é estado da simulação: dá para pôr direto)
function aimIn(M, F, ang, df) {
  F.plsSeg = { f0: M.frame + df, a0: ang, rate: 360 / period(F.plsGiro) };
}

test('identidade: motor 4.5, sem arma, kit completo, frases nos especiais, pano físico e perfil de movimento', () => {
  assert.equal(C.engine, 4.5);
  assert.equal(C.R.weapon, null);
  assert.equal(Object.keys(C.moves).length, 49);
  for (const id in C.moves) assert.ok(C.moves[id].name, `${id} sem nome`);
  assert.ok(C.look.cloth.length >= 3);
  for (const id of ['SN', 'SF', 'SB', 'SD', 'SU', 'JS', 'JSD', 'HD', 'X']) assert.ok(C.moves[id].desc && C.moves[id].desc.length > 20, id);
  assert.doesNotMatch(C.desc, /motor/i);
  assert.match(fs.readFileSync(new URL('../src/fighters/draw-pulsar-motion.js', import.meta.url), 'utf8'), /defineMotion\('pulsar', \{/);
});

test('Farol: o round começa com Giro 1 e o feixe em pé; a volta leva 150 − 18 × Giro quadros', () => {
  const M = match('storm', 700), A = M.fighters[0];
  assert.equal(A.plsGiro, 1);
  assert.equal(A.plsAng, 90);
  for (const g of [0, 1, 3, 5]) {
    A.plsGiro = g; steps(M, 2);
    const a0 = A.plsAng;
    steps(M, 30);
    assert.ok(near(A.plsAng - a0, 30 * 360 / period(g), 1e-6), `giro ${g}: ${A.plsAng - a0}`);
  }
  A.plsGiro = 0; A.plsLastHit = M.frame;   // zero não cai mais
});

test('Farol: o ângulo vem do quadro da luta, não de quantas vezes o passo roda (tempo lento ou dobrado)', () => {
  const run = (k) => {
    const M = match('storm', 700), A = M.fighters[0];
    if (k) { A.slowT = 200; A.slowK = k; }
    steps(M, 40);
    return { ang: A.plsAng, frame: M.frame, M, A };
  };
  const base = run(0), fast = run(2), slow = run(0.5);
  assert.equal(fast.ang, base.ang);
  // no tempo lento o passo pode ter pulado o último quadro: o ângulo guardado fica no máximo um quadro atrás
  assert.ok(base.ang - slow.ang >= 0 && base.ang - slow.ang <= 360 / period(1) + 1e-9, `${slow.ang} x ${base.ang}`);
  // rodar o passo duas vezes no mesmo quadro não muda nada
  const a = base.A.plsAng;
  C.onTick(base.M, base.A, base.M.fighters[1]); C.onTick(base.M, base.A, base.M.fighters[1]);
  assert.equal(base.A.plsAng, a);
});

// ---------- o farol no hitstop: o mundo parado não gira o feixe (e ele não salta depois) ----------
// a Pulsara no slot `slot`, a `dist` do oponente, ela sempre à esquerda (o espelho é só o slot)
function farolMatch(slot, dist, other = 'storm') {
  const M = S.createMatch({ p1: slot ? other : 'pulsar', p2: slot ? 'pulsar' : other, seed: 3, skipIntro: true });
  const P = M.fighters[slot], O = M.fighters[1 - slot];
  P.x = -dist / 2; O.x = dist / 2; P.face = 1; O.face = -1;
  S.stepMatch(M, [0, 0]);
  return { M, P, O };
}
const wrap360 = d => ((d % 360) + 360) % 360;
// mira como o aimIn e já põe o ângulo de agora no valor guardado (senão a primeira linha mede a troca de âncora)
function aimNow(M, F, ang, df) {
  aimIn(M, F, ang, df);
  F.plsAng = ang - df * F.plsSeg.rate;
}
// um quadro por linha: o ângulo, se o quadro foi de mundo parado (o hitstop vinha do quadro anterior) e o Giro de antes
function farolTrace(R, slot, n, mine, theirs = () => 0) {
  const { M, P } = R, rows = [], ev = [];
  let prev = { hs: M.hitstop, giro: P.plsGiro, ang: P.plsAng, seg: P.plsSeg.rate };
  for (let i = 0; i < n; i++) {
    const inp = [0, 0];
    inp[slot] = mine(i); inp[1 - slot] = theirs(i);
    S.stepMatch(M, inp);
    ev.push(...M.events.map(e => Object.assign({}, e)));
    // a velocidade que vale neste quadro é a da âncora que vinha do quadro anterior (subiu o Giro, a nova vale no seguinte)
    const shot = M.projectiles.find(q => q.type === 'plsPulse' && q.owner === slot && q.t <= 1);
    const row = { f: M.frame, hs: M.hitstop, giro: P.plsGiro, ang: P.plsAng, seg: P.plsSeg.rate, paused: prev.hs > 0, rate: prev.seg, d: wrap360(P.plsAng - prev.ang), phi: shot ? shot.phi : null };
    rows.push(row); prev = row;
  }
  return { rows, ev };
}
// parado nos quadros de mundo parado; nos vivos, exatamente a velocidade nominal (nunca o salto de 24,5° da revisão)
const NOMINAL = [0, 1, 2, 3, 4, 5].map(g => 360 / period(g));
function farolLiso(rows, label) {
  let paused = 0;
  rows.forEach((r, i) => {
    assert.ok(NOMINAL.some(v => near(v, r.rate, 1e-9)), `${label}: velocidade ${r.rate} fora das seis nominais`);
    if (r.paused) { paused++; assert.ok(r.d < 1e-9, `${label}: quadro ${r.f} (hitstop) girou ${r.d}`); }
    else assert.ok(Math.abs(r.d - r.rate) < 1e-6, `${label}: quadro ${r.f} girou ${r.d.toFixed(2)}°, o nominal é ${r.rate.toFixed(2)}° (linha ${i})`);
  });
  return paused;
}

test('Farol no hitstop: o feixe para com o mundo e volta na velocidade nominal (os dois slots, mesmos ângulos)', () => {
  const runs = [0, 1].map(slot => {
    const R = farolMatch(slot, 90);
    const t = farolTrace(R, slot, 50, i => (i === 0 ? I.HEAVY : 0));
    assert.ok(hits(t.ev, slot).some(e => e.mv === 'H'), `slot ${slot}: o Grand Battement acertou`);
    const paused = farolLiso(t.rows, `slot ${slot}`);
    assert.ok(paused >= 6, `slot ${slot}: só ${paused} quadros de hitstop`);
    // as 50 linhas: só os quadros vivos contam na volta
    const live = t.rows.filter(r => !r.paused).length;
    assert.ok(near(t.rows.reduce((a, r) => a + r.d, 0), live * 360 / period(1), 1e-6));
    return t.rows.map(r => r.ang);
  });
  assert.deepEqual(runs[0], runs[1], 'o slot não muda o feixe');
});

test('Farol no hitstop: três Pulsos seguidos saem no ângulo do feixe, acertam 46 cada e o feixe nunca salta (os dois slots)', () => {
  const runs = [0, 1].map(slot => {
    const R = farolMatch(slot, 600), { M, P, O } = R;
    const all = [], shots = [];
    for (let k = 0; k < 3; k++) {
      aimNow(M, P, 0, C.moves.SN.s);
      const hp0 = O.hp;
      const t = farolTrace(R, slot, 90, i => (i === 0 ? I.SPECIAL : 0));
      const spawn = t.ev.find(e => e.type === 'proj' && e.ptype === 'plsPulse');
      assert.ok(spawn, `slot ${slot}: Pulso ${k + 1} saiu`);
      const h = hits(t.ev, slot);   // a 600, só o Pulso alcança
      assert.equal(h.length, 1, `slot ${slot}: Pulso ${k + 1} acertou uma vez`);
      assert.equal(h[0].dmg, 46);
      assert.equal(hp0 - O.hp, 46);
      farolLiso(t.rows, `slot ${slot}, Pulso ${k + 1}`);
      assert.ok(t.rows.some(r => r.paused), `slot ${slot}: o Pulso ${k + 1} deu hitstop`);
      // o tiro sai no ângulo do feixe da frente do quadro em que nasceu
      const born = t.rows.find(r => r.phi !== null);
      assert.ok(born && near(born.phi, front(born.ang), 1e-9), `slot ${slot}: Pulso ${k + 1} saiu em ${born && born.phi}, o feixe estava em ${born && front(born.ang)}`);
      shots.push(spawn);
      all.push(...t.rows.map(r => r.ang));
    }
    assert.equal(P.plsGiro, 4, 'três especiais que acertam: Giro 1 + 3');
    assert.equal(shots.length, 3);
    return { all };
  });
  assert.deepEqual(runs[0].all, runs[1].all, 'o slot não muda o feixe');
});

test('Farol no hitstop: golpe e Pulso bloqueados também param o feixe sem salto (os dois slots)', () => {
  const runs = [0, 1].map(slot => {
    const back = I.BLOCK;   // o oponente segura a guarda o tempo todo
    const R1 = farolMatch(slot, 90);
    const t1 = farolTrace(R1, slot, 50, i => (i === 0 ? I.HEAVY : 0), () => back);
    assert.ok(t1.ev.some(e => e.type === 'block'), `slot ${slot}: o Grand Battement foi bloqueado`);
    farolLiso(t1.rows, `slot ${slot}, H bloqueado`);
    const R2 = farolMatch(slot, 500), { M, P } = R2;
    aimNow(M, P, 0, C.moves.SN.s);
    const t2 = farolTrace(R2, slot, 80, i => (i === 0 ? I.SPECIAL : 0), () => back);
    assert.ok(t2.ev.some(e => e.type === 'block'), `slot ${slot}: o Pulso foi bloqueado`);
    farolLiso(t2.rows, `slot ${slot}, Pulso bloqueado`);
    return [...t1.rows, ...t2.rows].map(r => r.ang);
  });
  assert.deepEqual(runs[0], runs[1], 'o slot não muda o feixe');
});

test('Farol no hitstop: quem lê o feixe fora do passo dela (HUD, NA MIRA, Magnetar) também o vê parado', () => {
  // um pacote à parte expõe o ângulo "de agora" (plsBeamAng), o mesmo que o mostrador e o projétil do Magnetar leem
  const S2 = loadCosmos('pulsar', 'aiConfig.plsBeamAng = plsBeamAng;');
  const beam = S2.aiConfig.plsBeamAng;
  for (const slot of [0, 1]) {
    const M = S2.createMatch({ p1: slot ? 'storm' : 'pulsar', p2: slot ? 'pulsar' : 'storm', seed: 3, skipIntro: true });
    const P = M.fighters[slot], O = M.fighters[1 - slot];
    P.x = -45; O.x = 45; P.face = 1; O.face = -1;
    S2.stepMatch(M, [0, 0]);
    let prevHs = 0, paused = 0;
    for (let i = 0; i < 50; i++) {
      const inp = [0, 0]; inp[slot] = i === 0 ? S2.IN.HEAVY : 0;
      S2.stepMatch(M, inp);
      // depois de cada quadro, o ângulo "de agora" é o mesmo que a simulação guardou
      assert.ok(near(beam(P, M), P.plsAng, 1e-9), `slot ${slot}, quadro ${M.frame}: HUD ${beam(P, M)} x feixe ${P.plsAng}`);
      if (prevHs > 0) paused++;
      prevHs = M.hitstop;
    }
    assert.ok(paused >= 6, `slot ${slot}: houve hitstop`);
  }
});

// ---------- o relógio efetivo do farol: tempo lento, quadros dobrados, hitstop, super flash e Magnetar juntos ----------
// pacote à parte que expõe o ângulo "de agora" (o que HUD, NA MIRA e Magnetar leem) e a mira prevista da IA
// (só neste pacote: o nascimento de cada Pulso anota o ângulo de saída, mesmo quando ele acerta no quadro em que nasce,
// e cada passo dela é contado em F.plsTestSteps, porque F.sf é o quadro do estado e zera quando o golpe começa)
const S3 = loadCosmos('pulsar', 'aiConfig.plsBeamAng = plsBeamAng; aiConfig.plsPulseAim = typeof plsPulseAim === "function" ? plsPulseAim : null; aiConfig.plsAiHook = plsAiHook; aiConfig.plsShots = []; { const init0 = PROJ.plsPulse.init; PROJ.plsPulse.init = function (M, P, F, O, o) { init0.call(this, M, P, F, O, o); aiConfig.plsShots.push({ slot: F.slot, phi: P.phi }); }; } { const tick0 = CHAR_DEFS.pulsar.onTick; CHAR_DEFS.pulsar.onTick = function (M, F, O) { F.plsTestSteps = (F.plsTestSteps || 0) + 1; return tick0(M, F, O); }; }');
const angClose = (a, b) => { const d = Math.abs(wrap360(a) - wrap360(b)); return Math.min(d, 360 - d) < 1e-6; };
function s3Match(slot, dist, other = 'storm') {
  const M = S3.createMatch({ p1: slot ? other : 'pulsar', p2: slot ? 'pulsar' : other, seed: 3, skipIntro: true });
  const P = M.fighters[slot], O = M.fighters[1 - slot];
  P.x = -dist / 2; O.x = dist / 2; P.face = 1; O.face = -1;
  S3.stepMatch(M, [0, 0]);
  return { M, P, O };
}
// referência independente do código do farol: antes de cada quadro, o mundo está parado para ela (hitstop, cinemática,
// super flash do outro) ou vivo. A cada passo dela, o feixe anda exatamente (quadros vivos desde o passo anterior) × a
// velocidade da âncora que valia; sem passo, não anda. Depois de cada quadro, quem lê fora do passo (HUD, NA MIRA,
// projétil do Magnetar) vê o mesmo ângulo que o desenho (F.plsAng).
function farolModelo(R, slot, n, mine, theirs = () => 0, label = '') {
  const { M, P } = R, beam = S3.aiConfig.plsBeamAng;
  let lastAng = P.plsAng, lastRate = P.plsSeg.rate, live = 0;
  const st = { paused: 0, skipped: 0, ticks: 0, double: 0, magSteps: 0, magHits: 0, afterPause: 0 };
  let pausedBefore = false;
  for (let i = 0; i < n; i++) {
    const pausedForHer = M.hitstop > 0 || !!M.cine || !!(M.freeze && M.freeze.slot !== slot);
    const sf0 = P.plsTestSteps || 0, inp = [0, 0];
    inp[slot] = mine(i); inp[1 - slot] = theirs(i);
    S3.stepMatch(M, inp);
    if (pausedForHer) st.paused++; else live++;
    const where = `${label} slot ${slot}, quadro ${M.frame}`;
    if ((P.plsTestSteps || 0) !== sf0) {
      st.ticks++;
      if (P.plsTestSteps - sf0 > 1) st.double++;
      if (pausedBefore) st.afterPause++;
      assert.ok(angClose(P.plsAng - lastAng, live * lastRate), `${where}: girou ${wrap360(P.plsAng - lastAng).toFixed(3)}°, eram ${live} quadros vivos × ${lastRate.toFixed(3)}°`);
      lastAng = P.plsAng; lastRate = P.plsSeg.rate; live = 0; pausedBefore = false;
    } else {
      if (!pausedForHer) st.skipped++;
      assert.equal(P.plsAng, lastAng, `${where}: sem passo dela, o feixe guardado não pode andar`);
    }
    if (pausedForHer) pausedBefore = true;
    assert.ok(angClose(beam(P, M), P.plsAng), `${where}: HUD/NA MIRA em ${beam(P, M).toFixed(3)}°, o desenho em ${P.plsAng.toFixed(3)}°`);
    const mag = M.projectiles.find(q => q.type === 'plsMagnetar' && q.owner === slot);
    if (mag && !pausedForHer) { st.magSteps++; assert.ok(angClose(mag.prev, P.plsAng), `${where}: Magnetar leu ${mag.prev.toFixed(3)}°, o desenho em ${P.plsAng.toFixed(3)}°`); }
    st.magHits += M.events.filter(e => e.type === 'hit' && e.slot === slot && e.proj).length;
  }
  return st;
}

test('Farol, caso composto: tempo lento + Magnetar + hitstop real, nos dois slots, sem salto e com HUD/NA MIRA/Magnetar no mesmo ângulo', () => {
  for (const k of [0.72, 0.5, 0.34, 2]) {
    const runs = [0, 1].map(slot => {
      const R = s3Match(slot, 300), { P, O } = R;
      O.hp = O.hpMax = 5000;
      P.plsGiro = 5; P.slowT = 5000; P.slowK = k;
      const st = farolModelo(R, slot, 260, i => (i < 3 ? I.HEAVY | I.DOWN : 0), () => 0, `slowK ${k}:`);
      assert.ok(st.magSteps > 30, `slowK ${k}, slot ${slot}: o Magnetar rodou (${st.magSteps})`);
      assert.ok(st.magHits >= 1, `slowK ${k}, slot ${slot}: o Magnetar acertou`);
      assert.ok(st.paused >= 6, `slowK ${k}, slot ${slot}: houve hitstop (${st.paused})`);
      assert.ok(st.afterPause >= 1, `slowK ${k}, slot ${slot}: houve passo logo depois de pausa`);
      if (k < 1) assert.ok(st.skipped >= 10, `slowK ${k}, slot ${slot}: o tempo lento pulou passos (${st.skipped})`);
      else assert.ok(st.double >= 10, `slowK ${k}, slot ${slot}: o passo rodou dobrado (${st.double})`);
      assert.equal(P.plsGiro, 1, 'o Magnetar acabou com a volta');
      return st;
    });
    assert.deepEqual(runs[0], runs[1], `slowK ${k}: o slot não muda nada`);
  }
});

test('Farol, caso composto: golpe que acerta no quadro do passo dela, em tempo lento, não credita quadro parado (todas as fases, os dois slots)', () => {
  // o tempo lento da hex é 0,72: o hitstop entre dois passos vizinhos fazia o feixe andar um quadro a mais (2,73°)
  for (const [btn, dist] of [[I.HEAVY, 70], [I.LIGHT, 80]]) {
    for (const k of [0.72, 0.34]) {
      const runs = [0, 1].map(slot => {
        let paused = 0;
        for (let wait = 0; wait < 6; wait++) {
          const R = s3Match(slot, dist), { P, O } = R;
          O.hp = O.hpMax = 5000;
          P.slowT = 5000; P.slowK = k;
          paused += farolModelo(R, slot, 50 + wait, i => (i >= wait && i < wait + 3 ? btn : 0), () => 0, `golpe ${btn}, slowK ${k}, espera ${wait}:`).paused;
        }
        assert.ok(paused >= 12, `slot ${slot}: houve hitstop (${paused})`);
        return paused;
      });
      assert.equal(runs[0], runs[1]);
    }
  }
});

test('Farol, congelamento: no super flash do oponente o feixe para; no dela, segue girando (os dois slots, também em tempo lento)', () => {
  for (const k of [1, 0.72]) {
    for (const slot of [0, 1]) {
      // o oponente chama o supremo de longe (erra): o super flash congela só ela
      const R = s3Match(slot, 700), { P, O, M } = R;
      if (k < 1) { P.slowT = 5000; P.slowK = k; }
      O.meter = 100;
      const st = farolModelo(R, slot, 120, () => 0, i => (i === 2 ? I.SUPER : 0), `flash do oponente (k ${k}):`);
      assert.ok(st.paused >= 10, `slot ${slot}: o super flash do oponente parou o feixe (${st.paused})`);
      // ela chama o supremo de longe: no super flash dela, o feixe continua
      const R2 = s3Match(slot, 700);
      if (k < 1) { R2.P.slowT = 5000; R2.P.slowK = k; }
      R2.P.meter = 100;
      let frozenTicks = 0;
      const st2 = farolModelo(R2, slot, 60, i => { if (R2.M.freeze && R2.M.freeze.slot === slot) frozenTicks++; return i === 2 ? I.SUPER : 0; }, () => 0, `flash dela (k ${k}):`);
      assert.ok(frozenTicks >= 10 && st2.ticks >= frozenTicks, `slot ${slot}: no flash dela houve passos (${frozenTicks}, ${st2.ticks})`);
    }
  }
});

test('IA: a mira prevista do Pulso é o ângulo em que o tiro de fato sai (sem pausa, no hitstop, no tempo lento e nos dois juntos)', () => {
  const aim = S3.aiConfig.plsPulseAim;
  assert.equal(typeof aim, 'function', 'plsPulseAim existe');
  assert.match(S3.aiConfig.plsAiHook.toString(), /plsPulseAim\(F, M\)/, 'o aiHook usa a mira prevista');
  const log = S3.aiConfig.plsShots;
  const shot = (R, slot) => { const s = log.find(e => e.slot === slot); return s ? { phi: s.phi } : null; };
  for (const k of [1, 0.72, 0.5]) {
    for (const slot of [0, 1]) {
      // sem pausa: de longe, prevê e aperta
      const R = s3Match(slot, 700), { M, P } = R;
      if (k < 1) { P.slowT = 5000; P.slowK = k; }
      for (let i = 0; i < 7; i++) S3.stepMatch(M, [0, 0]);
      log.length = 0;
      const want = aim(P, M);
      let Q = null;
      for (let i = 0; i < 40 && !Q; i++) { const inp = [0, 0]; inp[slot] = i === 0 ? I.SPECIAL : 0; S3.stepMatch(M, inp); Q = shot(R, slot); }
      assert.ok(Q, `k ${k}, slot ${slot}: o Pulso saiu`);
      assert.ok(angClose(Q.phi, want), `k ${k}, slot ${slot}: previu ${want.toFixed(3)}°, saiu ${Q.phi.toFixed(3)}°`);
      // no hitstop: a Ponta de Dedo acerta e o Pulso cancela; a previsão é a mesma em todo quadro parado e é a do tiro
      const R2 = s3Match(slot, 90), M2 = R2.M, P2 = R2.P;
      if (k < 1) { P2.slowT = 5000; P2.slowK = k; }
      log.length = 0;
      let n = 0;
      while (M2.hitstop === 0 && n++ < 40) { const inp = [0, 0]; inp[slot] = n === 1 ? I.LIGHT : 0; S3.stepMatch(M2, inp); }
      assert.ok(M2.hitstop > 0, `k ${k}, slot ${slot}: a Ponta de Dedo deu hitstop`);
      const preds = [aim(P2, M2)];
      let Q2 = null, first = true;
      for (let i = 0; i < 60 && !Q2; i++) {
        const inp = [0, 0]; inp[slot] = first ? I.SPECIAL : 0; first = false;
        S3.stepMatch(M2, inp);
        if (M2.hitstop > 0 && P2.mv === 'L1') preds.push(aim(P2, M2));   // só o hitstop da Ponta de Dedo
        Q2 = shot(R2, slot);
      }
      assert.ok(Q2, `k ${k}, slot ${slot}: o Pulso cancelou a Ponta de Dedo`);
      for (const p of preds) assert.ok(angClose(p, preds[0]), `k ${k}, slot ${slot}: a previsão andou no hitstop (${preds.map(v => v.toFixed(2)).join(', ')})`);
      assert.ok(angClose(Q2.phi, preds[0]), `k ${k}, slot ${slot}: no hitstop previu ${preds[0].toFixed(3)}°, saiu ${Q2.phi.toFixed(3)}°`);
    }
  }
});

test('Farol no hitstop: o nocaute e a troca de round não deixam salto; o round novo recomeça em pé', () => {
  for (const slot of [0, 1]) {
    const R = farolMatch(slot, 90), { M, P, O } = R;
    O.hp = 1;
    const t = farolTrace(R, slot, 30, i => (i === 0 ? I.HEAVY : 0));
    assert.ok(t.ev.some(e => e.type === 'roundKO'), `slot ${slot}: nocaute`);
    farolLiso(t.rows, `slot ${slot}, nocaute`);
    let n = 0;
    while (M.round === 1 && n++ < 600) S.stepMatch(M, [0, 0]);
    assert.equal(M.round, 2);
    // o primeiro passo do round novo refaz a âncora em pé; dali em diante, liso
    S.stepMatch(M, [0, 0]);
    assert.ok(near(P.plsAng, 90, 1e-9), `slot ${slot}: round 2 começou em ${P.plsAng}`);
    assert.equal(P.plsGiro, 1);
    farolLiso(farolTrace(R, slot, 40, () => 0).rows, `slot ${slot}, round 2`);
  }
});

test('Pulso: sai para onde o feixe da frente aponta no quadro do disparo; para baixo ricocheteia uma vez', () => {
  const shoot = (ang) => {
    const M = match('storm', 700), A = M.fighters[0];
    aimIn(M, A, ang, C.moves.SN.s);
    const ev = steps(M, 60, i => (i === 0 ? I.SPECIAL : 0));
    const P = ev.find(e => e.type === 'proj' && e.ptype === 'plsPulse');
    return { P, ev };
  };
  const straight = shoot(0), down = shoot(-40);
  for (const r of [straight, down]) assert.ok(r.P, 'saiu');
  // o projétil guarda o ângulo de saída
  const pulse = (ang) => {
    const M = match('storm', 700), A = M.fighters[0];
    aimIn(M, A, ang, C.moves.SN.s);
    let P = null;
    for (let i = 0; i < 20 && !P; i++) { steps(M, 1, i === 0 ? I.SPECIAL : 0); P = M.projectiles.find(q => q.type === 'plsPulse'); }
    return P;
  };
  const p0 = pulse(0), p60 = pulse(60), pm = pulse(-40), pb = pulse(200);
  assert.ok(Math.abs(p0.phi) < 8 && Math.abs(p0.vy) < 130, `reto ${p0.phi}`);
  assert.ok(p60.phi > 50 && p60.vy < -600, `para cima ${p60.phi}`);
  assert.ok(pm.phi < -30 && pm.vy > 400, `para baixo ${pm.phi}`);
  assert.ok(pb.phi > 10 && pb.phi < 30, `o feixe de trás vira o da frente: ${pb.phi}`);
  assert.ok(p0.vx > 0, 'para a frente dela');
  assert.equal(down.ev.filter(e => e.type === 'plsRicochet').length, 1, 'ricocheteou uma vez');
  assert.ok(!straight.ev.some(e => e.type === 'plsRicochet'));
});

test('Pulso: o tiro reto acerta de longe e vale 1 de Giro', () => {
  const M = match('storm', 420), A = M.fighters[0];
  aimIn(M, A, -4, C.moves.SN.s);
  const ev = steps(M, 50, i => (i === 0 ? I.SPECIAL : 0));
  const h = hits(ev).find(e => e.mv === 'plsPulse');
  assert.ok(h, 'acertou');
  assert.equal(h.dmg, 46);
  assert.equal(A.plsGiro, 2);
  assert.ok(ev.some(e => e.type === 'plsGiroUp' && e.giro === 2));
});

test('Giro: sobe 1 por especial que acerta (uma vez por golpe) e 1 por combo fluido fechado, até 5', () => {
  const M = match('storm', 110), A = M.fighters[0];
  const ev = steps(M, 50, i => (i === 0 ? I.SPECIAL | I.RIGHT : 0));
  assert.equal(hits(ev).filter(e => e.mv === 'SF').length, 3, 'Pirueta Viajante: três acertos');
  assert.equal(A.plsGiro, 2, 'um só de Giro');
  const M2 = match('storm', 100), A2 = M2.fighters[0];
  S.startMoveForTest(M2, A2, 'LC');
  const ev2 = steps(M2, 70);
  assert.ok(hits(ev2).length >= 3);
  assert.equal(A2.plsGiro, 2, 'combo fechado');
  const M3 = match('storm', 110), A3 = M3.fighters[0];
  A3.plsGiro = 5;
  steps(M3, 50, i => (i === 0 ? I.SPECIAL | I.RIGHT : 0));
  assert.equal(A3.plsGiro, 5, 'não passa de 5');
});

test('Giro: golpe pesado levado tira 1 (uma vez por sequência); 360 quadros sem acertar tiram 1', () => {
  const M = match('pulsar', 110), [A, B] = M.fighters;
  A.plsGiro = 3;
  const ev = steps(M, 60, 0, i => (i === 0 ? I.SPECIAL | I.LEFT : 0));   // a outra Pulsara: Pirueta Viajante
  assert.equal(hits(ev, 1).filter(e => e.mv === 'SF').length, 3);
  assert.equal(A.plsGiro, 2, `apanhando: ${A.plsGiro}`);
  assert.ok(ev.some(e => e.type === 'plsGiroDown' && e.slot === 0 && e.why === 'hit'));
  assert.equal(B.plsGiro, 2, 'a outra subiu');
  // parada: cai com o tempo
  const M3 = match('storm', 700), A3 = M3.fighters[0];
  A3.plsGiro = 3;
  steps(M3, 350);
  assert.equal(A3.plsGiro, 3);
  const ev3 = steps(M3, 20);
  assert.equal(A3.plsGiro, 2);
  assert.ok(ev3.some(e => e.type === 'plsGiroDown' && e.why === 'idle'));
  steps(M3, 360);
  assert.equal(A3.plsGiro, 1);
});

test('Giro: ser derrubada tira 1', () => {
  const M = match('storm', 110), A = M.fighters[0];
  A.plsGiro = 4;
  const D = C.onDefend;
  // o caminho de ser derrubada passa pelo estado `down` no passo
  A.st = 'down'; A.plsHurtLock = false;
  C.onTick(M, A, M.fighters[1]);
  assert.equal(A.plsGiro, 3);
  C.onTick(M, A, M.fighters[1]);
  assert.equal(A.plsGiro, 3, 'uma vez por queda');
  // golpe leve levado não tira
  A.st = 'hitstun'; A.plsHurtLock = false;
  D(M, A, M.fighters[1], 'hit', { dmg: 30 });
  assert.equal(A.plsGiro, 3);
  D(M, A, M.fighters[1], 'hit', { dmg: 30, kd: true });
  assert.equal(A.plsGiro, 2);
});

test('Recolher os Braços: segurando, a volta roda no dobro; solto, segue dobrada por 60 quadros', () => {
  const M = match('storm', 700), A = M.fighters[0];
  const base = 360 / period(1);
  steps(M, 12, I.SPECIAL | I.DOWN);
  assert.equal(A.mv, 'SD');
  let a0 = A.plsAng;
  steps(M, 20, I.SPECIAL | I.DOWN);
  assert.ok(near(A.plsAng - a0, 20 * base * 2, 1e-6), `segurando ${(A.plsAng - a0) / 20}`);
  steps(M, 10);
  a0 = A.plsAng;
  steps(M, 20);
  assert.ok(near(A.plsAng - a0, 20 * base * 2, 1e-6), `rabo ${(A.plsAng - a0) / 20}`);
  steps(M, 80);
  a0 = A.plsAng;
  steps(M, 20);
  assert.ok(near(A.plsAng - a0, 20 * base, 1e-6), `normal ${(A.plsAng - a0) / 20}`);
});

test('Glitch: custa 2, o feixe salta para o oponente e o segue por 30 quadros; recarga 90', () => {
  const M = match('storm', 400), [A, B] = M.fighters;
  A.plsGiro = 4;
  const aim = () => Math.atan2((A.y - 100) - (B.y - 90), (B.x - A.x) * A.face) * 180 / Math.PI;
  const ev = steps(M, 2, i => (i === 0 ? I.SPECIAL | I.LEFT : 0), I.UP);
  assert.ok(ev.some(e => e.type === 'plsGlitch' && e.target === 1));
  assert.equal(A.plsGiro, 2);
  // o feixe mira onde o oponente estava no começo do quadro (ela anda antes dele)
  for (let i = 0; i < 24; i++) {
    const want = aim();
    steps(M, 1);
    assert.ok(Math.abs(front(A.plsAng) - want) < 0.5, `quadro ${i}: ${front(A.plsAng)} x ${want}`);
  }
  assert.ok(B.y < -40, 'ele pulou e o feixe foi junto');
  steps(M, 12);
  const a0 = A.plsAng;
  steps(M, 10);
  assert.ok(near(A.plsAng - a0, 10 * 360 / period(2), 1e-6), 'voltou a girar');
  // ainda em recarga
  const ev2 = steps(M, 4, i => (i === 0 ? I.SPECIAL | I.LEFT : 0));
  assert.ok(!ev2.some(e => e.type === 'plsGlitch'), 'recarga');
  assert.equal(A.plsGiro, 2);
  steps(M, 90);
  const ev3 = steps(M, 4, i => (i === 0 ? I.SPECIAL | I.LEFT : 0));
  assert.ok(ev3.some(e => e.type === 'plsGlitch'), 'depois da recarga');
  assert.equal(A.plsGiro, 0);
});

test('Glitch emenda o Pulso: com o feixe longe, o tiro sai na direção do oponente e acerta', () => {
  const M = match('storm', 500), A = M.fighters[0];
  A.plsGiro = 3;
  aimIn(M, A, 80, 8);   // sem o Glitch, o tiro sairia quase reto para cima
  const ev = steps(M, 60, i => (i === 0 ? I.SPECIAL | I.LEFT : i === 6 ? I.SPECIAL : 0));
  assert.ok(ev.some(e => e.type === 'plsGlitch'));
  assert.ok(ev.some(e => e.type === 'proj' && e.ptype === 'plsPulse'), 'atirou');
  assert.ok(hits(ev).some(e => e.mv === 'plsPulse'), 'acertou');
});

test('recusa: Glitch sem 2 de Giro e Magnetar sem Giro 5 avisam e não saem', () => {
  const M = match('storm', 400), A = M.fighters[0];
  A.plsGiro = 1;
  const ev = steps(M, 20, i => (i === 0 ? I.SPECIAL | I.LEFT : 0));
  assert.ok(!ev.some(e => e.type === 'plsGlitch'));
  const dry = ev.find(e => e.type === 'plsDry');
  assert.ok(dry && dry.need === 2 && dry.what === 'SB', 'avisou do Glitch');
  assert.notEqual(A.mv, 'SN', 'a direção não cai no Pulso');
  const M2 = match('storm', 400), A2 = M2.fighters[0];
  A2.plsGiro = 4;
  const ev2 = steps(M2, 20, i => (i === 0 ? I.HEAVY | I.DOWN : 0));
  assert.ok(!ev2.some(e => e.type === 'proj' && e.ptype === 'plsMagnetar'));
  const dry2 = ev2.find(e => e.type === 'plsDry');
  assert.ok(dry2 && dry2.need === 5 && dry2.what === 'HD', 'avisou do Magnetar');
  assert.equal(A2.plsGiro, 4);
});

test('Magnetar: com Giro 5, os dois feixes acertam por uma volta (40, no máximo duas vezes) e o Giro volta a 1', () => {
  const M = match('storm', 260), [A, B] = M.fighters;
  A.plsGiro = 5;
  const hp0 = B.hp;
  const ev = steps(M, 240, i => (i === 0 ? I.HEAVY | I.DOWN : 0));
  assert.ok(ev.some(e => e.type === 'plsMagOn'));
  const mh = hits(ev).filter(e => e.mv === 'plsMagnetar');
  assert.ok(mh.length >= 1 && mh.length <= 2, `${mh.length} acertos`);
  assert.equal(mh[0].dmg, 40);
  assert.ok(hp0 - B.hp <= 80);
  assert.ok(ev.some(e => e.type === 'plsMagOff'));
  assert.equal(A.plsGiro, 1);
  assert.ok(!M.projectiles.some(P => P.type === 'plsMagnetar'), 'acabou com a volta');
});

test('Farol a Pino derruba quem pula; Pião desce de ponta, acerta e quica', () => {
  const M = match('storm', 80), A = M.fighters[0];
  steps(M, 1, 0, I.UP); steps(M, 8);
  const ev = steps(M, 30, i => (i === 0 ? I.SPECIAL | I.UP : 0));
  assert.ok(hits(ev).some(e => e.mv === 'SU'), 'coluna acertou');
  assert.equal(A.plsGiro, 2);
  const M2 = match('storm', 70), A2 = M2.fighters[0];
  steps(M2, 1, I.UP); steps(M2, 10);
  assert.ok(A2.y < -100);
  const ev2 = steps(M2, 40, i => (i === 0 ? I.SPECIAL | I.DOWN : 0));
  assert.ok(hits(ev2).some(e => e.mv === 'JSD'), 'Pião acertou');
  assert.ok(ev2.some(e => e.type === 'proj' && e.ptype === 'plsPulse') === false);
});

test('Arabesque de Costas: a perna de trás sobe em arco, acerta e traz o oponente para 96', () => {
  for (const dist of [110, 150]) {
    const M = match('storm', dist), [A, B] = M.fighters;
    const ev = steps(M, 40, i => (i < 2 ? I.HEAVY | I.LEFT : 0));
    const h = hits(ev).find(e => e.mv === 'HB');
    assert.ok(h, `HB acertou a ${dist}`);
    assert.ok(Math.abs(Math.abs(B.x - A.x) - 96) <= 24, `a ${dist}, ficou a ${Math.round(Math.abs(B.x - A.x))}`);
  }
});

test('Pulso do Alto: o mesmo tiro, no ar, pela direção do feixe', () => {
  const M = match('storm', 600), A = M.fighters[0];
  steps(M, 1, I.UP); steps(M, 6);
  aimIn(M, A, -20, C.moves.JS.s);
  let P = null;
  for (let i = 0; i < 20 && !P; i++) { steps(M, 1, i === 0 ? I.SPECIAL : 0); P = M.projectiles.find(q => q.type === 'plsPulse'); }
  assert.ok(P, 'saiu no ar');
  assert.ok(P.phi < -10 && P.phi > -30, `${P.phi}`);
});

test('os dez combos fluidos conectam 3+ acertos contra storm e monk, a 90 e 110; os ← terminam do outro lado', () => {
  const FIN = { L1: 'LC', LF: 'LCF', LD: 'LCD', LU: 'LCU', LB: 'LCB', K: 'KC', KF: 'KCF', KD: 'KCD', KU: 'KCU', KB: 'KCB' };
  const fails = [];
  for (const p2 of ['storm', 'monk']) for (const dist of [90, 110]) for (const first in FIN) {
    const M = S.createMatch({ p1: 'pulsar', p2, seed: 3, skipIntro: true });
    const [A, B] = M.fighters;
    A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1;
    const bit = first[0] === 'L' ? I.LIGHT : I.KICK, d = first.length > 1 && first !== 'L1' ? first[1] : '';
    let seen = false, n = 0, x0 = 0;
    for (let i = 0; i < 220; i++) {
      const fwd = B.x >= A.x ? I.RIGHT : I.LEFT, back = fwd === I.RIGHT ? I.LEFT : I.RIGHT;
      const dir = d === 'F' ? fwd : d === 'B' ? back : d === 'U' ? I.UP : d === 'D' ? I.DOWN : 0;
      S.stepMatch(M, [dir | (i % 3 === 0 && !seen ? bit : 0), 0]);
      if (A.mv === FIN[first] && !seen) { seen = true; x0 = Math.sign(B.x - A.x); }
      if (seen) n += M.events.filter(e => e.type === 'hit' && e.slot === 0 && e.mv === FIN[first]).length;
    }
    if (!seen || n < 3) fails.push(`${p2} ${dist} ${FIN[first]}: ${seen ? n + ' acertos' : 'não saiu'}`);
    else if (d === 'B' && Math.sign(B.x - A.x) === x0) fails.push(`${p2} ${dist} ${FIN[first]}: não trocou de lado`);
    const mv = C.moves[FIN[first]];
    assert.ok(mv.multi && mv.cancel.includes('X'), `${FIN[first]}: multi e cancela no supremo`);
    assert.ok(mv.hits[mv.hits.length - 1].giro, `${FIN[first]}: o último golpe vale Giro`);
  }
  assert.deepEqual(fails, []);
});

test('supremo: cinemática completa, 250 ou mais, e ela termina com Giro 3', () => {
  for (const g of [0, 5]) {
    const M = match('storm', 240), [A, B] = M.fighters;
    B.hp = B.hpMax = 3000; A.meter = 100; A.plsGiro = g;
    let cine = false;
    const ev = [];
    for (let i = 0; i < 520; i++) {
      S.stepMatch(M, [i === 0 ? I.SUPER : 0, 0]);
      ev.push(...M.events.map(e => Object.assign({}, e)));
      if (M.cine) cine = true;
      if (cine && !M.cine) break;
    }
    assert.ok(cine, 'cinemática');
    assert.ok(ev.some(e => e.type === 'plsBurstOn'));
    assert.ok(3000 - B.hp >= 250, `dano ${3000 - B.hp}`);
    assert.equal(A.plsGiro, 3, `começou com ${g}`);
    assert.ok(Number.isFinite(A.plsAng));
  }
});

test('round novo: o Giro volta a 1, o feixe recomeça do mesmo jeito e Glitch/Magnetar/Recolher zeram', () => {
  const M = S.createMatch({ p1: 'pulsar', p2: 'storm', seed: 4 });
  const A = M.fighters[0];
  const ai = [S.createAI(0, 'aggressive', 7), S.createAI(1, 'aggressive', 8)];
  let phase = M.phase;
  const starts = [];
  for (let f = 0; f < 60 * 60 * 6 && M.phase !== 'matchEnd'; f++) {
    S.stepMatch(M, [S.aiInput(ai[0], M), S.aiInput(ai[1], M)]);
    if (M.phase === 'fight' && phase !== 'fight') starts.push({ round: M.round, giro: A.plsGiro, ang: A.plsAng, mag: A.plsMagEnd, gl: A.plsGlitchEnd < M.frame, fast: A.plsFastEnd < M.frame });
    phase = M.phase;
  }
  assert.ok(starts.length >= 2, 'não houve segundo round');
  for (const s of starts) {
    assert.equal(s.giro, 1, `round ${s.round}: Giro ${s.giro}`);
    assert.equal(s.mag, -1);
    assert.ok(s.gl && s.fast);
    assert.ok(near(s.ang, starts[0].ang, 1e-6), `round ${s.round}: feixe ${s.ang} x ${starts[0].ang}`);
  }
});

test('espelho: pulsar contra pulsar termina, sem estado cruzado', () => {
  const r = playMatch(S, { p1: 'pulsar', p2: 'pulsar', seed: 13 });
  assert.equal(r.M.phase, 'matchEnd');
  for (const F of r.M.fighters) assert.ok(F.plsGiro >= 0 && F.plsGiro <= 5 && Number.isFinite(F.plsAng));
});

test('determinismo: a mesma semente dá a mesma luta, com ela no slot 0 e no slot 1', () => {
  const a = playMatch(S, { p1: 'pulsar', p2: 'tide', seed: 21 }), b = playMatch(S, { p1: 'pulsar', p2: 'tide', seed: 21 });
  assert.equal(a.frames, b.frames);
  assert.deepEqual(a.wins, b.wins);
  const c = playMatch(S, { p1: 'monk', p2: 'pulsar', seed: 22 }), d = playMatch(S, { p1: 'monk', p2: 'pulsar', seed: 22 });
  assert.equal(c.frames, d.frames);
  assert.deepEqual(c.wins, d.wins);
});

test('a IA usa o Farol: atira pela volta, sobe o Giro e usa Glitch ou Magnetar', () => {
  const seen = {};
  for (let k = 0; k < 6; k++) {
    playMatch(S, {
      p1: 'pulsar', p2: ['ronin', 'storm', 'hood'][k % 3], s1: ['aggressive', 'defensive', 'chaotic'][k % 3], s2: 'aggressive', seed: 5 + k * 7,
      onFrame: (M) => { for (const e of M.events) { const n = e.type === 'proj' ? e.ptype : e.type; if (/^pls/.test(n)) seen[n] = (seen[n] || 0) + 1; } },
    });
  }
  assert.ok(seen.plsPulse > 0, 'atira');
  assert.ok(seen.plsGiroUp > 0, 'sobe o Giro');
  assert.ok(seen.plsGlitch > 0 || seen.plsMagOn > 0, 'Glitch ou Magnetar');
});

// ---------- nomes que ninguém confere em tempo de execução ----------
const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const MOVE_SRC = ['pulsar', 'pulsar-special', 'pulsar-plus', 'pulsar-combos'].map(f => read(`src/moves/${f}.js`)).join('\n');
const FX_SRC = ['pulsar', 'pulsar-combo', 'pulsar-cine'].map(f => read(`src/fx/${f}.js`)).join('\n')
  + ['pulsar-rig', 'pulsar', 'pulsar-motion'].map(f => read(`src/fighters/draw-${f}.js`)).join('\n');
const SFX_SRC = read('src/audio/sfx-pulsar.js');

test('todo som, efeito de golpe, impacto, evento e cinemática citado existe', () => {
  const uniq = (src, re) => [...new Set([...src.matchAll(re)].map(m => m[1]))];
  for (const n of uniq(MOVE_SRC + FX_SRC, /(?:sfx: |Sound\.sfx\()'(pls\w+)'/g)) assert.ok(new RegExp(`\\b${n}\\(X, t, g\\)`).test(SFX_SRC), `som ${n}`);
  for (const n of uniq(MOVE_SRC, /\bfx: '(pls\w+)'/g)) assert.ok(new RegExp(`\\b${n}: \\(x, y`).test(FX_SRC), `impacto ${n}`);
  const evLines = MOVE_SRC.split('\n').filter(l => /^\s*ev: \[/.test(l)).join('\n');
  for (const n of uniq(evLines, /\[\d+, '(pls\w+)'\]/g).concat(uniq(MOVE_SRC, /name: '(pls\w+)', o:/g))) assert.ok(new RegExp(`\\b${n}\\(`).test(FX_SRC), `efeito de golpe ${n}`);
  for (const n of uniq(MOVE_SRC, /emit\(M, '(pls\w+)'/g)) assert.ok(new RegExp(`\\b${n}\\(e`).test(FX_SRC), `evento ${n}`);
  for (const n of uniq(MOVE_SRC.slice(MOVE_SRC.indexOf('CINE.plsBurst = {')), /'(plsX\w+)'/g)) assert.ok(new RegExp(`\\b${n}\\(`).test(FX_SRC), `cinemática ${n}`);
  for (const n of uniq(FX_SRC, /Effects\.spawn\('(pls\w+)'/g)) assert.ok(new RegExp(`FXD\\.${n} =`).test(FX_SRC), `desenho ${n}`);
  for (const id of ['plsPulse', 'plsMagnetar']) assert.ok(FX_SRC.includes(`PROJ.${id}.draw`), `desenho do projétil ${id}`);
});

test('a simulação não lê apresentação nem acaso', () => {
  const src = (MOVE_SRC + read('src/fighters/pulsar.js')).replace(/\/\/.*$/gm, '');
  for (const bad of ['Math.random', 'Kairos', 'Date.', 'performance.', 'document.', 'Particles', 'Effects.']) assert.ok(!src.includes(bad), bad);
});

test('todos os sons tocam sem erro', () => {
  const param = () => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, setTargetAtTime() {} });
  const node = () => ({ frequency: param(), detune: {}, gain: param(), Q: {}, pan: param(), playbackRate: param(), connect() {}, start() {}, stop() {} });
  const ac = { currentTime: 0, createOscillator: node, createBufferSource: node, createGain: node, createBiquadFilter: node, createStereoPanner: node, createWaveShaper: () => Object.assign(node(), { curve: null }), createDelay: node, createDynamicsCompressor: node, createConvolver: node };
  const X = { ac, sfx: node(), nb: { duration: 4 }, bb: { duration: 4 }, R: () => 0.5 };
  const { SFX } = vm.runInNewContext(`${read('src/engine/math.js')}\n;${read('src/audio/synth.js')}\n;${read('src/audio/sfx.js')}\n;${SFX_SRC}\n;({ SFX })`);
  const names = Object.keys(SFX).filter(k => k.startsWith('pls'));
  assert.ok(names.length >= 14, `${names.length} sons`);
  for (const k of names) { SFX[k](X, 0, 1); SFX[k](X, 0, 1, { giro: 5 }); }
});

// ---------- a vista 4.5 ----------
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
function viewCtx() {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const all = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]);
  const alien = new RegExp(`fighters/draw-(${COSMOS_IDS.filter(x => x !== 'pulsar').join('|')})(-[a-z]+)?\\.js$`);
  const views = all.filter(f => (/src\/(v2|v3|v4)\/(?!kairos|debris)|fighters\/(ragdoll|view|draw[a-z-]*)\.js/.test(f)) && !alien.test(f));
  const ctx = vm.createContext({ console: { log() {}, error: console.error, warn: (...a) => { throw new Error(a.join(' ')); } }, location: { search: '' },
    Particles: { spawn() {}, burst() {} }, PT: {}, Decals: new Proxy({}, { get: () => () => {} }) });
  const code = [...cosmosFiles('pulsar'), ...views].map(f => `// ---- ${f}\n${fs.readFileSync(path.join(root, f), 'utf8')}`).join('\n;\n');
  const K = vm.runInContext(`${code}\n;({ buildRoster, CHARS, createMatch, stepMatch, createAI, aiInput, makeFighterView, sampleAnim, startMove, NP, IN,
    V45: typeof FighterViewV45 !== 'undefined' ? FighterViewV45 : null, MOTION45: typeof MOTION45 !== 'undefined' ? MOTION45 : null })`, ctx, { filename: 'pulsar-view.js' });
  K.buildRoster();
  return K;
}
function finite(view, label) {
  for (const j of ['hip', 'neck', 'head', 'eF', 'hF', 'eB', 'hB', 'kF', 'fF', 'kB', 'fB']) {
    const p = view.S[j];
    assert.ok(p && Number.isFinite(p[0]) && Number.isFinite(p[1]) && Math.abs(p[0]) < 6000 && Math.abs(p[1]) < 6000, `${label}: ${j} = ${p}`);
  }
}

test('vista 4.5: perfil registrado e esqueleto finito numa partida inteira', () => {
  const K = viewCtx();
  assert.ok(K.MOTION45 && K.MOTION45.pulsar, 'perfil em MOTION45');
  const M = K.createMatch({ p1: 'pulsar', p2: 'storm', seed: 9 });
  const vs = M.fighters.map((F, i) => K.makeFighterView(F, i));
  assert.ok(vs[0] instanceof K.V45, 'vista 4.5');
  const ai = [K.createAI(0, 'aggressive', 19), K.createAI(1, 'chaotic', 23)];
  let f = 0;
  while (M.phase !== 'matchEnd' && f < 60 * 60 * 6) {
    K.stepMatch(M, [K.aiInput(ai[0], M), K.aiInput(ai[1], M)]);
    for (const e of M.events) {
      if (e.type === 'hit') vs[e.target].impulse(e, e.dmg);
      if (e.type === 'block' && vs[e.slot].onBlock) vs[e.slot].onBlock(e);
      if (e.type === 'groundBounce' && vs[e.slot].onBounce) vs[e.slot].onBounce(e);
      if (e.type === 'wallBounce' && vs[e.slot].onSplat) vs[e.slot].onSplat(e);
    }
    for (let i = 0; i < 2; i++) vs[i].step(M.fighters[i], M.hitstop > 0);
    if (f % 2 === 0) finite(vs[0], `quadro ${f} (${M.fighters[0].st} ${M.fighters[0].mv})`);
    f++;
  }
  assert.equal(M.phase, 'matchEnd');
});

for (const id of ['H', 'K', 'L1']) {
  test(`vista 4.5: ${id} chega à pose exata nos quadros ativos`, () => {
    const K = viewCtx();
    const M = K.createMatch({ p1: 'pulsar', p2: 'storm', seed: 3, skipIntro: true });
    const [F, B] = M.fighters; F.x = -350; B.x = 350;
    const view = K.makeFighterView(F, 0), mv = K.CHARS.pulsar.moves[id], A = K.CHARS.pulsar.anims[mv.animId], ref = new Float32Array(K.NP);
    for (let i = 0; i < 20; i++) { K.stepMatch(M, [0, 0]); view.step(F, M.hitstop > 0); }
    K.startMove(M, F, id, 0);
    let actives = 0;
    for (let i = 0; i < mv.total + 30; i++) {
      K.stepMatch(M, [0, 0]); view.step(F, M.hitstop > 0);
      if (F.st === 'attack' && F.mv === id && F.mf >= mv.s && F.mf < mv.s + mv.a) {
        actives++;
        K.sampleAnim(A, F.af, ref);
        for (let k = 0; k < K.NP; k++) assert.equal(view.tgt[k], ref[k], `${id} f${F.mf}: canal ${k}`);
      }
      finite(view, `${id} ${i}`);
    }
    assert.ok(actives >= mv.a, `${id}: ativos não vistos (${actives})`);
  });
}
