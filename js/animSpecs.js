/**
 * KINETIC ATLAS — Biomechanically Exact Grounded & IK Choreographies (81 Exercises)
 *
 * Modes:
 *  - 'grounded-side' : Feet anchored on floor/block; ankle->knee->hip->shoulder->head solved from ground up.
 *                      Supports armIK {start, end, bend} for straight bar/cable paths OR explicit monotonic arm angles.
 *  - 'bench-side'    : Back/hips anchored on bench; supports armIK or monotonic elbow pivot (zero wrap-around!).
 *  - 'dip-side'      : Hands strictly locked on parallel dip bars; shoulders/torso descend & press via 2-bone arm IK.
 *  - 'seated-side'   : Seated on bench/machine; supports armIK (pulldowns/rows), elbow pivot (curls/triceps),
 *                      wrist pivot, ankle pivot (seated calf/tibialis), or hip flexion.
 *  - 'machine-leg'   : Dedicated physically-locked lower-body machines (hack squat, leg press, leg ext/curl, hip thrust).
 *  - 'core-side'     : Dedicated physically-locked core rigs (spinal flexion cable crunch, ab wheel rollout, hanging leg raise, etc.).
 *  - 'front'         : Grounded frontal/rear coronal-plane rig (shrugs, lateral raises, flies, woodchopper, hip abd/add, sumo squat).
 *
 * Angle convention (degrees): 0 = right (+x), 90 = down (+y), -90 = up (-y), 180 / -180 = left (-x).
 * Note: All angle interpolations are strictly monotonic (never wrapping backward through the body!).
 */

export const ANIM_SPECS = {
  // =========================================================================
  // TRAPS & BACK
  // =========================================================================
  'shrug-barbell': {
    mode: 'front',
    label: 'FRONT VIEW • BARBELL',
    muscles: ['traps'],
    equip: { type: 'front-barbell' },
    start: { cx: 210, cy: 132, shrug: 0, lUArm: 95, lFArm: 91, rUArm: 85, rFArm: 89 },
    end:   { cx: 210, cy: 132, shrug: -13, lUArm: 96, lFArm: 91, rUArm: 84, rFArm: 89 }
  },
  'shrug-dumbbell': {
    mode: 'grounded-side',
    label: 'SIDE VIEW • DUMBBELLS',
    muscles: ['traps'],
    equip: { type: 'dumbbell' },
    footX: 205,
    start: { shin: -92, thigh: -88, torso: -76, shoulderLift: 0, uArm: 90, fArm: 88 },
    end:   { shin: -92, thigh: -88, torso: -76, shoulderLift: -13, uArm: 90, fArm: 88 }
  },
  'upright-row-cable': {
    mode: 'front',
    label: 'FRONT VIEW • LOW CABLE',
    muscles: ['traps', 'delts'],
    equip: { type: 'front-low-cable-bar' },
    armIK: {
      lStart: [194, 148], lEnd: [194, 92],
      rStart: [226, 148], rEnd: [226, 92],
      lBend: 1, rBend: -1
    },
    start: { cx: 210, cy: 132, shrug: 0 },
    end:   { cx: 210, cy: 132, shrug: -5 }
  },
  'row-chest-supported': {
    mode: 'seated-side',
    label: 'SIDE VIEW • MACHINE ROW',
    muscles: ['upper-back', 'lats', 'delts'],
    equip: { type: 'chest-row-machine' },
    hip: [164, 156],
    torso: -64,
    thigh: 42, shin: 108,
    armIK: { start: [262, 114], end: [192, 122], bend: 1 }
  },
  'face-pull-cable': {
    mode: 'grounded-side',
    label: 'SIDE VIEW • HIGH CABLE',
    muscles: ['upper-back', 'delts'],
    equip: { type: 'cable', ax: 356, ay: 82 },
    footX: 164,
    staggerRearFootX: 134,
    start: { shin: -88, thigh: -92, torso: -94 },
    end:   { shin: -88, thigh: -92, torso: -98 },
    armIK: { start: [232, 84], end: [174, 72], bend: 1 }
  },
  'row-seated-cable': {
    mode: 'seated-side',
    label: 'SIDE VIEW • SEATED CABLE',
    muscles: ['upper-back', 'lats'],
    equip: { type: 'seated-row-cable', ax: 356, ay: 146 },
    hip: [152, 166],
    torsoStart: -82, torsoEnd: -96,
    thigh: 8, shin: 22,
    armIK: { start: [236, 144], end: [168, 142], bend: 1 }
  },
  'y-raise-incline': {
    mode: 'seated-side',
    label: 'SIDE VIEW • INCLINE BENCH',
    muscles: ['upper-back', 'delts'],
    equip: { type: 'prone-incline-bench', load: 'dumbbell' },
    hip: [162, 158],
    torso: -44,
    thigh: 56, shin: 102,
    armAngles: { uStart: 90, uEnd: -34, fStart: 86, fEnd: -36 }
  },
  'row-high-cable': {
    mode: 'seated-side',
    label: 'SIDE VIEW • HIGH CABLE',
    muscles: ['upper-back', 'lats'],
    equip: { type: 'cable', ax: 352, ay: 38, kneeling: true },
    hip: [168, 164],
    torsoStart: -88, torsoEnd: -96,
    thigh: 90, shin: 178,
    armIK: { start: [234, 74], end: [176, 134], bend: 1 }
  },
  'pulldown-neutral': {
    mode: 'seated-side',
    label: 'SIDE VIEW • LAT PULLDOWN',
    muscles: ['lats', 'upper-back', 'biceps'],
    equip: { type: 'lat-pulldown', ax: 214, ay: 22 },
    hip: [194, 164],
    torsoStart: -94, torsoEnd: -104,
    thigh: 6, shin: 92,
    armIK: { start: [214, 52], end: [210, 114], bend: 1 }
  },
  'pulldown-single-arm': {
    mode: 'front',
    label: 'FRONT VIEW • SINGLE-ARM CABLE',
    muscles: ['lats'],
    equip: { type: 'front-single-high-cable' },
    seated: true,
    armIK: {
      lStart: [184, 140], lEnd: [184, 140],
      rStart: [262, 46],  rEnd: [236, 126],
      lBend: -1, rBend: 1
    },
    start: { cx: 204, cy: 158, lean: -4 },
    end:   { cx: 204, cy: 158, lean: 7 }
  },
  'pulldown-straight-arm': {
    mode: 'grounded-side',
    label: 'SIDE VIEW • HIGH CABLE',
    muscles: ['lats', 'triceps'],
    equip: { type: 'cable', ax: 354, ay: 40 },
    footX: 162,
    start: { shin: -86, thigh: -94, torso: -62, uArm: -28, fArm: -22 },
    end:   { shin: -86, thigh: -94, torso: -62, uArm: 86, fArm: 78 }
  },

  // =========================================================================
  // SHOULDERS
  // =========================================================================
  'ohp-seated-db': {
    mode: 'front',
    label: 'FRONT VIEW • DUMBBELLS',
    muscles: ['delts', 'triceps'],
    equip: { type: 'front-seated-db' },
    seated: true,
    armIK: {
      lStart: [176, 98], lEnd: [188, 42],
      rStart: [244, 98], rEnd: [232, 42],
      lBend: -1, rBend: 1
    },
    start: { cx: 210, cy: 158 },
    end:   { cx: 210, cy: 158 }
  },
  'ohp-standing-bb': {
    mode: 'grounded-side',
    label: 'SIDE VIEW • BARBELL',
    muscles: ['delts', 'triceps', 'abs'],
    equip: { type: 'barbell' },
    footX: 204,
    start: { shin: -90, thigh: -90, torso: -92 },
    end:   { shin: -90, thigh: -90, torso: -90 },
    armIK: { start: [214, 82], end: [204, 24], bend: 1 }
  },
  'front-raise-cable': {
    mode: 'grounded-side',
    label: 'SIDE VIEW • LOW CABLE',
    muscles: ['delts'],
    equip: { type: 'cable', ax: 72, ay: 196 },
    footX: 216,
    start: { shin: -90, thigh: -90, torso: -90, uArm: 108, fArm: 98 },
    end:   { shin: -90, thigh: -90, torso: -90, uArm: -4, fArm: -10 }
  },
  'lateral-raise-cable': {
    mode: 'front',
    label: 'FRONT VIEW • WRIST-HEIGHT CABLE',
    muscles: ['delts'],
    equip: { type: 'front-side-cable' },
    start: { cx: 216, cy: 132, lean: 0, lUArm: 108, lFArm: 102, rUArm: 104, rFArm: 108 },
    end:   { cx: 216, cy: 132, lean: 0, lUArm: 108, lFArm: 102, rUArm: -4, rFArm: -8 }
  },
  'lateral-raise-db': {
    mode: 'front',
    label: 'FRONT VIEW • LEANING DUMBBELL',
    muscles: ['delts'],
    equip: { type: 'front-lean-post-db' },
    start: { cx: 222, cy: 134, lean: 15, lUArm: 162, lFArm: 176, rUArm: 90, rFArm: 88 },
    end:   { cx: 222, cy: 134, lean: 15, lUArm: 162, lFArm: 176, rUArm: 2, rFArm: -2 }
  },
  'lateral-raise-machine': {
    mode: 'front',
    label: 'FRONT VIEW • LATERAL MACHINE',
    muscles: ['delts'],
    equip: { type: 'front-lat-machine' },
    seated: true,
    start: { cx: 210, cy: 158, lUArm: 106, lFArm: 62, rUArm: 74, rFArm: 118 },
    end:   { cx: 210, cy: 158, lUArm: 176, lFArm: 120, rUArm: 4, rFArm: 60 }
  },
  'reverse-pec-deck': {
    mode: 'front',
    label: 'REAR VIEW • PEC-DECK MACHINE',
    muscles: ['delts', 'upper-back'],
    equip: { type: 'front-pec-deck' },
    seated: true,
    start: { cx: 210, cy: 158, lUArm: 122, lFArm: 66, rUArm: 58, rFArm: 114 },
    end:   { cx: 210, cy: 158, lUArm: 178, lFArm: 172, rUArm: 2, rFArm: 8 }
  },
  'rear-delt-cable': {
    mode: 'front',
    label: 'FRONT VIEW • DUAL CROSS CABLE',
    muscles: ['delts', 'upper-back'],
    equip: { type: 'front-dual-cross-cable' },
    start: { cx: 210, cy: 134, lUArm: 36, lFArm: 22, rUArm: 144, rFArm: 158 },
    end:   { cx: 210, cy: 134, lUArm: 158, lFArm: 154, rUArm: 22, rFArm: 26 }
  },

  // =========================================================================
  // CHEST
  // =========================================================================
  'press-incline-db': {
    mode: 'bench-side',
    label: 'SIDE VIEW • 30° INCLINE BENCH',
    muscles: ['chest', 'delts', 'triceps'],
    equip: { type: 'incline-bench', load: 'dumbbell' },
    hip: [224, 162],
    torso: -146,
    armIK: { start: [188, 128], end: [186, 72], bend: 1 }
  },
  'press-incline-bb': {
    mode: 'bench-side',
    label: 'SIDE VIEW • 30° INCLINE BARBELL',
    muscles: ['chest', 'delts', 'triceps'],
    equip: { type: 'incline-bench', load: 'barbell' },
    hip: [224, 162],
    torso: -146,
    armIK: { start: [188, 126], end: [184, 72], bend: 1 }
  },
  'fly-low-to-high': {
    mode: 'front',
    label: 'FRONT VIEW • LOW-TO-HIGH CABLE',
    muscles: ['chest', 'delts'],
    equip: { type: 'front-dual-low-cable' },
    start: { cx: 210, cy: 134, lUArm: 128, lFArm: 118, rUArm: 52, rFArm: 62 },
    end:   { cx: 210, cy: 134, lUArm: 162, lFArm: -18, rUArm: 18, rFArm: 198 }
  },
  'press-flat-db': {
    mode: 'bench-side',
    label: 'SIDE VIEW • FLAT BENCH',
    muscles: ['chest', 'triceps', 'delts'],
    equip: { type: 'flat-bench', load: 'dumbbell' },
    hip: [226, 152],
    torso: -180,
    armIK: { start: [180, 148], end: [178, 92], bend: 1 }
  },
  'fly-seated-cable': {
    mode: 'front',
    label: 'FRONT VIEW • DUAL CABLE FLY',
    muscles: ['chest'],
    equip: { type: 'front-dual-mid-cable' },
    seated: true,
    start: { cx: 210, cy: 158, lUArm: 176, lFArm: 164, rUArm: 4, rFArm: 16 },
    end:   { cx: 210, cy: 158, lUArm: 146, lFArm: 14,  rUArm: 34, rFArm: 166 }
  },
  'dip-chest': {
    mode: 'dip-side',
    label: 'SIDE VIEW • FORWARD-LEAN DIP',
    muscles: ['chest', 'triceps', 'delts'],
    hand: [208, 136],
    torso: -64,
    shoulderStart: [216, 134],
    shoulderEnd:   [212, 86]
  },

  // =========================================================================
  // BICEPS & FOREARMS
  // =========================================================================
  'curl-incline-db': {
    mode: 'bench-side',
    label: 'SIDE VIEW • 45° INCLINE CURL',
    muscles: ['biceps', 'forearms'],
    equip: { type: 'incline-bench', load: 'dumbbell' },
    hip: [222, 162],
    torso: -135,
    armAngles: { uStart: 94, uEnd: 88, fStart: 90, fEnd: -38 }
  },
  'curl-bayesian-cable': {
    mode: 'grounded-side',
    label: 'SIDE VIEW • BEHIND-BODY CABLE',
    muscles: ['biceps', 'forearms'],
    equip: { type: 'cable', ax: 74, ay: 196 },
    footX: 230,
    staggerRearFootX: 204,
    start: { shin: -88, thigh: -92, torso: -84, uArm: 116, fArm: 112 },
    end:   { shin: -88, thigh: -92, torso: -84, uArm: 110, fArm: -24 }
  },
  'curl-ez-bar': {
    mode: 'grounded-side',
    label: 'SIDE VIEW • EZ-BAR',
    muscles: ['biceps', 'forearms'],
    equip: { type: 'barbell' },
    footX: 204,
    start: { shin: -90, thigh: -90, torso: -90, uArm: 88, fArm: 84 },
    end:   { shin: -90, thigh: -90, torso: -90, uArm: 84, fArm: -44 }
  },
  'curl-preacher': {
    mode: 'seated-side',
    label: 'SIDE VIEW • PREACHER BENCH',
    muscles: ['biceps', 'forearms'],
    equip: { type: 'preacher-bench', load: 'barbell' },
    hip: [162, 164],
    torso: -76,
    thigh: 16, shin: 94,
    armAngles: { uStart: 46, uEnd: 46, fStart: 42, fEnd: -76 }
  },
  'curl-concentration': {
    mode: 'seated-side',
    label: 'SIDE VIEW • SEATED BENCH',
    muscles: ['biceps'],
    equip: { type: 'flat-seat-only', load: 'dumbbell' },
    hip: [170, 162],
    torso: -54,
    thigh: 16, shin: 94,
    armAngles: { uStart: 86, uEnd: 86, fStart: 84, fEnd: -48 }
  },
  'curl-spider': {
    mode: 'seated-side',
    label: 'SIDE VIEW • PRONE INCLINE',
    muscles: ['biceps'],
    equip: { type: 'prone-incline-bench', load: 'dumbbell' },
    hip: [162, 158],
    torso: -44,
    thigh: 56, shin: 102,
    armAngles: { uStart: 90, uEnd: 90, fStart: 88, fEnd: -44 }
  },
  'curl-hammer-cable': {
    mode: 'grounded-side',
    label: 'SIDE VIEW • ROPE CABLE',
    muscles: ['forearms', 'biceps'],
    equip: { type: 'cable', ax: 350, ay: 196 },
    footX: 184,
    start: { shin: -90, thigh: -90, torso: -90, uArm: 88, fArm: 72 },
    end:   { shin: -90, thigh: -90, torso: -90, uArm: 84, fArm: -46 }
  },
  'wrist-curl-flexor': {
    mode: 'seated-side',
    label: 'SIDE VIEW • BENCH WRIST CURL',
    muscles: ['forearms'],
    equip: { type: 'wrist-bench', load: 'barbell' },
    hip: [152, 164],
    torso: -68,
    thigh: 14, shin: 92,
    armAngles: { uStart: 68, uEnd: 68, fStart: 4, fEnd: 4, handStart: 40, handEnd: -44 }
  },
  'curl-hammer-db': {
    mode: 'front',
    label: 'FRONT VIEW • CROSS-BODY DB',
    muscles: ['forearms', 'biceps'],
    equip: { type: 'front-standing-db' },
    start: { cx: 210, cy: 132, lUArm: 96, lFArm: 92, rUArm: 84, rFArm: 88 },
    end:   { cx: 210, cy: 132, lUArm: 96, lFArm: 92, rUArm: 80, rFArm: 218 }
  },
  'curl-reverse-ez': {
    mode: 'grounded-side',
    label: 'SIDE VIEW • REVERSE EZ-BAR',
    muscles: ['forearms'],
    equip: { type: 'barbell' },
    footX: 204,
    start: { shin: -90, thigh: -90, torso: -90, uArm: 88, fArm: 84 },
    end:   { shin: -90, thigh: -90, torso: -90, uArm: 84, fArm: -40 }
  },
  'wrist-curl-extensor': {
    mode: 'seated-side',
    label: 'SIDE VIEW • REVERSE WRIST CURL',
    muscles: ['forearms'],
    equip: { type: 'wrist-bench', load: 'dumbbell' },
    hip: [152, 164],
    torso: -68,
    thigh: 14, shin: 92,
    armAngles: { uStart: 68, uEnd: 68, fStart: 4, fEnd: 4, handStart: 42, handEnd: -44 }
  },
  'curl-reverse-cable': {
    mode: 'grounded-side',
    label: 'SIDE VIEW • LOW CABLE',
    muscles: ['forearms'],
    equip: { type: 'cable', ax: 350, ay: 196 },
    footX: 184,
    start: { shin: -90, thigh: -90, torso: -90, uArm: 88, fArm: 72 },
    end:   { shin: -90, thigh: -90, torso: -90, uArm: 84, fArm: -42 }
  },

  // =========================================================================
  // TRICEPS (Monotonic overhead angles — ZERO wrap-around!)
  // =========================================================================
  'triceps-overhead-cable': {
    mode: 'grounded-side',
    label: 'SIDE VIEW • OVERHEAD CABLE',
    muscles: ['triceps'],
    equip: { type: 'cable', ax: 72, ay: 104 },
    footX: 222,
    staggerRearFootX: 192,
    // Monotonic extension UP & OVER the head (-206° = behind head -> -38° = full overhead extension!)
    start: { shin: -88, thigh: -92, torso: -74, uArm: -52, fArm: -206 },
    end:   { shin: -88, thigh: -92, torso: -74, uArm: -42, fArm: -38 }
  },
  'triceps-skull-crusher': {
    mode: 'bench-side',
    label: 'SIDE VIEW • INCLINE EZ-BAR',
    muscles: ['triceps'],
    equip: { type: 'incline-bench', load: 'barbell' },
    hip: [224, 162],
    torso: -146,
    // Forearm unfolds cleanly UP & BACK behind the crown of head (-236° -> -108°)!
    armAngles: { uStart: -112, uEnd: -110, fStart: -236, fEnd: -108 }
  },
  'triceps-overhead-db': {
    mode: 'seated-side',
    label: 'SIDE VIEW • SEATED OVERHEAD DB',
    muscles: ['triceps'],
    equip: { type: 'upright-bench', load: 'dumbbell' },
    hip: [194, 164],
    torso: -94,
    thigh: 12, shin: 92,
    // Forearm unfolds cleanly behind head (-244° -> -94° straight up!)
    armAngles: { uStart: -96, uEnd: -94, fStart: -244, fEnd: -94 }
  },
  'triceps-pushdown': {
    mode: 'grounded-side',
    label: 'SIDE VIEW • HIGH CABLE',
    muscles: ['triceps'],
    equip: { type: 'cable', ax: 314, ay: 34 },
    footX: 204,
    start: { shin: -90, thigh: -90, torso: -82, uArm: 86, fArm: -44 },
    end:   { shin: -90, thigh: -90, torso: -82, uArm: 86, fArm: 84 }
  },
  'press-close-grip': {
    mode: 'bench-side',
    label: 'SIDE VIEW • CLOSE-GRIP BENCH',
    muscles: ['triceps', 'chest'],
    equip: { type: 'flat-bench', load: 'barbell' },
    hip: [226, 152],
    torso: -180,
    armIK: { start: [184, 146], end: [182, 90], bend: 1 }
  },
  'dip-triceps': {
    mode: 'dip-side',
    label: 'SIDE VIEW • UPRIGHT TRICEPS DIP',
    muscles: ['triceps', 'chest'],
    hand: [208, 136],
    torso: -86,
    shoulderStart: [204, 134],
    shoulderEnd:   [206, 84]
  },

  // =========================================================================
  // LOWER BACK & CORE
  // =========================================================================
  'back-ext-45': {
    mode: 'core-side',
    subtype: 'back-ext-45',
    label: 'SIDE VIEW • 45° ROMAN CHAIR',
    muscles: ['lower-back', 'glutes', 'hamstrings']
  },
  'rdl-barbell': {
    mode: 'grounded-side',
    label: 'SIDE VIEW • BARBELL RDL',
    muscles: ['hamstrings', 'lower-back', 'glutes'],
    equip: { type: 'barbell' },
    footX: 204,
    start: { shin: -84, thigh: -112, torso: -10, uArm: 90, fArm: 90 },
    end:   { shin: -90, thigh: -90, torso: -88, uArm: 90, fArm: 90 }
  },
  'good-morning': {
    mode: 'grounded-side',
    label: 'SIDE VIEW • BARBELL GOOD MORNING',
    muscles: ['lower-back', 'hamstrings', 'glutes'],
    equip: { type: 'barbell-back' },
    footX: 204,
    start: { shin: -84, thigh: -112, torso: -12, uArm: 104, fArm: -96 },
    end:   { shin: -90, thigh: -90, torso: -88, uArm: 112, fArm: -98 }
  },
  'crunch-cable-kneeling': {
    mode: 'core-side',
    subtype: 'cable-crunch',
    label: 'SIDE VIEW • KNEELING CABLE',
    muscles: ['abs']
  },
  'crunch-decline': {
    mode: 'core-side',
    subtype: 'decline-crunch',
    label: 'SIDE VIEW • DECLINE BENCH',
    muscles: ['abs']
  },
  'ab-rollout': {
    mode: 'core-side',
    subtype: 'ab-rollout',
    label: 'SIDE VIEW • AB WHEEL ROLLOUT',
    muscles: ['abs', 'obliques', 'lats']
  },
  'hanging-leg-raise': {
    mode: 'core-side',
    subtype: 'hanging-leg-raise',
    label: 'SIDE VIEW • HANGING BAR',
    muscles: ['abs', 'hip-flexors']
  },
  'reverse-crunch-incline': {
    mode: 'core-side',
    subtype: 'reverse-crunch-incline',
    label: 'SIDE VIEW • INCLINE BENCH',
    muscles: ['abs']
  },
  'reverse-crunch-cable': {
    mode: 'core-side',
    subtype: 'reverse-crunch-cable',
    label: 'SIDE VIEW • LOW CABLE',
    muscles: ['abs', 'hip-flexors']
  },
  'woodchopper-cable': {
    mode: 'front',
    label: 'FRONT VIEW • HIGH-TO-LOW CABLE',
    muscles: ['obliques', 'abs'],
    equip: { type: 'front-woodchop-cable' },
    armIK: {
      lStart: [164, 58], lEnd: [246, 150],
      rStart: [168, 60], rEnd: [250, 152],
      lBend: 1, rBend: -1
    },
    start: { cx: 210, cy: 134, lean: -8 },
    end:   { cx: 210, cy: 134, lean: 10 }
  },
  'pallof-press': {
    mode: 'front',
    label: 'FRONT VIEW • ANTI-ROTATION CABLE',
    muscles: ['obliques', 'abs'],
    equip: { type: 'front-pallof-cable' },
    start: { cx: 214, cy: 136, lean: 0, lUArm: 120, lFArm: 18, rUArm: 60, rFArm: 162, pallofScale: 0 },
    end:   { cx: 214, cy: 136, lean: 0, lUArm: 106, lFArm: 34, rUArm: 74, rFArm: 146, pallofScale: 1 }
  },
  'hanging-oblique': {
    mode: 'front',
    label: 'FRONT VIEW • HANGING TWIST',
    muscles: ['obliques', 'abs'],
    equip: { type: 'front-pullup-bar' },
    hanging: true,
    start: { cx: 210, cy: 118, lean: 0, lThigh: 94, lShin: 92, rThigh: 86, rShin: 88 },
    end:   { cx: 210, cy: 118, lean: 7, lThigh: 152, lShin: 88, rThigh: 144, rShin: 86 }
  },
  'cable-knee-drive': {
    mode: 'grounded-side',
    label: 'SIDE VIEW • LOW CABLE',
    muscles: ['hip-flexors', 'quads'],
    equip: { type: 'cable-foot', ax: 74, ay: 196 },
    footX: 222,
    start: { shin: -90, thigh: -90, torso: -90, uArm: 14, fArm: -16, freeLeg: { thigh: 106, shin: 108 } },
    end:   { shin: -90, thigh: -90, torso: -90, uArm: 14, fArm: -16, freeLeg: { thigh: -18, shin: 82 } }
  },
  'seated-hip-lift': {
    mode: 'seated-side',
    label: 'SIDE VIEW • KETTLEBELL LIFT',
    muscles: ['hip-flexors', 'quads'],
    equip: { type: 'flat-seat-only', load: 'kettlebell-foot' },
    hip: [182, 162],
    torso: -92,
    thighStart: 8, thighEnd: -34,
    shinStart: 92, shinEnd: 66,
    stanceLeg: { thigh: 12, shin: 94 },
    armAngles: { uStart: 86, uEnd: 86, fStart: 84, fEnd: 84 }
  },

  // =========================================================================
  // GLUTES, QUADS, ADDUCTORS & HAMSTRINGS
  // =========================================================================
  'hip-thrust': {
    mode: 'machine-leg',
    subtype: 'hip-thrust',
    label: 'SIDE VIEW • BARBELL HIP THRUST',
    muscles: ['glutes', 'hamstrings']
  },
  'bulgarian-split-squat': {
    mode: 'grounded-side',
    label: 'SIDE VIEW • SPLIT SQUAT',
    muscles: ['glutes', 'quads'],
    equip: { type: 'split-squat-bench', load: 'dumbbell' },
    footX: 252,
    rearBenchFoot: [134, 162],
    start: { shin: -74, thigh: -178, torso: -74, uArm: 90, fArm: 90 },
    end:   { shin: -88, thigh: -98,  torso: -82, uArm: 90, fArm: 90 }
  },
  'cable-glute-kickback': {
    mode: 'grounded-side',
    label: 'SIDE VIEW • ANKLE CABLE',
    muscles: ['glutes', 'hamstrings'],
    equip: { type: 'cable-foot', ax: 332, ay: 196 },
    footX: 214,
    start: { shin: -90, thigh: -90, torso: -54, uArm: 6, fArm: -4, freeLeg: { thigh: 72, shin: 98 } },
    end:   { shin: -90, thigh: -90, torso: -54, uArm: 6, fArm: -4, freeLeg: { thigh: 148, shin: 158 } }
  },
  'cable-hip-abduction': {
    mode: 'front',
    label: 'FRONT VIEW • STANDING CABLE',
    muscles: ['glute-med'],
    equip: { type: 'front-ankle-cable-abduct' },
    start: { cx: 212, cy: 132, lean: 0, lUArm: 158, lFArm: 174, rUArm: 78, rFArm: 98, lThigh: 90, lShin: 90, rThigh: 100, rShin: 100 },
    end:   { cx: 212, cy: 132, lean: 0, lUArm: 158, lFArm: 174, rUArm: 78, rFArm: 98, lThigh: 90, lShin: 90, rThigh: 44, rShin: 46 }
  },
  'machine-hip-abduction': {
    mode: 'front',
    label: 'FRONT VIEW • ABDUCTION MACHINE',
    muscles: ['glute-med', 'glutes'],
    equip: { type: 'front-hip-machine' },
    seated: true,
    start: { cx: 210, cy: 158, lUArm: 118, lFArm: 92, rUArm: 62, rFArm: 88, lThigh: 98, lShin: 92, rThigh: 82, rShin: 88 },
    end:   { cx: 210, cy: 158, lUArm: 118, lFArm: 92, rUArm: 62, rFArm: 88, lThigh: 138, lShin: 98, rThigh: 42, rShin: 82 }
  },
  'hack-squat': {
    mode: 'machine-leg',
    subtype: 'hack-squat',
    label: 'SIDE VIEW • 45° HACK SQUAT',
    muscles: ['quads', 'glutes']
  },
  'back-squat': {
    mode: 'grounded-side',
    label: 'SIDE VIEW • HIGH-BAR SQUAT',
    muscles: ['quads', 'glutes', 'lower-back'],
    equip: { type: 'barbell-back' },
    footX: 204,
    start: { shin: -64, thigh: -176, torso: -54, uArm: 122, fArm: -102 },
    end:   { shin: -90, thigh: -90,  torso: -88, uArm: 118, fArm: -100 }
  },
  'leg-press': {
    mode: 'machine-leg',
    subtype: 'leg-press',
    label: 'SIDE VIEW • 45° LEG PRESS',
    muscles: ['quads', 'glutes']
  },
  'leg-extension': {
    mode: 'machine-leg',
    subtype: 'leg-extension',
    label: 'SIDE VIEW • LEG EXTENSION',
    muscles: ['quads']
  },
  'sissy-squat': {
    mode: 'grounded-side',
    label: 'SIDE VIEW • SISSY SQUAT',
    muscles: ['quads', 'hip-flexors'],
    equip: { type: 'sissy-pad' },
    footX: 212,
    start: { shin: -38, thigh: -138, torso: -138, uArm: -26, fArm: 28 },
    end:   { shin: -90, thigh: -90,  torso: -90,  uArm: 64,  fArm: 18 }
  },
  'front-squat': {
    mode: 'grounded-side',
    label: 'SIDE VIEW • FRONT SQUAT',
    muscles: ['quads', 'glutes', 'abs'],
    equip: { type: 'barbell-front' },
    footX: 204,
    start: { shin: -60, thigh: -174, torso: -74, uArm: 10, fArm: -165 },
    end:   { shin: -90, thigh: -90,  torso: -90, uArm: 12, fArm: -165 }
  },
  'machine-hip-adduction': {
    mode: 'front',
    label: 'FRONT VIEW • ADDUCTION MACHINE',
    muscles: ['adductors'],
    equip: { type: 'front-hip-machine' },
    seated: true,
    start: { cx: 210, cy: 158, lUArm: 118, lFArm: 92, rUArm: 62, rFArm: 88, lThigh: 138, lShin: 98, rThigh: 42, rShin: 82 },
    end:   { cx: 210, cy: 158, lUArm: 118, lFArm: 92, rUArm: 62, rFArm: 88, lThigh: 96, lShin: 91, rThigh: 84, rShin: 89 }
  },
  'cable-hip-adduction': {
    mode: 'front',
    label: 'FRONT VIEW • STANDING CABLE',
    muscles: ['adductors'],
    equip: { type: 'front-ankle-cable-adduct' },
    start: { cx: 210, cy: 132, lean: 0, lUArm: 158, lFArm: 174, rUArm: 78, rFArm: 98, lThigh: 90, lShin: 90, rThigh: 48, rShin: 50 },
    end:   { cx: 210, cy: 132, lean: 0, lUArm: 158, lFArm: 174, rUArm: 78, rFArm: 98, lThigh: 90, lShin: 90, rThigh: 108, rShin: 106 }
  },
  'sumo-squat': {
    mode: 'front',
    label: 'FRONT VIEW • SUMO SQUAT',
    muscles: ['adductors', 'glutes', 'quads'],
    equip: { type: 'front-sumo-db' },
    groundedFeet: { lFootX: 176, rFootX: 244 },
    start: { cx: 210, cy: 164, lUArm: 82, lFArm: 86, rUArm: 98, rFArm: 94 },
    end:   { cx: 210, cy: 126, lUArm: 82, lFArm: 86, rUArm: 98, rFArm: 94 }
  },
  'seated-leg-curl': {
    mode: 'machine-leg',
    subtype: 'seated-leg-curl',
    label: 'SIDE VIEW • SEATED LEG CURL',
    muscles: ['hamstrings']
  },
  'lying-leg-curl': {
    mode: 'machine-leg',
    subtype: 'lying-leg-curl',
    label: 'SIDE VIEW • LYING LEG CURL',
    muscles: ['hamstrings', 'calves']
  },

  // =========================================================================
  // CALVES & SHINS
  // =========================================================================
  'calf-raise-standing': {
    mode: 'machine-leg',
    subtype: 'calf-standing',
    label: 'SIDE VIEW • STANDING CALF',
    muscles: ['calves']
  },
  'calf-raise-leg-press': {
    mode: 'machine-leg',
    subtype: 'calf-leg-press',
    label: 'SIDE VIEW • LEG PRESS CALF',
    muscles: ['calves']
  },
  'calf-raise-smith': {
    mode: 'machine-leg',
    subtype: 'calf-smith',
    label: 'SIDE VIEW • SMITH CALF RAISE',
    muscles: ['calves']
  },
  'calf-raise-seated': {
    mode: 'machine-leg',
    subtype: 'calf-seated',
    label: 'SIDE VIEW • SEATED CALF MACHINE',
    muscles: ['calves']
  },
  'calf-raise-bent-knee': {
    mode: 'machine-leg',
    subtype: 'calf-bent-knee',
    label: 'SIDE VIEW • BENT-KNEE CALF',
    muscles: ['calves']
  },
  'tib-bar-raise': {
    mode: 'seated-side',
    label: 'SIDE VIEW • TIB BAR RAISE',
    muscles: ['tibialis'],
    equip: { type: 'tib-bar-bench' },
    hip: [162, 154],
    torso: -94,
    thigh: 4, shin: 4,
    footStart: -26, footEnd: -112,
    armAngles: { uStart: 88, uEnd: 88, fStart: 42, fEnd: 42 }
  },
  'cable-dorsiflexion': {
    mode: 'seated-side',
    label: 'SIDE VIEW • CABLE DORSIFLEXION',
    muscles: ['tibialis'],
    equip: { type: 'cable-foot-seated', ax: 356, ay: 186 },
    hip: [162, 154],
    torso: -94,
    thigh: 4, shin: 4,
    footStart: -28, footEnd: -112,
    armAngles: { uStart: 88, uEnd: 88, fStart: 42, fEnd: 42 }
  },
  'standing-tib-raise': {
    mode: 'machine-leg',
    subtype: 'standing-tib',
    label: 'SIDE VIEW • WALL TIB RAISE',
    muscles: ['tibialis']
  }
};
