import assert from 'node:assert/strict';
import test from 'node:test';
import {
  computeGrowthTimeline,
  INTRO_SEEN_KEY,
  INTRO_TRANSITION_DURATION,
  markIntroEntered,
  normalizeViewportPoint,
  pushWavePulse,
  shouldShowIntro,
} from './neuralIntro';

test('normalizeViewportPoint maps DOM coordinates into WebGL UV space (Y-up)', () => {
  assert.deepEqual(normalizeViewportPoint(0, 0, 1000, 500), { x: 0, y: 1 });
  assert.deepEqual(normalizeViewportPoint(1000, 500, 1000, 500), { x: 1, y: 0 });
  assert.deepEqual(normalizeViewportPoint(500, 250, 1000, 500), { x: 0.5, y: 0.5 });
  assert.deepEqual(normalizeViewportPoint(-50, 900, 1000, 500), { x: 0, y: 0 });
});

test('computeGrowthTimeline progresses cleanly through all 4 organic transition phases', () => {
  const idle = computeGrowthTimeline(0);
  assert.equal(idle.phase, 'idle');
  assert.equal(idle.uiOpacity, 1);
  assert.equal(idle.complete, false);

  const p1 = computeGrowthTimeline(0.22);
  assert.equal(p1.phase, 'pulse');
  assert.ok(p1.pulse > 0.5);

  const p2 = computeGrowthTimeline(0.7);
  assert.equal(p2.phase, 'branching');
  assert.ok(p2.branchGrowth > 0.2 && p2.branchGrowth < 0.9);
  assert.equal(p2.uiOpacity, 0);

  const p3 = computeGrowthTimeline(1.35);
  assert.equal(p3.phase, 'takeover');
  assert.ok(p3.takeover > 0.4);

  const p4 = computeGrowthTimeline(1.88);
  assert.equal(p4.phase, 'flash');
  assert.ok(p4.flash > 0.5);
  assert.ok(p4.brightness > 0.8);

  const done = computeGrowthTimeline(INTRO_TRANSITION_DURATION + 0.1);
  assert.equal(done.phase, 'complete');
  assert.equal(done.complete, true);
  assert.equal(done.siteReveal, 1);
  assert.equal(done.flash, 0);
});

test('pushWavePulse caps active waves at ring buffer limit', () => {
  let waves = pushWavePulse([], { x: 0.1, y: 0.1, time: 1, strength: 1 }, 3);
  waves = pushWavePulse(waves, { x: 0.2, y: 0.2, time: 2, strength: 1 }, 3);
  waves = pushWavePulse(waves, { x: 0.3, y: 0.3, time: 3, strength: 1 }, 3);
  waves = pushWavePulse(waves, { x: 0.4, y: 0.4, time: 4, strength: 1 }, 3);

  assert.equal(waves.length, 3);
  assert.equal(waves[0].time, 2);
  assert.equal(waves[2].time, 4);
});

test('shouldShowIntro respects autostart, explicit intro override, and session storage', () => {
  const store = new Map<string, string>();
  const mockStorage = {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => {
      store.set(key, value);
    },
  };

  assert.equal(shouldShowIntro('', mockStorage), true);
  assert.equal(shouldShowIntro('?autostart=1', mockStorage), false);

  markIntroEntered(mockStorage);
  assert.equal(store.get(INTRO_SEEN_KEY), '1');
  assert.equal(shouldShowIntro('', mockStorage), false);
  assert.equal(shouldShowIntro('?intro=1', mockStorage), true);
});
