// Monge Feiticeiro da Gravidade — especiais, ↓ e ← pesado, os especiais no ar, o supremo e a IA. Quase tudo aqui é
// feitiço: age no palco, pelas lajes, pelo poço e pelo peso.
//   especial      Laje Arrancada (LEVE)   a conta-mestra cai a 170 e arranca a laje do chão; ela sobe e paira
//   → especial    Poço                    abre um poço de gravidade a 230 (puxa, dobra projéteis, implode)
//   ↓ especial    Mão que Pesa (PESADO)   o anel marca o chão sob o rival e o peso desce em coluna; as lajes caem
//   ↑ especial    Pena que Sobe (LEVE)    antiaéreo em coluna à frente; as lajes do chão sobem
//   ← especial    Órbita do Mala (LEVE)   as contas giram em volta dele: batem e engolem projéteis
//   ↓ pesado      Chuva de Pedras         três pedras caem do alto a 100, 170 e 240 (PESADO, por cima)
//   ← pesado      Prensa                  agarrão: duas lajes brotam dos lados do rival e se fecham
//   no ar         Conta que Cai           a conta-mestra desce em diagonal; onde bate no chão, a laje sobe
//   no ar ↓       Queda de Chumbo         fica pesado e despenca reto; o pouso racha o chão
//   supremo       O Monólito              CINE.mltMonolito
'use strict';

const MLT_SD_CD = 180, MLT_SB_CD = 240, MLT_SD_REACH = 460, MLT_SD_DELAY = 18;
const MLT_X_OPEN = 10;

Object.assign(MLT_DEF.poses, mltPoses({
  // laje arrancada: a conta-mestra sobe na mão de trás e é atirada ao chão à frente
  mltThrowW: { hip: [-8, -74], ln: -6, hd: -4, hF: [30, 10], hB: [6, -54], fF: [40, 0], fB: [-46, 0], glow: 0.4 },
  mltThrow: { hip: [14, -60], ln: 14, hd: 12, hF: [36, 20], hB: [58, 30], fF: [58, 0], fB: [-40, 0], glow: 0.8 },
  mltThrowEnd: { hip: [10, -64], ln: 8, hd: 8, hF: [40, 14], hB: [44, 24], fF: [54, 0], fB: [-40, 0] },
  // poço: as palmas abrem um buraco no ar diante dele, girando
  mltWellW: { hip: [-6, -70], ln: -2, hd: 4, hF: [30, -20], hB: [24, 20], fF: [42, 0], fB: [-44, 0], glow: 0.4 },
  mltWell: { hip: [10, -66], ln: 6, hd: 6, hF: [60, 14], hB: [52, -14], fF: [54, 0], fB: [-40, 0], glow: 1 },
  // mão que pesa: aponta o rival com dois dedos e fecha o punho para baixo
  mltPointW: { hip: [-4, -72], ln: -2, hd: -2, hF: [58, -26], hB: [18, -6], fF: [44, 0], fB: [-42, 0], glow: 0.5 },
  mltPoint: { hip: [6, -60], ln: 8, hd: 10, hF: [56, 26], hB: [22, 4], fF: [50, 0], fB: [-42, 0], glow: 1 },
  // pena que sobe: as palmas sobem por baixo, a coluna leve à frente
  mltFeatherW: { hip: [0, -50], ln: 4, hd: 6, hF: [34, 34], hB: [20, 36], fF: [42, 0], fB: [-42, 0], glow: 0.3 },
  mltFeather: { hip: [6, -86], ln: -6, hd: -22, hF: [50, -44], hB: [26, -40], fF: [42, 0], fB: [-30, -2], glow: 1 },
  // órbita do mala: os braços abrem e as contas saem girando
  mltOrbitW: { hip: [0, -68], ln: 0, hd: 6, hF: [26, 10], hB: [22, 12], fF: [44, 0], fB: [-44, 0], glow: 0.3 },
  mltOrbit: { hip: [0, -72], ln: -4, hd: -4, hF: [56, -24], hB: [-48, -20], fF: [46, 0], fB: [-46, 0], glow: 1 },
  // chuva de pedras: a mão de trás chama do alto, a da frente aponta onde caem
  mltRainW: { hip: [-6, -74], ln: -6, hd: -16, hF: [30, -40], hB: [12, -58], fF: [42, 0], fB: [-44, 0], glow: 0.5 },
  mltRain: { hip: [8, -64], ln: 8, hd: 4, hF: [60, 6], hB: [-30, -40], fF: [50, 0], fB: [-42, 0], glow: 1 },
  // prensa: as duas palmas de lado, depois batem uma na outra
  mltPressW: { hip: [-2, -70], ln: 0, hd: 6, hF: [50, 4], hB: [36, 10], fF: [44, 0], fB: [-42, 0] },
  mltPressOpen: { hip: [4, -68], ln: 2, hd: 4, hF: [56, -30], hB: [56, 30], fF: [48, 0], fB: [-42, 0], glow: 0.6 },
  mltPressClap: { hip: [10, -64], ln: 6, hd: 8, hF: [58, 2], hB: [54, 6], fF: [52, 0], fB: [-42, 0], glow: 1 },
  // conta que cai (no ar): a mão de trás atira a conta para baixo à frente
  mltAirThrowW: { hip: [0, -92], ln: -8, hd: -4, hF: [26, -10], hB: [4, -54], fF: [22, -40], fB: [-10, -24], glow: 0.4 },
  mltAirThrow: { hip: [0, -88], ln: 14, hd: 14, hF: [30, 14], hB: [56, 36], fF: [24, -32], fB: [-12, -18], glow: 0.8 },
  // queda de chumbo: encolhe pesado e despenca com os pés à frente
  mltLeadW: { hip: [0, -94], ln: 4, hd: 8, hF: [24, 26], hB: [16, 30], fF: [20, -52], fB: [-6, -46], glow: 0.5 },
  mltLead: { hip: [0, -86], ln: 2, hd: 6, hF: [36, -30], hB: [-30, -30], fF: [16, -4], fB: [-16, -2], glow: 1 },
  mltLeadLand: { hip: [0, -44], ln: 8, hd: 10, hF: [44, 30], hB: [-40, 30], fF: [46, 0], fB: [-46, 0], glow: 1 },
  // supremo
  mltXClap: { hip: [0, -76], ln: 0, hd: -4, hF: [30, -16], hB: [26, -14], fF: [40, 0], fB: [-40, 0], glow: 1 },
  mltXRaise: { hip: [0, -80], ln: -4, hd: -20, hF: [44, -52], hB: [-34, -50], fF: [42, 0], fB: [-42, 0], glow: 1 },
  mltXPlunge: { hip: [6, -40], ln: 26, hd: 16, hF: [52, 40], hB: [40, 44], fF: [48, 0], fB: [-46, 0], glow: 1 },
  mltXTear: { hip: [-6, -74], ln: -14, hd: -24, hF: [40, -54], hB: [26, -56], fF: [46, 0], fB: [-46, 0], glow: 1 },
  mltXInvert: { hip: [8, -60], ln: 10, hd: 12, hF: [58, 34], hB: [-34, -30], fF: [50, 0], fB: [-44, 0], glow: 1 },
}));

// ---------- entidades dos feitiços ----------
// a coluna da Mão que Pesa: 14 quadros de aviso (o anel no chão) e então o peso desce
const MLT_HIT_COL = mltHitObj({ dmg: 42, stun: 30, bstun: 15, kb: [60, 0], akb: [60, 1500], gb: true, stop: 9, h: 'high', fx: 'mltCrush', sfx: 'mltWeight', big: 1, g: 22, chip: 3, mlt: MLT_PESADO });
PROJ.mltColuna = {
  life: MLT_SD_DELAY + 10, hits: 99, pierce: true, noClash: true, noReflect: true, worldOut: true,
  hit: { dmg: 42 },
  init(M, P, F, O, o) { P.face = F.face; P.x = o.x; P.y = 0; P.vx = 0; P.vy = 0; P.hitOverride = MLT_HIT_COL; },
  // acerta uma vez; depois do contato fica só o bloco esmigalhando (sem acerto)
  active(P) { return P.t > MLT_SD_DELAY && !P.o.hit; },
  box(P) { return [P.x - 52, -470, 104, 470]; },
  step(M, P) { if (P.o.hit) return; const O = M.fighters[1 - P.owner]; P.hitOverride = Object.assign({}, MLT_HIT_COL, { dir: mltDir(O.x - P.x, P.face) }); if (P.t === MLT_SD_DELAY + 1) emit(M, 'mltColumn', M.fighters[P.owner], { px: P.x }); },
  // esmagado: no chão, os joelhos cedem (a troca de animação mora aqui, não no golpe: nada de função no estado)
  // depois do contato a coluna só desenha o bloco esmigalhando: passa para o nome do rival (a IA dele e os kits não a
  // contam como ameaça)
  onContact(M, P, r, A, D) { P.o.hit = true; P.owner = D.slot; if (r === 'hit' && D.hp > 0 && D.y >= -2 && D.st === 'hitstun') playAnim(D, 'mltCrushed'); },
};
// as pedras da Chuva: caem do alto com gravidade; somem no chão
const MLT_HIT_ROCK = mltHitObj({ dmg: 28, stun: 22, bstun: 12, kb: [90, 0], akb: [80, 900], stop: 6, h: 'high', fx: 'mltStoneHit', sfx: 'mltRock', g: 12, chip: 2, mlt: MLT_PESADO });
PROJ.mltPedra = {
  life: 60, hits: 1, noReflect: true, noClash: true, worldOut: true,
  hit: { dmg: 28 },
  init(M, P, F, O, o) { const lim = mltLim(); P.face = F.face; P.x = clamp(F.x + F.face * o.dx, -lim, lim); P.y = -470; P.vx = 0; P.vy = 640; P.o.k = o.k || 0; P.hitOverride = MLT_HIT_ROCK; },
  box(P) { return [P.x - 30, P.y - 30, 60, 60]; },
  step(M, P) {
    P.vy += 4200 * DT; P.y += P.vy * DT;
    if (P.y >= -20) { emit(M, 'mltRockLand', M.fighters[P.owner], { px: P.x, k: P.o.k }); killProj(M, P, 'ground'); }
  },
};
// a conta-mestra atirada do ar: atravessa quem pega e, no chão, arranca a laje
const MLT_HIT_BEAD = mltHitObj({ dmg: 30, stun: 20, bstun: 11, kb: [180, -120], akb: [160, 700], stop: 6, h: 'high', fx: 'mltPebble', sfx: 'mltStone', g: 10, chip: 2, mlt: MLT_PESADO });
PROJ.mltConta = {
  life: 60, hits: 99, rehit: 99, noReflect: true, pierce: true, worldOut: true,
  hit: { dmg: 30 },
  init(M, P, F) { P.face = F.face; P.x = F.x + F.face * 40; P.y = F.y - 96; P.vx = F.face * 640; P.vy = 640; P.o.hit = false; P.hitOverride = MLT_HIT_BEAD; },
  active(P) { return !P.o.hit; },
  box(P) { return [P.x - 18, P.y - 18, 36, 36]; },
  step(M, P) {
    P.x += P.vx * DT; P.y += P.vy * DT;
    if (Math.abs(P.x) > mltLim() - 30) P.vx = 0;
    if (P.y >= -6) {
      const F = M.fighters[P.o.by !== undefined ? P.o.by : P.owner];
      emit(M, 'mltBeadLand', F, { px: P.x });
      killProj(M, P, 'ground');
      spawnProjectile(M, F, M.fighters[1 - F.slot], 'mltLaje', { x: P.x });
    }
  },
  onContact(M, P, r, A, D) { P.o.hit = true; P.o.by = A.slot; P.owner = D.slot; },
};
// a órbita do mala: as contas giram em volta dele 80 quadros; batem e engolem projéteis
const MLT_HIT_ORBIT = mltHitObj({ dmg: 18, stun: 18, bstun: 10, kb: [300, -220], akb: [260, -340], stop: 5, h: 'mid', fx: 'mltPebble', sfx: 'mltBeadHit', g: 8, chip: 2, mlt: MLT_LEVE });
PROJ.mltOrbita = {
  life: 80, hits: 3, rehit: 22, noClash: true, noReflect: true, pierce: true, worldOut: true,
  hit: { dmg: 18 },
  init(M, P, F) { P.face = F.face; P.x = F.x; P.y = F.y - 96; P.hitOverride = MLT_HIT_ORBIT; },
  box(P) { return [P.x - 104, P.y - 84, 208, 168]; },
  step(M, P) {
    const F = M.fighters[P.owner], O = M.fighters[1 - P.owner];
    P.x = F.x; P.y = F.y - 96; P.vx = F.vx; P.vy = F.vy;
    P.hitOverride = Object.assign({}, MLT_HIT_ORBIT, { dir: mltDir(O.x - P.x, P.face) });
  },
};
// o tremor do pouso da Queda de Chumbo: anel rente ao chão dos dois lados
const MLT_HIT_TREMOR = mltHitObj({ dmg: 30, stun: 22, bstun: 12, kb: [220, 0], kd: true, stop: 7, h: 'low', fx: 'mltGravel', sfx: 'mltQuake', g: 14, chip: 2, mlt: MLT_PESADO });
PROJ.mltTremor = {
  life: 6, hits: 1, noClash: true, noReflect: true, worldOut: true,
  hit: { dmg: 30 },
  init(M, P, F) { P.face = F.face; P.x = F.x; P.y = 0; P.hitOverride = MLT_HIT_TREMOR; },
  box(P) { return [P.x - 130, -44, 260, 44]; },
  step(M, P) { const O = M.fighters[1 - P.owner]; P.hitOverride = Object.assign({}, MLT_HIT_TREMOR, { dir: mltDir(O.x - P.x, P.face) }); },
};

// ---------- roteiros ----------
// laje arrancada: as lajes do chão sobem com ela (LEVE) e a conta arranca uma nova
function mltRipScript(M, F, O, f) {
  if (f !== 12) return;
  mltCommand(M, F, MLT_LEVE);
  spawnProjectile(M, F, O, 'mltLaje', { x: F.x + F.face * MLT_SLAB_AHEAD });
}
// mão que pesa: mira o rival pelo histórico (a mesma posição nos dois slots), até 460 dele
function mltPointScript(M, F, O, f) {
  if (f !== 10) return;
  mltCommand(M, F, MLT_PESADO);
  const ox = mltFoeX(O), d = clamp((ox - F.x) * F.face, 60, MLT_SD_REACH);
  spawnProjectile(M, F, O, 'mltColuna', { x: clamp(F.x + F.face * d, -mltLim() + 40, mltLim() - 40) });
}
// prensa: pegou — o rival fica preso (grabbed) entre as duas lajes que brotam
function mltGrabHit(M, A, D) {
  if (D.hp <= 0) return;
  setState(D, 'grabbed');
  D.vx = 0; D.vy = 0; D.mltGrabBy = A.slot; D.noPush = 1;
  playAnim(D, 'mltPressed');
  emit(M, 'mltGrab', A, { target: D.slot, px: D.x });
}
function mltPressScript(M, F, O, f) {
  if (f === 12 && !(F.hitMask & 1)) F.hitMask |= 2;
  // preso a 84 dele, um palmo acima do chão; as lajes se fecham nos dois lados (o núcleo aplica)
  if (f >= 10 && f <= 30) mltHoldGrab(F, 84, -6 - 10 * Math.sin(Math.PI * clamp((f - 10) / 20, 0, 1)));
}
// conta que cai: no ar, ele quase para enquanto atira
function mltAirThrowScript(M, F, O, f) {
  if (f >= 3 && f <= 10) F.vy = Math.min(F.vy, 80);
  if (f === 6) spawnProjectile(M, F, O, 'mltConta', {});
}
function mltLeadLand(M, F, O) {
  spawnProjectile(M, F, O, 'mltTremor', {});
  mltCommand(M, F, MLT_PESADO);
  emit(M, 'mvfx', F, { name: 'mltLeadLandFx', o: { r: 130 }, mv: 'JSD' });
}

Object.assign(MOVES.monolito, {
  SN: {
    name: 'Laje Arrancada', s: 12, a: 4, r: 22, special: true,
    desc: 'Atira uma conta-mestra do mala ao chão, a 170 à frente: ela arranca uma laje do assoalho, que sobe (quem está em cima perde o peso) e fica pairando. Até três lajes; as que estão no chão sobem junto.',
    anim: [[0, 'ready'], [6, { p: 'mltThrowW', gh: 0.2 }, 'o'], [10, { p: 'mltThrowW', hB: [2, -60] }, 'sine'], [12, { p: 'mltThrow', gh: 0.8 }, 'snap'], [18, 'mltThrow'], [26, 'mltThrowEnd', 'o'], [38, 'ready', 'sine']],
    vel: [[0, 0], [10, 60], [13, 0]],
    script: mltRipScript,
    ev: [[4, 'mltBeadPick'], [12, 'mltThrowFx']],
    cancel: ['X'], cw: [12, 30], whiffCancel: true,
  },
  SF: {
    name: 'Poço', s: 14, a: 2, r: 20, special: true,
    desc: 'Abre um poço de gravidade a 230 à frente por três segundos e meio: puxa o rival e as lajes que pairam, curva os projéteis do rival e engole o que chega ao centro. No fim, implode.',
    anim: [[0, 'ready'], [6, { p: 'mltWellW', gh: 0.2 }, 'o'], [14, { p: 'mltWell', gh: 0.8 }, 'snap'], [20, 'mltWell'], [28, { p: 'mltWell', hF: [50, 20], hB: [44, -6] }, 'sine'], [36, 'ready', 'sine']],
    proj: [[14, 'mltPocoP']],
    ev: [[6, 'mltSpinFx'], [14, 'mltWellFx']],
    cancel: ['X'], cw: [14, 30], whiffCancel: true,
  },
  SD: {
    name: 'Mão que Pesa', s: 10, a: 2, r: 22, special: true, cd: MLT_SD_CD,
    desc: 'Aponta o rival e fecha o punho: um anel marca o chão sob ele e, um quarto de segundo depois, o peso desce numa coluna (PESADO, por cima). As lajes que pairam caem. Num rival leve no ar, é a QUEDA. Recarga.',
    anim: [[0, 'ready'], [4, { p: 'mltPointW', gh: 0.2 }, 'o'], [10, { p: 'mltPoint', gh: 0.8 }, 'snap'], [16, 'mltPoint'], [24, { p: 'mltPoint', hd: 14 }, 'sine'], [34, 'ready', 'sine']],
    script: mltPointScript,
    ev: [[4, 'mltAimFx'], [10, 'mltFistFx']],
    cancel: ['X'], cw: [10, 30], whiffCancel: true,
  },
  SU: {
    name: 'Pena que Sobe', s: 6, a: 8, r: 20, special: true,
    desc: 'Antiaéreo: as palmas sobem e uma coluna sem peso nasce à frente (invulnerável no começo). Quem está nela perde o peso e sobe (LEVE). As lajes do chão sobem junto.',
    anim: [[0, 'ready'], [3, { p: 'mltFeatherW', gh: 0.2 }, 'o'], [6, { p: 'mltFeather', gh: 0.9 }, 'snap'], [14, { p: 'mltFeather', gh: 0.4 }], [22, { p: 'mltLiftTop', gh: 0 }, 'o'], [34, 'ready', 'sine']],
    inv: [1, 6],
    hits: [{ f: 6, n: 8, box: [30, -340, 116, 340], dmg: 48, stun: 30, bstun: 13, kb: [30, -1100], akb: [40, -900], stop: 8, h: 'mid', fx: 'mltFeather', sfx: 'mltLight', big: 1, mlt: MLT_LEVE }],
    script(M, F, O, f) { if (f === 6) mltCommand(M, F, MLT_LEVE); },
    ev: [[3, 'mltSinkFx'], [6, 'mltFeatherFx']],
    cancel: ['X'], cw: [7, 26],
  },
  SB: {
    name: 'Órbita do Mala', s: 8, a: 4, r: 18, special: true, cd: MLT_SB_CD,
    desc: 'As contas saem do mala e giram em volta dele por um segundo e pouco: cada conta que encosta bate e tira o peso (LEVE); projéteis que chegam perto são engolidos. As lajes do chão sobem. Recarga.',
    anim: [[0, 'ready'], [4, { p: 'mltOrbitW', gh: 0.2 }, 'o'], [8, { p: 'mltOrbit', gh: 0.8 }, 'snap'], [14, 'mltOrbit'], [22, { p: 'mltOrbit', hF: [44, -10], hB: [-36, -8] }, 'sine'], [30, 'ready', 'sine']],
    proj: [[8, 'mltOrbita']],
    script(M, F, O, f) { if (f === 8) mltCommand(M, F, MLT_LEVE); },
    ev: [[8, 'mltOrbitFx']],
    cancel: ['X'], cw: [8, 26], whiffCancel: true,
  },
  // ↓ pesado: três pedras caem do alto, uma depois da outra, cada vez mais longe
  HD: {
    name: 'Chuva de Pedras', s: 12, a: 4, r: 24,
    desc: 'Chama três pedras do alto, que caem a 100, 170 e 240 à frente, uma depois da outra (PESADO, por cima). As lajes que pairam caem junto.',
    anim: [[0, 'ready'], [5, { p: 'mltRainW', gh: 0.2 }, 'o'], [12, { p: 'mltRain', gh: 0.8 }, 'snap'], [18, { p: 'mltRain', hF: [62, 10] }], [26, { p: 'mltRain', hF: [62, 14] }, 'sine'], [40, 'ready', 'sine']],
    proj: [[12, 'mltPedra', { dx: 100, k: 0 }], [16, 'mltPedra', { dx: 170, k: 1 }], [20, 'mltPedra', { dx: 240, k: 2 }]],
    script(M, F, O, f) { if (f === 12) mltCommand(M, F, MLT_PESADO); },
    ev: [[5, 'mltCallFx'], [12, 'mltRainFx']],
    cancel: ['S', 'X'], cw: [12, 30], whiffCancel: true,
  },
  // ← pesado: o agarrão de feitiço; cada laje do palco voa junto e soma
  HB: {
    name: 'Prensa', s: 8, a: 4, r: 30, multi: true,
    desc: 'Agarrão de feitiço: duas lajes brotam dos lados do rival e se fecham nele (PESADO). Cada laje que estava no palco voa junto para a prensa (+12) e esfarela.',
    anim: [
      [0, 'ready'], [4, { p: 'mltPressW', gh: 0.2 }, 'o'], [8, { p: 'mltPressW', hF: [58, 0], gh: 0.4 }, 'snap'], [14, { p: 'mltPressOpen', gh: 0.4 }, 'o'], [24, { p: 'mltPressOpen', hF: [58, -34], hB: [58, 34] }, 'sine'],
      [28, { p: 'mltPressClap', gh: 1, sq: 0.94 }, 'snap'], [34, { p: 'mltPressClap', sq: 1 }, 'o'], [42, 'ready', 'sine'],
    ],
    hits: [
      { f: 8, n: 4, box: [16, -160, 80, 160], grab: true, unblock: true, dmg: 10, stun: 60, kb: [0, 0], stop: 6, h: 'mid', fx: 'mltPebble', sfx: 'mltGrab', onHit: mltGrabHit },
      { f: 28, n: 3, box: [-20, -200, 200, 200], unblock: true, dmg: 66, stun: 30, kb: [380, -420], akb: [380, -420], kd: true, stop: 12, h: 'mid', fx: 'mltPress', sfx: 'mltPress', big: 1, mlt: MLT_PESADO, mltPress: true },
    ],
    script: mltPressScript,
    ev: [[8, 'mltGrabFx'], [14, 'mltPressRise'], [28, 'mltPressFx']],
  },
  // ---------- no ar ----------
  JS: {
    name: 'Conta que Cai', s: 6, a: 4, r: 16, air: true, special: true, landEnds: true, landLag: 8,
    desc: 'No ar, atira uma conta-mestra em diagonal para baixo, à frente (PESADO no caminho). Onde ela bate no chão, arranca uma laje que sobe.',
    anim: [[0, 'mltFall'], [3, { p: 'mltAirThrowW', gh: 0.2 }, 'o'], [6, { p: 'mltAirThrow', gh: 0.8 }, 'snap'], [12, 'mltAirThrow'], [26, 'mltFall', 'sine']],
    script: mltAirThrowScript,
    ev: [[3, 'mltBeadPick'], [6, 'mltThrowFx']],
    cancel: ['X'], whiffCancel: true,
  },
  JSD: {
    name: 'Queda de Chumbo', s: 5, a: 30, r: 10, air: true, special: true, landEnds: true, landLag: 14,
    desc: 'No ar, fica pesado e despenca reto como chumbo: quem estiver embaixo é cravado (PESADO). O pouso racha o chão dos dois lados e as lajes que pairam caem.',
    anim: [[0, 'mltFall'], [3, { p: 'mltLeadW', gh: 0.3 }, 'o'], [5, { p: 'mltLead', gh: 0.9 }, 'snap'], [30, { p: 'mltLead', gh: 0.6 }], [45, { p: 'mltLeadLand', gh: 0 }, 'sine']],
    impulse: [[5, 1500, 0]],
    hits: [{ f: 5, n: 30, seg: [MLT_LEG_HIP, MLT_HEEL_HIP], pad: 30, dmg: 50, stun: 26, bstun: 14, kb: [200, -200], akb: [100, 1200], gb: true, stop: 8, h: 'high', fx: 'mltCrush', sfx: 'mltWeight', big: 1, chip: 3, mlt: MLT_PESADO }],
    ev: [[3, 'mltLeadFx']],
    onLand: mltLeadLand,
  },
  // ---------- supremo ----------
  X: {
    name: 'O Monólito', super: true, special: true, freeze: 20,
    desc: 'Bate as palmas: o rival perde o peso e flutua; as contas do mala o cercam e três lajes o prensam. Então ele arranca do chão o MONÓLITO, uma estela inteira, ergue-a sobre o rival e vira a mão: o peso volta em dobro, o rival despenca e o monólito cai em cima.',
    s: 14, a: 8, r: 24,
    anim: [[0, 'ready'], [6, { p: 'mltXClap', gh: 0.3 }, 'o'], [12, { p: 'mltPressOpen', gh: 0.6 }, 'i2'], [14, { p: 'mltPressClap', gh: 1 }, 'snap'], [22, { p: 'mltPressClap', gh: 0.6 }], [32, { p: 'mltThrowEnd', gh: 0 }, 'o'], [46, 'ready', 'sine']],
    vel: [[0, 0], [10, 220], [15, 0]],
    hits: [{ f: 14, n: 8, box: [0, -200, 220, 200], dmg: MLT_X_OPEN, stun: 40, bstun: 26, kb: [60, -120], stop: 10, h: 'mid', fx: 'mltFeather', sfx: 'mltXClap', chip: 24, g: 60, big: 2, cine: 'mltMonolito' }],
    ev: [[2, 'mltXCall'], [14, 'mltClapFx']],
  },
});

// ---------- cinemática do supremo: O MONÓLITO ----------
// O rival perde o peso e flutua (LEVE); três lajes o prensam (26, 28, 30); o monge arranca a estela do chão (100), ela
// sobe e voa até ficar sobre o rival (130 a 170); a mão vira (176): o rival despenca (34 em 186) e o monólito cai em
// cima (o final, 150, em 206). Com a abertura de 10, 278.
const MLT_X_LEN = 300, MLT_X_FINAL = 206, MLT_X_FINAL_DMG = 150;
const MLT_X_HITS = [[52, 26, 'mltCrush', 'mltSlabHit'], [70, 28, 'mltCrush', 'mltSlabHit'], [88, 30, 'mltPress', 'mltPress'], [186, 34, 'mltCrush', 'mltQueda']];

MLT_DEF.anims['cine.mltMonolito'] = {
  k: [
    // as palmas batem e se abrem: o rival perde o peso
    [0, { p: 'mltXClap', gh: 0.6 }], [8, { p: 'mltXRaise', gh: 0.6 }, 'o'], [22, { p: 'mltXRaise', hd: -24 }, 'sine'],
    // as três lajes: uma palma para cada uma
    [44, { p: 'mltPressOpen', gh: 0.4 }, 'o'], [52, { p: 'mltPressClap', gh: 1 }, 'snap'], [62, { p: 'mltPressOpen' }, 'o'], [70, { p: 'mltPressClap', gh: 1 }, 'snap'],
    [80, { p: 'mltPressOpen' }, 'o'], [88, { p: 'mltPressClap', gh: 1, sq: 0.94 }, 'snap'],
    // as mãos no chão: arranca o monólito
    [96, { p: 'mltXPlunge', gh: 0.4, sq: 1 }, 'o'], [104, { p: 'mltXPlunge', sq: 0.9 }, 'sine'], [120, { p: 'mltXTear', gh: 1, sq: 1 }, 'snap'], [150, { p: 'mltXTear', hd: -28 }, 'sine'],
    [170, { p: 'mltXRaise', gh: 0.6 }, 'sine'],
    // a mão vira: o peso volta em dobro
    [176, { p: 'mltXInvert', gh: 1 }, 'snap'], [196, { p: 'mltXInvert', hd: 16 }, 'sine'], [MLT_X_FINAL, { p: 'mltPoint', gh: 1, sq: 0.9 }, 'snap'],
    [MLT_X_FINAL + 12, { p: 'mltPoint', sq: 1 }, 'o'], [240, { p: 'mltReady', aux: 1 }, 'o'], [264, { p: 'mltBow', aux: 1 }, 'sine'], [288, { p: 'mltReady', aux: 1 }, 'sine'], [MLT_X_LEN, 'ready', 'sine'],
  ],
  blend: 2,
};

CINE.mltMonolito = {
  len: MLT_X_LEN, aAnim: 'cine.mltMonolito',
  vAnim: [[0, 'cineHit'], [16, 'mltFloat'], [52, 'cineHit'], [56, 'mltFloat'], [70, 'cineHit'], [74, 'mltFloat'], [88, 'mltPressed'], [100, 'mltFloat'], [176, 'cineHit'], [184, 'mltSlam'], [196, 'mltCrushed']],
  setup(M, A, D) {
    mltInit(M, D);
    const f = A.face, lim = mltLim();
    const ax = clamp(A.x, -lim + (f < 0 ? 320 : 120), lim - (f > 0 ? 320 : 120)), vx = ax + f * 200;
    A.mltXv = vx;
    // as contas-mestras voltam: as lajes e o poço do palco somem (viram as lajes da prensa)
    for (const P of mltSlabsOf(M, A)) { emit(M, 'mltCrumble', A, { id: P.id, px: P.o.rx, py: P.o.ry }); killProj(M, P, 'super'); }
    const W = mltWellOf(M, A); if (W) killProj(M, W, 'super');
    emit(M, 'mltXSetup', A, { target: D.slot, ax, vx, side: f });
    return {
      a: [[0, A.x, 0], [12, ax, 0, 'o'], [MLT_X_LEN, ax, 0]],
      v: [
        [0, D.x, D.y], [20, vx, -150, 'o'], [52, vx, -190, 'sine'], [70, vx + f * 8, -200, 'sine'], [88, vx, -210, 'sine'],
        [110, vx, -150, 'sine'], [170, vx, -150, 'sine'],
        // a mão virou: despenca e o monólito cai em cima
        [184, vx, -16, 'i2'], [MLT_X_FINAL - 1, vx, -10],
      ],
    };
  },
  events: [
    [1, 'mltXFloat'], [24, 'mltXRing'], [44, 'mltXSlabs'], [96, 'mltXRip'], [130, 'mltXRaise'], [176, 'mltXInvert'], [MLT_X_FINAL, 'mltXCrash'], [236, 'mltXSettle'],
    ...MLT_X_HITS.map(([f, dmg, fx, sfx]) => [f, 'dmg', { dmg, fx, sfx, big: 1 }]),
  ],
  // o peso do rival: LEVE na abertura, PESADO na virada, nada no fim
  step(M, A, D, f) {
    if (f === 2) mltMark(M, A, D, MLT_LEVE, MLT_T, 'super');
    if (f === 176) mltMark(M, A, D, MLT_PESADO, MLT_T, 'super');
    if (f === 236) mltMark(M, A, D, 0, 0, 'super');
  },
  final: { f: MLT_X_FINAL, hit: { dmg: MLT_X_FINAL_DMG, stun: 44, kb: [140, 900], akb: [140, 1100], gb: true, stop: 20, h: 'high', fx: 'mltXHit', sfx: 'mltXCrash', big: 2 } },
  // a prensa enquadra o rival de perto; o monólito pede câmera aberta
  // os dois sempre no quadro: as contas e a prensa com o monge embaixo; o monólito com a câmera aberta
  cam: [[0, 'mid', 1.05], [20, 'mid', 0.86], [44, 'mid', 0.9], [92, 'mid', 0.86], [100, 'mid', 0.78], [130, 'mid', 0.6], [160, 'mid', 0.54], [196, 'mid', 0.56],
    [MLT_X_FINAL, 'mid', 0.8], [236, 'mid', 0.86], [MLT_X_LEN, 'mid', 1.0]],
};

// ---------- IA ----------
// arma o palco de longe (laje, poço); com laje pairando sobre o rival, derruba; rival leve no ar: a Queda; antiaéreo com
// a Pena; leve no chão e perto: ergue; na guarda: prensa
function mltAiHook(AI, M, F, O, dist) {
  if (!aiFree(F)) return undefined;
  mltInit(M, O);
  // as próprias lajes e o poço vêm da foto que o núcleo guarda nele (F.mltAiSlabs, F.mltAiWell)
  const R = () => aiRand(AI), w = O.mltPeso, air = O.y < -40, slabs = F.mltAiSlabs || [];
  if (F.meter >= 100 && dist < 240 && R() < 0.05) return IN.SUPER;
  if (w === MLT_LEVE && air && !(O.mltQuedaCD > 0) && !(F.cd.SD > 0) && dist < MLT_SD_REACH && R() < 0.12) return aiPress(AI, F, 'SD');
  if (air && O.vy > -300 && dist < 190 && R() < 0.14) return aiPress(AI, F, 'SU');
  // o rival caiu: tempo de armar o palco (a laje sobe perto dele e fica pairando sobre o levantar)
  if ((O.st === 'down' || O.st === 'getup') && slabs.length < 3 && dist > 90 && dist < 330 && R() < 0.12) return aiPress(AI, F, 'SN');
  const over = slabs.find(L => L[0] === 'paira' && Math.abs(L[1] - O.x) < 70);
  if (over && R() < 0.25) return aiPress(AI, F, !(F.cd.SD > 0) ? 'SD' : 'HD');
  if (dist > 190 && slabs.length < 2 && R() < 0.05) return aiPress(AI, F, 'SN');
  if (dist > 240 && dist < 520 && !F.mltAiWell && R() < 0.015) return aiPress(AI, F, 'SF');
  if (w === MLT_LEVE && !air && dist < 125 && R() < 0.2) return aiPress(AI, F, 'HU');
  if ((O.st === 'block' || O.st === 'blockstun') && dist < 105 && R() < 0.08) return aiPress(AI, F, 'HB');
  if (dist > 130 && dist < 250 && R() < 0.018) return aiPress(AI, F, 'HD');
  if (dist > 260 && dist < MLT_SD_REACH && !(F.cd.SD > 0) && R() < 0.012) return aiPress(AI, F, 'SD');
  if (dist < 130 && (O.st === 'attack') && !(F.cd.SB > 0) && R() < 0.03) return aiPress(AI, F, 'SB');
  return undefined;
}

AI_PLUS.monolito = {
  plan: 'zoner', range: 130, keep: 230,
  poke: ['L1', 'LD', 'K', 'KD', 'LF'], far: ['SN', 'SD', 'SF'], mid: ['SN', 'HD', 'SD', 'HF'], approach: ['HF', 'LF', 'KF'],
  antiAir: ['SU', 'HU', 'LU', 'KU'],
  combos: [['L1', 'L2', 'LC'], ['LF', 'LF2', 'LCF'], ['LD', 'LD2', 'LCD'], ['LU', 'LU2', 'LCU'], ['LB', 'LB2', 'LCB'], ['K', 'K2', 'KC'], ['KF', 'KF2', 'KCF'], ['KD', 'KD2', 'KCD'], ['KU', 'KU2', 'KCU'], ['KB', 'KB2', 'KCB'],
    ['L1', 'L2', 'H'], ['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH'], ['K', 'HF'], ['L1', 'SD'], ['HB']],
  punish: [['L1', 'L2', 'LC'], ['K', 'K2', 'KC'], ['HF'], ['L1', 'L2', 'H'], ['LU', 'LU2', 'LCU'], ['HB']],
  aiHook: mltAiHook,
};
