import { TRIANGLE_DAMAGE } from './forms.js'
import { abilityName, actor, controlLabel, cottage, repeat, drift, flowers, seedFor } from './art.js'
import { enemies, sources, ready, abilityReady, canPlan, gridDistance, TICKS_PER_SECOND, CLICK } from './simulation.js'

export const colors = ['#ef5945', '#e56570', '#cb648c', '#ab70ad', '#8979c6', '#708dd5', '#529fdb']
const townsfolk = ['parent', 'elder', 'gardener', 'child']
const staticKinds = new Set([
  'wall',
  'tree',
  'fragile',
  'portal',
  'mirror',
  'plant',
  'hole',
  'bridge',
  'sticky',
  'wind',
  'mentor',
])
const villages = ['village', 'orchard', 'stream', 'garden', 'falls', 'shrine', 'forest', 'mill', 'summit']

export function palette(w) {
  return `${w.theme} ${villages.includes(w.theme) ? 'wild' : 'city'} chapter-${w.stage}`
}

export function landmarks(w) {
  const wild = villages.includes(w.theme)
  const random = seedFor(w.stage === 20 ? 1 : w.stage)
  const feature = {
    village: 'house',
    mill: 'mill',
    orchard: 'apple',
    stream: 'bridge',
    garden: 'shrine',
    falls: 'falls',
    shrine: 'shrine',
    forest: 'pine',
    summit: 'spire',
    survey: 'dish',
    terrace: 'mill',
    quarry: 'drill',
    tower: 'spire',
    yard: 'crane',
    water: 'arch',
    ruins: 'ruin',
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
      2,
      (i) => `<i class="land feature ${i ? 'east' : 'west'} ${feature}">
        ${['mill', 'house'].includes(feature) ? cottage(feature === 'mill') : ''}
      </i>`,
    )}
    ${wild ? flowers(60, 12, 10) : ''}
  </i>`
}

function ground(w) {
  const random = seedFor(w.stage === 20 ? 1 : w.stage)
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
    if (w.stage < 9) return '<i class="bug"></i>'
    return actor('guard')
  }
  if (kind === 'mentor' || kind === 'child' || kind === 'gardener') return actor(kind)
  if (kind === 'villager') {
    const role = townsfolk[(obj.id - 4) % 4]
    return actor(role, {}, reaction ?? (role === 'elder' ? 'sleep' : 'wave'))
  }
  if (kind === 'hero' || kind === 'stand-in') return actor('hero', w)
  if (kind === 'beam') return '<i class="laser"></i><i class="core"></i>'
  if (sources.has(kind)) return '<i class="core"></i>'
  if (kind === 'shatter' || kind === 'burst' || kind === 'hit' || kind === 'star') {
    return repeat(9, (index) => `<i style="rotate:${index * 40}deg"></i>`)
  }
  return '<i></i>'
}

function stateOf(obj, w) {
  const state = [obj.kind]
  if (obj.kind === 'hero') {
    if (w.immune) state.push('immune')
    if (w.move) state.push(w.move.dash ? 'jumping' : 'walking')
    if (w.charge) state.push('charging')
    if (w.immune > CLICK * 8) state.push(w.damage > TRIANGLE_DAMAGE ? 'shattering' : 'changing')
  }
  if (obj.active) state.push('active')
  if (obj.warn || (obj.kind === 'crumble' && obj.timer)) state.push('warning')
  if (obj.alert) state.push('alert')
  if (obj.search) state.push('searching')
  if (obj.friendly) state.push('deflected')
  if (obj.pushed) state.push('pushed')
  if (obj === w.carried) state.push('carried')
  if (obj.kind === 'mirror' && obj.a < 0) state.push('reverse')
  return state.join(' ')
}

export class StageView extends HTMLElement {
  configure(world) {
    this.nodes = new Map()
    this.setAttribute('role', 'region')
    this.setAttribute('aria-label', world.name)
    this.className = palette(world)
    this.style.setProperty('--cols', world.width)
    this.style.setProperty('--rows', world.height)
    this.innerHTML = `${landmarks(world)}
      <div class="field">${ground(world)}<i class="grid"></i></div>
      ${drift()}
      <stage-controls></stage-controls>`
    this.field = this.querySelector('.field')
    this.controls = this.querySelector('stage-controls')
    this.controls.configure(world)
    this.paint(world, true)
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
    this.dataset.retry = phaseStr
    // Removing the stage cancels its animation. Either way, release input.
    await Promise.allSettled(this.getAnimations().map((animation) => animation.finished))
    delete this.dataset.retry
    this.inert = false
  }

  draw(obj, w, layerStr = 'tile') {
    const key = layerStr + obj.id
    // Split, bounce and returning shots share their kind with the emitter.
    const source = layerStr === 'tile' && sources.has(obj.kind)
    const category = source ? 'source' : enemies.has(obj.kind) ? 'enemy' : layerStr
    const inspectable = layerStr === 'tile' && (category === 'enemy' || category === 'source')
    let node = this.nodes.get(key)
    if (!node) {
      node = document.createElement(inspectable ? 'button' : 'i')
      if (inspectable) {
        node.dataset.enemy = obj.id
        node.setAttribute('aria-label', `Inspect ${obj.kind}`)
      }
      this.field.append(node)
      this.nodes.set(key, node)
    }
    if (inspectable) {
      node.toggleAttribute('disabled', !this.hasAttribute('paused'))
      setPressed(node, obj.id === this.selectedId)
    }
    node.live = true
    let version = obj.kind
    let reaction
    if (obj.kind === 'hero') version = `hero-${w.damage}-${w.triangleHits}`
    if (obj.kind === 'villager') {
      if (obj.giggleTick != null && w.tick - obj.giggleTick < 0.48 * TICKS_PER_SECOND) {
        reaction = 'giggling'
        version = `giggle-${obj.giggleTick}`
      } else if (w.stage === 20 && w.damage >= TRIANGLE_DAMAGE && gridDistance(w, obj) <= 2) {
        reaction = 'fear'
        version = 'villager-fear'
      }
    }
    if (node.version !== version) {
      node.innerHTML = layerStr === 'bullet' ? '<i></i>' : icon(obj, w, reaction)
      node.version = version
      if (obj.kind === 'hero') node.style.setProperty('--hue', colors[Math.min(w.damage - TRIANGLE_DAMAGE, 6)] ?? '#ffbf30')
    }
    const cargo = w.move?.cargo
    if (obj === cargo?.crate) {
      position(node, { x: w.x + cargo.to.x - w.move.to.x, y: w.y + cargo.to.y - w.move.to.y })
    } else position(node, obj)
    const cls = `piece ${category} ${stateOf(obj, w)}${layerStr === 'preview' ? ' preview' : ''}`
    if (node.className !== cls) node.className = cls
    if (obj.kind === 'beam') node.style.setProperty('--angle', obj.angle + 'rad')
    if (obj.kind === 'line') {
      node.style.setProperty('--angle', obj.angle + 'rad')
      node.style.setProperty('--reach', obj.length + 'em')
    }
    if (obj.kind === 'hero') {
      if (node.facing !== w.facing) {
        const [dx, dy] = w.facing
        node.style.setProperty('--angle', Math.atan2(dy, dx) + 'rad')
        node.style.setProperty('--look', dx)
        node.facing = w.facing
      }
      if (w.charge) node.style.setProperty('--charge', 1 - w.charge / (CLICK * 2))
      if (w.move?.dash) node.style.setProperty('--lift', Math.sin((Math.PI * w.move.elapsed) / CLICK))
    }
    if (obj.kind === 'wind' || obj.kind === 'sentinel')
      node.style.setProperty('--angle', Math.atan2(obj.b, obj.a) + 'rad')
    if (layerStr === 'fx') node.style.setProperty('--progress', 1 - obj.life / CLICK)
    if (obj.kind === 'fuse') node.style.setProperty('--time', obj.timer / (CLICK * 4))
  }

  paint(world, isPaused, { plan, inspection } = {}) {
    const future = plan?.future
    const w = inspection?.world ?? future ?? world
    this.selectedId = inspection?.enemy.id
    this.toggleAttribute('inspecting', !!inspection)
    this.toggleAttribute('paused', isPaused)
    this.toggleAttribute('planning', !!future)
    this.toggleAttribute('danger', w.damage > world.damage)
    this.toggleAttribute('impact', w.immune > CLICK * 9 - 6)
    this.toggleAttribute('closing', w.stage === 19 && w.tick >= CLICK * 12)
    for (const node of this.nodes.values()) node.live = false
    for (const obj of w.objects) {
      if (obj === inspection?.enemy && enemies.has(obj.kind)) {
        // Keep the real button in place even while its demonstration crosses another enemy.
        this.draw(inspection.origin, w)
        this.draw(obj, w, 'preview')
      } else if (staticKinds.has(obj.kind) && this.nodes.get('tile' + obj.id)?.version === obj.kind) {
        this.nodes.get('tile' + obj.id).live = true
      } else this.draw(obj, w)
      if (obj.warn && obj.last && (!inspection || obj.id === this.selectedId)) {
        this.draw({ ...obj.last, id: obj.id, kind: 'target' }, w, 'aim')
        if (obj.kind === 'charger' || obj.kind === 'sniper') {
          const x = obj.last.x - obj.x
          const y = obj.last.y - obj.y
          this.draw(
            {
              x: obj.x,
              y: obj.y,
              kind: 'line',
              id: obj.id,
              length: Math.hypot(x, y),
              angle: Math.atan2(y, x),
            },
            w,
            'sight',
          )
        }
      }
    }
    for (const shot of w.shots) this.draw(shot, w, 'bullet')
    for (const fx of w.effects) this.draw(fx, w, 'fx')
    this.draw({ ...w.exit, id: 'exit', kind: 'exit', active: ready(w) }, w)
    if (w.hint) this.draw({ x: w.hint.x, y: w.hint.y, kind: 'checkpoint-ring', id: 'hint' }, w)
    w.route.forEach((point, index) => {
      this.draw(
        {
          ...point,
          id: index,
          kind: index >= w.next && point.role ? point.role : 'switch',
          active: index < w.next,
          warn: index === w.next,
        },
        w,
        'goal',
      )
    })
    w.followers.forEach((f, index) => this.draw({ ...f, id: index, kind: f.role }, w, 'follower'))
    if (inspection?.ghost) {
      this.draw({ ...inspection.ghost, kind: 'stand-in', id: 'example' }, w)
    }
    if (future && !inspection) {
      this.draw({ x: world.x, y: world.y, kind: 'origin', id: 'origin' }, w)
      for (const shot of world.shots) this.draw({ ...shot, kind: 'echo' }, w, 'past')
    }
    this.draw({ x: w.x, y: w.y, kind: 'hero', id: 'hero' }, w, 'player')
    for (const [key, node] of this.nodes) {
      if (!node.live) {
        node.remove()
        this.nodes.delete(key)
      }
    }
    this.controls.update(world, isPaused, plan)
  }
}
customElements.define('stage-view', StageView)

class StageControls extends HTMLElement {
  configure(w) {
    this.innerHTML = `<button class="home" aria-label="Return to title"><i></i></button>
      <nav aria-label="Game controls">
        <button class="keys" data-dir="2" aria-label="Move left">←</button>
        <button class="keys" data-dir="3" aria-label="Move up">↑</button>
        <button class="keys" data-dir="1" aria-label="Move down">↓</button>
        <button class="keys" data-dir="0" aria-label="Move right">→</button>
        ${w.stage >= 4 && w.stage < 20 ? '<button class="ability" aria-label="Use ability"></button>' : ''}
        <button class="pause" aria-label="Resume"><i></i><span class="key-label">Space</span></button>
        <button class="commit" aria-label="Confirm step" hidden>${controlLabel('Enter', 'confirm')}</button>
      </nav>`
    this.pause = this.querySelector('.pause')
    this.commit = this.querySelector('.commit')
    this.ability = this.querySelector('.ability')
  }
  update(w, isPaused, plan) {
    const planning = isPaused && canPlan(w)
    this.pause.classList.toggle('resume', isPaused && !plan)
    this.pause.classList.toggle('cancel', !!plan)
    const label = plan ? 'Cancel prediction' : isPaused ? 'Resume' : 'Pause'
    if (this.pause.getAttribute('aria-label') !== label) this.pause.setAttribute('aria-label', label)
    this.commit.toggleAttribute('hidden', !plan?.future)
    this.toggleAttribute('can-plan', planning)
    if (!this.ability) return

    this.ability.toggleAttribute('disabled', isPaused && (!planning || !abilityReady(w)))
    if (planning) setPressed(this.ability, !!plan?.useAbility)
    else this.ability.removeAttribute('aria-pressed')
    const state = w.carried ? 'carrying' : w.cooldown ? 'cooling' : w.charge ? 'loading' : ''
    const name = abilityName(w.damage)
    const cls = 'ability ' + state + ' ' + name
    if (this.ability.className !== cls) this.ability.className = cls
    const action = w.carried ? 'Drop crate' : name
    if (this.ability.getAttribute('aria-label') !== action) {
      this.ability.setAttribute('aria-label', action)
      this.ability.innerHTML = controlLabel('Shift', name)
    }
  }
}
customElements.define('stage-controls', StageControls)
