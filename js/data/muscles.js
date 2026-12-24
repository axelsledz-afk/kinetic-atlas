/**
 * The muscles. id: [name, Latin, group, front/back view, what it does, what matters for training it]
 * Order = order in the list.
 */
export const GROUPS = ['Chest', 'Shoulders', 'Back', 'Arms', 'Core', 'Hips & Glutes', 'Upper Legs', 'Lower Legs'];
const M = {
  'upper-chest': ['Upper Chest', 'Pectoralis major, clavicular part', 'Chest', 0, 'Brings your arm forward and up.', 'A bench at 30° works best. Steeper than 45° shifts the work to your shoulders.', 'rodriguez chaves'],
  'mid-lower-chest': ['Mid & Lower Chest', 'Pectoralis major, sternal part', 'Chest', 0, 'Brings your arm across your body.', 'Flat presses and flies do the job. Machines and free weights build equal muscle.', 'rodriguez ace-chest haugen'],
  'front-delts': ['Front Delts', 'Deltoid, anterior part', 'Shoulders', 0, 'Lifts your arm forward.', 'Works in every press. Overhead pressing trains it hardest.', 'campos saeterbakken'],
  'side-delts': ['Side Delts', 'Deltoid, middle part', 'Shoulders', 0, 'Lifts your arm out to the side.', 'Lateral raises are the key. Cables and dumbbells give the same growth.', 'larsen campos'],
  'rear-delts': ['Rear Delts', 'Deltoid, posterior part', 'Shoulders', 1, 'Pulls your arm back.', 'Arms wide and elbows high. Close-elbow rows hit the lats instead.', 'franke schoenfeld'],
  'rotator-cuff': ['Rotator Cuff', 'Infraspinatus, teres minor, supraspinatus, subscapularis', 'Shoulders', 1, 'Turns your arm and keeps the shoulder joint centred.', 'Light weights, slow reps and never through pain.', 'reinold'],
  'upper-traps': ['Upper Traps', 'Trapezius, upper part', 'Back', 1, 'Lifts your shoulder blades.', 'Shrugs are the most direct way. Heavy carries and deadlifts add a lot.', 'ekstrom'],
  'mid-traps': ['Mid Traps & Rhomboids', 'Trapezius, middle part, and rhomboids', 'Back', 1, 'Pulls your shoulder blades together.', 'Row with your elbows out and let your shoulder blades move fully.', 'ace-back ekstrom'],
  'lower-traps': ['Lower Traps', 'Trapezius, lower part', 'Back', 1, 'Pulls your shoulder blades down and tilts them up.', 'Arms overhead in a Y is the position that works best.', 'ekstrom ace-back'],
  'lats': ['Lats', 'Latissimus dorsi', 'Back', 1, 'Pulls your arm down and back.', 'Vertical pulls lead. Grip width and hand position make little difference.', 'ace-back andersen'],
  'lower-back': ['Lower Back', 'Erector spinae', 'Back', 1, 'Keeps your spine straight and extends it.', 'Heavy hinges and back extensions activate it about equally.', 'andersen-hip'],
  'biceps-long': ['Biceps, Long Head', 'Biceps brachii, long head', 'Arms', 0, 'Bends your elbow. The outer head, which makes the peak.', 'Curls with your arms behind your body stretch it. Growth differs little between good curls.', 'kassiano-curl attarieh ace-biceps'],
  'biceps-short': ['Biceps, Short Head', 'Biceps brachii, short head', 'Arms', 0, 'Bends your elbow and turns your palm up. The inner head.', 'Curls with your arms in front of your body, such as preacher curls.', 'kassiano-curl zabaleta ace-biceps'],
  'brachialis': ['Brachialis & Brachioradialis', 'Brachialis and brachioradialis', 'Arms', 0, 'Bends your elbow in every hand position.', 'It helps in all curls. A neutral or overhand grip gives it a bigger share, though studies are mixed.', 'coratella'],
  'triceps-long': ['Triceps, Long Head', 'Triceps brachii, long head', 'Arms', 1, 'Straightens your elbow and pulls your arm back.', 'Train it overhead: that gave about 40% more triceps growth than pushdowns.', 'maeo-triceps'],
  'triceps-lateral': ['Triceps, Lateral Head', 'Triceps brachii, lateral and medial heads', 'Arms', 1, 'Straightens your elbow.', 'Pushdowns, dips and close presses all work well.', 'ace-triceps maeo-triceps'],
  'forearms': ['Forearm Flexors', 'Wrist and finger flexors', 'Arms', 0, 'Bends your wrist and closes your hand.', 'Wrist curls for size, heavy holding for grip strength.', ''],
  'forearm-extensors': ['Forearm Extensors', 'Wrist and finger extensors', 'Arms', 1, 'Lifts your hand and stabilises your wrist.', 'Small muscles: light weight and many reps.', ''],
  'upper-abs': ['Upper Abs', 'Rectus abdominis, upper part', 'Core', 0, 'Curls your ribs towards your pelvis.', 'Load them like any other muscle. Rollouts and weighted crunches lead.', 'escamilla06 escamilla10'],
  'lower-abs': ['Lower Abs', 'Rectus abdominis, lower part', 'Core', 0, 'Curls your pelvis towards your ribs.', 'Exercises that lift your pelvis score highest: hanging raises and reverse crunches.', 'escamilla06 escamilla10'],
  'obliques': ['Obliques', 'External and internal obliques', 'Core', 0, 'Turns and bends your trunk.', 'Rotate against resistance, or resist being turned.', 'escamilla10'],
  'serratus': ['Serratus', 'Serratus anterior', 'Core', 0, 'Holds your shoulder blade against your ribs and moves it forward.', 'Reach at the end of every push. Pinning your shoulder blades switches it off.', 'decker ekstrom'],
  'hip-flexors': ['Hip Flexors', 'Iliopsoas, sartorius and tensor fasciae latae', 'Hips & Glutes', 0, 'Lifts your thigh.', 'Go above hip height: that is where they work hardest.', ''],
  'glute-max': ['Glute Max', 'Gluteus maximus', 'Hips & Glutes', 1, 'Straightens your hip.', 'Deep squats and hip thrusts give the same growth. Combine a stretch and a squeeze.', 'plotkin neto kubo'],
  'glute-med': ['Glute Med & Min', 'Gluteus medius and minimus', 'Hips & Glutes', 1, 'Moves your leg out and keeps your pelvis level.', 'Abduction plus exercises on one leg.', 'distefano boren'],
  'quads-outer': ['Quads, Outer', 'Vastus lateralis and intermedius', 'Upper Legs', 0, 'Straightens your knee.', 'Squats, leg presses and leg extensions all grow it well. Go deep.', 'kinoshita-quad kubo'],
  'quads-center': ['Quads, Middle', 'Rectus femoris', 'Upper Legs', 0, 'Straightens your knee and lifts your thigh.', 'Squats hardly grow it. Leg extensions do, even more when you lean back.', 'kinoshita-quad larsen-rf kubo'],
  'quads-inner': ['Quads, Inner', 'Vastus medialis', 'Upper Legs', 0, 'Straightens your knee. The teardrop above it.', 'Go deep and finish with straight knees.', 'kubo'],
  'adductors': ['Adductors', 'Adductor magnus, longus, brevis and gracilis', 'Upper Legs', 0, 'Pulls your leg in and helps straighten your hip.', 'Deep squats grow them well. The adduction machine isolates them.', 'serner kubo'],
  'hamstrings-outer': ['Hamstrings, Outer', 'Biceps femoris', 'Upper Legs', 1, 'Bends your knee and straightens your hip.', 'Combine a leg curl with a hinge: hinges favour this side.', 'maeo-ham bourne'],
  'hamstrings-inner': ['Hamstrings, Inner', 'Semitendinosus and semimembranosus', 'Upper Legs', 1, 'Bends your knee and straightens your hip.', 'Seated leg curls beat lying ones. Nordic curls favour this side.', 'maeo-ham bourne'],
  'calves-gastroc': ['Gastrocnemius', 'Gastrocnemius', 'Lower Legs', 1, 'Lifts your heel when your knee is straight.', 'Keep your knees straight. Seated raises barely train it.', 'kinoshita-calf'],
  'calves-soleus': ['Soleus', 'Soleus', 'Lower Legs', 1, 'Lifts your heel, also with a bent knee.', 'Seated and standing raises grow it equally.', 'kinoshita-calf'],
  'tibialis': ['Shins', 'Tibialis anterior and fibularis', 'Lower Legs', 0, 'Lifts your foot.', 'Few exercises exist, and all of them work. Many reps, full range.', ''],
  'neck': ['Neck', 'Sternocleidomastoid, scalenes and splenius', 'Shoulders', 0, 'Moves and stabilises your head.', 'Only direct neck training makes your neck grow.', 'conley'],
};
/** Short names, for where several stand side by side. */
const SHORT = {
  'upper-chest': 'Upper chest', 'mid-lower-chest': 'Chest', 'front-delts': 'Front delts', 'side-delts': 'Side delts', 'rear-delts': 'Rear delts', 'rotator-cuff': 'Rotator cuff', 'upper-traps': 'Upper traps', 'mid-traps': 'Mid traps', 'lower-traps': 'Lower traps', 'lower-back': 'Lower back',
  'biceps-long': 'Biceps long', 'biceps-short': 'Biceps short', brachialis: 'Brachialis', 'triceps-long': 'Triceps long', 'triceps-lateral': 'Triceps outer', forearms: 'Forearms', 'forearm-extensors': 'Wrist extensors', 'upper-abs': 'Upper abs', 'lower-abs': 'Lower abs', 'hip-flexors': 'Hip flexors', 'glute-max': 'Glute max', 'glute-med': 'Glute med',
  'quads-outer': 'Outer quads', 'quads-center': 'Middle quads', 'quads-inner': 'Inner quads', 'hamstrings-outer': 'Outer hamstrings', 'hamstrings-inner': 'Inner hamstrings', 'calves-gastroc': 'Calves',
};
export const MUSCLES = Object.fromEntries(Object.entries(M).map(([id, [name, latin, group, back, role, tip, src]]) => [id, { id, name, short: SHORT[id] || name, latin, group, back: !!back, role, tip, src: src ? src.split(' ') : [] }]));
export const MUSCLE_IDS = Object.keys(M);
