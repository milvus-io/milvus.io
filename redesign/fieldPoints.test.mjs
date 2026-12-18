import { test } from 'node:test';
import assert from 'node:assert/strict';
import { stars, nearest, searchPath } from './src/site/fieldPoints.mjs';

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

test('The search trace follows fixed local edges and gets closer at every hop', () => {
  for (const [width, height] of [[1440, 648], [1366, 550], [768, 530], [390, 460]]) {
    const points = stars(width <= 540);
    const original = structuredClone(points);
    for (const [x, y] of [[width * .11, height * .61], [width * .89, height * .39], [1, 1]]) {
      const path = searchPath(points, x, y, width, height);
      assert.ok(path.length >= 2 && path.length <= 6);
      for (const [i, node] of path.slice(1).entries()) {
        const prev = path[i];
        const neighbors = nearest(points, prev.x, prev.y, width, height, 6);
        assert.ok(neighbors.some(p => p.x === node.x && p.y === node.y));
        assert.ok(Math.hypot(node.x - x, node.y - y) < Math.hypot(prev.x - x, prev.y - y));
      }
    }
    assert.deepEqual(points, original);
  }
});
