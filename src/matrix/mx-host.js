// 3DMatrix, POSSE: um lutador executa o golpe VERDADEIRO de outro. Durante o golpe ele "é" o dono (F.char muda): rodam o
// script, os projéteis, a física, os ganchos e os números do dono, não uma imitação. Quando o golpe acaba, ou quando ele
// apanha, volta a ser quem era. Quem usa: o Roux (rouba, guarda em máscaras e usa).
//   mxBorrow(M, F, O, 'tide', 'SF', { k: 0.85 })   → true se o golpe começou (k multiplica o dano)
//   F.mxHost = { base, id, mv, k, ... } enquanto dura (dado puro: o replay copia)
//   mxBaseChar(F) = quem ele é de verdade (HUD, resultados e recomeço de round leem isto)
// O que sobra depois do golpe (projéteis, poderes 3D, armadilhas) continua do dono: leva `mxc` e, quando anda ou acerta,
// roda como ele. O onTick do dono segue por MX_ECHO quadros, para o que o golpe deixou andando terminar.
'use strict';

const MX_ECHO = 300;
const MX_HOST_ST = new Set(['attack', 'cine']);

function mxBaseChar(F) { return F.mxHost ? F.mxHost.base : F.char; }
function mxCanBorrow(charId, id) { const C = CHARS[charId]; return !!(C && C.moves[id]); }

function mxBorrow(M, F, O, charId, id, o = {}) {
  if (!mxCanBorrow(charId, id)) return false;
  const base = mxBaseChar(F), meter = F.meter;
  mxRestore(M, F, 'troca');
  // o golpe em curso é de outro lutador: o onTick do novo dono não pode lê-lo (o startMove logo abaixo assume o estado)
  if (F.st === 'attack') { F.st = 'idle'; F.mv = null; }
  if (charId !== base) {
    F.mxHost = { base, id: charId, mv: id, k: o.k || 1, t: 0, pid: M.pid, cd: F.cd };
    F.cd = {};
    F.char = charId;
    // o dono arruma o estado dele no próprio onTick (recursos, gerentes, contadores do round)
    if (CHARS[charId].onTick) CHARS[charId].onTick(M, F, O);
  }
  const mv = charOf(F).moves[id];
  // golpe aéreo pedido no chão: um pulo curto; golpe de chão pedido no ar: desce para o chão
  if (mv.air && F.y > pisoY(F) - 60) { F.y = pisoY(F) - 60; F.vy = Math.min(F.vy, -420); }
  if (!mv.air && F.y < pisoY(F)) { F.y = pisoY(F); F.vy = 0; }
  startMove(M, F, id, 0);
  if (!mv.super) F.meter = meter;    // o preço quem cobra é quem pegou emprestado
  emit(M, 'mxBorrow', F, { host: charId, id, base });
  return true;
}

function mxRestore(M, F, why) {
  const H = F.mxHost;
  if (!H) return;
  mxMark(M, F, H.id, H.pid, H.k);
  F.mxEcho = { id: H.id, t: MX_ECHO, k: H.k };
  F.cd = H.cd;
  F.char = H.base;
  F.mxHost = null;
  emit(M, 'mxReturn', F, { host: H.id, id: H.mv, why });
}

// projéteis nascidos depois de `pid` são do golpe emprestado: levam o dono de verdade e o multiplicador
function mxMark(M, F, charId, pid, k) {
  for (const P of M.projectiles) if (P.owner === F.slot && P.id > pid && !P.mxc && P.type !== 'mxMestre') { P.mxc = charId; P.mxk = k; }
}

// roda f com F sendo charId. Se o dono emendou um golpe dele lá dentro, a posse segue até esse golpe acabar
function mxHosted(M, F, charId, k, f) {
  const prev = F.char, seq = F.aseq, pid = M.pid, cd = F.cd;
  if (prev === charId || !CHARS[charId]) { f(); return; }
  F.char = charId; F.cd = {}; F.mxHk = { k, pid };
  f();
  delete F.mxHk;
  if (F.st === 'attack' && F.aseq !== seq && !F.mxHost) { F.mxHost = { base: prev, id: charId, mv: F.mv, k, t: 0, pid, cd }; return; }
  mxMark(M, F, charId, pid, k);
  F.char = prev; F.cd = cd;
}

// começo do passo do lutador (fighterStep): devolve o corpo de quem apanhou no meio e toca o eco do golpe passado
function mxHostTick(M, F, O) {
  mxHostSettle(M, F);
  const Q = F.mxEcho;
  if (!Q || F.mxHost) return;
  if (--Q.t <= 0) { F.mxEcho = null; return; }
  const C = CHARS[Q.id];
  if (C.onTick) mxHosted(M, F, Q.id, Q.k, () => C.onTick(M, F, O));
}
// fim do passo: o golpe acabou? o corpo volta no mesmo quadro
function mxHostSettle(M, F) {
  const H = F.mxHost;
  if (!H) return;
  H.t++;
  mxMark(M, F, H.id, H.pid, H.k);
  if (MX_HOST_ST.has(F.st)) return;
  mxRestore(M, F, MX_HURT.has(F.st) ? 'hurt' : 'fim');
  // a animação do dono pode não existir no corpo de volta: cai na do estado
  if (!CHARS[F.char].anims[F.anim] && F.anim !== 'idle' && F.anim !== 'walk' && F.anim !== 'run') playAnim(F, F.y < pisoY(F) ? 'fall' : 'idle');
}

// dano do golpe emprestado. Q = a posse, ou o eco enquanto o onTick do dono roda. Vale o k dela no corpo a corpo, na peça
// montada na hora do acerto (sem id) e no projétil que nasceu dentro dela e ainda não foi marcado; nos outros, P.mxk
function mxScaled(A, h, P) {
  const Q = A.mxHost || A.mxHk;
  const k = P && P.mxk ? P.mxk : Q && !(P && P.id && P.id <= Q.pid) ? Q.k : 0;
  return !k || k === 1 ? h : Object.assign({}, h, { dmg: Math.max(1, Math.round(h.dmg * k)) });
}
