import assert from 'node:assert/strict'
import test from 'node:test'
import { createWorld } from '../js/levels.js'
import { ability, abilityReady, CLICK, DIRECTIONS, shatterPath, step } from '../js/simulation.js'

function arena(...objects) {
  const w = createWorld('S1', 5)
  return Object.assign(w, { x: 3, y: 3, height: 7, objects, dangerous: true })
}

function ticks(w, count, direction) {
  for (let i = 0; i < count; i++) step(w, direction)
}

test('Shatter marks two tiles, then hits on entry in all four directions', () => {
  for (const [dx, dy] of DIRECTIONS) {
    const end = { x: 3 + dx * 2, y: 3 + dy * 2 }
    const slab = { kind: 'fragile', ...end }
    const side = { kind: 'crate', x: 3 + dx - dy, y: 3 + dy + dx }
    const w = arena(side, slab)
    w.facing = [dx, dy]
    ability(w)
    assert.deepEqual(shatterPath(w).at(-1), end)
    ticks(w, CLICK * 2)
    assert.deepEqual([w.x, w.y], [3, 3])
    assert.equal(w.move.dash, false)
    ticks(w, CLICK * 3 / 4 - 1)
    assert.ok(w.objects.includes(slab))
    step(w)
    assert.deepEqual(w.objects, [side])
    assert.deepEqual(w.effects.map(f => f.kind), ['burst'])
    ticks(w, CLICK / 4)
    assert.deepEqual([w.x, w.y, w.move, w.damage], [end.x, end.y, null, 5])
    assert.equal(abilityReady(w), false)
    ticks(w, 2 * CLICK)
    assert.equal(abilityReady(w), true)
  }
})

test('the first breakable opens the way to clear ground but never a second target', () => {
  for (const kind of ['crate', 'fragile', 'sentinel', 'mimic']) {
    for (const blocked of [true, false]) {
      const first = { kind, x: 4, y: 3, id: 1, a: 0, b: -1 }
      const second = { kind: 'fragile', x: blocked ? 5 : 6, y: 3 }
      const w = arena(second, first)
      ability(w)
      const target = blocked ? 4 : 5
      assert.equal(shatterPath(w).at(-1).x, target)
      ticks(w, 3 * CLICK)
      assert.equal(w.x, target)
      assert.deepEqual(w.objects, [second])
      assert.equal(w.damage, 5)
    }
  }
})

test('walls, closed gates and the board edge shorten or prevent the charge', () => {
  for (const x of [4, 5]) {
    for (const kind of ['wall', 'tree', 'gate', 'edge']) {
      const barrier = { kind, x, y: 3, active: true }
      const crate = { kind: 'crate', x: x + 1, y: 3 }
      const w = arena(barrier, crate)
      if (kind === 'edge') w.width = x
      ability(w)
      ticks(w, 3 * CLICK)
      assert.equal(w.x, x - 1, kind)
      assert.deepEqual(w.objects, [barrier, crate])
      assert.ok(!w.effects.some(f => f.kind === 'burst'))
    }
  }
})

test('pits, shallows and opposing arrows stop Shatter before the obstacle', () => {
  for (const kind of ['hole', 'shallows', 'wind']) {
    for (const x of [4, 5]) {
      const wall = { kind: 'fragile', x: x + 1, y: 3 }
      const w = arena({ kind, x, y: 3, a: -1, b: 0 }, wall)
      ability(w)
      assert.equal(shatterPath(w).length, x - 4)
      ticks(w, 3 * CLICK)
      assert.deepEqual([w.x, w.damage, wall.kind], [x - 1, 5, 'fragile'])
    }
  }
})

test('shots can hit the triangle during Shatter', () => {
  const w = arena()
  w.shots = [{ x: 4, y: 3, vx: 0, vy: 0, age: 0 }]
  ability(w)
  ticks(w, 2 * CLICK + CLICK / 2)
  assert.deepEqual([w.x, w.damage, w.shots.length], [4, 6, 0])
  assert.equal(abilityReady(w), false)
})

test('Shatter presses a plate along the way and leaves no landing ring', () => {
  const plate = { kind: 'plate', x: 4, y: 3 }
  const w = arena(plate)
  w.followers.push({ x: 2, y: 3, role: 'child' })
  ability(w)
  ticks(w, 3 * CLICK)
  assert.ok(plate.active)
  assert.deepEqual([w.x, w.followers[0].x], [5, 4])
  assert.ok(!w.effects.some(f => f.kind === 'land'))
})

test('a portal on the first tile transfers the party and ends the charge', () => {
  const w = arena({ kind: 'portal', x: 4, y: 3 }, { kind: 'portal', x: 7, y: 2 })
  ability(w)
  assert.deepEqual(shatterPath(w), [{ x: 4, y: 3 }])
  ticks(w, 3 * CLICK)
  assert.deepEqual([w.x, w.y, w.move], [7, 2, null])
})

test('walking during the charge changes the aim and the lunge collects the objective', () => {
  const crate = { kind: 'crate', x: 4, y: 3 }
  const w = arena(crate)
  w.route = [{ x: 3, y: 6, role: 'bell' }]
  ability(w)
  ticks(w, CLICK)
  ticks(w, CLICK, DIRECTIONS[1])
  assert.deepEqual(w.move.to, { x: 3, y: 5 })
  ability(w)
  ticks(w, CLICK, DIRECTIONS[0])
  assert.equal(w.next, 1)
  assert.equal(w.charge, 0)
  assert.deepEqual(w.objects, [crate])
})

test('a guard entering the charge takes the hit and protects the crate beyond', () => {
  const crate = { kind: 'crate', x: 5, y: 3 }
  const w = arena(crate)
  ability(w)
  ticks(w, 2 * CLICK)
  w.objects.push({ kind: 'mimic', x: 4, y: 3 })
  ticks(w, CLICK)
  assert.deepEqual([w.x, w.y, w.damage], [4, 3, 5])
  assert.deepEqual(w.objects, [crate])
})
