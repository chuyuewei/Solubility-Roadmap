import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveSemanticZoom } from '../src/lib/semantic-zoom.ts';
import { clampZoom, ViewportController } from '../src/lib/viewport-controller.ts';

test('semantic zoom has five requested levels and retains mode inside hysteresis bands', () => {
  assert.equal(resolveSemanticZoom(0.85), 'detailed');
  assert.equal(resolveSemanticZoom(0.65), 'compact');
  assert.equal(resolveSemanticZoom(0.40), 'overview');
  assert.equal(resolveSemanticZoom(0.26), 'overview');
  assert.equal(resolveSemanticZoom(0.20), 'structure');
  assert.equal(resolveSemanticZoom(0.15), 'structure');
  assert.equal(resolveSemanticZoom(0.10), 'map');
  assert.equal(resolveSemanticZoom(0.84, 'detailed'), 'detailed');
  assert.equal(resolveSemanticZoom(0.82, 'detailed'), 'compact');
  assert.equal(resolveSemanticZoom(0.54, 'compact'), 'compact');
  assert.equal(resolveSemanticZoom(0.52, 'compact'), 'overview');
  assert.equal(resolveSemanticZoom(Number.NaN, 'overview'), 'overview');
});

test('viewport arbitration is latest-wins, prioritizes explicit navigation and supports user cancellation', () => {
  const controller = new ViewportController();
  const navigation = controller.request('navigation');
  assert.equal(navigation.accepted, true);
  assert.equal(controller.request('resize').accepted, false);
  const newerNavigation = controller.request('navigation');
  assert.equal(controller.isCurrent(navigation), false);
  assert.equal(controller.isCurrent(newerNavigation), true);
  controller.cancel();
  assert.equal(controller.latest, null);
  assert.equal(controller.request('resize').accepted, true);
});

test('zoom clamp rejects non-finite values and preserves configured bounds', () => {
  assert.equal(clampZoom(Number.NaN, 0.08, 2), 0.08);
  assert.equal(clampZoom(0.01, 0.08, 2), 0.08);
  assert.equal(clampZoom(4, 0.08, 2), 2);
  assert.equal(clampZoom(1, 0.08, 2), 1);
});
