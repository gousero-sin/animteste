// Mercado Noturno: desenho dos três props do catálogo (src/palco/mercado.js). Mesmo estilo dos PRP_ART antigos:
// origem no pé do objeto, contorno PRP_INK. Só apresentação; sem PRP_ART (testes sem desenho) não faz nada.
'use strict';

if (typeof PRP_ART !== 'undefined') {
  Object.assign(PRP_ART, {
    // caixote de ripas com laranjas espiando pelas frestas e o carimbo vermelho da barraca
    mktCrate(ctx) {
      for (let k = 0; k < 4; k++) {
        const ox = -17 + k * 11.5, oy = -38 - (k % 2) * 4;
        ctx.fillStyle = k === 2 ? '#e8556e' : '#f29424';
        ctx.beginPath(); ctx.arc(ox, oy, 7.5, 0, TAU); ctx.fill();
        ctx.strokeStyle = PRP_INK; ctx.lineWidth = 1.6; ctx.stroke();
        ctx.fillStyle = 'rgba(255,236,180,0.7)'; ctx.beginPath(); ctx.arc(ox - 2.5, oy - 2.5, 2, 0, TAU); ctx.fill();
      }
      prpRect(ctx, -25, -34, 50, 34, '#c49660');
      ctx.fillStyle = 'rgba(70,40,20,0.85)';
      ctx.fillRect(-23, -23, 46, 3); ctx.fillRect(-23, -12, 46, 3);
      prpRect(ctx, -25, -34, 6, 34, '#a87a48', 1.6); prpRect(ctx, 19, -34, 6, 34, '#a87a48', 1.6);
      ctx.fillStyle = 'rgba(190,36,30,0.85)';
      ctx.beginPath(); ctx.arc(0, -17, 6.5, 0, TAU); ctx.fill();
      ctx.fillStyle = 'rgba(255,226,170,0.9)'; ctx.fillRect(-3.5, -18, 7, 2);
    },
    // vara de bambu do toldo: gomos, amarração vermelha e a ponta de pano listrado que ficou presa
    mktPole(ctx) {
      prpRect(ctx, -5, -112, 10, 112, '#c8b468', 2);
      ctx.strokeStyle = 'rgba(96,84,34,0.9)'; ctx.lineWidth = 2;
      ctx.beginPath();
      for (let y = -12; y > -110; y -= 20) { ctx.moveTo(-5, y); ctx.lineTo(5, y); }
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,248,210,0.45)'; ctx.fillRect(-2.5, -110, 2, 106);
      ctx.fillStyle = '#c8282a'; ctx.fillRect(-6, -100, 12, 5);
      prpPoly(ctx, [[5, -104], [16, -100], [14, -86], [5, -90]], '#be3a30', 1.6);
      ctx.fillStyle = '#ecdcc4'; ctx.beginPath(); ctx.moveTo(8, -102); ctx.lineTo(11, -101); ctx.lineTo(10, -88); ctx.lineTo(7, -89); ctx.fill();
    },
    // tampa de wok deitada: domo de ferro batido, pegador de madeira no alto e fuligem na borda
    mktWok(ctx, t, pr) {
      const g = ctx.createLinearGradient(0, -24, 0, 0);
      g.addColorStop(0, '#9aa0aa'); g.addColorStop(0.5, '#5c606a'); g.addColorStop(1, '#2c2c32');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.ellipse(0, -2, 26, 22, 0, Math.PI, 0); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = PRP_INK; ctx.lineWidth = 2.4; ctx.stroke();
      ctx.strokeStyle = 'rgba(210,218,230,0.35)'; ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.ellipse(0, -2, 18, 15, 0, Math.PI * 1.08, Math.PI * 1.92); ctx.moveTo(-9, -10); ctx.ellipse(0, -2, 10, 8, 0, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
      prpRect(ctx, -27, -4, 54, 4, '#24242a', 1.8);
      prpRect(ctx, -2.5, -28, 5, 5, '#3a3a40', 1.2);
      prpRect(ctx, -9, -31, 18, 6, '#8a5a34', 1.8);
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      ctx.beginPath(); ctx.ellipse(-11, -15, 6, 2.2, -0.7, 0, TAU); ctx.fill();
      // brilho de óleo quente que corre quando ela está na mão
      if (pr && pr.heldBy >= 0) {
        ctx.fillStyle = `rgba(255,190,110,${0.25 + 0.2 * Math.sin(t * 9)})`;
        ctx.beginPath(); ctx.ellipse(0, -2, 25, 21, 0, Math.PI * 1.1, Math.PI * 1.45); ctx.lineTo(0, -2); ctx.fill();
      }
    },
  });
}
