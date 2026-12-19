import assert from 'node:assert/strict'
import test from 'node:test'
import { createWorld } from '../js/levels.js'
import { ability, CLICK, DIRECTIONS, step, TICKS_PER_SECOND } from '../js/simulation.js'
import { squareArena as arena, ticks } from './helpers/simulation.mjs'

const [right, down, left, up] = DIRECTIONS
const position = ({ x, y }) => [x, y]

function stride(w, dir) {
  ticks(w, CLICK, dir)
}

function yard(...objects) {
  const w = arena()
  w.x = w.y = 3
  w.objects = [{ kind: 'crate', x: 4, y: 3, id: 0 }, ...objects]
  return w
}

test('Force redirects only shots in front and retains speed', () => {
  const w = arena()
  const front = { x: 2, y: 7, vx: -0.03, vy: 0.04, age: 0, kind: 'shot' }
  const behind = { ...front, x: 0 }
  const side = { ...front, x: 1.1, y: 6 }
  const incoming = { ...front, x: 2.6, vy: 0 }
  w.shots = [front, behind, side, incoming]
  ability(w)
  assert.ok(front.friendly && front.pushed)
  assert.deepEqual([front.vx, front.vy], [0.05, 0])
  for (let i = 0; i < 5; i++) step(w)
  assert.ok(incoming.pushed && incoming.vx > 0)
  assert.ok(!behind.friendly && !side.friendly)
})

test('redirected split shots stay friendly after splitting', () => {
  const w = arena()
  w.shots = [{ x: 2, y: 7, vx: -0.03, vy: 0, age: TICKS_PER_SECOND - 1, kind: 'split' }]
  ability(w)
  step(w)
  assert.equal(w.shots.length, 3)
  assert.ok(w.shots.every((shot) => shot.pushed && shot.friendly && shot.vx > 0))
})

test('a grabbed crate moves one tile at a time and can be dropped during cooldown', () => {
  const w = yard()
  const crate = w.objects[0]
  ability(w)
  assert.equal(w.carried, crate)
  assert.deepEqual(position(crate), [4, 3])
  stride(w, right)
  assert.deepEqual(position(crate), [5, 3])
  stride(w, down)
  assert.deepEqual(position(crate), [5, 4])
  stride(w, left)
  assert.deepEqual(position(crate), [4, 4])
  ability(w)
  stride(w, up)
  assert.deepEqual(position(crate), [4, 4])
  assert.equal(w.carried, null)
})

test('the square faces its crate through pushes, pulls and sidesteps until release', () => {
  for (const [i, facing] of DIRECTIONS.entries()) {
    const w = yard()
    const crate = w.objects[0]
    w.facing = facing
    crate.x = w.x + facing[0]
    crate.y = w.y + facing[1]
    ability(w)
    const sideways = DIRECTIONS[(i + 1) % 4]
    const backward = DIRECTIONS[(i + 2) % 4]
    for (const dir of [facing, backward, sideways]) {
      for (let tick = 0; tick < CLICK; tick++) {
        step(w, dir)
        assert.equal(w.carried, crate)
        assert.deepEqual(w.facing, facing)
      }
      assert.deepEqual([crate.x - w.x, crate.y - w.y], facing)
    }
    ability(w)
    assert.deepEqual(w.facing, sideways)
    stride(w, backward)
    assert.deepEqual(w.facing, backward)
  }
})

test('dropping during a pull or sidestep immediately faces the direction of travel', () => {
  for (const dir of [left, up, down]) {
    for (const elapsed of [1, CLICK - 1]) {
      const w = yard()
      ability(w)
      for (let tick = 0; tick < elapsed; tick++) step(w, dir)
      assert.deepEqual(w.facing, right)
      ability(w)
      assert.equal(w.carried, null)
      assert.deepEqual(w.facing, dir)
      for (let tick = elapsed; tick < CLICK; tick++) step(w)
      assert.deepEqual(w.facing, dir)
    }
  }
})

test('a hit just after mid-step release preserves the new facing', () => {
  const w = yard()
  ability(w)
  step(w, up)
  ability(w)
  w.shots = [{ kind: 'shot', x: 2.7, y: 3, vx: 0.02, vy: 0, age: 0 }]
  step(w)
  assert.equal(w.damage, 3)
  assert.deepEqual(w.facing, up)
  assert.deepEqual(position(w.objects[0]), [4, 3])
})

test('a blocked step while carrying does not replace the last travel direction', () => {
  const w = yard({ kind: 'wall', x: 2, y: 2 })
  ability(w)
  stride(w, up)
  stride(w, left)
  assert.deepEqual(w.facing, right)
  ability(w)
  assert.deepEqual(w.facing, up)
})

test('a blocked crate stays on its last tile and the hero cannot walk through it', () => {
  for (const kind of ['wall', 'crate', 'fragile', 'tree', 'spinner', 'patrol', 'portal']) {
    const w = yard({ kind, x: 6, y: 3, id: 1, homeX: 6, homeY: 3, a: 6, b: 3 })
    ability(w)
    stride(w, right)
    stride(w, right)
    assert.equal(w.carried, null, kind)
    assert.deepEqual(position(w.objects[0]), [5, 3], kind)
    assert.deepEqual(position(w), [4, 3], kind)
  }
})

test('a sideways collision releases the crate without stopping the hero', () => {
  const w = yard({ kind: 'wall', x: 4, y: 4 })
  ability(w)
  stride(w, down)
  assert.deepEqual(w.facing, down)
  stride(w, down)
  assert.equal(w.carried, null)
  assert.deepEqual(position(w), [3, 5])
  assert.deepEqual(position(w.objects[0]), [4, 3])
})

test('a gate closing mid-stride stops the crate before it enters the gate', () => {
  const w = yard({ kind: 'gate', x: 5, y: 3 })
  ability(w)
  stride(w, right)
  assert.equal(w.carried, null)
  assert.deepEqual(position(w), [3, 3])
  assert.deepEqual(position(w.objects[0]), [4, 3])
})

test('a carried crate crosses checkpoints and checkmarks without activating them', () => {
  const w = yard()
  const crate = w.objects[0]
  w.route = [{ x: 5, y: 3 }, { x: 6, y: 3 }]
  ability(w)
  stride(w, right)
  assert.deepEqual(position(crate), [5, 3])
  assert.equal(w.next, 0)
  stride(w, right)
  assert.deepEqual(position(crate), [6, 3])
  assert.equal(w.next, 1)
  stride(w, left)
  assert.deepEqual(position(crate), [5, 3])
  assert.equal(w.carried, crate)
  assert.equal(w.next, 1)
})

test('sidestepping onto a later checkpoint keeps the grip and leaves the route unchanged', () => {
  const w = yard()
  w.route = [{ x: 1, y: 1 }, { x: 4, y: 4 }]
  ability(w)
  stride(w, down)
  assert.equal(w.carried, w.objects[0])
  assert.deepEqual(position(w.carried), [4, 4])
  assert.equal(w.next, 0)
})

test('a locked exit blocks a crate and releases the grip', () => {
  const w = yard()
  w.exit = { x: 5, y: 3 }
  w.route = [{ x: 1, y: 1 }]
  ability(w)
  stride(w, right)
  assert.deepEqual(position(w.objects[0]), [4, 3])
  assert.deepEqual(position(w), [3, 3])
  assert.equal(w.carried, null)
  assert.equal(w.done, false)
})

test('a carried crate crosses an unlocked exit without finishing the stage', () => {
  const w = yard()
  w.exit = { x: 4, y: 5 }
  w.route = [{ x: 3, y: 4 }]
  ability(w)
  stride(w, down)
  assert.equal(w.next, 1)
  stride(w, down)
  assert.equal(w.carried, w.objects[0])
  assert.deepEqual(position(w.carried), position(w.exit))
  assert.equal(w.done, false)
  stride(w, down)
  assert.deepEqual(position(w.carried), [4, 6])
  assert.equal(w.done, false)
  stride(w, right)
  assert.equal(w.done, false)
  stride(w, up)
  assert.equal(w.done, true)
})

test('the square can pull the crate back from the Storehouse exit and clear the room', () => {
  const w = createWorld('F1', 2)
  stride(w, right)
  ability(w)
  ticks(w, 4 * CLICK, right)
  assert.equal(w.carried, w.objects.find(obj => obj.kind === 'crate'))
  assert.deepEqual(position(w.carried), position(w.exit))
  assert.equal(w.done, false)
  ticks(w, 4 * CLICK, left)
  stride(w, up)
  assert.deepEqual(position(w.carried), [3, 0])
  ability(w)
  stride(w, down)
  ticks(w, 5 * CLICK, right)
  assert.equal(w.done, true)
})

test('Force still cannot shove an enemy onto an open exit', () => {
  const w = arena({ kind: 'mimic', x: 2, y: 7 })
  w.route = []
  w.exit = { x: 3, y: 7 }
  ability(w)
  assert.deepEqual(position(w.objects[0]), [2, 7])
})

test('a crate still fills a hole and becomes a bridge', () => {
  const w = createWorld(11, 2, 'triangle')
  w.x = 1
  w.y = 5
  ability(w)
  stride(w, right)
  assert.ok(w.objects.some((obj) => obj.kind === 'bridge' && obj.x === 3 && obj.y === 5))
  assert.equal(w.carried, null)
  stride(w, right)
  assert.deepEqual(position(w), [3, 5])
})

test('a redirected shot can hit its source without hurting the hero', () => {
  const w = arena()
  w.objects = [{ kind: 'sentinel', x: 3, y: 7, id: 0, a: -1, b: 0 }]
  stride(w)
  stride(w)
  assert.equal(w.shots.length, 1)
  ability(w)
  stride(w)
  assert.equal(w.damage, 2)
  assert.equal(w.objects.length, 0)
  assert.equal(w.shots.length, 0)
})

test('a wounded square can still grab a crate and drops it on becoming a triangle', () => {
  const w = yard()
  w.damage = 4
  ability(w)
  w.shots = [{ kind: 'shot', x: 2.7, y: 3, vx: 0.02, vy: 0, age: 0 }]
  step(w)
  assert.equal(w.damage, 5)
  assert.equal(w.triangleHits, 0)
  assert.equal(w.carried, null)
  stride(w, down)
  assert.deepEqual(position(w.objects[0]), [4, 3])
})
