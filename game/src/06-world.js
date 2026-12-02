// 06-world.js — one job: paint the world under the cars. Flooded rice
// terraces (contour bands + paddy water), the asphalt loop with curbs and
// the chequered finish line, stilt huts, palms and puddles — all drawn in
// code from a seed, no image assets.

import { createSeededRandom, randomRange } from './13-random.js';
import { sampleCentreline } from './01-track.js';

/** Scatter decor once per race: huts, palms and puddles, all off the track. */
export function createWorldDecor(track, seed) {
  const random = createSeededRandom(seed * 7 + 11);
  const huts = [];
  const palms = [];
  const puddles = [];
  for (let i = 0; i < 26; i++) {
    const s = random() * track.totalLength;
    const side = random() > 0.5 ? 1 : -1;
    const off = (track.halfWidth + 60 + random() * 260) * side;
    const spot = sampleCentreline(track, s);
    huts.push({
      x: spot.x - Math.sin(spot.heading) * off + randomRange(random, -40, 40),
      y: spot.y + Math.cos(spot.heading) * off + randomRange(random, -40, 40),
      rot: random() * Math.PI,
      w: 46 + random() * 22,
    });
  }
  for (let i = 0; i < 90; i++) {
    const s = random() * track.totalLength;
    const side = random() > 0.5 ? 1 : -1;
    const off = (track.halfWidth + 30 + random() * 420) * side;
    const spot = sampleCentreline(track, s);
    palms.push({
      x: spot.x - Math.sin(spot.heading) * off,
      y: spot.y + Math.cos(spot.heading) * off,
      r: 9 + random() * 7,
    });
  }
  for (let i = 0; i < 40; i++) {
    const s = random() * track.totalLength;
    const off = randomRange(random, -track.halfWidth + 22, track.halfWidth - 22);
    const spot = sampleCentreline(track, s);
    puddles.push({
      x: spot.x - Math.sin(spot.heading) * off,
      y: spot.y + Math.cos(spot.heading) * off,
      rx: 26 + random() * 30,
      ry: 10 + random() * 8,
      rot: spot.heading,
    });
  }
  return { huts, palms, puddles };
}

/** Draw the terrace background: green bands with contour lines. */
export function drawTerraceField(ctx, view, time) {
  const { x0, y0, x1, y1 } = view;
  // Base: deep monsoon green, banded by contour strips.
  ctx.fillStyle = '#1d4d2b';
  ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
  const band = 130;
  for (let gy = Math.floor(y0 / band) * band; gy < y1; gy += band) {
    const shade = (Math.floor(gy / band) % 2 === 0) ? '#245c33' : '#1a4526';
    ctx.fillStyle = shade;
    ctx.fillRect(x0, gy, x1 - x0, band);
  }
  // Contour lines, slightly wavy.
  ctx.strokeStyle = 'rgba(140,190,120,0.20)';
  ctx.lineWidth = 2;
  for (let gy = Math.floor(y0 / band) * band; gy < y1; gy += band) {
    ctx.beginPath();
    for (let x = x0; x <= x1; x += 90) {
      const y = gy + Math.sin((x + gy) * 0.004 + gy) * 22;
      if (x === x0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  // Paddy water glints.
  ctx.fillStyle = 'rgba(120,180,200,0.10)';
  for (let gy = Math.floor(y0 / 260) * 260; gy < y1; gy += 260) {
    for (let gx = Math.floor(x0 / 340) * 340; gx < x1; gx += 340) {
      const wob = Math.sin(time * 0.6 + gx * 0.01 + gy * 0.013) * 8;
      ctx.fillRect(gx + 40, gy + 60 + wob, 150, 46);
    }
  }
}

/** Draw the asphalt loop: wide dark stroke, edge lines, centre dashes. */
export function drawAsphaltLoop(ctx, track, view) {
  const pts = track.points;
  const trace = (width, style) => {
    ctx.strokeStyle = style;
    ctx.lineWidth = width;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.closePath();
    ctx.stroke();
  };
  trace(track.halfWidth * 2 + 14, '#7d7468'); // shoulder
  trace(track.halfWidth * 2, '#33363d'); // asphalt
  trace(track.halfWidth * 2 - 16, '#3a3d44'); // inner asphalt
  // Edge lines.
  trace(track.halfWidth * 2 - 4, '#e8e8e8');
  // Centre dashes.
  ctx.strokeStyle = 'rgba(232,232,232,0.55)';
  ctx.lineWidth = 3;
  ctx.setLineDash([26, 34]);
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
  ctx.stroke();
  ctx.setLineDash([]);
  void view;
}

/** Chequered finish band across the track at the start line. */
export function drawFinishLine(ctx, track) {
  const spot = sampleCentreline(track, 0);
  const nx = -Math.sin(spot.heading);
  const ny = Math.cos(spot.heading);
  const cols = 8;
  const cellW = (track.halfWidth * 2) / cols;
  const bandW = 26;
  ctx.save();
  ctx.translate(spot.x, spot.y);
  ctx.rotate(spot.heading);
  for (let i = 0; i < cols; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#f8f9fa' : '#111';
    ctx.fillRect(-track.halfWidth + i * cellW, -bandW / 2, cellW, bandW / 2);
    ctx.fillStyle = i % 2 === 0 ? '#111' : '#f8f9fa';
    ctx.fillRect(-track.halfWidth + i * cellW, 0, cellW, bandW / 2);
  }
  ctx.restore();
  void nx;
  void ny;
}

/** Puddles on the asphalt, shimmering. */
export function drawPuddles(ctx, puddles, time) {
  for (const p of puddles) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.fillStyle = `rgba(150,200,225,${0.20 + 0.08 * Math.sin(time * 2 + p.x)})`;
    ctx.beginPath();
    ctx.ellipse(0, 0, p.rx, p.ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

/** Stilt huts and palms, kept off the asphalt. */
export function drawHutsAndPalms(ctx, decor) {
  for (const h of decor.huts) {
    ctx.save();
    ctx.translate(h.x, h.y);
    ctx.rotate(h.rot);
    ctx.fillStyle = '#6b4a2a';
    ctx.fillRect(-h.w / 2, -8, h.w, 18); // stilts + floor
    ctx.fillStyle = '#8a5a33';
    ctx.fillRect(-h.w / 2 - 3, -22, h.w + 6, 16); // walls
    ctx.fillStyle = '#c98f2e';
    ctx.beginPath();
    ctx.moveTo(-h.w / 2 - 8, -22);
    ctx.lineTo(0, -40);
    ctx.lineTo(h.w / 2 + 8, -22);
    ctx.closePath();
    ctx.fill(); // thatch roof
    ctx.restore();
  }
  for (const p of decor.palms) {
    ctx.fillStyle = '#2c6e35';
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3a8a44';
    ctx.beginPath();
    ctx.arc(p.x - p.r * 0.3, p.y - p.r * 0.3, p.r * 0.55, 0, Math.PI * 2);
    ctx.fill();
  }
}
