// O que cada cenário traz com o Palco Vivo ligado, para a escolha de arena e a tela de versus. Só leitura e só
// apresentação: monta a lista a partir dos registros da simulação (fichas do Bastidor, elementos fixos novos, cordas,
// obstáculos e paredes, plataformas, itens novos, eventos e clima). Um cenário que ganhe zona nova em qualquer um
// desses registros aparece aqui sem mexer neste arquivo; só o nome bonito de um tipo novo precisa entrar em DIN_NOME.
'use strict';

// categorias, na ordem em que aparecem: selo, nome e cor da tinta
const DIN_CATS = [
  { id: 'elem', glyph: '機', name: 'Elementos', color: '#b3261e' },
  { id: 'mov', glyph: '繩', name: 'Movimento', color: '#2f6b5a' },
  { id: 'obs', glyph: '壁', name: 'Obstáculos', color: '#4a4137' },
  { id: 'item', glyph: '器', name: 'Itens', color: '#a87a24' },
  { id: 'ceu', glyph: '天', name: 'Clima e eventos', color: '#3b5f86' },
];
const DIN_CAT = Object.fromEntries(DIN_CATS.map(c => [c.id, c]));

// nome por tipo (e por visual, quando o mesmo tipo tem caras diferentes)
const DIN_NOME = {
  // elementos fixos antigos (fixos.js), pelo tipo ou pelo nome da zona do Bastidor
  lustre: 'Peso que cai', sino: 'Sino que cai', candelabro: 'Candelabro que cai', 'lustre-cristal': 'Lustre que cai', braseiro: 'Braseiro que cai',
  barril: 'Barril explosivo', 'barril-polvora': 'Barril de pólvora', 'barril-oleo': 'Barril de óleo', botijao: 'Botijão',
  geiser: 'Gêiser', 'geiser-lava': 'Gêiser de lava', 'geiser-agua': 'Gêiser d’água', 'jato-plasma': 'Jato de plasma', fenda: 'Fenda que irrompe', 'jato-gas': 'Jato de gás',
  fogareiro: 'Fogareiro', oleo: 'Óleo no chão', poca: 'Poças', telhasSoltas: 'Telhas soltas', varal: 'Varal de lanternas', gongo: 'Gongo',
  vapor: 'Vapor', cadinho: 'Cadinho', barraca: 'Barraca de itens', mastro: 'Mastro de itens', colmo: 'Colmo de itens',
  // elementos fixos novos (fixos-novos.js)
  raio: 'Para-raios', vento: 'Vento', canhao: 'Canhão', portal: 'Portal', espelho: 'Espelho', cristal: 'Cristal refletor',
  areia: 'Areia movediça', gravidade: 'Gravidade baixa', gelo: 'Gelo', esteira: 'Esteira', alavanca: 'Alavanca', comporta: 'Comporta',
  // cordas (cordas.js)
  corda: 'Corda', cordame: 'Cordame', cipo: 'Cipó', corrente: 'Corrente', 'corda-abismo': 'Corda que rompe', tirolesa: 'Tirolesa',
  pendulo: 'Pêndulo', ancora: 'Âncora pendular', gancho: 'Gancho pendular', 'pendulo:sino': 'Sino pendular',
  // plataformas (plataformas.js)
  mao: 'Plataforma', beirada: 'Beirada',
  // obstáculos e paredes (obstaculos.js)
  barricada: 'Barricada', coluna: 'Coluna', obelisco: 'Obelisco', muro: 'Muro baixo', 'rocha-baixa': 'Rocha baixa',
  elastica: 'Parede elástica', papel: 'Parede de papel', perigosa: 'Parede perigosa', ringout: 'Queda para fora',
  // eventos e clima (itens-novos.js)
  caixa: 'Caixa do mastro', janela: 'Item pela janela', plateia: 'Vendedores',
  chuva: 'Chuva forte', neve: 'Neve funda', escuro: 'Lampião que apaga',
};

function dinNome(...keys) {
  for (const k of keys) if (k && DIN_NOME[k]) return DIN_NOME[k];
  return keys.find(Boolean) || '?';
}

// lista do cenário: [{ cat, label }], sem repetir o mesmo rótulo; cache por id (os registros só mudam no carregamento)
const DIN_CACHE = {};
function stageDinamicas(id) {
  if (DIN_CACHE[id]) return DIN_CACHE[id];
  const out = [], seen = new Set();
  const add = (cat, label) => { const k = cat + '|' + label; if (!seen.has(k)) { seen.add(k); out.push({ cat, label }); } };
  // fichas do Bastidor (elementos fixos antigos, perigos e água)
  const P = typeof palcoOf === 'function' ? palcoOf(id) : null;
  for (const z of (P && P.zones) || []) {
    if (z.kind === 'ledge') continue; // plataformas: vêm do registro delas
    const t = typeof fixTypeOf === 'function' ? fixTypeOf(z) : z.type;
    add('elem', dinNome(z.look, z.name, t));
  }
  // elementos fixos novos
  const FXN = typeof FXN_ZONES !== 'undefined' ? FXN_ZONES : null;
  for (const z of (FXN && FXN[id]) || []) add('elem', z.type === 'espelho' ? dinNome(z.look === 'cristal' ? 'cristal' : 'espelho') : dinNome(z.type));
  // cordas, tirolesa e pêndulos
  const CRD = typeof CRD_ZONES !== 'undefined' ? CRD_ZONES : null;
  for (const z of (CRD && CRD[id]) || []) {
    if (z.type === 'tirolesa') add('mov', dinNome('tirolesa'));
    else if (z.type === 'pendulo') add('mov', dinNome(z.look === 'sino' ? 'pendulo:sino' : z.look, 'pendulo'));
    else add('mov', dinNome(z.look, 'corda'));
  }
  // plataformas e a beirada delas
  const PLT = typeof PLT_ZONES !== 'undefined' ? PLT_ZONES : null;
  for (const z of (PLT && PLT[id]) || []) { add('mov', dinNome(z.type)); add('mov', dinNome('beirada')); }
  // obstáculos e paredes da arena
  const OBS = typeof OBS_ZONES !== 'undefined' ? OBS_ZONES : null;
  for (const z of (OBS && OBS[id]) || []) add('obs', dinNome(z.look === 'obelisco' || z.look === 'rocha-baixa' ? z.look : null, z.type));
  const W = typeof obsWallsOf === 'function' ? obsWallsOf(id) : {};
  for (const k of ['left', 'right']) if (W[k]) add('obs', dinNome(W[k].kind));
  // itens: o catálogo do cenário (um rótulo só) e cada item novo pelo nome
  const old = typeof STAGE_PROPS !== 'undefined' ? STAGE_PROPS[id] : null;
  if (old && old.length) add('item', `${old.length} itens do cenário`);
  for (const p of (typeof itnPropsOf === 'function' ? itnPropsOf(id) : [])) add('item', p.name);
  // eventos de item e clima
  const IP = typeof itnPalcoOf === 'function' ? itnPalcoOf(id) : null;
  if (IP && IP.evento) add('ceu', dinNome(IP.evento.type));
  if (IP && IP.clima) add('ceu', dinNome(IP.clima.type));
  DIN_CACHE[id] = out;
  return out;
}

// contagem por categoria, na ordem de DIN_CATS (só as que existem no cenário)
function stageDinCount(id) {
  const list = stageDinamicas(id);
  return DIN_CATS.map(c => ({ cat: c, n: list.filter(e => e.cat === c.id).length })).filter(e => e.n > 0);
}

// ---------- desenho ----------
const StageDin = {
  // selo pequeno da categoria (quadrado de tinta com o ideograma em papel)
  seal(ctx, cat, x, y, s, alpha = 1) {
    ctx.save();
    ctx.globalAlpha *= alpha;
    ctx.fillStyle = cat.color; ctx.fillRect(x, y, s, s);
    NEO.text(ctx, cat.glyph, x + s / 2, y + s * 0.54, s * 0.72, NEO.C.paperHi, { fam: 'brush', align: 'center' });
    ctx.restore();
  },

  // carta escolhida (paisagem): coluna "NO PALCO" no canto direito da pintura, agrupada por categoria
  panel(ctx, R, id, on, U) {
    const list = stageDinamicas(id);
    if (!list.length) return;
    const N = NEO.C, fs = Math.max(11, Math.min(R.h * 0.034, 15 * U)), row = fs * 1.62, pad = fs * 0.6, s = fs * 1.2;
    const groups = DIN_CATS.map(c => ({ c, items: list.filter(e => e.cat === c.id) })).filter(g => g.items.length);
    // cabe quantas linhas? cada grupo tem um título e as linhas dele; o resto vira "+N"
    const head = fs * 1.9, maxH = R.h * 0.78;
    let lines = 0, budget = Math.floor((maxH - head - pad) / row);
    const shown = groups.map(g => {
      const room = Math.max(0, budget - lines - 1);
      const take = Math.min(g.items.length, room);
      lines += take ? take + 1 : 0;
      return { ...g, take };
    });
    ctx.font = NEO.font('body', '600', fs);
    let w = NEO.measure(ctx, 'NO PALCO VIVO', fs * 0.86, 'cond', '800', 0.14) + pad * 2;
    for (const g of shown) for (const e of g.items.slice(0, g.take)) w = Math.max(w, NEO.measure(ctx, e.label, fs, 'body', '600') + s + pad * 3);
    w = Math.min(w, R.w * 0.42);
    const h = head + lines * row + pad, x = R.x + R.w - w - pad, y = R.y + pad;
    ctx.save();
    ctx.fillStyle = on ? 'rgba(245,238,221,0.93)' : 'rgba(236,227,207,0.86)';
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = 'rgba(21,18,15,0.55)'; ctx.lineWidth = Math.max(1, 1.2 * U); ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
    NEO.text(ctx, on ? 'NO PALCO VIVO' : 'PALCO VIVO DESLIGADO', x + pad, y + head * 0.52, fs * 0.86, on ? N.cinnabar : N.inkSoft, { fam: 'cond', weight: '800', track: 0.14, maxW: w - pad * 2 });
    let cy = y + head;
    const a = on ? 1 : 0.42;
    for (const g of shown) {
      if (!g.take) continue;
      this.seal(ctx, g.c, x + pad, cy + (row - s) / 2, s, a);
      const more = g.items.length - g.take;
      NEO.text(ctx, g.c.name.toUpperCase() + (more > 0 ? ` +${more}` : ''), x + pad * 2 + s, cy + row * 0.54, fs * 0.8, on ? g.c.color : N.inkSoft, { fam: 'cond', weight: '800', track: 0.1, maxW: w - s - pad * 3 });
      cy += row;
      for (const e of g.items.slice(0, g.take)) {
        ctx.globalAlpha = a;
        ctx.fillStyle = g.c.color; ctx.fillRect(x + pad + s * 0.42, cy + row * 0.25, Math.max(1.5, 2 * U), row * 0.5);
        NEO.text(ctx, e.label, x + pad * 2 + s, cy + row * 0.54, fs, N.ink2, { fam: 'body', weight: '600', maxW: w - s - pad * 3 });
        ctx.globalAlpha = 1;
        cy += row;
      }
    }
    ctx.restore();
  },

  // cartas laterais e retrato: só os selos com o número de cada categoria, no canto de cima à direita
  badges(ctx, R, id, on, U, big) {
    const cnt = stageDinCount(id);
    if (!cnt.length) return;
    const s = big ? Math.max(16, 20 * U) : Math.max(13, 16 * U), gap = s * 0.22, nw = s * 0.95;
    let x = R.x + R.w - (cnt.length * (s + nw + gap)) - gap * 2;
    const y = R.y + gap * 2;
    ctx.save();
    ctx.fillStyle = 'rgba(245,238,221,0.88)';
    ctx.fillRect(x - gap, y - gap, cnt.length * (s + nw + gap) + gap, s + gap * 2);
    for (const { cat, n } of cnt) {
      this.seal(ctx, cat, x, y, s, on ? 1 : 0.45);
      NEO.text(ctx, String(n), x + s + nw * 0.45, y + s * 0.56, s * 0.72, on ? NEO.C.ink : NEO.C.inkSoft, { fam: 'cond', weight: '800', align: 'center' });
      x += s + nw + gap;
    }
    ctx.restore();
  },

  // retrato: faixa embaixo das cartas; os nomes correm em linhas, cada um com a marca da cor da categoria
  strip(ctx, x, y, w, maxH, id, on, U) {
    const list = stageDinamicas(id);
    if (!list.length || maxH < 40 * U) return;
    const N = NEO.C, fs = 11 * U, row = fs * 1.7, pad = fs * 0.8, head = fs * 1.9, mark = fs * 0.5, gap = fs * 0.9;
    // posições em fluxo: quebra a linha quando o próximo nome não cabe
    const pos = [];
    let cx = x + pad, line = 0;
    for (const e of list) {
      const tw = mark + fs * 0.4 + NEO.measure(ctx, e.label, fs, 'body', '600');
      if (cx + tw > x + w - pad && cx > x + pad) { line++; cx = x + pad; }
      pos.push({ e, x: cx, line });
      cx += tw + gap;
    }
    const lines = Math.min(line + 1, Math.floor((maxH - head - pad * 0.5) / row));
    if (lines <= 0) return;
    const h = head + lines * row + pad * 0.5;
    ctx.save();
    ctx.fillStyle = on ? 'rgba(245,238,221,0.93)' : 'rgba(236,227,207,0.86)'; ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = 'rgba(21,18,15,0.5)'; ctx.lineWidth = Math.max(1, 1.2 * U); ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
    NEO.text(ctx, on ? 'NO PALCO VIVO' : 'PALCO VIVO DESLIGADO', x + pad, y + head * 0.55, fs * 0.95, on ? N.cinnabar : N.inkSoft, { fam: 'cond', weight: '800', track: 0.14 });
    // selos das categorias no canto direito do título
    let sx = x + w - pad;
    for (const c of DIN_CATS.slice().reverse()) if (list.some(e => e.cat === c.id)) { sx -= fs * 1.3; this.seal(ctx, c, sx, y + head * 0.55 - fs * 0.6, fs * 1.2, on ? 1 : 0.45); sx -= fs * 0.25; }
    const hidden = pos.filter(p => p.line >= lines).length;
    for (const p of pos) {
      if (p.line >= lines) continue;
      const cy = y + head + p.line * row + row / 2, cat = DIN_CAT[p.e.cat];
      ctx.globalAlpha = on ? 1 : 0.45;
      ctx.fillStyle = cat.color; ctx.fillRect(p.x, cy - mark / 2, mark, mark);
      ctx.globalAlpha = 1;
      NEO.text(ctx, p.e.label, p.x + mark + fs * 0.4, cy + fs * 0.05, fs, on ? N.ink2 : N.inkSoft, { fam: 'body', weight: '600' });
    }
    if (hidden) NEO.text(ctx, `+${hidden}`, x + w - pad, y + h - row / 2, fs, N.inkSoft, { fam: 'cond', weight: '800', align: 'right' });
    ctx.restore();
  },

  // linha curta para a tela de versus: os primeiros nomes, separados por ponto
  summary(id, max = 4) {
    const list = stageDinamicas(id).filter(e => e.cat !== 'item');
    if (!list.length) return '';
    const head = list.slice(0, max).map(e => e.label);
    return head.join(' · ') + (list.length > max ? ` · +${list.length - max}` : '');
  },
};
