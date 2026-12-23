import test from 'node:test';
import assert from 'node:assert/strict';
import { EXERCISES, PLAN } from '../exercises.js';
import { at, draw, stage, timeline } from '../figure.js';

test('10 exercises a day, and no name appears twice in the two weeks', () => {
  for (const days of Object.values(PLAN)) for (const list of Object.values(days)) assert.equal(list.length, 10);
  assert.equal(EXERCISES.length, 120);
  assert.equal(new Set(EXERCISES.map((e) => e.name.toLowerCase())).size, 120);
});

test('every exercise has a target, steps and both versions, and shows each step', () => {
  for (const ex of EXERCISES) {
    assert.ok(Boolean(ex.reps) !== Boolean(ex.secs), `${ex.name}: needs reps or secs`);
    assert.ok(ex.steps.length >= 2 && ex.steps.length <= 4, `${ex.name}: 2 to 4 steps`);
    assert.ok(ex.easier && ex.harder, `${ex.name}: easier and harder`);
    const shown = new Set(timeline(ex).frames.flatMap((f) => [f.step, f.rest]));
    for (const s of shown) assert.ok(ex.steps[s - 1], `${ex.name}: step ${s} has no text`);
    ex.steps.forEach((_, i) => assert.ok(shown.has(i + 1), `${ex.name}: step ${i + 1} is never shown`));
  }
});

test('figures reach their targets, stay above the floor and move smoothly', () => {
  const problems = [];
  for (const ex of EXERCISES) {
    const line = timeline(ex), st = stage(ex, line);
    let miss = 0, low = 0, jump = 0, prev;
    for (let t = 0; t < line.total; t += 1 / 30) {
      const j = at(line, t).joints;
      const pts = [j.head, j.top, j.hip, ...j.rh, ...j.lh, ...j.rf, ...j.lf];
      assert.ok(pts.flat().every(Number.isFinite), `${ex.name}: broken pose at ${t.toFixed(2)}s`);
      miss = Math.max(miss, j.miss);
      low = Math.min(low, ...pts.map((p) => p[1]));
      if (prev) jump = Math.max(jump, ...pts.map((p, i) => Math.hypot(...p.map((v, k) => v - prev[i][k]))));
      prev = pts;
    }
    assert.ok(draw(line, st, 0).paths.length > 8);
    if (miss > 5) problems.push(`${ex.name}: limb ${miss.toFixed(0)} short of its target`);
    if (low < -5) problems.push(`${ex.name}: ${low.toFixed(0)} below the floor`);
    if (jump > 22) problems.push(`${ex.name}: jumps ${jump.toFixed(0)} in one frame`);
  }
  assert.deepEqual(problems, []);
});
