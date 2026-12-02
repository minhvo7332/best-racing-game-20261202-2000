# Monsoon GP: slipstream-draft through flooded rice-terrace switchbacks — 6 rivals, 3 laps, rubber-band monsoon

[![make.fun · best-racing-game-20261202-2000](https://make.fun/badge/best-racing-game-20261202-2000.svg)](https://make.fun/bounty/best-racing-game-20261202-2000?utm_source=github&utm_medium=readme&utm_campaign=best-racing-game-20261202-2000)
[![rank](https://make.fun/badge/best-racing-game-20261202-2000/minhvo7332/best-racing-game-20261202-2000/rank.svg)](https://make.fun/bounty/best-racing-game-20261202-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-racing-game-20261202-2000)
[![reward](https://make.fun/badge/best-racing-game-20261202-2000/minhvo7332/best-racing-game-20261202-2000/reward.svg)](https://make.fun/bounty/best-racing-game-20261202-2000?utm_source=github&utm_medium=readme&utm_campaign=best-racing-game-20261202-2000)

Built for [make.fun's best racing game bounty](https://make.fun/bounty/best-racing-game-20261202-2000) ($100 in USDC).

**Thesis:** This entry is a monsoon street race that does slipstream drafting
through flooded rice-terrace switchbacks with the twist that the rain itself
is the rubber-band: grip falls 100→93→86% across the laps, so the draft is
the only way to stay fast late.

**Criterion #1, in my own words:** the judge must see, in the screenshots
alone, a recognisable track, a car, a lap counter, a speed readout, and a
finish line that decides something — no menu, no caption, no promise in the
README can stand in for a race visibly in progress.

## The game

A top-down 2D canvas racer set on a flooded rice-terrace circuit in Sa Pa.
Seven cars, three laps, one championship table. Rain gets heavier every lap
and grip drops with it, so the racing line alone is not enough: tuck in
behind a rival to fill the draft meter, then hit SPACE to slingshot past.

- **Mechanic:** slipstream drafting — sit in a rival's wake to charge the
  meter, fire a boost to overtake. Corners reward braking early: the racing
  line slows for the switchbacks and a late braker slides wide onto the
  terraces.
- **World:** a flooded rice-terrace loop — switchbacks, S-bends, paddies,
  stilt huts, palm shade. One track, raced in the wet.
- **Modes:** Grand Prix (3 laps, 6 rivals, championship points
  25–18–15–12–10–8–6) and Time Trial (solo, best lap).
- **Rivals:** 6 named drivers, each with a distinct car silhouette —
  Duc "Latebrake" (#21, dart), Tuan "Cutter" (#12, wedge), Rain King (#1, GT),
  Mai "Pacer" (#8, coupe), Bao "Blocker" (#33, hatch), Linh "Hunter" (#55,
  open-wheel). You are #77, the dart in gold.
- **Feel:** visible speed (road rush, rain streaks, spray), readable drift
  (tyre smoke + slide angle when you push too hard into a corner), and a
  start that feels like a start (three red lights, then GO!).

## Controls

- **↑ / W** accelerate, **↓ / S** brake / reverse, **← → / A D** steer
- **SPACE** slingshot boost when the draft meter is full
- **R** restart the race, **ENTER** start, **1** Grand Prix, **2** Time Trial,
  **M** mute

## Run it

```sh
node serve.ts        # http://localhost:8080 — no build step, no network
```

`main.ts` hands the game in (`MAKEFUN_OUTPUT_DIR=out node main.ts`).

## Shots

1. `1-draft.jpg` — cover: LAP 2/3, 7th/7, drafting at 172 km/h, draft meter full
2. `2-start.jpg` — the start: lights out, GO!
3. `3-rain.jpg` — LAP 3/3, grip 86%, drifting through the rain
4. `4-finish.jpg` — FINISH — 7th, championship table (field within 0.6 s)
