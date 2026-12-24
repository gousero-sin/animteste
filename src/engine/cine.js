// Golpes supremos: "super flash" (o tempo para para todos menos quem ativou) e cinemática
// roteirizada quando o golpe inicial conecta — posições, animações, danos por quadro e o
// golpe final, que pode terminar em KO espetacular. Tudo determinístico, dentro da simulação.
'use strict';

// abaixo desta distância o rival está colado no atacante e o lado vem da face da cinemática
const CINE_DIR_EPS = 1;

function startSuperFlash(M, F, mv) {
  M.freeze = { slot: F.slot, t: 0, dur: mv.freeze || 40 };
  F.meter = 0;
  emit(M, 'superFlash', F, { mv: mv.id, glyph: charOf(F).glyph });
}

// interpolação de trilhas [[quadro, x, y], ...]
function trackAt(keys, f) {
  if (f <= keys[0][0]) return [keys[0][1], keys[0][2]];
  for (let i = 1; i < keys.length; i++) {
    const [f1, x1, y1, e] = keys[i];
    if (f <= f1) {
      const [f0, x0, y0] = keys[i - 1];
      const u = f1 > f0 ? (f - f0) / (f1 - f0) : 1;
      const w = (Ease[e || 'sine'] || Ease.sine)(u);
      return [x0 + (x1 - x0) * w, y0 + (y1 - y0) * w];
    }
  }
  const k = keys[keys.length - 1];
  return [k[1], k[2]];
}

function startCine(M, A, D, id) {
  const S = CINE[id];
  if (!S || D.hp <= 0) return false;
  const lim = ARENA.half - ARENA.wallPad;
  const tracks = S.setup(M, A, D);
  for (const k of tracks.a) k[1] = clamp(k[1], -lim, lim);
  for (const k of tracks.v) k[1] = clamp(k[1], -lim, lim);
  M.cine = { id, a: A.slot, f: 0, tracks, len: S.len, face: A.face, x0: A.x, vx0: D.x };
  M.projectiles = M.projectiles.filter(P => P.owner !== A.slot || PROJ[P.type].solid);
  A.mv = null; A.vx = 0; A.vy = 0;
  setState(A, 'cine'); playAnim(A, S.aAnim);
  D.mv = null; D.vx = 0; D.vy = 0; D.frozenT = 0;
  setState(D, 'cineVictim'); playAnim(D, S.vAnim[0][1]);
  emit(M, 'cineStart', A, { id, target: D.slot });
  return true;
}

function cineStep(M) {
  const c = M.cine, S = CINE[c.id];
  const A = M.fighters[c.a], D = M.fighters[1 - c.a];
  c.f++;
  A.sf++; A.af++;
  if (c.f <= S.final.f) { D.sf++; D.af++; }
  const pa = trackAt(c.tracks.a, c.f);
  A.x = pa[0]; A.y = Math.min(0, pa[1]);
  A.face = c.face;
  if (c.f < S.final.f) {
    const pv = trackAt(c.tracks.v, c.f);
    D.x = pv[0]; D.y = Math.min(0, pv[1]);
    D.face = -c.face;
  } else if (c.f > S.final.f) {
    // depois do golpe final a vítima voa livre (física normal)
    fighterStep(M, D, A);
  }
  for (const [f, id] of S.vAnim) if (f === c.f) playAnim(D, id);
  for (const ev of S.events) {
    if (ev[0] !== c.f) continue;
    const [, type, o] = ev;
    if (type === 'dmg') {
      // o KO fica para o golpe final
      D.hp = Math.max(1, D.hp - o.dmg);
      D.comboHits++; D.comboDmg += o.dmg;
      A.meter = 0;
      const heal = o.ls ? Math.round(o.dmg * o.ls) : 0;
      if (heal) A.hp = Math.min(A.hpMax, A.hp + heal);
      emit(M, 'cineHit', A, { target: D.slot, px: D.x, py: D.y - 110, dmg: o.dmg, fx: o.fx, sfx: o.sfx, big: o.big || 0, combo: D.comboHits, dir: c.face, ls: heal });
    } else emit(M, 'cinefx', A, { name: type, o: o || {}, target: D.slot, f: c.f });
  }
  // roteiro próprio da cinemática (opcional): mecânica do lutador que corre dentro dela (ex.: o Ceifador colhe a sangria)
  if (S.step) S.step(M, A, D, c.f);
  if (c.f === S.final.f) {
    const h = Object.assign({}, HIT_DEFAULTS, { idx: 0, g: 0, akb: null, noScale: true }, S.final.hit);
    if (!h.akb) h.akb = h.kb;
    setState(D, 'juggle'); D.y = Math.min(D.y, pisoY(D) - 2);
    // o golpe final empurra para longe do atacante (pela posição, não pela face: há roteiros que terminam com o rival
    // atrás dele). Colados no mesmo x (o mergulho do Koi cai em cima do rival), a diferença é ruído de ponto flutuante
    // que muda de sinal conforme o slot; aí vale a face da cinemática. Sem direção o kb x sumia e o rival caía sobre ele
    const dx = D.x - A.x;
    const dir = Math.abs(dx) > CINE_DIR_EPS ? sgn(dx) : c.face;
    doHit(M, A, D, h, [D.x, D.y - 110], dir);
    emit(M, 'cineFinal', A, { target: D.slot, ko: D.hp <= 0, px: D.x, py: D.y - 110 });
  }
  if (c.f >= c.len) {
    M.cine = null;
    if (A.st === 'cine') { A.vx = 0; go(A, A.y < pisoY(A) ? 'air' : 'land', A.y < pisoY(A) ? 'fall' : 'land'); A.landLag = 14; }
    if (D.st === 'cineVictim') { D.stunT = 30; go(D, 'juggle', 'airHit'); D.vy = -300; D.y = Math.min(D.y, pisoY(D) - 2); }
    emit(M, 'cineEnd', A, { target: D.slot });
  }
}
