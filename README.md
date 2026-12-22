# Kinetic Atlas

An interactive 3D muscle atlas for the gym. Tap a muscle on the body, see which exercises load it most, and watch each exercise move with the working muscles lighting up red.

**Live:** https://axelsledz-afk.github.io/kinetic-atlas/

- **35 muscles, 200 exercises.** Every muscle has a top 3 that opens to a top 10. Small muscles with few real options, such as the calves and neck, have a shorter list.
- **Red means tension.** The redder and brighter a muscle, the more tension on it at that moment of the rep.
- **Watch, turn, zoom.** Play or scrub the rep, turn the figure, or zoom in on the muscle to see it stretch and shorten.
- **Forces and posture, on or off.** Forces show the load, the lever arm and the line of pull. Posture shows numbered cues on the body.
- **Workout builder.** Collect exercises and see on the body which muscles you covered.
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

## How it is built

Plain HTML, CSS and ES modules with [three.js](https://threejs.org).

| Path | What it does |
| --- | --- |
| `js/app.js` | Pages, navigation, controls |
| `js/ui/` | Panels, lists and the tension curve |
| `js/workout.js` | The workout, saved in the browser |
| `js/data/push.js`, `pull.js`, `legs.js`, `core.js` | The exercises: movement, scores, texts |
| `js/data/exercises.js` | Rankings, camera angles, similar exercises |
| `js/data/muscles.js`, `sources.js` | Muscles and studies |
| `js/engine/moves-*.js` | The movements |
| `js/engine/kit.js`, `gym.js` | Benches, racks, cables and machines |
| `js/engine/rig.js` | The skeleton: joints, reach, limits |
| `js/engine/body.js` | The anatomical model and the muscle shading |
| `js/engine/tension.js` | Tension per muscle during the rep |
| `js/engine/stage.js`, `player.js`, `overlay.js` | Camera and light, playback, forces and posture |
| `assets/body-hi.bin`, `body-lo.bin` | The anatomical model, for large screens and for phones |

**Add an exercise:** copy an `X(...)` line in one of the four exercise files, choose a movement from `js/engine/moves-*.js`, and give it scores. It then appears in the rankings, the search and the workout builder.

## Credits

- **Anatomical model:** adapted from [Écorché](https://github.com/Charleeh/ecorche), [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Based on BodyParts3D, © The Database Center for Life Science, CC BY 4.0, and Z-Anatomy by Gauthier Kervyn, CC BY-SA 4.0. The adapted files in `assets/` carry the same CC BY-SA 4.0 licence; see `assets/LICENSE-model.md`.
- **three.js** and **meshoptimizer:** MIT, licences in `vendor/`.
- **Gym equipment:** made for this project, not copied from any brand.

For information only, not medical advice.
