// Bento, o Barqueiro das Duas Margens (id bento, prefixo bnt) · Travessia · motor 5.0 — as versões de Cabo e o cadastro.
// Os 43 golpes que não são remada, SD nem supremo ganham aqui a versão oculta `<id>~C`: os mesmos tempos, acertos,
// caixas, cancelamentos e sequência; só o remo do desenho muda de pegada (o anel à frente, a pá atrás). A inversão é a
// conta da pegada (fighters/bento.js, bntGripVals) aplicada chave a chave nos valores resolvidos da animação: as mãos
// ficam onde estavam, por isso as caixas (corpo e mãos) saem idênticas. Nas poses em que uma ponta toca o chão, a
// versão de Cabo troca as pontas do remo no mesmo lugar (o anel fica plantado). Nada aqui altera o golpe original: o
// objeto compartilhado continua sem marca de variante (bntAfterState só troca o F.mv do lutador).
'use strict';

// a animação de um golpe na pegada de Cabo: sa − 180 e as duas pegas refletidas, com os valores que a compilação vai
// ter em cada chave (canais não citados herdam a chave anterior; ângulos de pose nomeada pelo caminho curto)
function bntCaboAnim(keys, lib) {
  const r0 = lib.ready, cur = { sa: r0.sa, sg: r0.sg, sb: r0.sb };
  return keys.map(k => {
    const [f, spec0, e] = k;
    const spec = typeof spec0 === 'string' ? { p: spec0 } : spec0;
    const { v, own } = resolvePose(spec, lib);
    const sa = v[PX.sa], sg = v[PX.sg], sb = v[PX.sb];
    if (!Number.isNaN(sa)) cur.sa = own[PX.sa] ? sa : unwrapNear(sa, cur.sa);
    if (!Number.isNaN(sg)) cur.sg = sg;
    // a mão de trás solta (sb < 0): a compilação guarda a pega de antes; aqui ela vai explícita com o peso zerado
    const free = Number.isNaN(sb) && v[PX.sbw] === 0;
    if (!Number.isNaN(sb)) cur.sb = sb;
    const names = spec.p ? [].concat(spec.p) : [];
    const sum = names.some(n => BNT_PLANTED.has(n)) && !own[PX.sa] && !own[PX.sg] ? BNT_SUM_ENDS : BNT_SUM;
    const out = Object.assign({}, spec, { sa: cur.sa - 180, sg: sum - cur.sg, sb: sum - cur.sb });
    if (free) out.sbw = 0;
    return e === undefined ? [f, out] : [f, out, e];
  });
}

// gera `<id>~C` para cada golpe visível que não tem versão própria (as remadas e o SD têm; o supremo não tem)
function bntGenCabo() {
  const defs = MOVES.bento, lib = BNT_DEF.poses;
  for (const id of Object.keys(defs)) {
    const d = defs[id];
    if (id.includes('~') || d.hidden || d.bntRow || id === 'SD' || id === 'X' || defs[id + '~C']) continue;
    const tier = d.tier !== undefined ? d.tier : moveTier(id, d);
    const q = Object.assign({}, d, {
      name: `${d.name} (Cabo)`, hidden: true, bntGrip: 1, bntBase: id, tier,
      tierCancel: d.tierCancel !== undefined ? d.tierCancel : tier >= 1 && tier <= 3,
      anim: bntCaboAnim(d.anim, lib),
    });
    delete q.desc;
    // a sequência é a do original (a mesma entrada da etapa 1 sai a etapa 2; o lutador troca pela versão de Cabo)
    const chain = d.chain || (STRING_NEXT[id] && defs[STRING_NEXT[id]] ? { [id]: STRING_NEXT[id] } : null);
    if (chain) q.chain = chain;
    if (d.cancel) q.cancel = d.cancel.slice();
    defs[id + '~C'] = q;
  }
}
bntGenCabo();

// ---------- o rótulo do HUD (lido também na simulação: texto puro, sem desenho) ----------
// PÁ ou CABO; numa remada ou no giro do SD, antes da troca, a próxima ponta aparece depois da seta (o golpe em curso
// continua na versão de partida: a seta só avisa o que vem)
const BNT_HUD_NAME = ['PÁ', 'CABO'], BNT_HUD_COLOR = ['#f0c98f', '#a9d3de'];
function bntHudLabel(M, F) {
  const tip = bntTipOf(F, M);
  if (F && F.st === 'attack' && F.mv && F.bntSwapAt !== F.mvAt) {
    const mv = charOf(F).moves[F.mv], id = bntBaseId(F.mv);
    const pending = mv && ((mv.bntRow && F.mf < mv.s) || (id === 'SD' && F.mf < BNT_SD_FLIP));
    if (pending) return { text: `${BNT_HUD_NAME[tip]} › ${BNT_HUD_NAME[1 - tip]}`, color: BNT_HUD_COLOR[1 - tip] };
  }
  return { text: BNT_HUD_NAME[tip], color: BNT_HUD_COLOR[tip] };
}
BNT_DEF.look.hudLabel = bntHudLabel;

CHAR_DEFS.bento = BNT_DEF;
