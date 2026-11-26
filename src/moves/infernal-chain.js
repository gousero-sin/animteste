// Carcereiro do Inferno — o Grilhão (estado da simulação). Preso, o oponente fica na ponta de uma corrente de
// verdade, e ela é a parede portátil do carcereiro:
//  - Elos: prender forja o primeiro; cada golpe de corrente em quem está preso forja outro (até 4). Cada elo encurta
//    a corrente e renova o tempo. Com os 4 (Sentença), o preso anda arrastando o ferro.
//  - Tensão: esticar a corrente desgasta o grilhão em dobro (é assim que se foge), mas esquenta o ferro: a tensão fica
//    guardada no carcereiro e entra no próximo puxão. Fugir é possível; fugir sai caro.
//  - Ricochete: arremessado contra o fim da corrente, o preso volta, como numa parede (uma vez por combo).
//  - Três usos da corrente, todos sem bloqueio porque o ferro já está preso: ← especial puxa o preso até ele,
//    → especial o leva voando até o preso e ↓ especial crava o preso no chão (ou o lança, se estiver de pé).
//  - Golpear o carcereiro solta tudo (sim.js, chainTether).
'use strict';

const IF_LINK_MAX = 4;
const IF_CHAIN_LEN = 300;       // corrente sem elos
const IF_LINK_SHORT = 40;       // cada elo tira isto da corrente
const IF_LINK_RENEW = 36;       // cada elo devolve estes quadros de grilhão
const IF_BIND_CAP = 240;        // o grilhão nunca passa disso
const IF_TAUT_GAP = 6;          // folga abaixo da qual a corrente conta como esticada
const IF_STRAIN_MAX = 100;
const IF_STRAIN_GAIN = 1.5;     // tensão por quadro com a corrente esticada
const IF_STRAIN_DECAY = 0.5;    // perda por quadro sem ninguém preso
const IF_STRAIN_RICO = 24;      // cada ricochete rende isto de tensão
const IF_SENTENCE_K = 0.82;     // com 4 elos, o preso anda a esta fração da velocidade
const IF_RICO_MIN = 380;        // velocidade mínima para ricochetear no fim da corrente
const IF_RICO_KEEP = 0.62;      // fração da velocidade que volta
const IF_RICO_BACK = 360;       // volta com pelo menos isto
const IF_RICO_UP = -470;
const IF_YANK_LINK = 7, IF_YANK_STRAIN = 0.14;     // dano do puxão por elo e por ponto de tensão
const IF_HOT_LINKS = 3, IF_HOT_STRAIN = 70;        // a partir daqui o puxão sai em brasa
const IF_ANCHOR_LINK = 11;      // dano da âncora por elo
const IF_X_LINK = 14;           // dano a mais do supremo por elo
const IF_LINK_FX = new Set(['hellChain', 'abyssChains']);   // o que conta como golpe de corrente

const ifBound = (F, O) => O.boundT > 0 && O.boundBy === F.slot;
const ifLinks = (O) => O.ifLinks || 0;
const ifStrain = (F) => F.ifStrain || 0;
const ifChainLen = (n) => IF_CHAIN_LEN - IF_LINK_SHORT * n;

// muda a quantidade de elos e o comprimento da corrente, sempre juntos
function ifSetLinks(M, F, O, n) {
  const prev = ifLinks(O);
  O.ifLinks = clamp(n, 0, IF_LINK_MAX);
  O.boundLen = ifChainLen(O.ifLinks);
  if (O.ifLinks > prev) {
    O.boundT = Math.min(IF_BIND_CAP, O.boundT + IF_LINK_RENEW * (O.ifLinks - prev));
    emit(M, 'ifLink', F, { target: O.slot, n: O.ifLinks, full: O.ifLinks === IF_LINK_MAX });
  }
}

// gasta um elo; sem nenhum, a corrente solta
function ifSpendLink(M, F, O) {
  if (!ifBound(F, O)) return;
  if (ifLinks(O) > 1) { ifSetLinks(M, F, O, ifLinks(O) - 1); return; }
  O.ifLinks = 0; O.boundT = 0;
  emit(M, 'unbind', O, { by: F.slot });
}

// a cada quadro: tensão, desgaste e o peso da Sentença
function ifOnTick(M, F, O) {
  if (F.ifRound !== M.round) { F.ifRound = M.round; F.ifStrain = 0; }
  if (!O) return;
  if (!IF_STUN_ST.has(O.st)) O.ifRicoUsed = false;
  if (!ifBound(F, O)) {
    O.ifLinks = 0;
    F.ifStrain = Math.max(0, ifStrain(F) - IF_STRAIN_DECAY);
    return;
  }
  if (Math.abs(O.x - F.x) >= O.boundLen - IF_TAUT_GAP) {
    F.ifStrain = Math.min(IF_STRAIN_MAX, ifStrain(F) + IF_STRAIN_GAIN);
    if (O.boundT > 1) O.boundT--;
  }
  if (ifLinks(O) >= IF_LINK_MAX) { O.moveK = IF_SENTENCE_K; O.moveT = 2; }
}
const IF_STUN_ST = new Set(['hitstun', 'juggle']);

// o golpe acertou: prender forja o primeiro elo, golpe de corrente em quem está preso forja o próximo
function ifOnContact(M, A, D, r, h) {
  if (r !== 'hit' && r !== 'counter') return;
  if (h.ifSpend) { ifSpendLink(M, A, D); return; }
  if (!ifBound(A, D)) return;
  if (h.bind) ifSetLinks(M, A, D, ifLinks(D) + 1);
  else if (IF_LINK_FX.has(h.fx) && !h.ifNoLink) ifSetLinks(M, A, D, ifLinks(D) + 1);
  else D.boundLen = ifChainLen(ifLinks(D));
}

// com alguém preso o supremo não se bloqueia, e os golpes pela corrente crescem com os elos
function ifModHit(M, A, D, h, p, P) {
  if (!ifBound(A, D)) return h;
  if (P && P.type === 'damnHook') return Object.assign({}, h, { unblock: true });
  if (h.perLink) return Object.assign({}, h, { dmg: h.dmg + h.perLink * ifLinks(D) });
  return h;
}

// ricochete: o arremessado bate no fim da corrente e volta (gancho de sim.js)
function ifOnTaut(M, A, D, side) {
  if (D.ifRicoUsed || !IF_STUN_ST.has(D.st) || D.vx * side < IF_RICO_MIN) return false;
  D.ifRicoUsed = true;
  D.vx = -side * Math.max(IF_RICO_BACK, Math.abs(D.vx) * IF_RICO_KEEP);
  D.vy = Math.min(D.vy, IF_RICO_UP);
  if (D.st !== 'juggle') { setState(D, 'juggle'); D.stunT = Math.max(D.stunT, 30); }
  D.wb = false;
  playAnim(D, 'wallSplat');
  A.ifStrain = Math.min(IF_STRAIN_MAX, ifStrain(A) + IF_STRAIN_RICO);
  emit(M, 'ifRicochet', A, { target: D.slot, side, px: D.x, py: D.y - 100 });
  return true;
}

// ---------- os usos da corrente ----------
// puxão: não se bloqueia. Elos e tensão viram dano; em brasa, o tranco é maior
const IF_YANK = Object.assign({}, HIT_DEFAULTS, {
  idx: 30, dmg: 26, stun: 40, bstun: 0, kb: [0, 0], akb: [0, -320], pullTo: 88, stop: 8, h: 'mid', fx: 'hellChain', sfx: 'chainHit', unblock: true, big: 1, g: 0, ifNoLink: true,
});
function hellYank(M, F, O) {
  if (!ifBound(F, O)) return false;
  const n = ifLinks(O), st = ifStrain(F), hot = n >= IF_HOT_LINKS || st >= IF_HOT_STRAIN;
  const hit = Object.assign({}, IF_YANK, { dmg: Math.round(IF_YANK.dmg + IF_YANK_LINK * n + IF_YANK_STRAIN * st) }, hot ? { stun: 48, stop: 12, big: 2, fx: 'hellBig' } : null);
  O.boundT = 0; O.ifLinks = 0; F.ifStrain = 0;
  emit(M, 'unbind', O, { by: F.slot, yank: true, hot, n });
  applyContact(M, F, O, hit, [O.x, O.y - 110], null);
  return true;
}

// âncora: a corrente arrasta o preso para o chão de onde ele estiver e as correntes do abismo saem embaixo dele
const IF_ANCHOR = Object.assign({}, HIT_DEFAULTS, {
  idx: 29, dmg: 30, stun: 42, bstun: 0, kb: [40, -900], akb: [40, 1300], gb: true, stop: 10, h: 'mid', fx: 'abyssChains', sfx: 'chainHit', unblock: true, big: 2, g: 0, ifNoLink: true,
});
function hellAnchor(M, F, O) {
  if (!ifBound(F, O)) return false;
  const n = ifLinks(O), hit = Object.assign({}, IF_ANCHOR, { dmg: IF_ANCHOR.dmg + IF_ANCHOR_LINK * n });
  O.boundT = 0; O.ifLinks = 0;
  emit(M, 'unbind', O, { by: F.slot, yank: true, anchor: true, n });
  applyContact(M, F, O, hit, [O.x, O.y - 60], null);
  return true;
}

Object.assign(CHAR_DEFS.infernal, { onTick: ifOnTick, onContact: ifOnContact, modHit: ifModHit, onTaut: ifOnTaut });

// ---------- o oponente na ponta da corrente, nos combos fluidos ----------
const IF_CHEST = 104;           // do gancho até a âncora do preso (o gancho prende no peito dele)
const IF_HOLD_FLOOR = -6;       // preso, nunca encosta no chão (encostar derrubaria)
const IF_HELD_ST = new Set(['hitstun', 'juggle', 'grabbed']);

function ifPinTo(O, tx, ty, k, anim) {
  const lim = ARENA.half - ARENA.wallPad;
  if (O.st === 'hitstun') { setState(O, 'juggle'); O.stunT = 12; }
  O.x = lerp(O.x, clamp(tx, -lim, lim), k); O.y = Math.min(IF_HOLD_FLOOR, lerp(O.y, ty, k));
  O.vx = 0; O.vy = 0; O.grav = 1; O.noPush = 1;
  O.stunT = Math.max(O.stunT, O.sf + 8);
  if (anim && O.anim !== anim) playAnim(O, anim);
}
const ifCanHold = (F, O, f, f0, f1) => f >= f0 && f <= f1 && (F.hitMask & 1) && IF_HELD_ST.has(O.st) && O.hp > 0;

// entre f0 e f1 o oponente fica no gancho: acompanha a ponta da corrente da pose do quadro f
function ifGrip(M, F, O, f, f0, f1, k = 0.45, anim = 'ifHeld') {
  if (!ifCanHold(F, O, f, f0, f1)) return false;
  const C = charOf(F), S = sampleSkel(C, C.anims['mv.' + F.mv], f), p = S.hook || S.tip;
  if (!p) return false;
  ifPinTo(O, F.x + F.face * p[0], F.y + p[1] + IF_CHEST, k, anim);
  if (f === f1) O.noPush = 0;
  return true;
}

// o oponente segue uma tabela de alturas ([quadro, y em relação a F]): o ioiô da corrente
function ifYoYo(M, F, O, f, f0, f1, table, dx, k = 0.55, anim = 'ifHeld') {
  if (!ifCanHold(F, O, f, f0, f1)) return false;
  let y = table[0][1];
  for (let i = 0; i < table.length; i++) {
    if (f >= table[i][0]) y = table[i][1];
    if (i + 1 < table.length && f >= table[i][0] && f < table[i + 1][0]) {
      y = lerp(table[i][1], table[i + 1][1], (f - table[i][0]) / (table[i + 1][0] - table[i][0]));
      break;
    }
  }
  ifPinTo(O, F.x + F.face * dx, F.y + y, k, anim);
  if (f === f1) O.noPush = 0;
  return true;
}

// o oponente fica parado onde está (o carcereiro é quem anda na corrente)
function ifStay(M, F, O, f, f0, f1, ty = null, anim = 'ifHeld') {
  if (!ifCanHold(F, O, f, f0, f1)) return false;
  ifPinTo(O, O.x, ty === null ? O.y : ty, 0.4, anim);
  if (f === f1) O.noPush = 0;
  return true;
}
