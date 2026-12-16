import assert from 'node:assert/strict'
import test from 'node:test'
import { createWorld } from '../js/levels.js'
import { scenes } from '../js/scenes.js'
import { checkpoint, restoreCheckpoint, restoreWins } from '../js/save.js'
import { endingFor } from '../js/forms.js'
import { endingTiles } from '../js/art.js'

const panels = (w, after) => scenes(w, after).map(line => line.split(' ')[0])

test('the second departure follows a complete playable reunion', () => {
  assert.deepEqual(panels(createWorld(3)), ['missing'])
  assert.deepEqual(scenes(createWorld(4)), ['roll', 'vanish hero.surprise'])
  assert.deepEqual(panels(createWorld(8), true), ['reunion', 'offeringkey', 'recognition', 'drain', 'match', 'upstream'])
  assert.deepEqual(panels(createWorld(9)), ['together'])
  assert.deepEqual(panels(createWorld(10)), ['lane', 'wound', 'corners'])
})

test('the flashback survives an early departure and there is only one goodbye', () => {
  for (const fate of [null, 'triangle']) {
    const memory = scenes(createWorld(16, 0, fate))
    assert.ok(memory.includes('morning young.sleep'))
    assert.equal(memory.at(-1).includes('mentor'), !fate)
    assert.deepEqual(panels(createWorld(19, 0, fate), true), fate ? [] : ['farewell', 'leave'])
    assert.equal(createWorld(20, 0, fate).followers.length, 0)
  }
})

test('the drill destroys the city before the river returns, then the warrior’s fate shapes the welcome', () => {
  assert.deepEqual(panels(createWorld(26), true), ['driven', 'collapse', 'blackout', 'refill', 'darkcity'])
  for (const fate of ['square', 'triangle']) {
    assert.equal(panels(createWorld(28, 1, fate), true).at(-1), 'rest')
    assert.equal(panels(createWorld(28, 4, fate), true).at(-1), 'sunset')
  }
  assert.equal(panels(createWorld(28, 5, 'square'), true).at(-1), 'alone')
  assert.deepEqual(scenes(createWorld(28, 5, 'triangle'), true).slice(-3), [
    'company hero.sad mentor.wave', 'outward hero mentor', 'haven hero mentor',
  ])
})

test('the five title tiles count the two warrior forms separately after the traveller changes', () => {
  const wins = restoreWins()
  for (const warrior of ['square', 'triangle']) {
    for (const damage of [1, 2, 5]) {
      const world = createWorld(28, damage, warrior)
      const key = endingFor(world)
      assert.equal(endingFor(checkpoint(28, damage, 28, world)), key)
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

test('earlier three-form saves retain their totals without revealing the new endings', () => {
  const old = { circle: 1, square: 3, triangle: 2 }
  assert.deepEqual(restoreWins(old), { ...old, squareTriangle: 0, ruins: 0 })
  assert.throws(() => restoreWins({ ...old, ruins: -1 }))
  assert.throws(() => restoreWins({ ...old, squareTriangle: 1.5 }))
})

test('stable identifiers survive reordering, and a pending lesson keeps the warrior outcome', () => {
  const record = checkpoint(23, 5, 23, { warrior: 'triangle', learned: ['F1', 'F2'], pending: 'S1' })
  assert.deepEqual(restoreCheckpoint({ ...record, stage: 9, seen: 9 }), record)
  assert.throws(() => restoreCheckpoint({ ...record, id: 'unknown' }))
  assert.throws(() => restoreCheckpoint({ ...record, pending: 'F2' }))
  assert.equal(restoreCheckpoint({ stage: 20, damage: 4, damageVersion: 2 }).id, 'home')
  assert.equal(restoreCheckpoint({ stage: 20, damage: 4, damageVersion: 2 }).damage, 5)
  assert.equal(restoreCheckpoint({ stage: 4, damage: 2, damageVersion: 3 }).id, 'outpost')
})
