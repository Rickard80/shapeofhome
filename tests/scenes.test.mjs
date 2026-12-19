import assert from 'node:assert/strict'
import test from 'node:test'
import { createWorld, finalStage, stageOnRoute } from '../js/levels.js'
import { scenes } from '../js/scenes.js'
import { checkpoint, restoreCheckpoint, restoreWins } from '../js/save.js'
import { endingFor } from '../js/forms.js'
import { endingCards, endingTiles } from '../js/art.js'

const panels = (w, after) => scenes(w, after).map(line => line.split(' ')[0])

test('the second departure follows a complete playable reunion', () => {
  assert.deepEqual(scenes(createWorld(3)), ['missing hero.sad parent.sad', 'stroll hero'])
  assert.deepEqual(scenes(createWorld(4)), ['roll', 'vanish hero.surprise'])
  assert.deepEqual(panels(createWorld(7), true), ['reunion', 'offeringkey', 'recognition', 'drill', 'drain', 'match', 'upstream'])
  assert.deepEqual(panels(createWorld(9)), ['together'])
})

test('the Outpost introduces the same young warrior seen at the memorial', () => {
  assert.deepEqual(scenes(createWorld(10)), ['lane young.wave', 'wound young.fear', 'corners young.surprise'])
  assert.ok(scenes(createWorld(16)).includes('warhit young.fear'))
})

test('the warrior’s form chooses one crossing between Aqueduct and Hilltop', () => {
  for (const [fate, crossing] of [[null, 16], ['triangle', 14]]) {
    const route = [13, 15, crossing, 17]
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
    assert.deepEqual(scenes(createWorld(18, 0, fate), true), fate ? [] : ['leave hero.wave mentor.wave'])
    assert.equal(createWorld(19, 0, fate).followers.length, 0)
    assert.equal(createWorld(20, 0, fate).followers.length, 0)
  }
})

test('older checkpoints off the current route open the correct introduction', () => {
  assert.deepEqual(restoreCheckpoint(checkpoint(14, 0, 14)), checkpoint(15))
  const solo = { warrior: 'triangle', learned: ['F1', 'F2'] }
  assert.deepEqual(restoreCheckpoint(checkpoint(16, 2, 16, solo)), checkpoint(14, 2, 0, solo))
})

test('the solo act builds the traveller’s plan from the loss of the second river on either route', () => {
  const stages = [
    'floodgates', 'gates', 'survey', 'fields', 'quarry', 'yard',
    'freight', 'tower', 'settlement', 'heart', 'passage', 'home',
  ]
  for (const warrior of ['square', 'triangle']) {
    let w = createWorld(18, 0, warrior)
    for (const id of stages) {
      w = createWorld(stageOnRoute(w, 1), w.damage, warrior)
      assert.equal(w.id, id)
      assert.equal(w.followers.length, 0)
      const saved = checkpoint(w.stage, w.damage, w.stage, w)
      assert.deepEqual(restoreCheckpoint(saved), saved)
    }
    assert.equal(w.stage, finalStage)
  }
  const start = createWorld(19)
  assert.equal(start.id, 'floodgates')
  assert.deepEqual(scenes(start), ['headwaters hero', 'reseal hero.sad'])
  assert.deepEqual(scenes(start, true), [])
  assert.deepEqual(scenes(createWorld(20)), ['sweep hero'])
  assert.deepEqual(scenes(createWorld(20), true), [])
  assert.deepEqual(panels(createWorld(stageOnRoute({ id: 'quarry' })), true), ['memory', 'fitkey'])
  assert.deepEqual(panels(createWorld(stageOnRoute({ id: 'yard' })), true), ['unveiled'])
  assert.deepEqual(panels(createWorld(stageOnRoute({ id: 'passage' })), true), ['freerivers', 'valley'])
})

test('Cartographer’s Tower teaches sniper targeting before play and reveals the map afterwards', () => {
  const tower = createWorld(stageOnRoute({ id: 'tower' }))
  assert.deepEqual(panels(tower), ['crosshairs'])
  assert.deepEqual(panels(tower, true), ['map', 'route', 'release'])
})

test('the drill destroys the city before the river returns, then the warrior’s fate shapes the welcome', () => {
  assert.deepEqual(panels(createWorld(stageOnRoute({ id: 'heart' })), true), ['driven', 'collapse', 'blackout', 'refill', 'darkcity'])
  for (const fate of ['square', 'triangle']) {
    for (const damage of [0, 1]) {
      const circle = scenes(createWorld(finalStage, damage, fate), true)
      assert.deepEqual(circle, [
        'reunion hero.wave child.wave parent', 'offering child.wave hero',
        'celebration elder.giggling baker.wave parent.giggling child.giggling hero.wave mentor.giggling gardener.giggling neighbour.wave',
      ])
    }
  }
  assert.deepEqual(panels(createWorld(finalStage, 4, 'square'), true), ['greeting', 'scars', 'tea', 'sunset'])
  assert.equal(panels(createWorld(finalStage, 5, 'square'), true).at(-1), 'alone')
  assert.deepEqual(scenes(createWorld(finalStage, 5, 'triangle'), true).slice(-3), [
    'company hero.sad mentor.wave', 'outward hero mentor', 'haven hero mentor',
  ])
})

test('the square traveller stays in the village while the triangular warrior climbs alone', () => {
  const farewell = [
    'greeting mentor.wave hero.wave child.wave', 'parting hero.wave mentor.wave',
    'ascent hero.wave mentor.sad', 'overlook mentor.sad',
  ]
  for (const damage of [2, 3, 4]) {
    const world = createWorld(finalStage, damage, 'triangle')
    assert.equal(endingFor(world), 'squareTriangle')
    assert.deepEqual(scenes(world, true), farewell)
  }
  const { damage, warrior } = endingCards.squareTriangle
  assert.deepEqual(scenes(createWorld(finalStage, damage, warrior), true), farewell)
})

test('the five title tiles count the two warrior forms separately after the traveller changes', () => {
  const wins = restoreWins()
  for (const warrior of ['square', 'triangle']) {
    for (const damage of [1, 2, 5]) {
      const world = createWorld(finalStage, damage, warrior)
      const key = endingFor(world)
      assert.equal(endingFor(checkpoint(finalStage, damage, finalStage, world)), key)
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
  assert.equal(hints.match(/<button [^>]* disabled/g).length, 4)
  assert.doesNotMatch(hints, /ruins|camp-flame|crowd|actor|<b>/)
  wins.circle++
  const first = endingTiles(wins, 'circle')
  assert.match(first, /<button class="reveal" data-ending="circle" aria-label="Replay ending/)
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

test('localhost enables every ending preview without awarding any finishes', () => {
  const wins = restoreWins()
  const previews = endingTiles(wins, undefined, true)
  assert.equal(previews.match(/<button /g).length, 5)
  assert.doesNotMatch(previews, /disabled|<b>/)
  for (const id of Object.keys(wins)) {
    assert.ok(previews.includes(`data-ending="${id}"`))
    assert.equal(endingFor(endingCards[id]), id)
  }
  assert.deepEqual(wins, restoreWins())
})

test('ending totals must be nonnegative integers', () => {
  const wins = restoreWins()
  assert.throws(() => restoreWins({ ...wins, ruins: -1 }))
  assert.throws(() => restoreWins({ ...wins, squareTriangle: 1.5 }))
})

test('stable identifiers survive reordering, and a pending lesson keeps the warrior outcome', () => {
  const record = checkpoint(23, 5, 23, { warrior: 'triangle', learned: ['F1', 'F2'], pending: 'S1' })
  assert.deepEqual(restoreCheckpoint({ ...record, stage: 9, seen: 9 }), record)
  assert.throws(() => restoreCheckpoint({ ...record, id: 'unknown' }))
  assert.throws(() => restoreCheckpoint({ ...record, pending: 'F2' }))
})

test('Rabbit Hole leads directly to the Stream introduction', () => {
  const stream = createWorld(5)
  assert.equal(stream.id, 'stream')
  assert.deepEqual(panels(stream), ['trinket'])
})
