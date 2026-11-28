// config.js — tuning constants: view, lanes, run length, speeds, palette anchors.
export const VIEW_W = 1280;
export const VIEW_H = 800;
export const LANE_Y = [596, 650, 704]; // three running lanes, near lane lowest on screen
export const LANE_SCALE = [0.92, 1, 1.08];
export const TURKEY_X = 384;
export const GOAL_METERS = 1200;
export const PX_PER_METER = 46;
export const BASE_SPEED = 380;
export const MAX_SPEED = 700;
export const GRAVITY = 2500;
export const JUMP_VY = 1020;
export const START_HEARTS = 3;
export const FARMER_START_GAP = 322;
export const FARMER_CATCH_GAP = 98;
export const CORN_SCORE = 25;
// On-screen mouse buttons (bottom-right cluster), shared by input + hud.
export const BUTTONS = [
  { id: 'laneUp', x: 1010, y: 700, r: 34, label: '▲' },
  { id: 'laneDown', x: 1092, y: 700, r: 34, label: '▼' },
  { id: 'duck', x: 1174, y: 700, r: 34, label: 'DUCK' },
  { id: 'jump', x: 1051, y: 612, r: 40, label: 'JUMP' },
];
export const ZONES = [
  { id: 'farm', name: 'HARVEST FARM', until: 400 },
  { id: 'orchard', name: 'APPLE ORCHARD', until: 850 },
  { id: 'forest', name: 'FOREST GATE RUN', until: 1201 },
];
export function zoneAt(distance) {
  return ZONES.find((z) => distance < z.until) || ZONES[ZONES.length - 1];
}
