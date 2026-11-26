// Sanctum — especiais (Portais Místicos, Levitação, Manto Vivo), os dois Supremos (O Darkhold X e Ruptura do Darkhold XF),
// projéteis arcanos, cinemática real em 3 atos (CINE.sncRealUlt, 330 de dano) e IA dedicada.
'use strict';

const SNC_STEP_RANGE = 420;
const SNC_STEP_GAP = 86;
const SNC_X_TURN = 38;           // quadro em que O Darkhold abre o modo proibido
const SNC_XF_SEAL = 54;          // quadro em que o Selo da Ruptura cobre o palco
const SNC_REAL_LEN = 266;
const SNC_REAL_FINAL = 214;
const SNC_IMPACT_DARK = { ink: [16, 4, 14], paper: [242, 34, 78] };

Object.assign(CHAR_DEFS.sanctum.poses, sncPoses({
  // SN: conjura mandala giratória abrindo portal e lançando centelha
  sncCastW: { hip: [-12, -84], ln: -12, hd: -2, hF: [8, -36], hB: [18, -6], fF: [28, 0], fB: [-36, 0], pl: 38, pa: -140, aux: 0, glow: 0.8, sq: 0.97 },
  sncCast: { hip: [14, -80], ln: 16, hd: -6, hF: [60, -20], hB: [-38, 10], fF: [48, 0], fB: [-38, 0], pl: 38, pa: -4, aux: 0, glow: 1 },
  sncCastOver: { hip: [18, -78], ln: 20, hd: -2, hF: [54, -4], hB: [-42, 4], fF: [48, 0], fB: [-38, 0], pl: 24, pa: 26, aux: 0, glow: 0.6 },
  // SF: travessia de portal com golpe de chicote arcano
  sncStepFade: { hip: [10, -84], ln: 18, hd: -4, hF: [46, -16], hB: [-30, 8], fF: [28, -8], fB: [-34, -6], pl: 34, pa: -20, aux: 0, glow: 0.85 },
  sncStepSlash: { hip: [16, -80], ln: 18, hd: -6, hF: [60, -16], hB: [-34, 10], fF: [48, 0], fB: [-36, 0], pl: 146, pa: 0, aux: 1, glow: 1 },
  // SD: abre par de portais com gesto duplo das mãos
  sncRingW: { hip: [-6, -70], ln: 14, hd: 6, hF: [22, -40], hB: [-22, -38], fF: [34, 0], fB: [-36, 0], pl: 42, pa: -90, aux: 3, glow: 0.8, sq: 0.96 },
  sncRingOpen: { hip: [4, -92], ln: -6, hd: -10, hF: [56, -24], hB: [-50, -22], fF: [36, 0], fB: [-36, 0], pl: 46, pa: -12, aux: 3, glow: 1, sq: 1.03 },
  // SU: Ascensão do Manto (sobe girando com mandalas e sai no ar!)
  sncAscendW: { hip: [-6, -54], ln: 26, hd: 8, hF: [34, 24], hB: [10, 26], fF: [36, 0], fB: [-38, 0], pl: 34, pa: 60, aux: 3, glow: 0.7 },
  sncAscend: { hip: [4, -96], ln: -14, hd: -26, hF: [38, -68], hB: [-36, -62], fF: [16, -34], fB: [-16, -18], pl: 74, pa: -86, aux: 3, glow: 1, sq: 1.04 },
  // SB: Manto Protetor (estala o manto carmesim à frente rebatendo projéteis e puxando rivais)
  sncCloakW: { hip: [-10, -84], ln: -8, hd: 2, hF: [14, -36], hB: [-24, -10], fF: [26, 0], fB: [-34, 0], pl: 32, pa: -120, aux: 3, glow: 0.65 },
  sncCloakSweep: { hip: [12, -82], ln: 12, hd: -4, hF: [56, -16], hB: [-44, -22], fF: [42, 0], fB: [-34, 0], pl: 86, pa: -4, aux: 3, glow: 1 },
  // Aéreos especiais: JS e JSD
  sncAirCastW: { hip: [0, -90], ln: -10, hd: -6, hF: [18, -42], hB: [-22, -4], fF: [16, -30], fB: [-14, -18], pl: 34, pa: -80, aux: 0, glow: 0.7 },
  sncAirCast: { hip: [0, -90], ln: 14, hd: 8, hF: [50, 8], hB: [-28, -4], fF: [14, -34], fB: [-24, -16], pl: 36, pa: 26, aux: 0, glow: 1 },
  sncAirDiveW: { hip: [0, -94], ln: -14, hd: -8, hF: [20, -48], hB: [-20, -28], fF: [10, -46], fB: [-14, -34], pl: 34, pa: -90, aux: 3, glow: 0.8 },
  sncAirDive: { hip: [0, -86], ln: 40, hd: 6, hF: [48, 22], hB: [8, 26], fF: [-10, -48], fB: [-28, -38], pl: 78, pa: 56, aux: 2, glow: 1 },
  // X (O Darkhold): invoca o grimório proibido no peito e libera a explosão carmesim
  sncXRead: { hip: [-4, -90], ln: 6, hd: 10, hF: [24, -26], hB: [-18, -24], fF: [24, 0], fB: [-26, 0], pl: 28, pa: -90, aux: 4, glow: 0.9 },
  sncXOpen: { hip: [-2, -100], ln: -12, hd: -22, hF: [52, -56], hB: [-50, -54], fF: [24, -6], fB: [-26, -6], pl: 52, pa: -90, aux: 4, glow: 1, sq: 1.04 },
  sncXBurst: { hip: [6, -80], ln: 18, hd: -8, hF: [60, -12], hB: [-52, -12], fF: [44, 0], fB: [-40, 0], pl: 120, pa: -4, aux: 4, glow: 1, sq: 0.96 },
  // XF (Ruptura do Darkhold — A Ultimate Real)
  sncRealCall: { hip: [-2, -96], ln: -6, hd: 8, hF: [28, -34], hB: [-28, -34], fF: [22, -6], fB: [-24, -6], pl: 40, pa: -90, aux: 4, glow: 1 },
  sncRealRise: { hip: [-2, -102], ln: -14, hd: -26, hF: [48, -68], hB: [-48, -66], fF: [16, -16], fB: [-16, -14], pl: 64, pa: -90, aux: 4, glow: 1, sq: 1.05 },
  sncRealCrush: { hip: [10, -76], ln: 26, hd: 10, hF: [58, 12], hB: [-52, 14], fF: [48, 0], fB: [-42, 0], pl: 136, pa: 14, aux: 4, glow: 1 },
}));

// ---------- Projéteis ----------
// Centelha Eldritch (SN / JS): se atravessar o Portal A de Sanctum, emerge redirecionada do Portal B!
PROJ.sncBolt = {
  life: 72, hits: 1, w: 68, h: 68,
  hit: { dmg: 32, stun: 19, bstun: 12, kb: [290, -40], akb: [290, -240], stop: 5, h: 'mid', fx: 'sncGold', sfx: 'sncMandala', chip: 3, g: 12, spell: 2 },
  init(M, P, F, O, o) {
    const a = ((o && o.ang) || 0) * DEG, sp = (o && o.sp) || 840;
    P.x = F.x + F.face * 72; P.y = F.y - 110 + ((o && o.dy) || 0);
    P.vx = F.face * sp * Math.cos(a); P.vy = sp * Math.sin(a);
    P.face = F.face; P.dark = sncIsDark(F); P.warped = false;
    void O;
  },
  step(M, P) {
    P.x += P.vx * DT; P.y += P.vy * DT;
    // Se atravessar o primeiro portal do par, teletransporta saindo do segundo na direção do rival!
    if (!P.warped) {
      const F = M.fighters[P.owner], D = M.fighters[1 - P.owner];
      if (F && F.sncPortals && F.sncPortals.length === 2) {
        const [pA, pB] = F.sncPortals;
        if (Math.hypot(P.x - pA.x, P.y - pA.y) < SNC_PORTAL_R && P.t > 4) {
          P.warped = true;
          P.x = pB.x; P.y = pB.y;
          const dx = D.x - pB.x, dy = (D.y - 102) - pB.y, d = Math.hypot(dx, dy) || 1;
          const sp = Math.hypot(P.vx, P.vy) * 1.12;
          P.vx = dx / d * sp; P.vy = dy / d * sp;
          P.face = sgn(P.vx) || P.face;
          emit(M, 'sncPortalHit', F, { ax: pA.x, ay: pA.y, bx: pB.x, by: pB.y, px: pB.x, py: pB.y, dark: P.dark });
        }
      }
    }
    if (P.y >= -6) killProj(M, P, 'floor');
  },
};

// Feixe redirecionado pelo Portal B em SD (Anel Dimensional)
PROJ.sncPortalBeam = {
  life: 26, hits: 1, noClash: true, noReflect: false, w: 96, h: 74,
  hit: { dmg: 38, stun: 24, bstun: 13, kb: [260, -180], akb: [260, -320], stop: 6, h: 'mid', fx: 'sncPortalFx', sfx: 'sncWhip', big: 1, chip: 4, g: 14, spell: 2, viaPortal: true },
  init(M, P, F, O, o) {
    P.x = (o && o.x) !== undefined ? o.x : O.x;
    P.y = (o && o.y) !== undefined ? o.y : -108;
    const dir = sgn(O.x - P.x) || F.face;
    P.vx = dir * 920; P.vy = 0; P.face = dir; P.dark = sncIsDark(F);
  },
  step(M, P) { P.x += P.vx * DT; },
};

// Onda arcana no pouso de JSD (Portal Descendente)
PROJ.sncRiftWave = {
  life: 18, hits: 1, noClash: true, noReflect: true,
  hit: { dmg: 34, stun: 22, bstun: 12, kb: [240, -380], akb: [220, -420], stop: 6, h: 'low', fx: 'sncGoldBig', sfx: 'sncHeavy', chip: 4, g: 14, spell: 2 },
  init(M, P, F) { P.x = F.x; P.y = -6; P.face = F.face; P.dark = sncIsDark(F); P.r = 44; },
  step(M, P) { P.r = 44 + P.t * 15; },
  box(P) { const r = P.r || 44; return [P.x - r, -70, r * 2, 70]; },
};

// Selo da Ruptura (XF — A Ultimate Real): cobre o palco inteiro e inicia CINE.sncRealUlt
PROJ.sncRealSeal = {
  life: 8, hits: 1, noClash: true, noReflect: true,
  hit: { dmg: 26, stun: 40, bstun: 26, kb: [80, -200], akb: [80, -200], stop: 10, h: 'mid', fx: 'sncDarkBig', sfx: 'sncRealOpen', big: 2, unblock: true, cine: 'sncRealUlt' },
  init(M, P, F) { P.x = 0; P.y = -280; P.face = F.face; P.vx = F.face; },
  step() {},
  box() { return [-ARENA.half - 60, -1400, (ARENA.half + 60) * 2, 1420]; },
};

Object.assign(MOVES.sanctum, {
  SN: {
    name: 'Mandala e Portal', s: 11, a: 3, r: 19, special: true, cd: 62,
    desc: 'Dispara uma centelha eldritch e abre ou reposiciona um Portal Místico à frente. Com dois portais abertos, golpes e disparos atravessam de um portal para o outro!',
    anim: [[0, 'ready'], [5, 'sncCastW', 'o'], [11, { p: 'sncCast', gh: 0.8 }, 'snap'], [15, { p: 'sncCastOver', gh: 0.2 }, 'o'], [23, 'sncPalmEnd', 'sine'], [33, 'ready', 'sine']],
    script(M, F, O, f) {
      if (f !== 11) return;
      sncOpenPortal(M, F, F.x + F.face * 96, -108);
      spawnProjectile(M, F, O, 'sncBolt', {});
      F.connected = true;
    },
    ev: [[4, 'sncGlintFx'], [11, 'sncPortalCastFx']],
    cancel: ['L1', 'LF', 'LD', 'K', 'KF', 'H', 'HF', 'SF', 'SD', 'SU', 'X'], cw: [12, 28],
  },
  SF: {
    name: 'Travessia de Portal', s: 12, a: 4, r: 16, special: true, cd: 108, inv: [2, 13],
    desc: 'Entra num anel de faíscas invulnerável e emerge atrás ou à frente do rival desferindo um chicote eldritch cortante.',
    anim: [
      [0, 'ready'], [3, { p: 'sncStepFade', gh: 0.7 }, 'o'], [7, { p: 'sncStepFade', vis: 0.06 }],
      [9, { p: 'sncStepSlash', vis: 0.06 }, 'h'], [12, { p: 'sncStepSlash', vis: 1, gh: 0.85 }, 'snap'],
      [16, 'sncStepSlash'], [25, 'sncPalmEnd', 'sine'], [32, 'ready', 'sine'],
    ],
    hits: [{ f: 12, n: 4, seg: SNC_REACH, pad: 34, dmg: 46, stun: 24, bstun: 13, kb: [310, -170], akb: [300, -320], stop: 6, h: 'mid', fx: 'sncPortalFx', sfx: 'sncWhip', g: 14, spell: 2 }],
    script(M, F, O, f) {
      if (f !== 8) return;
      const lim = sncLim(), x0 = F.x, d = sgn(O.x - F.x) || F.face;
      // Emerge atrás do rival se houver espaço, ou na frente se estiver no canto
      let tx = O.x + d * SNC_STEP_GAP;
      if (Math.abs(tx) > lim - 20 || Math.abs(tx - x0) > SNC_STEP_RANGE) {
        tx = clamp(F.x + d * clamp(Math.abs(O.x - F.x) - SNC_STEP_GAP, 0, SNC_STEP_RANGE), -lim, lim);
      }
      F.x = clamp(tx, -lim, lim);
      F.vx = 0;
      faceOpponent(F, O);
      F.connected = true;
      emit(M, 'sncPortalStep', F, { x0, y0: F.y - 102, x1: F.x, y1: F.y - 102, dark: sncIsDark(F) });
    },
    ev: [[3, 'sncPortalCastFx'], [12, 'sncWhipFx']],
    cancel: ['L1', 'LF', 'LD', 'K', 'KF', 'SN', 'SD', 'X'], cw: [14, 25],
  },
  SD: {
    name: 'Anel Dimensional', s: 12, a: 4, r: 20, special: true, cd: 165,
    desc: 'Abre um par de Portais Místicos ligando você ao oponente e dispara um raio arcano direto do portal inimigo. Golpes físicos perto do seu portal também atravessam!',
    anim: [[0, 'ready'], [6, 'sncRingW', 'o'], [12, { p: 'sncRingOpen', gh: 0.7 }, 'snap'], [19, 'sncRingOpen'], [28, 'sncPalmEnd', 'sine'], [36, 'ready', 'sine']],
    script(M, F, O, f) {
      if (f !== 12) return;
      sncOpenPair(M, F, O);
      const pB = F.sncPortals[1];
      if (pB) spawnProjectile(M, F, O, 'sncPortalBeam', { x: pB.x, y: pB.y });
      F.connected = true;
    },
    ev: [[5, 'sncGlintFx'], [12, 'sncPortalCastFx']],
    cancel: ['SN', 'SF', 'SU', 'L1', 'H', 'X'], cw: [14, 28],
  },
  SU: {
    name: 'Ascensão do Manto', s: 7, a: 8, r: 19, special: true, cd: 155, inv: [1, 11], landEnds: false,
    desc: 'Anti-aéreo invulnerável na subida: o Manto Vivo ergue Sanctum num vórtice de mandalas que lança o rival e o deixa levitando no ar.',
    anim: [[0, 'ready'], [3, { p: 'sncAscendW', sq: 0.96 }, 'o'], [7, { p: 'sncAscend', gh: 0.9, sq: 1.04 }, 'snap'], [15, { p: 'sncAscend', gh: 0.5 }], [24, 'sncGlide', 'sine'], [34, 'sncFall', 'sine']],
    impulse: [[7, -920, 140]],
    hits: [
      { f: 7, n: 4, seg: SNC_REACH, pad: 34, dmg: 24, stun: 28, bstun: 12, kb: [70, -860], akb: [70, -880], stop: 5, h: 'mid', fx: 'sncGold', sfx: 'sncMandala', spell: 2 },
      { f: 11, n: 4, seg: SNC_REACH, pad: 38, dmg: 26, stun: 30, bstun: 13, kb: [90, -960], akb: [90, -960], stop: 7, h: 'high', fx: 'sncGoldBig', sfx: 'sncHeavy', big: 1, g: 16, spell: 2 },
    ],
    ev: [[2, 'sncGlintFx'], [7, 'sncLiftFx']],
    jc: true, cancel: ['JL', 'JK', 'JH', 'JS', 'JSD', 'X'], cw: [12, 26],
  },
  SB: {
    name: 'Manto Protetor', s: 6, a: 7, r: 16, special: true, cd: 140,
    reflect: [5, 19], reflectBox: [-16, -210, 178, 210],
    desc: 'O Manto Vivo chicoteia à frente, rebatendo projéteis inimigos, erguendo uma guarda mística breve e puxando rivais próximos.',
    anim: [[0, 'ready'], [3, 'sncCloakW', 'o'], [6, { p: 'sncCloakSweep', gh: 0.75 }, 'snap'], [14, { p: 'sncCloakSweep', gh: 0.3 }], [22, 'sncPalmEnd', 'sine'], [29, 'ready', 'sine']],
    hits: [{ f: 6, n: 7, box: [-10, -180, 175, 165], dmg: 38, stun: 26, bstun: 14, kb: [0, 0], pullTo: 90, stop: 6, h: 'mid', fx: 'sncCloak', sfx: 'sncCloak', spell: 1 }],
    script(M, F, O, f) {
      if (f === 5) {
        F.sncCloakT = SNC_CLOAK_LIFE;
        F.sncCloakHp = SNC_CLOAK_HP;
        F.connected = true;
      }
      void O;
    },
    ev: [[5, 'sncCloakSnapFx'], [6, 'sncShieldFx']],
    cancel: ['L1', 'LF', 'LD', 'K', 'H', 'SN', 'SF', 'SD', 'SU', 'X'], cw: [10, 24],
  },

  // ---------- no ar (levitação) ----------
  JS: {
    name: 'Rajada Eldritch', s: 7, a: 4, r: 14, air: true, special: true, landLag: 7, cd: 58,
    desc: 'Paira por um instante no ar e dispara duas centelhas eldritch em diagonal para controlar o chão.',
    anim: [[0, 'sncFall'], [3, 'sncAirCastW', 'o'], [7, { p: 'sncAirCast', gh: 0.7 }, 'snap'], [12, 'sncAirCast'], [25, 'sncFall', 'sine']],
    impulse: [[7, -215]],
    script(M, F, O, f) {
      if (f === 7) spawnProjectile(M, F, O, 'sncBolt', { ang: 24, sp: 860 });
      if (f === 11) spawnProjectile(M, F, O, 'sncBolt', { ang: 38, sp: 780, dy: 12 });
    },
    ev: [[3, 'sncGlintFx'], [7, 'sncPortalCastFx']],
    cancel: ['JSD'], cw: [11, 21], whiffCancel: true,
  },
  JSD: {
    name: 'Portal Descendente', s: 7, a: 22, r: 8, air: true, special: true, landEnds: true, landLag: 10, hitBounce: [180, 760],
    desc: 'Mergulha através de um portal aéreo com lâminas de sigilo; ao tocar o solo, uma onda arcana se expande para os dois lados.',
    anim: [[0, 'sncFall'], [4, 'sncAirDiveW', 'o'], [7, { p: 'sncAirDive', gh: 1 }, 'snap'], [29, { p: 'sncAirDive', gh: 0.75 }], [37, 'sncFall', 'sine']],
    impulse: [[7, 1480, 260]],
    hits: [{ f: 7, n: 22, seg: [SNC_REACH, ['hip', 'neck']], pad: 26, dmg: 50, stun: 26, bstun: 14, kb: [140, -400], akb: [120, 880], gb: true, stop: 8, h: 'high', fx: 'sncGoldBig', sfx: 'sncHeavy', big: 1, g: 20, spell: 2 }],
    ev: [[4, 'sncPortalCastFx']],
    onLand(M, F, O) {
      spawnProjectile(M, F, O, 'sncRiftWave', {});
      emit(M, 'sncRiftLand', F, { px: F.x, dark: sncIsDark(F) });
    },
  },

  // ---------- ULTIMATE 1 (X): O DARKHOLD (GRIMÓRIO PROIBIDO) ----------
  // Ativa o modo Darkhold por 13 segundos (com ou sem acerto). Se a explosão proibida acertar, causa 76 de dano + arremesso!
  X: {
    name: 'O Darkhold', super: true, special: true, freeze: 48, s: 40, a: 7, r: 22, inv: [1, 46],
    desc: 'Invoca o grimório proibido O Darkhold por 13 segundos (com ou sem acerto). Feitiços ganham +18% de dano, recargas mais rápidas e barra acelerada. Atingindo a marca de 65% na barra durante o Darkhold, aperte Supremo de novo para a Ruptura do Darkhold!',
    anim: [
      [0, 'ready'], [10, { p: 'sncXRead', gh: 0.25 }, 'o'], [26, { p: 'sncXOpen', gh: 0.65 }, 'sine'],
      [38, { p: 'sncXOpen', gh: 1 }, 'snap'], [40, { p: 'sncXBurst', gh: 1 }, 'snap'],
      [48, { p: 'sncXBurst', gh: 0.35 }], [58, 'sncPalmEnd', 'sine'], [69, 'ready', 'sine'],
    ],
    hits: [{ f: 40, n: 7, box: [-150, -250, 340, 260], dmg: 76, stun: 34, bstun: 18, kb: [460, -480], akb: [420, -520], stop: 11, h: 'mid', fx: 'sncDarkBig', sfx: 'sncDarkToll', chip: 18, g: 36, big: 2, spell: 2 }],
    script(M, F, O, f) {
      if (f === SNC_X_TURN) sncTurnDark(M, F);
      void O;
    },
    ev: [[2, 'sncDarkCallFx'], [38, 'sncDarkBurstFx']],
  },

  // ---------- ULTIMATE REAL (XF): RUPTURA DO DARKHOLD ----------
  // Só durante o Darkhold, quando a barra alcança 65% (SNC_REAL_MARK). Cinemática real em 3 atos com 330 de dano!
  XF: {
    name: 'Ruptura do Darkhold', super: true, special: true, freeze: 56, s: SNC_XF_SEAL, a: 6, r: 26, inv: [1, 64],
    desc: 'A Ultimate Real! Só durante o Darkhold ao atingir 65% da barra de supremo. Fratura a Dimensão Espelhada e rasga o céu com o Darkhold colossal — cobre o palco, não se bloqueia e causa destruição dimensional!',
    anim: [
      [0, 'ready'], [14, { p: 'sncRealCall', gh: 0.3 }, 'o'], [38, { p: 'sncRealRise', gh: 0.8 }, 'sine'],
      [SNC_XF_SEAL, { p: 'sncRealRise', gh: 1 }, 'snap'], [62, 'sncRealCrush', 'o'], [86, 'ready', 'sine'],
    ],
    script(M, F, O, f) {
      if (f === 1) emit(M, 'sncRealCall', F, {});
      if (f !== SNC_XF_SEAL) return;
      spawnProjectile(M, F, O, 'sncRealSeal', {});
      emit(M, 'sncRealUnleash', F, { target: O.slot });
    },
  },
});

// ---------- Cinemática em 3 Atos: Ruptura do Darkhold (Total: 44 + 48 + 52 + 56 + 130 = 330 dmg!) ----------
CHAR_DEFS.sanctum.anims['cine.sncRealUlt'] = {
  k: [
    [0, { p: 'sncRealRise', gh: 0.4, glow: 1 }],
    [16, { p: 'sncXOpen', glow: 1 }, 'o'],
    [34, { p: 'sncStepSlash', gh: 0.9, glow: 1 }, 'snap'],
    [54, { p: 'sncWhip', gh: 0.9, glow: 1 }, 'snap'],
    [76, { p: 'sncRingOpen', glow: 1 }, 'o'],
    [108, { p: 'sncLance', gh: 0.9, glow: 1 }, 'snap'],
    [146, { p: 'sncRealRise', sq: 1.06, glow: 1 }, 'sine'],
    [186, { p: 'sncRealRise', hd: -32, sq: 1.08, glow: 1 }, 'sine'],
    [SNC_REAL_FINAL, { p: 'sncRealCrush', gh: 1, glow: 1, sq: 0.88 }, 'snap'],
    [SNC_REAL_FINAL + 16, { p: 'sncRealCrush', gh: 0.25, sq: 1 }, 'o'],
    [244, { p: 'sncConjurePose', glow: 0.7 }, 'sine'],
    [SNC_REAL_LEN, { p: 'ready', glow: 0.4 }, 'sine'],
  ],
  blend: 2,
};

CINE.sncRealUlt = {
  len: SNC_REAL_LEN,
  aAnim: 'cine.sncRealUlt',
  vAnim: [
    [0, 'cineHit'], [10, 'sncHeld'], [34, 'cineHit'], [42, 'sncPortalSpin'],
    [54, 'cineHit'], [64, 'sncHeld'], [108, 'cineHit'], [118, 'sncPortalSpin'],
    [146, 'cineHit'], [156, 'sncHeld'], [SNC_REAL_FINAL - 4, 'airHit'],
  ],
  setup(M, A, D) {
    const f = A.face, lim = ARENA.half - ARENA.wallPad - 70;
    const vx = clamp(D.x, -lim + 260, lim - 260), ax = clamp(vx - f * 240, -lim, lim);
    emit(M, 'sncRealSetup', A, { target: D.slot, cx: vx, side: f });
    return {
      a: [
        [0, A.x, 0], [18, ax, -40, 'o'], [72, ax, -80, 'sine'],
        [146, ax, -150, 'sine'], [188, ax, -195, 'sine'],
        [SNC_REAL_FINAL, ax + f * 36, -60, 'i2'], [242, ax, 0, 'o'], [SNC_REAL_LEN, ax, 0],
      ],
      v: [
        [0, D.x, D.y], [14, vx, -110, 'o'], [34, vx, -120],
        [40, vx + f * 38, -150, 'o'], [54, vx, -140], [62, vx - f * 42, -180, 'o'],
        [108, vx, -200], [116, vx + f * 30, -240, 'o'], [146, vx, -270],
        [188, vx, -310, 'sine'], [SNC_REAL_FINAL, vx, -10, 'i2'], [SNC_REAL_LEN, vx, 0],
      ],
    };
  },
  events: [
    // Ato 1: Dimensão Espelhada e 4 portais carmesim-ouro prendem o rival
    [4, 'sncRealAct1'],
    [34, 'sncRealSlash', { step: 1 }], [36, 'dmg', { dmg: 44, fx: 'sncDarkBig', sfx: 'sncRealSlash', big: 1 }],
    [54, 'sncRealSlash', { step: 2 }], [56, 'dmg', { dmg: 48, fx: 'sncDarkBig', sfx: 'sncRealSlash', big: 1 }],
    // Ato 2: Mandalas colossais e gavinhas do Darkhold esmagam de todos os portais
    [76, 'sncRealAct2'],
    [108, 'sncRealCrushHit', { step: 3 }], [110, 'dmg', { dmg: 52, fx: 'sncDarkBig', sfx: 'sncDarkHit', big: 2 }],
    [146, 'sncRealCrushHit', { step: 4 }], [148, 'dmg', { dmg: 56, fx: 'sncDarkBig', sfx: 'sncDarkHit', big: 2 }],
    // Ato 3: O Darkhold Colossal devora o céu e colapsa a realidade
    [172, 'sncRealAct3'],
    [SNC_REAL_FINAL - 12, 'sncRealFinalPre'],
    [244, 'sncRealSettle'],
  ],
  final: {
    f: SNC_REAL_FINAL,
    impact: SNC_IMPACT_DARK,
    hit: { dmg: 130, stun: 52, kb: [320, 980], akb: [320, 1080], gb: true, stop: 22, h: 'mid', fx: 'sncRealFinal', sfx: 'sncRealFinal', big: 2 },
  },
  cam: [
    [0, 'attacker', 1.18], [18, 'mid', 0.84], [36, 'victim', 1.08], [56, 'victim', 1.12],
    [78, 'mid', 0.74], [110, 'victim', 1.14], [148, 'victim', 1.18],
    [176, 'mid', 0.66], [202, 'victim', 0.88], [SNC_REAL_FINAL, 'victim', 1.28], [244, 'mid', 0.94],
  ],
};

// ---------- IA dedicada ----------
function sncAiHook(AI, M, F, O, dist) {
  if (F.sncRound !== M.round || !aiFree(F)) return undefined;
  const R = () => aiRand(AI);
  // No Darkhold, prioriza disparar a Ultimate Real (XF) assim que alcançar 65% da barra!
  if (F.sncDarkT > 0 && F.meter >= SNC_REAL_MARK && !F.sncEndPending && R() < 0.14) return IN.SUPER;
  // Invoca O Darkhold quando a barra enche (100)
  if (!(F.sncDarkT > 0) && !(F.sncPriceT > 0) && F.meter >= 100 && dist < 340 && R() < 0.08) return IN.SUPER;
  // Usa Manto Protetor (SB) contra projéteis inimigos próximos
  const threat = M.projectiles.some(P => !P.dead && P.owner !== F.slot && Math.abs(P.x - F.x) < 220);
  if (threat && !(F.cd.SB > 0) && R() < 0.35) return aiPress(AI, F, 'SB');
  // Anti-aéreo com Ascensão do Manto (SU)
  if (O.y < -85 && O.vy < 320 && dist < 195 && !(F.cd.SU > 0) && R() < 0.16) return aiPress(AI, F, 'SU');
  // Abre par de portais com SD quando ainda não tem 2 portais
  if ((!F.sncPortals || F.sncPortals.length < 2) && !(F.cd.SD > 0) && dist > 160 && dist < 540 && R() < 0.06) return aiPress(AI, F, 'SD');
  // Travessia de Portal (SF) a média distância
  if (dist > 170 && dist < 390 && !(F.cd.SF > 0) && R() < (F.sncDarkT > 0 ? 0.07 : 0.04)) return aiPress(AI, F, 'SF');
  // Mandala e Portal (SN) de longe
  if (dist > 260 && dist < 620 && !(F.cd.SN > 0) && R() < (F.sncDarkT > 0 ? 0.08 : 0.045)) return aiPress(AI, F, 'SN');
  return undefined;
}

const SNC_AI_CFG = {
  plan: 'zone', range: 175, keep: 240,
  poke: ['L1', 'LF', 'LD', 'K', 'KD', 'KF'],
  far: ['SN', 'SD', 'SF'],
  mid: ['SF', 'HF', 'H', 'SN', 'SD', 'HB'],
  approach: ['LF', 'SF', 'KF', 'HF'],
  antiAir: ['SU', 'HU', 'LU', 'KU'],
  combos: [
    ['L1', 'L2', 'LC'], ['LF', 'LF2', 'LCF'], ['LD', 'LD2', 'LCD'], ['LU', 'LU2', 'LCU'], ['LB', 'LB2', 'LCB'],
    ['K', 'K2', 'KC'], ['KF', 'KF2', 'KCF'], ['KD', 'KD2', 'KCD'], ['KU', 'KU2', 'KCU'], ['KB', 'KB2', 'KCB'],
    ['L1', 'L2', 'H'], ['L1', 'L2', 'SF'], ['K', 'HF'], ['HB'], ['HD'],
  ],
  punish: [['L1', 'L2', 'LC'], ['K', 'K2', 'KC'], ['HF'], ['L1', 'L2', 'SF'], ['L1', 'L2', 'H']],
  aiHook: sncAiHook,
};
AI_DATA.sanctum = SNC_AI_CFG;
AI_PLUS.sanctum = SNC_AI_CFG;
