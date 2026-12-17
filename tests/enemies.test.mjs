import assert from 'node:assert/strict'
import test from 'node:test'
import { createWorld, stageIds } from '../js/levels.js'
import { ability, CLICK, step, TICKS_PER_SECOND } from '../js/simulation.js'

function arena(...objects) {
  const w = createWorld(19, 2)
  w.y = 7
  w.objects = objects
  return w
}

function advance(w, ticks) {
  for (let i = 0; i < ticks; i++) step(w)
}

test('all projectile sources fire together on the first tick, including the sniper without a prior lock', () => {
  const counts = { sentinel: 1, spinner: 2, sniper: 1, radial: 10, waves: 5, ring: 15, split: 4 }
  for (const [kind, count] of Object.entries(counts)) {
    const source = { kind, id: 2, x: 3, y: 3, a: 1, b: 0 }
    const w = arena(source)
    step(w)
    assert.equal(w.shots.length, count, kind)
    if (kind === 'sniper') {
      assert.deepEqual(source.last, { x: w.x, y: w.y })
      assert.equal(w.shots[0].kind, 'fast')
      assert.ok(w.shots[0].vx < 0 && w.shots[0].vy > 0)
    }
  }
})

test('the Tower opens with two aimed shots and four splitting shots, then staggers sniper locks', () => {
  const w = createWorld(stageIds.indexOf('tower') + 1)
  const snipers = w.objects.filter(o => o.kind === 'sniper')
  assert.equal(snipers.length, 2)
  for (const sniper of snipers) {
    assert.ok(w.objects.some(o => o.kind === 'wall' && o.x === sniper.x && o.y === sniper.y + 1))
  }
  step(w)
  assert.deepEqual(w.shots.map(o => o.kind).sort(), ['fast', 'fast', 'split', 'split', 'split', 'split'])
  assert.ok(w.shots.some(o => o.kind === 'fast' && o.vx > 0))
  assert.ok(w.shots.some(o => o.kind === 'fast' && o.vx < 0))
  advance(w, 6 * CLICK - 1)
  assert.equal(snipers.filter(o => o.warn).length, 1)
  const first = snipers.find(o => o.warn)
  const start = { x: w.x, y: w.y }
  for (let i = 0; i < CLICK; i++) step(w, [0, -1])
  assert.deepEqual(first.last, start)
  assert.deepEqual(snipers.find(o => o !== first).last, { x: start.x, y: start.y - 1 })
})

test('every stage uses 2.5 tiles per second except for the 6.9-speed sniper', () => {
  for (const [i, id] of stageIds.entries()) {
    const w = createWorld(i + 1)
    step(w)
    if (id === 'mill') assert.equal(w.shots.length, 1)
    for (const shot of w.shots) {
      const speed = Math.hypot(shot.vx, shot.vy) * TICKS_PER_SECOND
      assert.ok(Math.abs(speed - (shot.kind === 'fast' ? 6.9 : 2.5)) < 1e-9, id)
    }
  }
})

test('all four split projectiles branch into three standard shots after one second', () => {
  const w = arena({ kind: 'split', id: 0, x: 7, y: 5 })
  advance(w, TICKS_PER_SECOND - 1)
  assert.equal(w.shots.length, 4)
  step(w)
  assert.equal(w.shots.length, 12)
  for (const shot of w.shots) {
    assert.equal(shot.kind, 'shot')
    assert.ok(Math.abs(Math.hypot(shot.vx, shot.vy) * TICKS_PER_SECOND - 2.5) < 1e-9)
  }
})

test('after the opening shot, projectile sources warn before firing every 1.8 seconds', () => {
  const source = { kind: 'sentinel', id: 0, x: 3, y: 3, a: 1, b: 0 }
  const w = arena(source)
  for (let volley = 1; volley <= 2; volley++) {
    advance(w, 1.8 * TICKS_PER_SECOND - 2 * CLICK)
    assert.equal(source.warn, true)
    advance(w, 2 * CLICK - 1)
    assert.equal(w.shots.length, volley)
    step(w)
    assert.equal(w.shots.length, volley + 1)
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

for (const kind of ['sleeper', 'spinner']) {
  test('Force can redirect a shot to kill a ' + kind, () => {
    const target = { kind, x: 5, y: 7, id: 1 }
    const w = arena(target)
    w.shots = [{ kind: 'shot', x: 2, y: 7, vx: -0.1, vy: 0, age: 0 }]
    ability(w)
    advance(w, 30)
    assert.ok(!w.objects.includes(target))
  })
}
