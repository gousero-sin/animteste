// O Mundo pelo Avesso. Cada lâmina leva uma faixa do palco real. A primeira
// vira a passarela de Vésper, a segunda dobra nela e a terceira veste o rival.
'use strict';

const vspCineEase = (f, a, b) => Ease.sine(clamp((f-a)/(b-a),0,1));
function vspCineLine(ctx, points, color, width) {
  ctx.beginPath();
  points.forEach(([x,y],i) => i ? ctx.lineTo(x,y) : ctx.moveTo(x,y));
  ctx.strokeStyle = color; ctx.lineWidth = width; ctx.stroke();
}

// No passe de fundo o palco já foi pintado e os lutadores ainda não. Guarda
// apenas uma miniatura por cena para usar como estampa das três peças.
function vspCineSwatch(ctx, V) {
  if (!ctx.canvas || typeof document === 'undefined') return null;
  const swatch = document.createElement('canvas');
  swatch.width = 640; swatch.height = 360;
  const brush = swatch.getContext('2d');
  if (!brush) return null;
  brush.drawImage(ctx.canvas, V.x,V.y,V.w,V.h, 0,0,640,360);
  return swatch;
}

function vspCineSheet(ctx, image, a, b, c, band, shade) {
  // a,b definem a orla; c é a ponta do fio no outro extremo da trama.
  const w = 400, h = 150;
  ctx.save();
  ctx.transform((b[0]-a[0])/w,(b[1]-a[1])/w,
    (c[0]-a[0])/h,(c[1]-a[1])/h,a[0],a[1]);
  ctx.fillStyle = '#3a253a'; ctx.fillRect(0,0,w,h);
  if (image) ctx.drawImage(image,0,band[0],640,band[1],0,0,w,h);
  const g = ctx.createLinearGradient(0,0,0,h);
  g.addColorStop(0,shade); g.addColorStop(.48,'rgba(34,15,42,.35)'); g.addColorStop(1,'rgba(16,10,18,.92)');
  ctx.fillStyle = g; ctx.fillRect(0,0,w,h);
  // Urdidura e trama permanecem coladas à imagem quando ela vira pelo avesso.
  ctx.strokeStyle = 'rgba(245,207,181,.17)'; ctx.lineWidth = .65; ctx.beginPath();
  for (let x=6;x<w;x+=10) {ctx.moveTo(x,0);ctx.lineTo(x+2,h);}
  for (let y=3;y<h;y+=7) {ctx.moveTo(0,y);ctx.lineTo(w,y);}
  ctx.stroke();
  vspCineLine(ctx,[[0,h],[0,0],[w,0],[w,h]],'#170e1c',5);
  vspCineLine(ctx,[[0,0],[w,0]],'#dfb9aa',2);
  ctx.setLineDash([5,6]); ctx.lineDashOffset = 2;
  vspCineLine(ctx,[[0,6],[w,6]],'#f3b17e',2);
  ctx.restore();
}

function vspCineBack(ctx,e,age,env) {
  const scene = env.M && env.M.cine;
  if (!scene || scene.id !== 'vspAvesso') { e.life = age; return; }
  const f = scene.f + (env.alpha || 0), V = env.V;
  if (e.image === undefined) e.image = vspCineSwatch(ctx,V);
  const out = 1-vspCineEase(f,249,269), reveal = vspCineEase(f,5,35)*out;
  if (reveal <= .001) return;
  ctx.translate(e.center,0); ctx.scale(e.side,1);
  ctx.globalAlpha = reveal;
  const g = ctx.createRadialGradient(0,-110,20,0,-135,620);
  g.addColorStop(0,'rgba(87,55,88,.92)'); g.addColorStop(.52,'rgba(45,25,51,.95)'); g.addColorStop(1,'rgba(15,10,19,.95)');
  ctx.fillStyle = g; ctx.fillRect(-2200,-1400,4400,2200);

  // O horizonte gira até perder profundidade, revelando o cetim por baixo.
  const sky = vspCineEase(f,18,84), cover = vspCineEase(f,146,187);
  const horizonA = [-510,-295+55*sky], horizonB = [505,-295+10*sky];
  vspCineSheet(ctx,e.image,horizonA,horizonB,[-480+220*cover,-590+250*cover],
    [0,95],'rgba(159,137,184,.45)');
  // Os pontos da orla da primeira lâmina coincidem com o trilho dos pés.
  const ramp = vspCineEase(f,20,63);
  const floorA = [-382,16+133*ramp], floorB = [211,16-419*ramp];
  vspCineSheet(ctx,e.image,floorA,floorB,[-330,155+175*ramp],
    [275,85],'rgba(173,100,96,.5)');
  // Segunda lâmina: a parede desce de uma vez pela direita e dobra o piso.
  const roll = vspCineEase(f,82,132), wallX = 460-438*roll;
  const wallA = [wallX,-286+75*roll], wallB = [wallX+230-80*roll,-285+161*roll];
  vspCineSheet(ctx,e.image,wallA,wallB,[wallX-105*roll,-27-81*roll],
    [95,180],'rgba(125,93,158,.59)');
  // No silêncio tudo fica contra a luz. O rival reaparece desenhado no centro.
  const hush = vspCineEase(f,196,214)*(1-vspCineEase(f,231,248));
  if (hush > 0) {
    ctx.fillStyle = 'rgba(16,10,18,' + .7*hush + ')'; ctx.fillRect(-2200,-1400,4400,2200);
    const rim = ctx.createRadialGradient(0,-135,9,0,-135,184);
    rim.addColorStop(0,'rgba(230,204,197,'+.65*hush+')');rim.addColorStop(1,'rgba(179,140,255,0)');
    ctx.fillStyle = rim;ctx.fillRect(-185,-320,370,370);
  }
}

function vspCineShroud(ctx,x,y,f) {
  const wrap = vspCineEase(f,152,191), release = vspCineEase(f,199,221);
  const width = 74*wrap*(1-release);
  if (width < .6) return;
  ctx.save(); ctx.translate(x,y);
  const closed = wrap*(1-release);
  // O pano inteiro passa pelo ombro antes das pregas se sobreporem; os
  // riscos da ourela descrevem a volta sobre o volume da mortalha.
  ctx.save(); ctx.globalAlpha = closed*.9; ctx.scale(closed,1);
  ctx.beginPath(); ctx.moveTo(22,-136);
  ctx.bezierCurveTo(-51,-144,-79,-75,-53,15);
  ctx.quadraticCurveTo(-49,50,-33,80); ctx.quadraticCurveTo(9,93,48,73);
  ctx.bezierCurveTo(65,24,57,-36,63,-81); ctx.quadraticCurveTo(68,-115,22,-136);
  ctx.closePath();
  const lining = ctx.createLinearGradient(-59,0,63,0);
  lining.addColorStop(0,'#281629'); lining.addColorStop(.28,'#65445b');
  lining.addColorStop(.49,'#977185'); lining.addColorStop(.64,'#52354b'); lining.addColorStop(1,'#251426');
  ctx.fillStyle=lining; ctx.fill(); ctx.clip();
  for(let j=0;j<6;j++) {
    const xx=-60+j*23;ctx.beginPath();ctx.moveTo(xx+7,-140);
    ctx.bezierCurveTo(xx-30,-50,xx+20,25,xx+5,94);
    ctx.strokeStyle = j===0 ? '#e2b99d' : 'rgba(224,182,185,.37)';
    ctx.lineWidth = j===0 ? 2.4 : 1;ctx.stroke();
  }
  ctx.restore();
  for (let i=0;i<3;i++) {
    const dir = i === 1 ? -1 : 1, mid = -95+i*56;
    const free = dir*(145-75*wrap+142*release), hem = dir*-width;
    ctx.beginPath();ctx.moveTo(free,mid-43);
    ctx.bezierCurveTo(dir*69,mid-70,hem,mid-2,hem-7*dir,mid+32);
    ctx.lineTo(hem-6*dir,mid+54);
    ctx.bezierCurveTo(hem+dir*29,mid+20,dir*80,mid+3,free+dir*17,mid+27);
    ctx.closePath();
    const silk = ctx.createLinearGradient(-80,mid,80,mid+30);
    silk.addColorStop(0,'#301a31');silk.addColorStop(.42,'#9c748c');silk.addColorStop(.56,'#633e59');silk.addColorStop(1,'#29172b');
    ctx.fillStyle = silk;ctx.fill();ctx.lineWidth = 2.4;ctx.strokeStyle = '#241629';ctx.stroke();
    ctx.beginPath();ctx.moveTo(free,mid-40);
    ctx.bezierCurveTo(dir*69,mid-67,hem+2*dir,mid+1,hem-4*dir,mid+34);
    ctx.strokeStyle = '#f6c9ac';ctx.lineWidth = 1.8;ctx.setLineDash([5,5]);ctx.stroke();ctx.setLineDash([]);
  }
  ctx.restore();
}

function vspCineFront(ctx,e,age,env) {
  const scene = env.M && env.M.cine;
  if (!scene || scene.id !== 'vspAvesso') { e.life = age; return; }
  const f = scene.f + (env.alpha || 0);
  const A = env.M.fighters[scene.a], D = env.M.fighters[1-scene.a];
  const view = typeof G !== 'undefined' && G && G.views ? G.views[scene.a] : null;
  const hand = view && view.S ? view.S.hF : [A.x+A.face*37,A.y-129];
  vspCineShroud(ctx,D.x,D.y-99,f);
  if (f > 249) return;
  const taut = vspCineEase(f,217,245);
  const sag = (f < 202 ? 21 + 10*Math.sin(f*.049) : 38)*(1-taut);
  const x = D.x, y = D.y-(f < 35 ? 4 : 92);
  ctx.beginPath();ctx.moveTo(hand[0],hand[1]);
  ctx.quadraticCurveTo((hand[0]+x)/2,(hand[1]+y)/2+sag,x,y);
  ctx.lineCap = 'round';ctx.strokeStyle = '#27182c';ctx.lineWidth = 4.6;ctx.stroke();
  ctx.strokeStyle = taut > .6 ? '#ffe8cf' : '#edaf86';ctx.lineWidth = 1.65+taut*.9;ctx.stroke();
  // A sombra fica pregada por um ilhós de cobre até a terceira dobra.
  ctx.save();ctx.translate(x,y);ctx.rotate(-.42*A.face);
  ctx.beginPath();ctx.ellipse(0,0,11,4.5,0,0,TAU);ctx.lineWidth = 2.1;ctx.strokeStyle = '#f3b17e';ctx.stroke();
  ctx.restore();
}

FXD.vspCineLoom = {layer:'back',life:8,draw:vspCineBack};
FXD.vspCineThread = {layer:'front',life:8,draw:vspCineFront};
FXP.events.vspCineOpen = e => {
  Effects.spawn('vspCineLoom',{center:e.center,side:e.side});
  Effects.spawn('vspCineThread');
};
Object.assign(Supreme.extra,{
  vspCineBreathe() { Music.duck(.37,.45);Sound.sfx('vspWeave',.66); },
  vspCineHush() { Music.duck(.015,.22); },
  vspCineSnap(e,G,A,D) {
    Camera.shake(14,.33);
    ScreenFX.doFlash(.11,'245,223,200');
    Effects.spawn('ring',{p:[D.x,D.y-102],r0:3,r1:195,w:3,rot:-18,squash:.43,life:.28,color:'243,177,126'});
    if (typeof Kairos !== 'undefined') Kairos.impactFrame(2,{ink:[24,14,29],paper:[239,211,183]});
  },
  vspCineRelease() { Music.duck(1,.48); },
});
