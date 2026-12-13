# Lantern Tide — The Nine-Fathom Ledger

[![make.fun competition](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/c/best-fishing-game-20261213-1200)
[![make.fun rank](https://make.fun/badge/best-fishing-game-20261213-1200/indra260/lantern-tide-nine-fathom-ledger/rank.svg)](https://make.fun/c/best-fishing-game-20261213-1200)
[![make.fun reward](https://make.fun/badge/best-fishing-game-20261213-1200/indra260/lantern-tide-nine-fathom-ledger/reward.svg)](https://make.fun/c/best-fishing-game-20261213-1200)

**16 species · 4 spots · 4 baits · 9 harbour orders · 8 tide relics ·
3 gear ladders · 3 festival days** — a complete fishing game for the
desktop browser, built for the
[make.fun best fishing game bounty](https://make.fun/c/best-fishing-game-20261213-1200).
Three days to the Lantern Festival, a harbour ledger that wants 450 shells
of fish, and a bay that keeps sixteen species — from Copper Minnows to the
Ninth-Tide Leviathan.

## How it plays

- **Four spots, four waters** — Lantern Pier (shallows), the Kelp Garden
  (pike country), the Deep Channel (nine fathoms, old listeners) and the
  Sunken Chapel (a drowned bell tower, Ember Koi and Chapel Bellfish).
  Keys 1–4; each spot paints its own sky, water and underwater landmark.
- **Cast by depth** — hold SPACE or mouse and release in the Shallows,
  Mid-water or Deep zone. Spot, depth, bait, hour and weather decide who
  comes; sixteen species each keep their own hours, depths and tastes.
- **Read the nibble** — a species-true shadow circles your bobber; small
  dips are nibbles, the plunge with the red “!” is the bite. Strike in
  the gold slice of the hook window for a **perfect strike**: perfects
  build a streak worth +10% a landed fish, up to +50%, and trophy-class
  fish (top size roll) pay a further +25%.
- **Fight with touch** — hold to reel, ease off when the fish surges or
  the line snaps; too much slack and it shakes the hook. Tension, snap
  zone and distance-to-pier are always on screen.
- **Harbour orders** — three of nine town orders are pinned to the board
  each day (soup stall pike, the bell keeper's chapel koi, a trophy for
  the harbour master…). Progress rides on the HUD and in the log;
  filling one pays shells straight into the festival ledger.
- **Tide relics** — deep catches may haul up one of eight relics on the
  same line, from the Brass Chapel Key to Bottled Moonlight, each worth
  shells and shelved in the catch log.
- **Keep the ledger** — every catch is counted, weighed and priced in
  the catch log (L) beside the sixteen-species collection and relic
  shelf; sell the day at Marigold's Tackle Shop (B), buy bait and
  upgrade rod, reel and line, each tier changing how the fishing feels.
- **A living day** — 06:00 to lantern dark, clear skies to soft rain to
  the golden hour when rare fish rise; dusk sells the creel into the
  festival ledger and the next day dawns with new weather and new orders.

## Run it

Static files, no build step, no network: open `game/index.html` in a desktop
browser, or serve it with `node serve.ts` and visit http://localhost:8080.
Hand-in program: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`
(Node 22.18+). All art is painted on canvas and all sound is synthesised
with WebAudio — there are no asset files to load. The four screenshots in
`screenshots/` are real Chromium renders of the game's own staged states
(`?shot=cover|bite|shop|log`): the Leviathan on a perfect-strike line at
the Sunken Chapel, the bite moment, the tackle shop, and the catch log
with orders, sixteen species and the relic shelf.

Controls: SPACE/mouse cast, hook and reel · 1–4 spots · Q bait · L log ·
B shop · H help · P pause · M mute · R restart.

## Layout

- `game/src/species-data.js` — the catalogue: 16 species, 4 spots, bait,
  gear, weather, 9 harbour orders, 8 tide relics
- `game/src/game.js` — the rules: cast, nibble, perfect strike and streak,
  surge fight, orders, relics, economy, days
- `game/src/scene.js` — the bay painted: sky, pier, chapel, lanterns,
  water, fish, the line under tension
- `game/src/hud.js` — ledger furniture: meters, order board, catch card,
  shop, log with species grid and relic shelf
- `game/src/sound.js` — synthesised splashes, bites, fanfares and wave ambience
- `game/src/main.js` — boot, keyboard/mouse input, frame loop, screenshot staging
- `main.ts` + `vendor/makefun-game.ts` — the make.fun hand-in and dossier

MIT licensed; see `LICENSE`.
