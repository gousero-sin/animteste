// Perseguida — o GERENTE (PROJ.psgMestre) e o pulso do Convite; o cadastro em CHAR_DEFS na última linha.
//
// O GERENTE: UM por partida, entidade sem corpo no molde do Yǒng (sólida, em x = 1e6, dono = o rival da primeira
// feiticeira, no começo da lista de projéteis). Anda em projStep, depois dos dois slots e antes de qualquer beijo:
//  (1) a duração conjunta das pétalas de cada feiticeira (só quadros vivos: projStep não roda no impacto, no super flash
//      nem na cena do supremo); a renovação do beijo ou do combo vem depois, no mesmo quadro, e deixa 240;
//  (2) o pulso: avalia as condições das duas feiticeiras ANTES de aplicar (espelho: as duas pagas no mesmo quadro trocam
//      o pulso e cada uma traz o rival metade do caminho, sem atravessar), e só então aplica pelo applyContact com P nulo
//      (corpo a corpo: guarda, aparo, armadura e absorção valem como num golpe; a aproximação vem no onHit, depois do
//      doHit). O alvo precisa estar à frente (empate: a face), a no máximo 360 u entre as raízes, no chão, fora de
//      juggle e de qualquer estado de ar, e sem invulnerabilidade. Sem alvo válido nos 2 quadros ativos, o pulso se perde.
// O aviso sem som (a seta do pé do alvo até ela e o aro de 360 u enchendo no preparo) é o desenho do gerente,
// fx/perseguida-extra.js.
'use strict';

const PSG_OFF = 1e6, PSG_FAR = -9000;

// por que o pulso de F não pode alcançar O agora ('' = pode)
function psgPulseWhy(F, O) {
  const dx = O.x - F.x;
  if (psgSide(dx, F.face) !== F.face) return 'behind';
  if (Math.abs(dx) > PSG_PULSE_R) return 'far';
  if (O.y < -2 || PSG_AIR_ST.has(O.st)) return 'air';
  if (isInvulnerable(O)) return 'inv';
  return '';
}
// a feiticeira está na janela ativa do pulso que ela pagou, e ele ainda não saiu
function psgPulseLive(F) {
  return psgIs(F) && !!F.psgActs && F.st === 'attack' && F.mv === 'SD~P' && F.psgPulseAt === F.mvAt && F.psgPulseDone !== F.mvAt &&
    F.mf >= PSG_PREP && F.mf < PSG_PREP + PSG_PULSE_A;
}
function psgPulseApply(M, F, O, why, both) {
  const d = Math.abs(O.x - F.x);
  if (why) {
    // o último quadro ativo sem alvo: o pulso se perde (a tentativa já foi paga no começo)
    if (F.mf === PSG_PREP + PSG_PULSE_A - 1) {
      F.psgPulseDone = F.mvAt;
      emit(M, 'psgPulse', F, { r: 'miss', why, d, mf: F.mf, target: O.slot, px: F.x + F.face * PSG_PULSE_R, py: F.y - 60 });
    }
    return;
  }
  F.psgPulseDone = F.mvAt;
  F.psgShare = both ? 0.5 : 1;
  const r = applyContact(M, F, O, PSG_PULSE_HIT, [O.x, O.y - 100], null);
  F.psgShare = 1;
  emit(M, 'psgPulse', F, { r, d, mf: F.mf, target: O.slot, px: O.x, py: O.y - 100 });
}
function psgPulses(M) {
  const [A, B] = M.fighters;
  const la = psgPulseLive(A), lb = psgPulseLive(B);
  if (!la && !lb) return;
  const wa = la ? psgPulseWhy(A, B) : 'x', wb = lb ? psgPulseWhy(B, A) : 'x';
  const both = la && lb && !wa && !wb;
  if (la) psgPulseApply(M, A, B, wa, both);
  if (lb) psgPulseApply(M, B, A, wb, both);
}

PROJ.psgMestre = {
  life: 1e9, hits: 1, solid: true, noClash: true, noReflect: true,
  hit: { dmg: 1, stun: 1, kb: [0, 0] },
  init(M, P) { P.x = PSG_OFF; P.y = PSG_FAR; P.t = 1000; },
  active() { return false; },
  box: () => [PSG_OFF, PSG_FAR, 1, 1],
  step(M, P) {
    P.x = PSG_OFF; P.y = PSG_FAR; P.t = 1000;
    for (const F of M.fighters) if (psgIs(F)) { psgInit(M, F); psgTickCharge(M, F); }
    psgPulses(M);
  },
};
// um gerente por partida, no começo da lista: a duração anda antes de qualquer beijo
function psgEnsureMestre(M, F, O) {
  for (const P of M.projectiles) if (!P.dead && P.type === 'psgMestre') return;
  const P = spawnProjectile(M, F, O, 'psgMestre', {});
  P.owner = 1 - F.slot; P.x = PSG_OFF; P.y = PSG_FAR; P.vx = 0; P.vy = 0;
  M.projectiles.splice(M.projectiles.indexOf(P), 1); M.projectiles.unshift(P);
}

// ---------- cadastro ----------
CHAR_DEFS.perseguida = PSG_DEF;
