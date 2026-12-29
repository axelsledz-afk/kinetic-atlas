/**
 * Active Mobility & End-Range Control library — 68 sports-science grounded exercises
 * covering all 35 muscles (CARs, PAILs/RAILs, loaded end-range flexibility, and active ROM).
 *
 * Signature:
 * M(mod, cat, id, name, gear, move, args, scores, dose, rest, liveMode, meta, why, cues, mistakes)
 */

export default (M) => {
  // =========================================================================
  // HIP CAPSULE & 90/90 (3 exercises)
  // =========================================================================

  M('mobility', 'Legs', 'mob-90-90-hip-switches', '90/90 Hip Switches', 'Bodyweight', 'mobHip9090', { kind: 'switch' },
    'glute-med:93 glute-max:88 adductors:84 hip-flexors:76 obliques:64 lower-abs:58 lower-back:52',
    '3 × 6–8 / side', '45 s', 'control',
    {
      joint: 'Hip IR / ER · 90/90',
      focus: 'Active capsular rotation',
      breath: 'Slow exhale · 3 s switch',
      active: ['hip-flexors', 'obliques', 'lower-abs', 'lower-back'],
    },
    'Rotating both hips simultaneously between internal and external rotation builds usable capsular space without hand momentum.',
    ['hips|Pivot smoothly on both heels while keeping both sit bones heavy.', 'chest|Stay tall through the sternum—avoid slumping backward.', 'knees|Drive the trailing knee open first before the lead knee follows.'],
    ['Leaning far back onto your hands to fake hip rotation.', 'Rushing the switch instead of controlling mid-range transition.']);

  M('mobility', 'Legs', 'mob-90-90-trail-lift', '90/90 Active Trail-Leg Lift', 'Bodyweight', 'mobHip9090', { kind: 'lift' },
    'glute-med:95 hip-flexors:86 adductors:76 obliques:74 lower-abs:64 glute-max:62 lower-back:56',
    '3 × 6–8 / side', '60 s', 'control',
    {
      joint: 'Hip internal rotation · End range',
      focus: 'Active lift-off & cramp control',
      breath: 'Exhale bracing · 3–5 s hold',
      active: ['hip-flexors', 'obliques', 'lower-abs', 'glute-max', 'lower-back'],
    },
    'Lifting the trailing foot off the floor from a 90/90 base recruits deep hip internal rotators right at end range.',
    ['hips|Pin the trail knee down and rotate the thigh inward to hover the ankle.', 'core|Brace abs and obliques so your torso does not tip sideways.', 'chest|Keep torso tall over the lead shin throughout each hover.'],
    ['Leaning far away from the trail leg to cheat clearance.', 'Jerking the foot up instead of ramping smooth end-range tension.']);

  M('mobility', 'Legs', 'mob-active-pigeon-liftoff', 'Active Pigeon Lift-Off', 'Bodyweight', 'mobHip9090', { kind: 'pigeon' },
    'glute-max:95 glute-med:90 hip-flexors:78 hamstrings-outer:64 lower-abs:62 lower-back:58 adductors:54',
    '3 × 30–45 s / side', '60 s', 'control',
    {
      joint: 'Hip external rotation · Deep ER',
      focus: 'PAILs press / RAILs lift-off',
      breath: 'Slow nasal · 10 s iso ramp',
      active: ['hip-flexors', 'lower-abs', 'lower-back', 'adductors'],
    },
    'Pressing the front shin firmly into the floor before actively pulling your torso deeper teaches the nervous system to own deep external rotation.',
    ['hips|Square both hip bones over the front shin with a tall flat spine.', 'knees|Keep front foot lightly flexed to protect the knee joint.', 'core|Press shin down for 10 s, then actively pull chest closer without hands.'],
    ['Collapsing passively onto the front hip with a rounded lumbar spine.', 'Twisting the front knee to force the shin parallel.']);

  // =========================================================================
  // THORACIC SPINE & ROTATION (4 exercises)
  // =========================================================================

  M('mobility', 'Pull', 'mob-thoracic-open-book', 'Thoracic Open-Book', 'Bodyweight', 'mobThoracic', { kind: 'openBook' },
    'obliques:90 mid-lower-chest:84 upper-chest:80 mid-traps:78 rear-delts:76 front-delts:68 lower-traps:68 rotator-cuff:64 glute-med:50',
    '3 × 6–8 / side', '45 s', 'control',
    {
      joint: 'Thoracic rotation · T-spine',
      focus: 'Open-chain ribcage sweep',
      breath: 'Long exhale at open range',
      active: ['mid-traps', 'rear-delts', 'lower-traps', 'rotator-cuff', 'glute-med'],
    },
    'Pinning the top knee locks the lumbar spine so every degree of arm sweep comes cleanly from thoracic rotation and pec lengthening.',
    ['knees|Keep the top knee pinned firmly down throughout the entire rotation.', 'chest|Follow your moving hand with your eyes and rotate from the ribcage.', 'shoulders|Exhale deeply at end range to let the back shoulder settle toward the floor.'],
    ['Letting the top knee lift off the mat so the lower back twists instead.', 'Dropping only the arm behind you without turning the sternum.']);

  M('mobility', 'Pull', 'mob-thread-the-needle', 'Thread-the-Needle Thoracic Rotation', 'Bodyweight', 'mobThoracic', { kind: 'threadNeedle' },
    'mid-traps:90 rear-delts:88 lats:82 obliques:78 serratus:76 lower-traps:72 rotator-cuff:66 upper-abs:54',
    '3 × 8 / side', '45 s', 'control',
    {
      joint: 'Thoracic rotation · Quadruped',
      focus: 'Under-reach & skyward press',
      breath: 'Exhale reaching · Inhale open',
      active: ['serratus', 'lower-traps', 'rotator-cuff', 'upper-abs'],
    },
    'Gliding one arm far beneath the ribcage opens posterior shoulder capsule and upper back before driving active thoracic rotation skyward.',
    ['hips|Keep hips stacked squarely over knees—zero side shift.', 'shoulders|Press the support palm firmly into the floor as you rotate open.', 'hands|Reach long along the mat on the exhale, then sweep smoothly toward the ceiling.'],
    ['Shifting hips far sideways instead of rotating through the mid-back.', 'Collapsing into the supporting shoulder joint.']);

  M('mobility', 'Core', 'mob-segmental-cat-camel', 'Segmental Cat-Camel', 'Bodyweight', 'mobThoracic', { kind: 'catCamel' },
    'lower-back:92 serratus:82 upper-abs:80 mid-traps:76 lower-abs:74 lats:66 lower-traps:64 neck:60',
    '3 × 6–8', '45 s', 'control',
    {
      joint: 'Full spine · Flex / Extension',
      focus: 'Vertebra-by-vertebra wave',
      breath: 'Exhale flex · Inhale extend',
      active: ['serratus', 'lower-abs', 'lower-traps', 'neck'],
    },
    'Moving one spinal segment at a time improves proprioception across stiff thoracic segments without cranking the lumbar spine.',
    ['hips|Initiate every wave strictly from the pelvis while holding upper back still.', 'upperback|Move sequentially vertebra by vertebra up to the neck.', 'shoulders|Push the floor away cleanly at peak flexion to engage serratus.'],
    ['Hinging the entire spine at once in a single quick snap.', 'Dumping purely into the lower back while the thoracic spine stays rigid.']);

  M('mobility', 'Core', 'mob-prone-scorpion-opener', 'Prone Scorpion Opener', 'Bodyweight', 'mobThoracic', { kind: 'scorpion' },
    'hip-flexors:88 obliques:88 glute-max:80 mid-lower-chest:78 lower-back:76 quads-center:74 front-delts:70 rear-delts:64 hamstrings-outer:56',
    '3 × 6 / side', '45 s', 'control',
    {
      joint: 'Hip ext + T-spine rotation',
      focus: 'Active glute-driven reach',
      breath: 'Slow exhale into cross-over',
      active: ['glute-max', 'lower-back', 'rear-delts', 'hamstrings-outer'],
    },
    'Reaching the heel across behind the torso links active hip extension with anterior chest, oblique, and hip-flexor opening.',
    ['chest|Keep your opposite chest and shoulder anchored softly toward the floor.', 'hips|Squeeze the lifting glute first to extend the hip before rotating across.', 'feet|Tap the foot gently behind you with control—never flop rapidly.'],
    ['Whipping the leg over with momentum instead of glute control.', 'Peeling the anchor shoulder completely off the mat.']);

  // =========================================================================
  // SHOULDER & SCAPULAR MOBILITY (7 exercises)
  // =========================================================================

  M('mobility', 'Push', 'mob-shoulder-cars', 'Shoulder CARs (360°)', 'Bodyweight', 'mobShoulderCar', { kind: 'cars' },
    'rotator-cuff:96 front-delts:90 side-delts:90 rear-delts:86 serratus:78 lower-traps:76 lats:72 upper-traps:70 obliques:60 upper-abs:56',
    '2–3 × 4–5 / dir', '45 s', 'control',
    {
      joint: 'Glenohumeral · 360° CARs',
      focus: 'Maximal capsular circle',
      breath: 'Irradiate core · Steady nasal',
      active: ['serratus', 'lower-traps', 'upper-traps', 'obliques', 'upper-abs'],
    },
    'Tracing the absolute outer perimeter of shoulder motion under gentle full-body irradiation nourishes joint cartilage and reveals end-range blind spots.',
    ['core|Lock ribs and pelvis completely motionless—zero trunk twist.', 'elbows|Keep the working elbow dead straight through the entire circle.', 'shoulders|Rotate the bicep inward as you pass overhead into extension behind you.'],
    ['Flaring the ribs or twisting the torso to fake overhead range.', 'Bending the elbow as the arm reaches behind the back.']);

  M('mobility', 'Pull', 'mob-scapular-cars', 'Scapular CARs', 'Bodyweight', 'mobShoulderCar', { kind: 'scapCars' },
    'mid-traps:94 lower-traps:92 upper-traps:90 serratus:90 rotator-cuff:74 rear-delts:66 neck:58 upper-abs:52',
    '2–3 × 5 / dir', '45 s', 'control',
    {
      joint: 'Scapulothoracic · 4-way glide',
      focus: 'Independent blade control',
      breath: 'Calm nasal · Zero elbow bend',
      active: ['serratus', 'rotator-cuff', 'rear-delts', 'neck', 'upper-abs'],
    },
    'Gliding the shoulder blades smoothly through elevation, protraction, depression, and retraction restores clean overhead mechanics.',
    ['elbows|Keep arms long and locked straight throughout every circle.', 'shoulders|Hit all four corners distinctly—up, forward, down, and back.', 'core|Keep spine quiet so only the shoulder blades glide over the ribs.'],
    ['Bending elbows to mimic scapular retraction.', 'Flexing or extending the spine as the blades move.']);

  M('mobility', 'Push', 'mob-overhead-wall-slide', 'Overhead Wall Slide & Lift-Off', 'Bodyweight', 'mobShoulderCar', { kind: 'wallSlide' },
    'serratus:94 lower-traps:94 lats:86 rotator-cuff:86 side-delts:84 front-delts:80 mid-traps:78 upper-chest:74 upper-abs:64',
    '3 × 8–10', '60 s', 'control',
    {
      joint: 'Shoulder flexion · Overhead ROM',
      focus: 'End-range wall lift-off',
      breath: 'Long exhale · Ribs knitted',
      active: ['serratus', 'lower-traps', 'rotator-cuff', 'mid-traps', 'upper-abs'],
    },
    'Adding an active end-range lift-off at the top of a wall slide converts passive lat length into active overhead flexion strength.',
    ['lowerback|Keep ribs tucked and lower back gently flat against the wall.', 'shoulders|Slide forearms smoothly up without shrugging upper traps.', 'hands|At top range, actively hover hands off the wall for 2 seconds without arching.'],
    ['Flaring the lower ribs off the wall to reach higher.', 'Shrugging the shoulders up into the ears during the lift-off.']);

  M('mobility', 'Push', 'mob-sleeper-ir-pails', 'Sleeper Internal Rotation PAILs/RAILs', 'Bodyweight', 'mobShoulderCar', { kind: 'sleeper' },
    'rotator-cuff:95 rear-delts:90 mid-traps:72 side-delts:68 lower-traps:68 forearms:58 forearm-extensors:56',
    '3 × 30–45 s / side', '60 s', 'control',
    {
      joint: 'Shoulder IR · Posterior capsule',
      focus: 'PAILs press / RAILs pull-down',
      breath: 'Steady nasal · 10 s iso ramp',
      active: ['mid-traps', 'lower-traps', 'forearms', 'forearm-extensors'],
    },
    'Isometric internal-rotation ramps in the sleeper position target tight posterior rotator-cuff fibers while preventing anterior shoulder pinch.',
    ['shoulders|Roll slightly back (~15°) off the point of your shoulder blade.', 'elbows|Hold the bottom elbow at 90° slightly below shoulder height.', 'wrists|Press wrist gently up into your top hand (PAILs), then actively pull down toward the floor.'],
    ['Lying flat on top of the humeral head and pinching the front shoulder.', 'Forcing the wrist down aggressively through sharp joint pain.']);

  M('mobility', 'Push', 'mob-wall-pec-opener', 'Active Wall Pec Opener', 'Bodyweight', 'mobShoulderCar', { kind: 'pecWall' },
    'mid-lower-chest:95 upper-chest:92 front-delts:88 biceps-short:80 biceps-long:76 mid-traps:74 rear-delts:72 rotator-cuff:68 serratus:56',
    '3 × 30–45 s / side', '45 s', 'control',
    {
      joint: 'Horizontal abd · Anterior shoulder',
      focus: 'Active wall press & peel-off',
      breath: 'Slow exhale rotating chest',
      active: ['mid-traps', 'rear-delts', 'rotator-cuff', 'serratus'],
    },
    'Alternating gentle palm pressure into the wall with active scapular retraction opens shortened pecs and biceps without stressing the front capsule.',
    ['shoulders|Draw the shoulder blade back and down before turning your chest away.', 'hands|Press palm firmly into the wall for 8 s, then actively try to peel it off.', 'core|Keep ribs stacked over your pelvis—do not arch the lower back.'],
    ['Letting the front of the shoulder roll forward into the stretch.', 'Rotating too far so tension shifts from pec muscle into anterior joint pinch.']);

  M('mobility', 'Pull', 'mob-bench-lat-opener', 'Kneeling Bench Overhead Lat Opener', 'Bench', 'mobShoulderCar', { kind: 'latBench' },
    'lats:96 triceps-long:90 serratus:78 lower-traps:74 mid-lower-chest:70 upper-abs:68 upper-chest:66 rotator-cuff:64 triceps-lateral:62',
    '3 × 30–45 s', '60 s', 'control',
    {
      joint: 'Overhead shoulder + T-spine ext',
      focus: 'Active elbow press into bench',
      breath: 'Long exhale sinking sternum',
      active: ['serratus', 'lower-traps', 'upper-abs', 'rotator-cuff', 'triceps-lateral'],
    },
    'Anchoring elbows on a bench in full flexion lengthens lats and triceps long head while mobilizing stiff thoracic extension.',
    ['elbows|Set elbows shoulder-width on the bench with palms facing each other.', 'core|Keep ribs gently tucked so extension happens in the upper back, not lower back.', 'chest|Press elbows down actively for 8 s, then exhale and sink chest softly deeper.'],
    ['Swaying the lower back into deep lumbar hyperextension.', 'Flaring elbows far wider than shoulder width.']);

  M('mobility', 'Push', 'mob-active-chest-opener', 'Banded Active Chest Opener', 'Band', 'mobShoulderCar', { kind: 'reverseFlyOpen' },
    'upper-chest:91 mid-lower-chest:90 rear-delts:88 front-delts:86 mid-traps:86 lower-traps:80 rotator-cuff:78 biceps-short:74 side-delts:70',
    '3 × 10–12', '45 s', 'control',
    {
      joint: 'Shoulder horizontal abd · Posture',
      focus: 'Active posterior pull-open',
      breath: 'Inhale opening · Pause 2 s',
      active: ['rear-delts', 'mid-traps', 'lower-traps', 'rotator-cuff', 'side-delts'],
    },
    'Opening the arms wide against light elastic resistance pairs anterior chest stretching with active posterior-chain postural control.',
    ['shoulders|Keep shoulder blades depressed and glide them smoothly around the ribs.', 'hands|Sweep arms wide with palms slightly turned up and pause 2 s at end range.', 'core|Hold ribs knitted down—zero lower-back arch at peak stretch.'],
    ['Shrugging upper traps toward the ears as arms open.', 'Thrusting the ribcage forward to create fake range.']);

  // =========================================================================
  // DEEP SQUAT & FRONTAL-PLANE HIP (3 exercises)
  // =========================================================================

  M('mobility', 'Legs', 'mob-deep-squat-pry', 'Deep Squat Pry', 'Bodyweight', 'mobSquatPry', { kind: 'pry' },
    'adductors:92 glute-max:86 calves-soleus:82 tibialis:78 quads-inner:76 quads-outer:74 glute-med:74 lower-back:68 upper-abs:58',
    '3 × 30–45 s', '60 s', 'control',
    {
      joint: 'Deep hip flexion + Ankle DF',
      focus: 'Active knee pry & tall spine',
      breath: 'Deep belly breaths at bottom',
      active: ['tibialis', 'glute-med', 'lower-back', 'upper-abs'],
    },
    'Sitting active at the bottom of a deep squat while prying knees outward opens groin, hips, and ankles simultaneously.',
    ['feet|Keep both heels planted flat on the floor—elevate heels slightly if needed.', 'elbows|Wedge elbows gently inside knees and press knees outward against resistance.', 'chest|Lift sternum tall and shift smoothly over one ankle, then the other.'],
    ['Collapsing passively onto collapsed foot arches.', 'Rounding the entire spine into a slouched ball.']);

  M('mobility', 'Legs', 'mob-cossack-shift', 'Cossack Mobility Shift', 'Bodyweight', 'mobSquatPry', { kind: 'cossack' },
    'adductors:96 hamstrings-inner:88 glute-med:84 quads-inner:82 quads-outer:80 glute-max:78 calves-soleus:72 tibialis:66 hamstrings-outer:60',
    '3 × 6–8 / side', '60 s', 'control',
    {
      joint: 'Frontal hip · Adductor & ankle',
      focus: 'Low horizontal transition',
      breath: 'Exhale sinking · 2 s pause',
      active: ['glute-med', 'quads-outer', 'glute-max', 'tibialis', 'hamstrings-outer'],
    },
    'Gliding low side-to-side across a wide stance builds active end-range strength through the adductors, inner hamstrings, and ankle.',
    ['feet|Keep the working heel flat while turning the straight leg’s toes skyward.', 'hips|Glide hips horizontally across rather than popping all the way up.', 'knees|Track the bent knee smoothly over the outer toes.'],
    ['Rolling onto the inside edge of the working foot.', 'Bouncing rapidly out of the bottom adductor stretch.']);

  M('mobility', 'Legs', 'mob-deep-squat-sky-reach', 'Deep Squat Sky Reach', 'Bodyweight', 'mobSquatPry', { kind: 'deepReach' },
    'adductors:84 obliques:84 mid-traps:82 lower-traps:80 glute-max:78 rear-delts:76 mid-lower-chest:74 calves-soleus:72 quads-outer:70 quads-inner:70 tibialis:64',
    '3 × 6 / side', '45 s', 'control',
    {
      joint: 'Deep squat + T-spine rotation',
      focus: 'Anchored knee + overhead twist',
      breath: 'Exhale reaching skyward',
      active: ['mid-traps', 'lower-traps', 'rear-delts', 'quads-outer', 'quads-inner', 'tibialis'],
    },
    'Blocking one knee from the bottom of a deep squat isolates thoracic rotation and overhead reach under full lower-body flexion.',
    ['elbows|Anchor the lower forearm firmly inside your knee so the hip stays open.', 'hands|Reach the free hand straight to the ceiling and track fingertips with your eyes.', 'feet|Stay grounded evenly through both heels throughout the rotation.'],
    ['Letting the opposite knee cave inward as you twist.', 'Lifting heels off the floor when reaching upward.']);

  // =========================================================================
  // POSTERIOR CHAIN & LOADED FLEXIBILITY (4 exercises)
  // =========================================================================

  M('mobility', 'Pull', 'mob-jefferson-curl', 'Jefferson Curl', 'Dumbbell', 'mobHingeMob', { kind: 'jefferson' },
    'lower-back:95 hamstrings-outer:92 hamstrings-inner:90 glute-max:76 calves-gastroc:74 upper-abs:68 lower-abs:66 forearms:64 neck:64 upper-traps:58',
    '3 × 5–6', '60–90 s', 'control',
    {
      joint: 'Segmental spine + Hamstrings',
      focus: 'Loaded end-range articulation',
      breath: 'Slow exhale curling down',
      active: ['glute-max', 'upper-abs', 'lower-abs', 'forearms', 'neck', 'upper-traps'],
    },
    'Lightly loaded sequential spinal flexion strengthens connective tissues across the entire posterior chain and expands straight-leg hamstring length.',
    ['head|Start with a gentle chin tuck and roll slowly down one vertebra at a time.', 'knees|Keep knees softly locked straight while letting the light weight hang close.', 'hips|Reverse strictly from the pelvis upward—tailbone first, head last.'],
    ['Using heavy weight before mastering slow unweighted segmental control.', 'Hinging flat-backed instead of articulating each spinal segment.']);

  M('mobility', 'Legs', 'mob-loaded-pancake', 'Loaded Straddle Pancake', 'Dumbbell', 'mobHingeMob', { kind: 'pancake' },
    'adductors:95 hamstrings-inner:94 hamstrings-outer:86 hip-flexors:82 lower-back:74 quads-center:74 quads-outer:64 lower-abs:60',
    '3 × 8–10', '60 s', 'control',
    {
      joint: 'Hip abduction + Flexion · Straddle',
      focus: 'Active anterior pelvic tilt',
      breath: 'Exhale folding · 3 s end hold',
      active: ['hip-flexors', 'quads-center', 'quads-outer', 'lower-abs'],
    },
    'Contracting quads and hip flexors while hinging forward in a wide straddle unlocks deep pancake range through active anterior pelvic tilt.',
    ['hips|Tilt your pelvis forward first—lead with the belly button, not the forehead.', 'knees|Keep quads lightly active with kneecaps and toes pointing straight up.', 'core|Use light counterbalance weight and actively pull yourself into end range.'],
    ['Rounding only the upper back while the pelvis stays tucked under.', 'Letting feet and knees roll inward toward the floor.']);

  M('mobility', 'Legs', 'mob-straddle-good-morning', 'Seated Straddle Good Morning', 'Dowel', 'mobHingeMob', { kind: 'goodMorning' },
    'adductors:92 hamstrings-inner:91 lower-back:88 hamstrings-outer:86 glute-max:78 mid-traps:68 hip-flexors:68 quads-center:58',
    '3 × 8–10', '60 s', 'control',
    {
      joint: 'Hip hinge · Wide straddle',
      focus: 'Loaded flat-back end-range',
      breath: 'Inhale hinge · Exhale tall',
      active: ['lower-back', 'glute-max', 'mid-traps', 'hip-flexors', 'quads-center'],
    },
    'Hinging tall with a dowel or light bar across the upper back trains flat-spine hip flexion strength through wide adductor length.',
    ['lowerback|Keep the spine rigidly neutral from tailbone to crown as you hinge.', 'knees|Anchor legs wide with knees straight and toes pointed skyward.', 'hips|Pause 2 seconds at peak hamstring-adductor stretch, then drive tall through the hips.'],
    ['Slumping the thoracic spine to chase extra forward depth.', 'Bending the knees to relieve hamstring tension.']);

  M('mobility', 'Legs', 'mob-supine-active-leg-lower', 'Supine Active Leg Lower', 'Bodyweight', 'mobHingeMob', { kind: 'activeLegLower' },
    'hamstrings-outer:94 hamstrings-inner:92 hip-flexors:86 quads-center:82 lower-abs:80 upper-abs:68 calves-gastroc:66 quads-outer:62',
    '3 × 8–10 / side', '45 s', 'control',
    {
      joint: 'Hip flexion · Active SLR',
      focus: 'Reciprocal quad-driven stretch',
      breath: 'Exhale raising · Neutral pelvis',
      active: ['hip-flexors', 'quads-center', 'lower-abs', 'upper-abs', 'quads-outer'],
    },
    'Driving one straight leg overhead via quad and hip-flexor contraction triggers reciprocal inhibition to rapidly unlock active hamstring range.',
    ['knees|Lock both knees completely straight and pull toes back toward your shins.', 'lowerback|Keep your lower back quietly grounded on the mat—no pelvic tuck.', 'hips|Raise and lower slowly with smooth control while the opposite heel presses down.'],
    ['Letting the resting leg bend or lift off the floor.', 'Swinging the moving leg upward with momentum.']);

  // =========================================================================
  // ANKLE, CALF & SHIN MOBILITY (4 exercises)
  // =========================================================================

  M('mobility', 'Legs', 'mob-ankle-pails-rails', 'Ankle Dorsiflexion PAILs/RAILs', 'Bodyweight', 'mobAnkleMob', { kind: 'pailsRails' },
    'calves-soleus:96 tibialis:92 calves-gastroc:82 quads-inner:62 quads-outer:58 hip-flexors:52',
    '3 × 30–45 s / side', '60 s', 'control',
    {
      joint: 'Talocrural ankle · Dorsiflexion',
      focus: 'PAILs gas-pedal / RAILs pull',
      breath: 'Slow nasal · 10 s end ramp',
      active: ['tibialis', 'quads-inner', 'quads-outer', 'hip-flexors'],
    },
    'End-range isometric plantarflexion (PAILs) followed immediately by active tibialis pull-in (RAILs) expands true ankle dorsiflexion for deeper squats.',
    ['feet|Keep the entire front heel glued solidly to the floor throughout.', 'knees|Track the knee smoothly over the second and third toes into end range.', 'ankles|Press forefoot down for 10 s, then contract shins hard to pull shin further forward.'],
    ['Letting the front heel peel off the mat to chase knee travel.', 'Allowing the ankle arch to collapse inward.']);

  M('mobility', 'Legs', 'mob-soleus-wall-drive', 'Bent-Knee Soleus Wall Drive', 'Bodyweight', 'mobAnkleMob', { kind: 'soleusWall' },
    'calves-soleus:94 tibialis:86 calves-gastroc:76 quads-inner:60 quads-outer:56 glute-med:50',
    '3 × 10–12 / side', '45 s', 'control',
    {
      joint: 'Ankle dorsiflexion · Bent knee',
      focus: 'Active knee-over-toe glide',
      breath: 'Exhale driving knee forward',
      active: ['tibialis', 'quads-inner', 'quads-outer', 'glute-med'],
    },
    'Rhythmic bent-knee drives slacken the gastrocnemius to target deep soleus tissue and posterior talar glide directly.',
    ['feet|Start a palm-width from the wall and keep the front heel flat.', 'knees|Drive the knee straight over the outer toes toward the wall and pause 2 s.', 'ankles|Use your front shin muscle actively to pull the knee forward.'],
    ['Popping the heel off the ground just to touch the wall.', 'Letting the knee dive inward across the big toe.']);

  M('mobility', 'Legs', 'mob-gastroc-active-pulse', 'Straight-Leg Gastroc Active Pulse', 'Bodyweight', 'mobAnkleMob', { kind: 'gastrocDrive' },
    'calves-gastroc:96 calves-soleus:86 tibialis:78 quads-outer:64 quads-inner:64 hamstrings-outer:58 glute-max:56',
    '3 × 10–12 / side', '45 s', 'control',
    {
      joint: 'Ankle DF · Straight rear knee',
      focus: 'Active heel-drive & quad lock',
      breath: 'Slow exhale sinking heel',
      active: ['tibialis', 'quads-outer', 'quads-inner', 'glute-max'],
    },
    'Locking the rear knee straight places full tension across the biarticular gastrocnemius while active pulses build end-range elastic compliance.',
    ['knees|Keep the trailing knee locked straight with toes pointed straight ahead.', 'ankles|Sink the rear heel smoothly into the floor, then pulse gently up and back down.', 'hips|Shift hips forward as a unit rather than bending at the waist.'],
    ['Turning the rear foot far outward to escape calf tension.', 'Bending the rear knee during the downward heel drive.']);

  M('mobility', 'Legs', 'mob-kneeling-tibialis-rock', 'Kneeling Tibialis Rock', 'Bodyweight', 'mobAnkleMob', { kind: 'shinKneel' },
    'tibialis:95 quads-center:74 quads-outer:70 quads-inner:70 calves-soleus:64 upper-abs:60 lower-abs:58 calves-gastroc:56',
    '3 × 8–10', '45 s', 'control',
    {
      joint: 'Ankle plantarflexion · Anterior shin',
      focus: 'Controlled lean-back hover',
      breath: 'Calm nasal · 2 s end hover',
      active: ['calves-soleus', 'calves-gastroc', 'upper-abs', 'lower-abs'],
    },
    'Sitting over flat insteps and rocking gently backward restores full ankle plantarflexion and anterior shin tissue glide.',
    ['feet|Lay shoelaces flat on a mat with heels tucked straight beneath your hips.', 'knees|Lean smoothly back onto your hands until knees lightly hover 2–4 cm off the floor.', 'core|Keep chest lifted and lower knees slowly without dropping.'],
    ['Letting ankles splay outward instead of staying neutral.', 'Forcing high knee lift through sharp front-ankle pinching.']);

  // =========================================================================
  // HIP FLEXOR, QUAD & GROIN MOBILITY (4 exercises)
  // =========================================================================

  M('mobility', 'Legs', 'mob-active-couch-stretch', 'Active Couch Stretch', 'Bench', 'mobHipFlexor', { kind: 'couch' },
    'hip-flexors:96 quads-center:94 quads-outer:84 glute-max:84 quads-inner:82 lower-abs:72 upper-abs:66 glute-med:58',
    '3 × 30–45 s / side', '60 s', 'control',
    {
      joint: 'Hip extension + Knee flexion',
      focus: 'Glute-driven posterior tilt',
      breath: 'Long exhale · Squeeze rear glute',
      active: ['glute-max', 'lower-abs', 'upper-abs', 'glute-med'],
    },
    'Combining rear-foot elevation with hard glute contraction and posterior pelvic tilt opens both iliopsoas and rectus femoris simultaneously.',
    ['hips|Tuck your tailbone under and squeeze the rear glute hard before gliding forward.', 'core|Keep ribs knitted down over the pelvis—zero lower-back arch.', 'knees|Pad the back knee and keep the front shin vertical for balance.'],
    ['Arching the lower back dramatically to lift the torso upright.', 'Allowing the rear glute to go slack so the pelvis tips forward.']);

  M('mobility', 'Legs', 'mob-worlds-greatest-stretch', 'World’s Greatest Stretch', 'Bodyweight', 'mobHipFlexor', { kind: 'wgs' },
    'hip-flexors:92 adductors:86 glute-max:86 obliques:82 hamstrings-outer:78 hamstrings-inner:78 mid-traps:76 rear-delts:74 mid-lower-chest:70 serratus:70 quads-outer:66 calves-gastroc:60',
    '3 × 5–6 / side', '45 s', 'control',
    {
      joint: 'Hip + T-spine · Full-body flow',
      focus: 'Lunge instep to sky reach',
      breath: 'Exhale dropping elbow & twisting',
      active: ['obliques', 'mid-traps', 'rear-delts', 'serratus', 'quads-outer', 'calves-gastroc'],
    },
    'Linking a long lunge, inside-elbow drop, and thoracic sky rotation integrates hip-flexor extension, front-hip flexion, groin length, and mid-back twist.',
    ['knees|Keep the back knee lifted and active while pressing back through the rear heel.', 'elbows|Drop the inside elbow smoothly toward your front instep before rotating open.', 'chest|Open the sternum wide toward the front leg and reach long toward the ceiling.'],
    ['Dropping the rear knee limply and rushing the transition.', 'Letting the front foot roll onto its outer edge during the twist.']);

  M('mobility', 'Legs', 'mob-frog-adductor-rocks', 'Frog Adductor Rocks', 'Bodyweight', 'mobHipFlexor', { kind: 'frogRock' },
    'adductors:95 glute-med:74 glute-max:72 hamstrings-inner:72 upper-abs:64 lower-abs:64 serratus:56 lower-back:54',
    '3 × 8–10', '45 s', 'control',
    {
      joint: 'Hip abduction · Deep groin',
      focus: 'Neutral-pelvis backward rock',
      breath: 'Long exhale sinking hips back',
      active: ['glute-med', 'upper-abs', 'lower-abs', 'serratus', 'lower-back'],
    },
    'Slow neutral-spine hip rocks in wide knee abduction safely lengthen tight adductor magnus and gracilis fibers with active pelvic control.',
    ['knees|Pad knees comfortably and align ankles straight behind knees with inner feet flat.', 'lowerback|Hold a neutral spine—stop rocking back before your tailbone tucks under.', 'hips|Press inner knees gently down for 3 s at end range, then glide forward smoothly.'],
    ['Tucking the pelvis into lumbar rounding to push hips further back.', 'Flaring feet inward toward each other instead of keeping shins parallel.']);

  M('mobility', 'Legs', 'mob-reverse-nordic-reach', 'Reverse Nordic Active Quad Reach', 'Bodyweight', 'mobHipFlexor', { kind: 'quadReach' },
    'quads-center:96 quads-outer:92 quads-inner:92 hip-flexors:86 glute-max:78 upper-abs:76 lower-abs:74 tibialis:68',
    '3 × 6–8', '60 s', 'control',
    {
      joint: 'Knee flexion + Hip extension',
      focus: 'Loaded active eccentric length',
      breath: 'Inhale lean · Exhale drive tall',
      active: ['glute-max', 'upper-abs', 'lower-abs', 'tibialis'],
    },
    'Leaning back as a rigid hip-extended plank loads the biarticular rectus femoris across its full stretched range for bulletproof quad mobility.',
    ['hips|Squeeze glutes hard so hips stay completely flat from knees to shoulders.', 'core|Brace abs tight to prevent lumbar arching during the lean.', 'knees|Lower slowly only as far as you can smoothly pull back up without bending at the waist.'],
    ['Sitting hips back toward the heels instead of staying straight.', 'Dropping uncontrolled into deep knee flexion.']);

  // =========================================================================
  // ARMS, ELBOWS & WRISTS (4 exercises)
  // =========================================================================

  M('mobility', 'Pull', 'mob-biceps-extension-opener', 'Behind-Back Biceps Extension Opener', 'Bodyweight', 'mobArmMob', { kind: 'bicepsOpen' },
    'biceps-long:95 biceps-short:93 brachialis:84 front-delts:84 triceps-long:80 triceps-lateral:78 rear-delts:76 upper-chest:74 mid-traps:70 forearm-extensors:60',
    '3 × 30–45 s', '45 s', 'control',
    {
      joint: 'Shoulder ext + Elbow extension',
      focus: 'Active triceps-locked reach',
      breath: 'Slow exhale opening chest',
      active: ['triceps-long', 'triceps-lateral', 'rear-delts', 'mid-traps', 'forearm-extensors'],
    },
    'Extending straight supinated arms behind the torso stretches both biceps heads and anterior delts while triceps actively lock the elbows.',
    ['elbows|Contract triceps gently to keep elbows fully straight behind you.', 'shoulders|Roll shoulders back and down—avoid letting them hunch forward.', 'chest|Stay tall with ribs stacked while gradually reaching hands further back.'],
    ['Rounding the shoulders forward into an anterior slump.', 'Bending the elbows slightly and losing the biceps long-head stretch.']);

  M('mobility', 'Push', 'mob-overhead-triceps-opener', 'Overhead Triceps Active Opener', 'Bodyweight', 'mobArmMob', { kind: 'tricepsOverhead' },
    'triceps-long:96 triceps-lateral:92 lats:80 brachialis:78 biceps-short:74 biceps-long:72 serratus:70 lower-traps:68 upper-abs:58',
    '3 × 30–45 s / side', '45 s', 'control',
    {
      joint: 'Overhead elbow flexion · Long head',
      focus: 'Active PAILs press / RAILs flex',
      breath: 'Exhale keeping ribs stacked',
      active: ['brachialis', 'biceps-short', 'biceps-long', 'serratus', 'lower-traps', 'upper-abs'],
    },
    'Pairing full overhead shoulder flexion with deep active elbow bending lengthens the biarticular triceps long head for smoother overhead lockout.',
    ['elbows|Point the working elbow straight skyward beside your ear.', 'core|Keep ribs knitted down—avoid flaring your lower back to gain arm height.', 'hands|Actively pull fingertips further down your upper back using your biceps.'],
    ['Pushing the head forward into your upper arm.', 'Flaring the ribcage forward instead of opening the shoulder.']);

  M('mobility', 'Pull', 'mob-wrist-flexor-rocks', 'Tabletop Wrist Flexor Rocks', 'Bodyweight', 'mobArmMob', { kind: 'wristFlex' },
    'forearms:96 forearm-extensors:78 triceps-lateral:68 serratus:66 biceps-short:64 brachialis:62 front-delts:58',
    '3 × 10–12', '45 s', 'control',
    {
      joint: 'Wrist extension · Flexor length',
      focus: 'Active fingertip floor press',
      breath: 'Steady nasal · 2 s end rock',
      active: ['forearm-extensors', 'triceps-lateral', 'serratus', 'front-delts'],
    },
    'Rocking gently over straight-arm palms while pressing fingertips actively into the floor builds loaded wrist-extension capacity for pressing and handstands.',
    ['hands|Spread fingers wide and keep the base knuckles pressed flush to the floor.', 'elbows|Keep elbows locked straight and turn inner elbows gently forward.', 'wrists|Shift smoothly forward and back, pausing 2 s at comfortable end range.'],
    ['Letting the palm heels pop rapidly off the mat.', 'Bending elbows to offload wrist extension.']);

  M('mobility', 'Pull', 'mob-wrist-extensor-rocks', 'Wrist Extensor Active Rocks', 'Bodyweight', 'mobArmMob', { kind: 'wristExt' },
    'forearm-extensors:96 brachialis:82 forearms:80 triceps-lateral:66 serratus:56 biceps-long:54',
    '3 × 8–10', '45 s', 'control',
    {
      joint: 'Wrist flexion · Extensor length',
      focus: 'Light dorsal load & fist curl',
      breath: 'Gentle nasal · Zero elbow bend',
      active: ['forearms', 'triceps-lateral', 'serratus', 'biceps-long'],
    },
    'Gently loading the backs of the hands with locked elbows lengthens overworked wrist extensors and brachioradialis to protect lateral elbows.',
    ['wrists|Keep weight light—shift hips slightly back over heels to control pressure.', 'elbows|Hold elbows softly locked straight with forearms rotated evenly.', 'hands|Slowly curl fingers into a gentle fist at end range, then open smoothly.'],
    ['Dumping full bodyweight onto the backs of the wrists.', 'Rushing or bending elbows during the stretch.']);

  // =========================================================================
  // CERVICAL SPINE & UPPER TRAPS (2 exercises)
  // =========================================================================

  M('mobility', 'Pull', 'mob-neck-cars', 'Cervical Neck CARs', 'Bodyweight', 'mobNeckCar', { kind: 'cars' },
    'neck:96 upper-traps:88 mid-traps:68 lower-traps:66 upper-abs:52',
    '2–3 × 4–5 / dir', '45 s', 'control',
    {
      joint: 'Cervical spine · 360° CARs',
      focus: 'Slow full-perimeter glide',
      breath: 'Calm nasal · Shoulders depressed',
      active: ['mid-traps', 'lower-traps', 'upper-abs'],
    },
    'Slow, controlled 360° neck circles train deep cervical joint control while keeping upper traps quiet and shoulder blades anchored.',
    ['shoulders|Keep both shoulder blades heavy and motionless down away from ears.', 'head|Scrape chin across collarbone, tip ear back gently, and trace a smooth pain-free circle.', 'core|Brace trunk subtly so motion stays strictly above the collarbones.'],
    ['Cranking backward rapidly into cervical compression.', 'Letting shoulders hike upward as the head tilts sideways.']);

  M('mobility', 'Pull', 'mob-cervical-chin-glide', 'Cervical Chin Glide', 'Bodyweight', 'mobNeckCar', { kind: 'chinGlide' },
    'neck:94 upper-traps:94 lower-traps:78 mid-traps:72 serratus:54',
    '3 × 8 / side', '45 s', 'control',
    {
      joint: 'Upper cervical + Upper trap',
      focus: 'Active depression & axial glide',
      breath: 'Long exhale · Reach arm down',
      active: ['lower-traps', 'mid-traps', 'serratus'],
    },
    'Pairing axial chin retraction with active opposite-shoulder depression relieves desk-posture upper-trap tension while restoring cervical alignment.',
    ['head|Glide your chin straight back like sliding a drawer—keep eyes level.', 'shoulders|Reach the opposite fingertips down toward the floor to depress the shoulder.', 'chest|Stand tall and tilt your ear gently away for 3 calm breaths.'],
    ['Tipping the chin down into your chest instead of gliding straight back.', 'Pulling forcefully on the side of your head with your hand.']);

  // =========================================================================
  // ANTERIOR CHAIN, CORE & LATERAL LINE (3 exercises)
  // =========================================================================

  M('mobility', 'Core', 'mob-crab-thoracic-reach', 'Crab Thoracic Reach', 'Bodyweight', 'mobCoreMob', { kind: 'crabReach' },
    'upper-chest:88 front-delts:88 glute-max:86 upper-abs:84 hip-flexors:82 triceps-lateral:82 biceps-long:78 mid-lower-chest:78 triceps-long:78 lower-back:76 biceps-short:74 rear-delts:74 hamstrings-outer:64 forearms:62',
    '3 × 5–6 / side', '60 s', 'control',
    {
      joint: 'T-spine ext + Hip bridge reach',
      focus: 'Active glute-driven arch',
      breath: 'Inhale reaching · Exhale down',
      active: ['glute-max', 'triceps-lateral', 'triceps-long', 'lower-back', 'rear-delts', 'hamstrings-outer', 'forearms'],
    },
    'Bridging hips skyward while reaching overhead opens the entire anterior chain—chest, shoulders, biceps, abs, and hip flexors—under active glute drive.',
    ['hips|Drive hips tall through strong glute contraction before extending the free arm.', 'shoulders|Push firmly through the support palm so the shoulder stays packed and stable.', 'hands|Reach the top arm long past your ear and rotate sternum subtly skyward.'],
    ['Collapsing into the supporting shoulder joint.', 'Dumping extension into the lower back with relaxed glutes.']);

  M('mobility', 'Core', 'mob-controlled-cobra', 'Controlled Cobra Extension', 'Bodyweight', 'mobCoreMob', { kind: 'cobraPress' },
    'upper-abs:94 lower-abs:92 lower-back:86 hip-flexors:84 lower-traps:76 triceps-lateral:74 mid-lower-chest:70 triceps-long:70 glute-max:66 forearms:58',
    '3 × 6–8', '45 s', 'control',
    {
      joint: 'Anterior trunk + Spine extension',
      focus: 'Pull sternum forward-up',
      breath: 'Inhale rising · Exhale hold 3 s',
      active: ['lower-back', 'lower-traps', 'triceps-lateral', 'triceps-long', 'glute-max', 'forearms'],
    },
    'Peeling the sternum forward and up with depressed shoulder blades opens tight abdominals and hip flexors while distributing extension evenly across the spine.',
    ['shoulders|Draw shoulder blades down and back—pull chest forward through your arms.', 'hips|Keep glutes lightly active and pelvis anchored softly toward the mat.', 'head|Keep neck long in line with the upper back rather than craning straight up.'],
    ['Shrugging shoulders up around the ears.', 'Jamming straight into locked arms and hinging purely at one lumbar spot.']);

  M('mobility', 'Core', 'mob-lateral-side-bend-reach', 'Standing Lateral Side-Bend Reach', 'Bodyweight', 'mobCoreMob', { kind: 'sideBendReach' },
    'obliques:95 lats:88 serratus:80 side-delts:76 triceps-long:74 glute-med:74 lower-back:70 upper-abs:68 lower-abs:64 upper-traps:56',
    '3 × 6–8 / side', '45 s', 'control',
    {
      joint: 'Lateral trunk + Overhead lat',
      focus: 'Long lateral arc & active return',
      breath: 'Inhale into side ribs · 3 s hold',
      active: ['glute-med', 'lower-back', 'upper-abs', 'lower-abs', 'upper-traps'],
    },
    'Reaching long overhead across midline opens the entire lateral fascial line—obliques, lats, serratus, and intercostals—with active oblique control.',
    ['hips|Keep hips squared forward and root the outside heel firmly down.', 'hands|Reach tall first before curving smoothly sideways into a long C-arc.', 'core|Breathe wide into the stretched ribcage, then pull tall with your obliques.'],
    ['Twisting or folding forward out of the side plane.', 'Collapsing passively into the compressed lower side.']);

  // =========================================================================
  // EXPANDED CARs, LOADED FLEXIBILITY & FULL-BODY END-RANGE CONTROL (+22)
  // =========================================================================

  M('mobility', 'Legs', 'mob-hip-cars-standing', 'Standing Hip CARs (360°)', 'Bodyweight', 'mobHip9090', { kind: 'hipCars' },
    'glute-med:94 hip-flexors:90 adductors:86 glute-max:84 obliques:68 lower-abs:62 hamstrings-outer:56',
    '2–3 × 4–5 / dir', '45 s', 'control',
    {
      joint: 'Hip ball-and-socket · 360° CARs',
      focus: 'Maximal pain-free capsular arc',
      breath: 'Steady nasal · Quiet pelvis',
      active: ['hip-flexors', 'obliques', 'lower-abs', 'glute-max'],
    },
    'Tracing the fullest controlled circle of the femur without letting the pelvis tilt lubricates the hip capsule and builds end-range rotational control.',
    ['hips|Keep both hip bones pointing strictly forward—zero lower-back arch.', 'knees|Lift knee high, open wide, rotate heel skyward, and sweep back slowly.', 'core|Brace trunk and press fingertips gently on a support if needed for purity.'],
    ['Tilting the pelvis sideways to fake a bigger hip circle.', 'Rushing through the tight internal-rotation transition.']);

  M('mobility', 'Legs', 'mob-shin-box-hip-extension', '90/90 Shin-Box to Hip Extension', 'Bodyweight', 'mobHip9090', { kind: 'shinBox' },
    'glute-max:92 glute-med:90 hip-flexors:84 adductors:82 quads-center:74 obliques:64 lower-abs:58',
    '3 × 6 / side', '60 s', 'control',
    {
      joint: 'Hip IR/ER + Full hip extension',
      focus: 'No-hands rise from 90/90',
      breath: 'Exhale rising · Inhale lower',
      active: ['glute-max', 'glute-med', 'obliques', 'lower-abs'],
    },
    'Driving smoothly from a seated 90/90 switch straight into tall kneeling hip extension links deep hip rotation directly to glute-driven extension.',
    ['hips|Press both shins firmly into the floor and squeeze glutes to rise tall.', 'chest|Keep torso stacked upright—avoid lunging forward with momentum.', 'knees|Lower slowly back onto your sit bones over 3 full seconds.'],
    ['Flopping back down onto the floor with gravity.', 'Over-arching the lower back at top extension instead of locking glutes.']);

  M('mobility', 'Legs', 'mob-hip-airplane', 'Supported Hip Airplane', 'Bodyweight', 'mobHip9090', { kind: 'airplane' },
    'glute-med:95 hamstrings-outer:88 hamstrings-inner:84 adductors:84 glute-max:82 calves-soleus:64 obliques:60',
    '3 × 5–6 / side', '60 s', 'control',
    {
      joint: 'Single-leg hip IR / ER · Hinged',
      focus: 'Pelvis rotating over fixed femur',
      breath: 'Slow exhale opening & closing',
      active: ['glute-med', 'glute-max', 'calves-soleus', 'obliques'],
    },
    'Rotating the pelvis open and closed over a grounded single-leg hinge strengthens deep hip rotators while mobilizing tight posterior and medial hip tissues.',
    ['hips|Hinge into a flat single-leg stance, then rotate the free hip smoothly open and shut.', 'knees|Keep a soft 15° bend in the stance knee pointing straight ahead.', 'feet|Grip the floor evenly through big toe, pinky toe, and heel.'],
    ['Twisting through the standing knee instead of the hip socket.', 'Dropping the chest down as the pelvis rotates open.']);

  M('mobility', 'Legs', 'mob-kneeling-adductor-rock', 'Half-Kneeling Lateral Adductor Rock', 'Bodyweight', 'mobSquatPry', { kind: 'kneelAdductor' },
    'adductors:95 hamstrings-inner:86 calves-soleus:74 glute-med:70 lower-back:58 upper-abs:54',
    '3 × 8–10 / side', '45 s', 'control',
    {
      joint: 'Unilateral hip abduction · Groin',
      focus: 'Neutral-spine hip rock back',
      breath: 'Exhale sinking back · 2 s pause',
      active: ['glute-med', 'lower-back', 'upper-abs'],
    },
    'Extending one straight leg out laterally from quadruped allows controlled, single-side adductor and medial hamstring lengthening with full ankle contact.',
    ['feet|Keep the extended leg’s entire foot pressed flat against the floor.', 'lowerback|Maintain a neutral flat back—stop rocking before your tailbone tucks.', 'hips|Glide hips slowly back toward your heel, pause 2 s, and press inner foot down softly.'],
    ['Rounding the lumbar spine to sit further back.', 'Letting the extended knee bend to dodge inner-thigh stretch.']);

  M('mobility', 'Legs', 'mob-elephant-walk', 'Alternating Elephant Walk', 'Bodyweight', 'mobHingeMob', { kind: 'elephantWalk' },
    'hamstrings-outer:93 hamstrings-inner:92 calves-gastroc:84 lower-back:76 quads-outer:64 quads-center:62',
    '3 × 10–12 / side', '45 s', 'control',
    {
      joint: 'Posterior chain · Knee lock glide',
      focus: 'Active alternating quad lock',
      breath: 'Calm rhythmic exhale per rep',
      active: ['quads-outer', 'quads-center', 'lower-back'],
    },
    'Alternating full knee extension in a supported forward fold gently glides the hamstrings, calves, and posterior fascia without overloading the spine.',
    ['hands|Keep fingertips resting on blocks, shins, or floor so your torso stays supported.', 'knees|Fully straighten one knee via firm quad contraction while the other knee softens.', 'hips|Keep weight centered over mid-foot and switch sides smoothly.'],
    ['Bouncing aggressively into the fold.', 'Rounding hard into pain instead of raising hand support height.']);

  M('mobility', 'Legs', 'mob-seated-pike-liftoff', 'Seated Pike Compression Lift-Off', 'Bodyweight', 'mobHingeMob', { kind: 'pikeLiftoff' },
    'hamstrings-outer:90 hamstrings-inner:90 hip-flexors:92 quads-center:88 lower-abs:86 upper-abs:76 quads-outer:72',
    '3 × 6–8', '60 s', 'control',
    {
      joint: 'Hip flexion · End-range compression',
      focus: 'Active quad/psoas heel hover',
      breath: 'Exhale lifting · 2 s hold',
      active: ['hip-flexors', 'quads-center', 'lower-abs', 'upper-abs', 'quads-outer'],
    },
    'Actively hovering straight heels off the floor in a seated pike builds active compression strength at end-range hamstring length.',
    ['hands|Plant fingertips beside mid-thighs or knees—further forward increases difficulty.', 'knees|Lock knees dead straight and point toes forward.', 'hips|Lean slightly forward over your hands and hover heels smoothly without jerking back.'],
    ['Leaning far backward to fake heel height.', 'Bending the knees to escape rectus femoris cramping.']);

  M('mobility', 'Legs', 'mob-half-kneeling-quad-pull', 'Half-Kneeling Active Quad Heel Pull', 'Bodyweight', 'mobHipFlexor', { kind: 'quadPull' },
    'quads-center:95 quads-outer:86 quads-inner:86 hip-flexors:90 hamstrings-inner:82 hamstrings-outer:78 glute-max:78 lower-abs:64',
    '3 × 8 / side', '60 s', 'control',
    {
      joint: 'Hip ext + Active knee flexion',
      focus: 'Hamstring-driven heel curl',
      breath: 'Exhale pulling heel · 3 s hold',
      active: ['hamstrings-inner', 'hamstrings-outer', 'glute-max', 'lower-abs'],
    },
    'Actively curling your rear heel toward your glute without grabbing the foot lengthens rectus femoris via reciprocal hamstring contraction.',
    ['hips|Tuck pelvis under and squeeze the rear glute tightly before curling.', 'knees|Pad the back knee and actively pull the heel toward your glute for 3 s.', 'core|Keep ribs stacked directly over pelvis—zero lower-back arch.'],
    ['Hyperextending the lower back as the heel lifts.', 'Using momentum to kick the heel up instead of squeezing hamstrings.']);

  M('mobility', 'Legs', 'mob-ankle-cars', 'Seated Ankle CARs (360°)', 'Bodyweight', 'mobAnkleMob', { kind: 'ankleCars' },
    'tibialis:94 calves-soleus:88 calves-gastroc:82',
    '2–3 × 5 / dir', '45 s', 'control',
    {
      joint: 'Talocrural + Subtalar · 360° CARs',
      focus: 'Isolated ankle circle, quiet shin',
      breath: 'Calm nasal · Full toe perimeter',
      active: ['tibialis', 'calves-soleus'],
    },
    'Locking the shin still while tracing the widest slow circle at the ankle restores joint capsule glide and lowers sprain risk.',
    ['knees|Wrap hands gently around the shin so the tibia cannot twist.', 'ankles|Draw the largest slow circle strictly from the ankle joint, not just the toes.', 'feet|Move evenly through dorsiflexion, inversion, plantarflexion, and eversion.'],
    ['Rotating the whole lower leg to fake ankle circles.', 'Wiggling only the toes rapidly instead of articulating the ankle.']);

  M('mobility', 'Legs', 'mob-slant-gastroc-rock', 'Elevated-Toe Gastroc-Hamstring Hinge', 'Step', 'mobAnkleMob', { kind: 'slantGastroc' },
    'calves-gastroc:95 calves-soleus:86 hamstrings-outer:84 hamstrings-inner:82 tibialis:72 lower-back:58',
    '3 × 8–10', '45 s', 'control',
    {
      joint: 'Ankle DF + Straight-knee hinge',
      focus: 'Loaded posterior fascia glide',
      breath: 'Exhale hinging · 2 s pause',
      active: ['tibialis', 'lower-back'],
    },
    'Elevating the forefeet on a step edge while hinging with a flat back connects full gastrocnemius stretch directly through the entire hamstring chain.',
    ['feet|Keep both heels heavy on the floor with forefeet resting securely on the step edge.', 'knees|Keep knees softly locked straight as hips push cleanly backward.', 'lowerback|Hinge with a long flat spine until you feel deep calf-to-hamstring tension.'],
    ['Rounding the upper back to reach lower.', 'Bending the knees and offloading the gastrocnemius.']);

  M('mobility', 'Push', 'mob-dowel-pass-through', 'Dowel Shoulder Pass-Through', 'Dowel', 'mobShoulderCar', { kind: 'dowelPass' },
    'upper-chest:92 mid-lower-chest:90 front-delts:88 side-delts:84 biceps-short:80 biceps-long:78 lats:78 rotator-cuff:76 lower-traps:72 serratus:66',
    '3 × 8–10', '45 s', 'control',
    {
      joint: 'Full bilateral shoulder arc',
      focus: 'Straight-arm overhead pass',
      breath: 'Inhale overhead · Ribs quiet',
      active: ['rotator-cuff', 'lower-traps', 'serratus', 'side-delts'],
    },
    'Passing a wide-grip dowel smoothly from front thighs over the crown to the lower back opens chest, anterior delts, biceps, and lats symmetrically.',
    ['elbows|Keep both elbows completely straight—widen grip if either arm wants to bend.', 'core|Lock ribs down so you never arch your lower back at the tightest overhead spot.', 'shoulders|Allow shoulder blades to elevate naturally overhead, then glide smoothly behind.'],
    ['Gripping too narrow so one shoulder pops forward ahead of the other.', 'Flaring the ribcage forward as the dowel crosses overhead.']);

  M('mobility', 'Pull', 'mob-prone-swimmer-hover', 'Prone Swimmer Hover (IR ↔ ER)', 'Bodyweight', 'mobShoulderCar', { kind: 'swimmer' },
    'rotator-cuff:95 lower-traps:92 mid-traps:88 rear-delts:88 side-delts:84 upper-traps:78 serratus:74 lats:70 lower-back:60',
    '3 × 5–6', '60 s', 'control',
    {
      joint: 'Glenohumeral · Full IR ↔ ER sweep',
      focus: 'Gravity-resisted hover transition',
      breath: 'Slow nasal · Max floor clearance',
      active: ['rotator-cuff', 'lower-traps', 'mid-traps', 'rear-delts', 'side-delts', 'serratus'],
    },
    'Sweeping hovering arms from overhead external rotation around to behind-back internal rotation trains active end-range shoulder strength through 180°.',
    ['shoulders|Lift arms high off the mat with shoulder blades gliding smoothly down.', 'hands|Rotate palms down as arms sweep past your sides, finishing knuckles near lower back.', 'head|Keep forehead hovered neutrally looking straight at the floor.'],
    ['Letting hands drag along the floor during the tight mid-arc.', 'Lifting the chest and arching the lower back to gain height.']);

  M('mobility', 'Push', 'mob-kb-arm-bar', 'Kettlebell Arm Bar Opener', 'Kettlebell', 'mobShoulderCar', { kind: 'armBar' },
    'mid-lower-chest:90 upper-chest:86 rotator-cuff:92 obliques:84 front-delts:82 serratus:80 lats:74 hip-flexors:68 rear-delts:66',
    '3 × 30–40 s / side', '60 s', 'control',
    {
      joint: 'Loaded shoulder centration + T-spine',
      focus: 'Vertical bell · Open hip roll',
      breath: 'Deep exhales settling hip',
      active: ['rotator-cuff', 'serratus', 'rear-delts', 'obliques'],
    },
    'Rolling onto your side while keeping a light kettlebell stacked vertically packs the humeral head deep into the socket while opening pecs and T-spine.',
    ['shoulders|Keep the loaded shoulder packed down away from your ear with arm strictly vertical.', 'hips|Step the top leg across and gently let the top hip melt toward the floor.', 'wrists|Lock wrist straight and gaze steadily up at the bell.'],
    ['Using a bell too heavy that pulls the shoulder out of alignment.', 'Letting the elbow bend as the torso rotates.']);

  M('mobility', 'Pull', 'mob-butchers-block-stretch', 'Butcher’s Block Bench Lat & Triceps Opener', 'Bench', 'mobShoulderCar', { kind: 'butcherBlock' },
    'lats:95 triceps-long:94 triceps-lateral:84 serratus:76 lower-traps:74 mid-lower-chest:66 upper-abs:62 rotator-cuff:62',
    '3 × 30–45 s', '60 s', 'control',
    {
      joint: 'Overhead flexion + Deep elbow flex',
      focus: 'Dowel-anchored triceps/lat stretch',
      breath: 'Long exhale sinking sternum',
      active: ['serratus', 'lower-traps', 'upper-abs', 'rotator-cuff'],
    },
    'Holding a dowel behind the head with elbows anchored on a bench stretches both biarticular lats and triceps long head while mobilizing thoracic extension.',
    ['elbows|Set elbows close together on the bench edge and hold dowel palms-up behind neck.', 'core|Keep ribs gently tucked so stretch focuses on upper back and lats, not lumbar sag.', 'chest|Exhale slowly as hips glide back and chest sinks smoothly between upper arms.'],
    ['Flaring elbows wide off the bench.', 'Collapsing into excessive lower-back hyperextension.']);

  M('mobility', 'Pull', 'mob-wall-angel-glide', 'Seated Back-to-Wall Angel', 'Bodyweight', 'mobShoulderCar', { kind: 'wallAngel' },
    'lower-traps:94 mid-traps:90 rotator-cuff:90 upper-chest:84 side-delts:82 serratus:82 mid-lower-chest:76 rear-delts:76 upper-abs:62',
    '3 × 8–10', '60 s', 'control',
    {
      joint: 'Shoulder ER + Overhead glide',
      focus: 'Wrists & elbows flush to wall',
      breath: 'Exhale sliding up · Ribs pinned',
      active: ['lower-traps', 'mid-traps', 'rotator-cuff', 'serratus', 'rear-delts', 'upper-abs'],
    },
    'Gliding from a W to a Y with back, elbows, and wrists kept flush to a wall trains external rotation and lower-trap upward rotation against chest tightness.',
    ['lowerback|Keep tailbone, mid-back, and back of head resting quietly against the wall.', 'wrists|Keep backs of wrists and elbows touching the wall as you slide smoothly upward.', 'shoulders|Stop lifting the instant your ribs flare or wrists peel away.'],
    ['Arching the lower back off the wall to force hands overhead.', 'Shrugging upper traps toward the ears.']);

  M('mobility', 'Pull', 'mob-banded-shoulder-distraction', 'Banded Overhead Lat & Capsule Distraction', 'Band', 'mobShoulderCar', { kind: 'bandDistract' },
    'lats:94 triceps-long:88 rear-delts:82 rotator-cuff:84 serratus:78 lower-traps:72 obliques:64',
    '3 × 30–45 s / side', '45 s', 'control',
    {
      joint: 'Glenohumeral inferior-posterior glide',
      focus: 'Banded traction + active palm turn',
      breath: 'Deep lat-rib exhales · Slow supinate',
      active: ['rotator-cuff', 'serratus', 'lower-traps', 'obliques'],
    },
    'Gentle overhead band traction creates capsular space while turning the palm upward targets tight latissimus and teres major insertions.',
    ['hands|Loop band around wrist and step back into light steady traction.', 'hips|Hinge back with ribs tucked and rotate palm slowly toward the ceiling.', 'shoulders|Breathe deeply into the stretched armpit without jamming the shoulder forward.'],
    ['Using an overly thick band that yanks the shoulder joint.', 'Dumping the lower back into a deep sway.']);

  M('mobility', 'Pull', 'mob-kneeling-wall-windmill', 'Half-Kneeling Wall Thoracic Windmill', 'Bodyweight', 'mobThoracic', { kind: 'wallWindmill' },
    'obliques:92 mid-lower-chest:86 upper-chest:84 mid-traps:82 rear-delts:80 front-delts:76 rotator-cuff:72 glute-med:60',
    '3 × 6–8 / side', '45 s', 'control',
    {
      joint: 'Thoracic rotation · Wall-blocked hip',
      focus: '180° overhead-to-back wall trace',
      breath: 'Long exhale sweeping behind',
      active: ['mid-traps', 'rear-delts', 'rotator-cuff', 'glute-med'],
    },
    'Kneeling beside a wall locks the inside knee and hip so tracing a large overhead wall circle drives pure thoracic extension and rotation.',
    ['knees|Press the inside knee gently against the wall to anchor the pelvis.', 'hands|Trace fingertips continuously along the wall up, overhead, and behind you.', 'chest|Turn your sternum to follow your hand—keep eyes tracking fingertips.'],
    ['Pulling the inside knee away from the wall to fake rotation.', 'Bending the moving elbow to dodge tight chest range.']);

  M('mobility', 'Core', 'mob-thoracic-bench-extension', 'Bench-Supported Thoracic Extension', 'Bench', 'mobThoracic', { kind: 'benchExt' },
    'upper-abs:90 lower-abs:80 mid-lower-chest:84 lats:84 lower-traps:78 upper-chest:76 triceps-long:72 serratus:66',
    '3 × 8–10', '45 s', 'control',
    {
      joint: 'Mid-thoracic extension · Supported',
      focus: 'Ribs anchored · Upper-back hinge',
      breath: 'Exhale extending · Inhale return',
      active: ['lower-traps', 'serratus', 'lower-abs'],
    },
    'Supporting the mid-back across a bench edge with pelvis braced isolates stubborn thoracic extension while opening anterior chest and abdominal fascia.',
    ['hips|Keep hips low and abs lightly braced so the lower back never hyperextends.', 'head|Cradle hands gently behind head with elbows pointing softly upward.', 'upperback|Exhale as you drape strictly over the mid-back pivot, pause 2 s, then return.'],
    ['Lifting the hips up and extending purely through the lower back.', 'Pulling forcefully on the neck with your hands.']);

  M('mobility', 'Pull', 'mob-wrist-cars', 'Isolated Wrist CARs (360°)', 'Bodyweight', 'mobArmMob', { kind: 'wristCars' },
    'forearms:95 forearm-extensors:94 brachialis:68',
    '2–3 × 5 / dir', '45 s', 'control',
    {
      joint: 'Radiocarpal wrist · 360° CARs',
      focus: 'Locked forearm · Full wrist circle',
      breath: 'Calm nasal · Zero forearm roll',
      active: ['forearms', 'forearm-extensors'],
    },
    'Holding the forearm strictly stationary while tracing maximum wrist circles builds carpal joint space and flexor/extensor end-range control.',
    ['elbows|Grip your working forearm firmly with the free hand so radius and ulna cannot twist.', 'hands|Keep fingers long and together—avoid curling fingers into a fist.', 'wrists|Trace the absolute outer edge of flexion, ulnar deviation, extension, and radial tilt.'],
    ['Rotating the forearm bone to fake a bigger circle.', 'Rushing rapidly through tight extension corners.']);

  M('mobility', 'Pull', 'mob-dowel-forearm-rotation', 'Dowel Forearm Pronation/Supination Glide', 'Dowel', 'mobArmMob', { kind: 'dowelForearm' },
    'forearm-extensors:93 forearms:92 brachialis:84 biceps-short:74',
    '3 × 8–10 / side', '45 s', 'control',
    {
      joint: 'Radioulnar joint · Pronation / Supination',
      focus: 'End-range levered rotation',
      breath: 'Steady nasal · 2 s end pause',
      active: ['brachialis', 'biceps-short'],
    },
    'Using the offset leverage of a dowel with a pinned 90° elbow restores full forearm pronation and supination while strengthening elbow stabilizers.',
    ['elbows|Keep elbow glued quietly against your ribs at a strict 90° bend.', 'wrists|Rotate slowly until palm faces fully skyward, pause 2 s, then rotate fully down.', 'shoulders|Keep shoulder down and still—zero trunk lean to gain twist.'],
    ['Flaring the elbow away from the body to cheat supination.', 'Letting the weighted end of the dowel drop fast into end range.']);

  M('mobility', 'Pull', 'mob-wall-biceps-opener', 'Wall Behind-Hip Biceps & Brachialis Opener', 'Bodyweight', 'mobArmMob', { kind: 'wallBiceps' },
    'biceps-short:95 biceps-long:94 brachialis:88 forearms:82 front-delts:78 upper-chest:70 triceps-lateral:68 rear-delts:64',
    '3 × 30–40 s / side', '45 s', 'control',
    {
      joint: 'Elbow extension + Shoulder ext',
      focus: 'Palm-down wall anchor & turn',
      breath: 'Slow exhale · Lock triceps gently',
      active: ['triceps-lateral', 'rear-delts'],
    },
    'Planting the flat palm against a wall behind your hip with fingers pointed downward opens both biceps heads, brachialis, and wrist flexors simultaneously.',
    ['hands|Press full palm and fingers flat on the wall at hip height, fingers angled back/down.', 'elbows|Gently engage triceps to keep the elbow straight without snapping.', 'shoulders|Draw the shoulder blade back and rotate chest slightly away until a clean stretch appears.'],
    ['Letting the shoulder slump forward into anterior pinch.', 'Hyperextending the elbow aggressively into joint pain.']);

  M('mobility', 'Pull', 'mob-levator-scap-opener', 'Active Levator Scapulae & Upper-Trap Glide', 'Bodyweight', 'mobNeckCar', { kind: 'levator' },
    'upper-traps:95 neck:94 lower-traps:78 mid-traps:72 serratus:54',
    '3 × 30 s / side', '45 s', 'control',
    {
      joint: 'Cervical flexion-rotation · Upper trap',
      focus: 'Anchored shoulder + 45° gaze glide',
      breath: 'Long exhale melting shoulder down',
      active: ['lower-traps', 'mid-traps', 'serratus'],
    },
    'Anchoring one hand behind the lower back while gently nodding toward the opposite armpit releases stubborn upper-trap and levator scapulae tightness.',
    ['shoulders|Reach the anchored hand gently behind your back and depress the shoulder blade.', 'head|Turn nose ~45° away, then nod smoothly down toward the opposite pocket.', 'core|Stand tall without rounding the upper back—use breath, never forceful pulling.'],
    ['Yanking the head downward hard with your free hand.', 'Letting the stretched shoulder creep upward toward your ear.']);

  M('mobility', 'Core', 'mob-supine-iron-cross', 'Supine Iron-Cross Hip & Lumbar Opener', 'Bodyweight', 'mobCoreMob', { kind: 'ironCross' },
    'obliques:93 glute-max:86 glute-med:86 lower-back:84 hamstrings-outer:82 mid-lower-chest:74 lower-abs:68 upper-abs:64',
    '3 × 6–8 / side', '45 s', 'control',
    {
      joint: 'Lumbo-pelvic rotation + Hamstring',
      focus: 'Pinned shoulders · Controlled leg sweep',
      breath: 'Long exhale crossing · Inhale center',
      active: ['obliques', 'lower-abs', 'upper-abs'],
    },
    'Sweeping one straight leg across the body while pinning both shoulder blades flat opens glutes, outer hamstrings, obliques, and lower back actively.',
    ['shoulders|Glue both shoulder blades and open arms firmly to the mat throughout.', 'knees|Keep the sweeping leg straight and reach the foot toward the opposite hand.', 'core|Control the cross-over smoothly with your obliques rather than dropping the leg.'],
    ['Letting the opposite shoulder peel high off the floor.', 'Throwing the leg across rapidly with momentum.']);

  // =========================================================================
  // LOADED, BANDED CAPSULE & END-RANGE PAILs/RAILs MOBILITY (+8 -> 68)
  // =========================================================================

  M('mobility', 'Legs', 'mob-banded-ankle-glide', 'Banded Ankle Talar-Glide Mobilization', 'Band', 'mobAnkleMob', { kind: 'bandGlide' },
    'calves-soleus:95 tibialis:90 calves-gastroc:78 quads-inner:58 quads-outer:54',
    '3 × 10–12 / side', '45 s', 'control',
    {
      joint: 'Talocrural ankle · Mulligan glide',
      focus: 'Posterior talar traction + DF',
      breath: 'Exhale gliding knee · 2 s pause',
      active: ['tibialis', 'quads-inner', 'quads-outer'],
    },
    'A low-anchored resistance band pulling the talus posteriorly clears anterior ankle pinching and unlocks immediate squat dorsiflexion.',
    ['ankles|Place the heavy band low right across the front ankle crease below the shin bumps.', 'feet|Keep the entire front heel glued solidly flat on the floor.', 'knees|Drive knee smoothly forward over outer toes, pause 2 s, and return cleanly.'],
    ['Placing the band too high up on the shin bone.', 'Letting the front heel peel off the floor.']);

  M('mobility', 'Legs', 'mob-banded-hip-distraction', 'Banded Hip Capsule Posterior Distraction', 'Band', 'mobHip9090', { kind: 'bandHip' },
    'glute-max:92 glute-med:90 hip-flexors:86 adductors:84 lower-back:56 lower-abs:54',
    '3 × 30–45 s / side', '45 s', 'control',
    {
      joint: 'Hip joint capsule · Banded glide',
      focus: 'Posterior-lateral capsular space',
      breath: 'Slow exhales rocking into hip',
      active: ['hip-flexors', 'lower-abs', 'lower-back'],
    },
    'Anchoring a heavy band high in the hip crease glides the femoral head gently in the socket to relieve anterior squat impingement.',
    ['hips|Nestle the band right in the groin crease and walk out into firm lateral-rear tension.', 'lowerback|Hold a neutral flat spine while rocking gently backward and into small circles.', 'knees|Keep support knee grounded securely so the hip relaxes into traction.'],
    ['Rounding the lower back aggressively as you rock back.', 'Using a weak band that provides zero joint distraction.']);

  M('mobility', 'Legs', 'mob-goblet-squat-pry', 'Loaded Goblet Kettlebell Squat Pry', 'Kettlebell', 'mobSquatPry', { kind: 'gobletPry' },
    'adductors:95 calves-soleus:88 quads-inner:84 quads-outer:82 glute-max:82 tibialis:78 glute-med:72 lower-back:64 upper-abs:60',
    '3 × 30–45 s', '60 s', 'control',
    {
      joint: 'Loaded deep squat · Hip & ankle',
      focus: 'Counterweighted upright pry',
      breath: 'Deep nasal breaths · Shift ankles',
      active: ['tibialis', 'glute-med', 'lower-back', 'upper-abs'],
    },
    'Holding a kettlebell in front acts as a natural counterweight so stiff lifters sit deep and upright while opening adductors and ankles.',
    ['chest|Hold kettlebell close at sternum and lift chest tall against the counterweight.', 'elbows|Wedge elbows cleanly inside knees and pry gently outward while shifting over each ankle.', 'feet|Keep heels flat and foot arches active throughout the bottom hold.'],
    ['Collapsing chest forward into a rounded spine.', 'Letting heels rise or arches flatten inward.']);

  M('mobility', 'Legs', 'mob-hamstring-pails-rails', 'Half-Kneeling Hamstring PAILs/RAILs', 'Bodyweight', 'mobHingeMob', { kind: 'hamPails' },
    'hamstrings-outer:95 hamstrings-inner:94 calves-gastroc:82 hip-flexors:80 quads-center:78 lower-back:66 glute-max:64',
    '3 × 30–45 s / side', '60 s', 'control',
    {
      joint: 'Hip flexion · End-range hamstrings',
      focus: 'PAILs heel drive / RAILs hip pull',
      breath: 'Slow nasal · 10 s iso ramp',
      active: ['hip-flexors', 'quads-center', 'lower-back'],
    },
    'Driving the straight front heel down into the floor (PAILs) before pulling chest closer with hip flexors (RAILs) cements active hamstring length.',
    ['lowerback|Tilt your pelvis forward and hinge strictly with a flat neutral spine.', 'knees|Keep a micro-soft lock in the extended knee with toes pulled back.', 'hips|Drive heel firmly downward for 10 s, then contract quads and hip flexors to fold deeper.'],
    ['Rounding the upper back toward your shin to fake depth.', 'Locking out and bouncing passively in the stretch.']);

  M('mobility', 'Pull', 'mob-reverse-tabletop-bridge', 'Reverse Tabletop Shoulder & Biceps Bridge', 'Bodyweight', 'mobArmMob', { kind: 'revTable' },
    'biceps-long:95 biceps-short:92 front-delts:90 mid-lower-chest:86 glute-max:82 forearms:80 brachialis:76 upper-chest:74 triceps-lateral:68',
    '3 × 6–8', '45 s', 'control',
    {
      joint: 'Shoulder ext + Anterior chain',
      focus: 'Glute-driven tabletop opener',
      breath: 'Inhale lifting · 3 s top hold',
      active: ['glute-max', 'triceps-lateral', 'forearms'],
    },
    'Pressing into a flat reverse tabletop with straight arms deeply stretches both biceps heads, anterior delts, and pecs under active glute drive.',
    ['hands|Plant palms firmly behind hips with fingers angled slightly outward for shoulder comfort.', 'shoulders|Roll shoulders back and open the chest wide as hips lift to tabletop height.', 'hips|Squeeze glutes evenly and keep knees stacked directly above ankles.'],
    ['Shrugging shoulders up around the ears.', 'Dropping the head limply all the way backward.']);

  M('mobility', 'Pull', 'mob-db-pullover-opener', 'Loaded Dumbbell Pullover Thoracic & Lat Opener', 'Dumbbell', 'mobShoulderCar', { kind: 'dbPullover' },
    'lats:95 triceps-long:91 serratus:82 mid-lower-chest:80 upper-abs:78 triceps-lateral:74 upper-chest:72 lower-traps:68',
    '3 × 8–10', '60 s', 'control',
    {
      joint: 'Overhead shoulder + T-spine ext',
      focus: 'Loaded eccentric end-range stretch',
      breath: 'Slow exhale sinking · 3 s bottom',
      active: ['serratus', 'upper-abs', 'lower-traps'],
    },
    'A light dumbbell lowered slowly behind the head across a bench uses gentle gravity to progressively expand overhead lat, triceps, and thoracic range.',
    ['hips|Keep hips slightly dropped and abs lightly engaged so extension stays in the upper back.', 'elbows|Hold a slight fixed bend in elbows as the weight arcs behind your head.', 'core|Exhale smoothly into the 3-second bottom stretch, then pull back cleanly through lats.'],
    ['Using heavy weight that cranks the anterior shoulder joint.', 'Hyperextending the lower back dramatically off the bench.']);

  M('mobility', 'Push', 'mob-90-90-er-pails', '90/90 Wall External Rotation PAILs/RAILs', 'Bodyweight', 'mobShoulderCar', { kind: 'erPails' },
    'rotator-cuff:95 upper-chest:88 mid-lower-chest:86 front-delts:84 lower-traps:82 rear-delts:80 serratus:74',
    '3 × 30–45 s / side', '60 s', 'control',
    {
      joint: 'Shoulder ER · 90° abducted wall',
      focus: 'PAILs wall press / RAILs hover',
      breath: 'Steady nasal · 10 s iso ramp',
      active: ['rotator-cuff', 'lower-traps', 'rear-delts', 'serratus'],
    },
    'Pressing the forearm into a wall at 90/90 abduction (PAILs) before actively peeling it backward (RAILs) balances sleeper IR work with overhead ER strength.',
    ['elbows|Align elbow at shoulder height bent 90° with forearm flush to the wall.', 'shoulders|Keep shoulder blade packed back and down—zero anterior shoulder roll.', 'wrists|Press palm lightly into the wall for 10 s, then contract posterior cuff to hover hand off.'],
    ['Arching the lower back or twisting torso to fake peel-off.', 'Pinching the front of the shoulder by letting elbow drift behind shoulder plane.']);

  M('mobility', 'Legs', 'mob-big-toe-kneeling-rock', 'Big-Toe & Plantar Extension Kneeling Rock', 'Bodyweight', 'mobAnkleMob', { kind: 'toeRock' },
    'calves-soleus:92 tibialis:86 quads-center:82 quads-outer:78 calves-gastroc:76 quads-inner:74',
    '3 × 8–10', '45 s', 'control',
    {
      joint: '1st MTP big toe + Plantar fascia',
      focus: 'Tucked-toe weight-bearing rock',
      breath: 'Slow exhale sitting over heels',
      active: ['tibialis', 'quads-center', 'quads-outer'],
    },
    'Rocking gently backward onto tucked toes restores essential 60° big-toe extension for strong push-off mechanics in running, lunges, and split squats.',
    ['feet|Tuck all five toes evenly underneath you—especially keeping the big-toe joint grounded.', 'hips|Glide hips smoothly back onto your heels only to a comfortable stretch and pause 3 s.', 'core|Stay tall through your spine and rock forward smoothly to unload between reps.'],
    ['Rolling ankles outward so weight escapes the big toe.', 'Forcing full bodyweight immediately onto stiff, painful toes.']);

  // =========================================================================
  // SWIMMING, RUNNING, CYCLING & TRIATHLON MOBILITY (+8 -> 76)
  // =========================================================================

  M('mobility', 'Push', 'mob-streamline-wall-reach', 'Wall Streamline Overhead Reach', 'Bodyweight', 'mobShoulderCar', { kind: 'streamlineWall' },
    'lats:94 serratus:92 lower-traps:90 mid-lower-chest:82 triceps-long:82 front-delts:78 upper-abs:72 rotator-cuff:76',
    '3 × 8–10', '45 s', 'control',
    {
      joint: 'Overhead shoulder · Streamline ROM',
      focus: 'Rib-pinned wall streamline reach',
      breath: 'Long exhale gliding thumbs to wall',
      active: ['serratus', 'lower-traps', 'upper-abs', 'rotator-cuff'],
    },
    'Pinning pelvis, ribs, and head against a wall while raising interlocked streamline hands isolates pure overhead shoulder flexion for swimmers.',
    ['lowerback|Keep ribs knitted down and low back gently flat against the wall throughout.', 'hands|Stack one hand over the other with straight elbows and glide overhead cleanly.', 'shoulders|Pause 2 s at top end-range without letting shoulders shrug into your ears.'],
    ['Arching the lower back off the wall to touch overhead.', 'Bending elbows wide apart as hands pass eye height.']);

  M('mobility', 'Pull', 'mob-sleeper-er-liftoff', 'Side-Lying Shoulder ER Sweep', 'Bodyweight', 'mobShoulderCar', { kind: 'swimRecovery' },
    'rotator-cuff:95 rear-delts:90 side-delts:86 lower-traps:86 serratus:80 mid-traps:78 upper-chest:70',
    '3 × 8 / side', '45 s', 'control',
    {
      joint: 'Glenohumeral IR-to-ER · Swim recovery',
      focus: 'Active high-elbow overhead sweep',
      breath: 'Slow nasal · Zero trunk roll',
      active: ['rotator-cuff', 'rear-delts', 'lower-traps', 'serratus', 'mid-traps'],
    },
    'Sweeping the top arm from hip-pocket internal rotation smoothly into overhead external rotation restores active freestyle recovery mechanics.',
    ['hips|Keep stacked knees quiet on the floor so your ribcage stays still.', 'elbows|Lead cleanly with a high elbow before rotating the forearm overhead.', 'shoulders|Control every centimeter of the arc without rolling backward onto your spine.'],
    ['Rolling the chest open toward the ceiling to fake shoulder range.', 'Rushing rapidly through the tight mid-arc transition.']);

  M('mobility', 'Pull', 'mob-prayer-thoracic-opener', 'Kneeling Prayer Lat & T-Spine Opener', 'Bench', 'mobThoracic', { kind: 'prayerBench' },
    'lats:95 triceps-long:90 mid-traps:84 lower-traps:82 upper-chest:78 mid-lower-chest:76 serratus:72 upper-abs:66',
    '3 × 30–45 s', '45 s', 'control',
    {
      joint: 'Thoracic ext + Overhead lat/triceps',
      focus: 'Bench-anchored dowel prayer sink',
      breath: 'Long exhale melting sternum down',
      active: ['mid-traps', 'lower-traps', 'serratus', 'upper-abs'],
    },
    'Anchoring elbows on a bench with hands folded behind the neck opens rounded cyclist thoracic posture and tight overhead lats in one calm drill.',
    ['elbows|Set elbows close to shoulder width on the bench edge and fold hands behind neck.', 'core|Keep ribs gently tucked so the upper back extends without dumping into the lower back.', 'chest|Exhale slowly as sternum sinks softly between your shoulders, then reset smoothly.'],
    ['Swaying the lower back into painful lumbar arch.', 'Sliding elbows far apart off the bench edges.']);

  M('mobility', 'Legs', 'mob-kneeling-psoas-reach', 'Half-Kneeling Hip-Flexor Overhead Reach', 'Bodyweight', 'mobHipFlexor', { kind: 'psoasReach' },
    'hip-flexors:96 quads-center:88 obliques:86 lats:80 glute-max:78 lower-abs:68 glute-med:64',
    '3 × 8 / side', '45 s', 'control',
    {
      joint: 'Hip extension + Lateral trunk line',
      focus: 'Glute-tucked lunge + overhead reach',
      breath: 'Exhale reaching up & across',
      active: ['glute-max', 'lower-abs', 'glute-med'],
    },
    'Pairing a posterior-pelvic-tilt lunge with a same-side overhead reach unlocks the entire shortened psoas-to-lat fascial line after hours on the bike.',
    ['hips|Squeeze the down-knee glute hard to tuck tailbone before gliding barely forward.', 'hands|Reach the down-knee arm tall overhead and bend subtly toward the front leg.', 'core|Keep ribs stacked—never let the lower back arch backward to chase reach.'],
    ['Lunging wildly forward with an arched lower back.', 'Forgetting to engage the rear glute before reaching.']);

  M('mobility', 'Legs', 'mob-seated-piriformis-rock', 'Seated Figure-4 Hip Opener', 'Bench', 'mobHip9090', { kind: 'figure4Bench' },
    'glute-max:94 glute-med:92 lower-back:76 adductors:76 hamstrings-outer:64 hip-flexors:64',
    '3 × 30–45 s / side', '45 s', 'control',
    {
      joint: 'Hip external rotation · Deep glute',
      focus: 'Tall flat-spine figure-4 hinge',
      breath: 'Slow exhales hinging chest forward',
      active: ['lower-back', 'hip-flexors'],
    },
    'Crossing one ankle over the opposite knee on a bench and hinging with a tall spine targets deep piriformis and outer-glute tightness from cycling and running.',
    ['feet|Pull the crossed ankle’s toes gently back to protect the knee joint.', 'lowerback|Lift sternum tall and hinge cleanly from the hip crease—never slump.', 'knees|Let the elevated knee relax smoothly downward without forcing it painfully.'],
    ['Rounding the upper back into a hunch instead of hinging at the hips.', 'Letting the crossed ankle twist limply sideways.']);

  M('mobility', 'Legs', 'mob-banded-hamstring-floss', 'Supine Banded Leg-Raise Floss', 'Band', 'mobHingeMob', { kind: 'bandHamFloss' },
    'hamstrings-outer:95 hamstrings-inner:93 calves-gastroc:88 tibialis:80 quads-center:74 hip-flexors:68',
    '3 × 10–12 / side', '45 s', 'control',
    {
      joint: 'Posterior chain · Active knee/ankle floss',
      focus: 'Supported end-range quad-ankle pump',
      breath: 'Calm nasal · Smooth 2 s pumps',
      active: ['tibialis', 'quads-center', 'hip-flexors'],
    },
    'Supporting a raised leg in a band while actively extending the knee and pumping the ankle restores dynamic hamstring and neural glide for runners.',
    ['hips|Keep the bottom leg long on the mat and your tailbone quietly grounded.', 'knees|Hold gentle strap tension, then actively contract your quad to straighten the knee.', 'ankles|Smoothly pull toes down and point away without jerking into sharp nerve zings.'],
    ['Yanking the strap aggressively so the lower back rounds off the floor.', 'Forcing through intense tingling behind the knee instead of backing off slightly.']);

  M('mobility', 'Legs', 'mob-calf-down-dog-pedal', 'Alternating Down-Dog Calf Pedal', 'Bodyweight', 'mobAnkleMob', { kind: 'downDogPedal' },
    'calves-gastroc:94 calves-soleus:90 hamstrings-outer:86 hamstrings-inner:82 lats:78 serratus:78 tibialis:72',
    '3 × 10 / side', '45 s', 'control',
    {
      joint: 'Ankle DF + Overhead posterior line',
      focus: 'Alternating active heel pedal',
      breath: 'Exhale pressing heel · Smooth tempo',
      active: ['serratus', 'tibialis'],
    },
    'Pedaling alternating heels toward the floor from an inverted A-frame links straight-knee gastroc and bent-knee soleus length with overhead lat opening.',
    ['hands|Spread fingers wide and press the floor away strongly to lengthen your spine.', 'ankles|Press one heel smoothly toward the mat while softly bending the opposite knee.', 'hips|Lift sit-bones tall toward the ceiling—prioritize a long back over forced heel contact.'],
    ['Rounding the upper back and dumping weight into the wrists.', 'Bouncing heels rapidly instead of holding each 1–2 s press.']);

  M('mobility', 'Core', 'mob-upper-trap-nerve-glide', 'Seated Upper-Trap & Scalene Opener', 'Bench', 'mobNeckCar', { kind: 'trapAnchor' },
    'upper-traps:95 neck:94 forearm-extensors:72 forearms:68 lower-traps:68 mid-traps:64',
    '3 × 30 s / side', '45 s', 'control',
    {
      joint: 'Cervical lateral flexion · Anchored trap',
      focus: 'Bench-grip depression + gentle ear tilt',
      breath: 'Long exhale releasing jaw & trap',
      active: ['forearms', 'lower-traps', 'mid-traps'],
    },
    'Gripping the underside of a bench anchors the shoulder down while gentle contralateral ear tilt decompresses tight cyclist and swimmer upper traps.',
    ['hands|Grip the bench edge firmly with straight arm so the shoulder stays anchored low.', 'head|Keep nose facing straight forward and tilt the opposite ear softly away.', 'core|Sit tall on sit-bones with jaw relaxed—never pull hard with your free hand.'],
    ['Hiking the anchored shoulder upward as you tilt.', 'Twisting or straining aggressively into sharp neck pinch.']);
};
