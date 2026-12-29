#!/usr/bin/env node
/**
 * Build static GitHub Pages JSON API under api/v1/.
 *
 * Reads Kinetic Atlas's live ES data modules and emits:
 * - api/v1/atlas.json        (complete catalog bundle)
 * - api/v1/exercises.json    (all exercises across all 5 modalities)
 * - api/v1/muscles.json      (all 35 muscles + anatomical & builder groups)
 * - api/v1/modalities.json   (all 5 training modalities)
 * - api/v1/presets.json      (all Sport & Goal presets + templates + equipment filters)
 * - api/v1/progressions.json (full easier/harder biomechanical progression graph)
 * - api/v1/openapi.json      (OpenAPI 3.1.0 spec + deep-link contract)
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { EXERCISES, RANK_BY_MOD, TEMPLATES, similar } from '../js/data/exercises.js';
import { GEAR, gearOf } from '../js/data/gear.js';
import { MODALITIES, MODALITY_IDS, metaItems, muscleRoles } from '../js/data/modalities.js';
import { GROUPS, MUSCLES, MUSCLE_IDS } from '../js/data/muscles.js';
import { PROGRESSIONS, progressionOf } from '../js/data/progressions.js';
import { SOURCES } from '../js/data/sources.js';
import { KIT, MAIN, REST, SPORT_PRESETS, TIMES, TRAIN, facts, groupOf } from '../js/plan.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '..');
const OUT_DIR = resolve(ROOT, 'api/v1');

const BASE_URL = 'https://axelsledz-afk.github.io/kinetic-atlas/';
const API_BASE_URL = `${BASE_URL}api/v1/`;
const API_VERSION = '1.0.0';

function timerSpec(id) {
  const e = EXERCISES[id];
  const f = facts(id);
  const cleanReps = f.reps.replace(/\s*\([^)]*\)/g, '').trim();
  const hasSecReps = /^\d+(?:[–-]\d+)?\s*s\b/.test(cleanReps);
  const mod = e.mod || 'strength';
  const mode = (mod === 'iso' || mod === 'mobility' || (mod === 'stab' && (e.liveMode === 'static' || hasSecReps))) ? 'hold' : 'rest';

  let restSeconds = 90;
  if (Array.isArray(f.rest) && f.rest.length === 2 && Number.isFinite(f.rest[0])) {
    const mid = (f.rest[0] + f.rest[1]) / 2;
    restSeconds = Math.min(300, Math.max(30, Math.round(mid / 5) * 5));
  }

  let holdSeconds = mod === 'mobility' ? 30 : 40;
  if (hasSecReps) {
    const nums = cleanReps.match(/\d+(?:\.\d+)?/g);
    if (nums?.length) {
      const lo = Number(nums[0]);
      const hi = nums.length > 1 ? Number(nums[1]) : lo;
      holdSeconds = Math.min(180, Math.max(10, Math.round(((lo + hi) / 2) / 5) * 5));
    }
  }

  return {
    mode,
    seconds: mode === 'hold' ? holdSeconds : restSeconds,
    restSeconds,
    holdSeconds,
    prepDefault: mode === 'hold',
  };
}

const modalities = MODALITY_IDS.map((id) => {
  const m = MODALITIES[id];
  return {
    id: m.id,
    label: m.label,
    short: m.short,
    tagline: m.tagline,
    colors: {
      hex: m.hex,
      soft: m.soft,
      deep: m.deep,
      labelText: m.labelText,
    },
    scoreLabel: m.scoreLabel,
    liveLabel: m.liveLabel,
    kpiLabels: m.kpiLabels,
    exerciseCount: Object.values(EXERCISES).filter((e) => e.mod === id).length,
  };
});

const trainGroups = Object.fromEntries(
  Object.entries(TRAIN).map(([key, [label, weights]]) => [
    key,
    {
      key,
      label,
      tier: MAIN.includes(key) ? 'main' : 'secondary',
      muscles: weights,
    },
  ]),
);

const gearFilters = {
  builderKits: Object.entries(KIT).map(([id, [label]]) => ({ id, label })),
  gearGroups: Object.keys(GEAR).filter((k) => k !== 'All'),
};

const sources = Object.fromEntries(
  Object.entries(SOURCES).map(([id, [citation, title, url]]) => [id, { id, citation, title, url }]),
);

const muscles = MUSCLE_IDS.map((id) => {
  const m = MUSCLES[id];
  const rankingsByModality = Object.fromEntries(MODALITY_IDS.map((mod) => [mod, RANK_BY_MOD[mod][id] || []]));
  return {
    id: m.id,
    name: m.name,
    short: m.short,
    latin: m.latin,
    group: m.group,
    view: m.back ? 'back' : 'front',
    role: m.role,
    tip: m.tip,
    trainGroup: groupOf(m.id) || null,
    sources: m.src,
    rankingsByModality,
    url: `${BASE_URL}#/muscle/${m.id}`,
  };
});

const exercises = Object.values(EXERCISES).map((e) => {
  const roles = muscleRoles(e);
  return {
    id: e.id,
    name: e.name,
    mod: e.mod,
    category: e.cat,
    gear: e.gear,
    gearGroup: gearOf(e) || 'Other',
    liveMode: e.liveMode,
    dose: e.dose,
    rest: e.rest,
    why: e.why,
    load: e.load,
    topMuscles: e.top.map(([muscle, score]) => ({ muscle, score })),
    muscleRoles: {
      primary: roles.primary.map(([muscle, score]) => ({ muscle, score })),
      synergists: roles.synergists.map(([muscle, score]) => ({ muscle, score })),
    },
    meta: e.meta,
    metaItems: metaItems(e),
    cues: e.cues,
    mistakes: e.mistakes,
    tags: e.tags || [],
    similar: similar(e.id),
    progressions: progressionOf(e.id),
    timer: timerSpec(e.id),
    url: `${BASE_URL}#/exercise/${e.id}`,
  };
});

const templates = Object.entries(TEMPLATES).map(([id, [label, spec]]) => ({
  id,
  label,
  items: spec.split(' ').map((tok) => {
    const [exId, sets] = tok.split(':');
    return { id: exId, sets: Number(sets) };
  }),
}));

const deepLinkSpec = {
  baseUrl: BASE_URL,
  routes: {
    exercise: {
      template: `${BASE_URL}#/exercise/{id}`,
      example: `${BASE_URL}#/exercise/barbell-rdl`,
    },
    muscle: {
      template: `${BASE_URL}#/muscle/{muscleId}`,
      example: `${BASE_URL}#/muscle/glute-max`,
    },
    combo: {
      template: `${BASE_URL}#/combo/{muscle1}+{muscle2}:{weight}`,
      example: `${BASE_URL}#/combo/lats+biceps-long:2`,
    },
    plan: {
      template: `${BASE_URL}#/plan/{minutes}/{part1}[/{part2}][?mod={mods}&gear={gear}&v={version}]`,
      example: `${BASE_URL}#/plan/45/quads+hamstrings+glutes+calves+abs?mod=plyo+stab+strength`,
      parameters: {
        minutes: 'Integer 10..180 (rounded to multiples of 5)',
        parts: '1 or 2 "+"-joined lists of TRAIN group keys or single muscle IDs',
        mod: 'Optional "+"-joined modality IDs (default strength)',
        gear: 'Optional equipment filter: all, machines, free, dumbbells, body',
        v: 'Optional variation seed 0..999',
      },
    },
    import: {
      template: `${BASE_URL}#/import/{item1},{item2},...[?title={encodedTitle}]`,
      itemFormat: '{id}:{sets} | {id}:{sets}:{rest} | {id}:{sets}:{rest}:{encodedPart}',
      example: `${BASE_URL}#/import/mob-thoracic-open-book:2:45:Warm-Up,barbell-rdl:4:120:Strength,stab-pallof-press:3:0:Finisher?title=Athletic%20Posterior%20Chain`,
      rules: {
        id: 'Valid Kinetic Atlas exercise ID',
        sets: 'Integer 1..12 (defaults to 3 if omitted)',
        rest: 'Optional custom rest in seconds (30..600); omit or pass 0 to use exercise default rest',
        part: 'Optional URI-encoded section heading (max 80 chars); pass rest=0 if using default rest with a part label',
        title: 'Optional URI-encoded query parameter ?title=... (max 80 chars)',
        maxItems: 40,
      },
    },
  },
};

const meta = {
  name: 'Kinetic Atlas Static JSON API',
  version: API_VERSION,
  schemaVersion: 'v1',
  baseUrl: BASE_URL,
  apiBaseUrl: API_BASE_URL,
  counts: {
    exercises: exercises.length,
    muscles: muscles.length,
    groups: GROUPS.length,
    modalities: modalities.length,
    presets: SPORT_PRESETS.length,
    progressions: Object.keys(PROGRESSIONS).length,
    sources: Object.keys(sources).length,
    templates: templates.length,
  },
  endpoints: {
    atlas: `${API_BASE_URL}atlas.json`,
    exercises: `${API_BASE_URL}exercises.json`,
    muscles: `${API_BASE_URL}muscles.json`,
    modalities: `${API_BASE_URL}modalities.json`,
    presets: `${API_BASE_URL}presets.json`,
    progressions: `${API_BASE_URL}progressions.json`,
    openapi: `${API_BASE_URL}openapi.json`,
  },
};

const atlasDoc = {
  meta,
  deepLinkSpec,
  modalities,
  groups: GROUPS,
  muscles,
  trainGroups,
  gearFilters,
  presets: SPORT_PRESETS,
  templates,
  sources,
  progressions: PROGRESSIONS,
  exercises,
};

const exercisesDoc = {
  meta: {
    version: API_VERSION,
    count: exercises.length,
    baseUrl: BASE_URL,
  },
  exercises,
};

const musclesDoc = {
  meta: {
    version: API_VERSION,
    count: muscles.length,
    groups: GROUPS,
  },
  groups: GROUPS,
  trainGroups,
  muscles,
};

const modalitiesDoc = {
  meta: {
    version: API_VERSION,
    count: modalities.length,
  },
  modalityIds: MODALITY_IDS,
  modalities,
};

const presetsDoc = {
  meta: {
    version: API_VERSION,
    count: SPORT_PRESETS.length,
  },
  presets: SPORT_PRESETS,
  templates,
  defaultDurations: TIMES,
  gearFilters,
  trainGroups,
};

const progressionsDoc = {
  meta: {
    version: API_VERSION,
    count: Object.keys(PROGRESSIONS).length,
  },
  progressions: PROGRESSIONS,
};

const openapiDoc = {
  openapi: '3.1.0',
  info: {
    title: 'Kinetic Atlas Public Static JSON API',
    version: API_VERSION,
    summary: `Read-only static JSON API for Kinetic Atlas’s ${exercises.length}-exercise, 35-muscle, 5-modality biomechanics library and workout deep-link contract.`,
    description: [
      'Static GitHub Pages JSON API serving Kinetic Atlas’s exercise catalog, muscle atlas, modalities, Sport & Goal presets, and biomechanical progressions.',
      '',
      '### Interactive Web App Deep Links',
      '- **Exercise 3D View**: `https://axelsledz-afk.github.io/kinetic-atlas/#/exercise/{id}`',
      '- **Muscle Ranking View**: `https://axelsledz-afk.github.io/kinetic-atlas/#/muscle/{muscleId}`',
      '- **Multi-Muscle Combo**: `https://axelsledz-afk.github.io/kinetic-atlas/#/combo/{muscle1}+{muscle2}:{weight}`',
      '- **Generated Workout Plan**: `https://axelsledz-afk.github.io/kinetic-atlas/#/plan/{minutes}/{part1}[/{part2}][?mod=strength+mobility&gear=all&v=0]`',
      '- **Custom Workout 1-Click Import**: `https://axelsledz-afk.github.io/kinetic-atlas/#/import/{item1},{item2},...[?title={encodedTitle}]`',
      '  - Each item: `{id}:{sets}`, `{id}:{sets}:{rest}`, or `{id}:{sets}:{rest}:{encodedPart}` (`sets` 1–12, `rest` 0 or 30–600 s, `part` max 80 chars, max 40 items).',
    ].join('\n'),
  },
  servers: [
    {
      url: 'https://axelsledz-afk.github.io/kinetic-atlas',
      description: 'GitHub Pages production host',
    },
  ],
  'x-deep-link-spec': deepLinkSpec,
  paths: {
    '/api/v1/atlas.json': {
      get: {
        operationId: 'getAtlas',
        summary: 'Complete Kinetic Atlas catalog bundle',
        description: `Returns metadata, deep-link spec, modalities, groups, muscles, builder groups, equipment filters, presets, templates, sources, progressions, and all ${exercises.length} exercises.`,
        responses: {
          '200': {
            description: 'Complete catalog JSON bundle',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/AtlasBundle' },
              },
            },
          },
        },
      },
    },
    '/api/v1/exercises.json': {
      get: {
        operationId: 'listExercises',
        summary: `All ${exercises.length} exercises across all 5 modalities`,
        responses: {
          '200': {
            description: 'Exercise catalog',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['meta', 'exercises'],
                  properties: {
                    meta: { type: 'object' },
                    exercises: { type: 'array', items: { $ref: '#/components/schemas/Exercise' } },
                  },
                },
              },
            },
          },
        },
      },
    },
    '/api/v1/muscles.json': {
      get: {
        operationId: 'listMuscles',
        summary: 'All 35 muscles, anatomical groups, and builder trainGroups',
        responses: {
          '200': {
            description: 'Muscle catalog',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['meta', 'groups', 'trainGroups', 'muscles'],
                  properties: {
                    meta: { type: 'object' },
                    groups: { type: 'array', items: { type: 'string' } },
                    trainGroups: { type: 'object', additionalProperties: { $ref: '#/components/schemas/TrainGroup' } },
                    muscles: { type: 'array', items: { $ref: '#/components/schemas/Muscle' } },
                  },
                },
              },
            },
          },
        },
      },
    },
    '/api/v1/modalities.json': {
      get: {
        operationId: 'listModalities',
        summary: 'All 5 training modalities with theme tokens and KPI labels',
        responses: {
          '200': {
            description: 'Modality definitions',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['meta', 'modalityIds', 'modalities'],
                  properties: {
                    meta: { type: 'object' },
                    modalityIds: { type: 'array', items: { type: 'string' } },
                    modalities: { type: 'array', items: { $ref: '#/components/schemas/Modality' } },
                  },
                },
              },
            },
          },
        },
      },
    },
    '/api/v1/presets.json': {
      get: {
        operationId: 'listPresets',
        summary: `All ${SPORT_PRESETS.length} Sport & Goal presets, quick templates, durations, and equipment filters`,
        responses: {
          '200': {
            description: 'Presets and builder configuration',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['meta', 'presets', 'templates', 'defaultDurations', 'gearFilters', 'trainGroups'],
                  properties: {
                    meta: { type: 'object' },
                    presets: { type: 'array', items: { $ref: '#/components/schemas/SportPreset' } },
                    templates: { type: 'array', items: { type: 'object' } },
                    defaultDurations: { type: 'array', items: { type: 'integer' } },
                    gearFilters: { type: 'object' },
                    trainGroups: { type: 'object' },
                  },
                },
              },
            },
          },
        },
      },
    },
    '/api/v1/progressions.json': {
      get: {
        operationId: 'listProgressions',
        summary: `Easier/harder biomechanical progression map for all ${exercises.length} exercises`,
        responses: {
          '200': {
            description: 'Progression graph',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['meta', 'progressions'],
                  properties: {
                    meta: { type: 'object' },
                    progressions: {
                      type: 'object',
                      additionalProperties: { $ref: '#/components/schemas/ProgressionStep' },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
    '/api/v1/openapi.json': {
      get: {
        operationId: 'getOpenApiSpec',
        summary: 'OpenAPI 3.1.0 schema for Kinetic Atlas static JSON API',
        responses: {
          '200': {
            description: 'OpenAPI 3.1.0 specification document',
            content: { 'application/json': { schema: { type: 'object' } } },
          },
        },
      },
    },
  },
  components: {
    schemas: {
      AtlasBundle: {
        type: 'object',
        required: ['meta', 'deepLinkSpec', 'modalities', 'groups', 'muscles', 'trainGroups', 'gearFilters', 'presets', 'progressions', 'exercises'],
        properties: {
          meta: { type: 'object' },
          deepLinkSpec: { type: 'object' },
          modalities: { type: 'array', items: { $ref: '#/components/schemas/Modality' } },
          groups: { type: 'array', items: { type: 'string' } },
          muscles: { type: 'array', items: { $ref: '#/components/schemas/Muscle' } },
          trainGroups: { type: 'object', additionalProperties: { $ref: '#/components/schemas/TrainGroup' } },
          gearFilters: { type: 'object' },
          presets: { type: 'array', items: { $ref: '#/components/schemas/SportPreset' } },
          templates: { type: 'array', items: { type: 'object' } },
          sources: { type: 'object' },
          progressions: { type: 'object', additionalProperties: { $ref: '#/components/schemas/ProgressionStep' } },
          exercises: { type: 'array', items: { $ref: '#/components/schemas/Exercise' } },
        },
      },
      Modality: {
        type: 'object',
        required: ['id', 'label', 'short', 'tagline', 'colors', 'scoreLabel', 'liveLabel', 'kpiLabels', 'exerciseCount'],
        properties: {
          id: { type: 'string', enum: MODALITY_IDS },
          label: { type: 'string' },
          short: { type: 'string' },
          tagline: { type: 'string' },
          colors: {
            type: 'object',
            properties: {
              hex: { type: 'string' },
              soft: { type: 'string' },
              deep: { type: 'string' },
              labelText: { type: 'string' },
            },
          },
          scoreLabel: { type: 'string' },
          liveLabel: { type: 'string' },
          kpiLabels: { type: 'array', items: { type: 'string' } },
          exerciseCount: { type: 'integer' },
        },
      },
      Muscle: {
        type: 'object',
        required: ['id', 'name', 'short', 'latin', 'group', 'view', 'role', 'tip', 'url'],
        properties: {
          id: { type: 'string' },
          name: { type: 'string' },
          short: { type: 'string' },
          latin: { type: 'string' },
          group: { type: 'string' },
          view: { type: 'string', enum: ['front', 'back'] },
          role: { type: 'string' },
          tip: { type: 'string' },
          trainGroup: { type: ['string', 'null'] },
          sources: { type: 'array', items: { type: 'string' } },
          rankingsByModality: { type: 'object', additionalProperties: { type: 'array', items: { type: 'string' } } },
          url: { type: 'string', format: 'uri' },
        },
      },
      TrainGroup: {
        type: 'object',
        required: ['key', 'label', 'tier', 'muscles'],
        properties: {
          key: { type: 'string' },
          label: { type: 'string' },
          tier: { type: 'string', enum: ['main', 'secondary'] },
          muscles: { type: 'object', additionalProperties: { type: 'number' } },
        },
      },
      SportPreset: {
        type: 'object',
        required: ['id', 'label', 'hint', 'mods', 'keys'],
        properties: {
          id: { type: 'string' },
          label: { type: 'string' },
          hint: { type: 'string' },
          mods: { type: 'array', items: { type: 'string', enum: MODALITY_IDS } },
          keys: { type: ['array', 'null'], items: { type: 'string' } },
        },
      },
      ProgressionStep: {
        type: 'object',
        required: ['easier', 'harder'],
        properties: {
          easier: { type: ['string', 'null'] },
          harder: { type: ['string', 'null'] },
        },
      },
      Exercise: {
        type: 'object',
        required: ['id', 'name', 'mod', 'category', 'gear', 'dose', 'rest', 'load', 'url'],
        properties: {
          id: { type: 'string' },
          name: { type: 'string' },
          mod: { type: 'string', enum: MODALITY_IDS },
          category: { type: 'string', enum: ['Push', 'Pull', 'Legs', 'Core'] },
          gear: { type: 'string' },
          gearGroup: { type: 'string' },
          liveMode: { type: 'string' },
          dose: { type: 'string' },
          rest: { type: 'string' },
          why: { type: 'string' },
          load: { type: 'object', additionalProperties: { type: 'number' } },
          topMuscles: {
            type: 'array',
            items: {
              type: 'object',
              properties: { muscle: { type: 'string' }, score: { type: 'number' } },
            },
          },
          muscleRoles: {
            type: 'object',
            properties: {
              primary: { type: 'array', items: { type: 'object' } },
              synergists: { type: 'array', items: { type: 'object' } },
            },
          },
          meta: { type: ['object', 'null'] },
          metaItems: { type: 'array', items: { type: 'object' } },
          cues: {
            type: 'array',
            items: {
              type: 'object',
              properties: { at: { type: 'string' }, text: { type: 'string' } },
            },
          },
          mistakes: { type: 'array', items: { type: 'string' } },
          tags: { type: 'array', items: { type: 'string' } },
          similar: { type: 'array', items: { type: 'string' } },
          progressions: { $ref: '#/components/schemas/ProgressionStep' },
          timer: {
            type: 'object',
            properties: {
              mode: { type: 'string', enum: ['rest', 'hold'] },
              seconds: { type: 'integer' },
              restSeconds: { type: 'integer' },
              holdSeconds: { type: 'integer' },
              prepDefault: { type: 'boolean' },
            },
          },
          url: { type: 'string', format: 'uri' },
        },
      },
    },
  },
};

mkdirSync(OUT_DIR, { recursive: true });

const files = [
  ['atlas.json', atlasDoc, 0],
  ['exercises.json', exercisesDoc, 0],
  ['muscles.json', musclesDoc, 2],
  ['modalities.json', modalitiesDoc, 2],
  ['presets.json', presetsDoc, 2],
  ['progressions.json', progressionsDoc, 2],
  ['openapi.json', openapiDoc, 2],
];

for (const [name, data, indent] of files) {
  const text = indent ? `${JSON.stringify(data, null, indent)}\n` : `${JSON.stringify(data)}\n`;
  const targetPath = resolve(OUT_DIR, name);
  writeFileSync(targetPath, text, 'utf8');
  console.log(`wrote api/v1/${name} (${(Buffer.byteLength(text, 'utf8') / 1024).toFixed(1)} KB)`);
}
