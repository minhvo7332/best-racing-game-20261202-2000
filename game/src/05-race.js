// 05-race.js — one job: the race itself. Grid, countdown, laps, positions,
// the slipstream draft and boost, grip and rain per lap, the finish and the
// championship table. Physics lives in 02-physics, rival brains in 04.

import { createTerraceTrack, sampleCentreline, nearestCentreline, wrapTrackDistance } from './01-track.js';
import { createCarBody, stepCarBody, separateCarBodies, speedToKmh } from './02-physics.js';
import { driveRivalCar } from './04-rivals.js';
import { ALL_DRIVERS, PLAYER_NUMBER } from './03-cars.js';
import { createSeededRandom, randomRange } from './13-random.js';

export const TOTAL_LAPS = 3;
export const POINTS_TABLE = [25, 18, 15, 12, 10, 8, 6];
export const GRIP_BY_LAP = [1.0, 0.93, 0.86];
export const RAIN_BY_LAP = [0.35, 0.6, 0.9];
export const COUNTDOWN_SECONDS = 3.0;
export const BASE_TOP_SPEED = 620;

export function gripForLap(lap) {
  return GRIP_BY_LAP[Math.min(Math.max(lap, 1), 3) - 1];
}

export function rainForLap(lap) {
  return RAIN_BY_LAP[Math.min(Math.max(lap, 1), 3) - 1];
}

export function lapBanner(lap) {
  if (lap <= 1) return 'LAP 1 — RAIN STARTS, GRIP 100%';
  if (lap === 2) return 'LAP 2 — RAIN HEAVIER, GRIP 93%';
  return 'FINAL LAP — GRIP 86%';
}

/**
 * Build a race. `mode` is 'grandprix' (7 cars) or 'timetrial' (player only).
 * Grid: the player starts last (7th), the Rain King on pole.
 */
export function createRace(mode, seed) {
  const track = createTerraceTrack();
  const random = createSeededRandom(seed);
  const drivers = mode === 'timetrial' ? [ALL_DRIVERS[0]] : ALL_DRIVERS;
  // Grid order: pole first. Player (index 0) goes last.
  const grid = mode === 'timetrial'
    ? [drivers[0]]
    : [drivers[1], drivers[2], drivers[3], drivers[4], drivers[5], drivers[6], drivers[0]];
  const cars = grid.map((driver, slot) => {
    const behind = (slot + 1) * 62; // pole 62 px behind the line, last 434 px
    const s = wrapTrackDistance(track, -behind);
    const spot = sampleCentreline(track, s);
    const lane = slot % 2 === 0 ? -34 : 34;
    const x = spot.x - Math.sin(spot.heading) * lane;
    const y = spot.y + Math.cos(spot.heading) * lane;
    const body = createCarBody(x, y, spot.heading, s);
    body.hintIndex = spot.index;
    return {
      driver,
      body,
      lane: randomRange(random, -52, 52),
      lap: 1,
      progress: -behind, // distance raced since GO; negative on the grid
      prevS: s,
      lapCrossings: [0], // clock times when each lap line was crossed
      bestLap: null,
      draft: 0,
      boostTime: 0,
      boostReady: false,
      finished: false,
      finishTime: null,
      isPlayer: driver.number === PLAYER_NUMBER,
    };
  });
  return {
    track, mode, seed, cars,
    phase: 'countdown', // countdown -> racing -> finished
    countdownT: COUNTDOWN_SECONDS,
    clock: 0,
    results: null,
    resultsAt: null,
    time: 0,
  };
}

function playerCar(race) {
  return race.cars.find((c) => c.isPlayer);
}

/** The player's current lap (1..3, or 4 once finished). */
export function playerLap(race) {
  const p = playerCar(race);
  return Math.min(TOTAL_LAPS + 1, Math.floor(Math.max(0, p.progress) / race.track.totalLength) + 1);
}

/** The player's place (1-based) by progress; finished cars rank by time. */
export function playerPlace(race) {
  const order = [...race.cars].sort((a, b) => {
    if (a.finished && b.finished) return a.finishTime - b.finishTime;
    if (a.finished) return -1;
    if (b.finished) return 1;
    return b.progress - a.progress;
  });
  return order.findIndex((c) => c.isPlayer) + 1;
}

/** Step the race one frame. `drive` is the player's input for this step. */
export function stepRace(race, drive, dt) {
  race.time += dt;
  if (race.phase === 'countdown') {
    race.countdownT -= dt;
    if (race.countdownT <= 0) {
      race.phase = 'racing';
      race.countdownT = 0;
    }
    return;
  }
  if (race.phase === 'finished') return;
  race.clock += dt;
  const player = playerCar(race);
  const lap = playerLap(race);
  const grip = gripForLap(lap);

  for (const car of race.cars) {
    if (car.finished) continue;
    const carLap = Math.min(TOTAL_LAPS + 1, Math.floor(Math.max(0, car.progress) / race.track.totalLength) + 1);
    const carGrip = gripForLap(carLap);
    let input;
    if (car.isPlayer) {
      input = {
        throttle: drive.throttle,
        brake: drive.brake,
        steer: drive.steer,
      };
    } else {
      input = driveRivalCar(race.track, car.body, car.lane, car.driver.skill, player.progress, car.progress, dt);
    }
    let topSpeed = BASE_TOP_SPEED * (0.94 + car.driver.skill * 0.06);
    if (car.isPlayer && car.boostTime > 0) {
      topSpeed *= 1.18;
      car.boostTime -= dt;
    }
    stepCarBody(car.body, input, dt, carGrip, topSpeed);
    // Re-anchor to the centreline; unwrap s into travelled distance.
    const near = nearestCentreline(race.track, car.body.x, car.body.y, car.body.hintIndex, 40);
    car.body.hintIndex = near.index;
    car.body.s = near.s;
    car.body.lateral = near.lateral;
    car.body.offTrack = Math.abs(near.lateral) > race.track.halfWidth;
    let ds = near.s - car.prevS;
    if (ds < -race.track.totalLength / 2) ds += race.track.totalLength;
    if (ds > race.track.totalLength / 2) ds -= race.track.totalLength;
    car.prevS = near.s;
    car.progress += ds;
    // Off-track stall recovery: a car crawling on the terraces is lifted
    // back onto the centreline (arcade Lakitu rule) so a spin never ends
    // a race — progress is kept, only position and speed reset.
    if (car.body.offTrack && Math.abs(car.body.speed) < 130) {
      car.stallT = (car.stallT || 0) + dt;
    } else {
      car.stallT = 0;
    }
    if ((car.stallT || 0) > 2.5) {
      const spot = sampleCentreline(race.track, car.body.s);
      car.body.x = spot.x;
      car.body.y = spot.y;
      car.body.heading = spot.heading;
      car.body.speed = 160;
      car.body.slip = 0;
      car.body.steer = 0;
      car.stallT = 0;
      car.recoveries = (car.recoveries || 0) + 1;
    }
    // Lap-line crossings (progress crosses a multiple of the lap length).
    const crossed = Math.floor(car.progress / race.track.totalLength);
    while (car.lapCrossings.length <= crossed) {
      const prev = car.lapCrossings[car.lapCrossings.length - 1];
      const lapTime = race.clock - prev;
      car.lapCrossings.push(race.clock);
      if (car.lapCrossings.length > 2 && lapTime > 5 && lapTime < 120) {
        car.bestLap = car.bestLap === null ? lapTime : Math.min(car.bestLap, lapTime);
      }
    }
    if (car.progress >= TOTAL_LAPS * race.track.totalLength) {
      car.finished = true;
      car.finishTime = race.clock;
    }
  }

  separateCarBodies(race.cars.map((c) => c.body));

  // Slipstream: the player fills the draft meter in a rival's wake.
  updatePlayerDraft(race, dt, drive);

  if (player.finished && race.results === null) {
    race.results = buildResults(race);
    race.resultsAt = race.clock;
    race.phase = 'finished';
  }
}

function updatePlayerDraft(race, dt, drive) {
  const player = playerCar(race);
  if (player.finished) return;
  let ahead = null;
  let aheadGap = Infinity;
  for (const other of race.cars) {
    if (other === player || other.finished) continue;
    const gap = other.progress - player.progress;
    if (gap > 0 && gap < 260 && gap < aheadGap) {
      const dx = other.body.x - player.body.x;
      const dy = other.body.y - player.body.y;
      const lateralGap = Math.abs(other.body.lateral - player.body.lateral);
      if (Math.hypot(dx, dy) < 180 && lateralGap < 58) {
        ahead = other;
        aheadGap = gap;
      }
    }
  }
  if (ahead) {
    player.draft = Math.min(100, player.draft + dt * 42);
  } else {
    player.draft = Math.max(0, player.draft - dt * 28);
  }
  player.boostReady = player.draft >= 100;
  if (drive.boost && player.boostReady && player.boostTime <= 0) {
    player.boostTime = 1.6;
    player.draft = 0;
    player.boostReady = false;
  }
}

/** Championship order + points once the player finishes. */
export function buildResults(race) {
  const order = [...race.cars].sort((a, b) => {
    if (a.finished && b.finished) return a.finishTime - b.finishTime;
    if (a.finished) return -1;
    if (b.finished) return 1;
    return b.progress - a.progress;
  });
  return order.map((car, i) => ({
    place: i + 1,
    driver: car.driver,
    points: POINTS_TABLE[i] ?? 0,
    bestLap: car.bestLap,
    finishTime: car.finished ? car.finishTime : null,
    isPlayer: car.isPlayer,
  }));
}

/** HUD snapshot: everything the renderer needs, in one place. */
export function raceHud(race) {
  const player = playerCar(race);
  const lap = playerLap(race);
  return {
    phase: race.phase,
    countdownT: race.countdownT,
    clock: race.clock,
    lap: Math.min(lap, TOTAL_LAPS),
    place: playerPlace(race),
    cars: race.cars.length,
    speedKmh: speedToKmh(player.body.speed),
    bestLap: player.bestLap,
    draft: player.draft,
    boostReady: player.boostReady,
    boosting: player.boostTime > 0,
    drifting: player.body.drifting,
    grip: gripForLap(lap),
    rain: rainForLap(lap),
    banner: lapBanner(lap),
    results: race.results,
    mode: race.mode,
  };
}

export function formatClock(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds - m * 60;
  return `${m}:${s.toFixed(3).padStart(6, '0')}`;
}

export function formatLap(seconds) {
  if (seconds === null || seconds === undefined) return '--:--.---';
  return `0:${seconds.toFixed(3).padStart(6, '0')}`;
}
