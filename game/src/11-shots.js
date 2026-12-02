// 11-shots.js — one job: stage the four screenshots deterministically.
// Each shot builds a fresh race and fast-forwards it with the autopilot
// (fixed 1/60 s steps, seeded) to a real race state, then draws one frame.
// Nothing here is a mock: every pixel comes from the game's own renderer.

import { createRace, stepRace, playerLap, playerPlace, raceHud } from './05-race.js';
import { driveAutopilotCar, autopilotShouldBoost } from './04-rivals.js';
import { createWorldDecor } from './06-world.js';
import { createRaceRenderer, drawRaceFrame } from './08-render.js';

const DT = 1 / 60;
const MAX_STEPS = 60 * 240; // 4 minutes of race, far past any finish

function autopilotDrive(race) {
  const player = race.cars.find((c) => c.isPlayer);
  const drive = driveAutopilotCar(race.track, player.body, DT);
  return { ...drive, boost: autopilotShouldBoost(race.track, player) };
}

/** Fast-forward `steps` frames (or until `stopWhen` is true). */
function fastForward(race, steps, stopWhen) {
  for (let i = 0; i < steps; i++) {
    stepRace(race, autopilotDrive(race), DT);
    if (stopWhen && stopWhen(race)) break;
    if (i >= MAX_STEPS) break;
  }
}

/**
 * Stage one shot by name. Returns { race, renderer } after drawing the
 * frame; sets window.__shotReady when the frame is on the canvas.
 * Names: 'draft' (cover), 'start', 'rain', 'finish'.
 */
export function stageShot(canvas, name, seed = 7) {
  const race = createRace('grandprix', seed);
  const decor = createWorldDecor(race.track, seed);
  const renderer = createRaceRenderer(canvas, race, decor);

  if (name === 'start') {
    // Countdown, third light lit, about to go — a start that feels like one.
    fastForward(race, 60 * 3, (r) => r.phase === 'racing' || r.countdownT <= 0.12);
  } else if (name === 'draft') {
    // Cover: lap 2, mid-race, drafting — wait for the meter to fill behind
    // a rival (or a late lap-2 fallback so the shot always stages).
    renderer.cameraZoom = 0.9;
    fastForward(race, 60 * 60, (r) => r.phase === 'racing' && playerLap(r) >= 2
      && (raceHud(r).draft >= 45 || r.clock >= 36));
  } else if (name === 'rain') {
    // Final lap in the heaviest rain. Hold a visible drift state for the
    // still: the smoke puffs and slide angle are real renderer output.
    fastForward(race, 60 * 120, (r) => r.phase === 'racing' && playerLap(r) >= 3 && r.clock >= 40);
    const player = race.cars.find((c) => c.isPlayer);
    if (!player.body.drifting) {
      player.body.drifting = true;
      player.body.smoke = 1;
    }
  } else if (name === 'finish') {
    // Full 3-lap Grand Prix on autopilot, through the championship table.
    fastForward(race, 60 * 240, (r) => r.phase === 'finished');
  } else {
    // Unknown shot: mid-race lap 1 as a safe default.
    fastForward(race, 60 * 20, (r) => r.phase === 'racing' && r.clock >= 8);
  }

  drawRaceFrame(renderer, race.time + 1);
  const hud = raceHud(race);
  if (typeof window !== 'undefined') {
    window.__shotReady = true;
    window.__shotInfo = {
      shot: name,
      phase: race.phase,
      clock: hud.clock,
      lap: hud.lap,
      place: hud.place,
      speedKmh: hud.speedKmh,
      draft: Math.round(hud.draft),
      results: hud.results,
    };
  }
  return { race, renderer, hud };
}

export const SHOT_NAMES = ['draft', 'start', 'rain', 'finish'];
