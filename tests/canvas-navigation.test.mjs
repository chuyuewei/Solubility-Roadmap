import test from 'node:test';
import assert from 'node:assert/strict';
import { createMapTransform, worldToMap, mapToWorld, getViewportWorldRect, findSafeRect, placeRectInSafeArea, fitWorldBounds } from '../src/lib/canvas-navigation.ts';

test('minimap coordinate transforms round-trip world points', () => {
  const transform = createMapTransform({ x: -100, y: 50, width: 800, height: 400 }, 200, 120);
  const point = { x: 234, y: 321 };
  const roundTrip = mapToWorld(worldToMap(point, transform), transform);
  assert.ok(Math.abs(roundTrip.x - point.x) < 1e-9);
  assert.ok(Math.abs(roundTrip.y - point.y) < 1e-9);
});

test('viewport bounds and safe fit respect canvas dimensions and zoom limits', () => {
  assert.deepEqual(getViewportWorldRect({ x: -100, y: -50, zoom: 2 }, 400, 200), { x: 50, y: 25, width: 200, height: 100 });
  assert.equal(getViewportWorldRect({ x: 0, y: 0, zoom: 0 }, 400, 200), null);
  const result = fitWorldBounds({ x: 0, y: 0, width: 500, height: 300 }, { x: 50, y: 20, width: 400, height: 200 }, 0.1, 2);
  assert.deepEqual(result, { x: 83.33333333333334, y: 20, zoom: 0.6666666666666666 });
});

test('safe area excludes overlays and target is shifted away from collisions', () => {
  const obstacle = { x: 0, y: 0, width: 100, height: 60 };
  const safe = findSafeRect(300, 200, [obstacle], 10);
  assert.ok(safe.width * safe.height > 0);
  const placement = placeRectInSafeArea({ x: 10, y: 10, width: 40, height: 30 }, 300, 200, [obstacle], 5);
  assert.equal(placement.visible, true);
  assert.ok(placement.dx !== 0 || placement.dy !== 0);
});
