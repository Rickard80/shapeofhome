import assert from 'node:assert/strict'
import { webcrypto } from 'node:crypto'
import test from 'node:test'
import { createWorld, finalStage, stageChoices } from '../js/levels.js'
import { checkpoint, openProfile, restoreCheckpoint, restoreWins } from '../js/save.js'

test('every local stage choice restores on its own route with a fresh circle', () => {
  assert.equal(new Set(stageChoices.map(choice => choice.stage)).size, finalStage)
  for (const { stage, name, warrior } of stageChoices) {
    const record = checkpoint(stage, 0, 0, { warrior })
    assert.deepEqual(restoreCheckpoint(record), record)
    const world = createWorld(stage, record.damage, record.warrior)
    assert.equal(world.name, name)
    if (world.act === 3) assert.equal(world.warrior, 'square')
    if (world.act === 2) {
      assert.equal(world.followers.length, world.id === 'mill' ? 0 : 1)
    }
  }
})

// Use real encryption with in-memory browser storage for this test file.
globalThis.crypto ??= webcrypto
globalThis.navigator ??= {}
navigator.locks = { request: (_, run) => run() }

function storage(t) {
  const saved = { mirror: null, warnings: [] }
  const warn = console.warn
  console.warn = (...args) => saved.warnings.push(args)
  t.after(() => { console.warn = warn })
  globalThis.localStorage = {
    getItem: () => saved.mirror,
    setItem: (_, value) => { saved.mirror = value },
  }
  const db = {
    transaction() {
      const tx = {
        objectStore: () => ({
          get: () => ({ result: saved.current }),
          put(value) { saved.current = value; return {} },
        }),
      }
      queueMicrotask(() => tx.oncomplete())
      return tx
    },
  }
  globalThis.indexedDB = {
    open() {
      const request = { result: db }
      queueMicrotask(() => request.onsuccess())
      return request
    },
  }
  return saved
}

async function checkReset(saved) {
  const old = saved.current
  const profile = await openProfile()
  assert.equal(saved.warnings.length, 1)
  assert.ok(saved.warnings[0][1] instanceof Error)
  assert.deepEqual(profile.data, {
    record: null, muted: false, musicMuted: false, wins: restoreWins(), skipCutscenes: false,
  })
  assert.notEqual(saved.current.key, old?.key)
  assert.notEqual(saved.current.sealed, old?.sealed)
  assert.equal(saved.mirror, saved.current.sealed)
  const reopened = await openProfile()
  assert.deepEqual(reopened.data, profile.data)
  await reopened.update({ record: checkpoint(3), muted: true })
  const { data } = await openProfile()
  assert.deepEqual(data.record, checkpoint(3))
  assert.equal(data.muted, true)
  assert.equal(saved.warnings.length, 1)
}

async function writeOldProfile(saved, old) {
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const bytes = new TextEncoder().encode(JSON.stringify(old))
  const encrypted = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, saved.current.key, bytes)
  saved.mirror = saved.current.sealed = btoa(String.fromCharCode(...iv, ...new Uint8Array(encrypted)))
}

test('a pending lesson can only resume in its matching form', () => {
  for (const pending of ['F1', 'F2', 'S1']) {
    for (const damage of [1, 2, 4, 5]) {
      const record = checkpoint(10, damage, 10, { pending })
      const matches = pending === 'S1' ? damage === 5 : damage === 2 || damage === 4
      if (matches) assert.deepEqual(restoreCheckpoint(record), record)
      else assert.throws(() => restoreCheckpoint(record), /Invalid journey/)
    }
  }
})

test('old City Gates saves remember a protected warrior after the move to Act III', () => {
  const old = { ...checkpoint(19, 0, 19), id: 'gates', warrior: null }
  const restored = restoreCheckpoint(old)
  assert.equal(restored.stage, 20)
  assert.equal(restored.seen, 20)
  assert.equal(restored.warrior, 'square')
})

test('old saves keep their progress through the Act III reorder', async t => {
  const saved = storage(t)
  const { data } = await openProfile()
  const state = { warrior: 'triangle', learned: ['F1', 'F2'] }
  for (const [id, stage, target, seen] of [
    ['overlook', 20, 19, 0],
    ['floodgates', 21, 19, 19],
    ['floodgates', 20, 19, 19],
    ['gates', 19, 20, 20],
    ['survey', 22, 21, 21],
    ['fields', 22, 22, 0],
    ['quarry', 23, 22, 22],
    ['yard', 24, 23, 23],
    ['freight', 25, 24, 0],
    ['tower', 26, 24, 24],
    ['settlement', 27, 25, 0],
    ['heart', 28, 25, 25],
    ['passage', 29, 26, 26],
    ['home', 30, 27, 27],
    ['home', 31, 27, 27],
  ]) {
    const record = { ...checkpoint(stage, 3, stage, state), id }
    await writeOldProfile(saved, { ...data, record })
    assert.deepEqual((await openProfile()).data.record, checkpoint(target, 3, seen, state))
  }
  assert.deepEqual(saved.warnings, [])
})

test('a three-ending save from an earlier build resets once and logs the validation error', async t => {
  const saved = storage(t)
  await openProfile()
  await writeOldProfile(saved, { record: null, muted: true, musicMuted: true, wins: { circle: 1, square: 0, triangle: 0 } })
  await checkReset(saved)
  assert.equal(saved.warnings[0][1].message, 'Invalid finish totals')
})

test('failed decryption replaces both copies and the key', async t => {
  const saved = storage(t)
  await openProfile()
  const bytes = Buffer.from(saved.current.sealed, 'base64')
  bytes[12] ^= 1
  saved.mirror = saved.current.sealed = bytes.toString('base64')
  await checkReset(saved)
})

test('local storage without the IndexedDB key resets automatically', async t => {
  const saved = storage(t)
  saved.mirror = 'orphan'
  await checkReset(saved)
  assert.equal(saved.warnings[0][1].message, 'Save key unavailable')
})

test('a valid IndexedDB save repairs the local copy without a reset', async t => {
  const saved = storage(t)
  const profile = await openProfile()
  await profile.update({ record: checkpoint(2) })
  const original = saved.current
  saved.mirror = 'stale'
  assert.deepEqual((await openProfile()).data.record, checkpoint(2))
  assert.equal(saved.current, original)
  assert.equal(saved.mirror, original.sealed)
  assert.deepEqual(saved.warnings, [])
})

test('storage access errors and invalid updates leave the save intact', async t => {
  const saved = storage(t)
  const profile = await openProfile()
  const original = saved.current
  await assert.rejects(profile.update({ muted: 42 }), /Invalid player profile/)
  localStorage.getItem = () => { throw Error('Access denied') }
  await assert.rejects(openProfile(), /Access denied/)
  assert.equal(saved.current, original)
  assert.equal(saved.mirror, original.sealed)
  assert.deepEqual(saved.warnings, [])
})
