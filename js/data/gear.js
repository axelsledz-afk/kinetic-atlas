/** Equipment filters: the first pattern that fits decides. */
export const GEAR = { All: null, Machines: /machine|sissy|roman|ghd|sled/i, Cables: /cable/i, Barbell: /^barbell|ez-bar|landmine|t-bar|trap bar/i, Dumbbells: /dumbbell/i, Kettlebell: /kettlebell/i, Bodyweight: /bodyweight|bench|^bar in|pull-up|dip|captain|step|handles|suspension|sliders|ab wheel|parallettes/i, Other: /./ };
export const gearOf = (e) => Object.keys(GEAR).find((k) => GEAR[k]?.test(e.gear));
