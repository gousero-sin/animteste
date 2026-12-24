// Relevo do Convés ao Amanhecer (regra Balanço): um bando de gaivotas em 3D voando em roda do mastro, em várias
// profundidades, que se espalha com o golpe forte e com a amurada rachando; e o lampião de navio pendurado da retranca,
// entrando pelo alto da vista, que fica a prumo enquanto o navio joga (o convés inclina, ele não): quem olha para ele vê
// o Balanço antes de sentir. Do outro lado, a âncora içada no turco (modelo do Blender, tools/relevo/pecas/mar.py)
// pendura da corrente atrás da luta: também fica a prumo, mais pesada e atrasada, e a corrente chacoalha com o baque e
// com cada bordo. Névoa de sal no ar, e a luz e a neblina seguem o Relógio da Alvorada (noite → aurora → dia).
// Lê o estado da partida (G.M.ruleS) e o giro já desenhado pelo cenário 2D (ConvesWorld), sem escrever em nada.
'use strict';

(() => {
  const GULLS = 9;
  const FLOCK = { x: 60, y: 600, z: -820 };   // centro da roda (perto do mastro grande)
  const LAMP = { x: -330, y: 318, z: 230, rope: 900 };
  // âncora: pivô no turco (fora da vista, no alto), corrente até a argola e a âncora (182 de altura na escala 1)
  const ANCHOR = { x: 520, z: -220, top: 1050, ring: 520, scale: 1.1, link: 15 };
  // horizonte do Relógio (noite, aurora, dia): a neblina tinge o fundo da mesma cor que o céu pintado
  const FOG_K = [[60, 72, 122], [206, 158, 150], [196, 216, 234]];
  const AMB_K = [[150, 166, 222], [214, 170, 176], [236, 236, 236]];

  // peça composta numa só geometria (cores por vértice): 2 chamadas de desenho para N cópias
  function bake(T, parts) {
    const pos = [], nrm = [], col = [];
    const m = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), v = new T.Vector3(), s = new T.Vector3(), c = new T.Color();
    for (const p of parts) {
      const g = (p.geo.index ? p.geo.toNonIndexed() : p.geo.clone());
      if (!g.attributes.normal) g.computeVertexNormals();
      e.set(...(p.rot || [0, 0, 0])); q.setFromEuler(e);
      const sc = Array.isArray(p.scale) ? p.scale : [p.scale || 1, p.scale || 1, p.scale || 1];
      m.compose(v.set(...(p.at || [0, 0, 0])), q, s.set(...sc));
      g.applyMatrix4(m);
      c.setRGB(p.color[0] / 255, p.color[1] / 255, p.color[2] / 255);
      const n = g.attributes.position.count, ca = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) { ca[i * 3] = c.r; ca[i * 3 + 1] = c.g; ca[i * 3 + 2] = c.b; }
      pos.push(g.attributes.position.array); nrm.push(g.attributes.normal.array); col.push(ca);
    }
    const cat = arrs => { const out = new Float32Array(arrs.reduce((a, b) => a + b.length, 0)); let o = 0; for (const a of arrs) { out.set(a, o); o += a.length; } return out; };
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.BufferAttribute(cat(pos), 3));
    geo.setAttribute('normal', new T.BufferAttribute(cat(nrm), 3));
    geo.setAttribute('color', new T.BufferAttribute(cat(col), 3));
    return geo;
  }
  let paintMat = null;
  function vertexToon(R) {
    if (paintMat) return paintMat;
    paintMat = new R.T.MeshToonMaterial({ color: 0xffffff, vertexColors: true, gradientMap: R.toon([255, 255, 255]).gradientMap });
    return paintMat;
  }

  // gaivota olhando para +x: corpo, cabeça, bico amarelo e cauda; a asa é outra peça (bate em volta do ombro)
  function gullBody(T) {
    const W = [238, 238, 242], GREY = [176, 182, 196];
    return bake(T, [
      { geo: new T.SphereGeometry(10, 8, 6), color: W, scale: [2.3, 1, 1] },
      { geo: new T.SphereGeometry(7, 8, 6), color: W, at: [22, 6, 0] },
      { geo: new T.ConeGeometry(2.6, 11, 4), color: [236, 186, 60], at: [33, 4, 0], rot: [0, 0, -Math.PI / 2 - 0.25] },
      { geo: new T.BoxGeometry(2, 2, 2), color: [20, 20, 24], at: [25, 9, 5.5] },
      { geo: new T.BoxGeometry(2, 2, 2), color: [20, 20, 24], at: [25, 9, -5.5] },
      { geo: new T.ConeGeometry(7, 18, 4), color: GREY, at: [-27, 1, 0], rot: [Math.PI / 4, 0, Math.PI / 2], scale: [1, 1, 0.4] },
    ]);
  }
  // asa (side 1 = z+, -1 = z−): braço cinza e ponta preta, presa no ombro (origem). Duas geometrias em vez de escala
  // negativa: a cópia espelhada inverteria as faces e a casca de tinta taparia a asa
  function gullWing(T, side) {
    const up = 0.38, dn = 0.42, L1 = 36, L2 = 34;
    const ez = L1 * Math.cos(up), ey = L1 * Math.sin(up);
    return bake(T, [
      { geo: new T.BoxGeometry(24, 2.6, L1), color: [190, 196, 210], at: [0, ey / 2, side * ez / 2], rot: [-up * side, 0, 0] },
      { geo: new T.BoxGeometry(18, 2.2, L2), color: [184, 190, 206], at: [-4, ey - Math.sin(dn) * L2 / 2, side * (ez + Math.cos(dn) * L2 / 2)], rot: [dn * side, 0.22 * side, 0] },
      { geo: new T.BoxGeometry(12, 2, 12), color: [34, 34, 40], at: [-8, ey - Math.sin(dn) * (L2 - 2), side * (ez + Math.cos(dn) * (L2 - 2))], rot: [dn * side, 0.3 * side, 0] },
    ]);
  }

  // o lampião: armação de latão, vidro aceso e chapéu, pendurado de um cabo que sobe para fora da vista
  function lampGeo(T) {
    const BR = [150, 112, 60], DK = [52, 40, 32];
    return bake(T, [
      { geo: new T.CylinderGeometry(1.4, 1.4, LAMP.rope, 4), color: [70, 56, 44], at: [0, LAMP.rope / 2, 0] },
      { geo: new T.TorusGeometry(7, 2, 4, 8), color: BR, at: [0, 4, 0] },
      { geo: new T.ConeGeometry(26, 22, 8), color: DK, at: [0, -14, 0] },
      { geo: new T.CylinderGeometry(22, 22, 6, 8), color: BR, at: [0, -26, 0] },
      { geo: new T.CylinderGeometry(22, 20, 6, 8), color: BR, at: [0, -82, 0] },
      { geo: new T.CylinderGeometry(14, 16, 10, 8), color: DK, at: [0, -90, 0] },
      ...[0, 1, 2, 3].map(i => ({ geo: new T.BoxGeometry(3, 52, 3), color: BR, at: [Math.cos(i * TAU / 4 + 0.4) * 20, -54, Math.sin(i * TAU / 4 + 0.4) * 20] })),
    ]);
  }

  // o giro do desenho: o convés da luta (rot, já na câmera) e o mar (rotSea); sem o cenário 2D, a regra dá a fase
  function tiltOf(G) {
    if (typeof ConvesWorld !== 'undefined' && typeof ConvesWorld.rot === 'number') return { rot: ConvesWorld.rot, sea: ConvesWorld.rotSea || 0, a: ConvesWorld.aBg || 0 };
    const S = G && G.M && G.M.ruleId === 'pvvList' ? G.M.ruleS : null;
    const a = S ? S.a : 0, rot = a * 2.5 * Math.PI / 180;
    return { rot, sea: -0.6 * rot, a };
  }

  function mix3(P, k) {
    const t = Math.max(0, Math.min(1, k)), i = t <= 0.5 ? 0 : 1, u = t <= 0.5 ? t * 2 : t * 2 - 1;
    return [0, 1, 2].map(c => P[i][c] + (P[i + 1][c] - P[i][c]) * u);
  }

  // a luz e a neblina do Relevo seguem o Relógio (só a aparência: o núcleo continua dono das luzes)
  function dawnLook(G) {
    if (typeof Alvorada === 'undefined' || typeof Relevo === 'undefined' || !Relevo.amb) return;
    const k = Alvorada.smooth(G), L = Alvorada.tint(k), I = Alvorada.light(k);
    if (Relevo.scene && Relevo.scene.fog) Relevo.scene.fog.color.setRGB(...mix3(FOG_K, k).map(v => v / 255));
    Relevo.amb.color.setRGB(...mix3(AMB_K, k).map(v => v / 255));
    Relevo.amb.intensity = 1.9 + 0.4 * I;
    Relevo.sun.color.setRGB(L[0] / 255, L[1] / 255, L[2] / 255);
    Relevo.sun.intensity = 1.3 + 1.1 * I;
  }

  Relevo.define('conves', {
    fog: FOG_K[0], fogNear: 0, fogFar: 4200,
    light: { amb: AMB_K[0], ambI: 1.4, sun: [140, 160, 220], sunI: 1.4, dir: [0.5, 0.7, 0.6] },
    hitLight: [255, 200, 150],
    air: [
      { kind: 'mote', n: 120, color: [196, 214, 240], size: 3, fall: 8, sway: 30, wind: -60, front: 0.12, zMin: -2000, zMax: 500, opacity: 0.4 },
    ],

    build(R) {
      const T = R.T;
      const st = { gulls: [], scare: 0, phi: 0, vphi: 0, lastA: 0 };

      // bando: um desenho para os corpos e um para cada lado de asas (as matrizes andam no step)
      const none = [];
      for (let i = 0; i < GULLS; i++) none.push({ at: [0, -2000, 0], scale: 0.01 });
      st.body = R.many(gullBody(T), [255, 255, 255], none, { mat: vertexToon(R), ink: 1.4, inkColor: 0x1a2030 }).userData;
      st.wingL = R.many(gullWing(T, 1), [255, 255, 255], none, { mat: vertexToon(R), ink: 1.2, inkColor: 0x1a2030 }).userData;
      st.wingR = R.many(gullWing(T, -1), [255, 255, 255], none, { mat: vertexToon(R), ink: 1.2, inkColor: 0x1a2030 }).userData;
      for (const u of [st.body, st.wingL, st.wingR]) { u.mesh.frustumCulled = false; if (u.hull) u.hull.frustumCulled = false; }
      const rnd = R.rng(907);
      for (let i = 0; i < GULLS; i++) {
        st.gulls.push({
          r: 380 + rnd() * 420, h: (rnd() - 0.5) * 260, dz: (rnd() - 0.5) * 900, w: (0.22 + rnd() * 0.14) * (rnd() < 0.3 ? -1 : 1),
          a: rnd() * TAU, flap: rnd() * TAU, glide: rnd(), s: 1.9 + rnd() * 0.7, up: 0,
        });
      }

      // o lampião a prumo: pivô no alto (fora da vista), um pêndulo próprio que segue o mar e o empurrão dos golpes
      st.lampPivot = R.group({ at: [LAMP.x, LAMP.y + LAMP.rope, LAMP.z], layer: 'front' });
      const body = R.solid(lampGeo(T), [255, 255, 255], { parent: st.lampPivot, at: [0, -LAMP.rope, 0], mat: vertexToon(R), ink: 2, inkColor: 0x140e0a, layer: 'front' });
      R.solid(new T.CylinderGeometry(15, 15, 46, 8), [255, 214, 140], { parent: body, at: [0, -54, 0], mat: R.flat([255, 212, 136]), ink: false, layer: 'front' });
      R.solid(new T.SphereGeometry(7, 8, 6), [255, 248, 220], { parent: body, at: [0, -56, 0], mat: R.flat([255, 250, 226]), ink: false, layer: 'front' });
      st.halo = R.glow([255, 190, 110], 260, { parent: body, at: [0, -54, 0], opacity: 0.5, layer: 'front' });
      st.lamp = R.swing(st.lampPivot, { mass: 6, damp: 0.5, stiff: 1.2, axis: 'z', onKick: k => {
        if (st.rattleT > 0) return;
        st.rattleT = 0.4;
        R.sfx('lanternRattle', Math.min(0.7, 0.2 + k * 0.3), LAMP.x);
      } });
      st.lamp.wy = LAMP.y - 60;
      st.lampLight = R.light([255, 180, 100], 22000, 1100, { at: [LAMP.x, LAMP.y - 60, LAMP.z] });
      // a âncora içada: corrente de elos alternados num só desenho e a âncora na ponta (gira de leve em volta da corrente)
      st.anchorPivot = R.group({ at: [ANCHOR.x, ANCHOR.top, ANCHOR.z] });
      const len = ANCHOR.top - ANCHOR.ring, links = [];
      for (let i = 0, n = Math.floor(len / ANCHOR.link); i < n; i++) links.push({ at: [0, -i * ANCHOR.link - 8, 0], rot: [0, i % 2 ? Math.PI / 2 : 0, Math.PI / 2] });
      R.many(new T.TorusGeometry(8, 2.4, 4, 10), [58, 60, 70], links, { parent: st.anchorPivot, ink: 1.2, inkColor: 0x10141c });
      st.anchorBody = R.model('ancora', { parent: st.anchorPivot, at: [0, -len - 176 * ANCHOR.scale, 0], rot: [0, -0.5, 0], scale: ANCHOR.scale, ink: 2, inkColor: 0x10141c });
      st.anchor = R.swing(st.anchorPivot, { mass: 30, damp: 0.9, stiff: 1.4, axis: 'z', onKick: k => {
        if (st.chainT > 0) return;
        st.chainT = 0.5;
        R.sfx('chainRattle', Math.min(0.6, 0.15 + k * 0.25), ANCHOR.x);
      } });
      st.anchor.wy = ANCHOR.ring - 90;
      st.aphi = 0; st.vaphi = 0; st.chainT = 0;
      st.rattleT = 0; st.creakT = 0;
      st.m4 = new T.Matrix4(); st.m4b = new T.Matrix4(); st.d = new T.Object3D(); st.e = new T.Euler(); st.q = new T.Quaternion();
      st.v = new T.Vector3(); st.sc = new T.Vector3();
      return st;
    },

    reset(R, st) {
      st.scare = 0; st.phi = 0; st.vphi = 0; st.aphi = 0; st.vaphi = 0;
      for (const g of st.gulls) g.up = 0;
    },

    step(R, st, dt, t, G) {
      dawnLook(G);
      st.rattleT = Math.max(0, st.rattleT - dt); st.creakT = Math.max(0, st.creakT - dt);
      const tilt = tiltOf(G);
      // pêndulo do lampião: o prumo na tela é o do mar (θ = rot − rotSea); a mola segue com atraso e passa do ponto
      const target = (tilt.rot - tilt.sea) * 2.2;
      st.vphi += ((target - st.phi) * 5 - st.vphi * 1.1) * dt;
      st.phi += st.vphi * dt;
      st.lamp.base = st.phi;
      // a âncora é mais pesada: segue o mesmo prumo, mais devagar e passando mais do ponto; gira um pouco na corrente
      st.chainT = Math.max(0, st.chainT - dt);
      st.vaphi += ((target - st.aphi) * 2.4 - st.vaphi * 0.6) * dt;
      st.aphi += st.vaphi * dt;
      st.anchor.base = st.aphi;
      st.anchorBody.rotation.y = -0.5 + Math.sin(t * 0.37) * 0.25 + st.aphi * 0.8;
      // fim de cada bordo: o cabo range na retranca
      const mag = Math.abs(tilt.a);
      if (mag < Math.abs(st.lastA) && Math.abs(st.lastA) > 0.95 && st.creakT <= 0) {
        st.creakT = 3; R.sfx('woodCreak', 0.3, LAMP.x);
        R.sfx('chainRattle', 0.2, ANCHOR.x);
      }
      st.lastA = tilt.a;
      const flick = 0.85 + 0.1 * Math.sin(t * 13) + 0.05 * Math.sin(t * 31);
      st.lampLight.intensity = 22000 * flick;
      st.halo.material.opacity = 0.42 * flick;
      st.lampLight.position.set(LAMP.x + Math.sin(st.phi + st.lamp.a) * LAMP.rope, LAMP.y - 60, LAMP.z);
      // o bando gira no frame do mar (o navio joga por baixo dele)
      st.scare = Math.max(0, st.scare - dt * 0.35);
      gullsStep(st, dt, tilt.rot - tilt.sea);
    },

    onEvent(R, st, e) {
      const big = e.ko ? 3 : (e.big || 0);
      if ((e.type === 'hit' && big >= 2) || e.type === 'guardBreak' || e.type === 'pvvRailCrack') st.scare = Math.min(1, st.scare + 0.5);
      if (e.type === 'pvvRailBreak' || e.type === 'pvvOverboard' || e.type === 'superFlash' || e.type === 'cineFinal') st.scare = 1;
      if (e.type === 'pvvTilt') { st.vphi += 0.25 * (e.dir || 1); st.vaphi += 0.12 * (e.dir || 1); }
      // a amurada rachando ou partindo dá um tranco na âncora (o turco é preso nela)
      if (e.type === 'pvvRailCrack' || e.type === 'pvvRailBreak') { st.vaphi += 0.2 * (e.side || 1); R.sfx('metalClank', 0.3, ANCHOR.x); }
    },
  });

  function gullsStep(st, dt, seaRot) {
    const { m4, m4b, d, e, q, v, sc } = st;
    const cs = Math.cos(seaRot), sn = Math.sin(seaRot);
    st.gulls.forEach((g, i) => {
      const fast = 1 + st.scare * 1.8;
      g.a += g.w * dt * fast;
      g.up += ((st.scare * 420) - g.up) * dt * 0.8;
      // planeio e batida: a maior parte do tempo plana; o susto faz bater sem parar
      const gl = Math.sin(st.gulls.length * 0 + g.a * 2.3 + g.glide * 6) > 0.2 && st.scare < 0.3;
      g.flap += dt * (gl ? 1.5 : 11 + st.scare * 6);
      const wingA = gl ? 0.18 + Math.sin(g.flap) * 0.06 : Math.sin(g.flap) * 0.75;
      const r = g.r * (1 + st.scare * 0.5);
      let x = FLOCK.x + Math.cos(g.a) * r * 0.55, y = FLOCK.y + g.h + g.up + Math.sin(g.a * 3 + g.glide * 5) * 40;
      const z = FLOCK.z + g.dz * 0.4 + Math.sin(g.a) * r * 0.9;
      // o frame do mar gira em volta do centro do bando (o navio joga por baixo dele)
      const ox = x - FLOCK.x, oy = y - FLOCK.y;
      x = FLOCK.x + ox * cs - oy * sn; y = FLOCK.y + ox * sn + oy * cs;
      // direção do voo (tangente da elipse, comprida em profundidade: o bando vem e vai, mostrando o M das asas)
      const sw = Math.sign(g.w), heading = Math.atan2(-Math.cos(g.a) * 0.9 * sw, -Math.sin(g.a) * 0.55 * sw);
      e.set(-0.3 * sw + Math.sin(g.a * 2 + g.glide * 4) * 0.12, heading, seaRot + (gl ? 0 : Math.sin(g.flap) * 0.08), 'YXZ');
      q.setFromEuler(e);
      m4.compose(v.set(x, y, z), q, sc.set(g.s, g.s, g.s));
      setAt(st.body, i, m4);
      for (const side of [1, -1]) {
        d.position.set(-2, 4, side * 6);
        d.rotation.set(side * wingA, 0, 0);
        d.updateMatrix();
        m4b.multiplyMatrices(m4, d.matrix);
        setAt(side > 0 ? st.wingL : st.wingR, i, m4b);
      }
    });
    for (const u of [st.body, st.wingL, st.wingR]) { u.mesh.instanceMatrix.needsUpdate = true; if (u.hull) u.hull.instanceMatrix.needsUpdate = true; }
  }

  function setAt(u, i, m) {
    u.mesh.setMatrixAt(i, m);
    if (u.hull) u.hull.setMatrixAt(i, m);
  }
})();
