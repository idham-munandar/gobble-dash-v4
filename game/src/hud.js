// hud.js — the heads-up display: score, distance, hearts, corn count, the
// zone name, a progress bar to the Forest Gate, a farmer-danger meter, and
// the on-screen mouse buttons.
import { BUTTONS, GOAL_METERS, START_HEARTS, zoneAt } from './config.js';

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(22,10,38,0.72)';
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 12); ctx.fill();
  ctx.strokeStyle = 'rgba(255,216,62,0.65)'; ctx.lineWidth = 2; ctx.stroke();
}

export function drawHud(ctx, world) {
  const s = world.state;
  ctx.textAlign = 'left';
  panel(ctx, 18, 16, 218, 58);
  ctx.fillStyle = '#ffd83e'; ctx.font = 'bold 13px system-ui'; ctx.fillText('SCORE', 34, 38);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 30px system-ui'; ctx.fillText(String(s.score), 34, 68);

  panel(ctx, 250, 16, 218, 58);
  ctx.fillStyle = '#ffd83e'; ctx.font = 'bold 13px system-ui'; ctx.fillText('DISTANCE', 266, 38);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 30px system-ui';
  ctx.fillText(`${Math.floor(s.distance)}m / ${GOAL_METERS}m`, 266, 68);

  panel(ctx, 482, 16, 170, 58);
  ctx.fillStyle = '#ffd83e'; ctx.font = 'bold 13px system-ui'; ctx.fillText('LIVES', 498, 38);
  for (let i = 0; i < START_HEARTS; i++) {
    ctx.font = '26px system-ui';
    ctx.fillText(i < s.hearts ? '❤️' : '🖤', 498 + i * 36, 68);
  }

  panel(ctx, 666, 16, 150, 58);
  ctx.fillStyle = '#ffd83e'; ctx.font = 'bold 13px system-ui'; ctx.fillText('🌽 CORN', 682, 38);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 30px system-ui'; ctx.fillText(String(s.corn), 682, 68);

  // Zone banner + progress bar to the gate.
  panel(ctx, 830, 16, 432, 58);
  ctx.fillStyle = '#ffb36b'; ctx.font = 'bold 15px system-ui'; ctx.textAlign = 'center';
  ctx.fillText(zoneAt(s.distance).name, 1046, 38);
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  ctx.beginPath(); ctx.roundRect(850, 48, 392, 14, 7); ctx.fill();
  const p = Math.min(1, s.distance / GOAL_METERS);
  ctx.fillStyle = '#ffd83e';
  ctx.beginPath(); ctx.roundRect(850, 48, 392 * p, 14, 7); ctx.fill();
  ctx.font = '15px system-ui'; ctx.fillText('🦃', 850 + 392 * p, 66);
  ctx.fillText('🌲', 1246, 66);
  ctx.textAlign = 'left';

  // Farmer-danger meter: how close the net is.
  const danger = Math.max(0, Math.min(1, 1 - (s.farmerGap - 98) / 260));
  panel(ctx, 18, 88, 300, 40);
  ctx.fillStyle = danger > 0.62 ? '#ff5a3c' : '#ffd83e';
  ctx.font = 'bold 13px system-ui'; ctx.fillText('👨‍🌾 FARMER', 32, 113);
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  ctx.beginPath(); ctx.roundRect(140, 100, 160, 14, 7); ctx.fill();
  ctx.fillStyle = danger > 0.62 ? '#ff5a3c' : '#7dd069';
  ctx.beginPath(); ctx.roundRect(140, 100, 160 * danger, 14, 7); ctx.fill();

  if (s.hurtFlash > 0) {
    ctx.fillStyle = `rgba(255,60,30,${s.hurtFlash * 0.55})`;
    ctx.fillRect(0, 0, 1280, 800);
  }
}

export function drawTouchButtons(ctx) {
  for (const b of BUTTONS) {
    ctx.fillStyle = 'rgba(22,10,38,0.55)';
    ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,216,62,0.7)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#ffe9a3'; ctx.font = `bold ${b.label.length > 2 ? 13 : 20}px system-ui`;
    ctx.textAlign = 'center'; ctx.fillText(b.label, b.x, b.y + 5);
  }
  ctx.textAlign = 'left';
}
