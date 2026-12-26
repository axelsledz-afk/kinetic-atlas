#!/usr/bin/env node
/**
 * Kinetic Atlas MCP Server (Model Context Protocol, stdio JSON-RPC 2.0).
 *
 * Zero-dependency Node.js ES module importing Kinetic Atlas's live data and
 * workout-planning modules directly.
 *
 * Transport rules:
 * - Newline-delimited JSON-RPC 2.0 over stdin/stdout (MCP 2024-11-05 & 2025-03-26).
 * - NEVER write anything except valid JSON-RPC frames to stdout.
 * - Diagnostic/error output goes strictly to stderr.
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { EXERCISES, TEMPLATES, rankFor, ranked, similar } from '../js/data/exercises.js';
import { GEAR, gearOf } from '../js/data/gear.js';
import { MODALITIES, MODALITY_IDS, metaItems, muscleRoles, normMods } from '../js/data/modalities.js';
import { GROUPS, MUSCLES, MUSCLE_IDS } from '../js/data/muscles.js';
import { progressionOf } from '../js/data/progressions.js';
import {
  KIT,
  MAIN,
  REST,
  SPORT_PRESETS,
  TIMES,
  TRAIN,
  facts,
  groupOf,
  loadSummary,
  makePlan,
  minutes,
  names,
  target,
  warmUp,
  writePlan,
} from '../js/plan.js';
import { comboOf, keyOf } from '../js/combo.js';

const SERVER_INFO = {
  name: 'kinetic-atlas',
  version: '1.0.0',
};
const SUPPORTED_PROTOCOLS = new Set(['2025-03-26', '2024-11-05']);
const DEFAULT_BASE_URL = 'https://axelsledz-afk.github.io/kinetic-atlas/';
const AI_INBOX_URL = process.env.KINETIC_ATLAS_API_URL || 'https://yivknohsrybsowxivcab.supabase.co/functions/v1/ai-inbox';
const SYNC_CONFIG_PATH = path.join(os.homedir(), '.gemini', 'config', 'kinetic-atlas-sync.json');
const SYNC_SETUP_HINT = 'Open Kinetic Atlas -> Workout -> Sign in -> Account -> Generate AI sync key, then save it to ~/.gemini/config/kinetic-atlas-sync.json or KINETIC_ATLAS_SYNC_TOKEN';
const ALL_EXERCISES = Object.values(EXERCISES);

// ---------------------------------------------------------------- helpers

function readSyncToken() {
  const envToken = typeof process.env.KINETIC_ATLAS_SYNC_TOKEN === 'string'
    ? process.env.KINETIC_ATLAS_SYNC_TOKEN.trim()
    : '';
  if (envToken) return envToken;
  try {
    const raw = fs.readFileSync(SYNC_CONFIG_PATH, 'utf8');
    const parsed = JSON.parse(raw);
    const fileToken = typeof parsed?.token === 'string' ? parsed.token.trim() : '';
    return fileToken || null;
  } catch {
    return null;
  }
}

function normalizeBaseUrl(raw) {
  let u = typeof raw === 'string' && raw.trim() ? raw.trim() : DEFAULT_BASE_URL;
  u = u.split('#')[0];
  if (!u.endsWith('/')) u += '/';
  return u;
}

const pause = (s) => (s < 120 ? `${s} s` : `${+(s / 60).toFixed(1)} min`);

function doseLabel(id) {
  const e = EXERCISES[id];
  const raw = facts(id).reps;
  const [n, side] = raw.split(' / ');
  const unit = /\d$/.test(n) ? (e?.mod === 'plyo' ? ' contacts' : ' reps') : '';
  return `${n}${unit}${side ? ` / ${side}` : ''}`;
}

/** Context-aware timer spec (matching js/workout.js Workout.timerSpec). */
function timerSpec(id, customRest) {
  const e = EXERCISES[id];
  if (!e) return null;
  const f = facts(id);
  const cleanReps = f.reps.replace(/\s*\([^)]*\)/g, '').trim();
  const hasSecReps = /^\d+(?:[–-]\d+)?\s*s\b/.test(cleanReps);
  const mod = e.mod || 'strength';
  const mode = (mod === 'iso' || mod === 'mobility' || (mod === 'stab' && (e.liveMode === 'static' || hasSecReps))) ? 'hold' : 'rest';

  const hasCustom = Number.isFinite(customRest) && customRest >= 30 && customRest <= 600;
  let restSeconds = 90;
  if (hasCustom) {
    restSeconds = Math.round(customRest);
  } else if (Array.isArray(f.rest) && f.rest.length === 2 && Number.isFinite(f.rest[0])) {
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

  const seconds = mode === 'hold' ? holdSeconds : restSeconds;
  return {
    id: e.id,
    name: e.name,
    mod,
    mode,
    seconds,
    restSeconds,
    holdSeconds,
    prepDefault: mode === 'hold',
  };
}

function calcWorkoutMinutes(items) {
  if (!items.length) return 0;
  const distinctParts = new Set(items.map((x) => x.part).filter(Boolean)).size;
  const warm = warmUp(60) + (distinctParts > 1 ? 2 * (distinctParts - 1) : 0);
  return warm + items.reduce((s, x) => s + minutes(x.id, x.sets, x.rest), 0);
}

function formatWorkoutText(items, totalMin, title) {
  const heading = title ? `${title}, about ${totalMin} min` : `Workout, about ${totalMin} min`;
  const out = [heading];
  const mods = new Set(items.map((x) => EXERCISES[x.id]?.mod || 'strength'));
  const showMod = mods.size > 1;
  let part;
  items.forEach((x, i) => {
    const e = EXERCISES[x.id];
    if (x.part !== part || !i) out.push('', ...(x.part ? [x.part] : []));
    part = x.part;
    const tag = showMod ? ` [${MODALITIES[e.mod]?.short || e.mod}]` : '';
    out.push(`${i + 1}. ${e.name}${tag}: ${x.sets} × ${doseLabel(x.id)}, rest ${x.rest ? pause(x.rest) : e.rest}`);
  });
  return out.join('\n');
}

/**
 * Shared Deep-Link Contract:
 *   <baseUrl>#/import/<item1>,<item2>,...[?title=<encodeURIComponent(title)>]
 * Each item:
 *   <id>:<sets> | <id>:<sets>:<rest> | <id>:<sets>:<rest>:<encodeURIComponent(part)>
 */
function buildImportUrl(items, title, baseUrl = DEFAULT_BASE_URL) {
  const base = normalizeBaseUrl(baseUrl);
  const encodedItems = items.slice(0, 40).map((item) => {
    const sets = Math.min(12, Math.max(1, Math.round(Number(item.sets) || 3)));
    const hasRest = Number.isFinite(item.rest) && item.rest >= 30 && item.rest <= 600;
    const rest = hasRest ? Math.round(item.rest) : 0;
    const part = typeof item.part === 'string' ? item.part.trim().slice(0, 80) : '';
    if (part) return `${item.id}:${sets}:${rest}:${encodeURIComponent(part)}`;
    if (hasRest) return `${item.id}:${sets}:${rest}`;
    return `${item.id}:${sets}`;
  });
  const cleanTitle = typeof title === 'string' ? title.trim().slice(0, 80) : '';
  const query = cleanTitle ? `?title=${encodeURIComponent(cleanTitle)}` : '';
  return `${base}#/import/${encodedItems.join(',')}${query}`;
}

function suggestExerciseIds(query, limit = 5) {
  const q = String(query || '').toLowerCase().trim();
  if (!q) return [];
  const qTokens = q.split(/[^a-z0-9]+/).filter(Boolean);
  const scored = ALL_EXERCISES.map((e) => {
    const idL = e.id.toLowerCase();
    const nameL = e.name.toLowerCase();
    let score = 0;
    if (idL === q || nameL === q) score += 100;
    if (idL.includes(q) || nameL.includes(q)) score += 40;
    if (q.includes(idL) || q.includes(nameL)) score += 30;
    const eTokens = `${idL} ${nameL}`.split(/[^a-z0-9]+/).filter(Boolean);
    for (const qt of qTokens) {
      if (eTokens.includes(qt)) score += 15;
      else if (eTokens.some((et) => et.startsWith(qt) || qt.startsWith(et))) score += 8;
    }
    return { score, id: e.id, name: e.name, mod: e.mod };
  })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || a.id.localeCompare(b.id))
    .slice(0, limit);
  return scored.map(({ id, name, mod }) => ({ id, name, mod }));
}

function suggestMuscleIds(query, limit = 5) {
  const q = String(query || '').toLowerCase().trim();
  const candidates = [
    ...MUSCLE_IDS.map((id) => ({ id, label: MUSCLES[id].name, type: 'muscle' })),
    ...Object.keys(TRAIN).map((id) => ({ id, label: TRAIN[id][0], type: 'group' })),
  ];
  const qTokens = q.split(/[^a-z0-9]+/).filter(Boolean);
  return candidates
    .map((c) => {
      const hay = `${c.id} ${c.label}`.toLowerCase();
      let score = 0;
      if (hay.includes(q)) score += 30;
      for (const t of qTokens) if (hay.includes(t)) score += 12;
      return { ...c, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ id, label, type }) => ({ id, label, type }));
}

function compactExercise(e, baseUrl = DEFAULT_BASE_URL) {
  const base = normalizeBaseUrl(baseUrl);
  return {
    id: e.id,
    name: e.name,
    mod: e.mod,
    category: e.cat,
    gear: e.gear,
    gearGroup: gearOf(e) || 'Other',
    dose: e.dose,
    rest: e.rest,
    topMuscles: e.top.slice(0, 4).map(([muscle, score]) => ({ muscle, score })),
    load: e.load,
    meta: e.meta,
    url: `${base}#/exercise/${e.id}`,
  };
}

function fullExercise(e, baseUrl = DEFAULT_BASE_URL) {
  const base = normalizeBaseUrl(baseUrl);
  const roles = muscleRoles(e);
  const prog = progressionOf(e.id);
  return {
    id: e.id,
    name: e.name,
    mod: e.mod,
    modalityLabel: MODALITIES[e.mod]?.label || e.mod,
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
      primary: roles.primary.map(([muscle, score]) => ({ muscle, name: MUSCLES[muscle]?.name || muscle, score })),
      synergists: roles.synergists.map(([muscle, score]) => ({ muscle, name: MUSCLES[muscle]?.name || muscle, score })),
    },
    meta: e.meta,
    metaItems: metaItems(e),
    cues: e.cues,
    mistakes: e.mistakes,
    progressions: {
      easier: prog.easier ? { id: prog.easier, name: EXERCISES[prog.easier]?.name || prog.easier, mod: EXERCISES[prog.easier]?.mod } : null,
      harder: prog.harder ? { id: prog.harder, name: EXERCISES[prog.harder]?.name || prog.harder, mod: EXERCISES[prog.harder]?.mod } : null,
    },
    similar: similar(e.id).map((sid) => ({ id: sid, name: EXERCISES[sid]?.name || sid, mod: EXERCISES[sid]?.mod })),
    timer: timerSpec(e.id),
    url: `${base}#/exercise/${e.id}`,
  };
}

function publicModality(id) {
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
    exerciseCount: ALL_EXERCISES.filter((e) => e.mod === id).length,
  };
}

function publicTrainGroups() {
  const out = {};
  for (const [key, [label, weights]] of Object.entries(TRAIN)) {
    out[key] = {
      key,
      label,
      tier: MAIN.includes(key) ? 'main' : 'secondary',
      muscles: weights,
    };
  }
  return out;
}

function publicMuscles(groupFilter) {
  const gq = typeof groupFilter === 'string' ? groupFilter.trim().toLowerCase() : '';
  const list = MUSCLE_IDS.map((id) => {
    const m = MUSCLES[id];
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
      url: `${DEFAULT_BASE_URL}#/muscle/${m.id}`,
    };
  }).filter((m) => !gq || m.group.toLowerCase().includes(gq));
  return list;
}

function validateWorkoutItems(rawItems) {
  if (!Array.isArray(rawItems) || !rawItems.length) {
    return { ok: false, error: 'items must be a non-empty array of { id, sets?, rest?, part? }.' };
  }
  if (rawItems.length > 40) {
    return { ok: false, error: 'Custom workouts support at most 40 exercises.' };
  }
  const invalid = [];
  const normalized = [];
  for (let i = 0; i < rawItems.length; i++) {
    const raw = rawItems[i];
    const id = typeof raw === 'string' ? raw.trim() : typeof raw?.id === 'string' ? raw.id.trim() : '';
    if (!id || !Object.hasOwn(EXERCISES, id)) {
      invalid.push({ index: i, id: id || null, suggestions: suggestExerciseIds(id) });
      continue;
    }
    const setsNum = Number(raw?.sets);
    const sets = Number.isFinite(setsNum) ? Math.min(12, Math.max(1, Math.round(setsNum))) : 3;
    const restNum = Number(raw?.rest);
    const rest = Number.isFinite(restNum) && restNum >= 30 && restNum <= 600 ? Math.round(restNum) : undefined;
    const part = typeof raw?.part === 'string' && raw.part.trim() ? raw.part.trim().slice(0, 80) : undefined;
    normalized.push({
      id,
      sets,
      ...(rest !== undefined ? { rest } : {}),
      ...(part !== undefined ? { part } : {}),
    });
  }
  if (invalid.length) {
    return {
      ok: false,
      error: `Invalid exercise ID(s): ${invalid.map((x) => x.id || `#${x.index}`).join(', ')}. Use search_exercises to find valid IDs.`,
      invalidIds: invalid,
    };
  }
  return { ok: true, items: normalized };
}

// ---------------------------------------------------------------- MCP resources

const RESOURCES = [
  {
    uri: 'kinetic-atlas://summary',
    name: 'Kinetic Atlas Summary',
    description: 'Overview of the 474-exercise, 35-muscle, 5-modality catalog, equipment filters, Sport & Goal presets, live URL, and deep-link syntax.',
    mimeType: 'application/json',
  },
  {
    uri: 'kinetic-atlas://muscles',
    name: 'Muscles Catalog',
    description: 'All 35 muscles grouped anatomically with Latin names, biomechanical roles, training tips, and workout builder group keys.',
    mimeType: 'application/json',
  },
  {
    uri: 'kinetic-atlas://modalities',
    name: 'Training Modalities',
    description: 'All 5 training modalities (strength, plyo, stab, iso, mobility) with theme colors, score labels, and KPI labels.',
    mimeType: 'application/json',
  },
  {
    uri: 'kinetic-atlas://presets',
    name: 'Sport & Goal Presets',
    description: 'All 5 Sport & Goal workout builder presets with default modalities and target muscle groups.',
    mimeType: 'application/json',
  },
];

function readResource(uri) {
  if (uri === 'kinetic-atlas://summary') {
    const byModality = Object.fromEntries(MODALITY_IDS.map((k) => [k, ALL_EXERCISES.filter((e) => e.mod === k).length]));
    return {
      name: 'Kinetic Atlas',
      version: SERVER_INFO.version,
      liveUrl: DEFAULT_BASE_URL,
      staticApiBaseUrl: `${DEFAULT_BASE_URL}api/v1/`,
      counts: {
        exercises: ALL_EXERCISES.length,
        muscles: MUSCLE_IDS.length,
        muscleGroups: GROUPS.length,
        modalities: MODALITY_IDS.length,
        presets: SPORT_PRESETS.length,
        byModality,
      },
      modalities: MODALITY_IDS,
      equipmentFilters: Object.fromEntries(Object.entries(KIT).map(([k, [label]]) => [k, label])),
      gearGroups: Object.keys(GEAR).filter((k) => k !== 'All'),
      presets: SPORT_PRESETS.map((p) => ({ id: p.id, label: p.label, hint: p.hint, mods: p.mods, keys: p.keys })),
      deepLinks: {
        exercise: `${DEFAULT_BASE_URL}#/exercise/<id>`,
        muscle: `${DEFAULT_BASE_URL}#/muscle/<muscleId>`,
        combo: `${DEFAULT_BASE_URL}#/combo/<muscle1>+<muscle2>:<weight>`,
        plan: `${DEFAULT_BASE_URL}#/plan/<minutes>/<part1>[/<part2>][?mod=strength+mobility&gear=all&v=0]`,
        import: `${DEFAULT_BASE_URL}#/import/<id>:<sets>[:<rest>[:<encodedPart>]],...[?title=<encodedTitle>]`,
        importRules: {
          sets: 'integer 1..12 (default 3)',
          rest: '0 (use exercise default) or integer 30..600 seconds',
          part: 'optional URI-encoded section heading (max 80 chars); use rest=0 when omitting custom rest',
          title: 'optional URI-encoded query parameter ?title=... (max 80 chars)',
          maxItems: 40,
        },
      },
    };
  }
  if (uri === 'kinetic-atlas://muscles') {
    const muscles = publicMuscles();
    const byGroup = Object.fromEntries(GROUPS.map((g) => [g, muscles.filter((m) => m.group === g)]));
    return {
      count: muscles.length,
      groups: GROUPS,
      byGroup,
      trainGroups: publicTrainGroups(),
    };
  }
  if (uri === 'kinetic-atlas://modalities') {
    return {
      count: MODALITY_IDS.length,
      modalityIds: MODALITY_IDS,
      modalities: MODALITY_IDS.map(publicModality),
    };
  }
  if (uri === 'kinetic-atlas://presets') {
    return {
      count: SPORT_PRESETS.length,
      presets: SPORT_PRESETS,
      templates: Object.entries(TEMPLATES).map(([id, [label, spec]]) => ({
        id,
        label,
        items: spec.split(' ').map((tok) => {
          const [exId, sets] = tok.split(':');
          return { id: exId, sets: Number(sets) };
        }),
      })),
    };
  }
  return null;
}

// ---------------------------------------------------------------- MCP tools

const TOOLS = [
  {
    name: 'list_muscles',
    description: 'List all 35 Kinetic Atlas muscles (with optional anatomical group filter) plus the TRAIN workout-builder muscle group keys.',
    inputSchema: {
      type: 'object',
      properties: {
        group: {
          type: 'string',
          description: 'Optional anatomical group filter (e.g. "Chest", "Shoulders", "Back", "Arms", "Core", "Hips & Glutes", "Upper Legs", "Lower Legs").',
        },
      },
      additionalProperties: false,
    },
  },
  {
    name: 'list_modalities_and_presets',
    description: 'List all 5 training modalities (strength, plyo, stab, iso, mobility), equipment filters (KIT), builder muscle groups (TRAIN), and all 5 Sport & Goal presets.',
    inputSchema: {
      type: 'object',
      properties: {},
      additionalProperties: false,
    },
  },
  {
    name: 'search_exercises',
    description: 'Search and filter all 474 exercises by text query, modalities, target muscle, equipment, category, and minimum score.',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string', description: 'Free-text search against exercise name, id, equipment, description, or metadata.' },
        modalities: {
          type: 'array',
          items: { type: 'string', enum: MODALITY_IDS },
          description: 'Filter to one or more modalities: strength, plyo, stab, iso, mobility.',
        },
        muscle: { type: 'string', description: 'Muscle ID (e.g. "glute-max", "lats", "rotator-cuff") or TRAIN group key (e.g. "chest", "hamstrings").' },
        equipment: { type: 'string', description: 'Equipment filter key (all, machines, free, dumbbells, body), gear group (Barbell, Cables, Dumbbells, Machines, Kettlebell, Bodyweight), or substring.' },
        category: { type: 'string', enum: ['Push', 'Pull', 'Legs', 'Core'], description: 'Movement category filter.' },
        min_score: { type: 'number', minimum: 0, maximum: 100, description: 'Minimum muscle score (for the specified muscle, or peak muscle score if no muscle is specified).' },
        limit: { type: 'integer', minimum: 1, maximum: 100, default: 25, description: 'Max results to return (default 25, max 100).' },
      },
      additionalProperties: false,
    },
  },
  {
    name: 'get_exercise',
    description: 'Get complete details for one or more exercises by ID: full muscle load scores, primary/synergist roles, modality KPIs, form cues, common mistakes, easier/harder progressions, similar exercises, recommended rest/hold timer spec, and live 3D URL.',
    inputSchema: {
      type: 'object',
      properties: {
        id: { type: 'string', description: 'Single exercise ID (e.g. "barbell-rdl", "mob-90-90-hip-switches").' },
        ids: {
          type: 'array',
          items: { type: 'string' },
          description: 'Array of exercise IDs to fetch in one call (up to 40).',
        },
      },
      additionalProperties: false,
    },
  },
  {
    name: 'rank_for_muscle',
    description: 'Rank top exercises for a single muscle or a weighted multi-muscle combination across selected modalities. For multiple muscles, also returns the optimal multi-exercise split when no single exercise covers all targets well.',
    inputSchema: {
      type: 'object',
      properties: {
        muscle: { type: 'string', description: 'Single muscle ID (e.g. "side-delts", "hamstrings-inner") or TRAIN group key.' },
        muscles: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string', description: 'Muscle ID.' },
              weight: { type: 'number', minimum: 1, maximum: 3, default: 1, description: 'Relative priority weight (1–3).' },
            },
            required: ['id'],
            additionalProperties: false,
          },
          description: 'Weighted list of muscles for multi-muscle combo ranking.',
        },
        modalities: {
          type: 'array',
          items: { type: 'string', enum: MODALITY_IDS },
          default: ['strength'],
          description: 'Modalities to include (default ["strength"]).',
        },
        limit: { type: 'integer', minimum: 1, maximum: 50, default: 10, description: 'Maximum exercises to return (default 10).' },
      },
      additionalProperties: false,
    },
  },
  {
    name: 'generate_workout',
    description: 'Generate an optimized, timed workout using Kinetic Atlas’s real makePlan() engine. Supports Sport & Goal presets, custom muscle lists (1 part or 2 halves), 1–5 modalities, equipment filters, and returns both live planUrl and 1-click importUrl.',
    inputSchema: {
      type: 'object',
      properties: {
        minutes: { type: 'integer', minimum: 10, maximum: 180, default: 45, description: 'Session length in minutes (10–180, default 45).' },
        preset: {
          type: 'string',
          enum: SPORT_PRESETS.map((p) => p.id),
          description: 'Optional Sport & Goal preset: field-court, running, tendon-joint, desk-reset, hypertrophy.',
        },
        muscles: {
          description: 'Target TRAIN group keys or single muscle IDs: either string[] for one block, or [string[], string[]] for two halves.',
          oneOf: [
            { type: 'array', items: { type: 'string' } },
            { type: 'array', items: { type: 'array', items: { type: 'string' } }, minItems: 1, maxItems: 2 },
          ],
        },
        modalities: {
          type: 'array',
          items: { type: 'string', enum: MODALITY_IDS },
          description: '1–5 modalities (overrides preset modalities if specified).',
        },
        equipment: {
          type: 'string',
          enum: Object.keys(KIT),
          default: 'all',
          description: 'Equipment availability: all, machines, free, dumbbells, body.',
        },
        version: { type: 'integer', minimum: 0, maximum: 999, default: 0, description: 'Variation seed (0–999); higher versions rotate exercise selection.' },
        title: { type: 'string', description: 'Optional workout title included in the formatted text and importUrl.' },
        baseUrl: { type: 'string', description: 'Optional base URL override (default https://axelsledz-afk.github.io/kinetic-atlas/).' },
      },
      additionalProperties: false,
    },
  },
  {
    name: 'create_custom_workout',
    description: 'Compose any custom workout from Kinetic Atlas exercise IDs with custom sets, rest, optional section headings (part), and title. Validates every ID, calculates exact session duration, muscle load heatmap stats, and timer specs, and returns a 1-click live importUrl (#/import/...) that loads directly into Kinetic Atlas.',
    inputSchema: {
      type: 'object',
      properties: {
        items: {
          type: 'array',
          minItems: 1,
          maxItems: 40,
          items: {
            type: 'object',
            properties: {
              id: { type: 'string', description: 'Valid Kinetic Atlas exercise ID.' },
              sets: { type: 'integer', minimum: 1, maximum: 12, default: 3, description: 'Number of sets (1–12, default 3).' },
              rest: { type: 'integer', minimum: 0, maximum: 600, description: 'Optional custom rest in seconds (30–600; 0 or omit for exercise default).' },
              part: { type: 'string', description: 'Optional section heading (e.g. "Warm-Up", "Strength", "Finisher"; max 80 chars).' },
            },
            required: ['id'],
            additionalProperties: false,
          },
          description: 'Ordered list of exercises in the custom workout (1–40 items).',
        },
        title: { type: 'string', description: 'Optional workout title (max 80 chars, shown in toast upon import).' },
        baseUrl: { type: 'string', description: 'Optional base URL override (default https://axelsledz-afk.github.io/kinetic-atlas/).' },
      },
      required: ['items'],
      additionalProperties: false,
    },
  },
  {
    name: 'analyze_workout',
    description: 'Analyze muscle load distribution (0–99% per muscle), hard sets, total session AU & tier, modality mix, estimated minutes, and recommended rest/hold timer specs for a list of exercises.',
    inputSchema: {
      type: 'object',
      properties: {
        items: {
          type: 'array',
          minItems: 1,
          maxItems: 40,
          items: {
            type: 'object',
            properties: {
              id: { type: 'string', description: 'Valid Kinetic Atlas exercise ID.' },
              sets: { type: 'integer', minimum: 1, maximum: 12, default: 3 },
              rest: { type: 'integer', minimum: 0, maximum: 600 },
              part: { type: 'string' },
            },
            required: ['id'],
            additionalProperties: false,
          },
        },
        target_muscles: {
          type: 'array',
          items: { type: 'string' },
          description: 'Optional list of TRAIN group keys or single muscle IDs to compute weighted targetPct.',
        },
      },
      required: ['items'],
      additionalProperties: false,
    },
  },
  {
    name: 'push_workout_to_account',
    description: 'Push a validated workout directly into the signed-in user\'s Kinetic Atlas AI Inbox (or Saved workouts) using their optional AI sync key. Always also computes minutes, loadSummary, and a 1-click fallback importUrl (#/import/...); if no sync key is configured yet, returns synced: false with setupHint and the working importUrl without failing.',
    inputSchema: {
      type: 'object',
      properties: {
        title: { type: 'string', description: 'Workout title (1–120 chars).' },
        note: { type: 'string', description: 'Optional short coach note shown in the AI Inbox (max 400 chars).' },
        source: {
          type: 'string',
          enum: ['ai', 'user'],
          default: 'ai',
          description: 'Destination bucket: "ai" (AI Inbox, default) or "user" (Saved workouts).',
        },
        items: {
          type: 'array',
          minItems: 1,
          maxItems: 40,
          items: {
            type: 'object',
            properties: {
              id: { type: 'string', description: 'Valid Kinetic Atlas exercise ID.' },
              sets: { type: 'integer', minimum: 1, maximum: 12, default: 3, description: 'Number of sets (1–12, default 3).' },
              rest: { type: 'integer', minimum: 0, maximum: 600, description: 'Optional custom rest in seconds (30–600; 0 or omit for exercise default).' },
              part: { type: 'string', description: 'Optional section heading (max 80 chars).' },
            },
            required: ['id'],
            additionalProperties: false,
          },
          description: 'Ordered list of exercises in the workout (1–40 items).',
        },
        baseUrl: { type: 'string', description: 'Optional base URL override (default https://axelsledz-afk.github.io/kinetic-atlas/).' },
      },
      required: ['title', 'items'],
      additionalProperties: false,
    },
  },
  {
    name: 'list_account_workouts',
    description: 'List the signed-in user\'s Saved workouts and AI Inbox sessions from their Kinetic Atlas account. Returns synced: false with setupHint if no AI sync key is configured yet.',
    inputSchema: {
      type: 'object',
      properties: {
        source: {
          type: 'string',
          enum: ['ai', 'user'],
          description: 'Optional filter: "ai" (AI Inbox only) or "user" (Saved workouts only). Omit to list all.',
        },
      },
      additionalProperties: false,
    },
  },
];

// ---------------------------------------------------------------- tool handlers

function handleListMuscles(args = {}) {
  const muscles = publicMuscles(args.group);
  const trainGroups = publicTrainGroups();
  return {
    total: muscles.length,
    groups: GROUPS,
    filter: args.group || null,
    muscles,
    trainGroups,
  };
}

function handleListModalitiesAndPresets() {
  return {
    modalities: MODALITY_IDS.map(publicModality),
    equipmentFilters: Object.entries(KIT).map(([id, [label]]) => ({ id, label })),
    gearGroups: Object.keys(GEAR).filter((k) => k !== 'All'),
    trainGroups: publicTrainGroups(),
    mainTrainKeys: MAIN,
    secondaryTrainKeys: REST,
    defaultDurations: TIMES,
    presets: SPORT_PRESETS,
    templates: Object.entries(TEMPLATES).map(([id, [label, spec]]) => ({
      id,
      label,
      items: spec.split(' ').map((tok) => {
        const [exId, sets] = tok.split(':');
        return { id: exId, sets: Number(sets) };
      }),
    })),
  };
}

function handleSearchExercises(args = {}) {
  const q = typeof args.query === 'string' ? args.query.trim().toLowerCase() : '';
  const modList = args.modalities?.length ? normMods(args.modalities) : null;
  const modSet = modList ? new Set(modList) : null;
  const cat = typeof args.category === 'string' ? args.category.trim().toLowerCase() : '';
  const eq = typeof args.equipment === 'string' ? args.equipment.trim() : '';
  const eqLow = eq.toLowerCase();
  const minScore = Number.isFinite(Number(args.min_score)) ? Number(args.min_score) : null;
  const limit = Math.min(100, Math.max(1, Number.isFinite(Number(args.limit)) ? Math.round(Number(args.limit)) : 25));

  // Support either single muscle ID or TRAIN group key
  let muscleIds = null;
  if (typeof args.muscle === 'string' && args.muscle.trim()) {
    const mk = args.muscle.trim();
    if (Object.hasOwn(MUSCLES, mk)) {
      muscleIds = [mk];
    } else if (Object.hasOwn(TRAIN, mk)) {
      muscleIds = Object.keys(TRAIN[mk][1]);
    } else {
      return {
        isError: true,
        payload: {
          error: `Unknown muscle or group "${mk}".`,
          suggestions: suggestMuscleIds(mk),
        },
      };
    }
  }

  const scoreForTarget = (e) => {
    if (!muscleIds) return e.top[0]?.[1] || 0;
    return Math.max(...muscleIds.map((m) => e.load[m] || 0));
  };

  const matchesEquipment = (e) => {
    if (!eq || eqLow === 'all') return true;
    if (Object.hasOwn(KIT, eqLow)) return KIT[eqLow][1](e);
    const gg = (gearOf(e) || 'Other').toLowerCase();
    if (gg === eqLow) return true;
    return e.gear.toLowerCase().includes(eqLow) || gg.includes(eqLow);
  };

  const qTokens = q ? q.split(/\s+/).filter(Boolean) : [];
  const matchesQuery = (e) => {
    if (!qTokens.length) return true;
    const metaText = e.meta ? Object.values(e.meta).flat().join(' ') : '';
    const muscleText = e.top.map(([m]) => `${m} ${MUSCLES[m]?.name || ''}`).join(' ');
    const hay = `${e.id} ${e.name} ${e.gear} ${e.cat} ${e.mod} ${e.why} ${metaText} ${muscleText}`.toLowerCase();
    return qTokens.every((t) => hay.includes(t));
  };

  const filtered = ALL_EXERCISES.filter((e) => {
    if (modSet && !modSet.has(e.mod)) return false;
    if (cat && e.cat.toLowerCase() !== cat) return false;
    if (!matchesEquipment(e)) return false;
    if (muscleIds) {
      const s = scoreForTarget(e);
      if (s <= 0) return false;
      if (minScore !== null && s < minScore) return false;
    } else if (minScore !== null && scoreForTarget(e) < minScore) {
      return false;
    }
    if (!matchesQuery(e)) return false;
    return true;
  });

  filtered.sort((a, b) => {
    if (muscleIds) {
      const diff = scoreForTarget(b) - scoreForTarget(a);
      if (diff !== 0) return diff;
    }
    if (q) {
      const aExact = (a.id.toLowerCase() === q || a.name.toLowerCase() === q) ? 2 : (a.name.toLowerCase().includes(q) || a.id.includes(q)) ? 1 : 0;
      const bExact = (b.id.toLowerCase() === q || b.name.toLowerCase() === q) ? 2 : (b.name.toLowerCase().includes(q) || b.id.includes(q)) ? 1 : 0;
      if (aExact !== bExact) return bExact - aExact;
    }
    return scoreForTarget(b) - scoreForTarget(a) || a.name.localeCompare(b.name);
  });

  return {
    total: filtered.length,
    returned: Math.min(filtered.length, limit),
    exercises: filtered.slice(0, limit).map((e) => {
      const rec = compactExercise(e);
      if (muscleIds) rec.targetScore = scoreForTarget(e);
      return rec;
    }),
  };
}

function handleGetExercise(args = {}) {
  const single = typeof args.id === 'string' && args.id.trim() && !Array.isArray(args.ids);
  const rawIds = single ? [args.id.trim()] : Array.isArray(args.ids) ? args.ids.map((x) => String(x || '').trim()).filter(Boolean) : [];
  if (!rawIds.length) {
    return { isError: true, payload: { error: 'Provide either "id" (string) or "ids" (string[]).' } };
  }
  const uniqueIds = [...new Set(rawIds)].slice(0, 40);
  const found = [];
  const notFound = [];
  for (const id of uniqueIds) {
    if (Object.hasOwn(EXERCISES, id)) found.push(fullExercise(EXERCISES[id]));
    else notFound.push({ id, suggestions: suggestExerciseIds(id) });
  }
  if (!found.length) {
    return {
      isError: true,
      payload: {
        error: `Exercise ID(s) not found: ${notFound.map((x) => x.id).join(', ')}.`,
        notFound,
      },
    };
  }
  if (single) return found[0];
  return {
    count: found.length,
    exercises: found,
    ...(notFound.length ? { notFound } : {}),
  };
}

function handleRankForMuscle(args = {}) {
  const mods = normMods(args.modalities?.length ? args.modalities : ['strength']);
  const limit = Math.min(50, Math.max(1, Number.isFinite(Number(args.limit)) ? Math.round(Number(args.limit)) : 10));

  // Build selection
  let sel = [];
  if (Array.isArray(args.muscles) && args.muscles.length) {
    const invalid = [];
    const seen = new Set();
    for (const item of args.muscles) {
      const id = typeof item === 'string' ? item.trim() : typeof item?.id === 'string' ? item.id.trim() : '';
      const w = Number.isFinite(Number(item?.weight)) ? Math.min(3, Math.max(1, Math.round(Number(item.weight)))) : 1;
      if (Object.hasOwn(MUSCLES, id)) {
        if (!seen.has(id)) { seen.add(id); sel.push([id, w]); }
      } else {
        invalid.push({ id, suggestions: suggestMuscleIds(id) });
      }
    }
    if (invalid.length) {
      return { isError: true, payload: { error: `Unknown muscle ID(s): ${invalid.map((x) => x.id).join(', ')}.`, invalid } };
    }
  } else if (typeof args.muscle === 'string' && args.muscle.trim()) {
    const mk = args.muscle.trim();
    if (Object.hasOwn(MUSCLES, mk)) {
      sel = [[mk, 1]];
    } else if (Object.hasOwn(TRAIN, mk)) {
      const entries = Object.entries(TRAIN[mk][1]);
      const maxW = Math.max(...entries.map(([, v]) => v));
      sel = entries.map(([m, v]) => [m, Math.max(1, Math.min(3, Math.round((v / maxW) * 2)))]);
    } else {
      return { isError: true, payload: { error: `Unknown muscle or group "${mk}".`, suggestions: suggestMuscleIds(mk) } };
    }
  } else {
    return { isError: true, payload: { error: 'Provide either "muscle" (string) or "muscles" (array of { id, weight? }).' } };
  }

  if (sel.length === 1) {
    const m = sel[0][0];
    const baseIds = rankFor(m, mods);
    let ids = [...baseIds];
    if (limit > ids.length) {
      const seen = new Set(ids);
      const extra = ranked(mods)
        .filter((e) => !seen.has(e.id) && (e.load[m] || 0) > 0)
        .sort((a, b) => (b.load[m] || 0) - (a.load[m] || 0))
        .map((e) => e.id);
      ids = [...ids, ...extra];
    }
    ids = ids.slice(0, limit);
    return {
      mode: 'single',
      muscle: { id: m, name: MUSCLES[m].name, group: MUSCLES[m].group, latin: MUSCLES[m].latin },
      modalities: mods,
      count: ids.length,
      exercises: ids.map((id, idx) => {
        const e = EXERCISES[id];
        return {
          rank: idx + 1,
          id: e.id,
          name: e.name,
          mod: e.mod,
          score: e.load[m] || 0,
          gear: e.gear,
          dose: e.dose,
          rest: e.rest,
          meta: e.meta,
          url: `${DEFAULT_BASE_URL}#/exercise/${e.id}`,
        };
      }),
      url: `${DEFAULT_BASE_URL}#/muscle/${m}`,
    };
  }

  const combo = comboOf(sel, mods);
  let list = combo.list;
  if (limit > list.length) {
    const seen = new Set(list.map((x) => x.id));
    const totalW = sel.reduce((s, [, w]) => s + w, 0) || 1;
    const extra = ranked(mods)
      .filter((e) => !seen.has(e.id) && sel.every(([m]) => (e.load[m] || 0) >= 25))
      .map((e) => ({
        id: e.id,
        score: Math.round(sel.reduce((s, [m, w]) => s + w * (e.load[m] || 0), 0) / totalW),
      }))
      .sort((a, b) => b.score - a.score);
    list = [...list, ...extra];
  }
  list = list.slice(0, limit);

  return {
    mode: 'combo',
    muscles: sel.map(([id, weight]) => ({ id, name: MUSCLES[id].name, weight })),
    modalities: mods,
    count: list.length,
    exercises: list.map((x, idx) => {
      const e = EXERCISES[x.id];
      return {
        rank: idx + 1,
        id: e.id,
        name: e.name,
        mod: e.mod,
        score: x.score,
        perMuscle: Object.fromEntries(sel.map(([m]) => [m, e.load[m] || 0])),
        gear: e.gear,
        dose: e.dose,
        rest: e.rest,
        url: `${DEFAULT_BASE_URL}#/exercise/${e.id}`,
      };
    }),
    split: combo.split
      ? {
          combinedScore: combo.split.score,
          exercises: combo.split.ids.map((id) => {
            const e = EXERCISES[id];
            return {
              id: e.id,
              name: e.name,
              mod: e.mod,
              gear: e.gear,
              perMuscle: Object.fromEntries(sel.map(([m]) => [m, e.load[m] || 0])),
              url: `${DEFAULT_BASE_URL}#/exercise/${e.id}`,
            };
          }),
        }
      : null,
    url: `${DEFAULT_BASE_URL}#/combo/${keyOf(sel)}`,
  };
}

function handleGenerateWorkout(args = {}) {
  const base = normalizeBaseUrl(args.baseUrl);
  const rawMin = Number.isFinite(Number(args.minutes)) ? Number(args.minutes) : 45;
  const min = Math.min(180, Math.max(10, Math.round(rawMin / 5) * 5));

  let presetObj = null;
  if (typeof args.preset === 'string' && args.preset.trim()) {
    presetObj = SPORT_PRESETS.find((p) => p.id === args.preset.trim());
    if (!presetObj) {
      return {
        isError: true,
        payload: {
          error: `Unknown preset "${args.preset}". Valid presets: ${SPORT_PRESETS.map((p) => p.id).join(', ')}.`,
        },
      };
    }
  }

  const gear = typeof args.equipment === 'string' && args.equipment.trim() ? args.equipment.trim() : 'all';
  if (!Object.hasOwn(KIT, gear)) {
    return {
      isError: true,
      payload: {
        error: `Unknown equipment filter "${gear}". Valid values: ${Object.keys(KIT).join(', ')}.`,
      },
    };
  }

  const mods = args.modalities?.length
    ? normMods(args.modalities)
    : presetObj
      ? normMods(presetObj.mods)
      : ['strength'];

  // Parse parts from muscles or preset
  let rawParts;
  if (Array.isArray(args.muscles) && args.muscles.length) {
    if (Array.isArray(args.muscles[0])) {
      rawParts = args.muscles.slice(0, 2);
    } else {
      rawParts = [args.muscles];
    }
  } else if (presetObj?.keys?.length) {
    rawParts = [presetObj.keys];
  } else {
    rawParts = [['chest', 'back', 'shoulders', 'quads', 'hamstrings']];
  }

  const invalidKeys = [];
  const used = new Set();
  const parts = rawParts.map((partKeys) => {
    if (!Array.isArray(partKeys)) return [];
    const clean = [];
    for (const rawK of partKeys) {
      const k = String(rawK || '').trim();
      if (!target(k)) {
        invalidKeys.push({ key: k, suggestions: suggestMuscleIds(k) });
      } else if (!used.has(k)) {
        used.add(k);
        clean.push(k);
      }
    }
    return clean;
  }).filter((p) => p.length > 0);

  if (invalidKeys.length) {
    return {
      isError: true,
      payload: {
        error: `Unknown muscle/group key(s): ${invalidKeys.map((x) => x.key).join(', ')}.`,
        invalidKeys,
        validTrainKeys: Object.keys(TRAIN),
      },
    };
  }
  if (!parts.length) {
    return { isError: true, payload: { error: 'No valid target muscles provided.' } };
  }

  const v = Number.isFinite(Number(args.version)) ? Math.min(999, Math.max(0, Math.round(Number(args.version)))) : 0;
  const cfg = { min, parts, gear, mods, v, swaps: {} };
  const plan = makePlan(cfg);

  const multiPart = plan.parts.length > 1;
  const importItems = [];
  const enrichedParts = plan.parts.map((q, idx) => {
    const partLabel = multiPart ? `Part ${idx + 1}: ${names(q.keys)}` : undefined;
    return {
      label: names(q.keys),
      keys: q.keys,
      warmUpMinutes: q.warm,
      usedMinutes: q.used,
      budgetMinutes: Math.round(q.budget),
      missedTargets: q.missed,
      items: q.items.map((x) => {
        const e = EXERCISES[x.id];
        importItems.push({
          id: x.id,
          sets: x.sets,
          rest: x.rest,
          ...(partLabel ? { part: partLabel } : {}),
        });
        return {
          id: x.id,
          name: e.name,
          mod: e.mod,
          gear: e.gear,
          group: x.group,
          sets: x.sets,
          dose: e.dose,
          restSeconds: x.rest,
          minutes: x.min,
          timer: timerSpec(x.id, x.rest),
          url: `${base}#/exercise/${x.id}`,
        };
      }),
    };
  });

  const cleanTitle = typeof args.title === 'string' && args.title.trim()
    ? args.title.trim().slice(0, 80)
    : presetObj
      ? `${presetObj.label} (${min} min)`
      : `${min} min ${parts.map((p) => names(p)).join(' / ')}`.slice(0, 80);

  const planUrl = `${base}#/plan/${writePlan(cfg)}`;
  const importUrl = buildImportUrl(importItems, cleanTitle, base);
  const text = formatWorkoutText(importItems, plan.total, cleanTitle);

  return {
    title: cleanTitle,
    preset: presetObj ? presetObj.id : null,
    config: { minutes: min, parts, equipment: gear, modalities: mods, version: v },
    totalMinutes: plan.total,
    exerciseCount: plan.count,
    totalSets: plan.sets,
    parts: enrichedParts,
    loadSummary: plan.stats,
    text,
    planUrl,
    importUrl,
  };
}

function handleCreateCustomWorkout(args = {}) {
  const validated = validateWorkoutItems(args.items);
  if (!validated.ok) {
    return {
      isError: true,
      payload: {
        error: validated.error,
        ...(validated.invalidIds ? { invalidIds: validated.invalidIds } : {}),
      },
    };
  }
  const base = normalizeBaseUrl(args.baseUrl);
  const items = validated.items;
  const cleanTitle = typeof args.title === 'string' && args.title.trim() ? args.title.trim().slice(0, 80) : null;
  const totalMinutes = calcWorkoutMinutes(items);
  const stats = loadSummary(items);
  const importUrl = buildImportUrl(items, cleanTitle, base);
  const text = formatWorkoutText(items, totalMinutes, cleanTitle);

  const enrichedItems = items.map((x) => {
    const e = EXERCISES[x.id];
    const tSpec = timerSpec(x.id, x.rest);
    return {
      id: x.id,
      name: e.name,
      mod: e.mod,
      gear: e.gear,
      sets: x.sets,
      dose: e.dose,
      restSeconds: x.rest ?? null,
      defaultRest: e.rest,
      ...(x.part ? { part: x.part } : {}),
      estimatedMinutes: minutes(x.id, x.sets, x.rest),
      timer: tSpec,
      url: `${base}#/exercise/${x.id}`,
    };
  });

  return {
    title: cleanTitle,
    minutes: totalMinutes,
    exerciseCount: items.length,
    totalSets: items.reduce((s, x) => s + x.sets, 0),
    items: enrichedItems,
    loadSummary: stats,
    text,
    importUrl,
  };
}

function handleAnalyzeWorkout(args = {}) {
  const validated = validateWorkoutItems(args.items);
  if (!validated.ok) {
    return {
      isError: true,
      payload: {
        error: validated.error,
        ...(validated.invalidIds ? { invalidIds: validated.invalidIds } : {}),
      },
    };
  }
  const items = validated.items;
  let targetKeys = null;
  if (Array.isArray(args.target_muscles) && args.target_muscles.length) {
    const invalidTargets = [];
    targetKeys = [];
    for (const raw of args.target_muscles) {
      const k = String(raw || '').trim();
      if (target(k)) targetKeys.push(k);
      else invalidTargets.push({ key: k, suggestions: suggestMuscleIds(k) });
    }
    if (invalidTargets.length) {
      return {
        isError: true,
        payload: {
          error: `Unknown target_muscles key(s): ${invalidTargets.map((x) => x.key).join(', ')}.`,
          invalidTargets,
        },
      };
    }
  }

  const totalMinutes = calcWorkoutMinutes(items);
  const stats = loadSummary(items, targetKeys);
  const topMusclesLoaded = Object.entries(stats.muscleLoad)
    .map(([muscle, loadPct]) => ({
      muscle,
      name: MUSCLES[muscle]?.name || muscle,
      loadPct,
      hardSets: stats.volume[muscle] || 0,
    }))
    .sort((a, b) => b.loadPct - a.loadPct || b.hardSets - a.hardSets);

  return {
    minutes: totalMinutes,
    exerciseCount: items.length,
    totalSets: items.reduce((s, x) => s + x.sets, 0),
    targetMuscles: targetKeys,
    loadSummary: stats,
    topMusclesLoaded,
    timerSpecs: items.map((x) => ({
      ...timerSpec(x.id, x.rest),
      sets: x.sets,
      ...(x.part ? { part: x.part } : {}),
    })),
  };
}

async function handlePushWorkoutToAccount(args = {}) {
  const cleanTitle = typeof args.title === 'string' ? args.title.trim() : '';
  if (!cleanTitle || cleanTitle.length > 120) {
    return {
      isError: true,
      payload: { error: 'title is required and must be between 1 and 120 characters.' },
    };
  }

  let source = 'ai';
  if (args.source !== undefined && args.source !== null) {
    if (args.source !== 'ai' && args.source !== 'user') {
      return {
        isError: true,
        payload: { error: 'source must be "ai" or "user".' },
      };
    }
    source = args.source;
  }

  let cleanNote = null;
  if (args.note !== undefined && args.note !== null) {
    if (typeof args.note !== 'string') {
      return { isError: true, payload: { error: 'note must be a string.' } };
    }
    const trimmed = args.note.trim();
    if (trimmed.length > 400) {
      return { isError: true, payload: { error: 'note must be at most 400 characters.' } };
    }
    cleanNote = trimmed || null;
  }

  const validated = validateWorkoutItems(args.items);
  if (!validated.ok) {
    return {
      isError: true,
      payload: {
        error: validated.error,
        ...(validated.invalidIds ? { invalidIds: validated.invalidIds } : {}),
      },
    };
  }

  const base = normalizeBaseUrl(args.baseUrl);
  const items = validated.items;
  const totalMinutes = calcWorkoutMinutes(items);
  const stats = loadSummary(items);
  const importUrl = buildImportUrl(items, cleanTitle, base);
  const workoutUrl = `${base}#/workout`;

  const token = readSyncToken();
  if (!token) {
    return {
      synced: false,
      setupHint: SYNC_SETUP_HINT,
      importUrl,
      loadSummary: stats,
      minutes: totalMinutes,
    };
  }

  try {
    const res = await fetch(AI_INBOX_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        title: cleanTitle,
        ...(cleanNote !== null ? { note: cleanNote } : {}),
        source,
        items,
      }),
      signal: AbortSignal.timeout(15000),
    });

    const data = await res.json().catch(() => null);
    if (!res.ok) {
      return {
        synced: false,
        status: res.status,
        error: data?.error || `Sync request failed with HTTP ${res.status}`,
        setupHint: SYNC_SETUP_HINT,
        importUrl,
        loadSummary: stats,
        minutes: totalMinutes,
      };
    }

    return {
      synced: true,
      workout: data?.workout ?? data,
      workoutUrl,
      importUrl,
      loadSummary: stats,
      minutes: totalMinutes,
    };
  } catch (err) {
    return {
      synced: false,
      error: `Unable to reach AI Inbox service: ${err?.message || err}`,
      setupHint: SYNC_SETUP_HINT,
      importUrl,
      loadSummary: stats,
      minutes: totalMinutes,
    };
  }
}

async function handleListAccountWorkouts(args = {}) {
  let source = null;
  if (args.source !== undefined && args.source !== null) {
    if (args.source !== 'ai' && args.source !== 'user') {
      return {
        isError: true,
        payload: { error: 'source must be "ai" or "user".' },
      };
    }
    source = args.source;
  }

  const token = readSyncToken();
  if (!token) {
    return {
      synced: false,
      setupHint: SYNC_SETUP_HINT,
      workouts: [],
      workoutUrl: `${DEFAULT_BASE_URL}#/workout`,
    };
  }

  const url = source ? `${AI_INBOX_URL}?source=${encodeURIComponent(source)}` : AI_INBOX_URL;
  try {
    const res = await fetch(url, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
      },
      signal: AbortSignal.timeout(15000),
    });

    const data = await res.json().catch(() => null);
    if (!res.ok) {
      return {
        synced: false,
        status: res.status,
        error: data?.error || `Account workouts request failed with HTTP ${res.status}`,
        setupHint: SYNC_SETUP_HINT,
        workouts: [],
        workoutUrl: `${DEFAULT_BASE_URL}#/workout`,
      };
    }

    const workouts = Array.isArray(data?.workouts) ? data.workouts : [];
    return {
      synced: true,
      source: source || 'all',
      count: workouts.length,
      workouts,
      workoutUrl: `${DEFAULT_BASE_URL}#/workout`,
    };
  } catch (err) {
    return {
      synced: false,
      error: `Unable to reach AI Inbox service: ${err?.message || err}`,
      setupHint: SYNC_SETUP_HINT,
      workouts: [],
      workoutUrl: `${DEFAULT_BASE_URL}#/workout`,
    };
  }
}

async function dispatchTool(name, args) {
  let result;
  switch (name) {
    case 'list_muscles':
      result = handleListMuscles(args);
      break;
    case 'list_modalities_and_presets':
      result = handleListModalitiesAndPresets();
      break;
    case 'search_exercises':
      result = handleSearchExercises(args);
      break;
    case 'get_exercise':
      result = handleGetExercise(args);
      break;
    case 'rank_for_muscle':
      result = handleRankForMuscle(args);
      break;
    case 'generate_workout':
      result = handleGenerateWorkout(args);
      break;
    case 'create_custom_workout':
      result = handleCreateCustomWorkout(args);
      break;
    case 'analyze_workout':
      result = handleAnalyzeWorkout(args);
      break;
    case 'push_workout_to_account':
      result = await handlePushWorkoutToAccount(args);
      break;
    case 'list_account_workouts':
      result = await handleListAccountWorkouts(args);
      break;
    default:
      return { unknown: true };
  }
  if (result && result.isError && 'payload' in result) {
    return {
      isError: true,
      content: [{ type: 'text', text: JSON.stringify(result.payload, null, 2) }],
    };
  }
  return {
    content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
  };
}

// ---------------------------------------------------------------- JSON-RPC stdio transport

function send(msg) {
  process.stdout.write(`${JSON.stringify(msg)}\n`);
}

function sendResult(id, result) {
  send({ jsonrpc: '2.0', id, result });
}

function sendError(id, code, message, data) {
  const err = data !== undefined ? { code, message, data } : { code, message };
  send({ jsonrpc: '2.0', id, error: err });
}

async function handleMessage(msg) {
  if (!msg || typeof msg !== 'object' || msg.jsonrpc !== '2.0' || typeof msg.method !== 'string') {
    if (msg && Object.hasOwn(msg, 'id')) sendError(msg.id, -32600, 'Invalid Request');
    return;
  }

  const hasId = Object.hasOwn(msg, 'id') && msg.id !== undefined;
  const { id, method, params = {} } = msg;

  // Notifications carry no id and must never receive a response.
  if (!hasId) {
    return;
  }

  try {
    if (method === 'initialize') {
      const requested = typeof params?.protocolVersion === 'string' ? params.protocolVersion : '2024-11-05';
      const protocolVersion = SUPPORTED_PROTOCOLS.has(requested) ? requested : '2025-03-26';
      sendResult(id, {
        protocolVersion,
        capabilities: {
          tools: {},
          resources: {},
        },
        serverInfo: SERVER_INFO,
        instructions: 'Kinetic Atlas 3D muscle & exercise-science server (474 exercises across Strength, Plyometrics, Stabilization, Isometrics, and Mobility; 35 muscles; 5 Sport & Goal presets). Use generate_workout or create_custom_workout for 1-click live importUrl links (#/import/...), or push_workout_to_account / list_account_workouts to sync with the user\'s optional Kinetic Atlas AI Inbox.',
      });
      return;
    }

    if (method === 'ping') {
      sendResult(id, {});
      return;
    }

    if (method === 'resources/list') {
      sendResult(id, { resources: RESOURCES });
      return;
    }

    if (method === 'resources/templates/list') {
      sendResult(id, { resourceTemplates: [] });
      return;
    }

    if (method === 'resources/read') {
      const uri = params?.uri;
      if (typeof uri !== 'string') {
        sendError(id, -32602, 'Missing required parameter "uri"');
        return;
      }
      const data = readResource(uri);
      if (!data) {
        sendError(id, -32002, `Resource not found: ${uri}`);
        return;
      }
      sendResult(id, {
        contents: [
          {
            uri,
            mimeType: 'application/json',
            text: JSON.stringify(data, null, 2),
          },
        ],
      });
      return;
    }

    if (method === 'tools/list') {
      sendResult(id, { tools: TOOLS });
      return;
    }

    if (method === 'tools/call') {
      const toolName = params?.name;
      const toolArgs = params?.arguments && typeof params.arguments === 'object' ? params.arguments : {};
      if (typeof toolName !== 'string') {
        sendError(id, -32602, 'Missing required parameter "name"');
        return;
      }
      const outcome = await dispatchTool(toolName, toolArgs);
      if (outcome.unknown) {
        sendError(id, -32602, `Unknown tool: ${toolName}`);
        return;
      }
      sendResult(id, outcome);
      return;
    }

    sendError(id, -32601, `Method not found: ${method}`);
  } catch (err) {
    process.stderr.write(`[kinetic-atlas-mcp] error in ${method}: ${err?.stack || err}\n`);
    sendError(id, -32603, 'Internal server error', String(err?.message || err));
  }
}

let buffer = '';
let messageQueue = Promise.resolve();
function enqueueMessage(item) {
  messageQueue = messageQueue.then(() => handleMessage(item));
}

process.stdin.setEncoding('utf8');
process.stdin.on('data', (chunk) => {
  buffer += chunk;
  let idx;
  while ((idx = buffer.indexOf('\n')) !== -1) {
    const line = buffer.slice(0, idx).replace(/\r$/, '').trim();
    buffer = buffer.slice(idx + 1);
    if (!line) continue;
    let parsed;
    try {
      parsed = JSON.parse(line);
    } catch (err) {
      process.stderr.write(`[kinetic-atlas-mcp] JSON parse error: ${err?.message || err}\n`);
      sendError(null, -32700, 'Parse error');
      continue;
    }
    if (Array.isArray(parsed)) {
      for (const item of parsed) enqueueMessage(item);
    } else {
      enqueueMessage(parsed);
    }
  }
});

process.stdin.on('end', () => {
  const rest = buffer.trim();
  if (rest) {
    try {
      const parsed = JSON.parse(rest);
      if (Array.isArray(parsed)) parsed.forEach(enqueueMessage);
      else enqueueMessage(parsed);
    } catch {
      sendError(null, -32700, 'Parse error');
    }
  }
});

process.on('uncaughtException', (err) => {
  process.stderr.write(`[kinetic-atlas-mcp] uncaughtException: ${err?.stack || err}\n`);
});

process.on('unhandledRejection', (err) => {
  process.stderr.write(`[kinetic-atlas-mcp] unhandledRejection: ${err?.stack || err}\n`);
});
