import assert from 'node:assert/strict'
import test from 'node:test'
import { createWorld } from '../js/levels.js'
import { ability, CLICK, step, TICKS_PER_SECOND } from '../js/simulation.js'

function arena(...objects) {
  const w = createWorld(6, 2)
  w.objects = objects
  return w
}

function advance(w, ticks) {
  for (let i = 0; i < ticks; i++) step(w)
}

test('projectile sources warn before firing every two seconds', () => {
  const source = { kind: 'sentinel', id: 0, x: 3, y: 3, a: 1, b: 0 }
  const w = arena(source)
  for (let volley = 1; volley <= 2; volley++) {
    advance(w, 2 * TICKS_PER_SECOND - 2 * CLICK)
    assert.equal(source.warn, true)
    advance(w, 2 * CLICK - 1)
    assert.equal(w.shots.length, volley - 1)
    step(w)
    assert.equal(w.shots.length, volley)
    assert.equal(source.warn, false)
  }
})

test('a hunter falls into a pit while pursuing the hero and leaves the pit open', () => {
  const pit = { kind: 'hole', x: 3, y: 7 }
  const w = arena({ kind: 'hunter', x: 4, y: 7, homeX: 4, homeY: 7 }, pit)
  advance(w, CLICK * 2)
  assert.deepEqual(w.objects, [pit])
  assert.equal(pit.kind, 'hole')
})

test('a floor collapsing under a stationary enemy removes it immediately', () => {
  const floor = { kind: 'crumble', x: 5, y: 7, timer: 1 }
  const w = arena({ kind: 'sleeper', x: 5, y: 7 }, floor)
  step(w)
  assert.equal(floor.kind, 'hole')
  assert.deepEqual(w.objects, [floor])
})

for (const kind of ['sleeper', 'spinner']) {
  test('a mirror alone cannot redirect a shot to kill a ' + kind, () => {
    const target = { kind, x: 5, y: 4, id: 1 }
    const w = arena({ kind: 'mirror', x: 5, y: 7, a: -1, id: 0 }, target)
    w.shots = [{ kind: 'shot', x: 4.4, y: 7, vx: 0.1, vy: 0, age: 0 }]
    advance(w, 36)
    assert.ok(w.shots[0].y < target.y)
    assert.ok(w.objects.includes(target))
  })
  test('Push can redirect a shot to kill a ' + kind, () => {
    const target = { kind, x: 5, y: 7, id: 1 }
    const w = arena(target)
    w.shots = [{ kind: 'shot', x: 2, y: 7, vx: -0.1, vy: 0, age: 0 }]
    ability(w)
    advance(w, 30)
    assert.ok(!w.objects.includes(target))
  })
}

test('plant chain reactions only kill enemies when triggered by a pushed shot', () => {
  for (const pushed of [false, true]) {
    const target = { kind: 'sleeper', x: 5, y: 7 }
    const w = arena({ kind: 'plant', x: 3, y: 7 }, { kind: 'plant', x: 4, y: 7 }, target)
    w.shots = [{ kind: 'shot', x: 2, y: 7, vx: 0.1, vy: 0, age: 0 }]
    if (pushed) ability(w)
    advance(w, 8)
    assert.equal(w.objects[1].kind, 'blast')
    assert.equal(w.objects.includes(target), !pushed)
  }
})
