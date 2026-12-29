/** Back, traps, rear delts, biceps and forearms. Same fields as push.js. */
export default (X) => {
  // --- vertical pulls ---
  X('pull-up', 'Pull-Up', 'Pull-up bar', 'pullup', {}, 'biceps-long:58 biceps-short:58 rear-delts:46 mid-traps:52 obliques:30 upper-abs:34 mid-lower-chest:24', '3–4 × 5–10', '2–3 min',
    'Your whole bodyweight on your lats. Nothing beats it for back width.',
    ['shoulders|Start by pulling your shoulders down, away from your ears.', 'elbows|Drive your elbows towards your hips.', 'chest|Bring your chest to the bar.', 'core|Keep your ribs down and your legs still.'],
    ['Kicking your legs to get up.', 'Stopping halfway down: hang almost straight every rep.']);
  X('chin-up', 'Chin-Up', 'Pull-up bar', 'pullup', { grip: 'sup', w: 0.19 }, 'rear-delts:42 mid-traps:46 upper-abs:36 mid-lower-chest:28 forearms:60 lower-traps:62', '3–4 × 5–10', '2–3 min',
    'The underhand grip brings your biceps in, so most people get more reps than with pull-ups.',
    ['hands|Palms towards you, hands shoulder-width.', 'elbows|Pull your elbows down in front of your ribs.', 'chest|Lift your chest to the bar.', 'shoulders|Lower slowly to an almost straight arm.'],
    ['Curling yourself up with only your arms.', 'Craning your chin over the bar.']);
  X('neutral-pull-up', 'Neutral-Grip Pull-Up', 'Pull-up bar', 'pullup', { grip: 'neut', w: 0.24 }, 'lats:94 biceps-long:62 biceps-short:62 brachialis:76 rear-delts:44 mid-traps:48 lower-traps:66 upper-abs:34 forearms:60', '3–4 × 5–10', '2–3 min',
    'Palms facing each other: for many people the most comfortable grip.',
    ['hands|Palms towards each other, about shoulder-width.', 'shoulders|Shoulders down before you pull.', 'elbows|Drive your elbows down to your ribs.', 'chest|Chest up to your hands.'],
    ['Swinging your legs.', 'Stopping before your arms are almost straight.']);
  X('assisted-pull-up', 'Assisted Pull-Up', 'Machine', 'pullup', { grip: 'neut', w: 0.24, assist: true }, 'biceps-long:54 biceps-short:54 brachialis:66 rear-delts:42 mid-traps:46 forearms:50 lower-traps:62', '3–4 × 8–12', '2 min',
    'The machine lifts part of your weight, so you can train a full pull-up today.',
    ['shoulders|Shoulders down before you pull.', 'elbows|Elbows close to your body.', 'chest|Chest up towards the handles.', 'knees|Let the pad push you: do not jump.'],
    ['Using so much help that it gets easy.', 'Half reps at the bottom.']);
  X('neutral-lat-pulldown', 'Neutral-Grip Lat Pulldown', 'Cable', 'pulldown', { grip: 'neut' }, 'biceps-long:52 biceps-short:52 brachialis:62 rear-delts:42 mid-traps:46 forearms:44', '3–4 × 8–12', '2 min',
    'Elbows in front of your body give the lats a long, strong pull.',
    ['chest|Lift your chest towards the handle.', 'elbows|Pull your elbows down to your ribs.', 'shoulders|Let your shoulders rise fully at the top.', 'knees|Lock your thighs under the pad.'],
    ['Leaning far back and rowing it.', 'Letting your elbows drift behind you.']);
  X('wide-lat-pulldown', 'Lat Pulldown', 'Cable', 'pulldown', {}, 'biceps-long:48 biceps-short:48 brachialis:54 rear-delts:46 mid-traps:50 forearms:44', '3–4 × 8–12', '2 min',
    'The pull-up movement with a weight you can choose. Grip width makes little difference.',
    ['hands|Grip a bit wider than your shoulders.', 'chest|Chest up, lean back only slightly.', 'elbows|Pull your elbows down and in.', 'shoulders|Full stretch at the top.'],
    ['Pulling the bar behind your neck.', 'Swinging your torso.']);
  X('reverse-grip-pulldown', 'Underhand Lat Pulldown', 'Cable', 'pulldown', { grip: 'sup', w: 0.19 }, 'biceps-long:64 biceps-short:66 brachialis:60 rear-delts:40 mid-traps:46 forearms:48', '3 × 8–12', '2 min',
    'The chin-up movement on a cable, with a strong biceps share.',
    ['hands|Palms towards you, shoulder-width.', 'elbows|Elbows close to your sides.', 'chest|Bar to your upper chest.'],
    ['Curling the bar with your arms.', 'Rounding your shoulders at the bottom.']);
  X('single-arm-cable-pulldown', 'Single-Arm Cable Pulldown', 'Cable', 'pulldown', { grip: 'one' }, 'biceps-long:46 biceps-short:46 brachialis:56 obliques:36 rear-delts:36 forearms:42', '3 × 10–15 / side', '75 s',
    'One side at a time gives the lat a longer stretch and a stronger squeeze.',
    ['shoulders|Let the cable pull your shoulder up first.', 'elbows|Drive your elbow to your hip pocket.', 'core|Bend slightly towards the working side at the bottom.'],
    ['Twisting your torso.', 'Pulling with your hand instead of your elbow.']);
  X('straight-arm-pulldown', 'Straight-Arm Pulldown', 'Cable', 'arc', { s: [0.06, 0.42, 0.9], e: [0.07, -1, 0.25], axis: [[0, 1, 0], [0, 0, 1]], flex: [12, 10], bendTo: -1, load: 'rope', pulley: [0, 2.02, 1.05], lean: 22 }, 'triceps-long:52 rear-delts:36 upper-abs:36 serratus:30 lower-traps:40', '3 × 12–15', '75 s',
    'Isolates the lats: your biceps cannot help.',
    ['elbows|Arms long, elbows softly bent and fixed.', 'hands|Sweep the rope down to your thighs.', 'core|Lean forward and keep your ribs down.'],
    ['Bending your elbows into a pushdown.', 'Standing too close to the stack.']);
  X('db-pullover', 'Dumbbell Pullover', 'Dumbbell', 'pullover', {}, 'mid-lower-chest:60 triceps-long:56 upper-chest:44 upper-abs:26', '3 × 10–15', '90 s',
    'Loads the lats and chest in a deep stretch behind your head.',
    ['elbows|Keep a slight, fixed bend in your elbows.', 'hands|Lower behind your head until you feel the stretch.', 'core|Keep your ribs down.'],
    ['Bending your elbows to go lower.', 'Lifting your lower back off the bench.']);

  // --- rows ---
  X('seated-cable-row', 'Seated Cable Row', 'Cable', 'cableRow', {}, 'biceps-long:50 biceps-short:50 brachialis:60 rear-delts:56 lower-back:46 forearms:48 upper-traps:44 lower-traps:62', '3–4 × 8–12', '2 min',
    'A close grip keeps your elbows low and shares the work between lats and mid-back.',
    ['shoulders|Reach forward and let your shoulder blades spread.', 'elbows|Pull your elbows past your ribs.', 'chest|Finish tall, chest up.', 'lowerback|Move from the hips, not by rounding.'],
    ['Rocking back and forth with your whole body.', 'Shrugging as you pull.']);
  X('seated-cable-row-wide', 'Wide-Grip Cable Row', 'Cable', 'cableRow', { grip: 'wide' }, 'lats:62 biceps-long:44 biceps-short:44 brachialis:54 lower-back:44 forearms:46 upper-traps:52 lower-traps:66', '3–4 × 8–12', '2 min',
    'Elbows out: less lat, more mid traps and rear delts.',
    ['elbows|Pull your elbows out to the side.', 'upperback|Squeeze your shoulder blades together.', 'chest|Stay tall.'],
    ['Using momentum from your lower back.', 'Pulling with your hands bent in.']);
  X('high-cable-row', 'High Cable Row', 'Cable', 'pulldown', { lean: [-26, -34], w: 0.44, to: [1.33, 0.17] }, 'lats:78 biceps-long:46 biceps-short:46 brachialis:56 rear-delts:62 mid-traps:74 forearms:44', '3 × 10–15', '90 s',
    'Leaning back turns the pulldown into a row for the lats and lower traps.',
    ['core|Lean back about 30° and stay there.', 'elbows|Pull your elbows down and back.', 'chest|Bar to your lower chest.'],
    ['Swinging to start the weight.', 'Rounding your upper back.']);
  X('chest-supported-row', 'Chest-Supported Row', 'Machine', 'machineRow', {}, 'lats:66 biceps-long:44 biceps-short:44 brachialis:58 upper-traps:54 forearms:46 lower-traps:70', '3–4 × 8–12', '2 min',
    'The pad takes your lower back out, so your mid-back does all the work.',
    ['chest|Keep your chest on the pad.', 'elbows|Row with your elbows out at about 60°.', 'upperback|Squeeze your shoulder blades together for a second.'],
    ['Lifting your chest off the pad.', 'Pulling with your biceps first.']);
  X('machine-row', 'Row Machine, Neutral Grip', 'Machine', 'machineRow', { grip: 'neut' }, 'lats:80 biceps-long:48 biceps-short:48 brachialis:62 rear-delts:58 upper-traps:46 forearms:46 lower-traps:64', '3–4 × 8–12', '2 min',
    'Elbows close to your body for an even mix of lats and mid-back.',
    ['chest|Chest on the pad, reach all the way forward.', 'elbows|Pull your elbows straight back.', 'shoulders|Shoulders low.'],
    ['Cutting the stretch short.', 'Shrugging.']);
  X('machine-high-row', 'High Row Machine', 'Machine', 'machineRow', { grip: 'neut', high: true }, 'biceps-long:50 biceps-short:50 brachialis:60 rear-delts:50 mid-traps:70 forearms:46 lower-traps:66', '3–4 × 8–12', '2 min',
    'Pulling from high to low lines up with the lats and is very stable.',
    ['chest|Chest against the pad.', 'shoulders|Let your arms stretch up and forward.', 'elbows|Drive your elbows down to your hips.'],
    ['Pulling with your elbows wide.', 'Letting the weight stack touch between reps.']);
  X('barbell-row', 'Barbell Row', 'Barbell', 'barRow', {}, 'biceps-long:52 biceps-short:52 brachialis:62 forearms:58 hamstrings-outer:44 hamstrings-inner:44 glute-max:42 upper-traps:58', '3–4 × 6–10', '2–3 min',
    'Heavy work for your whole back: one of the best all-round back exercises tested.',
    ['hips|Hinge until your torso is close to level.', 'lowerback|Back flat and braced.', 'elbows|Pull the bar to your lower ribs.', 'upperback|Squeeze your shoulder blades.'],
    ['Standing up more with every rep.', 'Rounding your lower back.']);
  X('underhand-row', 'Underhand Barbell Row', 'Barbell', 'barRow', { grip: 'sup', w: 0.22, to: [1.08, 0.16], pitch: [56, 50] }, 'lats:81 mid-traps:84 biceps-long:62 biceps-short:64 brachialis:58 rear-delts:58 lower-back:74 forearms:58 lower-traps:66 upper-traps:50 hamstrings-outer:42 hamstrings-inner:42 glute-max:40', '3–4 × 6–10', '2–3 min',
    'Palms up and elbows close: a bit more lats and biceps than the regular row.',
    ['hips|Hinge and keep your torso still.', 'hands|Palms up, hands shoulder-width.', 'elbows|Pull your elbows back along your body.', 'lowerback|Back flat and braced.'],
    ['Curling the bar with your arms.', 'Standing up more with every rep.']);
  X('pendlay-row', 'Pendlay Row', 'Barbell', 'barRow', { floor: true }, 'lats:74 mid-traps:86 biceps-long:46 biceps-short:46 brachialis:58 forearms:56 rear-delts:66 hamstrings-outer:48 hamstrings-inner:48 lower-back:74 upper-traps:56 lower-traps:70', '3–4 × 5–8', '2–3 min',
    'Every rep starts dead on the floor, so there is no swinging.',
    ['hips|Torso level with the floor.', 'lowerback|Brace before every pull.', 'elbows|Pull fast to your lower chest.'],
    ['Lifting your chest to finish the rep.', 'Bouncing the plates.']);
  X('db-row', 'One-Arm Dumbbell Row', 'Dumbbell', 'dbRow', {}, 'biceps-long:48 biceps-short:48 brachialis:62 forearms:56 obliques:44 lower-traps:62 upper-traps:44', '3–4 × 8–12 / side', '90 s',
    'The bench supports your back while one lat works through a long range.',
    ['hands|Support yourself with hand and knee on the bench.', 'elbows|Pull your elbow to your hip, not to your shoulder.', 'shoulders|Let the dumbbell stretch your shoulder down.', 'lowerback|Keep your back flat.'],
    ['Twisting your torso to lift more.', 'Pulling straight up to your chest.']);
  X('incline-db-row', 'Incline Dumbbell Row', 'Dumbbells', 'proneRow', {}, 'mid-traps:89 lats:74 rear-delts:70 lower-traps:70 biceps-long:46 biceps-short:46 brachialis:60 forearms:50 upper-traps:50', '3–4 × 8–12', '2 min',
    'With your chest on the bench, your lower back can rest while your mid-back works.',
    ['chest|Chest on the pad, set at about 40°.', 'shoulders|Let the dumbbells pull your shoulders forward first.', 'elbows|Row towards your hips.', 'upperback|Squeeze your shoulder blades together.'],
    ['Lifting your chest off the pad.', 'Shrugging the weight up.']);
  X('t-bar-row', 'T-Bar Row', 'T-bar', 'tbarRow', {}, 'biceps-long:50 biceps-short:50 brachialis:64 forearms:56 lower-back:70 upper-traps:54 hamstrings-outer:42 hamstrings-inner:42 lower-traps:66', '3–4 × 6–10', '2–3 min',
    'A stable bar path lets you row heavy with a close, neutral grip.',
    ['hips|Hinge and keep your hips back.', 'chest|Pull the handle to your lower chest.', 'elbows|Elbows close to your sides.', 'lowerback|Back flat.'],
    ['Jerking with your legs.', 'Using plates so big that they hit your chest early.']);
  X('inverted-row', 'Inverted Row', 'Smith machine', 'invertedRow', {}, 'lats:72 biceps-long:54 biceps-short:54 brachialis:62 forearms:52 upper-abs:28 glute-max:28 lower-traps:66', '3 × 8–15', '90 s',
    'A bodyweight row that scores high for the mid traps and is easy on your lower back.',
    ['core|One straight line from heels to head.', 'chest|Pull your chest to the bar.', 'upperback|Squeeze your shoulder blades at the top.'],
    ['Letting your hips sag.', 'Leading with your chin.']);

  // --- rear delts and traps ---
  X('cable-face-pull', 'Face Pull', 'Cable', 'facePull', {}, 'biceps-long:32 biceps-short:32 brachialis:44 forearms:28', '3–4 × 12–20', '75 s',
    'Rear delts, mid traps and rotator cuff in one move. Good balance for all your pressing.',
    ['elbows|Pull with your elbows high and wide.', 'hands|Bring your hands beside your ears, knuckles back.', 'shoulders|Squeeze your shoulder blades, do not shrug.'],
    ['Going too heavy and leaning back.', 'Pulling low to your chest.']);
  X('reverse-pec-deck', 'Reverse Pec Deck', 'Machine', 'pecDeck', { reverse: true }, 'side-delts:40 triceps-lateral:22 lower-traps:56', '3–4 × 12–20', '75 s',
    'The highest rear-delt activation of the exercises compared, and very easy to learn.',
    ['chest|Chest on the pad.', 'elbows|Push out with your elbows, arms almost straight.', 'upperback|Stop when your arms are in line with your body.'],
    ['Squeezing your shoulder blades hard: that shifts work to the traps.', 'Swinging the handles.']);
  X('cable-rear-delt-fly', 'Cable Rear Delt Fly', 'Cables', 'arc', { s: [-0.25, 0.06, 1], e: [1, -0.04, -0.12], axis: [[0, 1, 0]], bendTo: -1, flex: [10, 14], load: 'cable', pulley: [-1.05, 1.62, 0.42], gird0: { pro: 10 }, gird1: { pro: -6 } }, 'side-delts:42 mid-traps:66 triceps-long:34 lower-traps:52', '3–4 × 12–20', '75 s',
    'Crossed cables stretch the rear delt across your body and keep tension all the way.',
    ['hands|Cross the cables: left hand, right pulley.', 'elbows|Arms almost straight, sweep out.', 'shoulders|Keep your shoulders low.'],
    ['Bending your elbows into a row.', 'Leaning back.']);
  X('bent-over-reverse-fly', 'Bent-Over Reverse Fly', 'Dumbbells', 'arc', { body: 'hinge', s: [0.05, -0.05, 1], e: [1, 0.05, -0.02], axis: [[0, 1, 0]], bendTo: -1, flex: [14, 16], gird0: { pro: 10 }, gird1: { pro: -8 }, knob: 0.048, w0: 0.055 }, 'side-delts:44 lower-back:44 hamstrings-outer:34 hamstrings-inner:34 lower-traps:56', '3 × 12–20', '75 s',
    'All you need is light dumbbells and a flat back.',
    ['hips|Hinge until your torso is almost level.', 'elbows|Lead with your elbows, softly bent.', 'hands|Raise to the height of your back.'],
    ['Swinging your torso up.', 'Dumbbells that are too heavy.']);
  X('incline-y-raise', 'Incline Y-Raise', 'Dumbbells', 'arc', { body: 'prone', th: 40, s: [0.05, -0.62, 0.78], e: [0.5, 0.86, 0.18], axis: [[0, 0.78, 0.62], [-0.8, 0.5, 0]], flex: [4, 6], knob: 0.045, w0: 0.055, gird1: { pro: -6 } }, 'rear-delts:62 side-delts:56 serratus:44 upper-traps:52', '3 × 12–15', '75 s',
    'Arms overhead in line with the lower trap fibres: the best-tested position for them.',
    ['chest|Chest on a bench at about 40°.', 'hands|Thumbs up, arms in a Y.', 'upperback|Pull your shoulder blades down as you lift.'],
    ['Shrugging towards your ears.', 'Using more than a few kilos.']);
  X('barbell-shrug', 'Barbell Shrug', 'Barbell', 'shrug', {}, 'forearms:62 mid-traps:52 lower-back:30 side-delts:20', '3–4 × 8–15', '90 s',
    'The heaviest direct load for the upper traps.',
    ['shoulders|Lift your shoulders straight up to your ears.', 'elbows|Arms stay long.', 'hands|Use straps if your grip gives out first.'],
    ['Rolling your shoulders.', 'Bending your elbows.']);
  X('dumbbell-shrug', 'Dumbbell Shrug', 'Dumbbells', 'shrug', { impl: 'db', lean: 9 }, 'forearms:62 mid-traps:56 side-delts:20', '3–4 × 10–15', '90 s',
    'Arms at your sides give a freer, longer shrug than the bar.',
    ['shoulders|Shrug up and slightly back.', 'hands|Let the weights hang at your sides.', 'core|Lean forward a little.'],
    ['Short, bouncing reps.', 'Pushing your head forward.']);
  X('farmers-walk', 'Farmer’s Walk', 'Dumbbells', 'carry', {}, 'mid-traps:60 upper-abs:36 calves-soleus:44 glute-med:52 lower-back:56 quads-outer:36', '3 × 30–40 m', '2 min',
    'Heavy holding work for your grip and traps that carries over to daily life.',
    ['chest|Stand tall, chest up.', 'shoulders|Shoulders down and slightly back.', 'feet|Short, quick steps.', 'core|Brace so you do not sway.'],
    ['Leaning forward.', 'Letting the weights swing.']);
  X('dead-hang', 'Dead Hang', 'Pull-up bar', 'deadHang', {}, 'lats:36 forearm-extensors:40 lower-traps:30', '3 × 20–60 s', '90 s',
    'Pure grip endurance and a stretch for your lats and shoulders.',
    ['hands|Wrap your thumbs around the bar.', 'shoulders|Keep your shoulders slightly active.', 'core|Hang still.'],
    ['Holding your breath.', 'Dropping off instead of stepping down.']);

  // --- biceps ---
  X('barbell-curl', 'Barbell Curl', 'Barbell', 'curl', { load: 'bar' }, 'forearms:44 brachialis:74 front-delts:24', '3–4 × 6–12', '90 s',
    'The most weight you can curl, with the palms fully turned up.',
    ['elbows|Elbows stay beside your ribs.', 'wrists|Wrists straight.', 'core|Stand still, no swing.'],
    ['Throwing the bar up with your hips.', 'Letting your elbows drift forward.']);
  X('ez-bar-curl', 'EZ-Bar Curl', 'EZ-bar', 'curl', { load: 'ez' }, 'forearms:42 front-delts:24', '3–4 × 8–12', '90 s',
    'As effective as a straight bar and kinder to your wrists.',
    ['hands|Hold the angled part of the bar.', 'elbows|Keep your elbows at your sides.', 'core|No leaning back.'],
    ['Cutting the bottom half off.', 'Swinging.']);
  X('db-curl', 'Dumbbell Curl', 'Dumbbells', 'curl', { twist: 75, u: [[0.24, -1, -0.02], [0.09, -1, 0.1]] }, 'forearms:42 brachialis:72 front-delts:26', '3–4 × 8–12', '90 s',
    'Turning your palms up as you lift uses both jobs of the biceps.',
    ['hands|Turn your palms up on the way up.', 'elbows|Elbows close to your body.', 'shoulders|Shoulders back and still.'],
    ['Rushing the way down.', 'Lifting your elbows.']);
  X('cable-curl', 'Cable Curl', 'Cable', 'curl', { load: 'cbar', pulley: [0, 0.24, 0.62] }, 'forearms:42 brachialis:74 front-delts:22', '3–4 × 10–15', '75 s',
    'Even tension from the bottom to the top of the curl.',
    ['elbows|Elbows still, slightly in front of your ribs.', 'wrists|Wrists straight.', 'core|Stand tall, one step from the stack.'],
    ['Leaning back.', 'Letting the stack rest between reps.']);
  X('incline-db-curl', 'Incline Dumbbell Curl', 'Dumbbells', 'curl', { body: 'upright', th: 52, u: [[0.26, -1, -0.02], [0.24, -1, 0.04]], flex: [8, 128], roll: 0, inward: -12 }, 'brachialis:68 forearms:40', '3–4 × 8–12', '90 s',
    'Your arms hang behind your body, which stretches the long head from the first rep.',
    ['shoulders|Lie back on a bench at 45–60°, shoulders on the pad.', 'elbows|Upper arms hang straight down.', 'hands|Lower all the way.'],
    ['Letting your elbows swing forward.', 'Sitting up as it gets hard.']);
  X('bayesian-cable-curl', 'Behind-the-Back Cable Curl', 'Cable', 'curl', { load: 'cable', one: true, pulley: [0.24, 0.16, -0.80], u: [[0.10, -1, -0.36], [0.08, -1, -0.02]], flex: [8, 112], body: 'split', lean: 4 }, 'brachialis:68 forearms:40', '3–4 × 10–15 / side', '75 s',
    'Facing away from the cable keeps the stretched biceps under constant tension.',
    ['feet|Step forward so your arm is pulled behind you.', 'elbows|Keep your elbow behind or beside your body.', 'hands|Palm up the whole time.'],
    ['Letting your shoulder roll forward.', 'Turning your torso.']);
  X('preacher-curl', 'Preacher Curl', 'EZ-bar', 'preacherCurl', {}, 'forearms:42', '3–4 × 8–12', '90 s',
    'The pad stops all cheating and loads the bottom, where the lower biceps grows most.',
    ['elbows|Upper arms flat on the pad.', 'hands|Lower slowly to almost straight.', 'shoulders|Keep your armpits on the top of the pad.'],
    ['Bouncing at the bottom.', 'Lifting your elbows at the top.']);
  X('machine-preacher-curl', 'Preacher Curl Machine', 'Machine', 'preacherCurl', { machine: true }, 'forearms:38', '3–4 × 10–15', '75 s',
    'The same position with smooth, even resistance.',
    ['elbows|Line your elbows up with the pivot.', 'hands|Curl all the way up, lower under control.', 'chest|Chest against the pad.'],
    ['Seat too low, so your elbows lift.', 'Letting the stack drop.']);
  X('concentration-curl', 'Concentration Curl', 'Dumbbell', 'concentrationCurl', {}, 'brachialis:66 forearms:36', '3 × 10–15 / side', '60 s',
    'Highest biceps activation in a test of eight popular curls.',
    ['elbows|Elbow against your inner thigh.', 'hands|Palm up, curl towards your shoulder.', 'core|Keep your torso still.'],
    ['Leaning back to lift.', 'Rolling your shoulder forward.']);
  X('spider-curl', 'Spider Curl', 'EZ-bar', 'curl', { body: 'prone', th: 45, u: [[0.04, -1, 0.05], [0.04, -1, 0.05]], flex: [6, 130], load: 'ez' }, 'forearms:40', '3 × 10–15', '75 s',
    'No swinging possible, and the tension is highest at the top.',
    ['chest|Chest on an incline bench.', 'elbows|Upper arms hang straight down.', 'hands|Squeeze at the top.'],
    ['Pulling your elbows back.', 'Going too heavy to reach the top.']);
  X('db-hammer-curl', 'Hammer Curl', 'Dumbbells', 'curl', { roll: 90, u: [[0.21, -1, 0], [0.10, -1, 0.08]] }, 'front-delts:24', '3–4 × 8–12', '90 s',
    'The neutral grip lets you lift heavy and trains the muscles beside the biceps.',
    ['hands|Thumbs up the whole way.', 'elbows|Elbows at your sides.', 'core|No swinging.'],
    ['Turning your palms up halfway.', 'Using your back.']);
  X('cross-body-hammer-curl', 'Cross-Body Hammer Curl', 'Dumbbell', 'curl', { roll: 90, one: true, inward: 30, u: [[0.24, -1, 0.02], [0.16, -1, 0.22]], flex: [10, 128] }, 'biceps-long:72 biceps-short:60 front-delts:24 forearms:58', '3 × 10–12 / side', '75 s',
    'Curling across your body keeps the forearm in line with the brachialis.',
    ['hands|Curl towards your opposite shoulder, thumb up.', 'elbows|Keep your elbow close.', 'shoulders|Shoulder stays back.'],
    ['Swinging the dumbbell across.', 'Turning your body.']);
  X('cable-hammer-curl', 'Rope Hammer Curl', 'Cable', 'curl', { load: 'rope', pulley: [0, 0.24, 0.75], roll: 90 }, 'biceps-long:76 biceps-short:66 front-delts:22', '3–4 × 10–15', '75 s',
    'Constant tension in the neutral grip.',
    ['hands|Hold the rope with your thumbs up.', 'elbows|Elbows fixed at your sides.', 'core|Stand tall.'],
    ['Letting your elbows move forward.', 'Leaning back.']);
  X('reverse-ez-curl', 'Reverse EZ-Bar Curl', 'EZ-bar', 'curl', { load: 'ez', roll: 180, flex: [10, 125] }, 'biceps-long:52 biceps-short:48 forearms:44', '3–4 × 10–15', '75 s',
    'Palms down puts your biceps in a weak position, so the brachialis and forearms take over.',
    ['hands|Overhand grip, shoulder-width.', 'wrists|Keep your wrists straight.', 'elbows|Elbows at your sides.'],
    ['Bending your wrists down.', 'Using your normal curl weight.']);
  X('cable-reverse-curl', 'Cable Reverse Curl', 'Cable', 'curl', { load: 'cbar', pulley: [0, 0.24, 0.62], roll: 180, flex: [10, 122] }, 'biceps-long:50 biceps-short:46 forearms:42', '3 × 12–15', '60 s',
    'The reverse curl with smooth tension from the cable.',
    ['hands|Palms down, thumbs around the bar.', 'wrists|Wrists straight.', 'elbows|Elbows still.'],
    ['Flaring your elbows.', 'Leaning back.']);

  // --- forearms ---
  X('barbell-wrist-curl', 'Wrist Curl', 'Barbell', 'wristCurl', {}, '', '3–4 × 12–20', '60 s',
    'The direct exercise for the inside of your forearm.',
    ['elbows|Forearms flat on your thighs.', 'hands|Let the bar roll to your fingers, then curl up.', 'wrists|Only your wrists move.'],
    ['Lifting your forearms.', 'Skipping the stretch.']);
  X('db-wrist-curl', 'Dumbbell Wrist Curl', 'Dumbbells', 'wristCurl', { load: 'db' }, '', '3 × 12–20', '60 s',
    'Each wrist moves freely, which often feels better than a bar.',
    ['elbows|Forearms on your thighs, palms up.', 'wrists|Slow, full movement.'],
    ['Rushing.', 'Using your arms.']);
  X('reverse-wrist-curl', 'Reverse Wrist Curl', 'Dumbbells', 'wristCurl', { palm: 'down', load: 'db' }, '', '3 × 15–20', '60 s',
    'The direct exercise for the back of your forearm. Also useful against elbow trouble.',
    ['elbows|Forearms on your thighs, palms down.', 'hands|Lift the back of your hand.', 'wrists|Lower slowly.'],
    ['Too heavy: this muscle is small.', 'Lifting your elbows.']);

  // --- more vertical pulls ---
  X('wide-pull-up', 'Wide-Grip Pull-Up', 'Pull-up bar', 'pullup', { w: 0.46 }, 'lats:92 lower-traps:70 mid-traps:60 brachialis:62 biceps-long:46 biceps-short:46 rear-delts:46 forearms:60 upper-abs:28', '3–4 × 5–10', '2–3 min',
    'Harder than a normal grip, with about the same work for your lats. Pick the width that feels best.',
    ['hands|Grip a hand-width outside your shoulders.', 'chest|Bring your chest towards the bar.', 'elbows|Drive your elbows down to your sides.'],
    ['Half reps because the grip is too wide.', 'Kicking with your legs.']);
  X('weighted-pull-up', 'Weighted Pull-Up', 'Dip belt', 'pullup', { belt: true }, 'lats:96 lower-traps:72 mid-traps:62 brachialis:72 biceps-long:54 biceps-short:54 rear-delts:48 forearms:70 upper-abs:32', '3–4 × 4–8', '2–3 min',
    'Once you can do ten clean pull-ups, extra weight keeps you growing.',
    ['hips|Hang the plate from a belt, close to your body.', 'elbows|Drive your elbows down and back.', 'chest|Start every rep from a full hang.'],
    ['Adding weight before your technique is solid.', 'Letting the plate swing.']);
  X('scapular-pull-up', 'Scapular Pull-Up', 'Pull-up bar', 'scapPull', {}, 'lower-traps:80 lats:54 mid-traps:52 forearms:60 serratus:34', '3 × 8–12', '60 s',
    'A few centimetres of movement that teach your shoulder blades to start every pull-up.',
    ['elbows|Keep your arms straight.', 'shoulders|Pull your shoulders down, away from your ears.', 'chest|Lift your chest slightly.'],
    ['Bending your elbows.', 'Swinging to get higher.']);
  X('mag-pulldown', 'Shoulder-Width Neutral Pulldown', 'Cable', 'pulldown', { grip: 'mag' }, 'lats:93 lower-traps:64 mid-traps:62 brachialis:66 biceps-long:50 biceps-short:48 rear-delts:46 forearms:42', '3–4 × 8–12', '2 min',
    'Palms facing each other at shoulder width: a strong pull and a comfortable path for most shoulders.',
    ['hands|Hands at shoulder width, palms facing in.', 'elbows|Pull your elbows down to your hips.', 'chest|Keep your chest up.'],
    ['Leaning far back and rowing it.', 'Letting the stack pull your shoulders up without control.']);
  X('kneeling-single-arm-pulldown', 'Half-Kneeling Pulldown', 'Cable', 'kneelPulldown', {}, 'lats:91 lower-traps:58 brachialis:56 biceps-long:46 biceps-short:44 mid-traps:50 rear-delts:44 obliques:38', '3 × 10–12 / side', '60–90 s',
    'The cable comes from high in front of you, right in line with the lat fibres.',
    ['knees|Kneel on the side that pulls.', 'elbows|Drive your elbow down to your back pocket.', 'core|Keep your chest facing the pulley.'],
    ['Turning your body along.', 'Pulling with your biceps first.']);

  // --- more rows ---
  X('single-arm-cable-row', 'Single-Arm Cable Row', 'Cable', 'cableRow', { one: true }, 'lats:86 mid-traps:80 rear-delts:58 brachialis:54 biceps-long:44 biceps-short:44 lower-traps:56 obliques:36 forearms:36', '3 × 10–12 / side', '60–90 s',
    'A long reach forward and a full pull back, one side at a time.',
    ['shoulders|Let your shoulder reach forward at the start.', 'elbows|Pull your elbow past your side.', 'core|Turn as little as possible.'],
    ['Yanking with your lower back.', 'Shrugging your shoulder up.']);
  X('underhand-cable-row', 'Underhand Cable Row', 'Cable', 'cableRow', { grip: 'sup' }, 'lats:84 mid-traps:78 biceps-long:60 biceps-short:60 brachialis:50 rear-delts:48 lower-traps:56 forearms:40', '3–4 × 8–12', '90 s',
    'Palms up keep your elbows close and let your biceps help more.',
    ['hands|Palms up, hands at shoulder width.', 'elbows|Pull your elbows along your ribs.', 'chest|Sit tall and bring the bar to your belly.'],
    ['Curling the bar instead of rowing it.', 'Rocking back and forth.']);
  X('smith-row', 'Smith Machine Row', 'Smith machine', 'barRow', { impl: 'smith' }, 'mid-traps:88 lats:78 rear-delts:64 lower-traps:70 lower-back:66 brachialis:52 biceps-long:42 biceps-short:42 forearms:46', '3–4 × 8–12', '2 min',
    'The fixed path lets you think only about your back.',
    ['hips|Hinge until your back is close to level.', 'elbows|Pull your elbows up and back.', 'chest|Bring the bar to your lower ribs.'],
    ['Standing too far from the bar.', 'Rising up to finish the rep.']);
  X('db-bent-over-row', 'Bent-Over Dumbbell Row', 'Dumbbells', 'barRow', { impl: 'db', w: 0.27, to: [1.10, 0.06] }, 'mid-traps:86 lats:82 rear-delts:64 lower-traps:70 lower-back:70 brachialis:56 biceps-long:44 biceps-short:44 forearms:50', '3–4 × 8–12', '2 min',
    'Your hands can turn freely and pull further back than with a bar.',
    ['hips|Hinge and keep your back flat.', 'elbows|Pull your elbows towards your hips.', 'shoulders|Squeeze your shoulder blades together at the top.'],
    ['Rounding your back.', 'Standing up a little more with each rep.']);
  X('seal-row', 'Seal Row', 'Barbell', 'sealRow', {}, 'mid-traps:93 lats:78 rear-delts:73 lower-traps:70 brachialis:58 biceps-long:44 biceps-short:44 forearms:48', '3–4 × 8–12', '2 min',
    'Lying flat on a high bench removes all swing. Only your upper back can move the bar.',
    ['chest|Keep your chest on the bench.', 'elbows|Pull until the bar meets the bench.', 'shoulders|Let your shoulder blades spread at the bottom.'],
    ['Lifting your chest off the bench.', 'Slamming the bar into the bench.']);
  X('chest-supported-t-bar', 'Chest-Supported T-Bar Row', 'Machine', 'chestTbar', {}, 'mid-traps:93 lats:82 rear-delts:68 lower-traps:70 brachialis:58 biceps-long:46 biceps-short:46 forearms:46', '3–4 × 8–12', '2 min',
    'The heavy T-bar row, but the pad takes the strain off your lower back.',
    ['chest|Keep your chest on the pad.', 'elbows|Drive your elbows up and back.', 'feet|Stand firmly, legs almost straight.'],
    ['Pushing off the pad to cheat.', 'Shortening the stretch at the bottom.']);
  X('meadows-row', 'Meadows Row', 'Landmine', 'meadows', {}, 'lats:82 mid-traps:83 rear-delts:70 lower-traps:62 brachialis:52 biceps-long:42 biceps-short:40 forearms:58 lower-back:48', '3 × 8–12 / side', '90 s',
    'One arm rows the end of a landmine bar. The elbow travels high and wide, good for the upper back.',
    ['feet|Stagger your feet and rest your free arm on your front knee.', 'hands|Hold the end of the bar, palm facing back.', 'elbows|Pull your elbow up and slightly out.'],
    ['Twisting your torso to lift more.', 'Standing too far from the bar.']);
  X('renegade-row', 'Renegade Row', 'Dumbbells', 'renegade', {}, 'mid-traps:68 lats:66 obliques:74 upper-abs:62 lower-abs:54 rear-delts:52 serratus:52 brachialis:40', '3 × 6–10 / side', '90 s',
    'A row and a plank in one. The real work is not letting your hips turn.',
    ['feet|Set your feet wide for balance.', 'core|Keep your hips level with the floor.', 'elbows|Pull your elbow to your hip.'],
    ['Turning your hips open.', 'Rushing the reps.']);
  X('wide-incline-db-row', 'Wide Incline Dumbbell Row', 'Dumbbells', 'proneRow', { wide: true, end: [0.44, 1.16, 0.17] }, 'mid-traps:90 rear-delts:80 lower-traps:66 lats:48 brachialis:50 biceps-long:34 biceps-short:34 forearms:38', '3–4 × 10–15', '90 s',
    'Elbows out to the side move the work from your lats to your upper back and rear delts.',
    ['chest|Chest on the bench the whole set.', 'elbows|Row with your elbows wide.', 'shoulders|Squeeze your shoulder blades together.'],
    ['Letting your elbows drop to your sides.', 'Going too heavy to hold the top.']);
  X('suspension-row', 'Suspension Row', 'Suspension trainer', 'invertedRow', { straps: true, h: 1.02 }, 'mid-traps:81 lats:70 rear-delts:66 lower-traps:64 brachialis:54 biceps-long:46 biceps-short:46 forearms:48 upper-abs:28', '3 × 10–20', '60–90 s',
    'Walk your feet forward to make it harder, back to make it easier.',
    ['core|Keep your body in one straight line.', 'elbows|Pull your elbows close past your ribs.', 'chest|Bring your chest to the handles.'],
    ['Letting your hips sag.', 'Shrugging your shoulders.']);

  // --- more rear delts and traps ---
  X('incline-reverse-fly', 'Incline Reverse Fly', 'Dumbbells', 'arc', { body: 'prone', th: 32, s: [0.05, -0.30, 1], e: [1, 0.06, 0.02], axis: [[0, 1, 0.3], [0, 1, 0]], bendTo: -1, flex: [12, 16], gird0: { pro: 10 }, gird1: { pro: -8 }, knob: 0.045, w0: 0.052 }, 'rear-delts:88 mid-traps:80 lower-traps:68 rotator-cuff:68 side-delts:34', '3–4 × 12–20', '60 s',
    'The reverse fly without a tired lower back: the bench carries you.',
    ['chest|Keep your chest on the bench.', 'elbows|Soft elbows, sweep out to the side.', 'hands|Stop when your arms are level with your back.'],
    ['Using weights you have to swing.', 'Pulling your elbows back like a row.']);
  X('band-pull-apart', 'Band Pull-Apart', 'Resistance band', 'arc', { load: 'band', s: [0.22, 0.02, 1], e: [1, 0.02, 0.06], axis: [[-0.6, 0.8, 0], [0, 1, 0]], bendTo: -1, flex: [6, 8], gird0: { pro: 10 }, gird1: { pro: -10 } }, 'rear-delts:74 mid-traps:74 rotator-cuff:66 lower-traps:58 side-delts:28', '3 × 15–25', '45 s',
    'Light, quick and easy on your joints. Ideal as a warm-up or between presses.',
    ['hands|Pull the band apart until it touches your chest.', 'elbows|Keep your arms almost straight.', 'shoulders|Shoulders down, blades together.'],
    ['Shrugging your shoulders.', 'Arching your lower back.']);
  X('trap-bar-shrug', 'Trap-Bar Shrug', 'Trap bar', 'shrug', { impl: 'trap' }, 'upper-traps:94 mid-traps:56 forearms:76 neck:46 lower-back:40', '3–4 × 8–15', '90 s',
    'The weight hangs at your sides, so you can load heavily without the bar rubbing your thighs.',
    ['shoulders|Lift your shoulders straight up to your ears.', 'elbows|Arms stay long.', 'hands|Hold for a second at the top.'],
    ['Rolling your shoulders.', 'Bouncing from your knees.']);
  X('cable-shrug', 'Cable Shrug', 'Cable', 'shrug', { impl: 'cable', lean: 0 }, 'upper-traps:91 mid-traps:52 forearms:60 neck:42', '3 × 12–15', '60–90 s',
    'The cable pulls evenly from bottom to top, with no plates to load.',
    ['shoulders|Shrug up and slightly back.', 'elbows|Keep your arms straight.', 'feet|Stand close to the pulley.'],
    ['Pulling with your arms.', 'Dropping the weight stack.']);
  X('smith-shrug', 'Smith Machine Shrug', 'Smith machine', 'shrug', { impl: 'smith' }, 'upper-traps:93 mid-traps:54 forearms:70 neck:44', '3–4 × 10–15', '90 s',
    'A fixed bar means all your attention can go to the squeeze at the top.',
    ['shoulders|Lift straight up, hold, lower slowly.', 'elbows|Arms long and relaxed.', 'hands|Use straps if your grip gives out first.'],
    ['Moving only a few centimetres.', 'Pushing your head forward.']);
  X('overhead-carry', 'Overhead Carry', 'Dumbbells', 'carry', { over: true }, 'upper-traps:74 serratus:70 front-delts:58 side-delts:52 upper-abs:48 obliques:56 triceps-lateral:40 lower-traps:56', '3 × 20–40 m', '90 s',
    'Walking with your arms overhead trains your shoulders to stay stable.',
    ['elbows|Lock your elbows, upper arms next to your ears.', 'core|Ribs down, do not lean back.', 'feet|Take short, calm steps.'],
    ['Letting the weights drift forward.', 'Arching your lower back.']);

  // --- more biceps and forearms ---
  X('drag-curl', 'Drag Curl', 'Barbell', 'curl', { load: 'bar', u: [[0.06, -1, 0.02], [0.10, -0.86, -0.62]], flex: [14, 124] }, 'biceps-long:88 biceps-short:82 brachialis:60 rear-delts:30 forearms:40', '3 × 8–12', '60–90 s',
    'Drag the bar up along your body. Your elbows move back, which keeps the long head stretched.',
    ['hands|Keep the bar in touch with your shirt.', 'elbows|Pull your elbows back as the bar rises.', 'shoulders|Do not shrug.'],
    ['Letting the bar swing away from you.', 'Using your normal curl weight: go lighter.']);
  X('seated-db-curl', 'Seated Dumbbell Curl', 'Dumbbells', 'curl', { body: 'upright', th: 84, twist: 75, inward: -8, u: [[0.38, -1, 0], [0.2, -1, 0.1]] }, 'biceps-long:88 biceps-short:87 brachialis:66 forearms:40', '3–4 × 8–12', '60–90 s',
    'The backrest stops you from swinging, so your biceps do every rep.',
    ['elbows|Keep your elbows at your sides.', 'wrists|Turn your palms up on the way up.', 'shoulders|Back against the pad.'],
    ['Leaning forward to start the rep.', 'Stopping before your arms are straight.']);
  X('incline-hammer-curl', 'Incline Hammer Curl', 'Dumbbells', 'curl', { body: 'upright', th: 52, u: [[0.26, -1, -0.02], [0.24, -1, 0.04]], flex: [8, 120], roll: 90, inward: -10 }, 'brachialis:91 biceps-long:86 biceps-short:68 forearms:52 forearm-extensors:56', '3 × 8–12', '60–90 s',
    'The stretch of an incline curl with the neutral grip of a hammer curl.',
    ['hands|Palms face each other, thumbs up.', 'elbows|Let your arms hang straight down.', 'shoulders|Keep your shoulders back on the bench.'],
    ['Bringing your elbows forward.', 'Swinging out of the bottom.']);
  X('db-preacher-curl', 'Dumbbell Preacher Curl', 'Dumbbell', 'preacherCurl', { load: 'db', one: true }, 'biceps-short:93 biceps-long:82 brachialis:82 forearms:38', '3 × 8–12 / side', '60 s',
    'The preacher curl, one arm at a time. Loads the biceps hard near full stretch.',
    ['elbows|Keep your upper arm flat on the pad.', 'hands|Lower until your arm is almost straight.', 'shoulders|Sit so your armpit rests on the edge.'],
    ['Dropping into the bottom.', 'Lifting your elbow off the pad.']);
  X('hammer-preacher-curl', 'Hammer Preacher Curl', 'Dumbbell', 'preacherCurl', { load: 'db', one: true, roll: 90 }, 'brachialis:91 biceps-short:74 biceps-long:74 forearms:52 forearm-extensors:56', '3 × 8–12 / side', '60 s',
    'A neutral grip on the preacher pad: strict work for brachialis and forearm.',
    ['hands|Thumb up from start to finish.', 'elbows|Upper arm stays on the pad.', 'wrists|Keep your wrist straight.'],
    ['Turning your palm up halfway.', 'Bouncing at the bottom.']);
  X('reverse-barbell-curl', 'Reverse Barbell Curl', 'Barbell', 'curl', { load: 'bar', roll: 180, flex: [10, 122] }, 'brachialis:87 forearm-extensors:85 biceps-long:56 biceps-short:48 forearms:44', '3 × 10–15', '60 s',
    'Palms down weaken the biceps, so the brachialis and the top of your forearm take over.',
    ['hands|Overhand grip at shoulder width.', 'wrists|Keep your wrists straight.', 'elbows|Elbows stay at your sides.'],
    ['Letting your wrists drop.', 'Swinging your body.']);
  X('high-cable-curl', 'High Cable Curl', 'Cables', 'curl', { load: 'cable', pulley: [1.12, 1.62, 0.04], u: [[1, 0.03, 0.10], [1, 0.05, 0.10]], hinge: [0.04, -0.1, 1], flex: [10, 128] }, 'biceps-short:86 biceps-long:78 brachialis:66 forearms:32 side-delts:28', '3 × 12–15', '60 s',
    'Arms out like a front double biceps pose. A strong squeeze, less stretch.',
    ['elbows|Keep your upper arms level and still.', 'hands|Curl towards your ears.', 'shoulders|Shoulders down.'],
    ['Letting your elbows sink.', 'Pulling with your back.']);
  X('barbell-reverse-wrist-curl', 'Barbell Reverse Wrist Curl', 'Barbell', 'wristCurl', { palm: 'down' }, 'forearm-extensors:92 forearms:24', '3 × 15–20', '45–60 s',
    'Both hands on one light bar: the simplest way to load the top of your forearms.',
    ['elbows|Rest your forearms on your thighs.', 'hands|Let your hands hang, then lift your knuckles.', 'wrists|Only your wrists move.'],
    ['Too much weight: the bar alone is often enough.', 'Lifting your forearms.']);
  X('cable-wrist-curl', 'Cable Wrist Curl', 'Cable', 'wristCurl', { load: 'cable' }, 'forearms:92 forearm-extensors:18', '3 × 12–20', '45–60 s',
    'The low cable keeps pulling, also at the top where a barbell gets easy.',
    ['elbows|Rest your forearms on your thighs.', 'hands|Let the bar roll to your fingers.', 'wrists|Curl up as far as you can.'],
    ['Using your arms to pull.', 'Skipping the bottom of the movement.']);
  X('behind-back-wrist-curl', 'Behind-the-Back Wrist Curl', 'Barbell', 'wristBack', {}, 'forearms:91 upper-traps:30', '3 × 12–20', '45–60 s',
    'Standing with the bar behind you, you can go heavy without tiring your elbows.',
    ['hands|Hold the bar behind you, palms facing back.', 'wrists|Curl the bar up with your wrists.', 'elbows|Arms stay straight.'],
    ['Bending your elbows.', 'Bouncing the bar off your legs.']);
  X('wrist-roller', 'Wrist Roller', 'Wrist roller', 'wristRoller', {}, 'forearm-extensors:86 forearms:80 front-delts:46 side-delts:26', '3 × 1–2 times up and down', '60–90 s',
    'Roll the weight up and slowly back down. Works both sides of your forearms.',
    ['hands|Roll with one hand after the other.', 'elbows|Arms straight in front of you.', 'shoulders|Rest your arms on a rack if your shoulders give out first.'],
    ['Letting the weight drop on the way down.', 'Turning with your whole arm.']);

  // --- expanded pull ---
  X('kelso-shrug', 'Incline Chest-Supported Kelso Shrug', 'Dumbbells', 'kelsoShrug', {}, 'mid-traps:94 lower-traps:82 rear-delts:64 upper-traps:52 forearms:54', '3–4 × 10–15', '90 s',
    'Heavy horizontal shrugs on an incline bench isolate the mid and lower traps without your arms or lower back fatiguing first.',
    ['chest|Keep your chest flat against a 35–40° incline bench.', 'elbows|Leave your arms hanging straight: never bend your elbows to row.', 'upperback|Let your shoulder blades spread wide at the bottom, then squeeze them together and pause.'],
    ['Bending your elbows and turning it into a short row.', 'Shrugging up towards your ears instead of pulling your blades back.']);
  X('cable-y-raise', 'Standing Cable Y-Raise', 'Cables', 'cableYRaise', {}, 'lower-traps:93 rear-delts:76 mid-traps:74 rotator-cuff:68 side-delts:52 serratus:44', '3 × 12–15', '60–75 s',
    'Crossed low cables keep steady tension on the lower traps and rear delts from the very bottom of the Y-shaped arc.',
    ['hands|Cross the low cables in front of your thighs and lead with your thumbs back.', 'shoulders|Sweep up and out into a wide Y while keeping your shoulders away from your ears.', 'core|Stand tall and brace so your lower back stays still.'],
    ['Leaning back to heave the cables overhead.', 'Pulling straight out to the sides instead of into an angled Y.']);
  X('cable-pullover', 'Kneeling Cable Pullover', 'Cable', 'kneelPullover', {}, 'lats:89 serratus:62 triceps-long:56 upper-abs:42 lower-traps:44 mid-lower-chest:32', '3–4 × 10–15', '75 s',
    'Kneeling under a high pulley stretches the lats further overhead than standing pulldowns while isolating shoulder extension.',
    ['elbows|Keep a slight, fixed bend in your elbows from full stretch to finish.', 'shoulders|Reach long overhead to stretch your lats, then sweep the bar down to your thighs.', 'core|Keep your ribs down and hips steady over your knees.'],
    ['Bending your elbows into a triceps pushdown.', 'Sitting back onto your heels to use body weight.']);
  X('gorilla-row', 'Alternating Kettlebell Gorilla Row', 'Kettlebell', 'gorillaRow', {}, 'lats:85 mid-traps:84 lower-back:76 rear-delts:68 forearms:64 lower-traps:64 brachialis:58 obliques:54 hamstrings-outer:46 hamstrings-inner:46 glute-max:44 biceps-long:44 biceps-short:44', '3–4 × 8–12 / side', '90 s',
    'Pushing down into the grounded kettlebell braces your spine while the other arm rows through a strong anti-rotation pull.',
    ['feet|Take a wide stance with both kettlebells between your feet.', 'lowerback|Hinge flat-backed and push firmly down into the resting handle.', 'elbows|Row the working bell back towards your hip without twisting your shoulders.'],
    ['Rounding your lower back to reach the handles.', 'Twisting your torso up on every pull.']);
  X('zottman-curl', 'Dumbbell Zottman Curl', 'Dumbbells', 'zottmanCurl', {}, 'brachialis:90 forearm-extensors:86 biceps-short:85 biceps-long:84 forearms:64', '3 × 8–12', '75–90 s',
    'Curling palms-up trains the biceps at full strength, then flipping palms-down overloads the brachialis and forearm extensors on the way down.',
    ['hands|Curl up with palms facing up, then rotate palms down at the top.', 'wrists|Keep your wrists straight during the slow palms-down lowering.', 'elbows|Pin your elbows beside your ribs the whole set.'],
    ['Dropping the dumbbells quickly on the palms-down eccentric.', 'Swinging your hips to start the curl.']);
  X('cable-reverse-wrist-curl', 'Cable Reverse Wrist Curl', 'Cable', 'cableRevWrist', {}, 'forearm-extensors:93 forearms:24 brachialis:32', '3 × 15–20', '60 s',
    'A low cable loads the back of your forearms smoothly through the full wrist range without dropping off at the bottom.',
    ['elbows|Rest your forearms firmly along your thighs with palms facing down.', 'wrists|Lower slowly into full flexion, then lift your knuckles as high as you can.', 'hands|Keep a steady grip without curling your arms.'],
    ['Lifting your forearms off your thighs to help.', 'Using too much weight and rushing the lowering.']);
  X('suspension-face-pull', 'Suspension Face Pull', 'Suspension trainer', 'suspFacePull', {}, 'rear-delts:86 rotator-cuff:84 mid-traps:84 lower-traps:78 forearms:44 upper-abs:34 brachialis:36', '3 × 12–15', '60–75 s',
    'Pulling high and wide on suspension straps builds rear delts, external rotators and upper back using only bodyweight.',
    ['core|Hold one straight line from heels to head as you lean back.', 'elbows|Pull your elbows high and wide to shoulder height.', 'hands|Finish with your knuckles beside your ears and shoulder blades squeezed.'],
    ['Dropping your elbows low into a regular suspension row.', 'Letting your hips sag or stepping so steep that you lose form.']);
  X('kettlebell-high-pull', 'Kettlebell High Pull', 'Kettlebell', 'kbHighPull', {}, 'upper-traps:86 rear-delts:72 side-delts:70 glute-max:72 forearms:66 mid-traps:64 hamstrings-outer:56 hamstrings-inner:54 lower-back:60', '3–4 × 8–12', '90 s',
    'Combines a crisp hip drive with a high-elbow pull to load the upper traps, rear delts and posterior chain together.',
    ['hips|Hinge back cleanly, then drive your hips tall to launch the bell.', 'elbows|Lead with your elbows high and wide up to shoulder height.', 'shoulders|Finish with the bell near your upper chest and ribs braced.'],
    ['Squatting straight down instead of hinging at the hips.', 'Letting your wrists bend or shrugging before your hips extend.']);

  // --- expanded pull (round 2) ---
  X('weighted-chin-up', 'Weighted Chin-Up', 'Dip belt', 'pullup', { grip: 'sup', w: 0.19, belt: true }, 'lats:95 biceps-short:84 biceps-long:84 brachialis:82 forearms:72 lower-traps:66 mid-traps:50 rear-delts:44 upper-abs:38', '3–4 × 4–8', '2–3 min',
    'Adding external weight to the underhand pull-up creates one of the heaviest compound builders for both lats and biceps.',
    ['hands|Take a shoulder-width palms-up grip and wrap your thumbs tightly.', 'hips|Hang the weight securely close to your hips so it stays still.', 'elbows|Drive your elbows down towards your ribs until your chest meets the bar.', 'shoulders|Lower all the way to a controlled near-straight hang every rep.'],
    ['Cutting the bottom stretch short to handle heavier plates.', 'Kicking your legs or swinging the hanging plate.']);
  X('machine-pullover', 'Pullover Machine', 'Machine', 'machinePullover', {}, 'lats:94 serratus:66 triceps-long:62 mid-lower-chest:56 upper-chest:40 upper-abs:34 lower-traps:44', '3–4 × 8–15', '90 s',
    'Loads pure shoulder extension through a full 150° arc directly at the elbows, taking your biceps completely out of lat training.',
    ['elbows|Align your shoulders with the machine pivot and press your elbows firmly into the pads.', 'shoulders|Allow a full overhead stretch before sweeping your elbows down towards your thighs.', 'core|Keep your lower back anchored to the pad throughout the arc.'],
    ['Pulling with your hands instead of driving through the elbow pads.', 'Arching your lower back off the pad at full stretch.']);
  X('single-arm-cable-rear-delt', 'Single-Arm Cable Rear Delt Fly', 'Cable', 'arc', { s: [-0.36, 0.04, 0.96], e: [1, -0.04, -0.18], axis: [[0, 1, 0]], bendTo: -1, flex: [10, 14], load: 'cable', one: true, pulley: [-1.05, 1.48, 0.42], gird0: { pro: 12 }, gird1: { pro: -8 } }, 'rear-delts:93 mid-traps:68 rotator-cuff:72 lower-traps:54 side-delts:42 obliques:34 triceps-long:32', '3–4 × 12–15 / side', '60 s',
    'Working one arm across the body lengthens the rear delt further than bilateral flyes while keeping constant cable tension.',
    ['hands|Start with your arm reaching across your chest in line with the cable.', 'elbows|Hold a soft, fixed bend and sweep smoothly out and slightly back.', 'core|Keep your chest square so your torso does not twist along.'],
    ['Bending your elbow into a one-arm row.', 'Shrugging your shoulder up as you finish the sweep.']);
  X('powell-raise', 'Dumbbell Powell Raise', 'Dumbbell', 'powellRaise', {}, 'rear-delts:90 rotator-cuff:78 mid-traps:76 lower-traps:62 side-delts:44', '3 × 10–15 / side', '60 s',
    'Side-lying on a bench lets the arm drop below your torso for a deep horizontal-adduction stretch across the rear delt and cuff.',
    ['shoulders|Lie squarely on your side with your chest facing forward over the edge of the bench.', 'elbows|Keep your working arm straight and sweep the dumbbell smoothly up to vertical.', 'core|Do not roll backward onto your upper back to lift the weight.'],
    ['Using a heavy dumbbell and swinging it up with torso rotation.', 'Cutting the bottom stretch short before your arm passes below the bench.']);
  X('prone-trap-3-raise', 'Prone Single-Arm Trap-3 Raise', 'Dumbbell', 'trap3Raise', {}, 'lower-traps:94 rotator-cuff:76 rear-delts:68 mid-traps:74 serratus:48 side-delts:48', '3 × 10–15 / side', '60 s',
    'Raising one light dumbbell along the lower-trap fibre line builds unilateral scapular control and overhead shoulder stability.',
    ['chest|Rest your chest squarely on a 40° bench and support your head on your free forearm.', 'hands|Point your thumb up and raise your straight arm forward at a 35° Y angle.', 'shoulders|Pull your shoulder blade down and back instead of shrugging into your ear.'],
    ['Using too much weight so your upper trap takes over.', 'Lifting straight to the side instead of along the Y angle.']);
  X('hang-power-clean', 'Barbell Hang Power Clean', 'Barbell', 'hangClean', {}, 'upper-traps:90 glute-max:84 hamstrings-outer:76 hamstrings-inner:74 lower-back:80 forearms:76 mid-traps:74 quads-outer:64 quads-inner:62 calves-gastroc:56 front-delts:44', '4 × 3–5', '2–3 min',
    'Explosive triple extension from the hang builds upper-trap, posterior-chain and grip power with a simple, learnable catch.',
    ['hips|Hinge to mid-thigh with a flat back, then drive your hips violently upright.', 'shoulders|Shrug hard and keep the bar close as your elbows rise.', 'elbows|Whip your elbows swiftly under the bar to catch it across your shoulders in a quarter squat.'],
    ['Bending your arms early before your hips finish extending.', 'Catching the bar in your hands with dropped elbows.']);
  X('overhead-barbell-shrug', 'Overhead Barbell Shrug', 'Barbell', 'overheadShrug', {}, 'upper-traps:90 lower-traps:84 serratus:82 mid-traps:62 front-delts:52 side-delts:48 upper-abs:38 lower-back:36', '3–4 × 10–15', '90 s',
    'Shrugging with the bar locked overhead trains the upper traps, lower traps and serratus together in upward scapular rotation.',
    ['elbows|Lock your elbows completely straight with the bar stacked over mid-foot.', 'shoulders|Let your shoulders settle down slightly, then push the bar straight up towards the ceiling.', 'core|Keep your ribs down and glutes braced so your lower back stays neutral.'],
    ['Bending your elbows into a mini overhead press.', 'Leaning backward as you push the bar up.']);
  X('towel-pull-up', 'Towel Pull-Up', 'Pull-up bar', 'towelPullup', {}, 'forearms:93 lats:90 brachialis:84 forearm-extensors:72 biceps-long:64 biceps-short:62 lower-traps:62 mid-traps:54 rear-delts:44 upper-abs:34', '3–4 × 4–10', '2–3 min',
    'Gripping vertical towels demands massive crushing-grip and forearm strength alongside full vertical lat pulling.',
    ['hands|Crush both towels firmly with wrists neutral and thumbs wrapped high.', 'elbows|Drive your elbows down towards your ribs and pull your chest up between your hands.', 'shoulders|Lower slowly to a controlled hang without letting your grip slip.'],
    ['Swinging your legs to beat grip fatigue.', 'Gripping so high that your fingers hook over the bar itself.']);

  // --- expanded pull (v16) ---
  X('cable-swim-pull', 'Dryland Cable Freestyle Swim Pull', 'Cables', 'swimPull', {}, 'lats:90 triceps-long:78 rear-delts:68 serratus:66 mid-traps:62 lower-traps:60 obliques:52 upper-abs:44 forearms:44', '3–4 × 10–15 / side', '75 s',
    'Mirrors the freestyle catch and push-through under constant cable load to build swimming propulsion and lat-triceps endurance.',
    ['hips|Hinge forward to about 50° with a flat back and stable athletic stance.', 'elbows|Start with a high-elbow catch in front, then sweep firmly back past your hip.', 'core|Keep your trunk braced against rotation as your arms alternate smoothly.'],
    ['Dropping your elbow straight down instead of holding a high catch.', 'Standing upright and turning it into a short pushdown.']);
  X('barbell-rear-delt-row', 'Wide-Grip Barbell Rear Delt Row', 'Barbell', 'rearDeltBarRow', {}, 'rear-delts:88 mid-traps:88 lower-traps:68 lats:56 lower-back:66 forearms:52 brachialis:48 upper-traps:56', '3–4 × 8–12', '2 min',
    'A wide grip pulled high to the upper chest shifts a classic bent-over barbell row squarely onto the rear delts and upper back.',
    ['hands|Take a wide overhand grip outside shoulder width.', 'hips|Hinge forward with a flat braced back until your torso is nearly level.', 'elbows|Pull your elbows wide towards shoulder height, bringing the bar to your upper chest.'],
    ['Tucking your elbows close to your ribs so the lats take over.', 'Heaving your torso upright to finish each rep.']);
  X('prone-w-raise', 'Prone Bench W-Raise', 'Dumbbells', 'proneWRaise', {}, 'lower-traps:90 rotator-cuff:88 rear-delts:74 mid-traps:82 side-delts:40', '3 × 12–15', '60 s',
    'Squeezing into a bent-arm W on an incline bench trains lower traps and external rotators together for resilient overhead shoulders.',
    ['chest|Keep your chest flat against a 35° incline bench.', 'elbows|Pull your elbows back at 45° from your sides while turning your thumbs upward.', 'upperback|Draw your shoulder blades down and together, pausing cleanly at the top.'],
    ['Using heavy dumbbells and shrugging into your neck.', 'Letting your wrists drop below elbow height.']);
  X('prone-90-90-db-er', 'Prone 90/90 Dumbbell External Rotation', 'Dumbbells', 'proneCuff90', {}, 'rotator-cuff:92 rear-delts:64 lower-traps:68 mid-traps:56 side-delts:44', '3 × 12–15', '60 s',
    'Face-down 90/90 rotation puts peak gravity load on the posterior rotator cuff right at horizontal external rotation.',
    ['elbows|Hold both upper arms straight out to the sides with elbows bent to 90°.', 'hands|Rotate your light dumbbells smoothly up until your forearms reach level or slightly higher.', 'shoulders|Keep your shoulder blades set down and away from your ears.'],
    ['Using more than a few kilos and jerking the weights up.', 'Letting your elbows drift backward towards your hips.']);
  X('snatch-grip-high-pull', 'Snatch-Grip Barbell High Pull', 'Barbell', 'snatchHighPull', {}, 'upper-traps:93 mid-traps:78 rear-delts:74 side-delts:70 glute-max:78 hamstrings-outer:66 hamstrings-inner:64 lower-back:74 forearms:76 calves-gastroc:48', '4 × 4–6', '2–3 min',
    'Wide-grip hip drive into a high elbow pull builds dense upper traps, rear delts and posterior-chain power in one lift.',
    ['hands|Take a wide snatch grip and keep the bar close against your thighs.', 'hips|Hinge to mid-thigh, then drive your hips powerfully upright.', 'elbows|Shrug hard and pull your elbows high and wide as the bar rises to lower chest height.'],
    ['Bending your arms early before your hips finish driving.', 'Letting the bar swing away from your torso.']);
  X('single-arm-db-shrug', 'Single-Arm Dumbbell Shrug', 'Dumbbell', 'oneArmShrug', {}, 'upper-traps:91 mid-traps:56 forearms:66 obliques:44 neck:44', '3 × 10–15 / side', '60–75 s',
    'Shrugging one heavy dumbbell lets your working shoulder drop further for a deeper stretch while evening out trap asymmetries.',
    ['shoulders|Let your weighted shoulder stretch all the way down, then lift straight towards your ear.', 'elbows|Keep your arm long and relaxed without curling the weight.', 'core|Stand tall and stop your torso from bending away from the dumbbell.'],
    ['Rolling your shoulder in circles instead of lifting straight up.', 'Tilting your head sideways towards the working shoulder.']);
  X('single-arm-straight-arm-pulldown', 'Single-Arm Straight-Arm Pulldown', 'Cable', 'arc', { s: [0.08, 0.50, 0.86], e: [0.10, -1, 0.05], axis: [[0, 1, 0], [0, 0, 1]], flex: [12, 10], bendTo: -1, load: 'cable', one: true, pulley: [0.16, 2.02, 1.05], lean: 20 }, 'lats:88 triceps-long:56 serratus:58 obliques:48 rear-delts:40 upper-abs:38 lower-traps:44', '3 × 10–15 / side', '60 s',
    'Isolates each lat through a long overhead catch-to-hip sweep while your obliques resist twisting towards the stack.',
    ['elbows|Hold a soft, fixed bend in your working arm from top to bottom.', 'shoulders|Reach long towards the high pulley, then sweep the handle smoothly past your hip.', 'core|Lean slightly forward and keep both shoulders square to the stack.'],
    ['Bending your elbow and pressing down with your triceps.', 'Twisting your chest open at the bottom of the sweep.']);
  X('db-radial-deviation', 'Seated Dumbbell Radial Deviation', 'Dumbbell', 'radialDev', {}, 'forearm-extensors:90 forearms:52 brachialis:54', '3 × 12–20 / side', '60 s',
    'Levering a thumb-up dumbbell strengthens the radial wrist extensors and brachioradialis for elbow comfort and gripping sports.',
    ['elbows|Rest your forearm squarely along your thigh with your thumb pointing up.', 'wrists|Lower the weighted end smoothly down, then lever your thumb cleanly upward.', 'hands|Grip near the rear end of the handle so only your wrist moves.'],
    ['Lifting your forearm off your thigh to help.', 'Using a weight so heavy that your wrist twists sideways.']);
};
