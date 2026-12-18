import assert from 'node:assert/strict'
import { webcrypto } from 'node:crypto'
import test from 'node:test'
import { checkpoint, openProfile, restoreWins } from '../js/save.js'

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

test('a three-ending save from an earlier build resets once and logs the validation error', async t => {
  const saved = storage(t)
  await openProfile()
  const old = { record: null, muted: true, musicMuted: true, wins: { circle: 1, square: 0, triangle: 0 } }
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const bytes = new TextEncoder().encode(JSON.stringify(old))
  const encrypted = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, saved.current.key, bytes)
  saved.mirror = saved.current.sealed = btoa(String.fromCharCode(...iv, ...new Uint8Array(encrypted)))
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
