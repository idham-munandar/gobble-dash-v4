// Gobble Dash: Harvest Moon Breakout — hand-in program for turkey-run-game-01.
//
// The playable game lives in game/ next to this file: static HTML plus ES
// modules, no build step, no network. This program is the courier. Before
// anything is copied it audits the parcel the way the scorer will — the
// index page must exist, the game must fit its file and byte budgets, and
// screenshots/ must hold three or four images under the per-image cap.
// A parcel that would fail the gate fails here first, loudly. Only then are
// game/ and screenshots/ copied into the output directory and dossier.json
// written there with the vendored make.fun library, so the judge's summary
// is built from exactly the bytes that were audited.
//
// Run it outside the grader with:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const rootDir = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The gate's published ceilings, named once so the audit reads plainly.
const IMAGE_LIMIT_BYTES = 262144; // 256 KiB per screenshot
const GAME_FILE_LIMIT = 993;
const GAME_BYTE_LIMIT = 50331648; // 48 MiB of game files in all
const DOSSIER_TEXT_LIMIT = 163840;
const PATH_LIMIT_BYTES = 1000;

/** Walk a folder and total its file count and byte size. */
function survey(folder) {
  let count = 0;
  let bytes = 0;
  const walk = (dir) => {
    for (const item of readdirSync(dir, { withFileTypes: true })) {
      const full = join(dir, item.name);
      if (item.isDirectory()) walk(full);
      else {
        count += 1;
        bytes += statSync(full).size;
      }
    }
  };
  walk(folder);
  return { count, bytes };
}

/** List the visible screenshot files (dotfiles are not screenshots). */
function listShots(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((name) => !name.startsWith('.') && /\.(png|jpe?g)$/i.test(name))
    .sort();
}

/** Audit the parcel; returns a summary or throws with every fault listed. */
function auditParcel() {
  const faults = [];
  const gameDir = join(rootDir, 'game');
  if (!existsSync(join(gameDir, 'index.html'))) faults.push('game/index.html is missing');
  const game = survey(gameDir);
  if (game.count > GAME_FILE_LIMIT) faults.push(`game/ has ${game.count} files; the cap is ${GAME_FILE_LIMIT}`);
  if (game.bytes > GAME_BYTE_LIMIT) faults.push(`game/ totals ${game.bytes} bytes; the cap is ${GAME_BYTE_LIMIT}`);

  const shots = listShots(join(rootDir, 'screenshots'));
  if (shots.length < 3 || shots.length > 4) faults.push(`screenshots/ has ${shots.length} images; it needs 3 or 4`);
  for (const name of shots) {
    const size = statSync(join(rootDir, 'screenshots', name)).size;
    if (size > IMAGE_LIMIT_BYTES) faults.push(`screenshots/${name} is ${size} bytes; the cap is ${IMAGE_LIMIT_BYTES}`);
  }
  if (faults.length > 0) throw new Error(`Harvest Moon Breakout refused at audit:\n- ${faults.join('\n- ')}`);
  return { game, shots };
}

const summary = auditParcel();

mkdirSync(outputDir, { recursive: true });
cpSync(join(rootDir, 'game'), join(outputDir, 'game'), { recursive: true });
mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
cpSync(join(rootDir, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });

const dossierText = buildDossier(outputDir, {
  text_max_bytes: DOSSIER_TEXT_LIMIT,
  screenshots: { max: 4, max_bytes: IMAGE_LIMIT_BYTES },
  game_max_files: GAME_FILE_LIMIT,
  game_max_bytes: GAME_BYTE_LIMIT,
  game_path_max_bytes: PATH_LIMIT_BYTES,
});
writeFileSync(join(outputDir, 'dossier.json'), dossierText);

console.log(
  `Harvest Moon Breakout handed in: ${summary.game.count} game files (${summary.game.bytes} bytes), ` +
    `${summary.shots.length} screenshots, dossier of ${Buffer.byteLength(dossierText)} bytes.`,
);

