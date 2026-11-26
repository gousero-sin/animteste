// Golpes de Destiny (dados) — base: a ankh na mão, a ankh monumental que serve de clava, a lança de sol, a asa e os chutes.
// Os outros golpes ficam em destiny-special.js (feitiços e os dois supremos), destiny-plus.js (direções e aéreos) e
// destiny-combos.js (sequências).
//
// MECÂNICAS, todas estado da simulação (determinísticas):
//  - FORMA DOURADA: `spell` no acerto marca o que é feitiço (1 = magia de mão, 2 = feitiço de verdade). Feitiço de verdade
//    que acerta junta uma ANKH DE OURO (F.dtnAnkh, até 6): cada uma fortalece os feitiços e adianta o medidor. Apanhar
//    no primeiro golpe de um combo derruba uma ankh, que cai no chão.
//  - LADO VERMELHO (F.dtnRedT): o primeiro supremo abre a forma, com ou sem acerto. As ankhs de ouro viram STACKS iniciais
//    (F.dtnStacks, até 6). Os feitiços agora CURAM: parte do dano volta como vida, e cada feitiço de verdade que acerta
//    soma um stack. Conjurar custa sangue (um pouco de vida), então errar um feitiço dói. As recargas andam em dobro.
//  - FÚRIA DOS DEUSES (XF): só no Lado Vermelho, com os stacks cheios, e sai do mesmo botão do supremo. Gasta os stacks e
//    encerra a forma.
//  - O PREÇO (F.dtnPriceT): ao acabar a forma, por qualquer motivo, ele paga 5% da vida (nunca morre disso) e fica um tempo
//    sem juntar ankhs, com os feitiços enfraquecidos e sem poder transformar de novo.
//  - BALANÇA (F.dtnScale), OLHO (O.dtnEyeT) e COLUNA (O.dtnPinT): estados com vida própria, ver dtnOnTick.
'use strict';

const DTN_ANKH_MAX = 6;
const DTN_ANKH_DMG = 0.03;      // cada ankh de ouro: feitiços 3% mais fortes
const DTN_ANKH_METER = 2;       // cada ankh ganha adianta o medidor
const DTN_GAIN_CD = 14;         // um mesmo golpe múltiplo não enche os contadores
const DTN_STACK_MAX = 6;
const DTN_ANKHS_PER_STACK = 2;  // duas ankhs de ouro viram um stack ao transformar
const DTN_RED_LIFE = 720;       // doze segundos de Lado Vermelho
const DTN_LS_HAND = 0.18;       // quanto do dano vira vida: magia de mão
const DTN_LS_SPELL = 0.42;       // quanto do dano vira vida: feitiço de verdade
const DTN_RED_SPELL = 1.06;
const DTN_BLOOD_COST = 10;      // conjurar no Lado Vermelho custa sangue
const DTN_PRICE_LIFE = 480;     // oito segundos pagando o preço
const DTN_PRICE_HP = 0.05;      // fração da vida máxima cobrada ao fim da forma
const DTN_PRICE_SPELL = 0.82;
const DTN_EYE_SLOW = 0.62;
const DTN_PIN_LIFE = 54;        // coluna de hieróglifos: preso no lugar
const DTN_SCALE_LIFE = 96;      // a balança fica de pé por 1,6 s
const DTN_SCALE_HP = 90;
const DTN_SCALE_R = 118;

const DTN_REACH = ['sh', 'hF', 'sigil'];   // do ombro ao feitiço (acerta mesmo colado)
const DTN_DOT = ['sigil'];
const DTN_LEG = ['hip', 'kF', 'fF'];
const DTN_SHIN = ['kF', 'fF'];
const DTN_HEEL = ['hip', 'kB', 'fB'];
const DTN_HELD_ST = new Set(['hitstun', 'juggle']);
const DTN_FREE_ST = new Set(['idle', 'walk', 'run', 'land', 'brake', 'block']);
const DTN_SPELL_IDS = new Set(['SN', 'SF', 'SD', 'SU', 'SB', 'JS', 'JSD']);

// o mesmo golpe, no Lado Vermelho, troca de impacto e de som
const DTN_RED_FX = { dtnAnkhFx: 'dtnBloodFx', dtnAnkhBig: 'dtnBloodBig', dtnAnkhHuge: 'dtnBloodHuge', dtnSandFx: 'dtnBloodSand', dtnBootFx: 'dtnBootRed', dtnScarabFx: 'dtnScarabRed', dtnEyeFx: 'dtnEyeRed', dtnSunFx: 'dtnSunRed' };
const DTN_RED_SFX = { dtnAnkhS: 'dtnBloodS', dtnAnkhB: 'dtnBloodB', dtnSandS: 'dtnBloodS', dtnScarabS: 'dtnBloodS', dtnSunS: 'dtnBloodB' };

const dtnLim = () => ARENA.half - ARENA.wallPad;
const dtnIsRed = F => F.dtnRedT > 0;

// ---------- estado ----------
// round novo: createFighter não conhece estes campos
function dtnInit(M, F, O) {
  if (F.dtnRound === M.round) return;
  F.dtnRound = M.round;
  F.dtnAnkh = 0; F.dtnStacks = 0; F.dtnRedT = 0; F.dtnPriceT = 0; F.dtnGainCd = 0; F.dtnEndPending = false; F.dtnScale = null;
  O.dtnEyeT = 0; O.dtnPinT = 0; O.dtnPinX = 0;
}

function dtnGainAnkh(M, F, n = 1) {
  if (F.dtnPriceT > 0 || dtnIsRed(F) || F.dtnGainCd > 0 || F.dtnAnkh >= DTN_ANKH_MAX) return;
  F.dtnAnkh = Math.min(DTN_ANKH_MAX, F.dtnAnkh + n);
  F.dtnGainCd = DTN_GAIN_CD;
  F.meter = Math.min(100, F.meter + DTN_ANKH_METER * n);
  emit(M, 'dtnAnkhGain', F, { n: F.dtnAnkh, full: F.dtnAnkh >= DTN_ANKH_MAX });
}
function dtnGainStack(M, F, n = 1) {
  if (!dtnIsRed(F) || F.dtnEndPending || F.dtnGainCd > 0 || F.dtnStacks >= DTN_STACK_MAX) return;
  F.dtnStacks = Math.min(DTN_STACK_MAX, F.dtnStacks + n);
  F.dtnGainCd = DTN_GAIN_CD;
  emit(M, 'dtnStack', F, { n: F.dtnStacks, full: F.dtnStacks >= DTN_STACK_MAX });
}

// abre o Lado Vermelho: as ankhs de ouro viram os primeiros stacks
function dtnTurnRed(M, F) {
  F.dtnStacks = Math.min(DTN_STACK_MAX, Math.floor(F.dtnAnkh / DTN_ANKHS_PER_STACK));
  emit(M, 'dtnTransform', F, { ankhs: F.dtnAnkh, stacks: F.dtnStacks });
  F.dtnAnkh = 0;
  F.dtnRedT = DTN_RED_LIFE;
  F.dtnPriceT = 0;
  F.dtnEndPending = false;
}
// fim da forma: o preço, para que transformar seja uma decisão
function dtnRedEnd(M, F) {
  F.dtnRedT = 0; F.dtnStacks = 0; F.dtnAnkh = 0; F.dtnEndPending = false;
  F.dtnPriceT = DTN_PRICE_LIFE;
  if (M.phase === 'fight') F.hp = Math.max(1, F.hp - Math.round(F.hpMax * DTN_PRICE_HP));
  emit(M, 'dtnRedEnd', F, {});
}

// ---------- balança ----------
function dtnScaleEnd(M, F, why) {
  if (!F.dtnScale) return;
  emit(M, 'dtnScaleEnd', F, { why });
  F.dtnScale = null;
}
// a balança pesa o golpe: absorve golpe e projétil. No ouro, vira ankh; no sangue, vira vida
function dtnAbsorbHit(M, D, A, h, p, P) {
  dtnInit(M, D, A);
  if (!D.dtnScale || h.unblock || h.cine || h.grab) return false;
  const dir = h.dir || (P ? sgn(P.vx || P.face) : (sgn(D.x - A.x) || A.face));
  if (P) killProj(M, P, 'absorbed');
  else { A.hitMask |= 1 << h.idx; A.connected = true; A.vx = -dir * 280; }
  M.hitstop = Math.max(M.hitstop, Math.min(h.stop || 4, 6));
  D.dtnScale.hp -= h.dmg;
  if (dtnIsRed(D)) D.hp = Math.min(D.hpMax, D.hp + Math.round(h.dmg * DTN_LS_SPELL));
  else dtnGainAnkh(M, D, 1);
  emit(M, 'dtnScaleHit', D, { px: p[0], py: p[1], dir, red: dtnIsRed(D), proj: !!P });
  if (D.dtnScale.hp <= 0) dtnScaleEnd(M, D, 'broke');
  return true;
}
function dtnStepScale(M, F, O) {
  const Q = F.dtnScale;
  if (!Q) return;
  if (--Q.t <= 0) { dtnScaleEnd(M, F, 'life'); return; }
  for (const P of M.projectiles) {
    const def = PROJ[P.type];
    if (P.dead || P.owner === F.slot || P.hold || def.solid || def.noReflect || (def.active && !def.active(P))) continue;
    if (Math.hypot(P.x - F.x, P.y - (F.y - 100)) > DTN_SCALE_R) continue;
    dtnAbsorbHit(M, F, O, projHit(P), [P.x, P.y], P);
    if (!F.dtnScale) return;
  }
}

// ---------- coluna e olho ----------
function dtnPinStep(M, F, O) {
  if (!(O.dtnPinT > 0)) return;
  O.dtnPinT--;
  if (O.y < -2 || O.st === 'juggle' || O.st === 'ko' || O.st === 'cineVictim' || O.st === 'grabbed') { O.dtnPinT = 0; emit(M, 'dtnPinEnd', O, {}); return; }
  O.x = O.dtnPinX; O.vx = 0;
  O.moveK = 0; O.moveT = Math.max(O.moveT, 2);
  if (O.dtnPinT === 0) { O.moveT = 0; O.moveK = 1; emit(M, 'dtnPinEnd', O, {}); }
}
function dtnPinStart(M, F, O, life) {
  O.dtnPinT = life; O.dtnPinX = O.x;
  if (O.st === 'hitstun' && O.anim !== 'dtnPinned') playAnim(O, 'dtnPinned');
  emit(M, 'dtnPinStart', O, { by: F.slot, x: O.x, red: dtnIsRed(F) });
}
function dtnEyeStep(O) {
  if (!(O.dtnEyeT > 0)) return;
  O.dtnEyeT--;
  if (!(O.dtnPinT > 0)) { O.moveK = DTN_EYE_SLOW; O.moveT = Math.max(O.moveT, 2); }
}

// ---------- passo por quadro ----------
function dtnStepRed(M, F) {
  if (F.dtnPriceT > 0) F.dtnPriceT--;
  if (F.dtnEndPending) {
    // a Fúria encerra a forma quando a cena acaba (na cinemática este passo nem roda)
    if (!(F.st === 'attack' && F.mv === 'XF')) dtnRedEnd(M, F);
    return;
  }
  if (!dtnIsRed(F)) return;
  if (--F.dtnRedT <= 0) { dtnRedEnd(M, F); return; }
  // o sangue corre depressa: as recargas andam em dobro
  for (const k in F.cd) if (F.cd[k] > 0) F.cd[k]--;
  if (M.phase === 'fight' && !(F.sealT > 0) && F.dtnStacks >= DTN_STACK_MAX && pressed(M, F, IN.SUPER, 3) && (DTN_FREE_ST.has(F.st) || (F.st === 'attack' && F.connected))) startMove(M, F, 'XF', IN.SUPER);
}
function dtnOnTick(M, F, O) {
  dtnInit(M, F, O);
  if (F.dtnGainCd > 0) F.dtnGainCd--;
  dtnStepScale(M, F, O);
  dtnPinStep(M, F, O);
  dtnEyeStep(O);
  dtnStepRed(M, F);
}

// ---------- ganchos do lutador ----------
function dtnModHit(M, A, D, h) {
  dtnInit(M, A, D);
  const red = dtnIsRed(A), spell = h.spell || 0;
  if (!red && !spell) return h;
  if (red) {
    return Object.assign({}, h, {
      dmg: spell ? Math.round(h.dmg * DTN_RED_SPELL) : h.dmg,
      ls: spell === 2 ? DTN_LS_SPELL : spell === 1 ? DTN_LS_HAND : h.ls,
      fx: DTN_RED_FX[h.fx] || h.fx,
      sfx: DTN_RED_SFX[h.sfx] || h.sfx,
    });
  }
  const k = (A.dtnPriceT > 0 ? DTN_PRICE_SPELL : 1) * (1 + A.dtnAnkh * DTN_ANKH_DMG);
  if (k === 1) return h;
  return Object.assign({}, h, { dmg: Math.round(h.dmg * k) });
}
function dtnOnContact(M, A, D, r, h) {
  if (r !== 'hit') return;
  if (h.spell === 2 || h.stack) { if (dtnIsRed(A)) dtnGainStack(M, A, 1); else dtnGainAnkh(M, A, 1); }
  if (h.eye) { D.dtnEyeT = Math.max(D.dtnEyeT || 0, h.eye); emit(M, 'dtnEyeOn', D, { by: A.slot, red: dtnIsRed(A) }); }
}
// apanhar derruba uma ankh de ouro: ela cai no chão
function dtnOnDefend(M, D, A, r) {
  if (r !== 'hit' || dtnIsRed(D) || D.comboHits !== 1 || !(D.dtnAnkh > 0)) return;
  D.dtnAnkh--;
  emit(M, 'dtnAnkhLost', D, { n: D.dtnAnkh });
}

Object.assign(CHAR_DEFS.destiny, {
  onTick: dtnOnTick,
  modHit: dtnModHit,
  onContact: dtnOnContact,
  onDefend: dtnOnDefend,
  absorbHit: dtnAbsorbHit,
  // o supremo não se repete: na forma, o botão só serve para a Fúria; pagando o preço, ele não transforma
  canStart(M, F, id) {
    dtnInit(M, F, M.fighters[1 - F.slot]);
    if (id === 'X') return !dtnIsRed(F) && !(F.dtnPriceT > 0);
    return true;
  },
  // no Lado Vermelho, conjurar custa sangue
  onStart(M, F, O, id) {
    dtnInit(M, F, O);
    if (id === 'XF') { F.dtnStacks = 0; F.dtnEndPending = true; return; } // a forma acaba com a cena, nunca no meio dela
    if (dtnIsRed(F) && DTN_SPELL_IDS.has(id)) {
      F.hp = Math.max(1, F.hp - DTN_BLOOD_COST);
      emit(M, 'dtnBleed', F, { id });
    }
  },
});

// ---------- a pegada: as ankhs seguram ----------
function dtnSigilAt(F, f) {
  const C = charOf(F), S = sampleSkel(C, C.anims['mv.' + F.mv], f);
  return S.sigil || null;
}
// entre f0 e f1 o oponente fica seguro no ponto do feitiço, desde que o primeiro acerto do golpe tenha entrado
function dtnGrip(M, F, O, f, f0, f1, k = 0.42) {
  if (f < f0 || f > f1 || !(F.hitMask & 1) || !DTN_HELD_ST.has(O.st) || O.hp <= 0) return false;
  const p = dtnSigilAt(F, f);
  if (!p) return false;
  const lim = dtnLim();
  const tx = clamp(F.x + F.face * p[0], -lim, lim), ty = Math.min(-2, F.y + p[1] + 100);
  if (O.st === 'hitstun') { setState(O, 'juggle'); O.stunT = 12; }
  O.x = lerp(O.x, tx, k); O.y = lerp(O.y, ty, k);
  O.vx = 0; O.vy = 0; O.grav = 1; O.noPush = 1;
  O.dtnPinT = 0;
  O.stunT = Math.max(O.stunT, O.sf + 8);
  if (O.anim !== 'dtnHeld') playAnim(O, 'dtnHeld');
  if (f === f1) O.noPush = 0;
  return true;
}

// ---------- poses de base ----------
Object.assign(CHAR_DEFS.destiny.poses, dtnPoses({
  // palma: empurra a ankh para a frente como quem carimba o ar
  dtnPalmW: { hip: [-10, -84], ln: -12, hd: -4, hF: [8, -40], hB: [20, -8], fF: [26, 0], fB: [-32, 0], pl: 34, pa: -120, aux: 0, sq: 0.97 },
  dtnPalm: { hip: [12, -80], ln: 14, hd: -6, hF: [58, -20], hB: [-34, 10], fF: [40, 0], fB: [-32, 0], pl: 54, pa: -4, aux: 2, glow: 0.7 },
  dtnPalmOver: { hip: [14, -78], ln: 20, hd: -2, hF: [52, -8], hB: [-36, 2], fF: [40, 0], fB: [-32, 0], pl: 44, pa: 26, aux: 2, glow: 0.3 },
  dtnPalmEnd: { hip: [4, -85], ln: 6, hd: -3, hF: [46, -14], hB: [-16, 8], fF: [32, 0], fB: [-28, 0], pl: 24, pa: -40, aux: 0 },
  // revés: a mão cruza o peito e a ankh volta girando pelo outro lado
  dtnBackW: { hip: [-8, -84], ln: 8, hd: 0, hF: [-18, -8], hB: [26, -22], fF: [28, 0], fB: [-30, 0], pl: 48, pa: 160, aux: 2, sq: 0.97 },
  dtnBack: { hip: [14, -79], ln: 18, hd: -8, hF: [58, -6], hB: [-32, 14], fF: [46, 0], fB: [-32, 0], pl: 64, pa: 6, aux: 2, glow: 0.7 },
  dtnBackOver: { hip: [14, -82], ln: 12, hd: -12, hF: [46, -42], hB: [-36, 10], fF: [46, 0], fB: [-32, 0], pl: 54, pa: -56, aux: 2, glow: 0.3 },
  // ankh monumental: nasce do chão, sobe nas duas mãos e desce como clava
  dtnMonPre: { hip: [-14, -68], ln: 14, hd: 8, hF: [16, 4], hB: [6, 8], fF: [24, 0], fB: [-38, 0], pl: 70, pa: 150, aux: 2, glow: 0.4, sq: 0.95 },
  dtnMonW: { hip: [-10, -100], ln: -18, hd: -16, hF: [12, -74], hB: [2, -62], fF: [22, -3], fB: [-34, -5], pl: 120, pa: -112, aux: 2, glow: 0.9, sq: 1.03 },
  dtnMon: { hip: [18, -64], ln: 28, hd: -6, hF: [60, 12], hB: [36, 6], fF: [60, 0], fB: [-46, 0], pl: 118, pa: 22, aux: 2, glow: 1, sq: 0.98 },
  dtnMonSink: { hip: [22, -56], ln: 36, hd: 2, hF: [52, 30], hB: [22, 24], fF: [62, 0], fB: [-48, 0], pl: 104, pa: 48, aux: 2, glow: 0.6, sq: 0.96 },
  dtnMonEnd: { hip: [10, -68], ln: 22, hd: 8, hF: [46, 18], hB: [6, 16], fF: [54, 0], fB: [-42, 0], pl: 70, pa: 70, aux: 2, glow: 0.3 },
  // lança de sol: recolhe a luz junto da cintura e a estende até o outro lado
  dtnSunPre: { hip: [-10, -84], ln: -6, hd: 0, hF: [12, -26], hB: [20, -14], fF: [34, 0], fB: [-40, 0], pl: 30, pa: 170, aux: 4, glow: 0.5 },
  dtnSunW: { hip: [-24, -72], ln: -14, hd: 4, hF: [-22, 8], hB: [36, -26], fF: [36, 0], fB: [-50, 0], pl: 36, pa: 176, aux: 4, glow: 0.9, sq: 0.97 },
  dtnSun: { hip: [24, -75], ln: 17, hd: -8, hF: [62, -18], hB: [-44, 12], fF: [66, 0], fB: [-48, 0], pl: 232, pa: 0, aux: 4, glow: 1, sq: 1.02 },
  dtnSunOver: { hip: [28, -72], ln: 21, hd: -6, hF: [62, -10], hB: [-48, 4], fF: [66, 0], fB: [-48, 0], pl: 244, pa: 4, aux: 4, glow: 0.8 },
  // asa de Hórus: abaixa até o chão e sobe com o braço aberto; as penas de ouro levantam quem estiver ali
  dtnWingW: { hip: [-6, -50], ln: 30, hd: 6, hF: [28, 34], hB: [-18, 24], fF: [40, 0], fB: [-42, 0], pl: 60, pa: 70, aux: 3, glow: 0.5, sq: 0.94 },
  dtnWing1: { hip: [6, -81], ln: 4, hd: -10, hF: [48, -24], hB: [-18, 18], fF: [34, 0], fB: [-30, 0], pl: 104, pa: -36, aux: 3, glow: 0.8 },
  dtnWing2: { hip: [6, -99], ln: -14, hd: -24, hF: [28, -70], hB: [-28, 12], fF: [28, -6], fB: [-20, -4], pl: 130, pa: -84, aux: 3, glow: 1, sq: 1.05 },
  dtnWingTop: { hip: [2, -96], ln: -8, hd: -18, hF: [20, -70], hB: [-36, -8], fF: [22, -2], fB: [-16, -2], pl: 90, pa: -96, aux: 3, glow: 0.4 },
  // chute: seco, com a capa estalando atrás da sandália
  dtnKickPre: { hip: [-6, -78], ln: 8, hd: 4, hF: [38, -8], hB: [-22, 4], fF: [28, 0], fB: [-26, 0], sq: 0.96 },
  dtnKickW: { hip: [-10, -89], ln: -14, hd: 2, hF: [36, -26], hB: [-32, -8], fF: [40, -60], fB: [-14, 0] },
  dtnKick: { hip: [-12, -91], ln: -32, hd: 14, hF: [32, -34], hB: [-50, -20], fF: [102, -72], fB: [-14, 0], glow: 0.3 },
  dtnKickOver: { hip: [-8, -90], ln: -28, hd: 12, hF: [30, -32], hB: [-48, -14], fF: [96, -90], fB: [-14, 0], glow: 0.2 },
  dtnKickEnd: { hip: [-4, -87], ln: -10, hd: 4, hF: [42, -20], hB: [-22, -4], fF: [40, -34], fB: [-14, 0] },
  // rasteira: a perna varre e a areia levanta
  dtnSweepW: { hip: [-6, -52], ln: 26, hd: 2, hF: [32, 22], hB: [-6, 34], fF: [40, 0], fB: [-40, 0], sq: 0.96 },
  dtnSweep: { hip: [2, -42], ln: 38, hd: -10, hF: [28, 38], hB: [-28, 30], fF: [108, -4], fB: [-30, 0], glow: 0.4 },
  // no ar
  dtnAirPalmW: { hip: [0, -89], ln: -6, hd: 0, hF: [16, -32], hB: [-18, 8], fF: [18, -30], fB: [-18, -18], pl: 40, pa: -44, aux: 2 },
  dtnAirPalm: { hip: [0, -89], ln: 10, hd: 0, hF: [54, -4], hB: [-20, 10], fF: [20, -28], fB: [-20, -14], pl: 64, pa: 20, aux: 2, glow: 0.5 },
  dtnAirKickW: { hip: [0, -89], ln: 6, hd: 2, hF: [28, -16], hB: [-24, 2], fF: [20, -50], fB: [-16, -18] },
  dtnAirKick: { hip: [0, -89], ln: -22, hd: 12, hF: [20, -22], hB: [-36, -6], fF: [96, -38], fB: [-22, -20], glow: 0.3 },
  dtnAirMonW: { hip: [0, -89], ln: -14, hd: -8, hF: [22, -54], hB: [-18, -6], fF: [14, -30], fB: [-16, -14], pl: 100, pa: -104, aux: 2, glow: 0.7 },
  dtnAirMon: { hip: [0, -87], ln: 24, hd: 8, hF: [48, 16], hB: [-18, 10], fF: [20, -40], fB: [-24, -8], pl: 112, pa: 50, aux: 2, glow: 1 },
}));

MOVES.destiny = {
  // palma de ankh: a ankh ganha tamanho de clava no instante do toque
  L1: {
    name: 'Palma de Ankh', s: 5, a: 3, r: 11,
    anim: [[0, 'ready'], [2, 'dtnPalmW', 'o'], [5, { p: 'dtnPalm', gh: 0.5 }, 'snap'], [8, { p: 'dtnPalmOver', gh: 0.2 }, 'o'], [13, 'dtnPalmEnd', 'sine'], [19, 'ready', 'sine']],
    vel: [[0, 0], [3, 170], [6, 0]],
    hits: [{ f: 5, n: 3, seg: DTN_REACH, pad: 24, dmg: 31, stun: 18, bstun: 11, kb: [190, 0], stop: 4, h: 'high', fx: 'dtnAnkhFx', sfx: 'dtnAnkhS', spell: 1 }],
    ev: [[3, 'dtnSwish']],
    cancel: ['L2', 'K', 'HF', 'HU', 'S', 'X'], cw: [5, 15],
  },
  L2: {
    name: 'Revés do Ankh', s: 6, a: 3, r: 13,
    anim: [[0, 'dtnPalmOver'], [3, 'dtnBackW', 'o'], [6, { p: 'dtnBack', gh: 0.7 }, 'snap'], [9, { p: 'dtnBackOver', gh: 0.2 }, 'o'], [15, 'dtnPalmEnd', 'sine'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 210], [7, 0]],
    hits: [{ f: 6, n: 3, seg: DTN_REACH, pad: 24, dmg: 34, stun: 20, bstun: 12, kb: [210, 0], stop: 5, h: 'mid', fx: 'dtnAnkhFx', sfx: 'dtnAnkhS', spell: 1 }],
    ev: [[3, 'dtnSwish']],
    cancel: ['K', 'HF', 'HU', 'S', 'X'], cw: [6, 17],
  },
  // a ankh monumental: sai do chão, sobe e desce como clava; segurado, junta mais ouro
  H: {
    name: 'Ankh Monumental', s: 14, a: 4, r: 22,
    charge: { at: 10, min: 18, max: 45, btn: IN.HEAVY },
    anim: [[0, 'ready'], [4, 'dtnMonPre', 'o'], [10, 'dtnMonW', 'sine'], [14, { p: 'dtnMon', gh: 0.9 }, 'snap'], [18, { p: 'dtnMonSink', gh: 0.2 }, 'o'], [28, 'dtnMonEnd', 'sine'], [38, 'ready', 'sine']],
    vel: [[0, 0], [11, 180], [16, 0]],
    hits: [{ f: 14, n: 4, seg: DTN_REACH, pad: 30, dmg: 72, stun: 25, bstun: 16, kb: [380, 0], stop: 7, h: 'mid', fx: 'dtnAnkhBig', sfx: 'dtnAnkhB', big: 1, g: 32, spell: 2 }],
    ev: [[4, 'dtnGather'], [14, 'dtnMonSlam']],
    cancel: ['S', 'X'], cw: [14, 28],
  },
  // lança de sol: a luz atravessa o palco e arremessa até a parede
  HF: {
    name: 'Lança de Rá', s: 15, a: 4, r: 22,
    anim: [[0, 'ready'], [5, 'dtnSunPre', 'sine'], [11, 'dtnSunW', 'o'], [15, { p: 'dtnSun', gh: 1 }, 'snap'], [19, { p: 'dtnSunOver', gh: 0.3 }, 'o'], [29, { p: 'dtnSun', pl: 96, hip: [16, -76], gh: 0 }, 'sine'], [41, 'ready', 'sine']],
    vel: [[0, 0], [11, 280], [17, 60], [21, 0]],
    hits: [{ f: 15, n: 4, seg: DTN_REACH, pad: 24, dmg: 72, stun: 26, bstun: 16, kb: [820, -140], wb: true, stop: 8, h: 'mid', fx: 'dtnSunFx', sfx: 'dtnSunS', big: 1, g: 28, spell: 2 }],
    ev: [[9, 'dtnGather'], [15, 'dtnSunLance']],
    cancel: ['S', 'X'], cw: [15, 30],
  },
  // asa de Hórus: o arco sobe em penas de ouro e levanta
  HU: {
    name: 'Asa de Hórus', s: 9, a: 4, r: 20,
    anim: [[0, 'ready'], [5, 'dtnWingW', 'o'], [9, { p: 'dtnWing1', gh: 0.8 }, 'snap'], [12, { p: 'dtnWing2', gh: 0.8 }], [17, { p: 'dtnWingTop', gh: 0.2 }, 'o'], [25, { p: 'dtnWingTop', turn: 1 }, 'sine'], [33, { p: 'ready', turn: 2 }, 'sine']],
    vel: [[0, 0], [5, 150], [10, 0]],
    jc: true,
    hits: [{ f: 9, n: 4, seg: DTN_REACH, pad: 30, dmg: 62, stun: 30, bstun: 14, kb: [90, -1160], akb: [90, -1000], stop: 7, h: 'mid', fx: 'dtnAnkhBig', sfx: 'dtnAnkhB', big: 1, spell: 2 }],
    ev: [[9, 'dtnWingBeat']],
    cancel: ['S', 'X'], cw: [9, 26],
  },
  // chute: a sandália sai reta e a capa estala atrás dela
  K: {
    name: 'Sandália de Ouro', s: 7, a: 4, r: 13,
    anim: [[0, 'ready'], [2, 'dtnKickPre', 'o'], [5, 'dtnKickW', 'o'], [7, { p: 'dtnKick', gh: 0.5 }, 'snap'], [11, { p: 'dtnKickOver', gh: 0.1 }, 'o'], [17, 'dtnKickEnd', 'sine'], [24, 'ready', 'sine']],
    vel: [[0, 0], [4, 170], [8, 0]],
    hits: [{ f: 7, n: 4, seg: DTN_SHIN, pad: 22, dmg: 47, stun: 20, bstun: 13, kb: [300, 0], stop: 6, h: 'mid', fx: 'dtnBootFx', sfx: 'dtnKickS' }],
    ev: [[5, 'dtnSwish'], [7, 'dtnCapeSnap']],
    cancel: ['L1', 'HF', 'S', 'X'], cw: [7, 19],
  },
  KD: {
    name: 'Rasteira de Areia', s: 8, a: 5, r: 18,
    anim: [[0, 'ready'], [4, 'dtnSweepW', 'o'], [8, { p: 'dtnSweep', gh: 0.7 }, 'snap'], [13, { p: 'dtnSweep', fF: [114, -12], gh: 0.2 }, 'o'], [22, { p: 'dtnSweepW', turn: 1 }, 'sine'], [31, { p: 'ready', turn: 2 }, 'sine']],
    vel: [[0, 0], [4, 160], [9, 0]],
    hits: [{ f: 8, n: 5, seg: DTN_LEG, pad: 20, dmg: 50, stun: 26, bstun: 12, kb: [130, 0], kd: true, stop: 6, h: 'low', fx: 'dtnSandFx', sfx: 'dtnKickS' }],
    ev: [[8, 'dtnSandSweep']],
    cancel: ['S', 'X'], cw: [8, 21],
  },
  JL: {
    name: 'Palma no Ar', s: 5, a: 4, r: 11, air: true, landLag: 5,
    anim: [[0, 'dtnFallAir'], [3, 'dtnAirPalmW', 'o'], [5, { p: 'dtnAirPalm', gh: 0.5 }, 'snap'], [9, 'dtnAirPalm'], [20, 'dtnFallAir', 'sine']],
    hits: [{ f: 5, n: 4, seg: DTN_REACH, pad: 24, dmg: 31, stun: 18, kb: [150, -80], akb: [150, -120], stop: 4, h: 'high', fx: 'dtnAnkhFx', sfx: 'dtnAnkhS', spell: 1 }],
    ev: [[3, 'dtnSwish']],
    cancel: ['JK', 'JH', 'JS', 'JSD'], cw: [5, 16],
  },
  JK: {
    name: 'Sandália no Ar', s: 6, a: 5, r: 12, air: true, landLag: 6,
    anim: [[0, 'dtnFallAir'], [3, 'dtnAirKickW', 'o'], [6, { p: 'dtnAirKick', gh: 0.5 }, 'snap'], [11, 'dtnAirKick'], [23, 'dtnFallAir', 'sine']],
    hits: [{ f: 6, n: 5, seg: DTN_LEG, pad: 20, dmg: 46, stun: 20, kb: [240, -100], akb: [240, -160], stop: 5, h: 'high', fx: 'dtnBootFx', sfx: 'dtnKickS' }],
    ev: [[6, 'dtnCapeSnap']],
    cancel: ['JH', 'JS', 'JSD'], cw: [6, 18],
  },
  JH: {
    name: 'Ankh Cadente', s: 9, a: 5, r: 15, air: true, landLag: 8,
    anim: [[0, 'dtnFallAir'], [5, 'dtnAirMonW', 'o'], [9, { p: 'dtnAirMon', gh: 0.7 }, 'snap'], [14, 'dtnAirMon'], [29, 'dtnFallAir', 'sine']],
    hits: [{ f: 9, n: 5, seg: DTN_REACH, pad: 28, dmg: 68, stun: 24, kb: [240, 260], akb: [220, 520], stop: 7, h: 'high', fx: 'dtnAnkhBig', sfx: 'dtnAnkhB', big: 1, spell: 2 }],
    ev: [[4, 'dtnGather'], [9, 'dtnMonSlam']],
    cancel: ['JS', 'JSD'], cw: [9, 22],
  },
};
