// Folhas do Vésper para revisar a leitura das dobras e o MoveGo.
const arena = (rival = 'tide', palco = 'abismo') => `
  const luta = (distancia) => {
    GAME.reset('vesper', '${rival}', '${palco}');
    const [A, D] = GAME.G.M.fighters;
    A.x = -distancia / 2; D.x = distancia / 2; A.face = 1; D.face = -1;
    GAME.run(16);
    return [A, D];
  };
  const perto = (A, z = 2.2) => { Camera.over = { x: A.x + A.face * 45, y: -106, z, w: 1 }; };
  const golpe = (A, id) => startMove(GAME.G.M, A, id, 0);
  const ate = (teste, limite = 120) => {
    for (let f = 0; f < limite; f++) {
      if (teste()) return;
      GAME.run(1);
    }
    if (!teste()) throw new Error('o roteiro não atingiu o estado esperado');
  };
`;

export default {
  vesperPerto: (rival = 'tide') => `${arena(rival)}
    let [A] = luta(420);
    perto(A, 2.33); GAME.run(26); shot('guarda · máscara e carretel');
    GAME.run(8, IN.RIGHT); shot('passada · manto');
    [A] = luta(300);
    perto(A, 2.35); golpe(A, 'H');
    GAME.run(9); shot('Tesoura · preparo');
    GAME.run(6); shot('Tesoura · fecho');
    GAME.run(14); shot('Tesoura · recuperação');
  `,
  vesperParado: (rival = 'tide') => `${arena(rival)}
    const [A] = luta(460);
    perto(A, 2.4);
    for (let f = 0; f < 8; f++) { GAME.run(16); shot('respiração ' + 16 * (f + 1)); }
  `,
  vesperNos: (rival = 'tide') => `${arena(rival)}
    for (const [id, rotulo] of [['SD', 'Subida'], ['SB', 'Queda']]) {
      const [A, D] = luta(320);
      Camera.over = null;
      golpe(A, id); GAME.run(9); shot(rotulo + ' · preparo');
      ate(() => A.vspKnot && A.vspKnot.mode);
      GAME.run(8); shot(rotulo + ' · nó armado');
      GAME.run(38);
      A.x = -48; D.x = 48;
      golpe(A, 'H');
      ate(() => GAME.G.M.events.some(e => e.type === 'vspKnotHit'));
      shot(rotulo + ' · nova direção');
      GAME.run(17); shot(rotulo + ' · reação');
    }
  `,
  vesperHud: (rival = 'tide') => `${arena(rival)}
    const [A] = luta(420); golpe(A, 'SD'); GAME.run(22); shot('Subida · nó pronto');
    GAME.reset('${rival}', 'vesper', 'abismo');
    GAME.run(8); golpe(GAME.G.M.fighters[1], 'SB'); GAME.run(25); shot('Queda · lado direito');
  `,
  vesperMotor5: (rival = 'tide') => `${arena(rival)}
    let [A, D] = luta(98); perto(A, 1.85); golpe(D, 'H');
    ate(() => GAME.G.M.events.some(e => e.type === 'hit' && e.target === 0)); shot('acerto · corpo articulado');
    GAME.run(8); shot('reação · manto');
    [A, D] = luta(98); perto(A, 1.85); GAME.run(9, IN.BLOCK);
    golpe(D, 'H'); GAME.run(17, IN.BLOCK); shot('guarda · impacto');
  `,
  vesperSupremo: (rival = 'tide') => `${arena(rival)}
    const [A] = luta(106); Camera.over = null; A.meter = 100; golpe(A, 'X');
    ate(() => !!GAME.G.M.cine);
    for (const [f, rotulo] of [[23, 'linha presa'], [72, 'chão'], [123, 'paredes'], [179, 'horizonte'], [222, 'último ponto'], [250, 'fecho'], [275, 'retorno']]) {
      ate(() => GAME.G.M.cine?.f >= f, 290);
      shot('Avesso · ' + rotulo);
    }
  `,
  vesperCombos: (rival = 'tide', ids = 'LCF,LCD,KCU') => `${arena(rival)}
    const dirs = { LC: 0, LCF: IN.RIGHT, LCD: IN.DOWN, LCU: IN.UP, LCB: IN.LEFT,
      KC: 0, KCF: IN.RIGHT, KCD: IN.DOWN, KCU: IN.UP, KCB: IN.LEFT };
    for (const id of '${ids}'.split(',')) {
      const [A] = luta(106); Camera.over = null;
      const botao = id[0] === 'L' ? IN.LIGHT : IN.KICK;
      for (let f = 0; f < 150 && A.mv !== id; f++) GAME.run(1, dirs[id] | (f % 3 === 0 ? botao : 0));
      if (A.mv !== id) throw new Error('sequência não alcançou ' + id);
      const nome = CHARS.vesper.moves[id].name;
      for (const marco of CHARS.vesper.moves[id].hits.map(h => Math.max(0, h.f - 1))) {
        ate(() => A.mv === id && A.mf >= marco);
        GAME.run(1);
        shot(nome + ' · ' + A.mf);
      }
    }
  `,
  vesperLuz: (palco = 'temple') => `${arena('tide', palco)}
    const [A] = luta(285); Camera.over = null; GAME.run(32); shot('silhueta · ${palco}');
    golpe(A, 'HF'); GAME.run(13); shot('contorno em movimento');
  `,
  vesperSelecao: `
    const card = ROSTER_ORDER.indexOf('vesper');
    if (card < 0) throw new Error('Vésper ausente da seleção');
    GAME.screen('select', { mode: 'cpu' });
    SelectScreen.setTab('sombras');
    SelectScreen.cursor[0] = card;
    GAME.frames(85);
    shot('Sombras · Vésper');
  `,
  vesperGrimorio: `
    GAME.screen('moves', { char: 'vesper' });
    GAME.frames(55);
    const linha = MoveListScreen.rows.findIndex(r => r.id === 'SD');
    if (linha >= 0) MoveListScreen.move(linha);
    GAME.frames(35);
    shot('Grimório · Vésper');
  `,
};
