import { TRIANGLE_DAMAGE, heroShape } from './forms.js'
import {
  abilityName, actor, bedroomFurniture, controlLabel, cottage, drift, drill, emitterCore, flowers,
  heroColor, isWild, laser, mirrorGlass, palette, repeat, riverFlow, seedFor,
} from './art.js'
import { enemies, sources, ready, abilityReady, nextCheckpoint, gridDistance, shatterPath, TICKS_PER_SECOND, CLICK, WAKE_RADIUS } from './simulation.js'

const townsfolk = ['baker', 'elder', 'gardener', 'neighbour']
const staticKinds = new Set([
  'wall',
  'tree',
  'fragile',
  'hole',
  'shallows',
  'bridge',
  'sticky',
  'wind',
])

export function landmarks(w) {
  if (w.theme === 'bedroom') return `<i class="room">${bedroomFurniture}</i>`
  const wild = isWild(w.theme)
  const random = seedFor(w.theme === 'village' ? 1 : w.stage)
  const feature = {
    village: 'house',
    mill: 'mill',
    orchard: 'apple',
    garden: 'shrine',
    shrine: 'shrine',
    forest: 'pine',
    summit: 'spire',
    survey: 'dish',
    quarry: 'drill',
    tower: 'spire',
    yard: 'crane',
    water: 'arch',
    rail: 'train',
    engine: 'cog',
    escape: 'drill',
  }[w.theme]
  return `<i class="scenery">
    ${repeat(24, (index) => {
      const side = index % 2 ? 'east' : 'west'
      const type = wild
        ? ['pine', 'oak', 'apple', 'oak'][Math.floor(random() * 4)]
        : ['spire', 'pipe', 'ruin', 'arch'][Math.floor(random() * 4)]
      return `<i class="land ${side} ${type}" style="top:${index * 4.5 - 10}%;--offset-num:${0.1 + random() * 0.23};font-size:${0.5 + random() * 0.65}em"></i>`
    })}
    ${repeat(
      feature ? 2 : 0,
      (i) => `<i class="land feature ${i ? 'east' : 'west'} ${feature}">
        ${['mill', 'house'].includes(feature) ? cottage(feature === 'mill') : ''}
      </i>`,
    )}
    ${wild ? flowers(60, 12, 10) : ''}
  </i>`
}

function ground(w) {
  const random = seedFor(w.theme === 'village' ? 1 : w.stage)
  return `<i class="ground"><i class="terrain"></i>
    ${repeat(w.width * w.height, (index) => `<i class="fleck" style="left:${random() * 98}%;top:${random() * 98}%;rotate:${(index % 4) * 11}deg;scale:${random() + 0.5}"></i>`)}
  </i>`
}

function position(el, obj) {
  if (el.x === obj.x && el.y === obj.y) return
  el.x = obj.x
  el.y = obj.y
  el.style.transform = `translate3d(${obj.x * 100}%,${obj.y * 100}%,0)`
}

function setPressed(button, pressed) {
  const value = String(pressed)
  if (button.getAttribute('aria-pressed') !== value) button.setAttribute('aria-pressed', value)
}

function icon(obj, w, reaction) {
  const kind = obj.kind
  if (enemies.has(kind)) {
    if (w.act === 1) return '<i class="bug"></i>'
    return actor('guard')
  }
  if (kind === 'mentor') return actor(kind, { form: w.warrior ?? 'square' }, reaction)
  if (kind === 'monument') return `<i class="portrait">${mirrorGlass()}</i>`
  if (kind === 'child') return actor(kind, { carriesKey: true }, reaction ?? 'wave')
  if (kind === 'exit' && w.destination === 'parent') return actor('parent', {}, w.followers.length ? 'wave' : 'sad')
  if (kind === 'exit') {
    return '<i></i>' + repeat(w.route.length, (n) => `<b class="bolt" style="--n:${n}"></b>`)
  }
  if (kind === 'villager') {
    const role = obj.a ?? townsfolk[(obj.id - 4) % 4]
    return actor(role, {}, reaction ?? (role === 'elder' ? 'sleep' : 'wave')) +
      (role === 'baker' ? '<b class="hamper"></b>' : '')
  }
  if (kind === 'hero' || kind === 'stand-in') {
    const carriesKey = w.act >= 2 && !['passage', 'home'].includes(w.id) && !(w.id === 'heart' && w.next)
    return actor('hero', w, w.id === 'home' ? 'wave' : '') + (carriesKey ? '<b class="jewel"></b>' : '')
  }
  if (kind === 'beam') return laser
  if (sources.has(kind)) return emitterCore
  if (kind === 'shatter' || kind === 'burst' || kind === 'hit' || kind === 'star') {
    return repeat(9, (index) => `<i style="rotate:${index * 40}deg"></i>`)
  }
  return '<i></i>'
}

function stateOf(obj, w) {
  const state = [obj.kind]
  if (obj.kind === 'hero') {
    if (w.immune) state.push('immune')
    if (w.move?.shatter) state.push('lunging')
    else if (w.move) state.push(w.move.dash ? 'jumping' : 'walking')
    if (w.charge) state.push('charging')
    if (w.immune > CLICK * 8 && w.lastWound) state.push(w.damage > TRIANGLE_DAMAGE ? 'shattering' : 'changing')
  }
  if (obj.kind === 'exit') state.push('to-' + w.destination)
  if (obj.kind === 'portal' && obj.a === 1) state.push('square-rim')
  if (obj.kind === 'portal' && obj.sweep) state.push('moving')
  if (obj.kind === 'child' || obj.kind === 'mentor') {
    if (gridDistance(w, obj) < .6) state.push('gathered')
  }
  if (obj.active) state.push('active')
  if (obj.warn) state.push('warning')
  if (obj.alert) state.push('alert')
  if (obj.search) state.push('searching')
  if (obj.strike) state.push('strike')
  if (obj === w.carried) state.push('carried')
  if (obj.kind === 'wall' && obj.a === 'battlement') state.push('battlement')
  return state.join(' ')
}

export class StageView extends HTMLElement {
  connectedCallback() {
    const scenery = this.querySelector(':scope:is(.wild, .survey) > .scenery')
    if (!scenery) return
    const landmarks = [...scenery.querySelectorAll('.land')]
    this.depthObserver = new ResizeObserver(() => {
      // Use the visible building base and include the exposed length of tree trunks.
      const layers = landmarks.map(node => {
        const { bottom, height } = (node.querySelector('.cottage') ?? node).getBoundingClientRect()
        const trunk = node.matches('.oak, .apple') ? height * 0.14 : 0
        return { node, depth: bottom + trunk }
      })
      layers.sort((a, b) => a.depth - b.depth)
      layers.forEach(({ node }, i) => { node.style.zIndex = i + 1 })
    })
    this.depthObserver.observe(scenery)
  }

  disconnectedCallback() {
    this.depthObserver?.disconnect()
  }

  configure(world) {
    this.nodes = new Map()
    this.paintNumber = 0
    this.setAttribute('role', 'region')
    this.setAttribute('aria-label', world.name)
    this.className = palette(world)
    this.style.setProperty('--cols', world.width)
    this.style.setProperty('--rows', world.height)
    this.style.setProperty('--wake-radius', WAKE_RADIUS)
    if (world.id === 'F2') {
      const pit = world.objects.find(obj => obj.kind === 'hole' || obj.kind === 'bridge')
      this.style.setProperty('--pit-column', pit.x)
    }
    this.innerHTML = `${landmarks(world)}
      ${world.id === 'rabbit' ? `<i class="brook board-river" aria-hidden="true">${riverFlow()}</i>` : ''}
      ${world.id === 'F2' ? '<i class="chasm" aria-hidden="true"><i></i><i></i></i>' : ''}
      <div class="field">${ground(world)}</div>
      ${drift()}
      <stage-controls></stage-controls>`
    this.field = this.querySelector('.field')
    this.controls = this.querySelector('stage-controls')
    this.controls.configure(world)
    if (world.id === 'heart') this.field.insertAdjacentHTML('beforeend', drill)
    if (world.id === 'orchard') this.field.insertAdjacentHTML('beforeend', '<b class="rope"></b>')
  }

  async depart(w) {
    this.inert = true
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    if (w.drilling) {
      const rig = this.field.querySelector('.borer')
      // The drill is already shaking while the last shots cross the field.
      const shake = rig.getAnimations().find(a => a.animationName === 'rattle')
      const launch = rig.animate([
        { translate: '-.56em', easing: 'ease-out' },
        { translate: '0', offset: .33 },
        { translate: '0', offset: .42, easing: 'cubic-bezier(.55, 0, .9, .65)' },
        { translate: 'calc(-100vw - 2em)' },
      ], { duration: 930, delay: Math.max(0, 600 - (shake?.currentTime ?? 0)), fill: 'forwards' })
      await Promise.allSettled([launch.finished])
      return
    }
    const party = [this.field.querySelector('.player'), ...this.field.querySelectorAll('.follower')]
    const animations = party.map((node, i) => {
      const dx = (w.x - node.x) * 100
      const dy = (w.y - node.y) * 100
      return node.animate([
        { translate: '0 0', opacity: 1 },
        { translate: dx + '% ' + dy + '%', opacity: 1, offset: .62 },
        { translate: dx + '% ' + (dy - 20) + '%', opacity: 0 },
      ], { duration: 360, delay: i * 120, fill: 'forwards', easing: 'ease-out' })
    })
    await Promise.allSettled(animations.map(a => a.finished))
  }

  async transitionRetry(phaseStr, targetStr) {
    this.inert = true
    const target = this.field.querySelector(targetStr).getBoundingClientRect()
    const bounds = this.getBoundingClientRect()
    const field = this.field.getBoundingClientRect()
    const x = target.left + target.width / 2
    const y = target.top + target.height / 2
    this.style.setProperty('--focus-x', `${x - bounds.left}px`)
    this.style.setProperty('--focus-y', `${y - bounds.top}px`)
    this.field.style.setProperty('--pivot-x', `${x - field.left}px`)
    this.field.style.setProperty('--pivot-y', `${y - field.top}px`)
    if (phaseStr === 'close' && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const caught = this.field.querySelector(targetStr + ' .actor')
      const fatal = !!this.field.querySelector('.shattering')
      const effect = caught.animate(fatal
        ? [{ opacity: 1 }, { scale: '1.18 .9', opacity: .8 }, { translate: '0 75%', scale: '.3', opacity: 0 }]
        : [{ filter: 'brightness(2)' }, { rotate: '14deg' }, { rotate: '-12deg' }, { rotate: '0deg' }],
        { duration: 310, fill: 'forwards' })
      await Promise.allSettled([effect.finished])
      if (!this.isConnected) return
    }
    this.dataset.retry = phaseStr
    // Removing the stage cancels its animation. Either way, release input.
    await Promise.allSettled(this.getAnimations().map((animation) => animation.finished))
    delete this.dataset.retry
    this.inert = false
  }

  createPiece(keyStr, isButton = false) {
    const node = document.createElement(isButton ? 'button' : 'i')
    this.field.append(node)
    this.nodes.set(keyStr, node)
    return node
  }

  drawShot(shotObj) {
    const key = 'bullet' + shotObj.id
    let node = this.nodes.get(key)
    if (!node) {
      node = this.createPiece(key)
      node.append(document.createElement('i'))
    }
    node.lastPaint = this.paintNumber
    // Most shots only move. A deflection changes the artwork, and wind can turn it.
    if (node.version !== shotObj.kind || node.pushed !== shotObj.pushed) {
      node.version = shotObj.kind
      node.pushed = shotObj.pushed
      node.className = `piece bullet ${shotObj.kind}${shotObj.pushed ? ' pushed' : ''}`
    }
    if (shotObj.pushed && (node.vx !== shotObj.vx || node.vy !== shotObj.vy)) {
      node.vx = shotObj.vx
      node.vy = shotObj.vy
      node.style.setProperty('--heading', Math.atan2(node.vy, node.vx) + 'rad')
    }
    position(node, shotObj)
  }

  draw(obj, w, layerStr = 'tile') {
    const key = layerStr + obj.id
    const source = layerStr === 'tile' && sources.has(obj.kind)
    const category = source ? 'source' : enemies.has(obj.kind) ? 'enemy' : layerStr
    const inspectable = layerStr === 'tile' && (category === 'enemy' || category === 'source')
    let node = this.nodes.get(key)
    if (!node) {
      node = this.createPiece(key, inspectable)
      if (inspectable) {
        node.dataset.enemy = obj.id
        node.setAttribute('aria-label', `Inspect ${obj.kind}`)
      }
    }
    if (inspectable && (this.inspectionChanged || !node.version)) {
      node.toggleAttribute('disabled', !this.hasAttribute('paused'))
      setPressed(node, obj.id === this.selectedId)
      node.toggleAttribute('data-dimmed', !!this.selectedKind && this.selectedKind !== obj.kind)
    }
    node.lastPaint = this.paintNumber
    let version = obj.kind
    let reaction
    if (obj.kind === 'hero') version = `hero-${w.damage}-${w.triangleHits}-${w.id === 'heart' && w.next > 0}`
    const giggleTick = obj.kind === 'child' ? w.childGiggleTick : obj.giggleTick
    if (giggleTick != null && w.tick - giggleTick < 0.48 * TICKS_PER_SECOND) {
      reaction = 'giggling'
      version = `giggle-${giggleTick}`
    } else if (obj.kind === 'child' && layerStr === 'goal' && giggleTick == null) {
      reaction = 'surprise'
      version = 'child-surprise'
    } else if (obj.kind === 'villager' && w.id === 'home' && obj.greeted && heroShape(w.damage) !== 'circle') {
      reaction = w.damage >= TRIANGLE_DAMAGE ? 'fear' : 'surprise'
      version = 'villager-' + reaction
    }
    if (obj.kind === 'mentor' && w.id === 'home' && heroShape(w.damage) === 'square' && gridDistance(w, obj) <= 3) {
      version = 'joy'
      reaction = 'wave'
    }
    if (obj.kind === 'villager' || obj.kind === 'mentor') {
      if (node.dataset.mood !== (reaction ?? '')) node.dataset.mood = reaction ?? ''
      if (obj.greeted || reaction) {
        const direction = obj.away ?? (obj.x < w.x ? -1 : 1)
        if (node.away !== direction) {
          node.away = direction
          node.style.setProperty('--away', direction)
        }
      }
    }
    if (node.version !== version) {
      node.innerHTML = icon(obj, w, reaction)
      node.version = version
      if (obj.kind === 'wind' || obj.kind === 'sentinel')
        node.style.setProperty('--angle', Math.atan2(obj.b, obj.a) + 'rad')
      if (obj.kind === 'hero') node.style.setProperty('--hue', heroColor(w.damage))
    }
    const cargo = w.move?.cargo
    if (obj === cargo?.crate) {
      position(node, { x: w.x + cargo.to.x - w.move.to.x, y: w.y + cargo.to.y - w.move.to.y })
    } else position(node, obj)
    const cls = `piece ${category} ${stateOf(obj, w)}${layerStr === 'preview' ? ' preview' : ''}`
    if (node.className !== cls) node.className = cls
    if (obj.kind === 'beam') node.style.setProperty('--angle', (obj.angle ?? obj.id) + 'rad')
    if (obj.kind === 'sniper') {
      const aim = obj.last ?? w
      node.style.setProperty('--angle', Math.atan2(aim.y - obj.y, aim.x - obj.x) + 'rad')
    }
    if (obj.kind === 'ring' && obj.warn) {
      node.style.setProperty('--gap-angle', ((obj.count ?? 0) + 1 + Math.PI / 9) + 'rad')
    }
    if (obj.kind === 'line') {
      node.style.setProperty('--angle', obj.angle + 'rad')
      node.style.setProperty('--reach', obj.length + 'em')
    }
    if (obj.kind === 'hero') {
      if (node.facing !== w.facing) {
        const [dx, dy] = w.facing
        node.dataset.facing = dy < 0 ? 'up' : dy > 0 ? 'down' : dx < 0 ? 'left' : 'right'
        node.style.setProperty('--angle', Math.atan2(dy, dx) + 'rad')
        node.style.setProperty('--look', dx)
        node.facing = w.facing
      }
      if (w.charge) node.style.setProperty('--charge', 1 - w.charge / (CLICK * 2))
      if (w.move?.dash) node.style.setProperty('--lift', Math.sin((Math.PI * w.move.elapsed) / CLICK))
    }
    if (layerStr === 'fx') node.style.setProperty('--progress', 1 - obj.life / CLICK)
    if (obj.kind === 'exit') {
      if (node.completed !== w.next) {
        node.completed = w.next
        node.querySelectorAll('.bolt').forEach((el, i) => el.classList.toggle('free', i < w.next))
      }
    }
  }

  drawSight(w, origin, target, id, strike = false) {
    const x = target.x - origin.x
    const y = target.y - origin.y
    if (!strike) this.draw({ ...target, kind: 'target', id }, w, 'aim')
    this.draw({
      x: origin.x, y: origin.y, kind: 'line', id, strike,
      length: Math.hypot(x, y), angle: Math.atan2(y, x),
    }, w, 'sight')
  }

  drawGoal(point, index, w) {
    const active = index < w.next
    const kind = point.role === 'child' && active ? 'rescued' : point.role ?? 'switch'
    const key = 'goal' + index
    const previous = this.nodes.get(key)
    const crossfade = active && kind !== 'socket' && previous?.classList.contains('warning') &&
      !matchMedia('(prefers-reduced-motion: reduce)').matches
    // Keep the original artwork in place until the checkmark has faded in.
    if (crossfade) this.nodes.delete(key)
    this.draw({ ...point, id: index, kind, active, warn: index === w.next }, w, 'goal')
    if (crossfade) {
      const fade = previous.animate({ opacity: [1, 0] }, { duration: 120, fill: 'forwards' })
      this.nodes.get(key).animate({ opacity: [0, 1] }, 120)
      fade.onfinish = fade.oncancel = () => previous.remove()
    }
  }

  paint(world, pauseReason, { inspection } = {}) {
    const w = inspection?.world ?? world
    this.paintNumber++
    this.inspectionChanged = this.hasAttribute('paused') !== !!pauseReason || this.selectedId !== inspection?.enemy.id
    this.selectedId = inspection?.enemy.id
    this.selectedKind = inspection?.origin.kind
    this.toggleAttribute('inspecting', !!inspection)
    this.toggleAttribute('paused', !!pauseReason)
    this.toggleAttribute('unlocked', ready(world))
    this.toggleAttribute('frightened', w.id === 'home' && w.damage >= TRIANGLE_DAMAGE && w.objects.some((o) => o.greeted))
    if (w.id === 'heart' && this.dataset.drive !== String(w.next)) this.dataset.drive = w.next
    this.toggleAttribute('impact', w.immune > CLICK * 9 - 6)
    this.toggleAttribute('closing', w.id === 'passage' && w.tick >= CLICK * 12)
    for (const obj of w.objects) {
      if (staticKinds.has(obj.kind)) {
        const node = this.nodes.get('tile' + obj.id)
        if (node?.version === obj.kind) {
          node.lastPaint = this.paintNumber
          continue
        }
      }
      if (obj === inspection?.enemy && enemies.has(obj.kind)) {
        // Keep the real button in place even while its demonstration crosses another enemy.
        this.draw(inspection.origin, w)
        this.draw(obj, w, 'preview')
      } else this.draw(obj, w)
      if (pauseReason && obj.kind === 'guardian') {
        this.draw({ x: obj.homeX, y: obj.homeY, id: obj.id, kind: 'territory', active: obj.alert }, w, 'zone')
      }
      if (pauseReason && obj.kind === 'sleeper' && !obj.alert) {
        this.draw({ x: obj.x, y: obj.y, id: obj.id, kind: 'wake-zone' }, w, 'zone')
      }
      if (obj.kind === 'hunter' && obj.timer && !obj.alert && obj.last && (!inspection || obj.id === this.selectedId)) {
        this.draw({ ...obj.last, id: obj.id, kind: 'target' }, w, 'aim')
      }
      if (obj.warn && obj.last && (!inspection || obj.id === this.selectedId)) {
        if (obj.kind === 'charger' || obj.kind === 'sniper') {
          this.drawSight(w, obj, obj.last, obj.id)
        } else this.draw({ ...obj.last, id: obj.id, kind: 'target' }, w, 'aim')
      }
    }
    if (w.charge && !inspection) {
      const end = shatterPath(w).at(-1)
      if (end) this.drawSight(w, w, end, 'hero', true)
    }
    for (const shot of w.shots) this.drawShot(shot)
    for (const fx of w.effects) this.draw(fx, w, 'fx')
    this.draw({ ...w.exit, id: 'exit', kind: 'exit', active: ready(w) }, w)
    const goal = nextCheckpoint(w) ?? w.exit
    if (!inspection && !w.drilling) {
      const key = 'ring' + goal.x + '-' + goal.y + '-' + (w.hintTick ?? 0)
      this.draw({ x: goal.x, y: goal.y, id: key, kind: 'checkpoint-ring' }, w)
      const ring = this.nodes.get('tile' + key)
      if (!ring.dataset.placed) {
        const from = w.atLock ? w.exit : this.goal ?? goal
        ring.style.setProperty('--from-x', (from.x - goal.x) + 'em')
        ring.style.setProperty('--from-y', (from.y - goal.y) + 'em')
        ring.dataset.placed = 'true'
        this.goal = goal
      }
    }
    w.route.forEach((point, index) => {
      if (w.id === 'heart' && index === w.route.length - 1 && index > w.next) return
      this.drawGoal(point, index, w)
    })
    w.followers.forEach((f, index) => this.draw({ ...f, id: index, kind: f.role }, w, 'follower'))
    if (inspection?.ghost) {
      this.draw({ ...inspection.ghost, kind: 'stand-in', id: 'example' }, w)
    }
    this.draw({ x: w.x, y: w.y, kind: 'hero', id: 'hero' }, w, 'player')
    for (const [key, node] of this.nodes) {
      if (node.lastPaint !== this.paintNumber) {
        node.remove()
        this.nodes.delete(key)
      }
    }
    // The live world and its controls stay frozen during an inspection.
    if (!inspection || this.inspectionChanged) this.controls.update(world, pauseReason)
  }
}
customElements.define('stage-view', StageView)

class StageControls extends HTMLElement {
  configure(w) {
    const bedroom = w.id === 'quarters'
    this.innerHTML = `<button class="home" aria-label="Return to title"><i></i></button>
      ${w.lesson ? '<button class="restart" aria-label="Restart lesson">↻</button>' : ''}
      ${bedroom ? '<button class="start-prompt" aria-label="Resume" aria-keyshortcuts="Space"><i></i><span class="key-label">SPACE</span></button>' : ''}
      <nav aria-label="Game controls">
        <button class="keys" data-dir="2" aria-label="Move left">←</button>
        ${bedroom ? '' : `
          <button class="keys" data-dir="3" aria-label="Move up">↑</button>
          <button class="keys" data-dir="1" aria-label="Move down">↓</button>`}
        <button class="keys" data-dir="0" aria-label="Move right">→</button>
        ${w.powers ? '<button class="ability" aria-label="Use ability"></button>' : ''}
        <button class="pause" aria-label="Resume"><i></i><span class="key-label">Space</span></button>
      </nav>`
    this.pause = this.querySelector('.pause')
    this.isPaused = undefined
    this.ability = this.querySelector('.ability')
  }
  update(w, pauseReason) {
    const isPaused = !!pauseReason
    if (this.isPaused !== isPaused) {
      this.isPaused = isPaused
      this.pause.classList.toggle('resume', isPaused)
      this.pause.setAttribute('aria-label', isPaused ? 'Resume' : 'Pause')
    }
    if (!this.ability) return
    this.ability.toggleAttribute('disabled', pauseReason === 'manual' || !abilityReady(w))
    const state = w.carried ? 'carrying' : w.cooldown ? 'cooling' : w.charge ? 'loading' : ''
    const name = abilityName(w.damage)
    const cls = 'ability ' + state + ' ' + name
    if (this.ability.className !== cls) this.ability.className = cls
    const action = w.carried ? 'Drop crate' : name[0].toUpperCase() + name.slice(1)
    if (this.ability.getAttribute('aria-label') !== action) {
      this.ability.setAttribute('aria-label', action)
      this.ability.innerHTML = controlLabel('Shift', name)
    }
  }
}
customElements.define('stage-controls', StageControls)
