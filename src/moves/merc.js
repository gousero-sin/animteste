// Golpes de Azougue, o Alquimista Líquido (dados e mecânica) — base normal e aérea + O ALAMBIQUE ALQUÍMICO.
// Direcionais, aéreos de ↓ e LC ficam em merc-plus.js; especiais, supremo, projéteis e IA em merc-special.js;
// sequências e o cadastro final em CHAR_DEFS.merc ficam no fim de merc-combos.js.
//
// MECÂNICA DE ASSINATURA — O ALAMBIQUE ALQUÍMICO (determinística, simétrica nos slots 0/1, prefixo `mrc`):
//  - FRASCO (F.mrcFlask: até 2 reagentes: 1 = Enxofre, 2 = Mercúrio, 3 = Sal).
//  - Entram no frasco (fora de cinemática):
//      1 (Enxofre)  -> lançar SN (Gota de Enxofre) ou acertar H / HF (ou H / HF em chargeLv === 2 mesmo defendido!);
//      2 (Mercúrio) -> lançar SF (Agulha de Azougue) ou acertar o golpe final de combo fluido leve (LC*);
//      3 (Sal)      -> lançar SD (Selo de Sal), acertar fim de combo fluido de chute (KC*), ou HD em chargeLv === 2 (mesmo defendido!).
//  - Ao entrar o 2º reagente, ambos reagem na hora (F.mrcFlask = [], F.mrcTransT = 360):
//      1) 1+1 Fogo de Cinábrio   : +16% de dano nos golpes pesados e especiais;
//      2) 2+2 Prata Viva         : caminhada/corrida +16% mais rápidas e projéteis 35% mais velozes;
//      3) 3+3 Chumbo Filosófico  : reduz dano recebido em 18% (afterState) e dá armadura no início de H e SF;
//      4) 1+2 Mercúrio Rubro     : todo acerto de especial ou fim de combo fluido causa +12 de dano químico instantâneo;
//      5) 1+3 Calx Ardente       : golpes bloqueados dão +5 de bstun e +6 de dano de raspão (chip seguro piso 1);
//      6) 2+3 Espelho Líquido    : +10 de barra imediata e SF/SU atravessam projéteis fracos (<= 30 de dano).
//  - RUBEDO (A Pedra Filosofal): ao ativar a 3ª transmutação distinta no mesmo round (popcount(F.mrcMask) >= 3, uma vez
//    por round), entra em Rubedo (F.mrcRubedoT = 420): regenera +35 HP na entrada, +18% de dano em tudo e +12% de passo.
//  - PURGAR ALAMBIQUE (SB, recarga 120): esvazia F.mrcFlask (+10 de barra por reagente, 30 de dano) ou encerra a
//    transmutação ativa (+10 de barra, 30 de dano); completamente seco, solta pulso defensivo leve de 18 de dano.
'use strict';

const MRC_TRANS_DUR = 360, MRC_RUBEDO_DUR = 420, MRC_RUBEDO_HEAL = 35;
const MRC_CINN_DMG = 0.16, MRC_RUBEDO_DMG = 0.18, MRC_SILVER_SPD = 1.16, MRC_RUBEDO_SPD = 1.12;
const MRC_LEAD_DR = 0.18, MRC_CHEM_DMG = 12, MRC_CALX_BSTUN = 5, MRC_CALX_CHIP = 6;
const MRC_MIRROR_METER = 10, MRC_MIRROR_PASS = 30;
const MRC_PURGE_CD = 120, MRC_PURGE_STRONG = 30, MRC_PURGE_WEAK = 18, MRC_PURGE_METER = 10;

const MRC_LC_FINS = new Set(['LC', 'LCF', 'LCD', 'LCU', 'LCB']);
const MRC_KC_FINS = new Set(['KC', 'KCF', 'KCD', 'KCU', 'KCB']);
const MRC_PROJS = new Set(['mrcGlob', 'mrcGrandGlob', 'mrcDrop']);

// segmentos anatômicos: todo golpe com braço moldado inclui 'sh', 'eF', 'hF', 'sigil' para acertar quem está colado
const MRC_BLADE = ['sh', 'eF', 'hF', 'sigil'];
const MRC_HAND = ['sh', 'eF', 'hF'];
const MRC_BACK_ARM = ['sh', 'eB', 'hB'];
const MRC_HEAD = ['neck', 'head'];
const MRC_LEG = ['kF', 'fF'];
const MRC_LEG_HIP = ['hip', 'kF', 'fF'];
const MRC_HEEL = ['kB', 'fB'];
const MRC_HEEL_HIP = ['hip', 'kB', 'fB'];

const mrcLim = () => ARENA.half - ARENA.wallPad;
const mrcLive = M => M.phase === 'fight' && !M.cine;

function mrcPopcount(m) {
  let c = 0, x = m | 0;
  while (x) { x &= x - 1; c++; }
  return c;
}

// par não-ordenado (1..3, 1..3) -> índice de transmutação 1..6
function mrcPairId(a, b) {
  const x = Math.min(a, b), y = Math.max(a, b);
  if (x === 1 && y === 1) return 1;
  if (x === 2 && y === 2) return 2;
  if (x === 3 && y === 3) return 3;
  if (x === 1 && y === 2) return 4;
  if (x === 1 && y === 3) return 5;
  return 6;
}

function mrcInit(M, F) {
  if (F.mrcRound === M.round) return;
  F.mrcRound = M.round;
  F.mrcFlask = [];
  F.mrcTrans = 0;
  F.mrcTransT = 0;
  F.mrcMask = 0;
  F.mrcDidRubedo = 0;
  F.mrcRubedoT = 0;
  F.mrcHp = F.hp;
  F.mrcFed = 0;
  F.mrcArmorUsed = 0;
  F.mrcPurgeStrong = 0;
  F.mrcMirrorN = 0;
  F.mrcXBonus = 0;
}

function mrcActivateTrans(M, F, trans) {
  F.mrcFlask = [];
  F.mrcTrans = trans;
  F.mrcTransT = MRC_TRANS_DUR;
  F.mrcArmorUsed = 0;
  if (trans === 6) F.meter = Math.min(100, F.meter + MRC_MIRROR_METER);
  F.mrcMask |= (1 << (trans - 1));
  emit(M, 'mrcReact', F, { trans, mask: F.mrcMask, works: mrcPopcount(F.mrcMask) });
  if (mrcPopcount(F.mrcMask) >= 3 && !F.mrcDidRubedo) {
    F.mrcDidRubedo = 1;
    F.mrcRubedoT = MRC_RUBEDO_DUR;
    const before = F.hp;
    F.hp = Math.min(F.hpMax, F.hp + MRC_RUBEDO_HEAL);
    F.mrcHp = F.hp;
    emit(M, 'mrcRubedo', F, { heal: F.hp - before, mask: F.mrcMask });
  }
}

function mrcAddReagent(M, F, r, why) {
  mrcInit(M, F);
  if (!mrcLive(M) || !(r >= 1 && r <= 3)) return;
  F.mrcFlask.push(r);
  emit(M, 'mrcBrew', F, { reagent: r, count: F.mrcFlask.length, why: why || '' });
  if (F.mrcFlask.length >= 2) {
    const a = F.mrcFlask[0], b = F.mrcFlask[1];
    mrcActivateTrans(M, F, mrcPairId(a, b));
  }
}

// utilitário para testes e cenários de captura
function mrcSetAlchemy(M, F, o = {}) {
  mrcInit(M, F);
  if (o.flask !== undefined) F.mrcFlask = o.flask.slice(0, 2);
  if (o.trans !== undefined) { F.mrcTrans = o.trans; F.mrcTransT = o.trans ? (o.transT || MRC_TRANS_DUR) : 0; }
  if (o.mask !== undefined) F.mrcMask = o.mask;
  if (o.rubedo) { F.mrcRubedoT = o.rubedo === true ? MRC_RUBEDO_DUR : o.rubedo; F.mrcDidRubedo = 1; }
  F.mrcHp = F.hp;
}

// Espelho Líquido (2+3): SF e SU atravessam projéteis fracos (<= 30 de dano) mesmo durante quadros invulneráveis
const mrcMirroring = F => F.mrcTrans === 6 && F.mrcTransT > 0 && F.st === 'attack' && (F.mv === 'SF' || F.mv === 'SU');
function mrcMirrorCheck(M, F) {
  if (!mrcMirroring(F)) return;
  const body = worldBox(F, charOf(F).hurtStand), box = [body[0] - 18, body[1] - 10, body[2] + 36, body[3] + 10];
  for (const P of M.projectiles) {
    if (P.dead || P.owner === F.slot || P.hold || PROJ[P.type].solid || projHit(P).dmg > MRC_MIRROR_PASS) continue;
    if (!overlapBox(projBox(P), box)) continue;
    killProj(M, P, 'mrcMirror');
    F.mrcMirrorN = (F.mrcMirrorN || 0) + 1;
    emit(M, 'mrcMirrorPass', F, { px: P.x, py: P.y, ptype: P.type });
  }
}

function mrcOnTick(M, F) {
  mrcInit(M, F);
  mrcMirrorCheck(M, F);
  if (!mrcLive(M)) return;
  // Prata Viva (2+2) dá +16% de velocidade; Rubedo dá +12% (só se não estiver lento por efeito inimigo: moveT <= 2)
  let spdK = 1;
  if (F.mrcTrans === 2 && F.mrcTransT > 0) spdK = Math.max(spdK, MRC_SILVER_SPD);
  if (F.mrcRubedoT > 0) spdK = Math.max(spdK, MRC_RUBEDO_SPD);
  if (spdK > 1 && F.moveT <= 2) { F.moveK = spdK; F.moveT = 2; }
}

function mrcAfterState(M, F) {
  mrcInit(M, F);
  // Chumbo Filosófico (3+3): devolve 18% do dano recebido desde o último quadro (nunca em cine nem nocauteado)
  if (F.hp > F.mrcHp) {
    F.mrcHp = F.hp;
  } else if (F.hp < F.mrcHp) {
    const lost = F.mrcHp - F.hp;
    if (M.phase === 'fight' && !M.cine && F.hp > 0 && F.mrcTrans === 3 && F.mrcTransT > 0) {
      const refund = Math.round(lost * MRC_LEAD_DR);
      if (refund > 0) {
        F.hp = Math.min(F.hpMax, F.hp + refund);
        emit(M, 'mrcLeadGuard', F, { refund, lost });
      }
    }
    F.mrcHp = F.hp;
  }
  // Chumbo Filosófico (3+3): 1 acerto de armadura no início de H (1..11) e SF (1..9)
  if (F.mrcTrans === 3 && F.mrcTransT > 0 && F.st === 'attack' && !F.mrcArmorUsed) {
    if ((F.mv === 'H' && F.mf >= 1 && F.mf <= 11) || (F.mv === 'SF' && F.mf >= 1 && F.mf <= 9)) F.armorT = 1;
  }
  if (mrcLive(M)) {
    if (F.mrcTransT > 0 && --F.mrcTransT === 0) F.mrcTrans = 0;
    if (F.mrcRubedoT > 0) F.mrcRubedoT--;
  }
}

function mrcOnStart(M, F, O, id) {
  mrcInit(M, F);
  F.mrcFed = 0;
  F.mrcArmorUsed = 0;
  if (!mrcLive(M)) return;
  if (id === 'SN') mrcAddReagent(M, F, 1, 'SN');
  else if (id === 'SF') mrcAddReagent(M, F, 2, 'SF');
  else if (id === 'SD') mrcAddReagent(M, F, 3, 'SD');
  else if (id === 'SB') {
    const n = F.mrcFlask.length;
    if (n > 0) {
      F.mrcFlask = [];
      const gain = n * MRC_PURGE_METER;
      F.meter = Math.min(100, F.meter + gain);
      F.mrcPurgeStrong = 1;
      emit(M, 'mrcPurge', F, { count: n, meter: gain, kind: 'flask' });
    } else if (F.mrcTransT > 0) {
      F.mrcTrans = 0;
      F.mrcTransT = 0;
      F.meter = Math.min(100, F.meter + MRC_PURGE_METER);
      F.mrcPurgeStrong = 1;
      emit(M, 'mrcPurge', F, { count: 1, meter: MRC_PURGE_METER, kind: 'trans' });
    } else {
      F.mrcPurgeStrong = 0;
      emit(M, 'mrcPurge', F, { count: 0, meter: 0, kind: 'dry' });
    }
  } else if (id === 'X') {
    F.mrcXBonus = F.mrcRubedoT > 0 ? 40 : F.mrcTransT > 0 ? 25 : 0;
  }
  void O;
}

function mrcModHit(M, A, D, h, p, P) {
  mrcInit(M, A);
  if (h.cine) return h;
  let dmg = h.mrcPurgeHit && A.mrcPurgeStrong ? MRC_PURGE_STRONG : h.dmg;
  let bstun = h.bstun || 0;
  let chip = h.chip || 0;
  let changed = dmg !== h.dmg;

  const mv = !P ? moveOf(A) : null;
  const isHeavyOrSpec = P ? MRC_PROJS.has(P.type) : !!(mv && (mv.tier === 3 || mv.special));
  const dmgMult = A.mrcRubedoT > 0 ? (1 + MRC_RUBEDO_DMG)
    : (A.mrcTrans === 1 && A.mrcTransT > 0 && isHeavyOrSpec) ? (1 + MRC_CINN_DMG) : 1;
  if (dmgMult > 1) { dmg = Math.round(dmg * dmgMult); changed = true; }

  // Calx Ardente (1+3): golpes bloqueados causam +5 de bstun e +6 de chip (piso 1 garantido em doBlock)
  if (A.mrcTrans === 5 && A.mrcTransT > 0) {
    bstun += MRC_CALX_BSTUN;
    chip += MRC_CALX_CHIP;
    changed = true;
  }
  void M; void D; void p;
  return changed ? Object.assign({}, h, { dmg, bstun, chip }) : h;
}

function mrcOnContact(M, A, D, r, h, p, P) {
  mrcInit(M, A);
  if (!mrcLive(M)) return;
  const mv = !P ? moveOf(A) : null;
  const isComboEnd = !P && mv && FIN_IDS.has(A.mv) && h.idx === mv.hits.length - 1;
  const isSpecHit = (P && MRC_PROJS.has(P.type)) || (!P && mv && mv.special && !h.cine);

  // 1) efeitos da transmutação ativa no contato
  if (r === 'hit' && A.mrcTrans === 4 && A.mrcTransT > 0 && (isSpecHit || isComboEnd) && D.hp > 0) {
    D.hp = Math.max(M.training ? 1 : 0, D.hp - MRC_CHEM_DMG);
    D.comboDmg += MRC_CHEM_DMG;
    if (D.hp <= 0 && !D.koed) {
      D.koed = true; go(D, 'ko');
      D.vy = Math.min(D.vy, -760); D.y = Math.min(D.y, -2);
    }
    emit(M, 'mrcChemHit', A, { target: D.slot, dmg: MRC_CHEM_DMG, px: p[0], py: p[1] });
  } else if (r === 'block' && A.mrcTrans === 5 && A.mrcTransT > 0) {
    emit(M, 'mrcCalxBurn', A, { target: D.slot, px: p[0], py: p[1] });
  }

  // 2) pingar reagentes: H/HF pingam Enxofre (1), HD em chargeLv === 2 pinga Sal (3); em chargeLv === 2 pingam até na guarda!
  const canFeed = (r === 'hit' || (r === 'block' && A.chargeLv === 2)) && !P && !A.mrcFed;
  if (canFeed) {
    if (A.mv === 'H' || A.mv === 'HF') {
      A.mrcFed = 1;
      mrcAddReagent(M, A, 1, A.mv);
    } else if (A.mv === 'HD' && A.chargeLv === 2) {
      A.mrcFed = 1;
      mrcAddReagent(M, A, 3, 'HD');
    } else if (r === 'hit' && isComboEnd && MRC_LC_FINS.has(A.mv)) {
      A.mrcFed = 1;
      mrcAddReagent(M, A, 2, A.mv);
    } else if (r === 'hit' && isComboEnd && MRC_KC_FINS.has(A.mv)) {
      A.mrcFed = 1;
      mrcAddReagent(M, A, 3, A.mv);
    }
  }
}

function mrcOnDefend(M, D, A, r) {
  mrcInit(M, D);
  if (r === 'armor') D.mrcArmorUsed = 1;
  void A;
}

function mrcAbsorbHit(M, D, A, hit, p, P) {
  mrcInit(M, D);
  if (!P || hit.dmg > MRC_MIRROR_PASS || !mrcMirroring(D)) return false;
  killProj(M, P, 'mrcMirror');
  D.mrcMirrorN = (D.mrcMirrorN || 0) + 1;
  emit(M, 'mrcMirrorPass', D, { px: P.x, py: P.y, ptype: P.type });
  void A; void p;
  return true;
}

Object.assign(MRC_DEF, {
  onTick: mrcOnTick, afterState: mrcAfterState, onStart: mrcOnStart,
  modHit: mrcModHit, onContact: mrcOnContact, onDefend: mrcOnDefend, absorbHit: mrcAbsorbHit,
});

// ---------- ajudas dos roteiros de combo ----------
function mrcGoTo(F, tx, ty) {
  const lim = mrcLim();
  tx = clamp(tx, -lim, lim); ty = Math.min(0, ty);
  F.vx = (tx - F.x) / DT;
  F.vy = (ty - F.y) / DT - statsOf(F).gravity * F.grav * DT;
}
function mrcHoldAt(O, x, y, k, anim) {
  if (O.st === 'hitstun') { setState(O, 'juggle'); O.stunT = 12; }
  O.x = lerp(O.x, clamp(x, -mrcLim(), mrcLim()), k);
  O.y = Math.min(-2, lerp(O.y, y, k));
  O.vx = 0; O.vy = 0; O.grav = 1; O.noPush = 1;
  O.stunT = Math.max(O.stunT, O.sf + 8);
  if (anim && O.anim !== anim) playAnim(O, anim);
}
const MRC_HELD_ST = new Set(['hitstun', 'juggle']);
const mrcCanHold = (F, O) => (F.hitMask & 1) && MRC_HELD_ST.has(O.st) && O.hp > 0 && F.connected && F.confirmed;
function mrcPin(M, F, O, f, f0, f1, anim) {
  if (f < f0 || f > f1 || !mrcCanHold(F, O)) return false;
  if (O.y < -2) { mrcHoldAt(O, O.x, O.y, 0.4, anim === 'hitLow' ? 'airHit' : anim || 'airHit'); return true; }
  O.vx = 0; O.noPush = 1;
  O.stunT = Math.max(O.stunT, O.sf + 8);
  if (anim && O.anim !== anim) playAnim(O, anim);
  if (f === f1) O.noPush = 0;
  void M;
  return true;
}
const mrcFaceO = (F, O) => { F.face = sgn(O.x - F.x) || F.face; };

// ---------- poses metamórficas de base (Pre -> W -> ativo -> Over -> End) ----------
Object.assign(MRC_DEF.poses, mrcPoses({
  // L1: corte elástico com lâmina curta de azougue
  mrcCutPre: { hip: [-2, -76], ln: 4, hd: -4, hF: [20, -20], hB: [-20, 14], fF: [34, 0], fB: [-36, -2], pl: 8, pa: -20, aux: 0.15 },
  mrcCutW: { hip: [-8, -74], ln: -4, hd: 2, hF: [-8, -32], hB: [18, 8], fF: [32, 0], fB: [-38, -2], pl: 18, pa: -42, aux: 0.15 },
  mrcCut: { hip: [16, -70], ln: 20, hd: -10, hF: [58, -8], hB: [-26, 14], fF: [50, 0], fB: [-34, -4], pl: 40, pa: -4, aux: 0.15, glow: 0.4 },
  mrcCutOver: { hip: [18, -68], ln: 24, hd: -12, hF: [52, 16], hB: [-30, 16], fF: [52, 0], fB: [-34, -2], pl: 48, pa: 22, aux: 0.15, glow: 0.25 },
  mrcCutEnd: { hip: [10, -72], ln: 14, hd: -6, hF: [38, 10], hB: [-20, 16], fF: [46, 0], fB: [-34, -2], pl: 12, pa: 14, aux: 0.15 },
  // L2: reverso espelhado fluido
  mrcRevW: { hip: [-8, -72], ln: -2, hd: -2, hF: [-16, 10], hB: [30, -24], fF: [34, 0], fB: [-40, 0], pl: 16, pa: 24, aux: 0.2 },
  mrcRev: { hip: [18, -68], ln: 24, hd: -12, hF: [56, -12], hB: [-24, 16], fF: [54, 0], fB: [-36, -4], pl: 44, pa: -8, aux: 0.2, glow: 0.5 },
  mrcRevOver: { hip: [20, -68], ln: 26, hd: -14, hF: [54, -26], hB: [-32, 18], fF: [56, 0], fB: [-36, -4], pl: 50, pa: -24, aux: 0.2, glow: 0.25 },
  mrcRevEnd: { hip: [12, -72], ln: 16, hd: -8, hF: [36, 6], hB: [-20, 16], fF: [50, 0], fB: [-36, -2] },
  // H: Guilhotina/Maça Monumental de Amálgama (carregável!)
  mrcMacePre: { hip: [-6, -62], ln: 18, hd: 6, hF: [24, 24], hB: [18, 22], fF: [32, 0], fB: [-40, 0], pl: 20, pa: 45, aux: 1, glow: 0.35 },
  mrcMaceW: { hip: [-18, -76], ln: -22, hd: 14, hF: [-18, -48], hB: [-6, -42], fF: [28, 0], fB: [-46, 0], pl: 46, pa: -128, aux: 1, glow: 0.7 },
  mrcMace: { hip: [26, -64], ln: 34, hd: -12, hF: [58, 2], hB: [-34, 12], fF: [64, 0], fB: [-36, -6], pl: 54, pa: 6, aux: 1, glow: 0.9 },
  mrcMaceOver: { hip: [30, -54], ln: 46, hd: -6, hF: [52, 32], hB: [-36, 18], fF: [68, 0], fB: [-36, -4], pl: 62, pa: 34, aux: 1, glow: 0.5, sq: 0.92 },
  mrcMaceEnd: { hip: [18, -68], ln: 20, hd: -8, hF: [38, 16], hB: [-26, 14], fF: [58, 0], fB: [-36, 0], pl: 18, pa: 20, aux: 0.8 },
  // HF: Aríete de Cinábrio (carregável!)
  mrcRamPre: { hip: [-8, -66], ln: 14, hd: -4, hF: [16, 4], hB: [12, 8], fF: [30, 0], fB: [-44, 0], pl: 18, pa: 20, aux: 1, glow: 0.35 },
  mrcRamW: { hip: [-22, -58], ln: 26, hd: -8, hF: [-22, 16], hB: [-12, 8], fF: [24, 0], fB: [-58, 0], pl: 42, pa: 160, aux: 1, glow: 0.75 },
  mrcRam: { hip: [32, -58], ln: 46, hd: -18, hF: [60, -4], hB: [-38, 14], fF: [76, 0], fB: [-32, -10], pl: 60, pa: 0, aux: 1, glow: 0.95 },
  mrcRamOver: { hip: [36, -56], ln: 50, hd: -20, hF: [62, 6], hB: [-44, 18], fF: [80, 0], fB: [-32, -12], pl: 68, pa: 8, aux: 1, glow: 0.5 },
  mrcRamEnd: { hip: [22, -64], ln: 28, hd: -10, hF: [36, 14], hB: [-28, 14], fF: [66, 0], fB: [-36, 0], pl: 18, pa: 16, aux: 0.8 },
  // HU: Espigão Ascendente de Mercúrio
  mrcSpikePre: { hip: [-2, -62], ln: 18, hd: -4, hF: [28, 18], hB: [-18, 18], fF: [36, 0], fB: [-38, 0], pl: 14, pa: 28, aux: 0.6 },
  mrcSpikeUpW: { hip: [-6, -48], ln: 34, hd: -6, hF: [22, 38], hB: [-26, 24], fF: [38, 0], fB: [-42, 0], pl: 26, pa: 42, aux: 0.6, sq: 0.93 },
  mrcSpikeUp: { hip: [12, -92], ln: -10, hd: -22, hF: [44, -46], hB: [-30, -8], fF: [46, 0], fB: [-22, -6], pl: 64, pa: -72, aux: 0.6, glow: 0.85 },
  mrcSpikeTop: { hip: [8, -98], ln: -18, hd: -26, hF: [32, -58], hB: [-32, -18], fF: [42, 0], fB: [-24, -12], pl: 52, pa: -86, aux: 0.6, glow: 0.45 },
  // K e KD
  mrcKickPre: { hip: [-2, -78], ln: 8, hd: -6, hF: [32, -10], hB: [-20, 12], fF: [20, -6], fB: [-30, 0] },
  mrcKickW: { hip: [-8, -80], ln: 4, hd: -4, hF: [28, -8], hB: [-26, 10], fF: [24, -22], fB: [-28, 0] },
  mrcKick: { hip: [16, -84], ln: -8, hd: -6, hF: [32, -14], hB: [-32, 6], fF: [68, -36], fB: [-22, 0], glow: 0.35 },
  mrcKickOver: { hip: [18, -84], ln: -14, hd: -2, hF: [24, -6], hB: [-36, 8], fF: [76, -44], fB: [-22, 0], glow: 0.2 },
  mrcKickEnd: { hip: [10, -80], ln: 6, hd: -6, hF: [30, -6], hB: [-24, 10], fF: [42, -12], fB: [-26, 0] },
  mrcSweepW: { hip: [-8, -52], ln: 28, hd: -6, hF: [34, 28], hB: [-18, 26], fF: [36, 0], fB: [-42, 0], sq: 0.94 },
  mrcSweep: { hip: [8, -40], ln: 38, hd: -10, hF: [28, 44], hB: [-30, 16], fF: [98, -10], fB: [-30, 0], glow: 0.45 },
  mrcSweepOver: { hip: [12, -42], ln: 42, hd: -12, hF: [22, 46], hB: [-34, 20], fF: [104, -16], fB: [-32, 0], glow: 0.2 },
  // no ar (JL, JK, JH)
  mrcAirCutW: { hip: [0, -90], ln: 4, hd: -6, hF: [-4, -28], hB: [-24, 6], fF: [22, -40], fB: [-10, -22], pl: 18, pa: -32, aux: 0.15 },
  mrcAirCut: { hip: [0, -88], ln: 24, hd: -10, hF: [58, 4], hB: [-30, 12], fF: [26, -38], fB: [-14, -14], pl: 48, pa: 8, aux: 0.15, glow: 0.45 },
  mrcAirCutOver: { hip: [0, -88], ln: 28, hd: -12, hF: [50, 22], hB: [-34, 14], fF: [24, -34], fB: [-16, -12], pl: 34, pa: 26, aux: 0.15 },
  mrcAirKickW: { hip: [0, -90], ln: 24, hd: -2, hF: [24, -10], hB: [-24, 0], fF: [-14, -52], fB: [-26, -42] },
  mrcAirKick: { hip: [0, -88], ln: -24, hd: 4, hF: [16, -4], hB: [-36, 8], fF: [82, -22], fB: [64, -36], glow: 0.4 },
  mrcAirKickOver: { hip: [0, -88], ln: -28, hd: 8, hF: [10, 4], hB: [-40, 10], fF: [86, -14], fB: [56, -32] },
  mrcAirMaceW: { hip: [0, -94], ln: -26, hd: 16, hF: [18, -52], hB: [-10, -40], fF: [20, -36], fB: [-14, -22], pl: 44, pa: -110, aux: 1, glow: 0.6 },
  mrcAirMace: { hip: [0, -88], ln: 56, hd: -16, hF: [52, 24], hB: [-30, 20], fF: [-28, -48], fB: [-42, -34], pl: 58, pa: 32, aux: 1, glow: 0.9 },
  mrcAirMaceOver: { hip: [0, -84], ln: 62, hd: -18, hF: [46, 38], hB: [-34, 24], fF: [-34, -44], fB: [-46, -30], pl: 42, pa: 48, aux: 1, glow: 0.4 },
}));

MOVES.merc = {
  L1: {
    name: 'Corte de Azougue', s: 5, a: 3, r: 11,
    anim: [[0, 'ready'], [1, 'mrcCutPre', 'o'], [3, 'mrcCutW', 'o'], [5, { p: 'mrcCut', gh: 0.5 }, 'snap'], [8, { p: 'mrcCutOver', gh: 0.2 }, 'o'], [13, 'mrcCutEnd', 'sine'], [19, 'ready', 'sine']],
    vel: [[0, 0], [3, 240], [6, 0]],
    hits: [{ f: 5, n: 3, seg: MRC_BLADE, pad: 19, dmg: 32, stun: 18, bstun: 11, kb: [195, 0], stop: 4, h: 'mid', fx: 'mrcSlash', sfx: 'mrcSlash' }],
    ev: [[5, 'mrcSlashFx']],
    cancel: ['L2', 'K', 'HF', 'HU', 'S', 'X'], cw: [5, 15],
  },
  L2: {
    name: 'Reverso Espelhado', s: 6, a: 3, r: 13,
    anim: [[0, 'mrcCutOver'], [3, { p: 'mrcRevW', gh: 0.25 }, 'o'], [6, { p: 'mrcRev', gh: 0.65 }, 'snap'], [9, { p: 'mrcRevOver', gh: 0.2 }, 'o'], [15, 'mrcRevEnd', 'sine'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 270], [7, 0]],
    hits: [{ f: 6, n: 3, seg: [MRC_BLADE, MRC_BACK_ARM], pad: 20, dmg: 34, stun: 21, bstun: 12, kb: [225, 0], stop: 5, h: 'mid', fx: 'mrcSlash', sfx: 'mrcSlash' }],
    ev: [[6, 'mrcSlashFx']],
    cancel: ['H', 'HF', 'HU', 'K', 'S', 'X'], cw: [6, 17],
  },
  H: {
    name: 'Maça de Amálgama', s: 11, a: 4, r: 20,
    charge: { at: 8, min: 15, max: 40, btn: IN.HEAVY },
    anim: [
      [0, 'ready'], [4, 'mrcMacePre', 'o'], [8, { p: 'mrcMaceW', gh: 0.3 }, 'sine'],
      [11, { p: 'mrcMace', gh: 1 }, 'snap'], [15, { p: 'mrcMaceOver', gh: 0.35 }, 'o'],
      [24, 'mrcMaceEnd', 'sine'], [35, 'ready', 'sine'],
    ],
    vel: [[0, 0], [8, -40], [10, 460], [14, 140], [17, 0]],
    hits: [{
      f: 11, n: 4, seg: [MRC_BLADE, MRC_HEAD], pad: 24, dmg: 70, stun: 26, bstun: 17, kb: [440, 0], stop: 9,
      h: 'high', fx: 'mrcHeavy', sfx: 'mrcHeavy', big: 1,
      ch: { dmg: 112, stun: 34, bstun: 22, kb: [920, -240], akb: [920, -280], wb: true, g: 72, gbreak: true, stop: 11, big: 2, chip: 10, fx: 'mrcHeavy', sfx: 'mrcHeavy' },
    }],
    ev: [[4, 'mrcMorphFx'], [11, 'mrcMaceFx'], [11, 'mrcChargeSlamFx']],
    cancel: ['S', 'X'], cw: [11, 29],
  },
  HF: {
    name: 'Aríete de Cinábrio', s: 13, a: 5, r: 20,
    charge: { at: 9, min: 15, max: 40, btn: IN.HEAVY },
    anim: [
      [0, 'ready'], [4, 'mrcRamPre', 'o'], [9, { p: 'mrcRamW', gh: 0.3 }, 'sine'],
      [13, { p: 'mrcRam', gh: 1 }, 'snap'], [18, { p: 'mrcRamOver', gh: 0.35 }, 'o'],
      [27, 'mrcRamEnd', 'sine'], [38, 'ready', 'sine'],
    ],
    vel: [[0, 0], [9, 0], [12, 820], [17, 400], [21, 0]],
    hits: [{
      f: 13, n: 5, seg: [MRC_BLADE, MRC_HEAD], pad: 24, dmg: 74, stun: 28, bstun: 16, kb: [880, -150], stop: 9,
      wb: true, h: 'mid', fx: 'mrcHeavy', sfx: 'mrcHeavy', big: 1, chip: 4,
      ch: { dmg: 118, stun: 36, bstun: 22, kb: [1060, -260], akb: [1040, -300], wb: true, g: 72, gbreak: true, stop: 11, big: 2, chip: 12, fx: 'mrcHeavy', sfx: 'mrcHeavy' },
    }],
    ev: [[9, 'mrcDashFx'], [13, 'mrcMaceFx'], [13, 'mrcChargeSlamFx']],
    cancel: ['S', 'X'], cw: [13, 28],
  },
  HU: {
    name: 'Espigão Ascendente', s: 10, a: 5, r: 21,
    anim: [
      [0, 'ready'], [2, 'mrcSpikePre', 'o'], [6, { p: 'mrcSpikeUpW', gh: 0.25 }, 'o'],
      [10, { p: 'mrcSpikeUp', gh: 0.9 }, 'snap'], [14, { p: 'mrcSpikeTop', gh: 0.45 }, 'o'],
      [24, { p: 'mrcFall', gh: 0 }, 'sine'], [36, 'ready', 'sine'],
    ],
    vel: [[0, 0], [5, 360], [10, 60], [12, 0]],
    hits: [{ f: 10, n: 5, seg: [MRC_BLADE, ['hip', 'neck']], pad: 24, dmg: 58, stun: 34, bstun: 14, kb: [50, -1080], stop: 7, h: 'mid', fx: 'mrcNeedle', sfx: 'mrcWhip', big: 1, jp: 0 }],
    ev: [[10, 'mrcSpikeUpFx']],
    jc: true, cancel: ['S', 'X'], cw: [10, 26],
  },
  K: {
    name: 'Chute de Cromo', s: 7, a: 4, r: 14,
    anim: [[0, 'ready'], [2, 'mrcKickPre', 'o'], [4, 'mrcKickW', 'o'], [7, { p: 'mrcKick', gh: 0.55 }, 'snap'], [11, { p: 'mrcKickOver', gh: 0.18 }, 'o'], [17, 'mrcKickEnd', 'sine'], [25, 'ready', 'sine']],
    vel: [[0, 0], [3, 410], [8, 120], [10, 0]],
    hits: [{ f: 7, n: 4, seg: MRC_LEG_HIP, pad: 22, dmg: 50, stun: 19, bstun: 13, kb: [360, 0], stop: 6, h: 'mid', fx: 'mrcSlash', sfx: 'mrcWhip' }],
    ev: [[7, 'mrcKickArc']],
    cancel: ['H', 'HF', 'HU', 'S', 'X'], cw: [7, 19],
  },
  KD: {
    name: 'Rasteira Viscosa', s: 8, a: 5, r: 17,
    anim: [[0, 'ready'], [4, 'mrcSweepW', 'o'], [8, { p: 'mrcSweep', gh: 0.65 }, 'snap'], [13, { p: 'mrcSweepOver', gh: 0.22 }, 'o'], [21, { p: 'mrcSweepW', turn: 1 }, 'sine'], [30, { p: 'ready', turn: 2 }, 'sine']],
    vel: [[0, 0], [4, 180], [9, 0]],
    hits: [{ f: 8, n: 5, seg: MRC_LEG_HIP, pad: 22, dmg: 50, stun: 20, bstun: 12, kb: [180, 0], kd: true, stop: 6, h: 'low', fx: 'mrcSlash', sfx: 'mrcWhip' }],
    ev: [[8, 'mrcSweepFx']],
    cancel: ['S', 'X'], cw: [8, 21],
  },
  JL: {
    name: 'Lâmina Voadora', s: 5, a: 4, r: 11, air: true, landLag: 4,
    anim: [[0, 'mrcFall'], [3, 'mrcAirCutW', 'o'], [5, { p: 'mrcAirCut', gh: 0.6 }, 'snap'], [9, { p: 'mrcAirCutOver', gh: 0.25 }, 'o'], [20, { p: 'mrcFall', gh: 0 }, 'sine']],
    hits: [{ f: 5, n: 4, seg: MRC_BLADE, pad: 22, dmg: 36, stun: 18, kb: [220, -180], akb: [200, -340], stop: 4, h: 'high', fx: 'mrcSlash', sfx: 'mrcSlash' }],
    ev: [[5, 'mrcSlashFx']],
    cancel: ['JK', 'JH', 'JS'], cw: [5, 16],
  },
  JK: {
    name: 'Espora Líquida', s: 6, a: 6, r: 11, air: true, landLag: 5,
    anim: [[0, 'mrcFall'], [3, 'mrcAirKickW', 'o'], [6, { p: 'mrcAirKick', gh: 0.7 }, 'snap'], [12, { p: 'mrcAirKickOver', gh: 0.25 }, 'o'], [23, { p: 'mrcFall', gh: 0 }, 'sine']],
    hits: [{ f: 6, n: 6, seg: [MRC_LEG_HIP, MRC_HEEL], pad: 22, dmg: 44, stun: 20, kb: [320, -120], akb: [300, -320], stop: 5, h: 'high', fx: 'mrcSlash', sfx: 'mrcWhip' }],
    ev: [[6, 'mrcKickArc']],
    cancel: ['JH', 'JS'], cw: [6, 18],
  },
  JH: {
    name: 'Bigorna Aérea', s: 8, a: 8, r: 13, air: true, landLag: 9,
    anim: [[0, 'mrcFall'], [4, { p: 'mrcAirMaceW', gh: 0.3 }, 'o'], [8, { p: 'mrcAirMace', gh: 0.9 }, 'snap'], [16, { p: 'mrcAirMaceOver', gh: 0.3 }, 'o'], [29, { p: 'mrcFall', gh: 0 }, 'sine']],
    impulse: [[8, 880, 160]],
    hits: [{ f: 8, n: 8, seg: [MRC_BLADE, MRC_HEAD], pad: 24, dmg: 62, stun: 22, kb: [260, -220], akb: [180, 900], gb: true, stop: 8, h: 'high', fx: 'mrcHeavy', sfx: 'mrcHeavy', big: 1 }],
    ev: [[4, 'mrcMorphFx'], [8, 'mrcMaceFx']],
  },
};
