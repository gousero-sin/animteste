// Lutador: máquina de estados determinística (60 Hz). Só dados e regras, sem desenho.
// Estados: idle, walk, run, brake, dash, backdash, prejump, air, land, attack, block, blockstun,
// parry, hitstun, juggle, frozen, thaw, down, getup, tech, airRecover, gbreak, parried, ko, koDown,
// intro, victory, timeLose (+ cine e grabbed para supremos e agarrões; rope e zip, pendurado na corda e na
// tirolesa, em src/engine/cordas.js; ledge e ledgeUp, pendurado na beirada e subindo, em src/engine/plataformas.js).
'use strict';

const IB_LEN = 32, IB_MASK = IB_LEN - 1;   // potência de 2: o anel anda com máscara
const BUFFER = 7;          // quadros de buffer de entrada para golpes
const PARRY_WIN = 7;       // janela curta do aparo perfeito
const GROUND_FRICTION = 3400;
const HAND_MOVE_RE = /^(J?[LHS])/; // golpes de mão e especiais: travados por lockHandT
const HIST_LEN = 90;               // quadros de passado guardado por lutador (1,5 s)
const BIT_IDX = b => 31 - Math.clz32(b);

function charOf(F) { return CHARS[F.char]; }
function statsOf(F) { return CHARS[F.char].stats; }
function moveOf(F) { return F.mv ? CHARS[F.char].moves[F.mv] : null; }

function createFighter(slot, charId, x, face) {
  const C = CHARS[charId];
  if (!C) throw new Error('personagem desconhecido ' + charId);
  return {
    slot, char: charId,
    x, y: 0, vx: 0, vy: 0, face,
    st: 'idle', sf: 0, anim: 'idle', af: 0, aseq: 0,
    hp: C.stats.hp, hpMax: C.stats.hp, meter: 0, stamina: 100, stamT: 99,
    jumps: 0, grav: 1, runJump: false, wdir: 0, landLag: 4, airDash: 0, wall: 0, wallT: 0, adDir: 0,
    ib: new Array(IB_LEN).fill(0), ibh: 0, used: new Array(16).fill(-99), mvAt: 0, strAt: 0, sealT: 0,
    // golpe atual
    mv: null, mf: 0, hitMask: 0, connected: false, confirmed: false, chargeT: 0, chargeLv: 0, lastMv: null,
    str: [], // golpes já usados na sequência atual (cada um entra uma vez por combo)
    // defesa e atordoamento
    stunT: 0, inv: 0, pinv: 0, armorT: 0, noPush: 0,
    juggle: 0, wb: false, gb: false, wbUsed: false, gbUsed: false,
    comboHits: 0, comboDmg: 0, frozenT: 0, techDir: 0, counter: 0,
    // tempo próprio (campo gravitacional)
    slowT: 0, slowK: 1, tacc: 0,
    // grilhão (Carcereiro do Inferno): preso na corrente de boundBy, no máximo a boundLen dele
    boundT: 0, boundBy: -1, boundLen: 0,
    koed: false, wins: 0,
    // recursos de alguns lutadores: passado guardado (posições), recargas por golpe (cd),
    // lentidão de caminhada (moveK por moveT quadros) e trava de mãos (lockHandT)
    hist: [], cd: {}, moveK: 1, moveT: 0, lockHandT: 0,
    // atraso de entrada (Senhor do Sono): quadros entre o comando e o lutador; vale igual para humano e IA
    inDelay: 0, inQ: [], inLast: 0,
  };
}

// ---------- buffer de entrada ----------
function pushInput(F, bits) {
  F.ibh = (F.ibh + 1) % IB_LEN;
  F.ib[F.ibh] = bits;
}
// comandos atrasados por F.inDelay quadros. Sem atraso e com a fila vazia, o comando passa direto (nenhum outro lutador muda)
function delayInput(F, bits) {
  if (!F.inDelay && !F.inQ.length) return bits;
  F.inQ.push(bits);
  if (F.inQ.length <= F.inDelay) return F.inLast;   // o atraso cresceu: repete o último, para o botão segurado não soltar sozinho
  let out = 0;
  while (F.inQ.length > F.inDelay) out |= F.inQ.shift();
  F.inLast = out;
  return out;
}
function inAt(F, k) { return F.ib[(F.ibh - k) & IB_MASK]; }
function held(F, mask) { return (inAt(F, 0) & mask) !== 0; }
const fwdBit = F => (F.face > 0 ? IN.RIGHT : IN.LEFT);
const backBit = F => (F.face > 0 ? IN.LEFT : IN.RIGHT);

// borda de pressionamento ainda não consumida nos últimos n quadros (retorna o bit)
// botão apertado nos últimos n quadros e ainda não usado: o bit e há quantos quadros (k)
// (é a função mais chamada da simulação: lê o anel direto)
function pressedAt(M, F, mask, n, fifo) {
  const ib = F.ib, head = F.ibh;
  for (let i = 0; i < n; i++) {
    const k = fifo ? n - 1 - i : i;
    const edge = ib[(head - k) & IB_MASK] & ~ib[(head - k - 1) & IB_MASK] & mask;
    if (!edge) continue;
    const fr = M.frame - k;
    for (let b = edge; b; b &= b - 1) {
      const low = b & -b;
      if (fr > F.used[BIT_IDX(low)]) return { bit: low, k };
    }
  }
  return null;
}
function pressed(M, F, mask, n) { const p = pressedAt(M, F, mask, n); return p ? p.bit : 0; }
function consume(M, F, mask) {
  for (let b = mask; b; b &= b - 1) F.used[BIT_IDX(b & -b)] = M.frame;
}
function consumeAt(F, mask, frame) {
  for (let b = mask; b; b &= b - 1) F.used[BIT_IDX(b & -b)] = frame;
}
function pressCount(F, bit, n) {
  let c = 0;
  for (let k = 0; k < n; k++) if ((inAt(F, k) & bit) && !(inAt(F, k + 1) & bit)) c++;
  return c;
}

// toque duplo: pressionou agora (ou há 1 quadro) e já havia pressionado e soltado pouco antes
function doubleTap(M, F, bit) {
  let k = 0;
  const edgeAt = j => (inAt(F, j) & bit) && !(inAt(F, j + 1) & bit) && (M.frame - j) > F.used[BIT_IDX(bit)];
  while (k < 2 && !edgeAt(k)) k++;
  if (k >= 2) return false;
  let released = false;
  for (let j = k + 1; j < k + 15; j++) {
    if (!(inAt(F, j) & bit)) released = true;
    else if (released && edgeAt(j)) return true;
  }
  return false;
}

// ---------- estados ----------
function setState(F, st) { F.st = st; F.sf = 0; }
function playAnim(F, id, restart = true) {
  if (F.anim === id && !restart) return;
  F.anim = id; F.af = 0; F.aseq++;
}
function go(F, st, anim) { setState(F, st); playAnim(F, anim || st); }
// chão sob o lutador: 0, ou o topo da plataforma em que ele pousaria agora (F.pltG, escrito só por
// src/engine/plataformas.js com a chave Regras de palco; sem ela F.pltG não existe e o chão é sempre 0)
function pisoY(F) { return F.pltG || 0; }

function toNeutral(F, O) {
  F.mv = null; F.stunT = 0; F.juggle = 0; F.wb = false; F.gb = false; F.wbUsed = false; F.gbUsed = false;
  F.comboHits = 0; F.comboDmg = 0; F.grav = 1; F.noPush = 0; F.str = [];
  if (O) faceOpponent(F, O);
  if (F.y < pisoY(F)) go(F, 'air', 'fall');
  else go(F, 'idle');
}

function faceOpponent(F, O) {
  // perdido (gancho genérico, F.noTurnT quadros): o lutador não se vira sozinho para o oponente. Quem usa: o Curupira
  if (F.noTurnT > 0) return;
  const dx = O.x - F.x;
  if (Math.abs(dx) > 4) F.face = dx > 0 ? 1 : -1;
}

// passado guardado: a posição de cada quadro (golpes que voltam no tempo leem daqui)
function histPush(F) {
  F.hist.push({ x: F.x, y: F.y, face: F.face });
  if (F.hist.length > HIST_LEN) F.hist.shift();
}
// posição de `back` quadros atrás; null se ainda não há tanto passado
function histAt(F, back) {
  const i = F.hist.length - 1 - back;
  return i >= 0 ? F.hist[i] : null;
}

function emit(M, type, F, o) {
  M.events.push(Object.assign({ type, slot: F.slot, x: F.x, y: F.y, face: F.face, char: F.char }, o));
}

function startJump(M, F) {
  consume(M, F, IN.UP | IN.JUMP);
  if (F.noJump > 0) { emit(M, 'jumpDenied', F); return; }
  F.runJump = F.st === 'run' || F.st === 'dash';
  go(F, 'prejump');
}

function startDash(M, F, dir) {
  consume(M, F, IN.DASH | IN.LEFT | IN.RIGHT);
  if (dir > 0) { go(F, 'dash'); emit(M, 'dash', F, { dir: 1 }); }
  else { go(F, 'backdash'); emit(M, 'dash', F, { dir: -1 }); }
}

// ---------- golpes ----------
function canSupreme(F) { return F.meter >= 100; }

function moveInput(M, F, air, allow, chain, buf = BUFFER) {
  const C = charOf(F);
  const slots = air ? AIR_SLOTS : GROUND_SLOTS;
  const fifo = buf > BUFFER; // fila da sequência: entre soco e chute sai primeiro o toque mais antigo
  let first = null;
  for (const [slot, mask, req] of slots) {
    const id = (chain && chain[slot]) || slot; // leve > leve: L1 vira L2 durante o L1
    const mv = C.moves[id];
    if (!mv) continue;
    if (allow && !allow(id, mv)) continue;
    if (F.lockHandT > 0 && HAND_MOVE_RE.test(id)) continue; // braço travado: sem golpe de mão nem especial
    if (F.cd[id] > 0) continue;                              // golpe em recarga
    if (C.canStart && !C.canStart(M, F, id, mv)) continue;   // o próprio lutador pode recusar o golpe
    if ((id === 'X' || id === 'JX') && !canSupreme(F)) continue;
    // selado pelo exorcista: sem especiais nem supremo até o selo passar
    if (F.sealT > 0 && (mv.special || mv.super)) continue;
    if (req === 'combo') {
      // dois botões juntos (especial + pesado)
      if (pressed(M, F, IN.SPECIAL, 3) && pressed(M, F, IN.HEAVY, 3)) return { id, mask };
      continue;
    }
    const p = pressedAt(M, F, mask, buf, fifo);
    if (!p) continue;
    // vale a direção que estava apertada junto com o botão (a fila do golpe pode ter alguns quadros)
    if (req && req !== relDirAt(F, p.k)) continue;
    const r = { id, mask: p.bit, k: p.k };
    // pesado, especial e supremo continuam com prioridade; soco e chute seguem a ordem dos toques
    if (!fifo || (mask !== IN.LIGHT && mask !== IN.KICK)) return r;
    if (!first || r.k > first.k) first = r;
  }
  return first;
}

// k = idade do toque usado: toques mais novos que ele continuam na fila para o próximo golpe
function startMove(M, F, id, mask, k = 0) {
  const mv = charOf(F).moves[id];
  // soco ou chute tirado da fila: o toque mais novo do outro botão continua valendo
  const keep = k > 0 && (mask === IN.LIGHT || mask === IN.KICK) ? IN.LIGHT | IN.KICK : mask || 0;
  consume(M, F, IN_ATK & ~keep);
  if (keep) consumeAt(F, keep, M.frame - k);
  if (mv.cost) F.meter = Math.max(0, F.meter - mv.cost);
  if (F.st !== 'attack') { F.str = []; F.strAt = M.frame; }
  F.str.push(id);
  setState(F, 'attack');
  F.mv = id; F.mf = 0; F.hitMask = 0; F.connected = false; F.confirmed = false; F.mvAt = M.frame;
  F.chargeT = 0; F.chargeLv = 0; F.chargeDone = false; F.lastMv = id; F.pinv = 0; F.armorT = 0;
  if (mv.cd) F.cd[id] = mv.cd;
  if (charOf(F).onStart) charOf(F).onStart(M, F, M.fighters[1 - F.slot], id, mv);
  if (!mv.keepMomentum) F.vx *= mv.air ? 1 : 0.35;
  playAnim(F, mv.animId);
  emit(M, 'move', F, { id, mv: mv.id });
  if (mv.super) startSuperFlash(M, F, mv);
  return true;
}

function tryAttack(M, F, air) {
  const r = moveInput(M, F, air);
  if (!r) return false;
  if (air !== !!charOf(F).moves[r.id].air) return false;
  return startMove(M, F, r.id, r.mask);
}

function cancelTargets(F, mv) {
  const set = new Set(mv.cancel || []);
  return (id, m) => {
    if (F.str.includes(id)) return false;
    if (set.has(id)) return true;
    if (set.has('S') && m.special) return true;
    if (set.has('X') && (id === 'X' || id === 'JX')) return true;
    // no chão, soco e chute emendam um no outro nas duas ordens (o soco depois do chute também)
    if (mv.tierCancel && !mv.air && !m.air && mv.tier === 2 && m.tier === 1) return true;
    return mv.tierCancel && m.tier >= mv.tier && m.tier > 0;
  };
}

function velAt(keys, f) {
  if (f <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    if (f <= keys[i][0]) {
      const [f0, v0] = keys[i - 1], [f1, v1] = keys[i];
      return f1 > f0 ? v0 + (v1 - v0) * (f - f0) / (f1 - f0) : v1;
    }
  }
  return keys[keys.length - 1][1];
}

// ações disponíveis em pé e livre (parado, andando, aterrissado)
function groundActions(M, F, O) {
  if (tryAttack(M, F, false)) return true;
  if (held(F, IN.BLOCK)) { go(F, 'block'); return true; }
  if (pressed(M, F, IN.UP | IN.JUMP, 4)) { startJump(M, F); return true; }
  const fb = fwdBit(F), bb = backBit(F);
  if (doubleTap(M, F, fb) || (pressed(M, F, IN.DASH, 3) && !held(F, bb))) { startDash(M, F, 1); return true; }
  if (doubleTap(M, F, bb) || (pressed(M, F, IN.DASH, 3) && held(F, bb))) { startDash(M, F, -1); return true; }
  void O;
  return false;
}

const ST = {};

ST.idle = ST.walk = (M, F, O) => {
  faceOpponent(F, O);
  if (groundActions(M, F, O)) return;
  const s = statsOf(F);
  const fwd = held(F, fwdBit(F)), back = held(F, backBit(F));
  if (fwd !== back) {
    const dir = fwd ? 1 : -1;
    F.vx = approach(F.vx, dir * F.face * (dir > 0 ? s.walkF : s.walkB) * F.moveK, 4200 * DT);
    F.wdir = dir;
    if (F.st !== 'walk') { setState(F, 'walk'); playAnim(F, 'walk', false); }
  } else {
    F.vx = approach(F.vx, 0, GROUND_FRICTION * DT);
    if (F.st !== 'idle') { setState(F, 'idle'); playAnim(F, 'idle', false); }
  }
};

ST.block = (M, F, O) => {
  faceOpponent(F, O);
  F.vx = approach(F.vx, 0, GROUND_FRICTION * DT);
  if (!held(F, IN.BLOCK)) { go(F, 'idle'); return; }
  // sair do bloqueio com ataque (punição) ou dash para trás
  if (F.sf > 1 && tryAttack(M, F, false)) return;
  if (doubleTap(M, F, backBit(F))) startDash(M, F, -1);
};

ST.blockstun = (M, F, O) => {
  F.vx = approach(F.vx, 0, GROUND_FRICTION * 0.8 * DT);
  if (F.sf >= F.stunT) {
    if (held(F, IN.BLOCK)) go(F, 'block');
    else toNeutral(F, O);
  }
};

ST.parry = (M, F, O) => {
  F.vx = approach(F.vx, 0, GROUND_FRICTION * DT);
  // o aparo libera a punição quase na hora
  if (F.sf >= 2 && tryAttack(M, F, F.y < pisoY(F))) return;
  if (F.sf >= 10) toNeutral(F, O);
};

ST.dash = (M, F) => {
  const s = statsOf(F);
  const u = F.sf / s.dashF;
  F.vx = F.face * s.dashV * (1 - Ease.i2(clamp(u, 0, 1))) + F.face * s.walkF * 0.4;
  if (F.sf >= s.dashInv[0] && F.sf <= s.dashInv[1]) F.inv = Math.max(F.inv, 1);
  if (F.sf >= 4) {
    const r = moveInput(M, F, false);
    if (r && !charOf(F).moves[r.id].air) { const v = F.vx; startMove(M, F, r.id, r.mask); F.vx = v * 0.6; return; }
  }
  if (F.sf >= 6 && pressed(M, F, IN.UP | IN.JUMP, 3)) { startJump(M, F); return; }
  if (F.sf >= s.dashF) {
    if (held(F, fwdBit(F))) go(F, 'run');
    else go(F, 'idle');
  }
};

ST.backdash = (M, F) => {
  const s = statsOf(F);
  const u = F.sf / s.bdashF;
  F.vx = -F.face * s.bdashV * (1 - Ease.o2(clamp(u, 0, 1)));
  if (F.sf >= s.bdashInv[0] && F.sf <= s.bdashInv[1]) F.inv = Math.max(F.inv, 1);
  if (F.sf >= s.bdashF - 4 && tryAttack(M, F, false)) return;
  if (F.sf >= s.bdashF) go(F, 'idle');
};

ST.run = (M, F, O) => {
  const s = statsOf(F);
  const r = moveInput(M, F, false);
  if (r && !charOf(F).moves[r.id].air) { const v = F.vx; startMove(M, F, r.id, r.mask); F.vx = v * 0.55; return; }
  if (pressed(M, F, IN.UP | IN.JUMP, 3)) { startJump(M, F); return; }
  if (held(F, IN.BLOCK)) { go(F, 'block'); return; }
  if (!held(F, fwdBit(F))) { go(F, 'brake'); emit(M, 'brake', F); return; }
  F.vx = approach(F.vx, F.face * s.run * F.moveK, 3600 * DT);
  void O;
};

ST.brake = (M, F, O) => {
  F.vx = approach(F.vx, 0, GROUND_FRICTION * 1.6 * DT);
  if (F.sf >= 3 && groundActions(M, F, O)) return;
  if (F.sf >= 10) go(F, 'idle');
};

// golpe apertado no agachamento do pulo = a versão "para cima" do mesmo botão
const UP_OF = { L1: 'LU', LF: 'LU', LD: 'LU', LB: 'LU', K: 'KU', KF: 'KU', KD: 'KU', KB: 'KU', H: 'HU', HF: 'HU', HD: 'HU', HB: 'HU', SN: 'SU', SF: 'SU', SB: 'SU', SD: 'SU' };

ST.prejump = (M, F) => {
  F.vx *= 0.85;
  const r = moveInput(M, F, false);
  if (r && !charOf(F).moves[r.id].air) {
    const up = UP_OF[r.id];
    startMove(M, F, up && charOf(F).moves[up] ? up : r.id, r.mask);
    return;
  }
  const s = statsOf(F);
  // cada classe tem o próprio impulso (a lança finca no chão, a lava explode...): o agachamento muda
  if (F.sf >= (F.superJump ? 3 : s.jumpPre || 3)) {
    const dir = held(F, fwdBit(F)) ? 1 : held(F, backBit(F)) ? -1 : 0;
    F.vy = -s.jumpV * (F.superJump ? 1.12 : 1);
    F.vx = dir * F.face * s.jumpX * (F.runJump && dir > 0 ? 1.55 : 1);
    F.jumps = 1;
    F.superJump = false;
    go(F, 'air', dir < 0 ? 'jumpB' : 'jump');
    emit(M, 'jump', F, { n: 1, dir });
  }
};

// dash no ar: toque duplo numa direção ou o botão de dash
function airDashDir(M, F) {
  if (doubleTap(M, F, IN.RIGHT)) return 1;
  if (doubleTap(M, F, IN.LEFT)) return -1;
  if (pressed(M, F, IN.DASH, 3)) return held(F, IN.LEFT) ? -1 : held(F, IN.RIGHT) ? 1 : F.face;
  return 0;
}

function startAirDash(M, F, dx) {
  const s = statsOf(F);
  consume(M, F, IN.DASH | IN.LEFT | IN.RIGHT);
  F.airDash++;
  F.adDir = dx;
  F.vx = dx * s.airDashV;
  F.vy = Math.min(F.vy, 0) * 0.15 - 60;
  const fwd = dx * F.face > 0;
  go(F, 'airdash', fwd ? 'airdash' : 'airdashB');
  emit(M, 'airdash', F, { dir: fwd ? 1 : -1, dx });
}

// pulo na parede: chuta a parede para o lado oposto e recupera o dash aéreo
function wallJump(M, F, side) {
  const s = statsOf(F);
  consume(M, F, IN.UP | IN.JUMP);
  F.face = -side;
  F.vx = -side * s.wallJumpX;
  F.vy = -s.jumpV * 0.96;
  F.jumps = Math.min(F.jumps, 1);
  F.airDash = 0;
  F.wall = 0;
  go(F, 'air', 'wallJump');
  emit(M, 'wallJump', F, { side });
}

// pulo duplo, pulo na parede, dash aéreo e agarrar na parede (comum a ar, dash e parede)
function airMobility(M, F) {
  const s = statsOf(F);
  if (F.wall && pressed(M, F, IN.UP | IN.JUMP, 3)) { wallJump(M, F, F.wall); return true; }
  if (F.jumps < s.maxJumps && F.sf > 3 && !(F.noJump > 0) && pressed(M, F, IN.UP | IN.JUMP, 3)) {
    consume(M, F, IN.UP | IN.JUMP);
    const dirx = held(F, IN.LEFT) ? -1 : held(F, IN.RIGHT) ? 1 : 0;
    F.vy = -s.jump2V;
    if (dirx) F.vx = dirx * s.jumpX * 0.9;
    F.jumps++;
    go(F, 'air', dirx * F.face < 0 ? 'jump2b' : 'jump2');
    emit(M, 'jump', F, { n: F.jumps });
    return true;
  }
  if (F.airDash < s.airDashes && F.sf > 2) {
    const dx = airDashDir(M, F);
    if (dx) { startAirDash(M, F, dx); return true; }
  }
  if (F.wall && F.vy > -120 && held(F, F.wall > 0 ? IN.RIGHT : IN.LEFT)) {
    F.face = -F.wall;
    go(F, 'wall', 'wallSlide');
    emit(M, 'wallGrab', F, { side: F.wall });
    return true;
  }
  return false;
}

ST.air = (M, F) => {
  const s = statsOf(F);
  if (tryAttack(M, F, true)) return;
  if (airMobility(M, F)) return;
  const dirx = held(F, IN.LEFT) ? -1 : held(F, IN.RIGHT) ? 1 : 0;
  if (dirx && dirx * F.vx < s.airMax) F.vx = approach(F.vx, dirx * s.airMax, s.airAccel * DT);
  // planar (Monge do Vento): segurando ↑ na descida, o vento segura a queda
  if (s.glide && F.vy > 0 && held(F, IN.UP)) {
    F.vy = Math.min(F.vy, s.glide.fall);
    if (F.anim !== 'glide') playAnim(F, 'glide');
    return;
  }
  if (F.anim === 'glide') playAnim(F, 'fall');
  if (F.vy > 60 && (F.anim === 'jump' || F.anim === 'jumpB' || F.anim === 'wallJump')) playAnim(F, 'fall');
};

ST.airdash = (M, F) => {
  const s = statsOf(F);
  const u = clamp(F.sf / s.airDashF, 0, 1);
  F.vx = F.adDir * s.airDashV * (1 - Ease.i2(u) * 0.6);
  F.vy = Math.min(F.vy, 40);
  if (s.airDashInv && F.sf >= s.airDashInv[0] && F.sf <= s.airDashInv[1]) F.inv = Math.max(F.inv, 1);
  if (F.sf >= 4 && tryAttack(M, F, true)) return;
  if (F.sf >= 5 && F.wall && pressed(M, F, IN.UP | IN.JUMP, 3)) { wallJump(M, F, F.wall); return; }
  if (F.sf >= s.airDashF) { go(F, 'air', 'fall'); F.vx *= 0.75; }
};

// encostado na parede: desliza devagar; pular chuta a parede, golpe sai virado para a arena
ST.wall = (M, F) => {
  // F.wall: o lado da parede (na da arena é sgn(F.x); na coluna de src/engine/obstaculos.js pode ser o outro)
  const side = F.wall || sgn(F.x) || 1;
  F.face = -side;
  F.vx = side * 40;
  F.vy = Math.min(F.vy, 150 + F.sf * 7);
  if (pressed(M, F, IN.UP | IN.JUMP, 4)) { wallJump(M, F, side); return; }
  if (tryAttack(M, F, true)) return;
  if (F.airDash < statsOf(F).airDashes && airDashDir(M, F)) { startAirDash(M, F, -side); return; }
  if (held(F, side > 0 ? IN.LEFT : IN.RIGHT) || !F.wall || F.sf > 90) { go(F, 'air', 'fall'); F.vx = -side * 140; }
};

ST.land = (M, F, O) => {
  F.vx = approach(F.vx, 0, GROUND_FRICTION * DT);
  if (F.sf >= 2 && F.landLag <= 6 && groundActions(M, F, O)) return;
  if (F.sf >= F.landLag) { faceOpponent(F, O); go(F, 'idle'); }
};

ST.attack = (M, F, O) => {
  const C = charOf(F), mv = C.moves[F.mv];
  // carga (segurar o botão no quadro de carga)
  const ch = mv.charge;
  if (ch && F.mf === ch.at && !F.chargeDone) {
    if (held(F, ch.btn) && F.chargeT < ch.max) {
      F.chargeT++;
      if (F.chargeT % 6 === 1) emit(M, 'charge', F, { t: F.chargeT, max: ch.max });
      F.af = F.mf;
      F.vx = approach(F.vx, 0, GROUND_FRICTION * DT);
      return;
    }
    F.chargeDone = true;
    F.chargeLv = F.chargeT >= ch.max ? 2 : F.chargeT >= ch.min ? 1 : 0;
    if (F.chargeLv) emit(M, 'chargeRelease', F, { lv: F.chargeLv });
  }
  if (F.sf > 0) F.mf++;
  F.af = F.mf;
  const f = F.mf;
  // deslocamento da raiz definido no golpe
  if (mv.vel) F.vx = F.face * velAt(mv.vel, f);
  else if (!mv.air) F.vx = approach(F.vx, 0, GROUND_FRICTION * DT);
  if (mv.impulse) for (const [fi, vy, vx] of mv.impulse) if (fi === f) { F.vy = vy; if (vx !== undefined) F.vx = F.face * vx; }
  if (mv.inv && f >= mv.inv[0] && f <= mv.inv[1]) F.inv = Math.max(F.inv, 1);
  if (mv.pinv && f >= mv.pinv[0] && f <= mv.pinv[1]) F.pinv = 1; else F.pinv = 0;
  F.armorT = mv.armor && f >= mv.armor[0] && f <= mv.armor[1] ? 1 : 0;
  F.noPush = mv.noPush && f >= mv.noPush[0] && f <= mv.noPush[1] ? 1 : 0;
  if (mv.ev) for (const e of mv.ev) if (e[0] === f) emit(M, 'mvfx', F, { name: e[1], o: e[2] || {}, mv: mv.id });
  if (mv.proj) for (const p of mv.proj) if (p[0] === f) spawnProjectile(M, F, O, p[1], p[2] || {});
  if (mv.script) mv.script(M, F, O, f);
  // cancelamentos
  if (f >= mv.cw[0] && f <= mv.cw[1] && (F.connected || mv.whiffCancel)) {
    // ↑ sozinho cancela em superpulo; ↑ junto com um botão de golpe segue a sequência
    if (mv.jc && F.confirmed && pressed(M, F, IN.UP | IN.JUMP, 4) && !pressed(M, F, IN_ATK, 4)) {
      consume(M, F, IN.UP | IN.JUMP);
      F.mv = null; F.superJump = true; F.runJump = false;
      go(F, 'prejump');
      return;
    }
    // dois golpes acertaram num leve ou chute: o próximo leve/chute vira o combo fluido daquela direção
    const fluid = (mv.tier === 1 || mv.tier === 2) && !mv.air && F.confirmed && O.comboHits >= 2;
    const allow = cancelTargets(F, mv);
    let chain = mv.chain;
    if (fluid) {
      chain = Object.assign({}, mv.chain);
      for (const slot in STRING_FIN) if (C.moves[STRING_FIN[slot]] && !F.str.includes(STRING_FIN[slot])) chain[slot] = STRING_FIN[slot];
    }
    // fila da sequência: os toques desde o começo da sequência valem, na ordem em que vieram
    // (no ritmo humano o 3º toque costuma vir antes de o 2º golpe conectar)
    const queue = Math.min(IB_LEN - 2, Math.max(BUFFER, M.frame - F.strAt));
    const r = moveInput(M, F, !!mv.air, fluid ? (id, m) => (FIN_IDS.has(id) && !F.str.includes(id)) || allow(id, m) : allow, chain, queue);
    if (r && !!C.moves[r.id].air === !!mv.air) { startMove(M, F, r.id, r.mask, r.k); return; }
  }
  if (f >= mv.total - 1) {
    F.mv = null;
    F.chargeDone = false;
    if (F.y < pisoY(F)) go(F, 'air', 'fall');
    else { faceOpponent(F, O); go(F, 'idle'); }
  }
};

// atordoamentos com animação esticada até o fim
function stunAnimFrame(F, A) {
  if (!A || !A.hold) return F.sf;
  const tail = A.len - A.hold;
  if (F.sf < A.hold) return F.sf;
  if (F.sf < F.stunT - tail) return A.hold;
  return A.hold + (F.sf - (F.stunT - tail));
}

ST.hitstun = (M, F, O) => {
  F.vx = approach(F.vx, 0, GROUND_FRICTION * 0.75 * DT);
  F.af = stunAnimFrame(F, charOf(F).anims[F.anim]);
  if (F.sf >= F.stunT) toNeutral(F, O);
};

ST.juggle = (M, F, O) => {
  // recuperação no ar depois que o atordoamento acaba
  if (F.sf >= F.stunT && F.hp > 0 && pressed(M, F, IN_ATK | IN.BLOCK | IN.UP | IN.JUMP, 3)) {
    consume(M, F, IN_ATK | IN.BLOCK | IN.UP | IN.JUMP);
    F.inv = 10; F.vy = Math.min(F.vy, -520); F.vx *= 0.3;
    F.juggle = 0; F.comboHits = 0; F.comboDmg = 0; F.grav = 1;
    F.jumps = statsOf(F).maxJumps;
    go(F, 'airRecover');
    emit(M, 'recover', F);
    return;
  }
  if (F.anim === 'launch' && F.vy > 200 && F.sf > 10) playAnim(F, 'airHit', false);
  void O;
};

ST.airRecover = (M, F, O) => {
  if (F.sf >= 14) toNeutral(F, O);
};

ST.frozen = (M, F, O) => {
  F.vx = approach(F.vx, 0, GROUND_FRICTION * 0.5 * DT);
  F.frozenT--;
  if (F.frozenT <= 0) {
    F.stunT = 10;
    go(F, 'thaw');
    emit(M, 'thaw', F);
  }
  void O;
};
ST.thaw = (M, F, O) => { if (F.sf >= F.stunT) toNeutral(F, O); };

ST.down = (M, F, O) => {
  F.vx = approach(F.vx, 0, GROUND_FRICTION * DT);
  F.inv = 2;
  // rolar ao levantar
  if (F.sf > 8 && F.sf < 30 && (held(F, IN.LEFT) || held(F, IN.RIGHT)) && F.hp > 0) {
    const dir = held(F, fwdBit(F)) ? 1 : -1;
    F.techDir = dir;
    go(F, 'tech', dir > 0 ? 'techF' : 'tech');
    emit(M, 'tech', F, { dir });
    return;
  }
  if (F.sf >= 34) { go(F, 'getup'); emit(M, 'getup', F); }
  void O;
};

ST.getup = (M, F, O) => {
  if (F.sf < 18) F.inv = 2;
  if (F.sf >= 24) toNeutral(F, O);
};

ST.tech = (M, F, O) => {
  F.inv = 2;
  F.vx = F.face * F.techDir * 520 * (1 - F.sf / 22);
  if (F.sf >= 22) toNeutral(F, O);
};

ST.gbreak = (M, F, O) => {
  F.vx = approach(F.vx, 0, GROUND_FRICTION * DT);
  if (F.sf >= F.stunT) { F.stamina = 60; toNeutral(F, O); }
};

ST.parried = (M, F, O) => {
  F.vx = approach(F.vx, 0, GROUND_FRICTION * DT);
  F.af = stunAnimFrame(F, charOf(F).anims.stagger);
  if (F.sf >= F.stunT) toNeutral(F, O);
};

ST.ko = (M, F) => { F.inv = 2; void M; };
ST.koDown = (M, F) => { F.inv = 2; F.vx = approach(F.vx, 0, GROUND_FRICTION * DT); void M; };
ST.intro = (M, F) => { F.inv = 2; F.vx = 0; void M; };
ST.victory = (M, F) => { F.inv = 2; F.vx = approach(F.vx, 0, GROUND_FRICTION * DT); void M; };
ST.timeLose = ST.victory;
ST.cine = (M, F, O) => { F.inv = 2; if (typeof cineStep === 'function') cineStep(M, F, O); };
ST.cineVictim = (M, F) => { void M; void F; };
ST.grabbed = (M, F) => { F.inv = 0; void M; };

// ---------- aterrissagem ----------
function onLand(M, F, impact, O) {
  const st = F.st;
  if (st === 'air' || st === 'airRecover' || st === 'airdash' || st === 'wall') {
    F.jumps = 0; F.airDash = 0;
    F.landLag = impact > 1250 ? 7 : 4;
    go(F, 'land');
    emit(M, 'land', F, { v: impact });
  } else if (st === 'attack') {
    const mv = moveOf(F);
    if (mv && (mv.air || mv.landEnds)) {
      F.jumps = 0; F.airDash = 0;
      F.landLag = mv.landLag || 7;
      F.mv = null;
      go(F, 'land');
      emit(M, 'land', F, { v: impact });
      if (mv.onLand) mv.onLand(M, F, O);
    }
  } else if (st === 'juggle' || st === 'ko') {
    if (F.gb && !F.gbUsed && st === 'juggle') {
      F.gbUsed = true; F.gb = false;
      F.vy = -Math.max(560, impact * 0.55); F.vx *= 0.6;
      F.y = pisoY(F) - 1;
      playAnim(F, 'airHit');
      emit(M, 'groundBounce', F, { v: impact });
      return;
    }
    if (st === 'juggle' && F.hp > 0 && pressed(M, F, IN_ATK | IN.BLOCK, 10)) {
      consume(M, F, IN_ATK | IN.BLOCK);
      const dir = held(F, fwdBit(F)) ? 1 : -1;
      F.techDir = dir;
      F.comboHits = 0; F.comboDmg = 0; F.juggle = 0;
      go(F, 'tech', dir > 0 ? 'techF' : 'tech');
      emit(M, 'tech', F, { dir, land: true });
      return;
    }
    F.vx *= 0.4;
    if (st === 'ko') { go(F, 'koDown'); emit(M, 'koLand', F, { v: impact }); }
    else { go(F, 'down', 'knockdown'); emit(M, 'knockdown', F, { v: impact }); }
    F.comboHits = 0; F.comboDmg = 0; F.juggle = 0;
  } else if (st === 'frozen') {
    emit(M, 'land', F, { v: impact, frozen: true });
  } else if (st === 'hitstun' || st === 'blockstun' || st === 'gbreak' || st === 'parried') {
    // pousou durante atordoamento curto: continua no chão
  } else if (st === 'tech' || st === 'down' || st === 'getup' || st === 'koDown') {
    // nada
  } else {
    emit(M, 'land', F, { v: impact });
  }
}

// ---------- física ----------
function integrate(M, F, O) {
  const s = statsOf(F);
  // chão como função (src/engine/plataformas.js): sem plataformas no palco é sempre 0
  const gy0 = M.pltS ? pltFloor(M, F, F.y) : 0;
  const airborne = F.y < gy0 || F.vy < 0;
  if (airborne) {
    let g = s.gravity * F.grav;
    if (F.st === 'juggle') g *= 0.92 + F.juggle * 0.045;
    // pendurado na corda ou na tirolesa (src/engine/cordas.js): quem segura o corpo é a corda, não a gravidade
    if (F.st === 'cine' || F.st === 'cineVictim' || F.st === 'grabbed' || F.st === 'rope' || F.st === 'zip' || F.st === 'ledge' || F.st === 'ledgeUp') g = 0;
    if (F.st === 'airdash') g *= 0.12;
    if (F.anim === 'glide' && F.st === 'air') g *= s.glide.g;
    F.vy = Math.min(s.fallMax * (F.st === 'juggle' || F.st === 'ko' ? 1.4 : 1), F.vy + g * DT);
  }
  const y0 = F.y;
  F.x += F.vx * DT;
  F.y += F.vy * DT;
  // pousa no topo de uma plataforma só quem estava acima dele no começo do quadro (mão única)
  const gy = M.pltS ? pltFloor(M, F, y0) : 0;
  if (F.y >= gy) {
    F.y = gy;
    if (F.vy > 0) { const v = F.vy; F.vy = 0; onLand(M, F, v, O); }
  }
  const lim = ARENA.half - ARENA.wallPad;
  // encostado numa parede no ar (pulo na parede / deslizar)
  F.wall = F.y < pisoY(F) - 2 && Math.abs(F.x) >= lim - 1 ? sgn(F.x) : 0;
  if (Math.abs(F.x) > lim) {
    const side = sgn(F.x);
    F.x = side * lim;
    // quique na parede
    if (F.wb && !F.wbUsed && (F.st === 'juggle' || F.st === 'hitstun') && F.vx * side > 280) {
      F.wbUsed = true; F.wb = false;
      F.vx = -side * Math.max(260, Math.abs(F.vx) * 0.42);
      F.vy = Math.min(F.vy, -620);
      if (F.st !== 'juggle') { setState(F, 'juggle'); F.stunT = Math.max(F.stunT, 30); }
      playAnim(F, 'wallSplat');
      emit(M, 'wallBounce', F, { side });
    } else if (F.vx * side > 0) F.vx = 0;
  }
}

function fighterStep(M, F, O) {
  if (F.mxHost || F.mxEcho) mxHostTick(M, F, O);   // golpe emprestado (src/matrix/mx-host.js)
  if (F.mxZ) F.mxZ = Math.abs(F.mxZ) < 2 ? 0 : F.mxZ * 0.8;   // profundidade (3DMatrix): quem carrega escreve todo quadro; solto, volta ao plano
  F.sf++;
  F.af++;
  const C = charOf(F);
  if (C.onTick) C.onTick(M, F, O);
  if (F.lockHandT > 0) F.lockHandT--;
  if (F.moveT > 0 && --F.moveT === 0) F.moveK = 1;
  for (const k in F.cd) if (F.cd[k] > 0) F.cd[k]--;
  if (F.inv > 0) F.inv--;
  if (F.sealT > 0) F.sealT--;
  if (F.boundT > 0 && --F.boundT === 0) emit(M, 'unbind', F, { by: F.boundBy });
  if (F.st !== 'block' && F.st !== 'blockstun') {
    F.stamT++;
    if (F.stamT > 40) F.stamina = Math.min(100, F.stamina + 0.45);
  } else F.stamT = 0;
  if (F.counter > 0) F.counter--;
  if (F.noJump > 0) F.noJump--;
  if (F.noTurnT > 0) F.noTurnT--;
  // itens do cenário na mão (src/engine/itens.js): pegar, soltar e usar antes do estado; desligado, nada muda
  if (M.itm && M.itm.on) itmPre(M, F, O);
  const fn = ST[F.st];
  if (!fn) throw new Error('estado sem tratamento ' + F.st);
  fn(M, F, O);
  // gancho aditivo: o lutador pode corrigir a velocidade depois do estado (os patins da Faísca têm inércia própria)
  if (C.afterState) C.afterState(M, F, O);
  integrate(M, F, O);
  if (F.mxHost) mxHostSettle(M, F);
}
