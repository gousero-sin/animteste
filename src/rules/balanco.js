// The Ocean Dawn · Palco Vivo: Balanço (cenário conves, regra pvvList).
// O convés de um veleiro inclina num ciclo de 9 s: quem está solto no chão escorrega para o lado baixo.
// Cada quique na parede da arena (não num pilar sólido) racha a amurada daquele lado; com ela quebrada, o próximo
// quique ali joga o lutador ao mar (Homem ao Mar): 60 de dano (piso 1) e ele volta caindo, invulnerável até pousar.
// Regra de palco = estado da simulação. Não lê apresentação nem acaso; age igual no slot 0 e no 1.
// Este arquivo também traz os utilitários pvv* que as outras duas regras usam (é o primeiro carregado).
'use strict';

// ---------- utilitários do Palco Vivo (compartilhados por balanco.js, mare.js e arrebentacao.js) ----------
// estados livres no chão: os únicos em que uma regra pode frear ou empurrar o deslocamento (fora `down`)
const PVV_FREE = new Set(['idle', 'walk', 'run', 'dash', 'backdash', 'brake', 'land', 'block']);
// estados em que a regra nunca toca no lutador
const PVV_HANDS_OFF = new Set(['grabbed', 'cine', 'cineVictim']);

function pvvLim() { return ARENA.half - ARENA.wallPad; }
function pvvGroundFree(F) { return F.y >= 0 && PVV_FREE.has(F.st); }
function pvvDown(F) { return F.y >= 0 && F.st === 'down'; }
// desloca F por dx dentro da arena. Com `ox` (o x do outro no começo do `post`), o deslocamento da regra para de
// afastar na distância máxima (ARENA.maxSep): sem isso, resolvePush arrastaria o outro (em golpe, no ar), e a regra
// mexeria em quem ela não pode tocar.
function pvvShift(F, dx, ox) {
  const lim = pvvLim();
  let x = clamp(F.x + dx, -lim, lim);
  if (ox !== undefined) {
    const cap = Math.max(ARENA.maxSep, Math.abs(F.x - ox));
    if (Math.abs(x - ox) > cap) x = ox + sgn(x - ox) * cap;
  }
  F.x = x;
}
// o x dos dois no começo do `post` (para o limite de distância de pvvShift, igual para os dois slots)
function pvvXs(M) { return [M.fighters[0].x, M.fighters[1].x]; }
// dano de regra: pequeno, fixo e com piso de 1 de vida (regra nunca nocauteia). Devolve o que tirou.
function pvvHurt(F, dmg) {
  if (F.hp <= 1) return 0;
  const n = Math.min(dmg, F.hp - 1);
  F.hp -= n;
  return n;
}
// vigia de agarrão e cinemática: quem foi visto agarrado ou como vítima de supremo fica fora do alcance da
// regra até voltar ao chão fora de voo. A regra não anda na cinemática, mas o voo depois do golpe final é
// físico; sem a vigia, um quique ali viraria Homem ao Mar e o supremo daria dano a mais.
function pvvGuardStep(M, S) {
  M.fighters.forEach((F, i) => {
    if (PVV_HANDS_OFF.has(F.st)) S.guard[i] = 1;
    else if (S.guard[i] && F.y >= 0 && F.st !== 'juggle' && F.st !== 'ko') S.guard[i] = 0;
  });
}

// ---------- Balanço ----------
const PVV_LIST = {
  period: 540,   // ciclo inteiro da inclinação, em quadros de luta (9 s)
  walk: 40,      // deslocamento por segundo de quem está solto no chão, na inclinação máxima
  down: 80,      // idem, caído
  rail: 3,       // quiques que cada amurada aguenta
  dmg: 60,       // dano do Homem ao Mar
  cool: 300,     // recarga do Homem ao Mar por lutador
  backX: 300,    // volta em x = lado · 300
  backY: -520,   // caindo de y = −520
  safe: 20,      // quadros de invulnerabilidade depois de pousar
  stun: 30,      // atordoamento da queda (a recuperação no ar só sai depois disso)
};

// inclinação de −1 a 1; positiva desce para +x
function pvvListTilt(t) { return Math.sin(2 * Math.PI * t / PVV_LIST.period); }

function pvvListOverboard(M, S, F, side) {
  const i = F.slot;
  const lost = pvvHurt(F, PVV_LIST.dmg);
  emit(M, 'pvvOverboard', F, { side, dmg: lost });
  F.x = side * PVV_LIST.backX; F.y = PVV_LIST.backY; F.vx = 0; F.vy = 0;
  F.wb = false; F.gb = false; F.wbUsed = true;
  F.comboHits = 0; F.comboDmg = 0; F.juggle = 0; F.mv = null;
  go(F, 'juggle', 'airHit');
  F.stunT = PVV_LIST.stun;
  F.inv = Math.max(F.inv, 2);
  S.cool[i] = PVV_LIST.cool;
  S.ob[i] = 1;
}

// quiques de amurada do quadro, por lutador: só o da parede da arena (o motor o emite sem `pid`); o quique numa
// parede sólida (um pilar de jade no meio do palco, projectile.js) traz `pid`/`ptype` e não é amurada.
function pvvListWallHits(M) {
  const side = [0, 0];
  for (const e of M.events) {
    if (e.type !== 'wallBounce' || e.pid !== undefined || e.ptype !== undefined) continue;
    if (e.slot === 0 || e.slot === 1) side[e.slot] = e.side < 0 ? -1 : 1;
  }
  return side;
}

// o desfecho de cada quique sai da amurada como estava no começo do quadro e anda na ordem dos slots, nunca na
// ordem de M.events: dois quiques no mesmo lado e no mesmo quadro racham os dois (nenhum vai ao mar).
function pvvListBounces(M, S) {
  const side = pvvListWallHits(M);
  const rail0 = [S.rail[0], S.rail[1]];
  for (let i = 0; i < 2; i++) {
    const F = M.fighters[i];
    if (!side[i] || !F || S.guard[i] || F.st !== 'juggle' || F.hp <= 0) continue;
    const k = side[i] < 0 ? 0 : 1;
    if (rail0[k] > 0) {
      if (S.rail[k] === 0) continue;
      S.rail[k]--;
      emit(M, 'pvvRailCrack', F, { side: side[i], rail: S.rail[k] });
      if (S.rail[k] === 0) emit(M, 'pvvRailBreak', F, { side: side[i] });
      continue;
    }
    if (S.cool[i] > 0) continue;
    pvvListOverboard(M, S, F, side[i]);
  }
}

// volta do mar: invulnerável enquanto cai e por `safe` quadros depois de tocar o chão
function pvvListReturn(M, S) {
  M.fighters.forEach((F, i) => {
    if (S.ob[i]) {
      F.inv = Math.max(F.inv, 2);
      if (F.y >= 0) { S.ob[i] = 0; S.safe[i] = PVV_LIST.safe; emit(M, 'pvvBack', F, {}); }
    } else if (S.safe[i] > 0) {
      S.safe[i]--;
      F.inv = Math.max(F.inv, 2);
    }
  });
}

defineStageRule({
  id: 'pvvList',
  name: 'Balanço',
  desc: 'O convés inclina e quem está solto escorrega. Três quiques racham a amurada; depois, o próximo joga ao mar.',

  init() {
    return { t: 0, a: 0, rail: [PVV_LIST.rail, PVV_LIST.rail], cool: [0, 0], ob: [0, 0], safe: [0, 0], guard: [0, 0] };
  },

  post(M, S) {
    const a = pvvListTilt(S.t), xs = pvvXs(M);
    M.fighters.forEach((F, i) => {
      if (S.guard[i] || S.ob[i]) return;
      if (pvvGroundFree(F)) pvvShift(F, PVV_LIST.walk * a * DT, xs[1 - i]);
      else if (pvvDown(F)) pvvShift(F, PVV_LIST.down * a * DT, xs[1 - i]);
    });
  },

  tick(M, S) {
    pvvGuardStep(M, S);
    S.t++;
    S.a = pvvListTilt(S.t);
    const half = PVV_LIST.period / 2;
    if (S.t % half === 0) emit(M, 'pvvTilt', M.fighters[0], { dir: (S.t / half) % 2 === 0 ? 1 : -1, x: 0, y: 0 });
    for (let i = 0; i < 2; i++) if (S.cool[i] > 0) S.cool[i]--;
    pvvListBounces(M, S);
    pvvListReturn(M, S);
  },

  // para a IA: quadros até a próxima virada e o lado seguro (longe da amurada quebrada; 0 = tanto faz)
  aiHint(M, S) {
    const half = PVV_LIST.period / 2;
    const safe = S.rail[0] === 0 && S.rail[1] > 0 ? 1 : S.rail[1] === 0 && S.rail[0] > 0 ? -1 : 0;
    return { wait: half - (S.t % half), safe };
  },
});
