import assert from 'node:assert/strict'
import test from 'node:test'
import { actor, heroShape } from '../js/art.js'
import { createWorld } from '../js/levels.js'
import { needsRetry, step } from '../js/simulation.js'
import { checkpoint } from '../js/save.js'

test('the circle changes on hit two, the square on hit three and the triangle retries on hit four', () => {
  const world = createWorld(19)
  world.objects = []
  const hits = [
    ['circle', 1],
    ['square', 0],
    ['square', 1],
    ['square', 2],
    ['triangle', 0],
    ['triangle', 1],
    ['triangle', 2],
    ['triangle', 3],
    ['triangle', 4],
  ]
  for (const [shape, wounds] of hits) {
    world.event = null
    world.immune = 0
    world.shots = [{ kind: 'shot', x: world.x, y: world.y, vx: 0.01, vy: 0, age: 0 }]
    step(world)
    assert.equal(heroShape(world.damage), shape)
    const markup = actor('hero', world)
    assert.ok(markup.includes(`data-damage="${wounds}"`))
    assert.equal(markup.includes('class="cracks"'), wounds > 0)
    assert.equal(markup.includes('class="fractures'), shape === 'triangle' && wounds >= 2)
    assert.equal(markup.includes('class="fractures mirrored"'), wounds >= 3)
    assert.equal(needsRetry(world), wounds === 4)
  }

  const record = checkpoint(world.stage, world.damage, world.stage)
  const retry = createWorld(record.stage, record.damage)
  assert.equal(heroShape(retry.damage), 'triangle')
  assert.equal(retry.triangleHits, 0)
  assert.equal(needsRetry(retry), false)
  assert.doesNotMatch(actor('hero', retry), /cracks|fractures/)
})

test('triangle cracks remain through stage completion and heal at the next start', () => {
  const world = createWorld(19, 8)
  world.triangleHits = 3
  world.next = world.route.length
  Object.assign(world, world.exit)
  step(world)

  assert.equal(world.done, true)
  assert.equal(world.triangleHits, 3)

  const next = createWorld(world.stage + 1, world.damage)
  assert.equal(next.triangleHits, 0)
  assert.equal(next.damage, 8)
})
