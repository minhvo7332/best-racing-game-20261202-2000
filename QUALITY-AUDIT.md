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
