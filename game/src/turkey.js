// turkey.js — Plucky the turkey, drawn fresh with canvas paths: fanned tail,
// flapping wing, bobbing head, running legs, and a duck pose that flattens him.
export function drawTurkey(ctx, x, baseY, opts) {
  const { t, jumpY, ducking, flap, hurt } = opts;
  const y = baseY - jumpY;
  const run = Math.sin(t * 16);
  ctx.save();
  ctx.translate(x, y);
  if (ducking) ctx.transform(1.12, 0, 0, 0.72, 0, 14);
  // Tail fan.
  const fan = ['#7a3b1e', '#a8542a', '#c97a35', '#a8542a', '#7a3b1e'];
  for (let i = 0; i < 5; i++) {
    const ang = -0.5 + i * 0.25 + Math.sin(t * 6 + i) * 0.03;
    ctx.save();
    ctx.translate(-34, -52);
    ctx.rotate(ang - Math.PI / 2 + 0.5);
    ctx.fillStyle = fan[i];
    ctx.beginPath(); ctx.ellipse(0, -26, 9, 30, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e8b04a';
    ctx.beginPath(); ctx.ellipse(0, -44, 5, 8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  // Legs.
  ctx.strokeStyle = '#e09a2b'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  const legSwing = jumpY > 4 ? 8 : run * 13;
  ctx.beginPath(); ctx.moveTo(-8, -18); ctx.lineTo(-8 + legSwing, 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(10, -18); ctx.lineTo(10 - legSwing, 0); ctx.stroke();
  // Body.
  const bodyGrad = ctx.createLinearGradient(0, -88, 0, -10);
  bodyGrad.addColorStop(0, hurt ? '#d96a4a' : '#b06a35');
  bodyGrad.addColorStop(1, '#7a3f1c');
  ctx.fillStyle = bodyGrad;
  ctx.beginPath(); ctx.ellipse(0, -50, 46, 38, -0.08, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8c188';
  ctx.beginPath(); ctx.ellipse(16, -38, 24, 18, -0.2, 0, Math.PI * 2); ctx.fill();
  // Wing (flaps while airborne, pumps while running).
  const wingAng = jumpY > 4 ? Math.sin(flap * 22) * 0.7 : Math.sin(t * 10) * 0.18;
  ctx.save();
  ctx.translate(-2, -58); ctx.rotate(wingAng);
  ctx.fillStyle = '#8a4f24';
  ctx.beginPath(); ctx.ellipse(-6, 10, 13, 26, 0.35, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#a86a35';
  ctx.beginPath(); ctx.ellipse(-4, 6, 9, 18, 0.35, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  // Neck + head.
  const bob = Math.sin(t * 8) * 3;
  ctx.fillStyle = '#5b7fa6';
  ctx.beginPath(); ctx.ellipse(38, -78 + bob, 11, 20, 0.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#6f97bd';
  ctx.beginPath(); ctx.arc(50, -94 + bob, 14, 0, Math.PI * 2); ctx.fill();
  // Snood + wattle + beak.
  ctx.fillStyle = '#d93a2e';
  ctx.beginPath(); ctx.ellipse(52, -80 + bob, 5, 10, 0.2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f5a623';
  ctx.beginPath(); ctx.moveTo(62, -96 + bob); ctx.lineTo(78, -91 + bob); ctx.lineTo(62, -87 + bob); ctx.closePath(); ctx.fill();
  // Eye (wide, determined).
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(53, -97 + bob, 5.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#1c1410'; ctx.beginPath(); ctx.arc(55, -97 + bob, 2.8, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
