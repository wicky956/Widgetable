import type {
  DistanceUnit,
  GardenPlant,
  PetCareAction,
  PetState,
  PinKind,
  PlantCareItem,
} from '../types';

const INVITE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

/**
 * Generates a deterministic 6-character Widgetable invite code from a string seed.
 */
export function generateWidgetableCode(seed: string): string {
  let hash = 2166136261;
  const source = seed.trim() || 'WIDGETABLE';
  for (let i = 0; i < source.length; i += 1) {
    hash ^= source.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  let code = '';
  let state = hash >>> 0;
  for (let i = 0; i < 6; i += 1) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    code += INVITE_ALPHABET[state % INVITE_ALPHABET.length];
  }
  return code;
}

/**
 * Validates and normalizes a user-entered Widgetable invite code.
 */
export function normalizeInviteCode(input: string): { valid: boolean; code: string; error?: string } {
  const cleaned = input.toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (cleaned.length !== 6) {
    return {
      valid: false,
      code: cleaned,
      error: 'Enter a 6-character friend code (letters and numbers).',
    };
  }
  return { valid: true, code: cleaned };
}

/**
 * Calculates great-circle distance using the Haversine formula.
 */
export function calculateHaversineDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number,
  unit: DistanceUnit
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371; // km
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const km = R * c;

  if (unit === 'mile') return Math.round(km * 0.621371 * 10) / 10;
  if (unit === 'yard') return Math.round(km * 1093.61);
  return Math.round(km * 10) / 10;
}

export function formatDistance(distance: number, unit: DistanceUnit): string {
  const formatted = unit === 'yard'
    ? Math.round(distance).toLocaleString('en-US')
    : distance.toLocaleString('en-US', { maximumFractionDigits: 1 });
  const suffix = unit === 'mile' ? 'mi' : unit === 'yard' ? 'yd' : 'km';
  return `${formatted} ${suffix}`;
}

export function computeHatchProgress(
  hatchAtMs: number,
  nowMs: number,
  totalDurationMs = 24 * 60 * 60 * 1000
): { percent: number; remainingText: string; isReady: boolean } {
  const remaining = Math.max(0, hatchAtMs - nowMs);
  const elapsed = Math.max(0, totalDurationMs - remaining);
  const percent = Math.min(100, Math.round((elapsed / totalDurationMs) * 100));

  if (remaining <= 0) {
    return { percent: 100, remainingText: 'Ready to hatch', isReady: true };
  }

  const totalSec = Math.ceil(remaining / 1000);
  const hrs = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return {
    percent,
    remainingText: `${pad(hrs)}:${pad(mins)}:${pad(secs)}`,
    isReady: false,
  };
}

function clampStat(val: number): number {
  return Math.max(0, Math.min(100, Math.round(val)));
}

export function applyPetCare(
  pet: PetState,
  action: PetCareAction,
  nowMs: number,
  actorName: string
): PetState {
  if (pet.stage === 'egg') return pet;

  let hunger = pet.hunger;
  let hygiene = pet.hygiene;
  let joy = pet.joy;
  let energy = pet.energy;
  let xpGain = 0;
  let note = '';

  switch (action) {
    case 'feed':
      hunger = clampStat(hunger + 22);
      energy = clampStat(energy + 8);
      xpGain = 15;
      note = `${actorName} fed ${pet.name} a warm snack`;
      break;
    case 'bathe':
      hygiene = clampStat(hygiene + 28);
      joy = clampStat(joy + 6);
      xpGain = 14;
      note = `${actorName} gave ${pet.name} a bubble bath`;
      break;
    case 'play':
      joy = clampStat(joy + 24);
      energy = clampStat(energy - 10);
      hunger = clampStat(hunger - 6);
      xpGain = 20;
      note = `${actorName} played fetch with ${pet.name}`;
      break;
    case 'sleep':
      energy = clampStat(energy + 30);
      joy = clampStat(joy + 5);
      xpGain = 10;
      note = `${actorName} tucked ${pet.name} into bed`;
      break;
  }

  let xp = pet.xp + xpGain;
  let level = pet.level;
  const threshold = 100;
  while (xp >= threshold) {
    xp -= threshold;
    level += 1;
  }

  return {
    ...pet,
    hunger,
    hygiene,
    joy,
    energy,
    xp,
    level,
    stage: level >= 5 ? 'grown' : pet.stage,
    lastCareNote: note,
    updatedAt: nowMs,
  };
}

export function applyPlantCare(
  plant: GardenPlant,
  item: PlantCareItem,
  nowMs: number
): GardenPlant {
  let hydration = plant.hydration;
  let sunlight = plant.sunlight;
  let nutrient = plant.nutrient;
  let growthGain = 0;

  let hasPest = plant.hasPest;

  if (item === 'water') {
    hydration = clampStat(hydration + 25);
    growthGain = 10;
  } else if (item === 'sunlight') {
    sunlight = clampStat(sunlight + 22);
    growthGain = 8;
  } else if (item === 'pest') {
    hasPest = false;
    nutrient = clampStat(nutrient + 8);
    growthGain = 12;
  } else {
    nutrient = clampStat(nutrient + 28);
    growthGain = 22;
  }

  const growthPct = Math.min(100, Math.round(plant.growthPct + growthGain));
  const stage: GardenPlant['stage'] =
    growthPct >= 100 ? 'bloom' : growthPct >= 65 ? 'bud' : growthPct >= 30 ? 'sprout' : 'seed';

  return {
    ...plant,
    hydration,
    sunlight,
    nutrient,
    growthPct,
    stage,
    hasPest,
    lastWateredAt: item === 'water' ? nowMs : plant.lastWateredAt,
  };
}

export function computeSleepComparison(
  myHours: number,
  friendHours: number,
  friendName: string
): {
  diffHours: number;
  winnerLabel: string;
  myPctOfGoal: number;
  friendPctOfGoal: number;
} {
  const goal = 8;
  const diff = Math.round(Math.abs(myHours - friendHours) * 10) / 10;
  let winnerLabel = 'Matched sleep duration';
  if (myHours > friendHours + 0.05) {
    winnerLabel = `You slept ${diff}h more than ${friendName}`;
  } else if (friendHours > myHours + 0.05) {
    winnerLabel = `${friendName} slept ${diff}h more than you`;
  }

  return {
    diffHours: diff,
    winnerLabel,
    myPctOfGoal: Math.min(100, Math.round((myHours / goal) * 100)),
    friendPctOfGoal: Math.min(100, Math.round((friendHours / goal) * 100)),
  };
}

export function daysSince(isoDate: string, nowMs: number): number {
  const start = Date.parse(isoDate);
  if (Number.isNaN(start)) return 1;
  return Math.max(1, Math.floor((nowMs - start) / (24 * 60 * 60 * 1000)));
}

export function buildDailyGiftReward(streak: number): { coins: number; label: string } {
  const normalized = Math.max(1, streak);
  const coins = 30 + Math.min(7, normalized) * 15;
  return {
    coins,
    label: `Day ${normalized} Gift · +${coins} coins`,
  };
}

export function validatePinPayload(
  kind: PinKind,
  text: string,
  hasDoodle: boolean
): { valid: boolean; error?: string } {
  if (kind === 'doodle') {
    if (!hasDoodle) return { valid: false, error: 'Draw something on the pad before pinning.' };
    return { valid: true };
  }
  if (kind === 'note' || kind === 'snap') {
    if (!text.trim()) return { valid: false, error: 'Write a short message to pin.' };
    if (text.trim().length > 140) return { valid: false, error: 'Keep pinned notes under 140 characters.' };
  }
  return { valid: true };
}
