// A marca da mão repete a da régua: dois alfinetes na Subida, três na Queda.
// No estojo fechado vê-se só o olho vazio da agulha e o primeiro trecho do fio.
'use strict';

function vspKnotMark(c,mode,colour) {
  const P=VSP_PAINT;
  if (!mode) {
    vspPattern(c,'M-7 4 Q-10 1 -6 -2 L-1 -6 Q2 -8 5 -5 Q7 -3 4 0 L-2 5 Q-5 7 -7 4 Z',null,colour,2);
    vspPattern(c,'M0 0 L8 -7 M-7 6 L-9 8',null,P.copper,1.2);
    return;
  }
  if (mode==='up') {
    vspPattern(c,'M-9 5 Q-9 8 -5 7 Q0 5 1 1 L5 -8 M7 5 Q9 4 7 1 L5 -2',null,colour,1.75);
    vspPattern(c,'M-8 2 L-5 -6 L-3 2 L-5 0 Z M-1 -1 L5 -11 L5 -2 L3 -4 Z',colour,P.ink,0.7);
    vspPattern(c,'M-7 5 Q-4 2 0 3 M1 0 L3 -4',null,P.pearl,0.85);
  } else {
    vspPattern(c,'M-9 -5 Q-6 -9 -2 -6 Q1 -3 -1 0 Q-4 2 -6 0 M-4 -6 Q3 -10 8 -5 Q10 -2 6 1',null,colour,1.75);
    vspPattern(c,'M-10 -1 L-5 6 L-5 -2 L-7 0 Z M-3 0 L1 11 L3 -1 L0 2 Z M5 -2 L5 6 L10 -3 L7 -1 Z',colour,P.ink,0.7);
    vspPattern(c,'M-7 -4 L-5 -4 M-1 2 L1 6 M6 -4 L8 -4',null,P.pearl,0.85);
  }
}
function vspHandKnot(c,S,ex) {
  const P=VSP_PAINT,f=Math.sign(S.face)||1,s=S.R.s;
  const k=ex.knot,up=k.mode==='up',x=S.hF[0]+f*8*s,y=S.hF[1]+(up?-13:13)*s;
  c.save(); c.translate(x,y); c.scale(f*s*0.82,s*0.82);
  c.globalAlpha*=0.86+0.12*Math.sin(ex.travel*0.12);
  const colour=up?P.violet:P.copper;
  vspOval(c,0,0,11,11,'rgba(28,16,32,0.82)');
  vspKnotMark(c,k.mode,colour);
  c.restore();
}
function vspHudRead(F) {
  const k=F && F.vspKnot;
  return {
    mode:k && k.left>0 && (k.mode==='up' || k.mode==='down') ? k.mode : null,
    remaining:clamp((k && k.left || 0)/VSP_KNOT_LIFE,0,1),
    reload:clamp((k && k.cooldown || 0)/VSP_KNOT_COOLDOWN,0,1),
  };
}
function vspHudLabel(M,F) {
  const state=vspHudRead(F),P=VSP_PAINT;
  if (state.mode==='up') return {text:'NÓ · SUBIDA',color:P.fire};
  if (state.mode==='down') return {text:'NÓ · QUEDA',color:P.copper};
  return {text:state.reload?'REBOBINANDO':'NÓ DISPONÍVEL',color:state.reload?P.ceramic:P.pearl};
}
function vspHudDraw(c,M,F,B) {
  const k=vspHudRead(F),P=VSP_PAINT,scale=B.K,left=B.side===0;
  const w=Math.max(32,Math.min(135,(B.w/scale)*0.48)),h=25;
  const x=left?B.x:B.x+B.w, y=B.y-12*scale;
  const active=k.mode==='up'?P.violet:P.copper;
  c.save(); c.translate(x,y); c.scale((left?1:-1)*scale,scale);
  c.lineCap='round'; c.lineJoin='round';
  c.fillStyle=P.ink;
  c.beginPath(); c.moveTo(0,0); c.lineTo(0,-h+5); c.lineTo(5,-h); c.lineTo(w-6,-h);
  c.lineTo(w,-h+6); c.lineTo(w,-4); c.lineTo(w-5,0); c.closePath(); c.fill();
  vspPattern(c,'M1 -4 L1 -19 L6 -24 L20 -24',null,P.binding,1.15);
  c.save(); c.translate(13,-13); c.scale(0.82*(left?1:-1),0.82);
  vspKnotMark(c,k.mode,k.mode?active:P.ceramic);
  c.restore();
  // A linha de cima marca a duração. Os cinco pontos abaixo mostram a recarga,
  // inclusive quando Vésper ainda tem um nó armado.
  const start=26,reach=Math.max(1,w-start-8),lineY=-16,stitched=1-k.reload;
  vspLine(c,[[start,lineY],[start+reach,lineY]],P.wine,3.5);
  if (k.mode) vspLine(c,[[start,lineY],[start+reach*k.remaining,lineY]],active,3.5);
  for (let i=0;i<5;i++) {
    const a=start+reach*i/5,b=a+reach*0.14,full=stitched*5-i;
    vspLine(c,[[a,-7],[b,-9]],P.damson,2.3);
    if (full>0) vspLine(c,[[a,-7],[a+(b-a)*Math.min(full,1),-7-2*Math.min(full,1)]],P.copper,2.3);
  }
  c.restore();
}
Object.assign(VSP_DEF.look,{ hudLabel:vspHudLabel, hudDraw:vspHudDraw });
