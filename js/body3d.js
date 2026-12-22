/**
 * KINETIC ATLAS 3D — Interactive 360° Open-Source Medical 3D Male X-Ray Anatomy Atlas
 *
 * Loads REAL open-source medical-grade BodyParts3D anatomy directly via jsDelivr CDN:
 *  - Male X-Ray Translucent Skin Shell + 28-Bone Skeleton from MervinR07/open-anatomy-3d (CC BY 4.0)
 *  - 177 Individual Medical 3D Skeletal Muscles from organui/muscles-3d (BodyParts3D)
 * Instant progressive startup: renders procedural X-Ray male immediately while HD medical GLBs stream in,
 * then seamlessly swaps to the real medical 3D male with glowing internal muscle-fiber activation!
 */

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { createAthleticMaleRig, createXRaySkinMaterial } from './humanRig3d.js';

const OPEN_ANATOMY_MALE_URL =
  'https://cdn.jsdelivr.net/gh/MervinR07/open-anatomy-3d@main/packages/open-anatomy-3d/models/anatomy-male.glb';
const ORGANUI_MUSCLES_URL =
  'https://cdn.jsdelivr.net/gh/organui/muscles-3d@main/public/models/muscles.glb';

/**
 * Maps real medical BodyParts3D skeletal muscle IDs (from organui/muscles-3d)
 * to our 31 interactive high-detail sub-muscle IDs!
 */
const MEDICAL_TO_APP_MUSCLE = {
  // Chest
  'pectoralis-major': ['upper-chest', 'mid-lower-chest'],
  'pectoralis-minor': ['upper-chest'],
  'serratus-anterior': ['obliques'],
  // Shoulders
  'deltoid': ['front-delts', 'side-delts', 'rear-delts'],
  'infraspinatus': ['rear-delts'],
  'teres-minor': ['rear-delts'],
  'teres-major': ['lats'],
  'supraspinatus': ['side-delts'],
  // Traps & Back
  'trapezius': ['upper-traps', 'mid-traps', 'lower-traps'],
  'levator-scapulae': ['upper-traps'],
  'rhomboid-major': ['mid-traps'],
  'rhomboid-minor': ['mid-traps'],
  'latissimus-dorsi': ['lats'],
  'iliocostalis': ['lower-back'],
  'longissimus': ['lower-back'],
  'spinalis': ['lower-back'],
  'multifidus': ['lower-back'],
  'quadratus-lumborum': ['lower-back'],
  // Biceps & Triceps & Forearms
  'biceps-brachii': ['biceps-long', 'biceps-short'],
  'brachialis': ['biceps-long'],
  'coracobrachialis': ['biceps-short'],
  'triceps-brachii': ['triceps-long', 'triceps-lateral'],
  'anconeus': ['triceps-lateral'],
  'brachioradialis': ['forearms'],
  'pronator-teres': ['forearms'],
  'flexor-carpi-radialis': ['forearms'],
  'palmaris-longus': ['forearms'],
  'flexor-carpi-ulnaris': ['forearms'],
  'flexor-digitorum-superficialis': ['forearms'],
  'flexor-digitorum-profundus': ['forearms'],
  'extensor-carpi-radialis-longus': ['forearm-extensors'],
  'extensor-carpi-radialis-brevis': ['forearm-extensors'],
  'extensor-digitorum': ['forearm-extensors'],
  'extensor-digiti-minimi': ['forearm-extensors'],
  'extensor-carpi-ulnaris': ['forearm-extensors'],
  // Core & Hip Flexors
  'rectus-abdominis': ['upper-abs', 'lower-abs'],
  'pyramidalis': ['lower-abs'],
  'external-oblique': ['obliques'],
  'internal-oblique': ['obliques'],
  'transversus-abdominis': ['obliques'],
  'iliacus': ['hip-flexors'],
  'psoas-major': ['hip-flexors'],
  'tensor-fasciae-latae': ['hip-flexors'],
  'sartorius': ['hip-flexors'],
  // Glutes
  'gluteus-maximus': ['glute-max'],
  'gluteus-medius': ['glute-med'],
  'gluteus-minimus': ['glute-med'],
  // Quads & Adductors
  'vastus-lateralis': ['quads-outer'],
  'rectus-femoris': ['quads-center'],
  'vastus-intermedius': ['quads-center'],
  'vastus-medialis': ['quads-inner'],
  'adductor-magnus': ['adductors'],
  'adductor-longus': ['adductors'],
  'adductor-brevis': ['adductors'],
  'adductor-minimus': ['adductors'],
  'gracilis': ['adductors'],
  'pectineus': ['adductors'],
  // Hamstrings
  'biceps-femoris': ['hamstrings-outer'],
  'semitendinosus': ['hamstrings-inner'],
  'semimembranosus': ['hamstrings-inner'],
  // Calves & Shins
  'gastrocnemius': ['calves-gastroc'],
  'soleus': ['calves-soleus'],
  'plantaris': ['calves-gastroc'],
  'tibialis-anterior': ['tibialis'],
  'extensor-digitorum-longus': ['tibialis'],
  'fibularis-longus': ['tibialis']
};

function readTheme3D() {
  const s = getComputedStyle(document.documentElement);
  return {
    accent: s.getPropertyValue('--accent').trim() || '#06b6d4',
    bright: s.getPropertyValue('--accent-bright').trim() || '#22d3ee',
    low: s.getPropertyValue('--heat-low-end').trim() || '#38bdf8',
    mid: s.getPropertyValue('--heat-mid-start').trim() || '#22d3ee',
    high: s.getPropertyValue('--heat-high-start').trim() || '#00f0ff'
  };
}

/**
 * Resolves exact sub-muscle ID when user clicks a multi-region medical muscle mesh
 * (e.g. upper vs lower pectoralis-major, front/side/rear deltoid, upper/mid/lower trapezius).
 */
function resolveRegionalSubMuscle(medId, hitWorldPoint, box) {
  const list = MEDICAL_TO_APP_MUSCLE[medId];
  if (!list || !list.length) return null;
  if (list.length === 1) return list[0];

  const yNorm = (hitWorldPoint.y - box.min.y) / Math.max(0.001, box.max.y - box.min.y);
  const zNorm = (hitWorldPoint.z - box.min.z) / Math.max(0.001, box.max.z - box.min.z);
  const absX = Math.abs(hitWorldPoint.x);
  const xHalf = Math.max(0.001, Math.max(Math.abs(box.min.x), Math.abs(box.max.x)));

  if (medId === 'pectoralis-major') return yNorm > 0.62 ? 'upper-chest' : 'mid-lower-chest';
  if (medId === 'rectus-abdominis') return yNorm > 0.46 ? 'upper-abs' : 'lower-abs';
  if (medId === 'trapezius') return yNorm > 0.72 ? 'upper-traps' : yNorm > 0.36 ? 'mid-traps' : 'lower-traps';
  if (medId === 'deltoid') return zNorm > 0.64 ? 'front-delts' : zNorm < 0.36 ? 'rear-delts' : 'side-delts';
  if (medId === 'biceps-brachii') return absX > xHalf * 0.80 ? 'biceps-long' : 'biceps-short';
  if (medId === 'triceps-brachii') return absX > xHalf * 0.80 ? 'triceps-lateral' : 'triceps-long';
  return list[0];
}

export class BodyAtlas3D {
  constructor({ canvas, onSelectMuscle, onHoverMuscle, onLeaveMuscle, onStatusChange }) {
    this.canvas = canvas;
    this.onSelectMuscle = onSelectMuscle;
    this.onHoverMuscle = onHoverMuscle;
    this.onLeaveMuscle = onLeaveMuscle;
    this.onStatusChange = onStatusChange;

    this.active = true;
    this.autoSpin = false;
    this.xraySkin = true;
    this.showSkeleton = false; // Clean sculpted muscle definition by default (toggleable via Bones!)
    this.hoveredId = null;
    this.selectedId = 'upper-chest';
    this.levels = {};
    this.camLerp = null;
    this.pointerDownPos = null;
    this.rafId = null;
    this.clock = new THREE.Clock();

    // Silky Critically-Damped Inertial Zoom State
    this.targetDistance = 3.22;
    this.minDistance = 0.72;
    this.maxDistance = 4.2;
    this.targetY = 0.90;

    this.hdLoaded = false;
    this.hdRoot = null;
    this.hdSkinMeshes = [];
    this.hdSkeletonMeshes = [];
    this.hdMuscleEntries = []; // [{ medId, appIds, mesh, material, box }]
    this.hdClickable = [];

    this.initScene();
    this.initEvents();
    this.start();
    this.loadOpenSourceMedicalModels();
  }

  initScene() {
    this.scene = new THREE.Scene();

    const w = Math.max(280, this.canvas.clientWidth || 460);
    const h = Math.max(320, this.canvas.clientHeight || 580);

    this.camera = new THREE.PerspectiveCamera(32, w / h, 0.08, 25);
    this.camera.position.set(0.30, 1.00, 3.22);

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance'
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(w, h, false);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.24;

    this.controls = new OrbitControls(this.camera, this.canvas);
    this.controls.target.set(0, 0.90, 0);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.065;
    this.controls.enablePan = true;
    this.controls.screenSpacePanning = true;
    this.controls.enableZoom = false; // Handled by our silky exponential inertial zoom below!
    this.controls.minPolarAngle = 0.22;
    this.controls.maxPolarAngle = 2.45;
    this.controls.update();

    // Dramatic Sculptural Studio Lighting (emphasizes real anatomical muscle definition!)
    this.scene.add(new THREE.HemisphereLight('#d7e6fc', '#070b14', 0.72));

    const key = new THREE.DirectionalLight('#ffffff', 2.25);
    key.position.set(2.5, 3.4, 2.8);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.bias = -0.0004;
    this.scene.add(key);

    // Grazing side-raking light that carves out every ab block, pec line, and quad sweep!
    const rake = new THREE.DirectionalLight('#bae6fd', 1.15);
    rake.position.set(-3.2, 1.9, 1.4);
    this.scene.add(rake);

    this.rimLight = new THREE.DirectionalLight('#22d3ee', 1.65);
    this.rimLight.position.set(-1.6, 2.4, -3.0);
    this.scene.add(this.rimLight);

    const backRim = new THREE.DirectionalLight('#f1f5f9', 1.05);
    backRim.position.set(2.0, 2.2, -2.6);
    this.scene.add(backRim);

    // Dark Studio Pedestal + Glowing Holographic Accent Ring
    const ped = new THREE.Mesh(
      new THREE.CylinderGeometry(0.56, 0.65, 0.05, 56),
      new THREE.MeshStandardMaterial({ color: '#0f1625', roughness: 0.32, metalness: 0.5 })
    );
    ped.position.y = -0.025;
    ped.receiveShadow = true;
    this.scene.add(ped);

    this.ringMat = new THREE.MeshBasicMaterial({
      color: '#22d3ee',
      transparent: true,
      opacity: 0.62,
      side: THREE.DoubleSide
    });
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.54, 0.57, 64), this.ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.002;
    this.scene.add(ring);

    this.floorGlowMat = new THREE.MeshBasicMaterial({
      color: '#06b6d4',
      transparent: true,
      opacity: 0.09,
      side: THREE.DoubleSide
    });
    const floorGlow = new THREE.Mesh(new THREE.CircleGeometry(0.95, 48), this.floorGlowMat);
    floorGlow.rotation.x = -Math.PI / 2;
    floorGlow.position.y = -0.048;
    this.scene.add(floorGlow);

    // Instant Procedural X-Ray Fallback (shows immediately in <40ms while medical GLBs load!)
    this.fallbackRig = createAthleticMaleRig({ castShadow: true, xrayDefault: true });
    this.scene.add(this.fallbackRig.root);

    this.xraySkinMat = createXRaySkinMaterial('#22d3ee');
    this.raycaster = new THREE.Raycaster();
    this.ndc = new THREE.Vector2();

    this.resizeObs = new ResizeObserver(() => this.handleResize());
    if (this.canvas.parentElement) this.resizeObs.observe(this.canvas.parentElement);

    this.syncTheme();
  }

  /**
   * Streams REAL Open-Source Medical 3D Human Male Anatomy (BodyParts3D CC BY 4.0)
   * Skin + Skeleton (open-anatomy-3d) + 177 Individual Muscles (organui/muscles-3d)
   */
  async loadOpenSourceMedicalModels() {
    this.onStatusChange?.('loading');
    try {
      const loader = new GLTFLoader();
      loader.setMeshoptDecoder(MeshoptDecoder);
      const plainLoader = new GLTFLoader();

      const [anatomyGltf, musclesGltf] = await Promise.all([
        loader.loadAsync(OPEN_ANATOMY_MALE_URL),
        plainLoader.loadAsync(ORGANUI_MUSCLES_URL)
      ]);

      const hdGroup = new THREE.Group();
      hdGroup.name = 'OpenSourceMedicalMale3D';

      // 1. Keep anatScene hierarchy intact (NO double-applying matrixWorld!)
      const anatScene = anatomyGltf.scene;
      anatScene.updateMatrixWorld(true);

      const skinBox = new THREE.Box3();
      const anatAnchorBox = new THREE.Box3();
      const boneMat = new THREE.MeshStandardMaterial({
        color: '#d8e3f2',
        roughness: 0.58,
        metalness: 0.12,
        transparent: true,
        opacity: 0.42
      });

      const ANAT_ANCHORS = new Set([
        'deltoid_l', 'deltoid_r', 'chest_muscles_l', 'chest_muscles_r',
        'quadriceps_l', 'quadriceps_r', 'calf_l', 'calf_r'
      ]);

      anatScene.traverse((obj) => {
        if (!obj.isMesh) return;
        let sys = null;
        let keyName = obj.name || '';
        let cur = obj;
        while (cur) {
          if (ANAT_ANCHORS.has(cur.name)) keyName = cur.name;
          if (['skin', 'skeleton', 'muscles', 'organs', 'vessels', 'nerves', 'joints'].includes(cur.name)) {
            sys = cur.name;
            break;
          }
          cur = cur.parent;
        }

        if (sys === 'skin') {
          obj.material = this.xraySkinMat;
          obj.renderOrder = 4;
          obj.raycast = () => {};
          this.hdSkinMeshes.push(obj);
          skinBox.expandByObject(obj);
        } else if (sys === 'skeleton') {
          obj.material = boneMat;
          obj.renderOrder = 1;
          obj.raycast = () => {};
          this.hdSkeletonMeshes.push(obj);
        } else if (sys === 'muscles') {
          if (ANAT_ANCHORS.has(keyName)) anatAnchorBox.expandByObject(obj);
          obj.visible = false;
        } else {
          obj.visible = false;
        }
      });

      // Normalize entire intact anatomy scene cleanly to 1.76m standing on pedestal y = 0.005
      const bodySize = new THREE.Vector3();
      const bodyCenter = new THREE.Vector3();
      skinBox.getSize(bodySize);
      skinBox.getCenter(bodyCenter);
      const normScale = 1.76 / Math.max(0.1, bodySize.y);

      const anatWrapper = new THREE.Group();
      anatWrapper.add(anatScene);
      anatWrapper.scale.setScalar(normScale);
      anatWrapper.position.set(
        -bodyCenter.x * normScale,
        -skinBox.min.y * normScale + 0.005,
        -bodyCenter.z * normScale
      );
      hdGroup.add(anatWrapper);

      // 2. Align the 177 Real Medical Skeletal Muscles using IDENTICAL anatomical landmark meshes (deltoid + pecs + quads + calves)!
      const musScene = musclesGltf.scene;
      musScene.updateMatrixWorld(true);

      const FACIAL_HIDE = [
        'frontalis', 'occipitalis', 'epicranial', 'temporoparietalis', 'orbicularis',
        'corrugator', 'procerus', 'nasalis', 'depressor', 'levator-labii', 'levator-anguli',
        'zygomaticus', 'risorius', 'buccinator', 'mentalis', 'masseter', 'temporalis',
        'pterygoid', 'platysma', 'digastric', 'stylohyoid', 'mylohyoid', 'geniohyoid',
        'sternohyoid', 'omohyoid', 'sternothyroid', 'thyrohyoid', 'longus-colli', 'longus-capitis'
      ];

      const MUS_ANCHORS = ['deltoid', 'pectoralis-major', 'rectus-femoris', 'vastus-lateralis', 'vastus-medialis', 'gastrocnemius', 'soleus'];
      const musAnchorBox = new THREE.Box3();
      musScene.traverse((obj) => {
        if (!obj.isMesh) return;
        const rn = (obj.name || obj.parent?.name || '').toLowerCase();
        if (MUS_ANCHORS.some((k) => rn === k || rn.includes(k))) {
          musAnchorBox.expandByObject(obj);
        }
      });

      const srcSize = new THREE.Vector3();
      const srcCenter = new THREE.Vector3();
      musAnchorBox.getSize(srcSize);
      musAnchorBox.getCenter(srcCenter);

      // Exact normalized landmark envelope from open-anatomy-3d
      const tgtMin = anatAnchorBox.min.clone().multiplyScalar(normScale).add(anatWrapper.position);
      const tgtMax = anatAnchorBox.max.clone().multiplyScalar(normScale).add(anatWrapper.position);
      const tgtSize = tgtMax.clone().sub(tgtMin);
      const tgtCenter = tgtMin.clone().add(tgtMax).multiplyScalar(0.5);

      const mScale = tgtSize.y / Math.max(0.1, srcSize.y);
      musScene.scale.setScalar(mScale);
      musScene.position.set(
        tgtCenter.x - srcCenter.x * mScale,
        tgtCenter.y - srcCenter.y * mScale,
        tgtCenter.z - srcCenter.z * mScale
      );
      hdGroup.add(musScene);
      hdGroup.updateMatrixWorld(true);

      // Style all athletic body muscles (clean titanium-slate inactive fibers + bioluminescent internal glow!)
      const passiveMat = new THREE.MeshPhysicalMaterial({
        color: '#6d7f99',
        roughness: 0.50,
        metalness: 0.10,
        clearcoat: 0.18
      });

      const byMedId = new Map();
      musScene.traverse((obj) => {
        if (!obj.isMesh) return;
        const rawName = (obj.name || obj.parent?.name || '').toLowerCase();

        if (FACIAL_HIDE.some((f) => rawName.includes(f))) {
          obj.visible = false;
          obj.raycast = () => {};
          return;
        }

        let medId = null;
        if (MEDICAL_TO_APP_MUSCLE[rawName]) {
          medId = rawName;
        } else {
          for (const key of Object.keys(MEDICAL_TO_APP_MUSCLE)) {
            if (rawName.includes(key)) {
              medId = key;
              break;
            }
          }
        }

        obj.castShadow = true;
        obj.receiveShadow = true;
        obj.renderOrder = 2;

        if (medId) {
          const appIds = MEDICAL_TO_APP_MUSCLE[medId];
          let entry = byMedId.get(medId);
          if (!entry) {
            const mat = new THREE.MeshPhysicalMaterial({
              color: new THREE.Color('#95a7c2'),
              emissive: new THREE.Color('#000000'),
              emissiveIntensity: 0,
              roughness: 0.34,
              metalness: 0.14,
              clearcoat: 0.38,
              clearcoatRoughness: 0.28
            });
            entry = { medId, appIds, meshes: [], material: mat, box: new THREE.Box3() };
            byMedId.set(medId, entry);
            this.hdMuscleEntries.push(entry);
          }
          obj.material = entry.material;
          obj.userData.medId = medId;
          entry.meshes.push(obj);
          entry.box.expandByObject(obj);
          this.hdClickable.push(obj);
        } else {
          obj.material = passiveMat;
          obj.raycast = () => {};
        }
      });

      // Seamlessly swap from instant procedural rig to HD Open-Source Medical 3D Male!
      this.hdRoot = hdGroup;
      this.scene.add(hdGroup);
      this.fallbackRig.root.visible = false;
      this.hdLoaded = true;
      this.setXRaySkin(this.xraySkin);
      this.setSkeletonVisible(this.showSkeleton);
      this.applyHighlights(1.0);
      this.onStatusChange?.('ready');
    } catch (err) {
      console.warn('HD open-source medical GLB load failed; using sculpted X-Ray fallback:', err);
      this.onStatusChange?.('fallback');
    }
  }

  handleResize() {
    if (!this.canvas || !this.renderer) return;
    const rect = this.canvas.getBoundingClientRect();
    if (rect.width < 40 || rect.height < 40) return;
    this.camera.aspect = rect.width / rect.height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(rect.width, rect.height, false);
  }

  initEvents() {
    const getHit = (e) => {
      const rect = this.canvas.getBoundingClientRect();
      this.ndc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.ndc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      this.raycaster.setFromCamera(this.ndc, this.camera);

      if (this.hdLoaded) {
        const hits = this.raycaster.intersectObjects(this.hdClickable, false);
        if (!hits.length) return null;
        const hit = hits[0];
        const medId = hit.object.userData.medId;
        const entry = this.hdMuscleEntries.find((en) => en.medId === medId);
        return entry ? resolveRegionalSubMuscle(medId, hit.point, entry.box) : null;
      }

      const hits = this.raycaster.intersectObjects(this.fallbackRig.clickableMeshes, false);
      return hits.length ? hits[0].object.userData.muscleId : null;
    };

    this.canvas.addEventListener('pointerdown', (e) => {
      this.pointerDownPos = { x: e.clientX, y: e.clientY };
      this.camLerp = null;
    });

    this.canvas.addEventListener('pointermove', (e) => {
      if (e.buttons > 0) {
        this.canvas.style.cursor = 'grabbing';
        return;
      }
      const hitId = getHit(e);
      if (hitId) {
        this.canvas.style.cursor = 'pointer';
        if (this.hoveredId !== hitId) {
          this.hoveredId = hitId;
          this.applyHighlights(1.0);
        }
        this.onHoverMuscle?.(hitId, e);
      } else {
        this.canvas.style.cursor = 'grab';
        if (this.hoveredId !== null) {
          this.hoveredId = null;
          this.applyHighlights(1.0);
          this.onLeaveMuscle?.();
        }
      }
    });

    this.canvas.addEventListener('pointerleave', () => {
      if (this.hoveredId !== null) {
        this.hoveredId = null;
        this.applyHighlights(1.0);
        this.onLeaveMuscle?.();
      }
    });

    this.canvas.addEventListener('pointerup', (e) => {
      if (!this.pointerDownPos) return;
      const dist = Math.hypot(e.clientX - this.pointerDownPos.x, e.clientY - this.pointerDownPos.y);
      this.pointerDownPos = null;
      if (dist < 6) {
        const hitId = getHit(e);
        if (hitId) this.onSelectMuscle?.(hitId);
      }
    });

    // Butter-Smooth Inertial Wheel & Trackpad Pinch Zoom (zero choppiness!)
    this.canvas.addEventListener('wheel', (e) => {
      e.preventDefault();
      this.camLerp = null;
      // Normalize trackpad pixel deltas vs discrete mouse-wheel line deltas
      let delta = e.deltaY;
      if (e.deltaMode === 1) delta *= 28;
      else if (e.deltaMode === 2) delta *= 240;
      const clamped = Math.max(-90, Math.min(90, delta));
      const factor = Math.exp(clamped * 0.0022);
      this.targetDistance = THREE.MathUtils.clamp(
        this.targetDistance * factor,
        this.minDistance,
        this.maxDistance
      );
    }, { passive: false });

    // Smooth 2-finger touch pinch zoom on mobile
    let lastPinchDist = null;
    this.canvas.addEventListener('touchmove', (e) => {
      if (e.touches.length === 2) {
        const d = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
        if (lastPinchDist !== null) {
          const ratio = lastPinchDist / Math.max(10, d);
          this.targetDistance = THREE.MathUtils.clamp(
            this.targetDistance * ratio,
            this.minDistance,
            this.maxDistance
          );
        }
        lastPinchDist = d;
      }
    }, { passive: true });
    this.canvas.addEventListener('touchend', () => { lastPinchDist = null; });
  }

  zoomBy(factor) {
    this.camLerp = null;
    this.targetDistance = THREE.MathUtils.clamp(
      this.targetDistance * factor,
      this.minDistance,
      this.maxDistance
    );
  }

  resetZoom() {
    this.targetDistance = 3.22;
    this.targetY = 0.90;
    this.focusView('front');
  }

  setXRaySkin(flag) {
    this.xraySkin = flag;
    this.hdSkinMeshes.forEach((m) => { m.visible = flag; });
    this.fallbackRig.setXRayMode(flag);
  }

  setSkeletonVisible(flag) {
    this.showSkeleton = flag;
    this.hdSkeletonMeshes.forEach((m) => { m.visible = flag; });
  }

  syncTheme() {
    const theme = readTheme3D();
    this.rimLight.color.set(theme.bright);
    this.ringMat.color.set(theme.bright);
    this.floorGlowMat.color.set(theme.accent);
    this.xraySkinMat.uniforms.uRimColor.value.set(theme.bright);
    this.applyHighlights(1.0);
  }

  setHeatmap(levels, selectedId = null) {
    this.levels = levels || {};
    this.selectedId = selectedId;
    this.applyHighlights(1.0);
  }

  setExternalHover(muscleId) {
    this.hoveredId = muscleId;
    this.applyHighlights(1.0);
  }

  applyHighlights(wave) {
    const theme = readTheme3D();
    if (!this.hdLoaded) {
      this.fallbackRig.updateMuscleHighlights({
        levels: this.levels,
        selectedId: this.selectedId,
        hoveredId: this.hoveredId,
        tensionWave: wave,
        elapsed: this.clock.elapsedTime,
        themeColors: theme
      });
      return;
    }

    const cLow = new THREE.Color(theme.low);
    const cMid = new THREE.Color(theme.mid);
    const cHigh = new THREE.Color(theme.high);
    const cBright = new THREE.Color(theme.bright);
    const cBase = new THREE.Color('#95a7c2');
    const cBlack = new THREE.Color('#000000');

    for (const entry of this.hdMuscleEntries) {
      let maxLvl = 0;
      let isSelected = false;
      let isHovered = false;
      for (const id of entry.appIds) {
        if ((this.levels[id] || 0) > maxLvl) maxLvl = this.levels[id];
        if (id === this.selectedId) isSelected = true;
        if (id === this.hoveredId) isHovered = true;
      }

      const mat = entry.material;
      if (maxLvl > 0.01) {
        const col = maxLvl >= 0.74 ? cHigh : maxLvl >= 0.48 ? cMid : cLow;
        mat.color.copy(col);
        mat.emissive.copy(maxLvl >= 0.74 ? cBright : col);
        const pulse = 0.58 + wave * 0.42;
        mat.emissiveIntensity = (maxLvl >= 0.74 ? 1.15 : maxLvl >= 0.48 ? 0.55 : 0.25) * pulse + (isSelected ? 0.4 : 0) + (isHovered ? 0.3 : 0);
        mat.roughness = 0.25;
      } else {
        mat.color.copy(isHovered ? cLow : cBase);
        mat.emissive.copy(isHovered ? cMid : cBlack);
        mat.emissiveIntensity = isHovered ? 0.4 : 0;
        mat.roughness = 0.48;
      }
    }
  }

  focusView(preset) {
    this.autoSpin = false;
    const r = Math.max(1.8, Math.min(3.5, this.targetDistance));
    let targetPos;
    if (preset === 'back') targetPos = new THREE.Vector3(0.08, 1.00, -r);
    else if (preset === 'threequarter') targetPos = new THREE.Vector3(r * 0.54, 1.04, r * 0.84);
    else targetPos = new THREE.Vector3(0.10, 1.00, r);

    this.camLerp = { start: this.camera.position.clone(), end: targetPos, t: 0 };
  }

  setAutoSpin(flag) {
    this.autoSpin = flag;
    if (flag) this.camLerp = null;
  }

  setActive(flag) {
    this.active = flag;
    if (flag) {
      this.handleResize();
      this.clock.getDelta();
      if (!this.rafId) this.start();
    } else if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  start() {
    const animate = () => {
      if (!this.active) return;
      this.rafId = requestAnimationFrame(animate);

      const dt = Math.min(this.clock.getDelta(), 0.05);
      const elapsed = this.clock.elapsedTime;
      const pulseWave = 0.62 + 0.38 * Math.sin(elapsed * 2.5);

      if (!this.hdLoaded) {
        this.fallbackRig.applyNeutralPose(elapsed * 1.4);
      }
      this.applyHighlights(pulseWave);

      if (this.camLerp) {
        this.camLerp.t = Math.min(1, this.camLerp.t + dt * 2.4);
        const k = 1 - Math.pow(1 - this.camLerp.t, 3);
        const sSph = new THREE.Spherical().setFromVector3(this.camLerp.start.clone().sub(this.controls.target));
        const eSph = new THREE.Spherical().setFromVector3(this.camLerp.end.clone().sub(this.controls.target));
        let dTheta = eSph.theta - sSph.theta;
        if (dTheta > Math.PI) dTheta -= Math.PI * 2;
        if (dTheta < -Math.PI) dTheta += Math.PI * 2;
        const cur = new THREE.Spherical(
          THREE.MathUtils.lerp(sSph.radius, eSph.radius, k),
          THREE.MathUtils.lerp(sSph.phi, eSph.phi, k),
          sSph.theta + dTheta * k
        );
        this.camera.position.setFromSpherical(cur).add(this.controls.target);
        this.targetDistance = cur.radius;
        if (this.camLerp.t >= 1) this.camLerp = null;
      } else {
        if (this.autoSpin) {
          const offset = this.camera.position.clone().sub(this.controls.target);
          offset.applyAxisAngle(new THREE.Vector3(0, 1, 0), dt * 0.48);
          this.camera.position.copy(offset).add(this.controls.target);
        }
        // Critically-damped exponential zoom interpolation (butter-smooth 60-120fps!)
        const offset = this.camera.position.clone().sub(this.controls.target);
        const curDist = offset.length();
        const smoothAlpha = 1 - Math.exp(-9.5 * dt);
        const nextDist = THREE.MathUtils.lerp(curDist, this.targetDistance, smoothAlpha);
        if (Math.abs(nextDist - curDist) > 0.0004) {
          offset.setLength(nextDist);
          this.camera.position.copy(this.controls.target).add(offset);
        }
        // Keep pan target cleanly inside athlete height bounds
        this.controls.target.x = THREE.MathUtils.clamp(this.controls.target.x, -0.45, 0.45);
        this.controls.target.y = THREE.MathUtils.clamp(this.controls.target.y, 0.25, 1.58);
        this.controls.target.z = THREE.MathUtils.clamp(this.controls.target.z, -0.45, 0.45);
      }

      this.controls.update();
      this.renderer.render(this.scene, this.camera);
    };
    this.rafId = requestAnimationFrame(animate);
  }
}
