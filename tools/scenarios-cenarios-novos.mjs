// Capturas dos cenários novos do Bastidor (F5 do update de cenários): Bambuzal sob Chuva e Fundição a Vapor.
// node tools/shot.mjs cenario:<id>[:p1:p2] out/<id>/folha.png --cols 3        (folha de contato: parado, luta, golpe, KO, supremo)
// node tools/shot.mjs cenarioUm:<id>:<momento> out/<id>/<momento>.png --cols 1 --scale 1   (um quadro grande)
// momentos: parado, aberto, luta, golpe, ko, supremo, selecao. Também servem para cenários antigos (comparação).
const base = (id, p1, p2) => `
  const ID = '${id}';
  const novo = (o = {}) => { GAME.start(Object.assign({ p1: '${p1}', p2: '${p2}', stage: ID, cpu: [null, null], skipIntro: true, seed: 7 }, o)); HUD.ann.length = 0; return GAME.G.M.fighters; };
  const quieto = n => { GAME.run(n); HUD.ann.length = 0; };
  const meio = (A, B, z = 1, n = 1, a = 0, b = 0) => { for (let i = 0; i < n; i++) { Camera.over = { x: (A.x + B.x) / 2, y: Math.min(A.y, B.y) * 0.7 - 140, z, w: 1 }; GAME.run(1, typeof a === 'function' ? a(i) : a, typeof b === 'function' ? b(i) : b); } HUD.ann.length = 0; };
  const M = () => GAME.G.M;
  const momento = {
    parado() { const [A, B] = novo(); quieto(70); shot('parado'); },
    aberto() { const [A, B] = novo(); A.x = -700; B.x = 700; quieto(70); shot('plano aberto'); },
    luta() {
      novo({ cpu: ['aggressive', 'defensive'], level: 6, seed: 11 });
      GAME.run(520);
      // fora de cinemática de supremo e de congelamento (o cenário precisa aparecer)
      let n = 0; while ((M().cine || M().freeze || M().phase !== 'fight') && n++ < 600) GAME.run(1);
      HUD.ann.length = 0; shot('meio da luta (IA × IA)');
    },
    golpe() {
      const [A, B] = novo(); A.x = -300; B.x = -190; B.hp = B.hpMax = 9000; quieto(30);
      const combo = [IN.HEAVY, IN.HEAVY | IN.RIGHT, IN.KICK | IN.RIGHT, IN.HEAVY];
      for (const b of combo) { GAME.run(1, b); GAME.run(18); B.x = Math.min(B.x, A.x + 120); }
      GAME.run(1, IN.HEAVY | IN.RIGHT); GAME.run(9); HUD.ann.length = 0; shot('golpe forte');
      GAME.run(14); HUD.ann.length = 0; shot('golpe forte +14');
    },
    ko() {
      const [A, B] = novo(); A.x = -140; B.x = -40; quieto(30);
      B.hp = 1; GAME.run(1, IN.HEAVY);
      let n = 0; while (M().events.every(e => !(e.type === 'hit' && e.ko)) && n++ < 40) GAME.run(1);
      GAME.run(4); shot('KO +4');
      GAME.run(16); shot('KO +20');
      GAME.run(50); shot('KO +70');
    },
    supremo() {
      const [A, B] = novo(); A.x = -150; B.x = 30; quieto(30); A.meter = 100;
      GAME.run(1, IN.SUPER);
      let n = 0, flash = false, fin = false;
      while (n++ < 400 && !fin) {
        GAME.run(1);
        for (const e of M().events) {
          if (e.type === 'superFlash' && !flash) { flash = true; GAME.run(6); shot('supremo: flash'); }
          if (e.type === 'cineFinal') { fin = true; }
        }
      }
      GAME.run(3); shot('supremo: golpe final');
      GAME.run(24); shot('supremo +24');
    },
    // golpe forte forçado no cenário (evento direto na vista): o que reage ao impacto, quadro a quadro
    corte() {
      const [A, B] = novo(); A.x = -560; B.x = -250; quieto(30);
      const st = STAGES[ID];
      st.onEvent({ type: 'hit', px: -420, py: -130, big: 2, dir: 1, x: -420, y: -130, slot: 0 }, GAME.G);
      for (const f of [6, 20, 45, 80]) { GAME.run(f === 6 ? 6 : f - [6, 20, 45, 80][[6, 20, 45, 80].indexOf(f) - 1]); HUD.ann.length = 0; shot('impacto +' + f + (st.debug ? ' ' + JSON.stringify(st.debug().cuts) : '')); }
    },
    // KO forçado na vista, com a câmera no lado direito: o que o cenário faz sozinho no fim da luta (cadinho, vapor)
    derrame() {
      const [A, B] = novo(); A.x = 200; B.x = 420; quieto(30);
      const st = STAGES[ID];
      st.onEvent({ type: 'hit', px: 400, py: -140, big: 2, ko: true, dir: 1, x: 400, y: -140, slot: 0 }, GAME.G);
      let last = 0;
      for (const f of [10, 40, 90, 200]) { for (let i = last; i < f; i++) { Camera.over = { x: 420, y: -330, z: 0.62, w: 1 }; GAME.run(1); } last = f; HUD.ann.length = 0; shot('KO na vista +' + f); }
    },
    selecao() {
      GAME.screen('stage', { mode: 'cpu', pick: ['${p1}', '${p2}'] }); GAME.frames(2);
      let k = 0; while (STAGE_ORDER[StageScreen.sel] !== ID && k++ < 40) { StageScreen.sel = (StageScreen.sel + 1) % STAGE_ORDER.length; GAME.frames(1); }
      GAME.frames(30); shot('seleção de cenário');
    },
  };
`;

export default {
  cenario: (id = 'bambuzal', p1 = 'tide', p2 = 'monk') => base(id, p1, p2) + `
    for (const k of ['parado', 'aberto', 'luta', 'golpe', 'ko', 'supremo', 'selecao']) momento[k]();
  `,
  cenarioUm: (id = 'bambuzal', k = 'parado', p1 = 'tide', p2 = 'monk') => base(id, p1, p2) + `momento['${k}']();`,
};
