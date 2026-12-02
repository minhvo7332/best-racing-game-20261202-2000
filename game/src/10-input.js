// 10-input.js — one job: read the keyboard into a drive state the race
// understands. Arrows/WASD drive, SPACE boosts, R restarts, ENTER starts,
// 1/2 pick a mode, M mutes. A boost press is edge-triggered (one shot).

/** Create the input state; attach listeners to `target` (default window). */
export function createRaceInput(target = window) {
  const keys = new Set();
  const state = {
    throttle: 0,
    brake: 0,
    steer: 0,
    boost: false, // true for exactly one frame after a SPACE press
    pressed: new Set(), // edge-triggered keys, consumed by the game loop
  };

  function onKeyDown(event) {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(event.key)) {
      event.preventDefault();
    }
    if (!event.repeat) {
      state.pressed.add(event.key.toLowerCase());
      if (event.key === ' ') state.boost = true;
    }
    keys.add(event.key.toLowerCase());
  }

  function onKeyUp(event) {
    keys.delete(event.key.toLowerCase());
  }

  target.addEventListener('keydown', onKeyDown);
  target.addEventListener('keyup', onKeyUp);

  return {
    state,
    /** Refresh throttle/brake/steer from the held keys. */
    poll() {
      const up = keys.has('arrowup') || keys.has('w');
      const down = keys.has('arrowdown') || keys.has('s');
      const left = keys.has('arrowleft') || keys.has('a');
      const right = keys.has('arrowright') || keys.has('d');
      state.throttle = up ? 1 : 0;
      state.brake = down ? 1 : 0;
      state.steer = (left ? -1 : 0) + (right ? 1 : 0);
    },
    /** Was `key` pressed since the last consume? */
    wasPressed(key) {
      const hit = state.pressed.has(key);
      if (hit) state.pressed.delete(key);
      return hit;
    },
    /** Clear the one-frame boost flag after the race consumed it. */
    consumeBoost() {
      state.boost = false;
    },
    detach() {
      target.removeEventListener('keydown', onKeyDown);
      target.removeEventListener('keyup', onKeyUp);
    },
  };
}
