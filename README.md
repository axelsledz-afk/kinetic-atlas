# KINETIC ATLAS — Interactive EMG Muscle & Commercial-Gym Exercise Studio

An interactive anatomical muscle atlas and commercial-gym exercise studio built with pure HTML5, CSS3, SVG, and modular ES6 JavaScript — zero build tools or external runtime dependencies required.

**Live App (GitHub Pages):** https://axelsledz-afk.github.io/kinetic-atlas/

## Features

- **31 Clickable High-Detail Sub-Muscles (Front & Back)**: Bilaterally symmetrical anatomical SVG silhouettes covering granular splits including Upper/Mid/Lower Traps, Front/Side/Rear Delts, Upper & Mid/Lower Chest, Long/Short Head Biceps, Long/Lateral Head Triceps, Forearm Flexors/Extensors, Upper/Lower Abs, Obliques, Hip Flexors, Lats, Lower Back, Glute Max/Medius, Outer/Center/Inner (VMO) Quads, Adductors, Outer/Inner Hamstrings, Gastrocnemius/Soleus Calves, and Tibialis Anterior.
- **81 Commercial-Gym Exercises with EMG & Hypertrophy Data**: Every sub-muscle surfaces its top 3 barbell, dumbbell, cable, and machine exercises with **Peak EMG (% MVIC)** benchmarks, **Hypertrophy Stimulus (0–100)** scores, target sets/reps/tempo/rest, biomechanics & stretch-tension notes, key form cues, and common mistakes.
- **60fps Articulated Exercise Animations**: Custom procedural biomechanical vector animations for all 81 exercises with dark-steel commercial gym equipment, contraction-synced pulsing active muscles, live phase & EMG telemetry, Play/Pause, scrubbable timeline, and `0.5× / 1× / 1.5×` speed controls.
- **Exercise-to-Body Heatmap**: Selecting or hovering any exercise dynamically illuminates all primary and secondary muscles recruited across both front and back views scaled by `% MVIC`.
- **Workout Builder & Coverage Gap Detector**: Add exercises or load starter Push / Pull / Leg / Full Body templates to see total effective direct & secondary sets mapped onto the body silhouette, identify untrained coverage gaps, and export your session plan.
- **EMG % MVIC vs. Hypertrophy Guide & Zero-Orange Accent Themes**: Built-in sports-science explainer modal plus one-click accent theme switching (**Electric Cyan**, **Bioluminescent Emerald**, **Electric Violet**, and **Plasma Rose**).

## Run Locally

No dependencies or build step needed — serve with any static HTTP server:

```bash
python3 -m http.server 8765
```

Then open http://127.0.0.1:8765/ in your browser.
