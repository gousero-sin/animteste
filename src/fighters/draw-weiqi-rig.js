// Aparato da vista. As duas abas e a manga têm comprimentos fixos e articulações em mola.
// Um pêndulo curto sustenta a tigela. A tampa, quando se solta no KO, ganha uma física só visual.
'use strict';

const WQI_COLOR = WQI_DEF.look.wqi;

function wqiVFrame(origin, end, face) {
  const dx = end[0] - origin[0], dy = end[1] - origin[1], len = Math.hypot(dx, dy) || 1;
  return { origin, ux: dx / len, uy: dy / len, nx: dy / len * face, ny: -dx / len * face, len };
}

function wqiVPoint(frame, along, across) {
  return [
    frame.origin[0] + frame.ux * along + frame.nx * across,
    frame.origin[1] + frame.uy * along + frame.ny * across,
  ];
}

function wqiVMix(p, q, t) { return [lerp(p[0], q[0], t), lerp(p[1], q[1], t)]; }

function wqiVMass(a, b, c) { return { value: a, velocity: b, previous: c }; }

function wqiVSpring(mass, want, stiffness, damping, low, high, live) {
  if (!Number.isFinite(mass.value) || !Number.isFinite(mass.velocity)) {
    mass.value = clamp(want, low, high);
    mass.velocity = 0;
  }
  if (!live) return mass.value;
  mass.velocity = mass.velocity * damping + (want - mass.value) * stiffness;
  mass.value = clamp(mass.value + mass.velocity, low, high);
  return mass.value;
}

// Cria seções com largura controlada a cada lado do centro. A orientação de cada seção
// é bissetriz das vizinhas, de forma que a mudança de direção não cruza as faixas bordadas.
function wqiVSections(points, widths, face, s) {
  return points.map((point, i) => {
    const first = points[Math.max(0, i - 1)], last = points[Math.min(i + 1, points.length - 1)];
    const ref = wqiVFrame(first, last, face);
    const w = widths[i] * s;
    return {
      center: point,
      left: [point[0] + ref.nx * w, point[1] + ref.ny * w],
      right: [point[0] - ref.nx * w, point[1] - ref.ny * w],
    };
  });
}

function wqiVCloth(segments, widths) {
  return { segments, widths, springs: segments.map(() => wqiVMass(0, 0, 0)), points: [], rows: [], ready: false };
}

// down: ângulo (rad) do "para baixo" do pano em relação ao eixo y do mundo. Em pé vale 0; deitado, o pano cai ao
// longo do corpo (do quadril para os pés) em vez de ficar em pé contra o piso. flat (0..1) achata a largura.
function wqiVStepCloth(piece, root, steer, scale, face, live, down = 0, flat = 0) {
  if (!piece.ready || piece.points.some(p => !Number.isFinite(p[0]) || !Number.isFinite(p[1]))) {
    piece.springs = piece.segments.map(() => wqiVMass(steer, 0, steer));
    piece.ready = true;
  }
  const points = [root];
  for (let i = 0; i < piece.segments.length; i++) {
    const prev = piece.springs[Math.max(0, i - 1)].value;
    const want = i === 0 ? steer : lerp(prev, steer, 0.33);
    const target = wqiVSpring(piece.springs[i], want, 0.30 - i * 0.045, 0.64, -1.08, 1.08, live);
    const angle = clamp(target, prev - 0.45, prev + 0.45);
    const l = piece.segments[i] * scale;
    const p = points[i];
    // O cone mantém cada segmento para baixo. No contato a aba abre rente ao piso.
    const spare = Math.max(0, -3 - p[1]);
    if (down === 0) {
      const cos = clamp(Math.cos(angle), 0, Math.min(1, spare / l));
      const sin = (Math.sign(angle) || face) * Math.sqrt(Math.max(0, 1 - cos * cos));
      points.push([p[0] + sin * l, p[1] + cos * l]);
      continue;
    }
    // deitado: o cone gira para o eixo do corpo e o piso só segura o ponto (nada atravessa a linha do chão)
    const a2 = clamp(angle, -1.2, 1.2) + down;
    points.push([p[0] + Math.sin(a2) * l, Math.min(-2, p[1] + Math.cos(a2) * l)]);
  }
  piece.points = points;
  piece.rows = wqiVSections(points, piece.widths, face, scale * (1 - 0.7 * flat));
  // nenhuma borda passa da linha do piso (a bainha só encosta)
  for (const r of piece.rows) { r.left[1] = Math.min(-1, r.left[1]); r.right[1] = Math.min(-1, r.right[1]); }
}

function wqiVStepSleeve(ex, S, F, face, s, live) {
  const fore = wqiVFrame(S.eB, S.hB, face);
  const cuff = wqiVMix(S.eB, S.hB, 0.84);
  const elbow = wqiVMix(S.sh, S.eB, 0.91);
  const wristNormal = fore.ny < 0 ? -1 : 1;
  const hang = ex.sleeveHang;
  const wristV = ex.lastWrist ? (S.hB[0] - ex.lastWrist[0]) : 0;
  const drift = wqiVSpring(hang, clamp(-F.vx / 1000 - wristV * 0.055, -1, 1),
    0.19, 0.68, -1.06, 1.06, live);
  const root = [
    elbow[0] + fore.nx * wristNormal * 5 * s,
    elbow[1] + fore.ny * wristNormal * 5 * s,
  ];
  wqiVStepCloth(ex.sleeve, root, drift, s, face, live);
  ex.cuff = cuff;
  ex.lastWrist = S.hB;
}

function wqiVStepBowl(ex, S, F, frame, s, live) {
  const anchor = wqiVPoint(frame, frame.len * 0.13, 15 * s);
  const prev = ex.anchor || anchor;
  const drag = clamp(-(anchor[0] - prev[0]) / (15 * s), -0.85, 0.85);
  if (Math.abs(anchor[0] - prev[0]) > 100 * s) {
    ex.swing.value = 0;
    ex.swing.velocity = 0;
    ex.lid.value = 0;
    ex.lid.velocity = 0;
    ex.sleeve.ready = false;
  }
  const swing = wqiVSpring(ex.swing, drag - F.vx / 1800, 0.14, 0.69, -0.95, 0.95, live);
  ex.anchor = anchor;
  const neck = [anchor[0] + 8 * s * Math.sin(swing), anchor[1] + 8 * s * Math.cos(swing)];
  const base = [anchor[0] + 19 * s * Math.sin(swing), anchor[1] + 19 * s * Math.cos(swing)];
  ex.bowl = [anchor, neck, base, swing];
  const open = (F.st === 'cine' && F.af >= 110 && F.af <= 143) || (F.mv === 'SD~C' && F.mf < WQI_CAPTURE_FRAME);
  const lift = wqiVSpring(ex.lid, open ? 0.34 : Math.abs(ex.swing.velocity) * 0.14, 0.23, 0.62, -0.05, 0.48, live);
  if (F.st === 'ko' && !ex.freeLid) {
    ex.freeLid = { x: base[0], y: base[1] - 9 * s, vx: -wqiVFace(S) * 3.2, vy: -4.8, t: 0, a: swing };
  }
  if (ex.freeLid && live) {
    const lid = ex.freeLid;
    lid.t++;
    lid.vy += 0.50;
    lid.x += lid.vx;
    lid.y += lid.vy;
    lid.a += lid.vx * 0.09;
    if (lid.y > -3 * s) { lid.y = -3 * s; lid.vy *= -0.37; lid.vx *= 0.78; }
  }
  ex.lift = lift;
}

function wqiVFace(S) { return Math.sign(S.face) || 1; }

function wqiVStepHair(ex, S, F, live) {
  const head = S.head;
  const dx = ex.head ? head[0] - ex.head[0] : 0;
  ex.head = head;
  wqiVSpring(ex.pin, clamp(-dx * 0.047 - F.vx * 0.00052, -0.55, 0.55), 0.2, 0.66, -0.64, 0.64, live);
}

function wqiLookAttach(view) {
  const ex = {
    view, t: 0, F: null, bowl: null, freeLid: null, lift: 0,
    robe: [wqiVCloth([16, 15, 13, 10], [9, 12, 15, 18, 20]), wqiVCloth([15, 15, 13, 10], [10, 13, 16, 19, 22])],
    sleeve: wqiVCloth([12, 11, 9, 7], [8, 12, 13, 12, 8]),
    sleeveHang: wqiVMass(0, 0, 0), swing: wqiVMass(0, 0, 0), lid: wqiVMass(0, 0, 0), pin: wqiVMass(0, 0, 0),
  };
  ex.step = (F, T, S, live) => {
    if (F.st === 'intro' && ex.F?.st !== 'intro' || (ex.round !== F.wqiRound && F.wqiRound !== undefined)) {
      ex.freeLid = null;
      ex.round = F.wqiRound;
    }
    ex.F = F;
    if (live) ex.t++;
    const face = wqiVFace(S);
    const frame = wqiVFrame(S.hip, S.neck, face);
    const s = S.R.s * (S.k || 1);
    const pressure = clamp(F.vx / 920, -0.61, 0.61);
    const thrust = Math.max(0, -F.vy || 0) / 3800;
    const knee = clamp((S.kF[0] - S.hip[0]) / (65 * s), -0.6, 0.6);
    const back = -0.34 * face - pressure - thrust * face;
    const front = 0.41 * face - pressure * 0.55 + knee * 0.5;
    // corpo deitado (nocaute, caído, levantando): o "para baixo" das abas segue do pescoço para o quadril e além
    const lying = clamp((0.75 + frame.uy) / 0.6, 0, 1);
    const down = lying > 0 ? lying * Math.atan2(-frame.ux, -frame.uy) : 0;
    // sentado ou de joelhos (quadril mais baixo que o comprimento da aba): o pano assenta no piso, então a largura
    // vertical das faixas achata junto, senão as duas abas abrem como uma gravata-borboleta em pé
    const seat = clamp(1 - -S.hip[1] / (50 * s), 0, 1), flat = Math.max(lying, seat);
    wqiVStepCloth(ex.robe[0], wqiVPoint(frame, 10 * s, 12 * s), back * (1 - lying), s, face, live, down, flat);
    wqiVStepCloth(ex.robe[1], wqiVPoint(frame, 9 * s, -9 * s), front * (1 - lying), s, face, live, down, flat);
    wqiVStepSleeve(ex, S, F, face, s, live);
    wqiVStepBowl(ex, S, F, frame, s, live);
    wqiVStepHair(ex, S, F, live);
    void T;
  };
  ex.hit = (e, damage) => {
    const motion = (e.dir || 1) * (0.05 + Math.min(damage, 120) / 380);
    ex.sleeveHang.velocity += motion;
    ex.swing.velocity += motion * 0.72;
    ex.pin.velocity += motion * 0.8;
    for (const piece of ex.robe) piece.springs[0].velocity += motion;
  };
  return ex;
}
