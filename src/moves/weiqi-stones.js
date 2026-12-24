// Duas Liberdades · apenas dados de partida. O piso resolve ocupação com o histórico comum;
// o pulso resolve o contato somente depois de ambos os lutadores integrarem o quadro.
'use strict';

const WQI_RADIUS = 24;
const WQI_CONTEST = 12;
const WQI_LIFE = 300;
const WQI_PLACEMENT = { SN: 120, SF: 360 };
const WQI_CAPTURE_FRAME = 18;

function wqiInit(M, F) {
  if (F.wqiRound === M.round && Array.isArray(F.wqiStones)) return;
  F.wqiRound = M.round;
  F.wqiNextId = 1;
  F.wqiStones = [];
  F.wqiIntent = null;
}

function wqiStonePlan(F, distance, origin = F.x, face = F.face) {
  const limit = ARENA.half - ARENA.wallPad - WQI_RADIUS;
  const x = clamp(origin + distance * face, -limit, limit);
  const other = F.wqiStones?.at(-1);
  const gap = other ? Math.abs(other.x - x) : 0;
  return { x, valid: !other || (gap >= 120 && gap <= 360) };
}

function wqiLiberties(F, x) {
  const stones = F.wqiStones || [];
  const left = stones.some(stone => stone.x < x);
  const right = stones.some(stone => stone.x > x);
  return { left, right, closed: left && right };
}

function wqiRemoveEvent(M, F, stone, why) {
  emit(M, 'wqiRemoved', F, { stoneId: stone.id, px: stone.x, py: 0, why });
}

function wqiOnTick(M, F, O) {
  wqiInit(M, F);
  if (M.phase !== 'fight') {
    if (F.wqiStones.length) F.wqiStones = [];
    F.wqiIntent = null;
    return;
  }
  if (M.freeze || M.cine) return;
  if (F.wqiIntent && (F.st !== 'attack' || F.mvAt !== F.wqiIntent.at)) F.wqiIntent = null;
  if (!F.wqiStones.length) return;
  const prev = histAt(O, 0);
  F.wqiStones = F.wqiStones.flatMap(stone => {
    const life = stone.life - 1;
    const occupied = prev?.y === 0 && Math.abs(prev.x - stone.x) <= WQI_RADIUS;
    const contest = occupied ? stone.contest + 1 : 0;
    if (life <= 0 || contest >= WQI_CONTEST) {
      wqiRemoveEvent(M, F, stone, contest >= WQI_CONTEST ? 'contest' : 'expire');
      return [];
    }
    return [{ ...stone, life, contest }];
  });
}

function wqiOnStart(M, F, O, id) {
  wqiInit(M, F);
  F.wqiIntent = null;
  if (WQI_PLACEMENT[id]) {
    const distance = WQI_PLACEMENT[id];
    const plan = wqiStonePlan(F, distance);
    F.wqiIntent = { ...plan, kind: 'place', at: F.mvAt, id, frame: F.mf, origin: F.x, face: F.face, distance };
  } else if (id === 'SD') {
    const prev = histAt(O, 0);
    if (!prev || !wqiLiberties(F, prev.x).closed) return;
    const [a, b] = F.wqiStones;
    F.wqiIntent = { kind: 'capture', at: F.mvAt, ids: [a.id, b.id], min: Math.min(a.x, b.x), max: Math.max(a.x, b.x) };
    emit(M, 'wqiAim', F, { min: F.wqiIntent.min, max: F.wqiIntent.max });
  }
}

function wqiAfterState(M, F) {
  const intent = F.wqiIntent;
  if (intent?.kind !== 'capture' || F.st !== 'attack' || F.mv !== 'SD' || F.mvAt !== intent.at) return;
  F.mv = 'SD~C';
  playAnim(F, charOf(F).moves[F.mv].animId);
  F.af = F.mf;
}

function wqiPlaceScript(M, F, O, f) {
  const intent = F.wqiIntent;
  if (intent?.kind !== 'place' || intent.at !== F.mvAt || f !== (intent.id === 'SN' ? 10 : 16)) return;
  const { x, valid } = wqiStonePlan(F, intent.distance, intent.origin, intent.face);
  F.wqiIntent = null;
  if (!valid) { emit(M, 'wqiFizzle', F, { px: x, why: 'spacing' }); return; }
  const old = F.wqiStones.length === 2 ? F.wqiStones[0] : null;
  if (old) wqiRemoveEvent(M, F, old, 'replace');
  const id = F.wqiNextId++;
  F.wqiStones = [...F.wqiStones.slice(-1), { id, x, life: WQI_LIFE, contest: 0 }];
  emit(M, 'wqiPlaced', F, { px: x, py: 0, stoneId: id, paired: F.wqiStones.length === 2 });
}

function wqiRecallScript(M, F, O, f) {
  if (f !== 8 || !F.wqiStones.length) return;
  const [old, ...rest] = F.wqiStones;
  F.wqiStones = rest;
  wqiRemoveEvent(M, F, old, 'recall');
}

function wqiCaptureScript(M, F, O, f) {
  const intent = F.wqiIntent;
  if (f !== WQI_CAPTURE_FRAME || intent?.kind !== 'capture' || intent.at !== F.mvAt) return;
  const { ids, min, max } = intent;
  F.wqiIntent = null;
  if (!ids.every(id => F.wqiStones.some(stone => stone.id === id))) {
    emit(M, 'wqiFizzle', F, { min, max, why: 'missing' });
    return;
  }
  F.wqiStones = F.wqiStones.filter(stone => !ids.includes(stone.id));
  emit(M, 'wqiPulse', F, { min, max, px: (min + max) / 2, py: 0 });
  spawnProjectile(M, F, O, 'wqiCerco', { min, max });
}

PROJ.wqiCerco = {
  worldOut: true, noClash: true, life: 2,
  hit: { dmg: 64, stun: 21, bstun: 13, kb: [220, 0], h: 'low', stop: 7, fx: 'wqiCapture', sfx: 'wqiCapture', big: 1 },
  // Nasce longe do piso: um kit que varre projéteis no próprio passo (a barreira do Magnus) só o encontra no slot 1.
  // O pulso entra no intervalo no projStep, depois dos dois lutadores, e a resolução fica igual nos dois lados.
  init(M, P) {
    P.x = 1e6;
    P.y = -45;
  },
  step(M, P) {
    P.x = (P.o.min + P.o.max) / 2;
    const D = M.fighters[1 - P.owner];
    if (D.y !== 0 || D.x <= P.o.min || D.x >= P.o.max || D.inv) {
      P.life = P.t;
      return;
    }
    const dx = D.x - M.fighters[P.owner].x;
    if (dx !== 0) P.face = Math.sign(dx);
  },
  box(P) { return [P.o.min, -158, P.o.max - P.o.min, 158]; },
  onContact(M, P, result, A, D) {
    emit(M, 'wqiPulseContact', A, { result, target: D.slot, px: D.x, py: D.y });
    // a pedra tomada: o rival encolhe entre as duas paredes de luz (só a pose; caixas e tempos são os do hitstun)
    if (result === 'hit' && D.hp > 0 && D.st === 'hitstun') playAnim(D, 'wqiCercado');
  },
};

Object.assign(WQI_DEF, { onTick: wqiOnTick, onStart: wqiOnStart, afterState: wqiAfterState });
