import test from 'node:test';
import assert from 'node:assert/strict';
import {fresh, updatePress, done, describe, titleFor, choiceLabel, palettes, plates} from '../public/press.mjs';

test('all 243 ink and layer combinations have distinct descriptions and finish after four stamps', () => {
  const prints = new Set();
  for (let ink = 0; ink < palettes.length; ink++) {
    for (let code = 0; code < 81; code++) {
      let state = updatePress(fresh(), 'palette', ink);
      for (let layer = 0; layer < 4; layer++) {
        assert.equal(done(state), false);
        const choice = Math.floor(code / (3 ** layer)) % 3;
        state = updatePress(state, 'select', choice);
        assert.equal(choiceLabel(state), plates[layer].options[choice]);
        state = updatePress(state, 'stamp');
      }
      assert.equal(done(state), true);
      assert.match(titleFor(state), / at /);
      assert.equal(updatePress(state, 'stamp'), state);
      assert.equal(updatePress(state, 'next'), state);
      prints.add(describe(state));
    }
  }
  assert.equal(prints.size, 243);
});

test('an extra cycle loses no option and never stamps on its own', () => {
  let state = fresh();
  for (let i = 0; i < 4; i++) {
    const before = structuredClone(state);
    for (let j = 0; j < 3; j++) state = updatePress(state, 'next');
    assert.deepEqual(state, before);
    assert.equal(updatePress(state, 'prev').choices[i], 2);
    state = updatePress(state, 'stamp');
  }
});

test('invalid choices are ignored and undo preserves the design without mutating older states', () => {
  const start = fresh();
  for (const i of [-1, 4, 1.5, '2', null, NaN, Infinity]) {
    assert.equal(updatePress(start, 'select', i), start);
    assert.equal(updatePress(start, 'palette', i), start);
  }
  const chosen = updatePress(start, 'select', 2);
  assert.deepEqual(updatePress(updatePress(chosen, 'stamp'), 'undo'), chosen);
  assert.equal(updatePress(start, 'undo'), start);
  assert.deepEqual(start, fresh());
  assert.deepEqual(updatePress(chosen, 'reset'), fresh());
});
