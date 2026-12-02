// 02-physics.js — one job: how a car moves. Arcade bicycle-ish model with
// a lateral slip velocity so hard steering at speed reads as a drift, grip
// that falls with the lap, terrace drag off the asphalt, and positional
// collision separation (no speed sink: touching cars trade no momentum
// except on a hard hit).

export const CAR_LENGTH = 46;
export const CAR_WIDTH = 24;

/** Create a car body at (x, y) facing `heading`, with track distance s. */
export function createCarBody(x, y, heading, s) {
  return {
    x, y, heading, s,
    speed: 0,          // px/s along the heading
    slip: 0,           // px/s sideways (drift)
    steer: 0,          // -1..1, smoothed
    hintIndex: 0,      // nearest-centreline search hint
    lateral: 0,        // signed distance off the centreline
    offTrack: false,
    drifting: false,
    smoke: 0,          // 0..1 drift-smoke intensity
  };
}

/**
 * Step one car. `drive` is { throttle 0..1, brake 0..1, steer -1..1 }.
 * `grip` is 1.0 / 0.93 / 0.86 by lap. Returns nothing; mutates the body.
 */
export function stepCarBody(body, drive, dt, grip, topSpeed) {
  // Smooth the steering wheel so the car doesn't snap.
  const steerTarget = Math.max(-1, Math.min(1, drive.steer));
  body.steer += (steerTarget - body.steer) * Math.min(1, dt * 10);

  const speedAbs = Math.abs(body.speed);
  const forward = body.speed >= 0 ? 1 : -1;

  // Longitudinal: accelerate, brake, drag, terrace drag.
  if (drive.throttle > 0) {
    body.speed += drive.throttle * 460 * grip * dt;
  }
  if (drive.brake > 0) {
    body.speed -= drive.brake * 780 * dt * (body.speed > 0 ? 1 : -0.4);
  }
  body.speed -= body.speed * 0.22 * dt; // rolling drag
  if (body.offTrack) {
    body.speed -= body.speed * 1.9 * dt; // terraces eat speed
  }
  if (body.speed > topSpeed) body.speed = topSpeed;
  if (body.speed < -130) body.speed = -130;
  if (Math.abs(body.speed) < 4 && drive.throttle === 0 && drive.brake === 0) {
    body.speed = 0;
  }

  // Steering: turn rate scales with speed and grip; reversing flips it.
  const steerAuthority = Math.min(1, speedAbs / 170);
  const turnRate = body.steer * 2.7 * steerAuthority * (0.55 + 0.45 * grip) * forward;
  body.heading += turnRate * dt;

  // Drift: hard steering at speed builds lateral slip and scrubs speed.
  const wantDrift = Math.abs(body.steer) > 0.72 && speedAbs > 300;
  const slipTarget = wantDrift ? body.steer * speedAbs * 0.34 * (1.15 - grip) * 2.2 : 0;
  body.slip += (slipTarget - body.slip) * Math.min(1, dt * (wantDrift ? 5 : 8));
  body.drifting = wantDrift && Math.abs(body.slip) > 26;
  if (body.drifting) {
    body.speed -= body.speed * 0.1 * dt;
    body.smoke = Math.min(1, body.smoke + dt * 4);
  } else {
    body.smoke = Math.max(0, body.smoke - dt * 3);
  }

  // Integrate: forward along heading + sideways slip.
  const fx = Math.cos(body.heading);
  const fy = Math.sin(body.heading);
  body.x += (fx * body.speed - fy * body.slip) * dt;
  body.y += (fy * body.speed + fx * body.slip) * dt;
}

/**
 * Push overlapping cars apart positionally. Only a hard hit trades speed,
 * so a drafting pair is never pinned by the separation itself.
 */
export function separateCarBodies(bodies) {
  const minDist = 36;
  for (let i = 0; i < bodies.length; i++) {
    for (let j = i + 1; j < bodies.length; j++) {
      const a = bodies[i];
      const b = bodies[j];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const d2 = dx * dx + dy * dy;
      if (d2 >= minDist * minDist || d2 === 0) continue;
      const d = Math.sqrt(d2);
      const push = (minDist - d) / 2;
      const nx = dx / d;
      const ny = dy / d;
      a.x -= nx * push;
      a.y -= ny * push;
      b.x += nx * push;
      b.y += ny * push;
      // Hard hit only: exchange a little speed along the impact normal.
      const closing = (b.speed - a.speed) * 0.5;
      if (Math.abs(closing) > 90) {
        a.speed += closing * 0.08;
        b.speed -= closing * 0.08;
      }
    }
  }
}

/** km/h shown on the HUD from px/s (540 px/s reads as ~240 km/h). */
export function speedToKmh(speedPxPerSec) {
  return Math.round(Math.abs(speedPxPerSec) * 0.444);
}
