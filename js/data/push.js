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
  X('cable-front-raise', 'Cable Front Raise', 'Cable', 'arc', { s: [0.03, -0.96, 0.25], e: [0.05, 0.05, 1], axis: [[-1, 0, 0]], flex: [8, 8], load: 'bar', pulley: [0, 0.11, -0.42], stance: 0.25 }, 'side-delts:36 upper-chest:46 upper-traps:34 serratus:52', '3 × 12–15', '60 s',
    'The cable keeps pulling at the bottom, where a dumbbell gives almost no resistance.',
    ['elbows|Arms almost straight.', 'hands|Raise to eye level, no higher.', 'core|Stand still, ribs down.'],
    ['Swinging your body.', 'Shrugging at the top.']);
  X('db-front-raise', 'Dumbbell Front Raise', 'Dumbbells', 'arc', { s: [0.14, -1, 0.12], e: [0.06, 0.05, 1], axis: [[-1, 0, 0.25], [-1, 0, 0]], flex: [10, 8], knob: 0.05, w0: 0.06 }, 'side-delts:36 upper-chest:44 upper-traps:34 serratus:50', '3 × 12–15', '60 s',
    'Simple isolation. Most people already get plenty of front-delt work from pressing.',
    ['elbows|Soft elbows, arms long.', 'hands|Lift to shoulder height.', 'core|No swinging.'],
    ['Using momentum.', 'Doing too much on top of all your presses.']);
  X('cable-lateral-raise', 'Cable Lateral Raise', 'Cable', 'arc', {s:[0.02,-0.96,0.27],e:[0.98,0.06,0.2],axis:[[0,0,1],[-0.12,0.35,1]],gird1:{el:4},load:'cable',one:true,pulley:[-0.9,0.42,0.34]}, 'upper-traps:46 front-delts:38 rear-delts:30 serratus:36', '3–4 × 12–20 / side', '60 s',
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
  X('cable-triceps-pushdown', 'Bar Pushdown', 'Cable', 'triceps', { load: 'cbar', pulley: [0, 2.02, 0.62], u: [[0.06, -1, 0.14], [0.06, -1, 0.12]], flex: [112, 5], lean: 8 }, 'forearms:28 upper-abs:18', '3–4 × 10–15', '60–90 s',
    'Easy to set up and easy to push hard. Strong for the lateral head.',
    ['elbows|Pin your elbows to your sides.', 'hands|Push down until your arms are straight.', 'shoulders|Shoulders down, slight forward lean.'],
    ['Elbows travelling forward and up.', 'Leaning your bodyweight on the bar.']);
  X('rope-pushdown', 'Rope Pushdown', 'Cable', 'triceps', { load: 'rope', roll: 90, pulley: [0, 2.02, 0.62], u: [[0.08, -1, 0.12], [0.10, -1, 0.05]], flex: [112, 5], lean: 10 }, 'forearms:26 upper-abs:18', '3 × 12–15', '60–90 s',
    'A neutral grip and free ends let you finish the extension fully.',
    ['elbows|Elbows still, close to your ribs.', 'hands|Spread the rope at the bottom.', 'core|Stay tall, slight lean.'],
    ['Using your shoulders to push down.', 'Letting the rope yank your elbows up.']);
  X('triceps-kickback', 'Triceps Kickback', 'Dumbbells', 'triceps', { body: 'hinge', lean: 66, stance: 0.09, u: [[0.34, -0.34, -1], [0.30, -0.3, -1]], flex: [92, 6], roll: 90, knob: 0.048 }, 'rear-delts:36 lower-back:34 forearms:20', '3 × 12–15', '60 s',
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
  X('diamond-push-up', 'Diamond Push-Up', 'Bodyweight', 'pushup', { diamond: true, w: 0.08, elbow: [0.8, 0.6, -1], low: 0.20, yaw: 0.05 }, 'mid-lower-chest:62 front-delts:60 upper-chest:46 serratus:50 upper-abs:30', '3 × 8–15', '90 s',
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

  // --- more chest ---
  X('wide-grip-bench', 'Wide-Grip Bench Press', 'Barbell', 'press', { w: 0.48, elbow: [0.85, -1, 0.3] }, 'mid-lower-chest:93 front-delts:66 upper-chest:60 triceps-lateral:52 serratus:34 triceps-long:32 biceps-short:14', '3–4 × 6–10', '2–3 min',
    'A wider grip takes some work away from your triceps. Your chest works about as hard as with a normal grip.',
    ['hands|Grip about one and a half times your shoulder width.', 'elbows|Keep your elbows under the bar.', 'shoulders|Shoulder blades back and down.'],
    ['Gripping wider than the rings on the bar.', 'Flaring your elbows up towards your ears.']);
  X('reverse-grip-bench', 'Reverse-Grip Bench Press', 'Barbell', 'press', { sup: true, w: 0.29, touch: [1.21, 0.165], elbow: [0.25, -1, 1.2] }, 'upper-chest:78 mid-lower-chest:76 triceps-lateral:68 front-delts:66 triceps-long:44 biceps-short:34 serratus:32', '3 × 8–12', '2–3 min',
    'Palms towards your face tuck your elbows in and move work to the upper chest, on a flat bench.',
    ['hands|Turn your palms towards your face and wrap your thumbs.', 'elbows|Keep your elbows close to your sides.', 'chest|Lower the bar to your lower chest.', 'wrists|Keep your wrists straight, bar over your forearms.'],
    ['Unracking without a spotter: the grip is less secure.', 'Letting your wrists fold back.']);
  X('neutral-db-press', 'Neutral-Grip Dumbbell Press', 'Dumbbells', 'press', { impl: 'db', w: 0.27, neutral: 84, touch: [1.24, 0.13], elbow: [0.2, -1, -0.35] }, 'mid-lower-chest:85 triceps-lateral:72 front-delts:62 upper-chest:58 triceps-long:44 serratus:32', '3–4 × 8–12', '2 min',
    'Palms facing each other keep your elbows close, which many shoulders tolerate better.',
    ['hands|Palms face each other the whole time.', 'elbows|Let your elbows brush past your sides.', 'shoulders|Shoulder blades back and down.'],
    ['Letting the dumbbells drift apart.', 'Stopping halfway down.']);
  X('decline-db-press', 'Decline Dumbbell Press', 'Dumbbells', 'press', { th: -15, impl: 'db', w: 0.36, touch: [1.22, 0.13] }, 'mid-lower-chest:86 triceps-lateral:54 front-delts:50 upper-chest:40 triceps-long:34 serratus:28', '3 × 8–12', '2 min',
    'The slight decline aims at the lower chest, with a deeper stretch than the barbell.',
    ['feet|Hook your legs firmly before you lie back.', 'elbows|Lower until your elbows are just below the bench.', 'wrists|Keep each dumbbell over its elbow.'],
    ['Choosing a steep decline: 15° is enough.', 'Letting the dumbbells drift towards your face.']);
  X('db-floor-press', 'Dumbbell Floor Press', 'Dumbbells', 'press', { impl: 'db', floor: true, w: 0.34, touch: [1.28, 0.13] }, 'mid-lower-chest:76 triceps-lateral:76 front-delts:54 upper-chest:48 triceps-long:44 serratus:30', '3–4 × 8–12', '2 min',
    'The floor stops your elbows, which spares your shoulders. No bench needed.',
    ['elbows|Touch the floor softly with your upper arms, then press.', 'shoulders|Pull your shoulder blades together.', 'feet|Bend your knees and plant your feet.'],
    ['Bouncing your elbows off the floor.', 'Expecting a full chest stretch: use a bench for that.']);
  X('machine-decline-press', 'Decline Press Machine', 'Machine', 'pressMachine', { dir: 'decline' }, 'mid-lower-chest:88 triceps-lateral:62 front-delts:52 upper-chest:40 triceps-long:40 serratus:28', '3–4 × 8–12', '2 min',
    'Pressing forward and slightly down matches the lower chest fibres, with full support.',
    ['chest|Set the seat so the handles start at your lower chest.', 'shoulders|Keep your shoulders down and against the pad.', 'elbows|Press forward and down without locking hard.'],
    ['Rolling your shoulders forward at the end.', 'Seat too low, so it becomes a flat press.']);
  X('standing-cable-press', 'Standing Cable Press', 'Cables', 'cablePress', {}, 'mid-lower-chest:80 front-delts:62 triceps-lateral:56 upper-chest:50 serratus:46 obliques:34 upper-abs:30', '3 × 10–15', '90 s',
    'A chest press on your feet. Your trunk has to keep you still while your chest works.',
    ['feet|Split stance, weight on your front foot.', 'core|Brace so your lower back does not arch.', 'hands|Press forward and bring your hands together.'],
    ['Leaning in and pushing with your body weight.', 'Letting the cables pull your shoulders back too far.']);
  X('single-arm-cable-fly', 'Single-Arm Cable Fly', 'Cable', 'arc', { s: [1, -0.22, -0.24], e: [-0.18, -0.24, 1], axis: [[0, 1, 0]], flex: [30, 16], load: 'cable', one: true, pulley: [1.1, 1.22, -0.20], body: 'split', lean: 4 }, 'mid-lower-chest:86 upper-chest:54 front-delts:42 obliques:34 serratus:26 biceps-short:20', '3 × 12–15 / side', '60 s',
    'One arm can travel past the middle of your body, so the chest shortens further than with two.',
    ['chest|Keep your chest facing forward.', 'elbows|Soft elbow that stays fixed.', 'hands|Sweep across until your hand passes your breastbone.'],
    ['Turning your whole torso along.', 'Pressing the handle instead of sweeping it.']);
  X('wide-push-up', 'Wide Push-Up', 'Bodyweight', 'pushup', { w: 0.42, low: 0.165, top: 0.515, elbow: [1, 0.1, -0.5] }, 'mid-lower-chest:78 upper-chest:48 front-delts:56 triceps-lateral:48 serratus:58 upper-abs:36 lower-abs:28', '3 × 10–25', '60–90 s',
    'Hands further apart take some work away from your triceps.',
    ['hands|Hands one hand-width wider than your shoulders.', 'core|Keep one straight line from head to heels.', 'chest|Lower until your chest nearly touches the floor.'],
    ['Letting your hips sag.', 'Going so wide that your shoulders hurt.']);
  X('weighted-push-up', 'Weighted Push-Up', 'Weight plate', 'pushup', { plate: true }, 'mid-lower-chest:86 upper-chest:56 front-delts:62 triceps-lateral:68 serratus:70 triceps-long:36 upper-abs:46 lower-abs:36', '3–4 × 6–15', '2 min',
    'At the same load a push-up builds as much chest as a bench press. The plate lets you keep adding weight.',
    ['upperback|Have a partner place the plate on your upper back.', 'core|Brace: the extra weight pulls your hips down.', 'chest|Full depth on every rep.'],
    ['Plate on your lower back.', 'Cutting the depth once it gets heavy.']);

  // --- more shoulders ---
  X('pike-push-up', 'Pike Push-Up', 'Bodyweight', 'pikePushup', {}, 'front-delts:80 triceps-lateral:68 upper-chest:62 serratus:76 side-delts:52 triceps-long:44 upper-traps:50', '3 × 6–15', '90 s',
    'High hips turn the push-up into a shoulder press. The step before the handstand push-up.',
    ['hips|Push your hips up and keep them there.', 'head|Lower your head to the floor in front of your hands.', 'elbows|Let your elbows point back, not straight out.'],
    ['Hips too low, so it becomes a normal push-up.', 'Looking forward instead of at your feet.']);
  X('seated-barbell-ohp', 'Seated Barbell Shoulder Press', 'Barbell', 'press', { th: 78, w: 0.31, touch: [1.45, 0.14], start: 1, elbow: [0.5, -1, 0.35] }, 'front-delts:93 side-delts:63 triceps-lateral:66 serratus:74 upper-chest:42 triceps-long:44 upper-traps:54', '3–4 × 5–10', '2–3 min',
    'The backrest takes your legs and lower back out of the lift, so your shoulders set the limit.',
    ['shoulders|Set the bench almost upright.', 'elbows|Keep your elbows slightly in front of the bar.', 'wrists|Press straight up, past your face.', 'lowerback|Keep your lower back close to the pad.'],
    ['Sliding down until it becomes an incline press.', 'Stopping at your forehead.']);
  X('kettlebell-press', 'Kettlebell Press', 'Kettlebell', 'ohp', { impl: 'kb', one: true }, 'front-delts:85 side-delts:62 triceps-lateral:64 serratus:72 upper-traps:56 obliques:48 triceps-long:42', '3 × 6–10 / side', '90 s',
    'One side at a time: your trunk must stop you from tipping over.',
    ['core|Squeeze your glutes and brace.', 'elbows|Start with your elbow close to your ribs.', 'wrists|Keep your wrist straight, the bell rests on your forearm.', 'shoulders|Finish with your upper arm next to your ear.'],
    ['Leaning away from the kettlebell.', 'Letting your wrist bend back.']);
  X('plate-front-raise', 'Plate Front Raise', 'Weight plate', 'plateRaise', {}, 'front-delts:75 upper-chest:36 serratus:46 upper-traps:44 side-delts:30 forearms:30', '3 × 10–15', '60 s',
    'Both hands on one plate keep the movement simple and the front of your shoulders under tension.',
    ['hands|Hold the plate at 3 and 9 o’clock.', 'shoulders|Lift to eye level, no higher.', 'core|Stand still, ribs down.'],
    ['Swinging the plate up with your back.', 'Dropping it on the way down.']);
  X('seated-lateral-raise', 'Seated Lateral Raise', 'Dumbbells', 'arc', { body: 'seat', bare: true, s: [0.22, -1, 0.02], e: [1, 0.03, 0.28], axis: [[0, 0, 1], [-0.28, 0, 1]], gird1: { el: 4 }, knob: 0.05, w0: 0.06 }, 'side-delts:92 upper-traps:56 front-delts:34 rear-delts:28', '3–4 × 12–20', '60 s',
    'Sitting down takes the swing out of the lateral raise, so lighter weights are enough.',
    ['shoulders|Lift out to the side, a little in front of you.', 'elbows|Lead with your elbows.', 'core|Sit tall and stay still.'],
    ['Rocking to get the weight up.', 'Shrugging at the top.']);
  X('behind-back-lateral-raise', 'Behind-the-Back Cable Raise', 'Cable', 'arc', { s: [-0.06, -0.96, -0.36], e: [0.98, 0.04, 0.10], axis: [[0, 0, 1], [-0.12, 0.35, 1]], gird1: { el: 4 }, load: 'cable', one: true, pulley: [-0.9, 0.36, -0.42], flex: [6, 12] }, 'side-delts:93 upper-traps:46 rear-delts:36 front-delts:26', '3–4 × 10–15 / side', '60 s',
    'The cable starts behind you, so the side delt is loaded while it is stretched.',
    ['hands|Set the pulley at hip height, cable behind your back.', 'shoulders|Lift out to the side to shoulder height.', 'core|Stand tall, do not lean away.'],
    ['Twisting towards the pulley.', 'Going too heavy and shrugging.']);
  X('barbell-upright-row', 'Barbell Upright Row', 'Barbell', 'uprightRow', { cable: false, w: 0.30 }, 'side-delts:78 upper-traps:79 front-delts:46 biceps-short:36 brachialis:34 forearms:34', '3 × 10–15', '90 s',
    'A wide grip and elbows that stop at shoulder height keep it effective and kind to your shoulders.',
    ['hands|Grip wider than your shoulders.', 'elbows|Lead with your elbows, stop at shoulder height.', 'core|Keep the bar close to your body.'],
    ['A narrow grip: it pinches your shoulders.', 'Pulling the bar up to your chin.']);

  // --- more triceps ---
  X('single-arm-pushdown', 'Single-Arm Pushdown', 'Cable', 'triceps', { load: 'cable', one: true, roll: 90, pulley: [0.17, 2.02, 0.62], u: [[0.10, -1, 0.12], [0.12, -1, 0.06]], flex: [112, 5], lean: 8 }, 'triceps-lateral:89 triceps-long:77 forearms:20', '3 × 10–15 / side', '45–60 s',
    'One arm at a time evens out differences between left and right.',
    ['elbows|Pin your elbow to your side.', 'hands|Straighten your arm fully.', 'shoulders|Keep your shoulder down and still.'],
    ['Letting your elbow drift forward.', 'Turning your body into it.']);
  X('reverse-grip-pushdown', 'Reverse-Grip Pushdown', 'Cable', 'triceps', { load: 'cbar', roll: 0, pulley: [0, 2.02, 0.62], u: [[0.06, -1, 0.14], [0.06, -1, 0.10]], flex: [112, 5], lean: 8 }, 'triceps-lateral:82 triceps-long:74 forearm-extensors:34', '3 × 12–15', '60 s',
    'Palms up stop you from leaning on the bar. Expect to use less weight.',
    ['hands|Hold the bar with your palms up.', 'elbows|Elbows stay at your sides.', 'wrists|Keep your wrists straight.'],
    ['Going so heavy that your grip gives way.', 'Pulling your elbows back.']);
  X('cross-cable-extension', 'Cross-Cable Extension', 'Cables', 'triceps', { load: 'cable', roll: 90, pulley: [-0.62, 1.94, 0.24], u: [[0.5, -1, 0.45], [0.42, -1, 0.05]], flex: [118, 6], inward: 35, stance: 0.15 }, 'triceps-lateral:91 triceps-long:82 rear-delts:26', '3 × 10–15', '60–90 s',
    'The cables cross and line up with your upper arms, so both elbows can work freely.',
    ['hands|Take the left cable in your right hand and the other way round.', 'elbows|Keep your upper arms still, slightly out to the side.', 'shoulders|Extend down and out until your arms are straight.'],
    ['Moving your upper arms along.', 'Standing too far from the cables.']);
  X('cable-triceps-kickback', 'Cable Kickback', 'Cable', 'triceps', { load: 'cable', one: true, body: 'hinge', lean: 58, stance: 0.12, pulley: [0.24, 0.62, 0.98], u: [[0.26, -0.42, -1], [0.24, -0.36, -1]], flex: [100, 6], roll: 90, brace: 'thigh' }, 'triceps-lateral:86 triceps-long:77 rear-delts:34 lower-back:30', '3 × 12–15 / side', '45–60 s',
    'A cable keeps tension on the triceps over the whole kickback, not only at the end.',
    ['core|Hinge forward and support yourself on your thigh.', 'elbows|Hold your upper arm beside your body.', 'hands|Straighten fully and hold for a second.'],
    ['Swinging your arm from the shoulder.', 'Dropping your elbow.']);
  X('db-skull-crusher', 'Dumbbell Skull Crusher', 'Dumbbells', 'triceps', { load: 'db', roll: 90, body: 'supine', th: 0, u: [[0.02, 0.97, -0.24], [0.02, 0.97, -0.24]], flex: [112, 4], knob: 0.05 }, 'triceps-lateral:86 triceps-long:84 forearms:22', '3 × 8–12', '90 s',
    'Palms facing each other are easier on wrists and elbows than a straight bar.',
    ['elbows|Point your elbows at the ceiling, slightly back.', 'hands|Lower the dumbbells beside your head.', 'shoulders|Only your forearms move.'],
    ['Letting your elbows flare out.', 'Turning it into a pullover.']);
  X('ez-overhead-extension', 'EZ-Bar Overhead Extension', 'EZ-bar', 'triceps', { load: 'ez', body: 'upright', th: 80, high: 1.34, u: [[0.10, 1, 0.06], [0.10, 1, 0.06]], flex: [122, 6] }, 'triceps-long:92 triceps-lateral:86 forearms:22', '3–4 × 8–12', '90 s',
    'Arms overhead put the long head on a stretch, where it grew more in a direct comparison with pushdowns.',
    ['elbows|Keep your elbows pointing up, close to your head.', 'hands|Lower the bar behind your head.', 'core|Ribs down, do not arch.'],
    ['Letting your elbows drift apart.', 'Shortening the stretch at the bottom.']);
  X('single-arm-overhead-extension', 'Single-Arm Overhead Extension', 'Dumbbell', 'triceps', { load: 'db', one: true, roll: 90, body: 'seat', bare: true, inward: 40, u: [[0.16, 1, 0.10], [0.16, 1, 0.10]], flex: [124, 6], knob: 0.052 }, 'triceps-long:91 triceps-lateral:84 obliques:24 forearms:20', '3 × 10–15 / side', '60 s',
    'A deep stretch for the long head, one arm at a time.',
    ['elbows|Point your elbow at the ceiling.', 'hands|Lower the dumbbell behind your head.', 'core|Sit tall, other hand on your hip.'],
    ['Leaning to the other side.', 'Letting your elbow swing forward.']);
  X('bodyweight-skull-crusher', 'Bodyweight Skull Crusher', 'Bar in a rack', 'bwTriceps', {}, 'triceps-long:85 triceps-lateral:86 upper-abs:46 serratus:36 lower-abs:36 front-delts:34', '3 × 8–15', '90 s',
    'Your own body is the weight. Set the bar lower to make it harder.',
    ['core|One straight line from head to heels.', 'elbows|Bend only your elbows and let your head dip under the bar.', 'hands|Hands at shoulder width.'],
    ['Letting your hips sag.', 'Flaring your elbows.']);

  // --- more rotator cuff ---
  X('cable-external-rotation-90', '90° Cable External Rotation', 'Cable', 'cuff', { high: true }, 'rotator-cuff:90 rear-delts:48 mid-traps:36 side-delts:32 lower-traps:44', '3 × 12–15 / side', '60 s',
    'Trains the cuff with your arm raised, the position you need for throwing and overhead work.',
    ['elbows|Upper arm level, elbow bent to 90°.', 'hands|Rotate your forearm up without moving your elbow.', 'shoulders|Shoulder blade back and down.'],
    ['Going heavy: use light weights.', 'Letting your elbow drop.']);
  X('seated-external-rotation', 'Seated External Rotation', 'Dumbbell', 'cuffKnee', {}, 'rotator-cuff:89 rear-delts:38 mid-traps:28', '3 × 10–15 / side', '60 s',
    'Your knee holds your elbow still, so the cuff has nowhere to hide.',
    ['elbows|Rest your elbow on your raised knee.', 'hands|Lower slowly, then rotate your forearm back up.', 'shoulders|Keep your shoulder down.'],
    ['Lifting your elbow off your knee.', 'Rushing the way down.']);

  // --- expanded push ---
  X('cable-serratus-punch', 'Cable Serratus Punch', 'Cable', 'serratusPunch', {}, 'serratus:93 front-delts:46 mid-lower-chest:38 upper-chest:34 obliques:36 upper-abs:30', '3 × 12–15 / side', '60 s',
    'Loads scapular protraction directly with an adjustable cable, training the serratus without bending the elbow.',
    ['shoulders|Start with your shoulder blade pulled back, then punch it smoothly forward.', 'elbows|Keep your arm long and nearly straight from start to finish.', 'core|Stand in a split stance and stop your ribs from twisting.'],
    ['Rotating your whole torso to reach further.', 'Bending and pressing your elbow like a chest press.']);
  X('z-press', 'Barbell Z-Press', 'Barbell', 'zPress', {}, 'front-delts:91 side-delts:68 triceps-lateral:64 triceps-long:42 serratus:78 upper-traps:58 lower-traps:54 upper-abs:54 lower-back:50 upper-chest:36', '3–4 × 5–10', '2–3 min',
    'Sitting flat on the floor with straight legs removes all leg drive and backrest support, forcing a strict vertical press.',
    ['hips|Sit tall on the floor with legs straight in a wide V.', 'core|Brace hard so your lower back neither arches nor rounds.', 'elbows|Keep your elbows slightly in front of the bar at the start.', 'head|Move your head through once the bar clears your forehead.'],
    ['Leaning back to turn it into an incline press.', 'Rounding your lower back because your hamstrings are too tight.']);
  X('kb-clean-and-press', 'Kettlebell Clean & Press', 'Kettlebell', 'kbCleanPress', {}, 'front-delts:86 side-delts:64 triceps-lateral:62 upper-traps:60 glute-max:58 obliques:54 serratus:72 forearms:56 lower-back:46 triceps-long:38', '3–4 × 6–10 / side', '90 s',
    'Pairs a hip-driven clean into the rack with a strict unilateral press for full-body coordination and shoulder strength.',
    ['hips|Snap your hips forward to float the bell smoothly into the rack.', 'elbows|Keep your elbow close to your ribs as the bell lands softly on your forearm.', 'core|Brace your trunk tight before pressing straight overhead.', 'wrists|Keep your wrist straight from the rack to lockout.'],
    ['Letting the kettlebell flip over and bang your forearm.', 'Leaning sideways away from the bell as you press.']);
  X('incline-cable-fly', 'Incline Cable Fly', 'Cables', 'arc', { body: 'supine', th: 30, s: [1, -0.10, -0.16], e: [0.12, 0.10, 1], axis: [[0, 1, 0]], flex: [34, 16], load: 'cable', pulley: [1.15, 0.45, -0.12] }, 'upper-chest:89 mid-lower-chest:62 front-delts:52 biceps-short:24 serratus:26', '3–4 × 10–15', '90 s',
    'A 30° bench locks your torso in place while low cables keep tension on the upper chest all the way to the top.',
    ['chest|Set the bench to about 30° between the pulleys.', 'elbows|Hold a soft, steady bend in your elbows through the whole arc.', 'hands|Sweep up and together over your upper chest, then open slowly.'],
    ['Setting the bench too steep so your front delts take over.', 'Bending your elbows into a press as the set gets hard.']);
  X('katana-cable-ext', 'Cross-Body Overhead Cable Extension', 'Cables', 'katanaExt', {}, 'triceps-long:95 triceps-lateral:86 forearms:22 upper-abs:22 serratus:24', '3–4 × 10–15', '90 s',
    'Crossed cables overhead align cleanly with your arms and stretch the long head hard without the rope catching your head.',
    ['elbows|Hold your upper arms high and slightly angled behind your head.', 'hands|Extend smoothly up and out until both arms are straight.', 'core|Take a split stance and keep your ribs down.'],
    ['Letting your elbows swing forward as you extend.', 'Arching your lower back when the weight pulls behind you.']);
  X('lu-raise', 'Full-Range Lateral Raise (Lu Raise)', 'Dumbbells', 'luRaise', {}, 'side-delts:91 lower-traps:78 upper-traps:72 serratus:66 front-delts:52 rear-delts:38', '3 × 10–15', '60–90 s',
    'Taking the lateral raise all the way overhead builds the side delts through full range while training upward scapular rotation.',
    ['hands|Raise wide to shoulder height, then turn your thumbs up as you continue overhead.', 'shoulders|Let your shoulder blades rotate upward smoothly without pinching your neck.', 'core|Stand tall with ribs down so you do not lean back at the top.'],
    ['Using heavy dumbbells and swinging them up with your hips.', 'Stopping short of overhead or shrugging tightly into your ears.']);
  X('cuban-rotation', 'Dumbbell Cuban Rotation', 'Dumbbells', 'cubanRot', {}, 'rotator-cuff:91 rear-delts:66 side-delts:60 lower-traps:62 mid-traps:54 upper-traps:44', '3 × 12–15', '60 s',
    'External rotation at 90° abduction loads the infraspinatus and teres minor in the overhead position shoulders need most.',
    ['elbows|Hold your upper arms level with your shoulders and elbows bent at 90°.', 'hands|Rotate your forearms slowly from pointing down to pointing straight up.', 'shoulders|Keep your shoulder blades set down and back throughout.'],
    ['Using weights too heavy: 2–5 kg is enough.', 'Letting your elbows drop below shoulder height as you rotate.']);

  // --- expanded push (round 2) ---
  X('barbell-floor-press', 'Barbell Floor Press', 'Barbell', 'press', { floor: true, w: 0.35, plates: [0.18, 0.18] }, 'triceps-lateral:86 mid-lower-chest:84 front-delts:58 upper-chest:52 triceps-long:50 serratus:30', '3–4 × 5–10', '2–3 min',
    'The floor stops your upper arms at parallel, taking leg drive away and overloading the bench press lockout and triceps.',
    ['elbows|Lower with control until the backs of your upper arms settle softly on the floor.', 'shoulders|Keep your shoulder blades tucked tightly together against the mat.', 'wrists|Stack your wrists directly over your elbows as you drive up.'],
    ['Bouncing your elbows hard off the floor.', 'Lifting your hips into a bridge to heave the bar up.']);
  X('jm-press', 'Barbell JM Press', 'Barbell', 'jmPress', {}, 'triceps-lateral:93 triceps-long:84 mid-lower-chest:58 front-delts:48 upper-chest:44 forearms:26', '3–4 × 6–10', '2 min',
    'A hybrid between a close-grip bench and a skull crusher that loads heavy weight deep into elbow flexion for triceps lockout strength.',
    ['hands|Grip just inside shoulder width with straight, stacked wrists.', 'elbows|Let your elbows glide forward as you fold the bar towards your upper chest and chin.', 'shoulders|Pause softly above your upper chest, then press straight up to lockout.'],
    ['Flaring your elbows wide like a normal bench press.', 'Dropping the bar loosely towards your neck without control.']);
  X('ring-dip', 'Gymnastic Ring Dip', 'Suspension rings', 'ringDip', {}, 'mid-lower-chest:90 triceps-lateral:88 front-delts:66 triceps-long:58 serratus:62 upper-chest:42 upper-abs:40 rotator-cuff:44', '3–4 × 5–12', '2–3 min',
    'Freely hanging rings demand constant shoulder stabilization and let you squeeze the chest inward at lockout.',
    ['hands|Keep the rings pressed close to your ribs and turn your palms slightly forward at the top.', 'chest|Lean slightly forward and lower smoothly until your upper arms reach parallel.', 'shoulders|Press tall at the top without letting your shoulders shrug up.'],
    ['Letting the rings drift wide away from your torso.', 'Dropping rapidly into the bottom without shoulder control.']);
  X('single-arm-incline-db-press', 'Single-Arm Incline Dumbbell Press', 'Dumbbell', 'press', { th: 30, impl: 'db', one: true, w: 0.34, touch: [1.38, 0.10] }, 'upper-chest:92 mid-lower-chest:68 front-delts:74 triceps-lateral:52 obliques:46 serratus:44 triceps-long:32', '3–4 × 8–12 / side', '90 s',
    'Pressing one dumbbell on a 30° incline trains the upper chest unilaterally while forcing your obliques to keep you anchored.',
    ['chest|Set the bench to 30° and keep both shoulder blades flat on the pad.', 'core|Brace your trunk and plant both feet hard so you do not twist off the bench.', 'elbows|Lower beside your upper chest and press smoothly to lockout.'],
    ['Rotating your hips or shoulder off the bench towards the weight.', 'Using a 45° bench so the front delt takes over.']);
  X('half-kneeling-db-ohp', 'Half-Kneeling Single-Arm Dumbbell Press', 'Dumbbell', 'kneelDbOhp', {}, 'front-delts:88 side-delts:68 triceps-lateral:60 serratus:74 obliques:58 glute-med:46 upper-traps:52 upper-abs:42 triceps-long:36', '3 × 8–12 / side', '90 s',
    'Kneeling on the working-side knee removes lower-body cheating and forces clean overhead mechanics with strong trunk bracing.',
    ['knees|Kneel on the same side as the pressing arm and squeeze that glute tight.', 'core|Keep your ribs stacked directly over your pelvis as you press.', 'elbows|Start with your elbow slightly in front of your body and finish beside your ear.'],
    ['Leaning away from the dumbbell to finish the lockout.', 'Arching your lower back instead of extending through the shoulder.']);
  X('scapular-dip', 'Scapular Dip', 'Dip bars', 'scapDip', {}, 'lower-traps:86 serratus:82 mid-lower-chest:52 triceps-lateral:44 front-delts:38 upper-abs:30', '3 × 10–15', '60 s',
    'Straight-arm support shrugs isolate scapular depression, strengthening the lower traps and serratus for healthier dipping and pressing.',
    ['elbows|Lock your elbows completely straight from the first rep to the last.', 'shoulders|Let your torso sink between your shoulders, then push down hard to lift your chest tall.', 'core|Keep your ribs tucked and legs still beneath you.'],
    ['Bending your elbows into a shallow partial dip.', 'Rushing the reps without pausing at full depression.']);
  X('cable-internal-rotation-90', '90° Cable Internal Rotation', 'Cable', 'cuffInt90', {}, 'rotator-cuff:89 mid-lower-chest:40 lats:36 front-delts:34 rear-delts:24', '3 × 12–15 / side', '60 s',
    'Loads the subscapularis at 90° of abduction, balancing heavy external rotation work for throwing and overhead sports.',
    ['elbows|Hold your upper arm level at shoulder height with your elbow bent at 90°.', 'hands|Rotate your forearm smoothly forward and down from vertical without dropping your elbow.', 'shoulders|Keep your shoulder blade steady against your back.'],
    ['Letting your elbow drift forward or drop below shoulder height.', 'Using heavy weight and pulling with your chest.']);
  X('band-external-rotation', 'Banded External Rotation', 'Band', 'bandCuffEr', {}, 'rotator-cuff:88 rear-delts:38 mid-traps:28', '3 × 15–20 / side', '45–60 s',
    'Accessible, joint-friendly resistance that peaks at the end of external rotation to strengthen the posterior rotator cuff anywhere.',
    ['elbows|Pin your elbow comfortably against your side at a 90° angle.', 'hands|Rotate your forearm smoothly outward against the band, then return slowly.', 'shoulders|Keep your shoulder back and down away from your ear.'],
    ['Letting your elbow lift away from your ribs.', 'Twisting your torso to pull the band further.']);

  // --- expanded push (v16) ---
  X('supine-db-serratus-punch', 'Supine Dumbbell Serratus Punch', 'Dumbbells', 'supineSerratus', {}, 'serratus:92 front-delts:44 mid-lower-chest:36 upper-chest:32', '3 × 12–20', '60 s',
    'Punching dumbbells straight towards the ceiling on a flat bench aligns gravity directly against scapular protraction.',
    ['elbows|Lock your elbows straight with both dumbbells stacked over your shoulders.', 'shoulders|Let your shoulder blades settle into the bench, then reach straight up towards the ceiling.', 'head|Keep your head and upper back quiet as only your shoulder blades glide.'],
    ['Bending your elbows into a partial press.', 'Lifting your head or chest off the bench to reach higher.']);
  X('ring-chest-fly', 'Gymnastic Ring Chest Fly', 'Suspension rings', 'ringFly', {}, 'mid-lower-chest:88 upper-chest:62 serratus:72 front-delts:52 upper-abs:54 biceps-short:32', '3 × 8–15', '90 s',
    'Opening your arms wide on rings loads the chest through a deep bodyweight stretch while demanding full-body core bracing.',
    ['core|Hold one rigid plank line from head to heels before opening out.', 'elbows|Keep a slight, fixed bend in your elbows as the rings glide wide.', 'chest|Squeeze your hands smoothly back together beneath your chest.'],
    ['Dropping your hips into an arch at the bottom stretch.', 'Setting the straps too low before you have the strength to control the bottom.']);
  X('kneeling-landmine-chest-press', 'Half-Kneeling Landmine Chest Press', 'Landmine', 'kneelLandPress', {}, 'upper-chest:88 mid-lower-chest:66 front-delts:72 serratus:82 triceps-lateral:52 upper-abs:38', '3–4 × 8–15', '90 s',
    'Pressing the landmine upward with both hands targets the upper chest and serratus along a joint-friendly arc.',
    ['hands|Cup the end of the bar firmly in front of your breastbone.', 'shoulders|Press up and forward along the arc and reach through your shoulder blades at the top.', 'core|Squeeze your glutes and keep your ribs down so you do not lean back.'],
    ['Flaring your elbows wide and turning it into a shrug.', 'Arching your lower back to push heavier weight.']);
  X('incline-side-lying-lateral-raise', 'Side-Lying Incline Lateral Raise', 'Dumbbell', 'sideInclineRaise', {}, 'side-delts:92 upper-traps:42 front-delts:34 rear-delts:32 rotator-cuff:44', '3 × 10–15 / side', '60 s',
    'Lying sideways on a 30° bench puts peak gravity tension on the side delt right at the bottom stretched range.',
    ['shoulders|Lie squarely on your side on a 30° bench with your shoulder pulled down.', 'elbows|Keep a soft, steady bend and lift your arm slightly forward of your hip.', 'hands|Stop just below vertical where tension drops off, then lower slowly.'],
    ['Swinging the dumbbell past vertical to rest at the top.', 'Rolling backward onto your upper back to heave the weight up.']);
  X('cross-cable-lateral-raise', 'Dual Cross-Cable Lateral Raise', 'Cables', 'arc', { s: [0.06, -0.96, 0.28], e: [0.98, 0.06, 0.20], axis: [[0, 0, 1], [-0.12, 0.35, 1]], gird1: { el: 4 }, load: 'cable', pulley: [-0.95, 0.44, 0.34] }, 'side-delts:94 upper-traps:46 front-delts:38 rear-delts:30 serratus:36', '3–4 × 12–20', '60 s',
    'Crossed low cables align tension right from the start of the arc, training both side delts at once without drop-off.',
    ['hands|Hold the opposite low cable in each hand in front of your thighs.', 'elbows|Sweep wide and slightly forward to shoulder height with soft elbows.', 'shoulders|Keep your shoulders depressed and torso motionless.'],
    ['Shrugging your upper traps to pull higher than shoulder level.', 'Rocking backward to start each rep.']);
  X('pjr-pullover', 'Dumbbell PJR Pullover', 'Dumbbell', 'pjrPullover', {}, 'triceps-long:93 triceps-lateral:82 lats:64 mid-lower-chest:50 serratus:48 forearms:26', '3–4 × 8–12', '90 s',
    'Combines a pullover arc with deep elbow bend behind your head to overload the long head of the triceps in maximal stretch.',
    ['hands|Cup the inner face of one heavy dumbbell tightly with both hands.', 'elbows|Let the dumbbell travel back behind your head while bending your elbows deeply.', 'shoulders|Drive your elbows forward and straighten your arms cleanly above your chest.'],
    ['Keeping your arms straight so it becomes a regular lat pullover.', 'Arching your lower back heavily off the bench at full stretch.']);
  X('band-internal-rotation', 'Banded Internal Rotation', 'Band', 'bandCuffIr', {}, 'rotator-cuff:86 mid-lower-chest:36 lats:30 front-delts:24', '3 × 15–20 / side', '45–60 s',
    'Smooth band tension trains the subscapularis at home or poolside to balance external-rotation shoulder health work.',
    ['elbows|Keep your elbow tucked against your ribs bent to 90°.', 'hands|Pull your forearm smoothly across your belly against the band.', 'core|Stand tall without twisting your ribcage along.'],
    ['Pulling with your chest and letting your elbow drift forward.', 'Letting the band snap your hand back uncontrolled.']);
};
