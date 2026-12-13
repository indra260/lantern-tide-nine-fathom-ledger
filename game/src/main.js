// main.js — boot, input and the frame loop for Lantern Tide.
// Keyboard and mouse speak the same language here: press to charge,
// release to cast, press on the plunge, hold and ease to fight.

import { newGame, update, beginCharge, releaseCast, strike, dismissCatch,
  sellAll, buyBait, buyGear, cycleBait, setSpot, startDay, nextDay,
  toast } from './game.js';
import { drawScene, W, H, SURFACE_Y } from './scene.js';
import { drawTopBar, drawSpotTabsAndActions, drawLedgerStrip, drawPrompt,
  drawToast, drawCastMeter, drawBiteMark, drawTensionMeter, drawCatchCard,
  drawShop, drawLog, drawHelp, drawTitle, drawDaySummary,
  drawPaused } from './hud.js';
import { SPECIES, RELICS, speciesById, ordersForDay } from './species-data.js';
import { initSound, resumeSound, startAmbience, toggleMute, sfx } from './sound.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
document.getElementById('fallback').remove();
canvas.focus();

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed')) || 20261213;
const G = newGame(seed);
let pressing = false;
let shotFrozen = false;

function press() {
  initSound();
  resumeSound();
  startAmbience();
  if (G.paused || G.panel) return;
  if (G.phase === 'title') { startDay(G, 1); return; }
  if (G.phase === 'summary') { nextDay(G); return; }
  if (G.phase === 'caught') { dismissCatch(G); return; }
  if (G.phase === 'idle') beginCharge(G);
  else if (G.phase === 'waiting' || G.phase === 'bite') strike(G);
  else if (G.phase === 'reel') G.reeling = true;
}

function release() {
  if (G.phase === 'charging') releaseCast(G);
  G.reeling = false;
}

function runAction(action) {
  initSound();
  resumeSound();
  startAmbience();
  if (action === 'start') startDay(G, 1);
  else if (action === 'next-day') nextDay(G);
  else if (action === 'dismiss-catch') dismissCatch(G);
  else if (action === 'open-log') { G.panel = 'log'; sfx.uiClick(); }
  else if (action === 'open-shop') { G.panel = 'shop'; sfx.uiClick(); }
  else if (action === 'open-help') { G.panel = 'help'; sfx.uiClick(); }
  else if (action === 'close-panel') { G.panel = null; sfx.uiClick(); }
  else if (action === 'cycle-bait') cycleBait(G);
  else if (action === 'sell-all') sellAll(G);
  else if (action === 'pause') { G.paused = !G.paused; sfx.uiClick(); }
  else if (action.startsWith('spot:')) setSpot(G, Number(action.slice(5)));
  else if (action.startsWith('buy-bait:')) buyBait(G, action.slice(9));
  else if (action.startsWith('buy-gear:')) buyGear(G, action.slice(9));
}

function canvasPos(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (W / rect.width),
    y: (event.clientY - rect.top) * (H / rect.height),
  };
}

canvas.addEventListener('pointermove', (event) => {
  G.mouse = canvasPos(event);
});
canvas.addEventListener('pointerdown', (event) => {
  canvas.focus();
  const pos = canvasPos(event);
  G.mouse = pos;
  const hit = [...G.buttons].reverse().find((b) =>
    pos.x >= b.x && pos.x <= b.x + b.w && pos.y >= b.y && pos.y <= b.y + b.h);
  if (hit) { runAction(hit.action); return; }
  if (G.panel) return;
  pressing = true;
  press();
});
window.addEventListener('pointerup', () => {
  if (pressing) release();
  pressing = false;
});

window.addEventListener('keydown', (event) => {
  if (event.repeat) return;
  const key = event.key.toLowerCase();
  if (event.code === 'Space') {
    event.preventDefault();
    pressing = true;
    press();
  } else if (key === '1' || key === '2' || key === '3' || key === '4') {
    setSpot(G, Number(key) - 1);
  } else if (key === 'q') cycleBait(G);
  else if (key === 'l') G.panel = G.panel === 'log' ? null : 'log';
  else if (key === 'b') G.panel = G.panel === 'shop' ? null : 'shop';
  else if (key === 'h') G.panel = G.panel === 'help' ? null : 'help';
  else if (key === 'p' || key === 'escape') {
    if (G.panel) G.panel = null;
    else G.paused = !G.paused;
  } else if (key === 'm') {
    initSound();
    toast(G, toggleMute() ? 'Sound off.' : 'Sound on.');
  } else if (key === 'r') {
    const fresh = newGame(seed + Math.floor(Math.random() * 9999));
    Object.assign(G, fresh);
    startDay(G, 1);
    toast(G, 'A fresh festival. Day 1, 06:00.');
  }
});
window.addEventListener('keyup', (event) => {
  if (event.code === 'Space') {
    pressing = false;
    release();
  }
});

// --- Screenshot staging -------------------------------------------------
// ?shot=cover|bite|shop|log poses real game states (the same objects the
// live game mutates) so the maker's screenshots show the game at its
// most complete: hooked fish, counted creel, priced log, stocked shop,
// harbour orders in progress, relics on the shelf, streak alive.
function fakeCatch(id, kg, cm, value, at, spot, extra) {
  return { species: speciesById(id), kg, cm, value, at, spot, ...(extra || {}) };
}

function stageCommon() {
  G.day = 2;
  G.shells = 214;
  G.festivalEarned = 286;
  G.gear = { rod: 1, reel: 1, line: 1 };
  G.baitCounts = { worm: 6, shrimp: 4, glow: 3, anise: 2 };
  G.creel = [
    fakeCatch('lantern-perch', 0.72, 24, 11, 9 * 60 + 12, 0),
    fakeCatch('ember-koi', 1.31, 41, 34, 10 * 60 + 5, 3, { perfect: true }),
    fakeCatch('kelp-pike', 3.18, 71, 52, 11 * 60 + 40, 1),
    fakeCatch('mistral-mackerel', 1.86, 49, 31, 13 * 60 + 2, 2),
    fakeCatch('crimson-snapper', 3.94, 63, 86, 15 * 60 + 26, 2),
    fakeCatch('chapel-bellfish', 2.74, 66, 58, 16 * 60 + 51, 3, { perfect: true }),
    fakeCatch('gilded-carp', 6.42, 84, 118, 17 * 60 + 38, 0, { trophy: true }),
  ];
  for (const c of G.creel) {
    G.collection[c.species.id] = 1;
    G.records[c.species.id] = c.kg;
  }
  G.collection['copper-minnow'] = 3;
  G.records['copper-minnow'] = 0.24;
  G.collection['reed-darter'] = 1;
  G.records['reed-darter'] = 0.41;
  G.collection['moonscale-bream'] = 2;
  G.records['moonscale-bream'] = 1.44;
  G.collection['starback-trout'] = 1;
  G.records['starback-trout'] = 1.86;
  G.collection['velvet-eel'] = 1;
  G.records['velvet-eel'] = 2.21;
  // Day 2 orders: rare table, pier picnic, trophy shelf.
  G.orders = ordersForDay(2).map((o) => ({ ...o, got: 0, done: false }));
  G.orders[0].got = 2; G.orders[0].done = true;
  G.orders[1].got = 3;
  G.orders[2].got = 1; G.orders[2].done = true;
  G.ordersDoneTotal = 3;
  G.relics = { 'brass-key': 1, 'tide-coin': 1, 'glass-float': 1 };
  G.relicShelf = RELICS.filter((r) => G.relics[r.id]);
  G.streak = 2;
  G.bestStreak = 3;
  G.perfects = 4;
  G.trophies = 1;
  G.caughtToday = G.creel.length;
  G.prompt = '';
  shotFrozen = true;
}

function stageShot(name) {
  stageCommon();
  if (name === 'cover') {
    G.minutes = 18 * 60 + 24;
    G.weather = 'golden';
    G.spot = 3;
    G.bait = 'anise';
    G.phase = 'reel';
    G.tension = 0.68;
    G.surging = false;
    G.bobber = { active: true, x: 1046, y: SURFACE_Y };
    const sp = speciesById('ninth-tide');
    G.hooked = {
      species: sp, perfect: true,
      catch: { species: sp, kg: 21.6, cm: 198, value: 238, sizeRoll: 0.8, trophy: false },
      x: 1036, y: SURFACE_Y - 66, size: 200, dir: -1, rotate: -0.2,
      dist: 4.2, startDist: 11, stamina: 0.8, surgeAt: 2, surgeT: 0,
    };
    for (let i = 0; i < 26; i++) {
      G.particles.push({ x: 990 + (i * 37) % 140, y: SURFACE_Y - 8 - (i * 23) % 70,
        vx: 0, vy: 0, r: 2 + (i % 4), life: 1, color: '#eaf6ff' });
    }
    G.ripples.push({ x: 1046, y: SURFACE_Y + 4, r: 54, alpha: 0.8, grow: 0 });
    G.ripples.push({ x: 1052, y: SURFACE_Y + 4, r: 34, alpha: 0.65, grow: 0 });
  } else if (name === 'bite') {
    G.day = 1;
    G.minutes = 8 * 60 + 40;
    G.weather = 'breeze';
    G.spot = 1;
    G.bait = 'shrimp';
    G.creel = G.creel.slice(0, 3);
    G.orders = ordersForDay(1).map((o) => ({ ...o, got: 0, done: false }));
    G.orders[0].got = 1;
    G.orders[2].got = 1;
    G.streak = 1;
    G.phase = 'bite';
    G.biteWindow = 0.42;
    G.biteWindowMax = 0.62;
    G.bobber = { active: true, x: 906, y: SURFACE_Y };
    const sp = speciesById('kelp-pike');
    G.shadow = { species: sp, x: 872, y: SURFACE_Y + 128, size: 98, dir: 1,
      catch: { species: sp, kg: 3.4, cm: 74, value: 55, sizeRoll: 0.7 } };
    G.prompt = 'NOW! Strike!';
    G.ripples.push({ x: 906, y: SURFACE_Y + 4, r: 46, alpha: 0.85, grow: 0 });
    G.ripples.push({ x: 906, y: SURFACE_Y + 4, r: 24, alpha: 0.7, grow: 0 });
  } else if (name === 'shop') {
    G.minutes = 17 * 60 + 52;
    G.weather = 'golden';
    G.spot = 0;
    G.phase = 'idle';
    G.panel = 'shop';
    G.shells = 186;
  } else if (name === 'log') {
    G.minutes = 18 * 60 + 5;
    G.weather = 'golden';
    G.spot = 3;
    G.bait = 'glow';
    G.phase = 'idle';
    G.panel = 'log';
  }
}

if (shot) stageShot(shot);

// --- Frame loop ---------------------------------------------------------
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const t = now / 1000;
  if (!shotFrozen) update(G, dt, t);
  G.buttons = [];
  drawScene(ctx, G, t);
  drawTopBar(ctx, G);
  drawSpotTabsAndActions(ctx, G);
  drawCastMeter(ctx, G);
  drawTensionMeter(ctx, G, t);
  drawBiteMark(ctx, G, t);
  drawPrompt(ctx, G, t);
  drawToast(ctx, G);
  drawCatchCard(ctx, G, t);
  drawShop(ctx, G);
  drawLog(ctx, G, t);
  drawHelp(ctx, G);
  drawTitle(ctx, G, t);
  drawDaySummary(ctx, G);
  drawPaused(ctx, G);
  drawLedgerStrip(ctx, G);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// A handle for automated playtests; harmless in the browser.
window.__lanternTide = { G, press, release, runAction, SPECIES };
