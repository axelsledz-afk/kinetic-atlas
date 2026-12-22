/** Quads, hamstrings, glutes, hips and calves. Same fields as push.js. */
export default (X) => {
  // --- squats and presses ---
  X('high-bar-back-squat', 'Barbell Back Squat', 'Barbell', 'squat', {}, 'calves-soleus:42 upper-abs:34 obliques:36 glute-med:48 mid-traps:34 hamstrings-outer:30 hamstrings-inner:30', '3–4 × 5–10', '2–3 min',
    'Trains your quads, glutes and adductors at once. Depth is what makes it work.',
    ['core|Big breath in, brace, then go down.', 'knees|Let your knees travel forward, in line with your toes.', 'hips|Sit down between your legs until your hips reach knee height or lower.', 'feet|Keep your whole foot on the floor.'],
    ['Stopping high: full depth grows the glutes three times more.', 'Letting your knees fall inwards.']);
  X('barbell-front-squat', 'Front Squat', 'Barbell', 'squat', { load: 'front', shank: 38, thigh: 104 }, 'glute-max:78 adductors:76 lower-back:62 upper-abs:40 obliques:36 calves-soleus:42 mid-traps:46 front-delts:34 glute-med:46', '3–4 × 5–8', '2–3 min',
    'The bar in front keeps you upright, so your quads get more and your back less.',
    ['elbows|Elbows high, bar on your shoulders.', 'core|Stay as upright as you can.', 'knees|Knees forward over your toes.', 'feet|Heels stay down.'],
    ['Dropping your elbows.', 'Holding the bar in your hands instead of on your shoulders.']);
  X('smith-squat', 'Smith Machine Squat', 'Smith machine', 'squat', { load: 'smith' }, 'adductors:74 lower-back:46 upper-abs:24 calves-soleus:30 glute-med:36', '3–4 × 8–12', '2 min',
    'The fixed bar lets you put your feet forward and push your legs without balancing.',
    ['feet|Feet a little in front of the bar.', 'hips|Sit straight down.', 'knees|Knees follow your toes.', 'core|Keep your back against an imaginary wall.'],
    ['Feet too far forward, so you slide.', 'Bouncing in the bottom.']);
  X('goblet-squat', 'Goblet Squat', 'Kettlebell', 'squat', { load: 'goblet', shank: 37 }, 'glute-max:72 adductors:70 upper-abs:36 calves-soleus:36 biceps-short:32 lower-back:46 glute-med:44', '3 × 10–15', '90 s',
    'The easiest way to learn a deep, upright squat.',
    ['chest|Hold the weight against your chest.', 'elbows|Elbows go between your knees.', 'hips|Sit deep between your heels.', 'feet|Heels down.'],
    ['Rounding your upper back.', 'Stopping halfway.']);
  X('bodyweight-squat', 'Bodyweight Squat', 'Bodyweight', 'squat', { load: 'none', shank: 36, thigh: 104 }, 'quads-outer:64 quads-inner:64 glute-max:58 adductors:52 calves-soleus:30 glute-med:38 upper-abs:20', '3 × 15–30', '60 s',
    'Learn depth and balance here before you add weight.',
    ['feet|Feet shoulder-width, toes slightly out.', 'hips|Sit down between your legs, as deep as you can control.', 'knees|Knees follow your toes.', 'chest|Arms forward, chest up.'],
    ['Heels coming off the floor.', 'Stopping halfway.']);
  X('db-squat', 'Dumbbell Squat', 'Dumbbells', 'squat', { load: 'db', shank: 34, thigh: 97 }, 'quads-outer:77 quads-inner:76 glute-max:72 adductors:68 forearms:52 lower-back:50 calves-soleus:34 upper-traps:36 glute-med:42', '3–4 × 8–15', '2 min',
    'A full squat without a rack. Your grip is the limit, so aim for more reps.',
    ['hands|Let the dumbbells hang beside your legs.', 'hips|Sit down and slightly back.', 'knees|Knees forward over your toes.', 'feet|Whole foot on the floor.'],
    ['Rounding your back to reach lower.', 'Letting the dumbbells swing.']);
  X('pistol-squat', 'Pistol Squat', 'Bodyweight', 'squat', { load: 'none', one: true, w: 0.07, shank: 40, thigh: 110, out: 8 }, 'quads-outer:78 quads-inner:77 glute-max:76 glute-med:78 adductors:58 hip-flexors:48 calves-soleus:48 quads-center:44 lower-back:34', '3 × 4–8 / side', '2 min',
    'One leg does it all. Single-leg squats rank among the best exercises tested for the side glutes.',
    ['feet|Whole foot on the floor, free leg out in front.', 'hips|Sit down slowly on one leg.', 'knees|Your knee follows your toes.', 'hands|Reach forward for balance.'],
    ['Dropping into the bottom.', 'Knee falling inwards. Start with a box behind you.']);
  X('wall-sit', 'Wall Sit', 'Bodyweight', 'wallSit', {}, 'quads-outer:62 quads-inner:62 quads-center:42 glute-max:34 adductors:30 calves-soleus:20', '3 × 30–60 s', '60 s',
    'A static hold that burns: good for endurance, less for size.',
    ['lowerback|Back flat against the wall.', 'knees|Thighs level, knees above your ankles.', 'feet|Weight on your whole foot.'],
    ['Pushing your hands on your thighs.', 'Sitting too high.']);
  X('hack-squat', 'Hack Squat', 'Machine', 'hackSquat', {}, 'glute-max:74 calves-soleus:30 glute-med:30', '3–4 × 6–12', '2–3 min',
    'Deep knee bend with full back support: maximum work for the quads.',
    ['shoulders|Shoulders and back flat on the pads.', 'feet|Feet low on the plate for more quads.', 'knees|Let your knees come far forward.', 'hips|Keep your hips on the pad.'],
    ['Locking your knees hard at the top.', 'Heels coming off the plate.']);
  X('leg-press', 'Leg Press', 'Machine', 'legPress', {}, 'calves-soleus:28 glute-med:28', '3–4 × 8–15', '2 min',
    'Heavy leg training without loading your spine.',
    ['hips|Keep your lower back and hips on the seat.', 'feet|Lower feet for quads, higher feet for glutes.', 'knees|Bring your knees down beside your ribs.'],
    ['Going so deep that your lower back curls.', 'Pushing your knees with your hands.']);
  X('seated-leg-press', 'Seated Leg Press', 'Machine', 'legPress', { ang: 8 }, 'quads-outer:86 quads-inner:84 quads-center:50 glute-max:72 adductors:66 calves-soleus:28', '3–4 × 8–15', '2 min',
    'The selector version: quick to adjust and good for beginners.',
    ['hips|Slide the seat close enough for a deep knee bend.', 'feet|Feet flat, hip-width.', 'knees|Push until your knees are almost straight.'],
    ['Seat too far back.', 'Letting the stack crash.']);
  X('leg-extension', 'Leg Extension', 'Machine', 'kneeMachine', { kind: 'ext' }, '', '3–4 × 10–15', '90 s',
    'The only common exercise that fully trains the rectus femoris. Lean back for even more.',
    ['knees|Line your knees up with the pivot.', 'hips|Keep your hips down and lean back slightly.', 'feet|Straighten fully, lower slowly.'],
    ['Kicking the weight up.', 'Lifting your hips off the seat.']);
  X('sissy-squat-machine', 'Sissy Squat', 'Sissy stand', 'sissy', {}, 'glute-max:24 upper-abs:36 calves-soleus:28', '3 × 8–15', '90 s',
    'Hips stay open while the knees bend, so all four quad heads are stretched.',
    ['knees|Push your knees forward and down.', 'hips|One straight line from knees to shoulders.', 'core|Squeeze your abs and glutes.'],
    ['Bending at the hips.', 'Dropping too fast.']);
  X('reverse-nordic', 'Reverse Nordic Curl', 'Bodyweight', 'reverseNordic', {}, 'quads-outer:72 quads-inner:72 upper-abs:40 hip-flexors:50', '3 × 6–12', '90 s',
    'Stretches the rectus femoris under load with nothing but your bodyweight.',
    ['knees|Kneel on something soft.', 'hips|Keep your hips straight.', 'core|Lean back as one plank, then pull up with your quads.'],
    ['Sitting back on your heels.', 'Arching your lower back.']);
  X('bulgarian-split-squat', 'Bulgarian Split Squat', 'Dumbbells', 'lunge', { kind: 'bulgarian' }, 'calves-soleus:40 hamstrings-outer:36 hamstrings-inner:36 lower-back:40 forearms:46', '3 × 8–12 / side', '2 min',
    'One leg does nearly everything, with a deep stretch for glutes and quads.',
    ['feet|Back foot on the bench, front foot far enough forward.', 'hips|Lean slightly forward for more glutes.', 'knees|Lower until your back knee almost touches the floor.'],
    ['Pushing off with your back leg.', 'Standing too close to the bench.']);
  X('db-lunge', 'Split Squat', 'Dumbbells', 'lunge', {}, 'calves-soleus:40 hamstrings-outer:36 hamstrings-inner:36 lower-back:36 forearms:46', '3 × 8–12 / side', '90 s',
    'The base for every lunge. Train your balance and both legs equally.',
    ['feet|Feet hip-width, like on rails.', 'knees|Back knee towards the floor.', 'chest|Torso tall, slight forward lean.'],
    ['Feet in one line, so you wobble.', 'Pushing your front heel up.']);
  X('reverse-lunge', 'Reverse Lunge', 'Dumbbells', 'lunge', { kind: 'reverse' }, 'glute-max:86 quads-outer:80 quads-inner:79 glute-med:70 adductors:68 hamstrings-outer:38 hamstrings-inner:38 calves-soleus:40 lower-back:36 forearms:46', '3 × 8–12 / side', '90 s',
    'Stepping back is easier to control than stepping forward, so your front leg keeps the tension.',
    ['feet|Step back far enough to keep your front heel down.', 'hips|Keep your weight on your front leg.', 'knees|Lower until your back knee almost touches the floor.', 'chest|Torso tall, slight forward lean.'],
    ['Pushing off hard with your back foot.', 'Stepping onto one line, so you wobble.']);
  X('smith-split-squat', 'Smith Machine Split Squat', 'Smith machine', 'lunge', { impl: 'smith' }, 'glute-max:88 quads-outer:84 quads-inner:83 adductors:70 glute-med:60 hamstrings-outer:36 hamstrings-inner:36 calves-soleus:36 lower-back:36', '3 × 8–12 / side', '90 s',
    'The rails keep you balanced, so one leg can work close to failure.',
    ['feet|Front foot well ahead of the bar.', 'hips|Go straight down.', 'knees|Back knee towards the floor.'],
    ['Front foot under the bar, so your heel lifts.', 'Pushing with your back leg.']);
  X('step-up', 'Step-Up', 'Dumbbells', 'lunge', { kind: 'step' }, 'quads-outer:76 quads-inner:76 quads-center:50 adductors:62 calves-soleus:44 hamstrings-outer:34 hamstrings-inner:34 forearms:44', '3 × 8–12 / side', '90 s',
    'Showed the highest glute activation of all in a review of 16 studies.',
    ['feet|Whole foot on the box.', 'hips|Lean forward and push through your heel.', 'knees|Step down slowly.'],
    ['Jumping off your back foot.', 'Box so high that your back rounds.']);

  // --- hinges ---
  X('barbell-rdl', 'Romanian Deadlift', 'Barbell', 'deadlift', {}, 'adductors:62 forearms:60 upper-traps:46 mid-traps:48 lats:36 calves-gastroc:24', '3–4 × 6–12', '2–3 min',
    'Loads the hamstrings and glutes in their longest position.',
    ['hips|Push your hips straight back.', 'knees|Knees softly bent and still.', 'lowerback|Back flat from head to hips.', 'hands|Keep the bar against your legs.'],
    ['Squatting the weight down.', 'Rounding your back to reach the floor.']);
  X('db-rdl', 'Dumbbell Romanian Deadlift', 'Dumbbells', 'deadlift', { impl: 'db' }, 'hamstrings-outer:88 hamstrings-inner:85 glute-max:83 lower-back:76 adductors:58 forearms:62 upper-traps:44 mid-traps:42 lats:30', '3–4 × 8–12', '2 min',
    'The Romanian deadlift without a bar: quick to set up and just as much stretch.',
    ['hips|Push your hips straight back.', 'hands|Slide the dumbbells down along your legs.', 'knees|Knees softly bent and still.', 'lowerback|Back flat from head to hips.'],
    ['Letting the dumbbells drift forward.', 'Squatting down.']);
  X('stiff-leg-deadlift', 'Stiff-Leg Deadlift', 'Barbell', 'deadlift', { kind: 'sldl' }, 'glute-max:78 adductors:56 forearms:60 upper-traps:46 mid-traps:46 calves-gastroc:30', '3 × 8–12', '2–3 min',
    'Straighter knees than the Romanian version, so even more hamstring stretch.',
    ['knees|Knees almost straight, not locked.', 'hips|Hinge as far as your hamstrings allow.', 'lowerback|Keep your back in one line.'],
    ['Going lower by rounding.', 'Starting too heavy.']);
  X('barbell-good-morning', 'Good Morning', 'Barbell', 'deadlift', { kind: 'gm' }, 'glute-max:78 adductors:54 mid-traps:36', '3 × 8–12', '2 min',
    'A hinge with the bar on your back: long lever for hamstrings and lower back.',
    ['hips|Push your hips back, knees soft.', 'lowerback|Brace and keep your back flat.', 'shoulders|Bar tight on your upper back.'],
    ['Loading it like a squat.', 'Rounding at the bottom.']);
  X('conventional-deadlift', 'Deadlift', 'Barbell', 'deadlift', { kind: 'floor' }, 'quads-outer:58 quads-inner:56 adductors:62 mid-traps:70 lats:50 hamstrings-inner:70 calves-soleus:36 obliques:40', '2–4 × 3–6', '3 min',
    'The heaviest lift most people can do. Great for your whole back side.',
    ['feet|Bar over the middle of your feet.', 'lowerback|Flat back, brace hard before you pull.', 'shoulders|Shoulders just in front of the bar.', 'hips|Push the floor away, then drive your hips through.'],
    ['Jerking the bar off the floor.', 'Letting the bar drift away from your legs.']);
  X('trap-bar-deadlift', 'Trap-Bar Deadlift', 'Trap bar', 'deadlift', { kind: 'trap', w: 0.32 }, 'glute-max:82 quads-outer:74 quads-inner:72 lower-back:80 upper-traps:74 forearms:76 hamstrings-outer:60 hamstrings-inner:58 adductors:64 mid-traps:64 lats:38 calves-soleus:36 quads-center:36', '3–4 × 5–8', '2–3 min',
    'You stand inside the bar: more work for your quads, less strain on your lower back.',
    ['feet|Stand in the middle of the bar.', 'hips|Sit a little deeper than in a normal deadlift.', 'lowerback|Flat back, brace before you pull.', 'hands|Push the floor away, arms stay straight.'],
    ['Letting the bar tip forward.', 'Rounding your back.']);
  X('sumo-deadlift', 'Sumo Deadlift', 'Barbell', 'deadlift', { kind: 'sumo', w: 0.17 }, 'quads-outer:66 quads-inner:66 lower-back:78 upper-traps:70 mid-traps:66 forearms:72 hamstrings-outer:60 hamstrings-inner:60 glute-med:52', '2–4 × 3–6', '3 min',
    'The wide stance brings in your adductors and quads and spares your lower back.',
    ['feet|Wide stance, toes out.', 'knees|Push your knees out over your toes.', 'chest|Chest up, arms straight down.', 'hips|Hips close to the bar.'],
    ['Letting your hips shoot up first.', 'Knees caving in.']);
  X('rack-pull', 'Rack Pull', 'Barbell', 'deadlift', { kind: 'rack' }, 'glute-max:70 mid-traps:72 hamstrings-outer:52 hamstrings-inner:52 lats:46', '3 × 5–8', '2–3 min',
    'The top half of the deadlift: heavy loading for traps, back and grip.',
    ['hips|Start with the bar just below your knees.', 'lowerback|Flat back, tight core.', 'shoulders|Finish tall, shoulders back.'],
    ['Leaning back at the top.', 'Bending your elbows.']);
  X('single-leg-rdl', 'Single-Leg Romanian Deadlift', 'Dumbbell', 'singleRdl', {}, 'glute-max:78 lower-back:52 forearms:44 calves-soleus:40 adductors:46', '3 × 8–12 / side', '90 s',
    'Adds a balance challenge that wakes up the side glutes.',
    ['hips|Keep both hips facing the floor.', 'knees|Standing knee softly bent.', 'feet|Back leg and torso move as one line.'],
    ['Opening your hip to the side.', 'Rounding your back to reach lower.']);
  X('kettlebell-swing', 'Kettlebell Swing', 'Kettlebell', 'swing', {}, 'glute-max:78 upper-traps:44 forearms:62 upper-abs:38 obliques:36 front-delts:30', '4 × 12–20', '90 s',
    'Explosive hips: power and conditioning in one.',
    ['hips|Snap your hips forward, do not lift with your arms.', 'lowerback|Flat back at the bottom.', 'core|Finish tall and tight.'],
    ['Squatting the swing.', 'Leaning back at the top.']);
  X('cable-pull-through', 'Cable Pull-Through', 'Cable', 'pullThrough', {}, 'glute-max:78 hamstrings-outer:66 hamstrings-inner:64 lower-back:56 adductors:46 forearms:34', '3 × 12–15', '75 s',
    'A light way to learn the hinge: the cable pulls your hips back for you.',
    ['feet|Take a few steps away, feet wider than your hips.', 'hips|Push your hips back towards the machine.', 'hands|Arms stay straight between your legs.', 'lowerback|Finish tall and squeeze your glutes.'],
    ['Pulling with your arms.', 'Leaning back at the top.']);
  X('back-extension-machine', 'Back Extension Machine', 'Machine', 'backMachine', {}, 'lower-back:90 glute-max:34 hamstrings-outer:24 hamstrings-inner:24 mid-traps:24', '3–4 × 10–15', '90 s',
    'The seat holds your hips still, so your lower back has to do the lifting.',
    ['hips|Hips all the way back in the seat.', 'upperback|Roller just below your shoulders.', 'lowerback|Unroll your back slowly until you sit tall.', 'feet|Feet flat, push lightly.'],
    ['Throwing yourself back.', 'Leaning far behind vertical.']);
  X('back-extension-45', '45° Back Extension', 'Roman chair', 'backExtension', {}, 'glute-max:76 adductors:40', '3–4 × 10–15', '90 s',
    'As much lower-back activation as a heavy Romanian deadlift, with far less weight.',
    ['hips|Set the pad just below your hip bones.', 'lowerback|Move from your hips with a flat back.', 'core|Stop when your body is in one line.'],
    ['Swinging up and overarching.', 'Pad too high, so you cannot hinge.']);

  // --- hamstring curls ---
  X('seated-leg-curl', 'Seated Leg Curl', 'Machine', 'kneeMachine', { kind: 'curl' }, 'calves-gastroc:42', '3–4 × 8–15', '90 s',
    'Grew the hamstrings more than the lying version in a direct comparison: 14% against 9%.',
    ['hips|Sit tall and lean slightly forward.', 'knees|Knees in line with the pivot, thigh pad tight.', 'feet|Pull your heels under the seat.'],
    ['Lifting your hips.', 'Letting the weight fly back up.']);
  X('lying-leg-curl', 'Lying Leg Curl', 'Machine', 'lyingCurl', {}, 'calves-gastroc:46 glute-max:26', '3–4 × 8–15', '90 s',
    'Strong hamstring activation, and available in almost every gym.',
    ['hips|Press your hips into the pad.', 'knees|Knees just off the edge of the bench.', 'feet|Curl your heels to your glutes.'],
    ['Lifting your hips.', 'Half reps.']);
  X('nordic-curl', 'Nordic Curl', 'Bodyweight', 'nordic', {}, 'glute-max:34 calves-gastroc:46 lower-back:40', '3 × 3–8', '2 min',
    'The best-known exercise against hamstring injuries. Mostly the inner hamstrings.',
    ['feet|Lock your heels under something solid.', 'hips|Keep your hips straight.', 'knees|Lower as slowly as you can.'],
    ['Bending at the hips.', 'Dropping without control.']);
  X('slider-leg-curl', 'Slider Leg Curl', 'Sliders', 'slider', {}, 'glute-max:56 calves-gastroc:44 lower-back:38', '3 × 8–12', '90 s',
    'A home-friendly leg curl: all you need is a smooth floor.',
    ['hips|Hips stay high the whole time.', 'feet|Pull your heels in, slide out slowly.', 'core|Ribs down.'],
    ['Letting your hips drop.', 'Rushing the way out.']);

  // --- glutes and hips ---
  X('barbell-hip-thrust', 'Hip Thrust', 'Barbell', 'hipThrust', {}, 'hamstrings-outer:46 hamstrings-inner:46 quads-outer:42 quads-inner:40 adductors:42 lower-back:44 glute-med:46', '3–4 × 8–12', '2 min',
    'Grew the glutes as much as squats in a nine-week trial, with less leg fatigue.',
    ['upperback|Bench just below your shoulder blades.', 'feet|Shins vertical at the top.', 'hips|Squeeze until your hips are straight.', 'core|Chin and ribs down.'],
    ['Arching your lower back at the top.', 'Feet too close or too far.']);
  X('hip-thrust-machine', 'Hip Thrust Machine', 'Machine', 'hipThrust', { load: 'machine' }, 'glute-max:94 hamstrings-outer:46 hamstrings-inner:46 quads-outer:42 quads-inner:40 adductors:42 lower-back:40 glute-med:46', '3–4 × 8–12', '2 min',
    'The hip thrust without rolling a barbell over your legs.',
    ['upperback|Upper back on the edge of the pad.', 'feet|Shins vertical at the top.', 'hips|Squeeze until your hips are straight.', 'core|Chin and ribs down.'],
    ['Arching your lower back at the top.', 'Half reps.']);
  X('single-leg-hip-thrust', 'Single-Leg Hip Thrust', 'Bench', 'hipThrust', { one: true, load: 'none' }, 'hamstrings-outer:48 hamstrings-inner:48 lower-back:36 obliques:36 quads-outer:34', '3 × 8–15 / side', '90 s',
    'No barbell needed: one leg carries all of your weight.',
    ['hips|Keep your hips level.', 'feet|Push through your heel.', 'upperback|Shoulder blades on the bench.'],
    ['Twisting at the top.', 'Pushing with your lower back.']);
  X('glute-bridge', 'Glute Bridge', 'Bodyweight', 'hipThrust', { floor: true, load: 'none' }, 'glute-max:66 hamstrings-outer:44 hamstrings-inner:44 lower-back:34 glute-med:34', '3 × 12–20', '60 s',
    'The simplest way to learn to use your glutes.',
    ['feet|Feet flat, close to your hips.', 'hips|Squeeze your glutes and lift.', 'core|Ribs down.'],
    ['Arching your back.', 'Pushing through your toes.']);
  X('cable-glute-kickback', 'Cable Glute Kickback', 'Cable', 'hipCable', { kind: 'kick' }, 'hamstrings-outer:42 hamstrings-inner:42 lower-back:34 glute-med:46', '3 × 12–15 / side', '60 s',
    'Isolates the glutes, one side at a time.',
    ['core|Lean slightly forward and hold on.', 'hips|Push your heel back and slightly out.', 'lowerback|Your back stays still.'],
    ['Swinging your leg.', 'Arching your back to go higher.']);
  X('glute-machine', 'Glute Kickback Machine', 'Machine', 'gluteMachine', {}, 'hamstrings-outer:44 hamstrings-inner:44 quads-outer:34 glute-med:42', '3 × 10–15 / side', '75 s',
    'Heavier than a cable kickback, because your body is supported.',
    ['core|Chest and forearms on the pads.', 'feet|Push the plate with your heel.', 'hips|Finish with a straight hip.'],
    ['Twisting your hips open.', 'Short reps.']);
  X('donkey-kick', 'Donkey Kick', 'Bodyweight', 'birdDog', { kick: true }, 'glute-max:64 hamstrings-outer:34 hamstrings-inner:34 glute-med:46 lower-back:36 obliques:28', '3 × 15–20 / side', '45 s',
    'Works your glutes at home, one side at a time.',
    ['core|Abs tight, back still.', 'hips|Push your heel to the ceiling.', 'knees|Keep your knee bent at 90°.'],
    ['Arching your back to go higher.', 'Swinging your leg.']);
  X('machine-hip-abduction', 'Hip Abduction Machine', 'Machine', 'hipMachine', { kind: 'abd' }, 'glute-max:44', '3–4 × 12–20', '75 s',
    'Easy to load heavy and to progress for the side glutes.',
    ['knees|Push out with your knees.', 'hips|Lean slightly forward for the upper glutes.', 'core|Hold for a second when open.'],
    ['Letting the pads snap shut.', 'Rocking your torso.']);
  X('cable-hip-abduction', 'Cable Hip Abduction', 'Cable', 'hipCable', { kind: 'abd' }, 'glute-max:36 obliques:30 hip-flexors:34', '3 × 12–15 / side', '60 s',
    'Both sides work: one leg lifts, the other keeps you stable.',
    ['hips|Lift your leg out and slightly back.', 'core|Stand tall and hold on.', 'feet|Toes point forward.'],
    ['Leaning over to lift higher.', 'Turning your toes up.']);
  X('side-lying-hip-abduction', 'Side-Lying Leg Raise', 'Bodyweight', 'sideLying', {}, 'glute-max:30 obliques:30', '3 × 15–20 / side', '60 s',
    'Best for the side glutes in a comparison of twelve rehab exercises.',
    ['hips|Hips stacked, roll slightly forward.', 'feet|Lead with your heel.', 'knees|Top leg straight.'],
    ['Rolling backwards.', 'Lifting too high with your lower back.']);
  X('clamshell', 'Clamshell', 'Bodyweight', 'sideLying', { clam: true }, 'glute-med:63 glute-max:42 obliques:20', '3 × 15–25 / side', '45 s',
    'A gentle start for your side glutes. A band around your knees makes it harder.',
    ['hips|Hips stacked, do not roll back.', 'feet|Keep your feet together.', 'knees|Open your top knee like a shell.'],
    ['Rolling your hips open.', 'Going too fast.']);
  X('machine-hip-adduction', 'Hip Adduction Machine', 'Machine', 'hipMachine', { kind: 'add' }, '', '3–4 × 10–15', '75 s',
    'The most direct way to train your inner thighs.',
    ['knees|Start wide enough to feel a stretch.', 'hips|Hips back in the seat.', 'knees|Squeeze together and return slowly.'],
    ['Opening wider than feels good.', 'Bouncing out of the stretch.']);
  X('cable-hip-adduction', 'Cable Hip Adduction', 'Cable', 'hipCable', { kind: 'add' }, 'glute-med:36 obliques:28', '3 × 12–15 / side', '60 s',
    'Trains the inner thigh while standing.',
    ['hips|Stand side-on to the cable and hold on.', 'feet|Sweep your foot across in front of you.', 'core|Keep your hips level.'],
    ['Twisting your body.', 'Bending your standing knee.']);
  X('copenhagen-plank', 'Copenhagen Plank', 'Bench', 'plank', { side: true, cope: true }, 'glute-med:52 upper-abs:36', '3 × 15–30 s / side', '90 s',
    'The highest adductor activation of eight exercises, and used to prevent groin injuries.',
    ['knees|Top leg on the bench.', 'hips|Lift your hips into one straight line.', 'elbows|Elbow under your shoulder.'],
    ['Hips sagging.', 'Starting with a straight leg: begin with your knee on the bench.']);
  X('sumo-db-squat', 'Dumbbell Sumo Squat', 'Dumbbell', 'squat', { load: 'sumo', w: 0.40, out: 46, toe: 18, shank: 14, thigh: 92 }, 'quads-outer:72 quads-inner:74 quads-center:44 forearms:50 lower-back:46 glute-med:46', '3 × 10–15', '90 s',
    'The wide stance stretches your adductors deeply.',
    ['feet|Wide stance on two blocks, toes out.', 'knees|Push your knees out.', 'hips|Sink straight down.'],
    ['Leaning forward.', 'Knees falling in.']);
  X('cable-knee-drive', 'Cable Knee Drive', 'Cable', 'hipCable', { kind: 'drive' }, 'lower-abs:46 quads-center:58 obliques:34 glute-med:40', '3 × 10–15 / side', '60 s',
    'Direct, adjustable load for the muscles that lift your thigh.',
    ['knees|Drive your knee above hip height.', 'core|Stand tall, do not lean back.', 'hips|Lower with control.'],
    ['Leaning back.', 'Swinging your leg.']);
  X('seated-hip-flexor-lift', 'Seated Hip Flexor Lift', 'Kettlebell', 'hipLift', {}, 'lower-abs:40 quads-center:56 tibialis:44', '3 × 10–15 / side', '60 s',
    'Trains your hip flexors above 90°, where they are usually weakest.',
    ['core|Sit tall.', 'knees|Lift your knee as high as you can.', 'feet|Toes up, so the weight stays on.'],
    ['Leaning back to lift.', 'Dropping the weight.']);

  // --- calves and shins ---
  X('standing-calf-raise', 'Standing Calf Raise', 'Machine', 'calfRaise', {}, 'lower-back:22', '4 × 8–15', '90 s',
    'Straight knees grew the gastrocnemius by 9–12% in a trial, seated raises by only 1–2%.',
    ['feet|Balls of your feet on the edge.', 'ankles|Sink deep and pause for a second.', 'knees|Knees straight.'],
    ['Bouncing.', 'Tiny reps with too much weight.']);
  X('smith-calf-raise', 'Smith Machine Calf Raise', 'Smith machine', 'calfRaise', { kind: 'smith' }, 'lower-back:24', '4 × 10–15', '90 s',
    'All you need is a step and a Smith machine.',
    ['feet|Stand on a step or plate.', 'ankles|Lower your heels as far as you can.', 'knees|Keep your knees straight.'],
    ['Rolling to the outside of your feet.', 'Going up only halfway.']);
  X('leg-press-calf-raise', 'Leg Press Calf Raise', 'Machine', 'legPress', { calf: true }, '', '4 × 10–15', '75 s',
    'Heavy calf work without weight on your back.',
    ['feet|Only the balls of your feet on the plate.', 'knees|Knees straight, not locked.', 'ankles|Let your toes come towards you, then push.'],
    ['Taking the safeties off with loose feet.', 'Bending your knees to help.']);
  X('single-leg-calf-raise', 'Single-Leg Calf Raise', 'Step', 'calfRaise', { kind: 'single' }, 'glute-med:36', '3 × 10–20 / side', '60 s',
    'Bodyweight is enough when one leg does it all.',
    ['feet|Ball of your foot on a step.', 'ankles|Full stretch down, high up on your toes.', 'hands|Hold on lightly for balance.'],
    ['Pulling yourself up with your arms.', 'Rushing.']);
  X('seated-calf-raise', 'Seated Calf Raise', 'Machine', 'seatedCalf', {}, '', '3–4 × 12–20', '75 s',
    'Bent knees switch the outer calf off and leave the work to the soleus.',
    ['knees|Pad just above your knees.', 'ankles|Heels all the way down.', 'feet|Push up through your big toes.'],
    ['Bouncing the weight.', 'Expecting it to build your upper calf.']);
  X('bent-knee-calf-raise', 'Bent-Knee Calf Press', 'Machine', 'legPress', { calf: true, bent: 50 }, '', '3 × 12–20', '75 s',
    'The seated calf raise on a leg press: heavy work for the soleus.',
    ['knees|Keep your knees bent at the same angle.', 'ankles|Only your ankles move.', 'feet|Balls of your feet low on the plate.'],
    ['Turning it into a leg press.', 'Heels slipping.']);
  X('tib-bar-raise', 'Tib Bar Raise', 'Tib bar', 'tibRaise', { kind: 'bar' }, '', '3 × 15–25', '60 s',
    'Loads the front of your shin directly and is easy to progress.',
    ['ankles|Pull your toes towards your shins.', 'knees|Legs still, heels at the edge of the bench.', 'feet|Lower slowly to a full stretch.'],
    ['Swinging your legs.', 'Skipping the way down.']);
  X('cable-dorsiflexion', 'Cable Shin Raise', 'Cable', 'tibRaise', { kind: 'cable' }, '', '3 × 15–20 / side', '60 s',
    'A cable gives the shin even tension from start to finish.',
    ['ankles|Strap around the top of your foot.', 'feet|Pull your toes to you, let them go slowly.', 'knees|Leg straight and still.'],
    ['Pulling with your hip.', 'Going too heavy.']);
  X('standing-tib-raise', 'Wall Shin Raise', 'Bodyweight', 'tibRaise', { kind: 'wall' }, '', '3 × 20–30', '60 s',
    'No equipment: lean on a wall and lift your toes.',
    ['hips|Lean your hips against the wall.', 'feet|Feet further out makes it harder.', 'ankles|Lift your toes as high as you can.'],
    ['Bending your knees.', 'Bouncing.']);
};
