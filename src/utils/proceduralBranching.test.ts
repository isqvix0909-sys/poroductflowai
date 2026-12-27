import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeIntroCameraState,
  computeSegmentDrawRatio,
  generateProceduralNeuralTree,
} from './proceduralBranching';

test('generateProceduralNeuralTree sprouts recursive curved branches from origin (0,0,0)', () => {
  const tree = generateProceduralNeuralTree(9, 3);

  assert.ok(tree.segments.length >= 50, `expected rich branching tree, got ${tree.segments.length}`);
  assert.ok(tree.junctions.length >= 18, 'expected organic branch junctions');

  const roots = tree.segments.filter((s) => s.depth === 0);
  assert.equal(roots.length, 9);

  for (const root of roots) {
    assert.deepEqual(root.points[0], { x: 0, y: 0, z: 0 });
    const tip = root.points[root.points.length - 1];
    assert.ok(Math.hypot(tip.x, tip.y) > 1.5, 'root branch extends significantly outward');
  }

  // Verify deep sub-branches exist and taper thinner than root trunks
  const deepBranches = tree.segments.filter((s) => s.depth === 3);
  assert.ok(deepBranches.length > 0, 'expected depth-3 capillary branches');
  assert.ok(deepBranches[0].thickness < roots[0].thickness);
});

test('computeSegmentDrawRatio progresses monotonically from 0 to 1 over segment window', () => {
  const seg = { startProgress: 0.2, endProgress: 0.6 };

  assert.equal(computeSegmentDrawRatio(seg, 0), 0);
  assert.equal(computeSegmentDrawRatio(seg, 0.2), 0);
  const mid = computeSegmentDrawRatio(seg, 0.4);
  assert.ok(mid > 0.5 && mid < 0.99, `expected eased progress mid-segment, got ${mid}`);
  assert.equal(computeSegmentDrawRatio(seg, 0.6), 1);
  assert.equal(computeSegmentDrawRatio(seg, 1.0), 1);
});

test('computeIntroCameraState zooms smoothly forward into the growing neural structure', () => {
  const start = computeIntroCameraState(0, 1.0, 0, 0);
  const mid = computeIntroCameraState(0.5, 2.0, 0.2, -0.1);
  const end = computeIntroCameraState(1.0, 3.0, 0, 0);

  assert.ok(mid.position.z < start.position.z - 1.5);
  assert.ok(end.position.z < mid.position.z);
  assert.ok(Number.isFinite(end.position.x) && Number.isFinite(end.position.y));
});
