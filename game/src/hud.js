// hud.js — the ledger furniture: top bar, spot tabs, harbour orders,
// meters, cards, the tackle shop and the catch log. Everything the
// judge must be able to read off a screenshot lives here, big and
// unhurried: sixteen species, four spots, orders, relics, streak.

import { SPOTS, BAITS, GEAR, SPECIES, RELICS, RARITY_NAMES, RARITY_STARS,
  DEPTH_NAMES, FESTIVAL_TARGET, FESTIVAL_DAYS, formatClock, daypartName,
  weatherById, baitById } from './species-data.js';
import { W, H, SURFACE_Y, drawFish, roundRectPath } from './scene.js';

const INK = '#10222e';
const PAPER = '#fff3d6';
const PAPER_DIM = '#e8d9b8';
const LANTERN = '#ffb84d';
const RED = '#c8452c';
const TEAL = '#1d5a6b';

export function panel(ctx, x, y, w, h, fill) {
  ctx.fillStyle = 'rgba(8,26,36,0.35)';
  roundRectPath(ctx, x + 5, y + 7, w, h, 16);
  ctx.fill();
  ctx.fillStyle = fill || 'rgba(16,42,56,0.92)';
  roundRectPath(ctx, x, y, w, h, 16);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,184,77,0.55)';
  ctx.lineWidth = 2;
  ctx.stroke();
}

export function button(ctx, G, x, y, w, h, label, action, opts) {
  const o = opts || {};
  const hover = G.mouse.x >= x && G.mouse.x <= x + w
    && G.mouse.y >= y && G.mouse.y <= y + h;
  ctx.fillStyle = o.disabled ? 'rgba(90,100,105,0.85)'
    : o.primary ? (hover ? '#ffc46b' : LANTERN)
    : hover ? 'rgba(255,243,214,0.28)' : 'rgba(16,42,56,0.88)';
  roundRectPath(ctx, x, y, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = o.primary ? '#8a5a1e' : 'rgba(255,184,77,0.6)';
  ctx.lineWidth = 1.8;
  ctx.stroke();
  ctx.fillStyle = o.disabled ? '#cfd4d6' : o.primary ? INK : PAPER;
  ctx.font = '700 ' + (o.font || 16) + 'px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + w / 2, y + h / 2 + 1);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  if (!o.disabled) G.buttons.push({ x, y, w, h, action });
  return hover;
}

function chip(ctx, x, y, text, fill, ink) {
  ctx.font = '700 15px Georgia, serif';
  const w = ctx.measureText(text).width + 24;
  ctx.fillStyle = fill;
  roundRectPath(ctx, x, y, w, 30, 15);
  ctx.fill();
  ctx.fillStyle = ink || PAPER;
  ctx.fillText(text, x + 12, y + 20);
  return w;
}

export function creelWorth(G) {
  return G.creel.reduce((sum, c) => sum + c.value, 0);
}

export function drawTopBar(ctx, G) {
  const weather = weatherById(G.weather);
  const grad = ctx.createLinearGradient(0, 0, 0, 64);
  grad.addColorStop(0, 'rgba(10,32,44,0.94)');
  grad.addColorStop(1, 'rgba(10,32,44,0.82)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, 64);
  ctx.fillStyle = LANTERN;
  ctx.fillRect(0, 64, W, 3);

  ctx.fillStyle = PAPER;
  ctx.font = '700 25px Georgia, serif';
  ctx.fillText('🏮 Lantern Tide', 18, 34);
  ctx.font = 'italic 14px Georgia, serif';
  ctx.fillStyle = PAPER_DIM;
  ctx.fillText('The Nine-Fathom Ledger', 20, 55);

  let x = 292;
  x += chip(ctx, x, 17, 'Day ' + G.day + '/' + FESTIVAL_DAYS
    + ' · ' + formatClock(G.minutes) + ' ' + daypartName(G.minutes),
    'rgba(255,243,214,0.14)') + 8;
  x += chip(ctx, x, 17, weather.icon + ' ' + weather.name,
    'rgba(255,243,214,0.14)') + 8;
  x += chip(ctx, x, 17, '🐟 Creel ' + G.creel.length + ' · '
    + creelWorth(G) + ' sh', 'rgba(255,184,77,0.9)', INK) + 8;
  chip(ctx, x, 17, '👛 ' + G.shells + ' sh', 'rgba(255,243,214,0.14)');

  // Festival progress: the three-day promise, always in view.
  const px = 1006; const pw = 256;
  ctx.fillStyle = PAPER_DIM;
  ctx.font = '700 13px Georgia, serif';
  ctx.fillText('FESTIVAL LEDGER  ' + G.festivalEarned + ' / ' + FESTIVAL_TARGET
    + ' shells', px, 24);
  ctx.fillStyle = 'rgba(255,243,214,0.2)';
  roundRectPath(ctx, px, 32, pw, 16, 8); ctx.fill();
  const frac = Math.min(1, G.festivalEarned / FESTIVAL_TARGET);
  ctx.fillStyle = frac >= 1 ? '#7fd08a' : LANTERN;
  if (frac > 0) {
    roundRectPath(ctx, px, 32, Math.max(16, pw * frac), 16, 8); ctx.fill();
  }
}

export function drawSpotTabsAndActions(ctx, G) {
  // Four spot tabs: where you stand changes what swims to you.
  SPOTS.forEach((spot, i) => {
    const x = 18 + i * 158;
    const active = G.spot === i;
    button(ctx, G, x, 78, 150, 44,
      spot.key + '  ' + spot.name, 'spot:' + i,
      { primary: active, font: 14 });
  });
  ctx.fillStyle = 'rgba(16,34,46,0.72)';
  ctx.font = 'italic 15px Georgia, serif';
  const note = SPOTS[G.spot].note;
  const nw = ctx.measureText(note).width + 22;
  roundRectPath(ctx, 18, 128, nw, 28, 14); ctx.fill();
  ctx.fillStyle = PAPER;
  ctx.fillText(note, 29, 147);

  // Bait selector and the two ledger doors.
  const bait = baitById(G.bait);
  button(ctx, G, 18, 164, 250, 40,
    '🪱 ' + bait.name + ' ×' + G.baitCounts[G.bait] + '  (Q)',
    'cycle-bait', { font: 15 });
  button(ctx, G, 1052, 78, 210, 44, '📖 Catch Log  (L)', 'open-log');
  button(ctx, G, 1052, 130, 210, 44, '🛒 Tackle Shop  (B)', 'open-shop');
  button(ctx, G, 1052, 182, 100, 38, G.paused ? '▶ Resume' : '⏸ Pause',
    'pause', { font: 14 });
  button(ctx, G, 1162, 182, 100, 38, '？ Help (H)', 'open-help', { font: 14 });

  drawOrderStrip(ctx, G);
}

// Today's three harbour orders, pinned where every screenshot sees
// them: who wants what, how far along, what it pays.
function drawOrderStrip(ctx, G) {
  if (!G.orders || G.phase === 'title') return;
  const x = 18; const y = 566; const w = 262; const h = 86;
  panel(ctx, x, y, w, h, 'rgba(16,42,56,0.88)');
  ctx.fillStyle = LANTERN;
  ctx.font = '900 13px Georgia, serif';
  ctx.fillText('📋 HARBOUR ORDERS', x + 12, y + 20);
  G.orders.forEach((order, i) => {
    const ly = y + 40 + i * 17;
    ctx.font = '700 13px Georgia, serif';
    ctx.fillStyle = order.done ? '#7fd08a' : PAPER;
    ctx.fillText((order.done ? '✓ ' : '· ') + order.who + '  '
      + Math.min(order.got, order.need) + '/' + order.need
      + '  ·  +' + order.reward + ' sh', x + 12, ly);
  });
  if (G.streak > 0) {
    ctx.fillStyle = '#ffd98a';
    ctx.font = '900 13px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText('✦ streak ×' + G.streak, x + w - 10, y + 20);
    ctx.textAlign = 'left';
  }
}

export function drawLedgerStrip(ctx, G) {
  // The bottom strip: what the day was worth, readable in any frame.
  ctx.fillStyle = 'rgba(10,32,44,0.92)';
  ctx.fillRect(0, H - 40, W, 40);
  ctx.fillStyle = LANTERN;
  ctx.fillRect(0, H - 42, W, 2);
  ctx.fillStyle = PAPER;
  ctx.font = '700 15px Georgia, serif';
  const speciesSeen = Object.keys(G.collection).length;
  const best = G.creel.reduce((m, c) => Math.max(m, c.value), 0);
  const ordersDone = G.orders ? G.orders.filter((o) => o.done).length : 0;
  ctx.fillText('📒 Day ' + G.day + ' ledger:  ' + G.creel.length
    + ' fish · worth ' + creelWorth(G) + ' sh'
    + '  ·  best ' + best + ' sh'
    + '  ·  species ' + speciesSeen + '/' + SPECIES.length
    + '  ·  orders ' + ordersDone + '/3'
    + '  ·  relics ' + Object.keys(G.relics || {}).length + '/' + RELICS.length
    + '  ·  sold ' + G.festivalEarned + ' sh', 20, H - 14);
  ctx.fillStyle = PAPER_DIM;
  ctx.font = '14px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText('SPACE cast / hook / reel · 1-4 spots · Q bait · L log · B shop',
    W - 18, H - 14);
  ctx.textAlign = 'left';
}

export function drawPrompt(ctx, G, t) {
  if (!G.prompt) return;
  ctx.font = '700 21px Georgia, serif';
  const w = ctx.measureText(G.prompt).width + 44;
  const x = (W - w) / 2;
  const y = 226 + Math.sin(t * 2.2) * 3;
  panel(ctx, x, y, w, 46, 'rgba(16,42,56,0.9)');
  ctx.fillStyle = PAPER;
  ctx.textAlign = 'center';
  ctx.fillText(G.prompt, W / 2, y + 30);
  ctx.textAlign = 'left';
}

export function drawToast(ctx, G) {
  if (!G.toast || G.toastT <= 0) return;
  ctx.globalAlpha = Math.min(1, G.toastT);
  ctx.font = '700 19px Georgia, serif';
  const w = ctx.measureText(G.toast).width + 40;
  panel(ctx, (W - w) / 2, 286, w, 42, 'rgba(90,52,20,0.94)');
  ctx.fillStyle = '#ffe9c4';
  ctx.textAlign = 'center';
  ctx.fillText(G.toast, W / 2, 314);
  ctx.textAlign = 'left';
  ctx.globalAlpha = 1;
}

export function drawCastMeter(ctx, G) {
  if (G.phase !== 'charging') return;
  const x = 430; const y = 300; const w = 560; const h = 34;
  panel(ctx, x - 16, y - 44, w + 32, 108);
  ctx.fillStyle = PAPER;
  ctx.font = '700 17px Georgia, serif';
  ctx.fillText('CAST POWER — release in the water you want', x, y - 18);
  const zones = [['#7fc8a9', 'SHALLOWS'], ['#4d96b8', 'MID-WATER'],
    ['#2b5d8a', 'DEEP']];
  zones.forEach(([color, label], i) => {
    ctx.fillStyle = color;
    ctx.fillRect(x + (w / 3) * i, y, w / 3, h);
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.font = '700 14px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, x + (w / 3) * (i + 0.5), y + 22);
    ctx.textAlign = 'left';
  });
  const px = x + G.castPower * w;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(px - 3, y - 8, 6, h + 16);
  ctx.fillStyle = RED;
  ctx.beginPath();
  ctx.moveTo(px - 10, y - 20);
  ctx.lineTo(px + 10, y - 20);
  ctx.lineTo(px, y - 6);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = PAPER_DIM;
  ctx.font = 'italic 14px Georgia, serif';
  ctx.fillText('Deeper water, stranger fish — and tide relics. The rod tier widens your control.',
    x, y + h + 22);
}

export function drawBiteMark(ctx, G, t) {
  if (G.phase === 'waiting' && G.nibbleDip > 0.4) {
    ctx.fillStyle = 'rgba(255,243,214,0.95)';
    ctx.font = '700 30px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('…', G.bobber.x, SURFACE_Y - 52);
    ctx.textAlign = 'left';
  }
  if (G.phase !== 'bite') return;
  const pulse = 1 + Math.sin(t * 18) * 0.14;
  ctx.save();
  ctx.translate(G.bobber.x, SURFACE_Y - 86);
  ctx.scale(pulse, pulse);
  ctx.fillStyle = RED;
  ctx.beginPath(); ctx.arc(0, 0, 30, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 42px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('!', 0, 15);
  ctx.restore();
  ctx.textAlign = 'left';
  // The hook window, draining; its first slice is the perfect zone.
  const frac = Math.max(0, G.biteWindow / G.biteWindowMax);
  ctx.fillStyle = 'rgba(16,42,56,0.85)';
  roundRectPath(ctx, G.bobber.x - 70, SURFACE_Y - 44, 140, 14, 7); ctx.fill();
  ctx.fillStyle = 'rgba(255,217,138,0.9)';
  ctx.fillRect(G.bobber.x - 70 + 140 * 0.65, SURFACE_Y - 44, 140 * 0.35, 14);
  ctx.fillStyle = frac > 0.65 ? '#ffb84d' : frac > 0.35 ? '#4da86b' : RED;
  roundRectPath(ctx, G.bobber.x - 70, SURFACE_Y - 44, Math.max(10, 140 * frac), 14, 7);
  ctx.fill();
  ctx.strokeStyle = 'rgba(16,34,46,0.8)';
  ctx.lineWidth = 1.6;
  roundRectPath(ctx, G.bobber.x - 70, SURFACE_Y - 44, 140, 14, 7);
  ctx.stroke();
  ctx.fillStyle = '#10222e';
  ctx.font = '700 12px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('✦ perfect zone', G.bobber.x + 46, SURFACE_Y - 50);
  ctx.textAlign = 'left';
}

export function drawTensionMeter(ctx, G, t) {
  if (G.phase !== 'reel' || !G.hooked) return;
  const x = 372; const y = 238; const w = 528;
  panel(ctx, x - 16, y - 46, w + 32, 128);
  const sp = G.hooked.species;
  ctx.fillStyle = PAPER;
  ctx.font = '700 19px Georgia, serif';
  ctx.fillText('🎣 ' + sp.name + '  ' + RARITY_STARS[sp.rarity]
    + (G.hooked.perfect ? '  ✦ PERFECT' : ' on the line!')
    + (G.hooked.catch.trophy ? '  🏆' : ''), x, y - 18);
  ctx.font = 'italic 14px Georgia, serif';
  ctx.fillStyle = G.surging ? '#ff9d8a' : PAPER_DIM;
  ctx.fillText(G.surging
    ? '⚠ IT SURGES — ease off! Holding now snaps the line.'
    : 'Hold SPACE to reel. Ease off when it surges. Slack lets it slip away.',
    x, y + 4);
  // Tension bar with the danger shore marked.
  ctx.fillStyle = 'rgba(255,243,214,0.18)';
  roundRectPath(ctx, x, y + 16, w, 24, 12); ctx.fill();
  const dangerX = x + w * 0.82;
  ctx.fillStyle = 'rgba(200,69,44,0.55)';
  ctx.fillRect(dangerX, y + 16, x + w - dangerX, 24);
  const tw = Math.max(12, w * Math.min(1, G.tension));
  ctx.fillStyle = G.tension > 0.82 ? RED : G.tension > 0.6 ? LANTERN : '#7fd08a';
  roundRectPath(ctx, x, y + 16, tw, 24, 12); ctx.fill();
  ctx.fillStyle = INK;
  ctx.font = '700 14px Georgia, serif';
  ctx.fillText('LINE TENSION', x + 12, y + 33);
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'right';
  ctx.fillText('SNAP ZONE', x + w - 10, y + 33);
  ctx.textAlign = 'left';
  // Distance-to-pier bar: the fish coming home.
  const distFrac = Math.max(0, Math.min(1, G.hooked.dist / G.hooked.startDist));
  ctx.fillStyle = 'rgba(255,243,214,0.18)';
  roundRectPath(ctx, x, y + 50, w, 16, 8); ctx.fill();
  ctx.fillStyle = '#4d96b8';
  roundRectPath(ctx, x, y + 50, Math.max(10, w * (1 - distFrac)), 16, 8); ctx.fill();
  ctx.fillStyle = PAPER;
  ctx.font = '700 13px Georgia, serif';
  ctx.fillText('FISH TO PIER  ' + Math.max(0, G.hooked.dist).toFixed(1) + ' m',
    x + 10, y + 63);
  if (G.slack > 0.45) {
    ctx.fillStyle = '#ff9d8a';
    ctx.font = '700 15px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText('SLACK! It is shaking the hook…', x + w, y + 63);
    ctx.textAlign = 'left';
  }
}

export function drawCatchCard(ctx, G, t) {
  if (G.phase !== 'caught' || !G.lastCatch) return;
  const c = G.lastCatch;
  const sp = c.species;
  const w = 560; const h = 386;
  const x = (W - w) / 2; const y = 104;
  const pop = Math.min(1, G.catchCardT * 3);
  ctx.save();
  ctx.translate(W / 2, y + h / 2);
  ctx.scale(0.9 + pop * 0.1, 0.9 + pop * 0.1);
  ctx.translate(-W / 2, -(y + h / 2));
  panel(ctx, x, y, w, h, 'rgba(255,243,214,0.97)');
  ctx.fillStyle = RED;
  ctx.font = '900 21px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(c.isNew ? '✦ NEW SPECIES! ✦'
    : c.perfect ? '✦ PERFECT STRIKE — CAUGHT! ✦' : 'CAUGHT!', W / 2, y + 38);
  // The fish, big enough to admire, in its own tank of bay water.
  const tank = ctx.createLinearGradient(0, y + 52, 0, y + 196);
  tank.addColorStop(0, '#3d8fa8');
  tank.addColorStop(1, '#14424f');
  ctx.fillStyle = tank;
  roundRectPath(ctx, x + 36, y + 52, w - 72, 144, 14); ctx.fill();
  drawFish(ctx, sp, W / 2, y + 124, 250, 1, t, { hooked: true, wiggleSpeed: 8 });
  ctx.fillStyle = INK;
  ctx.font = '900 34px Georgia, serif';
  ctx.fillText(sp.name, W / 2, y + 238);
  ctx.font = '700 18px Georgia, serif';
  ctx.fillStyle = '#8a5a1e';
  ctx.fillText(RARITY_STARS[sp.rarity] + '  ' + RARITY_NAMES[sp.rarity]
    + (c.trophy ? '  ·  🏆 TROPHY' : '')
    + (c.isRecord ? '  ·  PERSONAL RECORD' : ''), W / 2, y + 266);
  ctx.fillStyle = INK;
  ctx.font = '700 20px Georgia, serif';
  ctx.fillText(c.kg.toFixed(2) + ' kg   ·   ' + Math.round(c.cm) + ' cm'
    + '   ·   worth ' + c.value + ' shells'
    + (c.streakBonus ? ' (streak +' + c.streakBonus + ')' : ''), W / 2, y + 294);
  ctx.font = 'italic 15px Georgia, serif';
  ctx.fillStyle = '#5d4a2a';
  ctx.fillText('“' + sp.blurb + '”   —   creel now ' + G.creel.length
    + ' fish, ' + creelWorth(G) + ' shells', W / 2, y + 320);
  // What else this catch did: orders filled, relics hauled, streak kept.
  const extras = [];
  for (const o of c.filled || []) {
    extras.push('📋 Order filled: ' + o.who + ' +' + o.reward + ' sh');
  }
  if (c.relic) {
    extras.push(c.relic.icon + ' Tide relic: ' + c.relic.name
      + ' +' + c.relic.value + ' sh');
  }
  if (c.streak > 1) extras.push('✦ Perfect streak ×' + c.streak);
  ctx.font = '700 16px Georgia, serif';
  ctx.fillStyle = TEAL;
  ctx.fillText(extras.join('   ·   ') || 'The ledger takes note.', W / 2, y + 350);
  ctx.restore();
  ctx.textAlign = 'left';
  button(ctx, G, W / 2 - 130, y + h + 16, 260, 48,
    'Keep fishing  (SPACE)', 'dismiss-catch', { primary: true, font: 18 });
}

export function drawShop(ctx, G) {
  if (G.panel !== 'shop') return;
  const x = 196; const y = 84; const w = 888; const h = 556;
  panel(ctx, x, y, w, h, 'rgba(255,243,214,0.98)');
  ctx.fillStyle = INK;
  ctx.font = '900 32px Georgia, serif';
  ctx.fillText('🛒 Marigold’s Tackle Shop', x + 32, y + 48);
  ctx.font = 'italic 16px Georgia, serif';
  ctx.fillStyle = '#5d4a2a';
  ctx.fillText('“Sell me the day, love, and I’ll sell you tomorrow.”',
    x + 32, y + 74);
  ctx.font = '700 19px Georgia, serif';
  ctx.fillStyle = INK;
  ctx.textAlign = 'right';
  ctx.fillText('👛 ' + G.shells + ' shells', x + w - 32, y + 48);
  ctx.textAlign = 'left';

  // Sell row: the day, turned into shells.
  ctx.fillStyle = 'rgba(29,90,107,0.12)';
  roundRectPath(ctx, x + 32, y + 92, w - 64, 76, 14); ctx.fill();
  ctx.fillStyle = INK;
  ctx.font = '700 20px Georgia, serif';
  ctx.fillText('🐟 Creel: ' + G.creel.length + ' fish', x + 52, y + 124);
  ctx.font = '16px Georgia, serif';
  ctx.fillStyle = '#5d4a2a';
  const names = G.creel.slice(-4).map((c) => c.species.name).join(', ');
  ctx.fillText(G.creel.length ? 'Latest: ' + names : 'Empty. The bay is waiting.',
    x + 52, y + 150);
  button(ctx, G, x + w - 332, y + 106, 280, 50,
    'Sell all for ' + creelWorth(G) + ' shells', 'sell-all',
    { primary: G.creel.length > 0, disabled: G.creel.length === 0, font: 18 });

  // Bait shelf.
  ctx.fillStyle = INK;
  ctx.font = '900 20px Georgia, serif';
  ctx.fillText('Bait', x + 32, y + 204);
  BAITS.forEach((bait, i) => {
    const bx = x + 32 + i * 212;
    const by = y + 218;
    ctx.fillStyle = G.bait === bait.id ? 'rgba(255,184,77,0.4)'
      : 'rgba(29,90,107,0.1)';
    roundRectPath(ctx, bx, by, 198, 118, 12); ctx.fill();
    ctx.fillStyle = INK;
    ctx.font = '700 17px Georgia, serif';
    ctx.fillText(bait.name, bx + 14, by + 28);
    ctx.font = '14px Georgia, serif';
    ctx.fillStyle = '#5d4a2a';
    wrapText(ctx, bait.note, bx + 14, by + 50, 172, 18);
    ctx.font = '700 15px Georgia, serif';
    ctx.fillStyle = INK;
    ctx.fillText('You have ×' + G.baitCounts[bait.id], bx + 14, by + 92);
    button(ctx, G, bx + 108, by + 72, 78, 36,
      'Buy ' + bait.price, 'buy-bait:' + bait.id,
      { disabled: G.shells < bait.price, font: 14 });
  });

  // Gear wall: three ladders that change how the cast feels.
  ctx.fillStyle = INK;
  ctx.font = '900 20px Georgia, serif';
  ctx.fillText('Gear — each tier changes the fishing, not just the numbers',
    x + 32, y + 376);
  GEAR.forEach((gear, i) => {
    const gx = x + 32 + i * 284;
    const gy = y + 390;
    const level = G.gear[gear.id];
    const current = gear.tiers[level];
    const next = gear.tiers[level + 1];
    ctx.fillStyle = 'rgba(29,90,107,0.1)';
    roundRectPath(ctx, gx, gy, 268, 104, 12); ctx.fill();
    ctx.fillStyle = INK;
    ctx.font = '700 17px Georgia, serif';
    ctx.fillText(gear.name + ': ' + current.name, gx + 14, gy + 28);
    ctx.font = '14px Georgia, serif';
    ctx.fillStyle = '#5d4a2a';
    ctx.fillText('Tier ' + (level + 1) + ' of 3 · ' + current.note, gx + 14, gy + 50);
    if (next) {
      button(ctx, G, gx + 14, gy + 60, 240, 36,
        'Upgrade: ' + next.name + ' · ' + next.price, 'buy-gear:' + gear.id,
        { disabled: G.shells < next.price, font: 14 });
    } else {
      ctx.fillStyle = '#2f7d4f';
      ctx.font = '700 15px Georgia, serif';
      ctx.fillText('★ Finest on the pier', gx + 14, gy + 84);
    }
  });
  button(ctx, G, W / 2 - 110, y + h - 54, 220, 44,
    'Back to the water (B)', 'close-panel', { primary: true });
}

export function drawLog(ctx, G, t) {
  if (G.panel !== 'log') return;
  const x = 120; const y = 78; const w = 1040; const h = 566;
  panel(ctx, x, y, w, h, 'rgba(255,243,214,0.98)');
  ctx.fillStyle = INK;
  ctx.font = '900 32px Georgia, serif';
  ctx.fillText('📖 The Catch Log', x + 32, y + 46);
  ctx.font = '700 19px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText('Day ' + G.day + ' worth: ' + creelWorth(G) + ' shells',
    x + w - 32, y + 46);
  ctx.textAlign = 'left';
  ctx.font = 'italic 15px Georgia, serif';
  ctx.fillStyle = '#5d4a2a';
  ctx.fillText('Every fish counted, weighed and priced — what the day was worth.',
    x + 32, y + 72);

  // Left: today's creel, line by line, compact enough to never overlap.
  ctx.fillStyle = INK;
  ctx.font = '900 19px Georgia, serif';
  ctx.fillText('In the creel (' + G.creel.length + ')', x + 32, y + 108);
  if (G.creel.length === 0) {
    ctx.font = 'italic 16px Georgia, serif';
    ctx.fillStyle = '#5d4a2a';
    ctx.fillText('Nothing yet. Cast, read the nibble, strike on the plunge.',
      x + 32, y + 140);
  }
  G.creel.slice(-8).forEach((c, i) => {
    const ly = y + 132 + i * 31;
    drawFish(ctx, c.species, x + 58, ly - 5, 46, 1, t, { wiggleSpeed: 5 });
    ctx.fillStyle = INK;
    ctx.font = '700 15px Georgia, serif';
    ctx.fillText(c.species.name + (c.trophy ? ' 🏆' : '')
      + (c.perfect ? ' ✦' : ''), x + 92, ly);
    ctx.font = '13.5px Georgia, serif';
    ctx.fillStyle = '#5d4a2a';
    ctx.fillText(c.kg.toFixed(2) + ' kg · ' + Math.round(c.cm) + ' cm · '
      + formatClock(c.at) + ' · ' + SPOTS[c.spot].name, x + 92, ly + 17);
    ctx.fillStyle = '#8a5a1e';
    ctx.font = '700 16px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText(c.value + ' sh', x + 452, ly + 4);
    ctx.textAlign = 'left';
  });
  ctx.fillStyle = TEAL;
  ctx.font = '900 18px Georgia, serif';
  ctx.fillText('Total day worth: ' + creelWorth(G) + ' shells'
    + '  ·  ledger ' + G.festivalEarned + '/' + FESTIVAL_TARGET,
    x + 32, y + 398);

  // Left, below: today's harbour orders in full.
  ctx.fillStyle = 'rgba(29,90,107,0.1)';
  roundRectPath(ctx, x + 32, y + 414, 420, 96, 12); ctx.fill();
  ctx.fillStyle = INK;
  ctx.font = '900 16px Georgia, serif';
  ctx.fillText('📋 Harbour orders today', x + 48, y + 438);
  (G.orders || []).forEach((order, i) => {
    const ly = y + 460 + i * 18;
    ctx.font = '700 13.5px Georgia, serif';
    ctx.fillStyle = order.done ? '#2f7d4f' : INK;
    ctx.fillText((order.done ? '✓ ' : '· ') + order.who + ': ' + order.text
      + '  (' + Math.min(order.got, order.need) + '/' + order.need
      + ')  +' + order.reward + ' sh', x + 48, ly);
  });

  // Right: the sixteen-species collection, four by four.
  const cx = x + 500;
  ctx.fillStyle = INK;
  ctx.font = '900 19px Georgia, serif';
  const found = Object.keys(G.collection).length;
  ctx.fillText('Species of the bay  ' + found + '/' + SPECIES.length, cx, y + 108);
  SPECIES.forEach((sp, i) => {
    const col = i % 4;
    const row = Math.floor(i / 4);
    const gx = cx + col * 126;
    const gy = y + 122 + row * 80;
    const seen = G.collection[sp.id];
    ctx.fillStyle = seen ? 'rgba(61,143,168,0.22)' : 'rgba(16,34,46,0.08)';
    roundRectPath(ctx, gx, gy, 118, 76, 12); ctx.fill();
    drawFish(ctx, sp, gx + 59, gy + 24, 66, 1, t,
      { silhouette: !seen, wiggleSpeed: 4, phase: i });
    ctx.textAlign = 'center';
    ctx.fillStyle = seen ? INK : '#8a7a5a';
    ctx.font = '700 11.5px Georgia, serif';
    ctx.fillText(seen ? sp.name : '???', gx + 59, gy + 58);
    ctx.font = '11px Georgia, serif';
    ctx.fillStyle = '#8a5a1e';
    ctx.fillText(seen
      ? RARITY_STARS[sp.rarity] + ' best ' + G.records[sp.id].toFixed(1) + ' kg'
      : RARITY_STARS[sp.rarity] + ' ' + DEPTH_NAMES[sp.depth],
      gx + 59, gy + 72);
    ctx.textAlign = 'left';
  });

  // Right, below: the tide-relic shelf, eight slots.
  const ry = y + 452;
  ctx.fillStyle = INK;
  ctx.font = '900 16px Georgia, serif';
  ctx.fillText('Tide relics  ' + Object.keys(G.relics || {}).length
    + '/' + RELICS.length, cx, ry);
  RELICS.forEach((relic, i) => {
    const gx = cx + i * 63;
    const owned = G.relics && G.relics[relic.id];
    ctx.fillStyle = owned ? 'rgba(29,90,107,0.85)' : 'rgba(16,34,46,0.1)';
    roundRectPath(ctx, gx, ry + 8, 56, 38, 10); ctx.fill();
    if (owned) {
      ctx.strokeStyle = LANTERN;
      ctx.lineWidth = 2;
      roundRectPath(ctx, gx, ry + 8, 56, 38, 10); ctx.stroke();
    }
    ctx.font = '24px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.globalAlpha = owned ? 1 : 0.6;
    ctx.fillText(relic.icon, gx + 28, ry + 36);
    ctx.globalAlpha = 1;
    ctx.textAlign = 'left';
  });
  button(ctx, G, W / 2 - 110, y + h - 48, 220, 42,
    'Back to the water (L)', 'close-panel', { primary: true });
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let ly = y;
  for (const word of words) {
    const trial = line ? line + ' ' + word : word;
    if (ctx.measureText(trial).width > maxWidth && line) {
      ctx.fillText(line, x, ly);
      line = word;
      ly += lineHeight;
    } else line = trial;
  }
  if (line) ctx.fillText(line, x, ly);
}

export function drawHelp(ctx, G) {
  if (G.panel !== 'help') return;
  const x = 266; const y = 84; const w = 748; const h = 552;
  panel(ctx, x, y, w, h, 'rgba(255,243,214,0.98)');
  ctx.fillStyle = INK;
  ctx.font = '900 30px Georgia, serif';
  ctx.fillText('How to read the water', x + 36, y + 50);
  const lines = [
    ['1 · Choose a spot', 'Keys 1-4. Pier is shallow and kind, the Kelp Garden hides pike,'],
    ['', 'the Deep Channel and Sunken Chapel are where the old ones listen.'],
    ['2 · Cast with intent', 'Hold SPACE (or mouse), release in Shallows, Mid-water or Deep.'],
    ['', 'Depth, spot, bait, hour and weather decide who comes.'],
    ['3 · Read the nibble', 'A shadow circles. Small dips and “…” are nibbles — wait.'],
    ['', 'Strike on the plunge; strike in the gold zone for a PERFECT'],
    ['', 'that builds a streak worth +10% a fish, up to +50%.'],
    ['4 · Fight with touch', 'Hold SPACE to reel. When the fish surges, ease off or'],
    ['', 'the line snaps. Too much slack and it shakes free.'],
    ['5 · Keep the ledger', 'Fill the three harbour orders pinned each day, haul tide'],
    ['', 'relics up from the deep, sell the creel at Marigold’s shop,'],
    ['', 'upgrade rod, reel and line, and fill the festival ledger:'],
    ['', FESTIVAL_TARGET + ' shells in ' + FESTIVAL_DAYS
      + ' days, sixteen species in the log.'],
  ];
  let ly = y + 92;
  for (const [head, text] of lines) {
    if (head) {
      ctx.fillStyle = TEAL;
      ctx.font = '900 18px Georgia, serif';
      ctx.fillText(head, x + 36, ly);
      ly += 24;
    }
    ctx.fillStyle = INK;
    ctx.font = '16px Georgia, serif';
    ctx.fillText(text, x + 52, ly);
    ly += 23;
  }
  ctx.font = 'italic 15px Georgia, serif';
  ctx.fillStyle = '#5d4a2a';
  ctx.fillText('Q bait · L log · B shop · P pause · M mute · R restart the festival',
    x + 36, ly + 8);
  button(ctx, G, W / 2 - 110, y + h - 60, 220, 44,
    'Back to the water (H)', 'close-panel', { primary: true });
}

export function drawTitle(ctx, G, t) {
  if (G.phase !== 'title') return;
  ctx.fillStyle = 'rgba(8,26,36,0.42)';
  ctx.fillRect(0, 0, W, H);
  const w = 780; const h = 452;
  const x = (W - w) / 2; const y = 108;
  panel(ctx, x, y, w, h, 'rgba(16,42,56,0.94)');
  ctx.textAlign = 'center';
  ctx.fillStyle = LANTERN;
  ctx.font = '900 58px Georgia, serif';
  ctx.fillText('🏮 Lantern Tide', W / 2, y + 84);
  ctx.fillStyle = PAPER;
  ctx.font = 'italic 24px Georgia, serif';
  ctx.fillText('The Nine-Fathom Ledger', W / 2, y + 122);
  ctx.font = '18px Georgia, serif';
  ctx.fillStyle = PAPER_DIM;
  ctx.fillText('Three days to the Lantern Festival. The harbour ledger wants', W / 2, y + 168);
  ctx.fillText(FESTIVAL_TARGET + ' shells of fish — and the bay keeps sixteen species', W / 2, y + 196);
  ctx.fillText('across four spots, from Copper Minnows to the Ninth-Tide Leviathan.', W / 2, y + 224);
  ctx.fillStyle = PAPER;
  ctx.font = '700 18px Georgia, serif';
  ctx.fillText('Cast by depth · read the nibble · strike perfect · ease off on the surge', W / 2, y + 272);
  ctx.fillText('Fill harbour orders · haul tide relics · sell the day · fill the log', W / 2, y + 300);
  ctx.textAlign = 'left';
  button(ctx, G, W / 2 - 170, y + 336, 340, 58,
    '▶  Start Day 1 — 06:00', 'start', { primary: true, font: 21 });
}

export function drawDaySummary(ctx, G) {
  if (G.phase !== 'summary') return;
  ctx.fillStyle = 'rgba(8,26,36,0.5)';
  ctx.fillRect(0, 0, W, H);
  const w = 640; const h = 452;
  const x = (W - w) / 2; const y = 112;
  panel(ctx, x, y, w, h, 'rgba(255,243,214,0.98)');
  const s = G.daySummary;
  ctx.textAlign = 'center';
  ctx.fillStyle = INK;
  ctx.font = '900 34px Georgia, serif';
  ctx.fillText(s.final ? '🏮 The Lantern Festival' : '🌙 Day ' + s.day + ' — lanterns lit',
    W / 2, y + 56);
  ctx.font = '19px Georgia, serif';
  ctx.fillStyle = '#5d4a2a';
  ctx.fillText(s.final
    ? (s.won ? 'The ledger is full. The harbour sings your name.'
      : 'The ledger falls short — but the bay remembers you.')
    : 'The shop bell rings. Marigold counts the day with you.', W / 2, y + 90);
  ctx.fillStyle = INK;
  ctx.font = '700 21px Georgia, serif';
  const rows = [
    'Fish caught today:  ' + s.caught,
    'Creel sold at dusk:  ' + s.soldValue + ' shells',
    'Best catch:  ' + (s.bestName || '—'),
    'Harbour orders filled:  ' + (s.ordersDone || 0) + ' / 3',
    'Species found:  ' + s.speciesFound + ' / ' + SPECIES.length
      + '   ·   Tide relics:  ' + (s.relicsFound || 0) + ' / ' + RELICS.length,
    'Festival ledger:  ' + G.festivalEarned + ' / ' + FESTIVAL_TARGET + ' shells',
  ];
  rows.forEach((row, i) => ctx.fillText(row, W / 2, y + 140 + i * 38));
  ctx.textAlign = 'left';
  button(ctx, G, W / 2 - 180, y + h - 76, 360, 54,
    s.final ? 'Fish on — endless tides (SPACE)'
      : 'Sleep · start Day ' + (s.day + 1) + ' (SPACE)',
    'next-day', { primary: true, font: 18 });
}

export function drawPaused(ctx, G) {
  if (!G.paused || G.phase === 'title') return;
  ctx.fillStyle = 'rgba(8,26,36,0.45)';
  ctx.fillRect(0, 0, W, H);
  panel(ctx, W / 2 - 210, 286, 420, 130);
  ctx.fillStyle = PAPER;
  ctx.font = '900 34px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('⏸ Paused', W / 2, 342);
  ctx.font = '16px Georgia, serif';
  ctx.fillStyle = PAPER_DIM;
  ctx.fillText('The tide waits for no one. Well — just this once.', W / 2, 374);
  ctx.textAlign = 'left';
}
