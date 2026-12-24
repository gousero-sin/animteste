// As três peças que saem da mão existem na simulação. O desenho usa a caixa da
// própria peça, inclusive depois de reflexão, captura telecinética ou pouso.
'use strict';

function vspFxLine(ctx, points, color, width, dashed = false) {
  vspFxPath(ctx,1,1,points,false);
  ctx.lineCap='round';ctx.lineJoin='round';
  ctx.setLineDash(dashed ? [5,5] : []);
  ctx.strokeStyle=VSP_FX_INK;ctx.lineWidth=width+2;ctx.stroke();
  ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
  ctx.setLineDash([]);
}

function vspFxHem(ctx,P,x,y) {
  const [, ,w,h]=projBox(P), direction=Math.sign(P.vx)||P.face;
  ctx.translate(x,y); ctx.scale(direction,1);
  // A fita solta atrás é fina; a lâmina cheia termina exatamente na ponta.
  const phase=P.t*.56;
  for(let i=0;i<2;i++){
    const end=-w*(.68+.16*i), offset=2*Math.sin(phase+i*1.8);
    vspFxLine(ctx,[[-w*.34,i-1],[-w*.52,offset-4,end,offset]],i?VSP_FX_BRASS:VSP_FX_LILAC,1.25);
  }
  ctx.translate(-w*.5,-h*.5);
  const B=vspFxLoom(ctx,w,h,true,1);
  B.panel([[0,.48],[.19,.05],[.70,.16],[1,.51],[.48,.93],[.14,.80]]);
  B.seam([[.18,.32],[.45,.48,.78,.47,1,.51]],VSP_FX_LINEN,2.1);
  B.eye(.18,.51,2.6);
  B.stitches([.25,.73],[.62,.63],4,1.8);
}

function vspFxBias(ctx,P,x,y) {
  const [,,w,h]=projBox(P), face=Math.sign(P.vx)||P.face, bent=P.vspAge>=8;
  ctx.translate(x,y);ctx.scale(face,1);
  if(!bent && !P.hold) {
    // Os passos faltantes determinam o canto; a seta sobrevive à reflexão.
    const remaining=Math.max(0,7-(P.vspAge || 0)), ahead=Math.abs(P.vx)*DT*remaining;
    const rise=540/Math.max(1,Math.abs(P.vx));
    vspFxLine(ctx,[[0,0],[ahead,0],[ahead+24,24*rise]],VSP_FX_BRASS,1.35,true);
    ctx.beginPath();ctx.arc(ahead,0,2.7,0,Math.PI*2);ctx.fillStyle=VSP_FX_BRASS;ctx.fill();
  }
  const slope=Math.sign(P.vy), top=bent && slope ? .07 : .48, end=bent && slope ? .92 : .5;
  ctx.translate(-w*.5,-h*.5);
  const B=vspFxLoom(ctx,w,h,true,1);
  B.panel([[.01,top],[.35,Math.max(0,top-.23)],[1,end],[.48,Math.min(.99,end+.12)]]);
  B.seam([[.02,top],[.20,.63,.55,.36,1,end]],VSP_FX_LINEN,1.8);
  B.eye(.23,top+.03,2.3);
}

function vspFxSeal(ctx,P,x,y) {
  const [,,w,h]=projBox(P), face=Math.sign(P.vx)||P.face;
  ctx.translate(x,y);ctx.scale(face,1);
  const B=vspFxLoom(ctx,w,h,true,1);
  if(P.vspGround) {
    ctx.translate(-w*.50,-h*.50);
    B.panel([[0,.91],[.22,.57],[.43,.65],[.64,.21],[.81,.02],[.89,.46],[1,.91],[.43,.99]]);
    B.panel([[.43,.65],[.81,.02],[.69,.73],[.51,.94]],true);
    B.seam([[0,.94],[.28,.79],[.43,.87],[.69,.64],[1,.91]],VSP_FX_LINEN,2.2);
    B.stitches([.51,.67],[.78,.18],4,2.5);
    return;
  }
  const r=Math.min(w,h)*.46, phase=P.t*.25;
  const lamp=ctx.createRadialGradient(-r*.30,-r*.38,.4,0,0,r);
  lamp.addColorStop(0,'#e3d2e6');lamp.addColorStop(.20,'#ac88a7');
  lamp.addColorStop(.54,'#68486f');lamp.addColorStop(.79,'#38243c');lamp.addColorStop(1,'#190f20');
  ctx.beginPath();ctx.ellipse(0,0,w*.48,h*.48,0,0,Math.PI*2);ctx.fillStyle=lamp;ctx.fill();
  ctx.lineWidth=2;ctx.strokeStyle=VSP_FX_LINEN;ctx.stroke();
  for (let i=0;i<3;i++) {
    const t=phase+i*2*Math.PI/3;
    if(Math.cos(t)<-.45)continue;
    const side=Math.sin(t);
    vspFxLine(ctx,[[-r*.23,-r*.96],[r*side*1.2,-r*.32,r*side*.78,r*.59,r*.18,r*.98]],VSP_FX_BRASS,1.7);
  }
  vspFxLine(ctx,[[-r*.94,-r*.19],[-r*.32,r*.47,r*.26,r*.65,r*.96,r*.21]],VSP_FX_LILAC,1.4);
  // A bainha fica fechada durante a queda. Só a onda no piso tem aresta cortante.
  ctx.beginPath();ctx.ellipse(-r*.20,-r*.76,2.8,1.7,-.25,0,2*Math.PI);
  ctx.fillStyle=VSP_FX_INK;ctx.fill();
}
if (PROJ.vspHem) PROJ.vspHem.draw=vspFxHem;
if (PROJ.vspBias) PROJ.vspBias.draw=vspFxBias;
if (PROJ.vspSeal) PROJ.vspSeal.draw=vspFxSeal;
Object.assign(PROJ_SFX,{vspHem:'vspNeedle',vspBias:'vspWeave',vspSeal:'vspBobbin'});

// A dobra usa os próprios pixels do cenário, antes de desenhar os lutadores.
// As bordas ficam imóveis e a costura desloca só o interior da caixa ativa.
let vspRecorte = null;
const VSP_EIXO_DOBRA = {
  needle: [1, 0], prong: [1, 0], seam: [.9, .2], edge: [.72, -.6],
  shears: [.68, -.56], slab: [.25, 1], floor: [.2, -1], crease: [.6, -1],
  press: [0, 1], roof: [.15, -1], pillar: [-.32, -1], rise: [.35, -1],
  up: [0, -1], down: [0, 1], eye: [-.72, .2], mirror: [-1, .16],
  pleat: [1, .28], drop: [-.27, 1], apex: [.33, -1], vault: [.32, -.86],
  hinge: [-.72, .48], invert: [-1, .35], fissure: [.55, -.65],
};

function vspStageSample(ctx, w, h) {
  const t = ctx.getTransform();
  if (Math.abs(t.a * t.d) < 1e-8 || t.b || t.c) return null;
  const bx = t.e + w*t.a, by = t.f + h*t.d;
  const esquerda = Math.max(0, Math.floor(Math.min(t.e, bx)));
  const direita = Math.min(ctx.canvas.width, Math.ceil(Math.max(t.e, bx)));
  const topo = Math.max(0, Math.floor(Math.min(t.f, by)));
  const fundo = Math.min(ctx.canvas.height, Math.ceil(Math.max(t.f, by)));
  const largura = direita - esquerda, altura = fundo - topo;
  if (largura < 3 || altura < 3 || largura * altura > 650000) return null;
  if (!vspRecorte) vspRecorte = document.createElement('canvas');
  if (vspRecorte.width !== largura) vspRecorte.width = largura;
  if (vspRecorte.height !== altura) vspRecorte.height = altura;
  const rec = vspRecorte.getContext('2d', { alpha: false });
  rec.drawImage(ctx.canvas, esquerda, topo, largura, altura, 0, 0, largura, altura);
  return { esquerda, topo, t };
}

function vspFoldTriangle(ctx, parte, ref, alvo) {
  const [a,b,c] = ref, [p,q,r] = alvo;
  const ax=b[0]-a[0], ay=b[1]-a[1], bx=c[0]-a[0], by=c[1]-a[1];
  const ux=q[0]-p[0], uy=q[1]-p[1], vx=r[0]-p[0], vy=r[1]-p[1];
  const inv=1/(ax*by-bx*ay);
  const xx=(ux*by-vx*ay)*inv, xy=(uy*by-vy*ay)*inv;
  const yx=(vx*ax-ux*bx)*inv, yy=(vy*ax-uy*bx)*inv;
  const { t, esquerda, topo } = parte;
  ctx.save();
  vspFxPath(ctx,1,1,alvo,true); ctx.clip();
  ctx.transform(xx,xy,yx,yy,p[0]-xx*a[0]-yx*a[1],p[1]-xy*a[0]-yy*a[1]);
  ctx.transform(1/t.a,0,0,1/t.d,-t.e/t.a,-t.f/t.d);
  ctx.drawImage(vspRecorte,esquerda,topo);
  ctx.restore();
}

function vspFoldGrid(w, h, dx, dy, passo, shape) {
  const alt = shape === 'shears' || shape === 'invert';
  const linha = shape === 'floor' || shape === 'crease' || shape === 'fissure' || shape === 'roof';
  const horizontal = Math.abs(dx) >= Math.abs(dy);
  const forca = Math.min(27, Math.min(w,h)*.32 + Math.max(w,h)*.035) * Math.sin(Math.PI * passo);
  const origens = [], destinos = [];
  for (let row = 0; row <= 4; row++) {
    for (let col = 0; col <= 4; col++) {
      const u=col*.25, v=row*.25;
      const margem=Math.sin(Math.PI*u)*Math.sin(Math.PI*v);
      const eixo=horizontal ? v : u;
      const dobra=alt ? (1.8*eixo-.9) : Math.cos((eixo-.27)*Math.PI);
      const ondas=linha ? 1+.26*Math.sin(u*12-passo*3) : 1;
      const a=forca*margem*dobra*ondas;
      origens.push([u*w,v*h]);
      destinos.push([u*w+dx*a,v*h+dy*a]);
    }
  }
  return { origens, destinos };
}

function vspStageFold(ctx, w, h, passo, shape) {
  if (typeof document === 'undefined' || w < 10 || h < 10) return;
  const parte = vspStageSample(ctx,w,h);
  if (!parte) return;
  const [dx,dy] = VSP_EIXO_DOBRA[shape] || [.72,-.48];
  const { origens, destinos } = vspFoldGrid(w,h,dx,dy,passo,shape);
  ctx.save();
  ctx.beginPath(); ctx.rect(0,0,w,h); ctx.clip();
  const triangulo = (a,b,c) => {
    const nos=[a,b,c];
    vspFoldTriangle(ctx,parte,nos.map(i=>origens[i]),nos.map(i=>destinos[i]));
  };
  for (let row=0; row<4; row++) {
    for (let col=0; col<4; col++) {
      const i=row*5+col;
      triangulo(i,i+1,i+5);
      triangulo(i+1,i+6,i+5);
    }
  }
  ctx.restore();
}

FXD.vspStageFold = {
  layer:'back', life:1,
  step: FXD.vspPattern.step,
  draw(ctx,e,age,env) {
    const F = vspFxOwner(e,env);
    if (!F) return;
    const escala = F.sizeK || 1;
    const fase = (F.mf-e.frame+.55)/e.frames;
    ctx.translate(F.x,F.y);
    ctx.scale(F.face*escala,escala);
    ctx.translate(e.x,e.y);
    vspStageFold(ctx,e.w,e.h,fase,e.shape);
  },
};
