/**
 * KINETIC ATLAS — Core, Posterior Chain & Lower Body Gym Exercise Database (38 Exercises)
 */

export const LOWER_EXERCISES = {
  // ===== LOWER BACK =====
  'back-extension-45': {
    id: 'back-extension-45',
    name: 'Weighted 45° Back Extension',
    equipment: '45° Roman Chair + Weight Plate / Barbell',
    category: 'Pull',
    activations: { 'lower-back': 94, 'glute-max': 78, 'hamstrings-outer': 70, 'hamstrings-inner': 68, 'mid-traps': 40 },
    hypertrophyScore: 95,
    prescription: { sets: '3–4', reps: '10–15', tempo: '3-1-1-1', rest: '90s' },
    biomechanics: 'Directly loads spinal extension (and controlled segmental flexion-extension) through a safe, braced 45° resistance curve without axial compressive fatigue.',
    cues: [
      'Set the thigh pad just below your hip crease so your pelvis can pivot freely.',
      'Hold a weight plate across your chest (or barbell in hands) and hinge down smoothly with controlled rounding or flat spine.',
      'Drive upward until your torso aligns cleanly with your legs—do not hyperextend past neutral.'
    ],
    mistakes: [
      'Throwing your head back and arching violently into lumbar hyperextension at the top.',
      'Setting the pad too high on the abdomen, locking the hips out of the movement.'
    ],
    anim: 'back-ext-45'
  },
  'barbell-rdl': {
    id: 'barbell-rdl',
    name: 'Barbell Romanian Deadlift (RDL)',
    equipment: 'Barbell & Plates',
    category: 'Legs',
    activations: { 'hamstrings-outer': 92, 'lower-back': 90, 'hamstrings-inner': 87, 'glute-max': 84, 'adductors': 52, 'lats': 48, 'forearms': 55 },
    hypertrophyScore: 97,
    prescription: { sets: '3–4', reps: '6–10', tempo: '3-1-1-0', rest: '2.5m' },
    biomechanics: 'Delivers immense eccentric stretch-mediated tension across both hamstrings and erector spinae simultaneously while building unmatched posterior-chain load tolerance.',
    cues: [
      'Keep a soft 15° knee bend fixed throughout—never bend knees further on the descent.',
      'Push your hips straight backward toward the wall while keeping the bar dragging lightly along your thighs/shins.',
      'Reverse smoothly once your hips stop traveling back (mid-shin) and drive hips forward into the bar.'
    ],
    mistakes: [
      'Lowering past your hamstring flexibility and rounding the lower back to chase the floor.',
      'Letting the barbell drift inches away from your legs, spiking unnecessary lumbar shear.'
    ],
    anim: 'rdl-barbell'
  },
  'barbell-good-morning': {
    id: 'barbell-good-morning',
    name: 'Barbell Good Morning',
    equipment: 'Barbell & Power Rack (Safety Pins)',
    category: 'Legs',
    activations: { 'lower-back': 88, 'hamstrings-outer': 84, 'hamstrings-inner': 80, 'glute-max': 78, 'mid-traps': 46 },
    hypertrophyScore: 90,
    prescription: { sets: '3', reps: '8–12', tempo: '3-1-1-0', rest: '2m' },
    biomechanics: 'Placing the barbell across the upper back creates the longest possible spinal lever arm, generating huge erector spinae recruitment even with moderate barbell weights.',
    cues: [
      'Rest the bar across your rear delts (low-bar position) inside a rack with safety pins set.',
      'Brace your core hard, unlock knees slightly, and push hips backward keeping torso flat.',
      'Stop around 45–60° torso angle where hamstrings are taut and drive smoothly back upright.'
    ],
    mistakes: [
      'Placing the bar high on the neck vertebrae so it rolls forward toward your head.',
      'Ego-loading heavy weight before mastering braced hip-hinge control.'
    ],
    anim: 'good-morning'
  },

  // ===== CORE =====
  'kneeling-cable-crunch': {
    id: 'kneeling-cable-crunch',
    name: 'Kneeling Rope Cable Crunch',
    equipment: 'High Cable + Rope Attachment',
    category: 'Core',
    activations: { 'upper-abs': 95, 'lower-abs': 78, 'obliques': 58, 'hip-flexors': 36 },
    hypertrophyScore: 98,
    prescription: { sets: '3–4', reps: '10–15', tempo: '2-1-1-2', rest: '75s' },
    biomechanics: 'Unlike bodyweight floor crunches, cable crunches load dynamic thoracic spinal flexion with smooth progressive weight increments—driving real rectus abdominis hypertrophy.',
    cues: [
      'Kneel facing a high pulley, lock rope knots firmly beside your temples/ears, and freeze your hips above your knees.',
      'Curl your ribcage downward toward your pelvis (round your upper/mid back like a shrimp) while exhaling sharply.',
      'Control the uncurling back upward into a gentle abdominal stretch without sitting back on your heels.'
    ],
    mistakes: [
      'Keeping a flat rigid back and simply bowing at the hips (turns it into a hip-flexor exercise).',
      'Pulling the rope downward with your arms and lats instead of flexing the spine.'
    ],
    anim: 'crunch-cable-kneeling'
  },
  'weighted-decline-crunch': {
    id: 'weighted-decline-crunch',
    name: 'Weighted Decline Bench Crunch',
    equipment: 'Decline Sit-Up Bench + Weight Plate',
    category: 'Core',
    activations: { 'upper-abs': 90, 'lower-abs': 76, 'hip-flexors': 58, 'obliques': 52 },
    hypertrophyScore: 91,
    prescription: { sets: '3', reps: '10–15', tempo: '3-1-1-1', rest: '75s' },
    biomechanics: 'Decline gravity angles load the upper abs heavily across an extended eccentric arch while holding a plate behind the head or at the chest provides linear overload.',
    cues: [
      'Hook feet securely and hug a weight plate tight to your upper chest or clavicle.',
      'Lower back smoothly until abs stretch open, then curl ribs toward hips through spinal flexion.',
      'Exhale fully at the top and avoid sitting completely vertical where tension drops.'
    ],
    mistakes: [
      'Jerking up with a straight spine using only the hip flexors.',
      'Throwing the weight plate forward to create momentum.'
    ],
    anim: 'crunch-decline'
  },
  'ab-wheel-rollout': {
    id: 'ab-wheel-rollout',
    name: 'Barbell / Ab-Wheel Rollout',
    equipment: 'Ab Wheel or Loaded Barbell',
    category: 'Core',
    activations: { 'upper-abs': 88, 'lower-abs': 86, 'obliques': 70, 'lats': 54, 'triceps-long': 42 },
    hypertrophyScore: 92,
    prescription: { sets: '3', reps: '8–14', tempo: '3-1-1-0', rest: '90s' },
    biomechanics: 'Generates some of the highest recorded anti-extension EMG across the entire rectus abdominis as the torso lengthens under extreme lever torque.',
    cues: [
      'Start kneeling with glutes squeezed and pelvis tucked into posterior tilt (hollow-body ribcage down).',
      'Roll forward steadily keeping arms straight, going only as far as you can hold a tucked pelvis.',
      'Initiate the return by firing your abs and lats together—never sagging the lower back.'
    ],
    mistakes: [
      'Letting the lower back arch and collapse toward the floor at peak reach.',
      'Pushing hips backward immediately instead of keeping hips moving forward with shoulders.'
    ],
    anim: 'ab-rollout'
  },
  'hanging-leg-raise': {
    id: 'hanging-leg-raise',
    name: 'Hanging Straight-Leg Raise',
    equipment: 'Pull-Up Bar or Captain’s Chair (Ab Straps)',
    category: 'Core',
    activations: { 'lower-abs': 94, 'hip-flexors': 88, 'upper-abs': 82, 'obliques': 64, 'forearms': 54 },
    hypertrophyScore: 96,
    prescription: { sets: '3–4', reps: '8–15', tempo: '3-0-1-1', rest: '90s' },
    biomechanics: 'Raises the legs past horizontal into full posterior pelvic tilt, recruiting the lower rectus abdominis at peak EMG while intensely challenging hip flexors.',
    cues: [
      'Hang steadily (use lifting straps or arm slings if grip fatigues before abs).',
      'Raise legs smoothly past 90° and deliberately curl your tailbone up toward your belly button.',
      'Lower slowly for 3 seconds to kill all pendulum swinging before the next rep.'
    ],
    mistakes: [
      'Stopping at 90° with a flat lower back—that only trains hip flexors without flexing the lower abs.',
      'Swinging wildly back and forth with momentum.'
    ],
    anim: 'hanging-leg-raise'
  },
  'incline-reverse-crunch': {
    id: 'incline-reverse-crunch',
    name: 'Incline Bench Reverse Crunch',
    equipment: 'Incline / Decline Bench',
    category: 'Core',
    activations: { 'lower-abs': 89, 'upper-abs': 76, 'hip-flexors': 62, 'obliques': 50 },
    hypertrophyScore: 92,
    prescription: { sets: '3', reps: '12–16', tempo: '3-1-1-1', rest: '75s' },
    biomechanics: 'Lying head-up on an incline bench magnifies gravitational torque on posterior pelvic curl while stabilizing your upper torso for zero momentum.',
    cues: [
      'Lie back on an angled bench gripping the top pad behind your head.',
      'Tuck knees smoothly up and roll your lower back and pelvis off the pad toward your ribs.',
      'Unroll one vertebra at a time down the bench with strict eccentric tension.'
    ],
    mistakes: [
      'Kicking legs straight up toward the ceiling using momentum.',
      'Letting your lower back slam down onto the bench.'
    ],
    anim: 'reverse-crunch-incline'
  },
  'cable-reverse-crunch': {
    id: 'cable-reverse-crunch',
    name: 'Low-Pulley Cable Reverse Crunch',
    equipment: 'Low Cable + Ankle Straps + Bench/Mat',
    category: 'Core',
    activations: { 'lower-abs': 86, 'hip-flexors': 74, 'upper-abs': 72, 'obliques': 48 },
    hypertrophyScore: 90,
    prescription: { sets: '3', reps: '12–16', tempo: '2-1-1-1', rest: '60s' },
    biomechanics: 'Applies horizontal cable resistance directly against pelvic curl, keeping constant tension on the lower rectus abdominis even when legs pass vertical.',
    cues: [
      'Attach ankle straps to a low pulley and lie supine holding a bench post or anchor behind your head.',
      'Pull knees toward chest and curl your pelvis cleanly off the floor toward your ribs.',
      'Resist the cable pulling your hips back down slowly.'
    ],
    mistakes: [
      'Allowing the cable to yank your lumbar spine into an aggressive arch on the return.',
      'Moving only at the knee/hip without curling the pelvis.'
    ],
    anim: 'reverse-crunch-cable'
  },
  'cable-woodchopper': {
    id: 'cable-woodchopper',
    name: 'High-to-Low Cable Woodchopper',
    equipment: 'High Cable Pulley + D-Handle / Rope',
    category: 'Core',
    activations: { 'obliques': 93, 'upper-abs': 68, 'lower-abs': 62, 'front-delts': 44, 'lats': 42 },
    hypertrophyScore: 95,
    prescription: { sets: '3', reps: '10–14 / side', tempo: '2-1-1-1', rest: '60s' },
    biomechanics: 'Diagonal rotational resistance aligns precisely with the angled fibers of the external and internal obliques, producing elite rotational EMG with seamless load progression.',
    cues: [
      'Stand sideways to a high pulley with arms long and outside foot pivoting lightly.',
      'Drive the rotation strictly through your ribcage and obliques—arms stay long like ropes.',
      'Pause cleanly across your front hip before resisting the rotational unwind slowly.'
    ],
    mistakes: [
      'Bending arms and chopping purely with the triceps and shoulders.',
      'Turning hips wildly without generating true thoracic-to-pelvic core torque.'
    ],
    anim: 'woodchopper-cable'
  },
  'cable-pallof-press': {
    id: 'cable-pallof-press',
    name: 'Standing Cable Pallof Press',
    equipment: 'Chest-Height Cable + D-Handle',
    category: 'Core',
    activations: { 'obliques': 88, 'upper-abs': 72, 'lower-abs': 68, 'glute-med': 48, 'front-delts': 36 },
    hypertrophyScore: 86,
    prescription: { sets: '3', reps: '10–12 / side (2s hold)', tempo: '2-0-1-2', rest: '60s' },
    biomechanics: 'High-tension anti-rotation loading fires deep obliques and transverse abdominis isometrically as lever arm doubles when pressing straight out from the sternum.',
    cues: [
      'Stand sideways to a sternum-height cable in an athletic quarter-squat stance.',
      'Press the handle straight out from the center of your chest, fighting the cable’s rotational pull.',
      'Hold fully extended for 2 solid seconds with hips and shoulders square before returning.'
    ],
    mistakes: [
      'Letting the handle drift inward toward the cable stack as you extend.',
      'Standing too close so there is negligible horizontal side pull.'
    ],
    anim: 'pallof-press'
  },
  'hanging-oblique-raise': {
    id: 'hanging-oblique-raise',
    name: 'Hanging Twisting Knee Raise',
    equipment: 'Pull-Up Bar / Captain’s Chair',
    category: 'Core',
    activations: { 'obliques': 86, 'lower-abs': 82, 'hip-flexors': 76, 'upper-abs': 68, 'forearms': 48 },
    hypertrophyScore: 89,
    prescription: { sets: '3', reps: '10–14 / side', tempo: '2-0-1-1', rest: '75s' },
    biomechanics: 'Combines lateral spinal flexion + rotational pelvic curl under hanging bodyweight gravity, strongly taxing both external and internal obliques.',
    cues: [
      'Hang quietly with knees bent ~90° and curl your pelvis up diagonally toward one elbow.',
      'Think about bringing your hip bone up toward your opposite armpit.',
      'Lower slowly to center before alternating sides with zero swing.'
    ],
    mistakes: [
      'Swinging knees sideways without curling the hip upward.',
      'Rushing reps into a chaotic pendulum swing.'
    ],
    anim: 'hanging-oblique'
  },
  'cable-knee-drive': {
    id: 'cable-knee-drive',
    name: 'Low-Cable Standing Hip Flexion',
    equipment: 'Low Cable + Ankle Strap + Rack Support',
    category: 'Core',
    activations: { 'hip-flexors': 92, 'quads-center': 62, 'lower-abs': 56, 'glute-med': 44 },
    hypertrophyScore: 93,
    prescription: { sets: '3', reps: '12–15 / leg', tempo: '2-1-1-1', rest: '60s' },
    biomechanics: 'Directly loads the psoas major and iliacus through peak end-range hip flexion above 90°—where the iliopsoas takes sole anatomical command over the rectus femoris.',
    cues: [
      'Attach an ankle cuff to a low cable, face away, and hold a sturdy support upright with one hand.',
      'Drive your working knee smoothly upward above hip height while keeping standing glute squeezed.',
      'Hold 1 second at peak knee height before controlling the backward sweep.'
    ],
    mistakes: [
      'Leaning torso backward to fake extra knee height.',
      'Dropping the standing hip sideways instead of staying tall.'
    ],
    anim: 'cable-knee-drive'
  },
  'seated-hip-flexor-lift': {
    id: 'seated-hip-flexor-lift',
    name: 'Seated Kettlebell / DB Hip Flexor Lift',
    equipment: 'Bench + Kettlebell / MonkeyFoot',
    category: 'Core',
    activations: { 'hip-flexors': 84, 'quads-center': 66, 'lower-abs': 52 },
    hypertrophyScore: 87,
    prescription: { sets: '3', reps: '12–16 / leg', tempo: '2-1-1-1', rest: '60s' },
    biomechanics: 'Starts at 90° hip flexion where the iliopsoas is already isolated and forces pure top-range hip flexor strength critical for sprint speed and squat depth.',
    cues: [
      'Sit upright on the edge of a bench with your foot hooked through a kettlebell handle or dumbbell strap.',
      'Keep chest tall and lift your knee straight upward toward your chest without rounding back.',
      'Pause at peak height and lower smoothly back to bench level.'
    ],
    mistakes: [
      'Slumping backward to lift the leg using abdominal recoil.',
      'Letting the knee cave inward during the drive.'
    ],
    anim: 'seated-hip-lift'
  },

  // ===== GLUTES =====
  'barbell-hip-thrust': {
    id: 'barbell-hip-thrust',
    name: 'Barbell Hip Thrust',
    equipment: 'Hip Thrust Bench + Barbell + Pad',
    category: 'Legs',
    activations: { 'glute-max': 96, 'glute-med': 70, 'hamstrings-outer': 64, 'quads-outer': 48, 'adductors': 46, 'lower-back': 42 },
    hypertrophyScore: 97,
    prescription: { sets: '3–4', reps: '6–12', tempo: '2-1-1-2', rest: '2.5m' },
    biomechanics: 'Generates the highest peak gluteus maximus EMG (~96%+ MVIC) in biomechanics literature because horizontal loading peaks right at full hip extension where glutes shorten maximally.',
    cues: [
      'Rest shoulder blades on the bench edge with shins strictly vertical at the top lockout.',
      'Keep chin slightly tucked and ribs down—hinge cleanly around the bench pivot rather than hyperextending your low back.',
      'Drive through heels to a hard 1–2s glute lockout with subtle posterior pelvic tilt.'
    ],
    mistakes: [
      'Placing feet too far forward (shifts load into hamstrings) or too close (shifts into quads).',
      'Over-arching the lumbar spine at the top instead of tilting the pelvis.'
    ],
    anim: 'hip-thrust'
  },
  'bulgarian-split-squat': {
    id: 'bulgarian-split-squat',
    name: 'Dumbbell Bulgarian Split Squat',
    equipment: 'Bench / Roller Stand + Dumbbells',
    category: 'Legs',
    activations: { 'glute-max': 91, 'glute-med': 86, 'quads-outer': 86, 'quads-center': 85, 'quads-inner': 84, 'adductors': 66, 'hamstrings-outer': 56 },
    hypertrophyScore: 98,
    prescription: { sets: '3–4', reps: '8–12 / leg', tempo: '3-1-1-0', rest: '2m' },
    biomechanics: 'Unilateral deep hip + knee flexion creates an extreme stretched-position stimulus across glute max, glute medius (pelvic stabilization), and quads with minimal spinal loading.',
    cues: [
      'Take a medium-long stride forward with rear laces resting lightly on the bench/roller.',
      'Hinge torso slightly forward (~15–20° for glute bias; upright for quad bias) and sink hips down and back.',
      'Drive powerfully through your entire front foot keeping knee tracking cleanly over mid-toes.'
    ],
    mistakes: [
      'Pushing heavily off the back foot instead of keeping 85%+ of weight on the front leg.',
      'Letting the front knee cave inward at the bottom of the rep.'
    ],
    anim: 'bulgarian-split-squat'
  },
  'cable-glute-kickback': {
    id: 'cable-glute-kickback',
    name: 'Ankle-Strap Cable Glute Kickback',
    equipment: 'Low Cable Pulley + Ankle Cuff',
    category: 'Legs',
    activations: { 'glute-max': 88, 'glute-med': 66, 'hamstrings-outer': 56, 'lower-back': 36 },
    hypertrophyScore: 91,
    prescription: { sets: '3', reps: '12–16 / leg', tempo: '2-1-1-2', rest: '60s' },
    biomechanics: 'Isolates pure hip extension under constant cable load with zero quadriceps fatigue; sweeping ~15–20° diagonally outward aligns directly with upper-and-mid glute max fibers.',
    cues: [
      'Brace hands on the cable post, hinge forward ~30°, and lock your ribs down.',
      'Sweep your leg backward and slightly outward (~15°) with a soft knee bend.',
      'Stop as soon as your glute hits full squeeze—before your lower back starts arching.'
    ],
    mistakes: [
      'Swinging the leg high behind you by hyperextending the lumbar spine.',
      'Twisting your hips open sideways on every kick.'
    ],
    anim: 'cable-glute-kickback'
  },
  'cable-hip-abduction': {
    id: 'cable-hip-abduction',
    name: 'Standing Cable Hip Abduction',
    equipment: 'Low Cable Pulley + Ankle Cuff',
    category: 'Legs',
    activations: { 'glute-med': 94, 'glute-max': 58, 'obliques': 46, 'hip-flexors': 42 },
    hypertrophyScore: 95,
    prescription: { sets: '3', reps: '12–16 / side', tempo: '2-1-1-1', rest: '60s' },
    biomechanics: 'Standing abduction with the cable passing in front of the stance leg hits the glute medius through maximal stretched adduction across the midline AND works the standing glute medius simultaneously.',
    cues: [
      'Stand sideways on a low weight plate holding the cable frame for balance, cuff on your outer ankle.',
      'Let the leg cross slightly in front of your stance leg for a deep glute-med stretch.',
      'Sweep the leg out to the side (~35–45°) keeping toes pointed straight ahead—do not lean your torso.'
    ],
    mistakes: [
      'Tilting your entire torso sideways to swing the leg higher.',
      'Externally rotating toes upward, letting the TFL/hip flexors steal tension.'
    ],
    anim: 'cable-hip-abduction'
  },
  'machine-hip-abduction': {
    id: 'machine-hip-abduction',
    name: 'Seated Hip Abduction Machine',
    equipment: 'Seated Hip Abduction Machine',
    category: 'Legs',
    activations: { 'glute-med': 90, 'glute-max': 68, 'hip-flexors': 44 },
    hypertrophyScore: 92,
    prescription: { sets: '3–4', reps: '12–18', tempo: '2-1-1-1', rest: '75s' },
    biomechanics: 'High stability + heavy pin-loaded cam resistance isolates hip abduction across the upper glute shelf without balance or core fatigue limiting output.',
    cues: [
      'Sit upright or lean slightly forward (~15°) holding the handles for locked-in stability.',
      'Drive knees wide apart against the outer pads using your upper-outer glutes.',
      'Pause 1 second at full width and control the return until the knees almost close.'
    ],
    mistakes: [
      'Bouncing the weight stack off the bottom on every rep.',
      'Thrusting hips off the seat to push heavier stacks.'
    ],
    anim: 'machine-hip-abduction'
  },

  // ===== QUADS & ADDUCTORS =====
  'hack-squat': {
    id: 'hack-squat',
    name: 'Deep Heel-Elevated Machine Hack Squat',
    equipment: '45° Linear Hack Squat Machine',
    category: 'Legs',
    activations: { 'quads-outer': 95, 'quads-inner': 94, 'quads-center': 76, 'glute-max': 78, 'adductors': 66, 'calves-gastroc': 36 },
    hypertrophyScore: 99,
    prescription: { sets: '3–4', reps: '6–10', tempo: '3-1-1-0', rest: '2.5m' },
    biomechanics: 'Widely considered the #1 pure quad hypertrophy machine: full back bracing allows extreme forward knee travel and rock-bottom deep knee flexion, maximizing vastus lateralis and VMO mechanical tension.',
    cues: [
      'Place feet shoulder-width (or slightly narrower) low on the sled platform to maximize knee flexion.',
      'Press your lower back and glutes solidly against the backrest throughout the entire rep.',
      'Descend all the way until hamstrings cover your calves, pause briefly, and drive smoothly up.'
    ],
    mistakes: [
      'Cutting depth at parallel and leaving the highest-stimulus stretched range unused.',
      'Letting heels lift off the platform or hips curl off the back pad.'
    ],
    anim: 'hack-squat'
  },
  'high-bar-back-squat': {
    id: 'high-bar-back-squat',
    name: 'High-Bar Barbell Back Squat',
    equipment: 'Barbell & Squat Rack',
    category: 'Legs',
    activations: { 'quads-outer': 91, 'quads-inner': 88, 'glute-max': 84, 'adductors': 76, 'quads-center': 72, 'lower-back': 68, 'upper-abs': 56 },
    hypertrophyScore: 94,
    prescription: { sets: '3–4', reps: '5–8', tempo: '3-1-1-0', rest: '3m' },
    biomechanics: 'Upright torso high-bar positioning increases knee flexion moment arm while recruiting massive systemic motor-unit drive across quads, glutes, adductors, and spinal stabilizers.',
    cues: [
      'Rest the barbell across your upper traps, brace 360° around your core, and keep chest proud.',
      'Break simultaneously at hips and knees, letting knees track naturally past your toes.',
      'Hit full below-parallel depth and drive straight up maintaining an upright torso.'
    ],
    mistakes: [
      'Hips shooting up faster than shoulders out of the hole (good-morning squat).',
      'Knees collapsing inward (valgus) on the ascent.'
    ],
    anim: 'back-squat'
  },
  'leg-press': {
    id: 'leg-press',
    name: 'Low-Foot 45° Leg Press',
    equipment: '45° Plate-Loaded Leg Press',
    category: 'Legs',
    activations: { 'quads-outer': 88, 'quads-inner': 86, 'glute-max': 76, 'quads-center': 68, 'adductors': 64 },
    hypertrophyScore: 94,
    prescription: { sets: '3–4', reps: '8–12', tempo: '3-1-1-0', rest: '2.5m' },
    biomechanics: 'Low foot placement increases ankle dorsiflexion and knee flexion angle so quads absorb maximal load safely near failure without spinal compression.',
    cues: [
      'Place feet lower on the sled at hip-to-shoulder width with toes angled slightly out.',
      'Pull yourself down into the seat using the side handles so your tailbone never lifts off the pad.',
      'Lower sled deep until knees approach chest, then press smoothly stopping just shy of knee hyperextension.'
    ],
    mistakes: [
      'Allowing the lower back to peel and curl off the backrest at the bottom.',
      'Snapping knees aggressively into hyperextended lockout under heavy plates.'
    ],
    anim: 'leg-press'
  },
  'leg-extension': {
    id: 'leg-extension',
    name: 'Seated Machine Leg Extension',
    equipment: 'Cam-Loaded Leg Extension Machine',
    category: 'Legs',
    activations: { 'quads-center': 96, 'quads-inner': 92, 'quads-outer': 86 },
    hypertrophyScore: 98,
    prescription: { sets: '3–4', reps: '10–15', tempo: '2-1-1-1', rest: '90s' },
    biomechanics: 'Essential for complete quad development: MRI hypertrophy studies show squats barely grow the biarticular rectus femoris, whereas leg extensions trigger ~3× greater rectus femoris growth plus elite VMO EMG.',
    cues: [
      'Align the machine pivot directly with your knee joint and set the backrest slightly reclined if adjustable (deepens rectus femoris stretch).',
      'Grip the seat handles tightly to anchor your hips down into the pad.',
      'Extend cleanly to full straight-leg lockout, squeeze 1 second, and lower into a deep bend behind the seat.'
    ],
    mistakes: [
      'Swinging the weight up explosively off the bottom stack with zero lockout control.',
      'Letting hips lift off the seat during hard contractions.'
    ],
    anim: 'leg-extension'
  },
  'sissy-squat-machine': {
    id: 'sissy-squat-machine',
    name: 'Weighted Sissy Squat / Reverse Nordic',
    equipment: 'Sissy Squat Bench or Cable + Plate',
    category: 'Legs',
    activations: { 'quads-center': 91, 'quads-inner': 84, 'quads-outer': 82, 'hip-flexors': 58, 'upper-abs': 54 },
    hypertrophyScore: 95,
    prescription: { sets: '3', reps: '8–14', tempo: '3-1-1-0', rest: '90s' },
    biomechanics: 'Extends the hips while deeply flexing the knees—the ONLY compound exercise that puts the biarticular rectus femoris under simultaneous full-length loaded stretch.',
    cues: [
      'Lock ankles under a sissy squat pad (or kneel on a mat) and keep a rigid straight line from knees through hips to shoulders.',
      'Lean torso and thighs backward together as knees bend deeply forward.',
      'Drive powerfully through your quads to return without ever breaking at the hips.'
    ],
    mistakes: [
      'Bending at the waist and folding hips backward—immediately destroys the rectus femoris stretch.',
      'Rushing straight into heavy load before conditioning patellar tendon tolerance.'
    ],
    anim: 'sissy-squat'
  },
  'barbell-front-squat': {
    id: 'barbell-front-squat',
    name: 'Barbell Front Squat',
    equipment: 'Barbell & Squat Rack',
    category: 'Legs',
    activations: { 'quads-inner': 89, 'quads-outer': 88, 'quads-center': 76, 'glute-max': 78, 'upper-abs': 68, 'mid-traps': 60, 'lower-back': 62 },
    hypertrophyScore: 92,
    prescription: { sets: '3–4', reps: '5–8', tempo: '3-1-1-0', rest: '2.5m' },
    biomechanics: 'Anterior barbell placement enforces a near-vertical torso and maximum forward knee travel, driving deep VMO and lateral quad recruitment with less lumbar shear than back squats.',
    cues: [
      'Rack the barbell across your front delts with elbows driven high (clean grip or cross-arm grip).',
      'Descend vertically between your heels keeping elbows pointing forward-up throughout.',
      'Stand up explosively leading with your elbows and chest.'
    ],
    mistakes: [
      'Letting elbows drop downward at the bottom so the bar rolls forward off the shoulders.',
      'Heels peeling up due to restricted ankle mobility (use squat shoes or small heel plates).'
    ],
    anim: 'front-squat'
  },
  'machine-hip-adduction': {
    id: 'machine-hip-adduction',
    name: 'Seated Hip Adduction Machine',
    equipment: 'Seated Hip Adduction Machine',
    category: 'Legs',
    activations: { 'adductors': 95, 'glute-max': 40, 'quads-inner': 44 },
    hypertrophyScore: 96,
    prescription: { sets: '3–4', reps: '10–15', tempo: '3-1-1-1', rest: '90s' },
    biomechanics: 'Provides unmatched deep stretched-position loading of the adductor magnus, longus, and gracilis—building inner-thigh mass and strengthening hip stability for heavy squats.',
    cues: [
      'Set the start lever as wide as your mobility comfortably permits for a true deep stretch.',
      'Brace your back into the pad and squeeze knees together smoothly rather than jerking.',
      'Hold a 1-second squeeze at midline and control a slow 3-second opening back to the stretch.'
    ],
    mistakes: [
      'Using a tiny partial range of motion with the entire stack pinned.',
      'Slamming the pads open uncontrolled on the eccentric.'
    ],
    anim: 'machine-hip-adduction'
  },
  'cable-hip-adduction': {
    id: 'cable-hip-adduction',
    name: 'Standing Cable Hip Adduction',
    equipment: 'Low Cable Pulley + Ankle Cuff',
    category: 'Legs',
    activations: { 'adductors': 90, 'obliques': 46, 'glute-med': 44, 'hip-flexors': 42 },
    hypertrophyScore: 91,
    prescription: { sets: '3', reps: '12–16 / leg', tempo: '2-1-1-1', rest: '60s' },
    biomechanics: 'Continuous lateral cable resistance loads the adductors through full wide abduction all the way across midline adduction without dead zones.',
    cues: [
      'Stand sideways to a low cable with the cuff on your inside ankle and hold the upright frame.',
      'Allow the cable to draw your leg comfortably out wide into a stretch.',
      'Sweep the working leg straight across in front of your stance leg and squeeze firmly.'
    ],
    mistakes: [
      'Rotating the hips and torso to swing the leg across.',
      'Bending the knee heavily instead of sweeping from the hip.'
    ],
    anim: 'cable-hip-adduction'
  },
  'sumo-db-squat': {
    id: 'sumo-db-squat',
    name: 'Wide-Stance Dumbbell Sumo Squat',
    equipment: 'Heavy Dumbbell + Deficit Blocks',
    category: 'Legs',
    activations: { 'adductors': 85, 'glute-max': 84, 'quads-inner': 78, 'quads-outer': 72, 'lower-back': 48 },
    hypertrophyScore: 90,
    prescription: { sets: '3–4', reps: '8–12', tempo: '3-1-1-0', rest: '2m' },
    biomechanics: 'A wide externally rotated stance places the massive adductor magnus at high mechanical stretch and leverage as both a hip extensor and thigh stabilizer.',
    cues: [
      'Stand wide (~1.5× shoulder width) with toes turned out 35–45°, holding a heavy dumbbell vertically between legs.',
      'Stand on two step blocks if needed so the dumbbell clears the floor for full depth.',
      'Push knees actively outward in line with toes and drive up squeezing inner thighs and glutes.'
    ],
    mistakes: [
      'Letting knees cave inward inside your toes.',
      'Folding far forward into a rounded back rather than dropping hips straight down.'
    ],
    anim: 'sumo-squat'
  },

  // ===== HAMSTRINGS =====
  'seated-leg-curl': {
    id: 'seated-leg-curl',
    name: 'Seated Machine Leg Curl',
    equipment: 'Seated Leg Curl Machine',
    category: 'Legs',
    activations: { 'hamstrings-outer': 95, 'hamstrings-inner': 94, 'calves-gastroc': 52 },
    hypertrophyScore: 99,
    prescription: { sets: '3–4', reps: '8–14', tempo: '3-1-1-1', rest: '90s' },
    biomechanics: 'Landmark 2021 MRI hypertrophy research proved seated leg curls produce ~55% MORE hamstring growth than lying leg curls because 90° hip flexion deeply stretches the biarticular hamstrings at the hip.',
    cues: [
      'Clamp the lap thigh pad down firmly across your thighs so hips cannot lift.',
      'Align the machine pivot with your knee joint and flex toes lightly toward shins.',
      'Drive heels smoothly all the way underneath the seat, hold 1 second, and control a slow full-extension stretch.'
    ],
    mistakes: [
      'Leaving the thigh pad loose so hips lift upward and reduce stretch tension.',
      'Cutting off the full top extension where stretch hypertrophy is highest.'
    ],
    anim: 'seated-leg-curl'
  },
  'lying-leg-curl': {
    id: 'lying-leg-curl',
    name: 'Prone Lying Machine Leg Curl',
    equipment: 'Lying Leg Curl Machine',
    category: 'Legs',
    activations: { 'hamstrings-inner': 91, 'hamstrings-outer': 88, 'calves-gastroc': 54, 'glute-max': 38 },
    hypertrophyScore: 91,
    prescription: { sets: '3–4', reps: '10–14', tempo: '3-1-1-1', rest: '90s' },
    biomechanics: 'Extended-hip knee flexion strongly trains the short head of biceps femoris and shortened-position hamstring peak squeeze—a crisp complement to hip hinges and seated curls.',
    cues: [
      'Position knees just off the lower edge of the bench pad and press your hips firmly down into the bench.',
      'Curl the roller pad smoothly toward your glutes without popping your hips upward.',
      'Lower slowly for 3 full seconds to straight-leg control without slamming the stack.'
    ],
    mistakes: [
      'Lifting your pelvis off the bench as soon as the rep gets tough.',
      'Using explosive jerks at the bottom that bypass early-range tension.'
    ],
    anim: 'lying-leg-curl'
  },

  // ===== CALVES & SHINS =====
  'standing-calf-raise': {
    id: 'standing-calf-raise',
    name: 'Standing Machine Calf Raise',
    equipment: 'Standing Calf Raise Machine',
    category: 'Legs',
    activations: { 'calves-gastroc': 95, 'calves-soleus': 78, 'tibialis': 30 },
    hypertrophyScore: 98,
    prescription: { sets: '4', reps: '8–14', tempo: '3-2-1-1', rest: '90s' },
    biomechanics: 'Recent calf hypertrophy trials demonstrate straight-knee calf raises grow the gastrocnemius >2× more than seated raises, especially when pausing 2 seconds in the full bottom stretch to kill Achilles bounce.',
    cues: [
      'Place balls of your feet on the edge of the block with knees straight (not violently hyperextended).',
      'Lower heels deeply into a full stretch and hold a dead 2-second pause at the very bottom.',
      'Drive straight up onto your big-toe ball to maximum heel height and squeeze cleanly.'
    ],
    mistakes: [
      'Bouncing rapidly up and down—the Achilles tendon acts like a spring and steals 60%+ of muscle work.',
      'Rolling outward onto your pinky toes at peak height.'
    ],
    anim: 'calf-raise-standing'
  },
  'leg-press-calf-raise': {
    id: 'leg-press-calf-raise',
    name: 'Straight-Leg 45° Leg Press Calf Raise',
    equipment: '45° Leg Press Machine',
    category: 'Legs',
    activations: { 'calves-gastroc': 92, 'calves-soleus': 76 },
    hypertrophyScore: 95,
    prescription: { sets: '3–4', reps: '10–15', tempo: '3-2-1-1', rest: '90s' },
    biomechanics: 'Eliminates upper-back shoulder pad pressure completely while allowing ultra-heavy straight-knee gastrocnemius stretch-mediated loading.',
    cues: [
      'Keep safety catches locked or nearby, set balls of feet cleanly near the bottom edge of the sled.',
      'Keep knees almost straight (5° micro-bend) and allow the sled to push toes back into a deep ankle stretch.',
      'Pause 2 seconds in the stretch, then push decisively through the ball of your big toe.'
    ],
    mistakes: [
      'Bending and straightening the knees to cheat the sled upward.',
      'Rushing through the bottom turnaround without pausing.'
    ],
    anim: 'calf-raise-leg-press'
  },
  'smith-calf-raise': {
    id: 'smith-calf-raise',
    name: 'Deficit Smith-Machine Calf Raise',
    equipment: 'Smith Machine + Elevated Calf Block',
    category: 'Legs',
    activations: { 'calves-gastroc': 89, 'calves-soleus': 74, 'upper-traps': 34 },
    hypertrophyScore: 93,
    prescription: { sets: '3–4', reps: '10–15', tempo: '3-2-1-1', rest: '90s' },
    biomechanics: 'Guided vertical Smith rails stabilize heavy axial calf loads on a tall deficit step for unrestricted dorsiflexion stretch range.',
    cues: [
      'Place a sturdy calf block or stacked bumper plates directly beneath the Smith bar.',
      'Sink heels deep below horizontal with a full 2-second dead pause at bottom stretch.',
      'Press tall onto the forefoot without letting ankles wobble inward or outward.'
    ],
    mistakes: [
      'Standing flat on the floor with zero deficit stretch.',
      'Using knee dip momentum to bounce out of the bottom.'
    ],
    anim: 'calf-raise-smith'
  },
  'seated-calf-raise': {
    id: 'seated-calf-raise',
    name: 'Seated Machine Calf Raise',
    equipment: 'Seated Plate-Loaded Calf Machine',
    category: 'Legs',
    activations: { 'calves-soleus': 95, 'calves-gastroc': 54 },
    hypertrophyScore: 94,
    prescription: { sets: '3–4', reps: '12–18', tempo: '3-2-1-1', rest: '75s' },
    biomechanics: 'Flexing the knee to 90° places the biarticular gastrocnemius in active insufficiency (slack), forcing the deep slow-twitch soleus beneath it to do nearly all the plantarflexion work.',
    cues: [
      'Pad sits snugly across the lower thighs right above your knees; balls of feet on edge of footplate.',
      'Drop heels as deep as mobility allows and hold a calm 2-second stretch pause.',
      'Drive heels high with controlled tempo and pause 1 second at top contraction.'
    ],
    mistakes: [
      'Bouncing the lever arm fast—robs the slow-twitch soleus of time under stretch.',
      'Putting the mid-arch of the foot on the bar instead of the forefoot.'
    ],
    anim: 'calf-raise-seated'
  },
  'bent-knee-calf-raise': {
    id: 'bent-knee-calf-raise',
    name: 'Bent-Knee Leg Press Calf Raise',
    equipment: '45° Leg Press or Horizontal Leg Press',
    category: 'Legs',
    activations: { 'calves-soleus': 89, 'calves-gastroc': 58 },
    hypertrophyScore: 90,
    prescription: { sets: '3', reps: '12–18', tempo: '3-2-1-1', rest: '75s' },
    biomechanics: 'Holding a fixed ~45–60° knee bend on a leg press selectively de-emphasizes the gastrocnemius and shifts peak load directly onto the lower soleus.',
    cues: [
      'Position feet low on the sled and lock knees at a steady ~50–60° bend.',
      'Keep your knee angle motionless while moving strictly through full ankle dorsiflexion and plantarflexion.',
      'Pause 2 seconds in the stretched dorsiflexed position every rep.'
    ],
    mistakes: [
      'Letting knees extend straight during the push.',
      'Performing tiny half-reps without letting the ankle flex deeply.'
    ],
    anim: 'calf-raise-bent-knee'
  },
  'tib-bar-raise': {
    id: 'tib-bar-raise',
    name: 'Seated Weighted Tib Bar Raise',
    equipment: 'Bench + Plate-Loaded Tib Bar',
    category: 'Legs',
    activations: { 'tibialis': 94 },
    hypertrophyScore: 96,
    prescription: { sets: '3', reps: '15–20', tempo: '2-1-1-1', rest: '60s' },
    biomechanics: 'Loads full-range ankle dorsiflexion with smooth plate progression—building shock-absorbing shin muscle mass that shields knees from patellar tendonitis and shin splints.',
    cues: [
      'Sit on a flat bench with legs straight and calves supported so ankles hang freely past the edge.',
      'Allow the tib bar to pull your toes smoothly downward into full plantarflexion stretch.',
      'Pull toes strongly back toward your knees, squeezing the front shin for 1 full second.'
    ],
    mistakes: [
      'Bending the knees to pull the bar back instead of moving strictly at the ankle.',
      'Rushing reps without reaching peak dorsiflexion.'
    ],
    anim: 'tib-bar-raise'
  },
  'cable-dorsiflexion': {
    id: 'cable-dorsiflexion',
    name: 'Low-Cable Seated Ankle Dorsiflexion',
    equipment: 'Low Cable + Foot Strap + Bench',
    category: 'Legs',
    activations: { 'tibialis': 90 },
    hypertrophyScore: 93,
    prescription: { sets: '3', reps: '15–20 / foot', tempo: '2-1-1-1', rest: '60s' },
    biomechanics: 'Horizontal cable alignment keeps constant resistance across the entire dorsiflexion arc—especially right at end-range where the tibialis anterior peaks.',
    cues: [
      'Sit on a bench facing a low cable with a loop strap wrapped snugly around your forefoot.',
      'Anchor your heel comfortably on the bench edge with leg straight.',
      'Pull your toes smoothly back toward your shin and hold peak squeeze for 1 second.'
    ],
    mistakes: [
      'Sliding your heel backward along the bench instead of pivoting the ankle.',
      'Twisting the foot inward/outward instead of pulling straight back.'
    ],
    anim: 'cable-dorsiflexion'
  },
  'standing-tib-raise': {
    id: 'standing-tib-raise',
    name: 'Wall-Leaning Deficit Tibialis Raise',
    equipment: 'Wall / Rack + Optional Weight Vest',
    category: 'Legs',
    activations: { 'tibialis': 84 },
    hypertrophyScore: 86,
    prescription: { sets: '3', reps: '18–25', tempo: '2-1-1-1', rest: '60s' },
    biomechanics: 'High-rep bodyweight-leveraged dorsiflexion increases difficulty linearly as you step feet further forward from the wall—requiring zero specialty equipment.',
    cues: [
      'Lean glutes and upper back against a wall with straight knees and feet stepped 18–24 inches forward.',
      'Lift the balls of your feet as high toward your shins as possible while pivoting on your heels.',
      'Lower slowly just until toes kiss the floor—never resting weight on the forefoot between reps.'
    ],
    mistakes: [
      'Bending your knees to artificially lift your toes higher.',
      'Standing too close to the wall so resistance is negligible.'
    ],
    anim: 'standing-tib-raise'
  }
};
