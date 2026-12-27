import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeActiveNodeIndex,
  computeSectionFieldProfile,
  computeStageActivation,
} from './neuralField';

test('computeSectionFieldProfile transitions smoothly between high, medium, and subtle zones', () => {
  const hero = computeSectionFieldProfile(0);
  assert.equal(hero.level, 'high');
  assert.ok(hero.intensity > 0.85);
  assert.ok(hero.focalX > 0.5);

  const processZone = computeSectionFieldProfile(0.68);
  assert.equal(processZone.level, 'subtle');
  assert.ok(processZone.intensity < 0.5);

  const contact = computeSectionFieldProfile(1);
  assert.equal(contact.level, 'high');
  assert.ok(contact.intensity > 0.8);

  const invalid = computeSectionFieldProfile(Number.NaN);
  assert.equal(invalid.level, hero.level);
});

test('computeActiveNodeIndex maps scroll progress across connected solution nodes safely', () => {
  assert.equal(computeActiveNodeIndex(0, 5), 0);
  assert.equal(computeActiveNodeIndex(0.25, 5), 1);
  assert.equal(computeActiveNodeIndex(0.55, 5), 2);
  assert.equal(computeActiveNodeIndex(0.99, 5), 4);
  assert.equal(computeActiveNodeIndex(1.5, 5), 4);
  assert.equal(computeActiveNodeIndex(-0.4, 5), 0);
});

test('computeStageActivation activates process stages sequentially from 0 to 1', () => {
  assert.equal(computeStageActivation(0, 0, 3), 1);
  assert.equal(computeStageActivation(0, 1, 3), 0);
  assert.equal(computeStageActivation(0, 2, 3), 0);

  assert.equal(computeStageActivation(0.5, 1, 3), 1);
  assert.equal(computeStageActivation(0.5, 2, 3), 0);

  assert.equal(computeStageActivation(1, 2, 3), 1);
});
