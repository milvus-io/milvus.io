import { test } from 'node:test';
import assert from 'node:assert/strict';
import { stars, nearest } from './src/site/fieldPoints.mjs';

test('The image renderer and browser can reproduce the same indexed stars', () => {
  for (const compact of [false, true]) {
    const points = stars(compact);
    assert.deepEqual(points, stars(compact));
    assert.equal(new Set(points.map(p => [p.x, p.y].join(','))).size, points.length);
    assert.ok(points.every(({ x, y, weight }) =>
      [x, y, weight].every(n => n > 0 && n < 1)));
  }
});

test('The five results match a full sort in display pixels, including at the field edges', () => {
  for (const [width, height] of [[1440, 640], [1920, 510], [741, 545], [390, 500], [320, 550]]) {
    const points = stars(width <= 540);
    const rendered = points.map(p => ({ x: p.x * width, y: p.y * height }));
    for (const { x, y } of [{ x: 0, y: 0 }, { x: width, y: height }, { x: 131, y: 260 }, rendered[32]]) {
      const expected = rendered.map(p => ({ ...p, distance: (p.x - x) ** 2 + (p.y - y) ** 2 }))
        .sort((a, b) => a.distance - b.distance).slice(0, 5);
      assert.deepEqual(nearest(points, x, y, width, height), expected);
    }
  }
});
