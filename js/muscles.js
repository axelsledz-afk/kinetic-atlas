/**
 * KINETIC ATLAS — High-Detail Anatomical Sub-Muscle Registry (31 Sub-Muscles)
 */

export const MUSCLES = {
  // ===== SHOULDERS & TRAPS =====
  'upper-traps': {
    id: 'upper-traps',
    name: 'Upper Traps',
    latin: 'Upper Trapezius',
    region: 'Upper Pull',
    views: ['front', 'back'],
    summary: 'Elevates and upwardly rotates the scapula; responds strongly to heavy vertical loading and slight forward-lean shrug lines of pull.',
    topExercises: ['barbell-shrug', 'dumbbell-shrug', 'cable-upright-row']
  },
  'mid-traps': {
    id: 'mid-traps',
    name: 'Mid Traps & Rhomboids',
    latin: 'Middle Trapezius / Rhomboideus',
    region: 'Upper Pull',
    views: ['back'],
    summary: 'Retracts the shoulder blades horizontally; peaks during chest-supported wide-grip rowing and high-elbow pulls with full scapular protraction and squeeze.',
    topExercises: ['chest-supported-row', 'cable-face-pull', 'seated-cable-row-wide']
  },
  'lower-traps': {
    id: 'lower-traps',
    name: 'Lower Traps',
    latin: 'Lower Trapezius',
    region: 'Upper Pull',
    views: ['back'],
    summary: 'Depresses and upwardly rotates the scapula; maximally recruited when raising arms in a ~120° Y-angle or pulling down-and-back.',
    topExercises: ['incline-y-raise', 'cable-face-pull', 'high-cable-row']
  },
  'front-delts': {
    id: 'front-delts',
    name: 'Front Delts',
    latin: 'Anterior Deltoid',
    region: 'Upper Push',
    views: ['front'],
    summary: 'Flexes the shoulder overhead and assists in horizontal pressing; peaks in vertical overhead presses and constant-tension cable front raises.',
    topExercises: ['seated-db-ohp', 'standing-barbell-ohp', 'cable-front-raise']
  },
  'side-delts': {
    id: 'side-delts',
    name: 'Side Delts',
    latin: 'Lateral Deltoid',
    region: 'Upper Push',
    views: ['front', 'back'],
    summary: 'Abducts the arm in the scapular plane to build shoulder width; behind-the-back cable raises load the lengthened stretch far better than standing dumbbells alone.',
    topExercises: ['cable-lateral-raise', 'db-lateral-raise', 'machine-lateral-raise']
  },
  'rear-delts': {
    id: 'rear-delts',
    name: 'Rear Delts',
    latin: 'Posterior Deltoid',
    region: 'Upper Pull',
    views: ['back'],
    summary: 'Horizontally abducts and externally rotates the humerus; achieves maximum EMG when elbow sweeps out at 45–90° without excessive scapular pinching.',
    topExercises: ['reverse-pec-deck', 'cable-rear-delt-fly', 'cable-face-pull']
  },

  // ===== CHEST =====
  'upper-chest': {
    id: 'upper-chest',
    name: 'Upper Chest',
    latin: 'Clavicular Pectoralis Major',
    region: 'Upper Push',
    views: ['front'],
    summary: 'Drives shoulder flexion and upward horizontal adduction; 30° incline pressing and low-to-high cable flies align directly with clavicular fiber orientation.',
    topExercises: ['incline-db-press', 'incline-barbell-press', 'low-to-high-cable-fly']
  },
  'mid-lower-chest': {
    id: 'mid-lower-chest',
    name: 'Mid & Lower Chest',
    latin: 'Sternal & Costal Pectoralis Major',
    region: 'Upper Push',
    views: ['front'],
    summary: 'Horizontally adducts and depresses the humerus across the torso; thrives on deep stretched flat pressing, seated cables, and forward-lean weighted dips.',
    topExercises: ['flat-db-bench-press', 'seated-cable-fly', 'weighted-chest-dip']
  },

  // ===== BACK =====
  'lats': {
    id: 'lats',
    name: 'Lats',
    latin: 'Latissimus Dorsi',
    region: 'Upper Pull',
    views: ['back'],
    summary: 'Adducts and extends the humerus close to the torso; neutral-grip pulldowns and single-arm iliac pulls align pull angles directly along the lat fibers.',
    topExercises: ['neutral-lat-pulldown', 'single-arm-cable-pulldown', 'straight-arm-pulldown']
  },
  'lower-back': {
    id: 'lower-back',
    name: 'Lower Back',
    latin: 'Erector Spinae',
    region: 'Posterior Chain',
    views: ['back'],
    summary: 'Extends and stabilizes the lumbar and thoracic spine under load; 45° weighted extensions and hip hinges build dense spinal endurance and strength.',
    topExercises: ['back-extension-45', 'barbell-rdl', 'barbell-good-morning']
  },

  // ===== ARMS =====
  'biceps-long': {
    id: 'biceps-long',
    name: 'Biceps (Long Head)',
    latin: 'Biceps Brachii — Caput Longum',
    region: 'Arms',
    views: ['front'],
    summary: 'Forms the outer biceps peak and crosses the shoulder joint; extending the upper arm behind the torso places maximum stretch-mediated tension on the long head.',
    topExercises: ['incline-db-curl', 'bayesian-cable-curl', 'ez-bar-curl']
  },
  'biceps-short': {
    id: 'biceps-short',
    name: 'Biceps (Short Head)',
    latin: 'Biceps Brachii — Caput Breve',
    region: 'Arms',
    views: ['front'],
    summary: 'Builds inner biceps thickness and supination torque; positioning elbows in front of the torso removes shoulder swing and biases short-head leverage.',
    topExercises: ['preacher-curl', 'concentration-curl', 'spider-curl']
  },
  'triceps-long': {
    id: 'triceps-long',
    name: 'Triceps (Long Head)',
    latin: 'Triceps Brachii — Caput Longum',
    region: 'Arms',
    views: ['back'],
    summary: 'Largest triceps head crossing the shoulder joint; elevating the arm overhead stretches the long head deeply, yielding up to ~40% greater growth in studies.',
    topExercises: ['overhead-cable-ext', 'incline-skull-crusher', 'seated-db-overhead-ext']
  },
  'triceps-lateral': {
    id: 'triceps-lateral',
    name: 'Triceps (Lateral Head)',
    latin: 'Triceps Brachii — Caput Laterale',
    region: 'Arms',
    views: ['back'],
    summary: 'Creates the outer horseshoe sweep; dominates heavy elbow extension when arms remain at the sides in pushdowns, dips, and close-grip pressing.',
    topExercises: ['cable-triceps-pushdown', 'close-grip-bench', 'weighted-triceps-dip']
  },
  'forearms': {
    id: 'forearms',
    name: 'Forearm Flexors',
    latin: 'Brachioradialis & Wrist Flexors',
    region: 'Arms',
    views: ['front'],
    summary: 'Drives grip strength, wrist flexion, and neutral-grip elbow flexion; hammer curls target the thick brachioradialis while wrist curls isolate inner flexors.',
    topExercises: ['cable-hammer-curl', 'barbell-wrist-curl', 'db-hammer-curl']
  },
  'forearm-extensors': {
    id: 'forearm-extensors',
    name: 'Forearm Extensors',
    latin: 'Extensor Carpi & Brachioradialis',
    region: 'Arms',
    views: ['back'],
    summary: 'Stabilizes the wrist under pronated loads and thickens the outer dorsal forearm; reverse curls and pronated wrist extensions deliver peak EMG.',
    topExercises: ['reverse-ez-curl', 'reverse-wrist-curl', 'cable-reverse-curl']
  },

  // ===== CORE =====
  'upper-abs': {
    id: 'upper-abs',
    name: 'Upper Abs',
    latin: 'Upper Rectus Abdominis',
    region: 'Core',
    views: ['front'],
    summary: 'Flexes the thoracic spine toward the pelvis; heavy progressive spinal flexion via kneeling cable crunches yields far higher overload than bodyweight crunches.',
    topExercises: ['kneeling-cable-crunch', 'weighted-decline-crunch', 'ab-wheel-rollout']
  },
  'lower-abs': {
    id: 'lower-abs',
    name: 'Lower Abs',
    latin: 'Lower Rectus Abdominis',
    region: 'Core',
    views: ['front'],
    summary: 'Drives posterior pelvic tilt (curling the tailbone upward); true activation peaks only when the pelvis curls off the pad, not just from hip-hinged leg swings.',
    topExercises: ['hanging-leg-raise', 'incline-reverse-crunch', 'cable-reverse-crunch']
  },
  'obliques': {
    id: 'obliques',
    name: 'Obliques',
    latin: 'External & Internal Obliques',
    region: 'Core',
    views: ['front'],
    summary: 'Generates trunk rotation, anti-rotation stability, and lateral flexion; constant-tension diagonal cable chops and Pallof presses maximize fiber recruitment.',
    topExercises: ['cable-woodchopper', 'cable-pallof-press', 'hanging-oblique-raise']
  },
  'hip-flexors': {
    id: 'hip-flexors',
    name: 'Hip Flexors',
    latin: 'Iliopsoas & Tensor Fasciae Latae',
    region: 'Core',
    views: ['front'],
    summary: 'Drives explosive knee drive and stabilizes pelvic alignment during sprinting and heavy squatting; direct cable hip flexion builds resilient end-range strength.',
    topExercises: ['cable-knee-drive', 'hanging-leg-raise', 'seated-hip-flexor-lift']
  },

  // ===== GLUTES & LEGS =====
  'glute-max': {
    id: 'glute-max',
    name: 'Glute Max',
    latin: 'Gluteus Maximus',
    region: 'Lower Body',
    views: ['back'],
    summary: 'Primary hip extensor and powerhouse of lower-body force; hip thrusts maximize peak shortened EMG while deep split squats deliver intense stretched-position tension.',
    topExercises: ['barbell-hip-thrust', 'bulgarian-split-squat', 'cable-glute-kickback']
  },
  'glute-med': {
    id: 'glute-med',
    name: 'Glute Medius',
    latin: 'Gluteus Medius & Minimus',
    region: 'Lower Body',
    views: ['back'],
    summary: 'Abducts the hip and stabilizes the pelvis on single-leg stance; standing cable abduction and seated abduction machines isolate the upper-outer shelf.',
    topExercises: ['cable-hip-abduction', 'machine-hip-abduction', 'bulgarian-split-squat']
  },
  'quads-outer': {
    id: 'quads-outer',
    name: 'Outer Quads',
    latin: 'Vastus Lateralis',
    region: 'Lower Body',
    views: ['front'],
    summary: 'Largest quad head forming the outer thigh sweep; braced deep knee flexion in hack squats, high-bar squats, and low-foot leg presses drives huge mechanical tension.',
    topExercises: ['hack-squat', 'high-bar-back-squat', 'leg-press']
  },
  'quads-center': {
    id: 'quads-center',
    name: 'Central Quads',
    latin: 'Rectus Femoris',
    region: 'Lower Body',
    views: ['front'],
    summary: 'Biarticular muscle crossing both hip and knee; squats under-stimulate it due to simultaneous hip flexion, making seated leg extensions and reverse Nordics essential.',
    topExercises: ['leg-extension', 'sissy-squat-machine', 'bulgarian-split-squat']
  },
  'quads-inner': {
    id: 'quads-inner',
    name: 'Inner Quads (VMO)',
    latin: 'Vastus Medialis Oblique',
    region: 'Lower Body',
    views: ['front'],
    summary: 'Teardrop muscle stabilizing the patella during deep and terminal knee extension; heel-elevated full-depth squats and controlled leg extensions maximize VMO recruitment.',
    topExercises: ['hack-squat', 'leg-extension', 'barbell-front-squat']
  },
  'adductors': {
    id: 'adductors',
    name: 'Adductors',
    latin: 'Adductor Magnus & Longus',
    region: 'Lower Body',
    views: ['front'],
    summary: 'Draws the thigh inward and strongly assists hip extension out of the bottom of a squat; seated adduction machines provide unmatched stability and progressive overload.',
    topExercises: ['machine-hip-adduction', 'cable-hip-adduction', 'sumo-db-squat']
  },
  'hamstrings-outer': {
    id: 'hamstrings-outer',
    name: 'Outer Hamstrings',
    latin: 'Biceps Femoris',
    region: 'Lower Body',
    views: ['back'],
    summary: 'Extends the hip and flexes the knee; pairing seated leg curls (deep hip-flexed stretch) with Romanian deadlifts covers both knee- and hip-dominant recruitment.',
    topExercises: ['seated-leg-curl', 'barbell-rdl', 'lying-leg-curl']
  },
  'hamstrings-inner': {
    id: 'hamstrings-inner',
    name: 'Inner Hamstrings',
    latin: 'Semitendinosus & Semimembranosus',
    region: 'Lower Body',
    views: ['back'],
    summary: 'Medial hamstrings driving knee flexion and internal tibial rotation; seated leg curls induce superior stretch hypertrophy compared to lying curls alone.',
    topExercises: ['seated-leg-curl', 'lying-leg-curl', 'barbell-rdl']
  },
  'calves-gastroc': {
    id: 'calves-gastroc',
    name: 'Upper Calves',
    latin: 'Gastrocnemius',
    region: 'Lower Body',
    views: ['back', 'front'],
    summary: 'Biarticular twin-head calf crossing the knee; straight-knee plantarflexion with a paused bottom stretch yields dramatically higher growth than bent-knee calf work.',
    topExercises: ['standing-calf-raise', 'leg-press-calf-raise', 'smith-calf-raise']
  },
  'calves-soleus': {
    id: 'calves-soleus',
    name: 'Lower Calves',
    latin: 'Soleus',
    region: 'Lower Body',
    views: ['back'],
    summary: 'Deep slow-twitch-rich plantarflexor beneath the gastrocnemius; flexing the knee to 90° puts the gastroc on slack so the soleus carries maximum load.',
    topExercises: ['seated-calf-raise', 'bent-knee-calf-raise', 'standing-calf-raise']
  },
  'tibialis': {
    id: 'tibialis',
    name: 'Shins (Tibialis)',
    latin: 'Tibialis Anterior',
    region: 'Lower Body',
    views: ['front'],
    summary: 'Dorsiflexes the ankle and decelerates foot strike to protect knees and shins; weighted tib bar raises and low-cable dorsiflexion directly load the anterior shin.',
    topExercises: ['tib-bar-raise', 'cable-dorsiflexion', 'standing-tib-raise']
  }
};

export const MUSCLE_LIST = Object.values(MUSCLES);
export const MUSCLE_IDS = Object.keys(MUSCLES);
