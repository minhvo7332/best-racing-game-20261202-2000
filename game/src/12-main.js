// 12-main.js — one job: boot the game. Parses ?shot= / ?seed= / ?mode= /
// ?autostart=, runs the interactive loop (menu -> countdown -> race ->
// finish), or stages one screenshot and stops. No game logic here.

import { createRace, stepRace, raceHud } from './05-race.js';
import { createWorldDecor } from './06-world.js';
import { createRaceRenderer, drawRaceFrame, drawMenuFrame } from './08-render.js';
import { createRaceAudio } from './09-audio.js';
import { createRaceInput } from './10-input.js';
import { stageShot } from './11-shots.js';

const canvas = document.getElementById('game');
const statusEl = document.getElementById('status');
const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') || 7);
const mode = params.get('mode') === 'timetrial' ? 'timetrial' : 'grandprix';
const shotName = params.get('shot');
const autostart = params.get('autostart') === '1';

function announce(text) {
  if (statusEl) statusEl.textContent = text;
}

if (shotName) {
  // Screenshot mode: stage one frame, stop. The playtest waits for
  // window.__shotReady.
  stageShot(canvas, shotName, seed);
} else {
  // Interactive mode.
  const audio = createRaceAudio();
  const input = createRaceInput(window);
  let screen = 'menu'; // menu -> race
  let race = null;
  let renderer = null;
  let decor = null;
  let lastTime = performance.now();
  let announced = '';

  function startRace(pickedMode) {
    race = createRace(pickedMode, seed);
    decor = createWorldDecor(race.track, seed);
    renderer = createRaceRenderer(canvas, race, decor);
    // Debug/testing hook: lets a playtest read live race state.
    window.__race = race;
    screen = 'race';
    announced = '';
    announce('Grand Prix. Three laps, six rivals.');
    audio.unlock();
  }

  function frame(now) {
    const dt = Math.min(1 / 30, Math.max(0.001, (now - lastTime) / 1000));
    lastTime = now;
    const time = now / 1000;

    input.poll();
    if (input.wasPressed('m')) audio.toggleMute();
    if (input.wasPressed('enter') && screen === 'menu') startRace('grandprix');
    if (input.wasPressed('1') && screen === 'menu') startRace('grandprix');
    if (input.wasPressed('2') && screen === 'menu') startRace('timetrial');
    if (input.wasPressed('r') && screen === 'race') startRace(race.mode);
    if (input.wasPressed('enter')) audio.unlock();

    if (screen === 'menu') {
      drawMenuFrame(renderer || { ctx: canvas.getContext('2d') }, time);
    } else if (race && renderer) {
      const drive = {
        throttle: input.state.throttle,
        brake: input.state.brake,
        steer: input.state.steer,
        boost: input.state.boost,
      };
      const wasBoosting = raceHud(race).boostReady && drive.boost;
      stepRace(race, drive, dt);
      input.consumeBoost();
      if (wasBoosting) audio.playBoost();
      const hud = raceHud(race);
      audio.update(hud.speedKmh, hud.drifting, hud.boosting);
      drawRaceFrame(renderer, time);
      const line = race.phase === 'finished'
        ? `Finished ${hud.results?.find((r) => r.isPlayer)?.place ?? ''}. Press R to race again.`
        : `Lap ${hud.lap} of 3, ${hud.place} of ${hud.cars}, ${hud.speedKmh} kilometres per hour.`;
      if (line !== announced) {
        announced = line;
        announce(line);
      }
    }
    requestAnimationFrame(frame);
  }

  if (autostart) startRace(mode);
  requestAnimationFrame(frame);
}
