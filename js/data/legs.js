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
  X('db-squat', 'Dumbbell Squat', 'Dumbbells', 'squat', { load: 'db', w: 0.11, out: 4, shank: 33, thigh: 96 }, 'quads-outer:77 quads-inner:76 glute-max:72 adductors:68 forearms:52 lower-back:50 calves-soleus:34 upper-traps:36 glute-med:42', '3–4 × 8–15', '2 min',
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

  // --- more squats ---
  X('low-bar-squat', 'Low-Bar Squat', 'Barbell', 'squat', { load: 'low', shank: 30, thigh: 100, w: 0.23, out: 30, toe: 6 }, 'glute-max:92 quads-outer:88 quads-inner:86 adductors:86 lower-back:76 quads-center:48 hamstrings-outer:42 hamstrings-inner:42 calves-soleus:28', '3–5 × 3–8', '3 min',
    'The bar sits lower on your back and you lean forward more. Your hips work harder and you can lift more.',
    ['upperback|Rest the bar on your rear delts, not on your neck.', 'hips|Sit back and down.', 'knees|Push your knees out over your toes.', 'core|Brace before every rep.'],
    ['Folding forward out of the bottom.', 'Bending your wrists to hold the bar.']);
  X('box-squat', 'Box Squat', 'Barbell', 'squat', { box: true, shank: 24, thigh: 92, w: 0.24, out: 32, toe: 6 }, 'glute-max:85 quads-outer:82 quads-inner:80 adductors:80 lower-back:70 hamstrings-outer:44 hamstrings-inner:44 quads-center:44', '3–5 × 5–8', '2–3 min',
    'The box sets your depth and takes the bounce out of the bottom.',
    ['hips|Sit back onto the box, do not drop.', 'core|Stay tight while you sit.', 'feet|Drive the floor away through your whole foot.'],
    ['Relaxing on the box.', 'Rocking forward to get up.']);
  X('zercher-squat', 'Zercher Squat', 'Barbell', 'squat', { load: 'zercher', shank: 38, thigh: 104, w: 0.21, plates: [0.2] }, 'quads-outer:86 quads-inner:86 glute-max:85 adductors:78 upper-abs:52 lower-back:66 quads-center:48 mid-traps:46 biceps-long:36', '3–4 × 6–10', '2–3 min',
    'The bar in the crook of your elbows keeps you upright and works your trunk hard.',
    ['elbows|Hold the bar in the crook of your elbows, against your body.', 'chest|Keep your chest up.', 'hips|Sit down between your knees.'],
    ['No pad on the bar: use one, it hurts.', 'Letting the bar pull you forward.']);
  X('belt-squat', 'Belt Squat', 'Machine', 'squat', { load: 'belt', w: 0.27, out: 34, toe: 14, shank: 34, thigh: 102 }, 'quads-outer:91 quads-inner:90 glute-max:83 adductors:80 quads-center:50 calves-soleus:24', '3–4 × 8–15', '2 min',
    'The weight hangs from your hips, so your legs work hard while your back rests.',
    ['hips|Wear the belt low on your hips.', 'hands|Hold the handles only for balance.', 'knees|Let your knees travel forward and out.'],
    ['Pulling yourself up with your arms.', 'Standing too narrow, so the weight hits your legs.']);
  X('landmine-squat', 'Landmine Squat', 'Landmine', 'squat', { load: 'landmine', shank: 35, thigh: 102, w: 0.22 }, 'quads-outer:78 quads-inner:77 glute-max:76 adductors:70 upper-abs:36 quads-center:44', '3 × 10–15', '90 s',
    'The bar guides you down and back up. A friendly step between goblet and barbell squats.',
    ['hands|Hold the end of the bar against your chest.', 'chest|Lean slightly into the bar.', 'hips|Sit straight down.'],
    ['Letting the bar drift away from you.', 'Lifting your heels.']);
  X('heel-elevated-squat', 'Heel-Elevated Goblet Squat', 'Kettlebell', 'squat', { load: 'goblet', heel: 0.062, w: 0.12, out: 14, shank: 40, thigh: 110 }, 'quads-outer:88 quads-inner:89 glute-max:70 adductors:58 quads-center:56 upper-abs:32 calves-soleus:28', '3 × 10–15', '90 s',
    'Raised heels let your knees travel far forward while you stay upright: a squat for your quads.',
    ['feet|Heels on a wedge or two small plates, feet close.', 'knees|Let your knees move well past your toes.', 'chest|Stay tall.'],
    ['Pushing your hips back.', 'Coming up on your toes.']);
  X('pendulum-squat', 'Pendulum Squat', 'Machine', 'pendulum', {}, 'quads-outer:94 quads-inner:93 glute-max:80 adductors:70 quads-center:55 calves-soleus:28', '3–4 × 8–12', '2–3 min',
    'The swinging arm keeps your back upright and lets you sink very deep, with constant work for your quads.',
    ['upperback|Keep your back and hips against the pad.', 'knees|Let your knees travel forward.', 'feet|Press through your whole foot.'],
    ['Cutting the depth to add plates.', 'Lifting your hips off the pad.']);
  X('thruster', 'Dumbbell Thruster', 'Dumbbells', 'thruster', {}, 'quads-outer:76 quads-inner:76 front-delts:72 glute-max:74 triceps-lateral:54 side-delts:50 adductors:58 serratus:58 upper-traps:50 quads-center:42', '3 × 8–15', '90 s',
    'A squat that flows into a press. Whole-body work that gets your heart rate up.',
    ['hips|Squat deep with the dumbbells on your shoulders.', 'feet|Drive up hard.', 'elbows|Use that speed to press overhead.'],
    ['Pausing between squat and press.', 'Pressing before your legs are straight.']);

  // --- more lunges ---
  X('walking-lunge', 'Walking Lunge', 'Dumbbells', 'lunge', { kind: 'walk' }, 'glute-max:90 quads-outer:84 quads-inner:83 adductors:70 glute-med:71 hamstrings-outer:46 hamstrings-inner:45 quads-center:50 calves-soleus:28', '3 × 10–12 / side', '90 s',
    'Every step stretches the glute under load. Simple, hard and very effective.',
    ['feet|Take a long step and land on your whole foot.', 'knees|Lower until your back knee almost touches the floor.', 'chest|Lean slightly forward for more glutes.'],
    ['Steps that are too short.', 'Pushing off with your back foot.']);
  X('barbell-reverse-lunge', 'Barbell Reverse Lunge', 'Barbell', 'lunge', { kind: 'reverse', impl: 'bar' }, 'glute-max:88 quads-outer:82 quads-inner:81 adductors:70 glute-med:71 lower-back:40 hamstrings-outer:44 hamstrings-inner:43 quads-center:50', '3 × 8–10 / side', '2 min',
    'Stepping back is easier on your knees than stepping forward, and the bar lets you go heavier.',
    ['feet|Step back far enough to keep your front heel down.', 'knees|Lower your back knee towards the floor.', 'core|Keep the bar level.'],
    ['Pushing up from your back leg.', 'Wobbling: start with an empty bar.']);
  X('bodyweight-lunge', 'Bodyweight Lunge', 'Bodyweight', 'lunge', { kind: 'reverse', impl: 'none' }, 'glute-max:68 quads-outer:66 quads-inner:65 adductors:54 glute-med:60 hamstrings-outer:34 hamstrings-inner:33 quads-center:42', '3 × 12–20 / side', '60 s',
    'The lunge without equipment. Add dumbbells once twenty reps feel easy.',
    ['feet|Step back and keep your front heel down.', 'knees|Front knee in line with your toes.', 'chest|Stay tall.'],
    ['Letting your front knee fall inwards.', 'Bouncing off the floor.']);
  X('deficit-split-squat', 'Front-Foot-Elevated Split Squat', 'Dumbbells', 'lunge', { rise: 0.12 }, 'glute-max:89 quads-outer:85 quads-inner:85 adductors:72 glute-med:70 quads-center:52 hamstrings-outer:46 hamstrings-inner:45', '3 × 8–12 / side', '90 s',
    'A low step under your front foot lets you sink deeper than a normal split squat.',
    ['feet|Front foot flat on a step of 10–15 cm.', 'knees|Let your front knee travel over your toes.', 'hips|Sink straight down.'],
    ['A step so high that your back rounds.', 'Leaning on your back leg.']);
  X('curtsy-lunge', 'Curtsy Lunge', 'Dumbbells', 'lunge', { kind: 'curtsy' }, 'glute-max:81 glute-med:77 quads-outer:74 quads-inner:75 adductors:66 quads-center:46', '3 × 10–12 / side', '60–90 s',
    'Stepping behind and across asks more of the side of your hip.',
    ['feet|Step back and across, behind your front leg.', 'hips|Keep your hips facing forward.', 'knees|Front knee follows your toes.'],
    ['Turning your pelvis along.', 'Crossing too far with heavy weights.']);
  X('lateral-lunge', 'Lateral Lunge', 'Kettlebell', 'lateralLunge', {}, 'adductors:81 glute-max:78 quads-outer:74 quads-inner:76 glute-med:68 quads-center:44', '3 × 8–12 / side', '60–90 s',
    'Trains your legs sideways, where most leg days leave a gap. The straight leg gets a strong inner-thigh stretch.',
    ['feet|Both feet flat, toes forward.', 'hips|Sit back over your bent leg.', 'knees|Keep the other leg straight.'],
    ['Lifting your heel.', 'Letting your knee fall inwards.']);
  X('cossack-squat', 'Cossack Squat', 'Bodyweight', 'lateralLunge', { deep: true }, 'adductors:83 glute-max:74 quads-outer:72 quads-inner:74 glute-med:64 quads-center:44', '3 × 6–10 / side', '60 s',
    'A deep side squat that builds strength and hip mobility together.',
    ['feet|Stand very wide. The toes of your straight leg may point up.', 'hips|Sink as deep as your heel allows.', 'chest|Keep your chest up, arms in front for balance.'],
    ['Lifting the heel of your bent leg.', 'Forcing the depth on day one.']);

  // --- more leg machines ---
  X('low-foot-leg-press', 'Low-Foot Leg Press', 'Machine', 'legPress', { foot: -0.085, w: 0.13, travel: 0.40 }, 'quads-outer:92 quads-inner:91 glute-max:68 adductors:56 quads-center:55 calves-soleus:34', '3–4 × 8–15', '2 min',
    'Feet lower on the plate bend your knees more: more quads, less glutes.',
    ['feet|Feet low and hip-width, heels stay down.', 'knees|Let your knees come far forward.', 'lowerback|Stop before your lower back curls up.'],
    ['Pushing through your toes.', 'Locking your knees hard.']);
  X('high-foot-leg-press', 'High, Wide Leg Press', 'Machine', 'legPress', { foot: 0.13, w: 0.27, toe: 16, travel: 0.42 }, 'glute-max:83 adductors:78 quads-outer:78 quads-inner:77 hamstrings-outer:48 hamstrings-inner:48 quads-center:42', '3–4 × 8–15', '2 min',
    'Feet high and wide bend your hips more: more glutes and inner thighs.',
    ['feet|Feet high and wide, toes turned out.', 'knees|Push your knees out over your toes.', 'lowerback|Keep your pelvis on the seat.'],
    ['Letting your pelvis roll up at the bottom.', 'Knees falling inwards.']);
  X('single-leg-press', 'Single-Leg Press', 'Machine', 'legPress', { one: true, w: 0.11, foot: 0.02 }, 'quads-outer:89 quads-inner:88 glute-max:80 adductors:70 quads-center:52 glute-med:46', '3 × 10–12 / side', '90 s',
    'Each leg has to do its own work, with less load on your back.',
    ['feet|Place your foot in line with your hip.', 'hips|Keep both hips on the seat.', 'knees|Knee follows your toes.'],
    ['Twisting your pelvis at the bottom.', 'Helping with your hand on your knee.']);
  X('single-leg-extension', 'Single-Leg Extension', 'Machine', 'kneeMachine', { kind: 'ext', one: true }, 'quads-center:94 quads-outer:90 quads-inner:91', '3 × 10–15 / side', '60 s',
    'One leg at a time evens out strength differences.',
    ['knees|Line your knee up with the pivot.', 'ankles|Roller just above your foot.', 'hips|Stay seated against the back pad.'],
    ['Lifting your hip.', 'Dropping the weight.']);
  X('single-leg-seated-curl', 'Single-Leg Seated Curl', 'Machine', 'kneeMachine', { kind: 'curl', one: true }, 'hamstrings-inner:94 hamstrings-outer:93 calves-gastroc:34', '3 × 10–12 / side', '60 s',
    'The best hamstring machine, one leg at a time.',
    ['hips|Sit tall or lean forward for more stretch.', 'knees|Knee in line with the pivot.', 'ankles|Pull the roller under the seat.'],
    ['Lifting your thigh off the seat.', 'Cutting the return short.']);
  X('standing-cable-leg-curl', 'Standing Cable Leg Curl', 'Cable', 'hipCable', { kind: 'curl' }, 'hamstrings-inner:80 hamstrings-outer:79 calves-gastroc:32 glute-max:24', '3 × 12–15 / side', '60 s',
    'A leg curl for gyms without a curl machine. All you need is an ankle strap.',
    ['knees|Keep your thigh still and vertical.', 'ankles|Pull your heel to your glutes.', 'hands|Hold on for balance.'],
    ['Moving your thigh back and forth.', 'Leaning on the bar.']);

  // --- more hinges ---
  X('snatch-grip-deadlift', 'Snatch-Grip Deadlift', 'Barbell', 'deadlift', { kind: 'floor', w: 0.42, plates: [0.225] }, 'lower-back:91 upper-traps:79 mid-traps:76 glute-max:82 hamstrings-outer:72 hamstrings-inner:70 lats:52 forearms:80 quads-outer:52 quads-inner:51 adductors:60', '3–4 × 4–8', '3 min',
    'A very wide grip makes the pull longer and works your upper back much harder.',
    ['hands|Grip close to the rings, use straps if needed.', 'hips|Start with your hips lower than usual.', 'upperback|Squeeze your shoulder blades and keep the bar close.'],
    ['Letting your upper back round.', 'Using your normal deadlift weight.']);
  X('deficit-deadlift', 'Deficit Deadlift', 'Barbell', 'deadlift', { kind: 'floor', up: 0.05 }, 'lower-back:91 glute-max:83 hamstrings-outer:72 hamstrings-inner:70 upper-traps:72 forearms:76 quads-outer:56 quads-inner:55 adductors:62 mid-traps:56', '3–4 × 4–6', '3 min',
    'Standing on a low platform makes the pull longer and harder off the floor.',
    ['feet|Stand on a plate or platform of 3–6 cm.', 'lowerback|Keep your back flat in the deeper start.', 'hips|Push the floor away.'],
    ['A platform so high that your back rounds.', 'Letting the bar drift forward.']);
  X('kettlebell-deadlift', 'Kettlebell Deadlift', 'Kettlebell', 'deadlift', { kind: 'kb' }, 'glute-max:74 lower-back:68 hamstrings-outer:60 hamstrings-inner:59 adductors:66 quads-outer:52 quads-inner:52 forearms:48 upper-traps:44', '3 × 10–15', '90 s',
    'The easiest way to learn the deadlift: the weight stands right between your feet.',
    ['feet|Feet wide, kettlebell between your ankles.', 'hips|Push your hips back, chest up.', 'lowerback|Keep your back flat.'],
    ['Squatting straight down.', 'Leaning back at the top.']);
  X('b-stance-rdl', 'B-Stance Romanian Deadlift', 'Dumbbells', 'deadlift', { impl: 'db', split: true, stance: 0.10 }, 'hamstrings-outer:87 hamstrings-inner:84 glute-max:85 lower-back:72 glute-med:62 adductors:60 forearms:50', '3 × 8–12 / side', '90 s',
    'Most of the single-leg work, without the balancing act.',
    ['feet|One foot flat, the other on its toes just behind it.', 'hips|Push your hips straight back over your front heel.', 'lowerback|Flat back, soft front knee.'],
    ['Putting half your weight on the back foot.', 'Turning your hips open.']);
  X('smith-rdl', 'Smith Machine Romanian Deadlift', 'Smith machine', 'deadlift', { impl: 'smith' }, 'hamstrings-outer:89 hamstrings-inner:86 glute-max:83 lower-back:80 adductors:58 forearms:54', '3–4 × 8–12', '2 min',
    'The rails keep the bar path straight, so you can focus on pushing your hips back.',
    ['feet|Stand so the bar runs close to your shins.', 'hips|Hips back until your hamstrings stop you.', 'lowerback|Keep your back flat.'],
    ['Bending your knees more and more.', 'Standing too far from the bar.']);
  X('reverse-hyper', 'Reverse Hyperextension', 'Machine', 'reverseHyper', {}, 'glute-max:82 lower-back:80 hamstrings-outer:70 hamstrings-inner:70', '3 × 12–20', '90 s',
    'Your legs swing while your trunk rests, which keeps the load on your spine low.',
    ['hips|Hips at the edge of the pad.', 'hands|Hold the handles firmly.', 'knees|Lift with almost straight legs until they are level.'],
    ['Swinging without control.', 'Lifting so high that your lower back arches.']);
  X('glute-ham-raise', 'Glute-Ham Raise', 'GHD bench', 'gluteHam', {}, 'hamstrings-inner:90 hamstrings-outer:87 glute-max:66 lower-back:60 calves-gastroc:46', '3 × 5–12', '2 min',
    'Your hamstrings pull you up from the knees while your hips stay straight.',
    ['knees|Knees just behind the pad, feet flat against the plate.', 'hips|Keep hips and torso in one line.', 'ankles|Pull with your heels.'],
    ['Folding at the hips.', 'Falling through the lowering part.']);
  X('glute-back-extension', 'Glute-Focused Back Extension', 'Roman chair', 'backExtension', { round: true }, 'glute-max:86 hamstrings-outer:72 hamstrings-inner:71 lower-back:62 adductors:44', '3 × 12–20', '90 s',
    'Round your upper back and tuck your chin, and the glutes take over from the lower back.',
    ['hips|Pad below your hip crease.', 'upperback|Keep your upper back rounded.', 'feet|Turn your toes out slightly.', 'lowerback|Stop when your body is one line.'],
    ['Arching up at the top.', 'Setting the pad too high.']);

  // --- more glutes and hips ---
  X('barbell-glute-bridge', 'Barbell Glute Bridge', 'Barbell', 'hipThrust', { floor: true }, 'glute-max:85 hamstrings-outer:42 hamstrings-inner:42 adductors:44 quads-outer:30 quads-inner:30', '3–4 × 8–15', '2 min',
    'A hip thrust from the floor: shorter movement, very heavy squeeze at the top.',
    ['hips|Pad on the bar, bar in your hip crease.', 'feet|Heels close enough that your shins are vertical at the top.', 'core|Ribs down, squeeze your glutes.'],
    ['Pushing from your toes.', 'Arching your lower back.']);
  X('single-leg-glute-bridge', 'Single-Leg Glute Bridge', 'Bodyweight', 'hipThrust', { floor: true, one: true, load: 'none' }, 'glute-max:74 glute-med:62 hamstrings-outer:50 hamstrings-inner:50 lower-back:28', '3 × 12–20 / side', '60 s',
    'Twice the work of a normal bridge, no weight needed.',
    ['feet|Push through one heel.', 'hips|Keep your hips level.', 'knees|Hold your other knee up.'],
    ['Letting one hip drop.', 'Pushing with your lower back.']);
  X('b-stance-hip-thrust', 'B-Stance Hip Thrust', 'Barbell', 'hipThrust', { split: true }, 'glute-max:91 glute-med:58 hamstrings-outer:46 hamstrings-inner:46 adductors:48 quads-outer:38 quads-inner:38', '3 × 8–12 / side', '90 s',
    'One leg does most of the work, the other only helps you balance.',
    ['feet|Working foot flat, other heel a little further forward.', 'hips|Lift until your hips are straight.', 'core|Chin tucked, ribs down.'],
    ['Pushing with both legs equally.', 'Letting the bar tilt.']);
  X('frog-pump', 'Frog Pump', 'Bodyweight', 'hipThrust', { floor: true, frog: true, load: 'none' }, 'glute-max:69 glute-med:50 adductors:42', '3 × 20–40', '45 s',
    'Soles together, knees out: quick, high-rep work for the top of the movement.',
    ['feet|Press the soles of your feet together.', 'knees|Let your knees fall out to the side.', 'hips|Squeeze hard at the top of every rep.'],
    ['Rushing without a squeeze.', 'Feet too far away.']);
  X('fire-hydrant', 'Fire Hydrant', 'Bodyweight', 'birdDog', { side: true }, 'glute-med:76 glute-max:48 obliques:32', '3 × 15–20 / side', '45 s',
    'Opens the hip to the side without equipment. Good before a leg session.',
    ['knees|Lift your bent knee out to the side.', 'hips|Keep your hips level.', 'hands|Hands under your shoulders.'],
    ['Leaning to the other side.', 'Lifting so high that your back twists.']);
  X('banded-side-walk', 'Banded Side Walk', 'Mini band', 'bandWalk', {}, 'glute-med:83 glute-max:54 quads-outer:40 quads-inner:40', '3 × 10–15 steps / side', '45–60 s',
    'Small steps against a band switch on the side of your hips.',
    ['knees|Band just above your knees.', 'hips|Stay low, hips level.', 'feet|Small steps, keep tension on the band.'],
    ['Letting your knees fall inwards.', 'Swinging your upper body.']);
  X('side-lying-adduction', 'Side-Lying Adduction', 'Bodyweight', 'sideAdd', {}, 'adductors:77', '3 × 15–25 / side', '45 s',
    'Lift your lower leg towards the ceiling. Looks easy, feels hard after fifteen reps.',
    ['feet|Place your top foot on the floor in front of you.', 'knees|Keep your lower leg straight.', 'hips|Do not roll backwards.'],
    ['Turning your toes up.', 'Swinging your leg.']);
  X('sled-push', 'Sled Push', 'Sled', 'sled', {}, 'quads-outer:76 quads-inner:75 glute-max:76 calves-soleus:66 calves-gastroc:62 quads-center:48 hamstrings-outer:36 hamstrings-inner:36 upper-abs:34', '4–6 × 15–20 m', '90–120 s',
    'Hard leg work with almost no soreness, because there is no lowering part.',
    ['hips|Lean in, one line from heel to head.', 'feet|Push off from the balls of your feet.', 'elbows|Arms long and firm.'],
    ['Standing too upright.', 'Tiny steps with a heavy sled.']);

  // --- more calves and shins ---
  X('donkey-calf-raise', 'Donkey Calf Raise', 'Machine', 'donkeyCalf', {}, 'calves-gastroc:94 calves-soleus:85', '3–4 × 10–20', '60–90 s',
    'Bending at the hips lets you load your calves in a deep stretch, with the weight on your hips.',
    ['feet|Balls of your feet on the edge.', 'ankles|Sink your heels and pause for a second.', 'knees|Keep your knees almost straight.'],
    ['Bouncing out of the stretch.', 'Bending your knees to cheat.']);
  X('bodyweight-calf-raise', 'Bodyweight Calf Raise', 'Step', 'calfRaise', { kind: 'body' }, 'calves-gastroc:79 calves-soleus:74', '3 × 15–30', '45–60 s',
    'A step and your own body weight. Move to one leg once thirty reps are easy.',
    ['ankles|Let your heels sink below the step.', 'feet|Push up onto your big toes.', 'hands|Hold on lightly for balance.'],
    ['Fast, short reps.', 'Doing it on a flat floor: you miss the stretch.']);
  X('seated-db-calf-raise', 'Seated Dumbbell Calf Raise', 'Dumbbells', 'dbCalf', {}, 'calves-soleus:87 calves-gastroc:34', '3 × 15–20', '60 s',
    'Bent knees put the soleus to work. Dumbbells on your knees replace the machine.',
    ['knees|Stand the dumbbells upright just behind your knees.', 'ankles|Lower your heels as far as they go.', 'feet|Press up onto the balls of your feet.'],
    ['Weights too light to feel it.', 'Skipping the stretch.']);
  X('kettlebell-shin-raise', 'Kettlebell Shin Raise', 'Kettlebell', 'shinRaise', { kind: 'kb' }, 'tibialis:89', '3 × 12–20 / side', '45 s',
    'Hang a light kettlebell on your foot and lift your toes. No special machine needed.',
    ['feet|Hang the handle over the middle of your foot.', 'ankles|Pull your toes up towards your shin.', 'knees|Keep your knee still.'],
    ['Lifting your whole leg.', 'Letting your foot drop.']);
  X('seated-shin-raise', 'Seated Shin Raise', 'Bodyweight', 'shinRaise', {}, 'tibialis:66', '3 × 25–40', '30–45 s',
    'The lightest way to train your shins. You can do it at your desk.',
    ['feet|Heels stay on the floor.', 'ankles|Lift your toes as high as you can.', 'knees|Slide your feet forward to make it harder.'],
    ['Rolling your feet outwards.', 'Stopping before it burns.']);

  // --- expanded legs ---
  X('poliquin-step-up', 'Poliquin Heel-Elevated Step-Up', 'Dumbbells', 'poliquinStep', {}, 'quads-inner:91 quads-outer:86 quads-center:62 glute-max:72 glute-med:66 calves-soleus:48 adductors:54', '3 × 10–15 / side', '75 s',
    'A raised heel and controlled front-heel touch maximize knee-over-toe travel for the inner quad without pushing off the back foot.',
    ['feet|Place your working heel on the wedge and pull the toes of your free foot up.', 'knees|Let your working knee glide smoothly forward over your toes.', 'hips|Tap your free heel lightly on the floor, then drive straight back up.'],
    ['Pushing off the floor with your free toes.', 'Dropping quickly into the bottom without control.']);
  X('atg-split-squat', 'ATG Full-Range Split Squat', 'Dumbbells', 'atgSplit', {}, 'quads-inner:92 quads-outer:89 quads-center:68 glute-max:86 hip-flexors:66 adductors:68 glute-med:64 calves-soleus:52', '3 × 8–12 / side', '90 s',
    'Full knee flexion loads the quads at maximum length while the straight back leg stretches the hip flexors under control.',
    ['knees|Drive your front knee far forward until your hamstring covers your calf.', 'hips|Keep your back leg long and straight with the rear knee off the floor.', 'chest|Stay tall over your hips through the whole descent and drive.'],
    ['Dropping your back knee straight down into a short lunge.', 'Rounding your torso forward onto your front thigh.']);
  X('spanish-squat', 'Banded Spanish Squat', 'Band', 'spanishSquat', {}, 'quads-outer:91 quads-inner:90 quads-center:74 glute-max:64 adductors:56 calves-soleus:32', '3–4 × 10–15', '90 s',
    'A heavy band behind your knees lets you sit straight back with vertical shins, isolating the quads and patellar tendon safely.',
    ['knees|Anchor a thick band behind both knee creases and lean back into its tension.', 'chest|Keep your torso upright and shins vertical as you sit to parallel.', 'hips|Drive your knees back straight into the band to lock out cleanly.'],
    ['Letting the band pull your knees forward over your toes.', 'Folding your chest forward instead of sitting upright.']);
  X('copenhagen-adduction-raise', 'Dynamic Copenhagen Adductor Raise', 'Bench', 'copeRaise', {}, 'adductors:94 obliques:76 glute-med:58 upper-abs:42 lower-abs:40', '3 × 8–12 / side', '90 s',
    'Dynamic eccentric and concentric adductor loading shown in clinical trials to build groin strength and lower adductor injury risk.',
    ['hips|Support your top inner leg on the bench and lower your hips smoothly towards the floor.', 'knees|Drive your hips back into a straight line while lifting your bottom leg to meet the bench.', 'elbows|Keep your bottom elbow stacked under your shoulder.'],
    ['Rolling your chest forward instead of staying stacked sideways.', 'Using a straight-leg lever before you can control knee-supported reps.']);
  X('standing-db-calf-raise', 'Standing Dumbbell Calf Raise', 'Dumbbells', 'dbStandCalf', {}, 'calves-gastroc:89 calves-soleus:84 forearms:50 upper-traps:36', '4 × 10–15', '75 s',
    'Straight-knee calf raises with heavy dumbbells load the gastrocnemius deeply in the stretched position without needing a machine.',
    ['feet|Place the balls of both feet firmly on the edge of a solid block.', 'ankles|Lower your heels into a full stretch and pause briefly at the bottom.', 'knees|Keep both knees straight as you press high onto your big toes.'],
    ['Bouncing rapidly out of the bottom stretch.', 'Bending your knees to push the weight higher.']);
  X('band-dorsiflexion', 'Banded Seated Tibialis Dorsiflexion', 'Band', 'bandTib', {}, 'tibialis:88', '3 × 15–25 / side', '45–60 s',
    'A light anchored band loads ankle dorsiflexion smoothly at peak shortening to strengthen the shins anywhere.',
    ['feet|Loop the band snugly across your forefoot with tension already on it.', 'ankles|Pull your toes back towards your shin as far as they will go.', 'knees|Keep your leg straight and still so only your ankle moves.'],
    ['Letting the band snap your foot back without control.', 'Pulling your knee back instead of flexing your ankle.']);
  X('single-leg-back-extension', 'Single-Leg 45° Back Extension', 'Roman chair', 'slBackExt', {}, 'hamstrings-outer:88 glute-max:87 lower-back:84 hamstrings-inner:85 glute-med:56 obliques:46 adductors:44', '3 × 8–12 / side', '90 s',
    'Locking one leg on the 45° bench doubles posterior-chain load per side and fixes left-right hamstring and glute imbalances.',
    ['hips|Set the pad below your hip crease and keep both hip bones level.', 'feet|Lock one heel firmly under the roller while the free leg stays clear.', 'lowerback|Hinge smoothly down and extend until your body forms one straight line.'],
    ['Twisting your pelvis open towards the free side.', 'Overarching your lower back past a straight line at the top.']);
  X('seated-good-morning', 'Seated Barbell Good Morning', 'Barbell', 'seatedGM', {}, 'adductors:86 lower-back:87 glute-max:80 hamstrings-outer:52 hamstrings-inner:54 upper-abs:34', '3–4 × 8–12', '2 min',
    'Sitting wide on a bench takes hamstring tightness out and loads your adductors and spinal erectors through a deep hip hinge.',
    ['feet|Straddle the bench with feet wide and toes turned out.', 'lowerback|Brace hard and fold forward from your hips with a flat back.', 'shoulders|Keep the bar locked tight across your upper back as you drive tall.'],
    ['Rounding your lower back to reach deeper between your knees.', 'Letting your heels lift off the floor as you hinge.']);

  // --- expanded legs (round 2) ---
  X('reverse-sled-drag', 'Reverse Sled Drag', 'Sled', 'reverseSled', {}, 'quads-inner:91 quads-outer:86 quads-center:74 tibialis:72 glute-max:66 calves-soleus:56 calves-gastroc:48 forearms:44', '4 × 20–30 m', '90 s',
    'Walking backward against a loaded sled floods the quads and shins with concentric knee-extension work and almost zero soreness.',
    ['hips|Lean back slightly into taut straps with straight arms.', 'knees|Step backward from toe to heel and lock each knee cleanly straight before the next step.', 'feet|Keep steady, deliberate steps so the sled glides smoothly.'],
    ['Taking tiny hurried steps without straightening your knee.', 'Pulling with bent arms instead of driving through your legs.']);
  X('seated-db-tibialis-raise', 'Seated Dumbbell Tibialis Raise', 'Dumbbell', 'dbTibRaise', {}, 'tibialis:90', '3 × 15–25', '60 s',
    'Pinching a single dumbbell between your feet loads ankle dorsiflexion progressively with zero specialty machines.',
    ['feet|Pinch the dumbbell securely between the arches of both feet off the bench edge.', 'ankles|Lower into full stretch, then pull your toes high towards your shins.', 'knees|Keep your calves flat and still on the bench throughout.'],
    ['Using a dumbbell too heavy to pinch securely.', 'Bending your knees to drag the weight backward.']);
  X('banded-tke', 'Banded Terminal Knee Extension', 'Band', 'bandedTke', {}, 'quads-inner:86 quads-outer:72 quads-center:58 calves-soleus:28', '3 × 15–25 / side', '45–60 s',
    'Isolates the final 30° of knee lockout against horizontal band tension, a clinical staple for inner-quad strength and knee comfort.',
    ['knees|Loop a thick band behind the knee crease and let the knee bend forward smoothly.', 'feet|Drive your heel flat to the floor as you straighten your knee fully against the band.', 'hips|Stand tall with hips square and squeeze your quad hard for a second at lockout.'],
    ['Snapping the knee backward wildly instead of controlling lockout.', 'Standing so close that the band loses tension at the start.']);
  X('double-kb-front-squat', 'Double Kettlebell Front Squat', 'Kettlebell', 'doubleKbSquat', {}, 'quads-outer:88 quads-inner:88 glute-max:82 adductors:74 upper-abs:60 lower-back:58 quads-center:50 mid-traps:48 calves-soleus:36 glute-med:46', '3–4 × 6–12', '2 min',
    'Two bells racked in front hold your torso upright for deep quad work while challenging your upper back and core hard.',
    ['hands|Rack both kettlebells tight against your chest with wrists straight and thumbs near your collarbones.', 'elbows|Keep your elbows tucked down and forward throughout the squat.', 'hips|Sit deep between your heels with your whole foot planted.'],
    ['Letting the bells pull your upper back into a rounded slump.', 'Flaring your elbows wide so the weights drift away from your body.']);
  X('barbell-overhead-squat', 'Barbell Overhead Squat', 'Barbell', 'overheadSquat', {}, 'quads-outer:88 quads-inner:87 glute-max:84 adductors:76 lower-traps:68 mid-traps:64 serratus:72 lower-back:68 upper-abs:58 front-delts:52 side-delts:48 quads-center:48 calves-soleus:40', '3–4 × 4–8', '2–3 min',
    'Squatting with a barbell locked overhead unites full-depth leg strength with thoracic mobility and scapular stability.',
    ['hands|Take a wide snatch grip and push actively up into the bar with locked elbows.', 'core|Keep the bar stacked directly over mid-foot from top to bottom.', 'hips|Sit straight down between your heels without letting your chest collapse.'],
    ['Allowing the bar to drift forward ahead of your toes.', 'Bending your elbows as you reach the bottom of the squat.']);
  X('skater-squat', 'Skater Squat', 'Dumbbells', 'skaterSquat', {}, 'glute-max:88 quads-outer:84 quads-inner:84 glute-med:82 adductors:64 hamstrings-outer:46 hamstrings-inner:44 quads-center:48 calves-soleus:44 lower-back:38', '3 × 6–12 / side', '90 s',
    'A hip-dominant single-leg squat that loads glutes and quads heavily without the hamstring flexibility limit of a pistol squat.',
    ['knees|Fold your back leg behind you and lower slowly until the rear knee kisses a low pad.', 'hands|Reach light dumbbells forward as you descend to keep your balance over mid-foot.', 'feet|Keep your back toes off the floor so only the front leg drives you up.'],
    ['Dropping onto your back knee and pushing off the rear toes.', 'Letting your standing knee collapse inward.']);
  X('standing-barbell-calf-raise', 'Standing Barbell Calf Raise', 'Barbell', 'barStandCalf', {}, 'calves-gastroc:92 calves-soleus:87 lower-back:28 upper-traps:26', '4 × 8–15', '90 s',
    'Heavy straight-knee calf raises on a block with a free barbell load the gastrocnemius deeply in any rack without a calf machine.',
    ['feet|Plant the balls of both feet firmly on the edge of a sturdy block.', 'ankles|Lower your heels into a full stretch and pause briefly at the bottom.', 'knees|Keep your knees straight and core braced as you drive high onto your toes.'],
    ['Bouncing rapidly out of the stretch.', 'Rolling outward onto your pinky toes under heavy weight.']);
  X('single-leg-seated-calf-raise', 'Single-Leg Seated Calf Raise', 'Machine', 'slSeatedCalf', {}, 'calves-soleus:91 calves-gastroc:40', '3–4 × 10–15 / side', '60 s',
    'Trains the deep soleus one side at a time to fix left-right calf asymmetries crucial for running and jumping.',
    ['knees|Keep your working knee at 90° directly beneath the thigh pad.', 'ankles|Lower your heel slowly all the way down, then press smoothly to full height.', 'feet|Drive evenly through your big toe and keep your free foot relaxed on the floor.'],
    ['Bouncing the lever arm off the bottom.', 'Letting the working knee drift inward or outward.']);

  // --- expanded legs (v16) ---
  X('seated-cable-leg-extension', 'Seated Cable Leg Extension', 'Cable', 'cableLegExt', {}, 'quads-center:91 quads-inner:87 quads-outer:86', '3–4 × 10–15 / side', '60 s',
    'Trains the rectus femoris directly with smooth cable resistance when a leg-extension machine is not available.',
    ['ankles|Attach an ankle strap snugly above your foot with the low pulley behind the bench.', 'hips|Sit tall and keep your thigh planted flat on the bench throughout.', 'knees|Extend smoothly to a full straight-knee squeeze, then lower slowly.'],
    ['Kicking rapidly with momentum instead of controlling the cable.', 'Lifting your hip off the bench as you straighten your leg.']);
  X('seated-band-hip-abduction', 'Seated Banded Hip Abduction', 'Band', 'seatBandAbd', {}, 'glute-med:89 glute-max:54', '3 × 15–25', '45–60 s',
    'Pushing your knees wide against a heavy loop band while seated isolates the upper and side glutes with smooth rising tension.',
    ['knees|Loop a heavy band just above your knees and start with feet planted hip-width.', 'hips|Lean slightly forward at the hips with a flat back.', 'feet|Drive your knees wide against the band, pause briefly, and return slowly.'],
    ['Rocking your torso back and forth to open your knees.', 'Letting the band snap your knees shut between reps.']);
  X('eccentric-step-down', 'Controlled Lateral Step-Down', 'Step', 'stepDown', {}, 'quads-inner:88 quads-outer:85 glute-med:86 glute-max:80 quads-center:64 calves-soleus:48 adductors:52', '3 × 10–15 / side', '60–75 s',
    'Slow unilateral lowering over a step builds quad braking strength and knee-tracking control prized by runners and cyclists.',
    ['knees|Track your standing knee smoothly over your middle toes as you lower.', 'feet|Pull the toes of your free foot up and touch your heel lightly to the floor.', 'hips|Keep your pelvis level and drive straight back up through your standing foot.'],
    ['Letting your standing knee collapse inward.', 'Pushing off the floor with your free foot to cheat back up.']);
  X('landmine-single-leg-rdl', 'Landmine Single-Leg RDL', 'Landmine', 'landSlRdl', {}, 'hamstrings-outer:88 glute-max:88 glute-med:82 hamstrings-inner:84 lower-back:64 adductors:52 forearms:54 calves-soleus:44', '3 × 8–12 / side', '90 s',
    'The hinged bar guides your balance so you can load single-leg hamstrings and glutes heavier than with free dumbbells.',
    ['hands|Hold the end of the bar in the hand opposite your standing leg.', 'hips|Push your hips back with both hip bones square to the floor.', 'knees|Keep a soft, steady bend in your standing knee as your back leg reaches long.'],
    ['Opening your pelvis sideways towards the free leg.', 'Rounding your lower back to reach the bar closer to the floor.']);
  X('single-leg-leg-press-calf', 'Single-Leg Leg-Press Calf Raise', 'Machine', 'legPress', { calf: true, one: true, w: 0.11 }, 'calves-gastroc:93 calves-soleus:86', '3–4 × 10–15 / side', '60 s',
    'Heavy straight-knee calf pressing one leg at a time builds unilateral Achilles and gastrocnemius capacity without loading your spine.',
    ['feet|Place only the ball of your working foot low on the footplate.', 'knees|Keep your working knee straight but softly unlocked throughout.', 'ankles|Sink slowly into a deep stretch, pause briefly, then press all the way up.'],
    ['Bending your knee to press the sled with your quad.', 'Bouncing rapidly out of the stretch.']);
  X('bent-knee-standing-calf-raise', 'Bent-Knee Standing Calf Raise', 'Step', 'bentStandCalf', {}, 'calves-soleus:90 calves-gastroc:48 quads-outer:34 quads-inner:34', '3–4 × 12–20', '60 s',
    'Holding a steady 35° knee bend while standing on a step isolates the deep soleus anywhere without a seated calf machine.',
    ['knees|Bend both knees to about 35° and lock that exact angle in place.', 'ankles|Lower your heels deep below the step, then press high onto your big toes.', 'hands|Hold a rail lightly for balance without pulling yourself up.'],
    ['Straightening your knees as you rise onto your toes.', 'Rushing short reps without hitting the bottom stretch.']);
  X('single-leg-lying-leg-curl', 'Single-Leg Lying Leg Curl', 'Machine', 'slLyingCurl', {}, 'hamstrings-inner:91 hamstrings-outer:89 calves-gastroc:44 glute-max:26', '3–4 × 8–12 / side', '60 s',
    'Trains each hamstring independently at an extended hip angle to correct side-to-side deficits linked to sprint strains.',
    ['hips|Press both hips firmly into the bench pad from start to finish.', 'knees|Line your working knee just past the bench edge while the free leg rests straight.', 'ankles|Curl your heel smoothly towards your glute and lower under full control.'],
    ['Lifting your hips off the pad to finish the top of the curl.', 'Dropping the roller quickly back to straight.']);
  X('weighted-heel-walk', 'Dumbbell Heel Walk', 'Dumbbells', 'heelWalk', {}, 'tibialis:87 forearms:60 upper-traps:54 glute-med:46 calves-soleus:32', '3 × 20–30 m', '60 s',
    'Walking strictly on your heels with loaded hands trains gait-specific anterior shin endurance to shield runners against shin splints.',
    ['feet|Pull your toes high towards your shins so only your heels touch the floor.', 'shoulders|Stand tall with dumbbells at your sides and shoulders back.', 'ankles|Take short, steady steps without letting your forefoot slap down.'],
    ['Letting your toes droop towards the floor halfway through the walk.', 'Leaning backward with an arched lower back.']);
};
