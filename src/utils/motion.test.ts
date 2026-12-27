import assert from 'node:assert/strict';
import test from 'node:test';
import { clampVelocity, computeMagneticPull } from './motion';

test('computeMagneticPull peaks inside radius and decays cleanly to zero at boundary', () => {
  assert.deepEqual(computeMagneticPull(0, 0, 100, 10), { x: 0, y: 0 });
  assert.deepEqual(computeMagneticPull(100, 0, 100, 10), { x: 0, y: 0 });
  assert.deepEqual(computeMagneticPull(140, 0, 100, 10), { x: 0, y: 0 });

  const mid = computeMagneticPull(50, 0, 100, 10);
  assert.equal(Number(mid.x.toFixed(2)), 5);
  assert.equal(mid.y, 0);

  const near = computeMagneticPull(10, 0, 100, 10);
  assert.ok(near.x > mid.x && near.x <= 10);
});

test('clampVelocity bounds scroll velocity and rejects non-finite inputs', () => {
  assert.equal(clampVelocity(0.45), 0.45);
  assert.equal(clampVelocity(4.2, 1), 1);
  assert.equal(clampVelocity(-9.5, 1), -1);
  assert.equal(clampVelocity(Number.NaN, 1), 0);
});
