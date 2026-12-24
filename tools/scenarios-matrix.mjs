// 3DMatrix: folha de demonstração do motor (matriz) e da posse (posse:<id>:<golpe>)
const demo = `
  if (!MXK.demoAro) {
    mxDefine('demoAro', { life: 9999, hits: 999, rehit: 30, hit: { dmg: 5, stun: 10, kb: [60, 0] },
      init(M, F, O, E, o) { Object.assign(E, { x: F.x + F.face * o.dx, y: -130, ry: o.ry, rx: o.rx || 0, wy: o.wy || 0 }); }, slice: E => mxSliceRing([E.x, E.y, E.z], mxEuler(E.rx, E.ry, E.rz), 130, 8) });
    mxActor('demoAro', { mark: '255,190,90', shadow: 130, build(K) {
        const list = []; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; for (const s of [1, -1]) list.push({ at: [Math.cos(a) * 130, Math.sin(a) * 130, s * 7], rot: s > 0 ? [0, 0, 0] : [0, Math.PI, 0], scale: 9 }); }
        K.solid(K.torus(130, 9), 0xd9b25a, { ink: 3 }); K.eyes(list, { iris: 0x3f7fd9, skin: 0xb08a3a });
        return { e: K.solid(K.torus(150, 3), 0xffffff, { ink: false, mat: K.energy(0xffa03a, { bands: 20 }) }) };
      }, wire: E => [mxRingPts([E.x, E.y, E.z], mxEuler(E.rx, E.ry, E.rz), 130)] });
    mxDefine('demoCobra', { life: 9999 });
    mxActor('demoCobra', { free: true, build(K) { return { t: K.tube(28, 0x1f8f86, { rad: 12, ink: 3 }), h: K.solid(K.ball(22), 0x1f8f86, { ink: 3 }) }; },
      pose(st, E, c, skels) { const S = skels[E.slot], n = S.neck, P = []; for (let i = 0; i <= 28; i++) { const u = i / 28; P.push([n[0] - 10 - Math.sin(u * 5 + c.t * 2) * 40 + u * 190, -n[1] + Math.sin(u * 3.1) * 130, Math.cos(u * 5 + c.t) * 130 * u]); }
        st.t.set(P, P.map((_, i) => 17 - i * 0.25)); st.h.position.set(...P[28]); } });
    mxDefine('demoBuraco', { life: 9999 });
    mxActor('demoBuraco', { build(K) { return K.hole(420, 0xff8a3a, { hot: 0xfff2d0 }); } });
    mxDefine('demoTornado', { life: 9999 });
    mxActor('demoTornado', { build(K) { return K.vortex(0x9fb4c8, { deep: 0x1a2230, hot: 0xe8f6ff, height: 520, rBase: 40, rTop: 210, at: [0, 0, 0] }); } });
  }
  const reset = (dist, a = 'tide', b = 'ronin', st = 'temple') => { GAME.reset(a, b, st); const [A, B] = GAME.G.M.fighters; A.x = -dist / 2; B.x = dist / 2; GAME.run(14); HUD.ann.length = 0; return [A, B]; };
  const put = (k, o = {}, s = 0) => mxSpawn(GAME.G.M, GAME.G.M.fighters[s], GAME.G.M.fighters[1 - s], k, o);
`;
export default {
  // peça 3D no boneco dos menus
  matrizMenu: (id = 'roux', rival = 'emiscero') => `${demo}
    if (!MXV_BODIES['${id}']) mxBody('${id}', { build: K => ({ a: K.solid(K.torus(70, 7), 0xd9b25a, { ink: 2 }) }), pose(st, F, S, c) { const n = S.neck; st.a.position.set(n[0], -n[1] - 10, 0); st.a.rotation.set(1.2, 0.3, c.t * 0.5); } });
    GAME.screen('select', {}); GAME.frames(40); shot('seleção');
    GAME.reset('${id}', '${rival}', 'temple'); GAME.run(20); shot('luta');
  `,
  matriz: `${demo}
    let [A, B] = reset(420);
    put('demoAro', { dx: 0, ry: 1.0, rx: 0.3 }); put('demoAro', { dx: 420, ry: -0.9, wy: 1.2 }); GAME.run(10); shot('aros por trás e pela frente');
    [A, B] = reset(420); put('demoCobra'); GAME.run(20); shot('tubo vivo preso às costas');
    [A, B] = reset(520, 'tide', 'ronin', 'acrecao'); let E = put('demoBuraco'); E.x = 0; E.y = -260; E.z = -120; GAME.run(20); shot('buraco negro');
    [A, B] = reset(420, 'tide', 'ronin', 'storm'); E = put('demoTornado'); E.x = B.x; E.y = 0; E.z = 0; GAME.run(30); shot('tornado: o rival dentro');
    const giro = async (z, nome) => { [A, B] = reset(420, 'tide', 'ronin', 'storm'); const T = put('demoTornado'); T.x = B.x; T.y = 0; T.z = 0; GAME.run(20); B.mxZ = z; B.y = -140; shot(nome); };
    giro(-170, 'rival carregado por trás'); giro(170, 'rival carregado pela frente');
    [A, B] = reset(420); const gl = MatrixView.gl; MatrixView.gl = false; put('demoAro', { dx: 0, ry: 1.0, rx: 0.3 }); GAME.run(10); shot('sem WebGL: traço'); MatrixView.gl = gl;
    shot('com WebGL, mesmo quadro');
  `,
  posse: (id = 'monk', mv = 'SN', base = 'roux') => `${demo}
    let [A, B] = reset(260, '${base}', '${id}'); shot('antes');
    mxBorrow(GAME.G.M, A, B, '${id}', '${mv}'); GAME.run(2); shot('entra no corpo');
    for (const n of [8, 10, 14, 20]) { GAME.run(n); shot(A.char + ' ' + A.st + ' ' + A.mv + ':' + A.mf); }
  `,
  // supremoContra:<p1>:<p2>  o supremo de p1 com um poder 3D de p2 já no palco (o poder tem de sair de cena e voltar)
  supremoContra: (p1 = 'roux', p2 = 'emiscero') => `
    GAME.reset('${p1}', '${p2}', 'dojo'); GAME.run(20);
    const G = GAME.G, [A, B] = G.M.fighters;
    startMove(G.M, B, 'SN', 0); GAME.run(150); shot('antes');
    A.x = B.x - 150 * (A.face || 1); A.st = B.st = 'idle'; A.meter = 300; startMove(G.M, A, 'X', 0);
    let i = 0; const at = [4, 30, 120, 220];
    for (let n = 0; n < 700 && i < at.length; n++) { GAME.run(1); const c = G.M.cine; if (c && c.f >= at[i]) { shot('supremo ' + c.f); i++; } }
    for (let n = 0; n < 500 && G.M.cine; n++) GAME.run(1);
    GAME.run(20); shot('depois');`,
};
