// The Ocean Dawn · Palco Vivo (agente palco): a chave "Regras de palco" na tela de cenário e cada regra ligada à força
// num cenário antigo (os cenários novos, que desenham a regra, são dos agentes de cenário).
// uso: node tools/shot.mjs palcoChave out/ocean/palco/chave.png --cols 2
//      node tools/shot.mjs palcoRegra:pvvBreak out/ocean/palco/onda.png --cols 4
export default {
  // a chave ligada e desligada (↑ ou ↓ troca); nas duas últimas, o templo finge ter a regra Balanço para mostrar o
  // nome da regra no cartão (os cenários novos declaram rule de verdade)
  palcoChave: `
    GAME.screen('stage', { mode: 'cpu', pick: ['monk', 'tide'], ai: 'aggressive' });
    const was = Settings.data.stageRules, T = STAGES.temple, keep = T.rule;
    Settings.data.stageRules = true; GAME.frames(40); shot('chave ligada');
    StageScreen.toggleRules(); GAME.frames(10); shot('chave desligada');
    T.rule = 'pvvList';
    StageScreen.toggleRules(); GAME.frames(10); shot('cartão com regra, ligada');
    StageScreen.toggleRules(); GAME.frames(10); shot('cartão com regra, desligada');
    T.rule = keep; Settings.data.stageRules = was; Settings.save();
  `,
  // uma regra (pvvList, pvvTide ou pvvBreak) ligada à força no templo, monge contra Iara na CPU; o rótulo traz o estado da regra
  palcoRegra: (rule = 'pvvBreak') => `
    const T = STAGES.temple, keep = T.rule;
    T.rule = '${rule}';
    GAME.start({ p1: 'monk', p2: 'tide', stage: 'temple', cpu: ['aggressive', 'chaotic'], level: 6, skipIntro: true, seed: 11 });
    T.rule = keep;
    const M = GAME.G.M;
    if (M.ruleId !== '${rule}') throw new Error('regra não ligou: ' + M.ruleId);
    const label = () => {
      const S = M.ruleS;
      if ('${rule}' === 'pvvList') return 'inclinação ' + S.a.toFixed(2) + ' amurada ' + S.rail.join('/');
      if ('${rule}' === 'pvvTide') return 'maré ' + S.level.toFixed(2);
      return 't ' + S.t + (S.front !== null ? ' onda em ' + Math.round(S.front) : ' próxima ' + S.next);
    };
    // a onda: até 10 quadros antes dela, depois de 5 em 5; o balanço: de 45 em 45; a maré: o relógio adiantado para a cheia
    if ('${rule}' === 'pvvTide') M.timer = ROUND_TIME - 4000;
    const until = '${rule}' === 'pvvBreak' ? 590 : 30, gap = '${rule}' === 'pvvBreak' ? 5 : 45;
    for (let i = 0; i < 3000 && M.ruleS.t < until; i++) GAME.run(1);
    for (let k = 0; k < 8; k++) { GAME.run(gap); HUD.ann.length = 0; shot(label()); }
  `,
};
