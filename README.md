# Lantern Tide — The Nine-Fathom Ledger

[![make.fun competition](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/c/best-fishing-game-20261213-1200)
[![make.fun rank](https://make.fun/badge/best-fishing-game-20261213-1200/indra260/lantern-tide-nine-fathom-ledger/rank.svg)](https://make.fun/c/best-fishing-game-20261213-1200)
[![make.fun reward](https://make.fun/badge/best-fishing-game-20261213-1200/indra260/lantern-tide-nine-fathom-ledger/reward.svg)](https://make.fun/c/best-fishing-game-20261213-1200)

A complete fishing game for the desktop browser, built for the
[make.fun best fishing game bounty](https://make.fun/c/best-fishing-game-20261213-1200).
Three days to the Lantern Festival, a harbour ledger that wants 450 shells
of fish, and a bay that keeps twelve species — from Copper Minnows to the
Ninth-Tide Leviathan.

## How it plays

- **Three spots, three waters** — Lantern Pier (shallows), the Kelp Garden
  (pike country) and the Deep Channel (nine fathoms, old listeners). Keys 1–3.
- **Cast by depth** — hold SPACE or mouse and release in the Shallows,
  Mid-water or Deep zone. Spot, depth, bait, hour and weather decide who comes.
- **Read the nibble** — a species-true shadow circles your bobber; small dips
  are nibbles, the plunge with the red “!” is the bite. Strike then, not before.
- **Fight with touch** — hold to reel, ease off when the fish surges or the
  line snaps; too much slack and it shakes the hook.
- **Keep the ledger** — every catch is counted, weighed and priced in the
  catch log (L) beside a twelve-species collection; sell the day at
  Marigold's Tackle Shop (B), buy bait and upgrade rod, reel and line, each
  tier changing how the fishing feels.
- **A living day** — 06:00 to lantern dark, clear skies to soft rain to the
  golden hour when rare fish rise; dusk sells the creel into the festival
  ledger and the next day dawns with new weather.

## Run it

Static files, no build step, no network: open `game/index.html` in a desktop
browser, or serve it with `node serve.ts` and visit http://localhost:8080.
Hand-in program: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`
(Node 22.18+). All art is painted on canvas and all sound is synthesised
with WebAudio — there are no asset files to load.

Controls: SPACE/mouse cast, hook and reel · 1–3 spots · Q bait · L log ·
B shop · H help · P pause · M mute · R restart.

## Layout

- `game/src/species-data.js` — the catalogue: 12 species, spots, bait, gear, weather
- `game/src/game.js` — the rules: cast, nibble, bite, surge fight, economy, days
- `game/src/scene.js` — the bay painted: sky, pier, lanterns, water, fish
- `game/src/hud.js` — ledger furniture: meters, catch card, shop, log
- `game/src/sound.js` — synthesised splashes, bites, fanfares and wave ambience
- `game/src/main.js` — boot, keyboard/mouse input, frame loop, screenshot staging
- `main.ts` + `vendor/makefun-game.ts` — the make.fun hand-in and dossier

MIT licensed; see `LICENSE`.
