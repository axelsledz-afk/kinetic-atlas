# KINETIC ATLAS 3D — Interactive 3D X-Ray EMG Muscle & Biomechanics Studio

An interactive **3D WebGL (Three.js)** anatomical muscle atlas and commercial-gym exercise studio built with pure HTML5, CSS3, ES6 modules, and custom GLSL shaders — zero build step required.

**Live App (GitHub Pages):** https://axelsledz-afk.github.io/kinetic-atlas/

## Features

- **Real Open-Source Medical 3D Male X-Ray Anatomy (Left Stage)**:
  - Translucent **GLSL Fresnel X-Ray Glass Skin** + **28-bone internal 3D skeleton** + **177 separated medical-grade 3D skeletal muscles** glowing from the inside!
  - Full 360° damped orbit + **silky inertial exponential zoom** (trackpad/wheel/pinch + `− / + / ⟲` controls), `Front / 3/4 / Back / ↻` presets, `Glass` & `Bones` layer toggles, clickable bilateral picking across 31 sub-muscle splits, plus an instant **`3D` / `2D`** toggle.
- **Cinematic 3D Exercise Video Player (Right Stage — All 81 Gym Exercises)**:
  - Real rigged **CC0 MakeHuman/MPFB athletic male 3D model** (`base_body.glb` + athletic compression briefs + training shoes) with **custom GLSL bind-pose subsurface muscle-activation & fiber-tension shaders** that glow vividly in sync with real-time `% MVIC × contraction` (including unilateral working-side focus).
  - Real 3D commercial gym equipment (barbells with plates, hex dumbbells, leather benches, cable towers with taut cables, 45° Hack Squat & Leg Press sleds, Leg Curl/Extension rollers, Dip Bars, Pull-Up Rack).
  - **3D Strength-Path & Force Vectors** (`Vectors` toggle): glowing 3D trajectory ribbon (`TubeGeometry`), kinetic pulse orb, active **Drive Force Vector**, and external **Load Resistance Vector** (gravity / cable / sled rail).
  - Live 360° drag-to-orbit camera (`3/4 Cinema / Side / Front / Orbit`), `X-Ray` toggle, Play/Pause, phase scrubber, and `0.5× / 1× / 1.5×` playback speed.
- **81 Commercial-Gym Exercises, EMG % MVIC & Hypertrophy Data**: Top 3 ranked gym exercises per sub-muscle with EMG % MVIC, Hypertrophy Stimulus (0–100), target rep ranges/tempo/rest, biomechanics notes, key form cues, and common mistakes.
- **Workout Builder & Coverage Gap Detector**: Build sessions or load Push / Pull / Leg / Full Body templates to see whole-body 3D effective-set coverage and 1-click gap fixes.
- **Zero-Orange Accent Switcher**: Electric Cyan (default), Bioluminescent Emerald, Electric Violet, and Plasma Rose synced across all 3D lights, glowing muscles, force vectors, and UI.

## 3D Anatomy Attribution

- **Anatomy:** BodyParts3D © The Database Center for Life Science (DBCLS), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
- **Male X-Ray Skin & Skeleton GLB:** Adapted from [MervinR07/open-anatomy-3d](https://github.com/MervinR07/open-anatomy-3d) (CC BY 4.0).
- **177 Individual Skeletal Muscle Meshes GLB:** [organui/muscles-3d](https://github.com/organui/muscles-3d) (BodyParts3D).
- **Rigged Muscular 3D Male Athlete GLBs:** MakeHuman / MPFB athletic character assets (`base_body.glb`, `clothing_briefs.glb`, `clothing_shoes.glb`) via [kblood/CharacterCreator](https://github.com/kblood/CharacterCreator) ([CC0 1.0 Public Domain](https://creativecommons.org/publicdomain/zero/1.0/)).

## Run Locally

```bash
python3 -m http.server 8765
```

Then open http://127.0.0.1:8765/ in your browser.
