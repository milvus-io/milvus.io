import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FieldPacing } from './src/site/fieldPacing.mjs';

test('Idle and interactive drawing rates are independent of the display refresh rate', () => {
  for (const hz of [60, 75, 90, 120, 144, 165, 240]) {
    const pacing = new FieldPacing();
    for (const [index, target] of [30, 60, 30].entries()) {
      let frames = 0;
      for (let i = 0; i < hz * 3; i++) {
        if (pacing.due(index * 3000 + i * 1000 / hz, target === 60)) frames++;
      }
      assert.ok(Math.abs(frames - target * 3) <= 1, `${hz} Hz, expected ${target} fps, got ${frames}/3`);
      assert.equal(pacing.reduced, false);
    }
  }
});

test('A slow frame or time spent offscreen does not reduce quality', () => {
  const pacing = new FieldPacing();
  for (let i = 0; i < 90; i++) pacing.due(i * 1000 / 60 + (i > 10 ? 800 : 0), true);
  assert.equal(pacing.reduced, false);
  pacing.reset();
  assert.equal(pacing.due(300000, false), true);
  assert.equal(pacing.due(300001, false), false);
  assert.equal(pacing.reduced, false);
});

test('Sustained missed frames lower detail and recovery waits for stable playback', () => {
  const pacing = new FieldPacing();
  for (let i = 0; i <= 30; i++) pacing.due(i * 60, false);
  assert.equal(pacing.reduced, true);
  let draws = 0;
  for (let i = 1; i <= 540; i++) if (pacing.due(1800 + i * 1000 / 60, true)) draws++;
  assert.equal(draws, 270);
  assert.equal(pacing.reduced, true);
  for (let i = 541; i <= 610; i++) pacing.due(1800 + i * 1000 / 60, true);
  assert.equal(pacing.reduced, false);
});
