import assert from 'node:assert/strict'
import test from 'node:test'
import { createWorld, stageIds } from '../js/levels.js'
import { ability, CLICK, DIRECTIONS, inspectEnemy, needsRetry, step, stepInspection } from '../js/simulation.js'

const [right, down, left, up] = DIRECTIONS
function ticks(w, n, dir) {
  for (let i = 0; i < n; i++) step(w, dir)
}

// One letter per stride (including mud), one dot per click, ! presses the power.
function trace(w, path) {
  for (const input of path) {
    if (input === '!') ability(w)
    else {
      const dir = DIRECTIONS['RDLU'.indexOf(input)]
      ticks(w, CLICK, dir)
      if (w.move?.duration === 2 * CLICK) ticks(w, CLICK)
    }
  }
}

const paths = [
  'RRRRRR', 'UUURRURRRRR', 'DRRRDRUURRRR', 'RRRR', 'DRRRR', 'UUURRRRURDDDRRDR',
  'LLLLLLDDLL', 'LLLLLDLLDDD', 'R!.R..!.RR', 'RRRRRRR',
  'DDRDRDRRUUUUURUURURRDDDDRR', 'UUUUUURRRRRLDDLLLDDDUURRRRRRRR',
  'RRRRRUURRRRUUUUR', 'RRR...UUURRUUURRRDDDRRRR', 'RRRRRR', 'RR.RRRDRURRRR',
  'RRRLLLDDDDRRRRRRRRRRUUUU', 'UUUUURRRRDDDDDRRRRRRRRRDU...UUUUUUR',
  'RURURRRRURRDDRRRRRR..D', 'UUUUUUUUDDDDDDDDRRRRRRRRRRRRUUUU..UUUU', 'RRR..RRDDRRRUUURR.UURRDDDRR',
  '...U...LDLLLL', 'UUUUUURDDRRDDRDDDRRUURRRRRUUU..UUUUR', 'UULLLLLUUUUUURRRRRRRRRUULLLL',
  'DDDDDDRRRRRUURUUUURRRR', 'URUUUUUUUUUDDDDDDDDDDRRRRRRRR.......RRRRRUUUUUULLLLLLUL.',
  'RRRRUURRRRDRRRRRRDRR', 'LLLLLDLLDDD',
]
test('all main crossings have a clean circle route, including both escorts', () => {
  assert.equal(paths.length, stageIds.length)
  const failures = []
  for (const [i, path] of paths.entries()) {
    for (const damage of i < 9 ? [0] : [0, 2, 5]) {
      const w = createWorld(i + 1, damage, damage ? 'triangle' : null)
      trace(w, path)
      if (!w.done || w.event || w.damage !== damage || needsRetry(w)) {
        failures.push([w.id, damage, w.x, w.y, w.next, w.event, w.damage, w.tick])
      }
    }
  }
  assert.deepEqual(failures, [], JSON.stringify(failures))
})

test('the four narrow rooms require their matching power', () => {
  for (const [stage, damage, route] of [
    [9, 0, paths[8]], ['F1', 2, 'R!U!DRRRRR'], ['F2', 2, 'R!RRRRR'], ['S1', 5, 'R!..RRRRR'],
  ]) {
    const walking = createWorld(stage, damage)
    ticks(walking, CLICK * 16, right)
    assert.equal(walking.done, false)
    const w = createWorld(stage, damage)
    trace(w, route)
    assert.ok(w.done, stage)
  }
})

test('a shot hitting either party member spends one protection, even on a double hit', () => {
  for (const [targets, event] of [[[2], 'intercept'], [[1], 'struck'], [[2, 1], 'intercept']]) {
    const w = createWorld(10)
    ticks(w, CLICK, right)
    w.shots = targets.map(x => ({ x, y: w.y, vx: 0, vy: .01, age: 0 }))
    step(w)
    assert.equal(w.event, event)
    assert.equal(w.damage, 0)
    assert.equal(w.followers.length, 0)
    assert.equal(w.warrior, 'triangle')
    ticks(w, 500)
    assert.equal(w.immune, 9 * CLICK)
    assert.equal(w.tick, CLICK + 1)
    w.event = null
    ticks(w, 9 * CLICK)
    w.shots = [{ x: w.x, y: w.y, vx: 0, vy: .01, age: 0 }]
    step(w)
    assert.equal(w.damage, 1)
  }
})

test('a portal can be revisited and keeps each pair separate for shots and walkers', () => {
  const w = createWorld(5)
  trace(w, 'URR')
  assert.deepEqual([w.x,w.y], [4,1])
  trace(w, 'RL')
  assert.deepEqual([w.x,w.y], [2,1])
  w.shots = [{ x: 2, y: 3, vx: .05, vy: 0, age: 0 }]
  step(w)
  assert.equal(w.shots[0].x, 8)
  trace(w, 'DD')
  assert.deepEqual([w.x,w.y], [8,3])
})

test('inspection isolates the portal shot and late starts catch the last traveller', () => {
  const original = createWorld(15)
  const demo = inspectEnemy(original, 0)
  for (let i = 0; i < 184; i++) stepInspection(demo)
  assert.equal(demo.world.shots[0].x, 6)
  assert.deepEqual(original, createWorld(15))
  for (const wait of [192, 228, 240, 300]) {
    const w = createWorld(15)
    ticks(w, wait)
    trace(w, 'RRRRRR')
    if (wait === 192) assert.equal(w.event, 'struck')
    else assert.ok(w.done && !w.warrior)
  }
})

test('flying across a plate does not press it, and followers alone cannot either', () => {
  const w = createWorld(10)
  const plate = { kind: 'plate', x: 2, y: 4 }
  w.objects = [plate]
  ability(w)
  ticks(w, CLICK)
  assert.equal(w.x, 4)
  assert.equal(w.followers[0].x, 4)
  w.followers[0].x = 2
  step(w)
  assert.ok(!plate.active)
})

test('the patrol catches a trailing child before the hero, and the retry restores them together', () => {
  for (const [wait, caught] of [[35, 'follower'], [52, 'player']]) {
    const w = createWorld(7)
    ticks(w, wait)
    trace(w, paths[6])
    assert.equal(w.patrolHit, caught)
    assert.equal(w.damage, 0)
    assert.equal(needsRetry(w), true)
    const retry = createWorld(w.stage, w.damage)
    assert.deepEqual(retry.followers, [{ x: retry.x, y: retry.y, role: 'child' }])
    trace(retry, paths[6])
    assert.ok(retry.done)
  }
})

test('the Quarry lock has the documented early and late limits', () => {
  for (const wait of [0, 35, 36, 37, 58, 59]) {
    const w = createWorld(22)
    ticks(w, wait)
    trace(w, 'U...LDLLLL')
    assert.equal(w.done && !w.damage, wait < 59)
  }
})

test('the last wound takes priority over reaching the exit and a change suspends it', () => {
  for (const damage of [1, 4, 8]) {
    const w = createWorld(10, damage, 'triangle')
    Object.assign(w, w.exit)
    w.triangleHits = damage >= 5 ? 3 : 0
    w.shots = [{ x: w.x, y: w.y, vx: 0, vy: .01, age: 0 }]
    step(w)
    assert.equal(needsRetry(w), damage >= 5)
    assert.equal(w.done, damage < 5)
    assert.equal(w.event, damage === 1 ? 'square' : damage === 4 ? 'triangle' : undefined)
  }
})

test('the Heart requires the socket and every control even if a threat has gone', () => {
  const w = createWorld(26, 5, 'triangle')
  w.objects = w.objects.filter(obj => obj.kind !== 'spinner')
  Object.assign(w, w.exit)
  step(w)
  assert.equal(w.next, 0)
  assert.ok(!w.done)
  for (const [i, point] of w.route.entries()) {
    Object.assign(w, { x: point.x, y: point.y })
    if (i === 3) w.shots.push({ x: 1, y: 1, vx: -.1, vy: 0, age: 0 })
    step(w)
    assert.equal(w.next, i + 1)
    assert.equal(w.objects.some(obj => obj.kind === 'waves'), i < 1)
    assert.equal(w.objects.some(obj => obj.kind === 'beam'), i < 2)
    assert.equal(w.objects.some(obj => obj.kind === 'hunter'), i < 3)
    assert.ok(!w.done)
  }
  assert.ok(w.drilling)
  ticks(w, 30)
  assert.ok(w.done)
})

test('a mid-stride hit drops the crate and clears a charging or parrying action', () => {
  for (const damage of [4, 5]) {
    const w = createWorld(20, damage)
    const crate = { kind: 'crate', x: w.x + 1, y: w.y }
    w.objects = [crate]
    ability(w)
    step(w, right)
    w.shots = [{ x: w.x, y: w.y, vx: -.01, vy: 0, age: 0 }]
    step(w)
    assert.equal(w.damage, damage + 1)
    assert.equal(w.charge, 0)
    assert.equal(w.carried, null)
    assert.equal(w.parry, null)
    assert.equal(w.cooldown, 0)
    w.event = null
    ticks(w, 2 * CLICK)
    assert.ok(w.objects.includes(crate))
    assert.ok(w.x < crate.x)
  }
})

test('the three Stepping Stones solutions work with the current party and shot cadence', () => {
  const circle = createWorld(11)
  trace(circle, 'RR!.UR.')
  ability(circle)
  ticks(circle, CLICK)
  trace(circle, 'RD')
  assert.ok(circle.done && !circle.damage && !circle.warrior)
  const square = createWorld(11, 2, 'triangle')
  trace(square, 'DR!RRRRUUD')
  square.facing = right
  trace(square, '!RRRRR')
  assert.ok(square.done && square.damage === 2)
  assert.equal(square.objects.filter(o => o.kind === 'bridge').length, 2)
  const triangle = createWorld(11, 5, 'triangle')
  trace(triangle, 'DDDDRRRRUUUUURUUURRRRRDDDD')
  assert.ok(triangle.done && triangle.damage === 5)
})

test('Orchard, Garden and Shrine use the same bell and drawbridge rule', () => {
  for (const stage of [3, 9, 12]) {
    const w = createWorld(stage)
    const bridge = w.objects.find(obj => obj.kind === 'drawbridge')
    assert.ok(w.route.length > 0)
    assert.ok(w.route.every(point => point.role === 'bell'))
    for (const input of paths[stage - 1]) {
      trace(w, input)
      assert.equal(bridge.kind, w.next === w.route.length ? 'bridge' : 'drawbridge', w.id)
    }
    assert.equal(bridge.kind, 'bridge', w.id)
  }
})

test('shrine bells reject the wrong order and a flyover', () => {
  const w = createWorld(12)
  Object.assign(w, { x: 2, y: 6 })
  step(w)
  assert.equal(w.next, 0)
  Object.assign(w, { x: 4, y: 1 })
  ability(w)
  ticks(w, CLICK)
  assert.equal(w.next, 0)
  assert.equal(w.x, 7)
  trace(w, 'L')
  assert.equal(w.next, 1)
  assert.ok(w.objects.some(obj => obj.kind === 'drawbridge'))
})

test('the first rescue and return transfer the party, then the warrior takes over', () => {
  const stream = createWorld(6)
  trace(stream, 'UUURRRRUR')
  assert.equal(stream.followers[0].role, 'child')
  assert.equal(stream.next, 1)
  trace(stream, 'D')
  assert.deepEqual(stream.followers[0], { x: 5, y: 1, role: 'child' })
  const w = createWorld(7)
  trace(w, 'LLLLLLDD')
  assert.deepEqual(w.followers[0], { x: 2, y: 1, role: 'child' })
  assert.equal(createWorld(8).followers[0].role, 'child')
  assert.equal(createWorld(9).followers[0].role, 'mentor')
  assert.equal(createWorld(16, 1, 'triangle').followers.length, 0)
})

test('each main stage has one stable id and exactly two endpoints per portal link', () => {
  assert.equal(new Set(stageIds).size, 28)
  const removed = new Set(['pulse', 'plant', 'crumble', 'shepherd', 'curtain', 'bomb', 'bounce', 'returning'])
  for (const [i,id] of stageIds.entries()) {
    const w = createWorld(i + 1)
    assert.equal(w.id, id)
    assert.equal(w.act, i < 8 ? 1 : i < 19 ? 2 : 3)
    for (const obj of w.objects) {
      assert.ok(!removed.has(obj.kind))
      if (obj.kind === 'portal') {
        assert.equal(w.objects.filter(o => o.kind === 'portal' && o.a === obj.a).length, 2)
      }
    }
  }
})
