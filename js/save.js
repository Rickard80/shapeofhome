import { TRIANGLE_DAMAGE } from './forms.js'

const saveName = 'shape-of-home-v2'
const legacyKeys = ['shape-of-home-v1', 'home-quiet', 'home-music-quiet']
export const shapes = ['circle', 'square', 'triangle']

export function checkpoint(stage = 1, damage = 0, seen = 0) {
  return { stage, damage, seen, damageVersion: 3 }
}

function validate(data) {
  if (data.record !== null) {
    const { stage, damage, seen, entryShape } = data.record
    if (
      !Number.isInteger(stage) ||
      stage < 1 ||
      stage > 20 ||
      !Number.isSafeInteger(damage) ||
      damage < 0 ||
      damage > Number.MAX_SAFE_INTEGER - 10000 ||
      (entryShape !== undefined && !shapes.includes(entryShape)) ||
      !Number.isInteger(seen) ||
      seen < 0 ||
      seen > stage
    )
      throw Error('Invalid journey')
  }
  if (
    typeof data.muted !== 'boolean' ||
    typeof data.musicMuted !== 'boolean' ||
    !shapes.every((shape) => Number.isSafeInteger(data.wins[shape]) && data.wins[shape] >= 0)
  ) {
    throw Error('Invalid player profile')
  }
  // Preserve the shape and triangle colour from both earlier hit thresholds.
  if (data.record && (data.record.damageVersion ?? 1) < 3) {
    const { stage, damage, seen, damageVersion } = data.record
    const oldThreshold = damageVersion === 2 ? 4 : 3
    const adjusted = damage >= oldThreshold ? TRIANGLE_DAMAGE + (damage - oldThreshold) : damage
    data.record = checkpoint(stage, adjusted, seen)
  }
  return data
}

function legacyProfile() {
  const record = JSON.parse(localStorage.getItem(legacyKeys[0]))
  return validate({
    record: record === null ? null : { stage: record.stage, damage: record.damage, seen: record.seen },
    muted: localStorage.getItem(legacyKeys[1]) === 'true',
    musicMuted: localStorage.getItem(legacyKeys[2]) === 'true',
    wins: { circle: 0, square: 0, triangle: 0 },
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
        if (data.record?.stage === 20 && shapes.includes(change.finish)) {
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
