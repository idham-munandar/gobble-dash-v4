[![Competition](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01)
[![Rank](https://make.fun/badge/turkey-run-game-01/idham-munandar/gobble-dash-v4/rank.svg)](https://make.fun/bounty/turkey-run-game-01)
[![Reward](https://make.fun/badge/turkey-run-game-01/idham-munandar/gobble-dash-v4/reward.svg)](https://make.fun/bounty/turkey-run-game-01)

# Gobble Dash: Harvest Moon Breakout

A turkey escape game for the [make.fun turkey-run bounty](https://make.fun/bounty/turkey-run-game-01).
The oven is lit, Farmer Bram has his net out, and the harvest moon is rising.
Plucky the turkey must cross **1,200 m** — Harvest Farm, Apple Orchard, then the
Forest Edge — as the golden hour melts into dusk, and burst through the Forest
Gate before the net lands or his three hearts run out.

## How it plays

- **Three lanes** (↑ / ↓ to switch): dodge sideways, not just up and down.
- **Jump** (SPACE / W) the flaming oven, hay bales and fences — hold for a
  higher leap, duck mid-air to fast-fall. **Duck** (S / ←) under the spinning
  carving knives. Clean passes score near-miss bonuses.
- **Golden corn** is worth 25 points and shoves the farmer back; stumbling
  lets him surge forward. A farmer-danger meter on the HUD shows how close
  the net is. Reach the gate to **ESCAPE**; lose all hearts or get netted
  for the **CAUGHT** ending. Restart with R / ENTER or the button.
- The world changes as you run: the sun sinks, the harvest moon and stars
  come out, and the scenery rolls from barn and windmill through apple
  orchard rows to the pine forest — with parallax hills, drifting leaves,
  feather bursts, speed lines and a full HUD (score, distance, lives, corn,
  gate progress bar).
- Mouse works too: on-screen lane / jump / duck buttons, click to jump.
- Sound is synthesized live with WebAudio (no audio files): jumps, corn
  chimes, hits, fanfares and a soft dusk loop. M mutes, P pauses.

## Layout

- `main.ts` — the hand-in program (Node 22, standard library only): audits
  the package against the scorer's caps, copies `game/` and `screenshots/`
  to the output, writes `dossier.json` with the vendored library.
- `serve.ts` — a tiny static server for local play.
- `game/` — the playable game, plain static files, no build, no network:
  `index.html` plus one-job ES modules under `game/src/` — `engine.js`
  (simulation), `turkey.js` and `farmer.js` (the two characters),
  `obstacles.js` (oven, knife, bale, fence, corn), `scenery.js` (the
  layered dusk world), `hud.js`, `screens.js` (title / pause / end),
  `audio.js`, `input.js`, `random.js`, `config.js`, and `shots.js` (the
  deterministic scenes behind the screenshots).
- `screenshots/` — real renders of the game running in a browser: title,
  farm chase, orchard run, escaped ending.
- `vendor/makefun-game.ts` — the kit's dossier library, copied unchanged.

## Play it locally

```sh
node serve.ts            # serves game/ at http://localhost:8080
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # build the hand-in
```

## License

MIT — see `LICENSE`.
