import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { exercises, getExercise, searchExercises, getMediaUrl, figures, highlightMatrix } from 'openreps'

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
test('newer figures', () => {
  for (const list of Object.values(figures)) for (const id of list) assert.ok(getExercise(id), id)
  const o = { baseUrl: 'https://x.test/m', size: 'small' }
  assert.equal(getMediaUrl('dips', { ...o, figure: 'female' }), 'https://x.test/m/female/small/dips.webp')
  assert.equal(getMediaUrl('dips', { ...o, figure: 'classic' }), 'https://x.test/m/small/dips.webp')
  assert.throws(() => getMediaUrl('plank', { ...o, figure: 'male' }), /No male figure/)
  assert.throws(() => getMediaUrl('dips', { ...o, figure: 'robot' }), /Unknown figure/)
})
test('highlight matrix turns the red into the chosen color and keeps grey', () => {
  const run = (m, p) => [0, 1, 2].map((r) => Math.round(m[r * 5] * p[0] + m[r * 5 + 1] * p[1] + m[r * 5 + 2] * p[2]))
  const m = highlightMatrix('#4ba9ff')
  assert.equal(m.length, 20)
  assert.deepEqual(run(m, [0xc0, 0x30, 0x2a]), [0x4b, 0xa9, 0xff])
  assert.deepEqual(run(m, [120, 120, 120]), [120, 120, 120])
  assert.throws(() => highlightMatrix('red'), /Use a color/)
})
