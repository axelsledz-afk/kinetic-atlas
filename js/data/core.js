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
};
