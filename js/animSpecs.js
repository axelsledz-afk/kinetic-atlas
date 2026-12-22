/**
 * KINETIC ATLAS — 81 Biomechanical Articulated Keyframe Choreographies
 * Side angles: 0 = right (+x), 90 = down (+y), -90 = up (-y), 180 = left (-x)
 * Front angles: 90 = straight down, 0 = right arm out, 180 = left arm out, -90 = straight up
 */

export const ANIM_SPECS = {
  // =========================================================================
  // TRAPS & BACK
  // =========================================================================
  'shrug-barbell': {
    view: 'front',
    muscles: ['traps'],
    equip: { type: 'front-barbell' },
    start: { cx: 210, cy: 132, shrug: 0, lUArm: 95, lFArm: 92, rUArm: 85, rFArm: 88, lThigh: 96, lShin: 92, rThigh: 84, rShin: 88 },
    end:   { cx: 210, cy: 132, shrug: -13, lUArm: 96, lFArm: 92, rUArm: 84, rFArm: 88, lThigh: 96, lShin: 92, rThigh: 84, rShin: 88 }
  },
  'shrug-dumbbell': {
    view: 'side',
    muscles: ['traps'],
    equip: { type: 'dumbbell', floor: 212 },
    start: { hx: 205, hy: 136, torso: -75, uArm: 90, fArm: 88, thigh: 94, shin: 88, foot: 0, shoulderLift: 0 },
    end:   { hx: 205, hy: 136, torso: -75, uArm: 90, fArm: 88, thigh: 94, shin: 88, foot: 0, shoulderLift: -12 }
  },
  'upright-row-cable': {
    view: 'front',
    muscles: ['traps', 'delts'],
    equip: { type: 'front-low-cable-bar' },
    start: { cx: 210, cy: 132, shrug: 0, lUArm: 102, lFArm: 88, rUArm: 78, rFArm: 92, lThigh: 96, lShin: 92, rThigh: 84, rShin: 88 },
    end:   { cx: 210, cy: 132, shrug: -5, lUArm: 175, lFArm: 52, rUArm: 5, rFArm: 128, lThigh: 96, lShin: 92, rThigh: 84, rShin: 88 }
  },
  'row-chest-supported': {
    view: 'side',
    muscles: ['upper-back', 'lats', 'delts'],
    equip: { type: 'chest-row-machine', floor: 212 },
    start: { hx: 174, hy: 152, torso: -62, uArm: 10, fArm: 6, thigh: 46, shin: 108, foot: 10 },
    end:   { hx: 174, hy: 152, torso: -62, uArm: 134, fArm: 18, thigh: 46, shin: 108, foot: 10 }
  },
  'face-pull-cable': {
    view: 'side',
    muscles: ['upper-back', 'delts'],
    equip: { type: 'cable', ax: 356, ay: 86, floor: 212 },
    start: { hx: 162, hy: 136, torso: -94, uArm: -6, fArm: -4, thigh: 86, shin: 94, foot: 0, thigh2: 105, shin2: 105, foot2: 0 },
    end:   { hx: 162, hy: 136, torso: -98, uArm: 175, fArm: -102, thigh: 86, shin: 94, foot: 0, thigh2: 105, shin2: 105, foot2: 0 }
  },
  'row-seated-cable': {
    view: 'side',
    muscles: ['upper-back', 'lats'],
    equip: { type: 'seated-row-cable', ax: 356, ay: 148, floor: 212 },
    start: { hx: 152, hy: 166, torso: -82, uArm: 16, fArm: 8, thigh: 10, shin: 22, foot: -68 },
    end:   { hx: 152, hy: 166, torso: -96, uArm: 135, fArm: 16, thigh: 10, shin: 22, foot: -68 }
  },
  'y-raise-incline': {
    view: 'side',
    muscles: ['upper-back', 'delts'],
    equip: { type: 'prone-incline-bench', floor: 212 },
    start: { hx: 164, hy: 156, torso: -42, uArm: 90, fArm: 86, thigh: 58, shin: 102, foot: 10 },
    end:   { hx: 164, hy: 156, torso: -42, uArm: -28, fArm: -32, thigh: 58, shin: 102, foot: 10 }
  },
  'row-high-cable': {
    view: 'side',
    muscles: ['upper-back', 'lats'],
    equip: { type: 'cable', ax: 354, ay: 42, floor: 212 },
    start: { hx: 168, hy: 162, torso: -88, uArm: -34, fArm: -36, thigh: 88, shin: 176, foot: 120 },
    end:   { hx: 168, hy: 162, torso: -95, uArm: 112, fArm: -22, thigh: 88, shin: 176, foot: 120 }
  },
  'pulldown-neutral': {
    view: 'side',
    muscles: ['lats', 'upper-back', 'biceps'],
    equip: { type: 'lat-pulldown', ax: 224, ay: 22, floor: 212 },
    start: { hx: 196, hy: 162, torso: -96, uArm: -74, fArm: -80, thigh: 6, shin: 92, foot: 0 },
    end:   { hx: 196, hy: 162, torso: -104, uArm: 78, fArm: -78, thigh: 6, shin: 92, foot: 0 }
  },
  'pulldown-single-arm': {
    view: 'front',
    muscles: ['lats'],
    equip: { type: 'front-single-high-cable' },
    start: { cx: 210, cy: 158, lean: -4, lUArm: 122, lFArm: 72, rUArm: -72, rFArm: -82, lThigh: 100, lShin: 90, rThigh: 80, rShin: 90, seated: true },
    end:   { cx: 210, cy: 158, lean: 7, lUArm: 122, lFArm: 72, rUArm: 68, rFArm: -78, lThigh: 100, lShin: 90, rThigh: 80, rShin: 90, seated: true }
  },
  'pulldown-straight-arm': {
    view: 'side',
    muscles: ['lats', 'triceps'],
    equip: { type: 'cable', ax: 356, ay: 40, floor: 212 },
    start: { hx: 166, hy: 138, torso: -62, uArm: -32, fArm: -26, thigh: 94, shin: 86, foot: 0 },
    end:   { hx: 166, hy: 138, torso: -62, uArm: 88, fArm: 78, thigh: 94, shin: 86, foot: 0 }
  },

  // =========================================================================
  // SHOULDERS
  // =========================================================================
  'ohp-seated-db': {
    view: 'front',
    muscles: ['delts', 'triceps'],
    equip: { type: 'front-seated-db' },
    start: { cx: 210, cy: 158, lUArm: 170, lFArm: -94, rUArm: 10, rFArm: -86, lThigh: 102, lShin: 90, rThigh: 78, rShin: 90, seated: true },
    end:   { cx: 210, cy: 158, lUArm: -110, lFArm: -84, rUArm: -70, rFArm: -96, lThigh: 102, lShin: 90, rThigh: 78, rShin: 90, seated: true }
  },
  'ohp-standing-bb': {
    view: 'side',
    muscles: ['delts', 'triceps', 'abs'],
    equip: { type: 'barbell', floor: 212 },
    start: { hx: 204, hy: 136, torso: -92, uArm: 68, fArm: -74, thigh: 90, shin: 90, foot: 0 },
    end:   { hx: 204, hy: 136, torso: -90, uArm: -94, fArm: -88, thigh: 90, shin: 90, foot: 0 }
  },
  'front-raise-cable': {
    view: 'side',
    muscles: ['delts'],
    equip: { type: 'cable', ax: 72, ay: 196, floor: 212 },
    start: { hx: 216, hy: 136, torso: -90, uArm: 106, fArm: 96, thigh: 90, shin: 90, foot: 0 },
    end:   { hx: 216, hy: 136, torso: -90, uArm: -6, fArm: -12, thigh: 90, shin: 90, foot: 0 }
  },
  'lateral-raise-cable': {
    view: 'front',
    muscles: ['delts'],
    equip: { type: 'front-side-cable' },
    start: { cx: 218, cy: 132, lean: 0, lUArm: 100, lFArm: 95, rUArm: 112, rFArm: 118, lThigh: 96, lShin: 92, rThigh: 84, rShin: 88 },
    end:   { cx: 218, cy: 132, lean: 0, lUArm: 100, lFArm: 95, rUArm: -4, rFArm: -8, lThigh: 96, lShin: 92, rThigh: 84, rShin: 88 }
  },
  'lateral-raise-db': {
    view: 'front',
    muscles: ['delts'],
    equip: { type: 'front-lean-post-db' },
    start: { cx: 222, cy: 132, lean: 14, lUArm: 162, lFArm: 176, rUArm: 92, rFArm: 90, lThigh: 106, lShin: 96, rThigh: 94, rShin: 92 },
    end:   { cx: 222, cy: 132, lean: 14, lUArm: 162, lFArm: 176, rUArm: 4, rFArm: 0, lThigh: 106, lShin: 96, rThigh: 94, rShin: 92 }
  },
  'lateral-raise-machine': {
    view: 'front',
    muscles: ['delts'],
    equip: { type: 'front-lat-machine' },
    start: { cx: 210, cy: 158, lUArm: 106, lFArm: 62, rUArm: 74, rFArm: 118, lThigh: 100, lShin: 90, rThigh: 80, rShin: 90, seated: true },
    end:   { cx: 210, cy: 158, lUArm: 176, lFArm: 120, rUArm: 4, rFArm: 60, lThigh: 100, lShin: 90, rThigh: 80, rShin: 90, seated: true }
  },
  'reverse-pec-deck': {
    view: 'front',
    muscles: ['delts', 'upper-back'],
    equip: { type: 'front-pec-deck', rear: true },
    start: { cx: 210, cy: 158, lUArm: 125, lFArm: 68, rUArm: 55, rFArm: 112, lThigh: 100, lShin: 90, rThigh: 80, rShin: 90, seated: true },
    end:   { cx: 210, cy: 158, lUArm: 178, lFArm: 172, rUArm: 2, rFArm: 8, lThigh: 100, lShin: 90, rThigh: 80, rShin: 90, seated: true }
  },
  'rear-delt-cable': {
    view: 'front',
    muscles: ['delts', 'upper-back'],
    equip: { type: 'front-dual-cross-cable' },
    start: { cx: 210, cy: 134, lUArm: 40, lFArm: 24, rUArm: 140, rFArm: 156, lThigh: 96, lShin: 92, rThigh: 84, rShin: 88 },
    end:   { cx: 210, cy: 134, lUArm: 158, lFArm: 154, rUArm: 22, rFArm: 26, lThigh: 96, lShin: 92, rThigh: 84, rShin: 88 }
  },

  // =========================================================================
  // CHEST
  // =========================================================================
  'press-incline-db': {
    view: 'side',
    muscles: ['chest', 'delts', 'triceps'],
    equip: { type: 'incline-bench', load: 'dumbbell', floor: 212 },
    start: { hx: 224, hy: 162, torso: -146, uArm: 106, fArm: -84, thigh: 14, shin: 92, foot: 0 },
    end:   { hx: 224, hy: 162, torso: -146, uArm: -84, fArm: -90, thigh: 14, shin: 92, foot: 0 }
  },
  'press-incline-bb': {
    view: 'side',
    muscles: ['chest', 'delts', 'triceps'],
    equip: { type: 'incline-bench', load: 'barbell', floor: 212 },
    start: { hx: 224, hy: 162, torso: -146, uArm: 102, fArm: -86, thigh: 14, shin: 92, foot: 0 },
    end:   { hx: 224, hy: 162, torso: -146, uArm: -86, fArm: -90, thigh: 14, shin: 92, foot: 0 }
  },
  'fly-low-to-high': {
    view: 'front',
    muscles: ['chest', 'delts'],
    equip: { type: 'front-dual-low-cable' },
    start: { cx: 210, cy: 134, lUArm: 132, lFArm: 122, rUArm: 48, rFArm: 58, lThigh: 96, lShin: 92, rThigh: 84, rShin: 88 },
    end:   { cx: 210, cy: 134, lUArm: -45, lFArm: -18, rUArm: -135, rFArm: -162, lThigh: 96, lShin: 92, rThigh: 84, rShin: 88 }
  },
  'press-flat-db': {
    view: 'side',
    muscles: ['chest', 'triceps', 'delts'],
    equip: { type: 'flat-bench', load: 'dumbbell', floor: 212 },
    start: { hx: 228, hy: 154, torso: -180, uArm: 108, fArm: -88, thigh: 18, shin: 92, foot: 0 },
    end:   { hx: 228, hy: 154, torso: -180, uArm: -88, fArm: -90, thigh: 18, shin: 92, foot: 0 }
  },
  'fly-seated-cable': {
    view: 'front',
    muscles: ['chest'],
    equip: { type: 'front-dual-mid-cable' },
    start: { cx: 210, cy: 156, lUArm: 175, lFArm: 164, rUArm: 5, rFArm: 16, lThigh: 100, lShin: 90, rThigh: 80, rShin: 90, seated: true },
    end:   { cx: 210, cy: 156, lUArm: 62, lFArm: 16, rUArm: 118, rFArm: 164, lThigh: 100, lShin: 90, rThigh: 80, rShin: 90, seated: true }
  },
  'dip-chest': {
    view: 'side',
    muscles: ['chest', 'triceps', 'delts'],
    equip: { type: 'dip-bars', floor: 212 },
    start: { hx: 196, hy: 146, torso: -62, uArm: 162, fArm: 78, thigh: 80, shin: 148, foot: 120 },
    end:   { hx: 204, hy: 112, torso: -68, uArm: 94, fArm: 86, thigh: 82, shin: 142, foot: 120 }
  },

  // =========================================================================
  // BICEPS & FOREARMS
  // =========================================================================
  'curl-incline-db': {
    view: 'side',
    muscles: ['biceps', 'forearms'],
    equip: { type: 'incline-bench', load: 'dumbbell', floor: 212 },
    start: { hx: 222, hy: 164, torso: -135, uArm: 94, fArm: 88, thigh: 14, shin: 92, foot: 0 },
    end:   { hx: 222, hy: 164, torso: -135, uArm: 90, fArm: -42, thigh: 14, shin: 92, foot: 0 }
  },
  'curl-bayesian-cable': {
    view: 'side',
    muscles: ['biceps', 'forearms'],
    equip: { type: 'cable', ax: 74, ay: 198, floor: 212 },
    start: { hx: 230, hy: 136, torso: -84, uArm: 116, fArm: 112, thigh: 86, shin: 92, foot: 0, thigh2: 104, shin2: 102, foot2: 0 },
    end:   { hx: 230, hy: 136, torso: -84, uArm: 112, fArm: -26, thigh: 86, shin: 92, foot: 0, thigh2: 104, shin2: 102, foot2: 0 }
  },
  'curl-ez-bar': {
    view: 'side',
    muscles: ['biceps', 'forearms'],
    equip: { type: 'barbell', floor: 212 },
    start: { hx: 204, hy: 136, torso: -90, uArm: 88, fArm: 84, thigh: 90, shin: 90, foot: 0 },
    end:   { hx: 204, hy: 136, torso: -90, uArm: 82, fArm: -46, thigh: 90, shin: 90, foot: 0 }
  },
  'curl-preacher': {
    view: 'side',
    muscles: ['biceps', 'forearms'],
    equip: { type: 'preacher-bench', load: 'barbell', floor: 212 },
    start: { hx: 162, hy: 164, torso: -74, uArm: 48, fArm: 44, thigh: 16, shin: 94, foot: 0 },
    end:   { hx: 162, hy: 164, torso: -74, uArm: 48, fArm: -74, thigh: 16, shin: 94, foot: 0 }
  },
  'curl-concentration': {
    view: 'side',
    muscles: ['biceps'],
    equip: { type: 'flat-seat-only', load: 'dumbbell', floor: 212 },
    start: { hx: 170, hy: 160, torso: -54, uArm: 86, fArm: 84, thigh: 16, shin: 94, foot: 0 },
    end:   { hx: 170, hy: 160, torso: -54, uArm: 86, fArm: -46, thigh: 16, shin: 94, foot: 0 }
  },
  'curl-spider': {
    view: 'side',
    muscles: ['biceps'],
    equip: { type: 'prone-incline-bench', load: 'dumbbell', floor: 212 },
    start: { hx: 164, hy: 156, torso: -42, uArm: 90, fArm: 88, thigh: 58, shin: 102, foot: 10 },
    end:   { hx: 164, hy: 156, torso: -42, uArm: 90, fArm: -44, thigh: 58, shin: 102, foot: 10 }
  },
  'curl-hammer-cable': {
    view: 'side',
    muscles: ['forearms', 'biceps'],
    equip: { type: 'cable', ax: 350, ay: 198, floor: 212 },
    start: { hx: 184, hy: 136, torso: -90, uArm: 88, fArm: 74, thigh: 90, shin: 90, foot: 0 },
    end:   { hx: 184, hy: 136, torso: -90, uArm: 84, fArm: -46, thigh: 90, shin: 90, foot: 0 }
  },
  'wrist-curl-flexor': {
    view: 'side',
    muscles: ['forearms'],
    equip: { type: 'wrist-bench', load: 'barbell', floor: 212 },
    start: { hx: 152, hy: 164, torso: -66, uArm: 68, fArm: 4, handAng: 38, thigh: 14, shin: 92, foot: 0 },
    end:   { hx: 152, hy: 164, torso: -66, uArm: 68, fArm: 4, handAng: -44, thigh: 14, shin: 92, foot: 0 }
  },
  'curl-hammer-db': {
    view: 'front',
    muscles: ['forearms', 'biceps'],
    equip: { type: 'front-standing-db' },
    start: { cx: 210, cy: 132, lUArm: 95, lFArm: 92, rUArm: 85, rFArm: 88, lThigh: 96, lShin: 92, rThigh: 84, rShin: 88 },
    end:   { cx: 210, cy: 132, lUArm: 95, lFArm: 92, rUArm: 82, rFArm: -124, lThigh: 96, lShin: 92, rThigh: 84, rShin: 88 }
  },
  'curl-reverse-ez': {
    view: 'side',
    muscles: ['forearms'],
    equip: { type: 'barbell', floor: 212 },
    start: { hx: 204, hy: 136, torso: -90, uArm: 88, fArm: 84, thigh: 90, shin: 90, foot: 0 },
    end:   { hx: 204, hy: 136, torso: -90, uArm: 84, fArm: -38, thigh: 90, shin: 90, foot: 0 }
  },
  'wrist-curl-extensor': {
    view: 'side',
    muscles: ['forearms'],
    equip: { type: 'wrist-bench', load: 'dumbbell', floor: 212 },
    start: { hx: 152, hy: 164, torso: -66, uArm: 68, fArm: 4, handAng: 40, thigh: 14, shin: 92, foot: 0 },
    end:   { hx: 152, hy: 164, torso: -66, uArm: 68, fArm: 4, handAng: -44, thigh: 14, shin: 92, foot: 0 }
  },
  'curl-reverse-cable': {
    view: 'side',
    muscles: ['forearms'],
    equip: { type: 'cable', ax: 350, ay: 198, floor: 212 },
    start: { hx: 184, hy: 136, torso: -90, uArm: 88, fArm: 74, thigh: 90, shin: 90, foot: 0 },
    end:   { hx: 184, hy: 136, torso: -90, uArm: 84, fArm: -40, thigh: 90, shin: 90, foot: 0 }
  },

  // =========================================================================
  // TRICEPS
  // =========================================================================
  'triceps-overhead-cable': {
    view: 'side',
    muscles: ['triceps'],
    equip: { type: 'cable', ax: 72, ay: 134, floor: 212 },
    start: { hx: 222, hy: 136, torso: -74, uArm: -56, fArm: 144, thigh: 82, shin: 92, foot: 0, thigh2: 108, shin2: 104, foot2: 0 },
    end:   { hx: 222, hy: 136, torso: -74, uArm: -42, fArm: -42, thigh: 82, shin: 92, foot: 0, thigh2: 108, shin2: 104, foot2: 0 }
  },
  'triceps-skull-crusher': {
    view: 'side',
    muscles: ['triceps'],
    equip: { type: 'incline-bench', load: 'barbell', floor: 212 },
    start: { hx: 224, hy: 162, torso: -146, uArm: -112, fArm: 132, thigh: 14, shin: 92, foot: 0 },
    end:   { hx: 224, hy: 162, torso: -146, uArm: -112, fArm: -108, thigh: 14, shin: 92, foot: 0 }
  },
  'triceps-overhead-db': {
    view: 'side',
    muscles: ['triceps'],
    equip: { type: 'upright-bench', load: 'dumbbell', floor: 212 },
    start: { hx: 194, hy: 162, torso: -94, uArm: -94, fArm: 104, thigh: 12, shin: 92, foot: 0 },
    end:   { hx: 194, hy: 162, torso: -94, uArm: -92, fArm: -92, thigh: 12, shin: 92, foot: 0 }
  },
  'triceps-pushdown': {
    view: 'side',
    muscles: ['triceps'],
    equip: { type: 'cable', ax: 314, ay: 34, floor: 212 },
    start: { hx: 204, hy: 136, torso: -82, uArm: 86, fArm: -42, thigh: 90, shin: 90, foot: 0 },
    end:   { hx: 204, hy: 136, torso: -82, uArm: 86, fArm: 84, thigh: 90, shin: 90, foot: 0 }
  },
  'press-close-grip': {
    view: 'side',
    muscles: ['triceps', 'chest'],
    equip: { type: 'flat-bench', load: 'barbell', floor: 212 },
    start: { hx: 228, hy: 154, torso: -180, uArm: 112, fArm: -90, thigh: 18, shin: 92, foot: 0 },
    end:   { hx: 228, hy: 154, torso: -180, uArm: -90, fArm: -90, thigh: 18, shin: 92, foot: 0 }
  },
  'dip-triceps': {
    view: 'side',
    muscles: ['triceps', 'chest'],
    equip: { type: 'dip-bars', floor: 212 },
    start: { hx: 204, hy: 146, torso: -86, uArm: 166, fArm: 82, thigh: 86, shin: 140, foot: 120 },
    end:   { hx: 204, hy: 110, torso: -88, uArm: 90, fArm: 88, thigh: 88, shin: 134, foot: 120 }
  },

  // =========================================================================
  // LOWER BACK & CORE
  // =========================================================================
  'back-ext-45': {
    view: 'side',
    muscles: ['lower-back', 'glutes', 'hamstrings'],
    equip: { type: 'back-ext-bench', floor: 212 },
    start: { hx: 214, hy: 128, torso: 44, uArm: 82, fArm: 42, thigh: 135, shin: 135, foot: 45 },
    end:   { hx: 214, hy: 128, torso: -42, uArm: 52, fArm: -18, thigh: 135, shin: 135, foot: 45 }
  },
  'rdl-barbell': {
    view: 'side',
    muscles: ['hamstrings', 'lower-back', 'glutes'],
    equip: { type: 'barbell', floor: 212 },
    start: { hx: 178, hy: 132, torso: -12, uArm: 86, fArm: 88, thigh: 76, shin: 94, foot: 0 },
    end:   { hx: 202, hy: 128, torso: -88, uArm: 88, fArm: 88, thigh: 90, shin: 90, foot: 0 }
  },
  'good-morning': {
    view: 'side',
    muscles: ['lower-back', 'hamstrings', 'glutes'],
    equip: { type: 'barbell-back', floor: 212 },
    start: { hx: 176, hy: 132, torso: -14, uArm: 46, fArm: -126, thigh: 76, shin: 94, foot: 0 },
    end:   { hx: 202, hy: 128, torso: -88, uArm: 74, fArm: -110, thigh: 90, shin: 90, foot: 0 }
  },
  'crunch-cable-kneeling': {
    view: 'side',
    muscles: ['abs'],
    equip: { type: 'cable', ax: 336, ay: 34, floor: 212 },
    start: { hx: 184, hy: 162, torso: -72, uArm: -52, fArm: -144, thigh: 90, shin: 176, foot: 120 },
    end:   { hx: 182, hy: 162, torso: 6, uArm: 18, fArm: -96, thigh: 90, shin: 176, foot: 120 }
  },
  'crunch-decline': {
    view: 'side',
    muscles: ['abs'],
    equip: { type: 'decline-bench', load: 'plate-chest', floor: 212 },
    start: { hx: 208, hy: 162, torso: -162, uArm: -145, fArm: -70, thigh: -14, shin: 62, foot: -25 },
    end:   { hx: 208, hy: 162, torso: -84, uArm: -55, fArm: 18, thigh: -14, shin: 62, foot: -25 }
  },
  'ab-rollout': {
    view: 'side',
    muscles: ['abs', 'obliques', 'lats'],
    equip: { type: 'ab-wheel', floor: 212 },
    start: { hx: 152, hy: 156, torso: -46, uArm: 62, fArm: 68, thigh: 108, shin: 176, foot: 115 },
    end:   { hx: 186, hy: 182, torso: -12, uArm: 18, fArm: 18, thigh: 146, shin: 176, foot: 115 }
  },
  'hanging-leg-raise': {
    view: 'side',
    muscles: ['abs', 'hip-flexors'],
    equip: { type: 'pullup-bar', floor: 212 },
    start: { hx: 206, hy: 122, torso: -90, uArm: -90, fArm: -90, thigh: 92, shin: 92, foot: 25 },
    end:   { hx: 212, hy: 118, torso: -104, uArm: -84, fArm: -88, thigh: -22, shin: -16, foot: -65 }
  },
  'reverse-crunch-incline': {
    view: 'side',
    muscles: ['abs'],
    equip: { type: 'incline-bench', floor: 212 },
    start: { hx: 222, hy: 162, torso: -146, uArm: -144, fArm: -136, thigh: 24, shin: 74, foot: 0 },
    end:   { hx: 214, hy: 148, torso: -146, uArm: -144, fArm: -136, thigh: -102, shin: -20, foot: -80 }
  },
  'reverse-crunch-cable': {
    view: 'side',
    muscles: ['abs', 'hip-flexors'],
    equip: { type: 'cable-foot', ax: 364, ay: 196, floor: 212 },
    start: { hx: 212, hy: 196, torso: -180, uArm: -175, fArm: -175, thigh: -14, shin: 22, foot: -65 },
    end:   { hx: 202, hy: 182, torso: -176, uArm: -175, fArm: -175, thigh: -126, shin: -42, foot: -115 }
  },
  'woodchopper-cable': {
    view: 'front',
    muscles: ['obliques', 'abs'],
    equip: { type: 'front-woodchop-cable' },
    start: { cx: 210, cy: 134, lean: -8, lUArm: -132, lFArm: -142, rUArm: -112, rFArm: -148, lThigh: 100, lShin: 92, rThigh: 80, rShin: 88 },
    end:   { cx: 210, cy: 134, lean: 10, lUArm: 52, lFArm: 36, rUArm: 40, rFArm: 54, lThigh: 100, lShin: 92, rThigh: 80, rShin: 88 }
  },
  'pallof-press': {
    view: 'front',
    muscles: ['obliques', 'abs'],
    equip: { type: 'front-pallof-cable' },
    start: { cx: 214, cy: 136, lean: 0, lUArm: 112, lFArm: 18, rUArm: 68, rFArm: 162, lThigh: 104, lShin: 94, rThigh: 76, rShin: 86 },
    end:   { cx: 214, cy: 136, lean: 0, lUArm: 72, lFArm: 26, rUArm: 108, rFArm: 154, lThigh: 104, lShin: 94, rThigh: 76, rShin: 86 }
  },
  'hanging-oblique': {
    view: 'front',
    muscles: ['obliques', 'abs'],
    equip: { type: 'front-pullup-bar' },
    start: { cx: 210, cy: 120, lean: 0, lUArm: -96, lFArm: -92, rUArm: -84, rFArm: -88, lThigh: 94, lShin: 92, rThigh: 86, rShin: 88 },
    end:   { cx: 210, cy: 120, lean: 8, lUArm: -96, lFArm: -92, rUArm: -84, rFArm: -88, lThigh: 154, lShin: 88, rThigh: 146, rShin: 86 }
  },
  'cable-knee-drive': {
    view: 'side',
    muscles: ['hip-flexors', 'quads'],
    equip: { type: 'cable-foot', ax: 74, ay: 196, floor: 212 },
    start: { hx: 222, hy: 130, torso: -90, uArm: 14, fArm: -18, thigh: 104, shin: 106, foot: 10, thigh2: 90, shin2: 90, foot2: 0 },
    end:   { hx: 222, hy: 130, torso: -90, uArm: 14, fArm: -18, thigh: -16, shin: 82, foot: -10, thigh2: 90, shin2: 90, foot2: 0 }
  },
  'seated-hip-lift': {
    view: 'side',
    muscles: ['hip-flexors', 'quads'],
    equip: { type: 'flat-seat-only', load: 'kettlebell-foot', floor: 212 },
    start: { hx: 184, hy: 162, torso: -92, uArm: 86, fArm: 84, thigh: 8, shin: 92, foot: 0, thigh2: 14, shin2: 94, foot2: 0 },
    end:   { hx: 184, hy: 162, torso: -92, uArm: 86, fArm: 84, thigh: -34, shin: 68, foot: -12, thigh2: 14, shin2: 94, foot2: 0 }
  },

  // =========================================================================
  // GLUTES, QUADS, ADDUCTORS & HAMSTRINGS
  // =========================================================================
  'hip-thrust': {
    view: 'side',
    muscles: ['glutes', 'hamstrings'],
    equip: { type: 'hip-thrust-bench', load: 'barbell-hip', floor: 212 },
    start: { hx: 210, hy: 192, torso: -122, uArm: 42, fArm: 8, thigh: -36, shin: 82, foot: 0 },
    end:   { hx: 216, hy: 150, torso: -178, uArm: 22, fArm: 4, thigh: 2, shin: 90, foot: 0 }
  },
  'bulgarian-split-squat': {
    view: 'side',
    muscles: ['glutes', 'quads'],
    equip: { type: 'split-squat-bench', load: 'dumbbell', floor: 212 },
    start: { hx: 216, hy: 162, torso: -74, uArm: 90, fArm: 90, thigh: 8, shin: 94, foot: 0, thigh2: 112, shin2: 172, foot2: 135 },
    end:   { hx: 224, hy: 128, torso: -82, uArm: 90, fArm: 90, thigh: 76, shin: 92, foot: 0, thigh2: 118, shin2: 158, foot2: 125 }
  },
  'cable-glute-kickback': {
    view: 'side',
    muscles: ['glutes', 'hamstrings'],
    equip: { type: 'cable-foot', ax: 332, ay: 196, floor: 212 },
    start: { hx: 214, hy: 132, torso: -54, uArm: 8, fArm: -2, thigh: 68, shin: 96, foot: 0, thigh2: 90, shin2: 90, foot2: 0 },
    end:   { hx: 214, hy: 132, torso: -54, uArm: 8, fArm: -2, thigh: 146, shin: 156, foot: 70, thigh2: 90, shin2: 90, foot2: 0 }
  },
  'cable-hip-abduction': {
    view: 'front',
    muscles: ['glute-med'],
    equip: { type: 'front-ankle-cable-abduct' },
    start: { cx: 212, cy: 132, lean: 0, lUArm: 158, lFArm: 174, rUArm: 78, rFArm: 98, lThigh: 90, lShin: 90, rThigh: 102, rShin: 102 },
    end:   { cx: 212, cy: 132, lean: 0, lUArm: 158, lFArm: 174, rUArm: 78, rFArm: 98, lThigh: 90, lShin: 90, rThigh: 44, rShin: 46 }
  },
  'machine-hip-abduction': {
    view: 'front',
    muscles: ['glute-med', 'glutes'],
    equip: { type: 'front-hip-machine', mode: 'abduct' },
    start: { cx: 210, cy: 158, lUArm: 118, lFArm: 92, rUArm: 62, rFArm: 88, lThigh: 98, lShin: 92, rThigh: 82, rShin: 88, seated: true },
    end:   { cx: 210, cy: 158, lUArm: 118, lFArm: 92, rUArm: 62, rFArm: 88, lThigh: 138, lShin: 98, rThigh: 42, rShin: 82, seated: true }
  },
  'hack-squat': {
    view: 'side',
    muscles: ['quads', 'glutes'],
    equip: { type: 'hack-sled', floor: 212 },
    start: { hx: 172, hy: 162, torso: -135, uArm: -116, fArm: -74, thigh: -14, shin: 122, foot: 45 },
    end:   { hx: 198, hy: 128, torso: -135, uArm: -116, fArm: -74, thigh: 46, shin: 56, foot: 45 }
  },
  'back-squat': {
    view: 'side',
    muscles: ['quads', 'glutes', 'lower-back'],
    equip: { type: 'barbell-back', floor: 212 },
    start: { hx: 184, hy: 166, torso: -54, uArm: 36, fArm: -120, thigh: -8, shin: 112, foot: 0 },
    end:   { hx: 204, hy: 128, torso: -88, uArm: 72, fArm: -108, thigh: 90, shin: 90, foot: 0 }
  },
  'leg-press': {
    view: 'side',
    muscles: ['quads', 'glutes'],
    equip: { type: 'leg-press-sled', floor: 212 },
    start: { hx: 152, hy: 176, torso: -136, uArm: 102, fArm: 36, thigh: -88, shin: 4, foot: -45 },
    end:   { hx: 152, hy: 176, torso: -136, uArm: 102, fArm: 36, thigh: -36, shin: -30, foot: -45 }
  },
  'leg-extension': {
    view: 'side',
    muscles: ['quads'],
    equip: { type: 'leg-ext-machine', floor: 212 },
    start: { hx: 178, hy: 154, torso: -108, uArm: 88, fArm: 36, thigh: 6, shin: 102, foot: 12 },
    end:   { hx: 178, hy: 154, torso: -108, uArm: 88, fArm: 36, thigh: 6, shin: 2, foot: -84 }
  },
  'sissy-squat': {
    view: 'side',
    muscles: ['quads', 'hip-flexors'],
    equip: { type: 'sissy-pad', floor: 212 },
    start: { hx: 162, hy: 154, torso: -140, uArm: -28, fArm: 30, thigh: 40, shin: 140, foot: 0 },
    end:   { hx: 204, hy: 128, torso: -90, uArm: 64, fArm: 18, thigh: 90, shin: 90, foot: 0 }
  },
  'front-squat': {
    view: 'side',
    muscles: ['quads', 'glutes', 'abs'],
    equip: { type: 'barbell-front', floor: 212 },
    start: { hx: 188, hy: 166, torso: -74, uArm: 10, fArm: -165, thigh: -8, shin: 114, foot: 0 },
    end:   { hx: 204, hy: 128, torso: -90, uArm: 12, fArm: -165, thigh: 90, shin: 90, foot: 0 }
  },
  'machine-hip-adduction': {
    view: 'front',
    muscles: ['adductors'],
    equip: { type: 'front-hip-machine', mode: 'adduct' },
    start: { cx: 210, cy: 158, lUArm: 118, lFArm: 92, rUArm: 62, rFArm: 88, lThigh: 138, lShin: 98, rThigh: 42, rShin: 82, seated: true },
    end:   { cx: 210, cy: 158, lUArm: 118, lFArm: 92, rUArm: 62, rFArm: 88, lThigh: 96, lShin: 91, rThigh: 84, rShin: 89, seated: true }
  },
  'cable-hip-adduction': {
    view: 'front',
    muscles: ['adductors'],
    equip: { type: 'front-ankle-cable-adduct' },
    start: { cx: 210, cy: 132, lean: 0, lUArm: 158, lFArm: 174, rUArm: 78, rFArm: 98, lThigh: 90, lShin: 90, rThigh: 48, rShin: 50 },
    end:   { cx: 210, cy: 132, lean: 0, lUArm: 158, lFArm: 174, rUArm: 78, rFArm: 98, lThigh: 90, lShin: 90, rThigh: 108, rShin: 106 }
  },
  'sumo-squat': {
    view: 'front',
    muscles: ['adductors', 'glutes', 'quads'],
    equip: { type: 'front-sumo-db' },
    start: { cx: 210, cy: 154, lUArm: 82, lFArm: 86, rUArm: 98, rFArm: 94, lThigh: 154, lShin: 92, rThigh: 26, rShin: 88 },
    end:   { cx: 210, cy: 124, lUArm: 82, lFArm: 86, rUArm: 98, rFArm: 94, lThigh: 118, lShin: 94, rThigh: 62, rShin: 86 }
  },
  'seated-leg-curl': {
    view: 'side',
    muscles: ['hamstrings'],
    equip: { type: 'leg-curl-seated', floor: 212 },
    start: { hx: 178, hy: 152, torso: -94, uArm: 86, fArm: 28, thigh: 6, shin: 10, foot: -78 },
    end:   { hx: 178, hy: 152, torso: -94, uArm: 86, fArm: 28, thigh: 6, shin: 114, foot: 24 }
  },
  'lying-leg-curl': {
    view: 'side',
    muscles: ['hamstrings', 'calves'],
    equip: { type: 'leg-curl-lying', floor: 212 },
    start: { hx: 204, hy: 162, torso: -172, uArm: 132, fArm: 155, thigh: 8, shin: 10, foot: -80 },
    end:   { hx: 204, hy: 162, torso: -172, uArm: 132, fArm: 155, thigh: 8, shin: -112, foot: -165 }
  },

  // =========================================================================
  // CALVES & SHINS
  // =========================================================================
  'calf-raise-standing': {
    view: 'side',
    muscles: ['calves'],
    equip: { type: 'calf-standing', floor: 212 },
    start: { hx: 204, hy: 128, torso: -90, uArm: -112, fArm: -68, thigh: 90, shin: 90, foot: -24 },
    end:   { hx: 204, hy: 114, torso: -90, uArm: -112, fArm: -68, thigh: 90, shin: 90, foot: 36 }
  },
  'calf-raise-leg-press': {
    view: 'side',
    muscles: ['calves'],
    equip: { type: 'leg-press-sled', floor: 212 },
    start: { hx: 152, hy: 176, torso: -136, uArm: 102, fArm: 36, thigh: -36, shin: -32, foot: -82 },
    end:   { hx: 152, hy: 176, torso: -136, uArm: 102, fArm: 36, thigh: -36, shin: -32, foot: -20 }
  },
  'calf-raise-smith': {
    view: 'side',
    muscles: ['calves'],
    equip: { type: 'calf-smith', floor: 212 },
    start: { hx: 204, hy: 128, torso: -90, uArm: 70, fArm: -110, thigh: 90, shin: 90, foot: -24 },
    end:   { hx: 204, hy: 114, torso: -90, uArm: 70, fArm: -110, thigh: 90, shin: 90, foot: 36 }
  },
  'calf-raise-seated': {
    view: 'side',
    muscles: ['calves'],
    equip: { type: 'calf-seated', floor: 212 },
    start: { hx: 176, hy: 156, torso: -90, uArm: 70, fArm: 22, thigh: 16, shin: 92, foot: -22 },
    end:   { hx: 176, hy: 156, torso: -90, uArm: 64, fArm: 12, thigh: -2, shin: 92, foot: 34 }
  },
  'calf-raise-bent-knee': {
    view: 'side',
    muscles: ['calves'],
    equip: { type: 'leg-press-sled', floor: 212 },
    start: { hx: 152, hy: 176, torso: -136, uArm: 102, fArm: 36, thigh: -66, shin: -14, foot: -68 },
    end:   { hx: 152, hy: 176, torso: -136, uArm: 102, fArm: 36, thigh: -66, shin: -14, foot: -10 }
  },
  'tib-bar-raise': {
    view: 'side',
    muscles: ['tibialis'],
    equip: { type: 'tib-bar-bench', floor: 212 },
    start: { hx: 162, hy: 154, torso: -94, uArm: 88, fArm: 42, thigh: 6, shin: 6, foot: -38 },
    end:   { hx: 162, hy: 154, torso: -94, uArm: 88, fArm: 42, thigh: 6, shin: 6, foot: -114 }
  },
  'cable-dorsiflexion': {
    view: 'side',
    muscles: ['tibialis'],
    equip: { type: 'cable-foot-seated', ax: 356, ay: 186, floor: 212 },
    start: { hx: 162, hy: 154, torso: -94, uArm: 88, fArm: 42, thigh: 6, shin: 6, foot: -40 },
    end:   { hx: 162, hy: 154, torso: -94, uArm: 88, fArm: 42, thigh: 6, shin: 6, foot: -114 }
  },
  'standing-tib-raise': {
    view: 'side',
    muscles: ['tibialis'],
    equip: { type: 'wall-tib', floor: 212 },
    start: { hx: 176, hy: 132, torso: -96, uArm: 90, fArm: 84, thigh: 74, shin: 74, foot: 4 },
    end:   { hx: 176, hy: 132, torso: -96, uArm: 90, fArm: 84, thigh: 74, shin: 74, foot: -36 }
  }
};
