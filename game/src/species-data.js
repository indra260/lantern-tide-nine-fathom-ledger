// species-data.js — the living catalogue of Lantern Tide.
// Sixteen species, four spots, four baits, nine harbour orders and eight
// tide relics: every catalogue the ledger knows, as plain data, so the
// game logic and the painters read one truth.

export const RARITY_NAMES = ['Common', 'Uncommon', 'Rare', 'Epic', 'Legendary'];
export const RARITY_STARS = ['★', '★★', '★★★', '★★★★', '★★★★★'];

// depth: 0 shallows, 1 mid-water, 2 deep channel.
// hours: [from, to] in 24h clock where the species feeds hardest.
// spots: weight per spot index (pier, kelp, channel, chapel).
export const SPECIES = [
  { id: 'copper-minnow', name: 'Copper Minnow', rarity: 0, depth: 0,
    kg: [0.05, 0.3], cm: [6, 14], price: 4, fight: 0.25, hours: [6, 20],
    spots: [10, 6, 2, 4], bait: 'worm', body: '#d98a4b', belly: '#f6d9ae',
    fin: '#a85a28', pattern: 'plain', blurb: 'Pocket change with fins.' },
  { id: 'lantern-perch', name: 'Lantern Perch', rarity: 0, depth: 0,
    kg: [0.2, 0.9], cm: [14, 28], price: 9, fight: 0.4, hours: [6, 19],
    spots: [9, 7, 3, 5], bait: 'worm', body: '#e8b64c', belly: '#fff0c4',
    fin: '#c47b2a', pattern: 'stripes', blurb: 'It glows faintly at dusk.' },
  { id: 'reed-darter', name: 'Reed Darter', rarity: 1, depth: 0,
    kg: [0.15, 0.6], cm: [16, 32], price: 14, fight: 0.55, hours: [7, 18],
    spots: [5, 10, 2, 3], bait: 'shrimp', body: '#5da86b', belly: '#dff0c8',
    fin: '#2f6b45', pattern: 'stripes', blurb: 'Gone before the ripple settles.' },
  { id: 'ember-koi', name: 'Ember Koi', rarity: 1, depth: 0,
    kg: [0.4, 1.6], cm: [24, 48], price: 22, fight: 0.65, hours: [16, 20],
    spots: [6, 3, 1, 10], bait: 'anise', body: '#e0643a', belly: '#ffe3c2',
    fin: '#9c3a1e', pattern: 'spots', blurb: 'A coal that learned to swim.' },
  { id: 'moonscale-bream', name: 'Moonscale Bream', rarity: 1, depth: 1,
    kg: [0.5, 1.8], cm: [22, 42], price: 18, fight: 0.6, hours: [8, 20],
    spots: [7, 6, 6, 6], bait: 'worm', body: '#9fc6d8', belly: '#eef7fa',
    fin: '#5b8aa5', pattern: 'scales', blurb: 'Each scale holds a little moon.' },
  { id: 'mistral-mackerel', name: 'Mistral Mackerel', rarity: 1, depth: 1,
    kg: [0.5, 2.2], cm: [30, 58], price: 24, fight: 0.95, hours: [6, 12],
    spots: [4, 5, 9, 4], bait: 'shrimp', body: '#4d8fa8', belly: '#e6f4f8',
    fin: '#2c5a6e', pattern: 'stripes', blurb: 'It outruns the weather that named it.' },
  { id: 'kelp-pike', name: 'Kelp Pike', rarity: 2, depth: 1,
    kg: [1.2, 4.5], cm: [45, 85], price: 34, fight: 0.95, hours: [6, 17],
    spots: [2, 10, 4, 3], bait: 'shrimp', body: '#3e7d54', belly: '#cfe6b8',
    fin: '#24543a', pattern: 'spots', blurb: 'An ambush with a long memory.' },
  { id: 'starback-trout', name: 'Starback Trout', rarity: 2, depth: 1,
    kg: [0.6, 2.4], cm: [28, 52], price: 36, fight: 0.9, hours: [6, 11],
    spots: [6, 8, 5, 6], bait: 'shrimp', body: '#7fb2c9', belly: '#f2e8d5',
    fin: '#d97b6c', pattern: 'spots', blurb: 'A constellation that swims upstream.' },
  { id: 'crimson-snapper', name: 'Crimson Snapper', rarity: 3, depth: 1,
    kg: [1.5, 5.5], cm: [38, 72], price: 68, fight: 1.25, hours: [10, 19],
    spots: [4, 6, 9, 5], bait: 'shrimp', body: '#c8452c', belly: '#f6cfa8',
    fin: '#8f2a1a', pattern: 'scales', blurb: 'Red as a harbour warning flag.' },
  { id: 'gilded-carp', name: 'Gilded Carp', rarity: 3, depth: 0,
    kg: [2.0, 7.5], cm: [45, 90], price: 74, fight: 1.1, hours: [17, 20],
    spots: [9, 5, 3, 8], bait: 'anise', body: '#e0a92e', belly: '#ffedb8',
    fin: '#b06f14', pattern: 'scales', blurb: 'The festival judges pay double. Almost.' },
  { id: 'velvet-eel', name: 'Velvet Eel', rarity: 2, depth: 2,
    kg: [0.8, 3.2], cm: [55, 110], price: 38, fight: 0.85, hours: [16, 20],
    spots: [3, 5, 9, 7], bait: 'glow', body: '#5b4a8a', belly: '#c9bde8',
    fin: '#3c2f63', pattern: 'plain', blurb: 'It ties itself in polite knots.' },
  { id: 'chapel-bellfish', name: 'Chapel Bellfish', rarity: 2, depth: 2,
    kg: [1.0, 3.8], cm: [40, 78], price: 46, fight: 1.0, hours: [15, 20],
    spots: [1, 2, 5, 11], bait: 'glow', body: '#7a6a9e', belly: '#e8dff5',
    fin: '#4a3d6e', pattern: 'glowspots', blurb: 'It tolls, softly, under the chapel.' },
  { id: 'pearl-catfish', name: 'Pearl Catfish', rarity: 3, depth: 2,
    kg: [2.5, 8.0], cm: [50, 95], price: 62, fight: 1.2, hours: [15, 20],
    spots: [2, 4, 10, 7], bait: 'glow', body: '#8d99ae', belly: '#f4f1de',
    fin: '#5d6b82', pattern: 'whiskers', blurb: 'It tastes the dark with silver threads.' },
  { id: 'aurora-ray', name: 'Aurora Ray', rarity: 3, depth: 2,
    kg: [3.0, 9.5], cm: [70, 140], price: 88, fight: 1.35, hours: [18, 20],
    spots: [0, 2, 8, 9], bait: 'glow', body: '#3a7d8c', belly: '#d8f5e8',
    fin: '#7fd08a', pattern: 'glowspots', blurb: 'The northern lights, folded flat.' },
  { id: 'ghost-sturgeon', name: 'Ghost Sturgeon', rarity: 4, depth: 2,
    kg: [6.0, 18.0], cm: [90, 160], price: 140, fight: 1.6, hours: [18, 20],
    spots: [1, 2, 10, 8], bait: 'glow', body: '#cfd8dc', belly: '#ffffff',
    fin: '#90a4ae', pattern: 'ridges', blurb: 'Older than the pier. It knows.' },
  { id: 'ninth-tide', name: 'The Ninth-Tide Leviathan', rarity: 4, depth: 2,
    kg: [14.0, 30.0], cm: [150, 240], price: 260, fight: 2.0, hours: [19, 20],
    spots: [0, 1, 10, 10], bait: 'anise', body: '#274156', belly: '#9fd8e8',
    fin: '#ffb84d', pattern: 'glowspots', blurb: 'Nine tides turn. The tenth is its.' },
];

export const SPOTS = [
  { id: 'pier', name: 'Lantern Pier', key: '1', depthBias: 0,
    note: 'Shallow, friendly, close to the soup stall.',
    sky: ['#ffd9a0', '#ff9e7d'], water: ['#2e7d8c', '#14424f'] },
  { id: 'kelp', name: 'Kelp Garden', key: '2', depthBias: 1,
    note: 'Green shadows. Pike country at dawn.',
    sky: ['#cdeac0', '#7fc8a9'], water: ['#2f8f6e', '#123f33'] },
  { id: 'channel', name: 'Deep Channel', key: '3', depthBias: 2,
    note: 'Nine fathoms down, something old is listening.',
    sky: ['#b8c6e8', '#5d6fa8'], water: ['#2b5d8a', '#0d2c47'] },
  { id: 'chapel', name: 'Sunken Chapel', key: '4', depthBias: 2,
    note: 'A drowned bell below. Koi and bellfish keep it.',
    sky: ['#e8c8e8', '#7a5a9e'], water: ['#4a5a9e', '#1a2447'] },
];

export const BAITS = [
  { id: 'worm', name: 'Dock Worms', price: 2, pack: 5,
    note: 'Honest bait for honest fish.' },
  { id: 'shrimp', name: 'Brine Shrimp', price: 5, pack: 5,
    note: 'Pike and trout cannot resist.' },
  { id: 'glow', name: 'Glow Lure', price: 9, pack: 3,
    note: 'Calls the deep ones up at dusk.' },
  { id: 'anise', name: 'Star-Anise Dough', price: 12, pack: 3,
    note: 'Carp and legends follow the scent.' },
];

export const GEAR = [
  { id: 'rod', name: 'Rod', tiers: [
    { name: 'Bamboo Cane', price: 0, note: 'It bends. Mostly back.' },
    { name: 'Ashwood Rod', price: 60, note: '+cast control, wider window' },
    { name: 'Carbon Tide Rod', price: 160, note: '++control, widest window' },
  ] },
  { id: 'reel', name: 'Reel', tiers: [
    { name: 'Hand Spool', price: 0, note: 'Your wrist does the work.' },
    { name: 'Brass Reel', price: 70, note: '+reel speed' },
    { name: 'Nine-Gear Reel', price: 180, note: '++reel speed, gentler tension' },
  ] },
  { id: 'line', name: 'Line', tiers: [
    { name: 'Twine Line', price: 0, note: 'Snaps if you bully it.' },
    { name: 'Braided Line', price: 55, note: '+tension limit' },
    { name: 'Moonthread Line', price: 150, note: '++tension limit, slower slack loss' },
  ] },
];

export const WEATHERS = [
  { id: 'clear', name: 'Clear', icon: '☀', bite: 1.0, rare: 1.0,
    note: 'Glass water. Fish see everything.' },
  { id: 'breeze', name: 'Sea Breeze', icon: '≋', bite: 1.15, rare: 1.1,
    note: 'A chop on the surface hides your line.' },
  { id: 'rain', name: 'Soft Rain', icon: '☂', bite: 1.3, rare: 1.25,
    note: 'Rain rings wake the whole bay.' },
  { id: 'golden', name: 'Golden Hour', icon: '✦', bite: 1.2, rare: 1.6,
    note: 'The ledger hour. Rare fish rise.' },
];

// Harbour orders: the town's daily wants. Three are pinned to the board
// each day (rotating through all nine); filling one pays shells straight
// into the festival ledger, so a targeted day beats a lucky one.
// kind: species | spot | depth | rarity | trophy. need = fish required.
export const ORDERS = [
  { id: 'soup-pike', who: 'Soup stall', text: '2 Kelp Pike for the chowder',
    kind: 'species', target: 'kelp-pike', need: 2, reward: 60 },
  { id: 'chapel-koi', who: 'Bell keeper', text: '2 Ember Koi at the Sunken Chapel',
    kind: 'species-spot', target: 'ember-koi', spot: 3, need: 2, reward: 70 },
  { id: 'deep-haul', who: 'Marigold', text: '3 fish from the deep water',
    kind: 'depth', target: 2, need: 3, reward: 55 },
  { id: 'rare-table', who: 'Festival table', text: '2 Rare-or-better fish',
    kind: 'rarity', target: 2, need: 2, reward: 80 },
  { id: 'pier-picnic', who: 'Lantern crew', text: '4 fish off Lantern Pier',
    kind: 'spot', target: 0, need: 4, reward: 45 },
  { id: 'trophy-shelf', who: 'Harbour master', text: '1 Trophy-class fish',
    kind: 'trophy', target: 1, need: 1, reward: 75 },
  { id: 'eel-supper', who: 'Night ferryman', text: '2 Velvet Eels after dark falls',
    kind: 'species', target: 'velvet-eel', need: 2, reward: 85 },
  { id: 'kelp-round', who: 'Net menders', text: '3 fish from the Kelp Garden',
    kind: 'spot', target: 1, need: 3, reward: 50 },
  { id: 'legend-watch', who: 'The ledger itself', text: '1 Epic-or-better fish',
    kind: 'rarity', target: 3, need: 1, reward: 120 },
];

// Tide relics: what the deep gives back besides fish. A deep catch may
// haul one up on the same line; each is worth shells and fills the
// relic shelf in the log (8 to find).
export const RELICS = [
  { id: 'brass-key', name: 'Brass Chapel Key', icon: '🔑', value: 35,
    blurb: 'It still turns. Somewhere.' },
  { id: 'tide-coin', name: 'Ninth-Tide Coin', icon: '🪙', value: 28,
    blurb: 'Heads: a lantern. Tails: a wave.' },
  { id: 'pearl-locket', name: 'Pearl Locket', icon: '🦪', value: 42,
    blurb: 'Inside, a portrait of the bay.' },
  { id: 'glass-float', name: 'Glass Net Float', icon: '🔮', value: 22,
    blurb: 'Green as bottle-light at noon.' },
  { id: 'bell-clapper', name: 'Bell Clapper', icon: '🔔', value: 48,
    blurb: 'The chapel misses this.' },
  { id: 'sailors-compass', name: "Sailor's Compass", icon: '🧭', value: 38,
    blurb: 'It points at fish. Probably.' },
  { id: 'amber-hook', name: 'Amber Hook', icon: '🪝', value: 30,
    blurb: 'Older than the pier, sharper too.' },
  { id: 'moon-bottle', name: 'Bottled Moonlight', icon: '🍾', value: 55,
    blurb: 'Do not shake. Do not open at noon.' },
];

export const DEPTH_NAMES = ['Shallows', 'Mid-water', 'Deep'];
export const FESTIVAL_TARGET = 450;
export const FESTIVAL_DAYS = 3;
export const DAY_START = 6 * 60;
export const DAY_END = 20 * 60;

export function speciesById(id) {
  return SPECIES.find((s) => s.id === id) || SPECIES[0];
}
export function baitById(id) {
  return BAITS.find((b) => b.id === id) || BAITS[0];
}
export function weatherById(id) {
  return WEATHERS.find((w) => w.id === id) || WEATHERS[0];
}
export function formatClock(minutes) {
  const h = Math.floor(minutes / 60);
  const m = Math.floor(minutes % 60);
  return String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0');
}
export function daypartName(minutes) {
  if (minutes < 9 * 60) return 'Morning';
  if (minutes < 13 * 60) return 'Midday';
  if (minutes < 17 * 60) return 'Afternoon';
  if (minutes < 19 * 60) return 'Golden dusk';
  return 'Lantern dark';
}
// The three orders pinned today: a deterministic rotation through the
// nine, so every festival day asks for something different.
export function ordersForDay(day) {
  const start = ((day - 1) * 3) % ORDERS.length;
  return [0, 1, 2].map((i) => ORDERS[(start + i) % ORDERS.length]);
}
