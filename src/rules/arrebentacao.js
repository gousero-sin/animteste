// The Ocean Dawn · Palco Vivo: Arrebentação (cenário quebramar, regra pvvBreak).
// Do lado do mar (x = −1000) vem uma onda a cada 14 s, a primeira aos 10 s de luta. Dois segundos antes a
// água recua (aviso). A frente da onda corre o palco até a terra (x = 1000): quem está no chão leva 22 de dano
// (piso 1), fica atordoado e é empurrado para a terra; quem defende só é empurrado; quem está no ar, caído,
// invulnerável, agarrado ou no meio de um combo (atordoado, no ar de malabarismo, congelado) passa ileso.
// Golpe com armadura ativa não é interrompido: só o dano entra; golpe sem armadura é tirado como um acerto (a exceção
// de `attack` da §2.1 do plano: a onda é um evento com aviso, como levar um golpe; ela não muda o golpe em si).
// O empurrão segue só enquanto o lutador fica no que a onda o deixou: no atordoamento dela (quem levou) ou defendendo,
// solto no chão ou caído (quem defendeu). Se ele atacar, pular, sair do chão ou levar outro acerto, o empurrão acaba.
// Regra de palco = estado da simulação. Usa os utilitários pvv* de src/rules/balanco.js.
'use strict';

const PVV_BREAK = {
  first: 600,      // primeira onda (quadros de luta)
  every: 840,      // depois, a cada 14 s
  warn: 120,       // aviso 2 s antes
  from: -1000,     // lado do mar
  to: 1000,        // lado da terra
  speed: 2600,     // velocidade da frente, por segundo
  air: -40,        // acima disso (y menor) a onda passa por baixo
  dmg: 22,
  stun: 16,
  push: 420, pushT: 14,     // empurrão de quem leva a onda
  bpush: 120, bpushT: 8,    // empurrão de quem defende
};
// no meio de um combo ou numa punição: a onda não mexe (não quebra combos de ninguém)
const PVV_BREAK_SKIP = new Set(['hitstun', 'juggle', 'frozen', 'thaw', 'gbreak', 'parried', 'grabbed', 'cine', 'cineVictim']);

// kind 1 = levou a onda, 2 = defendeu; `ch` guarda os acertos de combo do momento (outro acerto encerra o empurrão)
function pvvBreakPush(S, F, kind, total, n) {
  const i = F.slot;
  S.push[i] = n; S.pv[i] = total / n; S.kind[i] = kind; S.ch[i] = F.comboHits;
}
// o empurrão ainda vale neste quadro? (§2.1: só no chão, só no que a onda causou, nunca em golpe, pulo ou combo alheio)
function pvvBreakHolds(S, F) {
  const i = F.slot;
  if (S.guard[i] || F.y < 0 || F.comboHits !== S.ch[i]) return false;
  if (S.kind[i] === 1) return F.st === 'hitstun';
  return pvvGroundFree(F) || pvvDown(F) || F.st === 'blockstun';
}

// a frente passou pelo lutador F: o que acontece com ele
function pvvBreakReach(M, S, F) {
  const i = F.slot;
  S.hit[i] = 1;
  if (S.guard[i] || F.y < PVV_BREAK.air || PVV_BREAK_SKIP.has(F.st) || isInvulnerable(F)) return;
  if (isBlocking(F)) {
    pvvBreakPush(S, F, 2, PVV_BREAK.bpush, PVV_BREAK.bpushT);
    emit(M, 'pvvBreakHit', F, { dmg: 0, block: true });
    return;
  }
  const dmg = pvvHurt(F, PVV_BREAK.dmg);
  if (F.st === 'attack' && F.armorT) {
    emit(M, 'pvvBreakHit', F, { dmg, armor: true });
    return;
  }
  F.mv = null; F.vx = 0; F.stunT = PVV_BREAK.stun;
  go(F, 'hitstun', 'hitMid');
  pvvBreakPush(S, F, 1, PVV_BREAK.push, PVV_BREAK.pushT);
  emit(M, 'pvvBreakHit', F, { dmg });
}

defineStageRule({
  id: 'pvvBreak',
  name: 'Arrebentação',
  desc: 'A cada 14 s uma onda varre o paredão do mar para a terra. Pule ou defenda quando a água recuar.',

  init() {
    return { t: 0, next: PVV_BREAK.first, front: null, hit: [0, 0], push: [0, 0], pv: [0, 0], kind: [0, 0], ch: [0, 0], guard: [0, 0], n: 0 };
  },

  // o empurrão da onda (para o lado da terra), um pedaço por quadro; acaba de vez se o lutador sai do que a onda causou
  post(M, S) {
    const xs = pvvXs(M);
    M.fighters.forEach((F, i) => {
      if (S.push[i] <= 0) return;
      if (!pvvBreakHolds(S, F)) { S.push[i] = 0; return; }
      S.push[i]--;
      pvvShift(F, S.pv[i], xs[1 - i]);
    });
  },

  tick(M, S) {
    pvvGuardStep(M, S);
    S.t++;
    if (S.t === S.next - PVV_BREAK.warn) emit(M, 'pvvBreakWarn', M.fighters[0], { x: PVV_BREAK.from, y: 0, at: S.next });
    if (S.t === S.next) {
      S.front = PVV_BREAK.from; S.hit[0] = 0; S.hit[1] = 0; S.n++;
      S.next += PVV_BREAK.every;
      emit(M, 'pvvBreak', M.fighters[0], { x: PVV_BREAK.from, y: 0, n: S.n });
    }
    if (S.front === null) return;
    S.front = Math.min(PVV_BREAK.to, S.front + PVV_BREAK.speed * DT);
    for (const F of M.fighters) if (!S.hit[F.slot] && F.x < S.front) pvvBreakReach(M, S, F);
    if (S.front >= PVV_BREAK.to) S.front = null;
  },

  // para a IA: quadros até a próxima onda (0 = ela está passando) e o que evita
  aiHint(M, S) {
    return { wait: S.front !== null ? 0 : S.next - S.t, safe: 'block' };
  },
});
