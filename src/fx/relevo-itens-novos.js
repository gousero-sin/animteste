// Relevo 3D dos eventos e do clima da fase 4 (só apresentação; a simulação está em src/engine/itens-novos.js). Para cada
// cenário com evento, clima ou item novo, embrulha a ficha do Relevo dele (src/relevo/<id>.js) sem mexer nela:
//  - Convés: a caixa de carga (caixa-carga) cai do mastro na posição e na altura da simulação (G.M.itnS.ev);
//  - Beco e Abismo: o lampião (lampiao-rua / lampiao-rua-quebrado) troca de inteiro para quebrado com o estado do clima;
//  - cenário com item novo: a origem do item fica de enfeite no fundo (vaporeiras e guarda-chuva aberto da barraca do
//    Mercado, rede e croque no Convés, gancho na Fundição, pedras-pomes na Lua, cocos no Recife...).
// Os itens em si (na mão, voando, no chão) são sprites 2D (src/fx/itens-novos.js): seguem o esqueleto 2D quadro a quadro.
// Sem a chave Regras de palco (ou sem os itens) nada disso aparece. Carrega depois de src/fx/relevo-cordas.js.
'use strict';

(() => {
  if (typeof Relevo === 'undefined' || typeof itnPalcoOf !== 'function') return;

  const Z_LANE = -46;     // a faixa da luta (atrás dos lutadores, no mesmo plano dos obstáculos)
  const Z_CRATE = -18;    // a caixa cai logo atrás de quem ela acerta
  const INK = { ink: 1.8, inkColor: 0x16120e };
  // enfeites: [modelo, x, z, escala, giro em y]
  const DECOR = {
    mercado: [['vaporeira', 560, -150, 1, 0.3], ['vaporeira', 560, -150, 0.92, 1.1, 35], ['cesto-bao', 612, -136, 1, 0.5], ['guarda-chuva-aberto', 520, -190, 1.25, 0.2]],
    bambuzal: [['vaporeira', -600, -160, 1, 0.6], ['cesto-bao', -548, -146, 1, 1.4], ['guarda-chuva-fechado', -650, -170, 1, 0, 0, 0.35]],
    conves: [['rede-enrolada', 640, -140, 1.2, 0.4], ['croque', 690, -170, 1, 0, 0, 0.3]],
    quebramar: [['rede-enrolada', -620, -150, 1.2, 1.2], ['rede-enrolada', -572, -170, 1.0, 0.2]],
    fundicao: [['gancho-corrente', -640, -160, 1.3, 0.5]],
    beco: [['bomba-fumaca', 640, -120, 1, 0.8]],
    lunar: [['pedra-pomes', -600, -150, 1.4, 0.3], ['pedra-pomes', -556, -132, 0.9, 1.7]],
    recife: [['coco', 590, -140, 1, 0.2], ['coco', 624, -152, 0.9, 2.1], ['coco', 604, -168, 1.05, 1.0]],
  };

  const liveOf = G => !!(G && G.M && typeof itnLive === 'function' && itnLive(G.M));

  function buildDecor(R, list) {
    const g = R.group({ at: [0, 0, 0] });
    for (const [name, x, z, s, ry, y = 0, rz = 0] of list) R.model(name, { ...INK, parent: g, at: [x, y, z], rot: [0, ry, rz], scale: s });
    g.visible = false;
    return g;
  }

  function buildLamp(R, c) {
    const at = [c.x, -(c.y + c.h), Z_LANE];
    const lit = R.model('lampiao-rua', { ...INK, at });
    const broke = R.model('lampiao-rua-quebrado', { ...INK, at });
    lit.visible = false; broke.visible = false;
    return { lit, broke, sway: 0 };
  }

  function wrap(id) {
    const base = Relevo.defs[id];
    const P = itnPalcoOf(id), decor = DECOR[id];
    const crate = P && P.evento && P.evento.type === 'caixa';
    const lamp = P && P.clima && P.clima.type === 'escuro' ? P.clima : null;
    if (!base || base.itnWrapped || (!crate && !lamp && !decor)) return;
    Relevo.defs[id] = Object.assign({}, base, {
      itnWrapped: true,
      build(R) {
        const st = (base.build ? base.build(R) : null) || {};
        const lc = lamp ? { x: lamp.x || 0, y: lamp.y || -300, w: lamp.w || 44, h: lamp.h || 70 } : null;
        st.itnPieces = {
          crate: crate ? R.model('caixa-carga', { ...INK, at: [0, 0, Z_CRATE], scale: 1 }) : null,
          lamp: lc ? buildLamp(R, lc) : null,
          decor: decor ? buildDecor(R, decor) : null,
          spin: 0,
        };
        if (st.itnPieces.crate) st.itnPieces.crate.visible = false;
        return st;
      },
      reset(R, st) {
        if (base.reset) base.reset(R, st);
        st.itnPieces.spin = 0;
        if (st.itnPieces.lamp) st.itnPieces.lamp.sway = 0;
      },
      step(R, st, dt, t, G) {
        if (base.step) base.step(R, st, dt, t, G);
        const S = st.itnPieces, I = G && G.M && G.M.itnS;
        if (S.decor) S.decor.visible = liveOf(G);
        if (S.crate) {
          const e = I && I.ev && I.ev.type === 'caixa' ? I.ev : null;
          const on = !!e && e.st === 2;
          S.crate.visible = on;
          if (on) {
            S.spin += dt * 1.4;
            S.crate.position.set(e.x, -e.y, Z_CRATE);
            S.crate.rotation.set(0, 0.3 + Math.sin(S.spin) * 0.12, Math.sin(S.spin * 1.7) * 0.06);
          }
        }
        if (S.lamp) {
          const c = I && I.cl && I.cl.type === 'escuro' ? I.cl : null;
          S.lamp.lit.visible = !!c && c.st === 0;
          S.lamp.broke.visible = !!c && c.st === 1;
          S.lamp.sway = Math.max(0, S.lamp.sway - dt * 0.8);
          const r = Math.sin(t * 9) * S.lamp.sway * 0.12;
          S.lamp.lit.rotation.z = r; S.lamp.broke.rotation.z = r;
        }
      },
      onEvent(R, st, e, G) {
        if (base.onEvent) base.onEvent(R, st, e, G);
        const S = st.itnPieces;
        if (!e || typeof e.type !== 'string' || !e.type.startsWith('itn')) return;
        if (e.type === 'itnLampBreak' && S.lamp) { S.lamp.sway = 1; R.flash(e.x, -e.y, [255, 210, 150], 5, 0.25); }
        if (e.type === 'itnLampLit' && S.lamp) R.flash(e.x, -e.y - 40, [255, 214, 150], 4, 0.4);
        if (e.type === 'itnCrateLand') R.push(e.x, 30, 320, 700);
        void G;
      },
    });
  }

  for (const id of Object.keys(Relevo.defs)) wrap(id);
})();
