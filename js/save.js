import { stageIds, firstSoloStage, finalStage, stageOnRoute } from './levels.js'
import { TRIANGLE_DAMAGE, endingFor } from './forms.js'

// Keep Live Preview's Act III playthrough separate from the main journey.
const saveName = globalThis.location?.pathname?.endsWith('/stage-20.html')
  ? 'shape-of-home-v2-stage-20'
  : 'shape-of-home-v2'

export function restoreWins(wins = { circle: 0, square: 0, squareTriangle: 0, triangle: 0, ruins: 0 }) {
  const { circle, square, squareTriangle, triangle, ruins } = wins
  const totals = { circle, square, squareTriangle, triangle, ruins }
  if (!Object.values(totals).every((n) => Number.isSafeInteger(n) && n >= 0))
    throw Error('Invalid finish totals')
  return totals
}

export function checkpoint(stage = 1, damage = 0, seen = 0, previous = {}) {
  return {
    id: stageIds[stage - 1], stage, damage, seen,
    warrior: previous.warrior ?? (stage >= firstSoloStage ? 'square' : null),
    learned: previous.learned ?? [],
    pending: previous.pending ?? null,
    lessonSeen: previous.lessonSeen ?? null,
  }
}

// Resume a retired crossing at the next surviving stage, including its introduction.
const successors = new Map([
  ['overlook', 'floodgates'], ['fields', 'quarry'], ['freight', 'tower'], ['settlement', 'heart'],
])
const savedStageId = id => successors.get(id) ?? id

export function restoreCheckpoint(record) {
  const { id, stage, damage, seen } = record
  if (!Number.isSafeInteger(damage) || damage < 0 || damage > Number.MAX_SAFE_INTEGER - 10000)
    throw Error('Invalid damage')
  const { warrior, learned, pending } = record
  if (![null, 'square', 'triangle'].includes(warrior) ||
      !Array.isArray(learned) || !learned.every((room) => ['F1', 'F2', 'S1'].includes(room)) ||
      ![null, 'F1', 'F2', 'S1'].includes(pending) ||
      (record.lessonSeen != null && record.lessonSeen !== pending) ||
      (pending === 'S1' && damage < TRIANGLE_DAMAGE) ||
      (pending?.startsWith('F') && (damage < 2 || damage >= TRIANGLE_DAMAGE)))
    throw Error('Invalid journey')
  const index = stageOnRoute({ id: savedStageId(id), warrior })
  return checkpoint(index, damage, seen === stage && stageIds[index - 1] === id ? index : 0, record)
}

function validate(data) {
  if (data.record !== null) data.record = restoreCheckpoint(data.record)
  data.wins = restoreWins(data.wins)
  data.skipCutscenes = data.wins.circle > 0 && data.skipCutscenes === true
  if (typeof data.muted !== 'boolean' || typeof data.musicMuted !== 'boolean') {
    throw Error('Invalid player profile')
  }
  return data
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
  const profile = JSON.parse(new TextDecoder().decode(data))
  // A removed stage should not prevent new journeys from saving.
  if (profile.record && !stageIds.includes(savedStageId(profile.record.id))) profile.record = null
  return validate(profile)
}

export async function openProfile() {
  const db = await openDatabase()
  db.onversionchange = () => db.close()

  // Serialize read-modify-write across tabs and keep preferences independent
  // of checkpoint writes. A completed journey is consumed with its win.
  function update(change) {
    return navigator.locks.request(saveName, async () => {
      const current = await snapshot(db)
      const mirror = localStorage.getItem(saveName)
      let { key, sealed } = current ?? {}
      let data
      // Only replace unreadable data. Storage access and write errors propagate.
      if (current !== undefined || mirror !== null) {
        try {
          if (!key) throw Error('Save key unavailable')
          data = await unseal(key, sealed)
        } catch (error) {
          console.warn('Resetting unreadable save.', error)
        }
      }
      if (!data) {
        key = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt'])
        data = { record: null, muted: false, musicMuted: false, wins: restoreWins() }
        sealed = null
      }
      if (change?.finish) {
        if (data.record?.stage === finalStage && endingFor(data.record) === change.finish) {
          data.wins[change.finish]++
          data.record = null
        }
      } else if (change) {
        Object.assign(data, change)
      }
      if (!sealed || change) {
        sealed = await seal(key, data)
        await snapshot(db, { key, sealed })
      }
      if (mirror !== sealed) localStorage.setItem(saveName, sealed)
      return data
    })
  }
  return { data: await update(), update }
}
