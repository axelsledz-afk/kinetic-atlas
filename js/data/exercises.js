/**
 * Exercise library.
 *
 * SCORE is the heart of the site: per muscle, the reference exercises with a
 * tension score from 0 to 100. Variations carry their scores in their own line
 * (push.js, pull.js, legs.js, core.js), set against these. The score is a
 * judgement, not a measurement: it weighs muscle-growth trials first, then EMG
 * comparisons, then mechanics (loaded stretch, stability, how easily you can
 * add weight).
 */
import push from './push.js';
import pull from './pull.js';
import legs from './legs.js';
import core from './core.js';
import modal from './modal-exercises.js';
import mobility from './mobility-exercises.js';
import { MUSCLE_IDS } from './muscles.js';
import { MODALITY_IDS, normMods } from './modalities.js';

const SCORE = {
  'upper-chest': 'incline-db-press:95 incline-barbell-press:94 smith-incline-press:92 machine-incline-press:90 low-to-high-cable-fly:86 incline-db-fly:82 decline-push-up:75 landmine-press:70 flat-db-bench-press:68 barbell-bench-press:67 pec-deck:62',
  'mid-lower-chest': 'barbell-bench-press:95 flat-db-bench-press:94 machine-chest-press:92 pec-deck:91 seated-cable-fly:89 weighted-chest-dip:88 cable-crossover:87 decline-bench-press:86 deficit-push-up:83 db-fly:79 push-up:77',
  'front-delts': 'seated-db-ohp:94 standing-barbell-ohp:93 machine-shoulder-press:92 smith-shoulder-press:91 arnold-press:88 handstand-push-up:84 push-press:82 cable-front-raise:80 db-front-raise:78 incline-barbell-press:76 landmine-press:74',
  'side-delts': 'cable-lateral-raise:94 db-lateral-raise:93 machine-lateral-raise:92 leaning-lateral-raise:90 cable-upright-row:80 seated-db-ohp:70 machine-shoulder-press:68 arnold-press:67 standing-barbell-ohp:64 smith-shoulder-press:62 cable-face-pull:50',
  'rear-delts': 'reverse-pec-deck:95 cable-rear-delt-fly:92 bent-over-reverse-fly:87 cable-face-pull:84 seated-cable-row-wide:77 chest-supported-row:75 inverted-row:70 barbell-row:68 pendlay-row:66 t-bar-row:60 db-row:60',
  'rotator-cuff': 'side-lying-external-rotation:93 cable-external-rotation:91 cable-internal-rotation:84 cable-face-pull:82 incline-y-raise:76 reverse-pec-deck:74 bent-over-reverse-fly:70 inverted-row:62',
  'upper-traps': 'barbell-shrug:95 dumbbell-shrug:94 farmers-walk:82 cable-upright-row:80 rack-pull:77 conventional-deadlift:75 sumo-deadlift:70 db-lateral-raise:62 push-press:62 handstand-push-up:61 standing-barbell-ohp:60',
  'mid-traps': 'chest-supported-row:94 seated-cable-row-wide:92 barbell-row:91 machine-row:88 pendlay-row:87 inverted-row:86 t-bar-row:85 cable-face-pull:84 seated-cable-row:83 reverse-pec-deck:80 bent-over-reverse-fly:78 db-row:76 incline-y-raise:76',
  'lower-traps': 'incline-y-raise:94 cable-face-pull:80 barbell-row:77 high-cable-row:76 chest-supported-row:72 pull-up:71 pendlay-row:70 seated-cable-row-wide:68 inverted-row:66 wide-lat-pulldown:64 machine-high-row:64',
  'lats': 'pull-up:95 neutral-lat-pulldown:94 chin-up:93 wide-lat-pulldown:92 single-arm-cable-pulldown:90 assisted-pull-up:89 reverse-grip-pulldown:88 machine-high-row:85 db-row:84 seated-cable-row:84 straight-arm-pulldown:83 barbell-row:80 t-bar-row:79 db-pullover:74',
  'lower-back': 'back-extension-45:93 conventional-deadlift:92 barbell-good-morning:89 barbell-rdl:88 rack-pull:86 stiff-leg-deadlift:85 barbell-row:78 high-bar-back-squat:72 kettlebell-swing:66 superman:64 bird-dog:48',
  'biceps-long': 'incline-db-curl:94 bayesian-cable-curl:93 barbell-curl:91 ez-bar-curl:90 cable-curl:88 db-curl:88 concentration-curl:86 machine-preacher-curl:83 preacher-curl:83 db-hammer-curl:80 chin-up:78 spider-curl:78',
  'biceps-short': 'preacher-curl:94 machine-preacher-curl:93 concentration-curl:92 spider-curl:90 barbell-curl:89 ez-bar-curl:88 cable-curl:88 db-curl:86 incline-db-curl:84 bayesian-cable-curl:84 chin-up:78 db-hammer-curl:70',
  'brachialis': 'db-hammer-curl:93 cable-hammer-curl:92 reverse-ez-curl:89 cable-reverse-curl:88 cross-body-hammer-curl:88 preacher-curl:84 machine-preacher-curl:83 spider-curl:80 chin-up:78 ez-bar-curl:76 pull-up:72',
  'triceps-long': 'overhead-cable-ext:96 seated-db-overhead-ext:93 incline-skull-crusher:90 skull-crusher:85 rope-pushdown:78 machine-triceps-ext:78 cable-triceps-pushdown:76 diamond-push-up:74 triceps-kickback:73 weighted-triceps-dip:68',
  'triceps-lateral': 'cable-triceps-pushdown:93 weighted-triceps-dip:92 diamond-push-up:91 rope-pushdown:90 close-grip-bench:89 machine-triceps-ext:88 overhead-cable-ext:88 skull-crusher:87 triceps-kickback:85 bench-dip:80',
  'forearms': 'barbell-wrist-curl:94 db-wrist-curl:91 farmers-walk:88 dead-hang:85 suitcase-carry:82 conventional-deadlift:78 rack-pull:78 sumo-deadlift:72 pull-up:66 db-hammer-curl:62',
  'forearm-extensors': 'reverse-wrist-curl:94 reverse-ez-curl:85 cable-reverse-curl:84 farmers-walk:66 suitcase-carry:64 db-hammer-curl:62 cable-hammer-curl:60 cross-body-hammer-curl:58',
  'upper-abs': 'kneeling-cable-crunch:94 machine-crunch:92 weighted-decline-crunch:91 ab-wheel-rollout:90 hanging-leg-raise:84 decline-sit-up:84 v-up:82 bicycle-crunch:80 incline-reverse-crunch:76 crunch:74 plank:62',
  'lower-abs': 'hanging-leg-raise:94 incline-reverse-crunch:93 cable-reverse-crunch:91 ab-wheel-rollout:89 captains-chair-raise:86 hanging-oblique-raise:86 v-up:82 kneeling-cable-crunch:80 l-sit:78 dead-bug:66 mountain-climber:64 plank:60',
  'obliques': 'cable-woodchopper:92 hanging-oblique-raise:90 torso-rotation-machine:89 side-plank:87 low-high-woodchop:86 bicycle-crunch:84 side-bend:84 cable-pallof-press:80 russian-twist:80 suitcase-carry:76 ab-wheel-rollout:74 copenhagen-plank:66',
  'serratus': 'push-up-plus:94 landmine-press:84 handstand-push-up:82 standing-barbell-ohp:80 seated-db-ohp:78 arnold-press:75 decline-push-up:74 push-up:72 db-pullover:60 ab-wheel-rollout:60',
  'hip-flexors': 'cable-knee-drive:94 hanging-leg-raise:90 seated-hip-flexor-lift:89 l-sit:86 captains-chair-raise:84 hanging-oblique-raise:82 v-up:77 decline-sit-up:73 mountain-climber:70 bicycle-crunch:66',
  'glute-max': 'barbell-hip-thrust:95 high-bar-back-squat:92 bulgarian-split-squat:91 step-up:89 single-leg-hip-thrust:88 db-lunge:87 smith-squat:85 barbell-rdl:85 glute-machine:84 cable-glute-kickback:83 conventional-deadlift:82 sumo-deadlift:82 leg-press:80',
  'glute-med': 'machine-hip-abduction:91 cable-hip-abduction:91 side-lying-hip-abduction:89 side-plank:81 single-leg-rdl:80 bulgarian-split-squat:76 step-up:75 single-leg-hip-thrust:72 db-lunge:71 suitcase-carry:58',
  'quads-outer': 'hack-squat:94 high-bar-back-squat:93 leg-press:92 leg-extension:91 barbell-front-squat:91 smith-squat:90 bulgarian-split-squat:87 sissy-squat-machine:84 db-lunge:82 goblet-squat:79',
  'quads-center': 'leg-extension:95 reverse-nordic:89 sissy-squat-machine:88 l-sit:64 cable-knee-drive:58 hack-squat:55 leg-press:54 bulgarian-split-squat:54 high-bar-back-squat:52 barbell-front-squat:52',
  'quads-inner': 'hack-squat:93 leg-extension:92 high-bar-back-squat:91 barbell-front-squat:91 leg-press:90 smith-squat:88 bulgarian-split-squat:86 sissy-squat-machine:85 db-lunge:81 goblet-squat:78',
  'adductors': 'machine-hip-adduction:94 copenhagen-plank:92 cable-hip-adduction:88 high-bar-back-squat:85 sumo-db-squat:83 sumo-deadlift:81 leg-press:74 bulgarian-split-squat:73 hack-squat:72 db-lunge:70',
  'hamstrings-outer': 'seated-leg-curl:94 barbell-rdl:91 stiff-leg-deadlift:89 lying-leg-curl:88 nordic-curl:86 barbell-good-morning:84 single-leg-rdl:82 back-extension-45:80 slider-leg-curl:74 kettlebell-swing:72 conventional-deadlift:70',
  'hamstrings-inner': 'seated-leg-curl:95 nordic-curl:91 lying-leg-curl:90 barbell-rdl:88 stiff-leg-deadlift:87 barbell-good-morning:83 single-leg-rdl:81 back-extension-45:80 slider-leg-curl:77 kettlebell-swing:72',
  'calves-gastroc': 'standing-calf-raise:95 smith-calf-raise:93 leg-press-calf-raise:92 single-leg-calf-raise:89 bent-knee-calf-raise:44 seated-calf-raise:38',
  'calves-soleus': 'seated-calf-raise:92 standing-calf-raise:90 bent-knee-calf-raise:89 smith-calf-raise:88 leg-press-calf-raise:86 single-leg-calf-raise:84',
  'tibialis': 'tib-bar-raise:93 cable-dorsiflexion:92 standing-tib-raise:85',
  'neck': 'neck-extension:92 neck-curl:91 barbell-shrug:46 dumbbell-shrug:46 farmers-walk:40',
};

/** Camera per exercise: [angle, height]. 0 = front, 90 = from the figure's left, 180 = back. */
const VIEW = {};
const view = (yaw, pitch, ids) => ids.split(' ').forEach((id) => { VIEW[id] = [yaw, pitch]; });
view(35, 12, 'barbell-bench-press flat-db-bench-press incline-barbell-press incline-db-press smith-incline-press decline-bench-press close-grip-bench db-fly incline-db-fly smith-bench-press');
view(35, 7, 'machine-chest-press machine-incline-press weighted-chest-dip weighted-triceps-dip seated-db-ohp machine-shoulder-press smith-shoulder-press standing-barbell-ohp push-press arnold-press standing-db-press dip-machine');
view(62, 7, 'cable-upright-row');
view(48, 10, 'push-up deficit-push-up decline-push-up diamond-push-up push-up-plus incline-push-up knee-push-up');
view(28, 8, 'pec-deck seated-cable-fly cable-crossover low-to-high-cable-fly machine-lateral-raise');
view(145, 6, 'handstand-push-up');
view(55, 6, 'landmine-press cable-front-raise db-front-raise');
view(20, 6, 'cable-lateral-raise leaning-lateral-raise cable-external-rotation cable-internal-rotation');
view(30, 6, 'db-lateral-raise');
view(58, 7, 'overhead-cable-ext seated-db-overhead-ext incline-skull-crusher skull-crusher triceps-kickback bench-dip machine-triceps-ext');
view(62, 6, 'cable-triceps-pushdown rope-pushdown');
view(28, 22, 'side-lying-external-rotation');
view(150, 6, 'pull-up barbell-shrug reverse-pec-deck incline-y-raise cable-rear-delt-fly neutral-pull-up');
view(140, 6, 'wide-lat-pulldown reverse-grip-pulldown high-cable-row chest-supported-row seated-cable-row-wide cable-face-pull bent-over-reverse-fly machine-row dumbbell-shrug incline-db-row');
view(60, 6, 'chin-up neutral-lat-pulldown seated-cable-row machine-high-row db-row t-bar-row inverted-row straight-arm-pulldown db-pullover barbell-row pendlay-row underhand-row');
view(130, 6, 'assisted-pull-up single-arm-cable-pulldown back-extension-machine');
view(98, 7, 'assisted-dip');
view(35, 6, 'farmers-walk dead-hang barbell-curl ez-bar-curl db-curl db-hammer-curl reverse-ez-curl cross-body-hammer-curl');
view(55, 6, 'incline-db-curl bayesian-cable-curl preacher-curl machine-preacher-curl spider-curl cable-hammer-curl cable-curl cable-reverse-curl barbell-wrist-curl db-wrist-curl reverse-wrist-curl');
view(22, 6, 'concentration-curl');
view(50, 6, 'high-bar-back-squat barbell-front-squat smith-squat goblet-squat conventional-deadlift rack-pull bodyweight-squat db-squat pistol-squat trap-bar-deadlift');
view(60, 8, 'hack-squat leg-press seated-leg-press leg-press-calf-raise bent-knee-calf-raise leg-extension seated-leg-curl lying-leg-curl sissy-squat-machine reverse-nordic');
view(58, 6, 'bulgarian-split-squat db-lunge step-up barbell-rdl stiff-leg-deadlift single-leg-rdl kettlebell-swing back-extension-45 nordic-curl reverse-lunge smith-split-squat db-rdl cable-pull-through wall-sit');
view(110, 6, 'barbell-good-morning');
view(28, 8, 'sumo-deadlift sumo-db-squat machine-hip-abduction machine-hip-adduction cable-hip-abduction cable-hip-adduction');
view(62, 10, 'slider-leg-curl barbell-hip-thrust single-leg-hip-thrust glute-bridge cable-glute-kickback glute-machine cable-knee-drive seated-hip-flexor-lift hip-thrust-machine donkey-kick');
view(22, 14, 'side-lying-hip-abduction copenhagen-plank side-plank clamshell');
view(130, 6, 'standing-calf-raise smith-calf-raise single-leg-calf-raise');
view(60, 8, 'seated-calf-raise tib-bar-raise cable-dorsiflexion standing-tib-raise');
view(58, 10, 'crunch weighted-decline-crunch decline-sit-up machine-crunch kneeling-cable-crunch v-up bicycle-crunch dead-bug mountain-climber plank bird-dog superman ab-wheel-rollout incline-reverse-crunch cable-reverse-crunch neck-curl neck-extension l-sit sit-up lying-leg-raise hollow-hold');
view(48, 5, 'hanging-leg-raise captains-chair-raise hanging-oblique-raise hanging-knee-raise');
view(22, 7, 'cable-woodchopper low-high-woodchop cable-pallof-press torso-rotation-machine russian-twist side-bend suitcase-carry');
view(35, 12, 'wide-grip-bench reverse-grip-bench neutral-db-press decline-db-press db-floor-press');
view(35, 7, 'machine-decline-press standing-cable-press seated-barbell-ohp kettlebell-press barbell-upright-row cable-external-rotation-90 overhead-carry reverse-barbell-curl seated-db-curl wrist-roller');
view(28, 8, 'single-arm-cable-fly seated-lateral-raise seated-external-rotation');
view(48, 10, 'wide-push-up weighted-push-up');
view(62, 8, 'pike-push-up bodyweight-skull-crusher cable-triceps-kickback renegade-row seal-row');
view(55, 6, 'plate-front-raise drag-curl incline-hammer-curl db-preacher-curl hammer-preacher-curl barbell-reverse-wrist-curl cable-wrist-curl');
view(20, 6, 'behind-back-lateral-raise cross-cable-extension high-cable-curl cable-side-bend curtsy-lunge neck-side-machine');
view(62, 6, 'single-arm-pushdown reverse-grip-pushdown db-skull-crusher ez-overhead-extension single-arm-overhead-extension');
view(150, 6, 'wide-pull-up scapular-pull-up cable-shrug smith-shrug');
view(116, 5, 'weighted-pull-up');
view(60, 6, 'mag-pulldown kneeling-single-arm-pulldown single-arm-cable-row underhand-cable-row smith-row db-bent-over-row suspension-row neck-harness');
view(130, 7, 'chest-supported-t-bar wide-incline-db-row incline-reverse-fly band-pull-apart trap-bar-shrug behind-back-wrist-curl bodyweight-calf-raise');
view(38, 8, 'meadows-row landmine-rotation');
view(50, 6, 'low-bar-squat box-squat zercher-squat belt-squat landmine-squat heel-elevated-squat thruster snatch-grip-deadlift deficit-deadlift kettlebell-deadlift');
view(60, 8, 'pendulum-squat low-foot-leg-press high-foot-leg-press single-leg-press single-leg-extension single-leg-seated-curl seated-db-calf-raise kettlebell-shin-raise seated-shin-raise sled-push');
view(58, 6, 'walking-lunge barbell-reverse-lunge bodyweight-lunge deficit-split-squat b-stance-rdl smith-rdl reverse-hyper glute-ham-raise glute-back-extension');
view(14, 7, 'lateral-lunge cossack-squat banded-side-walk');
view(62, 10, 'standing-cable-leg-curl barbell-glute-bridge single-leg-glute-bridge b-stance-hip-thrust frog-pump');
view(125, 12, 'fire-hydrant');
view(112, 6, 'donkey-calf-raise');
view(22, 14, 'side-lying-adduction side-plank-dips side-plank-leg-raise');
view(48, 5, 'toes-to-bar captains-chair-leg-raise');
view(58, 10, 'dragon-flag reverse-crunch standing-cable-crunch table-top-crunch long-lever-plank bear-plank flutter-kicks');
view(40, 22, 'heel-taps windshield-wipers');
view(22, 7, 'cable-rotation');
view(72, 6, 'side-bend-45');
// Expanded Strength camera angles
view(32, 12, 'incline-cable-fly');
view(52, 7, 'cable-serratus-punch kettlebell-high-pull');
view(44, 9, 'z-press gorilla-row');
view(42, 7, 'kb-clean-and-press');
view(46, 8, 'katana-cable-ext');
view(26, 7, 'lu-raise');
view(32, 8, 'cuban-rotation');
view(138, 10, 'kelso-shrug');
view(142, 8, 'cable-y-raise');
view(62, 8, 'cable-pullover');
view(38, 7, 'zottman-curl');
view(55, 6, 'cable-reverse-wrist-curl');
view(132, 9, 'suspension-face-pull');
view(56, 7, 'poliquin-step-up');
view(58, 7, 'atg-split-squat spanish-squat single-leg-back-extension');
view(22, 14, 'copenhagen-adduction-raise');
view(132, 7, 'standing-db-calf-raise');
view(58, 8, 'band-dorsiflexion band-neck-extension');
view(52, 8, 'seated-good-morning');
view(58, 10, 'garhammer-raise');
view(28, 9, 'half-kneeling-cable-chop');
view(56, 10, 'standing-ab-wheel-rollout body-saw-plank');
view(54, 7, 'kb-psoas-march');
// Round 2 Strength camera angles
view(35, 12, 'barbell-floor-press single-arm-incline-db-press');
view(44, 10, 'jm-press');
view(38, 8, 'ring-dip');
view(36, 8, 'half-kneeling-db-ohp');
view(38, 7, 'scapular-dip');
view(34, 8, 'cable-internal-rotation-90');
view(24, 7, 'band-external-rotation');
view(60, 6, 'weighted-chin-up');
view(62, 8, 'machine-pullover');
view(142, 7, 'single-arm-cable-rear-delt');
view(36, 16, 'powell-raise');
view(138, 10, 'prone-trap-3-raise');
view(50, 7, 'hang-power-clean');
view(145, 7, 'overhead-barbell-shrug');
view(44, 6, 'towel-pull-up');
view(56, 8, 'reverse-sled-drag banded-tke');
view(56, 9, 'seated-db-tibialis-raise');
view(44, 7, 'double-kb-front-squat');
view(46, 7, 'barbell-overhead-squat');
view(56, 7, 'skater-squat');
view(132, 7, 'standing-barbell-calf-raise');
view(60, 8, 'single-leg-seated-calf-raise');
view(58, 10, 'ghd-sit-up');
view(28, 9, 'half-kneeling-cable-lift');
view(28, 8, 'suitcase-deadlift');
view(22, 8, 'band-lateral-neck');
view(36, 7, 'plate-pinch-carry');
// v16 Strength camera angles (+29)
view(38, 14, 'supine-db-serratus-punch');
view(38, 12, 'ring-chest-fly');
view(44, 9, 'kneeling-landmine-chest-press');
view(34, 12, 'incline-side-lying-lateral-raise');
view(26, 7, 'cross-cable-lateral-raise');
view(56, 10, 'pjr-pullover weighted-plank barbell-rollout');
view(24, 7, 'band-internal-rotation');
view(54, 9, 'cable-swim-pull');
view(138, 8, 'barbell-rear-delt-row');
view(138, 10, 'prone-w-raise');
view(136, 12, 'prone-90-90-db-er');
view(48, 7, 'snatch-grip-high-pull');
view(142, 7, 'single-arm-db-shrug');
view(58, 7, 'single-arm-straight-arm-pulldown');
view(54, 8, 'db-radial-deviation');
view(60, 8, 'seated-cable-leg-extension single-leg-leg-press-calf single-leg-lying-leg-curl');
view(28, 9, 'seated-band-hip-abduction');
view(32, 8, 'eccentric-step-down');
view(52, 7, 'landmine-single-leg-rdl');
view(132, 7, 'bent-knee-standing-calf-raise');
view(44, 7, 'weighted-heel-walk');
view(48, 6, 'weighted-hanging-knee-raise');
view(34, 6, 'hanging-windshield-wiper');
view(58, 8, 'cable-neck-extension band-neck-flexion');
// Modality exercise camera angles
view(52, 8, 'plyo-countermovement-jump plyo-depth-jump plyo-box-jump plyo-broad-jump plyo-tuck-jump plyo-split-squat-jump plyo-sprint-bound plyo-kb-swing-speed plyo-pogo-hop plyo-single-leg-hop plyo-shin-snap-hop plyo-hurdle-hop plyo-single-leg-broad-jump plyo-kneeling-jump-up plyo-sl-box-jump plyo-a-skip-drive plyo-ankle-drop-rebound plyo-staggered-broad-jump');
view(50, 8, 'plyo-db-jump-squat plyo-streamline-tuck-jump');
view(48, 8, 'plyo-trap-bar-jump plyo-sl-altitude-drop');
view(58, 12, 'plyo-sl-bridge-hop');
view(54, 8, 'plyo-medball-back-throw plyo-switch-lunge-box plyo-band-swim-catch');
view(56, 8, 'plyo-cable-lat-snap');
view(26, 9, 'plyo-half-kneeling-mb-pass');
view(54, 14, 'plyo-supine-medball-throw');
view(52, 12, 'plyo-medball-rotary-sit-toss');
view(18, 8, 'plyo-skater-bound plyo-lateral-speed-swing plyo-rotational-medball-throw plyo-band-pull-snap plyo-cuff-ball-drop plyo-neck-reactive-catch plyo-lateral-box-pushoff plyo-lateral-zigzag-hop plyo-medball-side-slam');
view(48, 10, 'plyo-clap-pushup plyo-incline-pushup plyo-medball-chest-pass plyo-medball-overhead-throw plyo-push-press-speed plyo-triceps-overhead-snap plyo-medball-slam plyo-back-ext-throw plyo-plyo-dip-pop plyo-mountain-sprint plyo-kb-snatch-power plyo-medball-scoop-toss plyo-landmine-punch-throw');
view(122, 10, 'plyo-serratus-wall-rebound');
view(126, 9, 'plyo-cuff-wall-dribble');
view(140, 7, 'plyo-explosive-pullup plyo-speed-cable-row plyo-high-pull-shrug plyo-prone-y-snap');
view(60, 8, 'plyo-inverted-row-pop');
view(42, 7, 'plyo-biceps-speed-curl plyo-hammer-cable-snap plyo-wrist-ball-catch plyo-explosive-vup plyo-plate-pinch-flip');
view(36, 8, 'stab-bottoms-up-kb-press stab-half-kneeling-landmine stab-single-arm-db-bench stab-waiters-walk stab-single-leg-curl-control stab-hammer-balance-curl stab-wrist-pronation-control stab-supinated-preacher-control stab-farmers-balance-march stab-half-kneel-cable-curl stab-suspension-dip-support');
view(38, 8, 'stab-single-arm-cable-press');
view(38, 14, 'stab-single-arm-floor-press');
view(30, 9, 'stab-kb-halo-kneel');
view(54, 14, 'stab-mcgill-curlup');
view(54, 9, 'stab-suspension-fallout');
view(58, 12, 'stab-ball-hamstring-curl');
view(132, 9, 'stab-suspension-y-fly');
view(132, 8, 'stab-sl-cable-row');
view(48, 11, 'stab-plank-shoulder-tap stab-pushup-plus-control stab-renegade-row stab-dead-bug stab-bird-dog stab-bear-hover-tap stab-neck-chin-tuck stab-stir-the-pot stab-suspension-pushup stab-half-turkish-getup');
view(22, 9, 'stab-cuff-90-90-control stab-leaning-side-raise-control stab-suitcase-carry stab-pallof-press stab-side-plank-star stab-copenhagen-march stab-banded-monster-walk stab-cossack-control stab-band-neck-control stab-windmill-kb stab-pallof-overhead-raise');
view(128, 9, 'stab-scap-wall-slide stab-band-serratus-wall-walk');
view(18, 8, 'stab-runner-hip-hike');
view(52, 8, 'stab-banded-runner-march');
view(56, 12, 'stab-swimmer-flutter-plank stab-quadruped-neck-nod');
view(48, 12, 'stab-prone-swimmer-stroke');
view(52, 12, 'stab-ball-plank-saw');
view(28, 8, 'stab-kb-rack-march');
view(140, 7, 'stab-scapular-pullup stab-half-kneeling-pulldown stab-staggered-single-row stab-prone-ytw-control stab-single-calf-balance');
view(56, 8, 'stab-triceps-split-overhead stab-kneeling-hip-flexor-march stab-single-leg-rdl stab-star-reach stab-single-leg-bridge-march stab-bulgarian-tempo stab-slider-hamstring-control stab-tibialis-balance-rock stab-reverse-nordic-control stab-seated-soleus-balance stab-offset-rack-split-squat stab-hamstring-walkout stab-tiptoe-balance-reach stab-adductor-bridge-march');
view(38, 10, 'iso-incline-press-hold iso-pushup-bottom-hold iso-pec-fly-stretch-hold iso-ohp-mid-hold iso-serratus-protract-hold iso-dip-mid-hold iso-biceps-90-hold iso-preacher-short-hold iso-hammer-90-hold iso-dead-hang-grip iso-reverse-wrist-hold iso-pin-bench-press iso-overhead-pin-press');
view(44, 7, 'iso-overcoming-biceps-curl');
view(52, 8, 'iso-pin-back-squat');
view(60, 8, 'iso-inverted-row-hold');
view(124, 9, 'iso-wall-serratus-push');
view(138, 9, 'iso-prone-t-hold');
view(138, 7, 'iso-deficit-calf-stretch-hold');
view(56, 12, 'iso-heel-dig-hamstring');
view(48, 8, 'iso-single-leg-wall-sit');
view(52, 8, 'iso-hip-flexor-strap-pull');
view(54, 14, 'iso-swimmer-streamline-hold');
view(56, 8, 'iso-straight-arm-lat-hold iso-split-squat-soleus-hold');
view(52, 12, 'iso-cyclist-aero-plank');
view(24, 8, 'iso-sumo-squat-adductor-hold');
view(28, 8, 'iso-lateral-neck-wall-push');
view(22, 9, 'iso-lateral-raise-hold iso-cuff-er-hold iso-cuff-ir-hold iso-side-plank-hold iso-pallof-static-hold iso-glute-med-wall-push iso-copenhagen-hold iso-wall-lateral-push');
view(118, 8, 'iso-achilles-wall-push');
view(142, 7, 'iso-flexed-arm-hang iso-lat-pulldown-hold iso-mid-trap-row-hold iso-prone-y-hold iso-reverse-fly-hold iso-achilles-standing-hold iso-single-bent-calf-hold iso-scapular-depression-hold');
view(56, 8, 'iso-overhead-triceps-hold iso-imtp-shrug-hold iso-sorensen-back-hold iso-neck-extension-hold iso-neck-flexion-hold iso-rkc-plank iso-hollow-body-hold iso-lsit-hold iso-spanish-squat iso-split-squat-hold iso-leg-ext-60-hold iso-glute-bridge-hold iso-hamstring-bridge-hold iso-nordic-catch-hold iso-soleus-seated-hold iso-tibialis-dorsiflex-hold iso-cable-tibialis-hold iso-banded-hip-flexor-hold iso-seated-leg-curl-hold iso-knee-height-deadlift-hold iso-skull-crusher-mid-hold iso-adductor-ball-squeeze iso-overcoming-barbell-row');
// Mobility exercise camera angles
view(32, 22, 'mob-90-90-hip-switches mob-90-90-trail-lift mob-active-pigeon-liftoff');
view(26, 24, 'mob-thoracic-open-book mob-sleeper-ir-pails');
view(56, 14, 'mob-thread-the-needle mob-segmental-cat-camel mob-wrist-flexor-rocks mob-wrist-extensor-rocks mob-crab-thoracic-reach');
view(36, 18, 'mob-frog-adductor-rocks');
view(54, 18, 'mob-prone-scorpion-opener mob-controlled-cobra');
view(28, 7, 'mob-shoulder-cars mob-active-chest-opener mob-neck-cars mob-cervical-chin-glide mob-lateral-side-bend-reach');
view(35, 8, 'mob-wall-pec-opener');
view(36, 10, 'mob-90-90-er-pails');
view(145, 7, 'mob-scapular-cars');
view(132, 9, 'mob-overhead-wall-slide');
view(62, 12, 'mob-bench-lat-opener mob-butchers-block-stretch mob-thoracic-bench-extension');
view(26, 10, 'mob-deep-squat-pry mob-deep-squat-sky-reach mob-dowel-forearm-rotation');
view(28, 10, 'mob-goblet-squat-pry');
view(18, 9, 'mob-cossack-shift');
view(62, 10, 'mob-jefferson-curl');
view(30, 18, 'mob-loaded-pancake mob-straddle-good-morning');
view(58, 14, 'mob-supine-active-leg-lower');
view(62, 8, 'mob-ankle-pails-rails mob-soleus-wall-drive mob-gastroc-active-pulse mob-kneeling-tibialis-rock');
view(62, 9, 'mob-banded-ankle-glide');
view(44, 12, 'mob-banded-hip-distraction');
view(58, 9, 'mob-active-couch-stretch mob-worlds-greatest-stretch mob-reverse-nordic-reach');
view(56, 7, 'mob-biceps-extension-opener mob-overhead-triceps-opener');
view(52, 9, 'mob-wall-biceps-opener');
view(52, 12, 'mob-reverse-tabletop-bridge');
view(54, 11, 'mob-db-pullover-opener');
view(34, 10, 'mob-wall-angel-glide');
view(38, 10, 'mob-kneeling-wall-windmill');
view(32, 9, 'mob-hip-cars-standing mob-levator-scap-opener');
view(34, 18, 'mob-shin-box-hip-extension');
view(32, 12, 'mob-hip-airplane');
view(28, 16, 'mob-kneeling-adductor-rock');
view(56, 10, 'mob-elephant-walk mob-half-kneeling-quad-pull mob-banded-shoulder-distraction mob-hamstring-pails-rails mob-big-toe-kneeling-rock');
view(56, 12, 'mob-seated-pike-liftoff');
view(36, 12, 'mob-ankle-cars');
view(60, 9, 'mob-slant-gastroc-rock');
view(48, 8, 'mob-dowel-pass-through');
view(44, 24, 'mob-prone-swimmer-hover mob-supine-iron-cross');
view(26, 20, 'mob-kb-arm-bar');
view(32, 14, 'mob-wrist-cars');
view(36, 9, 'mob-streamline-wall-reach');
view(34, 18, 'mob-sleeper-er-liftoff');
view(56, 12, 'mob-prayer-thoracic-opener');
view(44, 10, 'mob-kneeling-psoas-reach');
view(34, 12, 'mob-seated-piriformis-rock');
view(58, 12, 'mob-banded-hamstring-floss');
view(56, 11, 'mob-calf-down-dog-pedal');
view(28, 9, 'mob-upper-trap-nerve-glide');

export const EXERCISES = {};
const parse = (s) => (s ? s.split(' ').map((x) => { const [m, v] = x.split(':'); return [m, +v]; }) : []);
const add = (cat) => (id, name, gear, move, args, helpers, dose, rest, why, cues, mistakes) => {
  EXERCISES[id] = { id, name, gear, cat, mod: 'strength', liveMode: 'rep', meta: null, move: [move, args], load: Object.fromEntries(parse(helpers)), dose, rest, why, cues: cues.map((c) => { const [at, text] = c.split('|'); return { at, text }; }), mistakes };
};
const addMod = (mod, cat, id, name, gear, move, args, scores, dose, rest, liveMode, meta, why, cues, mistakes) => {
  EXERCISES[id] = { id, name, gear, cat, mod, liveMode, meta, move: [move, args], load: Object.fromEntries(parse(scores)), dose, rest, why, cues: cues.map((c) => { const [at, text] = c.split('|'); return { at, text }; }), mistakes };
};
push(add('Push')); pull(add('Pull')); legs(add('Legs')); core(add('Core')); modal(addMod); mobility(addMod);

/** Exercises that train the same thing in nearly the same way: shown together under “Similar exercises”. */
const FAMILIES = [
  'barbell-bench-press wide-grip-bench flat-db-bench-press smith-bench-press machine-chest-press decline-bench-press decline-db-press machine-decline-press',
  'close-grip-bench reverse-grip-bench neutral-db-press db-floor-press barbell-floor-press',
  'incline-barbell-press incline-db-press single-arm-incline-db-press smith-incline-press machine-incline-press kneeling-landmine-chest-press',
  'pec-deck seated-cable-fly cable-crossover single-arm-cable-fly low-to-high-cable-fly incline-cable-fly db-fly incline-db-fly ring-chest-fly standing-cable-press',
  'push-up wide-push-up weighted-push-up incline-push-up knee-push-up deficit-push-up decline-push-up diamond-push-up push-up-plus cable-serratus-punch supine-db-serratus-punch',
  'weighted-chest-dip weighted-triceps-dip ring-dip scapular-dip assisted-dip dip-machine bench-dip',
  'seated-db-ohp standing-db-press half-kneeling-db-ohp machine-shoulder-press smith-shoulder-press arnold-press kettlebell-press kb-clean-and-press landmine-press',
  'standing-barbell-ohp seated-barbell-ohp z-press push-press handstand-push-up pike-push-up',
  'cable-lateral-raise cross-cable-lateral-raise behind-back-lateral-raise db-lateral-raise incline-side-lying-lateral-raise seated-lateral-raise machine-lateral-raise leaning-lateral-raise lu-raise cable-upright-row barbell-upright-row',
  'cable-front-raise db-front-raise plate-front-raise',
  'reverse-pec-deck cable-rear-delt-fly single-arm-cable-rear-delt bent-over-reverse-fly incline-reverse-fly powell-raise barbell-rear-delt-row band-pull-apart cable-face-pull suspension-face-pull incline-y-raise cable-y-raise prone-trap-3-raise prone-w-raise',
  'side-lying-external-rotation band-external-rotation cable-external-rotation cable-external-rotation-90 seated-external-rotation prone-90-90-db-er cuban-rotation band-internal-rotation cable-internal-rotation cable-internal-rotation-90',
  'pull-up wide-pull-up weighted-pull-up towel-pull-up chin-up weighted-chin-up neutral-pull-up assisted-pull-up scapular-pull-up',
  'neutral-lat-pulldown wide-lat-pulldown mag-pulldown reverse-grip-pulldown single-arm-cable-pulldown kneeling-single-arm-pulldown',
  'straight-arm-pulldown single-arm-straight-arm-pulldown cable-swim-pull cable-pullover machine-pullover db-pullover',
  'barbell-row underhand-row pendlay-row smith-row db-bent-over-row t-bar-row db-row gorilla-row meadows-row renegade-row',
  'chest-supported-row kelso-shrug incline-db-row wide-incline-db-row seal-row chest-supported-t-bar machine-row machine-high-row',
  'seated-cable-row single-arm-cable-row underhand-cable-row seated-cable-row-wide high-cable-row', 'inverted-row suspension-row',
  'barbell-shrug overhead-barbell-shrug dumbbell-shrug single-arm-db-shrug trap-bar-shrug smith-shrug cable-shrug kettlebell-high-pull snatch-grip-high-pull hang-power-clean', 'farmers-walk suitcase-carry plate-pinch-carry overhead-carry dead-hang',
  'barbell-curl ez-bar-curl drag-curl db-curl seated-db-curl cable-curl high-cable-curl incline-db-curl bayesian-cable-curl',
  'preacher-curl machine-preacher-curl db-preacher-curl spider-curl concentration-curl',
  'db-hammer-curl incline-hammer-curl hammer-preacher-curl cable-hammer-curl cross-body-hammer-curl zottman-curl reverse-barbell-curl reverse-ez-curl cable-reverse-curl',
  'barbell-wrist-curl cable-wrist-curl behind-back-wrist-curl db-wrist-curl', 'reverse-wrist-curl barbell-reverse-wrist-curl cable-reverse-wrist-curl db-radial-deviation wrist-roller',
  'cable-triceps-pushdown rope-pushdown single-arm-pushdown reverse-grip-pushdown cross-cable-extension machine-triceps-ext triceps-kickback cable-triceps-kickback',
  'overhead-cable-ext katana-cable-ext seated-db-overhead-ext ez-overhead-extension single-arm-overhead-extension pjr-pullover', 'incline-skull-crusher skull-crusher db-skull-crusher bodyweight-skull-crusher jm-press',
  'high-bar-back-squat low-bar-squat box-squat barbell-front-squat double-kb-front-squat barbell-overhead-squat zercher-squat smith-squat',
  'goblet-squat heel-elevated-squat landmine-squat db-squat sumo-db-squat thruster bodyweight-squat pistol-squat wall-sit',
  'hack-squat pendulum-squat belt-squat leg-press seated-leg-press low-foot-leg-press high-foot-leg-press single-leg-press', 'leg-extension single-leg-extension seated-cable-leg-extension banded-tke sissy-squat-machine spanish-squat reverse-nordic',
  'bulgarian-split-squat atg-split-squat db-lunge deficit-split-squat smith-split-squat step-up poliquin-step-up eccentric-step-down skater-squat', 'walking-lunge reverse-lunge barbell-reverse-lunge bodyweight-lunge curtsy-lunge lateral-lunge cossack-squat sled-push reverse-sled-drag',
  'barbell-rdl db-rdl smith-rdl b-stance-rdl stiff-leg-deadlift single-leg-rdl landmine-single-leg-rdl barbell-good-morning seated-good-morning cable-pull-through kettlebell-swing',
  'conventional-deadlift trap-bar-deadlift sumo-deadlift snatch-grip-deadlift deficit-deadlift kettlebell-deadlift suitcase-deadlift rack-pull',
  'back-extension-45 single-leg-back-extension glute-back-extension back-extension-machine reverse-hyper superman bird-dog',
  'seated-leg-curl single-leg-seated-curl lying-leg-curl single-leg-lying-leg-curl standing-cable-leg-curl nordic-curl glute-ham-raise slider-leg-curl',
  'barbell-hip-thrust hip-thrust-machine single-leg-hip-thrust b-stance-hip-thrust barbell-glute-bridge glute-bridge single-leg-glute-bridge frog-pump', 'glute-machine cable-glute-kickback donkey-kick fire-hydrant',
  'machine-hip-abduction cable-hip-abduction seated-band-hip-abduction side-lying-hip-abduction banded-side-walk clamshell', 'machine-hip-adduction cable-hip-adduction copenhagen-plank copenhagen-adduction-raise side-lying-adduction',
  'cable-knee-drive seated-hip-flexor-lift kb-psoas-march',
  'standing-calf-raise standing-barbell-calf-raise standing-db-calf-raise donkey-calf-raise smith-calf-raise leg-press-calf-raise single-leg-leg-press-calf single-leg-calf-raise bodyweight-calf-raise', 'seated-calf-raise single-leg-seated-calf-raise seated-db-calf-raise bent-knee-calf-raise bent-knee-standing-calf-raise', 'tib-bar-raise cable-dorsiflexion band-dorsiflexion kettlebell-shin-raise seated-db-tibialis-raise standing-tib-raise seated-shin-raise weighted-heel-walk',
  'kneeling-cable-crunch standing-cable-crunch machine-crunch weighted-decline-crunch decline-sit-up ghd-sit-up sit-up crunch table-top-crunch bicycle-crunch',
  'hanging-leg-raise toes-to-bar hanging-knee-raise weighted-hanging-knee-raise hanging-oblique-raise captains-chair-raise captains-chair-leg-raise lying-leg-raise flutter-kicks',
  'incline-reverse-crunch reverse-crunch garhammer-raise cable-reverse-crunch dragon-flag', 'ab-wheel-rollout barbell-rollout standing-ab-wheel-rollout body-saw-plank plank weighted-plank long-lever-plank bear-plank hollow-hold v-up l-sit dead-bug mountain-climber',
  'side-plank side-plank-dips side-plank-leg-raise side-bend cable-side-bend side-bend-45',
  'cable-woodchopper half-kneeling-cable-chop half-kneeling-cable-lift low-high-woodchop cable-rotation landmine-rotation torso-rotation-machine cable-pallof-press russian-twist windshield-wipers hanging-windshield-wiper heel-taps', 'neck-curl band-neck-flexion neck-extension band-neck-extension cable-neck-extension band-lateral-neck neck-side-machine neck-harness',
  // Plyometrics families
  'plyo-countermovement-jump plyo-depth-jump plyo-box-jump plyo-tuck-jump plyo-hurdle-hop plyo-db-jump-squat plyo-trap-bar-jump plyo-kneeling-jump-up plyo-streamline-tuck-jump',
  'plyo-broad-jump plyo-single-leg-broad-jump plyo-staggered-broad-jump plyo-sprint-bound plyo-split-squat-jump plyo-switch-lunge-box plyo-sl-box-jump plyo-sl-altitude-drop',
  'plyo-skater-bound plyo-lateral-box-pushoff plyo-lateral-zigzag-hop',
  'plyo-pogo-hop plyo-single-leg-hop plyo-shin-snap-hop plyo-a-skip-drive plyo-ankle-drop-rebound',
  'plyo-kb-swing-speed plyo-kb-snatch-power plyo-medball-scoop-toss plyo-medball-back-throw plyo-back-ext-throw plyo-sl-bridge-hop',
  'plyo-clap-pushup plyo-incline-pushup plyo-medball-chest-pass plyo-supine-medball-throw plyo-plyo-dip-pop plyo-serratus-wall-rebound plyo-landmine-punch-throw',
  'plyo-medball-overhead-throw plyo-push-press-speed plyo-triceps-overhead-snap plyo-lateral-speed-swing',
  'plyo-explosive-pullup plyo-inverted-row-pop plyo-speed-cable-row plyo-band-swim-catch plyo-cable-lat-snap plyo-high-pull-shrug plyo-band-pull-snap plyo-prone-y-snap plyo-cuff-ball-drop plyo-cuff-wall-dribble plyo-neck-reactive-catch',
  'plyo-biceps-speed-curl plyo-hammer-cable-snap plyo-wrist-ball-catch plyo-plate-pinch-flip',
  'plyo-medball-slam plyo-medball-side-slam plyo-rotational-medball-throw plyo-half-kneeling-mb-pass plyo-explosive-vup plyo-medball-rotary-sit-toss plyo-mountain-sprint',
  // Stabilization families
  'stab-bottoms-up-kb-press stab-half-kneeling-landmine stab-waiters-walk stab-kb-halo-kneel stab-half-turkish-getup stab-windmill-kb',
  'stab-single-arm-db-bench stab-single-arm-floor-press stab-single-arm-cable-press stab-suspension-pushup stab-suspension-dip-support stab-pushup-plus-control',
  'stab-cuff-90-90-control stab-leaning-side-raise-control stab-scap-wall-slide stab-band-serratus-wall-walk stab-prone-ytw-control stab-suspension-y-fly stab-triceps-split-overhead',
  'stab-scapular-pullup stab-half-kneeling-pulldown stab-staggered-single-row stab-sl-cable-row stab-renegade-row stab-prone-swimmer-stroke',
  'stab-single-leg-curl-control stab-hammer-balance-curl stab-supinated-preacher-control stab-half-kneel-cable-curl stab-wrist-pronation-control',
  'stab-plank-shoulder-tap stab-bear-hover-tap stab-stir-the-pot stab-ball-plank-saw stab-suspension-fallout stab-dead-bug stab-swimmer-flutter-plank stab-mcgill-curlup stab-bird-dog',
  'stab-pallof-press stab-pallof-overhead-raise stab-side-plank-star stab-suitcase-carry stab-farmers-balance-march stab-kb-rack-march stab-copenhagen-march stab-kneeling-hip-flexor-march stab-banded-runner-march',
  'stab-single-leg-rdl stab-single-leg-bridge-march stab-adductor-bridge-march stab-slider-hamstring-control stab-hamstring-walkout stab-ball-hamstring-curl',
  'stab-star-reach stab-runner-hip-hike stab-bulgarian-tempo stab-offset-rack-split-squat stab-cossack-control stab-banded-monster-walk stab-reverse-nordic-control',
  'stab-single-calf-balance stab-tiptoe-balance-reach stab-seated-soleus-balance stab-tibialis-balance-rock',
  'stab-neck-chin-tuck stab-band-neck-control stab-quadruped-neck-nod',
  // Isometrics families
  'iso-incline-press-hold iso-pushup-bottom-hold iso-pec-fly-stretch-hold iso-pin-bench-press iso-serratus-protract-hold iso-wall-serratus-push',
  'iso-ohp-mid-hold iso-overhead-pin-press iso-lateral-raise-hold iso-wall-lateral-push iso-cuff-er-hold iso-cuff-ir-hold',
  'iso-dip-mid-hold iso-overhead-triceps-hold iso-skull-crusher-mid-hold',
  'iso-flexed-arm-hang iso-lat-pulldown-hold iso-straight-arm-lat-hold iso-scapular-depression-hold iso-mid-trap-row-hold iso-inverted-row-hold iso-overcoming-barbell-row iso-prone-y-hold iso-prone-t-hold iso-reverse-fly-hold',
  'iso-imtp-shrug-hold iso-knee-height-deadlift-hold iso-sorensen-back-hold iso-swimmer-streamline-hold iso-neck-extension-hold iso-neck-flexion-hold iso-lateral-neck-wall-push',
  'iso-biceps-90-hold iso-preacher-short-hold iso-hammer-90-hold iso-overcoming-biceps-curl iso-dead-hang-grip iso-reverse-wrist-hold',
  'iso-rkc-plank iso-cyclist-aero-plank iso-hollow-body-hold iso-lsit-hold iso-side-plank-hold iso-pallof-static-hold iso-banded-hip-flexor-hold iso-hip-flexor-strap-pull',
  'iso-spanish-squat iso-single-leg-wall-sit iso-pin-back-squat iso-split-squat-hold iso-split-squat-soleus-hold iso-leg-ext-60-hold',
  'iso-glute-bridge-hold iso-glute-med-wall-push iso-copenhagen-hold iso-adductor-ball-squeeze iso-sumo-squat-adductor-hold',
  'iso-hamstring-bridge-hold iso-nordic-catch-hold iso-seated-leg-curl-hold iso-heel-dig-hamstring',
  'iso-achilles-standing-hold iso-achilles-wall-push iso-deficit-calf-stretch-hold iso-soleus-seated-hold iso-single-bent-calf-hold iso-tibialis-dorsiflex-hold iso-cable-tibialis-hold',
  // Mobility families
  'mob-90-90-hip-switches mob-90-90-trail-lift mob-active-pigeon-liftoff mob-seated-piriformis-rock mob-hip-cars-standing mob-shin-box-hip-extension mob-hip-airplane mob-banded-hip-distraction',
  'mob-thoracic-open-book mob-thread-the-needle mob-segmental-cat-camel mob-prone-scorpion-opener mob-kneeling-wall-windmill mob-thoracic-bench-extension mob-prayer-thoracic-opener',
  'mob-shoulder-cars mob-scapular-cars mob-overhead-wall-slide mob-streamline-wall-reach mob-sleeper-ir-pails mob-sleeper-er-liftoff mob-90-90-er-pails mob-prone-swimmer-hover mob-wall-angel-glide mob-dowel-pass-through',
  'mob-wall-pec-opener mob-active-chest-opener mob-bench-lat-opener mob-kb-arm-bar mob-butchers-block-stretch mob-banded-shoulder-distraction mob-db-pullover-opener',
  'mob-deep-squat-pry mob-goblet-squat-pry mob-cossack-shift mob-deep-squat-sky-reach mob-kneeling-adductor-rock',
  'mob-jefferson-curl mob-loaded-pancake mob-straddle-good-morning mob-supine-active-leg-lower mob-banded-hamstring-floss mob-elephant-walk mob-seated-pike-liftoff mob-hamstring-pails-rails',
  'mob-ankle-pails-rails mob-banded-ankle-glide mob-soleus-wall-drive mob-gastroc-active-pulse mob-calf-down-dog-pedal mob-kneeling-tibialis-rock mob-ankle-cars mob-slant-gastroc-rock mob-big-toe-kneeling-rock',
  'mob-active-couch-stretch mob-kneeling-psoas-reach mob-worlds-greatest-stretch mob-frog-adductor-rocks mob-reverse-nordic-reach mob-half-kneeling-quad-pull',
  'mob-biceps-extension-opener mob-overhead-triceps-opener mob-wall-biceps-opener mob-reverse-tabletop-bridge',
  'mob-wrist-flexor-rocks mob-wrist-extensor-rocks mob-wrist-cars mob-dowel-forearm-rotation',
  'mob-neck-cars mob-cervical-chin-glide mob-levator-scap-opener mob-upper-trap-nerve-glide',
  'mob-crab-thoracic-reach mob-controlled-cobra mob-lateral-side-bend-reach mob-supine-iron-cross',
].map((s) => s.split(' '));
export const similar = (id) => (FAMILIES.find((f) => f.includes(id)) || []).filter((x) => x !== id);
/** Near twins of an exercise that is already listed. Left out of the rankings, so a top 10 stays ten real choices. */
const TWINS = new Set(('smith-bench-press assisted-dip neutral-pull-up underhand-row reverse-lunge smith-split-squat db-rdl hip-thrust-machine hanging-knee-raise '
  + 'wide-grip-bench neutral-db-press decline-db-press machine-decline-press single-arm-cable-fly seated-barbell-ohp seated-lateral-raise barbell-upright-row single-arm-pushdown db-skull-crusher single-arm-overhead-extension '
  + 'wide-pull-up weighted-pull-up weighted-chin-up mag-pulldown single-arm-cable-row underhand-cable-row smith-row db-bent-over-row trap-bar-shrug smith-shrug seated-db-curl db-preacher-curl hammer-preacher-curl reverse-barbell-curl barbell-reverse-wrist-curl '
  + 'low-bar-squat low-foot-leg-press high-foot-leg-press single-leg-press single-leg-extension single-leg-seated-curl barbell-reverse-lunge deficit-split-squat b-stance-hip-thrust barbell-glute-bridge smith-rdl deficit-deadlift '
  + 'captains-chair-leg-raise toes-to-bar cable-side-bend side-plank-dips').split(' '));

/** True when an exercise belongs to the selected modality (string or array of 1–5 modalities). */
export function inMods(ex, mods) {
  if (!mods || mods === 'all') return true;
  return normMods(mods).includes(ex.mod);
}

/** The exercises that can appear in a ranking (optionally filtered by 1–5 modalities). */
export function ranked(mods) {
  if (!mods || mods === 'all') return Object.values(EXERCISES).filter((e) => !TWINS.has(e.id));
  const allow = new Set(normMods(mods));
  return Object.values(EXERCISES).filter((e) => !TWINS.has(e.id) && allow.has(e.mod));
}
/** Per muscle: strength exercise ids, best first (backwards-compatible default). */
export const RANK = {};
/** Per modality -> per muscle: exercise ids, best first. */
export const RANK_BY_MOD = Object.fromEntries(MODALITY_IDS.map((k) => [k, {}]));
for (const m of MUSCLE_IDS) for (const [id, v] of parse(SCORE[m])) { if (!EXERCISES[id]) throw new Error(`Unknown exercise ${id}`); EXERCISES[id].load[m] = v; }
for (const mod of MODALITY_IDS) {
  const pool = ranked(mod);
  for (const m of MUSCLE_IDS) {
    let list = pool.filter((e) => e.load[m] >= 50).sort((a, b) => b.load[m] - a.load[m]);
    if (list.length < 2) list = pool.filter((e) => e.load[m] > 0).sort((a, b) => b.load[m] - a.load[m]);
    RANK_BY_MOD[mod][m] = list.slice(0, 10).map((e) => e.id);
  }
}
for (const m of MUSCLE_IDS) RANK[m] = RANK_BY_MOD.strength[m];

/**
 * Top exercises (up to 10) for muscle `m` across 1–5 selected modalities.
 * - Single modality: exact sorted list for that modality.
 * - Multiple modalities: tier-balanced interleaving so Top 3 and Top 10 represent
 *   the strongest exercises from every selected modality without one crowding out others.
 */
export function rankFor(m, mods = 'strength') {
  const active = normMods(mods);
  if (active.length === 1) return (RANK_BY_MOD[active[0]] || RANK_BY_MOD.strength)[m] || [];
  const lists = active.map((k) => RANK_BY_MOD[k]?.[m] || []);
  const out = [];
  const seen = new Set();
  const scoreOf = (id) => EXERCISES[id]?.load[m] || 0;
  // Pass 1: Tier 0 (#1 of each chosen modality) so every selected modality appears right away
  const firsts = lists.map((l) => l[0]).filter((id) => id && !seen.has(id)).sort((a, b) => scoreOf(b) - scoreOf(a));
  for (const id of firsts) { if (out.length < 10) { seen.add(id); out.push(id); } }
  // Pass 2: High-relevance exercises (>= 75) interleaved cleanly across selected modalities
  const strong = lists.map((l) => l.slice(1).filter((id) => scoreOf(id) >= 75));
  const maxStrong = Math.max(0, ...strong.map((l) => l.length));
  for (let t = 0; t < maxStrong && out.length < 10; t++) {
    const batch = strong.map((l) => l[t]).filter((id) => id && !seen.has(id)).sort((a, b) => scoreOf(b) - scoreOf(a));
    for (const id of batch) { if (out.length < 10) { seen.add(id); out.push(id); } }
  }
  // Pass 3: Fill remaining slots up to 10 by interleaving remaining candidates
  const rest = lists.map((l) => l.slice(1).filter((id) => !seen.has(id)));
  const maxRest = Math.max(0, ...rest.map((l) => l.length));
  for (let t = 0; t < maxRest && out.length < 10; t++) {
    const batch = rest.map((l) => l[t]).filter((id) => id && !seen.has(id)).sort((a, b) => scoreOf(b) - scoreOf(a));
    for (const id of batch) { if (out.length < 10) { seen.add(id); out.push(id); } }
  }
  return out;
}

/** Minimum load score for an exercise to appear in "All exercises" for a muscle. */
export const SIGNIFICANT_MIN = 60;

/**
 * All significant non-twin exercises (load[m] >= minScore) for muscle `m` across 1–5 modalities.
 * - Single modality: sorted descending by score.
 * - Multiple modalities: exact same 3-pass tier-balanced interleaving as rankFor(), uncapped.
 */
export function rankAllFor(m, mods = 'strength', minScore = SIGNIFICANT_MIN) {
  const active = normMods(mods);
  const forMod = (k) => ranked(k).filter((e) => (e.load[m] || 0) >= minScore).sort((a, b) => b.load[m] - a.load[m]).map((e) => e.id);
  if (active.length === 1) return forMod(active[0]);
  const lists = active.map(forMod);
  const out = [];
  const seen = new Set();
  const scoreOf = (id) => EXERCISES[id]?.load[m] || 0;
  // Pass 1: Tier 0 (#1 of each chosen modality)
  const firsts = lists.map((l) => l[0]).filter((id) => id && !seen.has(id)).sort((a, b) => scoreOf(b) - scoreOf(a));
  for (const id of firsts) { seen.add(id); out.push(id); }
  // Pass 2: High-relevance exercises (>= 75) interleaved across selected modalities
  const strong = lists.map((l) => l.slice(1).filter((id) => scoreOf(id) >= 75));
  const maxStrong = Math.max(0, ...strong.map((l) => l.length));
  for (let t = 0; t < maxStrong; t++) {
    const batch = strong.map((l) => l[t]).filter((id) => id && !seen.has(id)).sort((a, b) => scoreOf(b) - scoreOf(a));
    for (const id of batch) { seen.add(id); out.push(id); }
  }
  // Pass 3: Remaining significant exercises (>= minScore) interleaved across selected modalities
  const rest = lists.map((l) => l.slice(1).filter((id) => !seen.has(id)));
  const maxRest = Math.max(0, ...rest.map((l) => l.length));
  for (let t = 0; t < maxRest; t++) {
    const batch = rest.map((l) => l[t]).filter((id) => id && !seen.has(id)).sort((a, b) => scoreOf(b) - scoreOf(a));
    for (const id of batch) { seen.add(id); out.push(id); }
  }
  return out;
}
/** Clinical, anatomical & modality search tags (indexed by Library search & emitted in api/v1). */
const TAGS = {
  // Plyometrics
  'plyo-countermovement-jump': ['cmj', 'vertical jump', 'rfd', 'ssc'],
  'plyo-depth-jump': ['rsi', 'reactive strength', 'achilles', 'fast ssc'],
  'plyo-box-jump': ['vertical jump', 'low impact', 'box'],
  'plyo-broad-jump': ['horizontal power', 'sprint', 'long jump'],
  'plyo-skater-bound': ['agility', 'cutting', 'lateral', 'acl'],
  'plyo-pogo-hop': ['achilles', 'stiffness', 'running', 'fast ssc'],
  'plyo-single-leg-hop': ['achilles', 'running', 'ankle', 'fast ssc'],
  'plyo-shin-snap-hop': ['shin splints', 'dorsiflexion', 'running'],
  'plyo-sprint-bound': ['sprinting', 'hamstring', 'stride', 'speed'],
  'plyo-sl-altitude-drop': ['acl', 'deceleration', 'landing', 'knee stability'],
  'plyo-sl-box-jump': ['unilateral jump', 'acl', 'vertical'],
  'plyo-sl-bridge-hop': ['hamstring', 'reactive', 'sprint'],
  'plyo-db-jump-squat': ['loaded jump', 'power', 'slow ssc'],
  'plyo-trap-bar-jump': ['hex bar jump', 'loaded power', 'rfd'],
  'plyo-medball-back-throw': ['triple extension', 'track', 'ballistic'],
  'plyo-supine-medball-throw': ['bench throw', 'ballistic push'],
  'plyo-medball-rotary-sit-toss': ['abs power', 'med ball', 'trunk flexion'],
  'plyo-rotational-medball-throw': ['rotational power', 'tennis', 'golf', 'baseball'],
  'plyo-cuff-ball-drop': ['rotator cuff', 'throwing', 'shoulder rehab'],
  'plyo-cuff-wall-dribble': ['rotator cuff', 'overhead', 'throwing'],
  'plyo-serratus-wall-rebound': ['scapular winging', 'serratus', 'shoulder'],
  'plyo-hurdle-hop': ['fast ssc', 'reactive', 'track'],
  'plyo-lateral-box-pushoff': ['cutting', 'agility', 'padel', 'football'],
  'plyo-lateral-zigzag-hop': ['cutting', 'agility', 'ankle'],
  'plyo-kb-snatch-power': ['kettlebell', 'rfd', 'hip hinge'],
  'plyo-neck-reactive-catch': ['whiplash', 'combat', 'concussion prevention'],
  // Stabilization
  'stab-mcgill-curlup': ['mcgill', 'big 3', 'lower back', 'spine rehab'],
  'stab-bird-dog': ['mcgill', 'big 3', 'lower back', 'spine rehab', 'multifidus'],
  'stab-side-plank-star': ['mcgill', 'big 3', 'glute med', 'lateral core'],
  'stab-pallof-press': ['anti-rotation', 'core', 'lower back'],
  'stab-pallof-overhead-raise': ['anti-extension', 'anti-rotation', 'core'],
  'stab-dead-bug': ['anti-extension', 'lower back', 'pelvic tilt'],
  'stab-stir-the-pot': ['mcgill', 'swiss ball', 'anti-extension'],
  'stab-suspension-fallout': ['trx', 'rings', 'anti-extension', 'rollout'],
  'stab-suspension-y-fly': ['trx', 'rings', 'posture', 'scapular'],
  'stab-suspension-pushup': ['trx', 'rings', 'rotator cuff'],
  'stab-suspension-dip-support': ['rings', 'rto', 'gymnastics', 'shoulder'],
  'stab-half-turkish-getup': ['tgu', 'turkish get up', 'kettlebell', 'rotator cuff'],
  'stab-windmill-kb': ['kettlebell', 't-spine', 'obliques', 'shoulder'],
  'stab-kb-halo-kneel': ['kettlebell', 'rotator cuff', 'shoulder warm-up'],
  'stab-bottoms-up-kb-press': ['rotator cuff', 'shoulder rehab', 'grip'],
  'stab-cuff-90-90-control': ['rotator cuff', 'impingement', 'overhead'],
  'stab-scap-wall-slide': ['scapular winging', 'posture', 'impingement'],
  'stab-pushup-plus-control': ['scapular winging', 'serratus'],
  'stab-copenhagen-march': ['groin', 'adductor', 'soccer', 'football'],
  'stab-star-reach': ['acl', 'vmo', 'knee rehab', 'y-balance', 'ankle'],
  'stab-single-leg-rdl': ['ankle', 'balance', 'hamstring', 'running'],
  'stab-banded-monster-walk': ['acl', 'knee valgus', 'glute med', 'running'],
  'stab-tibialis-balance-rock': ['shin splints', 'knee rehab', 'running'],
  'stab-wrist-pronation-control': ['tennis elbow', 'golfer elbow', 'forearm rehab'],
  'stab-neck-chin-tuck': ['tech neck', 'posture', 'desk', 'cervical'],
  'stab-single-arm-cable-press': ['anti-rotation', 'unilateral chest'],
  'stab-single-arm-floor-press': ['shoulder friendly', 'anti-rotation'],
  'stab-ball-hamstring-curl': ['swiss ball', 'hamstring rehab', 'acl'],
  'stab-sl-cable-row': ['unilateral', 'balance', 'anti-rotation'],
  // Isometrics
  'iso-spanish-squat': ['wall sit', 'patellar', 'jumper knee', 'tendon rehab', 'quad tendon'],
  'iso-leg-ext-60-hold': ['patellar', 'jumper knee', 'tendon rehab', 'analgesia'],
  'iso-split-squat-hold': ['patellar', 'quad tendon', 'long length'],
  'iso-pin-back-squat': ['overcoming', 'rfd', 'maximal strength', 'vmo'],
  'iso-pin-bench-press': ['overcoming', 'sticking point', 'rfd'],
  'iso-overhead-pin-press': ['overcoming', 'sticking point', 'shoulder'],
  'iso-overcoming-barbell-row': ['overcoming', 'upper back', 'rfd'],
  'iso-overcoming-biceps-curl': ['overcoming', 'biceps tendon', 'elbow rehab'],
  'iso-achilles-standing-hold': ['achilles', 'tendinopathy', 'tendon rehab', 'running'],
  'iso-achilles-wall-push': ['achilles', 'overcoming', 'running', 'stiffness'],
  'iso-deficit-calf-stretch-hold': ['achilles', 'long length', 'calf'],
  'iso-soleus-seated-hold': ['achilles', 'soleus', 'running', 'tendon rehab'],
  'iso-single-bent-calf-hold': ['achilles', 'soleus', 'running'],
  'iso-tibialis-dorsiflex-hold': ['shin splints', 'tibialis', 'running'],
  'iso-cable-tibialis-hold': ['shin splints', 'tibialis', 'ankle'],
  'iso-copenhagen-hold': ['groin', 'adductor', 'tendon rehab', 'soccer'],
  'iso-adductor-ball-squeeze': ['groin', 'osteitis pubis', 'adductor rehab'],
  'iso-hamstring-bridge-hold': ['proximal hamstring', 'tendinopathy', 'running', 'rehab'],
  'iso-heel-dig-hamstring': ['hamstring strain', 'overcoming', 'rehab'],
  'iso-nordic-catch-hold': ['hamstring', 'acl', 'sprint'],
  'iso-seated-leg-curl-hold': ['long length', 'hamstring tendon'],
  'iso-cuff-er-hold': ['rotator cuff', 'impingement', 'shoulder rehab', 'tendon'],
  'iso-cuff-ir-hold': ['subscapularis', 'rotator cuff', 'shoulder rehab'],
  'iso-wall-lateral-push': ['supraspinatus', 'rotator cuff', 'overcoming', 'shoulder rehab'],
  'iso-wall-serratus-push': ['scapular winging', 'overcoming', 'serratus'],
  'iso-serratus-protract-hold': ['scapular winging', 'serratus'],
  'iso-reverse-wrist-hold': ['tennis elbow', 'lateral epicondylitis', 'tendon rehab'],
  'iso-dead-hang-grip': ['shoulder decompression', 'grip', 'climbing'],
  'iso-imtp-shrug-hold': ['imtp', 'overcoming', 'rfd', 'maximal force'],
  'iso-sorensen-back-hold': ['lower back', 'spine endurance', 'rehab'],
  'iso-rkc-plank': ['core', 'posterior pelvic tilt', 'anti-extension'],
  'iso-side-plank-hold': ['mcgill', 'big 3', 'lower back', 'obliques'],
  'iso-glute-med-wall-push': ['gluteal tendinopathy', 'hip rehab', 'running'],
  'iso-prone-t-hold': ['posture', 'rear delt', 'scapular'],
  'iso-inverted-row-hold': ['upper back', 'posture', 'bodyweight'],
  // Mobility
  'mob-90-90-hip-switches': ['hip mobility', 'internal rotation', 'cars', 'squat depth'],
  'mob-90-90-trail-lift': ['hip internal rotation', 'frc', 'end range'],
  'mob-active-pigeon-liftoff': ['pigeon', 'pails', 'rails', 'hip external rotation', 'piriformis'],
  'mob-hip-cars-standing': ['cars', 'frc', 'hip capsule', 'warm-up'],
  'mob-shin-box-hip-extension': ['90/90', 'hip mobility', 'warm-up'],
  'mob-hip-airplane': ['hip rotation', 'single leg', 'running', 'warm-up'],
  'mob-banded-hip-distraction': ['hip impingement', 'fai', 'capsule', 'squat depth', 'mulligan'],
  'mob-thoracic-open-book': ['t-spine', 'desk', 'posture', 'upper back'],
  'mob-thread-the-needle': ['t-spine', 'desk', 'posture', 'shoulder'],
  'mob-segmental-cat-camel': ['spine', 'lower back', 'warm-up', 'desk'],
  'mob-kneeling-wall-windmill': ['t-spine', 'overhead', 'desk', 'posture'],
  'mob-thoracic-bench-extension': ['t-spine', 'desk', 'posture', 'overhead'],
  'mob-shoulder-cars': ['cars', 'frc', 'rotator cuff', 'warm-up'],
  'mob-scapular-cars': ['cars', 'frc', 'scapular', 'posture', 'warm-up'],
  'mob-sleeper-ir-pails': ['pails', 'rails', 'internal rotation', 'rotator cuff', 'throwing'],
  'mob-90-90-er-pails': ['pails', 'rails', 'external rotation', 'rotator cuff', 'overhead'],
  'mob-wall-angel-glide': ['posture', 'desk', 'scapular', 'overhead'],
  'mob-dowel-pass-through': ['dislocates', 'overhead', 'warm-up', 'snatch'],
  'mob-prone-swimmer-hover': ['frc', 'rotator cuff', 'end range', 'overhead'],
  'mob-kb-arm-bar': ['kettlebell', 'rotator cuff', 't-spine'],
  'mob-butchers-block-stretch': ['overhead', 'front rack', 'lats', 'triceps'],
  'mob-banded-shoulder-distraction': ['capsule', 'overhead', 'lats', 'impingement'],
  'mob-db-pullover-opener': ['loaded stretch', 't-spine', 'lats'],
  'mob-deep-squat-pry': ['squat depth', 'ankle', 'hips', 'groin'],
  'mob-goblet-squat-pry': ['kettlebell', 'squat depth', 'ankle', 'loaded stretch'],
  'mob-cossack-shift': ['groin', 'adductors', 'hip mobility'],
  'mob-jefferson-curl': ['loaded stretch', 'hamstrings', 'spine', 'flexibility'],
  'mob-loaded-pancake': ['straddle', 'groin', 'hamstrings', 'loaded stretch'],
  'mob-hamstring-pails-rails': ['pails', 'rails', 'hamstrings', 'frc', 'flexibility'],
  'mob-elephant-walk': ['hamstrings', 'sciatic', 'nerve glide', 'warm-up'],
  'mob-ankle-pails-rails': ['pails', 'rails', 'ankle', 'squat depth', 'dorsiflexion'],
  'mob-banded-ankle-glide': ['mulligan', 'ankle impingement', 'squat depth', 'dorsiflexion'],
  'mob-ankle-cars': ['cars', 'frc', 'ankle', 'sprain prevention', 'warm-up'],
  'mob-big-toe-kneeling-rock': ['big toe', 'plantar fasciitis', 'running', 'foot'],
  'mob-active-couch-stretch': ['couch stretch', 'desk', 'hip flexor', 'anterior pelvic tilt'],
  'mob-worlds-greatest-stretch': ['wgs', 'warm-up', 'full body', 't-spine'],
  'mob-wrist-cars': ['cars', 'frc', 'wrist', 'warm-up'],
  'mob-wrist-flexor-rocks': ['handstand', 'front rack', 'wrist'],
  'mob-wrist-extensor-rocks': ['tennis elbow', 'wrist', 'forearm'],
  'mob-reverse-tabletop-bridge': ['biceps', 'anterior shoulder', 'desk', 'posture'],
  'mob-neck-cars': ['cars', 'frc', 'neck', 'desk', 'warm-up'],
  'mob-cervical-chin-glide': ['tech neck', 'desk', 'posture'],
  'mob-levator-scap-opener': ['desk', 'stiff neck', 'upper trap'],
  // Key Strength clinical/athletic aliases
  'spanish-squat': ['patellar', 'jumper knee', 'vmo', 'quad tendon'],
  'poliquin-step-up': ['vmo', 'knees over toes', 'atg', 'patellar'],
  'atg-split-squat': ['knees over toes', 'atg', 'vmo', 'hip flexor'],
  'nordic-curl': ['hamstring', 'acl', 'sprint', 'eccentric'],
  'copenhagen-plank': ['groin', 'adductor', 'soccer'],
  'copenhagen-adduction-raise': ['groin', 'adductor', 'soccer'],
  'tib-bar-raise': ['shin splints', 'knees over toes', 'atg'],
  'band-dorsiflexion': ['shin splints', 'ankle', 'rehab'],
  'reverse-nordic': ['knees over toes', 'atg', 'rectus femoris'],
  'banded-tke': ['vmo', 'acl', 'knee rehab', 'tke'],
  'reverse-sled-drag': ['vmo', 'knees over toes', 'atg', 'knee rehab'],
  'band-external-rotation': ['rotator cuff', 'shoulder rehab', 'warm-up'],
  'cable-internal-rotation-90': ['subscapularis', 'rotator cuff', 'throwing'],
  'seated-db-tibialis-raise': ['shin splints', 'tibialis', 'atg'],
  'powell-raise': ['rotator cuff', 'posture', 'rear delt'],
  'prone-trap-3-raise': ['lower traps', 'posture', 'overhead'],
  'ghd-sit-up': ['ghd', 'core', 'hip flexor'],
  'ring-dip': ['rings', 'gymnastics', 'calisthenics'],
  'hang-power-clean': ['olympic', 'power', 'rfd'],
  'plate-pinch-carry': ['grip', 'pinch', 'climbing', 'forearms'],
  'towel-pull-up': ['grip', 'judo', 'bjj', 'climbing'],
  'barbell-overhead-squat': ['snatch', 'olympic', 'overhead', 'mobility'],
  // Endurance, Swimming, Running & Cycling tags (+32)
  'plyo-a-skip-drive': ['runner', 'running', 'sprint', 'triathlon', 'fast ssc'],
  'plyo-ankle-drop-rebound': ['runner', 'achilles', 'stiffness', 'triathlon', 'fast ssc'],
  'plyo-switch-lunge-box': ['cyclist', 'runner', 'triathlon', 'unilateral power'],
  'plyo-staggered-broad-jump': ['swimmer', 'swim start', 'block start', 'sprint'],
  'plyo-streamline-tuck-jump': ['swimmer', 'flip turn', 'streamline', 'wall push'],
  'plyo-band-swim-catch': ['swimmer', 'freestyle', 'dryland', 'triathlon', 'catch'],
  'plyo-cable-lat-snap': ['swimmer', 'lats', 'pulling power', 'triathlon'],
  'plyo-half-kneeling-mb-pass': ['swimmer', 'runner', 'rotational power', 'core'],
  'stab-runner-hip-hike': ['runner', 'trendelenburg', 'glute med', 'it band', 'triathlon'],
  'stab-banded-runner-march': ['runner', 'cyclist', 'hip flexor', 'triathlon'],
  'stab-swimmer-flutter-plank': ['swimmer', 'streamline', 'flutter kick', 'triathlon'],
  'stab-prone-swimmer-stroke': ['swimmer', 'freestyle', 'dryland', 'rotator cuff'],
  'stab-ball-plank-saw': ['cyclist', 'aero', 'triathlon', 'anti-extension'],
  'stab-kb-rack-march': ['runner', 'cyclist', 'triathlon', 'pelvic stability'],
  'stab-band-serratus-wall-walk': ['swimmer', 'swimmer shoulder', 'rotator cuff', 'scapular winging'],
  'stab-quadruped-neck-nod': ['cyclist', 'aero', 'neck pain', 'triathlon', 'posture'],
  'iso-single-leg-wall-sit': ['runner', 'cyclist', 'patellar', 'jumper knee', 'triathlon'],
  'iso-hip-flexor-strap-pull': ['runner', 'cyclist', 'hip flexor', 'sprint'],
  'iso-swimmer-streamline-hold': ['swimmer', 'streamline', 'posture', 'triathlon'],
  'iso-straight-arm-lat-hold': ['swimmer', 'freestyle', 'catch', 'lats'],
  'iso-split-squat-soleus-hold': ['runner', 'achilles', 'soleus', 'triathlon', 'tendon rehab'],
  'iso-cyclist-aero-plank': ['cyclist', 'aero', 'time trial', 'triathlon', 'core'],
  'iso-sumo-squat-adductor-hold': ['cyclist', 'groin', 'adductor', 'vmo'],
  'iso-lateral-neck-wall-push': ['cyclist', 'neck', 'aero', 'posture'],
  'mob-streamline-wall-reach': ['swimmer', 'streamline', 'overhead', 'triathlon'],
  'mob-sleeper-er-liftoff': ['swimmer', 'freestyle', 'rotator cuff', 'shoulder mobility'],
  'mob-prayer-thoracic-opener': ['swimmer', 'cyclist', 't-spine', 'posture', 'triathlon'],
  'mob-kneeling-psoas-reach': ['cyclist', 'runner', 'hip flexor', 'psoas', 'triathlon'],
  'mob-seated-piriformis-rock': ['cyclist', 'runner', 'piriformis', 'sciatic', 'glute'],
  'mob-banded-hamstring-floss': ['runner', 'cyclist', 'hamstrings', 'nerve glide'],
  'mob-calf-down-dog-pedal': ['runner', 'achilles', 'calf', 'triathlon', 'warm-up'],
  'mob-upper-trap-nerve-glide': ['cyclist', 'swimmer', 'stiff neck', 'upper trap', 'desk'],
  // v16 Strength clinical & sport tags
  'cable-swim-pull': ['swimmer', 'freestyle', 'triathlon', 'catch', 'lats'],
  'prone-w-raise': ['swimmer', 'rotator cuff', 'overhead', 'posture'],
  'prone-90-90-db-er': ['swimmer', 'rotator cuff', 'overhead', 'throwing'],
  'band-internal-rotation': ['swimmer', 'subscapularis', 'rotator cuff', 'shoulder rehab'],
  'supine-db-serratus-punch': ['swimmer', 'scapular winging', 'serratus', 'shoulder rehab'],
  'ring-chest-fly': ['rings', 'gymnastics', 'calisthenics'],
  'eccentric-step-down': ['runner', 'patellar', 'vmo', 'knee rehab', 'triathlon'],
  'bent-knee-standing-calf-raise': ['runner', 'achilles', 'soleus', 'triathlon'],
  'single-leg-leg-press-calf': ['runner', 'achilles', 'calf', 'triathlon'],
  'weighted-heel-walk': ['runner', 'shin splints', 'tibialis', 'triathlon'],
  'landmine-single-leg-rdl': ['runner', 'cyclist', 'hamstrings', 'balance'],
  'seated-band-hip-abduction': ['runner', 'glute med', 'knee valgus', 'warm-up'],
  'cable-neck-extension': ['cyclist', 'aero', 'neck', 'triathlon'],
  'band-neck-flexion': ['neck', 'whiplash', 'combat'],
  'db-radial-deviation': ['tennis elbow', 'grip', 'forearms', 'wrist'],
  'snatch-grip-high-pull': ['olympic', 'power', 'traps'],
};

for (const e of Object.values(EXERCISES)) { e.top = Object.entries(e.load).sort((a, b) => b[1] - a[1]); e.view = VIEW[e.id] || [40, 7]; e.tags = TAGS[e.id] || []; }

export const TEMPLATES = {
  push: ['Push', 'incline-db-press:4 machine-chest-press:3 seated-db-ohp:3 cable-lateral-raise:4 overhead-cable-ext:3 cable-triceps-pushdown:3'],
  pull: ['Pull', 'neutral-lat-pulldown:4 chest-supported-row:4 reverse-pec-deck:3 barbell-shrug:3 incline-db-curl:3 cable-hammer-curl:3'],
  legs: ['Legs', 'hack-squat:4 barbell-rdl:3 leg-extension:3 seated-leg-curl:3 machine-hip-abduction:3 standing-calf-raise:4'],
  full: ['Full body', 'high-bar-back-squat:3 barbell-bench-press:3 pull-up:3 seated-leg-curl:3 db-lateral-raise:3 kneeling-cable-crunch:3'],
};
