import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { exercises, getExercise, searchExercises, getMediaUrl } from 'openreps'

test('data is complete and matches the JSON', () => {
  assert.deepEqual(exercises, JSON.parse(readFileSync(new URL('../exercises.json', import.meta.url))))
  assert.equal(new Set(exercises.map((e) => e.id)).size, 186)
  for (const e of exercises) {
    assert.match(e.id, /^[a-z0-9-]+$/)
    assert.ok(e.name.en && e.name.pt && e.primaryMuscles.length && e.instructions.en.length, e.id)
  }
})
test('search ignores accents and applies filters', () => {
  assert.ok(searchExercises('triceps corda').some((e) => e.id === 'rope-pushdown'))
  const r = searchExercises('supino', { equipment: 'dumbbell' })
  assert.ok(r.length && r.every((e) => e.equipment === 'dumbbell'))
  assert.equal(searchExercises('xyz').length, 0)
})
test('media urls', () => {
  assert.equal(getExercise('nope'), undefined)
  assert.equal(getMediaUrl('plank', { baseUrl: 'https://x.test/m/' }), 'https://x.test/m/full/plank.webp')
  assert.equal(getMediaUrl('plank', { baseUrl: 'https://x.test/m', size: 'still' }), 'https://x.test/m/still/plank.png')
  assert.throws(() => getMediaUrl('plank'), /baseUrl/)
  assert.throws(() => getMediaUrl('nope', { baseUrl: 'x' }), /Unknown exercise/)
  assert.throws(() => getMediaUrl('plank', { baseUrl: 'x', size: 'toString' }), /Unknown size/)
})
