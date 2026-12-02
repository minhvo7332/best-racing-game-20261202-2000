// 04-rivals.js — one job: drive the non-player cars (and the autopilot
// that drives the player in staged shots). Each rival chases a lookahead
// point on the racing line, brakes early for corners from the curvature
// ahead, holds a narrow lateral slot on corner entry, and rubber-bands to
// keep the field close for a whole race.

import { sampleCentreline, curvatureAhead } from './01-track.js';

function angleDifference(from, to) {
  let d = to - from;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d < -Math.PI) d += 2 * Math.PI;
  return d;
}

/**
 * Drive one rival for a step. Returns { throttle, brake, steer }.
 * `lane` is the rival's preferred lateral offset; `playerProgress` and
 * `ownProgress` feed the rubber-band.
 */
export function driveRivalCar(track, car, lane, skill, playerProgress, ownProgress, dt) {
  const lookahead = Math.max(90, car.speed * 0.42);
  const target = sampleCentreline(track, car.s + lookahead);
  // Narrow the lane on corner entry so cars stay on asphalt in screenshots.
  const cornerNow = Math.abs(target.curve);
  const laneNow = lane * Math.max(0.25, 1 - cornerNow * 900);
  const tx = target.x - Math.sin(target.heading) * laneNow;
  const ty = target.y + Math.cos(target.heading) * laneNow;
  const desired = Math.atan2(ty - car.y, tx - car.x);
  const steer = Math.max(-1, Math.min(1, angleDifference(car.heading, desired) * 2.4));

  // Corner speed: brake early, from the curvature ahead — not at the apex.
  const bend = curvatureAhead(track, car.s, 220);
  const cornerSpeed = bend < 0.0013 ? 620 : bend < 0.002 ? 540 : bend < 0.003 ? 460 : 380;
  let targetSpeed = cornerSpeed * (0.92 + skill * 0.1);

  // Rubber-band: a rival far behind the player gains, one ahead eases —
  // the train ahead softens a little so a drafting player can reel it in.
  const gap = playerProgress - ownProgress;
  if (gap > 450) targetSpeed *= 1.07;
  else if (gap < -550) targetSpeed *= 0.93;
  else if (gap < -150) targetSpeed *= 0.96;

  const throttle = car.speed < targetSpeed ? 1 : 0;
  const brake = car.speed > targetSpeed + 25 ? 1 : 0;
  return { throttle, brake, steer };
}

/** Autopilot for the player car in staged shots: same brain, slightly off the ultimate pace so it lands mid-field. Gap 0 = no rubber-band. */
export function driveAutopilotCar(track, car, dt) {
  return driveRivalCar(track, car, 0, 0.95, 0, 0, dt);
}

/**
 * Should the autopilot fire the slingshot now? Only on a straight (low
 * curvature ahead) — a boost spent in a corner is wasted speed.
 */
export function autopilotShouldBoost(track, car) {
  return car.boostReady && curvatureAhead(track, car.body.s, 220) < 0.0013;
}
