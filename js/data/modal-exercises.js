/**
 * Plyometrics, Stabilization, and Isometrics library (~110 exercises)
 * providing top 2–3 biomechanically accurate choices for all 35 muscles.
 *
 * Signature:
 * M(mod, cat, id, name, gear, move, args, scores, dose, rest, kpi, roleNote, why, cues, mistakes)
 */

export default (M) => {
  // =========================================================================
  // PLYOMETRICS (36 exercises — explosive RFD, fast/slow SSC, kinetic chain)
  // =========================================================================

  // --- Lower-body vertical, reactive & horizontal jumps ---
  M('plyo', 'Legs', 'plyo-countermovement-jump', 'Countermovement Vertical Jump', 'Bodyweight', 'plyoJump', { kind: 'cmj' },
    'quads-outer:95 quads-inner:92 glute-max:94 calves-gastroc:88 hamstrings-outer:78 hamstrings-inner:74 quads-center:74 adductors:70 calves-soleus:78 glute-med:64 lower-back:60 hip-flexors:68 upper-abs:54',
    '4 × 5', '2–3 min',
    { v1: '95', p1: 95, sub1: 'Triple-ext RFD', v2: 'Slow SSC', p2: 88, sub2: '280–400 ms dip', v3: '4 × 5', sub3: 'Full rest 2–3 min' },
    'Primary lower-body triple-extension power driver across quads, glutes, and Achilles tendon.',
    'Rapid countermovement pre-stretches the quads, glutes, and patellar/Achilles tendons to amplify vertical impulse.',
    ['hips|Drop rapidly into a quarter squat with arms swinging back.', 'knees|Explode vertically through hips, knees, and ankles together.', 'feet|Land softly through forefoot to heel with knees aligned.'],
    ['Pausing at the bottom and losing elastic stretch.', 'Landing stiff-legged with knees collapsing inwards.']);

  M('plyo', 'Legs', 'plyo-depth-jump', 'Depth Drop Jump', 'Plyo box', 'plyoJump', { kind: 'depth' },
    'calves-gastroc:97 calves-soleus:94 quads-outer:96 quads-inner:94 glute-max:90 hamstrings-outer:82 hamstrings-inner:80 quads-center:80 tibialis:78 adductors:72 glute-med:74 lower-back:60',
    '4 × 4–5', '3 min',
    { v1: '98', p1: 98, sub1: 'Peak reactive RFD', v2: '<180 ms', p2: 96, sub2: 'Fast SSC rebound', v3: '4 × 4–5', sub3: 'Rest 3 min' },
    'Elite reactive stiffness drill loading Achilles and patellar tendons with minimal ground contact.',
    'Stepping off a box and rebounding instantaneously maximizes reactive strength index and tendon spring stiffness.',
    ['feet|Step off the box without jumping upward.', 'ankles|Stiffen ankles before touchdown for an instant bounce.', 'hips|Drive arms and hips straight up off the floor.'],
    ['Using a box too high so the heels slam and contact drags.', 'Collapsing deep into a slow squat before rebounding.']);

  M('plyo', 'Legs', 'plyo-box-jump', 'Explosive Box Jump', 'Plyo box', 'plyoJump', { kind: 'box' },
    'quads-outer:93 quads-inner:91 glute-max:93 hip-flexors:88 quads-center:82 calves-gastroc:84 calves-soleus:74 hamstrings-outer:72 hamstrings-inner:70 adductors:72 lower-abs:68 upper-abs:60',
    '4 × 5', '2 min',
    { v1: '93', p1: 93, sub1: 'Concentric impulse', v2: '240–320 ms', p2: 86, sub2: 'Low-impact landing', v3: '4 × 5', sub3: 'Step down · 2 min' },
    'High-output vertical launch with reduced eccentric landing impact; strong hip-flexor tuck.',
    'Landing elevated cuts joint landing forces while forcing maximal hip-flexor and quad drive to clear the box.',
    ['hips|Load hips back fast, then snap straight up.', 'knees|Tuck knees cleanly to land in an athletic quarter squat.', 'feet|Step down one foot at a time between every rep.'],
    ['Rebounding backward off the box.', 'Chasing box height by tucking into a collapsed deep crouch.']);

  M('plyo', 'Legs', 'plyo-broad-jump', 'Standing Broad Jump', 'Bodyweight', 'plyoJump', { kind: 'broad' },
    'glute-max:97 hamstrings-outer:93 hamstrings-inner:90 quads-outer:90 quads-inner:86 calves-gastroc:86 adductors:84 lower-back:74 hip-flexors:74 calves-soleus:74 upper-abs:62',
    '4 × 4–5', '2–3 min',
    { v1: '96', p1: 96, sub1: 'Horizontal RFD', v2: 'Horizontal', p2: 92, sub2: 'Posterior-chain drive', v3: '4 × 4–5', sub3: 'Rest 2–3 min' },
    'Maximal horizontal hip-extension projection; elite glute and hamstring sprint transfer.',
    'Projecting forward shifts peak impulse onto horizontal hip extension through the glutes and hamstrings.',
    ['hips|Hinge back aggressively with arms swung behind you.', 'knees|Punch arms forward and drive out at roughly 45°.', 'feet|Stick the landing quietly with knees tracking over toes.'],
    ['Jumping too high instead of driving horizontally.', 'Letting the feet slide or knees cave on touchdown.']);

  M('plyo', 'Legs', 'plyo-tuck-jump', 'Reactive Tuck Jump', 'Bodyweight', 'plyoJump', { kind: 'tuck' },
    'hip-flexors:95 quads-center:93 lower-abs:88 quads-outer:88 quads-inner:85 calves-gastroc:88 calves-soleus:84 tibialis:80 glute-max:82 upper-abs:76 adductors:66',
    '3 × 6–8', '2 min',
    { v1: '92', p1: 92, sub1: 'Reactive hip-snap', v2: '<200 ms', p2: 90, sub2: 'Fast SSC + knee tuck', v3: '3 × 6–8', sub3: 'Rest 2 min' },
    'Rapid ankle rebound paired with explosive rectus femoris and hip-flexor knee tuck.',
    'Pulling the knees high mid-flight fires the hip flexors, rectus femoris, and lower abs while rebounding off stiff ankles.',
    ['ankles|Bounce briskly off the balls of the feet.', 'knees|Snap knees toward chest at peak height, not torso down.', 'core|Brace trunk so you stay upright on every landing.'],
    ['Rounding the spine down to meet the knees.', 'Heels slamming heavily between consecutive reps.']);

  M('plyo', 'Legs', 'plyo-split-squat-jump', 'Alternating Split Squat Jump', 'Bodyweight', 'plyoJump', { kind: 'split' },
    'quads-outer:92 quads-inner:91 quads-center:86 glute-max:92 glute-med:86 adductors:82 hamstrings-outer:80 hamstrings-inner:78 hip-flexors:82 calves-gastroc:82 calves-soleus:76',
    '4 × 6 / side', '2 min',
    { v1: '91', p1: 91, sub1: 'Unilateral power', v2: '220–300 ms', p2: 88, sub2: 'Split-stance SSC', v3: '4 × 6 / side', sub3: 'Rest 2 min' },
    'Unilateral vertical impulse training single-leg quad, glute, and pelvic frontal-plane control.',
    'Switching legs in mid-air demands high unilateral force production and rapid hip-stabilizer braking on landing.',
    ['chest|Stay tall over the front hip during the drop.', 'hips|Drive straight up and switch legs cleanly mid-air.', 'knees|Absorb landing softly without front knee drifting inward.'],
    ['Leaning far forward over the front thigh.', 'Letting the back knee smash into the floor.']);

  M('plyo', 'Legs', 'plyo-skater-bound', 'Lateral Skater Bound', 'Bodyweight', 'plyoJump', { kind: 'skater' },
    'glute-med:96 adductors:94 glute-max:88 quads-outer:86 quads-inner:82 hamstrings-outer:78 hamstrings-inner:78 calves-gastroc:80 calves-soleus:80 tibialis:78 obliques:74',
    '4 × 6 / side', '2 min',
    { v1: '94', p1: 94, sub1: 'Lateral push-off RFD', v2: '200–280 ms', p2: 91, sub2: 'Frontal-plane SSC', v3: '4 × 6 / side', sub3: 'Rest 2 min' },
    'Premier lateral agility power drill loading glute medius, adductors, and ankle stabilizers.',
    'Exploding side-to-side maximally recruits the hip abductors and adductors for cutting power and deceleration.',
    ['hips|Load deeply into the outside hip before pushing laterally.', 'feet|Drive off the full edge of the foot and glide wide.', 'knees|Stick each landing briefly with knee stacked over mid-foot.'],
    ['Hopping upward instead of covering lateral distance.', 'Letting the landing knee collapse inward across the foot.']);

  M('plyo', 'Legs', 'plyo-pogo-hop', 'Reactive Ankle Pogo Hops', 'Bodyweight', 'plyoJump', { kind: 'pogo' },
    'calves-gastroc:96 calves-soleus:93 tibialis:92 quads-inner:64 quads-outer:60 hamstrings-outer:56',
    '4 × 12–15', '90 s',
    { v1: '95', p1: 95, sub1: 'Achilles stiffness', v2: '<160 ms', p2: 97, sub2: 'Ultra-fast SSC', v3: '4 × 12–15', sub3: 'Rest 90 s' },
    'Pure Achilles tendon and gastrocnemius-soleus elastic spring training with tibialis pre-dorsiflexion.',
    'Keeping knees nearly straight isolates elastic energy storage and rapid recoil inside the Achilles tendon and plantarflexors.',
    ['feet|Pull toes up (dorsiflex) in mid-air before every contact.', 'ankles|Pop instantly off the forefoot—imagine a hot floor.', 'knees|Keep knees softly locked so the ankles act like springs.'],
    ['Bending deeply at the knees and turning it into mini-squats.', 'Dropping heels flat on the ground between hops.']);

  M('plyo', 'Legs', 'plyo-single-leg-hop', 'Single-Leg Reactive Ankle Hop', 'Bodyweight', 'plyoJump', { kind: 'singleHop' },
    'calves-soleus:96 calves-gastroc:95 tibialis:90 glute-med:86 quads-inner:74 quads-outer:72 adductors:72 hamstrings-outer:64 hamstrings-inner:64',
    '3 × 8–10 / side', '2 min',
    { v1: '94', p1: 94, sub1: 'Unilateral spring', v2: '<180 ms', p2: 95, sub2: 'High Achilles load', v3: '3 × 8–10 / side', sub3: 'Rest 2 min' },
    'Doubles elastic demand on the soleus, gastrocnemius, Achilles tendon, and glute medius.',
    'Single-leg reactive hopping builds sprint-specific ankle stiffness and lateral hip stability under elastic impact.',
    ['ankles|Strike on the forefoot and rebound crisply with minimal knee bend.', 'hips|Keep pelvis level without dropping the free hip.', 'feet|Pre-tension toes upward before every touchdown.'],
    ['Collapsing onto the heel on impact.', 'Swinging the free leg wildly to compensate for ankle stiffness.']);

  M('plyo', 'Legs', 'plyo-sprint-bound', 'Alternating Power Bound', 'Bodyweight', 'plyoJump', { kind: 'split', bound: true },
    'hamstrings-outer:94 hamstrings-inner:92 glute-max:95 hip-flexors:90 quads-center:86 calves-gastroc:90 calves-soleus:84 adductors:80 glute-med:82 tibialis:82',
    '4 × 6 / side', '2–3 min',
    { v1: '96', p1: 96, sub1: 'Sprint-stride RFD', v2: '<190 ms', p2: 94, sub2: 'Fast horizontal SSC', v3: '4 × 6 / side', sub3: 'Rest 2–3 min' },
    'Bridges plyometrics to top-speed sprinting—intense hamstring, glute, hip-flexor, and calf recoil.',
    'Forceful paw-back ground contact and high knee drive create intense eccentric-concentric hamstring and hip-flexor velocity.',
    ['hips|Drive forward off a full rear-leg extension.', 'knees|Punch the lead knee up forcefully with toe dorsiflexed.', 'feet|Strike actively underneath your center of mass.'],
    ['Overstriding far in front of your hips.', 'Dropping posture backward during flight.']);

  M('plyo', 'Legs', 'plyo-kb-swing-speed', 'Ballistic Kettlebell Swing', 'Kettlebell', 'swing', {},
    'hamstrings-outer:91 hamstrings-inner:89 glute-max:93 lower-back:92 forearms:76 upper-traps:72 lats:68 upper-abs:66 obliques:64 adductors:74',
    '4 × 10–12', '2 min',
    { v1: '92', p1: 92, sub1: 'Hip-snap RFD', v2: 'Ballistic', p2: 89, sub2: 'Posterior-chain SSC', v3: '4 × 10–12', sub3: 'Rest 2 min' },
    'Explosive hinge reversal firing hamstrings, glutes, erector spinae, and lat bracing.',
    'Catching the downward arc at the hips and reversing instantaneously develops rapid posterior-chain rate of force development.',
    ['hips|Wait until forearms touch inner thighs before hinging fast.', 'core|Snap hips violently upright and lock ribs down at the top.', 'shoulders|Keep lats packed so arms stay loose ropes.'],
    ['Squatting down instead of hinging rapidly.', 'Lifting the bell with your front delts instead of hip drive.']);

  M('plyo', 'Legs', 'plyo-shin-snap-hop', 'Quick-Snap Tibialis Toe Hops', 'Bodyweight', 'plyoJump', { kind: 'pogo', dorsiflex: true },
    'tibialis:94 calves-soleus:84 calves-gastroc:82 quads-inner:58',
    '3 × 12', '90 s',
    { v1: '89', p1: 89, sub1: 'Pre-contact snap', v2: '<170 ms', p2: 90, sub2: 'Ankle-stiffness SSC', v3: '3 × 12', sub3: 'Rest 90 s' },
    'Trains explosive dorsiflexion snap in flight to stiffen the ankle and decelerate sprint foot strike.',
    'Aggressively snapping toes skyward mid-flight primes tibialis anterior motor units for shock absorption.',
    ['feet|Pull toes violently toward your shins the instant you leave the floor.', 'ankles|Rebound softly off the balls of the feet.', 'knees|Keep knees springy and stacked over ankles.'],
    ['Letting toes point lazily downward during flight.', 'Leaning back onto the heels.']);

  // --- Upper-body push plyometrics ---
  M('plyo', 'Push', 'plyo-clap-pushup', 'Explosive Clap Push-Up', 'Bodyweight', 'plyoUpper', { kind: 'clapPush' },
    'mid-lower-chest:96 upper-chest:86 front-delts:88 triceps-lateral:92 triceps-long:82 serratus:90 upper-abs:72 lower-abs:62 forearms:66',
    '4 × 5–6', '2 min',
    { v1: '95', p1: 95, sub1: 'Upper-push RFD', v2: '<220 ms', p2: 92, sub2: 'Chest/triceps SSC', v3: '4 × 5–6', sub3: 'Rest 2 min' },
    'Flagship upper-body plyometric; explosive pectoralis, triceps, and serratus stretch-shortening rebound.',
    'Dropping briskly into the bottom and blasting hands clear off the floor trains high-velocity horizontal pushing power.',
    ['core|Lock ribs and glutes as one rigid board during launch.', 'elbows|Drop fast with control at 45° and drive explosively upward.', 'hands|Land softly with elbows slightly bent to absorb shock.'],
    ['Letting the hips sag on impact.', 'Landing with stiff locked elbows.']);

  M('plyo', 'Push', 'plyo-incline-pushup', 'Explosive Incline Box Push-Up', 'Plyo box', 'plyoUpper', { kind: 'inclinePlyo' },
    'upper-chest:93 mid-lower-chest:91 front-delts:86 triceps-lateral:86 triceps-long:78 serratus:88 upper-abs:64',
    '4 × 6–8', '90 s',
    { v1: '91', p1: 91, sub1: 'High-speed push', v2: '<200 ms', p2: 89, sub2: 'Fast upper SSC', v3: '4 × 6–8', sub3: 'Rest 90 s' },
    'Higher launch velocity and clavicular-pec line of drive with joint-friendly elevated landing.',
    'Elevating hands lowers load so you generate faster peak velocity and clean scapular punch through the upper chest and serratus.',
    ['hands|Drive hands sharply off the box edge at full speed.', 'shoulders|Punch shoulder blades around ribs at takeoff.', 'core|Keep a straight line from heels to head.'],
    ['Bouncing the chest passively off the box.', 'Flaring elbows straight out at 90°.']);

  M('plyo', 'Push', 'plyo-medball-chest-pass', 'Explosive Med-Ball Chest Pass', 'Medicine ball', 'plyoUpper', { kind: 'medChest' },
    'mid-lower-chest:94 upper-chest:92 front-delts:90 triceps-lateral:91 triceps-long:84 serratus:92 forearms:72 forearm-extensors:64 upper-abs:68 obliques:64',
    '4 × 6–8', '90 s',
    { v1: '94', p1: 94, sub1: 'Ballistic release', v2: 'Ballistic', p2: 93, sub2: 'Zero deceleration', v3: '4 × 6–8', sub3: 'Rest 90 s' },
    'True ballistic horizontal release—zero braking phase maximizes peak pectoralis, triceps, and serratus velocity.',
    'Releasing the ball removes the braking deceleration of normal benching, keeping motor units firing at peak speed through extension.',
    ['chest|Snap elbows back to pre-stretch pecs, then fire forward.', 'hands|Accelerate all the way through fingertips on release.', 'core|Brace trunk and step slightly into the throw.'],
    ['Using a ball too heavy so the throw becomes a slow push.', 'Dropping elbows below the ball.']);

  M('plyo', 'Push', 'plyo-medball-overhead-throw', 'Ballistic Overhead Med-Ball Launch', 'Medicine ball', 'plyoUpper', { kind: 'medOverhead' },
    'front-delts:96 upper-chest:88 triceps-long:93 triceps-lateral:90 serratus:88 upper-traps:86 side-delts:78 quads-outer:74 glute-max:76 upper-abs:70',
    '4 × 5–6', '2 min',
    { v1: '95', p1: 95, sub1: 'Vertical launch RFD', v2: 'Ballistic', p2: 91, sub2: 'Full-chain push', v3: '4 × 5–6', sub3: 'Rest 2 min' },
    'Explosive overhead release linking leg drive into front delts, overhead triceps long head, and upper traps.',
    'Quick dip-and-drive launches the ball skyward with maximal acceleration across anterior delts and long-head triceps.',
    ['hips|Use a crisp quarter-squat dip to initiate momentum.', 'shoulders|Extend violently upward through arms and traps.', 'core|Keep ribs stacked—do not hyperextend the lower back.'],
    ['Over-arching the lumbar spine on release.', 'Pressing slowly without leg-to-arm timing.']);

  M('plyo', 'Push', 'plyo-push-press-speed', 'Explosive Speed Push Press', 'Barbell', 'ohp', { push: 1 },
    'front-delts:94 side-delts:88 triceps-lateral:88 triceps-long:86 upper-traps:88 serratus:84 upper-chest:80 quads-outer:72 glute-max:70 calves-gastroc:68',
    '5 × 3–5', '2–3 min',
    { v1: '93', p1: 93, sub1: 'Bar velocity RFD', v2: 'Slow SSC', p2: 87, sub2: 'Dip-drive transfer', v3: '5 × 3–5', sub3: 'Rest 2–3 min' },
    'Transfers lower-body dip-drive momentum directly into explosive shoulder, trap, and triceps lockout.',
    'A sharp knee dip and forceful vertical drive lets you accelerate heavier overhead loads at ballistic velocities.',
    ['knees|Dip straight down 10–15 cm with torso completely vertical.', 'hips|Reverse instantaneously and punch bar overhead.', 'shoulders|Finish with biceps by ears and traps active.'],
    ['Dipping too slowly and losing elastic rebound.', 'Forward chest collapse during the dip.']);

  M('plyo', 'Push', 'plyo-lateral-speed-swing', 'Explosive Cable Lateral Snap', 'Cables', 'plyoUpper', { kind: 'latSnap' },
    'side-delts:94 upper-traps:82 front-delts:76 rear-delts:72 rotator-cuff:72 obliques:66 forearms:64',
    '4 × 6 / side', '90 s',
    { v1: '91', p1: 91, sub1: 'Abduction RFD', v2: 'Ballistic', p2: 86, sub2: 'Scapular-plane snap', v3: '4 × 6 / side', sub3: 'Rest 90 s' },
    'Fast lateral deltoid acceleration against constant cable tension without dumbbell inertia drop-off.',
    'Snapping the arm cleanly into the scapular plane recruits fast-twitch lateral deltoid fibers and rotator cuff braking.',
    ['shoulders|Keep shoulder blade depressed as you accelerate out.', 'elbows|Snap hand sharply to shoulder height in the scapular plane.', 'core|Stay braced—zero trunk lean away from the cable.'],
    ['Swinging your whole torso sideways.', 'Shrugging the trap up into your ear.']);

  M('plyo', 'Push', 'plyo-serratus-wall-rebound', 'Reactive Wall Push-Up Plus Hops', 'Bodyweight', 'plyoUpper', { kind: 'wallRebound' },
    'serratus:95 front-delts:78 upper-chest:76 mid-lower-chest:76 rotator-cuff:78 triceps-lateral:74 forearms:66',
    '3 × 8–10', '90 s',
    { v1: '90', p1: 90, sub1: 'Scapular rebound', v2: '<190 ms', p2: 88, sub2: 'Protraction SSC', v3: '3 × 8–10', sub3: 'Rest 90 s' },
    'Rapid scapular protraction bounce training serratus anterior and rotator cuff impact damping.',
    'Rebounding off a wall or elevated rail with near-straight elbows isolates fast-twitch serratus anterior punch.',
    ['shoulders|Allow blades to glide together slightly on touch, then punch out fast.', 'elbows|Keep elbows nearly straight with a soft shock-absorbing bend.', 'core|Maintain a solid standing plank posture.'],
    ['Turning it into a deep elbow-bending push-up.', 'Shrugging shoulders toward ears.']);

  M('plyo', 'Push', 'plyo-triceps-overhead-snap', 'Ballistic Overhead Triceps Throw', 'Medicine ball', 'plyoUpper', { kind: 'medOverhead', triceps: true },
    'triceps-long:96 triceps-lateral:91 lats:72 upper-abs:76 serratus:74 forearms:66',
    '4 × 6–8', '90 s',
    { v1: '94', p1: 94, sub1: 'Long-head stretch RFD', v2: 'Ballistic', p2: 92, sub2: 'Overhead SSC whip', v3: '4 × 6–8', sub3: 'Rest 90 s' },
    'Deep overhead stretch-shortening whip firing the biarticular triceps long head at peak speed.',
    'Cocking the medicine ball behind the head stretches the triceps long head before an explosive forward-upward whip.',
    ['elbows|Keep elbows pointed forward and high during the cocking stretch.', 'hands|Whip the ball forward-up through complete elbow extension.', 'core|Brace abs hard so the ribcage stays anchored.'],
    ['Flaring elbows wide out to the sides.', 'Arching the lower back excessively on the wind-up.']);

  // --- Upper-body pull, arms, cuff, neck & core plyometrics ---
  M('plyo', 'Pull', 'plyo-explosive-pullup', 'Explosive Plyo Pull-Up', 'Pull-up bar', 'plyoUpper', { kind: 'plyoPull' },
    'lats:96 biceps-long:88 biceps-short:86 brachialis:88 mid-traps:84 lower-traps:82 rear-delts:80 forearms:90 forearm-extensors:78 upper-abs:68',
    '4 × 4–5', '2–3 min',
    { v1: '96', p1: 96, sub1: 'Pulling RFD', v2: 'Ballistic', p2: 91, sub2: 'Bar-release pop', v3: '4 × 4–5', sub3: 'Rest 2–3 min' },
    'Maximal vertical pulling velocity firing lats, biceps, brachialis, and grip flexors simultaneously.',
    'Accelerating explosively from a dead hang until hands momentarily unweight at chest height develops elite pulling power.',
    ['shoulders|Depress shoulder blades first, then drive elbows violently down.', 'hands|Pull chest toward bar fast enough to unweight or briefly release.', 'core|Keep body hollow—no frantic leg kipping.'],
    ['Swinging knees wildly to cheat height.', 'Dropping uncontrolled into the bottom shoulder joint.']);

  M('plyo', 'Pull', 'plyo-medball-slam', 'Explosive Overhead Med-Ball Slam', 'Medicine ball', 'plyoUpper', { kind: 'medSlam' },
    'lats:94 upper-abs:95 lower-abs:88 obliques:84 triceps-long:86 rear-delts:74 lower-back:76 hip-flexors:76 glute-max:74 forearms:76',
    '4 × 6–8', '90 s',
    { v1: '95', p1: 95, sub1: 'Downward slam RFD', v2: 'Ballistic', p2: 94, sub2: 'Lat + trunk SSC', v3: '4 × 6–8', sub3: 'Rest 90 s' },
    'Full-body anterior-core & latissimus explosive triple-flexion slam with zero deceleration.',
    'Reaching tall stretches the lats and abs before violently slamming the ball into the floor with total-body power.',
    ['chest|Reach high onto balls of feet to pre-stretch abs and lats.', 'core|Whip ribs down and slam straight down between your feet.', 'hips|Drop hips back rapidly to absorb follow-through.'],
    ['Dropping the ball passively instead of accelerating into the floor.', 'Standing too far behind the ball on impact.']);

  M('plyo', 'Pull', 'plyo-speed-cable-row', 'Explosive Speed Cable Row', 'Cables', 'plyoUpper', { kind: 'speedRow' },
    'mid-traps:95 rear-delts:92 lower-traps:88 lats:86 biceps-long:80 biceps-short:80 brachialis:82 rotator-cuff:80 forearms:78 forearm-extensors:74',
    '4 × 6–8', '90 s',
    { v1: '92', p1: 92, sub1: 'Retraction RFD', v2: 'Ballistic', p2: 88, sub2: 'Rapid scap-snap', v3: '4 × 6–8', sub3: 'Rest 90 s' },
    'High-velocity horizontal retraction developing explosive mid-trap, rear-delt, and biceps pulling snap.',
    'Explosive rowing against light-to-moderate cable load trains rapid scapular retraction and fast-twitch upper-back power.',
    ['chest|Stay tall and anchored so arms and shoulder blades do the speed work.', 'elbows|Snap elbows back forcefully at 45–60° without jerking the spine.', 'shoulders|Control the return smoothly before the next explosive pull.'],
    ['Heaving the torso backward with lower-back momentum.', 'Loading too heavy so bar speed slows to a grind.']);

  M('plyo', 'Pull', 'plyo-band-pull-snap', 'Reactive Band Pull-Apart Snap', 'Band', 'plyoUpper', { kind: 'bandSnap' },
    'rear-delts:95 mid-traps:93 lower-traps:90 rotator-cuff:90 side-delts:74 forearm-extensors:72',
    '4 × 8–10', '90 s',
    { v1: '90', p1: 90, sub1: 'Deceleration RFD', v2: '<200 ms', p2: 89, sub2: 'Posterior cuff SSC', v3: '4 × 8–10', sub3: 'Rest 90 s' },
    'Trains explosive posterior shoulder and scapular braking vital for throwing and pressing health.',
    'Elastic band resistance climbs linearly at end range, training rapid rear-delt, lower-trap, and cuff firing.',
    ['shoulders|Keep shoulders down and ribs tucked.', 'hands|Rip the band apart explosively to chest touch, then rebound crisply.', 'elbows|Keep arms long with a tiny soft elbow bend.'],
    ['Shrugging upper traps toward the ears.', 'Flaring ribs forward as the band touches the chest.']);

  M('plyo', 'Pull', 'plyo-high-pull-shrug', 'Explosive Hang High Pull', 'Barbell', 'plyoUpper', { kind: 'highPull' },
    'upper-traps:97 side-delts:88 rear-delts:84 mid-traps:84 lower-traps:82 brachialis:82 forearms:86 forearm-extensors:84 glute-max:86 hamstrings-outer:82 lower-back:84 neck:76 calves-gastroc:76',
    '4 × 4–5', '2–3 min',
    { v1: '97', p1: 97, sub1: 'Triple-ext + trap RFD', v2: 'Ballistic', p2: 94, sub2: 'Olympic power pull', v3: '4 × 4–5', sub3: 'Rest 2–3 min' },
    'Unmatched explosive triple-extension shrug; peak upper-trap, forearm, and neck-stabilizer impulse.',
    'Violent hip extension paired with an immediate high-elbow shrug accelerates the barbell vertically at Olympic velocities.',
    ['hips|Hinge to mid-thigh, then snap hips vertically through the bar.', 'shoulders|Shrug explosively and drive elbows high and outside.', 'feet|Extend through ankles as the bar floats weightlessly to sternum.'],
    ['Pulling early with bent arms before hips finish extending.', 'Swinging the bar far out in front of the torso.']);

  M('plyo', 'Pull', 'plyo-cuff-ball-drop', 'Reactive 90/90 Cuff Ball Drops', 'Medicine ball', 'plyoUpper', { kind: 'cuffCatch' },
    'rotator-cuff:96 rear-delts:88 lower-traps:84 side-delts:76 forearm-extensors:82 forearms:78 mid-traps:74',
    '3 × 10 / side', '90 s',
    { v1: '91', p1: 91, sub1: 'Cuff braking RFD', v2: '<180 ms', p2: 92, sub2: 'Reactive ER catch', v3: '3 × 10 / side', sub3: 'Rest 90 s' },
    'Directly trains the infraspinatus and teres minor to absorb and reverse high-speed external rotation.',
    'Rapidly dropping and re-catching a light plyo ball at 90° abduction builds reactive rotator-cuff deceleration.',
    ['elbows|Hold elbow pinned at shoulder height bent to 90°.', 'hands|Drop and snatch the light ball back up instantaneously.', 'shoulders|Keep shoulder blade stable against the ribcage.'],
    ['Dropping the elbow below shoulder level.', 'Using a heavy weight that overloads the shoulder capsule.']);

  M('plyo', 'Pull', 'plyo-biceps-speed-curl', 'Explosive Band Speed Curl', 'Cables', 'plyoUpper', { kind: 'speedCurl' },
    'biceps-long:93 biceps-short:94 brachialis:90 forearms:84 forearm-extensors:74',
    '4 × 6–8', '90 s',
    { v1: '90', p1: 90, sub1: 'Elbow-flexion RFD', v2: 'Ballistic', p2: 87, sub2: 'Fast biceps whip', v3: '4 × 6–8', sub3: 'Rest 90 s' },
    'Rapid elbow-flexion snap recruiting high-threshold fast-twitch fibers in both biceps heads and brachialis.',
    'Accelerating light-to-moderate cable resistance rapidly trains fast-twitch biceps motor units without swinging the torso.',
    ['elbows|Keep elbows fixed beside your ribs throughout the snap.', 'hands|Whip forearms up with maximal intent, then lower smoothly.', 'core|Brace abs to eliminate lower-back sway.'],
    ['Heaving the hips forward to start the curl.', 'Bouncing aggressively off fully locked elbow joints.']);

  M('plyo', 'Pull', 'plyo-hammer-cable-snap', 'Explosive Hammer Grip Snap', 'Cables', 'plyoUpper', { kind: 'speedCurl', hammer: true },
    'brachialis:95 biceps-long:88 biceps-short:80 forearms:90 forearm-extensors:88',
    '4 × 6–8', '90 s',
    { v1: '91', p1: 91, sub1: 'Neutral-grip RFD', v2: 'Ballistic', p2: 88, sub2: 'Brachioradialis pop', v3: '4 × 6–8', sub3: 'Rest 90 s' },
    'Neutral-grip ballistic flexion firing the brachialis, brachioradialis, and wrist extensors.',
    'A neutral thumb-up grip aligns maximal explosive elbow flexion directly along the brachialis and forearm bellies.',
    ['wrists|Lock wrists neutral and rigid through the entire snap.', 'elbows|Drive thumbs rapidly toward front delts with elbows still.', 'core|Keep torso upright and silent.'],
    ['Curling wrists inward instead of snapping at the elbow.', 'Swinging shoulders backward.']);

  M('plyo', 'Pull', 'plyo-wrist-ball-catch', 'Reactive Forearm Drop & Snatch', 'Kettlebell', 'plyoUpper', { kind: 'wristSnap' },
    'forearms:96 forearm-extensors:95 brachialis:76 biceps-short:64',
    '4 × 8 / side', '60 s',
    { v1: '92', p1: 92, sub1: 'Grip-clench RFD', v2: '<150 ms', p2: 91, sub2: 'Fast finger/wrist SSC', v3: '4 × 8 / side', sub3: 'Rest 60 s' },
    'Develops instantaneous finger-flexor and wrist-extensor braking force for grappling and barbell grip.',
    'Releasing and re-snatching a light weight in mid-air forces maximal rate of force development across the forearm bellies.',
    ['hands|Pop the weight slightly upward, open fingers briefly, and crush the catch.', 'wrists|Snap wrist neutral immediately on impact—do not let it bend down.', 'elbows|Keep elbow softly bent at 90° beside your side.'],
    ['Catching with a limp flexed wrist.', 'Using a weight too heavy to control cleanly.']);

  M('plyo', 'Core', 'plyo-rotational-medball-throw', 'Explosive Rotational Med-Ball Throw', 'Medicine ball', 'plyoUpper', { kind: 'medRot' },
    'obliques:97 upper-abs:84 lower-abs:80 glute-max:82 glute-med:80 adductors:76 lats:72 rear-delts:70 front-delts:72 lower-back:72',
    '4 × 5 / side', '2 min',
    { v1: '97', p1: 97, sub1: 'Rotational RFD', v2: 'Ballistic', p2: 95, sub2: 'Hip-to-trunk whip', v3: '4 × 5 / side', sub3: 'Rest 2 min' },
    'Gold-standard rotational power drill whipping ground force through hips and obliques.',
    'Coiling into the back hip and unleashing a rotational throw produces peak oblique angular velocity.',
    ['hips|Load back hip first, then pivot rear foot forcefully into the throw.', 'core|Whip torso around a tall spine—release explosively at chest height.', 'feet|Stay grounded through lead foot to block and transfer torque.'],
    ['Swinging only the arms without hip pivot.', 'Rounding the lower back during the wind-up.']);

  M('plyo', 'Core', 'plyo-explosive-vup', 'Explosive Med-Ball V-Snap', 'Medicine ball', 'vup', {},
    'upper-abs:94 lower-abs:95 hip-flexors:92 quads-center:82 obliques:74 serratus:66',
    '4 × 6–8', '90 s',
    { v1: '92', p1: 92, sub1: 'Trunk-snap RFD', v2: 'Fast SSC', p2: 89, sub2: 'Anterior-chain snap', v3: '4 × 6–8', sub3: 'Rest 90 s' },
    'Rapid elastic jackknife snapping upper abs, lower abs, and hip flexors together simultaneously.',
    'Opening into a taut hollow stretch pre-loads the entire anterior chain before an explosive midline fold.',
    ['lowerback|Keep lumbar spine pressed toward the mat at the bottom.', 'core|Snap ribs and straight legs simultaneously to touch overhead.', 'hips|Control the opening stretch without collapsing flat.'],
    ['Arching the lower back off the mat at full extension.', 'Bending knees heavily to reduce leverage.']);

  M('plyo', 'Core', 'plyo-back-ext-throw', 'Explosive Med-Ball Back-Ext Toss', 'Medicine ball', 'plyoUpper', { kind: 'backToss' },
    'lower-back:95 glute-max:88 hamstrings-outer:84 hamstrings-inner:82 mid-traps:78 lower-traps:82 upper-traps:84 rear-delts:76 neck:82',
    '4 × 5–6', '2 min',
    { v1: '93', p1: 93, sub1: 'Posterior-chain RFD', v2: 'Ballistic', p2: 90, sub2: 'Full-back extension', v3: '4 × 5–6', sub3: 'Rest 2 min' },
    'Explosive posterior-chain toss firing erector spinae, glutes, lower/upper traps, and cervical extensors.',
    'Reversing rapidly from a hinged hip stretch into an upward-overhead toss develops crisp spinal-extensor power.',
    ['hips|Hinge rapidly back between knees, then explode hips forward.', 'lowerback|Snap to a tall neutral extension—never crank into painful hyperextension.', 'head|Keep neck aligned and braced through the launch.'],
    ['Hyperextending the lumbar spine at release.', 'Rounding the back during the downward scoop.']);

  M('plyo', 'Pull', 'plyo-neck-reactive-catch', 'Reactive Band Neck Deceleration', 'Band', 'plyoUpper', { kind: 'neckReact' },
    'neck:94 upper-traps:78 mid-traps:62 lower-back:54',
    '3 × 8 / dir', '90 s',
    { v1: '88', p1: 88, sub1: 'Cervical braking RFD', v2: '<180 ms', p2: 86, sub2: 'Anti-whiplash reflex', v3: '3 × 8 / dir', sub3: 'Rest 90 s' },
    'Builds reactive neck stiffening to stabilize the head during contact sports and explosive landings.',
    'Quick light-band perturbations train deep and superficial neck muscles to fire reflexively and lock head posture.',
    ['head|Pack chin gently and maintain a tall neutral cervical spine.', 'shoulders|Keep shoulders down and relaxed away from the ears.', 'core|Absorb crisp light tugs without letting the head whip.'],
    ['Using heavy jerky resistance that strains cervical discs.', 'Jutting the chin forward.']);

  M('plyo', 'Push', 'plyo-plyo-dip-pop', 'Explosive Dip Bar Pop', 'Dip bars', 'plyoUpper', { kind: 'dipPop' },
    'triceps-lateral:95 triceps-long:88 mid-lower-chest:90 front-delts:84 serratus:82 forearms:72',
    '4 × 5', '2 min',
    { v1: '93', p1: 93, sub1: 'Lockout RFD', v2: '200–260 ms', p2: 90, sub2: 'Vertical-push SSC', v3: '4 × 5', sub3: 'Rest 2 min' },
    'Explosive vertical pressing rebound biasing outer triceps and lower chest without leaving the rails.',
    'A crisp controlled drop followed by maximal upward thrust accelerates the torso so hands nearly unweight at lockout.',
    ['elbows|Drop briskly to 90° elbow bend, then punch violently upright.', 'shoulders|Keep shoulders packed down—never shrug on impact.', 'core|Stay tight and vertical for triceps bias.'],
    ['Dropping deep past shoulder comfort at high speed.', 'Swinging legs forward to create fake momentum.']);

  M('plyo', 'Pull', 'plyo-prone-y-snap', 'Explosive Prone Y-W Snap', 'Dumbbells', 'plyoUpper', { kind: 'ySnap' },
    'lower-traps:94 mid-traps:88 rear-delts:88 rotator-cuff:84 upper-traps:74 lower-back:70 neck:78',
    '3 × 8', '90 s',
    { v1: '89', p1: 89, sub1: 'Scapular snap RFD', v2: 'Ballistic', p2: 86, sub2: 'Overhead-control SSC', v3: '3 × 8', sub3: 'Rest 90 s' },
    'Fast-twitch lower-trap and rear-delt upward-rotation drill for explosive overhead athletics.',
    'Light explosive Y-snaps train the lower trapezius to fire rapidly and anchor the scapula during overhead throws.',
    ['shoulders|Draw shoulder blades down and back before every rapid lift.', 'hands|Snap thumbs upward into a 120° Y, then catch smoothly.', 'head|Keep forehead neutral—avoid craning your chin.'],
    ['Using dumbbells too heavy so upper traps hijack the motion.', 'Swinging the chest off the bench.']);

  M('plyo', 'Core', 'plyo-mountain-sprint', 'Explosive Mountain Climber Switch', 'Bodyweight', 'climber', {},
    'hip-flexors:93 lower-abs:91 upper-abs:86 serratus:86 obliques:82 quads-center:82 front-delts:72 calves-gastroc:70',
    '4 × 10 / side', '90 s',
    { v1: '91', p1: 91, sub1: 'Hip-switch RFD', v2: '<180 ms', p2: 90, sub2: 'Fast plank SSC', v3: '4 × 10 / side', sub3: 'Rest 90 s' },
    'Rapid alternating knee-drive sprint mechanics under upper-body plank loading.',
    'Explosive mid-air foot switches train sprint hip-flexor turnover while serratus and abs hold trunk rigidity.',
    ['shoulders|Push floor away hard to keep serratus engaged.', 'hips|Keep hips flat—avoid bouncing up and down.', 'knees|Switch knees explosively in mid-air like sprinter starts.'],
    ['Piking hips high into a tent.', 'Slamming toes lazily instead of driving knees forward.']);

  // =========================================================================
  // STABILIZATION (38 exercises — joint control, co-contraction, anti-rotation)
  // =========================================================================

  // --- Upper push & shoulder stabilization ---
  M('stab', 'Push', 'stab-bottoms-up-kb-press', 'Bottoms-Up Kettlebell Press', 'Kettlebell', 'stabMove', { kind: 'bottomsUp' },
    'front-delts:94 side-delts:90 rotator-cuff:95 serratus:92 upper-chest:78 triceps-lateral:82 triceps-long:78 forearms:94 forearm-extensors:92 obliques:84 upper-abs:80',
    '3 × 6–8 / side', '90 s',
    { v1: '95', p1: 95, sub1: 'Cuff + grip co-act', v2: 'Instability', p2: 96, sub2: 'Inverted KB balance', v3: '3 × 6–8 / side', sub3: 'Tempo 3-1-2' },
    'Forces reflexive rotator-cuff centration, grip crush, and oblique bracing on every millimetre of the press.',
    'Balancing an upside-down kettlebell triggers immediate irradiation from forearm flexors straight into the rotator cuff and serratus.',
    ['wrists|Crush the handle and keep forearm strictly vertical under the bell.', 'shoulders|Pack shoulder blade down and press smoothly in the scapular plane.', 'core|Brace abs and glutes so ribs never flare.'],
    ['Letting the wrist break backward.', 'Rushing the rep so the bell flops sideways.']);

  M('stab', 'Push', 'stab-half-kneeling-landmine', 'Half-Kneeling Single-Arm Landmine Press', 'Landmine', 'stabMove', { kind: 'kneelLandmine' },
    'upper-chest:92 front-delts:92 serratus:94 triceps-lateral:82 triceps-long:76 mid-lower-chest:80 obliques:88 glute-med:82 glute-max:78 upper-abs:80',
    '3 × 8–10 / side', '90 s',
    { v1: '93', p1: 93, sub1: 'Scapular + trunk', v2: 'Anti-Rotation', p2: 91, sub2: 'Half-kneeling base', v3: '3 × 8–10 / side', sub3: 'Tempo 3-1-2' },
    'Unilateral upward reach synchronizing upper chest, serratus protraction, and half-kneeling hip stability.',
    'Narrow half-kneeling stance challenges glute medius and obliques while the arc trains smooth serratus upward rotation.',
    ['hips|Squeeze down-knee glute to lock pelvis level.', 'shoulders|Reach long at the top so the shoulder blade wraps smoothly.', 'core|Resist leaning sideways away from the bar.'],
    ['Over-arching the lower back as the arm extends.', 'Letting the front knee drift inward.']);

  M('stab', 'Push', 'stab-plank-shoulder-tap', 'Plank Anti-Rotation Shoulder Taps', 'Bodyweight', 'stabMove', { kind: 'shoulderTap' },
    'mid-lower-chest:84 upper-chest:78 front-delts:88 serratus:94 triceps-lateral:84 triceps-long:78 upper-abs:90 lower-abs:88 obliques:94 glute-max:76 glute-med:78',
    '3 × 8–10 / side', '75 s',
    { v1: '93', p1: 93, sub1: '3-point co-contraction', v2: 'Anti-Rotation', p2: 94, sub2: 'Zero hip sway', v3: '3 × 8–10 / side', sub3: 'Slow 2s tap' },
    'Three-point closed-chain stabilization loading chest, triceps, serratus, and anti-rotation obliques.',
    'Lifting one hand cuts support by a quarter, demanding silent pelvic control and strong single-arm shoulder stability.',
    ['hips|Imagine balancing a full glass of water on your lower back.', 'shoulders|Push the stance hand actively into the floor.', 'core|Exhale and brace obliques before lifting each hand.'],
    ['Twisting the pelvis open every time a hand lifts.', 'Rushing taps quickly instead of controlling each shift.']);

  M('stab', 'Push', 'stab-single-arm-db-bench', 'Single-Arm Dumbbell Bench Press', 'Dumbbells', 'press', { impl: 'db', one: true, w: 0.36, touch: [1.28, 0.13] },
    'mid-lower-chest:93 upper-chest:84 front-delts:84 triceps-lateral:84 triceps-long:74 obliques:90 upper-abs:82 glute-max:74 glute-med:72 serratus:82',
    '3 × 8–10 / side', '90 s',
    { v1: '92', p1: 92, sub1: 'Asymmetric press', v2: 'Anti-Rotation', p2: 92, sub2: 'Unilateral bench load', v3: '3 × 8–10 / side', sub3: 'Tempo 3-1-2' },
    'Asymmetric chest pressing forcing heavy contralateral oblique and glute bracing to prevent rolling off the bench.',
    'Pressing only one side creates strong rotational torque across the trunk while each pec and shoulder stabilizes independently.',
    ['feet|Drive both feet firmly into the floor to anchor your hips.', 'core|Lock abs and obliques so both shoulder blades stay flat on the pad.', 'elbows|Lower with slow control and press smoothly without leaning.'],
    ['Rolling your torso toward the loaded dumbbell.', 'Dropping the free arm out wide to cheat balance.']);

  M('stab', 'Push', 'stab-scap-wall-slide', 'Serratus Forearm Wall Slide', 'Bodyweight', 'stabMove', { kind: 'wallSlide' },
    'serratus:96 lower-traps:94 rotator-cuff:90 mid-traps:82 front-delts:78 side-delts:76 upper-chest:68 upper-abs:70',
    '3 × 10–12', '60 s',
    { v1: '94', p1: 94, sub1: 'Scapular rhythm', v2: 'Upward Rotation', p2: 93, sub2: 'Overhead control', v3: '3 × 10–12', sub3: 'Tempo 3-2-3' },
    'Premier scapulothoracic stability drill pairing serratus anterior with lower traps without upper-trap takeover.',
    'Sliding forearms upward with light outward pressure teaches clean scapular upward rotation and posterior tilt.',
    ['shoulders|Push forearms gently into the wall to engage serratus.', 'core|Keep ribs knitted down—never flare your lower back.', 'hands|Slide smoothly overhead without shrugging into your ears.'],
    ['Arching the lower back to fake overhead range.', 'Letting elbows flare wide off the wall.']);

  M('stab', 'Push', 'stab-waiters-walk', 'Single-Arm Overhead Waiter’s Carry', 'Kettlebell', 'carry', { one: true, over: true },
    'side-delts:92 front-delts:90 rotator-cuff:94 upper-traps:92 lower-traps:86 serratus:92 triceps-long:88 triceps-lateral:86 obliques:92 glute-med:86 forearms:88 forearm-extensors:84 upper-abs:82 lower-back:78',
    '3 × 25–35 m / side', '90 s',
    { v1: '95', p1: 95, sub1: 'Overhead stability', v2: 'Gait Perturbation', p2: 95, sub2: 'Dynamic cuff + core', v3: '3 × 30 m / side', sub3: 'Slow controlled steps' },
    'Every footstep perturbs the overhead shoulder, firing rotator cuff, delts, triceps, serratus, and lateral core.',
    'Walking with one arm locked overhead forces continuous reflexive micro-corrections across the entire shoulder girdle and trunk.',
    ['shoulders|Pack the shoulder down into the socket while reaching tall.', 'core|Keep ribs stacked directly over pelvis—zero side-bend.', 'feet|Walk heel-to-toe smoothly without rushing.'],
    ['Leaning sideways away from the bell.', 'Allowing the elbow to bend or ribs to flare.']);

  M('stab', 'Push', 'stab-cuff-90-90-control', 'Cable 90/90 External Rotation Control', 'Cables', 'cuff', { dir: 'ext', high: true },
    'rotator-cuff:97 rear-delts:88 lower-traps:86 mid-traps:82 side-delts:78 forearm-extensors:74',
    '3 × 10–12 / side', '60 s',
    { v1: '96', p1: 96, sub1: 'Glenohumeral centration', v2: 'Rotational', p2: 94, sub2: '90° abducted cuff', v3: '3 × 10–12 / side', sub3: 'Tempo 3-2-3' },
    'Directly stabilizes the humeral head at 90° abduction—the exact position where overhead injuries occur.',
    'Slow external rotation at shoulder height trains infraspinatus and teres minor while lower traps anchor the scapula.',
    ['elbows|Keep elbow fixed at shoulder height like a door hinge.', 'shoulders|Draw shoulder blade gently back and down.', 'wrists|Rotate smoothly upright and pause 2 seconds before lowering.'],
    ['Letting the elbow drop or drift forward.', 'Arching the upper back to gain fake rotation.']);

  M('stab', 'Push', 'stab-leaning-side-raise-control', 'Split-Stance Cable Lateral Stability', 'Cables', 'leanRaise', { lean: 8 },
    'side-delts:94 rotator-cuff:86 upper-traps:78 obliques:82 glute-med:78 front-delts:74 rear-delts:74',
    '3 × 10–12 / side', '60 s',
    { v1: '91', p1: 91, sub1: 'Scapular-plane ctrl', v2: 'Anti-Lateral', p2: 88, sub2: 'Constant cable tension', v3: '3 × 10–12 / side', sub3: 'Tempo 3-2-3' },
    'Slow scapular-plane abduction balancing lateral deltoid output with supraspinatus centration and oblique bracing.',
    'Controlling a horizontal cable line through slow pauses stabilizes the humeral head and eliminates upper-trap dominance.',
    ['shoulders|Initiate gently without hiking the shoulder blade.', 'elbows|Pause 2 seconds at shoulder height in a 30° forward plane.', 'core|Keep trunk tall and motionless against the side pull.'],
    ['Leaning away from the stack to swing the handle.', 'Shrugging the trap at the top.']);

  M('stab', 'Push', 'stab-pushup-plus-control', 'Slow Push-Up Plus Protraction', 'Bodyweight', 'pushupPlus', {},
    'serratus:97 mid-lower-chest:84 upper-chest:78 front-delts:82 triceps-lateral:80 upper-abs:82 lower-abs:78 rotator-cuff:78',
    '3 × 12–15', '60 s',
    { v1: '95', p1: 95, sub1: 'Scapular tracking', v2: 'Closed-Chain', p2: 92, sub2: 'Serratus control', v3: '3 × 12–15', sub3: 'Tempo 2-2-2' },
    'Gold-standard closed-chain scapular stability exercise eliminating winging under pressing loads.',
    'Gliding the shoulder blades smoothly around the ribcage with straight elbows isolates serratus anterior control.',
    ['elbows|Keep elbows locked straight throughout every rep.', 'shoulders|Sink chest smoothly between blades, then push tall and hold 2s.', 'core|Maintain neutral pelvis—no lumbar sag.'],
    ['Bending elbows like a mini push-up.', 'Rounding the neck downward as you protract.']);

  M('stab', 'Push', 'stab-triceps-split-overhead', 'Split-Stance Single-Arm Overhead Extension', 'Cables', 'arc', { s: [0.08, 1, -0.32], e: [0.08, 1, 0.14], flex: [110, 12], load: 'cable', pulley: [-0.30, 0.42, -0.78], body: 'split', lean: 14, side: 0 },
    'triceps-long:94 triceps-lateral:88 obliques:84 upper-abs:80 serratus:80 rotator-cuff:78 glute-med:74',
    '3 × 10–12 / side', '75 s',
    { v1: '91', p1: 91, sub1: 'Overhead elbow ctrl', v2: 'Anti-Extension', p2: 89, sub2: 'Split-stance trunk', v3: '3 × 10–12 / side', sub3: 'Tempo 3-1-2' },
    'Combines long-head triceps tracking with anti-extension rib control and single-arm shoulder stability.',
    'Resisting a single behind-body cable overhead forces the abs, obliques, and rotator cuff to stabilize while the elbow extends.',
    ['elbows|Anchor upper arm stationary beside your ear.', 'core|Pull ribs down so your lower back never hyperextends.', 'feet|Press evenly through the split stance.'],
    ['Flaring the elbow outward under fatigue.', 'Arching the spine backward to finish lockout.']);

  M('stab', 'Push', 'stab-renegade-row', 'Anti-Rotation Renegade Row', 'Dumbbells', 'renegade', {},
    'lats:90 mid-traps:88 rear-delts:84 obliques:96 upper-abs:92 lower-abs:88 serratus:88 mid-lower-chest:78 triceps-lateral:84 biceps-long:78 forearms:86',
    '3 × 6–8 / side', '90 s',
    { v1: '95', p1: 95, sub1: 'Full-body bracing', v2: 'Anti-Rotation', p2: 96, sub2: '3-point loaded row', v3: '3 × 6–8 / side', sub3: 'Zero hip shift' },
    'Demands intense diagonal co-contraction from stance chest/serratus/triceps across obliques to rowing lats.',
    'Rowing a dumbbell from a plank challenges rotational core control and closed-chain shoulder stability simultaneously.',
    ['feet|Set feet slightly wider than shoulders for anti-rotation leverage.', 'hips|Keep both hip bones pointing straight at the floor.', 'shoulders|Press the support hand firmly into the dumbbell as you row.'],
    ['Opening the hips sideways as the weight comes up.', 'Jerking the dumbbell instead of controlling the pull.']);

  // --- Upper pull, back, arms & neck stabilization ---
  M('stab', 'Pull', 'stab-scapular-pullup', 'Controlled Scapular Pull-Up', 'Pull-up bar', 'scapPull', {},
    'lower-traps:96 lats:90 mid-traps:86 rotator-cuff:86 forearms:92 forearm-extensors:80 upper-abs:74 serratus:74',
    '3 × 10–12', '75 s',
    { v1: '94', p1: 94, sub1: 'Overhead depression', v2: 'Scapular Control', p2: 93, sub2: 'Straight-arm pack', v3: '3 × 10–12', sub3: '2s top pause' },
    'Teaches active shoulder-blade depression and lower-trap engagement to protect shoulders during hanging work.',
    'Drawing the body up purely by depressing the shoulder blades wakes up the lower traps and stabilizes the overhead glenohumeral joint.',
    ['elbows|Keep arms completely straight from start to finish.', 'shoulders|Pull shoulder blades down into your back pockets and pause 2s.', 'core|Keep legs quiet and ribs tucked.'],
    ['Bending the elbows to pull higher.', 'Arching the lower back and swinging feet.']);

  M('stab', 'Pull', 'stab-half-kneeling-pulldown', 'Half-Kneeling Single-Arm Lat Pulldown', 'Cables', 'kneelPulldown', {},
    'lats:94 lower-traps:86 mid-traps:84 biceps-long:82 biceps-short:80 brachialis:80 obliques:88 glute-med:82 upper-abs:78 rotator-cuff:78',
    '3 × 10–12 / side', '75 s',
    { v1: '92', p1: 92, sub1: 'Lat + lateral core', v2: 'Anti-Lateral', p2: 90, sub2: 'Half-kneeling line', v3: '3 × 10–12 / side', sub3: 'Tempo 3-1-2' },
    'Single-arm vertical pulling on an unstable narrow kneeling base, locking lat drive to glute-med and oblique control.',
    'Pulling on one side without a thigh pad forces the obliques and hip stabilizers to resist side-bending on every rep.',
    ['hips|Squeeze down-knee glute and stay tall through the torso.', 'elbows|Drive elbow cleanly toward your hip without crunching sideways.', 'shoulders|Let the shoulder blade glide smoothly up at the top.'],
    ['Leaning sideways into the pull.', 'Shrugging shoulder forward at the bottom.']);

  M('stab', 'Pull', 'stab-staggered-single-row', 'Staggered-Stance Single-Arm Cable Row', 'Cables', 'cableRow', { one: true },
    'mid-traps:94 lats:92 rear-delts:88 lower-traps:86 obliques:90 glute-med:80 biceps-long:78 brachialis:80 rotator-cuff:82 lower-back:76',
    '3 × 10–12 / side', '75 s',
    { v1: '93', p1: 93, sub1: 'Anti-rot row', v2: 'Anti-Rotation', p2: 92, sub2: 'Standing unilateral', v3: '3 × 10–12 / side', sub3: 'Tempo 3-1-2' },
    'Trains thoracic stability and clean scapular retraction while obliques resist asymmetrical horizontal pull.',
    'Rowing standing on one side without chest support challenges rotational trunk control from the ground up.',
    ['core|Keep sternum pointed straight ahead—do not twist open.', 'shoulders|Allow controlled protraction, then retract smoothly to mid-ribs.', 'feet|Stay grounded evenly across the split stance.'],
    ['Rotating the torso to yank the handle back.', 'Hunching the upper trap toward the neck.']);

  M('stab', 'Pull', 'stab-prone-ytw-control', 'Prone Incline Y-T-W Scapular Control', 'Dumbbells', 'proneRow', { th: 38, wide: true },
    'lower-traps:96 mid-traps:95 rear-delts:94 rotator-cuff:92 upper-traps:74 lower-back:72 neck:76',
    '3 × 8–10', '60 s',
    { v1: '95', p1: 95, sub1: 'Posterior girdle', v2: 'Scapular Control', p2: 94, sub2: 'Multi-angle pause', v3: '3 × 8–10', sub3: '2s pause at top' },
    'Precision scapular-stabilizer endurance across lower traps, rhomboids, rear delts, and posterior cuff.',
    'Light high-control pauses on an incline pad isolate deep scapular stabilizers that prevent impingement.',
    ['chest|Keep chest resting quietly against the pad.', 'shoulders|Set blades down and back before lifting arms.', 'hands|Pause 2 full seconds at the top with thumbs turned up.'],
    ['Using heavy weights and shrugging.', 'Lifting your chest off the bench to swing the weights up.']);

  M('stab', 'Pull', 'stab-suitcase-carry', 'Heavy Suitcase Anti-Tilt Carry', 'Kettlebell', 'carry', { one: true },
    'obliques:96 upper-traps:94 forearms:95 forearm-extensors:90 glute-med:90 lower-back:86 mid-traps:80 brachialis:76 calves-soleus:74',
    '3 × 30–40 m / side', '90 s',
    { v1: '95', p1: 95, sub1: 'Anti-lateral-flexion', v2: 'Single-Leg Gait', p2: 95, sub2: 'QL + glute medius', v3: '3 × 35 m / side', sub3: 'Tall upright walk' },
    'Asymmetric carry maximally stabilizing the lateral spine, upper traps, forearm grip, and walking glute medius.',
    'Carrying weight on one side only forces the opposite obliques, QL, and glute medius to keep your spine strictly vertical.',
    ['shoulders|Keep both shoulders dead level—do not lean away from the weight.', 'hands|Grip hard and keep the weight a few centimetres off your thigh.', 'core|Walk slowly and quietly with tall posture.'],
    ['Leaning away from the bell like a counterweight.', 'Letting the loaded shoulder droop downward.']);

  M('stab', 'Pull', 'stab-single-leg-curl-control', 'Single-Leg Stance Alternating DB Curl', 'Dumbbells', 'curl', { load: 'db', stand: true },
    'biceps-long:91 biceps-short:92 brachialis:88 forearms:84 glute-med:82 calves-soleus:78 obliques:78 upper-abs:74',
    '3 × 8–10 / side', '75 s',
    { v1: '88', p1: 88, sub1: 'Elbow + pelvic ctrl', v2: 'Anti-Sway', p2: 86, sub2: 'Strict tempo curl', v3: '3 × 8–10 / side', sub3: 'Tempo 3-1-3' },
    'Removes momentum completely, pairing strict biceps/brachialis tracking with anti-sway trunk and hip control.',
    'Controlling a slow eccentric curl while locking pelvis and ribcage still exposes and eliminates compensatory torso swing.',
    ['elbows|Pin elbows quietly at your ribs—zero forward drift.', 'core|Squeeze glutes and abs so shoulders never lean back.', 'wrists|Keep wrists flat and supinate smoothly on the way up.'],
    ['Swinging hips to initiate the curl.', 'Dropping the weight fast on the lowering phase.']);

  M('stab', 'Pull', 'stab-hammer-balance-curl', 'Strict Cross-Body Hammer Control', 'Dumbbells', 'curl', { load: 'db', hammer: true, stand: true },
    'brachialis:94 biceps-long:88 forearms:90 forearm-extensors:90 rotator-cuff:72 obliques:76',
    '3 × 10 / side', '75 s',
    { v1: '90', p1: 90, sub1: 'Elbow-wrist axis', v2: 'Joint Alignment', p2: 88, sub2: 'Neutral-grip ctrl', v3: '3 × 10 / side', sub3: 'Tempo 3-1-3' },
    'Aligns elbow and wrist joint stability across brachialis, brachioradialis, and forearm extensors.',
    'Slow neutral-grip curls with zero wrist deviation train the elbow flexors and forearm stabilizers as a clean unit.',
    ['wrists|Keep knuckles strictly in line with the forearm bone.', 'elbows|Hold upper arm vertical with a 1-second pause at 90°.', 'shoulders|Keep shoulders level and packed down.'],
    ['Cocking the wrist inward under load.', 'Using body sway to lift the dumbbell.']);

  M('stab', 'Pull', 'stab-wrist-pronation-control', 'Controlled Forearm Pronation/Supination', 'Dumbbell', 'wristCurl', { palm: 'down', load: 'db' },
    'forearm-extensors:95 forearms:94 brachialis:78',
    '3 × 12–15 / side', '60 s',
    { v1: '92', p1: 92, sub1: 'Radioulnar control', v2: 'Rotational', p2: 91, sub2: 'Tendon-safe lever', v3: '3 × 12–15 / side', sub3: 'Tempo 3-1-3' },
    'Balances wrist flexors and extensors to stabilize the elbow and wrist against tennis/golfer elbow overload.',
    'Slow controlled rotation against an offset lever strengthens deep forearm stabilizers and wrist tendon resilience.',
    ['elbows|Anchor forearm firmly flat on the bench or thigh.', 'wrists|Rotate slowly through full comfortable range without jerking.', 'hands|Keep grip steady and control the end-range turnaround.'],
    ['Letting gravity slam the weight into end-range twist.', 'Using too heavy a dumbbell and shrugging the shoulder.']);

  M('stab', 'Pull', 'stab-neck-chin-tuck', 'Deep Cervical Flexor Control', 'Bodyweight', 'stabMove', { kind: 'chinTuck' },
    'neck:96 upper-traps:72 mid-traps:66 upper-abs:54',
    '3 × 10–12', '60 s',
    { v1: '94', p1: 94, sub1: 'Deep neck stabilizers', v2: 'Cervical Alignment', p2: 93, sub2: 'Postural control', v3: '3 × 10–12', sub3: '3s top hold' },
    'Activates deep neck flexors to centrate cervical posture and offload chronically tight upper traps.',
    'Nodding the chin gently before hovering the head 1 cm off the floor builds deep cervical control without superficial straining.',
    ['head|Make a subtle double-chin nod first, then hover just off the mat.', 'shoulders|Keep shoulders wide and relaxed on the floor.', 'core|Breathe calmly through your nose during each 3-second hold.'],
    ['Jutting the chin upward toward the ceiling.', 'Lifting the shoulders off the mat like a sit-up.']);

  M('stab', 'Pull', 'stab-band-neck-control', '4-Way Banded Cervical Stabilization', 'Band', 'neckMachine', {},
    'neck:95 upper-traps:78 mid-traps:66 lower-traps:64',
    '3 × 10 / dir', '60 s',
    { v1: '93', p1: 93, sub1: 'Multi-axis neck ctrl', v2: '4-Way Resistance', p2: 92, sub2: 'Anti-tilt balance', v3: '3 × 10 / dir', sub3: 'Tempo 3-2-3' },
    'Trains steady multi-directional cervical stabilization against smooth elastic load.',
    'Holding tall neutral neck alignment while stepping into subtle band tension strengthens deep cervical stabilizers safely.',
    ['head|Keep ears directly above shoulders—never jut the chin.', 'shoulders|Drop shoulders down away from your jaw.', 'core|Step smoothly out and pause 2 seconds with zero head drift.'],
    ['Tipping the head sideways toward the band.', 'Tensing the jaw and shrugging the upper traps.']);

  M('stab', 'Pull', 'stab-supinated-preacher-control', 'Slow-Eccentric Single-Arm Preacher Control', 'Dumbbells', 'preacherCurl', { load: 'db', one: true },
    'biceps-short:95 biceps-long:88 brachialis:86 forearms:84',
    '3 × 8–10 / side', '75 s',
    { v1: '91', p1: 91, sub1: 'Inner-biceps tracking', v2: 'Braced Tempo', p2: 90, sub2: '4s eccentric control', v3: '3 × 8–10 / side', sub3: 'Tempo 4-1-2' },
    'Locks the humerus against a pad to refine unilateral short-head biceps and distal tendon tracking.',
    'A slow 4-second unilateral lowering phase stabilizes the elbow-wrist axis and corrects left-to-right asymmetries.',
    ['elbows|Anchor the back of your arm steadily against the pad.', 'wrists|Keep wrist flat and fully supinated through the 4-second descent.', 'shoulders|Keep shoulder blade quiet—do not roll forward.'],
    ['Bouncing out of full elbow extension.', 'Flexing the wrist inward to shorten the lever.']);

  // --- Core stabilization ---
  M('stab', 'Core', 'stab-pallof-press', 'Anti-Rotation Cable Pallof Press', 'Cables', 'pallof', {},
    'obliques:97 upper-abs:91 lower-abs:88 glute-med:80 glute-max:76 serratus:78 rotator-cuff:72 lower-back:74',
    '3 × 10 / side', '75 s',
    { v1: '96', p1: 96, sub1: 'Anti-rotation brace', v2: 'Anti-Rotation', p2: 97, sub2: 'Increasing lever', v3: '3 × 10 / side', sub3: '2s extended pause' },
    'Gold-standard anti-rotation drill; extending the arms lengthens the rotational lever across obliques and abs.',
    'Pressing the cable straight out magnifies rotational torque, forcing 360° trunk co-contraction with zero spinal twist.',
    ['hands|Press straight out from the center of your sternum—zero drift.', 'core|Exhale and lock ribs down as arms reach full extension.', 'hips|Keep knees soft and pelvis squared straight forward.'],
    ['Letting the cable pull hands toward the pulley.', 'Shrugging shoulders up around the neck.']);

  M('stab', 'Core', 'stab-dead-bug', 'Controlled Dead Bug Anti-Extension', 'Bodyweight', 'deadBug', {},
    'lower-abs:95 upper-abs:93 obliques:90 hip-flexors:88 quads-center:74 serratus:72',
    '3 × 8 / side', '60 s',
    { v1: '94', p1: 94, sub1: 'Lumbo-pelvic lock', v2: 'Anti-Extension', p2: 95, sub2: 'Cross-body limb reach', v3: '3 × 8 / side', sub3: 'Slow 3s reach' },
    'Teaches independent hip and shoulder motion while locking the lower spine flat against extension.',
    'Extending opposite arm and leg creates a long extension lever that forces deep lower abs and hip flexors to coordinate.',
    ['lowerback|Crush your lower back gently into the floor on every rep.', 'core|Exhale steadily as opposite heel and thumb reach long.', 'hips|Stop lowering your leg the instant your back starts to arch.'],
    ['Letting a gap open underneath the lower back.', 'Moving arms and legs quickly without breathing control.']);

  M('stab', 'Core', 'stab-bird-dog', 'Anti-Rotation Bird-Dog', 'Bodyweight', 'birdDog', {},
    'lower-back:95 glute-max:88 obliques:90 upper-abs:84 lower-abs:82 lower-traps:82 mid-traps:80 rear-delts:76 glute-med:84 hamstrings-outer:74 serratus:78',
    '3 × 8 / side', '60 s',
    { v1: '94', p1: 94, sub1: 'Spinal multifidus', v2: 'Cross-Chain', p2: 94, sub2: 'Zero lumbar twist', v3: '3 × 8 / side', sub3: '3s pause · slow' },
    'McGill-validated spinal stabilization synchronizing erectors, multifidus, glutes, and cross-body shoulders.',
    'Reaching long through heel and thumb—not high—maximizes posterior spinal stability with minimal compressive shear.',
    ['lowerback|Keep spine neutral—imagine balancing a dowel along your back.', 'hips|Push back heel horizontally without rolling the pelvis open.', 'shoulders|Push stance hand solidly into the mat.'],
    ['Kicking the back leg high and arching the lower back.', 'Shifting hips far sideways toward the stance knee.']);

  M('stab', 'Core', 'stab-bear-hover-tap', 'Quadruped Bear Hover Shoulder Tap', 'Bodyweight', 'stabMove', { kind: 'bearTap' },
    'upper-abs:93 lower-abs:93 obliques:94 serratus:92 quads-outer:80 quads-inner:80 quads-center:82 hip-flexors:84 front-delts:82 lower-back:76',
    '3 × 8 / side', '75 s',
    { v1: '94', p1: 94, sub1: 'All-fours hover ctrl', v2: 'Anti-Rotation', p2: 94, sub2: 'Loaded quad + core', v3: '3 × 8 / side', sub3: 'Knees 3 cm off mat' },
    'Suspended quadruped balance engaging deep abs, obliques, serratus, hip flexors, and quads simultaneously.',
    'Hovering knees just centimetres off the floor while shifting to three points trains deep core and scapular co-contraction.',
    ['knees|Hover knees barely 3 cm off the floor—do not pike hips up.', 'core|Lock torso flat like a tabletop as one hand lifts.', 'shoulders|Stack shoulders directly over wrists.'],
    ['Drifting knees higher and higher as fatigue sets in.', 'Rocking hips side-to-side on each hand lift.']);

  M('stab', 'Core', 'stab-side-plank-star', 'Side Plank Hip-Abduction Star', 'Bodyweight', 'plank', { side: true, raise: true, reach: true },
    'obliques:96 glute-med:96 lower-back:84 rotator-cuff:82 side-delts:80 serratus:80 adductors:76',
    '3 × 8 / side', '75 s',
    { v1: '96', p1: 96, sub1: 'Lateral chain lock', v2: 'Frontal-Plane', p2: 96, sub2: 'Dual glute-med + QL', v3: '3 × 8 / side', sub3: 'Controlled 2s lift' },
    'Ultimate lateral-chain stabilizer pairing bottom-side obliques and cuff with top-side glute medius.',
    'Elevating the top leg inside a side plank loads both hips and the entire lateral trunk wall simultaneously.',
    ['hips|Drive bottom hip high and forward—one straight vertical plane.', 'shoulders|Stack shoulder directly over the forearm elbow.', 'feet|Lift top leg slowly with toes pointing straight ahead.'],
    ['Rolling hips backward as the top leg raises.', 'Collapsing into the bottom shoulder joint.']);

  M('stab', 'Core', 'stab-copenhagen-march', 'Copenhagen Adductor Stability Hold-March', 'Bench', 'plank', { side: true, cope: true },
    'adductors:98 obliques:94 glute-med:86 lower-abs:84 upper-abs:80 hip-flexors:82 quads-inner:76',
    '3 × 8 / side', '90 s',
    { v1: '97', p1: 97, sub1: 'Groin + trunk lock', v2: 'Frontal-Plane', p2: 96, sub2: 'High adductor demand', v3: '3 × 8 / side', sub3: 'Controlled lower-leg' },
    'Proven groin-injury prevention exercise linking adductor magnus/longus directly to lateral core bracing.',
    'Supporting your body weight from the inner thigh of the top leg builds elite adductor and pelvic stability.',
    ['hips|Keep body in a crisp straight line from top ankle to shoulder.', 'core|Brace obliques hard before lifting the lower leg.', 'shoulders|Press bottom forearm actively into the floor.'],
    ['Dropping the hips into a sagging V.', 'Twisting chest downward toward the mat.']);

  M('stab', 'Core', 'stab-kneeling-hip-flexor-march', 'Standing Banded Psoas Stability March', 'Band', 'hipCable', { kind: 'drive' },
    'hip-flexors:96 lower-abs:90 upper-abs:84 glute-med:90 obliques:84 quads-center:82 calves-soleus:74',
    '3 × 10 / side', '60 s',
    { v1: '93', p1: 93, sub1: 'Single-leg psoas', v2: 'Pelvic Control', p2: 92, sub2: 'Above-90° pause', v3: '3 × 10 / side', sub3: '2s top pause' },
    'Trains hip-flexor drive above 90° while the stance glute medius and trunk lock pelvis completely level.',
    'Driving one knee past hip height against tension without leaning back demands true psoas and stance-hip control.',
    ['hips|Squeeze the standing glute hard so the hip stays tall.', 'knees|Lift working knee above waist height and hold 2 seconds.', 'core|Keep ribs stacked—zero backward lean.'],
    ['Leaning torso backward to raise the knee higher.', 'Letting the standing hip drop outward.']);

  // --- Lower-body stabilization ---
  M('stab', 'Legs', 'stab-single-leg-rdl', 'Single-Leg Balance Romanian Deadlift', 'Dumbbells', 'singleRdl', {},
    'hamstrings-outer:94 hamstrings-inner:92 glute-max:94 glute-med:96 lower-back:86 calves-soleus:86 calves-gastroc:80 tibialis:82 adductors:80 obliques:80 forearms:74',
    '3 × 8 / side', '90 s',
    { v1: '96', p1: 96, sub1: 'Foot-to-hip chain', v2: 'Single-Leg Hinge', p2: 96, sub2: 'Anti-rotation pelvis', v3: '3 × 8 / side', sub3: 'Tempo 3-1-2' },
    'Master lower-body stabilizer integrating foot-ankle intrinsic balance, glute medius, and hamstring control.',
    'Hinging on one foot without letting the pelvis twist fires the entire posterior chain plus ankle stabilizers.',
    ['hips|Keep both hip bones pointed straight down toward the floor.', 'feet|Grip the floor with a tripod foot—big toe, pinky toe, heel.', 'knees|Keep a soft 15° bend in the stance knee as you hinge.'],
    ['Opening the back hip toward the ceiling.', 'Rounding the lower back to chase floor depth.']);

  M('stab', 'Legs', 'stab-star-reach', 'Single-Leg Y-Balance Star Reach', 'Bodyweight', 'stabMove', { kind: 'starReach' },
    'quads-inner:95 quads-outer:92 glute-med:95 glute-max:90 quads-center:84 adductors:84 calves-soleus:88 tibialis:88 hamstrings-outer:78 hamstrings-inner:78',
    '3 × 6 / side', '75 s',
    { v1: '95', p1: 95, sub1: 'Knee-ankle tracking', v2: 'Multi-Planar', p2: 96, sub2: 'ACL / VMO control', v3: '3 × 6 / side', sub3: '3-way reach' },
    'Clinical single-leg balance test turned training drill for VMO knee tracking, glute medius, and ankle control.',
    'Reaching the free foot forward, posteromedially, and posterolaterally forces exact stance-knee and ankle alignment.',
    ['knees|Track the stance knee directly over the second and third toes.', 'hips|Sit back smoothly into the stance hip while tapping lightly.', 'feet|Keep whole stance heel flat and arch active.'],
    ['Letting the stance knee collapse inward (valgus).', 'Putting full weight down on the reaching foot.']);

  M('stab', 'Legs', 'stab-single-leg-bridge-march', 'Single-Leg Glute Bridge March', 'Bodyweight', 'stabMove', { kind: 'bridgeMarch' },
    'glute-max:93 glute-med:92 hamstrings-outer:88 hamstrings-inner:88 lower-back:82 lower-abs:82 obliques:84 adductors:76',
    '3 × 8 / side', '60 s',
    { v1: '92', p1: 92, sub1: 'Pelvic anti-drop', v2: 'Unilateral Bridge', p2: 91, sub2: 'Posterior control', v3: '3 × 8 / side', sub3: '2s top march' },
    'Alternating bridge march preventing pelvic drop through synchronized glute max, glute medius, and hamstrings.',
    'Switching stance legs while keeping hips elevated demands smooth glute-hamstring handoff with zero pelvic dip.',
    ['hips|Keep hip bones strictly level as one foot lifts off the mat.', 'core|Tuck pelvis gently—avoid jamming into lumbar extension.', 'feet|Drive through the heel of the planted foot.'],
    ['Dropping the lifted-side hip toward the floor.', 'Hyperextending the lower back instead of squeezing glutes.']);

  M('stab', 'Legs', 'stab-banded-monster-walk', 'Controlled Banded Lateral Monster Walk', 'Band', 'bandWalk', {},
    'glute-med:95 glute-max:84 quads-outer:80 quads-inner:76 adductors:74 calves-soleus:72 tibialis:74',
    '3 × 12 steps / side', '60 s',
    { v1: '92', p1: 92, sub1: 'Frontal knee ctrl', v2: 'Constant Tension', p2: 90, sub2: 'Glute-med endurance', v3: '3 × 12 / side', sub3: 'Zero trunk rock' },
    'Trains steady lateral hip control and knee-valgus resistance under continuous elastic resistance.',
    'Maintaining a quiet athletic quarter-squat while stepping laterally keeps constant abduction tension on glute medius.',
    ['knees|Push knees outward over toes—never let the band pull them in.', 'hips|Keep hips level without bobbing up and down.', 'feet|Keep feet pointing straight ahead, never turned out.'],
    ['Rocking shoulders side-to-side to swing the leg.', 'Stepping feet completely together and losing band tension.']);

  M('stab', 'Legs', 'stab-bulgarian-tempo', 'Slow-Tempo Bulgarian Balance Split Squat', 'Dumbbells', 'lunge', { kind: 'bulgarian' },
    'quads-outer:93 quads-inner:93 quads-center:86 glute-max:92 glute-med:90 adductors:86 hamstrings-outer:78 hamstrings-inner:78 calves-soleus:80',
    '3 × 8 / side', '90 s',
    { v1: '94', p1: 94, sub1: 'Deep single-leg ctrl', v2: 'Unilateral Load', p2: 93, sub2: '3-2-2 tempo', v3: '3 × 8 / side', sub3: '2s bottom pause' },
    'Deep unilateral stability challenge training VMO, outer quads, glute medius, and adductors at long muscle lengths.',
    'Adding a slow 3-second descent and 2-second bottom pause removes momentum and forces laser-sharp knee tracking.',
    ['knees|Lower over 3 seconds keeping knee centered over mid-foot.', 'hips|Hold 2 full seconds near the bottom without bouncing.', 'feet|Anchor big toe, little toe, and heel firmly down.'],
    ['Wobbling inward at the knee on the push-up.', 'Rushing the turnaround at the bottom.']);

  M('stab', 'Legs', 'stab-cossack-control', 'Controlled Cossack Hip Mobility Squat', 'Kettlebell', 'lateralLunge', { deep: true },
    'adductors:95 quads-inner:90 quads-outer:88 glute-max:88 glute-med:88 hamstrings-inner:86 calves-soleus:78 tibialis:80',
    '3 × 6–8 / side', '90 s',
    { v1: '93', p1: 93, sub1: 'End-range hip ctrl', v2: 'Frontal-Plane', p2: 92, sub2: 'Adductor + ankle', v3: '3 × 6–8 / side', sub3: 'Slow controlled shift' },
    'Builds active stability through deep frontal-plane ranges across adductors, inner hamstrings, and VMO.',
    'Shifting low from side to side strengthens the inner thigh and knee stabilizers at end-range lateral flexion.',
    ['feet|Keep the working heel flat while the straight leg toes point up.', 'chest|Hold torso upright with weight counterbalanced at chest.', 'knees|Track working knee out over toes cleanly.'],
    ['Collapsing onto the inside arch of the working foot.', 'Bouncing abruptly out of the bottom.']);

  M('stab', 'Legs', 'stab-slider-hamstring-control', 'Controlled Eccentric Slider Leg Curl', 'Sliders', 'slider', {},
    'hamstrings-inner:95 hamstrings-outer:94 glute-max:86 lower-back:78 calves-gastroc:74 upper-abs:76 lower-abs:74',
    '3 × 8–10', '90 s',
    { v1: '93', p1: 93, sub1: 'Posterior knee lock', v2: 'Bridge + Eccentric', p2: 92, sub2: 'Zero hip drop', v3: '3 × 8–10', sub3: '4s slow slide-out' },
    'Simultaneous hip-extension stability and controlled eccentric knee extension protecting hamstrings from strain.',
    'Keeping hips fully elevated while slowly sliding heels outward trains hamstring-glute co-contraction across the knee.',
    ['hips|Lock hips high before sliding feet slowly away.', 'knees|Extend smoothly over 4 seconds without letting heels jerk.', 'core|Keep ribs down so hamstrings—not lower back—do the work.'],
    ['Dropping the hips down as soon as legs straighten.', 'Rushing the eccentric slide.']);

  M('stab', 'Legs', 'stab-single-calf-balance', 'Single-Leg Tempo Calf Balance Raise', 'Step', 'calfRaise', { kind: 'one' },
    'calves-gastroc:95 calves-soleus:94 tibialis:88 glute-med:82 quads-inner:70',
    '3 × 10–12 / side', '60 s',
    { v1: '94', p1: 94, sub1: 'Ankle inversion ctrl', v2: 'Unilateral Ankle', p2: 93, sub2: 'Big-toe tripod', v3: '3 × 10–12 / side', sub3: 'Tempo 3-2-3' },
    'Eliminates ankle roll while stabilizing the gastrocnemius, soleus, Achilles, and tibialis anterior.',
    'Slow single-leg raises without gripping a rail force foot-intrinsic and shin muscles to stabilize the ankle axis.',
    ['feet|Press straight through the first and second metatarsals—never roll outward.', 'ankles|Pause 2 full seconds at peak height and 2 seconds in full stretch.', 'hips|Keep standing hip tall and level.'],
    ['Rolling onto the pinky-toe edge at the top.', 'Bouncing rapidly out of the bottom stretch.']);

  M('stab', 'Legs', 'stab-tibialis-balance-rock', 'Single-Leg Tibialis Heel-Balance Control', 'Bodyweight', 'tibRaise', { kind: 'wall' },
    'tibialis:96 calves-soleus:82 calves-gastroc:76 quads-inner:74 quads-center:70',
    '3 × 12–15', '60 s',
    { v1: '93', p1: 93, sub1: 'Anterior shin ctrl', v2: 'Dorsiflexion Pause', p2: 91, sub2: 'Knee-shield balance', v3: '3 × 12–15', sub3: '3s slow lower' },
    'Builds controlled ankle deceleration and shin-splint protection across tibialis anterior and soleus.',
    'Slowly lifting and lowering the toes with a 2-second top pause trains precise eccentric foot-strike control.',
    ['feet|Pull toes smoothly toward shins without curling toes under.', 'ankles|Pause 2 seconds at peak dorsiflexion, then lower over 3 seconds.', 'knees|Keep knees softly straight and quiet.'],
    ['Letting the forefoot slap down quickly.', 'Bending hips instead of moving purely at the ankles.']);

  M('stab', 'Legs', 'stab-reverse-nordic-control', 'Controlled Partial Reverse Nordic', 'Bodyweight', 'reverseNordic', {},
    'quads-center:96 quads-outer:90 quads-inner:91 hip-flexors:86 upper-abs:84 lower-abs:82 tibialis:78',
    '3 × 6–8', '90 s',
    { v1: '94', p1: 94, sub1: 'Eccentric RF ctrl', v2: 'Anti-Extension', p2: 93, sub2: 'Hip-to-knee plank', v3: '3 × 6–8', sub3: 'Tempo 4-1-2' },
    'Stabilizes the pelvis and knee as one rigid lever while loading the rectus femoris in full stretch.',
    'Leaning back slowly as a single plank pairs intense anterior-quad control with deep abdominal anti-extension bracing.',
    ['hips|Squeeze glutes so hips stay completely straight—zero hinge.', 'core|Lock ribs down over pelvis throughout the lean.', 'knees|Lower slowly only as far as you can smoothly return.'],
    ['Sitting hips backward onto the heels.', 'Over-arching the lower back to fake range.']);

  M('stab', 'Legs', 'stab-seated-soleus-balance', 'Controlled Bent-Knee Soleus Pause', 'Dumbbells', 'dbCalf', {},
    'calves-soleus:96 calves-gastroc:74 tibialis:84',
    '3 × 12–15', '60 s',
    { v1: '93', p1: 93, sub1: 'Deep ankle stability', v2: '90° Knee Control', p2: 91, sub2: 'Achilles tracking', v3: '3 × 12–15', sub3: 'Tempo 3-2-3' },
    'Targets deep soleus ankle stabilization and Achilles load tolerance with deliberate top and bottom pauses.',
    'With the knee bent 90°, slow pauses isolate soleus motor control and stabilize the lower ankle joint.',
    ['ankles|Lower smoothly into full stretch and pause 2 seconds before rising.', 'feet|Keep pressure centered over the big-toe mound.', 'knees|Hold knees steady vertically above the ankles.'],
    ['Bouncing through the Achilles stretch.', 'Letting knees flare outward as heels lift.']);

  // =========================================================================
  // ISOMETRICS (38 exercises — static TUT, tendon loading, exact joint angles)
  // =========================================================================

  // --- Chest, shoulders, traps & cuff isometrics ---
  M('iso', 'Push', 'iso-incline-press-hold', '30° Incline Mid-Range Iso Hold', 'Dumbbells', 'isoHold', { base: 'press', baseArgs: { th: 30, impl: 'db', w: 0.34, touch: [1.38, 0.10] }, at: 0.82 },
    'upper-chest:96 mid-lower-chest:84 front-delts:86 triceps-lateral:78 triceps-long:68 serratus:74',
    '4 × 25–40 s', '2 min',
    { v1: '96', p1: 96, sub1: 'Clavicular pec TUT', v2: '30° / 90° Elb', p2: 92, sub2: 'Lengthened hold', v3: '4 × 30 s', sub3: 'Rest 2 min' },
    'High-tension lengthened isometric directly loading clavicular pectoralis fibers and anterior pec tendon.',
    'Holding dumbbells just above the upper chest at 30° maximizes stretched mechanical tension with zero bounce.',
    ['shoulders|Pin shoulder blades firmly back and down into the bench.', 'elbows|Hold elbows just below bench plane at ~45° from ribs.', 'core|Breathe steadily through braced ribs during the hold.'],
    ['Letting dumbbells slowly drift down onto the chest.', 'Holding breath until lightheaded.']);

  M('iso', 'Push', 'iso-pushup-bottom-hold', '90° Push-Up Mid-Range Iso Hold', 'Bodyweight', 'isoHold', { base: 'pushup', baseArgs: {}, at: 0.78 },
    'mid-lower-chest:96 upper-chest:88 front-delts:86 triceps-lateral:90 triceps-long:78 serratus:90 upper-abs:80 lower-abs:76',
    '4 × 30–45 s', '90 s',
    { v1: '95', p1: 95, sub1: 'Pec + triceps TUT', v2: '90° Elbow', p2: 94, sub2: 'Mid-range hold', v3: '4 × 30–45 s', sub3: 'Rest 90 s' },
    'Sustained closed-chain isometric recruiting chest, triceps, serratus, and trunk as one tense system.',
    'Hovering 5 cm above the floor maximizes pectoralis and triceps tendon tension without joint shear.',
    ['chest|Hover chest just a fist above the floor—no sagging.', 'elbows|Lock elbows at 45° and push hands inward gently without moving them.', 'core|Keep glutes and abs rigid from head to heels.'],
    ['Dropping hips toward the floor as fatigue builds.', 'Shrugging shoulders toward ears.']);

  M('iso', 'Push', 'iso-pec-fly-stretch-hold', 'Seated Cable Fly Stretched Iso Hold', 'Cables', 'isoHold', { base: 'arc', baseArgs: { body: 'upright', th: 76, s: [1, -0.32, -0.20], e: [0.10, -0.42, 1], axis: [[0, 1, 0]], flex: [30, 16], load: 'cable', pulley: [1.1, 1.0, -0.42] }, at: 0.25 },
    'mid-lower-chest:95 upper-chest:88 front-delts:76 biceps-short:68 serratus:72',
    '4 × 30–40 s', '90 s',
    { v1: '95', p1: 95, sub1: 'Stretched pec TUT', v2: 'Long Length', p2: 93, sub2: 'Pec tendon load', v3: '4 × 30–40 s', sub3: 'Rest 90 s' },
    'Loaded long-length pectoral hold building eccentric-like tendon resilience and intense sternal-pec tension.',
    'Holding constant cable pull in the open chest stretch drives strong motor-unit recruitment at long sarcomere lengths.',
    ['chest|Keep sternum lifted and shoulder blades anchored on the pad.', 'elbows|Hold a slight, fixed elbow bend—do not let arms straighten out.', 'hands|Resist the cables smoothly without letting shoulders roll forward.'],
    ['Letting arms drift painfully past shoulder-plane line.', 'Turning the hold into a bent-elbow press.']);

  M('iso', 'Push', 'iso-ohp-mid-hold', '90° Seated Overhead Press Iso Hold', 'Dumbbells', 'isoHold', { base: 'ohp', baseArgs: { impl: 'db', w: 0.30 }, at: 0.32 },
    'front-delts:96 side-delts:88 upper-chest:80 triceps-lateral:86 triceps-long:82 serratus:82 upper-traps:78 rotator-cuff:78',
    '4 × 25–35 s', '2 min',
    { v1: '95', p1: 95, sub1: 'Anterior delt TUT', v2: '90° Shoulder', p2: 93, sub2: 'Sticking-point hold', v3: '4 × 25–35 s', sub3: 'Rest 2 min' },
    'Targets the exact overhead sticking point where deltoid and triceps torque peaks.',
    'Holding dumbbells at forehead height places maximum lever arm on the anterior and lateral deltoids.',
    ['elbows|Hold elbows slightly ahead of the torso in the scapular plane.', 'wrists|Stack wrists directly above elbows.', 'core|Press lower back gently against pad—zero rib flare.'],
    ['Letting elbows flare straight sideways.', 'Slowly sinking down to rest weights on shoulders.']);

  M('iso', 'Push', 'iso-lateral-raise-hold', '90° Scapular-Plane Lateral Iso Hold', 'Cables', 'isoHold', { base: 'arc', baseArgs: { s: [0.22, -1, 0.14], e: [0.95, 0.02, 0.30], flex: [16, 16], load: 'cable', pulley: [-0.92, 0.16, -0.04], side: 0 }, at: 0.88 },
    'side-delts:97 upper-traps:82 front-delts:76 rear-delts:74 rotator-cuff:86 serratus:74',
    '4 × 25–40 s / side', '90 s',
    { v1: '97', p1: 97, sub1: 'Peak lateral lever', v2: '85° Abduction', p2: 96, sub2: 'Supraspinatus + delt', v3: '4 × 30 s / side', sub3: 'Rest 90 s' },
    'Maximum moment arm on the lateral deltoid and supraspinatus tendon with zero momentum.',
    'Holding the arm just below horizontal against constant cable pull recruits maximal lateral-delt fibers.',
    ['shoulders|Keep shoulder blade depressed—reach long out to the side.', 'elbows|Hold arm 30° forward of your torso with a soft elbow.', 'core|Stay upright without leaning away from the cable.'],
    ['Hiking the shoulder up toward the ear.', 'Dropping arm height steadily over the hold.']);

  M('iso', 'Push', 'iso-cuff-er-hold', 'Wall / Cable External Rotation Iso Hold', 'Cables', 'isoHold', { base: 'cuff', baseArgs: { dir: 'ext' }, at: 0.52 },
    'rotator-cuff:98 rear-delts:86 mid-traps:78 lower-traps:78 forearm-extensors:72',
    '4 × 30–45 s / side', '90 s',
    { v1: '97', p1: 97, sub1: 'Cuff tendon rehab', v2: '0° / 90° Elb', p2: 96, sub2: 'Analgesic iso load', v3: '4 × 35 s / side', sub3: 'Rest 90 s' },
    'Clinical rotator-cuff tendon isometric for pain reduction, infraspinatus strength, and humeral centration.',
    'Sustained 30–45 s external rotation holds stimulate tendon remodeling and calm irritated rotator-cuff tendons.',
    ['elbows|Pin elbow gently to your ribs at a clean 90° angle.', 'shoulders|Draw shoulder blade back and down before loading.', 'wrists|Keep wrist neutral and hold steady tension without shaking.'],
    ['Pulling the elbow away from the torso.', 'Rotating the whole ribcage outward.']);

  M('iso', 'Push', 'iso-cuff-ir-hold', 'Subscapularis Internal Rotation Iso Hold', 'Cables', 'isoHold', { base: 'cuff', baseArgs: { dir: 'int' }, at: 0.50 },
    'rotator-cuff:96 mid-lower-chest:74 lats:70 forearms:72',
    '4 × 30–40 s / side', '90 s',
    { v1: '95', p1: 95, sub1: 'Subscapularis TUT', v2: 'Neutral ER/IR', p2: 94, sub2: 'Anterior cuff load', v3: '4 × 35 s / side', sub3: 'Rest 90 s' },
    'Directly targets the anterior rotator cuff (subscapularis) to balance posterior shoulder stiffness.',
    'Isometric internal rotation with the elbow pinned builds anterior shoulder stability without chest dominance.',
    ['elbows|Hold elbow quietly against your side at 90°.', 'shoulders|Keep shoulder pulled back—do not round forward.', 'hands|Hold steady inward pull in front of your navel.'],
    ['Rounding the shoulder forward into internal slump.', 'Letting the torso twist toward the handle.']);

  M('iso', 'Push', 'iso-serratus-protract-hold', 'Push-Up Plus Protraction Iso Hold', 'Bodyweight', 'isoHold', { base: 'pushupPlus', baseArgs: {}, at: 0.95 },
    'serratus:98 front-delts:82 mid-lower-chest:80 upper-chest:76 upper-abs:84 lower-abs:80 triceps-lateral:78 rotator-cuff:80',
    '4 × 30–45 s', '75 s',
    { v1: '97', p1: 97, sub1: 'Peak serratus TUT', v2: 'Full Protraction', p2: 96, sub2: 'Scapular lock', v3: '4 × 35 s', sub3: 'Rest 75 s' },
    'Sustained maximal scapular protraction locking serratus anterior fibers and deep core.',
    'Holding peak push-up plus protraction builds endurance against scapular winging during heavy pressing.',
    ['shoulders|Push the floor away hard until upper back subtly rounds tall.', 'elbows|Keep arms long and locked straight.', 'core|Tuck pelvis gently and breathe calmly.'],
    ['Letting shoulder blades pinch together under fatigue.', 'Sagging at the lower back.']);

  M('iso', 'Push', 'iso-dip-mid-hold', '90° Dip Triceps & Chest Iso Hold', 'Dip bars', 'isoHold', { base: 'dip', baseArgs: { lean: [8, 16], belt: false }, at: 0.72 },
    'triceps-lateral:96 triceps-long:88 mid-lower-chest:92 front-delts:84 serratus:80 forearms:76',
    '4 × 20–35 s', '2 min',
    { v1: '96', p1: 96, sub1: 'Triceps tendon TUT', v2: '90° Elbow', p2: 95, sub2: 'Deep loaded hold', v3: '4 × 25 s', sub3: 'Rest 2 min' },
    'Intense bodyweight isometric packing high mechanical load onto the triceps tendon and lower pecs.',
    'Holding parallel bars at 90° elbow flexion recruits maximum lateral triceps and lower chest motor units.',
    ['shoulders|Push shoulders firmly down away from your ears.', 'elbows|Hold upper arms parallel to the floor with elbows tucked.', 'core|Keep legs still and torso braced.'],
    ['Shrugging down into the shoulder capsules.', 'Sinking too deep below shoulder comfort.']);

  M('iso', 'Push', 'iso-overhead-triceps-hold', 'Overhead Long-Head Triceps Iso Hold', 'Cables', 'isoHold', { base: 'arc', baseArgs: { s: [0.08, 1, -0.32], e: [0.08, 1, 0.14], flex: [110, 12], load: 'cable', pulley: [0, 0.42, -0.78], body: 'split', lean: 14 }, at: 0.35 },
    'triceps-long:98 triceps-lateral:90 serratus:74 upper-abs:72 forearms:66',
    '4 × 25–40 s', '90 s',
    { v1: '97', p1: 97, sub1: 'Long-head stretch TUT', v2: '100° Overhead', p2: 96, sub2: 'Triceps tendon load', v3: '4 × 30 s', sub3: 'Rest 90 s' },
    'Maximal stretched-position isometric for the biarticular triceps long head and distal triceps tendon.',
    'Holding overhead cable tension at ~100° elbow flexion loads the stretched triceps long head far more than lockout.',
    ['elbows|Keep elbows pointing steadily upward without flaring wide.', 'core|Brace abs tight so your lower back stays neutral.', 'hands|Hold steady tension—do not let elbows drift back.'],
    ['Extending ribs forward to counterbalance the cable.', 'Holding near straight-arm lockout where tension drops.']);

  // --- Pull, back, traps, arms & neck isometrics ---
  M('iso', 'Pull', 'iso-flexed-arm-hang', '90° Flexed-Arm Pull-Up Iso Hold', 'Pull-up bar', 'isoHold', { base: 'pullup', baseArgs: { grip: 'sup', w: 0.24 }, at: 0.72 },
    'lats:96 biceps-long:95 biceps-short:96 brachialis:94 mid-traps:86 lower-traps:84 forearms:96 forearm-extensors:84 upper-abs:80',
    '4 × 20–40 s', '2 min',
    { v1: '97', p1: 97, sub1: 'Lat + biceps TUT', v2: '90° Elbow', p2: 96, sub2: 'Peak leverage hold', v3: '4 × 30 s', sub3: 'Rest 2 min' },
    'High-recruitment isometric loading lats, both biceps heads, brachialis, and flexor tendons at peak leverage.',
    'Suspending your full bodyweight at 90° elbow flexion creates massive sustained mechanical tension across the entire pull chain.',
    ['shoulders|Keep shoulder blades pulled down and back—chest proud.', 'elbows|Hold elbows right around 90° and drive them inward.', 'core|Keep body hollow and completely motionless.'],
    ['Craning the chin forward while shoulders round up.', 'Hanging passively from straight elbows.']);

  M('iso', 'Pull', 'iso-lat-pulldown-hold', 'Straight-Arm Lat Pulldown Iso Hold', 'Cables', 'isoHold', { base: 'arc', baseArgs: { s: [0.22, 0.85, 0.55], e: [0.22, -0.82, 0.52], flex: [14, 14], load: 'cable', pulley: [0, 2.02, 0.96], body: 'hinge', lean: 24 }, at: 0.55 },
    'lats:97 triceps-long:84 rear-delts:78 lower-traps:80 upper-abs:78 lower-back:72',
    '4 × 30–40 s', '90 s',
    { v1: '96', p1: 96, sub1: 'Isolated lat TUT', v2: '45° Extension', p2: 94, sub2: 'No biceps fatigue', v3: '4 × 35 s', sub3: 'Rest 90 s' },
    'Removes elbow-flexor fatigue to pour 100% static mechanical tension straight into the lats and teres major.',
    'Holding the cable straight-armed at a 90° line-of-pull creates maximal shoulder-extension torque across the lats.',
    ['elbows|Lock a slight soft bend in elbows—do not bend and straighten.', 'shoulders|Depress shoulder blades and squeeze armpits toward hips.', 'core|Keep torso hinged steadily without swaying.'],
    ['Turning it into a bent-arm triceps pushdown.', 'Rounding the upper back forward.']);

  M('iso', 'Pull', 'iso-mid-trap-row-hold', 'Chest-Supported Wide Row Peak Hold', 'Dumbbells', 'isoHold', { base: 'proneRow', baseArgs: { th: 38, wide: true }, at: 0.92 },
    'mid-traps:98 rear-delts:95 lower-traps:90 lats:82 rotator-cuff:86 biceps-short:74 brachialis:78 forearms:82',
    '4 × 25–35 s', '90 s',
    { v1: '97', p1: 97, sub1: 'Rhomboid + rear delt', v2: 'Peak Retraction', p2: 95, sub2: 'Braced spine', v3: '4 × 30 s', sub3: 'Rest 90 s' },
    'Bench support removes spinal fatigue so mid-traps and rear delts sustain peak isometric retraction.',
    'Holding elbows high and squeezed together on an incline bench maximizes rhomboid, mid-trap, and posterior-delt drive.',
    ['chest|Keep sternum glued quietly to the pad.', 'shoulders|Squeeze shoulder blades together and down—never shrug.', 'elbows|Hold elbows wide at 60–75° aligned with upper back.'],
    ['Peeling your chest off the bench to gain height.', 'Letting elbows drop steadily over the hold.']);

  M('iso', 'Pull', 'iso-prone-y-hold', 'Prone Incline Lower-Trap Y-Hold', 'Dumbbells', 'isoHold', { base: 'proneRow', baseArgs: { th: 38, end: [0.34, 1.54, 0.14], wide: true }, at: 0.92 },
    'lower-traps:98 mid-traps:88 rear-delts:88 rotator-cuff:88 upper-traps:72 lower-back:70 neck:76',
    '4 × 25–35 s', '75 s',
    { v1: '97', p1: 97, sub1: 'Lower-trap TUT', v2: '120° Y-Angle', p2: 95, sub2: 'Scapular post-tilt', v3: '4 × 30 s', sub3: 'Rest 75 s' },
    'Directly aligns static resistance with the ascending fibers of the lower trapezius at 120° elevation.',
    'Sustained overhead Y-holds build postural endurance in the lower traps and posterior rotator cuff.',
    ['hands|Point thumbs straight toward the ceiling in a 120° Y.', 'shoulders|Pull blades down your ribcage away from ears.', 'head|Keep neck neutral looking down at the floor.'],
    ['Shrugging upper traps to hold the arms up.', 'Hyperextending the neck forward.']);

  M('iso', 'Pull', 'iso-reverse-fly-hold', 'Reverse Pec-Deck Rear-Delt Iso Hold', 'Machine', 'isoHold', { base: 'pecDeck', baseArgs: { reverse: true }, at: 0.85 },
    'rear-delts:98 mid-traps:88 lower-traps:82 rotator-cuff:86 side-delts:70',
    '4 × 25–40 s', '90 s',
    { v1: '97', p1: 97, sub1: 'Posterior delt TUT', v2: 'Horizontal Abd', p2: 95, sub2: 'Constant cam load', v3: '4 × 30 s', sub3: 'Rest 90 s' },
    'Constant machine cam tension directly isolating posterior deltoid fibers at peak horizontal abduction.',
    'Holding arms swept back just shy of scapular collapse keeps maximal isometric tension squarely on the rear delts.',
    ['chest|Anchor chest softly against the front pad.', 'shoulders|Reach long out to the sides rather than pinching traps hard.', 'elbows|Keep a slight fixed bend in elbows throughout the hold.'],
    ['Pinching shoulder blades so aggressively that traps take over.', 'Shrugging shoulders upward.']);

  M('iso', 'Pull', 'iso-imtp-shrug-hold', 'Isometric Mid-Thigh Pull (IMTP)', 'Barbell', 'isoHold', { base: 'deadlift', baseArgs: { kind: 'rack' }, at: 0.42 },
    'upper-traps:98 lower-back:95 glute-max:92 hamstrings-outer:88 hamstrings-inner:86 quads-outer:86 quads-inner:84 forearms:96 forearm-extensors:90 mid-traps:88 lats:84 neck:78',
    '4 × 6–10 s (max)', '3 min',
    { v1: '99', p1: 99, sub1: 'Maximal full-chain', v2: '135° Knee/Hip', p2: 98, sub2: 'Overcoming iso', v3: '4 × 8 s', sub3: 'Max ramp · 3 min' },
    'Sports-science gold standard overcoming isometric—maximal force through traps, grip, spine, glutes, and quads.',
    'Pulling maximally upward against immovable rack pins recruits virtually 100% of available motor units safely.',
    ['feet|Drive feet straight through the floor like a leg press.', 'shoulders|Lock lats and pull upward smoothly ramping to peak force.', 'lowerback|Keep spine rigidly neutral before initiating the pull.'],
    ['Jerking the bar violently instead of ramping tension smoothly.', 'Rounding the lower back under maximal drive.']);

  M('iso', 'Pull', 'iso-sorensen-back-hold', 'Biering-Sørensen 45° Back Iso Hold', 'Roman chair', 'isoHold', { base: 'backExtension', baseArgs: { plate: true }, at: 0.92 },
    'lower-back:98 glute-max:88 hamstrings-outer:88 hamstrings-inner:86 mid-traps:78 lower-traps:78 neck:74',
    '4 × 30–60 s', '2 min',
    { v1: '97', p1: 97, sub1: 'Erector spinae TUT', v2: '0° Neutral Spine', p2: 96, sub2: 'Clinical back hold', v3: '4 × 45 s', sub3: 'Rest 2 min' },
    'Clinically proven spinal-endurance isometric building resilient erector spinae and posterior-chain stiffness.',
    'Holding the torso completely straight and parallel to the pad builds unmatched lumbar endurance with zero disc flexion.',
    ['lowerback|Hold a crisp straight line—stop at neutral, never hyperextend.', 'hips|Squeeze glutes and hamstrings to lock the pelvis.', 'head|Keep chin gently tucked aligned with your spine.'],
    ['Cranking backward into painful lumbar hyperextension.', 'Gradually slumping below neutral as fatigue hits.']);

  M('iso', 'Pull', 'iso-biceps-90-hold', '90° Incline Biceps Long-Head Iso Hold', 'Dumbbells', 'isoHold', { base: 'curl', baseArgs: { load: 'db', incline: true }, at: 0.52 },
    'biceps-long:98 biceps-short:92 brachialis:86 forearms:86 forearm-extensors:72',
    '4 × 25–40 s', '90 s',
    { v1: '97', p1: 97, sub1: 'Stretched biceps TUT', v2: '90° / Extended SH', p2: 96, sub2: 'Distal tendon load', v3: '4 × 30 s', sub3: 'Rest 90 s' },
    'Maximum moment arm on the biceps long head while shoulder extension holds its proximal tendon stretched.',
    'Holding forearms strictly horizontal on an incline bench maximizes biceps torque and distal tendon loading.',
    ['elbows|Let upper arms hang straight down behind your torso.', 'wrists|Hold forearms completely horizontal with palms turned up.', 'shoulders|Keep shoulders glued back against the bench.'],
    ['Swinging elbows forward to shorten the lever.', 'Curling wrists sharply upward.']);

  M('iso', 'Pull', 'iso-preacher-short-hold', 'Preacher Mid-Range Short-Head Iso Hold', 'EZ-bar', 'isoHold', { base: 'preacherCurl', baseArgs: { load: 'ez' }, at: 0.45 },
    'biceps-short:98 biceps-long:90 brachialis:90 forearms:84',
    '4 × 25–35 s', '90 s',
    { v1: '97', p1: 97, sub1: 'Short-head peak TUT', v2: '75° Elbow', p2: 95, sub2: 'Zero shoulder cheat', v3: '4 × 30 s', sub3: 'Rest 90 s' },
    'Braced upper arm eliminates momentum to load inner biceps short head and distal tendon cleanly.',
    'Pausing mid-way off the preacher pad hits peak elbow torque where the short head has optimal leverage.',
    ['elbows|Press backs of upper arms steadily into the pad.', 'wrists|Keep wrists straight—never flex inward.', 'shoulders|Stay seated firmly without pulling torso backward.'],
    ['Shrugging shoulders up off the pad.', 'Dropping into a passive hyperextended bottom hang.']);

  M('iso', 'Pull', 'iso-hammer-90-hold', '90° Hammer Grip Brachialis Iso Hold', 'Dumbbells', 'isoHold', { base: 'curl', baseArgs: { load: 'db', hammer: true, stand: true }, at: 0.54 },
    'brachialis:98 biceps-long:88 biceps-short:80 forearms:94 forearm-extensors:92',
    '4 × 30–45 s', '90 s',
    { v1: '97', p1: 97, sub1: 'Brachialis + grip TUT', v2: '90° Neutral', p2: 96, sub2: 'Peak horizontal lever', v3: '4 × 35 s', sub3: 'Rest 90 s' },
    'Horizontal forearm hold maximizing gravitational torque across the brachialis and brachioradialis.',
    'Holding dumbbells thumbs-up at exactly 90° places continuous maximum lever arm on the deep elbow flexors and forearms.',
    ['elbows|Pin elbows motionless at your sides at a clean 90° angle.', 'wrists|Keep wrists dead straight—thumbs pointing straight up.', 'core|Stand tall without leaning backward.'],
    ['Letting hands slowly dip below horizontal.', 'Tilting the torso backward to shorten the lever.']);

  M('iso', 'Pull', 'iso-dead-hang-grip', 'Active Dead Hang Grip Iso Hold', 'Pull-up bar', 'deadHang', {},
    'forearms:99 forearm-extensors:88 lats:78 lower-traps:78 upper-traps:70 brachialis:78',
    '4 × 30–60 s', '2 min',
    { v1: '98', p1: 98, sub1: 'Flexor tendon TUT', v2: '180° Overhead', p2: 97, sub2: 'Grip + decompression', v3: '4 × 45 s', sub3: 'Rest 2 min' },
    'Maximum-duration finger-flexor and forearm tendon isometric with gentle shoulder decompression.',
    'Supporting full bodyweight through the hands builds crushing isometric grip endurance and flexor tendon resilience.',
    ['hands|Wrap thumbs around the bar and squeeze evenly across all fingers.', 'shoulders|Keep slight active engagement—not totally collapsed into ears.', 'core|Keep legs quiet and breathe deeply.'],
    ['Releasing grip abruptly onto fingertips.', 'Swinging wildly on the bar.']);

  M('iso', 'Pull', 'iso-reverse-wrist-hold', 'Pronated Wrist Extensor Iso Hold', 'Dumbbells', 'isoHold', { base: 'wristCurl', baseArgs: { palm: 'down', load: 'db' }, at: 0.72 },
    'forearm-extensors:98 forearms:80 brachialis:70',
    '4 × 30–45 s', '60 s',
    { v1: '97', p1: 97, sub1: 'Lateral epicondyle', v2: '15° Wrist Ext', p2: 96, sub2: 'Tendon rehab iso', v3: '4 × 35 s', sub3: 'Rest 60 s' },
    'Evidence-backed tennis-elbow isometric loading the extensor carpi radialis tendon pain-free.',
    'Holding slight wrist extension statically calms lateral elbow tendon irritation and builds extensor stiffness.',
    ['elbows|Rest forearm completely supported on the bench.', 'wrists|Hold knuckles lifted ~15° above horizontal without tremor.', 'hands|Maintain a firm, steady fist on the handle.'],
    ['Dropping into wrist flexion under excessive load.', 'Lifting the elbow off the bench.']);

  M('iso', 'Pull', 'iso-neck-extension-hold', 'Isometric Cervical Extension Hold', 'Neck harness', 'isoHold', { base: 'neckHarness', baseArgs: {}, at: 0.55 },
    'neck:98 upper-traps:82 mid-traps:70 lower-back:64',
    '4 × 25–40 s', '90 s',
    { v1: '97', p1: 97, sub1: 'Cervical spine TUT', v2: '0° Neutral Neck', p2: 96, sub2: 'Zero disc shear', v3: '4 × 30 s', sub3: 'Rest 90 s' },
    'Safest way to build deep neck stiffness and cervical endurance without repetitive end-range flexion/extension.',
    'Holding neutral cervical posture statically under load recruits deep neck extensors while protecting cervical discs.',
    ['head|Keep head strictly neutral—eyes level, chin gently tucked.', 'shoulders|Keep shoulder blades depressed and upper back braced.', 'core|Maintain smooth nasal breathing throughout the hold.'],
    ['Allowing the head to drop forward into flexion.', 'Hyperextending the chin upward.']);

  M('iso', 'Pull', 'iso-neck-flexion-hold', 'Supine Anterior Neck Iso Hold', 'Bodyweight', 'isoHold', { base: 'neck', baseArgs: { ext: false }, at: 0.45 },
    'neck:96 upper-abs:62 upper-traps:64',
    '4 × 25–40 s', '75 s',
    { v1: '95', p1: 95, sub1: 'Anterior cervical TUT', v2: 'Neutral Hover', p2: 94, sub2: 'SCM + deep flexors', v3: '4 × 30 s', sub3: 'Rest 75 s' },
    'Static anterior neck hold strengthening sternocleidomastoid and deep cervical flexors safely.',
    'Holding the head cleanly hovered in neutral alignment builds endurance against impact without repetitive flexion.',
    ['head|Tuck chin gently and hold head just above the bench plane.', 'shoulders|Keep shoulders flat and relaxed against the pad.', 'core|Breathe calmly—avoid clenching your jaw.'],
    ['Curling chin violently into the chest.', 'Letting the head drop backward below horizontal.']);

  // --- Core isometrics ---
  M('iso', 'Core', 'iso-rkc-plank', 'Long-Lever RKC Tension Plank', 'Bodyweight', 'plank', { long: true },
    'upper-abs:97 lower-abs:96 obliques:90 serratus:86 hip-flexors:84 quads-center:78 glute-max:78 front-delts:74',
    '4 × 20–35 s', '90 s',
    { v1: '97', p1: 97, sub1: 'Maximal core TUT', v2: 'Long Lever', p2: 96, sub2: 'Posterior pelvic tilt', v3: '4 × 25 s', sub3: 'Max brace · 90 s' },
    'Reaching elbows forward doubles trunk torque—twice the rectus abdominis EMG of a standard plank.',
    'Advancing elbows ahead of shoulders while pulling elbows and toes toward each other skyrockets abdominal tension.',
    ['elbows|Place elbows under your chin/eyes, not directly under shoulders.', 'hips|Tuck tailbone under (posterior tilt) and crush glutes hard.', 'core|Pull elbows toward toes isometrically without moving.'],
    ['Hanging passively on the lower back.', 'Piking hips high to shorten the lever.']);

  M('iso', 'Core', 'iso-hollow-body-hold', 'Hollow Body Tension Iso Hold', 'Bodyweight', 'vup', { hold: true },
    'lower-abs:98 upper-abs:96 hip-flexors:92 quads-center:86 obliques:82 serratus:74',
    '4 × 25–45 s', '90 s',
    { v1: '97', p1: 97, sub1: 'Anterior-chain TUT', v2: 'Posterior Tilt', p2: 96, sub2: 'Full spinal lock', v3: '4 × 35 s', sub3: 'Rest 90 s' },
    'Gymnastics cornerstone isometric locking lower abs, upper abs, and hip flexors in seamless posterior tilt.',
    'Pressing the lumbar spine firmly into the floor with extended arms and legs generates intense lower-ab tension.',
    ['lowerback|Glue your lower back to the mat—zero gap allowed.', 'core|Curl shoulder blades slightly off the floor and reach arms long.', 'feet|Point toes and lower legs only as far as your lower back stays flat.'],
    ['Arching the lower back off the mat.', 'Letting the chin jut forward straining the neck.']);

  M('iso', 'Core', 'iso-lsit-hold', 'Parallettes L-Sit Compression Hold', 'Parallettes', 'lsit', {},
    'hip-flexors:98 lower-abs:96 upper-abs:92 quads-center:94 triceps-lateral:82 serratus:86 lats:80 forearms:78',
    '4 × 15–30 s', '2 min',
    { v1: '98', p1: 98, sub1: 'Psoas + RF peak TUT', v2: '90° Hip / 0° Knee', p2: 97, sub2: 'Full suspension', v3: '4 × 20 s', sub3: 'Rest 2 min' },
    'Extreme shortened-position isometric firing iliopsoas, rectus femoris, and lower abs simultaneously.',
    'Suspending straight legs horizontally maximally contracts the hip flexors and central quad while depressing the shoulders.',
    ['shoulders|Push straight down aggressively so shoulders stay far from ears.', 'knees|Lock knees completely straight and point toes forward.', 'hips|Lift hips slightly forward between your hands.'],
    ['Bending knees to ease rectus femoris cramping.', 'Sinking down into shrugged shoulders.']);

  M('iso', 'Core', 'iso-side-plank-hold', 'High-Tension Side Plank Iso Hold', 'Bodyweight', 'plank', { side: true, dip: 0.01 },
    'obliques:98 glute-med:90 lower-back:84 upper-abs:76 lower-abs:76 rotator-cuff:78 side-delts:74',
    '4 × 30–45 s / side', '75 s',
    { v1: '97', p1: 97, sub1: 'Lateral spine TUT', v2: '0° Lateral Align', p2: 95, sub2: 'QL + oblique lock', v3: '4 × 40 s / side', sub3: 'Rest 75 s' },
    'Pure lateral-wall isometric building spinal lateral stiffness without bending shear on lumbar discs.',
    'Sustained side-plank alignment loads internal/external obliques, quadratus lumborum, and bottom glute medius.',
    ['hips|Drive bottom hip tall and keep pelvis stacked vertically.', 'shoulders|Push elbow firmly into the mat away from your ear.', 'core|Squeeze glutes and brace 360° around the waist.'],
    ['Rolling top hip forward or backward.', 'Letting hips droop slowly toward the floor.']);

  M('iso', 'Core', 'iso-pallof-static-hold', 'Extended Pallof Anti-Rotation Iso Hold', 'Cables', 'isoHold', { base: 'pallof', baseArgs: {}, at: 0.95 },
    'obliques:97 upper-abs:92 lower-abs:90 glute-med:82 glute-max:78 serratus:78',
    '4 × 25–40 s / side', '75 s',
    { v1: '96', p1: 96, sub1: 'Rotational TUT', v2: 'Full Arm Lever', p2: 95, sub2: 'Static cable torque', v3: '4 × 30 s / side', sub3: 'Rest 75 s' },
    'Constant maximum rotational lever holding obliques and transverse abdominis under sustained isometric torque.',
    'Locking arms extended against a sideways cable challenges pure anti-rotation endurance without momentum.',
    ['hands|Keep knuckles aligned strictly with the midline of your chest.', 'core|Exhale steadily while maintaining full abdominal brace.', 'knees|Stay athletic with soft knees and even foot pressure.'],
    ['Allowing hands to drift slowly toward the pulley.', 'Hiking shoulders up to assist the arms.']);

  // --- Lower-body & tendon-rehab isometrics ---
  M('iso', 'Legs', 'iso-spanish-squat', '70° Spanish Squat Patellar Tendon Iso', 'Band', 'isoHold', { base: 'wallSit', baseArgs: {}, at: 0.5 },
    'quads-outer:98 quads-inner:98 quads-center:90 glute-max:78 adductors:76 calves-soleus:64',
    '5 × 45 s', '2 min',
    { v1: '98', p1: 98, sub1: 'Patellar tendon load', v2: '70° Knee Flex', p2: 98, sub2: 'Clinical rehab iso', v3: '5 × 45 s', sub3: 'Rest 2 min' },
    'Gold-standard patellar tendon rehabilitation isometric: upright shin isolates quad & patellar tendon safely.',
    'Sitting back against a rigid anchor strap keeps shins vertical while loading all four quad heads and the patellar tendon heavily.',
    ['knees|Sit to ~70° knee bend with shins vertical over ankles.', 'chest|Keep torso strictly upright so tension stays on quads.', 'feet|Drive evenly through whole feet and hold steady 45s tension.'],
    ['Leaning torso far forward and turning it into a glute hold.', 'Sitting too shallow so quad load stays light.']);

  M('iso', 'Legs', 'iso-split-squat-hold', 'Long-Length Split Squat Iso Hold', 'Dumbbells', 'isoHold', { base: 'lunge', baseArgs: { kind: 'split' }, at: 0.85 },
    'quads-outer:96 quads-inner:95 quads-center:88 glute-max:95 glute-med:90 adductors:88 hamstrings-outer:78 hamstrings-inner:78 calves-soleus:80 forearms:76',
    '4 × 30–45 s / side', '2 min',
    { v1: '96', p1: 96, sub1: 'Quad + glute TUT', v2: '90°/90° Split', p2: 95, sub2: 'Stretched unilateral', v3: '4 × 35 s / side', sub3: 'Rest 2 min' },
    'Deep unilateral stretched isometric loading front-leg quads, glute max/med, adductors, and patellar tendon.',
    'Hovering the back knee 3 cm off the floor puts both quads and glutes under relentless long-length tension.',
    ['knees|Hover back knee just above the floor—front knee stacked over toes.', 'hips|Keep weight 80% on the front foot with pelvis square.', 'chest|Stay tall and breathe evenly through the burn.'],
    ['Gradually rising higher as thighs fatigue.', 'Pushing off the back toes instead of loading the front leg.']);

  M('iso', 'Legs', 'iso-leg-ext-60-hold', '60° Seated Leg Extension Iso Hold', 'Machine', 'isoHold', { base: 'kneeMachine', baseArgs: { kind: 'ext' }, at: 0.52 },
    'quads-center:99 quads-inner:96 quads-outer:96',
    '5 × 45 s', '2 min',
    { v1: '98', p1: 98, sub1: 'Rectus femoris + patella', v2: '60° Knee Angle', p2: 98, sub2: 'Peak quad torque', v3: '5 × 45 s', sub3: 'Rest 2 min' },
    'Research-proven 60° knee-angle isometric delivering analgesia and peak patellar tendon & rectus femoris tension.',
    'Holding a leg extension at 60° flexion sits at the optimal length-tension peak of the quadriceps and patellar tendon.',
    ['knees|Align knee joint with machine pivot and hold at 60° flexion.', 'hips|Keep hips anchored back in the seat throughout the 45s hold.', 'feet|Hold smooth steady force—zero jerking or kicking.'],
    ['Locking legs fully straight (0°) where patellofemoral stress rises.', 'Lifting hips off the pad.']);

  M('iso', 'Legs', 'iso-glute-bridge-hold', 'Single-Leg Hip Thrust Peak Iso Hold', 'Bench', 'isoHold', { base: 'hipThrust', baseArgs: { one: true, load: 'none' }, at: 0.94 },
    'glute-max:98 glute-med:94 hamstrings-outer:86 hamstrings-inner:86 lower-back:76 adductors:76 upper-abs:72',
    '4 × 30–45 s / side', '90 s',
    { v1: '97', p1: 97, sub1: 'Peak glute TUT', v2: '0° Full Hip Ext', p2: 96, sub2: 'Shortened peak hold', v3: '4 × 35 s / side', sub3: 'Rest 90 s' },
    'Sustained peak hip extension maximizing glute maximus and medius motor-unit recruitment unilaterally.',
    'Holding full single-leg lockout fires both glute max and glute medius to keep hips completely level.',
    ['hips|Lock hips fully flat with posterior pelvic tilt—squeeze glute hard.', 'core|Keep ribs tucked down and eyes gazing forward.', 'feet|Plant stance shin vertical at 90° knee bend.'],
    ['Hyperextending the lower back instead of squeezing glutes.', 'Letting the unsupported side of the pelvis droop.']);

  M('iso', 'Legs', 'iso-glute-med-wall-push', 'Wall Glute Medius Abduction Iso Hold', 'Bodyweight', 'isoHold', { base: 'hipCable', baseArgs: { kind: 'abd' }, at: 0.72 },
    'glute-med:98 glute-max:82 obliques:84 calves-soleus:74',
    '4 × 30–45 s / side', '75 s',
    { v1: '97', p1: 97, sub1: 'Glute medius TUT', v2: '25° Abduction', p2: 96, sub2: 'Gluteal tendon load', v3: '4 × 35 s / side', sub3: 'Rest 75 s' },
    'Direct lateral-hip isometric targeting glute medius & minimus tendons while standing-leg hip stabilizes.',
    'Sustained abduction holds recruit high-threshold glute medius fibers to calm lateral hip tendon pain and stop knee valgus.',
    ['hips|Keep pelvis strictly horizontal—do not hike the working hip up.', 'feet|Keep toes pointing straight ahead, slightly heel-led.', 'core|Stand tall without leaning away from the lifted leg.'],
    ['Turning the toes outward so hip flexors take over.', 'Leaning sideways over the stance foot.']);

  M('iso', 'Legs', 'iso-copenhagen-hold', 'Copenhagen Adductor Static Iso Hold', 'Bench', 'isoHold', { base: 'plank', baseArgs: { side: true, cope: true }, at: 0.92 },
    'adductors:99 obliques:94 glute-med:86 lower-abs:82 quads-inner:76 hip-flexors:80',
    '4 × 25–40 s / side', '90 s',
    { v1: '98', p1: 98, sub1: 'Adductor tendon TUT', v2: '0° Adduction', p2: 97, sub2: 'Groin rehab gold', v3: '4 × 30 s / side', sub3: 'Rest 90 s' },
    'Premier adductor longus & magnus tendon isometric proven to cut athletic groin injuries dramatically.',
    'Static top-leg support builds dense adductor tendon capacity and lateral trunk bracing in one clean hold.',
    ['hips|Maintain one straight line from top ankle through hip to shoulder.', 'core|Brace obliques firmly and breathe steadily.', 'shoulders|Press bottom forearm actively into the floor.'],
    ['Allowing hips to drop into a sagging curve.', 'Placing knee/ankle awkwardly so joint twists.']);

  M('iso', 'Legs', 'iso-hamstring-bridge-hold', 'Long-Lever Hamstring Bridge Iso Hold', 'Bench', 'isoHold', { base: 'hipThrust', baseArgs: { floor: true, one: true }, at: 0.92 },
    'hamstrings-outer:97 hamstrings-inner:97 glute-max:88 calves-gastroc:80 lower-back:76',
    '4 × 30–45 s / side', '2 min',
    { v1: '97', p1: 97, sub1: 'Proximal hamstring', v2: '30° Knee Flex', p2: 96, sub2: 'Rehab tendon iso', v3: '4 × 35 s / side', sub3: 'Rest 2 min' },
    'Clinical proximal hamstring tendon & sprint-angle isometric loading both biceps femoris and semitendinosus.',
    'Elevating the heel with a slightly extended ~30° knee mirrors late-swing sprint mechanics under safe isometric load.',
    ['feet|Dig heel firmly down and pull subtly toward your hips.', 'hips|Hover hips steadily off the floor without arching lower back.', 'knees|Hold knee slightly bent (~30°)—not bent tight at 90°.'],
    ['Bending the knee too sharply so glutes take over completely.', 'Cramping calves by pointing toes instead of pulling toes up.']);

  M('iso', 'Legs', 'iso-nordic-catch-hold', '35° Nordic Hamstring Eccentric Iso Hold', 'Bench', 'isoHold', { base: 'nordic', baseArgs: {}, at: 0.45 },
    'hamstrings-inner:98 hamstrings-outer:96 glute-max:82 calves-gastroc:82 lower-back:76',
    '4 × 15–25 s', '2–3 min',
    { v1: '98', p1: 98, sub1: 'Max hamstring TUT', v2: '35° Forward Lean', p2: 97, sub2: 'Lengthening torque', v3: '4 × 20 s', sub3: 'Rest 2–3 min' },
    'Massive knee-flexion isometric torque building fascicle resilience and hamstring strain protection.',
    'Holding a forward Nordic lean at 30–40° floods both medial and lateral hamstrings with intense mechanical tension.',
    ['hips|Keep hips fully extended—one straight line from knees to head.', 'knees|Hold the lean smoothly without folding at the waist.', 'core|Brace abs and glutes tightly throughout the hold.'],
    ['Bending at the hips to make the angle look steeper.', 'Collapsing forward rapidly onto the hands.']);

  M('iso', 'Legs', 'iso-achilles-standing-hold', 'Single-Leg Straight-Knee Achilles Iso', 'Step', 'isoHold', { base: 'calfRaise', baseArgs: { kind: 'one' }, at: 0.58 },
    'calves-gastroc:99 calves-soleus:95 tibialis:72',
    '5 × 45 s / side', '2 min',
    { v1: '98', p1: 98, sub1: 'Achilles tendon load', v2: 'Mid-Range PF', p2: 98, sub2: 'Tendon rehab gold', v3: '5 × 45 s / side', sub3: 'Rest 2 min' },
    'Clinically proven Achilles tendinopathy isometric—heavy straight-knee mid-range hold stimulates tendon stiffness.',
    'Holding a single-leg calf raise midway up with straight knee loads the gastrocnemius and Achilles tendon intensely.',
    ['knees|Keep standing knee straight (softly unlocked) to load gastrocnemius.', 'ankles|Hold heel steadily just above horizontal—do not bounce.', 'feet|Distribute weight solidly over big-toe and second-toe mounds.'],
    ['Letting heel drop into deep stretch if the tendon is irritated.', 'Rolling weight onto the outside edge of the foot.']);

  M('iso', 'Legs', 'iso-soleus-seated-hold', '90° Bent-Knee Soleus Iso Hold', 'Machine', 'isoHold', { base: 'seatedCalf', baseArgs: {}, at: 0.58 },
    'calves-soleus:99 calves-gastroc:66 tibialis:70',
    '5 × 45 s', '2 min',
    { v1: '98', p1: 98, sub1: 'Deep soleus + Achilles', v2: '90° Knee / Mid PF', p2: 97, sub2: 'Slow-twitch TUT', v3: '5 × 45 s', sub3: 'Rest 2 min' },
    'Puts gastrocnemius on slack to channel heavy 45-second isometric load straight into soleus and deep Achilles.',
    'Because the soleus absorbs up to 6–8× bodyweight in running, heavy bent-knee isometric holds are vital for tendon capacity.',
    ['knees|Keep knees flexed at 90° with pad snug over lower thighs.', 'ankles|Hold heels level or slightly elevated with unwavering stillness.', 'feet|Press straight through the forefoot—zero ankle roll.'],
    ['Sinking gradually down over the 45 seconds.', 'Bouncing slightly to relieve the burn.']);

  M('iso', 'Legs', 'iso-tibialis-dorsiflex-hold', 'Peak Dorsiflexion Tibialis Iso Hold', 'Tib bar', 'isoHold', { base: 'tibRaise', baseArgs: { kind: 'bar' }, at: 0.90 },
    'tibialis:99 calves-soleus:64 quads-inner:60',
    '4 × 30–45 s', '60 s',
    { v1: '97', p1: 97, sub1: 'Anterior shin TUT', v2: 'Peak Dorsiflexion', p2: 96, sub2: 'Shin-splint shield', v3: '4 × 35 s', sub3: 'Rest 60 s' },
    'Direct static hold targeting tibialis anterior and anterior ankle tendon to prevent shin splints and knee overload.',
    'Pulling toes maximally toward the shins against a tib bar or cable holds continuous high recruitment in the anterior shin.',
    ['feet|Pull toes high toward knees and lock peak dorsiflexion.', 'knees|Keep knees straight and calves supported on the bench.', 'ankles|Hold symmetrically without rolling feet inward.'],
    ['Letting toes gradually drop halfway down.', 'Curling toes tightly instead of flexing the ankle.']);
};
