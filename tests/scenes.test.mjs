import assert from 'node:assert/strict'
import test from 'node:test'
import { createWorld, stageOnRoute } from '../js/levels.js'
import { scenes } from '../js/scenes.js'
import { checkpoint, restoreCheckpoint, restoreWins } from '../js/save.js'
import { endingFor } from '../js/forms.js'
import { endingTiles } from '../js/art.js'

const panels = (w, after) => scenes(w, after).map(line => line.split(' ')[0])

test('the second departure follows a complete playable reunion', () => {
  assert.deepEqual(panels(createWorld(3)), ['missing'])
  assert.deepEqual(scenes(createWorld(4)), ['roll', 'vanish hero.surprise'])
  assert.deepEqual(panels(createWorld(7), true), ['reunion', 'offeringkey', 'recognition', 'drill', 'drain', 'match', 'upstream'])
  assert.deepEqual(panels(createWorld(8)), ['together'])
})

test('the Outpost introduces the same young warrior seen at the memorial', () => {
  assert.deepEqual(scenes(createWorld(9)), ['lane young.wave', 'wound young.fear', 'corners young.surprise'])
  assert.ok(scenes(createWorld(15)).includes('warhit young.fear'))
})

test('the warrior’s form chooses one crossing between Aqueduct and Hilltop', () => {
  for (const [fate, crossing] of [[null, 15], ['triangle', 13]]) {
    const route = [12, 14, crossing, 16]
    for (const [i, stage] of route.entries()) {
      const w = createWorld(stage, 0, fate)
      if (i > 0) assert.equal(stageOnRoute(w, -1), route[i - 1])
      if (i + 1 < route.length) assert.equal(stageOnRoute(w, 1), route[i + 1])
    }
    const saved = checkpoint(crossing, 0, crossing, { warrior: fate })
    assert.deepEqual(restoreCheckpoint(saved), saved)
    const intro = scenes(createWorld(crossing, 0, fate))
    if (fate) assert.deepEqual(intro, ['wheel hero.surprise', 'current hero'])
    else {
      assert.ok(intro.includes('morning young.sleep'))
      assert.equal(intro.at(-1), 'memorial hero mentor.sad')
    }
    assert.deepEqual(panels(createWorld(18, 0, fate), true), fate ? [] : ['farewell', 'leave'])
    assert.equal(createWorld(19, 0, fate).followers.length, 0)
  }
})

test('older checkpoints off the current route open the correct introduction', () => {
  assert.deepEqual(restoreCheckpoint(checkpoint(13, 0, 13)), checkpoint(14))
  const solo = { warrior: 'triangle', learned: ['F1', 'F2'] }
  assert.deepEqual(restoreCheckpoint(checkpoint(15, 2, 15, solo)), checkpoint(13, 2, 0, solo))
})

test('Cartographer’s Tower teaches sniper targeting before play and reveals the map afterwards', () => {
  const tower = createWorld(23)
  assert.deepEqual(panels(tower), ['crosshairs'])
  assert.deepEqual(panels(tower, true), ['map', 'route', 'socket'])
})

test('the drill destroys the city before the river returns, then the warrior’s fate shapes the welcome', () => {
  assert.deepEqual(panels(createWorld(25), true), ['driven', 'collapse', 'blackout', 'refill', 'darkcity'])
  for (const fate of ['square', 'triangle']) {
    assert.equal(panels(createWorld(27, 1, fate), true).at(-1), 'rest')
    assert.equal(panels(createWorld(27, 4, fate), true).at(-1), 'sunset')
  }
  assert.equal(panels(createWorld(27, 5, 'square'), true).at(-1), 'alone')
  assert.deepEqual(scenes(createWorld(27, 5, 'triangle'), true).slice(-3), [
    'company hero.sad mentor.wave', 'outward hero mentor', 'haven hero mentor',
  ])
})

test('the five title tiles count the two warrior forms separately after the traveller changes', () => {
  const wins = restoreWins()
  for (const warrior of ['square', 'triangle']) {
    for (const damage of [1, 2, 5]) {
      const world = createWorld(27, damage, warrior)
      const key = endingFor(world)
      assert.equal(endingFor(checkpoint(27, damage, 27, world)), key)
      wins[key]++
    }
  }
  assert.deepEqual(wins, { circle: 2, square: 1, squareTriangle: 1, triangle: 1, ruins: 1 })
  assert.deepEqual(restoreWins(wins), wins)
})

test('a fresh title shows four grey hints and keeps the ruins secret until earned', () => {
  const wins = restoreWins()
  const hints = endingTiles(wins)
  assert.deepEqual([...hints.matchAll(/class="locked" data-ending="(\w+)"/g)].map(m => m[1]),
    ['circle', 'square', 'squareTriangle', 'triangle'])
  assert.equal(hints.match(/<svg /g).length, 4)
  assert.doesNotMatch(hints, /ruins|camp-flame|crowd|actor|<b>/)
  wins.circle++
  const first = endingTiles(wins, 'circle')
  assert.match(first, /class="reveal" data-ending="circle"/)
  assert.match(first, /class="crowd"/)
  assert.match(first, /<b>1<\/b>/)
  assert.doesNotMatch(endingTiles(wins), /reveal/)
  wins.circle++
  const repeat = endingTiles(wins, 'circle')
  assert.doesNotMatch(repeat, /reveal/)
  assert.match(repeat, /<b>2<\/b>/)
  wins.ruins++
  const secret = endingTiles(wins, 'ruins')
  assert.match(secret, /class="reveal" data-ending="ruins"/)
  assert.match(secret, /camp-flame/)
  assert.equal((secret.match(/class="reveal"/g) ?? []).length, 1)
})

test('ending totals must be nonnegative integers', () => {
  const wins = restoreWins()
  assert.throws(() => restoreWins({ ...wins, ruins: -1 }))
  assert.throws(() => restoreWins({ ...wins, squareTriangle: 1.5 }))
})

test('stable identifiers survive reordering, and a pending lesson keeps the warrior outcome', () => {
  const record = checkpoint(22, 5, 22, { warrior: 'triangle', learned: ['F1', 'F2'], pending: 'S1' })
  assert.deepEqual(restoreCheckpoint({ ...record, stage: 9, seen: 9 }), record)
  assert.throws(() => restoreCheckpoint({ ...record, id: 'unknown' }))
  assert.throws(() => restoreCheckpoint({ ...record, pending: 'F2' }))
})

test('Rabbit Hole leads directly to the Stream introduction', () => {
  const stream = createWorld(5)
  assert.equal(stream.id, 'stream')
  assert.deepEqual(panels(stream), ['trinket'])
})
