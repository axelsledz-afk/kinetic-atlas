/**
 * Biomechanical exercise progressions & regressions across all 5 modalities.
 *
 * Each step represents a genuine progression in leverage, base of support,
 * stability demand, impact / velocity, or external load.
 * Exports progressionOf(id) -> { easier: string|null, harder: string|null }.
 */

/** Ordered linear chains: easiest -> hardest. */
const CHAINS = [
  // --- Horizontal Push ---
  ['knee-push-up', 'incline-push-up', 'push-up', 'deficit-push-up', 'decline-push-up', 'weighted-push-up', 'plyo-clap-pushup'],
  ['machine-chest-press', 'smith-bench-press', 'barbell-bench-press', 'flat-db-bench-press', 'stab-single-arm-db-bench'],
  ['machine-incline-press', 'smith-incline-press', 'incline-barbell-press', 'incline-db-press'],
  ['machine-decline-press', 'decline-bench-press', 'decline-db-press'],
  ['bench-dip', 'dip-machine', 'assisted-dip', 'weighted-chest-dip', 'plyo-plyo-dip-pop'],
  ['pec-deck', 'seated-cable-fly', 'cable-crossover', 'db-fly', 'incline-db-fly'],
  ['push-up-plus', 'stab-pushup-plus-control', 'iso-serratus-protract-hold', 'plyo-serratus-wall-rebound'],

  // --- Vertical Push, Shoulders & Rotator Cuff ---
  ['machine-shoulder-press', 'smith-shoulder-press', 'seated-db-ohp', 'standing-db-press', 'standing-barbell-ohp', 'push-press', 'plyo-push-press-speed'],
  ['pike-push-up', 'handstand-push-up'],
  ['landmine-press', 'stab-half-kneeling-landmine', 'kettlebell-press', 'stab-bottoms-up-kb-press'],
  ['machine-lateral-raise', 'seated-lateral-raise', 'db-lateral-raise', 'cable-lateral-raise', 'leaning-lateral-raise', 'iso-lateral-raise-hold'],
  ['plate-front-raise', 'db-front-raise', 'cable-front-raise'],
  ['band-pull-apart', 'reverse-pec-deck', 'incline-reverse-fly', 'bent-over-reverse-fly', 'cable-rear-delt-fly', 'plyo-band-pull-snap'],
  ['cable-external-rotation', 'side-lying-external-rotation', 'cable-external-rotation-90', 'stab-cuff-90-90-control', 'plyo-cuff-ball-drop'],
  ['stab-scap-wall-slide', 'incline-y-raise', 'stab-prone-ytw-control', 'iso-prone-y-hold', 'plyo-prone-y-snap'],

  // --- Vertical Pull, Horizontal Pull & Traps ---
  ['assisted-pull-up', 'inverted-row', 'chin-up', 'pull-up', 'weighted-pull-up', 'plyo-explosive-pullup'],
  ['wide-lat-pulldown', 'neutral-lat-pulldown', 'single-arm-cable-pulldown', 'stab-half-kneeling-pulldown'],
  ['dead-hang', 'scapular-pull-up', 'stab-scapular-pullup', 'iso-flexed-arm-hang'],
  ['machine-row', 'chest-supported-row', 'seated-cable-row', 'db-row', 't-bar-row', 'barbell-row', 'pendlay-row'],
  ['wide-incline-db-row', 'seated-cable-row-wide', 'high-cable-row', 'seal-row', 'iso-mid-trap-row-hold'],
  ['single-arm-cable-row', 'stab-staggered-single-row', 'meadows-row', 'renegade-row', 'stab-renegade-row'],
  ['straight-arm-pulldown', 'iso-lat-pulldown-hold', 'db-pullover', 'plyo-medball-slam'],
  ['cable-shrug', 'dumbbell-shrug', 'barbell-shrug', 'trap-bar-shrug', 'iso-imtp-shrug-hold'],
  ['farmers-walk', 'suitcase-carry', 'stab-suitcase-carry', 'overhead-carry', 'stab-waiters-walk'],

  // --- Biceps, Triceps & Forearms ---
  ['machine-preacher-curl', 'preacher-curl', 'ez-bar-curl', 'barbell-curl', 'incline-db-curl', 'bayesian-cable-curl'],
  ['concentration-curl', 'seated-db-curl', 'db-curl', 'stab-single-leg-curl-control', 'iso-biceps-90-hold'],
  ['cable-hammer-curl', 'db-hammer-curl', 'incline-hammer-curl', 'reverse-ez-curl', 'reverse-barbell-curl', 'iso-hammer-90-hold'],
  ['machine-triceps-ext', 'cable-triceps-pushdown', 'rope-pushdown', 'cross-cable-extension', 'close-grip-bench'],
  ['overhead-cable-ext', 'seated-db-overhead-ext', 'ez-overhead-extension', 'skull-crusher', 'incline-skull-crusher', 'bodyweight-skull-crusher'],
  ['db-wrist-curl', 'barbell-wrist-curl', 'behind-back-wrist-curl', 'iso-dead-hang-grip'],
  ['reverse-wrist-curl', 'barbell-reverse-wrist-curl', 'wrist-roller', 'iso-reverse-wrist-hold', 'plyo-wrist-ball-catch'],

  // --- Quads, Squats & Single-Leg ---
  ['bodyweight-squat', 'goblet-squat', 'high-bar-back-squat', 'bulgarian-split-squat', 'pistol-squat'],
  ['seated-leg-press', 'leg-press', 'hack-squat', 'pendulum-squat'],
  ['leg-extension', 'single-leg-extension', 'sissy-squat-machine', 'stab-reverse-nordic-control', 'reverse-nordic'],
  ['bodyweight-lunge', 'reverse-lunge', 'db-lunge', 'walking-lunge', 'deficit-split-squat', 'stab-bulgarian-tempo', 'plyo-split-squat-jump'],
  ['sumo-db-squat', 'lateral-lunge', 'cossack-squat', 'stab-cossack-control', 'plyo-skater-bound'],
  ['wall-sit', 'iso-spanish-squat', 'iso-leg-ext-60-hold', 'iso-split-squat-hold'],

  // --- Glutes, Hamstrings, Hinges & Hips ---
  ['glute-bridge', 'single-leg-glute-bridge', 'stab-single-leg-bridge-march', 'barbell-hip-thrust'],
  ['standing-cable-leg-curl', 'lying-leg-curl', 'seated-leg-curl', 'slider-leg-curl', 'nordic-curl'],
  ['cable-pull-through', 'kettlebell-deadlift', 'db-rdl', 'barbell-rdl', 'stiff-leg-deadlift', 'barbell-good-morning'],
  ['trap-bar-deadlift', 'conventional-deadlift', 'deficit-deadlift', 'snatch-grip-deadlift'],
  ['b-stance-rdl', 'single-leg-rdl', 'stab-single-leg-rdl'],
  ['superman', 'bird-dog', 'stab-bird-dog', 'back-extension-machine', 'back-extension-45', 'iso-sorensen-back-hold', 'plyo-back-ext-throw'],
  ['clamshell', 'side-lying-hip-abduction', 'banded-side-walk', 'stab-banded-monster-walk', 'cable-hip-abduction', 'machine-hip-abduction'],
  ['side-lying-adduction', 'cable-hip-adduction', 'machine-hip-adduction', 'copenhagen-plank', 'stab-copenhagen-march', 'iso-copenhagen-hold'],
  ['seated-hip-flexor-lift', 'cable-knee-drive', 'stab-kneeling-hip-flexor-march', 'l-sit', 'iso-lsit-hold'],

  // --- Calves & Shins ---
  ['bodyweight-calf-raise', 'single-leg-calf-raise', 'stab-single-calf-balance', 'standing-calf-raise', 'donkey-calf-raise', 'iso-achilles-standing-hold'],
  ['seated-db-calf-raise', 'stab-seated-soleus-balance', 'seated-calf-raise', 'bent-knee-calf-raise', 'iso-soleus-seated-hold'],
  ['seated-shin-raise', 'standing-tib-raise', 'stab-tibialis-balance-rock', 'kettlebell-shin-raise', 'tib-bar-raise', 'iso-tibialis-dorsiflex-hold'],

  // --- Core & Neck ---
  ['plank', 'stab-plank-shoulder-tap', 'ab-wheel-rollout', 'dragon-flag'],
  ['crunch', 'table-top-crunch', 'sit-up', 'decline-sit-up', 'weighted-decline-crunch', 'kneeling-cable-crunch'],
  ['dead-bug', 'stab-dead-bug', 'reverse-crunch', 'lying-leg-raise', 'incline-reverse-crunch', 'captains-chair-raise', 'hanging-knee-raise', 'hanging-leg-raise', 'toes-to-bar'],
  ['hollow-hold', 'iso-hollow-body-hold', 'v-up', 'plyo-explosive-vup'],
  ['side-plank', 'side-plank-dips', 'side-plank-leg-raise', 'stab-side-plank-star'],
  ['cable-pallof-press', 'stab-pallof-press', 'iso-pallof-static-hold', 'cable-rotation', 'cable-woodchopper', 'plyo-rotational-medball-throw'],
  ['heel-taps', 'side-bend', 'cable-side-bend', 'side-bend-45'],
  ['stab-neck-chin-tuck', 'stab-band-neck-control', 'neck-curl', 'neck-extension', 'neck-harness', 'iso-neck-extension-hold'],

  // --- Lower-Body Plyometrics ---
  ['plyo-box-jump', 'plyo-countermovement-jump', 'plyo-tuck-jump', 'plyo-depth-jump'],
  ['plyo-broad-jump', 'plyo-sprint-bound'],
  ['plyo-pogo-hop', 'plyo-shin-snap-hop', 'plyo-single-leg-hop'],

  // --- Mobility Progressions ---
  ['mob-90-90-hip-switches', 'mob-90-90-trail-lift', 'mob-active-pigeon-liftoff'],
  ['mob-segmental-cat-camel', 'mob-thoracic-open-book', 'mob-thread-the-needle', 'mob-prone-scorpion-opener'],
  ['mob-scapular-cars', 'mob-shoulder-cars', 'mob-overhead-wall-slide', 'mob-sleeper-ir-pails'],
  ['mob-wall-pec-opener', 'mob-active-chest-opener', 'mob-bench-lat-opener'],
  ['mob-deep-squat-pry', 'mob-deep-squat-sky-reach', 'mob-cossack-shift'],
  ['mob-supine-active-leg-lower', 'mob-straddle-good-morning', 'mob-loaded-pancake', 'mob-jefferson-curl'],
  ['mob-gastroc-active-pulse', 'mob-soleus-wall-drive', 'mob-ankle-pails-rails'],
  ['mob-frog-adductor-rocks', 'mob-worlds-greatest-stretch', 'mob-active-couch-stretch', 'mob-reverse-nordic-reach'],
  ['mob-biceps-extension-opener', 'mob-overhead-triceps-opener'],
  ['mob-wrist-flexor-rocks', 'mob-wrist-extensor-rocks'],
  ['mob-cervical-chin-glide', 'mob-neck-cars'],
  ['mob-lateral-side-bend-reach', 'mob-controlled-cobra', 'mob-crab-thoracic-reach'],
];

/** Biomechanical branches that step cleanly onto or off the main chains. */
const EXTRA = {
  // Push & Chest variants
  'wide-push-up': { easier: 'incline-push-up', harder: 'deficit-push-up' },
  'diamond-push-up': { easier: 'push-up', harder: 'weighted-triceps-dip' },
  'plyo-incline-pushup': { easier: 'push-up', harder: 'plyo-clap-pushup' },
  'plyo-medball-chest-pass': { easier: 'standing-cable-press', harder: 'plyo-clap-pushup' },
  'db-floor-press': { easier: 'machine-chest-press', harder: 'flat-db-bench-press' },
  'neutral-db-press': { easier: 'db-floor-press', harder: 'flat-db-bench-press' },
  'wide-grip-bench': { easier: 'machine-chest-press', harder: 'flat-db-bench-press' },
  'reverse-grip-bench': { easier: 'smith-incline-press', harder: 'incline-barbell-press' },
  'standing-cable-press': { easier: 'machine-chest-press', harder: 'stab-single-arm-db-bench' },
  'single-arm-cable-fly': { easier: 'seated-cable-fly', harder: 'cable-crossover' },
  'low-to-high-cable-fly': { easier: 'pec-deck', harder: 'incline-db-fly' },
  'iso-pushup-bottom-hold': { easier: 'push-up', harder: 'deficit-push-up' },
  'iso-incline-press-hold': { easier: 'incline-db-press', harder: null },
  'iso-pec-fly-stretch-hold': { easier: 'seated-cable-fly', harder: 'db-fly' },
  'weighted-triceps-dip': { easier: 'assisted-dip', harder: 'plyo-plyo-dip-pop' },
  'iso-dip-mid-hold': { easier: 'assisted-dip', harder: 'weighted-triceps-dip' },

  // Shoulder & Cuff variants
  'seated-barbell-ohp': { easier: 'smith-shoulder-press', harder: 'standing-barbell-ohp' },
  'arnold-press': { easier: 'seated-db-ohp', harder: 'standing-db-press' },
  'iso-ohp-mid-hold': { easier: 'seated-db-ohp', harder: 'standing-barbell-ohp' },
  'plyo-medball-overhead-throw': { easier: 'thruster', harder: 'plyo-push-press-speed' },
  'behind-back-lateral-raise': { easier: 'db-lateral-raise', harder: 'leaning-lateral-raise' },
  'stab-leaning-side-raise-control': { easier: 'cable-lateral-raise', harder: 'iso-lateral-raise-hold' },
  'plyo-lateral-speed-swing': { easier: 'cable-lateral-raise', harder: null },
  'cable-upright-row': { easier: 'db-lateral-raise', harder: 'barbell-upright-row' },
  'barbell-upright-row': { easier: 'cable-upright-row', harder: 'plyo-high-pull-shrug' },
  'seated-external-rotation': { easier: 'cable-external-rotation', harder: 'cable-external-rotation-90' },
  'iso-cuff-er-hold': { easier: 'cable-external-rotation', harder: 'stab-cuff-90-90-control' },
  'cable-internal-rotation': { easier: null, harder: 'iso-cuff-ir-hold' },
  'iso-cuff-ir-hold': { easier: 'cable-internal-rotation', harder: null },
  'cable-face-pull': { easier: 'band-pull-apart', harder: 'cable-rear-delt-fly' },
  'iso-reverse-fly-hold': { easier: 'reverse-pec-deck', harder: 'cable-rear-delt-fly' },

  // Pull & Back variants
  'neutral-pull-up': { easier: 'assisted-pull-up', harder: 'pull-up' },
  'wide-pull-up': { easier: 'pull-up', harder: 'weighted-pull-up' },
  'reverse-grip-pulldown': { easier: 'wide-lat-pulldown', harder: 'chin-up' },
  'mag-pulldown': { easier: 'wide-lat-pulldown', harder: 'neutral-pull-up' },
  'kneeling-single-arm-pulldown': { easier: 'single-arm-cable-pulldown', harder: 'stab-half-kneeling-pulldown' },
  'suspension-row': { easier: 'machine-row', harder: 'inverted-row' },
  'machine-high-row': { easier: 'machine-row', harder: 'chest-supported-row' },
  'chest-supported-t-bar': { easier: 'chest-supported-row', harder: 't-bar-row' },
  'incline-db-row': { easier: 'machine-row', harder: 'db-bent-over-row' },
  'db-bent-over-row': { easier: 'incline-db-row', harder: 'barbell-row' },
  'smith-row': { easier: 'chest-supported-row', harder: 'barbell-row' },
  'underhand-row': { easier: 'seated-cable-row', harder: 'barbell-row' },
  'underhand-cable-row': { easier: 'machine-row', harder: 'underhand-row' },
  'plyo-speed-cable-row': { easier: 'seated-cable-row', harder: 'plyo-explosive-pullup' },
  'smith-shrug': { easier: 'cable-shrug', harder: 'barbell-shrug' },
  'plyo-high-pull-shrug': { easier: 'barbell-shrug', harder: null },

  // Arm & Forearm variants
  'cable-curl': { easier: 'machine-preacher-curl', harder: 'barbell-curl' },
  'high-cable-curl': { easier: 'cable-curl', harder: 'bayesian-cable-curl' },
  'db-preacher-curl': { easier: 'machine-preacher-curl', harder: 'preacher-curl' },
  'spider-curl': { easier: 'preacher-curl', harder: 'incline-db-curl' },
  'drag-curl': { easier: 'ez-bar-curl', harder: 'incline-db-curl' },
  'iso-preacher-short-hold': { easier: 'preacher-curl', harder: 'stab-supinated-preacher-control' },
  'stab-supinated-preacher-control': { easier: 'db-preacher-curl', harder: 'incline-db-curl' },
  'plyo-biceps-speed-curl': { easier: 'cable-curl', harder: null },
  'cross-body-hammer-curl': { easier: 'db-hammer-curl', harder: 'stab-hammer-balance-curl' },
  'hammer-preacher-curl': { easier: 'cable-hammer-curl', harder: 'incline-hammer-curl' },
  'cable-reverse-curl': { easier: 'cable-hammer-curl', harder: 'reverse-ez-curl' },
  'stab-hammer-balance-curl': { easier: 'cross-body-hammer-curl', harder: 'iso-hammer-90-hold' },
  'plyo-hammer-cable-snap': { easier: 'cable-hammer-curl', harder: null },
  'single-arm-pushdown': { easier: 'cable-triceps-pushdown', harder: 'cross-cable-extension' },
  'reverse-grip-pushdown': { easier: 'cable-triceps-pushdown', harder: 'rope-pushdown' },
  'triceps-kickback': { easier: 'machine-triceps-ext', harder: 'cable-triceps-kickback' },
  'cable-triceps-kickback': { easier: 'triceps-kickback', harder: 'rope-pushdown' },
  'single-arm-overhead-extension': { easier: 'overhead-cable-ext', harder: 'stab-triceps-split-overhead' },
  'stab-triceps-split-overhead': { easier: 'overhead-cable-ext', harder: 'iso-overhead-triceps-hold' },
  'iso-overhead-triceps-hold': { easier: 'stab-triceps-split-overhead', harder: null },
  'db-skull-crusher': { easier: 'seated-db-overhead-ext', harder: 'skull-crusher' },
  'plyo-triceps-overhead-snap': { easier: 'overhead-cable-ext', harder: null },
  'cable-wrist-curl': { easier: 'db-wrist-curl', harder: 'barbell-wrist-curl' },
  'stab-wrist-pronation-control': { easier: 'reverse-wrist-curl', harder: 'iso-reverse-wrist-hold' },

  // Squat, Lunge & Quad variants
  'db-squat': { easier: 'bodyweight-squat', harder: 'goblet-squat' },
  'landmine-squat': { easier: 'goblet-squat', harder: 'barbell-front-squat' },
  'heel-elevated-squat': { easier: 'goblet-squat', harder: 'barbell-front-squat' },
  'smith-squat': { easier: 'goblet-squat', harder: 'high-bar-back-squat' },
  'box-squat': { easier: 'goblet-squat', harder: 'high-bar-back-squat' },
  'barbell-front-squat': { easier: 'goblet-squat', harder: 'zercher-squat' },
  'low-bar-squat': { easier: 'box-squat', harder: 'high-bar-back-squat' },
  'zercher-squat': { easier: 'barbell-front-squat', harder: null },
  'belt-squat': { easier: 'leg-press', harder: 'hack-squat' },
  'low-foot-leg-press': { easier: 'leg-press', harder: 'hack-squat' },
  'high-foot-leg-press': { easier: 'seated-leg-press', harder: 'leg-press' },
  'single-leg-press': { easier: 'leg-press', harder: 'bulgarian-split-squat' },
  'smith-split-squat': { easier: 'bodyweight-lunge', harder: 'db-lunge' },
  'barbell-reverse-lunge': { easier: 'reverse-lunge', harder: 'bulgarian-split-squat' },
  'curtsy-lunge': { easier: 'reverse-lunge', harder: 'bulgarian-split-squat' },
  'step-up': { easier: 'bodyweight-lunge', harder: 'bulgarian-split-squat' },
  'stab-star-reach': { easier: 'step-up', harder: 'pistol-squat' },
  'thruster': { easier: 'goblet-squat', harder: 'push-press' },
  'sled-push': { easier: 'walking-lunge', harder: 'plyo-sprint-bound' },

  // Glute, Hamstring & Hinge variants
  'frog-pump': { easier: null, harder: 'glute-bridge' },
  'barbell-glute-bridge': { easier: 'glute-bridge', harder: 'barbell-hip-thrust' },
  'hip-thrust-machine': { easier: 'glute-bridge', harder: 'barbell-hip-thrust' },
  'b-stance-hip-thrust': { easier: 'barbell-hip-thrust', harder: 'single-leg-hip-thrust' },
  'single-leg-hip-thrust': { easier: 'single-leg-glute-bridge', harder: 'iso-glute-bridge-hold' },
  'iso-glute-bridge-hold': { easier: 'single-leg-hip-thrust', harder: null },
  'donkey-kick': { easier: null, harder: 'cable-glute-kickback' },
  'cable-glute-kickback': { easier: 'donkey-kick', harder: 'glute-machine' },
  'glute-machine': { easier: 'cable-glute-kickback', harder: 'barbell-hip-thrust' },
  'fire-hydrant': { easier: 'clamshell', harder: 'side-lying-hip-abduction' },
  'iso-glute-med-wall-push': { easier: 'side-lying-hip-abduction', harder: 'side-plank-leg-raise' },
  'single-leg-seated-curl': { easier: 'seated-leg-curl', harder: 'slider-leg-curl' },
  'stab-slider-hamstring-control': { easier: 'slider-leg-curl', harder: 'glute-ham-raise' },
  'glute-ham-raise': { easier: 'slider-leg-curl', harder: 'nordic-curl' },
  'iso-hamstring-bridge-hold': { easier: 'single-leg-glute-bridge', harder: 'iso-nordic-catch-hold' },
  'iso-nordic-catch-hold': { easier: 'iso-hamstring-bridge-hold', harder: 'nordic-curl' },
  'smith-rdl': { easier: 'db-rdl', harder: 'barbell-rdl' },
  'rack-pull': { easier: 'trap-bar-deadlift', harder: 'conventional-deadlift' },
  'sumo-deadlift': { easier: 'trap-bar-deadlift', harder: 'conventional-deadlift' },
  'kettlebell-swing': { easier: 'cable-pull-through', harder: 'plyo-kb-swing-speed' },
  'plyo-kb-swing-speed': { easier: 'kettlebell-swing', harder: 'plyo-broad-jump' },
  'glute-back-extension': { easier: 'back-extension-machine', harder: 'back-extension-45' },
  'reverse-hyper': { easier: 'back-extension-45', harder: null },

  // Calf & Shin variants
  'smith-calf-raise': { easier: 'bodyweight-calf-raise', harder: 'standing-calf-raise' },
  'leg-press-calf-raise': { easier: 'bodyweight-calf-raise', harder: 'standing-calf-raise' },
  'cable-dorsiflexion': { easier: 'standing-tib-raise', harder: 'tib-bar-raise' },

  // Core & Neck variants
  'bear-plank': { easier: 'dead-bug', harder: 'stab-bear-hover-tap' },
  'stab-bear-hover-tap': { easier: 'bear-plank', harder: 'stab-plank-shoulder-tap' },
  'long-lever-plank': { easier: 'plank', harder: 'iso-rkc-plank' },
  'iso-rkc-plank': { easier: 'long-lever-plank', harder: 'ab-wheel-rollout' },
  'machine-crunch': { easier: 'crunch', harder: 'kneeling-cable-crunch' },
  'standing-cable-crunch': { easier: 'crunch', harder: 'kneeling-cable-crunch' },
  'cable-reverse-crunch': { easier: 'reverse-crunch', harder: 'incline-reverse-crunch' },
  'captains-chair-leg-raise': { easier: 'captains-chair-raise', harder: 'hanging-leg-raise' },
  'hanging-oblique-raise': { easier: 'hanging-knee-raise', harder: 'toes-to-bar' },
  'flutter-kicks': { easier: 'dead-bug', harder: 'lying-leg-raise' },
  'bicycle-crunch': { easier: 'crunch', harder: 'russian-twist' },
  'russian-twist': { easier: 'bicycle-crunch', harder: 'windshield-wipers' },
  'windshield-wipers': { easier: 'russian-twist', harder: 'hanging-oblique-raise' },
  'mountain-climber': { easier: 'plank', harder: 'plyo-mountain-sprint' },
  'plyo-mountain-sprint': { easier: 'mountain-climber', harder: null },
  'iso-side-plank-hold': { easier: 'side-plank', harder: 'side-plank-leg-raise' },
  'torso-rotation-machine': { easier: 'cable-pallof-press', harder: 'cable-rotation' },
  'low-high-woodchop': { easier: 'cable-rotation', harder: 'plyo-rotational-medball-throw' },
  'landmine-rotation': { easier: 'cable-rotation', harder: 'plyo-rotational-medball-throw' },
  'neck-side-machine': { easier: 'stab-band-neck-control', harder: 'neck-harness' },
  'iso-neck-flexion-hold': { easier: 'stab-neck-chin-tuck', harder: 'neck-curl' },
  'plyo-neck-reactive-catch': { easier: 'stab-band-neck-control', harder: null },

  // Mobility branch & cross-modality top links
  'mob-kneeling-tibialis-rock': { easier: 'mob-soleus-wall-drive', harder: 'mob-reverse-nordic-reach' },
  'mob-cossack-shift': { easier: 'mob-deep-squat-sky-reach', harder: 'cossack-squat' },
  'mob-reverse-nordic-reach': { easier: 'mob-active-couch-stretch', harder: 'stab-reverse-nordic-control' },
  'mob-neck-cars': { easier: 'mob-cervical-chin-glide', harder: 'stab-neck-chin-tuck' },
};

export const PROGRESSIONS = {};
for (const chain of CHAINS) {
  for (let i = 0; i < chain.length; i++) {
    const id = chain[i];
    const easier = i > 0 ? chain[i - 1] : null;
    const harder = i < chain.length - 1 ? chain[i + 1] : null;
    PROGRESSIONS[id] = { easier, harder };
  }
}
for (const [id, step] of Object.entries(EXTRA)) {
  PROGRESSIONS[id] = { easier: step.easier ?? null, harder: step.harder ?? null };
}

/** Direct biomechanical regression (easier) and progression (harder) for an exercise ID. */
export function progressionOf(id) {
  const entry = PROGRESSIONS[id];
  return entry ? { easier: entry.easier, harder: entry.harder } : { easier: null, harder: null };
}
