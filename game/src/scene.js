// scene.js — paints the bay: sky, pier, lanterns, water and fish.
// A cutaway view: harbour air above the surface line, the whole living
// water column below it, so a shadow sliding toward your bobber is a
// thing you can read, not a dice roll you wait for.

import { SPOTS, weatherById } from './species-data.js';

export const W = 1280;
export const H = 720;
export const SURFACE_Y = 408;
export const DECK_Y = 392;
export const ANGLER_X = 282;

export function rodTip(G, t) {
  const bend = G.phase === 'reel' ? 26 + G.tension * 46
    : G.phase === 'charging' ? 8 + G.castPower * 22
    : G.phase === 'bite' ? 30 : 6;
  const sway = Math.sin(t * 1.4) * 3;
  return { x: ANGLER_X + 168 - bend * 0.55, y: DECK_Y - 196 + bend + sway };
}

function lerp(a, b, k) { return a + (b - a) * k; }
function mixColor(c1, c2, k) {
  const p = (c) => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16),
    parseInt(c.slice(5, 7), 16)];
  const a = p(c1); const b = p(c2);
  const ch = a.map((v, i) => Math.round(lerp(v, b[i], k)));
  return 'rgb(' + ch.join(',') + ')';
}

// How far through the day we are, 0 dawn to 1 lantern dark.
export function duskAmount(minutes) {
  return Math.max(0, Math.min(1, (minutes - 16.5 * 60) / (3.5 * 60)));
}

function drawSky(ctx, G, t) {
  const spot = SPOTS[G.spot];
  const dusk = duskAmount(G.minutes);
  const grad = ctx.createLinearGradient(0, 0, 0, SURFACE_Y);
  grad.addColorStop(0, mixColor(spot.sky[1], '#2b2a55', dusk));
  grad.addColorStop(0.62, mixColor(spot.sky[0], '#8a4a6b', dusk));
  grad.addColorStop(1, mixColor('#ffe9c4', '#ff9e64', dusk));
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, SURFACE_Y + 2);

  // Sun, sinking toward the water as the ledger hour approaches.
  const sunX = 980 - dusk * 120;
  const sunY = 96 + dusk * 252;
  const glow = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 190);
  glow.addColorStop(0, 'rgba(255,214,140,0.85)');
  glow.addColorStop(0.25, 'rgba(255,170,90,0.35)');
  glow.addColorStop(1, 'rgba(255,170,90,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(sunX - 200, sunY - 200, 400, 400);
  ctx.fillStyle = dusk > 0.6 ? '#ffb066' : '#fff3c4';
  ctx.beginPath(); ctx.arc(sunX, sunY, 34, 0, Math.PI * 2); ctx.fill();

  // Early stars prick through at lantern dark.
  if (dusk > 0.45) {
    ctx.fillStyle = 'rgba(255,255,240,' + ((dusk - 0.45) * 1.4) + ')';
    for (let i = 0; i < 70; i++) {
      const sx = (i * 173) % W;
      const sy = (i * 97) % 240;
      const tw = 0.6 + 0.4 * Math.sin(t * 2 + i);
      ctx.fillRect(sx, sy, 2, 2 * tw);
    }
  }

  // Drifting clouds, flat-bottomed harbour clouds.
  ctx.fillStyle = 'rgba(255,250,238,' + (0.85 - dusk * 0.4) + ')';
  for (let i = 0; i < 6; i++) {
    const cx = ((i * 263 + t * (6 + i * 2)) % (W + 260)) - 130;
    const cy = 52 + (i % 3) * 46;
    const s = 0.75 + (i % 4) * 0.22;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 74 * s, 20 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(cx - 44 * s, cy + 6, 46 * s, 15 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 48 * s, cy + 5, 52 * s, 16 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Far headland and the lighthouse that keeps the channel honest.
  ctx.fillStyle = mixColor('#5d7d8c', '#33355e', dusk);
  ctx.beginPath();
  ctx.moveTo(760, SURFACE_Y);
  ctx.quadraticCurveTo(960, 300, 1120, 344);
  ctx.quadraticCurveTo(1210, 366, W, 352);
  ctx.lineTo(W, SURFACE_Y);
  ctx.closePath(); ctx.fill();
  const lx = 1168; const ly = 348;
  ctx.fillStyle = '#f4ead8';
  ctx.fillRect(lx - 9, ly - 74, 18, 74);
  ctx.fillStyle = '#c8452c';
  ctx.fillRect(lx - 9, ly - 58, 18, 13);
  ctx.fillRect(lx - 9, ly - 30, 18, 13);
  ctx.fillStyle = '#26323e';
  ctx.fillRect(lx - 12, ly - 88, 24, 15);
  if (dusk > 0.25) {
    const beam = ctx.createLinearGradient(lx, ly - 80, lx - 420, ly - 30);
    beam.addColorStop(0, 'rgba(255,230,160,' + (0.5 * dusk) + ')');
    beam.addColorStop(1, 'rgba(255,230,160,0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(lx, ly - 86);
    ctx.lineTo(lx - 430, ly - 108 + Math.sin(t * 0.5) * 26);
    ctx.lineTo(lx - 430, ly - 18 + Math.sin(t * 0.5) * 26);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath(); ctx.arc(lx, ly - 80, 5, 0, Math.PI * 2); ctx.fill();

  // Gulls on the breeze.
  ctx.strokeStyle = 'rgba(38,50,62,' + (0.75 - dusk * 0.4) + ')';
  ctx.lineWidth = 2.4;
  for (let i = 0; i < 5; i++) {
    const gx = ((i * 311 + t * (22 + i * 5)) % (W + 120)) - 60;
    const gy = 84 + (i % 3) * 38 + Math.sin(t * 1.7 + i * 2) * 7;
    const flap = Math.sin(t * 7 + i * 1.8) * 6;
    ctx.beginPath();
    ctx.moveTo(gx - 13, gy + flap);
    ctx.quadraticCurveTo(gx - 4, gy - 5, gx, gy);
    ctx.quadraticCurveTo(gx + 4, gy - 5, gx + 13, gy + flap);
    ctx.stroke();
  }
}

function drawWater(ctx, G, t) {
  const spot = SPOTS[G.spot];
  const dusk = duskAmount(G.minutes);
  const grad = ctx.createLinearGradient(0, SURFACE_Y, 0, H);
  grad.addColorStop(0, mixColor(spot.water[0], '#3a5a7d', dusk * 0.55));
  grad.addColorStop(0.45, mixColor(spot.water[0], spot.water[1], 0.55));
  grad.addColorStop(1, spot.water[1]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, SURFACE_Y, W, H - SURFACE_Y);

  // Sun glitter path on the surface.
  const sunX = 980 - dusk * 120;
  ctx.fillStyle = 'rgba(255,205,130,' + (0.1 + dusk * 0.18) + ')';
  for (let i = 0; i < 15; i++) {
    const gy = SURFACE_Y + 6 + i * 6.2;
    const spread = 20 + i * 5;
    const gx = sunX + Math.sin(t * 2.2 + i * 1.7) * spread * 0.5;
    ctx.fillRect(gx - spread / 2, gy, spread, 2.4);
  }

  // Depth bands, so cast power reads as a place, not a number.
  ctx.font = '600 13px Georgia, serif';
  const bands = [[SURFACE_Y + 46, 'SHALLOWS'], [SURFACE_Y + 138, 'MID-WATER'],
    [SURFACE_Y + 232, 'NINE FATHOMS']];
  for (const [by, label] of bands) {
    ctx.strokeStyle = 'rgba(255,255,255,0.13)';
    ctx.setLineDash([7, 9]);
    ctx.beginPath(); ctx.moveTo(392, by); ctx.lineTo(W - 14, by); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(255,255,255,0.42)';
    ctx.fillText(label, 404, by - 6);
  }

  // Light rays slanting into the column.
  ctx.fillStyle = 'rgba(255,240,200,' + (0.05 + (1 - dusk) * 0.05) + ')';
  for (let i = 0; i < 5; i++) {
    const rx = 470 + i * 175 + Math.sin(t * 0.4 + i) * 14;
    ctx.beginPath();
    ctx.moveTo(rx, SURFACE_Y);
    ctx.lineTo(rx + 54, SURFACE_Y);
    ctx.lineTo(rx + 130, H);
    ctx.lineTo(rx + 20, H);
    ctx.closePath(); ctx.fill();
  }

  // Kelp garden fronds when the spot calls for them.
  if (G.spot === 1) {
    for (let i = 0; i < 15; i++) {
      const kx = 430 + i * 58 + (i % 3) * 12;
      const kh = 120 + (i % 5) * 34;
      ctx.strokeStyle = 'rgba(46,125,84,0.75)';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(kx, H);
      ctx.quadraticCurveTo(kx + Math.sin(t * 1.1 + i) * 22, H - kh * 0.55,
        kx + Math.sin(t * 1.3 + i * 2) * 30, H - kh);
      ctx.stroke();
      ctx.fillStyle = 'rgba(93,168,107,0.8)';
      ctx.beginPath();
      ctx.ellipse(kx + Math.sin(t * 1.3 + i * 2) * 30, H - kh, 9, 16, 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // The Sunken Chapel: a drowned bell tower under the fourth spot,
  // its arched window still lit, bellfish circling the spire.
  if (G.spot === 3) {
    ctx.fillStyle = 'rgba(26,36,71,0.72)';
    ctx.beginPath();
    ctx.moveTo(806, H);
    ctx.lineTo(806, SURFACE_Y + 150);
    ctx.lineTo(838, SURFACE_Y + 96);
    ctx.lineTo(870, SURFACE_Y + 150);
    ctx.lineTo(870, H);
    ctx.closePath(); ctx.fill();
    ctx.fillRect(758, SURFACE_Y + 196, 160, H);
    ctx.beginPath();
    ctx.moveTo(746, SURFACE_Y + 196);
    ctx.lineTo(838, SURFACE_Y + 140);
    ctx.lineTo(930, SURFACE_Y + 196);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,217,138,0.85)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(838, SURFACE_Y + 84);
    ctx.lineTo(838, SURFACE_Y + 112);
    ctx.moveTo(826, SURFACE_Y + 98);
    ctx.lineTo(850, SURFACE_Y + 98);
    ctx.stroke();
    const glow = 0.55 + Math.sin(t * 1.6) * 0.18;
    ctx.fillStyle = 'rgba(255,217,138,' + glow.toFixed(3) + ')';
    ctx.beginPath();
    ctx.moveTo(822, SURFACE_Y + 238);
    ctx.lineTo(822, SURFACE_Y + 202);
    ctx.quadraticCurveTo(838, SURFACE_Y + 184, 854, SURFACE_Y + 202);
    ctx.lineTo(854, SURFACE_Y + 238);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,217,138,0.5)';
    ctx.beginPath();
    ctx.arc(838, SURFACE_Y + 128, 11, Math.PI, 0);
    ctx.lineTo(849, SURFACE_Y + 142);
    ctx.lineTo(827, SURFACE_Y + 142);
    ctx.closePath(); ctx.fill();
  }

  // Harbour floor: sand, shells, a half-buried anchor.
  ctx.fillStyle = mixColor('#c9b083', '#5d5a6e', dusk * 0.6);
  ctx.beginPath();
  ctx.moveTo(0, H);
  ctx.lineTo(0, H - 26);
  for (let x = 0; x <= W; x += 80) {
    ctx.quadraticCurveTo(x + 40, H - 38 - Math.sin(x * 0.02) * 7, x + 80, H - 27);
  }
  ctx.lineTo(W, H);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,240,214,0.8)';
  for (let i = 0; i < 22; i++) {
    const sx = (i * 137) % W;
    ctx.beginPath();
    ctx.ellipse(sx, H - 12 - (i % 4) * 5, 6, 3.4, 0.3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(40,48,58,0.75)';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(1086, H - 64); ctx.lineTo(1086, H - 18);
  ctx.moveTo(1062, H - 52); ctx.lineTo(1110, H - 52);
  ctx.moveTo(1058, H - 30);
  ctx.quadraticCurveTo(1086, H - 2, 1114, H - 30);
  ctx.stroke();

  // Surface wave line, lively in breeze and rain.
  const weather = weatherById(G.weather);
  const amp = weather.id === 'clear' ? 2.2 : weather.id === 'rain' ? 3.4 : 4.6;
  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  for (let x = 0; x <= W; x += 14) {
    const y = SURFACE_Y + Math.sin(x * 0.028 + t * 2.6) * amp
      + Math.sin(x * 0.011 - t * 1.5) * amp * 0.7;
    if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();

  if (weather.id === 'rain') drawRain(ctx, t);
}

function drawRain(ctx, t) {
  ctx.strokeStyle = 'rgba(220,238,255,0.5)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  for (let i = 0; i < 110; i++) {
    const rx = (i * 89 + t * 340) % (W + 60) - 30;
    const ry = (i * 61 + t * 620) % (H + 40) - 20;
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx - 5, ry + 17);
  }
  ctx.stroke();
  // Rain rings on the surface.
  ctx.strokeStyle = 'rgba(255,255,255,0.4)';
  for (let i = 0; i < 16; i++) {
    const rx = (i * 197) % W;
    const phase = (t * 0.9 + i * 0.37) % 1;
    ctx.beginPath();
    ctx.ellipse(rx, SURFACE_Y + 5 + (i % 3) * 7, 4 + phase * 17, 1.6 + phase * 4.6,
      0, 0, Math.PI * 2);
    ctx.stroke();
  }
}

// One fish, painted from its catalogue entry: body, belly, tail, fins,
// eye, gill, and the pattern its species is known by. `size` is the
// body length in pixels; `dir` faces it left (-1) or right (1).
export function drawFish(ctx, sp, x, y, size, dir, t, opts) {
  const o = opts || {};
  const wiggle = Math.sin(t * (o.wiggleSpeed || 6) + (o.phase || 0));
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir || 1, 1);
  if (o.rotate) ctx.rotate(o.rotate);
  if (o.alpha !== undefined) ctx.globalAlpha = o.alpha;
  const L = size;
  const Hh = size * (sp.id === 'velvet-eel' ? 0.15
    : sp.id === 'ninth-tide' ? 0.3 : 0.33);
  const body = o.silhouette ? 'rgba(10,34,48,0.55)' : sp.body;
  const belly = o.silhouette ? 'rgba(10,34,48,0.4)' : sp.belly;
  const fin = o.silhouette ? 'rgba(10,34,48,0.5)' : sp.fin;

  // Tail, sweeping with the swim cycle.
  ctx.fillStyle = fin;
  ctx.beginPath();
  ctx.moveTo(-L * 0.38, 0);
  ctx.lineTo(-L * 0.62, -Hh * 0.95 + wiggle * Hh * 0.22);
  ctx.quadraticCurveTo(-L * 0.5, 0, -L * 0.62, Hh * 0.95 + wiggle * Hh * 0.22);
  ctx.closePath(); ctx.fill();

  // Body: a plump teardrop, nose to the right.
  const grad = ctx.createLinearGradient(0, -Hh, 0, Hh);
  grad.addColorStop(0, body);
  grad.addColorStop(0.55, body);
  grad.addColorStop(1, belly);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(L * 0.52, 0);
  ctx.quadraticCurveTo(L * 0.3, -Hh, -L * 0.08, -Hh * 0.92);
  ctx.quadraticCurveTo(-L * 0.42, -Hh * 0.55, -L * 0.44, 0);
  ctx.quadraticCurveTo(-L * 0.42, Hh * 0.55, -L * 0.08, Hh * 0.92);
  ctx.quadraticCurveTo(L * 0.3, Hh, L * 0.52, 0);
  ctx.closePath(); ctx.fill();

  if (!o.silhouette) drawPattern(ctx, sp, L, Hh, wiggle);

  // Dorsal and pectoral fins.
  ctx.fillStyle = fin;
  ctx.beginPath();
  ctx.moveTo(-L * 0.18, -Hh * 0.82);
  ctx.quadraticCurveTo(L * 0.02, -Hh * 1.5, L * 0.2, -Hh * 0.8);
  ctx.quadraticCurveTo(0, -Hh * 0.62, -L * 0.18, -Hh * 0.82);
  ctx.fill();
  ctx.save();
  ctx.translate(L * 0.14, Hh * 0.28);
  ctx.rotate(0.7 + wiggle * 0.35);
  ctx.beginPath();
  ctx.ellipse(0, Hh * 0.34, L * 0.09, Hh * 0.42, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Gill curve and a bright, knowing eye.
  ctx.strokeStyle = 'rgba(20,40,50,0.35)';
  ctx.lineWidth = Math.max(1.4, L * 0.02);
  ctx.beginPath();
  ctx.arc(L * 0.3, 0, Hh * 0.62, -1.1, 1.1);
  ctx.stroke();
  if (!o.silhouette) {
    const eyeR = Math.min(7.5, L * 0.05);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(L * 0.38, -Hh * 0.24, eyeR, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#14242e';
    ctx.beginPath(); ctx.arc(L * 0.38 + eyeR * 0.3, -Hh * 0.24, eyeR * 0.58, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(L * 0.38 + eyeR * 0.55, -Hh * 0.24 - eyeR * 0.35, eyeR * 0.22, 0, Math.PI * 2); ctx.fill();
    // Mouth, slightly open when hooked.
    ctx.strokeStyle = 'rgba(20,40,50,0.55)';
    ctx.beginPath();
    ctx.arc(L * 0.5, Hh * 0.08, L * (o.hooked ? 0.045 : 0.028), 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

function drawPattern(ctx, sp, L, Hh, wiggle) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(L * 0.52, 0);
  ctx.quadraticCurveTo(L * 0.3, -Hh, -L * 0.08, -Hh * 0.92);
  ctx.quadraticCurveTo(-L * 0.42, -Hh * 0.55, -L * 0.44, 0);
  ctx.quadraticCurveTo(-L * 0.42, Hh * 0.55, -L * 0.08, Hh * 0.92);
  ctx.quadraticCurveTo(L * 0.3, Hh, L * 0.52, 0);
  ctx.closePath();
  ctx.clip();
  if (sp.pattern === 'stripes') {
    ctx.fillStyle = sp.fin;
    ctx.globalAlpha = 0.55;
    for (let i = 0; i < 4; i++) {
      const sx = L * (0.24 - i * 0.17);
      ctx.save();
      ctx.translate(sx, 0);
      ctx.rotate(0.22);
      ctx.fillRect(-L * 0.035, -Hh, L * 0.07, Hh * 2);
      ctx.restore();
    }
  } else if (sp.pattern === 'spots' || sp.pattern === 'glowspots') {
    ctx.fillStyle = sp.pattern === 'glowspots' ? '#ffd98a' : sp.fin;
    ctx.globalAlpha = sp.pattern === 'glowspots' ? 0.95 : 0.6;
    for (let i = 0; i < 14; i++) {
      const sx = L * (0.34 - (i % 5) * 0.17);
      const sy = Hh * (((i * 37) % 10) / 10 - 0.5) * 1.3;
      ctx.beginPath();
      ctx.arc(sx, sy, L * (sp.pattern === 'glowspots' ? 0.026 : 0.035), 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (sp.pattern === 'scales') {
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.lineWidth = Math.max(1, L * 0.014);
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 6; col++) {
        const sx = L * (0.3 - col * 0.13) + (row % 2) * L * 0.06;
        const sy = Hh * (-0.55 + row * 0.37);
        ctx.beginPath();
        ctx.arc(sx, sy, L * 0.075, 0.15 * Math.PI, 0.85 * Math.PI);
        ctx.stroke();
      }
    }
  } else if (sp.pattern === 'ridges') {
    ctx.fillStyle = sp.fin;
    ctx.globalAlpha = 0.7;
    for (let i = 0; i < 6; i++) {
      const sx = L * (0.3 - i * 0.13);
      ctx.beginPath();
      ctx.moveTo(sx, -Hh * 0.7);
      ctx.lineTo(sx + L * 0.045, 0);
      ctx.lineTo(sx, Hh * 0.7);
      ctx.lineTo(sx - L * 0.03, 0);
      ctx.closePath(); ctx.fill();
    }
  } else if (sp.pattern === 'whiskers') {
    ctx.strokeStyle = '#f4f1de';
    ctx.lineWidth = Math.max(1.4, L * 0.018);
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(L * 0.48, Hh * 0.12 * s);
      ctx.quadraticCurveTo(L * 0.72, Hh * 0.3 * s + wiggle * 3,
        L * 0.86, Hh * 0.62 * s + wiggle * 5);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawPierAndAngler(ctx, G, t) {
  const dusk = duskAmount(G.minutes);
  // Posts down into the water, cross-braced.
  ctx.fillStyle = '#5d4630';
  for (const px of [36, 148, 262, 352]) ctx.fillRect(px, DECK_Y, 17, 238);
  ctx.strokeStyle = 'rgba(93,70,48,0.8)';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(44, DECK_Y + 130); ctx.lineTo(268, DECK_Y + 34);
  ctx.moveTo(156, DECK_Y + 150); ctx.lineTo(358, DECK_Y + 44);
  ctx.stroke();
  // Deck planks with warm gaps.
  for (let i = 0; i < 9; i++) {
    ctx.fillStyle = i % 2 ? '#8a6844' : '#7a5a39';
    ctx.fillRect(i * 44, DECK_Y - 14, 41, 15);
  }
  ctx.fillStyle = '#6b4e30';
  ctx.fillRect(0, DECK_Y + 1, 396, 8);

  // Lantern posts: the pier's namesake, lit as dusk falls.
  for (const lx of [58, 338]) {
    ctx.fillStyle = '#4a3826';
    ctx.fillRect(lx - 4, DECK_Y - 148, 8, 136);
    ctx.fillRect(lx - 4, DECK_Y - 148, 34, 7);
    const lampX = lx + 26;
    const lampY = DECK_Y - 122;
    if (dusk > 0.12) {
      const glow = ctx.createRadialGradient(lampX, lampY, 4, lampX, lampY, 96);
      glow.addColorStop(0, 'rgba(255,196,96,' + (0.75 * dusk) + ')');
      glow.addColorStop(1, 'rgba(255,196,96,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(lampX - 100, lampY - 100, 200, 200);
    }
    ctx.fillStyle = '#2c2118';
    ctx.fillRect(lampX - 13, lampY - 19, 26, 6);
    ctx.fillStyle = dusk > 0.12 ? '#ffd98a' : '#e8dcc0';
    ctx.fillRect(lampX - 10, lampY - 13, 20, 26);
    ctx.strokeStyle = '#2c2118';
    ctx.lineWidth = 2.4;
    ctx.strokeRect(lampX - 10, lampY - 13, 20, 26);
    ctx.beginPath();
    ctx.moveTo(lampX, lampY - 13); ctx.lineTo(lampX, lampY + 13);
    ctx.stroke();
  }

  // Creel basket and bait bucket beside the angler: the day, counted.
  ctx.fillStyle = '#a67c4e';
  ctx.beginPath();
  ctx.moveTo(196, DECK_Y - 44);
  ctx.lineTo(248, DECK_Y - 44);
  ctx.lineTo(240, DECK_Y - 12);
  ctx.lineTo(204, DECK_Y - 12);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(90,62,34,0.8)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(198 + i * 2, DECK_Y - 36 + i * 9);
    ctx.lineTo(246 - i * 2, DECK_Y - 36 + i * 9);
    ctx.stroke();
  }
  ctx.strokeStyle = '#7a5a39';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(222, DECK_Y - 44, 24, Math.PI, 0);
  ctx.stroke();
  if (G.creel.length > 0) {
    const top = G.creel[G.creel.length - 1];
    drawFish(ctx, top.species, 222, DECK_Y - 50, 52, 1, t,
      { rotate: -0.5, wiggleSpeed: 9 });
  }
  ctx.fillStyle = '#3f6d8e';
  ctx.beginPath();
  ctx.moveTo(120, DECK_Y - 38);
  ctx.lineTo(158, DECK_Y - 38);
  ctx.lineTo(153, DECK_Y - 12);
  ctx.lineTo(125, DECK_Y - 12);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#d9e8ef';
  ctx.beginPath();
  ctx.ellipse(139, DECK_Y - 38, 19, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  drawAngler(ctx, G, t);
}

function drawAngler(ctx, G, t) {
  const x = ANGLER_X;
  const feet = DECK_Y - 13;
  const lean = G.phase === 'reel' ? -0.1 - G.tension * 0.12
    : G.phase === 'charging' ? 0.08 + G.castPower * 0.1
    : Math.sin(t * 1.4) * 0.02;
  ctx.save();
  ctx.translate(x, feet);
  ctx.rotate(lean);
  // Boots and waders.
  ctx.fillStyle = '#37474f';
  ctx.fillRect(-15, -52, 13, 52);
  ctx.fillRect(4, -52, 13, 52);
  ctx.fillStyle = '#263238';
  ctx.fillRect(-19, -9, 21, 9);
  ctx.fillRect(2, -9, 21, 9);
  // Oilskin coat, lantern-yellow.
  ctx.fillStyle = '#e8a33d';
  ctx.beginPath();
  ctx.moveTo(-21, -118);
  ctx.quadraticCurveTo(0, -130, 21, -118);
  ctx.lineTo(25, -46);
  ctx.quadraticCurveTo(0, -38, -25, -46);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c47b2a';
  ctx.fillRect(-3, -124, 6, 80);
  ctx.fillStyle = '#8a5a1e';
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.arc(0, -108 + i * 22, 3, 0, Math.PI * 2); ctx.fill();
  }
  // Scarf in harbour red.
  ctx.fillStyle = '#c8452c';
  ctx.fillRect(-13, -132, 27, 11);
  ctx.beginPath();
  ctx.moveTo(-12, -122);
  ctx.quadraticCurveTo(-26 - Math.sin(t * 3) * 4, -102, -18, -88);
  ctx.lineTo(-6, -96);
  ctx.lineTo(-4, -122);
  ctx.closePath(); ctx.fill();
  // Head and sou'wester hat.
  ctx.fillStyle = '#f2c49b';
  ctx.beginPath(); ctx.arc(3, -146, 16, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#37474f';
  ctx.beginPath(); ctx.arc(9, -148, 2.6, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#b06a3b';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(8, -138, 6, 0.15 * Math.PI, 0.75 * Math.PI); ctx.stroke();
  ctx.fillStyle = '#e8a33d';
  ctx.beginPath();
  ctx.ellipse(1, -158, 27, 7, -0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(1, -160, 16, Math.PI, 0);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c8452c';
  ctx.fillRect(-15, -163, 32, 5);
  ctx.restore();

  // Arms and rod, drawn unrotated so the tip math stays honest.
  const tip = rodTip(G, t);
  const handA = { x: x + 16, y: feet - 104 };
  const handB = { x: x + 40, y: feet - 92 };
  ctx.strokeStyle = '#e8a33d';
  ctx.lineWidth = 13;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + 8, feet - 112); ctx.lineTo(handA.x, handA.y);
  ctx.moveTo(x + 10, feet - 104); ctx.lineTo(handB.x, handB.y);
  ctx.stroke();
  ctx.fillStyle = '#f2c49b';
  ctx.beginPath(); ctx.arc(handA.x, handA.y, 7, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(handB.x, handB.y, 7, 0, Math.PI * 2); ctx.fill();
  // Rod: a tapered curve from hands to tip, bending under load.
  const butt = { x: x - 6, y: feet - 84 };
  ctx.strokeStyle = '#5d4630';
  ctx.lineWidth = 5.5;
  ctx.beginPath();
  ctx.moveTo(butt.x, butt.y);
  ctx.quadraticCurveTo(x + 96, feet - 168, tip.x, tip.y);
  ctx.stroke();
  ctx.strokeStyle = '#8a6844';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(handB.x, handB.y);
  ctx.quadraticCurveTo(x + 96, feet - 168, tip.x, tip.y);
  ctx.stroke();
  // Reel drum at the lower hand, spinning while you wind.
  ctx.fillStyle = '#b08d4f';
  ctx.beginPath(); ctx.arc(handB.x - 2, handB.y + 12, 11, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#6b5322';
  ctx.lineWidth = 2.4;
  const spin = G.phase === 'reel' && G.reeling ? t * 22 : 0.7;
  ctx.beginPath();
  ctx.moveTo(handB.x - 2, handB.y + 12);
  ctx.lineTo(handB.x - 2 + Math.cos(spin) * 15, handB.y + 12 + Math.sin(spin) * 15);
  ctx.stroke();
}

// The line, bobber, ripples, shadows and particles: the conversation
// between angler and fish, drawn so it can be read at a glance.
function drawLineAndBobber(ctx, G, t) {
  const tip = rodTip(G, t);
  const b = G.bobber;
  if (!b.active) {
    // Idle: hook and bait dangle from the rod tip, ready.
    const hx = tip.x + Math.sin(t * 1.8) * 7;
    const hy = tip.y + 66 + Math.cos(t * 1.8) * 4;
    ctx.strokeStyle = 'rgba(240,248,255,0.85)';
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(tip.x, tip.y); ctx.lineTo(hx, hy); ctx.stroke();
    ctx.strokeStyle = '#d8dee2';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(hx, hy + 7, 7, Math.PI * 0.9, Math.PI * 2.05);
    ctx.stroke();
    ctx.fillStyle = '#e8b64c';
    ctx.beginPath(); ctx.ellipse(hx + 2, hy + 4, 5, 8, 0.4, 0, Math.PI * 2); ctx.fill();
    return;
  }
  const tension = G.phase === 'reel' ? G.tension : G.phase === 'bite' ? 0.55 : 0.12;
  // While fighting, the line ends at the fish's mouth, wherever it leaps.
  const end = (G.phase === 'reel' && G.hooked)
    ? { x: G.hooked.x + G.hooked.dir * G.hooked.size * 0.46,
        y: G.hooked.y + G.hooked.size * 0.04 }
    : { x: b.x, y: b.y };
  const sag = (1 - tension) * Math.min(120, Math.abs(end.x - tip.x) * 0.22);
  const midX = (tip.x + end.x) / 2;
  const midY = Math.max(tip.y, end.y) + sag;
  // A soft halo under the line so rod, line and fish read as one
  // connected story even against a bright dusk sky.
  ctx.strokeStyle = 'rgba(16,34,46,0.4)';
  ctx.lineWidth = tension > 0.6 ? 5.4 : 4.2;
  ctx.beginPath();
  ctx.moveTo(tip.x, tip.y);
  ctx.quadraticCurveTo(midX, midY, end.x, end.y);
  ctx.stroke();
  ctx.strokeStyle = tension > 0.82 ? '#ff6b57'
    : tension > 0.6 ? '#ffd98a' : 'rgba(240,248,255,0.95)';
  ctx.lineWidth = tension > 0.6 ? 3.1 : 2.2;
  ctx.beginPath();
  ctx.moveTo(tip.x, tip.y);
  ctx.quadraticCurveTo(midX, midY, end.x, end.y);
  ctx.stroke();
  if (G.phase === 'reel' && G.hooked) {
    ctx.fillStyle = '#ffd98a';
    ctx.beginPath();
    ctx.arc(end.x, end.y, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }
  if (tension > 0.82) {
    // The line sings: faint vibration ghosts either side.
    ctx.strokeStyle = 'rgba(255,107,87,0.35)';
    ctx.lineWidth = 1.2;
    for (const off of [-4, 4]) {
      ctx.beginPath();
      ctx.moveTo(tip.x, tip.y);
      ctx.quadraticCurveTo(midX + off, midY, end.x, end.y);
      ctx.stroke();
    }
  }
  if (G.phase !== 'reel' && G.phase !== 'caught') {
    // Red-and-white bobber, dipping with nibbles, plunging on the bite.
    const dip = G.phase === 'bite' ? 13 : G.nibbleDip * 7;
    const by = b.y + Math.sin(t * 2.4) * 2.4 + dip;
    ctx.fillStyle = '#f6f2e8';
    ctx.beginPath(); ctx.arc(b.x, by, 11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#c8452c';
    ctx.beginPath(); ctx.arc(b.x, by, 11, Math.PI, Math.PI * 2); ctx.fill();
    ctx.fillRect(b.x - 2, by - 24, 4, 15);
    ctx.fillStyle = '#ffd98a';
    ctx.beginPath(); ctx.arc(b.x, by - 26, 4.4, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(20,40,50,0.4)';
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(b.x, by, 11, 0, Math.PI * 2); ctx.stroke();
  }
}

function drawShadowsAndFish(ctx, G, t) {
  // Ambient fish going about their evening, species-true silhouettes.
  for (const f of G.ambient) {
    drawFish(ctx, f.species, f.x, f.y, f.size, f.dir, t,
      { silhouette: f.deep, alpha: f.deep ? 0.8 : 0.92, phase: f.phase,
        wiggleSpeed: 4.5 });
  }
  // The interested party circling your bait.
  if (G.shadow && (G.phase === 'waiting' || G.phase === 'bite')) {
    const s = G.shadow;
    drawFish(ctx, s.species, s.x, s.y, s.size, s.dir, t,
      { silhouette: true, phase: 1.3, wiggleSpeed: G.phase === 'bite' ? 11 : 6 });
  }
  // The hooked fish itself, fighting in the column or leaping clear.
  if (G.hooked && (G.phase === 'reel' || G.phase === 'caught')) {
    const h = G.hooked;
    drawFish(ctx, h.species, h.x, h.y, h.size, h.dir, t,
      { hooked: true, rotate: h.rotate || 0, wiggleSpeed: 13, phase: 0.6 });
  }
}

function drawRipplesAndParticles(ctx, G) {
  for (const r of G.ripples) {
    ctx.strokeStyle = 'rgba(255,255,255,' + Math.max(0, r.alpha) + ')';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(r.x, r.y, r.r, r.r * 0.3, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  for (const p of G.particles) {
    ctx.fillStyle = p.color;
    ctx.globalAlpha = Math.max(0, Math.min(1, p.life));
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Bubbles rising from the deep.
  ctx.strokeStyle = 'rgba(255,255,255,0.4)';
  ctx.lineWidth = 1.4;
  for (const bb of G.bubbles) {
    ctx.beginPath();
    ctx.arc(bb.x, bb.y, bb.r, 0, Math.PI * 2);
    ctx.stroke();
  }
}

export function drawScene(ctx, G, t) {
  ctx.save();
  if (G.shake > 0.2) {
    ctx.translate((Math.random() - 0.5) * G.shake, (Math.random() - 0.5) * G.shake);
  }
  drawSky(ctx, G, t);
  drawWater(ctx, G, t);
  drawShadowsAndFish(ctx, G, t);
  drawPierAndAngler(ctx, G, t);
  drawLineAndBobber(ctx, G, t);
  drawRipplesAndParticles(ctx, G);
  ctx.restore();
}

export function roundRectPath(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.lineTo(x + w - rr, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
  ctx.lineTo(x + w, y + h - rr);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
  ctx.lineTo(x + rr, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
  ctx.lineTo(x, y + rr);
  ctx.quadraticCurveTo(x, y, x + rr, y);
  ctx.closePath();
}
