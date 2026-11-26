// The Cosmos Upgrade — capturas da integração: o rótulo no título, os cinco cartões na seleção (com o selo 4.5), os dois
// cenários no carrossel (com a música de cada um), os dez cruzamentos entre os cinco e cada novo nos dois cenários novos.
// node tools/shot.mjs cosmosSelecao out/cosmos/final/selecao.png --cols 3   (também com --portrait)
const NEW = ['holy', 'pulsar', 'nauta', 'astra', 'peri'];
const HOME = { holy: 'acrecao', pulsar: 'acrecao', nauta: 'lunar', astra: 'lunar', peri: 'acrecao' };
const PAIRS = [];
for (let i = 0; i < NEW.length; i++) for (let j = i + 1; j < NEW.length; j++) PAIRS.push([NEW[i], NEW[j]]);

export default {
  // título com o rótulo da atualização e a seleção com o elenco inteiro (39 cartões e o aleatório)
  cosmosTitulo: `
    GAME.screen('title'); GAME.frames(40); shot('título: THE COSMOS UPGRADE');
    GAME.screen('select', { mode: 'cpu' }); GAME.frames(90);
    SelectScreen.cursor[0] = ROSTER_ORDER.length; GAME.frames(60); shot('seleção: aleatório (' + ROSTER_ORDER.length + ' mestres)');
  `,
  // os cinco cartões, um por vez, com a prévia do lutador e o selo do motor
  cosmosSelecao: `
    GAME.screen('select', { mode: 'cpu' }); GAME.frames(90);
    for (const id of ${JSON.stringify(NEW)}) {
      SelectScreen.cursor[0] = ROSTER_ORDER.indexOf(id); GAME.frames(150);
      shot('seleção: ' + CHARS[id].name + ' · motor ' + CHARS[id].engine);
    }
    SelectScreen.cursor[0] = ROSTER_ORDER.length; GAME.frames(60); shot('seleção: aleatório');
  `,
  // o painel da seleção mostra só 3 linhas da descrição: mede, com a fonte real, quantas linhas cada uma ocupa
  cosmosDesc: `
    GAME.screen('select', { mode: 'cpu' }); GAME.frames(90);
    const wrap = UI.wrap;
    for (const id of ${JSON.stringify(NEW)}) {
      let n = -1;
      UI.wrap = function (ctx, str, maxW) { const L = wrap.call(this, ctx, str, maxW); if (str === CHARS[id].desc) n = L.length; return L; };
      SelectScreen.cursor[0] = ROSTER_ORDER.indexOf(id); GAME.frames(30); GAME.render(1);
      UI.wrap = wrap;
      shot(CHARS[id].short + ': descrição em ' + n + ' linha' + (n === 1 ? '' : 's') + (n > 3 ? ' (CORTADA)' : ' (inteira)'));
    }
  `,
  // fim de round com a Nauta à deriva: o oponente cai, as botas travam, ela desce e faz a pose de vitória
  cosmosVitoria: `
    GAME.start({ p1: 'nauta', p2: 'storm', stage: 'lunar', cpu: [null, null], skipIntro: true, seed: 5 });
    const [A, B] = GAME.G.M.fighters;
    A.x = -100; B.x = 100; GAME.run(30);
    GAME.run(1, IN.DOWN | IN.SPECIAL); GAME.run(40); HUD.ann.length = 0; shot('à deriva, antes do KO (y ' + Math.round(A.y) + ')');
    B.hp = 0;
    for (const f of [10, 25, 50, 85, 120, 170]) { GAME.run(f - (GAME.G.M.phaseT || 0)); shot('+' + f + ': ' + A.st + ' (y ' + Math.round(A.y) + ')'); }
  `,
  // o carrossel de cenários parado em cada um dos dois novos; a legenda diz qual música tocou
  cosmosCenarios: `
    GAME.screen('stage', { mode: 'cpu', pick: ['holy', 'nauta'] }); GAME.frames(20);
    for (const id of ['acrecao', 'lunar']) {
      StageScreen.sel = STAGE_ORDER.indexOf(id); GAME.frames(40);
      // sem gesto do usuário o áudio não liga: o Music guarda o pedido em pending (com áudio, em songId)
      const pedida = Music.songId || Music.pending;
      shot('carrossel: ' + STAGES[id].name + ' (' + (StageScreen.sel + 1) + '/' + STAGE_ORDER.length + ') · música ' + (pedida === id && SONGS[id] && SONGS[id].voice ? 'SONGS.' + id + ' (própria, com voz)' : 'ERRADA: ' + pedida));
    }
  `,
  // os dez pares entre os cinco, um quadro de luta de cada (IA × IA no nível mais alto), no cenário de casa de quem é p1
  cosmosCruzado: `
    for (const [a, b] of ${JSON.stringify(PAIRS)}) {
      const stage = ${JSON.stringify(HOME)}[a];
      GAME.start({ p1: a, p2: b, stage, cpu: ['aggressive', 'chaotic'], level: 9, skipIntro: true, seed: a.length * 13 + b.length });
      GAME.frames(330); HUD.ann.length = 0;
      shot(CHARS[a].short + ' × ' + CHARS[b].short + ' · ' + STAGES[stage].name);
    }
  `,
  // cada novo nos dois cenários novos contra um antigo com pano (tide), um quadro no meio da luta e um depois do KO
  cosmosPalcos: `
    for (const id of ${JSON.stringify(NEW)}) for (const stage of ['acrecao', 'lunar']) {
      GAME.start({ p1: id, p2: 'tide', stage, cpu: ['aggressive', 'chaotic'], level: 9, skipIntro: true, seed: id.length * 7 + stage.length });
      GAME.frames(420); HUD.ann.length = 0;
      shot(CHARS[id].short + ' em ' + STAGES[stage].name);
    }
  `,
};
