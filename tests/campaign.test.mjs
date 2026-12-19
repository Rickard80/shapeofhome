import assert from 'node:assert/strict'
import test from 'node:test'
import { createWorld, stageChoices, stageIds } from '../js/levels.js'
import { ability, CLICK, DIRECTIONS, inspectEnemy, needsRetry, step, stepInspection } from '../js/simulation.js'
import { stageNumber, ticks } from './helpers/simulation.mjs'

const [right, down, left, up] = DIRECTIONS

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

const yardCheckpoints = '..UUUUUURDDRRDDRDDDRRUURRRRR'
const yardBreach = '....R..ULUUUUUUR'
const battlefieldPortal = 'DDDRRDDRRRRD'
const battlefieldWalk = 'DDRRRRUURRRRDRRRD'
const firstFloodgate = 'DDDDDRR'
const floodgateSwitch = 'RRRRRR'
const secondFloodgate = 'UUUURRRRRDDDD'
const upperApproach = 'UURRRRRR'
const cityExit = 'RRRRRRRR...D'
const paths = {
  quarters: 'RRRRRR',
  village: 'UUURRURRRRR',
  orchard: 'DRRRDRUURRRR',
  rabbit: 'RRRR',
  stream: 'UUURRRRURDDDRRDR',
  'way-back': '....LLLULLDLL.LLLUUU',
  again: 'LLLLLDLLDDD',
  quest: 'UUURRURRRRR',
  garden: 'R!.R..!.RR',
  outpost: 'RRRRRRR',
  stones: 'DDRDRDRRUUUUURUURURRDDDDRR',
  shrine: 'UUUUUURRRRRLDDLLLDDDUURRRRRRRR',
  forest: 'RRRRRDRRRRRUUUUUUU',
  mill: '.RRR...RRUUUUUURRRRRRRDDD',
  aqueduct: 'RRRRRR',
  battlefield: '..........' + battlefieldPortal,
  hilltop: 'RRRLLLUUURRRRRRRRDDDRR',
  railway: 'RRRUUUURUDDDDRRRRRRDRRRRLURUUUUU',
  floodgates: firstFloodgate + '........' + floodgateSwitch + 'U' + secondFloodgate,
  gates: upperApproach + 'D' + cityExit,
  survey: 'UUUUUUUUDDRDDDDDDRRRRRRRRRRRUUUUUUUU',
  quarry: '...U...LDLLLLLLDDDDDRR....U...LDLLLLLL',
  yard: yardCheckpoints + yardBreach,
  tower: 'UULLLLLU...UUUUUURRRRRRRRRULLLL',
  heart: 'DR.....UUUUUUUUUUUURRRRRRRRRRRRRDDDDDDDDDDDLLUUUUUUULLLLL............',
  passage: 'RRRRDDRRRRRUUUUDRRR.RRRRD',
  home: 'LLLLLDLLDDD',
}

test('all main crossings have a clean circle route, including both escorts', () => {
  assert.deepEqual(Object.keys(paths).sort(), [...stageIds].sort())
  const failures = []
  for (const [i, id] of stageIds.entries()) {
    for (const damage of i < 9 ? [0] : [0, 2, 5]) {
      const warrior = damage ? 'triangle' : stageChoices[i].warrior
      const w = createWorld(i + 1, damage, warrior)
      trace(w, paths[id])
      if (!w.done || w.event || w.damage !== damage || needsRetry(w)) {
        failures.push([w.id, damage, w.x, w.y, w.next, w.event, w.damage, w.tick])
      }
    }
  }
  assert.deepEqual(failures, [], JSON.stringify(failures))
})

test('Act III has sticky ground on open tiles in every challenge and a clear walk home', () => {
  for (const { stage, act } of stageChoices) {
    if (act !== 3) continue
    const w = createWorld(stage)
    const sticky = w.objects.filter(o => o.kind === 'sticky')
    if (w.id === 'home') {
      assert.equal(sticky.length, 0)
      continue
    }
    assert.ok(sticky.length > 1, w.id)
    for (const tile of sticky) {
      const occupied = [w, w.exit, ...w.route, ...w.objects].some(o =>
        o !== tile && o.x === tile.x && o.y === tile.y)
      assert.ok(!occupied, w.id)
    }
  }
})

test('Floodgates has water above each gate and gaps the circle can Dash across below', () => {
  const w = createWorld(stageNumber('floodgates'))
  for (const [x, gate] of [[3, 8], [11, 3]]) {
    const column = w.objects.filter(o => o.x === x).sort((a, b) => a.y - b.y)
    assert.deepEqual(column.map(o => [o.y, o.kind]), Array.from({ length: w.height }, (_, y) =>
      [y, y < gate ? 'shallows' : y === gate ? 'gate' : 'hole']))
  }
  trace(w, 'DDDDDDRR!.')
  assert.deepEqual([w.x, w.y], [5, 9])
  trace(w, 'URRRRR!.')
  assert.deepEqual([w.x, w.y, w.next], [13, 8, 1])
  trace(w, 'RU')
  assert.ok(w.done && !w.damage)
})

test('Floodgates currents point outwards into the shallows or pits', () => {
  const w = createWorld(stageNumber('floodgates'))
  assert.ok(!w.objects.some(o => o.kind === 'wall' || o.kind === 'fragile'))
  const arrows = w.objects.filter(o => o.kind === 'wind')
  assert.equal(arrows.length, 19)
  for (const { x, y, a, b } of arrows) {
    assert.ok(x > 3 && x < 11 && x !== 7)
    assert.equal(b, 0)
    assert.equal(a, x < 7 ? -1 : 1)
    const next = w.objects.find(o => o.x === x + a && o.y === y)
    if (next.x === 3 && y < 8) assert.equal(next.kind, 'shallows')
    else if (next.x === 3 || next.x === 11) assert.equal(next.kind, 'hole')
    else assert.deepEqual([next.kind, next.a], ['wind', a])
  }
})

test('the traveller can wait at the first floodgate and steer out of the current before the second', () => {
  const w = createWorld(stageNumber('floodgates'), 0, 'square')
  trace(w, firstFloodgate + '....')
  assert.ok(w.shots.some(s => s.source === 'waves'))
  assert.ok(!w.objects.some(o => o.kind === 'sniper'))
  assert.ok(w.objects.find(o => o.kind === 'gate' && o.x === 3).active)
  trace(w, 'R')
  assert.deepEqual([w.x, w.y], [2, 8])
  trace(w, '...' + floodgateSwitch)
  assert.deepEqual([w.x, w.y, w.next], [8, 8, 1])
  trace(w, 'U')
  assert.deepEqual([w.x, w.y], [9, 7])
  trace(w, secondFloodgate)
  assert.ok(w.done && !w.damage)
})

test('the upper approach at City Gates delays waking the sleeper until the turn into the gap', () => {
  const stage = stageNumber('gates')
  const w = createWorld(stage)
  const sleeper = w.objects.find(o => o.kind === 'sleeper')
  trace(w, upperApproach)
  assert.deepEqual([w.x, w.y], [6, 2])
  assert.ok(!sleeper.alert)
  trace(w, 'D')
  assert.ok(sleeper.alert)
  trace(w, cityExit)
  assert.ok(w.done && !w.damage)
  const lower = createWorld(stage)
  trace(lower, 'DDDRRRRR')
  assert.ok(lower.objects.find(o => o.kind === 'sleeper').alert)
})

test('Construction Yard requires the west checkpoint before the east one', () => {
  const w = createWorld(stageNumber('yard'))
  assert.deepEqual(w.route.map(({ x, y }) => [x, y]), [[2, 3], [12, 8]])
  for (const [position, next] of [[w.route[1], 0], [w.route[0], 1], [w.exit, 1], [w.route[1], 2]]) {
    Object.assign(w, { x: position.x, y: position.y })
    step(w)
    assert.equal(w.next, next)
    assert.ok(!w.done)
  }
  Object.assign(w, w.exit)
  step(w)
  assert.ok(w.done)
})

test('the Yard charger opens the slab above the second checkpoint', () => {
  const w = createWorld(stageNumber('yard'))
  trace(w, yardCheckpoints)
  assert.equal(w.next, 2)
  assert.ok(w.objects.some(o => o.kind === 'fragile'))
  trace(w, yardBreach)
  assert.ok(w.done && !w.damage && !w.objects.some(o => o.kind === 'fragile'))
})

test('Last Passage lets the triangle break the crate and cracked wall instead of using the gates', () => {
  const stage = stageNumber('passage')
  for (const [damage, path] of [[0, paths.passage], [5, 'RR!RR......R!RR.........DRRRRRU']]) {
    const w = createWorld(stage, damage, 'square')
    const obstacles = () => w.objects.filter(o => o.kind === 'crate' || o.kind === 'fragile').map(o => o.kind).sort()
    assert.deepEqual(obstacles(), ['crate', 'fragile'])
    trace(w, path)
    assert.ok(w.done && w.damage === damage)
    assert.deepEqual(obstacles(), damage === 5 ? [] : ['crate', 'fragile'])
    assert.ok(w.objects.some(o => o.kind === 'sniper' && o.count > 1))
  }
})

test('Battlefield can be crossed with the warrior through the portal or on foot', () => {
  const stage = stageNumber('battlefield')
  const w = createWorld(stage)
  const count = kind => w.objects.filter(o => o.kind === kind).length
  assert.equal(count('wall'), 0)
  assert.equal(count('hunter'), 0)
  assert.equal(count('fragile'), 4)
  assert.equal(count('portal'), 2)
  assert.ok(count('hole') > 0)
  assert.equal(count('sentinel'), 2)
  assert.equal(count('spinner'), 2)
  step(w)
  assert.equal(w.shots.filter(shot => shot.source === 'spinner').length, 4)
  assert.equal(w.shots.filter(shot => shot.source === 'sentinel').length, 2)

  for (const path of [paths.battlefield, battlefieldWalk]) {
    for (const wait of [0, CLICK / 2, CLICK]) {
      const escort = createWorld(stage)
      ticks(escort, wait)
      trace(escort, path)
      assert.ok(escort.done && !escort.event && !escort.damage, `${path}, waited ${wait} ticks`)
      assert.equal(escort.followers[0].role, 'mentor')
    }
  }
})

test('the Battlefield portal carries a sentinel shot and then both travellers', () => {
  const w = createWorld(stageNumber('battlefield'))
  ticks(w, 9 * CLICK)
  assert.ok(!w.shots.some(s => s.source === 'sentinel' && s.viaPortal))
  step(w)
  const shot = w.shots.find(s => s.source === 'sentinel' && s.viaPortal)
  assert.deepEqual([shot.x, shot.y], [8, 1])
  ticks(w, CLICK - 1)
  trace(w, 'DDDRR')
  assert.deepEqual([w.x, w.y, w.followers[0].x, w.followers[0].y], [8, 1, 8, 1])
  assert.ok(shot.y > w.y)
})

function gateWithEscort() {
  const w = createWorld(stageNumber('battlefield'))
  // Isolate the gate cycle from other hazards on the escort's route.
  w.objects = [{ kind: 'gate', x: 4, y: w.y }]
  return w
}

test('a closing stone gate holds the whole party until it opens again', () => {
  for (const x of [4, 5, 6]) {
    const w = gateWithEscort()
    w.objects.push({ kind: 'sticky', x: 6, y: w.y })
    w.x = x
    w.followers[0].x = x - 1
    w.followers.push({ x: x - 2, y: w.y, role: 'child' })
    const positions = () => [w.x, ...w.followers.map(f => f.x)]
    ticks(w, CLICK)
    assert.ok(w.objects.find(o => o.kind === 'gate' && o.x === 4).active)
    ability(w)
    assert.ok(!w.cooldown && !w.move)
    ticks(w, 4 * CLICK, right)
    assert.deepEqual(positions(), [x, x - 1, x - 2])
    ticks(w, x === 6 ? 2 * CLICK : CLICK, right)
    assert.deepEqual(positions(), [x + 1, x, x - 1])
  }
})

test('a follower caught mid-stride stops the hero too', () => {
  const w = gateWithEscort()
  w.x = 5
  w.followers[0].x = 4
  ticks(w, CLICK - 3)
  ticks(w, 3, right)
  const positions = [w.x, w.followers[0].x]
  assert.deepEqual(positions, [5.25, 4.25])
  ticks(w, CLICK, right)
  assert.deepEqual([w.x, w.followers[0].x], positions)
  ticks(w, 3 * CLICK + CLICK - 3)
  assert.deepEqual([w.x, w.followers[0].x], [6, 5])
})

test('the four narrow rooms require their matching power', () => {
  for (const [stage, damage, route] of [
    [9, 0, paths.garden], ['F1', 2, 'R!U!DRRRRR'], ['F2', 2, 'R!RRRRR'], ['S1', 5, 'R!...RRR'],
  ]) {
    const walking = createWorld(stage, damage)
    ticks(walking, CLICK * 16, right)
    assert.equal(walking.done, false)
    const w = createWorld(stage, damage)
    trace(w, route)
    assert.ok(w.done, stage)
  }
})

test('Shatter opens the Quarry before the charger strikes, leaving time to dodge', () => {
  const w = createWorld(stageNumber('quarry'), 5, 'triangle')
  trace(w, '!...')
  assert.deepEqual([w.x, w.y], [10, 3])
  const slabs = w.objects.filter(o => o.kind === 'fragile').map(o => [o.x, o.y])
  assert.deepEqual(new Set(slabs), new Set([[10, 2], [10, 4]]))
  assert.equal(w.objects.filter(o => o.kind === 'charger').length, 2)
  trace(w, 'RU...DLLLLLLDDDDDRR....U...LDLLLLLL')
  assert.ok(w.done)
  assert.equal(w.damage, 5)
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
  const w = createWorld(4)
  w.height = 4
  w.y = 2
  w.objects = [[2, 1, 0], [4, 1, 0], [2, 3, 1], [8, 3, 1]].map(
    ([x, y, a], id) => ({ kind: 'portal', x, y, a, id })
  )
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

test('a shot hits a traveller standing on either end of a portal link', () => {
  for (const route of ['RU', 'RULR']) {
    const w = createWorld(15, 0, 'triangle')
    w.objects = w.objects.filter(obj => obj.kind !== 'sentinel')
    trace(w, route)
    const { x, y } = w
    assert.deepEqual([x, y], route === 'RU' ? [6, 1] : [2, 2])
    w.shots = [{ x, y: y - 0.51, vx: 0, vy: 0.04, age: 0 }]
    step(w)
    assert.equal(w.damage, 1)
    assert.equal(w.shots.length, 0)
    assert.deepEqual([w.x, w.y], [x, y])
  }
})

test('portal contact protects neither the warrior nor the hero from an approaching enemy', () => {
  const party = createWorld(15)
  trace(party, 'RU')
  ticks(party, CLICK - 1, right)
  assert.deepEqual([party.followers[0].x, party.followers[0].y], [6, 1])
  step(party)
  assert.equal(party.event, 'struck')
  assert.equal(party.shots.length, 0)

  const solo = createWorld(15, 0, 'triangle')
  solo.objects = solo.objects.filter(obj => obj.kind !== 'sentinel')
  trace(solo, 'RU')
  solo.objects.push({ kind: 'sleeper', x: 5, y: 1 })
  ticks(solo, CLICK * 2)
  assert.equal(solo.damage, 1)
  assert.deepEqual([solo.x, solo.y], [6, 1])
})

test('inspection isolates the portal shot and late starts catch the last traveller', () => {
  const original = createWorld(15)
  const demo = inspectEnemy(original, 0)
  for (let i = 0; i < 35; i++) stepInspection(demo)
  assert.equal(demo.world.shots[0].x, 2)
  stepInspection(demo)
  assert.equal(demo.world.shots[0].x, 6)
  assert.deepEqual(original, createWorld(15))
  for (const wait of [12, 35, 109, 120, 142, 217]) {
    const w = createWorld(15)
    ticks(w, wait)
    trace(w, 'RRRRRR')
    if (wait === 12 || wait === 120) assert.equal(w.event, 'struck')
    else assert.ok(w.done && !w.warrior)
  }
})

test('Dash skips intermediate checkpoints and a follower cannot activate them', () => {
  const w = createWorld(10)
  w.objects = []
  w.route = [{ x: 2, y: 4 }]
  ability(w)
  ticks(w, CLICK)
  assert.equal(w.x, 4)
  assert.equal(w.followers[0].x, 4)
  w.followers[0].x = 2
  step(w)
  assert.equal(w.next, 0)
})

test('The Way Back has one moving portal, with a safe crossing for both travellers', () => {
  const w = createWorld(6)
  const portals = w.objects.filter(o => o.kind === 'portal')
  assert.equal(portals.length, 2)
  const portal = portals.find(o => o.sweep)
  const landing = portals.find(o => !o.sweep)
  assert.equal(portal.a, landing.a)
  assert.deepEqual([landing.x, landing.y], [9, 1])
  assert.equal(w.objects.filter(o => o.kind === 'wind').length, 2)
  trace(w, '....LLLULLDLL')
  assert.deepEqual([w.x, w.y, w.followers[0].x], [3, 3, 4])
  assert.ok(portal.y > portal.homeY)
  trace(w, '.')
  assert.deepEqual([w.x, w.y], [3, 4])
  trace(w, 'U')
  assert.deepEqual([w.x, w.y], [3, 4])
  trace(w, 'LLLUUU')
  assert.ok(w.done)
})

test('catching the hero or the trailing child only costs time on The Way Back', () => {
  for (const [wait, caught] of [[60, 'child'], [72, 'hero']]) {
    const w = createWorld(6)
    const portal = w.objects.find(o => o.kind === 'portal' && o.sweep)
    ticks(w, wait)
    trace(w, 'LLLULL')
    ticks(w, Math.min(CLICK, 153 - w.tick), down)
    ticks(w, 153 - w.tick, left)
    const child = w.followers[0]
    const distance = actor => Math.hypot(actor.x - portal.x, actor.y - portal.y)
    assert.ok(distance(caught === 'hero' ? w : child) < .7)
    assert.ok(distance(caught === 'hero' ? child : w) > .7)
    const before = portal.y
    step(w, left)
    assert.deepEqual([w.x, w.y, child.x, child.y], [9, 1, 9, 1])
    assert.equal(w.move, null)
    assert.equal(w.effects.at(-1).kind, 'warp')
    assert.ok(!w.damage && !w.event && !needsRetry(w))
    assert.ok(portal.y < before)
    trace(w, 'LRU')
    assert.deepEqual([w.x, w.y], [9, 1])
    trace(w, 'D')
    assert.deepEqual([w.x, w.y], [9, 2])
    trace(w, 'U')
    assert.deepEqual([w.x, w.y], [9, 2])
    trace(w, '.')
    assert.deepEqual([w.x, w.y], [9, 3])
    trace(w, 'LLULLDLL.LLLUUU')
    assert.ok(w.done)
  }
})

test('a projectile keeps the velocity from an arrow after leaving its tile', () => {
  const w = createWorld(14, 0, 'triangle')
  const shot = { x: 3, y: 4, vx: -0.05, vy: 0, age: 0, kind: 'shot' }
  w.shots.push(shot)
  ticks(w, CLICK)
  assert.equal(Math.round(shot.x), 2)
  assert.deepEqual([shot.vx, shot.vy], [-0.05, 0.023])
  const y = shot.y
  ticks(w, CLICK)
  assert.ok(w.shots.includes(shot))
  assert.ok(Math.abs(shot.y - y - CLICK * 0.023) < 1e-9)
})

test('Watermill adds the arrow to perpendicular input and keeps the hero facing left', () => {
  const w = createWorld(14, 0, 'triangle')
  trace(w, 'RRR')
  ticks(w, CLICK / 2, left)
  assert.deepEqual([w.x, w.y], [2.5, 4.5])
  ticks(w, CLICK / 2, left)
  assert.deepEqual([w.x, w.y, w.facing], [2, 5, left])
})

test('Watermill arrows carry the hero forward and block reverse entry', () => {
  const w = createWorld(14, 0, 'triangle')
  trace(w, 'RRR')
  for (const y of [5, 6, 7]) {
    ticks(w, CLICK / 2, down)
    assert.deepEqual([w.x, w.y, w.move], [3, y, null])
  }
  ticks(w, CLICK, down)
  assert.deepEqual([w.x, w.y], [3, 7])
  step(w, right)
  assert.equal(w.move.duration, CLICK)
  ticks(w, CLICK - 1)
  assert.deepEqual([w.x, w.y], [4, 7])
})

test('walking into pits and stationary enemies hurts and returns to the last safe tile', () => {
  for (const kind of ['hole', 'sentinel', 'spinner', 'beam']) {
    const w = createWorld(11, 0, 'triangle')
    w.objects = [{ kind, x: 1, y: 4, a: 0, b: -1, id: 0 }]
    trace(w, 'RR')
    assert.deepEqual([w.x, w.y, w.damage, w.move], [0, 4, 1, null])
    ability(w)
    ticks(w, CLICK)
    assert.deepEqual([w.x, w.y, w.damage], [3, 4, 1])
  }
})

test('the warrior protects the hero from a pit and early rivers are harmless barriers', () => {
  const w = createWorld(11)
  trace(w, 'RRR')
  assert.deepEqual([w.x, w.y, w.damage, w.event], [2, 4, 0, 'intercept'])
  const stream = createWorld(5)
  trace(stream, 'RRRR')
  assert.deepEqual([stream.x, stream.y, stream.damage], [2, 5, 0])
})

test('the first Quarry lock keeps its early and late limits', () => {
  for (const wait of [0, 35, 36, 37, 58, 59]) {
    const w = createWorld(stageNumber('quarry'))
    ticks(w, wait)
    trace(w, 'U...LDLLLL')
    assert.equal(w.x === 7 && !w.damage, wait < 59)
  }
})

test('a final wound or a transformation prevents a simultaneous stage clear', () => {
  for (const damage of [1, 4, 8]) {
    const w = createWorld(10, damage, 'triangle')
    Object.assign(w, w.exit)
    w.triangleHits = damage >= 5 ? 3 : 0
    w.shots = [{ x: w.x, y: w.y, vx: 0, vy: .01, age: 0 }]
    step(w)
    assert.equal(needsRetry(w), damage >= 5)
    assert.equal(w.done, false)
    assert.equal(w.event, damage === 1 ? 'square' : damage === 4 ? 'triangle' : undefined)
  }
})

test('the Heart hunter can be drawn into the pit below the socket', () => {
  const w = createWorld(stageNumber('heart'))
  const hunter = w.objects.find(o => o.kind === 'hunter')
  const pit = w.objects.find(o => o.kind === 'hole')
  trace(w, 'DR.....')
  assert.equal(w.damage, 0)
  assert.equal(w.next, 0)
  assert.ok(w.objects.includes(pit))
  assert.ok(!w.objects.includes(hunter))
  assert.deepEqual([Math.round(hunter.x), Math.round(hunter.y)], [pit.x, pit.y])
})

test('the Heart requires the socket and every control even if a threat has gone', () => {
  const w = createWorld(stageNumber('heart'), 5, 'triangle')
  w.objects = w.objects.filter(obj => obj.kind !== 'spinner')
  Object.assign(w, w.exit)
  step(w)
  assert.equal(w.next, 0)
  assert.ok(!w.done)
  for (const [i, point] of w.route.entries()) {
    Object.assign(w, { x: point.x, y: point.y })
    step(w)
    assert.equal(w.next, i + 1)
    assert.equal(w.objects.some(obj => obj.kind === 'waves'), i < 1)
    assert.equal(w.objects.some(obj => obj.kind === 'beam'), i < 2)
    assert.equal(w.objects.some(obj => obj.kind === 'hunter'), i < 3)
    assert.ok(!w.done)
  }
  assert.ok(w.drilling)
  assert.ok(w.shots.length)
  ticks(w, 36 * CLICK)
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
  trace(square, '...DR!RRRRUUD')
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
    for (const input of paths[w.id]) {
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

test('the child giggles once on the first adjacent step, including diagonals, before rescue', () => {
  for (const [x, y, approach, retreat, rescue] of [
    [3, 2, 'R', 'L', 'UR'],
    [5, 3, 'U', 'D', 'U'],
  ]) {
    const w = createWorld(5)
    Object.assign(w, { x, y })
    assert.equal(w.childGiggleTick, undefined)
    trace(w, approach)
    const first = w.tick
    assert.equal(w.childGiggleTick, first)
    assert.equal(w.followers.length, 0)
    trace(w, retreat + approach)
    assert.equal(w.childGiggleTick, first)
    trace(w, rescue)
    assert.equal(w.followers[0].role, 'child')
    assert.equal(w.childGiggleTick, first)
  }
})

test('the child follows through the orchard and village, then the warrior takes over', () => {
  const stream = createWorld(5)
  trace(stream, 'UUURRRRUR')
  assert.equal(stream.followers[0].role, 'child')
  assert.equal(stream.next, 1)
  trace(stream, 'D')
  assert.deepEqual(stream.followers[0], { x: 5, y: 1, role: 'child' })
  const w = createWorld(6)
  trace(w, '....LLLULLDLL.L')
  assert.deepEqual(w.followers[0], { x: 3, y: 4, role: 'child' })
  assert.equal(createWorld(7).followers[0].role, 'child')
  assert.equal(createWorld(9).followers[0].role, 'mentor')
  assert.equal(createWorld(14, 1, 'triangle').followers.length, 0)
})

test('each main stage has one stable id and exactly two endpoints per portal link', () => {
  assert.equal(new Set(stageIds).size, 27)
  const removed = new Set(['pulse', 'plant', 'crumble', 'shepherd', 'curtain', 'bomb', 'bounce', 'returning'])
  for (const [i,id] of stageIds.entries()) {
    const w = createWorld(i + 1)
    assert.equal(w.id, id)
    assert.equal(w.act, i < 7 ? 1 : i < 18 ? 2 : 3)
    for (const obj of w.objects) {
      assert.ok(!removed.has(obj.kind))
      if (obj.kind === 'portal') {
        assert.equal(w.objects.filter(o => o.kind === 'portal' && o.a === obj.a).length, 2)
      }
    }
  }
})
