// Aparelho de alfaiate. As coordenadas dos pontos são as do esqueleto exibido, já com a
// escala do lutador e o tremor de impacto. O jogo de entradas nunca participa desta física.
'use strict';

const VSP_SELVEGES = [
  { id: 'train', anchor: [-14,-3], len: 81, spread: -0.56, width: [9,15,20,24,26,24,16,1] },
  { id: 'lining', anchor: [-4,0], len: 67, spread: -0.25, width: [8,12,15,19,20,16,11,1] },
  { id: 'apron', anchor: [8,-2], len: 55, spread: 0.22, width: [7,11,13,14,15,13,9,1] },
  { id: 'cord', anchor: [-26,5], len: 38, spread: -0.22, width: [1.3,1.3,1.2,1.1,1,1,1,1] },
  { id: 'tassel', anchor: [-23,8], len: 28, spread: -0.08, width: [1,1,1,1,1,1,1,1] },
];

function vspBodyAxis(origin, up, face, scale) {
  const dx = up[0] - origin[0], dy = up[1] - origin[1], n = Math.hypot(dx,dy);
  const x = n > 0.01 ? dx/n : 0, y = n > 0.01 ? dy/n : -1;
  return { origin, xx: -y * face * scale, xy: x * face * scale, yx: -x * scale, yy: -y * scale };
}
function vspAt(frame, x, y) {
  return [frame.origin[0]+frame.xx*x+frame.yx*y, frame.origin[1]+frame.xy*x+frame.yy*y];
}
function vspHeadAxis(S) {
  const face = Math.sign(S.face) || 1, dx = S.head[0]-S.neck[0], dy = S.head[1]-S.neck[1];
  return vspBodyAxis(S.head,[S.head[0]+dx,S.head[1]+dy],face,S.R.s);
}
function vspValidPoint(p) { return p && Number.isFinite(p[0]) && Number.isFinite(p[1]); }
function vspDistance(a,b) { return Math.hypot(b[0]-a[0],b[1]-a[1]); }

function vspPendulum(spec) {
  const count = spec.width.length - 1;
  return {
    spec, ready: false, points: [], angles: new Float64Array(count),
    speeds: new Float64Array(count), lastPin: null, lastVelocity: 0, natural: 0,
  };
}

// Os elos mantêm o comprimento das abas. As fileiras de fora têm menos
// rigidez e atrasam mais na virada. Só a barra pode roçar o piso.
function vspStepSelvage(chain, pin, S, F, reset, live) {
  const spec = chain.spec, face = Math.sign(S.face)||1, s = S.R.s;
  const xTravel = chain.lastPin ? (pin[0]-chain.lastPin[0])*face/s : 0;
  const kick = clamp(xTravel-chain.lastVelocity,-14,14);
  const isCord = spec.id === 'cord' || spec.id === 'tassel';
  const flight = Math.max(0,1-Math.abs(F.vy||0)/920) * (F.y < -12 ? 1 : 0);
  const toward = spec.spread > 0 ? 1 : -1;
  const opened = flight*(isCord ? 0.08 : 0.48)*toward;
  const backward = clamp(xTravel*0.034,-0.48,0.48);
  const len = spec.len*s/chain.angles.length;
  chain.natural = spec.len*s;
  const pts = [pin];
  for (let i = 0; i < chain.angles.length; i++) {
    const u = (i+1)/chain.angles.length;
    const rest = spec.spread * (0.58+0.90*u) + opened*u - backward*(0.5+u);
    const parent = i ? chain.angles[i-1] : rest;
    if (reset || !chain.ready) { chain.angles[i] = rest; chain.speeds[i] = 0; }
    else if (live) {
      const restoring = 0.09*(rest-chain.angles[i]) + 0.052*(parent-chain.angles[i]);
      const damping = isCord ? 0.86 : 0.76+u*0.06;
      chain.speeds[i] = clamp(chain.speeds[i]*damping + restoring - kick*0.007*u,-0.28,0.28);
      chain.angles[i] = clamp(chain.angles[i]+chain.speeds[i],-1.42,1.42);
    }
    const a = chain.angles[i], previous = pts[i], wantedY = previous[1]+Math.cos(a)*len;
    let dx = face*Math.sin(a)*len, y = wantedY;
    if (wantedY > -1*s && previous[1] <= 0) {
      y = Math.max(previous[1],-1*s);
      dx = face*toward*Math.sqrt(Math.max(0,len*len-(y-previous[1])**2));
    }
    pts.push([previous[0]+dx,y]);
  }
  chain.ready = pts.every(vspValidPoint);
  chain.points = chain.ready ? pts : [];
  if (live || reset) { chain.lastPin = pin; chain.lastVelocity = reset ? 0 : xTravel; }
}

// O fio passa pelos guias quando os pulsos se afastam. A inércia dobra o meio,
// e a folga acompanha o comprimento liberado pelo carretel inclusive no ápice.
function vspThreadBow(thread, a, b, s, slack, face, reset, live) {
  const dx = b[0]-a[0], dy = b[1]-a[1], d = Math.hypot(dx,dy);
  const mx = (b[0]+a[0])/2, my = (b[1]+a[1])/2;
  if (reset || !thread.ready) { thread.spring.reset(); thread.last = [mx,my]; }
  if (live) {
    thread.spring.kick(0,clamp((thread.last[0]-mx)*4,-60*s,60*s));
    thread.spring.kick(1,clamp((thread.last[1]-my)*4,-60*s,60*s));
    thread.spring.step(DT);
  }
  const hanging = [clamp(thread.spring.x[0],-12*s,12*s)-face*1.5*s,17*s+clamp(thread.spring.x[1],-11*s,11*s)];
  const size = Math.hypot(hanging[0],hanging[1]) || 1;
  const qx = hanging[0]/size, qy = hanging[1]/size;
  const segs = 9;
  function sample(bow, write) {
    let acc = 0, px = a[0], py = a[1];
    for (let j = 1; j <= segs; j++) {
      const u = j/segs, disp = 4*u*(1-u)*bow;
      const x = a[0]+u*dx+disp*qx, y = a[1]+u*dy+disp*qy;
      acc += Math.hypot(x-px,y-py); px = x; py = y;
      if (write) thread.points.push([x,y]);
    }
    return acc;
  }
  thread.natural = d + slack*s;
  let lo = 0, hi = d+slack*s;
  for (let i = 0; i < 9; i++) {
    const mid = (lo+hi)/2;
    if (sample(mid,false)>thread.natural) hi = mid;
    else lo = mid;
  }
  thread.points = [a]; sample(lo,true);
  thread.ready = thread.points.every(vspValidPoint);
  if (!thread.ready) thread.points = [];
  if (live || reset) thread.last = [mx,my];
}
function vspNewWorkingThread() {
  return { ready: false, points: [], spring: new VecSpring(2,3.2,0.58), natural: 0, last: [0,0] };
}
function vspNeedleJoints(S) {
  const a = (S.P[PX.swa]+S.P[PX.rot])*DEG, f = Math.sign(S.face)||1, s = S.R.s;
  const dir = [Math.cos(a)*f,Math.sin(a)], hand = S.hF;
  return {
    hand, dir, eye: [hand[0]-16*s*dir[0],hand[1]-16*s*dir[1]],
    tip: [hand[0]+54*s*dir[0],hand[1]+54*s*dir[1]],
  };
}
function vspStepWinder(ex, frame, S, F, reset, live) {
  const pin = vspAt(frame,-10,-3), f = Math.sign(S.face)||1;
  if (reset) { ex.reel.reset(); ex.lastSpeed = F.vx||0; ex.lastY = F.vy||0; }
  if (live) {
    ex.reel.kick(0,clamp(((ex.lastSpeed||0)-(F.vx||0))*f*0.23,-115,115));
    ex.reel.kick(1,clamp(((ex.lastY||0)-(F.vy||0))*0.062,-60,60));
    ex.reel.step(DT);
    ex.lastSpeed = F.vx||0; ex.lastY = F.vy||0;
  }
  ex.spoolAngle = -0.23 + clamp(ex.reel.x[0]*0.06,-0.47,0.47);
  ex.spool = [pin[0]+f*S.R.s*(clamp(ex.reel.x[0],-4,4)-3),pin[1]+S.R.s*(4+clamp(ex.reel.x[1],-3,4))];
}
function vspRigAttach() {
  const ex = {
    chains: VSP_SELVEGES.map(vspPendulum), threads: [vspNewWorkingThread(),vspNewWorkingThread()],
    lastHip: null, face: 0, reel: new VecSpring(2,2.5,0.36), spool: null, spoolAngle: 0,
    needleEye: null, needleTip: null, st: '', knot: null, travel: 0,
  };
  ex.step = (F,T,S,live) => {
    if (![S.hip,S.neck,S.head,S.hF,S.hB].every(vspValidPoint)) {
      for (const chain of [...ex.chains,...ex.threads]) chain.ready = false;
      ex.lastHip = null;
      return;
    }
    const f = Math.sign(S.face)||1, frame = vspBodyAxis(S.hip,S.neck,f,S.R.s), hood = vspHeadAxis(S);
    const reset = !ex.lastHip || ex.face !== f || vspDistance(ex.lastHip,S.hip)>115*S.R.s;
    vspStepWinder(ex,frame,S,F,reset,live);
    const needle = vspNeedleJoints(S);
    ex.needleEye = needle.eye; ex.needleTip = needle.tip;
    ex.chains.forEach((chain,i) => {
      const p = chain.spec.anchor;
      vspStepSelvage(chain,vspAt(i>2 ? hood : frame,p[0],p[1]),S,F,reset,live);
    });
    const tension = clamp(S.P[PX.glow],0,1);
    vspThreadBow(ex.threads[0],ex.spool,S.hB,S.R.s,5-3*tension,f,reset,live);
    vspThreadBow(ex.threads[1],S.hB,needle.eye,S.R.s,12-8*tension,f,reset,live);
    ex.knot = F.vspKnot || null; ex.st = F.st;
    ex.face = f; ex.lastHip = S.hip.slice();
    if (live) ex.travel += 1;
  };
  ex.hit = (event,damage) => {
    const impulse = clamp((damage||30)/450,0.04,0.26)*(event.dir||1)*ex.face;
    for (const chain of ex.chains) for (let i = 0; i < chain.speeds.length; i++) chain.speeds[i] += impulse*(i+1)/chain.speeds.length;
    ex.reel.kick(0,impulse*240);
  };
  ex.land = v => { ex.reel.kick(1,clamp(v*0.075,0,95)); };
  return ex;
}
VSP_DEF.look.attach = vspRigAttach;
