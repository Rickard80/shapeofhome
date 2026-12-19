import { heroShape, TRIANGLE_DAMAGE } from './forms.js'

export const TICKS_PER_SECOND = 60
export const CLICK = 12
export const WAKE_RADIUS = 3
const volleyInterval = 1.8 * TICKS_PER_SECOND
const warningStart = volleyInterval - 2 * CLICK
const mimicDelay = 6
export const needsRetry = (world) => world.triangleHits >= 4
export const abilityReady = (world) =>
  world.powers && !world.event && !world.drilling &&
  (!world.cooldown || !!world.carried) &&
  !world.charge &&
  !world.move?.dash && !world.move?.shatter &&
  !world.done &&
  !needsRetry(world) &&
  !(heroShape(world.damage) === 'circle' && partyTrapped(world))
export const DIRECTIONS = [
  [1, 0],
  [0, 1],
  [-1, 0],
  [0, -1],
]
export const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)
export const gridDistance = (a, b) => Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y))
const blockers = new Set(['wall', 'tree', 'crate', 'fragile', 'drawbridge', 'monument'])
const floor = new Set(['hole', 'bridge', 'wind', 'sticky'])
export const enemies = new Set(['patrol', 'hunter', 'charger', 'guardian', 'mimic', 'sleeper'])
export const sources = new Set([
  'spinner',
  'sentinel',
  'sniper',
  'waves',
  'ring',
  'split',
  'beam',
])
const destructible = new Set(['fragile', 'crate', ...enemies, ...sources])
const tau = Math.PI * 2
const at = (a, b) => a.x === b.x && a.y === b.y
const tile = (point) => ({ x: Math.round(point.x), y: Math.round(point.y) })
const ahead = (point, [dx, dy], length = 1) => ({ x: point.x + dx * length, y: point.y + dy * length })
const inside = (w, p) => p.x >= 0 && p.y >= 0 && p.x < w.width && p.y < w.height
const solid = (obj) => blockers.has(obj.kind) || (obj.kind === 'gate' && obj.active)
// Most tiles are empty. Check coordinates before looking up the object's rules.
const obstacle = (w, p) => w.objects.find(obj => at(obj, p) && solid(obj))
const on = (w, p, kindStr) => w.objects.find((obj) => obj.kind === kindStr && at(obj, p))
const hazardAt = (w, p) => w.objects.find(obj => at(obj, p) && (obj.kind === 'hole' || sources.has(obj.kind)))
const safeLanding = (worldObj, pointObj) => !on(worldObj, pointObj, 'shallows') && !hazardAt(worldObj, pointObj)

// A diagonal step can skip both solid tiles at their shared corner.
function closedCorner(w, from, to) {
  if (from.x === to.x || from.y === to.y) return false
  return !!obstacle(w, { x: from.x, y: to.y }) && !!obstacle(w, { x: to.x, y: from.y })
}

function partyTrapped(w) {
  const trapped = member => {
    const p = tile(member)
    return w.objects.some(obj => at(obj, p) && (obj.kind === 'wall' || (obj.kind === 'gate' && obj.active)))
  }
  return trapped(w) || w.followers.some(trapped)
}
export const nextCheckpoint = (w) => w.route[w.next]
export const ready = (w) => !nextCheckpoint(w)

function effect(w, p, kindStr) {
  w.effects.push({ x: p.x, y: p.y, kind: kindStr, life: CLICK, id: w.serial++ })
}
function hurt(w, victim, kind, hazard) {
  // A guard can move into the charge just before the tile boundary.
  if (victim === w && w.move?.shatter && !w.move.shatter.hit &&
      (kind === 'enemy' || kind === 'emitter') && at(tile(hazard), w.move.to)) {
    smash(w, hazard)
    return
  }
  if (!victim || !w.dangerous || w.immune || w.move?.dash) return
  w.immune = CLICK * 9
  if (w.followers[0]?.role === 'mentor') {
    w.event = victim === w ? 'intercept' : 'struck'
    // The shot and follower can both disappear on this tick. Keep only the
    // cause for the panels, alongside the event, until the solo restart.
    w.warriorHit = kind === 'shot'
      ? { kind, source: hazard.source, viaPortal: !!hazard.viaPortal }
      : { kind, source: hazard.kind }
    w.warrior = 'triangle'
    w.followers.length = 0
    return
  }
  const previous = heroShape(w.damage)
  if (w.damage >= TRIANGLE_DAMAGE) w.triangleHits++
  w.damage++
  // A push already past the tile boundary stays committed. Before it, cancel
  // a stride into the dropped box so the hero cannot occupy it on release.
  if (w.move?.cargo) {
    if (at(w.move.to, w.move.cargo.crate)) {
      Object.assign(w, w.move.from)
      w.move = null
    } else w.move.cargo = null
  }
  releaseCrate(w)
  w.charge = w.cooldown = 0
  w.parry = null
  const shape = heroShape(w.damage)
  w.lastWound = previous === shape
  if (shape !== previous) w.event = shape
  effect(w, w, w.damage > TRIANGLE_DAMAGE ? 'shatter' : 'hit')
}

function mate(w, portal) {
  return w.objects.find((obj) => obj.kind === 'portal' && obj !== portal && obj.a === portal.a)
}

function deflect(w, shot) {
  if (!w.parry || shot.pushed) return
  const [dx, dy] = w.parry.dir
  const x = shot.x - w.x
  const y = shot.y - w.y
  const front = x * dx + y * dy
  if (front <= 0 || front > 1.5 || Math.abs(y * dx - x * dy) > 0.6) return
  const speed = Math.hypot(shot.vx, shot.vy)
  shot.vx = dx * speed
  shot.vy = dy * speed
  shot.friendly = true
  shot.pushed = true
}

function canPlace(w, obj, dest) {
  const isCrate = obj.kind === 'crate'
  if (at(w.exit, dest) && (!isCrate || !ready(w))) return false
  function occupies(other) {
    if (other === obj || other.kind === 'gone' || floor.has(other.kind)) return false
    if (other.kind === 'gate' && !other.active) return false
    return at(tile(other), dest)
  }
  return (
    inside(w, dest) &&
    (isCrate || !w.route.some((goal) => at(goal, dest))) &&
    !w.followers.some((f) => at(tile(f), dest)) &&
    !w.objects.some(occupies)
  )
}

function releaseCrate(w) {
  if (w.carryDirection) w.facing = w.carryDirection
  w.carryDirection = null
  w.carried = null
}

function force(w, origin) {
  const target = ahead(origin, w.facing)
  const crate = on(w, target, 'crate')
  if (crate) {
    w.carried = crate
    w.carryDirection = w.move?.direction
    if (w.move && !at(origin, w.move.to)) attachCrate(w, origin)
  } else {
    const enemy = w.objects.find((item) => enemies.has(item.kind) && distance(item, target) < 0.7)
    const dest = ahead(target, w.facing)
    if (enemy && canPlace(w, enemy, dest)) {
      if (on(w, dest, 'hole')) enemy.kind = 'gone'
      else Object.assign(enemy, dest, { timer: 0 })
    }
  }
  w.parry = { dir: w.facing, ticks: CLICK }
  for (const shot of w.shots) deflect(w, shot)
  effect(w, target, 'force')
}

export function ability(w) {
  if (!abilityReady(w)) return
  if (w.carried) {
    effect(w, w.carried, 'force')
    releaseCrate(w)
    return
  }
  if (w.damage >= TRIANGLE_DAMAGE) {
    w.charge = CLICK * 2
    return
  }
  const origin = tile(w)
  if (heroShape(w.damage) === 'square') {
    force(w, origin)
  } else {
    let landing
    for (let i = 1; i <= 3; i++) {
      const dest = ahead(origin, w.facing, i)
      if (!inside(w, dest) || obstacle(w, dest)) break
      if (safeLanding(w, dest)) landing = dest
    }
    if (!landing) return
    startMove(w, landing, CLICK, true)
    effect(w, origin, 'dash')
  }
  w.cooldown = CLICK * 4
}

function shatterTarget(w, p) {
  return obstacle(w, p) ?? w.objects.find(obj => destructible.has(obj.kind) && at(tile(obj), p))
}

// The aiming bar and the charge follow the same ground route.
export function shatterPath(w) {
  const path = []
  if (partyTrapped(w)) return path
  const origin = tile(w)
  let target
  for (let i = 1; i <= 2; i++) {
    const p = ahead(origin, w.facing, i)
    if (!inside(w, p) || on(w, p, 'hole') || on(w, p, 'shallows') || againstWind(w, origin, p)) break
    const obj = shatterTarget(w, p)
    if (obj) {
      if (target || !destructible.has(obj.kind)) break
      target = obj
    }
    path.push(p)
    if (on(w, p, 'portal')) break
  }
  return path
}

function release(w) {
  const path = shatterPath(w)
  if (path.length) {
    startMove(w, path[0], CLICK / path.length)
    w.move.shatter = { next: path[1], hit: false }
  }
  w.cooldown = CLICK * 3
}

function smash(w, obj) {
  w.move.shatter.hit = true
  obj.kind = 'gone'
  effect(w, obj, 'burst')
}

function startMove(w, to, duration, isDash = false) {
  const group = [w, ...w.followers].map(({ x, y }) => ({ x, y }))
  w.move = { from: group[0], to, duration, elapsed: 0, dash: isDash, group }
}

// Keep the grip on the same side, even when backing up or changing direction.
function attachCrate(w, origin) {
  const crate = w.carried
  const to = ahead(crate, [w.move.to.x - origin.x, w.move.to.y - origin.y])
  if (!canPlace(w, crate, to) || (w.followers.length && at(to, origin))) {
    releaseCrate(w)
    return
  }
  w.move.cargo = { crate, to }
}

function againstWind(w, origin, dest) {
  const arrow = on(w, dest, 'wind')
  return arrow && (dest.x - origin.x) * arrow.a + (dest.y - origin.y) * arrow.b < 0
}

function canWalk(w, origin, dest) {
  if (againstWind(w, origin, dest)) return false
  const enteringCrate = w.carried && at(w.carried, dest)
  if (!inside(w, dest) || on(w, dest, 'shallows') || (!enteringCrate && obstacle(w, dest))) return false
  if ((!w.dangerous || w.immune) && hazardAt(w, dest)) return false
  return true
}

function walk(w, direction, dest, duration) {
  if (!canWalk(w, w, dest)) return false
  const enteringCrate = w.carried && at(w.carried, dest)
  startMove(w, dest, duration)
  w.move.direction = direction
  if (w.carried) {
    w.carryDirection = direction
    attachCrate(w, w)
  }
  if (enteringCrate && !w.carried) {
    w.move = null
    return false
  }
  return true
}

function cancelStride(w, m) {
  Object.assign(w, m.from)
  w.followers.forEach((f, index) => Object.assign(f, m.group[index + 1]))
  w.move = null
}

function moveCrate(w, m) {
  const { crate, to } = m.cargo
  // Recheck at the tile boundary. A gate can close or an enemy can move
  // into the destination during the first half of the stride.
  if (!canPlace(w, crate, to)) {
    releaseCrate(w)
    m.cargo = null
    if (at(crate, m.to)) cancelStride(w, m)
    return
  }
  const hole = on(w, to, 'hole')
  if (hole) {
    hole.kind = 'bridge'
    crate.kind = 'gone'
    releaseCrate(w)
    m.cargo = null
  } else Object.assign(crate, to)
}

function moveGroup(w) {
  const m = w.move
  if (!m) return
  m.elapsed++
  // Resolve contact before a carried crate can commit to the next tile.
  if (!m.dash && m.elapsed === Math.ceil(m.duration / 2)) {
    if (m.shatter) {
      const obj = shatterTarget(w, m.to)
      if (obj && (m.shatter.hit || !destructible.has(obj.kind))) return cancelStride(w, m)
      if (obj) smash(w, obj)
    }
    const hazard = hazardAt(w, m.to)
    if (hazard) {
      cancelStride(w, m)
      hurt(w, w, hazard.kind === 'hole' ? 'hole' : 'emitter', hazard)
      return
    }
  }
  function interpolate(entity, from, to) {
    const portion = m.elapsed / m.duration
    entity.x = from.x + (to.x - from.x) * portion
    entity.y = from.y + (to.y - from.y) * portion
  }
  interpolate(w, m.from, m.to)
  if (m.cargo && !at(m.cargo.crate, m.cargo.to) && at(tile(w), m.to)) {
    moveCrate(w, m)
    if (!w.move) return
  }
  w.followers.forEach((f, index) => {
    const target = m.group[index]
    interpolate(f, m.group[index + 1], m.dash ? m.to : target)
  })
  if (m.elapsed < m.duration) return
  Object.assign(w, m.to)
  w.move = null
  const portal = on(w, w, 'portal')
  // Moving entrances handle contact throughout the stride. Their mates are exit-only.
  if (portal && !portal.sweep) {
    const destination = mate(w, portal)
    if (!destination.sweep) warpParty(w, destination)
  }
  if (w.theme === 'village') {
    for (const villager of w.objects) {
      if (villager.kind !== 'villager') continue
      if (gridDistance(m.from, villager) > 1 && gridDistance(w, villager) <= 1) {
        villager.greeted = true
        villager.away = Math.sign(villager.x - w.x) || Math.sign(villager.x - m.from.x) || 1
        if (w.id !== 'home' || heroShape(w.damage) === 'circle') villager.giggleTick = w.tick
      }
    }
  }
  rememberStep(w, { x: w.x, y: w.y })
}

function rememberStep(worldObj, pointObj) {
  worldObj.history.push(pointObj)
  if (worldObj.history.length > mimicDelay) worldObj.history.shift()
}

function warpParty(w, destination) {
  w.move = null
  releaseCrate(w)
  for (const entity of [w, ...w.followers]) {
    entity.x = destination.x
    entity.y = destination.y
  }
  effect(w, w, 'warp')
}

function updateFloor(w, obj) {
  switch (obj.kind) {
    case 'portal': {
      if (!obj.sweep) break
      // Sweep the lane in both directions. A catch never resets the clock.
      const span = obj.sweep
      const phase = (w.tick * 1.8 / TICKS_PER_SECOND) % (2 * span)
      obj.y = obj.homeY + span - Math.abs(span - phase)
      if (contact(w, obj, 0.61)) warpParty(w, mate(w, obj))
      break
    }
    case 'gate': {
      const cycle = (w.tick + obj.x * CLICK) % (CLICK * 9)
      obj.warn = cycle >= CLICK * 3 && cycle < CLICK * 5
      obj.active = cycle >= CLICK * 5 && !on(w, obj, 'crate')
      break
    }
  }
}

export function sees(w, enemy) {
  const samples = Math.ceil(distance(w, enemy) * 5)
  let previous = tile(enemy)
  for (let i = 1; i < samples; i++) {
    const p = tile({
      x: enemy.x + ((w.x - enemy.x) * i) / samples,
      y: enemy.y + ((w.y - enemy.y) * i) / samples,
    })
    // Keep the first sample, then test only when the sight line enters a new tile.
    if (i > 1 && at(previous, p)) continue
    if (obstacle(w, p) || closedCorner(w, previous, p)) return false
    previous = p
  }
  return !closedCorner(w, previous, tile(w))
}

function approach(w, enemy, target, speed) {
  const d = distance(enemy, target)
  if (!d) return
  const dest = ahead(enemy, [(target.x - enemy.x) / d, (target.y - enemy.y) / d], Math.min(speed / CLICK, d))
  const p = tile(dest)
  const block = obstacle(w, p)
  if (block && enemy.kind === 'charger' && block.kind === 'fragile') {
    block.kind = 'gone'
    effect(w, block, 'burst')
  }
  if (!inside(w, p) || (block && solid(block)) || closedCorner(w, tile(enemy), p)) {
    if (enemy.kind === 'charger') enemy.timer = 0
    return
  }
  Object.assign(enemy, dest)
}

// Returning hunters retrace the visible pursuit path around cover.
function returnToPost(w, enemy, home) {
  const trail = enemy.trail
  const target = trail?.at(-1) ?? home
  approach(w, enemy, target, 0.48)
  if (trail?.length && at(enemy, target)) trail.pop()
}

function moveEnemy(w, enemy) {
  if (on(w, tile(enemy), 'hole')) {
    enemy.kind = 'gone'
    return
  }
  const home = { x: enemy.homeX, y: enemy.homeY }
  switch (enemy.kind) {
    case 'patrol': {
      const end = { x: enemy.a, y: enemy.b }
      if (at(enemy, end)) enemy.back = true
      if (at(enemy, home)) enemy.back = false
      approach(w, enemy, enemy.back ? home : end, w.act === 1 ? 0.37 : 0.76)
      break
    }
    case 'hunter':
      enemy.alert = sees(w, enemy)
      if (enemy.alert) {
        enemy.trail ??= []
        const previous = enemy.trail.at(-1) ?? home
        if (distance(previous, enemy) >= 0.4) {
          const index = enemy.trail.findIndex((point) => distance(enemy, point) < 0.28)
          if (index >= 0) enemy.trail.length = index
          enemy.trail.push({ x: enemy.x, y: enemy.y })
        }
        enemy.last = { x: w.x, y: w.y }
        enemy.timer = CLICK * 8
      } else if (enemy.timer) enemy.timer--
      if (enemy.timer && distance(enemy, enemy.last) < 0.15 && !enemy.alert) {
        enemy.timer = Math.min(enemy.timer, CLICK * 2)
        enemy.search = true
      } else {
        enemy.search = false
        if (enemy.timer) approach(w, enemy, enemy.last, 0.48)
        else returnToPost(w, enemy, home)
      }
      break
    case 'charger':
      if (!enemy.timer) {
        enemy.last = { x: w.x, y: w.y }
        enemy.timer = CLICK * 10
      }
      enemy.warn = enemy.timer > CLICK * 7
      if (!enemy.warn && enemy.timer > CLICK) approach(w, enemy, enemy.last, 1.55)
      enemy.timer = Math.max(0, enemy.timer - 1)
      break
    case 'sleeper':
      if (distance(w, enemy) < WAKE_RADIUS) enemy.alert = true
      if (enemy.alert) approach(w, enemy, w, 0.54)
      break
    case 'guardian':
      enemy.alert = distance(w, home) < 3.5
      approach(w, enemy, enemy.alert ? w : home, 0.41)
      break
    case 'mimic':
      if (w.history.length === mimicDelay) approach(w, enemy, w.history[0], 0.92)
      break
  }
  if (on(w, tile(enemy), 'hole')) enemy.kind = 'gone'
}

function fire(w, origin, angle, kindStr = 'shot') {
  const speed = (kindStr === 'fast' ? 6.9 : 2.5) / TICKS_PER_SECOND
  w.shots.push({
    x: origin.x,
    y: origin.y,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    kind: kindStr,
    source: origin.source ?? origin.kind,
    friendly: origin.friendly,
    pushed: origin.pushed,
    age: 0,
    id: w.serial++,
  })
}

function emit(w, obj) {
  if (obj.kind === 'beam') {
    obj.angle = (w.tick * 0.105) / CLICK + obj.id
    obj.active = w.tick % (CLICK * 12) > CLICK * 3
    obj.warn = !obj.active
    return
  }
  // Open together on the first live tick, then keep the staggered volleys.
  const opening = w.tick === 1
  const phase = (w.tick + (obj.id % 3) * CLICK) % volleyInterval
  obj.warn = phase >= warningStart
  if (obj.kind === 'sniper' && (opening || phase === warningStart)) obj.last = tile(w)
  if (!opening && phase !== 0) return
  obj.count = (obj.count ?? 0) + 1
  const angle = Math.atan2(w.y - obj.y, w.x - obj.x)
  switch (obj.kind) {
    case 'spinner':
      fire(w, obj, obj.count * 0.46)
      fire(w, obj, obj.count * 0.46 + Math.PI)
      break
    case 'sentinel':
      fire(w, obj, Math.atan2(obj.b, obj.a))
      break
    case 'sniper':
      fire(w, obj, Math.atan2(obj.last.y - obj.y, obj.last.x - obj.x), 'fast')
      break
    case 'waves': {
      const axis = obj.count % 2 ? Math.PI / 2 : 0
      for (let i = -2; i <= 2; i++) fire(w, obj, axis + (i * Math.PI) / 9)
      break
    }
    case 'split':
      for (let i = 0; i < 4; i++) fire(w, obj, angle + (i * Math.PI) / 2, obj.kind)
      break
    case 'ring':
      // Leave the first three spokes empty and rotate the gap each volley.
      for (let i = 3; i < 18; i++) fire(w, obj, (i * tau) / 18 + obj.count)
      break
  }
}

function fly(w, shot, { isDemo, hasWind, hasPortals }) {
  shot.age++
  if (shot.age > CLICK * 36) return false
  if (shot.kind === 'split' && shot.age === TICKS_PER_SECOND) {
    const angle = Math.atan2(shot.vy, shot.vx)
    for (const spread of [-0.47, 0, 0.47]) fire(w, shot, angle + spread)
    return false
  }
  const from = tile(shot)
  const wind = hasWind ? on(w, from, 'wind') : undefined
  // Each arrow adds velocity once on entry, regardless of time spent on it.
  if (wind && wind !== shot.wind) {
    shot.vx += wind.a * 0.023
    shot.vy += wind.b * 0.023
  }
  shot.wind = wind
  shot.x += shot.vx
  shot.y += shot.vy
  const p = tile(shot)
  if (!inside(w, p) || obstacle(w, p) || closedCorner(w, from, p)) return false
  const portal = hasPortals && on(w, p, 'portal')
  if (portal && !shot.warped) {
    // A portal captures shots at the tile edge, outside the normal hit radius.
    // Check the occupied entrance before moving the shot to the other end.
    if (!isDemo && !shot.friendly && !w.move?.dash) {
      deflect(w, shot)
      const victim = contact(w, shot, 0.39) ?? contact(w, portal, 0.39)
      if (!shot.friendly && victim) {
        hurt(w, victim, 'shot', shot)
        return false
      }
    }
    const other = mate(w, portal)
    shot.x = other.x
    shot.y = other.y
    shot.viaPortal = true
  }
  shot.warped = !!portal
  if (isDemo) return true
  deflect(w, shot)
  if (shot.friendly) {
    const victim = w.objects.find((obj) => destructible.has(obj.kind) && distance(shot, obj) < 0.55)
    if (victim) {
      if (victim === w.carried) releaseCrate(w)
      if (victim === w.move?.cargo?.crate) w.move.cargo = null
      victim.kind = 'gone'
      effect(w, victim, 'burst')
      return false
    }
  } else if (!w.move?.dash) {
    const victim = contact(w, shot, 0.39)
    if (victim) {
      hurt(w, victim, 'shot', shot)
      return false
    }
  }
  return true
}

function contact(w, obj, radius) {
  return distance(w, obj) < radius ? w : w.followers.find((f) => distance(f, obj) < radius)
}

function beamHits(obj, p) {
  const x = p.x - obj.x,
    y = p.y - obj.y
  return Math.abs(y * Math.cos(obj.angle) - x * Math.sin(obj.angle)) < 0.33 && Math.hypot(x, y) < 5.3
}

function advanceShots(w, isDemo = false) {
  if (w.shots.length) {
    // Check once per tick so shots skip terrain searches on boards without these features.
    const flight = {
      isDemo,
      hasWind: w.objects.some(obj => obj.kind === 'wind'),
      hasPortals: w.objects.some(obj => obj.kind === 'portal'),
    }
    // Split shots add their children to the next tick's list during flight.
    const previous = w.shots
    w.shots = []
    for (const shot of previous) if (fly(w, shot, flight)) w.shots.push(shot)
  }
  if (w.objects.some(obj => obj.kind === 'gone')) {
    w.objects = w.objects.filter(obj => obj.kind !== 'gone')
  }
}

function hazards(w) {
  const movers = []
  for (const obj of w.objects) {
    if (enemies.has(obj.kind)) {
      const { x, y } = obj
      moveEnemy(w, obj)
      if (obj.kind === 'gone') continue
      if (obj.x !== x || obj.y !== y) movers.push(obj)
      hurt(w, contact(w, obj, 0.61), 'enemy', obj)
    } else if (sources.has(obj.kind)) {
      emit(w, obj)
      hurt(w, contact(w, obj, 0.53), 'emitter', obj)
      if (obj.kind === 'beam' && obj.active) {
        const victim = beamHits(obj, w) ? w : w.followers.find((f) => beamHits(obj, f))
        hurt(w, victim, 'beam', obj)
      }
    } else updateFloor(w, obj)
  }
  // Resolve footsteps together so enemy order can't change who wakes this tick.
  if (movers.length) {
    for (const obj of w.objects) {
      if (obj.kind === 'sleeper' && !obj.alert && movers.some(m => distance(m, obj) < WAKE_RADIUS)) {
        obj.alert = true
      }
    }
  }
  advanceShots(w)
}

// Inspect only the selected actor. Leave movement, damage, objectives and
// environmental timers out of the demonstration, including tutorial resets.
export function inspectEnemy(world, id) {
  const w = structuredClone({ ...world, shots: [], effects: [] })
  const enemy = w.objects.find((obj) => obj.id === id)
  if (!enemy || (!enemies.has(enemy.kind) && !sources.has(enemy.kind))) return null
  return { world: w, enemy, origin: { ...enemy }, elapsed: 0 }
}

function examplePath(w, enemy) {
  const origin = tile(enemy)
  let longest = [origin]
  for (const dir of DIRECTIONS) {
    const path = [origin]
    for (let i = 1; i <= 4; i++) {
      const point = ahead(origin, dir, i)
      if (!inside(w, point) || obstacle(w, point) || !safeLanding(w, point)) break
      path.push(point)
    }
    if (path.length > longest.length) longest = path
  }
  return longest.reverse()
}

function showTrigger(demo) {
  const { world: w, enemy, elapsed } = demo
  // Show the actual response first. Supply a moving example only when the
  // paused hero cannot trigger the behaviour.
  if (elapsed === 6 * CLICK) {
    const waiting =
      (enemy.kind === 'sleeper' && !enemy.alert) ||
      (enemy.kind === 'guardian' && distance(w, enemy) >= 3.5) ||
      (enemy.kind === 'hunter' && !enemy.alert && !enemy.timer) ||
      (enemy.kind === 'charger' && distance(enemy, demo.origin) < 0.1) ||
      (enemy.kind === 'mimic' && w.history.length < mimicDelay)
    if (waiting) demo.path = examplePath(w, enemy)
  }
  if (!demo.path) return
  const progress = (elapsed / CLICK - 6) / 2
  const last = demo.path.length - 1
  const index = Math.min(progress, last, Math.max(0, last * 2 - progress))
  const from = demo.path[Math.floor(index)]
  const to = demo.path[Math.ceil(index)]
  const fraction = index % 1
  demo.ghost = { x: from.x + (to.x - from.x) * fraction, y: from.y + (to.y - from.y) * fraction }
  if (enemy.kind === 'mimic' && elapsed % CLICK === 0) {
    rememberStep(w, demo.ghost)
  }
}

function advanceClock(worldObj) {
  worldObj.tick++
  if (worldObj.effects.length) {
    worldObj.effects = worldObj.effects.filter(effectObj => --effectObj.life > 0)
  }
}

export function stepInspection(demo) {
  const { world: w, enemy } = demo
  demo.elapsed++
  advanceClock(w)
  if (sources.has(enemy.kind)) emit(w, enemy)
  else {
    showTrigger(demo)
    moveEnemy(demo.ghost ? { ...w, ...demo.ghost } : w, enemy)
  }
  advanceShots(w, true)
}

function arrive(w) {
  const target = w.route[w.next]
  if (target?.role === 'child' && w.childGiggleTick == null && gridDistance(w, target) <= 1) {
    w.childGiggleTick = w.tick
  }
  if (target && at(w, target)) {
    if (target.role === 'child') w.followers.push({ x: w.x, y: w.y, role: 'child' })
    w.next++
    effect(w, w, 'star')
    if (ready(w)) {
      for (const obj of w.objects) {
        if (obj.kind === 'drawbridge') obj.kind = 'bridge'
      }
    }
    if (w.id === 'heart') {
      const shutdown = [[], ['waves'], ['beam'], ['hunter', 'spinner']][w.next - 1]
      w.objects = w.objects.filter((obj) => !shutdown.includes(obj.kind))
      if (ready(w)) w.drilling = true
    }
  }
  if (!at(w, w.exit)) return
  if (!ready(w)) {
    if (!w.atLock) w.hintTick = w.tick
    w.atLock = true
    return
  }
  w.done = !w.drilling || !w.shots.length
}

function walkWithWind(w, dir) {
  const wind = on(w, w, 'wind')
  if (!dir && !wind) return
  // While carrying, travel changes independently of the direction of the grip.
  const direction = dir ?? [wind.a, wind.b]
  if (!w.carried) w.facing = direction
  if (!wind) return walk(w, dir, ahead(w, dir), on(w, w, 'sticky') ? CLICK * 2 : CLICK)

  const drift = ahead(w, [wind.a, wind.b])
  if (!dir) return walk(w, direction, drift, CLICK)
  const alignment = dir[0] * wind.a + dir[1] * wind.b
  if (alignment < 0) return
  if (alignment > 0) return walk(w, dir, drift, CLICK / 2)

  // Combine perpendicular steps without cutting through corners. Slide along walls.
  const forward = ahead(w, dir)
  if (canWalk(w, w, forward) && canWalk(w, w, drift) &&
      walk(w, dir, ahead(drift, dir), CLICK)) return
  if (!walk(w, dir, forward, CLICK)) walk(w, [wind.a, wind.b], drift, CLICK)
}

export function step(w, dir) {
  if (w.done || w.event || needsRetry(w)) return
  advanceClock(w)
  if (w.cooldown) w.cooldown--
  if (w.immune) w.immune--
  if (!at(w, w.exit)) w.atLock = false
  const trapped = !w.move?.dash && partyTrapped(w)
  if (!w.move && !trapped) {
    walkWithWind(w, dir)
  }
  const stride = w.move
  if (!trapped) moveGroup(w)
  if (w.charge && !--w.charge) release(w)
  hazards(w)
  if (w.parry && !--w.parry.ticks) w.parry = null
  if (!w.event && !needsRetry(w)) {
    if (!w.move) {
      arrive(w)
      // Finish floor contacts, objectives and follower steps before continuing.
      const strike = stride?.shatter
      if (strike?.next && !w.done && !w.drilling && at(w, stride.to) && !partyTrapped(w)) {
        const obj = shatterTarget(w, strike.next)
        if (!obj || (!strike.hit && destructible.has(obj.kind))) {
          startMove(w, strike.next, stride.duration)
          w.move.shatter = { hit: strike.hit }
        }
      }
    }
    if (w.drilling && !w.shots.length) w.done = true
  }
  if (stride?.dash && !w.move) effect(w, w, 'land')
}
