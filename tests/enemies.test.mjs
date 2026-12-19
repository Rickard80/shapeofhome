import assert from 'node:assert/strict'
import test from 'node:test'
import { createWorld, stageIds } from '../js/levels.js'
import { ability, CLICK, inspectEnemy, sees, step, stepInspection, TICKS_PER_SECOND, WAKE_RADIUS } from '../js/simulation.js'

function arena(...objects) {
  const w = createWorld(stageIds.indexOf('survey') + 1, 2)
  w.y = 7
  w.objects = objects
  return w
}

function advance(w, ticks) {
  for (let i = 0; i < ticks; i++) step(w)
}

test('all projectile sources fire together on the first tick, including the sniper without a prior lock', () => {
  const counts = { sentinel: 1, spinner: 2, sniper: 1, waves: 5, ring: 15, split: 4 }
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

test('both Mountain Railway rings rotate a three-spoke gap between volleys', () => {
  const w = createWorld(stageIds.indexOf('railway') + 1)
  const rings = w.objects.filter(o => o.kind === 'ring')
  assert.deepEqual(rings.map(o => [o.x, o.y]), [[2, 2], [10, 5]])
  for (const ring of rings) {
    const demo = inspectEnemy(w, ring.id)
    for (let volley = 1; volley <= 2; volley++) {
      for (let i = 0; i < 9 * CLICK && demo.enemy.count !== volley; i++) stepInspection(demo)
      const shots = demo.world.shots.filter(shot => shot.age === 1)
      assert.equal(shots.length, 15)
      for (const [i, shot] of shots.entries()) {
        const angle = volley + (i + 3) * Math.PI / 9
        assert.ok(Math.abs(shot.vx * TICKS_PER_SECOND - 2.5 * Math.cos(angle)) < 1e-10)
        assert.ok(Math.abs(shot.vy * TICKS_PER_SECOND - 2.5 * Math.sin(angle)) < 1e-10)
      }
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

test('a crate touching the Tower battlement stops the diagonal sniper shot', () => {
  const w = createWorld(stageIds.indexOf('tower') + 1, 2)
  const sniper = w.objects.find(o => o.kind === 'sniper' && o.x === 2)
  Object.assign(w, { x: 1, y: 10 })
  w.objects.push({ kind: 'crate', x: 1, y: 9 })
  const demo = inspectEnemy(w, sniper.id)
  stepInspection(demo)
  assert.equal(demo.world.shots.length, 1)
  for (let i = 1; i < CLICK; i++) stepInspection(demo)
  assert.equal(demo.world.shots.length, 0)
  advance(w, CLICK)
  assert.equal(w.damage, 2)
})

test('touching corners block shots, pursuit and sight in all four directions', () => {
  for (const [dx, dy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) {
    const sleeper = { kind: 'sleeper', x: 4, y: 4 }
    const block = { kind: 'crate', x: 4 + dx, y: 4 }
    const wall = { kind: 'wall', x: 4, y: 4 + dy }
    const w = arena(sleeper, block, wall)
    Object.assign(w, { x: 4 + dx, y: 4 + dy })
    const shot = { kind: 'shot', x: 4, y: 4, vx: dx * 0.03, vy: dy * 0.03, age: 0 }
    w.shots = [{ ...shot }]
    assert.equal(sees(w, sleeper), false)
    advance(w, 2 * CLICK)
    assert.equal(w.shots.length, 0)
    assert.deepEqual([Math.round(sleeper.x), Math.round(sleeper.y)], [4, 4])
    assert.equal(w.damage, 2)

    // Moving either block away opens the corner again.
    block.x = 7
    w.shots = [{ ...shot }]
    assert.equal(sees(w, sleeper), true)
    advance(w, Math.ceil(0.5 / Math.abs(shot.vx)))
    assert.equal(w.shots.length, 1)
    assert.equal(Math.round(sleeper.x), w.x)
    assert.equal(Math.round(sleeper.y), w.y)
  }
})

test('a deflected shot can cross a wall and gate corner only while the gate is open', () => {
  const gate = { kind: 'gate', x: 5, y: 4 }
  const w = arena(gate, { kind: 'wall', x: 4, y: 5 })
  const shot = { kind: 'shot', friendly: true, x: 4.49, y: 4.49, vx: 0.03, vy: 0.03, age: 0 }
  w.shots = [{ ...shot }]
  step(w)
  assert.ok(gate.active)
  assert.equal(w.shots.length, 0)
  advance(w, 4 * CLICK)
  w.shots = [{ ...shot }]
  step(w)
  assert.ok(!gate.active)
  assert.equal(w.shots.length, 1)
})

test('every stage uses 2.5 tiles per second except for the 6.9-speed sniper', () => {
  for (const [i, id] of stageIds.entries()) {
    const w = createWorld(i + 1)
    step(w)
    for (const spinner of w.objects.filter(o => o.kind === 'spinner')) {
      const shots = w.shots.filter(shot => shot.source === 'spinner' &&
        Math.round(shot.x) === spinner.x && Math.round(shot.y) === spinner.y)
      assert.equal(shots.length, 2, id)
      assert.ok(Math.abs(shots[0].vx + shots[1].vx) < 1e-9, id)
      assert.ok(Math.abs(shots[0].vy + shots[1].vy) < 1e-9, id)
    }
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

test('a sleeper wakes inside three tiles and keeps chasing faster than the hunter', () => {
  const sleeper = { kind: 'sleeper', x: 4, y: 7 }
  const w = arena(sleeper)
  assert.equal(sleeper.x - w.x, WAKE_RADIUS)
  advance(w, CLICK)
  assert.ok(!sleeper.alert)
  assert.equal(sleeper.x, 4)
  step(w, [1, 0])
  assert.equal(sleeper.alert, true)
  advance(w, CLICK - 1)
  const hunter = { kind: 'hunter', x: 4, y: 7, homeX: 4, homeY: 7 }
  advance(arena(hunter), CLICK)
  assert.ok(4 - sleeper.x > 4 - hunter.x)
  assert.ok(Math.abs((4 - sleeper.x) * TICKS_PER_SECOND / CLICK - 2.7) < 1e-9)
  w.x = 0
  const before = sleeper.x
  step(w)
  assert.ok(sleeper.x < before)
})

test('a passing hunter wakes the forest sleeper in either object order, a stationary guard does not', () => {
  for (const reverse of [false, true]) {
    const w = createWorld(stageIds.indexOf('forest') + 1)
    const sleeper = w.objects.find(o => o.kind === 'sleeper')
    const hunter = w.objects.find(o => o.kind === 'hunter')
    // The hero stays just outside the circle while the hunter crosses its upper edge.
    Object.assign(w, { x: 0, y: 1 })
    Object.assign(hunter, { x: sleeper.x + 2.4, y: 1 })
    w.objects.push({ kind: 'guardian', x: 4, y: 2, homeX: 4, homeY: 2 })
    if (reverse) w.objects.reverse()
    advance(w, 4)
    assert.ok(!sleeper.alert)
    step(w)
    assert.equal(sleeper.alert, true)
    step(w)
    assert.ok(sleeper.x < sleeper.homeX)
  }
})

test('inspecting the forest sleeper demonstrates waking without disturbing the live sleeper', () => {
  const w = createWorld(stageIds.indexOf('forest') + 1)
  const sleeper = w.objects.find(o => o.kind === 'sleeper')
  const demo = inspectEnemy(w, sleeper.id)
  for (let i = 0; i < 10 * CLICK; i++) stepInspection(demo)
  assert.equal(demo.enemy.alert, true)
  assert.ok(!sleeper.alert)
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
