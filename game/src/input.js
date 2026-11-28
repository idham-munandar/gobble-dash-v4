// input.js — keyboard + mouse controls.
//   Space / W ........ jump (hold for a higher leap)
//   ArrowUp / ArrowDown  switch lane up / down (the turkey runs in 3 lanes)
//   S / ArrowLeft .... duck (hold)
//   Enter ............ start / restart      R .. restart      P .. pause   M .. mute
// Mouse: the on-screen buttons (config.BUTTONS) mirror the keys; any other
// click jumps, and clicks also confirm on the title / end screens.
import { BUTTONS } from './config.js';

export function createInput(canvas) {
  const held = new Set();
  const buttonHeld = new Set();
  let jumpEdge = false;
  let confirmEdge = false;
  let pauseEdge = false;
  let muteEdge = false;
  let laneEdge = 0;

  window.addEventListener('keydown', (e) => {
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
    if (!e.repeat) {
      if (e.code === 'Space' || e.code === 'KeyW') { jumpEdge = true; confirmEdge = true; }
      if (e.code === 'Enter') confirmEdge = true;
      if (e.code === 'ArrowUp') laneEdge = -1;
      if (e.code === 'ArrowDown') laneEdge = 1;
      if (e.code === 'KeyR') confirmEdge = true;
      if (e.code === 'KeyP' || e.code === 'Escape') pauseEdge = true;
      if (e.code === 'KeyM') muteEdge = true;
    }
    held.add(e.code);
  });
  window.addEventListener('keyup', (e) => held.delete(e.code));

  const canvasPos = (ev) => {
    const r = canvas.getBoundingClientRect();
    return { x: ((ev.clientX - r.left) / r.width) * canvas.width, y: ((ev.clientY - r.top) / r.height) * canvas.height };
  };
  canvas.addEventListener('pointerdown', (ev) => {
    const p = canvasPos(ev);
    const btn = BUTTONS.find((b) => (p.x - b.x) ** 2 + (p.y - b.y) ** 2 <= b.r * b.r);
    if (!btn) { jumpEdge = true; confirmEdge = true; return; }
    buttonHeld.add(btn.id);
    if (btn.id === 'jump') { jumpEdge = true; confirmEdge = true; }
    if (btn.id === 'laneUp') laneEdge = -1;
    if (btn.id === 'laneDown') laneEdge = 1;
  });
  window.addEventListener('pointerup', () => buttonHeld.clear());

  const take = (get, clear) => { const v = get(); clear(); return v; };
  return {
    jumpHeld: () => held.has('Space') || held.has('KeyW') || buttonHeld.has('jump'),
    duckHeld: () => held.has('KeyS') || held.has('ArrowLeft') || held.has('ShiftLeft') || buttonHeld.has('duck'),
    takeJump: () => take(() => jumpEdge, () => { jumpEdge = false; }),
    takeConfirm: () => take(() => confirmEdge, () => { confirmEdge = false; }),
    takePause: () => take(() => pauseEdge, () => { pauseEdge = false; }),
    takeMute: () => take(() => muteEdge, () => { muteEdge = false; }),
    takeLane: () => take(() => laneEdge, () => { laneEdge = 0; }),
  };
}
