import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildDeformedSegmentPath,
  buildOrganicTravelCurve,
  computeTravelDurationMs,
  computeWaveHighlight,
  easeOrganicTravel,
  sampleCubicBezier,
  sampleCurveTrail,
} from './workflowCurve';
import { computeCardTilt } from './motion';

test('buildOrganicTravelCurve starts at source, lands on target, and arcs smoothly between nodes', () => {
  const node2 = { x: 425, y: 95 };
  const node5 = { x: 1165, y: 218 };
  const curve = buildOrganicTravelCurve(node2, node5);

  const start = sampleCubicBezier(curve, 0);
  const mid = sampleCubicBezier(curve, 0.5);
  const end = sampleCubicBezier(curve, 1);

  assert.equal(start.x, node2.x);
  assert.equal(start.y, node2.y);
  assert.equal(end.x, node5.x);
  assert.equal(end.y, node5.y);

  const linearMidY = (node2.y + node5.y) / 2;
  assert.ok(Math.abs(mid.y - linearMidY) > 10, 'Curve midpoint should arc organically off straight line');
});

test('reverse travel from node 5 to node 1 computes bounded 700-1200ms duration and smooth easing', () => {
  const node5 = { x: 1165, y: 218 };
  const node1 = { x: 170, y: 165 };

  const duration = computeTravelDurationMs(node5, node1);
  assert.ok(duration >= 700 && duration <= 1200, `Expected 700-1200ms, got ${duration}`);

  assert.equal(easeOrganicTravel(0), 0);
  assert.equal(easeOrganicTravel(1), 1);
  assert.ok(easeOrganicTravel(0.5) > 0.45 && easeOrganicTravel(0.5) < 0.95);
});

test('sampleCurveTrail renders luminous trail mid-flight and contracts cleanly on arrival', () => {
  const curve = buildOrganicTravelCurve({ x: 170, y: 165 }, { x: 945, y: 112 });
  const midTrail = sampleCurveTrail(curve, 0.45);
  assert.ok(midTrail.startsWith('M ') && midTrail.includes('L '));

  const endTrail = sampleCurveTrail(curve, 1);
  assert.equal(endTrail, '');
});

test('buildDeformedSegmentPath responds gently to cursor position without NaN', () => {
  const a = { x: 170, y: 165 };
  const b = { x: 425, y: 95 };
  const neutral = buildDeformedSegmentPath(a, b, null, null);
  const warped = buildDeformedSegmentPath(a, b, { x: 300, y: 180 }, { x: 310, y: 140 });

  assert.notEqual(neutral, warped);
  assert.ok(warped.startsWith('M 170.0 165.0 C '));
  assert.ok(!warped.includes('NaN'));
});

test('computeWaveHighlight peaks at wave front and decays cleanly', () => {
  assert.equal(computeWaveHighlight(2, 2), 1);
  assert.equal(computeWaveHighlight(0, 2), 0);
  const neighbor = computeWaveHighlight(2, 2.4);
  assert.ok(neighbor > 0 && neighbor < 1);
});

test('computeCardTilt clamps gentle 3D perspective tilt and rejects zero dimensions', () => {
  assert.deepEqual(computeCardTilt(50, 50, 0, 0), { rotateX: 0, rotateY: 0, nx: 0, ny: 0 });
  const center = computeCardTilt(100, 100, 200, 200, 2.2);
  assert.equal(center.rotateX, 0);
  assert.equal(center.rotateY, 0);

  const corner = computeCardTilt(200, 0, 200, 200, 2.2);
  assert.equal(corner.rotateX, 2.2);
  assert.equal(corner.rotateY, 2.2);
});
