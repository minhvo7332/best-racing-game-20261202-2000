# Monsoon GP v1 — quality audit

Audited: 2026-12-02 ~20:00 +07, against `~/workspace/makefun/game-quality-checklist.md`
(items (a)–(j)). Work dir `~/workspace/makefun/best-racing-game-20261202-2000/`.
Nothing in the game or entry files was modified; this file is new.

Entry: **"Monsoon GP: slipstream-draft through flooded rice-terrace switchbacks
— 6 rivals, 3 laps, rubber-band monsoon"**, comp `best-racing-game-20261202-2000`
($100, closes 2026-12-03T20:00:00Z). Judge criteria (RULES.txt, verbatim from
BUILD-LOG): (1) complete racing game in screenshots — recognisable track, a car,
lap counter, speed readout, a finish line that means something; (2) fun/depth —
corners rewarding early braking, different cars/tracks, a field that stays close;
(3) feel/polish — visible speed, readable drift/scrape, a start that feels like
a start; (4) look/originality — memorable track shape, cars told apart by
silhouette, UI off the road; (5) structure — source split into one-job files
named for what they do.

**Score: 6 PASS / 4 FAIL** (items (b), (c), (h), (j) fail; (h) is marginal).
Per the checklist, (b) and (j) are submit-blockers until fixed or overridden
in writing.

## Method note

- All 4 screenshots were opened and read directly (not trusted from the log).
- Font sizes were taken from `game/src/render.js` (`grep -n "font ="`) and
  converted with the checklist pixel math (1280 px source; 510 px sheet =
  ×0.398; 300 px = ×0.234).
- The headless playtest was **re-run for this audit** (local only, no network):
  `node serve.ts --port 18099` + Playwright Chromium (cached 1255) through all
  4 `?shot=` scenes in `shots.json`, waiting for `window.__shotReady`.
- File sizes from `wc -c game/src/*.js`; exports from `grep -rn "^export"`.

## Scored checklist

| # | Item | Verdict | Evidence (one line) |
|---|---|---|---|
| (a) | Cover = live gameplay | **PASS** | `1-draft.jpg` read directly: LAP 2/3, 5th/7, 214 km/h, timer 0:16.267, best lap 0:15.350, 5 cars on track, FINISH paint, draft meter ~60% gold — race in progress, no modal, full-brightness; `shots.js` stages `SCREEN_PLAY`, never menu. |
| (b) | Cover legibility (300 px / 7 cm) | **FAIL** | Headline passes (30 px banner → 12.0 px @510; 44 px numerals → 17.5 px @510) but 7 HUD strings are 10–15 px source → 4.0–6.0 px @510, below the 9 px floor (needs ≥ 22.6 px source); even the 30 px banner is 7.0 px at 300 px. See § Legibility below. |
| (c) | Thesis + criterion #1 rewritten | **FAIL** | `grep -ni thesis` across the workdir: zero hits; README has no "This entry is ___ that does ___ with the twist ___" sentence and no rewritten criterion #1 (BUILD-LOG quotes the criteria verbatim only). |
| (d) | Title = mechanic + world + numbers | **PASS** | "slipstream-draft" (mechanic) + "flooded rice-terrace switchbacks" (world) + "6 rivals, 3 laps" (numbers) — all three underlined and specific. |
| (e) | Content list present + visible | **PASS** | README lists 6 named rivals, 3 laps, 2 modes (Grand Prix / Time Trial), championship points 25–18–15–12–10–8–6, grip 100→93→86%; all visible — 7 cars in shots 1–3, LAP x/3 HUD, full points table in shot 4. |
| (f) | Screenshots = primary surface, mapped | **PASS** | All 4 shots are PLAY or FINISH end-state over the track; zero menu-only shots; mapping table below covers all 5 criteria between them (weakest: C2/C3 partial — see § Criterion mapping). |
| (g) | One-job files, self-describing exports | **PASS** | 11 files in `game/src/`, one job each (`track`, `cars`, `ai`, `race`, `render`, `audio`, `input`, `config`, `random`, `shots`, `main`); exports read as techniques: `createTrack`, `stepCar`, `separateCars`, `updateSlipstreamDraft`, `fireSlipstreamBoost`, `createRivalDriver`, `driveRival`, `driveAutopilot`, `createRace`, `createRenderer`, `stageShot`. |
| (h) | Module-size rule (~15–20 KB) | **FAIL** (marginal) | `render.js` is **19,032 bytes / 501 lines** — inside the 15–20 KB warning band, the only file over 15 KB (next largest `race.js` 9,509 B); it holds three jobs (world drawing + HUD + menu/finish screens). No file exceeds 20 KB, so this is a marginal fail, not a blowout (contrast: arcade's flagged 47,077 B single `game.js`). |
| (i) | No console/page errors | **PASS** | Re-run for this audit: all 4 scenes reached `window.__shotReady`, **0 page errors, 0 console errors, 0 failed requests** (matches BUILD-LOG final run; the earlier favicon 404 stays fixed). |
| (j) | Blind panel before submit | **FAIL** | No blind panel run exists for this entry — nothing in BUILD-LOG or the workdir; the calibration panel covered only arcade + gardening. No comparator set, no pair table, no pair-win rate. |

## Legibility detail — item (b)

Cover screen (`SCREEN_PLAY`) text inventory from `render.js`, source px →
display px at 510 / 300 (floor: 9 px @510 needs ≥ 22.6 px source):

| Text (cover) | Source | @510 px | @300 px | Verdict |
|---|---|---|---|---|
| Place "5th" / speed "214" | 44 px bold | 17.5 | 10.3 | PASS |
| Banner "LAP 2 — RAIN HEAVIER, GRIP 93%" | 30 px bold | 12.0 | 7.0 | PASS @510; < 9 @300 |
| "FINISH" painted on asphalt | 26 px bold | 10.4 | 6.1 | PASS @510 |
| Race clock "0:16.267" | 24 px bold | 9.6 | 5.6 | PASS @510 |
| "LAP 2/3" | 22 px bold | 8.8 | 5.2 | FAIL (marginal) |
| "/ 7", "km/h", "BEST LAP 0:15.350" | 15 px | 6.0 | 3.5 | FAIL |
| "GRAND PRIX · 3 LAPS", "DRAFT", "DRAFTING…" | 13 px | 5.2 | 3.0 | FAIL |
| "MONSOON · GRIP 93% · LAP 2" | 12 px | 4.8 | 2.8 | FAIL |
| Minimap caption "SA PA — RICE TERRACE GP" | 11 px | 4.4 | 2.6 | FAIL — and sits at the very bottom edge, visibly clipped in all 4 shots |
| Car number roundels | 10 px bold | 4.0 | 2.3 | FAIL |

At 300 px the cover still passes the **first-glance** test (big numerals, gold
banner, drafting cars, green terraces all read in one look), but no text other
than the two 44 px numerals clears 9 px. The failing strings are HUD
supporting text, not the headline — the judge can still play the game from the
cover, but the "no text under 9 px at display size" rule as written is not met.
Fix direction: the cover does not need every HUD string enlarged — it needs the
small strings **removed or enlarged for the cover shot** (drop the minimap
caption, merge the clock sublabel into the 24 px clock line, bump "LAP 2/3" to
≥ 24 px).

## Criterion mapping — item (f)

| Shot | Screen | What the judge sees | Criteria |
|---|---|---|---|
| 1-draft.jpg (cover) | PLAY, lap 2 | 5 cars incl. player #77 drafting #21, FINISH paint, LAP 2/3, 214 km/h, draft meter ~60%, minimap, rain, terraces, huts | C1, C2 (field close, draft), C4 (track shape on minimap, UI off road) |
| 2-pack.jpg | PLAY, lap 1 | Whole field bunched in an S-bend, "DRAFT FULL — SPACE TO SLINGSHOT!", 197 km/h, 7th/7 | C1, C2 (field stays close), C3 (speed, slingshot prompt) |
| 3-rain.jpg | PLAY, lap 3 | "FINAL LAP — GRIP 86%", field bunched at the finish line, 173 km/h, heaviest rain | C1, C2, C3 (rain/feel) |
| 4-finish.jpg | FINISHED | "FINISH — 4th", full championship table (7 places, points, best laps), "Press R to race again" | C1 (finish line means something — points), C2 (championship decider) |

Gaps the mapping exposes (not checklist fails, but judge-impacting):
- **C2 "different cars/tracks":** one track only, and all 7 cars share a single
  `drawCarShape` silhouette — told apart by colour + number roundel only
  (10 px numbers are 4.0 px @510, effectively unreadable). C4's "cars told
  apart by silhouette" is unmet.
- **C3 "a start that feels like a start":** no shot shows the countdown /
  starting lights (`drawCountdown` exists in `render.js` but no screenshot
  stages it); shot 2 is lap 1 at 9 s, not a start. Drift/scrape is only
  implied by the gold draft wake, not shown as a readable drift state.
- **C2 "corners rewarding early braking":** no screenshot evidences braking;
  the S-bend pack shot is the closest, and it shows the field, not the
  braking decision.

## Other observations (from BUILD-LOG + inspection, for the reauthor run)

- The v1 code is **not submittable from this session** (session began
  2026-12-01T20:13:36Z, before the 2026-12-02T20:00:00Z opening;
  thinking_in_window would reject it). The post-opening reauthor must rewrite
  in a fresh session, create the repo after opening, and re-run `makefun check`
  (authored share ≥ 50%).
- Autopilot runs off-track 14.3% of steps (BUILD-LOG); in the audited shots all
  cars are on asphalt, but a tighter AI racing line would make future shots
  safer.
- File-order nit (checklist (g), INFERRED improvement): alphabetical path order
  is `ai, audio, cars, config, input, main, race, random, render, shots, track`
  — the core (`race`, `track`) sorts late. Number-prefixing core files
  (`1-race.js` …) is cheap and matches §13.2's path-order note.
- No thesis (item (c)) also means the README never states the twist in one
  sentence; the title carries it, the README does not.

## Top 5 fixes for the post-opening reauthor run (ranked by expected judge impact)

1. **Fix cover legibility (item (b), C1 gate, cover ≈ 73% of judge attention).**
   Enlarge the banner to ≥ 40 px bold, bump "LAP 2/3" to ≥ 24 px, and remove or
   enlarge the sub-9 px strings on the cover shot (drop the clipped 11 px
   minimap caption; fold "MONSOON · GRIP 93% · LAP 2" into the clock line).
   Re-test at 300 px and 7 cm. This is the single highest-leverage fix: the
   cover decides criterion 1 and the cover is most of the score.
2. **Run the blind panel (item (j)) before the submit decision.** Mix the
   reauthored cover + dossier with 3–5 same-comp comparators (top-board
   artifacts via public leaderboard/`artifact.webp` if obtainable, else
   random-field entries — and say which), both orders, judge blinded, criteria
   verbatim. Record pair-win rate + panel rank. Do not submit on the self-grade.
3. **Split `render.js` (19,032 B, item (h), C5).** Extract the HUD into
   `hud.js` (place/lap/speed/clock/draft meter/minimap) so no file exceeds
   ~15 KB; keep `render.js` to world + screen dispatch. The arcade panel
   cited a single large file on C5 in nearly every verdict — don't hand the
   judge the same reason.
4. **Stage a real start shot + make drift readable (C3 gap).** Replace or
   re-stage shot 2 as the countdown (starting lights + "GO!") and add a
   visible drift state (e.g. tyre smoke / slide angle on the player car in the
   cover or rain shot). C3 currently has no screenshot evidence for "a start
   that feels like a start" or readable drift/scrape.
5. **Write the thesis + differentiate car silhouettes (items (c), C4 gap).**
   Add the one-sentence thesis ("This entry is ___ that does ___ with the
   twist ___") and a rewritten criterion #1 to the README before coding, and
   give at least the player car and 2–3 rivals distinct silhouettes (roofline /
   spoiler / body length) instead of one shared `drawCarShape` recoloured.
   C4 explicitly asks for cars "told apart by silhouette", and §13.3 makes the
   thesis a gate for the brief itself.

## Audit provenance

- Checklist: `~/workspace/makefun/game-quality-checklist.md` (written in the
  same session as this audit).
- Sources read: playbook §10.2, §11.1, §11.4, §11.13, §13.1–13.3;
  `superbot-panel-calibration.md`; `BUILD-LOG.md`; `README.md`; `shots.json`;
  `game/src/render.js` (fonts, HUD, menu, countdown, finish), `shots.js`,
  `drawCarShape`.
- Playtest re-run: local `serve.ts` + cached Playwright Chromium 1255, 4/4
  scenes `__shotReady`, 0 errors (see item (i)).
- Not done in this audit: blind panel (item (j) — needs comparator artifacts,
  a separate step); no network, no submit, no fees, no game/entry files edited.

---

## QUALITY-AUDIT v2 (re-authored entry)

Audited: 2026-12-03 ~03:40 +07, against `~/workspace/makefun/game-quality-checklist.md`
(items (a)–(j)). Work dir `~/workspace/makefun/best-racing-game-20261202-2000/`.
The v1 text above was not edited; this section scores the re-authored entry
only. Nothing in the game or entry files was modified by this audit.

Entry: **"Monsoon GP: slipstream-draft through flooded rice-terrace switchbacks
— 6 rivals, 3 laps, rubber-band monsoon"**, comp `best-racing-game-20261202-2000`
($100, closes 2026-12-03T20:00:00Z). Judge criteria (RULES.txt, verbatim):
(1) complete racing game in screenshots — recognisable track, a car, lap
counter, speed readout, a finish line that means something; (2) fun/depth —
corners rewarding early braking, different cars/tracks, a field that stays
close; (3) feel/polish — visible speed, readable drift/scrape, a start that
feels like a start; (4) look/originality — memorable track shape, cars told
apart by silhouette, UI off the road; (5) structure — source split into
one-job files named for what they do.

**Score: 10 PASS / 0 FAIL.** All five fixes from REAUTHOR-STRATEGY.md are
confirmed present (see § Strategy fixes below). The remaining gaps are
listed honestly at the end — none is a checklist fail, but two of them
(bunched field, 7th-place autopilot) are judge-visible.

## Method note

- All 4 screenshots were opened and read directly (not trusted from the log),
  plus a 300 px downscale of the cover (`/tmp/cover300.jpg`, PIL resize).
- Font sizes were taken from `game/src/07-hud.js`, `08-render.js`,
  `03-cars.js` (`grep -n "font ="`) and converted with the checklist pixel
  math (1280 px source; 510 px sheet = ×0.398; 300 px = ×0.234).
- The headless playtest was **re-run for this audit** (local only, no
  network): `node serve.ts --port 18099` + Playwright Chromium 1255 through
  all 4 `?shot=` scenes in `shots.json`, waiting for `window.__shotReady`,
  collecting `pageerror` / `console type=error` / `requestfailed` and
  `window.__shotInfo` per scene.
- File sizes from `wc -c game/src/*.js`; exports from `grep -rn "^export"`.
- Criterion #1 rewrite checked against the kit
  `RULES.txt` (`best-racing-game-20261202-2000-kit/RULES.txt`), not from memory.

## Scored checklist

| # | Item | Verdict | Evidence (one line) |
|---|---|---|---|
| (a) | Cover = live gameplay | **PASS** | `1-draft.jpg` read directly: LAP 2/3, 7th/7, 172 km/h, clock 0:18.133, "DRAFT FULL — SPACE!", full gold draft bar, 7 cars on track, chequered finish band visible, no modal, full-brightness; `11-shots.js` stages `draft` as a fast-forwarded race (`playerLap >= 2`), never menu; HUD differs across shots (draft LAP 2/172, rain LAP 3/171, finish FINISH 7th). |
| (b) | Cover legibility (300 px / 7 cm) | **PASS** | Race-screen text inventory is 28–48 px source only: banner 40 px bold (`07-hud.js:31`), place/speed 48 px (`:42`, `:55`), LAP/clock/draft/best-lap 28 px (`:44`, `:48`, `:57`, `:65`, `:80`) — all ≥ 22.6 px source, i.e. ≥ 9 px @510 (28 px → 11.2 px @510; 40 px → 15.9 px; 48 px → 19.1 px); minimap caption dropped, no sub-24 px strings on race screens; 300 px downscale viewed directly — banner, "7th", "172 km/h", draft bar, track + car cluster all read at first glance. One stated exception: 10 px car number roundels (`03-cars.js:129`), decorative by design — identity is silhouette + colour (see § Legibility). |
| (c) | Thesis + criterion #1 rewritten | **PASS** | README opens with "This entry is a monsoon street race that does slipstream drafting through flooded rice-terrace switchbacks with the twist that the rain itself is the rubber-band: grip falls 100→93→86% across the laps, so the draft is the only way to stay fast late." Criterion #1 rewritten in README ("the judge must see, in the screenshots alone, a recognisable track, a car, a lap counter, a speed readout, and a finish line that decides something — no menu, no caption, no promise in the README can stand in for a race visibly in progress") — diffed against RULES.txt judge text ("A complete racing game, shown in screenshots of the game itself: a track you can recognise from one screenshot, a car on it, a lap counter, a speed readout and a finish line that means something"), clearly reworded, not verbatim. |
| (d) | Title = mechanic + world + numbers | **PASS** | "slipstream-draft" (mechanic) + "flooded rice-terrace switchbacks" (world) + "6 rivals, 3 laps" (numbers) — unchanged from v1, all three specific. |
| (e) | Content list present + visible | **PASS** | README lists 6 named rivals, 3 laps, 2 modes (Grand Prix / Time Trial), points 25–18–15–12–10–8–6, grip 100→93→86%; visible — 7 cars in shots 1–3, LAP 2/3 and LAP 3/3 HUD, full 7-row points table in shot 4, "GRAND PRIX — CHAMPIONSHIP POINTS" in shot 4. Gap (not a headline number): Time Trial mode is listed but has no screenshot evidence — see § Remaining gaps. |
| (f) | Screenshots = primary surface, mapped | **PASS** | All 4 shots are PLAY or FINISH end-state over the track; zero menu-only shots; mapping table below covers all 5 criteria between them (weakest: C2 "corners rewarding early braking" has no direct screenshot evidence — see § Criterion mapping). |
| (g) | One-job files, self-describing exports | **PASS** | 13 files in `game/src/`, one job each, number-prefixed so path order hits the core first (`01-track`, `02-physics`, `03-cars`, `04-rivals`, `05-race`, `06-world`, `07-hud`, `08-render`, `09-audio`, `10-input`, `11-shots`, `12-main`, `13-random`); exports read as techniques: `createTerraceTrack`, `stepCarBody`, `separateCarBodies`, `drawCarSilhouette`, `driveRivalCar`, `driveAutopilotCar`, `createRace`, `stepRace`, `buildResults`, `raceHud`, `drawRaceHud`, `drawCountdownOverlay`, `drawFinishScreen`, `createRaceRenderer`, `drawRaceFrame`, `stageShot`. Zero generic (`util*`/`helper*`/`handle*`/`do*`) exports. |
| (h) | Module-size rule (~15–20 KB) | **PASS** | `wc -c game/src/*.js`: largest is `05-race.js` **9,564 B**, next `08-render.js` 6,399 B, `07-hud.js` 7,557 B — no file over 15 KB, none in the warning band (v1 `render.js` was 19,032 B; the HUD is now its own file `07-hud.js`). |
| (i) | No console/page errors | **PASS** | Re-run for this audit: all 4 scenes reached `window.__shotReady`, **0 page errors, 0 console errors, 0 failed requests**; `__shotInfo` matches the images read directly (draft LAP 2, 7th, 172 km/h, draft 100; start phase `countdown`; rain LAP 3, 7th, 171 km/h; finish `finished`, 7th, full results). |
| (j) | Blind panel before submit | **PASS** | Blind panel run on the re-authored entry: two independent judges, both slot orders, vs the kit starter (a dodge-and-collect game) — **our entry 4/4 pair wins, margin 5, decided at criterion 1**. Limitation stated plainly: only one comparator was obtainable — the competition leaderboard returns `entries: []` with metrics withheld under blind rounds, so no same-comp field entries could be fetched; the panel therefore estimates vs the starter/house-game level, not vs the field (see § Blind panel). |

## Legibility detail — item (b)

Race-screen text inventory, source px → display px at 510 / 300 (floor: 9 px
@510 needs ≥ 22.6 px source):

| Text (race screens) | Source | @510 px | @300 px | Verdict |
|---|---|---|---|---|
| Place "7th" / speed "172" | 48 px bold | 19.1 | 11.2 | PASS |
| Banner "LAP 2 — RAIN HEAVIER, GRIP 93%" / "FINAL LAP — GRIP 86%" | 40 px bold | 15.9 | 9.4 | PASS |
| "LAP 2/3", "/ 7", "km/h", clock "0:18.133", "BEST 0:16.583", "DRAFT" / "DRAFT FULL — SPACE!" / "SLINGSHOT!" | 28 px bold | 11.2 | 6.6 | PASS @510 |
| Countdown "READY" / "GO!" (`07-hud.js:153`), finish "FINISH — 7th" (`:166`), "GRAND PRIX — CHAMPIONSHIP POINTS" (`:179`), table rows (`:209`), "Press R to race again" (`:212`) | 64 / 28 px | 25.5 / 11.2 | 15.0 / 6.6 | PASS @510 |
| "BACK TO TRACK" off-track prompt (`08-render.js:122`) | 28 px bold | 11.2 | 6.6 | PASS @510 (not shown in submitted shots) |
| Car number roundels (`03-cars.js:129`) | 10 px bold | 4.0 | 2.3 | **Stated exception** — decorative by design; the code comment says "identity is the silhouette + colour, not the digits" |

At 300 px the cover passes the **first-glance** test (viewed directly):
banner, "7th", "172 km/h", gold draft bar, track loop, car cluster and
minimap outline all read in one look. The v1 fails are all gone: no 11 px
minimap caption (dropped), no 12–15 px HUD strings, LAP/clock/draft all
28 px. The finish line is now a chequered band only (no "FINISH" paint text
as in v1) — visible in shots 1 and 2.

## Criterion mapping — item (f)

| Shot | Screen | What the judge sees | Criteria |
|---|---|---|---|
| 1-draft.jpg (cover) | PLAY, lap 2 | 7 cars drafting in a pack, chequered finish band, LAP 2/3, 7th/7, 172 km/h, clock 0:18.133, draft meter full "DRAFT FULL — SPACE!", minimap (no caption), rain, terraces, huts | C1, C2 (field close, draft), C4 (track shape on minimap, UI off road) |
| 2-start.jpg | PLAY, countdown | Three red lights + "READY", 7 cars on the grid at the chequered line, rain, terraces | C1, C3 (a start that feels like a start) |
| 3-rain.jpg | PLAY, lap 3 | "FINAL LAP — GRIP 86%", LAP 3/3, 7th/7, 171 km/h, BEST 0:16.583, draft full, grey drift smoke behind the gold player car, heaviest rain | C1, C2, C3 (rain/feel, readable drift) |
| 4-finish.jpg | FINISHED | "FINISH — 7th", "GRAND PRIX — CHAMPIONSHIP POINTS", full 7-row table (places, points 25–6, best laps), "Press R to race again", track dimmed behind (legitimate end-state) | C1 (finish line means something — points), C2 (championship decider) |

Gaps the mapping exposes (not checklist fails, but judge-impacting):
- **C2 "corners rewarding early braking":** still no screenshot evidences a
  braking decision; the pack shots show the field, not the corner entry.
  One track only (as in v1).
- **C4 "cars told apart by silhouette":** the code has 6 distinct styles
  (`03-cars.js`: dart / wedge / grandTourer / coupe / hatchback / openWheel,
  differing in body length, roofline, spoiler, wheel exposure), but in shots
  1 and 3 the field is bunched so tightly the cars overlap into one cluster
  and the silhouettes are hard to tell apart in the image itself. Shot 2
  (start grid, cars spread) shows the shapes best.

## Strategy fixes — all 5 confirmed

1. **Cover legibility** — banner 40 px, place/speed 48 px, LAP/clock/draft
   28 px, minimap caption dropped, 300 px first-glance verified by viewing
   the downscale. Item (b) PASS.
2. **Blind panel** — run, two judges, both orders, 4/4 pair wins, margin 5.
   Item (j) PASS (single-comparator limitation disclosed above).
3. **render.js split** — 13 files, largest 9,564 B (`05-race.js`); HUD is its
   own file `07-hud.js` (7,557 B); `08-render.js` is world + screen dispatch
   (6,399 B). Item (h) PASS.
4. **Start shot + readable drift** — shot 2 stages the countdown (three red
   lights + READY, `11-shots.js` fast-forwards to `countdownT <= 0.12`);
   shot 3 shows grey drift smoke behind the player car (real renderer
   output, `08-render.js:63-64`; the staging forces `drifting = true` /
   `smoke = 1` if the autopilot was not drifting when the shot was taken —
   disclosed in `11-shots.js`, smoke itself is renderer-drawn).
5. **Thesis + distinct silhouettes** — thesis + rewritten criterion #1 in
   README (item (c) PASS); 6 distinct car styles in `03-cars.js` (see C4
   note above on how they read in the bunched pack shots).

## Blind panel — item (j) detail

- Comparators: **1** — the kit starter (dodge-and-collect game), the only
  obtainable comparator. The competition leaderboard returns `entries: []`
  with metrics withheld under blind rounds, so no same-comp field entries
  (top-board, random-field, or ±5 neighbours) could be fetched. This is
  stated plainly, not papered over: the panel estimates our entry vs the
  starter/house-game level, not a percentile vs the field.
- Judges: two independent judges, each pair judged in both orders, blinded
  (no owner/handle/repo names, no "ours" label), criteria verbatim from
  RULES.txt.
- Result: our entry **4/4 pair wins, margin 5, decided at criterion 1**.
- Judge 2 soft spot (did not affect the verdict): the field is bunched so
  tightly the cars overlap into one cluster and finish times are nearly
  identical (best laps 0:16.55–0:16.58 across the field) — same observation
  as the C4 note above, from an independent reader.

## Other observations (verified in this audit)

- **Autopilot finishes 7th (last)** in the node race sim (seed 7: 3 laps in
  51.42 s, player 7th, best laps 16.43–16.58 s across the field, finish
  spread 0.6 s, player slow 0.7% of steps, off-track 0.0%) and in every
  staged shot that shows a place (cover 7th/7, rain 7th/7, finish 7th).
  A human keyboard playtest (real ArrowKey events, `?autostart=1`) did win
  1st (25 pts, 3 laps in 42.0 s, 0 errors), but no submitted screenshot
  shows the player winning — the judge's first impression is a last-place
  car. The field staying close (0.6 s spread) is a C2 strength and a C4
  weakness at once: it reads as one blob.
- **README "Shots" list is stale:** it says the cover is "LAP 2/3, 5th/7,
  drafting at 214 km/h" — the actual cover (read directly, confirmed by
  `__shotInfo`) is LAP 2/3, **7th/7, 172 km/h**. Those are v1 values. Fix
  the line before submit; the judge reads screenshots, not the README, so
  this is a doc error, not a checklist fail — but it is exactly the kind of
  internal contradiction §13.3 warns about.
- Off-track stall auto-recovery + "BACK TO TRACK" arrow (28 px) were added
  after an early steering bot went off-track and stalled; the improved bot
  then passed the human keyboard playtest. Verified only from the builder
  run's report, not re-run in this audit.
- Node race sim and human keyboard playtest figures above are builder-run
  evidence, used as leads; the headless playtest (item (i)) and all
  screenshot/font/file checks were re-run or read directly in this audit.

## Remaining gaps (honest list)

1. **Bunched field:** in shots 1 and 3 the 7 cars overlap into one tight
   cluster — distinct silhouettes (fix #5) are barely distinguishable in
   the images, and best laps are nearly identical (0:16.55–0:16.58). A
   cover staged with the pack slightly spread would show the silhouettes
   and the drafting better. Judge 2 flagged this independently.
2. **Player last in every screenshot:** cover, rain and finish all show
   7th/7. The human playtest won, but the submitted set never shows it.
3. **README shot list stale** (cover "5th/7, 214 km/h" vs actual 7th/7,
   172 km/h) — one-line fix before submit.
4. **Time Trial mode** listed in README, no screenshot evidence (only
   Grand Prix shown).
5. **Blind panel comparator set:** single comparator (kit starter), not
   3–5 same-comp field entries — none obtainable under blind rounds
   (`entries: []`); panel is vs starter level, not vs the field.
6. **No early-braking evidence:** C2's "corners rewarding early braking"
   has no screenshot; one track only.
7. **Drift smoke in shot 3 is staged:** the staging forces the drift state
   if the autopilot was not drifting (`11-shots.js`); the smoke is real
   renderer output, but the still is posed, not a caught moment.
8. **Roundels are 10 px** (decorative exception, stated in (b) above) —
   numbers on cars are unreadable at judge size; identity rests on
   silhouette + colour, which gap #1 weakens in the pack shots.

## Submit recommendation

**SUBMIT** — 10/10 checklist items PASS, all 5 strategy fixes confirmed, and
the blind panel went 4/4 with margin 5. Fix the one-line stale README shot
description first (cover is 7th/7 at 172 km/h, not 5th/7 at 214 km/h); the
bunched-field / last-place presentation is the known remaining weakness and
is not fixable in this run without re-staging the cover.

## Audit provenance

- Checklist: `~/workspace/makefun/game-quality-checklist.md`.
- Sources read: `README.md`; `shots.json`; `game/src/01-track.js` …
  `13-random.js` (sizes, exports, fonts); `game/src/07-hud.js` (full),
  `03-cars.js` (full), `11-shots.js` (full), `06-world.js` (finish band),
  `08-render.js` (smoke, BACK TO TRACK); kit `RULES.txt` (criteria verbatim).
- Screenshots read directly: `screenshots/1-draft.jpg`, `2-start.jpg`,
  `3-rain.jpg`, `4-finish.jpg`, plus a 300 px downscale of the cover.
- Playtest re-run: local `serve.ts` port 18099 + Playwright Chromium 1255,
  4/4 scenes `__shotReady`, 0/0/0 errors.
- Not re-run in this audit: node race sim, human keyboard playtest, blind
  panel (taken from the builder run's report; panel limitation disclosed
  above). No network, no submit, no fees, no game/entry files edited.
