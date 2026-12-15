import assert from 'node:assert/strict'
import test from 'node:test'
import { createWorld } from '../js/levels.js'
import { ability, CLICK, DIRECTIONS, preview, step } from '../js/simulation.js'

const [right, down, left, up] = DIRECTIONS
const position = ({ x, y }) => [x, y]

function stride(w, dir) {
  for (let i = 0; i < CLICK; i++) step(w, dir)
}

function yard(...objects) {
  const w = createWorld(6, 2)
  w.x = w.y = 3
  w.objects = [{ kind: 'crate', x: 4, y: 3, id: 0 }, ...objects]
  return w
}

test('Push redirects only shots in front and retains speed', () => {
  const w = createWorld(6, 2)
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
  const w = createWorld(6, 2)
  w.shots = [{ x: 2, y: 7, vx: -0.03, vy: 0, age: CLICK * 6 - 1, kind: 'split' }]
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

test('a blocked crate stays on its last tile and the hero cannot walk through it', () => {
  for (const kind of ['wall', 'crate', 'fragile', 'tree', 'mirror', 'plant', 'spinner', 'patrol', 'portal']) {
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

test('a plan carries onto a pressure plate without mutating the live game', () => {
  const w = createWorld(15, 2)
  w.x = 2
  w.y = 3
  const future = preview(w, right, true)
  assert.deepEqual(position(future.carried), [4, 3])
  assert.ok(future.objects.includes(future.carried))
  assert.ok(future.objects.find((obj) => obj.kind === 'plate').active)
  assert.deepEqual(position(w.objects.find((obj) => obj.kind === 'crate')), [3, 3])
  assert.ok(!w.objects.find((obj) => obj.kind === 'plate').active)
})

test('a crate still fills a hole and becomes a bridge', () => {
  const w = createWorld(5, 2)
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
  const w = createWorld(6, 2)
  w.objects = [{ kind: 'sentinel', x: 3, y: 7, id: 0, a: -1, b: 0 }]
  w.shots = [{ x: 2, y: 7, vx: -0.05, vy: 0, age: CLICK * 11 - 1, kind: 'returning' }]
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

test('turning mid-stride in a preview respects the last occupied grid tile', () => {
  const w = yard({ kind: 'tree', x: 5, y: 4 })
  ability(w)
  for (let i = 0; i < CLICK; i++) {
    step(w, right)
    const future = preview(w, down)
    if (i < CLICK / 2 - 1) {
      assert.deepEqual(position(future.carried), [4, 4])
    } else {
      assert.equal(future.carried, null)
      assert.deepEqual(position(future.objects[0]), [5, 3])
    }
  }
  assert.deepEqual(position(w.carried), [5, 3])
})
