// The Ocean Dawn · Palco Vivo: Maré (cenário recife, regra pvvTide).
// A maré sobe com o relógio do round e fica cheia aos 70 s. As pontas do banco de areia enchem primeiro;
// o centro só depois de 24 s. Na água, andar, correr e dar dash rendem menos, e o corpo caído desliza menos.
// A água do palco não é a da Iara: não entra nas 100 unidades dela e, para andar, vale o maior efeito entre
// a poça dela e a Maré, nunca a soma.
// Regra de palco = estado da simulação. Usa os utilitários pvv* de src/rules/balanco.js.
'use strict';

const PVV_TIDE = {
  full: 4200,      // quadros de relógio até a maré cheia (70 s)
  training: 0.5,   // no treino o relógio não anda: nível fixo
  rise: 1.3,       // d(x) = clamp(rise · level − bank · (1 − |x| / half), 0, 1)
  bank: 0.45,
  half: 1000,
  walk: 0.2,       // andar e correr perdem 20% · d
  dash: 0.15,      // dash e dash para trás perdem 15% · d
  down: 0.4,       // corpo caído desliza 40% · d menos
  marks: 4,        // avisos em 0,25, 0,5, 0,75 e 1
};

// fundura da água no ponto x (0 a 1)
function pvvTideDepth(level, x) {
  return clamp(PVV_TIDE.rise * level - PVV_TIDE.bank * (1 - Math.abs(x) / PVV_TIDE.half), 0, 1);
}
function pvvTideLevel(M) {
  return M.training ? PVV_TIDE.training : clamp((ROUND_TIME - M.timer) / PVV_TIDE.full, 0, 1);
}

// quanto do deslocamento do quadro a água devolve (0 = nada)
function pvvTideDrag(F, d) {
  if (F.st === 'walk' || F.st === 'run') {
    // a Iara (ou outra lentidão de caminhada) já pode estar valendo em F.moveK: a regra só freia a diferença
    const k = 1 - PVV_TIDE.walk * d, mk = F.moveK > 0 ? F.moveK : 1;
    return k < mk ? 1 - k / mk : 0;
  }
  if (F.st === 'dash' || F.st === 'backdash') return PVV_TIDE.dash * d;
  if (F.st === 'down') return PVV_TIDE.down * d;
  return 0;
}

defineStageRule({
  id: 'pvvTide',
  name: 'Maré',
  desc: 'A maré sobe durante o round: as pontas enchem primeiro e a água segura quem anda, corre ou cai.',
  depth: pvvTideDepth,

  init(M) {
    return { level: pvvTideLevel(M), mark: 0, guard: [0, 0] };
  },

  post(M, S, x0, x1) {
    M.fighters.forEach((F, i) => {
      if (S.guard[i] || F.y < 0) return;
      const dx = F.x - (i === 0 ? x0 : x1);
      if (!dx) return;
      const d = pvvTideDepth(S.level, F.x);
      const drag = d > 0 ? pvvTideDrag(F, d) : 0;
      if (drag > 0) pvvShift(F, -dx * drag);
    });
  },

  tick(M, S) {
    pvvGuardStep(M, S);
    S.level = pvvTideLevel(M);
    while (S.mark < PVV_TIDE.marks && S.level >= (S.mark + 1) / PVV_TIDE.marks) {
      S.mark++;
      emit(M, 'pvvTideMark', M.fighters[0], { mark: S.mark, level: S.mark / PVV_TIDE.marks, x: 0, y: 0 });
    }
  },

  // para a IA: quadros até o próximo aviso e o lado seguro (0 = o banco de areia do centro)
  aiHint(M, S) {
    if (M.training || S.mark >= PVV_TIDE.marks) return { wait: Infinity, safe: 0 };
    const at = (S.mark + 1) / PVV_TIDE.marks * PVV_TIDE.full;
    return { wait: Math.max(0, Math.ceil(at - (ROUND_TIME - M.timer))), safe: 0 };
  },
});
