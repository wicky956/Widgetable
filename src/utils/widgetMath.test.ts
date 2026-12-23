import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyPetCare,
  applyPlantCare,
  buildDailyGiftReward,
  calculateHaversineDistance,
  computeHatchProgress,
  computeSleepComparison,
  formatDistance,
  generateWidgetableCode,
  normalizeInviteCode,
  validatePinPayload,
} from './widgetMath';
import type { GardenPlant, PetState } from '../types';

test('generateWidgetableCode returns deterministic 6-character uppercase code', () => {
  const a = generateWidgetableCode('user-123');
  const b = generateWidgetableCode('user-123');
  assert.equal(a, b);
  assert.equal(a.length, 6);
  assert.match(a, /^[A-Z0-9]{6}$/);
});

test('normalizeInviteCode trims, uppercases, and enforces 6 chars', () => {
  assert.deepEqual(normalizeInviteCode(' ab-12 cd '), { valid: true, code: 'AB12CD' });
  const bad = normalizeInviteCode('123');
  assert.equal(bad.valid, false);
  assert.ok(bad.error);
});

test('calculateHaversineDistance computes accurate km, mile, and yard units', () => {
  // SF to LA ~ 559 km
  const km = calculateHaversineDistance(37.7749, -122.4194, 34.0522, -118.2437, 'km');
  const mi = calculateHaversineDistance(37.7749, -122.4194, 34.0522, -118.2437, 'mile');
  assert.ok(km > 540 && km < 580, `Expected ~559km, got ${km}`);
  assert.ok(mi > 335 && mi < 360, `Expected ~347mi, got ${mi}`);
  assert.equal(formatDistance(12.4, 'km'), '12.4 km');
  assert.equal(formatDistance(1000, 'yard'), '1,000 yd');
});

test('computeHatchProgress tracks 24h egg timer and ready state', () => {
  const now = 1_000_000;
  const twelveHours = 12 * 60 * 60 * 1000;
  const half = computeHatchProgress(now + twelveHours, now);
  assert.equal(half.percent, 50);
  assert.equal(half.isReady, false);
  assert.equal(half.remainingText, '12:00:00');

  const done = computeHatchProgress(now - 5000, now);
  assert.equal(done.percent, 100);
  assert.equal(done.isReady, true);
});

test('applyPetCare increases stats and levels up pet past 100 XP', () => {
  const pet: PetState = {
    id: 'p1',
    name: 'Mochi',
    species: 'shiba',
    stage: 'baby',
    eggType: 'blessed',
    hatchAtMs: 0,
    coParentIds: ['f1'],
    coParentName: 'Maya',
    hunger: 60,
    hygiene: 70,
    joy: 80,
    energy: 70,
    xp: 90,
    level: 4,
    outfit: 'scarf',
    furniture: ['rug'],
    lastCareNote: '',
    updatedAt: 0,
  };
  const next = applyPetCare(pet, 'play', 12345, 'Alex');
  assert.equal(next.level, 5);
  assert.equal(next.stage, 'grown');
  assert.equal(next.xp, 10);
  assert.equal(next.joy, 100);
  assert.ok(next.lastCareNote.includes('Alex'));
});

test('applyPlantCare advances growth stage from sprout to bud to bloom', () => {
  const plant: GardenPlant = {
    id: 'pl1',
    name: 'Minty',
    species: 'mint',
    hydration: 50,
    sunlight: 60,
    nutrient: 50,
    growthPct: 92,
    stage: 'bud',
    lastWateredAt: 0,
  };
  const bloomed = applyPlantCare(plant, 'fertilizer', 555);
  assert.equal(bloomed.growthPct, 100);
  assert.equal(bloomed.stage, 'bloom');
});

test('computeSleepComparison calculates winner and percentages', () => {
  const res = computeSleepComparison(7.5, 6.0, 'Maya');
  assert.equal(res.diffHours, 1.5);
  assert.equal(res.winnerLabel, 'You slept 1.5h more than Maya');
  assert.equal(res.myPctOfGoal, 94);
  assert.equal(res.friendPctOfGoal, 75);
});

test('buildDailyGiftReward scales coins with streak', () => {
  const day1 = buildDailyGiftReward(1);
  const day5 = buildDailyGiftReward(5);
  assert.ok(day5.coins > day1.coins);
});

test('validatePinPayload catches empty notes and empty doodles', () => {
  assert.equal(validatePinPayload('note', '   ', false).valid, false);
  assert.equal(validatePinPayload('note', 'Coffee later?', false).valid, true);
  assert.equal(validatePinPayload('doodle', '', false).valid, false);
  assert.equal(validatePinPayload('doodle', '', true).valid, true);
});
