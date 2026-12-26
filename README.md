# Kinetic Atlas

An interactive 3D muscle atlas for the gym. Tap a muscle on the body, see which exercises load it most, and watch each exercise move with the working muscles lighting up red.

**Live:** https://axelsledz-afk.github.io/kinetic-atlas/

- **35 muscles, 436 exercises across 4 training modalities.** Switch cleanly between **Strength** (Crimson Red), **Plyometrics** (Electric Cyan), **Stabilization** (Bio Emerald), and **Isometrics** (Amber Orange) with a single segmented bar—keeping visual calm with one active modality and accent color at a time.
- **Automatic 3D camera & tendon focus modes.** Plyometrics zooms out to show the full kinetic chain, elastic tendon recoil, and upward Ground Reaction Force (GRF) impulse vectors; Isometrics zooms in on the statically loaded muscle & tendon insertion with a calm tension pulse and no distracting motion path; Stabilization co-illuminates synergists and core stabilizers; Strength keeps the classic 3/4 load-path studio.
- **Dynamic 3-KPI cards per modality.** The same compact telemetry strip adapts automatically: Peak EMG / Hypertrophy / Sets × Reps (Strength), Explosive RFD / Contact & SSC / Contacts (Plyometrics), Co-Active / Stability / Control (Stabilization), and Tendon TUT / Joint Angle / Hold Time (Isometrics).
- **Several muscles at once & Workout Maker (with Athletic Mix).** Multi-muscle rankings and the timed Workout Maker automatically filter by modality—or choose **Athletic mix** to sequence Plyometric primers, Strength compounds, and Stabilization/Isometric finishers in one session.
- **Watch, turn, zoom.** Play or scrub the rep, turn the figure, or zoom in on the muscle to see it stretch and shorten.
- **Forces and posture, on or off.** Forces show the load, the lever arm and the line of pull. Posture shows numbered cues on the body.
- **Your own list.** Collect exercises yourself and see on the body which muscles you covered.
- **Works on a phone**, with touch, and keeps working without 3D when a device does not support it.

## Run it

No build step and nothing to install, but the page has to come from a web server; opening `index.html` as a file does not work.

```bash
python3 -m http.server 8765
```

Then open http://127.0.0.1:8765/.

## What the scores mean

The tension score (0–100) compares exercises **for one muscle**. It is an informed ranking, not a measurement. It is based on, in this order:

1. training studies that measured muscle growth,
2. muscle activity (EMG) studies,
3. mechanics: how long the lever is, and where in the movement the muscle is loaded, with extra credit for load in a stretched position.

The studies behind a ranking are listed under each muscle and in `js/data/sources.js`. Differences of a few points are not meaningful: pick what feels good and can be loaded safely.

The tension you see during a rep is calculated live from the posture of the figure and the direction of the load.

The weighted score for several muscles is the average of their tension scores, in which a muscle set to ×2 or ×3 counts double or triple.

## How a workout is made

`js/plan.js` gives every exercise a price in minutes (setting up, the sets, the rest) and a value for the chosen muscles (from the tension scores, with less gain for every extra set). It then looks for the exercises and sets with the most value in the time you have. Its rules:

- heavy exercises for several joints come first, small muscles last,
- every muscle group you chose gets an exercise of its own, as long as the time allows,
- at least a minute of rest, and longer for heavy exercises,
- different movements over repeating the same one,
- it stops at about 11 hard sets per muscle, because more adds little in one session.

The address holds the whole choice, for example `#/plan/60/chest+triceps/back+biceps`, so a workout can be shared as a link.

## How it is built

Plain HTML, CSS and ES modules with [three.js](https://threejs.org).

| Path | What it does |
| --- | --- |
| `js/app.js` | Pages, navigation, controls |
| `js/ui/` | Panels, lists and the tension curve |
| `js/combo.js` | Several muscles at once: the weighted score |
| `js/plan.js` | The workout maker: minutes and muscles in, a workout out |
| `js/workout.js` | The workout, saved in the browser |
| `js/data/push.js`, `pull.js`, `legs.js`, `core.js`, `modal-exercises.js`, `modalities.js` | Strength, Plyometrics, Stabilization & Isometrics exercises, modality themes, KPIs |
| `js/data/exercises.js` | Modality rankings, camera angles, similar exercises |
| `js/data/gear.js` | Equipment filters |
| `js/data/muscles.js`, `sources.js` | Muscles and studies |
| `js/engine/moves-*.js` | The movements (including `moves-modal.js` for jumps, throws, stabilization & precision isometric holds) |
| `js/engine/kit.js`, `gym.js` | Benches, racks, cables and machines |
| `js/engine/rig.js` | The skeleton: joints, reach, limits |
| `js/engine/body.js` | The anatomical model and the muscle shading |
| `js/engine/tension.js` | Tension per muscle during the rep |
| `js/engine/stage.js`, `player.js`, `overlay.js` | Camera and light, playback, forces and posture |
| `assets/body-hi.bin`, `body-lo.bin` | The anatomical model, for large screens and for phones |

**Add an exercise:** copy an `X(...)` line in one of the four exercise files, choose a movement from `js/engine/moves-*.js`, and give it scores. It then appears in the rankings, the search and the workout maker.

**After any change:** raise the number after `v=` everywhere in `index.html`. Browsers then load the new files at once and never mix them with old ones. A new script file also gets its own line in the list there.

## Public JSON API, Local MCP Server & Workout Deep Links

### Public Static JSON API (`api/v1/`)

All 474 exercises, 35 muscles, 5 training modalities, 5 Sport & Goal presets, and biomechanical progressions are published as static JSON files on GitHub Pages under `https://axelsledz-afk.github.io/kinetic-atlas/api/v1/`:

| Endpoint | Contents |
| --- | --- |
| `api/v1/atlas.json` | Complete catalog bundle (metadata, deep-link spec, modalities, muscles, presets, progressions, sources, and all 474 exercises) |
| `api/v1/exercises.json` | All 474 exercises with muscle load scores, primary/synergist roles, modality KPIs, cues, mistakes, progressions, similar exercises, and timer specs |
| `api/v1/muscles.json` | All 35 muscles with Latin names, anatomical groups, `TRAIN` builder keys, and per-modality top rankings |
| `api/v1/modalities.json` | All 5 modalities (`strength`, `plyo`, `stab`, `iso`, `mobility`) with colors, score labels, and KPI labels |
| `api/v1/presets.json` | All 5 Sport & Goal presets, templates, durations, and equipment filters |
| `api/v1/progressions.json` | Direct `easier` / `harder` biomechanical progression map |
| `api/v1/openapi.json` | OpenAPI 3.1.0 specification |

Regenerate all static JSON files after editing `js/data/*` with:

```bash
node scripts/build-api.mjs
```

### Local MCP Server (`mcp/server.mjs`)

`mcp/server.mjs` is a zero-dependency Node.js ES module implementing a Model Context Protocol (MCP) stdio server (JSON-RPC 2.0) directly on top of Kinetic Atlas's data and planner modules:

```json
{
  "mcpServers": {
    "kinetic-atlas": {
      "command": "node",
      "args": ["/absolute/path/to/kinetic-atlas/mcp/server.mjs"]
    }
  }
}
```

- **Resources:** `kinetic-atlas://summary`, `kinetic-atlas://muscles`, `kinetic-atlas://modalities`, `kinetic-atlas://presets`.
- **Tools (10):** `list_muscles`, `list_modalities_and_presets`, `search_exercises`, `get_exercise`, `rank_for_muscle`, `generate_workout`, `create_custom_workout`, `analyze_workout`, `push_workout_to_account`, and `list_account_workouts`.

### Custom Workout Deep Links (`#/import/...`)

External apps and AI assistants can generate 1-click links that load any custom workout directly into **Your workout** (with 3D muscle heatmap, set-completion dots, and Rest/Hold timer):

```text
https://axelsledz-afk.github.io/kinetic-atlas/#/import/<item1>,<item2>,...[?title=<encodedTitle>]
```

- Each item uses `<id>:<sets>`, `<id>:<sets>:<rest>`, or `<id>:<sets>:<rest>:<encodedPart>`.
- `sets`: integer `1–12` (default `3`); `rest`: `0` (exercise default) or `30–600` seconds; `part`: optional URI-encoded section heading (max 80 chars, up to 40 items).
- Example: `#/import/mob-thoracic-open-book:2:45:Warm-Up,barbell-rdl:4:120:Strength,stab-pallof-press:3:0:Finisher?title=Posterior%20Chain`

### Optional Workout Cloud Sync & AI Inbox

Every page of Kinetic Atlas works offline and without an account using browser `localStorage` and `#/import/...` links. If you want cross-device **Saved workouts** and a direct **AI Inbox** for sessions pushed from Antigravity MCP:

1. Open **Your workout** (`#/workout`) and click **Sign in** (Google 1-click or Email Magic Link).
2. Save workouts directly from the workout view or open **Account → Generate AI sync key** to create a personal sync key (`ka_live_...`).
3. Save the key to `~/.gemini/config/kinetic-atlas-sync.json` (`{ "token": "ka_live_..." }`) or set `KINETIC_ATLAS_SYNC_TOKEN` in your MCP server environment.

Once configured, `push_workout_to_account` and `list_account_workouts` sync directly with your account's AI Inbox; without a sync key, `push_workout_to_account` still succeeds gracefully with a 1-click `#/import/...` link.

## Credits

- **Anatomical model:** adapted from [Écorché](https://github.com/Charleeh/ecorche), [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Based on BodyParts3D, © The Database Center for Life Science, CC BY 4.0, and Z-Anatomy by Gauthier Kervyn, CC BY-SA 4.0. The adapted files in `assets/` carry the same CC BY-SA 4.0 licence; see `assets/LICENSE-model.md`.
- **three.js** and **meshoptimizer:** MIT, licences in `vendor/`.
- **Gym equipment:** made for this project, not copied from any brand.

For information only, not medical advice.
