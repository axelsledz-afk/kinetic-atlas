/**
 * KINETIC ATLAS — Upper Body & Arms Commercial Gym Exercise Database (46 Exercises)
 * EMG % MVIC values grounded in Boeckh-Behrens & Buskies, ACE EMG studies, Contreras & Schoenfeld literature.
 */

export const UPPER_EXERCISES = {
  // ===== TRAPS & BACK =====
  'barbell-shrug': {
    id: 'barbell-shrug',
    name: 'Barbell Shrug',
    equipment: 'Barbell & Rack',
    category: 'Pull',
    activations: { 'upper-traps': 95, 'mid-traps': 52, 'forearms': 48, 'forearm-extensors': 44, 'lower-back': 30 },
    hypertrophyScore: 91,
    prescription: { sets: '3–4', reps: '8–12', tempo: '2-1-1-2', rest: '90s' },
    biomechanics: 'Allows maximal vertical axial loading along upper trapezius fibers; pausing 1–2s at peak scapular elevation dramatically increases motor-unit recruitment over fast bouncing reps.',
    cues: [
      'Take a slightly wider than shoulder-width grip with lifting straps if grip fails early.',
      'Elevate shoulders straight up and slightly back toward your ears—never roll the shoulders.',
      'Hold a hard 1–2 second squeeze at the top before controlling a full downward stretch.'
    ],
    mistakes: [
      'Rolling the shoulders in circles, which shifts stress onto the rotator cuff without adding trap tension.',
      'Bending the elbows and turning the movement into an upright row with shortened ROM.'
    ],
    anim: 'shrug-barbell'
  },
  'dumbbell-shrug': {
    id: 'dumbbell-shrug',
    name: 'Lean-Forward Dumbbell Shrug',
    equipment: 'Heavy Dumbbells',
    category: 'Pull',
    activations: { 'upper-traps': 91, 'mid-traps': 60, 'forearms': 46, 'lower-back': 32 },
    hypertrophyScore: 93,
    prescription: { sets: '3–4', reps: '10–15', tempo: '2-1-1-2', rest: '90s' },
    biomechanics: 'A 15° torso lean lets your arms hang freely at your sides and aligns scapular elevation + upward rotation precisely with the diagonal upper-trap fibers.',
    cues: [
      'Hinge forward ~15° with dumbbells hanging freely beside your outer thighs.',
      'Pull shoulder blades up and slightly inward toward the base of your skull.',
      'Let the weights pull your shoulders fully down between reps for a deep loaded stretch.'
    ],
    mistakes: [
      'Standing rigidly upright and letting dumbbells bounce off the front of the thighs.',
      'Jutting the chin forward during peak contraction instead of keeping a neutral neck.'
    ],
    anim: 'shrug-dumbbell'
  },
  'cable-upright-row': {
    id: 'cable-upright-row',
    name: 'Wide-Grip Cable Upright Row',
    equipment: 'Low Cable + Straight Bar',
    category: 'Pull',
    activations: { 'upper-traps': 86, 'side-delts': 82, 'front-delts': 54, 'mid-traps': 50, 'biceps-long': 38, 'forearms': 40 },
    hypertrophyScore: 87,
    prescription: { sets: '3', reps: '10–15', tempo: '2-0-1-1', rest: '75s' },
    biomechanics: 'Using a shoulder-width-plus grip on a cable maintains constant tension across upper traps and lateral delts while avoiding the internal shoulder impingement of narrow barbell rows.',
    cues: [
      'Grip the bar slightly wider than shoulder width and step half a foot back from the pulley.',
      'Lead strictly with your elbows, pulling them upward until upper arms reach parallel to the floor.',
      'Keep wrists neutral and bar gliding smoothly just in front of your torso.'
    ],
    mistakes: [
      'Pulling the bar above collarbone height with a narrow grip, irritating the AC joint.',
      'Heaving with the lower back to swing the weight upward.'
    ],
    anim: 'upright-row-cable'
  },
  'chest-supported-row': {
    id: 'chest-supported-row',
    name: 'Chest-Supported Wide Machine Row',
    equipment: 'Chest-Supported Row Machine',
    category: 'Pull',
    activations: { 'mid-traps': 94, 'rear-delts': 78, 'lats': 72, 'lower-traps': 68, 'biceps-short': 54, 'forearms': 45 },
    hypertrophyScore: 96,
    prescription: { sets: '3–4', reps: '8–12', tempo: '3-1-1-1', rest: '2m' },
    biomechanics: 'Bracing the sternum against the pad eliminates lower-back fatigue completely, enabling maximal scapular protraction under stretch and high-threshold mid-trap/rhomboid retraction.',
    cues: [
      'Take a wide pronated or high neutral grip with elbows flared ~45–60° from your ribs.',
      'Allow shoulder blades to wrap forward around the ribcage at the bottom for a deep stretch.',
      'Drive elbows back while squeezing your shoulder blades together cleanly without lifting off the pad.'
    ],
    mistakes: [
      'Peeling your chest off the pad to use momentum on heavy reps.',
      'Shrugging shoulders up toward your ears instead of pulling horizontally.'
    ],
    anim: 'row-chest-supported'
  },
  'cable-face-pull': {
    id: 'cable-face-pull',
    name: 'Rope Cable Face Pull',
    equipment: 'High Cable + Dual Rope',
    category: 'Pull',
    activations: { 'mid-traps': 89, 'lower-traps': 88, 'rear-delts': 86, 'side-delts': 48, 'upper-traps': 44, 'biceps-long': 34 },
    hypertrophyScore: 92,
    prescription: { sets: '3–4', reps: '12–18', tempo: '2-1-1-2', rest: '75s' },
    biomechanics: 'Combines horizontal abduction with external shoulder rotation, recruiting mid traps, lower traps, rear delts, and infraspinatus simultaneously in a joint-healthy plane.',
    cues: [
      'Set the pulley at upper-chest to eye height and hold the rope with thumbs pointing back toward you.',
      'Pull the rope apart toward your forehead while externally rotating so knuckles finish behind your elbows.',
      'Pause briefly at full retraction before controlling the forward protraction.'
    ],
    mistakes: [
      'Loading too heavy and leaning backward into a body-weight row.',
      'Letting elbows drop below hands so internal rotation takes over.'
    ],
    anim: 'face-pull-cable'
  },
  'seated-cable-row-wide': {
    id: 'seated-cable-row-wide',
    name: 'Wide-Grip Seated Cable Row',
    equipment: 'Cable Row + Wide Mag/Lat Bar',
    category: 'Pull',
    activations: { 'mid-traps': 86, 'lats': 76, 'rear-delts': 74, 'lower-traps': 64, 'lower-back': 42, 'biceps-short': 52 },
    hypertrophyScore: 90,
    prescription: { sets: '3–4', reps: '8–12', tempo: '3-1-1-1', rest: '2m' },
    biomechanics: 'Wide pronated grips increase horizontal shoulder abduction and scapular retraction range, shifting tension away from the lats and squarely onto the mid traps and rhomboids.',
    cues: [
      'Sit tall with knees softly bent and grip the wide bar outside shoulder width.',
      'Keep your torso steady—let your shoulder blades glide forward on the eccentric.',
      'Row the bar to your lower sternum with elbows out at ~55° and squeeze hard.'
    ],
    mistakes: [
      'Rocking back and forth aggressively with the lumbar spine.',
      'Stopping the eccentric short of full scapular protraction.'
    ],
    anim: 'row-seated-cable'
  },
  'incline-y-raise': {
    id: 'incline-y-raise',
    name: 'Prone Incline Dumbbell Y-Raise',
    equipment: '45° Incline Bench + Light Dumbbells',
    category: 'Pull',
    activations: { 'lower-traps': 93, 'mid-traps': 74, 'rear-delts': 66, 'side-delts': 56, 'upper-traps': 40 },
    hypertrophyScore: 91,
    prescription: { sets: '3', reps: '12–16', tempo: '2-1-1-2', rest: '75s' },
    biomechanics: 'Raising the arms in a 120° Y-shape aligns directly with the ascending fiber direction of the lower trapezius, generating the highest isolated lower-trap EMG in clinical testing.',
    cues: [
      'Lie chest-down on a 45° incline bench with light dumbbells and thumbs pointing up.',
      'Depress your shoulder blades away from your ears, then raise straight arms into a wide Y overhead.',
      'Pause 1–2 seconds at the top focusing on the V-shaped muscle between your lower shoulder blades.'
    ],
    mistakes: [
      'Using heavy weights that force upper-trap shrugging and spinal arching.',
      'Swinging arms straight forward (I-raise) instead of out at a ~30–45° Y-angle.'
    ],
    anim: 'y-raise-incline'
  },
  'high-cable-row': {
    id: 'high-cable-row',
    name: 'High-to-Low Kneeling Cable Row',
    equipment: 'High Pulley + Wide Handle',
    category: 'Pull',
    activations: { 'lower-traps': 82, 'lats': 80, 'mid-traps': 76, 'rear-delts': 62, 'biceps-short': 48 },
    hypertrophyScore: 88,
    prescription: { sets: '3', reps: '10–14', tempo: '2-1-1-1', rest: '90s' },
    biomechanics: 'Pulling diagonally downward from a high anchor forces active scapular depression + retraction—the exact dual action of the lower trapezius alongside strong lat recruitment.',
    cues: [
      'Kneel facing a high pulley with arms extended upward at ~45°.',
      'Initiate every rep by pulling your shoulder blades down and back before bending the elbows.',
      'Drive elbows down toward your sides and hold peak scapular depression for 1 second.'
    ],
    mistakes: [
      'Collapsing your chest forward and pulling strictly with the biceps.',
      'Letting the cable yank your shoulders upward uncontrolled on the return.'
    ],
    anim: 'row-high-cable'
  },
  'neutral-lat-pulldown': {
    id: 'neutral-lat-pulldown',
    name: 'Neutral-Grip Lat Pulldown',
    equipment: 'Lat Pulldown Machine + Neutral Bar',
    category: 'Pull',
    activations: { 'lats': 94, 'mid-traps': 62, 'lower-traps': 58, 'biceps-long': 56, 'biceps-short': 54, 'forearms': 48, 'rear-delts': 46 },
    hypertrophyScore: 95,
    prescription: { sets: '3–4', reps: '8–12', tempo: '3-1-1-1', rest: '2m' },
    biomechanics: 'A shoulder-width neutral grip puts the humerus in the sagittal plane where the lats hold maximum leverage from full overhead stretch through shoulder extension.',
    cues: [
      'Lock thighs tightly under the knee pad and lean back only ~10–15°.',
      'Reach fully overhead at the top to decompress and stretch the lats without shrugging.',
      'Drive your elbows straight down toward your hips until the bar reaches upper chest height.'
    ],
    mistakes: [
      'Leaning back 45° and turning the pulldown into a momentum-driven seated row.',
      'Flaring elbows far behind the torso, causing the shoulders to roll forward.'
    ],
    anim: 'pulldown-neutral'
  },
  'single-arm-cable-pulldown': {
    id: 'single-arm-cable-pulldown',
    name: 'Single-Arm Iliac Cable Pulldown',
    equipment: 'High Cable + D-Handle + Bench',
    category: 'Pull',
    activations: { 'lats': 91, 'lower-traps': 54, 'obliques': 42, 'biceps-long': 46, 'forearms': 40 },
    hypertrophyScore: 96,
    prescription: { sets: '3', reps: '10–14 / arm', tempo: '3-1-1-1', rest: '75s' },
    biomechanics: 'Unilateral pulling allows slight lateral trunk flexion toward the working hip, matching the exact iliac lat fiber line from maximal stretched reach to deep hip-pocket contraction.',
    cues: [
      'Kneel or sit sideways/angled slightly toward the cable column so the cable aligns directly with your arm.',
      'Keep your forearm in line with the cable and drive your elbow cleanly toward your front hip pocket.',
      'Pause briefly at hip height without letting the elbow travel far past your torso.'
    ],
    mistakes: [
      'Pulling the elbow too far behind the body, which recruits rear delts and shifts load off the lats.',
      'Twisting the ribcage wildly instead of bracing with the free hand.'
    ],
    anim: 'pulldown-single-arm'
  },
  'straight-arm-pulldown': {
    id: 'straight-arm-pulldown',
    name: 'Rope Straight-Arm Cable Pulldown',
    equipment: 'High Cable + Rope Attachment',
    category: 'Pull',
    activations: { 'lats': 87, 'triceps-long': 56, 'upper-abs': 48, 'lower-traps': 44, 'rear-delts': 40 },
    hypertrophyScore: 89,
    prescription: { sets: '3', reps: '12–15', tempo: '3-1-1-1', rest: '75s' },
    biomechanics: 'Removes biceps involvement completely, isolating pure shoulder extension under constant cable tension from full overhead lat stretch to peak contraction beside the thighs.',
    cues: [
      'Hinge forward ~30° at the hips with soft elbows locked at a ~15° bend throughout.',
      'Let the rope pull your arms overhead until you feel a strong stretch along the side ribs.',
      'Sweep the rope down in a crisp arc toward your thighs, splitting the rope ends slightly at the bottom.'
    ],
    mistakes: [
      'Bending and extending the elbows—turning it into a triceps pushdown.',
      'Rounding the upper back or standing too upright, losing the overhead stretch.'
    ],
    anim: 'pulldown-straight-arm'
  },

  // ===== SHOULDERS =====
  'seated-db-ohp': {
    id: 'seated-db-ohp',
    name: 'Seated Dumbbell Overhead Press',
    equipment: 'High-Incline Bench (75–80°) + Dumbbells',
    category: 'Push',
    activations: { 'front-delts': 94, 'side-delts': 74, 'triceps-lateral': 68, 'triceps-long': 60, 'upper-chest': 56, 'upper-traps': 48 },
    hypertrophyScore: 95,
    prescription: { sets: '3–4', reps: '6–10', tempo: '3-1-1-0', rest: '2.5m' },
    biomechanics: 'Back-supported pressing at ~80° maximizes anterior deltoid neural drive while letting the elbows track naturally in the 30° scapular plane for deep, joint-friendly shoulder flexion.',
    cues: [
      'Set the bench one notch below vertical (~80°) and plant your feet firmly.',
      'Angle elbows ~30° forward of your torso—never flared straight out at 90°.',
      'Lower dumbbells all the way to ear/deltoid level before pressing smoothly to soft lockout.'
    ],
    mistakes: [
      'Arching the lower back off the pad, converting the press into an incline chest press.',
      'Stopping halfway down and missing the high-tension bottom stretch.'
    ],
    anim: 'ohp-seated-db'
  },
  'standing-barbell-ohp': {
    id: 'standing-barbell-ohp',
    name: 'Standing Barbell Overhead Press',
    equipment: 'Barbell & Squat Rack',
    category: 'Push',
    activations: { 'front-delts': 91, 'side-delts': 68, 'triceps-lateral': 66, 'upper-chest': 52, 'upper-traps': 54, 'upper-abs': 56, 'glute-max': 40 },
    hypertrophyScore: 89,
    prescription: { sets: '3–4', reps: '5–8', tempo: '2-1-1-0', rest: '2.5m' },
    biomechanics: 'Heavy free-weight vertical pressing recruits massive anterior deltoid, triceps, and core bracing synergy with unmatched long-term progressive overload capacity.',
    cues: [
      'Grip just outside shoulder width, brace abs and squeeze glutes tightly before unracking.',
      'Tuck your chin slightly back so the bar clears your face in a straight vertical line.',
      'Push your head slightly through once the bar passes your forehead to stack over midfoot.'
    ],
    mistakes: [
      'Leaning excessively backward with hyperextended lumbar spine.',
      'Letting elbows drift behind the barbell at the bottom rack position.'
    ],
    anim: 'ohp-standing-bb'
  },
  'cable-front-raise': {
    id: 'cable-front-raise',
    name: 'Low-Pulley Cable Front Raise',
    equipment: 'Low Cable + Rope or Single Handle',
    category: 'Push',
    activations: { 'front-delts': 85, 'upper-chest': 48, 'side-delts': 46, 'upper-traps': 38 },
    hypertrophyScore: 86,
    prescription: { sets: '3', reps: '12–15', tempo: '2-1-1-1', rest: '60s' },
    biomechanics: 'Facing away from a low cable loads the front delt directly in its stretched bottom position—fixing the dead zone at the bottom of dumbbell front raises.',
    cues: [
      'Stand facing away from a low pulley with the cable passing beside your thigh or between legs.',
      'Keep chest proud and raise your arm forward with a slight elbow bend to shoulder height.',
      'Control the descent slowly back slightly behind your hip to load the stretch.'
    ],
    mistakes: [
      'Swinging the hips forward to launch the weight upward.',
      'Shrugging the upper trap as the arm passes eye level.'
    ],
    anim: 'front-raise-cable'
  },
  'cable-lateral-raise': {
    id: 'cable-lateral-raise',
    name: 'Behind-the-Back Cable Lateral Raise',
    equipment: 'Cable Tower (Wrist-Height Pulley) + Cuff/Handle',
    category: 'Push',
    activations: { 'side-delts': 95, 'front-delts': 44, 'rear-delts': 42, 'upper-traps': 48 },
    hypertrophyScore: 98,
    prescription: { sets: '3–4', reps: '12–16 / arm', tempo: '2-1-1-1', rest: '60s' },
    biomechanics: 'Setting the pulley at hand/hip height places peak resistance torque precisely when the lateral deltoid is maximally lengthened across the body—delivering elite stretch-mediated hypertrophy.',
    cues: [
      'Set the pulley around wrist/hip height and stand sideways with the cable running behind your glutes.',
      'Sweep your arm outward in the scapular plane (~20° forward of straight sideways) up to shoulder height.',
      'Reach out away from the wall rather than lifting up with your traps.'
    ],
    mistakes: [
      'Pulling from a floor-level pulley when wrist-height gives far better early-range torque.',
      'Lifting above shoulder height and recruiting upper traps to finish the rep.'
    ],
    anim: 'lateral-raise-cable'
  },
  'db-lateral-raise': {
    id: 'db-lateral-raise',
    name: 'Leaning Dumbbell Lateral Raise',
    equipment: 'Dumbbells & Cable Upright Post',
    category: 'Push',
    activations: { 'side-delts': 90, 'upper-traps': 52, 'front-delts': 46, 'rear-delts': 40 },
    hypertrophyScore: 91,
    prescription: { sets: '3–4', reps: '12–18', tempo: '2-0-1-1', rest: '60s' },
    biomechanics: 'Holding an upright post and leaning away ~20° shifts the gravity moment arm earlier in the arc, eliminating the bottom dead zone of standard standing lateral raises.',
    cues: [
      'Hold a rack post with your free hand and lean your body ~20° away.',
      'Raise the dumbbell outward slightly in front of your torso line until arm is horizontal.',
      'Keep pinkies level with or slightly below thumbs—never aggressively pouring water.'
    ],
    mistakes: [
      'Using momentum from the knees and hips on every repetition.',
      'Internally rotating the shoulder sharply (thumb way down), risking impingement.'
    ],
    anim: 'lateral-raise-db'
  },
  'machine-lateral-raise': {
    id: 'machine-lateral-raise',
    name: 'Seated Machine Lateral Raise',
    equipment: 'Seated Lateral Raise Machine',
    category: 'Push',
    activations: { 'side-delts': 87, 'upper-traps': 42, 'front-delts': 40, 'rear-delts': 38 },
    hypertrophyScore: 93,
    prescription: { sets: '3–4', reps: '12–16', tempo: '2-1-1-1', rest: '75s' },
    biomechanics: 'The cam-driven pad presses directly against the upper arms with total torso stability, removing grip fatigue and sustaining smooth tension across the full abduction arc.',
    cues: [
      'Adjust seat height so your shoulder joint aligns cleanly with the machine pivot axis.',
      'Drive outward through your elbows against the pads rather than gripping handles tightly.',
      'Pause cleanly at horizontal before resisting the pads down slowly.'
    ],
    mistakes: [
      'Sitting too low so the pads sit on the wrists instead of the outer elbow/forearm.',
      'Heaving your torso forward off the backrest during the concentric.'
    ],
    anim: 'lateral-raise-machine'
  },
  'reverse-pec-deck': {
    id: 'reverse-pec-deck',
    name: 'Reverse Pec-Deck Machine Fly',
    equipment: 'Pec-Deck / Rear Delt Machine',
    category: 'Pull',
    activations: { 'rear-delts': 95, 'mid-traps': 72, 'lower-traps': 54, 'side-delts': 46 },
    hypertrophyScore: 96,
    prescription: { sets: '3–4', reps: '12–16', tempo: '2-1-1-1', rest: '75s' },
    biomechanics: 'Consistently scores #1 in posterior deltoid EMG studies; neutral handles keep the humerus aligned with rear-delt fibers while chest bracing eliminates momentum.',
    cues: [
      'Set handles at rear-delt setting and seat so hands line up at shoulder height.',
      'Use a neutral grip (palms facing inward) and think about pushing the handles out wide into the side walls.',
      'Stop just as your arms align with your torso to keep load on rear delts rather than over-pinching mid traps.'
    ],
    mistakes: [
      'Pinching shoulder blades together first, letting the rhomboids hijack the entire movement.',
      'Slamming the weight stack at the front instead of holding tension in the stretch.'
    ],
    anim: 'reverse-pec-deck'
  },
  'cable-rear-delt-fly': {
    id: 'cable-rear-delt-fly',
    name: 'Cross-Body High Cable Rear Delt Fly',
    equipment: 'Dual Cable Crossover (Shoulder Height)',
    category: 'Pull',
    activations: { 'rear-delts': 92, 'mid-traps': 66, 'lower-traps': 52, 'side-delts': 44 },
    hypertrophyScore: 95,
    prescription: { sets: '3–4', reps: '12–16', tempo: '2-1-1-1', rest: '75s' },
    biomechanics: 'Crossing cables in front of the chest loads the posterior deltoid across its full stretched arc while matching the natural ~45° diagonal angle of the posterior fibers.',
    cues: [
      'Set cables just above shoulder height and grab the opposite cable balls directly (no handles needed).',
      'Sweep arms backward and slightly downward (~30–45° angle) with long, soft elbows.',
      'Control the cross-body return smoothly until arms cross comfortably in front of your sternum.'
    ],
    mistakes: [
      'Bending the elbows sharply into a triceps kickback.',
      'Leaning back with every rep instead of keeping ribs stacked over pelvis.'
    ],
    anim: 'rear-delt-cable'
  },

  // ===== CHEST =====
  'incline-db-press': {
    id: 'incline-db-press',
    name: '30° Incline Dumbbell Press',
    equipment: '30° Incline Bench + Dumbbells',
    category: 'Push',
    activations: { 'upper-chest': 93, 'mid-lower-chest': 76, 'front-delts': 74, 'triceps-lateral': 60, 'triceps-long': 52 },
    hypertrophyScore: 97,
    prescription: { sets: '3–4', reps: '8–12', tempo: '3-1-1-0', rest: '2.5m' },
    biomechanics: 'EMG studies confirm 30° incline maximizes clavicular pectoralis activation without excessive front-delt takeover (which spikes at 45°+), while dumbbells allow a deeper pec stretch and convergent arc.',
    cues: [
      'Set the bench to a moderate 30° incline (usually the second notch up from flat).',
      'Tuck elbows ~45° from your torso and lower dumbbells deep beside your upper chest.',
      'Press up and slightly inward without clanking weights, maintaining upper-chest tension.'
    ],
    mistakes: [
      'Setting the bench to 45–60°, turning the lift predominantly into a front-delt press.',
      'Flaring elbows to 90° and bouncing weights rapidly off the bottom.'
    ],
    anim: 'press-incline-db'
  },
  'incline-barbell-press': {
    id: 'incline-barbell-press',
    name: '30° Incline Barbell Bench Press',
    equipment: '30° Incline Bench + Barbell',
    category: 'Push',
    activations: { 'upper-chest': 89, 'mid-lower-chest': 74, 'front-delts': 76, 'triceps-lateral': 64, 'triceps-long': 54 },
    hypertrophyScore: 92,
    prescription: { sets: '3–4', reps: '6–10', tempo: '3-1-1-0', rest: '2.5m' },
    biomechanics: 'Provides high stability and maximal progressive overload through the clavicular fibers, keeping consistent bar tracking directly over the upper sternum.',
    cues: [
      'Grip slightly outside shoulder width and retract shoulder blades into the incline pad.',
      'Lower the bar under control to touch just below your collarbones (upper sternum).',
      'Drive feet into the floor and press smoothly up and slightly back over your shoulders.'
    ],
    mistakes: [
      'Touching the bar way down on the lower ribs instead of upper chest.',
      'Bouncing the barbell off the sternum with zero bottom control.'
    ],
    anim: 'press-incline-bb'
  },
  'low-to-high-cable-fly': {
    id: 'low-to-high-cable-fly',
    name: 'Low-to-High Cable Fly',
    equipment: 'Dual Low Cable Pulleys + D-Handles',
    category: 'Push',
    activations: { 'upper-chest': 86, 'mid-lower-chest': 62, 'front-delts': 56, 'biceps-short': 36 },
    hypertrophyScore: 91,
    prescription: { sets: '3', reps: '12–16', tempo: '2-1-1-1', rest: '75s' },
    biomechanics: 'Tracks upward shoulder flexion + horizontal adduction along the exact diagonal path of the clavicular pecs with zero triceps limiting fatigue.',
    cues: [
      'Step forward from low pulleys into a staggered stance with chest tall and palms facing forward.',
      'Sweep arms upward and together in a wide hug until hands meet around chin/collarbone height.',
      'Squeeze the upper chest cleanly for 1 second before opening back into a controlled stretch.'
    ],
    mistakes: [
      'Turning the fly into a biceps curl by flexing the elbows sharply.',
      'Leaning way forward so the angle becomes a flat fly rather than low-to-high.'
    ],
    anim: 'fly-low-to-high'
  },
  'flat-db-bench-press': {
    id: 'flat-db-bench-press',
    name: 'Flat Dumbbell Bench Press',
    equipment: 'Flat Bench + Dumbbells',
    category: 'Push',
    activations: { 'mid-lower-chest': 95, 'upper-chest': 74, 'front-delts': 66, 'triceps-lateral': 62, 'triceps-long': 54 },
    hypertrophyScore: 97,
    prescription: { sets: '3–4', reps: '6–10', tempo: '3-1-1-0', rest: '2.5m' },
    biomechanics: 'Outperforms flat barbell pressing in sternal pec EMG and hypertrophy due to unrestricted bottom stretch depth and natural horizontal adduction convergence at the top.',
    cues: [
      'Plant feet flat, keep a subtle natural arch, and pin shoulder blades smoothly to the bench.',
      'Lower dumbbells outside chest width with elbows at ~45–60° until you feel a deep pec stretch.',
      'Drive upward converging slightly over mid-chest without losing scapular stability.'
    ],
    mistakes: [
      'Stopping elbows parallel to the bench and leaving the deepest stretch range untouched.',
      'Dropping elbows tightly against the ribs, shifting tension onto triceps and front delts.'
    ],
    anim: 'press-flat-db'
  },
  'seated-cable-fly': {
    id: 'seated-cable-fly',
    name: 'Seated Cable Chest Fly',
    equipment: 'Dual Cable Station + Upright Bench',
    category: 'Push',
    activations: { 'mid-lower-chest': 92, 'upper-chest': 70, 'front-delts': 50, 'biceps-short': 32 },
    hypertrophyScore: 95,
    prescription: { sets: '3–4', reps: '10–15', tempo: '3-1-1-1', rest: '90s' },
    biomechanics: 'Back-supported seated flies lock the torso in place while cables supply uninterrupted horizontal resistance from maximal stretched opening all the way to full midline squeeze.',
    cues: [
      'Place an upright bench centered between two chest-height pulleys.',
      'Keep a fixed slight elbow bend and let cables pull your upper arms comfortably behind torso plane.',
      'Drive your biceps toward each other across the chest rather than just touching hands.'
    ],
    mistakes: [
      'Pressing the handles like a bench press instead of sweeping in a wide arc.',
      'Rounding shoulders forward off the pad at peak contraction.'
    ],
    anim: 'fly-seated-cable'
  },
  'weighted-chest-dip': {
    id: 'weighted-chest-dip',
    name: 'Weighted Forward-Lean Chest Dip',
    equipment: 'Parallel Dip Bars + Dip Belt',
    category: 'Push',
    activations: { 'mid-lower-chest': 90, 'triceps-lateral': 78, 'triceps-long': 70, 'front-delts': 68, 'upper-chest': 56 },
    hypertrophyScore: 93,
    prescription: { sets: '3–4', reps: '6–10', tempo: '3-1-1-0', rest: '2.5m' },
    biomechanics: 'A 25–30° forward torso lean aligns sternal and lower costal pec fibers directly under gravity while loading an immense deep bottom stretch.',
    cues: [
      'Grip slightly wider parallel bars, cross ankles behind you, and angle your chest forward ~25–30°.',
      'Allow elbows to flare slightly (~30–45°) and descend until shoulders dip slightly below elbows.',
      'Press smoothly back up stopping just short of hard lockout to preserve pec tension.'
    ],
    mistakes: [
      'Staying completely vertical, which shifts primary tension onto triceps.',
      'Dropping too fast into the bottom with rounded, anteriorly rolled shoulders.'
    ],
    anim: 'dip-chest'
  },

  // ===== BICEPS =====
  'incline-db-curl': {
    id: 'incline-db-curl',
    name: 'Seated Incline Dumbbell Curl',
    equipment: '45° Incline Bench + Dumbbells',
    category: 'Pull',
    activations: { 'biceps-long': 94, 'biceps-short': 76, 'forearms': 54 },
    hypertrophyScore: 97,
    prescription: { sets: '3–4', reps: '8–12', tempo: '3-1-1-1', rest: '90s' },
    biomechanics: 'Reclining on a 45° bench draws the upper arm behind the torso, putting the biarticular biceps long head in maximal shoulder-extended stretch for superior hypertrophy.',
    cues: [
      'Pin shoulder blades against a 45° incline bench and let arms hang straight down behind your ribs.',
      'Keep elbows locked quietly beside your torso—do not let them swing forward.',
      'Supinate palms fully as you curl up and lower slowly to full straight-arm stretch.'
    ],
    mistakes: [
      'Swinging elbows forward at the top to cheat heavier dumbbells up.',
      'Stopping short of full elbow extension at the bottom and missing the stretch.'
    ],
    anim: 'curl-incline-db'
  },
  'bayesian-cable-curl': {
    id: 'bayesian-cable-curl',
    name: 'Behind-the-Body Bayesian Cable Curl',
    equipment: 'Low Cable Pulley + D-Handle',
    category: 'Pull',
    activations: { 'biceps-long': 92, 'biceps-short': 78, 'forearms': 52 },
    hypertrophyScore: 98,
    prescription: { sets: '3–4', reps: '10–15 / arm', tempo: '3-1-1-1', rest: '75s' },
    biomechanics: 'Combines the behind-the-body shoulder extension stretch of incline curls with peak cable resistance right at full elbow extension—arguably the most complete biceps tension curve.',
    cues: [
      'Face away from a low cable and step forward 2 steps so the cable gently pulls your arm behind your hip.',
      'Anchor your elbow behind your torso line and curl smoothly upward without shrugging.',
      'Control a slow 3-second lowering all the way back into the deep stretch.'
    ],
    mistakes: [
      'Letting your shoulder roll forward and turning it into a front raise.',
      'Standing too close to the stack so the cable pulls straight up instead of backward.'
    ],
    anim: 'curl-bayesian-cable'
  },
  'ez-bar-curl': {
    id: 'ez-bar-curl',
    name: 'Narrow-Grip EZ-Bar Curl',
    equipment: 'EZ-Curl Barbell',
    category: 'Pull',
    activations: { 'biceps-long': 87, 'biceps-short': 80, 'forearms': 60 },
    hypertrophyScore: 90,
    prescription: { sets: '3–4', reps: '8–12', tempo: '2-1-1-1', rest: '90s' },
    biomechanics: 'The inner angled grip mildly externally biases the lateral long head while placing wrists in an ergonomic semi-supinated angle for heavy progressive loading.',
    cues: [
      'Hold the inner angled cambers of the EZ-bar with elbows tucked lightly by your sides.',
      'Curl smoothly through a full arc without leaning back or swinging the hips.',
      'Lower cleanly to a full stretch before initiating the next rep.'
    ],
    mistakes: [
      'Using excessive lower-back momentum to heave the bar off the thighs.',
      'Flexing the wrists aggressively inward at the top.'
    ],
    anim: 'curl-ez-bar'
  },
  'preacher-curl': {
    id: 'preacher-curl',
    name: 'EZ-Bar / Machine Preacher Curl',
    equipment: 'Preacher Bench + EZ-Bar or Cam Machine',
    category: 'Pull',
    activations: { 'biceps-short': 95, 'biceps-long': 80, 'forearms': 56 },
    hypertrophyScore: 96,
    prescription: { sets: '3–4', reps: '8–12', tempo: '3-1-1-1', rest: '90s' },
    biomechanics: 'Bracing the upper arms forward at ~45° eliminates cheating and biases short-head leverage while placing massive peak mechanical tension right near full elbow extension.',
    cues: [
      'Seat yourself so the top of the preacher pad nests snug under your armpits.',
      'Lower slowly to ~90–95% elbow extension under strict control—never snap the elbow.',
      'Curl smoothly up stopping just before forearms go purely vertical so tension stays live.'
    ],
    mistakes: [
      'Bouncing rapidly out of the bottom stretch, stressing the distal biceps tendon.',
      'Lifting hips off the seat to lean over the bar on hard reps.'
    ],
    anim: 'curl-preacher'
  },
  'concentration-curl': {
    id: 'concentration-curl',
    name: 'Seated Dumbbell Concentration Curl',
    equipment: 'Flat Bench + Dumbbell',
    category: 'Pull',
    activations: { 'biceps-short': 92, 'biceps-long': 78, 'forearms': 50 },
    hypertrophyScore: 90,
    prescription: { sets: '3', reps: '10–14 / arm', tempo: '2-1-1-2', rest: '60s' },
    biomechanics: 'Ranked #1 in the classic ACE EMG biceps study because bracing the triceps against the inner thigh locks the shoulder completely motionless and drives peak supination torque.',
    cues: [
      'Sit wide on a bench and press the back of your upper arm firmly against your inner thigh.',
      'Rotate your pinky upward (supinate) as you curl toward the shoulder.',
      'Squeeze intensely for 1–2 seconds at the top and lower to full controlled extension.'
    ],
    mistakes: [
      'Resting the bony elbow tip on the kneecap instead of the upper arm against inner thigh.',
      'Torquing the torso sideways to help lift the weight.'
    ],
    anim: 'curl-concentration'
  },
  'spider-curl': {
    id: 'spider-curl',
    name: 'Prone Incline Spider Curl',
    equipment: '45° Incline Bench + Dumbbells / EZ-Bar',
    category: 'Pull',
    activations: { 'biceps-short': 89, 'biceps-long': 74, 'forearms': 52 },
    hypertrophyScore: 91,
    prescription: { sets: '3', reps: '10–14', tempo: '2-1-1-2', rest: '75s' },
    biomechanics: 'Hanging arms vertically in front of a prone incline bench puts peak gravitational torque right at the fully shortened squeeze position—an ideal complement to stretched curls.',
    cues: [
      'Lie chest-down on a 45° incline bench with arms hanging straight down beneath your shoulders.',
      'Keep upper arms perpendicular to the floor as you curl up toward your chin.',
      'Hold a hard peak contraction for 1–2 seconds before lowering slowly.'
    ],
    mistakes: [
      'Letting elbows drift backward toward the hips as you curl.',
      'Rushing the top squeeze where this exercise delivers its biggest stimulus.'
    ],
    anim: 'curl-spider'
  },

  // ===== TRICEPS =====
  'overhead-cable-ext': {
    id: 'overhead-cable-ext',
    name: 'Overhead Rope Cable Triceps Extension',
    equipment: 'Mid/Low Cable + Long Rope',
    category: 'Push',
    activations: { 'triceps-long': 95, 'triceps-lateral': 76, 'upper-abs': 36 },
    hypertrophyScore: 99,
    prescription: { sets: '3–4', reps: '10–15', tempo: '3-1-1-1', rest: '90s' },
    biomechanics: 'Randomized hypertrophy trials show overhead triceps extensions produce ~40% greater long-head growth than pushdowns because shoulder elevation places the long head under profound loaded stretch.',
    cues: [
      'Face away from a waist-height pulley in a staggered stance with elbows elevated beside your ears.',
      'Allow forearms to fold deeply behind your head until you feel a huge stretch along the back of the upper arm.',
      'Extend cleanly upward and forward to lockout without dropping your elbows.'
    ],
    mistakes: [
      'Flaring elbows wide apart and turning the lift into a shoulder press.',
      'Stopping at 90° elbow bend instead of sinking into the deep stretched position.'
    ],
    anim: 'triceps-overhead-cable'
  },
  'incline-skull-crusher': {
    id: 'incline-skull-crusher',
    name: 'Incline EZ-Bar Skull Crusher',
    equipment: '30° Incline Bench + EZ-Bar',
    category: 'Push',
    activations: { 'triceps-long': 91, 'triceps-lateral': 80, 'forearm-extensors': 36 },
    hypertrophyScore: 95,
    prescription: { sets: '3–4', reps: '8–12', tempo: '3-1-1-0', rest: '2m' },
    biomechanics: 'An incline bench naturally angles the arms overhead behind the ears, maintaining gravity tension at lockout while stretching the long head deeper than flat skull crushers.',
    cues: [
      'Lie on a 30° incline bench and tilt your upper arms slightly backward behind vertical.',
      'Lower the EZ-bar smoothly behind the crown of your head rather than onto your forehead.',
      'Extend elbows cleanly while keeping your upper arms angled slightly back.'
    ],
    mistakes: [
      'Bringing the bar straight over the chest at lockout where gravitational load drops to zero.',
      'Letting elbows flare aggressively outward under heavy load.'
    ],
    anim: 'triceps-skull-crusher'
  },
  'seated-db-overhead-ext': {
    id: 'seated-db-overhead-ext',
    name: 'Seated Dumbbell Overhead Extension',
    equipment: 'Upright Back-Support Bench + Single Dumbbell',
    category: 'Push',
    activations: { 'triceps-long': 88, 'triceps-lateral': 74, 'upper-abs': 34 },
    hypertrophyScore: 92,
    prescription: { sets: '3', reps: '10–14', tempo: '3-1-1-0', rest: '90s' },
    biomechanics: 'High back support stabilizes the lumbar spine while a two-handed diamond grip under the top dumbbell head allows heavy, deep overhead long-head stretching.',
    cues: [
      'Cup the inside of the upper plate of a heavy dumbbell with both hands overhead.',
      'Keep elbows pointed forward-upward (angled ~30° in) and lower deep behind your neck.',
      'Drive straight up through the forearms to strong lockout.'
    ],
    mistakes: [
      'Arching the ribcage upward to compensate for tight lats/shoulders.',
      'Cutting bottom depth short of full forearm flexion.'
    ],
    anim: 'triceps-overhead-db'
  },
  'cable-triceps-pushdown': {
    id: 'cable-triceps-pushdown',
    name: 'V-Bar Cable Triceps Pushdown',
    equipment: 'High Cable + V-Bar or Straight Bar',
    category: 'Push',
    activations: { 'triceps-lateral': 94, 'triceps-long': 72, 'forearms': 38, 'upper-abs': 34 },
    hypertrophyScore: 94,
    prescription: { sets: '3–4', reps: '10–15', tempo: '2-1-1-1', rest: '75s' },
    biomechanics: 'Arms fixed alongside the torso put the lateral and medial heads at mechanical advantage, delivering ultra-high lateral head EMG with zero joint irritation and easy drop sets.',
    cues: [
      'Stand close to the high pulley, hinge slightly forward, and pin elbows quietly by your ribs.',
      'Allow forearms to fold up past 90° until hands reach chest height for full ROM.',
      'Press down decisively to full straight-arm lockout and squeeze the outer horseshoe.'
    ],
    mistakes: [
      'Leaning bodyweight over the bar and pushing downward with the shoulders and chest.',
      'Cutting off the upper stretch by only moving between 90° and 180°.'
    ],
    anim: 'triceps-pushdown'
  },
  'close-grip-bench': {
    id: 'close-grip-bench',
    name: 'Close-Grip Barbell Bench Press',
    equipment: 'Flat Bench + Barbell',
    category: 'Push',
    activations: { 'triceps-lateral': 89, 'triceps-long': 74, 'mid-lower-chest': 76, 'upper-chest': 64, 'front-delts': 62 },
    hypertrophyScore: 91,
    prescription: { sets: '3–4', reps: '6–10', tempo: '2-1-1-0', rest: '2.5m' },
    biomechanics: 'Increases elbow flexion range and shoulder-tucked triceps leverage under heavy compound barbell loads—driving maximal high-threshold motor unit recruitment.',
    cues: [
      'Take a shoulder-width grip (hands just inside bench knurling—not touching together).',
      'Keep elbows tucked ~20–30° from your ribs and touch the bar cleanly on the lower sternum.',
      'Drive powerfully upward through the triceps to strong lockout.'
    ],
    mistakes: [
      'Gripping with hands only 4 inches apart, which strains wrists without adding triceps EMG.',
      'Flaring elbows wide halfway up like a regular bench press.'
    ],
    anim: 'press-close-grip'
  },
  'weighted-triceps-dip': {
    id: 'weighted-triceps-dip',
    name: 'Upright Weighted Parallel Bar Dip',
    equipment: 'Parallel Dip Bars + Dip Belt',
    category: 'Push',
    activations: { 'triceps-lateral': 87, 'triceps-long': 78, 'mid-lower-chest': 72, 'front-delts': 62 },
    hypertrophyScore: 92,
    prescription: { sets: '3–4', reps: '6–10', tempo: '2-1-1-0', rest: '2m' },
    biomechanics: 'Keeping the torso upright and elbows tracking straight back minimizes pec horizontal adduction and forces heavy closed-chain elbow extension across all three triceps heads.',
    cues: [
      'Keep chest tall, torso vertical, and legs hanging straight down.',
      'Track elbows straight backward close to your ribs as you lower to 90°+ elbow bend.',
      'Press powerfully to full triceps lockout at the top.'
    ],
    mistakes: [
      'Shrugging the shoulders up toward the ears at the bottom.',
      'Leaning far forward, turning the exercise into a chest dip.'
    ],
    anim: 'dip-triceps'
  },

  // ===== FOREARMS =====
  'cable-hammer-curl': {
    id: 'cable-hammer-curl',
    name: 'Rope Cable Hammer Curl',
    equipment: 'Low Cable + Rope Attachment',
    category: 'Pull',
    activations: { 'forearms': 92, 'biceps-long': 76, 'biceps-short': 68, 'forearm-extensors': 64 },
    hypertrophyScore: 94,
    prescription: { sets: '3–4', reps: '10–15', tempo: '2-1-1-1', rest: '75s' },
    biomechanics: 'A neutral thumbs-up grip maximizes mechanical advantage for the thick brachioradialis and brachialis while cable tension eliminates the bottom slack of dumbbell hammer curls.',
    cues: [
      'Step back slightly from a low pulley holding the rope ends with thumbs facing up.',
      'Keep elbows pinned quietly at your sides and curl the thumbs toward your front delts.',
      'Pause 1 second at top contraction before controlling a smooth descent.'
    ],
    mistakes: [
      'Flaring wrists outward or curling with torso swing.',
      'Letting elbows drift far forward so tension drops at the top.'
    ],
    anim: 'curl-hammer-cable'
  },
  'barbell-wrist-curl': {
    id: 'barbell-wrist-curl',
    name: 'Seated Barbell Wrist Curl',
    equipment: 'Flat Bench + Straight Barbell',
    category: 'Pull',
    activations: { 'forearms': 90, 'forearm-extensors': 35 },
    hypertrophyScore: 91,
    prescription: { sets: '3–4', reps: '12–20', tempo: '2-1-1-1', rest: '60s' },
    biomechanics: 'Bracing forearms across a bench isolates pure wrist flexion across the flexor carpi radialis and ulnaris with high-rep metabolic stress and easy micro-loading.',
    cues: [
      'Kneel beside a flat bench and rest your supinated forearms fully on the pad with wrists just past the edge.',
      'Allow the barbell to roll slightly down into your fingertips for a full wrist-extension stretch.',
      'Curl fingers back in and flex wrists sharply upward, squeezing for 1 second.'
    ],
    mistakes: [
      'Lifting your forearms off the bench to pull with the biceps.',
      'Using excessive weight that forces partial jerky reps.'
    ],
    anim: 'wrist-curl-flexor'
  },
  'db-hammer-curl': {
    id: 'db-hammer-curl',
    name: 'Cross-Body Dumbbell Hammer Curl',
    equipment: 'Dumbbells',
    category: 'Pull',
    activations: { 'forearms': 86, 'biceps-long': 78, 'biceps-short': 64, 'forearm-extensors': 58 },
    hypertrophyScore: 89,
    prescription: { sets: '3', reps: '10–14 / arm', tempo: '2-1-1-1', rest: '75s' },
    biomechanics: 'Curling neutrally slightly across the torso maximizes brachioradialis and long-head alignment while maintaining heavy free-weight grip demands.',
    cues: [
      'Hold dumbbells with neutral palms facing your thighs and stand tall.',
      'Curl one dumbbell smoothly across toward the opposite pectoral without swinging the elbow.',
      'Control the full lowering cleanly before alternating.'
    ],
    mistakes: [
      'Rotating the wrist into supination halfway up.',
      'Leaning sideways to heave heavier dumbbells.'
    ],
    anim: 'curl-hammer-db'
  },
  'reverse-ez-curl': {
    id: 'reverse-ez-curl',
    name: 'Pronated Reverse EZ-Bar Curl',
    equipment: 'EZ-Curl Barbell',
    category: 'Pull',
    activations: { 'forearm-extensors': 91, 'forearms': 82, 'biceps-long': 56 },
    hypertrophyScore: 93,
    prescription: { sets: '3–4', reps: '10–15', tempo: '2-1-1-1', rest: '75s' },
    biomechanics: 'Full forearm pronation puts the biceps at a mechanical disadvantage, forcing the brachioradialis and dorsal wrist extensors to carry the overwhelming share of elbow flexion.',
    cues: [
      'Grip the EZ-bar overhand (palms down) with thumbs wrapped securely over the bar.',
      'Keep wrists straight and slightly extended—never letting knuckles droop downward.',
      'Curl smoothly up past 90° and lower under strict control.'
    ],
    mistakes: [
      'Letting the wrists collapse into flexion, unloading the dorsal extensors.',
      'Flaring elbows out wide like a chicken wing.'
    ],
    anim: 'curl-reverse-ez'
  },
  'reverse-wrist-curl': {
    id: 'reverse-wrist-curl',
    name: 'Seated Dumbbell Reverse Wrist Curl',
    equipment: 'Flat Bench + Light Dumbbells',
    category: 'Pull',
    activations: { 'forearm-extensors': 89, 'forearms': 38 },
    hypertrophyScore: 90,
    prescription: { sets: '3', reps: '15–20', tempo: '2-1-1-1', rest: '60s' },
    biomechanics: 'Directly isolates the extensor carpi radialis and digitorum through full loaded wrist extension, balancing flexor strength and building dorsal forearm thickness.',
    cues: [
      'Rest pronated forearms flat on a bench with hands hanging past the edge, palms facing the floor.',
      'Lower knuckles all the way down into a gentle stretch.',
      'Extend your wrists upward cleanly toward the ceiling and hold peak squeeze for 1 second.'
    ],
    mistakes: [
      'Using dumbbells too heavy to reach full top wrist extension.',
      'Bouncing elbows off the bench.'
    ],
    anim: 'wrist-curl-extensor'
  },
  'cable-reverse-curl': {
    id: 'cable-reverse-curl',
    name: 'Straight-Bar Cable Reverse Curl',
    equipment: 'Low Cable + Straight Revolving Bar',
    category: 'Pull',
    activations: { 'forearm-extensors': 85, 'forearms': 80, 'biceps-long': 52 },
    hypertrophyScore: 90,
    prescription: { sets: '3', reps: '12–16', tempo: '2-1-1-1', rest: '60s' },
    biomechanics: 'Constant cable angle keeps tension steady on dorsal extensors and brachioradialis throughout the top half of the curl where free weights lose gravitational torque.',
    cues: [
      'Take an overhand shoulder-width grip on a low revolving straight bar.',
      'Pin elbows softly to your sides and keep wrists firm and flat.',
      'Curl smoothly toward your chest and resist the eccentric all the way down.'
    ],
    mistakes: [
      'Bending backward to finish the rep.',
      'Dropping wrists downward at the top.'
    ],
    anim: 'curl-reverse-cable'
  }
};
