/** Abs, obliques, hip flexors and neck. Same fields as push.js. */
export default (X) => {
  X('kneeling-cable-crunch', 'Kneeling Cable Crunch', 'Cable', 'cableCrunch', {}, 'obliques:58 lats:26 serratus:30', '3–4 × 10–15', '75 s',
    'Abs grow like any other muscle: this lets you add weight every week.',
    ['hips|Keep your hips still, do not sit back.', 'core|Curl your ribs towards your pelvis.', 'head|Hold the rope beside your head.'],
    ['Pulling with your arms.', 'Bowing from the hips with a flat back.']);
  X('machine-crunch', 'Ab Crunch Machine', 'Machine', 'abMachine', {}, 'lower-abs:72 obliques:52 hip-flexors:40', '3–4 × 10–15', '75 s',
    'Easy to load precisely and to keep strict.',
    ['core|Breathe out and curl your ribs down.', 'upperback|Upper back stays on the pad.', 'hands|Hands only hold on.'],
    ['Pulling with your arms.', 'Moving from your hips.']);
  X('weighted-decline-crunch', 'Weighted Decline Crunch', 'Decline bench', 'crunch', { decline: 18, weight: true }, 'lower-abs:70 obliques:56', '3 × 10–15', '75 s',
    'The slope adds range, the plate adds weight.',
    ['core|Roll up one vertebra at a time.', 'chest|Hold the plate against your chest.', 'lowerback|Lower until your shoulders touch.'],
    ['Pulling yourself up with your legs.', 'Dropping back.']);
  X('decline-sit-up', 'Decline Sit-Up', 'Decline bench', 'crunch', { decline: 18, situp: 42 }, 'upper-abs:84 lower-abs:74 obliques:60', '3 × 10–20', '75 s',
    'Your hip flexors help out, so your abs work through a longer range.',
    ['core|Start by curling your ribs, then come up.', 'hands|Hands lightly beside your head.', 'lowerback|Roll down slowly.'],
    ['Yanking your neck.', 'Coming up with a flat back.']);
  X('sit-up', 'Sit-Up', 'Bodyweight', 'crunch', { situp: 62, f: [0, 44] }, 'upper-abs:73 lower-abs:64 obliques:56 hip-flexors:68 quads-center:32', '3 × 15–25', '60 s',
    'More range than a crunch. Your hip flexors help in the second half.',
    ['core|Curl your ribs first, then come up.', 'hands|Hands lightly beside your head.', 'feet|Feet flat on the floor.', 'lowerback|Roll down slowly.'],
    ['Pulling on your neck.', 'Throwing yourself up.']);
  X('crunch', 'Crunch', 'Bodyweight', 'crunch', {}, 'lower-abs:56 obliques:48', '3 × 15–25', '45 s',
    'Short, simple and safe. Slow reps make it count.',
    ['core|Lift only your shoulder blades.', 'head|Keep space between chin and chest.', 'hands|Fingers beside your ears.'],
    ['Pulling on your neck.', 'Rushing.']);
  X('ab-wheel-rollout', 'Ab Wheel Rollout', 'Ab wheel', 'abWheel', {}, 'lats:46 triceps-long:36 hip-flexors:42 mid-lower-chest:28', '3 × 6–12', '90 s',
    'Among the highest activation of upper and lower abs measured.',
    ['core|Squeeze your abs and glutes before you roll.', 'lowerback|Back slightly rounded, never sagging.', 'hands|Roll out only as far as you can stay tight.'],
    ['Letting your hips sag.', 'Pulling back with your arms only.']);
  X('hanging-leg-raise', 'Hanging Leg Raise', 'Pull-up bar', 'legRaise', {}, 'obliques:74 forearms:56 lats:34 quads-center:46', '3 × 8–15', '90 s',
    'The hardest bodyweight test for the lower abs, once you curl your pelvis.',
    ['hips|Tilt your pelvis up: that is the ab part.', 'feet|Lift your legs above hip height.', 'shoulders|Shoulders active, no swinging.'],
    ['Swinging.', 'Stopping when your thighs are level.']);
  X('hanging-knee-raise', 'Hanging Knee Raise', 'Pull-up bar', 'legRaise', { bent: true }, 'lower-abs:90 upper-abs:80 obliques:72 hip-flexors:82 forearms:56 lats:32 quads-center:34', '3 × 10–15', '75 s',
    'Among the highest upper and lower ab activation measured, and easier than with straight legs.',
    ['knees|Bring your knees towards your chest.', 'hips|Tilt your pelvis up at the top: that is the ab part.', 'shoulders|Shoulders active, no swinging.'],
    ['Swinging.', 'Stopping when your thighs are level.']);
  X('captains-chair-raise', 'Captain’s Chair Knee Raise', 'Captain’s chair', 'legRaise', { kind: 'chair', bent: true }, 'upper-abs:72 obliques:70 quads-center:34', '3 × 10–20', '75 s',
    'Your arms are supported, so your abs give up before your grip does.',
    ['lowerback|Back against the pad.', 'knees|Bring your knees towards your chest.', 'hips|Curl your hips off the pad at the top.'],
    ['Swinging your legs.', 'Only lifting your knees to hip height.']);
  X('hanging-oblique-raise', 'Hanging Twisting Knee Raise', 'Pull-up bar', 'legRaise', { bent: true, twist: 38 }, 'upper-abs:70 lower-abs:86 forearms:56 hip-flexors:82 lats:32', '3 × 8–12 / side', '90 s',
    'Adds a twist to the knee raise, so your side abs work at full strength.',
    ['knees|Bring both knees to one side.', 'hips|Turn from your waist and curl up.', 'shoulders|Hang still between reps.'],
    ['Swinging around.', 'Moving only your legs.']);
  X('incline-reverse-crunch', 'Incline Reverse Crunch', 'Incline bench', 'reverseCrunch', { th: 25 }, 'obliques:66 hip-flexors:58 lats:26', '3 × 10–15', '75 s',
    'The slope makes you lift your whole pelvis against gravity.',
    ['hips|Curl your hips off the bench.', 'knees|Knees towards your face.', 'lowerback|Lower one vertebra at a time.'],
    ['Swinging your legs.', 'Only bending your hips.']);
  X('cable-reverse-crunch', 'Cable Reverse Crunch', 'Cable', 'reverseCrunch', { cable: true }, 'upper-abs:66 obliques:60 hip-flexors:62', '3 × 10–15', '75 s',
    'Adds real weight to the reverse crunch.',
    ['hips|Pull your pelvis towards your ribs.', 'feet|Strap around your ankles.', 'lowerback|Lower slowly.'],
    ['Pulling only with your hips.', 'Arching at the bottom.']);
  X('lying-leg-raise', 'Lying Leg Raise', 'Bodyweight', 'lyingRaise', {}, 'hip-flexors:78 lower-abs:71 upper-abs:52 obliques:50 quads-center:46', '3 × 10–20', '60 s',
    'Your hip flexors lift while your lower abs keep your back on the floor.',
    ['lowerback|Press your lower back into the floor.', 'feet|Lower your legs slowly, stop just above the floor.', 'hips|At the top, tip your pelvis up a little.', 'hands|Hands beside or under your hips.'],
    ['Lower back arching: bend your knees.', 'Dropping your legs.']);
  X('v-up', 'V-Up', 'Bodyweight', 'vup', {}, 'obliques:58 quads-center:48', '3 × 8–15', '75 s',
    'Upper and lower body fold together: no equipment, high tension.',
    ['core|Fold in the middle, not at your neck.', 'hands|Reach for your feet.', 'lowerback|Lower without slamming down.'],
    ['Using momentum.', 'Arching at the bottom.']);
  X('bicycle-crunch', 'Bicycle Crunch', 'Bodyweight', 'bicycle', {}, 'lower-abs:72', '3 × 20–30', '60 s',
    'Combines a crunch with rotation. Slow is harder.',
    ['shoulders|Turn your shoulder, not just your elbow.', 'knees|Opposite knee comes in.', 'lowerback|Lower back stays on the floor.'],
    ['Pedalling fast.', 'Pulling on your neck.']);
  X('plank', 'Plank', 'Bodyweight', 'plank', {}, 'obliques:52 serratus:48 quads-center:34 glute-max:28 front-delts:30', '3 × 30–60 s', '60 s',
    'Teaches you to brace. Once you can hold a minute, move on to harder moves.',
    ['elbows|Elbows under your shoulders.', 'hips|Tuck your pelvis, squeeze your glutes.', 'core|One line from head to heels.'],
    ['Hips sagging or too high.', 'Holding your breath.']);
  X('hollow-hold', 'Hollow Hold', 'Bodyweight', 'vup', { hold: true }, 'upper-abs:70 lower-abs:70 obliques:50 hip-flexors:58 quads-center:40', '3 × 20–40 s', '60 s',
    'The gymnast’s plank: arms and legs long, lower back on the floor.',
    ['lowerback|Press your lower back into the floor.', 'feet|Legs straight, as low as your back allows.', 'hands|Arms long beside your ears.'],
    ['Lower back lifting: raise your legs or bend your knees.', 'Holding your breath.']);
  X('side-plank', 'Side Plank', 'Bodyweight', 'plank', { side: true }, 'lower-back:36 upper-abs:38 adductors:34', '3 × 20–45 s / side', '60 s',
    'Side abs and side glutes together, with little load on your spine.',
    ['elbows|Elbow under your shoulder.', 'hips|Push your hips up and forward.', 'feet|One line from head to feet.'],
    ['Hips dropping.', 'Rolling forward.']);
  X('cable-woodchopper', 'Cable Woodchop', 'Cable', 'woodchop', {}, 'upper-abs:56 lower-abs:48 serratus:40 glute-med:36 lats:34', '3 × 10–15 / side', '60 s',
    'Loads your side abs in the rotation they are made for.',
    ['core|Turn your ribs, not just your arms.', 'hips|Let your back foot pivot.', 'elbows|Arms long and fairly still.'],
    ['Pulling with your arms.', 'Twisting only at the knees.']);
  X('low-high-woodchop', 'Low-to-High Woodchop', 'Cable', 'woodchop', { from: 'low' }, 'obliques:86 upper-abs:46 lower-abs:44 glute-med:40 front-delts:40 glute-max:40', '3 × 10–15 / side', '60 s',
    'The same rotation from the ground up, with your legs joining in.',
    ['hips|Start low, turn and rise.', 'core|Ribs lead, arms follow.', 'feet|Pivot on your back foot.'],
    ['Lifting with your shoulders.', 'Rounding at the bottom.']);
  X('cable-pallof-press', 'Pallof Press', 'Cable', 'pallof', {}, 'upper-abs:48 lower-abs:48 glute-med:34 front-delts:26 serratus:34', '3 × 8–12 / side', '60 s',
    'Your side abs work hard to stop you from turning.',
    ['core|Brace and stay square to the front.', 'hands|Press straight out, hold two seconds.', 'knees|Soft knees, feet hip-width.'],
    ['Letting the cable turn you.', 'Standing too close to the stack.']);
  X('torso-rotation-machine', 'Torso Rotation Machine', 'Machine', 'twist', { machine: true }, 'upper-abs:44 lower-abs:42 lower-back:40', '3 × 12–15 / side', '60 s',
    'A guided twist that is easy to load step by step.',
    ['core|Turn from your waist, slowly.', 'hips|Hips stay locked in the seat.', 'chest|Chest against the pad.'],
    ['Using momentum.', 'Choosing a range that hurts your back.']);
  X('russian-twist', 'Russian Twist', 'Weight plate', 'twist', {}, 'upper-abs:62 lower-abs:58 hip-flexors:56', '3 × 16–24', '60 s',
    'A home classic for your side abs.',
    ['chest|Lean back with a long spine.', 'core|Turn your shoulders, not just the plate.', 'feet|Keep your feet still.'],
    ['Rounding your back.', 'Only moving your arms.']);
  X('side-bend', 'Dumbbell Side Bend', 'Dumbbell', 'sideBend', {}, 'lower-back:48 forearms:44 upper-traps:34', '3 × 12–15 / side', '60 s',
    'Direct loading in the stretched position, one side at a time.',
    ['hips|Bend straight sideways.', 'hands|Weight in one hand only.', 'core|Come up just past straight.'],
    ['Holding two dumbbells: they cancel each other out.', 'Leaning forward.']);
  X('suitcase-carry', 'Suitcase Carry', 'Dumbbell', 'carry', { one: true }, 'upper-abs:38 lower-back:52 upper-traps:58 forearms:82 calves-soleus:42', '3 × 20–30 m / side', '90 s',
    'One weight tries to pull you over. Your side abs refuse.',
    ['shoulders|Shoulders level.', 'core|Walk as if you carry nothing.', 'feet|Short, controlled steps.'],
    ['Leaning away from the weight.', 'Holding your breath.']);
  X('dead-bug', 'Dead Bug', 'Bodyweight', 'deadBug', {}, 'upper-abs:54 obliques:46 hip-flexors:46', '3 × 8–12 / side', '45 s',
    'Trains your abs to keep your lower back still: a perfect start for beginners.',
    ['lowerback|Press your lower back into the floor.', 'feet|Reach out slowly with opposite arm and leg.', 'core|Breathe out as you stretch.'],
    ['Lower back coming off the floor.', 'Going too fast.']);
  X('mountain-climber', 'Mountain Climber', 'Bodyweight', 'climber', {}, 'upper-abs:52 obliques:54 front-delts:42 serratus:52 quads-center:50 triceps-long:28', '3 × 30–45 s', '45 s',
    'Core work and conditioning at the same time.',
    ['shoulders|Shoulders above your hands.', 'hips|Hips stay low and still.', 'knees|Knee towards your chest.'],
    ['Hips bouncing.', 'Hands too far forward.']);
  X('l-sit', 'L-Sit', 'Parallettes', 'lsit', {}, 'upper-abs:70 lower-abs:80 triceps-long:46 obliques:50 lats:40 lower-traps:44', '4 × 10–20 s', '90 s',
    'A gymnast’s hold for your hip flexors and lower abs. Start with bent knees.',
    ['shoulders|Push the bars down, long neck.', 'feet|Legs straight in front of you.', 'core|Lift your thighs, not your chin.'],
    ['Shoulders creeping up.', 'Bending your elbows.']);
  X('bird-dog', 'Bird Dog', 'Bodyweight', 'birdDog', {}, 'glute-max:48 glute-med:42 obliques:36 mid-traps:34 hamstrings-outer:36 hamstrings-inner:36', '3 × 8–12 / side', '45 s',
    'Gentle training for your lower back, often used in rehab.',
    ['hips|Keep your hips level.', 'feet|Reach long with opposite arm and leg.', 'lowerback|No arching.'],
    ['Lifting your leg too high.', 'Turning your hips open.']);
  X('superman', 'Back Extension on the Floor', 'Bodyweight', 'superman', {}, 'glute-max:46 hamstrings-outer:38 hamstrings-inner:38 lower-traps:46 rear-delts:34 mid-traps:42', '3 × 12–15', '45 s',
    'Lower-back endurance without any equipment.',
    ['chest|Lift your chest and legs a little.', 'head|Look at the floor.', 'lowerback|Hold for two seconds.'],
    ['Throwing yourself up.', 'Craning your neck.']);
  X('neck-curl', 'Neck Curl', 'Weight plate', 'neck', {}, '', '3 × 15–25', '60 s',
    'Trains the front of your neck. Start very light.',
    ['head|Nod your chin towards your chest.', 'hands|Hold a small plate on a towel.', 'shoulders|Shoulders stay on the bench.'],
    ['Jerking the weight.', 'Starting with more than 2.5 kg.']);
  X('neck-extension', 'Neck Extension', 'Weight plate', 'neck', { dir: 'ext' }, 'upper-traps:42', '3 × 15–25', '60 s',
    'Direct neck work made necks 13% bigger in twelve weeks. Squats and deadlifts alone did not.',
    ['head|Move only your head, slowly.', 'hands|Hold the plate on the back of your head.', 'chest|Chest stays on the bench.'],
    ['Going too heavy.', 'Throwing your head back.']);

  // --- more abs ---
  X('toes-to-bar', 'Toes-to-Bar', 'Pull-up bar', 'legRaise', { high: true }, 'lower-abs:94 upper-abs:87 hip-flexors:89 obliques:56 lats:44 forearms:60 quads-center:52', '3 × 5–12', '2 min',
    'The full hanging leg raise: your pelvis curls all the way up.',
    ['hands|Hang with active shoulders.', 'hips|Curl your pelvis up, do not only lift your legs.', 'feet|Bring your feet to the bar without swinging.'],
    ['Kicking up with momentum.', 'Dropping your legs on the way down.']);
  X('captains-chair-leg-raise', 'Captain’s Chair Leg Raise', 'Captain’s chair', 'legRaise', { kind: 'chair' }, 'lower-abs:90 hip-flexors:87 upper-abs:74 obliques:50 quads-center:54', '3 × 8–15', '90 s',
    'Straight legs make the lever longer than with bent knees, while your grip can rest.',
    ['elbows|Press your forearms into the pads.', 'hips|Finish by curling your pelvis up.', 'knees|Keep your legs almost straight.'],
    ['Arching your lower back.', 'Swinging your legs.']);
  X('dragon-flag', 'Dragon Flag', 'Bench', 'reverseCrunch', { drag: true }, 'lower-abs:90 upper-abs:88 obliques:62 hip-flexors:58 lats:52 lower-back:30', '3 × 3–8', '2 min',
    'One of the hardest ab exercises: lower your whole body like a plank.',
    ['hands|Hold the bench behind your head.', 'core|Keep one straight line from shoulders to feet.', 'hips|Lower slowly, never bend at the hips.'],
    ['Sagging in your lower back.', 'Starting here: master leg raises first.']);
  X('reverse-crunch', 'Reverse Crunch', 'Bodyweight', 'reverseCrunch', { floor: true }, 'lower-abs:84 upper-abs:66 hip-flexors:48 obliques:46', '3 × 12–20', '60 s',
    'Curl your pelvis off the floor and let your legs simply come along.',
    ['hips|Roll your hips up towards your ribs.', 'knees|Keep your knees bent and still.', 'lowerback|Lower one vertebra at a time.'],
    ['Swinging your legs.', 'Pushing with your hands.']);
  X('standing-cable-crunch', 'Standing Cable Crunch', 'Cable', 'cableCrunch', { stand: true }, 'upper-abs:86 lower-abs:70 obliques:46 hip-flexors:28', '3 × 12–15', '60 s',
    'The cable crunch for people who do not like to kneel.',
    ['hands|Hold the rope beside your head.', 'core|Curl your ribs towards your pelvis.', 'hips|Keep your hips where they are.'],
    ['Bowing from the hips.', 'Pulling with your arms.']);
  X('table-top-crunch', 'Table-Top Crunch', 'Bodyweight', 'crunch', { legs: 'table' }, 'upper-abs:75 lower-abs:58 obliques:42 hip-flexors:32', '3 × 15–25', '45–60 s',
    'Legs up at 90° keep your lower back on the floor.',
    ['knees|Knees above your hips, shins level.', 'core|Curl your shoulders off the floor.', 'neck|Look up, do not pull on your head.'],
    ['Letting your knees swing towards you.', 'Pulling on your neck.']);
  X('long-lever-plank', 'Long-Lever Plank', 'Bodyweight', 'plank', { long: true }, 'upper-abs:78 lower-abs:76 obliques:66 serratus:52 glute-max:36', '3–4 × 15–40 s', '60 s',
    'Elbows further forward make the plank much harder. No need for minutes.',
    ['elbows|Elbows in front of your shoulders, under your eyes.', 'hips|Squeeze your glutes and tuck your pelvis.', 'core|Breathe while you stay tight.'],
    ['Sagging in your lower back.', 'Pushing your hips up.']);
  X('bear-plank', 'Bear Plank', 'Bodyweight', 'bear', {}, 'upper-abs:60 lower-abs:63 obliques:56 serratus:60 quads-outer:48 quads-inner:48 quads-center:44', '3 × 20–45 s', '45–60 s',
    'Knees just off the floor. Looks easy, makes your whole trunk work.',
    ['knees|Hover your knees a few centimetres above the floor.', 'lowerback|Keep your back flat like a table.', 'hands|Push the floor away.'],
    ['Lifting your hips.', 'Holding your breath.']);
  X('flutter-kicks', 'Flutter Kicks', 'Bodyweight', 'lyingRaise', { flutter: true }, 'hip-flexors:73 lower-abs:68 upper-abs:52 quads-center:50 obliques:36', '3 × 20–40 s', '45 s',
    'Small, quick kicks keep your lower abs braced the whole time.',
    ['lowerback|Press your lower back into the floor.', 'feet|Kick low and small.', 'knees|Keep your legs long.'],
    ['Arching your back: lift your legs higher.', 'Big, slow swings.']);
  X('heel-taps', 'Heel Taps', 'Bodyweight', 'heelTaps', {}, 'obliques:72 upper-abs:64 lower-abs:44', '3 × 20–30', '45 s',
    'Shoulders off the floor, reach for one heel and then the other.',
    ['core|Keep your shoulder blades off the floor.', 'hands|Reach along the floor to your heel.', 'neck|Keep your chin off your chest.'],
    ['Resting between reps.', 'Moving only your arms.']);

  // --- more obliques ---
  X('cable-rotation', 'Cable Rotation', 'Cable', 'woodchop', { from: 'mid' }, 'obliques:89 upper-abs:46 lower-abs:40 glute-med:36 serratus:30', '3 × 10–15 / side', '60 s',
    'Turning at chest height, straight against the line of the cable.',
    ['hips|Turn your hips and back foot along.', 'hands|Keep your arms long in front of your chest.', 'core|Turn from your trunk, not your arms.'],
    ['Pulling the handle with your arms.', 'Standing too close to the pulley.']);
  X('cable-side-bend', 'Cable Side Bend', 'Cable', 'sideBend', { cable: true }, 'obliques:86 lower-back:52 forearms:40 upper-traps:30', '3 × 12–15 / side', '60 s',
    'The low cable keeps pulling sideways, also when you stand upright.',
    ['core|Bend straight to the side.', 'hips|Keep your hips still.', 'hands|Let the handle hang, do not pull with your arm.'],
    ['Leaning forward.', 'Using both sides at once: they cancel out.']);
  X('side-bend-45', '45° Side Bend', 'Roman chair', 'sideBend45', {}, 'obliques:88 lower-back:60 glute-med:52', '3 × 10–15 / side', '60 s',
    'Your upper body is the weight. The obliques work from a full stretch.',
    ['hips|Side of your hip on the pad.', 'core|Lower straight to the side, then lift up.', 'feet|One foot in front of the other.'],
    ['Turning your chest to the floor.', 'Swinging up.']);
  X('side-plank-dips', 'Side Plank Hip Dips', 'Bodyweight', 'plank', { side: true, dip: 0.13 }, 'obliques:86 glute-med:74 lower-back:42 upper-abs:36 lower-abs:36', '3 × 10–20 / side', '45–60 s',
    'A side plank that moves: your lower side has to lift you every rep.',
    ['elbows|Elbow under your shoulder.', 'hips|Lower your hip to just above the floor, then lift.', 'core|Keep your chest facing forward.'],
    ['Rolling forward.', 'Resting on the floor.']);
  X('side-plank-leg-raise', 'Side Plank Leg Raise', 'Bodyweight', 'plank', { side: true, raise: true, dip: 0.02 }, 'glute-med:90 obliques:83 lower-back:40 glute-max:44', '3 × 8–15 / side', '60 s',
    'Both hips work at once. It gave the highest side-glute activity of all bodyweight moves in an EMG comparison.',
    ['hips|Keep your hips high and stacked.', 'feet|Lift your top leg, toes pointing forward.', 'elbows|Elbow under your shoulder.'],
    ['Letting your hips drop.', 'Turning your toes up.']);
  X('windshield-wipers', 'Windshield Wipers', 'Bodyweight', 'wipers', {}, 'obliques:84 lower-abs:72 upper-abs:58 hip-flexors:52', '3 × 8–12', '60 s',
    'Your legs swing from side to side while your trunk brakes them.',
    ['hands|Spread your arms and press them into the floor.', 'knees|Straight legs are hard, bent knees are easier.', 'shoulders|Both shoulders stay down.'],
    ['Letting your legs drop.', 'Turning your chest along.']);
  X('landmine-rotation', 'Landmine Rotation', 'Landmine', 'landmineTwist', {}, 'obliques:82 upper-abs:46 front-delts:46 lower-abs:40 serratus:40', '3 × 8–12', '60–90 s',
    'Swing the end of the bar from hip to hip with long arms.',
    ['hands|Hold the end of the bar with both hands.', 'elbows|Arms stay almost straight.', 'hips|Let your hips and feet turn along a little.'],
    ['Bending your arms to make it lighter.', 'Bending from your lower back.']);

  // --- more neck ---
  X('neck-side-machine', 'Neck Machine, Sideways', 'Machine', 'neckMachine', {}, 'neck:89 upper-traps:34', '2–3 × 12–20 / side', '60 s',
    'Trains the side of your neck, safely guided. Useful for contact sports.',
    ['head|Side of your head against the pad.', 'neck|Bring your ear towards your shoulder.', 'shoulders|Keep your shoulders low.'],
    ['Fast or jerky reps.', 'Adding weight too quickly.']);
  X('neck-harness', 'Neck Harness Extension', 'Neck harness', 'neckHarness', {}, 'neck:91 upper-traps:46', '2–3 × 15–25', '60–90 s',
    'The plate hangs from a head strap, so you can add weight in small steps.',
    ['hands|Lean forward, hands on your knees.', 'neck|Lower your chin slowly, then lift your head.', 'upperback|Keep your back still.'],
    ['Moving your whole torso.', 'Starting heavy: begin with 2–5 kg.']);

  // --- expanded core & neck ---
  X('garhammer-raise', 'Garhammer Raise', 'Bodyweight', 'garhammer', {}, 'lower-abs:91 upper-abs:76 hip-flexors:66 obliques:52', '3 × 10–15', '60 s',
    'Starting with thighs vertical and curling only upward removes hip-flexor momentum and keeps continuous tension on the lower abs.',
    ['knees|Start with thighs vertical and knees bent at 90°.', 'hips|Curl your tailbone off the floor to pull your knees straight towards your chest.', 'lowerback|Unroll slowly and stop as soon as your thighs return to vertical.'],
    ['Lowering your legs towards the floor so your hip flexors take over.', 'Kicking your heels up to bounce your hips off the mat.']);
  X('half-kneeling-cable-chop', 'Half-Kneeling Cable Chop', 'Cable', 'kneelChop', {}, 'obliques:91 upper-abs:62 lower-abs:52 glute-med:60 serratus:44 lats:38', '3 × 10–15 / side', '60 s',
    'Half-kneeling locks your pelvis in place so your obliques rotate your ribcage against resistance without leg momentum.',
    ['knees|Kneel on the knee closest to the cable and plant your outside foot firmly in front.', 'core|Pull the handle diagonally across your chest down past your outside hip.', 'hips|Keep your pelvis tall and still through the entire chop.'],
    ['Letting your front knee cave inward as you chop.', 'Bending your elbows and pressing down instead of turning your trunk.']);
  X('standing-ab-wheel-rollout', 'Standing Ab Wheel Rollout', 'Ab wheel', 'standAbWheel', {}, 'upper-abs:94 lower-abs:93 lats:64 serratus:62 obliques:76 triceps-long:46 hip-flexors:54 lower-back:36', '3 × 4–8', '2 min',
    'Rolling out from your feet extends the lever to your full body length, creating elite anti-extension tension across the abs and lats.',
    ['core|Tuck your pelvis and brace your abs hard before rolling forward.', 'hands|Push the wheel smoothly out until your body hovers nearly flat above the mat.', 'lowerback|Never let your lower back sag as you pull back to your feet.'],
    ['Attempting full standing reps before mastering kneeling rollouts.', 'Collapsing into a lower-back arch at full extension.']);
  X('kb-psoas-march', 'Kettlebell Foot-Hook Psoas March', 'Kettlebell', 'kbPsoasMarch', {}, 'hip-flexors:93 quads-center:66 lower-abs:58 glute-med:64 obliques:46 tibialis:48', '3 × 10–15 / side', '60 s',
    'Hooking a kettlebell over your foot while standing loads the psoas above 90° of hip flexion where it works hardest.',
    ['feet|Hook the handle across your forefoot and pull your toes up firmly.', 'knees|Drive your loaded knee above hip height and pause for a second.', 'core|Stay dead upright with your standing leg locked and glute tight.'],
    ['Leaning backward to lift your knee higher.', 'Letting your standing knee bend or your hip drop sideways.']);
  X('body-saw-plank', 'Slider Body Saw', 'Sliders', 'bodySaw', {}, 'upper-abs:88 lower-abs:86 serratus:72 lats:56 obliques:68 hip-flexors:46 front-delts:42', '3 × 8–12', '75 s',
    'Gliding backward on sliders lengthens your plank lever every rep, multiplying abdominal and serratus tension over a static hold.',
    ['elbows|Start in a tight forearm plank with both toes on sliders.', 'shoulders|Push smoothly backward through your forearms until your shoulders pass behind your elbows.', 'hips|Keep your glutes squeezed and ribs tucked as you pull back forward.'],
    ['Letting your lower back dip at the back of the slide.', 'Hiking your hips up to shorten the movement.']);
  X('band-neck-extension', 'Banded 4-Way Neck Extension', 'Band', 'bandNeck', {}, 'neck:90 upper-traps:48', '2–3 × 15–20', '60 s',
    'Smooth, rising band resistance strengthens the posterior neck safely without needing plates or a harness.',
    ['head|Loop the band snugly around the back of your head with your chin gently tucked.', 'shoulders|Sit tall with your shoulders down and upper back still.', 'core|Move slowly from chin-down flexion to upright extension against the band.'],
    ['Rocking your torso back to move the band.', 'Using a band so heavy that your chin juts forward.']);

  // --- expanded core & neck (round 2) ---
  X('ghd-sit-up', 'GHD Sit-Up', 'GHD bench', 'ghdSitup', {}, 'upper-abs:91 lower-abs:88 hip-flexors:86 quads-center:80 obliques:58', '3 × 10–15', '90 s',
    'Full-range trunk flexion on the GHD bench loads the abs, hip flexors and rectus femoris powerfully from an open hip stretch.',
    ['hips|Position your glutes just off the front edge of the main pad with feet locked tight.', 'core|Lower back smoothly with braced abs rather than collapsing into a loose arch.', 'knees|Drive your legs straight as you sit upright to touch the foot pads.'],
    ['Dropping fast into deep spinal hyperextension.', 'Doing high volume before building tolerance with shorter-range reps.']);
  X('half-kneeling-cable-lift', 'Half-Kneeling Cable Lift', 'Cable', 'kneelLift', {}, 'obliques:88 upper-abs:56 serratus:58 glute-med:58 front-delts:48 lower-abs:46', '3 × 10–15 / side', '60 s',
    'The upward diagonal partner to the half-kneeling chop: locks your hips while your obliques and serratus drive rotation upward.',
    ['knees|Kneel on the knee closest to the low pulley and plant your outside foot firmly in front.', 'core|Pull smoothly from low across your ribs to high past your opposite shoulder.', 'hips|Keep your pelvis tall and still without leaning backward.'],
    ['Arching your lower back as your arms rise.', 'Letting your front knee collapse inward during the lift.']);
  X('suitcase-deadlift', 'Suitcase Deadlift', 'Kettlebell', 'suitcaseDl', {}, 'obliques:89 glute-max:82 lower-back:80 glute-med:74 forearms:78 hamstrings-outer:64 hamstrings-inner:62 quads-outer:56 upper-traps:58', '3–4 × 6–10 / side', '90 s',
    'Lifting a heavy kettlebell beside one foot turns a deadlift into an intense anti-lateral-flexion test for your obliques and hips.',
    ['feet|Stand hip-width with the kettlebell beside your outside ankle.', 'shoulders|Keep both shoulders dead level as you hinge down and stand tall.', 'core|Brace hard on the opposite side so the weight never pulls you sideways.'],
    ['Leaning away from the kettlebell to counterbalance it.', 'Letting your weighted shoulder drop lower than the free side.']);
  X('band-lateral-neck', 'Banded Lateral Neck Flexion', 'Band', 'bandSideNeck', {}, 'neck:89 upper-traps:42', '2–3 × 15–20 / side', '60 s',
    'Strengthens the lateral neck muscles against smooth band tension anywhere, without needing a rare four-way neck machine.',
    ['head|Sit tall side-on to the anchor with the band wrapped evenly around your temple.', 'shoulders|Keep both shoulders heavy and motionless throughout every rep.', 'core|Tilt your ear smoothly away from the anchor, pause briefly, and return slowly.'],
    ['Leaning your ribcage sideways to pull the band.', 'Hiking your shoulder up towards your ear.']);
  X('plate-pinch-carry', 'Plate Pinch Carry', 'Weight plate', 'platePinch', {}, 'forearms:91 forearm-extensors:82 upper-traps:68 mid-traps:54 obliques:46 glute-med:48 upper-abs:34 calves-soleus:40', '3 × 20–30 m', '90 s',
    'Pinching smooth weight plates vertically targets thumb and open-hand grip strength completely missed by regular bar holds.',
    ['hands|Pinch the smooth plate rims firmly between your thumbs and flat fingers.', 'shoulders|Stand tall with your shoulders down and slightly back.', 'feet|Walk with short, quiet steps so the plates stay steady beside your thighs.'],
    ['Letting the plates rest against your thighs to take weight off your grip.', 'Hunching your shoulders forward as your hands tire.']);

  // --- expanded core & neck (v16) ---
  X('weighted-hanging-knee-raise', 'Weighted Hanging Knee Raise', 'Dumbbell', 'weightedKneeRaise', {}, 'lower-abs:93 hip-flexors:90 upper-abs:82 obliques:68 forearms:60 quads-center:38', '3 × 8–12', '90 s',
    'Holding a light dumbbell between your feet lets you progressively load pelvic-tilt knee raises once bodyweight gets easy.',
    ['feet|Pinch the dumbbell securely between your feet and keep your knees bent.', 'hips|Curl your pelvis upward at the top rather than only lifting your thighs.', 'shoulders|Hang with active shoulders and lower slowly without swinging.'],
    ['Swinging your legs to heave the dumbbell up.', 'Stopping when your thighs reach level without curling your pelvis.']);
  X('hanging-windshield-wiper', 'Hanging Windshield Wiper', 'Pull-up bar', 'hangWiper', {}, 'obliques:91 lower-abs:88 upper-abs:78 lats:56 forearms:66 hip-flexors:68', '3 × 6–12', '90 s',
    'Sweeping inverted legs from side to side while hanging builds elite rotational core and grip strength.',
    ['hands|Hang with active shoulders and press down lightly into the bar.', 'hips|Keep your hips lifted high with shins close to bar level.', 'core|Sweep both legs slowly from side to side using your obliques to brake each swing.'],
    ['Dropping your legs into a wild uncontrolled swing.', 'Letting your hips sink low so it becomes a leg swing.']);
  X('cable-neck-extension', 'Cable Neck Extension', 'Cable', 'cableNeckExt', {}, 'neck:92 upper-traps:50', '2–3 × 15–20', '60 s',
    'A head strap on a cable tower gives smooth, micro-loadable resistance ideal for cyclists holding aero posture and contact athletes.',
    ['head|Sit tall facing the head-height pulley with the strap secure around the back of your head.', 'shoulders|Keep your chest still and shoulders relaxed away from your ears.', 'core|Flex your chin down slowly, then extend smoothly back upright against the cable.'],
    ['Rocking your torso backward to move the weight stack.', 'Using jerky speed instead of slow, controlled reps.']);
  X('band-neck-flexion', 'Banded Anterior Neck Flexion', 'Band', 'bandNeckFlex', {}, 'neck:89 upper-traps:26', '2–3 × 15–20', '60 s',
    'Strengthens the front of your neck upright against smooth band tension without balancing a plate on your forehead.',
    ['head|Anchor the band behind you at head height and loop it cleanly across your forehead.', 'core|Sit tall with your upper back steady and motionless.', 'shoulders|Tuck your chin smoothly towards your chest, pause, and return under control.'],
    ['Slouching your upper back forward to pull the band.', 'Starting with too much tension and jerking your head.']);
  X('weighted-plank', 'Weighted Plank', 'Weight plate', 'weightedPlank', {}, 'upper-abs:85 lower-abs:83 obliques:68 serratus:60 quads-center:44 glute-max:40 front-delts:40', '3 × 20–45 s', '75 s',
    'Placing a plate across your upper back restores true strength-range core loading once bodyweight planks become easy.',
    ['upperback|Have a partner set the plate squarely across your mid-to-upper back.', 'elbows|Stack your elbows directly beneath your shoulders and push the floor away.', 'hips|Tuck your pelvis under and squeeze your glutes to hold one straight line.'],
    ['Resting the plate low on your lower back.', 'Letting your hips sag under the extra load.']);
  X('barbell-rollout', 'Barbell Ab Rollout', 'Barbell', 'barRollout', {}, 'upper-abs:91 lower-abs:90 lats:56 serratus:62 obliques:74 triceps-long:42 hip-flexors:44', '3 × 6–12', '90 s',
    'Rolling out a loaded barbell works anywhere a rack sits, adding wider grip stability across the abs, lats and serratus.',
    ['hands|Grip the bar slightly wider than shoulder width with straight arms.', 'core|Tuck your ribs and glutes tight before rolling forward smoothly.', 'lowerback|Stop before your lower back dips, then pull back cleanly through your abs and lats.'],
    ['Arching your lower back at full extension.', 'Using small hex plates that catch instead of smooth round plates.']);
};
