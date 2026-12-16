import { stageIds, finalStage } from './levels.js'
import { TRIANGLE_DAMAGE, endingFor } from './forms.js'

const saveName = 'shape-of-home-v2'
const legacyKeys = ['shape-of-home-v1', 'home-quiet', 'home-music-quiet']

// Earlier totals only recorded the traveller. Preserve those counts on the
// original three endings without unlocking either triangular-warrior variant.
export function restoreWins(wins = { circle: 0, square: 0, triangle: 0 }) {
  const { circle, square, squareTriangle = 0, triangle, ruins = 0 } = wins
  const totals = { circle, square, squareTriangle, triangle, ruins }
  if (!Object.values(totals).every((n) => Number.isSafeInteger(n) && n >= 0))
    throw Error('Invalid finish totals')
  return totals
}

const oldStages = [
  'village', 'orchard', 'stream', 'garden', 'stones', 'shrine', 'forest', 'mill', 'hilltop',
  'survey', 'fields', 'quarry', 'tower', 'yard', 'aqueduct', 'settlement', 'railway', 'heart', 'passage', 'home',
]

export function checkpoint(stage = 1, damage = 0, seen = 0, previous = {}) {
  return {
    id: stageIds[stage - 1], stage, damage, seen, damageVersion: 3,
    warrior: previous.warrior ?? null,
    learned: previous.learned ?? [],
    pending: previous.pending ?? null,
    lessonSeen: previous.lessonSeen ?? null,
  }
}

export function restoreCheckpoint(record) {
  let { id, stage, damage, seen, damageVersion = 1 } = record
  if (!Number.isSafeInteger(damage) || damage < 0 || damage > Number.MAX_SAFE_INTEGER - 10000)
    throw Error('Invalid damage')
  if (id === undefined) {
    if (!Number.isInteger(stage) || !oldStages[stage - 1]) throw Error('Invalid legacy stage')
    const threshold = damageVersion === 2 ? 4 : 3
    if (damageVersion < 3 && damage >= threshold) damage += TRIANGLE_DAMAGE - threshold
    // A changed traveller cannot do the mandatory Dash. Rejoin at the Outpost.
    id = oldStages[stage - 1]
    if (damage >= 2 && stage <= 4) id = 'outpost'
    stage = stageIds.indexOf(id) + 1
    const warrior = stage >= stageIds.indexOf('survey') + 1 ? 'square' : null
    const pending = damage >= TRIANGLE_DAMAGE ? 'S1' : damage >= 2 ? 'F1' : null
    return checkpoint(stage, damage, 0, { warrior, pending })
  }
  const index = stageIds.indexOf(id) + 1
  const { warrior, learned, pending } = record
  if (!index || ![null, 'square', 'triangle'].includes(warrior) ||
      !Array.isArray(learned) || !learned.every((room) => ['F1', 'F2', 'S1'].includes(room)) ||
      ![null, 'F1', 'F2', 'S1'].includes(pending) ||
      (record.lessonSeen != null && record.lessonSeen !== pending) ||
      (pending === 'S1' && damage < TRIANGLE_DAMAGE) ||
      (pending?.startsWith('F') && (damage < 2 || damage >= TRIANGLE_DAMAGE)))
    throw Error('Invalid journey')
  return checkpoint(index, damage, seen === stage ? index : 0, record)
}

function validate(data) {
  if (data.record !== null) data.record = restoreCheckpoint(data.record)
  data.wins = restoreWins(data.wins)
  if (typeof data.muted !== 'boolean' || typeof data.musicMuted !== 'boolean') {
    throw Error('Invalid player profile')
  }
  return data
}

function legacyProfile() {
  const record = JSON.parse(localStorage.getItem(legacyKeys[0]))
  return validate({
    record: record === null ? null : { stage: record.stage, damage: record.damage, seen: record.seen },
    muted: localStorage.getItem(legacyKeys[1]) === 'true',
    musicMuted: localStorage.getItem(legacyKeys[2]) === 'true',
    wins: restoreWins(),
  })
}

function openDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(saveName, 1)
    request.onupgradeneeded = () => request.result.createObjectStore('profile')
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

// Commit the non-extractable key and the last sealed save together. The copy
// lets us restore localStorage after a failed write, an edit or a rollback.
function snapshot(db, value) {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction('profile', value ? 'readwrite' : 'readonly')
    const store = transaction.objectStore('profile')
    const request = value ? store.put(value, 'current') : store.get('current')
    transaction.oncomplete = () => resolve(request.result)
    transaction.onabort = () => reject(transaction.error)
  })
}

async function seal(key, profile) {
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const bytes = new TextEncoder().encode(JSON.stringify(validate(profile)))
  const encrypted = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, bytes)
  return btoa(String.fromCharCode(...iv, ...new Uint8Array(encrypted)))
}

async function unseal(key, sealed) {
  const bytes = Uint8Array.from(atob(sealed), (char) => char.charCodeAt(0))
  const data = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: bytes.slice(0, 12) }, key, bytes.slice(12))
  return validate(JSON.parse(new TextDecoder().decode(data)))
}

export async function openProfile() {
  const db = await openDatabase()
  db.onversionchange = () => db.close()

  // Serialize read-modify-write across tabs and keep sound changes independent
  // of checkpoint writes. A completed journey is consumed with its win.
  function update(change) {
    return navigator.locks.request(saveName, async () => {
      const current = await snapshot(db)
      if (!current && localStorage.getItem(saveName) !== null) throw Error('Save key unavailable')
      const key =
        current?.key ??
        (await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']))
      const data = current ? await unseal(key, current.sealed) : legacyProfile()
      if (change?.finish) {
        if (data.record?.stage === finalStage && endingFor(data.record) === change.finish) {
          data.wins[change.finish]++
          data.record = null
        }
      } else if (change) {
        Object.assign(data, change)
      }
      let sealed = current?.sealed
      if (!current || change) {
        sealed = await seal(key, data)
        await snapshot(db, { key, sealed })
      }
      if (localStorage.getItem(saveName) !== sealed) localStorage.setItem(saveName, sealed)
      if (!change) legacyKeys.forEach((key) => localStorage.removeItem(key))
      return data
    })
  }
  return { data: await update(), update }
}
