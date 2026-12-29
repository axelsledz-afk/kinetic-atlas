/**
 * Plyometrics (56), Stabilization (60), and Isometrics (60) library — 176 exercises
 * calibrated on the same 0–96 sports-science scale as Strength, with deep coverage
 * across all 35 muscles and modality-tailored minimal metadata.
 *
 * Signature:
 * M(mod, cat, id, name, gear, move, args, scores, dose, rest, liveMode, meta, why, cues, mistakes)
 */

export default (M) => {
  // =========================================================================
  // PLYOMETRICS (56 exercises — explosive RFD, fast/slow SSC, landing control)
  // =========================================================================

  // --- Lower-body vertical, reactive & horizontal jumps ---
  M('plyo', 'Legs', 'plyo-countermovement-jump', 'Countermovement Vertical Jump', 'Bodyweight', 'plyoJump', { kind: 'cmj' },
    'quads-outer:94 glute-max:91 quads-inner:86 calves-gastroc:78 hamstrings-outer:60 calves-soleus:58 hamstrings-inner:54 quads-center:54 adductors:46 hip-flexors:44 glute-med:38 lower-back:36 upper-abs:30',
    '4 × 5', '2–3 min', 'phase',
    { ssc: 'Slow SSC · 280–400 ms', focus: 'Vertical impulse · Soft stick', dose: '4 × 5 · 2–3 min CNS rest', tendon: 'Patellar & Achilles elastic spring' },
    'A rapid countermovement pre-stretches the quads, glutes, and Achilles tendon to amplify vertical impulse.',
    ['hips|Drop rapidly into a quarter squat with arms swinging back.', 'knees|Explode vertically through hips, knees, and ankles together.', 'feet|Land softly through forefoot to heel with knees aligned over toes.'],
    ['Pausing at the bottom and losing elastic recoil.', 'Landing stiff-legged with knees collapsing inward.']);

  M('plyo', 'Legs', 'plyo-depth-jump', 'Depth Drop Jump', 'Plyo box', 'plyoJump', { kind: 'depth' },
    'calves-gastroc:95 quads-outer:94 quads-inner:89 calves-soleus:86 glute-max:64 hamstrings-outer:56 hamstrings-inner:56 quads-center:56 tibialis:48 glute-med:48 adductors:40 lower-back:34',
    '4 × 4–5', '3 min', 'phase',
    { ssc: 'Fast SSC · < 180 ms', focus: 'Minimal contact · Vertical rebound', dose: '4 × 4–5 · 3 min CNS rest', tendon: 'Achilles & patellar stiffness' },
    'Stepping off a low box and rebounding immediately maximizes reactive strength index and tendon spring stiffness.',
    ['feet|Step off the box horizontally—never jump upward off it.', 'ankles|Pre-tension ankles before touchdown for an instant bounce.', 'hips|Drive arms and hips straight up off the floor.'],
    ['Using a box too high so heels slam and contact drags.', 'Sinking into a deep slow squat before rebounding.']);

  M('plyo', 'Legs', 'plyo-box-jump', 'Explosive Box Jump', 'Plyo box', 'plyoJump', { kind: 'box' },
    'quads-outer:92 glute-max:87 quads-inner:84 hip-flexors:64 calves-gastroc:56 quads-center:56 calves-soleus:48 hamstrings-outer:48 hamstrings-inner:40 adductors:40 lower-abs:40 upper-abs:34',
    '4 × 5', '2 min', 'phase',
    { ssc: 'Slow SSC · 240–320 ms', focus: 'Vertical launch · Low-impact land', dose: '4 × 5 · Step down · 2 min rest', tendon: 'Patellar tendon concentric drive' },
    'Landing elevated reduces eccentric impact while demanding peak quad, glute, and hip-flexor drive to clear the box.',
    ['hips|Load hips back briskly, then snap straight up.', 'knees|Tuck knees cleanly to land in an athletic quarter squat.', 'feet|Step down one foot at a time between every rep.'],
    ['Rebounding backward off the box.', 'Chasing box height by folding into a collapsed deep crouch.']);

  M('plyo', 'Legs', 'plyo-broad-jump', 'Standing Broad Jump', 'Bodyweight', 'plyoJump', { kind: 'broad' },
    'glute-max:95 hamstrings-outer:91 hamstrings-inner:88 adductors:70 quads-outer:64 quads-inner:64 calves-gastroc:64 lower-back:48 hip-flexors:48 calves-soleus:48 upper-abs:34',
    '4 × 4–5', '2–3 min', 'phase',
    { ssc: 'Slow SSC · Horizontal', focus: '45° forward drive · Quiet stick', dose: '4 × 4–5 · 2–3 min CNS rest', tendon: 'Hamstring & Achilles horizontal spring' },
    'Projecting forward shifts peak impulse onto horizontal hip extension through the glutes and hamstrings.',
    ['hips|Hinge back aggressively with arms swung behind you.', 'knees|Punch arms forward and drive out at roughly 45°.', 'feet|Stick the landing quietly with knees tracking over toes.'],
    ['Jumping straight up instead of projecting horizontally.', 'Letting feet slide or knees cave inward on touchdown.']);

  M('plyo', 'Legs', 'plyo-tuck-jump', 'Reactive Tuck Jump', 'Bodyweight', 'plyoJump', { kind: 'tuck' },
    'hip-flexors:93 quads-center:90 lower-abs:76 quads-outer:64 calves-gastroc:64 quads-inner:56 calves-soleus:56 glute-max:56 tibialis:56 upper-abs:48 adductors:34',
    '3 × 6–8', '2 min', 'phase',
    { ssc: 'Fast SSC · < 200 ms', focus: 'Rapid rebound · High knee tuck', dose: '3 × 6–8 · 2 min CNS rest', tendon: 'Achilles rebound + hip-flexor snap' },
    'Snapping knees high mid-flight fires hip flexors, rectus femoris, and lower abs while rebounding off stiff ankles.',
    ['ankles|Bounce crisply off the balls of the feet.', 'knees|Snap knees up toward chest—never fold torso down.', 'core|Brace trunk upright on every landing.'],
    ['Rounding the spine down to meet the knees.', 'Letting heels slam heavily between consecutive reps.']);

  M('plyo', 'Legs', 'plyo-split-squat-jump', 'Alternating Split Squat Jump', 'Bodyweight', 'plyoJump', { kind: 'split' },
    'quads-outer:90 quads-inner:88 glute-max:86 glute-med:80 quads-center:74 adductors:74 hip-flexors:56 calves-gastroc:56 hamstrings-outer:56 hamstrings-inner:48 calves-soleus:48',
    '4 × 6 / side', '2 min', 'phase',
    { ssc: 'Slow SSC · 220–300 ms', focus: 'Unilateral vertical · Soft switch', dose: '4 × 6 / side · 2 min CNS rest', tendon: 'Single-leg patellar & hip braking' },
    'Mid-air leg switches build unilateral vertical impulse and rapid frontal-plane hip braking on landing.',
    ['chest|Stay tall over the front hip during the countermovement.', 'hips|Drive straight up and switch legs cleanly mid-air.', 'knees|Absorb landing softly with front knee aligned over mid-foot.'],
    ['Pitching the torso far forward over the front thigh.', 'Letting the rear knee smash into the floor.']);

  M('plyo', 'Legs', 'plyo-skater-bound', 'Lateral Skater Bound', 'Bodyweight', 'plyoJump', { kind: 'skater' },
    'glute-med:94 adductors:92 glute-max:64 quads-outer:64 quads-inner:56 calves-gastroc:56 calves-soleus:56 hamstrings-outer:48 hamstrings-inner:48 tibialis:48 obliques:48',
    '4 × 6 / side', '2 min', 'phase',
    { ssc: 'Fast-Mod SSC · 200–280 ms', focus: 'Lateral push-off · Knee stacked', dose: '4 × 6 / side · 2 min CNS rest', tendon: 'Peroneal, Achilles & hip-abductor spring' },
    'Exploding side-to-side recruits glute medius and adductors maximally for cutting power and lateral deceleration.',
    ['hips|Load deeply into the outside hip before pushing laterally.', 'feet|Drive off the full foot edge and cover wide ground.', 'knees|Stick each landing cleanly with knee over mid-foot.'],
    ['Hopping upward instead of covering lateral distance.', 'Letting the landing knee collapse inward across the foot.']);

  M('plyo', 'Legs', 'plyo-pogo-hop', 'Reactive Ankle Pogo Hops', 'Bodyweight', 'plyoJump', { kind: 'pogo' },
    'calves-gastroc:94 calves-soleus:91 tibialis:88 quads-inner:34 quads-outer:34 hamstrings-outer:28',
    '4 × 12–15', '90 s', 'phase',
    { ssc: 'Fast SSC · < 160 ms', focus: 'Vertical spring · Stiff knees', dose: '4 × 12–15 · 90 s rest', tendon: 'Pure Achilles elastic stiffness' },
    'Minimal knee bend isolates elastic energy storage and rapid recoil inside the Achilles tendon and plantarflexors.',
    ['feet|Pull toes up (dorsiflex) in mid-air before every contact.', 'ankles|Pop instantly off the forefoot—imagine a hot floor.', 'knees|Keep knees softly locked so ankles act like springs.'],
    ['Bending deeply at the knees like mini-squats.', 'Dropping heels flat on the floor between hops.']);

  M('plyo', 'Legs', 'plyo-single-leg-hop', 'Single-Leg Reactive Ankle Hop', 'Bodyweight', 'plyoJump', { kind: 'singleHop' },
    'calves-soleus:94 calves-gastroc:89 tibialis:78 glute-med:74 quads-inner:40 adductors:40 quads-outer:40 hamstrings-outer:34 hamstrings-inner:34',
    '3 × 8–10 / side', '2 min', 'phase',
    { ssc: 'Fast SSC · < 180 ms', focus: 'Single-leg vertical · Level pelvis', dose: '3 × 8–10 / side · 2 min rest', tendon: 'Unilateral Achilles tendon spring' },
    'Single-leg reactive hopping doubles elastic load on the Achilles tendon while challenging lateral hip stability.',
    ['ankles|Strike on the forefoot and rebound crisply with minimal knee bend.', 'hips|Keep pelvis level without dropping the free hip.', 'feet|Pull toes upward before every touchdown.'],
    ['Collapsing onto the heel at contact.', 'Swinging the free leg wildly to mask poor ankle stiffness.']);

  M('plyo', 'Legs', 'plyo-sprint-bound', 'Alternating Power Bound', 'Bodyweight', 'plyoJump', { kind: 'split', bound: true },
    'glute-max:94 hamstrings-outer:92 hamstrings-inner:89 hip-flexors:80 quads-center:78 calves-gastroc:64 calves-soleus:56 glute-med:56 tibialis:56 adductors:56',
    '4 × 6 / side', '2–3 min', 'phase',
    { ssc: 'Fast SSC · < 190 ms', focus: 'Horizontal stride · Active paw-back', dose: '4 × 6 / side · 2–3 min CNS rest', tendon: 'Hamstring & Achilles sprint spring' },
    'Forceful paw-back ground contact and high knee drive create sprint-specific hamstring and hip-flexor elastic recoil.',
    ['hips|Drive forward off a complete rear-leg extension.', 'knees|Punch the lead knee up sharply with toe dorsiflexed.', 'feet|Strike actively underneath your center of mass.'],
    ['Overstriding far ahead of your hips.', 'Leaning backward during flight.']);

  M('plyo', 'Legs', 'plyo-kb-swing-speed', 'Ballistic Kettlebell Swing', 'Kettlebell', 'swing', {},
    'glute-max:91 lower-back:88 hamstrings-outer:85 hamstrings-inner:78 forearms:48 upper-traps:40 adductors:40 lats:40 upper-abs:34 obliques:34',
    '4 × 10–12', '2 min', 'phase',
    { ssc: 'Ballistic · Hip-snap SSC', focus: 'Horizontal hip drive · Braced top', dose: '4 × 10–12 · 2 min rest', tendon: 'Proximal hamstring & glute whip' },
    'Catching the backswing deep in the hips and reversing instantaneously trains posterior-chain rate of force development.',
    ['hips|Wait until forearms meet inner thighs before hinging fast.', 'core|Snap hips upright and lock ribs down at the top.', 'shoulders|Pack lats so arms stay loose ropes.'],
    ['Squatting down instead of hinging rapidly.', 'Lifting the bell with your front delts instead of hip snap.']);

  M('plyo', 'Legs', 'plyo-shin-snap-hop', 'Quick-Snap Tibialis Toe Hops', 'Bodyweight', 'plyoJump', { kind: 'pogo', dorsiflex: true },
    'tibialis:93 calves-soleus:56 calves-gastroc:56 quads-inner:30',
    '3 × 12', '90 s', 'phase',
    { ssc: 'Fast SSC · < 170 ms', focus: 'Mid-air toe snap · Forefoot pop', dose: '3 × 12 · 90 s rest', tendon: 'Anterior shin & Achilles stiffness' },
    'Aggressively snapping toes skyward mid-flight primes tibialis anterior motor units for sprint shock absorption.',
    ['feet|Pull toes sharply toward shins the instant you leave the floor.', 'ankles|Rebound crisply off the balls of the feet.', 'knees|Keep knees springy and stacked over ankles.'],
    ['Letting toes point lazily downward during flight.', 'Rocking back onto the heels.']);

  // --- Upper-body push plyometrics ---
  M('plyo', 'Push', 'plyo-clap-pushup', 'Explosive Clap Push-Up', 'Bodyweight', 'plyoUpper', { kind: 'clapPush' },
    'mid-lower-chest:94 triceps-lateral:89 serratus:78 front-delts:64 upper-chest:64 triceps-long:56 upper-abs:40 forearms:34 lower-abs:34',
    '4 × 5–6', '2 min', 'phase',
    { ssc: 'Fast SSC · < 220 ms', focus: 'Vertical push launch · Soft catch', dose: '4 × 5–6 · 2 min CNS rest', tendon: 'Pec & triceps elastic recoil' },
    'A brisk eccentric drop followed by maximal upward thrust develops fast-twitch horizontal pressing power.',
    ['core|Lock ribs and glutes as one rigid line through launch.', 'elbows|Drop briskly at 45° and drive explosively off the floor.', 'hands|Catch softly with elbows slightly bent to absorb force.'],
    ['Letting the hips sag on impact.', 'Landing with stiff locked elbows.']);

  M('plyo', 'Push', 'plyo-incline-pushup', 'Explosive Incline Box Push-Up', 'Plyo box', 'plyoUpper', { kind: 'inclinePlyo' },
    'upper-chest:91 mid-lower-chest:84 serratus:81 front-delts:64 triceps-lateral:64 triceps-long:48 upper-abs:34',
    '4 × 6–8', '90 s', 'phase',
    { ssc: 'Fast SSC · < 200 ms', focus: 'High-velocity launch · Soft catch', dose: '4 × 6–8 · 90 s rest', tendon: 'Clavicular pec & serratus spring' },
    'Elevating the hands reduces load so you achieve higher launch velocity and cleaner scapular punch with less wrist shock.',
    ['hands|Blast hands sharply off the box edge at peak speed.', 'shoulders|Punch shoulder blades forward around ribs at takeoff.', 'core|Hold a straight plank line from heels to head.'],
    ['Bouncing the chest passively off the box.', 'Flaring elbows straight out at 90°.']);

  M('plyo', 'Push', 'plyo-medball-chest-pass', 'Explosive Med-Ball Chest Pass', 'Medicine ball', 'plyoUpper', { kind: 'medChest' },
    'mid-lower-chest:92 upper-chest:89 serratus:88 front-delts:78 triceps-lateral:64 triceps-long:56 forearms:40 upper-abs:40 forearm-extensors:34 obliques:34',
    '4 × 6–8', '90 s', 'phase',
    { ssc: 'Ballistic · Zero braking', focus: 'Horizontal release · Full follow-through', dose: '4 × 6–8 · 90 s rest', tendon: 'Pec-triceps ballistic acceleration' },
    'Releasing the ball eliminates the braking phase of benching, keeping motor units accelerating right through fingertips.',
    ['chest|Cock elbows briefly to stretch pecs, then fire forward.', 'hands|Accelerate all the way through fingertips on release.', 'core|Brace trunk and step slightly into the throw.'],
    ['Using a ball too heavy so the throw becomes a slow push.', 'Dropping elbows below the ball line.']);

  M('plyo', 'Push', 'plyo-medball-overhead-throw', 'Ballistic Overhead Med-Ball Launch', 'Medicine ball', 'plyoUpper', { kind: 'medOverhead' },
    'front-delts:94 triceps-long:90 upper-chest:76 upper-traps:74 triceps-lateral:64 serratus:64 side-delts:56 glute-max:48 quads-outer:48 upper-abs:40',
    '4 × 5–6', '2 min', 'phase',
    { ssc: 'Ballistic · Full chain', focus: 'Vertical release · Stacked ribs', dose: '4 × 5–6 · 2 min CNS rest', tendon: 'Anterior delt & overhead triceps whip' },
    'A crisp quarter-squat dip feeds lower-body momentum straight into ballistic anterior-delt and triceps launch.',
    ['hips|Use a quick quarter-squat dip to initiate upward drive.', 'shoulders|Extend violently overhead through arms and traps.', 'core|Keep ribs stacked—avoid hyperextending the lower back.'],
    ['Over-arching the lumbar spine at release.', 'Pressing slowly without leg-to-arm timing.']);

  M('plyo', 'Push', 'plyo-push-press-speed', 'Explosive Speed Push Press', 'Barbell', 'ohp', { push: 0.09 },
    'front-delts:92 upper-traps:86 side-delts:84 triceps-lateral:64 triceps-long:64 serratus:56 upper-chest:56 quads-outer:48 glute-max:40 calves-gastroc:40',
    '5 × 3–5', '2–3 min', 'phase',
    { ssc: 'Slow SSC · Dip-drive', focus: 'Vertical bar speed · Locked finish', dose: '5 × 3–5 · 2–3 min CNS rest', tendon: 'Lower-to-upper kinetic transfer' },
    'A sharp vertical knee dip and explosive drive accelerate overhead barbell loads at ballistic velocities.',
    ['knees|Dip straight down 10 cm with torso strictly vertical.', 'hips|Reverse instantaneously and punch the bar overhead.', 'shoulders|Finish stacked with biceps beside ears.'],
    ['Dipping too slowly and losing elastic rebound.', 'Collapsing the chest forward during the dip.']);

  M('plyo', 'Push', 'plyo-lateral-speed-swing', 'Explosive Cable Lateral Snap', 'Cables', 'plyoUpper', { kind: 'latSnap' },
    'side-delts:92 upper-traps:56 front-delts:48 rear-delts:48 rotator-cuff:48 obliques:40 forearms:34',
    '4 × 6 / side', '90 s', 'phase',
    { ssc: 'Ballistic · Concentric snap', focus: 'Scapular-plane arc · Silent torso', dose: '4 × 6 / side · 90 s rest', tendon: 'Deltoid & supraspinatus braking' },
    'Snapping against constant cable tension recruits fast-twitch lateral deltoid fibers without dumbbell momentum drop-off.',
    ['shoulders|Keep shoulder blade depressed as you accelerate out.', 'elbows|Snap hand to shoulder height 30° forward of your side.', 'core|Stay upright—zero trunk lean away from the cable.'],
    ['Swinging your torso sideways to launch the cable.', 'Shrugging the trap into your ear.']);

  M('plyo', 'Push', 'plyo-serratus-wall-rebound', 'Reactive Wall Push-Up Plus Hops', 'Bodyweight', 'plyoUpper', { kind: 'wallRebound' },
    'serratus:94 rotator-cuff:56 front-delts:56 mid-lower-chest:48 upper-chest:48 triceps-lateral:48 forearms:34',
    '3 × 8–10', '90 s', 'phase',
    { ssc: 'Fast SSC · < 190 ms', focus: 'Scapular punch · Straight-arm pop', dose: '3 × 8–10 · 90 s rest', tendon: 'Serratus & rotator-cuff impact damping' },
    'Rebounding off a wall with nearly straight arms isolates rapid serratus protraction and glenohumeral shock absorption.',
    ['shoulders|Let blades glide together slightly on touch, then punch out fast.', 'elbows|Keep elbows nearly straight with a soft shock-absorbing bend.', 'core|Hold a rigid standing plank from heels to head.'],
    ['Turning it into a deep elbow-bending push-up.', 'Shrugging shoulders toward your ears.']);

  M('plyo', 'Push', 'plyo-triceps-overhead-snap', 'Ballistic Overhead Triceps Throw', 'Medicine ball', 'plyoUpper', { kind: 'medOverhead', triceps: true },
    'triceps-long:94 triceps-lateral:84 upper-abs:48 serratus:48 lats:40 forearms:34',
    '4 × 6–8', '90 s', 'phase',
    { ssc: 'Ballistic · Overhead SSC', focus: 'Forward-up whip · Elbows tucked', dose: '4 × 6–8 · 90 s rest', tendon: 'Distal triceps long-head spring' },
    'Cocking the ball behind the head pre-stretches the biarticular triceps long head before a ballistic forward whip.',
    ['elbows|Keep elbows high and pointed forward during the wind-up.', 'hands|Whip the ball forward-up through full elbow extension.', 'core|Brace abs hard so the ribcage stays anchored.'],
    ['Flaring elbows wide out to the sides.', 'Hyperextending the lower back on the wind-up.']);

  // --- Upper-body pull, arms, cuff, neck & core plyometrics ---
  M('plyo', 'Pull', 'plyo-explosive-pullup', 'Explosive Plyo Pull-Up', 'Pull-up bar', 'plyoUpper', { kind: 'plyoPull' },
    'lats:94 forearms:78 biceps-short:78 biceps-long:76 brachialis:76 mid-traps:56 lower-traps:56 rear-delts:56 forearm-extensors:48 upper-abs:40',
    '4 × 4–5', '2–3 min', 'phase',
    { ssc: 'Ballistic · Bar pop', focus: 'Vertical pull speed · Controlled catch', dose: '4 × 4–5 · 2–3 min CNS rest', tendon: 'Lat & biceps-tendon pulling impulse' },
    'Accelerating violently from a hang until hands briefly unweight builds peak vertical pulling rate of force development.',
    ['shoulders|Depress shoulder blades first, then drive elbows rapidly down.', 'hands|Pull chest toward bar fast enough to unweight your grip.', 'core|Keep body hollow without wild leg kipping.'],
    ['Kicking knees frantically to fake height.', 'Dropping uncontrolled into the bottom shoulder joint.']);

  M('plyo', 'Pull', 'plyo-medball-slam', 'Explosive Overhead Med-Ball Slam', 'Medicine ball', 'plyoUpper', { kind: 'medSlam' },
    'upper-abs:93 lats:92 obliques:76 lower-abs:64 triceps-long:64 hip-flexors:48 lower-back:48 glute-max:48 forearms:48 rear-delts:40',
    '4 × 6–8', '90 s', 'phase',
    { ssc: 'Ballistic · Full-body slam', focus: 'Downward whip · Athletic catch', dose: '4 × 6–8 · 90 s rest', tendon: 'Lat & anterior-core stretch whip' },
    'Reaching tall stretches lats and abs before violently slamming the ball into the floor with zero deceleration.',
    ['chest|Reach tall onto the balls of your feet to stretch abs and lats.', 'core|Whip ribs down and slam straight between your feet.', 'hips|Drop hips back rapidly to absorb follow-through.'],
    ['Dropping the ball passively instead of accelerating downward.', 'Standing too far behind the ball on impact.']);

  M('plyo', 'Pull', 'plyo-speed-cable-row', 'Explosive Speed Cable Row', 'Cables', 'plyoUpper', { kind: 'speedRow' },
    'mid-traps:93 rear-delts:89 lower-traps:76 lats:74 biceps-short:68 brachialis:56 biceps-long:56 rotator-cuff:56 forearms:48 forearm-extensors:40',
    '4 × 6–8', '90 s', 'phase',
    { ssc: 'Ballistic · Horizontal snap', focus: 'Fast retraction · Smooth return', dose: '4 × 6–8 · 90 s rest', tendon: 'Posterior shoulder & scapular snap' },
    'Explosive rowing against light-to-moderate cable load trains rapid scapular retraction and upper-back pulling speed.',
    ['chest|Stay tall and anchored so arms and shoulder blades do the speed work.', 'elbows|Snap elbows back at 45–60° without jerking the spine.', 'shoulders|Control the return smoothly before the next pull.'],
    ['Heaving the torso backward with lower-back momentum.', 'Loading too heavy so pull speed turns into a grind.']);

  M('plyo', 'Pull', 'plyo-band-pull-snap', 'Reactive Band Pull-Apart Snap', 'Band', 'plyoUpper', { kind: 'bandSnap' },
    'rear-delts:93 mid-traps:90 lower-traps:86 rotator-cuff:82 side-delts:48 forearm-extensors:40',
    '4 × 8–10', '90 s', 'phase',
    { ssc: 'Fast SSC · < 200 ms', focus: 'Horizontal rip · Crisp rebound', dose: '4 × 8–10 · 90 s rest', tendon: 'Posterior cuff deceleration recoil' },
    'Rising band tension at end range trains rapid rear-delt, lower-trap, and rotator-cuff braking for throwing and pressing.',
    ['shoulders|Keep shoulders down and ribs tucked.', 'hands|Rip the band apart sharply to chest touch, then rebound cleanly.', 'elbows|Hold arms long with a soft fixed elbow bend.'],
    ['Shrugging upper traps toward the ears.', 'Flaring ribs forward as the band meets your chest.']);

  M('plyo', 'Pull', 'plyo-high-pull-shrug', 'Explosive Hang High Pull', 'Barbell', 'plyoUpper', { kind: 'highPull' },
    'upper-traps:95 side-delts:76 forearm-extensors:72 lower-back:72 forearms:64 glute-max:64 rear-delts:56 mid-traps:56 hamstrings-outer:56 lower-traps:56 brachialis:56 neck:48 calves-gastroc:48',
    '4 × 4–5', '2–3 min', 'phase',
    { ssc: 'Ballistic · Olympic pull', focus: 'Vertical triple-ext · High elbows', dose: '4 × 4–5 · 2–3 min CNS rest', tendon: 'Posterior chain & trap-collar impulse' },
    'Violent hip extension paired with an immediate high-elbow shrug accelerates the barbell vertically at peak power.',
    ['hips|Hinge to mid-thigh, then snap hips vertically through the bar.', 'shoulders|Shrug explosively and drive elbows high and outside.', 'feet|Extend through ankles as the bar floats up to sternum height.'],
    ['Pulling early with bent arms before hips finish extending.', 'Swinging the bar far away from your torso.']);

  M('plyo', 'Pull', 'plyo-cuff-ball-drop', 'Reactive 90/90 Cuff Ball Drops', 'Medicine ball', 'plyoUpper', { kind: 'cuffCatch' },
    'rotator-cuff:94 rear-delts:64 lower-traps:56 forearm-extensors:56 forearms:48 side-delts:48 mid-traps:48',
    '3 × 10 / side', '90 s', 'phase',
    { ssc: 'Fast SSC · < 180 ms', focus: '90/90 drop & snatch · Quiet scapula', dose: '3 × 10 / side · 90 s rest', tendon: 'Infraspinatus & teres minor braking' },
    'Rapidly dropping and re-catching a light plyo ball at 90° abduction builds reactive rotator-cuff deceleration.',
    ['elbows|Hold elbow pinned at shoulder height bent to 90°.', 'hands|Drop and snatch the light ball back up instantaneously.', 'shoulders|Keep shoulder blade quiet against the ribcage.'],
    ['Letting the elbow droop below shoulder height.', 'Using a heavy weight that strains the anterior capsule.']);

  M('plyo', 'Pull', 'plyo-biceps-speed-curl', 'Explosive Cable Speed Curl', 'Cables', 'plyoUpper', { kind: 'speedCurl' },
    'biceps-short:92 biceps-long:91 brachialis:86 forearms:56 forearm-extensors:48',
    '4 × 6–8', '90 s', 'phase',
    { ssc: 'Ballistic · Concentric whip', focus: 'Fast flexion · Locked elbows at ribs', dose: '4 × 6–8 · 90 s rest', tendon: 'Distal biceps tendon snap' },
    'Accelerating light-to-moderate cable resistance rapidly recruits fast-twitch biceps motor units without torso swing.',
    ['elbows|Keep elbows fixed beside your ribs throughout every snap.', 'hands|Whip forearms up with maximal intent, then lower smoothly.', 'core|Brace abs to prevent lower-back sway.'],
    ['Heaving the hips forward to start the curl.', 'Bouncing roughly off fully locked elbows.']);

  M('plyo', 'Pull', 'plyo-hammer-cable-snap', 'Explosive Hammer Grip Snap', 'Cables', 'plyoUpper', { kind: 'speedCurl', hammer: true },
    'brachialis:93 forearms:86 forearm-extensors:84 biceps-long:80 biceps-short:56',
    '4 × 6–8', '90 s', 'phase',
    { ssc: 'Ballistic · Neutral snap', focus: 'Thumb-up drive · Rigid wrists', dose: '4 × 6–8 · 90 s rest', tendon: 'Brachioradialis & lateral elbow snap' },
    'A neutral thumb-up grip aligns high-velocity elbow flexion straight through the brachialis and brachioradialis.',
    ['wrists|Lock wrists neutral and rigid through the entire snap.', 'elbows|Drive thumbs briskly toward front delts with elbows still.', 'core|Keep torso upright and motionless.'],
    ['Curling wrists inward instead of snapping at the elbow.', 'Swinging shoulders backward.']);

  M('plyo', 'Pull', 'plyo-wrist-ball-catch', 'Reactive Forearm Drop & Snatch', 'Kettlebell', 'plyoUpper', { kind: 'wristSnap' },
    'forearms:94 forearm-extensors:93 brachialis:48 biceps-short:34',
    '4 × 8 / side', '60 s', 'phase',
    { ssc: 'Fast SSC · < 150 ms', focus: 'Open-crush catch · Neutral wrist', dose: '4 × 8 / side · 60 s rest', tendon: 'Finger-flexor & wrist-extensor reflex' },
    'Releasing and re-catching a light weight mid-air builds instantaneous grip-clench rate of force development.',
    ['hands|Pop the weight slightly, open fingers briefly, and crush the catch.', 'wrists|Snap wrist neutral immediately on impact.', 'elbows|Hold elbow softly bent at 90° beside your side.'],
    ['Catching with a limp flexed wrist.', 'Using a weight too heavy to catch cleanly.']);

  M('plyo', 'Core', 'plyo-rotational-medball-throw', 'Explosive Rotational Med-Ball Throw', 'Medicine ball', 'plyoUpper', { kind: 'medRot' },
    'obliques:95 upper-abs:56 glute-max:56 lower-abs:56 glute-med:56 adductors:48 lats:40 front-delts:40 lower-back:40 rear-delts:40',
    '4 × 5 / side', '2 min', 'phase',
    { ssc: 'Ballistic · Hip-to-trunk whip', focus: 'Rotational release · Lead-leg block', dose: '4 × 5 / side · 2 min CNS rest', tendon: 'Thoracolumbar & oblique elastic coil' },
    'Coiling into the back hip and unleashing a rotational throw generates peak oblique angular velocity.',
    ['hips|Load the back hip first, then pivot rear foot violently into the throw.', 'core|Whip torso around a tall spine and release at chest height.', 'feet|Plant the lead foot firmly to block and transfer torque.'],
    ['Swinging only the arms without a hip pivot.', 'Rounding the lower back during the wind-up.']);

  M('plyo', 'Core', 'plyo-explosive-vup', 'Explosive Med-Ball V-Snap', 'Medicine ball', 'vup', {},
    'lower-abs:93 upper-abs:92 hip-flexors:84 quads-center:56 obliques:48 serratus:34',
    '4 × 6–8', '90 s', 'phase',
    { ssc: 'Fast SSC · Hollow snap', focus: 'Simultaneous fold · Quiet lumbar', dose: '4 × 6–8 · 90 s rest', tendon: 'Anterior-chain elastic fold' },
    'Opening into a taut hollow stretch pre-loads the entire anterior chain before an explosive midline snap.',
    ['lowerback|Keep lumbar spine pressed toward the mat at the bottom.', 'core|Snap ribs and straight legs simultaneously to meet overhead.', 'hips|Control the opening stretch without collapsing flat.'],
    ['Arching the lower back off the mat at full stretch.', 'Bending knees heavily to shorten the lever.']);

  M('plyo', 'Core', 'plyo-back-ext-throw', 'Explosive Med-Ball Back-Ext Toss', 'Medicine ball', 'plyoUpper', { kind: 'backToss' },
    'lower-back:93 neck:74 glute-max:64 hamstrings-outer:56 upper-traps:56 hamstrings-inner:56 lower-traps:56 mid-traps:48 rear-delts:48',
    '4 × 5–6', '2 min', 'phase',
    { ssc: 'Ballistic · Hinge reversal', focus: 'Overhead-back toss · Neutral finish', dose: '4 × 5–6 · 2 min CNS rest', tendon: 'Posterior-chain extensor recoil' },
    'Reversing rapidly from a hinged hip stretch into an upward-overhead toss builds crisp spinal and hip extension power.',
    ['hips|Hinge briskly between knees, then explode hips forward.', 'lowerback|Snap to a tall neutral extension—never crank into hyperextension.', 'head|Keep neck aligned and braced through release.'],
    ['Hyperextending the lumbar spine at release.', 'Rounding the back on the downward scoop.']);

  M('plyo', 'Pull', 'plyo-neck-reactive-catch', 'Reactive Band Neck Deceleration', 'Band', 'plyoUpper', { kind: 'neckReact' },
    'neck:92 upper-traps:56 mid-traps:34 lower-back:28',
    '3 × 8 / dir', '90 s', 'phase',
    { ssc: 'Fast SSC · < 180 ms', focus: 'Anti-whiplash brace · Zero head drift', dose: '3 × 8 / dir · 90 s rest', tendon: 'Cervical reflex stiffening' },
    'Crisp light-band perturbations train deep and superficial neck muscles to fire reflexively and lock head posture.',
    ['head|Pack chin gently and hold a tall neutral cervical spine.', 'shoulders|Keep shoulders relaxed down away from your ears.', 'core|Absorb quick light tugs without letting the head whip.'],
    ['Using heavy jerky load that strains cervical discs.', 'Jutting the chin forward.']);

  M('plyo', 'Push', 'plyo-plyo-dip-pop', 'Explosive Dip Bar Pop', 'Dip bars', 'plyoUpper', { kind: 'dipPop' },
    'triceps-lateral:93 mid-lower-chest:84 triceps-long:76 front-delts:56 serratus:56 forearms:40',
    '4 × 5', '2 min', 'phase',
    { ssc: 'Fast-Mod SSC · 200–260 ms', focus: 'Vertical punch · Packed shoulders', dose: '4 × 5 · 2 min CNS rest', tendon: 'Triceps & sternal-pec rebound' },
    'A crisp controlled drop into maximal vertical drive accelerates the torso so hands nearly unweight at lockout.',
    ['elbows|Drop briskly to 90° elbow bend, then punch violently upright.', 'shoulders|Keep shoulders packed down—never shrug on impact.', 'core|Stay tight and upright for triceps bias.'],
    ['Dropping past comfortable shoulder depth at high speed.', 'Swinging legs forward to create fake momentum.']);

  M('plyo', 'Pull', 'plyo-prone-y-snap', 'Explosive Prone Y-W Snap', 'Dumbbells', 'plyoUpper', { kind: 'ySnap' },
    'lower-traps:92 mid-traps:76 rear-delts:76 rotator-cuff:72 neck:56 upper-traps:48 lower-back:40',
    '3 × 8', '90 s', 'phase',
    { ssc: 'Ballistic · Light snap', focus: '120° Y lift · Smooth catch', dose: '3 × 8 · 90 s rest', tendon: 'Scapular upward-rotation reflex' },
    'Light explosive Y-snaps train lower traps to fire rapidly and anchor the scapula during overhead throws.',
    ['shoulders|Draw shoulder blades down and back before each fast lift.', 'hands|Snap thumbs upward into a 120° Y, then catch smoothly.', 'head|Keep forehead neutral—never crane your chin.'],
    ['Using dumbbells too heavy so upper traps hijack the motion.', 'Heaving your chest off the bench.']);

  M('plyo', 'Core', 'plyo-mountain-sprint', 'Explosive Mountain Climber Switch', 'Bodyweight', 'climber', {},
    'hip-flexors:91 lower-abs:88 upper-abs:74 obliques:68 serratus:64 quads-center:56 front-delts:40 calves-gastroc:40',
    '4 × 10 / side', '90 s', 'phase',
    { ssc: 'Fast SSC · < 180 ms', focus: 'Mid-air leg switch · Level hips', dose: '4 × 10 / side · 90 s rest', tendon: 'Sprint hip-flexor turnover' },
    'Explosive mid-air foot switches train sprint hip-flexor turnover while serratus and abs hold trunk rigidity.',
    ['shoulders|Push the floor away firmly to keep serratus active.', 'hips|Keep hips level—avoid bouncing up and down.', 'knees|Switch knees explosively in mid-air like block starts.'],
    ['Piking hips high into a tent.', 'Slamming toes lazily instead of driving knees forward.']);

  // --- Expanded lower-body, lateral & upper-body athletic plyometrics ---
  M('plyo', 'Legs', 'plyo-hurdle-hop', 'Continuous Hurdle Hops', 'Bodyweight', 'plyoJump', { kind: 'hurdle' },
    'calves-gastroc:94 quads-outer:92 hip-flexors:89 calves-soleus:86 quads-center:84 glute-max:82 quads-inner:78 tibialis:72 lower-abs:60',
    '4 × 5–6', '2–3 min', 'phase',
    { ssc: 'Fast SSC · < 180 ms', focus: 'Elastic vertical clear · Quick toes', dose: '4 × 5–6 · 2–3 min CNS rest', tendon: 'Achilles & patellar continuous spring' },
    'Clearing consecutive mini-hurdles links stiff forefoot rebound with fast hip-flexor knee tuck for sprint and court elasticity.',
    ['ankles|Pull toes up in flight and rebound off the forefoot without heel collapse.', 'knees|Snap knees up cleanly over the hurdle height while keeping torso tall.', 'hips|Stay springy through hips—avoid pausing into a deep squat between hops.'],
    ['Dropping heels flat and adding a double-bounce between hurdles.', 'Hinging the chest down toward the knees to clear height.']);

  M('plyo', 'Legs', 'plyo-lateral-box-pushoff', 'Explosive Lateral Box Push-Off', 'Plyo box', 'plyoJump', { kind: 'latBox' },
    'glute-med:93 adductors:90 quads-outer:88 glute-max:86 quads-inner:82 calves-gastroc:76 calves-soleus:68 obliques:56',
    '4 × 6 / side', '2 min', 'phase',
    { ssc: 'Slow-Mod SSC · 220–300 ms', focus: 'Lateral-vertical drive · Quiet stick', dose: '4 × 6 / side · 2 min CNS rest', tendon: 'Hip-abductor & adductor lateral drive' },
    'Driving explosively up and across from a foot elevated on a box builds single-leg lateral push-off power for cutting sports.',
    ['hips|Load the elevated hip cleanly before blasting vertically and laterally off the box.', 'knees|Drive through triple extension with knee tracking directly over the foot.', 'feet|Touch down softly on the opposite side and reverse with crisp control.'],
    ['Pushing mostly off the floor foot instead of the box leg.', 'Letting the elevated knee collapse inward during push-off.']);

  M('plyo', 'Legs', 'plyo-single-leg-broad-jump', 'Single-Leg Broad Jump', 'Bodyweight', 'plyoJump', { kind: 'slBroad' },
    'glute-max:94 hamstrings-outer:91 hamstrings-inner:87 glute-med:86 quads-outer:82 calves-gastroc:80 adductors:76 quads-inner:72 calves-soleus:68',
    '4 × 4 / side', '2–3 min', 'phase',
    { ssc: 'Slow SSC · Horizontal unilateral', focus: '45° single-leg drive · Firm stick', dose: '4 × 4 / side · 2–3 min CNS rest', tendon: 'Unilateral hamstring & Achilles launch' },
    'Projecting horizontally off one leg maximizes unilateral hip-extension impulse and eccentric deceleration strength.',
    ['hips|Hinge cleanly into the stance hip with arms cocked behind you.', 'knees|Punch arms forward and extend fully through hip, knee, and ankle.', 'feet|Stick the landing quietly on one leg for 2 seconds with knee stacked over mid-foot.'],
    ['Swinging the free knee wildly across midline on landing.', 'Landing with a stiff straight knee instead of absorbing through the hip.']);

  M('plyo', 'Legs', 'plyo-lateral-zigzag-hop', 'Lateral Zig-Zag Cut Hops', 'Bodyweight', 'plyoJump', { kind: 'zigzag' },
    'adductors:91 glute-med:90 calves-soleus:84 calves-gastroc:82 tibialis:78 quads-outer:72 quads-inner:70 obliques:60',
    '4 × 8', '90 s', 'phase',
    { ssc: 'Fast SSC · < 190 ms', focus: 'Diagonal side-to-side pop · Stiff ankles', dose: '4 × 8 · 90 s rest', tendon: 'Peroneal, Achilles & adductor cut recoil' },
    'Rapid diagonal side-to-side hops build reactive ankle and groin stiffness for sharp change-of-direction cuts.',
    ['ankles|Stay on the balls of your feet and reverse direction instantaneously.', 'hips|Keep hips low and quiet—move laterally without excessive vertical bounce.', 'knees|Keep knees aligned over mid-foot on every lateral rebound.'],
    ['Letting ankles roll onto the outer edges during reversal.', 'Pausing heavily between hops and losing elastic speed.']);

  M('plyo', 'Legs', 'plyo-kneeling-jump-up', 'Explosive Kneeling Jump-Up', 'Bodyweight', 'plyoJump', { kind: 'kneelJump' },
    'glute-max:92 hip-flexors:90 quads-center:86 hamstrings-outer:82 quads-outer:78 hamstrings-inner:76 lower-abs:68 lower-back:60',
    '4 × 4–5', '2–3 min', 'phase',
    { ssc: 'Ballistic · Pure hip snap', focus: 'Violent hip ext · Fast foot tuck', dose: '4 × 4–5 · 2–3 min CNS rest', tendon: 'Hip-extensor & hip-flexor ballistic snap' },
    'Launching from kneeling removes ankle push-off, forcing explosive hip extension paired with rapid hip-flexor tuck to land on your feet.',
    ['hips|Sit hips subtly back toward heels, then snap glutes and arms forward violently.', 'knees|Tuck knees fast beneath your chest to clear the mat cleanly.', 'feet|Land quietly in an athletic quarter squat with chest tall.'],
    ['Rounding the back heavily on the wind-up.', 'Slamming feet loudly with knees caving inward.']);

  M('plyo', 'Pull', 'plyo-kb-snatch-power', 'Ballistic Single-Arm Kettlebell Snatch', 'Kettlebell', 'plyoUpper', { kind: 'kbSnatch' },
    'glute-max:92 upper-traps:90 hamstrings-outer:88 lower-back:86 forearms:86 forearm-extensors:84 hamstrings-inner:80 rear-delts:74 front-delts:70 obliques:66',
    '4 × 5 / side', '2 min', 'phase',
    { ssc: 'Ballistic · Hip-to-overhead snap', focus: 'Explosive hinge · Soft punch-through', dose: '4 × 5 / side · 2 min CNS rest', tendon: 'Posterior chain & grip-snap impulse' },
    'Violent single-arm hip snap sends the bell overhead in one seamless arc, training posterior power, trap speed, and forearm braking.',
    ['hips|Hike the bell tight behind hips, then snap hips vertically—do not squat.', 'elbows|Pull elbow slightly back, then punch hand smoothly through the handle at eye level.', 'wrists|Catch softly overhead with wrist straight and ribs stacked.'],
    ['Swinging the bell far away in a wide arc that bangs the forearm.', 'Hyperextending the lower back at overhead lockout.']);

  M('plyo', 'Pull', 'plyo-medball-scoop-toss', 'Explosive Med-Ball Underhand Scoop Toss', 'Medicine ball', 'plyoUpper', { kind: 'medScoop' },
    'glute-max:91 lower-back:86 hamstrings-outer:84 front-delts:84 upper-traps:84 biceps-long:80 biceps-short:80 quads-outer:72 forearms:66',
    '4 × 5', '2 min', 'phase',
    { ssc: 'Ballistic · Vertical triple-ext', focus: 'Hip-to-sky launch · Long arms', dose: '4 × 5 · 2 min CNS rest', tendon: 'Full posterior-to-anterior chain transfer' },
    'Scooping a medicine ball skyward from between the thighs transfers total-body triple extension straight through delts, traps, and biceps.',
    ['hips|Hinge back with arms long and ball tucked between thighs.', 'knees|Drive feet through the floor and extend hips, knees, and ankles together.', 'hands|Follow through tall overhead without leaning wildly backward.'],
    ['Bending elbows early and lifting only with the arms.', 'Rounding the lower back at the bottom scoop.']);

  M('plyo', 'Core', 'plyo-medball-side-slam', 'Rotational Med-Ball Rainbow Slam', 'Medicine ball', 'plyoUpper', { kind: 'medSideSlam' },
    'obliques:94 lats:90 upper-abs:88 lower-abs:78 triceps-long:72 glute-max:66 lower-back:64 forearms:62',
    '4 × 6 / side', '90 s', 'phase',
    { ssc: 'Ballistic · Rotational slam', focus: 'Overhead arc · Diagonal floor slam', dose: '4 × 6 / side · 90 s rest', tendon: 'Oblique & lat rotational coil' },
    'Arcing the ball high overhead before slamming diagonally beside the outside hip pairs maximal rotational oblique power with lat acceleration.',
    ['hips|Pivot back foot as you sweep tall overhead, then drop hips into the slam.', 'core|Whip ribs down diagonally and slam the ball right outside your lead foot.', 'hands|Accelerate all the way into floor impact and catch on the bounce.'],
    ['Slamming only with the arms without pivoting hips and feet.', 'Rounding the lower back lazily on the catch.']);

  M('plyo', 'Pull', 'plyo-inverted-row-pop', 'Explosive Inverted Row Bar Pop', 'Bar in rack', 'plyoUpper', { kind: 'invRowPop' },
    'mid-traps:92 lats:89 biceps-short:86 biceps-long:84 rear-delts:82 brachialis:80 forearms:76 lower-traps:72 upper-abs:54',
    '4 × 5–6', '2 min', 'phase',
    { ssc: 'Ballistic · Horizontal pull pop', focus: 'Chest-to-bar drive · Soft re-catch', dose: '4 × 5–6 · 2 min CNS rest', tendon: 'Upper-back & biceps pulling impulse' },
    'Driving your chest violently toward a fixed rack bar until hands briefly pop clear develops fast-twitch horizontal pulling power.',
    ['core|Lock glutes and abs into a rigid plank from shoulders to heels.', 'elbows|Snap elbows back forcefully so chest clears toward the bar.', 'hands|Catch smoothly with soft elbows and lower under control.'],
    ['Whipping hips upward to cheat chest height.', 'Dropping uncontrolled into fully locked shoulders.']);

  M('plyo', 'Pull', 'plyo-cuff-wall-dribble', '90/90 Overhead Med-Ball Wall Dribbles', 'Medicine ball', 'plyoUpper', { kind: 'cuffWallDrib' },
    'rotator-cuff:93 rear-delts:86 side-delts:82 lower-traps:80 serratus:78 front-delts:68 forearm-extensors:64',
    '3 × 15–20 s / side', '90 s', 'phase',
    { ssc: 'Fast SSC · < 150 ms', focus: 'Rapid wall taps · Quiet scapula', dose: '3 × 15–20 s / side · 90 s rest', tendon: 'Overhead rotator-cuff reflex stiffness' },
    'Rapid light medicine-ball wall taps at 90/90 abduction train reactive rotator-cuff and scapular micro-stiffness for overhead athletes.',
    ['shoulders|Pack the shoulder blade gently back and down against the ribcage.', 'elbows|Hold arm elevated at shoulder height with soft elbow control.', 'hands|Tap the light ball briskly against the wall with crisp wrist-cuff reflexes.'],
    ['Letting the shoulder hike toward the ear as fatigue builds.', 'Standing too close and turning taps into slow pushes.']);

  M('plyo', 'Push', 'plyo-landmine-punch-throw', 'Explosive Rotational Landmine Punch', 'Landmine', 'plyoUpper', { kind: 'landminePunch' },
    'obliques:92 upper-chest:88 front-delts:88 serratus:86 triceps-lateral:82 glute-max:76 mid-lower-chest:72 glute-med:66',
    '4 × 5 / side', '2 min', 'phase',
    { ssc: 'Ballistic · Striking impulse', focus: 'Hip-pivot punch · Full reach', dose: '4 × 5 / side · 2 min CNS rest', tendon: 'Diagonal oblique-to-serratus power chain' },
    'Driving a light landmine sleeve explosively from hip rotation into a full upward punch links lower-body torque straight to pressing speed.',
    ['hips|Pivot back foot and snap rear hip forward to initiate the punch.', 'shoulders|Punch all the way through with active serratus reach at lockout.', 'core|Brace trunk cleanly at finish—avoid collapsing forward.'],
    ['Pushing solely with the arm before the rear hip rotates.', 'Overloading the bar so punch speed slows to a grind.']);

  M('plyo', 'Pull', 'plyo-plate-pinch-flip', 'Reactive Plate Pinch Catch', 'Weight plate', 'plyoUpper', { kind: 'plateFlip' },
    'forearm-extensors:94 forearms:93 brachialis:72 biceps-short:54',
    '4 × 8 / side', '60 s', 'phase',
    { ssc: 'Fast SSC · < 150 ms', focus: 'Quick pop & pinch · Neutral wrist', dose: '4 × 8 / side · 60 s rest', tendon: 'Finger-pinch & extensor braking reflex' },
    'Tossing and re-pinching a smooth light plate mid-air builds rapid thumb-finger pinch RFD and wrist-extensor braking.',
    ['hands|Pop the light plate slightly upward, release briefly, and snap thumb and fingers shut.', 'wrists|Keep wrist stiff and neutral on every catch—never let it collapse down.', 'elbows|Hold elbow tucked softly at 90° beside your ribs.'],
    ['Using a heavy plate that forces wrist collapse on impact.', 'Swinging the shoulder upward instead of popping cleanly from forearm.']);

  M('plyo', 'Legs', 'plyo-db-jump-squat', 'Dumbbell Jump Squat', 'Dumbbells', 'plyoJump', { kind: 'dbJump' },
    'quads-outer:94 glute-max:92 quads-inner:90 calves-gastroc:82 hamstrings-outer:64 calves-soleus:60 quads-center:58 forearms:54 lower-back:48',
    '4 × 5', '2–3 min', 'phase',
    { ssc: 'Slow SSC · Loaded vertical', focus: 'Weighted vertical launch · Soft absorb', dose: '4 × 5 · 2–3 min CNS rest', tendon: 'Loaded patellar & Achilles impulse' },
    'Light-to-moderate dumbbells bridge maximal strength and bodyweight vertical jumping for peak power output.',
    ['hips|Drop briskly to a quarter-to-half squat with dumbbells steady beside thighs.', 'knees|Blast straight up through hips, knees, and ankles with shoulders quiet.', 'feet|Absorb softly through forefoot to heel with knees aligned over toes.'],
    ['Using heavy dumbbells that turn the jump into a slow grind.', 'Swinging dumbbells forward and rounding the upper back.']);

  M('plyo', 'Legs', 'plyo-trap-bar-jump', 'Trap-Bar Jump', 'Trap bar', 'plyoJump', { kind: 'trapJump' },
    'glute-max:94 quads-outer:93 quads-inner:90 upper-traps:82 forearms:80 calves-gastroc:80 hamstrings-outer:74 lower-back:68 adductors:64',
    '4 × 4–5', '3 min', 'phase',
    { ssc: 'Ballistic · Loaded Slow SSC', focus: 'Centered vertical drive · Soft land', dose: '4 × 4–5 · 3 min CNS rest', tendon: 'Full lower-body & patellar spring' },
    'Centering external load at your sides minimizes spinal shear while delivering research-gold peak mechanical power.',
    ['hips|Brace trunk tall inside the frame and hinge briskly into a quarter dip.', 'knees|Drive feet straight through the floor and explode vertically without shrugging early.', 'feet|Catch softly with knees tracking over toes and reset cleanly between reps.'],
    ['Loading too heavy so takeoff velocity drops.', 'Rounding the lower back on landing.']);

  M('plyo', 'Legs', 'plyo-sl-altitude-drop', 'Single-Leg Altitude Drop & Stick', 'Plyo box', 'plyoJump', { kind: 'slDrop' },
    'quads-inner:93 glute-med:93 quads-outer:90 quads-center:86 calves-soleus:82 tibialis:80 glute-max:82 adductors:70 hamstrings-outer:60',
    '3 × 5 / side', '2 min', 'phase',
    { ssc: 'Eccentric · Landing deceleration', focus: 'Quiet 2 s ACL stick · Knee stacked', dose: '3 × 5 / side · 2 min rest', tendon: 'Patellar, Achilles & hip braking stiffness' },
    'Stepping off a box and freezing silently on one leg builds elite eccentric deceleration and ACL-protective knee alignment.',
    ['feet|Step off smoothly without hopping upward and touch down forefoot-to-heel.', 'knees|Absorb into an athletic quarter squat with knee dead-center over mid-foot.', 'hips|Freeze rock-solid for 2 full seconds with pelvis level before stepping back up.'],
    ['Letting the landing knee dive inward (valgus).', 'Landing stiff-legged with loud impact.']);

  M('plyo', 'Legs', 'plyo-sl-box-jump', 'Single-Leg Box Jump', 'Plyo box', 'plyoJump', { kind: 'slBox' },
    'glute-max:93 quads-outer:92 quads-inner:90 hip-flexors:86 glute-med:84 calves-gastroc:82 quads-center:78 hamstrings-outer:68 adductors:64',
    '4 × 4 / side', '2–3 min', 'phase',
    { ssc: 'Slow SSC · Unilateral vertical', focus: 'Single-leg launch · Low-impact land', dose: '4 × 4 / side · Step down · 2–3 min rest', tendon: 'Unilateral patellar & Achilles drive' },
    'Launching off one foot onto an elevated box maximizes unilateral concentric vertical power while slashing landing shock.',
    ['hips|Load cleanly into the stance hip with opposite knee cocked back.', 'knees|Drive arms and free knee skyward to extend powerfully through the stance leg.', 'feet|Land softly on the box on one foot, stabilize, and step down carefully.'],
    ['Swinging torso wildly sideways on takeoff.', 'Jumping off a box too high and collapsing into a deep crouch.']);

  M('plyo', 'Legs', 'plyo-sl-bridge-hop', 'Explosive Single-Leg Glute Bridge Hop', 'Bodyweight', 'plyoJump', { kind: 'slBridgeHop' },
    'hamstrings-outer:94 hamstrings-inner:92 glute-max:90 calves-gastroc:72 lower-back:64 glute-med:64 upper-abs:52',
    '4 × 5 / side', '90 s', 'phase',
    { ssc: 'Fast SSC · Reactive hip pop', focus: 'Heel-driven pop · Crisp hip catch', dose: '4 × 5 / side · 90 s rest', tendon: 'Proximal hamstring elastic recoil' },
    'Driving explosively through one heel from a supine bridge creates pure reactive posterior-chain and hamstring impulse.',
    ['feet|Plant the working heel firmly with toes pulled up toward your shin.', 'hips|Drive hip straight skyward explosively so foot briefly unweights.', 'core|Keep ribs knitted down—catch smoothly through hamstring and glute, not lower back.'],
    ['Hyperextending the lumbar spine on takeoff.', 'Pointing the foot flat and cramping the calf.']);

  M('plyo', 'Pull', 'plyo-medball-back-throw', 'Overhead Backwards Med-Ball Throw', 'Medicine ball', 'plyoUpper', { kind: 'medBackThrow' },
    'glute-max:94 hamstrings-outer:90 lower-back:89 hamstrings-inner:84 upper-traps:86 quads-outer:78 calves-gastroc:76 rear-delts:70 front-delts:68',
    '4 × 4–5', '2–3 min', 'phase',
    { ssc: 'Ballistic · Total-body triple-ext', focus: '45° backward arc · Full hip snap', dose: '4 × 4–5 · 2–3 min CNS rest', tendon: 'Posterior chain explosive transfer' },
    'A classic track-and-field power benchmark linking violent triple extension straight through hips, spine, and traps.',
    ['hips|Scoop the ball deep between knees with flat back and long arms.', 'knees|Explode vertically through ankles, knees, and hips in one unified wave.', 'hands|Release high behind your head while staying balanced on landing.'],
    ['Bending elbows early instead of transferring leg power through straight arms.', 'Over-arching the lumbar spine before hips finish extending.']);

  M('plyo', 'Push', 'plyo-supine-medball-throw', 'Supine Med-Ball Chest Throw', 'Medicine ball', 'plyoUpper', { kind: 'medSupineThrow' },
    'mid-lower-chest:93 upper-chest:89 triceps-lateral:88 triceps-long:84 front-delts:84 serratus:82 forearms:58',
    '4 × 6', '90 s', 'phase',
    { ssc: 'Ballistic · Vertical chest launch', focus: 'Straight-up release · Soft recoil catch', dose: '4 × 6 · 90 s rest', tendon: 'Pectoralis & triceps stretch-recoil' },
    'Launching a medicine ball straight skyward from the floor removes deceleration and trains explosive pressing without wrist landing shock.',
    ['elbows|Set elbows at 45° from ribs and lower ball smoothly toward mid-chest.', 'hands|Accelerate explosively straight overhead through fingertips.', 'shoulders|Catch softly on descent and absorb into the next immediate launch.'],
    ['Flaring elbows straight out at 90°.', 'Catching with stiff locked elbows.']);

  M('plyo', 'Core', 'plyo-medball-rotary-sit-toss', 'Seated Med-Ball Explosive V-Toss', 'Medicine ball', 'plyoUpper', { kind: 'medSitToss' },
    'lower-abs:93 upper-abs:92 hip-flexors:88 obliques:82 quads-center:74 front-delts:68 serratus:62',
    '4 × 6–8', '90 s', 'phase',
    { ssc: 'Fast SSC · Anterior trunk snap', focus: 'Hollow stretch · Explosive forward toss', dose: '4 × 6–8 · 90 s rest', tendon: 'Anterior abdominal elastic recoil' },
    'Opening into a taut V-sit lean pre-stretches upper and lower abs before an explosive trunk-flexion forward launch.',
    ['core|Lean back into a braced hollow position without collapsing your lower back.', 'hands|Whip torso forward and punch the ball out smoothly at chest height.', 'hips|Keep heels lightly hovered or grounded evenly for clean abdominal drive.'],
    ['Throwing purely with the arms while trunk stays frozen.', 'Slamming the lower back onto the floor during the catch.']);

  // --- Endurance, Swimming, Running & Cycling athletic plyometrics (+8 -> 64) ---
  M('plyo', 'Legs', 'plyo-a-skip-drive', 'Explosive A-Skip Drive', 'Bodyweight', 'plyoJump', { kind: 'aSkip' },
    'hip-flexors:93 calves-gastroc:91 tibialis:88 calves-soleus:84 glute-max:80 quads-center:78 lower-abs:68 glute-med:66',
    '4 × 10 / side', '90 s', 'phase',
    { ssc: 'Fast SSC · < 180 ms', focus: 'Stiff ankle pop · Crisp knee punch', dose: '4 × 10 / side · 90 s rest', tendon: 'Achilles stiffness & sprint hip turnover' },
    'Rhythmic single-leg forefoot rebounds paired with rapid hip-flexor knee punch sharpen running economy and ground-contact stiffness.',
    ['ankles|Strike on the forefoot beneath your hip with toes dorsiflexed—never let the heel slam.', 'knees|Punch the free knee crisply to hip height while keeping your torso tall.', 'hips|Maintain tall running posture without leaning backward as knee height climbs.'],
    ['Reaching the foot far ahead of your center of mass.', 'Collapsing lazily onto flat heels between skips.']);

  M('plyo', 'Legs', 'plyo-ankle-drop-rebound', 'Drop-Step Ankle Rebound', 'Plyo box', 'plyoJump', { kind: 'ankleDrop' },
    'calves-gastroc:95 calves-soleus:92 tibialis:86 quads-outer:64 quads-inner:60 glute-max:56',
    '4 × 6', '2 min', 'phase',
    { ssc: 'Fast SSC · < 160 ms', focus: 'Low-box drop · Immediate stiff bounce', dose: '4 × 6 · 2 min CNS rest', tendon: 'Achilles tendon elastic spring' },
    'Stepping off a low 20 cm box directly into a stiff-ankle vertical rebound maximizes Achilles tendon energy storage for runners.',
    ['feet|Step off smoothly with toes pulled up so forefeet kiss the floor simultaneously.', 'ankles|Rebound immediately off the balls of your feet with minimal knee bend.', 'knees|Stay springy and tall—avoid collapsing into a deep squat on contact.'],
    ['Using a tall box that forces heel slam and slow ground contact.', 'Bending the knees deeply instead of isolating ankle stiffness.']);

  M('plyo', 'Legs', 'plyo-switch-lunge-box', 'Alternating Box Step-Up Jump', 'Plyo box', 'plyoJump', { kind: 'boxStepJump' },
    'quads-outer:94 glute-max:93 quads-inner:91 calves-gastroc:84 quads-center:78 glute-med:76 hamstrings-outer:70 adductors:64',
    '4 × 5 / side', '2 min', 'phase',
    { ssc: 'Slow SSC · Unilateral vertical', focus: 'Elevated-leg blast · Soft box catch', dose: '4 × 5 / side · 2 min CNS rest', tendon: 'Unilateral patellar & pedal-drive power' },
    'Exploding vertically off one elevated foot isolates single-leg concentric power closely matching high-torque cycling climbs and hill sprints.',
    ['feet|Plant the whole top foot squarely on the box and drive straight down through it.', 'hips|Blast hips and arms skyward until the box leg reaches full triple extension.', 'knees|Touch down softly on the box with knee aligned cleanly over mid-foot.'],
    ['Pushing off the floor foot instead of driving through the box leg.', 'Letting the elevated knee cave inward during launch.']);

  M('plyo', 'Legs', 'plyo-staggered-broad-jump', 'Swim Block Staggered Start Jump', 'Bodyweight', 'plyoJump', { kind: 'swimStart' },
    'glute-max:94 quads-outer:92 hamstrings-outer:90 calves-gastroc:88 quads-inner:84 hamstrings-inner:80 lats:64 calves-soleus:68 lower-back:64',
    '4 × 4 / side', '2–3 min', 'phase',
    { ssc: 'Ballistic · Horizontal track start', focus: 'Split-stance launch · Full body line', dose: '4 × 4 / side · 2–3 min CNS rest', tendon: 'Horizontal hip & Achilles projection' },
    'Launching horizontally from a crouched split stance mimics competitive swim block track starts and sprint acceleration first-step power.',
    ['hips|Load both front and rear hips low with torso angled forward like a block start.', 'feet|Push explosively through both feet as arms sweep powerfully forward.', 'knees|Stick a balanced two-foot landing quietly with hips absorbing the momentum.'],
    ['Popping straight up vertically instead of projecting forward at 45°.', 'Lifting the chest upright before the legs finish extending.']);

  M('plyo', 'Legs', 'plyo-streamline-tuck-jump', 'Streamline Wall-Push Jump', 'Bodyweight', 'plyoJump', { kind: 'streamlineJump' },
    'quads-outer:94 quads-inner:92 glute-max:90 calves-gastroc:88 quads-center:82 upper-abs:70 lower-abs:66 serratus:64 calves-soleus:72',
    '4 × 5–6', '2 min', 'phase',
    { ssc: 'Slow SSC · Overhead streamline', focus: 'Locked overhead arms · Pure leg impulse', dose: '4 × 5–6 · 2 min CNS rest', tendon: 'Patellar & Achilles turn push-off power' },
    'Locking arms tightly in overhead streamline removes arm-swing momentum to train pure flip-turn wall push-off leg power and core rigidity.',
    ['hands|Stack one hand over the other high overhead with biceps hugging behind ears.', 'core|Keep ribs knitted down so the lower back stays flat during crouch and launch.', 'knees|Explode straight upward from a deep crouch and land quietly with arms still locked.'],
    ['Unlocking elbows or swinging arms downward to cheat jump height.', 'Flaring the ribs and over-arching the lower back in flight.']);

  M('plyo', 'Pull', 'plyo-band-swim-catch', 'Explosive Band Swim-Catch Pull', 'Band', 'plyoUpper', { kind: 'swimCatch' },
    'lats:95 triceps-long:91 rear-delts:84 mid-traps:82 serratus:80 lower-traps:76 upper-abs:70 forearms:68 lower-back:64',
    '4 × 8', '90 s', 'phase',
    { ssc: 'Ballistic · High-elbow pull', focus: 'Fast catch-to-hip finish · Quiet spine', dose: '4 × 8 · 90 s rest', tendon: 'Lat & triceps-long stroke acceleration' },
    'Hinging into freestyle posture and accelerating elastic resistance from high-elbow catch through hip finish builds propulsive swimming power.',
    ['hips|Hinge cleanly to a flat horizontal-ish torso with soft knees and braced abs.', 'elbows|Initiate with high elbows and fingertips pointing down, then snap hands past hips.', 'shoulders|Control the forward recovery smoothly without shrugging into your ears.'],
    ['Dropping the elbows early so hands slip straight down without lat drive.', 'Bobbing the torso up and down to yank the band back.']);

  M('plyo', 'Pull', 'plyo-cable-lat-snap', 'Speed Straight-Arm Cable Pull', 'Cables', 'plyoUpper', { kind: 'cableLatSnap' },
    'lats:95 triceps-long:88 mid-traps:78 lower-traps:76 upper-abs:76 serratus:74 rear-delts:70 forearms:62',
    '4 × 6–8', '90 s', 'phase',
    { ssc: 'Ballistic · Straight-arm snap', focus: 'Rapid shoulder ext · Controlled return', dose: '4 × 6–8 · 90 s rest', tendon: 'Latissimus & long-head triceps RFD' },
    'Accelerating light-to-moderate cable load through straight-arm shoulder extension recruits high-threshold lat fibers for swimming and pulling speed.',
    ['elbows|Maintain a firm micro-bend in both elbows throughout the entire sweep.', 'shoulders|Depress shoulder blades and snap the handle briskly down to your thighs.', 'core|Brace abs tightly so the torso stays motionless at a slight athletic hinge.'],
    ['Bending elbows into a triceps pushdown at high speed.', 'Using too much stack weight so velocity drops to a slow grind.']);

  M('plyo', 'Core', 'plyo-half-kneeling-mb-pass', 'Half-Kneeling Rotational Med-Ball Pass', 'Medicine ball', 'plyoUpper', { kind: 'kneelRotPass' },
    'obliques:95 upper-abs:86 lower-abs:80 upper-chest:74 front-delts:74 serratus:74 glute-med:72 mid-lower-chest:68',
    '4 × 6 / side', '90 s', 'phase',
    { ssc: 'Ballistic · Decoupled T-spine whip', focus: 'Locked pelvis · Fast ribcage release', dose: '4 × 6 / side · 90 s rest', tendon: 'Oblique & serratus rotational elasticity' },
    'Anchoring the pelvis in half-kneeling isolates explosive thoracic-to-arm rotation while teaching hip-trunk separation for swimmers and runners.',
    ['hips|Squeeze the down-knee glute and keep both hips pointed strictly forward.', 'core|Coil ribs back smoothly, then whip chest and hands explosively across to release.', 'knees|Keep the front knee stacked dead steady over the ankle—zero inward wobble.'],
    ['Twisting the pelvis and letting the front knee flop sideways.', 'Pushing only with the arms while the ribcage stays frozen.']);

  // =========================================================================
  // STABILIZATION (60 exercises — joint alignment, co-contraction, anti-rotation)
  // =========================================================================

  // --- Upper push & shoulder stabilization ---
  M('stab', 'Push', 'stab-bottoms-up-kb-press', 'Bottoms-Up Kettlebell Press', 'Kettlebell', 'stabMove', { kind: 'bottomsUp' },
    'rotator-cuff:94 forearms:86 serratus:84 front-delts:82 side-delts:70 forearm-extensors:64 obliques:56 triceps-lateral:48 upper-abs:48 triceps-long:40 upper-chest:40',
    '3 × 6–8 / side', '90 s', 'control',
    { plane: 'Glenohumeral centration · Overhead', demand: 'High · Inverted KB balance', tempo: '3-1-2 · Exhale on press' },
    'Balancing an upside-down kettlebell triggers immediate grip-to-cuff irradiation, centering the humeral head through the press.',
    ['wrists|Crush the handle and keep forearm vertical under the bell.', 'shoulders|Pack shoulder blade down and press in the scapular plane.', 'core|Brace abs and glutes so ribs never flare.'],
    ['Letting the wrist bend backward.', 'Rushing the rep so the bell flops sideways.']);

  M('stab', 'Push', 'stab-half-kneeling-landmine', 'Half-Kneeling Single-Arm Landmine Press', 'Landmine', 'stabMove', { kind: 'kneelLandmine' },
    'serratus:92 upper-chest:90 front-delts:88 obliques:64 glute-med:56 triceps-lateral:56 upper-abs:48 mid-lower-chest:48 glute-max:48 triceps-long:40',
    '3 × 8–10 / side', '90 s', 'control',
    { plane: 'Scapular upward rotation · Anti-rotation', demand: 'Moderate · Narrow half-kneeling', tempo: '3-1-2 · Exhale into reach' },
    'A narrow half-kneeling base challenges glute medius and obliques while the angled arc guides clean serratus upward rotation.',
    ['hips|Squeeze the down-knee glute to lock your pelvis level.', 'shoulders|Reach long at the top so the shoulder blade wraps smoothly.', 'core|Resist leaning sideways away from the bar.'],
    ['Over-arching the lower back as the arm extends.', 'Letting the front knee cave inward.']);

  M('stab', 'Push', 'stab-plank-shoulder-tap', 'Plank Anti-Rotation Shoulder Taps', 'Bodyweight', 'stabMove', { kind: 'shoulderTap' },
    'obliques:92 serratus:88 upper-abs:82 lower-abs:72 mid-lower-chest:64 front-delts:60 triceps-lateral:58 upper-chest:54 glute-med:48 glute-max:40 triceps-long:40',
    '3 × 8–10 / side', '75 s', 'control',
    { plane: 'Anti-rotation · Trunk & shoulder', demand: 'High · 3-point support shift', tempo: '2 s tap · Exhale before lift' },
    'Lifting one hand removes a quarter of your support, demanding silent pelvic control and single-arm scapular stability.',
    ['hips|Keep hip bones pointed straight down—imagine balancing a glass of water.', 'shoulders|Push the stance hand actively into the floor.', 'core|Exhale and brace obliques before each slow hand lift.'],
    ['Twisting the pelvis open as each hand lifts.', 'Rushing taps quickly instead of controlling the weight shift.']);

  M('stab', 'Push', 'stab-single-arm-db-bench', 'Single-Arm Dumbbell Bench Press', 'Dumbbells', 'press', { impl: 'db', one: true, w: 0.36, touch: [1.28, 0.13] },
    'mid-lower-chest:91 obliques:84 upper-chest:80 triceps-lateral:70 front-delts:56 upper-abs:56 serratus:56 glute-max:40 glute-med:40 triceps-long:40',
    '3 × 8–10 / side', '90 s', 'control',
    { plane: 'Anti-rotation · Asymmetric press', demand: 'Moderate · Unilateral bench torque', tempo: '3-1-2 · Brace before descent' },
    'Pressing one side creates strong rotational torque across the trunk, forcing contralateral oblique and glute bracing.',
    ['feet|Drive both feet firmly into the floor to anchor your hips.', 'core|Lock abs and obliques so both shoulder blades stay flat.', 'elbows|Lower with slow control and press smoothly without leaning.'],
    ['Rolling your torso toward the loaded dumbbell.', 'Throwing the free arm out wide to cheat balance.']);

  M('stab', 'Push', 'stab-scap-wall-slide', 'Serratus Forearm Wall Slide', 'Bodyweight', 'stabMove', { kind: 'wallSlide' },
    'serratus:94 lower-traps:88 rotator-cuff:64 mid-traps:56 front-delts:48 side-delts:48 upper-abs:40 upper-chest:34',
    '3 × 10–12', '60 s', 'control',
    { plane: 'Scapular upward rotation · Posterior tilt', demand: 'Low · Precision overhead tracking', tempo: '3-2-3 · Exhale sliding up' },
    'Sliding forearms upward with gentle outward pressure pairs serratus anterior and lower traps without upper-trap takeover.',
    ['shoulders|Press forearms lightly into the wall to engage serratus.', 'core|Keep ribs knitted down—never flare your lower back.', 'hands|Slide smoothly overhead without shrugging into your ears.'],
    ['Arching the lower back to fake overhead range.', 'Letting elbows flare wide off the wall.']);

  M('stab', 'Push', 'stab-waiters-walk', 'Single-Arm Overhead Waiter’s Carry', 'Kettlebell', 'carry', { one: true, over: true },
    'rotator-cuff:92 side-delts:88 serratus:86 upper-traps:82 front-delts:76 triceps-long:76 triceps-lateral:74 obliques:64 glute-med:64 forearms:64 lower-traps:56 forearm-extensors:56 upper-abs:56 lower-back:48',
    '3 × 25–35 m / side', '90 s', 'control',
    { plane: 'Overhead cuff · Anti-lateral flexion', demand: 'High · Gait perturbation overhead', tempo: 'Slow gait · Ribs stacked, nasal breath' },
    'Every footstep perturbs the overhead bell, forcing continuous reflexive stabilization across cuff, serratus, and lateral core.',
    ['shoulders|Pack shoulder gently into the socket while reaching tall.', 'core|Keep ribs stacked directly over pelvis—zero side-bend.', 'feet|Walk heel-to-toe smoothly without rushing.'],
    ['Leaning sideways away from the bell.', 'Letting the elbow bend or ribs flare open.']);

  M('stab', 'Push', 'stab-cuff-90-90-control', 'Cable 90/90 External Rotation Control', 'Cables', 'cuff', { dir: 'ext', high: true },
    'rotator-cuff:95 rear-delts:76 lower-traps:64 mid-traps:56 side-delts:48 forearm-extensors:40',
    '3 × 10–12 / side', '60 s', 'control',
    { plane: 'Glenohumeral ER · 90° abduction', demand: 'Moderate · Overhead shoulder position', tempo: '3-2-3 · Steady nasal breath' },
    'Slow external rotation at 90° abduction trains infraspinatus and teres minor right where overhead shoulders need centration.',
    ['elbows|Keep elbow fixed at shoulder height like a door hinge.', 'shoulders|Draw shoulder blade gently back and down.', 'wrists|Rotate upright, pause 2 seconds, and lower over 3 seconds.'],
    ['Dropping the elbow below shoulder height.', 'Arching the upper back to fake extra rotation.']);

  M('stab', 'Push', 'stab-leaning-side-raise-control', 'Split-Stance Cable Lateral Stability', 'Cables', 'leanRaise', { lean: 8 },
    'side-delts:92 rotator-cuff:64 obliques:56 upper-traps:48 glute-med:48 front-delts:48 rear-delts:48',
    '3 × 10–12 / side', '60 s', 'control',
    { plane: 'Scapular-plane abduction · Anti-lateral', demand: 'Low-Mod · Constant cable line', tempo: '3-2-3 · Silent trunk' },
    'Controlling a horizontal cable through slow top pauses centers the humeral head while preventing upper-trap hiking.',
    ['shoulders|Initiate gently without shrugging the shoulder blade.', 'elbows|Pause 2 seconds at shoulder height 30° forward of your side.', 'core|Hold torso tall and motionless against the side pull.'],
    ['Leaning away from the stack to swing the handle.', 'Shrugging the trap at the top.']);

  M('stab', 'Push', 'stab-pushup-plus-control', 'Slow Push-Up Plus Protraction', 'Bodyweight', 'pushupPlus', {},
    'serratus:95 mid-lower-chest:78 front-delts:56 upper-abs:56 rotator-cuff:56 lower-abs:48 triceps-lateral:48 upper-chest:48',
    '3 × 12–15', '60 s', 'control',
    { plane: 'Scapular protraction · Closed-chain', demand: 'Low-Mod · Plank alignment', tempo: '2-2-2 · Exhale at top reach' },
    'Gliding the shoulder blades smoothly around the ribcage with straight elbows eliminates winging under pressing loads.',
    ['elbows|Keep elbows locked straight throughout every rep.', 'shoulders|Sink chest smoothly between blades, then push tall for 2 s.', 'core|Maintain neutral pelvis with zero lumbar sag.'],
    ['Bending elbows like a mini push-up.', 'Dropping the head downward as you protract.']);

  M('stab', 'Push', 'stab-triceps-split-overhead', 'Split-Stance Single-Arm Overhead Extension', 'Cables', 'triceps', { load: 'cable', one: true, roll: 90, pulley: [0.22, 1.0, -0.85], body: 'split', lean: 24, u: [[0.08, 0.92, 0.42], [0.08, 0.92, 0.5]], flex: [118, 8] },
    'triceps-long:92 triceps-lateral:84 obliques:56 upper-abs:56 serratus:56 rotator-cuff:48 glute-med:40',
    '3 × 10–12 / side', '75 s', 'control',
    { plane: 'Anti-extension · Overhead elbow track', demand: 'Moderate · Split-stance cable pull', tempo: '3-1-2 · Ribs down on lockout' },
    'Resisting a single behind-body cable overhead forces abs, obliques, and cuff to brace while the long head extends cleanly.',
    ['elbows|Anchor upper arm stationary beside your ear.', 'core|Keep ribs knitted down so your lower back never hyperextends.', 'feet|Press evenly through the split stance.'],
    ['Flaring the elbow outward under fatigue.', 'Arching the spine backward to finish lockout.']);

  M('stab', 'Push', 'stab-renegade-row', 'Anti-Rotation Renegade Row', 'Dumbbells', 'renegade', {},
    'obliques:94 upper-abs:84 mid-traps:76 lats:64 serratus:64 lower-abs:64 forearms:56 rear-delts:56 triceps-lateral:56 mid-lower-chest:48 biceps-long:48',
    '3 × 6–8 / side', '90 s', 'control',
    { plane: 'Anti-rotation · Diagonal plank chain', demand: 'High · 3-point loaded row', tempo: '2-1-2 · Exhale on pull' },
    'Rowing a dumbbell from a plank forces diagonal co-contraction from stance shoulder across obliques to the pulling lat.',
    ['feet|Set feet slightly wider than shoulders for anti-rotation leverage.', 'hips|Keep both hip bones pointed straight at the floor.', 'shoulders|Press the support hand firmly into the dumbbell as you row.'],
    ['Opening the hips sideways as the dumbbell rises.', 'Jerking the weight instead of controlling the pull.']);

  // --- Upper pull, back, arms & neck stabilization ---
  M('stab', 'Pull', 'stab-scapular-pullup', 'Controlled Scapular Pull-Up', 'Pull-up bar', 'scapPull', {},
    'lower-traps:94 forearms:84 lats:78 mid-traps:64 rotator-cuff:64 forearm-extensors:56 serratus:48 upper-abs:40',
    '3 × 10–12', '75 s', 'control',
    { plane: 'Scapular depression · Overhead hang', demand: 'Moderate · Straight-arm suspension', tempo: '2-2-2 · Exhale pulling blades down' },
    'Elevating the torso solely through shoulder-blade depression activates lower traps and protects hanging shoulders.',
    ['elbows|Keep arms completely straight from start to finish.', 'shoulders|Draw shoulder blades down into your back pockets and pause 2 s.', 'core|Keep legs quiet and ribs tucked.'],
    ['Bending the elbows to pull higher.', 'Arching the lower back and swinging feet.']);

  M('stab', 'Pull', 'stab-half-kneeling-pulldown', 'Half-Kneeling Single-Arm Lat Pulldown', 'Cables', 'kneelPulldown', {},
    'lats:92 obliques:64 lower-traps:64 mid-traps:56 glute-med:56 biceps-long:56 brachialis:56 biceps-short:56 rotator-cuff:56 upper-abs:48',
    '3 × 10–12 / side', '75 s', 'control',
    { plane: 'Anti-lateral flexion · Vertical pull', demand: 'Moderate · Narrow kneeling base', tempo: '3-1-2 · Tall spine on pull' },
    'Pulling on one side without a thigh pad forces obliques and glute medius to resist side-bending on every rep.',
    ['hips|Squeeze down-knee glute and stay tall through the trunk.', 'elbows|Drive elbow cleanly toward your hip without crunching sideways.', 'shoulders|Let the shoulder blade glide smoothly upward at the top.'],
    ['Leaning sideways into the pull.', 'Rolling the shoulder forward at the bottom.']);

  M('stab', 'Pull', 'stab-staggered-single-row', 'Staggered-Stance Single-Arm Cable Row', 'Cables', 'cableRow', { one: true },
    'mid-traps:92 lats:88 obliques:82 rear-delts:80 lower-traps:64 rotator-cuff:56 glute-med:56 brachialis:56 biceps-long:48 lower-back:48',
    '3 × 10–12 / side', '75 s', 'control',
    { plane: 'Anti-rotation · Horizontal pull', demand: 'Moderate · Unbraced split stance', tempo: '3-1-2 · Exhale on row' },
    'Rowing standing on one side without chest support trains thoracic stability and clean scapular retraction.',
    ['core|Keep sternum pointed straight ahead—zero twist.', 'shoulders|Allow controlled protraction, then retract smoothly to mid-ribs.', 'feet|Stay grounded evenly across the staggered stance.'],
    ['Twisting the torso to yank the handle back.', 'Hunching the upper trap toward the neck.']);

  M('stab', 'Pull', 'stab-prone-ytw-control', 'Prone Incline Y-Raise Scapular Control', 'Dumbbells', 'arc', { body: 'prone', th: 40, s: [0.05, -0.62, 0.78], e: [0.5, 0.86, 0.18], axis: [[0, 0.78, 0.62], [-0.8, 0.5, 0]], flex: [4, 6], knob: 0.045, w0: 0.055, gird1: { pro: -6 } },
    'lower-traps:94 mid-traps:91 rear-delts:90 rotator-cuff:64 neck:48 upper-traps:40 lower-back:40',
    '3 × 8–10', '60 s', 'control',
    { plane: 'Scapular posterior tilt · Overhead Y', demand: 'Low · Long-lever precision', tempo: '2-2-3 · Steady nasal breath' },
    'Slow straight-arm incline Y-raises isolate lower traps and posterior cuff stabilizers that protect overhead pressing.',
    ['chest|Keep sternum resting quietly against the incline pad.', 'shoulders|Set blades down and back before lifting arms into a 120° Y.', 'hands|Pause 2 full seconds at the top with thumbs turned upward.'],
    ['Using heavy weights and shrugging.', 'Peeling the chest off the bench to swing arms up.']);

  M('stab', 'Pull', 'stab-suitcase-carry', 'Heavy Suitcase Anti-Tilt Carry', 'Kettlebell', 'carry', { one: true },
    'obliques:94 forearms:91 upper-traps:90 lower-back:78 forearm-extensors:76 glute-med:64 mid-traps:56 brachialis:48 calves-soleus:48',
    '3 × 30–40 m / side', '90 s', 'control',
    { plane: 'Anti-lateral flexion · Spine & hip', demand: 'High · Asymmetric single-leg gait', tempo: 'Slow gait · Braced nasal breath' },
    'Carrying load on one side only forces contralateral obliques, QL, and glute medius to keep your spine dead vertical.',
    ['shoulders|Keep both shoulders dead level—never lean away from the weight.', 'hands|Grip hard and keep the bell slightly clear of your thigh.', 'core|Walk slowly and quietly with tall posture.'],
    ['Leaning away from the bell like a counterweight.', 'Letting the loaded shoulder droop downward.']);

  M('stab', 'Pull', 'stab-single-leg-curl-control', 'Strict Anti-Sway Alternating DB Curl', 'Dumbbells', 'curl', { load: 'db' },
    'biceps-short:90 biceps-long:89 brachialis:84 forearms:56 obliques:48 glute-med:48 upper-abs:40 calves-soleus:40',
    '3 × 8–10 / side', '75 s', 'control',
    { plane: 'Anti-sway · Elbow & trunk control', demand: 'Low-Mod · Strict tempo standing', tempo: '3-1-3 · Exhale on curl' },
    'Eliminating momentum with a strict 3-1-3 tempo pairs clean biceps tracking with quiet pelvic and ribcage alignment.',
    ['elbows|Pin elbows quietly at your ribs with zero forward drift.', 'core|Squeeze glutes and abs so shoulders never lean back.', 'wrists|Keep wrists flat and supinate smoothly on the lift.'],
    ['Swinging hips to initiate the curl.', 'Dropping the weight fast on the eccentric.']);

  M('stab', 'Pull', 'stab-hammer-balance-curl', 'Strict Cross-Body Hammer Control', 'Dumbbells', 'curl', { load: 'db', one: true, roll: 90, inward: 30, u: [[0.21, -1, 0], [0.10, -1, 0.08]] },
    'brachialis:92 forearm-extensors:86 forearms:82 biceps-long:76 obliques:48 rotator-cuff:40',
    '3 × 10 / side', '75 s', 'control',
    { plane: 'Elbow-wrist alignment · Neutral grip', demand: 'Low-Mod · Unilateral anti-sway', tempo: '3-1-3 · Steady breath' },
    'Slow unilateral neutral-grip curls with zero wrist deviation train the brachialis and forearm stabilizers as one clean axis.',
    ['wrists|Keep knuckles strictly in line with the forearm bone.', 'elbows|Hold upper arm still with a 1-second pause at mid-range.', 'shoulders|Keep shoulders level and packed down.'],
    ['Cocking the wrist inward under load.', 'Leaning away to hoist the dumbbell.']);

  M('stab', 'Pull', 'stab-wrist-pronation-control', 'Controlled Forearm Pronation/Supination', 'Dumbbell', 'wristCurl', { palm: 'down', load: 'db' },
    'forearm-extensors:93 forearms:91 brachialis:48',
    '3 × 12–15 / side', '60 s', 'control',
    { plane: 'Radioulnar rotation · Wrist-elbow', demand: 'Low · Offset lever control', tempo: '3-1-3 · Smooth turnaround' },
    'Slow controlled rotation against an offset lever balances wrist flexors and extensors to protect the elbow tendons.',
    ['elbows|Anchor forearm flat and steady on the bench or thigh.', 'wrists|Rotate slowly through full comfortable range without jerking.', 'hands|Keep grip steady and control the end-range reversal.'],
    ['Letting gravity slam the weight into end-range twist.', 'Using too heavy a dumbbell and shrugging the shoulder.']);

  M('stab', 'Pull', 'stab-neck-chin-tuck', 'Deep Cervical Flexor Hold', 'Bodyweight', 'stabMove', { kind: 'chinTuck' },
    'neck:94 upper-traps:40 mid-traps:40 upper-abs:28',
    '3 × 10–12 (3 s hold)', '60 s', 'static',
    { plane: 'Cervical alignment · Deep neck flexors', demand: 'Low · Postural precision hold', tempo: '3 s top hold · Calm nasal breath' },
    'Nodding the chin gently before hovering 1 cm off the mat activates deep neck flexors and offloads overactive upper traps.',
    ['head|Make a subtle double-chin nod first, then hover barely off the mat.', 'shoulders|Keep shoulders wide and relaxed against the floor.', 'core|Breathe calmly through your nose during each 3-second hold.'],
    ['Jutting the chin upward toward the ceiling.', 'Lifting shoulders off the mat like a crunch.']);

  M('stab', 'Pull', 'stab-band-neck-control', '4-Way Banded Cervical Stabilization', 'Band', 'neckMachine', {},
    'neck:93 upper-traps:48 mid-traps:40 lower-traps:40',
    '3 × 10 / dir', '60 s', 'static',
    { plane: '4-way anti-tilt · Cervical spine', demand: 'Moderate · Multi-axis tension', tempo: '2–3 s brace · Calm nasal breath' },
    'Holding tall neutral neck posture against steady multi-axis tension strengthens deep cervical stabilizers safely.',
    ['head|Keep ears stacked directly over shoulders—never jut the chin.', 'shoulders|Drop shoulders down away from your jaw.', 'core|Hold steady neutral posture for 2–3 seconds with zero head drift.'],
    ['Tipping the head sideways toward the resistance.', 'Clenching the jaw and shrugging the upper traps.']);

  M('stab', 'Pull', 'stab-supinated-preacher-control', 'Slow-Eccentric Single-Arm Preacher Control', 'Dumbbells', 'preacherCurl', { load: 'db', one: true },
    'biceps-short:93 biceps-long:84 brachialis:74 forearms:56',
    '3 × 8–10 / side', '75 s', 'control',
    { plane: 'Elbow tracking · Braced eccentric', demand: 'Low · Unilateral 4 s eccentric', tempo: '4-1-2 · Exhale on curl' },
    'A slow 4-second single-arm descent on a braced pad refines short-head biceps control and distal tendon tracking.',
    ['elbows|Keep the back of your upper arm anchored against the pad.', 'wrists|Hold wrist flat and supinated through the 4-second descent.', 'shoulders|Keep shoulder blade quiet—do not roll forward.'],
    ['Bouncing out of full elbow extension.', 'Flexing the wrist inward to shorten the lever.']);

  // --- Core stabilization ---
  M('stab', 'Core', 'stab-pallof-press', 'Anti-Rotation Cable Pallof Press', 'Cables', 'pallof', {},
    'obliques:95 upper-abs:78 lower-abs:78 glute-med:58 serratus:50 lower-back:48 glute-max:42 rotator-cuff:40',
    '3 × 10 / side', '75 s', 'control',
    { plane: 'Anti-rotation · Trunk & pelvis', demand: 'Moderate · Extending lever arm', tempo: '2-2-2 · Exhale pressing out' },
    'Extending the cable straight out magnifies rotational torque, forcing 360° trunk bracing with zero spinal twist.',
    ['hands|Press straight out from the center of your sternum with zero drift.', 'core|Exhale and lock ribs down as arms reach full extension.', 'hips|Keep knees soft and pelvis squared straight ahead.'],
    ['Letting the cable pull your hands sideways toward the pulley.', 'Shrugging shoulders up around the neck.']);

  M('stab', 'Core', 'stab-dead-bug', 'Controlled Dead Bug Anti-Extension', 'Bodyweight', 'deadBug', {},
    'lower-abs:93 upper-abs:90 hip-flexors:80 obliques:64 quads-center:48 serratus:40',
    '3 × 8 / side', '60 s', 'control',
    { plane: 'Anti-extension · Lumbo-pelvic lock', demand: 'Low-Mod · Cross-body limb reach', tempo: '3-1-2 · Long exhale on reach' },
    'Reaching opposite arm and leg long challenges deep lower abs to hold the lumbar spine flat against extension.',
    ['lowerback|Press your lower back gently into the floor throughout.', 'core|Exhale steadily as opposite heel and thumb reach long.', 'hips|Stop lowering your leg the instant your lower back begins to arch.'],
    ['Letting a gap open underneath the lower back.', 'Rushing limbs without breathing control.']);

  M('stab', 'Core', 'stab-bird-dog', 'Anti-Rotation Bird-Dog', 'Bodyweight', 'birdDog', {},
    'lower-back:93 obliques:64 glute-max:64 glute-med:56 upper-abs:56 lower-traps:56 lower-abs:56 mid-traps:56 serratus:48 rear-delts:48 hamstrings-outer:40',
    '3 × 8 / side', '60 s', 'control',
    { plane: 'Anti-rotation · Cross-chain spine', demand: 'Low-Mod · 2-point quadruped', tempo: '2-3-2 · Brace & breathe calmly' },
    'Reaching long through heel and thumb—not high—maximizes lumbar multifidus and glute stability with minimal disc shear.',
    ['lowerback|Hold spine neutral—imagine balancing a dowel along your back.', 'hips|Push back heel horizontally without rolling the pelvis open.', 'shoulders|Press the stance hand solidly into the mat.'],
    ['Kicking the back leg high and arching the lower back.', 'Shifting hips far sideways over the stance knee.']);

  M('stab', 'Core', 'stab-bear-hover-tap', 'Quadruped Bear Hover Shoulder Tap', 'Bodyweight', 'stabMove', { kind: 'bearTap' },
    'obliques:92 upper-abs:90 lower-abs:90 serratus:64 hip-flexors:56 quads-center:56 quads-outer:56 quads-inner:56 front-delts:56 lower-back:48',
    '3 × 8 / side', '75 s', 'control',
    { plane: 'Anti-rotation · Suspended quadruped', demand: 'High · Knees hovering 3 cm', tempo: '2 s tap · Exhale before lift' },
    'Hovering knees just off the mat while shifting to three points trains deep core, quad, and scapular co-contraction.',
    ['knees|Hover knees barely 3 cm off the floor—do not pike hips up.', 'core|Hold torso flat like a tabletop as one hand lifts.', 'shoulders|Stack shoulders directly above wrists.'],
    ['Letting knees drift higher as fatigue sets in.', 'Rocking hips side-to-side on each hand lift.']);

  M('stab', 'Core', 'stab-side-plank-star', 'Side Plank Hip-Abduction Star', 'Bodyweight', 'plank', { side: true, raise: true, reach: true },
    'glute-med:94 obliques:90 lower-back:56 rotator-cuff:56 side-delts:56 serratus:56 adductors:48',
    '3 × 8 / side', '75 s', 'control',
    { plane: 'Frontal-plane · Lateral trunk & hip', demand: 'High · Top-leg abduction', tempo: '2-1-2 · Steady nasal breath' },
    'Lifting the top leg inside a side plank loads bottom-side obliques and cuff alongside top-side glute medius simultaneously.',
    ['hips|Drive bottom hip tall and forward—one straight vertical plane.', 'shoulders|Stack shoulder directly above the support elbow.', 'feet|Lift top leg slowly with toes pointed straight ahead.'],
    ['Rolling hips backward as the top leg lifts.', 'Collapsing into the bottom shoulder joint.']);

  M('stab', 'Core', 'stab-copenhagen-march', 'Copenhagen Adductor Stability Hold', 'Bench', 'plank', { side: true, cope: true, dip: 0.01 },
    'adductors:95 obliques:86 glute-med:64 lower-abs:56 hip-flexors:56 upper-abs:56 quads-inner:48',
    '3 × 20–30 s / side', '90 s', 'static',
    { plane: 'Frontal-plane · Groin & pelvis', demand: 'High · Top-leg suspension', tempo: '20–30 s hold · Braced nasal breath' },
    'Supporting body weight through the top inner thigh builds adductor and lateral-trunk stability proven to cut groin strains.',
    ['hips|Hold one crisp straight line from top ankle to shoulder.', 'core|Brace obliques hard and keep pelvis stacked vertically.', 'shoulders|Press bottom forearm actively into the mat.'],
    ['Letting the hips sag into a V.', 'Rotating the chest downward toward the floor.']);

  M('stab', 'Core', 'stab-kneeling-hip-flexor-march', 'Standing Banded Psoas Stability March', 'Band', 'hipCable', { kind: 'drive' },
    'hip-flexors:94 glute-med:64 lower-abs:64 upper-abs:56 obliques:56 quads-center:56 calves-soleus:40',
    '3 × 10 / side', '60 s', 'control',
    { plane: 'Single-leg pelvic · Hip flexion > 90°', demand: 'Moderate · Standing balance march', tempo: '2-2-2 · Tall stance glute' },
    'Driving one knee above hip height against resistance without leaning back pairs true psoas drive with stance glute-med control.',
    ['hips|Squeeze the standing glute hard so the stance hip stays tall.', 'knees|Lift working knee above waist height and pause 2 seconds.', 'core|Keep ribs stacked—zero backward lean.'],
    ['Leaning torso backward to fake knee height.', 'Letting the standing hip drop outward.']);

  // --- Lower-body stabilization ---
  M('stab', 'Legs', 'stab-single-leg-rdl', 'Single-Leg Balance Romanian Deadlift', 'Dumbbells', 'singleRdl', {},
    'glute-med:94 hamstrings-outer:91 glute-max:90 hamstrings-inner:84 lower-back:70 calves-soleus:62 calves-gastroc:58 tibialis:58 adductors:48 obliques:48 forearms:40',
    '3 × 8 / side', '90 s', 'control',
    { plane: 'Single-leg hinge · Anti-rotation pelvis', demand: 'High · Tripod foot-to-hip balance', tempo: '3-1-2 · Exhale standing tall' },
    'Hinging on one foot without letting the pelvis twist integrates foot-ankle balance, glute medius, and hamstring control.',
    ['hips|Keep both hip bones pointed straight down toward the floor.', 'feet|Grip the floor with a tripod foot—big toe, little toe, heel.', 'knees|Hold a soft 15° bend in the stance knee throughout the hinge.'],
    ['Opening the back hip toward the ceiling.', 'Rounding the lower back to chase extra depth.']);

  M('stab', 'Legs', 'stab-star-reach', 'Single-Leg Y-Balance Star Reach', 'Bodyweight', 'stabMove', { kind: 'starReach' },
    'quads-inner:93 glute-med:91 quads-outer:88 tibialis:80 calves-soleus:76 quads-center:66 glute-max:64 adductors:56 calves-gastroc:56 hamstrings-outer:48 hamstrings-inner:48',
    '3 × 6 / side', '75 s', 'control',
    { plane: 'Multi-planar knee · Ankle tracking', demand: 'High · 3-way single-leg reach', tempo: '3-1-2 · Smooth controlled tap' },
    'Reaching the free foot across three planes trains VMO knee alignment, glute medius control, and ankle stability.',
    ['knees|Track the stance knee cleanly over the second and third toes.', 'hips|Sit back smoothly into the stance hip and tap lightly.', 'feet|Keep whole stance heel flat and foot arch active.'],
    ['Letting the stance knee collapse inward.', 'Transferring body weight onto the reaching foot.']);

  M('stab', 'Legs', 'stab-single-leg-bridge-march', 'Single-Leg Glute Bridge March', 'Bodyweight', 'stabMove', { kind: 'bridgeMarch' },
    'glute-max:91 glute-med:86 hamstrings-outer:76 hamstrings-inner:76 obliques:56 lower-back:56 lower-abs:56 adductors:48',
    '3 × 8 / side', '60 s', 'control',
    { plane: 'Pelvic anti-drop · Unilateral bridge', demand: 'Low-Mod · Alternating leg lift', tempo: '2-2-2 · Exhale lifting foot' },
    'Switching support legs while holding hips level demands smooth glute-hamstring handoff with zero pelvic drop.',
    ['hips|Keep hip bones strictly level as one foot lifts off the mat.', 'core|Tuck pelvis gently—avoid jamming into lumbar extension.', 'feet|Drive firmly through the heel of the planted foot.'],
    ['Dropping the lifted-side hip toward the floor.', 'Hyperextending the lower back instead of squeezing glutes.']);

  M('stab', 'Legs', 'stab-banded-monster-walk', 'Controlled Banded Lateral Monster Walk', 'Band', 'bandWalk', {},
    'glute-med:93 glute-max:56 quads-outer:56 quads-inner:48 adductors:40 tibialis:40 calves-soleus:40',
    '3 × 12 steps / side', '60 s', 'control',
    { plane: 'Frontal-plane knee · Hip abduction', demand: 'Low · Constant elastic tension', tempo: 'Slow steps · Zero trunk sway' },
    'Stepping laterally in a quiet athletic quarter squat builds glute medius endurance and knee-valgus resistance.',
    ['knees|Drive knees outward over toes—never let the band pull them in.', 'hips|Keep hips level without bobbing up and down.', 'feet|Keep toes pointed straight ahead on every step.'],
    ['Rocking shoulders side-to-side to swing the leg.', 'Bringing feet together and losing band tension.']);

  M('stab', 'Legs', 'stab-bulgarian-tempo', 'Slow-Tempo Bulgarian Balance Split Squat', 'Dumbbells', 'lunge', { kind: 'bulgarian' },
    'quads-outer:91 quads-inner:90 glute-max:90 glute-med:82 adductors:74 quads-center:62 calves-soleus:52 hamstrings-outer:42 hamstrings-inner:42',
    '3 × 8 / side', '90 s', 'control',
    { plane: 'Single-leg knee & hip · Deep pause', demand: 'High · Rear-foot elevated', tempo: '3-2-2 · Inhale down, drive up' },
    'A 3-second descent and 2-second bottom pause strip out momentum to sharpen VMO knee tracking and hip stability.',
    ['knees|Lower over 3 seconds with knee stacked cleanly over mid-foot.', 'hips|Hold 2 full seconds near the bottom without bouncing.', 'feet|Anchor big toe, little toe, and heel firmly down.'],
    ['Letting the knee wobble inward on the drive up.', 'Bouncing abruptly out of the bottom.']);

  M('stab', 'Legs', 'stab-cossack-control', 'Controlled Cossack Hip Mobility Squat', 'Kettlebell', 'lateralLunge', { deep: true },
    'adductors:93 quads-inner:84 quads-outer:64 glute-max:64 glute-med:64 hamstrings-inner:64 tibialis:56 calves-soleus:48',
    '3 × 6–8 / side', '90 s', 'control',
    { plane: 'Frontal-plane · End-range hip & ankle', demand: 'High · Deep lateral weight shift', tempo: '3-1-2 · Calm exhale at bottom' },
    'Shifting low across the frontal plane builds active stability through deep adductor, inner hamstring, and ankle ranges.',
    ['feet|Keep working heel flat while straight-leg toes point skyward.', 'chest|Hold torso upright with the bell counterbalanced at chest.', 'knees|Track the working knee smoothly out over toes.'],
    ['Collapsing onto the inside arch of the working foot.', 'Bouncing abruptly out of the bottom.']);

  M('stab', 'Legs', 'stab-slider-hamstring-control', 'Controlled Eccentric Slider Leg Curl', 'Sliders', 'slider', {},
    'hamstrings-inner:93 hamstrings-outer:92 glute-max:64 lower-back:48 calves-gastroc:48 upper-abs:48 lower-abs:48',
    '3 × 8–10', '90 s', 'control',
    { plane: 'Posterior knee · Hip-bridge lock', demand: 'Moderate · 4 s eccentric slide', tempo: '4-1-2 · Ribs locked down' },
    'Holding hips elevated while slowly extending the knees trains hamstring-glute co-contraction across the knee joint.',
    ['hips|Lock hips high before sliding feet slowly outward.', 'knees|Extend smoothly over 4 seconds without letting heels jerk.', 'core|Keep ribs down so hamstrings—not lower back—control the slide.'],
    ['Dropping the hips as soon as legs start straightening.', 'Rushing the eccentric slide.']);

  M('stab', 'Legs', 'stab-single-calf-balance', 'Single-Leg Tempo Calf Balance Raise', 'Step', 'calfRaise', { kind: 'single' },
    'calves-gastroc:93 calves-soleus:91 tibialis:76 glute-med:48 quads-inner:34',
    '3 × 10–12 / side', '60 s', 'control',
    { plane: 'Ankle inversion/eversion · Tripod foot', demand: 'Moderate · Unilateral balance', tempo: '3-2-3 · Steady nasal breath' },
    'Slow single-leg calf raises with top and bottom pauses train foot intrinsics and shin muscles to lock the ankle axis.',
    ['feet|Press straight through big-toe and second-toe mounds—no outer roll.', 'ankles|Pause 2 seconds at peak height and 2 seconds in full stretch.', 'hips|Keep standing hip tall and level.'],
    ['Rolling onto the pinky-toe edge at the top.', 'Bouncing quickly out of the bottom stretch.']);

  M('stab', 'Legs', 'stab-tibialis-balance-rock', 'Controlled Tibialis Heel-Balance Raise', 'Bodyweight', 'tibRaise', { kind: 'wall' },
    'tibialis:94 calves-soleus:56 calves-gastroc:48 quads-inner:40 quads-center:34',
    '3 × 12–15', '60 s', 'control',
    { plane: 'Ankle dorsiflexion · Foot-strike ctrl', demand: 'Low · Strict 3 s eccentric', tempo: '2-2-3 · Quiet knees' },
    'Slow toe lifts with a 2-second peak pause build eccentric dorsiflexion control for shin-splint and knee protection.',
    ['feet|Pull toes smoothly toward shins without curling toes under.', 'ankles|Pause 2 seconds at peak lift, then lower over 3 seconds.', 'knees|Keep knees softly straight and quiet.'],
    ['Letting the forefoot slap down quickly.', 'Flexing at the hips instead of moving purely at the ankles.']);

  M('stab', 'Legs', 'stab-reverse-nordic-control', 'Controlled Partial Reverse Nordic', 'Bodyweight', 'reverseNordic', {},
    'quads-center:94 quads-inner:84 quads-outer:78 hip-flexors:74 upper-abs:56 lower-abs:56 tibialis:48',
    '3 × 6–8', '90 s', 'control',
    { plane: 'Anti-extension · Long-length knee ctrl', demand: 'High · Rigid hip-to-knee plank', tempo: '4-1-2 · Brace before lean' },
    'Leaning back as one straight plank pairs intense stretched rectus femoris control with deep abdominal bracing.',
    ['hips|Squeeze glutes so hips stay completely straight—zero fold.', 'core|Keep ribs knitted down over pelvis throughout the lean.', 'knees|Lower smoothly only as far as you can return cleanly.'],
    ['Sitting hips backward toward the heels.', 'Hyperextending the lower back to fake range.']);

  M('stab', 'Legs', 'stab-seated-soleus-balance', 'Controlled Bent-Knee Soleus Pause', 'Dumbbells', 'dbCalf', {},
    'calves-soleus:94 tibialis:56 calves-gastroc:40',
    '3 × 12–15', '60 s', 'control',
    { plane: 'Deep ankle tracking · 90° knee', demand: 'Low · Strict bottom & top pauses', tempo: '3-2-3 · Centered big-toe mound' },
    'Bending the knee 90° places gastrocnemius on slack to refine deep soleus control and Achilles tracking.',
    ['ankles|Lower smoothly into full stretch and pause 2 seconds before rising.', 'feet|Keep pressure centered over the big-toe mound.', 'knees|Hold knees stacked vertically above ankles.'],
    ['Bouncing through the Achilles stretch.', 'Letting knees flare outward as heels lift.']);

  // --- Expanded full-chain, suspension, kettlebell & unilateral stabilization ---
  M('stab', 'Core', 'stab-half-turkish-getup', 'Kettlebell Half Turkish Get-Up', 'Kettlebell', 'stabMove', { kind: 'halfTgu' },
    'rotator-cuff:94 serratus:91 obliques:90 glute-max:84 upper-abs:82 front-delts:78 triceps-lateral:78 lower-abs:72 glute-med:68 forearms:66',
    '3 × 4–5 / side', '90 s', 'control',
    { plane: 'Multi-planar overhead · Shoulder-to-hip', demand: 'High · Floor-to-bridge vertical bell', tempo: 'Slow segmented · Eyes on bell' },
    'Rolling from supine onto the forearm, hand, and high hip bridge while keeping a bell strictly vertical integrates cuff, serratus, obliques, and glutes.',
    ['shoulders|Pack the loaded shoulder down into the socket and keep wrist straight.', 'hips|Drive evenly through the bent-leg heel to bridge hips cleanly.', 'head|Keep eyes locked on the kettlebell through every transition.'],
    ['Letting the loaded arm drift out of vertical alignment.', 'Collapsing into the supporting floor shoulder during the press-up.']);

  M('stab', 'Core', 'stab-windmill-kb', 'Kettlebell Overhead Windmill', 'Kettlebell', 'stabMove', { kind: 'kbWindmill' },
    'obliques:94 glute-med:90 rotator-cuff:89 hamstrings-outer:86 lower-back:84 serratus:82 glute-max:78 side-delts:70 hamstrings-inner:68',
    '3 × 5–6 / side', '90 s', 'control',
    { plane: 'Frontal + transverse hinge · Overhead', demand: 'High · Loaded hip-hinge rotation', tempo: '3-1-2 · Inhale hinge, exhale tall' },
    'Hinging laterally and posteriorly under a locked overhead bell challenges simultaneous rotator-cuff centration, oblique control, and hamstring-hip stability.',
    ['hips|Push the loaded-side hip far back diagonally—never bend purely sideways.', 'shoulders|Keep the overhead arm stacked vertically directly above your bottom shoulder.', 'head|Track the kettlebell with your gaze throughout the descent.'],
    ['Collapsing the lower back sideways instead of hinging at the hip.', 'Letting the overhead elbow bend as you descend.']);

  M('stab', 'Core', 'stab-pallof-overhead-raise', 'Overhead Anti-Extension Pallof Press', 'Cables', 'stabMove', { kind: 'pallofOver' },
    'upper-abs:92 lower-abs:90 obliques:90 serratus:86 lower-traps:78 rotator-cuff:70 glute-med:64',
    '3 × 8 / side', '75 s', 'control',
    { plane: 'Anti-rotation + Anti-extension · Overhead', demand: 'High · Rising vertical lever', tempo: '2-2-2 · Ribs knitted on raise' },
    'Raising an extended Pallof press overhead adds an intense anti-extension challenge to anti-rotation without letting ribs flare.',
    ['hands|Press straight out from sternum first, then sweep smoothly overhead.', 'core|Exhale and pull front ribs down hard as arms pass eye level.', 'hips|Squeeze glutes lightly so your pelvis stays neutral throughout.'],
    ['Hyperextending the lower back as arms lift overhead.', 'Allowing the cable to drift your hands sideways.']);

  M('stab', 'Core', 'stab-stir-the-pot', 'Stability Ball Stir-the-Pot', 'Stability ball', 'stabMove', { kind: 'stirPot' },
    'upper-abs:94 lower-abs:92 obliques:92 serratus:88 triceps-lateral:78 lats:72 front-delts:68 glute-max:60',
    '3 × 6–8 / dir', '75 s', 'control',
    { plane: 'Multi-directional plank · Labile surface', demand: 'High · Micro-circle forearm trace', tempo: 'Slow circles · Braced nasal breath' },
    'Tracing small forearm circles on a stability ball creates continuous 360° trunk perturbation while keeping spine compression low.',
    ['hips|Lock glutes and pelvis motionless like a statue while forearms circle.', 'shoulders|Push elbows gently into the ball so shoulder blades stay flush on ribs.', 'core|Keep circles compact and controlled—never let your lower back sag.'],
    ['Swinging the hips side-to-side to chase larger circles.', 'Dropping the chest down between the shoulder blades.']);

  M('stab', 'Legs', 'stab-offset-rack-split-squat', 'Contralateral KB Rack Split Squat', 'Kettlebell', 'stabMove', { kind: 'offsetSplit' },
    'quads-outer:91 quads-inner:90 glute-med:90 quads-center:82 glute-max:86 obliques:84 adductors:72 calves-soleus:56',
    '3 × 8 / side', '90 s', 'control',
    { plane: 'Single-leg knee + Anti-lateral trunk', demand: 'High · Offset front-rack load', tempo: '3-1-2 · Tall torso, quiet knee' },
    'Holding a single kettlebell in the opposite front rack forces glute medius and obliques to fight lateral tilt through a deep quad-dominant split squat.',
    ['core|Stay strictly vertical—resist leaning toward the loaded kettlebell.', 'knees|Track front knee smoothly over mid-foot with heel planted flat.', 'shoulders|Keep forearm vertical and wrist neutral in the rack position.'],
    ['Tipping sideways toward the racked weight.', 'Letting the front knee drift inward on ascent.']);

  M('stab', 'Push', 'stab-suspension-pushup', 'Suspension Push-Up Stability', 'Suspension', 'stabMove', { kind: 'suspPushup' },
    'mid-lower-chest:92 upper-chest:84 triceps-lateral:86 serratus:90 front-delts:80 rotator-cuff:80 upper-abs:78 lower-abs:72',
    '3 × 8–12', '90 s', 'control',
    { plane: 'Closed-chain shoulder · Unstable handles', demand: 'High · Free-swinging straps', tempo: '3-1-2 · Squeeze handles steady' },
    'Pressing from freely suspended straps skyrockets rotator-cuff, pectoralis, triceps, and core co-contraction to stop handles from drifting apart.',
    ['shoulders|Keep straps clear of forearms and press smoothly without flaring elbows.', 'core|Hold a rigid hollow plank from shoulders to ankles throughout.', 'hands|Stabilize handles tightly at the bottom—zero wobble on reversal.'],
    ['Letting the handles drift wildly apart at the bottom.', 'Sagging hips toward the floor as arms tire.']);

  M('stab', 'Push', 'stab-suspension-dip-support', 'Suspension Support Turnout Hold', 'Suspension', 'stabMove', { kind: 'suspDip' },
    'triceps-lateral:92 triceps-long:84 serratus:90 mid-lower-chest:82 rotator-cuff:84 upper-abs:72 forearms:74',
    '3 × 20–35 s', '90 s', 'static',
    { plane: 'Straight-arm lockout · External turnout', demand: 'High · Unstable vertical support', tempo: '20–35 s hold · Calm nasal breath' },
    'Holding straight-arm support on suspended handles with palms turned gently outward locks elbow extensors, scapular depressors, and rotator cuff.',
    ['elbows|Lock elbows completely straight and turn palms slightly forward.', 'shoulders|Push handles firmly down so shoulders stay far from ears.', 'core|Hold legs tight together in a subtle hollow line.'],
    ['Allowing elbows to bend slightly under fatigue.', 'Shrugging up into the shoulders as straps wobble.']);

  M('stab', 'Pull', 'stab-farmers-balance-march', 'Heavy Single-Leg Farmer’s March', 'Dumbbells', 'stabMove', { kind: 'farmersMarch' },
    'upper-traps:92 forearms:90 glute-med:90 hip-flexors:86 calves-soleus:84 calves-gastroc:80 obliques:80 forearm-extensors:78 lower-back:74',
    '3 × 8 / side', '90 s', 'control',
    { plane: 'Single-leg frontal · Loaded high-knee', demand: 'High · Bilateral heavy balance pause', tempo: '2 s top balance · Tall spine' },
    'Marching slowly with heavy dumbbells and pausing 2 seconds on one foot loads traps, grip, glute medius, calves, and hip flexors simultaneously.',
    ['hips|Squeeze the stance glute hard so the pelvis never drops sideways.', 'knees|Lift the free knee to hip height and hold 2 quiet seconds before switching.', 'shoulders|Keep shoulders stacked tall and pulled lightly back.'],
    ['Tipping sideways over the standing leg to hold balance.', 'Rushing steps instead of owning each 2-second single-leg pause.']);

  M('stab', 'Legs', 'stab-hamstring-walkout', 'Controlled Glute-Bridge Hamstring Walkout', 'Bodyweight', 'stabMove', { kind: 'hamWalkout' },
    'hamstrings-outer:93 hamstrings-inner:92 glute-max:86 lower-back:76 calves-gastroc:66 glute-med:74 upper-abs:64 lower-abs:64',
    '3 × 6–8', '90 s', 'control',
    { plane: 'Posterior knee · Incremental lever', demand: 'Moderate · Alternating heel steps', tempo: 'Slow tiny steps · Level pelvis' },
    'Walking heels out in small controlled steps from a high bridge progressively lengthens the hamstring lever while challenging pelvic anti-drop.',
    ['hips|Keep hips lifted and level as each heel steps slowly away.', 'feet|Dig heels firmly into the mat with toes pulled back toward shins.', 'core|Keep ribs tucked so hamstrings—not lower back—hold the bridge.'],
    ['Letting the hips drop closer to the floor on every outward step.', 'Taking huge rushed steps that break pelvic control.']);

  M('stab', 'Legs', 'stab-tiptoe-balance-reach', 'Single-Leg Tip-Toe Balance Reach', 'Bodyweight', 'stabMove', { kind: 'tiptoeReach' },
    'calves-gastroc:92 calves-soleus:91 tibialis:84 glute-med:84 quads-inner:62 hamstrings-outer:56',
    '3 × 6–8 / side', '60 s', 'control',
    { plane: 'Plantarflexed ankle · Multi-planar balance', demand: 'High · Heel-raised single-leg reach', tempo: '3-1-2 · Centered big-toe mound' },
    'Holding a steady single-leg heel raise while reaching the free leg forward and back builds dynamic ankle and foot-intrinsic stability.',
    ['ankles|Rise cleanly onto the ball of your foot and hold heel height unwavering.', 'feet|Keep pressure centered across big-toe and second-toe mounds.', 'hips|Keep pelvis level as the free leg glides smoothly forward and back.'],
    ['Letting the stance heel dip downward with each reach.', 'Rolling onto the outer edge of the foot.']);

  M('stab', 'Pull', 'stab-half-kneel-cable-curl', 'Half-Kneeling Single-Arm Cable Curl', 'Cables', 'stabMove', { kind: 'kneelCurl' },
    'biceps-short:92 biceps-long:90 brachialis:84 forearms:76 obliques:76 glute-med:72 upper-abs:64',
    '3 × 10 / side', '75 s', 'control',
    { plane: 'Anti-rotation + Anti-sway · Narrow base', demand: 'Moderate · Half-kneeling unilateral', tempo: '3-1-2 · Silent upper arm' },
    'Curling a single cable from a narrow half-kneeling stance eliminates lower-body swing while obliques and glute medius resist asymmetric pull.',
    ['hips|Squeeze down-knee glute and align knee, hip, and shoulder vertically.', 'elbows|Keep working elbow fixed beside your ribs without drifting forward.', 'core|Hold sternum squared straight ahead against the single-sided pull.'],
    ['Twisting the chest toward the cable stack under fatigue.', 'Leaning back to hoist the last reps.']);

  M('stab', 'Legs', 'stab-adductor-bridge-march', 'Adductor-Squeeze Glute Bridge March', 'Medicine ball', 'stabMove', { kind: 'adductorBridge' },
    'adductors:93 glute-max:89 glute-med:86 lower-abs:78 hamstrings-inner:78 hamstrings-outer:72 obliques:72',
    '3 × 8 / side', '60 s', 'control',
    { plane: 'Pelvic stabilization · Adductor co-drive', demand: 'Low-Mod · Ball squeeze + foot hover', tempo: '2-2-2 · Constant inward squeeze' },
    'Crushing a ball between the knees during an elevated bridge march co-activates adductors, pelvic floor, lower abs, and glutes together.',
    ['knees|Maintain steady inward pressure on the ball throughout the entire set.', 'hips|Lift one foot slightly off the mat without letting either hip drop.', 'core|Keep ribs down and drive through the grounded heel.'],
    ['Releasing ball pressure when lifting a foot.', 'Hyperextending the lower back instead of locking hips with glutes.']);

  M('stab', 'Core', 'stab-mcgill-curlup', 'McGill Curl-Up', 'Bodyweight', 'stabMove', { kind: 'mcgillCurl' },
    'upper-abs:94 lower-abs:88 obliques:78 neck:80 hip-flexors:48',
    '3 × 5 × 10 s', '60 s', 'static',
    { plane: 'Neutral-spine anterior · Lumbar-sparing', demand: 'Low · Zero lumbar flattening', tempo: '10 s braced hold · Nasal breath' },
    'Stuart McGill’s spine-sparing core drill stiffens the anterior abdominal wall while hands under the lumbar preserve neutral curvature.',
    ['lowerback|Slide both hands gently under your lower back so the natural arch never flattens.', 'head|Keep head and neck locked as one rigid block with your upper chest.', 'core|Brace abs 360°, hover shoulder blades 2 cm off the mat, and breathe steadily for 10 s.'],
    ['Flexing the chin forward into the chest.', 'Crushing the lumbar spine flat into the floor like a traditional crunch.']);

  M('stab', 'Push', 'stab-single-arm-cable-press', 'Standing Single-Arm Cable Chest Press', 'Cables', 'stabMove', { kind: 'cablePress1' },
    'upper-chest:92 mid-lower-chest:91 front-delts:86 obliques:88 serratus:84 triceps-lateral:76 upper-abs:74 glute-med:66',
    '3 × 8–10 / side', '75 s', 'control',
    { plane: 'Anti-rotation · Standing unilateral push', demand: 'Moderate · Split-stance cable torque', tempo: '3-1-2 · Exhale pressing forward' },
    'Pressing a single chest-height cable from a split stance recruits clavicular pecs and serratus while obliques lock torso rotation.',
    ['core|Keep sternum pointed dead straight ahead—zero trunk twist on press or return.', 'shoulders|Keep shoulder blade packed down and reach smoothly into protraction at finish.', 'feet|Press evenly through front and back feet to anchor your hips.'],
    ['Twisting the ribs forward to push heavier weight.', 'Letting the shoulder roll forward at the back of the rep.']);

  M('stab', 'Pull', 'stab-suspension-y-fly', 'Suspension Y-Fly Control', 'Suspension', 'stabMove', { kind: 'suspYFly' },
    'rear-delts:94 mid-traps:92 lower-traps:90 rotator-cuff:88 serratus:78 upper-abs:68 lower-back:64 side-delts:68',
    '3 × 8–10', '75 s', 'control',
    { plane: 'Posterior scapular · Overhead Y sweep', demand: 'High · Suspended straight-arm lever', tempo: '3-2-3 · Constant strap tension' },
    'Sweeping straight arms into a wide overhead Y against bodyweight suspension builds elite rear-delt, mid-trap, and lower-trap stability.',
    ['elbows|Keep arms long with a soft fixed bend—never turn it into a row.', 'shoulders|Pull blades down and back as you rise into a 120° Y and pause 2 s.', 'core|Hold a rigid plank line from heels to shoulders without sagging hips.'],
    ['Dropping hips backward to swing into the top.', 'Letting straps go slack at the top of the rep.']);

  M('stab', 'Core', 'stab-suspension-fallout', 'Suspension Anti-Extension Fallout', 'Suspension', 'stabMove', { kind: 'suspFallout' },
    'upper-abs:94 lower-abs:93 lats:88 triceps-long:84 serratus:88 obliques:82 front-delts:68',
    '3 × 8–10', '90 s', 'control',
    { plane: 'Anti-extension · Scalable overhead lever', demand: 'High · Unstable standing rollout', tempo: '3-1-2 · Glutes & ribs locked' },
    'Leaning forward into suspended straps and reaching arms overhead delivers a scalable standing rollout loading abs, lats, and long-head triceps.',
    ['hips|Tuck tailbone subtly under and squeeze glutes hard before leaning forward.', 'core|Keep ribs knitted down—stop reaching the instant your lower back wants to arch.', 'shoulders|Press steadily down through the handles to pull back cleanly.'],
    ['Letting hips sag into lumbar hyperextension at full reach.', 'Bending hips back instead of moving as one rigid plank.']);

  M('stab', 'Legs', 'stab-ball-hamstring-curl', 'Stability Ball Hamstring Curl', 'Stability ball', 'stabMove', { kind: 'ballHamCurl' },
    'hamstrings-outer:94 hamstrings-inner:93 glute-max:86 lower-back:74 lower-abs:76 glute-med:72 calves-gastroc:64',
    '3 × 10–12', '75 s', 'control',
    { plane: 'Posterior knee · Labile rolling bridge', demand: 'Moderate · High-hip anti-wobble', tempo: '3-1-2 · Hips climb as ball curls' },
    'Curling a rolling stability ball beneath an elevated bridge demands strict hamstring-glute co-contraction and medial-lateral pelvic stability.',
    ['hips|Drive hips higher as heels pull the ball in—never let pelvis droop.', 'feet|Keep ankles centered evenly on top of the ball so it tracks straight.', 'core|Brace abs and press arms quietly into the mat for balance.'],
    ['Letting the ball drift sideways or hips drop toward the floor.', 'Rushing the eccentric roll-out.']);

  M('stab', 'Push', 'stab-kb-halo-kneel', 'Half-Kneeling Kettlebell Halo', 'Kettlebell', 'stabMove', { kind: 'kbHalo' },
    'rotator-cuff:93 side-delts:88 rear-delts:84 front-delts:82 obliques:84 upper-abs:78 serratus:78 triceps-long:72 forearms:76',
    '3 × 6–8 / dir', '75 s', 'control',
    { plane: '360° shoulder girdle · Anti-extension', demand: 'Moderate · Narrow half-kneeling base', tempo: 'Slow 4 s circle · Head motionless' },
    'Orbiting an inverted kettlebell smoothly around a still head trains 360° rotator-cuff centration while half-kneeling locks down rib flare.',
    ['head|Keep head and neck completely still—move the bell around your crown.', 'core|Squeeze down-knee glute and knit ribs down as the bell passes behind your neck.', 'elbows|Keep elbows tight as the bell drops gently behind your upper back.'],
    ['Bobbing the head forward to dodge the kettlebell.', 'Arching the lower back every time the bell goes behind you.']);

  M('stab', 'Push', 'stab-single-arm-floor-press', 'Single-Arm Dumbbell Floor Press', 'Dumbbells', 'press', { impl: 'db', floor: true, one: true, w: 0.36 },
    'mid-lower-chest:92 triceps-lateral:86 obliques:86 front-delts:80 upper-abs:74 upper-chest:74 triceps-long:68',
    '3 × 8–10 / side', '75 s', 'control',
    { plane: 'Anti-rotation · Shoulder-safe unilateral', demand: 'Moderate · Dead-stop floor touch', tempo: '3-1-2 · Both shoulders flat' },
    'Floor support eliminates bottom shoulder shear while single-arm pressing demands strong oblique bracing to keep both shoulder blades pinned.',
    ['shoulders|Keep both shoulder blades glued flat to the floor throughout.', 'elbows|Touch back of upper arm softly to the mat at 45° and pause 1 second.', 'core|Brace abs hard so your opposite hip never peels off the mat.'],
    ['Bouncing the elbow hard off the floor.', 'Rolling torso toward the loaded dumbbell.']);

  M('stab', 'Pull', 'stab-sl-cable-row', 'Single-Leg Contralateral Cable Row', 'Cables', 'stabMove', { kind: 'slCableRow' },
    'lats:92 mid-traps:90 rear-delts:86 glute-med:90 obliques:88 lower-traps:78 calves-soleus:72 rotator-cuff:74 biceps-long:68',
    '3 × 8–10 / side', '75 s', 'control',
    { plane: 'Single-leg diagonal · Foot-to-lat sling', demand: 'High · Unilateral stance anti-rotation', tempo: '3-1-2 · Tall level pelvis' },
    'Standing on the opposite foot while rowing a single cable links ankle stability and glute medius directly across the obliques to the pulling lat.',
    ['feet|Root a solid tripod foot on the standing leg with a slight athletic knee bend.', 'hips|Keep both hip bones level and pointed straight toward the pulley.', 'shoulders|Retract cleanly to mid-ribs without twisting your torso open.'],
    ['Rotating shoulders or hips open to pull heavier weight.', 'Letting the standing knee collapse inward.']);

  // --- Endurance, Swimming, Running & Cycling stabilization (+8 -> 68) ---
  M('stab', 'Legs', 'stab-runner-hip-hike', 'Single-Leg Runner Hip Hike', 'Step', 'stabMove', { kind: 'hipHike' },
    'glute-med:95 obliques:82 adductors:74 glute-max:72 quads-outer:64 calves-soleus:62',
    '3 × 12–15 / side', '60 s', 'control',
    { plane: 'Frontal pelvic control · Stance phase', demand: 'Moderate · Step-edge drop & level', tempo: '2-2-2 · Zero knee bend' },
    'Dropping and re-leveling the free hip off a step edge directly trains the glute medius reflex that prevents Trendelenburg hip drop while running.',
    ['knees|Keep the standing leg straight (softly unlocked) so motion happens solely at the hip.', 'hips|Lower the free hip smoothly 4–5 cm, then hike it slightly above level and pause 2 s.', 'core|Keep shoulders completely level—never lean your torso sideways to fake hip lift.'],
    ['Leaning your trunk away from the free leg to hike the hip.', 'Bending the standing knee instead of isolating lateral hip control.']);

  M('stab', 'Core', 'stab-banded-runner-march', 'Banded Single-Leg Runner Drive', 'Band', 'stabMove', { kind: 'runnerMarch' },
    'hip-flexors:94 glute-med:90 lower-abs:84 quads-center:82 calves-soleus:76 tibialis:74 obliques:72 glute-max:68',
    '3 × 10 / side', '60 s', 'control',
    { plane: 'Single-leg stance · Hip-flexor drive', demand: 'Moderate · Banded mid-foot tension', tempo: '2-2-2 · Tall running stack' },
    'Looping a mini-band around both feet builds strong hip-flexor swing drive while challenging stance glute medius and ankle alignment.',
    ['feet|Keep the stance tripod rooted and pull the driving foot’s toes up into dorsiflexion.', 'hips|Lock the stance glute tall so your pelvis stays level as the opposite knee rises to 90°.', 'core|Pause 2 quiet seconds at the top without leaning backward.'],
    ['Leaning shoulders backward to hoist the knee higher.', 'Letting the stance hip kick out sideways.']);

  M('stab', 'Core', 'stab-swimmer-flutter-plank', 'Streamline Flutter-Kick Hollow', 'Bodyweight', 'stabMove', { kind: 'streamlineKick' },
    'lower-abs:94 upper-abs:90 hip-flexors:88 quads-center:82 serratus:78 obliques:72 lats:64',
    '3 × 20–30 s', '75 s', 'control',
    { plane: 'Anti-extension · Overhead streamline', demand: 'High · Long-lever supine kick', tempo: 'Crisp tight kicks · Flat lumbar' },
    'Holding locked overhead streamline arms while executing small tight flutter kicks trains core-to-kick power transfer without lumbar arch.',
    ['lowerback|Glue your lower back firmly into the mat—zero gap beneath the waist.', 'hands|Stack hands overhead with biceps framing ears and ribs knitted down.', 'feet|Kick smoothly from the hips with long legs and small crisp amplitude.'],
    ['Arching the lower back off the mat as legs fatigue.', 'Bending the knees heavily like cycling instead of kicking from the hips.']);

  M('stab', 'Pull', 'stab-prone-swimmer-stroke', 'Prone Dryland Freestyle Pull', 'Stability ball', 'stabMove', { kind: 'ballSwimPull' },
    'lats:92 rear-delts:90 lower-traps:90 mid-traps:88 rotator-cuff:88 lower-back:84 glute-max:72 obliques:70',
    '3 × 8 / side', '75 s', 'control',
    { plane: 'Anti-rotation · Alternating swim stroke', demand: 'High · Prone stability-ball fulcrum', tempo: 'Slow 3 s stroke · Quiet hips' },
    'Simulating alternating freestyle catch and high-elbow recovery while balanced on a Swiss ball links posterior-chain stability directly to stroke mechanics.',
    ['core|Squeeze glutes and brace abs so hips stay rock-steady atop the ball.', 'shoulders|Sweep one arm back through a strong lat finish while the other glides cleanly forward.', 'head|Keep gaze down at the mat with neck long and neutral.'],
    ['Rolling the torso wildly side-to-side off the ball.', 'Craning the head upward and compressing the neck.']);

  M('stab', 'Core', 'stab-ball-plank-saw', 'Stability-Ball Forearm Rollout', 'Stability ball', 'stabMove', { kind: 'ballSaw' },
    'upper-abs:94 lower-abs:93 serratus:90 lats:82 triceps-long:80 obliques:78 front-delts:70',
    '3 × 8–10', '75 s', 'control',
    { plane: 'Anti-extension · Aero-bar shoulder glide', demand: 'High · Rolling forearm support', tempo: '3-1-2 · Ribs & glutes locked' },
    'Gliding forearms forward and back on a stability ball builds deep anti-extension core stiffness and aero-bar scapular endurance for cyclists and triathletes.',
    ['hips|Tuck tailbone subtly under and squeeze glutes before gliding elbows forward.', 'shoulders|Push forearms firmly into the ball so shoulder blades stay protracted and solid.', 'core|Stop rolling out the instant your lower back wants to sag, then pull back smoothly.'],
    ['Dropping the hips into lumbar hyperextension as arms reach forward.', 'Bending hips backward instead of moving as one rigid board.']);

  M('stab', 'Core', 'stab-kb-rack-march', 'Front-Rack Kettlebell March', 'Kettlebell', 'stabMove', { kind: 'rackMarch' },
    'obliques:94 glute-med:92 hip-flexors:88 upper-traps:84 upper-abs:84 mid-traps:78 biceps-short:74 forearms:76 lower-abs:76',
    '3 × 8 / side', '75 s', 'control',
    { plane: 'Anti-lateral flexion · Offset front rack', demand: 'High · Unilateral loaded high-knee', tempo: '2 s top balance · Zero lean' },
    'Marching slowly with one kettlebell held in front rack forces obliques, glute medius, upper traps, and hip flexors to stabilize each single-leg stride.',
    ['shoulders|Keep both shoulders dead level with the racked forearm vertical and wrist straight.', 'hips|Drive each knee cleanly to hip height and hold 2 quiet seconds without leaning away.', 'core|Keep ribs stacked directly over pelvis and breathe smoothly behind the brace.'],
    ['Tipping sideways away from the racked kettlebell.', 'Letting the elbow flare outward or lower back hyperextend.']);

  M('stab', 'Push', 'stab-band-serratus-wall-walk', 'Banded Wall Serratus Slide', 'Band', 'stabMove', { kind: 'bandWallWalk' },
    'serratus:95 rotator-cuff:93 lower-traps:90 front-delts:76 mid-traps:72 forearm-extensors:72 side-delts:68',
    '3 × 10–12', '60 s', 'control',
    { plane: 'Scapular upward rotation · Constant ER', demand: 'Moderate · Banded overhead wall track', tempo: '3-1-3 · Push forearms outward' },
    'Adding a light mini-band around the wrists pairs constant rotator-cuff external rotation with serratus upward rotation to shield swimmers’ shoulders.',
    ['wrists|Press hands gently outward against the band keeping wrists stacked directly over elbows.', 'shoulders|Glide forearms smoothly up the wall without shrugging upper traps.', 'core|Keep ribs tucked down—zero lower-back arch at overhead height.'],
    ['Letting elbows flare wider than wrists so external rotation disappears.', 'Arching the lower back to fake overhead reach.']);

  M('stab', 'Core', 'stab-quadruped-neck-nod', 'Quadruped Cervical Retraction Control', 'Bodyweight', 'stabMove', { kind: 'quadNeckNod' },
    'neck:95 upper-traps:78 lower-traps:74 serratus:74 mid-traps:68 upper-abs:60',
    '3 × 10–12', '60 s', 'control',
    { plane: 'Cervical anti-gravity · Aero posture', demand: 'Low · Deep neck extensor precision', tempo: '3-2-3 · Long back of neck' },
    'Controlling gentle chin-tucked cervical nods against gravity builds deep neck-extensor endurance directly fighting aero-bar cycling and swimming fatigue.',
    ['head|Retract the back of your skull gently toward the ceiling with chin subtly tucked.', 'shoulders|Press hands actively into the mat so shoulders stay wide and away from ears.', 'upperback|Move smoothly from the upper cervical spine without shrugging or dumping lumbar spine.'],
    ['Jutting the chin straight forward into upper-neck compression.', 'Sagging between the shoulder blades while nodding.']);

  // =========================================================================
  // ISOMETRICS (60 exercises — static joint-angle tension & tendon loading)
  // =========================================================================

  // --- Chest, shoulders, traps & cuff isometrics ---
  M('iso', 'Push', 'iso-incline-press-hold', '30° Incline Mid-Range Iso Hold', 'Dumbbells', 'isoHold', { base: 'press', baseArgs: { th: 30, impl: 'db', w: 0.34, touch: [1.38, 0.10] }, at: 0.82 },
    'upper-chest:94 front-delts:74 mid-lower-chest:56 triceps-lateral:48 serratus:40 triceps-long:40',
    '4 × 25–40 s', '2 min', 'static',
    { angle: '30° incline · Stretched pec', hold: '4 × 30 s · 75–85% yielding', tissue: 'Clavicular pec & anterior tendon' },
    'Holding dumbbells just off the upper chest at 30° delivers high lengthened tension with zero elastic bounce.',
    ['shoulders|Pin shoulder blades back and down into the bench.', 'elbows|Hold elbows just below bench height at ~45° from ribs.', 'core|Breathe steadily through braced ribs during the hold.'],
    ['Letting dumbbells slowly sink onto the chest.', 'Holding breath until lightheaded.']);

  M('iso', 'Push', 'iso-pushup-bottom-hold', '90° Push-Up Mid-Range Iso Hold', 'Bodyweight', 'isoHold', { base: 'pushup', baseArgs: {}, at: 0.78 },
    'mid-lower-chest:93 triceps-lateral:86 serratus:86 front-delts:78 upper-chest:74 upper-abs:56 triceps-long:48 lower-abs:48',
    '4 × 30–45 s', '90 s', 'static',
    { angle: '90° elbow · Mid-range hover', hold: '4 × 30–45 s · 75% yielding', tissue: 'Pectoralis & triceps tendon' },
    'Hovering 5 cm above the floor packs sustained mechanical tension into chest, triceps, and serratus without joint shear.',
    ['chest|Hover chest a fist above the floor with zero sag.', 'elbows|Lock elbows at 45° and press hands subtly inward.', 'core|Hold glutes and abs rigid from head to heels.'],
    ['Dropping hips toward the floor as fatigue builds.', 'Shrugging shoulders toward ears.']);

  M('iso', 'Push', 'iso-pec-fly-stretch-hold', 'Seated Cable Fly Stretched Iso Hold', 'Cables', 'isoHold', { base: 'arc', baseArgs: { body: 'upright', th: 76, s: [1, -0.32, -0.20], e: [0.10, -0.42, 1], axis: [[0, 1, 0]], flex: [30, 16], load: 'cable', pulley: [1.1, 1.0, -0.42] }, at: 0.25 },
    'mid-lower-chest:94 upper-chest:84 front-delts:48 serratus:40 biceps-short:40',
    '4 × 30–40 s', '90 s', 'static',
    { angle: 'Open fly · Long-length stretch', hold: '4 × 30–40 s · 75% yielding', tissue: 'Sternal pec & distal pec tendon' },
    'Resisting constant cable pull in the stretched fly position recruits high-threshold fibers at long sarcomere lengths.',
    ['chest|Keep sternum tall and shoulder blades anchored on the pad.', 'elbows|Hold a slight, fixed elbow bend—do not let arms straighten.', 'hands|Resist cables smoothly without rolling shoulders forward.'],
    ['Letting arms drift painfully past shoulder plane.', 'Turning the hold into a bent-elbow press.']);

  M('iso', 'Push', 'iso-ohp-mid-hold', '90° Seated Overhead Press Iso Hold', 'Dumbbells', 'isoHold', { base: 'press', baseArgs: { th: 80, impl: 'db', w: 0.33, touch: [1.50, 0.05], start: 1 }, at: 0.32 },
    'front-delts:94 side-delts:84 triceps-lateral:64 triceps-long:56 serratus:56 upper-chest:56 upper-traps:48 rotator-cuff:48',
    '4 × 25–35 s', '2 min', 'static',
    { angle: '90° shoulder · Sticking point', hold: '4 × 25–35 s · 80% yielding', tissue: 'Anterior deltoid & cuff tendon' },
    'Holding dumbbells at forehead level sits right on the overhead sticking point where shoulder torque peaks.',
    ['elbows|Hold elbows slightly forward of your torso in the scapular plane.', 'wrists|Stack wrists directly above elbows.', 'core|Press lower back gently into pad—zero rib flare.'],
    ['Flaring elbows straight out to the sides.', 'Slowly sinking weights down onto your shoulders.']);

  M('iso', 'Push', 'iso-lateral-raise-hold', '85° Scapular-Plane Lateral Iso Hold', 'Cables', 'isoHold', { base: 'arc', baseArgs: { s: [0.02, -0.96, 0.27], e: [0.98, 0.06, 0.2], axis: [[0, 0, 1], [-0.12, 0.35, 1]], gird1: { el: 4 }, load: 'cable', one: true, pulley: [-0.9, 0.42, 0.34] }, at: 0.88 },
    'side-delts:95 upper-traps:68 rotator-cuff:64 front-delts:48 rear-delts:48 serratus:40',
    '4 × 25–40 s / side', '90 s', 'static',
    { angle: '85° abduction · Scapular plane', hold: '4 × 30 s / side · 75% yielding', tissue: 'Lateral delt & supraspinatus tendon' },
    'Holding just below horizontal against a cable places maximum lever arm squarely on the lateral deltoid and supraspinatus.',
    ['shoulders|Keep shoulder blade depressed—reach long out to the side.', 'elbows|Hold arm 30° forward of your torso with a soft elbow.', 'core|Stay upright without leaning away from the stack.'],
    ['Hiking the shoulder up toward the ear.', 'Letting arm height drop steadily during the hold.']);

  M('iso', 'Push', 'iso-cuff-er-hold', 'Cable External Rotation Tendon Iso Hold', 'Cables', 'isoHold', { base: 'cuff', baseArgs: { dir: 'ext' }, at: 0.52 },
    'rotator-cuff:95 rear-delts:64 mid-traps:48 lower-traps:48 forearm-extensors:40',
    '4 × 30–45 s / side', '90 s', 'static',
    { angle: '0° shoulder · 90° elbow', hold: '4 × 35–45 s · 70% yielding', tissue: 'Infraspinatus & posterior cuff tendon' },
    'Sustained 30–45 s external rotation holds stimulate posterior cuff remodeling and calm irritated shoulder tendons.',
    ['elbows|Pin elbow gently to your ribs at a clean 90° bend.', 'shoulders|Draw shoulder blade back and down before loading.', 'wrists|Hold neutral wrist and steady tension without tremor.'],
    ['Pulling the elbow away from the ribcage.', 'Rotating the whole ribcage outward.']);

  M('iso', 'Push', 'iso-cuff-ir-hold', 'Subscapularis Internal Rotation Iso Hold', 'Cables', 'isoHold', { base: 'cuff', baseArgs: { dir: 'int' }, at: 0.50 },
    'rotator-cuff:93 mid-lower-chest:48 forearms:40 lats:40',
    '4 × 30–40 s / side', '90 s', 'static',
    { angle: 'Neutral IR · 90° elbow', hold: '4 × 35 s / side · 70% yielding', tissue: 'Subscapularis anterior cuff tendon' },
    'Isometric internal rotation with elbow pinned targets the anterior rotator cuff without letting the pecs roll the shoulder.',
    ['elbows|Hold elbow quietly at your side bent to 90°.', 'shoulders|Keep shoulder pulled back—do not slump forward.', 'hands|Hold steady inward pull directly in front of your navel.'],
    ['Rounding the shoulder forward into slump.', 'Twisting the torso toward the cable.']);

  M('iso', 'Push', 'iso-serratus-protract-hold', 'Push-Up Plus Protraction Iso Hold', 'Bodyweight', 'isoHold', { base: 'pushupPlus', baseArgs: {}, at: 0.95 },
    'serratus:95 upper-abs:56 front-delts:56 mid-lower-chest:56 rotator-cuff:56 lower-abs:48 triceps-lateral:48 upper-chest:48',
    '4 × 30–45 s', '75 s', 'static',
    { angle: 'Full protraction · Straight arms', hold: '4 × 35 s · 75% yielding', tissue: 'Serratus anterior & scapular lock' },
    'Holding peak scapular protraction builds endurance against winging and stabilizes the shoulder under heavy pressing.',
    ['shoulders|Push the floor away firmly until upper back subtly rounds tall.', 'elbows|Keep arms long and locked straight.', 'core|Tuck pelvis gently and breathe calmly.'],
    ['Letting shoulder blades pinch together under fatigue.', 'Sagging at the lower back.']);

  M('iso', 'Push', 'iso-dip-mid-hold', '90° Dip Triceps & Chest Iso Hold', 'Dip bars', 'isoHold', { base: 'dip', baseArgs: { lean: [8, 16], belt: false }, at: 0.72 },
    'triceps-lateral:94 mid-lower-chest:85 triceps-long:84 front-delts:56 serratus:56 forearms:48',
    '4 × 20–35 s', '2 min', 'static',
    { angle: '90° elbow · Deep mid-range', hold: '4 × 25–30 s · 80% yielding', tissue: 'Distal triceps tendon & lower pec' },
    'Holding parallel bars at 90° flexion packs high bodyweight mechanical tension onto the triceps tendon and lower chest.',
    ['shoulders|Drive shoulders firmly down away from your ears.', 'elbows|Hold upper arms parallel to the floor with elbows tucked.', 'core|Keep legs still and torso braced.'],
    ['Shrugging down into the shoulder capsules.', 'Sinking past comfortable shoulder depth.']);

  M('iso', 'Push', 'iso-overhead-triceps-hold', 'Overhead Long-Head Triceps Iso Hold', 'Cables', 'isoHold', { base: 'triceps', baseArgs: { load: 'rope', roll: 90, pulley: [0, 1.0, -0.85], body: 'split', lean: 24, u: [[0.05, 0.92, 0.42], [0.05, 0.92, 0.5]], flex: [118, 8] }, at: 0.25 },
    'triceps-long:95 triceps-lateral:78 serratus:40 upper-abs:40 forearms:34',
    '4 × 25–40 s', '90 s', 'static',
    { angle: '100° overhead · Long-length stretch', hold: '4 × 30 s · 75% yielding', tissue: 'Triceps long head & distal tendon' },
    'Holding overhead cable tension near 100° flexion stretches and loads the biarticular triceps long head far more than lockout.',
    ['elbows|Keep elbows high and pointing forward without flaring wide.', 'core|Brace abs tight so your lower back stays neutral.', 'hands|Hold steady tension without letting elbows drift back.'],
    ['Flaring ribs forward to counterbalance the cable.', 'Holding near straight-arm lockout where torque drops.']);

  // --- Pull, back, traps, arms & neck isometrics ---
  M('iso', 'Pull', 'iso-flexed-arm-hang', '90° Flexed-Arm Pull-Up Iso Hold', 'Pull-up bar', 'isoHold', { base: 'pullup', baseArgs: { grip: 'sup', w: 0.24 }, at: 0.72 },
    'lats:94 biceps-short:93 forearms:88 biceps-long:87 brachialis:86 mid-traps:56 lower-traps:56 forearm-extensors:56 upper-abs:48',
    '4 × 20–40 s', '2 min', 'static',
    { angle: '90° elbow · Peak leverage', hold: '4 × 25–35 s · 85% yielding', tissue: 'Lat, biceps & finger-flexor tendons' },
    'Suspending full bodyweight at 90° elbow flexion creates high sustained tension across lats, biceps, and grip flexors.',
    ['shoulders|Keep shoulder blades pulled down and back—chest proud.', 'elbows|Hold elbows near 90° and drive them gently inward.', 'core|Keep body hollow and completely motionless.'],
    ['Craning the chin forward while shoulders round up.', 'Hanging passively from straight elbows.']);

  M('iso', 'Pull', 'iso-lat-pulldown-hold', 'Straight-Arm Lat Pulldown Iso Hold', 'Cables', 'isoHold', { base: 'arc', baseArgs: { s: [0.06, 0.42, 0.9], e: [0.07, -1, 0.25], axis: [[0, 1, 0], [0, 0, 1]], flex: [12, 10], bendTo: -1, load: 'rope', pulley: [0, 2.02, 1.05], lean: 22 }, at: 0.52 },
    'lats:95 triceps-long:70 lower-traps:56 rear-delts:48 upper-abs:48 lower-back:40',
    '4 × 30–40 s', '90 s', 'static',
    { angle: '45° shoulder ext · Straight arms', hold: '4 × 35 s · 75% yielding', tissue: 'Latissimus dorsi & humeral insertion' },
    'Holding a straight-arm cable perpendicular to your arms removes biceps fatigue to pour pure static tension into the lats.',
    ['elbows|Hold a soft fixed bend—never bend and straighten.', 'shoulders|Depress shoulder blades and squeeze armpits toward hips.', 'core|Keep torso hinged steadily without swaying.'],
    ['Bending elbows into a triceps pushdown.', 'Rounding the upper back forward.']);

  M('iso', 'Pull', 'iso-mid-trap-row-hold', 'Chest-Supported Wide Row Peak Hold', 'Dumbbells', 'isoHold', { base: 'proneRow', baseArgs: { th: 38, wide: true }, at: 0.92 },
    'mid-traps:95 rear-delts:92 lower-traps:86 rotator-cuff:64 lats:56 forearms:56 brachialis:48 biceps-short:48',
    '4 × 25–35 s', '90 s', 'static',
    { angle: 'Peak retraction · 65° elbows', hold: '4 × 30 s · 75–80% yielding', tissue: 'Mid-traps, rhomboids & rear delts' },
    'Chest support eliminates lower-back fatigue so mid-traps and rear delts sustain peak isometric retraction cleanly.',
    ['chest|Keep sternum glued quietly against the incline pad.', 'shoulders|Squeeze shoulder blades together and down—never shrug.', 'elbows|Hold elbows wide at 60–75° aligned with upper back.'],
    ['Peeling your chest off the bench to gain height.', 'Letting elbows sink steadily during the hold.']);

  M('iso', 'Pull', 'iso-prone-y-hold', 'Prone Incline Lower-Trap Y-Hold', 'Dumbbells', 'isoHold', { base: 'arc', baseArgs: { body: 'prone', th: 40, s: [0.05, -0.62, 0.78], e: [0.5, 0.86, 0.18], axis: [[0, 0.78, 0.62], [-0.8, 0.5, 0]], flex: [4, 6], knob: 0.045, w0: 0.055, gird1: { pro: -6 } }, at: 0.92 },
    'lower-traps:95 mid-traps:76 rear-delts:76 rotator-cuff:76 neck:48 upper-traps:40 lower-back:40',
    '4 × 25–35 s', '75 s', 'static',
    { angle: '120° overhead Y · Shortened', hold: '4 × 30 s · 70–75% yielding', tissue: 'Lower trapezius & posterior cuff' },
    'Holding light dumbbells in a 120° Y aligns static gravity straight along ascending lower-trap fibers.',
    ['hands|Point thumbs toward the ceiling in a crisp 120° Y.', 'shoulders|Draw shoulder blades down your ribs away from ears.', 'head|Keep neck neutral looking down at the floor.'],
    ['Shrugging upper traps to hold arms up.', 'Craning the chin forward.']);

  M('iso', 'Pull', 'iso-reverse-fly-hold', 'Reverse Pec-Deck Rear-Delt Iso Hold', 'Machine', 'isoHold', { base: 'pecDeck', baseArgs: { reverse: true }, at: 0.85 },
    'rear-delts:95 mid-traps:84 lower-traps:70 rotator-cuff:64 side-delts:40',
    '4 × 25–40 s', '90 s', 'static',
    { angle: 'Horizontal abduction · Mid-short', hold: '4 × 30 s · 75% yielding', tissue: 'Posterior deltoid & cuff tendon' },
    'Constant machine cam resistance holds peak static tension squarely on the posterior delts without scapular collapse.',
    ['chest|Rest chest softly against the front pad.', 'shoulders|Reach long out to the sides rather than aggressively pinching traps.', 'elbows|Hold a slight fixed elbow bend throughout.'],
    ['Pinching shoulder blades hard so mid-traps take over.', 'Shrugging shoulders upward.']);

  M('iso', 'Pull', 'iso-imtp-shrug-hold', 'Isometric Mid-Thigh Pull (IMTP)', 'Barbell', 'isoHold', { base: 'deadlift', baseArgs: { kind: 'rack' }, at: 0.42 },
    'upper-traps:95 forearms:93 lower-back:92 glute-max:80 forearm-extensors:76 lats:70 hamstrings-outer:64 quads-outer:64 mid-traps:64 hamstrings-inner:64 quads-inner:56 neck:56',
    '4 × 6–8 s (max)', '3 min', 'static',
    { angle: '135° knee/hip · Mid-thigh', hold: '4 × 6–8 s · Max overcoming', tissue: 'Full posterior chain & trap-grip' },
    'Pulling maximally upward against immovable rack pins recruits near-maximal motor units safely with zero joint shear.',
    ['feet|Drive feet straight down through the floor like a leg press.', 'shoulders|Pack lats and ramp tension smoothly to peak force.', 'lowerback|Lock a rigidly neutral spine before initiating the pull.'],
    ['Jerking the bar violently instead of ramping smoothly.', 'Rounding the lower back under maximal drive.']);

  M('iso', 'Pull', 'iso-sorensen-back-hold', 'Biering-Sørensen 45° Back Iso Hold', 'Roman chair', 'isoHold', { base: 'backExtension', baseArgs: { plate: true }, at: 0.92 },
    'lower-back:95 hamstrings-outer:76 hamstrings-inner:74 glute-max:64 mid-traps:48 lower-traps:48 neck:48',
    '4 × 30–60 s', '2 min', 'static',
    { angle: '0° neutral spine · Horizontal', hold: '4 × 45 s · 70% yielding', tissue: 'Erector spinae & thoracolumbar fascia' },
    'Holding the torso dead straight builds clinically validated lumbar endurance and spinal stiffness without disc flexion.',
    ['lowerback|Hold a crisp straight line—stop at neutral, never hyperextend.', 'hips|Squeeze glutes and hamstrings to lock the pelvis.', 'head|Keep chin gently tucked in line with your spine.'],
    ['Cranking backward into painful lumbar hyperextension.', 'Slumping gradually below neutral under fatigue.']);

  M('iso', 'Pull', 'iso-biceps-90-hold', '90° Incline Biceps Long-Head Iso Hold', 'Dumbbells', 'isoHold', { base: 'curl', baseArgs: { load: 'db', body: 'upright', th: 52, u: [[0.26, -1, -0.02], [0.24, -1, 0.04]], flex: [8, 128], roll: 0, inward: -12 }, at: 0.52 },
    'biceps-long:95 biceps-short:80 brachialis:64 forearms:56 forearm-extensors:40',
    '4 × 25–40 s', '90 s', 'static',
    { angle: '90° elbow · Extended shoulder', hold: '4 × 30 s · 75–80% yielding', tissue: 'Biceps long head & distal tendon' },
    'Shoulder extension stretches the proximal biceps long head while horizontal forearms deliver peak elbow torque.',
    ['elbows|Let upper arms hang quietly behind your torso.', 'wrists|Hold forearms strictly horizontal with palms turned up.', 'shoulders|Keep shoulders glued back against the incline pad.'],
    ['Drifting elbows forward to shorten the lever.', 'Curling wrists sharply upward.']);

  M('iso', 'Pull', 'iso-preacher-short-hold', 'Preacher Mid-Range Short-Head Iso Hold', 'EZ-bar', 'isoHold', { base: 'preacherCurl', baseArgs: { load: 'ez' }, at: 0.45 },
    'biceps-short:95 biceps-long:78 brachialis:78 forearms:56',
    '4 × 25–35 s', '90 s', 'static',
    { angle: '75° elbow · Braced humerus', hold: '4 × 30 s · 75–80% yielding', tissue: 'Biceps short head & distal tendon' },
    'Bracing upper arms on the preacher pad removes momentum to load the inner short head at peak elbow torque.',
    ['elbows|Press backs of upper arms steadily into the pad.', 'wrists|Keep wrists straight—never flex inward.', 'shoulders|Stay seated firmly without pulling torso back.'],
    ['Shrugging shoulders up off the pad.', 'Sinking passively into locked bottom extension.']);

  M('iso', 'Pull', 'iso-hammer-90-hold', '90° Hammer Grip Brachialis Iso Hold', 'Dumbbells', 'isoHold', { base: 'curl', baseArgs: { load: 'db', roll: 90, u: [[0.21, -1, 0], [0.10, -1, 0.08]] }, at: 0.54 },
    'brachialis:95 forearm-extensors:88 forearms:86 biceps-long:64 biceps-short:56',
    '4 × 30–45 s', '90 s', 'static',
    { angle: '90° neutral elbow · Horizontal', hold: '4 × 35 s · 75% yielding', tissue: 'Brachialis & brachioradialis tendon' },
    'Holding dumbbells thumbs-up at exactly 90° places continuous maximum gravitational torque on deep elbow flexors.',
    ['elbows|Pin elbows motionless at your sides at a clean 90°.', 'wrists|Keep wrists dead straight with thumbs pointing up.', 'core|Stand tall without leaning backward.'],
    ['Letting hands slowly dip below horizontal.', 'Tilting the torso back to shorten the lever.']);

  M('iso', 'Pull', 'iso-dead-hang-grip', 'Active Dead Hang Grip Iso Hold', 'Pull-up bar', 'isoHold', { base: 'deadHang', baseArgs: {}, at: 0.60 },
    'forearms:96 forearm-extensors:64 lats:56 lower-traps:56 brachialis:56 upper-traps:40',
    '4 × 30–60 s', '2 min', 'static',
    { angle: '180° overhead · Active hang', hold: '4 × 45 s · Bodyweight yielding', tissue: 'Finger-flexor tendons & shoulder capsule' },
    'Supporting full bodyweight builds dense isometric grip endurance and finger-flexor tendon resilience.',
    ['hands|Wrap thumbs cleanly and squeeze evenly across all fingers.', 'shoulders|Keep light active depression—not collapsed into ears.', 'core|Keep legs quiet and breathe steadily.'],
    ['Letting grip slip abruptly onto fingertips.', 'Swinging on the bar.']);

  M('iso', 'Pull', 'iso-reverse-wrist-hold', 'Pronated Wrist Extensor Iso Hold', 'Dumbbells', 'isoHold', { base: 'wristCurl', baseArgs: { palm: 'down', load: 'db' }, at: 0.72 },
    'forearm-extensors:95 forearms:56 brachialis:40',
    '4 × 30–45 s', '60 s', 'static',
    { angle: '15° wrist extension · Supported', hold: '4 × 35–45 s · 70% yielding', tissue: 'Lateral epicondyle extensor tendon' },
    'Evidence-backed tennis-elbow isometric loading the wrist extensor tendon statically to calm pain and build stiffness.',
    ['elbows|Rest forearm completely supported along the bench.', 'wrists|Hold knuckles lifted ~15° above horizontal without tremor.', 'hands|Maintain a firm, steady fist on the handle.'],
    ['Dropping into wrist flexion under too much load.', 'Lifting the elbow off the bench.']);

  M('iso', 'Pull', 'iso-neck-extension-hold', 'Isometric Cervical Extension Hold', 'Neck harness', 'isoHold', { base: 'neckHarness', baseArgs: {}, at: 0.55 },
    'neck:95 upper-traps:78 mid-traps:40 lower-back:34',
    '4 × 25–40 s', '90 s', 'static',
    { angle: '0° neutral cervical · Static', hold: '4 × 30 s · 70% yielding', tissue: 'Deep cervical extensors & spine' },
    'Holding neutral cervical posture statically builds deep neck stiffness and endurance without repetitive disc shear.',
    ['head|Keep head strictly neutral—eyes level, chin gently tucked.', 'shoulders|Keep shoulder blades depressed and upper back braced.', 'core|Breathe smoothly through your nose during the hold.'],
    ['Letting the head drop forward into flexion.', 'Hyperextending the chin upward.']);

  M('iso', 'Pull', 'iso-neck-flexion-hold', 'Supine Anterior Neck Iso Hold', 'Bodyweight', 'isoHold', { base: 'neck', baseArgs: { dir: 'flex' }, at: 0.45 },
    'neck:93 upper-traps:34 upper-abs:34',
    '4 × 25–40 s', '75 s', 'static',
    { angle: 'Neutral supine hover · 0°', hold: '4 × 30 s · 70% yielding', tissue: 'SCM & deep cervical flexors' },
    'Holding the head cleanly hovered in neutral alignment strengthens anterior neck flexors without repetitive flexion.',
    ['head|Tuck chin gently and hover head just above the bench plane.', 'shoulders|Keep shoulders flat and relaxed on the pad.', 'core|Breathe calmly—avoid clenching your jaw.'],
    ['Curling chin violently into your chest.', 'Dropping the head backward below horizontal.']);

  // --- Core isometrics ---
  M('iso', 'Core', 'iso-rkc-plank', 'Long-Lever RKC Tension Plank', 'Bodyweight', 'isoHold', { base: 'plank', baseArgs: { long: true }, at: 0.96 },
    'upper-abs:95 lower-abs:94 serratus:74 hip-flexors:70 obliques:64 quads-center:48 glute-max:48 front-delts:48',
    '4 × 20–35 s', '90 s', 'static',
    { angle: 'Long lever · Posterior pelvic tilt', hold: '4 × 25 s · 85–90% max brace', tissue: 'Rectus abdominis & anterior fascia' },
    'Advancing elbows ahead of shoulders while pulling elbows toward toes roughly doubles abdominal tension vs. a standard plank.',
    ['elbows|Set elbows beneath your chin, not directly under shoulders.', 'hips|Tuck tailbone under (posterior tilt) and squeeze glutes hard.', 'core|Pull elbows toward toes isometrically without moving.'],
    ['Hanging passively on the lower back.', 'Piking hips high to shorten the lever.']);

  M('iso', 'Core', 'iso-hollow-body-hold', 'Hollow Body Tension Iso Hold', 'Bodyweight', 'vup', { hold: true },
    'lower-abs:95 upper-abs:93 hip-flexors:88 quads-center:56 obliques:56 serratus:40',
    '4 × 25–45 s', '90 s', 'static',
    { angle: 'Posterior tilt · Extended limbs', hold: '4 × 35 s · 80% yielding', tissue: 'Lower rectus abdominis & hip flexors' },
    'Glueing the lumbar spine to the mat with extended limbs generates relentless anterior-chain isometric tension.',
    ['lowerback|Press lower back firmly into the mat—zero gap allowed.', 'core|Curl shoulder blades slightly up and reach arms long.', 'feet|Lower straight legs only as far as your lower back stays flat.'],
    ['Arching the lower back off the mat.', 'Jutting the chin forward and straining the neck.']);

  M('iso', 'Core', 'iso-lsit-hold', 'Parallettes L-Sit Compression Hold', 'Parallettes', 'isoHold', { base: 'lsit', baseArgs: {}, at: 0.96 },
    'hip-flexors:95 quads-center:91 lower-abs:89 upper-abs:64 serratus:64 triceps-lateral:56 lats:56 forearms:48',
    '4 × 15–30 s', '2 min', 'static',
    { angle: '90° hip · 0° knee suspension', hold: '4 × 20 s · 85% yielding', tissue: 'Iliopsoas, rectus femoris & lower abs' },
    'Suspending straight legs horizontally recruits iliopsoas, rectus femoris, and lower abs simultaneously at short lengths.',
    ['shoulders|Push straight down hard so shoulders stay far from ears.', 'knees|Lock knees completely straight with toes pointed.', 'hips|Lift hips slightly forward between your hands.'],
    ['Bending knees to escape rectus femoris tension.', 'Sinking down into shrugged shoulders.']);

  M('iso', 'Core', 'iso-side-plank-hold', 'High-Tension Side Plank Iso Hold', 'Bodyweight', 'plank', { side: true, dip: 0.01 },
    'obliques:95 lower-back:72 glute-med:64 rotator-cuff:48 upper-abs:48 lower-abs:48 side-delts:48',
    '4 × 30–45 s / side', '75 s', 'static',
    { angle: '0° lateral align · Stacked pelvis', hold: '4 × 35–45 s · 75% yielding', tissue: 'Obliques, QL & lateral hip' },
    'Pure lateral-wall isometric building spinal stiffness against side-bending without compressive lumbar disc shear.',
    ['hips|Drive bottom hip tall and keep pelvis stacked vertically.', 'shoulders|Push elbow firmly into the mat away from your ear.', 'core|Squeeze glutes and brace 360° around the waist.'],
    ['Rolling top hip forward or backward.', 'Letting hips gradually sag toward the mat.']);

  M('iso', 'Core', 'iso-pallof-static-hold', 'Extended Pallof Anti-Rotation Iso Hold', 'Cables', 'isoHold', { base: 'pallof', baseArgs: {}, at: 0.95 },
    'obliques:94 upper-abs:84 lower-abs:64 glute-med:56 serratus:48 glute-max:48',
    '4 × 25–40 s / side', '75 s', 'static',
    { angle: 'Full arm lever · Square torso', hold: '4 × 30 s / side · 75% yielding', tissue: 'Obliques & transverse abdominis' },
    'Locking arms straight out against a sideways cable sustains peak anti-rotation torque with zero movement.',
    ['hands|Keep knuckles aligned strictly with your chest midline.', 'core|Exhale smoothly while keeping a solid 360° brace.', 'knees|Stand athletic with soft knees and even foot pressure.'],
    ['Letting hands drift slowly toward the pulley.', 'Hiking shoulders up around your neck.']);

  // --- Lower-body & tendon-rehab isometrics ---
  M('iso', 'Legs', 'iso-spanish-squat', '90° Wall Sit Patellar Tendon Iso', 'Bodyweight', 'isoHold', { base: 'wallSit', baseArgs: {}, at: 0.5 },
    'quads-outer:95 quads-inner:95 quads-center:78 adductors:54 glute-max:52 tibialis:50 calves-soleus:40',
    '5 × 45 s', '2 min', 'static',
    { angle: '90° knee · Mid-range upright', hold: '5 × 45 s · 70–75% yielding', tissue: 'Patellar tendon & quadriceps' },
    'An upright wall sit keeps shins vertical while delivering clinical 45-second patellar tendon and quad loading.',
    ['knees|Slide down to 90° knee flexion with shins vertical over ankles.', 'chest|Keep torso pressed flush and upright against the wall.', 'feet|Drive evenly through whole feet and hold steady tension.'],
    ['Resting hands on thighs to offload the quads.', 'Sitting too shallow so tendon tension stays light.']);

  M('iso', 'Legs', 'iso-split-squat-hold', 'Long-Length Split Squat Iso Hold', 'Dumbbells', 'isoHold', { base: 'lunge', baseArgs: { kind: 'split' }, at: 0.85 },
    'quads-outer:94 glute-max:93 quads-inner:89 glute-med:78 adductors:78 quads-center:64 calves-soleus:56 hamstrings-outer:48 hamstrings-inner:48 forearms:48',
    '4 × 30–45 s / side', '2 min', 'static',
    { angle: '90°/90° split · Long-length stretch', hold: '4 × 35 s / side · 80% yielding', tissue: 'Quad, glute & patellar tendon' },
    'Hovering the rear knee just off the floor places front-leg quads and glutes under relentless stretched isometric tension.',
    ['knees|Hover back knee 3 cm off the floor with front knee over mid-foot.', 'hips|Keep 80% of your weight on the front foot with pelvis square.', 'chest|Stay tall and breathe evenly through the burn.'],
    ['Slowly rising higher as thighs fatigue.', 'Pushing off the rear toes instead of loading the front leg.']);

  M('iso', 'Legs', 'iso-leg-ext-60-hold', '60° Seated Leg Extension Iso Hold', 'Machine', 'isoHold', { base: 'kneeMachine', baseArgs: { kind: 'ext' }, at: 0.52 },
    'quads-center:96 quads-inner:94 quads-outer:90',
    '5 × 45 s', '2 min', 'static',
    { angle: '60° knee · Peak quad torque', hold: '5 × 45 s · 70–75% yielding', tissue: 'Patellar tendon & rectus femoris' },
    'Research-backed 60° knee flexion sits at optimal quadriceps length-tension for patellar tendon analgesia and stiffness.',
    ['knees|Align knee joint with machine pivot and hold at 60° flexion.', 'hips|Keep hips anchored back in the seat throughout the 45 s hold.', 'feet|Hold smooth steady force—no jerking or kicking.'],
    ['Locking legs straight (0°) where patellofemoral stress climbs.', 'Lifting hips up off the seat pad.']);

  M('iso', 'Legs', 'iso-glute-bridge-hold', 'Single-Leg Hip Thrust Peak Iso Hold', 'Bench', 'isoHold', { base: 'hipThrust', baseArgs: { one: true, load: 'none' }, at: 0.94 },
    'glute-max:95 glute-med:91 hamstrings-outer:64 hamstrings-inner:64 lower-back:48 adductors:48 upper-abs:40',
    '4 × 30–45 s / side', '90 s', 'static',
    { angle: '0° full hip ext · Shortened peak', hold: '4 × 35 s / side · 80% yielding', tissue: 'Glute max & glute medius' },
    'Holding single-leg lockout recruits peak glute max fibers while firing glute medius to prevent pelvic drop.',
    ['hips|Lock hips flat with posterior pelvic tilt and squeeze glute hard.', 'core|Keep ribs tucked down and eyes forward.', 'feet|Plant stance shin vertical at 90° knee bend.'],
    ['Hyperextending the lower back instead of squeezing glutes.', 'Letting the unsupported side of the pelvis droop.']);

  M('iso', 'Legs', 'iso-glute-med-wall-push', 'Standing Glute Medius Abduction Iso Hold', 'Bodyweight', 'isoHold', { base: 'hipCable', baseArgs: { kind: 'abd' }, at: 0.72 },
    'glute-med:95 obliques:56 glute-max:56 calves-soleus:40',
    '4 × 30–45 s / side', '75 s', 'static',
    { angle: '25° abduction · Neutral hip', hold: '4 × 35 s / side · 75% yielding', tissue: 'Gluteal tendon & hip abductors' },
    'Sustained abduction holds load glute medius and minimus tendons cleanly to build lateral hip capacity.',
    ['hips|Keep pelvis strictly level—do not hike the working hip up.', 'feet|Keep toes pointing straight ahead, slightly heel-led.', 'core|Stand tall without leaning over the stance foot.'],
    ['Turning toes outward so hip flexors take over.', 'Leaning sideways away from the working leg.']);

  M('iso', 'Legs', 'iso-copenhagen-hold', 'Copenhagen Adductor Static Iso Hold', 'Bench', 'isoHold', { base: 'plank', baseArgs: { side: true, cope: true }, at: 0.92 },
    'adductors:96 obliques:86 glute-med:64 lower-abs:56 hip-flexors:56 quads-inner:48',
    '4 × 25–40 s / side', '90 s', 'static',
    { angle: '0° adduction · Straight lever', hold: '4 × 30 s / side · 80% yielding', tissue: 'Adductor longus & groin tendon' },
    'Static top-leg support builds dense adductor tendon capacity proven to sharply reduce athletic groin strains.',
    ['hips|Maintain one straight line from top ankle through hip to shoulder.', 'core|Brace obliques firmly and breathe steadily.', 'shoulders|Press bottom forearm actively into the floor.'],
    ['Allowing hips to drop into a sagging curve.', 'Placing ankle awkwardly so the knee twists.']);

  M('iso', 'Legs', 'iso-hamstring-bridge-hold', 'Long-Lever Hamstring Bridge Iso Hold', 'Bench', 'isoHold', { base: 'hipThrust', baseArgs: { floor: true, one: true, load: 'none' }, at: 0.92 },
    'hamstrings-outer:94 hamstrings-inner:94 glute-max:64 calves-gastroc:56 lower-back:48',
    '4 × 30–45 s / side', '2 min', 'static',
    { angle: '30° knee flex · Long-lever bridge', hold: '4 × 35 s / side · 75% yielding', tissue: 'Proximal hamstring tendon' },
    'Holding a heel-elevated bridge near 30° knee bend mirrors late-swing sprint angles under safe tendon load.',
    ['feet|Dig heel firmly down and pull subtly toward your hips.', 'hips|Hover hips steadily without arching the lower back.', 'knees|Keep knee slightly bent (~30°)—not tucked tight at 90°.'],
    ['Bending the knee sharply so glutes take over completely.', 'Pointing toes and cramping calves instead of pulling toes up.']);

  M('iso', 'Legs', 'iso-nordic-catch-hold', '35° Nordic Hamstring Eccentric Iso Hold', 'Bench', 'isoHold', { base: 'nordic', baseArgs: {}, at: 0.45 },
    'hamstrings-inner:95 hamstrings-outer:93 glute-max:56 calves-gastroc:56 lower-back:48',
    '4 × 15–25 s', '2–3 min', 'static',
    { angle: '35° lean · Extended hip', hold: '4 × 20 s · 85% yielding', tissue: 'Medial & lateral hamstring fascicles' },
    'Holding a 35° forward Nordic lean floods both hamstring heads with massive knee-flexion torque for strain resilience.',
    ['hips|Keep hips fully extended—one straight line from knees to head.', 'knees|Hold the lean steadily without folding at the waist.', 'core|Brace abs and glutes tightly throughout.'],
    ['Bending at the hips to fake a steeper lean.', 'Collapsing forward abruptly onto the hands.']);

  M('iso', 'Legs', 'iso-achilles-standing-hold', 'Single-Leg Straight-Knee Achilles Iso', 'Step', 'isoHold', { base: 'calfRaise', baseArgs: { kind: 'single' }, at: 0.58 },
    'calves-gastroc:96 calves-soleus:92 tibialis:62',
    '5 × 45 s / side', '2 min', 'static',
    { angle: 'Mid-range PF · Straight knee', hold: '5 × 45 s / side · 70–75% yielding', tissue: 'Achilles tendon & gastrocnemius' },
    'Heavy straight-knee mid-range holds stimulate Achilles tendon stiffness and provide reliable tendon analgesia.',
    ['knees|Keep standing knee straight (softly unlocked) to load gastrocnemius.', 'ankles|Hold heel steadily just above horizontal without bouncing.', 'feet|Center weight over big-toe and second-toe mounds.'],
    ['Dropping heel into deep stretch if the tendon is reactive.', 'Rolling onto the pinky-toe edge of the foot.']);

  M('iso', 'Legs', 'iso-soleus-seated-hold', '90° Bent-Knee Soleus Iso Hold', 'Machine', 'isoHold', { base: 'seatedCalf', baseArgs: {}, at: 0.58 },
    'calves-soleus:96 tibialis:52 calves-gastroc:44',
    '5 × 45 s', '2 min', 'static',
    { angle: '90° knee · Mid-range PF', hold: '5 × 45 s · 75% yielding', tissue: 'Deep soleus & lower Achilles tendon' },
    'Because the soleus absorbs 6–8× bodyweight in running, heavy bent-knee 45 s holds are essential for tendon capacity.',
    ['knees|Keep knees flexed at 90° with pad snug over lower thighs.', 'ankles|Hold heels level or slightly lifted with complete stillness.', 'feet|Press straight through the forefoot—zero ankle roll.'],
    ['Sinking gradually downward over the 45 seconds.', 'Bouncing slightly to relieve the burn.']);

  M('iso', 'Legs', 'iso-tibialis-dorsiflex-hold', 'Peak Dorsiflexion Tibialis Iso Hold', 'Tib bar', 'isoHold', { base: 'tibRaise', baseArgs: { kind: 'bar' }, at: 0.90 },
    'tibialis:95 calves-soleus:34 quads-inner:32',
    '4 × 30–45 s', '60 s', 'static',
    { angle: 'Peak dorsiflexion · Straight knee', hold: '4 × 35 s · 75% yielding', tissue: 'Tibialis anterior & shin tendon' },
    'Holding peak ankle dorsiflexion against load recruits tibialis anterior fibers to shield shins and knees from impact.',
    ['feet|Pull toes high toward knees and lock peak dorsiflexion.', 'knees|Keep knees straight and calves supported on the bench.', 'ankles|Hold symmetrically without rolling feet inward.'],
    ['Letting toes gradually drop halfway down.', 'Curling toes tightly instead of flexing the ankle.']);

  // --- Expanded overcoming, pin-press & tendon-rehab isometrics ---
  M('iso', 'Legs', 'iso-achilles-wall-push', 'Overcoming Achilles Wall Push Iso', 'Bodyweight', 'isoModal', { kind: 'wallCalf' },
    'calves-gastroc:95 calves-soleus:90 glute-max:64 quads-outer:60 tibialis:52',
    '4 × 8–10 s / side (max)', '2 min', 'static',
    { angle: 'Straight rear knee · Mid-range PF', hold: '4 × 8–10 s · Max overcoming', tissue: 'Achilles tendon stiffness & gastroc' },
    'Driving maximally forward into an immovable wall through the rear forefoot recruits maximal Achilles and gastrocnemius force safely.',
    ['knees|Lock the back knee straight with heel hovering ~2 cm above the floor.', 'ankles|Ramp force smoothly through the forefoot into the floor over 2 seconds.', 'core|Keep body in one rigid diagonal sprint-angle line into the wall.'],
    ['Bending the rear knee and offloading the gastrocnemius.', 'Slamming force abruptly instead of ramping smoothly.']);

  M('iso', 'Legs', 'iso-single-bent-calf-hold', 'Single-Leg Bent-Knee Soleus Hold', 'Step', 'isoModal', { kind: 'slBentCalf' },
    'calves-soleus:95 tibialis:64 calves-gastroc:60 quads-outer:56 quads-inner:54 glute-med:52',
    '5 × 45 s / side', '2 min', 'static',
    { angle: '35° knee flex · Mid-range PF', hold: '5 × 45 s / side · 75% yielding', tissue: 'Deep soleus & lower Achilles tendon' },
    'Holding a single-leg bent-knee heel raise shifts bodyweight load squarely into the soleus and lower Achilles without needing a seated calf machine.',
    ['knees|Keep the standing knee smoothly bent ~35° over the toes.', 'ankles|Hold heel just above horizontal with unwavering stillness.', 'feet|Center weight firmly over big-toe and second-toe mounds.'],
    ['Straightening the knee as the soleus fatigues.', 'Bouncing slightly to relieve tendon tension.']);

  M('iso', 'Legs', 'iso-cable-tibialis-hold', 'Cable Mid-Range Dorsiflexion Iso Hold', 'Cables', 'isoHold', { base: 'tibRaise', baseArgs: { kind: 'cable' }, at: 0.62 },
    'tibialis:94 calves-soleus:40 quads-inner:36',
    '4 × 30–45 s / side', '60 s', 'static',
    { angle: 'Mid-range DF · Seated straight knee', hold: '4 × 35 s / side · 75% yielding', tissue: 'Tibialis anterior tendon' },
    'Constant horizontal cable resistance at mid-range dorsiflexion delivers smooth, joint-friendly tibialis tendon loading.',
    ['feet|Hold forefoot pulled steadily back against the strap.', 'knees|Keep knee straight and calf resting quietly on the bench.', 'ankles|Resist foot inversion—hold ankle strictly aligned.'],
    ['Letting the strap gradually pull toes into plantarflexion.', 'Bending the knee to assist the pull.']);

  M('iso', 'Push', 'iso-pin-bench-press', 'Overcoming Mid-Range Pin Bench Press', 'Barbell', 'isoModal', { kind: 'pinBench' },
    'mid-lower-chest:95 upper-chest:86 front-delts:84 triceps-lateral:86 triceps-long:70 serratus:54',
    '4 × 6–8 s (max)', '3 min', 'static',
    { angle: '90° elbow · Sticking-point pins', hold: '4 × 6–8 s · Max overcoming', tissue: 'Pectoralis & triceps max force' },
    'Pressing maximally upward into immovable safety pins right at the bench sticking point recruits peak high-threshold motor units safely.',
    ['shoulders|Pin shoulder blades firmly back and down into the bench before ramping.', 'wrists|Stack wrists straight over elbows and drive evenly into the pins.', 'feet|Root feet solidly into the floor and brace trunk for 6–8 seconds.'],
    ['Jerking the bar into the pins instead of ramping tension smoothly.', 'Lifting hips off the bench during peak drive.']);

  M('iso', 'Push', 'iso-overhead-pin-press', 'Overcoming Overhead Pin Press', 'Barbell', 'isoModal', { kind: 'pinOhp' },
    'front-delts:95 side-delts:88 upper-traps:84 triceps-long:82 triceps-lateral:82 serratus:78 upper-chest:68 upper-abs:60',
    '4 × 6–8 s (max)', '3 min', 'static',
    { angle: 'Eye-level · 100° shoulder flex', hold: '4 × 6–8 s · Max overcoming', tissue: 'Deltoid, cuff & overhead lockout force' },
    'Driving upward against fixed overhead rack pins builds maximal sticking-point pressing strength without eccentric spinal fatigue.',
    ['core|Squeeze glutes and brace abs hard—zero lower-back arch.', 'elbows|Position elbows slightly ahead of the bar directly under wrists.', 'shoulders|Ramp pressing force smoothly to peak over 2 seconds and hold.'],
    ['Leaning far backward into lumbar hyperextension.', 'Slamming the bar up into the pins abruptly.']);

  M('iso', 'Push', 'iso-wall-lateral-push', 'Overcoming Wall Lateral-Delt Push', 'Bodyweight', 'isoModal', { kind: 'wallLatPush' },
    'side-delts:94 rotator-cuff:88 upper-traps:68 front-delts:56 rear-delts:56',
    '5 × 30–45 s / side', '90 s', 'static',
    { angle: '30° abduction · Neutral shoulder', hold: '5 × 35–45 s · 70% overcoming', tissue: 'Supraspinatus & lateral deltoid tendon' },
    'Pressing the outer wrist steadily into a wall at 30° abduction is a clinical rehab isometric for supraspinatus tendinopathy and lateral delt activation.',
    ['shoulders|Keep shoulder blade depressed—never hike the trap toward your ear.', 'elbows|Hold elbow gently bent and press the back of wrist smoothly into the wall.', 'core|Stand strictly upright without leaning sideways into the wall.'],
    ['Shrugging the shoulder up to push harder.', 'Leaning body weight passively onto the wall.']);

  M('iso', 'Legs', 'iso-adductor-ball-squeeze', 'Hook-Lying 45° Adductor Ball Squeeze', 'Medicine ball', 'isoModal', { kind: 'ballSqueeze' },
    'adductors:95 lower-abs:66 glute-med:56 obliques:54 quads-inner:50',
    '5 × 30–45 s', '90 s', 'static',
    { angle: '45° hip/knee flex · Hook-lying', hold: '5 × 35–45 s · 75% overcoming', tissue: 'Adductor longus & pubic-symphysis rehab' },
    'Clinically validated squeeze isometric at 45° flexion providing safe, scalable adductor tendon loading and groin-pain analgesia.',
    ['knees|Squeeze the ball evenly inward with both inner knees—ramp gently to 75%.', 'lowerback|Keep pelvis neutral and lower back resting naturally on the mat.', 'core|Breathe smoothly through your nose without holding breath.'],
    ['Lifting hips off the floor during the squeeze.', 'Jerking straight to 100% effort on an irritated tendon.']);

  M('iso', 'Core', 'iso-banded-hip-flexor-hold', 'Standing 100° Hip-Flexor Iso Hold', 'Band', 'isoHold', { base: 'hipCable', baseArgs: { kind: 'drive' }, at: 0.85 },
    'hip-flexors:95 glute-med:82 quads-center:80 lower-abs:78 obliques:64 upper-abs:60',
    '4 × 25–35 s / side', '75 s', 'static',
    { angle: '100° hip flexion · Standing', hold: '4 × 30 s / side · 75% yielding', tissue: 'Iliopsoas & anterior hip capsule' },
    'Holding one knee above hip height against elastic tension loads the shortened psoas statically while stance glute medius locks the pelvis level.',
    ['knees|Hold working knee distinctly above hip height throughout the entire hold.', 'hips|Squeeze the standing glute hard so the pelvis never tilts backward.', 'core|Stay tall with ribs stacked—zero backward torso lean.'],
    ['Leaning backward to fake knee height.', 'Letting the working knee slowly sag below 90°.']);

  M('iso', 'Legs', 'iso-seated-leg-curl-hold', 'Seated Long-Length Leg Curl Iso Hold', 'Machine', 'isoHold', { base: 'kneeMachine', baseArgs: { kind: 'curl' }, at: 0.28 },
    'hamstrings-inner:95 hamstrings-outer:94 calves-gastroc:56',
    '5 × 30–45 s', '2 min', 'static',
    { angle: '30° knee flex · Hip flexed 90°', hold: '5 × 35–45 s · 75% yielding', tissue: 'Stretched hamstring & distal tendon' },
    'Sitting flexed at 90° hip flexion while holding ~30° knee bend loads both hamstring heads at maximal stretched sarcomere length.',
    ['hips|Lock lap pad snugly over thighs so hips stay anchored against the seat.', 'knees|Hold heels pulled slightly back (~30° bend) with unwavering tension.', 'feet|Keep ankles neutral—avoid pointing toes hard to stop calf cramping.'],
    ['Pulling all the way into full knee flexion where stretch tension drops.', 'Lifting hips off the seat pad.']);

  M('iso', 'Pull', 'iso-knee-height-deadlift-hold', 'Knee-Height Barbell Deadlift Pause Hold', 'Barbell', 'isoHold', { base: 'deadlift', baseArgs: { kind: 'floor' }, at: 0.44 },
    'lower-back:94 hamstrings-outer:88 glute-max:88 upper-traps:84 forearms:88 hamstrings-inner:82 mid-traps:74 lats:68 quads-outer:64',
    '4 × 15–25 s', '2–3 min', 'static',
    { angle: 'Bar at kneecap · Hinged sticking point', hold: '4 × 20 s · 80% yielding', tissue: 'Erector spinae, hamstrings & grip' },
    'Pausing a loaded barbell right at kneecap height builds brutal spinal bracing, posterior-chain stiffness, and grip endurance at the lift’s hardest leverage.',
    ['lowerback|Lock a flat neutral spine and pull lats tight before lifting to knees.', 'hips|Hold shins nearly vertical with weight balanced over mid-foot.', 'hands|Keep bar grazing thighs—never let it drift forward.'],
    ['Letting the upper back slowly round forward during the hold.', 'Shifting weight onto the toes as hamstrings tire.']);

  M('iso', 'Push', 'iso-skull-crusher-mid-hold', '90° Incline Skull-Crusher Iso Hold', 'EZ-bar', 'isoHold', { base: 'triceps', baseArgs: { load: 'ez', body: 'supine', th: 30, u: [[0.02, 0.94, -0.34], [0.02, 0.94, -0.34]], flex: [116, 4] }, at: 0.45 },
    'triceps-long:94 triceps-lateral:91 forearms:56',
    '4 × 25–35 s', '90 s', 'static',
    { angle: '90° elbow · Incline overhead stretch', hold: '4 × 30 s · 75–80% yielding', tissue: 'Triceps long-head & olecranon tendon' },
    'Holding an EZ-bar stationary behind the head on a 30° incline bench maximizes stretched long-head and distal triceps tendon tension.',
    ['elbows|Keep elbows tilted slightly back behind your head—never flare wide.', 'wrists|Lock wrists neutral under the bar throughout the hold.', 'shoulders|Pin upper back softly against the bench pad.'],
    ['Drifting elbows vertically over the chest to reduce stretch.', 'Letting wrists bend backward under load.']);

  M('iso', 'Pull', 'iso-scapular-depression-hold', 'Active Scapular Pull-Up Peak Hold', 'Pull-up bar', 'isoHold', { base: 'scapPull', baseArgs: {}, at: 0.92 },
    'lower-traps:95 forearms:91 lats:84 mid-traps:78 serratus:74 rotator-cuff:76 forearm-extensors:72',
    '4 × 25–40 s', '90 s', 'static',
    { angle: '180° straight-arm · Peak depression', hold: '4 × 30 s · Bodyweight yielding', tissue: 'Lower trapezius & overhead scapular lock' },
    'Holding maximal shoulder-blade depression from a straight-arm hang builds elite lower-trap endurance and overhead shoulder joint security.',
    ['elbows|Keep elbows completely straight—do not bend arms to hold height.', 'shoulders|Drive shoulder blades firmly down into your back pockets.', 'core|Keep ribs tucked and legs still beneath the bar.'],
    ['Sinking passively back into shrugged shoulders.', 'Bending the elbows slightly to share the load with biceps.']);

  M('iso', 'Legs', 'iso-pin-back-squat', 'Overcoming Pin Back Squat (110°)', 'Barbell', 'isoModal', { kind: 'pinSquat' },
    'quads-inner:95 quads-outer:95 glute-max:92 lower-back:84 adductors:82 quads-center:74 calves-soleus:56',
    '4 × 6–8 s (max)', '3 min', 'static',
    { angle: '110° knee · Sticking-point pins', hold: '4 × 6–8 s · Max overcoming', tissue: 'Quad, patellar tendon & maximal RFD' },
    'Driving maximally upward against immovable rack safety pins at 110° knee flexion recruits peak lower-body motor units with zero eccentric soreness.',
    ['feet|Root whole feet firmly into the floor and brace a 360° trunk before ramping.', 'knees|Keep knees aligned over toes as you ramp vertical drive over 2 seconds.', 'upperback|Wedge upper traps tightly upward into the bar without rounding.'],
    ['Jerking violently into the pins instead of building tension smoothly.', 'Letting knees cave inward under maximal upward force.']);

  M('iso', 'Pull', 'iso-overcoming-barbell-row', 'Overcoming Pin Barbell Row', 'Barbell', 'isoModal', { kind: 'pinRow' },
    'mid-traps:95 rear-delts:92 lats:90 lower-back:86 forearms:88 biceps-short:76 brachialis:76 lower-traps:78',
    '4 × 6–8 s (max)', '2–3 min', 'static',
    { angle: '45° hinge · Mid-pull pins', hold: '4 × 6–8 s · Max overcoming', tissue: 'Mid-trap, rear-delt & upper-back RFD' },
    'Pulling maximally upward against fixed safety pins in a braced hip hinge delivers massive upper-back recruitment without momentum.',
    ['lowerback|Lock a flat neutral spine and strong hip hinge before pulling.', 'elbows|Drive elbows straight back into the pins with shoulder blades retracting hard.', 'hands|Ramp grip and pulling tension smoothly over 2 seconds and hold steady.'],
    ['Rounding the lumbar spine as pulling effort climbs.', 'Yanking the torso upright instead of driving through the upper back.']);

  M('iso', 'Pull', 'iso-inverted-row-hold', '90° Inverted Row Peak Hold', 'Bar in rack', 'isoHold', { base: 'invertedRow', baseArgs: {}, at: 0.90 },
    'mid-traps:94 rear-delts:91 lats:86 biceps-short:84 biceps-long:82 brachialis:80 forearms:82 lower-traps:76',
    '4 × 25–40 s', '90 s', 'static',
    { angle: '90° elbow · Chest-to-bar peak', hold: '4 × 30 s · Bodyweight yielding', tissue: 'Rhomboids, rear delts & biceps' },
    'Holding chest close to the bar in a rigid horizontal plank sustains pure peak scapular retraction and posterior shoulder tension.',
    ['shoulders|Pin shoulder blades back and down—keep sternum hovering right beneath the bar.', 'core|Squeeze glutes and abs so your body stays a straight board from heels to neck.', 'elbows|Hold elbows angled ~45–60° without shrugging toward your ears.'],
    ['Letting hips droop downward as fatigue sets in.', 'Poking the chin forward to fake chest height.']);

  M('iso', 'Pull', 'iso-overcoming-biceps-curl', 'Overcoming 90° Pin Biceps Curl', 'Barbell', 'isoModal', { kind: 'pinCurl' },
    'biceps-long:95 biceps-short:94 brachialis:90 forearms:86 forearm-extensors:72',
    '4 × 6–8 s (max)', '2 min', 'static',
    { angle: '90° elbow · Peak torque pins', hold: '4 × 6–8 s · Max overcoming', tissue: 'Distal biceps tendon & elbow flexors' },
    'Driving a supinated barbell upward against immovable pins at 90° flexion maximizes biceps motor-unit recruitment and distal tendon stiffness.',
    ['elbows|Pin elbows quietly at your ribs—never swing them backward to cheat.', 'wrists|Lock wrists neutral and supinated as you ramp upward drive smoothly.', 'core|Brace glutes and abs upright with zero backward lean.'],
    ['Leaning torso backward to pry against the pins.', 'Snapping into the pins instead of ramping force over 2 seconds.']);

  M('iso', 'Pull', 'iso-prone-t-hold', 'Prone Incline Rear-Delt T-Hold', 'Dumbbells', 'isoModal', { kind: 'proneT' },
    'rear-delts:95 mid-traps:93 rotator-cuff:86 lower-traps:82 side-delts:66 lower-back:54',
    '4 × 25–40 s', '75 s', 'static',
    { angle: '90° horizontal abd · Shortened', hold: '4 × 30 s · 70–75% yielding', tissue: 'Posterior deltoid & middle trapezius' },
    'Holding light dumbbells wide in a strict T on an incline pad removes trunk fatigue to isolate rear delts and rhomboids cleanly.',
    ['chest|Rest sternum quietly against the incline bench pad throughout.', 'elbows|Keep arms long straight out to your sides with thumbs pointed slightly up.', 'shoulders|Hold shoulder blades retracted and depressed away from your ears.'],
    ['Shrugging upper traps toward the neck.', 'Letting arms slowly drift back toward your hips.']);

  M('iso', 'Push', 'iso-wall-serratus-push', 'Overcoming Wall Serratus Push', 'Bodyweight', 'isoModal', { kind: 'wallSerratus' },
    'serratus:95 front-delts:80 mid-lower-chest:76 upper-abs:76 rotator-cuff:74 triceps-lateral:68',
    '4 × 30–45 s', '75 s', 'static',
    { angle: '90° shoulder flex · Full protraction', hold: '4 × 35 s · 75% overcoming', tissue: 'Serratus anterior & scapular stability' },
    'Pressing straight palms forcefully into an immovable wall while protracting shoulder blades offers a joint-friendly rehab hold for scapular winging.',
    ['elbows|Keep arms completely straight at shoulder height with palms flat on the wall.', 'shoulders|Push wall away actively so shoulder blades wrap cleanly around your ribcage.', 'core|Brace abs in a tall standing lean—zero lower-back sag.'],
    ['Bending elbows or hiking shoulders toward your ears.', 'Letting shoulder blades pinch together during the push.']);

  M('iso', 'Legs', 'iso-deficit-calf-stretch-hold', 'Long-Length Deficit Calf Iso Hold', 'Step', 'isoHold', { base: 'calfRaise', baseArgs: { kind: 'single' }, at: 0.12 },
    'calves-gastroc:95 calves-soleus:93 tibialis:66',
    '4 × 30–45 s / side', '90 s', 'static',
    { angle: 'Full dorsiflexion · Long-length stretch', hold: '4 × 35–45 s · 70% yielding', tissue: 'Lengthened gastroc-soleus & Achilles' },
    'Holding active tension deep below horizontal on a step builds long-length calf fascicle strength and Achilles compliance distinct from mid-range holds.',
    ['knees|Keep standing knee straight (softly unlocked) to stretch gastrocnemius fully.', 'ankles|Hold active muscular tension just off passive bottom—do not hang limply.', 'feet|Anchor big-toe and second-toe mounds squarely on the step edge.'],
    ['Bouncing gently at the bottom of the stretch.', 'Using this hold during acute insertional Achilles flare-ups (use mid-range instead).']);

  M('iso', 'Legs', 'iso-heel-dig-hamstring', '90° Hook-Lying Heel-Dig Hamstring Iso', 'Bodyweight', 'isoModal', { kind: 'heelDig' },
    'hamstrings-outer:94 hamstrings-inner:94 glute-max:82 calves-gastroc:56 lower-abs:52',
    '5 × 20–35 s', '90 s', 'static',
    { angle: '90° knee flex · Hook-lying floor', hold: '5 × 25–30 s · 75% overcoming', tissue: 'Proximal & mid-belly hamstring rehab' },
    'Digging heels downward and backward into the mat at 90° knee flexion is a zero-equipment clinical hamstring rehab and activation isometric.',
    ['feet|Plant heels firmly with toes lifted off the mat and pull heels back toward glutes.', 'hips|Keep pelvis resting neutrally on the floor—do not bridge up.', 'core|Ramp tension smoothly to 75% and hold steadily without cramping calves.'],
    ['Lifting hips off the floor into a glute bridge.', 'Pointing toes down so calves steal tension.']);

  // --- Endurance, Swimming, Running & Cycling isometrics (+8 -> 68) ---
  M('iso', 'Legs', 'iso-single-leg-wall-sit', 'Single-Leg Wall Sit (90°)', 'Bodyweight', 'isoModal', { kind: 'slWallSit' },
    'quads-outer:96 quads-inner:95 quads-center:88 glute-max:84 glute-med:82 calves-soleus:64 adductors:64',
    '5 × 30–45 s / side', '2 min', 'static',
    { angle: '90° knee · Unilateral upright', hold: '5 × 35–45 s · 75–80% yielding', tissue: 'Patellar tendon & unilateral quad load' },
    'Supporting full bodyweight on one vertical shin delivers clinical unilateral patellar-tendon analgesia and corrects side-to-side running/cycling asymmetries.',
    ['knees|Stack knee squarely above mid-foot at 90° flexion—never let it dive inward.', 'hips|Keep both hip bones level against the wall as the free foot hovers forward.', 'feet|Drive whole stance foot firmly down and breathe steadily through the hold.'],
    ['Letting the unsupported hip drop sideways.', 'Resting hands on your thigh to steal quad load.']);

  M('iso', 'Core', 'iso-hip-flexor-strap-pull', 'Standing Hip-Flexor Strap Hold', 'Band', 'isoModal', { kind: 'hipFlexIso' },
    'hip-flexors:95 quads-center:88 lower-abs:80 glute-med:76 upper-abs:64 calves-soleus:60',
    '4 × 10–15 s / side', '90 s', 'static',
    { angle: '90° hip flexion · Upright stance', hold: '4 × 10–15 s · 80–90% overcoming', tissue: 'Iliopsoas & rectus femoris tendon' },
    'Pulling the thigh steadily upward at 90° against a taut floor-anchored strap builds sprint hip-flexor force and cycling upstroke endurance.',
    ['hips|Lock the stance glute tall and hold pelvis completely square—no backward lean.', 'knees|Drive the working thigh straight up to 90° with foot dorsiflexed.', 'core|Brace abs calmly and ramp upward tension smoothly without jerking.'],
    ['Leaning shoulders backward to lever against the band.', 'Hitching the standing hip out sideways.']);

  M('iso', 'Pull', 'iso-swimmer-streamline-hold', 'Prone Superman Streamline Hold', 'Bodyweight', 'isoModal', { kind: 'streamlineHold' },
    'lower-back:94 lower-traps:90 glute-max:86 rear-delts:84 lats:82 neck:82 mid-traps:78 hamstrings-outer:72',
    '4 × 25–40 s', '75 s', 'static',
    { angle: '180° streamline · Prone arch', hold: '4 × 30–40 s · 75% yielding', tissue: 'Thoracolumbar extensors & swim posture' },
    'Holding a crisp overhead streamline prone arch builds the full-body thoracic, glute, and cervical endurance required for streamlined swimming.',
    ['hands|Stack hands cleanly overhead with straight elbows hugging behind your ears.', 'hips|Squeeze glutes firmly to hover thighs slightly—avoid cramming the lower back.', 'head|Keep eyes looking straight down at the floor with neck long.'],
    ['Craning the head upward and crunching the cervical spine.', 'Bending knees or elbows to drop streamline tension.']);

  M('iso', 'Pull', 'iso-straight-arm-lat-hold', 'Straight-Arm Cable Catch Hold', 'Cables', 'isoModal', { kind: 'catchLatHold' },
    'lats:95 triceps-long:90 serratus:82 upper-abs:78 mid-traps:76 lower-traps:74 rear-delts:68',
    '4 × 20–35 s', '90 s', 'static',
    { angle: '45° shoulder flex · Swim catch', hold: '4 × 25–30 s · 80% yielding', tissue: 'Latissimus & long-head triceps catch' },
    'Holding a high cable steady at the exact 45° early-vertical catch angle builds high-output lat and triceps-long force for swimmers.',
    ['elbows|Hold arms long with a slight fixed bend at a clean 45° diagonal angle.', 'shoulders|Depress shoulder blades down toward hips—feel lats lock tight beneath armpits.', 'core|Brace abs against the slight athletic hinge so your spine stays rock-still.'],
    ['Shrugging upper traps toward your ears.', 'Letting the cable creep arms back up toward overhead.']);

  M('iso', 'Legs', 'iso-split-squat-soleus-hold', 'Elevated-Heel Split-Squat Hold', 'Bodyweight', 'isoModal', { kind: 'heelHoverSplit' },
    'calves-soleus:95 calves-gastroc:88 quads-outer:90 quads-inner:88 glute-max:84 tibialis:68 quads-center:74',
    '4 × 30–45 s / side', '90 s', 'static',
    { angle: '90° knee · 3 cm heel hover', hold: '4 × 35–45 s · 75% yielding', tissue: 'Bent-knee soleus, Achilles & patellar' },
    'Hovering the front heel in a 90/90 split squat simultaneously loads the bent-knee soleus/Achilles complex and front-leg patellar tendon like running mid-stance.',
    ['ankles|Lift the front heel ~3 cm off the floor and hold that height unwavering.', 'knees|Keep front shin steady and back knee hovering cleanly just off the mat.', 'hips|Stay tall through your torso with weight centered over the front forefoot.'],
    ['Letting the front heel slowly sink down onto the floor.', 'Shifting weight backward onto the rear foot.']);

  M('iso', 'Core', 'iso-cyclist-aero-plank', 'Long-Lever Aero Forearm Plank', 'Bodyweight', 'isoModal', { kind: 'aeroPlank' },
    'upper-abs:94 lower-abs:94 obliques:88 serratus:90 front-delts:80 triceps-long:74 hip-flexors:68',
    '4 × 30–45 s', '75 s', 'static',
    { angle: 'Narrow elbows-forward · Aero tuck', hold: '4 × 35–45 s · 80% yielding', tissue: 'Anterior core & aero-bar shoulder lock' },
    'Setting forearms narrow and slightly ahead of the shoulders mirrors time-trial aero-bar posture, building pain-free core and scapular endurance.',
    ['elbows|Place forearms narrow and forward beneath chin height as if resting on aero pads.', 'shoulders|Press elbows down gently to protract shoulder blades smoothly around ribs.', 'hips|Tuck tailbone under slightly and squeeze glutes so the lumbar spine stays flat.'],
    ['Dropping the chest between shoulder blades into passive slump.', 'Letting the hips sag toward the mat as abs fatigue.']);

  M('iso', 'Legs', 'iso-sumo-squat-adductor-hold', 'Wide Sumo Squat Hold', 'Kettlebell', 'isoModal', { kind: 'sumoHold' },
    'adductors:95 quads-inner:94 quads-outer:88 glute-max:88 lower-back:70 hamstrings-inner:68 forearms:64',
    '4 × 30–45 s', '2 min', 'static',
    { angle: '90° wide knee · Long-length groin', hold: '4 × 35–45 s · 75–80% yielding', tissue: 'Adductor magnus/longus & VMO tendon' },
    'Holding a wide-stance kettlebell squat at 90° flexion delivers high long-length isometric load to the adductors and inner quadriceps.',
    ['feet|Set feet wide with toes angled ~35° outward and whole feet rooted evenly.', 'knees|Drive knees actively open over outer toes—never let them cave inward.', 'chest|Hold torso tall with the kettlebell hanging vertically dead between knees.'],
    ['Collapsing knees inward as inner thighs burn.', 'Rounding forward so the lower back steals the hold.']);

  M('iso', 'Core', 'iso-lateral-neck-wall-push', 'Lateral Neck Isometric Press', 'Bodyweight', 'isoModal', { kind: 'neckWallSide' },
    'neck:95 upper-traps:82 mid-traps:54 obliques:48',
    '4 × 20–30 s / side', '60 s', 'static',
    { angle: '0° neutral cervical · Lateral press', hold: '4 × 25 s / side · 50–65% overcoming', tissue: 'Lateral cervical stabilizers & upper trap' },
    'Gently pressing the side of the head into a padded wall builds lateral cervical stiffness and posture endurance safely without neck movement.',
    ['head|Align ear directly over shoulder with chin tucked—press smoothly sideways into the wall.', 'shoulders|Keep both shoulders relaxed down away from your jaw.', 'core|Ramp to steady moderate effort (50–65%) while breathing calmly through your nose.'],
    ['Tilting your head sideways instead of pressing from neutral.', 'Pushing at 100% strain and holding your breath.']);
};
