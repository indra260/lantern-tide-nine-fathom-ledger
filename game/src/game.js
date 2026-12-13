// game.js — the state of the bay and every rule that moves it.
// Cast, wait, read the nibble, strike true, fight the surge, land the
// fish, fill the harbour orders, sell the day. Rendering lives
// elsewhere; this file only decides.

import { SPECIES, SPOTS, BAITS, GEAR, WEATHERS, RELICS, DAY_START, DAY_END,
  FESTIVAL_TARGET, FESTIVAL_DAYS, speciesById, weatherById,
  ordersForDay } from './species-data.js';
import { SURFACE_Y } from './scene.js';
import { sfx } from './sound.js';

// A small seeded generator so screenshot staging and replays agree.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function newGame(seed) {
  const rng = mulberry32(seed || 20261213);
  const G = {
    rng,
    phase: 'title', // title|idle|charging|casting|waiting|bite|reel|caught|summary
    panel: null, // null|shop|log|help
    paused: false,
    day: 1,
    minutes: DAY_START,
    weather: 'clear',
    spot: 0,
    shells: 25,
    festivalEarned: 0,
    creel: [],
    collection: {},
    records: {},
    bait: 'worm',
    baitCounts: { worm: 8, shrimp: 2, glow: 0, anise: 0 },
    gear: { rod: 0, reel: 0, line: 0 },
    castPower: 0,
    castDir: 1,
    castDepth: 0,
    bobber: { active: false, x: 0, y: SURFACE_Y, vx: 0, vy: 0 },
    shadow: null,
    hooked: null,
    tension: 0,
    slack: 0,
    surging: false,
    reeling: false,
    nibbleDip: 0,
    biteWindow: 0,
    biteWindowMax: 0.6,
    waitT: 0,
    biteAt: 0,
    nibbleAt: [],
    prompt: '',
    toast: '',
    toastT: 0,
    lastCatch: null,
    catchCardT: 0,
    daySummary: null,
    caughtToday: 0,
    shake: 0,
    ripples: [],
    particles: [],
    bubbles: [],
    ambient: [],
    buttons: [],
    mouse: { x: 0, y: 0 },
    gullAt: 6,
    // Harbour orders, tide relics and the perfect-strike streak: the
    // meta layer that turns a good day into a planned one.
    orders: ordersForDay(1).map((o) => ({ ...o, got: 0, done: false })),
    ordersDoneTotal: 0,
    relics: {}, // relic id -> times hauled up
    relicShelf: [],
    streak: 0, // consecutive perfect strikes landed
    bestStreak: 0,
    perfects: 0,
    trophies: 0,
  };
  seedAmbient(G);
  return G;
}

function seedAmbient(G) {
  G.ambient = [];
  for (let i = 0; i < 11; i++) {
    const sp = SPECIES[Math.floor(G.rng() * 12)];
    G.ambient.push({
      species: sp,
      x: 430 + G.rng() * 800,
      y: SURFACE_Y + 52 + sp.depth * 88 + G.rng() * 46,
      size: 36 + sp.rarity * 11 + G.rng() * 24,
      dir: G.rng() > 0.5 ? 1 : -1,
      speed: 9 + G.rng() * 20,
      deep: sp.depth === 2,
      phase: G.rng() * 6,
    });
  }
  G.bubbles = [];
  for (let i = 0; i < 26; i++) {
    G.bubbles.push({
      x: 410 + G.rng() * 840,
      y: SURFACE_Y + 30 + G.rng() * 270,
      r: 1.6 + G.rng() * 3.4,
      speed: 12 + G.rng() * 26,
    });
  }
}

export function toast(G, text) {
  G.toast = text;
  G.toastT = 2.6;
}

function splashParticles(G, x, y, count, power) {
  for (let i = 0; i < count; i++) {
    const a = -Math.PI / 2 + (G.rng() - 0.5) * 1.7;
    const v = (60 + G.rng() * 170) * (power || 1);
    G.particles.push({
      x, y,
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v,
      r: 1.8 + G.rng() * 3.4,
      life: 0.7 + G.rng() * 0.5,
      color: G.rng() > 0.35 ? '#eaf6ff' : '#bfe3f2',
    });
  }
}

function addRipple(G, x, big) {
  G.ripples.push({ x, y: SURFACE_Y + 4, r: big ? 16 : 8,
    alpha: big ? 0.85 : 0.55, grow: big ? 90 : 52 });
}

export function gearBonus(G) {
  return {
    hookWindow: 0.55 + G.gear.rod * 0.14,
    castSpeed: 0.95 - G.gear.rod * 0.13,
    reelSpeed: 1 + G.gear.reel * 0.32,
    tensionEase: 1 - G.gear.reel * 0.14,
    tensionLimit: 1 + G.gear.line * 0.22,
    slackRate: 1 - G.gear.line * 0.25,
  };
}

export function startDay(G, day) {
  G.day = day;
  G.minutes = DAY_START;
  G.caughtToday = 0;
  G.orders = ordersForDay(day).map((o) => ({ ...o, got: 0, done: false }));
  const roll = G.rng();
  G.weather = roll < 0.42 ? 'clear' : roll < 0.68 ? 'breeze'
    : roll < 0.88 ? 'rain' : 'golden';
  G.phase = 'idle';
  G.panel = null;
  G.bobber.active = false;
  G.shadow = null;
  G.hooked = null;
  G.prompt = 'Hold SPACE to cast — release in the water you want';
  sfx.dayBell();
  toast(G, 'Day ' + day + ': ' + weatherById(G.weather).name + ' — '
    + weatherById(G.weather).note);
}

function advanceClock(G, minutes) {
  G.minutes += minutes;
  // Golden hour settles over the bay late in the day, whatever came before.
  if (G.minutes >= 17 * 60 && G.minutes < DAY_END && G.weather !== 'rain') {
    G.weather = 'golden';
  }
  if (G.minutes >= DAY_END) endDay(G);
}

function endDay(G) {
  const soldValue = G.creel.reduce((s, c) => s + c.value, 0);
  const best = G.creel.reduce((m, c) => (!m || c.value > m.value ? c : m), null);
  G.festivalEarned += soldValue;
  G.shells += soldValue;
  const final = G.day >= FESTIVAL_DAYS;
  G.daySummary = {
    day: G.day,
    caught: G.caughtToday,
    soldValue,
    bestName: best ? best.species.name + ' (' + best.value + ' shells)' : null,
    speciesFound: Object.keys(G.collection).length,
    ordersDone: G.orders.filter((o) => o.done).length,
    relicsFound: Object.keys(G.relics).length,
    final,
    won: G.festivalEarned >= FESTIVAL_TARGET,
  };
  G.creel = [];
  G.phase = 'summary';
  G.panel = null;
  G.bobber.active = false;
  G.shadow = null;
  G.hooked = null;
  G.prompt = '';
  sfx.dayBell();
  if (soldValue > 0) sfx.coin();
}

export function nextDay(G) {
  if (G.daySummary && G.daySummary.final) {
    // Endless tides after the festival: keep fishing, keep the ledger.
    G.day += 1;
    startDay(G, G.day);
    toast(G, 'Endless tides — the ledger stays open.');
    return;
  }
  startDay(G, G.day + 1);
}

// Which species answers this cast: spot, depth, bait, hour and weather
// all pull on the weights, so where and when you fish is the game.
export function pickSpecies(G) {
  const weather = weatherById(G.weather);
  const hour = G.minutes / 60;
  let total = 0;
  const weights = SPECIES.map((sp) => {
    let w = sp.spots[G.spot];
    if (w <= 0) return 0;
    const depthGap = Math.abs(sp.depth - G.castDepth);
    w *= depthGap === 0 ? 3.2 : depthGap === 1 ? 0.75 : 0.1;
    if (sp.bait === G.bait) w *= 2.6;
    const inHours = hour >= sp.hours[0] && hour <= sp.hours[1];
    w *= inHours ? 1.9 : 0.32;
    if (sp.rarity >= 2) w *= weather.rare;
    w *= Math.pow(0.52, sp.rarity);
    total += w;
    return w;
  });
  let roll = G.rng() * total;
  for (let i = 0; i < SPECIES.length; i++) {
    roll -= weights[i];
    if (roll <= 0) return SPECIES[i];
  }
  return SPECIES[0];
}

function rollCatch(G, sp) {
  const sizeRoll = Math.pow(G.rng(), 1.35);
  const kg = sp.kg[0] + (sp.kg[1] - sp.kg[0]) * sizeRoll;
  const cm = sp.cm[0] + (sp.cm[1] - sp.cm[0]) * sizeRoll;
  const trophy = sizeRoll > 0.85;
  const value = Math.max(2, Math.round(
    sp.price * (0.55 + sizeRoll * 1.15) * (trophy ? 1.25 : 1)));
  return { species: sp, kg, cm, value, sizeRoll, trophy };
}

// Does this catch count toward an order? One place decides, so the
// HUD progress and the payout can never disagree.
export function orderMatches(order, entry) {
  const sp = entry.species;
  if (order.kind === 'species') return sp.id === order.target;
  if (order.kind === 'species-spot') {
    return sp.id === order.target && entry.spot === order.spot;
  }
  if (order.kind === 'spot') return entry.spot === order.target;
  if (order.kind === 'depth') return sp.depth === order.target;
  if (order.kind === 'rarity') return sp.rarity >= order.target;
  if (order.kind === 'trophy') return !!entry.trophy;
  return false;
}

// Credit a landed catch to today's orders; a filled order pays shells
// into both purse and festival ledger at once. Returns filled orders.
function creditOrders(G, entry) {
  const filled = [];
  for (const order of G.orders) {
    if (order.done || !orderMatches(order, entry)) continue;
    order.got += 1;
    if (order.got >= order.need) {
      order.done = true;
      G.ordersDoneTotal += 1;
      G.shells += order.reward;
      G.festivalEarned += order.reward;
      filled.push(order);
    }
  }
  return filled;
}

// Deep water gives back more than fish: a deep catch may haul a tide
// relic up on the same line (18%, rarer in mid-water, never shallow).
function rollRelic(G, sp) {
  const chance = sp.depth === 2 ? 0.18 : sp.depth === 1 ? 0.05 : 0;
  if (G.rng() >= chance) return null;
  const fresh = RELICS.filter((r) => !G.relics[r.id]);
  const pool = fresh.length && G.rng() < 0.8 ? fresh : RELICS;
  const relic = pool[Math.floor(G.rng() * pool.length)];
  G.relics[relic.id] = (G.relics[relic.id] || 0) + 1;
  G.relicShelf.push(relic);
  G.shells += relic.value;
  G.festivalEarned += relic.value;
  return relic;
}

export function beginCharge(G) {
  if (G.phase !== 'idle' || G.panel || G.paused) return;
  if (G.baitCounts[G.bait] <= 0) {
    const fallback = BAITS.find((b) => G.baitCounts[b.id] > 0);
    if (!fallback) {
      toast(G, 'Out of bait! Visit the Tackle Shop (B).');
      sfx.denied();
      return;
    }
    G.bait = fallback.id;
    toast(G, 'Switched to ' + fallback.name + '.');
  }
  G.phase = 'charging';
  G.castPower = 0;
  G.castDir = 1;
  G.prompt = 'Release to cast — deeper water, stranger fish';
}

export function releaseCast(G) {
  if (G.phase !== 'charging') return;
  G.baitCounts[G.bait] -= 1;
  G.castDepth = G.castPower < 0.34 ? 0 : G.castPower < 0.68 ? 1 : 2;
  const targetX = 540 + G.castPower * 610;
  G.bobber = { active: true, x: 452, y: 214, vx: 0, vy: 0,
    targetX, flightT: 0, flightDur: 0.72 };
  G.phase = 'casting';
  G.prompt = '';
  sfx.castWhoosh();
}

function landBobber(G) {
  G.bobber.x = G.bobber.targetX;
  G.bobber.y = SURFACE_Y;
  G.phase = 'waiting';
  G.waitT = 0;
  const weather = weatherById(G.weather);
  const patience = (2.6 + G.rng() * 3.4) / weather.bite;
  G.biteAt = patience;
  G.nibbleAt = [patience * (0.3 + G.rng() * 0.2),
    patience * (0.58 + G.rng() * 0.2)];
  const sp = pickSpecies(G);
  G.shadow = {
    species: sp,
    x: G.bobber.x + (G.rng() > 0.5 ? 240 : -240),
    y: SURFACE_Y + 58 + sp.depth * 84,
    size: 62 + sp.rarity * 26,
    dir: 1,
    catch: rollCatch(G, sp),
  };
  G.prompt = 'Watch the shadow… nibbles are not the bite';
  sfx.splash(false);
  splashParticles(G, G.bobber.x, SURFACE_Y, 16, 0.8);
  addRipple(G, G.bobber.x, true);
}

export function strike(G) {
  if (G.phase === 'waiting') {
    // Struck at a nibble: the shadow bolts, the bait and streak are gone.
    G.phase = 'idle';
    G.bobber.active = false;
    G.shadow = null;
    G.streak = 0;
    G.prompt = 'Too soon — that was only a nibble. Cast again.';
    toast(G, 'Spooked it! Wait for the plunge and the “!”.');
    sfx.escape();
    advanceClock(G, 9);
    return;
  }
  if (G.phase !== 'bite' || !G.shadow) return;
  const sp = G.shadow.species;
  // Strike quality: the first 35% of the window is a PERFECT strike.
  // Perfects build a streak that fattens every landed fish (+10% each,
  // capped +50%); a merely good strike keeps the streak, a miss ends it.
  const fracLeft = G.biteWindowMax > 0 ? G.biteWindow / G.biteWindowMax : 0;
  const perfect = fracLeft > 0.65;
  const startDist = Math.max(6, (G.bobber.x - 400) / 42);
  G.hooked = {
    species: sp,
    catch: G.shadow.catch,
    perfect,
    x: G.bobber.x,
    y: SURFACE_Y + 66 + sp.depth * 70,
    size: 84 + sp.rarity * 34 + G.shadow.catch.sizeRoll * 46,
    dir: -1,
    rotate: 0,
    dist: startDist,
    startDist,
    stamina: 0.55 + sp.fight * 0.75,
    surgeAt: 0.9 + G.rng() * 1.4,
    surgeT: 0,
  };
  G.shadow = null;
  G.phase = 'reel';
  G.tension = perfect ? 0.24 : 0.34;
  G.slack = 0;
  G.surging = false;
  G.prompt = '';
  if (perfect) toast(G, '✦ PERFECT STRIKE! Land it to grow the streak.');
  sfx.hookSet();
  sfx.splash(true);
  splashParticles(G, G.bobber.x, SURFACE_Y, 26, 1.1);
  addRipple(G, G.bobber.x, true);
  G.shake = Math.max(G.shake, 3 + sp.rarity);
}

function landCatch(G) {
  const c = G.hooked.catch;
  const sp = c.species;
  const perfect = !!G.hooked.perfect;
  if (perfect) {
    G.streak += 1;
    G.perfects += 1;
    G.bestStreak = Math.max(G.bestStreak, G.streak);
  }
  const streakBonus = Math.round(c.value
    * Math.min(0.5, G.streak * 0.1));
  const isNew = !G.collection[sp.id];
  const isRecord = !G.records[sp.id] || c.kg > G.records[sp.id];
  G.collection[sp.id] = (G.collection[sp.id] || 0) + 1;
  if (isRecord) G.records[sp.id] = c.kg;
  if (c.trophy) G.trophies += 1;
  const entry = { species: sp, kg: c.kg, cm: c.cm,
    value: c.value + streakBonus, baseValue: c.value, streakBonus,
    trophy: !!c.trophy, perfect, at: G.minutes, spot: G.spot };
  G.creel.push(entry);
  G.caughtToday += 1;
  const filled = creditOrders(G, entry);
  const relic = rollRelic(G, sp);
  G.lastCatch = { ...entry, isNew, isRecord, filled, relic,
    streak: G.streak };
  G.catchCardT = 0;
  G.phase = 'caught';
  G.bobber.active = false;
  G.shake = Math.max(G.shake, 4 + sp.rarity * 1.6);
  sfx.catchFanfare(sp.rarity);
  if (filled.length || relic) sfx.coin();
  splashParticles(G, 430, SURFACE_Y, 34, 1.3);
  addRipple(G, 430, true);
  advanceClock(G, 14);
}

function loseFish(G, reason) {
  const name = G.hooked ? G.hooked.species.name : 'fish';
  G.hooked = null;
  G.phase = 'idle';
  G.bobber.active = false;
  G.surging = false;
  G.streak = 0;
  if (reason === 'snap') {
    G.prompt = 'The line snapped! Ease off during surges.';
    toast(G, '💥 Line snapped — the ' + name + ' keeps your hook.');
    sfx.lineSnap();
    G.shake = Math.max(G.shake, 7);
  } else {
    G.prompt = 'It shook free in the slack. Keep gentle pressure on.';
    toast(G, 'The ' + name + ' slipped the hook…');
    sfx.escape();
  }
  advanceClock(G, 11);
}

export function dismissCatch(G) {
  if (G.phase !== 'caught') return;
  G.hooked = null;
  if (G.minutes >= DAY_END) { endDay(G); return; }
  G.phase = 'idle';
  G.prompt = 'Hold SPACE to cast — ' + SPOTS[G.spot].name
    + ', ' + weatherById(G.weather).name.toLowerCase();
}

export function sellAll(G) {
  if (G.creel.length === 0) return;
  const value = G.creel.reduce((s, c) => s + c.value, 0);
  G.shells += value;
  G.festivalEarned += value;
  G.creel = [];
  toast(G, 'Sold the day for ' + value + ' shells. Ledger: '
    + G.festivalEarned + '/' + FESTIVAL_TARGET + '.');
  sfx.coin();
}

export function buyBait(G, baitId) {
  const bait = BAITS.find((b) => b.id === baitId);
  if (!bait || G.shells < bait.price) { sfx.denied(); return; }
  G.shells -= bait.price;
  G.baitCounts[bait.id] += bait.pack;
  G.bait = bait.id;
  toast(G, '+' + bait.pack + ' ' + bait.name + ' — tied on and ready.');
  sfx.coin();
}

export function buyGear(G, gearId) {
  const gear = GEAR.find((g) => g.id === gearId);
  if (!gear) return;
  const next = gear.tiers[G.gear[gearId] + 1];
  if (!next || G.shells < next.price) { sfx.denied(); return; }
  G.shells -= next.price;
  G.gear[gearId] += 1;
  toast(G, '✦ ' + next.name + ' — ' + next.note + '.');
  sfx.coin();
}

export function cycleBait(G) {
  const owned = BAITS.filter((b) => G.baitCounts[b.id] > 0);
  if (owned.length === 0) {
    toast(G, 'No bait left — the shop (B) sells more.');
    sfx.denied();
    return;
  }
  const idx = owned.findIndex((b) => b.id === G.bait);
  G.bait = owned[(idx + 1) % owned.length].id;
  toast(G, 'Bait: ' + owned[(idx + 1) % owned.length].name
    + ' ×' + G.baitCounts[G.bait]);
  sfx.uiClick();
}

export function setSpot(G, index) {
  if (index === G.spot || !SPOTS[index]) return;
  if (['waiting', 'bite', 'reel', 'casting'].includes(G.phase)) {
    toast(G, 'Finish this cast before moving spots.');
    return;
  }
  G.spot = index;
  G.bobber.active = false;
  if (G.phase !== 'title' && G.phase !== 'summary') G.phase = 'idle';
  G.prompt = SPOTS[index].name + ' — ' + SPOTS[index].note;
  sfx.uiClick();
}

// The per-frame simulation. dt in seconds, already clamped by the loop.
export function update(G, dt, t) {
  G.toastT = Math.max(0, G.toastT - dt);
  G.shake = Math.max(0, G.shake - dt * 16);
  G.nibbleDip = Math.max(0, G.nibbleDip - dt * 2.4);
  if (G.phase === 'caught') G.catchCardT += dt;

  for (const f of G.ambient) {
    f.x += f.dir * f.speed * dt;
    f.y += Math.sin(t * 1.3 + f.phase) * 5 * dt;
    if (f.x > 1240) f.dir = -1;
    if (f.x < 420) f.dir = 1;
  }
  for (const bb of G.bubbles) {
    bb.y -= bb.speed * dt;
    bb.x += Math.sin(t * 2 + bb.r * 9) * 6 * dt;
    if (bb.y < SURFACE_Y + 8) {
      bb.y = SURFACE_Y + 250 + G.rng() * 40;
      bb.x = 410 + G.rng() * 840;
    }
  }
  G.ripples = G.ripples.filter((r) => {
    r.r += r.grow * dt;
    r.alpha -= dt * 0.55;
    return r.alpha > 0;
  });
  G.particles = G.particles.filter((p) => {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 520 * dt;
    p.life -= dt;
    return p.life > 0 && p.y < SURFACE_Y + 26;
  });
  if (t > G.gullAt) {
    G.gullAt = t + 7 + G.rng() * 12;
    if (G.phase !== 'title') sfx.gull();
  }
  if (G.paused || G.panel) return;

  if (G.phase === 'charging') {
    const speed = gearBonus(G).castSpeed;
    G.castPower += G.castDir * dt / speed;
    if (G.castPower >= 1) { G.castPower = 1; G.castDir = -1; }
    if (G.castPower <= 0) { G.castPower = 0; G.castDir = 1; }
  } else if (G.phase === 'casting') {
    const b = G.bobber;
    b.flightT += dt;
    const k = Math.min(1, b.flightT / b.flightDur);
    b.x = 452 + (b.targetX - 452) * k;
    b.y = 214 + (SURFACE_Y - 214) * k - Math.sin(k * Math.PI) * 150;
    if (k >= 1) landBobber(G);
  } else if (G.phase === 'waiting') {
    G.waitT += dt;
    const s = G.shadow;
    if (s) {
      // The shadow closes in, circling tighter as the bite nears.
      const closeness = Math.min(1, G.waitT / G.biteAt);
      const orbit = 150 * (1 - closeness) + 26;
      s.x = G.bobber.x + Math.sin(G.waitT * 1.15) * orbit;
      s.y += ((SURFACE_Y + 52 + s.species.depth * 80) - s.y) * dt * 1.4;
      s.dir = Math.cos(G.waitT * 1.15) >= 0 ? 1 : -1;
    }
    for (const at of G.nibbleAt) {
      if (G.waitT >= at && G.waitT - dt < at) {
        G.nibbleDip = 1;
        sfx.nibble();
        addRipple(G, G.bobber.x, false);
      }
    }
    if (G.waitT >= G.biteAt) {
      G.phase = 'bite';
      G.biteWindowMax = gearBonus(G).hookWindow
        * (1.12 - (s ? s.species.rarity * 0.07 : 0));
      G.biteWindow = G.biteWindowMax;
      G.prompt = 'NOW! Strike!';
      sfx.bite();
      splashParticles(G, G.bobber.x, SURFACE_Y, 20, 1);
      addRipple(G, G.bobber.x, true);
      G.shake = Math.max(G.shake, 2.5);
    }
  } else if (G.phase === 'bite') {
    G.biteWindow -= dt;
    if (G.biteWindow <= 0) {
      G.phase = 'idle';
      G.bobber.active = false;
      G.shadow = null;
      G.streak = 0;
      G.prompt = 'It spat the bait. The shadow melts away…';
      toast(G, 'Too slow — strike the instant it plunges.');
      sfx.escape();
      advanceClock(G, 9);
    }
  } else if (G.phase === 'reel' && G.hooked) {
    updateReel(G, dt, t);
  }
}

function updateReel(G, dt, t) {
  const h = G.hooked;
  const sp = h.species;
  const bonus = gearBonus(G);
  // Surge cycle: telegraphed strain, then a violent run.
  h.surgeAt -= dt;
  if (!G.surging && h.surgeAt <= 0) {
    G.surging = true;
    h.surgeT = 0.85 + G.rng() * 0.7;
    sfx.surge();
    splashParticles(G, h.x, SURFACE_Y, 12, 0.9);
  }
  if (G.surging) {
    h.surgeT -= dt;
    h.dist += sp.fight * 1.5 * dt;
    if (h.surgeT <= 0) {
      G.surging = false;
      h.surgeAt = (1.5 + G.rng() * 1.8) / (0.6 + sp.fight * 0.55);
    }
  }
  if (G.reeling) {
    const pull = (1.55 * bonus.reelSpeed) / (0.55 + sp.fight * 0.62);
    h.dist -= pull * dt * (G.surging ? 0.25 : 1);
    const strain = (G.surging ? 0.88 : 0.3) * sp.fight * bonus.tensionEase;
    G.tension += strain * dt;
    G.slack = Math.max(0, G.slack - dt * 2.2);
    h.stamina -= dt * 0.16;
    if (G.rng() < dt * 14) sfx.reelClick();
  } else {
    G.tension -= dt * (G.surging ? 0.34 : 0.5);
    G.slack += dt * 0.42 * bonus.slackRate * (G.surging ? 0.4 : 1);
    h.dist += sp.fight * 0.32 * dt;
  }
  G.tension = Math.max(0.04, G.tension);
  // The fish tires: late in the fight its surges weaken.
  if (h.stamina < 0.25) h.dist -= dt * 0.7;
  // Position: distance maps back onto the water; near the pier it leaps.
  const frac = Math.max(0, Math.min(1, h.dist / h.startDist));
  h.x = 428 + frac * (G.bobber.x - 428);
  const leap = frac < 0.3 ? Math.sin(t * 5.2) : 0;
  h.y = SURFACE_Y + 58 + sp.depth * 62 - Math.max(0, leap) * 118
    + Math.sin(t * 7) * 7;
  h.dir = G.surging ? 1 : -1;
  h.rotate = G.surging ? 0.24 : leap > 0.4 ? -0.42 : -0.1;
  if (leap > 0.92 && G.rng() < dt * 8) {
    splashParticles(G, h.x, SURFACE_Y, 10, 0.8);
    addRipple(G, h.x, false);
  }
  if (G.tension >= bonus.tensionLimit) { loseFish(G, 'snap'); return; }
  if (G.slack >= 1) { loseFish(G, 'slack'); return; }
  if (h.dist <= 0.15) landCatch(G);
}

export { speciesById };
