import assert from 'node:assert/strict'
import test from 'node:test'
import { createWorld } from '../js/levels.js'
import { scenes } from '../js/scenes.js'
import { checkpoint, restoreCheckpoint } from '../js/save.js'

const panels = (w, after) => scenes(w, after).map(line => line.split(' ')[0])

test('the second departure follows a complete playable reunion', () => {
  assert.deepEqual(panels(createWorld(4)), ['roll', 'vanish', 'emerge'])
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

test('the drill destroys the city before the river returns, then three distinct welcomes', () => {
  assert.deepEqual(panels(createWorld(26), true), ['driven', 'collapse', 'blackout', 'refill', 'darkcity'])
  for (const fate of ['square', 'triangle']) {
    for (const [damage, last] of [[1, 'rest'], [4, 'sunset'], [5, 'alone']]) {
      assert.equal(panels(createWorld(28, damage, fate), true).at(-1), last)
    }
  }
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
