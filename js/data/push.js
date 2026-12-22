/** Chest, shoulders and triceps. Fields: id, name, equipment, movement pattern + arguments, helpers (muscle:score), dose, why, cues (body part|text), mistakes. */
export default (X) => {
  // --- chest ---
  X('barbell-bench-press', 'Barbell Bench Press', 'Barbell', 'press', {}, 'front-delts:68 triceps-lateral:66 upper-chest:62 triceps-long:40 serratus:36 biceps-short:12', '3–4 × 5–10', '2–3 min',
    'Heavy, stable and easy to progress. It still sets the standard for chest activation.',
    ['shoulders|Pull your shoulder blades back and down, into the bench.', 'elbows|Keep your elbows about 45–70° from your sides.', 'wrists|Stack your wrists over your elbows.', 'feet|Plant both feet and keep your hips on the bench.'],
    ['Bouncing the bar off your chest.', 'Flaring your elbows straight out to the side.']);
  X('flat-db-bench-press', 'Dumbbell Bench Press', 'Dumbbells', 'press', { impl: 'db', w: 0.36, touch: [1.28, 0.13] }, 'front-delts:64 triceps-lateral:54 upper-chest:62 triceps-long:32 serratus:34 biceps-short:18', '3–4 × 6–12', '2–3 min',
    'A deeper stretch than the barbell, and each side has to do its own work.',
    ['shoulders|Shoulder blades back and down before the first rep.', 'elbows|Lower until your elbows are just below the bench.', 'wrists|Keep each dumbbell over its elbow.', 'feet|Feet flat, hips down.'],
    ['Clanging the dumbbells together and resting at the top.', 'Going so heavy that you lose the bottom of the movement.']);
  X('smith-bench-press', 'Smith Machine Bench Press', 'Smith machine', 'press', { impl: 'smith' }, 'mid-lower-chest:91 front-delts:64 triceps-lateral:64 upper-chest:60 triceps-long:38 serratus:32', '3–4 × 6–12', '2 min',
    'The flat bench press without balancing: hard sets are safe, even without a spotter.',
    ['chest|Place the bench so the bar lands on your mid-chest.', 'shoulders|Shoulder blades back and down.', 'elbows|Elbows under the bar, about 45–70° from your sides.'],
    ['Bench in the wrong place, so the bar lands on your neck.', 'Forgetting to set the safety stops.']);
  X('incline-barbell-press', 'Incline Barbell Press', 'Barbell', 'press', { th: 30 }, 'mid-lower-chest:72 front-delts:76 triceps-lateral:62 triceps-long:36 serratus:40', '3–4 × 6–10', '2–3 min',
    'A 30° bench gives the highest upper-chest activation of all bench angles tested.',
    ['chest|Set the bench to about 30°, not steeper.', 'shoulders|Shoulder blades tucked into the bench.', 'elbows|Bring the bar to your upper chest, elbows slightly tucked.', 'feet|Feet flat for a stable base.'],
    ['Setting the bench at 45° or more: your shoulders take over.', 'Letting the bar drift towards your belly.']);
  X('incline-db-press', 'Incline Dumbbell Press', 'Dumbbells', 'press', { th: 30, impl: 'db', w: 0.34, touch: [1.38, 0.10] }, 'mid-lower-chest:70 front-delts:75 triceps-lateral:50 triceps-long:30 serratus:40 biceps-short:18', '3–4 × 8–12', '2–3 min',
    'The upper-chest angle of the incline press with a longer stretch at the bottom.',
    ['chest|Bench at about 30°.', 'elbows|Lower the dumbbells beside your upper chest.', 'wrists|Press up and slightly inwards, wrists over elbows.', 'shoulders|Keep your shoulders down, away from your ears.'],
    ['Turning it into a shoulder press with a steep bench.', 'Cutting the stretch short.']);
  X('smith-incline-press', 'Smith Machine Incline Press', 'Smith machine', 'press', { th: 30, impl: 'smith' }, 'mid-lower-chest:70 front-delts:72 triceps-lateral:58 triceps-long:34 serratus:34', '3–4 × 6–12', '2 min',
    'The fixed bar path takes balance out of the lift, so you can push the upper chest close to failure.',
    ['chest|Place the bench so the bar lands on your upper chest.', 'elbows|Elbows under the bar at the bottom.', 'shoulders|Shoulder blades pinned to the bench.'],
    ['Bench too far forward, so the bar lands on your neck.', 'Half reps with too much weight.']);
  X('decline-bench-press', 'Decline Bench Press', 'Barbell', 'press', { th: -15, touch: [1.20, 0.165] }, 'front-delts:50 triceps-lateral:64 upper-chest:42 triceps-long:40 serratus:28', '3 × 6–10', '2–3 min',
    'The slight decline favours the lower chest and is often easier on the shoulders.',
    ['feet|Hook your legs firmly before you unrack.', 'elbows|Bring the bar to your lower chest.', 'shoulders|Keep your shoulder blades together.'],
    ['Choosing a steep decline: 15° is enough.', 'Unracking without a spotter or safeties.']);
  X('machine-chest-press', 'Chest Press Machine', 'Machine', 'pressMachine', {}, 'front-delts:60 triceps-lateral:60 upper-chest:58 triceps-long:36 serratus:32', '3–4 × 8–12', '2 min',
    'Stable from the first rep to the last. Machines build as much muscle as free weights.',
    ['chest|Set the seat so the handles are at mid-chest.', 'shoulders|Keep your back and shoulders on the pad.', 'elbows|Let your elbows travel behind your torso, then press.'],
    ['Seat too low, so you press with your shoulders.', 'Letting the stack slam between reps.']);
  X('machine-incline-press', 'Incline Press Machine', 'Machine', 'pressMachine', { dir: 'incline' }, 'mid-lower-chest:66 front-delts:72 triceps-lateral:56 triceps-long:32 serratus:36', '3–4 × 8–12', '2 min',
    'The incline angle with full support: ideal for hard sets for the upper chest.',
    ['chest|Handles start level with your upper chest.', 'shoulders|Shoulders down and back against the pad.', 'elbows|Press up and forward without locking hard.'],
    ['Shrugging your shoulders while pressing.', 'Lifting your lower back far off the pad.']);
  X('weighted-chest-dip', 'Chest Dip', 'Dip bars', 'dip', { lean: [16, 36], elbow: [0.6, 0.3, -1] }, 'front-delts:62 triceps-lateral:74 triceps-long:52 upper-chest:36 serratus:30', '3 × 6–12', '2–3 min',
    'A big loaded stretch for the lower chest. Add weight once bodyweight gets easy.',
    ['chest|Lean your chest forward the whole time.', 'elbows|Let your elbows flare slightly and lower until your upper arms are level.', 'shoulders|Keep your shoulders down, not up by your ears.'],
    ['Staying upright: that shifts the work to your triceps.', 'Dropping into the bottom without control.']);
  X('assisted-dip', 'Assisted Dip', 'Machine', 'dip', { assist: true, belt: false, w: 0.29, lean: [6, 20], elbow: [0.4, 0.3, -1] }, 'mid-lower-chest:82 triceps-lateral:84 front-delts:58 triceps-long:56 upper-chest:32 serratus:28', '3–4 × 8–12', '2 min',
    'The pad lifts part of your weight, so you can train the full dip from day one.',
    ['knees|Kneel on the pad and let it carry you.', 'chest|Lean forward for more chest, stay upright for more triceps.', 'elbows|Lower until your upper arms are level.', 'shoulders|Keep your shoulders down.'],
    ['Using so much help that it gets easy.', 'Bouncing at the bottom.']);
  X('pec-deck', 'Pec Deck', 'Machine', 'pecDeck', {}, 'upper-chest:66 front-delts:46 biceps-short:22 serratus:24', '3–4 × 10–15', '90 s',
    'Constant tension on the chest without tiring your triceps. Activation is close to the bench press.',
    ['shoulders|Shoulder blades against the pad, chest up.', 'elbows|Keep a soft, fixed bend in your elbows.', 'hands|Bring the handles together with your chest, not your hands.'],
    ['Letting your shoulders roll forward at the end.', 'Opening further than your shoulders allow comfortably.']);
  X('seated-cable-fly', 'Seated Cable Fly', 'Cables', 'arc', { body: 'upright', th: 76, s: [1, -0.32, -0.20], e: [0.10, -0.42, 1], axis: [[0, 1, 0]], flex: [30, 16], load: 'cable', pulley: [1.1, 1.0, -0.42] }, 'upper-chest:60 front-delts:44 biceps-short:22 serratus:24', '3–4 × 10–15', '90 s',
    'The bench keeps you still, so the chest is loaded evenly from full stretch to squeeze.',
    ['chest|Sit tall with your back on the pad.', 'elbows|Hug a big barrel: the elbow angle stays the same.', 'hands|Stop when your hands meet in front of your chest.'],
    ['Pressing the handles instead of sweeping them.', 'Letting the cables pull your shoulders forward.']);
  X('cable-crossover', 'Cable Crossover', 'Cables', 'arc', { s: [1, -0.35, -0.28], e: [0.10, -0.42, 1], axis: [[0, 1, 0]], flex: [30, 16], load: 'cable', pulley: [1.1, 1.62, -0.12], body: 'split', lean: 14 }, 'upper-chest:44 front-delts:44 biceps-short:20 serratus:28 upper-abs:20', '3–4 × 10–15', '90 s',
    'High pulleys line the cable up with the lower chest fibres and keep the tension on.',
    ['feet|Split stance and lean forward slightly.', 'elbows|Soft elbows that stay fixed.', 'hands|Sweep down and in until your hands meet at hip height.'],
    ['Swinging your torso to move the weight.', 'Bending and straightening your arms like a press.']);
  X('low-to-high-cable-fly', 'Low-to-High Cable Fly', 'Cables', 'arc', { s: [0.8, -1, -0.25], e: [0.02, 0.18, 1], axis: [[0, 1, -0.4], [0, 1, 0]], flex: [22, 16], load: 'cable', pulley: [1.1, 0.25, -0.12], body: 'split', lean: 4 }, 'mid-lower-chest:52 front-delts:60 biceps-short:24 serratus:34', '3 × 12–15', '90 s',
    'The upward path follows the fibres of the upper chest.',
    ['chest|Keep your chest up and ribs down.', 'elbows|Soft, fixed elbows.', 'hands|Sweep up and in, to about eye level.'],
    ['Shrugging: keep your shoulders low.', 'Leaning back to lift the cables.']);
  X('db-fly', 'Dumbbell Fly', 'Dumbbells', 'arc', { body: 'supine', s: [1, -0.10, -0.16], e: [0.12, 0.02, 1], axis: [[0, 1, 0]], flex: [34, 16], knob: 0.062 }, 'upper-chest:54 front-delts:46 biceps-short:30 serratus:22', '3 × 10–15', '90 s',
    'All of the load is in the stretched position. Go light and controlled.',
    ['elbows|Keep a constant bend in your elbows.', 'hands|Lower until you feel the stretch, not beyond bench level.', 'shoulders|Shoulder blades stay together.'],
    ['Straight arms with heavy dumbbells.', 'Stopping halfway down: the bottom is where it works.']);
  X('incline-db-fly', 'Incline Dumbbell Fly', 'Dumbbells', 'arc', { body: 'supine', th: 30, s: [1, -0.10, -0.16], e: [0.12, 0.10, 1], axis: [[0, 1, 0]], flex: [34, 16], knob: 0.06 }, 'mid-lower-chest:56 front-delts:54 biceps-short:30 serratus:26', '3 × 10–15', '90 s',
    'A deep stretch aimed at the upper chest.',
    ['chest|Bench at about 30°.', 'elbows|Same elbow bend from start to finish.', 'hands|Open slowly, close over your upper chest.'],
    ['Going too heavy and turning it into a press.', 'Dropping quickly into the stretch.']);
  X('push-up', 'Push-Up', 'Bodyweight', 'pushup', {}, 'front-delts:58 triceps-lateral:60 upper-chest:48 triceps-long:32 serratus:72 upper-abs:30', '3 × 8–20', '90 s',
    'No equipment needed, and your shoulder blades can move freely.',
    ['core|One straight line from head to heels.', 'elbows|Elbows about 45° from your body.', 'chest|Lower until your chest almost touches the floor.', 'shoulders|Push the floor away at the top.'],
    ['Letting your hips sag.', 'Half reps.']);
  X('deficit-push-up', 'Deficit Push-Up', 'Push-up handles', 'pushup', { handY: 0.13, low: 0.09, w: 0.29 }, 'front-delts:60 triceps-lateral:58 upper-chest:50 triceps-long:32 serratus:70 upper-abs:30', '3 × 8–15', '2 min',
    'Raised hands add several centimetres of loaded stretch to the push-up.',
    ['chest|Sink your chest between the handles.', 'core|Stay as stiff as a plank.', 'elbows|Elbows back at roughly 45°.'],
    ['Letting your shoulders collapse at the bottom.', 'Hips dropping before your chest.']);
  X('decline-push-up', 'Feet-Elevated Push-Up', 'Bench', 'pushup', { feetY: 0.42, low: 0.19 }, 'mid-lower-chest:64 front-delts:68 triceps-lateral:58 triceps-long:32 serratus:74 upper-abs:32', '3 × 8–15', '2 min',
    'Raising your feet shifts the push-up towards the upper chest.',
    ['feet|Feet on a bench, body in one line.', 'elbows|Elbows at about 45°.', 'chest|Bring your upper chest towards the floor.'],
    ['Arching your lower back.', 'Looking up and straining your neck.']);
  X('incline-push-up', 'Incline Push-Up', 'Bench', 'pushup', { handY: 0.42, desk: true }, 'mid-lower-chest:66 front-delts:48 triceps-lateral:50 upper-chest:40 triceps-long:28 serratus:62 upper-abs:24', '3 × 10–20', '90 s',
    'With your hands on a bench you push about half of your body weight instead of two thirds.',
    ['hands|Hands on the edge, just wider than your shoulders.', 'core|One straight line from head to heels.', 'chest|Bring your chest to the edge of the bench.'],
    ['Hips sagging or sticking up.', 'Choosing a bench so high that it gets easy.']);
  X('knee-push-up', 'Knee Push-Up', 'Bodyweight', 'pushup', { knees: true }, 'mid-lower-chest:65 front-delts:48 triceps-lateral:50 upper-chest:40 triceps-long:28 serratus:60', '3 × 10–20', '90 s',
    'Your arms carry about half of your body weight: a good step towards your first full push-up.',
    ['knees|Knees on something soft.', 'hips|One straight line from knees to head.', 'elbows|Elbows about 45° from your body.', 'chest|Chest almost to the floor.'],
    ['Bending at the hips.', 'Half reps.']);
  X('close-grip-bench', 'Close-Grip Bench Press', 'Barbell', 'press', { w: 0.21, touch: [1.22, 0.17], elbow: [0.18, -1, -0.35] }, 'mid-lower-chest:66 front-delts:64 upper-chest:64 triceps-long:58 serratus:30', '3–4 × 6–10', '2–3 min',
    'The heaviest load you can put on your triceps.',
    ['hands|Hands about shoulder-width, not closer.', 'elbows|Elbows tucked close to your sides.', 'wrists|Wrists straight, over the elbows.'],
    ['Gripping so narrow that your wrists bend.', 'Stopping before your arms are straight.']);
  X('push-up-plus', 'Push-Up Plus', 'Bodyweight', 'pushupPlus', {}, 'mid-lower-chest:34 front-delts:36 triceps-lateral:34 upper-abs:28', '3 × 12–20', '60 s',
    'Only your shoulder blades move, which is exactly the job of the serratus.',
    ['elbows|Arms stay straight.', 'upperback|Let your chest sink between your shoulder blades.', 'shoulders|Then push the floor away as far as you can.'],
    ['Bending your elbows.', 'Rushing: hold the top for a second.']);

  // --- shoulders ---
  X('seated-db-ohp', 'Seated Dumbbell Shoulder Press', 'Dumbbells', 'press', { th: 80, impl: 'db', w: 0.33, touch: [1.50, 0.05], start: 1 }, 'side-delts:68 triceps-lateral:60 upper-traps:50 serratus:78 triceps-long:36 upper-chest:34 lower-traps:40', '3–4 × 6–12', '2–3 min',
    'Heavy, with a long range of motion and back support. The front delt is the prime mover.',
    ['core|Back against the pad, ribs down.', 'elbows|Elbows slightly in front of your body.', 'wrists|Forearms vertical at the bottom.', 'hands|Press up and slightly together.'],
    ['Arching your back into an incline press.', 'Stopping at ear height.']);
  X('machine-shoulder-press', 'Shoulder Press Machine', 'Machine', 'pressMachine', { dir: 'shoulder', w: 0.34 }, 'side-delts:66 triceps-lateral:60 upper-traps:46 serratus:70 triceps-long:36 upper-chest:32', '3–4 × 8–12', '2 min',
    'No balancing, so you can train the front delts close to failure safely.',
    ['shoulders|Set the seat so the handles start at shoulder height.', 'core|Keep your lower back on the pad.', 'elbows|Press until your arms are almost straight.'],
    ['Seat too low, which cuts the range of motion.', 'Shrugging as you press.']);
  X('smith-shoulder-press', 'Smith Machine Shoulder Press', 'Smith machine', 'press', { th: 76, impl: 'smith', w: 0.33, touch: [1.46, 0.135], start: 1, elbow: [0.5, -1, 0.3] }, 'side-delts:60 triceps-lateral:62 upper-traps:48 serratus:68 triceps-long:36 upper-chest:40', '3–4 × 6–12', '2 min',
    'A stable, heavy press with a fixed path just in front of your face.',
    ['head|Bar travels just in front of your face.', 'elbows|Elbows under the bar.', 'core|Back on the pad, ribs down.'],
    ['Pressing behind your neck.', 'Bench too upright or too far back.']);
  X('standing-barbell-ohp', 'Standing Barbell Press', 'Barbell', 'ohp', {}, 'side-delts:62 triceps-lateral:64 upper-traps:60 serratus:80 triceps-long:38 upper-abs:34 lower-back:36 upper-chest:36 lower-traps:60 glute-max:22', '3–4 × 5–8', '2–3 min',
    'Your whole body has to stay tight while the shoulders press.',
    ['core|Squeeze your glutes and brace your abs.', 'elbows|Elbows slightly in front of the bar.', 'head|Move your head back, then through once the bar passes.', 'feet|Feet hip-width.'],
    ['Leaning back to turn it into an incline press.', 'Pressing the bar around your face in an arc.']);
  X('standing-db-press', 'Standing Dumbbell Press', 'Dumbbells', 'ohp', { impl: 'db' }, 'front-delts:94 side-delts:74 triceps-lateral:56 triceps-long:34 upper-traps:56 serratus:78 upper-abs:36 lower-back:34 upper-chest:34 lower-traps:54', '3–4 × 6–10', '2–3 min',
    'Highest delt activation of four shoulder presses tested, even with a lighter weight.',
    ['core|Squeeze your glutes and brace your abs.', 'elbows|Elbows slightly in front of your body.', 'wrists|Wrists straight above your elbows.', 'hands|Press up and slightly together.'],
    ['Leaning back.', 'Helping with your legs.']);
  X('push-press', 'Push Press', 'Barbell', 'ohp', { push: 0.09 }, 'side-delts:58 triceps-lateral:66 upper-traps:62 serratus:72 triceps-long:38 quads-outer:40 glute-max:34 calves-gastroc:30 lower-traps:54', '3–5 × 3–6', '3 min',
    'A short leg drive lets you overload the lockout and lower a heavier weight slowly.',
    ['knees|Dip a few centimetres, straight down.', 'feet|Drive through your whole foot.', 'elbows|Finish with straight arms, bar over mid-foot.'],
    ['Dipping forward onto your toes.', 'Dropping the bar instead of lowering it.']);
  X('arnold-press', 'Arnold Press', 'Dumbbells', 'press', { th: 80, impl: 'db', w: 0.20, touch: [1.46, 0.235], start: 1, twist: 1, elbow: [0.25, -1, 0.7] }, 'side-delts:65 triceps-lateral:56 upper-traps:46 serratus:75 triceps-long:32 upper-chest:40', '3 × 8–12', '2 min',
    'The rotation starts with the elbows in front, which stretches the front delt further.',
    ['hands|Start with your palms facing you.', 'elbows|Open your elbows as you press.', 'core|Keep your ribs down.'],
    ['Rushing the rotation.', 'Using momentum from your legs.']);
  X('handstand-push-up', 'Handstand Push-Up', 'Bodyweight', 'handstand', {}, 'side-delts:60 triceps-lateral:68 upper-traps:62 serratus:82 triceps-long:36 upper-chest:38 lower-traps:62 upper-abs:28', '3 × 3–10', '2–3 min',
    'Your full bodyweight on the shoulders. Advanced: build up with pike push-ups.',
    ['core|Stay tight, heels light on the wall.', 'elbows|Elbows at about 45°, not straight out to the side.', 'head|Lower with control until your head touches the pad.'],
    ['Overarching your back.', 'Dropping onto your head.']);
  X('landmine-press', 'Landmine Press', 'Landmine', 'landmine', {}, 'front-delts:74 upper-chest:70 triceps-lateral:52 obliques:44 mid-lower-chest:40 triceps-long:28', '3 × 8–12 / side', '90 s',
    'A shoulder-friendly angle where the shoulder blade can glide all the way up.',
    ['shoulders|Reach forward at the top: let your shoulder blade move.', 'elbows|Start with your elbow close to your ribs.', 'core|Do not let your torso twist.', 'feet|Split stance for balance.'],
    ['Leaning back as you press.', 'Pinning your shoulder blade down.']);
  X('cable-front-raise', 'Cable Front Raise', 'Cable', 'arc', { s: [0.05, -1, -0.02], e: [0.05, 0.05, 1], axis: [[-1, 0, 0]], flex: [8, 8], load: 'bar', pulley: [0, 0.24, -0.75] }, 'side-delts:36 upper-chest:46 upper-traps:34 serratus:52', '3 × 12–15', '60 s',
    'The cable keeps pulling at the bottom, where a dumbbell gives almost no resistance.',
    ['elbows|Arms almost straight.', 'hands|Raise to eye level, no higher.', 'core|Stand still, ribs down.'],
    ['Swinging your body.', 'Shrugging at the top.']);
  X('db-front-raise', 'Dumbbell Front Raise', 'Dumbbells', 'arc', { s: [0.10, -1, 0.10], e: [0.06, 0.05, 1], axis: [[-1, 0, 0.25], [-1, 0, 0]], flex: [10, 8], knob: 0.05, w0: 0.06 }, 'side-delts:36 upper-chest:44 upper-traps:34 serratus:50', '3 × 12–15', '60 s',
    'Simple isolation. Most people already get plenty of front-delt work from pressing.',
    ['elbows|Soft elbows, arms long.', 'hands|Lift to shoulder height.', 'core|No swinging.'],
    ['Using momentum.', 'Doing too much on top of all your presses.']);
  X('cable-lateral-raise', 'Cable Lateral Raise', 'Cable', 'arc', { s: [-0.12, -1, -0.16], e: [1, 0, 0.18], axis: [[0, 0, 1], [-0.28, 0, 1]], gird1: { el: 4 }, load: 'cable', one: true, pulley: [-0.85, 0.72, -0.16] }, 'upper-traps:46 front-delts:38 rear-delts:30 serratus:36', '3–4 × 12–20 / side', '60 s',
    'With the pulley at hand height the side delt is loaded from the very first centimetre.',
    ['hands|Pulley at about wrist height.', 'elbows|Lead with your elbow, arm slightly in front of you.', 'shoulders|Keep your shoulder down.'],
    ['Shrugging the weight up.', 'Turning your body towards the cable.']);
  X('db-lateral-raise', 'Dumbbell Lateral Raise', 'Dumbbells', 'arc', { s: [0.2, -1, 0.05], e: [1, 0.03, 0.28], axis: [[0, 0, 1], [-0.28, 0, 1]], gird1: { el: 4 } }, 'upper-traps:62 front-delts:36 rear-delts:30 serratus:36', '3–4 × 12–20', '60 s',
    'Builds the side delts as well as cables do in a direct eight-week comparison.',
    ['elbows|Lead with your elbows, slightly bent.', 'hands|Raise a little in front of your body, up to shoulder height.', 'shoulders|Think wide, not up.'],
    ['Swinging your hips.', 'Lifting far above shoulder height with your traps.']);
  X('leaning-lateral-raise', 'Leaning Lateral Raise', 'Dumbbell', 'leanRaise', {}, 'upper-traps:48 front-delts:34 rear-delts:28 serratus:34', '3 × 12–15 / side', '60 s',
    'The lean gives your side delt a longer working range, with the most load near the top.',
    ['hands|Hold a post and lean away.', 'elbows|Raise your elbow in line with your shoulders.', 'shoulders|Lower slowly past your side.'],
    ['Bending your waist instead of leaning your whole body.', 'Dropping the weight on the way down.']);
  X('machine-lateral-raise', 'Lateral Raise Machine', 'Machine', 'lateralMachine', {}, 'upper-traps:46 front-delts:30 rear-delts:28 serratus:34', '3–4 × 12–20', '60–90 s',
    'The pads load your elbows directly, with even resistance all the way.',
    ['shoulders|Line your shoulders up with the pivot.', 'elbows|Push out with your elbows, not your hands.', 'core|Sit tall against the pad.'],
    ['Seat height wrong, so the pads slide.', 'Shrugging at the top.']);
  X('cable-upright-row', 'Wide-Grip Cable Upright Row', 'Cable', 'uprightRow', { w: 0.34 }, 'front-delts:44 rear-delts:36 biceps-long:30 brachialis:40 forearms:30 mid-traps:40', '3 × 10–15', '90 s',
    'Trains the side delts and upper traps together. The wide grip keeps it comfortable.',
    ['hands|Grip wider than your shoulders.', 'elbows|Lift your elbows out, up to shoulder height.', 'core|Stand tall, no swinging.'],
    ['Narrow grip with your hands at your chin.', 'Pulling higher than your shoulders.']);

  // --- triceps ---
  X('overhead-cable-ext', 'Overhead Cable Extension', 'Cable', 'triceps', { load: 'rope', roll: 90, pulley: [0, 1.0, -0.85], body: 'split', lean: 24, u: [[0.05, 0.92, 0.42], [0.05, 0.92, 0.5]], flex: [118, 8] }, 'upper-abs:20 serratus:22 forearms:24', '3–4 × 10–15', '90 s',
    'Grew the triceps about 40% more than the same work with the arms down.',
    ['elbows|Elbows beside your head, pointing forward.', 'hands|Let the rope pull your hands far behind your head.', 'core|Lean forward and keep your ribs down.'],
    ['Letting your elbows drift forward and back.', 'Arching your lower back.']);
  X('seated-db-overhead-ext', 'Dumbbell Overhead Extension', 'Dumbbell', 'dbOverheadExt', {}, 'triceps-lateral:78 forearms:22 upper-abs:18', '3 × 10–15', '90 s',
    'The same stretched position for the long head, with one dumbbell.',
    ['elbows|Elbows up and close to your head.', 'hands|Lower behind your head until your elbows are fully bent.', 'core|Back against the pad.'],
    ['Flaring your elbows wide.', 'Moving your upper arms.']);
  X('incline-skull-crusher', 'Incline Skull Crusher', 'EZ-bar', 'triceps', { load: 'ez', body: 'supine', th: 30, u: [[0.02, 0.94, -0.34], [0.02, 0.94, -0.34]], flex: [116, 4] }, 'triceps-lateral:82 forearms:26', '3–4 × 8–12', '2 min',
    'The incline puts your arms further overhead, which stretches the long head more.',
    ['elbows|Point your elbows slightly back and keep them still.', 'hands|Lower the bar behind your head.', 'wrists|Wrists straight.'],
    ['Lowering to your forehead with moving elbows.', 'Elbows drifting wide.']);
  X('skull-crusher', 'Skull Crusher', 'EZ-bar', 'triceps', { load: 'ez', body: 'supine', th: 0, u: [[0.02, 0.97, -0.24], [0.02, 0.97, -0.24]], flex: [112, 4] }, 'forearms:26', '3–4 × 8–12', '2 min',
    'Heavy isolation for all three heads.',
    ['elbows|Upper arms tilted slightly back, fixed.', 'hands|Lower just behind the top of your head.', 'wrists|Keep your wrists straight.'],
    ['Letting your elbows spread.', 'Turning it into a press.']);
  X('cable-triceps-pushdown', 'Bar Pushdown', 'Cable', 'triceps', { load: 'cbar', pulley: [0, 2.02, 0.62], u: [[0.06, -1, 0.10], [0.06, -1, 0.02]], flex: [112, 4], lean: 8 }, 'forearms:28 upper-abs:18', '3–4 × 10–15', '60–90 s',
    'Easy to set up and easy to push hard. Strong for the lateral head.',
    ['elbows|Pin your elbows to your sides.', 'hands|Push down until your arms are straight.', 'shoulders|Shoulders down, slight forward lean.'],
    ['Elbows travelling forward and up.', 'Leaning your bodyweight on the bar.']);
  X('rope-pushdown', 'Rope Pushdown', 'Cable', 'triceps', { load: 'rope', roll: 90, pulley: [0, 2.02, 0.62], u: [[0.08, -1, 0.10], [0.08, -1, 0.0]], flex: [112, 5], lean: 10 }, 'forearms:26 upper-abs:18', '3 × 12–15', '60–90 s',
    'A neutral grip and free ends let you finish the extension fully.',
    ['elbows|Elbows still, close to your ribs.', 'hands|Spread the rope at the bottom.', 'core|Stay tall, slight lean.'],
    ['Using your shoulders to push down.', 'Letting the rope yank your elbows up.']);
  X('triceps-kickback', 'Triceps Kickback', 'Dumbbells', 'triceps', { body: 'hinge', lean: 66, u: [[0.06, -0.34, -1], [0.06, -0.30, -1]], flex: [92, 6], roll: 90, knob: 0.048 }, 'rear-delts:36 lower-back:34 forearms:20', '3 × 12–15', '60 s',
    'High activation with light weight, hardest when the triceps is fully shortened.',
    ['core|Hinge until your back is almost flat.', 'elbows|Upper arms beside your torso, elbows high.', 'hands|Straighten fully and hold a second.'],
    ['Swinging the dumbbells.', 'Dropping your elbows.']);
  X('weighted-triceps-dip', 'Triceps Dip', 'Dip bars', 'dip', { lean: [2, 12], deep: 0.29, elbow: [0.1, 0.3, -1] }, 'mid-lower-chest:66 front-delts:62 serratus:26', '3–4 × 6–12', '2–3 min',
    'Staying upright moves the load from your chest to your triceps.',
    ['chest|Stay upright, eyes forward.', 'elbows|Elbows straight back, close to your body.', 'shoulders|Stop when your upper arms are level.'],
    ['Leaning forward.', 'Sinking too deep and rolling your shoulders.']);
  X('dip-machine', 'Seated Dip Machine', 'Machine', 'dipMachine', {}, 'triceps-lateral:87 triceps-long:62 mid-lower-chest:70 front-delts:56 serratus:22', '3–4 × 8–12', '90 s',
    'The dip movement with a weight you can choose, sitting down.',
    ['hips|Sit back, hips and back against the pad.', 'elbows|Elbows back, close to your body.', 'shoulders|Keep your shoulders down while you press.', 'hands|Press until your arms are straight.'],
    ['So heavy that you lift off the seat.', 'Shoulders rolling forward at the top.']);
  X('diamond-push-up', 'Diamond Push-Up', 'Bodyweight', 'pushup', { diamond: true, w: 0.055, elbow: [0.7, 0.4, -1], low: 0.19 }, 'mid-lower-chest:62 front-delts:60 upper-chest:46 serratus:50 upper-abs:30', '3 × 8–15', '90 s',
    'Came out on top for triceps activation in a comparison of eight exercises.',
    ['hands|Thumbs and index fingers touch under your chest.', 'elbows|Elbows brush past your ribs.', 'core|Body in one line.'],
    ['Flaring your elbows.', 'Hands under your face instead of your chest.']);
  X('bench-dip', 'Bench Dip', 'Bench', 'benchDip', {}, 'front-delts:56 mid-lower-chest:44 triceps-long:56', '3 × 10–20', '60–90 s',
    'A simple start if parallel dips are still too hard.',
    ['shoulders|Keep your hips close to the bench.', 'elbows|Elbows straight back, bend to about 90°.', 'feet|Move your feet closer to make it easier.'],
    ['Going so deep that your shoulders roll forward.', 'Drifting away from the bench.']);
  X('machine-triceps-ext', 'Triceps Extension Machine', 'Machine', 'tricepsMachine', {}, 'forearms:20', '3 × 10–15', '60–90 s',
    'Your upper arms are supported, so only the triceps can do the work.',
    ['elbows|Line your elbows up with the pivot.', 'shoulders|Keep your upper arms on the pad.', 'hands|Extend fully, return slowly.'],
    ['Lifting your elbows off the pad.', 'Bouncing out of the bottom.']);

  // --- rotator cuff ---
  X('side-lying-external-rotation', 'Side-Lying External Rotation', 'Dumbbell', 'cuffLying', {}, 'rear-delts:40', '3 × 12–20 / side', '60 s',
    'The highest infraspinatus and teres minor activation of the common cuff exercises.',
    ['elbows|Elbow on your side, bent to 90°.', 'hands|Rotate your forearm up without moving your elbow.', 'shoulders|Roll your shoulder slightly back.'],
    ['Going too heavy: 2–5 kg is plenty.', 'Turning your torso along.']);
  X('cable-external-rotation', 'Cable External Rotation', 'Cable', 'cuff', {}, 'rear-delts:38 mid-traps:28', '3 × 12–20 / side', '60 s',
    'Even resistance for the muscles that keep your shoulder joint centred.',
    ['elbows|Elbow at your side, bent to 90°.', 'hands|Rotate your forearm outwards.', 'shoulders|Shoulder back and down.'],
    ['Letting your elbow drift away.', 'Twisting your body.']);
  X('cable-internal-rotation', 'Cable Internal Rotation', 'Cable', 'cuff', { dir: 'int' }, 'mid-lower-chest:36 lats:30 front-delts:24', '3 × 12–20 / side', '60 s',
    'Trains the subscapularis, the largest muscle of the rotator cuff.',
    ['elbows|Elbow pinned to your side.', 'hands|Rotate your forearm across your belly.', 'core|Keep your torso still.'],
    ['Pulling with your chest.', 'Moving too fast.']);
};
