// screens.js — title, pause and end screens, painted over the live world so
// every screenshot shows the game itself behind the words.
import { GOAL_METERS, VIEW_H, VIEW_W } from './config.js';

function veil(ctx, alpha) {
  ctx.fillStyle = `rgba(16,6,30,${alpha})`;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
}
function bigButton(ctx, x, y, w, h, label) {
  ctx.fillStyle = '#e8873a';
  ctx.beginPath(); ctx.roundRect(x - w / 2, y - h / 2, w, h, 16); ctx.fill();
  ctx.strokeStyle = '#ffd83e'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.font = 'bold 26px system-ui'; ctx.textAlign = 'center';
  ctx.fillText(label, x, y + 9);
  ctx.textAlign = 'left';
}

export function drawTitleScreen(ctx, { time, best }) {
  veil(ctx, 0.34);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd83e';
  ctx.font = 'bold 34px system-ui';
  ctx.fillText('🦃  GOBBLE DASH  🦃', VIEW_W / 2, 148);
  ctx.font = 'bold 74px system-ui';
  ctx.fillStyle = '#fff3d6';
  ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 5;
  ctx.fillText('HARVEST MOON', VIEW_W / 2, 226);
  ctx.fillText('BREAKOUT', VIEW_W / 2, 302);
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  ctx.font = '21px system-ui'; ctx.fillStyle = '#ffe9a3';
  ctx.fillText('The oven is lit. The farmer is coming. The Forest Gate is 1,200 m away — RUN!', VIEW_W / 2, 348);
  // Controls card.
  ctx.fillStyle = 'rgba(22,10,38,0.78)';
  ctx.beginPath(); ctx.roundRect(VIEW_W / 2 - 330, 384, 660, 128, 16); ctx.fill();
  ctx.strokeStyle = 'rgba(255,216,62,0.6)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.font = '19px system-ui';
  ctx.fillText('SPACE — jump the ovens, bales & fences', VIEW_W / 2, 420);
  ctx.fillText('↑ / ↓ — switch lanes      S — duck the carving knives', VIEW_W / 2, 452);
  ctx.fillText('🌽 Grab corn to push the farmer back · 3 hearts · don\'t let the net touch you!', VIEW_W / 2, 484);
  const pulse = 0.85 + 0.15 * Math.sin(time * 4);
  ctx.save(); ctx.globalAlpha = pulse;
  bigButton(ctx, VIEW_W / 2, 580, 340, 62, '▶  START THE RUN');
  ctx.restore();
  ctx.font = '17px system-ui'; ctx.fillStyle = '#ffd98f';
  ctx.fillText('Press ENTER or click — keyboard & mouse both work', VIEW_W / 2, 640);
  if (best > 0) ctx.fillText(`Best score: ${best}`, VIEW_W / 2, 672);
  ctx.textAlign = 'left';
}

export function drawPaused(ctx) {
  veil(ctx, 0.5);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff3d6'; ctx.font = 'bold 54px system-ui';
  ctx.fillText('PAUSED', VIEW_W / 2, 380);
  ctx.font = '20px system-ui'; ctx.fillStyle = '#ffe9a3';
  ctx.fillText('Press P or ENTER to keep running', VIEW_W / 2, 424);
  ctx.textAlign = 'left';
}

export function drawEndScreen(ctx, world, best) {
  const s = world.state;
  veil(ctx, s.escaped ? 0.3 : 0.52);
  ctx.textAlign = 'center';
  if (s.escaped) {
    ctx.font = '64px system-ui'; ctx.fillText('🌲🦃🌲', VIEW_W / 2, 190);
    ctx.fillStyle = '#a8e063'; ctx.font = 'bold 68px system-ui';
    ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 12;
    ctx.fillText('YOU ESCAPED!', VIEW_W / 2, 272);
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#fff3d6'; ctx.font = '22px system-ui';
    ctx.fillText('Plucky bursts through the Forest Gate under the harvest moon —', VIEW_W / 2, 318);
    ctx.fillText('no Thanksgiving table for this turkey!', VIEW_W / 2, 348);
  } else {
    ctx.font = '64px system-ui'; ctx.fillText('🍗', VIEW_W / 2, 190);
    ctx.fillStyle = '#ff7a5c'; ctx.font = 'bold 68px system-ui';
    ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 12;
    ctx.fillText('CAUGHT!', VIEW_W / 2, 272);
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#fff3d6'; ctx.font = '22px system-ui';
    ctx.fillText(`The net lands at ${Math.floor(s.distance)}m of ${GOAL_METERS}m — so close to the trees.`, VIEW_W / 2, 318);
    ctx.fillText('The oven door creaks open back at the farm…', VIEW_W / 2, 348);
  }
  ctx.fillStyle = 'rgba(22,10,38,0.8)';
  ctx.beginPath(); ctx.roundRect(VIEW_W / 2 - 250, 384, 500, 108, 16); ctx.fill();
  ctx.strokeStyle = 'rgba(255,216,62,0.6)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.font = 'bold 24px system-ui';
  ctx.fillText(`Score ${s.score}   ·   🌽 ${s.corn}   ·   ${Math.floor(s.distance)}m`, VIEW_W / 2, 428);
  ctx.font = '18px system-ui'; ctx.fillStyle = '#ffd98f';
  ctx.fillText(`Best score: ${Math.max(best, s.score)}`, VIEW_W / 2, 462);
  bigButton(ctx, VIEW_W / 2, 556, 360, 62, '↻  RUN AGAIN');
  ctx.font = '17px system-ui'; ctx.fillStyle = '#ffe9a3';
  ctx.fillText('Press R / ENTER or click to restart', VIEW_W / 2, 612);
  ctx.textAlign = 'left';
}
