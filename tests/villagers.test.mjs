import assert from 'node:assert/strict'
import test from 'node:test'
import { createWorld, finalStage } from '../js/levels.js'
import { CLICK, DIRECTIONS, step } from '../js/simulation.js'

const [, down, left, up] = DIRECTIONS

test('the first step left from the Village exit triggers the gardener on both returns', () => {
  const { exit } = createWorld(2)
  for (const [stage, damage] of [[7, 0], [finalStage, 0], [finalStage, 2], [finalStage, 5]]) {
    const w = createWorld(stage, damage)
    assert.deepEqual({ x: w.x, y: w.y }, exit)
    const gardener = w.objects.find(o => o.kind === 'villager' && o.x === 6 && o.y === 1)
    assert.ok(!gardener.greeted)
    for (let i = 0; i < CLICK; i++) step(w, left)
    assert.equal(gardener.greeted, true)
    assert.equal(gardener.giggleTick === w.tick, damage === 0)
  }
})

test('Home villagers giggle once per approach, including diagonal re-entry', () => {
  for (const damage of [0, 1]) {
    const w = createWorld(finalStage, damage)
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

test('Village villagers giggle on diagonal entry and again after leaving', () => {
  const w = createWorld(2)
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

test('the last visit suppresses giggles for changed heroes and remembers the approach', () => {
  for (const damage of [2, 5]) {
    const w = createWorld(finalStage, damage, 'triangle')
    for (let i = 0; i < 2 * CLICK; i++) step(w, down)
    assert.ok(w.objects.some(o => o.greeted))
    assert.ok(w.objects.every(o => o.giggleTick == null))
  }
})
