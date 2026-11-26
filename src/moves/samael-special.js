// Samael / Lúcifer — especiais, projéteis, Rosto do Diabo (X), Além da Criação (XF) e IA.
'use strict';

const SML_MOJO_RANGE = 225;
const SML_MOJO_ASK = 7;
const SML_MOJO_REVEAL = 13;
const SML_MOJO_SEAL = 72;
const SML_PIL_WARN = 17;
const SML_PIL_TRACK = 10;
const SML_PIL_ACTIVE = 8;
const SML_PIL_TAIL = 16;
const SML_PIL_R = 64;
const SML_HOMING = 0.044;
const SML_X_TURN = 36;
const SML_X_HIT_STACKS = 2;
const SML_XF_SEAL = 32;
const SML_BREACH_OFFSET = 145;
const SML_BREACH_W = 210;
const SML_BREACH_H = 220;
const SML_BREACH_ACTIVE = 6;
const SML_CINE_LEN = 264;
const SML_CINE_FINAL = 204;
const SML_IMPACT_REALM = { ink: [12, 13, 27], paper: [238, 221, 171] };

Object.assign(CHAR_DEFS.samael.poses, smlPoses({
  // SN — inclina a cabeça e abre a mão, como numa conversa.
  smlMojoLean: { hip: [-4, -88], ln: 7, hd: -10, hF: [25, -23], hB: [-12, 30], fF: [25, 0], fB: [-27, 0], glow: 0.16 },
  smlMojoAsk: { hip: [6, -87], ln: 13, hd: -6, hF: [50, -15], hB: [-16, 28], fF: [33, 0], fB: [-27, 0], glow: 0.28 },
  smlCast: { hip: [16, -78], ln: 18, hd: -6, hF: [62, -18], hB: [-42, 14], fF: [50, 0], fB: [-40, 0], pl: 42, pa: -6, aux: 1, nk: 1, glow: 1 },
  // SF — Voo das Asas / Investida de Fogo Infernal
  smlSoarW: { hip: [-16, -74], ln: 14, hd: -6, hF: [-10, 10], hB: [-32, 18], fF: [26, 0], fB: [-46, 0], pl: 32, pa: 170, aux: 2, nk: 1, glow: 0.7 },
  smlSoar: { hip: [26, -78], ln: 34, hd: -14, hF: [60, -10], hB: [-44, 14], fF: [36, -14], fB: [-48, -18], pl: 72, pa: -4, aux: 2, nk: 1, glow: 1 },
  smlSoarEnd: { hip: [14, -82], ln: 10, hd: -4, hF: [48, -18], hB: [-30, 12], fF: [44, 0], fB: [-36, 0], pl: 36, pa: -20, aux: 2, glow: 0.45 },
  // SD — A Matéria Obedece
  smlPilW: { hip: [-4, -56], ln: 28, hd: 10, hF: [38, 30], hB: [8, 30], fF: [38, 0], fB: [-38, 0], nk: 2, glow: 0.8, sq: 0.95 },
  smlPil: { hip: [2, -96], ln: -14, hd: -20, hF: [34, -62], hB: [-20, -58], fF: [26, -2], fB: [-28, -3], pl: 30, pa: -90, aux: 0, nk: 1, glow: 1, sq: 1.04 },
  // SU — Ascensão Seráfica / Vórtice de Fogo
  smlAscentW: { hip: [-6, -50], ln: 32, hd: -6, hF: [24, 32], hB: [-12, 34], fF: [36, 0], fB: [-40, 0], pl: 42, pa: 60, aux: 2, nk: 2, glow: 0.75 },
  smlAscent: { hip: [8, -96], ln: -16, hd: -26, hF: [34, -62], hB: [-28, -42], fF: [18, -32], fB: [-16, -16], pl: 96, pa: -84, aux: 4, nk: 1, glow: 1, sq: 1.06 },
  smlAscentTop: { hip: [2, -92], ln: -8, hd: -14, hF: [28, -50], hB: [-34, -22], fF: [20, -38], fB: [-14, -24], pl: 52, pa: -96, aux: 3, nk: 1, glow: 0.55 },
  // SB — Manto de Asas
  smlMantleW: { hip: [-6, -84], ln: 8, hd: 6, hF: [16, -34], hB: [22, -32], fF: [26, 0], fB: [-30, 0], nk: 2, glow: 0.7, sq: 0.97 },
  smlMantle: { hip: [-2, -92], ln: -6, hd: -8, hF: [52, -24], hB: [-48, -24], fF: [26, -2], fB: [-30, -2], pl: 38, pa: -10, aux: 3, nk: 2, glow: 1, sq: 1.03 },
  // JS & JSD no ar
  smlAirCastW: { hip: [0, -90], ln: -12, hd: -4, hF: [16, -42], hB: [-20, 4], fF: [16, -30], fB: [-14, -18], pl: 34, pa: -90, aux: 0, nk: 1, glow: 0.7 },
  smlAirCast: { hip: [0, -90], ln: 14, hd: 8, hF: [48, 8], hB: [-28, -4], fF: [14, -34], fB: [-24, -16], pl: 40, pa: 28, aux: 2, nk: 1, glow: 1 },
  smlDiveW: { hip: [0, -94], ln: -14, hd: -8, hF: [16, -48], hB: [-16, -28], fF: [10, -44], fB: [-14, -32], nk: 1, glow: 0.8 },
  smlDive: { hip: [0, -86], ln: 42, hd: 6, hF: [48, 22], hB: [-26, -18], fF: [-10, -48], fB: [-28, -38], pl: 86, pa: 56, aux: 1, nk: 1, glow: 1 },
  // X — Rosto do Diabo
  smlXW: { hip: [-2, -88], ln: 8, hd: 12, hF: [18, -18], hB: [-14, -16], fF: [24, 0], fB: [-26, 0], nk: 2, glow: 1 },
  smlXIgnite: { hip: [-2, -98], ln: -14, hd: -26, hF: [56, -46], hB: [-54, -44], fF: [26, 0], fB: [-28, 0], pl: 44, pa: -90, aux: 0, nk: 1, glow: 1, sq: 1.05 },
  smlXBurst: { hip: [14, -80], ln: 13, hd: -10, hF: [54, -14], hB: [-44, -10], fF: [48, 0], fB: [-42, 0], nk: 1, glow: 0.85 },
  // XF — Além da Criação
  smlXFCall: { hip: [-2, -92], ln: 6, hd: 14, hF: [22, -16], hB: [-22, -16], fF: [24, 0], fB: [-28, 0], nk: 2, glow: 1 },
  smlXFHigh: { hip: [-2, -100], ln: -14, hd: -30, hF: [46, -62], hB: [-44, -60], fF: [16, -10], fB: [-18, -12], nk: 1, glow: 1, sq: 1.05 },
  smlXFDown: { hip: [8, -72], ln: 28, hd: 10, hF: [58, 18], hB: [-50, 18], fF: [48, 0], fB: [-42, 0], nk: 1, glow: 1 },
}));

// ---------- projéteis ----------
// Centelha devolvida quando o Manto de Asas reflete um projétil.
PROJ.smlOrb = {
  life: 82, hits: 1, w: 72, h: 66,
  hit: { dmg: 32, stun: 18, bstun: 12, kb: [320, -60], akb: [320, -240], stop: 5, h: 'mid', fx: 'smlLightFx', sfx: 'smlLightS', chip: 3, g: 12, spell: 2 },
  init(M, P, F, O, o) {
    const a = ((o && o.ang) || 0) * DEG;
    const sp = o && o.reflect ? 980 : smlIsDemon(F) ? 790 : 940;
    P.x = F.x + F.face * 74;
    P.y = F.y - 108 + ((o && o.dy) || 0);
    P.vx = F.face * sp * Math.cos(a);
    P.vy = sp * Math.sin(a);
    P.face = F.face;
    P.demon = smlIsDemon(F);
    void M; void O;
  },
  step(M, P) {
    if (P.demon && P.t < 52) {
      const D = M.fighters[1 - P.owner];
      const wantY = (D.y - 106 - P.y) * 3.4;
      P.vy = lerp(P.vy, clamp(wantY, -540, 540), SML_HOMING * 2);
      P.vx = lerp(P.vx, sgn(D.x - P.x || P.face) * 820, SML_HOMING);
      P.face = sgn(P.vx) || P.face;
    }
    P.x += P.vx * DT;
    P.y += P.vy * DT;
  },
};

// SD: a coluna emerge depois do aviso no chão.
PROJ.smlPillar = {
  life: SML_PIL_WARN + SML_PIL_ACTIVE + SML_PIL_TAIL, hits: 1, noClash: true, noReflect: true,
  hit: { dmg: 38, stun: 28, bstun: 14, kb: [40, -640], akb: [40, -660], stop: 7, h: 'low', fx: 'smlLightBig', sfx: 'smlPillar', big: 1, chip: 4, g: 16, spell: 2 },
  init(M, P, F, O) {
    const lim = smlLim();
    P.x = clamp(clamp(O.x, F.x - 680, F.x + 680), -lim, lim);
    P.y = -6;
    P.face = F.face;
    P.demon = smlIsDemon(F);
    if (P.demon) P.hitOverride = Object.assign({}, projHit(P), { dmg: 44, kb: [60, -780], akb: [60, -780], fx: 'smlFireBig', sfx: 'smlPillar', chip: 7 });
  },
  active(P) { return P.t > SML_PIL_WARN && P.t <= SML_PIL_WARN + SML_PIL_ACTIVE; },
  step(M, P) {
    const D = M.fighters[1 - P.owner];
    if (P.t <= SML_PIL_TRACK) P.x = lerp(P.x, clamp(D.x, -smlLim(), smlLim()), 0.15);
    if (P.t === SML_PIL_WARN + 1) emit(M, 'smlPillarOn', M.fighters[P.owner], { px: P.x, demon: P.demon });
  },
  box(P) { return [P.x - SML_PIL_R, -430, SML_PIL_R * 2, 430]; },
};

// JS: Chuva de Plumas de Luz (Forma 1) / Estilhaços de Fogo Infernal (Forma 2)
PROJ.smlFeather = {
  life: 40, hits: 1, w: 42, h: 36,
  hit: { dmg: 22, stun: 18, bstun: 10, kb: [210, 0], akb: [200, -240], stop: 4, h: 'mid', fx: 'smlFeatherFx', sfx: 'smlWingS', chip: 2, g: 10, spell: 2 },
  init(M, P, F, O, o) {
    const ang = ((o && o.ang) || 34) * DEG, sp = smlIsDemon(F) ? 1040 : 940;
    P.demon = smlIsDemon(F);
    P.x = F.x + F.face * 54;
    P.y = F.y - 96;
    P.vx = F.face * Math.cos(ang) * sp;
    P.vy = Math.sin(ang) * sp;
    P.face = F.face;
    P.ang = ang;
    void M; void O;
  },
  step(M, P) {
    P.x += P.vx * DT;
    P.y += P.vy * DT;
    if (P.y >= -4) {
      emit(M, 'smlFeatherLand', M.fighters[P.owner], { px: P.x, demon: P.demon });
      killProj(M, P, 'floor');
    }
  },
};

// JSD: Onda de Luz Celestial / Onda de Lava no pouso da Queda do Arcanjo
PROJ.smlGroundWave = {
  life: 18, hits: 1, noClash: true, noReflect: true,
  hit: { dmg: 36, stun: 22, bstun: 12, kb: [250, -440], akb: [230, -460], stop: 6, h: 'low', fx: 'smlLightBig', sfx: 'smlLightB', chip: 4, g: 14, spell: 2 },
  init(M, P, F) { P.x = F.x; P.y = -6; P.face = F.face; P.demon = smlIsDemon(F); },
  step(M, P) { P.r = 42 + P.t * 15; },
  box(P) { const r = P.r || 42; return [P.x - r, -70, r * 2, 70]; },
};

function smlBreach(F) {
  const half = SML_BREACH_W / 2;
  const lim = smlLim();
  const center = F.x + F.face * SML_BREACH_OFFSET;
  const left = clamp(center - half, -lim, lim);
  const right = clamp(center + half, -lim, lim);
  return {
    px: (left + right) / 2,
    py: -SML_BREACH_H / 2,
    width: right - left,
    height: SML_BREACH_H,
    face: F.face,
  };
}

// A fenda abre a sequência apenas se alcançar o rival sem defesa.
PROJ.smlJudgementSeal = {
  life: SML_BREACH_ACTIVE + 1, hits: 1,
  noClash: true, noReflect: true, worldOut: true,
  hit: { dmg: 30, stun: 40, bstun: 22, kb: [100, -200], akb: [100, -200], stop: 10, h: 'mid', fx: 'smlLightHuge', sfx: 'smlJudgementOpen', big: 2, g: 24, cine: 'smlInferno' },
  init(M, P, F, O, o) { P.x = o.px; P.y = o.py; P.face = o.face; },
  step() {},
  box(P) {
    const { width, height } = P.o;
    return [P.x - width / 2, P.y - height / 2, width, height];
  },
};

function smlMojoInRange(F, O) {
  const ahead = (O.x - F.x) * F.face;
  return ahead > 0 && ahead <= SML_MOJO_RANGE && O.face === -F.face && O.y >= -2;
}

function smlAskDesire(M, F, O, f) {
  if (f === SML_MOJO_ASK) emit(M, 'smlMojoAsk', F, { target: O.slot, demon: smlIsDemon(F) });
  if (f !== SML_MOJO_REVEAL || !smlMojoInRange(F, O) || isInvulnerable(O) || O.hp <= 0) return;
  const reaction = { target: O.slot, px: O.x, py: O.y - 150, demon: smlIsDemon(F) };
  if (O.char === 'decker') {
    emit(M, 'smlMojoResist', F, reaction);
    return;
  }
  O.sealT = Math.max(O.sealT, SML_MOJO_SEAL);
  if (smlIsDemon(F)) smlGainStack(M, F);
  else smlGainGrace(M, F);
  F.connected = true;
  emit(M, 'smlMojoAnswer', F, { ...reaction, t: SML_MOJO_SEAL });
}

function smlXHitBonus(M, A) {
  A.smlStacks = Math.min(SML_STACK_MAX, (A.smlStacks || 0) + SML_X_HIT_STACKS);
  emit(M, 'smlStackGain', A, { n: A.smlStacks, full: A.smlStacks >= SML_STACK_MAX });
}

Object.assign(MOVES.samael, {
  SN: {
    name: 'Qual é o seu desejo?', s: SML_MOJO_REVEAL, a: 1, r: 18, special: true, cd: 180,
    desc: 'Troque olhares de perto para descobrir o desejo do rival e travar seus especiais e Supremo por um instante. A revelação gera uma carga. Chloe é imune.',
    anim: [[0, 'ready'], [SML_MOJO_ASK, 'smlMojoLean', 'o'], [SML_MOJO_REVEAL, 'smlMojoAsk', 'sine'], [21, 'smlMojoLean', 'sine'], [32, 'ready', 'sine']],
    script: smlAskDesire,
    cancel: ['L1', 'LF', 'LD', 'LU', 'LB', 'K', 'KF', 'KD', 'KU', 'KB', 'H', 'HF', 'HU', 'X'], cw: [14, 26],
  },
  SF: {
    name: 'Voo das Asas', s: 9, a: 8, r: 16, special: true, cd: 100, inv: [2, 8], armor: [9, 12],
    desc: 'Esquiva na abertura e aguenta golpes nos primeiros quadros do voo rasante. Chloe pode romper essa resistência quando abre uma brecha de perto.',
    anim: [[0, 'ready'], [3, 'smlSoarW', 'o'], [9, { p: 'smlSoar', gh: 1 }, 'snap'], [17, { p: 'smlSoar', gh: 0.7 }], [23, 'smlSoarEnd', 'o'], [33, 'ready', 'sine']],
    vel: [[0, 0], [5, 0], [9, 1080], [16, 480], [21, 0]],
    hits: [{ f: 9, n: 8, seg: SML_REACH, pad: 32, dmg: 52, stun: 25, bstun: 14, kb: [460, -140], akb: [440, -280], stop: 7, h: 'mid', fx: 'smlFeatherFx', sfx: 'smlWingS', big: 1, chip: 4, g: 16, spell: 2 }],
    ev: [[3, 'smlWingBeatFx'], [9, 'smlSoarFx']],
    cancel: ['L1', 'K', 'SN', 'X'], cw: [13, 25],
  },
  SD: {
    name: 'A Matéria Obedece', s: 12, a: 3, r: 21, special: true, cd: 200,
    desc: 'Molda a matéria do chão em um pilar que acompanha o rival por um instante. A luz sob os pés avisa onde a coluna vai erguer.',
    anim: [[0, 'ready'], [6, 'smlPilW', 'o'], [12, { p: 'smlPil', gh: 0.7 }, 'snap'], [18, { p: 'smlPil', hip: [2, -94] }], [26, 'smlSnapEnd', 'sine'], [36, 'ready', 'sine']],
    script(M, F, O, f) {
      if (f !== 12) return;
      spawnProjectile(M, F, O, 'smlPillar', {});
      F.connected = true;
    },
    ev: [[4, 'smlGatherFx'], [12, 'smlGroundFx']],
    cancel: ['SN', 'SU', 'X'], cw: [14, 27],
  },
  SU: {
    name: 'Ascensão Seráfica', s: 6, a: 11, r: 19, special: true, cd: 160, inv: [1, 8], landEnds: true, landLag: 9,
    desc: 'Anti-aéreo invulnerável na subida: alça voo cortando com a luz das asas. Em Lúcifer, sobe num Vórtice de Fogo Infernal.',
    anim: [[0, 'ready'], [3, { p: 'smlAscentW', sq: 0.94 }, 'o'], [6, { p: 'smlAscent', gh: 1, sq: 1.06 }, 'snap'], [14, { p: 'smlAscentTop', gh: 0.55 }, 'o'], [24, 'smlFall', 'sine'], [36, 'smlFall']],
    impulse: [[6, -1180, 140]],
    hits: [{ f: 6, n: 11, seg: SML_REACH, pad: 34, dmg: 56, stun: 29, bstun: 14, kb: [90, -960], akb: [90, -980], stop: 7, h: 'high', fx: 'smlLightBig', sfx: 'smlLightB', big: 1, chip: 4, g: 16, spell: 2 }],
    ev: [[3, 'smlGatherFx'], [6, 'smlAscentFx']],
    cancel: ['JS', 'JSD', 'X'], cw: [10, 24],
  },
  SB: {
    name: 'Manto de Asas', s: 7, a: 4, r: 15, special: true, cd: 260,
    desc: 'Fecha as asas em volta do corpo para amortecer golpes e devolver projéteis como centelhas. Cada defesa concede uma carga.',
    anim: [[0, 'ready'], [4, 'smlMantleW', 'o'], [7, { p: 'smlMantle', gh: 0.6 }, 'snap'], [14, { p: 'smlMantle', hip: [-2, -90] }], [20, 'smlSnapEnd', 'sine'], [26, 'ready', 'sine']],
    script(M, F, O, f) {
      if (f !== 7) return;
      F.smlShield = { t: SML_SHIELD_LIFE, hp: SML_SHIELD_HP };
      F.connected = true;
      emit(M, 'smlShieldOn', F, { demon: smlIsDemon(F) });
      void O;
    },
    ev: [[3, 'smlChoirFx']],
    cancel: ['L1', 'LF', 'K', 'KF', 'H', 'SN', 'SD', 'SU', 'X'], cw: [8, 21],
  },
  JS: {
    name: 'Chuva de Plumas de Luz', s: 7, a: 4, r: 14, air: true, special: true, landLag: 6, cd: 62,
    desc: 'Paira batendo as asas e dispara um leque de plumas luminosas (ou estilhaços de fogo infernal em Lúcifer) em diagonal para baixo.',
    anim: [[0, 'smlFall'], [4, 'smlAirCastW', 'o'], [7, { p: 'smlAirCast', gh: 0.75 }, 'snap'], [13, 'smlAirCast'], [25, 'smlFall', 'sine']],
    impulse: [[7, -280, -70]],
    script(M, F, O, f) {
      if (f !== 7) return;
      spawnProjectile(M, F, O, 'smlFeather', { ang: 24 });
      spawnProjectile(M, F, O, 'smlFeather', { ang: 46 });
      F.connected = true;
    },
    ev: [[3, 'smlWingBeatFx'], [7, 'smlCastFx']],
    cancel: ['JSD'], cw: [8, 20], whiffCancel: true,
  },
  JSD: {
    name: 'Queda do Arcanjo', s: 7, a: 20, r: 8, air: true, special: true, landEnds: true, landLag: 10, hitBounce: [200, 780],
    desc: 'Mergulha em lança celeste e abre uma onda de luz (ou lava infernal) pelos dois lados ao tocar o chão.',
    anim: [[0, 'smlFall'], [4, 'smlDiveW', 'o'], [7, { p: 'smlDive', gh: 1 }, 'snap'], [27, { p: 'smlDive', gh: 0.75 }], [35, 'smlFall', 'sine']],
    impulse: [[7, 1520, 260]],
    hits: [{ f: 7, n: 20, seg: [SML_REACH, ['hip', 'neck']], pad: 26, dmg: 54, stun: 26, bstun: 14, kb: [160, -400], akb: [140, 900], gb: true, stop: 8, h: 'high', fx: 'smlLightBig', sfx: 'smlLightB', big: 1, g: 20, spell: 2 }],
    ev: [[4, 'smlGatherFx'], [7, 'smlDiveFx']],
    onLand(M, F, O) {
      spawnProjectile(M, F, O, 'smlGroundWave', {});
      emit(M, 'smlDiveLand', F, { px: F.x, demon: smlIsDemon(F) });
    },
  },

  // ---------- 1º Supremo (X): Rosto do Diabo ----------
  X: {
    name: 'Rosto do Diabo', super: true, special: true, freeze: 56, s: 52, a: 8, r: 24, inv: [1, 58],
    desc: 'Revela o rosto do diabo, abre as asas e repele quem estiver por perto. A forma dura 13 segundos mesmo quando o golpe erra, fortalece poderes e acelera recargas.',
    anim: [
      [0, 'ready'], [10, { p: 'smlXW', gh: 0.25 }, 'o'], [28, { p: 'smlXW', hd: 18, glow: 1 }, 'sine'],
      [36, { p: 'smlXIgnite', gh: 1 }, 'snap'], [48, 'smlXIgnite'],
      [52, { p: 'smlXBurst', gh: 1 }, 'snap'], [60, 'smlXBurst'],
      [72, 'smlSnapEnd', 'o'], [84, 'ready', 'sine'],
    ],
    vel: [[0, 0], [48, 0], [52, 260], [58, 0]],
    hits: [{
      f: 52, n: 8, box: [-150, -250, 390, 260],
      dmg: 86, stun: 40, bstun: 24, kb: [740, -340], akb: [740, -380], wb: true, stop: 12,
      h: 'mid', fx: 'smlFireHuge', sfx: 'smlFireB', chip: 22, g: 56, big: 2, onHit: smlXHitBonus,
    }],
    script(M, F, O, f) {
      if (f === SML_X_TURN) smlTransform(M, F);
      void O;
    },
    ev: [[2, 'smlXCallFx'], [36, 'smlXIgniteFx'], [52, 'smlXBurstFx']],
  },

  // ---------- 2º Supremo (XF): Além da Criação ----------
  XF: {
    name: 'Além da Criação', super: true, special: true, freeze: 20, s: SML_XF_SEAL, a: SML_BREACH_ACTIVE, r: 28, inv: [1, 20],
    desc: 'Com a forma do diabo e 6 cargas, abre uma passagem à frente e molda um reino pela própria vontade. A entrada pode ser bloqueada. Encerra a forma mesmo se errar.',
    anim: [
      [0, 'ready'], [8, { p: 'smlXFCall', gh: 0.3 }, 'o'], [20, { p: 'smlXFCall', hd: 18 }, 'sine'],
      [27, { p: 'smlXFHigh', gh: 0.7 }, 'o'], [SML_XF_SEAL, { p: 'smlXFHigh', gh: 1 }, 'snap'],
      [38, 'smlXFHigh'], [48, { p: 'smlXFDown', gh: 0.3 }, 'o'], [66, 'ready', 'sine'],
    ],
    vel: [[0, 0]],
    script(M, F, O, f) {
      const breach = F.smlBreach;
      if (f === 1) emit(M, 'smlXFCall', F, breach);
      if (f !== SML_XF_SEAL) return;
      spawnProjectile(M, F, O, 'smlJudgementSeal', breach);
      emit(M, 'smlXFSeal', F, { ...breach, target: O.slot });
    },
  },
});

// ---------- Além da Criação: entrada, reino e colapso ----------
CHAR_DEFS.samael.anims['cine.smlInferno'] = {
  k: [
    [0, { p: 'smlXFHigh', gh: 0.5, glow: 1 }],
    [22, { p: 'smlSpread', glow: 1 }, 'o'],
    [54, { p: 'smlXIgnite', hd: -28, glow: 1 }, 'sine'],
    [76, { p: 'smlCast', gh: 0.9, glow: 1 }, 'snap'],
    [96, { p: 'smlSpread', glow: 1 }, 'o'],
    [114, { p: 'smlSoar', gh: 0.95, glow: 1 }, 'snap'],
    [136, { p: 'smlPil', glow: 1 }, 'o'],
    [152, { p: 'smlXFHigh', gh: 0.95, glow: 1 }, 'snap'],
    [176, { p: 'smlXFHigh', hd: -34, sq: 1.08, glow: 1 }, 'sine'],
    [SML_CINE_FINAL, { p: 'smlXFDown', gh: 1, sq: 0.86, glow: 1 }, 'snap'],
    [SML_CINE_FINAL + 16, { p: 'smlXFDown', sq: 1, gh: 0.25 }, 'o'],
    [240, { p: 'smlCrown', glow: 0.7 }, 'sine'],
    [SML_CINE_LEN, { p: 'ready', glow: 0.3 }, 'sine'],
  ],
  blend: 2,
};

CINE.smlInferno = {
  len: SML_CINE_LEN,
  aAnim: 'cine.smlInferno',
  vAnim: [
    [0, 'cineHit'], [12, 'smlHeld'], [76, 'cineHit'], [84, 'smlHeld'],
    [114, 'cineSpin'], [124, 'smlHeld'], [152, 'cineHit'], [162, 'smlHeld'],
    [SML_CINE_FINAL - 4, 'airHit'],
  ],
  setup(M, A, D) {
    const f = A.face, lim = ARENA.half - ARENA.wallPad - 70;
    const ax = clamp(A.x, -lim + 290, lim - 290), vx = ax + f * 290;
    emit(M, 'smlXCineSetup', A, { target: D.slot, ax, vx, side: f });
    return {
      a: [
        [0, A.x, 0], [24, ax, -70, 'o'], [74, ax, -90, 'sine'],
        [114, ax + f * 80, -120, 'o'], [152, ax, -160, 'sine'],
        [182, ax, -240, 'o'], [SML_CINE_FINAL, ax + f * 30, -110, 'i2'],
        [236, ax, 0, 'o'], [SML_CINE_LEN, ax, 0],
      ],
      v: [
        [0, D.x, D.y], [18, vx, -120, 'o'],
        [76, vx + f * 26, -150, 'snap'], [96, vx, -160, 'o'],
        [114, vx - f * 24, -200, 'snap'], [134, vx, -210, 'o'],
        [152, vx, -260, 'snap'], [178, vx, -280, 'sine'],
        [SML_CINE_FINAL, vx, 0, 'i2'], [SML_CINE_LEN, vx, 0],
      ],
    };
  },
  events: [
    [4, 'smlCineAct1'],
    [74, 'smlCineJudge', { step: 1 }],
    [76, 'dmg', { dmg: 42, fx: 'smlLightBig', sfx: 'smlLightB', big: 1 }],
    [112, 'smlCineJudge', { step: 2 }],
    [114, 'dmg', { dmg: 48, fx: 'smlLightBig', sfx: 'smlWingS', big: 1 }],
    [150, 'smlCineJudge', { step: 3 }],
    [152, 'dmg', { dmg: 54, fx: 'smlLightHuge', sfx: 'smlPillar', big: 2 }],
    [168, 'smlCineSun'],
    [192, 'smlCineDrop'],
    [236, 'smlCineFade'],
  ],
  final: {
    f: SML_CINE_FINAL,
    impact: SML_IMPACT_REALM,
    hit: { dmg: 146, stun: 50, kb: [320, 1020], akb: [320, 1140], gb: true, stop: 22, h: 'mid', fx: 'smlLightHuge', sfx: 'smlJudgementBoom', big: 2 },
  },
  cam: [
    [0, 'attacker', 1.2], [22, 'mid', 0.78], [76, 'victim', 1.12], [114, 'mid', 0.84],
    [152, 'victim', 1.16], [176, 'mid', 0.66], [SML_CINE_FINAL, 'victim', 1.28], [238, 'mid', 0.94],
  ],
};

// ---------- IA ----------
function smlAiHook(AI, M, F, O, dist) {
  if (F.smlRound !== M.round || !aiFree(F)) return undefined;
  const R = () => aiRand(AI);
  // A brecha do Supremo só alcança o rival de perto.
  if (smlIsDemon(F) && F.smlStacks >= SML_STACK_MAX && !F.smlEndPending && dist < 225 && O.y > -100 && R() < 0.22) return IN.SUPER;
  // Em Samael com barra cheia e boa Graça: desperta Lúcifer!
  if (!smlIsDemon(F) && !(F.smlPriceT > 0) && F.meter >= 100 && (F.smlGrace >= 2 || dist < 260) && R() < 0.08) return IN.SUPER;
  // Anti-aéreo com Ascensão Seráfica
  if (O.y < -85 && O.vy < 320 && dist < 200 && !(F.cd.SU > 0) && R() < 0.16) return aiPress(AI, F, 'SU');
  // Manto de Asas contra projéteis inimigos.
  if (!F.smlShield && !(F.cd.SB > 0)) {
    for (const P of M.projectiles) {
      if (!P.dead && P.owner !== F.slot && Math.abs(P.x - F.x) < 280 && R() < 0.35) return aiPress(AI, F, 'SB');
    }
  }
  if (dist > 260 && dist < 620 && !(F.cd.SD > 0) && R() < (smlIsDemon(F) ? 0.07 : 0.045)) return aiPress(AI, F, 'SD');
  if (O.char !== 'decker' && smlMojoInRange(F, O) && O.sealT <= 0 && !(F.cd.SN > 0) && R() < 0.07) return aiPress(AI, F, 'SN');
  if (dist > 150 && dist < 340 && !(F.cd.SF > 0) && R() < 0.05) return aiPress(AI, F, 'SF');
  return undefined;
}

AI_DATA.samael = {
  plan: 'poke', range: 180, keep: 245,
  poke: ['L1', 'LF', 'LD', 'K', 'KD', 'KF'],
  far: ['SD', 'SF'],
  mid: ['SF', 'HF', 'SD', 'HB'],
  approach: ['LF', 'KF', 'SF', 'HF'],
  antiAir: ['SU', 'HU', 'LU', 'KU'],
  combos: [
    ['L1', 'L2', 'LC'], ['L1', 'L2', 'H'], ['L1', 'L2', 'SF'],
    ['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH'], ['K', 'HF'], ['HB'], ['HD'],
  ],
  punish: [['L1', 'L2', 'LC'], ['K', 'K2', 'KC'], ['HF'], ['L1', 'L2', 'SF'], ['L1', 'L2', 'H']],
  aiHook: smlAiHook,
};
