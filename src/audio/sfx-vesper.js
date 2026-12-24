// Vésper · aço comprido, cobre frouxo, tecido raspando no ouvido e ar comprimido.
'use strict';

function vspFxPitch(options) {
  return Math.max(.5,Math.min(1.8,options?.pitch || 1));
}

// A ponta comprida tem duas ressonâncias próximas de aço e o clique curtíssimo
// do olho batendo na guarda. A pequena desafinação faz o som vibrar e morrer.
function vspFxSteel(X,t,g,p) {
  aNoise(X,t,.012,{type:'highpass',f:3400*p,q:.8,a:.0006,d:.011,peak:.17*g},X.sfx);
  for(const [f,amp,d] of [[1720,.15,.074],[2603,.092,.104],[3439,.038,.046]]) {
    aTone(X,t+.001,{f:f*p,f1:f*.984*p,ft:d,a:.0007,d,peak:g*amp},X.sfx);
  }
}

function vspFxFriction(X,t,g,d=.13) {
  aNoise(X,t,d,{brown:true,type:'bandpass',f:630,f1:2180,ft:d*.77,q:1.6,
    a:d*.48,d:d*.46,peak:.28*g},X.sfx);
  aNoise(X,t+d*.30,d*.64,{type:'highpass',f:2100,f1:3800,ft:d*.50,q:.64,
    a:d*.30,d:d*.33,peak:.09*g},X.sfx);
}

function vspFxSpindle(X,t,g,p) {
  for(const [dt,f,v] of [[0,735,.095],[.018,930,.072],[.044,681,.049]]) {
    aTone(X,t+dt,{f:f*p,f1:f*p*.79,ft:.025,a:.0009,d:.042,type:'triangle',peak:g*v},X.sfx);
    aNoise(X,t+dt,.016,{type:'bandpass',f:1700*p,q:2,a:.001,d:.013,peak:.09*g},X.sfx);
  }
}

Object.assign(SFX,{
  vspNeedle(X,t,g,o) {
    vspFxSteel(X,t,g,vspFxPitch(o));
    aTone(X,t+.004,{f:488,f1:287,ft:.045,d:.056,peak:.17*g,a:.0015,type:'triangle'},X.sfx);
  },
  vspWeave(X,t,g,o) {
    const p=vspFxPitch(o);
    vspFxFriction(X,t,g,.16);
    aTone(X,t+.025,{f:340*p,f1:525*p,ft:.094,a:.04,d:.11,peak:.085*g},X.sfx);
    vspFxSteel(X,t+.112,.56*g,p*.83);
  },
  vspWeight(X,t,g,o) {
    const p=vspFxPitch(o);
    aTone(X,t,{f:131*p,f1:47*p,ft:.08,a:.002,d:.24,peak:.49*g},X.sfx);
    aTone(X,t+.004,{f:295*p,f1:146*p,ft:.052,a:.0015,d:.09,type:'triangle',peak:.14*g},X.sfx);
    aNoise(X,t,.14,{brown:true,type:'bandpass',f:580*p,f1:164*p,ft:.12,
      q:.85,a:.002,d:.14,peak:.22*g},X.sfx);
    vspFxSpindle(X,t+.027,.6*g,.78*p);
  },
  vspTear(X,t,g,o) {
    const p=vspFxPitch(o);
    vspFxFriction(X,t,.88*g,.086);
    for(const [dt,f] of [[.049,2470],[.069,1860],[.098,1030]]) {
      aNoise(X,t+dt,.048,{type:'bandpass',f:f*p,f1:f*.48*p,ft:.037,q:1.8,
        a:.0008,d:.047,peak:.31*g},X.sfx);
    }
    aTone(X,t+.057,{f:162*p,f1:52*p,ft:.16,a:.001,d:.25,peak:.36*g},X.sfx);
    vspFxSteel(X,t+.068,.65*g,p);
  },
  vspLift(X,t,g,o) {
    const p=vspFxPitch(o);
    for(const [dt,f,d] of [[0,289,.20],[.055,433,.21],[.105,650,.25]]) {
      aTone(X,t+dt,{f:f*p,f1:f*1.17*p,ft:d*.62,a:.002,d,peak:.14*g,type:'triangle'},X.sfx);
      aTone(X,t+dt,{f:f*2.01*p,f1:f*2.25*p,ft:d*.6,a:.005,d:d*.6,peak:.043*g},X.sfx);
    }
    vspFxFriction(X,t,.59*g,.21);
  },
  // Resíduos curtos no segundo canal de impacto do motor. Não duplicam o
  // golpe principal: carretel na agulha, feltro na palma e detritos na sola.
  vspBobbin(X,t,g,o) { vspFxSpindle(X,t,g,vspFxPitch(o)); },
  vspFibre(X,t,g) { vspFxFriction(X,t,.88*g,.093); },
  vspPalm(X,t,g) {
    aNoise(X,t,.071,{brown:true,type:'bandpass',f:910,f1:350,ft:.052,
      q:.74,a:.001,d:.061,peak:.28*g},X.sfx);
    aTone(X,t+.002,{f:223,f1:154,ft:.034,a:.002,d:.065,peak:.16*g},X.sfx);
  },
  vspShale(X,t,g) {
    for(const [dt,f] of [[.006,955],[.032,797],[.068,1186]]) {
      aNoise(X,t+dt,.025,{type:'bandpass',f,q:3.4,a:.0008,d:.024,peak:.21*g},X.sfx);
    }
  },
});
