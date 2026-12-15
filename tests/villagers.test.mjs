import assert from 'node:assert/strict'
import test from 'node:test'
import { createWorld } from '../js/levels.js'
import { CLICK, DIRECTIONS, step } from '../js/simulation.js'

const [, down, left, up] = DIRECTIONS

test('Home villagers giggle once per approach, including diagonal re-entry', () => {
  for (const damage of [0, 2, 3, 4, 5]) {
    const w = createWorld(20, damage)
    const child = w.objects.find((obj) => obj.kind === 'villager' && obj.x === 7)
    const gardener = w.objects.find((obj) => obj.kind === 'villager' && obj.x === 6)
    const events = []
    function stride(dir) {
      for (let i = 0; i < CLICK; i++) {
        step(w, dir)
        for (const obj of w.objects) if (obj.giggleTick === w.tick) events.push(obj.id)
      }
    }
    stride(down)
    assert.deepEqual(events, [])
    stride(down)
    assert.deepEqual(events, [child.id])
    stride(left)
    stride()
    stride()
    assert.deepEqual(events, [child.id])
    stride(up)
    assert.deepEqual(events, [child.id, gardener.id])
    stride(down)
    assert.deepEqual(events, [child.id, gardener.id, child.id])
  }
})

test('first-stage villagers giggle on diagonal entry and again after leaving', () => {
  const w = createWorld(1)
  const parent = w.objects.find((obj) => obj.kind === 'villager' && obj.x === 1)
  const [right] = DIRECTIONS
  const events = []
  for (const dir of [right, up, up, left, down, up]) {
    for (let i = 0; i < CLICK; i++) {
      step(w, dir)
      if (parent.giggleTick === w.tick) events.push([w.x, w.y])
    }
  }
  assert.deepEqual(events, [[2, 3], [1, 3]])
})
