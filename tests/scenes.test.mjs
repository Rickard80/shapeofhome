import assert from 'node:assert/strict'
import test from 'node:test'
import { createWorld } from '../js/levels.js'
import { scenes } from '../js/scenes.js'

test('only circles see the warrior and child dash demonstrations', () => {
  for (const [stage, opening, dash] of [
    [4, 'recognition hero mentor.surprise', 'lesson mentor hero'],
    [5, 'crossing mentor hero.surprise', 'together hero child'],
  ]) {
    for (const damage of [2, 4, 5]) {
      assert.deepEqual(scenes(createWorld(stage, damage)), [opening])
    }
    assert.deepEqual(scenes(createWorld(stage, 1)), [opening, dash])
  }
})

test('the square lessons precede the usual interlude and leave the next introduction intact', () => {
  const w = createWorld(5, 1)
  w.damage = 3
  assert.deepEqual(scenes(w, true), [
    'haul mentor.wave hero',
    'reflect mentor.wave hero guard',
    'rescue hero.wave child.wave',
  ])
  const next = createWorld(6, w.damage)
  assert.deepEqual(scenes(next), ['leaves mentor.sleep hero', 'vision mentor hero'])
  assert.deepEqual(scenes(next, true), [])
})

test('only the final form gets a lesson, even when both thresholds were crossed', () => {
  for (const damage of [0, 2, 4]) {
    const w = createWorld(8, damage)
    w.damage = 6
    assert.deepEqual(scenes(w, true), ['smash mentor.wave hero'])
  }
})

test('cracks and colour changes within a form leave the usual panels alone', () => {
  for (const [start, finish] of [[0, 1], [2, 4], [5, 8]]) {
    const w = createWorld(9, start)
    w.damage = finish
    assert.deepEqual(scenes(w, true), ['panorama'])
  }
})

test('a transformation survives a retry until the stage is cleared', () => {
  const retry = createWorld(9, 9, 'circle')
  assert.deepEqual(scenes(retry, true), ['smash mentor.wave hero', 'panorama'])
  const next = createWorld(10, retry.damage)
  assert.deepEqual(scenes(next, true), [])
})

test('each homecoming still opens with its own ending', () => {
  for (const [damage, first] of [[1, 'reunion'], [4, 'scars'], [5, 'drop']]) {
    const ending = scenes(createWorld(20, damage), true)
    assert.equal(ending.length, 3)
    assert.equal(ending[0].split(' ')[0], first)
  }
})
