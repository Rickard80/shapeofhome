import { heroShape, TRIANGLE_DAMAGE } from './forms.js'

export const TICKS_PER_SECOND = 60
export const CLICK = 12
const volleyInterval = 2 * TICKS_PER_SECOND
const warningStart = volleyInterval - 2 * CLICK
export const needsRetry = (world) => world.patrolHit || world.triangleHits >= 4
export const canPlan = (world) =>
  world.stage >= 6 &&
  world.stage < 20 &&
  !world.spent &&
  !world.move?.dash &&
  !world.done &&
  !needsRetry(world)
export const abilityReady = (world) =>
  world.stage >= 4 &&
  world.stage < 20 &&
  (!world.cooldown || !!world.carried) &&
  !world.charge &&
  !world.move?.dash &&
  !world.done &&
  !needsRetry(world)
export const DIRECTIONS = [
  [1, 0],
  [0, 1],
  [-1, 0],
  [0, -1],
]
export const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)
export const gridDistance = (a, b) => Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y))
const blockers = new Set(['wall', 'tree', 'mirror', 'crate', 'fragile'])
const floor = new Set(['plate', 'hole', 'bridge', 'pulse', 'wind', 'sticky', 'crumble'])
export const enemies = new Set(['patrol', 'hunter', 'charger', 'guardian', 'mimic', 'shepherd', 'sleeper'])
export const sources = new Set([
  'spinner',
  'sentinel',
  'sniper',
  'radial',
  'waves',
  'ring',
  'split',
  'returning',
  'bounce',
  'bomb',
  'beam',
  'curtain',
])
const destructible = new Set(['fragile', 'crate', 'plant', ...enemies, ...sources])
const tau = Math.PI * 2
const at = (a, b) => a.x === b.x && a.y === b.y
const tile = (point) => ({ x: Math.round(point.x), y: Math.round(point.y) })
const ahead = (point, [dx, dy], length = 1) => ({ x: point.x + dx * length, y: point.y + dy * length })
const inside = (w, p) => p.x >= 0 && p.y >= 0 && p.x < w.width && p.y < w.height
const solid = (obj) => blockers.has(obj.kind) || (obj.kind === 'gate' && obj.active)
const obstacle = (w, p) => w.objects.find((obj) => solid(obj) && at(obj, p))
const on = (w, p, kindStr) => w.objects.find((obj) => obj.kind === kindStr && at(obj, p))
const walkable = (w, p) => inside(w, p) && !obstacle(w, p) && !on(w, p, 'hole')
const nextCheckpoint = (w) => w.route[w.next] ?? w.objects.find((obj) => obj.kind === 'plate' && !obj.active)
export const ready = (w) => !nextCheckpoint(w)

function effect(w, p, kindStr) {
  w.effects.push({ x: p.x, y: p.y, kind: kindStr, life: CLICK, id: w.serial++ })
}
function hurt(w) {
  if (w.stage < 4 || w.stage === 20 || w.immune || w.move?.dash) return
  // Damage controls the permanent form and colour. Only hits taken as a
  // triangle count against the current attempt.
  if (w.damage >= TRIANGLE_DAMAGE) w.triangleHits++
  w.damage++
  w.carried = null
  w.immune = CLICK * 9
  w.charge = 0
  w.cooldown = 0
  effect(w, w, w.damage > TRIANGLE_DAMAGE ? 'shatter' : 'hit')
}

function detonate(w, obj, pushed = false) {
  if (obj.kind === 'blast') return
  obj.kind = 'blast'
  obj.timer = CLICK
  effect(w, obj, 'burst')
  for (const near of w.objects) {
    if (distance(near, obj) > 1.65) continue
    if (near.kind === 'plant') detonate(w, near, pushed)
    if (near.kind === 'fragile' || (pushed && enemies.has(near.kind))) near.kind = 'gone'
  }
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
  function occupies(other) {
    if (other === obj || other.kind === 'gone' || floor.has(other.kind)) return false
    if (other.kind === 'gate' && !other.active) return false
    return at(tile(other), dest)
  }
  return (
    inside(w, dest) &&
    !at(w.exit, dest) &&
    !w.route.some((goal) => at(goal, dest)) &&
    !w.followers.some((f) => at(tile(f), dest)) &&
    !w.objects.some(occupies)
  )
}

function push(w, origin) {
  const target = ahead(origin, w.facing)
  const crate = on(w, target, 'crate')
  if (crate) {
    w.carried = crate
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
  effect(w, target, 'push')
}

export function ability(w) {
  if (!abilityReady(w)) return
  if (w.carried) {
    effect(w, w.carried, 'push')
    w.carried = null
    return
  }
  if (w.damage >= TRIANGLE_DAMAGE) {
    w.charge = CLICK * 2
    return
  }
  const origin = tile(w)
  if (heroShape(w.damage) === 'square') {
    push(w, origin)
  } else {
    let landing
    for (let i = 1; i <= 3; i++) {
      const dest = ahead(origin, w.facing, i)
      if (!inside(w, dest) || obstacle(w, dest)) break
      if (walkable(w, dest)) landing = dest
    }
    if (!landing) return
    startMove(w, landing, CLICK, true)
    effect(w, origin, 'dash')
  }
  w.cooldown = CLICK * 4
}

function release(w) {
  const [dx, dy] = w.facing
  function inRange(target) {
    const x = target.x - w.x
    const y = target.y - w.y
    const front = x * dx + y * dy
    return front >= -0.25 && front <= 2.4 && Math.abs(y * dx - x * dy) < 0.85
  }
  w.shots = w.shots.filter((shot) => !inRange(shot))
  for (const obj of w.objects) {
    if (destructible.has(obj.kind) && inRange(obj)) {
      obj.kind = 'gone'
      effect(w, obj, 'burst')
    }
  }
  for (const step of [1, 2]) effect(w, ahead(w, w.facing, step), 'burst')
  w.cooldown = CLICK * 3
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
    w.carried = null
    return
  }
  w.move.cargo = { crate, to }
}

function walk(w, origin, dest, duration) {
  const enteringCrate = w.carried && at(w.carried, dest)
  if (!enteringCrate && !walkable(w, dest)) return false
  startMove(w, dest, duration)
  if (w.carried) attachCrate(w, origin)
  if (enteringCrate && !w.carried) {
    w.move = null
    return false
  }
  return true
}

function moveCrate(w, m) {
  const { crate, to } = m.cargo
  // Recheck at the tile boundary. A gate can close or an enemy can move
  // into the destination during the first half of the stride.
  if (!canPlace(w, crate, to)) {
    w.carried = null
    m.cargo = null
    if (at(crate, m.to)) {
      Object.assign(w, m.corner ?? m.from)
      w.followers.forEach((f, index) => Object.assign(f, m.group[index + 1]))
      w.move = null
    }
    return
  }
  const hole = on(w, to, 'hole')
  if (hole) {
    hole.kind = 'bridge'
    crate.kind = 'gone'
    w.carried = null
    m.cargo = null
  } else Object.assign(crate, to)
}

function moveGroup(w) {
  const m = w.move
  if (!m) return
  const portion = ++m.elapsed / m.duration
  function interpolate(entity, from, to) {
    let progress = portion
    // A turn ordered midway through a stride must pass through the corner.
    // The entire manoeuvre still occupies exactly one simulation click.
    if (m.corner && entity === w && from.x !== to.x && from.y !== to.y) {
      const length = distance(from, m.corner)
      const travel = (length + 1) * portion
      if (travel < length) {
        to = m.corner
        progress = travel / length
      } else {
        from = m.corner
        progress = travel - length
      }
    }
    entity.x = from.x + (to.x - from.x) * progress
    entity.y = from.y + (to.y - from.y) * progress
  }
  interpolate(w, m.from, m.to)
  if (m.cargo && !at(m.cargo.crate, m.cargo.to) && at(tile(w), m.to)) {
    moveCrate(w, m)
    if (!w.move) return
  }
  w.followers.forEach((f, index) => {
    const target = m.corner ? tile(m.group[index]) : m.group[index]
    interpolate(f, m.group[index + 1], m.dash ? m.to : target)
  })
  if (m.elapsed < m.duration) return
  Object.assign(w, m.to)
  w.move = null
  const portal = on(w, w, 'portal')
  if (portal) {
    w.carried = null
    const other = w.objects.find((obj) => obj.kind === 'portal' && obj !== portal)
    for (const entity of [w, ...w.followers]) {
      entity.x = other.x
      entity.y = other.y
    }
    effect(w, w, 'dash')
  }
  if (w.theme === 'village') {
    for (const villager of w.objects) {
      if (villager.kind !== 'villager') continue
      if (gridDistance(m.from, villager) > 1 && gridDistance(w, villager) <= 1) {
        villager.giggleTick = w.tick
      }
    }
  }
  w.history.push({ x: w.x, y: w.y })
  if (w.history.length > 6) w.history.shift()
}

function updateFloor(w, obj) {
  switch (obj.kind) {
    case 'pulse':
      obj.timer = w.tick % (CLICK * 8)
      obj.active = obj.timer >= CLICK * 5
      obj.warn = obj.timer >= CLICK * 3 && !obj.active
      break
    case 'plate':
      if (!obj.active && (at(w, obj) || on(w, obj, 'crate'))) {
        // A plate locks down once fully depressed, even if its weight moves away.
        obj.active = true
        effect(w, obj, 'star')
      }
      break
    case 'gate': {
      const cycle = (w.tick + obj.x * CLICK) % (CLICK * 9)
      obj.warn = cycle >= CLICK * 3 && cycle < CLICK * 5
      obj.active =
        cycle >= CLICK * 5 && !at(obj, tile(w)) && !at(obj, w.move?.to ?? w) && !on(w, obj, 'crate')
      break
    }
    case 'crumble':
      if (!obj.timer && at(w, obj)) obj.timer = CLICK * 4
      if (obj.timer && --obj.timer === 0) {
        if (at(tile(w), obj) || at(w.move?.to ?? w, obj) || on(w, obj, 'crate')) obj.timer = 1
        else {
          obj.kind = 'hole'
          obj.recover = CLICK * 18
        }
      }
      break
    case 'hole':
      if (obj.recover && !--obj.recover) obj.kind = 'crumble'
      break
    case 'blast':
      if (!--obj.timer) obj.kind = 'gone'
      break
  }
}

export function sees(w, enemy) {
  const samples = Math.ceil(distance(w, enemy) * 5)
  for (let i = 1; i < samples; i++) {
    const p = tile({
      x: enemy.x + ((w.x - enemy.x) * i) / samples,
      y: enemy.y + ((w.y - enemy.y) * i) / samples,
    })
    if (obstacle(w, p)) return false
  }
  return true
}

function approach(w, enemy, target, speed) {
  const d = distance(enemy, target)
  if (!d) return
  const dest = ahead(enemy, [(target.x - enemy.x) / d, (target.y - enemy.y) / d], Math.min(speed / CLICK, d))
  const p = tile(dest)
  const block = obstacle(w, p)
  if (block && enemy.kind === 'charger' && block.kind === 'fragile') block.kind = 'gone'
  if (!inside(w, p) || (block && solid(block))) {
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
  const d = distance(w, enemy)
  switch (enemy.kind) {
    case 'patrol': {
      const end = { x: enemy.a, y: enemy.b }
      if (at(enemy, end)) enemy.back = true
      if (at(enemy, home)) enemy.back = false
      approach(w, enemy, enemy.back ? home : end, w.stage < 10 ? 0.37 : 0.76)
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
      if (d < 3) enemy.alert = true
      if (enemy.alert) approach(w, enemy, w, 0.36)
      break
    case 'guardian':
      approach(w, enemy, distance(w, home) < 3.5 ? w : home, 0.41)
      break
    case 'mimic':
      if (w.history.length === 6) approach(w, enemy, w.history[0], 0.92)
      break
    case 'shepherd':
      approach(w, enemy, { x: w.x + Math.sign(w.x - w.width / 2) * 1.5, y: w.y }, 0.6)
      break
  }
  if (on(w, tile(enemy), 'hole')) enemy.kind = 'gone'
}

function fire(w, source, angle, kindStr = 'shot') {
  const speed = (w.stage < 10 ? 0.28 : 0.46) / CLICK
  w.shots.push({
    x: source.x,
    y: source.y,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    kind: kindStr,
    friendly: source.friendly,
    pushed: source.pushed,
    age: 0,
    id: w.serial++,
    bounces: 3,
  })
}

function emit(w, obj) {
  if (obj.kind === 'beam') {
    obj.angle = (w.tick * 0.105) / CLICK + obj.id
    obj.active = w.tick % (CLICK * 12) > CLICK * 3
    obj.warn = !obj.active
    return
  }
  const phase = (w.tick + (obj.id % 3) * CLICK) % volleyInterval
  obj.warn = phase >= warningStart
  if (phase === warningStart && (obj.kind === 'sniper' || obj.kind === 'bomb')) obj.last = tile(w)
  if (phase !== 0) return
  obj.count = (obj.count ?? 0) + 1
  const angle = Math.atan2(w.y - obj.y, w.x - obj.x)
  switch (obj.kind) {
    case 'spinner':
      fire(w, obj, obj.count * 0.46)
      if (w.stage >= 10) fire(w, obj, obj.count * 0.46 + Math.PI)
      break
    case 'sentinel':
      fire(w, obj, Math.atan2(obj.b, obj.a))
      break
    case 'sniper':
      fire(w, obj, Math.atan2(obj.last.y - obj.y, obj.last.x - obj.x), 'fast')
      break
    case 'bomb':
      w.objects.push({ ...obj.last, id: w.serial++, kind: 'fuse', timer: CLICK * 4 })
      break
    case 'curtain': {
      const gap = (obj.count * 3) % (w.height - 2)
      for (let y = 0; y < w.height; y++)
        if (y < gap || y > gap + 1) fire(w, { x: obj.x, y }, obj.a < 0 ? Math.PI : 0)
      break
    }
    case 'waves': {
      const axis = obj.count % 2 ? Math.PI / 2 : 0
      for (let i = -2; i <= 2; i++) fire(w, obj, axis + (i * Math.PI) / 9)
      break
    }
    case 'split':
    case 'bounce':
    case 'returning':
      for (let i = 0; i < 4; i++) fire(w, obj, angle + (i * Math.PI) / 2, obj.kind)
      break
    default: {
      const count = obj.kind === 'ring' ? 18 : 10
      for (let i = 0; i < count; i++) if (count === 10 || i > 2) fire(w, obj, (i * tau) / count + obj.count)
    }
  }
}

function fly(w, shot, isDemo) {
  shot.age++
  if (shot.age > CLICK * 36) return false
  if (shot.kind === 'returning' && !shot.pushed && shot.age === CLICK * 11) {
    shot.vx *= -1
    shot.vy *= -1
  }
  if (shot.kind === 'split' && shot.age === CLICK * 6) {
    const angle = Math.atan2(shot.vy, shot.vx)
    for (const spread of [-0.47, 0, 0.47]) fire(w, shot, angle + spread)
    return false
  }
  const wind = on(w, tile(shot), 'wind')
  const speed = shot.kind === 'fast' ? 3 : 1
  shot.x += shot.vx * speed + (wind?.a ?? 0) * 0.023
  shot.y += shot.vy * speed + (wind?.b ?? 0) * 0.023
  const p = tile(shot)
  const block = obstacle(w, p)
  if (block?.kind === 'mirror') {
    if (shot.reflected !== block.id) {
      shot.reflected = block.id
      ;[shot.vx, shot.vy] = [block.a * shot.vy, block.a * shot.vx]
      shot.friendly = true
    }
  } else {
    shot.reflected = null
    if (block || !inside(w, p)) {
      if (shot.kind !== 'bounce' || shot.bounces === 0) return false
      shot.bounces--
      shot.x -= shot.vx
      shot.y -= shot.vy
      if (p.x !== Math.round(shot.x)) shot.vx *= -1
      if (p.y !== Math.round(shot.y)) shot.vy *= -1
    }
  }
  const portal = on(w, p, 'portal')
  if (portal && !shot.warped) {
    const other = w.objects.find((obj) => obj.kind === 'portal' && obj !== portal)
    shot.x = other.x
    shot.y = other.y
  }
  shot.warped = !!portal
  const plant = on(w, p, 'plant')
  if (plant) {
    detonate(w, plant, shot.pushed)
    return false
  }
  if (isDemo) return true
  deflect(w, shot)
  if (shot.friendly) {
    // Mirrors also make shots friendly. Only Push lets them damage enemies.
    const victim = w.objects.find((obj) =>
      destructible.has(obj.kind) &&
      (shot.pushed || (!enemies.has(obj.kind) && !sources.has(obj.kind))) &&
      distance(shot, obj) < 0.55
    )
    if (victim) {
      if (victim === w.carried) w.carried = null
      if (victim === w.move?.cargo?.crate) w.move.cargo = null
      victim.kind = 'gone'
      effect(w, victim, 'burst')
      return false
    }
  } else if (!w.move?.dash && touches(w, shot, 0.39)) {
    hurt(w)
    return false
  }
  return true
}

const touches = (w, obj, radius) =>
  distance(w, obj) < radius || w.followers.some((f) => distance(f, obj) < radius)
function beamHits(obj, p) {
  const x = p.x - obj.x,
    y = p.y - obj.y
  return Math.abs(y * Math.cos(obj.angle) - x * Math.sin(obj.angle)) < 0.33 && Math.hypot(x, y) < 5.3
}

function advanceFuse(w, obj) {
  if (--obj.timer) return
  detonate(w, obj)
  for (let i = 0; i < 8; i++) fire(w, obj, (i * tau) / 8)
}

function advanceShots(w, isDemo = false) {
  const previous = w.shots
  w.shots = []
  for (const shot of previous) if (fly(w, shot, isDemo)) w.shots.push(shot)
  w.objects = w.objects.filter((obj) => obj.kind !== 'gone')
}

function hazards(w) {
  // Resolve collapsing and recovering tiles before enemies move.
  for (const obj of w.objects) {
    if (obj.kind === 'crumble' || obj.kind === 'hole') updateFloor(w, obj)
  }
  for (const obj of w.objects) {
    if (obj.kind === 'crumble' || obj.kind === 'hole') continue
    if (enemies.has(obj.kind)) {
      moveEnemy(w, obj)
      if (obj.kind === 'gone') continue
      if (touches(w, obj, 0.61)) {
        if ((w.stage === 2 || w.stage === 3) && obj.kind === 'patrol') w.patrolHit = true
        else hurt(w)
      }
    } else if (sources.has(obj.kind)) {
      emit(w, obj)
      if (touches(w, obj, 0.53)) hurt(w)
      if (
        obj.kind === 'beam' &&
        obj.active &&
        (beamHits(obj, w) || w.followers.some((f) => beamHits(obj, f)))
      )
        hurt(w)
    } else if (obj.kind === 'fuse') {
      advanceFuse(w, obj)
    } else {
      updateFloor(w, obj)
      if (obj.kind === 'pulse' && obj.active && touches(w, obj, 0.7)) hurt(w)
    }
    if (obj.kind === 'blast' && touches(w, obj, 1.65)) hurt(w)
  }
  advanceShots(w)
}

// Inspect only the selected actor. Leave movement, damage, objectives and
// environmental timers out of the demonstration, including tutorial resets.
export function inspectEnemy(world, id) {
  const w = structuredClone(world)
  const enemy = w.objects.find((obj) => obj.id === id)
  if (!enemy || (!enemies.has(enemy.kind) && !sources.has(enemy.kind))) return null
  w.shots = []
  w.effects = []
  w.objects = w.objects.filter((obj) => obj.kind !== 'fuse' && obj.kind !== 'blast')
  return { world: w, enemy, origin: { ...enemy }, elapsed: 0 }
}

function examplePath(w, enemy) {
  const origin = tile(enemy)
  let longest = [origin]
  for (const dir of DIRECTIONS) {
    const path = [origin]
    for (let i = 1; i <= 4; i++) {
      const point = ahead(origin, dir, i)
      if (!walkable(w, point)) break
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
      (enemy.kind === 'mimic' && w.history.length < 6)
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
    w.history.push(demo.ghost)
    if (w.history.length > 6) w.history.shift()
  }
}

export function stepInspection(demo) {
  const { world: w, enemy } = demo
  demo.elapsed++
  w.tick++
  w.effects = w.effects.filter((fx) => --fx.life > 0)
  if (sources.has(enemy.kind)) emit(w, enemy)
  else {
    showTrigger(demo)
    moveEnemy(demo.ghost ? { ...w, ...demo.ghost } : w, enemy)
  }
  for (const obj of w.objects) {
    if (obj.kind === 'fuse') advanceFuse(w, obj)
    else if (obj.kind === 'blast') updateFloor(w, obj)
  }
  advanceShots(w, true)
}

function arrive(w) {
  const target = w.route[w.next]
  if (target && at(w, target)) {
    if (target.role) w.followers.push({ x: w.x, y: w.y, role: target.role })
    w.next++
    effect(w, w, 'star')
    if (w.stage === 18) {
      const shutdown = [['waves', 'bomb'], ['beam'], ['hunter', 'spinner']][w.next - 1]
      w.objects = w.objects.filter((obj) => !shutdown.includes(obj.kind))
    }
  }
  if (!at(w, w.exit)) return
  w.hint = nextCheckpoint(w)
  if (w.hint) return
  w.done = true
}

export function step(w, dir) {
  if (w.done || needsRetry(w)) return
  w.tick++
  w.effects = w.effects.filter((fx) => --fx.life > 0)
  if (w.cooldown) w.cooldown--
  if (w.immune) w.immune--
  if (!w.move) {
    const wind = on(w, w, 'wind')
    const vector = dir ?? (wind && [wind.a, wind.b])
    if (vector) {
      w.facing = vector
      const dest = ahead(w, vector)
      walk(w, w, dest, on(w, w, 'sticky') ? CLICK * 2 : CLICK)
    }
  }
  const flying = w.move?.dash
  moveGroup(w)
  if (w.charge && !--w.charge) release(w)
  hazards(w)
  if (w.parry && !--w.parry.ticks) w.parry = null
  if (!w.move && !needsRetry(w)) arrive(w)
  if (w.hint && w.hint !== nextCheckpoint(w)) w.hint = null
  if (flying && !w.move) effect(w, w, 'land')
}

export function preview(world, dir, useAbility = false) {
  if (!canPlan(world) || (useAbility && !abilityReady(world))) return null
  const w = structuredClone(world)
  const origin = tile(w)
  const dest = ahead(origin, dir)
  w.facing = dir
  // A planned turn replaces the remaining part of the current stride.
  if (heroShape(w.damage) === 'square') w.move = null
  if (useAbility) ability(w)
  if (useAbility && w.damage < 2 && !w.move?.dash) return null
  if (!w.move?.dash) {
    if (walk(w, origin, dest, CLICK)) {
      if (world.move) w.move.corner = origin
    } else if (heroShape(w.damage) === 'square' && (useAbility || (world.carried && !w.carried))) {
      Object.assign(w, origin)
    } else {
      // Charge against an adjacent barrier without advancing the follower line.
      if (!useAbility || !w.charge || w.move || !destructible.has(obstacle(w, dest)?.kind)) return null
    }
  }
  w.spent = true
  for (let i = 0; i < CLICK; i++) step(w, dir)
  return w
}
