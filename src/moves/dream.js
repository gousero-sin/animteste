// Golpes do Senhor do Sono (dados) — base: o dedo que aponta, o aceno, a bênção, a mão soberana, o decreto, as pálpebras
// erguidas e os chutes longos de sonâmbulo. Os outros golpes ficam em dream-special.js (areia, aéreos, supremo),
// dream-plus.js (direções e o portão do Sonhar) e dream-combos.js (sequências).
//
// MECÂNICA DE ASSINATURA — SONO E O SONHAR. Tudo é estado da simulação (determinístico):
//  - SONO (O.snoSleep, 0 a 100, no oponente): areia e golpes com `sleep` somam (metade no bloqueio). O tempo reduz devagar e
//    acertar o Senhor do Sono reduz mais. SONOLENTO (≥ 34): anda a 90%. PESADO (≥ 67): os comandos chegam até 3 quadros
//    atrasados (F.inDelay, gancho do motor que vale igual para humano e IA).
//  - ADORMECER (100): assim que estiver livre e no chão, o oponente cochila de pé (estado snoNap) por até 90 quadros. Apertar
//    botões encurta (5 quadros por toque, nunca menos de 26). Qualquer golpe acorda, e o primeiro faz ×1,35. O Sono volta a
//    40 e por 150 quadros não sobe (O.snoWakeT): quem acorda tem espaço para reagir.
//  - O SONHAR (F.snoRealmT, 360 quadros, recarga de 780 depois que acaba): ↓ + pesado em quem está adormecido ou Pesado. O Sono
//    dele cai a 30 (os atrasos somem: o sonho tem outras regras) e não sobe enquanto durar. Gravidade 70% para os dois; os
//    especiais saem no formato pesadelo.
//  - DANO DE SONHO: no Sonhar os golpes dele fazem só 35% de dano real e o resto vai para a reserva (O.snoDreamDmg, a parte
//    branca na barra de vida). Acordou sozinho: a reserva inteira vira dano. Se o oponente o acertar antes, o sonho quebra e só
//    50% é pago. O supremo cobra a reserva inteira na hora.
'use strict';

const SNO_MAX = 100, SNO_T1 = 34, SNO_T2 = 67;
const SNO_DECAY = 0.02;          // Sono perdido por quadro depois da pausa
const SNO_DECAY_WAIT = 150;      // quadros sem ganhar Sono até começar a baixar
const SNO_RELIEF = 7;            // acertar o Senhor do Sono reduz o Sono: base
const SNO_RELIEF_K = 0.09;       // e por ponto de dano
const SNO_BLOCK_K = 0.5;         // bloqueado, o golpe soma só metade
const SNO_WALK_K = 0.9;          // Sonolento: velocidade
const SNO_DELAY_MAX = 3;         // Pesado: quadros de atraso nos comandos
const SNO_NAP_LEN = 90, SNO_NAP_MIN = 26, SNO_NAP_PRESS = 5;
const SNO_NAP_K = 1.35;          // o primeiro golpe em quem dorme
const SNO_AFTER_NAP = 40;        // Sono depois do cochilo
const SNO_AFTER_REALM = 30;      // Sono ao entrar no Sonhar
const SNO_CLEAR = 150;           // desperto: quadros em que o Sono não sobe
const SNO_REALM_LEN = 360, SNO_REALM_CD = 780, SNO_REALM_GRAV = 0.7;
const SNO_REAL_K = 0.35;         // no Sonhar: fração do dano que é real
const SNO_BREAK_K = 0.5;         // sonho quebrado: fração da reserva que é paga
const SNO_GRIP_LOW = 14;         // altura de quem está preso rente ao chão, no ar
const SNO_MASH = 0xffff;         // qualquer botão ou direção conta para acordar (ver snoNapStep)

const SNO_FREE_ST = new Set(['idle', 'walk', 'run', 'brake', 'land', 'block', 'parry']);
const SNO_HELD_ST = new Set(['hitstun', 'juggle']);

const SNO_SAND = ['sh', 'hF', 'sigil'];
const SNO_ARM = ['sh', 'eF', 'hF'];
const SNO_ARM_B = ['sh', 'eB', 'hB'];
const SNO_LEG = ['kF', 'fF'];
const SNO_LEG_HIP = ['hip', 'kF', 'fF'];
const SNO_HEEL = ['kB', 'fB'];
const SNO_HEEL_HIP = ['hip', 'kB', 'fB'];

const snoLim = () => ARENA.half - ARENA.wallPad;
const snoTier = v => (v >= SNO_T2 ? 2 : v >= SNO_T1 ? 1 : 0);

// ---------- estado ----------
// round novo: createFighter não conhece estes campos. F é o Senhor do Sono, O quem sonha (no espelho, cada um faz os dois papéis)
function snoInit(M, F, O) {
  if (F.snoRound === M.round) return;
  F.snoRound = M.round;
  F.snoRealmT = 0; F.snoRealmCd = 0; F.snoHolding = 0;
  O.snoSleep = 0; O.snoDreamDmg = 0; O.snoNapT = 0; O.snoNapPend = false; O.snoWakeT = 0; O.snoGainT = 0;
  O.inDelay = 0;
}

// soma Sono: quem acabou de acordar e quem já está no Sonhar não ganha
function snoAddSleep(M, F, O, n) {
  if (!(n > 0) || O.hp <= 0 || O.snoWakeT > 0 || F.snoRealmT > 0 || O.st === 'snoNap') return;
  const was = snoTier(O.snoSleep);
  O.snoSleep = Math.min(SNO_MAX, O.snoSleep + n);
  O.snoGainT = SNO_DECAY_WAIT;
  const now = snoTier(O.snoSleep);
  if (now > was) emit(M, 'snoTier', F, { target: O.slot, tier: now });
  if (O.snoSleep >= SNO_MAX && !O.snoNapPend) { O.snoNapPend = true; emit(M, 'snoNod', F, { target: O.slot }); }
}

// ---------- o cochilo ----------
function snoNapStep(M, F, O) {
  F.vx = approach(F.vx, 0, GROUND_FRICTION * DT);
  // botão ou direção novos: o corpo briga com o sono
  const fresh = inAt(F, 0) & ~inAt(F, 1) & SNO_MASH;
  if (fresh) { F.snoNapT -= SNO_NAP_PRESS; emit(M, 'snoMash', F, { left: F.snoNapT }); }
  F.snoNapT--;
  if (F.snoNapT > 0 || F.sf < SNO_NAP_MIN) return;
  snoWoke(M, O, F, false);
  toNeutral(F, O);
}
function snoNapBegin(M, F, O) {
  // o motor carrega depois dos golpes: o estado próprio entra na tabela na primeira vez que alguém dorme
  if (!ST.snoNap) ST.snoNap = snoNapStep;
  O.snoNapPend = false;
  O.mv = null; O.vx *= 0.2; O.vy = 0; O.y = 0;
  O.snoNapT = SNO_NAP_LEN;
  O.comboHits = 0; O.comboDmg = 0;
  go(O, 'snoNap', 'snoNapping');
  emit(M, 'snoNapOn', F, { target: O.slot });
}
// acordou (F é o Senhor do Sono, O quem dormia)
function snoWoke(M, F, O, byHit) {
  O.snoNapT = 0;
  O.snoSleep = F.snoRealmT > 0 ? Math.min(O.snoSleep, SNO_AFTER_REALM) : SNO_AFTER_NAP;
  O.snoWakeT = SNO_CLEAR;
  O.snoGainT = SNO_DECAY_WAIT;
  emit(M, 'snoNapOff', F, { target: O.slot, byHit });
}

// ---------- O Sonhar ----------
const snoCanRealm = (F, O) => F.snoRealmT <= 0 && F.snoRealmCd <= 0 && O.hp > 0 && (O.st === 'snoNap' || O.snoNapPend || O.snoSleep >= SNO_T2);
function snoRealmEnter(M, F, O) {
  if (!snoCanRealm(F, O)) return false;
  F.snoRealmT = SNO_REALM_LEN;
  O.snoDreamDmg = 0;
  O.snoNapPend = false;
  if (O.st !== 'snoNap') O.snoSleep = Math.min(O.snoSleep, SNO_AFTER_REALM);
  O.inDelay = 0;
  emit(M, 'snoRealmOn', F, { target: O.slot });
  return true;
}
// a reserva vira dano de verdade. Acordar sacode (stagger), quebrar não: quem quebrou o sonho continua o golpe dele
function snoPayReserve(M, F, O, k, jolt) {
  const n = Math.round((O.snoDreamDmg || 0) * k);
  O.snoDreamDmg = 0;
  if (n <= 0 || O.hp <= 0) return 0;
  const lethal = O.hp - n <= 0;
  if (lethal || (jolt && !isInvulnerable(O) && O.st !== 'cineVictim')) {
    const h = Object.assign({}, HIT_DEFAULTS, { idx: 0, dmg: n, stun: 16, bstun: 0, kb: [0, 0], akb: [0, -220], stop: 8, h: 'mid', fx: 'snoDreamPay', sfx: 'snoPay', big: 1, unblock: true, noScale: true, g: 0, chip: 0, jp: 0 });
    const c = F.connected, cf = F.confirmed, combo = O.comboHits;
    O.comboHits = 0;
    doHit(M, F, O, h, [O.x, O.y - 110], sgn(O.x - F.x) || F.face, null);
    O.comboHits = combo;
    F.connected = c; F.confirmed = cf;
  } else O.hp = Math.max(1, O.hp - n);
  return n;
}
// why: 'wake' (o tempo acabou: paga tudo), 'break' (acertaram o Senhor do Sono: paga metade), 'ko' (a luta acabou), 'cine' (supremo)
function snoRealmEnd(M, F, O, why) {
  if (F.snoRealmT <= 0) return;
  F.snoRealmT = 0;
  F.snoRealmCd = SNO_REALM_CD;
  F.grav = 1; O.grav = 1;
  O.snoSleep = Math.min(O.snoSleep, SNO_AFTER_REALM);
  O.snoWakeT = Math.max(O.snoWakeT, SNO_CLEAR);
  const had = O.snoDreamDmg;
  const paid = why === 'ko' ? (O.snoDreamDmg = 0, 0) : snoPayReserve(M, F, O, why === 'break' ? SNO_BREAK_K : 1, why === 'wake');
  emit(M, 'snoRealmOff', F, { target: O.slot, why, had, paid });
}

// ---------- passo por quadro ----------
function snoOnTick(M, F, O) {
  snoInit(M, F, O);
  if (F.snoRealmCd > 0) F.snoRealmCd--;
  if (O.snoWakeT > 0) O.snoWakeT--;
  // o sonho
  if (F.snoRealmT > 0) {
    if (M.phase !== 'fight' || F.hp <= 0 || O.hp <= 0) snoRealmEnd(M, F, O, 'ko');
    else {
      F.grav = SNO_REALM_GRAV; O.grav = SNO_REALM_GRAV;
      F.snoRealmT--;
      if (F.snoRealmT <= 0 || M.timer <= 1) { F.snoRealmT = Math.max(1, F.snoRealmT); snoRealmEnd(M, F, O, 'wake'); }
    }
  }
  if (M.phase !== 'fight') { O.inDelay = 0; return; }
  // acordou apanhando (o timer acorda dentro do próprio estado)
  if (O.snoNapT > 0 && O.st !== 'snoNap') snoWoke(M, F, O, true);
  // chegou a 100: cochila assim que estiver livre e no chão
  if (O.snoNapPend && O.y >= -1 && SNO_FREE_ST.has(O.st)) snoNapBegin(M, F, O);
  // o tempo reduz devagar
  if (O.snoGainT > 0) O.snoGainT--;
  else if (O.snoSleep > 0 && !O.snoNapPend && O.snoNapT <= 0) O.snoSleep = Math.max(0, O.snoSleep - SNO_DECAY);
  // as faixas
  const tier = snoTier(O.snoSleep);
  if (tier >= 1 && O.snoNapT <= 0) {
    O.moveK = Math.min(O.moveK, SNO_WALK_K);
    O.moveT = Math.max(O.moveT, 2);
  }
  O.inDelay = tier >= 2 && O.snoNapT <= 0 ? clamp(1 + Math.floor((O.snoSleep - SNO_T2) / 11), 1, SNO_DELAY_MAX) : 0;
}

// ---------- ganchos do lutador ----------
function snoModHit(M, A, D, h) {
  snoInit(M, A, D);
  let out = h;
  if (D.st === 'snoNap') out = Object.assign({}, out, { dmg: Math.round(out.dmg * SNO_NAP_K), snoNapHit: true });
  // no Sonhar a maior parte do dano fica para depois
  if (A.snoRealmT > 0) {
    const real = Math.max(1, Math.round(out.dmg * SNO_REAL_K));
    out = Object.assign({}, out, { dmg: real, snoDream: out.dmg - real });
  }
  return out;
}
function snoOnContact(M, A, D, r, h, p) {
  if (r === 'hit') {
    if (h.sleep) snoAddSleep(M, A, D, h.sleep);
    if (h.snoDream && A.snoRealmT > 0) {
      const n = D.comboHits, sc = n <= 2 || h.noScale ? 1 : Math.max(0.3, 1 - 0.1 * (n - 2));
      D.snoDreamDmg = (D.snoDreamDmg || 0) + Math.round(h.snoDream * sc);
      emit(M, 'snoReserve', A, { target: D.slot, n: Math.round(h.snoDream * sc), px: p[0], py: p[1] });
    }
    if (h.snoNapHit) emit(M, 'snoNapHit', A, { target: D.slot, px: p[0], py: p[1] });
  } else if (r === 'block' && h.sleep) snoAddSleep(M, A, D, h.sleep * SNO_BLOCK_K);
}
// quem acerta o Senhor do Sono clareia a cabeça; se ele estiver sonhando, o sonho quebra
function snoOnDefend(M, D, A, r, h) {
  if (r !== 'hit') return;
  snoInit(M, D, A);
  A.snoSleep = Math.max(0, (A.snoSleep || 0) - (SNO_RELIEF + (h.dmg || 0) * SNO_RELIEF_K));
  if (A.snoNapPend && A.snoSleep < SNO_MAX) A.snoNapPend = false;
  if (D.snoRealmT > 0) snoRealmEnd(M, D, A, 'break');
}

Object.assign(CHAR_DEFS.dream, { onTick: snoOnTick, modHit: snoModHit, onContact: snoOnContact, onDefend: snoOnDefend });

// ---------- a pegada de areia ----------
function snoJointAt(F, f, joint) {
  const C = charOf(F), S = sampleSkel(C, C.anims['mv.' + F.mv], f);
  return S[joint] || null;
}
// entre f0 e f1 a areia segura o oponente no ponto da pose, desde que o primeiro acerto tenha entrado.
// ground: de pé, afundado até a canela; no ar: suspenso onde a pose manda
function snoGrip(M, F, O, f, f0, f1, o = {}) {
  if (f < f0 || f > f1 || !(F.hitMask & 1) || !SNO_HELD_ST.has(O.st) || O.hp <= 0) return false;
  const p = snoJointAt(F, f, o.joint || 'hF');
  if (!p) return false;
  const lim = snoLim(), k = o.k || 0.5;
  const tx = clamp(F.x + F.face * (p[0] + (o.dx || 0)), -lim, lim);
  if (o.ground && O.st === 'hitstun' && O.y >= -2) {
    O.x = lerp(O.x, tx, k); O.vx = 0; O.noPush = 1;
    O.stunT = Math.max(O.stunT, O.sf + 8);
    if (O.anim !== 'snoSunk') playAnim(O, 'snoSunk');
    if (f === f1) O.noPush = 0;
    return true;
  }
  const ty = o.ground ? -SNO_GRIP_LOW : Math.min(-2, F.y + p[1] + (o.dy !== undefined ? o.dy : 100));
  if (O.st === 'hitstun') { setState(O, 'juggle'); O.stunT = 12; }
  O.x = lerp(O.x, tx, k); O.y = lerp(O.y, ty, k);
  O.vx = 0; O.vy = 0; O.noPush = 1;
  O.stunT = Math.max(O.stunT, O.sf + 8);
  if (O.anim !== 'snoFloat') playAnim(O, 'snoFloat');
  if (f === f1) O.noPush = 0;
  return true;
}

// ---------- poses de base ----------
Object.assign(CHAR_DEFS.dream.poses, snoPoses({
  // dedo que aponta: o braço sobe sem pressa e o dedo solta uma lasca de areia
  snoPointW: { hip: [-6, -88], ln: -6, hd: 6, hF: [26, -28], hB: [-8, 40], fF: [22, 0], fB: [-28, 0], pl: 6, pa: -60, aux: 1, glow: 0.3 },
  snoPoint: { hip: [12, -84], ln: 12, hd: 2, hF: [58, -14], hB: [-14, 34], fF: [44, 0], fB: [-30, 0], pl: 64, pa: -4, aux: 3, glow: 1 },
  snoPointEnd: { hip: [6, -86], ln: 6, hd: 4, hF: [50, -2], hB: [-10, 38], fF: [38, 0], fB: [-28, 0], pl: 26, pa: 6, aux: 3, glow: 0.3 },
  // aceno: a outra mão atravessa com a manga aberta
  snoWaveW: { hip: [-4, -86], ln: -8, hd: 6, hF: [20, 22], hB: [-30, -18], fF: [30, 0], fB: [-30, 0] },
  snoWave: { hip: [14, -82], ln: 16, hd: 2, hF: [-6, 30], hB: [60, -10], fF: [46, 0], fB: [-30, 0] },
  // bênção: as duas mãos em concha e a areia estoura entre elas
  snoBlessW: { hip: [-8, -90], ln: -10, hd: -2, hF: [28, -30], hB: [18, -34], fF: [24, 0], fB: [-32, 0], pl: 12, pa: -80, aux: 1, glow: 0.6 },
  snoBless: { hip: [18, -80], ln: 22, hd: 4, hF: [60, -6], hB: [52, 6], fF: [52, 0], fB: [-34, 0], pl: 56, pa: 0, aux: 1, glow: 1 },
  // mão soberana: ergue o braço devagar, a areia sobe e vira uma mão enorme que desce
  snoHandW: { hip: [-6, -92], ln: -10, hd: -8, hF: [14, -54], hB: [-14, 30], fF: [24, 0], fB: [-28, 0], pl: 40, pa: -78, aux: 2, glow: 0.6 },
  snoHandUp: { hip: [-10, -96], ln: -14, hd: -12, hF: [10, -60], hB: [-16, 26], fF: [24, 0], fB: [-32, 0], pl: 76, pa: -66, aux: 2, glow: 1 },
  snoHandHit: { hip: [18, -72], ln: 30, hd: 4, hF: [60, 8], hB: [-22, 26], fF: [52, 0], fB: [-40, 0], pl: 92, pa: 8, aux: 2, glow: 1 },
  snoHandEnd: { hip: [12, -76], ln: 18, hd: 6, hF: [50, 18], hB: [-18, 30], fF: [48, 0], fB: [-36, 0], pl: 40, pa: 34, aux: 2, glow: 0.3 },
  // decreto: recolhe a mão ao peito e empurra uma lâmina de areia
  snoDecreeW: { hip: [-14, -86], ln: -10, hd: 6, hF: [10, -8], hB: [16, 14], fF: [26, 0], fB: [-44, 0], pl: 4, pa: 0, aux: 3, glow: 0.8 },
  snoDecree: { hip: [26, -78], ln: 22, hd: -2, hF: [60, -10], hB: [-26, 24], fF: [66, 0], fB: [-42, 0], pl: 118, pa: -2, aux: 3, glow: 1 },
  snoDecreeEnd: { hip: [18, -80], ln: 14, hd: 2, hF: [50, 0], hB: [-20, 28], fF: [60, 0], fB: [-40, 0], pl: 44, pa: 4, aux: 3, glow: 0.3 },
  // pálpebras erguidas: as mãos baixas e tudo sobe de uma vez
  snoLiftW: { hip: [-2, -64], ln: 18, hd: 6, hF: [26, 34], hB: [8, 36], fF: [34, 0], fB: [-34, 0], pl: 8, pa: 40, aux: 1, glow: 0.5 },
  snoLift: { hip: [8, -88], ln: -2, hd: -14, hF: [50, -30], hB: [-6, 18], fF: [38, 0], fB: [-26, 0], pl: 46, pa: -70, aux: 3, glow: 1 },
  snoLiftTop: { hip: [6, -96], ln: -10, hd: -18, hF: [28, -58], hB: [-14, 22], fF: [30, -4], fB: [-18, 0], pl: 62, pa: -82, aux: 3, glow: 0.6 },
  // chutes: perna longa, quase preguiçosa até a hora
  snoKickW: { hip: [-6, -90], ln: -6, hd: 6, hF: [22, 18], hB: [-12, 34], fF: [26, -44], fB: [-14, 0] },
  snoKick: { hip: [-8, -88], ln: -22, hd: 10, hF: [8, 22], hB: [-20, 30], fF: [86, -62], fB: [-16, 0] },
  snoSweepW: { hip: [-4, -66], ln: 16, hd: 6, hF: [28, 24], hB: [2, 36], fF: [30, 0], fB: [-32, 0] },
  snoSweep: { hip: [4, -50], ln: 26, hd: -6, hF: [40, 34], hB: [-10, 36], fF: [92, -6], fB: [-26, 0] },
}));

MOVES.dream = {
  // dedo que aponta: sobe sem pressa e uma lasca de areia sai do dedo
  L1: {
    name: 'Dedo que Aponta', s: 6, a: 3, r: 12,
    anim: [[0, 'ready'], [3, 'snoPointW', 'o'], [6, { p: 'snoPoint', gh: 0.5 }, 'snap'], [9, 'snoPoint'], [14, 'snoPointEnd', 'o'], [21, 'ready', 'sine']],
    vel: [[0, 0], [3, 170], [7, 0]],
    hits: [{ f: 6, n: 3, seg: SNO_SAND, pad: 13, dmg: 36, stun: 18, bstun: 11, kb: [190, 0], stop: 4, h: 'high', fx: 'snoGrit', sfx: 'snoFlick', sleep: 3 }],
    cancel: ['L2', 'K', 'HF', 'HU', 'S', 'X'], cw: [6, 16],
  },
  // aceno: a outra mão atravessa, a manga abre
  L2: {
    name: 'Aceno de Manga', s: 6, a: 3, r: 13,
    anim: [[0, 'snoPoint'], [3, { p: 'snoWaveW', gh: 0.2 }, 'o'], [6, { p: 'snoWave', gh: 0.6 }, 'snap'], [9, 'snoWave'], [15, { p: 'snoWave', hB: [44, 2] }, 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 170], [7, 0]],
    hits: [{ f: 6, n: 3, seg: SNO_ARM_B, pad: 19, dmg: 32, stun: 22, bstun: 12, kb: [230, 0], stop: 5, h: 'mid', fx: 'snoGrit', sfx: 'snoSleeve', sleep: 3 }],
    ev: [[6, 'snoSleeveFx']],
    cancel: ['L3', 'H', 'HF', 'HU', 'K', 'S', 'X'], cw: [6, 17],
  },
  // bênção: as mãos em concha sobem e a areia estoura na cara
  L3: {
    name: 'Bênção de Areia', s: 8, a: 4, r: 15,
    anim: [[0, 'snoWave'], [4, { p: 'snoBlessW', gh: 0.2 }, 'o'], [7, { p: 'snoBlessW', hip: [-10, -92] }], [8, { p: 'snoBless', gh: 0.8 }, 'snap'], [12, 'snoBless'], [19, { p: 'snoBless', hip: [8, -82], pl: 26 }, 'o'], [27, 'ready', 'sine']],
    vel: [[0, 0], [6, 0], [8, 260], [11, 40], [13, 0]],
    hits: [{ f: 8, n: 4, seg: SNO_SAND, pad: 22, dmg: 46, stun: 22, bstun: 13, kb: [380, -60], stop: 6, h: 'high', fx: 'snoBurst', sfx: 'snoBurst', big: 1, sleep: 6 }],
    ev: [[4, 'snoPouchDip'], [8, 'snoBurstFx']],
    cancel: ['S', 'X'], cw: [8, 22],
  },
  // mão soberana: o braço sobe devagar, a areia vira uma mão enorme que se resolve de uma vez
  H: {
    name: 'Mão Soberana', s: 16, a: 4, r: 24,
    anim: [
      [0, 'ready'], [6, { p: 'snoHandW' }, 'o'], [12, { p: 'snoHandUp', gh: 0.2 }, 'sine'], [14, { p: 'snoHandUp', hip: [-12, -98] }],
      [16, { p: 'snoHandHit', gh: 1 }, 'snap'], [20, { p: 'snoHandHit', gh: 0.4 }], [30, { p: 'snoHandEnd', gh: 0 }, 'o'], [44, 'ready', 'sine'],
    ],
    vel: [[0, 0], [12, 0], [16, 200], [19, 0]],
    hits: [{ f: 16, n: 4, seg: SNO_SAND, pad: 28, dmg: 100, stun: 26, bstun: 18, kb: [340, 0], stop: 9, h: 'high', fx: 'snoSandHand', sfx: 'snoSlam', g: 40, big: 1, chip: 3, sleep: 8 }],
    ev: [[6, 'snoPouchDip'], [16, 'snoHandSlam']],
    cancel: ['S', 'X'], cw: [16, 32],
  },
  // decreto: uma lâmina de areia que empurra até a parede
  HF: {
    name: 'Decreto', s: 15, a: 5, r: 23,
    anim: [[0, 'ready'], [8, { p: 'snoDecreeW', gh: 0.2 }, 'sine'], [13, { p: 'snoDecreeW', hip: [-18, -84], glow: 1 }], [15, { p: 'snoDecree', gh: 1 }, 'snap'], [20, 'snoDecree'], [27, { p: 'snoDecreeEnd', gh: 0.2 }, 'o'], [43, 'ready', 'sine']],
    vel: [[0, 0], [11, 0], [13, 560], [19, 280], [23, 0]],
    hits: [{ f: 15, n: 5, seg: SNO_SAND, pad: 20, dmg: 92, stun: 28, bstun: 17, kb: [840, -160], stop: 9, wb: true, h: 'mid', fx: 'snoBlade', sfx: 'snoBlade', big: 1, chip: 3, sleep: 6 }],
    ev: [[8, 'snoPouchDip'], [15, 'snoCapeSnap']],
    cancel: ['S', 'X'], cw: [15, 31],
  },
  // pálpebras erguidas: sobe tudo de uma vez e levanta o oponente
  HU: {
    name: 'Pálpebras Erguidas', s: 11, a: 6, r: 22,
    anim: [[0, 'ready'], [6, { p: 'snoLiftW', gh: 0.2 }, 'sine'], [11, { p: 'snoLift', gh: 0.9 }, 'snap'], [14, { p: 'snoLiftTop', gh: 0.7 }], [17, { p: 'snoLiftTop', gh: 0.3 }], [28, { p: 'snoHang', gh: 0 }, 'o'], [39, 'ready', 'sine']],
    vel: [[0, 0], [7, 160], [12, 40], [14, 0]],
    hits: [{ f: 11, n: 6, seg: SNO_SAND, pad: 22, dmg: 70, stun: 30, bstun: 15, kb: [70, -1180], stop: 8, h: 'mid', fx: 'snoBurst', sfx: 'snoBurst', big: 1, jp: 0, chip: 2, sleep: 5 }],
    ev: [[6, 'snoPouchDip'], [11, 'snoRiseFx']],
    jc: true, cancel: ['S', 'X'], cw: [11, 28],
  },
  // passo de sonâmbulo: a perna longa sobe como quem não percebe e acerta
  K: {
    name: 'Passo de Sonâmbulo', s: 7, a: 4, r: 14,
    anim: [[0, 'ready'], [4, 'snoKickW', 'o'], [7, { p: 'snoKick', gh: 0.5 }, 'snap'], [11, 'snoKick'], [25, 'ready', 'sine']],
    vel: [[0, 0], [5, 110], [8, 0]],
    hits: [{ f: 7, n: 4, seg: SNO_LEG, pad: 19, dmg: 56, stun: 18, bstun: 13, kb: [340, 0], stop: 6, h: 'mid', fx: 'snoThud', sfx: 'snoKick', sleep: 3 }],
    ev: [[7, 'snoCapeSnap']],
    cancel: ['H', 'HF', 'HU', 'S', 'X'], cw: [7, 19],
  },
  // rasteira de areia: varre baixo, a barra da capa vai junto
  KD: {
    name: 'Rasteira de Areia', s: 9, a: 5, r: 18,
    anim: [[0, 'ready'], [5, 'snoSweepW', 'o'], [9, { p: 'snoSweep', gh: 0.6 }, 'snap'], [14, 'snoSweep'], [23, 'snoSweepW', 'o'], [32, 'ready', 'sine']],
    hits: [{ f: 9, n: 5, seg: SNO_LEG, pad: 18, dmg: 52, stun: 20, bstun: 12, kb: [190, 0], kd: true, stop: 6, h: 'low', fx: 'snoThud', sfx: 'snoKick', sleep: 3 }],
    ev: [[9, 'snoSandDrag']],
    cancel: ['S', 'X'], cw: [9, 22],
  },
};

// plano de controlar o espaço: fica longe com a nuvem, a mariposa e a areia que engole, e entra quando o Sono pesa
AI_DATA.dream = {
  plan: 'zoner', range: 170, keep: 300, poke: ['L1', 'K', 'KD', 'HF'], far: ['SN', 'SF', 'SD'], mid: ['SN', 'HF', 'SF'], approach: ['HF', 'LF'],
  antiAir: ['SU', 'HU'],
  combos: [['L1', 'L2', 'L3'], ['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH'], ['K', 'HF'], ['L1', 'L2', 'SF'], ['L1', 'K', 'H']],
  punish: [['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH'], ['HF'], ['L1', 'L2', 'L3']],
};
