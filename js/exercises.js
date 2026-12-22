/**
 * KINETIC ATLAS — Unified Commercial Gym Exercise Registry & Workout Templates
 */

import { UPPER_EXERCISES } from './exercisesUpper.js';
import { LOWER_EXERCISES } from './exercisesLower.js';

export const EXERCISES = {
  ...UPPER_EXERCISES,
  ...LOWER_EXERCISES
};

export const EXERCISE_LIST = Object.values(EXERCISES);

/**
 * Curated commercial-gym starter templates for the Workout Builder
 */
export const WORKOUT_TEMPLATES = {
  push: {
    name: 'Push Day',
    items: [
      { id: 'incline-db-press', sets: 4 },
      { id: 'flat-db-bench-press', sets: 3 },
      { id: 'seated-db-ohp', sets: 3 },
      { id: 'cable-lateral-raise', sets: 4 },
      { id: 'overhead-cable-ext', sets: 3 },
      { id: 'cable-triceps-pushdown', sets: 3 }
    ]
  },
  pull: {
    name: 'Pull Day',
    items: [
      { id: 'neutral-lat-pulldown', sets: 4 },
      { id: 'chest-supported-row', sets: 4 },
      { id: 'reverse-pec-deck', sets: 3 },
      { id: 'barbell-shrug', sets: 3 },
      { id: 'incline-db-curl', sets: 3 },
      { id: 'preacher-curl', sets: 3 },
      { id: 'cable-hammer-curl', sets: 3 }
    ]
  },
  legs: {
    name: 'Leg Day',
    items: [
      { id: 'hack-squat', sets: 4 },
      { id: 'barbell-rdl', sets: 3 },
      { id: 'barbell-hip-thrust', sets: 3 },
      { id: 'leg-extension', sets: 3 },
      { id: 'seated-leg-curl', sets: 3 },
      { id: 'machine-hip-adduction', sets: 3 },
      { id: 'standing-calf-raise', sets: 4 },
      { id: 'seated-calf-raise', sets: 3 }
    ]
  },
  fullbody: {
    name: 'Full Body',
    items: [
      { id: 'incline-db-press', sets: 3 },
      { id: 'neutral-lat-pulldown', sets: 3 },
      { id: 'hack-squat', sets: 3 },
      { id: 'barbell-rdl', sets: 3 },
      { id: 'cable-lateral-raise', sets: 3 },
      { id: 'overhead-cable-ext', sets: 2 },
      { id: 'bayesian-cable-curl', sets: 2 },
      { id: 'kneeling-cable-crunch', sets: 3 },
      { id: 'standing-calf-raise', sets: 3 }
    ]
  }
};
