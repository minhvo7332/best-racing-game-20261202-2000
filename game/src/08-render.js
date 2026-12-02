// 08-render.js — one job: draw one frame. Camera follows the player,
// then world (terraces, asphalt, finish line, puddles, huts), cars with
// drift smoke, rain streaks, and the screen-space HUD. No game logic here.

import { drawCarSilhouette } from './03-cars.js';
import { drawTerraceField, drawAsphaltLoop, drawFinishLine, drawPuddles, drawHutsAndPalms } from './06-world.js';
import { drawRaceHud, drawCountdownOverlay, drawFinishScreen, drawMenuScreen } from './07-hud.js';
import { raceHud } from './05-race.js';
import { createSeededRandom } from './13-random.js';

const VIEW_W = 1280;
const VIEW_H = 720;
const GOLD = '#ffd23f';

/** Build a renderer bound to a canvas + race + decor. */
export function createRaceRenderer(canvas, race, decor) {
  const ctx = canvas.getContext('2d');
  const rainDrops = [];
  const rng = createSeededRandom(race.seed * 13 + 5);
  for (let i = 0; i < 220; i++) {
    rainDrops.push({
      x: rng() * VIEW_W,
      y: rng() * VIEW_H,
      len: 14 + rng() * 18,
      speed: 620 + rng() * 260,
    });
  }
  const smokePuffs = [];
  return {
    canvas, ctx, race, decor, rainDrops, smokePuffs,
    cameraZoom: 1.0,
  };
}

/** Draw one frame. `time` is seconds since boot (drives rain + shimmer). */
export function drawRaceFrame(renderer, time) {
  const { ctx, race, decor } = renderer;
  const hud = raceHud(race);
  const player = race.cars.find((c) => c.isPlayer);
  const zoom = renderer.cameraZoom;

  // Camera: centred on the player, clamped to the world.
  const worldW = 2800;
  const worldH = 1900;
  const viewW = VIEW_W / zoom;
  const viewH = VIEW_H / zoom;
  let camX = player.body.x - viewW / 2;
  let camY = player.body.y - viewH / 2;
  camX = Math.max(-80, Math.min(worldW - viewW + 80, camX));
  camY = Math.max(-80, Math.min(worldH - viewH + 80, camY));

  ctx.save();
  ctx.scale(zoom, zoom);
  ctx.translate(-camX, -camY);

  const view = { x0: camX, y0: camY, x1: camX + viewW, y1: camY + viewH };
  drawTerraceField(ctx, view, time);
  drawAsphaltLoop(ctx, race.track, view);
  drawFinishLine(ctx, race.track);
  drawPuddles(ctx, decor.puddles, time);
  drawHutsAndPalms(ctx, decor);

  // Drift smoke: spawn at the player's rear wheels while drifting.
  if (player.body.drifting || player.body.smoke > 0.05) {
    const bursts = player.body.smoke > 0.9 ? 4 : 1;
    for (let b = 0; b < bursts; b++) spawnSmoke(renderer, player, time);
  }
  drawSmoke(ctx, renderer, dtForSmoke(renderer, time));

  // Cars, furthest first so the player draws on top when bunched.
  const order = [...race.cars].sort((a, b) => a.progress - b.progress);
  for (const car of order) {
    drawCarSilhouette(ctx, car.driver, car.body.x, car.body.y, car.body.heading, car.boostTime > 0);
  }
  ctx.restore();

  // Rain streaks in screen space, heavier with the lap.
  drawRain(ctx, renderer, hud.rain, time);

  // Screen-space overlays.
  if (race.phase === 'countdown') {
    drawCountdownOverlay(ctx, VIEW_W, VIEW_H, race.countdownT);
  } else if (race.phase === 'finished') {
    drawFinishScreen(ctx, VIEW_W, VIEW_H, hud);
  } else {
    drawRaceHud(ctx, VIEW_W, VIEW_H, hud, race.track, player.body);
    if (player.body.offTrack) {
      drawBackToTrackArrow(ctx, player, race.track, camX, camY, zoom);
    }
  }
  renderer.lastTime = time;
}

/** Big arrow + label pointing the player back to the asphalt. */
function drawBackToTrackArrow(ctx, player, track, camX, camY, zoom) {
  const spot = track.points[player.body.hintIndex] || track.points[0];
  const px = (player.body.x - camX) * zoom;
  const py = (player.body.y - camY) * zoom;
  const tx = (spot[0] - camX) * zoom;
  const ty = (spot[1] - camY) * zoom;
  const angle = Math.atan2(ty - py, tx - px);
  const ax = px + Math.cos(angle) * 130;
  const ay = py + Math.sin(angle) * 130;
  ctx.save();
  ctx.translate(ax, ay);
  ctx.rotate(angle);
  ctx.fillStyle = GOLD;
  ctx.strokeStyle = 'rgba(0,0,0,0.6)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(44, 0);
  ctx.lineTo(-14, -30);
  ctx.lineTo(-14, -12);
  ctx.lineTo(-44, -12);
  ctx.lineTo(-44, 12);
  ctx.lineTo(-14, 12);
  ctx.lineTo(-14, 30);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
  ctx.font = 'bold 28px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = GOLD;
  ctx.fillText('BACK TO TRACK', VIEW_W / 2, 120);
}

function dtForSmoke(renderer, time) {
  const last = renderer.lastTime ?? time;
  return Math.min(0.05, Math.max(0.001, time - last));
}

function spawnSmoke(renderer, player, time) {
  const puffs = renderer.smokePuffs;
  if (puffs.length > 90) puffs.shift();
  const bx = Math.cos(player.body.heading);
  const by = Math.sin(player.body.heading);
  const px = -by;
  const py = bx;
  for (const side of [-1, 1]) {
    puffs.push({
      x: player.body.x - bx * 36 + px * 11 * side,
      y: player.body.y - by * 36 + py * 11 * side,
      r: 13,
      life: 0.8,
      maxLife: 0.8,
      vx: -bx * 30 + (Math.random() - 0.5) * 30,
      vy: -by * 30 + (Math.random() - 0.5) * 30,
    });
  }
  void time;
}

function drawSmoke(ctx, renderer, dt) {
  const puffs = renderer.smokePuffs;
  for (let i = puffs.length - 1; i >= 0; i--) {
    const p = puffs[i];
    p.life -= dt;
    if (p.life <= 0) {
      puffs.splice(i, 1);
      continue;
    }
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.r += 40 * dt;
    // Dark grey so the smoke reads against the pale asphalt.
    const alpha = 0.55 * (p.life / p.maxLife);
    ctx.fillStyle = `rgba(70,70,70,${alpha})`;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawRain(ctx, renderer, intensity, time) {
  const drops = renderer.rainDrops;
  const count = Math.floor(drops.length * intensity);
  ctx.strokeStyle = 'rgba(180,210,235,0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i < count; i++) {
    const d = drops[i];
    // Fall with a slant; wrap inside the view.
    const fall = ((d.y + time * d.speed) % (VIEW_H + 40)) - 20;
    const x = (d.x + fall * 0.18) % (VIEW_W + 40);
    ctx.moveTo(x, fall);
    ctx.lineTo(x - d.len * 0.18, fall + d.len);
  }
  ctx.stroke();
}

/** Menu frame for interactive play (no race running yet). */
export function drawMenuFrame(renderer, time) {
  const { ctx } = renderer;
  ctx.fillStyle = '#1d4d2b';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  drawMenuScreen(ctx, VIEW_W, VIEW_H);
  void time;
}
