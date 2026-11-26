// The Ocean Dawn — capturas da integração (docs/plano-ocean-dawn.md §7.6), saída em out/ocean/final/:
//   node tools/shot.mjs oceanSelecao out/ocean/final/selecao.png --cols 4        os seis cartões na seleção real (selo 4.5)
//   node tools/shot.mjs oceanCenarios out/ocean/final/cenarios.png --cols 4      o carrossel: cartão com a regra, música, chave
//   node tools/shot.mjs oceanRelogio out/ocean/final/relogio.png --cols 3        cada cenário nos três momentos do Relógio, com a regra visível
//   node tools/shot.mjs oceanSeisAguas out/ocean/final/seis-aguas.png --cols 6   os cinco novos (e a hex) ao lado da Iara, nos três momentos
//   node tools/shot.mjs oceanCruzado out/ocean/final/cruzado.png --cols 5        os quinze cruzamentos entre os seis
//   node tools/shot.mjs oceanPalcos out/ocean/final/palcos.png --cols 6          cada um dos seis em cada cenário novo, regra ligada
const NEW = ['alga', 'koi', 'crab', 'ipu', 'levi'];
const SIX = [...NEW, 'hex'];
const HOME = { alga: 'recife', koi: 'quebramar', crab: 'recife', ipu: 'quebramar', levi: 'conves', hex: 'conves' };
const STAGES3 = ['conves', 'recife', 'quebramar'];
const PAIRS = [];
for (let i = 0; i < SIX.length; i++) for (let j = i + 1; j < SIX.length; j++) PAIRS.push([SIX[i], SIX[j]]);
const MOMENTS = [[0, 'noite'], [0.5, 'aurora'], [1, 'dia']];

// partida num cenário novo com a regra ligada (chave de regras ligada) e o Relógio parado em k
const start = (p1, p2, stage, k, seed = 7) => `
  Settings.data.stageRules = true;
  Alvorada.fixed = ${k};
  GAME.start({ p1: '${p1}', p2: '${p2}', stage: '${stage}', cpu: [null, null], skipIntro: true, seed: ${seed} });
`;

// põe a regra de cada cenário num momento em que ela aparece (1 s antes de agir) e devolve a legenda
const RULE_MOMENT = `
  const ruleMoment = (stage) => {
    const G = GAME.G, M = G.M, S = M.ruleS, [A, B] = M.fighters;
    if (!S) throw new Error(stage + ': a regra não ligou');
    A.x = -190; B.x = 190; A.face = 1; B.face = -1;
    if (stage === 'conves') { S.t = 198; S.rail[1] = 1; GAME.run(12); return 'Balanço: aviso 1 s antes da virada, amurada da direita rachada'; }
    if (stage === 'recife') { M.timer = ROUND_TIME - 2900; GAME.run(40); return 'Maré ' + S.level.toFixed(2) + ': pontas fundas, banco de areia raso'; }
    let n = 0; while (QuebramarWorld.toNext !== 60 && n++ < 4000) GAME.run(1);
    A.x = -190; B.x = 190; GAME.run(1);
    return 'Arrebentação: a onda sobe 1 s antes de quebrar';
  };
`;

export default {
  // seleção real: os seis cartões, um por vez, com a prévia do lutador e o selo do motor; e o aleatório
  oceanSelecao: `
    GAME.screen('select', { mode: 'cpu' }); GAME.frames(90);
    for (const id of ${JSON.stringify(SIX)}) {
      SelectScreen.cursor[0] = ROSTER_ORDER.indexOf(id); GAME.frames(150);
      shot('seleção: ' + CHARS[id].name + ' · motor ' + CHARS[id].engine + ' · cartão ' + (ROSTER_ORDER.indexOf(id) + 1));
    }
    SelectScreen.cursor[0] = ROSTER_ORDER.length; GAME.frames(60); shot('seleção: aleatório (' + ROSTER_ORDER.length + ' mestres)');
  `,
  // o carrossel parado em cada cenário novo (cartão com REGRA: nome, música pedida) e a chave desligada
  oceanCenarios: `
    Settings.data.stageRules = true;
    GAME.screen('stage', { mode: 'cpu', pick: ['alga', 'levi'] }); GAME.frames(20);
    for (const id of ${JSON.stringify(STAGES3)}) {
      StageScreen.sel = STAGE_ORDER.indexOf(id); GAME.frames(40);
      const pedida = Music.songId || Music.pending;
      shot('carrossel: ' + STAGES[id].name + ' (' + (StageScreen.sel + 1) + '/' + STAGE_ORDER.length + ') · regra ' + STAGES[id].rule + ' · música ' + (pedida === id && SONGS[id] && SONGS[id].voice ? 'própria' : 'ERRADA: ' + pedida));
    }
    Settings.data.stageRules = false; GAME.frames(20); shot('chave: regras de palco desligadas');
    Settings.data.stageRules = true;
  `,
  // cada cenário nos três momentos do Relógio, com a regra no momento em que avisa
  oceanRelogio: `
    ${RULE_MOMENT}
    for (const stage of ${JSON.stringify(STAGES3)}) for (const [k, nome] of ${JSON.stringify(MOMENTS)}) {
      ${start('tide', 'monk', "' + stage + '", 'k')}
      const legenda = ruleMoment(stage); HUD.ann.length = 0;
      shot(STAGES[stage].name + ' · ' + nome + ' · ' + legenda);
    }
    Alvorada.fixed = null;
  `,
  // os cinco novos e a hex, cada um ao lado da Iara, no recife, nos três momentos do Relógio
  oceanSeisAguas: `
    for (const [k, nome] of ${JSON.stringify(MOMENTS)}) for (const id of ${JSON.stringify(SIX)}) {
      ${start("' + id + '", 'tide', 'recife', 'k')}
      const [A, B] = GAME.G.M.fighters; A.x = -130; B.x = 130; A.face = 1; B.face = -1;
      GAME.run(70); HUD.ann.length = 0;
      shot(CHARS[id].short + ' e Iara · ' + nome);
    }
    Alvorada.fixed = null;
  `,
  // os quinze pares entre os seis, IA × IA no nível mais alto, no cenário de casa de quem é p1, regra ligada
  oceanCruzado: `
    Settings.data.stageRules = true; Alvorada.fixed = null;
    for (const [a, b] of ${JSON.stringify(PAIRS)}) {
      const stage = ${JSON.stringify(HOME)}[a];
      GAME.start({ p1: a, p2: b, stage, cpu: ['aggressive', 'chaotic'], level: 9, skipIntro: true, seed: a.length * 13 + b.length });
      GAME.frames(330); HUD.ann.length = 0;
      shot(CHARS[a].short + ' × ' + CHARS[b].short + ' · ' + STAGES[stage].name + (GAME.G.M.ruleId ? ' · ' + GAME.G.M.ruleId : ''));
    }
  `,
  // cada um dos seis em cada cenário novo contra a Iara, no meio da luta, com a regra ligada
  oceanPalcos: `
    Settings.data.stageRules = true; Alvorada.fixed = null;
    for (const stage of ${JSON.stringify(STAGES3)}) for (const id of ${JSON.stringify(SIX)}) {
      GAME.start({ p1: id, p2: 'tide', stage, cpu: ['aggressive', 'chaotic'], level: 9, skipIntro: true, seed: id.length * 7 + stage.length });
      GAME.frames(420); HUD.ann.length = 0;
      shot(CHARS[id].short + ' em ' + STAGES[stage].name + ' · ' + GAME.G.M.ruleId);
    }
  `,
};
