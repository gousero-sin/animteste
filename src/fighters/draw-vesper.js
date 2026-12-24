// O corte do manto lembra uma tesoura aberta. Debruns de cobre velho percorrem
// as bordas, mas a luz mais forte fica no olho esquerdo e na lâmina de obsidiana.
'use strict';

const VSP_PAINT = VSP_DEF.look.vsp;
const VSP_PATTERN_CACHE = new Map();
const VSP_PATH_VERBS = { M: 'moveTo', L: 'lineTo', C: 'bezierCurveTo', Q: 'quadraticCurveTo', Z: 'closePath' };

function vspPattern(ctx, pattern, ink, edge, width = 1.1) {
  let parts = VSP_PATTERN_CACHE.get(pattern);
  if (!parts) {
    parts = Array.from(pattern.matchAll(/([MLCQZ])([^MLCQZ]*)/g), match => [
      VSP_PATH_VERBS[match[1]], (match[2].match(/-?[\d.]+/g)||[]).map(Number),
    ]);
    VSP_PATTERN_CACHE.set(pattern,parts);
  }
  ctx.beginPath();
  for (const [verb,points] of parts) ctx[verb](...points);
  if (ink) { ctx.fillStyle = ink; ctx.fill(); }
  if (edge) { ctx.lineWidth = width; ctx.strokeStyle = edge; ctx.stroke(); }
}
function vspOval(c,x,y,rx,ry,fill,edge,width=1) {
  c.beginPath(); c.ellipse(x,y,rx,ry,0,0,Math.PI*2);
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (edge) { c.lineWidth=width; c.strokeStyle=edge; c.stroke(); }
}
function vspLine(c,pts,col,w) {
  if (pts.length<2) return;
  poly(c,pts); c.strokeStyle=col; c.lineWidth=w; c.stroke();
}
function vspSurface(c,f) {
  c.transform(f.xx,f.xy,f.yx,f.yy,f.origin[0],f.origin[1]);
}
function vspBone(c,a,b,sw,designLength,face) {
  const dx=b[0]-a[0], dy=b[1]-a[1], n=Math.hypot(dx,dy)||1;
  c.transform(sw*dy/n*face,-sw*dx/n*face,dx/designLength,dy/designLength,a[0],a[1]);
}
function vspPanelEdges(chain,s,f) {
  const pts = chain.points, outer=[], inner=[];
  for (let i=0;i<pts.length;i++) {
    const a=pts[Math.max(i-1,0)], b=pts[Math.min(i+1,pts.length-1)];
    const dx=b[0]-a[0], dy=b[1]-a[1], d=Math.hypot(dx,dy)||1;
    const w=s*chain.spec.width[i], nx=dy/d*f, ny=-dx/d*f;
    outer.push([pts[i][0]-nx*w,pts[i][1]-ny*w]);
    inner.push([pts[i][0]+nx*w*0.65,pts[i][1]+ny*w*0.65]);
  }
  return {outer,inner};
}
function vspFabric(c,chain,s,f) {
  if (!chain || !chain.ready) return;
  const P=VSP_PAINT,{outer,inner}=vspPanelEdges(chain,s,f);
  const id=chain.spec.id, train=id==='train', apron=id==='apron';
  const tint=train ? P.plum : apron ? P.wine : P.lining;
  poly(c,outer.concat(inner.slice().reverse())); c.closePath(); c.fillStyle=tint; c.fill();
  c.lineWidth=1.9*s; c.strokeStyle=P.ink; c.stroke();
  const row = t => outer.map((p,i)=>[p[0]+(inner[i][0]-p[0])*t,p[1]+(inner[i][1]-p[1])*t]);
  poly(c,row(0.12).concat(row(0.28).reverse())); c.closePath(); c.fillStyle=train?P.damson:P.rust; c.fill();
  poly(c,row(0.54).slice(1).concat(inner.slice(1).reverse())); c.closePath(); c.fillStyle=train?P.black:apron?P.plum:P.damson; c.fill();
  vspLine(c,row(0.1),P.binding,1.1*s);
  vspLine(c,row(0.35).slice(0,-2),train?P.wine:P.rust,1.3*s);
  vspLine(c,inner.slice(2,-1),P.bronze,0.85*s);
  // Três pregas na barra reproduzem as marcas de encaixe de um molde de papel.
  for (let i=3;i<6;i++) {
    const h=row(0.2)[i], j=row(0.4)[i+1], m=row(0.66)[i];
    vspLine(c,[h,j,m],i===5?P.copper:P.binding,(i===5?1.35:0.9)*s);
  }
}
function vspPendant(c,chain,s) {
  if (!chain || !chain.ready) return;
  const P=VSP_PAINT,pts=chain.points,a=pts[pts.length-2],b=pts[pts.length-1];
  vspLine(c,pts,P.ink,3.6*s); vspLine(c,pts,P.binding,1.45*s);
  c.save(); c.translate(b[0],b[1]); c.rotate(Math.atan2(b[1]-a[1],b[0]-a[0])-Math.PI/2); c.scale(s,s);
  if (chain.spec.id==='cord') {
    vspPattern(c,'M-2 -5 Q0 -7 2 -5 L3 -1 L2 2 L4 8 L1 12 L-2 9 L-4 10 L-3 3 Z',P.lining,P.ink,1.2);
    vspPattern(c,'M-2 0 L2 -1 M0 3 L0 8',null,P.copper,1.1);
  } else {
    vspPattern(c,'M0 -4 L3 -1 L2 4 L0 7 L-3 1 Z',P.bronze,P.ink,1);
    vspPattern(c,'M0 -2 L1 1 L0 4',null,P.copper,0.9);
  }
  c.restore();
}
function vspLeg(c,S,front) {
  const P=VSP_PAINT,k=front?S.kF:S.kB,foot=front?S.fF:S.fB,s=S.R.s,f=Math.sign(S.face)||1;
  c.save(); vspBone(c,S.hip,k,s,43,f);
  vspPattern(c,'M-9 -4 Q0 -9 10 -3 Q14 9 10 22 L8 30 L9 36 L5 45 L-5 46 L-9 40 L-7 33 Q-14 18 -9 -4 Z',front?P.wine:P.plum,P.ink,1.9);
  vspPattern(c,'M-6 2 L-3 5 Q-7 20 -3 26 L-4 37 M8 19 Q2 31 -2 32',null,front?P.rust:P.damson,1.2);
  c.restore(); c.save(); vspBone(c,k,foot,s,42,f);
  vspPattern(c,'M-5 -5 Q0 -8 6 -4 L9 0 Q8 7 5 10 L7 14 L5 27 L3 42 L-4 42 L-7 31 L-7 11 L-9 7 Z',front?P.black:P.plum,P.ink,1.8);
  vspPattern(c,'M-8 4 L-4 1 L7 0 L7 5 L-2 9 L-7 9 Z',front?P.rust:P.damson,P.ink,0.9);
  vspPattern(c,'M-5 12 L2 9 L3 27 L0 36 L-3 31 Z',front?P.wine:P.black);
  vspPattern(c,'M-6 16 L5 12 M-5 21 L5 17 M-4 26 L5 22',null,front?P.binding:P.rust,0.9);
  vspPattern(c,'M5 8 L2 23 L3 37',null,P.bronze,0.85);
  c.restore(); c.save();
  const planted = foot[1] > -3*s, ankleAngle = Math.atan2((foot[0]-k[0])*f,foot[1]-k[1]);
  c.translate(foot[0],foot[1]); c.scale(f*s,s); c.rotate(planted?0:clamp(-ankleAngle*0.7,-1.3,1.3));
  vspPattern(c,'M-6 -10 Q-2 -12 4 -9 L6 -6 Q10 -4 17 -6 Q22 -7 23 -10 Q23 -3 17 -1 L5 1 L-2 0 L-5 2 L-8 1 L-8 -4 Z',P.black,P.ink,1.6);
  vspPattern(c,'M-6 -8 Q0 -6 4 -8 L7 -4 L4 -2 L-4 -5 Z',front?P.damson:P.wine);
  vspPattern(c,'M-8 -1 L-3 -1 L0 -2 Q12 0 21 -5',null,front?P.worn:P.rust,1.2);
  c.restore();
}
function vspDoublet(c,S) {
  const P=VSP_PAINT,f=Math.sign(S.face)||1,s=S.R.s;
  c.save(); vspSurface(c,vspBodyAxis(S.hip,S.neck,f,s));
  // Os ombros raglãs afinam na cintura. A gola de baixo termina em dois bicos.
  vspPattern(c,'M-9 -52 L-25 -65 Q-24 -52 -19 -44 L-27 -39 L-18 -38 L-14 -28 L-13 -7 L-20 4 L-11 10 L8 7 L17 1 L14 -13 Q23 -36 16 -48 L25 -59 L12 -54 Z',P.plum,P.ink,2.2);
  vspPattern(c,'M-24 -62 L-16 -51 Q-11 -46 -4 -44 L-8 -54 Z',P.rust);
  vspPattern(c,'M-17 -45 L-23 -43 L-16 -41 L-13 -32 L-6 -29 L-9 -39 Z',P.damson);
  vspPattern(c,'M1 -51 Q9 -56 17 -48 Q20 -42 17 -34 L13 -20 L10 -11 L8 -4 L0 -2 L-3 -14 Z',P.wine,P.ink,1.1);
  vspPattern(c,'M-10 -51 Q-7 -39 9 -30 Q3 -20 -6 -5 L-12 -6 L-12 -15 Q-6 -26 -1 -31 Q-13 -41 -14 -46 Z',P.damson,P.ink,1.3);
  vspPattern(c,'M-11 -48 Q-6 -36 8 -31 Q2 -21 -7 -8',null,P.binding,1.45);
  vspPattern(c,'M-10 -44 Q-6 -37 4 -33 M1 -25 L-6 -14',null,P.worn,0.65);
  vspPattern(c,'M11 -30 Q14 -32 17 -32 M10 -25 L15 -26 M8 -20 L14 -21',null,P.bronze,1.3);
  vspPattern(c,'M-13 -23 L-6 -28 M-13 -19 L-9 -22',null,P.rust,1);
  // Dois reforços de couro se sobrepõem e terminam em cortes oblíquos.
  vspPattern(c,'M-14 -10 Q0 -5 13 -13 L15 -7 Q6 0 -13 -3 Z',P.walnut,P.ink,1.5);
  vspPattern(c,'M-14 -5 Q-3 -8 12 -7 L14 -2 L2 3 L-15 2 Z',P.black,P.ink,1.3);
  vspPattern(c,'M-13 -9 Q-2 -6 10 -10 M-11 1 L0 0',null,P.bronze,1);
  vspPattern(c,'M1 -5 L7 -8 L11 -6 L10 -2 L4 1 L1 -1 Z',P.bronze,P.ink,0.9);
  vspPattern(c,'M4 -4 L7 -5 L8 -4 L6 -2 L4 -2 Z',P.black);
  c.restore();
}
function vspHood(c,S) {
  const P=VSP_PAINT;
  c.save(); vspSurface(c,vspHeadAxis(S));
  // O capuz tem corte de lado e uma quina no alto. Um filete recortado
  // destaca a crista contra a pedra clara. Só um olho aparece na abertura.
  vspPattern(c,'M-16 17 Q-23 13 -25 7 L-34 9 Q-32 1 -29 -7 L-33 -13 Q-25 -16 -17 -22 L-12 -26 Q-7 -30 4 -28 Q18 -26 23 -15 L29 -10 Q26 -5 21 -4 L18 9 L13 18 L5 22 L-4 21 Z',P.plum,P.ink,2.1);
  vspPattern(c,'M-33 7 L-27 -6 L-30 -12 Q-21 -15 -13 -22 Q-8 -28 2 -27 Q8 -27 13 -24 Q-1 -23 -6 -17 L-17 -10 L-18 -3 Z',P.damson);
  vspPattern(c,'M-28 -12 Q-18 -17 -11 -23 Q-6 -28 2 -27',null,P.worn,1.35);
  vspPattern(c,'M-21 -8 Q-12 -10 -8 -16 Q-1 -23 10 -24 M-29 4 Q-22 -1 -15 -3',null,P.rust,0.95);
  vspPattern(c,'M-21 10 Q-12 -3 -3 -8 Q11 -18 25 -12 L28 -10 L23 -5 Q13 -7 9 -3 L5 11 L9 18 L2 21 L-8 18 Z',P.black,P.ink,1.4);
  // O fio metálico fecha uma fratura na máscara de porcelana em meia-lua.
  vspPattern(c,'M-3 3 Q2 3 7 -2 Q11 3 17 2 L21 0 L20 6 L23 9 L19 11 Q20 16 16 18 L9 23 Q2 20 -2 16 L-7 9 Z',P.ceramic,P.ink,1.2);
  vspPattern(c,'M-6 9 L0 5 Q2 11 7 15 L10 21 Q3 19 -1 15 Z',P.smoke);
  vspPattern(c,'M8 1 Q12 5 18 3 L17 6 L12 7 Z',P.pearl);
  vspPattern(c,'M17 7 L21 9 L18 10 M12 17 L16 15',null,P.shade,1);
  vspPattern(c,'M-2 8 L3 10 L2 13 L7 14 L8 18 L13 19',null,P.shade,1.25);
  vspPattern(c,'M0 7 L-1 10 M4 9 L2 12 M4 12 L3 15 M8 13 L6 16 M11 17 L9 20',null,P.copper,1.1);
  vspPattern(c,'M3 -3 Q10 -10 22 -8 Q17 -3 13 -2 Q8 -1 3 -3 Z',P.ink);
  vspPattern(c,'M8 -4 Q15 -8 20 -7 Q16 -4 12 -3 Z',P.violet);
  vspPattern(c,'M15 -6 L17 -6 L15 -4 L14 -4 Z',P.fire);
  vspPattern(c,'M-19 6 Q-10 -4 -1 -9 Q12 -18 25 -13 L28 -10 Q12 -14 1 -6 L-12 5 L-17 12 Z',P.rust,P.ink,0.9);
  vspPattern(c,'M-16 5 Q-9 -3 1 -9 Q13 -16 23 -13',null,P.worn,1.1);
  vspPattern(c,'M-25 6 L-21 2 L-17 4 L-20 9 L-24 10 Z',P.bronze,P.ink,1);
  vspOval(c,-21,6,1.25,1.25,P.copper);
  c.restore();
}
function vspSleeve(c,S,front) {
  const P=VSP_PAINT,f=Math.sign(S.face)||1,s=S.R.s,el=front?S.eF:S.eB,hand=front?S.hF:S.hB;
  c.save(); vspBone(c,S.sh,el,s,32,f);
  vspPattern(c,'M-8 -5 Q-10 -10 -1 -10 Q8 -10 10 -3 Q12 2 10 8 L12 23 L8 35 L-5 37 L-11 32 L-10 24 Q-13 10 -8 -5 Z',front?P.wine:P.plum,P.ink,1.7);
  vspPattern(c,'M-8 -3 Q-5 -9 1 -8 Q8 -8 10 -2 L8 5 L3 8 L-8 3 Z',front?P.damson:P.wine,P.ink,1.25);
  vspPattern(c,'M-7 -2 Q-4 -8 2 -7 M-7 3 Q0 1 5 5 L9 2',null,front?P.binding:P.rust,1);
  vspPattern(c,'M-8 9 L-4 12 L-3 24 L-6 29 M8 10 L5 17',null,front?P.rust:P.damson,1);
  // A marca de alfaiate no ombro da frente tem um laço e um corte na base.
  if (front) {
    vspPattern(c,'M-3 -3 Q0 -7 3 -3 Q2 0 -3 -1 L4 2',null,P.copper,0.9);
  }
  c.restore(); c.save(); vspBone(c,el,hand,s,32,f);
  vspPattern(c,'M-7 -3 Q0 -6 7 -4 L8 1 L6 8 L8 23 L7 28 L9 34 L1 31 L-7 35 L-10 30 L-8 15 L-9 6 Z',front?P.plum:P.black,P.ink,1.8);
  vspPattern(c,'M-7 3 Q-3 8 3 5 L6 3 M-7 13 L-2 10 L4 11 M-7 18 L-3 15',null,P.damson,1.3);
  vspPattern(c,'M-8 25 L6 20 L7 24 L-8 30 Z',P.rust,P.ink,1);
  vspPattern(c,'M-8 28 L7 23 M-8 33 L0 29 L7 31',null,front?P.worn:P.bronze,0.9);
  c.restore();
}
function vspHand(c,S,front) {
  const P=VSP_PAINT,s=S.R.s,f=Math.sign(S.face)||1,hand=front?S.hF:S.hB;
  c.save(); c.translate(hand[0],hand[1]); c.scale(f*s,s);
  if (front) {
    c.rotate((S.P[PX.swa]+S.P[PX.rot])*DEG);
    vspPattern(c,'M-6 -3 Q-3 -6 1 -5 L5 -3 L6 0 L4 1 L4 4 L1 6 L-5 5 L-8 1 Z',P.smoke,P.ink,1.2);
    vspPattern(c,'M-6 -3 L-2 -5 L2 -3 L-2 0 Z',P.ceramic);
    vspPattern(c,'M0 -4 L3 -5 L7 -3 L7 -1 L4 0 L0 -1 Z',P.ceramic,P.ink,0.85);
    vspPattern(c,'M0 1 L4 0 M-1 4 L3 3',null,P.pearl,0.85);
  } else {
    vspPattern(c,'M-6 -4 Q-3 -6 1 -4 L4 -4 L9 -7 Q11 -7 10 -5 L5 0 L2 2 L7 1 L11 -2 Q13 -2 12 0 L9 3 L2 6 L-3 5 L-6 2 Z',P.ceramic,P.ink,1.25);
    vspPattern(c,'M-5 0 L-1 2 L2 1 M-2 4 L2 4',null,P.smoke,0.95);
    vspPattern(c,'M3 -3 L5 -2',null,P.copper,1.8);
  }
  c.restore();
}
function vspNeedle(c,S) {
  const P=VSP_PAINT,s=S.R.s,f=Math.sign(S.face)||1;
  c.save(); c.translate(S.hF[0],S.hF[1]); c.scale(f*s,s); c.rotate((S.P[PX.swa]+S.P[PX.rot])*DEG);
  // O olho da agulha é vazado. Os dois chanfros fecham numa ponta assimétrica,
  // e o de trás contorna a abertura como uma ferradura.
  vspPattern(c,'M-8 -2 L8 -4 L24 -3 L54 -1 L44 1 L18 3 L4 3 L-9 2 Z',P.obsidian,P.ink,1.45);
  vspPattern(c,'M-7 -1 L10 -3 L23 -2 L53 -1 L17 0 Z',P.silver);
  vspPattern(c,'M4 1 L20 1 L44 0 L15 2 Z',P.facet);
  vspPattern(c,'M-8 -2 Q-13 -7 -19 -5 Q-26 -3 -23 2 Q-20 7 -14 5 Q-9 4 -7 2',null,P.ink,4);
  vspPattern(c,'M-8 -2 Q-13 -7 -19 -5 Q-26 -3 -23 2 Q-20 7 -14 5 Q-9 4 -7 2',null,P.bronze,2.2);
  vspPattern(c,'M-22 -2 Q-20 -6 -14 -4 M-18 5 Q-12 5 -9 2',null,P.copper,1.05);
  vspPattern(c,'M7 -3 L5 2 M10 -3 L8 2 M13 -3 L11 2',null,P.bronze,1.05);
  c.restore();
}
function vspWinder(c,ex,S) {
  if (!ex || !ex.spool) return;
  const P=VSP_PAINT,s=S.R.s,f=Math.sign(S.face)||1;
  c.save(); c.translate(...ex.spool); c.scale(f*s,s); c.rotate(ex.spoolAngle);
  vspPattern(c,'M-9 -5 Q-12 -6 -11 -9 Q-10 -12 -6 -11 L7 -8 Q11 -7 10 -4 Q9 -2 7 -2 L6 6 Q10 8 8 10 L4 11 L-9 8 Q-12 7 -11 4 L-8 3 Z',P.walnut,P.ink,1.6);
  vspPattern(c,'M-7 -6 L7 -3 L5 6 L-9 3 Z',P.damson);
  vspPattern(c,'M-7 -5 L6 -2 M-7 -2 L5 0 M-8 0 L5 3 M-8 2 L4 5',null,P.copper,1.1);
  vspPattern(c,'M-10 -9 Q-8 -12 -4 -10 L7 -7 M-10 6 L4 9 L7 8',null,P.worn,1.2);
  vspOval(c,-5,-8,2,0.95,P.ink);
  c.restore();
}
function vspWorkingLine(c,thread,s) {
  if (!thread || !thread.ready) return;
  vspLine(c,thread.points,'#251827',2.7*s);
  vspLine(c,thread.points,VSP_PAINT.copper,1.15*s);
}
function vspLayer(c,S,paint) {
  c.save(); c.globalAlpha*=S.P[PX.vis]; c.lineJoin='round'; c.lineCap='round'; paint(); c.restore();
}
Object.assign(VSP_DEF.look,{
  drawBack(c,S,view) {
    const ex=view.extra,s=S.R.s,f=Math.sign(S.face)||1;
    if (!ex) return;
    vspLayer(c,S,()=>{
      vspFabric(c,ex.chains[0],s,f); vspFabric(c,ex.chains[1],s,f);
      vspPendant(c,ex.chains[3],s); vspPendant(c,ex.chains[4],s);
    });
  },
  drawBody(c,S,view) {
    vspLayer(c,S,()=>{
      vspLeg(c,S,false); vspSleeve(c,S,false); vspHand(c,S,false);
      vspLeg(c,S,true); vspDoublet(c,S);
      const ex=view.extra;
      if (ex) {
        vspFabric(c,ex.chains[2],S.R.s,Math.sign(S.face)||1);
        vspWinder(c,ex,S);
        vspWorkingLine(c,ex.threads[0],S.R.s);
      }
      vspHood(c,S);
    });
  },
  drawFront(c,S,view) {
    vspLayer(c,S,()=>{
      vspSleeve(c,S,true);
      if (view.extra) vspWorkingLine(c,view.extra.threads[1],S.R.s);
      vspNeedle(c,S); vspHand(c,S,true);
      if (view.extra && view.extra.knot && view.extra.knot.mode) vspHandKnot(c,S,view.extra);
    });
  },
});
