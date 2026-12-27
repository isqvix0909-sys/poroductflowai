import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeDynamicColdLights,
  computeQuasiPeriodicCamera,
  computeRibbonLayerTransform,
  createInitialFloatingBodies,
  stepFloatingBodies,
} from './liveBackground3D';

test('camera drifts continuously on its own with zero user input', () => {
  const pose0 = computeQuasiPeriodicCamera(0, 0, 0, 0);
  const pose2 = computeQuasiPeriodicCamera(2.5, 0, 0, 0);
  const pose8 = computeQuasiPeriodicCamera(8.0, 0, 0, 0);

  const delta02 = Math.hypot(
    pose2.position.x - pose0.position.x,
    pose2.position.y - pose0.position.y,
    pose2.position.z - pose0.position.z,
  );
  const delta28 = Math.hypot(
    pose8.position.x - pose2.position.x,
    pose8.position.y - pose2.position.y,
    pose8.position.z - pose2.position.z,
  );

  assert.ok(delta02 > 0.05, `expected autonomous camera drift over 2.5s, got ${delta02}`);
  assert.ok(delta28 > 0.05, `expected continued autonomous camera drift, got ${delta28}`);
  assert.ok(pose0.position.z > 6 && pose2.position.z < 11, 'camera z stays bounded');
});

test('camera reacts smoothly to scroll depth and cursor offsets without NaN', () => {
  const topPose = computeQuasiPeriodicCamera(3, 0, 0, 0);
  const scrolledPose = computeQuasiPeriodicCamera(3, 0.75, 0, 0);
  const cursorPose = computeQuasiPeriodicCamera(3, 0, 0.8, -0.6);

  assert.ok(scrolledPose.position.y < topPose.position.y - 1.0);
  assert.ok(cursorPose.position.x > topPose.position.x + 0.25);
  assert.ok(cursorPose.position.y < topPose.position.y - 0.1);
  assert.ok(Number.isFinite(cursorPose.roll));
});

test('dynamic cold lights orbit over time and intensify subtly on pulse', () => {
  const lightsA = computeDynamicColdLights(0, 0, 0, 0);
  const lightsB = computeDynamicColdLights(3.2, 0, 0, 0);
  const lightsPulsed = computeDynamicColdLights(3.2, 0, 0, 1.2);

  const keyTravel = Math.hypot(
    lightsB.keyPos.x - lightsA.keyPos.x,
    lightsB.keyPos.y - lightsA.keyPos.y,
    lightsB.keyPos.z - lightsA.keyPos.z,
  );

  assert.ok(keyTravel > 0.5, `expected moving key light, got ${keyTravel}`);
  assert.ok(lightsPulsed.accentIntensity > lightsB.accentIntensity + 10);
});

test('independent spatial ribbon layers move with distinct depth transforms', () => {
  const layer0 = computeRibbonLayerTransform(0, 4.5, 0.3, 0.2, -0.1);
  const layer2 = computeRibbonLayerTransform(2, 4.5, 0.3, 0.2, -0.1);

  assert.notEqual(layer0.position.x, layer2.position.x);
  assert.notEqual(layer0.rotation.y, layer2.rotation.y);
  assert.ok(layer0.scale > 0.9 && layer0.scale < 1.1);
});

test('floating bodies drift independently and smoothly repel when close', () => {
  let bodies = createInitialFloatingBodies().slice(0, 2);
  // Place two bodies close together to test smooth organic interaction
  bodies[0].position = { x: 0, y: 0, z: -3 };
  bodies[1].position = { x: 0.45, y: 0, z: -3 };
  bodies[0].base = { x: 0, y: 0, z: -3 };
  bodies[1].base = { x: 0.45, y: 0, z: -3 };

  const initialDist = Math.abs(bodies[1].position.x - bodies[0].position.x);

  for (let step = 0; step < 30; step++) {
    bodies = stepFloatingBodies(bodies, step * 0.033, 0.033, 0, 0, 0, 0);
  }

  const finalDist = Math.hypot(
    bodies[1].position.x - bodies[0].position.x,
    bodies[1].position.y - bodies[0].position.y,
    bodies[1].position.z - bodies[0].position.z,
  );

  assert.ok(Number.isFinite(finalDist));
  assert.ok(finalDist > initialDist, `expected soft repulsion to increase spacing (${initialDist} -> ${finalDist})`);
  assert.ok(bodies[0].proximityGlow > 0, 'nearby interaction sets proximityGlow');
});

test('reducedMotion mode freezes autonomous drift cleanly', () => {
  const a = computeQuasiPeriodicCamera(0, 0, 0.5, 0.5, true);
  const b = computeQuasiPeriodicCamera(10, 0, -0.5, -0.5, true);
  assert.deepEqual(a, b);
});
